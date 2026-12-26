// 画面の整理（ぜんぶ・記録のタブ）、見た目と近道（#look）、アップのセット、記録の表（CSV）、筋肉の絵を押したとき
// 保存名：muscle-paper-pins（ホームの近道）・muscle-paper-theme（画面の色）・mp-swipehint（スワイプの案内を出した回数）

const tyIco = d => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TYI = {
  train: MODEICO.gym, swim: MODEICO.swim, hyrox: MODEICO.hyrox,
  eat: '<path d="M3 11h18a9 9 0 0 1-5 8H8a9 9 0 0 1-5-8zM8 7c0-1.500 1.500-1.500 1.500-3M13 7c0-1.500 1.500-1.500 1.500-3"/>',
  read: '<path d="M12 6C9.500 4.500 6.500 4 3 4.500v14c3.500-.5 6.500 0 9 1.500 2.500-1.500 5.500-2 9-1.500v-14C17.500 4 14.500 4.500 12 6zM12 6v14"/>',
  app: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2.500"/><path d="M8.500 7.500h7M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 16h.01M12 16h.01M15.500 16h.01"/>',
  rec: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>', map: '<path d="M12 21s-7-6-7-11.500a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', team: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.200 2.700 3.500 5.500"/>',
};
// ===== ぜんぶ：8つの分類（#more）と、その中身（#more-gym など）。中身は index.html の data-tyg。1つの機能は1か所だけに置く =====
const TYC = {
  gym: ["筋トレ", "train", "メニュー・計画・種目のやり方"], swim: ["水泳", "swim", "練習・タイム・コツ・コーチ"], hyrox: ["HYROX", "hyrox", "種目・練習・タイムの計画"], eat: ["食事・体", "eat", "カロリー・体重・サイズ"],
  rec: ["記録", "rec", "まとめ・カレンダー・引き継ぎ"], tool: ["計算・道具", "calc", "1RM・タイマー・近くのジム"], read: ["研究を読む", "read", "テーマ・新着・保存・豆知識"], app: ["設定", "app", "見た目・アプリ・公式LINE"],
};
const TYG = { ...Object.fromEntries(Object.values(TYC).map(([l, i]) => [l, i])), "もちマッチョ": "team" };
// 機能のページから「もどる」とき、その機能がある分類へ
const tyCatOf = h => { const a = document.querySelector(`#v-more [data-tyg] a[href="#${CSS.escape(h)}"]`), s = a && a.closest("[data-tyg]"); return s ? s.dataset.tyg : /^n-/.test(h) ? "read" : TERM_OF.has(h) ? "read" : ""; };
const tyBack = (back, share) => { const k = back[0] === "#more" && tyCatOf(share); return k ? ["#more-" + k, `「${TYC[k][0]}」へ`] : back; };
let tyCat = "";
function tyGo(k) {
  const c = Object.hasOwn(TYC, k) ? TYC[k] : null; if ((c ? k : "") !== tyCat) scrolls.more = 0; tyCat = c ? k : "";
  document.querySelectorAll("#v-more [data-tyg]").forEach(s => { s.hidden = s.dataset.tyg !== tyCat; });
  [$("tyFindBox"), $("tryEntry"), $("mpMemberGate"), $("tyCats"), document.querySelector(".talkGo")].forEach(x => { x.hidden = !!c; });
  $("tyUp").hidden = $("tyP").hidden = !c; $("tyH").textContent = c ? c[0] : "ぜんぶのメニュー"; $("tyH").className = c ? "name" : ""; $("tyP").textContent = c ? c[2] : "";
}
$("tyCats").innerHTML = Object.entries(TYC).map(([k, [l, i, d]]) => `<a href="#more-${k}">${tyIco(TYI[i])}<b>${l}</b><small>${d}</small></a>`).join("");
// LINEの案内（line.js）は、設定の中へ
const tyLine = () => { const s = $("lnSec"); if (s && !s.dataset.tyg) { s.dataset.tyg = "app"; s.hidden = tyCat !== "app"; $("moreMine").closest(".sec").after(s); } };
tyLine(); document.addEventListener("DOMContentLoaded", tyLine);

