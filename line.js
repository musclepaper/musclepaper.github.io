// 公式LINE（無料プラン・サーバー不要）の友だち追加リンク部品
// 衝突回避：トップレベルは MP_LINE_URL のみ、属性は data-ln-open のみ、localStorage は使わない。
// 公式LINEのURL（https://lin.ee/...）を入れるまでは画面に一切表示されない安全設計。
// LINE標準のキーワード応答5語（新着・アプリ・筋トレ・食事・使い方）を案内し、未対応範囲も明記する。
const MP_LINE_URL = "https://lin.ee/VI0dX8R";

(() => {
  const SAFE_URL = /^https:\/\/(?:lin\.ee|line\.me)\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]+$/;
  const getUrl = () => {
    const raw = "MP_LINE_TEST_URL" in window ? window.MP_LINE_TEST_URL : MP_LINE_URL;
    const u = String(raw || "").trim();
    return SAFE_URL.test(u) ? u : "";
  };

  function mountLineUi() {
    const url = getUrl();
    if (!url) return;

    // 1. 「ぜんぶ」メニュー（#v-more）に公式LINEの友だち追加セクションを追加（下タブは増やさない）
    const moreWrap = document.querySelector("#v-more > .in");
    if (moreWrap && !document.getElementById("lnSec")) {
      const sec = document.createElement("div");
      sec.className = "sec";
      sec.id = "lnSec";
      sec.innerHTML =
        `<h2>公式LINE（無料）</h2>` +
        `<div class="play">` +
        `<p>マッスル論文チャンネルの公式LINEを友だち追加できます（無料）。</p>` +
        `<div class="btns"><a class="btn main" href="${esc(url)}" target="_blank" rel="noopener" data-ln-open="1">公式LINEを友だち追加</a></div>` +
        `<p class="note">トークに「新着」「アプリ」「筋トレ」「食事」「使い方」のいずれかをそのまま送ると、関連ページを自動案内する設定です。</p>` +
        `<p class="note">個別のお問い合わせ対応や、アプリと連動した食事・トレ時刻の自動通知には対応していません。</p>` +
        `<p class="note">このアプリから体重・食事・トレ記録をLINEへ送ることはありません。</p>` +
        `</div>`;
      moreWrap.appendChild(sec);
    }

    // 2. ホーム画面フッターに控えめな友だち追加リンクを追加
    const footer = document.querySelector("#v-home footer");
    if (footer && !document.getElementById("lnFoot")) {
      const div = document.createElement("div");
      div.id = "lnFoot";
      div.innerHTML = `公式LINEの友だち追加は <a href="${esc(url)}" target="_blank" rel="noopener">こちら（無料）</a>。`;
      footer.insertBefore(div, footer.firstChild);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountLineUi);
  } else {
    mountLineUi();
  }
})();
