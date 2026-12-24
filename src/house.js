// His house on the desktop, 140x100 art px (3 screen px each, like him): the room (turtle.js room) behind a front wall that
// fades while he is inside. house.html shows it; ascii.js drops it from the plane (drop).
import { room } from "./turtle.js";

const W = 140, H = 100, WALL = 41, LEFT = 6; // the wall's top row and left column; the room is 128 wide, its rows from 59 on are under the floor line
const K = "#3a2430", CREAM = "#f6e3bb", STONE = ["#a58d85", "#8f776f"];
/** tint: Windows' accent colour and theme [r, g, b, dark], null: a red roof, cream walls, a green door. The roof takes the accent's hue, the door one across from it */
function colours(tint) {
  if (!tint) return { roof: ["#d9604c", "#c5513f", "#a94234"], edge: "#ec7a62", wall: CREAM, wall2: "#e4c998", door: "#3f9a6c", door2: "#2f7a54" };
  const [r, g, b] = tint, hi = Math.max(r, g, b), d = hi - Math.min(r, g, b), sat = d < 25 ? 8 : 55; // a grey accent: a slate roof
  const h = Math.round(d ? 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) : 220), of = (hue, s, l) => `hsl(${hue % 360} ${s}% ${l}%)`;
  return { roof: [of(h, sat, 55), of(h, sat, 48), of(h, sat, 38)], edge: of(h, sat + 10, 66), ...(tint[3] ? { wall: "#a99bb0", wall2: "#8d7f97" } : { wall: CREAM, wall2: "#e4c998" }), door: of(h + 142, 42, 43), door2: of(h + 142, 42, 33) };
}
const inner = document.createElement("canvas"), front = document.createElement("canvas");
inner.width = 128; inner.height = 72; front.width = 128; front.height = 59;

function facade(c, night, { wall: WALLS, wall2: WALLS2, door: GREEN, door2: GREEN2 }) {
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  r(0, 0, 128, 59, WALLS); for (let y = 7; y < 53; y += 8) r(0, y, 128, 1, WALLS2);
  r(0, 0, 128, 3, "#5a2a1838"); // the eaves' shade
  for (let y = 0; y < 6; y += 3) for (let x = -4 * (y / 3); x < 128; x += 9) { r(x, 53 + y, 9, 3, STONE[1]); r(x, 53 + y, 8, 2, STONE[0]); }
  if (night) r(0, 0, 128, 59, "#1b224d66");
  const glass = night ? "#ffd772" : "#8fd3e6", shine = night ? "#fff0b8" : "#d5f3fa";
  for (const x of [12, 94]) { // windows, shutters, a flower box under each
    r(x - 6, 14, 5, 22, K); r(x - 5, 15, 3, 20, GREEN); r(x + 23, 14, 5, 22, K); r(x + 24, 15, 3, 20, GREEN);
    r(x, 13, 22, 24, K); r(x + 1, 14, 20, 22, "#fff6e0"); r(x + 3, 16, 16, 18, glass);
    r(x + 4, 17, 2, 6, shine); r(x + 6, 17, 1, 3, shine); r(x + 10, 16, 2, 18, "#fff6e0"); r(x + 3, 24, 16, 2, "#fff6e0");
    r(x - 1, 39, 24, 6, K); r(x, 40, 22, 4, "#9a5a3c");
    for (let i = 0; i < 5; i++) { r(x + 1 + i * 4, 37, 4, 3, "#2f7a54"); r(x + 2 + i * 4, 36 + (i % 2), 2, 2, ["#ff7d8a", "#ffd04d", "#ffffff"][i % 3]); }
  }
  r(43, 13, 42, 46, K); r(45, 11, 38, 2, K); r(48, 9, 32, 2, K); // the door, round at the top, wide enough for him
  r(45, 14, 38, 45, "#fff6e0"); r(47, 12, 34, 2, "#fff6e0"); r(47, 16, 34, 43, K); r(49, 14, 30, 2, K);
  r(48, 17, 32, 42, GREEN); r(50, 15, 28, 2, GREEN);
  for (const x of [55, 63, 71]) r(x, 34, 1, 25, GREEN2);
  r(56, 19, 16, 13, K); r(54, 21, 20, 9, K); r(57, 20, 14, 11, glass); r(55, 22, 18, 7, glass); r(63, 20, 2, 11, K); r(57, 22, 3, 4, shine);
  r(74, 39, 4, 4, K); r(75, 40, 2, 2, "#ffd04d"); r(48, 31, 32, 1, GREEN2);
  r(88, 11, 1, 4, K); r(86, 14, 5, 6, K); r(87, 15, 3, 4, night ? "#ffe89a" : "#e9d9a8"); // the lamp by the door
}

