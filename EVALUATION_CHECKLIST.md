# PyroNav Evaluation Checklist

## **Quick Prep Guide - Read This First!**

---

## **📋 Pre-Evaluation Checklist**

### **Files You MUST Read (30 minutes):**
- ✅ **EVALUATION_GUIDE.md** - Complete technical explanation (read Sections 1-6)
- ✅ **SUBJECT_FILE_MAPPING.md** - Know which files belong to which subject
- ✅ **QA_PRACTICE.md** - Practice Q&A answers (read DSA, IDS, CN sections)
- ✅ **VISUAL_ARCHITECTURE.md** - Understand the architecture diagrams

### **Code Files to Have Open:**
- ✅ `backend/pathfinding/dijkstra.py` - For DSA questions
- ✅ `backend/monitoring/ids_engine.py` - For IDS questions
- ✅ `backend/mqtt/mosquitto.conf` - For CN security questions
- ✅ `backend/websocket/websocket_server.py` - For CN real-time questions

### **What to Demonstrate:**
- ✅ **DSA:** Show route calculation on 2D map, animate route update
- ✅ **IDS:** Trigger anomaly, show sensor marked UNTRUSTED
- ✅ **CN:** Show MQTT publisher, WebSocket updates in browser console

---

## **🎯 Subject Breakdown Summary**

### **DSA (40%)** - Prove You Know:
✅ **Graph representation:** Adjacency list, O(V+E) space  
✅ **Dijkstra algorithm:** O((V+E) log V) time complexity  
✅ **Priority queue:** Min-heap for efficiency  
✅ **Dynamic routing:** Recalculate when hazards change  
✅ **Safety constraints:** Block hazardous rooms before pathfinding  

**Key Files:**
- `backend/pathfinding/dijkstra.py`
- `backend/pathfinding/graph_loader.py`
- `backend/pathfinding/route_calculator.py`
- `backend/decision_engine/decision_engine.py`

---

### **IDS (30%)** - Prove You Know:
✅ **5-layer validation:** Schema → Types → Ranges → Temporal → Semantic  
✅ **Anomaly detection:** Statistical analysis, rate limiting  
✅ **Authentication:** TLS certificates + username/password + ACL  
✅ **Attack prevention:** SQL injection, flooding, unauthorized access  
✅ **Security logging:** All threats logged to database  

**Key Files:**
- `backend/monitoring/ids_engine.py`
- `backend/monitoring/anomaly_detector.py`
- `backend/sensor_ingestion/validator.py`
- `backend/mqtt/mosquitto.conf`

---

### **CN (30%)** - Prove You Know:
✅ **MQTT protocol:** Pub-sub, QoS levels, 6x less bandwidth than HTTP  
✅ **WebSocket:** Bidirectional real-time, 99.9% less traffic than polling  
✅ **REST API:** HTTP endpoints for queries and manual operations  
✅ **Network security:** TLS encryption, topic-based ACL  
✅ **Message flow:** Sensor → MQTT → Backend → WebSocket → Frontend  

**Key Files:**
- `backend/mqtt/mosquitto.conf`
- `backend/websocket/websocket_server.py`
- `backend/api/main.py`
- `frontend/src/services/websocketService.js`

---

## **💡 Top 10 Expected Questions with Quick Answers**

### **1. Explain your graph data structure.**
> "Adjacency list with rooms as nodes and connections as weighted edges. O(V+E) space complexity, efficient neighbor lookup for pathfinding."

### **2. What's Dijkstra's time complexity?**
> "O((V+E) log V) with a min-heap. For 50 rooms and 100 edges: O(150 × log 50) ≈ 840 operations, under 50ms."

### **3. Why not BFS?**
> "BFS minimizes edge count, Dijkstra minimizes total distance. We need shortest physical path in meters, not fewest rooms."

### **4. How do you detect malicious sensors?**
> "5-layer validation: schema, types, ranges, timestamps, semantics. Plus statistical anomaly detection and rate limiting."

### **5. What's your authentication mechanism?**
> "Three layers: TLS certificate validation, username/password, and topic-based ACL. No anonymous connections allowed."

### **6. Why MQTT instead of HTTP?**
> "MQTT is IoT-optimized: 6x less bandwidth (50 bytes vs 300 bytes), persistent connection, pub-sub pattern, QoS guarantees."

### **7. How does WebSocket improve UX?**
> "Instant push updates instead of polling. 99.9% less network traffic (5 updates/hour vs 3,600 HTTP requests/hour)."

### **8. How do you handle dynamic hazards?**
> "RouteMonitor listens for hazard changes, checks if affected room is on current route, recalculates with Dijkstra if needed."

### **9. What if no route exists?**
> "Return NO_VALID_ROUTE status. Frontend displays 'No safe evacuation route. Shelter in place and await rescue.'"

