// Claude on watch: deerstalker on, glances about, lifts the magnifying glass to one eye (seen big through the lens),
// squints with the other, taps a foot and wonders "?", then lowers the glass.
import { lerp, ease } from "../../core/index.js";
import { drawClawd, groundShadow, COL } from "./_body.js";

export const meta = {
  name: "Clawd detective",
  desc: "The Claude mascot in a deerstalker checks on you: glances about, raises a magnifying glass to one big eye, squints, taps a foot, wonders \"?\", lowers the glass.",
  tags: ["clawd", "character", "detective", "suspicious", "loop"],
  size: [56, 52],
  origin: [26, 48],
  duration: 2.4,
  loop: true,
  fps: 12,
  bg: "dark",
  options: { seed: 1 },
};

const REST = { x: 3, y: 3 }, EYE = { x: -5, y: 5 };
const UP0 = 0.25, UP1 = 0.34, DN0 = 0.8, DN1 = 0.9;
function glass(u) {
  if (u < UP0 || u >= DN1) return { ...REST, big: false };
  if (u < UP1) { const k = ease.outQuad((u - UP0) / (UP1 - UP0)); return { x: lerp(REST.x, EYE.x, k), y: lerp(REST.y, EYE.y, k), big: k > 0.85 }; }
  if (u < DN0) return { ...EYE, big: true };
  const k = ease.inQuad((u - DN0) / (DN1 - DN0));
  return { x: lerp(EYE.x, REST.x, k), y: lerp(EYE.y, REST.y, k), big: k < 0.15 };
}

export function draw(p, t, o = {}) {
  const u = (t % meta.duration) / meta.duration, g = glass(u), inspecting = g.big;
  const look = u < 0.1 ? -1 : u < 0.2 ? 1 : u > 0.92 ? -1 : 0;
  const scan = inspecting ? (Math.floor(u * 12) % 4 < 2 ? -1 : 1) : 0; // a slow sideways lean while staring
  const tap = inspecting && Math.floor(u * 24) % 2 === 0;
  groundShadow(p, 0);
  drawClawd(p, {
    dx: scan, look, eyes: inspecting ? "half" : "open", hat: { y: 0 }, glass: g,
    legs: [tap ? 1 : 0, 0, 0, 0], armR: u >= UP0 && u < DN1 ? 2 : 0, stage: o.stage,
  });
  // a question mark pops over the head while staring
  const q = (u - 0.45) / 0.3;
  if (q > 0 && q < 1) {
    const bob = q < 0.12 ? -2 : 0;
    p.text("?", -14, -38 + bob, COL.white, { font: "big", outline: COL.ink });
  }
}
