// アプリ版だけの部品：入れ方の案内・電波なしの準備・新しい版のお知らせ（Claudeのページには入れない）
const OLD_URL = "https://claude.ai/artifact/Exx9hUb5cXkQWMVd9iuqSk";
const STAND = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const UA = navigator.userAgent, INAPP = /Instagram|FBAN|FBAV|\bLine\//i.test(UA);
const IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), DROID = /Android/.test(UA);
let instEv = null;

const steps = xs => `<ol>${xs.map(x => `<li>${x}</li>`).join("")}</ol>`;
const PWA_ICONS = {
  dl: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2.5"/><path d="M12 7v7m0 0-3-3m3 3 3-3"/><path d="M9 18h6"/></svg>`,
  share: `<svg class="pwaIco" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0-12-4 4m4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>`,
  plus: `<svg class="pwaIco" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>`,
  dots: `<svg class="pwaIco" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>`,
  ext: `<svg class="pwaIco" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 14 20 4"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>`,
};
const pwaIosGuide = () => `<ol class="pwaSteps"><li>Safariの下（または上）にある <b>${PWA_ICONS.share} 共有ボタン</b> を押す<small class="note">見えないときは画面を少し下に動かすか、「…」の中を見てください</small></li><li>メニューを下に動かして <b>${PWA_ICONS.plus} ホーム画面に追加</b> を押す</li><li>右上の <b>追加</b> を押すと、ホーム画面にもちマッチョのアイコンが出ます</li></ol>`;
const pwaDroidGuide = () => `<ol class="pwaSteps"><li>Chromeの右上にある <b>${PWA_ICONS.dots} メニュー</b> を押す</li><li><b>アプリをインストール</b>（または <b>ホーム画面に追加</b>）を押す</li><li><b>インストール</b> を押すと、ホーム画面やアプリ一覧にもちマッチョが出ます</li></ol>`;
const pwaInAppGuide = ios => `<ol class="pwaSteps"><li>右上の <b>「…」</b> または <b>${PWA_ICONS.ext} 共有マーク</b> を押す</li><li><b>「${ios ? "Safariで開く" : "Chromeで開く"}」</b>（または <b>「外部ブラウザで開く」</b>）を選ぶ</li><li>ひらいた画面の上にある <b>「アプリを入れる」</b> ボタンから追加する</li></ol>`;
function howTo() {
  if (STAND) return `<h2>アプリでひらいています</h2><p>このまま使えます。一度ひらいてあれば、電波がなくても動きます（Instagramや元の論文をひらくときは、電波が必要です）。</p><p>友だちや別のスマホには、このリンクを送って、下の手順で入れてもらってください。</p><button class="btn main" type="button" data-copy="app">リンクをコピー</button>`;
  if (instEv) return `<h2>ボタンを押すだけで入ります</h2><p>App StoreやGoogle Playを通さずに、すぐホーム画面へ追加できます（無料・容量もほとんど使いません）。</p><button class="btn main pwaGo" type="button" data-inst="1">${PWA_ICONS.dl}<span>今すぐアプリを入れる（無料）</span></button><p class="note">ホーム画面にもちマッチョのアイコンが並び、次からはアプリとしてすぐひらけます。</p>`;
  if (INAPP) return `<h2>先に${IOS ? "Safari" : "Chrome"}でひらく</h2><p>InstagramやLINEの中の画面からは、ホーム画面に追加できません。先に${IOS ? "Safari" : "Chrome"}でひらいてください。</p>${pwaInAppGuide(IOS)}<p>うまくいかないときは、下のボタンでURLをコピーして${IOS ? "Safari" : "Chrome"}に貼ってください。</p><button class="btn main" type="button" data-copy="app">リンクをコピー</button>`;
  if (IOS) return `<h2>iPhone・iPadの入れ方</h2><p>iPhoneはAppleの仕様上、Safariの共有ボタンから3タップでホーム画面に追加します（無料・登録不要）。</p>${pwaIosGuide()}<div class="pwaBarHint" aria-hidden="true"><span>Safariの下のバーにある</span><b>${PWA_ICONS.share}</b><span>を押してね</span></div>`;
  if (DROID) return `<h2>Androidの入れ方</h2><p>Chromeからホーム画面にアプリとして追加できます（無料・登録不要）。</p>${pwaDroidGuide()}`;
  return `<h2>パソコンの入れ方</h2><p>ChromeかEdgeでひらいて、アドレスの欄の右はしにある「インストール」のマークを押します。</p><p>スマホに入れるときは、このリンクをスマホのSafari（iPhone）かChrome（Android）でひらいてください。</p><button class="btn" type="button" data-copy="app">リンクをコピー</button>`;
}
function pwaOtherGuides() {
  return `<details class="term" style="margin-top:8px;width:100%"${STAND ? " open" : ""}><summary>ほかの端末の入れ方を見る（iPhone / Android / インスタ・LINE）</summary><div class="pwaOthers"><div><b>iPhone・iPad（Safari）</b>${pwaIosGuide()}</div><div><b>Android（Chrome）</b>${pwaDroidGuide()}</div><div><b>Instagram・LINEから開いたとき</b>${pwaInAppGuide(IOS)}</div></div></details>`;
}
function pwaSyncBtn() {
  const b = document.querySelector("[data-appbtn]"); if (!b) return;
  const sub = b.querySelector("small"), ttl = b.querySelector("b");
  if (instEv) {
    if (ttl) ttl.textContent = "ワンタップでアプリを入れる";
    if (sub) sub.textContent = "無料・すぐホーム画面に追加";
    b.classList.add("ready");
  } else {
    if (ttl) ttl.textContent = "アプリとして入れる（無料）";
    if (sub) sub.textContent = INAPP ? `${IOS ? "Safari" : "Chrome"}でひらいて追加` : IOS ? "iPhoneのホーム画面に3タップで追加" : DROID ? "Androidのホーム画面に追加" : "スマホ・PCにアプリとして追加";
    b.classList.remove("ready");
  }
}
function openApp() {
  openPage("アプリとして使う", "ホーム画面から、ふつうのアプリのようにひらけます。無料で、登録もいりません。",
    `<div class="sec"><div class="play">${howTo()}${pwaOtherGuides()}</div></div>
    <div class="sec"><h2>記録を移す</h2><div class="play"><p>前のサイトやブラウザで残した記録は、自動では移りません。${STAND ? "" : IOS ? "アプリを入れたあとに、アプリの中でこの手順をしてください。" : ""}</p>${steps([`前に使っていた画面の「保存」の下のほうで、「引き継ぎコードをコピー」を押す（<a href="${OLD_URL}#saved" target="_blank" rel="noopener">前のサイトをひらく</a>）`, "アプリの「保存」をひらいて、「コードを貼って戻す」に貼る", "「読み込む」を押す"])}<a class="btn" href="#saved">貼る画面をひらく</a><p class="note">前のサイトも、今までどおり使えます。2つの記録は別々に残ります。</p></div></div>`, "app", undefined, ["#home", "研究をさがす"]);
}
const routeBase = routeExtra;
routeExtra = h => { if (h === "app") { openApp(); return true; } return routeBase(h); };
if (!STAND) {
  document.querySelector(".hero p").insertAdjacentHTML("afterend", `<a class="applink" href="#app" data-appbtn="1">${PWA_ICONS.dl}<span><b>アプリとして入れる（無料）</b><small>iPhone・Androidのホーム画面に追加</small></span></a>`);
  $("moreMine").insertAdjacentHTML("afterbegin", `<a href="#app" data-appmore="1"><b>アプリを入れる</b><small>無料・ホーム画面に</small></a>`);
  pwaSyncBtn();
} else {
  document.querySelector(".hero p").insertAdjacentHTML("afterend", `<a class="applink" href="#app" data-appshare="1">${PWA_ICONS.dl}<span><b>アプリの入れ方</b><small>友だちに教える・別のスマホに入れる</small></span></a>`);
  $("moreMine").insertAdjacentHTML("afterbegin", `<a href="#app"><b>アプリの入れ方</b><small>友だちに教える</small></a>`);
}
document.querySelector("footer").insertAdjacentHTML("beforeend", `<div><a href="#app">アプリとして使う・記録を移す</a></div>`);

