
/* =====================================
   WORD BUILDER - PHASE 16
   LEVEL 2 ENVIRONMENT DESIGN
===================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 800;
const GAME_HEIGHT = 450;

// GAME VARIABLES
let score = 0;
let gameRunning = false;
let gameOver = false;
let gameWon = false;

let currentLevel = 2;

let timeLeft = 60;
let timerInterval = null;

const targetWord = "APPLE";

let collectedLetters = [];
let formedWord = "";

let validationMessage = "Level 2 - Collect letters!";
let validationColor = "#ffffff";

const maxCollectedLetters = 12;
let wordAlreadyScored = false;

// PLAYER
const player = {
    x: 370,
    y: 330,
    width: 45,
    height: 60,
    speed: 5
};

// LEVEL 2 GROUND
const ground = {
    x: 0,
    y: 390,
    width: 800,
    height: 60
};

// LEVEL 2 PLATFORMS
const platforms = [
    { x: 65, y: 315, width: 130, height: 15 },
    { x: 250, y: 260, width: 130, height: 15 },
    { x: 445, y: 315, width: 130, height: 15 },
    { x: 625, y: 245, width: 125, height: 15 }
];

// DECORATIVE STARS
const stars = [];

for (let i = 0; i < 45; i++) {
    stars.push({
        x: Math.random() * GAME_WIDTH,
        y: Math.random() * 220,
        size: Math.random() * 3 + 1,
        glow: Math.random()
    });
}

// LETTERS
let letters = [];

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const maxLetters = 10;

// KEYBOARD
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    ArrowDown: false
};

// GENERATE LETTER
function generateLetter() {
    return {
        x: Math.random() * (GAME_WIDTH - 40),
        y: -Math.random() * 450,
        width: 35,
        height: 35,
        value: alphabet[Math.floor(Math.random() * alphabet.length)],
        speed: 1 + Math.random() * 1.5
    };
}

// CREATE LETTERS
function createLetters() {
    letters = [];

    for (let i = 0; i < maxLetters; i++) {
        letters.push(generateLetter());
    }
}

createLetters();

// LEVEL 2 BACKGROUND
function drawBackground() {
    const gradient = ctx.createLinearGradient(
        0, 0, 0, GAME_HEIGHT
    );

    gradient.addColorStop(0, "#0f172a");
    gradient.addColorStop(0.5, "#312e81");
    gradient.addColorStop(1, "#581c87");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // STARS
    stars.forEach(star => {
        ctx.fillStyle = `rgba(255,255,255,${0.4 + star.glow * 0.6})`;

        ctx.beginPath();
        ctx.arc(
            star.x,
            star.y,
            star.size,
            0,
            Math.PI * 2
        );
        ctx.fill();
    });

    // DECORATIVE GLOW CIRCLES
    ctx.fillStyle = "rgba(168,85,247,0.12)";

    ctx.beginPath();
    ctx.arc(100, 180, 70, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(700, 130, 90, 0, Math.PI * 2);
    ctx.fill();
}

// LEVEL 2 GROUND
function drawGround() {
    ctx.fillStyle = "#3b0764";

    ctx.fillRect(
        ground.x,
        ground.y,
        ground.width,
        ground.height
    );

    // GLOWING GROUND BORDER
    ctx.fillStyle = "#c084fc";

    ctx.fillRect(
        ground.x,
        ground.y,
        ground.width,
        7
    );
}

// LEVEL 2 PLATFORMS
function drawPlatforms() {
    platforms.forEach(platform => {
        // Platform shadow
        ctx.fillStyle = "rgba(0,0,0,0.3)";

        ctx.fillRect(
            platform.x + 4,
            platform.y + 5,
            platform.width,
            platform.height
        );

        // Platform body
        ctx.fillStyle = "#581c87";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        // Glowing top
        ctx.fillStyle = "#d8b4fe";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            5
        );

        // Border
        ctx.strokeStyle = "#a855f7";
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
        player.x + 22,
        player.y + 62,
        25,
        6,
        0,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Legs
    ctx.fillStyle = "#1e40af";
    ctx.fillRect(player.x + 7, player.y + 38, 12, 18);
    ctx.fillRect(player.x + 26, player.y + 38, 12, 18);

    // Shoes
    ctx.fillStyle = "#111827";
    ctx.fillRect(player.x + 4, player.y + 54, 17, 6);
    ctx.fillRect(player.x + 25, player.y + 54, 17, 6);

    // Body
    ctx.fillStyle = "#4cc9f0";
    ctx.fillRect(player.x + 5, player.y + 20, 35, 22);

    // Arms
    ctx.fillStyle = "#f4c2a1";
    ctx.fillRect(player.x, player.y + 23, 7, 20);
    ctx.fillRect(player.x + 38, player.y + 23, 7, 20);

    // Face
    ctx.fillStyle = "#f4c2a1";

    ctx.beginPath();
    ctx.arc(
        player.x + 22,
        player.y + 12,
        14,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Hair
    ctx.fillStyle = "#292524";

    ctx.beginPath();
    ctx.arc(
        player.x + 22,
        player.y + 7,
        14,
        Math.PI,
        Math.PI * 2
    );
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#111827";
    ctx.fillRect(player.x + 16, player.y + 12, 3, 3);
    ctx.fillRect(player.x + 27, player.y + 12, 3, 3);

    // Smile
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(
        player.x + 22,
        player.y + 15,
        5,
        0.2,
        Math.PI - 0.2
    );
    ctx.stroke();
}

// FALLING LETTERS
function drawLetters() {
    letters.forEach(letter => {
        ctx.fillStyle = "#1e293b";

        ctx.beginPath();
        ctx.roundRect(
            letter.x,
            letter.y,
            letter.width,
            letter.height,
            8
        );
        ctx.fill();

        ctx.strokeStyle = "#e879f9";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#f0abfc";
        ctx.font = "bold 22px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            letter.value,
            letter.x + letter.width / 2,
            letter.y + 25
        );
    });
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

// PLAYER MOVEMENT
function updatePlayer() {
    if (keys.ArrowLeft) player.x -= player.speed;
    if (keys.ArrowRight) player.x += player.speed;
    if (keys.ArrowUp) player.y -= player.speed;
    if (keys.ArrowDown) player.y += player.speed;

    player.x = Math.max(
        0,
        Math.min(GAME_WIDTH - player.width, player.x)
    );

    player.y = Math.max(
        0,
        Math.min(GAME_HEIGHT - player.height, player.y)
    );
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

// LETTER COLLECTION
function checkCollisions() {
    for (let i = letters.length - 1; i >= 0; i--) {
        const letter = letters[i];

        if (isColliding(player, letter)) {
            if (collectedLetters.length < maxCollectedLetters) {
                collectedLetters.push(letter.value);

                score += 10;
                formedWord = collectedLetters.join("");
                wordAlreadyScored = false;

                validationMessage = "+10 POINTS! LETTER COLLECTED";
                validationColor = "#4ade80";
            }

            letters.splice(i, 1);
            letters.push(generateLetter());
        }
    }
}

// WORD VALIDATION
function validateWord() {
    formedWord = collectedLetters.join("");

    if (formedWord === targetWord) {
        if (!wordAlreadyScored) {
            score += 50;
            wordAlreadyScored = true;
        }

        gameWon = true;
        gameRunning = false;

        clearInterval(timerInterval);

        validationMessage = "LEVEL 2 WORD COMPLETED!";
        validationColor = "#4ade80";
    } else {
        validationMessage = "WRONG WORD! TRY AGAIN";
        validationColor = "#f87171";
    }

    drawGame();
}

// FORM WORD
function formWord() {
    validateWord();
}

// REMOVE LAST LETTER
function removeLastLetter() {
    if (collectedLetters.length > 0) {
        collectedLetters.pop();

        formedWord = collectedLetters.join("");
        wordAlreadyScored = false;

        validationMessage = "LETTER REMOVED";
        validationColor = "#ffffff";
    }
}

// TIMER
function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (!gameRunning) return;

        timeLeft--;

        if (timeLeft <= 0) {
            timeLeft = 0;

            gameOver = true;
            gameRunning = false;

            clearInterval(timerInterval);

            validationMessage = "TIME UP! GAME OVER";
            validationColor = "#f87171";
        }

        drawGame();
    }, 1000);
}

// SCORE DISPLAY
function drawScore() {
    ctx.textAlign = "right";
    ctx.font = "bold 20px Arial";
    ctx.fillStyle = "#facc15";

    ctx.fillText(
        "SCORE: " + score,
        GAME_WIDTH - 25,
        35
    );
}

// TIMER DISPLAY
function drawTimer() {
    ctx.textAlign = "center";
    ctx.font = "bold 20px Arial";

    ctx.fillStyle = timeLeft <= 10 ? "#f87171" : "#ffffff";

    ctx.fillText(
        "TIME: " + timeLeft + "s",
        GAME_WIDTH / 2,
        70
    );
}

// TARGET WORD
function drawTargetWord() {
    ctx.textAlign = "left";
    ctx.font = "bold 20px Arial";
    ctx.fillStyle = "#ffffff";

    ctx.fillText(
        "TARGET: " + targetWord,
        25,
        35
    );
}

// COLLECTED LETTERS
function drawCollectedLetters() {
    ctx.textAlign = "left";
    ctx.font = "bold 15px Arial";
    ctx.fillStyle = "#ffffff";

    ctx.fillText("COLLECTED LETTERS:", 25, 100);

    for (let i = 0; i < maxCollectedLetters; i++) {
        const x = 25 + i * 42;
        const y = 115;

        ctx.fillStyle = "#1e293b";
        ctx.fillRect(x, y, 35, 35);

        ctx.strokeStyle = "#e879f9";
        ctx.strokeRect(x, y, 35, 35);

        ctx.fillStyle = "#f0abfc";
        ctx.font = "bold 20px Arial";

        ctx.fillText(
            collectedLetters[i] || "_",
            x + 10,
            y + 25
        );
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "14px Arial";

    ctx.fillText(
        "Total: " + collectedLetters.length + "/" + maxCollectedLetters,
        25,
        170
    );
}

// FORMED WORD
function drawFormedWord() {
    ctx.textAlign = "left";
    ctx.font = "bold 20px Arial";
    ctx.fillStyle = "#ffffff";

    ctx.fillText(
        "YOUR WORD: " + (formedWord || "_____"),
        25,
        205
    );

    ctx.fillStyle = validationColor;
    ctx.font = "bold 16px Arial";

    ctx.fillText(
        validationMessage,
        25,
        235
    );
}

// LEVEL 2 TITLE
function drawLevelTitle() {
    ctx.textAlign = "center";
    ctx.fillStyle = "#e9d5ff";
    ctx.font = "bold 25px Arial";

    ctx.fillText(
        "WORD BUILDER - LEVEL 2",
        GAME_WIDTH / 2,
        35
    );
}

// RESULT SCREEN
function drawResultScreen() {
    if (!gameWon && !gameOver) return;

    ctx.fillStyle = "rgba(0,0,0,0.82)";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.textAlign = "center";

    if (gameWon) {
        ctx.fillStyle = "#4ade80";
        ctx.font = "bold 40px Arial";

        ctx.fillText(
            "LEVEL 2 COMPLETED!",
            GAME_WIDTH / 2,
            190
        );
    } else {
        ctx.fillStyle = "#f87171";
        ctx.font = "bold 45px Arial";

        ctx.fillText(
            "GAME OVER!",
            GAME_WIDTH / 2,
            190
        );
    }

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 25px Arial";

    ctx.fillText(
        "FINAL SCORE: " + score,
        GAME_WIDTH / 2,
        255
    );
}

// DRAW GAME
function drawGame() {
    drawBackground();
    drawGround();
    drawPlatforms();

    drawLevelTitle();
    drawScore();
    drawTargetWord();
    drawTimer();

    drawCollectedLetters();
    drawFormedWord();

    drawLetters();
    drawPlayer();

    drawResultScreen();
}

// GAME LOOP
function gameLoop() {
    if (!gameRunning) return;

    updatePlayer();
    updateLetters();
    checkCollisions();

    drawGame();

    if (gameRunning) {
        requestAnimationFrame(gameLoop);
    }
}

// KEYBOARD EVENTS
document.addEventListener("keydown", function(event) {
    if (!gameRunning) return;

    if (event.key in keys) {
        keys[event.key] = true;
        event.preventDefault();
    }

    if (event.key === "Enter") {
        formWord();
    }

    if (event.key === "Backspace") {
        event.preventDefault();
        removeLastLetter();
        drawGame();
    }
});

document.addEventListener("keyup", function(event) {
    if (event.key in keys) {
        keys[event.key] = false;
    }
});

// START BUTTON
const startBtn = document.getElementById("startBtn");

if (startBtn) {
    startBtn.addEventListener("click", function() {
        if (!gameRunning && !gameOver && !gameWon) {
            gameRunning = true;

            startTimer();
            gameLoop();
        }
    });
}

// INITIAL SCREEN
drawGame();
