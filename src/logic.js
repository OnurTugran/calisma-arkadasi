// Pure rules of the study pet: tasks, streak, XP, evolution, patience and which face to show.
// No DOM, no Tauri: app.js feeds it, logic.test.js checks it (node --test).

export const STAGES = [
  { name: "Yavru", at: 0 },
  { name: "Claude", at: 10 },
  { name: "Usta", at: 40 },
];
export const TASK_XP = 10; // bonus per ticked task
export const SLEEP_MS = 10 * 60e3, DIZZY_MIN = 180, WORRY_MIN = 5;
export const DELTA = { focus: 1, distract: -4, unknown: 0, sleep: 0 }; // patience per 5 s sample

export const DEFAULT_BLOCK = ["youtube", "netflix", "twitch", "instagram", "tiktok", "twitter", "reddit", "steam.exe", "epicgames", "valorant", "league of legends", "9gag", "prime video", "disney+"];

/** local calendar day as YYYY-MM-DD */
export const dayOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (day, n) => { const [y, m, d] = day.split("-").map(Number); return dayOf(new Date(y, m - 1, d + n)); };

/** the New Year weeks: the hat is given out, snow falls (day: YYYY-MM-DD) */
export const newYearSeason = (day) => day.slice(5) >= "12-20" || day.slice(5) <= "01-05";
/** seconds left to midnight in the last ten of the year, "now" on January 1 until it has been celebrated (seen: that year), else null */
export function newYear(d, seen) {
  if (d.getMonth() === 0 && d.getDate() === 1) return seen === d.getFullYear() ? null : "now";
  const left = Math.ceil((new Date(d.getFullYear() + 1, 0, 1) - d) / 1000);
  return left <= 10 ? left : null;
}

export function fresh() {
  return {
    tasks: [], // a new user adds their own
    checks: {}, // day -> [task ids ticked that day]
    v: 2, xp: 0, focusMin: 0, sessions: 0, nightSession: false,
    bestStreak: 0, lastStreak: 0, outfit: null,
    block: DEFAULT_BLOCK, always: [], // always: words whose windows are always study (TryHackMe), block list or not
  };
}

export const totalChecks = (s) => Object.values(s.checks).reduce((n, l) => n + l.length, 0);
export const isChecked = (s, id, today) => (s.checks[today] || []).includes(id);

/** days in a row with at least one tick, ending today (or yesterday, while today is still open) */
export function streak(s, today) {
  let d = (s.checks[today] || []).length ? today : addDays(today, -1), n = 0;
  while ((s.checks[d] || []).length) { n++; d = addDays(d, -1); }
  return n;
}

export function stageOf(checks) {
  let i = 0;
  while (i + 1 < STAGES.length && checks >= STAGES[i + 1].at) i++;
  return i;
}
/** ticks still needed for the next stage, or 0 at the last one */
export const toNext = (checks) => { const i = stageOf(checks); return i + 1 < STAGES.length ? STAGES[i + 1].at - checks : 0; };

/** tick or untick a task for today; returns the new state and the face it earns */
export function toggleTask(s, id, today) {
  const list = s.checks[today] || [], on = list.includes(id);
  const before = { stage: stageOf(totalChecks(s)), streak: streak(s, today) };
  const next = { ...s, checks: { ...s.checks, [today]: on ? list.filter((x) => x !== id) : [...list, id] }, xp: Math.max(0, s.xp + (on ? -TASK_XP : TASK_XP)) };
  if (on) return { state: next, flash: null };
  const n = totalChecks(next), st = streak(next, today);
  next.bestStreak = Math.max(s.bestStreak, st);
  next.lastStreak = st;
  let flash = "hop";
  if (stageOf(n) > before.stage) flash = "starry";
  else if (st > before.streak && st > s.bestStreak && s.bestStreak > 0) flash = "cool";
  else if (st === 7 && before.streak === 6) flash = "love";
  else if (toNext(n) === 1) flash = "starry";
  return { state: next, flash };
}

/** at start-up: was a streak lost since last time? */
export function checkStreakLost(s, today) {
  const st = streak(s, today);
  return { state: { ...s, lastStreak: st }, flash: s.lastStreak > 0 && st === 0 ? "sad" : null };
}

/** mark or unmark a window title as this session's lesson; the marks go with the session */
/** a word for the "always study" list from a window title: the title less the browser's name at its end */
export const studyWord = (title, exe = "") => {
  const app = exe.split(/[\\/]/).pop().replace(/\.exe$/i, "").toLowerCase(), parts = title.split(/ [-–—|] /);
  if (parts.length > 1 && app && parts.at(-1).toLowerCase().includes(app)) parts.pop();
  return parts.join(" - ").trim();
};
export const toggleStudy = (sess, title) => ({ ...sess, study: (sess.study || []).includes(title) ? sess.study.filter((t) => t !== title) : [...(sess.study || []), title] });

