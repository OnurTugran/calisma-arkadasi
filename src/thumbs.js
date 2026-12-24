// Odam's picture tiles: the character wearing an outfit (cut to head and shoulders), the wheel's 11 px sprites, and the tile grid itself.
import { createFrame, createFx, composite } from "./pfx/core/index.js";
import * as moodFx from "./pfx/fx/clawd/mood.js";
import { turtle } from "./turtle.js";
import { icon } from "./wheel.js";

const blank = (n) => { const c = document.createElement("canvas"); c.width = c.height = n; c.setAttribute("aria-hidden", "true"); return c; };

/** 56 px canvas: a 28 px square of the 56 px frame at 2x */
export function wearing(pet, stage, outfit) {
  const full = blank(56), f = full.getContext("2d"), img = f.createImageData(56, 56);
  if (pet === "turtle") turtle(img.data, "normal", stage, outfit, 0, 1, "clear");
  else {
    const frame = createFrame(56, 56), fx = createFx(moodFx, { x: 28, y: 50, outfit, stage, mood: "normal" });
    fx.update(0); fx.draw(frame); composite(frame, img.data, null);
  }
  f.putImageData(img, 0, 0);
  const neck = ["fener", "scarf", "bow"].includes(outfit); // worn low: the cut goes down to the feet, or it falls outside
  const [x, y] = pet === "turtle" ? [24, neck ? 22 : 14] : [14, neck ? 24 : [22, 19, 18][stage]];
  const c = blank(56), g = c.getContext("2d");
  g.imageSmoothingEnabled = false; g.drawImage(full, x, y, 28, 28, 0, 0, 56, 56);
  return c;
}
export function sprite(id) {
  const c = blank(33);
  if (id) icon(c.getContext("2d"), id, 0, 0, 3);
  return c;
}

/** fill a grid only when key changed, keeping keyboard focus on the same place */
export function tiles(box, key, make) {
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  const at = [...box.children].indexOf(document.activeElement);
  box.replaceChildren(...make());
  box.children[at]?.focus({ preventScroll: true });
}
/** one tile; line is its full description, shown in the grid's caption on hover, focus and click */
export function tile({ pic, name, sub, line, cap, pressed, off, look = "", onClick }) {
  const b = document.createElement("button");
  b.type = "button"; b.className = "tile " + look; b.append(pic);
  for (const [text, cls] of [[name, "name"], [sub, "sub"]]) if (text) { const s = document.createElement("span"); s.className = cls; s.textContent = text; b.append(s); }
  b.setAttribute("aria-label", line); b.setAttribute("aria-pressed", String(!!pressed));
  if (off) b.setAttribute("aria-disabled", "true");
  const show = () => { cap.textContent = line; }, rest = () => { cap.textContent = cap.dataset.base || ""; };
  b.onmouseenter = b.onfocus = show; b.onmouseleave = b.onblur = rest;
  b.onclick = () => { show(); if (!off) onClick(); };
  return b;
}
