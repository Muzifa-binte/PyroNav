# PyroNav - Complete Evaluation Guide
## Subject-Wise Technical Explanation

---

## **PART 1: SUBJECT CLASSIFICATION**

### **DSA (Data Structures & Algorithms) - 40%**
**What You Built:** Graph-based pathfinding system for emergency evacuation

**Key Algorithms:**
1. **Dijkstra's Shortest Path Algorithm**
2. **Graph Data Structures (Adjacency List)**
3. **Priority Queue (Min-Heap)**
4. **Dynamic Programming for Route Optimization**
5. **Federated Learning Aggregation Algorithms**

---

### **IDS (Intrusion Detection System) - 30%**
**What You Built:** IoT sensor security and anomaly detection system

**Key Security Components:**
1. **Anomaly Detection for Sensor Data**
2. **Threat Classification Engine**
3. **Device Authentication & Authorization**
4. **Input Validation & Sanitization**
5. **Security Event Logging**

---

### **CN (Computer Networks) - 30%**
**What You Built:** Real-time communication infrastructure using MQTT and WebSocket

**Key Network Protocols:**
1. **MQTT Publish-Subscribe Pattern**
2. **WebSocket Bidirectional Communication**
3. **REST API over HTTP/HTTPS**
4. **Message Broker Architecture**
5. **Real-time Data Streaming**

---

---

## **PART 2: DSA - DETAILED EXPLANATION**

### **1. Graph Data Structure**

#### **What is a Graph in PyroNav?**
Your building is represented as a **weighted directed graph**:
- **Nodes (Vertices):** Rooms, corridors, junctions, exits
- **Edges:** Connections between rooms (doors, hallways)
- **Weights:** Distance or travel cost between nodes

#### **Data Structure Used: Adjacency List**
```python
graph = {
    'nodes': {
        'reception': {
            'node_type': 'room',
            'room_id': 'reception',
            'position': {'x': 0, 'y': 0},
            'traversable': True  # Can people pass through?
        },
        'corridor_1': {...},
        'EXIT-A': {...}
    },
    'edges': {
        'reception': [
            {
                'edge_id': 'EDGE-01',
                'to': 'corridor_1',
                'cost': 5.0,  # Distance in meters
                'traversable': True,
                'via_rooms': []  # Intermediate spaces
            }
        ]
    }
}
```

#### **Why Adjacency List?**
✅ **Space Complexity:** O(V + E) - Efficient for sparse graphs (buildings have few connections per room)  
✅ **Time Complexity:** O(degree(v)) - Fast neighbor lookup during pathfinding  
✅ **Dynamic Updates:** Easy to block/unblock edges when rooms become hazardous

**Teacher's Expected Question:**
*"Why not use an adjacency matrix?"*

**Answer:**
> "An adjacency matrix would be O(V²) space complexity. In a building with 50 rooms, that's 2,500 entries, but most rooms connect to only 2-4 neighbors. An adjacency list stores only actual connections, making it much more memory-efficient. Also, when a fire blocks a room, we only update that room's edges, not an entire row/column."

---

### **2. Dijkstra's Algorithm Implementation**

#### **Algorithm Overview**
Dijkstra finds the **shortest path** from a starting room to an exit, considering:
- Distance (edge weights)
- Blocked rooms (hazards)
- Blocked corridors (non-traversable edges)

#### **Code Explanation:**
```python
def find_shortest_path(self, start_node, end_node, blocked_nodes=None):
    # Priority queue: (cost, node, path)
    heap = [(0.0, start_node, [start_node])]
    visited = set()
    best_cost = {start_node: 0.0}
    
    while heap:
        current_cost, current_node, path = heapq.heappop(heap)
        
        if current_node in visited:
            continue
        
        visited.add(current_node)
        
        # Found the exit!
        if current_node == end_node:
            return path, current_cost
        
        # Explore neighbors
        for edge in self.graph['edges'].get(current_node, []):
            neighbor = edge['to']
            edge_cost = edge['cost']
            
            # Skip hazardous rooms and blocked paths
            if (neighbor in blocked_nodes or 
                not edge['traversable'] or 
                not self.graph['nodes'][neighbor]['traversable']):
                continue
            
            new_cost = current_cost + edge_cost
            
            # Found a better path to this neighbor
            if new_cost < best_cost.get(neighbor, float('inf')):
                best_cost[neighbor] = new_cost
                heapq.heappush(heap, (new_cost, neighbor, path + [neighbor]))
    
    return None, float('inf')  # No path found
```

