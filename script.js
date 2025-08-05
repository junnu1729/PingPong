const canvas = document.getElementById("gameBoard");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("scoreText");
const resetBtn = document.getElementById("resetBtn");
const pauseBtn = document.getElementById("pauseBtn");
const aiToggleBtn = document.getElementById("aiToggleBtn");
const themeToggle = document.getElementById("themeToggle");
const messageBox = document.getElementById("messageBox");

const boardWidth = canvas.width;
const boardHeight = canvas.height;

let player1 = { x: 10, y: 200, width: 15, height: 100, score: 0 };
let player2 = { x: boardWidth - 25, y: 200, width: 15, height: 100, score: 0 };
let ball = { x: boardWidth / 2, y: boardHeight / 2, radius: 10, dx: 5, dy: 5 };

let gamePaused = false;
let playWithAI = false;
let gameOver = false;
const winScore = 5;

function drawRect(x, y, w, h, color = "#0ff") {
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.fillRect(x, y, w, h);
  ctx.shadowBlur = 0;
}

function drawBall() {
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = "yellow";
  ctx.shadowColor = "yellow";
  ctx.shadowBlur = 15;
  ctx.fill();
  ctx.closePath();
  ctx.shadowBlur = 0;
}

function drawNet() {
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(boardWidth / 2, 0);
  ctx.lineTo(boardWidth / 2, boardHeight);
  ctx.strokeStyle = "#888";
  ctx.stroke();
  ctx.setLineDash([]);
}

function updateScore() {
  scoreText.textContent = `${player1.score} : ${player2.score}`;
}

function moveBall() {
  ball.x += ball.dx;
  ball.y += ball.dy;

  // Top and bottom
  if (ball.y + ball.radius > boardHeight || ball.y - ball.radius < 0) {
    ball.dy *= -1;
  }

  // Paddle1 collision
  if (
    ball.x - ball.radius < player1.x + player1.width &&
    ball.y > player1.y &&
    ball.y < player1.y + player1.height
  ) {
    ball.dx *= -1;
  }

  // Paddle2 collision
  if (
    ball.x + ball.radius > player2.x &&
    ball.y > player2.y &&
    ball.y < player2.y + player2.height
  ) {
    ball.dx *= -1;
  }

  // Scoring
  if (ball.x < 0) {
    player2.score++;
    checkWin();
    resetBall();
  }
  if (ball.x > boardWidth) {
    player1.score++;
    checkWin();
    resetBall();
  }
}

function moveAI() {
  if (playWithAI) {
    const target = ball.y - player2.height / 2;
    if (player2.y < target) player2.y += 4;
    else if (player2.y > target) player2.y -= 4;
  }
}

function drawEverything() {
  ctx.clearRect(0, 0, boardWidth, boardHeight);
  drawNet();
  drawRect(player1.x, player1.y, player1.width, player1.height, "lightblue");
  drawRect(player2.x, player2.y, player2.width, player2.height, "red");
  drawBall();
}

function gameLoop() {
  if (!gamePaused && !gameOver) {
    moveBall();
    moveAI();
    drawEverything();
    updateScore();
  }
  requestAnimationFrame(gameLoop);
}

function resetBall() {
  ball.x = boardWidth / 2;
  ball.y = boardHeight / 2;
  ball.dx *= -1;
  ball.dy = Math.random() > 0.5 ? 5 : -5;
}

function resetGame() {
  player1.score = 0;
  player2.score = 0;
  player1.y = boardHeight / 2 - player1.height / 2;
  player2.y = boardHeight / 2 - player2.height / 2;
  gamePaused = false;
  gameOver = false;
  updateScore();
  messageBox.textContent = "";
  resetBall();
}

function checkWin() {
  if (player1.score >= winScore || player2.score >= winScore) {
    gameOver = true;
    messageBox.textContent = `${player1.score > player2.score ? "Player 1" : playWithAI ? "AI" : "Player 2"} Wins!`;
  }
}

// === EVENT LISTENERS ===
document.addEventListener("keydown", (e) => {
  if (gameOver) return;

  const step = 25;
  if (e.key === "w" && player1.y > 0) player1.y -= step;
  if (e.key === "s" && player1.y < boardHeight - player1.height) player1.y += step;

  if (!playWithAI) {
    if (e.key === "ArrowUp" && player2.y > 0) player2.y -= step;
    if (e.key === "ArrowDown" && player2.y < boardHeight - player2.height) player2.y += step;
  }
});

pauseBtn.addEventListener("click", () => {
  gamePaused = !gamePaused;
  pauseBtn.textContent = gamePaused ? "Resume" : "Pause";
});

resetBtn.addEventListener("click", resetGame);

aiToggleBtn.addEventListener("click", () => {
  playWithAI = !playWithAI;
  aiToggleBtn.textContent = playWithAI ? "Play with Friend" : "Play vs AI";
  resetGame();
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  themeToggle.textContent = document.body.classList.contains("light") ? "🌞" : "🌙";
});

// Start the game loop
gameLoop();
