// ================================
// DISASTER SAFE - SCRIPT
// ================================


// ================================
// CHECKLIST
// ================================

function updateChecklist() {

    const items = document.querySelectorAll(
        ".checklist input[type='checkbox']"
    );

    let completed = 0;

    items.forEach(function (item) {

        if (item.checked) {
            completed++;
        }

    });

    const counter = document.getElementById("checklistCount");

    if (counter) {
        counter.textContent = completed + "/" + items.length;
    }
}


// ================================
// PREPAREDNESS ASSESSMENT
// ================================

const questions = [

    {
        text: "Do you know the safest place to go during an emergency?",

        options: [
            ["Yes, I know exactly where to go", 20],
            ["I have some idea", 10],
            ["No, I don't know", 0]
        ]
    },

    {
        text: "Do you have basic emergency supplies ready?",

        options: [
            ["Yes, they are ready", 20],
            ["I have some supplies", 10],
            ["No, not yet", 0]
        ]
    },

    {
        text: "Do you have an emergency communication plan?",

        options: [
            ["Yes, we have a plan", 20],
            ["We have discussed it", 10],
            ["No plan yet", 0]
        ]
    },

    {
        text: "Do you know an evacuation route or safer area?",

        options: [
            ["Yes", 20],
            ["I have some idea", 10],
            ["No", 0]
        ]
    },

    {
        text: "Do you know where to get official emergency information?",

        options: [
            ["Yes", 20],
            ["Not sure", 10],
            ["No", 0]
        ]
    }

];

let currentQuestion = 0;
let totalScore = 0;


// ================================
// START PREPAREDNESS
// ================================

function beginPreparedness() {

    const location = document.getElementById("location").value;
    const disaster = document.getElementById("disaster").value;

    if (location === "" || disaster === "") {

        alert(
            "Please select your location and disaster type first."
        );

        return;
    }

    currentQuestion = 0;
    totalScore = 0;

    const assessment = document.getElementById("assessment");

    assessment.classList.remove("hidden");

    document.getElementById("selectedSituation").textContent =
        "Preparing for " + disaster + " in " + location + ".";

    assessment.scrollIntoView({
        behavior: "smooth"
    });

    showQuestion();
}


// ================================
// SHOW QUESTION
// ================================

function showQuestion() {

    const question = questions[currentQuestion];

    document.getElementById("questionNumber").textContent =
        "Question " +
        (currentQuestion + 1) +
        " of " +
        questions.length;

    const percentage =
        Math.round(
            ((currentQuestion + 1) / questions.length) * 100
        );

    document.getElementById("questionPercentage").textContent =
        percentage + "%";

    document.getElementById("questionProgress").style.width =
        percentage + "%";

    document.getElementById("questionText").textContent =
        question.text;


    const options =
        document.getElementById("questionOptions");

    options.innerHTML = "";


    question.options.forEach(function (option) {

        const button = document.createElement("button");

        button.type = "button";

        button.textContent = option[0];

        button.onclick = function () {

            totalScore += option[1];

            currentQuestion++;

            if (currentQuestion < questions.length) {

                showQuestion();

            } else {

                showResult();

            }

        };

        options.appendChild(button);

    });
}


// ================================
// RESULT
// ================================

function showResult() {

    document.getElementById("assessment")
        .classList.add("hidden");

    document.getElementById("result")
        .classList.remove("hidden");

    document.getElementById("score").textContent =
        totalScore;


    const title =
        document.getElementById("scoreTitle");

    const message =
        document.getElementById("scoreMessage");

    const recommendations =
        document.getElementById("weakAreas");

    recommendations.innerHTML = "";


    if (totalScore >= 80) {

        title.textContent = "Well prepared";

        message.textContent =
            "You have a good foundation. Keep your preparedness up to date.";

        addRecommendation(
            "Review your emergency plan regularly."
        );

        addRecommendation(
            "Check your emergency supplies."
        );

    }

    else if (totalScore >= 50) {

        title.textContent = "Partly prepared";

        message.textContent =
            "You have some preparations in place. A few improvements can help.";

        addRecommendation(
            "Complete your emergency supplies."
        );

        addRecommendation(
            "Review evacuation routes."
        );

        addRecommendation(
            "Create a household communication plan."
        );

    }

    else {

        title.textContent =
            "More preparation needed";

        message.textContent =
            "Start with the basics and build your preparedness step by step.";

        addRecommendation(
            "Prepare a basic emergency kit."
        );

        addRecommendation(
            "Learn safer places near you."
        );

        addRecommendation(
            "Save important emergency contacts."
        );

        addRecommendation(
            "Learn where to receive official alerts."
        );
    }


    document.getElementById("result")
        .scrollIntoView({
            behavior: "smooth"
        });
}


function addRecommendation(text) {

    const li = document.createElement("li");

    li.textContent = text;

    document.getElementById("weakAreas")
        .appendChild(li);
}


// ================================
// EMERGENCY GUIDANCE
// ================================

