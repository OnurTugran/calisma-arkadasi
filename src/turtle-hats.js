// Tosbi's outfits as string-row sprites. x = the sprite's left column (the head is centred on 10, facing right);
// y = its top row, counted from the top of the head. "o" is Tosbi's own ink, "." is see-through. Lit from the top left.
// Eyes start 5 rows under the top of the head, the mouth 11: hats stop above the first, neckwear below the second.
const ink = 0x142b24;
const knit = { r: 0xe8444a, R: 0xff8079, d: 0xb52b3a, w: 0xfff4e0, W: 0xd9c9b0 };

const SPRITES = {
  frog: { x: 0, y: -8, pal: { g: 0x6cc24a, l: 0xb4e87c, d: 0x3f8f38, D: 0x2c6a2e, w: 0xffffff, s: 0xcfe0ea, k: ink }, rows: [
    "....ooo.......ooo....",
    "..oowwwoo...oowwwoo..",
    "..owwwwwo...owwwwwo..",
    "..owwkkso...oskkwwo..",
    "..olwkkgo...ogkkwdo..",
    "..olgsggooooogggsgo..",
    "..ollgggggggggggggo..",
    ".olllggggggggggggddo.",
    "ollggggggggggggggggdo",
    "olgggggggggggggggdddo",
    "oggddoooooooooooddddo",
    "oddoo...........ooDDo",
    ".oo...............oo.",
  ] },
  strawberry: { x: 0, y: -7, pal: { r: 0xf4405a, R: 0xff8b93, d: 0xc02646, y: 0xffe28a, g: 0x5cbc4c, l: 0xa4e06a, D: 0x2f7a34 }, rows: [
    "..........ooo........",
    ".........olDo........",
    "....oooooooDooooo....",
    "....ollgggogDgggDo...",
    ".....oogggllggooo....",
    "...oorrogglggDorroo..",
    "..orRRyrroggorrryrdo.",
    ".orRrrrrryoorryrrrrdo",
    "orRyrrryrrrrrrrrryrdo",
    "orrrrrrrrrryrrryrrddo",
    "oryroooooooooooooyddo",
    "oddoo...........ooddo",
    ".oo...............oo.",
  ] },
  cat: { x: 0, y: -8, pal: { b: 0xc4a0f8, l: 0xe6d5ff, d: 0x9a74d6, D: 0x7652b0, p: 0xff9ccb, P: 0xe0709f }, rows: [
    "..o...............o..",
    "..oo.............oo..",
    "..olo...........obo..",
    "..olpo.........opbo..",
    "..olppo.......oppbo..",
    "..olpPPoooooooPPpdo..",
    "..olllbbbbbbbbbbbbo..",
    ".ollbbbbbbbbbbbbbbdo.",
    "ollbbbbbbbbbbbbbbbbdo",
    "obbbbbbbbbbbbbbbbbddo",
    "odDddoooooooooooddDdo",
    "odDoo...........ooDDo",
    ".oo...............oo.",
  ] },
  mushroom: { x: -2, y: -8, pal: { r: 0xf0493f, R: 0xff8268, d: 0xbe2a33, D: 0x8c1c2c, w: 0xfff6e4, s: 0xe6cfb4 }, rows: [
    ".........ooooooo.........",
    "......ooorrwwwrrooo......",
    "....oorRRrrwwwrrrrroo....",
    "...orRwwrrrrrrrrrwwrdo...",
    "..orRwwwwrrrrrrrwwwwrdo..",
    ".orrRwwwwrrrwwrrrwwsrrdo.",
    ".orrrrwwrrrwwwsrrrrrrrdo.",
    "orwwrrrrrrrrwsrrrrrrwwrdo",
    "owwwrrrrrrrrrrrrrrrrwwsdo",
    "oddddrrddddddddddddrrdddo",
    "oDDDooooooooooooooooDDDDo",
    ".ooo.................ooo.",
  ] },
  flowers: { x: -3, y: -4, pal: { p: 0xff86b8, w: 0xffffff, b: 0x86b4ff, y: 0xffd447, c: 0xf28b3c, g: 0x8ccc4c, D: 0x2f7a34 }, rows: wreathRows() },
  beret: { x: -2, y: -6, pal: { b: 0xdd4b55, l: 0xff8a86, d: 0xac2f44, D: 0x7c2036 }, rows: [
    "..........oo...........",
    "..........olo..........",
    "......ooooodooooo......",
    "...ooollllbbbbbbbooo...",
    ".oolllbbbbbbbbbbbbbboo.",
    "ollbbbbbbbbbbbbbbbbbbdo",
    "olbbbbbbbbbbbbbbbbbbddo",
    "odbbbbbbbbbbbbbbbbdddDo",
    ".oodddddddddddddddDDoo.",
    "....oDDDDDDDDDDDDDo....",
    "....ooooooooooooooo....",
  ] },
  party: { x: 3, y: -12, pal: { p: 0xff5fa2, P: 0xc93c80, y: 0xffd84a, Y: 0xd9a628, w: 0xffffff, s: 0xd3dff0 }, rows: [
    "......ooo......",
    ".....owwso.....",
    ".....owsso.....",
    "......oso......",
    "......oyo......",
    ".....oyyYo.....",
    ".....oppPo.....",
    "....opppyPo....",
    "....opyyyYo....",
    "...oyyyypPPo...",
    "...oyppppPPo...",
    "..opppppyyYYo..",
    "..oppyyyyyYPo..",
    ".oyyyyyppppPPo.",
    ".oyyooooooooPo.",
    ".ooo.......ooo.",
  ] },
  grad: { x: -1, y: -7, pal: { k: 0x2b2b42, K: 0x50507a, m: 0x3b3b5a, d: 0x1c1c2e, y: 0xffd447, Y: 0xc9921f }, rows: [
    ".........oooo..........",
    "......oooKKKKooo.......",
    "...oooKKKKKKKKKKooo....",
    "oooKKKKKKKyyyKKKKKKooo.",
    "okkmmmmmmmmmyyyyyyyyyo.",
    ".ooddkkkkkkkkkkkkddooyo",
    "...oooddddddddddooo.oyo",
    "....ommkkkkkkkkkdo..oyo",
    "...ommkkkkkkkkkkkdo.oyo",
    "...oddoooooooooooddoyyy",
    "...ooo...........oooyYy",
    "....................yYy",
    "....................ooo",
  ] },
  pirate: { x: -2, y: -8, pal: { k: 0x2e2e44, K: 0x4c4c6a, d: 0x1d1d2c, y: 0xffd447, Y: 0xc9921f, w: 0xf6f2e6, s: 0xc9c2b4 }, rows: [
    ".........ooooooo.........",
    "......oooyyyyyyyooo......",
    ".oo..oyyyKKKKKKkyyyo..oo.",
    "oyyooyKKKKwwwwwKKkkyooyyo",
    "oykyyKKKKwwwwwwwkkkkyyyko",
    "oKkKKKKKKwookoowkkkkkkkdo",
    "oKkKKKKKKwwwowwskkkkkkkdo",
    ".okkkkkkkkwswswkkkkkkkdo.",
    ".ooyykkwwkkkkkkkwwkkyyoo.",
    "...oyyyyyyyyyyyyyyyyyo...",
    "...oYYoooooooooooooYYo...",
    "....oo.............oo....",
  ] },
  viking: { x: -2, y: -9, pal: { w: 0xfff1d0, W: 0xd9bf8c, S: 0xa68a5c, m: 0x9aa6b4, l: 0xe2eaf2, d: 0x65707f, y: 0xe0a93c, Y: 0xfbd673, b: 0x946324 }, rows: [
    ".oo.....................oo.",
    ".owo...................oWo.",
    "owwo...................oWSo",
    "owwo.......ooooo.......oWSo",
    "owwWo....oollmmmoo....oWWSo",
    ".owwW...olllmymmddo...WWSo.",
    ".oSwwooollmmmymmmddoooWSSo.",
    "..oSwWoolmmmmymmmmddoWSSo..",
    "...ooSolmmmmmymmmmmdoSoo...",
    ".....oYYYYYYyyyyyyyyyo.....",
    "....oYbyybyybyybyybyybo....",
    "....obooooooooooooooobo....",
    ".....o...............o.....",
  ] },
  crown: { x: 2, y: -7, pal: { y: 0xffd447, l: 0xfff2a6, d: 0xd99b24, D: 0xa56d18, r: 0xf4405a, b: 0x4fb6ff, w: 0xffffff }, rows: [
    ".......ooo.......",
    ".oo....owo....oo.",
    "owdo...oyo...owdo",
    "oyyo..oylyo..oydo",
    "olydoooylddooyydo",
    "olyydyylyyydyyydo",
    "olyyyyyrwryyyyydo",
    "olbyyyrrrrryyybdo",
    "ollyyyyrrryyyyddo",
    "odddooooooooodddo",
    "oDDo.........oDDo",
    ".oo...........oo.",
  ] },
  santa: { x: -4, y: -8, pal: { r: 0xe23b3f, R: 0xff756b, d: 0xb2243a, w: 0xffffff, s: 0xcfdcee }, rows: [
    "..........ooooooo........",
    "........ooRRRRrrroo......",
    "......ooRRRRrrrrrrroo....",
    ".....oRRrrrrrrrrrrrrdo...",
    "....oRrrrddrrrrrrrrrrdo..",
    "...oRrrdooorRrrrrrrrrddo.",
    "...orrdo.oRrrrrrrrrrrrdo.",
    "..ooooo.oooooooooooooooo.",
    ".owwwwsowwwwwwwwwwwwwwwso",
    "owwwwwwsowwwswwwwwwwwwsso",
    "owwwwwssoossssoooooossso.",
    ".owwsso..oooo......oooo..",
    "..oooo...................",
  ] },
  wizard: { x: -2, y: -12, pal: { p: 0x6a49d0, l: 0x9678f0, d: 0x4a2fa0, D: 0x33207a, y: 0xffd447, Y: 0xc9921f }, rows: [
    ".................oo......",
    "..............ooopo......",
    "............oolpppdo.....",
    "...........olpppdoo......",
    "..........olpypddo.......",
    ".........olpyyypdo.......",
    ".........olppypddo.......",
    "........olpppppppdo......",
    "........olppppppddo......",
    ".......olpppppyppddo.....",
    ".....ooyyyyyyyyyyyYYoo...",
    "..ooolpppYYYYYYYppppdooo.",
    ".olllpppppppppppppppdddDo",
    "odddddooooooooooooodddDDo",
    ".ooooo.............ooooo.",
  ] },
  chef: { x: -1, y: -10, pal: { w: 0xffffff, s: 0xd5deee, d: 0xaab6ce }, rows: [
    "........oooooo.........",
    "....ooo.owwwwsoooo.....",
    "..oowwwowwwwwsowwsoo...",
    ".owwwwwwwwwwwwwwwwsso..",
    ".owwwwwwswwwwwswwwsdo..",
    ".oswwwwwswwwwwswwssdo..",
    "..oosswwswwwwwswsddo...",
    "....oswwswwwwwswsdo....",
    "....osssssssssssddo....",
    "...owwwwwwwwwwwwwsso...",
    "...oswwwwwwwwwwsssdo...",
    "...ooooooooooooooooo...",
  ] },
  cowboy: { x: -3, y: -8, pal: { b: 0xb0703c, l: 0xd9975a, d: 0x87502b, D: 0x623618, r: 0xe2453c, R: 0xad2b34, y: 0xffd447 }, rows: [
    "........oooo...oooo........",
    ".......olllbo.obbbbo.......",
    "......ollbbbbdbbbbbbo......",
    "......olbbbbbdbbbbbdo......",
    "......olbbbbbbbbbbbdo......",
    "......orrrrrryrrrrRRo......",
    ".oo...oRRRRRyyyRRRRRo...oo.",
    "ollooooooooooooooooooooobdo",
    "olbbbbllllbbbbbbbbbbbbbbbdo",
    ".oddbbbbbbbbbbbbbbbbbbdddo.",
    "..ooddddddddddddddddddDoo..",
    "....oooooooooooooooooo.....",
  ] },
  // the band lies on the head, under the sprout; the big cup covers the near ear, the far one peeks out in front
  headphones: { x: -2, y: -2, pal: { m: 0x565676, M: 0x8c8cb0, c: 0xb48ae8, l: 0xdcc2ff, d: 0x7c56b8 }, rows: [
    "........ooooooooo.......",
    "......ooMMMMMMMMMoo.....",
    "....ooMMmmmmmmmmmmmoo...",
    "...oMmmooooooooooommmo..",
    "..oMmoo...........oommo.",
    "..oMo...............omo.",
    ".ooooo..............oooo",
    "olllcMo.............occo",
    "olccccmo............odco",
    "olcddcmo............oddo",
    "olcddcmo............oooo",
    "odccccmo................",
    ".odddmo.................",
    "..ooooo.................",
  ] },
  // neckwear
  bow: { x: 4, y: 14, pal: { r: 0xe8406a, l: 0xff8ea8, d: 0xa81f45 }, rows: [
    ".oo.........oo.",
    "olloo.....oorro",
    "olrrrooooorrrdo",
    "orrddolrrodddro",
    "orrrroorddorrdo",
    "orddo.ooo.oddro",
    ".oo.........oo.",
  ] },
  scarf: { x: 0, y: 10, pal: knit, rows: scarfRows() },
  // a brighter navy than the club's own: theirs goes black on a dark screen
  fener: { x: 0, y: 10, pal: { r: 0xffd92e, R: 0xfff089, d: 0xd9a71c, w: 0x2a55c4, W: 0x16306e }, rows: scarfRows() },
};

