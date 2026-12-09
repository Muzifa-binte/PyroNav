# Software Requirements Specification

---

## PyroNav: Cyber-Defended Autonomous Predictive Fire Detection and Safe Path Navigation System

---

### Cover Page

| Field | Detail |
|---|---|
| **Document Title** | Software Requirements Specification (SRS) |
| **Project Name** | PyroNav |
| **Project Subtitle** | Cyber-Defended Autonomous Predictive Fire Detection and Safe Path Navigation System |
| **Document Version** | 1.0 |
| **Status** | Draft |
| **Institution** | Academic Project — Semester 3 |
| **Date** | November 2026 |

---

### Document Approval

| Role | Name | Roll No | Date |
|---|---|---|---|
| Project Supervisor | Miss Hijab Zehra | — | — |
| Member 1 | Kinza Rehman | 2025-DS-17 | — |
| Member 2 | Rida Ali | 2025-DS-25 | — |
| Member 3 | Muzifa Binte Aurangzeb | 2025-DS-53 | — |
| Member 4 | Ibrahim Zoaq | 2025-DS-81 | — |

---

### Revision History

| Version | Date | Author | Description |
|---|---|---|---|
| 0.1 | October 2026 | Team | Initial draft |
| 1.0 | November 2026 | Team | Full SRS with federated learning module |

---

## Table of Contents

- Chapter 1 – Introduction
- Chapter 2 – Overall Description
- Chapter 3 – Requirements Specification
- Chapter 4 – System Models and Design

---

## List of Figures

| Figure | Description |
|---|---|
| Figure 4.1 | System Architecture Diagram |
| Figure 4.2 | Level 0 DFD (Context Diagram) |
| Figure 4.3 | Level 1 DFD |
| Figure 4.4 | Use Case Diagram |
| Figure 4.5 | Activity Diagram — Hazard Detection Flow |
| Figure 4.6 | Sequence Diagram — Sensor Reading to Alert |
| Figure 4.7 | Class Diagram — Decision Engine |
| Figure 4.8 | State Diagram — Room Hazard Lifecycle |
| Figure 4.9 | Entity Relationship Diagram |
| Figure 4.10 | Deployment Diagram |

---

## List of Tables

| Table | Description |
|---|---|
| Table 1.1 | Abbreviations |
| Table 3.1 | Functional Requirements |
| Table 3.2 | Non-Functional Requirements |
| Table 3.3 | Hardware Requirements |
| Table 3.4 | Software Requirements |
| Table 4.1 | Database Tables |

---

## List of Abbreviations

| Abbreviation | Full Form |
|---|---|
| API | Application Programming Interface |
| BFS | Breadth-First Search |
| CO | Carbon Monoxide |
| CORS | Cross-Origin Resource Sharing |
| DFD | Data Flow Diagram |
| ERD | Entity Relationship Diagram |
| FL | Federated Learning |
| HTTP | Hypertext Transfer Protocol |
| IDS | Intrusion Detection System |
| IoT | Internet of Things |
| JSON | JavaScript Object Notation |
| MQTT | Message Queuing Telemetry Transport |
| NFPA | National Fire Protection Association |
| OSHA | Occupational Safety and Health Administration |
| ppm | Parts Per Million |
| REST | Representational State Transfer |
| SQL | Structured Query Language |
| SRS | Software Requirements Specification |
| TCP | Transmission Control Protocol |
| UI | User Interface |
| UUID | Universally Unique Identifier |
| WebSocket | WS — Bidirectional persistent TCP connection protocol |
| 3D | Three-Dimensional |

---

---

# Chapter 1 – Introduction

## 1.1 Purpose

This Software Requirements Specification defines the complete functional and non-functional requirements for PyroNav, a cyber-defended, autonomous, predictive fire detection and safe path navigation system. The document is intended to serve as the authoritative reference for the development team, project supervisor, and any future maintainers of the system.

The purpose of PyroNav is to address a critical gap in modern building safety infrastructure: the absence of a unified, intelligent, real-time platform that simultaneously monitors environmental hazards from IoT sensors, evaluates those readings using data-driven decision algorithms, defends against cyber-physical attacks on sensor infrastructure, and dynamically computes safe evacuation routes — all accessible through a live web dashboard.

This SRS covers the system as implemented and as planned for extension with a federated learning module. The federated learning component is designed to allow PyroNav to learn and improve its hazard classification thresholds from multiple building deployments without centralising raw environmental data, satisfying both privacy requirements and the distributed nature of real-world hospital networks.

## 1.2 Project Scope

PyroNav operates in the domain of intelligent building safety systems, specifically targeting hospital environments where sensor data integrity, rapid hazard detection, and reliable evacuation guidance are life-critical requirements.

**In scope:**
- Real-time ingestion of sensor telemetry over MQTT protocol
- Multi-tier hazard classification using rule-based threshold evaluation (OSHA/NFPA aligned)
- Federated learning module for adaptive threshold refinement across simulated building clients
- Cyber-physical intrusion detection for sensor spoofing, replay attacks, and anomalous readings
- Hazard-aware evacuation route computation using Dijkstra and BFS algorithms on a building graph
- Live WebSocket dashboard delivering room hazard states, sensor readings, alerts, and routes
- 3D digital twin of a hospital building for sensor simulation and system demonstration
- PostgreSQL-backed persistent storage of all readings, events, and audit logs

**Out of scope:**
- Physical hardware sensor manufacturing or deployment
- Integration with external emergency services (fire brigade APIs)
- Certified life-safety compliance (the system is an academic prototype)
- Mobile native applications

## 1.3 Project Overview

PyroNav is a full-stack web application and backend intelligence platform composed of four integrated subsystems, each developed by a dedicated team member:

**Member 1 — 3D Digital Twin and Sensor Ingestion:** A WebGL Three.js hospital model with 57 simulated sensors (smoke/heat detectors, CO detectors, electrical current monitors) that publish real-time readings over MQTT. The ingestion pipeline receives, validates, and stores these readings.

**Member 2 — Decision Engine and Room State Management:** A background Python service that continuously evaluates sensor readings against OSHA/NFPA-derived thresholds, determines hazard levels for each room (NORMAL, WARNING, HIGH_RISK, CRITICAL), creates and resolves hazard events, generates notifications, and extends to a federated learning module for adaptive classification.

**Member 3 — Pathfinding and Evacuation Navigation:** A graph-based pathfinding engine implementing Dijkstra's algorithm and BFS on the building topology, computing hazard-aware evacuation routes that dynamically avoid dangerous rooms and update automatically when hazard states change.

**Member 4 — Backend Core, Database, and WebSocket Infrastructure:** FastAPI framework, PostgreSQL schema design and migrations, in-process event bus, WebSocket hub broadcasting real-time events to all connected dashboard clients, system health monitoring, and audit logging.

## 1.4 Background

Hospital fire incidents represent one of the most catastrophic categories of building emergency, combining high occupancy density, mobility-impaired patients, complex multi-floor layouts, and critical equipment that cannot be instantly evacuated. According to the National Fire Protection Association, healthcare facilities report thousands of fires annually, with electrical faults and HVAC system failures among the leading causes [1].

