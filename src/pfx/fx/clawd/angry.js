// Claude, furious: flushes red on every heartbeat, judders and stomps, brows down, an anger mark throbbing,
// steam puffing off the top corners in hard pixels (no blur, no glow). The anger mark uses the technique of status/rage.
import { rand, hex } from "../../core/index.js";
import { icon, bitmap, travel } from "../status/_lib.js";
import { drawClawd, groundShadow } from "./_body.js";

export const meta = {
  name: "Clawd angry",
  desc: "The Claude mascot loses its temper: it flushes red and judders on every heartbeat, stomps, scowls under dark brows, an anger mark throbs and steam jets off its head.",
  tags: ["clawd", "character", "angry", "rage", "loop"],
  size: [56, 56],
  origin: [28, 52],
  duration: 1.2,
  loop: true,
  fps: 12,
  bg: "dark",
  options: { steam: "#f2e8ee", seed: 1 },
};

const D = meta.duration, LUB = 0.05, DUB = 0.45;
const since = (t, at) => (((t - at) % D) + D) % D;
const pulse = (t, at, w) => Math.exp(-((Math.min(since(t, at), D - since(t, at)) / w) ** 2));
const beat = (t) => pulse(t, LUB, 0.08) + 0.7 * pulse(t, DUB, 0.08);
const MARK = [
  bitmap(["..#.#..", "..#.#..", "##...##", ".......", "##...##", "..#.#..", "..#.#.."]),
  bitmap(["...#.#...", "...#.#...", "..##.##..", "###...###", ".........", "###...###", "..##.##..", "...#.#...", "...#.#..."]),
];
const RED = ["#4a0612", "#c81828", "#ff3040", "#ffb0a0"].map(hex), STEAM = hex("#b9aeb8"), WHITE = hex("#ffffff");

export function draw(p, t, o) {
  const b = beat(t), sL = since(t, LUB), sD = since(t, DUB);
  const thud = sL < 0.1 || sD < 0.1, dx = thud ? (sL < 0.05 || (sD < 0.1 && sD >= 0.05) ? 1 : -1) : 0;
  const legs = sL < 0.1 ? [0, 0, 0, 0] : sD > D - 0.1 ? [0, 0, 1, 1] : sL > D - 0.1 || sD < 0.1 ? [0, 0, 0, 0] : sD > D - 0.2 ? [0, 0, 1, 1] : [1, 1, 0, 0];
  groundShadow(p, 0);
  const B = drawClawd(p, { dx, sq: thud ? 1 : 0, eyes: "angry", tint: Math.min(1, 0.45 + 0.55 * b), legs, armL: thud ? 2 : 0, armR: thud ? 2 : 0, outfit: o.outfit, stage: o.stage });
  // the anger mark up off the top right corner, clear of the steam: it pops up a pixel on the lub
  // (always the big one: the small one's outline closes up into a ring)
  icon(p, B.x0 + B.W + 5, B.top - 8 - (sL < 0.12 ? 1 : 0), 5, MARK[1], RED);
  // steam jetting off the head after each beat: hard pixel puffs, no blur, that grow, rise and break up
  for (const [at, n, power] of [[LUB + 0.03, 4, 1], [DUB + 0.03, 3, 0.75]])
    for (const side of [-1, 1])
      for (let i = 0; i < n; i++) {
        const age = since(t, at + i * 0.04), life = 0.3 + 0.15 * rand(i, side, 3);
        if (age >= life) continue;
        const u = age / life, ang = -Math.PI / 2 + side * (0.05 + 0.15 * rand(i, side, 5)), sp = (60 + 30 * rand(i, side, 7)) * power;
        const x = side * (B.W / 2 - 4) + Math.cos(ang) * travel(sp, 0, 7, age), y = B.top + Math.sin(ang) * travel(sp, 0, 7, age) - 6 * age;
        puff(p, x, y, u < 0.15 ? 0 : u < 0.4 ? 1 : u < 0.7 ? 2 : 3, side);
      }
}

// a steam puff, one of four steps: a spark, a small cloud, a full cloud, then shrinking away to two loose pixels
const PUFF = [["w"], [".w.", "wss", ".s."], [".ww.", "wwss", "wsss", ".ss."], ["s..", "..s"]];
function puff(p, x, y, k, side) {
  const rows = PUFF[k], h = rows.length, w = rows[0].length, X = Math.round(x - w / 2), Y = Math.round(y - h / 2);
  rows.forEach((r, j) => [...r].forEach((ch, i) => ch !== "." && p.px(X + (side < 0 ? w - 1 - i : i), Y + j, ch === "w" ? WHITE : STEAM)));
}
