// Çalışma arkadaşı: a pixel sprout pet on a garden strip. Today's tasks with ticks; the pet's face follows them,
// its sprout grows with total ticks (Yavru 0, Genç 10, Usta 40), a streak counts days with at least 1 tick.
const M = Modifier, P = ColorProvider, middle = Alignment.CenterVertically;
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const paint = (d, parts) => parts.flat(20).forEach(part => part && part(d));
const shell = (O, ...kids) => MaterialTheme({ colorScheme: { primary: O.key, onPrimary: O.onKey } }, Surface({ color: O.shell, contentColor: O.ink }, Column(M.fillMaxSize(), ...kids)));
const band = (m, ...parts) => Canvas(m.clip(RectangleShape), { autoMirror: true }, d => paint(d, parts));
const fit = (m, w, h, says, ...parts) => Canvas(m, { viewport: [w, h], contentDescription: says }, d => paint(d, parts));
const form = (svg, color) => d => d.drawPath({ path: Path(svg), color });
const onKey = (says, icon, ink, word) => (typeof icon === "string" ? Icon(icon, M.size(20), { tint: ink, bold: true, contentDescription: says }) : Row({ verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) }, icon && Icon(icon[0], M.size(18), { tint: ink, bold: true, contentDescription: icon[1] }), word));
const big = (text, most, color, m = M, fontFamily = FontFamily.Monospace) => Text(String(text), m, { color, fontFamily, fontWeight: FontWeight.Bold, letterSpacing: 0, maxLines: 1, autoSize: TextAutoSize.StepBased({ minFontSize: 18, maxFontSize: most }) });
const mono = (text, size, color, m = M, more) => say(text, size, FontWeight.Black, color, m, { fontFamily: FontFamily.Monospace, ...more });
const slim = (text, size, color, m = M, more) => say(text, size, FontWeight.Bold, color, m, { fontFamily: FontFamily.Condensed, letterSpacing: 0.4, ...more });
const notch = (fill, rim, t = 3) => [Box(M.matchParentSize().padding({ horizontal: t }).background(rim)), Box(M.matchParentSize().padding({ vertical: t }).background(rim)), Box(M.matchParentSize().padding(t).background(fill))];
const win = (m, fill, rim, ...kids) => Box(m, notch(fill, rim), Column(M.fillMaxSize().padding({ horizontal: 11, vertical: 7 }), { verticalArrangement: Arrangement.Center }, ...kids));
const key8 = (says, icon, onClick, [fill, side, ink], m = M, enabled = true) => Box((enabled ? m : m.alpha(0.5)).height(42).clickable(onClick, { enabled }), { contentAlignment: Alignment.Center }, Box(M.matchParentSize().padding({ horizontal: 3, top: 6 }).background(side)), Box(M.matchParentSize().padding({ bottom: 4 }), notch(fill, fill)), Box(M.padding({ bottom: 4 }), onKey(says, icon, ink, mono(says, 15, ink))));
const sprite = (rows, inks, x = 0, y = 0, half = false, u = 1) => { const runs = {}, open = {}; (half ? rows.map(r => r + [...r].reverse().join("")) : rows).forEach((r, j) => { for (const m of r.matchAll(/([^.])\1*/g)) { const id = m.index + "," + m[0], b = open[id]; if (b?.[1] + b?.[3] === j) b[3]++; else (runs[m[1]] ??= []).push(open[id] = [m.index, j, m[0].length, 1]); } });
  return Object.entries(runs).map(([c, all]) => Array.from({ length: Math.ceil(all.length / 38) }, (_, i) => form(all.slice(i * 38, i * 38 + 38).map(([a, b, w, h]) => "M" + (x + a * u) + " " + (y + b * u) + "h" + (w + 0.04) * u + "v" + (h + 0.04) * u + "H" + (x + a * u) + "z").join(""), inks[c]))); };
