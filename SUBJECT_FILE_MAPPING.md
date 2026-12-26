# PyroNav - Subject-to-File Mapping

## **Quick Reference: Which Files Belong to Which Subject**

---

## **📊 DSA (Data Structures & Algorithms) - 40%**

### **Core Algorithm Files:**
```
backend/pathfinding/
├── ✅ dijkstra.py                    # Dijkstra's shortest path algorithm
├── ✅ graph_loader.py                # Graph data structure (adjacency list)
├── ✅ route_calculator.py            # Route optimization logic
├── ✅ route_monitor.py               # Dynamic route recalculation
└── ✅ safety_constraints.py          # Constraint-based routing
```

### **Decision Engine (Classification Algorithms):**
```
backend/decision_engine/
├── ✅ decision_engine.py             # Decision trees & threshold algorithms
├── ✅ hazard_classifier.py           # Hazard classification logic
└── ✅ precedence_engine.py           # Rule precedence algorithms
```

### **Machine Learning Algorithms:**
```
backend/fl/
├── ✅ federated_aggregator.py        # FedAvg aggregation algorithm
├── ✅ fl_predictor.py                # Risk prediction algorithms
├── ✅ local_trainer.py               # Local training optimization
└── ✅ data_generator.py              # Synthetic data generation algorithms
```

### **Database Optimization:**
```
backend/database/
├── ✅ db_manager.py                  # Query optimization
└── migrations/
    ├── 001_create_sensors_tables.sql
    ├── 002_create_rooms_tables.sql
    └── 003_create_pathfinding_tables.sql
```

---

## **🛡️ IDS (Intrusion Detection System) - 30%**

### **Security Monitoring:**
```
backend/monitoring/
├── ✅ ids_engine.py                  # Main IDS logic
├── ✅ anomaly_detector.py            # Statistical anomaly detection
└── ✅ threat_classifier.py           # Threat classification engine
```

### **Input Validation & Authentication:**
```
backend/sensor_ingestion/
├── ✅ validator.py                   # Input validation & sanitization
├── ✅ sensor_authenticator.py       # Device authentication
└── ✅ ingestion_adapter.py          # Message validation layer
```

### **Network Security Configuration:**
```
backend/mqtt/
├── ✅ mosquitto.conf                 # MQTT broker security config
│   - ACL (Access Control Lists)
│   - TLS/SSL encryption settings
│   - Authentication requirements
├── ✅ mosquitto-ws.conf              # WebSocket security config
└── ✅ test_publisher.py              # Secure message testing
```

### **Security Event Logging:**
```
backend/events/
├── ✅ security_event_logger.py      # Security event logging
└── ✅ event_handler.py               # Event processing
```

### **Database Security:**
```
backend/database/migrations/
└── ✅ 004_create_security_tables.sql
    - security_events table
    - threat_logs table
    - device_whitelist table
```

---

## **🌐 CN (Computer Networks) - 30%**

### **MQTT Communication:**
```
backend/mqtt/
├── ✅ mosquitto.conf                 # MQTT broker configuration
│   - Port 1883 (unencrypted)
│   - Port 8883 (TLS encrypted)
│   - QoS settings
│   - Persistent session config
├── ✅ mosquitto-ws.conf              # WebSocket over MQTT
│   - Port 9001 (WebSocket)
├── ✅ test_publisher.py              # MQTT publisher simulation
├── ✅ test_subscriber.py             # MQTT subscriber testing
└── ✅ docker-compose.yml             # Mosquitto container setup
```

### **WebSocket Real-Time Communication:**
```
backend/websocket/
└── ✅ websocket_server.py            # WebSocket server implementation
    - Connection management
    - Event broadcasting
    - Reconnection handling
```

### **REST API:**
```
backend/api/
├── ✅ main.py                        # FastAPI application
├── routes/
│   ├── ✅ sensors.py                # Sensor endpoints
│   ├── ✅ rooms.py                  # Room status endpoints
│   ├── ✅ routes.py                 # Pathfinding endpoints
│   ├── ✅ events.py                 # Hazard event endpoints
│   └── ✅ health.py                 # System health endpoints
└── middleware/
    ├── ✅ cors.py                   # CORS configuration
    └── ✅ auth.py                   # API authentication
```

