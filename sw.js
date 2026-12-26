// アプリ版の裏方：全部のファイルを端末に置いて、電波がなくてもひらけるようにする。
// FILES は tools/make_pwa.py が中身から作る。1つでも変わると、新しい版として入れ直される
const FILES = [["./", "f8c322684e"], ["app.js", "7cec52eb40"], ["dict.js", "ab26ec77ab"], ["words.js", "c840b39c8f"], ["calc.js", "bf2f8e3704"], ["coach.js", "7de6e1bfca"], ["extra.js", "e95dc01b74"], ["store.js", "d4600504fd"], ["log.js", "93367a6602"], ["today.js", "83878b0c9b"], ["daily.js", "96275e0736"], ["desk29.js", "b07225b112"], ["track29.js", "10d3f2b750"], ["form29.js", "2f4e2859e6"], ["race29.js", "2110b763e8"], ["swim29.js", "99b193c5f1"], ["gym29.js", "b66a68ebd8"], ["personal30.js", "f605063556"], ["pace30.js", "ecf0ebcef2"], ["target30.js", "6d044fbe44"], ["story31.js", "4bf3c3edc1"], ["coach31.js", "57babac3cb"], ["stage31.js", "3d09a56420"], ["movie32.js", "ccaf84dabc"], ["day32.js", "5463589ddb"], ["composition32.js", "4680ac7338"], ["scan33.js", "4aad72c135"], ["update33.js", "cee7a0b549"], ["studio.js", "c50017ca46"], ["plan.js", "b99e0d0b0a"], ["figure.js", "c649dad6b9"], ["moves.js", "e3f8583c36"], ["figure2.js", "94a6a0b7fb"], ["foods.js", "e378eac7f9"], ["body.js", "ee4876ba77"], ["power.js", "70384d205e"], ["hiit.js", "422cbdfc7a"], ["meal.js", "f8d40359e4"], ["aims.js", "7d9aaf9baf"], ["club.js", "cdeef93c0e"], ["station.js", "dcbd72cd23"], ["swim.js", "a772fed1e5"], ["swimtool.js", "1f624080a0"], ["deck.js", "cd853ef794"], ["hyrox.js", "68a4942f31"], ["coachswim.js", "b646172a07"], ["setmaker.js", "86c7b1d7d3"], ["sport.js", "21fe8148ba"], ["visitdata.js", "b8208dd04d"], ["visit.js", "fd8acaff68"], ["mame.js", "efb1c150db"], ["finder.js", "d466be7a44"], ["human.js", "e1444991a6"], ["recap.js", "6c783d65b6"], ["plus.js", "48875b1862"], ["mode.js", "231c23cb2c"], ["brain.js", "2b5704c6db"], ["talk.js", "9183d7102a"], ["mochi.js", "b9759c2251"], ["line.js", "5d4ecbd499"], ["swipe.js", "84281e117f"], ["tidy.js", "d5dbf1d176"], ["ink.js", "c22685a71a"], ["note.js", "3ea8de4a31"], ["talkroom.js", "4f0dadfcb8"], ["data.js", "2d5b887f7d"], ["yomi.js", "8e5ce7154c"], ["stats.js", "4c63e8004c"], ["pwa.js", "e16a9133c2"], ["push.js", "b6d1aacebc"], ["manifest.webmanifest", "88a8c88f88"], ["mochi.png", "0bfb259ce3"], ["mochi360.mp4", "0d71cb1c01"], ["mochi-spin.webp", "e19ca5846a"], ["icon-192.png", "e5ef3e619e"], ["icon-180.png", "a543886aef"]];
const CACHE = "mp-ebef91ca34", FONT = "mp-font", FONT_CSS = "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&display=swap&text=%E3%83%9E%E3%83%83%E3%82%B9%E3%83%AB%E8%AB%96%E6%96%87%E3%83%87%E3%83%BC%E3%82%BF%E3%83%99%E3%83%86%E3%81%A7%E3%81%95%E3%81%8C%E3%81%99%E3%82%AF%E3%82%A4%E3%82%BA%E3%81%A8%E8%A8%BA%E6%96%AD%E4%BF%9D%E5%AD%98%E3%81%97%E3%81%9F%E7%A0%94%E7%A9%B6%E3%82%82%E3%81%A1%E3%83%81%E3%83%A7%E3%81%AB%E8%81%9E%E3%81%8F%E7%AD%8B%E3%83%88%E3%83%AC%E6%B0%B4%E6%B3%B3%E3%82%B5%E3%83%97%E3%83%AA%E6%A0%84%E9%A4%8A%E5%9B%9E%E5%BE%A9%E3%83%BB%E7%9D%A1%E7%9C%A0%E5%81%A5%E5%BA%B7%E3%81%9D%E3%81%AE%E4%BB%960123456789%2F%E3%82%B3%E8%A8%88%E7%AE%97%E8%A8%98%E9%8C%B2%E3%81%9C%E3%82%93%E3%81%B6%E3%83%A1%E3%83%8B%E3%83%A5%E7%9B%B8%E8%AB%87%E9%A3%9F%E4%BA%8B%E4%BD%93";
const abs = p => new URL(p, self.registration.scope).href;

