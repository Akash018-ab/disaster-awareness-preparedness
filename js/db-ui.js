/**
 * ResilienceHub - Offline Database UI & Local Incident Ledger Controller
 */

async function initDatabaseUI() {
    if (!window.disasterDB) return;

    try {
        await window.disasterDB.init();
        console.log("Offline IndexedDB initialized successfully.");
    } catch (e) {
        console.error("IndexedDB startup error:", e);
    }

    renderIncidentLedger();
    updateDbStats();
    bindDbEvents();
}

/**
 * Render all reports from IndexedDB into the Offline Ledger Table
 */
async function renderIncidentLedger() {
    const listContainer = document.getElementById("dbIncidentList");
    const countBadge = document.getElementById("dbReportCountBadge");
    if (!listContainer) return;

    try {
        const reports = await window.disasterDB.getAll("incident_reports");
        if (countBadge) countBadge.textContent = `${reports.length} Records`;

        if (reports.length === 0) {
            listContainer.innerHTML = `
                <div class="p-8 text-center text-slate-500 border border-dashed border-slate-700 rounded-2xl">
                    <span class="text-3xl block mb-2">📂</span>
                    <div class="font-bold text-sm text-slate-400">Offline Database Ledger Empty</div>
                    <p class="text-xs mt-1">No emergency incidents or survivor reports logged locally yet.</p>
                </div>
            `;
            return;
        }

        // Sort descending by timestamp
        reports.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        listContainer.innerHTML = reports.map(r => {
            let urgencyColor = "border-red-500/40 bg-red-500/10 text-red-400";
            if (r.urgency === "Urgent Support Needed") {
                urgencyColor = "border-amber-500/40 bg-amber-500/10 text-amber-400";
            } else if (r.urgency === "Informational Advisory") {
                urgencyColor = "border-blue-500/40 bg-blue-500/10 text-blue-400";
            }

            const formattedTime = new Date(r.timestamp).toLocaleString();

            return `
                <div class="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition space-y-3">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${urgencyColor}">
                                ${r.urgency}
                            </span>
                            <span class="text-[10px] text-slate-500 font-mono">ID: ${r.id}</span>
                        </div>
                        <span class="text-[10px] text-slate-400 font-mono">${formattedTime}</span>
                    </div>

                    <div>
                        <h4 class="font-bold text-sm text-white">${r.title}</h4>
                        <div class="text-xs text-slate-400 mt-0.5">📍 ${r.location} <span class="font-mono text-emerald-400">(${r.coords || 'No GPS'})</span></div>
                        <p class="text-xs text-slate-300 mt-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 leading-relaxed font-sans">${r.description}</p>
                    </div>

                    <div class="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                        <div>
                            <span>Reported by: <strong class="text-slate-200">${r.reporterName || 'Anonymous'}</strong></span>
                            ${r.contactPhone ? `<span class="ml-2 font-mono text-slate-300">(${r.contactPhone})</span>` : ''}
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="text-[10px] font-mono text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/30">
                                🔒 ${r.syncStatus}
                            </span>
                            <button onclick="deleteIncidentRecord('${r.id}')" class="text-red-400 hover:text-red-300 font-bold p-1" title="Delete Record">
                                🗑️
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join("");

    } catch (e) {
        console.error("Failed to render incident ledger:", e);
    }
}

/**
 * Handle new incident submission to IndexedDB
 */
async function handleNewIncidentSubmit(e) {
    e.preventDefault();

    const title = document.getElementById("dbIncidentTitle").value.trim();
    const hazardType = document.getElementById("dbHazardTypeSelect").value;
    const urgency = document.getElementById("dbUrgencySelect").value;
    const location = document.getElementById("dbLocationText").value.trim();
    const coords = document.getElementById("dbCoordsInput").value.trim();
    const description = document.getElementById("dbDescText").value.trim();
    const reporterName = document.getElementById("dbReporterName").value.trim();
    const contactPhone = document.getElementById("dbContactPhone").value.trim();

    if (!title || !location || !description) {
        alert("Please fill in Title, Location, and Situation Description.");
        return;
    }

    const newRecord = {
        id: "INC-" + Date.now().toString(36).toUpperCase(),
        hazardType,
        urgency,
        title,
        location,
        coords: coords || "Coordinates Pending",
        description,
        reporterName: reporterName || "Anonymous Survivor",
        contactPhone: contactPhone || "Radio Monitor",
        timestamp: new Date().toISOString(),
        syncStatus: "LOCALLY_STORED"
    };

    try {
        await window.disasterDB.put("incident_reports", newRecord);
        alert(`Incident report ${newRecord.id} saved securely to local offline IndexedDB!`);
        document.getElementById("newIncidentForm").reset();
        renderIncidentLedger();
        updateDbStats();
    } catch (e) {
        alert("Failed to write to local database: " + e.message);
    }
}

/**
 * Delete a specific record from IndexedDB
 */
async function deleteIncidentRecord(id) {
    if (confirm(`Permanently remove record ${id} from local database?`)) {
        await window.disasterDB.delete("incident_reports", id);
        renderIncidentLedger();
        updateDbStats();
    }
}

/**
 * Update Database Metrics & Storage Footprint
 */
async function updateDbStats() {
    if (!window.disasterDB) return;

    try {
        const incidentCount = await window.disasterDB.count("incident_reports");
        const stats = await window.disasterDB.getStorageStats();

        const countEl = document.getElementById("dbStatIncidents");
        const storageEl = document.getElementById("dbStatStorage");

        if (countEl) countEl.textContent = incidentCount;
        if (storageEl) storageEl.textContent = `${stats.usageKB} KB`;
    } catch (e) {
        console.warn("Storage stats unavailable:", e);
    }
}

/**
 * Bind DB Buttons & Form Listeners
 */
function bindDbEvents() {
    const form = document.getElementById("newIncidentForm");
    if (form) {
        form.addEventListener("submit", handleNewIncidentSubmit);
    }

    // Auto-fetch GPS button in Incident form
    const autoGpsBtn = document.getElementById("dbAutoGpsBtn");
    if (autoGpsBtn) {
        autoGpsBtn.addEventListener("click", () => {
            const coordsInput = document.getElementById("dbCoordsInput");
            if (!navigator.geolocation) {
                alert("Geolocation is not supported by your browser.");
                return;
            }
            autoGpsBtn.textContent = "Acquiring...";
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    coordsInput.value = `Lat: ${pos.coords.latitude.toFixed(5)}, Lng: ${pos.coords.longitude.toFixed(5)} (±${Math.round(pos.coords.accuracy)}m)`;
                    autoGpsBtn.textContent = "📍 Locked!";
                    setTimeout(() => autoGpsBtn.textContent = "Auto GPS", 2000);
                },
                (err) => {
                    alert("Unable to fetch location: " + err.message);
                    autoGpsBtn.textContent = "Auto GPS";
                }
            );
        });
    }

    // Export Database Button
    const exportBtn = document.getElementById("dbExportBackupBtn");
    if (exportBtn) {
        exportBtn.addEventListener("click", async () => {
            try {
                const jsonDump = await window.disasterDB.exportDatabaseJSON();
                const blob = new Blob([jsonDump], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `ResilienceHub_Emergency_Backup_${new Date().toISOString().slice(0, 10)}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            } catch (e) {
                alert("Database export error: " + e.message);
            }
        });
    }

    // Import Database File
    const importInput = document.getElementById("dbImportFileInput");
    if (importInput) {
        importInput.addEventListener("change", async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = async (evt) => {
                try {
                    await window.disasterDB.importDatabaseJSON(evt.target.result);
                    alert("Database backup successfully restored into local IndexedDB!");
                    renderIncidentLedger();
                    updateDbStats();
                } catch (err) {
                    alert("Failed to parse database file: " + err.message);
                }
            };
            reader.readAsText(file);
        });
    }
}
