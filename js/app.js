/**
 * ResilienceHub - Master Application Controller
 * High-performance, offline-first client architecture.
 * Sourced from NDMA, FEMA, Red Cross, and CDC standards.
 */

// ==========================================
// 1. STATE MANAGEMENT
// ==========================================
// Automatically target http://127.0.0.1:5000 if opened from file:/// or another port (e.g. Live Server)
const API_BASE_URL = (window.location.protocol === "file:" || (window.location.port !== "5000" && window.location.port !== ""))
    ? "http://127.0.0.1:5000"
    : "";

let activeHazardId = "earthquake";
let activePhase = "before";
let drillIndex = 0;
let drillScore = 0;
let drillAnswered = false;

// Audio Siren Synthesizer State
let audioCtx = null;
let sirenOsc = null;
let sirenModulator = null;
let sirenGain = null;
let isSirenPlaying = false;

// Morse Code Strobe State
let strobeInterval = null;
let isStrobing = false;

// Household Roster State
let household = {
    adults: 2,
    children: 1,
    pets: 0
};

// Fatal Mistakes Directory
const FATAL_MISTAKES = {
    earthquake: "Running outside during ground motion! Falling masonry, parapets, and shattering glass kill far more people than interior structural collapse.",
    flood: "Driving a vehicle through flowing water ('Turn Around Don't Drown')! Just 12 inches of water can float and sweep away a 3,000-pound SUV.",
    cyclone: "Venturing outdoors during the calm 'eye of the storm'! The reverse eyewall winds return within minutes with violent maximum fury.",
    wildfire: "Waiting for mandatory door-to-door evacuation orders when smoke is thick! Roads become gridlocked with zero visibility.",
    tsunami: "Walking onto the receded seabed to look at stranded fish! The high-velocity tsunami surge wall arrives within seconds at 500 km/h.",
    industrial: "Sheltering in basements or low swales! Most hazardous industrial gases (ammonia, chlorine) are denser than air and pool underground.",
    chemical: "Sheltering in basements or low swales! Most hazardous industrial gases (ammonia, chlorine) are denser than air and pool underground.",
    landslide: "Attempting to outrun mudflows downhill! Mudflows travel at 30-50 km/h. Always evacuate horizontally/perpendicular to the slope.",
    heatwave: "Drinking caffeinated beverages, alcohol, or delaying cooling during heat stroke! Core body temperatures over 104°F destroy brain cells rapidly."
};

// Official YouTube Video Demonstrations
// All 5 Hazards feature verified, working video demonstrations; Flood features a compact small video player.
const HAZARD_VIDEOS = {
    earthquake: {
        id: "e7ho6z32yyo",
        title: "Earthquakes 101 & Structural Safety",
        agency: "National Geographic & USGS",
        isSmall: false
    },
    flood: {
        id: "5JUsYrjg6xU",
        title: "Flash Flood Quick Safety: Turn Around Don't Drown",
        agency: "National Weather Service / NOAA",
        isSmall: true
    },
    cyclone: {
        id: "LmCnXWN0Dwc",
        title: "When the Clouds Form: Gale Wind & Storm Shelter",
        agency: "FEMA & NOAA",
        isSmall: false
    },
    wildfire: {
        id: "5hghT1W33cY",
        title: "Wildfires 101 & Evacuation Readiness",
        agency: "National Geographic & CalFire",
        isSmall: false
    },
    tsunami: {
        id: "x0GX_kc7JZo",
        title: "Tsunamis: Be Prepared and Stay Safe!",
        agency: "NOAA Ocean Today & NTHMP",
        isSmall: false
    }
};

// ==========================================
// 2. INITIALIZATION
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    // Ensure alias for chemical / industrial in data
    if (typeof DISASTERS_DATA !== "undefined") {
        if (!DISASTERS_DATA.chemical && DISASTERS_DATA.industrial) {
            DISASTERS_DATA.chemical = DISASTERS_DATA.industrial;
        }
    }

    initClock();
    initAuthSession();
    initGoBagKit();
    initDrillModule();
    initTacticalMap();
    initIncidentFeed();
    initHelplines();
    renderHazardDisplay(activeHazardId);
    registerOfflineServiceWorker();
});

function registerOfflineServiceWorker() {
    if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
        navigator.serviceWorker.register("/service-worker.js").catch(() => {});
    }
}

// Mobile Navigation Drawer Controls
function toggleMobileNav() {
    const links = document.getElementById("navLinks");
    const toggle = document.getElementById("navMobileToggle");
    if (!links) return;
    const isOpen = links.classList.toggle("open");
    if (toggle) {
        toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
        toggle.textContent = isOpen ? "✕" : "☰";
    }
}

function closeMobileNav() {
    const links = document.getElementById("navLinks");
    const toggle = document.getElementById("navMobileToggle");
    if (links) links.classList.remove("open");
    if (toggle) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "☰";
    }
}

// Real-Time UTC Clock
function initClock() {
    const clockEl = document.getElementById("clockUtc");
    if (!clockEl) return;
    function update() {
        const now = new Date();
        clockEl.textContent = now.toTimeString().split(" ")[0] + " LOCAL";
    }
    update();
    setInterval(update, 1000);
}

// Battery Saver OLED Mode Toggle
function toggleBatteryMode() {
    document.body.classList.toggle("battery-saver");
    const isBattery = document.body.classList.contains("battery-saver");
    const btn = document.getElementById("batterySaveBtn");
    if (btn) {
        btn.style.borderColor = isBattery ? "var(--accent-emerald)" : "var(--border-color)";
    }
}

// ==========================================
// 3. HAZARDS & 3-PHASE SOP VIEWER
// ==========================================
function switchHazard(slug, btn) {
    if (slug === "chemical" && !DISASTERS_DATA["chemical"] && DISASTERS_DATA["industrial"]) {
        slug = "industrial";
    }
    activeHazardId = slug;

    // Update active button state
    const pills = document.querySelectorAll(".hazard-pill");
    pills.forEach(p => p.classList.remove("active"));
    if (btn) {
        btn.classList.add("active");
    }

    renderHazardDisplay(slug);
}

function jumpToHazard(slug) {
    const btn = document.querySelector(`.hazard-pill[onclick*="'${slug}'"]`);
    switchHazard(slug, btn);
    const target = document.getElementById("protocols");
    if (target) {
        target.scrollIntoView({ behavior: "smooth" });
    }
}

