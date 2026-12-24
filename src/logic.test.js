import { test } from "node:test";
import assert from "node:assert/strict";
import * as L from "./logic.js";
import { createFrame, createFx, clearFrame, composite } from "./pfx/core/index.js";
import * as walkFx from "./pfx/fx/clawd/walk.js";

const withChecks = (checks, extra = {}) => ({ ...L.fresh(), checks, ...extra });

test("streak counts days in a row, today or ending yesterday", () => {
  const s = withChecks({ "2026-12-17": ["t1"], "2026-12-18": ["t2"], "2026-12-15": ["t1"] });
  assert.equal(L.streak(s, "2026-12-18"), 2);
  assert.equal(L.streak(s, "2026-12-19"), 2); // today not ticked yet: still alive
  assert.equal(L.streak(s, "2026-12-20"), 0);
  assert.equal(L.streak(withChecks({ "2026-02-28": ["a"], "2026-03-01": ["a"] }), "2026-03-01"), 2); // month edge
});

test("stage and ticks to the next one", () => {
  assert.deepEqual([0, 9, 10, 39, 40, 99].map(L.stageOf), [0, 0, 1, 1, 2, 2]);
  assert.deepEqual([0, 9, 10, 40].map(L.toNext), [10, 1, 30, 0]);
});

test("ticking gives XP and a face, unticking takes it back", () => {
  const s = L.fresh();
  const a = L.toggleTask(s, "t1", "2026-12-19");
  assert.equal(a.state.xp, L.TASK_XP);
  assert.equal(a.flash, "hop");
  assert.ok(L.isChecked(a.state, "t1", "2026-12-19"));
  const b = L.toggleTask(a.state, "t1", "2026-12-19");
  assert.equal(b.state.xp, 0);
  assert.equal(b.flash, null);
  assert.equal(L.totalChecks(b.state), 0);
});

test("evolving and one-tick-left both earn starry eyes", () => {
  const checks = { "2026-12-10": Array.from({ length: 8 }, (_, i) => "x" + i) };
  assert.equal(L.toggleTask(withChecks(checks), "t1", "2026-12-19").flash, "starry"); // 9 → 1 left
  const nine = { "2026-12-10": Array.from({ length: 9 }, (_, i) => "x" + i) };
  const r = L.toggleTask(withChecks(nine), "t1", "2026-12-19");
  assert.equal(r.flash, "starry");
  assert.equal(L.stageOf(L.totalChecks(r.state)), 1);
});

test("a 7th day earns love, beating the record earns cool", () => {
  const six = {};
  for (let d = 13; d <= 18; d++) six[`2026-12-${d}`] = ["t1"];
  assert.equal(L.toggleTask(withChecks(six, { bestStreak: 6 }), "t2", "2026-12-19").flash, "cool");
  assert.equal(L.toggleTask(withChecks(six, { bestStreak: 9 }), "t2", "2026-12-19").flash, "love");
});

test("a lost streak is noticed once at start-up", () => {
  const s = withChecks({ "2026-12-10": ["t1"] }, { lastStreak: 3 });
  const r = L.checkStreakLost(s, "2026-12-19");
  assert.equal(r.flash, "sad");
  assert.equal(L.checkStreakLost(r.state, "2026-12-19").flash, null);
});

test("in a session every window counts but the block list, idle or not, until asleep", () => {
  const s = L.fresh();
  assert.equal(L.classify({ exe: "C:\\x\\chrome.exe", title: "Lo-fi - YouTube", idleMs: 0 }, s), "distract");
  assert.equal(L.classify({ exe: "opera.exe", title: "YAM 331 LINUX SİSTEM YÖNETİMİ - Opera", idleMs: 5 * 60e3 }, s), "focus"); // reading, the mouse at rest
  assert.equal(L.classify({ exe: "C:\\x\\explorer.exe", title: "", idleMs: 0 }, s), "focus");
  assert.equal(L.classify({ exe: "C:\\x\\Code.exe", title: "", idleMs: L.SLEEP_MS }, s), "sleep");
  assert.equal(L.classify({ exe: "x\\calisma-arkadasi.exe", title: "Çalışma arkadaşı", idleMs: 0 }, s), "unknown"); // his own panel
});

test("a window marked as this session's lesson counts, block list or not; unmarking undoes it", () => {
  const s = L.fresh(), yt = { exe: "opera.exe", title: "Linux ağ komutları - YouTube - Opera", idleMs: 0 };
  let sess = L.startSession(25, 0);
  assert.equal(L.classify(yt, s, sess.study), "distract");
  sess = L.toggleStudy(sess, yt.title);
  assert.equal(L.classify(yt, s, sess.study), "focus");
  assert.equal(L.classify({ ...yt, title: "Kedi videosu - YouTube - Opera" }, s, sess.study), "distract");
  assert.deepEqual(L.toggleStudy(sess, yt.title).study, []);
  assert.deepEqual(L.startSession(25, 0).study, []); // a new session starts with none
});

test("words marked as always study count in any session, even on the block list", () => {
  const s = { ...L.fresh(), always: ["tryhackme"] };
  assert.equal(L.classify({ exe: "opera.exe", title: "TryHackMe | Linux Fundamentals Part 1 - Opera", idleMs: 0 }, s), "focus");
  assert.equal(L.classify({ exe: "opera.exe", title: "TryHackMe walkthrough - YouTube - Opera", idleMs: 0 }, s), "focus");
  assert.equal(L.classify({ exe: "opera.exe", title: "Kedi - YouTube - Opera", idleMs: 0 }, s), "distract");
  assert.equal(L.studyWord("TryHackMe | Linux Fundamentals - Opera", "C:\\x\\opera.exe"), "TryHackMe - Linux Fundamentals");
  assert.equal(L.studyWord("YAM 331 LINUX", "opera.exe"), "YAM 331 LINUX");
});

test("patience bands pick the face, and 0 loses the session XP", () => {
  let sess = L.startSession(25, 0);
  assert.equal(L.faceOf({ sess, now: 60e3 }), "focus");
  for (let i = 0; i < 8; i++) sess = L.sampleSession(sess, "distract"); // 100 - 32
  assert.equal(sess.patience, 68);
  assert.equal(L.faceOf({ sess, now: 60e3 }), "detective");
  for (let i = 0; i < 8; i++) sess = L.sampleSession(sess, "distract");
  assert.equal(L.faceOf({ sess, now: 60e3 }), "angry");
  for (let i = 0; i < 20; i++) sess = L.sampleSession(sess, "distract");
  assert.equal(sess.patience, 0);
  assert.equal(L.faceOf({ sess, now: 60e3 }), "sulk");
  for (let i = 0; i < 40; i++) sess = L.sampleSession(sess, "focus");
  assert.equal(L.faceOf({ sess, now: 60e3 }), "sulk"); // stays sulking for this session
  assert.equal(L.endSession(L.fresh(), sess, 25 * 60e3).xp, 0);
});

