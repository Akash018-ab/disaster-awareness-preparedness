-- ========================================================
-- ResilienceHub: Awareness & Preparedness Towards Disaster Management
-- Database Schema for MySQL 5.7+ / 8.0+ / MariaDB / SQLite
-- College Mini Project - Final Submission
-- ========================================================

-- Create database if not exists (MySQL)
CREATE DATABASE IF NOT EXISTS disaster_management_db;
USE disaster_management_db;

-- --------------------------------------------------------
-- 1. USERS & ADMINISTRATORS TABLE
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user', -- 'user' or 'admin'
    city VARCHAR(100) DEFAULT 'General Location',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------
-- 2. DISASTERS KNOWLEDGE BASE (5 CORE HAZARDS)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS disasters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(20) NOT NULL,
    badge_color VARCHAR(30) DEFAULT 'danger',
    summary TEXT NOT NULL,
    youtube_id VARCHAR(50) NOT NULL, -- Verified working video embed ID
    golden_rule TEXT NOT NULL,
    causes TEXT NOT NULL,
    warning_signs TEXT NOT NULL
);

-- --------------------------------------------------------
-- 3. BEFORE, DURING, AFTER STANDARD OPERATING PROCEDURES (SOPs)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS disaster_steps (
    id INT AUTO_INCREMENT PRIMARY KEY,
    disaster_slug VARCHAR(50) NOT NULL,
    phase VARCHAR(20) NOT NULL, -- 'before', 'during', 'after'
    step_number INT NOT NULL,
    action_verb VARCHAR(50) NOT NULL,
    instruction TEXT NOT NULL,
    mistake_to_avoid TEXT
);

-- --------------------------------------------------------
-- 4. PREPAREDNESS ASSESSMENTS & AUDIT SCORES
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS assessments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    location VARCHAR(100) NOT NULL,
    disaster_type VARCHAR(50) NOT NULL,
    score INT NOT NULL,
    rating VARCHAR(50) NOT NULL,
    category_scores TEXT NOT NULL, -- JSON string
    recommendations TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- --------------------------------------------------------
-- 5. 72-HOUR SURVIVAL GO-BAG CHECKLIST ITEMS
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS checklist_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    item_key VARCHAR(50) NOT NULL,
    item_name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL,
    is_packed BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- 6. EMERGENCY CONTACTS & HELPLINES
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS emergency_contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    region VARCHAR(50) NOT NULL,
    service_name VARCHAR(100) NOT NULL,
    number VARCHAR(50) NOT NULL,
    badge VARCHAR(30) DEFAULT 'Primary',
    description VARCHAR(200) NOT NULL
);

-- --------------------------------------------------------
-- 7. EMERGENCY INCIDENT REPORTS (CITIZEN & SATELLITE DISPATCH)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS incident_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id VARCHAR(50) NOT NULL UNIQUE,
    hazard_type VARCHAR(50) NOT NULL,
    urgency VARCHAR(50) NOT NULL, -- 'Critical', 'Urgent', 'Advisory'
    title VARCHAR(150) NOT NULL,
    location VARCHAR(150) NOT NULL,
    coords VARCHAR(100) NULL,
    description TEXT NOT NULL,
    reporter_name VARCHAR(100) DEFAULT 'Citizen',
    contact_phone VARCHAR(50) DEFAULT 'N/A',
    status VARCHAR(50) DEFAULT 'STORED_LOCALLY',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================================
-- SEED DATA: 5 CORE HAZARDS WITH VERIFIED VIDEO DEMONSTRATIONS
-- ========================================================

INSERT INTO disasters (slug, name, icon, badge_color, summary, youtube_id, golden_rule, causes, warning_signs) VALUES
('earthquake', 'Earthquake', '🏚️', 'danger',
 'Sudden tectonic fault rupture producing violent seismic tremors with zero advance notice.',
 'e7ho6z32yyo', -- National Geographic / USGS Earthquakes 101 & Drop Cover Hold
 'DROP, COVER, AND HOLD ON: Never run outside while shaking. Take shelter under sturdy furniture, shield your skull, and hold on.',
 'Tectonic plate collision, subterranean fault line slips, volcanic magma movement.',
 'Subterranean rumbling, sudden high-frequency tremors, rattling hanging lamps, erratic animal agitation.'),