function renderHazardDisplay(hazardId) {
    const data = (typeof DISASTERS_DATA !== "undefined" && DISASTERS_DATA[hazardId]) 
        ? DISASTERS_DATA[hazardId] 
        : null;

    if (!data) return;

    // Update Header Brand & Icon
    const iconEl = document.getElementById("viewerIcon");
    const titleEl = document.getElementById("viewerTitle");
    const subEl = document.getElementById("viewerSubtitle");
    if (iconEl) iconEl.textContent = data.icon || "⚠️";
    if (titleEl) titleEl.textContent = (data.name || "Hazard") + " Readiness & Survival";
    if (subEl) subEl.textContent = data.subtitle || "";

    // Update Golden Rule
    const grHeading = document.getElementById("goldenRuleHeading");
    const grDesc = document.getElementById("goldenRuleDesc");
    if (grHeading && data.goldenRule) grHeading.textContent = data.goldenRule.title || "Universal Golden Rule";
    if (grDesc && data.goldenRule) grDesc.textContent = data.goldenRule.text || "";

    // Video Handling (No video for Earthquake & Wildfire; Small video for Flood)
    const videoContainer = document.getElementById("viewerVideoContainer");
    const videoIframe = document.getElementById("hazardVideoIframe");
    const protocolBodyGrid = document.getElementById("protocolBodyGrid");
    const videoHeading = document.getElementById("viewerVideoHeading");
    const videoCaption = document.getElementById("viewerVideoCaption");

    const videoConfig = HAZARD_VIDEOS[hazardId];

    if (!videoConfig || !videoConfig.id) {
        // Earthquake & Wildfire: NO VIDEO (Hide box & expand SOPs)
        if (videoContainer) videoContainer.classList.add("hidden");
        if (protocolBodyGrid) {
            protocolBodyGrid.classList.remove("small-video");
            protocolBodyGrid.classList.add("no-video");
        }
        if (videoIframe) videoIframe.src = "";
    } else {
        // Video active: Update iframe and direct YouTube link
        if (videoContainer) videoContainer.classList.remove("hidden");
        if (videoIframe) {
            videoIframe.src = `https://www.youtube-nocookie.com/embed/${videoConfig.id}?rel=0`;
        }
        const directYtBtn = document.getElementById("viewerDirectYtBtn");
        if (directYtBtn) {
            directYtBtn.href = `https://www.youtube.com/watch?v=${videoConfig.id}`;
        }

        if (videoConfig.isSmall) {
            // Flood: SMALL COMPACT VIDEO
            if (videoContainer) videoContainer.classList.add("small-video-box");
            if (protocolBodyGrid) {
                protocolBodyGrid.classList.remove("no-video");
                protocolBodyGrid.classList.add("small-video");
            }
            if (videoHeading) videoHeading.textContent = "Quick 30s Safety Briefing (Mini Video):";
            if (videoCaption) videoCaption.textContent = "Compact National Weather Service briefing: Turn Around Don't Drown.";
        } else {
            // Cyclone & Tsunami: STANDARD VIDEO
            if (videoContainer) videoContainer.classList.remove("small-video-box");
            if (protocolBodyGrid) {
                protocolBodyGrid.classList.remove("no-video", "small-video");
            }
            if (videoHeading) videoHeading.textContent = "Official Safety Drill Demonstration:";
            if (videoCaption) videoCaption.textContent = "Demonstration courtesy of verified national civil defense agencies.";
        }
    }

    // Update Fatal Mistake
    const fatalEl = document.getElementById("fatalMistakeText");
    if (fatalEl) {
        fatalEl.textContent = FATAL_MISTAKES[hazardId] || "Failing to prepare supplies and waiting until municipal infrastructure collapses.";
    }

    // Render current active phase cards
    renderPhaseCards(data, activePhase);
}

function switchPhase(phase, btn) {
    activePhase = phase;
    const tabs = document.querySelectorAll(".phase-tab");
    tabs.forEach(t => t.classList.remove("active"));
    if (btn) btn.classList.add("active");

    const data = (typeof DISASTERS_DATA !== "undefined" && DISASTERS_DATA[activeHazardId]) 
        ? DISASTERS_DATA[activeHazardId] 
        : null;

    if (data) renderPhaseCards(data, phase);
}

function renderPhaseCards(data, phase) {
    const listEl = document.getElementById("phaseCards");
    if (!listEl) return;

    const steps = (data.phases && data.phases[phase]) ? data.phases[phase] : [];
    if (steps.length === 0) {
        listEl.innerHTML = `<p style="color: var(--text-muted); font-size: 13px;">No protocol recorded for this phase.</p>`;
        return;
    }

    listEl.innerHTML = steps.map((s, idx) => `
        <div class="phase-card">
            <div class="phase-card-header">
                <span class="phase-card-title">${idx + 1}. ${escapeHTML(s.title)}</span>
                <span class="phase-card-badge">${escapeHTML(s.badge || "SOP")}</span>
            </div>
            <p class="phase-card-desc">${escapeHTML(s.desc)}</p>
        </div>
    `).join("");
}

// Web Speech API Protocol Voice Brief
function setVoiceBriefButtonState(speaking) {
    const btn = document.getElementById("voiceBriefBtn");
    if (!btn) return;
    btn.classList.toggle("speaking", speaking);
    btn.innerHTML = speaking
        ? "⏹️ <span>Stop Voice</span>"
        : "🔊 <span>Voice Brief</span>";
}

function speakProtocol() {
    if (!("speechSynthesis" in window)) {
        alert("Text-to-speech is not supported by your browser.");
        return;
    }

    if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        setVoiceBriefButtonState(false);
        return;
    }

    const data = typeof DISASTERS_DATA !== "undefined" ? DISASTERS_DATA[activeHazardId] : null;
    if (!data) return;

    const summary = data.voiceSummary || `${data.goldenRule.title}. ${data.goldenRule.text}`;
    const utterance = new SpeechSynthesisUtterance(summary);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => setVoiceBriefButtonState(false);
    utterance.onerror = () => setVoiceBriefButtonState(false);
    setVoiceBriefButtonState(true);
    window.speechSynthesis.speak(utterance);
}

// ==========================================
// 4. 72-HOUR "GO-BAG" SURVIVAL KIT
// ==========================================
const packedKitIds = new Set(JSON.parse(localStorage.getItem("resilience_packed_kit") || "[]"));

function initGoBagKit() {
    updateHouseholdWaterMath();
    renderKitChecklist();
}

function changeRoster(type, delta) {
    if (household[type] !== undefined) {
        household[type] = Math.max(0, household[type] + delta);
        if (type === "adults" && household.adults < 1) household.adults = 1; // At least 1 adult
        
        const el = document.getElementById("roster" + capitalize(type));
        if (el) el.textContent = household[type];

        updateHouseholdWaterMath();
        renderKitChecklist();
    }
}

function updateHouseholdWaterMath() {
    // 1 Gallon (3.8L) per human per day for 3 days minimum + 0.5 gallon per pet per day
    const totalHumans = household.adults + household.children;
    const humanGallons = totalHumans * 3;
    const petGallons = household.pets * 1.5;
    const totalGallons = Math.ceil(humanGallons + petGallons);
    const totalLiters = Math.round(totalGallons * 3.785);

    const waterText = document.getElementById("waterAmountText");
    if (waterText) {
        waterText.textContent = `${totalGallons} Gallons (${totalLiters} Liters)`;
    }
}

function renderKitChecklist() {
    const listEl = document.getElementById("kitItems");
    if (!listEl) return;

    const items = (typeof SURVIVAL_KIT_ITEMS !== "undefined") ? SURVIVAL_KIT_ITEMS : [
        { id: "item_water", name: "Potable Drinking Water (1 gallon/person/day for 3 days)", priority: "Critical", defaultQty: "Scale by roster" },
        { id: "item_food", name: "High-Calorie Non-Perishable Food Bars & Canned Goods", priority: "Critical", defaultQty: "72-Hour Supply" },
        { id: "item_first_aid", name: "Trauma First Aid Kit (Bandages, Tourniquet, Antiseptic)", priority: "Critical", defaultQty: "1 Kit" },
        { id: "item_radio", name: "Hand-Crank or Battery-Powered Weather Radio", priority: "Critical", defaultQty: "1 Unit" },
        { id: "item_flashlight", name: "Tactical LED Flashlight + Extra Batteries", priority: "Critical", defaultQty: "2 Units" },
        { id: "item_powerbank", name: "20,000mAh Heavy Duty Power Bank + Cables", priority: "High", defaultQty: "1-2 Units" },
        { id: "item_whistle", name: "120dB Pealess Rescue Whistle (Signals Rescuers)", priority: "Critical", defaultQty: "1 per person" },
        { id: "item_meds", name: "7-Day Supply of Critical Prescription Medications", priority: "Critical", defaultQty: "7 Days" },
        { id: "item_multitool", name: "Rugged Stainless Steel Multi-Tool with Pliers", priority: "High", defaultQty: "1 Tool" },
        { id: "item_blankets", name: "Mylar Thermal Emergency Space Blankets", priority: "High", defaultQty: "1 per person" },
        { id: "item_docs", name: "Waterproof Pouch with Copies of Passports, IDs & Deeds", priority: "Critical", defaultQty: "1 Pouch" },
        { id: "item_cash", name: "Emergency Cash in Small Bills (ATMs go offline)", priority: "Critical", defaultQty: "Small bills" }
    ];

    listEl.innerHTML = items.map(item => {
        const isPacked = packedKitIds.has(item.id);
        return `
            <div class="kit-item-row ${isPacked ? 'completed' : ''}" onclick="toggleKitItem('${item.id}')">
                <div class="item-checkbox">
                    ${isPacked ? '✓' : ''}
                </div>
                <div class="item-info">
                    <div class="item-name">${escapeHTML(item.name)}</div>
                    <div class="item-meta">
                        <span class="item-priority-badge priority-${item.priority}">${item.priority}</span>
                        <span class="item-qty">${escapeHTML(item.defaultQty || '')}</span>
                    </div>
                </div>
            </div>
        `;
    }).join("");

    // Update Metrics
    const totalCount = items.length;
    const packedCount = Array.from(packedKitIds).filter(id => items.some(i => i.id === id)).length;
    const pct = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

    const countEl = document.getElementById("kitCountText");
    const percentEl = document.getElementById("kitPercent");
    const fillEl = document.getElementById("kitFill");
    const statusEl = document.getElementById("kitStatus");

    if (countEl) countEl.textContent = `${packedCount} of ${totalCount} packed`;
    if (percentEl) percentEl.textContent = `${pct}%`;
    if (fillEl) fillEl.style.width = `${pct}%`;

    if (statusEl) {
        if (pct === 100) {
            statusEl.textContent = "🛡️ Excellent: Household is Fully Prepared!";
            statusEl.style.color = "var(--accent-emerald)";
        } else if (pct >= 50) {
            statusEl.textContent = "⚡ Moderate Readiness: Essential gear present.";
            statusEl.style.color = "var(--accent-amber)";
        } else {
            statusEl.textContent = "⚠️ Incomplete: Household vulnerable during first 72h.";
            statusEl.style.color = "var(--accent-red)";
        }
    }
}

