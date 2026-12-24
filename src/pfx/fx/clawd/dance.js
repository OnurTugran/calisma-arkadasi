// Claude listening to music, moved by the beats the app hears: the app writes into the live options
//   ages:   seconds since each of the last few kicks (bass beats), newest first ([] when none yet)
//   hats:   the same for the hi-hats (the highs)
//   energy: 0..1, how fast the kicks come
//   style:  what the song sounds like: "rap" | "edm" | "rock" | "pop" | "chill", or what its name says: "efkar" |
//           "halay" | "hacker" | "sax" | "robot" | "kovboy" | "horon" (none: by energy alone)
// rap: shades, a cap and a gold chain, a hard nod on each kick, a hand up. edm: a hop on each kick under a disco ball,
// its lights sweeping over him, sparks on the hats. rock: head-banging, side to side. pop: hops. chill: eyes shut, a
// slow nod and sway. efkar: a slow sad sway, a lighter held high, a tear now and then. halay: shoulders shaking, arms
// up, a red handkerchief whirling, finger snaps on the hats. hacker: a black hood, typing on a laptop in its green
// glow, code raining behind him. sax: playing a gold saxophone, swaying, leaning back into the long notes, the notes
// coming out of its bell. robot: stiff ticking moves, an antenna whose light blinks on the kick. kovboy: a cowboy hat,
// a stomp on each kick, a lasso whirling over his head. horon: the Black Sea shimmy, shaking all over, arms out, an
// anchovy leaping past on each kick.
// holigan (a Fenerbahçe anthem): the club's scarf on, stripes on his cheeks, jumping with a burning flare in yellow and
// navy smoke; every 8 s the scarf goes up over his head in both hands instead.
// A note floats up from his head on every kick. With no beat for a while he just sways slowly.
import { drawClawd, groundShadow, nub, COL } from "./_body.js";
import { OUTFITS } from "./_outfits.js";
import { hex } from "../../core/index.js";
import { smoke, flare, banner, SARI, LACI } from "../../../props.js";

export const meta = {
  name: "Clawd dance",
  desc: "The Claude mascot moving to music: nods and sways to calm songs, hops with arms up to lively ones, a note rising on each beat.",
  tags: ["clawd", "character", "music", "loop"],
  size: [56, 56],
  origin: [28, 50],
  duration: 8,
  loop: true,
  fps: 30,
  bg: "dark",
  options: { ages: [], hats: [], energy: 0, style: null, outfit: null, stage: 1, travel: null, dir: 1, clock: 0 },
};

// moving dances, while the app carries him across the floor (travel: "waltz" | "zeybek"; dir: -1 | 1; clock: seconds,
// the app's own, so his steps and how fast the app moves him stay in time: travelSpeed gives that pace, 0..1.6 x his walk)
const WALTZ_BAR = 1.5, ZEYBEK_BAR = 2.4;
export function travelSpeed(kind, clock) {
  if (kind === "waltz") return [1.6, 0.9, 0.4][Math.floor(((clock % WALTZ_BAR) / WALTZ_BAR) * 3)]; // ONE two three: a long step, then closing up
  if (kind === "zeybek") return (clock % ZEYBEK_BAR) / ZEYBEK_BAR < 0.5 ? 0.8 : 0; // a slow proud step, then the dip on the spot
  return 1;
}
function travelPose(o) {
  const dir = o.dir ?? 1, c = o.clock ?? 0;
  if (o.travel === "waltz") { // holding a partner: the leading nub high, the other at the waist; down on ONE, up on toes for two and three
    const beat = Math.floor(((c % WALTZ_BAR) / WALTZ_BAR) * 3), lead = { armL: 2, armR: 2, up: dir < 0 ? [2, 0] : [0, 2] };
    if (beat === 0) return { sq: 1, dx: dir, eyes: "happy", look: dir, ...lead, legs: dir > 0 ? [0, 0, 0, 1] : [1, 0, 0, 0] };
    return { y: -1, sq: -1, dx: beat === 1 ? 0 : -dir, eyes: "happy", look: dir, ...lead, legs: beat === 1 ? [0, 1, 0, 1] : [1, 0, 1, 0] };
  }
  // zeybek: arms spread high, slow heavy steps with a stern look, then a deep dip and a slap on the knee, coming up proud
  const u = (c % ZEYBEK_BAR) / ZEYBEK_BAR;
  if (u < 0.5) { const s = Math.floor(u * 8) % 2; return { eyes: "angry", look: dir, up: [3, 3], legs: s ? [1, 0, 1, 0] : [0, 1, 0, 1], dx: s ? dir : 0 }; }
  if (u < 0.75) return { sq: 2, eyes: "closed", look: dir, up: [2, 2] };
  const slap = u < 0.85; // the nub on his front side comes down onto the knee, the other stays up
  return { y: slap ? 0 : -1, sq: slap ? 1 : 0, eyes: slap ? "closed" : "angry", look: dir, armL: -1, armR: -1, up: [dir < 0 && slap ? 0 : 3, dir > 0 && slap ? 0 : 3] };
}