#### **Time Complexity Analysis:**
- **Without Min-Heap:** O(V²) - Check all nodes for minimum
- **With Min-Heap:** O((V + E) log V) - Efficient priority queue operations
  - V = Number of rooms/nodes
  - E = Number of connections/edges
  - log V = Heap operations

**Example:**
Building with 50 rooms, 100 connections:
- O((50 + 100) × log 50) = O(150 × 5.6) = **~840 operations**
- Much faster than O(50²) = **2,500 operations**

#### **Space Complexity:**
- **Graph Storage:** O(V + E)
- **Visited Set:** O(V)
- **Priority Queue:** O(V)
- **Total:** O(V + E)

---

### **3. Route Calculation Process**

#### **Step-by-Step Algorithm:**

```
START: Fire detected in Room 3
  ↓
Step 1: Load Building Graph
  - 50 nodes (rooms + exits)
  - 100 edges (connections)
  ↓
Step 2: Apply Safety Constraints
  - Room 3: hazard_level = CRITICAL → Mark as blocked
  - Corridor_A: passes through Room 3 → Mark edges as non-traversable
  - Blocked nodes set = {Room 3, Corridor_A}
  ↓
Step 3: Get Available Exits
  - EXIT-A: available = True
  - EXIT-B: available = True
  - EXIT-C: available = False (blocked)
  → available_exits = [EXIT-A, EXIT-B]
  ↓
Step 4: Run Dijkstra from "reception" to all exits
  - Path to EXIT-A: ['reception', 'corridor_1', 'junction_2', 'EXIT-A']
  - Cost: 24.5 meters
  - Path to EXIT-B: ['reception', 'stairwell', 'EXIT-B']
  - Cost: 30.0 meters
  ↓
Step 5: Select Best Route
  - EXIT-A is closer (24.5 < 30.0)
  - Return: route to EXIT-A
  ↓
Step 6: Store Route Result in Database
  ↓
Step 7: Broadcast via WebSocket to Frontend
  ↓
END: Display route on 2D map
```

---

### **4. Safety Constraints Module**

#### **Hazard Classification Logic:**
```python
class SafetyConstraintApplier:
    def apply_safety_policy(self, graph, policy):
        """
        Policies:
        - BLOCK_CRITICAL: Only rooms with fire risk
        - BLOCK_HIGH_AND_ABOVE: High risk + Critical
        - PENALIZE: Increase cost but allow passage
        """
        
        if policy == 'BLOCK_HIGH_AND_ABOVE':
            blocked_rooms = self.get_rooms_by_hazard(['HIGH_RISK', 'CRITICAL'])
        
        # Mark nodes as non-traversable
        for node_id, node_data in graph['nodes'].items():
            if node_data.get('room_id') in blocked_rooms:
                node_data['traversable'] = False
        
        # Block edges passing through hazardous rooms
        for edges_list in graph['edges'].values():
            for edge in edges_list:
                if any(room in blocked_rooms for room in edge.get('via_rooms', [])):
                    edge['traversable'] = False
        
        return blocked_rooms
```

#### **Why This Matters:**
If a corridor runs through a hazardous room, the entire corridor becomes unsafe. Your algorithm blocks **both the room AND the edges passing through it**.

**Teacher's Expected Question:**
*"What if blocking rooms creates no valid route?"*

**Answer:**
> "The system returns status `NO_VALID_ROUTE` and displays a critical alert on the dashboard. In a real scenario, this would trigger manual intervention or suggest sheltering in place. The pathfinding never returns an unsafe route just because no safe one exists."

---

### **5. Dynamic Route Recalculation**

#### **Route Monitor Algorithm:**
```python
class RouteMonitor:
    def on_room_hazard_changed(self, room_id, new_hazard_level):
        """
        Called when Decision Engine updates room hazard
        """
        if not self.current_route:
            return
        
        # Check if hazardous room affects current route
        if self.route_affected_by_hazard(room_id, new_hazard_level):
            self.recalculate_route()
    
    def route_affected_by_hazard(self, room_id, hazard_level):
        """
        Returns True if:
        1. Room is on current route path
        2. Hazard level is HIGH_RISK or CRITICAL
        """
        if hazard_level not in ['HIGH_RISK', 'CRITICAL']:
            return False
        
        route_room_ids = self.get_rooms_from_route(self.current_route)
        return room_id in route_room_ids
```

#### **Real-Time Update Flow:**
```
Sensor detects rising temperature
  ↓
Decision Engine: Room 3 → CRITICAL
  ↓
Route Monitor: Is Room 3 on current route?
  ↓
YES → Recalculate route avoiding Room 3
  ↓
New route: ['reception', 'alternate_corridor', 'EXIT-B']
  ↓
WebSocket broadcast to all connected clients
  ↓
Frontend: Animate new route with orange path
```

