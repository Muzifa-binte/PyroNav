"""
IDS Monitor — PyroNav Intrusion Detection System
Member 2 / shared ingestion layer

Simple, rule-based detectors fed by the existing validation pipeline.
Design constraint: RELIABLE over COMPLEX — every rule is deterministic,
cheap, and explainable in one sentence.

Rules:
  1. UNKNOWN_SENSOR   — message from a sensor that is not registered (spoofing)
  2. SCHEMA           — malformed payload / schema violation (malformed packets)
  3. SEMANTIC         — impossible values, room/sensor mismatch (injection)
  4. REPLAY           — the DATABASE's UNIQUE constraint reports the same
                        message_id delivered again; a burst of such
                        redeliveries (≥3 in the window) = replay. Ground
                        truth is the DB, not this process's memory, so
                        restarts and QoS-1 duplicates never cause false
                        events on their own.
  5. FLOOD            — same sensor publishing far faster than its sampling
                        rate (DoS / malfunction)
  6. CLOCK            — timestamp in the future or far past (replay of old data)

Each fired rule:
  * is written to security_events (audit trail, already wired)
  * is published on the event bus as ids_event_detected → WebSocket →
    the Network Security page, live

The monitor is deliberately in-process: a window of in-memory counters only.
A single duplicate (QoS 1 redelivery) never fires — only bursts.
"""
import logging
import threading
import time
from collections import defaultdict, deque
from datetime import datetime, timezone
from typing import Dict, Optional

from events import event_types as ev
from events.event_bus import Event, event_bus
from utils.serialization import iso_utc

logger = logging.getLogger(__name__)

# ── Tunables (deliberately simple constants; no config file needed) ─────────
REPLAY_BURST = 3          # ≥3 DB-confirmed duplicates within the window = replay
FLOOD_MESSAGES = 15        # >15 messages from one sensor within the window = flood
WINDOW_SECONDS = 10        # sliding window for both counters
SENSOR_HZ_SANITY = 1.0    # 1 msg/s per sensor is already generous (3D publishes ~0.2/s)

CATEGORY_BY_CODE = {
    "UNKNOWN_SENSOR": ("UNKNOWN_SENSOR", "HIGH"),
    "SCHEMA":          ("INVALID_MESSAGE", "MEDIUM"),
    "NOT_JSON":        ("INVALID_MESSAGE", "MEDIUM"),
    "SEMANTIC":        ("INVALID_MESSAGE", "LOW"),
    "STALE":           ("REPLAY", "LOW"),
    "CLOCK":           ("REPLAY", "MEDIUM"),
}
FLOOD_CATEGORY = ("FLOOD", "HIGH")
REPLAY_CATEGORY = ("REPLAY", "MEDIUM")


