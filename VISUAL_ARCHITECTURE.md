# PyroNav - Visual Architecture Guide

## **Quick Visual Reference for Evaluation**

---

## **1. THREE-SUBJECT VENN DIAGRAM**

```
                    PyroNav System
                    
        ┌─────────────────────────────────┐
        │                                 │
        │         DSA (40%)               │
        │  • Dijkstra Algorithm           │
        │  • Graph Data Structure         │
        │  • Route Optimization       ┌───┼───────┐
        │  • Decision Trees           │   │       │
        │  • Federated Learning       │   │       │
        └─────────────────┬───────────┘   │  CN   │
                          │               │ (30%) │
                ┌─────────┼───────┐       │       │
                │         │       │       │  •MQTT│
                │   IDS   │  ALL  │       │  •WebS│
                │  (30%)  │  3    │       │  •REST│
                │         │COMBINE│       │  •TLS │
                │  •Anom. │       │       └───────┘
                │   Detect│  •Sen-│
                │  •Threat│   sor │
                │   Class │   Data│
                │  •Authen│  •Real│
                │   ticati│   -tim│
                │  •Valida│   e   │
                │   tion  │  •Secu│
                └─────────┴───┬───┘
                              │
                     Integrated System
```

---

## **2. SYSTEM LAYER ARCHITECTURE**

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                       │
│                                                             │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐           │
│  │  2D Map    │  │  Heatmap   │  │  Sensor    │           │
│  │  (Routes)  │  │  (Hazards) │  │  Dashboard │           │
│  └────────────┘  └────────────┘  └────────────┘           │
│                      React Frontend                         │
└────────────────────────┬────────────────────────────────────┘
                         │ WebSocket (CN) + REST API (CN)
                         │
┌────────────────────────▼────────────────────────────────────┐
│                   APPLICATION LAYER                         │
│                                                             │
│  ┌──────────────────┐  ┌──────────────────┐               │
│  │  Pathfinding     │  │  Decision        │               │
│  │  Engine (DSA)    │  │  Engine (DSA)    │               │
│  │  • Dijkstra      │  │  • Classification│               │
│  │  • Graph Loader  │  │  • Thresholds    │               │
│  └──────────────────┘  └──────────────────┘               │
│                                                             │
│  ┌──────────────────┐  ┌──────────────────┐               │
│  │  IDS Engine      │  │  WebSocket       │               │
│  │  (IDS)           │  │  Server (CN)     │               │
│  │  • Anomaly Det.  │  │  • Broadcasting  │               │
│  │  • Validation    │  │  • Connections   │               │
│  └──────────────────┘  └──────────────────┘               │
│                                                             │
│                     FastAPI Backend                         │
└────────────────────────┬────────────────────────────────────┘
                         │ SQL Queries
                         │
┌────────────────────────▼────────────────────────────────────┐
│                     DATA LAYER                              │
│                                                             │
│  ┌────────────────────────────────────────────────────┐   │
│  │  PostgreSQL Database                               │   │
│  │  • sensor_readings (CN data)                       │   │
│  │  • rooms (DSA data)                                │   │
│  │  • building_nodes, building_edges (DSA data)       │   │
│  │  • security_events (IDS data)                      │   │
│  │  • route_results (DSA data)                        │   │
│  └────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                  COMMUNICATION LAYER                        │
│                                                             │
│  ┌──────────────────┐                                      │
│  │  MQTT Broker     │  Mosquitto (CN)                      │
│  │  (CN + IDS)      │  • TLS encryption (IDS)              │
│  │                  │  • ACL authorization (IDS)           │
│  └────────┬─────────┘  • Message routing (CN)              │
│           │                                                 │
└───────────┼─────────────────────────────────────────────────┘
            │ MQTT Messages
            │