// the two that follow the curve of the head are laid out here, once, instead of being typed row by row
function grid(w, h) {
  const g = Array.from({ length: h }, () => Array(w).fill("."));
  const put = (x, y, c) => { if (g[y]?.[x] !== undefined) g[y][x] = c; };
  return { put, rows: () => g.map((row) => row.join("")) };
}

// a leafy vine from ear to ear: three open blossoms with two buds hanging at the ends
function wreathRows() {
  const g = grid(27, 14);
  const stamp = (x, y, art, c, eye) => art.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) if (row[i] !== ".") g.put(x + i, y + j, row[i] === "C" ? c : row[i] === "e" ? eye : row[i]);
  });
  for (let x = 4; x <= 22; x++) {
    const y = 3 + Math.round(((x - 13) / 5) ** 2);
    ["o", "g", "g", "D", "o"].forEach((c, j) => g.put(x, y - 1 + j, c));
  }
  for (const [x, y] of [[7, 1], [15, 1]]) stamp(x, y, ["..oo.", ".ogDo", "oggDo", "oDDo.", ".oo.."]);
  for (const [x, y, c, eye] of [[1, 8, "b", "w"], [21, 8, "p", "y"]])
    stamp(x, y, [".ooo.", "oCeCo", "oeeeo", "oCeCo", ".ooo."], c, eye);
  for (const [x, y, c, eye] of [[2, 2, "w", "y"], [10, 0, "p", "y"], [18, 2, "w", "y"]])
    stamp(x, y, ["..ooo..", ".oCCCo.", "oCCeCCo", "oCeeeCo", "oCCeCCo", ".oCoCo.", "..o.o.."], c, eye);
  return g.rows();
}