### **10. How do DSA, IDS, CN integrate?**
> "CN transports data via MQTT/WebSocket. IDS validates and secures it. DSA processes it with graph algorithms and decision trees."

---

## **🔥 Demonstration Script (5 Minutes)**

### **Minute 1: Normal Operation**
1. Open dashboard
2. Show all rooms GREEN (NORMAL status)
3. Point out live sensor readings updating every second
4. Show pre-calculated route on 2D map

### **Minute 2: Fire Detection (DSA)**
1. Run simulator: `python test_publisher.py --scenario fire`
2. Watch temperature rise: 20°C → 30°C → 50°C → 75°C
3. Room turns RED (CRITICAL)
4. Decision Engine classifies hazard
5. Dijkstra recalculates route
6. New path animates on map (orange line avoiding hazard)

### **Minute 3: IDS Detection**
1. Send impossible reading: 500°C (physically impossible)
2. IDS detects RANGE_VIOLATION
3. Sensor marked UNTRUSTED (purple icon)
4. Reading excluded from decision logic
5. Security event logged

### **Minute 4: Real-Time Updates (CN)**
1. Open browser console (F12)
2. Show WebSocket connection: `ws://localhost:8000/ws/v1/live`
3. Show incoming events:
   - `room_status_changed`
   - `route_updated`
   - `sensor_reading_updated`
4. Disconnect backend (stop server)
5. Dashboard shows "Connection Lost"
6. Reconnect
7. Dashboard auto-refreshes

### **Minute 5: Code Walkthrough**
1. Open `dijkstra.py` - Show min-heap and algorithm
2. Open `ids_engine.py` - Show anomaly detection
3. Open `mosquitto.conf` - Show ACL and TLS config
4. Open `websocket_server.py` - Show event broadcasting

---

## **🚨 Common Mistakes to Avoid**

