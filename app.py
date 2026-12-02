"""
ResilienceHub - Awareness & Preparedness Towards Disaster Management
Complete Flask Backend with Dual-Database Architecture (MySQL + Auto SQLite Fallback)
"""

import os
import json
import sqlite3
import datetime
from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify, send_from_directory
from werkzeug.security import generate_password_hash, check_password_hash
from config import Config

app = Flask(__name__, template_folder='templates', static_folder='static')
app.config.from_object(Config)

# ========================================================
# CORS HEADERS (ALLOW CROSS-ORIGIN ACCESS FROM LIVE SERVER / LOCAL)
# ========================================================

@app.after_request
def add_cors_headers(response):
    origin = request.headers.get('Origin')
    if origin:
        response.headers['Access-Control-Allow-Origin'] = origin
        response.headers['Access-Control-Allow-Credentials'] = 'true'
    else:
        response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With'
    return response

@app.before_request
def handle_options():
    if request.method == 'OPTIONS':
        res = app.make_default_options_response()
        origin = request.headers.get('Origin')
        if origin:
            res.headers['Access-Control-Allow-Origin'] = origin
            res.headers['Access-Control-Allow-Credentials'] = 'true'
        else:
            res.headers['Access-Control-Allow-Origin'] = '*'
        res.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
        res.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With'
        return res

# ========================================================
# DATABASE INITIALIZATION (DUAL MYSQL + SQLITE FALLBACK)
# ========================================================

