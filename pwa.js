// アプリ版だけの部品：入れ方の案内・電波なしの準備・新しい版のお知らせ（Claudeのページには入れない）
const OLD_URL = "https://claude.ai/artifact/Exx9hUb5cXkQWMVd9iuqSk";
const STAND = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const UA = navigator.userAgent, INAPP = /Instagram|FBAN|FBAV|\bLine\//i.test(UA);
const IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), DROID = /Android/.test(UA);
let instEv = null;

const steps = xs => `<ol>${xs.map(x => `<li>${x}</li>`).join("")}</ol>`;
function howTo() {
  if (STAND) return `<h2>アプリでひらいています</h2><p>このまま使えます。一度ひらいてあれば、電波がなくても動きます（Instagramや元の論文をひらくときは、電波が必要です）。</p>`;
  if (instEv) return `<h2>ボタンを押すだけで入ります</h2><button class="btn main" type="button" data-inst="1">アプリを入れる</button>`;
  if (INAPP) return `<h2>先に${IOS ? "Safari" : "Chrome"}でひらく</h2><p>InstagramやLINEの中の画面からは、アプリを入れられません。</p>${steps([`右上の「…」を押す`, `「${IOS ? "外部ブラウザで開く" : "Chromeで開く」や「外部ブラウザで開く"}」を選ぶ`, "ひらいた画面で、もう一度このページを見る"])}<p>うまくいかないときは、リンクをコピーして${IOS ? "Safari" : "Chrome"}に貼ってください。</p><button class="btn" type="button" data-copy="app">リンクをコピー</button>`;
  if (IOS) return `<h2>iPhone・iPadの入れ方</h2>${steps(["共有ボタン（四角から上向きの矢印）を押す。見えないときは「…」の中にあります", "下に動かして「ホーム画面に追加」を押す", "右上の「追加」を押す"])}<p>ホーム画面に、もちマッチョのアイコンが出ます。</p>`;
  if (DROID) return `<h2>Androidの入れ方</h2>${steps(["Chromeの右上の「︙」を押す", "「ホーム画面に追加」か「アプリをインストール」を押す", "「インストール」を押す"])}<p>ホーム画面かアプリの一覧に、もちマッチョのアイコンが出ます。</p>`;
  return `<h2>パソコンの入れ方</h2><p>ChromeかEdgeでひらいて、アドレスの欄の右はしにある「インストール」のマークを押します。</p><p>スマホに入れるときは、このリンクをスマホでひらいてください。</p><button class="btn" type="button" data-copy="app">リンクをコピー</button>`;
}
function openApp() {
  openPage("アプリとして使う", "ホーム画面から、ふつうのアプリのようにひらけます。無料で、登録もいりません。",
    `<div class="sec"><div class="play">${howTo()}</div></div>
    <div class="sec"><h2>記録を移す</h2><div class="play"><p>前のサイトやブラウザで残した記録は、自動では移りません。${STAND ? "" : IOS ? "アプリを入れたあとに、アプリの中でこの手順をしてください。" : ""}</p>${steps([`前に使っていた画面の「保存」の下のほうで、「引き継ぎコードをコピー」を押す（<a href="${OLD_URL}#saved" target="_blank" rel="noopener">前のサイトをひらく</a>）`, "アプリの「保存」をひらいて、「コードを貼って戻す」に貼る", "「読み込む」を押す"])}<a class="btn" href="#saved">貼る画面をひらく</a><p class="note">前のサイトも、今までどおり使えます。2つの記録は別々に残ります。</p></div></div>`, "app", undefined, ["#home", "研究をさがす"]);
}
const routeBase = routeExtra;
routeExtra = h => { if (h === "app") { openApp(); return true; } return routeBase(h); };
if (!STAND) {
  document.querySelector(".hero p").insertAdjacentHTML("afterend", `<a class="applink" href="#app" data-appbtn>ホーム画面に入れて、アプリにする</a>`);
  $("moreMine").insertAdjacentHTML("afterbegin", `<a href="#app"><b>アプリにする</b><small>ホーム画面からひらけるようにする</small></a>`);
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

const redraw = () => { if (location.hash === "#app") openApp(); };
addEventListener("beforeinstallprompt", e => { e.preventDefault(); instEv = e; redraw(); });
addEventListener("appinstalled", () => { instEv = null; document.querySelectorAll("[data-appbtn]").forEach(x => x.remove()); redraw(); });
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
    watch(swReg.installing); swReg.addEventListener("updatefound", () => { laterNew = false; watch(swReg.installing); }); showNew();
  });
  addEventListener("hashchange", () => setTimeout(showNew, 0));
  document.addEventListener("visibilitychange", () => { if (!document.hidden && swReg && Date.now() - lastLook > 18e5) { lastLook = Date.now(); swReg.update().catch(() => {}); } });
}
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-inst],[data-newver]"); if (!b) return;
  if (b.dataset.newver === "later") { laterNew = true; showNew(); }
  else if (b.dataset.newver) { wantNew = true; b.textContent = "更新中"; if (swReg.waiting) swReg.waiting.postMessage("go"); else location.reload(); }
  else if (instEv) { const ev = instEv; instEv = null; ev.prompt(); try { await ev.userChoice; } catch (x) {} redraw(); }
});