---

### **6. Federated Learning Algorithms**

#### **What is Federated Learning?**
Instead of training one central model with all data, **local models train on individual sensors/zones**, then aggregate their knowledge.

#### **Why Use It?**
✅ **Privacy:** Sensor data stays local  
✅ **Scalability:** Each zone processes its own data  
✅ **Resilience:** If one zone fails, others continue

#### **Aggregation Algorithm:**
```python
def federated_average(local_models):
    """
    FedAvg: Average the weights from multiple local models
    """
    global_weights = {}
    
    for layer_name in local_models[0].keys():
        # Average weights across all local models
        global_weights[layer_name] = np.mean(
            [model[layer_name] for model in local_models],
            axis=0
        )
    
    return global_weights
```

**Mathematical Formula:**
```
w_global = (1/n) × Σ(w_local_i)

Where:
- w_global = Global model weights
- w_local_i = Weights from local model i
- n = Number of local models
```

---

---

## **PART 3: IDS - DETAILED EXPLANATION**

### **1. What is an Intrusion Detection System?**

Your IDS monitors **IoT sensors** for:
1. **Anomalous readings** (values outside normal range)
2. **Suspicious message patterns** (frequency, timing)
3. **Unauthorized devices** (rogue sensors)
4. **Data integrity attacks** (spoofed readings)

#### **IDS Architecture:**
```
IoT Sensors → MQTT Broker → IDS Engine → Threat Database
                                ↓
                        Security Dashboard
```

---

### **2. Anomaly Detection Algorithm**

#### **Statistical Anomaly Detection:**
```python
class AnomalyDetector:
    def detect_anomaly(self, sensor_reading):
        """
        Uses statistical thresholds and historical patterns
        """
        # 1. Range Check
        if not self.is_within_valid_range(sensor_reading):
            return "RANGE_VIOLATION"
        
        # 2. Rate of Change Check
        if self.rapid_change_detected(sensor_reading):
            return "RAPID_CHANGE_ANOMALY"
        
        # 3. Frequency Analysis
        if self.message_rate_too_high(sensor_reading.sensor_id):
            return "FLOODING_ATTACK"
        
        # 4. Historical Deviation
        if self.deviates_from_baseline(sensor_reading):
            return "STATISTICAL_ANOMALY"
        
        return "NORMAL"
```

#### **Example Detection:**
```
Normal Temperature Pattern: 20°C → 21°C → 22°C → 23°C
Anomaly Pattern: 20°C → 20°C → 90°C (RAPID_CHANGE detected!)

Normal Message Rate: 1 message per second
Anomaly Pattern: 100 messages per second (FLOODING_ATTACK!)
```

---

### **3. Threat Classification**

#### **Classification Tree:**
```
Sensor Reading
  ↓
├─ Valid Range? NO → RANGE_VIOLATION → Block sensor
│   ↓ YES
├─ Authenticated? NO → UNAUTHORIZED_DEVICE → Quarantine
│   ↓ YES
├─ Normal Rate? NO → FLOODING_ATTACK → Rate limit
│   ↓ YES
├─ Statistical Normal? NO → ANOMALY_DETECTED → Flag for review
│   ↓ YES
└─ TRUSTED → Forward to Decision Engine
```

#### **Severity Levels:**
```python
THREAT_SEVERITY = {
    'RANGE_VIOLATION': 'HIGH',      # Could be sensor malfunction or attack
    'UNAUTHORIZED_DEVICE': 'CRITICAL',  # Rogue device on network
    'FLOODING_ATTACK': 'HIGH',      # DoS attempt
    'STATISTICAL_ANOMALY': 'MEDIUM', # Unusual but not necessarily malicious
}
```

---

### **4. Device Authentication**

#### **MQTT Authentication Flow:**
```
Sensor attempts to connect to MQTT broker
  ↓
Step 1: TLS Certificate Validation
  - Sensor presents X.509 certificate
  - Broker verifies against trusted CA
  ↓
Step 2: Username/Password Authentication
  - Sensor sends credentials
  - Broker checks against whitelist
  ↓
Step 3: Topic Authorization
  - Sensor can only publish to: pyronav/sensors/{assigned_room}/*
  - Cannot subscribe to other sensors' topics
  ↓
AUTHENTICATED → Allow publishing
```

#### **Configuration (mosquitto.conf):**
```
# Require authentication
allow_anonymous false
password_file /etc/mosquitto/passwd

# Require TLS encryption
listener 8883
cafile /etc/mosquitto/ca_certificates/ca.crt
certfile /etc/mosquitto/certs/server.crt
keyfile /etc/mosquitto/certs/server.key
require_certificate true

# Topic-based ACL
acl_file /etc/mosquitto/acl.conf
```

