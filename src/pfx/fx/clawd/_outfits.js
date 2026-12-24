// Outfits for the Claude mascot: pixel sprites placed on the body's top edge.
// ov = how many rows sink into the body; dx = offset from the body's left edge on the 18-px body (default: centred).
// rows2, ov2, dx2: the big stage's own sprite (22-px body); draw(p, x0, top, W, H): drawn to fit the body instead of rows.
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
  ], pal: { o: "#2f5d2a", g: "#6cc24a", l: "#a8e07a", w: "#ffffff", k: "#1a1210" , G: "#4c9c34"}, ov2: 4, rows2: [
    "....oooooo......oooooo....",
    "...owwwwwwo....owwwwwwo...",
    "...owwkkwwo....owwkkwwo...",
    "...owwkkwwo....owwkkwwo...",
    "..ogowwwwogooooogowwwwogo.",
    "..oggoooogggggggggooooggo.",
    ".oGggggggggggggggggggllggo",
    ".oGggggggggggggggggggggllo",
    "oGGgggggggggggggggggggggo.",
    "oGGGGGGGGGGGGGGGGGGGGGGGGo",
    "oooooooooooooooooooooooooo",
  ] },
  strawberry: { name: "Çilek şapkası", ov: 2, rows: [
    ".........s..........",
    "......LL.s.LL.......",
    ".....LLLLLLLLL......",
    "....orrrrrrrrrrro...",
    "...orryrrrrryrrrro..",
    "..orrrrrryrrrrrrrro.",
    ".orryrrrrrrrryrrrrro",
    "oooooooooooooooooooo",
  ], pal: { o: "#9e1f3a", r: "#ff4f6b", y: "#ffe9a8", L: "#4fae4a", s: "#2f6d2a" , R: "#d23452", p: "#ff8a9c"}, ov2: 4, rows2: [
    ".............ss...........",
    "..........LL.ss.LL........",
    "........LLLLLssLLLLL......",
    ".......oLLLrrLLrrLLLo.....",
    ".....oorrrrrrrrrrrrrroo...",
    "....oRrrryrrrrrrryrppro...",
    "...oRrrrrrrrryrrrrrrppro..",
    "..oRryrrrrrrrrrrryrrrrpro.",
    ".oRRrrrrryrrrrrrrrrryrrrro",
    ".oRRRrrrrrrrrryrrrrrrrrrRo",
    "..oooooooooooooooooooooooo",
  ] },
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
  ], pal: { o: "#5b3f78", b: "#c9a6ff", l: "#ece0ff", p: "#ff9ccb", R: "#a985e6", r: "#8f6bd0" , B: "#a985e6"}, ov2: 4, rows2: [
    "...oo..................oo.",
    "..oppo................oppo",
    "..opppo..............opppo",
    "..obppbo............obppbo",
    "..obbbboooooooooooooobbbbo",
    ".oBbbbbbbbbbbbbbbbbbbbllbo",
    "oBbbbbbbbbbbbbbbbbbbbbbllo",
    "oBbbbbbbbbbbbbbbbbbbbbbbbo",
    "oRRRRRRRRRRRRRRRRRRRRRRRRo",
    "oRrRRrRRrRRrRRrRRrRRrRRrRo",
    "oooooooooooooooooooooooooo",
  ] },
  party: { name: "Parti şapkası", ov: 3, dx: 2, rows: [
    ".......ww.....",
    "......wwww....",
    ".......ww.....",
    "......opyo....",
    "......oyyo....",
    ".....oppyyo...",
    ".....oyppyo...",
    "...oPyyypppyo.",
    "...oPPyyyyppo.",
    "..oPppppyyyppo",
    "..oooooooooooo",
    ".owwWwwwwWwwWo",
    ".oooooooooooo.",
  ], pal: { o: "#8c2456", p: "#ff6fae", P: "#d4488a", y: "#ffd84a", w: "#ffffff", W: "#cfd8ee" }, ov2: 5, rows2: [
    "........wwww........",
    ".......wwwwww.......",
    ".......Wwwwww.......",
    "........Wwww........",
    ".........oyo........",
    "........oPyyo.......",
    "........oPpyo.......",
    ".......oPppyyo......",
    ".......oyppyyo......",
    "......oPyyppyyo.....",
    "......oPyyyppyo.....",
    "....oPPPyyyyppppo...",
    "....oPppyyyyyppyo...",
    "...oPpppppppyyyyyo..",
    "..oooooooooooooooo..",
    ".owwWwwWwwwwWwwWwwo.",
    ".oooooooooooooooooo.",
  ] },
  santa: { name: "Yılbaşı şapkası", ov: 3, dx: -6, rows: [
    ".........ooooooo.........",
    ".......oorrrrrRRoo.......",
    ".....oorrrrrrrrRRRo......",
    ".oooorrrrrrrrrrrRRRo.....",
    "owwwooddrrrrrrrrrRRRo....",
    "owwso.oddrrrrrrrrrRRRo...",
    "ossso.oddrrrrrrrrrrRRRo..",
    ".ooo...oddrrrrrrrrrrrro..",
    "......oooooooooooooooooo.",
    ".....owwwwwwwwwwwwwwwwwwo",
    ".....osssssssssssssssssso",
    "......oooooooooooooooooo.",
  ], pal: { o: "#3a1418", r: "#e23b3b", R: "#ff6b62", d: "#b8262f", w: "#ffffff", s: "#d3e3f2" }, ov2: 4, dx2: -8, rows2: [
    "............oooooooo...........",
    "..........oorrrrrrRRoo.........",
    "........oorrrrrrrrrRRRo........",
    "......oorrrrrrrrrrrrrRRoo......",
    "..oooorrrrrrrrrrrrrrrrRRRo.....",
    ".owwwo.oddrrrrrrrrrrrrrRRRo....",
    "owwwwso.oddrrrrrrrrrrrrrRRRo...",
    "owwwwso.oddrrrrrrrrrrrrrRRRo...",
    "owwssso..oddrrrrrrrrrrrrrRRRo..",
    ".ossso...oddrrrrrrrrrrrrrrrro..",
    "..ooo...oooooooooooooooooooooo.",
    ".......owwwwwwwwwwwwwwwwwwwwwwo",
    ".......owwwwwwwwwwwwwwwwwwwwwwo",
    ".......osssssssssssssssssssssso",
    "........oooooooooooooooooooooo.",
  ] },
  wizard: { name: "Büyücü şapkası", ov: 1, rows: [
    ".............ooo....",
    "...........ooppo....",
    ".........oopppo.....",
    "........oppypo......",
    ".......oppppPo......",
    "......opppppPPo.....",
    ".....oppyppppPPo....",
    "....oyyyyyyyyyyyo...",
    ".ooopppppppppppPPooo",
    "oppppppppppppppPPPPo",
    ".oooooooooooooooooo.",
  ], pal: { o: "#1c1440", p: "#5b3fc4", P: "#432c98", y: "#ffd447" , Y: "#c99a24"}, ov2: 4, rows2: [
    "..................oooo......",
    "...............oooppppo.....",
    ".............oopppPPoo......",
    "...........oopppPpo.........",
    "..........oPPppppo..........",
    "..........oPpypppo..........",
    ".........oPPyyyppPo.........",
    ".........oPPpypppppo........",
    "........oPPpppppppppo.......",
    ".......oPPpppppppypppo......",
    ".......oPyyyyyyyyyyyyo......",
    "...oooooPYYYYYYYYYYYYooooo..",
    ".oopppppppppppppppppppppppoo",
    "oPPPPPPppppppppppppppppppppo",
    ".oooooooooooooooooooooooooo.",
  ] },
  chef: { name: "Aşçı şapkası", ov: 2, rows: [
    ".......oooooo.......",
    "....ooowwwwwwooo....",
    "..oowwwwwwwwwwwwoo..",
    ".osswwwwwwwwwwwwwwo.",
    ".osswwwwwwwwwwwwwwo.",
    "..ossswwswwwswwwwo..",
    "...ossswswwwswwwo...",
    "...osswwwwwwwwwwo...",
    "...osswswwswwswwo...",
    "...ossssssssssswo...",
    "...oooooooooooooo...",
  ], pal: { o: "#4a4658", w: "#ffffff", s: "#d3d9ea" }, ov2: 4, rows2: [
    ".........oooooooo.........",
    "......ooowwwwwwwwooo......",
    "...oooswwwwwwwwwwwwwooo...",
    "..oswwwwwwwwwwwwwwwwwwwo..",
    ".osswwwwwwwwwwwwwwwwwwwwo.",
    ".ossswwwwwwwwwwwwwwwwwwwo.",
    ".osssswwwwwwwwwwwwwwwwwwo.",
    "..osssswswwwwwswwwwwswwo..",
    "...oosssswwwwswwwwswwoo...",
    ".....osswwwwwwwwwwwwo.....",
    "..osswwswwwswwwswwwswwwwo.",
    "..osswwswwwswwwswwwswwwwo.",
    "..osssssssssssssssssssswo.",
    "..oooooooooooooooooooooo..",
  ] },
  cowboy: { name: "Kovboy şapkası", ov: 1, dx: -2, rows: [
    "......oooo..oooo......",
    ".....obbbbooblbbo.....",
    "....obbbbbbbblbbbo....",
    "....obbbbbbbbbbbBo....",
    "oo..orrrrrrrrrrrro..oo",
    "obooobbbbbbbbbbbBooobo",
    "obbbbbbbbbbbbbbbbbbbBo",
    ".oobbbbbbbbbbbbbbBBoo.",
    "...oooooooooooooooo...",
  ], pal: { o: "#3b2113", b: "#a8683a", l: "#cf8d55", B: "#85502b", r: "#e2453c" }, ov2: 3, rows2: [
    ".........oooo....oooo.........",
    "........obbbbo..obllbo........",
    ".......obbbbbboobbbblbo.......",
    ".......obbbbbbbbbbbbllbo......",
    "......oBbbbbbbbbbbbbbbbo......",
    "......oBbbbbbbbbbbbbbbbo......",
    "ooo...orrrrrrrrrrrrrrrro...ooo",
    "obbooorrrrrrrrrrrrrrrrrooobbbo",
    "obbbbbbbbbbbbbbbbbbbbbbbbbbllo",
    ".oBbbbbbbbbbbbbbbbbbbbbbbbbbo.",
    "..ooBBBBBBBBBBBBBBBBBBBBBBoo..",
    "....oooooooooooooooooooooo....",
  ] },
  crown: { name: "Taç", ov: 2, dx: 1, rows: [
    ".......oo.......",
    ".......rl.......",
    ".o....oylo....o.",
    "oboo..oyylo..ooo",
    "oylyooyyyylooylo",
    "oyyyyyyyyyyyyylo",
    "odyyrryybbyyrrlo",
    "odyyrryybbyyrryo",
    "oddddddddddddddo",
    "oooooooooooooooo",
  ], pal: { o: "#6e4708", y: "#ffd447", l: "#fff0a8", d: "#c9921f", r: "#e8294c", b: "#2f8fe8" , B: "#9ad4ff"}, ov2: 3, rows2: [
    "..........oo..........",
    ".........obBo.........",
    ".........oylo.........",
    "..oo.....oylo.....oo..",
    ".orRo...oyyylo...orRo.",
    ".oylo..oyyyyylo..oylo.",
    ".oyylooyyyyyyylooyylo.",
    ".oyyyyyyyyyyyyyyyyylo.",
    ".odyyyyyyyyyyyyyyyylo.",
    ".odrryyyybbbbyyyyrrlo.",
    ".odrryyyybbbbyyyyrryo.",
    ".oddddddddddddddddddo.",
    ".oooooooooooooooooooo.",
  ] },
  grad: { name: "Mezuniyet kepi", ov: 1, rows: [
    "......kkkkkkkk......",
    "..kkkkKKKKKKKKkkkk..",
    "kkKKKKKKKyyKKKKKKKkk",
    "..kkkkKKKKKKKKkkkky.",
    "....kkkkkkkkkkkk..y.",
    "....kKKKKKKKKKKk..y.",
    "....kkkkkkkkkkkk.yyy",
  ], pal: { k: "#1a1a24", K: "#3a3a52", y: "#ffd447" , L: "#5c5c7c"}, ov2: 3, rows2: [
    "..........kkkkkkkk..........",
    "......kkkkKKKKKKKKkkkk......",
    "..kkkkKKKKKKKKKKKKKKLLkkkk..",
    "kkKKKKKKKKKKyyyyKKKKKKLLLLkk",
    "..kkkkKKKKKKKKKKKKKKKKkkkky.",
    "......kkkkKKKKKKKKkkkk....y.",
    "....kkkkkkkkkkkkkkkkkkkk..y.",
    "....kKKKKKKKKKKKKKKKKLLk.yyy",
    "....kKKKKKKKKKKKKKKKKKLk.yyy",
    "....kkkkkkkkkkkkkkkkkkkk.y.y",
  ] },
  headphones: { name: "Kulaklık", draw: phones },
  flowers: { name: "Çiçek tacı", draw: wreath },
  mushroom: { name: "Mantar şapkası", ov: 2, dx: -2, rows: [
    ".......oooooooo.......",
    ".....oorrwwrrrroo.....",
    "...oorrrwwrrrrrwwroo..",
    "..orrrrrrrrrrrrwwrrro.",
    ".orwwrrrrrrwwrrrrrrro.",
    "orrwwrrrrrrrrrrrrrrrro",
    "oooooooooooooooooooooo",
  ], pal: { o: "#8e1c24", r: "#ff4a4a", w: "#fff4e8" , R: "#d22f34"}, ov2: 4, rows2: [
    "..........oooooooo..........",
    "......oooorrrwwwrroooo......",
    "....oorrrrrrwwwwrrrrrroo....",
    "...oRrrwwrrrrwwrrrrrrrrro...",
    "..oRrwwwwrrrrrrrrrrwwwrrro..",
    ".oRRrwwwwrrrrrrrrrrwwwwrrro.",
    ".oRrrrwwrrrrrwwrrrrrwwrrrro.",
    "oRRrrrrrrrrrwwwwrrrrrrrrwwro",
    "oRRRrrrrrrrrrwwrrrrrrrrrwwro",
    "oRRRRRRRRRRRRRRRRRRRRRRRRRRo",
    "oooooooooooooooooooooooooooo",
  ] },
  beret: { name: "Ressam beresi", ov: 1, rows: [
    "..............kk....",
    "......kkkkkkkkkkk...",
    "....kkbbbbbbbbbbbkk.",
    "..kkbbbbbbbllbbbbbbk",
    ".kbbbbbbbbllbbbbbbbk",
    ".kbbbbbbbbbbbbbbbbbk",
    "..kBBBBBBBBBBBBBBBk.",
    "...kkkkkkkkkkkkkkk..",
  ], pal: { b: "#4b6bef", l: "#8aa2ff", B: "#2a43a8", k: "#141a3a" }, ov2: 4, rows2: [
    "...................kk.....",
    "..................kbk.....",
    ".........kkkkkkkkkkkkk....",
    ".....kkkkbbbbbbbbbllbkkk..",
    "...kkbbbbbbbbbbbbbbllllbk.",
    ".kkbbbbbbbbbbbbbbbbbbllbbk",
    "kBbbbbbbbbbbbbbbbbbbbbbbbk",
    "kBBbbbbbbbbbbbbbbbbbbbbbbk",
    ".kBBBBBBBBBBBBBBBBBBBBBBk.",
    "...kkkkkkkkkkkkkkkkkkkk...",
    "...kBBBBBBBBBBBBBBBBBBk...",
  ] },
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
  ], pal: { k: "#14141c", K: "#34344a", w: "#f4f0e6", y: "#ffd447" }, ov2: 4, rows2: [
    "...........kkkkkkkk...........",
    ".......kkkkKKKKKKKKkkkk.......",
    ".....kkKKKKKKwwwwKKKKKKkk.....",
    "k...kKKKKKKwwwwwwwwKKKKKKk...k",
    "kk.kKKKKKKKwkkwwkkwKKKKKKKk.kk",
    "kKkKKKKKKKKwwwwwwwwKKKKKKKKkKk",
    "kKKKKKKKKKKKwkwwkwKKKKKKKKKKKk",
    ".kKKKKKKwwKKKKKKKKKKwwKKKKKKk.",
    ".kKKKKKKKKwwwwwwwwwwKKKKKKKKk.",
    "..kyyyyyyyyyyyyyyyyyyyyyyyyk..",
    "...kkkkkkkkkkkkkkkkkkkkkkkk...",
  ] },
  viking: { name: "Viking miğferi", ov: 3, dx: -3, rows: [
    "w......................w",
    "ww....................ww",
    "wWk......kkkkkk......kww",
    "kWwk...kkmmmllkk....kwwk",
    ".kWwwkkmmmmmylllkkkwwwk.",
    "..kWWkmmmmmmymllllkwwk..",
    "...kkMmmmmmmymmllmkkk...",
    "...kMMmmmmmmymmmmmmk....",
    "...kyyyyyyyyyyyyyyyyk...",
    "...kyoyyoyyoyyoyyoyyk...",
    "...kkkkkkkkkkkkkkkkkk...",
  ], pal: { w: "#f4ead0", W: "#c9b98f", k: "#2a2e36", M: "#6b7482", m: "#9aa4b0", l: "#dde4ec", y: "#c9922f", o: "#7a5418" , Y: "#9c6c1c"}, ov2: 4, rows2: [
    "wk..........................kw",
    "wwk........................kww",
    "wwk........................kww",
    "kWwk........kkkkkkkk......kwwk",
    "kWwwk.....kkmmmyylllkk...kwwwk",
    ".kWWwkk.kkmmmmmyylllllkkkwwwk.",
    "..kWWWwkmmmmmmmyymllllkwwwwk..",
    "...kWWWkMmmmmmmyymmlllmkwwk...",
    "....kkkkMmmmmmmyymmmlmmkkk....",
    ".....kMMMmmmmmmyymmmmmmk......",
    "....kyyyyyyyyyyyyyyyyyyyyk....",
    "....kyooyyyooyyyooyyyooyyk....",
    "....kYYYYYYYYYYYYYYYYYYYYk....",
    "....kkkkkkkkkkkkkkkkkkkkkk....",
  ] },
  // round the neck, not on the head
  bow: { name: "Papyon", draw: bowTie },
  scarf: { name: "Atkı", draw: scarfOf({ o: "#6a0f1c", r: "#e8343f", R: "#b3202c", w: "#fff4e8", W: "#d9c9c0", f: "#fff4e8" }, 3, 2) },
  // a brighter navy than the club's own: theirs goes black on a dark screen and the scarf reads as a hazard tape
  fener: { name: "Fenerbahçe atkısı", draw: scarfOf({ o: "#0c2a66", r: "#ffd200", R: "#e0a800", w: "#2257d6", W: "#15429e", f: "#ffd200" }, 2, 3) },
};

