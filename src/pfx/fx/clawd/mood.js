// Claude's moods: one loop per mood, picked with the option `mood`. Each is the shared body plus its own little effects.
import { sparkle, hex } from "../../core/index.js";
import { drawClawd, groundShadow, dust, COL } from "./_body.js";

export const meta = {
  name: "Clawd mood",
  desc: "The Claude mascot's moods for a study pet: happy, laughing, in love, starstruck, surprised, sad, crying, worried, sleepy, dizzy, sulking, shy, cool, focused.",
  tags: ["clawd", "character", "emotion", "loop"],
  size: [56, 56],
  origin: [28, 50],
  duration: 12, // the reading loop's length; every other mood loops each 2 s inside it (MOOD_S)
  loop: true,
  fps: 12,
  bg: "dark",
  options: { mood: "normal", seed: 1 },
};

const HEART = [".#.#.", "#####", ".###.", "..#.."], HEART_S = ["#.#", "###", ".#."];
const DROP = [".b.", "bbb", "bwb", ".b."];
const spr = (p, rows, x, y, c, hi) =>
  rows.forEach((r, j) => [...r].forEach((ch, i) => ch !== "." && p.px(Math.round(x) + i, Math.round(y) + j, ch === "w" ? COL.white : ch === "b" ? c : c)));
const stepOf = (u, n) => Math.floor(u * n);