// ===== 記録：4つに分ける（中身は log.js の summary） =====
const tyPast = now => `<div class="typast" role="group" aria-label="記録の中">${[["sum", "まとめ"], ["cal", "カレンダー"], ["grow", "伸び"], ["keep", "体・控え"]].map(([k, l]) => `<button type="button" data-ty="past:${k}" aria-pressed="${now === k}">${l}</button>`).join("")}</div>`;

// ===== 見た目と近道（#look） =====
const TYPK = "muscle-paper-pins", TYCK = "muscle-paper-theme", TYMAX = 4;
const tyPins = () => { const a = load(TYPK, []); return [...new Set(Array.isArray(a) ? a : [])].filter(h => FEAT_H.has(h)).slice(0, TYMAX); };
const tyTheme = () => { const k = load(TYCK, "auto"); return k === "light" || k === "dark" ? k : "auto"; };
function tyPaint() { const k = tyTheme(), r = document.documentElement; if (k === "auto") delete r.dataset.theme; else r.dataset.theme = k; }
function tyHome() {
  const q = $("homeQuick"), ps = tyPins(), old = $("myQuick"); if (old) old.remove(); q.hidden = ps.length > 0; if (!ps.length) return;
  q.insertAdjacentHTML("afterend", `<nav class="qk" id="myQuick" aria-label="自分で選んだ近道">${ps.map(h => { const f = FEAT_H.get(h); return `<a href="#${h}">${tyIco(TYI[TYG[f[4]]] || TYI.app)}<span>${f[0].replace(/（.*?）/g, "").split("・")[0]}</span></a>`; }).join("")}</nav>`);
}
function openLook() { openPage("見た目と近道", "画面の色、文字の大きさ、ホームの近道を選べます。", `<div id="tyLook"></div>`, "look", null, ["#more", "ぜんぶのメニューへ"]); tyDraw(); }
function tyDraw(msg = "") {
  const b = $("tyLook"); if (!b) return; const ps = tyPins(), big = document.documentElement.classList.contains("big"), th = tyTheme(), open = [...b.querySelectorAll("details[open]")].map(d => d.dataset.g), y = scrollY;
  const pick = (k, xs, now) => `<div class="tyopt">${xs.map(([v, l]) => `<button type="button" data-ty="${k}:${v}" aria-pressed="${v === now}">${l}</button>`).join("")}</div>`, seen = new Set(), by = new Map();
  FEATS.forEach(f => { if (seen.has(f[1])) return; seen.add(f[1]); by.set(f[4], [...(by.get(f[4]) || []), f]); });
  b.innerHTML = `<div class="sec"><h2>画面の色</h2>${pick("theme", [["auto", "スマホに合わせる"], ["light", "明るい"], ["dark", "暗い"]], th)}</div>
  <div class="sec"><h2>文字の大きさ</h2>${pick("big", [["0", "ふつう"], ["1", "大きい"]], big ? "1" : "0")}</div>
  <div class="sec"><h2>ホームの近道</h2><p class="note">よく使うものを${TYMAX}つまで選べます。選ばないときは、おすすめの4つが出ます。</p>${ps.length ? `<div class="btns">${ps.map(h => `<button class="chip" type="button" data-ty="pin:${h}" aria-pressed="true">${FEAT_H.get(h)[0]}　×</button>`).join("")}</div><button class="link" type="button" data-ty="unpin:1">おすすめに戻す</button>` : ""}<p id="tyMsg" role="status">${msg}</p>
  ${[...by].map(([g, fs]) => `<details class="term" data-g="${g}"${open.includes(g) ? " open" : ""}><summary>${g}</summary><div class="btns typin">${fs.map(f => `<button class="chip" type="button" data-ty="pin:${f[1]}" aria-pressed="${ps.includes(f[1])}">${f[0]}</button>`).join("")}</div></details>`).join("")}</div>`; scrollTo(0, y);
}

