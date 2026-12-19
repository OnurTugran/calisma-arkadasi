// Claude listening to music, moved by the beats the app hears: the app writes into the live options
//   ages:   seconds since each of the last few kicks (bass beats), newest first ([] when none yet)
//   hats:   the same for the hi-hats (the highs)
//   energy: 0..1, how fast the kicks come
//   style:  what the song sounds like: "rap" | "edm" | "rock" | "chill" (none: by energy alone)
// rap: shades and a cap, a hard nod on each kick, a hand up. edm: a hop on each kick, sparks on the hats.
// rock: head-banging, side to side. chill: eyes shut, a slow nod and sway.
// A note floats up from his head on every kick. With no beat for a while he just sways slowly.
import { drawClawd, groundShadow, COL } from "./_body.js";
import { hex } from "../../core/index.js";

export const meta = {
  name: "Clawd dance",
  desc: "The Claude mascot moving to music: nods and sways to calm songs, hops with arms up to lively ones, a note rising on each beat.",
  tags: ["clawd", "character", "music", "loop"],
  size: [56, 56],
  origin: [28, 50],
  duration: 4,
  loop: true,
  fps: 30,
  bg: "dark",
  options: { ages: [], hats: [], energy: 0, style: null, outfit: null, stage: 1 },
};

const NOTE = ["..##", "..#.", "..#.", "###.", "##.."], NOTE_LIFE = 1.4;

function pose(t, o) {
  const k = o.ages?.[0] ?? Infinity, n = o.ages?.length ?? 0, e = o.energy ?? 0, flip = Math.floor(t * 8) % 2, st = o.style;
  if (k > 1.5) return { dx: Math.round(Math.sin(t * 1.6)), eyes: Math.sin(t * 0.9) > 0.85 ? "closed" : "half", shades: st === "rap" }; // between songs or a quiet bit
  const side = (o.beatNo ?? n) % 2 ? 1 : -1;
  if (st === "rap") { // the head drops hard on the kick and comes back slow, one hand up keeping time
    const nod = k < 0.1 ? 2 : k < 0.22 ? 1 : 0;
    return { sq: nod, dx: k < 0.22 ? 1 : 0, shades: true, eyes: "half", armR: k < 0.3 ? 2 : 1, armL: 0, legs: k < 0.1 ? [0, 0, 0, 1] : [0, 0, 0, 0] };
  }
  if (st === "rock") { // head-banging: a deep squash on the kick, thrown to the other side each time
    const bang = k < 0.08 ? 2 : k < 0.18 ? 1 : 0;
    return { sq: bang, dx: 2 * side, eyes: bang ? "closed" : "angry", armL: side < 0 ? 2 : 0, armR: side > 0 ? 2 : 0 };
  }
  if (st === "chill" || (!st && e < 0.5)) { // nod and sway
    return { sq: k < 0.12 ? 1 : 0, dx: side, eyes: "closed", armL: side < 0 && k < 0.25 ? 1 : 0, armR: side > 0 && k < 0.25 ? 1 : 0 };
  }
  const H = 2 + Math.round((e - 0.5) * 6); // hop height 2..5 px
  if (k < 0.06) return { sq: 1, eyes: "happy", dx: side };
  if (k < 0.3) {
    const y = -H * Math.sin((Math.PI * (k - 0.06)) / 0.24);
    return { y, sq: -1, eyes: "happy", legs: [1, 1, 1, 1], armL: side < 0 ? 2 : 1, armR: side > 0 ? 2 : 1, dx: side };
  }
  if (k < 0.38) return { sq: 1, eyes: "happy", dx: side };
  return { eyes: "happy", dx: side, armL: flip, armR: 1 - flip };
}

// a cap for rap, worn instead of his outfit: the crown over his head, the peak out to the right
const CAP = { k: hex("#14141c"), c: hex("#2f5fd0"), l: hex("#5a86f0"), d: hex("#1f3f96"), y: hex("#ffd447") };
function cap(p, B) {
  const x = B.x0 - 1, w = B.W + 2, y = B.top - 4, R = (xx, yy, ww, hh, c) => p.rect(xx, yy, ww, hh, c);
  R(x + 3, y - 1, w - 6, 1, CAP.k); // top edge
  R(x + 1, y, w - 2, 1, CAP.k); R(x + 2, y, w - 4, 1, CAP.c); R(x + 4, y, 3, 1, CAP.l);
  R(x, y + 1, w, 2, CAP.k); R(x + 1, y + 1, w - 2, 2, CAP.c); R(x + 3, y + 1, 2, 1, CAP.l);
  R(x, y + 3, w, 1, CAP.k); R(x + 1, y + 3, w - 2, 1, CAP.d); // the band
  R(x + w - 1, y + 2, 6, 1, CAP.k); R(x + w - 1, y + 3, 5, 1, CAP.c); R(x + w, y + 4, 5, 1, CAP.k); // the peak
  p.px(x + (w >> 1), y - 2, CAP.y); // the button on top
}
// sparks around his head on the hi-hats (edm), each in its own place, gone in a quarter second
const SPOTS = [[-7, -3], [3, -9], [-4, -12], [6, -5]];
function sparks(p, B, o) {
  (o.hats || []).forEach((a, i) => {
    if (a >= 0.25 || i > 2) return;
    const [sx, sy] = SPOTS[(((o.hatNo ?? 0) - i) % 4 + 4) % 4], x = sx < 0 ? B.x0 + sx : B.x0 + B.W + sx - 4, y = B.top + sy, k = 1 - a / 0.25;
    const r = a < 0.1 ? 2 : 1, c = Math.min(1, 2 * k); // a 4-point star, shrinking
    p.blend(x, y, COL.white, c);
    for (let i = 1; i <= r; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.blend(x + dx * i, y + dy * i, COL.spark, c * (i === r ? 0.6 : 1));
  });
}

export function draw(p, t, o = {}) {
  const P = pose(t, o), rap = o.style === "rap";
  groundShadow(p, P.y || 0);
  const B = drawClawd(p, { ...P, outfit: rap ? null : o.outfit, stage: o.stage });
  if (rap) cap(p, B);
  if (o.style === "edm") sparks(p, B, o);
  (o.ages || []).forEach((a, i) => { // a note per recent beat, drifting up and fading, left and right in turn
    if (a >= NOTE_LIFE) return;
    const right = ((o.beatNo ?? 0) - i) % 2 === 0, x = (right ? B.x0 + B.W + 2 : B.x0 - 6) + Math.round(Math.sin(a * 6)), y = B.top - 4 - Math.round(a * 10);
    const c = right ? COL.spark : COL.tearLight, k = Math.min(1, 1.8 * (1 - a / NOTE_LIFE)); // full colour most of the way, then fade
    NOTE.forEach((r, j) => [...r].forEach((ch, xx) => ch === "#" && p.blend(x + xx, y + j, c, k)));
  });
}
