
/* =====================================
   WORD BUILDER - PHASE 08
   LETTER COLLECTION SYSTEM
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
    x: 370, y: 330,
    width: 45, height: 60,
    speed: 5,
    color: "#4cc9f0"
};

const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    ArrowDown: false
};

// LETTER SETTINGS
let letters = [];
let collectedLetters = [];

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const maxLetters = 10;

// GENERATE LETTER
function generateLetter() {

    const randomLetter =
        alphabet[Math.floor(Math.random() * alphabet.length)];

    return {
        x: Math.floor(Math.random() * 740) + 30,
        y: -Math.floor(Math.random() * 400) - 30,
        value: randomLetter,
        size: 35,
        speed: 1 + Math.random() * 1.5,
        color: "#ffd166"
    };
}

// CREATE LETTERS
function createLetters() {

    letters = [];
    collectedLetters = [];

    for (let i = 0; i < maxLetters; i++) {
        letters.push(generateLetter());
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

// COLLISION DETECTION
function checkLetterCollection() {

    for (let i = letters.length - 1; i >= 0; i--) {

        const letter = letters[i];

        const letterLeft = letter.x - 18;
        const letterRight = letter.x + 18;
        const letterTop = letter.y - 22;
        const letterBottom = letter.y + 20;

        const playerLeft = player.x;
        const playerRight = player.x + player.width;
        const playerTop = player.y;
        const playerBottom = player.y + player.height;

        const isColliding =
            playerRight > letterLeft &&
            playerLeft < letterRight &&
            playerBottom > letterTop &&
            playerTop < letterBottom;

        if (isColliding) {

            // Store collected letter
            collectedLetters.push(letter.value);

            // Remove collected letter
            letters.splice(i, 1);

            // Generate a replacement letter
            letters.push(generateLetter());
        }
    }
}

// DRAW LETTERS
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

// DRAW COLLECTED LETTER COUNT
function drawCollectionInfo() {

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
        "Collected: " + collectedLetters.length,
        15,
        30
    );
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

    // Legs
    ctx.fillStyle = "#264653";
    ctx.fillRect(player.x + 8, player.y + 42, 12, 16);
    ctx.fillRect(player.x + 25, player.y + 42, 12, 16);

    // Shoes
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(player.x + 5, player.y + 55, 17, 5);
    ctx.fillRect(player.x + 24, player.y + 55, 17, 5);

    // Body
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x + 5, player.y + 20, 35, 25);

    // Arms
    ctx.fillStyle = "#f4a261";
    ctx.fillRect(player.x, player.y + 22, 7, 20);
    ctx.fillRect(player.x + 38, player.y + 22, 7, 20);

    // Face
    ctx.fillStyle = "#f4a261";
    ctx.beginPath();
    ctx.arc(player.x + 22, player.y + 12, 13, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#263238";
    ctx.beginPath();
    ctx.arc(player.x + 22, player.y + 5, 13, Math.PI, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#000000";
    ctx.fillRect(player.x + 17, player.y + 10, 3, 3);
    ctx.fillRect(player.x + 26, player.y + 10, 3, 3);

    // Smile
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
    drawGround();
    drawPlatforms();
    drawLetters();
    drawPlayer();
    drawCollectionInfo();
}

// GAME LOOP
function gameLoop() {

    if (!gameRunning) return;

    updatePlayer();
    updateLetters();

    // Check if player touches any letter
    checkLetterCollection();

    drawGame();

    requestAnimationFrame(gameLoop);
}

// KEYBOARD EVENTS
document.addEventListener("keydown", function(event) {

    if (event.key in keys) {
        event.preventDefault();
        keys[event.key] = true;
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