def get_db():
    """
    Connect to MySQL if configured and running; otherwise fall back to SQLite.
    Guarantees that the project runs seamlessly without breaking if MySQL is offline.
    """
    if Config.MYSQL_HOST and Config.USE_MYSQL:
        try:
            import pymysql
            connection = pymysql.connect(
                host=Config.MYSQL_HOST,
                user=Config.MYSQL_USER,
                password=Config.MYSQL_PASSWORD,
                database=Config.MYSQL_DB,
                port=Config.MYSQL_PORT,
                cursorclass=pymysql.cursors.DictCursor,
                autocommit=True
            )
            return connection, 'mysql'
        except Exception as e:
            print(f"[MYSQL ERROR] {e}")
            print("[INFO] Switching to SQLite")

    # SQLite fallback (zero configuration required)
    conn = sqlite3.connect(Config.SQLITE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn, 'sqlite'


def query_db(query, args=(), one=False):
    """Execute SQL query safely with parameter binding."""
    conn, db_type = get_db()
    cursor = conn.cursor()
    try:
        # SQLite uses '?' while PyMySQL uses '%s'
        if db_type == 'mysql':
            query = query.replace('?', '%s')
        
        cursor.execute(query, args)
        if query.strip().upper().startswith(('INSERT', 'UPDATE', 'DELETE', 'CREATE', 'REPLACE')):
            if db_type == 'sqlite':
                conn.commit()
            last_id = cursor.lastrowid
            return last_id
        
        rv = cursor.fetchall()
        if db_type == 'sqlite':
            # Convert sqlite3.Row to standard dicts
            rv = [dict(row) for row in rv]
        return (rv[0] if rv else None) if one else rv
    finally:
        cursor.close()
        conn.close()


def init_sqlite_db():
    """Initialize SQLite database with schema and 5 core hazards."""
    conn = sqlite3.connect(Config.SQLITE_DB_PATH)
    cur = conn.cursor()

    # Create Tables
    cur.executescript("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        city TEXT DEFAULT 'General Location',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS disasters (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        icon TEXT NOT NULL,
        badge_color TEXT DEFAULT 'danger',
        summary TEXT NOT NULL,
        youtube_id TEXT NOT NULL,
        golden_rule TEXT NOT NULL,
        causes TEXT NOT NULL,
        warning_signs TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS disaster_steps (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        disaster_slug TEXT NOT NULL,
        phase TEXT NOT NULL,
        step_number INTEGER NOT NULL,
        action_verb TEXT NOT NULL,
        instruction TEXT NOT NULL,
        mistake_to_avoid TEXT
    );

    CREATE TABLE IF NOT EXISTS assessments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        location TEXT NOT NULL,
        disaster_type TEXT NOT NULL,
        score INTEGER NOT NULL,
        rating TEXT NOT NULL,
        category_scores TEXT NOT NULL,
        recommendations TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS checklist_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        item_key TEXT NOT NULL,
        item_name TEXT NOT NULL,
        category TEXT NOT NULL,
        is_packed BOOLEAN DEFAULT 0,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS emergency_contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        region TEXT NOT NULL,
        service_name TEXT NOT NULL,
        number TEXT NOT NULL,
        badge TEXT DEFAULT 'Primary',
        description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS incident_reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ticket_id TEXT NOT NULL UNIQUE,
        hazard_type TEXT NOT NULL,
        urgency TEXT NOT NULL,
        title TEXT NOT NULL,
        location TEXT NOT NULL,
        coords TEXT,
        description TEXT NOT NULL,
        reporter_name TEXT DEFAULT 'Citizen',
        contact_phone TEXT DEFAULT 'N/A',
        status TEXT DEFAULT 'STORED_LOCALLY',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # Populate / Reset Disasters to EXACT 5 Core Hazards with verified working video IDs
    cur.execute("DELETE FROM disasters")
    disasters_data = [
        ('earthquake', 'Earthquake', '🏚️', 'danger',
         'Sudden tectonic fault rupture producing violent seismic tremors with zero advance notice.',
         'e7ho6z32yyo', # National Geographic & USGS Earthquakes 101 & Drop Cover Hold
         'DROP, COVER, AND HOLD ON: Never run outside while shaking. Take shelter under sturdy furniture, shield your skull, and hold on.',
         'Tectonic plate collision, subterranean fault line slips, volcanic magma movement.',
         'Subterranean rumbling, sudden high-frequency tremors, rattling hanging lamps, erratic animal agitation.'),

        ('flood', 'Floods & Flash Floods', '🌊', 'primary',
         'Rapid water inundation submerging dry ground, roadways, and urban drainage networks.',
         '5JUsYrjg6xU', # National Weather Service Flash Flood Turn Around Don't Drown (Compact Video)
         'TURN AROUND, DON\'T DROWN: Just 6 inches of moving water knocks down an adult; 12 inches floats cars. Never drive through flooded roads.',
         'Torrential cloudbursts, monsoon river overflow, upstream dam discharges, storm surge back-flow.',
         'Rapidly rising muddy river currents, backed-up drainage manholes, violent torrent roar upstream.'),

        ('cyclone', 'Cyclone & Storm Surge', '🌀', 'info',
         'Destructive tropical vortex storms with gale-force winds exceeding 120 km/h and massive coastal wave inundation.',
         'LmCnXWN0Dwc', # FEMA & NOAA Cyclone Preparedness & Gale Wind Shelter
         'BEWARE THE EYE: Do not leave shelter when winds calm; reverse eyewall gales strike with maximum fury in minutes.',
         'Low atmospheric pressure over warm tropical ocean waters creating high-velocity spinning spiral bands.',
         'Drastic barometric pressure plunge, abnormal coastal storm swells, dense spiraling cloud radar tracks.'),

        ('wildfire', 'Wildfire & Forest Fire', '🔥', 'danger',
         'Rapidly spreading combustible wildland fire driven by dry brush, heatwaves, and erratic canyon gales.',
         '5hghT1W33cY', # National Geographic & CalFire Wildfire Evacuation Readiness
         'EVACUATE EARLY: If you smell smoke or see glowing skies, leave immediately before access corridors become gridlocked with zero visibility.',
         'Extreme droughts, dry lightning strikes, unextinguished campfires, arcing power transmission lines.',
         'Acrid wood smoke odor, falling ash particulates, horizon orange glow, fleeing wildlife.'),

        ('tsunami', 'Tsunami Coastal Surge', '🌊⚠️', 'danger',
         'Series of high-velocity catastrophic ocean wave surges generated by undersea megathrust earthquakes.',
         'x0GX_kc7JZo', # NOAA Ocean Today & NTHMP Tsunami Survival Protocol
         'RUN UPHILL IMMEDIATELY: If ground shakes near coast or the ocean abruptly recedes, sprint at least 100ft above sea level without waiting for sirens.',
         'Undersea thrust earthquakes (M7.5+), submarine volcanic caldera collapse, massive sea-floor sediment slides.',
         'Violent coastal ground tremor, ocean water abruptly receding exposing seabed and marine life, loud jet-engine roar from ocean.')
    ]

    cur.executemany("""
    INSERT INTO disasters (slug, name, icon, badge_color, summary, youtube_id, golden_rule, causes, warning_signs)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, disasters_data)

    # Seed Emergency Contacts if empty
    cur.execute("SELECT COUNT(*) FROM emergency_contacts")
    if cur.fetchone()[0] == 0:
        contacts_data = [
            ('National', 'National Emergency Universal Dispatch', '112', 'Universal', 'Single national emergency contact for Police, Fire, and Ambulance across India.'),
            ('National', 'National Disaster Response Force (NDRF)', '1078', 'Disaster', 'Specialized search, rescue, flood/earthquake extraction battalions.'),
            ('National', 'State Emergency Operations Center (SEOC)', '1070', 'State Cell', 'State-level disaster mitigation and control command center.'),
            ('National', 'Police Assistance Hotline', '100 / 911', 'Police', 'Immediate law enforcement and public security dispatch.'),
            ('National', 'Fire Brigade & Rescue Service', '101 / 999', 'Fire', 'Fire suppression, hazardous material spills, and structural entrapment.'),
            ('National', 'Medical Emergency Ambulance', '108 / 102', 'Medical', 'Trauma life support, paramedic dispatch, and hospital transit.')
        ]
        cur.executemany("""
        INSERT INTO emergency_contacts (region, service_name, number, badge, description)
        VALUES (?, ?, ?, ?, ?)
        """, contacts_data)

    # Seed Incident Reports if empty
    cur.execute("SELECT COUNT(*) FROM incident_reports")
    if cur.fetchone()[0] == 0:
        incidents_data = [
            ('TICK-20261021-001', 'Cyclone', 'Warning', 'Deep Depression Cyclone Alert', 'Bay of Bengal Coast (Odisha & AP)', '19.8135, 85.8312', 'IMD issues severe storm warning for coastal districts. Coastal fishers instructed to return to harbour immediately.', 'IMD Early Warning Desk', '0674-2395555', 'VERIFIED'),
            ('TICK-20261021-002', 'Earthquake', 'Watch', 'Magnitude 4.2 Tremor Advisory', 'Uttarkashi Seismic Corridor', '30.7268, 78.4354', 'Moderate subterranean ground tremor recorded. No structural collapses reported; civil inspection teams deployed.', 'District Disaster Management Authority', '01374-222722', 'MONITORED'),
            ('TICK-20261021-003', 'Flood', 'Warning', 'Brahmaputra Basin Flash Flood Watch', 'Guwahati / Kaziranga Lowlands', '26.1445, 91.7362', 'River levels rising 0.8m above danger mark due to prolonged upstream torrential downpours. Low-lying tracts evacuated.', 'Central Water Commission', '0361-2237054', 'VERIFIED')
        ]
        cur.executemany("""
        INSERT INTO incident_reports (ticket_id, hazard_type, urgency, title, location, coords, description, reporter_name, contact_phone, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, incidents_data)

    # Seed Admin User if empty (admin@resiliencehub.org / admin123)
    cur.execute("SELECT COUNT(*) FROM users WHERE role = 'admin'")
    if cur.fetchone()[0] == 0:
        admin_pass = generate_password_hash('admin123')
        cur.execute("""
        INSERT INTO users (name, email, password_hash, role, city)
        VALUES ('System Administrator', 'admin@resiliencehub.org', ?, 'admin', 'National Disaster Control Center')
        """, (admin_pass,))

    conn.commit()
    conn.close()

def init_mysql_db():
    """Create MySQL database and tables from schema if MySQL is reachable."""
    if not (Config.MYSQL_HOST and Config.USE_MYSQL):
        return False
    try:
        import pymysql
        conn = pymysql.connect(
            host=Config.MYSQL_HOST,
            user=Config.MYSQL_USER,
            password=Config.MYSQL_PASSWORD,
            port=Config.MYSQL_PORT,
            cursorclass=pymysql.cursors.DictCursor,
            autocommit=True
        )
        cur = conn.cursor()
        cur.execute(f"CREATE DATABASE IF NOT EXISTS `{Config.MYSQL_DB}`")
        cur.execute(f"USE `{Config.MYSQL_DB}`")

        cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(120) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            role VARCHAR(20) DEFAULT 'user',
            city VARCHAR(100) DEFAULT 'General Location',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)
        cur.execute("""
        CREATE TABLE IF NOT EXISTS disasters (
            id INT AUTO_INCREMENT PRIMARY KEY,
            slug VARCHAR(50) NOT NULL UNIQUE,
            name VARCHAR(100) NOT NULL,
            icon VARCHAR(20) NOT NULL,
            badge_color VARCHAR(30) DEFAULT 'danger',
            summary TEXT NOT NULL,
            youtube_id VARCHAR(50) NOT NULL,
            golden_rule TEXT NOT NULL,
            causes TEXT NOT NULL,
            warning_signs TEXT NOT NULL
        )
        """)
        cur.execute("""
        CREATE TABLE IF NOT EXISTS disaster_steps (
            id INT AUTO_INCREMENT PRIMARY KEY,
            disaster_slug VARCHAR(50) NOT NULL,
            phase VARCHAR(20) NOT NULL,
            step_number INT NOT NULL,
            action_verb VARCHAR(50) NOT NULL,
            instruction TEXT NOT NULL,
            mistake_to_avoid TEXT
        )
        """)
        cur.execute("""
        CREATE TABLE IF NOT EXISTS assessments (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NULL,
            location VARCHAR(100) NOT NULL,
            disaster_type VARCHAR(50) NOT NULL,
            score INT NOT NULL,
            rating VARCHAR(50) NOT NULL,
            category_scores TEXT NOT NULL,
            recommendations TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
        )
        """)
        cur.execute("""
        CREATE TABLE IF NOT EXISTS checklist_items (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NULL,
            item_key VARCHAR(50) NOT NULL,
            item_name VARCHAR(150) NOT NULL,
            category VARCHAR(50) NOT NULL,
            is_packed BOOLEAN DEFAULT FALSE,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """)
        cur.execute("""
        CREATE TABLE IF NOT EXISTS emergency_contacts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            region VARCHAR(50) NOT NULL,
            service_name VARCHAR(100) NOT NULL,
            number VARCHAR(50) NOT NULL,
            badge VARCHAR(30) DEFAULT 'Primary',
            description VARCHAR(200) NOT NULL
        )
        """)
        cur.execute("""
        CREATE TABLE IF NOT EXISTS incident_reports (
            id INT AUTO_INCREMENT PRIMARY KEY,
            ticket_id VARCHAR(50) NOT NULL UNIQUE,
            hazard_type VARCHAR(50) NOT NULL,
            urgency VARCHAR(50) NOT NULL,
            title VARCHAR(150) NOT NULL,
            location VARCHAR(150) NOT NULL,
            coords VARCHAR(100) NULL,
            description TEXT NOT NULL,
            reporter_name VARCHAR(100) DEFAULT 'Citizen',
            contact_phone VARCHAR(50) DEFAULT 'N/A',
            status VARCHAR(50) DEFAULT 'CONFIRMED_DB',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """)

        cur.execute("SELECT COUNT(*) AS c FROM disasters")
        if cur.fetchone()['c'] == 0:
            cur.executemany("""
            INSERT INTO disasters (slug, name, icon, badge_color, summary, youtube_id, golden_rule, causes, warning_signs)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, [
                ('earthquake', 'Earthquake', '🏚️', 'danger',
                 'Sudden tectonic fault rupture producing violent seismic tremors with zero advance notice.',
                 'e7ho6z32yyo',
                 'DROP, COVER, AND HOLD ON: Never run outside while shaking. Take shelter under sturdy furniture, shield your skull, and hold on.',
                 'Tectonic plate collision, subterranean fault line slips, volcanic magma movement.',
                 'Subterranean rumbling, sudden high-frequency tremors, rattling hanging lamps, erratic animal agitation.'),
                ('flood', 'Floods & Flash Floods', '🌊', 'primary',
                 'Rapid water inundation submerging dry ground, roadways, and urban drainage networks.',
                 '5JUsYrjg6xU',
                 'TURN AROUND, DON\'T DROWN: Just 6 inches of moving water knocks down an adult; 12 inches floats cars. Never drive through flooded roads.',
                 'Torrential cloudbursts, monsoon river overflow, upstream dam discharges, storm surge back-flow.',
                 'Rapidly rising muddy river currents, backed-up drainage manholes, violent torrent roar upstream.'),
                ('cyclone', 'Cyclone & Storm Surge', '🌀', 'info',
                 'Destructive tropical vortex storms with gale-force winds exceeding 120 km/h and massive coastal wave inundation.',
                 'LmCnXWN0Dwc',
                 'BEWARE THE EYE: Do not leave shelter when winds calm; reverse eyewall gales strike with maximum fury in minutes.',
                 'Low atmospheric pressure over warm tropical ocean waters creating high-velocity spinning spiral bands.',
                 'Drastic barometric pressure plunge, abnormal coastal storm swells, dense spiraling cloud radar tracks.'),
                ('wildfire', 'Wildfire & Forest Fire', '🔥', 'danger',
                 'Rapidly spreading combustible wildland fire driven by dry brush, heatwaves, and erratic canyon gales.',
                 '5hghT1W33cY',
                 'EVACUATE EARLY: If you smell smoke or see glowing skies, leave immediately before access corridors become gridlocked with zero visibility.',
                 'Extreme droughts, dry lightning strikes, unextinguished campfires, arcing power transmission lines.',
                 'Acrid wood smoke odor, falling ash particulates, horizon orange glow, fleeing wildlife.'),
                ('tsunami', 'Tsunami Coastal Surge', '🌊⚠️', 'danger',
                 'Series of high-velocity catastrophic ocean wave surges generated by undersea megathrust earthquakes.',
                 'x0GX_kc7JZo',
                 'RUN UPHILL IMMEDIATELY: If ground shakes near coast or the ocean abruptly recedes, sprint at least 100ft above sea level without waiting for sirens.',
                 'Undersea thrust earthquakes (M7.5+), submarine volcanic caldera collapse, massive sea-floor sediment slides.',
                 'Violent coastal ground tremor, ocean water abruptly receding exposing seabed and marine life, loud jet-engine roar from ocean.')
            ])

        cur.execute("SELECT COUNT(*) AS c FROM emergency_contacts")
        if cur.fetchone()['c'] == 0:
            cur.executemany("""
            INSERT INTO emergency_contacts (region, service_name, number, badge, description)
            VALUES (%s, %s, %s, %s, %s)
            """, [
                ('National', 'National Emergency Universal Dispatch', '112', 'Universal', 'Single national emergency contact for Police, Fire, and Ambulance across India.'),
                ('National', 'National Disaster Response Force (NDRF)', '1078', 'Disaster', 'Specialized search, rescue, flood/earthquake extraction battalions.'),
                ('National', 'State Emergency Operations Center (SEOC)', '1070', 'State Cell', 'State-level disaster mitigation and control command center.'),
                ('National', 'Police Assistance Hotline', '100', 'Police', 'Immediate law enforcement and public security dispatch.'),
                ('National', 'Fire Brigade & Rescue Service', '101', 'Fire', 'Fire suppression, hazardous material spills, and structural entrapment.'),
                ('National', 'Medical Emergency Ambulance', '108', 'Medical', 'Trauma life support, paramedic dispatch, and hospital transit.')
            ])

        cur.execute("SELECT COUNT(*) AS c FROM incident_reports")
        if cur.fetchone()['c'] == 0:
            cur.executemany("""
            INSERT INTO incident_reports (ticket_id, hazard_type, urgency, title, location, coords, description, reporter_name, contact_phone, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, [
                ('TICK-20261021-001', 'Cyclone', 'Warning', 'Deep Depression Cyclone Alert', 'Bay of Bengal Coast (Odisha & AP)', '19.8135, 85.8312', 'IMD issues severe storm warning for coastal districts. Coastal fishers instructed to return to harbour immediately.', 'IMD Early Warning Desk', '0674-2395555', 'VERIFIED'),
                ('TICK-20261021-002', 'Earthquake', 'Watch', 'Magnitude 4.2 Tremor Advisory', 'Uttarkashi Seismic Corridor', '30.7268, 78.4354', 'Moderate subterranean ground tremor recorded. No structural collapses reported; civil inspection teams deployed.', 'District Disaster Management Authority', '01374-222722', 'MONITORED'),
                ('TICK-20261021-003', 'Flood', 'Warning', 'Brahmaputra Basin Flash Flood Watch', 'Guwahati / Kaziranga Lowlands', '26.1445, 91.7362', 'River levels rising 0.8m above danger mark due to prolonged upstream torrential downpours. Low-lying tracts evacuated.', 'Central Water Commission', '0361-2237054', 'VERIFIED')
            ])

        cur.execute("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'")
        if cur.fetchone()['c'] == 0:
            admin_pass = generate_password_hash('admin123')
            cur.execute("""
            INSERT INTO users (name, email, password_hash, role, city)
            VALUES ('System Administrator', 'admin@resiliencehub.org', %s, 'admin', 'National Disaster Control Center')
            """, (admin_pass,))

        cur.close()
        conn.close()
        print(f"[*] MySQL connected and initialized: {Config.MYSQL_DB}")
        return True
    except Exception as e:
        print(f"[MYSQL INIT FALLBACK] {e}")
        return False

# Auto-initialize databases (MySQL when configured, SQLite fallback always ready)
init_sqlite_db()
init_mysql_db()

# ========================================================
# CONTEXT PROCESSOR & AUTH HELPERS
# ========================================================

@app.context_processor
def inject_global_data():
    """Inject active user session and year across templates."""
    user = None
    if 'user_id' in session:
        user = query_db("SELECT id, name, email, role, city FROM users WHERE id = ?", (session['user_id'],), one=True)
    return {
        'current_user': user,
        'current_year': datetime.datetime.now().year,
        'is_offline_ready': True
    }

def login_required(f):
    """Decorator to protect user account pages."""
    def wrapper(*args, **kwargs):
        if 'user_id' not in session:
            flash('Please log in to access this feature.', 'warning')
            return redirect(url_for('login', next=request.path))
        return f(*args, **kwargs)
    wrapper.__name__ = f.__name__
    return wrapper

def admin_required(f):
    """Decorator to protect administrative controls."""
    def wrapper(*args, **kwargs):
        if 'user_id' not in session:
            flash('Admin authentication required.', 'danger')
            return redirect(url_for('login'))
        user = query_db("SELECT role FROM users WHERE id = ?", (session['user_id'],), one=True)
        if not user or user.get('role') != 'admin':
            flash('Access denied. Administrator privileges required.', 'danger')
            return redirect(url_for('index'))
        return f(*args, **kwargs)
    wrapper.__name__ = f.__name__
    return wrapper

# ========================================================
# PRIMARY PUBLIC ROUTES (SERVING MASTER PORTAL)
# ========================================================

@app.route('/', endpoint='index')
def index():
    """Serve the master single-page disaster preparedness portal."""
    workspace_root = os.path.abspath(os.path.dirname(__file__))
    return send_from_directory(workspace_root, 'index.html')

@app.route('/css/<path:filename>')
def serve_css(filename):
    """Serve workspace CSS files."""
    workspace_css = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'css')
    return send_from_directory(workspace_css, filename)

@app.route('/js/<path:filename>')
def serve_js(filename):
    """Serve workspace JS files."""
    workspace_js = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'js')
    return send_from_directory(workspace_js, filename)

@app.route('/service-worker.js')
def serve_service_worker():
    """Serve PWA service worker from root scope for full offline caching."""
    static_dir = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'static')
    return send_from_directory(static_dir, 'service-worker.js', mimetype='application/javascript')

