
/* =========================================
   WORD BUILDER - G0377
   PHASE 03 - HTML5 CANVAS SETUP
========================================= */

// CANVAS SETUP
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// GAME VARIABLES
let score = 0;
let level = 1;
let timer = 60;
let gameRunning = false;

// CANVAS DIMENSIONS
const GAME_WIDTH = 800;
const GAME_HEIGHT = 450;

// GROUND
const ground = {
    x: 0,
    y: 390,
    width: GAME_WIDTH,
    height: 60
};

// PLATFORMS
const platforms = [
    {
        x: 100,
        y: 300,
        width: 150,
        height: 15
    },
    {
        x: 330,
        y: 250,
        width: 150,
        height: 15
    },
    {
        x: 560,
        y: 300,
        width: 150,
        height: 15
    }
];

// DECORATIVE STARS
const stars = [
    { x: 80, y: 65, size: 3 },
    { x: 200, y: 110, size: 2 },
    { x: 350, y: 70, size: 3 },
    { x: 500, y: 120, size: 2 },
    { x: 680, y: 65, size: 3 },
    { x: 750, y: 150, size: 2 }
];

// DRAW BACKGROUND
function drawBackground() {

    const gradient = ctx.createLinearGradient(
        0, 0, 0, GAME_HEIGHT
    );

    gradient.addColorStop(0, "#10182d");
    gradient.addColorStop(1, "#26385c");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Stars
    stars.forEach(star => {

        ctx.beginPath();

        ctx.arc(
            star.x,
            star.y,
            star.size,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#ffffff";
        ctx.fill();

    });

}

// DRAW GROUND
function drawGround() {

    ctx.fillStyle = "#294d43";

    ctx.fillRect(
        ground.x,
        ground.y,
        ground.width,
        ground.height
    );

    // Ground top line
    ctx.fillStyle = "#68c69a";

    ctx.fillRect(
        ground.x,
        ground.y,
        ground.width,
        7
    );

    // Ground decoration
    ctx.fillStyle = "#477c63";

    for (let x = 20; x < GAME_WIDTH; x += 50) {

        ctx.fillRect(
            x,
            ground.y + 22,
            20,
            5
        );

    }

}

// DRAW PLATFORMS
function drawPlatforms() {

    platforms.forEach(platform => {

        // Platform body
        ctx.fillStyle = "#d69b42";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        // Platform top
        ctx.fillStyle = "#ffd166";

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            5
        );

        // Border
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

// DRAW GAME TITLE
function drawCanvasTitle() {

    ctx.textAlign = "center";

    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 32px Arial";

    ctx.fillText(
        "WORD BUILDER",
        GAME_WIDTH / 2,
        180
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "18px Arial";

    ctx.fillText(
        "Collect Letters and Build Words!",
        GAME_WIDTH / 2,
        215
    );

}

// DRAW GAME ARENA
function drawGame() {

    ctx.clearRect(
        0,
        0,
        GAME_WIDTH,
        GAME_HEIGHT
    );

    drawBackground();
    drawGround();
    drawPlatforms();
    drawCanvasTitle();

}

// START BUTTON
const startBtn = document.getElementById("startBtn");
const gameStatus = document.getElementById("gameStatus");

startBtn.addEventListener("click", function() {

    gameRunning = true;

    gameStatus.textContent = "STARTED";

    startBtn.textContent = "GAME READY";

    drawGame();

    console.log("Word Builder Phase 03 Started");

});

// INITIALIZE CANVAS
drawGame();

console.log("Phase 03 - Canvas Setup Completed");