┌───────────▼─────────────────────────────────────────────────┐
│                      DEVICE LAYER                           │
│                                                             │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐      │
│  │ Temp    │  │ Smoke   │  │ Flame   │  │ Current │      │
│  │ Sensor  │  │ Sensor  │  │ Sensor  │  │ Sensor  │      │
│  │ (CN)    │  │ (CN)    │  │ (CN)    │  │ (CN)    │      │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘      │
│                                                             │
│         IoT Sensors (or Virtual Simulator)                 │
└─────────────────────────────────────────────────────────────┘
```

**Subject Labels:**
- 🌐 CN (Computer Networks)
- 🛡️ IDS (Intrusion Detection System)
- 📊 DSA (Data Structures & Algorithms)

---

## **3. DATA FLOW WITH TIMING**

```
┌─────────────────────────────────────────────────────────────┐
│  T=0ms: Temperature Sensor reads 75°C                       │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ [CN] MQTT Publish (QoS 1)
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  T=10ms: Mosquitto Broker receives                          │
│  • Checks TLS certificate ✓                                 │
│  • Checks ACL permissions ✓                                 │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ [CN] MQTT Forward to Subscriber
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  T=15ms: Backend receives message                           │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ [IDS] Validation
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  T=17ms: Validator checks                                   │
│  • Schema validation ✓                                      │
│  • Range check (75°C is valid) ✓                            │
│  • Timestamp freshness ✓                                    │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ [IDS] Anomaly Detection
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  T=20ms: IDS Engine checks                                  │
│  • Previous: 72°C, Current: 75°C                            │
│  • Rate of change: 3°C/sec - NORMAL ✓                      │
│  • Message rate: 1 msg/sec - NORMAL ✓                      │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ Store in Database
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  T=25ms: PostgreSQL INSERT                                  │
│  INSERT INTO sensor_readings VALUES (...)                   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ [DSA] Decision Engine
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  T=35ms: Classify room hazard                               │
│  • Temperature: 75°C > CRITICAL threshold (70°C)            │
│  • Smoke: 90 > HIGH_RISK threshold (80)                     │
│  • Result: CRITICAL                                         │
│  UPDATE rooms SET hazard_level = 'CRITICAL'                 │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ [DSA] Pathfinding
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  T=45ms: Route Monitor detects change                       │
│  • Current route passes through this room                   │
│  • Must recalculate!                                        │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ [DSA] Dijkstra's Algorithm
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  T=75ms: Calculate new route                                │
│  • Start: 'reception'                                       │
│  • End: 'EXIT-A'                                            │
│  • Blocked: {'operation_theater'}                           │
│  • Algorithm: Dijkstra with min-heap                        │
│  • Result: ['reception', 'stairwell', 'EXIT-B']             │
│  • Cost: 32.5 meters                                        │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ [CN] WebSocket Broadcast
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  T=80ms: WebSocket sends 2 events                           │
│  Event 1: { event_type: 'room_status_changed', ... }        │
│  Event 2: { event_type: 'route_updated', ... }              │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ Network transmission
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  T=85ms: React Frontend receives                            │
│  • Update room color to RED                                 │
│  • Animate new route path (orange line)                     │
│  • Show notification: "Route recalculated"                  │
└─────────────────────────────────────────────────────────────┘

TOTAL LATENCY: 85ms (sensor → dashboard)
```

**Subject Contributions to Latency:**
- **CN:** 25ms (MQTT 10ms + WebSocket 5ms + network 10ms)
- **IDS:** 5ms (validation 2ms + anomaly detection 3ms)
- **DSA:** 50ms (decision 10ms + Dijkstra 30ms + updates 10ms)
- **Other:** 5ms (database, rendering)

---

## **4. DSA ALGORITHM VISUALIZATION**

### **Dijkstra's Algorithm Step-by-Step:**

```
Building Graph (Adjacency List):
┌─────────────┐
│  reception  │
└──────┬──────┘
       │ cost=5
       ▼
