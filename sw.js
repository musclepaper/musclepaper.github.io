// アプリ版の裏方：全部のファイルを端末に置いて、電波がなくてもひらけるようにする。
// FILES は tools/make_pwa.py が中身から作る。1つでも変わると、新しい版として入れ直される
const FILES = [["./", "a555bafa19"], ["watch51.js", "1794e8c1be"], ["app.js", "e02277f91f"], ["dict.js", "ab26ec77ab"], ["words.js", "c840b39c8f"], ["calc.js", "ee719efafa"], ["coach.js", "8af58153d8"], ["extra.js", "e95dc01b74"], ["store.js", "d4600504fd"], ["machine59.js", "852f33f930"], ["log.js", "fbfbc66210"], ["today.js", "559737a412"], ["daily.js", "96275e0736"], ["steps60.js", "21eb70f03e"], ["desk29.js", "92659104c4"], ["track29.js", "10d3f2b750"], ["form29.js", "52ab4a0148"], ["race29.js", "2110b763e8"], ["swim29.js", "99b193c5f1"], ["gym29.js", "b66a68ebd8"], ["personal30.js", "00498612d5"], ["pace30.js", "d814c59d83"], ["target30.js", "6d044fbe44"], ["daycard50.js", "36bde86d09"], ["rise53.js", "293f835ddc"], ["best57.js", "f1646b5be3"], ["story31.js", "0d194557ed"], ["coach31.js", "56d7738a3b"], ["stage31.js", "11c1fa6e5c"], ["movie32.js", "7c30051b6a"], ["replay37.js", "ad97865411"], ["day32.js", "a19276eb45"], ["composition32.js", "bcc47b1def"], ["scan33.js", "b5d68ea346"], ["update33.js", "7f5a1522ab"], ["ink35.js", "c2823e0f1a"], ["club35.js", "cf3138ed72"], ["deck36.js", "6b688ea01a"], ["fresh34.js", "d44a37a64e"], ["learn38.js", "e0205289db"], ["listen58.js", "102ee90714"], ["cross63.js", "294c9f8c2d"], ["guide64.js", "2be4c932ac"], ["source65.js", "99e9c86d67"], ["share65.js", "3896c15380"], ["split65.js", "abb89ea2d6"], ["records71.js", "f0d9765588"], ["sequence72.js", "31e0eff615"], ["studio.js", "cf749a255d"], ["plan.js", "e9147e659b"], ["figure.js", "c649dad6b9"], ["moves.js", "c13a4bfce8"], ["figure2.js", "94a6a0b7fb"], ["foods.js", "e378eac7f9"], ["body.js", "5d573e32aa"], ["power.js", "9f5beaa1a5"], ["hiit.js", "422cbdfc7a"], ["meal.js", "7e0b20e205"], ["aims.js", "7d9aaf9baf"], ["club.js", "cdeef93c0e"], ["station.js", "dcbd72cd23"], ["swim.js", "1bf037cfed"], ["swimtool.js", "55b9c84caa"], ["deck.js", "077bcb287c"], ["hyrox.js", "db8f28ac40"], ["coachswim.js", "ac3472e126"], ["setmaker.js", "9e91f5b96d"], ["sport.js", "21fe8148ba"], ["visitdata.js", "b8208dd04d"], ["near52.js", "533c774752"], ["passes62.js", "5b9f49c6ac"], ["visit.js", "cdbb5ac433"], ["mame.js", "efb1c150db"], ["finder.js", "0728c3d771"], ["human.js", "e1444991a6"], ["year55.js", "859b338975"], ["recap.js", "25b1000308"], ["plus.js", "48875b1862"], ["mode.js", "6d997145f5"], ["brain.js", "e2abdf16c1"], ["talk.js", "9183d7102a"], ["mochi.js", "b9759c2251"], ["line.js", "5d4ecbd499"], ["swipe.js", "84281e117f"], ["chase61.js", "a89dadcfe6"], ["consult40.js", "c1fb00e968"], ["read54.js", "461f3f55fe"], ["rest41.js", "0d479f81b7"], ["shelf42.js", "b9f56773a3"], ["rhythm43.js", "f4afbf72e4"], ["quick44.js", "890e65968c"], ["agenda45.js", "d20937316b"], ["bench46.js", "9647bd5e3b"], ["home47.js", "c1723a1d7f"], ["path39.js", "24ce8101e6"], ["bar56.js", "7ecf14edfb"], ["tidy.js", "d5dbf1d176"], ["ink.js", "0672946886"], ["note.js", "06dd2a5632"], ["choose66.js", "0453afd54e"], ["tech66.js", "a2e0ac18e4"], ["read66.js", "b53a60d52e"], ["protein66.js", "fe3549b428"], ["allsets66.js", "d851ebc1d0"], ["ref67.js", "212f01bd75"], ["day67.js", "8625165fa3"], ["again68.js", "bcff9cc0b9"], ["talkroom.js", "4f0dadfcb8"], ["data.js", "c5576b8453"], ["yomi.js", "9e29a96591"], ["stats.js", "68c67cdb16"], ["pwa.js", "34b57a9f03"], ["push.js", "b6d1aacebc"], ["manifest.webmanifest", "88a8c88f88"], ["mochi.png", "0bfb259ce3"], ["mochi360.mp4", "0d71cb1c01"], ["mochi-spin.webp", "e19ca5846a"], ["icon-192.png", "e5ef3e619e"], ["icon-180.png", "a543886aef"]];
const CACHE = "mp-92d14f7030", FONT = "mp-font", FONT_CSS = "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&display=swap&text=%E3%83%9E%E3%83%83%E3%82%B9%E3%83%AB%E8%AB%96%E6%96%87%E3%83%87%E3%83%BC%E3%82%BF%E3%83%99%E3%83%86%E3%81%A7%E3%81%95%E3%81%8C%E3%81%99%E3%82%AF%E3%82%A4%E3%82%BA%E3%81%A8%E8%A8%BA%E6%96%AD%E4%BF%9D%E5%AD%98%E3%81%97%E3%81%9F%E7%A0%94%E7%A9%B6%E3%82%82%E3%81%A1%E3%83%81%E3%83%A7%E3%81%AB%E8%81%9E%E3%81%8F%E7%AD%8B%E3%83%88%E3%83%AC%E6%B0%B4%E6%B3%B3%E3%82%B5%E3%83%97%E3%83%AA%E6%A0%84%E9%A4%8A%E5%9B%9E%E5%BE%A9%E3%83%BB%E7%9D%A1%E7%9C%A0%E5%81%A5%E5%BA%B7%E3%81%9D%E3%81%AE%E4%BB%960123456789%2F%E3%82%B3%E8%A8%88%E7%AE%97%E8%A8%98%E9%8C%B2%E3%81%9C%E3%82%93%E3%81%B6%E3%83%A1%E3%83%8B%E3%83%A5%E7%9B%B8%E8%AB%87%E9%A3%9F%E4%BA%8B%E4%BD%93";
const abs = p => new URL(p, self.registration.scope).href;

