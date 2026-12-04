
/* =====================================
   WORD BUILDER - G0377
   PHASE 18 - BONUS LETTER COLLECTION
===================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 800;
const GAME_HEIGHT = 450;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// GAME VARIABLES
let score = 0;
let timeLeft = 60;
let timerInterval = null;

let gameRunning = false;
let gameOver = false;
let gameWon = false;

let collectedLetters = [];
const maxCollectedLetters = 12;

let targetWord = "APPLE";
let formedWord = "";

let validationMessage = "Collect letters and form FIRE";
let validationColor = "#ffffff";

let wordAlreadyScored = false;

const NORMAL_POINTS = 10;
const BONUS_POINTS = 20;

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
    width: 800,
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
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    ArrowDown: false
};

// LETTERS
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
let letters = [];
let bonusLetters = [];

// GENERATE NORMAL LETTER
function generateLetter() {
    return {
        x: Math.random() * (GAME_WIDTH - 35),
        y: -Math.random() * 300,
        width: 30,
        height: 30,
        value: alphabet[Math.floor(Math.random() * 26)],
        speed: 1 + Math.random() * 1.5
    };
}

// GENERATE BONUS LETTER
function generateBonusLetter() {
    return {
        x: 50 + Math.random() * (GAME_WIDTH - 100),
        y: -Math.random() * 500,
        width: 34,
        height: 34,
        value: alphabet[Math.floor(Math.random() * 26)],
        speed: 1.2 + Math.random() * 1.5
    };
}

// CREATE LETTERS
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

// BACKGROUND
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 800, 450);

    gradient.addColorStop(0, "#160b35");
    gradient.addColorStop(1, "#32105c");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 450);

    for (let i = 0; i < 35; i++) {
        ctx.fillStyle = "rgba(255,255,255,0.4)";
        ctx.fillRect((i * 97) % 800, (i * 53) % 220, 3, 3);
    }

    ctx.fillStyle = "rgba(168,85,247,0.12)";

    ctx.beginPath();
    ctx.arc(150, 150, 90, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(650, 120, 110, 0, Math.PI * 2);
    ctx.fill();
}

// GROUND
function drawGround() {
    ctx.fillStyle = "#241044";
    ctx.fillRect(ground.x, ground.y, ground.width, ground.height);

    ctx.strokeStyle = "#c084fc";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, ground.y);
    ctx.lineTo(800, ground.y);
    ctx.stroke();
}

// PLATFORMS
function drawPlatforms() {
    platforms.forEach(platform => {
        ctx.fillStyle = "#6b21a8";
        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        ctx.strokeStyle = "#d8b4fe";
        ctx.lineWidth = 2;
        ctx.strokeRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );
    });
}

// PLAYER
function drawPlayer() {
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(
        player.x + 22, player.y + 62,
        25, 6, 0, 0, Math.PI * 2
    );
    ctx.fill();

    ctx.fillStyle = "#1e40af";
    ctx.fillRect(player.x + 8, player.y + 42, 12, 16);
    ctx.fillRect(player.x + 25, player.y + 42, 12, 16);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(player.x + 5, player.y + 55, 17, 5);
    ctx.fillRect(player.x + 23, player.y + 55, 17, 5);

    ctx.fillStyle = "#4cc9f0";
    ctx.fillRect(player.x + 5, player.y + 20, 35, 25);

    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(player.x, player.y + 23, 6, 18);
    ctx.fillRect(player.x + 39, player.y + 23, 6, 18);

    ctx.beginPath();
    ctx.arc(player.x + 22, player.y + 11, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#292524";
    ctx.fillRect(player.x + 10, player.y - 2, 25, 7);

    ctx.fillStyle = "#111827";
    ctx.fillRect(player.x + 16, player.y + 8, 3, 3);
    ctx.fillRect(player.x + 27, player.y + 8, 3, 3);

    ctx.strokeStyle = "#7c2d12";
    ctx.beginPath();
    ctx.arc(
        player.x + 22, player.y + 13,
        5, 0.1, Math.PI - 0.1
    );
    ctx.stroke();
}

// NORMAL LETTERS
function drawLetters() {
    letters.forEach(letter => {
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.roundRect(
            letter.x, letter.y,
            letter.width, letter.height, 7
        );
        ctx.fill();

        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#facc15";
        ctx.font = "bold 20px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            letter.value,
            letter.x + 15,
            letter.y + 22
        );
    });
}

// BONUS LETTERS
function drawBonusLetters() {
    bonusLetters.forEach(bonus => {
        ctx.shadowColor = "#facc15";
        ctx.shadowBlur = 18;

        ctx.fillStyle = "#92400e";
        ctx.beginPath();
        ctx.roundRect(
            bonus.x, bonus.y,
            bonus.width, bonus.height, 9
        );
        ctx.fill();

        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.shadowBlur = 0;

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 21px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            bonus.value,
            bonus.x + 17,
            bonus.y + 24
        );

        ctx.fillStyle = "#fde047";
        ctx.font = "bold 11px Arial";

        ctx.fillText(
            "+20",
            bonus.x + 17,
            bonus.y - 5
        );
    });
}

// PLAYER MOVEMENT
function updatePlayer() {
    if (keys.ArrowLeft) player.x -= player.speed;
    if (keys.ArrowRight) player.x += player.speed;
    if (keys.ArrowUp) player.y -= player.speed;
    if (keys.ArrowDown) player.y += player.speed;

    player.x = Math.max(0, Math.min(800 - player.width, player.x));
    player.y = Math.max(0, Math.min(ground.y - player.height, player.y));
}

// UPDATE LETTERS
function updateLetters() {
    letters.forEach(letter => {
        letter.y += letter.speed;

        if (letter.y > GAME_HEIGHT) {
            Object.assign(letter, generateLetter());
        }
    });
}

// UPDATE BONUS LETTERS
function updateBonusLetters() {
    bonusLetters.forEach(bonus => {
        bonus.y += bonus.speed;

        if (bonus.y > GAME_HEIGHT) {
            Object.assign(bonus, generateBonusLetter());
        }
    });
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

// NORMAL LETTER COLLECTION
function checkLetterCollection() {
    for (let i = letters.length - 1; i >= 0; i--) {
        if (isColliding(player, letters[i])) {
            if (collectedLetters.length < maxCollectedLetters) {
                collectedLetters.push(letters[i].value);
                score += NORMAL_POINTS;

                validationMessage = "NORMAL LETTER +10 POINTS";
                validationColor = "#facc15";
            } else {
                validationMessage = "LETTER STORAGE FULL!";
                validationColor = "#f87171";
            }

            letters.splice(i, 1);
            letters.push(generateLetter());
        }
    }
}

// BONUS LETTER COLLECTION
function checkBonusCollection() {
    for (let i = bonusLetters.length - 1; i >= 0; i--) {
        const bonus = bonusLetters[i];

        if (isColliding(player, bonus)) {
            if (collectedLetters.length < maxCollectedLetters) {
                collectedLetters.push(bonus.value);
                score += BONUS_POINTS;

                validationMessage = "BONUS LETTER! +20 POINTS";
                validationColor = "#fde047";
            } else {
                validationMessage = "LETTER STORAGE FULL!";
                validationColor = "#f87171";
            }

            bonusLetters.splice(i, 1);
            bonusLetters.push(generateBonusLetter());
        }
    }
}

// COLLECTED LETTERS DISPLAY
function drawCollectedLetters() {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "left";
    ctx.fillText("COLLECTED LETTERS", 20, 75);

    for (let i = 0; i < maxCollectedLetters; i++) {
        const x = 20 + i * 35;

        ctx.fillStyle = "#1e293b";
        ctx.fillRect(x, 85, 29, 30);

        ctx.strokeStyle = "#facc15";
        ctx.strokeRect(x, 85, 29, 30);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            collectedLetters[i] || "_",
            x + 14,
            106
        );
    }
}

// WORD VALIDATION
function validateWord() {
    formedWord = collectedLetters.join("");

    if (formedWord === targetWord) {
        validationMessage = "CORRECT WORD! WELL DONE!";
        validationColor = "#4ade80";

        if (!wordAlreadyScored) {
            score += 50;
            wordAlreadyScored = true;
        }

        gameWon = true;
        gameRunning = false;

        clearInterval(timerInterval);
        timerInterval = null;
    } else {
        validationMessage = "WRONG WORD! TRY AGAIN";
        validationColor = "#f87171";
    }
}

// FORM WORD
function formWord() {
    if (!gameRunning) return;
    validateWord();
}

// REMOVE LAST LETTER
function removeLastLetter() {
    if (!gameRunning) return;

    collectedLetters.pop();
    formedWord = collectedLetters.join("");

    validationMessage = "LETTER REMOVED";
    validationColor = "#ffffff";
}

// GAME INFORMATION
function drawGameInfo() {
    ctx.textAlign = "right";
    ctx.font = "bold 18px Arial";
    ctx.fillStyle = "#facc15";
    ctx.fillText("SCORE: " + score, 780, 35);

    ctx.textAlign = "left";
    ctx.fillStyle = timeLeft <= 10 ? "#f87171" : "#ffffff";
    ctx.fillText("TIME: " + timeLeft, 20, 35);

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 14px Arial";
    ctx.fillText("BONUS LETTER: +20 POINTS", 20, 145);
}

// WORD INFORMATION
function drawWordInfo() {
    ctx.textAlign = "center";

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px Arial";
    ctx.fillText("TARGET WORD: " + targetWord, 400, 35);

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 16px Arial";
    ctx.fillText("FORMED WORD: " + formedWord, 400, 145);

    ctx.fillStyle = validationColor;
    ctx.font = "bold 14px Arial";
    ctx.fillText(validationMessage, 400, 175);
}

// LEVEL TITLE
function drawLevelTitle() {
    ctx.fillStyle = "#d8b4fe";
    ctx.font = "bold 20px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "LEVEL 2 - BONUS LETTER CHALLENGE",
        400,
        210
    );
}

// RESULT SCREEN
function drawResultScreen() {
    if (!gameOver && !gameWon) return;

    ctx.fillStyle = "rgba(0,0,0,0.8)";
    ctx.fillRect(0, 0, 800, 450);

    ctx.textAlign = "center";
    ctx.fillStyle = gameWon ? "#4ade80" : "#f87171";
    ctx.font = "bold 38px Arial";

    ctx.fillText(
        gameWon ? "LEVEL 2 COMPLETED!" : "GAME OVER!",
        400,
        190
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px Arial";
    ctx.fillText("FINAL SCORE: " + score, 400, 240);
}

// DRAW GAME
function drawGame() {
    drawBackground();
    drawGround();
    drawPlatforms();
    drawLevelTitle();
    drawGameInfo();
    drawWordInfo();
    drawCollectedLetters();
    drawLetters();
    drawBonusLetters();
    drawPlayer();
    drawResultScreen();
}

// GAME LOOP
function gameLoop() {
    if (!gameRunning) return;

    updatePlayer();
    updateLetters();
    updateBonusLetters();

    checkLetterCollection();
    checkBonusCollection();

    drawGame();

    requestAnimationFrame(gameLoop);
}

// START GAME
function startGame() {
    if (gameRunning || gameOver || gameWon) return;

    gameRunning = true;

    if (timerInterval === null) {
        timerInterval = setInterval(() => {
            if (!gameRunning) return;

            timeLeft--;

            if (timeLeft <= 0) {
                timeLeft = 0;
                gameRunning = false;
                gameOver = true;

                clearInterval(timerInterval);
                timerInterval = null;

                drawGame();
            }
        }, 1000);
    }

    gameLoop();
}

// KEYBOARD EVENTS
document.addEventListener("keydown", function(event) {
    if (Object.prototype.hasOwnProperty.call(keys, event.key)) {
        event.preventDefault();
        keys[event.key] = true;
    }

    if (event.key === "Enter") {
        formWord();
    }

    if (event.key === "Backspace") {
        event.preventDefault();
        removeLastLetter();
    }
});

document.addEventListener("keyup", function(event) {
    if (Object.prototype.hasOwnProperty.call(keys, event.key)) {
        keys[event.key] = false;
    }
});

// START BUTTON
const startBtn = document.getElementById("startBtn");

if (startBtn) {
    startBtn.addEventListener("click", startGame);
}

// INITIAL SETUP
createLetters();
drawGame();