// wrapped low round the neck, under the chin, the end hanging down on the shell's side; r main, R lit, d shade, w/W the stripe
function scarfRows() {
  // nearly flat: a curve that follows the jaw reads as a big smile
  const g = grid(22, 16), top = (x) => 6 - Math.round(2 * ((x - 9) / 8) ** 2);
  for (let x = 2; x <= 17; x++) {
    const t = top(x), striped = (x + 1) % 6 < 2;
    ["o", striped ? "w" : "R", striped ? "w" : "r", striped ? "W" : "d", "o"].forEach((c, j) => g.put(x, t + j, c));
  }
  for (const [x, t] of [[1, top(2)], [18, top(17)]]) for (let j = 1; j < 4; j++) g.put(x, t + j, "o");
  // the hanging end, striped across, with a fringe
  ["orrrdo", "owwwWo", "owwwWo", "oRrrdo", "orrrdo", "owwwWo", "oooooo", ".r.r.d"].forEach((row, j) => {
    for (let i = 0; i < 6; i++) if (row[i] !== ".") g.put(2 + i, 8 + j, row[i]);
  });
  return g.rows();
}

// flattened once: [x, y, colour, x, y, colour, ...], so drawing him allocates nothing
export const HATS = Object.fromEntries(Object.entries(SPRITES).map(([id, s]) => {
  const out = [];
  s.rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === ".") continue;
      const c = row[i] === "o" ? ink : s.pal[row[i]];
      if (c === undefined) throw new Error(id + ": no colour for " + row[i]);
      out.push(s.x + i, s.y + j, c);
    }
  });
  out.right = s.x + Math.max(...s.rows.map((row) => row.replace(/\.+$/, "").length)) - 1; // its last column
  return [id, out];
}));
