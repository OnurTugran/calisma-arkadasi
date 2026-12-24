// Claude moving about the screen: the app writes into the live options
//   mode: "walk" (each foot planted, then swung forward, a bob, eyes the way he goes), "fall" (arms up, round eyes, wind lines over him),
//         "held" (picked up: feet off the ground, legs dangling, whoosh lines under him; spun eyes while shaken),
//         "land" (a squash as his feet hit the floor),
//         "fly" (back by air: a plane of his size, in a leather cap and goggles, or on a seagull (bird: true), in his own outfit),
//         "chute" (off it: hanging under a coral-and-cream parachute, swaying, legs dangling)
//   dir: -1 left, 1 right;  shaken: true while he is being shaken
import { drawClawd, groundShadow, COL } from "./_body.js";
import { hex } from "../../core/index.js";
import { ride } from "../../../props.js";

export const meta = {
  name: "Clawd walk",
  desc: "The Claude mascot walking, falling, held up off his feet and landing: the poses the desktop pet moves with.",
  tags: ["clawd", "character", "walk", "loop"],
  size: [56, 56],
  origin: [28, 50],
  duration: 8, // whole steps at every size
  loop: true,
  fps: 30,
  bg: "dark",
  options: { mode: "walk", dir: 1, shaken: false, bird: false, outfit: null, stage: 1 },
};

const PL = { k: hex("#2a1e1a"), c: hex("#f6f0e6"), r: hex("#e8735a"), rd: hex("#b9503c"),
  cap: hex("#5a3a22"), capL: hex("#7a5232"), lens: hex("#dcd8d0"), w: hex("#ffffff") };
// how high he sits per stage, so his eyes clear the body's top edge by 2 px (_body.js: legs + body 12, 16, 19 high)
export const SEAT = [9, 7, 6];
function aviator(p, B, dir) { // a dark leather hood whose flap hangs down his back, big pale goggles up on the brow
  const back = dir > 0 ? B.x0 - 2 : B.x0 + B.W; // the flap, behind him
  p.rect(B.x0 - 1, B.top - 2, B.W + 2, 3, PL.cap); p.rect(B.x0 + 1, B.top - 2, B.W - 2, 1, PL.capL);
  p.rect(back, B.top - 1, 2, 4, PL.cap); p.rect(dir > 0 ? back : back + 1, B.top + 3, 1, 4, PL.cap);
  const gx = B.x0 + (B.W >> 1) - 5 + dir; // two 4x3 lenses with a dark bridge between, a glint on each
  for (const x of [gx, gx + 6]) { p.rect(x - 1, B.top - 5, 6, 5, PL.cap); p.rect(x, B.top - 4, 4, 3, PL.lens); p.px(x, B.top - 4, PL.w); }
  p.rect(gx + 4, B.top - 3, 2, 1, PL.k);
}

// the parachute: a 25-px dome in coral and cream panels with a dark rim, 6 px of lines down to his raised nubs.
// Its middle sways one px less than he does, so the lines lean as he swings.
const DOME = [[7, 11], [4, 17], [2, 21], [1, 23], [0, 25]]; // per row from the top: where it starts, how wide
// g: how much wider each side is over the big one
function canopy(p, B, sway = 0, hatted = false) {
  const g = B.big ? 3 : 0, cx = B.x0 + (B.W >> 1) - (sway > 0 ? 0 : sway < 0 ? -1 : 0), left = cx - 12 - g, top = B.top - 6 - DOME.length - 2;
  DOME.forEach(([x0, w], r) => {
    p.rect(left + x0 - 1, top + r, w + 2 * g + 2, 1, PL.k); // the rim around each row
    for (let i = 0; i < w + 2 * g; i++) p.px(left + x0 + i, top + r, Math.floor((x0 + i) / 5) % 2 ? PL.c : PL.r);
  });
  p.rect(left + 6, top - 1, 13 + 2 * g, 1, PL.k); // the crown
  for (let i = 1; i < 25 + 2 * g; i += 2) p.px(left + i, top + DOME.length, PL.k); // the scalloped hem
  const hem = top + DOME.length + 1, hands = [B.x0 - 2, B.x0 + B.W + 1]; // lines from the hem's ends and middle to his nubs
  const lines = [[left + 1, hands[0]], [left + 9, hands[0]], [left + 15 + 2 * g, hands[1]], [left + 23 + 2 * g, hands[1]]];
  for (const [fx, tx] of hatted ? [lines[0], lines[3]] : lines) { // only the outer lines when he wears something: the inner ones cross it
    const n = B.ey - 1 - hem; // down to where the raised nubs are
    for (let k = 0; k < n; k++) p.px(Math.round(fx + ((tx - fx) * k) / n), hem + k, PL.k);
  }
}