┌──────────────┐     cost=10      ┌──────────────┐
│  corridor_1  ├─────────────────→│  corridor_2  │
└──────┬───────┘                  └──────┬───────┘
       │                                 │
       │ cost=8                          │ cost=7
       ▼                                 ▼
┌──────────────┐                  ┌──────────────┐
│  junction_1  │                  │  junction_2  │
└──────┬───────┘                  └──────┬───────┘
       │                                 │
       │ cost=12                         │ cost=5
       ▼                                 ▼
┌──────────────┐                  ┌──────────────┐
│    EXIT-A    │                  │    EXIT-B    │
└──────────────┘                  └──────────────┘


Step 1: Initialize
──────────────────
Min-Heap: [(0, 'reception', ['reception'])]
Visited: {}
Best Cost: {'reception': 0}


Step 2: Process 'reception'
────────────────────────────
Pop: (0, 'reception', ['reception'])
Visited: {'reception'}

Explore neighbor 'corridor_1':
  new_cost = 0 + 5 = 5
  Push: (5, 'corridor_1', ['reception', 'corridor_1'])

Min-Heap: [(5, 'corridor_1', ['reception', 'corridor_1'])]


Step 3: Process 'corridor_1'
─────────────────────────────
Pop: (5, 'corridor_1', ['reception', 'corridor_1'])
Visited: {'reception', 'corridor_1'}

Explore neighbor 'junction_1':
  new_cost = 5 + 8 = 13
  Push: (13, 'junction_1', ['reception', 'corridor_1', 'junction_1'])

Explore neighbor 'corridor_2':
  new_cost = 5 + 10 = 15
  Push: (15, 'corridor_2', ['reception', 'corridor_1', 'corridor_2'])

Min-Heap: [(13, 'junction_1', [...]), (15, 'corridor_2', [...])]


Step 4: Process 'junction_1'
─────────────────────────────
Pop: (13, 'junction_1', ['reception', 'corridor_1', 'junction_1'])
Visited: {'reception', 'corridor_1', 'junction_1'}

Explore neighbor 'EXIT-A':
  new_cost = 13 + 12 = 25
  Push: (25, 'EXIT-A', ['reception', 'corridor_1', 'junction_1', 'EXIT-A'])

Min-Heap: [(15, 'corridor_2', [...]), (25, 'EXIT-A', [...])]


Step 5: Process 'corridor_2'
─────────────────────────────
Pop: (15, 'corridor_2', ['reception', 'corridor_1', 'corridor_2'])
Visited: {'reception', 'corridor_1', 'junction_1', 'corridor_2'}

Explore neighbor 'junction_2':
  new_cost = 15 + 7 = 22
  Push: (22, 'junction_2', [..., 'junction_2'])

Min-Heap: [(22, 'junction_2', [...]), (25, 'EXIT-A', [...])]


Step 6: Process 'junction_2'
─────────────────────────────
Pop: (22, 'junction_2', [..., 'junction_2'])
Visited: {..., 'junction_2'}

Explore neighbor 'EXIT-B':
  new_cost = 22 + 5 = 27
  Push: (27, 'EXIT-B', [..., 'EXIT-B'])

Min-Heap: [(25, 'EXIT-A', [...]), (27, 'EXIT-B', [...])]


Step 7: Process 'EXIT-A'
─────────────────────────
Pop: (25, 'EXIT-A', ['reception', 'corridor_1', 'junction_1', 'EXIT-A'])

🎯 DESTINATION REACHED!

Final Path: ['reception', 'corridor_1', 'junction_1', 'EXIT-A']
Final Cost: 25 meters

DONE! (Never checked EXIT-B because we found EXIT-A first at lower cost)
```

**Time Complexity Breakdown:**
```
Operations performed:
1. reception: 1 heap pop + 1 heap push = 2 × log(V)
2. corridor_1: 1 heap pop + 2 heap pushes = 3 × log(V)
3. junction_1: 1 heap pop + 1 heap push = 2 × log(V)
4. corridor_2: 1 heap pop + 1 heap push = 2 × log(V)
5. junction_2: 1 heap pop + 1 heap push = 2 × log(V)
6. EXIT-A: 1 heap pop = 1 × log(V)