const MOODS = {
  normal: (u) => ({ pose: { eyes: u > 0.86 && u < 0.92 ? "closed" : "open", look: u > 0.3 && u < 0.55 ? 1 : 0 } }),
  happy: (u) => ({
    pose: { eyes: "happy", y: stepOf(u, 8) % 2 ? -1 : 0, armL: stepOf(u, 8) % 2 ? 2 : 0, armR: stepOf(u, 8) % 2 ? 0 : 2 },
    fx: (p, B, u) => { const k = 1 - Math.abs((u * 2) % 1 - 0.5) * 4; if (k > 0) sparkle(p, B.x0 + B.W + 3, B.top - 3, 1 + Math.round(k), COL.spark, COL.white, 0.4 * k); },
  }),
  laugh: (u) => ({
    pose: { eyes: "laugh", y: stepOf(u, 24) % 2 ? -1 : 0, sq: stepOf(u, 24) % 2 ? 0 : 1, armL: 1, armR: 1 },
    fx: (p, B, u) => { for (const [at, x] of [[0, -14], [0.5, 9]]) { const k = ((u - at + 1) % 1) / 0.45; if (k < 1) p.text("HA", x, B.top - 6 - Math.round(k * 6), COL.white, { font: "mini", outline: COL.ink }); } },
  }),
  love: (u, o) => ({
    pose: { eyes: "heart", dx: [0, 1, 0, -1][stepOf(u, 4)] },
    fx: (p, B, u) => {
      for (const [at, x] of [[0, -6], [0.33, 4], [0.66, -1]]) {
        const k = ((u - at + 1) % 1) / 0.6; if (k >= 1) continue;
        const y = B.top - (o?.outfit ? 9 : 3) - k * 14, xx = x + Math.round(Math.sin(k * 6) * 1.5);
        spr(p, k < 0.5 ? HEART : HEART_S, xx, y, COL.heart);
      }
    },
  }),
  starry: (u) => ({
    pose: { eyes: "star", y: u < 0.08 ? -2 : 0, armL: 2, armR: 2 },
    fx: (p, B, u) => { for (const [x, y, at] of [[-17, -22, 0.1], [16, -26, 0.4], [-9, -32, 0.7], [16, -13, 0.9]]) { const k = 1 - Math.min(Math.abs(u - at), 1 - Math.abs(u - at)) / 0.15; if (k > 0) sparkle(p, x, y, 1 + Math.round(k * 2), COL.spark, COL.white, 0.5 * k); } },
  }),
  surprised: (u) => ({
    pose: { eyes: "o", y: u < 0.12 ? -3 : 0, sq: u < 0.12 ? -1 : u < 0.18 ? 1 : 0, armL: u < 0.6 ? 2 : 0, armR: u < 0.6 ? 2 : 0 },
    fx: (p, B, u) => { if (u > 0.04 && u < 0.7) p.text("!", B.x0 + B.W + 1, B.top - 12 - (u < 0.1 ? 2 : 0), COL.spark, { font: "big", outline: COL.ink }); },
  }),
  sad: (u) => ({
    pose: { eyes: "sad", sq: 1, armL: -1, armR: -1 },
    fx: (p, B, u) => tear(p, B, (u * 2) % 1, (u * 2) % 2 < 1 ? 0 : 1),
  }),
  cry: (u) => ({
    pose: { eyes: "huff", sq: stepOf(u, 8) % 2 ? 1 : 0, armL: -1, armR: -1, y: stepOf(u, 8) % 2 ? 0 : -1 },
    fx: (p, B, u) => {
      for (const side of [0, 1]) for (let i = 0; i < 3; i++) tear(p, B, (u * 3 + i / 3 + side * 0.17) % 1, side, true);
      for (const s of [-1, 1]) p.blend(s * 9, 0, COL.tear, 0.5);
    },
  }),
  worry: (u) => ({
    pose: { eyes: "worry", dx: stepOf(u, 24) % 6 === 0 ? 1 : 0, look: [-1, 1][stepOf(u, 4) % 2] },
    fx: (p, B, u) => { const k = (u * 1.5) % 1; spr(p, DROP, B.x0 + B.W - 2, B.top - 2 + Math.round(k * 7), COL.tear); },
  }),
  sleepy: (u, o) => ({
    pose: { eyes: "closed", sq: u % 0.5 < 0.25 ? 0 : 1 },
    fx: (p, B, u) => { for (const [at, x] of o?.outfit ? [[0, 14], [0.33, 18], [0.66, 21]] : [[0, 9], [0.33, 13], [0.66, 17]]) { const k = ((u - at + 1) % 1); if (k < 0.9) p.text(k < 0.4 ? "z" : "Z", x + Math.round(Math.sin(k * 7)), B.top - 2 - Math.round(k * 16), COL.tearLight, { font: k < 0.4 ? "mini" : "big", outline: COL.ink }); } },
  }),
  dizzy: (u, o) => ({
    pose: { eyes: "x", dx: Math.round(Math.sin(u * Math.PI * 4)), armL: stepOf(u, 6) % 2 ? 1 : 0, armR: stepOf(u, 6) % 2 ? 0 : 1 },
    fx: (p, B, u) => { for (let i = 0; i < 3; i++) { const a = u * Math.PI * 4 + (i * Math.PI * 2) / 3, x = Math.cos(a) * 9, y = B.top - (o?.outfit ? 10 : 4) + Math.sin(a) * 2.5; sparkle(p, x, y, Math.sin(a) > 0 ? 2 : 1, COL.spark, COL.white, 0.3); } },
  }),
  sulk: (u) => ({
    pose: { eyes: "huff", look: -1, dx: -1, sq: 1, armL: -1, armR: 1 },
    fx: (p, B, u) => { const k = (u * 2) % 1; if (k < 0.5) { dust(p, B.x0 - 3 - k * 8, B.top + 7, k * 2, -1); dust(p, B.x0 - 3 - k * 8, B.top + 10, k * 2, -1); } },
  }),
  shy: (u) => ({
    pose: { eyes: "down", dx: stepOf(u, 4) % 2 ? 1 : 0, armL: 1, armR: 1, sq: 1 },
    fx: (p, B, u) => { if (u > 0.5 && u < 0.8) spr(p, HEART_S, B.x0 + B.W + 1, B.top - 4 - Math.round((u - 0.5) * 12), COL.heart); },
  }),
  cool: (u) => ({
    pose: { shades: true, y: stepOf(u, 4) % 2 ? 0 : -1 },
    fx: (p, B, u) => { const g = ((u * 1.5) % 1) * 20 - 3; for (let j = 0; j < 2; j++) p.px(B.x0 + 2 + Math.round(g) + j, B.ey + 1 - j, COL.white); },
  }),
  focus: (u, o, t) => { // reading glasses and a 12 s loop: the book open in front, eyes running along the lines, a page turned now and then,
    // then shut and held at the side for a rest and a glance up; with music on, a 1-px bounce on each kick and a note now and then
    const c = t % READ, turn = TURNS.find((a) => c >= a && c < a + 0.5), k = turn != null ? (c - turn) / 0.5 : 0, side = c >= 8.9 && c < 11.7;
    const reading = !side && c < 8.6, line = (c % 1.2) / 1.2, blink = c % 5 >= 2.4 && c % 5 < 2.55;
    // pupils: 1 px wide, 4 steps across the lens, left to right along a line, back to the start of the next; up with the page as it turns
    // the rest, book at his side: a stretch with content ^ ^ eyes, then a daydream looking up and away, a blink, back to it
    const r = c - 8.9, stretch = side && r < 0.9, dream = side && r >= 0.9 && r < 2.3;
    const k01 = dream ? 1 : turn != null ? 1 - k : line > 0.85 ? 0 : Math.min(1, line / 0.85);
    const eyes = stretch ? "happy" : blink || (side && r >= 2.3 && r < 2.45) ? "closed" : dream || turn != null ? "up" : reading ? "read" : "half";
    return {
      pose: { eyes: "none", armL: stretch ? 2 : 0, armR: turn != null ? 1 : 0, y: (o?.ages?.[0] ?? 9) < 0.12 ? -1 : 0 },
      fx: (p, B) => {
        specs(p, B);
        lensEyes(p, B, eyes, k01); // drawn over the glass, so they stay dark
        if (side) sideBook(p, B, (c - 8.9) / 2.8); else if (c >= 8.6) shutBook(p, B); else openBook(p, B, turn != null ? k : null);
        notes(p, B, o);
        desk(p, o, t);
      },
    };
  },
};

