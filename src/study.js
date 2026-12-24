import * as L from "./logic.js";

export const prices = { "Çiçek":50, "Kahve":150, "Kitaplık":300, "Bilgisayar":750, "Akvaryum":1000, "Pencere":1500, "Kedi":200 };
export const defaults = { pet:"turtle", weather:"clear", goal:60, personality:"Dost", history:[], items:[], short:5, long:15, rounds:4, updates:true, festive:true, shelf:true, tint:true };
// ---------- the level wheel ----------
// saved: wheelLevel (the highest level paid out), spins (left), won (outfits and weapons), gifts (room items that cost nothing), bonus (gold), weapon (in his hand)
export const PRIZES = { outfit: ["wizard","chef","cowboy"], weapon: Object.keys(L.WEAPONS), item: ["Gitar","Disko topu",...Object.keys(prices)] };
export const levelOf = s => Math.floor(s.xp/200)+1;
/** a spin for each level reached for the first time; unticking a task and ticking it again gives none. The first look at the wheel is a present */
export function levelUp(s) {
  const level=levelOf(s);
  if(s.wheelLevel==null) return {...s,wheelLevel:level,spins:(s.spins||0)+1};
  return level>s.wheelLevel ? {...s,wheelLevel:level,spins:(s.spins||0)+level-s.wheelLevel} : s;
}
/** eight slots { kind, id } | { kind:"gold", n }: two of each kind he has not got yet, gold in place of what has run out */
export function wheel(s,rnd=Math.random) {
  const has=[...(s.won||[]),...s.items], pick=Object.entries(PRIZES).map(([kind,ids])=>{
    const left=ids.filter(id=>!has.includes(id)), out=[];
    while(out.length<2) out.push(left.length?{kind,id:left.splice(Math.floor(rnd()*left.length),1)[0]}:{kind:"gold",n:50});
    return out;
  });
  pick.push([{kind:"gold",n:25},{kind:"gold",n:100}]);
  return [0,1].flatMap(i=>pick.map(p=>p[i]));
}
/** a spin spent on this slot */
export function award(s,p) {
  if(!s.spins) return s;
  s={...s,spins:s.spins-1};
  if(p.kind==="gold") return {...s,bonus:(s.bonus||0)+p.n};
  if(p.kind==="item") return {...s,items:[...s.items,p.id],gifts:[...(s.gifts||[]),p.id]};
  return {...s,won:[...(s.won||[]),p.id],...(p.kind==="weapon"&&!s.weapon&&{weapon:p.id})};
}
const list = a => Array.isArray(a) && a.every(x=>typeof x==="string");
export function parseSave(raw) {
  const s = JSON.parse(raw);
  if (["goal","short","long","rounds"].some(k=>s?.[k]!==undefined && (!Number.isInteger(s[k])||s[k]<1||s[k]>1440))
    || !Array.isArray(s?.tasks) || !s.tasks.every(t=>typeof t?.id==="string" && typeof t.title==="string")
    || !s.checks || typeof s.checks!=="object" || Array.isArray(s.checks) || !Object.values(s.checks).every(list)
    || ["xp","focusMin","sessions","bestStreak","wheelLevel","spins","bonus"].some(k=> k in s && (!Number.isSafeInteger(s[k]) || s[k]<0))
    || ["block","always","items","imports","won","gifts"].some(k=>k in s && !list(s[k]))
    || ("history" in s && (!Array.isArray(s.history)||!s.history.every(r=>typeof r?.day==="string" && Number.isFinite(r.sec) && r.sec>=0 && typeof r.task==="string" && [r.hours,r.apps].every(obj=>!obj||Object.values(obj).every(n=>Number.isFinite(n)&&n>=0)))))
    || (s.sess && (!Number.isFinite(s.sess.start)||!Number.isFinite(s.sess.minutes)||!Number.isFinite(s.sess.focusSec)||!list(s.sess.study||[]) || !Number.isFinite(s.sess.patience)))) throw Error("Kayıt biçimi geçersiz");
  return {...L.fresh(), ...defaults, ...s, outfit:L.UNLOCKS.some(x=>x.id===s.outfit)?s.outfit:null, weapon:s.won?.includes(s.weapon)&&Object.hasOwn(L.WEAPONS,s.weapon)?s.weapon:null};
}
export function restore(storage,key) {
  const raw=storage.getItem(key);
  if(raw===null && !storage.getItem(key+"/bak")) return {...L.fresh(),...defaults};
  try { return parseSave(raw); } catch {
    if(raw!==null) {
      try { storage.setItem(key+"/bad/"+Date.now(),raw); }
      catch { throw Error("Bozuk kaydı ayırmak için yer yok. Mevcut kayıt korunuyor."); }
    }
    try { return {...parseSave(storage.getItem(key+"/bak")),notice:"Önceki yedek kurtarıldı."}; }
    catch { return {...L.fresh(),...defaults,notice:"Kayıt okunamadı. Bozuk kopya ayrıldı. Ayarlardan yedek yükleyebilirsin."}; }
  }
}
export function balance(s) {
  return s.focusMin + (s.bonus||0) - s.items.reduce((n,id)=>n+(s.gifts?.includes(id)?0:prices[id]||0),0);
}
export function buy(s,id) {
  return Object.hasOwn(prices,id) && !s.items.includes(id) && balance(s)>=prices[id] ? {...s,items:[...s.items,id]} : s;
}
export function pause(s,now) {
  return s.pausedAt!=null ? {...s, start:s.start+now-s.pausedAt, pausedAt:null, last:now} : {...s,pausedAt:now,last:now};
}
export function advance(s,kind,exe,now) {
  if(s.pausedAt!=null) return s;
  const last=s.last??s.start, end=s.start+s.minutes*60000;
  if(now-last>15000 || now<last || kind==="sleep") return pause(s,last);
  const ms=Math.max(0,Math.min(now,end)-last);
  if(!ms || s.rest) return {...s,last:now};
  const apps=Object.assign(Object.create(null),s.apps), hours={...s.hours};
  const base=exe.split(/[\\/]/).pop().toLowerCase() || "Diğer";
  const h=new Date(last).getHours();
  if(kind==="distract") apps[base]=(Number(apps[base])||0)+ms;
  if(kind==="focus") hours[h]=(hours[h]||0)+ms;
  const sampled=L.sampleSession(s,kind,0);
  const focusMs=(s.focusMs??s.focusSec*1000)+(kind==="focus"?ms:0);
  return {...sampled,last:now,apps:{...apps},hours,focusMs,focusSec:focusMs/1000};
}
export function close(s,q,now) {
  const until=q.pausedAt??now, done=until-q.start>=q.minutes*60000;
  const next=q.rest ? {...L.startSession(q.duration,now),study:q.study||[],task:q.task,round:q.round+1,duration:q.duration}
    : {...L.startSession(q.round===s.rounds?s.long:s.short,now),study:q.study||[],rest:true,task:q.task,round:q.round,duration:q.minutes};
  const follow=done && q.round && !(q.rest && q.round>=s.rounds) ? next : null;
  if(q.rest) return {state:s,follow,flash:"hop"};
  const r=L.endSession(s,{...q,start:q.origin??q.start},until-(q.start-(q.origin??q.start)));
  const entry={day:L.dayOf(new Date(until)),end:until,sec:q.focusSec,task:q.task||"Genel",apps:q.apps||{},hours:q.hours||{},done};
  if(q.focusSec || Object.keys(entry.apps).length) r.state.history=[...s.history,entry].slice(-3000);
  return {...r, follow};
}
export function days(n,date=new Date()) {
  return Array.from({length:n},(_,i)=>L.dayOf(new Date(date.getFullYear(),date.getMonth(),date.getDate()+i-n+1)));
}
export function stats(rows) {
  const [daily,tasks,apps,hours,loss]=Array.from({length:5},()=>Object.create(null));
  let total=0;
  const add=(o,k,n)=>{o[k]=(Number(o[k])||0)+n};
  for(const r of rows){
    total+=r.sec; add(daily,r.day,r.sec); add(tasks,r.task,r.sec);
    for(const [k,n] of Object.entries(r.apps||{})) {add(apps,k,n);add(loss,r.task,n)}
    for(const [k,n] of Object.entries(r.hours||{})) add(hours,k,n);
  }
  const rank=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]);
  return {daily,total,tasks:rank(tasks),apps:rank(apps),hours:rank(hours),loss:rank(loss),best:rank(daily)[0]};
}
export function message(s,date=new Date()){
  const [y,d]=days(2,date), a=stats(s.history), min=Math.floor((a.daily[d]||0)/60);
  if(s.birthday===d.slice(5)) return "İyi ki doğdun! Bugün pastanı ben yaptım.";
  if(min>=s.goal) return "Bugünkü hedef tamam! Biraz dinlenelim.";
  if(!s.tasks.length && !s.history.length) return "İlk görevini aşağıya ekle, birlikte başlayalım.";
  const remaining=s.goal-min;
  if(s.personality==="Koç") return "Hedefe "+remaining+" dk kaldı. Bir görev seç ve başla.";
  if(s.lastSeen && s.lastSeen<y) return "Özledim seni. Kısa bir turla başlayalım mı?";
  const unfinished=s.tasks.find(t=>!L.isChecked(s,t.id,y)&&!L.isChecked(s,t.id,d));
  if(s.checks[y]?.length && unfinished) return "Dünden kalan "+unfinished.title+" ile başlayalım mı?";
  if(a.daily[y]) return "Dün "+Math.floor(a.daily[y]/60)+" dk çalıştık. Bugün hedef "+s.goal+" dk.";
  if(a.hours.length) return "En çok saat "+a.hours[0][0]+".00 civarı çalışıyorsun.";
  return "Bir görev seç. İlk dakikayı birlikte tamamlayalım.";
}

// Preferences affect rendering only. Unlocks always use the actual task count.
export function appearance(s) {
  const turtle=s.pet==="turtle";
  const saved=turtle?s.turtleStage:s.classicStage;
  const mode=["0","1","2"].includes(saved)?saved:"auto";
  const stage=mode==="auto"?L.stageOf(L.totalChecks(s)):Number(mode);
  const percent=turtle?s.turtleScale:s.classicScale;
  const scale=Number.isInteger(percent)&&percent>=60&&percent<=100?percent:100;
  return { mode,stage,scale,ratio:(turtle?[.76,.88,1][stage]:1)*scale/100 };
}
