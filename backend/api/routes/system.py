"""
System / monitoring endpoints (Member 4's domain).
GET  /api/v1/system/stats              — database, WebSocket, API and event-bus statistics
GET  /api/v1/system/websocket/stats    — connected WebSocket clients
GET  /api/v1/system/logs               — recent system_logs rows
GET  /api/v1/system/audit              — recent api_audit_log rows
GET  /api/v1/system/migrations         — applied / pending migrations
POST /api/v1/system/events/publish     — inject an event (development only)
POST /api/v1/system/simulate/reading   — publish a sensor reading over MQTT (development only)
"""
import asyncio
import json
import uuid
from datetime import datetime, timezone
from typing import Dict, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from api.dependencies import not_found, require_dev_endpoints
from database.connection import DatabaseUnavailableError, db_manager
from database.migrations.migrate import MigrationRunner
from events.event_bus import Event, event_bus
from events.event_types import all_event_types
from monitoring.background_writer import db_writer
from monitoring.metrics import request_metrics
from sensor_ingestion.config import get_ingestion_settings
from utils.serialization import to_jsonable, utc_now_iso
from websocket.connection_manager import manager

router = APIRouter()

LogLevel = Literal["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"]

DATABASE_STATS_QUERY = """
    SELECT
        (SELECT COUNT(*) FROM sensors)                                       AS sensors,
        (SELECT COUNT(*) FROM sensors WHERE status = 'active')               AS sensors_active,
        (SELECT COUNT(*) FROM rooms)                                         AS rooms,
        (SELECT COUNT(*) FROM sensor_readings
          WHERE "timestamp" >= (now() AT TIME ZONE 'UTC') - INTERVAL '24 hours')
                                                                             AS readings_24h,
        (SELECT COUNT(*) FROM hazard_events WHERE status = 'ACTIVE')         AS active_hazards,
        (SELECT COUNT(*) FROM rooms
          WHERE current_hazard_level IN ('WARNING', 'HIGH_RISK', 'CRITICAL')) AS rooms_at_risk,
        (SELECT COUNT(*) FROM notifications WHERE status = 'ACTIVE')         AS active_notifications,
        (SELECT COUNT(*) FROM route_results)                                 AS routes_calculated,
        (SELECT COUNT(*) FROM system_logs
          WHERE level IN ('ERROR', 'CRITICAL')
            AND "timestamp" >= (now() AT TIME ZONE 'UTC') - INTERVAL '24 hours')
                                                                             AS errors_24h
"""


@router.get("/system/stats", summary="Overall system statistics")
def system_statistics():
    try:
        database = {"status": "connected", **db_manager.fetch_one(DATABASE_STATS_QUERY)}
    except DatabaseUnavailableError as exc:
        database = {"status": "unavailable", "error": str(exc)}
    database["pool"] = db_manager.pool_status()

    return {
        "database": database,
        "websocket": {
            "connected_clients": manager.connection_count,
            "total_connections": manager.total_connections,
            "messages_broadcast": manager.messages_broadcast,
        },
        "api": request_metrics.snapshot(),
        "event_bus": event_bus.stats(),
        "background_writer": db_writer.stats(),
        "timestamp": utc_now_iso(),
    }


@router.get("/system/websocket/stats", summary="WebSocket connection details")
async def websocket_stats():
    return {
        "active_connections": manager.connection_count,
        "total_connections": manager.total_connections,
        "messages_broadcast": manager.messages_broadcast,
        "clients": manager.get_client_list(),
    }


@router.get("/system/logs", summary="Recent system logs (newest first)")
def recent_logs(
    limit: int = Query(default=100, ge=1, le=500),
    level: Optional[LogLevel] = Query(default=None, description="Exact level to show"),
    component: Optional[str] = Query(default=None, description="Logger name prefix, e.g. 'websocket'"),
    since: Optional[datetime] = None,
):
    clauses, params = [], []
    if level:
        clauses.append("level = %s")
        params.append(level)
    if component:
        clauses.append("component LIKE %s")
        params.append(component.replace("%", r"\%").replace("_", r"\_") + "%")
    if since:
        clauses.append('"timestamp" > %s')
        params.append(since)
    where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    rows = db_manager.fetch_all(
        f'SELECT log_id, "timestamp", level, component, message, metadata '
        f'FROM system_logs {where} ORDER BY "timestamp" DESC, log_id DESC LIMIT %s',
        (*params, limit),
    )
    return {"logs": to_jsonable(rows), "total": len(rows)}