test("session end: XP from focused minutes, laugh when done, cry when quit", () => {
  let sess = L.startSession(25, 0);
  for (let i = 0; i < 24; i++) sess = L.sampleSession(sess, "focus"); // 2 min
  const quit = L.endSession(L.fresh(), sess, 10 * 60e3);
  assert.equal(quit.flash, "cry");
  assert.equal(quit.state.xp, 2);
  const done = L.endSession(L.fresh(), sess, 25 * 60e3);
  assert.equal(done.flash, "laugh");
  assert.equal(done.state.sessions, 1);
});

test("faces: worry near the end with no task, dizzy after 3 h, sleepy when away", () => {
  const sess = L.startSession(60, 0);
  assert.equal(L.faceOf({ sess, now: 56 * 60e3 }), "worry");
  assert.equal(L.faceOf({ sess: { ...sess, checked: true }, now: 56 * 60e3 }), "focus");
  assert.equal(L.faceOf({ sess, now: 56 * 60e3, doneToday: true }), "focus"); // ticked earlier today: no worry
  assert.equal(L.faceOf({ sess: L.startSession(240, 0), now: 181 * 60e3 }), "dizzy");
  assert.equal(L.faceOf({ sess, idleMs: L.SLEEP_MS, now: 60e3 }), "sleepy");
  assert.equal(L.faceOf({ sess: null }), "normal");
  assert.equal(L.faceOf({ sess, flash: "hop" }), "hop");
});

test("outfits unlock by the plan's rules", () => {
  assert.deepEqual(L.unlocked(L.fresh()), ["fener"]);
  const s = { ...L.fresh(), sessions: 1, bestStreak: 7, focusMin: 600, checks: { "2026-12-01": Array.from({ length: 25 }, (_, i) => "x" + i) } };
  assert.deepEqual(L.unlocked(s).sort(), ["beret", "bow", "fener", "flowers", "frog", "headphones", "mushroom", "party", "strawberry"].sort());
});

test("beats: a 120 bpm kick is heard on each beat, a steady hum is not", () => {
  const listen = (level) => { const b = L.beatTracker(); for (let ms = 0; ms < 10000; ms += 33) b.hear(level(ms), ms); return b.look(10000); };
  const kick = listen((ms) => 0.15 + (ms % 500 < 66 ? 0.6 : 0) + 0.05 * Math.sin(ms)); // a loud spike every 500 ms over a bed
  assert.ok(kick.beatNo >= 18 && kick.beatNo <= 21, `beats ${kick.beatNo}`);
  assert.ok(kick.energy > 0.5, `energy ${kick.energy}`); // 120 bpm and loud: lively
  assert.ok(listen(() => 0.3).beatNo <= 12); // a steady hum: only the slow keep-the-groove beat, no burst
  assert.equal(listen(() => 0).beatNo, 0); // silence: nothing
  const loudSong = listen((ms) => 0.6 + (ms % 500 < 66 ? 0.12 : 0) + 0.03 * Math.sin(ms * 0.7)); // compressed: kicks barely over a loud bed
  assert.ok(loudSong.beatNo >= 17 && loudSong.beatNo <= 22, `loud beats ${loudSong.beatNo}`);
  const calm = listen((ms) => 0.08 + (ms % 1000 < 66 ? 0.2 : 0)); // 60 bpm, quiet
  assert.ok(calm.energy < 0.5, `energy ${calm.energy}`);
  const faint = listen((ms) => 0.001 * (0.15 + (ms % 500 < 66 ? 0.6 : 0) + 0.05 * Math.sin(ms))); // Spotify turned way down
  assert.equal(faint.beatNo, kick.beatNo);
});

test("style: drums or not before anything else; then crisp hats or heavy 808s rap, steady hiss rock, fast kicks club; holds 4 s", () => {
  // a made-up song: kicks a second (each a jump in the bass that dies in ~90 ms), hats 4 a second as sharp as hat
  const play = (t, { lo = 0.3, mid = 0.6, hi = 0.1, kicks = 0, hat = 0, scale = 1 }, ms = 30000, from = 0) => {
    let no = 0;
    for (let now = from; now < from + ms; now += 33) {
      const kp = kicks ? (now / 1000) % (1 / kicks) : 9, hp = (now / 1000) % 0.25;
      if (kicks && kp < 0.033) no++;
      const b = kicks ? lo * (0.3 + 2.2 * Math.exp(-kp / 0.09)) : lo * (1 + 0.3 * Math.sin(now / 300));
      t.hear([b * scale, mid * scale, hi * (0.6 + hat * Math.exp(-hp / 0.03)) * scale], no, now);
    }
    return t;
  };
  const kind = (song) => play(L.styleTracker(), song).style;
  assert.equal(kind({ lo: 0.2 }), "chill"); // piano
  assert.equal(kind({ lo: 0.45, mid: 0.5 }), "chill"); // a film score's big low strings: lots of bass, no drums
  assert.equal(kind({ kicks: 0.8, hat: 0.5 }), "chill"); // lofi: drums, slow and soft
  assert.equal(kind({ lo: 0.5, mid: 0.4, kicks: 1.6, hat: 6 }), "rap"); // trap
  assert.equal(kind({ lo: 0.35, kicks: 2.1, hat: 1, scale: 0.01 }), "edm"); // club, turned down: the scale doesn't matter
  assert.equal(kind({ kicks: 2, hat: 0.05, hi: 0.15 }), "rock"); // guitars' steady hiss over the drums
  assert.equal(kind({ kicks: 1.2, hat: 1 }), "pop");
  const t = play(L.styleTracker(), { lo: 0.35, kicks: 2.1, hat: 1 }); // club, then a 2-s piano break: still club
  play(t, { lo: 0.2 }, 2000, 30000);
  assert.equal(t.style, "edm");
});