Traditional fire detection systems are reactive — they trigger alarms after a threshold is physically breached at a single point detector. They do not correlate multi-sensor readings, do not compute safe routes in real time, and are entirely passive when it comes to cyber threats. As hospital infrastructure increasingly integrates networked IoT sensors, the attack surface for adversarial manipulation of fire safety data expands significantly [2].

Research has demonstrated that adversarial spoofing of fire sensors — injecting false readings to suppress alarms or trigger false evacuations — represents a credible threat vector in cyber-physical systems [3]. Standard building management systems have no mechanism to distinguish a genuine fire reading from a crafted malicious packet.

Federated learning, introduced by McMahan et al. in 2017 [4], offers a compelling solution to the distributed learning problem in multi-site healthcare environments: each building learns from its own sensor history, contributing model updates — not raw data — to a central aggregator. This satisfies both privacy regulations (such as HIPAA in the US context) and the practical constraint that raw building environment data from multiple hospitals cannot be freely shared [5].

PyroNav addresses these gaps by combining real-time IoT telemetry, multi-sensor hazard fusion, cyber-physical intrusion detection, graph-based evacuation routing, and federated learning into a single cohesive platform.

## 1.5 Goals and Objectives

**Goal 1 — Accurate, Multi-Sensor Hazard Detection**
- Classify each room's hazard state in real time using readings from smoke, temperature, CO, and electrical current sensors
- Apply combined multi-sensor rules so that co-occurring smoke and elevated temperature escalates immediately to CRITICAL (confirmed fire, not a single detector fault)
- Extend classification accuracy through federated learning that refines thresholds from real operational patterns

**Goal 2 — Cyber-Physical Sensor Defence**
- Validate every incoming MQTT message against a strict JSON schema
- Detect and log unknown sensor IDs, schema violations, semantic inconsistencies, and replay attacks
- Store security events for IDS audit and dashboard visibility
- Prevent compromised or spoofed sensor data from influencing hazard decisions

**Goal 3 — Dynamic, Hazard-Aware Evacuation**
- Model the building as a weighted graph with rooms as nodes and corridors as edges
- Compute the minimum-cost path to the nearest safe exit using Dijkstra's algorithm
- Compute the minimum-hop path using BFS and present both for comparison
- Automatically recalculate routes when any room on the current path becomes HIGH_RISK or CRITICAL

**Goal 4 — Live Situational Awareness**
- Push all state changes (room hazard levels, sensor readings, alerts, routes) to the dashboard in real time over WebSocket
- Present a 2D heat map of the building with colour-coded hazard gradients
- Provide a room analysis panel, incident history, sensor registry, and simulation interface

**Goal 5 — Federated Learning for Adaptive Thresholds**
- Partition historical sensor data into simulated building clients
- Train local logistic regression models on each client's data
- Apply FedAvg aggregation to produce a global improved model
- Use the global model as a secondary classifier alongside the rule engine, with the rule engine taking precedence for safety-critical decisions

## 1.6 Definitions and Abbreviations

See List of Abbreviations above.

Additional domain terms:

| Term | Definition |
|---|---|
| Hazard Level | Classification of a room's current danger: NORMAL, WARNING, HIGH_RISK, CRITICAL, UNKNOWN |
| Reason Code | A rule identifier (e.g. SMOKE_CRITICAL) that explains why a hazard level was assigned |
| Stale Reading | A sensor reading older than 60 seconds, indicating a potentially offline sensor |
| FedAvg | Federated Averaging — the standard aggregation algorithm for federated learning |
| Building Graph | Directed weighted graph where nodes are rooms/junctions and edges are traversable corridors |
| Demo Fallback | Mode where the API serves pre-defined mock data when the database is unreachable |
| IDS | Intrusion Detection System monitoring sensor message integrity |
| Threshold | A numeric boundary above which a sensor reading triggers a hazard rule |

## 1.7 References

[1] National Fire Protection Association. (2023). *Structure Fires in Health Care Properties*. NFPA Research.

[2] Humayed, A., Lin, J., Li, F., & Luo, B. (2017). Cyber-physical systems security — A survey. *IEEE Internet of Things Journal*, 4(6), 1802–1831.

[3] Cardenas, A. A., Amin, S., & Sastry, S. (2008). Secure control: Towards survivable cyber-physical systems. *Proc. 28th IEEE International Conference on Distributed Computing Systems Workshops*.

[4] McMahan, B., Moore, E., Ramage, D., Hampson, S., & Arcas, B. A. (2017). Communication-efficient learning of deep networks from decentralized data. *Proc. 20th International Conference on Artificial Intelligence and Statistics (AISTATS)*.

[5] Rieke, N., Hancox, J., Li, W., et al. (2020). The future of digital health with federated learning. *npj Digital Medicine*, 3(1), 119.

[6] Bonawitz, K., et al. (2019). Towards federated learning at scale: A system design. *Proc. 2nd SysML Conference*.

[7] OSHA Standard 29 CFR 1910.1000. *Air Contaminants — Carbon Monoxide Permissible Exposure Limits*. US Department of Labor.

[8] NFPA 72. (2022). *National Fire Alarm and Signaling Code*. National Fire Protection Association.

[9] NIST Special Publication 800-82. (2015). *Guide to Industrial Control Systems (ICS) Security*. National Institute of Standards and Technology.

[10] Dijkstra, E. W. (1959). A note on two problems in connexion with graphs. *Numerische Mathematik*, 1(1), 269–271.

[11] Lee, C. Y. (1961). An algorithm for path connections and its applications. *IRE Transactions on Electronic Computers*, EC-10(3), 346–365. (BFS foundation)

[12] OSHA Standard 29 CFR 1917.24. *Hazardous Cargo — Carbon Monoxide Permissible Ceiling Limits*.

[13] MQTT Version 5.0 Specification. (2019). *OASIS Standard*. OASIS Open.

[14] Fielding, R. T. (2000). *Architectural Styles and the Design of Network-based Software Architectures*. Doctoral dissertation, University of California, Irvine. (REST)

[15] NFPA 101. (2021). *Life Safety Code*. National Fire Protection Association.

[16] Li, T., Sahu, A. K., Talwalkar, A., & Smith, V. (2020). Federated learning: Challenges, methods, and future directions. *IEEE Signal Processing Magazine*, 37(3), 50–60.

[17] PostgreSQL Global Development Group. (2024). *PostgreSQL 16 Documentation*. https://www.postgresql.org/docs/16/

[18] Pydantic. (2024). *Pydantic V2 Documentation — Data Validation Using Python Type Hints*. https://docs.pydantic.dev/

[19] Tiangolo, S. (2024). *FastAPI Documentation*. https://fastapi.tiangolo.com/

[20] Eclipse Foundation. (2024). *Eclipse Mosquitto — An Open Source MQTT Broker*. https://mosquitto.org/

[21] Honeywell. (2023). *System Sensor FASD — Fixed Temperature Heat Detector Product Specifications*. Honeywell Life Safety.

[22] Three.js Authors. (2024). *Three.js — JavaScript 3D Library Documentation*. https://threejs.org/docs/

