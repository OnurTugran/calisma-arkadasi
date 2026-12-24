// The Claude mascot, drawn from pose parameters so every animation shares one body.
// Local space: feet on y = 0, centred on x = 0. Pixel art at 1x; scale up with nearest-neighbour.
import { hex, mix } from "../../core/index.js";
import { OUTFITS, SHADES } from "./_outfits.js";

export const COL = {
  body: hex("#ff855e"), shade: hex("#d2603e"), deep: hex("#a8472c"), eye: hex("#1a1210"),
  angry: hex("#ff4a3a"), angryShade: hex("#c42c22"),
  hat: hex("#74635b"), hatLit: hex("#8f7d73"), hatSeam: hex("#5a4c45"), ink: hex("#1a1210"),
  glass: hex("#d8e4ea"), glint: hex("#ffffff"), handle: hex("#7a4f30"), rim: hex("#a9a19b"), rimDark: hex("#5f5753"),
  dust: hex("#f4e8e0"), heart: hex("#ff4f8b"), tear: hex("#8fd3ff"), tearLight: hex("#d6f0ff"), grey: hex("#9a96a8"), cover: hex("#6b3f2a"), page: hex("#f6efe2"), lines: hex("#b9ad9c"), spark: hex("#ffe7a3"), white: hex("#ffffff"), brow: hex("#2a0d0d"),
};

const HAT = [
  "......kk.....kk.......",
  ".......k.....k........",
  "......kkkkkkkkkk......",
  ".....khlllsllhhhk.....",
  "....khllhhshhhhhhk....",
  "...khlhhhhshhhhhhhk...",
  "...khhhhhhshhhhhhhk...",
  "..khhhhhhhshhhhhhhhk..",
  "..khhhhhhhshhhhhhhhk..",
  ".kkkkkkkkkkkkkkkkkkkk.",
  "khhhhhhhhhhhhhhhhhhhhk",
  ".kkkkkkkkkkkkkkkkkkkk.",
];

/**
 * pose: { y: lift (negative = up), sq: squash (+ wider/shorter, - taller/narrower), dx: sideways nudge,
 *         eyes: "open"|"happy"|"half"|"angry"|"closed"|"wink", look: -1..1 eye shift, tint: 0..1 toward red,
 *         legs: [l0,l1,l2,l3] lift per leg in px, hat: null | { y }, glass: null | { x, y, big } (lens centre, body space),
 *         armL, armR: nub raise in px, stage: 0..2 evolution size }
 */