// ===== アップのセット：バーベルの種目だけ。割合はプレート計算（calc.js）と同じ =====
const TYW = [[.5, 8], [.7, 5], [.85, 3]], TYBAR = /ベンチプレス|スクワット|デッドリフト|バーベル|オーバーヘッドプレス|ミリタリープレス/, TYNO = /ダンベル|スミス|マシン|ブルガリアン|ゴブレット|自重|ジャンプ|ピストル/;
let tyDid = "";
function tyWarmBtn(e, i) {
  if (tyDid === e.n && e.s.some(s => kindOf(s[3]) === "u")) return `<p class="note tywn">アップを入れました。割合と回数は一例で、論文で決まった数字ではありません。重く感じたら、セットを増やしてください。</p>`;
  return !TYBAR.test(e.n) || TYNO.test(e.n) || e.s.some(s => s[2] || kindOf(s[3]) === "u") ? "" : `<button class="link" type="button" data-ty="warm:${i}">アップを自動で入れる</button>`;
}
function tyWarm(i, b) {
  const d = draft(), e = d && d.x[i]; if (!e) return; const kg = nf(preset(e, 0, gxOld(d, logs()))[0]);
  if (kg < 40) { b.textContent = "先に、本番の重さ（40kg以上）を入れてください"; return; }
  const seen = new Set(), up = TYW.map(([p, r]) => [Math.max(20, Math.round(kg * p / 2.5) * 2.5), r]).filter(([w]) => w < kg && !seen.has(w) && seen.add(w));
  if (!String(e.s[0][0]).trim()) e.s[0][0] = String(kg); e.s.unshift(...up.map(([w, r]) => [String(w), String(r), 0, "u"])); saveDraft(d); tyDid = e.n; at = [i, 0]; redoLog();
}

// ===== 記録を表で書き出す（Excelやスプレッドシートでひらける） =====
// = + - @ で始まる文字は、表計算で式にならないように ' をつける
const tyCell = v => { let s = String(v === undefined || v === null || v === 0 ? "" : v).replace(/\r?\n/g, " "); if (typeof v === "string" && /^\s*[=+\-@\t]/.test(s)) s = "'" + s; return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
function tyCsv(xs) {
  const rows = [["日付", "メニュー", "種目", "セット", "種類", "重さkg", "回数・時間", "単位", "距離m", "時間（分）", "メモ"]];
  xs.forEach(l => {
    const d = isoOf(l.d); if (l.k === "s") { rows.push([d, l.n, "", "", "水泳", "", "", "", l.dist, l.t, l.m]); (l.tm || []).forEach(t => rows.push([d, l.n, `${t[1]}m ${SWST[t[0]]}`, "", "タイム", "", swT(t[3]), "", "", "", ""])); return; }
    l.x.forEach(([n, s]) => s.forEach(([w, r, x], i) => {
      const k = kindOf(x), u = unitOf(n); rows.push([d, l.n, n, i + 1, k === "u" ? "アップ" : "本番", w, r, u, "", i ? "" : l.t, i ? "" : l.m]);
      if (k === "d") x[1].forEach(q => rows.push([d, l.n, n, i + 1, "ドロップ", q[0], q[1], u, "", "", ""])); if (k === "f") rows.push([d, l.n, n, i + 1, "補助つき", w, x[1], u, "", "", ""]);
    }));
  });
  return "\ufeff" + rows.map(r => r.map(tyCell).join(",")).join("\r\n");
}
function tySave() { const u = URL.createObjectURL(new Blob([tyCsv(logs())], { type: "text/csv;charset=utf-8" })), a = document.createElement("a"); a.href = u; a.download = `muscle-log-${isoOf(today())}.csv`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); }

// ===== 50案の練習ライブラリ（club.js）は、おすすめのじゃまにならないようにたたむ =====
const tyLib = k => `<details class="term tylib"${document.querySelector(".tylib[open]") ? " open" : ""}><summary>ほかの案から選ぶ<small>50案</small></summary>${seriesCard(k)}</details>`;

// ===== トレ中：経過時間と、いつでも押せる休憩タイマー =====
const tyClock = d => { const m = Math.floor((Date.now() - d.at) / 6e4); return gxPast(d) || !(m >= 1 && m <= 300) ? "" : `<time id="tyClk">${m}分</time>・`; };
const tyRest = () => `<div class="tyrest"><span>休憩タイマー</span>${[[1, "1分"], [1.5, "90秒"], [2, "2分"], [3, "3分"]].map(([m, l]) => `<button class="chip" type="button" data-ty="rest:${m}">${l}</button>`).join("")}</div>`;
setInterval(() => { const c = $("tyClk"), d = c && draft(); if (d) c.textContent = `${Math.min(300, Math.floor((Date.now() - d.at) / 6e4))}分`; }, 2e4);