// Reject a partly propagated release before it can replace the previous offline copy.
async function checked33(response,hash){
 const bytes=await response.arrayBuffer();
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 const short=Array.from(digest.slice(0,5),v=>v.toString(16).padStart(2,'0')).join('');
 if(short!==hash)throw new Error('release mismatch');
 return bytes;
}
// Keep the reader across releases when its four files have not changed.
const READER='mp-reader-cbec3caf0b11', META='mp-releases34', metaKey=abs('cache-info-34');
const reader33=new Set(['ocr-main.js','ocr-worker.js','ocr-core.wasm.js','jpn.traineddata.gz'].map(abs));
const hashes34=new Map(FILES.map(([p,h])=>[abs(p),h]));
const copy34=(bytes,r)=>new Response(bytes,{headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream'}});
async function timed34(q,ms=25000){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),ms);
 try{
  const r=await fetch(q,{signal:ctrl.signal,cache:'reload'});
  if(!r.ok||r.redirected||r.status!==200)throw new Error('download '+r.status);
  return copy34(await r.arrayBuffer(),r);
 }finally{clearTimeout(timer)}
}
async function previous34(){
 try{
  const item=await (await caches.open(META)).match(metaKey);
  if(!item)return;
  const v=await item.json();
  if(v.id===CACHE||!/^mp-[a-z0-9]+$/i.test(v.id))return;
  return {c:await caches.open(v.id),hash:v.hash};
 }catch{}
}
async function readerFile34(url,c){
 const have=await c.match(url);
 if(have)return have;
 const r=await timed34(url,50000);
 if(r.headers.get('Content-Type')?.includes('text/html'))throw Error('reader unavailable');
 try{await c.put(url,r.clone())}catch{}
 return r;
}
async function file34(k,h){
 let fail;
 for(let i=0;i<3;i++){
  try{
   const r=await timed34(k+'?v='+h);
   return copy34(await checked33(r,h),r);
  }catch(e){fail=e;if(i<2)await new Promise(ok=>setTimeout(ok,850*(i+1)))}
 }
 throw fail;
}
async function report34(stage,count,total){
 try{
  const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const t of tabs)if(t.url.startsWith(self.registration.scope))t.postMessage({type:'release34',stage,count,total});
 }catch{}
}
async function install34(){
 const previous=await previous34(), oldKeys=new Map(previous?.hash||[]);
 const c=await caches.open(CACHE),rows=[...hashes34];
 let taken=0,completed=0,failed;
 async function next(){
  while(!failed&&taken<rows.length){
   const [url,h]=rows[taken++];
   try{
    let r=null;
    if(oldKeys.get(url)===h){
     try{const old=await previous.c.match(url);if(old)r=copy34(await checked33(old,h),old)}catch{}
    }
    await c.put(url,r||await file34(url,h));
    if(++completed%8===0||completed===rows.length)await report34('saving',completed,rows.length);
   }catch(e){failed=e}
  }
 }
 await Promise.all(Array.from({length:6},next));
 if(failed){
  await caches.delete(CACHE);
  await report34(failed.name==='QuotaExceededError'?'space':'retry',completed,rows.length);
  throw failed;
 }
}
self.addEventListener("install",e=>e.waitUntil(install34()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  try{
    const meta=await caches.open(META);
    await meta.put(metaKey,new Response(JSON.stringify({id:CACHE,hash:[...hashes34]})));
  }catch{}
  for(const k of await caches.keys())if(/^mp-(?:[a-f0-9]{10}|reader-[a-f0-9]{12})$/.test(k)&&k!==CACHE&&k!==READER)await caches.delete(k);
  await self.clients.claim();
})()));