const scarfUp = (t) => t % 8 > 5; // holigan: 5 s with the flare, 3 s with the scarf held up
const NOTE = ["..##", "..#.", "..#.", "###.", "##.."], NOTE_LIFE = 1.4;

function pose(t, o) {
  if (o.travel) return { ...travelPose(o), shades: o.style === "rap" };
  const k = o.ages?.[0] ?? Infinity, n = o.ages?.length ?? 0, e = o.energy ?? 0, flip = Math.floor(t * 8) % 2, st = o.style;
  // these go on between beats too: the song's name chose them, not its drums
  if (st === "efkar") { // swaying slowly, heavy-hearted, the lighter up; eyes shut a moment on a kick
    const sw = Math.sin(t * 1.4);
    return { dx: Math.round(sw * 1.5), look: Math.round(sw), eyes: k < 0.2 ? "closed" : "sad", up: [0, 3], sq: k < 0.12 ? 1 : 0 };
  }
  if (st === "halay") { // shoulders shaking fast, both arms up, a little hop on each kick
    const hop = k < 0.25 ? -2 * Math.sin((Math.PI * k) / 0.25) : 0;
    const s = Math.floor(t * 8) % 2; // the shoulders: one up, one down, 8 times a second
    return { dx: s ? 1 : -1, y: hop, legs: hop ? (flip ? [1, 0, 1, 0] : [0, 1, 0, 1]) : [0, 0, 0, 0], up: [2 + s, 3 - s], eyes: "happy" };
  }
  if (st === "sax") { // blowing: a slow sway, eyes shut, every 4 s leaning back into a long note; the kick nods him
    const sw = Math.sin(t * 1.8), long = (t % 4) / 4 > 0.7;
    return { dx: Math.round(sw), y: long ? -1 : 0, sq: long ? -1 : k < 0.12 ? 1 : 0, eyes: "closed" };
  }
  if (st === "hacker") { // hunched over the keys, typing on the hats, a small nod on the kicks
    const hat = (o.hats?.[0] ?? 9) < 0.1, side = (o.hatNo ?? 0) % 2;
    return { sq: k < 0.15 ? 1 : 0, eyes: "half", armL: hat && side ? -1 : 0, armR: hat && !side ? -1 : 0 };
  }
  if (st === "robot") { // one stiff move every quarter second, held still in between; a kick drops him a pixel
    const m = Math.floor(t * 4) % 8, lift = [1, 0, 0, 0];
    const P = [{ up: [2, 0] }, { up: [2, 0], look: 1 }, { up: [0, 2] }, { up: [0, 2], look: -1 }, { sq: 1 }, { y: -1, legs: lift }, { dx: 1 }, { dx: -1, legs: [0, 0, 0, 1] }][m];
    return { eyes: "open", ...P, sq: k < 0.1 ? 1 : P.sq || 0 };
  }
  if (st === "kovboy") { // a heel stomp on each kick, one hand on his hip, the other up whirling the rope
    const stomp = k < 0.15, s = (o.beatNo ?? n) % 2;
    return { sq: stomp ? 1 : 0, y: !stomp && k < 0.35 ? -1 : 0, eyes: "happy", armL: -1, up: [0, 3], legs: stomp ? (s ? [0, 0, 0, 1] : [1, 0, 0, 0]) : [0, 0, 0, 0] };
  }
  if (st === "holigan") { // chanting: jumping on the kicks, or twice a second when none is heard; with the scarf up, a sway
    const j = k < 1.5 ? Math.min(1, k / 0.4) : (t * 2) % 1, y = -Math.round(5 * Math.sin(Math.PI * j));
    if (scarfUp(t)) return { dx: Math.round(2 * Math.sin(t * 3)), y: y >> 1, eyes: "happy", up: [3, 3] };
    return { y, sq: j < 0.12 ? 1 : 0, eyes: "angry", armL: y < -2 ? 2 : 0, up: [0, 3], legs: y < -1 ? [1, 0, 0, 1] : [0, 0, 0, 0] };
  }
  if (st === "horon") { // shaking all over, 12 times a second, arms out at the shoulders; the knees bob on the kick
    const s = Math.floor(t * 12) % 2;
    return { dx: s ? 1 : -1, sq: k < 0.12 ? 1 : 0, eyes: k < 0.3 ? "happy" : "closed", up: [1, 1], legs: s ? [1, 0, 1, 0] : [0, 1, 0, 1] };
  }
  if (k > 1.5) return { dx: Math.round(Math.sin(t * 1.6)), eyes: Math.sin(t * 0.9) > 0.85 ? "closed" : "half", shades: st === "rap" }; // between songs or a quiet bit
  const side = (o.beatNo ?? n) % 2 ? 1 : -1;
  if (st === "rap") { // the head drops hard on the kick and comes back slow, one hand up keeping time
    const nod = k < 0.1 ? 2 : k < 0.22 ? 1 : 0;
    return { sq: nod, dx: k < 0.22 ? 1 : 0, shades: true, eyes: "half", armR: k < 0.3 ? 2 : 1, armL: 0, legs: k < 0.1 ? [0, 0, 0, 1] : [0, 0, 0, 0] };
  }
  if (st === "rock") { // head-banging: a deep squash on the kick, thrown to the other side each time
    const bang = k < 0.08 ? 2 : k < 0.18 ? 1 : 0; // the hand on the far side throws the horns
    return { sq: bang, dx: 2 * side, eyes: bang ? "huff" : "angry", up: side > 0 ? [3, 0] : [0, 3], horns: side > 0 ? -1 : 1 };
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
  const x = B.x0 - 1, w = B.W + 2, y = B.top - (B.big ? 3 : 4), R = (xx, yy, ww, hh, c) => p.rect(xx, yy, ww, hh, c);
  R(x + 3, y - 1, w - 6, 1, CAP.k); // top edge
  R(x + 1, y, w - 2, 1, CAP.k); R(x + 2, y, w - 4, 1, CAP.c); R(x + 4, y, 3, 1, CAP.l);
  R(x, y + 1, w, 2, CAP.k); R(x + 1, y + 1, w - 2, 2, CAP.c); R(x + 3, y + 1, 2, 1, CAP.l);
  R(x, y + 3, w, 1, CAP.k); R(x + 1, y + 3, w - 2, 1, CAP.d); // the band
  R(x + w - 1, y + 2, 6, 1, CAP.k); R(x + w - 1, y + 3, 5, 1, CAP.c); R(x + w, y + 4, 5, 1, CAP.k); // the peak
  p.px(x + (w >> 1), y - 1, CAP.y); // the button on top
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

// ---- the props of the dances the song's name picks, and the club's and rap's extras ----
const PROP = {
  flame: hex("#ffd447"), flameTip: hex("#ff8a2a"), lighter: hex("#c0392b"), metal: hex("#c9c9d1"),
  cloth: hex("#e8202a"), clothDark: hex("#a3141b"), gold: hex("#ffd447"), goldDark: hex("#c79a1e"),
  hood: hex("#22222a"), rim: hex("#6a6a78"), hoodLit: hex("#3a3a48"), code: hex("#3dff6e"), codeHead: hex("#d2ffd9"), lid: hex("#2b2b33"), lidEdge: hex("#55555f"),
  ball: [hex("#ffffff"), hex("#b8c0d0"), hex("#6a7284")], lights: [hex("#ff4fa3"), hex("#4fd8ff"), hex("#ffe14f"), hex("#6dff7a")],
};
// where a raised arm (armUp) ends: the top of its last step
const handOf = (B, side, steps) => ({ x: side < 0 ? B.x0 - 3 - 2 * (steps - 1) : B.x0 + B.W + 2 * (steps - 1), y: B.ey - 1 - 2 * (steps - 1) });
// the hand drawn again over what it holds, so the thing goes into his fist instead of floating over it
const thick = (B) => (B.big ? 4 : B.ew === 3 ? 3 : 2); // how thick a raised arm is
const grip = (p, h, B) => { const n = thick(B); p.rect(h.x, h.y, 3, n, COL.body); p.rect(h.x, h.y + n - 1, 3, 1, COL.shade); };

function lighter(p, B, t) { // in the raised right hand: red body, steel top, a flame that flickers and leans
  const h = handOf(B, 1, 3), x = h.x + 1, y = h.y - 3; // its bottom in his fist
  p.rect(x, y, 2, 4, PROP.lighter); p.rect(x, y - 1, 2, 1, PROP.metal);
  const f = Math.floor(t * 12) % 3, lean = Math.round(-Math.sin(t * 1.4)); // the flame trails the sway
  p.rect(x, y - 3, 2, 2, PROP.flame); p.px(x + (lean > 0 ? 1 : 0), y - 4, PROP.flame);
  if (f) p.px(x + (lean < 0 ? 0 : 1) + lean, y - 5 - (f > 1 ? 1 : 0), PROP.flameTip);
  grip(p, h, B);
}
function tear(p, B, t) { // every 4 s a drop runs down from his left eye
  const u = (t % 4) / 4;
  if (u > 0.5) return;
  const y = B.ey + B.eh + Math.round(u * 14), x = B.slots[0] + (B.ew === 3 ? 1 : 0);
  p.blend(x, y, COL.tear, 1); p.blend(x, y + 1, COL.tearLight, 0.9);
}
function handkerchief(p, B, t) { // whirled in the right hand: a red square that flutters out
  const steps = Math.floor(t * 8) % 2 ? 2 : 3, h = handOf(B, 1, steps), x = h.x + 1, y = h.y - 3, f = Math.floor(t * 8) % 2; // a corner in his fist
  p.rect(x, y, 4, 4, PROP.cloth); p.rect(x, y + 3, 4, 1, PROP.clothDark); p.px(x, y, PROP.clothDark);
  if (f) { p.rect(x + 4, y - 1, 2, 2, PROP.cloth); p.px(x + 6, y - 2, PROP.clothDark); } else { p.rect(x + 4, y + 2, 2, 2, PROP.cloth); p.px(x + 6, y + 3, PROP.clothDark); }
  grip(p, h, B);
}
function snaps(p, B, o, t) { // a finger snap at the left hand on each hi-hat
  const a = o.hats?.[0] ?? 9;
  if (a > 0.12) return;
  const steps = Math.floor(t * 8) % 2 ? 3 : 2, h = handOf(B, -1, steps), k = 1 - a / 0.12;
  for (const [dx, dy] of [[0, -2], [0, -3], [-2, -1], [-3, -1], [-2, -3]]) p.blend(h.x + dx, h.y + dy, COL.white, k);
}
function codeRain(p, t) { // behind him: green columns falling at their own speeds, a bright head and a fading trail
  for (let i = 0; i < 13; i++) {
    const x = -25 + i * 4, v = 14 + ((i * 7) % 11), y = Math.floor(((t * v + i * 13) % 64) - 52);
    p.blend(x, y, PROP.codeHead, 0.9);
    for (let j = 1; j < 8; j++) if ((i + j + Math.floor(t * 6)) % 3) p.blend(x, y - j, PROP.code, 0.7 * (1 - j / 8));
  }
}
function hood(p, B) { // a black hood over his head and down his sides
  const { x0, top, W } = B;
  p.rect(x0 + 2, top - 3, W - 4, 1, PROP.hood); p.rect(x0, top - 2, W, 1, PROP.hood); p.rect(x0 - 1, top - 1, W + 2, 1, PROP.hood);
  const n = B.big ? 11 : 9;
  p.rect(x0 - 1, top, 2, n, PROP.hood); p.rect(x0 + W - 1, top, 2, n, PROP.hood);
  p.rect(x0 + 1, top - 1, W - 2, 1, PROP.hoodLit); // the rim's inner edge
  p.rect(x0 + 2, top - 4, W - 4, 1, PROP.rim); p.px(x0 + 1, top - 3, PROP.rim); p.px(x0 + W - 2, top - 3, PROP.rim); // a grey outline, so it shows on a dark screen
  p.px(x0, top - 2, PROP.rim); p.px(x0 + W - 1, top - 2, PROP.rim); p.rect(x0 - 2, top - 1, 1, n + 1, PROP.rim); p.rect(x0 + W + 1, top - 1, 1, n + 1, PROP.rim);
}
function laptop(p, B, o) { // in front of him on the floor, its lid's back to us; its screen lights his face green
  const k = o.ages?.[0] ?? 9, lw = Math.min(B.big ? 17 : 14, B.W - 2), x = Math.round(B.x0 + B.W / 2 - lw / 2), ly = B.bot - 2; // a low lid: his legs and the bottom of his body, whatever his size
  const a = k < 0.1 ? 0.8 : 0.55, m = B.x0 + (B.W >> 1), y = B.ey + B.eh; // the screen's light: green glints in his eyes, a few specks on his cheeks
  if (B.ex) for (const x of B.ex) p.blend(x + B.ew - 1, B.ey + (B.big ? 0 : 1), PROP.code, a);
  for (const [dx, dy, s] of [[-7, 1, 1], [-6, 2, 0.6], [6, 1, 1], [5, 2, 0.6]]) if (B.H >= 12 || !dy || dy < 2) p.blend(m + dx + (dx < 0 && !B.big ? 1 : 0), y + dy - (B.H < 12 ? 1 : 0), PROP.code, a * s);
  p.rect(x, ly, lw, -1 - ly, PROP.lid); p.rect(x, ly, lw, 1, PROP.lidEdge); p.rect(x - 1, -1, lw + 2, 1, PROP.lidEdge);
  p.px(x + (lw >> 1), ly + 2, k < 0.1 ? PROP.codeHead : PROP.code); // the logo glows on the kick
}
function disco(p, t, o) { // a mirror ball over his head; its lights sweep round over him, bigger on the kick
  const cx = 0, cy = -42, r = 4, f = Math.floor(t * 6);
  p.rect(cx, -50, 1, 4, PROP.ball[2]);
  for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r + 1) p.px(cx + xx, cy + yy, PROP.ball[((xx + yy + f) % 3 + 3) % 3]);
  const big = (o.ages?.[0] ?? 9) < 0.1;
  for (let i = 0; i < 6; i++) {
    const a = t * 1.5 + (i * Math.PI) / 3, x = Math.round(Math.sin(a) * 20), y = Math.round(-22 + Math.cos(a * 1.3) * 12), c = PROP.lights[i % 4];
    p.blend(x, y, c, 0.85);
    if (big) { p.blend(x + 1, y, c, 0.7); p.blend(x, y + 1, c, 0.7); p.blend(x + 1, y + 1, c, 0.5); }
  }
}
function horns(p, B, side) { // \m/ on the raised hand: two fingers up
  const h = handOf(B, side, 3);
  p.rect(h.x, h.y - 3, 1, 3, COL.body); p.rect(h.x + 2, h.y - 3, 1, 3, COL.body); p.px(h.x, h.y - 1, COL.shade);
}
// an alto sax from his mouth down his front, outlined so it reads on his orange; the bell flares out past his right side
const SAX = [
  "kk...........",
  ".oo..........",
  ".ogo.........",
  "..ogo........",
  "..oglo.......",
  "..oglo...oooo",
  "..ogklo.ogggo",
  "..oglo..ogllo",
  "..ogklo.oglo.",
  "..oglo..oglo.",
  "..ogglooggo..",
  "...ogggggo...",
  "....ooooo....",
];
const SAX_PAL = { g: "#e0a526", l: "#ffe08a", o: "#5a3a08", k: "#2a1c08" };
// held at his right side, off his face: the mouthpiece at his cheek, the horn down and out past his side
const saxAt = (B) => ({ x: B.x0 + B.W - 3, y: Math.min(B.top + (B.big ? 9 : 6), -13) }); // -13: its bend on the floor
function sax(p, B) { // his right nub drawn again over the horn: he holds it
  const m = saxAt(B);
  p.sprite(SAX, SAX_PAL, m.x, m.y);
  nub(p, B, 1);
}
function chain(p, B) { // a gold chain round his neck, a pendant hanging in the middle
  const { x0, W } = B, m = x0 + (W >> 1), y = B.ey + B.eh + (B.ew === 3 ? -1 : 1);
  p.line(x0 + 5, y + 1, m - 1, y + 3, PROP.gold); p.line(m + 1, y + 3, x0 + W - 6, y + 1, PROP.gold);
  p.rect(m - 1, y + 3, 2, 2, PROP.gold); p.px(m, y + 4, PROP.goldDark);
}

function antenna(p, B, o) { // a wire up from the middle of his head, its light red, white on the kick
  const x = B.x0 + (B.W >> 1), y = B.top - 1, on = (o.ages?.[0] ?? 9) < 0.15;
  p.rect(x, y - 3, 1, 3, PROP.metal); p.px(x, y, PROP.lidEdge);
  p.rect(x - 1, y - 5, 2, 2, on ? COL.white : PROP.cloth); p.px(x - 1, y - 5, on ? COL.white : PROP.flameTip);
}
// a brown cowboy hat, worn instead of his outfit, the brim curling up at both ends
const HAT_K = ["......kkkkkkkk......", ".....kbbbbbbbbk.....", ".....kbblbbbbbk.....", ".....kyyyyyyyyk.....", "kk..kbbbbbbbbbbk..kk", ".kbbbbbbbbbbbbbbbbk.", "..kkkkkkkkkkkkkkkk.."];
const HAT_K_PAL = { k: "#3a2210", b: "#9a6234", l: "#c58a52", y: "#e8c25a" };
function cowboyHat(p, B) {
  const o = OUTFITS.cowboy;
  if (B.big) p.sprite(o.rows2, o.pal, B.x0 + ((B.W - o.rows2[0].length) >> 1), B.top - o.rows2.length + o.ov2); // the big head takes the big hat
  else p.sprite(HAT_K, HAT_K_PAL, B.x0 + ((B.W - 20) >> 1), B.top - HAT_K.length + 1);
}
// props.js draws in 0xrrggbb
const R24 = (p) => (x, y, w, h, c) => p.rect(x, y, w, h, hex(c.toString(16).padStart(6, "0")));
function fan(p, B, t) { // stripes on his cheeks, the flare in his fist or the scarf over his head
  const y = B.ey + B.eh - 2, R = R24(p), w = B.ew;
  for (const x of [B.slots[0] - w - 1, B.slots[1] + w + 1]) { R(x, y, w, 1, SARI); R(x, y + 1, w, 1, LACI); }
  if (!scarfUp(t)) { const h = handOf(B, 1, 3); flare(R, h.x + 1, h.y + 1, t); return grip(p, h, B); }
  const l = handOf(B, -1, 3), r = handOf(B, 1, 3);
  banner(R, l.x + 2, r.x, B.top - 9);
  for (const h of [l, r]) p.rect(h.x, B.top - 6, 3, h.y - B.top + 7, COL.body); // the arms, up to the scarf
}
const ROPE = { lit: hex("#f2dc9a"), near: hex("#c9a46a"), far: hex("#8a6a40") };
function lasso(p, B, t) { // a loop of rope whirling over his head from the raised hand, its near side brighter
  const h = handOf(B, 1, 3), cx = B.x0 + (B.W >> 1) + 3, cy = B.top - (B.big ? 13 : 11), rx = 10, ry = 3, spin = t * 9;
  p.line(h.x + 1, h.y - 1, cx + rx - 2, cy + 1, ROPE.near);
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2, x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
    const lit = ((a - spin) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) < 1.2; // the stretch the eye follows round
    p.px(x, y, lit ? ROPE.lit : Math.sin(a) > 0 ? ROPE.near : ROPE.far);
  }
  grip(p, h, B);
}
// an anchovy (hamsi), head to the left: it leaps past him on each kick, right to left over his head
const HAMSI = [".bbbb.b", "sksssss", ".ssss.s"], HAMSI_PAL = { b: "#5f7fa6", s: "#cfdbe6", k: "#14141c" };
function hamsi(p, B, o) {
  (o.ages || []).forEach((a, i) => {
    if (a >= 0.8 || i > 1) return;
    const u = a / 0.8, x = Math.round(16 - u * 36), y = Math.round(B.top - 4 - Math.sin(Math.PI * u) * 12);
    p.sprite(HAMSI, HAMSI_PAL, x, y);
  });
}

