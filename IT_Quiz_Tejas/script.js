// Quiz data and state
let questions = [];
let currentQuestion = 0;
let selectedAnswers = [];
let visitedQuestions = [];

// Load questions from the JSON file using Fetch API.
fetch("questions.json")
    .then(response => {
        if (!response.ok) {
            throw new Error("Unable to load questions");
        }
        return response.json();
    })
    .then(data => {
        questions = data;
        document.getElementById("startButton").disabled = false;
        document.getElementById("loadMessage").textContent = "";
    })
    .catch(() => {
        document.getElementById("loadMessage").textContent =
            "Unable to load questions. Please open the project using Live Server.";
    });

// Start a new quiz and reset the answers.
function startQuiz() {
    currentQuestion = 0;
    selectedAnswers = Array(questions.length).fill(null);
    visitedQuestions = Array(questions.length).fill(false);

    document.getElementById("welcome").hidden = true;
    document.getElementById("result").hidden = true;
    document.getElementById("quiz").hidden = false;

    showQuestion(0);
}

// Display a question and its four options.
function showQuestion(index) {
    currentQuestion = index;
    visitedQuestions[index] = true;

    let question = questions[index];

    document.getElementById("questionCount").textContent =
        "Question " + (index + 1) + " of " + questions.length;
    document.getElementById("questionText").textContent = question.question;

    let options = document.getElementById("options");
    options.innerHTML = "";

    for (let i = 0; i < question.options.length; i++) {
        let checked = selectedAnswers[index] === i ? "checked" : "";

        options.innerHTML += `
            <label class="option">
                <input type="radio" name="answer" ${checked}
                    onchange="selectAnswer(${i})">
                ${question.options[i]}
            </label>
        `;
    }

    document.getElementById("previousButton").disabled = index === 0;
    document.getElementById("nextButton").hidden = index === questions.length - 1;
    document.getElementById("submitButton").hidden = index !== questions.length - 1;

    updateQuestionNumbers();
}

// Save the selected option for the current question.
function selectAnswer(optionIndex) {
    selectedAnswers[currentQuestion] = optionIndex;
    updateQuestionNumbers();
}

// Create the sidebar buttons with their status colors.
function updateQuestionNumbers() {
    let container = document.getElementById("questionNumbers");
    container.innerHTML = "";
    let answeredCount = 0;

    for (let i = 0; i < questions.length; i++) {
        let status;
        let statusText;

        if (selectedAnswers[i] !== null) {
            status = "answered";
            statusText = "answered";
            answeredCount++;
        } else if (visitedQuestions[i]) {
            status = "visited";
            statusText = "visited, not answered";
        } else {
            status = "unvisited";
            statusText = "not visited";
        }

        if (i === currentQuestion) {
            status += " current";
        }

        container.innerHTML += `
            <button class="number ${status}"
                aria-label="Question ${i + 1}, ${statusText}"
                onclick="showQuestion(${i})">${i + 1}</button>
        `;
    }

    document.getElementById("progress").textContent =
        answeredCount + " of " + questions.length + " answered";
}

function previousQuestion() {
    if (currentQuestion > 0) {
        showQuestion(currentQuestion - 1);
    }
}

function nextQuestion() {
    if (currentQuestion < questions.length - 1) {
        showQuestion(currentQuestion + 1);
    }
}

// Calculate the score. Skipped questions receive zero marks.
function submitQuiz() {
    let score = 0;
    let unanswered = 0;

    for (let i = 0; i < questions.length; i++) {
        if (selectedAnswers[i] === questions[i].answer) {
            score++;
        } else if (selectedAnswers[i] === null) {
            unanswered++;
        }
    }

    let incorrect = questions.length - score - unanswered;

    document.getElementById("quiz").hidden = true;
    document.getElementById("result").hidden = false;
    document.getElementById("score").textContent =
        score + " / " + questions.length;
    document.getElementById("resultDetails").textContent =
        score + " correct | " + incorrect + " incorrect | " +
        unanswered + " unanswered";
}