test("nameStyle: a sad Turkish song, a dance tune or Mr. Robot by its name", () => {
  assert.equal(L.nameStyle("Hello, Friend", "Mac Quayle"), "hacker");
  assert.equal(L.nameStyle("eps1.0_hellofriend.mov (Mr. Robot)", "Various"), "hacker");
  assert.equal(L.nameStyle("Gözlerin Doğuyor Gecelerime", "Müslüm Gürses"), "efkar");
  assert.equal(L.nameStyle("Sensiz Olmaz", "Kim"), "efkar");
  assert.equal(L.nameStyle("Roman Havası", "Ork."), "halay");
  assert.equal(L.nameStyle("Careless Whisper", "George Michael"), "sax");
  assert.equal(L.nameStyle("Smooth Saxophone Jazz", "Lofi Cafe"), "sax");
  assert.equal(L.nameStyle("Gece", "Caz"), "sax"); assert.equal(L.nameStyle("Cazibe", "X"), null);
  assert.equal(L.nameStyle("Sky High", "Elektronomia"), null);
  assert.equal(L.nameStyle("Agape", "Bear's Den"), null); // "agla" only at a word's start, "ah be" only as words
  assert.equal(L.nameStyle("Ben Seni Sevdugumi", "Kazım Koyuncu"), "horon");
  assert.equal(L.nameStyle("Old Town Road", "Lil Nas X"), "kovboy");
  assert.equal(L.nameStyle("Robot Rock", "Daft Punk"), "robot");
  assert.equal(L.nameStyle("Mr. Robot Theme", "Mac Quayle"), "hacker"); // Mr. Robot stays the hacker's
  assert.equal(L.nameStyle("Lazer", "X"), null); // "laz" only as a word
  assert.equal(L.nameStyle("Yaşa Fenerbahçe", "Kıraç"), "holigan"); assert.equal(L.nameStyle("Haydi Fener", "Tribün"), "holigan");
  assert.equal(L.nameStyle("Sarı Lacivert", "X"), "holigan"); assert.equal(L.nameStyle("Deniz Feneri", "X"), null); assert.equal(L.nameStyle("Kanaryam", "X"), null); // a lighthouse is no anthem
});

const { floorsOf, landingOn, floorUnder, walkStep } = L;
test("walking: falls onto window edges and the taskbar, never onto a covered edge, walks off a window's end", () => {
  const wa = { x: 0, y: 0, w: 1920, h: 1040 }, head = 100;
  const rects = [[700, 250, 1000, 600], [400, 300, 1200, 950]]; // a small window in front, over the big one's top edge
  const floors = floorsOf(rects, wa, head);
  const at = { floors, rects, wa, dt: 1 / 60, free: false, speed: 60, g: 2400 };
  const fallFrom = (x, y) => { let w = { mode: "fall", x, y, vy: 0 }; for (let i = 0; i < 300 && w.mode === "fall"; i++) w = walkStep(w, { ...at, now: i * 16 }); return w.y; };
  assert.equal(fallFrom(850, 100), 250); // the small window's top
  assert.equal(fallFrom(850, 260), 600); // the big one's top (300) is under the small window here: on to the small one's bottom
  assert.equal(fallFrom(500, 100), 300); // the big one's top where it shows
  assert.equal(fallFrom(850, 610), 950); // the big one's bottom
  assert.equal(fallFrom(1500, 100), 1040); // nothing below: the taskbar
  const max = [[0, 0, 1920, 1040]], fm = floorsOf(max, wa, head); // a maximised window: its bottom is the taskbar's top, which nothing covers
  assert.equal(landingOn(fm, max, 1800, 900, 2000)?.y, 1040);
  assert.equal(floorUnder(floors, rects, 850, 300), null);
  let w = { mode: "walk", x: 990, y: 250, vy: 0, dir: 1, until: Infinity }; // along the small one's top, off its right end
  for (let i = 0; i < 200; i++) w = walkStep(w, { ...at, free: true, now: i * 16, rnd: () => 0.9 });
  assert.equal(w.y, 300);
  assert.ok(w.x > 1000);
});

test("walking: stands still when not free, turns at the screen's side", () => {
  const wa = { x: 0, y: 0, w: 800, h: 600 }, floors = floorsOf([], wa, 100), at = { floors, rects: [], wa, dt: 0.1, speed: 100, g: 2400 };
  assert.equal(walkStep({ mode: "walk", x: 400, y: 600, dir: 1, until: Infinity }, { ...at, now: 0, free: false }).mode, "stand");
  let w = { mode: "walk", x: 700, y: 600, dir: 1, until: Infinity };
  for (let i = 0; i < 20; i++) w = walkStep(w, { ...at, now: i * 100, free: true });
  assert.equal(w.dir, -1);
  assert.ok(w.x <= 760 && w.x > 500, `x ${w.x}`);
});

test("dancing: travels in a waltz or zeybek now and then, stops when the song ends", () => {
  const wa = { x: 0, y: 0, w: 800, h: 600 }, floors = floorsOf([], wa, 100), at = { floors, rects: [], wa, dt: 0.1, speed: 100, g: 2400 };
  let w = walkStep({ mode: "walk", x: 400, y: 600, dir: 1, until: Infinity }, { ...at, now: 0, free: false, dance: true, rnd: () => 0.2 });
  assert.equal(w.mode, "step"); assert.equal(w.travel, "waltz"); // the song came on mid-walk: straight into a dance
  const x0 = w.x;
  w = walkStep(w, { ...at, now: 100, free: false, dance: true, stepSpeed: 50 });
  assert.equal(w.x, x0 + w.dir * 5); // moved at stepSpeed, not speed
  assert.equal(walkStep(w, { ...at, now: 200, free: false, dance: true, rnd: () => 0.9 }).mode, "step"); // keeps going until its time is up
  assert.equal(walkStep(w, { ...at, now: 200, free: false }).mode, "stand"); // the song ended, a reaction shows
  assert.equal(walkStep({ ...w, until: 0 }, { ...at, now: 300, free: false, dance: true, rnd: () => 0.9 }).mode, "stand"); // or dances on the spot
});

test("shaking: four quick turns is shaken, a slow drag is not", () => {
  const s = shake([0, 80, 0, 80, 0, 80], 100), slow = shake([0, 100, 200, 300, 400], 300);
  assert.ok(s.shaken); assert.ok(!slow.shaken);
  function shake(xs, step) { const m = L.shakeMeter(); xs.forEach((x, i) => m.add(x, i * step)); return m; }
});