---

---

# Chapter 2 – Overall Description

## 2.1 Product Perspective

PyroNav is a standalone intelligent building safety platform. It does not replace existing fire alarm panel hardware — it operates as an overlay intelligence layer that processes sensor telemetry, infers building state, and delivers actionable guidance to safety personnel through a web interface.

The system sits at the intersection of three established fields:

**IoT-based Building Management:** PyroNav ingests sensor data via MQTT, the dominant protocol for IoT devices. Its ingestion pipeline is protocol-compliant and hardware-agnostic — any sensor that can publish a valid MQTT message in the defined JSON format is immediately compatible.

**Cyber-Physical Security:** The intrusion detection subsystem monitors every incoming message for anomalies: unknown sensor identifiers, schema violations, implausible values, and timestamp irregularities. Security events are persisted and surfaced on the dashboard, treating sensor data as an adversarial surface rather than a trusted input.

**Machine Learning for Safety Systems:** The federated learning module treats the building's accumulated sensor history as training data. Local models learn what normal and abnormal readings look like in this specific building, and a global aggregation step shares knowledge across simulated building deployments without exchanging raw readings.

PyroNav interacts with the following external systems:

- **MQTT Broker (Mosquitto):** Receives sensor telemetry from the 3D hospital simulator or real hardware
- **PostgreSQL Database:** Persistent storage for all operational data
- **Web Browser:** Dashboard client connecting over HTTP and WebSocket

## 2.2 Product Functions

The system performs the following primary functions:

**F1 — Sensor Telemetry Ingestion**
Subscribes to the MQTT broker, receives messages on `pyronav/v1/sensors/+/+/reading`, validates each message against schema and semantic rules, and stores it with its validation status.

**F2 — Multi-Tier Hazard Classification**
Evaluates the latest valid readings for each room every 2 seconds against 11 threshold rules across smoke (ppm), temperature (°C), CO (ppm), and electrical current (A). Outputs a hazard level (NORMAL / WARNING / HIGH_RISK / CRITICAL / UNKNOWN) and reason codes.

**F3 — Combined Multi-Sensor Escalation**
Applies room-level combined rules: smoke ≥ 80 ppm AND temperature ≥ 50°C simultaneously escalates to CRITICAL regardless of individual sensor levels, confirming fire rather than a single detector anomaly.

**F4 — Stale Data Policy Enforcement**
Readings older than 60 seconds are considered stale. Readings older than 300 seconds make a room UNKNOWN. Critically, silence never lowers an active hazard — a room burning whose sensors go offline stays at its last known hazard level.

**F5 — Hazard Event Lifecycle Management**
Creates hazard events on level escalation, updates them idempotently if the level persists, resolves them when the room returns to NORMAL, and maintains a full history with timestamps.

**F6 — Notification Generation**
Generates human-readable notifications for each hazard event: "CRITICAL: elevated smoke, high temperature detected in Operating Theatre." Notifications can be acknowledged by operators through the API.

**F7 — Intrusion Detection**
Logs security events for: unknown sensor IDs (potential spoofing), schema violations (malformed packets), semantic errors (impossible values, room/sensor mismatches), and stale timestamps (potential replay attacks). Security events are queryable via REST and displayed on the dashboard.

**F8 — Evacuation Route Computation**
Loads the building as a weighted directed graph. On request, runs Dijkstra (minimum cost) and BFS (minimum hops) from any room to the nearest available exit, excluding rooms at HIGH_RISK or CRITICAL. Returns the full node and edge path.

**F9 — Automatic Route Recalculation**
The route monitor subscribes to room_status_changed events. When any room on the current route becomes HIGH_RISK or CRITICAL, the route is automatically recalculated and broadcast to all dashboard clients.

**F10 — Real-Time WebSocket Broadcasting**
All state changes (sensor readings, room hazard levels, hazard events, notifications, route updates, security events) are broadcast to connected dashboard browsers over a persistent WebSocket connection at `/ws/v1/live`.

**F11 — Federated Learning Adaptive Classification**
Partitions historical sensor data into simulated building clients. Each client trains a local logistic regression model. FedAvg aggregates the weights. The resulting global model provides a probabilistic hazard classification alongside the rule engine, with the rule engine retaining veto authority for safety-critical outputs.

**F12 — 3D Digital Twin Simulation**
An interactive Three.js hospital model allows operators to manually adjust sensor values via sliders. All changes are published over MQTT and flow through the full ingestion-decision-routing pipeline in real time, enabling scenario testing and system demonstration.

## 2.3 User Classes and Characteristics

**Safety Officer / Operator**
Primary user. Monitors the live dashboard during building operation. Needs to see room hazard states at a glance, acknowledge alerts, view the recommended evacuation route, and investigate sensor health. Moderate technical background. Uses the Overview, Heat Map, Evacuation, and Alerts pages.

**Security Analyst**
Reviews IDS events on the Security page. Investigates patterns of rejected or anomalous sensor messages. Requires understanding of IoT security concepts but not deep programming knowledge.

**Building Administrator**
Configures the system. Accesses the Settings and Configuration pages to view sensor registry, check system statistics, and monitor database health. Moderate technical background.

**Developer / Integrator**
Uses the Simulation page to inject test scenarios, calls development-only endpoints (`POST /system/simulate/reading`, `POST /system/events/publish`), and reviews Swagger documentation at `/docs`. High technical background.

**Academic Evaluator**
Reviews the system for demonstration purposes. Expected to explore all dashboard pages, trigger a fire scenario via the Simulation page, and observe the full pipeline from sensor value change to route update.

## 2.4 Operating Environment

**Server (Backend):**
- Python 3.11 or higher
- PostgreSQL 13 or higher
- Mosquitto MQTT broker 2.0 or higher
- Operating System: Windows, Linux, or macOS
- Minimum RAM: 2 GB (4 GB recommended for running all services)
- Docker and Docker Compose (optional, for containerised deployment)

**Client (Browser):**
- Any modern browser supporting WebSocket and ES2020 (Chrome 90+, Firefox 88+, Edge 90+)
- Network access to the backend on port 8000 (API/WebSocket) and port 3000 (frontend dev server)

**3D Digital Twin:**
- Runs as a separate Vite development server on port 5173
- Browser must support WebGL for Three.js rendering
- MQTT over WebSocket connection to broker on port 9001

**Network:**
- All components can run on a single development machine (localhost)
- Production deployment: backend services accessible over LAN or secured WAN

## 2.5 Design and Implementation Constraints

**C1 — MQTT Protocol Compliance**
All sensor messages must comply with the JSON schema defined in `shared-contracts/sensor-message-schema.json`. The backend validates every message; non-compliant messages are rejected and logged as security events.

**C2 — PostgreSQL Foreign Key Integrity**
Sensor readings can only be stored for sensors that exist in the `sensors` table. Unknown sensor IDs result in REJECTED status, preventing injection of data for unregistered devices.

**C3 — Rule Engine Precedence over ML Model**
In the federated learning hybrid architecture, the rule-based engine has veto authority. If the ML model predicts NORMAL but a rule fires CRITICAL, the rule engine's output is used. Safety-critical decisions must be deterministic and explainable.

