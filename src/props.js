// Things both characters use, drawn through R(x, y, w, h, 0xrrggbb) in the rider's space: x 0 his middle, y 0 the feet line, facing right.
// The caller mirrors it and moves it with him.
const K = 0x2a1e1a, CREAM = 0xf6f0e6, WHITE = 0xffffff;

/** a filled polygon with a 1 px outline */
function poly(R, pts, fill, edge = K) {
  const ys = pts.map((p) => p[1]);
  for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
    const xs = [];
    pts.forEach(([x0, y0], i) => { const [x1, y1] = pts[(i + 1) % pts.length]; if ((y0 <= y) !== (y1 <= y)) xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0)); });
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); R(a, y, b - a + 1, 1, fill); }
  }
  pts.forEach((p, i) => line(R, ...p, ...pts[(i + 1) % pts.length], edge));
}
function line(R, x0, y0, x1, y1, c) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) R(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1, c);
}

/** what he flies on. kind: 0 a paper plane, 1 a propeller plane, 2 a jet (his size), "bird" a seagull. Its back is at y -12, he sits
 *  sunk into it. front: false what goes behind him, true what covers him. accent: [colour, its dark] */
export function ride(R, kind, t, front, accent = [0xe8735a, 0xb9503c]) {
  if (kind === "bird") return gull(R, t, front);
  if (front) [paper, prop, jet][kind](R, t, ...accent);
}
function paper(R, t) { // a folded page of squared paper: far wing, keel, near wing
  poly(R, [[23, -9], [-20, -16], [-23, -11]], 0xcfd8e6, 0x6c7a92);
  poly(R, [[22, -7], [-14, -5], [-11, 3], [-5, 2]], 0xb9c6da, 0x6c7a92);
  poly(R, [[25, -8], [-23, -11], [-17, -2]], 0xfdfdf8);
  for (const [x0, x1, y] of [[-19, 6, -8], [-16, -3, -5]]) R(x0 + 1, y, x1 - x0, 1, 0x9cc4ea); // its ruled lines
  const s = Math.floor(t * 12) % 4;
  for (const [x, y] of [[-26, -13], [-24, -3]]) R(x - (s >> 1), y, 3, 1, 0xdfe9f5); // the air it leaves
}
// after the user's reference clip: a long cream body with a coral line under it, a raised cowl with two rivets in front of him,
// a tail fin, a tall propeller, a wing under the body with speed slashes behind
function prop(R, t, r, rd) {
  for (let i = 0; i < 5; i++) R(-22, -17 + i, 2 + i, 1, i < 3 ? CREAM : r); // tail fin
  R(-21, -15, 1, 1, K);
  R(-22, -12, 42, 7, K); R(-21, -11, 40, 4, CREAM); R(-21, -7, 40, 1, r); // body, its line
  R(6, -15, 12, 3, K); R(7, -14, 11, 3, CREAM); R(18, -14, 1, 2, K); // the cowl in front of him
  R(12, -13, 1, 1, K); R(14, -13, 1, 1, K); // rivets
  const spin = Math.floor(t * 20) % 2; R(20, -16 + spin, 2, 13 - 2 * spin, K); R(20, -15 + spin, 2 - spin, 11 - 2 * spin, r); // propeller
  R(-6, -6, 17, 4, K); R(-5, -5, 15, 2, CREAM); R(-2, -5, 2, 1, K); // the wing under the body
  const sh = Math.floor(t * 12) % 3; // speed slashes behind the wing, running back
  for (let s = 0; s < 3; s++) { const x = -9 - s * 4 - sh; R(x + 1, -5, 2, 1, r); R(x, -4, 2, 1, r); R(x - 1, -3, 2, 1, rd); }
}
function jet(R, t, r, rd) { // open-topped: a pointed nose, a windshield, a swept fin, an engine under the wing with its flame
  const f = Math.floor(t * 20) % 3;
  poly(R, [[-24, -20], [-18, -20], [-10, -11], [-22, -11]], r); R(-21, -17, 3, 1, CREAM); // fin
  poly(R, [[15, -12], [20, -12], [16, -17], [14, -17]], 0xbfe6f2); // windshield
  poly(R, [[-23, -12], [17, -12], [23, -9], [27, -6], [22, -3], [-18, -2], [-24, -6]], CREAM);
  R(-22, -6, 46, 2, r); R(-20, -4, 41, 1, 0xd9cfc0); R(23, -8, 2, 1, WHITE);
  for (const x of [-17, 12, 16]) { R(x, -9, 2, 2, K); R(x, -9, 1, 1, 0x8fd3e6); } // portholes, clear of him
  poly(R, [[-9, -5], [8, -5], [-3, 1], [-13, 1]], r); R(-6, -4, 11, 1, CREAM); // the wing
  R(-15, 0, 15, 5, K); R(-14, 1, 12, 3, 0x9aa3b2); R(-14, 1, 12, 1, 0xd5dbe4); R(-2, 1, 1, 3, rd); // engine
  R(-18 - f, 1, 3 + f, 3, 0xff8a2a); R(-17 - (f >> 1), 2, 2 + (f >> 1), 1, 0xfff1a8); R(-21 - f, 2, 3, 1, 0xffd447); // flame
}
function gull(R, t, front) { // a big Istanbul seagull: wings up behind him, level and down in front
  const G = 0x9fb3c8, GD = 0x7b91aa, TIP = 0x2a3340, ph = Math.floor(t * 9) % 4;
  if (!front) {
    if (ph) return;
    for (const [dx, c] of [[8, GD], [-3, G]]) { poly(R, [[-9 + dx, -10], [6 + dx, -10], [-3 + dx, -27], [-13 + dx, -36], [-17 + dx, -34]], c, TIP); poly(R, [[-13 + dx, -36], [-17 + dx, -34], [-15 + dx, -27], [-5 + dx, -29]], TIP, TIP); }
    return;
  }
  poly(R, [[-27, -11], [-17, -11], [-14, -6], [-26, -7]], G, TIP); // tail
  for (const x of [-13, -9]) { R(x, -1, 5, 2, 0xf29a2e); R(x - 1, 0, 2, 1, 0xc9731a); } // feet, tucked back
  poly(R, [[-20, -9], [-13, -12], [8, -12], [15, -15], [19, -8], [13, -2], [-5, 0], [-15, -4]], WHITE, TIP); // body
  R(-10, -2, 20, 1, 0xd3dfea); R(-13, -4, 28, 1, 0xe6eef5);
  poly(R, [[14, -19], [20, -19], [23, -16], [23, -13], [20, -10], [14, -11], [13, -15]], WHITE, TIP); // head
  R(14, -13, 5, 5, WHITE);
  R(19, -16, 2, 2, TIP); R(16, -13, 2, 1, 0xf7b6a8); // eye, cheek
  R(23, -15, 5, 3, TIP); R(23, -14, 4, 1, 0xffc23d); R(23, -15, 4, 1, 0xffc23d); R(26, -13, 1, 1, 0xe8483a); // beak
  if (ph === 2) { poly(R, [[-9, -9], [7, -9], [-3, 2], [-15, 5]], G, TIP); poly(R, [[-15, 5], [-3, 2], [-1, -1], [-13, 1]], TIP, TIP); }
  else if (ph) { poly(R, [[-9, -9], [7, -9], [-9, -4], [-23, -4]], G, TIP); poly(R, [[-23, -4], [-9, -4], [-5, -5], [-20, -6]], TIP, TIP); }
}