function toggleKitItem(id) {
    if (packedKitIds.has(id)) {
        packedKitIds.delete(id);
    } else {
        packedKitIds.add(id);
    }
    localStorage.setItem("resilience_packed_kit", JSON.stringify(Array.from(packedKitIds)));
    renderKitChecklist();
    syncChecklistToDatabase();
}

// ==========================================
// 5. TACTICAL MAP & INCIDENT FEED
// ==========================================
let leafletMap = null;
const mapMarkerRegistry = new Map();
const incidentRecordRegistry = new Map();

function getCoordKey(lat, lng) {
    return `${Number(lat).toFixed(4)},${Number(lng).toFixed(4)}`;
}

function initTacticalMap() {
    const mapContainer = document.getElementById("disasterMap");
    if (!mapContainer) return;

    // Check if Leaflet is available via window.L
    if (typeof L !== "undefined") {
        try {
            leafletMap = L.map("disasterMap", {
                zoomControl: true,
                attributionControl: false
            }).setView([20.5937, 78.9629], 4); // Centered on India / Indian Ocean

            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                maxZoom: 18
            }).addTo(leafletMap);

            // Add Hazard Markers
            const incidents = (typeof MAP_HAZARDS !== "undefined") ? MAP_HAZARDS : [];
            incidents.forEach(inc => {
                const color = inc.severity === "Warning" ? "#ef4444" : (inc.severity === "Watch" ? "#f59e0b" : "#10b981");
                const circle = L.circleMarker([inc.lat, inc.lng], {
                    radius: 8,
                    fillColor: color,
                    color: "#ffffff",
                    weight: 2,
                    opacity: 1,
                    fillOpacity: 0.85
                }).addTo(leafletMap);

                circle.bindPopup(`
                    <div style="font-family: sans-serif; font-size: 12px; color: #1e293b;">
                        <strong style="color: ${color}; font-size: 13px;">${escapeHTML(inc.title)}</strong><br>
                        <b>Location:</b> ${escapeHTML(inc.location)}<br>
                        <b>Intensity:</b> ${escapeHTML(inc.magnitude)}<br>
                        <b>Status:</b> ${escapeHTML(inc.status)}<br>
                        <p style="margin-top: 4px; font-size: 11px;">${escapeHTML(inc.advisory)}</p>
                    </div>
                `);
                mapMarkerRegistry.set(getCoordKey(inc.lat, inc.lng), circle);
            });
            return;
        } catch (e) {
            console.warn("Leaflet tile init failed, reverting to offline vector canvas:", e);
        }
    }

    // Offline Canvas Radar Fallback
    renderOfflineRadarCanvas(mapContainer);
}

function renderOfflineRadarCanvas(container) {
    container.innerHTML = `
        <div style="position: relative; width: 100%; height: 100%; min-height: 420px; background: #070d1a; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden;">
            <svg viewBox="0 0 500 300" style="width: 100%; height: 100%; max-height: 420px;">
                <!-- Radar Cones -->
                <circle cx="250" cy="150" r="130" fill="none" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 4" />
                <circle cx="250" cy="150" r="90" fill="none" stroke="#1e293b" stroke-width="1.5" />
                <circle cx="250" cy="150" r="45" fill="none" stroke="#2563eb" stroke-width="1.5" />
                <line x1="250" y1="20" x2="250" y2="280" stroke="#1e293b" stroke-width="1" />
                <line x1="120" y1="150" x2="380" y2="150" stroke="#1e293b" stroke-width="1" />
                
                <!-- Continental Outlines (Abstract Vector) -->
                <path d="M180,90 Q220,80 260,110 T310,130 T340,180" fill="none" stroke="#334155" stroke-width="2" />
                <path d="M220,130 Q240,160 250,210 T260,250" fill="none" stroke="#334155" stroke-width="2" />

                <!-- Pulsing Hazard Beacons -->
                <circle cx="280" cy="130" r="8" fill="#ef4444" opacity="0.9">
                    <animate attributeName="r" values="6;16;6" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.9;0.2;0.9" dur="2s" repeatCount="indefinite" />
                </circle>
                <circle cx="280" cy="130" r="4" fill="#ffffff" />
                
                <circle cx="210" cy="160" r="7" fill="#f59e0b" opacity="0.9">
                    <animate attributeName="r" values="5;14;5" dur="2.4s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.9;0.2;0.9" dur="2.4s" repeatCount="indefinite" />
                </circle>
                <circle cx="210" cy="160" r="3.5" fill="#ffffff" />
            </svg>
            <div style="position: absolute; top: 14px; left: 16px; font-size: 11px; font-weight: 800; color: #10b981; background: rgba(0,0,0,0.6); padding: 4px 8px; border-radius: 4px;">
                ● OFFLINE VECTOR TACTICAL RADAR ACTIVE
            </div>
        </div>
    `;
}

function initIncidentFeed() {
    const feedList = document.getElementById("feedList");
    if (!feedList) return;

    // Attempt to fetch live incident tickets from Flask / SQLite / MySQL database
    fetch(API_BASE_URL + "/api/incidents")
        .then(res => {
            if (!res.ok) throw new Error("HTTP error " + res.status);
            return res.json();
        })
        .then(data => {
            if (data && data.status === "success" && Array.isArray(data.incidents) && data.incidents.length > 0) {
                renderDatabaseIncidents(data.incidents);
            } else {
                renderFallbackIncidents();
            }
        })
        .catch(err => {
            // Graceful fallback to static MAP_HAZARDS if running without backend server
            renderFallbackIncidents();
        });
}

function renderDatabaseIncidents(dbIncidents) {
    const feedList = document.getElementById("feedList");
    if (!feedList) return;

    feedList.innerHTML = dbIncidents.map((inc, idx) => {
        const regKey = inc.ticket_id || `db_${idx}`;
        incidentRecordRegistry.set(regKey, inc);

        const severity = inc.urgency || "Advisory";
        const badgeColor = (severity === "Critical" || severity === "Warning")
            ? "text-red"
            : (severity === "Urgent" || severity === "Watch" ? "text-amber" : "text-emerald");

        let lat = null, lng = null;
        if (inc.coords && inc.coords.includes(",")) {
            const parts = inc.coords.split(",");
            lat = parseFloat(parts[0].trim());
            lng = parseFloat(parts[1].trim());
            if (!isNaN(lat) && !isNaN(lng) && leafletMap) {
                addIncidentMarkerToMap(inc, lat, lng, severity);
            }
        }

        return `
            <div class="feed-card" onclick="selectIncidentCard('${escapeHTML(regKey)}')">
                <div class="feed-title">${escapeHTML(inc.title)}</div>
                <div class="feed-loc">📍 ${escapeHTML(inc.location)}</div>
                <div class="feed-meta">
                    <span class="${badgeColor}">● ${escapeHTML(severity)}</span>
                    <span style="color: var(--text-dim); font-family: monospace; font-size: 10px;">${escapeHTML(inc.ticket_id || 'DB')}</span>
                </div>
            </div>
        `;
    }).join("");
}

