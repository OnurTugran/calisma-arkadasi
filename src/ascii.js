// The ASCII creatures' window: the whole work area, see-through and click-through (main.rs ascii_overlay).
// It only draws: the main page runs the raid (logic.js raidStep) and sends "ascii" each frame, in physical screen px:
// { on, ox, oy (this window's corner), sf, px (portal x), side, phase, y (their floor), creatures: [{ x, kind }] }
const T = window.__TAURI__, cv = document.getElementById("c"), ctx = cv.getContext("2d");
let st = null, fade = 0;
T.event.listen("ascii", (e) => { st = e.payload; });
const fit = () => { cv.width = Math.round(innerWidth * devicePixelRatio); cv.height = Math.round(innerHeight * devicePixelRatio); };
addEventListener("resize", fit); fit();

// three kinds, two frames each (legs), drawn bottom line on their floor
const KINDS = [
  [["{@_@}", " /  \\"], ["{@_@}", "  /\\ "]],
  [["[>_<]", " d  b"], ["[>_<]", "  db "]],
  [["<°o°>", " ^  ^"], ["<°o°>", "  ^^ "]],
];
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
    const open = st.phase === "done" ? 0 : 1, px = st.px - st.ox - st.side * f * 1.2;
    ctx.globalAlpha = fade * open;
    for (let row = 0; row < 9; row++) for (let col = 0; col < 3; col++) {
      if (Math.random() < 0.25) continue;
      ctx.globalAlpha = fade * open * (0.35 + 0.65 * Math.random());
      text(NOISE[(Math.random() * NOISE.length) | 0], px + st.side * col * f * 0.7, y - row * f);
    }
    ctx.globalAlpha = fade;
    st.creatures.forEach((c, i) => {
      const k = KINDS[c.kind % KINDS.length][Math.floor(t * 6 + i) % 2], x = c.x - st.ox, hop = Math.floor(t * 6 + i) % 2 ? 0 : Math.round(st.sf);
      text(k[1], x, y); text(k[0], x, y - f - hop);
    });
    ctx.globalAlpha = 1;
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
