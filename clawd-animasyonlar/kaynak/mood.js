// Claude's moods: one loop per mood, picked with the option `mood`. Each is the shared body plus its own little effects.
import { sparkle } from "../../core/index.js";
import { drawClawd, groundShadow, dust, COL } from "./_body.js";

export const meta = {
  name: "Clawd mood",
  desc: "The Claude mascot's moods for a study pet: happy, laughing, in love, starstruck, surprised, sad, crying, worried, sleepy, dizzy, sulking, shy, cool, focused.",
  tags: ["clawd", "character", "emotion", "loop"],
  size: [56, 56],
  origin: [28, 50],
  duration: 2,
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
  love: (u) => ({
    pose: { eyes: "heart", blush: 0.85, dx: [0, 1, 0, -1][stepOf(u, 4)] },
    fx: (p, B, u) => {
      for (const [at, x] of [[0, -6], [0.33, 4], [0.66, -1]]) {
        const k = ((u - at + 1) % 1) / 0.6; if (k >= 1) continue;
        const y = B.top - 3 - k * 14, xx = x + Math.round(Math.sin(k * 6) * 1.5);
        spr(p, k < 0.5 ? HEART : HEART_S, xx, y, COL.heart);
      }
    },
  }),
  starry: (u) => ({
    pose: { eyes: "star", y: u < 0.08 ? -2 : 0, armL: 2, armR: 2 },
    fx: (p, B, u) => { for (const [x, y, at] of [[-15, -20, 0.1], [14, -24, 0.4], [-9, -30, 0.7], [10, -14, 0.9]]) { const k = 1 - Math.min(Math.abs(u - at), 1 - Math.abs(u - at)) / 0.15; if (k > 0) sparkle(p, x, y, 1 + Math.round(k * 2), COL.spark, COL.white, 0.5 * k); } },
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
  sleepy: (u) => ({
    pose: { eyes: "closed", sq: u % 0.5 < 0.25 ? 0 : 1 },
    fx: (p, B, u) => { for (const [at, x] of [[0, 9], [0.33, 13], [0.66, 17]]) { const k = ((u - at + 1) % 1); if (k < 0.9) p.text(k < 0.4 ? "z" : "Z", x + Math.round(Math.sin(k * 7)), B.top - 2 - Math.round(k * 16), COL.tearLight, { font: k < 0.4 ? "mini" : "big", outline: COL.ink }); } },
  }),
  dizzy: (u) => ({
    pose: { eyes: "x", dx: Math.round(Math.sin(u * Math.PI * 4)), armL: stepOf(u, 6) % 2 ? 1 : 0, armR: stepOf(u, 6) % 2 ? 0 : 1 },
    fx: (p, B, u) => { for (let i = 0; i < 3; i++) { const a = u * Math.PI * 4 + (i * Math.PI * 2) / 3, x = Math.cos(a) * 9, y = B.top - 4 + Math.sin(a) * 2.5; sparkle(p, x, y, Math.sin(a) > 0 ? 2 : 1, COL.spark, COL.white, 0.3); } },
  }),
  sulk: (u) => ({
    pose: { eyes: "huff", look: -1, dx: -1, sq: 1, armL: -1, armR: 1, blush: 0.9 },
    fx: (p, B, u) => { const k = (u * 2) % 1; if (k < 0.5) { dust(p, B.x0 - 3 - k * 8, B.top + 7, k * 2, -1); dust(p, B.x0 - 3 - k * 8, B.top + 10, k * 2, -1); } },
  }),
  shy: (u) => ({
    pose: { eyes: "down", blush: 1, dx: stepOf(u, 4) % 2 ? 1 : 0, armL: 1, armR: 1, sq: 1 },
    fx: (p, B, u) => { if (u > 0.5 && u < 0.8) spr(p, HEART_S, B.x0 + B.W + 1, B.top - 4 - Math.round((u - 0.5) * 12), COL.heart); },
  }),
  cool: (u) => ({
    pose: { shades: true, y: stepOf(u, 4) % 2 ? 0 : -1 },
    fx: (p, B, u) => { const g = ((u * 1.5) % 1) * 20 - 3; for (let j = 0; j < 2; j++) p.px(B.x0 + 2 + Math.round(g) + j, B.top + 5 - j, COL.white); },
  }),
  focus: (u) => ({
    pose: { eyes: "half", sq: 0 },
    fx: (p, B, u) => book(p, B, u),
  }),
};

// a tear rolling down from an eye, then falling off the chin
function tear(p, B, k, side, stream = false) {
  const x = side ? B.x0 + B.W - 6 : B.x0 + 4, y0 = B.top + 7, y1 = B.bot;
  if (k < 0.6) { const y = y0 + (k / 0.6) * (y1 - y0); p.px(x, y, COL.tear); if (!stream) p.px(x, y - 1, COL.tearLight); }
  else { const f = (k - 0.6) / 0.4, y = y1 + f * f * (0 - y1); p.px(x, y, COL.tear); }
}
// an open book held in front, a page turning now and then
function book(p, B, u) {
  const x = -7, y = B.bot - 7;
  p.rect(x, y, 14, 6, COL.cover);
  p.rect(x + 1, y, 6, 5, COL.page); p.rect(x + 7, y, 6, 5, COL.page);
  p.rect(x + 7, y, 1, 6, COL.cover);
  for (const yy of [1, 3]) { p.rect(x + 2, y + yy, 4, 1, COL.lines); p.rect(x + 9, y + yy, 3, 1, COL.lines); }
  const f = (u * 2) % 1;
  if (f < 0.3) { const px = x + 12 - Math.round((f / 0.3) * 10); p.rect(px, y - 1, 1, 5, COL.white); }
}

export function draw(p, t, o) {
  const u = (t % meta.duration) / meta.duration, M = (MOODS[o.mood] || MOODS.normal)(u);
  groundShadow(p, M.pose.y || 0);
  const B = drawClawd(p, { outfit: o.outfit, ...M.pose });
  if (M.fx) M.fx(p, B, u);
}

export const MOOD_IDS = Object.keys(MOODS);
