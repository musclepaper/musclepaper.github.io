// 手書きノート（#note）：指で書くと、種目名と「重さ×回数」を読んで文字にし、トレの記録に入れる。読み取りは ink.js（端末の中だけ・通信なし）
// ページ（線と直した内容）は IndexedDB の note:日付 と notes（日付の一覧）。覚えた字は localStorage の muscle-paper-hand

// ===== 覚えた字 =====
// c: [文字, 線, …]、w: [種目名, 線]（漢字など、1文字ずつ分けられない名前は形をまるごと覚える）
const NTK = "muscle-paper-hand", NTU = 1000, NTROW = 290, NTINK = 186; // ページの幅を1000とした大きさ。1行の高さと、その中の書く所
const ntLine = s => Array.isArray(s) && s.length <= 60 && s.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)), ntShape = st => Array.isArray(st) && st.length > 0 && st.length <= 60 && st.every(ntLine);
function ntHand() { const h = load(NTK, null) || {}, f = (a, ok) => (Array.isArray(a) ? a : []).filter(x => Array.isArray(x) && typeof x[0] === "string" && ok(x[0]) && ntShape(x[1])); return { c: f(h.c, c => [...c].length === 1).slice(-400), w: f(h.w, n => n.length > 0 && n.length <= 60).slice(-60) }; }
// 線を0〜63の細かさに縮めて残す
function ntPack(st) { const p = st.flat(), x = Math.min(...p.map(q => q[0])), y = Math.min(...p.map(q => q[1])), m = Math.max(1, Math.max(...p.map(q => q[0])) - x, Math.max(...p.map(q => q[1])) - y); return st.map(s => ntThin(s, m / 40).map(([a, b]) => [Math.round((a - x) / m * 63), Math.round((b - y) / m * 63)])); }
function ntThin(s, e) { const o = [s[0]]; for (let i = 1; i < s.length; i++) { const l = o[o.length - 1]; if (i === s.length - 1 || Math.hypot(s[i][0] - l[0], s[i][1] - l[1]) >= e) o.push(s[i]); } return o; }
function ntLearn(cs, w) {
  const h = ntHand(); cs.forEach(([c, st]) => { h.c.push([c, ntPack(st)]); const same = h.c.filter(x => x[0] === c); if (same.length > 6) h.c.splice(h.c.indexOf(same[0]), 1); });
  if (w) { h.w.push([w[0], ntPack(w[1])]); const same = h.w.filter(x => x[0] === w[0]); if (same.length > 3) h.w.splice(h.w.indexOf(same[0]), 1); } keep(NTK, h); ntReady();
}

// ===== 読める言葉 =====
const NTSHORT = { "ベンチ": "ベンチプレス", "デッド": "デッドリフト", "スクワ": "スクワット", "ラット": "ラットプルダウン", "ラットプル": "ラットプルダウン", "サイド": "サイドレイズ", "リア": "リアレイズ", "ショルダー": "ダンベルショルダープレス", "アーム": "アームカール", "レッグエクス": "レッグエクステンション", "カーフ": "立って行うカーフレイズ", "ヒップスラ": "ヒップスラスト", "インクライン": "インクラインベンチプレス", "フライ": "ダンベルフライ", "ロー": "ベントオーバーロウ", "ロウ": "ベントオーバーロウ", "ブルガリアン": "ブルガリアンスクワット", "ルーマニアン": "ルーマニアンデッドリフト", "アブローラー": "腹筋ローラー", "ペック": "ペックフライ", "ケーブル": "ケーブルフライ", "インクラインダンベル": "インクラインダンベルプレス", "レッグカール": "座って行うレッグカール", "ドロップ": "=d", "D": "=d", "アップ": "=u", "UP": "=u", "W": "=u" };
let ntWords = [], ntWhole = [], ntBuilt = "";
function ntReady() {
  const h = ntHand(); inkInit(inkGlyphs(), h.c); ntWhole = h.w.map(([n, st]) => ({ n, k: st.length, f: inkFeat(st) }));
  const m = new Map(), seen = new Map(), put = (w, n) => { w = w.replace(/（.*?）|[・&\s　]/g, ""); const k = inkKey(w); if (w && k.length <= 16 && !m.has(k) && [...k].every(c => INKC.has(c))) m.set(k, n); };
  logs().slice(-60).forEach(l => (l.x || []).forEach(e => seen.set(e[0], (seen.get(e[0]) || 0) + 1)));
  Object.entries(NTSHORT).forEach(([a, b]) => put(a, b)); [...seen.keys(), ...Object.keys(ownMoves())].forEach(n => put(n, n)); Object.entries(SAME).forEach(([a, b]) => put(a, b)); LIB.forEach(e => put(e.n, e.n)); LIB.forEach(e => e.sub && e.sub.split("・").forEach(s => put(s, e.n)));
  [...m].forEach(([k, n]) => { const g = [...k].map(c => c >= "ァ" && c <= "ヶ" ? String.fromCharCode(c.charCodeAt(0) - 96) : c).join(""); if (g !== k && k.length <= 8 && !m.has(g) && [...g].every(c => INKC.has(c))) m.set(g, n); });
  ntWords = [...m].map(([k, n]) => [k, n, seen.has(n) ? .1 : 0]);
}