/** look: { items, sessions, history, inside, tint }; open: 0 the front wall is up, 1 it is gone; now in ms */
export function house(canvas, look, open, now) {
  const c = canvas.getContext("2d"), hr = new Date().getHours(), night = hr >= 20 || hr < 6, { roof: ROOF, ...paint } = colours(look.tint);
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false;
  for (let i = 0; i < 3; i++) { // smoke, over the chimney
    const u = (now / 2600 + i / 3) % 1, s = 3 + Math.round(u * 3);
    c.globalAlpha = 0.75 * (1 - u); r(108 + Math.round(5 * u + 2 * Math.sin(u * 6 + i)), Math.round(9 - 12 * u), s, s, "#e8e6ee");
  }
  c.globalAlpha = 1;
  r(103, 12, 14, 22, K); r(104, 13, 12, 21, "#b9695a"); for (let y = 16; y < 34; y += 4) r(104, y, 12, 1, "#94503f"); r(101, 10, 18, 4, K); r(102, 11, 16, 2, "#d08a75");
  if (open > 0) { room(inner, null, look, now, false); c.drawImage(inner, 0, 0, 128, 59, LEFT, WALL, 128, 59); }
  if (open < 1) { facade(front.getContext("2d"), night, paint); c.globalAlpha = 1 - open; c.drawImage(front, LEFT, WALL); c.globalAlpha = 1; }
  for (const x of [LEFT - 2, W - LEFT - 1]) { r(x, WALL, 3, 59, K); r(x + 1, WALL, 1, 59, paint.wall2); } // the side walls stay
  for (let y = 0; y < 27; y++) { // the roof: rows of shingles, wider and wider
    const x = Math.round(24 - y * 0.89), row = Math.floor(y / 5), w = W - 2 * x;
    r(x, 14 + y, w, 1, K); r(x + 1, 14 + y, w - 2, 1, y % 5 === 4 ? ROOF[2] : ROOF[row % 2]);
    if (y % 5 > 1) for (let i = (row % 2) * 4 + 26 - 8 * 4; i < W; i += 8) if (i > x + 1 && i < W - x - 2) r(i, 14 + y, 1, 1, ROOF[2]);
  }
  r(23, 12, 94, 3, K); r(24, 13, 92, 1, paint.edge); r(0, 40, W, 4, K); r(1, 41, W - 2, 2, paint.edge);
  r(62, 19, 16, 16, K); r(60, 21, 20, 12, K); r(63, 20, 14, 14, "#fff6e0"); r(61, 22, 18, 10, "#fff6e0"); // the attic window
  r(64, 22, 12, 10, night ? "#ffd772" : "#8fd3e6"); r(69, 21, 2, 12, "#fff6e0"); r(62, 26, 16, 2, "#fff6e0");
}