function renderFallbackIncidents() {
    const feedList = document.getElementById("feedList");
    if (!feedList) return;

    const localIncidents = JSON.parse(localStorage.getItem("resilience_local_incidents") || "[]");
    const staticIncidents = (typeof MAP_HAZARDS !== "undefined") ? MAP_HAZARDS : [];
    const combined = [...localIncidents, ...staticIncidents];

    if (combined.length === 0) {
        feedList.innerHTML = `<p style="color: var(--text-muted); font-size: 12px;">No active alerts recorded.</p>`;
        return;
    }

    feedList.innerHTML = combined.map((inc, idx) => {
        const regKey = inc.ticket_id || inc.id || `offline_${idx}`;
        incidentRecordRegistry.set(regKey, inc);
        const severity = inc.urgency || inc.severity || "Advisory";
        const badgeColor = (severity === "Critical" || severity === "Warning")
            ? "text-red"
            : (severity === "Urgent" || severity === "Watch" ? "text-amber" : "text-emerald");

        if (inc.coords && inc.coords.includes(",") && leafletMap) {
            const parts = inc.coords.split(",");
            const lat = parseFloat(parts[0].trim());
            const lng = parseFloat(parts[1].trim());
            if (!isNaN(lat) && !isNaN(lng)) {
                addIncidentMarkerToMap(inc, lat, lng, severity);
            }
        }

        return `
            <div class="feed-card" onclick="selectIncidentCard('${escapeHTML(regKey)}')">
                <div class="feed-title">${escapeHTML(inc.title)}</div>
                <div class="feed-loc">📍 ${escapeHTML(inc.location)}</div>
                <div class="feed-meta">
                    <span class="${badgeColor}">● ${escapeHTML(severity)}</span>
                    <span style="color: var(--text-dim);">${escapeHTML(inc.ticket_id || inc.time || 'Offline')}</span>
                </div>
            </div>
        `;
    }).join("");
}

function selectIncidentCard(regKey) {
    const inc = incidentRecordRegistry.get(regKey);
    if (!inc) return;

    let lat = typeof inc.lat === "number" ? inc.lat : null;
    let lng = typeof inc.lng === "number" ? inc.lng : null;
    if ((lat === null || lng === null) && inc.coords && inc.coords.includes(",")) {
        const parts = inc.coords.split(",");
        const pLat = parseFloat(parts[0].trim());
        const pLng = parseFloat(parts[1].trim());
        if (!isNaN(pLat) && !isNaN(pLng)) {
            lat = pLat;
            lng = pLng;
        }
    }

    if (lat !== null && lng !== null && leafletMap) {
        focusIncidentMap(lat, lng);
    } else {
        openIncidentDetailModal(inc);
    }
}

function focusIncidentMap(lat, lng) {
    if (leafletMap && typeof leafletMap.flyTo === "function") {
        leafletMap.flyTo([lat, lng], 6, { duration: 1.0 });
        const marker = mapMarkerRegistry.get(getCoordKey(lat, lng));
        if (marker && typeof marker.openPopup === "function") {
            setTimeout(() => marker.openPopup(), 350);
        }
    }
}

function openIncidentDetailModal(inc) {
    const modal = document.getElementById("incidentDetailModal");
    const titleEl = document.getElementById("incDetailModalTitle");
    const bodyEl = document.getElementById("incDetailModalBody");
    if (!modal || !bodyEl) return;

    if (titleEl) {
        titleEl.textContent = `🚨 ${inc.title || "Incident Briefing"}`;
    }
    const urgency = inc.urgency || inc.severity || "Advisory";
    const desc = inc.description || inc.advisory || "No additional situation details available.";
    bodyEl.innerHTML = `
        <div class="modal-row">
            <div>
                <strong>Location</strong>
                <p>📍 ${escapeHTML(inc.location || "Unspecified")}</p>
            </div>
            <span class="feed-badge">${escapeHTML(urgency)}</span>
        </div>
        <div class="modal-row">
            <div>
                <strong>Hazard Category & Ticket</strong>
                <p>${escapeHTML(inc.hazard_type || inc.type || "General")} • ${escapeHTML(inc.ticket_id || inc.id || "LOCAL")}</p>
            </div>
        </div>
        <div class="modal-row">
            <div>
                <strong>Situation Briefing</strong>
                <p style="margin-top: 4px; color: var(--text-white); line-height: 1.5;">${escapeHTML(desc)}</p>
            </div>
        </div>
        ${inc.reporter_name ? `<div class="modal-row"><div><strong>Reported By</strong><p>${escapeHTML(inc.reporter_name)} (${escapeHTML(inc.contact_phone || "N/A")})</p></div></div>` : ""}
        <button onclick="closeIncidentDetailModalDirect()" class="btn btn-blue btn-block">Close Briefing</button>
    `;
    modal.classList.remove("hidden");
}

function closeIncidentDetailModal(e) {
    if (e.target.id === "incidentDetailModal") {
        closeIncidentDetailModalDirect();
    }
}

function closeIncidentDetailModalDirect() {
    const modal = document.getElementById("incidentDetailModal");
    if (modal) modal.classList.add("hidden");
}

// ==========================================
// 6. CRISIS DECISION DRILL SIMULATOR
// ==========================================
function initDrillModule() {
    drillIndex = 0;
    drillScore = 0;
    drillAnswered = false;
    renderDrillScenario();
}

function renderDrillScenario() {
    const scenarios = (typeof DRILL_SCENARIOS !== "undefined") ? DRILL_SCENARIOS : [];
    if (scenarios.length === 0) return;

    const scenario = scenarios[drillIndex];
    drillAnswered = false;

    const stepEl = document.getElementById("drillStepText");
    const scoreEl = document.getElementById("drillScoreText");
    const qEl = document.getElementById("drillQuestionText");
    const optionsEl = document.getElementById("drillOptionsList");
    const feedbackBox = document.getElementById("drillFeedbackBox");
    const nextBtn = document.getElementById("drillNextBtn");

    if (stepEl) stepEl.textContent = `Scenario ${drillIndex + 1} of ${scenarios.length}`;
    if (scoreEl) scoreEl.textContent = drillScore;
    if (qEl) qEl.textContent = scenario.question;
    if (feedbackBox) {
        feedbackBox.classList.add("hidden");
        feedbackBox.innerHTML = "";
    }
    if (nextBtn) {
        nextBtn.disabled = true;
        nextBtn.textContent = (drillIndex + 1 === scenarios.length) ? "Finish Drill 🏁" : "Next Scenario →";
    }

    if (optionsEl) {
        optionsEl.innerHTML = scenario.options.map((opt, idx) => `
            <button class="drill-option-btn" id="drillOptBtn_${idx}" onclick="selectDrillOption(${idx})">
                <strong style="color: var(--accent-blue);">${String.fromCharCode(65 + idx)}.</strong>
                <span>${escapeHTML(opt)}</span>
            </button>
        `).join("");
    }
}

function selectDrillOption(chosenIdx) {
    if (drillAnswered) return;
    drillAnswered = true;

    const scenarios = (typeof DRILL_SCENARIOS !== "undefined") ? DRILL_SCENARIOS : [];
    const scenario = scenarios[drillIndex];
    const isCorrect = chosenIdx === scenario.correctIndex;

    if (isCorrect) drillScore += 25;

    const scoreEl = document.getElementById("drillScoreText");
    if (scoreEl) scoreEl.textContent = drillScore;

    // Highlight choices
    const buttons = document.querySelectorAll(".drill-option-btn");
    buttons.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === scenario.correctIndex) {
            btn.classList.add("correct");
        } else if (idx === chosenIdx) {
            btn.classList.add("wrong");
        }
    });

    // Reveal Feedback
    const feedbackBox = document.getElementById("drillFeedbackBox");
    if (feedbackBox) {
        feedbackBox.classList.remove("hidden");
        feedbackBox.style.borderColor = isCorrect ? "var(--accent-emerald)" : "var(--accent-red)";
        feedbackBox.innerHTML = `
            <div style="font-weight: 800; font-size: 13px; color: ${isCorrect ? 'var(--accent-emerald)' : 'var(--accent-red)'}; margin-bottom: 4px;">
                ${isCorrect ? '✓ CORRECT TACTICAL DECISION' : '✕ HIGH-RISK DECISION DETECTED'}
            </div>
            <p>${escapeHTML(scenario.explanation)}</p>
        `;
    }

    const nextBtn = document.getElementById("drillNextBtn");
    if (nextBtn) nextBtn.disabled = false;
}