// a striped scarf wrapped high under the eyes, its end hanging down on the left with a fringe.
// c: o outline, r main, R its shade (the lower row), w the stripe, W the stripe's shade, f the fringe;
// every: one block in so many is a stripe; bw: a block's width in px
// W + 2 * H tells his size whatever the squash (a squash adds 2 to W and takes 1 off H): 34, 44, 54
function scarfOf(c, every, bw) {
  const C = Object.fromEntries(Object.entries(c).map(([k, v]) => [k, hex(v)]));
  return (p, x0, top, W, H) => {
    const big = W + 2 * H >= 50, y = top + (big ? 11 : 9), h = big ? 3 : 2;
    const stripe = (i) => Math.floor((i + bw) / bw) % every === every - 1;
    if (W + 2 * H < 40) { // the little one: two rows right under the eyes and a short end, so his legs stay in sight
      for (let i = -1; i <= W; i++) { p.px(x0 + i, top + 7, stripe(i) ? C.w : C.r); p.px(x0 + i, top + 8, stripe(i) ? C.W : C.R); }
      p.rect(x0 + 1, top + 9, 2, 1, C.r); p.rect(x0 + 1, top + 10, 2, 1, C.f);
      return;
    }
    p.rect(x0, y, W, 1, C.o); p.rect(x0, y + h + 1, W, 1, C.o); p.rect(x0 - 2, y + 1, 1, h, C.o); p.rect(x0 + W + 1, y + 1, 1, h, C.o);
    for (let i = -1; i <= W; i++)
      for (let j = 0; j < h; j++) p.px(x0 + i, y + 1 + j, j === h - 1 ? (stripe(i) ? C.W : C.R) : stripe(i) ? C.w : C.r);
    const tx = x0 + 2, ty = y + h + 1, len = 3, tw = big ? 4 : 3; // the hanging end
    p.rect(tx - 1, ty, tw + 2, len, C.o);
    for (let j = 0; j < len; j++) p.rect(tx, ty + j, tw, 1, j % 3 === 1 ? C.w : j ? C.r : C.R);
    for (let i = 0; i < tw; i += 2) p.px(tx + i, ty + len, C.f);
  };
}

