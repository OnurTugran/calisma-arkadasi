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

// his three sizes, art px. Claude and Usta are the little one's old shape grown in proportion: arms a quarter of the body's width
// and in its lower half, eyes close together. legs: the first two posts' x and their width (the other two mirror them; the little one's follow his width);
// eye: x from the side, row, width, height; arm: row, then width and height of its upper and of its lower step
const GEO = [
  { W: 14, H: 10, leg: 2, eye: [4, 4, 2, 3], arm: [5, 2, 2, 3, 2] },
  { W: 18, H: 13, leg: 3, legs: [1, 5, 3], eye: [5, 5, 3, 4], arm: [6, 3, 3, 5, 3] },
  { W: 22, H: 16, leg: 3, legs: [2, 6, 3], eye: [6, 6, 3, 5], arm: [7, 4, 4, 6, 4] },
];

/**
 * pose: { y: lift (negative = up), sq: squash (+ wider/shorter, - taller/narrower), dx: sideways nudge,
 *         eyes: "open"|"happy"|"half"|"angry"|"closed"|"wink", look: -1..1 eye shift, tint: 0..1 toward red,
 *         legs: [l0,l1,l2,l3] lift per leg in px, feet: walking, instead of legs: per leg { dx, up, far } (the foot's place, its
 *         height over the floor, whether it is on his far side); the leg reaches from the body to it, however high that is,
 *         hat: null | { y }, glass: null | { x, y, big } (lens centre, body space),
 *         armL, armR: nub raise in px (null: not drawn), stage: 0..2 evolution size }
 */
export function drawClawd(p, pose = {}) {
  const { y = 0, sq = 0, dx = 0, eyes = "open", look = 0, tint = 0, legs = [0, 0, 0, 0], feet = null, hat = null, glass = null, armL = 0, armR = 0, outfit = null, shades = false, stage = 1 } = pose;
  const O = tint ? mix(COL.body, COL.angry, tint) : COL.body, S = tint ? mix(COL.shade, COL.angryShade, tint) : COL.shade;
  const st = Math.max(0, Math.min(2, stage | 0)), G = GEO[st];
  const big = st === 2, W = G.W + 2 * sq, H = G.H - sq, legH = Math.max(1, G.leg - Math.max(0, sq)), lift = Math.round(y);
  const x0 = Math.round(-W / 2 + dx), top = -legH - H + lift, bot = -legH + lift; // body rows top..bot-1
  const R = (x, yy, w, h, c) => p.rect(x, yy, w, h, c);
  // legs: four posts, the left column in shade, the same on both halves; the little one has dark soles
  const D = tint ? mix(COL.deep, COL.angryShade, tint) : COL.deep, [l0, l1, lw] = W < 14 ? [0, 3, 2] : st ? G.legs : [1, Math.round(W * 0.3), 2];
  const at = [l0, l1, W - l1 - lw, W - l0 - lw], order = feet ? [0, 1, 2, 3].sort((a, b) => feet[b].far - feet[a].far) : [0, 1, 2, 3];
  order.forEach((i) => {
    const f = feet?.[i], o = f ? Math.max(0, Math.min(W - lw, at[i] + f.dx)) : at[i], L = f ? -bot - f.up : legH - (legs[i] || 0);
    if (L <= 0) return;
    R(x0 + o, bot, lw, L, f?.far ? mix(O, S, 0.7) : O); R(x0 + o, bot, 1, L, S);
    if (!st) R(x0 + o, bot + L - 1, lw, 1, D);
  });
  if (st) { // Claude and Usta: a flat block, shaded on the left edge and the bottom row
    R(x0, top, W, H, O); R(x0, top, 1, H, S); R(x0, bot - 1, W, 1, S);
  } else { // the little one: softened corners, a lit top and right edge
    const Lt = mix(O, COL.white, 0.28);
    R(x0 + 1, top, W - 2, 1, Lt); R(x0, top + 1, W, H - 2, O); R(x0 + 1, bot - 1, W - 2, 1, S);
    R(x0 + W - 1, top + 1, 1, H - 3, Lt);
    R(x0, top + 1, 1, H - 2, S); R(x0 + 1, bot - 2, W - 1, 1, mix(O, S, 0.55)); R(x0 + 1, bot - 1, 1, 1, D);
  }
  const B = { x0, top, W, H, bot, big, arm: G.arm };
  if (armL != null) nub(p, B, -1, armL, O, S);
  if (armR != null) nub(p, B, 1, armR, O, S);
  // eyes: blocks of ink (GEO eye), close together in the middle, the same distance from both sides.
  // The wider shapes (^ ^, x, hearts, stars) need 2 px between them or they read as one eye: moved apart, still inside the body
  const [e0, eRow, ew, eh] = G.eye, e = W >= 14 ? e0 : 3, e3 = ew === 3;
  const wide = ["happy", "laugh", "x", "heart", "star", "o"].includes(eyes), spread = wide && st ? (st === 1 || eyes === "heart" ? 1 : 0) + Math.max(0, -sq) : 0; // stretched thin: further apart still
  const slots = [x0 + e, x0 + W - e - ew], ey = top + eRow;
  const ex = [slots[0] - spread + Math.round(look), (wide && !st ? x0 + Math.min(W - 4, Math.max(W - 6, e + 5)) : slots[1] + spread) + Math.round(look)];
  Object.assign(B, { ex, ey, ew, eh, slots });
  const E = (x, yy) => p.px(x, yy, COL.eye);
  const PINK = COL.heart, GOLD = COL.spark;
  ex.forEach((x, i) => {
    if (glass && glass.big && i === 1) return; // drawn magnified inside the lens instead
    if (shades || eyes === "none") return;
    const L = i === 0; // left eye
    if (e3) {
      const EYES = big ? BIG_EYES : MID_EYES, k = eyes === "wink" ? (L ? "open" : "happy") : eyes === "angry" || eyes === "worry" ? "open" : eyes;
      const [dx, dy, rows] = EYES[k] || EYES.open;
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
      if (e3) { for (let a = 0; a < 4; a++) R(L ? x - 1 + a : x + 3 - a, ey - 3 + (a >> 1), 1, 2, COL.brow); return; }
      const narrow = W < 16, outer = L ? [x - 1, x] : [x + 1, x + 2], inner = L ? (narrow ? [x + 1] : [x + 1, x + 2]) : (narrow ? [x] : [x - 1, x]);
      for (const a of outer) p.px(a, ey - 3, COL.brow);
      for (const a of inner) p.px(a, ey - 2, COL.brow);
    }
    if (eyes === "sad" || eyes === "worry") { // a short brow, inner end raised
      const by = (eyes === "sad" ? ey : ey - 1) - (e3 ? 1 : 0), a = e3 ? 2 : 1;
      p.rect(L ? x : x + 1, by, a, 1, COL.brow);
      p.rect(L ? x + a : x + 1 - a, by - 1, a, 1, COL.brow);
    }
  });
  if (!shades && eyes === "huff" && !e3) ex.forEach((x, i) => { // cross brows over the shut eyes
    if (i === 0) { p.px(x, ey, COL.eye); p.px(x + 1, ey + 1, COL.eye); } else { p.px(x + 1, ey, COL.eye); p.px(x, ey + 1, COL.eye); }
  });
  if (hat) {
    const rows = big ? HAT_BIG : HAT, hy = top - rows.length + 3 + Math.round(hat.y || 0);
    p.sprite(rows, HAT_PAL, x0 - 2, hy);
  }
  if (glass) drawGlass(p, B, glass);
  return B;
}