---

### **5. Input Validation & Sanitization**

#### **Multi-Layer Validation:**
```python
class SensorValidator:
    def validate_message(self, mqtt_message):
        """
        Validates sensor MQTT messages at multiple layers
        """
        # Layer 1: Schema Validation
        if not self.validate_json_schema(mqtt_message):
            raise ValidationError("Invalid JSON schema")
        
        # Layer 2: Required Fields
        required_fields = ['sensor_id', 'room_id', 'timestamp', 'values']
        if not all(field in mqtt_message for field in required_fields):
            raise ValidationError("Missing required fields")
        
        # Layer 3: Data Type Validation
        if not isinstance(mqtt_message['values'], dict):
            raise ValidationError("Values must be dictionary")
        
        # Layer 4: Range Validation
        for key, value in mqtt_message['values'].items():
            if not self.is_valid_range(key, value):
                raise ValidationError(f"{key} out of valid range")
        
        # Layer 5: Timestamp Validation
        if not self.is_recent_timestamp(mqtt_message['timestamp']):
            raise ValidationError("Stale or future timestamp")
        
        return True
```

#### **Example Attack Prevention:**
```
❌ SQL Injection Attempt:
{
  "sensor_id": "SMOKE-01'; DROP TABLE sensors; --",
  "room_id": "reception"
}
→ Validator detects invalid sensor_id format → BLOCKED

❌ Buffer Overflow Attempt:
{
  "sensor_id": "SMOKE-01",
  "values": {"temperature": "A" * 10000}
}
→ Validator checks max string length → BLOCKED

❌ Replay Attack:
{
  "sensor_id": "SMOKE-01",
  "timestamp": "2020-01-01T00:00:00Z"  # Old timestamp
}
→ Validator checks timestamp freshness → BLOCKED
```

---

### **6. Security Event Logging**

#### **Event Structure:**
```python
security_event = {
    'event_id': 'SEC-20261012-001',
    'event_type': 'UNAUTHORIZED_DEVICE',
    'sensor_id': 'UNKNOWN-SENSOR-99',
    'source_ip': '192.168.1.100',
    'timestamp': '2026-10-12T10:30:00Z',
    'severity': 'CRITICAL',
    'action_taken': 'CONNECTION_BLOCKED',
    'details': 'Unknown device attempted to publish to pyronav/sensors/*'
}
```

#### **Logging to Database:**
```sql
CREATE TABLE security_events (
    event_id VARCHAR PRIMARY KEY,
    event_type VARCHAR NOT NULL,
    sensor_id VARCHAR,
    source_ip INET,
    timestamp TIMESTAMP NOT NULL,
    severity VARCHAR NOT NULL,
    action_taken VARCHAR NOT NULL,
    details TEXT,
    INDEX idx_timestamp (timestamp),
    INDEX idx_severity (severity)
);
```

---

---

## **PART 4: CN - DETAILED EXPLANATION**

### **1. MQTT Protocol**

#### **What is MQTT?**
**Message Queuing Telemetry Transport** - A lightweight publish-subscribe messaging protocol for IoT.

#### **Why MQTT for PyroNav?**
✅ **Low Bandwidth:** Perfect for sensor data (small payloads)  
✅ **Reliable Delivery:** Quality of Service (QoS) levels  
✅ **Scalability:** One broker handles thousands of sensors  
✅ **Real-Time:** Sub-second message delivery

#### **MQTT Architecture:**
```
Temperature Sensor → Publish → pyronav/sensors/room1/temp
                                      ↓
                               MQTT Broker (Mosquitto)
                                      ↓
Backend Subscriber ← Subscribe ← pyronav/sensors/#
```

---

### **2. Topic Hierarchy**

#### **PyroNav Topic Structure:**
```
pyronav/v1/sensors/{room_id}/{sensor_id}/reading
pyronav/v1/sensors/{room_id}/{sensor_id}/status
pyronav/v1/routes/updated
pyronav/v1/alerts/{severity}
```

#### **Examples:**
```
✅ pyronav/v1/sensors/operation_theater/SMOKE-OT-01/reading
✅ pyronav/v1/sensors/reception/TEMP-REC-01/reading
✅ pyronav/v1/routes/updated
✅ pyronav/v1/alerts/CRITICAL
```

#### **Wildcard Subscriptions:**
```python
# Subscribe to ALL sensor readings
client.subscribe("pyronav/v1/sensors/+/+/reading")

# Subscribe to ALL alerts
client.subscribe("pyronav/v1/alerts/#")

# Subscribe to specific room
client.subscribe("pyronav/v1/sensors/operation_theater/#")
```