export function drawClawd(p, pose = {}) {
  const { y = 0, sq = 0, dx = 0, eyes = "open", look = 0, tint = 0, legs = [0, 0, 0, 0], hat = null, glass = null, armL = 0, armR = 0, outfit = null, shades = false, stage = 1 } = pose;
  const O = tint ? mix(COL.body, COL.angry, tint) : COL.body, S = tint ? mix(COL.shade, COL.angryShade, tint) : COL.shade;
  // evolution stage: 0 Yavru (small), 1 Claude (the reference), 2 Usta (bigger)
  const st = Math.max(0, Math.min(2, stage | 0));
  const big = st === 2, W = [14, 18, 22][st] + 2 * sq, H = [10, 13, 17][st] - sq, legH = Math.max(1, [2, 3, 4][st] - Math.max(0, sq)), lift = Math.round(y);
  const x0 = Math.round(-W / 2 + dx), top = -legH - H + lift, bot = -legH + lift; // body rows top..bot-1
  const R = (x, yy, w, h, c) => p.rect(x, yy, w, h, c);
  // legs: four posts, the left column in shade; 2 px wide, 3 on the big one, who also gets a shadow under the body and dark soles
  // spread by body width so the middle pair never touches (a narrow body drops the outer margin)
  const D = tint ? mix(COL.deep, COL.angryShade, tint) : COL.deep, m = Math.round(W * 0.3), lw = big ? 3 : 2;
  const lx = big ? [1, 6, W - 9, W - 4] : W >= 14 ? [1, m, W - m - 2, W - 3] : [0, 3, W - 6, W - 3];
  lx.forEach((o, i) => {
    const L = legH - (legs[i] || 0);
    if (L <= 0) return;
    R(x0 + o, bot, lw, L, O);
    R(x0 + o, bot, 1, L, S);
    if (big) { R(x0 + o, bot, lw, 1, D); R(x0 + o, bot + L - 1, 1, 1, D); }
    else R(x0 + o, bot + L - 1, lw, 1, D);
  });
  // body block, lit from the upper right: softened corners, a lit top and right edge, a shaded left side and belly (2 px on the big one)
  const Lt = mix(O, COL.white, 0.28), sw = big ? 2 : 1;
  R(x0 + 1, top, W - 2, 1, Lt); R(x0, top + 1, W, H - 2, O); R(x0 + 1, bot - 1, W - 2, 1, S);
  R(x0 + W - 1, top + 1, 1, H - 3 - (big ? 1 : 0), Lt);
  R(x0, top + 1, sw, H - 2, S); R(x0 + sw, bot - 2, W - sw, 1, big ? S : mix(O, S, 0.55)); R(x0 + 1, bot - 1, sw, 1, D);
  // side nubs: a two-step block on each side, the arms
  const B = { x0, top, W, H, bot, big };
  nub(p, B, -1, armL, O, S); nub(p, B, 1, armR, O, S);
  // eyes: 2 x 3 blocks of ink, 3 x 5 with a glint on the big one
  // the 4-px-wide shapes (^ ^, x, hearts, stars) need 5 px between the eyes or they touch and read as one eye:
  // on a narrow body (the small stage, squeezed thinner in a hop) move them apart, still inside the body
  const wide = ["happy", "laugh", "x", "heart", "star", "o"].includes(eyes);
  const e0 = big ? 5 : W >= 14 ? 4 : 3, e1 = big ? W - 8 : wide ? Math.min(W - 4, Math.max(W - 6, e0 + 5)) : W - 6;
  const ex = [x0 + e0 + Math.round(look), x0 + e1 + Math.round(look)], ey = top + (big ? 5 : 4);
  Object.assign(B, { ex, ey, ew: big ? 3 : 2, eh: big ? 5 : 3 });
  const E = (x, yy) => p.px(x, yy, COL.eye);
  const PINK = COL.heart, GOLD = COL.spark;
  ex.forEach((x, i) => {
    if (glass && glass.big && i === 1) return; // drawn magnified inside the lens instead
    if (shades || eyes === "none") return;
    const L = i === 0; // left eye
    if (big) {
      const k = eyes === "wink" ? (L ? "open" : "happy") : eyes === "angry" || eyes === "worry" ? "open" : eyes;
      const [dx, dy, rows] = BIG_EYES[k] || BIG_EYES.open;
      p.sprite(k === "laugh" && !L ? rows.map((r) => [...r].reverse().join("")) : rows, EYE_PAL, x + dx, ey + dy);
      if (eyes === "huff") for (let a = 0; a < 4; a++) E(L ? x + a - 1 : x + 3 - a, ey + (a >> 1));
      return;
    }
    switch (eyes) {
      case "open": case "angry": case "worry": R(x, ey, 2, 3, COL.eye); break;
      case "wink": if (L) R(x, ey, 2, 3, COL.eye); else R(x, ey + 2, 2, 1, COL.eye); break;
      case "half": R(x, ey + 1, 2, 2, COL.eye); break;
      case "closed": R(x, ey + 2, 2, 1, COL.eye); break;
      case "down": R(x, ey + 2, 2, 2, COL.eye); break;
      case "happy": if (W < 16) { E(x, ey + 2); E(x + 1, ey + 1); E(x + 2, ey + 2); } else { E(x - 1, ey + 2); E(x, ey + 1); E(x + 1, ey + 1); E(x + 2, ey + 2); } break; // a narrow body gets the 3-px ^ so the eyes keep 2 px apart
      case "laugh": if (L) { E(x, ey); E(x + 1, ey + 1); E(x, ey + 2); } else { E(x + 1, ey); E(x, ey + 1); E(x + 1, ey + 2); } break;
      case "x": for (const [a, b] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) E(x - (L ? 1 : 0) + a, ey + b); break;
      case "o": R(x - 1, ey - 1, 3, 4, COL.eye); p.px(x - 1, ey - 1, COL.white); break;
      case "sad": R(x, ey + 1, 2, 2, COL.eye); break;
      case "heart": { const hx = x - (L ? 1 : 0); for (const [a, b] of [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]]) p.px(hx + a, ey + b, PINK); p.px(hx, ey, COL.white); break; }
      case "star": { const sx = x - (L ? 1 : 0); for (const [a, b] of [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]) p.px(sx + a, ey + b, GOLD); p.px(sx + 1, ey + 1, COL.white); break; }
    }
  });
  if (shades) p.sprite(big ? SHADES.rows2 : SHADES.rows, SHADES.pal, x0 + 2, ey);
  if (outfit && OUTFITS[outfit]) {
    const o = OUTFITS[outfit], own = big && o.rows2, rows = own ? o.rows2 : o.rows, dx = own ? o.dx2 : o.dx;
    if (o.draw) o.draw(p, x0, top, W, H);
    // dx was tuned on the stage's own body: keep it relative to the centre while he squashes
    else p.sprite(rows, o.pal, x0 + (dx != null ? dx + (own ? sq : Math.round((W - 18 - 2 * sq) / 2)) : Math.floor((W - rows[0].length) / 2)), top - rows.length + (own ? o.ov2 : o.ov));
  }
  // brows in dark red, over whatever he wears, 1 px clear of the eye so they never fuse with it
  if (!shades && eyes !== "none") ex.forEach((x, i) => {
    if (glass && glass.big && i === 1) return;
    const L = i === 0;
    if (eyes === "angry") { // the outer end high, the inner low
      if (big) { for (let a = 0; a < 4; a++) R(L ? x - 1 + a : x + 3 - a, ey - 3 + (a >> 1), 1, 2, COL.brow); return; }
      const narrow = W < 16, outer = L ? [x - 1, x] : [x + 1, x + 2], inner = L ? (narrow ? [x + 1] : [x + 1, x + 2]) : (narrow ? [x] : [x - 1, x]);
      for (const a of outer) p.px(a, ey - 3, COL.brow);
      for (const a of inner) p.px(a, ey - 2, COL.brow);
    }
    if (eyes === "sad" || eyes === "worry") { // a short brow, inner end raised
      const by = (eyes === "sad" ? ey : ey - 1) - (big ? 1 : 0), a = big ? 2 : 1;
      p.rect(L ? x : x + (big ? 1 : 1), by, a, 1, COL.brow);
      p.rect(L ? x + a : x + (big ? 1 : 1) - a, by - 1, big ? 2 : 1, 1, COL.brow);
    }
  });
  if (!shades && eyes === "huff" && !big) ex.forEach((x, i) => { // cross brows over the shut eyes
    if (i === 0) { p.px(x, ey, COL.eye); p.px(x + 1, ey + 1, COL.eye); } else { p.px(x + 1, ey, COL.eye); p.px(x, ey + 1, COL.eye); }
  });
  if (hat) {
    const rows = big ? HAT_BIG : HAT, hy = top - rows.length + 3 + Math.round(hat.y || 0);
    p.sprite(rows, HAT_PAL, x0 - 2, hy);
  }
  if (glass) drawGlass(p, B, glass);
  return B;
}

