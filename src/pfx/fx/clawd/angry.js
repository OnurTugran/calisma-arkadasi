// Claude, furious: flushes red on every heartbeat, judders and stomps, brows down, an anger mark throbbing,
// steam jetting off the top corners. Steam and the anger mark use the technique of status/rage.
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
const RED = ["#4a0612", "#c81828", "#ff3040", "#ffb0a0"].map(hex), STEAM = hex("#f2e8ee"), WHITE = hex("#ffffff");

export function draw(p, t, o) {
  const b = beat(t), sL = since(t, LUB), sD = since(t, DUB);
  const thud = sL < 0.1 || sD < 0.1, dx = thud ? (sL < 0.05 || (sD < 0.1 && sD >= 0.05) ? 1 : -1) : 0;
  const legs = sL < 0.1 ? [0, 0, 0, 0] : sD > D - 0.1 ? [0, 0, 1, 1] : sL > D - 0.1 || sD < 0.1 ? [0, 0, 0, 0] : sD > D - 0.2 ? [0, 0, 1, 1] : [1, 1, 0, 0];
  groundShadow(p, 0);
  const B = drawClawd(p, { dx, sq: thud ? 1 : 0, eyes: "angry", tint: Math.min(1, 0.45 + 0.55 * b), legs, armL: thud ? 2 : 0, armR: thud ? 2 : 0, outfit: o.outfit, stage: o.stage });
  // the anger mark at the top right corner: big on the lub, small on the dub
  const big = sL < 0.12;
  icon(p, B.x0 + B.W + 1, B.top - 2, 5, MARK[big ? 1 : 0], RED);
  p.glow(B.x0 + B.W + 1, B.top - 2, 7, RED[2], 0.2 + 0.4 * b);
  // steam jetting off the head after each beat
    for (const [at, n, power] of [[LUB + 0.03, 6, 1], [DUB + 0.03, 4, 0.75]])
    for (const side of [-1, 1])
      for (let i = 0; i < n; i++) {
        const age = since(t, at + i * 0.02), life = 0.3 + 0.15 * rand(i, side, 3);
        if (age >= life) continue;
        const u = age / life, ang = -Math.PI / 2 + side * (0.45 + 0.25 * rand(i, side, 5)), sp = (60 + 30 * rand(i, side, 7)) * power;
        const x = side * (B.W / 2 - 3) + Math.cos(ang) * travel(sp, 0, 7, age), y = B.top + Math.sin(ang) * travel(sp, 0, 7, age) - 6 * age;
        const rad = (0.8 + 2.4 * Math.sqrt(u)) * (0.8 + 0.4 * rand(i, side, 9)), k = Math.min(1, u * 10) * Math.pow(1 - u, 2);
        p.disc(x, y, rad, STEAM, 0.75 * k);
        p.disc(x - rad * 0.2, y - rad * 0.25, rad * 0.6, WHITE, 0.6 * k);
      }
  // a red flush of light round the body on the beat
  p.glow(0, B.top + 6, 22, RED[2], 0.08 + 0.3 * b);
}
