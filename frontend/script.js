const questions = [
    {
        text: "Do you know the emergency contact numbers for your area?",
        category: "Emergency Contacts"
    },
    {
        text: "Does your household have a basic emergency kit?",
        category: "Emergency Kit"
    },
    {
        text: "Do you know a safe place or evacuation route?",
        category: "Evacuation Planning"
    },
    {
        text: "Does your household have an emergency communication plan?",
        category: "Communication Plan"
    },
    {
        text: "Do you know what to do during your selected disaster?",
        category: "Disaster Knowledge"
    }
];

let currentQuestion = 0;
let answers = [];

let selectedLocation = "";
let selectedDisaster = "";


// ===============================
// PREPAREDNESS ASSESSMENT
// ===============================

function startAssessment() {
    document.getElementById("assessment")
        .scrollIntoView({ behavior: "smooth" });
}


function beginQuestionnaire() {

    selectedLocation =
        document.getElementById("location").value;

    selectedDisaster =
        document.getElementById("disaster").value;

    const message =
        document.getElementById("assessmentMessage");

    if (!selectedLocation || !selectedDisaster) {

        message.textContent =
            "Please select your location and disaster type.";

        return;
    }

    message.textContent = "";

    currentQuestion = 0;
    answers = [];

    document.getElementById("questionnaire")
        .classList.remove("hidden");

    document.getElementById("questionnaire")
        .scrollIntoView({ behavior: "smooth" });

    showQuestion();
}


function showQuestion() {

    const question = questions[currentQuestion];

    document.getElementById("questionText")
        .textContent = question.text;

    document.getElementById("questionNumber")
        .textContent =
        `Question ${currentQuestion + 1} of ${questions.length}`;

    const percentage =
        Math.round(
            ((currentQuestion + 1) / questions.length) * 100
        );

    document.getElementById("questionPercentage")
        .textContent = `${percentage}%`;

    document.getElementById("questionProgress")
        .style.width = `${percentage}%`;

    const options =
        document.getElementById("questionOptions");

    options.innerHTML = "";

    const choices = [
        {
            text: "Yes",
            value: 1
        },
        {
            text: "Partially",
            value: 0.5
        },
        {
            text: "No",
            value: 0
        }
    ];

    choices.forEach(choice => {

        const button =
            document.createElement("button");

        button.textContent = choice.text;

        button.onclick = () => {
            selectAnswer(choice.value);
        };

        options.appendChild(button);
    });
}


function selectAnswer(value) {

    answers.push({
        category: questions[currentQuestion].category,
        value: value
    });

    if (currentQuestion < questions.length - 1) {

        currentQuestion++;

        showQuestion();

    } else {

        showResult();
    }
}


function showResult() {

    const total =
        answers.reduce(
            (sum, answer) => sum + answer.value,
            0
        );

    const score =
        Math.round(
            (total / questions.length) * 100
        );

    document.getElementById("score")
        .textContent = score;

    let title;
    let message;

    if (score >= 80) {

        title = "Good Preparedness";

        message =
            "Your preparedness level is strong. Continue reviewing your emergency plans.";

    } else if (score >= 50) {

        title = "Moderate Preparedness";

        message =
            "You have a good starting point, but some areas need improvement.";

    } else {

        title = "Needs Improvement";

        message =
            "Your assessment shows several areas where additional preparation is recommended.";
    }

    document.getElementById("scoreTitle")
        .textContent = title;

    document.getElementById("scoreMessage")
        .textContent =
        `${message} Location: ${selectedLocation}. Disaster: ${selectedDisaster}.`;

    const weakAreas =
        document.getElementById("weakAreas");

    weakAreas.innerHTML = "";

    const weak =
        answers.filter(
            answer => answer.value < 1
        );

    if (weak.length === 0) {

        const li = document.createElement("li");

        li.textContent =
            "No major weak areas identified.";

        weakAreas.appendChild(li);

    } else {

        weak.forEach(answer => {

            const li =
                document.createElement("li");

            li.textContent =
                `${answer.category} — needs attention`;

            weakAreas.appendChild(li);
        });
    }

    document.getElementById("result")
        .classList.remove("hidden");

    document.getElementById("result")
        .scrollIntoView({ behavior: "smooth" });

    localStorage.setItem(
        "preparednessScore",
        score
    );
}


