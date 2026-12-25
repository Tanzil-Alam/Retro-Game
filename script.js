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
const ctx = document.getElementById('game').getContext('2d');

function draw() {
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '21px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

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
}

draw();
