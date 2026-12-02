/**
 * ResilienceHub - Main JavaScript Client Logic
 * Web Audio Siren, Geolocation Fix, Clock & Service Worker Registration
 */

// Web Audio API Acoustic Siren Synthesizer
let audioCtx = null;
let sirenOsc = null;
let sirenTimer = null;
let isSirenActive = false;

function toggleWebSiren() {
    if (isSirenActive) {
        stopWebSiren();
    } else {
        startWebSiren();
    }
}

function startWebSiren() {
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!audioCtx) audioCtx = new AudioContextClass();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        sirenOsc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(0.25, audioCtx.currentTime);

        sirenOsc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        sirenOsc.type = 'sawtooth';

        let freq = 750;
        let rising = true;
        sirenOsc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        sirenOsc.start();

        sirenTimer = setInterval(() => {
            freq += rising ? 45 : -45;
            if (freq >= 1350) rising = false;
            if (freq <= 750) rising = true;
            if (sirenOsc && audioCtx) {
                sirenOsc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            }
        }, 30);

        isSirenActive = true;
        updateSirenLabels("STOP SIREN", true);
    } catch (e) {
        console.error("Audio siren error:", e);
    }
}

function stopWebSiren() {
    if (sirenTimer) {
        clearInterval(sirenTimer);
        sirenTimer = null;
    }
    if (sirenOsc) {
        try { sirenOsc.stop(); sirenOsc.disconnect(); } catch (e) {}
        sirenOsc = null;
    }
    isSirenActive = false;
    updateSirenLabels("START SIREN", false);
}

function updateSirenLabels(text, isRunning) {
    const heroBtn = document.getElementById('heroSirenText');
    const modalBtn = document.getElementById('modalSirenText');
    if (heroBtn) heroBtn.textContent = isRunning ? "STOP" : "SIREN";
    if (modalBtn) modalBtn.textContent = text;
}

// GPS Location Acquisition
let currentFixCoords = "";

function acquireModalGps() {
    const display = document.getElementById('modalGpsDisplay');
    const heroDisplay = document.getElementById('heroGpsText');
    const btn = document.getElementById('modalGpsBtnText');

    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
    }

    if (display) display.textContent = "Acquiring satellite lock...";
    if (heroDisplay) heroDisplay.textContent = "Acquiring satellite fix...";

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const lat = pos.coords.latitude.toFixed(4);
            const lng = pos.coords.longitude.toFixed(4);
            const acc = Math.round(pos.coords.accuracy);

            currentFixCoords = `EMERGENCY SOS: Location Lat: ${lat}, Lng: ${lng} (±${acc}m) https://maps.google.com/?q=${lat},${lng}`;

            if (display) display.textContent = `📍 Lat: ${lat}, Lng: ${lng} (±${acc}m)`;
            if (heroDisplay) heroDisplay.textContent = `📍 Lat ${lat}, Lng ${lng}`;

            navigator.clipboard.writeText(currentFixCoords);
            if (btn) btn.textContent = "COPIED!";
            setTimeout(() => { if (btn) btn.textContent = "LOCATE"; }, 2500);
        },
        (err) => {
            if (display) display.textContent = "Location access denied.";
            if (heroDisplay) heroDisplay.textContent = "Location access denied.";
        },
        { enableHighAccuracy: true, timeout: 8000 }
    );
}

// Live Clock
function initLiveClock() {
    const el = document.getElementById('heroClock');
    setInterval(() => {
        const now = new Date();
        if (el) el.textContent = now.toTimeString().split(' ')[0];
    }, 1000);
}

// Register PWA Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/static/service-worker.js')
            .then(reg => console.log('PWA ServiceWorker registered with scope:', reg.scope))
            .catch(err => console.log('PWA ServiceWorker registration skipped:', err));
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initLiveClock();
});
