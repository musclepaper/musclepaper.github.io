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

  // 画面を離れたら破棄。検索語・書きかけは送信も永続保存もしない。
  const scratch = new WeakMap();
  const roomLabel = () => ROOMS.find(([k]) => k === activeRoom)[1];
  const tpl = {
    muscle: "種目：\n目的：\n今の重さ・回数：\n知りたいこと：",
    swim: "泳法・距離：\n目標：\n普段の練習：\n知りたいこと：",
    food: "目標：\nふだんの食事：\n困っていること：",
    request: "調べてほしいテーマ：\n対象者：\n比べたいこと：",
    free: "今日試したこと：\n気づき：\nみんなに聞きたいこと："
  };
  const field = id => document.getElementById(id);
  function countDraft() {
    const input = field("trText");
    field("trLength").textContent = input.value.length + " / " + input.maxLength;
    field("trExtras").textContent = field("trPaper").value ? "名前と研究（添付あり）" : "名前と研究をつける";
    field("trSend").disabled = !!field("trPostForm").dataset.sending || !input.value.trim() || input.value.length > input.maxLength;
  }

  function changeRoom(f, next) {
    const text = field("trText"), paper = field("trPaper");
    const drafts = scratch.get(f) || new Map();
    if (text.value || paper.value) drafts.set(activeRoom, [text.value, paper.value]);
    else drafts.delete(activeRoom);
    scratch.set(f, drafts);
    activeRoom = next;
    [text.value, paper.value] = drafts.get(next) || ["", ""];
    field("trQuery").value = "";
    field("trFilter").value = "";
    field("trPostMsg").textContent = "";
    field("trEditHint").textContent = drafts.size ? "下書きは部屋ごとに、この画面の間だけ保持します。" : "";
  }

  function addText(fragment, reply) {
    const input = field("trText"), info = field("trEditHint");
    if (!input || field("trPostForm").dataset.sending) return;
    const old = input.value;
    const result = reply ? (old.startsWith(fragment) ? old : fragment + old) : old + (old ? "\n" : "") + fragment;
    if (result.length > input.maxLength) {
      info.textContent = "文字数が足りないため追加できません。入力中の文を短くしてください。";
      return;
    }
    input.value = result;
    countDraft();
    info.textContent = reply ? "名前を入れました。個別通知はなく、投稿は部屋の全員に見えます。" : "この部屋の質問例を追加しました。不要な行は消してください。";
    input.focus();
    const start = reply ? result.length : result.indexOf("：", result.length - fragment.length) + 1;
    input.setSelectionRange(start, start);
    input.scrollIntoView({ block: "center" });
  }

  function drawThread(sess) {
    if (!sess || !field("trList")) return;
    const normalize = value => String(value || "").normalize("NFKC").toLowerCase();
    const words = normalize(field("trQuery").value).trim().split(/\s+/).filter(Boolean);
    const filter = field("trFilter").value;
    const matches = lastMsgs.filter(m => {
      if (filter === "owner" && m.role !== "owner") return false;
      if (filter === "mine" && m.uid !== sess.uid) return false;
      if (filter === "paper" && !m.paperId) return false;
      if (!words.length) return true;
      const p = m.paperId && typeof BY_ID !== "undefined" ? BY_ID.get(m.paperId) : null;
      const content = normalize([m.nick || "会員", m.body, p && p.title].join(" "));
      return words.every(w => content.includes(w));
    });
    field("trHit").textContent = words.length || filter ? "絞り込み中　" + matches.length + " / " + lastMsgs.length + "件" : "投稿を探す　" + lastMsgs.length + "件";
    field("trList").innerHTML = loading && !lastMsgs.length ? '<p class="note">読み込み中…</p>' :
      !lastMsgs.length ? '<p class="empty">まだ投稿がありません。最初の1件をどうぞ。</p>' :
      !matches.length ? '<p class="empty">一致する投稿がありません。</p><button type="button" class="chip" data-tr-reset>絞り込みを解除</button>' :
      matches.map(m => renderMsg(m, sess)).join("");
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
      (!isMine ? `<button class="link" type="button" data-tr-reply="${esc(m.id)}">＠返信</button>` : "") +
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
      `<style>
       #trRoot .trFlex{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}
       #trRoot .trFlex button,#trRoot .trAct button,#trRoot summary{min-height:40px;line-height:1.45}
       #trRoot summary{padding:10px 0;cursor:pointer}
       #trRoot #trSearch{margin-top:10px;border-block:1px solid var(--line)}
       #trRoot #trSearch input,#trRoot #trSearch select{box-sizing:border-box;min-width:0;font-size:16px;padding:10px 8px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink)}
       #trRoot #trSearch input{width:100%}
       #trRoot #trSearch select{flex:1;max-width:100%}
       #trRoot #trEditHint:empty{display:none}
       #trRoot [data-tr-reply]{margin-right:auto;font-weight:700}
       #trRoot #trLength{font-size:13px;font-variant-numeric:tabular-nums}
       #trRoot #trSend{white-space:normal}
      </style><div class="trBox">` +
      `<div class="scroll chips" role="group" aria-label="トークの部屋">${ROOMS.map(([k, l]) => `<button class="chip" type="button" data-tr-room="${k}">${esc(l)}</button>`).join("")}</div>` +
      `<form class="trForm" id="trPostForm" style="margin-top:12px">` +
      `<div class="trFlex"><button type="button" class="link" data-tr-template>＋ 質問のひな形</button><span id="trLength"></span></div>` +
      `<p class="note" role="status" id="trEditHint"></p>` +
      `<textarea id="trText" name="body" maxlength="300" required aria-label="メッセージ（300文字まで）" placeholder="質問や今日のトレ、読みたい研究など（300文字まで）"></textarea>` +
      `<details class="term"><summary id="trExtras">名前と研究をつける</summary><div class="fields two">` +
      `<label for="trNick">表示する名前（本名は書かない）<input id="trNick" name="nick" maxlength="20" autocomplete="off" value="${esc(getNick())}" placeholder="例：もち太郎"></label>` +
      `<label for="trPaper">研究をつける<select id="trPaper" name="paperId">${paperOptionsHtml()}</select></label></div></details>` +
      `<div class="btns" style="margin-top:8px"><button class="btn main" id="trSend" type="submit">送る</button><button class="btn" type="button" data-tr-reload="1">更新</button></div>` +
      `<p id="trPostMsg" class="note" role="status" aria-live="polite"></p></form>` +
      `<details id="trSearch"><summary id="trHit">投稿を探す</summary>
          <input id="trQuery" type="search" autocomplete="off" maxlength="80" aria-label="取得済みの投稿を検索" placeholder="名前・本文・研究タイトル">
          <div class="trFlex" style="margin-top:6px"><select id="trFilter" aria-label="投稿の種類"><option value="">すべて</option><option value="owner">運営</option><option value="paper">研究あり</option><option value="mine">自分の投稿</option></select>
          <button type="button" class="link" data-tr-reset>解除</button></div>
          <p class="note">この部屋で取得済みの投稿だけを端末内で検索します。</p>
        </details>` +
      `<div id="trList" class="trList"></div>` +
      `<p class="note" style="margin-top:16px">連絡先・勧誘・悪口は書かないでください。困った投稿は「通報」を押すと、3人で見えなくなります。体の痛みや病気は、医師に相談してください。書いた文と名前は、会員に見える形でサーバーに残り、「削除」で消せます。</p>` +
      `</div>`;
    box.querySelectorAll("[data-tr-room]").forEach(b => b.setAttribute("aria-pressed", b.dataset.trRoom === activeRoom));
    const f = field("trPostForm");
    f.dataset.room = activeRoom;
    field("trSend").textContent = roomLabel() + "に送る";
    field("trQuery").oninput = field("trFilter").onchange = () => drawThread(getSess());
    field("trText").oninput = field("trPaper").onchange = countDraft;
    countDraft();
    drawThread(sess);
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
      if (f.dataset.sending || f.dataset.room !== activeRoom || field("trPostForm") !== f) return;
      const v = Object.fromEntries(new FormData(f));
      const out = document.getElementById("trPostMsg");
      const nick = String(v.nick || "").trim() || "会員";
      const body = String(v.body || "").trim();
      saveNick(nick);
      if (!body || v.body.length > 300) return;
      f.dataset.sending = "1";
      countDraft();
      if (out) out.textContent = "送信中…";
      try {
        await api("/messages", {
          method: "POST",
          body: { room: activeRoom, nick, body, paperId: v.paperId || "" },
        });
        if (field("trPostForm") !== f) return;
        if (field("trText").value === v.body && field("trPaper").value === v.paperId) {
          field("trText").value = "";
          field("trPaper").value = "";
          field("trEditHint").textContent = "";
          scratch.get(f)?.delete(activeRoom);
        }
        await loadMessages();
        const out2 = document.getElementById("trPostMsg");
        if (out2 && field("trPostForm") === f) out2.textContent = roomLabel() + "に送信しました。";
      } catch (err) {
        if (out) out.textContent = err.message;
      } finally {
        delete f.dataset.sending;
        if (field("trPostForm") === f) countDraft();
      }
    }
  });

  document.addEventListener("click", async e => {
    const b = e.target.closest("button");
    if (!b) return;
    const D = b.dataset;
    if (b.closest("#trRoot") && field("trPostForm")) {
      if ("trReset" in D) {
        field("trQuery").value = field("trFilter").value = "";
        drawThread(getSess());
        return;
      }
      if ("trTemplate" in D) return addText(tpl[activeRoom], false);
      if (D.trReply) {
        const source = lastMsgs.find(m => String(m.id) === D.trReply);
        if (source) addText("@" + (source.nick || "会員") + " ", true);
        return;
      }
    }
    if (D.trRoom) {
      const f = field("trPostForm");
      if (!f || !ROOMS.some(([room]) => room === D.trRoom)) return;
      if (f.dataset.sending) { field("trPostMsg").textContent = "送信が終わってから部屋を切り替えてください。"; return; }
      if (D.trRoom !== activeRoom) changeRoom(f, D.trRoom);
      lastMsgs = [];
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