// ---------- "take me to …": a typed command picks one of the open windows by its words (no model, plain rules) ----------
// words that only say "go there", or where (goTarget reads those itself)
const FILLER = new Set("git gidelim gidek gotur goturur ac acar acalim bana beni lutfen hadi su bu sekme sekmesi sekmesine sekmeye pencere penceresi penceresine pencereye istiyorum istiyom isterim gitmek gec gecelim ile ve uygulama uygulamasi uygulamasina".split(" "));
// lower case without accents (ç→c, ı→i, ü→u), so "Kodlar'a" and "kodlara" both read "kodlar…"
const plain = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i").replace(/’/g, "'");
/** a one-word command as plain lower case letters ("Kızgın!" → "kizgin"), for the face commands */
export const plainWord = (s) => plain(s).replace(/[^a-z]/g, "");
// the words that name a window; the part after an apostrophe is a Turkish ending, and a program's run-together name comes in parts (WindowsTerminal → windows terminal)
const words = (s) => plain(s.replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2"))
  .split(/[^\p{L}\p{N}']+/u).map((w) => w.split("'")[0]).filter((w) => w.length >= 3 && !FILLER.has(w));
// how many of the wanted words a window's title or program name has; a word matches when one starts with the other (a Turkish ending: "youtubea", or a short "insta")
const score = (want, w) => {
  const have = words(`${w.title} ${(w.exe || "").split(/[\\/]/).pop().replace(/\.exe$/i, "")}`);
  return want.filter((a) => have.some((h) => h.startsWith(a) || a.startsWith(h))).length;
};
/** the open window { exe, title } a command means: the one whose title or program name shares most words with it.
 *  Ties go to the first in the list (the top of the z-order); null when no word matches. */
export function findWindow(text, windows) {
  const want = words(text);
  let best = null, top = 0;
  for (const w of windows) { const n = score(want, w); if (n > top) { top = n; best = w; } }
  return best;
}
const DIRS = Object.fromEntries([
  ["left", "sol sola soldaki soldakine soldakini"], ["right", "sag saga sagdaki sagdakine sagdakini"],
  ["up", "ust uste ustte ustteki usttekine usttekini yukari yukariya yukarida yukaridaki yukaridakine"],
  ["down", "alt alta altta alttaki alttakine asagi asagiya asagida asagidaki asagidakine"],
].flatMap(([d, ws]) => ws.split(" ").map((w) => [w, d])));
const ON_TOP = new Set(["ustune", "tepesine", "uzerine", "cik", "cikalim", "cikar"]);
for (const w of [...Object.keys(DIRS), ...ON_TOP]) FILLER.add(w); // where-words never name a window
/** a command with its where: "soldaki pencere", "sağdaki chrome'a git", "youtube'un üstüne çık", "üstüne çık".
 *  me: his feet on screen { x, y }; each window's rect [l, t, r, b] (open_windows). Returns { w, onTop } or null.
 *  A direction picks the nearest window (by centres) that way among those the other words name, or among all when they name none;
 *  "on top" alone means the nearest window; "up" ("üste") always means onto it. Without either it is findWindow. */
// wa: his screen's work area; with it, only windows whose middle is on that screen count for a direction or "on top"
export function goTarget(text, windows, me, wa = null) {
  const toks = plain(text).split(/[^\p{L}\p{N}]+/u), dir = toks.map((t) => DIRS[t]).find(Boolean) ?? null, onTop = toks.some((t) => ON_TOP.has(t));
  if (!dir && !onTop) { const w = findWindow(text, windows); return w && { w, onTop: false }; }
  const mid = (r) => ({ x: (r[0] + r[2]) / 2, y: (r[1] + r[3]) / 2 }), far = (w) => Math.hypot(mid(w.rect).x - me.x, mid(w.rect).y - me.y);
  const that = { left: (c) => c.x < me.x, right: (c) => c.x > me.x, up: (c) => c.y < me.y, down: (c) => c.y > me.y }[dir] ?? (() => true);
  const here = (c) => !wa || (c.x >= wa.x && c.x < wa.x + wa.w && c.y >= wa.y && c.y < wa.y + wa.h);
  // a minimised window has no place (rect 0, the shell's open_windows): never "the one on the left"
  // Asked for by name ("discord'un üstüne", "discord üste"), it may be minimised or on another screen: it is brought to the front first.
  const want = words(text), placed = (w) => !!w.rect && w.rect[2] > w.rect[0] && here(mid(w.rect));
  let ways = windows.filter((w) => placed(w) && that(mid(w.rect)));
  if (want.length && (!dir || dir === "up") && !ways.some((w) => score(want, w))) ways = windows;
  const scored = ways.map((w) => [w, score(want, w)]), best = Math.max(0, ...scored.map((x) => x[1])); // the best name match that way
  if (want.length && !best) return null; // a name that is no window's there
  const pick = scored.filter((x) => x[1] === best).map((x) => x[0]).sort((a, b) => placed(b) - placed(a) || (placed(a) ? far(a) - far(b) : 0))[0];
  return pick ? { w: pick, onTop: onTop || dir === "up" } : null; // the one above him: he can only get there by climbing on
}

/** one foreground sample { exe, title, idleMs } in a session → focus | distract | unknown | sleep.
 *  Starting a session says "I am studying now": every window but the block list counts, whatever it is, mouse at rest or not. */
export function classify(sample, s, study = []) { // study: window titles marked "this is my lesson" in this session
  if (sample.idleMs >= SLEEP_MS) return "sleep";
  if (!sample.exe && !sample.title) return "unknown";
  const hay = `${(sample.exe || "").split(/[\\/]/).pop()} ${sample.title || ""}`.toLowerCase();
  if (hay.includes("calisma-arkadasi")) return "unknown"; // its own panel
  // marked this session (that window) or for good (a word in it): study, even on the block list (a lecture on YouTube)
  if (study.includes(sample.title) || (s.always || []).some((w) => w && hay.includes(w.toLowerCase()))) return "focus";
  if (s.block.some((w) => w && hay.includes(w.toLowerCase()))) return "distract";
  return "focus";
}

export function startSession(minutes, now = Date.now()) {
  return { start: now, minutes, patience: 100, focusSec: 0, checked: false, lost: false, study: [] };
}

/** feed one 5 s sample into a running session */
export function sampleSession(sess, kind, sec = 5) {
  const patience = Math.max(0, Math.min(100, sess.patience + DELTA[kind]));
  return { ...sess, patience, focusSec: sess.focusSec + (kind === "focus" ? sec : 0), lost: sess.lost || patience === 0 };
}

/** close a session: XP = focused minutes, none if patience hit 0 */
export function endSession(s, sess, now = Date.now()) {
  const done = now - sess.start >= sess.minutes * 60e3, min = Math.floor(sess.focusSec / 60);
  const hour = new Date(sess.start).getHours();
  return {
    state: { ...s, xp: s.xp + (sess.lost ? 0 : min), focusMin: s.focusMin + min, sessions: s.sessions + Number(min >= 1), nightSession: s.nightSession || (min >= 1 && (hour >= 22 || hour < 5)) },
    flash: done ? "laugh" : "cry",
    xp: sess.lost ? 0 : min,
  };
}

/**
 * The face to show now. A flash (a short reaction) wins; then sleep; then, in a session, the patience bands
 * of the plan (70+ focused, 40–69 restless detective, 1–39 angry, 0 sulking).
 */
export function faceOf({ sess, idleMs = 0, now = Date.now(), flash = null, doneToday = false }) { // doneToday: a task ticked today, before the session too
  if (flash) return flash;
  if (idleMs >= SLEEP_MS) return "sleepy";
  if (!sess) return "normal";
  const p = sess.patience, elapsed = (now - sess.start) / 60e3, left = sess.minutes - elapsed;
  if (sess.lost || p === 0) return "sulk";
  if (p < 40) return "angry";
  if (p < 70) return "detective";
  if (elapsed >= DIZZY_MIN) return "dizzy";
  if (left <= WORRY_MIN && !sess.checked && !doneToday) return "worry";
  return "focus";
}

/** outfits and how they open (the plan's table) */
export const UNLOCKS = [
  { id: "fener", rule: "Baştan açık", ok: () => true },
  { id: "headphones", rule: "İlk odak oturumu", ok: (s) => s.sessions >= 1 },
  { id: "frog", rule: "3 günlük seri", ok: (s) => s.bestStreak >= 3 },
  { id: "strawberry", rule: "10 görev", ok: (s, n) => n >= 10 },
  { id: "cat", rule: "Gece oturumu", ok: (s) => s.nightSession },
  { id: "flowers", rule: "7 günlük seri", ok: (s) => s.bestStreak >= 7 },
  { id: "mushroom", rule: "25 görev", ok: (s, n) => n >= 25 },
  { id: "beret", rule: "10 saat toplam odak", ok: (s) => s.focusMin >= 600 },
  { id: "party", rule: "İkinci evre", ok: (s, n) => stageOf(n) >= 1 },
  { id: "grad", rule: "Son evre", ok: (s, n) => stageOf(n) >= 2 },
  { id: "scarf", rule: "5 odak oturumu", ok: (s) => s.sessions >= 5 },
  { id: "bow", rule: "20 görev", ok: (s, n) => n >= 20 },
  { id: "pirate", rule: "14 günlük seri", ok: (s) => s.bestStreak >= 14 },
  { id: "viking", rule: "20 saat toplam odak", ok: (s) => s.focusMin >= 1200 },
  { id: "crown", rule: "30 günlük seri", ok: (s) => s.bestStreak >= 30 },
  { id: "santa", rule: "Yılbaşı zamanı uygulamayı aç", ok: (s) => !!s.santa },
  ...["wizard", "chef", "cowboy"].map((id) => ({ id, rule: "Seviye çarkı", ok: (s) => !!s.won?.includes(id) })),
];
export const unlocked = (s) => { const n = totalChecks(s); return UNLOCKS.filter((u) => u.ok(s, n)).map((u) => u.id); };

/** beats from a stream of loudness levels (~30 a second, any scale): hear(level, ms) each sample, look(ms) for the dance.
 *  Fed the bass it finds the kicks; fed the highs (minGap 120, groove false) the hi-hats. */
export function beatTracker({ minGap = 280, groove = true } = {}) {
  // A beat is a rise well above the level of the last second, measured against how much it swings and against
  // the song's own loudness (so a quiet and a loud, compressed song both count), at least minGap ms after the last one.
  // If the music plays on but no beat stands out for a while (a soft song, a long note), the beat carries on
  // at the last tempo, so he keeps moving.
  let mean = 0, varc = 0, loud = 0, prev = 0, times = [], count = 0;
  const gap = () => { const g = times.slice(0, -1).map((t, i) => t - times[i + 1]); return g.length ? g.reduce((a, b) => a + b) / g.length : 600; };
  const add = (now) => { times = [now, ...times].slice(0, 5); count++; };
  return {
    hear(v, now) {
      const d = v - mean;
      mean += d * 0.05; varc += (d * d - varc) * 0.05; loud += (v - loud) * 0.01;
      const since = now - (times[0] ?? -Infinity), on = loud > 1e-5 && mean > 0.3 * loud; // music, not a pause
      if (on && v > prev && d > Math.max(0.15 * loud, 1.2 * Math.sqrt(varc)) && since > minGap) add(now);
      else if (groove && on && since > 1.5 * Math.min(1200, Math.max(300, gap()))) add(now); // keep the groove
      prev = v;
    },
    bpm: () => 60000 / gap(),
    look(now) {
      const energy = Math.min(1, Math.max(0, (60000 / gap() - 80) / 60)); // 80 bpm and under calm, 140 and over lively
      return { ages: times.map((t) => (now - t) / 1000), energy, beatNo: count };
    },
  };
}

/** what kind of song it sounds like, from what the shell hears ([bass, mids, highs] ~30 times a second) and the kicks
 *  the beat tracker counts (its beatNo). Measured on free clips of each kind (club, rock, trap, lofi, piano, strings):
 *  punch, how sharply the bass rises (its rises over its level), splits songs with drums (0.12..0.17) from those
 *  without (0.06..0.09), whatever their share of bass; the highs' punch is a trap's crisp hats (0.38) against a rock
 *  guitar's steady hiss (0.04). Kinds: "chill" (no drums, or slow ones: piano, strings, film music, lofi),
 *  "rock", "rap" (heavy 808s, crisp hats), "edm" (fast kicks: club), "pop" (drums, none of those).
 *  All averaged over ~6 s; a kind is harder to enter than to keep, and it changes only after the new kind has held for 4 s. */
export function styleTracker() {
  let avg = [0, 0, 0], flux = [0, 0, 0], prev = [0, 0, 0], rate = 1, lastNo = null, style = "chill", cand = "chill", since = 0;
  const kind = ([lo], punch, punchHi) => {
    const m = (k) => (k === style ? -1 : 1); // hysteresis: a limit is a little further off for a kind to enter than to keep
    if (punch < 0.1 - 0.01 * m("chill") || rate < 1 - 0.1 * m("chill")) return "chill";
    if (punchHi < 0.06 - 0.01 * m("rock")) return "rock";
    if (lo >= 0.45 + 0.03 * m("rap") || punchHi >= 0.25 + 0.03 * m("rap")) return "rap";
    if (rate >= 1.5 + 0.1 * m("edm")) return "edm";
    return "pop";
  };
  const t = {
    hear(bands, beatNo, now) {
      for (let i = 0; i < 3; i++) { avg[i] += (bands[i] - avg[i]) * 0.005; flux[i] += (Math.max(0, bands[i] - prev[i]) - flux[i]) * 0.005; }
      prev = bands;
      if (lastNo !== null) rate += ((beatNo - lastNo) * 30 - rate) * 0.005; // kicks a second (30 hears a second)
      lastNo = beatNo;
      const sum = avg[0] + avg[1] + avg[2];
      const next = sum > 1e-5 ? kind(avg.map((a) => a / sum), flux[0] / (avg[0] || 1), flux[2] / (avg[2] || 1)) : style;
      if (next !== cand) { cand = next; since = now; }
      if (cand !== style && now - since >= 4000) style = cand;
      return style;
    },
    get style() { return style; },
    shares: () => { const sum = avg[0] + avg[1] + avg[2] || 1; return avg.map((a) => a / sum); },
    /** what it goes by, for the music log: [bass punch, highs punch, kicks a second] */
    feel: () => [flux[0] / (avg[0] || 1), flux[2] / (avg[2] || 1), rate],
  };
  return t;
}

/** a kind the song's name tells better than its sound: "holigan" (a Fenerbahçe anthem), "efkar" (a sad Turkish song), "halay" (a dance tune), "hacker"
 *  (Mr. Robot, synthwave…), "sax" (sax or jazz in the name, a famous sax song), or null. The sound alone (three bands)
 *  cannot tell a sax from a voice. Words are matched as the start of a word, accents dropped. */
const BY_NAME = {
  holigan: ["fenerbahce", "fener ", "sari lacivert", "kanarya "], // before the others: an anthem is an anthem, whoever sings it
  hacker: ["mr robot", "mr. robot", "mac quayle", "hacker", "matrix", "cyberpunk", "synthwave", "darksynth", "perturbator", "kavinsky", "carpenter brut", "tron", "fsociety"],
  sax: ["sax", "saksafon", "saksofon", "jazz", "caz ", "kenny g", "careless whisper", "baker street", "epic sax", "yakety", "pink panther", "candy dulfer", "dave koz", "boney james"],
  horon: ["horon", "kemence", "karadeniz", "hamsi", "kazim koyuncu", "trabzon", "rize", "laz "],
  kovboy: ["country", "cowboy", "kovboy", "yeehaw", "old town road", "cotton eye joe", "western", "johnny cash", "dolly parton", "banjo", "rodeo"],
  robot: ["robot", "daft punk", "kraftwerk", "android", "cyborg", "beep boop"],
  halay: ["halay", "oyun havasi", "roman havasi", "ciftetelli", "dugun", "kolbasti", "9/8"],
  efkar: ["efkar", "hasret", "ayrilik", "gozyas", "aglama", "agla", "dertli", "derdim", "kader", "sensiz", "gurbet", "huzun", "yalniz", "vefasiz", "unut", "gitme", "ah be", "muslum gurses", "ferdi tayfur", "orhan gencebay", "bergen", "azer bulbul", "hakan altun", "ibrahim tatlises", "cengiz kurtoglu", "emrah", "mahsun kirmizigul", "selda bagcan", "cem adrian", "sezen aksu"],
};
export function nameStyle(title = "", artist = "") {
  const s = ` ${plain(`${title} ${artist}`).replace(/[^a-z0-9./ ]+/g, " ")} `; // a word ending in a space ("caz ") is matched whole
  return Object.keys(BY_NAME).find((k) => BY_NAME[k].some((w) => s.includes(` ${w}`))) ?? null;
}

// ---------- walking about the screen ----------
// All in physical screen pixels. Clawd's point is where his feet touch: (x, y).
// A floor is the top or bottom edge of a visible window, or the top of the taskbar (the work area's bottom).
// rects come top of the z-order first; a point of an edge where a window higher up covers it is no floor.

/** floors from the window rects [l, t, r, b] and the work area {x, y, w, h}; head: room he needs above his feet.
 *  ledges: lines inside windows (the shell's ledges) as { x0, x1, y, rect }, rect the window's as it was then: one
 *  whose window has moved or closed since is dropped */
export function floorsOf(rects, wa, head, ledges = []) {
  const out = [{ x0: wa.x, x1: wa.x + wa.w, y: wa.y + wa.h, z: -1 }]; // the taskbar's top: nothing covers it
  const add = (x0, x1, y, z) => { x0 = Math.max(x0, wa.x); x1 = Math.min(x1, wa.x + wa.w); if (x1 - x0 > 40 && y - head >= wa.y && y < wa.y + wa.h) out.push({ x0, x1, y, z }); };
  rects.forEach(([l, t, r, b], z) => { add(l, r, t, z); add(l, r, b, z); });
  for (const g of ledges) {
    const z = rects.findIndex((r) => r.every((v, i) => v === g.rect[i]));
    if (z >= 0) add(g.x0, g.x1, g.y, z);
  }
  return out;
}
const covered = (rects, z, x, y) => rects.some(([l, t, r, b], j) => j < z && x > l && x < r && y > t && y < b); // z -1 (the taskbar): never covered
const holds = (f, rects, x) => x >= f.x0 && x <= f.x1 && !covered(rects, f.z, x, f.y - 1);
/** the floor his feet are on (within a couple of pixels), or null */
export function floorUnder(floors, rects, x, y) {
  return floors.find((f) => Math.abs(f.y - y) <= 2 && holds(f, rects, x)) ?? null;
}
/** the first floor met falling from y0 to y1 at x, or null */
export function landingOn(floors, rects, x, y0, y1) {
  return floors.filter((f) => f.y > y0 && f.y <= y1 && holds(f, rects, x)).sort((a, b) => a.y - b.y)[0] ?? null;
}

/** one step of his life on the floors. w: {mode: "stand"|"walk"|"fall"|"held"|"gone"|"fly", x, y, vy, dir, until, landed, arrived}
 *  Thrown off the screen (below the taskbar, past a side) he is "gone"; GONE_MS later he flies back in by plane from a side,
 *  glides down onto the floor under a spot on the screen and lands (arrived: when, so the app can make him cross).
 *  free: he may wander off by himself (nothing else on his mind); speed and g in px/s and px/s². rnd: 0..1
 *  off: px below the work area where he (window and all) is out of sight, so he slides away under the taskbar first */
// dance: music is on, so now and then he travels in a dance ("step" mode, w.travel "waltz" | "zeybek") at stepSpeed
// tourChance: at each new idea while free, the chance he takes the plane for a trip of his own (takeOff)
export function walkStep(w, { floors, rects, wa, dt, now, free, dance = false, speed, stepSpeed = speed, g, off = 400, tourChance = 0, rnd = Math.random }) {
  w = { ...w };
  if (w.mode === "held" || w.mode === "pulled") return w; // in a hand, or in the ASCII creatures' (raidStep)
  const bottom = wa.y + wa.h;
  if (w.mode === "fall") {
    const vy = w.vy + g * dt, y1 = w.y + vy * dt, f = landingOn(floors, rects, w.x, w.y, y1);
    if (f) return { ...w, mode: "stand", y: f.y, vy: 0, landed: now, until: now + 1500 + rnd() * 3000 };
    return y1 > bottom + off ? { ...w, mode: "gone", since: now, vy: 0 } : { ...w, y: y1, vy }; // off: how far below he is out of sight, window and all
  }
  if (w.mode === "gone") {
    if (now - w.since < GONE_MS) return w;
    const dir = rnd() < 0.5 ? 1 : -1, tx = wa.x + 200 + rnd() * Math.max(0, wa.w - 400);
    return { ...w, mode: "fly", dir, tx, chute: rnd() < CHUTE, bird: rnd() < BIRD, x: dir > 0 ? wa.x - 150 : wa.x + wa.w + 150, y: wa.y + wa.h * 0.3 };
  }
  if (w.mode === "fly") { // (a trip of his own: climb to w.cruise first) cruise in, slow down and glide onto the floor under the spot
    const left = w.tx - w.x, hs = Math.min(6 * speed, Math.max(speed, Math.abs(left) * 1.5)), x = Math.abs(left) < hs * dt ? w.tx : w.x + Math.sign(left) * hs * dt;
    const climbed = w.cruise == null || w.climbed || Math.abs(w.y - w.cruise) < 4;
    const ground = landingOn(floors, rects, w.tx, w.y - 1, bottom) ?? { y: bottom }, near = climbed && Math.abs(w.tx - x) < 12 * speed;
    if (w.chute && climbed && x === w.tx) return { ...w, x, mode: "chute", vy: 0 }; // over the spot: out of the plane, canopy open
    const y = near && !w.chute ? w.y + (ground.y - w.y) * Math.min(1, dt * 3) : climbed ? w.y : w.y + (w.cruise - w.y) * Math.min(1, dt * 2);
    if (near && x === w.tx && Math.abs(ground.y - y) < 2) return touchDown(w, x, ground.y, now);
    return { ...w, x, y, climbed };
  }
  if (w.mode === "chute") { // drifting down at an even pace onto the first floor under him
    const y1 = w.y + CHUTE_V * speed * dt, f = landingOn(floors, rects, w.x, w.y, y1);
    return f ? touchDown(w, w.x, f.y, now) : { ...w, y: y1 };
  }
  if (!floorUnder(floors, rects, w.x, w.y)) return { ...w, mode: "fall", vy: 0 }; // his floor went away (window closed, moved)
  if (w.goal != null) { // sent to a window: straight there at a trot, whatever else is on his mind (off a ledge he falls and goes on)
    const left = w.goal - w.x, d = 2 * speed * dt;
    if (Math.abs(left) <= d) return { ...w, x: w.goal, goal: null, mode: "stand", reached: now, until: now + 3000 };
    return { ...w, mode: "walk", dir: Math.sign(left), x: w.x + Math.sign(left) * d };
  }
  if (dance) {
    if (w.mode === "walk") w.mode = "stand", w.until = now; // the song came on mid-walk
    if (now >= w.until) { // dance on the spot a while, or travel in one of the moving dances
      const go = rnd() < 0.5;
      w.mode = go ? "step" : "stand";
      w.until = now + (go ? 4000 + rnd() * 4000 : 5000 + rnd() * 6000);
      if (go) { w.dir = rnd() < 0.5 ? -1 : 1; w.travel = rnd() < 0.5 ? "waltz" : "zeybek"; }
    }
    if (w.mode === "step") move(w, stepSpeed * dt, wa);
    return w;
  }
  if (!free) return w.mode === "walk" || w.mode === "step" ? { ...w, mode: "stand" } : w;
  if (w.mode === "step") w.mode = "stand", w.until = now; // the song ended mid-dance
  if (now >= w.until) { // a new idea: now and then a plane trip, else stand a while (more likely) or walk a little
    if (rnd() < tourChance) return takeOff(w, { floors, rects, wa, rnd });
    const walk = rnd() < 0.4;
    w.mode = walk ? "walk" : "stand";
    w.until = now + (walk ? 2000 + rnd() * 3000 : 4000 + rnd() * 6000);
    if (walk) w.dir = rnd() < 0.5 ? -1 : 1;
  }
  if (w.mode === "walk") move(w, speed * dt, wa);
  return w;
}

/** a plane trip of his own from where he stands: up to a cruise height, across the screen, down onto the top of a
 *  window a good way off (or, with none, onto whatever is under a spot). Also on command ("uçak turu"). */
// to: { x, top } a given window's top to land on ("üstüne çık"): it cruises in under the screen's top, at least 80 px over that window
export function takeOff(w, { floors, rects, wa, rnd = Math.random, to = null }) {
  let cruise = Math.max(wa.y + wa.h * 0.12, Math.min(wa.y + wa.h * 0.3, w.y - wa.h * 0.15));
  if (to) { cruise = Math.max(wa.y + 10, Math.min(cruise, to.top - 80)); return { ...w, mode: "fly", tour: true, cruise, climbed: false, tx: to.x, goal: null, chute: rnd() < CHUTE, bird: rnd() < BIRD, dir: Math.sign(to.x - w.x) || 1 }; }
  const tops = floors.filter((f) => f.z >= 0 && f.y > cruise + 40 && f.x1 - f.x0 > 120);
  let tx = null;
  for (let i = 0; i < 12 && tx == null && tops.length; i++) {
    const f = tops[Math.floor(rnd() * tops.length)], x = f.x0 + 40 + rnd() * (f.x1 - f.x0 - 80);
    if (holds(f, rects, x) && Math.abs(x - w.x) > wa.w * 0.2) tx = x;
  }
  tx ??= wa.x + 100 + rnd() * Math.max(0, wa.w - 200);
  return { ...w, mode: "fly", tour: true, cruise, climbed: false, tx, goal: null, chute: rnd() < CHUTE, bird: rnd() < BIRD, dir: Math.sign(tx - w.x) || 1 };
}

function move(w, d, wa) {
  w.x += w.dir * d;
  const lo = wa.x + 40, hi = wa.x + wa.w - 40; // turn at the screen's sides; off a window's end he just walks into the air
  if (w.x < lo || w.x > hi) { w.x = Math.min(hi, Math.max(lo, w.x)); w.dir = -w.dir; }
}

export const GONE_MS = 4000;
const BIRD = 0.4; // how often it is a seagull that carries him, not his plane
const CHUTE = 0.35, CHUTE_V = 1.6; // how often a flight ends by parachute; how fast he sinks under it, x his walk
/** down from a flight (plane or parachute): thrown and back, he is cross (arrived); his own trip, pleased (toured) */
function touchDown(w, x, y, now) {
  const landed = { ...w, mode: "stand", x, y, landed: now, until: now + 4000, cruise: null, climbed: false, tour: false, chute: false };
  return w.tour ? { ...landed, toured: now } : { ...landed, arrived: now };
}

// ---------- his house on the desktop: { x: its middle (and door), y: the floor it stands on, vy } ----------
export const HOUSE = { w: 420, h: 300 }; // px at scale 1 (house.js draws it at 3x)
/** where the plane drops it: beside him, on his floor when that is wide and low enough, else on the taskbar */
export function houseSpot(w, { floors, rects, wa }, scale = 1) {
  const half = (HOUSE.w * scale) / 2, at = (f) => {
    const x = w.x + (w.x - f.x0 > f.x1 - w.x ? -1 : 1) * (half + 70 * scale);
    return Math.min(f.x1 - half, Math.max(f.x0 + half, x));
  };
  const f = floorUnder(floors, rects, w.x, w.y), ok = f && f.x1 - f.x0 >= 2 * half && f.y - HOUSE.h * scale >= wa.y && holds(f, rects, at(f));
  const on = ok ? f : { x0: wa.x, x1: wa.x + wa.w, y: wa.y + wa.h };
  return { x: at(on), y: on.y, vy: 0 };
}
/** one step: with the floor under its door gone (window closed, moved) it falls to the next one, never past the taskbar.
 *  On another screen than wa it is left alone: the floors there are not known. */
export function houseStep(h, { floors, rects, wa, dt, g }) {
  const bottom = wa.y + wa.h;
  if (h.x < wa.x || h.x > wa.x + wa.w || h.y < wa.y || h.y > bottom + 300) return h;
  if (floorUnder(floors, rects, h.x, h.y)) return h.vy ? { ...h, vy: 0 } : h;
  const vy = h.vy + g * dt, y1 = h.y + vy * dt, f = landingOn(floors, rects, h.x, h.y, y1);
  return f || y1 >= bottom ? { ...h, y: f?.y ?? bottom, vy: 0 } : { ...h, y: y1, vy };
}
/** the world as he knows it inside (for walkStep): one floor between the walls */
export function houseWorld(h, scale = 1) {
  const half = (HOUSE.w * scale) / 2;
  return { floors: [{ x0: h.x - half, x1: h.x + half, y: h.y, z: -1 }], rects: [], wa: { x: h.x - half + 40 * scale, y: h.y - HOUSE.h * scale, w: 2 * half - 80 * scale, h: HOUSE.h * scale } };
}

// ---------- ASCII creatures: now and then they come out of a side of the screen to drag him into their universe ----------
// A raid: { side: 1 right | -1 left, px: the portal's x (the screen's edge), y: the floor they walk on,
//   phase: "come" → "pull" → ("flee" when he is picked up | "gone" when he is dragged through) → "done", creatures: [{ x, kind }] }
// Speeds are times his walk. Dragged through, he is "gone" with from: "ascii", and flies back by plane like when thrown.
export const RAID = { walk: 2.4, pull: 4, tug: [250, 500], flee: 4, hold: 50, gap: 48, kicks: 3, knock: 60, wrench: 20, recoil: 9, daze: 400, fight: 3000 };
// hold, gap, knock, wrench: px at scale 1; recoil: how fast a kick throws them, x his walk; daze: ms they stand stunned
// clicked mid-raid he kicks: they are thrown back toward their portal (c.push, spent over a few frames) and stand dazed a moment,
// then walk back up to him; in "pull" he wrenches himself a little free too. The third kick and they run. A kick with none in reach misses.
// Dragged through, they fight him inside for RAID.fight ms (ascii.js draws the dust-up) before it is done.
// weapon (won on the level wheel, WEAPONS): fewer hits to drive them off, or a longer reach
export const WEAPONS = { sword: { name: "Tahta kılıç", about: "İki vuruşta kaçırır", kicks: 2 }, water: { name: "Su tabancası", about: "Uzaktan vurur", reach: 260 }, hammer: { name: "Dev çekiç", about: "Tek vuruşta kaçırır", kicks: 1 } };
export function raidKick(r, w, now, scale = 1, { kicks = RAID.kicks, reach = 0 } = {}) {
  if (r.phase !== "come" && r.phase !== "pull") return { raid: r, walker: w, fled: false };
  if (Math.abs(r.creatures[0].x - w.x) > (RAID.hold + 20 + reach) * scale) return { raid: r, walker: w, fled: false, missed: true }; // none in reach yet
  const hits = (r.hits || 0) + 1, fled = hits >= kicks;
  r = { ...r, hits, hitAt: now, creatures: r.creatures.map((c) => ({ ...c, push: RAID.knock * scale })) };
  if (r.phase === "pull") w = { ...w, x: w.x - r.side * RAID.wrench * scale };
  if (fled) { r.phase = "flee"; r.rescued = now; if (w.mode === "pulled") w = { ...w, mode: "stand", until: now + 3000 }; }
  return { raid: r, walker: w, fled };
}
export const RAID_KINDS = 5; // ascii.js KINDS
/** 2 or 3 creatures stepping out of the portal on the side farther from him (a longer walk to watch) */
export function raidStart(w, wa, rnd = Math.random) {
  const side = w.x - wa.x < wa.w / 2 ? 1 : -1, px = side > 0 ? wa.x + wa.w : wa.x, n = rnd() < 0.5 ? 2 : 3;
  return { side, px, y: w.y, phase: "come", creatures: Array.from({ length: n }, (_, i) => ({ x: px + side * (20 + i * 60), kind: Math.floor(rnd() * RAID_KINDS) })) };
}
/** one step of a raid and of him in it; held: he is in the person's hand now. Returns { raid, walker } */
// scale: the screen's px per logical px (their text grows with it, so their spacing must too)
export function raidStep(r, w, { dt, speed, now, scale = 1 }) {
  r = { ...r, creatures: r.creatures.map((c) => ({ ...c })) }; w = { ...w };
  const spot = (i) => w.x + r.side * (RAID.hold + RAID.gap * i) * scale; // lined up on the portal's side of him, the first holding on
  r.creatures.forEach((c) => { if (c.push > 0) { const m = Math.min(c.push, RAID.recoil * speed * dt); c.x += r.side * m; c.push -= m; } }); // kicked: flying back
  const dazed = r.hitAt != null && now - r.hitAt < RAID.daze;
  const walkUp = () => { // each walks to his spot; true when all are there
    let there = true;
    r.creatures.forEach((c, i) => {
      const d = spot(i) - c.x, s = RAID.walk * speed * dt;
      if (Math.abs(d) > s) { c.x += Math.sign(d) * s; there = false; } else c.x = spot(i);
    });
    return there;
  };
  if (r.phase === "come") {
    const there = !dazed && walkUp();
    if (there && ["stand", "walk", "step"].includes(w.mode)) { r.phase = "pull"; w = { ...w, mode: "pulled", goal: null, dir: -r.side }; } // else they wait for him to land
  } else if (r.phase === "pull") {
    if (w.mode !== "pulled") { r.phase = "flee"; r.rescued = now; } // picked up out of their hands
    else if (!dazed && walkUp() && now % RAID.tug[1] < RAID.tug[0]) { // back in their hands: he digs in, facing away, and is hauled back in tugs
      w.x += r.side * RAID.pull * speed * dt;
      r.creatures.forEach((c, i) => (c.x = spot(i)));
      if (r.side * (w.x - r.px) >= 0) { r.phase = "gone"; r.goneAt = now; w = { ...w, mode: "gone", since: now, vy: 0, from: "ascii" }; }
    }
  } else { // flee or gone: back through the portal; done when all are out of sight
    r.creatures.forEach((c, i) => (c.x += r.side * RAID.flee * (1 + 0.3 * i) * speed * dt)); // each at his own pace, so they spread out
    if (r.creatures.every((c) => r.side * (c.x - r.px) > 60) && (r.phase === "flee" || now - r.goneAt >= RAID.fight)) r.phase = "done";
  }
  if (w.mode !== "gone") r.y = w.y;
  return { raid: r, walker: w };
}

/** shaking while held: add(x, ms) on each move of the window; shaken stays true once he was shaken hard */
export function shakeMeter() {
  let lastX = null, sign = 0, flips = [], shaken = false;
  return {
    add(x, now) {
      if (lastX != null && Math.abs(x - lastX) > 6) {
        const s = Math.sign(x - lastX);
        if (sign && s !== sign) flips = [...flips.filter((t) => now - t < 1500), now];
        sign = s; lastX = x;
      } else if (lastX == null) lastX = x;
      if (flips.length >= 4) shaken = true;
    },
    active: (now) => flips.filter((t) => now - t < 600).length >= 2,
    get shaken() { return shaken; },
  };
}

/** an older copy's progress folded into this one: counts added, best kept, its ticks moved onto today's tasks by title */
export function mergeProgress(now, old) {
  const key = JSON.stringify([old.tasks,old.checks,old.xp,old.focusMin,old.sessions]);
  if (now.imports?.includes(key)) return now;
  const tasks = [...now.tasks];
  for(const t of old.tasks||[]) {
    if(tasks.some(x=>x.title===t.title)) continue;
    let id=t.id;
    while(tasks.some(x=>x.id===id)) id+="_";
    tasks.push({...t,id});
  }
  const title = Object.fromEntries((old.tasks || []).map((t) => [t.id, t.title])), idOf = Object.fromEntries(tasks.map((t) => [t.title, t.id]));
  const checks = { ...now.checks };
  for (const [day, ids] of Object.entries(old.checks || {})) checks[day] = [...new Set([...(checks[day] || []), ...ids.map((i) => idOf[title[i]] ?? i)])];
  const add = (k) => (now[k] || 0) + (old[k] || 0), max = (k) => Math.max(now[k] || 0, old[k] || 0);
  return { ...now, tasks, imports:[...(now.imports||[]),key], checks, xp: add("xp"), focusMin: add("focusMin"), sessions: add("sessions"), bestStreak: max("bestStreak"), lastStreak: max("lastStreak"),
    nightSession: !!(now.nightSession || old.nightSession), outfit: now.outfit ?? old.outfit ?? null };
}
