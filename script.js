
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const levelText = document.getElementById("level");
const timerText = document.getElementById("timer");
const scoreText = document.getElementById("score");
const targetText = document.getElementById("targetWord");
const progressText = document.getElementById("progress");
const completedText = document.getElementById("completed");
const messageText = document.getElementById("message");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

const levels = [
    {
        words: ["CAT", "DOG", "SUN"],
        time: 45
    },
    {
        words: ["BAT", "PEN", "FOX", "CAR", "HEN", "BOX"],
        time: 60
    }
];

let currentLevel = 0;
let wordIndex = 0;
let letterIndex = 0;

let score = 0;
let timeLeft = 45;
let completedWords = 0;

let gameRunning = false;
let gameFinished = false;

let letters = [];
let spawnCounter = 0;
let animationId = null;
let timerInterval = null;

const player = {
    x: 320,
    y: 350,
    width: 60,
    height: 25,
    speed: 7
};

const keys = {
    left: false,
    right: false
};

function getCurrentWord() {
    return levels[currentLevel].words[wordIndex];
}

function updateDisplay() {
    levelText.textContent = currentLevel + 1;
    timerText.textContent = timeLeft;
    scoreText.textContent = score;
    completedText.textContent = completedWords;

    if (wordIndex < levels[currentLevel].words.length) {
        targetText.textContent = getCurrentWord();

        let word = getCurrentWord();
        let progress = "";

        for (let i = 0; i < word.length; i++) {
            progress += i < letterIndex ? word[i] : "_";
            progress += " ";
        }

        progressText.textContent = progress.trim();
    }
}

function createLetter() {
    const word = getCurrentWord();

    const requiredLetter = word[letterIndex];

    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    let letter;

    // Correct letter or random extra letter
    if (Math.random() < 0.55) {
        letter = requiredLetter;
    } else {
        letter = alphabet[
            Math.floor(Math.random() * alphabet.length)
        ];
    }

    letters.push({
        x: Math.random() * (canvas.width - 35),
        y: -30,
        size: 30,
        speed: 2 + Math.random() * 2,
        value: letter
    });
}

function drawPlayer() {
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.fillStyle = "#1e40af";
    ctx.fillRect(
        player.x + 10,
        player.y + 5,
        40,
        5
    );
}

function drawLetters() {
    letters.forEach(letter => {
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(
            letter.x + 15,
            letter.y + 15,
            17,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = "#1e293b";
        ctx.font = "bold 20px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
            letter.value,
            letter.x + 15,
            letter.y + 22
        );
    });
}

function movePlayer() {
    if (keys.left && player.x > 0) {
        player.x -= player.speed;
    }

    if (
        keys.right &&
        player.x + player.width < canvas.width
    ) {
        player.x += player.speed;
    }
}

function updateLetters() {
    for (let i = letters.length - 1; i >= 0; i--) {
        const letter = letters[i];

        letter.y += letter.speed;

        const collision =
            letter.x < player.x + player.width &&
            letter.x + 30 > player.x &&
            letter.y < player.y + player.height &&
            letter.y + 30 > player.y;

        if (collision) {
            collectLetter(letter.value);
            letters.splice(i, 1);
            continue;
        }

        if (letter.y > canvas.height) {
            letters.splice(i, 1);
        }
    }
}

function collectLetter(value) {
    const word = getCurrentWord();
    const requiredLetter = word[letterIndex];

    if (value === requiredLetter) {
        letterIndex++;
        score += 10;

        if (letterIndex === word.length) {
            completedWords++;
            score += 20;

            messageText.textContent = "Word Completed!";

            wordIndex++;
            letterIndex = 0;

            if (wordIndex >= levels[currentLevel].words.length) {
                finishLevel();
                return;
            }
        }
    }

    updateDisplay();
}

function finishLevel() {
    gameRunning = false;
    clearInterval(timerInterval);
    cancelAnimationFrame(animationId);

    if (currentLevel === 0) {
        messageText.textContent =
            "Level 1 Completed! Get Ready for Level 2!";

        setTimeout(() => {
            currentLevel = 1;
            startLevel();
        }, 2000);

    } else {
        gameFinished = true;
        messageText.textContent =
            "Congratulations! You Completed All Levels!";
    }
}

function startLevel() {
    wordIndex = 0;
    letterIndex = 0;
    timeLeft = levels[currentLevel].time;

    letters = [];
    spawnCounter = 0;

    player.x = 320;

    gameRunning = true;
    gameFinished = false;

    updateDisplay();

    messageText.textContent =
        "Collect the correct letters!";

    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (!gameRunning) return;

        timeLeft--;
        timerText.textContent = timeLeft;

        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);

    gameLoop();
}

function gameLoop() {
    if (!gameRunning) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    movePlayer();

    spawnCounter++;

    if (spawnCounter >= 55) {
        createLetter();
        spawnCounter = 0;
    }

    updateLetters();

    drawLetters();
    drawPlayer();

    if (gameRunning) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

function endGame() {
    gameRunning = false;
    gameFinished = true;

    clearInterval(timerInterval);
    cancelAnimationFrame(animationId);

    messageText.textContent =
        "Game Over! Your Score: " + score;
}

function startGame() {
    clearInterval(timerInterval);
    cancelAnimationFrame(animationId);

    currentLevel = 0;
    wordIndex = 0;
    letterIndex = 0;

    score = 0;
    completedWords = 0;

    letters = [];
    timeLeft = levels[0].time;

    startLevel();
}

document.addEventListener("keydown", function(event) {
    if (event.key === "ArrowLeft" || event.key === "a") {
        keys.left = true;
    }

    if (event.key === "ArrowRight" || event.key === "d") {
        keys.right = true;
    }
});

document.addEventListener("keyup", function(event) {
    if (event.key === "ArrowLeft" || event.key === "a") {
        keys.left = false;
    }

    if (event.key === "ArrowRight" || event.key === "d") {
        keys.right = false;
    }
});

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

updateDisplay();

ctx.fillStyle = "#1e293b";
ctx.font = "24px Arial";
ctx.textAlign = "center";
ctx.fillText(
    "Press Start Game",
    canvas.width / 2,
    canvas.height / 2
);