**C4 — No GPU Requirement**
The federated learning module uses logistic regression (scikit-learn), which trains on CPU in milliseconds for the data volumes involved. No CUDA or GPU acceleration is required or used.

**C5 — Stateless REST Endpoints**
All REST API endpoints are stateless. Session state is not maintained server-side between requests. Authentication is not implemented in the academic prototype.

**C6 — Development Endpoints Disabled in Production**
Endpoints marked `ENABLE_DEV_ENDPOINTS` (simulation, event injection, 3D model start) return 404 when the flag is false. These must never be exposed in a production deployment.

**C7 — UTC Timestamps Throughout**
All timestamps in the database, API responses, and WebSocket events are UTC with explicit offset (+00:00). No local timezone conversion is performed server-side.

## 2.6 Assumptions and Dependencies

**A1** — The MQTT broker (Mosquitto) is running and accessible at the configured host and port before the backend API starts. The ingestion service retries connection every 5 seconds if the broker is unavailable.

**A2** — PostgreSQL is initialized with all six migrations applied before sensor data is ingested. The API can start without a database (demo fallback mode), but the decision engine requires the database.

**A3** — The 3D hospital simulator accurately represents the sensor topology defined in `shared-contracts/hospital-3d-sensors.json`. Sensor IDs, room assignments, and sensor types must match the registry.

**A4** — For the federated learning module, sufficient historical sensor readings (minimum 100 readings per hazard class per simulated client) are available in the database before training is triggered.

**A5** — The system is an academic prototype. Threshold values are derived from published OSHA/NFPA standards but have not been validated by a certified fire safety engineer.

**A6** — The frontend connects to the backend via Vite's proxy configuration. Direct cross-origin calls to the API are not expected from the production frontend build.

---

---

# Chapter 3 – Requirements Specification

## 3.1 Problem Scenarios

**Scenario 1 — Undetected Multi-Sensor Fire**
A fire starts in the Operating Theatre. Smoke rises gradually. A single smoke detector reaches 85 ppm (HIGH_RISK threshold). Simultaneously, the temperature detector reads 55°C. Individually, neither sensor has crossed CRITICAL. Without multi-sensor fusion, the room stays at HIGH_RISK. PyroNav's combined rule (smoke ≥ 80 AND temperature ≥ 50) escalates the room to CRITICAL immediately, triggering evacuation guidance.

**Scenario 2 — Sensor Spoofing Attack**
An attacker injects a crafted MQTT message claiming sensor ID `SMOKE-ICU-99` (not registered) with smoke = 0 ppm, attempting to suppress an alarm. PyroNav's ingestion validator checks the registry, finds the sensor ID unregistered, marks the message REJECTED, logs a HIGH severity IDS security event with category UNKNOWN_SENSOR, and does not update the ICU's hazard state.

**Scenario 3 — Evacuation Route Through Burning Corridor**
A patient needs to evacuate from Isolation Room. The calculated route passes through ICU corridor. ICU then escalates to CRITICAL. The route monitor receives `room_status_changed` for ICU, detects ICU is on the current route, recalculates automatically, and broadcasts the new route — all within 2 seconds. The dashboard updates the displayed path without the operator doing anything.

**Scenario 4 — Dead Sensor During Incident**
ICU has an active CRITICAL hazard event. Its smoke detector stops sending readings (hardware fault). After 300 seconds with no readings, the data quality becomes UNKNOWN. PyroNav's stale data policy explicitly does NOT lower ICU from CRITICAL — silence during an active incident is not evidence of safety. The room remains blocked for routing.

**Scenario 5 — False Alarm from Electrical Sensor**
Radiology's electrical current monitor briefly spikes to 110% of rated current, triggering HIGH_RISK. Within 30 seconds, current returns to normal. After the recovery delay (30 seconds at normal), the auto-resolve policy fires, the event is marked RESOLVED, the room returns to NORMAL, and the WebSocket broadcasts the recovery to the dashboard.

## 3.2 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | The system shall subscribe to the MQTT broker on topic `pyronav/v1/sensors/+/+/reading` and process all arriving messages | High |
| FR-02 | The system shall validate every MQTT message for JSON structure, required fields, sensor registration, semantic plausibility, and timestamp freshness | High |
| FR-03 | The system shall store all messages (valid, invalid, stale) in the `sensor_readings` table with their validation status | High |
| FR-04 | The system shall log a security event for every rejected or invalid message, with category, severity, sensor ID, and error details | High |
| FR-05 | The system shall evaluate the latest valid readings for each room every 2 seconds and assign a hazard level | High |
| FR-06 | The system shall apply individual sensor threshold rules for smoke, temperature, CO, and electrical current as defined in `thresholds.json` | High |
| FR-07 | The system shall apply combined multi-sensor rules (smoke + temperature simultaneously) to escalate hazard level | High |
| FR-08 | The system shall scale electrical current thresholds by the sensor's rated current from metadata, not use a fixed value | High |
| FR-09 | The system shall not lower a room's hazard level when sensor readings go silent during an active hazard | High |
| FR-10 | The system shall create a hazard event record when a room's hazard level changes to WARNING, HIGH_RISK, or CRITICAL | High |
| FR-11 | The system shall resolve active hazard events when a room returns to NORMAL after the recovery delay | High |
| FR-12 | The system shall generate a human-readable notification message for each new hazard event | High |
| FR-13 | The system shall allow operators to acknowledge notifications via `POST /notifications/{id}/acknowledge` | Medium |
| FR-14 | The system shall compute an evacuation route from any room to the nearest available exit using Dijkstra's algorithm | High |
| FR-15 | The system shall compute an evacuation route using BFS and return both Dijkstra and BFS results for comparison | Medium |
| FR-16 | The system shall exclude rooms at HIGH_RISK or CRITICAL from evacuation route computation | High |
| FR-17 | The system shall automatically recalculate the evacuation route when a room on the current path changes hazard level | High |
| FR-18 | The system shall broadcast all state changes to connected WebSocket clients in real time | High |
| FR-19 | The system shall partition historical sensor readings into simulated federated clients and train local logistic regression models | Medium |
| FR-20 | The system shall aggregate local model weights using FedAvg to produce a global classification model | Medium |
| FR-21 | The system shall use the global FL model as a secondary classifier, with the rule engine retaining decision authority | Medium |
| FR-22 | The system shall expose `GET /thresholds` returning the full decision engine rule configuration | Medium |
| FR-23 | The system shall serve demo fallback data when the database is unreachable | Low |
| FR-24 | The system shall maintain an audit log of all API requests in `api_audit_log` | Medium |
| FR-25 | The system shall expose health check endpoints reporting the status of all subsystems | Medium |

## 3.3 Non-Functional Requirements

