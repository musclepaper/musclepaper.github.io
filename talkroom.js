// 会員限定トークルーム（#talkroom）フロントエンド
// 設計方針：
//   - 本番のアプリ（musclepaper.github.io）でだけサーバーにつなぐ。前からのURLやテストでは通信せず、アプリ版を案内する
//   - サーバー接続時は、ブラウザの localStorage 改ざんだけでは喋れないよう
//     サーバー署名付きトークン（Bearer）を必須検証する
//   - 衝突回避：トップレベル公開関数は openTalkRoom のみ。その他は完全IIFEに閉じる。

const openTalkRoom = (() => {
  const DEFAULT_URL = location.hostname === "musclepaper.github.io" ? "https://muscle-paper-talk.musclepaper.workers.dev" : "";
  const ROOMS = [
    ["muscle", "筋トレ"],
    ["swim", "水泳"],
    ["food", "食事・減量"],
    ["request", "論文リクエスト"],
    ["free", "雑談"],
  ];
  const SESS_KEY = "mp-talk-sess-v1";
  const NICK_KEY = "mp-talk-nick-v1";
  const DEV_KEY = "mp-talk-dev-v1";

  let activeRoom = "muscle";
  let lastMsgs = [];
  let loading = false;

  const getApiUrl = () => {
    const raw = "MP_TALK_TEST_URL" in window ? window.MP_TALK_TEST_URL : DEFAULT_URL;
    const u = String(raw || "").trim().replace(/\/+$/, "");
    if (!u) return "";
    if (/^https:\/\/[A-Za-z0-9.-]+(?:\/[A-Za-z0-9._~/-]*)?$/.test(u)) return u;
    if (/^http:\/\/(?:127\.0\.0\.1|localhost):\d+(?:\/[A-Za-z0-9._~/-]*)?$/.test(u)) return u;
    return "";
  };

  function getDeviceId() {
    let id = "";
    try { id = localStorage.getItem(DEV_KEY) || ""; } catch {}
    if (!/^[0-9a-f]{32}$/.test(id)) {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      id = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
      try { localStorage.setItem(DEV_KEY, id); } catch {}
    }
    return id;
  }

  function getSess() {
    try {
      const s = JSON.parse(localStorage.getItem(SESS_KEY) || "null");
      if (s && typeof s.token === "string" && typeof s.exp === "number" && s.exp > Date.now() + 5000) return s;
    } catch {}
    return null;
  }

  function saveSess(s) {
    try {
      if (s) localStorage.setItem(SESS_KEY, JSON.stringify(s));
      else localStorage.removeItem(SESS_KEY);
    } catch {}
  }

  function getNick() {
    try { return (localStorage.getItem(NICK_KEY) || "").slice(0, 20); } catch { return ""; }
  }

  function saveNick(v) {
    try { localStorage.setItem(NICK_KEY, String(v || "").trim().slice(0, 20)); } catch {}
  }

  async function api(path, opts = {}) {
    const base = getApiUrl();
    if (!base) throw new Error("まだ使えません。");
    const sess = getSess();
    const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
    if (opts.auth !== false && sess && sess.token) {
      headers.Authorization = `Bearer ${sess.token}`;
    }
    const res = await fetch(`${base}${path}`, {
      method: opts.method || "GET",
      headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      signal: AbortSignal.timeout(10000),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && opts.auth !== false) {
      saveSess(null);
    }
    if (!res.ok) {
      throw new Error(data.error || `通信エラー（${res.status}）`);
    }
    return data;
  }

  // 50人限定コードは、ログインのときに数えた端末の番号も送り、サーバーが50人の名簿と照らす
  function giftPart(code) {
    if (!/^\s*XMAS/i.test(String(code || "").normalize("NFKC"))) return {};
    let id = "";
    try { id = localStorage.getItem("mp-gift-id") || ""; } catch {}
    return /^[0-9a-f]{32}$/.test(id) ? { giftId: id } : {};
  }

  async function authenticateWithCode(code) {
    const base = getApiUrl();
    if (!base) return null;
    const data = await api("/auth", {
      method: "POST",
      auth: false,
      body: { code: String(code || "").trim(), deviceId: getDeviceId(), ...giftPart(code) },
    });
    const sess = { token: data.token, uid: data.uid, role: data.role, exp: data.exp };
    saveSess(sess);
    return sess;
  }

  // brain.js からのログイン／ログアウト自動連携フック
  window.mpTalkOnLogin = async info => {
    if (!getApiUrl() || !info || !info.code) return;
    try { await authenticateWithCode(info.code); } catch {}
  };
  window.mpTalkOnLogout = () => saveSess(null);

  function fmtTime(ts) {
    const d = new Date(ts);
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function paperOptionsHtml() {
    const ids = typeof FAV !== "undefined" ? [...FAV].slice(-12).reverse() : [];
    const items = ids.map(id => typeof BY_ID !== "undefined" && BY_ID.get(id)).filter(Boolean);
    if (!items.length && typeof NEWEST !== "undefined") {
      items.push(...NEWEST.slice(0, 8));
    }
    return `<option value="">つけない</option>` + items.map(p =>
      `<option value="${esc(p.id)}">${esc(p.title.slice(0, 34))}</option>`
    ).join("");
  }

  function renderMsg(m, sess) {
    const isMine = sess && m.uid === sess.uid;
    const isOwner = sess && sess.role === "owner";
    const p = m.paperId && typeof BY_ID !== "undefined" ? BY_ID.get(m.paperId) : null;
    return (
      `<article class="trMsg${m.role === "owner" ? " owner" : ""}" data-tr-id="${esc(m.id)}">` +
      `<div class="trHead"><b>${esc(m.nick || "会員")}</b>${m.role === "owner" ? `<span class="trBadge">運営</span>` : ""}<span>${esc(fmtTime(m.at))}</span></div>` +
      `<p class="trBody">${esc(m.body)}</p>` +
      (p ? `<div class="trPaper"><span>研究：${esc(p.title)}</span><button class="link" type="button" data-open="${esc(p.id)}">開く</button></div>` : "") +
      `<div class="trAct">` +
      (isMine || isOwner ? `<button class="link" type="button" data-tr-del="${esc(m.id)}">${isOwner && !isMine ? "運営削除" : "削除"}</button>` : "") +
      (!isMine ? `<button class="link" type="button" data-tr-rep="${esc(m.id)}">通報</button>` : "") +
      (isOwner && !isMine && m.role !== "owner" ? `<button class="link" type="button" data-tr-mute="${esc(m.uid)}">発言停止</button>` : "") +
      `</div>` +
      `</article>`
    );
  }

  function renderBody() {
    const box = document.getElementById("trRoot");
    if (!box) return;
    const base = getApiUrl();
    if (!base) {
      box.innerHTML =
        `<div class="sec"><div class="play">` +
        `<span class="mpTag">会員限定トーク</span>` +
        `<h2>トークはアプリ版で使えます</h2>` +
        `<p>下のボタンからアプリ版をひらくと、5つの部屋で質問や記録の話、読みたい研究のリクエストができます。</p>` +
        `<div class="wraps">${ROOMS.map(([, l]) => `<span class="chip">${esc(l)}</span>`).join("")}</div>` +
        `<div class="btns" style="margin-top:12px"><a class="btn main" href="https://musclepaper.github.io/#talkroom">アプリ版でひらく</a></div>` +
        `</div></div>`;
      return;
    }

    const sess = getSess();
    if (!sess) {
      box.innerHTML =
        `<div class="sec"><form class="play" id="trAuthForm">` +
        `<h2>はじめの確認</h2>` +
        `<p>会員だけで話せるように、合言葉かコードをもう一度だけ入れてください。次からはそのまま入れます（毎月の合言葉の人は、月が変わったら入れ直します）。</p>` +
        `<div class="fields"><label for="trCode">今月の合言葉・会員コード<input id="trCode" name="code" type="text" maxlength="64" autocomplete="off" required placeholder="合言葉またはコードを入れる"></label></div>` +
        `<button class="btn main" type="submit">トークに入る</button>` +
        `<p id="trAuthMsg" class="note" role="status" aria-live="polite"></p>` +
        `</form></div>`;
      return;
    }

    // 書きかけの文が消えないように、入力の枠は1回だけ作り、一覧だけを描き直す
    if (!document.getElementById("trPostForm")) box.innerHTML =
      `<div class="trBox">` +
      `<div class="scroll chips" role="group" aria-label="トークの部屋">${ROOMS.map(([k, l]) => `<button class="chip" type="button" data-tr-room="${k}">${esc(l)}</button>`).join("")}</div>` +
      `<form class="trForm" id="trPostForm" style="margin-top:12px">` +
      `<textarea id="trText" name="body" maxlength="300" required aria-label="メッセージ（300文字まで）" placeholder="質問や今日のトレ、読みたい研究など（300文字まで）"></textarea>` +
      `<details class="term"><summary>名前と研究をつける</summary><div class="fields two">` +
      `<label for="trNick">表示する名前（本名は書かない）<input id="trNick" name="nick" maxlength="20" autocomplete="off" value="${esc(getNick())}" placeholder="例：もち太郎"></label>` +
      `<label for="trPaper">研究をつける<select id="trPaper" name="paperId">${paperOptionsHtml()}</select></label></div></details>` +
      `<div class="btns" style="margin-top:8px"><button class="btn main" type="submit">送る</button><button class="btn" type="button" data-tr-reload="1">更新</button></div>` +
      `<p id="trPostMsg" class="note" role="status" aria-live="polite"></p></form>` +
      `<div id="trList" class="trList"></div>` +
      `<p class="note" style="margin-top:16px">連絡先・勧誘・悪口は書かないでください。困った投稿は「通報」を押すと、3人で見えなくなります。体の痛みや病気は、医師に相談してください。書いた文と名前は、会員に見える形でサーバーに残り、「削除」で消せます。</p>` +
      `</div>`;
    box.querySelectorAll("[data-tr-room]").forEach(b => b.setAttribute("aria-pressed", b.dataset.trRoom === activeRoom));
    document.getElementById("trList").innerHTML = loading && !lastMsgs.length ? `<p class="note">読み込み中…</p>` : lastMsgs.length ? lastMsgs.map(m => renderMsg(m, sess)).join("") : `<p class="empty">まだ投稿がありません。最初の1件をどうぞ。</p>`;
  }

  async function loadMessages(quiet) {
    if (!getApiUrl() || !getSess()) return;
    const room = activeRoom;
    if (!quiet) { loading = true; renderBody(); }
    let err = "";
    try {
      const data = await api(`/messages?room=${encodeURIComponent(room)}`);
      if (room !== activeRoom) return; // 待っている間に部屋を変えた
      lastMsgs = Array.isArray(data.messages) ? data.messages : [];
    } catch (e) { if (room !== activeRoom) return; err = /fetch|abort|timed|network|load failed/i.test(e.message) ? "通信できませんでした。電波のよい所で「更新」を押してください。" : e.message; }
    loading = false;
    if (quiet && err && getSess()) return;
    if (quiet && document.querySelector("#trList [data-sure]")) return; // 「本当に削除」を押すところ
    renderBody();
    if (!quiet && !err) { const old = document.getElementById("trPostMsg"); if (old) old.textContent = ""; }
    const msg = document.getElementById("trPostMsg") || document.getElementById("trAuthMsg");
    if (msg && err) msg.textContent = err;
  }
  // ひらいている間だけ、30秒ごとに新しい投稿を見る
  setInterval(() => { if (!document.hidden && location.hash === "#talkroom" && document.getElementById("trPostForm")) loadMessages(true); }, 30000);

  document.addEventListener("submit", async e => {
    if (e.target.id === "trAuthForm") {
      e.preventDefault();
      const inp = document.getElementById("trCode");
      const out = document.getElementById("trAuthMsg");
      const code = (inp ? inp.value : "").trim();
      if (!code) return;
      if (out) out.textContent = "確かめています…";
      try {
        await authenticateWithCode(code);
        if (inp) inp.value = "";
        await loadMessages();
      } catch (err) {
        if (out) out.textContent = err.message;
      }
      return;
    }
    if (e.target.id === "trPostForm") {
      e.preventDefault();
      const f = e.target;
      const v = Object.fromEntries(new FormData(f));
      const out = document.getElementById("trPostMsg");
      const nick = String(v.nick || "").trim() || "会員";
      const body = String(v.body || "").trim();
      saveNick(nick);
      if (!body) return;
      if (out) out.textContent = "送信中…";
      try {
        await api("/messages", {
          method: "POST",
          body: { room: activeRoom, nick, body, paperId: v.paperId || "" },
        });
        f.querySelector("#trText").value = "";
        f.querySelector("#trPaper").value = "";
        await loadMessages();
        const out2 = document.getElementById("trPostMsg");
        if (out2) out2.textContent = "送信しました。";
      } catch (err) {
        if (out) out.textContent = err.message;
      }
    }
  });

  document.addEventListener("click", async e => {
    const b = e.target.closest("button");
    if (!b) return;
    const D = b.dataset;
    if (D.trRoom) {
      activeRoom = D.trRoom; lastMsgs = [];
      await loadMessages();
    } else if (D.trReload) {
      await loadMessages();
    } else if (D.trDel) {
      if (!D.sure) { D.sure = "1"; b.textContent = "本当に削除"; return; }
      try {
        await api(`/messages/${encodeURIComponent(D.trDel)}`, { method: "DELETE" });
        await loadMessages();
      } catch (err) {
        const out = document.getElementById("trPostMsg");
        if (out) out.textContent = err.message;
      }
    } else if (D.trRep) {
      if (!D.sure) { D.sure = "1"; b.textContent = "本当に通報"; return; }
      try {
        const r = await api(`/messages/${encodeURIComponent(D.trRep)}/report`, { method: "POST", body: {} });
        const out = document.getElementById("trPostMsg");
        if (out) out.textContent = r.hidden ? "通報を受け付け、見えなくしました。" : "通報を受け付けました。";
        if (r.hidden) await loadMessages();
      } catch (err) {
        const out = document.getElementById("trPostMsg");
        if (out) out.textContent = err.message;
      }
    } else if (D.trMute) {
      if (!D.sure) { D.sure = "1"; b.textContent = "本当に停止"; return; }
      try {
        await api("/admin/mute", { method: "POST", body: { uid: D.trMute } });
        const out = document.getElementById("trPostMsg");
        if (out) out.textContent = "この会員の発言を停止しました。";
      } catch (err) {
        const out = document.getElementById("trPostMsg");
        if (out) out.textContent = err.message;
      }
    }
  });

  return function openTalkRoomFn() {
    if (!mpUnlocked()) {
      openPage("会員限定トーク", "サブスク会員どうしで話せる場所です。", `<div class="sec">${mpOffer("talkroom")}</div>`, "talkroom", null, ["#more", "ぜんぶへ"]);
      return;
    }
    openPage("会員限定トーク", "サブスク会員どうしで話せる場所です。", `<div id="trRoot"></div>`, "talkroom", null, ["#more", "ぜんぶへ"]);
    renderBody();
    if (getApiUrl() && getSess()) loadMessages();
  };
})();