# ========================================================
# REST API ENDPOINTS (CONNECTED TO DATABASE)
# ========================================================

@app.route('/api/status', methods=['GET'])
def api_status():
    """System health check & active database mode."""
    _, db_type = get_db()
    user = None
    if 'user_id' in session:
        user = query_db("SELECT id, name, email, role, city FROM users WHERE id = ?", (session['user_id'],), one=True)
    return jsonify({
        'status': 'online',
        'database_engine': db_type,
        'hazards_count': 5,
        'user': user
    })

@app.route('/api/hazards', methods=['GET'])
def api_hazards():
    """Retrieve the 5 core hazards and their video demonstrations from database."""
    disasters = query_db("SELECT id, slug, name, icon, badge_color, summary, youtube_id, golden_rule, causes, warning_signs FROM disasters ORDER BY id ASC")
    return jsonify({'status': 'success', 'hazards': disasters})

@app.route('/api/incidents', methods=['GET'])
def api_incidents():
    """Retrieve all active emergency incident reports from database."""
    incidents = query_db("SELECT * FROM incident_reports ORDER BY created_at DESC LIMIT 50")
    return jsonify({'status': 'success', 'incidents': incidents})

@app.route('/api/report-incident', methods=['POST'])
def api_report_incident():
    """Record citizen or sensor emergency incident report to database."""
    data = request.get_json(silent=True) or request.form.to_dict() or {}
    
    title = data.get('title', '').strip() or 'Emergency Hazard Observation'
    hazard_type = data.get('hazard_type', 'General').strip()
    urgency = data.get('urgency', 'Urgent').strip()
    location = data.get('location', '').strip() or 'Local Community'
    coords = data.get('coords', '').strip()
    description = data.get('description', '').strip() or 'No additional description provided.'
    reporter = data.get('reporter_name', '').strip() or (session.get('user_name') or 'Citizen')
    phone = data.get('contact_phone', '').strip() or 'N/A'
    
    ticket_id = f"TICK-{datetime.datetime.now().strftime('%Y%m%d%H%M%S')}"

    query_db("""
    INSERT INTO incident_reports (ticket_id, hazard_type, urgency, title, location, coords, description, reporter_name, contact_phone, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (ticket_id, hazard_type, urgency, title, location, coords, description, reporter, phone, 'CONFIRMED_DB'))

    new_incident = query_db("SELECT * FROM incident_reports WHERE ticket_id = ?", (ticket_id,), one=True)
    return jsonify({
        'status': 'success',
        'ticket_id': ticket_id,
        'message': 'Emergency incident saved to ResilienceHub database successfully.',
        'incident': new_incident
    })

@app.route('/api/checklist', methods=['GET'])
def api_get_checklist():
    """Retrieve packed items for the current user."""
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'status': 'success', 'items': []})
    
    items = query_db("SELECT item_key FROM checklist_items WHERE user_id = ? AND is_packed = 1", (user_id,))
    packed_keys = [item['item_key'] for item in items]
    return jsonify({'status': 'success', 'items': packed_keys})

@app.route('/api/checklist/save', methods=['POST'])
def api_save_checklist():
    """Save 72-Hour Survival Go-Bag checklist state to database."""
    data = request.get_json(silent=True) or {}
    packed_items = data.get('items', [])
    user_id = session.get('user_id')

    if user_id:
        # Clear previous state and save new packed items
        query_db("DELETE FROM checklist_items WHERE user_id = ?", (user_id,))
        for item_key in packed_items:
            query_db("""
            INSERT INTO checklist_items (user_id, item_key, item_name, category, is_packed)
            VALUES (?, ?, ?, 'Survival Kit', 1)
            """, (user_id, item_key, item_key))

    return jsonify({
        'status': 'success',
        'message': 'Go-Bag checklist synced with database.',
        'packed_count': len(packed_items)
    })

@app.route('/api/assessments', methods=['POST', 'GET'])
def api_assessments():
    """Save or retrieve preparedness assessment audit score."""
    if request.method == 'GET':
        user_id = session.get('user_id')
        if not user_id:
            assessments = query_db("SELECT * FROM assessments ORDER BY created_at DESC LIMIT 10")
        else:
            assessments = query_db("SELECT * FROM assessments WHERE user_id = ? ORDER BY created_at DESC", (user_id,))
        return jsonify({'status': 'success', 'assessments': assessments})

    # POST: Save score
    data = request.get_json(silent=True) or request.form.to_dict() or {}
    user_id = session.get('user_id')
    score = int(data.get('score', 0))
    hazard = data.get('hazard', 'Crisis Decision Drill')
    location = data.get('location', 'General Household')
    rating = data.get('rating', 'Completed Drill')
    cat_scores = json.dumps(data.get('category_scores', {}))
    recommendations = json.dumps(data.get('recommendations', []))

    assessment_id = query_db("""
    INSERT INTO assessments (user_id, location, disaster_type, score, rating, category_scores, recommendations)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (user_id, location, hazard, score, rating, cat_scores, recommendations))

    return jsonify({
        'status': 'success',
        'assessment_id': assessment_id,
        'message': 'Audit recorded to database successfully.'
    })