// Reject a partly propagated release before it can replace the previous offline copy.
async function checked33(response,hash){
 const bytes=await response.arrayBuffer();
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 const short=Array.from(digest.slice(0,5),v=>v.toString(16).padStart(2,'0')).join('');
 if(short!==hash)throw new Error('release mismatch');
 return bytes;
}
const reader33=new Set(['ocr-main.js','ocr-worker.js','ocr-core.wasm.js','jpn.traineddata.gz'].map(abs));
const put = async (c, k, r) => { await c.delete(k); await c.put(k, r); };
// 途中で通信が切れたら、少し待って2回までやり直す
async function get(p, h) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(abs(p) + "?v=" + h, { cache: "reload" });
      if (!r.ok) throw new Error(p + " " + r.status);
      const bytes=await checked33(r,h);
      return [abs(p), new Response(bytes, { headers: { "Content-Type": r.headers.get("Content-Type") || "" } })];
    } catch (x) { if (i >= 2) throw x; await new Promise(ok => setTimeout(ok, 800 * (i + 1))); }
  }
}
self.addEventListener("install", e => e.waitUntil((async () => {
  // 全部そろってから置く。1つでも取れなければ失敗にして、前の版をそのまま使う（新旧が混ざらず、入れかけも残らない）
  const got = await Promise.all(FILES.map(([p, h]) => get(p, h)));
  await caches.delete(CACHE); const c = await caches.open(CACHE);
  for (const [k, r] of got) await c.put(k, r);
  // 見出しの文字は、取れなくても動くのでおまけ
  try {
    const f = await caches.open(FONT);
    if (!await f.match(FONT_CSS)) {
      const r = await fetch(FONT_CSS); if (!r.ok) throw 0; const css = await r.clone().text();
      await Promise.all([...css.matchAll(/url\((https:[^)]+)\)/g)].map(async m => { const w = await fetch(m[1]); if (!w.ok) throw 0; await put(f, m[1], w); }));
      await put(f, FONT_CSS, r);
    }
  } catch (x) {}
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("mp-") && k !== CACHE && k !== FONT) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("message", e => { if (e.data === "go") self.skipWaiting(); });

self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url); if (q.method !== "GET") return;
  if (u.origin === location.origin) {
    if (!u.href.startsWith(self.registration.scope)) return;
    const key = u.origin + u.pathname.replace(/\/index\.html$/, "/");
    e.respondWith((async () => {
      const c=await caches.open(CACHE),hit=await c.match(key);
      if(hit)return hit;
      const r=await fetch(q);
      // Download the optional Japanese reader only on demand. Never cache user images.
      if(reader33.has(key)&&r.ok&&!r.redirected&&r.status===200){
        const file=await r.blob();
        const copy=()=>new Response(file,{headers:{'Content-Type':r.headers.get('Content-Type')||file.type}});
        try{await c.put(key,copy())}catch{}
        return copy();
      }
      return r;
    })());
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith((async () => {
      const f = await caches.open(FONT), hit = await f.match(q.url, { ignoreVary: true }); if (hit) return hit;
      const r = await fetch(q); if (r.ok || r.type === "opaque") put(f, q.url, r.clone()).catch(() => {}); return r;
    })());
  }
});

// 食事の時刻の通知。サーバーからは「今」という合図だけが届く。文は、端末の中に置いた献立（push.js の noteSave）から作る
const mod = (a, b) => ((a % b) + b) % b;
async function mealNote() {
  let title = "食事の時間です", body = "今日の献立をひらく", quiet = false;
  try {
    const c = await caches.open("note-mp"), t = await c.match(abs("note-test")), r = await c.match(abs("note-data"));
    if (t) await c.delete(abs("note-test"));
    if (t && Date.now() - +await t.text() < 9e4) { title = "通知は届いています"; body = "食事の時刻に、このようにお知らせします。"; }
    else if (r) {
      const o = await r.json(), now = Math.floor(Date.now() / 6e4) - new Date().getTimezoneOffset(), late = m => mod(now - m + 720, 1440) - 720;
      const i = o.base.reduce((a, x, j) => Math.abs(late(x.m)) < Math.abs(late(o.base[a].m)) ? j : a, 0), m = o.base[i].m;
      const d = Math.floor((now - late(m)) / 1440) - (m >= 1440 ? 1 : 0), same = o.d === d; // 0時をすぎる食事は、前の日の分
      if (same && o.end.includes(i)) { title = `${i + 1}食目は、もう大丈夫です`; body = "記録がすんでいます。"; quiet = true; }
      else { title = `${Math.floor(m % 1440 / 60)}:${String(m % 60).padStart(2, "0")} ${i + 1}食目の時間です`; body = same ? o.now[i] : o.base[i].b; }
    }
  } catch (x) {}
  // iPhoneは、合図が来たのに何も出さないと通知を止められるので、必ず出す
  await self.registration.showNotification(title, { body, icon: abs("icon-192.png"), tag: "meal", renotify: true, silent: quiet, lang: "ja" });
}
self.addEventListener("push", e => e.waitUntil(mealNote()));
self.addEventListener("notificationclick", e => { e.notification.close(); e.waitUntil((async () => {
  const w = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).find(x => x.url.startsWith(self.registration.scope));
  if (w) { w.postMessage("food"); await w.focus(); } else await self.clients.openWindow(abs("./") + "#food");
})()); });
