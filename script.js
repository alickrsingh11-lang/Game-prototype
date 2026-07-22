const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const startBtn = document.getElementById("startBtn");

// Game Variables
let gameRunning = false;
let score = 0;
let scoreInterval;
let animationId;
let obstacles = [];
let frameCount = 0;

// Player Object (Stick Figure Position)
const player = {
  x: 300,
  y: 240,
  width: 20,
  height: 40,
  speed: 5,
  dx: 0
};

// Keyboard Event Handlers
document.addEventListener("keydown", (e) => {
  if (!gameRunning) return;
  if (e.key === "ArrowLeft") player.dx = -player.speed;
  if (e.key === "ArrowRight") player.dx = player.speed;
});

document.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") player.dx = 0;
});

// Draw Minimalist Stick Figure
function drawPlayer() {
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;

  // Head
  ctx.beginPath();
  ctx.arc(player.x, player.y - 30, 8, 0, Math.PI * 2);
  ctx.stroke();

  // Body
  ctx.beginPath();
  ctx.moveTo(player.x, player.y - 22);
  ctx.lineTo(player.x, player.y - 10);
  ctx.stroke();

  // Arms
  ctx.beginPath();
  ctx.moveTo(player.x - 10, player.y - 18);
  ctx.lineTo(player.x + 10, player.y - 18);
  ctx.stroke();

  // Legs
  ctx.beginPath();
  ctx.moveTo(player.x, player.y - 10);
  ctx.lineTo(player.x - 8, player.y);
  ctx.moveTo(player.x, player.y - 10);
  ctx.lineTo(player.x + 8, player.y);
  ctx.stroke();
}

// Spawn falling hazards
function spawnObstacle() {
  if (frameCount % 60 === 0) { // Every 60 frames (~1 second)
    const size = Math.random() * 20 + 15;
    obstacles.push({
      x: Math.random() * (canvas.width - size),
      y: -size,
      size: size,
      speed: Math.random() * 2 + 2
    });
  }
}

// Draw and Update Obstacles
function updateObstacles() {
  for (let i = 0; i < obstacles.length; i++) {
    let obs = obstacles[i];
    obs.y += obs.speed;

    // Draw obstacle (representing ticking clock/hazard)
    ctx.fillStyle = "#ff4444";
    ctx.fillRect(obs.x, obs.y, obs.size, obs.size);

    // Simple AABB Collision Detection
    if (
      player.x - 10 < obs.x + obs.size &&
      player.x + 10 > obs.x &&
      player.y - 38 < obs.y + obs.size &&
      player.y > obs.y
    ) {
      gameOver();
    }
  }

  // Remove off-screen obstacles
  obstacles = obstacles.filter(obs => obs.y < canvas.height);
}

// Main Game Loop
function update() {
  if (!gameRunning) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Floor line
  ctx.strokeStyle = "#444";
  ctx.beginPath();
  ctx.moveTo(0, 241);
  ctx.lineTo(600, 241);
  ctx.stroke();

  // Move player within canvas bounds
  player.x += player.dx;
  if (player.x - 10 < 0) player.x = 10;
  if (player.x + 10 > canvas.width) player.x = canvas.width - 10;

  drawPlayer();
  spawnObstacle();
  updateObstacles();

  frameCount++;
  animationId = requestAnimationFrame(update);
}

// Start Game Function
function startGame() {
  // Reset state
  gameRunning = true;
  score = 0;
  frameCount = 0;
  obstacles = [];
  player.x = 300;
  player.dx = 0;
  scoreElement.textContent = score;
  startBtn.textContent = "RESTART";

  // Clear existing intervals/loops if active
  clearInterval(scoreInterval);
  cancelAnimationFrame(animationId);

  // Score counter (increments every second survived)
  scoreInterval = setInterval(() => {
    if (gameRunning) {
      score += 10;
      scoreElement.textContent = score;
    }
  }, 1000);

  update();
}

// Game Over Function
function gameOver() {
  gameRunning = false;
  clearInterval(scoreInterval);
  cancelAnimationFrame(animationId);

  // Game Over Screen Text
  ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#fff";
  ctx.font = "20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("OUT OF TIME!", canvas.width / 2, 130);
  ctx.font = "14px monospace";
  ctx.fillText("Final Score: " + score, canvas.width / 2, 160);
}

// Event Listener for the Play/Restart Button
startBtn.addEventListener("click", startGame);

// Initial Screen Draw before game starts
ctx.fillStyle = "#fff";
ctx.font = "14px monospace";
ctx.textAlign = "center";
ctx.fillText("Press PLAY to start running...", canvas.width / 2, 150);