**Explanation:**
- `+` = Single-level wildcard (matches one topic level)
- `#` = Multi-level wildcard (matches all remaining levels)

---

### **3. Quality of Service (QoS) Levels**

#### **QoS 0: At most once**
- Fire and forget
- No acknowledgment
- Fastest, but messages can be lost
- **Use case:** Non-critical status updates

#### **QoS 1: At least once**
- Guaranteed delivery
- May receive duplicates
- **Use case:** Sensor readings (duplicates filtered by backend)

#### **QoS 2: Exactly once**
- Guaranteed, no duplicates
- Slowest (4-step handshake)
- **Use case:** Critical alerts, evacuation commands

#### **PyroNav QoS Configuration:**
```python
# Sensor readings: QoS 1 (guaranteed, duplicates OK)
client.publish(
    "pyronav/v1/sensors/room1/TEMP-01/reading",
    payload=json.dumps(reading),
    qos=1
)

# Critical alerts: QoS 2 (exactly once)
client.publish(
    "pyronav/v1/alerts/CRITICAL",
    payload=json.dumps(alert),
    qos=2
)
```

---

### **4. MQTT Message Flow**

#### **Complete Message Journey:**
```
Step 1: Sensor Publishes
  - Temperature sensor reads 75°C
  - Formats message as JSON
  - Publishes to pyronav/v1/sensors/room3/TEMP-03/reading
  - QoS 1 (guaranteed delivery)

Step 2: Broker Receives
  - Mosquitto broker receives message
  - Checks authentication (is TEMP-03 authorized?)
  - Checks ACL (can TEMP-03 publish to this topic?)
  - Stores message temporarily (for QoS 1)

Step 3: Broker Distributes
  - Finds all subscribers to pyronav/v1/sensors/+/+/reading
  - Backend is subscribed
  - Forwards message to backend

Step 4: Backend Acknowledges
  - Backend receives message
  - Sends PUBACK (QoS 1 acknowledgment)
  - Broker removes message from storage

Step 5: Backend Processes
  - Validates JSON schema
  - Checks value ranges
  - Passes to Decision Engine
  - Stores in PostgreSQL database

Total latency: ~50-200ms
```

---

### **5. WebSocket Real-Time Communication**

#### **What is WebSocket?**
A protocol providing **full-duplex** (bidirectional) communication over a single TCP connection.

#### **HTTP vs WebSocket:**
```
HTTP (Traditional):
Client: "Give me data" → Server: "Here's data"
Client: "Any updates?" → Server: "No"
Client: "Any updates?" → Server: "No"
Client: "Any updates?" → Server: "Yes, here"
❌ Polling is inefficient!

WebSocket:
Client: "Connect" → Server: "Connected"
  ↕ Open connection (bidirectional)
Server: "New data!" → Client receives instantly
Server: "Route updated!" → Client receives instantly
✅ Real-time push!
```

---

### **6. WebSocket Event System**

#### **Connection Establishment:**
```javascript
// Frontend connects
const ws = new WebSocket('ws://localhost:8000/ws/v1/live');

ws.onopen = () => {
    console.log('Connected to PyroNav backend');
};

ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    
    switch(data.event_type) {
        case 'sensor_reading_updated':
            updateSensorDisplay(data.payload);
            break;
        
        case 'room_status_changed':
            updateRoomColor(data.payload);
            break;
        
        case 'route_updated':
            animateNewRoute(data.payload);
            break;
        
        case 'hazard_event_created':
            showCriticalAlert(data.payload);
            break;
    }
};

ws.onerror = (error) => {
    console.error('WebSocket error:', error);
    showConnectionLostBanner();
};

ws.onclose = () => {
    console.log('Disconnected. Reconnecting in 5 seconds...');
    setTimeout(connectWebSocket, 5000);
};
```

#### **Event Types:**
```python
# Backend broadcasts events
websocket_events = {
    'sensor_reading_updated': {
        'sensor_id': 'TEMP-01',
        'room_id': 'reception',
        'value': 23.5,
        'timestamp': '2026-10-12T10:30:00Z'
    },
    
    'room_status_changed': {
        'room_id': 'operation_theater',
        'old_status': 'NORMAL',
        'new_status': 'CRITICAL',
        'reason': 'Temperature exceeded threshold'
    },
    
    'route_updated': {
        'route_id': 'route-001',
        'origin': 'reception',
        'exit': 'EXIT-A',
        'path': ['reception', 'corridor_1', 'EXIT-A'],
        'reason': 'Room 3 blocked due to fire'
    }
}
```