// a band over the head and a padded cup on each side, outside the eyes
function phones(p, x0, top, W, H) {
  const k = hex("#1a1a24"), m = hex("#6a6a90"), l = hex("#b4b4d8"), c = hex("#ff6fae"), C = hex("#c8467e"), h = hex("#ffc0da");
  const size = W + 2 * H, big = size >= 50, mid = size >= 40, cy = top + (big ? 4 : mid ? 3 : 2), ch = big ? 8 : mid ? 6 : 5, up = big ? 4 : 3;
  p.rect(x0 + 3, top - up, W - 6, 1, k); p.rect(x0 + 3, top - up + 1, W - 6, 2, m); p.rect(x0 + (W >> 1), top - up + 1, (W >> 1) - 4, 1, l); p.rect(x0 + 4, top - up + 3, W - 8, 1, k);
  for (const s of [0, 1]) {
    const X = (x, y, w, hh, col) => p.rect(s ? x0 + W - x - w : x0 + x, y, w, hh, col); // mirrored about the middle
    X(1, top - up + 1, 3, 1, k); X(0, top - up + 2, 3, 1, k); X(-1, top - up + 3, 3, cy - top + up - 3, k); X(0, top - up + 3, 1, cy - top + up - 3, m); // the arm down to the cup
    X(-2, cy, 4, ch, k); X(-3, cy + 1, 6, ch - 2, k); X(-2, cy + 1, 4, ch - 2, c);
    p.rect(s ? x0 + W - 1 : x0 - 2, cy + 1, 1, ch - 2, s ? h : C); p.rect(s ? x0 + W - 2 : x0 + 1, cy + 1, 1, ch - 2, s ? c : C);
  }
}

