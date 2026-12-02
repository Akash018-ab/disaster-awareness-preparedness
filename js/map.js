/**
 * Leaflet Interactive Disaster Hazard Map Module
 */

let mapInstance = null;
let mapMarkers = [];

function initHazardMap() {
    const mapElement = document.getElementById("disasterMap");
    if (!mapElement) return;

    // Check if Leaflet is loaded
    if (typeof L === "undefined") {
        console.warn("Leaflet library not loaded. Retrying in 500ms...");
        setTimeout(initHazardMap, 500);
        return;
    }

    try {
        // Default Center: Global view with focus on active zones
        mapInstance = L.map("disasterMap", {
            zoomControl: true,
            scrollWheelZoom: false
        }).setView([20, 30], 2);

        // Modern Dark / CartoDB Voyager Tile Layer
        L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
            subdomains: "abcd",
            maxZoom: 18
        }).addTo(mapInstance);

        // Populate markers and feed
        renderHazardMarkers("all");
        renderIncidentFeed();

        // Bind filter buttons
        const filterBtns = document.querySelectorAll(".map-filter-btn");
        filterBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                filterBtns.forEach(b => {
                    b.classList.remove("active", "bg-slate-900", "text-white", "dark:bg-white", "dark:text-slate-900");
                    b.classList.add("bg-slate-100", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300");
                });
                btn.classList.add("active", "bg-slate-900", "text-white", "dark:bg-white", "dark:text-slate-900");
                btn.classList.remove("bg-slate-100", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300");

                const filter = btn.dataset.mapFilter;
                renderHazardMarkers(filter);
            });
        });

    } catch (e) {
        console.error("Failed to initialize Leaflet map:", e);
    }
}

function renderHazardMarkers(filterType = "all") {
    if (!mapInstance) return;

    // Clear existing markers
    mapMarkers.forEach(m => mapInstance.removeLayer(m));
    mapMarkers = [];

    const filtered = (filterType === "all")
        ? MAP_HAZARDS
        : MAP_HAZARDS.filter(h => h.type === filterType);

    filtered.forEach(item => {
        let pinColor = "#ef4444"; // red for warning
        let ringColor = "rgba(239, 68, 68, 0.4)";
        let iconSymbol = "⚠️";

        if (item.severity === "Watch") {
            pinColor = "#f59e0b"; // amber
            ringColor = "rgba(245, 158, 11, 0.4)";
        } else if (item.severity === "Advisory") {
            pinColor = "#10b981"; // emerald
            ringColor = "rgba(16, 185, 129, 0.4)";
        }

        if (item.type === "earthquake") iconSymbol = "🏚️";
        if (item.type === "cyclone") iconSymbol = "🌀";
        if (item.type === "flood") iconSymbol = "🌊";
        if (item.type === "wildfire") iconSymbol = "🔥";
        if (item.type === "tsunami") iconSymbol = "🌊";

        // Create Custom HTML Marker with Ping Pulse Animation
        const customIcon = L.divIcon({
            className: "hazard-pulse-marker",
            html: `
                <div class="pulse-ring" style="background-color: ${ringColor};"></div>
                <div class="core-pin" style="background-color: ${pinColor};">${iconSymbol}</div>
            `,
            iconSize: [38, 38],
            iconAnchor: [19, 19]
        });

        const marker = L.marker([item.lat, item.lng], { icon: customIcon }).addTo(mapInstance);

        const popupContent = `
            <div style="min-width: 220px; font-family: inherit;">
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px;">
                    <span style="font-size: 10px; font-weight: 800; text-transform: uppercase; padding: 2px 6px; border-radius: 4px; background: ${pinColor}; color: white;">
                        ${item.severity.toUpperCase()}
                    </span>
                    <span style="font-size: 10px; opacity: 0.7;">${item.time}</span>
                </div>
                <h4 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; color: #fff;">${item.title}</h4>
                <div style="font-size: 11px; color: #94a3b8; margin-bottom: 6px;">📍 ${item.location}</div>
                <div style="font-size: 11px; background: rgba(255,255,255,0.06); padding: 6px; border-radius: 6px; margin-bottom: 6px;">
                    <div><strong>Parameter:</strong> ${item.magnitude}</div>
                    <div><strong>Status:</strong> ${item.status}</div>
                </div>
                <p style="font-size: 11px; line-height: 1.4; color: #cbd5e1; margin: 0;">${item.advisory}</p>
            </div>
        `;

        marker.bindPopup(popupContent);
        mapMarkers.push(marker);
    });
}

function renderIncidentFeed() {
    const list = document.getElementById("incidentFeedList");
    if (!list) return;

    list.innerHTML = MAP_HAZARDS.map(item => {
        let badgeBg = "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20";
        if (item.severity === "Watch") {
            badgeBg = "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
        } else if (item.severity === "Advisory") {
            badgeBg = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
        }

        return `
            <div class="incident-card p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition cursor-pointer" onclick="focusIncidentOnMap(${item.lat}, ${item.lng})">
                <div class="flex items-center justify-between text-[11px] mb-1">
                    <span class="px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${badgeBg}">
                        ${item.severity}
                    </span>
                    <span class="text-slate-400 font-mono">${item.time}</span>
                </div>
                <h4 class="font-bold text-xs text-slate-800 dark:text-slate-100">${item.title}</h4>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">📍 ${item.location}</div>
                <div class="text-[11px] text-slate-600 dark:text-slate-300 mt-1 font-mono bg-slate-50 dark:bg-slate-800/60 px-2 py-1 rounded">
                    ${item.magnitude} • ${item.status}
                </div>
            </div>
        `;
    }).join("");
}

function focusIncidentOnMap(lat, lng) {
    if (!mapInstance) return;
    mapInstance.flyTo([lat, lng], 6, {
        animate: true,
        duration: 1.2
    });

    // Find marker and open popup
    const targetMarker = mapMarkers.find(m => {
        const pos = m.getLatLng();
        return Math.abs(pos.lat - lat) < 0.01 && Math.abs(pos.lng - lng) < 0.01;
    });

    if (targetMarker) {
        setTimeout(() => targetMarker.openPopup(), 1200);
    }
}