// ---------- its arrival ----------
export const DROP = { over: 1600, land: 3700, end: 4500 }; // ms: the plane is over the spot; the house is down (its own window takes over); the last dust
const box = document.createElement("canvas"); box.width = W; box.height = H;
/** d: { x, y (its door on the floor), left, right (the screen's), s: px per art px, look }, all in the canvas' px; ms since the start. False when over */
export function drop(ctx, d, ms) {
  if (ms > DROP.end) return false;
  const { x, y, s } = d, dir = x - d.left > d.right - x ? 1 : -1; // in from the farther side
  const r = (cx, cy, a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(cx + (dir > 0 ? a : -a - w) * s), Math.round(cy + b * s), w * s, h * s); };
  const start = Math.min(d.top + 148 * s, y - 20 * s); // the house's floor line while it hangs
  const v = (Math.max(x - d.left, d.right - x) + 110 * s) / DROP.over, px = x + dir * v * (ms - DROP.over), py = start - 122 * s + Math.sin(ms / 160) * s;
  // a cargo plane, nose towards dir
  r(px, py, -52, -14, 10, 14, K); r(px, py, -51, -13, 8, 13, "#e8735a"); // tail
  r(px, py, -50, -4, 94, 18, K); r(px, py, 44, 0, 6, 12, K); r(px, py, -49, -3, 92, 16, CREAM); r(px, py, 43, 1, 6, 10, CREAM); r(px, py, -49, 8, 96, 3, "#e8735a");
  r(px, py, 28, -10, 14, 8, K); r(px, py, 29, -9, 12, 7, "#8fd3e6"); r(px, py, 30, -8, 3, 3, "#e6fafd");
  for (const a of [-32, -18, -4, 10]) { r(px, py, a, 0, 7, 6, K); r(px, py, a + 1, 1, 5, 4, "#8fd3e6"); }
  r(px, py, -18, 9, 34, 6, K); r(px, py, -17, 10, 32, 4, "#d9604c"); // the wing
  const spin = Math.floor(ms / 40) % 2; r(px, py, 50, spin ? -8 : 0, 3, spin ? 28 : 12, K);
  const u = (ms - DROP.over) / (DROP.land - DROP.over), hang = u < 0, k = Math.min(1, u);
  const hx = hang ? px : x + Math.sin(u * 9) * 9 * s * Math.max(0, 1 - u), hy = hang ? start : start + (y - start) * (0.6 * k + 0.4 * k * k);
  const roof = hy - 88 * s;
  if (hang) for (const a of [-30, 30]) { ctx.fillStyle = K; ctx.fillRect(Math.round(hx + a * s), Math.round(py + 14 * s), s, Math.round(roof - py - 14 * s)); }
  else if (u > 0.06) { // the parachute, opening and, once down, folding away
    const o = Math.min(1, (u - 0.06) / 0.12) * Math.max(0, Math.min(1, 1 - (ms - DROP.land) / 350)), n = 26;
    if (o > 0) {
      for (let i = 0; i < n; i++) {
        const half = Math.round(62 * o * Math.sqrt(1 - ((n - i) / n) ** 2)), cy = roof - (18 + (n - i)) * s * (0.4 + 0.6 * o);
        ctx.fillStyle = K; ctx.fillRect(Math.round(hx - (half + 1) * s), Math.round(cy), (2 * half + 2) * s, s + 1);
        for (let a = -half; a < half; a += 1) { ctx.fillStyle = Math.floor((a / Math.max(1, half)) * 3.5 + 10) % 2 ? CREAM : "#e8735a"; if (i < n - 1) ctx.fillRect(Math.round(hx + a * s), Math.round(cy), s + 1, s + 1); }
      }
      ctx.fillStyle = K;
      for (const a of [-1, -0.35, 0.35, 1]) for (let i = 0; i < 18; i++) ctx.fillRect(Math.round(hx + a * (60 * o - (60 * o - 40) * (i / 18)) * s), Math.round(roof - (18 - i) * s * (0.4 + 0.6 * o)), s, s + 1);
    }
  }
  house(box, d.look, 0, ms);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(box, Math.round(hx - (W / 2) * s), Math.round(hy - H * s), W * s, H * s);
  if (ms > DROP.land) { // dust to both sides
    const q = (ms - DROP.land) / (DROP.end - DROP.land);
    ctx.globalAlpha = 1 - q;
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) { const n = Math.round(7 - 4 * q + (i % 3)) * s; ctx.fillStyle = i % 2 ? "#e9dfd2" : "#cbbcae"; ctx.fillRect(Math.round(x + side * (60 + i * 5 + 30 * q) * s - n / 2), Math.round(y - n - ((i * 7) % 10) * q * s), n, n); }
    ctx.globalAlpha = 1;
  }
  return true;
}