/** one side nub (side -1 left, 1 right), raised by `raise` px: a two-step block, taller on the big stage */
export function nub(p, B, side, raise = 0, O = COL.body, S = COL.shade) {
  const y = B.top + (B.big ? 6 : 5) - raise, h = B.big ? 3 : 2;
  const R = (o, yy, w, hh, c) => p.rect(side < 0 ? B.x0 - o - w : B.x0 + B.W + o, yy, w, hh, c);
  R(0, y, 2, h, O); R(0, y + h, 3, h, O); R(0, y + 2 * h - 1, 3, 1, S);
  if (side < 0) p.rect(B.x0 - 3, y + h, 1, h, S);
  else if (B.big) R(0, y, 2, 1, mix(O, COL.white, 0.28));
}

// the same deerstalker cut for the big head: 26 wide
const HAT_BIG = [
  ".......kk........kk.......",
  "........k........k........",
  "........kkkkkkkkkk........",
  "......kkhhhhsllllhkk......",
  ".....khhhhhhshllllhhk.....",
  "....khhhhhhhshhhllhhhk....",
  "...khhhhhhhhshhhhllhhhk...",
  "...khhhhhhhhshhhhhhhhhk...",
  "..khhhhhhhhhshhhhhhhhhhk..",
  "..khhhhhhhhhshhhhhhhhhhk..",
  "..khhhhhhhhhshhhhhhhhhhk..",
  ".kkkkkkkkkkkkkkkkkkkkkkkk.",
  "khhhhhhhhhhhhhhhhhhhhhhllk",
  ".kkkkkkkkkkkkkkkkkkkkkkkk.",
];