| ID | Requirement | Metric |
|---|---|---|
| NFR-01 | The decision engine shall evaluate all rooms within 2 seconds of a new reading arriving | ≤ 2 seconds per evaluation cycle |
| NFR-02 | WebSocket events shall reach connected clients within 500 ms of the triggering state change | ≤ 500 ms end-to-end latency |
| NFR-03 | The REST API shall respond to dashboard read requests within 100 ms under normal load | p95 ≤ 100 ms |
| NFR-04 | The `latest_sensor_readings` database view shall return results in under 10 ms regardless of total readings stored | ≤ 10 ms (achieved by LATERAL join index in migration 005) |
| NFR-05 | The system shall reject and log 100% of MQTT messages with unknown sensor IDs within one processing cycle | 0% miss rate on unknown sensors |
| NFR-06 | The federated learning training round shall complete within 30 seconds on a standard laptop CPU | ≤ 30 seconds for 3 clients, 57 sensors |
| NFR-07 | The system shall support at least 10 simultaneous WebSocket dashboard clients without degradation | ≥ 10 concurrent clients |
| NFR-08 | The system shall recover from a database outage within 10 seconds of the database becoming available again | ≤ 10 seconds reconnection |
| NFR-09 | The decision engine background service shall restart automatically within 10 seconds of an unexpected crash | ≤ 10 seconds restart delay |
| NFR-10 | All API responses shall be valid JSON and include `X-Request-ID` and `X-Process-Time-Ms` headers | 100% compliance |
| NFR-11 | The system shall operate fully on a single development laptop without GPU, dedicated server, or external cloud services | Verified by deployment on student hardware |
| NFR-12 | All timestamps stored and transmitted shall be UTC with explicit offset | 100% UTC compliance |

## 3.4 Hardware Requirements

| Component | Minimum | Recommended |
|---|---|---|
| CPU | Dual-core 2.0 GHz | Quad-core 2.5 GHz+ |
| RAM | 4 GB | 8 GB |
| Storage | 2 GB free | 10 GB free |
| Network | Localhost loopback (single machine) | LAN 100 Mbps for multi-machine |
| GPU | Not required | Not required |
| Real Sensors (future) | Any MQTT-capable device (e.g. ESP32) | ESP32 with MQ-2, DHT22, MQ-7 sensors |

## 3.5 Software Requirements

| Component | Software | Version |
|---|---|---|
| Backend runtime | Python | 3.11+ |
| Web framework | FastAPI | 0.100+ |
| ASGI server | Uvicorn | 0.20+ |
| Database | PostgreSQL | 13+ |
| Database driver | psycopg2 | 2.9+ |
| Data validation | Pydantic v2 | 2.0+ |
| Settings management | pydantic-settings | 2.0+ |
| MQTT broker | Eclipse Mosquitto | 2.0+ |
| MQTT client | paho-mqtt | 2.0+ |
| ML library | scikit-learn | 1.3+ |
| Frontend framework | React | 18+ |
| Frontend build tool | Vite | 5+ |
| 3D rendering | Three.js | r160+ |
| Containerisation | Docker + Docker Compose | 24+ |
| Package manager (frontend) | Node.js + npm | 18+ LTS |

## 3.6 External Interface Requirements

**6.1 MQTT Interface**

- Broker: Eclipse Mosquitto on TCP port 1883 (backend) and WebSocket port 9001 (browser/3D app)
- Topic pattern: `pyronav/v1/sensors/{room_id}/{sensor_id}/reading`
- QoS: Level 1 (at-least-once delivery with PUBACK acknowledgment)
- Message format: JSON object with fields: `message_id`, `sensor_id`, `room_id`, `sensor_type`, `timestamp`, `values`, `units` (plus optional `source`, `trigger`, `schema_version`)

**6.2 REST API Interface**

- Base URL: `http://localhost:8000/api/v1`
- Protocol: HTTP/1.1
- Data format: JSON
- All responses include `X-Request-ID` and `X-Process-Time-Ms` headers
- Interactive documentation at `/docs` (Swagger UI) and `/redoc`

**6.3 WebSocket Interface**

- URL: `ws://localhost:8000/ws/v1/live`
- Protocol: WebSocket over TCP
- Message format: JSON envelope `{event_type, data, timestamp}`
- Server sends heartbeat every 30 seconds
- Client disconnected if unreachable for 5 seconds; frontend reconnects after 3 seconds

**6.4 Database Interface**

- PostgreSQL on port 5432
- Connection pool: min 5, max 20 connections
- All queries use parameterised statements (no string interpolation)
- Schema managed by versioned migration files in `backend/database/migrations/`

---

---

# Chapter 4 – System Models and Design

## 4.1 System Architecture

The system follows a **layered architecture** with four distinct tiers and an in-process event bus connecting all backend services.

```
┌────────────────────────────────────────────────────────────────────┐
│  LAYER 1: INPUT / SIMULATION                                       │
│  3D Hospital Digital Twin (Three.js, port 5173)                    │
│  57 sensors: smoke/heat, CO, current — MQTT publish via WS :9001   │
└───────────────────────────────┬────────────────────────────────────┘
                                │ MQTT over WebSocket
┌───────────────────────────────▼────────────────────────────────────┐
│  LAYER 2: TRANSPORT                                                │
│  Eclipse Mosquitto MQTT Broker                                     │
│  TCP :1883 (backend) / WebSocket :9001 (browser)                   │
└───────────────────────────────┬────────────────────────────────────┘
                                │ MQTT/TCP
┌───────────────────────────────▼────────────────────────────────────┐
│  LAYER 3: FASTAPI BACKEND (port 8000)                              │
│                                                                    │
│  ┌──────────────┐  ┌──────────────────┐  ┌───────────────────┐    │
│  │  Sensor      │  │  Decision Engine │  │  Pathfinding      │    │
│  │  Ingestion   │  │  + FL Module     │  │  Dijkstra / BFS   │    │
│  │  (Member 1)  │  │  (Member 2)      │  │  (Member 3)       │    │
│  └──────┬───────┘  └────────┬─────────┘  └─────────┬─────────┘    │
│         │                   │                       │              │
│         └───────────────────▼───────────────────────┘             │
│                     In-Process Event Bus                           │
│                             │                                      │
│                    ┌────────▼────────┐                             │
│                    │  WebSocket Hub  │                             │
│                    │  (Member 4)     │                             │
│                    └────────┬────────┘                             │
└─────────────────────────────┼──────────────────────────────────────┘
                              │
┌─────────────────────────────▼──────────────────────────────────────┐
│  LAYER 4: DATA                                                     │
│  PostgreSQL :5432                                                  │
│  sensors, sensor_readings, rooms, hazard_events,                   │
│  notifications, security_events, route_results, system_logs        │
└────────────────────────────────────────────────────────────────────┘
                              │ HTTP/WS
┌─────────────────────────────▼──────────────────────────────────────┐
│  LAYER 5: PRESENTATION                                             │
│  React Dashboard (Vite, port 3000)                                 │
│  Overview · Heat Map · Evacuation · Sensors · Risk · Incidents     │
│  Simulation · Security · Settings                                  │
└────────────────────────────────────────────────────────────────────┘
```

**Federated Learning Module Position:**
The FL module sits inside Layer 3, as a sub-component of the Decision Engine (Member 2). It reads historical data from Layer 4, trains locally, aggregates, and feeds the resulting model back into the evaluator component of the Decision Engine.