// ===== ページ =====
let ntD = 0, ntP = null, ntRow = [], ntT = 0, ntMsg = "", ntAsk = false, ntList = [];
const ntBlank = () => ({ st: [], fix: {}, id: "", sig: "" }), ntRowOf = s => { const y = s.map(p => p[1]); return Math.max(0, Math.floor((Math.min(...y) + Math.max(...y)) / 2 / NTROW)); };
const ntClean = p => { if (!p || !Array.isArray(p.st)) return ntBlank(); const f = {}; if (p.fix && typeof p.fix === "object") Object.entries(p.fix).forEach(([i, x]) => { if (/^\d{1,3}$/.test(i) && x && typeof x === "object") f[i] = { c: +x.c || 0, n: String(x.n || "").slice(0, 60), k: ["d", "u"].includes(x.k) ? x.k : "", s: (Array.isArray(x.s) ? x.s : []).filter(Array.isArray).map(a => [nf(a[0]), Math.round(nf(a[1]))]).filter(a => a[1] > 0).slice(0, 20), skip: x.skip ? 1 : 0 }; }); return { st: p.st.filter(s => ntLine(s) || Array.isArray(s) && s.length > 60 && s.every(q => Array.isArray(q) && q.every(Number.isFinite))).slice(0, 3000), fix: f, id: /^[a-z0-9]{6,20}$/.test(p.id) ? p.id : "", sig: String(p.sig || "") }; };
const ntMany = () => Math.min(60, Math.max(6, ntP.st.reduce((a, s) => Math.max(a, ntRowOf(s) + 2), 0)));
let ntSaving = Promise.resolve(true);
// 書くたびに残す。順番に書きこむので、前のページと入れかわらない
function ntKeep() { const d = ntD, p = JSON.parse(JSON.stringify(ntP)); return ntSaving = ntSaving.then(async () => { try { if (p.st.length) await idbPut("note:" + d, p); else await gxIdbDel("note:" + d); const a = await ntDays(), b = p.st.length ? [...new Set([...a, d])].sort((x, y) => x - y) : a.filter(x => x !== d); if (b.join() !== a.join()) await idbPut("notes", b); if (ntD === d) ntList = b; return true; } catch (e) { ntSay("ページを端末に残せませんでした。空き容量か、プライベートモードを確かめてください。"); return false; } }); }
const ntDays = async () => { const a = await idbGet("notes"); return (Array.isArray(a) ? a : []).filter(d => Number.isInteger(d) && within(d, 18000, 40000)); };
const ntSay = t => { ntMsg = t; const o = $("ntOut"); if (o) o.textContent = t; };
async function openNote() {
  openPage("手書きノート", "", `<div id="ntBox"></div>`, "note", null, ["#log", "トレにもどる"]); ntReady(); await ntOpen(ntD && ntD !== today() && ntFresh() ? ntD : today());
}
// 書いている途中に別の画面を見て戻ったときだけ、同じ日のページをひらく
const ntFresh = () => ntP && Date.now() - ntT < 36e5;
async function ntOpen(d) {
  await ntSaving; let p = null; try { p = await idbGet("note:" + d); ntList = await ntDays(); } catch (e) { ntMsg = "この画面では、手書きのページを残せません。プライベートモードなどが原因です。"; } if (location.hash !== "#note") return; ntD = d; ntP = ntClean(p); ntAsk = false; ntAll(); ntDraw();
}
function ntDraw() {
  const b = $("ntBox"); if (!b) return; const t = today(), n = ntMany(), old = ntList.filter(x => x < ntD).pop(), next = ntList.find(x => x > ntD) || (ntD < t ? t : 0), has = ntHand();
  b.innerHTML = `<div class="sec ntsec"><div class="nthead"><button class="btn" type="button" data-nt="go:${old || ""}" aria-label="前のページ"${old ? "" : " disabled"}>‹</button><label>${ntD === t ? "今日 " : ""}${dstr(ntD)}<input type="date" id="ntDay" value="${isoOf(ntD)}" max="${isoOf(t)}" aria-label="日付を選ぶ"></label><button class="btn" type="button" data-nt="go:${next || ""}" aria-label="次のページ"${next ? "" : " disabled"}>›</button></div>
  <div class="ntpaper" id="ntPaper" style="--n:${n}"><canvas id="ntInk" aria-label="手書きする所"></canvas><div id="ntLabels"></div>${ntP.st.length ? "" : `<p class="nthint">1行目に種目の名前<br>2行目から 重さ×回数<br>ページを動かすときは、2本の指で</p>`}</div>
  <div class="ntbar"><button class="btn" type="button" data-nt="undo:1">1つ戻す</button><button class="btn main" type="button" data-nt="save:1" id="ntSave"></button></div><p id="ntOut" role="status">${ntMsg}</p><div id="ntSum"></div></div>
  <div class="sec"><details class="term"${has.c.length ? "" : " open"}><summary>読みちがいを減らす</summary><p>0〜9を1回ずつ書くと、あなたの数字の形を覚えます。</p><button class="btn" type="button" data-nt="teach:1">数字を教える</button><p class="note" style="margin-top:10px">読みちがいは、青い文字を押すと直せます。直した字も覚えて、次から読みやすくなります。</p>${has.c.length + has.w.length ? `<button class="link" type="button" data-nt="forget:1">覚えた字を消す</button>` : ""}</details>
  <details class="term"><summary>書き方の見本</summary><p><b>ベンチ</b>　→　ベンチプレス</p><p><b>100×3</b>　→　100kg×3回</p><p><b>62.5×8</b>　→　62.5kg×8回</p><p><b>80×10×3</b>　→　80kg×10回を3セット</p><p><b>15回</b>　→　重さなしで15回</p><p><b>ドロップ 90×1</b>　→　前のセットのドロップ</p><p><b>アップ 40×10</b>　→　アップのセット</p><p class="note">「ベンチ 100×3」のように1行に書いても読めます。間を少しあけてください。</p></details>
  <p class="note" style="margin-top:12px">読み取りは、このスマホの中だけでします。書いたものは、どこにも送りません。手書きのページと覚えた字はこの端末だけに残り、引き継ぎコードには入りません。「記録に入れる」を押した分は、ふつうのトレの記録として引き継げます。</p></div>`; ntMsg = "";
  ntSize(); ntLabels();
}
let ntCx = null, ntW = 0;
function ntSize() { const c = $("ntInk"), p = $("ntPaper"); if (!c) return; const r = Math.min(3, devicePixelRatio || 1), n = ntMany(); ntW = p.clientWidth; p.style.setProperty("--n", n); p.style.height = ntW * NTROW * n / NTU + "px"; c.width = Math.round(ntW * r); c.height = Math.round(ntW * NTROW * n / NTU * r); ntCx = c.getContext("2d"); ntPaint(); }
function ntPaint() {
  if (!ntCx) return; const k = ntCx.canvas.width / NTU, st = getComputedStyle($("ntPaper")); ntCx.setTransform(k, 0, 0, k, 0, 0); ntCx.clearRect(0, 0, NTU, 1e5); ntCx.lineCap = ntCx.lineJoin = "round";
  ntCx.strokeStyle = st.getPropertyValue("--line"); ntCx.lineWidth = 2; for (let i = 1; i <= ntMany(); i++) { ntCx.beginPath(); ntCx.moveTo(0, i * NTROW - 2); ntCx.lineTo(NTU, i * NTROW - 2); ntCx.stroke(); }
  ntCx.strokeStyle = ntCx.fillStyle = st.color; ntCx.lineWidth = 9; ntP.st.forEach(s => ntStroke(s, 0));
}
function ntStroke(s, from) { ntCx.beginPath(); if (s.length === 1) { ntCx.arc(s[0][0], s[0][1], 5, 0, 7); ntCx.fill(); return; } ntCx.moveTo(...s[Math.max(0, from - 1)]); for (let i = Math.max(1, from); i < s.length; i++) ntCx.lineTo(...s[i]); ntCx.stroke(); }

