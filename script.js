
/* ==========================================
   WORD BUILDER - G0377
   PHASE 24 - GAME TESTING AND BUG FIXING
========================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");

const GAME_WIDTH = 800;
const GAME_HEIGHT = 450;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// GAME SETTINGS
const GAME_TIME = 90;
const MAX_COLLECTED = 12;
const NORMAL_POINTS = 10;
const BONUS_POINTS = 20;
const WORD_BONUS = 50;

const challenges = ["FIRE", "TREE", "STAR"];

// GAME VARIABLES
let score = 0;
let timeLeft = GAME_TIME;
let currentChallenge = 0;
let targetWord = challenges[currentChallenge];

let gameRunning = false;
let gameOver = false;
let gameWon = false;

let timerInterval = null;
let animationId = null;

let collectedLetters = [];
let formedWord = "";

let letters = [];
let bonusLetters = [];

let hintCount = 0;
const maxHints = 4;
let hintMessage = "Press H for a hint";

let difficultyLevel = 1;
let difficultyName = "EASY";

let validationMessage = "";
let validationColor = "#ffffff";

let finalTime = GAME_TIME;

// GAME STATISTICS
let totalLettersCollected = 0;
let normalLettersCollected = 0;
let bonusLettersCollected = 0;
let completedWords = 0;
let correctWordsBonus = 0;

// KEYBOARD
const keys = {
    left: false,
    right: false,
    up: false,
    down: false
};

// PLAYER
const player = {
    x: 370,
    y: 330,
    width: 45,
    height: 60,
    speed: 5
};

// ENVIRONMENT
const ground = {
    x: 0,
    y: 390,
    width: GAME_WIDTH,
    height: 60
};

const platforms = [
    { x: 65, y: 315, width: 130, height: 15 },
    { x: 250, y: 260, width: 130, height: 15 },
    { x: 445, y: 315, width: 130, height: 15 },
    { x: 625, y: 245, width: 125, height: 15 }
];

// DOM HELPERS
function updateText(ids, value) {
    ids.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    });
}

function updateHTML() {
    updateText(["score", "scoreValue"], score);
    updateText(["timer", "timeLeft"], timeLeft);
    updateText(["level", "levelValue"], currentChallenge + 1);
    updateText(["target-word", "targetWord"], targetWord);
    updateText(
        ["gameStatus", "game-status"],
        gameWon ? "You Won!" : gameOver ? "Game Over" : "Playing"
    );
}

// RANDOM LETTERS
function getRandomLetter() {
    const targetLetters = targetWord.split("");

    if (Math.random() < 0.75) {
        return targetLetters[
            Math.floor(Math.random() * targetLetters.length)
        ];
    }

    return String.fromCharCode(65 + Math.floor(Math.random() * 26));
}

function generateLetter() {
    return {
        value: getRandomLetter(),
        x: 25 + Math.random() * 740,
        y: -20 - Math.random() * 300,
        size: 28,
        speed: (1 + Math.random() * 2.5) * difficultyLevel,
        color: "#ffffff"
    };
}

function generateBonusLetter() {
    const targetLetters = targetWord.split("");

    return {
        value: targetLetters[
            Math.floor(Math.random() * targetLetters.length)
        ],
        x: 25 + Math.random() * 740,
        y: -30 - Math.random() * 250,
        size: 30,
        speed: (1.5 + Math.random() * 2) * difficultyLevel,
        color: "#ffd700"
    };
}

function createLetters() {
    letters = [];
    bonusLetters = [];

    for (let i = 0; i < 10; i++) {
        letters.push(generateLetter());
    }

    for (let i = 0; i < 3; i++) {
        bonusLetters.push(generateBonusLetter());
    }
}

// COLLISION DETECTION
function isColliding(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function getPlayerBox() {
    return {
        x: player.x,
        y: player.y,
        width: player.width,
        height: player.height
    };
}

function getLetterBox(letter) {
    return {
        x: letter.x,
        y: letter.y,
        width: letter.size,
        height: letter.size
    };
}

// PLAYER MOVEMENT
function updatePlayer() {
    if (keys.left) player.x -= player.speed;
    if (keys.right) player.x += player.speed;
    if (keys.up) player.y -= player.speed;
    if (keys.down) player.y += player.speed;

    player.x = Math.max(
        0,
        Math.min(GAME_WIDTH - player.width, player.x)
    );

    player.y = Math.max(
        0,
        Math.min(ground.y - player.height, player.y)
    );
}

// LETTER MOVEMENT
function updateLetters() {
    letters.forEach(letter => {
        letter.y += letter.speed;

        if (letter.y > GAME_HEIGHT) {
            Object.assign(letter, generateLetter());
        }
    });

    bonusLetters.forEach(letter => {
        letter.y += letter.speed;

        if (letter.y > GAME_HEIGHT) {
            Object.assign(letter, generateBonusLetter());
        }
    });
}

// NORMAL LETTER COLLECTION
function checkLetterCollection() {
    if (collectedLetters.length >= MAX_COLLECTED) return;

    for (let i = letters.length - 1; i >= 0; i--) {
        if (isColliding(getPlayerBox(), getLetterBox(letters[i]))) {
            collectedLetters.push(letters[i].value);
            score += NORMAL_POINTS;

            totalLettersCollected++;
            normalLettersCollected++;

            letters.splice(i, 1);
            letters.push(generateLetter());

            updateHTML();
        }
    }
}

// BONUS LETTER COLLECTION
function checkBonusCollection() {
    if (collectedLetters.length >= MAX_COLLECTED) return;

    for (let i = bonusLetters.length - 1; i >= 0; i--) {
        if (
            isColliding(
                getPlayerBox(),
                getLetterBox(bonusLetters[i])
            )
        ) {
            collectedLetters.push(bonusLetters[i].value);
            score += BONUS_POINTS;

            totalLettersCollected++;
            bonusLettersCollected++;

            bonusLetters.splice(i, 1);
            bonusLetters.push(generateBonusLetter());

            updateHTML();
        }
    }
}

// WORD FORMATION
function formWord() {
    formedWord = collectedLetters.join("");
}

function removeLastLetter() {
    if (collectedLetters.length > 0) {
        collectedLetters.pop();
        formWord();
        validationMessage = "";
    }
}

// HINT SYSTEM
function showHint() {
    if (!gameRunning) return;

    if (hintCount < maxHints) {
        hintMessage =
            "Hint " + (hintCount + 1) + ": Next letter is " +
            targetWord[hintCount];

        hintCount++;
    } else {
        hintMessage = "No hints remaining!";
    }
}

// WORD VALIDATION
function validateWord() {
    if (!gameRunning) return;

    formWord();

    if (formedWord === targetWord) {
        score += WORD_BONUS;
        correctWordsBonus += WORD_BONUS;
        completedWords++;

        validationMessage = "CORRECT WORD!";
        validationColor = "#00ff99";

        if (currentChallenge === challenges.length - 1) {
            finishGame(true);
            return;
        }

        currentChallenge++;
        targetWord = challenges[currentChallenge];

        collectedLetters = [];
        formedWord = "";
        hintCount = 0;
        hintMessage = "Press H for a hint";

        createLetters();
        updateHTML();
    } else {
        validationMessage = "Wrong word! Try again.";
        validationColor = "#ff6666";
    }
}

// DIFFICULTY SYSTEM
function updateDifficulty() {
    let newLevel;
    let newName;

    if (timeLeft > 60) {
        newLevel = 1;
        newName = "EASY";
    } else if (timeLeft > 35) {
        newLevel = 2;
        newName = "MEDIUM";
    } else if (timeLeft > 15) {
        newLevel = 3;
        newName = "HARD";
    } else {
        newLevel = 4;
        newName = "EXTREME";
    }

    if (newLevel !== difficultyLevel) {
        difficultyLevel = newLevel;
        difficultyName = newName;

        letters.forEach(letter => {
            letter.speed = (1 + Math.random() * 2.5) * difficultyLevel;
        });

        bonusLetters.forEach(letter => {
            letter.speed = (1.5 + Math.random() * 2) * difficultyLevel;
        });
    }
}

// TIMER
function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (!gameRunning) return;

        timeLeft--;

        updateDifficulty();
        updateHTML();

        if (timeLeft <= 0) {
            timeLeft = 0;
            finishGame(false);
        }
    }, 1000);
}

// END GAME
function finishGame(won) {
    if (!gameRunning) return;

    gameRunning = false;
    gameWon = won;
    gameOver = !won;

    finalTime = timeLeft;

    clearInterval(timerInterval);
    timerInterval = null;

    cancelAnimationFrame(animationId);
    animationId = null;

    resetKeys();

    if (startBtn) {
        startBtn.disabled = false;
        startBtn.textContent = "Play Again";
    }

    updateHTML();
    drawGame();
}

// PERFORMANCE MESSAGE
function getPerformanceMessage() {
    if (gameWon && score >= 500) {
        return "EXCELLENT PERFORMANCE!";
    }

    if (gameWon) {
        return "GREAT JOB! WELL PLAYED!";
    }

    if (completedWords > 0) {
        return "GOOD TRY! KEEP PRACTICING!";
    }

    return "KEEP PRACTICING!";
}

// DRAW BACKGROUND
function drawBackground() {
    const gradient = ctx.createLinearGradient(
        0, 0, 0, GAME_HEIGHT
    );

    gradient.addColorStop(0, "#17143b");
    gradient.addColorStop(1, "#38245e");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Stars
    ctx.fillStyle = "#ffffff";

    for (let i = 0; i < 35; i++) {
        const x = (i * 97) % GAME_WIDTH;
        const y = (i * 53) % 220;

        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }
}

// DRAW ENVIRONMENT
function drawEnvironment() {
    ctx.fillStyle = "#6c4ab6";

    platforms.forEach(platform => {
        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );
    });

    ctx.fillStyle = "#32d6a0";
    ctx.fillRect(
        ground.x,
        ground.y,
        ground.width,
        ground.height
    );
}

// DRAW PLAYER
function drawPlayer() {
    // Body
    ctx.fillStyle = "#4cc9f0";
    ctx.fillRect(
        player.x,
        player.y + 15,
        player.width,
        player.height - 15
    );

    // Head
    ctx.fillStyle = "#ffd6a5";
    ctx.beginPath();
    ctx.arc(
        player.x + player.width / 2,
        player.y + 10,
        13,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Hair
    ctx.fillStyle = "#3a2417";
    ctx.fillRect(
        player.x + 10,
        player.y - 3,
        25,
        7
    );

    // Eyes
    ctx.fillStyle = "#222222";
    ctx.fillRect(player.x + 14, player.y + 8, 3, 3);
    ctx.fillRect(player.x + 27, player.y + 8, 3, 3);

    // Legs
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(player.x + 5, player.y + 52, 13, 8);
    ctx.fillRect(player.x + 27, player.y + 52, 13, 8);
}

// DRAW LETTERS
function drawLetters() {
    letters.forEach(letter => {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(
            letter.x + 14,
            letter.y + 14,
            15,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = "#242044";
        ctx.font = "bold 20px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
            letter.value,
            letter.x + 14,
            letter.y + 21
        );
    });
}

// DRAW BONUS LETTERS
function drawBonusLetters() {
    bonusLetters.forEach(letter => {
        ctx.fillStyle = "#ffd700";
        ctx.beginPath();
        ctx.arc(
            letter.x + 15,
            letter.y + 15,
            17,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = "#38245e";
        ctx.font = "bold 21px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
            letter.value,
            letter.x + 15,
            letter.y + 22
        );
    });
}

// DRAW GAME INFORMATION
function drawInformation() {
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px Arial";

    ctx.fillText("Challenge: " + (currentChallenge + 1) + "/3", 20, 28);
    ctx.fillText("Target: " + targetWord, 210, 28);
    ctx.fillText("Score: " + score, 440, 28);
    ctx.fillText("Time: " + timeLeft, 650, 28);

    ctx.font = "14px Arial";
    ctx.fillText("Collected: " + collectedLetters.join(" "), 20, 55);
    ctx.fillText("Difficulty: " + difficultyName, 210, 55);
    ctx.fillText(hintMessage, 440, 55);

    ctx.fillStyle = validationColor;
    ctx.font = "bold 16px Arial";
    ctx.fillText(validationMessage, 20, 85);
}

// DRAW GAME SUMMARY
function drawGameSummary() {
    ctx.fillStyle = "rgba(10, 10, 30, 0.92)";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.textAlign = "center";

    ctx.fillStyle = gameWon ? "#00ff99" : "#ff7777";
    ctx.font = "bold 34px Arial";
    ctx.fillText(
        gameWon ? "YOU WON!" : "GAME OVER",
        GAME_WIDTH / 2,
        65
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 19px Arial";

    const summary = [
        "Final Score: " + score,
        "Words Completed: " + completedWords + "/3",
        "Total Letters Collected: " + totalLettersCollected,
        "Normal Letters: " + normalLettersCollected,
        "Bonus Letters: " + bonusLettersCollected,
        "Word Bonus Points: " + correctWordsBonus,
        "Time Remaining: " + finalTime + " seconds",
        "Highest Difficulty: " + difficultyName
    ];

    summary.forEach((item, index) => {
        ctx.fillText(
            item,
            GAME_WIDTH / 2,
            115 + index * 31
        );
    });

    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 21px Arial";
    ctx.fillText(
        getPerformanceMessage(),
        GAME_WIDTH / 2,
        390
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "15px Arial";
    ctx.fillText(
        "Click PLAY AGAIN to restart",
        GAME_WIDTH / 2,
        425
    );
}

// MAIN DRAW FUNCTION
function drawGame() {
    drawBackground();
    drawEnvironment();

    if (!gameOver && !gameWon) {
        drawLetters();
        drawBonusLetters();
        drawPlayer();
        drawInformation();
    } else {
        drawGameSummary();
    }
}

// GAME LOOP
function gameLoop() {
    if (!gameRunning) return;

    updatePlayer();
    updateLetters();

    checkLetterCollection();
    checkBonusCollection();

    drawGame();

    if (gameRunning) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

// RESET KEYBOARD
function resetKeys() {
    keys.left = false;
    keys.right = false;
    keys.up = false;
    keys.down = false;
}

// RESET GAME
function startGame() {
    clearInterval(timerInterval);
    cancelAnimationFrame(animationId);

    score = 0;
    timeLeft = GAME_TIME;

    currentChallenge = 0;
    targetWord = challenges[0];

    gameRunning = true;
    gameOver = false;
    gameWon = false;

    collectedLetters = [];
    formedWord = "";

    hintCount = 0;
    hintMessage = "Press H for a hint";

    difficultyLevel = 1;
    difficultyName = "EASY";

    validationMessage = "";
    validationColor = "#ffffff";

    finalTime = GAME_TIME;

    totalLettersCollected = 0;
    normalLettersCollected = 0;
    bonusLettersCollected = 0;
    completedWords = 0;
    correctWordsBonus = 0;

    player.x = 370;
    player.y = 330;

    resetKeys();
    createLetters();

    if (startBtn) {
        startBtn.disabled = true;
        startBtn.textContent = "Game Running...";
    }

    updateHTML();
    drawGame();

    startTimer();

    cancelAnimationFrame(animationId);
    animationId = requestAnimationFrame(gameLoop);
}

// KEYBOARD EVENTS
document.addEventListener("keydown", event => {
    if (!gameRunning) return;

    if (
        ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown",
         "Backspace", "Enter", " "].includes(event.key)
    ) {
        event.preventDefault();
    }

    if (event.key === "ArrowLeft") keys.left = true;
    if (event.key === "ArrowRight") keys.right = true;
    if (event.key === "ArrowUp") keys.up = true;
    if (event.key === "ArrowDown") keys.down = true;

    if (event.key === "Enter") {
        validateWord();
    }

    if (event.key === "Backspace") {
        removeLastLetter();
    }

    if (event.key.toLowerCase() === "h") {
        showHint();
    }
});

document.addEventListener("keyup", event => {
    if (event.key === "ArrowLeft") keys.left = false;
    if (event.key === "ArrowRight") keys.right = false;
    if (event.key === "ArrowUp") keys.up = false;
    if (event.key === "ArrowDown") keys.down = false;
});

// START BUTTON
if (startBtn) {
    startBtn.addEventListener("click", startGame);
}

// INITIAL SCREEN
drawBackground();
drawEnvironment();

ctx.textAlign = "center";
ctx.fillStyle = "#ffffff";
ctx.font = "bold 36px Arial";
ctx.fillText("WORD BUILDER", GAME_WIDTH / 2, 170);

ctx.font = "20px Arial";
ctx.fillText(
    "Collect letters and build the correct words!",
    GAME_WIDTH / 2,
    215
);

ctx.font = "16px Arial";
ctx.fillText(
    "Your challenges: FIRE  |  TREE  |  STAR",
    GAME_WIDTH / 2,
    255
);

updateHTML();