const PACE = 15, STRIDE = [3, 3, 4]; // art px a second the window carries him (app.js: 45 px/s, 3 px each); how far a planted foot slides back
function pose(t, o) {
  const dir = o.dir ?? 1;
  if (o.mode === "fall") return { eyes: "o", armL: 2, armR: 2, look: dir };
  if (o.mode === "land") return { sq: 2, eyes: "closed", armL: 1, armR: 1 };
  if (o.mode === "chute") { // hands up on the lines, legs swinging slowly, pleased with the view
    const swing = Math.floor(t * 2) % 2;
    return { y: -1, eyes: "happy", armL: 2, armR: 2, legs: swing ? [0, 1, 0, 1] : [1, 0, 1, 0], dx: Math.round(Math.sin(t * 1.6)) };
  }
  if (o.mode === "held") {
    const swing = Math.floor(t * (o.shaken ? 12 : 3)) % 2; // legs swinging slowly, fast when shaken
    return { y: -1, eyes: o.shaken ? "x" : "o", armL: 2, armR: 2, legs: swing ? [0, 1, 0, 1] : [1, 0, 1, 0], dx: o.shaken ? (swing ? 1 : -1) : 0 };
  }
  // walk: a trot. A foot stays put on the floor for half a cycle, so in his space it slides back at the window's pace, then swings
  // forward. The near hind and the far front foot go together; the body is up as the feet pass each other, the arms swing.
  const st = Math.max(0, Math.min(2, o.stage | 0)), len = STRIDE[st], c = (t * PACE) / (2 * len), sw = Math.sin(c * 2 * Math.PI);
  const feet = [0, 1, 2, 3].map((i) => {
    const k = dir > 0 ? i : 3 - i, p = (c + (k === 0 || k === 3 ? 0 : 0.5)) % 1, q = p * 2 - 1; // k: 0 the hindmost, 3 the foremost
    const x = p < 0.5 ? len / 2 - 2 * len * p : -len / 2 + len * q;
    return { dx: Math.round(dir * x), up: p < 0.5 ? 0 : Math.round((st ? 2 : 1) * Math.sin(q * Math.PI)), far: k % 2 };
  });
  return { y: (c * 2) % 1 > 0.25 && (c * 2) % 1 < 0.75 ? -1 : 0, feet, armL: Math.round(sw), armR: -Math.round(sw), look: dir };
}

export function draw(p, t, o = {}) {
  if (o.mode === "fly") { // sunk into his seat: only his top shows over it
    const dir = o.dir ?? 1, b = Math.round(Math.sin(t * 4)), st = Math.max(0, Math.min(2, o.stage | 0)), kind = o.bird ? "bird" : st;
    const R = (x, y, w, h, c) => { const col = hex(c.toString(16).padStart(6, "0")); p.rect(dir > 0 ? x : -x - w, y + b, w, h, col); };
    ride(R, kind, t, false);
    const B = drawClawd(p, { y: -SEAT[st] + b, dx: -dir * 3, eyes: o.bird ? "happy" : "open", look: dir, outfit: o.bird ? o.outfit : null, stage: st });
    if (!o.bird) aviator(p, B, dir);
    return ride(R, kind, t, true);
  }
  const P = pose(t, o), off = o.mode === "held" || o.mode === "fall" || o.mode === "chute";
  if (!off) groundShadow(p, P.y || 0);
  const B = drawClawd(p, { ...P, outfit: o.outfit, stage: o.stage });
  if (o.mode === "held") { // whoosh lines under his feet: he is off the ground
    const k = 0.5 + 0.5 * Math.sin(t * 12), y = B.bot + 4;
    for (const [x, w] of [[B.x0 + 1, 4], [B.x0 + B.W - 5, 4], [B.x0 + (B.W >> 1) - 2, 3]]) for (let i = 0; i < w; i++) p.blend(x + i, y + (x === B.x0 + 1 ? 0 : 2), COL.dust, 0.35 + 0.4 * k);
  }
  if (o.mode === "chute") canopy(p, B, P.dx, !!o.outfit);
  if (o.mode === "fall") { // wind streaks over his head
    const s = Math.floor(t * 20) % 3;
    for (const x of [B.x0 + 2, B.x0 + (B.W >> 1), B.x0 + B.W - 3]) for (let i = 0; i < 3; i++) p.blend(x, B.top - 5 - i - ((x + s) % 3), COL.dust, 0.5);
  }
}