('flood', 'Floods & Flash Floods', '🌊', 'primary',
 'Rapid water inundation submerging dry ground, roadways, and urban drainage networks.',
 '5JUsYrjg6xU', -- National Weather Service Flash Flood Turn Around Don't Drown (Compact Video)
 'TURN AROUND, DON''T DROWN: Just 6 inches of moving water knocks down an adult; 12 inches floats cars. Never drive through flooded roads.',
 'Torrential cloudbursts, monsoon river overflow, upstream dam discharges, storm surge back-flow.',
 'Rapidly rising muddy river currents, backed-up drainage manholes, violent torrent roar upstream.'),

('cyclone', 'Cyclone & Storm Surge', '🌀', 'info',
 'Destructive tropical vortex storms with gale-force winds exceeding 120 km/h and massive coastal wave inundation.',
 'LmCnXWN0Dwc', -- FEMA / NOAA Cyclone Preparedness & Gale Wind Shelter
 'BEWARE THE EYE: Do not leave shelter when winds calm; reverse eyewall gales strike with maximum fury in minutes.',
 'Low atmospheric pressure over warm tropical ocean waters creating high-velocity spinning spiral bands.',
 'Drastic barometric pressure plunge, abnormal coastal storm swells, dense spiraling cloud radar tracks.'),

('wildfire', 'Wildfire & Forest Fire', '🔥', 'danger',
 'Rapidly spreading combustible wildland fire driven by dry brush, heatwaves, and erratic canyon gales.',
 '5hghT1W33cY', -- National Geographic / CalFire Wildfire Evacuation Readiness
 'EVACUATE EARLY: If you smell smoke or see glowing skies, leave immediately before access corridors become gridlocked with zero visibility.',
 'Extreme droughts, dry lightning strikes, unextinguished campfires, arcing power transmission lines.',
 'Acrid wood smoke odor, falling ash particulates, horizon orange glow, fleeing wildlife.'),

('tsunami', 'Tsunami Coastal Surge', '🌊⚠️', 'danger',
 'Series of high-velocity catastrophic ocean wave surges generated by undersea megathrust earthquakes.',
 'x0GX_kc7JZo', -- NOAA Ocean Today & NTHMP Tsunami Survival Protocol
 'RUN UPHILL IMMEDIATELY: If ground shakes near coast or the ocean abruptly recedes, sprint at least 100ft above sea level without waiting for sirens.',
 'Undersea thrust earthquakes (M7.5+), submarine volcanic caldera collapse, massive sea-floor sediment slides.',
 'Violent coastal ground tremor, ocean water abruptly receding exposing seabed and marine life, loud jet-engine roar from ocean.');

-- --------------------------------------------------------
-- SEED DATA: STEP-BY-STEP SOPs (BEFORE, DURING, AFTER)
-- --------------------------------------------------------
INSERT INTO disaster_steps (disaster_slug, phase, step_number, action_verb, instruction, mistake_to_avoid) VALUES
('earthquake', 'before', 1, 'ANCHOR', 'Bolt tall bookcases, heavy mirrors, and water heaters to wall studs using L-brackets.', 'Leaving tall heavy furniture unsecured'),
('earthquake', 'before', 2, 'LOCATE', 'Identify sturdy desks or interior shear walls in every room for immediate shelter.', 'Planning to shelter under exterior glass facades'),
('earthquake', 'during', 1, 'DROP', 'Drop down onto your hands and knees so violent shaking cannot knock you over.', 'Trying to stand and run outside while floor is pitching'),
('earthquake', 'during', 2, 'COVER', 'Cover your head and neck beneath a sturdy table or desk away from windows.', 'Standing in doorways which provide no falling debris protection'),
('earthquake', 'during', 3, 'HOLD ON', 'Hold onto your shelter with one hand until ground motion ceases completely.', 'Letting go of shelter as it shifts'),
('earthquake', 'after', 1, 'SNIFF', 'Check for natural gas leaks. If you smell rotten eggs, evacuate immediately. Do not toggle electrical switches.', 'Lighting matches or toggling flashers during gas leak'),
('earthquake', 'after', 2, 'WEAR', 'Put on thick-soled shoes immediately to avoid deep foot lacerations from shattered glass.', 'Walking barefoot through building debris'),