function nextDrill() {
    const scenarios = (typeof DRILL_SCENARIOS !== "undefined") ? DRILL_SCENARIOS : [];
    drillIndex++;
    if (drillIndex < scenarios.length) {
        renderDrillScenario();
    } else {
        showDrillCompletion(scenarios.length);
    }
}

function showDrillCompletion(total) {
    const qEl = document.getElementById("drillQuestionText");
    const optionsEl = document.getElementById("drillOptionsList");
    const feedbackBox = document.getElementById("drillFeedbackBox");
    const nextBtn = document.getElementById("drillNextBtn");

    if (qEl) qEl.textContent = `🎯 Drill Assessment Complete!`;
    if (optionsEl) optionsEl.innerHTML = "";
    if (nextBtn) nextBtn.classList.add("hidden");

    const maxScore = total * 25;
    const pct = Math.round((drillScore / maxScore) * 100);

    if (feedbackBox) {
        feedbackBox.classList.remove("hidden");
        feedbackBox.style.borderColor = "var(--accent-emerald)";
        feedbackBox.innerHTML = `
            <div style="font-size: 15px; font-weight: 900; color: var(--text-white); margin-bottom: 8px;">
                Preparedness Score: ${drillScore} / ${maxScore} pts (${pct}%)
            </div>
            <p style="font-size: 13px; color: var(--text-muted); line-height: 1.5;">
                ${pct >= 75 ? '🌟 Outstanding crisis instincts! Your immediate actions align with FEMA/NDMA survival protocols.' : '⚠️ Review the hazard protocols above to fortify your reaction time during rapid-onset catastrophes.'}
            </p>
            <div id="drillDbSyncStatus" style="margin-top: 10px; font-size: 11px; color: var(--accent-blue); font-weight: 700;">
                ⏳ Syncing audit score with ResilienceHub database...
            </div>
        `;
    }

    saveDrillAssessmentToDB(drillScore, maxScore, pct);
}

function restartDrill() {
    const nextBtn = document.getElementById("drillNextBtn");
    if (nextBtn) nextBtn.classList.remove("hidden");
    initDrillModule();
}

// ==========================================
// 7. EMERGENCY SOS TOOLS & SATELLITE GPS
// ==========================================

// 7.1 Acoustic Web Audio Siren
function toggleSiren() {
    if (isSirenPlaying) {
        stopSiren();
    } else {
        startSiren();
    }
}

function startSiren() {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!audioCtx) audioCtx = new AudioContext();

        if (audioCtx.state === "suspended") {
            audioCtx.resume();
        }

        sirenOsc = audioCtx.createOscillator();
        sirenModulator = audioCtx.createOscillator();
        const modGain = audioCtx.createGain();
        sirenGain = audioCtx.createGain();

        // High-low sweep frequency (550Hz to 1100Hz)
        sirenOsc.type = "sawtooth";
        sirenOsc.frequency.setValueAtTime(800, audioCtx.currentTime);

        sirenModulator.type = "triangle";
        sirenModulator.frequency.setValueAtTime(0.7, audioCtx.currentTime); // 0.7 Hz sweep cycle

        modGain.gain.setValueAtTime(300, audioCtx.currentTime);

        sirenModulator.connect(modGain);
        modGain.connect(sirenOsc.frequency);

        sirenGain.gain.setValueAtTime(0.8, audioCtx.currentTime);
        sirenOsc.connect(sirenGain);
        sirenGain.connect(audioCtx.destination);

        sirenOsc.start();
        sirenModulator.start();
        isSirenPlaying = true;

        updateSirenButtonUI(true);
    } catch (e) {
        console.error("Web Audio siren error:", e);
        alert("Audio playback was blocked or is unsupported by your browser.");
    }
}

function stopSiren() {
    if (sirenOsc) {
        try {
            sirenOsc.stop();
            sirenModulator.stop();
            sirenOsc.disconnect();
            sirenModulator.disconnect();
        } catch (e) {}
    }
    isSirenPlaying = false;
    updateSirenButtonUI(false);
}

function updateSirenButtonUI(playing) {
    const heroBtn = document.getElementById("heroSirenBtn");
    const quickBtn = document.getElementById("quickSirenBtn");
    const modalBtn = document.getElementById("modalSirenBtn");

    const text = playing ? "🛑 STOP SIREN" : "📢 Sound Rescue Siren";
    const shortText = playing ? "STOP" : "SIREN";

    if (heroBtn) {
        heroBtn.textContent = text;
        heroBtn.style.backgroundColor = playing ? "var(--accent-red)" : "";
        heroBtn.style.color = playing ? "#fff" : "";
    }
    if (quickBtn) quickBtn.textContent = shortText;
    if (modalBtn) modalBtn.textContent = playing ? "STOP SIREN" : "START SIREN";
}

// 7.2 Morse SOS Screen Strobe
function startMorseStrobe() {
    const overlay = document.getElementById("strobeOverlay");
    if (!overlay) return;

    overlay.classList.remove("hidden");
    isStrobing = true;

    // Pattern: 3 dots (200ms on, 200ms off), 3 dashes (600ms on, 200ms off), pause
    let step = 0;
    const pattern = [
        1, 0, 1, 0, 1, 0, // dot dot dot
        0, 0,
        1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, // dash dash dash
        0, 0,
        1, 0, 1, 0, 1, 0, // dot dot dot
        0, 0, 0, 0 // inter-word gap
    ];

    clearInterval(strobeInterval);
    strobeInterval = setInterval(() => {
        if (!isStrobing) return;
        const val = pattern[step % pattern.length];
        overlay.style.backgroundColor = val === 1 ? "#ffffff" : "#000000";
        const text = overlay.querySelector(".strobe-text");
        if (text) text.style.color = val === 1 ? "#000000" : "#ffffff";
        step++;
    }, 150);
}

function stopMorseStrobe() {
    isStrobing = false;
    clearInterval(strobeInterval);
    const overlay = document.getElementById("strobeOverlay");
    if (overlay) overlay.classList.add("hidden");
}