---

### **7. REST API Design**

#### **API Endpoints:**
```
GET /api/v1/building
  → Returns building structure (rooms, corridors, exits)

GET /api/v1/rooms
  → Returns all rooms with current hazard status

GET /api/v1/sensors
  → Returns all registered sensors

GET /api/v1/sensors/{sensor_id}/readings?limit=100
  → Returns last 100 readings for specific sensor

GET /api/v1/events?severity=CRITICAL
  → Returns hazard events filtered by severity

GET /api/v1/routes/current
  → Returns currently active evacuation route

POST /api/v1/routes/calculate
  Request Body: {"origin_room_id": "reception", "target_exit_id": "EXIT-A"}
  → Calculates and returns route

GET /api/v1/health
  → Returns system health status
```

#### **Example API Response:**
```json
// GET /api/v1/rooms
{
  "rooms": [
    {
      "room_id": "operation_theater",
      "name": "Operation Theater",
      "hazard_level": "CRITICAL",
      "temperature": 75.0,
      "smoke_level": 90.0,
      "last_updated": "2026-10-12T10:30:00Z"
    },
    {
      "room_id": "reception",
      "name": "Reception",
      "hazard_level": "NORMAL",
      "temperature": 22.0,
      "smoke_level": 5.0,
      "last_updated": "2026-10-12T10:30:05Z"
    }
  ],
  "total_count": 2,
  "timestamp": "2026-10-12T10:30:10Z"
}
```

---

### **8. Network Security**

#### **TLS/SSL Encryption:**
```
MQTT over TLS (Port 8883):
  - Encrypts all sensor data in transit
  - Prevents eavesdropping
  - Prevents man-in-the-middle attacks

WebSocket over TLS (wss://):
  - Secure dashboard communication
  - Encrypted real-time updates

HTTPS REST API:
  - Secure API calls
  - Certificate-based authentication
```

#### **Firewall Rules:**
```
ALLOW: Registered sensors → MQTT Broker (Port 8883)
ALLOW: Backend → PostgreSQL (Port 5432)
ALLOW: Dashboard → WebSocket (Port 8000)
ALLOW: Dashboard → REST API (Port 8000)

DENY: External → PostgreSQL (Port 5432)
DENY: Unregistered IPs → MQTT Broker
```

---

---

## **PART 5: INTEGRATION & DATA FLOW**

### **Complete System Flow:**

```
┌─────────────────────────────────────────────────────────┐
│                    IoT Sensors (CN)                     │
│  Temperature, Smoke, Flame, Current Sensors             │
└────────────────────┬────────────────────────────────────┘
                     │ MQTT Publish (QoS 1)
                     ↓
┌─────────────────────────────────────────────────────────┐
│              MQTT Broker - Mosquitto (CN)               │
│  - Message routing                                      │
│  - TLS encryption                                       │
│  - Authentication & ACL                                 │
└────────────────────┬────────────────────────────────────┘
                     │ Subscribe
                     ↓
┌─────────────────────────────────────────────────────────┐
│          Sensor Ingestion Adapter (IDS)                 │
│  - Schema validation                                    │
│  - Anomaly detection                                    │
│  - Input sanitization                                   │
│  - Threat classification                                │
└────────────────────┬────────────────────────────────────┘
                     │ Validated readings
                     ↓
┌─────────────────────────────────────────────────────────┐
│            Decision Engine (DSA + IDS)                  │
│  - Threshold evaluation                                 │
│  - Hazard classification (NORMAL → CRITICAL)            │
│  - Room state management                                │
│  - Event generation                                     │
└────────────────────┬────────────────────────────────────┘
                     │ Room hazard status
                     ↓
┌─────────────────────────────────────────────────────────┐
│          Pathfinding Engine (DSA)                       │
│  - Load building graph                                  │
│  - Apply safety constraints                             │
│  - Dijkstra's shortest path                             │
│  - Route calculation                                    │
└────────────────────┬────────────────────────────────────┘
                     │ Route result
                     ↓
┌─────────────────────────────────────────────────────────┐
│          PostgreSQL Database (DSA + CN)                 │
│  - Sensor readings                                      │
│  - Room states                                          │
│  - Hazard events                                        │
│  - Route history                                        │
│  - Security logs                                        │
└────────────────────┬────────────────────────────────────┘
                     │ Query/Update
                     ↓
┌─────────────────────────────────────────────────────────┐
│         Backend API + WebSocket (CN)                    │
│  - REST endpoints                                       │
│  - Real-time event broadcasting                         │
│  - Connection management                                │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP/WebSocket
                     ↓
┌─────────────────────────────────────────────────────────┐
│          React Frontend Dashboard                       │
│  - 2D Building Map                                      │
│  - Live sensor readings                                 │
│  - Hazard visualization                                 │
│  - Evacuation route display                             │
└─────────────────────────────────────────────────────────┘
```