@app.route('/api/emergency-contacts', methods=['GET'])
def api_emergency_contacts():
    """Retrieve official helplines directory from database."""
    contacts = query_db("SELECT * FROM emergency_contacts ORDER BY id ASC")
    return jsonify({'status': 'success', 'contacts': contacts})

# ========================================================
# USER AUTHENTICATION APIS (AJAX / REST)
# ========================================================

@app.route('/api/auth/register', methods=['POST'])
def api_register():
    """AJAX endpoint for user account registration."""
    data = request.get_json(silent=True) or request.form.to_dict() or {}
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    city = data.get('city', 'General Community').strip() or 'General Community'

    if not name or not email or not password:
        return jsonify({'status': 'error', 'message': 'All fields are required.'}), 400

    existing = query_db("SELECT id FROM users WHERE email = ?", (email,), one=True)
    if existing:
        return jsonify({'status': 'error', 'message': 'Email is already registered. Please log in.'}), 409

    pwd_hash = generate_password_hash(password)
    user_id = query_db("INSERT INTO users (name, email, password_hash, city) VALUES (?, ?, ?, ?)",
                       (name, email, pwd_hash, city))

    session['user_id'] = user_id
    session['user_name'] = name
    session['user_role'] = 'user'

    return jsonify({
        'status': 'success',
        'message': f'Welcome, {name}! Account created and signed in.',
        'user': {'id': user_id, 'name': name, 'email': email, 'role': 'user', 'city': city}
    })

