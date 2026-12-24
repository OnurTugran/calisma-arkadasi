import * as U from "./study.js";
import {turtle,room,snow} from "./turtle.js";
// The page: draws Clawd live with pixelfx, runs the panel, and every 5 s asks the shell what is in front.
// Rules are in logic.js; this file only wires them to the screen and to localStorage.
import { createFrame, clearFrame, createFx, composite } from "./pfx/core/index.js";
import * as moodFx from "./pfx/fx/clawd/mood.js";
import * as happyFx from "./pfx/fx/clawd/happy.js";
import * as angryFx from "./pfx/fx/clawd/angry.js";
import * as detectiveFx from "./pfx/fx/clawd/detective.js";
import * as danceFx from "./pfx/fx/clawd/dance.js";
import * as walkFx from "./pfx/fx/clawd/walk.js";
import { OUTFITS } from "./pfx/fx/clawd/_outfits.js";
import * as L from "./logic.js";
import { DROP } from "./house.js";
import { shelf } from "./shelf.js";
import { drawWheel } from "./wheel.js";
import { wearing, sprite, tiles, tile } from "./thumbs.js";

const T = window.__TAURI__; // absent when the page is opened in a plain browser for a look
const report = (m) => T?.core.invoke("log", { msg: String(m) }).catch(() => {});
addEventListener("error", (e) => report(`${e.message} @${e.lineno}`));
addEventListener("unhandledrejection", (e) => report(e.reason?.stack || e.reason));
const $ = (id) => document.getElementById(id);
const KEY = "calisma-arkadasi/v1";
const SIZE_CLOSED = [176, 216];

// ---------- state ----------
let S = U.restore(localStorage,KEY), sess = S.sess || null, flashes = [], lastSample = { exe: "", title: "", idleMs: 0 };
delete S.sess;
if(sess) sess=U.pause({...sess,pausedAt:null},sess.pausedAt??sess.last??sess.start);
let backupAt=0;
let house = null, inside = false; // "his house" below; up here because saving tells it what it has in it
function save() {
  tellHouse();
  try {
    const raw=localStorage.getItem(KEY);
    if(raw && Date.now()-backupAt>60000){
      try {U.parseSave(raw); localStorage.setItem(KEY+"/bak",raw);backupAt=Date.now()} catch {}
    }
    localStorage.setItem(KEY, JSON.stringify({...S,sess}));
    return true;
  } catch { $("memory").textContent="Kayıt yapılamadı. Ayarlardan yedek al."; return false; }
}
const today = () => L.dayOf();

// a reaction shown for a while, then back to whatever the rules say
const FLASH_S = { huffy: 4, shaken: 3, hop: 2, starry: 3, cool: 3, love: 3.5, laugh: 4, cry: 4, sad: 4, shy: 1.6, surprised: 1.5 };
function flash(face) { if (face) flashes.push({ face, s: FLASH_S[face] ?? 2.5 }); }
// a few words of his own in the bubble for a while, over whatever the face would say
let said = null;
const say = (text, s = 3) => { said = { text, until: performance.now() + s * 1000 }; };

{ const r = L.checkStreakLost(S, today()); S = r.state; flash(r.flash); save(); }
// once: the progress of an older copy (kurulum/kur.ps1 leaves it for the shell), merged in; retain both sets of tasks
T?.core.invoke("take_import").then((txt) => {
  if (!txt) return;
  const incoming=U.parseSave(txt); S = L.mergeProgress(S,incoming); if(save()) location.reload();
}).catch(report);

// ---------- drawing ----------
const canvas = $("pet"), ctx = canvas.getContext("2d"), frame = createFrame(56, 56), img = ctx.createImageData(56, 56);
let fx = null, fxKey = "", shelfUp = 0;
function fxFor(face) {
  const o = { x: 28, y: 50, outfit: S.outfit, stage };
  if (face === "hop") return createFx(happyFx, o);
  if (face === "angry" || face === "huffy") return createFx(angryFx, o);
  if (face === "detective") return createFx(detectiveFx, o);
  if (face === "dance") return createFx(danceFx, o);
  if (WALK_MODES.includes(face)) return createFx(walkFx, { ...o, mode: face });
  return createFx(moodFx, { ...o, mood: face==="fish"?"normal":face === "shaken" ? "dizzy" : face });
}
const WALK_MODES = ["walk", "fall", "held", "land", "fly", "chute"];
const BUBBLE = { huffy: "Beni attın!", shaken: "Başım döndü!", detective: "Hangi ders?", angry: "Derse dön!", sulk: "Küstüm.", worry: "Bir görev işaretle!", dizzy: "Mola ver!", laugh: "Bitti!", cry: "Yarım kaldı…", sad: "Serimiz bozuldu", starry: "Az kaldı!", cool: "Rekor!", love: "7 gün!" };

// the bubble over his head; a song title too long for it scrolls slowly, like a ticker
let bubbleText = null;
function setBubble(text) {
  if (text === bubbleText) return;
  bubbleText = text;
  const b = $("bubble"), clip = b.firstElementChild, span = clip.firstElementChild;
  b.hidden = !text; span.textContent = text; b.title = text;
  span.classList.remove("ticker");
  const over = span.scrollWidth - clip.clientWidth;
  if (text && over > 0) { span.style.setProperty("--over", `-${over}px`); span.style.animationDuration = `${4 + over / 25}s`; span.classList.add("ticker"); }
}

// just over his head: the body's top row in the 56 px frame per stage (_body.js: feet at 50, legs + body high), x3 on screen,
// below the 40 px top padding of #pet-area; a hat or outfit on his head needs about 6 frame px more
function placeBubble(face) {
  // flying he sits SEAT frame px higher; in the plane goggles 5 px over his head and the outfit off, on the seagull his outfit
  const st = stage, top = S.pet==="turtle"?(S.weather==="rain"?4:11):[38, 34, 31][st], headY = 190 - (50-top)*3*petRatio, gap = S.pet==="turtle"?5:face === "fly" ? 6 + (walkFx.SEAT[st] + (walker.bird ? (S.outfit ? 5 : 0) : 5)) * 3 : face === "chute" ? 6 + 16 * 3 : S.outfit ? 21 : 6; // chute: the canopy's 14 rows and its crown
  // the open panel's tail stops just above his head (a hat stands 14 frame px over it); not by face, so it does not jump
  const art = S.pet === "turtle" ? top : top - (S.outfit ? 14 : 2);
  $("wrap").style.setProperty("--head", `${Math.round(190 - (50 - art) * 3 * petRatio - 17)}px`); // 9: the tail, 8: air
  $("bubble").style.bottom = `${PET[1] - headY + gap*petRatio + 5}px`; // + 5: the tail under the box
}

// ---------- music: Spotify's song and its sound as [bass, mids, highs], sent by the shell (src-tauri watch_music) ----------
let song = { title: "", artist: "", playing: false };
// what the genre guess hears, every 5 s, last 400: to set its limits from real songs (read with kurulum/muzik-log.ps1)
const MUSIC_LOG = "calisma-arkadasi/muzik";
let musicLogAt = 0;
function logMusic(now) {
  musicLogAt = now;
  try {
    const log = JSON.parse(localStorage.getItem(MUSIC_LOG) || "[]");
    log.push({ t: `${song.title} · ${song.artist}`, s: kind.shares().map((x) => +x.toFixed(3)), f: kind.feel().map((x) => +x.toFixed(3)), k: danceStyle() });
    localStorage.setItem(MUSIC_LOG, JSON.stringify(log.slice(-400)));
  } catch (e) { report(e); }
}
const beat = L.beatTracker(), hats = L.beatTracker({ minGap: 120, groove: false }), kind = L.styleTracker(); // kicks, hi-hats, the kind of song
// how he dances: a kind asked for by a command (for this song), else what the song's name says, else what it sounds like
let danceLock = null;
const danceStyle = () => (danceLock && danceLock.title === song.title ? danceLock.style : L.nameStyle(song.title, song.artist) ?? kind.style);
if (T) {
  T.event.listen("song", (e) => { song = e.payload; });
  T.event.listen("music-level", (e) => {
    const b = e.payload, now = performance.now();
    beat.hear(b[0], now); hats.hear(b[2], now); kind.hear(b, beat.look(now).beatNo, now);
    if (S.musicLog && song.playing && now - musicLogAt > 5000) logMusic(now);
  });
}