('flood', 'before', 1, 'ELEVATE', 'Move emergency documents, medicines, and appliances to upper levels.', 'Storing essential survival supplies in low basements'),
('flood', 'during', 1, 'EVACUATE', 'Climb to higher ground immediately with your 72-hour Go-Bag.', 'Driving across submerged causeways or dips'),
('flood', 'during', 2, 'NEVER WADE', 'Never walk or swim through floodwater. Submerged open drains and live wires cause fatal drownings.', 'Underestimating 6-inch rushing current power'),
('flood', 'after', 1, 'BOIL WATER', 'Boil all drinking water for at least 3 minutes; municipal lines are contaminated.', 'Drinking municipal tap water without purification'),

('cyclone', 'before', 1, 'SHUTTER', 'Board up windows with plywood and secure loose rooftop corrugated sheets.', 'Taping windows with cross tape (does not stop glass burst)'),
('cyclone', 'during', 1, 'SHELTER', 'Remain in the strongest interior windowless room on lowest floor.', 'Stepping outside during the calm eye of the cyclone'),
('cyclone', 'after', 1, 'STAY CLEAR', 'Stay clear of fallen electric wires and dangling tree limbs.', 'Touching downed utility lines');

-- --------------------------------------------------------
-- SEED DATA: EMERGENCY HELPLINES & CONTACTS
-- --------------------------------------------------------
INSERT INTO emergency_contacts (region, service_name, number, badge, description) VALUES
('National', 'National Emergency Universal Dispatch', '112', 'Universal', 'Single nationwide emergency contact for Police, Fire, and Ambulance (India & Global Standard)'),
('National', 'National Disaster Response Force (NDRF)', '1078', 'Disaster', 'Specialized search, rescue, flood extraction, and collapsed structure battalions'),
('National', 'State Emergency Operations Center (SEOC)', '1070', 'State Cell', 'State-level civil defense command and disaster coordination authority'),
('National', 'Police Assistance Control Room', '100 / 911', 'Police', 'Immediate law enforcement and public security dispatch'),
('National', 'Fire Brigade & Rescue Service', '101 / 999', 'Fire', 'Fire suppression, trapped survivor extraction, and gas leak mitigation'),
('National', 'Medical Emergency Ambulance', '108 / 102', 'Medical', 'Trauma life support, paramedic transit, and emergency hospital triage');

-- --------------------------------------------------------
-- SEED DATA: REAL-TIME INCIDENT ADVISORIES
-- --------------------------------------------------------
INSERT INTO incident_reports (ticket_id, hazard_type, urgency, title, location, coords, description, reporter_name, contact_phone, status) VALUES
('TICK-20261021-001', 'Cyclone', 'Warning', 'Deep Depression Cyclone Alert', 'Bay of Bengal Coast (Odisha & AP)', '19.8135, 85.8312', 'IMD issues severe storm warning for coastal districts. Coastal fishers instructed to return to harbour immediately.', 'IMD Early Warning Desk', '0674-2395555', 'VERIFIED'),
('TICK-20261021-002', 'Earthquake', 'Watch', 'Magnitude 4.2 Tremor Advisory', 'Uttarkashi Seismic Corridor', '30.7268, 78.4354', 'Moderate subterranean ground tremor recorded. No structural collapses reported; civil inspection teams deployed.', 'District Disaster Management Authority', '01374-222722', 'MONITORED'),
('TICK-20261021-003', 'Flood', 'Warning', 'Brahmaputra Basin Flash Flood Watch', 'Guwahati / Kaziranga Lowlands', '26.1445, 91.7362', 'River levels rising 0.8m above danger mark due to prolonged upstream torrential downpours. Low-lying tracts evacuated.', 'Central Water Commission', '0361-2237054', 'VERIFIED');

-- --------------------------------------------------------
-- SEED DATA: DEFAULT SYSTEM ADMINISTRATOR
-- Default Credentials: admin@resiliencehub.org / admin123
-- --------------------------------------------------------
INSERT INTO users (name, email, password_hash, role, city) VALUES
('System Administrator', 'admin@resiliencehub.org', 'scrypt:32768:8:1$k04dM3gH9wN2s4$2f38d3ca340623f99052b61fc4b5a3e1b12b591b7d853e346f905001ff2a5378776ca6c1b3338575a95244be2580749069ec8ce7fdb446bf3605c4873733054f', 'admin', 'National Disaster Control Center');