class IdsMonitor:
    """In-memory sliding-window counters + DB-confirmed duplicate tracking."""

    def __init__(self, publish=None, db=None):
        self.publish = publish or event_bus.publish_sync
        self._db = db  # database.connection db_manager (or test fake); None = publish-only
        self._lock = threading.Lock()
        # sensor_id -> deque of monotonic arrival times (rate counting only)
        self._seen: Dict[str, deque] = defaultdict(deque)
        # sensor_id -> deque of (monotonic, message_id) DB-confirmed duplicates
        self._dups: Dict[str, deque] = defaultdict(deque)
        self._counts = {
            "replay": 0, "flood": 0, "published": 0,
        }

    # ------------------------------------------------------------------
    # Entry points, called by the ingestion pipeline
    # ------------------------------------------------------------------

    def observe(self, reading: dict, status: str, errors=None, code=None,
                duplicate: bool = False) -> None:
        """Record one ingested message and run the simple detectors.

        Called for EVERY message outcome. ``duplicate=True`` is set by the
        pipeline when the database's UNIQUE constraint rejected the insert —
        that is the reliable replay signal.
        """
        sensor_id = (reading or {}).get("sensor_id") or "unknown"
        message_id = (reading or {}).get("message_id")
        now = time.monotonic()

        with self._lock:
            self._prune(now)

            # Track per-sensor rate
            seen = self._seen[sensor_id]
            seen.append(now)

            # DB-confirmed duplicate → replay-burst counting
            if duplicate and message_id:
                dups = self._dups[sensor_id]
                dups.append((now, message_id))
                if len(dups) >= REPLAY_BURST:
                    n = len(dups)
                    messages = sorted({m for _, m in dups})
                    self._dups[sensor_id].clear()
                    self._counts["replay"] += 1
                    self._fire(
                        category=REPLAY_CATEGORY,
                        reading=reading, status=status, code=code,
                        extra=(
                            f"{n} duplicate deliveries within {WINDOW_SECONDS}s "
                            f"(messages: {', '.join(messages[:3])}) — replay attack or stuck publisher"
                        ),
                        kind="replay",
                    )

            # Flood detection
            if len(seen) > FLOOD_MESSAGES:
                count = len(seen)
                self._counts["flood"] += 1
                self._seen[sensor_id].clear()
                self._fire(
                    category=FLOOD_CATEGORY,
                    reading=reading, status=status, code=code,
                    extra=(
                        f"Sensor {sensor_id} sent {count} messages in "
                        f"{WINDOW_SECONDS}s (expected ≤ {int(SENSOR_HZ_SANITY * WINDOW_SECONDS)})"
                    ),
                    kind="flood",
                )

        # Validation failures → IDS categories (no lock needed: pure lookup)
        if status in ("invalid", "rejected") and code:
            category, severity = CATEGORY_BY_CODE.get(code, ("INVALID_MESSAGE", "LOW"))
            self._fire(
                category=(category, severity),
                reading=reading, status=status, code=code,
                extra="; ".join(errors or []) or "Validation failed",
                kind="validation",
            )

    # ------------------------------------------------------------------

    def _fire(self, category, reading, status, code, extra, kind) -> None:
        """Persist one security_events row and publish ids_event_detected
        (→ WebSocket → page). DB write is best-effort: a failure logs and
        continues — the live event must still reach the dashboard."""
        cat, severity = category
        sensor_id = (reading or {}).get("sensor_id") or "unknown"
        room_id = (reading or {}).get("room_id")
        now_utc = datetime.now(timezone.utc)
        payload = {
            "category": cat,
            "source": str(sensor_id)[:100],
            "severity": severity,
            "description": f"Sensor {sensor_id}: {extra}"[:500],
            "room_id": room_id,
            "validation_code": code,
            "timestamp": iso_utc(now_utc),
        }
        self._persist(sensor_id, room_id, cat, severity, payload)
        try:
            self.publish(Event(ev.IDS_EVENT_DETECTED, payload))
            self._counts["published"] += 1
        except Exception as exc:  # never break ingestion
            logger.warning("Failed to publish IDS event for %s: %s", sensor_id, exc)

    def _persist(self, sensor_id, room_id, category, severity, payload) -> None:
        """Best-effort security_events row for monitor-originated detections
        (FLOOD, REPLAY) — validation-based ones are already written by the
        pipeline's security-event path, so those are skipped here."""
        if category in ("FLOOD", "REPLAY"):
            try:
                from sensor_ingestion.database_writer import ReadingWriter
                if self._db is not None:
                    self._db.execute_write(
                        "INSERT INTO security_events (category, source, severity, description, metadata) "
                        "VALUES (%s, %s, %s, %s, %s)",
                        (category, str(sensor_id)[:100], severity,
                         payload["description"], {
                             "sensor_id": sensor_id, "room_id": room_id,
                             "kind": payload.get("validation_code") or category.lower(),
                         }),
                    )
            except Exception as exc:
                logger.debug("IDS security_events write skipped: %s", exc)

    def _prune(self, now: float) -> None:
        """Drop entries older than the window (called with the lock held)."""
        cutoff = now - WINDOW_SECONDS
        for sensor, dq in list(self._seen.items()):
            while dq and dq[0] < cutoff:
                dq.popleft()
            if not dq:
                del self._seen[sensor]
        for sensor, dq in list(self._dups.items()):
            while dq and dq[0][0] < cutoff:
                dq.popleft()
            if not dq:
                del self._dups[sensor]

    # ------------------------------------------------------------------

    def snapshot(self) -> dict:
        with self._lock:
            return {**self._counts, "tracked_sensors": len(self._seen)}

    def reset(self) -> None:
        """Clear all counters (test helper)."""
        with self._lock:
            self._seen.clear()
            self._dups.clear()


# Singleton, wired by the ingestion pipeline
_monitor: Optional[IdsMonitor] = None


def get_ids_monitor() -> IdsMonitor:
    global _monitor
    if _monitor is None:
        from database.connection import db_manager
        _monitor = IdsMonitor(db=db_manager)
    return _monitor
