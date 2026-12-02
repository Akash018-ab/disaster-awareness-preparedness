/**
 * ResilienceHub - Rapid Crisis Response Controller
 * Designed specifically for high-stress, zero-clutter emergency situations.
 */

const RAPID_DISASTERS = {
    earthquake: {
        title: "Earthquake Shaking Right Now",
        tag: "IMMEDIATE IMPACT",
        steps: [
            { num: "1", action: "DROP", desc: "Drop onto hands and knees immediately so ground motion does not knock you over." },
            { num: "2", action: "COVER", desc: "Crawl under a heavy table or desk. Cover your head and neck with both arms." },
            { num: "3", action: "HOLD ON", desc: "Hold onto your shelter with one hand until shaking stops completely. Be prepared for aftershocks." }
        ],
        callout: "Do NOT run outside during shaking! Falling glass, bricks, and chimneys cause the majority of fatalities.",
        voice: "Drop, cover, and hold on under a heavy desk. Protect your head. Do not run outside."
    },

    flood: {
        title: "Flood Water Rising Rapidly",
        tag: "WATER LEVEL SURGE",
        steps: [
            { num: "1", action: "GO TO HIGHER FLOOR", desc: "Immediately move upstairs or to the roof. Take your 72-hour Go-Bag and cell phone." },
            { num: "2", action: "NEVER WADE OR SWIM", desc: "Just 6 inches of moving water knocks an adult down. Concealed open manholes and electrocution kill." },
            { num: "3", action: "ABANDON STALLED CARS", desc: "If driving and water rises, abandon the vehicle immediately and climb to high ground on foot." }
        ],
        callout: "Turn Around, Don't Drown! Never drive through water over roadways. 12 inches floats cars.",
        voice: "Move to a higher floor immediately. Never drive or wade through floodwater."
    },

    cyclone: {
        title: "Cyclone / Extreme Gale Winds",
        tag: "SEVERE WIND IMPACT",
        steps: [
            { num: "1", action: "RETREAT TO INTERIOR ROOM", desc: "Stay in a windowless hallway, bathroom, or closet on the lowest floor." },
            { num: "2", action: "STAY CLEAR OF GLASS", desc: "Flying debris shatters windows at projectile speeds. Pull heavy curtains closed." },
            { num: "3", action: "BEWARE THE EYE CALM", desc: "When winds abruptly stop, the eye is passing overhead. Do NOT exit; violent reverse winds strike in minutes." }
        ],
        callout: "Do NOT go outside when winds suddenly stop! The eye of the hurricane is temporary.",
        voice: "Shelter in an interior room without windows. Do not go outside if winds calm suddenly."
    },

    wildfire: {
        title: "Wildfire Flames / Heavy Smoke",
        tag: "AIRBORNE EMBERS",
        steps: [
            { num: "1", action: "EVACUATE IMMEDIATELY", desc: "Do not wait to see flames on your street. Blown embers ignite homes miles ahead of the fire." },
            { num: "2", action: "WEAR 100% COTTON", desc: "Put on denim pants, long-sleeve cotton, leather boots, and N95 smoke respirators (synthetics melt)." },
            { num: "3", action: "LEAVE PORCH LIGHTS ON", desc: "Leave indoor and outdoor lights on so inbound rescue teams can spot your house through thick smoke." }
        ],
        callout: "Do NOT shelter in a basement! Basements trap smoke and carbon monoxide during wildfires.",
        voice: "Evacuate immediately while escape roads are open. Wear cotton clothing and smoke masks."
    },

    tsunami: {
        title: "Tsunami Coastal Threat",
        tag: "SURGE WAVE DANGER",
        steps: [
            { num: "1", action: "RUN UPHILL ON FOOT", desc: "If the ocean water draws back or the ground shakes strongly, flee immediately uphill at least 100 feet." },
            { num: "2", action: "DO NOT USE CARS", desc: "Coastal roads will gridlock instantly. Run inland on foot immediately." },
            { num: "3", action: "STAY FOR HOURS", desc: "The first wave is rarely the largest. Secondary surges arrive 30 to 60 minutes later." }
        ],
        callout: "Never go to the beach to watch the waves! If you can see the surge, you cannot outrun it.",
        voice: "Run uphill immediately. Do not wait for sirens if the ocean water recedes."
    },

    chemical: {
        title: "Toxic Gas / Chemical Leak",
        tag: "AIRBORNE HAZMAT",
        steps: [
            { num: "1", action: "MOVE UPWIND & UPHILL", desc: "Determine wind direction. Move perpendicular and upwind away from the vapor cloud." },
            { num: "2", action: "SHUT DOWN ALL AC/VENTS", desc: "If sheltering inside, turn off heating/cooling systems immediately and close fireplace dampers." },
            { num: "3", action: "BREATHE THROUGH WET CLOTH", desc: "Fold a damp cotton towel over your nose and mouth to filter water-soluble airborne toxins." }
        ],
        callout: "Do NOT seek low-lying ditches or basements! Toxic chemical gases are heavier than air and pool in trenches.",
        voice: "Move upwind from chemical leaks. Shut down air conditioning and breathe through a wet cloth."
    },

    landslide: {
        title: "Landslide & Mudflow",
        tag: "DEBRIS FLOW",
        steps: [
            { num: "1", action: "RUN SIDEWAYS (PERPENDICULAR)", desc: "Flee across the slope laterally away from the ravine or stream path. Never run downhill." },
            { num: "2", action: "LISTEN FOR ROARING", desc: "A rumbling sound like a freight train or cracking trees indicates approaching mud and boulders." },
            { num: "3", action: "CURL INTO A TIGHT BALL", desc: "If escape is impossible, curl into a ball under sturdy furniture and protect your head." }
        ],
        callout: "Do NOT attempt to outrun a mudflow downhill! Debris travels faster than human sprint speed.",
        voice: "Run sideways away from the mudflow path. Do not try to outrun it downhill."
    },

    heatwave: {
        title: "Heat Stroke Emergency",
        tag: "MEDICAL CRISIS",
        steps: [
            { num: "1", action: "CALL EMERGENCY (112 / 911)", desc: "Hot dry skin with confusion signifies Heat Stroke (body stopped sweating). It is a life threat." },
            { num: "2", action: "ACTIVE RAPID COOLING", desc: "Move victim to shade. Douse body with cold water and place ice packs on neck, groin, and armpits." },
            { num: "3", action: "LOOSEN CLOTHING & FAN", desc: "Remove outer layers. Fan aggressively to increase evaporative cooling until medics arrive." }
        ],
        callout: "Do NOT give energy drinks or alcohol to a heat victim! Provide cool water or electrolyte fluid only.",
        voice: "Heat stroke is an emergency. Call 911 or 112 immediately and cool the person with cold water."
    }
};