@app.route('/api/auth/login', methods=['POST'])
def api_login():
    """AJAX endpoint for user login."""
    data = request.get_json(silent=True) or request.form.to_dict() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    user = query_db("SELECT * FROM users WHERE email = ?", (email,), one=True)
    if user and check_password_hash(user['password_hash'], password):
        session['user_id'] = user['id']
        session['user_name'] = user['name']
        session['user_role'] = user['role']
        return jsonify({
            'status': 'success',
            'message': f'Welcome back, {user["name"]}!',
            'user': {'id': user['id'], 'name': user['name'], 'email': user['email'], 'role': user['role'], 'city': user.get('city', '')}
        })

    return jsonify({'status': 'error', 'message': 'Invalid email or password.'}), 401

@app.route('/api/auth/user', methods=['GET'])
def api_auth_user():
    """Return currently authenticated user details."""
    if 'user_id' in session:
        user = query_db("SELECT id, name, email, role, city FROM users WHERE id = ?", (session['user_id'],), one=True)
        if user:
            return jsonify({'logged_in': True, 'user': user})
    return jsonify({'logged_in': False, 'user': None})

@app.route('/api/auth/logout', methods=['POST', 'GET'])
def api_logout():
    """Clear user session."""
    session.clear()
    return jsonify({'status': 'success', 'message': 'Logged out successfully.'})