// 成分表示の写真を、端末の中だけで読む（部品は使うときに初めて読み込む。写真はどこにも送らない）
let ocrW = null, ocrSay = null;
const ocrLoad = () => ocrW || (ocrW = (async () => {
  if (!window.Tesseract) await new Promise((ok, ng) => { const s = document.createElement("script"); s.src = "ocr-main.js"; s.onload = ok; s.onerror = ng; document.head.appendChild(s); });
  const at = f => new URL(f, location.origin + location.pathname).href;
  const w = await Tesseract.createWorker("jpn", 1, { workerPath: at("ocr-worker.js"), corePath: at("ocr-core.wasm.js"), langPath: at("").replace(/\/$/, ""), workerBlobURL: false, errorHandler: () => {}, logger: m => { if (ocrSay) ocrSay(m.status === "recognizing text" ? `読み取り中 ${Math.round(m.progress * 100)}%` : "文字を読む部品を準備しています"); } });
  await w.setParameters({ tessedit_pageseg_mode: "6", preserve_interword_spaces: "1" }); return w;
})().catch(e => { ocrW = null; throw e; }));
// 大きさをそろえて白黒にし、影があっても読めるように、まわりの明るさと比べて文字を濃くする
async function ocrShot(file) {
  const im = new Image(), u = URL.createObjectURL(file); im.src = u; try { await im.decode(); } finally { URL.revokeObjectURL(u); }
  const k = Math.min(3, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k), c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), p = d.data, g = new Uint8Array(w * h), sum = new Float64Array((w + 1) * (h + 1)); let all = 0;
  for (let i = 0; i < g.length; i++) { g[i] = p[i * 4] * .299 + p[i * 4 + 1] * .587 + p[i * 4 + 2] * .114; all += g[i]; }
  if (all / g.length < 110) for (let i = 0; i < g.length; i++) g[i] = 255 - g[i]; // 黒い袋に白い文字
  for (let y = 0; y < h; y++) { let r = 0; for (let q = 0; q < w; q++) { r += g[y * w + q]; sum[(y + 1) * (w + 1) + q + 1] = sum[y * (w + 1) + q + 1] + r; } }
  const R = Math.round(Math.max(w, h) / 24);
  for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { const a = Math.max(0, q - R), b = Math.min(w, q + R), t = Math.max(0, y - R), e = Math.min(h, y + R), m = (sum[e * (w + 1) + b] - sum[t * (w + 1) + b] - sum[e * (w + 1) + a] + sum[t * (w + 1) + a]) / ((b - a) * (e - t)), i = y * w + q, v = Math.max(0, Math.min(255, (g[i] / m - .55) * 640)); p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = v; }
  // 表の枠や線は、文字とつながった大きな絵に見えて読めなくなるので、大きなかたまりごと消す
  const seen = new Uint8Array(w * h), st = [];
  for (let s = 0; s < seen.length; s++) {
    if (seen[s] || p[s * 4] > 150) continue; const lump = []; let x0 = w, x1 = 0, y0 = h, y1 = 0; st.push(s); seen[s] = 1;
    while (st.length) { const i = st.pop(), a = i % w, b = (i - a) / w; lump.push(i); if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; for (let q = Math.max(0, b - 1); q <= Math.min(h - 1, b + 1); q++) for (let z = Math.max(0, a - 1); z <= Math.min(w - 1, a + 1); z++) { const j = q * w + z; if (!seen[j] && p[j * 4] <= 150) { seen[j] = 1; st.push(j); } } }
    if (x1 - x0 > w * .2 || y1 - y0 > h * .2 || lump.length < 5) for (const i of lump) for (const o of [0, -1, 1, -w, w]) { const j = (i + o) * 4; if (j >= 0 && j < p.length) p[j] = p[j + 1] = p[j + 2] = 255; }
  }
  x.putImageData(d, 0, 0); return c;
}
const ocrRead = async (file, say) => { ocrSay = say; say("写真を準備しています"); const c = await ocrShot(file), w = await ocrLoad(), hit = t => [/kcal/i, /ん.?[ぱばは]/, /脂\s*質/, /炭\s*水/].filter(r => r.test(t)).length;
  let t = (await w.recognize(c)).data.text;
  if (hit(t) < 4) { await w.setParameters({ tessedit_pageseg_mode: "4" }); const u = (await w.recognize(c)).data.text; await w.setParameters({ tessedit_pageseg_mode: "6" }); if (hit(u) > hit(t)) t = u; }
  ocrSay = null; return t; };
