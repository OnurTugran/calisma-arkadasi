// The bookcase that comes up out of the floor behind him while he studies: 56x56 art px, its bottom row on his floor.
const N = 56, K = "#3a2430", BACK = "#5a3438", WOOD = "#9a5a48", LIGHT = "#c47d5c", SHADE = "#7c4539";
const BOOKS = ["#62bd83", "#ffe3a1", "#ec7565", "#5fa8d3", "#b98cff", "#f2a65a", "#f6f0e6"];
const ROWS = [23, 38, 53]; // the boards the books stand on
const still = document.createElement("canvas"); still.width = still.height = N;
let drawn = false;

function bookcase(c) {
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  r(3, 9, 50, 47, K); r(4, 10, 48, 45, WOOD); r(7, 12, 42, 42, BACK); r(4, 10, 1, 45, LIGHT); r(51, 10, 1, 45, SHADE);
  r(1, 7, 54, 4, K); r(2, 8, 52, 2, LIGHT); r(2, 9, 52, 1, WOOD); // the crown
  let k = 0;
  for (const y of ROWS) {
    r(6, y, 44, 1, K); r(4, y + 1, 48, 1, LIGHT); if (y < 53) r(4, y + 2, 48, 1, SHADE);
    for (let x = 8; x < 47; k++) {
      const w = 2 + ((k * 7 + 3) % 3), h = 7 + ((k * 5 + 1) % 4), col = BOOKS[(k * 3 + (y >> 3)) % BOOKS.length];
      if (k % 9 === 5) { x += 2; continue; } // a gap
      if (x + w > 48) break;
      r(x, y - h, w, h, col); r(x + w - 1, y - h, 1, h, "#0000002e"); if (w > 2) { r(x, y - h + 2, w, 1, "#ffffff70"); r(x, y - 2, w, 1, "#ffffff40"); }
      x += w;
    }
  }
  r(7, 12, 42, 42, "#24142455"); // in shade, so he stands out against the books
  r(8, 3, 6, 4, "#de7545"); r(7, 2, 8, 2, K); r(8, 2, 6, 1, "#f0956a"); r(10, 0, 2, 2, "#62bd83"); r(7, 0, 3, 1, "#62bd83"); r(12, 0, 3, 1, "#62bd83"); // a plant
  r(42, 0, 7, 6, K); r(43, 0, 5, 5, "#5fa8d3"); r(44, 1, 2, 2, "#62bd83"); r(46, 3, 1, 1, "#62bd83"); r(44, 6, 3, 1, "#ffd04d"); // a globe
}

/** up: 0 under the floor .. 1 standing; moving: it shakes and throws dust */
export function shelf(canvas, up, moving, now) {
  const c = canvas.getContext("2d");
  if (!drawn) { bookcase(still.getContext("2d")); drawn = true; }
  c.clearRect(0, 0, N, N);
  if (up <= 0) return;
  const step = Math.floor(now / 60);
  c.drawImage(still, moving ? (step % 2 ? 1 : -1) : 0, Math.round(N * (1 - up) ** 2));
  if (moving) for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    const s = 2 + ((step + i) % 3), x = side < 0 ? (step * 3 + i * 5) % 8 : N - s - ((step * 3 + i * 5) % 8);
    c.fillStyle = i % 2 ? "#e9dfd2" : "#cbbcae"; c.fillRect(x, N - s - ((step + i * 2) % 4), s, s);
  }
}