test("import: an older copy's progress adds up, its ticks land on today's tasks of the same name", () => {
  const now = { ...L.fresh(), tasks: [{ id: "a", title: "Araba" }, { id: "b", title: "Ders" }], checks: {}, xp: 5 };
  const old = { tasks: [{ id: "t1", title: "Kod" }, { id: "t3", title: "Araba" }], checks: { "2026-12-19": ["t1", "t3"] }, xp: 30, sessions: 5, nightSession: true, bestStreak: 1 };
  const m = L.mergeProgress(now, old);
  assert.equal(m.xp, 35); assert.equal(m.sessions, 5); assert.ok(m.nightSession); assert.equal(m.bestStreak, 1);
  assert.deepEqual(m.checks["2026-12-19"], ["t1", "a"]); // Kod is restored; Araba is ticked
  assert.deepEqual(m.tasks, [...now.tasks,old.tasks[0]]);
    assert.deepEqual(L.mergeProgress(m,old),m);
});

test("thrown off the screen: gone, then back by plane onto the floor under a spot on screen", () => {
  const wa = { x: 0, y: 0, w: 1920, h: 1040 }, rects = [[600, 400, 1400, 800]], floors = floorsOf(rects, wa, 100);
  const at = { floors, rects, wa, dt: 1 / 60, free: false, speed: 60, g: 2400, rnd: () => 0.5 }; // rnd 0.5: from the left, to x 960
  let w = { mode: "fall", x: 900, y: 1100, vy: 0 }, t = 0; // let go below the taskbar
  for (; t < 1000 && w.mode === "fall"; t += 16) w = walkStep(w, { ...at, now: t });
  assert.equal(w.mode, "gone");
  for (; t < 20000 && w.mode !== "stand"; t += 16) w = walkStep(w, { ...at, now: t });
  assert.equal(w.mode, "stand");
  assert.equal(w.x, 960); assert.equal(w.y, 400); // the window's top under that spot
  assert.ok(w.arrived >= L.GONE_MS && w.arrived < 20000);
});

test("findWindow: a command picks the open window by its words, Turkish endings and accents aside", () => {
  const ws = [
    { exe: "C:\\x\\chrome.exe", title: "Lo-fi beats - YouTube - Google Chrome" },
    { exe: "C:\\x\\Claude.exe", title: "Claude" },
    { exe: "C:\\x\\explorer.exe", title: "Kodlar_Projeler" },
    { exe: "C:\\x\\chrome.exe", title: "Instagram - Google Chrome" },
  ];
  assert.equal(L.findWindow("YouTube'a gitmek istiyorum", ws), ws[0]);
  assert.equal(L.findWindow("claude sekmesine git", ws), ws[1]);
  assert.equal(L.findWindow("claudea götür", ws), ws[1]); // ending without an apostrophe
  assert.equal(L.findWindow("insta", ws), ws[3]); // cut short
  assert.equal(L.findWindow("KODLAR", ws), ws[2]);
  assert.equal(L.findWindow("chrome", ws), ws[0]); // a tie: the one on top
  assert.equal(L.findWindow("instagram chrome", ws), ws[3]); // more words win
  assert.equal(L.findWindow("git lütfen", ws), null); // nothing but "go"
  assert.equal(L.findWindow("spotify", ws), null);
  assert.equal(L.findWindow("terminale git", [...ws, { exe: "C:\\x\\WindowsTerminal.exe", title: "PowerShell" }]).title, "PowerShell"); // run-together program name
});

test("plainWord: a face command however it is typed", () => {
  assert.equal(L.plainWord("Kızgın!"), "kizgin"); assert.equal(L.plainWord(" DEDEKTİF "), "dedektif"); assert.equal(L.plainWord("aşık"), "asik");
});

test("floorsOf: a line inside a window is a floor while that window stays put", () => {
  const wa = { x: 0, y: 0, w: 1920, h: 1040 }, rects = [[100, 100, 900, 700]], g = { x0: 100, x1: 899, y: 180, rect: [100, 100, 900, 700] };
  assert.ok(L.floorsOf(rects, wa, 60, [g]).some((f) => f.y === 180 && f.z === 0));
  assert.ok(!L.floorsOf([[120, 100, 920, 700]], wa, 60, [g]).some((f) => f.y === 180)); // moved: gone
});

test("goTarget: the window on his left or right, above or below, or the one to climb on", () => {
  const me = { x: 1000, y: 800 }, ws = [
    { exe: "C:\\x\\chrome.exe", title: "YouTube - Google Chrome", rect: [100, 100, 500, 600] }, // left, far
    { exe: "C:\\x\\Code.exe", title: "app.js - Code", rect: [600, 400, 900, 700] }, // left, near
    { exe: "C:\\x\\chrome.exe", title: "Instagram - Google Chrome", rect: [1200, 300, 1700, 700] }, // right
    { exe: "C:\\x\\explorer.exe", title: "Gizli", rect: [0, 0, 0, 0] }, // minimised: no place
  ];
  assert.deepEqual(L.goTarget("soldaki pencereye git", ws, me), { w: ws[1], onTop: false }); // nearest on the left
  assert.equal(L.goTarget("sağdaki", ws, me).w, ws[2]);
  assert.equal(L.goTarget("soldaki chrome'a git", ws, me).w, ws[0]); // the name narrows it first
  assert.equal(L.goTarget("sağdaki code", ws, me), null); // code is on the left
  const more = [...ws, { exe: "C:\\x\\chrome.exe", title: "YouTube Music - Chrome", rect: [1800, 100, 2400, 600] }];
  assert.equal(L.goTarget("soldaki youtube music", more, me).w, ws[0]); // the better match on the right does not hide the one on the left
  assert.equal(L.goTarget("sağdaki youtube", more, me, { x: 0, y: 0, w: 1920, h: 1040 }), null); // that one is on another screen
  assert.equal(L.goTarget("yukarıdaki", ws, me).w, ws[1]);
  assert.deepEqual(L.goTarget("üste", ws, me), { w: ws[1], onTop: true }); // up: climbs onto the nearest one above
  assert.deepEqual(L.goTarget("üstteki pencereye git", ws, me), { w: ws[1], onTop: true });
  assert.equal(L.goTarget("sola", ws, me).w, ws[1]);
  assert.equal(L.goTarget("alttaki", ws, me), null);
  assert.deepEqual(L.goTarget("YouTube'un üstüne çık", ws, me), { w: ws[0], onTop: true });
  assert.deepEqual(L.goTarget("üstüne çık", ws, me), { w: ws[1], onTop: true }); // alone: the nearest
  assert.equal(L.goTarget("spotify'ın üstüne çık", ws, me), null);
  const mini = { exe: "Discord.exe", title: "#genel | Sunucu - Discord", rect: [0, 0, 0, 0] }, withMini = [...ws, mini]; // minimised
  for (const t of ["discord üstüne", "Discord'un üstüne çık", "discord üstüne filan", "discord üste"]) assert.deepEqual(L.goTarget(t, withMini, me), { w: mini, onTop: true }, t);
  assert.equal(L.goTarget("soldaki discord", withMini, me), null); // it is on no side
  assert.equal(L.goTarget("üstüne çık", withMini, me).w, ws[1]);
  assert.equal(L.goTarget("youtube music üstüne", more, me, { x: 0, y: 0, w: 1920, h: 1040 }).onTop, true);
  assert.deepEqual(L.goTarget("instagram", ws, me), { w: ws[2], onTop: false }); // no where: as findWindow
  // the plane lands on that window's top, cruising in over it even when it is high on the screen
  const wa = { x: 0, y: 0, w: 2000, h: 1000 }, t = L.takeOff({ mode: "stand", x: 1000, y: 800, dir: 1 }, { floors: [], rects: [], wa, to: { x: 300, top: 100 }, rnd: () => 0.9 });
  assert.equal(t.mode, "fly"); assert.equal(t.tx, 300); assert.equal(t.cruise, 20); assert.equal(t.dir, -1);
});