@router.get("/system/audit", summary="API audit trail (newest first)")
def audit_log(
    limit: int = Query(default=100, ge=1, le=500),
    min_status: int = Query(default=0, ge=0, le=599, description="e.g. 400 for errors only"),
    endpoint: Optional[str] = Query(default=None, description="Path prefix, e.g. /api/v1/routes"),
):
    clauses, params = ["status_code >= %s"], [min_status]
    if endpoint:
        clauses.append("endpoint LIKE %s")
        params.append(endpoint.replace("%", r"\%").replace("_", r"\_") + "%")
    rows = db_manager.fetch_all(
        'SELECT audit_id, "timestamp", request_id, method, endpoint, query_string, '
        "status_code, response_time_ms, client_ip, error_message "
        f"FROM api_audit_log WHERE {' AND '.join(clauses)} "
        'ORDER BY "timestamp" DESC, audit_id DESC LIMIT %s',
        (*params, limit),
    )
    return {"entries": to_jsonable(rows), "total": len(rows)}


@router.get("/system/migrations", summary="Database migration status")
def migrations():
    with db_manager.get_connection() as conn:
        status = MigrationRunner(conn).status()
    return {
        "migrations": status,
        "pending": [m["filename"] for m in status if m["state"] == "pending"],
    }


class PublishRequest(BaseModel):
    event_type: str = Field(examples=["room_status_changed"])
    data: dict = Field(default_factory=dict, examples=[{
        "room_id": "operation_theater", "hazard_level": "CRITICAL", "previous_level": "WARNING",
    }])


@router.post(
    "/system/events/publish",
    summary="Inject an event into the event bus (development only)",
    dependencies=[Depends(require_dev_endpoints)],
)
async def publish_event(body: PublishRequest):
    """Publishes the event exactly as a teammate's service would: every subscriber
    runs (e.g. the RouteMonitor on room_status_changed) and the event is broadcast
    to WebSocket clients. Disabled when ENABLE_DEV_ENDPOINTS=false."""
    if body.event_type not in all_event_types():
        raise HTTPException(
            status_code=422,
            detail=f"Unknown event_type. Allowed: {sorted(all_event_types())}",
        )
    await event_bus.publish(Event(body.event_type, body.data))
    return {
        "published": True,
        "event_type": body.event_type,
        "websocket_clients": manager.connection_count,
        "timestamp": utc_now_iso(),
    }


# ---------------------------------------------------------------------------
# Simulation: readings through the REAL pipeline (dashboard Simulation page)
# ---------------------------------------------------------------------------

READING_TOPIC = "pyronav/v1/sensors/{room_id}/{sensor_id}/reading"


class SimulatedReading(BaseModel):
    sensor_id: str = Field(min_length=1, max_length=50, examples=["SMOKE-OT-01"])
    values: Optional[Dict[str, float]] = Field(
        default=None, examples=[{"smoke": 120, "temperature": 70}],
        description="Measurements to send; anything omitted keeps the sensor's baseline",
    )
    invalid: bool = Field(default=False, description="Send a malformed reading (validation test)")


def _publish_mqtt(topic: str, payload: str) -> None:
    """One QoS 1 publish to the broker the ingestion service listens on."""
    import paho.mqtt.client as mqtt  # in requirements.txt; imported lazily like the ingestion

    settings = get_ingestion_settings()
    client = mqtt.Client(callback_api_version=mqtt.CallbackAPIVersion.VERSION2,
                         client_id=f"pyronav-simulator-{uuid.uuid4().hex[:6]}")
    if settings.mqtt_username:
        client.username_pw_set(settings.mqtt_username, settings.mqtt_password)
    try:
        client.connect(settings.mqtt_broker, settings.mqtt_port, keepalive=10)
    except OSError as exc:
        raise HTTPException(status_code=503,
                            detail=f"MQTT broker {settings.broker_label} unreachable: {exc}")
    client.loop_start()
    try:
        info = client.publish(topic, payload, qos=1)
        info.wait_for_publish(timeout=5)
        if not info.is_published():
            raise HTTPException(status_code=504, detail="MQTT broker did not acknowledge the reading")
    finally:
        client.loop_stop()
        client.disconnect()


@router.post(
    "/system/simulate/reading",
    summary="Publish a sensor reading over MQTT (development only)",
    dependencies=[Depends(require_dev_endpoints)],
)
def simulate_reading(body: SimulatedReading):
    """Publishes a reading in the shared-contracts format, exactly as the 3D app
    does, so it goes broker -> ingestion (validation, storage) -> decision engine
    -> WebSocket. `invalid: true` breaks the contract on purpose: ingestion must
    reject it. Disabled when ENABLE_DEV_ENDPOINTS=false."""
    sensor = db_manager.fetch_one(
        "SELECT sensor_id, room_id, sensor_type, unit_config, metadata FROM sensors WHERE sensor_id = %s",
        (body.sensor_id,),
    )
    if sensor is None:
        raise not_found("Sensor", body.sensor_id)

    baseline = (sensor.get("metadata") or {}).get("baseline") or {}
    values = {**baseline, **(body.values or {})}
    message_id = f"sim-{uuid.uuid4()}"
    message = {
        "message_id": message_id,
        "sensor_id": sensor["sensor_id"],
        "room_id": sensor["room_id"],
        "sensor_type": sensor["sensor_type"],
        "timestamp": datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z"),
        "values": ({field: "not-a-number" for field in values} or {"value": "not-a-number"})
                  if body.invalid else values,
        "units": sensor["unit_config"] or {},
        "source": "dashboard-simulation",
        "trigger": "simulation",
        "schema_version": "1.0",
    }
    topic = READING_TOPIC.format(room_id=sensor["room_id"], sensor_id=sensor["sensor_id"])
    _publish_mqtt(topic, json.dumps(message))
    return {"published": True, "message_id": message_id, "topic": topic,
            "values": message["values"], "invalid": body.invalid}