// ---------- the stands: a Fenerbahçe song ----------
export const SARI = 0xffd200, LACI = 0x1d3f95;
/** the smoke behind him, yellow on one side and navy on the other: rising puffs, drawn first; loops every 8 s */
export function smoke(R, t) {
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const u = (t * 0.375 + i / 7) % 1, r = Math.round(2 + 5 * u), x = Math.round(s * (20 + 3 * Math.sin(i * 2.3 + (t * Math.PI) / 4)) - (s > 0 ? 0 : 1)), y = Math.round(-4 - 40 * u);
    if (u > 0.92) continue;
    const hole = u > 0.6 ? 2 : 0; // thinning out: every other pixel
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r && !(hole && (a + b + 64) % 2)) R(x + a, y + b, 1, 1, s < 0 ? (b < -r / 3 ? 0xffe680 : SARI) : b < -r / 3 ? 0x3f66c4 : LACI);
  }
}
/** a burning flare standing in a fist at x, y (its foot) */
export function flare(R, x, y, t) {
  const f = Math.floor(t * 14) % 3;
  R(x, y - 5, 2, 6, 0xb3202c); R(x, y - 5, 1, 6, 0xe8343f);
  R(x - 1, y - 8, 4, 3, 0xff5a1f); R(x, y - 9 - (f > 0 ? 1 : 0), 2, 4, 0xffe27a); R(x, y - 7, 2, 1, WHITE);
  for (const [a, b] of [[-3, -8], [4, -9], [-2, -11], [3, -12], [1, -13]]) if ((a + b + f + 30) % 3 === 0) R(x + a, y + b, 1, 1, 0xffb13d);
}
/** the scarf stretched over his head between two fists, its middle sagging, both ends hanging */
export function banner(R, x0, x1, y) {
  for (let x = x0; x <= x1; x++) {
    const sag = Math.round(2 * Math.sin((Math.PI * (x - x0)) / (x1 - x0))), c = Math.floor((x - x0) / 4) % 2 ? LACI : SARI;
    R(x, y + sag - 1, 1, 6, 0x0c1f4a); R(x, y + sag, 1, 4, c); R(x, y + sag + 3, 1, 1, c === SARI ? 0xe0a800 : 0x15307a);
  }
  for (const x of [x0 - 3, x1 + 1]) { R(x - 1, y - 1, 5, 9, 0x0c1f4a); R(x, y, 3, 3, LACI); R(x, y + 3, 3, 3, SARI); R(x, y + 6, 1, 2, SARI); R(x + 2, y + 6, 1, 2, SARI); }
}
