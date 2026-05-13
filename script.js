// script.js
const holdCanvas = document.getElementById('hold');
const holdCtx = holdCanvas.getContext('2d');

const HOLD_BLOCK_SIZE = 24;
holdCtx.scale(HOLD_BLOCK_SIZE, HOLD_BLOCK_SIZE);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const BLOCK_SIZE = 30;
const ROWS = 20;
const COLS = 10;

let holdPiece = null;
let canHold = true;

ctx.scale(BLOCK_SIZE, BLOCK_SIZE);

const board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));

const SHAPES = [
  { shape: [[1, 1, 1, 1]], color: 'cyan' },

  {
    shape: [
      [1, 1],
      [1, 1]
    ],
    color: 'yellow'
  },

  {
    shape: [
      [0, 1, 0],
      [1, 1, 1]
    ],
    color: 'purple'
  },

  {
    shape: [
      [1, 0, 0],
      [1, 1, 1]
    ],
    color: 'blue'
  },

  {
    shape: [
      [0, 0, 1],
      [1, 1, 1]
    ],
    color: 'orange'
  },

  {
    shape: [
      [1, 1, 0],
      [0, 1, 1]
    ],
    color: 'red'
  },

  {
    shape: [
      [0, 1, 1],
      [1, 1, 0]
    ],
    color: 'green'
  }
];

let score = 0;
const scoreEl = document.getElementById('score');

function createPiece() {
  const randomPiece = SHAPES[Math.floor(Math.random() * SHAPES.length)];

  return {
    shape: randomPiece.shape,
    color: randomPiece.color,
    x: Math.floor(COLS / 2) - Math.floor(randomPiece.shape[0].length / 2),
    y: 0
  };
}

let piece = createPiece();

function clonePiece(pieceData) {
  return {
    shape: pieceData.shape.map(row => [...row]),
    color: pieceData.color,
    x: Math.floor(COLS / 2) - Math.floor(pieceData.shape[0].length / 2),
    y: 0
  };
}

function drawBlock(x, y, color = 'cyan') {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 1, 1);

  ctx.strokeStyle = '#222';
  ctx.lineWidth = 0.04;
  ctx.strokeRect(x, y, 1, 1);
}

function drawBoard() {
  board.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) drawBlock(x, y, value);
    });
  });
}

function drawPiece() {
  piece.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) drawBlock(piece.x + x, piece.y + y, piece.color);
    });
  });
}

function draw() {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  drawBoard();
  drawPiece();
  drawHoldPiece();
}

draw();

function collision() {
  return piece.shape.some((row, y) => {
    return row.some((value, x) => {

      if (!value) return false;

      const newX = piece.x + x;
      const newY = piece.y + y;

      return (
        newX < 0 ||
        newX >= COLS ||
        newY >= ROWS ||
        board[newY]?.[newX] !== 0
      );
    });
  });
}

function drawHoldPiece() {
  holdCtx.save();
  holdCtx.setTransform(1, 0, 0, 1, 0, 0);
  holdCtx.clearRect(0, 0, holdCanvas.width, holdCanvas.height);
  holdCtx.restore();

  if (!holdPiece) return;

  const shape = holdPiece.shape;
  const color = holdPiece.color;

  const offsetX = Math.floor((5 - shape[0].length) / 2);
  const offsetY = Math.floor((5 - shape.length) / 2);

  shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) {
        holdCtx.fillStyle = color;
        holdCtx.fillRect(offsetX + x, offsetY + y, 1, 1);

        holdCtx.strokeStyle = '#222';
        holdCtx.lineWidth = 0.04;
        holdCtx.strokeRect(offsetX + x, offsetY + y, 1, 1);
      }
    });
  });
}

function merge() {
  piece.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) {
        board[piece.y + y][piece.x + x] = piece.color;
      }
    });
  });
}

function resetPiece() {
  piece = createPiece();
  canHold = true;

  if (collision()) {
    alert('게임 오버!');
    location.reload();
  }
}


function clearLines() {
  let lines = 0;

  for (let y = ROWS - 1; y >= 0; y--) {
    if (board[y].every(value => value !== 0)) {
      board.splice(y, 1);
      board.unshift(Array(COLS).fill(0));
      lines++;
      y++;
    }
  }

  if (lines > 0) {
    score += lines * 100;
    scoreEl.textContent = score;
  }
}

function update() {
  piece.y++;

  if (collision()) {
    piece.y--;
    merge();
    clearLines();
    resetPiece();
  }

  draw();

  setTimeout(update, 500);
}

update();


function rotate(shape) {
    return shape[0].map((_, index) => {
        return shape.map(row => row[index]).reverse();
    });
}


document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') {
    piece.x--;

    if (collision()) {
      piece.x++;
    }
  }
    if (e.key === 'ArrowUp') {
        const prevShape = piece.shape;

        piece.shape = rotate(piece.shape);

        if (collision()) {
            piece.shape = prevShape;
        }
    }
  if (e.key === 'ArrowRight') {
    piece.x++;

    if (collision()) {
      piece.x--;
    }
  }

if (e.key === 'ArrowDown') {
  piece.y++;

  if (collision()) {
    piece.y--;
    merge();
    clearLines();
    resetPiece();
  }
}
if (e.code === 'Space') {
  while (!collision()) {
    piece.y++;
  }

  piece.y--;

  merge();
  clearLines();
  resetPiece();
}

if (e.key === 'c' || e.key === 'C') {
  if (!canHold) return;

  if (!holdPiece) {
    holdPiece = {
      shape: piece.shape.map(row => [...row]),
      color: piece.color
    };

    resetPiece();
  } else {
    const temp = {
      shape: piece.shape.map(row => [...row]),
      color: piece.color
    };

    piece = clonePiece(holdPiece);
    holdPiece = temp;

    if (collision()) {
      alert('게임 오버!');
      location.reload();
    }
  }

  canHold = false;
}



  draw();
});