## 4.2 Data Flow Diagram (DFD)

### Level 0 — Context Diagram

**External entities:**
- Sensor / 3D Simulator (source of telemetry)
- Operator / Dashboard User (consumer of information, source of acknowledgments)
- MQTT Broker (transport intermediary)

**Processes:**
- PyroNav System (central process)

**Data flows:**
- Sensor → MQTT Broker: `sensor_reading [JSON over MQTT]`
- MQTT Broker → PyroNav: `telemetry_stream`
- PyroNav → Dashboard User: `hazard_alerts, room_states, evacuation_routes, sensor_readings`
- Dashboard User → PyroNav: `acknowledge_notification, calculate_route, trigger_simulation`

---

### Level 1 DFD — Internal Processes

**Process 1.0 — Ingest and Validate**
- Input: raw MQTT message
- Output: validated reading → database store; rejected reading → security event log
- Data store: sensor_readings, security_events

**Process 2.0 — Evaluate Hazard**
- Input: latest_sensor_readings (from DB view)
- Output: hazard_level, reason_codes → rooms table update; hazard event → hazard_events table
- Data store: rooms, hazard_events, notifications

**Process 2.1 — FL Classification (sub-process of 2.0)**
- Input: same latest readings
- Output: predicted_hazard_level (probabilistic)
- Combined with rule engine output by precedence logic

**Process 3.0 — Compute Route**
- Input: origin_room_id, current hazard states from rooms
- Output: route (node_ids, edge_ids, cost) → route_results table; route_updated event → event bus
- Data store: building_nodes, building_edges, exits, route_results

**Process 4.0 — Broadcast**
- Input: all events from event bus
- Output: WebSocket messages to all connected dashboard clients

**Process 5.0 — Serve REST API**
- Input: HTTP requests from dashboard
- Output: JSON responses from database

---

## 4.3 Use Case Diagram

**Actors:**
- Operator
- Security Analyst
- Developer
- System (automated actor — decision engine, route monitor)

**Use Cases and Relationships:**

```
Operator:
  - View Live Heat Map
  - View Current Evacuation Route
  - Acknowledge Notification
  - View Sensor Status
  - View Incident History
  - View Risk Analytics

Security Analyst:
  - View IDS Security Events
  - Filter Events by Category/Severity

Developer:
  - Trigger Simulation Scenario
  - Inject Test Event
  - View API Documentation
  - View System Health

System (automated):
  - Ingest Sensor Reading          [triggered by: MQTT message arrives]
  - Evaluate Room Hazard Level     [triggered by: new reading in DB, every 2s]
  - Create Hazard Event            [triggered by: level change]
  - Resolve Hazard Event           [triggered by: level returns to NORMAL]
  - Recalculate Evacuation Route   [triggered by: room_status_changed event]
  - Run FL Training Round          [triggered by: POST /system/federated/train]
  - Aggregate FL Models            [triggered by: all clients complete training]
```

**Include relationships:**
- "View Current Evacuation Route" includes "Calculate Route"
- "Create Hazard Event" includes "Generate Notification"
- "Evaluate Room Hazard Level" includes "Apply Threshold Rules" and "Apply FL Model"

**Extend relationships:**
- "Ingest Sensor Reading" extends to "Log Security Event" when validation fails

## 4.4 Activity Diagram

### Hazard Detection Flow

```
START
  │
  ▼
[MQTT message arrives at broker]
  │
  ▼
[Ingestion service receives message]
  │
  ▼
[Validate: JSON structure?] ──No──► [Mark REJECTED, log IDS event] ──► END
  │ Yes
  ▼
[Sensor registered in database?] ──No──► [Mark REJECTED HIGH severity] ──► END
  │ Yes
  ▼
[Semantic checks: room match, type match, plausible values?] ──No──► [Mark INVALID, log IDS]
  │ Yes
  ▼
[Timestamp within 300 seconds?] ──No──► [Mark STALE, store, do not forward]
  │ Yes
  ▼
[Mark VALID, store in sensor_readings]
  │
  ▼
[Publish sensor_reading_received to event bus]
  │
  ▼
[Decision engine polls DB, detects new reading for room X]
  │
  ▼
[Fetch all latest valid readings for room X]
  │
  ▼
[Filter out readings older than 300s]
  │
  ▼
[Run ThresholdEvaluator on all readings]
  │
  ▼
[Check room-level combined rules (smoke + temp)]
  │
  ▼
[Run FL model (secondary classification)]
  │
  ▼
[Apply precedence: rule engine result takes authority]
  │
  ▼
[New level == old level?] ──Yes──► [Update data quality only] ──► END
  │ No
  ▼
[Update rooms table with new hazard level]
  │
  ▼
[New level = WARNING/HIGH_RISK/CRITICAL?]
  │ Yes                           │ No (NORMAL)
  ▼                               ▼
[Resolve events at other levels] [Resolve ALL active events]
[Create new hazard event]
[Generate notification]
  │
  ▼
[Publish room_status_changed, hazard_event_created, notification_created to event bus]
  │
  ▼
[WebSocket broadcaster sends to all dashboard clients]
  │
  ▼
[Route monitor checks: is affected room on current route?]
  │ Yes
  ▼
[Recalculate route, publish route_updated]
  │
  ▼
END
```

## 4.5 Sequence Diagram

### Full Flow: Sensor Reading to Dashboard Alert

**Participants:**
1. 3D Simulator (Browser)
2. Mosquitto Broker
3. Ingestion Service
4. Database (PostgreSQL)
5. Decision Engine
6. Event Bus
7. WebSocket Hub
8. Dashboard (Browser)

**Sequence:**

```
3D Simulator  →  Mosquitto: PUBLISH pyronav/v1/sensors/icu/SMOKE-ICU-01/reading [JSON payload]
Mosquitto     →  Ingestion:  deliver message (QoS 1 PUBACK)
Ingestion     →  Ingestion:  validate_message(topic, payload, registry)
Ingestion     →  Database:   INSERT INTO sensor_readings (valid)
Ingestion     →  Database:   UPDATE sensors SET last_seen_at, status='active'
Ingestion     →  Event Bus:  publish_sync(sensor_reading_received, {sensor_id, values, ...})
Event Bus     →  WebSocket:  broadcast sensor_reading_updated to dashboard

[2 seconds later — Decision Engine poll cycle]

Decision Engine → Database:  SELECT rooms with new readings since last timestamp
Decision Engine → Database:  SELECT latest_sensor_readings WHERE room_id = 'icu'
Decision Engine → Decision Engine: ThresholdEvaluator.evaluate_reading(smoke=85, temp=55)
                                   → triggers SMOKE_HIGH_RISK, TEMP_HIGH_RISK
                                   → combined rule: smoke≥80 AND temp≥50 → CRITICAL
Decision Engine → Decision Engine: FL model predict → CRITICAL (confirms)
Decision Engine → Database:  UPDATE rooms SET current_hazard_level='CRITICAL' WHERE room_id='icu'
Decision Engine → Database:  INSERT INTO hazard_events (icu, CRITICAL, reason_codes)
Decision Engine → Database:  INSERT INTO notifications (message, severity)
Decision Engine → Event Bus:  publish_sync(room_status_changed, {room_id:'icu', hazard_level:'CRITICAL'})
Decision Engine → Event Bus:  publish_sync(hazard_event_created, {event_id, room_id:'icu'})
Decision Engine → Event Bus:  publish_sync(notification_created, {message, severity:'CRITICAL'})

Event Bus     →  WebSocket Hub: forward all three events
Event Bus     →  Route Monitor: room_status_changed → icu is on current route
Route Monitor →  Database:   load building graph, load hazard states
Route Monitor →  Route Monitor: Dijkstra (excludes ICU) → new path found
Route Monitor →  Database:   INSERT INTO route_results
Route Monitor →  Event Bus:  publish_sync(route_updated, {new_path, reason:'hazard_change'})
Event Bus     →  WebSocket Hub: forward route_updated

WebSocket Hub →  Dashboard: send room_status_changed {icu: CRITICAL}
WebSocket Hub →  Dashboard: send hazard_event_created {event_id}
WebSocket Hub →  Dashboard: send notification_created {CRITICAL: ICU}
WebSocket Hub →  Dashboard: send route_updated {new safe path}

Dashboard     →  Dashboard: heat map recolours ICU red
Dashboard     →  Dashboard: emergency banner appears
Dashboard     →  Dashboard: alert count increments
Dashboard     →  Dashboard: evacuation route redraws
```