// a wreath round the head: a twist of leaves with blooms set along it, the middle one the biggest
function wreath(p, x0, top, W, H) {
  if (W + 2 * H < 50) return posy(p, x0, top, W);
  const L = hex("#4fae4a"), D = hex("#2c6e30"), y = top + 1;
  p.rect(x0 - 1, y, W + 2, 2, L); p.rect(x0 - 1, y + 2, W + 2, 1, D);
  for (let x = x0; x < x0 + W; x += 3) { p.px(x, y - 1, L); p.px(x + 1, y, D); }
  const { pink, white, red } = PETALS;
  const BLOOM = BLOOM7;
  const w = BLOOM[0].length, n = 4, step = (W + 4 - w) / (n - 1);
  for (let i = 0; i < n; i++) {
    const pal = { o: "#5a2438", ...[pink, white, red, pink][i] };
    p.sprite(BLOOM, pal, x0 - 2 + Math.round(i * step), y - (i === 0 || i === n - 1 ? 2 : 4));
  }
}

const PETALS = { pink: { a: "#ff8fc0", b: "#d9568f", y: "#ffd447" }, white: { a: "#ffffff", b: "#c3cde6", y: "#ffb81f" }, red: { a: "#ff5a6e", b: "#c4243f", y: "#ffe27a" } };
const BLOOM7 = [".oo.oo.", "oaaoaao", "oaayaao", ".oyyyo.", "oaayabo", "obboabo", ".oo.oo."];
const BLOOM6 = [".oooo.", "oaaaao", "oayyao", "oayyao", "obaabo", ".oooo."];
const BLOOM5 = [".ooo.", "oaaao", "oayao", "obabo", ".ooo."];