// 7.3 Satellite GPS Beacon
function getGPSCoordinates() {
    const sub = document.getElementById("gpsStatusSub");
    const modalLbl = document.getElementById("modalGpsLabel");

    if (sub) sub.textContent = "Acquiring GPS fix...";
    if (modalLbl) modalLbl.textContent = "Acquiring satellites...";

    if (!navigator.geolocation) {
        const msg = "GPS Geolocation is not supported by your browser.";
        if (sub) sub.textContent = msg;
        if (modalLbl) modalLbl.textContent = msg;
        return;
    }

    navigator.geolocation.getCurrentPosition(
        pos => {
            const lat = pos.coords.latitude.toFixed(5);
            const lng = pos.coords.longitude.toFixed(5);
            const acc = Math.round(pos.coords.accuracy);
            const coordStr = `${lat}° N, ${lng}° E (±${acc}m)`;
            const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;
            const smsText = `EMERGENCY SOS! I need search & rescue assistance at GPS Coordinates: ${lat}, ${lng} (${mapsUrl})`;

            if (sub) sub.textContent = `Fix: ${coordStr}`;
            if (modalLbl) modalLbl.textContent = coordStr;

            // Copy to clipboard
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(smsText).then(() => {
                    alert(`✅ GPS Fix Acquired!\n\nCoordinates: ${coordStr}\n\nEmergency dispatch message copied to clipboard. You can paste into SMS or emergency portals.`);
                }).catch(() => {
                    prompt("Emergency SOS text (Copy below):", smsText);
                });
            } else {
                prompt("Emergency SOS text (Copy below):", smsText);
            }
        },
        err => {
            console.warn("GPS acquisition warning:", err);
            const simLat = "28.6139";
            const simLng = "77.2090";
            const fallbackStr = `${simLat}° N, ${simLng}° E (Offline Estimate)`;
            if (sub) sub.textContent = fallbackStr;
            if (modalLbl) modalLbl.textContent = fallbackStr;
            alert(`GPS Satellite signal low or permission pending.\nUsing offline node estimate: ${fallbackStr}`);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
}

// 7.4 SOS Modal Controls
function openSosModal() {
    const modal = document.getElementById("sosModal");
    if (modal) modal.classList.remove("hidden");
}

function closeSosModal(e) {
    if (e.target.id === "sosModal") {
        closeSosModalDirect();
    }
}

function closeSosModalDirect() {
    const modal = document.getElementById("sosModal");
    if (modal) modal.classList.add("hidden");
}

// ==========================================
// 8. UTILITIES
// ==========================================
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHTML(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// ==========================================
// 9. DATABASE & USER AUTH INTEGRATION
// ==========================================

let currentUser = null;

function initAuthSession() {
    fetch(API_BASE_URL + "/api/auth/user", { credentials: "include" })
        .then(res => {
            if (!res.ok) throw new Error("Auth check failed");
            return res.json();
        })
        .then(data => {
            if (data && data.logged_in && data.user) {
                currentUser = data.user;
                localStorage.setItem("resilience_current_user", JSON.stringify(currentUser));
                updateAuthUI(true, data.user);
                loadDbChecklist();
            } else {
                currentUser = null;
                localStorage.removeItem("resilience_current_user");
                updateAuthUI(false, null);
            }
        })
        .catch(() => {
            checkOfflineUserFallback();
        });
}

function checkOfflineUserFallback() {
    const savedUser = JSON.parse(localStorage.getItem("resilience_current_user") || "null");
    if (savedUser) {
        currentUser = savedUser;
        updateAuthUI(true, savedUser);
    } else {
        currentUser = null;
        updateAuthUI(false, null);
    }
}

function updateAuthUI(isLoggedIn, user) {
    const loginBtn = document.getElementById("navLoginBtn");
    const userBadge = document.getElementById("navUserBadge");
    const userNameDisplay = document.getElementById("navUserNameDisplay");
    const dashboardLink = document.getElementById("navDashboardLink");
    const adminLink = document.getElementById("navAdminLink");

    if (dashboardLink) {
        dashboardLink.href = (API_BASE_URL || "") + "/dashboard";
    }
    if (adminLink) {
        adminLink.href = (API_BASE_URL || "") + "/admin";
    }

    if (isLoggedIn && user) {
        if (loginBtn) loginBtn.classList.add("hidden");
        if (userBadge) userBadge.classList.remove("hidden");
        if (userNameDisplay) userNameDisplay.textContent = user.name || "Citizen";
        if (adminLink) {
            if (user.role === "admin") {
                adminLink.classList.remove("hidden");
            } else {
                adminLink.classList.add("hidden");
            }
        }
    } else {
        if (loginBtn) loginBtn.classList.remove("hidden");
        if (userBadge) userBadge.classList.add("hidden");
        if (adminLink) adminLink.classList.add("hidden");
    }
}

// Auth Modal Controls
function openAuthModal(tab) {
    const modal = document.getElementById("authModal");
    if (!modal) return;
    modal.classList.remove("hidden");
    switchAuthTab(tab || 'login');
}

function closeAuthModal(e) {
    if (e.target.id === "authModal") {
        closeAuthModalDirect();
    }
}

function closeAuthModalDirect() {
    const modal = document.getElementById("authModal");
    if (modal) modal.classList.add("hidden");
    const alertBox = document.getElementById("authAlertBox");
    if (alertBox) {
        alertBox.classList.add("hidden");
        alertBox.textContent = "";
    }
}

function switchAuthTab(tab) {
    const tabLoginBtn = document.getElementById("tabLoginBtn");
    const tabRegisterBtn = document.getElementById("tabRegisterBtn");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const modalTitle = document.getElementById("authModalTitle");
    const alertBox = document.getElementById("authAlertBox");

    if (alertBox) alertBox.classList.add("hidden");

    if (tab === "register") {
        if (tabRegisterBtn) tabRegisterBtn.classList.add("active");
        if (tabLoginBtn) tabLoginBtn.classList.remove("active");
        if (registerForm) registerForm.classList.remove("hidden");
        if (loginForm) loginForm.classList.add("hidden");
        if (modalTitle) modalTitle.textContent = "✨ CREATE CITIZEN ACCOUNT";
    } else {
        if (tabLoginBtn) tabLoginBtn.classList.add("active");
        if (tabRegisterBtn) tabRegisterBtn.classList.remove("active");
        if (loginForm) loginForm.classList.remove("hidden");
        if (registerForm) registerForm.classList.add("hidden");
        if (modalTitle) modalTitle.textContent = "👤 CITIZEN SIGN IN";
    }
}

function submitApiLogin(e) {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const alertBox = document.getElementById("authAlertBox");

    fetch(API_BASE_URL + "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            alertBox.className = "alert-box success";
            alertBox.textContent = `✓ ${data.message}`;
            alertBox.classList.remove("hidden");
            currentUser = data.user;
            localStorage.setItem("resilience_current_user", JSON.stringify(currentUser));
            updateAuthUI(true, data.user);
            loadDbChecklist();
            setTimeout(() => {
                closeAuthModalDirect();
            }, 600);
        } else {
            alertBox.className = "alert-box error";
            alertBox.textContent = `✕ ${data.message || 'Login failed.'}`;
            alertBox.classList.remove("hidden");
        }
    })
    .catch(() => {
        // Offline / Standalone Login Fallback
        const offlineUsers = JSON.parse(localStorage.getItem("resilience_offline_users") || "[]");
        const matchedOffline = offlineUsers.find(
            u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );
        const savedUser = JSON.parse(localStorage.getItem("resilience_current_user") || "null");

        if (email.toLowerCase() === "admin@resiliencehub.org" && password === "admin123") {
            const adminUser = { id: 1, name: "System Administrator", email: email, role: "admin", city: "National Disaster Control Center", is_offline: true };
            currentUser = adminUser;
            localStorage.setItem("resilience_current_user", JSON.stringify(adminUser));
            updateAuthUI(true, adminUser);
            alertBox.className = "alert-box success";
            alertBox.textContent = "✓ Signed in as Admin (Offline Mode).";
            alertBox.classList.remove("hidden");
            setTimeout(() => closeAuthModalDirect(), 600);
        } else if (matchedOffline) {
            const userObj = { id: matchedOffline.id, name: matchedOffline.name, email: matchedOffline.email, city: matchedOffline.city, role: "user", is_offline: true };
            currentUser = userObj;
            localStorage.setItem("resilience_current_user", JSON.stringify(userObj));
            updateAuthUI(true, userObj);
            alertBox.className = "alert-box success";
            alertBox.textContent = `✓ Welcome back, ${userObj.name}! (Offline Mode)`;
            alertBox.classList.remove("hidden");
            setTimeout(() => closeAuthModalDirect(), 600);
        } else if (savedUser && savedUser.email.toLowerCase() === email.toLowerCase()) {
            currentUser = savedUser;
            updateAuthUI(true, savedUser);
            alertBox.className = "alert-box success";
            alertBox.textContent = `✓ Welcome back, ${savedUser.name}! (Offline Mode)`;
            alertBox.classList.remove("hidden");
            setTimeout(() => closeAuthModalDirect(), 600);
        } else {
            alertBox.className = "alert-box error";
            alertBox.textContent = "✕ Invalid credentials or account not registered locally.";
            alertBox.classList.remove("hidden");
        }
    });
}

