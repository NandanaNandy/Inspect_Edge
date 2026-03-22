# 🚢 InspectEdge — Container Terminal Management System

## 🚀 Overview

InspectEdge is a full-stack container terminal management system that integrates:

* Smart yard allocation logic
* AI-based container damage detection
* Real-time container tracking and visualization

The system optimizes container placement using stacking constraints and exit-time prioritization while reducing manual inspection effort through AI.

---

## 🏗️ Architecture

```
Frontend (React - Vite)
        ↓
Backend (Spring Boot - REST APIs)
        ↓
Python AI Service (YOLOv8 Damage Detection)
        ↓
PostgreSQL Database
```

---

## 🌐 Ports Used

| Service           | URL                   |
| ----------------- | --------------------- |
| Spring Boot API   | http://localhost:9090 |
| Python AI Service | http://localhost:8000 |
| React Frontend    | http://localhost:5173 |

---

## ⚙️ Tech Stack

* **Backend**: Spring Boot, Java
* **Frontend**: React (Vite), Tailwind CSS
* **AI Service**: Python, YOLOv8
* **Database**: PostgreSQL

---

## ⚡ Quick Start

1. Setup Database
2. Run Spring Boot Backend
3. Run Python AI Service
4. Run React Frontend

👉 Detailed steps below.

---

# 🗄️ STEP 1: Database Setup

1. Open pgAdmin
2. Right-click **Databases → Create → Database**
3. Name it: `container_terminal`
4. Click Save

---

# ☕ STEP 2: Spring Boot Backend

1. Open IntelliJ → **File → Open → Select Project Folder**
2. Wait for Maven sync (~2–3 minutes)

### Enable Lombok

* File → Settings → Build, Execution, Deployment
* Compiler → Annotation Processors
* Enable annotation processing ✅

---

### Configure Database

Open:

```
src/main/resources/application.properties
```

Replace:

```
spring.datasource.password=CHANGE_THIS_PASSWORD
```

With your PostgreSQL password.

---

### Run Backend

Run:

```
InspectEdgeApplication.java
```

Expected output:

```
Started InspectEdgeApplication in X seconds
```

✔ Tables auto-created in PostgreSQL

---

### Initialize Yard (One-time setup)

```
POST http://localhost:9090/api/gate/init-yard
```

Use:

* Postman
* OR Dashboard button

---

# 🤖 STEP 3: Python AI Service (Damage Detection)

1. Install Python 3.10+
2. Navigate to:

```
cd python-service
```

3. Install dependencies:

```
pip install -r requirements.txt
```

4. Run service:

```
python main.py
```

---

### Notes

* Runs at: http://localhost:8000
* YOLOv8 model auto-download (~6MB)

If service is OFF:

> System falls back to manual inspection

---

# 💻 STEP 4: React Frontend

1. Install Node.js 18+

2. Navigate:

```
cd frontend
```

3. Run:

```
npm install
npm run dev
```

4. Open:

```
http://localhost:5173
```

---

# 📊 Usage Guide

## 🏠 Dashboard (/)

* Live stats: containers in yard, gate, exited
* Block occupancy visualization
* Initialize yard

---

## 🚪 Gate Check-In (/gate)

* Enter container details
* Upload 4 images (front, back, left, right)
* AI performs damage detection
* System allocates yard slot

Output:

* CLEARED
* HELD FOR INSPECTION
* Allocated position

---

## 📦 Yard View (/yard)

* Visual grid of 720 slots

* Color-coded:

    * 🟢 Available
    * 🔴 Occupied

* Click slot → view container details

---

## 📋 Containers (/containers)

* Full container list

* Search & filter

* Filter by status:

    * IN_YARD
    * GATE_IN
    * GATE_OUT

* Gate-out operation supported

---

# 🧠 Stacking Rules (Yard Allocation Logic)

## Rule 1: Available Stacks

* Tier 1 (Ground): Always available if empty
* Tier 2/3: Only if below tier is occupied

---

## Rule 2: Weight Constraints

* Lower container must support upper load
* ISO default: **192 tonnes max stacking load**

---

## Rule 3: Exit Time Optimization

* Containers leaving sooner → placed on top
* Prevents blocking earlier exits

Fallback:

* Assign ground slot sequentially (Block A → D, Row 1 → 10)

---

# 📡 API Endpoints

## Gate

* `POST /api/gate/checkin`
* `GET /api/gate/entries`
* `GET /api/gate/entries/cleared`
* `POST /api/gate/init-yard`

---

## Containers

* `GET /api/containers`
* `GET /api/containers/stats`
* `GET /api/containers/{id}`
* `GET /api/containers/number/{n}`
* `GET /api/containers/status/{s}`
* `PUT /api/containers/{id}/checkout`

---

## Yard

* `GET /api/yard/slots`
* `GET /api/yard/slots/occupied`
* `GET /api/yard/slots/available`
* `GET /api/yard/block/{A-D}`
* `GET /api/yard/stats`

---

# 🛠️ Troubleshooting

## ❌ 404 Errors

* Check port 9090 usage

```
netstat -ano | findstr :9090
taskkill /PID <pid> /F
```

---

## ❌ Lombok Issues

Enable annotation processing in IntelliJ

---

## ❌ PostgreSQL Connection Error

* Verify pgAdmin is running
* Check password

---

## ❌ Python Service Not Connecting

* System fallback works
* Damage marked as "NONE"

---

# 💡 Key Highlights

* Multi-service architecture (Java + Python + React)
* AI-powered inspection (YOLOv8)
* Real-world yard allocation logic
* Scalable design with REST APIs

---

# 🏁 Conclusion

InspectEdge demonstrates a complete system integrating backend engineering, AI services, and frontend visualization to solve real-world container terminal challenges.