let currentRapidHazard = "earthquake";

// Prep Checklist Items (Clean & Simple)
const PREP_ITEMS = [
    { id: "pi_water", text: "Drinking Water (1 gal/person/day for 3 days)", pri: "CRITICAL" },
    { id: "pi_food", text: "Ready-to-eat non-perishable canned food bars", pri: "CRITICAL" },
    { id: "pi_firstaid", text: "First Aid Kit (bandages, antiseptic, tourniquet)", pri: "CRITICAL" },
    { id: "pi_meds", text: "7-Day supply of critical prescription medications", pri: "CRITICAL" },
    { id: "pi_radio", text: "Battery / hand-crank emergency radio", pri: "HIGH" },
    { id: "pi_light", text: "LED flashlight + extra batteries", pri: "HIGH" },
    { id: "pi_whistle", text: "120dB rescue whistle (signals search teams)", pri: "HIGH" },
    { id: "pi_cash", text: "Emergency cash in small bills (ATMs will fail)", pri: "HIGH" }
];

let prepPeople = 2;
let prepChecked = {};

document.addEventListener("DOMContentLoaded", () => {
    initClock();
    showRapidHazard("earthquake");
    initPrepTools();

    // Check if database is ready
    if (window.disasterDB) {
        window.disasterDB.init().catch(e => console.log("DB silent start:", e));
    }
});

/**
 * Switch between Crisis (Right Now) and Prepare Mode
 */
function switchAppMode(mode) {
    const crisisView = document.getElementById("crisisView");
    const prepareView = document.getElementById("prepareView");
    const btnCrisis = document.getElementById("btnCrisisMode");
    const btnPrepare = document.getElementById("btnPrepareMode");

    if (mode === "crisis") {
        crisisView.classList.remove("hidden");
        prepareView.classList.add("hidden");
        btnCrisis.classList.add("active");
        btnPrepare.classList.remove("active");
    } else {
        crisisView.classList.add("hidden");
        prepareView.classList.remove("hidden");
        btnCrisis.classList.remove("active");
        btnPrepare.classList.add("active");
    }
}

/**
 * Toggle OLED Black Battery Saver Mode
 */
