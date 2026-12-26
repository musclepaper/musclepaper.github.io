// 公式LINE（無料プラン・サーバー不要）の友だち追加・導線強化部品
// 衝突回避：トップレベルは MP_LINE_URL のみ、属性は data-ln-* のみ、localStorage は使わない。
// 公式LINEのURL（https://lin.ee/...）を入れるまでは画面に一切表示されない安全設計。
// 現行設定済みの標準キーワード5語（新着・アプリ・筋トレ・食事・使い方）のみワンタップコピーを提供し、
// 未設定の機能を使えると誤認させない。
const MP_LINE_URL = "https://lin.ee/VI0dX8R";

(() => {
  const SAFE_URL = /^https:\/\/(?:lin\.ee|line\.me)\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]+$/;
  const FIVE_WORDS = ["新着", "アプリ", "筋トレ", "食事", "使い方"];
  const getUrl = () => {
    const raw = "MP_LINE_TEST_URL" in window ? window.MP_LINE_TEST_URL : MP_LINE_URL;
    const u = String(raw || "").trim();
    return SAFE_URL.test(u) ? u : "";
  };

  function copyWord(word, btn) {
    const out = document.getElementById("lnCopyOut");
    const done = () => {
      if (out) out.textContent = `「${word}」をコピーしました。公式LINEのトークに貼って送ってください。`;
      if (btn) {
        const prev = btn.textContent;
        btn.textContent = `${word} ✓`;
        setTimeout(() => { btn.textContent = prev; }, 1400);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(word).then(done).catch(() => {
        if (out) out.textContent = `LINEのトークに「${word}」と入力して送ってください。`;
      });
    } else if (out) {
      out.textContent = `LINEのトークに「${word}」と入力して送ってください。`;
    }
  }

  function mountLineUi() {
    const url = getUrl();
    if (!url) return;

    // 1. 「ぜんぶ」メニュー（#v-more）に公式LINEセクションを追加（下タブは増やさない）
    const moreWrap = document.querySelector("#v-more > .in");
    if (moreWrap && !document.getElementById("lnSec")) {
      const sec = document.createElement("div");
      sec.className = "sec";
      sec.id = "lnSec";
      sec.innerHTML =
        `<h2>公式LINE（無料）</h2>` +
        `<div class="play">` +
        `<p>マッスル論文チャンネルの公式LINEを友だち追加できます（無料）。LINEのトークからアプリの主要ページへすぐ戻れる窓口です。</p>` +
        `<div class="btns"><a class="btn main" href="${esc(url)}" target="_blank" rel="noopener" data-ln-open="1">公式LINEを友だち追加</a></div>` +
        `<p class="note">トークに「新着」「アプリ」「筋トレ」「食事」「使い方」のいずれかをそのまま送ると、関連ページを自動案内する設定です。</p>` +
        `<div class="wraps" style="margin-top:8px">${FIVE_WORDS.map(w => `<button class="chip" type="button" data-ln-copy="${esc(w)}">${esc(w)}をコピー</button>`).join("")}</div>` +
        `<p class="note" id="lnCopyOut" role="status" aria-live="polite"></p>` +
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

    // 3. 相談画面の上部に控えめな公式LINE入口（1ボタンのみ）
    const askJump = document.querySelector("#v-ask .jump");
    if (askJump && !askJump.querySelector("[data-ln-ask]")) {
      const a = document.createElement("a");
      a.className = "btn";
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      a.dataset.lnAsk = "1";
      a.textContent = "公式LINE";
      askJump.appendChild(a);
    }
  }

  // 4. 新着ページ（#week / #n-*）や計算ツール（#calc-*）を開いたときに控えめな文脈導線を添える
  function mountContextBanner() {
    const url = getUrl();
    if (!url) return;
    const h = decodeURIComponent((location.hash || "").slice(1));
    const page = document.getElementById("v-page");
    if (!page || page.hidden) return;
    if (!/^(?:week|n-\d+|calc(?:-|$))/.test(h)) return;
    const target = document.querySelector("#v-page > .in:last-of-type") || page;
    if (!target || target.querySelector("[data-ln-ctx]")) return;
    const box = document.createElement("div");
    box.className = "sec";
    box.dataset.lnCtx = "1";
    const msg = /^(?:week|n-\d+)/.test(h)
      ? "公式LINEで「新着」と送ると、いつでも最新週の一覧を開けます（無料）。"
      : "公式LINEを友だち追加しておくと、トークからアプリや各ページへすぐ戻れます（無料）。";
    box.innerHTML =
      `<div class="lnCtx">` +
      `<p>${esc(msg)}</p>` +
      `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener" data-ln-open="1">公式LINE（無料）</a>` +
      `</div>`;
    target.appendChild(box);
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ln-copy]");
    if (b) copyWord(b.dataset.lnCopy, b);
  });

  window.addEventListener("hashchange", () => setTimeout(mountContextBanner, 60));

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { mountLineUi(); setTimeout(mountContextBanner, 80); });
  } else {
    mountLineUi();
    setTimeout(mountContextBanner, 80);
  }
})();