function submitApiRegister(e) {
    e.preventDefault();
    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const city = document.getElementById("regCity").value.trim();
    const password = document.getElementById("regPassword").value;
    const alertBox = document.getElementById("authAlertBox");

    fetch(API_BASE_URL + "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, city, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            alertBox.className = "alert-box success";
            alertBox.textContent = `✓ ${data.message}`;
            alertBox.classList.remove("hidden");
            currentUser = data.user;
            localStorage.setItem("resilience_current_user", JSON.stringify(currentUser));
            updateAuthUI(true, data.user);
            syncChecklistToDatabase();
            setTimeout(() => {
                closeAuthModalDirect();
            }, 800);
        } else {
            alertBox.className = "alert-box error";
            alertBox.textContent = `✕ ${data.message || 'Registration failed.'}`;
            alertBox.classList.remove("hidden");
        }
    })
    .catch(() => {
        // Offline / Standalone Registration Fallback (LocalStorage)
        const offlineUsers = JSON.parse(localStorage.getItem("resilience_offline_users") || "[]");
        const offlineUser = {
            id: Date.now(),
            name: name,
            email: email,
            city: city || "General Location",
            role: "user",
            is_offline: true
        };
        const withoutDup = offlineUsers.filter(u => u.email.toLowerCase() !== email.toLowerCase());
        withoutDup.push({ ...offlineUser, password });
        localStorage.setItem("resilience_offline_users", JSON.stringify(withoutDup));

        currentUser = offlineUser;
        localStorage.setItem("resilience_current_user", JSON.stringify(offlineUser));
        alertBox.className = "alert-box success";
        alertBox.textContent = `✓ Registered in Offline Mode! Welcome, ${name}.`;
        alertBox.classList.remove("hidden");
        updateAuthUI(true, offlineUser);
        setTimeout(() => {
            closeAuthModalDirect();
        }, 1200);
    });
}

function apiLogout() {
    fetch(API_BASE_URL + "/api/auth/logout", { method: "POST", credentials: "include" })
        .finally(() => {
            currentUser = null;
            localStorage.removeItem("resilience_current_user");
            updateAuthUI(false, null);
            alert("You have logged out.");
        });
}

// 72-Hour Survival Kit Database Synchronization
function syncChecklistToDatabase() {
    fetch(API_BASE_URL + "/api/checklist/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ items: Array.from(packedKitIds) })
    }).catch(() => {
        // Silently keep local storage when server is offline
    });
}

function loadDbChecklist() {
    fetch(API_BASE_URL + "/api/checklist", { credentials: "include" })
        .then(res => res.json())
        .then(data => {
            if (data && data.status === "success" && Array.isArray(data.items) && data.items.length > 0) {
                data.items.forEach(id => packedKitIds.add(id));
                localStorage.setItem("resilience_packed_kit", JSON.stringify(Array.from(packedKitIds)));
                renderKitChecklist();
            }
        })
        .catch(() => {});
}

// Crisis Drill Assessment Database Storage (with Offline LocalStorage Sync)
function saveDrillAssessmentToDB(score, maxScore, pct) {
    const statusEl = document.getElementById("drillDbSyncStatus");
    const rating = pct >= 75 ? "High Resilience" : "Moderate Preparedness";

    const localHistory = JSON.parse(localStorage.getItem("resilience_assessments") || "[]");
    localHistory.unshift({
        date: new Date().toISOString().slice(0, 10),
        hazard: "What-If Crisis Decision Drill",
        location: (currentUser && currentUser.city) ? currentUser.city : "Local Community",
        score: pct,
        rating: rating
    });
    localStorage.setItem("resilience_assessments", JSON.stringify(localHistory.slice(0, 20)));

    fetch(API_BASE_URL + "/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
            score: pct,
            hazard: "What-If Crisis Decision Drill",
            location: (currentUser && currentUser.city) ? currentUser.city : "Local Community",
            rating: rating,
            category_scores: { "tactical_reflex": pct },
            recommendations: pct >= 75
                ? ["Maintain Go-Bag supply readiness.", "Conduct annual family shelter drills."]
                : ["Review Before, During, and After SOPs for rapid reflexes.", "Complete 72-hour Go-Bag packing."]
        })
    })
    .then(res => {
        if (!res.ok) throw new Error("Save failed");
        return res.json();
    })
    .then(data => {
        if (statusEl && data.status === "success") {
            statusEl.style.color = "var(--accent-emerald)";
            statusEl.textContent = `✓ Audit recorded to ResilienceHub database (ID #${data.assessment_id})`;
        }
    })
    .catch(() => {
        if (statusEl) {
            statusEl.style.color = "var(--accent-emerald)";
            statusEl.textContent = "✓ Drill score saved offline in browser storage.";
        }
    });
}

// Offline & Online Dashboard Handler
function handleDashboardClick(e) {
    if (window.location.protocol === "file:" || (currentUser && currentUser.is_offline) || !navigator.onLine) {
        e.preventDefault();
        openOfflineDashboardModal();
    }
}

function openOfflineDashboardModal() {
    const modal = document.getElementById("offlineDashboardModal");
    const body = document.getElementById("offlineDashboardBody");
    if (!modal || !body) return;

    const user = currentUser || { name: "Citizen", email: "Offline Session", city: "Local Community", role: "user" };
    const totalKit = (typeof SURVIVAL_KIT_ITEMS !== "undefined") ? SURVIVAL_KIT_ITEMS.length : 24;
    const packedCount = packedKitIds.size;
    const pct = totalKit > 0 ? Math.round((packedCount / totalKit) * 100) : 0;
    const history = JSON.parse(localStorage.getItem("resilience_assessments") || "[]");

    const historyRows = history.length > 0
        ? history.map(a => `
            <div class="modal-row">
                <div>
                    <strong>${escapeHTML(a.hazard)} (${escapeHTML(a.date)})</strong>
                    <p>${escapeHTML(a.location)} • ${escapeHTML(a.rating)}</p>
                </div>
                <span class="feed-badge" style="color: var(--accent-emerald); border-color: var(--accent-emerald);">${a.score}/100</span>
            </div>
        `).join("")
        : `<p style="font-size: 12px; color: var(--text-muted);">No local drill scores recorded yet. Complete the What-If Crisis Drill to track your score offline.</p>`;

    body.innerHTML = `
        <div class="modal-row">
            <div>
                <strong>👤 ${escapeHTML(user.name)} (${escapeHTML((user.role || "user").toUpperCase())})</strong>
                <p>${escapeHTML(user.email)} • 📍 ${escapeHTML(user.city || "Local")}</p>
            </div>
            <span class="tag-emerald" style="font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 999px;">OFFLINE READY</span>
        </div>
        <div class="modal-row">
            <div>
                <strong>🎒 72-Hour Go-Bag Status</strong>
                <p>${packedCount} of ${totalKit} survival items packed (${pct}%)</p>
            </div>
            <button type="button" class="btn btn-blue btn-sm" onclick="closeOfflineDashboardModalDirect(); location.hash='#survival-kit';">Go-Bag →</button>
        </div>
        <div style="margin-top: 6px;">
            <strong style="font-size: 13px; display: block; margin-bottom: 8px;">📋 Saved Drill Assessment History</strong>
            <div style="display: flex; flex-direction: column; gap: 8px; max-height: 220px; overflow-y: auto;">
                ${historyRows}
            </div>
        </div>
        <button type="button" class="btn btn-dark btn-block" onclick="closeOfflineDashboardModalDirect()">Close Dashboard</button>
    `;
    modal.classList.remove("hidden");
}

function closeOfflineDashboardModal(e) {
    if (e.target.id === "offlineDashboardModal") {
        closeOfflineDashboardModalDirect();
    }
}

function closeOfflineDashboardModalDirect() {
    const modal = document.getElementById("offlineDashboardModal");
    if (modal) modal.classList.add("hidden");
}

// ==========================================
// 10. EMERGENCY INCIDENT REPORTING TO DATABASE
// ==========================================

function openIncidentModal() {
    const modal = document.getElementById("incidentModal");
    if (!modal) return;
    modal.classList.remove("hidden");
    const alertBox = document.getElementById("incidentAlertBox");
    if (alertBox) alertBox.classList.add("hidden");
}

function closeIncidentModal(e) {
    if (e.target.id === "incidentModal") {
        closeIncidentModalDirect();
    }
}

function closeIncidentModalDirect() {
    const modal = document.getElementById("incidentModal");
    if (modal) modal.classList.add("hidden");
}

