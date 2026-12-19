// Outfits for the Claude mascot: pixel sprites placed on the body's top edge.
// ov = how many rows sink into the body; dx = offset from the body's left edge (default: centred on the 18-px body).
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
};

export const SHADES = { rows: [
  "kkkkkkkkkkkkkk",
  ".kwkkk..kwkkk.",
  "..kkk....kkk..",
], pal: { k: "#14141c", w: "#ffffff" } };

// check the sprites are rectangular (run: node src/fx/clawd/_outfits.js)
if (typeof process !== "undefined" && process.argv[1] && process.argv[1].endsWith("_outfits.js"))
  for (const [id, o] of Object.entries({ ...OUTFITS, shades: SHADES })) {
    const w = o.rows[0].length, bad = o.rows.findIndex((r) => r.length !== w);
    console.log(id, w + "x" + o.rows.length, bad < 0 ? "ok" : "row " + bad + " is " + o.rows[bad].length);
  }