### **DON'T SAY:**
❌ "BFS and Dijkstra are the same"  
❌ "We use machine learning for pathfinding" (it's a graph algorithm!)  
❌ "MQTT is faster than WebSocket" (different use cases!)  
❌ "IDS is just validation" (it's validation + anomaly detection + logging)  
❌ "HTTP is better than MQTT" (depends on the use case!)  

### **DO SAY:**
✅ "Dijkstra finds minimum-cost weighted path, BFS finds minimum-edge unweighted path"  
✅ "We use graph algorithms for pathfinding and federated learning for risk prediction"  
✅ "MQTT for sensor ingestion, WebSocket for dashboard updates - each optimized for its purpose"  
✅ "IDS provides defense in depth: authentication, validation, anomaly detection, logging"  
✅ "MQTT is better for IoT devices, HTTP is better for manual queries"  

---

## **📊 Subject Contribution Table (Memorize This!)**

| Component | DSA | IDS | CN | Explanation |
|-----------|-----|-----|----|----|
| **Pathfinding** | 90% | 0% | 10% | DSA: Dijkstra algorithm<br>CN: REST API endpoint |
| **Sensor Ingestion** | 0% | 40% | 60% | IDS: Validation & anomaly<br>CN: MQTT transport |
| **Real-time Updates** | 20% | 0% | 80% | DSA: Route recalculation<br>CN: WebSocket push |
| **Security** | 0% | 70% | 30% | IDS: Validation & detection<br>CN: TLS & authentication |
| **Hazard Classification** | 80% | 10% | 10% | DSA: Decision trees<br>IDS: Input validation<br>CN: Data storage |

---

## **🎓 Confidence Boosters**

### **You Can Answer These Easily:**
1. ✅ What graph algorithm? **Dijkstra**
2. ✅ Why adjacency list? **Sparse graph, O(V+E) space**
3. ✅ What's QoS? **Quality of Service in MQTT: 0, 1, 2**
4. ✅ What's TLS? **Transport Layer Security - encryption**
5. ✅ What's ACL? **Access Control List - topic permissions**
6. ✅ What's SQL injection? **Malicious SQL in input - prevented by parameterized queries**
7. ✅ What's DoS? **Denial of Service - prevented by rate limiting**
8. ✅ What's pub-sub? **Publish-Subscribe messaging pattern**
9. ✅ What's min-heap? **Priority queue for Dijkstra, O(log V) operations**
10. ✅ What's adjacency list? **Dictionary mapping nodes to their neighbors**

---

## **🕐 Last 15 Minutes Before Evaluation**

### **Minute 1-5: Mental Walkthrough**
- Close eyes
- Visualize data flow: Sensor → MQTT → IDS → DSA → WebSocket → Frontend
- Recite: "CN transports, IDS secures, DSA processes"

### **Minute 6-10: Code Spot Check**
- Open `dijkstra.py` - Find the min-heap line
- Open `ids_engine.py` - Find the anomaly detection function
- Open `mosquitto.conf` - Find the TLS and ACL sections

### **Minute 11-13: Practice Out Loud**
- Say: "Dijkstra is O((V+E) log V) because..."
- Say: "MQTT is better than HTTP because..."
- Say: "IDS detects threats using..."

### **Minute 14-15: Deep Breath**
- You know this material
- You built this system
- You can explain every part
- Trust your preparation

---

## **📝 Evaluation Scoring Rubric (What They're Looking For)**

### **DSA (40 points)**
- ✅ **Algorithm correctness** (15 pts): Dijkstra implementation
- ✅ **Complexity analysis** (10 pts): Big-O notation understanding
- ✅ **Data structures** (10 pts): Adjacency list, min-heap
- ✅ **Problem-solving** (5 pts): Dynamic route recalculation

### **IDS (30 points)**
- ✅ **Security layers** (10 pts): Multi-layer validation
- ✅ **Threat detection** (8 pts): Anomaly detection algorithms
- ✅ **Authentication** (7 pts): TLS, ACL, credentials
- ✅ **Attack prevention** (5 pts): SQL injection, DoS prevention

### **CN (30 points)**
- ✅ **Protocol knowledge** (10 pts): MQTT, WebSocket, HTTP differences
- ✅ **Real-time architecture** (8 pts): Pub-sub, push notifications
- ✅ **Network security** (7 pts): TLS, encryption, secure transport
- ✅ **System integration** (5 pts): End-to-end data flow

### **Bonus Points**
- ✅ **System integration** (5 pts): How subjects work together
- ✅ **Limitations awareness** (3 pts): Honest about prototype constraints
- ✅ **Demo quality** (2 pts): Smooth, well-prepared demonstration

**Total: 100 points**

---

## **✅ Final Checklist (Check Off Each Item)**

### **Before You Enter:**
- [ ] Read EVALUATION_GUIDE.md (at least Parts 2-4)
- [ ] Read QA_PRACTICE.md Q&A sections
- [ ] Review VISUAL_ARCHITECTURE.md diagrams
- [ ] Practice explaining Dijkstra out loud
- [ ] Practice explaining IDS validation layers
- [ ] Practice explaining MQTT vs HTTP vs WebSocket
- [ ] Test your demo (run it once successfully)
- [ ] Have code files open in IDE
- [ ] Have documentation files open in browser
- [ ] Deep breath - you got this!

### **Documents to Have Open:**
- [ ] EVALUATION_GUIDE.md
- [ ] QA_PRACTICE.md
- [ ] VISUAL_ARCHITECTURE.md
- [ ] dijkstra.py
- [ ] ids_engine.py
- [ ] mosquitto.conf
- [ ] Dashboard (localhost:3000)

### **Commands Ready to Run:**
- [ ] `python test_publisher.py --scenario fire`
- [ ] `python test_publisher.py --scenario anomaly`
- [ ] Backend: `uvicorn main:app --reload`
- [ ] Frontend: `npm start`

---

## **🎯 Your Strongest Points (Lead With These!)**

1. **"Our system integrates all three subjects seamlessly"**
   - CN transports sensor data via MQTT
   - IDS validates and secures it
   - DSA processes it with graph algorithms

2. **"We chose the right tool for each job"**
   - MQTT for IoT (low bandwidth, guaranteed delivery)
   - WebSocket for real-time (instant push updates)
   - Dijkstra for routing (minimum distance, not minimum edges)

3. **"Security is built into every layer"**
   - TLS encryption at transport level
   - Certificate authentication at connection level
   - Input validation at application level
   - ACL at message level
   - Anomaly detection at pattern level

4. **"Our algorithms are efficient and proven"**
   - Dijkstra: O((V+E) log V) - runs in under 50ms for 50 rooms
   - Min-heap optimization: 65% faster than naive O(V²)
   - Adjacency list: O(V+E) space, optimal for sparse graphs

5. **"We handle edge cases and failures gracefully"**
   - No route found → Display clear warning
   - Sensor fails → Mark as UNTRUSTED, don't assume safe
   - Network disconnects → Auto-reconnect with backoff
   - Malicious input → Validate, block, log

---

## **💪 Confidence Statement (Repeat to Yourself)**

> "I built PyroNav. I understand how Dijkstra finds the shortest weighted path using a min-heap. I know how IDS validates sensor data through 5 layers and detects anomalies. I know why MQTT is better than HTTP for IoT and why WebSocket enables real-time updates. I can explain how DSA, IDS, and CN integrate to create a complete evacuation system. I am ready for this evaluation."

---

**You've prepared thoroughly. Trust your knowledge. You got this! 🚀🔥**

**GOOD LUCK! 🍀**