function autoFillIncidentGPS() {
    if (!navigator.geolocation) {
        alert("GPS geolocation is not supported by your browser.");
        return;
    }
    const coordsInput = document.getElementById("incCoords");
    if (coordsInput) coordsInput.placeholder = "Acquiring GPS fix...";

    navigator.geolocation.getCurrentPosition(
        pos => {
            const lat = pos.coords.latitude.toFixed(5);
            const lng = pos.coords.longitude.toFixed(5);
            if (coordsInput) coordsInput.value = `${lat}, ${lng}`;
        },
        () => {
            if (coordsInput) coordsInput.value = "28.6139, 77.2090"; // Default offline coordinates
            alert("Could not acquire satellite fix. Filled approximate regional coordinates.");
        },
        { enableHighAccuracy: true, timeout: 8000 }
    );
}

function submitIncidentReport(e) {
    e.preventDefault();
    const hazard_type = document.getElementById("incHazardType").value;
    const urgency = document.getElementById("incUrgency").value;
    const title = document.getElementById("incTitle").value.trim();
    const location = document.getElementById("incLocation").value.trim();
    const coords = document.getElementById("incCoords").value.trim();
    const description = document.getElementById("incDesc").value.trim();
    const reporter_name = document.getElementById("incReporter").value.trim() || (currentUser ? currentUser.name : "Citizen");
    const contact_phone = document.getElementById("incPhone").value.trim() || "N/A";
    const alertBox = document.getElementById("incidentAlertBox");
    const submitBtn = document.getElementById("incSubmitBtn");

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "⏳ Submitting to Emergency DB...";
    }

    const payload = {
        hazard_type,
        urgency,
        title,
        location,
        coords,
        description,
        reporter_name,
        contact_phone
    };

    fetch(API_BASE_URL + "/api/report-incident", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "💾 SUBMIT INCIDENT TO DATABASE";
        }

        if (data.status === "success") {
            if (alertBox) {
                alertBox.className = "alert-box success";
                alertBox.textContent = `✓ Ticket #${data.ticket_id} saved to ResilienceHub database!`;
                alertBox.classList.remove("hidden");
            }

            // Dynamically add to live incident feed
            prependIncidentToFeed(data.incident || {
                ticket_id: data.ticket_id,
                title,
                location,
                urgency,
                coords
            });

            // If coordinates exist, add marker to tactical map
            if (coords && coords.includes(",")) {
                const parts = coords.split(",");
                const lat = parseFloat(parts[0].trim());
                const lng = parseFloat(parts[1].trim());
                if (!isNaN(lat) && !isNaN(lng) && leafletMap) {
                    addIncidentMarkerToMap({
                        title,
                        location,
                        urgency,
                        hazard_type,
                        description
                    }, lat, lng, urgency);
                    leafletMap.flyTo([lat, lng], 8, { duration: 1.5 });
                }
            }

            // Reset form
            document.getElementById("incidentReportForm").reset();

            // Auto-close modal after 1.8 seconds
            setTimeout(() => {
                closeIncidentModalDirect();
            }, 1800);
        } else {
            if (alertBox) {
                alertBox.className = "alert-box error";
                alertBox.textContent = `✕ ${data.message || 'Error recording incident.'}`;
                alertBox.classList.remove("hidden");
            }
        }
    })
    .catch(() => {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "💾 SUBMIT INCIDENT TO DATABASE";
        }
        // Local Mode Incident Logging Fallback (persisted in localStorage)
        const localTicket = `TICK-LOCAL-${Date.now().toString().slice(-8)}`;
        const localInc = {
            ticket_id: localTicket,
            hazard_type,
            urgency,
            title,
            location,
            coords,
            description,
            reporter_name,
            contact_phone
        };
        const storedLocal = JSON.parse(localStorage.getItem("resilience_local_incidents") || "[]");
        storedLocal.unshift(localInc);
        localStorage.setItem("resilience_local_incidents", JSON.stringify(storedLocal.slice(0, 30)));

        if (alertBox) {
            alertBox.className = "alert-box success";
            alertBox.textContent = `✓ Ticket #${localTicket} saved offline!`;
            alertBox.classList.remove("hidden");
        }
        prependIncidentToFeed(localInc);

        if (coords && coords.includes(",") && leafletMap) {
            const parts = coords.split(",");
            const lat = parseFloat(parts[0].trim());
            const lng = parseFloat(parts[1].trim());
            if (!isNaN(lat) && !isNaN(lng)) {
                addIncidentMarkerToMap(localInc, lat, lng, urgency);
                leafletMap.flyTo([lat, lng], 8, { duration: 1.5 });
            }
        }

        document.getElementById("incidentReportForm").reset();
        setTimeout(() => {
            closeIncidentModalDirect();
        }, 1800);
    });
}

function prependIncidentToFeed(inc) {
    const feedList = document.getElementById("feedList");
    if (!feedList) return;

    const regKey = inc.ticket_id || `local_${Date.now()}`;
    incidentRecordRegistry.set(regKey, inc);

    const severity = inc.urgency || "Advisory";
    const badgeColor = (severity === "Critical" || severity === "Warning")
        ? "text-red"
        : (severity === "Urgent" || severity === "Watch" ? "text-amber" : "text-emerald");

    const card = document.createElement("div");
    card.className = "feed-card";
    card.onclick = () => selectIncidentCard(regKey);
    card.style.borderLeft = "3px solid var(--accent-red)";
    card.style.animation = "pulse 2s";
    card.innerHTML = `
        <div class="feed-title">${escapeHTML(inc.title)}</div>
        <div class="feed-loc">📍 ${escapeHTML(inc.location)}</div>
        <div class="feed-meta">
            <span class="${badgeColor}">● ${escapeHTML(severity)}</span>
            <span style="color: var(--accent-emerald); font-family: monospace; font-size: 10px; font-weight: 800;">${escapeHTML(inc.ticket_id || 'NEW')}</span>
        </div>
    `;

    feedList.insertBefore(card, feedList.firstChild);
}

function addIncidentMarkerToMap(inc, lat, lng, severity) {
    if (!leafletMap || typeof L === "undefined") return;

    const color = (severity === "Critical" || severity === "Warning")
        ? "#ef4444"
        : (severity === "Urgent" || severity === "Watch" ? "#f59e0b" : "#10b981");

    const marker = L.circleMarker([lat, lng], {
        radius: 9,
        fillColor: color,
        color: "#ffffff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9
    }).addTo(leafletMap);

    marker.bindPopup(`
        <div style="font-family: sans-serif; font-size: 12px; color: #1e293b;">
            <strong style="color: ${color}; font-size: 13px;">${escapeHTML(inc.title)}</strong><br>
            <b>Location:</b> ${escapeHTML(inc.location)}<br>
            <b>Urgency:</b> ${escapeHTML(severity)}<br>
            <b>Category:</b> ${escapeHTML(inc.hazard_type || 'General')}<br>
            <p style="margin-top: 4px; font-size: 11px;">${escapeHTML(inc.description || '')}</p>
        </div>
    `);
    mapMarkerRegistry.set(getCoordKey(lat, lng), marker);
}

// ==========================================
// 11. INDIA EMERGENCY HELPLINES DIRECTORY
// ==========================================

function initHelplines() {
    const grid = document.getElementById("helplinesGrid");
    if (!grid || typeof EMERGENCY_CONTACTS === "undefined") return;

    const contacts = EMERGENCY_CONTACTS.in || [];
    if (contacts.length === 0) {
        grid.innerHTML = `<p style="color: var(--text-muted); font-size: 13px;">No emergency contacts listed.</p>`;
        return;
    }

    grid.innerHTML = contacts.map(c => {
        const cleanTel = String(c.number || "").replace(/[^0-9+*#]/g, "");
        return `
            <div class="helpline-card">
                <span class="card-tag">${c.highlight ? "India Priority Dispatch" : "India Emergency Support"}</span>
                <h4>${escapeHTML(c.name)}</h4>
                <p>${escapeHTML(c.desc)}</p>
                <div class="card-footer-row">
                    <span class="hotline-number">${escapeHTML(c.number)}</span>
                    <a href="tel:${escapeHTML(cleanTel)}" class="call-btn">📞 Call</a>
                </div>
            </div>
        `;
    }).join("");
}

