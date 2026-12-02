# 🛡️ ResilienceHub: Awareness & Preparedness Towards Disaster Management
### A Full-Stack Civic Emergency Preparedness Web Portal (College Mini-Project)

**Technology Stack:** Python (Flask 3.0.3) • MySQL 8.0+ / SQLite 3 • REST APIs • Bootstrap 5 / Modern CSS • Leaflet.js Tactical Map • Web Audio Acoustic Siren

---

## 📌 1. Project Abstract & Objectives

Natural and climate-induced catastrophes strike with minimal advance notice. Most civilian casualties occur due to panic, misinformation, lack of immediate survival reflexes, and absent household planning.

**ResilienceHub** is a production-grade, full-stack civic disaster management and emergency preparedness portal designed for academic viva evaluation and real-world civic resilience.

### Core Project Highlights:
1. **5 Core Hazards:** Structured knowledge base for **Earthquake, Flood, Cyclone, Wildfire, and Tsunami**.
2. **Official Video Safety Drills:** Verified, working civil defense video demonstrations from **USGS / National Geographic, NWS / NOAA, FEMA, and CalFire** (with a **compact mini-player for Flood**).
3. **Dual-Database Architecture:** Fully featured for **MySQL 8.0 / phpMyAdmin** submission (`schema.sql`) with an **automatic zero-configuration SQLite fallback (`disaster_hub.db`)** that runs out-of-the-box in Visual Studio Code without requiring database server setup.
4. **Interactive 72-Hour "Go-Bag" Survival Kit:** Dynamic water math calculator based on household roster (adults, children, pets) with real-time database state synchronization.
5. **Real-Time Incident Reporting to Database:** Citizens and responders can log hazard incidents directly into the database, generating instant `TICK-` emergency tickets that plot dynamically onto the live tactical Leaflet map and incident bulletin.
6. **Crisis Decision Drill Simulator:** Interactive tactical "What-If" crisis decision dilemmas with automated audit score logging into the `assessments` table.
7. **Emergency Acoustic & Visual SOS Toolkit:** Browser-synthesized Web Audio emergency alarm siren (no MP3 files needed), international Morse code SOS screen strobe flasher, and satellite GPS beacon coordinates copy.
8. **Administrative Control Console:** Accessible at `/admin` (Credentials: `admin@resiliencehub.org` / `admin123`) for grading evaluation, viewing system KPIs, community assessment history, and emergency incident reports.

---

## 🏛️ 2. System Architecture

```mermaid
flowchart TD
    User["Citizen / Student User<br/>(Browser / Mobile Device)"]
    
    subgraph Frontend["Responsive Frontend Layer (index.html)"]
        UI["Modern Crisis UI & CSS Variables"]
        VideoModule["5 Core Hazard Video Drills<br/>(Compact Flood Mini-Player)"]
        BagKit["72-Hour Survival Kit & Water Math"]
        LMap["Leaflet.js Tactical Early Warning Map"]
        Drills["What-If Crisis Decision Simulator"]
        SOS["Web Audio Siren & Morse SOS Strobe"]
        AuthModal["User Auth & Profile Modal"]
        IncidentModal["Emergency Incident Report Modal"]
    end

    subgraph Backend["Python Flask Backend (app.py)"]
        REST["REST API Layer (/api/...)"]
        AuthEng["Werkzeug Secure Password Hashing & Sessions"]
        AuditEng["Preparedness Audit Logging Engine"]
        AdminView["Admin KPI Console (/admin)"]
        DashView["User Profile Dashboard (/dashboard)"]
    end

    subgraph DatabaseLayer["Dual Database Engine"]
        MySQL[("MySQL 8.0 Server<br/>disaster_management_db<br/>(schema.sql)")]
        SQLite[("Auto SQLite Fallback<br/>disaster_hub.db<br/>(Zero Setup)")]
    end

    User <--> Frontend
    Frontend <-->|"JSON REST APIs"| REST
    REST --> AuthEng
    REST --> AuditEng
    AuthEng <--> DatabaseLayer
    AuditEng <--> DatabaseLayer
    AdminView <--> DatabaseLayer
    DashView <--> DatabaseLayer
    DatabaseLayer -.->|"Default Out-of-Box"| SQLite
    DatabaseLayer -.->|"When USE_MYSQL=true"| MySQL
```

---

