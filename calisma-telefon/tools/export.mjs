// Exports Claude's loops, one strip per face x stage x outfit, drawn by the desktop app's own pfx code,
// into the Android app's assets: app/src/main/assets/clawd/<face>_<stage>_<outfit>.png (F frames of 56x56 side by side, transparent).
// The app plays a strip over the loop's own length (Store.periodMs must match the fx durations).
//   node tools/export.mjs            all
//   node tools/export.mjs montage    also writes montage.png (every face, stage 1, no outfit) to look at
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createFrame, clearFrame, createFx, composite } from "../../src/pfx/core/index.js";
import * as moodFx from "../../src/pfx/fx/clawd/mood.js";
import * as happyFx from "../../src/pfx/fx/clawd/happy.js";
import * as angryFx from "../../src/pfx/fx/clawd/angry.js";
import * as detectiveFx from "../../src/pfx/fx/clawd/detective.js";
import { OUTFITS } from "../../src/pfx/fx/clawd/_outfits.js";
import { encodePNG } from "../../pixelfx/tools/lib/png.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, "../app/src/main/assets/clawd");
// every face logic.js faceOf / flashes can give
export const FACES = ["normal", "focus", "hop", "starry", "cool", "love", "laugh", "cry", "sad", "shy", "surprised", "sleepy", "sulk", "angry", "detective", "dizzy", "worry"];
export const F = 8; // frames per loop
const AT = 0.3; // the moment used for the icon and the montage

function still(face, stage, outfit, at = AT) {
  const o = { x: 28, y: 50, outfit, stage };
  const fx = face === "hop" ? createFx(happyFx, o) : face === "angry" ? createFx(angryFx, o) : face === "detective" ? createFx(detectiveFx, o) : createFx(moodFx, { ...o, mood: face });
  fx.update((fx.meta.duration ?? 1) * at);
  const frame = createFrame(56, 56), rgba = new Uint8ClampedArray(56 * 56 * 4);
  clearFrame(frame); fx.draw(frame); composite(frame, rgba, null);
  return rgba;
}

mkdirSync(OUT, { recursive: true });
const outfits = [null, ...Object.keys(OUTFITS)];
let n = 0;
for (const face of FACES) for (const stage of [0, 1, 2]) for (const outfit of outfits) {
  const strip = new Uint8ClampedArray(56 * F * 56 * 4);
  for (let f = 0; f < F; f++) { const px = still(face, stage, outfit, f / F); for (let y = 0; y < 56; y++) strip.set(px.subarray(y * 56 * 4, (y + 1) * 56 * 4), (y * 56 * F + f * 56) * 4); }
  writeFileSync(join(OUT, `${face}_${stage}_${outfit ?? "none"}.png`), encodePNG(56 * F, 56, strip));
  n++;
}
console.log(`${n} strips of ${F} -> ${OUT}`);

{ // the launcher icon: Claude at stage 1 on a dark square, 4x, cut to the 48x48 middle of the frame
  const px = still("normal", 1, null), S = 4, C = 48, ox = 4, oy = 6, W = C * S, img = new Uint8ClampedArray(W * W * 4);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const s = ((oy + Math.floor(y / S)) * 56 + ox + Math.floor(x / S)) * 4, a = px[s + 3] / 255, d = (y * W + x) * 4;
    img.set([px[s] * a + 30 * (1 - a), px[s + 1] * a + 31 * (1 - a), px[s + 2] * a + 36 * (1 - a), 255], d);
  }
  const res = join(HERE, "../app/src/main/res/drawable-nodpi");
  mkdirSync(res, { recursive: true });
  writeFileSync(join(res, "icon.png"), encodePNG(W, W, img));
}

if (process.argv.includes("montage")) { // 6 columns, 3x scale, on the widget's dark ground
  const cols = 6, rows = Math.ceil(FACES.length / cols), S = 3, W = cols * 56 * S, H = rows * 56 * S, img = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) img.set([30, 30, 34, 255], i * 4);
  FACES.forEach((face, k) => {
    const px = still(face, 1, null), ox = (k % cols) * 56 * S, oy = Math.floor(k / cols) * 56 * S;
    for (let y = 0; y < 56 * S; y++) for (let x = 0; x < 56 * S; x++) {
      const s = (Math.floor(y / S) * 56 + Math.floor(x / S)) * 4, a = px[s + 3] / 255, d = ((oy + y) * W + ox + x) * 4;
      for (let c = 0; c < 3; c++) img[d + c] = px[s + c] * a + img[d + c] * (1 - a);
    }
  });
  writeFileSync(join(HERE, "montage.png"), encodePNG(W, H, img));
  console.log("montage.png");
}