// the smaller stages: three blossoms on a thin band, the middle one the biggest
function posy(p, x0, top, W) {
  p.rect(x0, top, W, 1, hex("#4fae4a")); p.rect(x0, top + 1, W, 1, hex("#2c6e30"));
  const mid = W >= 16 ? BLOOM7 : BLOOM6, w = mid[0].length;
  const put = (rows, c, x) => p.sprite(rows, { o: "#5a2438", ...c }, x, top + 2 - rows.length);
  put(BLOOM5, PETALS.pink, x0 - 1); put(BLOOM5, PETALS.red, x0 + W - 4); put(mid, PETALS.white, x0 + ((W - w) >> 1));
}

// a blue bow tie on his lower front, well below the eyes so it never reads as a mouth
function bowTie(p, x0, top, W, H) {
  const pal = { o: "#0d1a3e", b: "#2443a8", a: "#3f74e8", l: "#8fb8ff", w: "#ffffff" };
  if (W + 2 * H < 40) return p.sprite(["aa.l.aa", "aaalaaa", "bb.l.bb"], pal, x0 + ((W - 7) >> 1), top + 7); // the little one: just the two wings and the knot, above his legs
  const rows = W + 2 * H >= 50
    ? ["ooo.......ooo", "olloo...oolao", "obwaaooolawlo", "obaaaolaaaaao", "obbooooooobbo", "ooo.......ooo"]
    : ["oo.....oo", "oloo.oolo", "obaaolaao", "oboo.oobo", "oo.....oo"];
  p.sprite(rows, pal, x0 + ((W - rows[0].length) >> 1), top + H - rows.length + 2);
}

export const SHADES = { rows: [
  "kkkkkkkkkkkkkk",
  ".kwkkk..kwkkk.",
  "..kkk....kkk..",
], rows2: [
  "kkkkkkkkkkkkkkkkkk",
  ".kkkwkkk..kkkwkkk.",
  ".kkwkkkk..kkwkkkk.",
  ".kkkkkkk..kkkkkkk.",
  "..kkkkk....kkkkk..",
], pal: { k: "#14141c", w: "#ffffff" } };

// check the sprites are rectangular (run: node src/fx/clawd/_outfits.js)
if (typeof process !== "undefined" && process.argv[1] && process.argv[1].endsWith("_outfits.js"))
  for (const [id, o] of Object.entries({ ...OUTFITS, shades: SHADES }))
    for (const rows of [o.rows, o.rows2]) {
      if (!rows) continue;
      const w = rows[0].length, bad = rows.findIndex((r) => r.length !== w);
      console.log(id, w + "x" + rows.length, bad < 0 ? "ok" : "row " + bad + " is " + rows[bad].length);
    }