# ========================================================
# ADMINISTRATIVE CONSOLE & USER DASHBOARD
# ========================================================

@app.route('/dashboard')
@login_required
def user_dashboard():
    """User Profile: Assessment history, saved preparedness score, and Go-Bag status."""
    user_id = session['user_id']
    user = query_db("SELECT * FROM users WHERE id = ?", (user_id,), one=True)
    if not user:
        session.clear()
        flash('Session expired. Please sign in again.', 'warning')
        return redirect(url_for('login', next='/dashboard'))
    assessments = query_db("SELECT * FROM assessments WHERE user_id = ? ORDER BY created_at DESC", (user_id,))
    checklist_items = query_db("SELECT item_key, item_name FROM checklist_items WHERE user_id = ? AND is_packed = 1", (user_id,))
    return render_template('dashboard.html',
                           user=user,
                           assessments=assessments,
                           checklist_items=checklist_items,
                           packed_count=len(checklist_items))

@app.route('/admin')
@admin_required
def admin_dashboard():
    """Admin Dashboard: Site analytics, assessment statistics, and logged incidents."""
    total_users = query_db("SELECT COUNT(*) as c FROM users", one=True)['c']
    total_assessments = query_db("SELECT COUNT(*) as c FROM assessments", one=True)['c']
    avg_score = query_db("SELECT AVG(score) as avg FROM assessments", one=True)['avg'] or 0
    recent_assessments = query_db("SELECT * FROM assessments ORDER BY created_at DESC LIMIT 15")
    incidents = query_db("SELECT * FROM incident_reports ORDER BY created_at DESC LIMIT 25")
    
    return render_template('admin.html', 
                           total_users=total_users, 
                           total_assessments=total_assessments, 
                           avg_score=round(avg_score, 1),
                           recent_assessments=recent_assessments,
                           incidents=incidents)