test("walking to a goal: trots there, even off a ledge, then stands", () => {
  const wa = { x: 0, y: 0, w: 800, h: 600 }, floors = floorsOf([[100, 300, 300, 500]], wa, 50), at = { floors, rects: [[100, 300, 300, 500]], wa, dt: 0.1, speed: 100, g: 2400 };
  let w = walkStep({ mode: "stand", x: 400, y: 600, dir: 1, until: Infinity, goal: 200 }, { ...at, now: 0, free: false });
  assert.equal(w.mode, "walk"); assert.equal(w.dir, -1); assert.equal(w.x, 380); // twice his walk, not free and still going
  for (let i = 1; i < 20 && w.goal != null; i++) w = walkStep(w, { ...at, now: i * 100, free: false });
  assert.equal(w.x, 200); assert.equal(w.mode, "stand"); assert.equal(w.reached, 900);
  w = walkStep({ mode: "stand", x: 250, y: 300, dir: 1, until: Infinity, goal: 500 }, { ...at, now: 0, free: false });
  for (let i = 1; i < 40 && w.goal != null; i++) w = walkStep(w, { ...at, now: i * 100, free: false });
  assert.equal(w.x, 500); assert.equal(w.y, 600); // walked off the window's top, fell to the taskbar, went on
});

test("plane tour: takes off by himself now and then, climbs, lands on a window's top a good way off", () => {
  const wa = { x: 0, y: 0, w: 1000, h: 800 }, rects = [[600, 500, 900, 700]], floors = floorsOf(rects, wa, 50);
  const at = { floors, rects, wa, dt: 0.05, speed: 50, g: 2400 };
  let w = walkStep({ mode: "stand", x: 100, y: 800, dir: 1, until: 0 }, { ...at, now: 0, free: true, tourChance: 1, rnd: () => 0.5 });
  assert.equal(w.mode, "fly"); assert.ok(w.tour); assert.equal(w.tx, 750); // the window's top, not the taskbar
  assert.equal(walkStep({ mode: "stand", x: 100, y: 800, dir: 1, until: 0 }, { ...at, now: 0, free: true, rnd: () => 0.5 }).mode, "stand"); // tourChance 0: never
  let top = w.y;
  for (let i = 1; i < 400 && w.mode === "fly"; i++) { w = walkStep(w, { ...at, now: i * 50, free: true }); top = Math.min(top, w.y); }
  assert.ok(top < 300, `climbed to ${top}`);
  assert.equal(w.mode, "stand"); assert.equal(w.y, 500); assert.equal(w.x, 750); assert.ok(w.toured); assert.ok(!w.arrived);
});

test("ASCII raid: they walk up from the far side, drag him through their portal, or run when he is picked up", () => {
  const wa = { x: 0, y: 0, w: 1000, h: 800 }, at = { dt: 0.05, speed: 50 };
  let raid = L.raidStart({ x: 200, y: 800 }, wa, () => 0.2), w = { mode: "stand", x: 200, y: 800, dir: 1 };
  assert.equal(raid.side, 1); assert.equal(raid.px, 1000); assert.equal(raid.creatures.length, 2);
  let now = 0;
  while (raid.phase === "come" && now < 60000) ({ raid, walker: w } = L.raidStep(raid, w, { ...at, now: (now += 50) }));
  assert.equal(raid.phase, "pull"); assert.equal(w.mode, "pulled"); assert.equal(w.dir, -1); // digging in, facing away
  assert.deepEqual(L.walkStep(w, { floors: [], rects: [], wa, dt: 0.05, now, free: true, speed: 50, g: 2400 }), w); // no floor, no fall: theirs now
  const pulled = raid, him = w;
  while (raid.phase === "pull" && now < 200000) ({ raid, walker: w } = L.raidStep(raid, w, { ...at, now: (now += 50) }));
  assert.equal(raid.phase, "gone"); assert.equal(w.mode, "gone"); assert.equal(w.from, "ascii");
  const goneAt = now;
  while (raid.phase !== "done" && now < 300000) ({ raid, walker: w } = L.raidStep(raid, w, { ...at, now: (now += 50) }));
  assert.equal(raid.phase, "done"); assert.ok(now - goneAt >= L.RAID.fight, "the fight inside lasts its time");
  // picked up mid-pull: they run
  let r2 = L.raidStep(pulled, { ...him, mode: "held" }, { ...at, now: 1 }).raid;
  assert.equal(r2.phase, "flee"); assert.equal(r2.rescued, 1);
  // kicked mid-pull: he wrenches free toward the screen, they stagger back; the third kick and they run, he stands again
  let k = L.raidKick(pulled, him, 5);
  assert.equal(k.walker.x, him.x - L.RAID.wrench); assert.ok(!k.fled);
  let kr = k.raid, kw = k.walker; // thrown back over a few frames, then dazed where they land: no pulling meanwhile
  for (let t = 55; t < 5 + L.RAID.daze; t += 50) ({ raid: kr, walker: kw } = L.raidStep(kr, kw, { ...at, now: t }));
  assert.equal(kr.creatures[0].x, pulled.creatures[0].x + L.RAID.knock); assert.equal(kw.x, k.walker.x);
  assert.ok(L.raidKick(kr, kw, 500).missed, "they are still dazed out of reach: a miss");
  for (let t = 500; !k.fled && t < 20000; t += 50) { // click away: the kicks that reach land, until the third
    const kk = L.raidKick(kr, kw, t);
    if (kk.missed) ({ raid: kr, walker: kw } = L.raidStep(kr, kw, { ...at, now: t })); else { k = kk; kr = k.raid; kw = k.walker; }
  }
  assert.ok(k.fled); assert.equal(k.raid.hits, L.RAID.kicks); assert.equal(k.raid.phase, "flee"); assert.equal(k.walker.mode, "stand");
  assert.equal(L.raidKick(k.raid, k.walker, 8).raid, k.raid); // no kicking once they run
});

