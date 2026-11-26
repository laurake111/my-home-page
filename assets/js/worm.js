const game = document.querySelector(".worm-game");
const board = document.querySelector("#worm-board");
const context = board.getContext("2d");
const startButton = document.querySelector("#worm-start");
const scoreDisplay = document.querySelector("#worm-score");
const statusDisplay = document.querySelector("#worm-status");

const gridSize = 14;
const boardSize = board.width;
const cellSize = boardSize / gridSize;
const directions = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

let worm;
let direction;
let queuedDirection;
let frog;
let score;
let timer;

function sameCell(first, second) {
  return first.x === second.x && first.y === second.y;
}

function placeFrog() {
  const emptyCells = [];
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const cell = { x, y };
      if (!worm.some(segment => sameCell(segment, cell))) {
        emptyCells.push(cell);
      }
    }
  }
  return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

function dot(x, y, radius, color) {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

function ellipse(x, y, width, height, color) {
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(x, y, width, height, 0, 0, Math.PI * 2);
  context.fill();
}

function draw() {
  context.fillStyle = "#fbf6ff";
  context.fillRect(0, 0, boardSize, boardSize);
  context.fillStyle = "#eee2f8";
  for (let row = 0; row < gridSize; row++) {
    for (let column = row % 2; column < gridSize; column += 2) {
      context.fillRect(column * cellSize, row * cellSize, cellSize, cellSize);
    }
  }

  if (frog) {
    const x = (frog.x + 0.5) * cellSize;
    const y = (frog.y + 0.58) * cellSize;
    const outline = "#294c36";
    const green = "#91cd70";
    ellipse(x, y + 7, 9, 2, "#65456930");
    ellipse(x, y - 0.5, 10, 8, outline);
    for (const side of [-1, 1]) {
      dot(x + side * 5.3, y - 6.5, 4.8, outline);
      dot(x + side * 5.3, y - 6.5, 3.6, green);
    }
    ellipse(x, y - 0.5, 8.8, 6.8, green);
    for (const side of [-1, 1]) {
      dot(x + side * 5.3, y - 6.5, 2.5, "#fff9eb");
      dot(x + side * 5.3, y - 6.5, 1.4, outline);
      ellipse(x + side * 5.5, y + 1.2, 1.8, 1, "#f6a7b8");
    }
    smile(x, y, outline);
  }

  for (const segment of worm.slice().reverse()) {
    const x = (segment.x + 0.5) * cellSize;
    const y = (segment.y + 0.5) * cellSize;
    const isHead = sameCell(segment, worm[0]);
    ellipse(x, y + 8, 9, 2.5, "#65456930");
    dot(x, y, isHead ? 11 : 10.5, "#953b6a");
    dot(x, y, isHead ? 9.7 : 9.2, isHead ? "#f294be" : "#eea9ce");
    if (!isHead) ellipse(x - 1.5, y - 4, 4, 1.7, "#ffd2e7");
  }
  const headX = (worm[0].x + 0.5) * cellSize;
  const headY = (worm[0].y + 0.5) * cellSize;
  for (const side of [-1, 1]) {
    dot(headX + side * 3.7, headY - 2, 1.8, "#45283f");
    dot(headX + side * 3.7 - 0.4, headY - 2.6, 0.55, "#fff8fc");
    ellipse(headX + side * 6, headY + 1.5, 1.8, 1, "#ffcee4");
  }
  smile(headX, headY + 0.5, "#71345a");
}

function smile(x, y, color) {
  context.strokeStyle = color;
  context.lineWidth = 0.9;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(x - 2, y + 2);
  context.quadraticCurveTo(x, y + 4.5, x + 2, y + 2);
  context.stroke();
}

function reset(initialDirection = directions.right) {
  const head = { x: 5, y: 7 };
  worm = [0, 1, 2].map(distance => ({
    x: head.x - initialDirection.x * distance,
    y: head.y - initialDirection.y * distance,
  }));
  direction = initialDirection;
  queuedDirection = undefined;
  frog = { x: 9, y: 7 };
  score = 0;
  scoreDisplay.value = score;
  statusDisplay.textContent = "";
  draw();
}

function stop(message, buttonLabel = "Play again") {
  clearInterval(timer);
  timer = undefined;
  startButton.textContent = buttonLabel;
  statusDisplay.textContent = message;
}

function step() {
  direction = queuedDirection ?? direction;
  queuedDirection = undefined;
  const head = { x: worm[0].x + direction.x, y: worm[0].y + direction.y };
  const collecting = sameCell(head, frog);
  const body = collecting ? worm : worm.slice(0, -1);
  const outside = head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize;
  if (outside || body.some(segment => sameCell(segment, head))) {
    stop(`Game over. Score ${score}.`);
    return;
  }

  worm.unshift(head);
  if (collecting) {
    scoreDisplay.value = ++score;
    frog = placeFrog();
    if (!frog) {
      stop(`You filled the garden! Score ${score}.`);
    }
  } else {
    worm.pop();
  }
  draw();
}

function turn(next) {
  if (queuedDirection || next === direction) return;
  if (next.x === -direction.x && next.y === -direction.y) return;
  queuedDirection = next;
}

function play(initialDirection) {
  if (startButton.textContent !== "Resume") {
    reset(initialDirection);
  } else if (initialDirection) {
    turn(initialDirection);
  }
  startButton.textContent = "Pause";
  statusDisplay.textContent = "";
  timer = setInterval(step, 210);
  board.focus({ preventScroll: true });
  if (initialDirection) step();
}

function steer(next) {
  if (timer === undefined) {
    play(next);
  } else {
    turn(next);
  }
}

if (context) {
  const pixelScale = Math.max(3, Math.ceil(window.devicePixelRatio || 1));
  board.width = boardSize * pixelScale;
  board.height = boardSize * pixelScale;
  context.scale(pixelScale, pixelScale);
  reset();
  startButton.addEventListener("click", () => {
    if (timer !== undefined) {
      stop("Paused.", "Resume");
      return;
    }
    play();
  });

  game.addEventListener("toggle", () => {
    if (!game.open && timer !== undefined) stop("Paused.", "Resume");
  });

  const keyDirections = {
    ArrowUp: directions.up,
    ArrowDown: directions.down,
    ArrowLeft: directions.left,
    ArrowRight: directions.right,
  };
  game.addEventListener("keydown", event => {
    if (!game.open || !keyDirections[event.key]) return;
    event.preventDefault();
    steer(keyDirections[event.key]);
  });

  for (const button of game.querySelectorAll("[data-direction]")) {
    button.addEventListener("click", () => steer(directions[button.dataset.direction]));
  }
} else {
  startButton.disabled = true;
  statusDisplay.textContent = "This browser does not support the game board.";
}