// ===== 伸びている種目・止まっている種目：最近3回のいちばんと、その前のいちばんをくらべる（推定1RM、120日） =====
function tyTrends(xs) {
  const m = new Map(), from = today() - 120; xs.forEach(l => { if (l.k === "g" && l.d >= from) l.x.forEach(e => { const b = bestOf(e[1]); if (b > 0) m.set(e[0], [...(m.get(e[0]) || []), b]); }); });
  return [...m].filter(([, v]) => v.length >= 5).map(([n, v]) => [n, Math.round((Math.max(...v.slice(-3)) - Math.max(...v.slice(0, -3))) * 10) / 10, v.length]).sort((a, b) => b[1] - a[1]);
}
function tyTrend(xs) {
  const r = tyTrends(xs); if (!r.length) return ""; const row = ([n, d, c]) => `<button type="button" class="tytr" data-ty="trend:${esc(n)}"><b>${esc(n)}</b><small>${c}回の記録</small><span class="${d > .4 ? "up" : ""}">${d > .4 ? `＋${d}kg` : "更新なし"}</span></button>`;
  return `<div class="sec"><h2>伸びている？</h2><p class="note">最近3回のいちばんよい推定1RMを、その前（120日以内）とくらべました。押すと、上のグラフが変わります。</p>${r.slice(0, 8).map(row).join("")}${r.some(x => x[1] <= .4) ? `<button class="link" type="button" data-open="Dfy4AdWEuw0">伸びないときに：重さでも回数でも、筋肉は育つ</button>` : ""}<p class="note" style="margin-top:8px">くらべ方は見やすさのためのもので、論文で決まった数字ではありません。体調や、重さと回数の変え方でも変わります。</p></div>`;
}

// ===== 前の記録をさがす =====
const tyFind = xs => xs.length < 6 ? "" : `<label class="tyfind"><input type="search" id="tyQ" autocomplete="off" placeholder="種目やメモでさがす" aria-label="前の記録をさがす"></label><div id="tyHits" aria-live="polite"></div>`;
document.addEventListener("input", e => {
  if (e.target.id !== "tyQ") return; const q = kata(e.target.value); $("tyAll").hidden = !!q; if (!q) { $("tyHits").innerHTML = ""; return; }
  const hs = logs().filter(l => [l.n, l.m, ...(l.x || []).map(x => x[0])].some(s => kata(s || "").includes(q))).reverse(); $("tyHits").innerHTML = hs.length ? `<p class="note">${hs.length}回見つかりました${hs.length > 30 ? "（新しい30回を出しています）" : ""}</p>${hs.slice(0, 30).map(logItem).join("")}` : `<p class="empty">見つかりませんでした。</p>`;
});