---

---

## **PART 6: KEY QUESTIONS & ANSWERS**

### **DSA Questions:**

#### **Q1: Why use Dijkstra instead of BFS?**
**Answer:**
> "BFS finds the path with the **fewest edges** (rooms), but doesn't consider distance. Dijkstra finds the path with the **minimum total cost** (distance in meters). In an emergency, we want the **shortest physical distance** to the exit, not just the fewest rooms to pass through. For example, BFS might choose a path through 3 rooms (20m + 15m + 25m = 60m total), while Dijkstra finds a 4-room path (10m + 8m + 7m + 5m = 30m total) which is actually shorter."

#### **Q2: What's the time complexity of your pathfinding?**
**Answer:**
> "Dijkstra with a min-heap is **O((V + E) log V)**, where V is rooms and E is connections. For our prototype building with 50 rooms and 100 connections: O((50 + 100) × log 50) = O(150 × 5.6) ≈ **840 operations**. This calculates in under 50 milliseconds, which is fast enough for real-time route updates."

#### **Q3: How do you handle dynamic graph changes?**
**Answer:**
> "When a room becomes hazardous, the Decision Engine calls `route_monitor.on_room_hazard_changed()`. This checks if the hazardous room is on the current route. If yes, it marks that node as non-traversable in the graph and calls Dijkstra again to find an alternate path. The new route is immediately broadcast via WebSocket to all connected dashboards."

#### **Q4: What if no route exists?**
**Answer:**
> "If Dijkstra returns `None, float('inf')`, the backend returns status `NO_VALID_ROUTE`. The frontend displays a critical alert: 'No safe evacuation route available. Shelter in place and await rescue.' This prevents the system from ever showing an unsafe route."

---

### **IDS Questions:**

#### **Q1: How do you detect malicious sensors?**
**Answer:**
> "We use **multi-layer detection**:
> 1. **Range validation:** Readings outside physical limits (e.g., 500°C) are flagged
> 2. **Rate limiting:** More than 10 messages/second triggers a flooding alert
> 3. **Statistical analysis:** Sudden jumps (20°C → 100°C instantly) are anomalies
> 4. **Authentication:** Only sensors with valid certificates can publish
> 5. **Topic restrictions:** Each sensor can only publish to its assigned room topic"

#### **Q2: What happens when you detect an attack?**
**Answer:**
> "Depends on severity:
> - **Range violation:** Mark sensor as 'untrusted', exclude from decision logic
> - **Flooding attack:** Rate limit to 1 msg/sec, log event
> - **Unauthorized device:** Block connection immediately, alert admin
> - **Statistical anomaly:** Flag for manual review, still use in decisions but with reduced confidence
> 
> All actions are logged to the security_events table for forensic analysis."

#### **Q3: How do you prevent SQL injection from sensor IDs?**
**Answer:**
> "We use **parameterized queries** (prepared statements) for all database operations:
> ```python
> # ❌ VULNERABLE
> query = f\"SELECT * FROM sensors WHERE sensor_id = '{sensor_id}'\"
> 
> # ✅ SAFE
> query = \"SELECT * FROM sensors WHERE sensor_id = %s\"
> cursor.execute(query, (sensor_id,))
> ```
> Even if a malicious sensor sends `sensor_id = \"'; DROP TABLE sensors; --\"`, the database treats it as a literal string, not SQL code."

---

### **CN Questions:**

#### **Q1: Why use MQTT instead of HTTP?**
**Answer:**
> "MQTT is specifically designed for IoT:
> - **Bandwidth:** MQTT headers are 2 bytes, HTTP headers are 100-500 bytes
> - **Persistent connection:** MQTT keeps one connection open, HTTP creates a new connection per request
> - **Reliability:** MQTT has built-in QoS levels, HTTP needs custom retry logic
> - **Pub-Sub pattern:** One sensor publishes, multiple subscribers receive instantly
> 
> For 50 sensors sending 1 message/second, MQTT uses ~100KB/s, HTTP would use ~5MB/s."

#### **Q2: Explain the QoS levels you chose.**
**Answer:**
> "We use:
> - **QoS 1 for sensor readings:** Guaranteed delivery is important, but occasional duplicates are OK because we deduplicate by message_id
> - **QoS 2 for critical alerts:** Evacuation commands must be delivered exactly once - we can't risk missing an alert or sending duplicate evacuations
> - **QoS 0 for status pings:** If a status update is lost, the next one arrives in 5 seconds anyway"