function toggleBatteryMode() {
    const body = document.body;
    body.classList.toggle("battery-saver");
    const isSave = body.classList.contains("battery-saver");
    const btn = document.getElementById("batterySaveBtn");
    if (btn) {
        btn.innerHTML = isSave ? "⚡ <span>Normal Mode</span>" : "🔋 <span>Battery Saver</span>";
    }
}

/**
 * Display the 3 Action Steps for Selected Disaster
 */
function showRapidHazard(key, btnEl) {
    currentRapidHazard = key;
    const h = RAPID_DISASTERS[key];
    if (!h) return;

    // Highlight chip
    if (btnEl) {
        document.querySelectorAll(".crisis-chip").forEach(c => c.classList.remove("active"));
        btnEl.classList.add("active");
    }

    document.getElementById("rapidHazardTag").textContent = h.tag;
    document.getElementById("rapidHazardTitle").textContent = h.title;
    document.getElementById("rapidCalloutText").textContent = h.callout;

    // Render the 3 big visual steps
    const box = document.getElementById("threeStepsBox");
    box.innerHTML = h.steps.map(s => `
        <div class="step-card">
            <div class="step-number">${s.num}</div>
            <div class="step-content">
                <strong>${s.action}</strong>
                <p>${s.desc}</p>
            </div>
        </div>
    `).join("");
}

/**
 * Read aloud the 3 steps using Web Speech API
 */
function speakRapidAction() {
    if (!window.speechSynthesis) {
        alert("Audio speech unavailable on this browser.");
        return;
    }
    window.speechSynthesis.cancel();
    const h = RAPID_DISASTERS[currentRapidHazard];
    const utter = new SpeechSynthesisUtterance(`${h.title}. ${h.voice} Warning: ${h.callout}`);
    window.speechSynthesis.speak(utter);
}

/**
 * Quick SOS Check-in: Saves note to offline IndexedDB
 */
async function saveQuickIncident() {
    const input = document.getElementById("quickLogInput");
    const val = input.value.trim();
    if (!val) return;

    const report = {
        id: "SOS-" + Date.now().toString(36).toUpperCase(),
        hazardType: currentRapidHazard,
        urgency: "CRITICAL SOS",
        title: val,
        location: "Local Device Pin",
        description: val,
        timestamp: new Date().toISOString(),
        syncStatus: "OFFLINE_SAVED"
    };

    if (window.disasterDB && window.disasterDB.isReady) {
        try {
            await window.disasterDB.put("incident_reports", report);
        } catch (e) {
            console.log("DB save fallback:", e);
        }
    }

    input.value = "";
    const feedback = document.getElementById("quickLogFeedback");
    feedback.classList.remove("hidden");
    setTimeout(() => feedback.classList.add("hidden"), 3000);
}

/**
 * Audio Siren Synthesizer (Web Audio API)
 */
let audioCtx = null, sirenOsc = null, sirenTimer = null, isSirenOn = false;
function toggleSiren() {
    if (isSirenOn) {
        if (sirenTimer) clearInterval(sirenTimer);
        if (sirenOsc) {
            try { sirenOsc.stop(); sirenOsc.disconnect(); } catch (e) {}
        }
        isSirenOn = false;
        document.getElementById("sirenBtnLabel").textContent = "SOUND SIREN";
    } else {
        const A = window.AudioContext || window.webkitAudioContext;
        if (!audioCtx) audioCtx = new A();
        if (audioCtx.state === "suspended") audioCtx.resume();

        sirenOsc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        gain.gain.value = 0.25;
        sirenOsc.connect(gain);
        gain.connect(audioCtx.destination);
        sirenOsc.type = "sawtooth";

        let f = 750, up = true;
        sirenOsc.frequency.setValueAtTime(f, audioCtx.currentTime);
        sirenOsc.start();

        sirenTimer = setInterval(() => {
            f += up ? 45 : -45;
            if (f >= 1350) up = false;
            if (f <= 750) up = true;
            if (sirenOsc && audioCtx) sirenOsc.frequency.setValueAtTime(f, audioCtx.currentTime);
        }, 30);

        isSirenOn = true;
        document.getElementById("sirenBtnLabel").textContent = "STOP SIREN";
    }
}

/**
 * Screen Morse Code SOS Strobe
 */