// round reading glasses: a dark red rim round each eye, a bridge, short arms to the sides
const SPECS = hex("#6b1e22");
function specs(p, B) {
  const pad = B.big ? 2 : 1, { ey, eh, ew, slots: ex } = B, R = (x, y, w, h) => p.rect(x, y, w, h, SPECS);
  const edges = ex.map((x) => [x - pad, x + ew - 1 + pad]);
  for (const [l, r] of edges) {
    for (let y = ey; y < ey + eh; y++) for (let x = l + 1; x < r; x++) p.blend(x, y, COL.white, 0.45); // pale glass, so the dark eye behind it reads
    R(l + 1, ey - 1, r - l - 1, 1); R(l + 1, ey + eh, r - l - 1, 1); R(l, ey, 1, eh); R(r, ey, 1, eh);
    R(l, ey - 1, 1, 1); R(r, ey - 1, 1, 1); // square top corners, a bolder rim
  }
  const gap = edges[1][0] - edges[0][1] - 1;
  if (gap > 0) R(edges[0][1] + 1, ey, gap, 1);
  if (edges[0][0] > B.x0) R(B.x0, ey, edges[0][0] - B.x0, 1);
  if (edges[1][1] < B.x0 + B.W - 1) R(edges[1][1] + 1, ey, B.x0 + B.W - 1 - edges[1][1], 1);
}
// a closed blue book held upright at the right side, the right nub gripping it; its cover lifts a little now and then
const BOOK = { cover: hex("#3a3f9a"), lit: hex("#5b63c9"), spine: hex("#262a6e") };
function sideBook(p, B, u) {
  const x = B.x0 + B.W - 2, y = B.top + B.arm[0] - (B.ew === 3 ? 2 : -1) - (u > 0.62 && u < 0.7 ? 1 : 0), h = B.H - B.arm[0] + (B.ew === 3 ? 3 : 1), w = 5;
  p.rect(x, y, w, h, BOOK.cover);
  p.rect(x, y, w, 1, BOOK.lit);
  p.rect(x + w - 1, y + 1, 1, h - 1, BOOK.spine);
  p.rect(x, y + 1, 1, h - 2, COL.page);
  const [row, , h1, w2, h2] = B.arm;
  p.rect(B.x0 + B.W, B.top + row + h1, w2, h2, COL.body); p.rect(B.x0 + B.W, B.top + row + h1 + h2 - 1, w2, 1, COL.shade); // the hand over the cover: holding it
}

