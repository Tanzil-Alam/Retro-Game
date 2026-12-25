const MAP = [
  '#####################',
  '#o........#........o#',
  '#.##.###..#..###.##.#',
  '#...................#',
  '#.##.#.##   ##.#.##.#',
  '#....#...   ...#....#',
  '#.##.#.#     #.#.##.#',
  '#....#.#     #.#....#',
  '#.##.#.#######.#.##.#',
  '#........   ........#',
  '#.##.###..#..###.##.#',
  '#o........#........o#',
  '#####################'
];

const TILE = 32;
const ROWS = MAP.length;
const COLS = MAP[0].length;
const R = 0.34;
const KEYS = {
  w: { x: 0, y: -1 }, arrowup: { x: 0, y: -1 },
  a: { x: -1, y: 0 }, arrowleft: { x: -1, y: 0 },
  s: { x: 0, y: 1 }, arrowdown: { x: 0, y: 1 },
  d: { x: 1, y: 0 }, arrowright: { x: 1, y: 0 }
};

const ctx = document.getElementById('game').getContext('2d');
const player = { x: 10.5, y: 9.5, dir: { x: 1, y: 0 } };
let held = [];
let last = 0;

function isWall(c, r) {
  return r < 0 || r >= ROWS || c < 0 || c >= COLS || MAP[r][c] === '#';
}

function canStand(x, y) {
  return !isWall(Math.floor(x - R), Math.floor(y - R)) &&
         !isWall(Math.floor(x + R), Math.floor(y - R)) &&
         !isWall(Math.floor(x - R), Math.floor(y + R)) &&
         !isWall(Math.floor(x + R), Math.floor(y + R));
}

function updatePlayer(dt) {
  if (!held.length) return;
  const move = 4.8 * dt;
  let moved = false;

  for (let i = held.length - 1; i >= 0; i--) {
    const d = KEYS[held[i]];
    const nx = player.x + d.x * move;
    const ny = player.y + d.y * move;
    if (canStand(nx, ny)) {
      player.x = nx;
      player.y = ny;
      player.dir = d;
      moved = true;
      break;
    }
  }

  if (!moved) {
    const d = KEYS[held[held.length - 1]];
    const cc = Math.floor(player.x);
    const cr = Math.floor(player.y);
    if (d.x && !isWall(cc + d.x, cr)) {
      const dy = cr + 0.5 - player.y;
      const ny = player.y + Math.sign(dy) * Math.min(move, Math.abs(dy));
      if (canStand(player.x, ny)) player.y = ny;
    } else if (d.y && !isWall(cc, cr + d.y)) {
      const dx = cc + 0.5 - player.x;
      const nx = player.x + Math.sign(dx) * Math.min(move, Math.abs(dx));
      if (canStand(nx, player.y)) player.x = nx;
    }
  }
}

function draw() {
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '21px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  ctx.lineWidth = 1;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const ch = MAP[r][c];
      const x = c * TILE;
      const y = r * TILE;

      if (ch === '#') {
        ctx.fillStyle = '#eceae4';
        ctx.fillRect(x, y, TILE, TILE);
        ctx.strokeStyle = '#141414';
        ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
      } else if (ch === '.') {
        ctx.fillStyle = '#141414';
        ctx.beginPath();
        ctx.arc(x + 16, y + 16, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (ch === 'o') {
        ctx.fillText('🚀', x + 16, y + 17);
      }
    }
  }

  ctx.fillStyle = '#f4f3ef';
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(player.x * TILE, player.y * TILE, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillText('👻', player.x * TILE, player.y * TILE + 1);
}

function loop(now) {
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
  last = now;
  updatePlayer(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k in KEYS) {
    e.preventDefault();
    if (!held.includes(k)) held.push(k);
  }
});

window.addEventListener('keyup', e => {
  const i = held.indexOf(e.key.toLowerCase());
  if (i !== -1) held.splice(i, 1);
});

window.addEventListener('blur', () => {
  held = [];
});

requestAnimationFrame(loop);