function showEmergency(type) {

    const box =
        document.getElementById("emergencyInfo");

    let title = "";
    let actions = [];


    if (type === "Fire") {

        title = "If there is a fire";

        actions = [
            "Move away from the fire.",
            "Alert people nearby.",
            "Leave using a safe exit if possible.",
            "Do not use an elevator.",
            "Follow official emergency instructions."
        ];

    }

    else if (type === "Flood") {

        title = "If flooding is occurring";

        actions = [
            "Move to safer or higher ground when advised.",
            "Stay away from moving floodwater.",
            "Do not walk or drive through flooded roads.",
            "Follow official evacuation instructions."
        ];

    }

    else if (type === "Earthquake") {

        title = "If an earthquake is happening";

        actions = [
            "Drop, Cover and Hold On.",
            "Stay away from windows.",
            "Stay indoors until the shaking stops.",
            "Follow official instructions afterward."
        ];

    }

    else if (type === "Cyclone") {

        title = "If a cyclone is approaching";

        actions = [
            "Follow official warnings.",
            "Stay indoors when advised.",
            "Stay away from windows.",
            "Keep emergency supplies ready."
        ];

    }

    else {

        title = "Emergency safety";

        actions = [
            "Stay calm.",
            "Move away from immediate hazards.",
            "Follow official emergency instructions."
        ];
    }


    let html = "<h3>" + title + "</h3>";

    html += "<ul>";

    actions.forEach(function (action) {

        html += "<li>" + action + "</li>";

    });

    html += "</ul>";

    box.innerHTML = html;

    box.classList.remove("hidden");

    box.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}


// ================================
// SOS
// ================================

function openSOS() {

    const panel =
        document.getElementById("sosPanel");

    if (!panel) {
        return;
    }

    panel.classList.remove("hidden");

    panel.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


function closeSOS() {

    const panel =
        document.getElementById("sosPanel");

    if (!panel) {
        return;
    }

    panel.classList.add("hidden");
}


// ================================
// SHARE LOCATION
// ================================

function shareLocation() {

    if (!navigator.geolocation) {

        alert(
            "Location sharing is not supported on this device."
        );

        return;
    }


    navigator.geolocation.getCurrentPosition(

        function (position) {

            const latitude =
                position.coords.latitude;

            const longitude =
                position.coords.longitude;


            const mapLink =
                "https://www.google.com/maps?q=" +
                latitude +
                "," +
                longitude;


            if (navigator.share) {

                navigator.share({

                    title: "Emergency Location",

                    text:
                        "My current location: " +
                        mapLink

                });

            }

            else {

                alert(
                    "Your location:\n" +
                    mapLink
                );
            }

        },

        function () {

            alert(
                "Location permission was not allowed."
            );

        }

    );
}


// ================================
// WHAT-IF SCENARIO
// ================================

function startSimulation() {

    const question =
        document.getElementById("simulationQuestion");

    const options =
        document.getElementById("simulationOptions");

    const step =
        document.getElementById("simulationStep");

    const result =
        document.getElementById("simulationResult");


    step.textContent = "Scenario 1";

    question.textContent =
        "An earthquake starts while you are inside a building. What should you do first?";


    result.classList.add("hidden");

    result.innerHTML = "";

    options.innerHTML = "";


    const choices = [

        [
            "Run immediately toward the stairs.",
            false,
            "During shaking, sudden movement can increase risk."
        ],

        [
            "Drop, Cover and Hold On.",
            true,
            "Correct. Drop, Cover and Hold On is the recommended immediate response."
        ],

        [
            "Stand near a window.",
            false,
            "Windows can be hazardous during earthquake shaking."
        ]

    ];


    choices.forEach(function (choice) {

        const button =
            document.createElement("button");

        button.type = "button";

        button.textContent =
            choice[0];


        button.onclick = function () {

            result.classList.remove("hidden");


            if (choice[1]) {

                result.innerHTML =
                    "<strong>Good decision.</strong><br>" +
                    choice[2];

            }

            else {

                result.innerHTML =
                    "<strong>Think again.</strong><br>" +
                    choice[2];

            }

        };


        options.appendChild(button);

    });
}


// ================================
// BEFORE / DURING / AFTER
// ================================

function showGuide(type, button) {

    const content =
        document.getElementById("guideContent");


    document.querySelectorAll(".guide-tab")
        .forEach(function (tab) {

            tab.classList.remove("active");

        });


    if (button) {
        button.classList.add("active");
    }


    if (type === "before") {

        content.innerHTML = `

            <div class="guide-icon">
                🧰
            </div>

            <div>

                <h3>
                    Prepare before an emergency
                </h3>

                <p>
                    Prepare your household before an emergency occurs.
                </p>

                <ul>

                    <li>
                        Know the risks in your area.
                    </li>

                    <li>
                        Prepare essential supplies.
                    </li>

                    <li>
                        Keep important contacts available.
                    </li>

                    <li>
                        Know evacuation routes and safer places.
                    </li>

                </ul>

            </div>

        `;

    }

    else if (type === "during") {

        content.innerHTML = `

            <div class="guide-icon">
                🚨
            </div>

            <div>

                <h3>
                    Stay safe during an emergency
                </h3>

                <p>
                    Protect yourself from immediate hazards
                    and follow official instructions.
                </p>

                <ul>

                    <li>
                        Move to a safer location when advised.
                    </li>

                    <li>
                        Follow official warnings.
                    </li>

                    <li>
                        Avoid unnecessary travel.
                    </li>

                    <li>
                        Help others when it is safe to do so.
                    </li>

                </ul>

            </div>

        `;

    }

    else {

        content.innerHTML = `

            <div class="guide-icon">
                🏠
            </div>

            <div>

                <h3>
                    After an emergency
                </h3>

                <p>
                    Continue following official information
                    and avoid dangerous areas.
                </p>

                <ul>

                    <li>
                        Check yourself and others for injuries.
                    </li>

                    <li>
                        Avoid damaged buildings.
                    </li>

                    <li>
                        Contact emergency services when necessary.
                    </li>

                    <li>
                        Follow recovery instructions.
                    </li>

                </ul>

            </div>

        `;
    }
}


// ================================
// PAGE LOAD
// ================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        updateChecklist();

    }
);