/**
 * Emergency SOS Toolkit, Web Audio Acoustic Siren, Morse Strobe, GPS Beacon & Directory
 */

let audioCtx = null;
let sirenOscillator = null;
let sirenGain = null;
let sirenTimer = null;
let isSirenPlaying = false;

let strobeInterval = null;
let isStrobeActive = false;

function initEmergencyToolkit() {
    initClock();
    initSirenControls();
    initStrobeControls();
    initGpsControls();
    initHelplinesDirectory();
    initSosModal();
}

/**
 * Live UTC and Local Clock
 */
function initClock() {
    const clockEl = document.getElementById("liveClockDisplay");
    if (!clockEl) return;

    function update() {
        const now = new Date();
        const utcStr = now.toUTCString().split(" ")[4];
        clockEl.textContent = `UTC ${utcStr}`;
    }

    update();
    setInterval(update, 1000);
}

/**
 * Web Audio Acoustic Rescue Siren / Whistle Synthesizer
 */
function initSirenControls() {
    const quickBtn = document.getElementById("quickSirenToggle");
    const modalBtn = document.getElementById("modalSirenBtn");

    if (quickBtn) {
        quickBtn.addEventListener("click", toggleSiren);
    }
    if (modalBtn) {
        modalBtn.addEventListener("click", toggleSiren);
    }
}

function toggleSiren() {
    if (isSirenPlaying) {
        stopSiren();
    } else {
        startSiren();
    }
}

function startSiren() {
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
            alert("Web Audio API is not supported in this browser.");
            return;
        }

        if (!audioCtx) {
            audioCtx = new AudioContextClass();
        }

        if (audioCtx.state === "suspended") {
            audioCtx.resume();
        }

        sirenOscillator = audioCtx.createOscillator();
        sirenGain = audioCtx.createGain();

        sirenOscillator.type = "sawtooth";
        sirenGain.gain.setValueAtTime(0.3, audioCtx.currentTime);

        sirenOscillator.connect(sirenGain);
        sirenGain.connect(audioCtx.destination);

        let freq = 750;
        let rising = true;

        sirenOscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
        sirenOscillator.start();

        sirenTimer = setInterval(() => {
            if (!isSirenPlaying) return;
            if (rising) {
                freq += 35;
                if (freq >= 1250) rising = false;
            } else {
                freq -= 35;
                if (freq <= 750) rising = true;
            }
            if (sirenOscillator && audioCtx) {
                sirenOscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
            }
        }, 30);

        isSirenPlaying = true;
        updateSirenUI(true);

    } catch (e) {
        console.error("Failed to start acoustic siren:", e);
    }
}

function stopSiren() {
    if (sirenTimer) {
        clearInterval(sirenTimer);
        sirenTimer = null;
    }

    if (sirenOscillator) {
        try {
            sirenOscillator.stop();
            sirenOscillator.disconnect();
        } catch (e) {}
        sirenOscillator = null;
    }

    isSirenPlaying = false;
    updateSirenUI(false);
}

function updateSirenUI(playing) {
    const quickBtn = document.getElementById("quickSirenToggle");
    const modalBtn = document.getElementById("modalSirenBtn");
    const modalLabel = document.getElementById("modalSirenLabel");
    const waveBar = document.getElementById("soundWaveBar");

    if (quickBtn) {
        quickBtn.innerHTML = playing
            ? `<i data-lucide="square" class="w-3.5 h-3.5"></i><span>STOP</span>`
            : `<i data-lucide="play" class="w-3.5 h-3.5"></i><span>SIREN</span>`;
        quickBtn.className = playing
            ? "px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 border border-red-500 text-red-400 transition flex items-center gap-1 animate-pulse"
            : "px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-500 text-white transition flex items-center gap-1";
    }

    if (modalBtn) {
        modalBtn.className = playing
            ? "px-4 py-2 bg-slate-950 border border-red-500 text-red-400 font-bold rounded-xl text-xs transition flex items-center gap-1.5 animate-pulse"
            : "px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5";
    }

    if (modalLabel) {
        modalLabel.textContent = playing ? "STOP SIREN" : "START SIREN";
    }

    if (waveBar) {
        if (playing) waveBar.classList.remove("hidden");
        else waveBar.classList.add("hidden");
    }

    if (window.lucide) {
        lucide.createIcons();
    }
}

/**
 * Screen Morse Code SOS Strobe Light
 */
function initStrobeControls() {
    const quickStrobe = document.getElementById("quickStrobeToggle");
    const modalStrobe = document.getElementById("modalStrobeBtn");
    const strobeOverlay = document.getElementById("strobeOverlay");

    if (quickStrobe) quickStrobe.addEventListener("click", startStrobe);
    if (modalStrobe) modalStrobe.addEventListener("click", startStrobe);

    if (strobeOverlay) {
        strobeOverlay.addEventListener("click", stopStrobe);
    }
}

