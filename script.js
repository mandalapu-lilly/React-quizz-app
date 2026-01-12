let quizData = [];
let currentQuestion = 0;
let score = 0;
let timer;
let timeLeft = 15;

const questionEl = document.getElementById("question");
const optionsEl = document.querySelectorAll(".option");
const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("score");
const progressText = document.getElementById("progress-text");
const progressBar = document.getElementById("progress-bar");
const leaderboardEl = document.getElementById("leaderboard");

function decodeHTML(text) {
    const t = document.createElement("textarea");
    t.innerHTML = text;
    return t.value;
}

async function startQuiz() {
    const category = document.getElementById("category").value;
    const difficulty = document.getElementById("difficulty").value;

    const url =
        `https://opentdb.com/api.php?amount=5&category=${category}&difficulty=${difficulty}&type=multiple`;

    const res = await fetch(url);
    const data = await res.json();

    quizData = data.results.map(q => {
        const options = [...q.incorrect_answers, q.correct_answer];
        options.sort(() => Math.random() - 0.5);
        return {
            question: decodeHTML(q.question),
            options: options.map(decodeHTML),
            correct: options.indexOf(q.correct_answer)
        };
    });

    currentQuestion = 0;
    score = 0;
    loadQuestion();
}

function loadQuestion() {
    clearInterval(timer);
    timeLeft = 15;
    timerEl.textContent = `${timeLeft}s`;

    timer = setInterval(() => {
        timeLeft--;
        timerEl.textContent = `${timeLeft}s`;
        if (timeLeft === 0) nextQuestion();
    }, 1000);

    const q = quizData[currentQuestion];
    questionEl.textContent = q.question;

    optionsEl.forEach((btn, i) => {
        btn.textContent = q.options[i];
        btn.disabled = false;
        btn.style.background = "";
    });

    updateProgress();
}

function checkAnswer(i) {
    clearInterval(timer);
    const correct = quizData[currentQuestion].correct;

    if (i === correct) score++;

    optionsEl.forEach((btn, index) => {
        btn.disabled = true;
        if (index === correct) btn.style.background = "lightgreen";
        if (index === i && i !== correct) btn.style.background = "salmon";
    });
}

function nextQuestion() {
    currentQuestion++;
    if (currentQuestion < quizData.length) {
        loadQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    questionEl.textContent = "Quiz Completed 🎉";
    document.querySelector(".options").style.display = "none";
    document.getElementById("nextBtn").style.display = "none";
    document.getElementById("restartBtn").style.display = "block";

    saveScore();
    scoreEl.textContent = `Score: ${score}/${quizData.length}`;
}

function restartQuiz() {
    document.querySelector(".options").style.display = "block";
    document.getElementById("nextBtn").style.display = "block";
    document.getElementById("restartBtn").style.display = "none";
    scoreEl.textContent = "";
    progressBar.style.width = "0%";
}

function updateProgress() {
    const progress = ((currentQuestion + 1) / quizData.length) * 100;
    progressBar.style.width = progress + "%";
    progressText.textContent = `${currentQuestion + 1}/${quizData.length}`;
}

function saveScore() {
    let data = JSON.parse(localStorage.getItem("leaderboard")) || [];
    data.push({ score, date: new Date().toLocaleDateString() });
    data.sort((a, b) => b.score - a.score);
    data = data.slice(0, 5);
    localStorage.setItem("leaderboard", JSON.stringify(data));
    renderLeaderboard();
}

function renderLeaderboard() {
    const data = JSON.parse(localStorage.getItem("leaderboard")) || [];
    leaderboardEl.innerHTML = "";
    data.forEach(d => {
        const li = document.createElement("li");
        li.textContent = `${d.score} pts (${d.date})`;
        leaderboardEl.appendChild(li);
    });
}

function toggleDark() {
    document.body.classList.toggle("dark");
}

renderLeaderboard();