const stage = (m, w, h, says, ...parts) => Box(m.clip(RectangleShape), { contentAlignment: Alignment.BottomCenter }, fit(M.aspectRatio(w / h).clip(RectangleShape), w, h, says, ...parts));
const F35 = { 0: "75557", 1: "26227", 2: "71747", 3: "71717", 4: "55711", 5: "74717", 6: "74757", 7: "71111", 8: "75757", 9: "75717", ":": "02020", "-": "00700" };
const pixels = (text, { on = 1, off = null, shadow = null, fine = shadow ? 2 : 1 } = {}) => { const cs = (String(text) || " ").split("").map(c => F35[c] || "00000"), e = shadow ? 1 : 0, own = Math.max(0, cs.length * 4 - 1) * fine, data = [];
  const lit = (r, i) => { const y = Math.floor(r / fine), x = Math.floor(i / fine); return r >= 0 && y < 5 && i >= 0 && i < own && x % 4 < 3 && (+cs[Math.floor(x / 4)][y] >> (2 - x % 4) & 1) === 1; };
  for (let r = 0; r < 5 * fine + e; r++) for (let i = 0; i < own + e; i++) data.push(lit(r, i) ? on : shadow && lit(r - 1, i - 1) ? shadow : off);
  return { data, columns: own + e, rows: 5 * fine + e }; };
const number = (m, text, color, drop) => { if (!/^[0-9:-]{1,5}$/.test(text)) return big(text ?? "–", 40, color, m); const g = pixels(text, { on: 1 }), rows = Array.from({ length: 5 }, (_, r) => g.data.slice(r * g.columns, (r + 1) * g.columns).map(v => (v ? "a" : ".")).join("")); return Canvas(m.aspectRatio((g.columns + 0.3) / 5.3), { viewport: [g.columns + 0.3, 5.3], contentDescription: String(text) }, d => paint(d, [drop && sprite(rows, { a: drop }, 0.22, 0.22), sprite(rows, { a: color })])); };
const tiles8 = (W, rows, inks, u = 4) => { const w = rows[0].length, n = Math.ceil(W / (w * u)); return band(M.fillMaxWidth().height(rows.length * u), sprite(rows.map(r => r.repeat(n)), inks, 0, 0, false, u)); };
const meter = (m, n, of, on, off, says) => Row(m.height(12).semantics({ contentDescription: says }), { horizontalArrangement: Arrangement.spacedBy(2) }, Array.from({ length: of }, (_, i) => Box(M.weight(1).fillMaxHeight().background(i < n ? on : off))));
const stacks = (m, values, high, colorOf, says) => { const most = Math.max(...values.filter(v => v > 0), 1e-9); return Canvas(m, { viewport: [values.length, high], contentScale: ContentScale.FillBounds, contentDescription: says }, d => paint(d, values.map((v, i) => v > 0 && form(Array.from({ length: Math.max(1, Math.round((v / most) * high)) }, (_, j) => "M" + (i + 0.1) + " " + (high - j - 0.9) + "h0.8v0.8h-0.8z").join(""), colorOf(i))))); };
const sparks = (w, h, n, color, seed = 1) => form(Array.from({ length: Math.min(38, Math.round(n)) }, (_, i) => "M" + (i < 2 ? i * (w - 0.7) : Math.floor(((i + seed) * 0.618034) % 1 * w)) + " " + Math.floor(((i + seed) * 0.754878 + 0.3) % 1 * h) + "h0.7v0.7h-0.7z").join(""), color);
const GRASS = ["a.aa.a..", "aaaaaaaa", "bbabbbab", "bbbbbbbb"];
// DATES. A day is a whole number: calendar days since Jan 1 1970.
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const hourOf = ctx => Number(new Intl.DateTimeFormat("en-US", { timeZone: ctx.timeZone, hour: "numeric", hourCycle: "h23" }).format(new Date(ctx.now)));

// COLORS: a garden green, deep at night.
const O = { shell: P("#C6DE8C", "#13261A"), ink: P("#1D3A1F", "#E4F2BC"), key: P("#1D3A1F", "#C6DE8C"), onKey: P("#E4F2BC", "#1D3A1F") };
const PANEL = P("#E4F2BC", "#1F3A26"), DIM = P("#9DBF6A", "#335A3C"), KEY = [O.key, P("#5E8C4A", "#5E8C4A"), O.onKey];
const SOIL = { a: P("#4E7F3C", "#3F6B33"), b: P("#7A5A3A", "#4A3826") };

