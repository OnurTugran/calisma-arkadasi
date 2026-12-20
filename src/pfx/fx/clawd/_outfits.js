// Outfits for the Claude mascot: pixel sprites placed on the body's top edge.
// ov = how many rows sink into the body; dx = offset from the body's left edge (default: centred on the 18-px body).
// y: worn lower down instead (rows from the body's top); draw(p, x0, top, W, H): drawn to fit the body instead of rows.
import { hex } from "../../core/index.js";
export const OUTFITS = {
  frog: { name: "Kurbağa şapkası", ov: 2, rows: [
    "...oooo......oooo...",
    "..owwwwo....owwwwo..",
    "..owwkko....owwkko..",
    "..oggggoooooogggggo.",
    ".ogggggggggggggggggo",
    "oglggggggggggggggggo",
    "oooooooooooooooooooo",
  ], pal: { o: "#2f5d2a", g: "#6cc24a", l: "#a8e07a", w: "#ffffff", k: "#1a1210" } },
  strawberry: { name: "Çilek şapkası", ov: 2, rows: [
    ".........s..........",
    "......LL.s.LL.......",
    ".....LLLLLLLLL......",
    "....orrrrrrrrrrro...",
    "...orryrrrrryrrrro..",
    "..orrrrrryrrrrrrrro.",
    ".orryrrrrrrrryrrrrro",
    "oooooooooooooooooooo",
  ], pal: { o: "#9e1f3a", r: "#ff4f6b", y: "#ffe9a8", L: "#4fae4a", s: "#2f6d2a" } },
  cat: { name: "Kedi kulaklı bere", ov: 2, rows: [
    "..oo............oo..",
    "..opo..........opo..",
    "..oppo........oppo..",
    "..obbboooooooobbbo..",
    ".obbbbbbbbbbbbbbbbo.",
    ".olbbbbbbbbbbbbbbbo.",
    "oRRRRRRRRRRRRRRRRRRo",
    "oRrRrRrRrRrRrRrRrRRo",
    "oooooooooooooooooooo",
  ], pal: { o: "#5b3f78", b: "#c9a6ff", l: "#ece0ff", p: "#ff9ccb", R: "#a985e6", r: "#8f6bd0" } },
  party: { name: "Parti şapkası", ov: 0, dx: 9, rows: [
    "...w...",
    "..wWw..",
    "...p...",
    "..ppy..",
    "..yyp..",
    ".ppyyp.",
    ".yyppy.",
    "ppyyppy",
    "yyppyyp",
  ], pal: { p: "#ff6fae", y: "#ffd84a", w: "#ffffff", W: "#ffe0f0" } },
  crown: { name: "Taç", ov: 0, dx: 3, rows: [
    "y.....y.....y",
    "yy...yyy...yy",
    "yyyyyyyyyyyyy",
    "yryyybyyyyryy",
    "ddddddddddddd",
  ], pal: { y: "#ffd447", d: "#c9921f", r: "#ff4f6b", b: "#4fb6ff" } },
  grad: { name: "Mezuniyet kepi", ov: 1, rows: [
    "......kkkkkkkk......",
    "..kkkkKKKKKKKKkkkk..",
    "kkKKKKKKKyyKKKKKKKkk",
    "..kkkkKKKKKKKKkkkky.",
    "....kkkkkkkkkkkk..y.",
    "....kKKKKKKKKKKk..y.",
    "....kkkkkkkkkkkk.yyy",
  ], pal: { k: "#1a1a24", K: "#3a3a52", y: "#ffd447" } },
  headphones: { name: "Kulaklık", ov: 7, dx: -2, rows: [
    "......kkkkkkkkkk......",
    "....kkmmmmmmmmmmkk....",
    "...km............mk...",
    "..km..............mk..",
    "..km..............mk..",
    ".kkkk............kkkk.",
    ".kcck............kcck.",
    ".kcck............kcck.",
    ".kcck............kcck.",
    ".kkkk............kkkk.",
  ], pal: { k: "#1a1a24", m: "#5a5a7a", c: "#ff6fae" } },
  flowers: { name: "Çiçek tacı", ov: 1, rows: [
    ".ppp..www..ppp..www.",
    ".pyp..wyw..pyp..wyw.",
    ".pppLLwwwLLpppLLwwwL",
    "..LL.....L.....L....",
  ], pal: { p: "#ff8fc0", w: "#ffffff", y: "#ffd447", L: "#4fae4a" } },
  mushroom: { name: "Mantar şapkası", ov: 2, dx: -2, rows: [
    ".......oooooooo.......",
    ".....oorrwwrrrroo.....",
    "...oorrrwwrrrrrwwroo..",
    "..orrrrrrrrrrrrwwrrro.",
    ".orwwrrrrrrwwrrrrrrro.",
    "orrwwrrrrrrrrrrrrrrrro",
    "oooooooooooooooooooooo",
  ], pal: { o: "#8e1c24", r: "#ff4a4a", w: "#fff4e8" } },
  beret: { name: "Ressam beresi", ov: 1, rows: [
    "..............kk....",
    "......kkkkkkkkkkk...",
    "....kkbbbbbbbbbbbkk.",
    "..kkbbbbbbbllbbbbbbk",
    ".kbbbbbbbbllbbbbbbbk",
    ".kbbbbbbbbbbbbbbbbbk",
    "..kBBBBBBBBBBBBBBBk.",
    "...kkkkkkkkkkkkkkk..",
  ], pal: { b: "#4b6bef", l: "#8aa2ff", B: "#2a43a8", k: "#141a3a" } },
  pirate: { name: "Korsan şapkası", ov: 1, dx: -2, rows: [
    "........kkkkkk........",
    ".....kkkKKKKKKkkk.....",
    "k..kkKKKKKwwwKKKKkk..k",
    "kk.kKKKKKwkwkwKKKKk.kk",
    "kKkKKKKKKwwwwwKKKKKkKk",
    "kKKKKKKKKKwkwKKKKKKKKk",
    ".kKKKKKKKKKKKKKKKKKKk.",
    "..kyyyyyyyyyyyyyyyyk..",
    "...kkkkkkkkkkkkkkkk...",
  ], pal: { k: "#14141c", K: "#34344a", w: "#f4f0e6", y: "#ffd447" } },
  viking: { name: "Viking miğferi", ov: 2, dx: -3, rows: [
    "ww....................ww",
    "wW....................Ww",
    "wWW.................WWWw",
    ".wWW.....kkkkkk....WWw..",
    "..wWW..kkmmmmmmkk.WWw...",
    "...wWkkmlmmmmmmmmkWw....",
    "....kmlmmmmmmmmmmmmk....",
    "...kmlmmmmmmmmmmmmmmk...",
    "...kyyyyyyyyyyyyyyyyk...",
    "...kyoyyoyyoyyoyyoyyk...",
    "...kkkkkkkkkkkkkkkkkk...",
  ], pal: { w: "#f4ead0", W: "#c9b98f", k: "#2a2e36", m: "#9aa4b0", l: "#dde4ec", y: "#c9922f", o: "#7a5418" } },
  // round the neck, not on the head: y = rows down from the body's top (under the eyes on every stage)
  bow: { name: "Papyon", y: 8, rows: [
    "kk.....kk",
    "kKkk.kkKk",
    "kKKkokKKk",
    "kKkk.kkKk",
    "kk.....kk",
  ], pal: { k: "#14141c", K: "#3d3d58", o: "#ff4f6b" } },
  scarf: { name: "Atkı", draw: scarf },
};

