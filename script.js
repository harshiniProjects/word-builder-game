
/* =====================================
   WORD BUILDER - PHASE 06
   LETTER GENERATION
===================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 800;
const GAME_HEIGHT = 450;

// GAME SETTINGS
let gameRunning = false;
let gameStatus = "READY";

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

// PLAYER
const player = {
    x: 370,
    y: 330,
    width: 45,
    height: 60,
    speed: 5,
    color: "#4cc9f0"
};

// KEYBOARD CONTROLS
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    ArrowDown: false
};

// LETTER SETTINGS
let letters = [];

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const maxLetters = 10;

// RANDOM LETTER GENERATION
function generateLetter() {

    const randomLetter =
        alphabet[Math.floor(Math.random() * alphabet.length)];

    const randomX = Math.floor(Math.random() * 740) + 20;
    const randomY = Math.floor(Math.random() * 280) + 30;

    const letter = {
        x: randomX,
        y: randomY,
        value: randomLetter,
        size: 35,
        color: "#ffd166"
    };

    letters.push(letter);
}

// GENERATE INITIAL LETTERS
function createLetters() {

    letters = [];

    for (let i = 0; i < maxLetters; i++) {
        generateLetter();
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

        ctx.fillText(
            letter.value,
            letter.x,
            letter.y
        );
    });
}

// DRAW BACKGROUND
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

// DRAW GROUND
function drawGround() {

    ctx.fillStyle = "#243b55";
    ctx.fillRect(
        ground.x,
        ground.y,
        ground.width,
        ground.height
    );

    ctx.fillStyle = "#06d6a0";
    ctx.fillRect(0, ground.y, GAME_WIDTH, 5);
}

// DRAW PLATFORMS
function drawPlatforms() {

    platforms.forEach(platform => {

        ctx.fillStyle = "#4361ee";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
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

// UPDATE PLAYER MOVEMENT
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

    // Canvas boundaries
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
}

// GAME LOOP
function gameLoop() {

    if (!gameRunning) return;

    updatePlayer();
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