// ===== 読み取り =====
const ntOf = i => ntP.st.filter(s => ntRowOf(s) === i);
function ntRead(i) {
  const st = ntOf(i), f = ntP.fix[i]; if (!st.length) { delete ntP.fix[i]; ntRow[i] = null; return; } if (f && f.c === st.length) { ntRow[i] = { ...f, ok: 1, cand: ntRow[i] && ntRow[i].cand || [] }; return; } if (f) delete ntP.fix[i];
  const r = inkLine(st, NTINK, ntWords, 8, ntWhole); ntRow[i] = ntTake(r);
}
function ntTake(r) {
  const x = r && r.xs[0], cand = r ? [...new Set(r.xs.map(y => y.n).filter(n => n && n[0] !== "="))] : []; if (!x || x.v > .5) return { bad: 1, cand, s: [] };
  const s = inkParse(x.t).flatMap(a => Array.from({ length: a.q }, () => [nf(a.w), Math.round(nf(a.r))])).filter(a => a[1] > 0).slice(0, 20), k = x.n === "=d" ? "d" : x.n === "=u" ? "u" : "", y = r.xs[1]; if (!s.length && (!x.n || k)) return { bad: 1, cand, s: [] };
  return { n: k ? "" : x.n, k, s, cand, v: x.v, soft: x.v > (x.n ? .33 : .28) || s.some(a => a[0] > 250) || !!(y && y.v - x.v < .012 && x.n) };
}
const ntAll = () => { ntRow = []; for (let i = 0; i < ntMany(); i++) ntRead(i); };
// 行をつないで、種目とセットにする。戻り値は [種目, セット] の一覧
function ntItems() {
  const xs = []; let cur = null, lost = 0; ntRow.forEach(r => { if (!r || r.bad || r.skip) return; if (r.n) { cur = xs.find(e => e[0] === r.n); if (!cur) xs.push(cur = [r.n, []]); } if (!r.s.length) return; if (!cur) { lost++; return; }
    r.s.forEach(([w, n]) => { const l = cur[1][cur[1].length - 1]; if (r.k === "d" && l && l[2] !== "u" && (!l[2] || l[2][0] === "d")) { if (!l[2]) l[2] = ["d", []]; if (l[2][1].length < 5) l[2][1].push([w, n]); } else cur[1].push(r.k === "u" ? [w, n, "u"] : [w, n]); }); }); return { xs: xs.filter(e => e[1].length), lost };
}
const ntSets = (r, n) => r.s.map(([w, c]) => w ? `${w}kg×${c}${n && unitOf(n) !== "回" ? unitOf(n) : "回"}` : `${c}${n ? unitOf(n) : "回"}`).filter((x, i, a) => i === a.indexOf(x)).map(x => { const c = r.s.filter(([w, q]) => x.startsWith(w ? `${w}kg×${q}` : String(q)) && (w > 0) === x.includes("kg")).length; return c > 1 ? `${x}（${c}セット）` : x; }).join("、");
function ntLabels() {
  const b = $("ntLabels"); if (!b) return; let cur = ""; b.innerHTML = ntRow.map((r, i) => { if (!r) return ""; if (r.n) cur = r.n; const t = r.skip ? "読まない行" : r.bad ? "読めませんでした" : [r.n ? `<b>${esc(r.n)}</b>` : "", r.k === "d" ? "ドロップ" : r.k === "u" ? "アップ" : "", ntSets(r, cur)].filter(Boolean).join("　") + (!cur && r.s.length ? "（上に種目の名前を）" : ""); return `<button type="button" data-nt="fix:${i}" style="--i:${i}"${r.bad || r.soft && !r.ok ? ' class="q"' : ""} aria-label="${i + 1}行目を直す"><span>${t}</span><i>${r.bad || r.soft && !r.ok ? "合ってる？" : "直す"}</i></button>`; }).join("");
  const { xs, lost } = ntItems(), sv = $("ntSave"), done = ntP.sig && ntP.sig === JSON.stringify(xs) && logs().some(l => l.id === ntP.id); sv.textContent = ntAsk ? "手書きの内容で上書きする" : done ? "記録に入っています" : ntP.id && logs().some(l => l.id === ntP.id) ? "記録を書き直す" : "記録に入れる"; sv.disabled = !xs.length || done;
  $("ntSum").innerHTML = xs.length ? `<div class="play ntsum"><h2>記録に入る内容</h2>${xs.map(([n, s]) => `<p><b>${esc(n)}</b><br>${esc(setText(s, n))}</p>`).join("")}${lost ? `<p class="note">種目の名前がない行は入りません。</p>` : ""}${done ? `<a class="link" href="#past" data-ty="past:sum">記録を見る</a>` : ""}</div>` : "";
}
const ntSoon = i => { ntT = Date.now(); clearTimeout(ntSoon.t); ntSoon.q = (ntSoon.q || new Set()).add(i); ntSoon.t = setTimeout(ntNow, 480); };
function ntNow() { clearTimeout(ntSoon.t); if (!ntP || !ntSoon.q) return; const q = ntSoon.q; ntSoon.q = null; const n = ntMany(); q.forEach(i => ntRead(i)); if ($("ntPaper") && +$("ntPaper").style.getPropertyValue("--n") !== n) ntSize(); ntAsk = false; ntLabels(); ntKeep(); }

