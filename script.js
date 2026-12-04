
/* =================================
   WORD BUILDER
   PHASE 01 - PROJECT SETUP
================================= */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let score = 0;
let level = 1;
let timer = 60;

ctx.fillStyle = "#ffffff";
ctx.font = "30px Arial";
ctx.textAlign = "center";

ctx.fillText(
    "WORD BUILDER GAME",
    canvas.width / 2,
    canvas.height / 2
);

ctx.font = "18px Arial";

ctx.fillText(
    "Your Game Starts Here!",
    canvas.width / 2,
    canvas.height / 2 + 40
);

document.getElementById("startBtn").addEventListener("click", function() {
    alert("Welcome to Word Builder!");
});
