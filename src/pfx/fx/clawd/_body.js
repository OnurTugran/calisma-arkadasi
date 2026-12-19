// The Claude mascot, drawn from pose parameters so every animation shares one body.
// Local space: feet on y = 0, centred on x = 0. Pixel art at 1x; scale up with nearest-neighbour.
import { hex, mix } from "../../core/index.js";
import { OUTFITS, SHADES } from "./_outfits.js";

export const COL = {
  body: hex("#ff855e"), shade: hex("#d2603e"), deep: hex("#a8472c"), eye: hex("#1a1210"),
  angry: hex("#ff4a3a"), angryShade: hex("#c42c22"),
  hat: hex("#74635b"), hatLit: hex("#8f7d73"), hatSeam: hex("#5a4c45"), ink: hex("#1a1210"),
  glass: hex("#d8e4ea"), glint: hex("#ffffff"), handle: hex("#7a4f30"), rim: hex("#a9a19b"), rimDark: hex("#5f5753"),
  dust: hex("#f4e8e0"), heart: hex("#ff4f8b"), blush: hex("#ff3f7f"), blushLight: hex("#ff8fb0"), tear: hex("#8fd3ff"), tearLight: hex("#d6f0ff"), grey: hex("#9a96a8"), cover: hex("#6b3f2a"), page: hex("#f6efe2"), lines: hex("#b9ad9c"), spark: hex("#ffe7a3"), white: hex("#ffffff"), brow: hex("#2a0d0d"),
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
  const { y = 0, sq = 0, dx = 0, eyes = "open", look = 0, tint = 0, legs = [0, 0, 0, 0], hat = null, glass = null, armL = 0, armR = 0, outfit = null, shades = false, blush = 0, stage = 1 } = pose;
  const O = tint ? mix(COL.body, COL.angry, tint) : COL.body, S = tint ? mix(COL.shade, COL.angryShade, tint) : COL.shade;
  // evolution stage: 0 Yavru (small), 1 Claude (the reference), 2 Usta (bigger)
  const st = Math.max(0, Math.min(2, stage | 0));
  const W = [14, 18, 20][st] + 2 * sq, H = [10, 13, 15][st] - sq, legH = Math.max(1, [2, 3, 3][st] - Math.max(0, sq)), lift = Math.round(y);
  const x0 = Math.round(-W / 2 + dx), top = -legH - H + lift, bot = -legH + lift; // body rows top..bot-1
  const R = (x, yy, w, h, c) => p.rect(x, yy, w, h, c);
  // legs: four 2-px posts, the left column in shade
  // spread by body width so the middle pair never touches (a narrow body drops the outer margin)
  const m = Math.round(W * 0.3), lx = W >= 14 ? [1, m, W - m - 2, W - 3] : [0, 3, W - 6, W - 3];
  lx.forEach((o, i) => {
    const L = legH - (legs[i] || 0);
    if (L <= 0) return;
    R(x0 + o, bot, 2, L, O);
    R(x0 + o, bot, 1, L, S);
  });
  // body block, shaded on the left edge and the bottom row (light from the upper right)
  R(x0, top, W, H, O);
  R(x0, top, 1, H, S);
  R(x0, bot - 1, W, 1, S);
  // side nubs: a two-step block on each side, the arms
  const ny = top + 5;
  R(x0 - 2, ny - armL, 2, 2, O); R(x0 - 3, ny + 2 - armL, 3, 2, O); R(x0 - 3, ny + 2 - armL, 1, 2, S); R(x0 - 3, ny + 3 - armL, 3, 1, S);
  R(x0 + W, ny - armR, 2, 2, O); R(x0 + W, ny + 2 - armR, 3, 2, O); R(x0 + W, ny + 3 - armR, 3, 1, S);
  // eyes: 2 x 3 blocks of ink
  // the 4-px-wide shapes (^ ^, x, hearts, stars) need 5 px between the eyes or they touch and read as one eye:
  // on a narrow body (the small stage, squeezed thinner in a hop) move them apart, still inside the body
  const wide = ["happy", "laugh", "x", "heart", "star", "o"].includes(eyes);
  const e0 = W >= 14 ? 4 : 3, e1 = wide ? Math.min(W - 4, Math.max(W - 6, e0 + 5)) : W - 6;
  const ex = [x0 + e0 + Math.round(look), x0 + e1 + Math.round(look)], ey = top + 4;
  const E = (x, yy) => p.px(x, yy, COL.eye);
  const PINK = COL.heart, GOLD = COL.spark;
  ex.forEach((x, i) => {
    if (glass && glass.big && i === 1) return; // drawn magnified inside the lens instead
    if (shades || eyes === "none") return;
    const L = i === 0; // left eye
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
    if (eyes === "angry") { // brows in dark red, 1 px clear of the eye so they never fuse with it: the outer end high, the inner low
      const narrow = W < 16, outer = L ? [x - 1, x] : [x + 1, x + 2], inner = L ? (narrow ? [x + 1] : [x + 1, x + 2]) : (narrow ? [x] : [x - 1, x]);
      for (const a of outer) p.px(a, ey - 3, COL.brow);
      for (const a of inner) p.px(a, ey - 2, COL.brow);
    }
    if (eyes === "sad" || eyes === "worry") { // a short brow, inner end raised
      const by = eyes === "sad" ? ey : ey - 1;
      if (L) { E(x, by - 1 + 1); E(x + 1, by - 1); } else { E(x + 1, by - 1 + 1); E(x, by - 1); }
    }
    if (eyes === "huff") { // shut eyes under cross brows
      R(x, ey + 2, 2, 1, COL.eye);
      if (L) { E(x, ey); E(x + 1, ey + 1); } else { E(x + 1, ey); E(x, ey + 1); }
    }
    if (blush) { const bx = L ? x - 2 : x + 1; p.px(bx, ey + 4, COL.blush); p.px(bx + 1, ey + 4, COL.blush); if (blush > 0.9) p.px(bx + 2, ey + 4, COL.blushLight); }
  });
  if (shades) p.sprite(SHADES.rows, SHADES.pal, x0 + 2, ey);
  if (outfit && OUTFITS[outfit]) {
    const o = OUTFITS[outfit], w = o.rows[0].length;
    // dx was tuned on the 18-px body: keep it relative to the centre so it follows the stage size
    p.sprite(o.rows, o.pal, x0 + (o.dx != null ? o.dx + Math.round((W - 18 - 2 * sq) / 2) : Math.round((W - w) / 2)), top - o.rows.length + o.ov);
  }
  if (hat) {
    const hx = x0 - 2, hy = top - 9 + Math.round(hat.y || 0);
    p.sprite(HAT, HAT_PAL, hx, hy);
  }
  if (glass) drawGlass(p, x0, top, W, glass, ex[1], ey);
  return { x0, top, W, H, bot };
}

const HAT_PAL = { k: "#1a1210", h: "#74635b", l: "#8f7d73", s: "#5a4c45" };

// a magnifying glass: a ring of ink round pale glass with a glint, its handle running to the right nub
function drawGlass(p, x0, top, W, g, eyeX, eyeY) {
  const cx = Math.round(x0 + W + g.x), cy = Math.round(top + g.y), r = g.big ? 5 : 4;
  const hx = x0 + W + 1, hy = top + 8;
  p.line(cx - 2, cy + r, hx, hy, COL.handle);
  p.line(cx - 1, cy + r, hx + 1, hy, COL.handle);
  for (let yy = -r - 1; yy <= r + 1; yy++)
    for (let xx = -r - 1; xx <= r + 1; xx++) {
      const d = Math.hypot(xx, yy);
      if (d <= r + 0.5 && d > r - 0.6) p.px(cx + xx, cy + yy, yy + xx < 0 ? COL.rim : COL.rimDark);
      else if (d <= r - 0.6) p.blend(cx + xx, cy + yy, COL.glass, 0.55);
    }
  if (g.big) { // the eye behind the lens, magnified
    p.rect(cx - 2, cy - 2, 4, 5, COL.eye);
    p.px(cx - 1, cy - 1, COL.white);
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
