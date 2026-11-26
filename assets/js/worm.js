const game = document.querySelector(".worm-game");
const board = document.querySelector("#worm-board");
const context = board.getContext("2d");
const startButton = document.querySelector("#worm-start");
const scoreDisplay = document.querySelector("#worm-score");
const statusDisplay = document.querySelector("#worm-status");

const gridSize = 14;
const cellSize = board.width / gridSize;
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

function draw() {
  context.fillStyle = "#f6edfc";
  context.fillRect(0, 0, board.width, board.height);
  context.fillStyle = "#ebdff5";
  for (let row = 0; row < gridSize; row++) {
    for (let column = row % 2; column < gridSize; column += 2) {
      context.fillRect(column * cellSize, row * cellSize, cellSize, cellSize);
    }
  }

  if (frog) {
    const x = (frog.x + 0.5) * cellSize;
    const y = (frog.y + 0.56) * cellSize;
    const outline = "#294c36";
    const green = "#77ba62";
    dot(x, y, 9.5, outline);
    for (const side of [-1, 1]) {
      dot(x + side * 5, y - 6, 5.3, outline);
    }
    dot(x, y, 8, green);
    for (const side of [-1, 1]) {
      dot(x + side * 5, y - 6, 4, green);
      dot(x + side * 5, y - 6, 2.4, "#fff9eb");
      dot(x + side * 5, y - 6, 1.2, "#293c2e");
      dot(x + side * 5, y + 1, 1.5, "#f3a4b4");
    }
  }

  for (const segment of worm.slice().reverse()) {
    const x = (segment.x + 0.5) * cellSize;
    const y = (segment.y + 0.5) * cellSize;
    dot(x, y, 10.5, sameCell(segment, worm[0]) ? "#d879a6" : "#e8a1c1");
  }
  const headX = (worm[0].x + 0.5) * cellSize;
  const headY = (worm[0].y + 0.5) * cellSize;
  dot(headX - 3.3, headY - 1.5, 1.5, "#45283f");
  dot(headX + 3.3, headY - 1.5, 1.5, "#45283f");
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