let strobeTimer = null;
function startMorseStrobe() {
    const overlay = document.getElementById("strobeOverlay");
    overlay.classList.remove("hidden");
    let step = 0;
    const pattern = [200, 200, 200, 600, 600, 600, 200, 200, 200]; // · · · — — — · · ·

    function flash() {
        overlay.style.backgroundColor = "#ffffff";
        setTimeout(() => {
            overlay.style.backgroundColor = "#000000";
            step = (step + 1) % pattern.length;
            strobeTimer = setTimeout(flash, 250);
        }, pattern[step]);
    }
    flash();
}

function stopMorseStrobe() {
    clearTimeout(strobeTimer);
    const overlay = document.getElementById("strobeOverlay");
    overlay.classList.add("hidden");
}

/**
 * GPS Location Fix
 */
let currentGpsText = "";
function getGPSFix() {
    const card = document.getElementById("gpsResultCard");
    const display = document.getElementById("gpsCoordsDisplay");
    card.classList.remove("hidden");
    display.textContent = "Acquiring satellite fix...";

    if (!navigator.geolocation) {
        display.textContent = "Geolocation unsupported on this device.";
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const lat = pos.coords.latitude.toFixed(5);
            const lng = pos.coords.longitude.toFixed(5);
            const acc = Math.round(pos.coords.accuracy);
            currentGpsText = `EMERGENCY: Need rescue at Lat: ${lat}, Lng: ${lng} (±${acc}m). https://maps.google.com/?q=${lat},${lng}`;
            display.textContent = `📍 Lat: ${lat}, Lng: ${lng} (Accuracy: ±${acc}m)`;
        },
        (err) => {
            display.textContent = "GPS access denied or unavailable.";
        },
        { enableHighAccuracy: true, timeout: 8000 }
    );
}

function copyGpsText() {
    if (!currentGpsText) return;
    navigator.clipboard.writeText(currentGpsText).then(() => {
        const btn = document.getElementById("copyGpsBtn");
        btn.textContent = "✅ Copied to Clipboard!";
        setTimeout(() => btn.textContent = "📋 Copy Rescue Coordinates to SMS", 2500);
    });
}

/**
 * Clock
 */
function initClock() {
    const el = document.getElementById("clockUtc");
    setInterval(() => {
        const d = new Date();
        if (el) el.textContent = d.toTimeString().split(" ")[0];
    }, 1000);
}

/**
 * Prepare Mode Functions
 */
function initPrepTools() {
    loadPrepData();
    renderPrepList();
}

function changePrepPeople(delta) {
    prepPeople = Math.max(1, Math.min(10, prepPeople + delta));
    document.getElementById("prepPeopleCount").textContent = `${prepPeople} ${prepPeople === 1 ? 'Person' : 'People'}`;
    const gal = prepPeople * 3;
    document.getElementById("prepWaterAmount").textContent = `${gal} Gallons (${Math.round(gal * 3.785)} Liters)`;
}

function renderPrepList() {
    const container = document.getElementById("prepChecklist");
    if (!container) return;

    container.innerHTML = PREP_ITEMS.map(item => {
        const isDone = !!prepChecked[item.id];
        return `
            <label class="check-item ${isDone ? 'done' : ''}">
                <div>
                    <input type="checkbox" onchange="togglePrepItem('${item.id}', this)" ${isDone ? 'checked' : ''}>
                    <span>${item.text}</span>
                </div>
                <span class="item-pri">${item.pri}</span>
            </label>
        `;
    }).join("");

    const packed = Object.values(prepChecked).filter(Boolean).length;
    const pct = Math.round((packed / PREP_ITEMS.length) * 100);
    const badge = document.getElementById("prepScoreBadge");
    if (badge) badge.textContent = `${pct}% Packed`;
}

function togglePrepItem(id, cb) {
    prepChecked[id] = cb.checked;
    localStorage.setItem("resilience_prep_checked", JSON.stringify(prepChecked));
    renderPrepList();
}

function savePocketCard() {
    const m1 = document.getElementById("pocketMeet1")?.value || "";
    const c1 = document.getElementById("pocketContact")?.value || "";
    localStorage.setItem("resilience_pocket_data", JSON.stringify({ m1, c1 }));
}

function loadPrepData() {
    try {
        const chk = localStorage.getItem("resilience_prep_checked");
        if (chk) prepChecked = JSON.parse(chk);

        const pocket = localStorage.getItem("resilience_pocket_data");
        if (pocket) {
            const p = JSON.parse(pocket);
            if (p.m1) document.getElementById("pocketMeet1").value = p.m1;
            if (p.c1) document.getElementById("pocketContact").value = p.c1;
        }
    } catch (e) {}
}
