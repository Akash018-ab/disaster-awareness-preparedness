/**
 * ResilienceHub - 100% Offline Tactical Radar & Hazard Map
 * High-performance vector canvas basemap with zero external tile dependencies.
 * Automatically activates when offline or Leaflet network tiles are unreachable.
 */

let offlineCanvas = null;
let offlineCtx = null;
let activeOfflineFilter = "all";
let selectedOfflineIncident = null;

function initOfflineHazardMap() {
    const container = document.getElementById("disasterMap");
    if (!container) return;

    // Check if Leaflet successfully loaded with online tiles
    if (typeof L !== "undefined" && navigator.onLine) {
        try {
            initHazardMap(); // Use standard leaflet if online
            return;
        } catch (e) {
            console.log("Online map init failed. Falling back to 100% Offline Tactical Radar Map.");
        }
    }

    // Activate 100% Offline Vector Canvas Map
    activateOfflineCanvasMap(container);
}

function activateOfflineCanvasMap(container) {
    container.innerHTML = `
        <div class="relative w-full h-full min-h-[460px] bg-slate-950 flex flex-col justify-between overflow-hidden select-none">
            <!-- Offline Tactical Grid Radar Header -->
            <div class="absolute top-3 left-3 z-20 flex items-center gap-2 bg-slate-900/90 text-white text-[11px] px-3 py-1.5 rounded-xl border border-emerald-500/40 backdrop-blur-md">
                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span class="font-mono font-bold text-emerald-400">100% OFFLINE TACTICAL RADAR</span>
                <span class="text-slate-400">| Blackout Mode Active</span>
            </div>

            <!-- Canvas Element -->
            <canvas id="tacticalRadarCanvas" class="w-full h-full min-h-[460px] cursor-crosshair"></canvas>

            <!-- Bottom Incident Popup Card -->
            <div id="tacticalIncidentPopup" class="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-md z-20 bg-slate-900/95 border border-red-500/50 rounded-2xl p-4 text-white shadow-2xl backdrop-blur-md hidden transition-all">
                <div class="flex items-center justify-between pb-1.5 border-b border-slate-800">
                    <span id="tacticalBadge" class="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-red-600 text-white uppercase">WARNING</span>
                    <button onclick="document.getElementById('tacticalIncidentPopup').classList.add('hidden')" class="text-slate-400 hover:text-white text-xs">✕</button>
                </div>
                <h4 id="tacticalTitle" class="font-bold text-xs mt-2 text-white">Title</h4>
                <div id="tacticalLocation" class="text-[11px] text-slate-400">Location</div>
                <div id="tacticalAdvisory" class="text-[11px] text-slate-300 bg-slate-950 p-2 rounded mt-2 border border-slate-800 font-mono">Advisory info</div>
            </div>
        </div>
    `;

    offlineCanvas = document.getElementById("tacticalRadarCanvas");
    if (!offlineCanvas) return;
    offlineCtx = offlineCanvas.getContext("2d");

    function resize() {
        offlineCanvas.width = offlineCanvas.parentElement.clientWidth;
        offlineCanvas.height = offlineCanvas.parentElement.clientHeight || 460;
        drawOfflineMap();
    }

    window.addEventListener("resize", resize);
    resize();

    // Bind map click to inspect incident
    offlineCanvas.addEventListener("click", handleCanvasMapClick);

    // Filter Buttons
    const filterBtns = document.querySelectorAll(".map-filter-btn");
    filterBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            filterBtns.forEach(b => {
                b.classList.remove("active", "bg-slate-900", "text-white", "dark:bg-white", "dark:text-slate-900");
                b.classList.add("bg-slate-100", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300");
            });
            btn.classList.add("active", "bg-slate-900", "text-white", "dark:bg-white", "dark:text-slate-900");
            btn.classList.remove("bg-slate-100", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300");

            activeOfflineFilter = btn.dataset.mapFilter;
            drawOfflineMap();
        });
    });

    // Animate radar pulse
    let pulseAngle = 0;
    function animate() {
        pulseAngle = (pulseAngle + 0.03) % (Math.PI * 2);
        drawOfflineMap(pulseAngle);
        requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
}

// Convert Lat/Lng to Canvas X/Y coordinates
function geoToCanvas(lat, lng, width, height) {
    const x = ((lng + 180) / 360) * width;
    const y = ((90 - lat) / 180) * height;
    return { x, y };
}