/** one arm (side -1 left, 1 right), raised by `raise` px: a two-step block (GEO arm) */
export function nub(p, B, side, raise = 0, O = COL.body, S = COL.shade) {
  const [row, w1, h1, w2, h2] = B.arm, y = B.top + row - raise;
  const R = (o, yy, w, hh, c) => p.rect(side < 0 ? B.x0 - o - w : B.x0 + B.W + o, yy, w, hh, c);
  R(0, y, w1, h1, O); R(0, y + h1, w2, h2, O); R(0, y + h1 + h2 - 1, w2, 1, S);
  if (side < 0) p.rect(B.x0 - w2, y + h1, 1, h2, S);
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
const MID_EYES = { // the middle size: from the 3 x 4 slot
  open: [0, 0, ["kkk", "kkk", "kkk", "kkk"]],
  half: [0, 2, ["kkk", "kkk"]],
  down: [0, 2, ["kkk", "kkk"]],
  sad: [0, 1, ["kkk", "kkk", "kkk"]],
  closed: [0, 2, ["kkk"]],
  huff: [0, 3, ["kkk"]],
  happy: [-1, 1, [".kkk.", "kk.kk"]],
  laugh: [0, 0, ["kk.", ".kk", ".kk", "kk."]],
  x: [0, 0, ["k.k", ".k.", ".k.", "k.k"]],
  o: [-1, -1, [".kkk.", "kwwkk", "kwkkk", "kkkkk", "kkkwk", ".kkk."]],
  heart: [-1, 0, ["pp.pp", "pwppp", ".ppp.", "..p.."]],
  star: [-1, 0, ["..y..", ".yyy.", "yywyy", ".yyy.", ".y.y."]],
};
const BIG_EYES = {
  open: [0, 0, ["kkk", "kkk", "kkk", "kkk", "kkk"]],
  half: [0, 2, ["kkk", "kkk", "kkk"]],
  down: [0, 2, ["kkk", "kkk", "kkk"]],
  sad: [0, 1, ["kkk", "kkk", "kkk", "kkk"]],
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
  const { x0, top, W, big, ex, ey, ew, eh } = B, r = (g.big ? 5 : 4) + (big ? 1 : 0);
  // at the eye of the bigger two: over it, clear of the other one
  const at = g.big && ew === 3, cx = at ? ex[1] + 3 : Math.round(x0 + W + g.x), cy = at ? ey + (eh >> 1) : Math.round(top + g.y + (big ? 2 : 0));
  const hx = x0 + W + 1, hy = top + B.arm[0] + (ew === 3 ? 2 : 3);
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