Total: Visited V nodes, explored E edges
Each operation: O(log V)
Final: O((V + E) log V)
```

---

## **5. IDS DETECTION FLOW**

```
Sensor Message Arrives
         │
         ▼
┌─────────────────────┐
│  Layer 1: Schema    │
│  - JSON valid?      │
│  - Required fields? │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  Layer 2: Types     │
│  - sensor_id string?│
│  - timestamp ISO?   │
│  - values dict?     │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  Layer 3: Ranges    │  ◄─── DSA (Threshold algorithms)
│  - Temp: -50 to 150?│
│  - Smoke: 0 to 100? │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  Layer 4: Temporal  │
│  - Timestamp fresh? │
│  - Not future time? │
│  - Rate limit OK?   │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  Layer 5: Semantic  │
│  - Sensor registered│
│  - Room matches?    │
│  - Device allowed?  │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  Anomaly Detection  │  ◄─── DSA (Statistical algorithms)
│  - Statistical?     │
│  - Pattern match?   │
│  - ML prediction?   │
└─────────┬───────────┘
          │
          ├─► NORMAL ────────────► Forward to Decision Engine
          │
          ├─► RANGE_VIOLATION ───► Mark sensor UNTRUSTED
          │
          ├─► FLOODING_ATTACK ───► Rate limit + Log
          │
          ├─► UNAUTHORIZED ──────► Block connection
          │
          └─► ANOMALY ───────────► Flag for review
```

**IDS Uses DSA:**
- Threshold comparisons (Decision Trees)
- Statistical analysis (Mean, Std Dev, Z-scores)
- Pattern matching (String algorithms)
- Time-series analysis (Sliding windows)

**IDS Uses CN:**
- Receives data via MQTT
- Checks MQTT authentication
- Enforces topic-based ACL
- TLS/SSL encryption validation

---

## **6. NETWORK PROTOCOL COMPARISON**

```
┌─────────────────────────────────────────────────────────────┐
│                    Protocol Comparison                      │
└─────────────────────────────────────────────────────────────┘

Feature         │  MQTT  │  HTTP  │  WebSocket │  PostgreSQL
────────────────┼────────┼────────┼────────────┼─────────────
Connection Type │ Persist│ Short  │ Persistent │ Persistent
Message Size    │ 50 B   │ 300 B  │ 100 B      │ N/A
Latency         │ 10ms   │ 50ms   │ 5ms        │ 5ms
Direction       │ Pub-Sub│ Req-Res│ Bidirection│ Req-Res
Guaranteed Del. │ QoS 1-2│ No     │ No         │ ACID Trans.
Bandwidth/msg   │ ★★★★★  │ ★★☆☆☆  │ ★★★★☆      │ ★★★★☆
Real-time       │ ★★★★☆  │ ★☆☆☆☆  │ ★★★★★      │ ★★★☆☆
Scalability     │ ★★★★★  │ ★★★☆☆  │ ★★★★☆      │ ★★★★☆

Best Use Case:
  MQTT: Sensor data ingestion (IoT devices)
  HTTP: Manual queries, historical data retrieval
  WebSocket: Real-time dashboard updates
  PostgreSQL: Data persistence, complex queries


Example Message Sizes:
──────────────────────

MQTT:
Topic: pyronav/sensors/room1/TEMP-01/reading
Payload: {"value": 23.5}
Total: ~50 bytes

HTTP:
POST /api/sensors/readings HTTP/1.1
Host: pyronav.local
Content-Type: application/json
Authorization: Bearer eyJhbGc...
Content-Length: 150

{"sensor_id": "TEMP-01", "value": 23.5}
Total: ~300 bytes

