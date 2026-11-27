
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const highText = document.getElementById("high-score");
const overlay = document.getElementById("overlay");
const message = document.getElementById("message");
const description = document.getElementById("description");
const startBtn = document.getElementById("start-btn");

const SIZE = 600;
const GRID = 20;
const CELLS = SIZE / GRID;

let snake = [];
let food = {};
let direction = "stop";
let nextDirection = "stop";
let score = 0;
let delay = 100;
let timer = null;
let running = false;

let highScore = Number(localStorage.getItem("snakeBest")) || 0;
highText.textContent = "Best: " + highScore;

function showScore() {
  scoreText.textContent = "Score: " + score;
  highText.textContent = "Best: " + highScore;
}

function spawnFood() {
  do {
    food = {
      x: Math.floor(Math.random() * CELLS),
      y: Math.floor(Math.random() * CELLS)
    };
  } while (snake.some(part =>
    part.x === food.x && part.y === food.y
  ));
}

function startGame() {
  clearTimeout(timer);

  snake = [
    { x: 15, y: 15 },
    { x: 14, y: 15 },
    { x: 13, y: 15 }
  ];

  direction = "stop";
  nextDirection = "stop";
  score = 0;
  delay = 100;
  running = true;

  spawnFood();
  showScore();

  overlay.classList.add("hidden");
  draw();
  timer = setTimeout(gameLoop, delay);
}

function setDirection(newDirection) {
  if (!running) return;

  const opposite = {
    up: "down",
    down: "up",
    left: "right",
    right: "left"
  };

  if (newDirection === opposite[direction]) return;

  if (direction === "stop" ||
      newDirection !== direction) {
    nextDirection = newDirection;
  }
}

function gameOver() {
  running = false;
  clearTimeout(timer);

  message.textContent = "GAME OVER!";
  description.textContent = "Your score: " + score;
  startBtn.textContent = "PLAY AGAIN";

  overlay.classList.remove("hidden");
}

function gameLoop() {
  if (!running) return;

  direction = nextDirection;

  const head = { ...snake[0] };

  if (direction === "up") head.y--;
  if (direction === "down") head.y++;
  if (direction === "left") head.x--;
  if (direction === "right") head.x++;

  // Allow the snake to move without starting immediately
  if (direction === "stop") {
    draw();
    timer = setTimeout(gameLoop, delay);
    return;
  }

  // Wall collision
  if (
    head.x < 0 || head.x >= CELLS ||
    head.y < 0 || head.y >= CELLS
  ) {
    gameOver();
    return;
  }

  const eating =
    head.x === food.x && head.y === food.y;

  // Self collision
  const collisionBody = eating ? snake : snake.slice(0, -1);

  if (collisionBody.some(part =>
    part.x === head.x && part.y === head.y
  )) {
    gameOver();
    return;
  }

  snake.unshift(head);

  if (eating) {
    score += 10;
    delay = Math.max(50, delay - 3);

    if (score > highScore) {
      highScore = score;
      localStorage.setItem("snakeBest", highScore);
    }

    spawnFood();
    showScore();
  } else {
    snake.pop();
  }

  draw();
  timer = setTimeout(gameLoop, delay);
}

function draw() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Food
  ctx.fillStyle = "red";
  ctx.beginPath();
  ctx.arc(
    food.x * GRID + GRID / 2,
    food.y * GRID + GRID / 2,
    9, 0, Math.PI * 2
  );
  ctx.fill();

  // Snake
  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? "lime" : "green";

    ctx.fillRect(
      part.x * GRID + 1,
      part.y * GRID + 1,
      GRID - 2,
      GRID - 2
    );
  });
}

// Keyboard controls
document.addEventListener("keydown", event => {
  const keys = {
    ArrowUp: "up",
    w: "up",
    ArrowDown: "down",
    s: "down",
    ArrowLeft: "left",
    a: "left",
    ArrowRight: "right",
    d: "right"
  };

  const key = event.key.length === 1
    ? event.key.toLowerCase()
    : event.key;

  if (keys[key]) {
    event.preventDefault();
    setDirection(keys[key]);
  }
});

// Mobile touch controls
document.querySelectorAll("[data-dir]").forEach(button => {
  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    setDirection(button.dataset.dir);
  });
});

// Swipe controls
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener("touchstart", event => {
  const touch = event.changedTouches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
}, { passive: true });

canvas.addEventListener("touchend", event => {
  const touch = event.changedTouches[0];

  const dx = touch.clientX - touchStartX;
  const dy = touch.clientY - touchStartY;

  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;

  if (Math.abs(dx) > Math.abs(dy)) {
    setDirection(dx > 0 ? "right" : "left");
  } else {
    setDirection(dy > 0 ? "down" : "up");
  }
}, { passive: true });

// Start / restart
startBtn.addEventListener("click", startGame);

// Initial screen
snake = [
  { x: 15, y: 15 },
  { x: 14, y: 15 },
  { x: 13, y: 15 }
];

spawnFood();
draw();
