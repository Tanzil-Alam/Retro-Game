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
const DIRS = [
  { x: 0, y: -1 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 1, y: 0 }
];
const DEFS = [
  { id: 'rafi', emoji: '😎', color: '#f03a17', c: 9, r: 6 },
  { id: 'devon', emoji: '😈', color: '#7c2d12', c: 11, r: 6 },
  { id: 'mina', emoji: '😄', color: '#15803d', c: 9, r: 7 },
  { id: 'tomas', emoji: '🧐', color: '#1d4ed8', c: 11, r: 7 }
];

const ctx = document.getElementById('game').getContext('2d');
const statusEl = document.getElementById('status');

let player = { x: 10.5, y: 9.5, dir: { x: 1, y: 0 } };
let coins = [];
let coinsLeft = 0;
let chasers = [];
let turbo = 0;
let won = false;
let lost = false;
let held = [];
let last = 0;

function resetGame() {
  coinsLeft = 0;
  coins = MAP.map(row => [...row].map(ch => {
    if (ch === '.' || ch === 'o') {
      coinsLeft++;
      return ch;
    }
    return ' ';
  }));
  player = { x: 10.5, y: 9.5, dir: { x: 1, y: 0 } };
  chasers = DEFS.map(d => ({
    ...d,
    col: d.c,
    row: d.r,
    nc: d.c,
    nr: d.r,
    x: d.c + 0.5,
    y: d.r + 0.5,
    dir: { x: 0, y: -1 }
  }));
  turbo = 0;
  won = false;
  lost = false;
  held = [];
}

function isWall(c, r) {
  return r < 0 || r >= ROWS || c < 0 || c >= COLS || MAP[r][c] === '#';
}

function canStand(x, y) {
  return !isWall(Math.floor(x - R), Math.floor(y - R)) &&
         !isWall(Math.floor(x + R), Math.floor(y - R)) &&
         !isWall(Math.floor(x - R), Math.floor(y + R)) &&
         !isWall(Math.floor(x + R), Math.floor(y + R));
}

function nearest(x, y) {
  const sc = Math.max(0, Math.min(COLS - 1, Math.floor(x)));
  const sr = Math.max(0, Math.min(ROWS - 1, Math.floor(y)));
  if (!isWall(sc, sr)) return { c: sc, r: sr };
  let best = { c: 10, r: 9 };
  let min = Infinity;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (isWall(c, r)) continue;
      const d = Math.hypot(c + 0.5 - x, r + 0.5 - y);
      if (d < min) {
        min = d;
        best = { c, r };
      }
    }
  }
  return best;
}

function bfs(tc, tr, cache) {
  const k = tc + ',' + tr;
  if (cache[k]) return cache[k];
  const dist = Array.from({ length: ROWS }, () => Array(COLS).fill(9999));
  const q = [{ c: tc, r: tr }];
  dist[tr][tc] = 0;
  for (let i = 0; i < q.length; i++) {
    const cur = q[i];
    for (const d of DIRS) {
      const nc = cur.c + d.x;
      const nr = cur.r + d.y;
      if (!isWall(nc, nr) && dist[nr][nc] > dist[cur.r][cur.c] + 1) {
        dist[nr][nc] = dist[cur.r][cur.c] + 1;
        q.push({ c: nc, r: nr });
      }
    }
  }
  return (cache[k] = dist);
}

function targetFor(j, pc, pr) {
  if (j.id === 'rafi') return { c: pc, r: pr };
  if (j.id === 'devon') {
    return nearest(pc + player.dir.x * 3 + 0.5, pr + player.dir.y * 3 + 0.5);
  }
  if (j.id === 'mina') {
    return nearest(pc * 2 - chasers[0].col + 0.5, pr * 2 - chasers[0].row + 0.5);
  }
  return Math.hypot(pc - j.col, pr - j.row) < 4 ? { c: 1, r: 11 } : { c: pc, r: pr };
}

