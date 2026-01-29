const initGame = () => {
  const canvas = document.getElementById("game-canvas");
  const scoreEl = document.getElementById("score");
  const bestScoreEl = document.getElementById("best-score");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayText = document.getElementById("overlay-text");
  const startButton = document.getElementById("start-button");
  const controls = document.querySelectorAll(".control");

  if (!canvas || !scoreEl || !bestScoreEl || !overlay || !overlayTitle || !overlayText || !startButton) {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  const gridSize = 24;
  const cellSize = canvas.width / gridSize;
  const initialSpeed = 140;

  let snake;
  let direction;
  let nextDirection;
  let fruit;
  let score;
  let bestScore = Number(localStorage.getItem("snake-best-score")) || 0;
  let gameInterval;
  let running = false;

  bestScoreEl.textContent = bestScore;

  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const opposite = {
    up: "down",
    down: "up",
    left: "right",
    right: "left",
  };

  const randomPosition = () => ({
    x: Math.floor(Math.random() * gridSize),
    y: Math.floor(Math.random() * gridSize),
  });

  const positionsEqual = (a, b) => a.x === b.x && a.y === b.y;

  const placeFruit = () => {
    let newPos = randomPosition();
    while (snake.some((segment) => positionsEqual(segment, newPos))) {
      newPos = randomPosition();
    }
    fruit = newPos;
  };

  const resetGame = () => {
    snake = [
      { x: 10, y: 12 },
      { x: 9, y: 12 },
      { x: 8, y: 12 },
    ];
    direction = "right";
    nextDirection = "right";
    score = 0;
    scoreEl.textContent = score;
    placeFruit();
  };

  const drawBoard = () => {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= gridSize; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }
  };

  const drawSnake = () => {
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? "#10b981" : "#34d399";
      ctx.fillRect(segment.x * cellSize + 2, segment.y * cellSize + 2, cellSize - 4, cellSize - 4);
    });
  };

  const drawFruit = () => {
    ctx.fillStyle = "#f87171";
    ctx.beginPath();
    ctx.arc(
      fruit.x * cellSize + cellSize / 2,
      fruit.y * cellSize + cellSize / 2,
      cellSize / 2.6,
      0,
      Math.PI * 2
    );
    ctx.fill();
  };

  const update = () => {
    direction = nextDirection;
    const head = { ...snake[0] };
    head.x += directions[direction].x;
    head.y += directions[direction].y;

    if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize) {
      endGame("Você bateu na parede!");
      return;
    }

    if (snake.some((segment) => positionsEqual(segment, head))) {
      endGame("A cobrinha se enrolou!");
      return;
    }

    snake.unshift(head);

    if (positionsEqual(head, fruit)) {
      score += 10;
      scoreEl.textContent = score;
      placeFruit();
      adjustSpeed();
    } else {
      snake.pop();
    }

    draw();
  };

  const draw = () => {
    drawBoard();
    drawFruit();
    drawSnake();
  };

  const adjustSpeed = () => {
    const speed = Math.max(60, initialSpeed - Math.floor(score / 50) * 10);
    clearInterval(gameInterval);
    gameInterval = setInterval(update, speed);
  };

  const startGame = () => {
    if (running) {
      return;
    }
    resetGame();
    running = true;
    overlay.classList.add("hidden");
    draw();
    clearInterval(gameInterval);
    gameInterval = setInterval(update, initialSpeed);
  };

  const endGame = (message) => {
    running = false;
    clearInterval(gameInterval);
    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem("snake-best-score", bestScore);
      bestScoreEl.textContent = bestScore;
    }
    overlayTitle.textContent = "Fim de jogo";
    overlayText.textContent = message + " Pressione espaço ou clique para jogar novamente.";
    startButton.textContent = "Jogar novamente";
    overlay.classList.remove("hidden");
  };

  const setDirection = (newDirection) => {
    if (opposite[newDirection] === direction) {
      return;
    }
    nextDirection = newDirection;
  };

  const handleKeydown = (event) => {
    switch (event.key) {
      case "ArrowUp":
        setDirection("up");
        break;
      case "ArrowDown":
        setDirection("down");
        break;
      case "ArrowLeft":
        setDirection("left");
        break;
      case "ArrowRight":
        setDirection("right");
        break;
      case " ":
        if (!running) {
          startGame();
        }
        break;
      default:
        break;
    }
  };

  controls.forEach((control) => {
    control.addEventListener("click", () => {
      const dir = control.dataset.dir;
      setDirection(dir);
      if (!running) {
        startGame();
      }
    });
  });

  startButton.addEventListener("click", startGame);
  overlay.addEventListener("click", (event) => {
    if (!running && event.target === overlay) {
      startGame();
    }
  });
  window.addEventListener("keydown", handleKeydown);

  drawBoard();
};

window.addEventListener("DOMContentLoaded", initGame);