#### **Q3: How does WebSocket improve user experience?**
**Answer:**
> "Without WebSocket, the dashboard would need to **poll** the backend every second:
> ```javascript
> setInterval(() => fetch('/api/routes/current'), 1000);
> ```
> This creates 3,600 HTTP requests per hour per user.
> 
> With WebSocket, the backend **pushes** updates only when changes occur:
> - 1 connection established
> - Updates sent only when routes change (maybe 5 times per hour)
> - Reduces server load by 99.8%
> - Updates appear instantly instead of up to 1 second delay"

#### **Q4: How do you handle WebSocket disconnections?**
**Answer:**
> "The frontend has automatic reconnection:
> ```javascript
> ws.onclose = () => {
>     setTimeout(() => {
>         connectWebSocket();
>         // Fetch latest state after reconnection
>         fetchCurrentState();
>     }, 5000);
> };
> ```
> When reconnected, it fetches a fresh snapshot of the entire system state so missed events don't leave the display stale."

---

---

## **PART 7: DEMONSTRATION POINTS**

### **What to Show:**

#### **1. Normal Operation (1 minute)**
- All rooms show NORMAL (green)
- Sensor values updating in real-time
- Pre-calculated route displayed

#### **2. Fire Detection (1 minute)**
- Trigger simulator: Temperature rises to 75°C
- Room turns CRITICAL (red) on heatmap
- Alert appears in notification panel
- Route automatically recalculates
- New path avoids hazardous room (animated orange line)

#### **3. IDS Detection (1 minute)**
- Trigger anomaly: Send reading of 500°C (impossible)
- IDS flags sensor as "UNTRUSTED" (purple)
- Security event logged
- Sensor excluded from decision logic

#### **4. Network Resilience (1 minute)**
- Disconnect backend
- Dashboard shows "Connection Lost" banner
- Reconnect
- Dashboard refreshes instantly with latest data

---

---

## **PART 8: TECHNICAL TERMS CHEAT SHEET**

### **DSA Terms:**
- **Graph:** Network of rooms (nodes) connected by paths (edges)
- **Adjacency List:** Dictionary mapping each room to its neighbors
- **Dijkstra:** Algorithm to find shortest weighted path
- **Priority Queue (Min-Heap):** Data structure to get lowest-cost node efficiently
- **Time Complexity:** How runtime grows with input size
- **Space Complexity:** How memory usage grows with input size
- **Greedy Algorithm:** Makes locally optimal choice at each step
- **Dynamic Programming:** Stores intermediate results to avoid recalculation

### **IDS Terms:**
- **Anomaly Detection:** Identifying unusual patterns in data
- **Threat Classification:** Categorizing security events by severity
- **ACL (Access Control List):** Permissions defining who can access what
- **TLS/SSL:** Encryption protocols for secure communication
- **SQL Injection:** Attack inserting malicious database code
- **Flooding Attack:** Overwhelming system with excessive messages
- **Whitelist:** List of authorized devices/IPs

### **CN Terms:**
- **MQTT:** Lightweight messaging protocol for IoT
- **Publish-Subscribe:** Pattern where publishers send to topics, subscribers receive
- **QoS (Quality of Service):** Delivery guarantee levels (0, 1, 2)
- **WebSocket:** Protocol for bidirectional real-time communication
- **REST API:** HTTP-based interface for data operations
- **Latency:** Time delay between sending and receiving message
- **Bandwidth:** Amount of data transmitted per time unit
- **Payload:** Actual data content of a message (excluding headers)

---

---

## **CONCLUSION**

Your PyroNav project demonstrates:

✅ **DSA:** Graph algorithms (Dijkstra), dynamic data structures, optimization  
✅ **IDS:** Anomaly detection, threat classification, security logging  
✅ **CN:** MQTT pub-sub, WebSocket real-time, REST API, TLS encryption

**You can confidently explain:**
- How Dijkstra finds optimal evacuation routes
- How IDS detects and blocks malicious sensors
- How MQTT and WebSocket enable real-time communication
- Why each technology choice was made
- Trade-offs between algorithms (Dijkstra vs BFS)
- Security measures at every layer

**Key Strengths:**
1. **Integration:** All three subjects work together seamlessly
2. **Real-world application:** Solves actual emergency management problem
3. **Scalability:** Handles 50+ sensors, 100+ connections efficiently
4. **Security:** Multi-layer defense against attacks
5. **Performance:** Sub-second response times for critical operations

---

**Good luck with your evaluation! 🔥🧭**