test("a flight: a plane of his size or, now and then, the seagull; each looks different", () => {
  const at = { floors: [], rects: [], wa: { x: 0, y: 0, w: 2000, h: 1000 } }, w = { mode: "stand", x: 1000, y: 800, dir: 1 };
  assert.equal(L.takeOff(w, { ...at, rnd: () => 0.2 }).bird, true); assert.equal(L.takeOff(w, { ...at, rnd: () => 0.9 }).bird, false);
  assert.equal(walkStep({ ...w, mode: "gone", since: 0 }, { ...at, dt: 0.05, now: 9999, speed: 60, g: 1, rnd: () => 0.2 }).bird, true);
  const under = (stage, bird) => turtle(new Uint8ClampedArray(56 * 56 * 4), "fly", stage, null, 0.3, 1, "clear", { bird }).slice(4 * 56 * 40).join(); // below his seat
  assert.equal(new Set([under(0, false), under(1, false), under(2, false), under(1, true)]).size, 4);
});

test("parachute: now and then he leaves the plane over the spot and drifts down onto the window", () => {
  const wa = { x: 0, y: 0, w: 1000, h: 800 }, rects = [[600, 500, 900, 700]], floors = floorsOf(rects, wa, 50);
  const at = { floors, rects, wa, dt: 0.05, speed: 50, g: 2400, free: true };
  let w = L.takeOff({ mode: "stand", x: 100, y: 800, dir: 1, until: 0 }, { floors, rects, wa, rnd: () => 0.2 });
  assert.ok(w.chute);
  let sawChute = false, prevY = 0, even = true;
  for (let i = 1; i < 800 && w.mode !== "stand"; i++) {
    w = walkStep(w, { ...at, now: i * 50 });
    if (w.mode === "chute") { if (sawChute) even &&= Math.abs(w.y - prevY - 4) < 1e-9; sawChute = true; prevY = w.y; assert.equal(w.x, w.tx); }
  }
  assert.ok(sawChute); assert.ok(even, "sinks at an even 4 px a step");
  assert.equal(w.y, 500); assert.ok(w.toured); assert.ok(!w.chute);
});

import * as U from "./study.js";
import {turtle} from "./turtle.js";

const state = () => ({...L.fresh(), ...U.defaults});
test("a corrupt main save is quarantined and the last good snapshot survives",()=>{
  const files=new Map([["x","{"],["x/bak",JSON.stringify({...state(),xp:128})]]);
  const s=U.restore({getItem:k=>files.get(k)??null,setItem:(k,v)=>files.set(k,v)},"x");
  assert.equal(s.xp,128);
  assert.ok([...files].some(([k,v])=>k.startsWith("x/bad/")&&v==="{"));
  for(const invalid of [{},{tasks:[],checks:{foo:5}},{...state(),xp:-1},{...state(),history:[{}]}])
    assert.throws(()=>U.parseSave(JSON.stringify(invalid)));
});
test("night rewards require a full focus minute",()=>{
  const start=new Date(2026,2,4,23).getTime(),q=L.startSession(25,start);
  const s=L.endSession(state(),q,start+1000).state;
  assert.equal(s.sessions,0);
  assert.equal(s.nightSession,false);
  assert.equal(L.classify({exe:"",title:"",idleMs:0},s),"unknown");
});
test("pause and suspend do not grant time",()=>{
  let q=U.advance(L.startSession(1,0),"focus","code",5000);
  q=U.advance(q,"focus","code",60000);
  assert.equal(q.pausedAt,5000);
  q=U.pause(q,80000);
  assert.equal(q.start,75000);
  q=U.advance(q,"focus","code",85000);
  assert.equal(q.focusSec,10);
  assert.equal(U.advance(q,"sleep","",90000).pausedAt,85000);
});
test("Pomodoro completes 2 focus rounds and both breaks without rewarding breaks",()=>{
  let s={...state(),rounds:2},q={...L.startSession(1,0),round:1,task:"Türkçe"};
  for(const duration of [1,5,1,15]){
    assert.equal(q.minutes,duration);
    const end=q.start+duration*60000;
    for(let n=q.start+5000;n<=end;n+=5000)q=U.advance(q,"focus","code",n);
    const r=U.close(s,q,end);s=r.state;q=r.follow;
  }
  assert.equal(q,null);assert.equal(s.sessions,2);assert.equal(s.xp,2);
  assert.deepEqual(U.stats(s.history).tasks,[["Türkçe",120]]);
});
test("clamp last sample, and keep only application names in stats",()=>{
  let q=L.startSession(1,0);
  q=U.advance(q,"distract","C:/private/name/browser.exe",4500);
  for(let t=9500;t<66000;t+=5000) q=U.advance(q,"focus","code",t);
  assert.equal(q.focusSec,55.5);assert.deepEqual(q.apps,{"browser.exe":4500});
});
test("purchases survive restart, cannot overdraw or charge twice",()=>{
  const s={...state(),focusMin:55};
  assert.equal(U.buy(s,"Kedi"),s);
  const next=U.parseSave(JSON.stringify(U.buy(s,"Çiçek")));
  assert.equal(U.balance(next),5);assert.equal(U.buy(next,"Çiçek"),next);
  assert.equal(next.xp,0);
});
test("memory refers to yesterday and goal",()=>{
  const s={...state(),history:[{day:"2026-03-04",task:"Ders",sec:3600}]};
  assert.match(U.message(s,new Date(2026,2,5)),/Dün 60/);
  assert.match(U.message(s,new Date(2026,2,4)),/tamam/);
});
test("turtle stays visible with all outfits, mirrored and in movement",()=>{
  for(const u of L.UNLOCKS)for(const dir of [-1,1])for(const face of ["normal","walk","chute","fly","focus","fish","sleepy","dance"]){
    const pixels=turtle(new Uint8ClampedArray(56*56*4),face,2,u.id,0.25,dir,"rain");
    assert.ok(pixels.filter((v,i)=>i%4===3&&v===255).length>300);
  }
});

