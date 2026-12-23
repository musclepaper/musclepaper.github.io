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
