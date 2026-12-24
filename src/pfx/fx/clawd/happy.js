// Claude, happy: crouches, springs up stretched with ^ ^ eyes, sparkles at the top, lands with a squash and a puff of dust.
import { sparkle } from "../../core/index.js";
import { drawClawd, groundShadow, dust, COL } from "./_body.js";

export const meta = {
  name: "Clawd happy",
  desc: "The Claude mascot hops for joy: a crouch, a stretched spring up with happy eyes, sparkles at the top, a squashed landing in a puff of dust.",
  tags: ["clawd", "character", "happy", "loop"],
  size: [48, 48],
  origin: [24, 44],
  duration: 1,
  loop: true,
  fps: 12,
  bg: "dark",
  options: { seed: 1 },
};

const UP = 0.2, DOWN = 0.6, HOP = 7;
function pose(u) {
  if (u < 0.12) return { sq: 1, eyes: "happy" };
  if (u < UP) return { sq: 2, eyes: "happy", armL: -1, armR: -1 };
  if (u < DOWN) {
    const k = (u - UP) / (DOWN - UP), y = -HOP * Math.sin(Math.PI * k);
    return { y, sq: k < 0.25 || k > 0.8 ? -1 : 0, eyes: "happy", legs: [1, 1, 1, 1], armL: 2, armR: 2 };
  }
  if (u < 0.7) return { sq: 2, eyes: "happy", armL: -1, armR: -1 };
  if (u < 0.82) return { sq: 1, eyes: "happy" };
  return { sq: 0, eyes: u > 0.92 ? "closed" : "open" };
}

export function draw(p, t, o = {}) {
  const u = (t % meta.duration) / meta.duration, P = pose(u);
  groundShadow(p, P.y || 0);
  drawClawd(p, { ...P, outfit: o.outfit, stage: o.stage });
  // sparkles round the head near the top of the hop
  const sp = [[-14, -27, 0.32], [13, -29, 0.38], [0, -33, 0.44]];
  for (const [x, y, at] of sp) {
    const k = 1 - Math.abs(u - at) / 0.12;
    if (k > 0) sparkle(p, x, y, 1 + Math.round(k * 2), COL.spark, COL.white, 0.5 * k);
  }
  // dust kicked out on landing
  const d = (u - DOWN) / 0.3;
  if (d > 0 && d < 1)
    for (const s of [-1, 1]) dust(p, s * ((o.stage === 2 ? 13 : 11) + d * 5), -1, d, s);
}
