// 食事の時刻の通知（アプリ版だけ）。サーバーに預けるのは「通知の宛先」と「時刻」だけ。通知の文は、この端末の中の献立から sw.js が作る
// NOTE_URL が空の間は、画面に何も出さない。サーバーを用意したら、その住所を入れる（server/README.md）
const NOTE_URL = "", NOTEK = "muscle-paper-note";
const NOTE_CAN = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
let noteMsg = "", noteBusy = false, noteOpen = false, noteTimer = 0;
const noteSt = () => { const o = load(NOTEK, null); return o && typeof o === "object" ? o : {}; };
const noteTimes = () => [...new Set(mealEvents().map(e => e.m))].sort((a, b) => a - b), noteZone = () => -new Date().getTimezoneOffset();
const noteText = m => mealFoods(m).map(f => f[0].replace(/（.*/, "") + f[1]).join("＋") + `（P${m.p}g）`;
const notePut = (k, v) => "caches" in window ? caches.open("note-mp").then(c => c.put(k, new Response(v))).catch(() => {}) : Promise.resolve();
// 通知の文のもと：ふだんの献立と、今日の残り（食べた分に合わせた量）
function noteSave() {
  const g = goalOn(today()); if (!g || !noteSt().on) return; const M = dayMeals(foods().filter(x => x[1] === today()), g);
  return notePut("note-data", JSON.stringify({ base: mealsOf(eatP(), g).map(m => ({ m: m.m, b: noteText(m) })), d: today(), now: M.ms.map(noteText), end: M.full ? M.ms.map((_, i) => i) : [...M.done, ...M.skip] }));
}
const noteReg = () => Promise.race([navigator.serviceWorker.ready, new Promise((ok, ng) => setTimeout(() => ng(Error("sw")), 60000))]); // はじめてひらいた直後は、アプリの準備（文字のデータなど）が終わるまで待つ
const noteCall = async (p, o) => { const r = await fetch(NOTE_URL + p, o ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) } : {}); if (!r.ok) throw Error(String(r.status)); return r.json(); };
async function noteStart() {
  if (await Notification.requestPermission() !== "granted") return "通知が許可されていません。スマホやブラウザの設定で、このアプリの通知を許可してください。";
  const reg = await noteReg(), { key } = await noteCall("/key"), raw = Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)); let s = await reg.pushManager.getSubscription();
  if (s && s.options.applicationServerKey && String(new Uint8Array(s.options.applicationServerKey)) !== String(raw)) { await s.unsubscribe(); s = null; }
  s = s || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
  const times = noteTimes(), off = noteZone(); await noteCall("/on", { endpoint: s.endpoint, times, off }); keep(NOTEK, { on: 1, sig: [s.endpoint, times, off].join(), d: today() }); await noteSave();
  return "オンにしました。「試しに鳴らす」で、届くか確かめられます。";
}
async function noteStop() {
  keep(NOTEK, { on: 0 }); if ("caches" in window) await caches.delete("note-mp"); const s = await (await noteReg()).pushManager.getSubscription();
  if (!s) return "通知をやめました。";
  const endpoint = s.endpoint; await s.unsubscribe(); // 宛先が無効になるので、電波がなくても次から鳴らない。サーバーの控えも、次に送ろうとしたときに消える
  return await noteCall("/off", { endpoint }).then(() => "通知をやめました。預けた宛先も消しました。", () => "通知をやめました。");
}
// 献立の時刻を変えたとき・1日1回・宛先が変わったときに、サーバーの時刻を合わせる。失敗したら次にひらいたときにやり直す
async function noteSync() {
  const o = noteSt(); if (!NOTE_URL || !NOTE_CAN || !o.on || noteBusy || Notification.permission !== "granted") return;
  try {
    const s = await (await noteReg()).pushManager.getSubscription(); if (!s) { keep(NOTEK, { on: 0 }); return; }
    const times = noteTimes(), off = noteZone(), sig = [s.endpoint, times, off].join(); if (sig === o.sig && o.d === today()) return;
    await noteCall(times.length ? "/on" : "/off", { endpoint: s.endpoint, times, off }); if (noteSt().on) keep(NOTEK, { on: 1, sig, d: today() });
  } catch (e) {}
}
const noteSoon = () => { clearTimeout(noteTimer); noteTimer = setTimeout(noteSync, 1200); };
function noteBox() {
  const on = noteSt().on && NOTE_CAN && Notification.permission === "granted", ts = noteTimes().map(hm).join("・"), dis = noteBusy ? " disabled" : "";
  const body = !NOTE_CAN || INAPP || IOS && !STAND ? `<p>${INAPP || IOS ? `アプリの通知は、<a class="link" href="#app">ホーム画面に入れる</a>と使えます。${IOS ? "iPhoneは、iOS 16.4から使えます。" : ""}` : "このブラウザでは、アプリの通知を使えません。下のカレンダーを使ってください。"}</p>`
    : Notification.permission === "denied" ? "<p>通知が止められています。スマホやブラウザの設定で、このアプリの通知を許可してから、もう一度ひらいてください。</p>"
    : on ? `<p><b>オン</b>：${ts}に、食べるものをお知らせします。</p><div class="btns"><button class="btn" type="button" data-note="test"${dis}>試しに鳴らす</button><button class="btn" type="button" data-note="off"${dis}>通知をやめる</button></div>`
    : `<p>${ts}に、食べるものをお知らせします。</p><div class="btns"><button class="btn main" type="button" data-note="on"${dis}>通知をオンにする</button></div>`;
  return `<h3 class="sub">このアプリの通知</h3>${body}<p id="noteOut" class="note" role="status">${esc(noteMsg)}</p><p class="note">通知用のサーバーに預けるのは、通知の宛先と時刻だけです。食べたものや体重は送りません。やめると消えます。60日ひらかないときも、自動で消えます。電波や電池の設定で、遅れたり届かなかったりすることがあります。</p><h3 class="sub">カレンダーで知らせる</h3>`;
}
const noteCard = coachCard;
coachCard = (xs, g) => {
  const h = noteCard(xs, g); if (!NOTE_URL) return h; noteSave(); noteSoon();
  return h.replace(/<details class="term"><summary>時間になったら知らせてもらう<\/summary>/, () => `<details class="term" id="noteTerm"${noteOpen ? " open" : ""}><summary>時間になったら知らせてもらう${noteSt().on ? "<small>通知オン</small>" : ""}</summary>${noteBox()}`);
};
document.addEventListener("toggle", e => { if (e.target.id === "noteTerm" && e.target.isConnected) noteOpen = e.target.open; }, true);
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-note]"); if (!b || noteBusy) return; const k = b.dataset.note;
  noteBusy = true; b.disabled = true; $("noteOut").textContent = "準備しています。はじめては、1分ほどかかることがあります。";
  try {
    if (k === "on") noteMsg = await noteStart();
    else if (k === "off") noteMsg = await noteStop();
    else { const s = await (await noteReg()).pushManager.getSubscription(); await notePut("note-test", String(Date.now())); await noteCall("/test", { endpoint: s ? s.endpoint : "" }); noteMsg = "送りました。数秒で届きます。届かないときは、スマホの通知の設定を確かめてください。"; }
  } catch (x) { noteMsg = x && x.message === "429" ? "1分ほど待ってから、もう一度押してください。" : "うまくいきませんでした。電波を確かめて、もう一度押してください。"; }
  noteBusy = false; if (location.hash === "#food") redoBody();
});
if (NOTE_URL && NOTE_CAN) {
  navigator.serviceWorker.addEventListener("message", e => { if (e.data === "food") location.hash = "food"; });
  addEventListener("load", () => { noteSave(); noteSoon(); });
}