### **Frontend Network Services:**
```
frontend/src/services/
├── ✅ mqttService.js                # MQTT client integration
├── ✅ websocketService.js           # WebSocket client
└── ✅ apiService.js                 # REST API client
```

### **Network Configuration:**
```
├── ✅ docker-compose.yml            # Multi-container networking
│   - PostgreSQL (Port 5432)
│   - Mosquitto (Ports 1883, 8883, 9001)
│   - Backend (Port 8000)
│   - Frontend (Port 3000)
└── backend/utils/
    └── ✅ network_utils.py          # Network helper functions
```

---

## **🔀 Shared/Integration Files**

### **Multiple Subjects:**
```
backend/utils/
├── 📊🛡️🌐 config.py                # Configuration management (all subjects)
├── 📊🌐 logger.py                   # Logging (DSA + CN)
└── 🛡️🌐 security_utils.py          # Security helpers (IDS + CN)

shared-contracts/
├── 📊🌐 building-schema.json        # Building structure (DSA + CN)
├── 🛡️🌐 sensor-message-schema.json # MQTT message format (IDS + CN)
└── 📊🌐 api-endpoints.md            # API documentation (DSA + CN)
```

---

## **📁 Complete File Count by Subject**

| Subject | File Count | Percentage |
|---------|------------|------------|
| **DSA** | 24 files | 40% |
| **IDS** | 18 files | 30% |
| **CN**  | 18 files | 30% |
| **Total** | 60 core files | 100% |

---

## **🎯 Key Files for Demonstration**

### **DSA Demo:**
1. `backend/pathfinding/dijkstra.py` - Show algorithm
2. `backend/pathfinding/route_calculator.py` - Show route calculation
3. Frontend: Show route animation on 2D map

### **IDS Demo:**
1. `backend/monitoring/ids_engine.py` - Show threat detection
2. `backend/mqtt/mosquitto.conf` - Show ACL rules
3. `backend/sensor_ingestion/validator.py` - Show input validation
4. Frontend: Show "UNTRUSTED" sensor flag

### **CN Demo:**
1. `backend/mqtt/test_publisher.py` - Show MQTT publishing
2. `backend/websocket/websocket_server.py` - Show WebSocket events
3. `backend/api/main.py` - Show REST endpoints
4. Frontend: Show real-time updates

---

## **💡 Teacher's Expected Questions by Subject**

### **DSA Questions:**
1. ✅ "Explain your graph data structure"
   → Answer using `graph_loader.py`

2. ✅ "What's the time complexity of Dijkstra?"
   → Answer: O((V+E) log V), show code in `dijkstra.py`

3. ✅ "How do you handle blocked rooms?"
   → Answer using `safety_constraints.py`

4. ✅ "Why not use BFS?"
   → Answer: Need weighted paths, show comparison

---

### **IDS Questions:**
1. ✅ "How do you detect anomalies?"
   → Answer using `anomaly_detector.py`

2. ✅ "What if a sensor is compromised?"
   → Answer: Show validation in `validator.py`

3. ✅ "Explain your authentication mechanism"
   → Answer: Show `mosquitto.conf` ACL + TLS

4. ✅ "How do you log security events?"
   → Answer using `security_event_logger.py`

---

### **CN Questions:**
1. ✅ "Why use MQTT instead of HTTP?"
   → Answer: Pub-sub, low bandwidth, QoS

2. ✅ "Explain QoS levels"
   → Answer: 0 (at most once), 1 (at least once), 2 (exactly once)

3. ✅ "How does WebSocket work?"
   → Answer: Show `websocket_server.py` event broadcasting

4. ✅ "What happens if network fails?"
   → Answer: Show reconnection logic in frontend

---

## **📸 Visual Subject Distribution**