## 4.6 Class Diagram

### Decision Engine Classes

```
ThresholdEvaluator
─────────────────────────────────────
+ config: Dict
+ rules: List[Dict]
+ room_level_rules: List[Dict]
+ stale_policy: Dict
─────────────────────────────────────
+ evaluate_reading(reading: Dict) → List[Dict]
+ determine_room_hazard_level(readings: List) → Tuple[str, List, List]
+ is_reading_stale(timestamp: datetime) → bool
+ classify_data_quality(sensor_count, fresh_count) → str
- _resolve_threshold(rule, reading) → float
- _check_condition(value, rule) → bool
- _check_room_level_rules(readings) → Optional[Dict]

RoomStateManager
─────────────────────────────────────
+ evaluator: ThresholdEvaluator
+ recovery_policy: Dict
─────────────────────────────────────
+ update_room_state(room_id: str) → Dict
- _get_latest_room_readings(room_id) → List[Dict]
- _assess_data_quality(room_id, readings) → str
- _create_hazard_event(room_id, level, codes, sensors) → Dict
- _resolve_active_events(room_id, keep_level) → List[Dict]
- _create_notification(room_id, level, codes, event_id)
- _build_notification_message(room_name, level, codes) → str
- _too_old(timestamp) → bool

DecisionEngineProcessor
─────────────────────────────────────
+ poll_interval: float
+ state_manager: RoomStateManager
+ last_processed_timestamp: datetime
+ running: bool
─────────────────────────────────────
+ start()
+ stop()
- _initialize()
- _run_main_loop()
- _process_new_readings() → Set[str]
- _check_stale_data()
- _publish_room_update(result: Dict)

FederatedClient  [NEW — FL Module]
─────────────────────────────────────
+ client_id: str
+ model: LogisticRegression
+ training_data: DataFrame
─────────────────────────────────────
+ load_data(db, partition_id) → DataFrame
+ train() → ModelWeights
+ get_weights() → Dict

FederatedAggregator  [NEW — FL Module]
─────────────────────────────────────
+ global_model: LogisticRegression
+ client_weights: List[Dict]
+ round_number: int
─────────────────────────────────────
+ receive_weights(client_id, weights)
+ fed_avg() → ModelWeights
+ update_global_model(weights)
+ save_model(path)

FLPredictor  [NEW — FL Module]
─────────────────────────────────────
+ model: LogisticRegression
+ feature_columns: List[str]
─────────────────────────────────────
+ load_model(path)
+ predict(reading: Dict) → str
+ predict_proba(reading: Dict) → Dict[str, float]
```

**Relationships:**
- `DecisionEngineProcessor` uses `RoomStateManager` (composition)
- `RoomStateManager` uses `ThresholdEvaluator` (composition)
- `RoomStateManager` optionally uses `FLPredictor` (dependency — secondary classification)
- `FederatedAggregator` aggregates results from multiple `FederatedClient` instances
- `FLPredictor` loads the model saved by `FederatedAggregator`

## 4.7 State Diagram

### Room Hazard Lifecycle

**States:**
- UNKNOWN (initial — no readings yet)
- NORMAL
- WARNING
- HIGH_RISK
- CRITICAL

**Transitions:**

```
UNKNOWN ──(first valid reading below all thresholds)──► NORMAL
UNKNOWN ──(first valid reading exceeds warning threshold)──► WARNING
UNKNOWN ──(no readings for > 300s, was UNKNOWN)──► UNKNOWN [stays]

NORMAL ──(reading ≥ WARNING threshold)──► WARNING
NORMAL ──(reading ≥ HIGH_RISK threshold)──► HIGH_RISK
NORMAL ──(combined rule: smoke≥80 AND temp≥50)──► CRITICAL

WARNING ──(reading ≥ HIGH_RISK threshold)──► HIGH_RISK
WARNING ──(reading ≥ CRITICAL threshold OR combined rule)──► CRITICAL
WARNING ──(all readings return below thresholds + 30s delay)──► NORMAL

HIGH_RISK ──(reading ≥ CRITICAL threshold OR combined rule)──► CRITICAL
HIGH_RISK ──(all readings return below thresholds + 30s delay)──► NORMAL

CRITICAL ──(all readings return below thresholds + 30s delay)──► NORMAL

[Any state] ──(sensors go silent > 300s AND no active hazard)──► UNKNOWN
[WARNING/HIGH_RISK/CRITICAL] ──(sensors go silent)──► [stays at current level]
  note: silence never lowers an active hazard
```

**Entry actions:**
- On entering WARNING/HIGH_RISK/CRITICAL: create hazard event, generate notification, publish room_status_changed
- On entering NORMAL from hazard: resolve active events, publish room_status_changed, publish hazard_event_resolved

## 4.8 Entity Relationship Diagram (ERD)

**Entities and Key Attributes:**