// a nub raised high (zeybek, the waltz's lead hand): out of his side and up and away in 2-px steps, a V, so it reads
// as an arm (straight up off the top corner it read as an antenna); steps: how many
function armUp(p, B, side, steps) {
  for (let i = 0; i < steps; i++) {
    const x = side < 0 ? B.x0 - 3 - 2 * i : B.x0 + B.W + 2 * i, y = B.ey - 1 - 2 * i;
    p.rect(x, y, 3, thick(B), COL.body); p.rect(x, y + thick(B) - 1, 3, 1, COL.shade);
  }
}

export function draw(p, t, o = {}) {
  const st = o.style, rap = st === "rap", own = !o.travel; // a travelling dance keeps his own look
  const P = pose(t, o);
  if (own && st === "hacker") codeRain(p, t);
  if (own && st === "edm") disco(p, t, o); // behind him, so its lights never sit on his face
  const holigan = own && st === "holigan";
  if (holigan) smoke(R24(p), t);
  groundShadow(p, P.y || 0);
  const up = P.up || [];
  const hatted = rap || (own && (st === "hacker" || st === "kovboy" || st === "robot")); // these wear their own on the head
  // past one step the raised arm takes the place of the resting one, which at one step is just held higher (the little one's is only a stub: both)
  const lift = (n, rest) => (!n ? rest : o.stage === 0 || n === 1 ? 2 : null), high = (n) => n > (o.stage === 0 ? 0 : 1);
  const B = drawClawd(p, { ...P, armL: lift(up[0], P.armL), armR: lift(up[1], P.armR), outfit: hatted ? null : holigan ? (scarfUp(t) ? null : "fener") : o.outfit, stage: o.stage });
  if (high(up[0])) armUp(p, B, -1, up[0]);
  if (high(up[1])) armUp(p, B, 1, up[1]);
  if (rap) { cap(p, B); chain(p, B); }
  if (st === "edm") sparks(p, B, o);
  if (holigan) return fan(p, B, t); // no notes: the smoke fills the air
  if (own && P.horns) horns(p, B, P.horns);
  if (own && st === "sax") sax(p, B);
  if (own && st === "efkar") { lighter(p, B, t); tear(p, B, t); }
  if (own && st === "robot") antenna(p, B, o);
  if (own && st === "kovboy") { cowboyHat(p, B); lasso(p, B, t); return; } // no notes: the rope fills the air over him
  if (own && st === "horon") { hamsi(p, B, o); return; } // the anchovies are its notes
  if (own && st === "halay") { handkerchief(p, B, t); snaps(p, B, o, t); return; } // no notes: they hid the handkerchief
  if (own && st === "hacker") { hood(p, B); laptop(p, B, o); return; } // the code rain is his music
  (o.ages || []).forEach((a, i) => { // a note per recent beat, drifting up and fading, left and right in turn
    if (a >= NOTE_LIFE) return;
    const right = ((o.beatNo ?? 0) - i) % 2 === 0, bell = own && st === "sax" ? saxAt(B) : null; // the sax's notes rise out of its bell
    const x = bell ? bell.x + 10 + Math.round(a * 6) : (right ? B.x0 + B.W + 2 : B.x0 - 6) + Math.round(Math.sin(a * 6));
    const y = bell ? bell.y + 1 - Math.round(a * 12) : B.top - 4 - Math.round(a * 10);
    const c = right ? COL.spark : COL.tearLight, k = Math.min(1, 1.8 * (1 - a / NOTE_LIFE)); // full colour most of the way, then fade
    NOTE.forEach((r, j) => [...r].forEach((ch, xx) => ch === "#" && p.blend(x + xx, y + j, c, k)));
  });
}