function pickNext(j, pc, pr, cache) {
  const opts = DIRS
    .map(d => ({ c: j.col + d.x, r: j.row + d.y, dir: d }))
    .filter(o => !isWall(o.c, o.r));
  if (!opts.length) return;
  const free = opts.length > 1
    ? opts.filter(o => o.dir.x !== -j.dir.x || o.dir.y !== -j.dir.y)
    : opts;
  const list = free.length ? free : opts;
  const t = targetFor(j, pc, pr);
  const dm = bfs(t.c, t.r, cache);
  const best = list.reduce((a, b) => (dm[b.r][b.c] < dm[a.r][a.c] ? b : a));
  j.nc = best.c;
  j.nr = best.r;
  j.dir = best.dir;
}

function updatePlayer(dt) {
  if (won || lost || !held.length) return;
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

  const pc = Math.floor(player.x);
  const pr = Math.floor(player.y);
  const cell = coins[pr]?.[pc];
  if (cell === '.') {
    coins[pr][pc] = ' ';
    coinsLeft--;
  } else if (cell === 'o') {
    coins[pr][pc] = ' ';
    coinsLeft--;
    turbo = 7;
  }

  if (coinsLeft <= 0) {
    won = true;
    held = [];
  }
}

function updateChasers(dt) {
  const pc = Math.floor(player.x);
  const pr = Math.floor(player.y);
  const speed = 2.9;
  const cache = {};

  for (const j of chasers) {
    let left = speed * dt;
    while (left > 0) {
      const dx = j.nc + 0.5 - j.x;
      const dy = j.nr + 0.5 - j.y;
      const d = Math.hypot(dx, dy);
      if (d <= left) {
        j.x = j.nc + 0.5;
        j.y = j.nr + 0.5;
        j.col = j.nc;
        j.row = j.nr;
        left -= d;
        pickNext(j, pc, pr, cache);
        if (j.nc === j.col && j.nr === j.row) break;
      } else {
        j.x += (dx / d) * left;
        j.y += (dy / d) * left;
        left = 0;
      }
    }

    if (Math.hypot(player.x - j.x, player.y - j.y) < 0.6) {
      lost = true;
      held = [];
      return;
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
      const x = c * TILE;
      const y = r * TILE;

      if (MAP[r][c] === '#') {
        ctx.fillStyle = '#eceae4';
        ctx.fillRect(x, y, TILE, TILE);
        ctx.strokeStyle = '#141414';
        ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
      } else if (coins[r]?.[c] === '.') {
        ctx.fillStyle = '#141414';
        ctx.beginPath();
        ctx.arc(x + 16, y + 16, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (coins[r]?.[c] === 'o') {
        ctx.fillText('🚀', x + 16, y + 17);
      }
    }
  }

  ctx.fillStyle = turbo > 0 ? '#fff1ed' : '#f4f3ef';
  ctx.strokeStyle = turbo > 0 ? '#f03a17' : '#141414';
  ctx.lineWidth = turbo > 0 ? 2 : 1.5;
  ctx.beginPath();
  ctx.arc(player.x * TILE, player.y * TILE, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillText('👻', player.x * TILE, player.y * TILE + 1);

  for (const j of chasers) {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = j.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(j.x * TILE, j.y * TILE, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillText(j.emoji, j.x * TILE, j.y * TILE + 1);
  }

  if (won) {
    statusEl.textContent = 'YOU WIN — press R to play again';
    statusEl.className = 'alert';
  } else if (lost) {
    statusEl.textContent = 'GAME OVER — press R to play again';
    statusEl.className = 'alert';
  } else if (turbo > 0) {
    statusEl.textContent = 'TURBO ACTIVE';
    statusEl.className = 'alert';
  } else {
    statusEl.textContent = 'WASD / Arrow keys to move';
    statusEl.className = '';
  }
}

function loop(now) {
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
  last = now;
  if (!won && !lost) {
    if (turbo > 0) turbo = Math.max(0, turbo - dt);
    updatePlayer(dt);
    if (!won) updateChasers(dt);
  }
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k in KEYS) {
    e.preventDefault();
    if (!won && !lost && !held.includes(k)) held.push(k);
  } else if (k === 'r') {
    resetGame();
  }
});

window.addEventListener('keyup', e => {
  const i = held.indexOf(e.key.toLowerCase());
  if (i !== -1) held.splice(i, 1);
});

window.addEventListener('blur', () => {
  held = [];
});

resetGame();
requestAnimationFrame(loop);
