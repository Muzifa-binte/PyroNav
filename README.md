<!-- ═══════════════════════════════════════════════════════════════════════════ -->
<!--                        PYRONAV  —  README.md                              -->
<!-- ═══════════════════════════════════════════════════════════════════════════ -->

<div align="center">

<!-- ── HERO BANNER ──────────────────────────────────────────────────────────── -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0A1628,50:0D2147,100:1A3A6B&height=220&section=header&text=PyroNav&fontSize=85&fontColor=F97316&fontAlignY=40&desc=Predictive%20Fire%20Safety%20%C2%B7%20Cyber-Defended%20Emergency%20Egress&descAlignY=62&descColor=7EB8D4&animation=fadeIn" alt="PyroNav Banner" width="100%"/>

<!-- ── ANIMATED TYPEWRITER ───────────────────────────────────────────────────── -->
<img src="https://readme-typing-svg.demolab.com?font=Orbitron&weight=700&size=20&duration=3000&pause=800&color=F97316&center=true&vCenter=true&multiline=false&width=750&height=50&lines=Detect+Risk.+Defend+Telemetry.+Guide+Evacuation.;Real-Time+IoT+Fire+Safety+Monitoring;Cyber-Aware+Intrusion+Detection+System;Dijkstra+%2B+BFS+Hazard-Aware+Routing;Hospital+Digital+Twin+%2B+Live+Dashboard" alt="Typing SVG" />

<!-- ── BADGE ROW ──────────────────────────────────────────────────────────────── -->
<br/>