import {pose} from "./poses.js";
test("pinned sizes never change progression and old saves still grow",()=>{
  const s={...state(),xp:440,pet:"classic",checks:{"2026-12-20":Array.from({length:40},(_,i)=>"t"+i)}};
  assert.equal(U.appearance(s).stage,2);
  const unlocked=L.unlocked(s);
  const saved=U.parseSave(JSON.stringify({...s,classicStage:"0",turtleStage:"2",classicScale:73}));
  assert.deepEqual(U.appearance(saved),{mode:"0",stage:0,ratio:.73,scale:73});
  assert.equal(U.appearance({...saved,pet:"turtle"}).stage,2);
  assert.equal(U.appearance({...saved,classicStage:"auto"}).stage,2);
  assert.equal(U.appearance({...saved,classicScale:0}).scale,100);
  assert.equal(saved.xp,s.xp);
  assert.deepEqual(L.unlocked(saved),unlocked);
  assert.equal(L.stageOf(L.totalChecks(saved)),2);
});
test("Tosbi's actions animate at all three ages",()=>{
  for(const age of [0,1,2])for(const [action,key] of [["wave","lift"],["hide","retract"],["munch","bite"]]){
    const values=[], frames=new Set();
    for(let i=0;i<80;i++){
      const t=i/20;
      values.push(pose(action,t,age===0)[key]);
      const frame=turtle(new Uint8ClampedArray(56*56*4),action,age,null,t);
      assert.ok(frame.some(v=>v!==0));
      frames.add(Buffer.from(frame).toString("base64"));
    }
    assert.ok(Math.max(...values)>.75 && Math.min(...values)<.15,action);
    assert.ok(frames.size>5,action);
  }
  // Dancing never lifts the feet off row 49 nor sinks below it.
  for(const age of [0,1,2])for(let i=0;i<60;i++){
    const frame=turtle(new Uint8ClampedArray(56*56*4),"dance",age,null,i/30);
    const filled=y=>Array.from({length:56},(_,x)=>frame[4*(56*y+x)+3]).some(Boolean);
    assert.ok(filled(49)&&!filled(50),"dance "+age+" "+i);
  }
  // Played once: the leaf slides in, is eaten, and does not grow back before the pose ends.
  for(const baby of [true,false])for(const t of [0,3.6,3.99])assert.equal(pose("munch",t,baby).leaf,0);
});

test("New Year: the season, the last ten seconds, one party a year; a new user starts with no tasks",()=>{
  assert.deepEqual(["2026-12-19","2026-12-20","2027-01-05","2027-01-06"].map(L.newYearSeason),[false,true,true,false]);
  assert.equal(L.newYear(new Date(2026,11,31,23,59,49)),null);
  assert.equal(L.newYear(new Date(2026,11,31,23,59,50)),10);
  assert.equal(L.newYear(new Date(2026,11,31,23,59,59,500)),1);
  assert.equal(L.newYear(new Date(2027,0,1),2026),"now");
  assert.equal(L.newYear(new Date(2027,0,1,9),2027),null);
  assert.deepEqual(L.fresh().tasks,[]);
  const old=U.parseSave(JSON.stringify({...L.fresh(),tasks:[{id:"t1",title:"Kod"}],checks:{"2026-12-01":["t1"]},xp:10,santa:true,outfit:"santa"}));
  assert.deepEqual([old.tasks.length,old.checks["2026-12-01"],old.xp,old.outfit,old.festive],[1,["t1"],10,"santa",true]);
  assert.ok(L.unlocked(old).includes("santa")&&!L.unlocked(L.fresh()).includes("santa"));
});

test("Tosbi stands on the floor, moves when carried and never leaves the frame",()=>{
  const draw=(face,stage,t,dir=1)=>turtle(new Uint8ClampedArray(56*56*4),face,stage,null,t,dir);
  const on=(f,x,y)=>f[4*(56*y+x)+3]>0, all=Array.from({length:56},(_,i)=>i);
  for(const stage of [0,1,2])for(let i=0;i<60;i++){
    for(const face of ["normal","walk","land","sleepy","sulk","angry","dizzy","cry","step","hide"]){
      const f=draw(face,stage,i/15);
      assert.ok(all.some(x=>on(f,x,49))||face==="hide",face+" floats "+i);
      assert.ok(!all.some(x=>on(f,x,50)),face+" sinks "+i);
    }
    for(const face of ["dance","step"])for(const dir of [-1,1]){
      const f=draw(face,stage,i/15,dir);
      assert.ok(!all.some(y=>on(f,0,y)||on(f,55,y)),face+" is cut at the side "+i);
    }
  }
  for(const face of ["held","fall","chute"])
    assert.ok(new Set(Array.from({length:20},(_,i)=>Buffer.from(draw(face,1,i/10)).toString("base64"))).size>3,face);
});

test("Tosbi stands on two hind feet, flips above ground and lands in both directions",()=>{
  for(const stage of [0,1,2])for(const dir of [-1,1]){
    const draw=t=>turtle(new Uint8ClampedArray(56*56*4),"wave",stage,null,t,dir);
    const row=(frame,y)=>Array.from({length:56},(_,x)=>frame[4*(56*y+x)+3]);
    for(const t of [.8,1.3,2.6]){
      const feet=row(draw(t),49);
      assert.equal(feet.filter((v,i)=>v&&!feet[i-1]).length,2);
    }
    assert.equal(draw(3.98).slice(32*56*4).some(Boolean),false);
    assert.ok(row(draw(4.7),49).some(Boolean));
    for(let i=0;i<105;i++){
      const frame=draw(i/20);
      assert.ok(frame.filter((v,k)=>k%4===3&&v).length>250);
      assert.ok(!row(frame,0).some(Boolean));
    }
  }
});