// a striped scarf, wrapped round to fit whatever the body's width, its end hanging down his front on the left
const SC = { o: hex("#7a1420"), r: hex("#e8343f"), R: hex("#b3202c"), w: hex("#fff4e8") };
function scarf(p, x0, top, W, H) {
  const y = top + Math.max(7, H - 4); // low round the neck, but under the eyes on the small body
  p.rect(x0 - 1, y, W + 2, 3, SC.o);
  for (let x = x0; x < x0 + W; x++) p.px(x, y + 1, Math.floor((x - x0) / 2) % 3 === 2 ? SC.w : SC.r);
  p.rect(x0, y + 2, W, 1, SC.R);
  const tx = x0 + 3; // the hanging end, a stripe in it and a fringe
  p.rect(tx - 1, y + 3, 4, 3, SC.o); p.rect(tx, y + 3, 2, 2, SC.r); p.rect(tx, y + 4, 2, 1, SC.w);
  p.px(tx - 1, y + 6, SC.w); p.px(tx + 1, y + 6, SC.w);
}

export const SHADES = { rows: [
  "kkkkkkkkkkkkkk",
  ".kwkkk..kwkkk.",
  "..kkk....kkk..",
], pal: { k: "#14141c", w: "#ffffff" } };

// check the sprites are rectangular (run: node src/fx/clawd/_outfits.js)
if (typeof process !== "undefined" && process.argv[1] && process.argv[1].endsWith("_outfits.js"))
  for (const [id, o] of Object.entries({ ...OUTFITS, shades: SHADES })) {
    if (!o.rows) continue;
    const w = o.rows[0].length, bad = o.rows.findIndex((r) => r.length !== w);
    console.log(id, w + "x" + o.rows.length, bad < 0 ? "ok" : "row " + bad + " is " + o.rows[bad].length);
  }