// ===== 指で書く。2本の指で動かすと、ページが上下に動く =====
const NTF = new Map(); let ntS = null, ntPan = 0;
const ntXY = e => { const r = $("ntInk").getBoundingClientRect(), k = NTU / r.width; return [Math.round((e.clientX - r.left) * k * 10) / 10, Math.round((e.clientY - r.top) * k * 10) / 10]; };
document.addEventListener("pointerdown", e => {
  if (!e.target || e.target.id !== "ntInk" || e.button > 0) return; e.preventDefault(); NTF.set(e.pointerId, e.clientY); clearTimeout(ntSoon.t);
  if (NTF.size > 1) { ntS = null; ntPan = 1; ntPaint(); return; } ntPan = 0; try { e.target.setPointerCapture(e.pointerId); } catch (x) {} const h = document.querySelector(".nthint"); if (h) h.remove(); ntS = { id: e.pointerId, p: [ntXY(e)] };
});
document.addEventListener("pointermove", e => {
  if (!NTF.has(e.pointerId)) return; if (ntPan) { const y = NTF.get(e.pointerId); NTF.set(e.pointerId, e.clientY); scrollBy(0, (y - e.clientY) / NTF.size); return; } if (!ntS || ntS.id !== e.pointerId || !$("ntInk")) return;
  const n = ntS.p.length; (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(v => { const p = ntXY(v), l = ntS.p[ntS.p.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 4) ntS.p.push(p); }); if (ntS.p.length > n) ntStroke(ntS.p, n);
});
function ntUp(e) {
  if (!NTF.delete(e.pointerId)) return; const s = ntS; if (!s || s.id !== e.pointerId) { if (ntSoon.q) ntSoon([...ntSoon.q][0]); return; } ntS = null; if (e.type === "pointercancel" || !$("ntInk")) { if ($("ntInk")) ntPaint(); return; }
  if (s.p.length === 1) ntStroke(s.p, 0); ntP.st.push(ntThin(s.p, 5)); ntSoon(ntRowOf(s.p));
}
document.addEventListener("pointerup", ntUp); document.addEventListener("pointercancel", ntUp);
addEventListener("pagehide", () => { if (ntSoon.q) ntNow(); }); document.addEventListener("visibilitychange", () => { if (document.hidden && ntSoon.q) ntNow(); });
window.addEventListener("hashchange", () => { NTF.clear(); ntS = null; if (location.hash !== "#note" && ntSoon.q) ntNow(); });
window.addEventListener("resize", () => { if ($("ntPaper") && location.hash === "#note" && $("ntPaper").clientWidth !== ntW) ntSize(); });

// ===== 直す =====
let ntFx = null;
function ntFix(i) {
  const r = ntRow[i]; if (!r) return; const s = r.s[0] || ["", ""]; ntFx = { i, n: r.n || "", k: r.k || "", w: s[0] || "", r: s[1] || "", q: Math.max(1, r.s.filter(a => a[0] === s[0] && a[1] === s[1]).length), many: r.s.some(a => a[0] !== s[0] || a[1] !== s[1]) ? r.s : null, cand: r.cand || [], tab: r.n || r.bad && !r.s.length ? "n" : "s", find: "" }; ntFixDraw();
}
function ntFixDraw() {
  const f = ntFx, seen = [...new Set(logs().slice(-40).reverse().flatMap(l => (l.x || []).map(e => e[0])))], near = [...new Set([f.n, ...f.cand, ...seen, "ベンチプレス", "スクワット", "デッドリフト", "ラットプルダウン", "ダンベルショルダープレス"])].filter(Boolean).slice(0, 10), chip = (k, v, l, on) => `<button class="chip" type="button" data-nt="${k}:${esc(v)}" aria-pressed="${on}">${esc(l)}</button>`;
  sheet.innerHTML = `<div class="sheet ntfix"><header><b>${f.i + 1}行目を直す</b><button class="x" type="button" data-close="1" aria-label="閉じる">×</button></header><canvas id="ntMini" height="120" aria-hidden="true"></canvas>
  <h3>種目の名前</h3><div class="btns">${chip("fn", "", "なし（重さと回数だけ）", !f.n)}${near.map(n => chip("fn", n, n, n === f.n)).join("")}</div><label class="tyfind"><input id="ntFind" type="search" autocomplete="off" maxlength="60" placeholder="ほかの種目をさがす・名前を入れる" value="${esc(f.find)}" aria-label="ほかの種目をさがす"></label><div class="btns" id="ntHits"></div>
  <h3>重さ×回数</h3>${f.many ? `<p>${esc(ntSets({ s: f.many }, f.n))}</p><button class="link" type="button" data-nt="one:1">1つの重さと回数に直す</button>` : `<div class="fields three"><label>重さ（kg）<input id="ntFw" inputmode="decimal" autocomplete="off" value="${f.w}" placeholder="なし"></label><label>回数<input id="ntFr" inputmode="numeric" autocomplete="off" value="${f.r}" placeholder="なし"></label><label>セット数<input id="ntFq" inputmode="numeric" autocomplete="off" value="${f.q}"></label></div>`}
  <div class="btns">${[["", "ふつう"], ["d", "ドロップ"], ["u", "アップ"]].map(([k, l]) => chip("fk", k, l, f.k === k)).join("")}</div><p id="ntFout" role="status"></p><button class="btn main" type="button" data-nt="put:1">これで直す</button><div class="btns"><button class="link" type="button" data-nt="skip:1">この行は読まない</button><button class="link" type="button" data-nt="wipe:1">この行の手書きを消す</button></div></div>`;
  if (!sheet.open) sheet.showModal(); const c = $("ntMini"), w = c.width = 640, st = ntOf(f.i), x = c.getContext("2d"); x.scale(w / NTU, w / NTU); x.translate(0, -f.i * NTROW); x.strokeStyle = getComputedStyle(sheet).color; x.lineWidth = 9; x.lineCap = x.lineJoin = "round"; st.forEach(s => { x.beginPath(); x.moveTo(...s[0]); s.forEach(p => x.lineTo(...p)); if (s.length === 1) x.lineTo(s[0][0] + 1, s[0][1]); x.stroke(); });
  ntHits();
}
function ntHits() { const q = kata(ntFx.find), o = $("ntHits"); if (!o) return; const xs = q ? [...new Set([...LIB.filter(e => kata(e.n + e.sub).includes(q)).map(e => e.n), ...Object.keys(ownMoves()).filter(n => kata(n).includes(q))])].slice(0, 8) : [], me = ntFx.find.trim(); o.innerHTML = xs.map(n => `<button class="chip" type="button" data-nt="fn:${esc(n)}">${esc(n)}</button>`).join("") + (me && !xs.includes(me) ? `<button class="chip tool" type="button" data-nt="fn:${esc(me)}">「${esc(me)}」のまま使う</button>` : ""); }
const ntHold = () => { if ($("ntFw")) { ntFx.w = $("ntFw").value; ntFx.r = $("ntFr").value; ntFx.q = $("ntFq").value; } };
function ntPut() {
  ntHold(); const f = ntFx, w = nf(f.w), r = Math.round(nf(f.r)), q = Math.min(20, Math.max(1, Math.round(nf(f.q)) || 1)), s = f.many || (r > 0 ? Array.from({ length: q }, () => [w, r]) : []); if (!s.length && (w || f.k)) { $("ntFout").textContent = "回数を入れてください。"; return; } if (!f.n && !s.length) { $("ntFout").textContent = "種目の名前か、回数を入れてください。"; return; }
  const st = ntOf(f.i); ntTeach(st, f, s, f.many ? "" : q); ntP.fix[f.i] = { c: st.length, n: f.n, k: f.k, s }; ntClose(f.i);
}
function ntClose(i) { closeSheet(); if (sheet.open) sheet.close(); ntRead(i); for (let j = 0; j < ntMany(); j++) if (j !== i && ntRow[j] && !ntRow[j].ok) ntRead(j); ntAsk = false; ntLabels(); ntKeep(); }
// 直した答えに合わせて字を切り分け、その形を覚える
function ntTeach(st, f, s, q) {
  const G = inkSpans(st, NTINK); if (!G.n) return; inkFit(G); const num = s.length && q ? (([w, r]) => { const a = q > 1 ? `×${q}` : ""; return w ? [`${w}×${r}${a}`, `${w}kg×${r}${a}`, `${w}kg${r}回${a}`, `${w}×${r}回${a}`, `${w}kg×${r}回${a}`] : [`${r}回${a}`, `${r}${a}`]; })(s[0]) : [""], nm = f.n ? [...ntWords.filter(x => x[1] === f.n).map(x => x[0])] : f.k ? ntWords.filter(x => x[1] === "=" + f.k).map(x => x[0]).concat("") : [""]; let best = null;
  for (const a of nm.length ? nm : []) for (const b of num) { const t = a + b; if (!t) continue; const r = inkWord(G, t); if (r && r.D[G.n] < 1e9 && (!best || r.D[G.n] < best.v)) best = { v: r.D[G.n], r, t }; }
  if (best && best.v / G.pre[G.n] < .62) { const p = inkPath(best.r, G.n); if (p) { ntLearn([...best.t].map((c, k) => [c, G.S.slice(p[k][0], p[k][1]).map(x => x.s)]).filter(x => x[0] !== "." && x[0] !== "ー"), null); return; } }
  if (f.n && !s.length) ntLearn([], [f.n, st]);
}

// ===== 記録に入れる =====
function ntSave() {
  ntNow(); const { xs } = ntItems(); if (!xs.length) return; const all = logs(), old = ntP.id && all.find(l => l.id === ntP.id), sig = JSON.stringify(xs), now = old && JSON.stringify(old.x.map(e => [e[0], e[1]]));
  if (old && !ntAsk && ntP.sig && now !== ntP.sig) { ntAsk = true; ntLabels(); ntSay("この記録は、ほかの画面で直されています。上書きするなら、もう一度押してください。"); return; }
  const id = old ? old.id : newId(), l = cleanLog({ id, d: ntD, k: "g", n: old ? old.n : nameFor(xs.map(e => e[0])).replace(/トレ$/, "の日").replace("自分のメニュー", "手書きのトレ"), x: xs.map(([n, s]) => [n, s, restOf(n)]), m: old ? old.m : "", t: old ? old.t : 0 }); ntAsk = false;
  if (!l || !saveLogs([...all.filter(x => x.id !== id), l])) { ntSay(NOSAVE); return; } ntP.id = id; ntP.sig = sig; ntKeep(); ntLabels(); ntSay(`${dstr(ntD)}の記録に入れました。`);
}

// ===== 数字を教える =====
let ntTg = null;
function ntTeachBox() {
  ntTg = { st: [] }; sheet.innerHTML = `<div class="sheet"><header><b>数字を教える</b><button class="x" type="button" data-close="1" aria-label="閉じる">×</button></header><p>マスの中に、左上の小さい数字を、いつもの字で書いてください。</p><canvas id="ntTen" width="1000" height="560" aria-label="0から9を書く所"></canvas><p id="ntTout" role="status"></p><div class="btns"><button class="btn main" type="button" data-nt="ten:1">覚えさせる</button><button class="btn" type="button" data-nt="tenx:1">書き直す</button></div></div>`; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; ntTenDraw();
}
function ntTenDraw() { const c = $("ntTen"); if (!c) return; const x = c.getContext("2d"), s = getComputedStyle(sheet); x.clearRect(0, 0, 1000, 560); x.strokeStyle = s.getPropertyValue("--line"); x.fillStyle = s.getPropertyValue("--sub"); x.font = "700 40px sans-serif"; x.lineWidth = 3; for (let i = 0; i < 10; i++) { const a = i % 5 * 200, b = Math.floor(i / 5) * 280; x.strokeRect(a + 3, b + 3, 194, 274); x.fillText(i, a + 14, b + 46); } x.strokeStyle = s.color; x.lineWidth = 9; x.lineCap = x.lineJoin = "round"; ntTg.st.forEach(p => { x.beginPath(); x.moveTo(...p[0]); p.forEach(q => x.lineTo(...q)); x.stroke(); }); }
const ntTenXY = e => { const r = $("ntTen").getBoundingClientRect(), k = 1000 / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
document.addEventListener("pointerdown", e => { if (!e.target || e.target.id !== "ntTen" || ntTg.on) return; e.preventDefault(); try { e.target.setPointerCapture(e.pointerId); } catch (x) {} ntTg.on = e.pointerId || 1; ntTg.st.push([ntTenXY(e)]); });
document.addEventListener("pointermove", e => { if (!ntTg || !ntTg.on || ntTg.on !== (e.pointerId || 1) || !$("ntTen")) return; const s = ntTg.st[ntTg.st.length - 1], p = ntTenXY(e), l = s[s.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 5) { s.push(p); ntTenDraw(); } });
["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, e => { if (ntTg && ntTg.on === (e.pointerId || 1)) ntTg.on = 0; }));
function ntTenPut() {
  const by = Array.from({ length: 10 }, () => []); ntTg.st.forEach(s => { const x = s.reduce((a, p) => a + p[0], 0) / s.length, y = s.reduce((a, p) => a + p[1], 0) / s.length; if (s.length > 1) by[Math.min(4, Math.max(0, Math.floor(x / 200))) + (y > 280 ? 5 : 0)].push(s); }); const no = by.map((s, i) => s.length ? "" : i).filter(x => x !== "");
  if (no.length) { $("ntTout").textContent = `まだ書いていない数字があります：${no.join("、")}`; return; } ntLearn(by.map((s, i) => [String(i), s]), null); sheet.close(); ntAll(); ntDraw(); ntSay("数字の形を覚えました。");
}

// ===== ボタン =====
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-nt]"); if (!b) return; const [k, ...a] = b.dataset.nt.split(":"), v = a.join(":");
  if (k === "go") { if (v) { ntNow(); ntOpen(+v); } }
  else if (k === "undo") { const s = ntP.st.pop(); if (s) { const i = ntRowOf(s); ntPaint(); ntSoon(i); } }
  else if (k === "save") ntSave();
  else if (k === "fix") { ntNow(); ntFix(+v); }
  else if (k === "fn") { ntHold(); ntFx.n = v; ntFx.find = ""; if (v && !ntFx.cand.includes(v)) ntFx.cand.unshift(v); ntFixDraw(); }
  else if (k === "fk") { ntHold(); ntFx.k = v; ntFixDraw(); }
  else if (k === "one") { ntFx.many = null; ntFixDraw(); }
  else if (k === "put") ntPut();
  else if (k === "skip") { const i = ntFx.i; ntP.fix[i] = { c: ntOf(i).length, n: "", k: "", s: [], skip: 1 }; ntClose(i); }
  else if (k === "wipe") { const i = ntFx.i; ntP.st = ntP.st.filter(s => ntRowOf(s) !== i); ntPaint(); ntClose(i); }
  else if (k === "teach") ntTeachBox();
  else if (k === "ten") ntTenPut();
  else if (k === "tenx") { ntTg = { st: [] }; ntTenDraw(); }
  else if (k === "forget") { if (b.dataset.sure) { keep(NTK, { c: [], w: [] }); ntReady(); ntAll(); ntDraw(); ntSay("覚えた字を消しました。"); } else { b.dataset.sure = 1; b.textContent = "もう一度押すと、覚えた字を消します"; } }
});
document.addEventListener("input", e => { if (e.target.id === "ntFind" && ntFx) { ntFx.find = e.target.value; ntHits(); } });
document.addEventListener("change", e => { if (e.target.id !== "ntDay") return; const d = dayOf(e.target.value); if (within(d, 18000, today())) { ntNow(); ntOpen(d); } else e.target.value = isoOf(ntD); });
