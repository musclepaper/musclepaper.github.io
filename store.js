// 記録の控え：localStorage と同じ内容を IndexedDB にも置き、曜日ごとに7日分の控えを残す。
// 片方だけ消えたとき（null のとき）だけ、起動時に戻す。自分で消した記録（空の一覧）は戻さない
const SAFE = ["fav", "read", "quiz", "days", "coach", "log", "logdraft", "body", "sets", "food", "eat", "vital", "prep", "goal", "swim", "hyrox", "hylog", "team", "exnote", "size", "water", "wgoal", "pins", "theme", "hand", "weekdesk"].map(k => "muscle-paper-" + k);
let IDB = null, saveT = 0;
const openDb = () => IDB || (IDB = new Promise((ok, ng) => { const r = indexedDB.open("muscle-paper", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ng(r.error); }));
const idbPut = async (k, v) => { const d = await openDb(); return new Promise((ok, ng) => { const t = d.transaction("kv", "readwrite"); t.objectStore("kv").put(v, k); t.oncomplete = ok; t.onerror = t.onabort = () => ng(t.error); }); };
const idbGet = async k => { const d = await openDb(); return new Promise((ok, ng) => { const r = d.transaction("kv").objectStore("kv").get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error); }); };
async function mirror() {
  saveT = 0; const o = {}; try { SAFE.forEach(k => { const v = localStorage.getItem(k); if (v !== null) o[k] = v; }); } catch (e) { return; }
  if (!Object.keys(o).length) return;
  try { await idbPut("all", o); await idbPut("day" + new Date().getDay(), { t: Date.now(), o }); } catch (e) {}
}
const touch = k => { if (SAFE.includes(k) && !saveT) saveT = setTimeout(mirror, 400); };
addEventListener("pagehide", () => { if (saveT) { clearTimeout(saveT); mirror(); } });
async function heal() {
  let o; try { o = await idbGet("all"); } catch (e) { return; } if (!o) return mirror();
  let n = 0; try { SAFE.forEach(k => { if (localStorage.getItem(k) === null && typeof o[k] === "string") { localStorage.setItem(k, o[k]); n++; } }); } catch (e) { return; }
  if (n) { pull(FAV, "muscle-paper-fav"); pull(READ, "muscle-paper-read"); if (view === "saved") drawSaved(); if (view === "log") drawLog(); if (view === "coach") drawCoach(); if (view === "home") drawToday(); if (view === "body") drawBody(); }
  mirror();
}
