// A look at the reading pose: stages 0-2, 4 moments each, 6x, on the ASCII-ish cream ground -> tools/focus.png
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createFrame, clearFrame, createFx, composite } from "../../pixelfx/src/core/index.js";
import * as moodFx from "../../pixelfx/src/fx/clawd/mood.js";
import { encodePNG } from "../../pixelfx/tools/lib/png.mjs";

const S = 6, ts = [0.1, 0.45, 0.65, 0.88], W = ts.length * 56 * S, H = 3 * 56 * S, img = new Uint8ClampedArray(W * H * 4);
for (let i = 0; i < W * H; i++) img.set([233, 230, 218, 255], i * 4);
for (let st = 0; st < 3; st++) ts.forEach((u, k) => {
  const fx = createFx(moodFx, { x: 28, y: 50, stage: st, mood: "focus" }); fx.update(u * fx.meta.duration);
  const f = createFrame(56, 56), px = new Uint8ClampedArray(56 * 56 * 4); clearFrame(f); fx.draw(f); composite(f, px, null);
  for (let y = 0; y < 56 * S; y++) for (let x = 0; x < 56 * S; x++) {
    const s = (Math.floor(y / S) * 56 + Math.floor(x / S)) * 4, a = px[s + 3] / 255, d = ((st * 56 * S + y) * W + k * 56 * S + x) * 4;
    for (let c = 0; c < 3; c++) img[d + c] = px[s + c] * a + img[d + c] * (1 - a);
  }
});
writeFileSync(join(dirname(fileURLToPath(import.meta.url)), "focus.png"), encodePNG(W, H, img));
