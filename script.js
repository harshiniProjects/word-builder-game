
/* ==========================================
   WORD BUILDER - G0377
   PHASE 25 - THREE LEVELS & FINAL UI
========================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");

const GAME_WIDTH = 800;
const GAME_HEIGHT = 450;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// LEVEL SETTINGS
const levels = [
    {
        name: "EASY",
        word: "FIRE",
        time: 60,
        speed: 1,
        background: "#12372A",
        ground: "#16A34A",
        platform: "#86EFAC"
    },
    {
        name: "MEDIUM",
        word: "TREE",
        time: 45,
        speed: 1.5,
        background: "#422006",
        ground: "#D97706",
        platform: "#FCD34D"
    },
    {
        name: "HARD",
        word: "STAR",
        time: 30,
        speed: 2,
        background: "#3B1025",
        ground: "#DC2626",
        platform: "#FDA4AF"
    }
];

const MAX_COLLECTED = 12;
const NORMAL_POINTS = 10;
const BONUS_POINTS = 20;
const WORD_BONUS = 50;

// GAME STATE
let score = 0;
let currentLevel = 0;
let timeLeft = levels[0].time;

let gameRunning = false;
let gameOver = false;
let gameWon = false;

let timerInterval = null;
let animationId = null;

let letters = [];
let bonusLetters = [];

let collectedLetters = [];
let formedWord = "";

let hintCount = 0;
let hintMessage = "Press H for a hint";

let validationMessage = "";
let validationColor = "#ffffff";

let totalLettersCollected = 0;
let normalLettersCollected = 0;
let bonusLettersCollected = 0;
let completedWords = 0;
let wordBonusPoints = 0;

let totalTimeRemaining = 0;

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

// KEYBOARD
const keys = {
    left: false,
    right: false,
    up: false,
    down: false
};

// CURRENT LEVEL DATA
function getCurrentLevel() {
    return levels[currentLevel];
}

// HTML DISPLAY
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
    updateText(["level", "levelValue"], currentLevel + 1);
    updateText(
        ["target-word", "targetWord"],
        getCurrentLevel().word
    );
}

// LETTER GENERATION
function getRandomLetter() {
    const targetLetters = getCurrentLevel().word.split("");

    if (Math.random() < 0.75) {
        return targetLetters[
            Math.floor(Math.random() * targetLetters.length)
        ];
    }

    return String.fromCharCode(
        65 + Math.floor(Math.random() * 26)
    );
}

function generateLetter() {
    return {
        value: getRandomLetter(),
        x: 20 + Math.random() * 750,
        y: -20 - Math.random() * 250,
        size: 28,
        speed: (1 + Math.random() * 2) * getCurrentLevel().speed
    };
}

function generateBonusLetter() {
    const targetLetters = getCurrentLevel().word.split("");

    return {
        value: targetLetters[
            Math.floor(Math.random() * targetLetters.length)
        ],
        x: 20 + Math.random() * 750,
        y: -30 - Math.random() * 250,
        size: 30,
        speed: (1.5 + Math.random() * 2) * getCurrentLevel().speed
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

// COLLISION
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

    const targetWord = getCurrentLevel().word;

    if (hintCount < targetWord.length) {
        hintMessage =
            "Hint: Next letter is " + targetWord[hintCount];

        hintCount++;
    } else {
        hintMessage = "No hints remaining!";
    }
}

// LEVEL TIMER
function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (!gameRunning) return;

        timeLeft--;
        updateHTML();

        if (timeLeft <= 0) {
            timeLeft = 0;
            totalTimeRemaining += timeLeft;
            finishGame(false);
        }
    }, 1000);
}

// WORD VALIDATION
function validateWord() {
    if (!gameRunning) return;

    formWord();

    const targetWord = getCurrentLevel().word;

    if (formedWord === targetWord) {
        score += WORD_BONUS;
        wordBonusPoints += WORD_BONUS;
        completedWords++;

        totalTimeRemaining += timeLeft;

        validationMessage = "CORRECT WORD!";
        validationColor = "#00ff99";

        // FINAL LEVEL COMPLETED
        if (currentLevel === levels.length - 1) {
            finishGame(true);
            return;
        }

        // MOVE TO NEXT LEVEL
        currentLevel++;

        timeLeft = getCurrentLevel().time;

        collectedLetters = [];
        formedWord = "";

        hintCount = 0;
        hintMessage = "Press H for a hint";

        validationMessage = "LEVEL COMPLETED! NEXT LEVEL!";
        validationColor = "#ffd700";

        player.x = 370;
        player.y = 330;

        createLetters();
        startTimer();
        updateHTML();
    } else {
        validationMessage = "Wrong word! Try again.";
        validationColor = "#ff6666";
    }
}

// GAME END
function finishGame(won) {
    if (!gameRunning) return;

    gameRunning = false;
    gameWon = won;
    gameOver = !won;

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

// BACKGROUND
function drawBackground() {
    const level = getCurrentLevel();

    const gradient = ctx.createLinearGradient(
        0, 0, 0, GAME_HEIGHT
    );

    gradient.addColorStop(0, level.background);
    gradient.addColorStop(1, "#17143b");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
}

// ENVIRONMENT
function drawEnvironment() {
    const level = getCurrentLevel();

    ctx.fillStyle = level.platform;

    platforms.forEach(platform => {
        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );
    });

    ctx.fillStyle = level.ground;

    ctx.fillRect(
        ground.x,
        ground.y,
        ground.width,
        ground.height
    );
}

// PLAYER
function drawPlayer() {
    ctx.fillStyle = "#4cc9f0";

    ctx.fillRect(
        player.x,
        player.y + 15,
        player.width,
        player.height - 15
    );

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

    ctx.fillStyle = "#3a2417";
    ctx.fillRect(player.x + 10, player.y - 3, 25, 7);

    ctx.fillStyle = "#222222";
    ctx.fillRect(player.x + 14, player.y + 8, 3, 3);
    ctx.fillRect(player.x + 27, player.y + 8, 3, 3);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(player.x + 5, player.y + 52, 13, 8);
    ctx.fillRect(player.x + 27, player.y + 52, 13, 8);
}

// NORMAL LETTERS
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

// BONUS LETTERS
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

// GAME INFORMATION
function drawInformation() {
    const level = getCurrentLevel();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px Arial";

    ctx.fillText(
        "LEVEL: " + (currentLevel + 1) + "/3",
        20, 27
    );

    ctx.fillText(
        "WORD: " + level.word,
        190, 27
    );

    ctx.fillText(
        "SCORE: " + score,
        390, 27
    );

    ctx.fillText(
        "TIME: " + timeLeft,
        650, 27
    );

    ctx.font = "14px Arial";

    ctx.fillText(
        "Letters: " + collectedLetters.join(" "),
        20, 55
    );

    ctx.fillText(
        "Difficulty: " + level.name,
        250, 55
    );

    ctx.fillText(
        hintMessage,
        450, 55
    );

    ctx.fillStyle = validationColor;
    ctx.font = "bold 16px Arial";

    ctx.fillText(
        validationMessage,
        20, 85
    );
}

// FINAL SUMMARY
function drawGameSummary() {
    ctx.fillStyle = "rgba(10, 10, 30, 0.94)";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.textAlign = "center";

    ctx.fillStyle = gameWon ? "#00ff99" : "#ff7777";
    ctx.font = "bold 36px Arial";

    ctx.fillText(
        gameWon ? "ALL LEVELS COMPLETED!" : "GAME OVER!",
        GAME_WIDTH / 2,
        60
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 19px Arial";

    const summary = [
        "Final Score: " + score,
        "Levels Completed: " + completedWords + "/3",
        "Total Letters Collected: " + totalLettersCollected,
        "Normal Letters: " + normalLettersCollected,
        "Bonus Letters: " + bonusLettersCollected,
        "Word Bonus Points: " + wordBonusPoints
    ];

    summary.forEach((item, index) => {
        ctx.fillText(
            item,
            GAME_WIDTH / 2,
            115 + index * 34
        );
    });

    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 22px Arial";

    ctx.fillText(
        getPerformanceMessage(),
        GAME_WIDTH / 2,
        350
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "16px Arial";

    ctx.fillText(
        "Click PLAY AGAIN to restart",
        GAME_WIDTH / 2,
        405
    );
}

// DRAW GAME
function drawGame() {
    drawBackground();
    drawEnvironment();

    if (gameOver || gameWon) {
        drawGameSummary();
        return;
    }

    drawLetters();
    drawBonusLetters();
    drawPlayer();
    drawInformation();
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

// START / RESTART
function startGame() {
    clearInterval(timerInterval);
    cancelAnimationFrame(animationId);

    score = 0;
    currentLevel = 0;
    timeLeft = levels[0].time;

    gameRunning = true;
    gameOver = false;
    gameWon = false;

    collectedLetters = [];
    formedWord = "";

    hintCount = 0;
    hintMessage = "Press H for a hint";

    validationMessage = "";
    validationColor = "#ffffff";

    totalLettersCollected = 0;
    normalLettersCollected = 0;
    bonusLettersCollected = 0;
    completedWords = 0;
    wordBonusPoints = 0;
    totalTimeRemaining = 0;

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

    animationId = requestAnimationFrame(gameLoop);
}

// KEYBOARD CONTROLS
document.addEventListener("keydown", event => {
    if (!gameRunning) return;

    if (
        ["ArrowLeft", "ArrowRight", "ArrowUp",
         "ArrowDown", "Backspace", "Enter"].includes(event.key)
    ) {
        event.preventDefault();
    }

    if (event.key === "ArrowLeft") keys.left = true;
    if (event.key === "ArrowRight") keys.right = true;
    if (event.key === "ArrowUp") keys.up = true;
    if (event.key === "ArrowDown") keys.down = true;

    if (event.key === "Enter") validateWord();
    if (event.key === "Backspace") removeLastLetter();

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
ctx.font = "bold 38px Arial";

ctx.fillText(
    "WORD BUILDER",
    GAME_WIDTH / 2,
    160
);

ctx.font = "20px Arial";

ctx.fillText(
    "Collect letters and build the correct words!",
    GAME_WIDTH / 2,
    210
);

ctx.font = "bold 18px Arial";
ctx.fillStyle = "#ffd700";

ctx.fillText(
    "LEVEL 1: FIRE  |  LEVEL 2: TREE  |  LEVEL 3: STAR",
    GAME_WIDTH / 2,
    260
);

updateHTML();