WebSocket:
{"event_type": "room_status_changed", "room_id": "room1", "status": "CRITICAL"}
Total: ~100 bytes
```

---

## **7. SUBJECT CONTRIBUTION TO FEATURES**

```
┌────────────────────────────────────────────────────────────────┐
│                    Feature Matrix                              │
└────────────────────────────────────────────────────────────────┘

Feature                     │ DSA  │ IDS  │  CN  │ Primary
────────────────────────────┼──────┼──────┼──────┼─────────
Shortest path routing       │ ████ │      │      │  DSA
Real-time route updates     │ ███  │      │ ██   │  DSA+CN
Sensor data ingestion       │      │ ██   │ ████ │  CN
Anomaly detection           │ ██   │ ████ │      │  IDS
Message validation          │      │ ████ │ █    │  IDS
Device authentication       │      │ ███  │ ██   │  IDS
Hazard classification       │ ████ │      │      │  DSA
Building graph structure    │ ████ │      │      │  DSA
WebSocket broadcasting      │      │      │ ████ │  CN
MQTT publish-subscribe      │      │ █    │ ████ │  CN
Route recalculation         │ ████ │      │ █    │  DSA
Security event logging      │      │ ████ │      │  IDS
Database optimization       │ ███  │      │ █    │  DSA
TLS/SSL encryption          │      │ ██   │ ███  │  CN
Statistical analysis        │ ██   │ ███  │      │  IDS
Priority queue (min-heap)   │ ████ │      │      │  DSA
Federated learning          │ ████ │      │      │  DSA
Access control lists (ACL)  │      │ ███  │ ██   │  IDS
REST API endpoints          │ █    │      │ ████ │  CN
Topic authorization         │      │ ███  │ ██   │  IDS

Legend:
████ = Primary contributor
███  = Significant contributor
██   = Supporting contributor
█    = Minor contributor
```

---

## **8. COMPLEXITY ANALYSIS SUMMARY**

```
┌────────────────────────────────────────────────────────────────┐
│                 Algorithm Complexity Table                     │
└────────────────────────────────────────────────────────────────┘

Algorithm/Operation     │ Time Complexity  │ Space Complexity
────────────────────────┼──────────────────┼─────────────────
Dijkstra (with heap)    │ O((V+E) log V)   │ O(V + E)
Dijkstra (without heap) │ O(V²)            │ O(V + E)
BFS                     │ O(V + E)         │ O(V)
Graph loading (DB)      │ O(V + E)         │ O(V + E)
Graph loading (JSON)    │ O(V + E)         │ O(V + E)
Safety constraints      │ O(V + E)         │ O(1)
Route validation        │ O(V)             │ O(1)
Decision tree eval      │ O(d)             │ O(1)
Anomaly detection       │ O(1) per sensor  │ O(n) history
Sensor validation       │ O(1)             │ O(1)
MQTT publish            │ O(1)             │ O(1)
MQTT subscribe          │ O(1)             │ O(1)
WebSocket broadcast     │ O(c)             │ O(1)
Database INSERT         │ O(log n) avg     │ O(1)
Database SELECT         │ O(log n) avg     │ O(k) results

Where:
  V = vertices (rooms)
  E = edges (connections)
  d = decision tree depth
  n = number of historical readings
  c = number of connected WebSocket clients
  k = number of result rows


Real PyroNav Numbers:
─────────────────────
Building: 50 rooms, 100 connections
Clients: 10 dashboard users

Dijkstra: O((50 + 100) × log 50) = O(150 × 5.6) ≈ 840 ops ≈ 30-50ms
BFS: O(50 + 100) = O(150) ≈ 150 ops ≈ 5-10ms
Graph load: O(150) ≈ 10ms
WebSocket broadcast: O(10) ≈ 5ms
Total route calculation: ~50-75ms end-to-end
```

---

## **9. SECURITY LAYERS**

```
┌────────────────────────────────────────────────────────────────┐
│                   Defense in Depth                             │
└────────────────────────────────────────────────────────────────┘