// ===============================
// WHAT-IF DISASTER SIMULATION
// ===============================

const simulations = {

    Flood: [
        {
            situation:
                "Heavy rainfall has caused flooding near your area. What should you do first?",
            options: [
                {
                    text: "Move to a safer location and follow official warnings.",
                    correct: true,
                    feedback:
                        "Correct. Move away from danger and follow official emergency instructions."
                },
                {
                    text: "Walk through moving floodwater to check the road.",
                    correct: false,
                    feedback:
                        "Avoid entering floodwater because hidden hazards may be present."
                },
                {
                    text: "Wait near the flooded area to see what happens.",
                    correct: false,
                    feedback:
                        "Staying near a dangerous flooded area can increase your risk."
                }
            ]
        },

        {
            situation:
                "The water level is rising around your home. What is the safer choice?",
            options: [
                {
                    text: "Move to a higher and safer location as instructed.",
                    correct: true,
                    feedback:
                        "Correct. Moving to a safer location can reduce exposure to rising water."
                },
                {
                    text: "Stay outside near the water.",
                    correct: false,
                    feedback:
                        "Avoid staying near rising floodwater."
                },
                {
                    text: "Drive through a flooded road.",
                    correct: false,
                    feedback:
                        "Avoid flooded roads and follow official travel instructions."
                }
            ]
        }
    ],

    Earthquake: [
        {
            situation:
                "You feel the ground shaking while you are indoors. What should you do?",
            options: [
                {
                    text: "Drop, cover and hold on in a safe position.",
                    correct: true,
                    feedback:
                        "Correct. Protect yourself from falling objects and remain in a safer position."
                },
                {
                    text: "Run immediately toward windows.",
                    correct: false,
                    feedback:
                        "Stay away from windows and objects that may fall."
                },
                {
                    text: "Use an elevator immediately.",
                    correct: false,
                    feedback:
                        "Avoid elevators during an earthquake emergency."
                }
            ]
        },

        {
            situation:
                "The shaking stops. What should you do next?",
            options: [
                {
                    text: "Check your surroundings and follow official instructions.",
                    correct: true,
                    feedback:
                        "Correct. Stay alert for hazards and follow official guidance."
                },
                {
                    text: "Return immediately to damaged areas.",
                    correct: false,
                    feedback:
                        "Avoid potentially damaged or unsafe areas."
                },
                {
                    text: "Ignore further warnings.",
                    correct: false,
                    feedback:
                        "Continue monitoring official emergency information."
                }
            ]
        }
    ],

    Fire: [
        {
            situation:
                "You notice a fire inside a building. What should you do?",
            options: [
                {
                    text: "Raise the alarm and leave using a safe exit.",
                    correct: true,
                    feedback:
                        "Correct. Alert others and evacuate using a safe route."
                },
                {
                    text: "Stay inside and investigate the fire.",
                    correct: false,
                    feedback:
                        "Do not unnecessarily approach a fire."
                },
                {
                    text: "Use an elevator to leave.",
                    correct: false,
                    feedback:
                        "Use safe evacuation routes rather than elevators during a fire."
                }
            ]
        },

        {
            situation:
                "Smoke is making it difficult to see the exit. What should you do?",
            options: [
                {
                    text: "Stay low and follow a safe evacuation route.",
                    correct: true,
                    feedback:
                        "Correct. Stay low and follow the safest available exit route."
                },
                {
                    text: "Move toward the thickest smoke.",
                    correct: false,
                    feedback:
                        "Avoid areas with heavy smoke."
                },
                {
                    text: "Return to collect belongings.",
                    correct: false,
                    feedback:
                        "Do not delay evacuation to collect belongings."
                }
            ]
        }
    ],

    Cyclone: [
        {
            situation:
                "A cyclone warning has been issued for your area. What should you do?",
            options: [
                {
                    text: "Follow official warnings and prepare to move to a safer place.",
                    correct: true,
                    feedback:
                        "Correct. Follow official instructions and prepare for changing conditions."
                },
                {
                    text: "Go outside to observe the weather.",
                    correct: false,
                    feedback:
                        "Avoid unnecessary outdoor exposure during dangerous weather."
                },
                {
                    text: "Ignore the warning.",
                    correct: false,
                    feedback:
                        "Official warnings should be taken seriously."
                }
            ]
        }
    ],

    Landslide: [
        {
            situation:
                "Heavy rain occurs near a hilly area and a landslide warning is issued. What should you do?",
            options: [
                {
                    text: "Move away from the danger zone following official instructions.",
                    correct: true,
                    feedback:
                        "Correct. Move away from potentially unstable areas."
                },
                {
                    text: "Go closer to observe the slope.",
                    correct: false,
                    feedback:
                        "Avoid approaching unstable slopes."
                },
                {
                    text: "Wait directly below the hillside.",
                    correct: false,
                    feedback:
                        "Avoid areas that may be affected by falling soil or debris."
                }
            ]
        }
    ]
};