function startStrobe() {
    const overlay = document.getElementById("strobeOverlay");
    const codeText = document.getElementById("strobeCodeText");
    if (!overlay) return;

    overlay.classList.remove("hidden");
    overlay.classList.add("flex");
    isStrobeActive = true;

    // Standard Morse SOS sequence: 3 short (200ms), 3 long (600ms), 3 short (200ms)
    const morsePattern = [
        { on: 200, off: 200, label: "·" },
        { on: 200, off: 200, label: "· ·" },
        { on: 200, off: 400, label: "· · · (S)" },
        { on: 600, off: 200, label: "—" },
        { on: 600, off: 200, label: "— —" },
        { on: 600, off: 400, label: "— — — (O)" },
        { on: 200, off: 200, label: "·" },
        { on: 200, off: 200, label: "· ·" },
        { on: 200, off: 1000, label: "· · · (S)" },
    ];

    let step = 0;

    function runStep() {
        if (!isStrobeActive) return;

        const current = morsePattern[step];
        if (codeText) codeText.textContent = `SOS: ${current.label}`;

        // Turn screen White
        overlay.classList.remove("bg-black");
        overlay.classList.add("bg-white");
        if (codeText) codeText.classList.replace("text-white", "text-black");

        setTimeout(() => {
            if (!isStrobeActive) return;

            // Turn screen Black
            overlay.classList.remove("bg-white");
            overlay.classList.add("bg-black");
            if (codeText) codeText.classList.replace("text-black", "text-white");

            setTimeout(() => {
                if (!isStrobeActive) return;
                step = (step + 1) % morsePattern.length;
                runStep();
            }, current.off);

        }, current.on);
    }

    runStep();
}

function stopStrobe() {
    isStrobeActive = false;
    const overlay = document.getElementById("strobeOverlay");
    if (overlay) {
        overlay.classList.add("hidden");
        overlay.classList.remove("flex", "bg-white");
        overlay.classList.add("bg-black");
    }
}

/**
 * GPS Beacon & Location Acquisition
 */
function initGpsControls() {
    const locateBtn = document.getElementById("quickGpsBtn");
    const coordsText = document.getElementById("gpsCoordsText");
    const shareBox = document.getElementById("gpsShareBox");
    const shareInput = document.getElementById("gpsShareInput");
    const copyBtn = document.getElementById("copyGpsBtn");

    if (locateBtn) {
        locateBtn.addEventListener("click", () => {
            if (!navigator.geolocation) {
                alert("Geolocation is not supported by your browser.");
                return;
            }

            coordsText.textContent = "Acquiring GPS fix from satellite...";

            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const lat = pos.coords.latitude.toFixed(5);
                    const lng = pos.coords.longitude.toFixed(5);
                    const acc = Math.round(pos.coords.accuracy);

                    coordsText.textContent = `Lat: ${lat}, Lng: ${lng} (±${acc}m)`;
                    if (shareBox && shareInput) {
                        shareBox.classList.remove("hidden");
                        shareInput.value = `EMERGENCY RESCUE: I need help at Lat: ${lat}, Lng: ${lng} (Accuracy: ${acc}m) https://maps.google.com/?q=${lat},${lng}`;
                    }
                },
                (err) => {
                    coordsText.textContent = "Location access denied / unavailable.";
                    console.warn("Geolocation error:", err);
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        });
    }

    if (copyBtn && shareInput) {
        copyBtn.addEventListener("click", () => {
            shareInput.select();
            navigator.clipboard.writeText(shareInput.value).then(() => {
                copyBtn.textContent = "Copied!";
                setTimeout(() => copyBtn.textContent = "Copy", 2000);
            });
        });
    }
}

/**
 * Helplines Directory & Country Switcher
 */
function initHelplinesDirectory() {
    const select = document.getElementById("countryHotlineSelect");
    const container = document.getElementById("helplinesContainer");

    function renderCountry(code) {
        if (!container) return;
        const list = EMERGENCY_CONTACTS[code] || EMERGENCY_CONTACTS.global;

        container.innerHTML = list.map(item => {
            return `
                <div class="p-5 rounded-2xl ${
                    item.highlight
                        ? "bg-gradient-to-br from-red-500/10 via-rose-500/5 to-transparent border border-red-500/30 dark:border-red-500/30"
                        : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                } shadow-sm space-y-3 flex flex-col justify-between">
                    <div>
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Emergency Service</span>
                            <i data-lucide="${item.icon}" class="w-4 h-4 text-red-500"></i>
                        </div>
                        <h4 class="font-bold text-sm text-slate-900 dark:text-white">${item.name}</h4>
                        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${item.desc}</p>
                    </div>
                    <div class="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span class="font-mono font-black text-lg text-red-600 dark:text-red-400">${item.number}</span>
                        <a href="tel:${item.number.replace(/[^0-9+]/g, '')}" class="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-1 transition">
                            <i data-lucide="phone" class="w-3.5 h-3.5"></i>
                            <span>Call</span>
                        </a>
                    </div>
                </div>
            `;
        }).join("");

        if (window.lucide) lucide.createIcons();
    }

    if (select) {
        select.addEventListener("change", (e) => renderCountry(e.target.value));
        renderCountry(select.value);
    }
}

/**
 * SOS Command Center Modal
 */
function initSosModal() {
    const openBtn = document.getElementById("sosEmergencyBtn");
    const closeBtn = document.getElementById("closeSosModal");
    const modal = document.getElementById("sosModal");

    if (openBtn && modal) {
        openBtn.addEventListener("click", () => {
            modal.classList.remove("hidden");
        });
    }

    if (closeBtn && modal) {
        closeBtn.addEventListener("click", () => {
            modal.classList.add("hidden");
        });
    }

    // Close on backdrop click
    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                modal.classList.add("hidden");
            }
        });
    }
}
