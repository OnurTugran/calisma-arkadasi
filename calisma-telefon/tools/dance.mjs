// A look at the music dance: rows calm / lively / quiet, 6 moments after a beat, 6x -> tools/dance.png
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createFrame, clearFrame, createFx, composite } from "../../src/pfx/core/index.js";
import * as danceFx from "../../src/pfx/fx/clawd/dance.js";
import { encodePNG } from "../../pixelfx/tools/lib/png.mjs";

const S = 5, ks = [0.02, 0.1, 0.18, 0.3, 0.5, 0.9], rows = [[0.3, 3], [0.9, 3], [0.5, null]], W = ks.length * 56 * S, H = rows.length * 56 * S, img = new Uint8ClampedArray(W * H * 4);
for (let i = 0; i < W * H; i++) img.set([24, 24, 24, 255], i * 4);
rows.forEach(([energy, beatNo], r) => ks.forEach((k, c) => {
  const fx = createFx(danceFx, { x: 28, y: 50, stage: 1, energy, beatNo, ages: beatNo == null ? [] : [k, k + 0.45, k + 0.9] });
  fx.update(1 + c * 0.3);
  const f = createFrame(56, 56), px = new Uint8ClampedArray(56 * 56 * 4); clearFrame(f); fx.draw(f); composite(f, px, null);
  for (let y = 0; y < 56 * S; y++) for (let x = 0; x < 56 * S; x++) {
    const s = (Math.floor(y / S) * 56 + Math.floor(x / S)) * 4, a = px[s + 3] / 255, d = ((r * 56 * S + y) * W + c * 56 * S + x) * 4;
    for (let q = 0; q < 3; q++) img[d + q] = px[s + q] * a + img[d + q] * (1 - a);
  }
}));
writeFileSync(join(dirname(fileURLToPath(import.meta.url)), "dance.png"), encodePNG(W, H, img));