// the eyes behind the glasses: "read" a pupil low in the lens at k 0..1 from its left side to its right (2 px wide, 1 on the
// small body), "up" the same pupil raised (watching the page turn, daydreaming), "happy" a ^, or "half" | "closed" as in _body.js
function lensEyes(p, B, kind, k) {
  const { ey, ew, big } = B, pad = big ? 2 : 1, pw = big ? 3 : ew - 1, low = big ? 2 : 1;
  for (const x of B.slots) {
    if (big && (kind === "happy" || kind === "half" || kind === "closed")) {
      if (kind === "happy") { p.rect(x, ey + 1, 3, 1, COL.eye); p.rect(x - 1, ey + 2, 5, 1, COL.eye); p.rect(x - 1, ey + 3, 2, 1, COL.eye); p.rect(x + 2, ey + 3, 2, 1, COL.eye); }
      else if (kind === "half") p.rect(x, ey + 2, 3, 3, COL.eye);
      else p.rect(x - 1, ey + 3, 5, 1, COL.eye);
    } else if (ew === 3 && kind === "happy") { p.px(x, ey + 2, COL.eye); p.px(x + 1, ey + 1, COL.eye); p.px(x + 2, ey + 2, COL.eye); }
    else if (kind === "happy") { p.px(x - 1, ey + 2, COL.eye); p.rect(x, ey + 1, 2, 1, COL.eye); p.px(x + 2, ey + 2, COL.eye); }
    else if (kind === "half") p.rect(x, ey + ew - 1, ew, 2, COL.eye);
    else if (kind === "closed") p.rect(x, ey + 2, ew, 1, COL.eye);
    else p.rect(x - pad + 1 + Math.round(k * (ew + 2 * pad - 2 - pw)), kind === "up" ? ey : ey + low, pw, big ? 3 : 2, COL.eye);
  }
}
// an open book held up in front, under the glasses: two cream pages of grey lines dipping to a dark spine, the nubs on its edges;
// turn: 0..1 a page standing up and flipping from the right to the left
const READ = 12, TURNS = [3.6, 7.4];
// the book's top row: under the glasses, both lenses whole; on the little one over their lower rim
const bookY = (B) => B.ey + B.eh + (B.ew === 3 ? 1 : 0);
function hand(p, B, x, y) { p.rect(x, y, 2, 2, COL.body); if (B.big) p.rect(x, y + 2, 2, 1, COL.shade); }
function openBook(p, B, turn) {
  const pw = B.big ? 8 : B.W >= 18 ? 6 : 4, w = 2 * pw + 3, ph = B.big ? 4 : 3, x = B.x0 + ((B.W - w) >> 1), y = bookY(B), sp = x + pw + 1;
  p.rect(x, y + 1, w, ph + 1, BOOK.cover); p.rect(x, y + ph + 1, w, 1, BOOK.spine);
  if (B.ew < 3) { p.rect(x - 1, y, 1, 2, BOOK.cover); p.rect(x + w, y, 1, 2, BOOK.cover); } // on the little one the top edge flares out: tilted up to his face
  for (const px of [x + 1, sp + 1]) {
    p.rect(px + (px === x + 1 ? 0 : 1), y, pw - 1, 1, COL.page); p.rect(px, y + 1, pw, ph - 1, COL.page); // the top row stops short of the spine: a V
    for (let r = 1; r < ph - 1; r++) p.rect(px + 1, y + r, pw - 2 - (r % 2), 1, COL.lines);
  }
  p.rect(sp, y + 1, 1, ph, BOOK.spine);
  if (turn != null) { const fx = sp + Math.round((1 - 2 * turn) * (pw - 1)), lift = Math.round(2 * Math.sin(Math.PI * turn)); p.rect(fx, y - lift, 1, ph, COL.white); }
  hand(p, B, x - 1, y + 1); hand(p, B, x + w - 1, y + 1); // the nubs holding it
}
function shutBook(p, B) { // shut, held up in front for a moment
  const ph = B.big ? 4 : 3, x = B.x0 + ((B.W - 7) >> 1), y = bookY(B);
  p.rect(x, y, 7, ph + 2, BOOK.cover); p.rect(x, y, 7, 1, BOOK.lit); p.rect(x + 6, y + 1, 1, ph + 1, COL.page);
  hand(p, B, x - 1, y + 1); hand(p, B, x + 6, y + 1);
}
// things on the desk round him, each only when it fits: a lamp at night (o.night), a mug of coffee in a long session (o.long),
// a speaker that thumps on the kicks while music plays (o.music); hard pixels, the lamp's light a checker, never a glow
const DESK = { // shapes after Nano Banana's sketches: an angled desk lamp, a mug, a wooden speaker
  lamp: { rows: ["..kk....", ".kkkk...", "..kkkk..", "...kky..", "..k.....", "..k.....", "..k.....", ".k......", ".k......", "kkkk...."], pal: { k: "#6b6278", y: "#fff1b8" } },
  mug: { rows: ["mccm.", "mmmmh", "Smmmh", "Smmm.", ".SS.."], pal: { m: "#f6efe2", S: "#cfc4b4", c: "#5a3a24", h: "#cfc4b4" } },
  speaker: [{ rows: ["wwwww", "wfffw", "wfyfw", "wfffw", "wfrfw", "wrfrw", "wfrfw", "wwwww"] }, { rows: ["wwwww", "wfffw", "wfyfw", "wfrfw", "wrfrw", "rfffr", "wrfrw", "wwwww"] }],
};
const SPK = { w: "#6b4530", f: "#2a2430", r: "#9a96a8", y: "#ffe7a3" }, CONE = hex("#9c7430"), CONE_HI = hex("#c99a3a"), WISP = hex("#b9aeb8"), TICK = hex("#6fb0a8");
function desk(p, o, t) {
  if (o?.night) { // the lamp on his left, its light a flat amber wedge down to the desk at his feet
    // a checker, so it reads as light and not a slab, reaching his left foot
    for (let y = -6; y <= 0; y++) { const l = -24 + Math.floor((y + 6) / 3), r = -22 + Math.round((y + 6) * 2); for (let x = l; x <= r; x++) if (x === r || (x + y) % 2 === 0) p.px(x, y, x === r ? CONE_HI : CONE); }
    p.sprite(DESK.lamp.rows, DESK.lamp.pal, -28, -10);
  }
  if (o?.long) {
    p.sprite(DESK.mug.rows, DESK.mug.pal, 15, -5);
    for (const off of [0, 0.5]) { // two wisps half a cycle apart, so there is always one: a 3-px squiggle rising and gone
      const k = (t * 0.8 + off) % 1, rise = Math.floor(k * 4);
      if (k < 0.8) for (let j = 0; j < 3; j++) p.px(16 + ((j + rise) % 2), -7 - j - rise, WISP);
    }
  }
  if (o?.music) { // thumping on the kicks, a tick each side as it does
    const hit = (o.ages?.[0] ?? 9) < 0.12;
    p.sprite(DESK.speaker[hit ? 1 : 0].rows, SPK, 22, -8);
    if (hit) for (const x of [21, 27]) { p.px(x, -6, TICK); p.px(x, -4, TICK); }
  }
}
// a small note off the head on every 4th kick, drifting up and fading
function notes(p, B, o) {
  (o?.ages || []).forEach((a, i) => {
    if (a > 1 || ((o.beatNo ?? 0) - i) % 4) return;
    const x = B.x0 + B.W + 1, y = Math.round(B.top - 2 - a * 8), k = 0.9 * (1 - a);
    for (const [dx, dy] of [[1, 0], [2, 0], [1, 1], [1, 2], [0, 2], [0, 3]]) p.blend(x + dx, y + dy, COL.spark, k);
  });
}

// a tear rolling down from an eye, then falling off the chin
function tear(p, B, k, side, stream = false) {
  const x = B.slots[side] + (B.ew === 3 ? 1 : 0), y0 = B.ey + B.eh, y1 = B.bot;
  if (k < 0.6) { const y = y0 + (k / 0.6) * (y1 - y0); p.px(x, y, COL.tear); if (!stream) p.px(x, y - 1, COL.tearLight); if (B.big) p.px(x + 1, y, COL.tear); }
  else { const f = (k - 0.6) / 0.4, y = y1 + f * f * (0 - y1); p.px(x, y, COL.tear); }
}
export function draw(p, t, o) {
  const u = (t % MOOD_S) / MOOD_S, M = (MOODS[o.mood] || MOODS.normal)(u, o, t);
  groundShadow(p, M.pose.y || 0);
  const B = drawClawd(p, { outfit: o.outfit, stage: o.stage, ...M.pose });
  if (M.fx) M.fx(p, B, u);
}

const MOOD_S = 2;
export const MOOD_IDS = Object.keys(MOODS);