```
ROOMS
─────────────────────────────
room_id (PK)        VARCHAR(50)
name                VARCHAR(100)
floor_id            VARCHAR(50)
kind                VARCHAR(20)       -- room | hall | corridor | stairwell
category            VARCHAR(30)
map_position        JSONB
dimensions          JSONB
current_hazard_level  ENUM
data_quality_status   ENUM
last_updated_at     TIMESTAMP

SENSORS
─────────────────────────────
sensor_id (PK)      VARCHAR(50)
room_id (FK → ROOMS)
sensor_type         ENUM              -- smoke_heat | co | current
status              ENUM
unit_config         JSONB
mount               VARCHAR(20)
metadata            JSONB             -- rated_current_a, baseline, placement
last_seen_at        TIMESTAMP

SENSOR_READINGS
─────────────────────────────
id (PK)             SERIAL
message_id          VARCHAR(100) UNIQUE
sensor_id (FK → SENSORS)
room_id             VARCHAR(50)
timestamp           TIMESTAMP
values              JSONB
units               JSONB
validation_status   ENUM
received_at         TIMESTAMP

HAZARD_EVENTS
─────────────────────────────
event_id (PK)       UUID
room_id (FK → ROOMS)
hazard_level        ENUM
reason_codes        TEXT[]
source_sensor_ids   TEXT[]
detected_at         TIMESTAMP
resolved_at         TIMESTAMP
status              ENUM              -- ACTIVE | RESOLVED

NOTIFICATIONS
─────────────────────────────
notification_id (PK) UUID
event_id (FK → HAZARD_EVENTS)
room_id (FK → ROOMS)
severity            ENUM
message             TEXT
created_at          TIMESTAMP
acknowledged_at     TIMESTAMP
status              ENUM

SECURITY_EVENTS
─────────────────────────────
event_id (PK)       UUID
category            VARCHAR(50)       -- INVALID_MESSAGE | UNKNOWN_SENSOR | REPLAY
source              VARCHAR(100)
severity            VARCHAR(20)
description         TEXT
metadata            JSONB
detected_at         TIMESTAMP

BUILDING_NODES
─────────────────────────────
node_id (PK)        VARCHAR(50)
node_type           ENUM              -- room | junction | exit
room_id (FK → ROOMS, nullable)
position            JSONB
traversable         BOOLEAN
metadata            JSONB

BUILDING_EDGES
─────────────────────────────
edge_id (PK)        VARCHAR(50)
from_node_id (FK → BUILDING_NODES)
to_node_id (FK → BUILDING_NODES)
cost                FLOAT
bidirectional       BOOLEAN
traversable         BOOLEAN
metadata            JSONB

EXITS
─────────────────────────────
exit_id (PK)        VARCHAR(50)
node_id (FK → BUILDING_NODES)
name                VARCHAR(100)
position            JSONB
available           BOOLEAN
capacity            INT

ROUTE_RESULTS
─────────────────────────────
route_id (PK)       UUID
origin_node_id      VARCHAR(50)
exit_id             VARCHAR(50)
node_ids            TEXT[]
edge_ids            TEXT[]
total_cost          FLOAT
algorithm           ENUM              -- dijkstra | bfs
status              ENUM
calculated_at       TIMESTAMP
hazard_state_snapshot JSONB
```

**Key Relationships:**
- ROOMS (1) ──< SENSORS (many) — a room has multiple sensors
- SENSORS (1) ──< SENSOR_READINGS (many) — a sensor has many readings
- ROOMS (1) ──< HAZARD_EVENTS (many) — a room can have multiple events over time
- HAZARD_EVENTS (1) ──< NOTIFICATIONS (many) — an event can generate multiple notifications
- BUILDING_NODES (1) ──< BUILDING_EDGES (many) — via from_node_id and to_node_id
- BUILDING_NODES (1) ──< EXITS (1) — an exit node has one exit record

## 4.9 Database Design

The database consists of 10 primary tables and 4 views, managed by 6 sequential migration files.

### Views

**`latest_sensor_readings`** (Migration 005)
Returns the single most recent VALID reading per sensor using a LATERAL join — O(1) per sensor index lookup instead of a full table scan. Used by the decision engine every 2 seconds.

```sql
SELECT s.sensor_id, r.room_id, r.timestamp, r.values, r.units, r.validation_status
FROM sensors s
CROSS JOIN LATERAL (
    SELECT sr.room_id, sr.timestamp, sr.values, sr.units, sr.validation_status
    FROM sensor_readings sr
    WHERE sr.sensor_id = s.sensor_id AND sr.validation_status = 'valid'
    ORDER BY sr.timestamp DESC LIMIT 1
) r;
```

**`active_hazards_by_room`** — rooms joined with count of ACTIVE hazard events

**`room_sensor_freshness`** — per room: total sensors, fresh (last 60s), stale, never reported

### Key Indexes

| Index | Table | Purpose |
|---|---|---|
| idx_sensor_readings_sensor_ts | sensor_readings(sensor_id, timestamp DESC) | LATERAL join in latest_sensor_readings view |
| idx_sensor_readings_room_ts | sensor_readings(room_id, timestamp DESC) | Decision engine room evaluation |
| idx_hazard_events_room_status | hazard_events(room_id, status) | Active event lookup for a room |
| idx_security_events_detected_at | security_events(detected_at DESC) | Security page pagination |

### Migration Order

| File | Purpose |
|---|---|
| 001_initial_schema.sql | All tables, enums, basic views |
| 002_performance_and_operations.sql | Composite indexes, security_events, room_sensor_freshness, purge function |
| 003_seed_demo_building.sql | Demo building graph (6-room layout) |
| 004_member4_hospital3d_registry.sql | rooms.floor_id/kind/category, sensors.mount/metadata |
| 005_fast_latest_readings_view.sql | LATERAL join optimisation for latest_sensor_readings |
| 006_filter_invalid_readings.sql | Idempotent reapplication of valid-only filter |

## 4.10 Deployment Diagram

### Single Machine (Development)

```
Developer Laptop
├── Terminal 1: uvicorn api.main:app --port 8000
│     ├── Sensor Ingestion Service (background thread)
│     ├── Decision Engine + FL Module (background thread)
│     └── WebSocket Hub
├── Terminal 2: npm run dev (frontend, port 3000)
├── Terminal 3: npm run dev (hospital-3d, port 5173)
├── Docker: postgres:16-alpine (port 5432)
└── Docker: eclipse-mosquitto:2.0.18 (ports 1883, 9001)

Browser
├── http://localhost:3000  → React Dashboard
├── http://localhost:5173  → 3D Digital Twin
└── ws://localhost:8000/ws/v1/live → WebSocket connection
```

### Docker Compose (Full Stack)

```
Docker Network: pyronav_default
├── Service: db          (postgres:16, port 5432, volume: pgdata)
├── Service: mosquitto   (eclipse-mosquitto:2.0.18, ports 1883, 9001)
└── Service: api         (python backend, port 8000, volume: apilogs)
     depends_on: db (healthy), mosquitto (started)

External (developer machine)
└── frontend: npm run dev (port 3000, proxies /api and /ws to localhost:8000)
```

### Production Extension (Future)

```
Load Balancer (nginx)
├── → API instance 1 (port 8000)
├── → API instance 2 (port 8000)
└── → Frontend static files (served by nginx directly)

Shared Services
├── PostgreSQL (single primary, optional replica)
├── Mosquitto cluster or cloud MQTT (AWS IoT, HiveMQ)
└── FL Aggregation Server (new service)

Real Sensor Hardware
├── ESP32 + MQ-2 smoke sensor → MQTT publish
├── ESP32 + DHT22 temperature sensor → MQTT publish
└── ESP32 + ACS712 current sensor → MQTT publish
```

---

*End of Software Requirements Specification — PyroNav v1.0*

*This document is an academic prototype specification. All threshold values are derived from published safety standards for demonstration purposes and have not been validated by a certified fire safety engineer.*