// 電波が悪くて止まったときに、待ち続けない
window.MP_OCR = (file, say) => Promise.race([ocrRead(file, say), new Promise((ok, ng) => setTimeout(() => { ocrSay = null; ocrW = null; ng(new Error("timeout")); }, 12e4))]);

const redraw = () => { pwaSyncBtn(); if (location.hash === "#app") openApp(); };
addEventListener("beforeinstallprompt", e => { e.preventDefault(); instEv = e; redraw(); });
addEventListener("appinstalled", () => { instEv = null; document.querySelectorAll("[data-appbtn],[data-appmore]").forEach(x => x.remove()); redraw(); });
if (STAND) try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {}

// 新しい版：勝手に切り替えず、押したときだけ入れ替える。トレ記録をつけている間は出さない
let swReg = null, wantNew = false, laterNew = false, lastLook = Date.now();
const bar = document.createElement("div"); bar.className = "newver"; bar.hidden = true; bar.setAttribute("role", "status");
bar.innerHTML = `<b>新しい内容が届いています</b><button class="btn" type="button" data-newver="go">更新</button><button class="btn" type="button" data-newver="later">あとで</button>`;
document.body.appendChild(bar);
const showNew = () => { bar.hidden = !(swReg && swReg.waiting && navigator.serviceWorker.controller && !laterNew && view !== "log"); };
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (wantNew) location.reload(); });
  addEventListener("load", async () => {
    try { swReg = await navigator.serviceWorker.register("sw.js"); } catch (e) { return; }
    const watch = w => w && w.addEventListener("statechange", showNew);
    if (!swReg) return;
    watch(swReg.installing); swReg.addEventListener("updatefound", () => { laterNew = false; watch(swReg.installing); }); showNew();
  });
  addEventListener("hashchange", () => setTimeout(showNew, 0));
  document.addEventListener("visibilitychange", () => { if (!document.hidden && swReg && Date.now() - lastLook > 18e5) { lastLook = Date.now(); swReg.update().catch(() => {}); } });
}
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-inst],[data-newver],[data-appbtn],[data-appmore]"); if (!b) return;
  if (b.dataset.newver === "later") { laterNew = true; showNew(); }
  else if (b.dataset.newver) { wantNew = true; b.textContent = "更新中"; if (swReg.waiting) swReg.waiting.postMessage("go"); else location.reload(); }
  else if (b.dataset.inst || ((b.dataset.appbtn || b.dataset.appmore) && instEv)) {
    e.preventDefault();
    if (!instEv) return;
    const ev = instEv; instEv = null; ev.prompt(); try { await ev.userChoice; } catch (x) {} redraw();
  }
});
