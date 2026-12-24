// 公式LINE（無料プラン・サーバー不要）の友だち追加と応答キーワード案内部品
// 衝突回避：トップレベルは MP_LINE_ のみ、クリック属性は data-ln、localStorage は使わない。
// 公式LINEのURL（https://lin.ee/...）を入れるまでは画面に一切表示されない安全設計。
const MP_LINE_URL = "";
const MP_LINE_KEYWORDS = [
  ["新着", "今週ふえた論文を見るリンクが届きます"],
  ["アプリ", "アプリのURLとホーム画面への入れ方が届きます"],
  ["筋トレ", "種目ずかん・マイセットへの入口が届きます"],
  ["食事", "今日の献立とPFC計算への入口が届きます"],
  ["使い方", "はじめての使い方案内が届きます"],
];

(() => {
  const SAFE_URL = /^https:\/\/(?:lin\.ee|line\.me)\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]+$/;
  const getUrl = () => {
    const u = String(window.MP_LINE_TEST_URL || MP_LINE_URL || "").trim();
    return SAFE_URL.test(u) ? u : "";
  };

  function copyWord(word, btn) {
    const out = document.getElementById("lnOut");
    const done = ok => {
      if (out) {
        out.textContent = ok
          ? `「${word}」をコピーしました。公式LINEのトークに貼って送ってください。`
          : `自動コピーできませんでした。LINEのトークに「${word}」と送ってください。`;
      }
      if (ok && btn) {
        const orig = btn.dataset.lnLabel || btn.textContent;
        btn.dataset.lnLabel = orig;
        btn.textContent = "コピー済み";
        setTimeout(() => { if (btn.isConnected) btn.textContent = orig; }, 1600);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(word).then(() => done(true), () => done(false));
    } else {
      done(false);
    }
  }

  function mountLineUi() {
    const url = getUrl();
    if (!url) return;

    // 1. 「ぜんぶ」メニュー（#v-more）に公式LINE案内セクションを追加（下タブは増やさない）
    const moreWrap = document.querySelector("#v-more > .in");
    if (moreWrap && !document.getElementById("lnSec")) {
      const sec = document.createElement("div");
      sec.className = "sec";
      sec.id = "lnSec";
      const kwHtml = MP_LINE_KEYWORDS.map(([w, desc]) =>
        `<button class="chip" type="button" data-ln-kw="${esc(w)}" title="${esc(desc)}">${esc(w)}</button>`
      ).join("");
      sec.innerHTML =
        `<h2>公式LINE（無料）</h2>` +
        `<div class="play">` +
        `<p>新しい論文のお知らせや、アプリの使い方を受け取れます。友だち追加は無料です。</p>` +
        `<div class="btns"><a class="btn main" href="${esc(url)}" target="_blank" rel="noopener" data-ln-open="1">公式LINEを友だち追加</a></div>` +
        `<details class="term"><summary>トークで送れるキーワード（自動案内）</summary>` +
        `<p class="note">下の言葉を押してコピーし、公式LINEのトークに送ると、すぐに案内が返ってきます。</p>` +
        `<div class="wraps">${kwHtml}</div>` +
        `<p id="lnOut" class="note" aria-live="polite"></p>` +
        `</details>` +
        `<p class="note">このアプリから体重・食事・トレ記録をLINEへ送ることはありません。</p>` +
        `</div>`;
      moreWrap.appendChild(sec);
    }

    // 2. ホーム画面フッターに控えめな案内リンクを追加
    const footer = document.querySelector("#v-home footer");
    if (footer && !document.getElementById("lnFoot")) {
      const div = document.createElement("div");
      div.id = "lnFoot";
      div.innerHTML = `お知らせの受け取りは <a href="${esc(url)}" target="_blank" rel="noopener">公式LINE（無料）</a> でもご案内しています。`;
      footer.insertBefore(div, footer.firstChild);
    }
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ln-kw]");
    if (!b) return;
    copyWord(b.dataset.lnKw || "", b);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountLineUi);
  } else {
    mountLineUi();
  }
})();
