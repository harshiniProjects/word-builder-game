
/* =====================================
   WORD BUILDER - PHASE 15
   LEVEL 1 WIN / LOSE SYSTEM
===================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 800;
const GAME_HEIGHT = 450;

// GAME VARIABLES
let score = 0;
let gameRunning = false;
let gameOver = false;
let levelCompleted = false;

let timeLeft = 60;
let timerInterval = null;

const targetWord = "APPLE";

let collectedLetters = [];
let formedWord = "";

let validationMessage = "Collect letters and form APPLE";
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

// GROUND
const ground = {
    x: 0,
    y: 390,
    width: 800,
    height: 60
};

// PLATFORMS
const platforms = [
    { x: 100, y: 300, width: 150, height: 15 },
    { x: 330, y: 250, width: 150, height: 15 },
    { x: 560, y: 300, width: 150, height: 15 }
];

// LETTER VARIABLES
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

// CREATE RANDOM LETTER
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

// BACKGROUND
function drawBackground() {
    const gradient = ctx.createLinearGradient(
        0, 0, 0, GAME_HEIGHT
    );

    gradient.addColorStop(0, "#172554");
    gradient.addColorStop(1, "#312e81");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.fillStyle = "#ffffff";

    for (let i = 0; i < 35; i++) {
        const x = (i * 97) % GAME_WIDTH;
        const y = (i * 53) % 220;

        ctx.fillRect(x, y, 2, 2);
    }
}

// DRAW GROUND
function drawGround() {
    ctx.fillStyle = "#166534";
    ctx.fillRect(
        ground.x,
        ground.y,
        ground.width,
        ground.height
    );

    ctx.fillStyle = "#22c55e";
    ctx.fillRect(
        ground.x,
        ground.y,
        ground.width,
        8
    );
}

// DRAW PLATFORMS
function drawPlatforms() {
    platforms.forEach(platform => {
        ctx.fillStyle = "#a16207";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        ctx.fillStyle = "#facc15";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            5
        );
    });
}

// DRAW PLAYER
function drawPlayer() {
    // Shadow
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

// DRAW FALLING LETTERS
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

        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#facc15";
        ctx.font = "bold 22px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            letter.value,
            letter.x + letter.width / 2,
            letter.y + 25
        );
    });
}

// UPDATE LETTER FALLING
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
    if (keys.ArrowLeft) {
        player.x -= player.speed;
    }

    if (keys.ArrowRight) {
        player.x += player.speed;
    }

    if (keys.ArrowUp) {
        player.y -= player.speed;
    }

    if (keys.ArrowDown) {
        player.y += player.speed;
    }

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
function isColliding(rect1, rect2) {
    return (
        rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y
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
        width: letter.width,
        height: letter.height
    };
}

// LETTER COLLECTION + SCORE
function checkCollisions() {
    for (let i = letters.length - 1; i >= 0; i--) {
        const letter = letters[i];

        if (
            isColliding(
                getPlayerBox(),
                getLetterBox(letter)
            )
        ) {
            if (collectedLetters.length < maxCollectedLetters) {
                collectedLetters.push(letter.value);

                score += 10;

                wordAlreadyScored = false;
                formedWord = collectedLetters.join("");

                validationMessage = "+10 POINTS! LETTER COLLECTED";
                validationColor = "#4ade80";
            }

            letters.splice(i, 1);
            letters.push(generateLetter());
        }
    }
}

// WIN LEVEL 1
function completeLevel() {
    if (levelCompleted || gameOver) return;

    levelCompleted = true;
    gameRunning = false;

    clearInterval(timerInterval);

    validationMessage = "LEVEL 1 COMPLETED!";
    validationColor = "#4ade80";

    // Stop all movement
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

    drawGame();
}

// FORM WORD
function formWord() {
    if (!gameRunning) return;

    formedWord = collectedLetters.join("");

    validateWord();
}

// WORD VALIDATION
function validateWord() {
    if (formedWord === targetWord) {
        validationMessage = "CORRECT WORD! +50 BONUS";
        validationColor = "#4ade80";

        if (!wordAlreadyScored) {
            score += 50;
            wordAlreadyScored = true;
        }

        completeLevel();

    } else {
        validationMessage = "WRONG WORD! TRY AGAIN";
        validationColor = "#f87171";
    }
}

// REMOVE LAST LETTER
function removeLastLetter() {
    if (!gameRunning) return;

    if (collectedLetters.length > 0) {
        collectedLetters.pop();

        formedWord = collectedLetters.join("");
        wordAlreadyScored = false;

        validationMessage = "LETTER REMOVED";
        validationColor = "#ffffff";
    }
}

// DRAW SCORE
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

// DRAW TIMER
function drawTimer() {
    ctx.textAlign = "center";
    ctx.font = "bold 20px Arial";

    ctx.fillStyle = timeLeft <= 10
        ? "#f87171"
        : "#ffffff";

    ctx.fillText(
        "TIME: " + timeLeft + "s",
        GAME_WIDTH / 2,
        70
    );
}

// START TIMER
function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(function() {
        if (!gameRunning) return;

        timeLeft--;

        if (timeLeft <= 0) {
            timeLeft = 0;
            gameRunning = false;
            gameOver = true;

            clearInterval(timerInterval);

            validationMessage = "TIME UP! GAME OVER";
            validationColor = "#f87171";

            Object.keys(keys).forEach(key => {
                keys[key] = false;
            });
        }

        drawGame();
    }, 1000);
}

// DRAW TARGET WORD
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

// DRAW COLLECTED LETTERS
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

        ctx.strokeStyle = "#facc15";
        ctx.strokeRect(x, y, 35, 35);

        ctx.fillStyle = "#facc15";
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

// DRAW FORMED WORD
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

// CANVAS TITLE
function drawCanvasTitle() {
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 25px Arial";

    ctx.fillText(
        "WORD BUILDER",
        GAME_WIDTH / 2,
        35
    );
}

// WIN / LOSE SCREEN
function drawEndScreen() {
    if (!gameOver && !levelCompleted) return;

    ctx.fillStyle = "rgba(0, 0, 0, 0.82)";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.textAlign = "center";

    if (levelCompleted) {
        ctx.fillStyle = "#4ade80";
        ctx.font = "bold 40px Arial";

        ctx.fillText(
            "LEVEL 1 COMPLETED!",
            GAME_WIDTH / 2,
            185
        );

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 24px Arial";

        ctx.fillText(
            "CONGRATULATIONS!",
            GAME_WIDTH / 2,
            230
        );

    } else {
        ctx.fillStyle = "#f87171";
        ctx.font = "bold 45px Arial";

        ctx.fillText(
            "GAME OVER!",
            GAME_WIDTH / 2,
            190
        );

        ctx.fillStyle = "#ffffff";
        ctx.font = "22px Arial";

        ctx.fillText(
            "TIME IS UP!",
            GAME_WIDTH / 2,
            230
        );
    }

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 25px Arial";

    ctx.fillText(
        "FINAL SCORE: " + score,
        GAME_WIDTH / 2,
        280
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "17px Arial";

    ctx.fillText(
        "Level 1 - Word Builder",
        GAME_WIDTH / 2,
        320
    );
}

// DRAW GAME
function drawGame() {
    drawBackground();
    drawGround();
    drawPlatforms();

    drawCanvasTitle();
    drawScore();
    drawTargetWord();
    drawTimer();

    drawCollectedLetters();
    drawFormedWord();

    drawLetters();
    drawPlayer();

    drawEndScreen();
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
        drawGame();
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
        if (!gameRunning && !gameOver && !levelCompleted) {
            gameRunning = true;

            startTimer();
            gameLoop();
        }
    });
}

// INITIAL SCREEN
drawGame();