function drawOfflineMap(pulseAngle = 0) {
    if (!offlineCanvas || !offlineCtx) return;
    const ctx = offlineCtx;
    const w = offlineCanvas.width;
    const h = offlineCanvas.height;

    // Dark radar background
    ctx.fillStyle = "#030712"; // slate-950
    ctx.fillRect(0, 0, w, h);

    // Draw Longitude / Latitude Tactical Grid Lines
    ctx.strokeStyle = "rgba(30, 41, 59, 0.6)";
    ctx.lineWidth = 1;

    for (let x = 0; x < w; x += w / 12) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
    }
    for (let y = 0; y < h; y += h / 6) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
    }

    // Draw stylized vector landmasses (North America, South America, Eurasia, Africa, Australia)
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.strokeStyle = "rgba(51, 65, 85, 0.8)";
    ctx.lineWidth = 1.5;

    // Eurasia / Africa
    ctx.beginPath();
    const eur = [
        geoToCanvas(70, -10, w, h), geoToCanvas(72, 40, w, h), geoToCanvas(65, 170, w, h),
        geoToCanvas(40, 140, w, h), geoToCanvas(20, 110, w, h), geoToCanvas(10, 78, w, h),
        geoToCanvas(30, 60, w, h), geoToCanvas(35, -5, w, h)
    ];
    ctx.moveTo(eur[0].x, eur[0].y);
    eur.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Africa
    ctx.beginPath();
    const afr = [
        geoToCanvas(35, -5, w, h), geoToCanvas(30, 32, w, h), geoToCanvas(12, 45, w, h),
        geoToCanvas(-34, 20, w, h), geoToCanvas(5, 5, w, h), geoToCanvas(15, -17, w, h)
    ];
    ctx.moveTo(afr[0].x, afr[0].y);
    afr.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // North America
    ctx.beginPath();
    const na = [
        geoToCanvas(70, -165, w, h), geoToCanvas(70, -60, w, h), geoToCanvas(25, -80, w, h),
        geoToCanvas(15, -90, w, h), geoToCanvas(30, -120, w, h), geoToCanvas(60, -140, w, h)
    ];
    ctx.moveTo(na[0].x, na[0].y);
    na.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // South America
    ctx.beginPath();
    const sa = [
        geoToCanvas(12, -75, w, h), geoToCanvas(-5, -35, w, h), geoToCanvas(-55, -65, w, h),
        geoToCanvas(-15, -75, w, h)
    ];
    ctx.moveTo(sa[0].x, sa[0].y);
    sa.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Australia
    ctx.beginPath();
    const aus = [
        geoToCanvas(-12, 130, w, h), geoToCanvas(-15, 148, w, h), geoToCanvas(-38, 145, w, h),
        geoToCanvas(-33, 115, w, h)
    ];
    ctx.moveTo(aus[0].x, aus[0].y);
    aus.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Render Tectonic Fault Lines (Pacific Ring of Fire & Alpine Belt)
    ctx.strokeStyle = "rgba(239, 68, 68, 0.25)";
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const ringOfFire = [
        geoToCanvas(-40, 175, w, h), geoToCanvas(-10, 160, w, h), geoToCanvas(10, 125, w, h),
        geoToCanvas(35, 140, w, h), geoToCanvas(55, 160, w, h), geoToCanvas(60, -160, w, h),
        geoToCanvas(50, -130, w, h), geoToCanvas(35, -120, w, h), geoToCanvas(-15, -75, w, h),
        geoToCanvas(-45, -75, w, h)
    ];
    ctx.moveTo(ringOfFire[0].x, ringOfFire[0].y);
    ringOfFire.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.stroke();
    ctx.setLineDash([]); // Reset line dash

    // Render Active Incidents
    const hazards = (activeOfflineFilter === "all")
        ? MAP_HAZARDS
        : MAP_HAZARDS.filter(h => h.type === activeOfflineFilter);

    hazards.forEach(item => {
        const pt = geoToCanvas(item.lat, item.lng, w, h);
        let color = "#ef4444";
        if (item.severity === "Watch") color = "#f59e0b";
        if (item.severity === "Advisory") color = "#10b981";

        // Animated Pulse Ring
        const ringRadius = 10 + Math.sin(pulseAngle) * 5;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Solid Pin Center
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        // Pin Label
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 10px monospace";
        ctx.fillText(item.type.toUpperCase(), pt.x + 8, pt.y + 3);
    });
}

function handleCanvasMapClick(e) {
    if (!offlineCanvas) return;
    const rect = offlineCanvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const w = offlineCanvas.width;
    const h = offlineCanvas.height;

    const hazards = (activeOfflineFilter === "all")
        ? MAP_HAZARDS
        : MAP_HAZARDS.filter(h => h.type === activeOfflineFilter);

    // Find clicked hazard within 18px radius
    let found = null;
    hazards.forEach(item => {
        const pt = geoToCanvas(item.lat, item.lng, w, h);
        const dist = Math.hypot(clickX - pt.x, clickY - pt.y);
        if (dist <= 18) {
            found = item;
        }
    });

    if (found) {
        showTacticalIncidentPopup(found);
    }
}

function showTacticalIncidentPopup(item) {
    const pop = document.getElementById("tacticalIncidentPopup");
    const badge = document.getElementById("tacticalBadge");
    const title = document.getElementById("tacticalTitle");
    const loc = document.getElementById("tacticalLocation");
    const adv = document.getElementById("tacticalAdvisory");

    if (!pop) return;

    badge.textContent = item.severity.toUpperCase();
    badge.className = `px-2 py-0.5 rounded font-mono text-[10px] font-bold text-white uppercase ${
        item.severity === 'Warning' ? 'bg-red-600' : (item.severity === 'Watch' ? 'bg-amber-600' : 'bg-emerald-600')
    }`;
    title.textContent = `${item.title} (${item.magnitude})`;
    loc.textContent = `📍 ${item.location} • Status: ${item.status}`;
    adv.textContent = item.advisory;

    pop.classList.remove("hidden");
}
