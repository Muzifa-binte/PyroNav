"""Simulate the five IDS attack scenarios against the pipeline (no broker needed).

Catches published ids_event_detected events with a fake event bus and prints
what the Network Security page would receive.
"""
import json
import sys
from datetime import datetime, timedelta, timezone

sys.path.insert(0, ".")

from events import event_types as ev
from sensor_ingestion.ids_monitor import IdsMonitor
from sensor_ingestion.message_validator import validate_message, RegisteredSensor

REGISTRY = {
    "SMOKE-ICU-01": RegisteredSensor("SMOKE-ICU-01", "icu", "smoke_heat"),
    "CO-ICU-01":    RegisteredSensor("CO-ICU-01", "icu", "co"),
    "CUR-ICU-01":   RegisteredSensor("CUR-ICU-01", "icu", "current"),
}


def base_payload(sensor_id="SMOKE-ICU-01", room_id="icu", **over):
    p = {
        "message_id": f"{sensor_id}-{datetime.now(timezone.utc).timestamp()}",
        "sensor_id": sensor_id,
        "room_id": room_id,
        "sensor_type": "smoke_heat",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "values": {"smoke": 8, "temperature": 22},
        "units": {"smoke": "ppm", "temperature": "degC"},
        "source": "attack-sim",
    }
    p.update(over)
    return p


def topic_for(sensor_id, room_id):
    return f"pyronav/v1/sensors/{room_id}/{sensor_id}/reading"


class EventCapture:
    def __init__(self):
        self.events = []

    def __call__(self, event):
        if event.event_type == ev.IDS_EVENT_DETECTED:
            self.events.append(event.data)


def run(name, messages):
    capture = EventCapture()
    monitor = IdsMonitor(publish=capture)
    for topic, payload in messages:
        result = validate_message(topic, payload, REGISTRY)
        monitor.observe(result.reading or {"sensor_id": "unknown"}, result.status,
                        result.errors, result.code)
    fired = capture.events
    print(f"--- {name} ---")
    if not fired:
        print("  (no IDS event fired)")
    for e in fired:
        print(f"  [{e['severity']:6s}] {e['category']:16s} {e['description'][:80]}")
    print()
    return fired


# 1. Unknown sensor (spoofing)
run("Attack 1: unknown sensor ID (spoofed)", [
    (topic_for("SMOKE-ICU-99", "icu"),
     json.dumps(base_payload(sensor_id="SMOKE-ICU-99"))),
])

# 2. Malformed payload
run("Attack 2: not JSON at all", [
    (topic_for("SMOKE-ICU-01", "icu"), b"\x00\x01garbage"),
])

# 3. Semantic: impossible value + wrong room
run("Attack 3: impossible smoke value (-50 ppm)", [
    (topic_for("SMOKE-ICU-01", "icu"),
     json.dumps(base_payload(values={"smoke": -50, "temperature": 22}))),
])

# 4. Replay: same message_id delivered 4 times (3 DB-confirmed duplicates)
def replay_run():
    capture = EventCapture()
    monitor = IdsMonitor(publish=capture)
    for i in range(4):
        result = validate_message(topic_for("SMOKE-ICU-01", "icu"), base_payload(message_id="REPLAY-TEST-1"))
        # simulate the pipeline: first insert succeeds, the next three are DB duplicates
        monitor.observe(result.reading, result.status, duplicate=(i > 0))
    print("--- Attack 4: replay (same message_id 4x, DB-confirmed) ---")
    for e in capture.events:
        print(f"  [{e['severity']:6s}] {e['category']:16s} {e['description'][:80]}")
    if not capture.events:
        print("  (no IDS event fired — BUG)")
    print()

replay_run()

# 5. Flood: 20 messages in a burst
run("Attack 5: flood (20 messages, one sensor)", [
    (topic_for("SMOKE-ICU-01", "icu"),
     json.dumps(base_payload(message_id=f"FLOOD-{i}")))
    for i in range(20)
])

# 6. Control: a normal reading fires nothing
run("Control: normal reading", [
    (topic_for("SMOKE-ICU-01", "icu"),
     json.dumps(base_payload(message_id="NORMAL-1"))),
])
