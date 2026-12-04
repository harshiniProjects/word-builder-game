
/* =====================================
   WORD BUILDER - G0377
   PHASE 23 - FINAL SCORE AND GAME SUMMARY
===================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");

const GAME_WIDTH = 800;
const GAME_HEIGHT = 450;

// GAME VARIABLES
let score = 0;
let timeLeft = 90;

let gameRunning = false;
let gameOver = false;
let gameWon = false;

let timerInterval = null;
let animationId = null;

// CHALLENGES
const wordChallenges = ["FIRE", "TREE", "STAR"];

let currentChallenge = 0;
let targetWord = wordChallenges[0];

let collectedLetters = [];
let formedWord = "";

const maxCollectedLetters = 12;

// SCORE SETTINGS
const NORMAL_POINTS = 10;
const BONUS_POINTS = 20;
const WORD_BONUS = 50;

// STATISTICS
let totalLettersCollected = 0;
let normalLettersCollected = 0;
let bonusLettersCollected = 0;
let completedWords = 0;
let correctWordsBonus = 0;
let finalTime = 0;

// DIFFICULTY
let difficultyLevel = 1;
let difficultyMessage = "EASY";

let normalSpeedMultiplier = 1;
let bonusSpeedMultiplier = 1;

// HINT SYSTEM
let hintCount = 0;
const maxHints = 4;
let hintMessage = "Press H for a hint";

// MESSAGES
let validationMessage = "Collect letters to form FIRE";
let messageColor = "#ffffff";

// PLAYER
const player = {
    x: 370,
    y: 330,
    width: 45,
    height: 60,
    speed: 5
};

// GROUND
const ground = {
    x: 0,
    y: 390,
    width: 800,
    height: 60
};

// PLATFORMS
const platforms = [
    { x: 65, y: 315, width: 130, height: 15 },
    { x: 250, y: 260, width: 130, height: 15 },
    { x: 445, y: 315, width: 130, height: 15 },
    { x: 625, y: 245, width: 125, height: 15 }
];

// LETTER ARRAYS
let letters = [];
let bonusLetters = [];

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// KEYBOARD
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    ArrowDown: false
};

// =====================================
// ADVANCED LETTER GENERATION
// =====================================

function getRandomLetter() {
    const requiredLetters = targetWord.split("");

    if (Math.random() < 0.75) {
        return requiredLetters[
            Math.floor(Math.random() * requiredLetters.length)
        ];
    }

    return alphabet[
        Math.floor(Math.random() * alphabet.length)
    ];
}

function generateLetter() {
    return {
        x: 20 + Math.random() * 740,
        y: -30 - Math.random() * 100,
        width: 30,
        height: 30,
        speed: (1 + Math.random() * 2.5) * normalSpeedMultiplier,
        value: getRandomLetter()
    };
}

function generateBonusLetter() {
    const requiredLetters = targetWord.split("");

    return {
        x: 20 + Math.random() * 740,
        y: -50 - Math.random() * 100,
        width: 34,
        height: 34,
        speed: (1.5 + Math.random() * 2) * bonusSpeedMultiplier,
        value: requiredLetters[
            Math.floor(Math.random() * requiredLetters.length)
        ],
        points: BONUS_POINTS
    };
}

function createLetters() {
    letters = [];
    bonusLetters = [];

    for (let i = 0; i < 10; i++) {
        const letter = generateLetter();
        letter.y = -i * 65;
        letters.push(letter);
    }

    for (let i = 0; i < 3; i++) {
        const bonus = generateBonusLetter();
        bonus.y = -i * 150 - 100;
        bonusLetters.push(bonus);
    }
}

// =====================================
// DIFFICULTY ENHANCEMENT
// =====================================

function updateDifficulty() {
    let newLevel = 1;

    if (timeLeft <= 15) {
        newLevel = 4;
    } else if (timeLeft <= 30) {
        newLevel = 3;
    } else if (timeLeft <= 45) {
        newLevel = 2;
    }

    if (newLevel !== difficultyLevel) {
        difficultyLevel = newLevel;

        normalSpeedMultiplier = 1 + (difficultyLevel - 1) * 0.35;
        bonusSpeedMultiplier = 1 + (difficultyLevel - 1) * 0.30;

        difficultyMessage = [
            "",
            "EASY",
            "MEDIUM",
            "HARD",
            "EXTREME"
        ][difficultyLevel];

        letters.forEach(letter => {
            letter.speed = (1 + Math.random() * 2.5) * normalSpeedMultiplier;
        });

        bonusLetters.forEach(letter => {
            letter.speed = (1.5 + Math.random() * 2) * bonusSpeedMultiplier;
        });

        validationMessage = "Difficulty increased: " + difficultyMessage;
        messageColor = "#ffcc66";
    }
}

// =====================================
// PLAYER MOVEMENT
// =====================================

function updatePlayer() {
    if (keys.ArrowLeft) player.x -= player.speed;
    if (keys.ArrowRight) player.x += player.speed;
    if (keys.ArrowUp) player.y -= player.speed;
    if (keys.ArrowDown) player.y += player.speed;

    player.x = Math.max(0, Math.min(GAME_WIDTH - player.width, player.x));
    player.y = Math.max(0, Math.min(ground.y - player.height, player.y));
}

// =====================================
// UPDATE LETTERS
// =====================================

function updateLetters() {
    letters.forEach((letter, index) => {
        letter.y += letter.speed;

        if (letter.y > GAME_HEIGHT) {
            letters[index] = generateLetter();
        }
    });
}

function updateBonusLetters() {
    bonusLetters.forEach((letter, index) => {
        letter.y += letter.speed;

        if (letter.y > GAME_HEIGHT) {
            bonusLetters[index] = generateBonusLetter();
        }
    });
}

// =====================================
// COLLISION DETECTION
// =====================================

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

// =====================================
// NORMAL LETTER COLLECTION
// =====================================

function checkLetterCollection() {
    letters.forEach((letter, index) => {
        if (isColliding(getPlayerBox(), letter)) {
            if (collectedLetters.length < maxCollectedLetters) {
                collectedLetters.push(letter.value);

                score += NORMAL_POINTS;
                totalLettersCollected++;
                normalLettersCollected++;

                validationMessage = "Letter collected! +10";
                messageColor = "#ffffff";
            } else {
                validationMessage = "Letter storage is full!";
                messageColor = "#ff7777";
            }

            letters[index] = generateLetter();
        }
    });
}

// =====================================
// BONUS LETTER COLLECTION
// =====================================

function checkBonusCollection() {
    bonusLetters.forEach((letter, index) => {
        if (isColliding(getPlayerBox(), letter)) {
            if (collectedLetters.length < maxCollectedLetters) {
                collectedLetters.push(letter.value);

                score += BONUS_POINTS;
                totalLettersCollected++;
                bonusLettersCollected++;

                validationMessage = "BONUS LETTER! +20 POINTS";
                messageColor = "#ffd700";
            } else {
                validationMessage = "Letter storage is full!";
                messageColor = "#ff7777";
            }

            bonusLetters[index] = generateBonusLetter();
        }
    });
}

// =====================================
// WORD CHALLENGES
// =====================================

function formWord() {
    formedWord = collectedLetters.join("");
    validateWord();
}

function validateWord() {
    formedWord = collectedLetters.join("");

    if (formedWord === targetWord) {
        score += WORD_BONUS;
        correctWordsBonus += WORD_BONUS;

        completedWords++;
        currentChallenge++;

        if (currentChallenge >= wordChallenges.length) {
            gameWon = true;
            gameRunning = false;

            finalTime = timeLeft;

            validationMessage = "ALL WORDS COMPLETED!";
            messageColor = "#00ff88";

            clearInterval(timerInterval);
            drawGame();
            return;
        }

        targetWord = wordChallenges[currentChallenge];

        collectedLetters = [];
        formedWord = "";

        hintCount = 0;
        hintMessage = "Press H for a hint";

        createLetters();

        validationMessage = "Correct! Next word: " + targetWord;
        messageColor = "#00ff88";

    } else {
        validationMessage = "Wrong word! Try again.";
        messageColor = "#ff7777";
    }
}

function removeLastLetter() {
    if (collectedLetters.length > 0 && gameRunning) {
        collectedLetters.pop();
        formedWord = collectedLetters.join("");

        validationMessage = "Last letter removed";
        messageColor = "#ffffff";
    }
}

// =====================================
// HINT SYSTEM
// =====================================

function showHint() {
    if (!gameRunning) return;

    if (hintCount >= maxHints) {
        hintMessage = "No hints remaining!";
        return;
    }

    const nextLetter = targetWord[hintCount];

    hintMessage = "HINT: NEXT LETTER IS " + nextLetter;
    hintCount++;
}

// =====================================
// TIMER
// =====================================

function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (gameRunning && timeLeft > 0) {
            timeLeft--;
            updateDifficulty();
        }

        if (timeLeft <= 0 && !gameWon) {
            gameRunning = false;
            gameOver = true;

            finalTime = timeLeft;

            clearInterval(timerInterval);
            drawGame();
        }
    }, 1000);
}

// =====================================
// DRAW BACKGROUND
// =====================================

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, GAME_WIDTH, GAME_HEIGHT);

    gradient.addColorStop(0, "#17143b");
    gradient.addColorStop(1, "#43216b");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    for (let i = 0; i < 35; i++) {
        const x = (i * 97) % GAME_WIDTH;
        const y = (i * 53) % 220;

        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

// =====================================
// DRAW GROUND AND PLATFORMS
// =====================================

function drawGround() {
    ctx.fillStyle = "#25164d";
    ctx.fillRect(ground.x, ground.y, ground.width, ground.height);

    ctx.fillStyle = "#a855f7";
    ctx.fillRect(0, ground.y, GAME_WIDTH, 4);
}

function drawPlatforms() {
    platforms.forEach(platform => {
        ctx.fillStyle = "#9333ea";
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

        ctx.fillStyle = "#d8b4fe";
        ctx.fillRect(platform.x, platform.y, platform.width, 3);
    });
}

// =====================================
// DRAW PLAYER
// =====================================

function drawPlayer() {
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(player.x + 7, player.y + 20, 31, 30);

    ctx.fillStyle = "#ffd6a5";
    ctx.beginPath();
    ctx.arc(player.x + 22, player.y + 13, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#29202b";
    ctx.beginPath();
    ctx.arc(player.x + 22, player.y + 9, 13, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#222222";
    ctx.fillRect(player.x + 16, player.y + 13, 3, 3);
    ctx.fillRect(player.x + 26, player.y + 13, 3, 3);

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(player.x + 9, player.y + 50, 10, 9);
    ctx.fillRect(player.x + 27, player.y + 50, 10, 9);
}

// =====================================
// DRAW LETTERS
// =====================================

function drawLetters() {
    letters.forEach(letter => {
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.roundRect(letter.x, letter.y, letter.width, letter.height, 7);
        ctx.fill();

        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 20px Arial";
        ctx.textAlign = "center";

        ctx.fillText(letter.value, letter.x + 15, letter.y + 22);
    });
}

function drawBonusLetters() {
    bonusLetters.forEach(letter => {
        ctx.fillStyle = "#ffd700";
        ctx.beginPath();
        ctx.roundRect(letter.x, letter.y, letter.width, letter.height, 8);
        ctx.fill();

        ctx.fillStyle = "#43210b";
        ctx.font = "bold 21px Arial";
        ctx.textAlign = "center";

        ctx.fillText(letter.value, letter.x + 17, letter.y + 23);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px Arial";
        ctx.fillText("+20", letter.x + 17, letter.y - 5);
    });
}

// =====================================
// DRAW GAME INFORMATION
// =====================================

function drawGameInfo() {
    ctx.textAlign = "left";
    ctx.font = "bold 17px Arial";

    ctx.fillStyle = "#ffffff";
    ctx.fillText("SCORE: " + score, 20, 30);

    ctx.fillStyle = timeLeft <= 10 ? "#ff4444" : "#ffffff";
    ctx.fillText("TIME: " + timeLeft, 680, 30);

    ctx.fillStyle = "#ffd700";
    ctx.fillText("BONUS: +20", 20, 55);

    ctx.fillStyle = "#ffffff";
    ctx.fillText("LEVEL 2", 680, 55);

    ctx.fillStyle = "#ffcc66";
    ctx.fillText("DIFFICULTY: " + difficultyMessage, 320, 30);

    ctx.fillStyle = "#67e8f9";
    ctx.fillText(
        "CHALLENGE: " + (currentChallenge + 1) + "/" + wordChallenges.length,
        320,
        55
    );
}

// =====================================
// DRAW WORD INFORMATION
// =====================================

function drawWordInfo() {
    ctx.textAlign = "left";
    ctx.font = "bold 17px Arial";

    ctx.fillStyle = "#ffffff";
    ctx.fillText("TARGET WORD: " + targetWord, 20, 85);

    ctx.fillStyle = "#facc15";
    ctx.fillText("COLLECTED: " + collectedLetters.join(" "), 20, 115);

    ctx.fillStyle = "#ffffff";
    ctx.fillText("FORMED WORD: " + formedWord, 20, 145);

    ctx.fillStyle = messageColor;
    ctx.fillText(validationMessage, 20, 175);

    ctx.fillStyle = "#67e8f9";
    ctx.fillText(hintMessage, 20, 205);

    ctx.fillStyle = "#ffffff";
    ctx.font = "14px Arial";

    ctx.fillText("HINTS USED: " + hintCount + "/" + maxHints, 20, 230);

    ctx.fillText(
        "ENTER: Check | BACKSPACE: Remove | H: Hint",
        20,
        255
    );
}

// =====================================
// DRAW COLLECTION SLOTS
// =====================================

function drawCollectedLetters() {
    const startX = 20;
    const startY = 280;

    for (let i = 0; i < maxCollectedLetters; i++) {
        const x = startX + i * 40;

        ctx.fillStyle = "#312e81";
        ctx.fillRect(x, startY, 32, 35);

        ctx.strokeStyle = "#a78bfa";
        ctx.strokeRect(x, startY, 32, 35);

        if (collectedLetters[i]) {
            ctx.fillStyle = "#facc15";
            ctx.font = "bold 20px Arial";
            ctx.textAlign = "center";

            ctx.fillText(collectedLetters[i], x + 16, startY + 24);
        }
    }
}

// =====================================
// PHASE 23 - GAME SUMMARY
// =====================================

function getPerformanceMessage() {
    if (gameWon && score >= 500) {
        return "EXCELLENT PERFORMANCE!";
    }

    if (gameWon) {
        return "GREAT JOB! WELL PLAYED!";
    }

    if (completedWords >= 1) {
        return "GOOD TRY! KEEP PRACTICING!";
    }

    return "KEEP PRACTICING!";
}

function drawGameSummary() {
    ctx.fillStyle = "rgba(10, 5, 30, 0.96)";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.textAlign = "center";

    ctx.fillStyle = gameWon ? "#00ff88" : "#ff7777";
    ctx.font = "bold 30px Arial";

    ctx.fillText(
        gameWon ? "LEVEL 2 COMPLETED!" : "GAME OVER!",
        GAME_WIDTH / 2,
        55
    );

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 24px Arial";

    ctx.fillText(
        "FINAL SCORE: " + score,
        GAME_WIDTH / 2,
        100
    );

    ctx.textAlign = "left";
    ctx.font = "bold 17px Arial";
    ctx.fillStyle = "#ffffff";

    const summaryItems = [
        "Words Completed: " + completedWords + "/3",
        "Total Letters Collected: " + totalLettersCollected,
        "Normal Letters: " + normalLettersCollected,
        "Bonus Letters: " + bonusLettersCollected,
        "Word Bonus Points: " + correctWordsBonus,
        "Time Remaining: " + finalTime + " seconds",
        "Difficulty Reached: " + difficultyMessage
    ];

    summaryItems.forEach((item, index) => {
        ctx.fillText(item, 175, 155 + index * 31);
    });

    ctx.textAlign = "center";
    ctx.fillStyle = "#67e8f9";
    ctx.font = "bold 19px Arial";

    ctx.fillText(
        getPerformanceMessage(),
        GAME_WIDTH / 2,
        405
    );
}

// =====================================
// RESULT SCREEN
// =====================================

function drawResultScreen() {
    drawGameSummary();
}

// =====================================
// DRAW GAME
// =====================================

function drawGame() {
    drawBackground();
    drawGround();
    drawPlatforms();

    drawGameInfo();
    drawWordInfo();
    drawCollectedLetters();

    drawLetters();
    drawBonusLetters();

    drawPlayer();

    if (gameOver || gameWon) {
        drawResultScreen();
    }
}

// =====================================
// GAME LOOP
// =====================================

function gameLoop() {
    if (!gameRunning) return;

    updatePlayer();
    updateLetters();
    updateBonusLetters();

    checkLetterCollection();
    checkBonusCollection();

    drawGame();

    animationId = requestAnimationFrame(gameLoop);
}

// =====================================
// KEYBOARD CONTROLS
// =====================================

document.addEventListener("keydown", function(event) {
    if (keys.hasOwnProperty(event.key)) {
        keys[event.key] = true;
        event.preventDefault();
    }

    if (event.key === "Enter" && gameRunning) {
        formWord();
    }

    if (event.key === "Backspace" && gameRunning) {
        event.preventDefault();
        removeLastLetter();
    }

    if (event.key.toLowerCase() === "h" && !event.repeat) {
        showHint();
    }
});

document.addEventListener("keyup", function(event) {
    if (keys.hasOwnProperty(event.key)) {
        keys[event.key] = false;
    }
});

// =====================================
// START GAME
// =====================================

function startGame() {
    if (gameRunning || gameOver || gameWon) return;

    score = 0;
    timeLeft = 90;

    gameRunning = true;
    gameOver = false;
    gameWon = false;

    currentChallenge = 0;
    targetWord = wordChallenges[0];

    totalLettersCollected = 0;
    normalLettersCollected = 0;
    bonusLettersCollected = 0;
    completedWords = 0;
    correctWordsBonus = 0;
    finalTime = 0;

    difficultyLevel = 1;
    difficultyMessage = "EASY";

    normalSpeedMultiplier = 1;
    bonusSpeedMultiplier = 1;

    collectedLetters = [];
    formedWord = "";

    hintCount = 0;
    hintMessage = "Press H for a hint";

    validationMessage = "Collect letters to form FIRE";
    messageColor = "#ffffff";

    player.x = 370;
    player.y = 330;

    createLetters();

    drawGame();

    startTimer();
    gameLoop();

    startBtn.disabled = true;
}

startBtn.addEventListener("click", startGame);

// INITIAL DISPLAY
drawGame();
