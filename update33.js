// 新版の取得と画面の入れ替えを分離。ほかの画面には再読み込みを指示しない。
const update33 = (() => {
  const key = "mp-pwa-auto33", worker = navigator.serviceWorker;
  const $ = s => document.querySelector(s);
  const now = () => Date.now();
  const readAuto = () => { try { return localStorage.getItem(key) !== "0"; } catch { return true; } };
  const watched = new WeakSet(), edited = new WeakSet();
  let reg, bar, checking = false, auto = readAuto(), persistent = true, later = false;
  let lastCheck = 0, checked = 0, error = "", applyError = "", controller = worker?.controller, stale = false;
  let idleAt = now(), deadline = 0, lastTick = 0, pending = null, pressing = false;
  let channel, peerUntil = 0, lastPing = 0, timer = 0;
  const ready = () => !!(stale || (reg?.waiting && worker?.controller));
  const setText = (el, s) => { if (el && el.textContent !== s) el.textContent = s; };
  const installing = () => reg?.installing && reg.installing.state !== "redundant";
  function busy() {
    if (typeof view === "undefined" || view === "log") return "トレ記録画面を閉じてください。";
    if ($("dialog[open], [aria-modal=true]:not([hidden]), #timer:not([hidden]), #s29live:not([hidden])") || document.fullscreenElement || document.pictureInPictureElement)
      return "開いている画面やタイマーを閉じてください。";
    if ((typeof tInt !== "undefined" && tInt) || (typeof HI !== "undefined" && HI.run) ||
        (typeof CWT !== "undefined" && CWT.run) || (typeof hyRun === "function" && hyRun()))
      return "計時を終えてから更新できます。";
    if ((typeof draft === "function" && draft()) || (typeof ntPad !== "undefined" && ntPad.length))
      return "記録中の内容を保存してから更新できます。";
    return "";
  }
  function dirty() {
    if ($("#q")?.value || (typeof state !== "undefined" && state.q)) return true;
    return Array.from(document.querySelectorAll("input,textarea,select,[contenteditable]")).some(el => {
      if (!edited.has(el)) return false;
      if (el.matches("input[type=radio],input[type=checkbox]")) return el.checked !== el.defaultChecked;
      if (el.matches("select")) return Array.from(el.options).some(o => o.selected !== o.defaultSelected);
      if (el.isContentEditable) return true;
      return el.value !== el.defaultValue;
    });
  }
  function safe() {
    return auto && !later && !stale && !pressing && !document.hidden && document.hasFocus() &&
      view === "home" && (!location.hash || location.hash === "#home") && scrollY < 70 &&
      !$("#v-home details[open]") && !document.activeElement?.matches("input,textarea,select,[contenteditable],.newver *") &&
      !getSelection()?.toString() &&
      !Array.from(document.querySelectorAll("video,audio")).some(m => !m.paused && !m.ended) &&
      now() >= peerUntil && now() - idleAt >= 15000 && !busy() && !dirty();
  }
  function interrupt() {
    idleAt = now(); deadline = 0;
    if (pending) pending.cancelled = true;
  }
  function status() {
    if (!worker) return "このブラウザでは更新を確認できません。Safari または Chrome で開いてください。";
    if (pending) return "切り替え中です…";
    if (applyError && !stale) return applyError;
    if (ready()) return (stale ? "新しい版に再読み込みできます。" : "新しい版の準備ができました。") +
      (busy() || (later ? " あとで更新できます。" : ""));
    if (checking) return "更新を確認中…";
    if (error) return error;
    if (!navigator.onLine) return "オフラインです。接続後に確認します。";
    if (installing()) return "アプリを準備しています…";
    if (!checked) return "更新の準備中です…";
    return "新しい版は見つかりませんでした。";
  }
  const buttons = '<button class="btn main" type="button" data-newver="go">更新</button><button class="btn" type="button" data-newver="later">あとで</button>';
  function panel() {
    const stamp = checked ? new Date(checked).toLocaleString("ja-JP", { month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit" }) : "";
    return `<section class="sec play up33" aria-labelledby="up33title"><h2 id="up33title">アプリの更新</h2>
      <p id="up33status" role="status">${status()}</p><small id="up33time">${stamp ? "最終確認 " + stamp : ""}</small>
      <div class="up33row"><button class="btn" type="button" data-up33-check ${!reg || checking || pending ? "disabled" : ""}>更新を確認</button>
      <span id="up33actions" ${ready() ? "" : "hidden"}>${buttons}</span></div>
      <button class="up33switch" type="button" role="switch" aria-checked="${auto}" data-up33-toggle aria-describedby="up33desc"><b>自動切り替え</b><span aria-hidden="true">${auto ? "ON" : "OFF"}</span></button>
      <small id="up33desc">ホームをしばらく操作していないときに、15秒前からお知らせします。「あとで」で見送れます。OFFでも更新の確認は続き、アプリを閉じた後の起動時には切り替わることがあります。</small>
      <small id="up33save" ${persistent ? "hidden" : ""}>設定はこの画面を閉じるまで有効です。</small>
    </section>`;
  }
  function paintPanel() {
    if (!$("#up33title")) return;
    setText($("#up33status"), status());
    if (checked) setText($("#up33time"), "最終確認 " + new Date(checked).toLocaleString("ja-JP",{ month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit" }));
    $("[data-up33-check]").disabled = !reg || checking || !!pending;
    $("#up33actions").hidden = !ready();
    $("#up33actions [data-newver=go]").disabled = !!pending || !!busy();
    $("#up33actions [data-newver=later]").hidden = later;
    $("[data-up33-toggle]").setAttribute("aria-checked", String(auto));
    setText($("[data-up33-toggle] span"), auto ? "ON" : "OFF");
    $("#up33save").hidden = persistent;
  }
  function render() {
    const wait = ready(), t = now();
    if (!wait && !pending) { clearInterval(timer); timer = 0; }
    else if (!timer) timer = setInterval(render, 1000);
    if (pending && t - pending.at > 15000) { pending = null; later = true; applyError = "切り替えを確認できません。もう一度確認してください。"; }
    paintPanel();
    const entry = $(".up33entry");
    if (entry) setText(entry, wait ? "更新あり" : "更新を確認");
    bar.hidden = !wait || later || document.hidden || location.hash === "#app" || !!busy();
    if (!bar.hidden && !stale && channel && t - lastPing >= 3000) { lastPing = t; channel.postMessage("ping"); }
    if (bar.hidden || pending || !safe()) deadline = 0;
    else {
      // スリープ・タイマー抑制で残り時間を飛ばしたら最初からやり直す。
      if (!deadline || t - lastTick > 2500) deadline = t + 15000;
      if (t >= deadline) { deadline = 0; apply(true); return; }
    }
    lastTick = t;
    if (bar.hidden) return;
    bar.querySelector("[data-newver=go]").disabled = !!pending;
    setText(bar.querySelector("b"), pending ? "切り替え中です…" : deadline ?
      `${Math.ceil((deadline - t) / 1000)}秒後に更新します` : "新しい内容が届いています");
  }
  function apply(automatic) {
    if (pending || !ready() || document.hidden || busy() || (automatic && !safe())) return;
    if (!automatic && dirty() && !confirm("入力途中の内容が消える可能性があります。保存済みなら更新してください。")) return;
    if (stale) { location.reload(); return; }
    if (!reg?.waiting) return;
    applyError = "";
    pending = { at: now(), automatic, cancelled: false };
    try { reg.waiting.postMessage("go"); }
    catch { pending = null; later = true; applyError = "切り替えに失敗しました。更新を確認してください。"; }
    render();
  }
  function changed() {
    const wasControlled = !!controller;
    controller = worker.controller;
    if (!wasControlled || !controller) { render(); return; }
    // 最初のインストール・別タブでの更新・切り替え中の操作ではリロードしない。
    const job = pending;
    pending = null;
    const allowed = job && !job.cancelled && !document.hidden && !busy() &&
      now() - job.at <= 15000 && (!job.automatic || safe());
    stale = true;
    if (allowed) location.reload();
    else render();
  }
  async function check(manual = false, gap = 0) {
    if (!reg || checking || pending || document.hidden || (!manual && lastCheck && now() - lastCheck < gap)) return;
    if (manual) { later = false; applyError = ""; }
    if (!navigator.onLine) { error = ""; render(); return; }
    lastCheck = now(); checking = true; error = ""; render();
    try {
      await reg.update();
      checked = now();
      watch(reg.installing);
    } catch { error = "更新を確認できません。通信環境を確認してもう一度お試しください。"; }
    finally { checking = false; render(); }
  }
  function watch(w) {
    if (!w || watched.has(w)) return;
    watched.add(w);
    w.addEventListener("statechange", () => {
      if (w.state === "redundant") error = "アプリの準備に失敗しました。もう一度確認してください。";
      setTimeout(render, 0);
    });
  }
  function bind(r) {
    reg = r;
    watch(reg.installing);
    reg.addEventListener("updatefound", () => { later = false; watch(reg.installing); render(); });
    render(); check();
  }
  function start(el) {
    bar = el;
    $("#moreMine")?.insertAdjacentHTML("afterbegin", '<a href="#app"><b>更新を確認</b><small>自動切り替えの設定</small></a>');
    $("#v-home .hero p")?.insertAdjacentHTML("beforeend", '<a class="up33entry" href="#app">更新を確認</a>');
    document.addEventListener("click", e => {
      if (e.target.closest("[data-up33-check]")) check(true);
      if (!e.target.closest("[data-up33-toggle]")) return;
      auto = !auto;
      try { localStorage.setItem(key, auto ? "1" : "0"); persistent = true; } catch { persistent = false; }
      render();
    });
    if (!worker) return;
    worker.addEventListener("controllerchange", changed);
    try {
      channel = new BroadcastChannel("mp-pwa-presence33");
      channel.onmessage = e => {
        if (e.data !== "ping" && e.data !== "pong") return;
        peerUntil = now() + 10000;
        if (e.data === "ping") channel.postMessage("pong");
      };
      channel.postMessage("ping");
    } catch { channel = null; }
    addEventListener("storage", e => { if (e.key === key || e.key === null) { auto = readAuto(); interrupt(); render(); } });
    for (const kind of ["input","change","keydown","click","wheel","scroll","focusin","pointerdown","pointerup","pointercancel","blur","pagehide","hashchange"]) {
      addEventListener(kind, e => {
        // 更新ボタンを無効にした際の要素の blur は、タブのフォーカス離脱ではない。
        if (kind === "blur" && e.target !== window) return;
        if (kind === "input" || kind === "change") edited.add(e.target);
        if (kind === "pointerdown") pressing = true;
        if (["pointerup","pointercancel","blur"].includes(kind)) pressing = false;
        const counting = deadline;
        interrupt();
        if (counting || kind === "hashchange") setTimeout(render, 0);
      }, { capture: true, passive: true });
    }
    function resume() { interrupt(); render(); if (!document.hidden) check(false, 120000); }
    document.addEventListener("visibilitychange", resume);
    addEventListener("focus", resume);
    addEventListener("pageshow", resume);
    addEventListener("online", () => check());
    addEventListener("offline", render);
    setInterval(() => check(false, 30 * 60000), 5 * 60000);
  }
  function act(what) {
    if (what === "later") { later = true; interrupt(); render(); }
    else if (what === "go") apply(false);
  }
  function failed() { error = "更新の準備ができません。接続を確認し、アプリを開き直してください。"; render(); }
  return { start, bind, panel, render, act, failed };
})();