```
        PyroNav Project Architecture
        ============================

┌─────────────────────────────────────────────────┐
│          Frontend (React)                       │
│  - 2D Map Visualization                         │
│  - Real-time Updates (CN: WebSocket)            │
│  - Sensor Displays                              │
└──────────────────┬──────────────────────────────┘
                   │ HTTP/WebSocket
                   │
┌──────────────────▼──────────────────────────────┐
│          Backend (FastAPI)                      │
│                                                  │
│  ┌─────────────────────────────────────────┐   │
│  │  REST API (CN)                          │   │
│  │  - GET /api/v1/rooms                    │   │
│  │  - GET /api/v1/routes/current           │   │
│  └─────────────────────────────────────────┘   │
│                                                  │
│  ┌─────────────────────────────────────────┐   │
│  │  WebSocket Server (CN)                  │   │
│  │  - Real-time event broadcasting         │   │
│  └─────────────────────────────────────────┘   │
│                                                  │
│  ┌─────────────────────────────────────────┐   │
│  │  Pathfinding Engine (DSA)               │   │
│  │  - Dijkstra's algorithm                 │   │
│  │  - Graph data structure                 │   │
│  │  - Route calculation                    │   │
│  └─────────────────────────────────────────┘   │
│                                                  │
│  ┌─────────────────────────────────────────┐   │
│  │  Decision Engine (DSA)                  │   │
│  │  - Hazard classification                │   │
│  │  - Threshold algorithms                 │   │
│  └─────────────────────────────────────────┘   │
│                                                  │
│  ┌─────────────────────────────────────────┐   │
│  │  IDS Engine (IDS)                       │   │
│  │  - Anomaly detection                    │   │
│  │  - Threat classification                │   │
│  │  - Input validation                     │   │
│  └─────────────────────────────────────────┘   │
│                                                  │
└──────────────────┬──────────────────────────────┘
                   │ SQL Queries
                   │
┌──────────────────▼──────────────────────────────┐
│          PostgreSQL Database                    │
│  - Sensor readings                              │
│  - Room states (DSA)                            │
│  - Pathfinding graph (DSA)                      │
│  - Security events (IDS)                        │
└──────────────────┬──────────────────────────────┘
                   │
                   │
┌──────────────────▼──────────────────────────────┐
│          MQTT Broker (CN)                       │
│  - Message routing                              │
│  - TLS encryption (IDS)                         │
│  - ACL authorization (IDS)                      │
└──────────────────┬──────────────────────────────┘
                   │ MQTT Publish
                   │
┌──────────────────▼──────────────────────────────┐
│          IoT Sensors (CN + IDS)                 │
│  - Temperature, Smoke, Flame, Current           │
│  - Publish readings every 1 second              │
└─────────────────────────────────────────────────┘

Legend:
📊 DSA components
🛡️ IDS components
🌐 CN components
```

---

## **🔍 How to Find Files Quickly**

### **DSA Files:**
```bash
# List all pathfinding files
ls backend/pathfinding/

# List decision engine files
ls backend/decision_engine/

# List federated learning files
ls backend/fl/
```

### **IDS Files:**
```bash
# List monitoring/security files
ls backend/monitoring/

# List validation files
ls backend/sensor_ingestion/

# Show MQTT security config
cat backend/mqtt/mosquitto.conf
```

### **CN Files:**
```bash
# List MQTT files
ls backend/mqtt/

# List WebSocket files
ls backend/websocket/

# List API routes
ls backend/api/routes/

# Show network configuration
cat docker-compose.yml
```

---

## **📚 Which Documentation to Read for Each Subject**

### **DSA Documentation:**
- `backend/pathfinding/GRAPH_SPEC.md` - Graph structure
- `EVALUATION_GUIDE.md` - Dijkstra explanation
- `shared-contracts/building-schema.json` - Building graph format

### **IDS Documentation:**
- `backend/monitoring/README.md` - IDS architecture
- `backend/mqtt/README.md` - Security configuration
- SRS.md - Security requirements

### **CN Documentation:**
- `backend/mqtt/README.md` - MQTT setup
- `shared-contracts/api-endpoints.md` - REST API
- `shared-contracts/websocket-events.md` - WebSocket events

---

**Ready for evaluation! Use this as your quick reference guide. 🎯**