Layer 7: Application     │ • Input validation (IDS)
         (OSI Layer 7)   │ • SQL injection prevention (IDS)
                         │ • XSS prevention (IDS)
                         │ • Business logic validation (DSA)
─────────────────────────┼──────────────────────────────────────
Layer 6: Presentation    │ • JSON schema validation (IDS)
         (OSI Layer 6)   │ • Data serialization security (IDS)
─────────────────────────┼──────────────────────────────────────
Layer 5: Session         │ • WebSocket session management (CN)
         (OSI Layer 5)   │ • MQTT persistent sessions (CN)
                         │ • Authentication tokens (IDS)
─────────────────────────┼──────────────────────────────────────
Layer 4: Transport       │ • TLS 1.3 encryption (CN)
         (OSI Layer 4)   │ • Certificate validation (IDS)
                         │ • Port security (CN)
─────────────────────────┼──────────────────────────────────────
Layer 3: Network         │ • Firewall rules (CN)
         (OSI Layer 3)   │ • IP whitelisting (IDS)
─────────────────────────┼──────────────────────────────────────
Layer 2: Data Link       │ • MAC address filtering (CN)
         (OSI Layer 2)   │
─────────────────────────┼──────────────────────────────────────
Layer 1: Physical        │ • Physical access control
         (OSI Layer 1)   │ • Network segmentation


Attack Surface Coverage:
─────────────────────────

Attack Type              │ Defense Layer         │ Subject
─────────────────────────┼───────────────────────┼────────
SQL Injection            │ Parameterized queries │ IDS
XSS (Cross-site script)  │ Input sanitization    │ IDS
MITM (Man-in-the-middle) │ TLS encryption        │ CN+IDS
DoS (Denial of Service)  │ Rate limiting         │ IDS
Sensor spoofing          │ Certificate auth      │ IDS
Topic injection          │ ACL enforcement       │ IDS
Replay attacks           │ Timestamp validation  │ IDS
Unauthorized access      │ Username/password     │ IDS
Rogue devices            │ Device whitelist      │ IDS
Data tampering           │ Message validation    │ IDS
```

---

## **10. QUICK REFERENCE CHEAT SHEET**

```
┌─────────────────────────────────────────────────────────────┐
│              Answer Any Question in 30 Seconds              │
└─────────────────────────────────────────────────────────────┘

QUESTION                     ANSWER
────────────────────────────────────────────────────────────
What algorithm?              Dijkstra's shortest path
                             O((V+E) log V) with min-heap

Why not BFS?                 BFS minimizes edges, we need
                             minimum distance in meters

Data structure?              Adjacency list, O(V+E) space
                             Rooms = nodes, connections = edges

How detect attacks?          5-layer validation + statistical
                             anomaly detection + rate limiting

Why MQTT?                    IoT-optimized, 6x less bandwidth,
                             pub-sub pattern, QoS guarantees

Why WebSocket?               Real-time push, 99.9% less traffic
                             than polling, instant updates

Time complexity?             O((V+E) log V) = O(150 × log 50)
                             ≈ 840 operations, under 50ms

Security measures?           TLS encryption, certificate auth,
                             ACL, parameterized queries

Dynamic routing?             RouteMonitor detects hazard changes,
                             recalculates with Dijkstra

Scalability?                 50 rooms: 50ms, 1000 rooms: 200ms
                             with caching and zone partitioning

Integration?                 CN transports, IDS secures,
                             DSA processes and decides

No route found?              Return NO_VALID_ROUTE status,
                             display "shelter in place" alert

Limitations?                 Academic prototype, not certified,
                             2D only, no crowd dynamics

Main subjects?               DSA 40%, IDS 30%, CN 30%
                             All three integrated throughout
```

---

**Use these visuals during your evaluation to quickly explain concepts! 📊🎯**