// RULES, as on the desktop (logic.js): ticks per day, stages by total ticks, streak of days with a tick.
const STAGES = [["YAVRU", 0], ["GENÇ", 10], ["USTA", 40]], MAX_TASKS = 30;
const today = ctx => dayOf(ctx.now, ctx.timeZone);
const doneOn = (s, d) => s.checks[d] || [];
const total = s => s.old + Object.values(s.checks).reduce((n, l) => n + l.length, 0);
const stageOf = n => STAGES.filter(st => n >= st[1]).length - 1;
const toNext = n => { const i = stageOf(n); return i + 1 < STAGES.length ? STAGES[i + 1][1] - n : 0; };
const runOf = (s, d) => streak(day => doneOn(s, day).length > 0 || undefined, d);
// face: word, upper eye, lower eye, mouth
const FACES = { hop: ["YAŞASIN", "k", "b", "smile"], evolve: ["EVRİM!", "y", "y", "smile"], near: ["AZ KALDI", "y", "y", "smile"], record: ["REKOR!", "y", "y", "smile"], love: ["7 GÜN!", "r", "r", "smile"],
  sleep: ["UYKUDA", "b", "k", "line"], done: ["TAMAM", "k", "b", "smile"], sad: ["ÜZGÜN", "b", "k", "frown"], worry: ["ENDİŞELİ", "k", "k", "frown"], focus: ["ÇALIŞIYOR", "b", "k", "line"], wait: ["BEKLİYOR", "k", "k", "line"] };
const FLASH_MS = 60000;
const moodOf = ctx => { const s = ctx.state, d = today(ctx), done = doneOn(s, d).length, h = hourOf(ctx);
  if (s.flash && ctx.now - s.flash.at < FLASH_MS) return s.flash.face;
  if (h >= 23 || h < 6) return "sleep";
  if (done && done >= s.tasks.length) return "done";
  if (!done && !doneOn(s, d - 1).length && doneOn(s, d - 2).length) return "sad";
  if (!done && h >= 20) return "worry";
  return done ? "focus" : "wait"; };

// THE PET: a round sprout, left half of 7 pixels (mirrored). The top grows by stage: a shoot, 2 leaves, a flower.
const TOPS = [[".......", ".......", "......l", "......l"], ["....ll.", ".....ll", "......l", "......l"], [".....ff", "....fyy", ".....ff", "......l"]];
const BODY = ["...oooo", "..obbbb", ".obbbbb", ".obbbbb", "obbbbbb", "obccbbb", "obbbbbb", ".obbbbb", "..ooooo", "..oo..."];
const INKS = { o: "#1D3A1F", b: "#B9A3F0", c: "#F29BB0", k: "#1D3A1F", l: P("#2F7A2B", "#7CC765"), f: "#FF7FA8", y: "#F2B705", r: "#E0405A", t: "#3B8FD9" };
const petRows = (stg, face) => { const r = [...TOPS[stg], ...BODY], put = (y, x, c) => { r[y] = r[y].slice(0, x) + c + r[y].slice(x + 1); }, [, X, Y, mouth] = FACES[face];
  put(7, 4, X); put(8, 4, Y);
  if (mouth === "smile") { put(10, 5, "k"); put(11, 6, "k"); } else if (mouth === "frown") { put(10, 6, "k"); put(11, 5, "k"); } else put(10, 6, "k");
  if (face === "sad") put(9, 4, "t");
  return r; };