// ===== 筋肉の絵を画像にする（1080×1920） =====
const TYSVG = ".hufb{fill:none;stroke:#2a1210;stroke-opacity:.2;stroke-width:.5}.hued{stroke:#3a211c;stroke-opacity:.55;stroke-width:.7}.husk{stroke:#7d7470;stroke-width:.8}.huln{fill:none;stroke:#3a2a26;stroke-opacity:.5;stroke-width:.8;stroke-linecap:round}.huhi{fill:none;stroke:#fff;stroke-opacity:.4}";
const tyImg = s => new Promise((ok, ng) => { const c = s.cloneNode(true), st = document.createElementNS("http://www.w3.org/2000/svg", "style"); st.textContent = TYSVG; c.prepend(st); c.setAttribute("width", 864); c.setAttribute("height", 1784); const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c)); });
async function tyMapCard(b) {
  const top = Object.entries(rvMuscles(logs(), today() - rvSpan + 1).main).sort((a, z) => z[1] - a[1]).slice(0, 3);
  try {
    const [f, k] = await Promise.all([...document.querySelectorAll("#rvMap .hufig")].map(tyImg)), W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), F = '"Hiragino Sans","Yu Gothic UI","Noto Sans JP","Meiryo",sans-serif';
    x.fillStyle = "#ffd429"; x.fillRect(0, 0, W, H); x.fillStyle = "#fff"; x.beginPath(); x.roundRect ? x.roundRect(50, 210, 980, 1390, 48) : x.rect(50, 210, 980, 1390); x.fill();
    x.textBaseline = "top"; x.textAlign = "center"; x.fillStyle = "#14161a"; x.font = `800 64px ${F}`; x.fillText(`この${rvSpan}日間で鍛えた筋肉`, W / 2, 262); x.drawImage(f, 72, 370, 462, 954); x.drawImage(k, 546, 370, 462, 954);
    const kw = 225; RVC.forEach(([col, l], i) => { const px = 92 + i * kw; x.fillStyle = col; x.fillRect(px, 1356, 28, 28); x.fillStyle = "#595d66"; x.font = `700 24px ${F}`; x.textAlign = "left"; x.fillText(l, px + 38, 1358); });
    x.textAlign = "center"; top.forEach(([m, n], i) => { const cx = W / 2 + (i - (top.length - 1) / 2) * 310; x.fillStyle = "#595d66"; let z = 32; do { x.font = `700 ${z}px ${F}`; z -= 2; } while (x.measureText(MUS[m]).width > 290 && z > 18); x.fillText(MUS[m], cx, 1430); x.fillStyle = "#14161a"; x.font = `800 54px ${F}`; x.fillText(`${n}セット`, cx, 1484); });
    x.fillStyle = "#14161a"; x.font = `800 52px ${F}`; x.fillText("マッスル論文データベース", W / 2, 1662); x.font = `700 42px ${F}`; x.fillText("@muscle.paper", W / 2, 1740);
    rvSheet("鍛えた筋肉", c.toDataURL("image/png"), `この${rvSpan}日間で鍛えた筋肉。${top.map(([m, n]) => MUS[m] + n + "セット").join("、")}`);
  } catch (e) { b.textContent = "この端末では画像にできませんでした。画面を撮って使ってください"; }
}

// ===== スワイプの案内：3回ひらいたら出さない =====
{ const k = "mp-swipehint"; let n = +load(k, 0) || 0, did = false; const see = () => { if (did || !/^#(log|food|body)$/.test(location.hash)) return; did = true; keep(k, ++n); }; if (n >= 3) { const off = () => document.querySelectorAll(".swpHint").forEach(h => h.remove()); off(); document.addEventListener("DOMContentLoaded", off); } else { see(); window.addEventListener("hashchange", see); } }

// ===== ボタン =====
document.addEventListener("click", e => {
  const g = e.target.closest && e.target.closest("#rvMap [data-hu]");
  if (g) { const k = g.dataset.hu, { main, help } = rvMuscles(logs(), today() - rvSpan + 1), o = $("huSay"); o.innerHTML = `<b>${MUS[k]}</b>　${main[k] ? `${main[k]}セット` : help[k] ? "手伝いだけ" : "この期間はまだ"}`; return; }
  const b = e.target.closest && e.target.closest("[data-ty]"); if (!b) return; const [k, ...r] = b.dataset.ty.split(":"), v = r.join(":");
  if (k === "past") { pastTab = v; if (location.hash === "#past") { drawLog(); scrollTo(0, 0); } }
  else if (k === "theme") { const ok = keep(TYCK, v); tyPaint(); tyDraw(ok ? "" : NOSAVE); }
  else if (k === "big") { setBig(v === "1"); tyDraw(); }
  else if (k === "unpin") { keep(TYPK, []); tyHome(); tyDraw("おすすめに戻しました。"); }
  else if (k === "pin") { let ps = tyPins(); const had = ps.includes(v); if (!had && ps.length >= TYMAX) { tyDraw(`${TYMAX}つまでです。先に1つ外してください。`); $("tyMsg").scrollIntoView({ block: "center" }); return; } ps = had ? ps.filter(h => h !== v) : [...ps, v]; const ok = keep(TYPK, ps); tyHome(); tyDraw(ok ? "" : NOSAVE); }
  else if (k === "warm") tyWarm(+v, b);
  else if (k === "csv") tySave();
  else if (k === "rest") startTimer(+v);
  else if (k === "mapcard") tyMapCard(b);
  else if (k === "trend") { gname = v; drawLog(); scrollTo(0, 0); }
});
tyPaint(); tyHome();
