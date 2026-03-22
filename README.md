============================================================
 InspectEdge — Container Terminal Management System
 Complete Setup Guide
============================================================

PORTS USED
----------
Spring Boot API  : http://localhost:9090
Python AI Service: http://localhost:8000
React Frontend   : http://localhost:5173


============================================================
STEP 1: DATABASE SETUP
============================================================
1. Open pgAdmin
2. Right-click "Databases" → Create → Database
3. Name it: container_terminal
4. Click Save


============================================================
STEP 2: SPRING BOOT BACKEND
============================================================
1. Open IntelliJ → File → Open → select THIS folder
2. Wait for Maven to sync (2-3 minutes, bottom progress bar)
3. Enable Lombok annotation processing:
   File → Settings → Build, Execution, Deployment
   → Compiler → Annotation Processors
   → Check "Enable annotation processing" → Apply → OK

4. Open: src/main/resources/application.properties
   Change line: spring.datasource.password=CHANGE_THIS_PASSWORD
   To your actual PostgreSQL password

5. Run InspectEdgeApplication.java (green ▶ button)
   You should see: "Started InspectEdgeApplication in X seconds"
   Tables auto-created in PostgreSQL ✅

6. Initialize the yard (ONE TIME ONLY):
   Open browser → go to:
   POST http://localhost:9090/api/gate/init-yard
   (Use Postman or the Dashboard "Initialize Yard" button in the UI)


============================================================
STEP 3: PYTHON AI SERVICE (Damage Detection)
============================================================
1. Install Python 3.10+ if not already installed
2. Open a terminal in the python-service/ folder:

   cd python-service
   pip install -r requirements.txt
   python main.py

3. Service starts at: http://localhost:8000
4. YOLOv8 model downloads automatically on first run (~6MB)

NOTE: If Python service is offline, the system still works —
it falls back to "manual inspection required" for damage check.


============================================================
STEP 4: REACT FRONTEND
============================================================
1. Install Node.js 18+ if not already: https://nodejs.org

2. Open a terminal in the frontend/ folder:

   cd frontend
   npm install
   npm run dev

3. Open browser: http://localhost:5173


============================================================
USAGE GUIDE
============================================================

DASHBOARD (/)
- View live stats: containers in yard, at gate, exited
- See occupancy per block (A, B, C, D)
- Click "Initialize Yard" on first run

GATE CHECK-IN (/gate)
- Fill in container details
- Upload photos of all 4 sides (front, back, left, right)
- Click Submit → AI analyzes damage → yard slot allocated
- See result: CLEARED or HELD FOR INSPECTION + allocated position

YARD VIEW (/yard)
- Visual grid of all 720 slots across 4 blocks
- Color coded: green=available, red=occupied, by tier
- Click any slot to see container details

CONTAINERS (/containers)
- Full list with search and filter
- Filter by status: IN_YARD, GATE_IN, GATE_OUT
- Click "Gate Out" to mark container as departed


============================================================
STACKING RULES (Yard Allocation Logic)
============================================================

Rule 1: Available Stacks
  Ground tier (T1) slots = always available if empty
  Upper tiers (T2, T3) = only if tier below is occupied

Rule 2: Stacking Weight Match
  Container below must support incoming container's weight
  ISO standard default: 192 tonnes max stacking load

Rule 3: Exit Time Optimization
  Containers exiting sooner are placed on TOP (T2/T3)
  Prevents blocking containers that leave earlier
  If no suitable stack found → assigns ground slot (Block A → D, Row 1 → 10)


============================================================
API ENDPOINTS REFERENCE
============================================================

Gate:
  POST /api/gate/checkin           Gate check-in with 4 images
  GET  /api/gate/entries           All gate records
  GET  /api/gate/entries/cleared   Cleared entries
  POST /api/gate/init-yard         Initialize 720 yard slots

Containers:
  GET  /api/containers             All containers
  GET  /api/containers/stats       Dashboard stats
  GET  /api/containers/{id}        Single container
  GET  /api/containers/number/{n}  By container number
  GET  /api/containers/status/{s}  By status
  PUT  /api/containers/{id}/checkout  Gate-out

Yard:
  GET  /api/yard/slots             All 720 slots
  GET  /api/yard/slots/occupied    Occupied slots
  GET  /api/yard/slots/available   Available slots
  GET  /api/yard/block/{A-D}       Slots in block
  GET  /api/yard/stats             Occupancy stats


============================================================
TROUBLESHOOTING
============================================================

Q: Spring Boot shows 404 on all endpoints
A: Make sure external Apache Tomcat is not running on port 9090.
   Check: netstat -ano | findstr :9090
   Kill if needed: taskkill /PID <pid> /F

Q: Lombok errors (cannot find symbol @Data etc)
A: File → Settings → Build → Compiler → Annotation Processors
   → Enable annotation processing ✅

Q: PostgreSQL connection refused
A: Check pgAdmin is running and password matches application.properties

Q: Python service not connecting
A: This is OK — system falls back gracefully.
   Damage will show "NONE" and container will be cleared.
