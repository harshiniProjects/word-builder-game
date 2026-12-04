
/* =====================================
   WORD BUILDER - PHASE 12
   CORRECT WORD VALIDATION
===================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 800;
const GAME_HEIGHT = 450;

let gameRunning = false;
let gameStatus = "READY";

const ground = {
    x: 0, y: 390, width: 800, height: 60
};

const platforms = [
    { x: 100, y: 300, width: 150, height: 15 },
    { x: 330, y: 250, width: 150, height: 15 },
    { x: 560, y: 300, width: 150, height: 15 }
];

const player = {
    x: 370,
    y: 330,
    width: 45,
    height: 60,
    speed: 5,
    color: "#4cc9f0"
};

const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    ArrowDown: false
};

// WORD SETTINGS
const targetWord = "APPLE";

let letters = [];
let collectedLetters = [];
let formedWord = "";

let validationMessage = "Collect letters and form APPLE";
let validationColor = "#ffffff";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const maxLetters = 10;
const maxCollectedLetters = 12;

// GENERATE LETTER
function generateLetter() {

    const randomLetter =
        alphabet[Math.floor(Math.random() * alphabet.length)];

    return {
        x: Math.floor(Math.random() * 740) + 30,
        y: -Math.floor(Math.random() * 400) - 30,
        value: randomLetter,
        speed: 1 + Math.random() * 1.5,
        color: "#ffd166"
    };
}

// CREATE LETTERS
function createLetters() {

    letters = [];
    collectedLetters = [];
    formedWord = "";

    validationMessage = "Collect letters and form APPLE";
    validationColor = "#ffffff";

    for (let i = 0; i < maxLetters; i++) {
        letters.push(generateLetter());
    }
}

// RECTANGLE COLLISION
function isColliding(rect1, rect2) {

    return (
        rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y
    );
}

// PLAYER BOX
function getPlayerBox() {

    return {
        x: player.x,
        y: player.y,
        width: player.width,
        height: player.height
    };
}

// LETTER BOX
function getLetterBox(letter) {

    return {
        x: letter.x - 18,
        y: letter.y - 22,
        width: 36,
        height: 42
    };
}

// CHECK COLLISIONS
function checkCollisions() {

    const playerBox = getPlayerBox();

    for (let i = letters.length - 1; i >= 0; i--) {

        const letter = letters[i];

        if (isColliding(playerBox, getLetterBox(letter))) {

            if (collectedLetters.length < maxCollectedLetters) {
                collectedLetters.push(letter.value);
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

        validationMessage = "CORRECT WORD! WELL DONE!";
        validationColor = "#06d6a0";

        console.log("Correct Word!");

    } else {

        validationMessage = "WRONG WORD! TRY AGAIN";
        validationColor = "#ff6b6b";

        console.log("Wrong Word!");
    }
}

// FORM WORD
function formWord() {

    formedWord = collectedLetters.join("");

    validateWord();
}

// REMOVE LAST LETTER
function removeLastLetter() {

    if (collectedLetters.length > 0) {

        collectedLetters.pop();

        formedWord = collectedLetters.join("");

        validationMessage = "Letter removed. Try again!";
        validationColor = "#ffd166";
    }
}

// UPDATE LETTERS
function updateLetters() {

    letters.forEach(letter => {

        letter.y += letter.speed;

        if (letter.y > GAME_HEIGHT + 25) {

            letter.y = -30;
            letter.x = Math.floor(Math.random() * 740) + 30;

            letter.value =
                alphabet[Math.floor(Math.random() * alphabet.length)];

            letter.speed = 1 + Math.random() * 1.5;
        }
    });
}

// DRAW FALLING LETTERS
function drawLetters() {

    letters.forEach(letter => {

        ctx.fillStyle = "#243b55";
        ctx.beginPath();
        ctx.roundRect(
            letter.x - 18,
            letter.y - 22,
            36,
            42,
            8
        );
        ctx.fill();

        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = letter.color;
        ctx.font = "bold 24px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(letter.value, letter.x, letter.y);
    });
}

// DRAW TARGET WORD
function drawTargetWord() {

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    ctx.fillText("TARGET WORD: " + targetWord, 15, 135);
}

// DRAW COLLECTED LETTERS
function drawCollectedLetters() {

    const boxWidth = 42;
    const boxHeight = 44;
    const gap = 8;

    const startX = 15;
    const startY = 42;

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "left";

    ctx.fillText("COLLECTED LETTERS", startX, 27);

    for (let i = 0; i < maxCollectedLetters; i++) {

        const x = startX + i * (boxWidth + gap);
        const y = startY;

        ctx.fillStyle = "#243b55";
        ctx.beginPath();
        ctx.roundRect(x, y, boxWidth, boxHeight, 7);
        ctx.fill();

        ctx.strokeStyle = "#4361ee";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = collectedLetters[i]
            ? "#ffd166"
            : "#718096";

        ctx.font = "bold 23px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(
            collectedLetters[i] || "_",
            x + boxWidth / 2,
            y + boxHeight / 2
        );
    }

    ctx.fillStyle = "#06d6a0";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    ctx.fillText(
        "Total: " + collectedLetters.length +
        "/" + maxCollectedLetters,
        startX,
        110
    );
}

// DRAW FORMED WORD
function drawFormedWord() {

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    ctx.fillText("FORMED WORD:", 15, 165);

    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 22px Arial";

    ctx.fillText(
        formedWord || "________",
        165,
        165
    );

    ctx.fillStyle = "#b8c7d9";
    ctx.font = "12px Arial";

    ctx.fillText(
        "ENTER = Check Word | BACKSPACE = Remove",
        15,
        190
    );
}

// DRAW VALIDATION MESSAGE
function drawValidationMessage() {

    ctx.fillStyle = validationColor;
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    ctx.fillText(validationMessage, 15, 220);
}

// BACKGROUND
function drawBackground() {

    ctx.fillStyle = "#101d32";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    for (let i = 0; i < 35; i++) {

        const x = (i * 97) % GAME_WIDTH;
        const y = (i * 53) % GAME_HEIGHT;

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x, y, 2, 2);
    }
}

// GROUND
function drawGround() {

    ctx.fillStyle = "#243b55";
    ctx.fillRect(
        ground.x, ground.y,
        ground.width, ground.height
    );

    ctx.fillStyle = "#06d6a0";
    ctx.fillRect(0, ground.y, GAME_WIDTH, 5);
}

// PLATFORMS
function drawPlatforms() {

    platforms.forEach(platform => {

        ctx.fillStyle = "#4361ee";

        ctx.fillRect(
            platform.x, platform.y,
            platform.width, platform.height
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

    ctx.fillStyle = "#264653";
    ctx.fillRect(player.x + 8, player.y + 42, 12, 16);
    ctx.fillRect(player.x + 25, player.y + 42, 12, 16);

    ctx.fillStyle = "#ffd166";
    ctx.fillRect(player.x + 5, player.y + 55, 17, 5);
    ctx.fillRect(player.x + 24, player.y + 55, 17, 5);

    ctx.fillStyle = player.color;
    ctx.fillRect(player.x + 5, player.y + 20, 35, 25);

    ctx.fillStyle = "#f4a261";
    ctx.fillRect(player.x, player.y + 22, 7, 20);
    ctx.fillRect(player.x + 38, player.y + 22, 7, 20);

    ctx.fillStyle = "#f4a261";
    ctx.beginPath();
    ctx.arc(player.x + 22, player.y + 12, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#263238";
    ctx.beginPath();
    ctx.arc(player.x + 22, player.y + 5, 13, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000000";
    ctx.fillRect(player.x + 17, player.y + 10, 3, 3);
    ctx.fillRect(player.x + 26, player.y + 10, 3, 3);

    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(player.x + 22, player.y + 14, 5, 0.1, Math.PI - 0.1);
    ctx.stroke();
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

// DRAW GAME
function drawGame() {

    drawBackground();
    drawTargetWord();
    drawCollectedLetters();
    drawFormedWord();
    drawValidationMessage();
    drawGround();
    drawPlatforms();
    drawLetters();
    drawPlayer();
}

// GAME LOOP
function gameLoop() {

    if (!gameRunning) return;

    updatePlayer();
    updateLetters();
    checkCollisions();

    drawGame();

    requestAnimationFrame(gameLoop);
}

// KEYBOARD EVENTS
document.addEventListener("keydown", function(event) {

    if (event.key in keys) {
        event.preventDefault();
        keys[event.key] = true;
    }

    if (event.key === "Enter") {
        event.preventDefault();
        formWord();

        if (!gameRunning) drawGame();
    }

    if (event.key === "Backspace") {
        event.preventDefault();
        removeLastLetter();

        if (!gameRunning) drawGame();
    }
});

document.addEventListener("keyup", function(event) {

    if (event.key in keys) {
        event.preventDefault();
        keys[event.key] = false;
    }
});

// START BUTTON
document.getElementById("startBtn").addEventListener("click", function() {

    if (gameRunning) return;

    gameRunning = true;
    gameStatus = "PLAYING";

    player.x = 370;
    player.y = 330;

    createLetters();

    this.textContent = "GAME RUNNING";

    gameLoop();
});

// INITIAL SCREEN
function initializeGame() {

    createLetters();
    drawGame();
}

initializeGame();
