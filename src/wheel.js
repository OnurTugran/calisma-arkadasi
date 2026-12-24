// The level wheel (Odam) and its prizes' pictures: 11x11 px sprites, also used for the weapon in his hand in a raid (ascii.js).
export const ICONS = {
  gold: [["...ooooo...", "..oyyyyyo..", ".oyyyyyyyo.", "oyyyddddyyo", "oyydyyyyyyo", "oyyydddyyyo", "oyyyyyydyyo", "oyyddddyyyo", ".oyyyyyyyo.", "..oyyyyyo..", "...ooooo..."], { o: "#8a5a14", y: "#ffd447", d: "#c9921f" }],
  wizard: [["......oo...", ".....opo...", "....oppo...", "....oypo...", "...opppo...", "...oppppo..", "..oppyppo..", "..oyyyyyo..", ".oppppppppo", "oppppppppoo", ".ooooooooo."], { o: "#1c1440", p: "#7a5be6", y: "#ffd447" }],
  chef: [["...oo.oo...", ".oowwowwoo.", "owwwwwwwwwo", "owwwwwwwwwo", "owwwwwwwwwo", ".oowwwwwoo.", "..owwwwwo..", "..ossssso..", "..owwwwwo..", "..ooooooo..", "..........."], { o: "#4a4658", w: "#ffffff", s: "#b9c2dc" }],
  cowboy: [["...........", "...oo.oo...", "..obbobbo..", "..obbbbbo..", "..obbbbbo..", "o.orrrrro.o", "bobbbbbbbob", "obbbbbbbbbo", ".obbbbbbbo.", "..ooooooo..", "..........."], { o: "#3b2113", b: "#c27a45", r: "#e2453c" }],
  sword: [[".........oo", "........obo", ".......obo.", "......obo..", ".....obo...", "oo..obo....", "orooboo....", ".orrro.....", "..orro.....", ".obo.oo....", "ooo........"], { o: "#3b2113", b: "#e5b277", r: "#d9503f" }],
  water: [["...........", ".........oo", "ooooooooobb", "obbbbbbbbbb", "obyybbbbboo", "ooobbboooo.", "..obbo.....", ".obbbo.....", ".obbo......", ".oooo......", "..........."], { o: "#173a5c", b: "#4fb6ff", y: "#ffd447" }],
  hammer: [[".oooooooo..", "ommmmmmmmo.", "omlmmmmmmo.", "ommmmmmmmo.", ".oooowwooo.", "....owo....", "....owo....", "....owo....", "....owo....", "....owo....", "....ooo...."], { o: "#2a2e36", m: "#9aa4b0", l: "#eef2f7", w: "#b0713f" }],
  "Gitar": [["........ooo", "........obo", ".......obo.", "......obo..", ".....obo...", "..oooco....", ".occcco....", "occkkcco...", "occkkcco...", ".occcco....", "..oooo....."], { o: "#462f3f", b: "#8f5142", c: "#f09a4a", k: "#462f3f" }],
  "Disko topu": [[".....o.....", ".....o.....", "...ooooo...", "..olslslo..", ".olslslslo.", ".oslslslso.", ".olslslslo.", ".oslslslso.", "..oslslso..", "...ooooo...", "..........."], { o: "#38405c", l: "#ffffff", s: "#93a5d6" }],
  "Çiçek": [["....pp.....", "..ppyypp...", "..ppyypp...", "....pp.....", "....g......", ".gg.g.gg...", "..gggg.....", "..oooooo...", "..orrrro...", "...orro....", "...oooo...."], { p: "#ff8fc0", y: "#ffd447", g: "#3f9a6c", o: "#6e3320", r: "#de7545" }],
  "Kahve": [["...s...s...", "..s...s....", "...s...s...", "...........", ".oooooooo..", ".obbbbbboo.", ".owwwwwwo.o", ".owwwwwwo.o", ".owwwwwwoo.", "..owwwwo...", "..oooooo..."], { s: "#ffffff", o: "#462f3f", w: "#ffe3a1", b: "#7a4a2a" }],
  "Kitaplık": [["ooooooooooo", "owwwwwwwwwo", "owgyrbgyrwo", "owgyrbgyrwo", "owwwwwwwwwo", "owrbgyrbgwo", "owrbgyrbgwo", "owwwwwwwwwo", "owyrbgyrbwo", "owwwwwwwwwo", "ooooooooooo"], { o: "#3a2430", w: "#9a5a48", g: "#62bd83", y: "#ffe3a1", r: "#ec7565", b: "#5fa8d3" }],
  "Bilgisayar": [["ooooooooooo", "obbbbbbbbbo", "obwwbbbbbbo", "obbbbwwbbbo", "obwwwbbbbbo", "obbbbbbbbbo", "ooooooooooo", "....ooo....", "...ooooo...", "...........", "..........."], { o: "#38304a", b: "#62c2bd", w: "#ffffff" }],
  "Akvaryum": [["ooooooooooo", "obbbbbbbbbo", "obbbbbbbgbo", "obffbfbbgbo", "obffffbggbo", "obffbfbbgbo", "obbbbbbbgbo", "ossssssssso", "ooooooooooo", "...........", "..........."], { o: "#462f3f", b: "#4199b6", f: "#ffa44d", g: "#62bd83", s: "#e8cf9a" }],
  "Pencere": [["ooooooooooo", "obbbbobbyyo", "obbbbobbyyo", "obbbbobbbbo", "ooooooooooo", "obbbbobbbbo", "obbwbobwwbo", "owwwwowwwwo", "ooooooooooo", ".wwwwwwwww.", "..........."], { o: "#8f5142", b: "#80cbe3", y: "#ffe3a1", w: "#ffffff" }],
  "Kedi": [["o.....o....", "ooo.ooo..o.", "occccco..oo", "ckccckc...o", "ccccccc...o", "ccpccccccoo", ".cccccccco.", "..ccccccco.", "..ccccccco.", "..cc..ccc..", "..........."], { o: "#d9893a", c: "#f7ad56", k: "#3a2430", p: "#e8735a" }],
};
/** the sprite with its top left at x, y, s px a pixel */
export function icon(c, id, x, y, s = 1) {
  const [rows, pal] = ICONS[id];
  rows.forEach((row, j) => { for (let i = 0; i < 11; i++) if (pal[row[i]]) { c.fillStyle = pal[row[i]]; c.fillRect(x + i * s, y + j * s, s, s); } });
}
const COLORS = ["#d9604c", "#f2b04a", "#4c9f78", "#4a86c5"], N = 112, R = 52;
/** slots: study.js wheel(); turn: how far it has turned, in slots (the pointer on top is on slot turn mod 8); win: that slot lit up */
export function drawWheel(canvas, slots, turn, win = false) {
  const c = canvas.getContext("2d"), m = N / 2, img = c.createImageData(N, N), at = ((turn % 8) + 8) % 8;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x + 0.5 - m, dy = y + 0.5 - m - 2, d = Math.hypot(dx, dy); if (d > R) continue;
    const a = (((Math.atan2(dx, -dy) / (Math.PI / 4) + at + 0.5) % 8) + 8) % 8, k = Math.floor(a), edge = Math.min(a - k, k + 1 - a) * d * 0.785;
    let col = d > R - 1.5 || d < 7 ? [58, 36, 48] : d > R - 5 ? [255, 227, 161] : edge < 0.6 ? [58, 36, 48] : rgb(COLORS[k % 4]);
    if (win && k !== Math.floor((at + 0.5) % 8) && d < R - 5 && d >= 7) col = col.map((v) => v * 0.45);
    img.data.set([...col, 255], 4 * (y * N + x));
  }
  c.putImageData(img, 0, 0);
  slots.forEach((p, k) => { const a = (k - at) * (Math.PI / 4); icon(c, p.kind === "gold" ? "gold" : p.id, Math.round(m + Math.sin(a) * 33 - 5.5), Math.round(m + 2 - Math.cos(a) * 33 - 5.5)); });
  c.fillStyle = "#ffd447"; c.fillRect(m - 4, m - 2, 8, 8); c.fillRect(m - 3, m - 3, 6, 10);
  for (let i = 0; i < 8; i++) { c.fillStyle = "#3a2430"; c.fillRect(m - 8 + i, i, 16 - 2 * i, 2); if (i < 6) { c.fillStyle = "#ffffff"; c.fillRect(m - 6 + i, i + 1, 12 - 2 * i, 1); } } // the pointer
}