## 🗄️ 3. Database Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ ASSESSMENTS : completes
    USERS ||--o{ CHECKLIST_ITEMS : saves
    USERS ||--o{ INCIDENT_REPORTS : files
    DISASTERS ||--o{ DISASTER_STEPS : contains

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        string role "user | admin"
        string city
        timestamp created_at
    }

    DISASTERS {
        int id PK
        string slug UK
        string name
        string icon
        string badge_color
        text summary
        string youtube_id "Verified Embed"
        text golden_rule
        text causes
        text warning_signs
    }

    DISASTER_STEPS {
        int id PK
        string disaster_slug FK
        string phase "before | during | after"
        int step_number
        string action_verb
        text instruction
        text mistake_to_avoid
    }

    ASSESSMENTS {
        int id PK
        int user_id FK
        string location
        string disaster_type
        int score
        string rating
        text category_scores "JSON"
        text recommendations "JSON"
        timestamp created_at
    }

    CHECKLIST_ITEMS {
        int id PK
        int user_id FK
        string item_key
        string item_name
        string category
        boolean is_packed
        timestamp updated_at
    }

    INCIDENT_REPORTS {
        int id PK
        string ticket_id UK
        string hazard_type
        string urgency "Critical | Urgent | Advisory"
        string title
        string location
        string coords
        text description
        string reporter_name
        string contact_phone
        string status
        timestamp created_at
    }

    EMERGENCY_CONTACTS {
        int id PK
        string region
        string service_name
        string number
        string badge
        string description
    }
```

---

## ⚡ 4. Quick Start & Execution Guide

### Option A: Instant Run with SQLite (Zero Configuration - Recommended for VS Code)
The project automatically detects if MySQL is absent and initializes `disaster_hub.db` seamlessly.

1. **Open Visual Studio Code Terminal in the project directory:**
   ```bash
   cd "disaster-management-hub"
   ```

2. **Install requirements (if not already installed):**
   ```bash
   pip install -r requirements.txt
   ```

3. **Start the Flask Backend:**
   ```bash
   python app.py
   ```

4. **Open your browser:**
   ```
   http://127.0.0.1:5000
   ```

---

### Option B: Running with MySQL (XAMPP / MySQL Workbench / phpMyAdmin)
For formal college project submission requiring MySQL:

1. **Start Apache & MySQL in XAMPP** (or start MySQL Service).
2. **Import Database Schema:**
   - In phpMyAdmin or MySQL Workbench, open and execute [`schema.sql`](file:///C:/Users/AKASH%20M%20H/.gemini/antigravity/scratch/disaster-management-hub/schema.sql).
   - This creates `disaster_management_db` and seeds the 5 core hazards, video drills, admin user, emergency helplines, and sample incident advisories.
3. **Configure Environment Variables (in terminal or `.env`):**
   ```bash
   $env:USE_MYSQL="true"
   $env:MYSQL_HOST="localhost"
   $env:MYSQL_USER="root"
   $env:MYSQL_PASSWORD=""
   $env:MYSQL_DB="disaster_management_db"
   $env:MYSQL_PORT="3306"
   ```
4. **Launch Application:**
   ```bash
   python app.py
   ```

---

## 🔑 5. Pre-Seeded Default Accounts

| Role | Email | Password | Access Level |
|---|---|---|---|
| **System Administrator** | `admin@resiliencehub.org` | `admin123` | Full Admin Console (`/admin`), KPI metrics, database audit history |
| **Citizen User** | Self-register via the portal | Self-chosen | Go-Bag sync, saved audit scores (`/dashboard`) |

---

## 🌐 6. Key REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Serves the single-page master disaster preparedness portal |
| `GET` | `/api/status` | Returns system health, database engine (`sqlite` or `mysql`), and active session |
| `GET` | `/api/hazards` | Returns the 5 core hazards and video configurations from database |
| `GET` | `/api/incidents` | Retrieves all emergency incident reports from database |
| `POST` | `/api/report-incident` | Records a new emergency incident to database, returns `TICK-` ticket ID |
| `GET` | `/api/checklist` | Retrieves user's packed Go-Bag items from database |
| `POST` | `/api/checklist/save` | Saves user's packed Go-Bag items to database |
| `POST` | `/api/assessments` | Records crisis drill / preparedness score to database |
| `GET` | `/api/assessments` | Retrieves user's preparedness audit history from database |
| `POST` | `/api/auth/register` | Creates a new user account with secure Werkzeug password hashing |
| `POST` | `/api/auth/login` | Authenticates user and initiates encrypted session |
| `POST` | `/api/auth/logout` | Clears user session |
| `GET` | `/dashboard` | User dashboard showing profile, Go-Bag progress, and assessment history |
| `GET` | `/admin` | Administrative console showing registered users, audits, and incident dispatch |

---

## 🎓 7. Academic Viva Q&A & Evaluation Defense

### Q1: What makes this architecture dual-engine?
**Answer:** In [`app.py`](file:///C:/Users/AKASH%20M%20H/.gemini/antigravity/scratch/disaster-management-hub/app.py), the `get_db()` and `query_db()` abstractions inspect the database connection. If `USE_MYSQL=true` is set and MySQL is reachable via `pymysql`, queries execute on MySQL with `%s` binding. If MySQL is offline or not configured, it automatically falls back to standard Python `sqlite3` using `?` binding without changing any business logic.

### Q2: How does the Go-Bag water math calculate requirements?
**Answer:** Civil defense guidelines (FEMA / Red Cross) dictate a minimum of **1 gallon (3.8 liters) per person per day** for 3 days minimum (72 hours), plus **0.5 gallons per pet per day**. The dynamic equation:
$$\text{Total Gallons} = (\text{Adults} + \text{Children}) \times 3 + (\text{Pets} \times 1.5)$$
The result is converted dynamically to liters and synced to `checklist_items` in the database.

### Q3: Why is the Flood video smaller than other videos?
**Answer:** The user requested a compact, streamlined video box specifically for Floods. In [`css/styles.css`](file:///C:/Users/AKASH%20M%20H/.gemini/antigravity/scratch/disaster-management-hub/css/styles.css), the `.frame-compact` and `.small-video-box` classes constrain the Flood video player to a max width of 320px, optimizing screen real estate for rapid Before/During/After SOP review while keeping standard full-width players for the other hazards.

### Q4: How are passwords secured in the database?
**Answer:** Passwords are never stored in plaintext. They are hashed using **Werkzeug's scrypt / pbkdf2:sha256 algorithm** (`generate_password_hash`) with random cryptographic salts, protecting user accounts against rainbow table and dictionary attacks.