let turtleFace="", turtleSince=0, petRatio=1, poseStart=0, nextPose=performance.now()+90000;
const poses=["wave","hide","munch"];
function playPose(face){
  flashes=flashes.filter(f=>!poses.includes(f.face));
  flashes.unshift({face,s:face==="wave"?5.25:4});
  poseStart=performance.now();
  nextPose=poseStart+90000+Math.random()*90000;
}
let last = performance.now(), lastPaint=0, stage=0, checkedToday=false;
function loop(now) {
  if(S.game && now-last<65 && !raid && (!walker||walker.mode==="stand")){requestAnimationFrame(loop);return}
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if(now>=nextPose && S.pet==="turtle" && !S.game && !sess && !raid && !song.playing &&
     !flashes.length && walker?.mode==="stand" && $("panel").hidden && lastSample.idleMs<L.SLEEP_MS)
    playPose(poses[Math.floor(Math.random()*poses.length)]);
  if (flashes.length) {
    const current=flashes[0];
    const expired=poses.includes(current.face) ? now-poseStart>=current.s*1000 : (current.s-=dt)<=0;
    if(expired)flashes.shift();
  }
  let face = L.faceOf({ sess, idleMs: lastSample.idleMs, flash: flashes[0]?.face, doneToday: checkedToday });
  if ((sess?.pausedAt!=null || sess?.rest) && !poses.includes(face)) face="sleepy";
  if (!sess && !S.game && song.playing && (face === "normal" || face === "sleepy")) face = "dance"; // a session or a reaction still wins
  if (walker && world.wa && $("panel").hidden) { // on the floors of the screen: see "walking about" below
    if (!S.game && !raid && !inside && face === "normal" && walker.mode === "stand" && Math.random() < dt / 900) startRaid(); // about every 15 min of idling
    const free = !S.game && face === "normal" && !raid;
    stepHouse(dt, now, free);
    walker = L.walkStep(walker, { ...world, ...homeWorld(), dt, now, free, dance: face === "dance" && danceStyle() !== "holigan", stepSpeed: 45 * sf * danceFx.travelSpeed(walker.travel, now / 1000), speed: 45 * sf, g: 2400 * sf, off: (FEET[1] + 80) * sf, tourChance: inside ? 0 : 0.02 }); // 80: the taskbar and a bit; 0.02: a trip every 5 min or so of idling
    if (raid) stepRaid(dt, now);
    atDoor(now);
    placeWindow();
    if (walker.arrived && walker.arrived !== arrivedSeen) { // back by plane, and cross about it
      arrivedSeen = walker.arrived; flash("huffy");
      if (walker.from === "ascii") { say("ASCII evreninden kaçtım!", 4); walker = { ...walker, from: null }; }
    }
    if (walker.toured && walker.toured !== touredSeen) { touredSeen = walker.toured; flash("hop"); say(["İndim!", "Manzara güzel!", "Tur bitti!"][Math.floor(Math.random() * 3)]); }
    if (walker.reached && walker.reached !== reachedSeen) { reachedSeen = walker.reached; flash("hop"); say("Geldik!"); } // at the window he was sent to
    const m = ["held", "fall", "fly", "chute"].includes(walker.mode) ? walker.mode : walker.mode === "pulled" ? "walk" : walker.mode === "gone" ? "fall" : now - (walker.landed ?? -1e9) < 180 ? "land" : walker.mode === "walk" ? "walk" : null;
    if (m) face = m;
  }
  const key = `${petRatio}|${S.pet}|${S.weather}|${face}|${S.outfit}|${stage}|${face === "fly" && walker.bird}`;
  if (key !== fxKey) { fx = S.pet==="turtle"?{options:{}}:fxFor(face); fxKey = key; placeBubble(face); }
  setBubble(S.game || S.personality==="Sessiz" ? "" : (said && now < said.until && said.text) || BUBBLE[face] || (song.playing && song.title ? `♫ ${song.title}${song.artist ? " · " + song.artist : ""}` : ""));
  if (S.pet!=="turtle" && WALK_MODES.includes(face)) Object.assign(fx.options, { dir: walker.dir, bird: walker.bird, shaken: !!shake?.active(now) });
  const h = new Date().getHours(), night = h >= 22 || h < 5;
  // studying: a bookcase comes up behind him and goes down at a break. By the session, not his face, so a passing look does not move it; not in the air
  const read = S.shelf && !S.game && ((sess && !sess.rest && sess.pausedAt == null) || face === "focus") && !["held", "fall", "fly", "chute", "gone", "pulled"].includes(walker?.mode) ? 1 : 0;
  if (shelfUp !== read) {
    shelfUp = read ? Math.min(1, shelfUp + dt / 1.1) : Math.max(0, shelfUp - dt / 0.6);
    shelf($("shelf-art"), shelfUp, shelfUp !== read, now);
  }
  if (face === "focus") { // studying: a light bounce on the kicks; a lamp at night, coffee after 45 min, a speaker with music (mood.js desk)
    Object.assign(fx.options, song.playing ? beat.look(now) : { ages: [] }, { night, long: !!sess && Date.now() - sess.start >= 45 * 60e3, music: song.playing });
  }
  if (S.pet!=="turtle" && face === "dance") { const h = hats.look(now); Object.assign(fx.options, beat.look(now), { hats: h.ages, hatNo: h.beatNo, style: danceStyle(), travel: walker?.mode === "step" ? walker.travel : null, dir: walker?.dir ?? 1, clock: now / 1000 }); }
  if(S.pet==="turtle") {
    if(now-lastPaint<32){requestAnimationFrame(loop);return}
    lastPaint=now;
    const special=face==="normal" && !S.game && S.birthday===today().slice(5)?"birthday":face;
    if(special!==turtleFace){turtleFace=special;turtleSince=now} // each motion starts from its beginning
    let t=(now-(poses.includes(face)?poseStart:turtleSince))/1000;
    if(face==="walk")t*=(walker?.goal!=null?2:1)/petRatio; // his steps keep pace with the window
    const heard=beat.look(now), dancing=face==="dance";
    if(dancing&&song.playing&&heard.ages.length)t=(heard.beatNo+Math.min(1,heard.ages[0]*beat.bpm()/60))/2;
    turtle(img.data,dancing&&walker?.mode==="step"?"step":special,stage,S.outfit,Math.max(0,t),walker?.dir??1,S.weather,{bird:!!walker?.bird,fan:dancing&&danceStyle()==="holigan"});
  }
  else { fx.update(face === "walk" ? dt * (walker?.goal != null ? 2 : 1) / petRatio : dt); clearFrame(frame); fx.draw(frame); composite(frame, img.data, null); }
  if(face==="normal"&&!S.game&&(S.weather==="snow"||(S.festive&&S.weather==="clear"&&L.newYearSeason(dayShown))))snow(img.data,now/1000);
  ctx.putImageData(img,0,0);
  if(!$("room").hidden && !$("panel").hidden) room($("home"),canvas,S,now,sess&&!sess.rest&&!sess.pausedAt,petRatio);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// ---------- ASCII creatures (L.raidStep): drawn in their own see-through window (ascii.html), sent each frame ----------
let raid = null;
function startRaid() {
  if (!walker || !world.wa || walker.mode === "gone") return;
  raid = L.raidStart(walker, world.wa);
  T.core.invoke("ascii_overlay", { show: true }).catch(report);
}
function kick() { // clicked mid-raid: he fights back (L.raidKick); the third kick and they run
  const r = L.raidKick(raid, walker, performance.now(), sf, L.WEAPONS[S.weapon]); raid = r.raid; walker = r.walker;
  if (r.missed) say("Gelin bakalım!", 1);
  else if (r.fled) { flash("cool"); say("Kaçtılar!", 3); } else { flash("hop"); say(S.weapon === "water" ? "Fışşt!" : ["Hıyaa!", "Al sana!"][raid.hits - 1] ?? "Hıyaa!", 1); }
}
function stepRaid(dt, now) {
  const was = raid.phase;
  ({ raid, walker } = L.raidStep(raid, walker, { dt, speed: 45 * sf, now, scale: sf }));
  if (walker.mode === "pulled") say("Bırakın beni!", 0.3);
  if (was === "pull" && raid.phase === "flee") { flash("hop"); say("Kurtuldum!", 3); }
  const wa = world.wa, done = raid.phase === "done";
  T.event.emitTo("ascii", "ascii", { on: !done, ox: wa.x, oy: wa.y, sf, px: raid.px, side: raid.side, phase: raid.phase, y: raid.y, creatures: raid.creatures, weapon: S.weapon, mx: walker.x,
    hit: raid.hitAt != null ? (now - raid.hitAt) / 1000 : 9, fight: raid.goneAt != null ? (now - raid.goneAt) / 1000 : null }).catch(report); // ages in s: the windows' clocks differ
  if (done) { raid = null; setTimeout(() => !raid && performance.now() > showUntil && T.core.invoke("ascii_overlay", { show: false }).catch(report), 1000); } // after the fade
}

// ---------- his house: dropped by plane (house.js drop, in the ASCII window), then in its own window behind him ----------
const HOUSE_KEY = "calisma-arkadasi/ev";
let going = null, dropping = false, houseAt = "", houseMoving = false; // going: "in" | "out", on his way to the door
let accent = null; // Windows' accent colour [r, g, b] and whether it is dark, for the house (house.js colours); looked at once a minute
const lookOf = () => ({ items: S.items, sessions: S.sessions, history: S.history.slice(-1), inside, tint: S.tint ? accent : null });
function tellHouse() { if (house) T?.event.emitTo("house", "look", lookOf()).catch(report); }
async function readAccent() {
  const a = await T?.core.invoke("accent").catch(report);
  if (JSON.stringify(a) !== JSON.stringify(accent)) { accent = a ?? null; tellHouse(); }
}
readAccent(); setInterval(readAccent, 60000);
T?.event.listen("house-ready", tellHouse);
function setInside(v) { if (inside !== v) { inside = v; tellHouse(); render(); } }
/** what he walks on for now: the room while inside; its floor only while flying to its door */
function homeWorld() {
  if (!house) return null;
  const h = L.houseWorld(house, sf);
  return inside ? h : going && ["fly", "chute"].includes(walker.mode) ? { floors: h.floors, rects: [] } : null;
}
function callHouse() {
  if (house || dropping) return house ? "Evim burada zaten!" : "Geliyor!";
  if (!walker || !world.wa) return "Önce yere ineyim!";
  dropping = true;
  const wa = world.wa, spot = L.houseSpot(walker, world, sf);
  flash("starry"); say("Evim geliyor!", 4);
  overlay(DROP.end + 200);
  T.event.emitTo("ascii", "house-drop", { ...spot, ox: wa.x, oy: wa.y, w: wa.w, sf, look: lookOf() }).catch(report);
  setTimeout(() => { dropping = false; house = spot; houseAt = ""; tellHouse(); placeHouse(); flash("hop"); say("Evim geldi!"); render(); }, DROP.land);
  return true;
}
function removeHouse() {
  if (!house) return "Ev yok ki!";
  house = going = null; inside = false; localStorage.removeItem(HOUSE_KEY);
  placeHouse(); say("Evi topladım!"); render();
  return true;
}
function goHome(want) { // "in" | "out": to the door on foot, or by plane from another floor
  if (!house) return "Önce evi çağır.";
  if ((want === "in") === inside) return inside ? "İçerideyim ya!" : "Dışarıdayım ya!";
  if (!["stand", "walk", "step"].includes(walker?.mode)) return "Önce yere ineyim!";
  if (house.x < world.wa.x || house.x > world.wa.x + world.wa.w) return "Evim öbür ekranda!";
  going = want;
  walker = Math.abs(walker.y - house.y) <= 2 ? { ...walker, goal: house.x } : { ...L.takeOff(walker, { ...world, to: { x: house.x, top: house.y } }), chute: false }; // drifting down by parachute would take 15 s
  return true;
}
function stepHouse(dt, now, free) {
  if (!house) return;
  const h = L.houseStep(house, { ...world, dt, g: 2400 * sf });
  if (inside && (!["stand", "walk", "step", "fall"].includes(walker.mode) || (walker.goal != null && going !== "out"))) setInside(false); // taken out, or sent to a window
  if (inside && h.y !== house.y) walker = { ...walker, y: walker.y + h.y - house.y }; // the house falls with him in it
  house = h; placeHouse();
  // by himself: in after about a minute of idling, out after about two
  if (free && !going && walker.mode === "stand" && Math.random() < dt / (inside ? 120 : 60)) goHome(inside ? "out" : "in");
}
function atDoor(now) { // after his step: has he got there?
  if (!going || !house || ["fly", "chute", "fall"].includes(walker.mode) || walker.goal != null) return;
  if (walker.mode === "stand" && Math.abs(walker.x - house.x) < 3 && Math.abs(walker.y - house.y) <= 2) {
    reachedSeen = walker.reached; touredSeen = walker.toured; // no "Geldik!" for this one
    setInside(going === "in");
    if (inside) say(["Evim evim güzel evim!", "Ohh, evdeyim!"][Math.floor(Math.random() * 2)]);
    else walker = { ...walker, mode: "walk", until: now + 3000 }; // off the doorstep
  }
  going = null;
}
function placeHouse() { // its window follows it, one move at a time; none: hidden
  const w = Math.round(L.HOUSE.w * sf), h = Math.round(L.HOUSE.h * sf), rect = house && [Math.round(house.x - w / 2), Math.round(house.y - h), w, h], at = JSON.stringify(rect);
  if (houseMoving || at === houseAt) return;
  houseAt = at; houseMoving = true;
  if (house && !house.vy) localStorage.setItem(HOUSE_KEY, JSON.stringify({ x: Math.round(house.x), y: Math.round(house.y) }));
  T.core.invoke("house_overlay", { rect }).catch(report).finally(() => { houseMoving = false; if (!house && houseAt !== "null") placeHouse(); });
}
function restoreHouse(wa) { // where it stood last time, brought onto this screen; it drops onto whatever is under it
  let at = null; try { at = JSON.parse(localStorage.getItem(HOUSE_KEY)); } catch { /* a bad entry: no house */ }
  if (!Number.isFinite(at?.x) || !Number.isFinite(at?.y)) return;
  const half = (L.HOUSE.w * sf) / 2;
  house = { x: Math.min(wa.x + wa.w - half, Math.max(wa.x + half, at.x)), y: Math.min(wa.y + wa.h, Math.max(wa.y + L.HOUSE.h * sf, at.y)), vy: 0 };
  tellHouse(); render();
}

/** the see-through window over the whole screen, shown for ms */
let showUntil = 0;
function overlay(ms) {
  showUntil = Math.max(showUntil, performance.now() + ms);
  T?.core.invoke("ascii_overlay", { show: true }).catch(report);
  setTimeout(() => !raid && performance.now() >= showUntil && T?.core.invoke("ascii_overlay", { show: false }).catch(report), ms + 100);
}

// ---------- New Year: the hat, the last ten seconds, fireworks over the whole screen (ascii.js draws them) ----------
function celebrate(s) {
  flash("starry"); say(`Mutlu yıllar! ${L.newYearSeason(today()) && new Date().getMonth() === 11 ? new Date().getFullYear() + 1 : new Date().getFullYear()} 🎉`, 12);
  overlay(s * 1000);
  T?.event.emitTo("ascii", "fireworks", { s: s - 2, sf }).catch(report); // the last sparks fall in the 2 s left
}
function festivities() {
  if (!S.festive) return;
  if (!S.santa && L.newYearSeason(today())) {
    S = { ...S, santa: true, outfit: S.outfit ?? "santa" }; save(); render();
    say("Yılbaşı şapkası geldi!", 8);
  }
  if (S.game) return;
  const d = new Date(), left = L.newYear(d, S.newYear);
  if (left === "now") { S = { ...S, newYear: d.getFullYear() }; save(); celebrate(40); }
  else if (left) say(`${left}…`, 1.2);
}
setInterval(festivities, 1000);

// ---------- sampling and the session clock ----------
async function sample() {
  if (T) { try { return await T.core.invoke("sample"); } catch { /* fall through */ } }
  return { exe: "", title: "", idleMs: 0 };
}
let pending=false,taskKey="",dayShown="",lastTip=0;
async function tick() {
  if(pending) return;
  pending=true;
  try{
    const current=sess;
    lastSample=await sample();
    const kind=L.classify(lastSample,S,sess?.study);
    $("now-front").textContent="Öndeki uygulama · "+((lastSample.exe||"").split(/[\\/]/).pop()||"?")+" · "+({focus:"odak",sleep:"boşta",unknown:"belirsiz",distract:"oyalanma"})[kind];
    if(sess && sess===current && sess.pausedAt==null) {
      const now=Date.now();
      sess=U.advance(sess,sess.rest?"unknown":kind,lastSample.exe,now);
      if(sess.pausedAt!=null) say("Ara verdim. Hazır olunca devam et.",8);
      else if(now-sess.start>=sess.minutes*60000) finish(true);
      else if(!sess.rest&&sess.focusSec>=lastTip+1800){lastTip=sess.focusSec;say("Su içip biraz esneyelim.",8)}
      save();
    }
    if(dayShown!==today()) {S.lastSeen=today();save();render()}
    else clock();
  } finally {pending=false}
}
function finish(auto=false) {
  const old=sess,r=U.close(S,sess,Date.now());
  S=r.state; sess=auto?r.follow:null;
  if(sess) sess.origin=sess.start;
  if(!old.rest && !sess && S.personality!=="Sessiz"){
    const a=U.stats(S.history);
    if(a.daily[today()]>=S.goal*60 && a.daily[today()]-old.focusSec<S.goal*60) flash("starry");
  }
  lastTip=0;
  say(old.rest?(sess?"Yeni tur başladı!":"Molalar tamam!"):(Math.floor(old.focusSec/60)+" dk odak · +"+r.xp+" XP"+(sess?" · "+sess.minutes+" dk mola":"")),8);
  flash(r.flash);save();render();
}
setInterval(tick,5000);
setInterval(()=>{if(sess)clock()},1000);
function clock(){
  if(sess){
    const left=Math.max(0,Math.ceil(sess.minutes*60-((sess.pausedAt??Date.now())-sess.start)/1000));
    $("session-left").textContent=(sess.rest?"Mola ":sess.round?sess.round+". tur ":"")+Math.floor(left/60)+":"+String(left%60).padStart(2,"0");
    $("pause").textContent=sess.pausedAt!=null?"Devam":"Duraklat";
    $("lesson").hidden=$("pat-meter").hidden=!!sess.rest;
    $("pat-fill").style.width=sess.patience+"%";
    $("pat-fill").classList.toggle("low",sess.patience<40);
    $("pat-text").textContent=sess.rest?"Biraz su iç ve esne.":(sess.task||"Genel")+" · "+(sess.lost?"Sabır bitti, XP yok":"Sabır "+sess.patience+" · "+Math.floor(sess.focusSec/60)+" dk odak");
  }
  const day=today();
  const min=Math.floor((S.history.filter(r=>r.day===day).reduce((n,r)=>n+r.sec,0)+(sess?.focusSec||0))/60);
  $("daily").textContent="Bugün  "+min+" / "+S.goal+" dk";
  $("goalbar").style.width=Math.min(100,100*min/S.goal)+"%";
}
function render() {
  dayShown=today();
  const appearance=U.appearance(S);
  stage=appearance.stage;
  petRatio=appearance.ratio;
  canvas.style.transform=$("shelf-art").style.transform="scale("+petRatio+")";
  $("poses").hidden=S.pet!=="turtle";
  const paid=U.levelUp(S);
  if(paid!==S){const first=S.wheelLevel==null;S=paid;save();setTimeout(()=>say(first?"Çark hakkın var!":"Seviye atladın! Çarkı çevir.",7),Math.max(0,said?said.until-performance.now():0))}
  drawPrizes();
  $("house").textContent=house?"Evi kaldır":"Evi çağır";$("houseIn").hidden=!house;$("houseIn").textContent=inside?"Dışarı çık":"İçeri gir";
  if(S.pet!=="turtle")flashes=flashes.filter(f=>!poses.includes(f.face)&&f.face!=="fish");
  checkedToday=!!S.checks[dayShown]?.length;
  clock();
  drawExtra();
  const n = L.totalChecks(S), st = L.stageOf(n), next = L.toNext(n), streak = L.streak(S, today());
  $("stage-name").textContent = S.pet==="turtle"?["Minik","Tosbi","Bilge"][stage]:L.STAGES[stage].name; // the look shown, which may be fixed in settings
  $("streak").textContent = streak ? `${streak} gün seri` : "seri yok";
  const lv = S.xp % 200;
  $("xp-fill").style.width = `${(lv / 200) * 100}%`;
  $("xp-meter").setAttribute("aria-valuenow", lv);
  $("xp-meter").title = $("xp-text").title = `Toplam ${S.xp} XP` + (next ? ` · evrime ${next} görev` : " · son evre");
  $("level").textContent = `Seviye ${Math.floor(S.xp / 200) + 1}`; // the bar starts over each 200: say the level, or 207 reads as 7
  $("xp-text").textContent = `${lv}/200 XP`;

  $("session-idle").hidden = !!sess; $("session-run").hidden = !sess;
  const tasksNow=JSON.stringify([S.tasks,S.checks[today()],today()]);
  if(taskKey!==tasksNow) {
  taskKey=tasksNow;
  const subject=$("subject"), prev=subject.value;
  subject.replaceChildren(new Option("Genel odak",""),...S.tasks.map(t=>new Option(t.title,t.id)));
  subject.value=S.tasks.some(t=>t.id===prev)?prev:"";
  const ul = $("tasks"); ul.replaceChildren();
  for (const t of S.tasks) {
    const on = L.isChecked(S, t.id, today()), li = document.createElement("li");
    li.className = on ? "done" : "";
    li.innerHTML = `<label><input type="checkbox" ${on ? "checked" : ""}><span></span></label><button class="edit" aria-label="Görev adını düzenle">✎</button><button class="del" aria-label="Görevi sil">×</button>`;
    li.querySelector("span").textContent = t.title;
    li.querySelector("input").onchange = () => {
      const r = L.toggleTask(S, t.id, today()); S = r.state; flash(r.flash);
      if (sess && !sess.rest) sess = { ...sess, checked: !!S.checks[today()]?.length };
      save(); render();
    };
    li.querySelector(".edit").onclick=()=>{
      const field=document.createElement("input");
      field.type="text";field.value=t.title;field.maxLength=40;field.setAttribute("aria-label","Görev adı");
      const done=document.createElement("button");done.textContent="Kaydet";
      const commit=()=>{
        if(!field.value.trim())return;
        S={...S,tasks:S.tasks.map(x=>x.id===t.id?{...x,title:field.value.trim()}:x)};
        taskKey="";save();render();
      };
      done.onclick=commit;
      field.onkeydown=e=>{if(e.key==="Enter")commit();if(e.key==="Escape"){taskKey="";render()}};
      li.replaceChildren(field,done);field.select();
    };
    li.querySelector(".del").onclick = () => { const original=S.tasks;
      $("undoTask").hidden=false;
      $("undoTask").onclick=()=>{if(!S.tasks.some(x=>x.id===t.id)){const tasks=[...S.tasks];tasks.splice(original.indexOf(t),0,t);S={...S,tasks};save();render()}$("undoTask").hidden=true};
      S = { ...S, tasks: S.tasks.filter((x) => x.id !== t.id) }; save(); render(); };
    ul.append(li);
  }

  }
  if($("room").hidden) return;
  const open = L.unlocked(S), cap = $("outfit-cap");
  cap.dataset.base = S.outfit ? OUTFITS[S.outfit].name : "Kıyafet yok";
  $("outfit-count").textContent = `${open.length}/${L.UNLOCKS.length} açık`;
  tiles($("outfits"), JSON.stringify([S.pet, stage, S.outfit, open]), () => {
    cap.textContent = cap.dataset.base;
    const all = [null, ...open, ...L.UNLOCKS.map((u) => u.id).filter((id) => !open.includes(id))];
    return all.map((id) => {
      const locked = !!id && !open.includes(id) && id !== S.outfit, // one already worn stays bright
        name = id ? OUTFITS[id].name : "Kıyafet yok";
      return tile({ cap, pic: wearing(S.pet, stage, id), pressed: (S.outfit ?? null) === id, off: locked, look: locked ? "locked" : "",
        line: locked ? `${name} · Kilitli: ${L.UNLOCKS.find((u) => u.id === id).rule}` : name,
        onClick: () => { S = { ...S, outfit: id }; save(); render(); } });
    });
  });
}

function startSession(min,pomo=false) {
  if(sess||!Number.isInteger(min)||min<1||min>360)return;
  const task=S.tasks.find(t=>t.id===$("subject").value)?.title||"Genel";
  sess={...L.startSession(min),study:picked,task,round:pomo?1:0,duration:min};
  sess.origin=sess.start;lastTip=0;picked=[];$("pick").open=false;showChoice(false);save();render();
}
function showChoice(on) { $("choice").hidden = !on; $("start").setAttribute("aria-expanded", on); $("start").textContent = on ? "Vazgeç" : "Odak başlat"; }
$("start").onclick = () => { showChoice($("choice").hidden); if (!$("choice").hidden) $("begin").scrollIntoView({ block: "end" }); };
const markMinutes = () => $("choice").querySelectorAll("[data-min]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.min === $("custom").value)));
$("choice").querySelectorAll("[data-min]").forEach((b) => (b.onclick = () => { $("custom").value = b.dataset.min; markMinutes(); }));
$("custom").oninput = markMinutes; markMinutes();
$("choice").onsubmit = (e) => { e.preventDefault(); startSession(+$("custom").value, $("pomo").checked); };
T?.event.listen("tray", (e) => { if (e.payload === "shown") { houseAt = ""; if (house) placeHouse(); } const m = { s25: 25, s60: 60 }[e.payload]; if (m && !sess) { startSession(m); flash("hop"); say(`${m} dk, başlıyoruz!`); } }); // the tray menu (main.rs tray)
$("session-stop").onclick = () => sess && finish();
$("add-task").onsubmit = (e) => {
  e.preventDefault();
  const title = $("new-task").value.trim(); if (!title) return;
  S = { ...S, tasks: [...S.tasks, { id: "t" + Date.now().toString(36), title }] };
  $("new-task").value = ""; save(); render();
};
for (const k of ["block", "always"]) {
  $(k).value = (S[k] || []).join(", ");
  $(k).onchange = () => { S = { ...S, [k]: $(k).value.split(",").map((w) => w.trim()).filter(Boolean) }; save(); };
}
// the progress as a file in Downloads, to bring in on another computer (Linux: kurulum/linux-kur.sh <file>)
$("export").onclick = async () => {
  const r = T ? await T.core.invoke("export_progress", { json: JSON.stringify({...S,sess:null}) }).catch((e) => `Olmadı: ${e}`) : "Burada kaydedilemiyor.";
  $("export-msg").textContent = r.startsWith("Olmadı") || r.startsWith("Burada") ? r : `Kaydedildi: ${r}`;
};
$("quit").onclick = () => T ? T.window.getCurrentWindow().close() : window.close();
$("close-panel").onclick = () => setPanel(false);
$("lesson").ontoggle = () => $("lesson").open && listWindows();
// "take me to …" (L.findWindow): the window comes to the front now, while this app still may do that,
// then the panel closes and he trots along his floor to under its middle
// "efkar", "halay", "hacker", "kulüp"…: that dance, for the song playing now ("otomatik": back to guessing)
const DANCE = { efkar: "efkar", efkarli: "efkar", arabesk: "efkar", halay: "halay", oyunhavasi: "halay", roman: "halay", hacker: "hacker", heker: "hacker", mrrobot: "hacker", saksafon: "sax", saksofon: "sax", sax: "sax", saks: "sax", caz: "sax", jazz: "sax", kulup: "edm", club: "edm", disko: "edm", rap: "rap", hiphop: "rap", rock: "rock", sakin: "chill", pop: "pop", robot: "robot", kovboy: "kovboy", cowboy: "kovboy", country: "kovboy", horon: "horon", karadeniz: "horon", holigan: "holigan", fener: "holigan", fenerbahce: "holigan" };
const SHOW = { dedektif: "detective", kizgin: "angry", sinirli: "angry", kus: "sulk", mutlu: "hop", uykulu: "sleepy", asik: "love", havali: "cool", agla: "cry", uzgun: "sad", endiseli: "worry", sersem: "dizzy", oku: "focus", dans: "dance", saskin: "surprised", utangac: "shy", kahkaha: "laugh", hayran: "starry" };
const HOME = Object.fromEntries([
  [callHouse, "ev evi evim evigetir evicagir evinicagir evgelsin odasiniac odaniac eviac evkur evikur"],
  [removeHouse, "evikaldir evikapat evitopla evinitopla odasinikapat odanikapat"],
  [() => (house ? goHome("in") : callHouse()), "eve evegir evegit evinegir evinegit iceri icerigir icerigec"],
  [() => goHome("out"), "disari disaricik evdencik"],
].flatMap(([f, ws]) => ws.split(" ").map((w) => [w, f])));
async function homeCommand(f) { if (!T) return "Burada ev kurulmuyor."; await setPanel(false); const r = f(); if (r !== true) say(r); return true; }
$("house").onclick = () => homeCommand(house ? removeHouse : callHouse);
$("houseIn").onclick = () => homeCommand(() => goHome(inside ? "out" : "in"));
// a command, typed in the panel's box or in the little box over his head (right click): true when done, else the reason why not
async function command(text) {
  const action=({takla:"wave",selam:"wave",elsalla:"wave",saklan:"hide",kabuk:"hide",yaprak:"munch",yaprakye:"munch"})[L.plainWord(text)];
  if(poses.includes(action)){
    if(S.pet!=="turtle")return "Önce kaplumbağayı seç.";
    await setPanel(false);playPose(action);return true;
  }
  if(["kaplumbaga","tosbi","claude"].includes(L.plainWord(text))){
    S.pet=L.plainWord(text)==="claude"?"classic":"turtle";$("petChoice").value=S.pet;save();render();await setPanel(false);return true;
  }
  if(["balik","olta"].includes(L.plainWord(text))){
    if(S.pet!=="turtle")return "Önce kaplumbağayı seç.";
    await setPanel(false);flashes.unshift({face:"fish",s:9});S.fished=true;save();return true;
  }
  if(["havaifisek","fisek","yilbasi"].includes(L.plainWord(text))){await setPanel(false);celebrate(12);return true}
  if (["cark", "carki", "carkcevir", "carkicevir", "cevir"].includes(L.plainWord(text))) { if ($("panel").hidden) await setPanel(true); openWheel(); return true; }
  const home = HOME[L.plainWord(text)];
  if (home) return homeCommand(home);
  if (!T) return "Burada pencereler görünmüyor.";
  const show = SHOW[L.plainWord(text)]; // "dedektif", "kızgın"…: that face for a few seconds, to see it now
  if (show) { await setPanel(false); flashes.unshift({ face: show, s: 6 }); return true; }
  const word = L.plainWord(text.replace(/^dans\s+/i, "")), dance = DANCE[word];
  if (dance || word === "otomatik") { // with no music he shows it for a few seconds
    await setPanel(false);
    danceLock = dance ? { style: dance, title: song.title } : null;
    if (dance && !song.playing) flashes.unshift({ face: "dance", s: 6 });
    return true;
  }
  if (/^ascii(?=\s|$)/i.test(text)) { await setPanel(false); if (!raid) startRaid(); return true; } // call the creatures now
  const bird = /^mart[ıi]/i.test(text);
  if (bird || /^(uç|uc)(ak|ağa|aga)?(?=\s|$)/i.test(text)) { // "uçak turu", "uç": a plane trip now; "martı": on the seagull
    await setPanel(false);
    if (walker && world.wa) walker = { ...L.takeOff(walker, world), bird };
    return true;
  }
  // windows first, then every browser tab (a window's title names only its front tab): on a tie the window wins
  const [wins, tabs] = await Promise.all(["open_windows", "open_tabs"].map((c) => T.core.invoke(c).catch((e) => (report(e), []))));
  const ws = [...wins, ...tabs.map((t) => ({ ...t, tab: true }))].filter((w) => !/calisma-arkadasi/i.test(w.exe));
  const hit = L.goTarget(text, ws, walker ?? { x: 0, y: 0 }, world.wa), w = hit?.w;
  report(`go "${text}" → ${w ? (w.tab ? "sekme " : "") + w.title : "yok"}${hit?.onTop ? " (üstüne)" : ""} (${wins.length} pencere, ${tabs.length} sekme)`);
  if (!w) { flash("surprised"); return `"${text}": öyle bir pencere ya da sekme yok.`; }
  return goWindow(w, hit.onTop);
}
/** to an open window or tab: it comes to the front, he goes under it or, onTop, onto its top edge; true, else why not */
async function goWindow(w, onTop) {
  const r = await T.core.invoke(w.tab ? "focus_tab" : "focus_window", { title: w.title }).catch((e) => (report(e), null));
  report(`focus → ${JSON.stringify(r)}`);
  if (!r) return `"${w.title}" öne getirilemedi.`;
  await setPanel(false);
  const wa = world.wa, x = Math.min(wa?.x + wa?.w - 40, Math.max(wa?.x + 40, (r[0] + r[2]) / 2));
  if (!walker || !wa) return true;
  const mx = (r[0] + r[2]) / 2, here = mx >= wa.x && mx < wa.x + wa.w; // on another screen he can only walk that way
  if (onTop && here) { say("Üstüne çıkıyorum!"); walker = L.takeOff(walker, { ...world, to: { x, top: r[1] } }); } // by plane, onto its top edge
  else { say(L.studyWord(w.title, w.exe).slice(0, 24) + "!"); walker = { ...walker, goal: x }; } // a trot along his floor to under its middle
  return true;
}
// the panel covers his bubble, so its answer goes under the box while it is open
$("go").onsubmit = async (e) => {
  e.preventDefault();
  const text = $("go-text").value.trim(); if (!text) return;
  const r = await command(text);
  if (r === true) { $("go-text").value = ""; $("go-msg").textContent = ""; } else $("go-msg").textContent = r;
};
// right click on him: a little box over his head, no panel; Enter sends it, Esc or a click elsewhere puts it away
const quick = $("quick"), quickText = $("quick-text");
canvas.addEventListener("contextmenu", async (e) => {
  e.preventDefault();
  if (!$("panel").hidden) return;
  quick.hidden = false; quickText.value = ""; apps = []; drawApps();
  T?.core.invoke("open_windows").then((ws) => { apps = ws.filter((w) => !/calisma-arkadasi/i.test(w.exe)); drawApps(); }).catch(report);
  await T?.window.getCurrentWindow().setFocus().catch(report); // the keys come here only once Windows gives this window the focus
  quickText.focus();
});
quick.onsubmit = async (e) => {
  e.preventDefault();
  const text = quickText.value.trim(); quick.hidden = true;
  if (!text) return;
  const r = await command(text);
  if (r !== true) say(r.length > 40 ? "Bulamadım!" : r, 3);
};
// under the box: the open windows; what is typed narrows them, a click sends him on top of one
let apps = [];
function drawApps() {
  const typed = quickText.value.trim(), some = typed.length < 3 ? apps : apps.filter((w) => L.findWindow(typed, [w]));
  $("apps").replaceChildren(...some.map((w) => {
    const b = document.createElement("button"), name = document.createElement("strong");
    b.type = "button"; b.title = w.title;
    name.textContent = w.exe.split(/[\\/]/).pop().replace(/\.exe$/i, "");
    b.append(name, " " + w.title);
    b.onclick = async () => { // titles change (a new song, unread messages), so look again
      quick.hidden = true;
      const now = await T.core.invoke("open_windows").catch(() => []), r = await goWindow(now.find((n) => n.title === w.title) ?? now.find((n) => n.exe === w.exe) ?? w, true);
      if (r !== true) say("Bulamadım!", 3);
    };
    return b;
  }));
}
quickText.oninput = drawApps;
$("apps").onmousedown = (e) => e.preventDefault(); // the box keeps the focus, or it would close before the click
quickText.onkeydown = (e) => { if (e.key === "Escape") quick.hidden = true; };
quickText.onblur = () => setTimeout(() => { if (document.activeElement !== quickText) quick.hidden = true; }, 150); // not on the blur of the focus moving in


// ---------- the window: drag to move, click to open the panel ----------
// The panel opens as a speech bubble out of Clawd's head: above him, or below him when there is no room above.
// It is centred on him as far as the screen allows; Clawd himself never moves.
// Open window: panel 296 + 8 each side wide; up: panel 400 high, overlapping the empty top of his 208 by 120;
// down: his 208, a 10 gap, the panel 400.
const PET = [168, 208], CLOSED_AT = [SIZE_CLOSED[0] - PET[0], SIZE_CLOSED[1] - PET[1]], OPEN_W = 312, OPEN_H = { up: 553, down: 618 };
let open = null; // { up, petx } while open
const petAt = (o) => (o ? [o.petx, o.up ? OPEN_H.up - PET[1] : 0] : CLOSED_AT); // #pet-area's place in the window
// "which lesson?": the open windows, each with a tick that marks it as this session's lesson (L.toggleStudy)
// before a session (#picks) the ticks wait in picked and go into it when it starts
let picked = [];
$("pick").ontoggle = () => $("pick").open && listWindows($("picks"));
async function listWindows(ul = $("windows")) {
  const early = ul.id === "picks", ws = T ? await T.core.invoke("open_windows").catch(() => []) : [];
  ul.replaceChildren(...ws.map((w) => {
    const li = document.createElement("li"), name = w.exe.split(/[\\/]/).pop().replace(/\.exe$/i, "");
    const always = (S.always || []).find((a) => a && w.title.toLowerCase().includes(a.toLowerCase()));
    li.innerHTML = `<label><input type="checkbox" aria-label="Bu oturum ders"><span></span><small></small></label>` + (always ? `<span class="hep-on">hep</span>` : `<button class="hep ghost">Hep</button>`);
    li.querySelector("label span").textContent = w.title; li.querySelector("small").textContent = name; li.title = always ? `Hep ders: ${always}` : w.title;
    const box = li.querySelector("input");
    box.checked = !!always || !!(early ? picked : sess?.study)?.includes(w.title); box.disabled = !!always;
    box.onchange = () => { if (early) picked = L.toggleStudy({ study: picked }, w.title).study; else if (sess) { sess = L.toggleStudy(sess, w.title); save(); } };
    const hep = li.querySelector(".hep");
    if (hep) hep.onclick = () => { // the title, cut down by the person to the word that names the study (TryHackMe)
      li.innerHTML = `<input type="text" aria-label="Hep ders sayılacak kelime"><button class="hep">Kaydet</button>`;
      const inp = li.querySelector("input"); inp.value = L.studyWord(w.title, w.exe); inp.focus(); inp.select();
      const keep = () => { const word = inp.value.trim(); if (word) { S = { ...S, always: [...new Set([...(S.always || []), word])] }; save(); $("always").value = S.always.join(", "); } listWindows(ul); };
      li.querySelector("button").onclick = keep; inp.onkeydown = (e) => e.key === "Enter" && keep();
    };
    return li;
  }));
  if (!ws.length) ul.innerHTML = `<li class="muted small">Açık pencere yok</li>`;
}

// ---------- the level wheel (study.js levelUp, wheel, award; wheel.js draws it) ----------
let slots = null, spinning = false, turn = 0;
const prizeName = (p) => p.kind === "gold" ? `${p.n} altın` : p.kind === "outfit" ? OUTFITS[p.id].name : p.kind === "weapon" ? `${L.WEAPONS[p.id].name} · ${L.WEAPONS[p.id].about}` : p.id;
function drawPrizes() {
  const n = S.spins || 0;
  $("wheel-open").hidden = !n || spinning; $("wheel-open").textContent = `Çarkı çevir${n > 1 ? ` · ${n}` : ""}`;
  $("wheel-open").setAttribute("aria-label", `Çark hakkın var: ${n}. Çevir`);
  $("spin").disabled = !n || spinning; $("spin").textContent = n ? `Çevir · ${n} hak` : `Sonraki hak: ${S.wheelLevel * 200 - S.xp} XP`;
  if (!spinning) {
    const have = Object.keys(L.WEAPONS).filter((id) => S.won?.includes(id));
    $("arms").hidden = !have.length;
    const cap = $("weapon-cap");
    cap.dataset.base = S.weapon ? `${L.WEAPONS[S.weapon].name} · ${L.WEAPONS[S.weapon].about}` : "Silahsız";
    tiles($("weapons"), JSON.stringify([have, S.weapon]), () => {
      cap.textContent = cap.dataset.base;
      return (have.length ? [null, ...have] : []).map((id) => tile({ cap, pic: sprite(id), name: id ? L.WEAPONS[id].name : "Yok",
        line: id ? `${L.WEAPONS[id].name} · ${L.WEAPONS[id].about}` : "Silahsız", pressed: (S.weapon ?? null) === id,
        onClick: () => { S = { ...S, weapon: id }; save(); render(); } }));
    });
  }
}
$("wheelbox").ontoggle = () => { if ($("wheelbox").open && !spinning) { slots = U.wheel(S); turn = 0; $("prize").textContent = ""; $("use").hidden = true; drawWheel($("wheel"), slots, turn); $("wheelbox").scrollIntoView({ block: "start" }); } };
function openWheel() { choose("room"); $("wheelbox").open = true; $("wheelbox").scrollIntoView({ block: "start" }); }
$("wheel-open").onclick = openWheel;
$("spin").onclick = () => {
  if (spinning || !S.spins) return;
  if ($("prize").textContent) slots = U.wheel(S); // the last prize is his now: fresh ones
  const k = Math.floor(Math.random() * 8), won = slots[k], from = turn % 8, to = 40 + k + (Math.random() - 0.5) * 0.7, t0 = performance.now(), ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 3800;
  S = U.award(S, won); save(); // paid at once: closing the app mid-spin loses nothing and gives no second try
  spinning = true; $("prize").textContent = ""; $("use").hidden = true; drawPrizes();
  const step = (now) => {
    const u = Math.min(1, Math.max(0, (now - t0) / ms));
    turn = from + (to - from) * (1 - (1 - u) ** 3); drawWheel($("wheel"), slots, turn, u === 1);
    if (u < 1) return requestAnimationFrame(step);
    spinning = false; $("prize").textContent = prizeName(won) + "!"; flash("starry"); render();
    const field = { outfit: "outfit", weapon: "weapon" }[won.kind];
    $("use").hidden = !field || S[field] === won.id; $("use").textContent = won.kind === "weapon" ? "Kuşan" : "Tak";
    $("use").onclick = () => { S = { ...S, [field]: won.id }; $("use").hidden = true; save(); render(); };
  };
  requestAnimationFrame(step);
};

async function setPanel(want) {
  $("panel").hidden = !want;
  if(want) {if(sess&&$("plan").hidden) choose("plan");else render();}
  if (want && sess) { $("lesson").open = sess.patience < 70; listWindows(); } // the detective or worse: ask straight away
  if (!T) return;
  const { LogicalSize, PhysicalPosition } = T.dpi;
  const win = T.window.getCurrentWindow(), sf = await win.scaleFactor(), pos = await win.outerPosition();
  const [ox, oy] = petAt(open), px = pos.x + ox * sf, py = pos.y + oy * sf; // Clawd on screen
  if (want) {
    const m = await T.window.currentMonitor().catch(() => null), wa = m?.workArea ?? m ?? { position: { x: -1e9, y: -1e9 }, size: { width: 2e9, height: 2e9 } };
    const up = py - (OPEN_H.up - PET[1]) * sf >= wa.position.y;
    const left = Math.min(Math.max(px - ((OPEN_W - PET[0]) / 2) * sf, wa.position.x), wa.position.x + wa.size.width - OPEN_W * sf);
    open = { up, petx: Math.round(Math.min(OPEN_W - PET[0], Math.max(0, (px - left) / sf))) };
  } else open = null;
  const wrap = $("wrap");
  wrap.className = open ? (open.up ? "open up" : "open down") : "";
  wrap.style.setProperty("--petx", `${open?.petx ?? 0}px`);
  wrap.style.setProperty("--tailx", `${(open?.petx ?? 0) + PET[0] / 2 - 8 - 9}px`); // over his middle, in the panel's own space (it starts 8 px in; the tail is 18 wide)
  const size = open ? [OPEN_W, open.up ? OPEN_H.up : OPEN_H.down] : SIZE_CLOSED, [nx, ny] = petAt(open);
  await win.setSize(new LogicalSize(size[0], size[1]));
  await win.setPosition(new PhysicalPosition(Math.round(px - nx * sf), Math.round(py - ny * sf)));
}
// ---------- walking about: on the taskbar and the edges of windows (L.walkStep); picked up, shaken, dropped ----------
// walker is in physical screen pixels, at his feet: in the closed window the canvas is its bottom 168 px, feet at row 50 of 56
const FEET = [CLOSED_AT[0] + 84, CLOSED_AT[1] + 40 + 150];
let arrivedSeen = null, reachedSeen = null, touredSeen = null, walker = null, world = { floors: [], rects: [], wa: null }, sf = 1, placed = null, moving = false, shake = null;
const POS_KEY = "calisma-arkadasi/yer"; // his feet when last standing, for the next start
let ledges = [], ledgeAt = -Infinity;
async function survey() { // the windows on screen, twice a second
  if (!T || !$("panel").hidden || (S.game && walker?.mode==="stand" && !walker.goal)) return;
  const win = T.window.getCurrentWindow(), m = await T.window.currentMonitor();
  if (!m) return;
  sf = await win.scaleFactor();
  const a = m.workArea, wa = { x: a.position.x, y: a.position.y, w: a.size.width, h: a.size.height }, rects = await T.core.invoke("surfaces");
  if (performance.now() - ledgeAt > 2000) { // the lines inside windows: a look at the screen every 2 s (ledges.rs)
    ledgeAt = performance.now();
    const got = await T.core.invoke("ledges", { wa: [wa.x, wa.y, wa.w, wa.h], rects }).catch((e) => { report(e); return []; });
    ledges = got.map(([x0, x1, y, z]) => ({ x0, x1, y, rect: rects[z] })) // its own roof and floorboards are no window's lines
      .filter((l) => !house || l.x1 < house.x - L.HOUSE.w * sf / 2 || l.x0 > house.x + L.HOUSE.w * sf / 2 || l.y < house.y - L.HOUSE.h * sf || l.y > house.y);
  }
  world = { rects, wa, floors: L.floorsOf(rects, wa, 60 * sf, ledges) }; // 60: his head's room over his feet
  if (!walker) { // where he stood last time (if that is still on this screen), else where the shell put him; he drops onto whatever is under it
    let at = null; try { at = JSON.parse(localStorage.getItem(POS_KEY)); } catch { /* a bad entry: start where the shell puts him */ }
    const p = await win.outerPosition();
    const ok = at && at.x > wa.x + 40 && at.x < wa.x + wa.w - 40 && at.y > wa.y && at.y <= wa.y + wa.h;
    walker = { mode: "fall", x: ok ? at.x : p.x + FEET[0] * sf, y: ok ? at.y - 2 : p.y + FEET[1] * sf, vy: 0, dir: 1, until: 0 };
    restoreHouse(wa);
  }
}
if (T) { survey().catch(report); setInterval(() => survey().catch(report), 500); }
setInterval(() => walker?.mode === "stand" && localStorage.setItem(POS_KEY, JSON.stringify({ x: Math.round(walker.x), y: Math.round(walker.y) })), 5000);
function placeWindow() { // the window follows his feet, one move at a time
  if (moving || walker.mode === "held") return;
  const x = Math.round(walker.x - FEET[0] * sf), y = Math.round(walker.y - FEET[1] * sf);
  if (placed && x === placed[0] && y === placed[1]) return;
  placed = [x, y]; moving = true;
  T.window.getCurrentWindow().setPosition(new T.dpi.PhysicalPosition(x, y)).catch(report).finally(() => { moving = false; });
}
async function grab() { // picked up: the window manager moves him; the shell tells when the button is let go
  const win = T?.window.getCurrentWindow();
  if (!win || !walker || !$("panel").hidden) return win?.startDragging();
  shake = L.shakeMeter(); walker = { ...walker, mode: "held", goal: null }; // picked up: forget where he was going
  const stop = await win.onMoved((e) => shake.add(e.payload.x, performance.now()));
  await win.startDragging();
  while (await T.core.invoke("mouse_down")) await new Promise((r) => setTimeout(r, 40));
  stop();
  const p = await win.outerPosition();
  placed = [p.x, p.y];
  walker = { ...walker, mode: "fall", x: p.x + FEET[0] * sf, y: p.y + FEET[1] * sf, vy: 0 };
  if (house && Math.abs(walker.x - house.x) < (L.HOUSE.w / 2 - 40) * sf && walker.y > house.y - L.HOUSE.h * sf && walker.y < house.y + 40 * sf) { // dropped into his house
    walker.y = Math.min(walker.y, house.y - 1); setInside(true);
  }
  if (shake.shaken) flash("shaken");
  shake = null;
}

let down = null;
canvas.addEventListener("pointerdown", (e) => { if (e.button === 0) down = { x: e.screenX, y: e.screenY, moved: false }; });
canvas.addEventListener("pointermove", (e) => {
  if (!down || down.moved || !(e.buttons & 1)) return;
  if (Math.hypot(e.screenX - down.x, e.screenY - down.y) > 4) { down.moved = true; grab().catch(report); }
});
canvas.addEventListener("pointerup", () => {
  if (down && !down.moved && raid && (raid.phase === "come" || raid.phase === "pull")) kick(); // mid-raid a click is a kick, not the panel
  else if (down && !down.moved) { flash("shy"); setPanel($("panel").hidden).catch(report); }
  down = null;
});

// Panel pages. Keep the DOM stable while the clock ticks.
function choose(page){
  for(const b of $("nav").children){
    const active=b.dataset.page===page;
    $(b.dataset.page).hidden=!active;
    b.setAttribute("aria-pressed",active);
  }
  document.querySelector(".scroll").scrollTop=0;
  render();
}
for(const b of $("nav").children)b.onclick=()=>choose(b.dataset.page);
$("pause").onclick=()=>{
  if(!sess)return;
  const now=Date.now();
  if(sess.pausedAt==null && now-sess.start>=sess.minutes*60000){finish(true);return}
  sess=U.pause(sess,now);save();clock();
};
$("range").onchange=drawExtra;
const hint=U.message(S);
S.lastSeen=today();save();
function drawExtra(){
  $("memory").textContent=S.notice||(S.personality==="Sessiz"?"":S.personality==="Dost"&&hint.startsWith("Özledim")?hint:U.message(S));
  const next=L.toNext(L.totalChecks(S));
  $("money").textContent=U.balance(S)+" altın";
  $("garden").textContent=S.sessions+" filiz · Her odak dakikası 1 altın · "+(next?"evrime "+next+" görev":"son evre");
  if(!$("room").hidden){ drawShop(); drawBadges(); }
  if($("stats").hidden)return;
  const days=U.days(Number($("range").value)), data=U.stats(S.history.filter(r=>days.includes(r.day))), all=U.stats(S.history);
  $("period").textContent=days[0].slice(5).split("-").reverse().join(".")+"  –  "+days.at(-1).slice(5).split("-").reverse().join(".");
  const hit=days.filter(d=>data.daily[d]>=S.goal*60).length;
  $("sum").replaceChildren(el("strong",span(data.total)), el("span",data.total?hit+" gün hedefte":"Bu dönemde henüz odak yok"));
  const top=Math.max(S.goal*60,...days.map(d=>all.daily[d]||0));
  $("chart").style.setProperty("--goal",Math.round(64*S.goal*60/top)+"px");
  $("goal-key").textContent="Kesik çizgi: hedef "+S.goal+" dk";
  $("chart").replaceChildren(...days.map((day,i)=>{
    const v=all.daily[day]||0, col=el("span"), bar=el("i");
    col.title=day.slice(5).split("-").reverse().join(".")+" · "+Math.floor(v/60)+" dk";
    bar.style.height=Math.max(2,Math.round(64*v/top))+"px";
    bar.style.opacity=v?(v>=S.goal*60?1:.65):.15;
    // 30 days have no room for a name each: the day of the month on every fifth, counted back from today
    col.append(bar, el("b",days.length<=7?["Pz","Pt","Sa","Ça","Pe","Cu","Ct"][new Date(day+"T12:00").getDay()]:(days.length-1-i)%5?"":String(+day.slice(8))));
    return col;
  }));
  $("calendar").replaceChildren(...U.days(84).map(day=>{
    const v=all.daily[day]||0, cell=el("i");
    cell.title=day+" · "+Math.floor(v/60)+" dk";
    cell.style.opacity=v?Math.min(1,.32+.68*v/(S.goal*60)):.12;
    return cell;
  }));
  const list=(title,rows,unit,cls)=>{
    if(!rows.length) return [el("h2",title), el("p","Henüz kayıt yok","muted small")];
    const ul=el("ul","",cls);
    ul.append(...rows.slice(0,6).map(([k,n])=>{
      const li=el("li"), bar=el("i"); bar.style.width=Math.max(2,100*n/rows[0][1])+"%";
      li.append(el("span",k), el("small",Math.floor(n/unit)+" dk"), bar);
      return li;
    }));
    return [el("h2",title), ul];
  };
  const facts=[data.hours.length&&"En verimli saat · "+data.hours[0][0]+".00", all.best&&"Rekor · "+all.best[0].split("-").reverse().join(".")+" · "+Math.floor(all.best[1]/60)+" dk"].filter(Boolean);
  $("details").replaceChildren(...list("Dersler",data.tasks,60,"ranks"), ...list("Oyalanma",data.apps,60000,"ranks bad"), ...facts.map(f=>el("p",f,"small")));
  const week=U.stats(S.history.filter(r=>U.days(7).includes(r.day)));
  $("letter").textContent="Son 7 günde "+Math.floor(week.total/60)+" dk çalıştık."+(week.loss.length?" En çok "+week.loss[0][0]+" sırasında dağıldık. Kısa bir tur deneyelim.":"")+"\nToplam "+S.focusMin+" dk · "+S.sessions+" oturum";
}
function el(tag,text="",cls=""){const e=document.createElement(tag);e.textContent=text;e.className=cls;return e}
const span=sec=>{const m=Math.floor(sec/60);return m<60?m+" dk":Math.floor(m/60)+" sa"+(m%60?" "+m%60+" dk":"")};
function drawShop(){
  const cap=$("shop-cap"), money=U.balance(S);
  cap.dataset.base="";
  tiles($("shop"), JSON.stringify([S.items, Object.values(U.prices).map(p=>money>=p)]), ()=>{
    cap.textContent="";
    return Object.entries(U.prices).map(([id,price])=>{
      const owned=S.items.includes(id), poor=!owned&&money<price;
      return tile({cap, pic:sprite(id), name:id, sub:owned?"Sende":price+" altın", pressed:owned, off:owned||poor, look:owned?"owned":poor?"poor":"",
        line:owned?id+" · Odanda":poor?id+" · "+price+" altın, yetmiyor":id+" · "+price+" altın, almak için tıkla",
        onClick:()=>{S=U.buy(S,id);save();render();flash("hop")}});
    });
  });
}
function drawBadges(){
  const list=[["Usta balıkçı",S.fished,"Gizli başarım: “balık” komutunu dene"],["Gece kuşu",S.nightSession,"Gece bir odak oturumu"],["Yedi gün",S.bestStreak>=7,"7 günlük seri"],["10 saat",S.focusMin>=600,"Toplam 10 saat odak"],["Koleksiyoncu",Object.keys(U.prices).every(id=>S.items.includes(id)),"Mağazadaki her şeyi topla"]];
  const cap=$("badge-cap");
  cap.textContent ||= S.fished?"":"Gizli başarım için “balık” komutunu dene.";
  tiles($("badges"), JSON.stringify(list.map(b=>!!b[1])), ()=>list.map(([name,got,how])=>{
    const li=el("li",name,got?"got":""); li.tabIndex=0; li.title=(got?"Kazanıldı · ":"Henüz değil · ")+how;
    li.setAttribute("aria-label",name+", "+li.title);
    li.onfocus=li.onclick=()=>{cap.textContent=name+" · "+li.title};
    return li;
  }));
}
for(const button of $("poses").children)button.onclick=()=>playPose(button.dataset.pose);
for(const pet of ["classic","turtle"]){
  const {mode,scale}=U.appearance({...S,pet});
  const select=$(pet+"Stage"), slider=$(pet+"Scale"), output=$(pet+"Pct");
  select.value=mode;
  slider.value=scale;
  output.value="%"+scale;
  select.onchange=()=>{S[select.id]=select.value;save();render()};
  slider.oninput=()=>{
    S[slider.id]=Number(slider.value);
    output.value="%"+slider.value;
    render();
  };
  slider.onchange=save;
}
for(const id of ["petChoice","weather","goal","personality","short","long","rounds","festive","shelf","tint","game","updates","musicLog","birthday"]){
  const el=$(id),key=id==="petChoice"?"pet":id,prop=el.type==="checkbox"?"checked":"value";
  el[prop]=S[key]??"";
  el.onchange=()=>{
    if(!el.checkValidity()||el.type==="number"&&!el.value){el.value=S[key];return}
    S={...S,[key]:el.type==="number"?Number(el.value):el[prop]};
    save();render();
  };
}
$("clearMusic").onclick=()=>{localStorage.removeItem(MUSIC_LOG);$("clearMusic").textContent="Geçmiş silindi"};
const startup=$("startWin");
startup.parentElement.hidden=true;
if(T)T.core.invoke("startup",{enabled:null}).then(value=>{
  startup.parentElement.hidden=false;startup.checked=value;
  startup.onchange=async()=>{
    try {startup.checked=await T.core.invoke("startup",{enabled:startup.checked})}
    catch(e){startup.checked=!startup.checked;$("export-msg").textContent=String(e)}
  };
}).catch(report);
$("importBtn").onclick=()=>$("restoreFile").click();
function replaceSave(raw){
  if(sess)throw Error("Önce oturumu bitir.");
  const state=U.parseSave(raw); delete state.notice;
  if(!confirm(state.tasks.length+" görev · "+state.xp+" XP. Mevcut kaydın yerine yüklensin mi?"))return;
  localStorage.setItem(KEY+"/undo",localStorage.getItem(KEY));
  delete state.sess;
  localStorage.setItem(KEY,JSON.stringify(state));location.reload();
}
$("restoreFile").onchange=async e=>{
  try {const f=e.target.files[0];if(!f)return;if(f.size>4000000)throw Error("Dosya çok büyük");replaceSave(await f.text())}
  catch(err){$("export-msg").textContent=err.message}
  finally{e.target.value=""}
};
$("undo").onclick=()=>{try{replaceSave(localStorage.getItem(KEY+"/undo")??localStorage.getItem(KEY+"/bak"))}catch(err){$("export-msg").textContent=err.message}};
// a newer release on GitHub: a button on top of the panel; the download is checked against the public key, then installed over this copy
async function checkUpdate(){
  if(!S.updates||!T?.updater)return;
  const u=await T.updater.check().catch(report);
  if(!u)return;
  const btn=$("update");
  btn.textContent="Yeni sürüm "+u.version+" · Güncelle";btn.hidden=false;
  say("Yeni sürüm çıktı!",6);
  btn.onclick=async()=>{
    if(sess){btn.textContent="Önce oturumu bitir";return}
    btn.disabled=true;btn.textContent="İndiriliyor…";
    try{await u.downloadAndInstall();await T.process.relaunch()}
    catch(e){btn.disabled=false;btn.textContent="Güncellenemedi, yeniden dene";report(e)}
  };
}
setTimeout(checkUpdate,20000);setInterval(checkUpdate,6*3600*1000);
choose("plan");tick();
if(S.personality!=="Sessiz")say(hint,9);
