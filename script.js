
/* =========================================
   WORD BUILDER - G0377
   PHASE 05 - PLAYER MOVEMENT CONTROLS
========================================= */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 800;
const GAME_HEIGHT = 450;

// GAME VARIABLES
let score = 0;
let level = 1;
let timer = 60;
let gameRunning = false;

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

// STARS
const stars = [
    { x: 80, y: 65, size: 3 },
    { x: 200, y: 110, size: 2 },
    { x: 350, y: 70, size: 3 },
    { x: 500, y: 120, size: 2 },
    { x: 680, y: 65, size: 3 },
    { x: 750, y: 150, size: 2 }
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

// KEY DOWN
document.addEventListener("keydown", function(event) {

    if (event.key in keys) {
        event.preventDefault();
        keys[event.key] = true;
    }

});

// KEY UP
document.addEventListener("keyup", function(event) {

    if (event.key in keys) {
        keys[event.key] = false;
    }

});

// BACKGROUND
function drawBackground() {

    const gradient = ctx.createLinearGradient(
        0, 0, 0, GAME_HEIGHT
    );

    gradient.addColorStop(0, "#10182d");
    gradient.addColorStop(1, "#26385c");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    stars.forEach(star => {

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);

        ctx.fillStyle = "white";
        ctx.fill();

    });

}

// GROUND
function drawGround() {

    ctx.fillStyle = "#294d43";
    ctx.fillRect(ground.x, ground.y, ground.width, ground.height);

    ctx.fillStyle = "#68c69a";
    ctx.fillRect(ground.x, ground.y, ground.width, 7);

    ctx.fillStyle = "#477c63";

    for (let x = 20; x < GAME_WIDTH; x += 50) {
        ctx.fillRect(x, ground.y + 22, 20, 5);
    }

}

// PLATFORMS
function drawPlatforms() {

    platforms.forEach(platform => {

        ctx.fillStyle = "#d69b42";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        ctx.fillStyle = "#ffd166";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            5
        );

        ctx.strokeStyle = "#fff0b3";
        ctx.lineWidth = 2;

        ctx.strokeRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

    });

}

// PLAYER DESIGN
function drawPlayer() {

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();

    ctx.ellipse(
        player.x + player.width / 2,
        player.y + player.height + 3,
        25, 6, 0, 0, Math.PI * 2
    );

    ctx.fill();

    // Legs
    ctx.fillStyle = "#273c75";

    ctx.fillRect(player.x + 8, player.y + 42, 10, 17);
    ctx.fillRect(player.x + 27, player.y + 42, 10, 17);

    // Shoes
    ctx.fillStyle = "#ffd166";

    ctx.fillRect(player.x + 5, player.y + 55, 15, 5);
    ctx.fillRect(player.x + 25, player.y + 55, 15, 5);

    // Body
    ctx.fillStyle = player.color;

    ctx.fillRect(player.x + 5, player.y + 19, 35, 27);

    // Arms
    ctx.fillStyle = "#f4b183";

    ctx.fillRect(player.x, player.y + 22, 7, 20);
    ctx.fillRect(player.x + 38, player.y + 22, 7, 20);

    // Head
    ctx.fillStyle = "#f4b183";

    ctx.beginPath();

    ctx.arc(
        player.x + 22,
        player.y + 12,
        13,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Hair
    ctx.fillStyle = "#33251f";

    ctx.beginPath();

    ctx.arc(
        player.x + 22,
        player.y + 7,
        13,
        Math.PI,
        Math.PI * 2
    );

    ctx.fill();

    // Eyes
    ctx.fillStyle = "#222222";

    ctx.beginPath();

    ctx.arc(player.x + 17, player.y + 12, 2, 0, Math.PI * 2);
    ctx.arc(player.x + 27, player.y + 12, 2, 0, Math.PI * 2);

    ctx.fill();

    // Smile
    ctx.strokeStyle = "#7a3025";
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

    // LEFT BOUNDARY
    if (player.x < 0) {
        player.x = 0;
    }

    // RIGHT BOUNDARY
    if (player.x + player.width > GAME_WIDTH) {
        player.x = GAME_WIDTH - player.width;
    }

    // TOP BOUNDARY
    if (player.y < 0) {
        player.y = 0;
    }

    // BOTTOM BOUNDARY
    if (player.y + player.height > GAME_HEIGHT) {
        player.y = GAME_HEIGHT - player.height;
    }

}

// GAME TITLE
function drawTitle() {

    ctx.textAlign = "center";

    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 28px Arial";

    ctx.fillText(
        "WORD BUILDER",
        GAME_WIDTH / 2,
        120
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "17px Arial";

    ctx.fillText(
        "Collect Letters and Build Words!",
        GAME_WIDTH / 2,
        150
    );

}

// MAIN GAME LOOP
function gameLoop() {

    if (!gameRunning) return;

    updatePlayer();

    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    drawBackground();
    drawGround();
    drawPlatforms();
    drawTitle();
    drawPlayer();

    requestAnimationFrame(gameLoop);

}

// START BUTTON
const startBtn = document.getElementById("startBtn");
const gameStatus = document.getElementById("gameStatus");

startBtn.addEventListener("click", function() {

    if (gameRunning) return;

    gameRunning = true;

    gameStatus.textContent = "PLAYING";
    startBtn.textContent = "GAME RUNNING";

    gameLoop();

});

// INITIAL SCREEN
function initializeGame() {

    drawBackground();
    drawGround();
    drawPlatforms();
    drawTitle();
    drawPlayer();

}

initializeGame();

console.log("Phase 05 - Player Movement Ready!");