test("his house: dropped beside him, falls when its window closes, keeps him between its walls", () => {
  const wa = { x: 0, y: 0, w: 1920, h: 1040 }, win = [300, 500, 1500, 900], me = { x: 700, y: 500 }, open = { floors: L.floorsOf([win], wa, 60), rects: [win], wa };
  const h = L.houseSpot(me, open);
  assert.equal(h.y, 500); assert.ok(h.x - 210 >= 300 && h.x + 210 <= 1500 && Math.abs(h.x - me.x) >= 210);
  assert.equal(L.houseSpot(me, { ...open, floors: L.floorsOf([[600, 500, 900, 900]], wa, 60), rects: [[600, 500, 900, 900]] }).y, 1040); // too narrow
  assert.equal(L.houseSpot({ x: 700, y: 200 }, { ...open, floors: L.floorsOf([[300, 200, 1500, 900]], wa, 60), rects: [[300, 200, 1500, 900]] }).y, 1040); // no headroom
  assert.ok(L.houseSpot({ x: 1900, y: 1040 }, open).x <= 1710); // whole on the screen
  assert.equal(L.houseStep(h, { ...open, dt: 0.016, g: 2400 }), h);
  let f = h; const closed = { floors: L.floorsOf([], wa, 60), rects: [], wa };
  for (let i = 0; i < 200; i++) f = L.houseStep(f, { ...closed, dt: 0.016, g: 2400 });
  assert.deepEqual([f.y, f.vy], [1040, 0]);
  const far = { x: 2500, y: 700, vy: 0 }; assert.equal(L.houseStep(far, { ...closed, dt: 0.016, g: 2400 }), far); // on the other screen
  let w = { mode: "walk", x: f.x, y: f.y, vy: 0, dir: 1, until: 1e9 };
  for (let i = 0; i < 2000; i++) { w = L.walkStep(w, { ...L.houseWorld(f), dt: 0.016, now: i * 16, free: true, speed: 45, g: 2400 }); assert.ok(Math.abs(w.x - f.x) <= 131); }
  assert.equal(w.y, f.y);
});

test("the level wheel: a spin per new level once, no prize twice, gifts cost no gold", () => {
  let s = U.levelUp({ ...L.fresh(), ...U.defaults, xp: 190, focusMin: 60 });
  assert.deepEqual([s.wheelLevel, s.spins], [1, 1]); // the first one is a present
  assert.equal(U.levelUp(s), s);
  s = U.levelUp({ ...s, xp: 610 }); assert.deepEqual([s.wheelLevel, s.spins], [4, 4]); // three levels at once
  assert.equal(U.levelUp({ ...s, xp: 390 }).spins, 4); assert.equal(U.levelUp({ ...s, xp: 610 }).spins, 4); // unticked and ticked again
  const gift = U.award(s, { kind: "item", id: "Pencere" });
  assert.equal(U.balance(gift), 60); assert.equal(U.balance(U.parseSave(JSON.stringify(gift))), 60);
  assert.equal(U.balance(U.buy(gift, "Çiçek")), 10); // a bought one still costs
  assert.equal(U.award({ ...s, spins: 0 }, { kind: "gold", n: 50 }).bonus, undefined);
  s = { ...s, spins: 60 };
  for (let i = 0; i < 60; i++) { const w = U.wheel(s); assert.equal(w.length, 8); s = U.award(s, w[i % 8]); }
  assert.equal(new Set([...s.won, ...s.items]).size, s.won.length + s.items.length); // nothing twice
  assert.equal(s.won.length + s.items.length, Object.values(U.PRIZES).flat().length);
  assert.ok(U.wheel(s).every((p) => p.kind === "gold")); // all won: gold
  assert.ok(L.unlocked(s).includes("wizard")); assert.ok(U.parseSave(JSON.stringify(s)).weapon);
  assert.equal(U.parseSave(JSON.stringify({ ...s, won: [], weapon: "sword" })).weapon, null);
  assert.throws(() => U.parseSave(JSON.stringify({ ...s, spins: -1 })));
});

test("a weapon in a raid: the hammer needs one hit, the water pistol reaches far", () => {
  const w = { mode: "stand", x: 500, y: 800 }, at = (d) => ({ side: 1, px: 1920, y: 800, phase: "come", creatures: [{ x: 500 + d, kind: 0 }] });
  assert.ok(!L.raidKick(at(60), w, 1).fled); assert.ok(L.raidKick(at(60), w, 1, 1, L.WEAPONS.hammer).fled);
  assert.ok(L.raidKick(at(200), w, 1).missed); assert.ok(!L.raidKick(at(200), w, 1, 1, L.WEAPONS.water).missed);
});

test("a Pomodoro keeps its lesson windows through the breaks and drops them at the end", () => {
  const s = { ...L.fresh(), ...U.defaults, rounds: 2 }; let q = { ...L.startSession(25, 0), study: ["Ders - YouTube"], round: 1, duration: 25, task: "Genel" }, seen = [];
  for (let i = 0; q && i < 9; i++) { seen.push(q.study[0]); q = U.close(s, q, q.start + q.minutes * 60000).follow; }
  assert.deepEqual(seen, Array(4).fill("Ders - YouTube")); // two rounds, two breaks
  assert.equal(L.classify({ exe: "opera.exe", title: "Ders - YouTube", idleMs: 0 }, s, [seen[2]]), "focus");
});

test("walking: both characters step with hind and front legs, a foot always on the floor", () => {
  const shapes = (stage, draw, x0, x1) => new Set(Array.from({ length: 16 }, (_, i) => {
    const px = draw(stage, i / 20 + 0.001), row = [];
    for (let x = x0; x < x1; x++) row.push(px[4 * (56 * 49 + x) + 3] > 200 ? 1 : 0);
    return row.join("");
  }));
  const frame = createFrame(56, 56), claude = (stage, t) => {
    const px = new Uint8ClampedArray(56 * 56 * 4), fx = createFx(walkFx, { x: 28, y: 50, stage, mode: "walk", dir: 1 });
    fx.update(t); clearFrame(frame); fx.draw(frame); composite(frame, px, null); return px;
  };
  const tosbi = (stage, t) => turtle(new Uint8ClampedArray(56 * 56 * 4), "walk", stage, null, t);
  for (const draw of [claude, tosbi]) for (const stage of [0, 1, 2]) {
    assert.ok(shapes(stage, draw, 0, 28).size > 3, "hind"); assert.ok(shapes(stage, draw, 28, 56).size > 3, "front");
    assert.ok([...shapes(stage, draw, 0, 56)].every((r) => r.includes("1")), "on the floor");
  }
});
