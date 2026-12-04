
/* =====================================
   WORD BUILDER - G0377
   PHASE 02 - GAME SCREEN DESIGN
===================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById("startBtn");
const gameStatus = document.getElementById("gameStatus");

let score = 0;
let level = 1;
let timer = 60;

// DRAW GAME SCREEN
function drawGameScreen() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background
    ctx.fillStyle = "#10182d";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Decorative letters
    const letters = ["A", "B", "C", "D", "E"];

    ctx.font = "bold 35px Arial";
    ctx.textAlign = "center";

    letters.forEach((letter, index) => {

        const x = 100 + index * 150;
        const y = 120;

        ctx.fillStyle = "#30395f";
        ctx.fillRect(x - 25, y - 30, 50, 50);

        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 25, y - 30, 50, 50);

        ctx.fillStyle = "#ffd166";
        ctx.fillText(letter, x, y + 8);

    });

    // Welcome message
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 30px Arial";

    ctx.fillText(
        "WELCOME TO WORD BUILDER",
        canvas.width / 2,
        250
    );

    ctx.font = "18px Arial";
    ctx.fillStyle = "#b9c2dd";

    ctx.fillText(
        "Collect Letters and Create Words!",
        canvas.width / 2,
        290
    );

}

// START BUTTON
startBtn.addEventListener("click", function() {

    gameStatus.textContent = "READY";

    alert("Phase 02: Game Screen is Ready!");

});

// INITIAL SCREEN
drawGameScreen();

console.log("Word Builder Phase 02 Loaded");
