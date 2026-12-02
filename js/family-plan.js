/**
 * Household Disaster & Evacuation Plan Generator
 */

const FAMILY_PLAN_STORAGE_KEY = "resiliencehub_family_plan_data";

function initFamilyPlan() {
    loadFamilyPlan();
    bindFamilyPlanEvents();
}

function loadFamilyPlan() {
    try {
        const saved = localStorage.getItem(FAMILY_PLAN_STORAGE_KEY);
        if (saved) {
            const data = JSON.parse(saved);
            const setVal = (id, val) => {
                const el = document.getElementById(id);
                if (el && val) el.value = val;
            };

            setVal("fpFamilyName", data.familyName);
            setVal("fpHomeAddress", data.homeAddress);
            setVal("fpNearMeeting", data.nearMeeting);
            setVal("fpFarMeeting", data.farMeeting);
            setVal("fpLocalContact", data.localContact);
            setVal("fpOutContact", data.outContact);
            setVal("fpMedicalNotes", data.medicalNotes);
            setVal("fpUtilitiesNotes", data.utilitiesNotes);

            // If there was saved data, show pocket card preview
            updatePocketCardPreview(data);
        }
    } catch (e) {
        console.warn("Unable to load family plan from localStorage:", e);
    }
}

function saveFamilyPlan() {
    const getVal = (id) => (document.getElementById(id)?.value || "").trim();

    const planData = {
        familyName: getVal("fpFamilyName") || "Household Emergency Card",
        homeAddress: getVal("fpHomeAddress") || "Not specified",
        nearMeeting: getVal("fpNearMeeting") || "Primary neighborhood landmark",
        farMeeting: getVal("fpFarMeeting") || "Out-of-town community center",
        localContact: getVal("fpLocalContact") || "Local contact not specified",
        outContact: getVal("fpOutContact") || "Out-of-town relative",
        medicalNotes: getVal("fpMedicalNotes") || "None noted",
        utilitiesNotes: getVal("fpUtilitiesNotes") || "Main shutoff locations"
    };

    try {
        localStorage.setItem(FAMILY_PLAN_STORAGE_KEY, JSON.stringify(planData));
        updatePocketCardPreview(planData);
        alert("Family Evacuation Plan successfully saved to your browser! Pocket card updated.");
    } catch (e) {
        console.error("Failed to save family plan:", e);
    }
}

function updatePocketCardPreview(data) {
    const previewContainer = document.getElementById("pocketCardPreview");
    if (!previewContainer) return;

    previewContainer.classList.remove("hidden");

    const setText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    };

    setText("cardHousehold", data.familyName);
    setText("cardLocalContact", data.localContact);
    setText("cardOutContact", data.outContact);
    setText("cardMeet1", data.nearMeeting);
    setText("cardMeet2", data.farMeeting);
}

function bindFamilyPlanEvents() {
    const saveBtn = document.getElementById("saveFamilyPlanBtn");
    if (saveBtn) {
        saveBtn.addEventListener("click", saveFamilyPlan);
    }

    const printBtn = document.getElementById("printPocketCardBtn");
    if (printBtn) {
        printBtn.addEventListener("click", () => {
            const previewContainer = document.getElementById("pocketCardPreview");
            if (previewContainer && previewContainer.classList.contains("hidden")) {
                saveFamilyPlan();
            }
            window.print();
        });
    }
}