async function inventory34(action){
 const c=await caches.open(CACHE),rc=await caches.open(READER);
 let missing=0,fixed=0,ocr=0;
 for(const [url,h] of hashes34){
  if(await c.match(url))continue;
  if(action==='repair'){
   try{await c.put(url,await file34(url,h));fixed++;continue}catch{}
  }
  missing++;
 }
 for(const url of reader33){
  if(action==='reader')await readerFile34(url,rc);
  if(await rc.match(url))ocr++;
 }
 return {missing,fixed,ocr,total:hashes34.size,id:CACHE.slice(3)};
}
self.addEventListener('message',e=>{
 if(e.data==='go'){e.waitUntil(self.skipWaiting());return}
 if(e.data?.type!=='offline34'||!e.ports[0]||!['info','repair','reader'].includes(e.data.action))return;
 const port=e.ports[0];
 e.waitUntil(inventory34(e.data.action).then(v=>port.postMessage(v),()=>port.postMessage({error:true})));
});

self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url); if (q.method !== "GET") return;
  if (u.origin === location.origin) {
    if (!u.href.startsWith(self.registration.scope)) return;
    const key = u.origin + u.pathname.replace(/\/index\.html$/, "/");
    e.respondWith((async () => {
      if(reader33.has(key))return readerFile34(key,await caches.open(READER));
      if(!hashes34.has(key))return fetch(q);
      const c=await caches.open(CACHE),hit=await c.match(key);
      if(hit)return hit;
      // A browser may evict a single resource. Never mix a new script into the old page.
      try{
        const verified=await file34(key,hashes34.get(key));
        try{await c.put(key,verified.clone())}catch{}
        return verified;
      }catch{
        if(key===abs('./'))return fetch(q);
        return Response.error();
      }
    })());
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith((async () => {
      const f = await caches.open(FONT), hit = await f.match(q.url, { ignoreVary: true }); if (hit) return hit;
      const r = await fetch(q); if (r.ok || r.type === "opaque") f.put(q.url,r.clone()).catch(()=>{}); return r;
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