// the big stage's eyes: [dx, dy, rows] from the 3 x 5 slot
const EYE_PAL = { k: "#1a1210", w: "#ffffff", p: "#ff4f8b", q: "#8f1d4c", y: "#ffd447" };
const BIG_EYES = {
  open: [0, 0, ["kkw", "kkk", "kkk", "kkk", "kkk"]],
  half: [0, 2, ["kkk", "kkw", "kkk"]],
  down: [0, 2, ["kkk", "kkk", "kkk"]],
  sad: [0, 1, ["kkw", "kkk", "kkk", "kkk"]],
  closed: [-1, 3, ["kkkkk"]],
  huff: [-1, 3, ["kkkkk"]],
  happy: [-1, 1, [".kkk.", "kkkkk", "kk.kk"]],
  laugh: [0, 0, ["kk.", ".kk", "..k", ".kk", "kk."]],
  x: [-1, 0, ["kk.kk", ".kkk.", "..k..", ".kkk.", "kk.kk"]],
  o: [-1, -1, [".kkk.", "kwwkk", "kwwkk", "kkkkk", "kkkkk", "kkkwk", ".kkk."]],
  heart: [-2, 0, [".qq.qq.", "qpwqppq", "qpppppq", ".qpppq.", "..qpq..", "...q..."]],
  star: [-1, 0, ["..y..", ".yyy.", "yywyy", ".yyy.", ".y.y."]],
};

const HAT_PAL = { k: "#1a1210", h: "#74635b", l: "#8f7d73", s: "#5a4c45" };

// a magnifying glass: a ring of ink round pale glass with a glint, its handle running to the right nub
function drawGlass(p, B, g) {
  const { x0, top, W, big } = B, cx = Math.round(x0 + W + g.x - (big ? 2 : 0)), cy = Math.round(top + g.y + (big ? 2 : 0)), r = (g.big ? 5 : 4) + (big ? 1 : 0);
  const hx = x0 + W + 1, hy = top + (big ? 10 : 8);
  p.line(cx - 2, cy + r, hx, hy, COL.handle);
  p.line(cx - 1, cy + r, hx + 1, hy, COL.handle);
  for (let yy = -r - 1; yy <= r + 1; yy++)
    for (let xx = -r - 1; xx <= r + 1; xx++) {
      const d = Math.hypot(xx, yy);
      if (d <= r + 0.5 && d > r - 0.6) p.px(cx + xx, cy + yy, yy + xx < 0 ? COL.rim : COL.rimDark);
      else if (d <= r - 0.6) p.blend(cx + xx, cy + yy, COL.glass, 0.55);
    }
  if (g.big) { // the eye behind the lens, magnified
    if (big) { p.rect(cx - 2, cy - 4, 5, 9, COL.eye); p.rect(cx - 1, cy - 3, 2, 2, COL.white); }
    else { p.rect(cx - 2, cy - 2, 4, 5, COL.eye); p.px(cx - 1, cy - 1, COL.white); }
  }
  p.px(cx + r - 3, cy - r + 1, COL.white); p.px(cx + r - 2, cy - r + 2, COL.white);
}

/** a soft contact shadow under the feet, smaller and fainter the higher the body is */
export function groundShadow(p, lift) {
  const k = Math.max(0.25, 1 - Math.abs(lift) / 10), w = Math.round(11 * k);
  for (let x = -w; x <= w; x++) p.blend(x, 0, hex("#000000"), 0.35 * k * (1 - (x / (w + 1)) ** 2));
}

/** a little cloud of dust: a few soft pixels drifting out and up, thinning */
export function dust(p, x, y, d, s) {
  const pts = [[0, 0, 1], [s, -1, 0.8], [2 * s, 0, 0.6], [s, 0, 0.9], [0, -1, 0.5]];
  for (const [ox, oy, w] of pts) p.blend(Math.round(x + ox * (1 + d * 2)), Math.round(y + oy - d * 2), COL.dust, 0.95 * w * (1 - d));
}
