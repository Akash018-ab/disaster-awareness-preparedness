/**
 * 72-Hour "Go-Bag" Survival Kit Inventory Builder & Readiness Calculator
 */

const KIT_STORAGE_KEY = "resiliencehub_survival_kit_state";

let kitState = {
    adults: 2,
    children: 1,
    pets: 0,
    checkedItems: {},
    currentCategory: "all"
};

function initSurvivalKit() {
    loadKitState();
    renderFamilyCounters();
    renderSurvivalItems();
    updateReadinessScore();
    bindKitEvents();
}

function loadKitState() {
    try {
        const saved = localStorage.getItem(KIT_STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            kitState.adults = parsed.adults ?? 2;
            kitState.children = parsed.children ?? 1;
            kitState.pets = parsed.pets ?? 0;
            kitState.checkedItems = parsed.checkedItems || {};
        }
    } catch (e) {
        console.warn("Unable to load kit state from localStorage:", e);
    }
}

function saveKitState() {
    try {
        localStorage.setItem(KIT_STORAGE_KEY, JSON.stringify({
            adults: kitState.adults,
            children: kitState.children,
            pets: kitState.pets,
            checkedItems: kitState.checkedItems
        }));
    } catch (e) {
        console.warn("Unable to save kit state to localStorage:", e);
    }
}

function bindKitEvents() {
    // Household +/- buttons
    const countBtns = document.querySelectorAll(".kit-count-btn");
    countBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const target = btn.dataset.target;
            const delta = parseInt(btn.dataset.delta, 10);
            
            if (target === "adults") {
                kitState.adults = Math.max(1, Math.min(10, kitState.adults + delta));
            } else if (target === "children") {
                kitState.children = Math.max(0, Math.min(10, kitState.children + delta));
            } else if (target === "pets") {
                kitState.pets = Math.max(0, Math.min(5, kitState.pets + delta));
            }

            renderFamilyCounters();
            renderSurvivalItems();
            saveKitState();
        });
    });

    // Category Filter Pills
    const filterPills = document.querySelectorAll(".kit-cat-pill");
    filterPills.forEach(pill => {
        pill.addEventListener("click", () => {
            filterPills.forEach(p => {
                p.classList.remove("active", "bg-amber-500", "text-white");
                p.classList.add("bg-slate-100", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300");
            });
            pill.classList.add("active", "bg-amber-500", "text-white");
            pill.classList.remove("bg-slate-100", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300");

            kitState.currentCategory = pill.dataset.category;
            renderSurvivalItems();
        });
    });

    // Reset Button
    const resetBtn = document.getElementById("resetKitBtn");
    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            if (confirm("Reset survival kit checklist? All checked items will be cleared.")) {
                kitState.checkedItems = {};
                saveKitState();
                renderSurvivalItems();
                updateReadinessScore();
            }
        });
    }

    // Print Checklist Button
    const printBtn = document.getElementById("printKitBtn");
    if (printBtn) {
        printBtn.addEventListener("click", () => {
            window.print();
        });
    }
}

function renderFamilyCounters() {
    const adultsEl = document.getElementById("kitAdultsCount");
    const childrenEl = document.getElementById("kitChildrenCount");
    const petsEl = document.getElementById("kitPetsCount");
    const waterEl = document.getElementById("calculatedWater");

    if (adultsEl) adultsEl.textContent = kitState.adults;
    if (childrenEl) childrenEl.textContent = kitState.children;
    if (petsEl) petsEl.textContent = kitState.pets;

    // Water formula: 1 gallon per person per day for 3 days = (Adults + Children) * 3 gal + (Pets * 1.5 gal)
    const totalPeople = kitState.adults + kitState.children;
    const gallons = (totalPeople * 3) + (kitState.pets * 1.5);
    const liters = Math.round(gallons * 3.785);

    if (waterEl) {
        waterEl.textContent = `${gallons} Gallons (${liters} Liters)`;
    }
}

function renderSurvivalItems() {
    const container = document.getElementById("survivalItemsContainer");
    if (!container) return;

    const filtered = (kitState.currentCategory === "all")
        ? SURVIVAL_KIT_ITEMS
        : SURVIVAL_KIT_ITEMS.filter(item => item.category === kitState.currentCategory);

    container.innerHTML = filtered.map(item => {
        const isChecked = !!kitState.checkedItems[item.id];
        let priorityBadge = "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20";
        if (item.priority === "High") {
            priorityBadge = "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
        } else if (item.priority === "Medium") {
            priorityBadge = "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20";
        }

        // Calculate quantity scaled with family members
        let qtyDisplay = item.defaultQty;
        if (item.familyScalable) {
            const people = kitState.adults + kitState.children;
            if (item.id === "item_water") {
                const gal = (people * 3) + (kitState.pets * 1.5);
                qtyDisplay = `${gal} Gal (${Math.round(gal * 3.785)}L)`;
            } else if (item.id === "item_masks" || item.id === "item_whistle" || item.id === "item_blankets") {
                qtyDisplay = `${people} Units`;
            }
        }

        return `
            <label class="survival-item flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                isChecked
                    ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800"
                    : "bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
            }">
                <div class="flex items-center gap-3">
                    <input type="checkbox" class="w-4 h-4 rounded text-emerald-600 border-slate-300 dark:border-slate-700 focus:ring-emerald-500 kit-checkbox" data-item-id="${item.id}" ${isChecked ? "checked" : ""}>
                    <div>
                        <div class="text-xs sm:text-sm font-semibold ${isChecked ? "line-through text-slate-400 dark:text-slate-500" : "text-slate-800 dark:text-slate-100"}">
                            ${item.name}
                        </div>
                        <div class="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                            Required: <strong class="text-slate-700 dark:text-slate-300">${qtyDisplay}</strong>
                        </div>
                    </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${priorityBadge}">
                        ${item.priority}
                    </span>
                </div>
            </label>
        `;
    }).join("");

    // Bind checkbox change handlers
    const checkboxes = container.querySelectorAll(".kit-checkbox");
    checkboxes.forEach(cb => {
        cb.addEventListener("change", (e) => {
            const id = e.target.dataset.itemId;
            kitState.checkedItems[id] = e.target.checked;
            saveKitState();
            renderSurvivalItems();
            updateReadinessScore();
        });
    });
}

function updateReadinessScore() {
    const totalItems = SURVIVAL_KIT_ITEMS.length;
    const checkedCount = Object.values(kitState.checkedItems).filter(Boolean).length;
    const percent = Math.round((checkedCount / totalItems) * 100);

    const percentEl = document.getElementById("readinessPercent");
    const barEl = document.getElementById("readinessProgressBar");
    const summaryEl = document.getElementById("kitCheckedSummary");
    const statusTextEl = document.getElementById("readinessStatusText");

    if (percentEl) percentEl.textContent = `${percent}%`;
    if (barEl) barEl.style.width = `${percent}%`;
    if (summaryEl) summaryEl.textContent = `${checkedCount} of ${totalItems} items packed`;

    if (statusTextEl) {
        if (percent < 30) {
            statusTextEl.textContent = "Critical Risk (Unprepared)";
            statusTextEl.className = "font-bold text-red-500";
        } else if (percent < 75) {
            statusTextEl.textContent = "Partial Readiness";
            statusTextEl.className = "font-bold text-amber-500";
        } else if (percent < 100) {
            statusTextEl.textContent = "High Preparedness";
            statusTextEl.className = "font-bold text-emerald-500";
        } else {
            statusTextEl.textContent = "100% Disaster Resilient!";
            statusTextEl.className = "font-bold text-emerald-600 dark:text-emerald-400";
        }
    }
}