let currentSimulation = 0;
let simulationData = [];
let simulationScore = 0;


function startSimulation() {

    const disaster =
        document.getElementById("disaster").value;

    if (!disaster) {

        alert(
            "Please select a disaster type in the assessment section first."
        );

        return;
    }

    simulationData =
        simulations[disaster] || simulations.Flood;

    currentSimulation = 0;
    simulationScore = 0;

    document.getElementById("simulation")
        .scrollIntoView({ behavior: "smooth" });

    showSimulation();
}


function showSimulation() {

    const data =
        simulationData[currentSimulation];

    document.getElementById("simulationQuestion")
        .textContent = data.situation;

    const options =
        document.getElementById("simulationOptions");

    options.innerHTML = "";

    document.getElementById("simulationResult")
        .classList.add("hidden");

    data.options.forEach(option => {

        const button =
            document.createElement("button");

        button.textContent = option.text;

        button.onclick = () => {
            chooseSimulationAnswer(option, button);
        };

        options.appendChild(button);
    });
}


function chooseSimulationAnswer(option, clickedButton) {

    const result =
        document.getElementById("simulationResult");

    const buttons =
        document.querySelectorAll(
            "#simulationOptions button"
        );

    buttons.forEach(button => {
        button.disabled = true;
        button.style.opacity = "0.65";
    });

    if (option.correct) {

        simulationScore++;

        clickedButton.style.opacity = "1";

    }

    result.textContent = option.feedback;

    result.classList.remove("hidden");

    setTimeout(() => {

        currentSimulation++;

        if (currentSimulation < simulationData.length) {

            showSimulation();

        } else {

            showSimulationComplete();
        }

    }, 1800);
}


function showSimulationComplete() {

    const question =
        document.getElementById("simulationQuestion");

    const options =
        document.getElementById("simulationOptions");

    const result =
        document.getElementById("simulationResult");

    question.textContent =
        "Simulation Complete";

    options.innerHTML = "";

    result.classList.remove("hidden");

    result.textContent =
        `You completed the simulation with ${simulationScore} correct decision(s) out of ${simulationData.length}.`;
}


// Automatically start simulation when the user
// clicks the What-If section button after selecting
// a disaster.

document.addEventListener("DOMContentLoaded", () => {

    const simulationLink =
        document.querySelector(
            'a[href="#simulation"]'
        );

    if (simulationLink) {

        simulationLink.addEventListener(
            "click",
            function (event) {

                event.preventDefault();

                startSimulation();
            }
        );
    }

});