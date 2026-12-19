// The ASCII creatures' window: the whole work area, see-through and click-through (main.rs ascii_overlay).
// It only draws: the main page runs the raid (logic.js raidStep) and sends "ascii" each frame, in physical screen px:
// { on, ox, oy (this window's corner), sf, px (portal x), side, phase, y (their floor), creatures: [{ x, kind }],
//   hit: s since he last kicked them, fight: s since he was dragged through (null before) }
const T = window.__TAURI__, cv = document.getElementById("c"), ctx = cv.getContext("2d");
let st = null, fade = 0, gate = 0; // gate: how far open the portal is, 0..1
T.event.listen("ascii", (e) => { st = e.payload; });
const fit = () => { cv.width = Math.round(innerWidth * devicePixelRatio); cv.height = Math.round(innerHeight * devicePixelRatio); };
addEventListener("resize", fit); fit();

// five kinds (logic.js RAID_KINDS), two frames each (legs), drawn bottom line on their floor; kicked, the eyes go x_x
const KINDS = [
  [["{@_@}", " /  \\"], ["{@_@}", "  /\\ "]],
  [["[>_<]", " d  b"], ["[>_<]", "  db "]],
  [["<°o°>", " ^  ^"], ["<°o°>", "  ^^ "]],
  [["(¬_¬)", " |  |"], ["(¬_¬)", "  || "]],
  [["|•_•|", " L  J"], ["|•_•|", "  LJ "]],
];
const dazed = (face) => face[0] + "x_x" + face[4], panic = (face) => face[0] + "O_O" + face[4];
// inside the portal: a cartoon dust-up, a ball of glyphs with fight words popping out of it, a creature now and then
// thrown out of it dazed and back in; it shrinks away over the last half second
const WORDS = ["POW!", "BAM!", "#$%&!", "KAPOW", "ZAP!", "@#!"];
function fight(px, y, f, side, s, sf) {
  const k = Math.max(0, Math.min(1, (3 - s) / 0.5)), cx = px - side * f * 6, cy = y - f * 3, r = f * 2.4 * k;
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, d = r * Math.sqrt(Math.random());
    ctx.globalAlpha = fade * (0.4 + 0.6 * Math.random());
    text(NOISE[(Math.random() * NOISE.length) | 0], cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7);
  }
  ctx.globalAlpha = fade;
  const w = Math.floor(s * 4); // a new word every quarter second, somewhere on the cloud's rim
  if (k > 0.3) { const a = w * 2.4; ctx.fillStyle = "#fff36a"; text(WORDS[w % WORDS.length], cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.6); ctx.fillStyle = GREEN; }
  const toss = (s * 1.3) % 1; // one of them flung out in an arc, dazed, and diving back
  if (k > 0) { // legs and all, in a high arc out and back, fading with the cloud
    ctx.globalAlpha = fade * k;
    const kd = KINDS[Math.floor(s * 1.3) % KINDS.length][0], x = cx - side * Math.sin(toss * Math.PI) * f * 7, yy = cy + f - Math.sin(toss * Math.PI) * f * 3;
    text(dazed(kd[0]), x, yy - f); text(kd[1], x, yy);
    ctx.globalAlpha = fade;
  }
}
const NOISE = "#@%&*$01ASCII<>/\\|{}[]";
const GREEN = "#7dff6a", DARK = "rgba(6, 20, 8, 0.9)";

function text(s, x, y) { ctx.strokeText(s, x, y); ctx.fillText(s, x, y); }
function draw(ms) {
  ctx.clearRect(0, 0, cv.width, cv.height);
  fade = st?.on ? Math.min(1, fade + 0.05) : Math.max(0, fade - 0.05);
  if (st && fade > 0) {
    const f = Math.round(14 * st.sf), y = st.y - st.oy, t = ms / 1000;
    ctx.font = `bold ${f}px Consolas, "Courier New", monospace`;
    ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(2, f / 5); ctx.strokeStyle = DARK; ctx.fillStyle = GREEN;
    // the portal: a flickering wall of glyphs on the screen's edge, the height of a few of them; it closes when they are done
    gate = st.phase === "done" ? Math.max(0, gate - 0.06) : Math.min(1, gate + 0.06); // opens and shuts over ~0.3 s, from the floor up
    const px = st.px - st.ox - st.side * f * 1.2;
    for (let row = 0; row < Math.ceil(9 * gate); row++) for (let col = 0; col < 3; col++) {
      if (Math.random() < 0.25) continue;
      ctx.globalAlpha = fade * (0.35 + 0.65 * Math.random());
      text(NOISE[(Math.random() * NOISE.length) | 0], px + st.side * col * f * 0.7, y - row * f);
    }
    ctx.globalAlpha = fade;
    if (st.phase === "gone" && st.fight != null && st.fight < 3) fight(st.px - st.ox, y, f, st.side, st.fight, st.sf);
    else st.creatures.forEach((c, i) => {
      const k = KINDS[c.kind % KINDS.length][Math.floor(t * 6 + i) % 2], x = c.x - st.ox, hop = Math.floor(t * 6 + i) % 2 ? 0 : Math.round(st.sf);
      // kicked: dazed a moment; running home after the last kick, in a panic
      text(k[1], x, y); text(st.hit < 0.4 ? dazed(k[0]) : st.phase === "flee" ? panic(k[0]) : k[0], x, y - f - hop);
    });
    ctx.globalAlpha = 1;
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
