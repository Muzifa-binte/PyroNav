# PyroNav IDS — Intrusion Detection System

Simple, rule-based, reliable-by-design. No ML, no anomaly scoring for security:
every rule is deterministic and explainable in one sentence.

## Rules

| # | Category | Severity | Rule (one sentence) | Where checked |
|---|----------|----------|----------------------|---------------|
| 1 | `UNKNOWN_SENSOR` | HIGH | Sensor ID is not in the registry | message_validator (registry lookup) |
| 2 | `INVALID_MESSAGE` | MEDIUM | Payload is not JSON / violates schema | message_validator (pydantic) |
| 3 | `INVALID_MESSAGE` | LOW | Values outside plausible ranges, room/type mismatch, topic mismatch | message_validator (semantic) |
| 4 | `REPLAY` | MEDIUM | Database UNIQUE constraint reports ≥3 duplicate deliveries of the same message_id within 10 s | ids_monitor (DB-confirmed signal) |
| 5 | `FLOOD` | HIGH | One sensor sends >15 messages within 10 s | ids_monitor (rate window) |
| 6 | `REPLAY` | LOW/MEDIUM | Timestamp in the future or >5 min old | message_validator (clock) |

## Design decisions (for the defense)

- **Replay ground truth is the database.** The first implementation counted
  duplicates in the monitor's own memory, which produced a false event for
  legitimate QoS-1 redeliveries across pipeline restarts. The UNIQUE
  constraint on `sensor_readings.message_id` is the authoritative duplicate
  signal; a *burst* of DB-rejected duplicates is replay.
- **Single duplicates never fire.** MQTT QoS 1 guarantees at-least-once
  delivery, so one redelivery is protocol behavior, not an attack. Only the
  third DB-confirmed duplicate in the window fires.
- **Validation failures are logged, not just dropped.** Rejected messages
  never enter `sensor_readings` (no FK to violate), but every failure writes
  a `security_events` row and publishes `ids_event_detected`.
- **Zero new dependencies.** Everything runs on the existing pipeline,
  event bus, and tables.

## Data flow

```
MQTT message
   → validate_message (rules 1,2,3,6)
   → IngestionPipeline._process
       ├─ rejected/invalid → security_events row + observe()
       └─ valid → store → DB duplicate? ── observe(duplicate=True)
                              │
                     IdsMonitor (rules 4,5)
                              │
              ids_event_detected (event bus)
                              │
              WebSocket → Network Security page (live)
                              │
              security_events table (audit, REST /api/v1/security/events)
```

## Live demo attacks (from any MQTT client)

```bash
# 1. Spoofed sensor
mosquitto_pub -t pyronav/v1/sensors/icu/SMOKE-ICU-99/reading \
  -m '{"sensor_id":"SMOKE-ICU-99","room_id":"icu","sensor_type":"smoke_heat","timestamp":"<now>","values":{"smoke":0,"temperature":20}}'

# 2. Malformed payload
mosquitto_pub -t pyronav/v1/sensors/icu/SMOKE-ICU-01/reading -m 'not json'

# 3. Impossible value
#   (send smoke: -50 in the values object)

# 4. Replay: send the same message (same message_id) 4+ times rapidly

# 5. Flood: publish 20+ messages from one sensor in <10 s
```

Verify without a broker: `python scripts/verify_ids.py` (simulates all five
attacks against the pipeline and prints the events the page would receive).

## Files

| File | Role |
|---|---|
| `message_validator.py` | Rules 1, 2, 3, 6 (pre-existing, unchanged) |
| `ids_monitor.py` | Rules 4, 5 + event publishing |
| `pipeline.py` | Wires every message outcome into the monitor |
| `database_writer.py` | security_events persistence (pre-existing) |
| `../scripts/verify_ids.py` | Attack simulation harness |