[![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=20232A)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-13%2B-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![MQTT](https://img.shields.io/badge/MQTT-Mosquitto-660066?style=for-the-badge&logo=eclipsemosquitto&logoColor=white)](https://mosquitto.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

<br/>

<!-- ── STATS BADGES ───────────────────────────────────────────────────────────── -->
![GitHub last commit](https://img.shields.io/github/last-commit/Muzifa-binte/PyroNav?style=flat-square&color=F97316&label=Last+Commit)
![Made with Python](https://img.shields.io/badge/Made%20with-Python%203.11%2B-3776AB?style=flat-square&logo=python&logoColor=white)
![License](https://img.shields.io/badge/License-Academic%20Research-10B981?style=flat-square)
![Status](https://img.shields.io/badge/Status-Active%20Development-F97316?style=flat-square)

</div>

---

<!-- ── QUICK-NAV ────────────────────────────────────────────────────────────────── -->
<div align="center">

### 🧭 Navigate

[Architecture](#-system-architecture) · [Pipeline](#-real-time-response-pipeline) · [Capabilities](#-key-capabilities--modules) · [Quick Start](#-quick-start-guide) · [Data Flow](#-live-sensor-data-flow) · [Repository](#-repository-layout) · [Team](#-project-team)

</div>

---

<!-- ── TECH STACK ICONS ───────────────────────────────────────────────────────── -->
## 🧰 Technology Stack

<div align="center">
<img src="https://skillicons.dev/icons?i=python,fastapi,react,vite,postgres,docker,threejs,powershell&perline=8" alt="PyroNav technology stack" />
</div>

<br/>

<table align="center" width="90%">
<tr>
<td width="50%" valign="top">

### Backend
- **Python** 3.11 – 3.14
- **FastAPI** 0.143.1 — High-performance async web framework
- **Uvicorn** 0.54.0 — ASGI server with WebSocket support
- **PostgreSQL** 13+ — Persistent data store
- **Paho-MQTT** 2.1.0 — MQTT client for sensor telemetry
- **Pydantic** 2.14.1 — Data validation and settings
- **SQLAlchemy** 2.0.49 — Database ORM
- **WebSockets** 17.2 — Real-time bidirectional communication
- **NetworkX** 3.4.2 — Graph algorithms
- **Pytest** — Testing framework with fixtures

</td>
<td width="50%" valign="top">

### Frontend
- **React** 18.3.1 — UI framework
- **Vite** 5.4.10 — Fast build tool and dev server
- **React Router** 6.27.0 — Client-side routing
- **MQTT.js** 5.16.1 — WebSocket MQTT for real-time updates

### 3D Twin
- **React Three Fiber** 8.17.10 — React renderer for Three.js
- **@react-three/drei** 9.117.3 — Three.js helpers and abstractions
- **Three.js** 0.169.0 — WebGL 3D graphics
- **Zustand** 4.5.5 — Lightweight state management

### Infrastructure
- **Mosquitto** — MQTT broker (TCP 1883 + WS 9001)
- **Docker Compose** — Container orchestration

</td>
</tr>
</table>

> **PyroNav** is a real-time, cyber-defended life-safety infrastructure platform that monitors building fire sensors, evaluates multi-tier hazard levels using OSHA/NFPA-aligned decision algorithms, isolates cyber-attacks and compromised IoT nodes, and dynamically computes safe emergency evacuation routes — streamed live to the dashboard over WebSockets.
>
> ⚠️ **Academic Prototype:** The demonstration hospital model and sensor data in `shared-contracts/mock-data` are for academic validation only, not a certified life-safety installation.

---

<!-- ══════════════════════════════════════════════════════════════════════════════ -->
<!--  SYSTEM ARCHITECTURE DIAGRAM  (HTML table — renders on GitHub)               -->
<!-- ══════════════════════════════════════════════════════════════════════════════ -->
## 🏛️ System Architecture

<div align="center">

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                    PYRONAV · SYSTEM ARCHITECTURE                                │
│          Telemetry ingestion · Decision intelligence · Live interface           │
└─────────────────────────────────────────────────────────────────────────────────┘
```

</div>

<table align="center" width="98%">
<tr>
<td align="center" width="20%" style="border:2px solid #F97316; border-radius:12px; padding:16px; background:#fff7ed;">

**01 / INPUTS**

🌡️ Virtual Sensor Simulator
🏥 3D Hospital Digital Twin

</td>
<td align="center" width="4%">──MQTT──►</td>
<td align="center" width="18%" style="border:2px solid #0891B2; border-radius:12px; padding:16px; background:#ecfeff;">

**02 / TRANSPORT**

📡 Mosquitto
MQTT Broker

</td>
<td align="center" width="4%">─Telemetry─►</td>
<td align="center" width="30%" style="border:2px solid #E11D48; border-radius:12px; padding:16px; background:#fff1f2;">

**03 / FASTAPI CORE**

⚙️ Sensor Ingestion Service
🧠 Event Bus + Hazard Engine
🛡️ IoT Intrusion Detection
🧭 Dijkstra · BFS
🔌 REST API + Live WebSocket

</td>
<td align="center" width="4%">◄─DB─►</td>
<td align="center" width="14%" style="border:2px solid #0891B2; border-radius:12px; padding:16px; background:#ecfeff;">

**04 / DATA**

🗄️ PostgreSQL
Persistent records

</td>
</tr>
<tr><td colspan="7" align="center">↕ HTTP / WS</td></tr>
<tr>
<td colspan="5"></td>
<td colspan="2" align="center" style="border:2px solid #7C3AED; border-radius:12px; padding:16px; background:#f5f3ff;">

**05 / EXPERIENCE**

⚛️ React Dashboard
Heatmap · Routes · Alerts

</td>
</tr>
</table>

<div align="center">
<sub><i>Conceptual component view · Refer to <a href="docs/ARCHITECTURE.md">docs/ARCHITECTURE.md</a> for implementation details</i></sub>
</div>

<br/>

```mermaid
flowchart LR
    subgraph SENSORS["① Sensor Layer"]
        SIM[🌡️ Virtual Sensor Simulator]
        TWIN[🏥 3D Hospital Digital Twin]
    end
    subgraph BACKEND["② FastAPI Core :8000"]
        ING[Sensor Ingestion]
        DEC[Hazard Engine + IDS]
        PATH[Pathfinding Engine]
        BUS{{Event Bus}}
        WS[WebSocket /ws/v1/live]
    end
    subgraph STORE["③ PostgreSQL"]
        DB[(Database)]
    end
    subgraph UI["④ React Dashboard :3000"]
        HMAP[🌡️ Heat Map]
        EVAC[🧭 Evacuation]
        SEC[🛡️ IoT Security]
    end

    SIM & TWIN -->|MQTT| ING
    ING --> BUS --> DEC --> BUS --> PATH --> BUS --> WS
    ING & DEC & PATH <--> DB
    WS -->|Live Push| UI

    style DEC fill:#fff1f2,stroke:#e11d48
    style PATH fill:#ecfeff,stroke:#0891b2
    style WS  fill:#eff6ff,stroke:#3b82f6
```

---

<!-- ══════════════════════════════════════════════════════════════════════════════ -->
<!--  REAL-TIME PIPELINE                                                           -->
<!-- ══════════════════════════════════════════════════════════════════════════════ -->
## ⚡ Real-Time Response Pipeline

<div align="center">

```
╔═══════════════════════════════════════════════════════════════════════════════════╗
║              PYRONAV / REAL-TIME RESPONSE PIPELINE                               ║
╚═══════════════════════════════════════════════════════════════════════════════════╝
```

</div>

<table align="center" width="98%">
<tr>
<td align="center" width="18%" style="border:2px solid #F97316; border-radius:12px; padding:14px;">

🟠 **01 / SENSE**
Sensors + 3D Twin

</td>
<td align="center">──►</td>
<td align="center" width="18%" style="border:2px solid #0891B2; border-radius:12px; padding:14px;">

🔵 **02 / STREAM**
MQTT Broker

</td>
<td align="center">──►</td>
<td align="center" width="18%" style="border:2px solid #E11D48; border-radius:12px; padding:14px;">

🔴 **03 / ASSESS**
Hazard + IDS

</td>
<td align="center">──►</td>
<td align="center" width="18%" style="border:2px solid #0891B2; border-radius:12px; padding:14px;">

🔵 **04 / REROUTE**
Safe Pathfinding

</td>
<td align="center">──►</td>
<td align="center" width="18%" style="border:2px solid #7C3AED; border-radius:12px; padding:14px;">

🟣 **05 / ALERT**
Live Dashboard

</td>
</tr>
</table>

<div align="center">
<sub><code>SENSE → STREAM → ASSESS → SECURE → REROUTE → ALERT</code></sub>
</div>

---

<!-- ══════════════════════════════════════════════════════════════════════════════ -->
<!--  KEY CAPABILITIES                                                             -->
<!-- ══════════════════════════════════════════════════════════════════════════════ -->
## 🚀 Key Capabilities & Modules

<table width="100%">
<tr>
<td width="50%" valign="top">

### 🖥️ 1. Command Overview
- **Dynamic Hero Card** — live severity banner (`NORMAL` → `CRITICAL`) with one-click evacuation navigation
- **2×2 KPI Grid** — Rooms at Risk, Sensors Online ratio, Untrusted Sensors, Avg Risk Score
- **Side-by-Side Map View** — Live heatmap + active evacuation route panel with route algorithm badge
- **Sensor Coverage Bar** — visual progress bar tracking online, stale, and offline devices

### 🌡️ 2. Live Heat Map `/map`
- Full 2D architectural blueprint with **color-coded hazard gradients** (Normal → Warning → High Risk → Critical)
- **Layer toggles**: Fire 🔥 · Sensors 📡 · Blocked Paths 🚫 · IDS Security 🛡️
- **Sensor Health Dots** — green (operational) vs red pulsing (failed/offline) per room
- **Hazard Level Analysis Chart** — real-time bar chart + breakdown panel showing count and % per hazard level
- **Room Analysis Panel** — click-to-inspect drawer with temp `°C`, smoke `ppm`, current `A`, CO `ppm`, data quality, and timestamps
- **Emergency Banner** — full-width alert strip with exit guidance during critical events
- **Demo Mode** — 16-room hospital simulation with realistic multi-sensor hazard scenarios

### 🧭 3. Evacuation & Pathfinding `/evacuation`
- Multi-algorithm engine: **Dijkstra · BFS** side-by-side comparison
- Hazard-aware dynamic rerouting with hysteresis buffers
- Turn-by-turn waypoint guidance to the safest exit

</td>
<td width="50%" valign="top">

### 📡 4. Sensors & Monitoring `/sensors`
- Telemetry registry with signal freshness timers
- Status badges: `ACTIVE` · `STALE` · `OFFLINE` · `ERROR`
- Real-time WebSocket feeds

### 🛡️ 5. IoT Security Centre `/security`
- IDS auditing sensor integrity in real time
- Detects spoofed readings, compromised sensors, malicious packets
- Tags untrusted nodes to prevent falsified fire data corrupting routes

### 📊 6. Risk Analytics & Simulation `/risk` `/simulation`
- Quantitative hazard formulas vs. OSHA/NFPA-derived thresholds
- Inject fire scenarios and simulate sensor disconnects

### 🏥 7. 3D Digital Twin `hospital-3d`
- WebGL/Three.js interactive building model with @react-three/fiber and @react-three/drei
- Spatial room navigation + direct MQTT broadcast over WebSocket (port 9001)
- Real-time sensor value sliders for temperature, smoke, CO, and current
- Visual hazard effects with particle systems and color-coded room states

### 🤖 8. Federated Learning Layer `backend/fl`
- **Zone-aware anomaly detection** augmenting OSHA/NFPA rule engine
- **Two-zone FedAvg model**: Zone A (Clinical) vs Zone B (Cold-chain/Support)
- **Silent anomaly escalation** — detects room-specific deviations rules miss
- Logistic regression per zone with sample-weighted global aggregation
- Inference routing: each room scored against its zone's local model
- Combined scoring (rule 70% + FL 30%) with escalation-only blend

</td>
</tr>
</table>

---

<!-- ══════════════════════════════════════════════════════════════════════════════ -->
<!--  QUICK START                                                                  -->
<!-- ══════════════════════════════════════════════════════════════════════════════ -->
## 🛠️ Quick Start Guide

### Prerequisites

| Tool | Version |
|:---|:---|
| Python | 3.11 – 3.14 |
| Node.js | 18+ LTS |
| PostgreSQL | 13+ (or Docker) |
| Mosquitto MQTT | optional — included in Docker Compose |

---

### 🐳 Option A — Docker Compose *(Full Stack, One Command)*

PostgreSQL, Mosquitto (MQTT 1883 + WebSockets 9001) and the API with the MQTT
ingestion and the Decision Engine. Migrations and the demo hospital (26 rooms,
57 sensors, evacuation graph) load automatically.

```bash
docker compose up -d --build
```

Then the two web apps (each in its own terminal):

```bash
cd frontend && npm install && npm run dev       # dashboard   → http://localhost:3000
cd hospital-3d && npm install && npm run dev    # 3D hospital → http://localhost:5173
```

| Service | URL |
|:---|:---|
| 🖥️ Dashboard | http://localhost:3000 |
| 🏥 3D hospital (sensor sliders) | http://localhost:5173 |
| 🔌 API + Swagger UI | http://localhost:8000/docs |
| ❤️ Health Check | http://localhost:8000/api/v1/health |

---

### 💻 Option B — Without Docker (Windows PowerShell)

Needs PostgreSQL 13+ and [Mosquitto](https://mosquitto.org/download/) installed as Windows services.
Mosquitto must also listen on WebSockets for the 3D app: use `backend\mqtt\mosquitto.windows.conf`
(listeners 1883 and 9001).

**1. One-time setup**
```powershell
# Database and user (pyronav_db / pyronav_user)
psql -U postgres -f backend\database\setup_database.sql

# Backend
cd backend
py -3 -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env      # set DB_PASSWORD if you chose another one
cd ..
```

**2. Start everything**
```powershell
powershell -ExecutionPolicy Bypass -File .\start-local.ps1
```
It checks PostgreSQL and Mosquitto, applies migrations, loads the demo hospital,
installs the npm packages on the first run and opens the API (:8000), the dashboard
(:3000) and the 3D hospital (:5173) in their own windows.

> **Standalone Mode:** Backend runs without a DB — falls back to `shared-contracts/mock-data` with `demo_data: true`, keeping UI development fully functional.

---

### 🏥 Try it

1. Open the 3D hospital, pick a room and drag a smoke or temperature slider into the red zone.
2. The dashboard turns that room CRITICAL within a few seconds, raises an alert and
   recalculates the evacuation route around it (corridors and stairwells included).
3. Send an MQTT message from an unknown sensor and it appears on **IoT Security** as an IDS event.

Several 3D tabs can be open at once: they follow each other's slider changes.

---

<!-- ══════════════════════════════════════════════════════════════════════════════ -->
<!--  LIVE DATA FLOW                                                               -->
<!-- ══════════════════════════════════════════════════════════════════════════════ -->
## 📡 Live Sensor Data Flow

```
┌──────────────────────┐     MQTT      ┌───────────────┐   Telemetry   ┌──────────────────────┐
│  3D Twin / Simulator │──── WS:9001 ──►  Mosquitto    │──── TCP:1883 ──►  API Ingestion       │
└──────────────────────┘               └───────────────┘               └──────────┬───────────┘
                                                                                   │
                                                                          In-Memory Event Bus
                                                                                   │
                                                                         ┌─────────▼──────────┐
                                                                         │  WebSocket         │
                                                                         │  /ws/v1/live       │
                                                                         └─────────┬──────────┘
                                                                                   │  Reactive Push
                                                                         ┌─────────▼──────────┐
                                                                         │  React Dashboard   │
                                                                         └────────────────────┘
```

1. **Start MQTT Broker:** `docker compose up -d mosquitto`
   *Windows without Docker:* `winget install EclipseFoundation.Mosquitto`, then in an **administrator** PowerShell copy `backend\mqtt\mosquitto.windows.conf` over `C:\Program Files\mosquitto\mosquitto.conf` and run `Restart-Service mosquitto`.
2. **Verify:** `GET http://localhost:8000/api/v1/health` → `"mqtt": "connected"` and `"decision_engine": "running"`

MQTT ingestion and the Decision Engine run inside the API by default. An older `backend/.env` with a `BACKGROUND_SERVICES=` line overrides that: set it to `BACKGROUND_SERVICES=sensor_ingestion.service,decision_engine.service`.

---

<!-- ══════════════════════════════════════════════════════════════════════════════ -->
<!--  REPOSITORY LAYOUT                                                            -->
<!-- ══════════════════════════════════════════════════════════════════════════════ -->
## 📁 Repository Layout

```
PyroNav/
├── 🔧 backend/
│   ├── api/                   # FastAPI routing, middleware, auth, config
│   │   └── routes/            # buildings, rooms, sensors, routes, alerts, security
│   ├── database/              # PostgreSQL pool, migrations, seed, schemas
│   ├── decision_engine/       # OSHA/NFPA hazard evaluator, thresholds config
│   │   └── config/            # Threshold justification, color scheme, defense reference
│   ├── events/                # In-memory pub/sub event bus & event contracts
│   ├── fl/                    # Federated Learning: zone models, FedAvg aggregation
│   │   └── datasets/          # Zone A/B synthetic training data
│   ├── monitoring/            # Health registry, logging, metrics, background writer
│   ├── mqtt/                  # Mosquitto configs and test harnesses
│   ├── pathfinding/           # Dijkstra, BFS hazard-aware routing, graph loader
│   ├── scripts/               # Verification, simulation, FL checks, IDS testing
│   ├── sensor_ingestion/      # MQTT subscriber, payload validator, IDS monitor
│   ├── tests/                 # Unit, integration & Locust load tests
│   ├── utils/                 # Retry logic, serialization helpers
│   └── websocket/             # /ws/v1/live hub, connection manager, broadcaster
│
├── ⚛️  frontend/              # React 18 + Vite dashboard
│   └── src/
│       ├── components/        # BuildingMap2D, BuildingHeatmap, RoomAnalysisPanel…
│       ├── contexts/          # ThemeContext (light/dark mode)
│       ├── hooks/             # useWebSocket, real-time event listeners
│       ├── pages/             # Overview, Heat Map, Evacuation, Sensors, Security
│       ├── services/          # REST API client
│       └── styles/            # Neumorphic CSS design tokens & animations
│
├── 🏥 hospital-3d/            # Three.js/WebGL 3D Digital Twin with @react-three/fiber
│   └── src/
│       ├── data/              # hospitalLayout, sensorRegistry, sensorTypes
│       ├── mqtt/              # MQTT WebSocket client, message builder, publisher
│       ├── scene/             # Building, RoomFurniture, HazardEffects, SensorDevices
│       ├── state/             # Zustand store for simulation state
│       └── ui/                # ControlPanel, SensorCard, TopBar, ViewControls
│
├── 📋 shared-contracts/       # OpenAPI specs, WebSocket schema, mock building fixtures
│   └── mock-data/             # Sample building, graph, sensors, notifications
├── 🐳 docker-compose.yml      # PostgreSQL + Mosquitto + FastAPI containers
├── ⚙️  setup-windows.ps1      # Automated Windows setup assistant
└── 🚀 start-local.ps1         # One-command local startup script (no Docker)
```

---

<!-- ══════════════════════════════════════════════════════════════════════════════ -->
<!--  DOCUMENTATION TABLE                                                          -->
<!-- ══════════════════════════════════════════════════════════════════════════════ -->
## 📖 Key Documentation

| Document | Description |
|:---|:---|
| [`backend/decision_engine/README.md`](backend/decision_engine/README.md) | Hazard evaluation engine and rule system |
| [`backend/decision_engine/config/THRESHOLD-JUSTIFICATION.md`](backend/decision_engine/config/THRESHOLD-JUSTIFICATION.md) | OSHA/NFPA threshold sources and rationale |
| [`backend/decision_engine/config/QUICK-DEFENSE-REFERENCE.md`](backend/decision_engine/config/QUICK-DEFENSE-REFERENCE.md) | Quick reference for threshold defense in evaluations |
| [`backend/fl/README.md`](backend/fl/README.md) | Federated Learning layer architecture and design |
| [`backend/pathfinding/GRAPH_SPEC.md`](backend/pathfinding/GRAPH_SPEC.md) | Graph structure specification for routing |
| [`backend/sensor_ingestion/IDS-README.md`](backend/sensor_ingestion/IDS-README.md) | Intrusion Detection System documentation |
| [`backend/database/migrations/README.md`](backend/database/migrations/README.md) | Database schema evolution and migration guide |
| [`hospital-3d/README.md`](hospital-3d/README.md) | 3D Digital Twin setup and features |
| [`shared-contracts/api-endpoints.md`](shared-contracts/api-endpoints.md) | REST API endpoint reference and curl examples |
| [`shared-contracts/websocket-events.json`](shared-contracts/websocket-events.json) | WebSocket event schema, payload formats, lifecycle |
| [`shared-contracts/openapi.json`](shared-contracts/openapi.json) | OpenAPI 3.0 specification for all REST endpoints |

---

<!-- ══════════════════════════════════════════════════════════════════════════════ -->
<!--  TESTING & VERIFICATION                                                       -->
<!-- ══════════════════════════════════════════════════════════════════════════════ -->
## 🧪 Testing & Verification

### Backend Tests

```bash
cd backend

# Run all tests
pytest

# Run specific test categories
pytest tests/test_decision_engine.py        # Hazard evaluation logic
pytest tests/test_dijkstra.py               # Pathfinding algorithms
pytest tests/test_sensor_ingestion.py       # MQTT ingestion & IDS
pytest tests/test_websocket.py              # WebSocket event broadcasting
pytest tests/test_integration.py            # End-to-end workflows

# Load testing with Locust
locust -f tests/locustfile.py --host=http://localhost:8000
```

### Verification Scripts

| Script | Purpose |
|:---|:---|
| `backend/scripts/verify_critical_fixes.py` | Validates critical hazard detection fixes |
| `backend/scripts/verify_ids.py` | Tests IDS threat detection accuracy |
| `backend/scripts/verify_fl_edge_cases.py` | FL layer edge case validation |
| `backend/scripts/check_fl_scores.py` | Inspect FL model anomaly scores |
| `backend/scripts/simulate_hazard.py` | Inject test fire scenarios |
| `backend/scripts/fire_attack.ps1` | Launch simulated cyber-attack |

---

<!-- ══════════════════════════════════════════════════════════════════════════════ -->
<!--  ENVIRONMENT VARIABLES                                                        -->
<!-- ══════════════════════════════════════════════════════════════════════════════ -->
## ⚙️ Environment Configuration

### Backend `.env` (see `backend/.env.example`)

| Variable | Default | Description |
|:---|:---|:---|
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_USER` | `pyronav_user` | Database user |
| `DB_PASSWORD` | `pyronav2024` | Database password |
| `DB_NAME` | `pyronav_db` | Database name |
| `MQTT_HOST` | `localhost` | Mosquitto broker host |
| `MQTT_PORT` | `1883` | MQTT TCP port |
| `MQTT_WS_PORT` | `9001` | MQTT WebSocket port (for 3D twin) |
| `API_HOST` | `0.0.0.0` | FastAPI bind address |
| `API_PORT` | `8000` | FastAPI port |
| `BACKGROUND_SERVICES` | *(auto)* | Services to run: `sensor_ingestion.service,decision_engine.service` |
| `DEMO_DATA` | `true` | Load demo hospital on startup |
| `LOG_LEVEL` | `INFO` | Logging verbosity |

### Hospital 3D `.env` (see `hospital-3d/.env.example`)

| Variable | Default | Description |
|:---|:---|:---|
| `VITE_MQTT_WS_URL` | `ws://localhost:9001` | MQTT WebSocket endpoint |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Backend API base URL |
| `VITE_DECISION_FEED_URL` | `ws://localhost:8000/ws/v1/live` | Live decision feed WebSocket |

---

<!-- ══════════════════════════════════════════════════════════════════════════════ -->
<!--  PROJECT TEAM                                                                 -->
<!-- ══════════════════════════════════════════════════════════════════════════════ -->
## 👥 Project Team

<table align="center" width="100%">
<tr>
<th align="center">Member</th>
<th align="center">Primary Focus</th>
<th align="center">Key Deliverables</th>
</tr>
<tr>
<td align="center">🟠 <b>Member 1</b></td>
<td>3D Digital Twin &amp; Sensor Ingestion</td>
<td><code>hospital-3d</code> · Virtual sensor simulator · Mosquitto MQTT ingestion</td>
</tr>
<tr>
<td align="center">🔴 <b>Member 2</b></td>
<td>2D Heatmap Dashboard &amp; Decision Engine</td>
<td><code>BuildingHeatmap</code> · <code>RoomAnalysisPanel</code> · Hazard classification engine · Neumorphic UI design system</td>
</tr>
<tr>
<td align="center">🔵 <b>Member 3</b></td>
<td>Pathfinding &amp; Navigation</td>
<td><code>BuildingMap2D</code> · Dijkstra / BFS engines · Theme system</td>
</tr>
<tr>
<td align="center">🟣 <b>Member 4</b></td>
<td>Backend Core &amp; Data Architecture</td>
<td>Database migrations · FastAPI framework · WebSocket event hub</td>
</tr>
</table>

---

<!-- ══════════════════════════════════════════════════════════════════════════════ -->
<!--  HIGHLIGHTS                                                                   -->
<!-- ══════════════════════════════════════════════════════════════════════════════ -->
## 🌐 Project Highlights

<div align="center">

| | |
|:---:|:---|
| 🔴 | **Predictive hazard awareness** — multi-sensor threshold evaluation and room risk scoring |
| 🤖 | **Federated Learning augmentation** — zone-aware anomaly detection for silent threats |
| 🛡️ | **Cyber-aware monitoring** — flag suspicious or untrusted IoT readings before they corrupt routes |
| 🧭 | **Dynamic evacuation** — calculate routes around hazardous, blocked, or flashover zones |
| 📡 | **Live push updates** — changing system state streamed instantly to the dashboard |
| 🏥 | **Digital twin simulation** — test telemetry and fire scenarios in a virtual building |

</div>

---

<!-- ══════════════════════════════════════════════════════════════════════════════ -->
<!--  FOOTER                                                                       -->
<!-- ══════════════════════════════════════════════════════════════════════════════ -->

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:1A3A6B,50:0D2147,100:0A1628&height=120&section=footer" width="100%"/>

<div align="center">

**Built to explore safer, smarter, cyber-resilient emergency response.**

<sub>Academic prototype · Research and demonstration use · Not a certified life-safety system</sub>

<br/>

![Built with ❤️](https://img.shields.io/badge/Built%20with-%E2%9D%A4%EF%B8%8F%20for%20Safety-F97316?style=flat-square)

</div>