# 3D Hospital Model Management
# ---------------------------------------------------------------------------
import os
import pathlib
import socket
import subprocess

_HOSPITAL_3D_PROC = None


def _is_3d_model_running(port: int = 5173) -> bool:
    for host in ("127.0.0.1", "localhost"):
        try:
            with socket.create_connection((host, port), timeout=0.4):
                return True
        except (socket.timeout, ConnectionRefusedError, OSError):
            continue
    return False


def _start_3d_model_process() -> bool:
    global _HOSPITAL_3D_PROC
    if _is_3d_model_running():
        return True

    proj_root = pathlib.Path(__file__).resolve().parents[3]
    h3d_dir = proj_root / "hospital-3d"
    if not h3d_dir.exists():
        return False

    cmd = ["npm.cmd" if os.name == "nt" else "npm", "run", "dev"]
    flags = (subprocess.CREATE_NEW_PROCESS_GROUP | subprocess.DETACHED_PROCESS) if os.name == "nt" else 0
    _HOSPITAL_3D_PROC = subprocess.Popen(
        cmd,
        cwd=str(h3d_dir),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=flags,
        shell=(os.name == "nt"),
    )
    return True


@router.get("/system/3d-model/status", summary="Check if 3D Hospital Digital Twin is running")
async def model_3d_status():
    running = _is_3d_model_running()
    return {
        "running": running,
        "url": "http://localhost:5173",
    }


@router.post("/system/reset-hazards", summary="Reset all rooms to NORMAL hazard level")
async def reset_all_hazards():
    """
    Admin endpoint to clear all hazards and reset the building to normal state.
    Useful for testing and demos.
    """
    try:
        # Reset all rooms to NORMAL
        result = db_manager.execute(
            """
            UPDATE rooms 
            SET current_hazard_level = 'NORMAL',
                current_risk_score = 0.0,
                last_updated_at = NOW() AT TIME ZONE 'UTC'
            WHERE current_hazard_level != 'NORMAL'
            RETURNING room_id
            """
        )
        
        reset_count = len(result) if result else 0
        
        # Resolve active hazard events
        db_manager.execute(
            """
            UPDATE hazard_events
            SET status = 'RESOLVED',
                resolved_at = NOW() AT TIME ZONE 'UTC'
            WHERE status = 'ACTIVE'
            """
        )
        
        # Publish room status changed events for each room
        rooms = db_manager.fetch_all("SELECT room_id, name FROM rooms")
        for room in rooms:
            await event_bus.publish(Event(
                event_type="room_status_changed",
                data={
                    "room_id": room["room_id"],
                    "room_name": room["name"],
                    "hazard_level": "NORMAL",
                    "previous_level": "UNKNOWN",
                    "risk_score": 0.0,
                    "timestamp": utc_now_iso(),
                }
            ))
        
        return {
            "success": True,
            "rooms_reset": reset_count,
            "message": f"{reset_count} rooms reset to NORMAL",
            "timestamp": utc_now_iso(),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to reset hazards: {str(e)}")
        "timestamp": utc_now_iso(),
    }


@router.post(
    "/system/3d-model/start",
    summary="Start 3D Hospital Digital Twin server if not running (development only)",
    # Starts a local process: development machines only, like the other dev endpoints
    dependencies=[Depends(require_dev_endpoints)],
)
async def start_3d_model():
    if _is_3d_model_running():
        return {
            "started": False,
            "running": True,
            "url": "http://localhost:5173",
            "message": "3D Model server is already running.",
        }

    _start_3d_model_process()
    for _ in range(25):
        await asyncio.sleep(0.3)
        if _is_3d_model_running():
            return {
                "started": True,
                "running": True,
                "url": "http://localhost:5173",
                "message": "3D Model server started successfully.",
            }

    return {
        "started": False,
        "running": False,
        "url": "http://localhost:5173",
        "message": "3D Model server process launched but port 5173 did not respond within timeout.",
    }



