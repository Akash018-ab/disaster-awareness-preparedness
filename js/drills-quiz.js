/**
 * Disaster Decision Drill Simulator & Knowledge Evaluation Engine
 */

let currentQuestionIndex = 0;
let userScore = 0;
let hasAnsweredCurrent = false;

function initDrillsQuiz() {
    renderCurrentQuestion();
    bindQuizEvents();
}

function bindQuizEvents() {
    const nextBtn = document.getElementById("quizNextBtn");
    if (nextBtn) {
        nextBtn.addEventListener("click", () => {
            if (currentQuestionIndex < DRILL_SCENARIOS.length - 1) {
                currentQuestionIndex++;
                hasAnsweredCurrent = false;
                renderCurrentQuestion();
            } else {
                renderQuizResults();
            }
        });
    }

    const restartBtn = document.getElementById("quizRestartBtn");
    if (restartBtn) {
        restartBtn.addEventListener("click", () => {
            currentQuestionIndex = 0;
            userScore = 0;
            hasAnsweredCurrent = false;
            updateScoreDisplay();
            renderCurrentQuestion();
        });
    }
}

function updateScoreDisplay() {
    const scoreEl = document.getElementById("quizScoreDisplay");
    if (scoreEl) {
        scoreEl.textContent = `${userScore} pts`;
    }
}

function renderCurrentQuestion() {
    const scenario = DRILL_SCENARIOS[currentQuestionIndex];
    if (!scenario) return;

    // Update Progress Title
    const progressEl = document.getElementById("quizProgressTitle");
    if (progressEl) {
        progressEl.textContent = `Scenario ${currentQuestionIndex + 1} of ${DRILL_SCENARIOS.length}`;
    }

    // Question Text
    const qTextEl = document.getElementById("quizQuestionText");
    if (qTextEl) {
        qTextEl.textContent = scenario.question;
    }

    // Next Button State
    const nextBtn = document.getElementById("quizNextBtn");
    if (nextBtn) {
        nextBtn.disabled = true;
        nextBtn.querySelector("span").textContent = (currentQuestionIndex === DRILL_SCENARIOS.length - 1) ? "View Final Assessment" : "Next Scenario";
    }

    // Hide Feedback Box
    const feedbackBox = document.getElementById("quizFeedbackBox");
    if (feedbackBox) {
        feedbackBox.classList.add("hidden");
        feedbackBox.innerHTML = "";
    }

    // Render Options
    const optionsContainer = document.getElementById("quizOptionsContainer");
    if (!optionsContainer) return;

    optionsContainer.innerHTML = scenario.options.map((option, idx) => {
        return `
            <button class="quiz-option-btn w-full text-left p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium transition text-slate-800 dark:text-slate-100 flex items-start gap-3" data-option-index="${idx}">
                <span class="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    ${String.fromCharCode(65 + idx)}
                </span>
                <span class="flex-grow">${option}</span>
            </button>
        `;
    }).join("");

    // Bind option click handlers
    const optionBtns = optionsContainer.querySelectorAll(".quiz-option-btn");
    optionBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            if (hasAnsweredCurrent) return;
            hasAnsweredCurrent = true;

            const selectedIdx = parseInt(btn.dataset.optionIndex, 10);
            handleOptionSelect(selectedIdx, scenario, optionBtns);
        });
    });
}

function handleOptionSelect(selectedIndex, scenario, optionButtons) {
    const isCorrect = (selectedIndex === scenario.correctIndex);
    const feedbackBox = document.getElementById("quizFeedbackBox");
    const nextBtn = document.getElementById("quizNextBtn");

    if (isCorrect) {
        userScore += 20;
        updateScoreDisplay();
    }

    // Style the options
    optionButtons.forEach((btn, idx) => {
        btn.disabled = true;
        btn.classList.remove("hover:bg-slate-100", "dark:hover:bg-slate-800");

        if (idx === scenario.correctIndex) {
            btn.classList.add("border-emerald-500", "bg-emerald-50", "dark:bg-emerald-950/40", "text-emerald-900", "dark:text-emerald-200");
            btn.querySelector("span:first-child").classList.add("bg-emerald-500", "text-white");
        } else if (idx === selectedIndex && !isCorrect) {
            btn.classList.add("border-red-500", "bg-red-50", "dark:bg-red-950/40", "text-red-900", "dark:text-red-200");
            btn.querySelector("span:first-child").classList.add("bg-red-500", "text-white");
        } else {
            btn.classList.add("opacity-50");
        }
    });

    // Show educational feedback
    if (feedbackBox) {
        feedbackBox.classList.remove("hidden");
        feedbackBox.className = `p-4 rounded-2xl border text-xs sm:text-sm mt-4 ${
            isCorrect
                ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                : "bg-red-50 dark:bg-red-950/30 border-red-300 dark:border-red-800 text-red-900 dark:text-red-200"
        }`;

        feedbackBox.innerHTML = `
            <div class="font-bold flex items-center gap-2 mb-1">
                ${isCorrect ? "✅ Correct Decision!" : "❌ Critical Tactical Error"}
            </div>
            <p>${scenario.explanation}</p>
        `;
    }

    // Enable next button
    if (nextBtn) {
        nextBtn.disabled = false;
    }
}

function renderQuizResults() {
    const box = document.getElementById("quizQuestionBox");
    if (!box) return;

    let badge = "Community Safety Champion 🎖️";
    let desc = "Outstanding! You displayed excellent situational decision-making aligned with international disaster safety guidelines.";
    let badgeColor = "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";

    if (userScore < 60) {
        badge = "Preparedness Recruit ⚠️";
        desc = "Several hazardous decisions were made. In real emergencies, split seconds matter. We strongly suggest reviewing the 'Before, During, After' disaster guides.";
        badgeColor = "bg-red-500/20 text-red-400 border-red-500/30";
    } else if (userScore < 100) {
        badge = "Certified Responder 🛡️";
        desc = "Good instincts! With minor brush-ups on electrical and flood hazard protocols, your household will be well-protected.";
        badgeColor = "bg-amber-500/20 text-amber-400 border-amber-500/30";
    }

    box.innerHTML = `
        <div class="text-center py-8 space-y-4">
            <span class="text-5xl">🏆</span>
            <div class="inline-block px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${badgeColor}">
                ${badge}
            </div>
            <h3 class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                Drill Completed: ${userScore} / 100 Points
            </h3>
            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                ${desc}
            </p>
            <div class="pt-4 flex justify-center gap-3">
                <button onclick="currentQuestionIndex=0; userScore=0; hasAnsweredCurrent=false; updateScoreDisplay(); renderCurrentQuestion();" class="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs transition">
                    Retry Drill Simulator
                </button>
                <a href="#disasters" class="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition">
                    Study Disaster Guides
                </a>
            </div>
        </div>
    `;

    const nextBtn = document.getElementById("quizNextBtn");
    if (nextBtn) nextBtn.style.display = "none";
}