widget = {
  initialState: { tasks: [{ id: "t1", title: "Kod" }, { id: "t2", title: "Siber güvenlik" }, { id: "t3", title: "Araba" }, { id: "t4", title: "Claude" }], next: 5, checks: {}, old: 0, best: 0, flash: null },
  refreshMinutes: 720,
  timeline(ctx) {
    const d0 = new Date(ctx.now), hourAt = (n, h) => new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + n, h).getTime() + 1000, out = [];
    for (const n of [0, 1, 2]) for (const h of [0, 6, 20, 23]) out.push(hourAt(n, h));   // new day, wake, worry, sleep
    if (ctx.state.flash) out.push(ctx.state.flash.at + FLASH_MS + 1000);
    return [...new Set(out)].filter(t => t > ctx.now).sort((a, b) => a - b).slice(0, 6).map(at => ({ at, state: {} }));
  },
  actions: {
    tick(ctx, a) {
      const s = ctx.state, d = today(ctx), list = doneOn(s, d), on = list.includes(a.id), want = a.value ?? !on;
      if (want === on || !s.tasks.some(t => t.id === a.id)) return;
      const n0 = total(s), st0 = runOf(s, d);
      s.checks[d] = on ? list.filter(x => x !== a.id) : [...list, a.id];
      for (const k of Object.keys(s.checks)) if (+k < d - 400) { s.old += s.checks[k].length; delete s.checks[k]; }   // keep a year of days, the count stays
      if (on) { s.flash = null; return; }
      const n = total(s), st = runOf(s, d);
      let face = "hop";
      if (stageOf(n) > stageOf(n0)) face = "evolve";
      else if (st > st0 && st > s.best && s.best > 0) face = "record";
      else if (st === 7 && st0 === 6) face = "love";
      else if (toNext(n) === 1) face = "near";
      s.best = Math.max(s.best, st);
      s.flash = { face, at: ctx.now };
    },
    add(ctx, a) {
      const s = ctx.state, title = (a.text || "").trim();
      if (!title) throw new Error("Boş görev");
      if (s.tasks.length >= MAX_TASKS) throw new Error("Liste dolu");
      s.tasks.push({ id: "t" + s.next++, title });
    },
  },
  render(ctx) {
    const s = ctx.state, W = ctx.width, H = ctx.height, f = ctx.size, d = today(ctx), list = doneOn(s, d), all = s.tasks.length, done = s.tasks.filter(t => list.includes(t.id)).length;
    const mood = moodOf(ctx), word = FACES[mood][0], n = total(s), stg = stageOf(n), left = toNext(n), run = runOf(s, d), full = all >= MAX_TASKS;
    const lo = STAGES[stg][1], k10 = left ? Math.floor((n - lo) / (STAGES[stg + 1][1] - lo) * 10) : 10, glad = s.flash && ctx.now - s.flash.at < FLASH_MS;
    const pet = m => stage(m, 14, 16, "Arkadaş, " + STAGES[stg][0].toLowerCase() + ", " + word.toLowerCase(), glad && sparks(14, 7, 5, "#F2B705"),
      mood === "sleep" && sprite(["aaaa", "..a.", ".a..", "aaaa"], { a: O.ink }, 10, 0), sprite(petRows(stg, mood), INKS, 0, 2, true));
    const head = (m, high) => Column(m, { verticalArrangement: Arrangement.spacedBy(4) }, slim(word, 14, O.ink),
      Row({ verticalAlignment: Alignment.Bottom, horizontalArrangement: Arrangement.spacedBy(6) }, number(M.height(high), String(done), O.ink), slim("/" + all + " GÖREV", 14, O.ink, M.weight(1), { maxLines: 2 })));
    const facts = m => Column(m, { verticalArrangement: Arrangement.spacedBy(2) }, slim("SERİ " + run + " GÜN", 14, O.ink), slim(left ? "EVRİME " + left : "SON EVRE", 14, O.ink));
    const bar = m => meter(m, k10, 10, O.ink, DIM, left ? "Evrime " + left + " görev" : "Son evre");
    const row = (i, t, k) => { const on = list.includes(t.id);
      return Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).toggleable(on, action("tick", { id: t.id }), { role: Role.Checkbox }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(10) },
        Box((on ? M.size(22).background(O.key) : M.size(22).border(2, O.ink)).semantics({ contentDescription: (on ? "Bitti" : "Bitmedi") + ", görev " + (i + 1) }), { contentAlignment: Alignment.Center }, on ? Icon("check", M.size(14), { tint: O.onKey, bold: true }) : null),
        say(t.title, 15, FontWeight.Normal, O.ink, M.weight(1), { maxLines: 2 })); };
    const addRow = k => Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).clickable(action("add"), { enabled: !full }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(10) },
      Box(M.size(22).background(O.key), { contentAlignment: Alignment.Center }, Icon("add", M.size(16), { tint: O.onKey, bold: true })), say(full ? "Liste dolu" : "Görev ekle", 15, FontWeight.SemiBold, O.ink, M.weight(1), { maxLines: 2 }));
    const tasks = (m, k, cols) => (cols ? (n, ...kids) => LazyVerticalGrid(n, { columns: GridCells.Fixed(cols), horizontalArrangement: Arrangement.spacedBy(8) }, ...kids) : LazyColumn)(m,
      itemsIndexed(s.tasks, { key: (i, t) => t.id }, (i, t) => row(i, t, k)), item({ key: "add" }, addRow(k)));   // the add row ends the list
    const addKey = m => key8(full ? "Liste dolu" : "Görev ekle", "add", action("add"), KEY, m, !full);
    const grass = rows => tiles8(W, GRASS.slice(0, rows), SOIL);

    if (f === "wide" && H < 160) {   // a phone on its side: 1 row, the next task's tick
      const next = s.tasks.find(t => !list.includes(t.id)), last = list[list.length - 1];
      const main = next ? key8("İşaretle: " + next.title, "check", action("tick", { id: next.id }), KEY, M.width(48)) : key8("Geri al", "arrowBendUpLeft", action("tick", { id: last }), KEY, M.width(48));
      return shell(O, Row(M.weight(1).fillMaxWidth().padding({ horizontal: 16, vertical: 8 }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(10) },
        W >= 320 && pet(M.size(Math.round((H - 40) * 14 / 16), H - 40)), head(M.weight(1), 22), main, addKey(M.width(48))), grass(2));
    }
    if (f === "small") {
      const k = fits(H - 12 - 57 * ctx.fontScale - 6 - 8, 48, ctx);
      return shell(O, Row(M.fillMaxWidth().padding({ horizontal: 16, top: 12 }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) }, W >= 170 && pet(M.size(42, 48)), head(M.weight(1), 22)),
        tasks(M.weight(1).fillMaxWidth().padding({ horizontal: 16, top: 6 }), k), grass(2));
    }
    if (f === "wide") {   // the tasks in 2 columns where they fit, so 4 show whole
      const side = Math.max(112, Math.round(W * 0.3)), cols = W - 40 - side >= 220 ? 2 : 1, room = H - 12 - 8 - 16;
      const k = Math.max(1, Math.min(Math.ceil((all + 1) / cols), Math.floor(room / (40 * Math.min(ctx.fontScale, 1.2)))));
      return shell(O, Row(M.weight(1).fillMaxWidth().padding({ start: 16, end: 12, top: 12, bottom: 8 }), { horizontalArrangement: Arrangement.spacedBy(12) },
        Column(M.width(side).fillMaxHeight(), { verticalArrangement: Arrangement.spacedBy(4) }, head(M, 26), facts(M), H >= 180 && pet(M.weight(1).fillMaxWidth())),
        tasks(M.weight(1).fillMaxHeight(), k, cols)), grass(4));
    }
    // tall and large: the head, the pet (with 7 days beside it in large), the tasks
    const past = Array.from({ length: 7 }, (_, i) => doneOn(s, d - 6 + i).length), most = Math.max(...past, 1), hn = W < 170 ? 26 : 34;
    const pitch = W >= 250 ? 40 : 48, headH = 14 + (17 + 4 + hn + 4 + 36 + 4 + 12) * ctx.fontScale, need = Math.min(all + 1, 7) * pitch * Math.min(ctx.fontScale, 1.2);
    const petH = Math.round(Math.max(56, Math.min(H * 0.32, H - headH - 32 - need))), k = fits(H - headH - petH - 32, pitch, ctx);
    return shell(O, Column(M.fillMaxWidth().padding({ horizontal: 16, top: 14 }), { verticalArrangement: Arrangement.spacedBy(4) }, head(M, hn), facts(M), bar(M.fillMaxWidth())),
      Row(M.fillMaxWidth().height(petH).padding({ horizontal: 16, top: 8 }), { horizontalArrangement: Arrangement.spacedBy(16) }, pet(f === "large" ? M.fillMaxHeight().aspectRatio(14 / 16) : M.weight(1).fillMaxHeight()),
        f === "large" && Column(M.weight(1).fillMaxHeight(), { verticalArrangement: Arrangement.spacedBy(6) }, slim("SON 7 GÜN", 14, O.ink),
          Dots(M.fillMaxWidth().semantics({ contentDescription: "Son 7 gün, görev sayısı: " + past.join(", ") }), { data: past.map(v => (v ? 1 : 0)), columns: 7, gap: 0.3, shape: "square", color: O.ink, today: 6 }))),
      tasks(M.weight(1).fillMaxWidth().padding({ horizontal: 16, top: 8, bottom: 8 }), k), grass(4));
  },
};