# Traditional Page Form Fallbacks
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        email = request.form.get('email', '').strip().lower()
        password = request.form.get('password', '')
        user = query_db("SELECT * FROM users WHERE email = ?", (email,), one=True)
        if user and check_password_hash(user['password_hash'], password):
            session['user_id'] = user['id']
            session['user_name'] = user['name']
            session['user_role'] = user['role']
            flash(f'Welcome back, {user["name"]}!', 'success')
            next_url = request.args.get('next', '')
            if next_url.startswith('/') and not next_url.startswith('//'):
                return redirect(next_url)
            return redirect(url_for('admin_dashboard') if user['role'] == 'admin' else url_for('user_dashboard'))
        flash('Invalid email or password.', 'danger')
    return render_template('login.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        name = request.form.get('name', '').strip()
        email = request.form.get('email', '').strip().lower()
        password = request.form.get('password', '')
        city = request.form.get('city', 'General City').strip()

        if not name or not email or not password:
            flash('All fields are required.', 'danger')
            return render_template('register.html')

        existing = query_db("SELECT id FROM users WHERE email = ?", (email,), one=True)
        if existing:
            flash('Email is already registered. Please log in.', 'warning')
            return redirect(url_for('login'))

        pwd_hash = generate_password_hash(password)
        query_db("INSERT INTO users (name, email, password_hash, city) VALUES (?, ?, ?, ?)",
                 (name, email, pwd_hash, city))

        flash('Registration successful! You can now log in.', 'success')
        return redirect(url_for('login'))
    return render_template('register.html')

@app.route('/logout')
def logout():
    session.clear()
    flash('You have been logged out.', 'info')
    return redirect(url_for('index'))

# Helper Section Redirects for Base Navigation
@app.route('/alerts')
def alerts():
    return redirect('/#hazard-map')

@app.route('/assessment')
def assessment():
    return redirect('/#drills')

@app.route('/checklist')
def checklist():
    return redirect('/#survival-kit')

@app.route('/emergency-contacts')
def emergency_contacts():
    return redirect('/#contacts')

@app.route('/simulation')
def simulation():
    return redirect('/#drills')

@app.route('/disasters')
def disasters_catalog():
    return redirect('/#protocols')

@app.route('/disaster/<slug>')
def disaster_detail(slug):
    return redirect('/#protocols')



if __name__ == '__main__':
    print("=" * 65)
    print("[*] ResilienceHub Disaster Management Platform Starting...")
    print("[*] Local URL: http://127.0.0.1:5000")
    print("[*] Database: Dual-Engine Active (MySQL / SQLite Fallback)")
    print("=" * 65)
    app.run(debug=True, port=5000)