# ---------------------------------------------------------------------------
# IDS Attack Lab: real attacks through the real chain (Network Security page)
# ---------------------------------------------------------------------------

SPOOF_SENSOR_ID = "SMOKE-ICU-99"   # never registered — the point of the spoof
ATTACK_FLOOD_N = 20                # above the IDS flood threshold (15/10s)
ATTACK_REPLAY_N = 4                # 3 DB-confirmed duplicates → replay event


class AttackRequest(BaseModel):
    attack: Literal["spoof", "malformed", "impossible", "replay", "flood"]
    room_id: Optional[str] = Field(default="icu", examples=["icu"])
    sensor_id: Optional[str] = Field(
        default=None,
        description="Target a real registered sensor (replay/flood/malformed/impossible). "
                    "Spoof always uses a fabricated unregistered ID.",
    )


def _attack_payload(sensor_id: str, room_id: str, sensor_type: str, values: dict) -> str:
    return json.dumps({
        "message_id": f"attack-{uuid.uuid4()}",
        "sensor_id": sensor_id,
        "room_id": room_id,
        "sensor_type": sensor_type,
        "timestamp": datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z"),
        "values": values,
        "units": {},
        "source": "ids-attack-lab",
        "trigger": "attack-simulation",
        "schema_version": "1.0",
    })


def _resolve_target(body: AttackRequest) -> tuple:
    """(sensor_id, room_id, sensor_type, baseline values) for the attack."""
    if body.attack == "spoof":
        return SPOOF_SENSOR_ID, body.room_id or "icu", "smoke_heat", {"smoke": 0, "temperature": 22}

    sensor_id = body.sensor_id or "SMOKE-ICU-01"
    sensor = db_manager.fetch_one(
        "SELECT sensor_id, room_id, sensor_type, metadata FROM sensors WHERE sensor_id = %s",
        (sensor_id,),
    )
    if sensor is None:
        raise not_found("Sensor", sensor_id)
    baseline = (sensor.get("metadata") or {}).get("baseline") or {"smoke": 5, "temperature": 22}
    return sensor["sensor_id"], sensor["room_id"], sensor["sensor_type"], baseline


@router.post(
    "/system/simulate/attack",
    summary="Launch an IDS test attack over MQTT (development only)",
    dependencies=[Depends(require_dev_endpoints)],
)
def simulate_attack(body: AttackRequest):
    """Fires a REAL attack message at the broker, so the full chain runs:
    broker → ingestion validation → security_events + ids_event_detected →
    this page's live feed. Nothing is faked; the detectors do the detecting.

    spoof       — unregistered sensor ID (UNKNOWN_SENSOR, HIGH)
    malformed   — non-JSON payload (INVALID_MESSAGE, MEDIUM)
    impossible  — physically impossible value (INVALID_MESSAGE, LOW)
    replay      — same message_id 4× (REPLAY, MEDIUM; needs the DB up)
    flood       — 20 rapid messages from one sensor (FLOOD, HIGH)
    """
    sensor_id, room_id, sensor_type, baseline = _resolve_target(body)
    topic = READING_TOPIC.format(room_id=room_id, sensor_id=sensor_id)

    published = 0
    try:
        if body.attack == "malformed":
            _publish_mqtt(topic, "{{not json")
            published = 1
        elif body.attack == "impossible":
            values = {**baseline}
            values["smoke"] = -50.0
            _publish_mqtt(topic, _attack_payload(sensor_id, room_id, sensor_type, values))
            published = 1
        elif body.attack == "replay":
            # Same message_id every time → 1 insert + 3 UNIQUE rejections = replay
            fixed = _attack_payload(sensor_id, room_id, sensor_type, baseline)
            fixed = json.loads(fixed)
            fixed["message_id"] = f"replay-{uuid.uuid4()}"
            fixed = json.dumps(fixed)
            for _ in range(ATTACK_REPLAY_N):
                _publish_mqtt(topic, fixed)
                published += 1
        elif body.attack == "flood":
            for i in range(ATTACK_FLOOD_N):
                _publish_mqtt(topic, _attack_payload(sensor_id, room_id, sensor_type, baseline))
                published += 1
        else:  # spoof
            _publish_mqtt(
                READING_TOPIC.format(room_id=room_id, sensor_id=SPOOF_SENSOR_ID),
                _attack_payload(SPOOF_SENSOR_ID, room_id, "smoke_heat",
                                {"smoke": 0, "temperature": 22}),
            )
            published = 1
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Attack could not be published: {exc}")

    return {
        "launched": True,
        "attack": body.attack,
        "sensor_id": sensor_id,
        "room_id": room_id,
        "messages_published": published,
        "note": "Watch the live feed: the event appears when ingestion processes it (~1-2 s).",
    }
