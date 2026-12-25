// トレ画面（今日・マイセット・種目・記録）と食事・体画面（食事・体・大会）の横スワイプ切替
// 衝突回避：トップレベル宣言ゼロ（完全IIFE）、localStorage不使用。既存のタブクリック操作を100%維持する。
(() => {
  const GROUPS = {
    "v-log": { tabs: ["log", "myset", "moves", "past"], boxId: "logBox", navId: "logTabs" },
    "v-body": { tabs: ["food", "body", "prep"], boxId: "bodyBox2", navId: "bodyTabs" },
  };
  const IGNORE_SELECTOR = ".chart, svg, .tscroll, .scroll, table, input, textarea, select, [contenteditable], dialog[open], [data-no-swipe]";
  const MIN_DX = 56;
  const MAX_DT = 750;
  const RATIO = 1.5;

  function hasHorizontalScrollAncestor(el, stopAt) {
    let cur = el;
    while (cur && cur !== stopAt && cur !== document.body) {
      if (cur.matches && cur.matches(IGNORE_SELECTOR)) return true;
      if (cur.scrollWidth > cur.clientWidth + 4) {
        const ox = getComputedStyle(cur).overflowX;
        if (ox === "auto" || ox === "scroll") return true;
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function currentTabOf(sectionId, tabs) {
    const h = decodeURIComponent((location.hash || "").slice(1));
    if (tabs.includes(h)) return h;
    const nav = document.getElementById(GROUPS[sectionId].navId);
    const cur = nav && nav.querySelector('a[aria-current="page"]');
    const ch = cur ? (cur.getAttribute("href") || "").slice(1) : "";
    return tabs.includes(ch) ? ch : tabs[0];
  }

  function animateBox(boxId, dir) {
    const box = document.getElementById(boxId);
    if (!box) return;
    box.classList.remove("mp-slide-next", "mp-slide-prev");
    // リフローを挟んで毎回アニメーションを再生する
    void box.offsetWidth;
    const cls = dir > 0 ? "mp-slide-next" : "mp-slide-prev";
    box.classList.add(cls);
    setTimeout(() => box.classList.remove(cls), 260);
  }

  function bindSection(sectionId) {
    const sec = document.getElementById(sectionId);
    const cfg = GROUPS[sectionId];
    if (!sec || !cfg || sec.dataset.swpBound) return;
    sec.dataset.swpBound = "1";

    // タブ直下に控えめなスワイプ案内を追加
    const nav = document.getElementById(cfg.navId);
    if (nav && nav.parentElement && !nav.parentElement.querySelector(".swpHint")) {
      const hint = document.createElement("p");
      hint.className = "swpHint";
      hint.textContent = "←→ 左右にスワイプしても切り替えられます";
      nav.insertAdjacentElement("afterend", hint);
    }

    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let tracking = false;

    sec.addEventListener("touchstart", e => {
      if (sec.hidden || !e.touches || e.touches.length !== 1) {
        tracking = false;
        return;
      }
      if (document.querySelector("dialog[open]") || hasHorizontalScrollAncestor(e.target, sec)) {
        tracking = false;
        return;
      }
      const t = e.touches[0];
      // 画面のはしからのスワイプは、スマホの「戻る」なので使わない
      if (t.clientX < 24 || t.clientX > innerWidth - 24) { tracking = false; return; }
      startX = t.clientX;
      startY = t.clientY;
      startTime = Date.now();
      tracking = true;
    }, { passive: true });

    sec.addEventListener("touchcancel", () => {
      tracking = false;
    }, { passive: true });

    sec.addEventListener("touchend", e => {
      if (!tracking || sec.hidden || !e.changedTouches || !e.changedTouches.length) return;
      tracking = false;
      const t = e.changedTouches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      const dt = Date.now() - startTime;
      if (dt > MAX_DT || Math.abs(dx) < MIN_DX || Math.abs(dx) <= Math.abs(dy) * RATIO) return;

      // 左へ払う(dx < 0)と次のタブへ、右へ払う(dx > 0)と前のタブへ
      const dir = dx < 0 ? 1 : -1;
      const cur = currentTabOf(sectionId, cfg.tabs);
      const idx = cfg.tabs.indexOf(cur);
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= cfg.tabs.length) return;

      location.hash = cfg.tabs[nextIdx];
      requestAnimationFrame(() => animateBox(cfg.boxId, dir));
    }, { passive: true });
  }

  function initSwipe() {
    bindSection("v-log");
    bindSection("v-body");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSwipe);
  } else {
    initSwipe();
  }
})();
