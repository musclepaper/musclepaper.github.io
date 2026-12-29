// マッスル論文データベース本体。辞書（言い換え・コース・用語）は dict.js、研究は data.js、数字は stats.js、読みがなは yomi.js
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KIND = { p: "投稿", r: "リール", c: "画像" };
const CAT_ORDER = ["筋トレ", "水泳", "サプリ", "栄養", "回復・睡眠", "健康", "その他"];
const CAT_COLOR = { "筋トレ": "#cf2e29", "水泳": "#1a5fd0", "サプリ": "#c65a00", "栄養": "#1a8449", "回復・睡眠": "#7044c0", "健康": "#0b7f86", "その他": "#4a4f59" };
const STARS = ["", "★", "★★", "★★★"];
const PAGE = 20;
const BASE_URL = location.origin + location.pathname;

// ===== 研究の一覧を作る =====
const toDate = s => `20${s.slice(0, 2)}-${s.slice(2, 4)}-${s.slice(4, 6)}`;
const META = window.META.split(";").map(s => s.split(","));
const PAPERS = [
  ...window.LATEST.map(e => ({ id: e[0], kind: e[1], date: toDate(e[2]), cat: e[3], design: e[4], title: e[5], sum: e[6], ref: e[7], doi: e[8], tags: e[9], sub: e[10] === "s" })),
  ...window.ENTRIES.map(e => { const m = META[e[0]]; return { id: m[0], kind: m[1], date: toDate(m[2]), cat: e[1], design: e[2], title: e[3], sum: e[4], ref: e[5], doi: e[6], tags: e[7] }; })
];
// データは新しい順なので、同じ日付の中では後ろにあるものほど古い
PAPERS.forEach((p, i) => { p.order = i; });
PAPERS.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : b.order - a.order));
const STATS = window.STATS || {}, STATS_ASOF = window.STATS_ASOF || "";
const BY_ID = new Map(), BY_SLUG = new Map();
const slugOf = p => "p-" + p.id.replace(/_/g, "-");
PAPERS.forEach((p, i) => {
  p.no = i + 1;
  const s = STATS[p.id]; p.likes = s ? s[0] : -1; p.views = s ? s[1] : -1;
  const g = GLOSS.find(x => x.re.test(p.design || "")); p.ev = g ? g.ev : 1; p.gk = g ? g.k : "";
  BY_ID.set(p.id, p); BY_SLUG.set(slugOf(p), p);
});
const NEWEST = PAPERS.slice().reverse();
const LATEST_DATE = NEWEST[0].date;
const NEW_FROM = (() => { const [y, m, d] = LATEST_DATE.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1, d - 6)); return t.toISOString().slice(0, 10); })();
const isNew = p => p.date >= NEW_FROM;
const fmtN = n => n >= 10000 ? (n / 10000).toFixed(1).replace(/\.0$/, "") + "万" : n.toLocaleString("ja-JP");
const igUrl = p => `https://www.instagram.com/${p.kind === "r" ? "reel" : "p"}/${p.id}/`;
const asof = () => esc(STATS_ASOF.replace(/-/g, "/"));

// ===== この端末の中だけに残すもの（保存・見た研究・クイズの記録） =====
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
let writeFailures = 0;
$("dismissWarning").onclick = () => $("saveWarning").hidden = true;
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); touch(k); return true; } catch (e) { writeFailures++; $("saveWarning").hidden = false; return false; } };
const listOf = k => { const v = load(k, []); return Array.isArray(v) ? v : []; };
const FAV = new Set(listOf("muscle-paper-fav"));
const READ = new Set(listOf("muscle-paper-read"));
// 書き込む前に今の記録を読み直す（2つの画面で開いていても、片方の保存を消さない）
function pull(set, k) { try { const v = JSON.parse(localStorage.getItem(k)); if (Array.isArray(v)) { set.clear(); v.forEach(x => set.add(x)); } } catch (e) {} }
window.addEventListener("storage", e => { if (e.key === "muscle-paper-fav") pull(FAV, e.key); if (e.key === "muscle-paper-read") pull(READ, e.key); });

// ===== 検索 =====
// カタカナ→ひらがな、全角英数→半角、小文字化で表記ゆれを吸収する
const low = s => s.normalize("NFKC").toLowerCase();
const norm = s => low(s).replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const isHira = s => /^[ぁ-ゖー]+$/.test(s);
const tagsOf = p => p._tags || (p._tags = String(p.tags || "").split(/\s+/).filter(w => w.length >= 2));

// 検索用の文字列は、画面を出したあとの空き時間に少しずつ作る。先に検索されたら残りをその場で作る
let ixAt = 0;
function indexOne(p) {
  p._hay = norm([p.title, p.sum, p.tags, p.ref, p.cat, p.design, p.doi].join(" "));
  p._hayH = low([p.title, p.sum, p.tags].join(" "));
  p._t = norm(p.title); p._g = norm(String(p.tags || ""));
}
function ensureIndex() { while (ixAt < PAPERS.length) indexOne(PAPERS[ixAt++]); }

// 読みがな（ひらがなで打っても漢字の研究が見つかる）。大きいので最初の表示のあとに読み込む
let yomiReady = false, yoAt = 0;
function ensureYomi() {
  if (!yomiReady) return;
  while (yoAt < PAPERS.length) indexYomi(PAPERS[yoAt++]);
}
function indexYomi(p) {
  const y = window.YOMI[p.id] || "";
  p._yomiC = norm(y.replace(/ /g, "")); p._yomiW = " " + norm(y.replace(/\|/g, " ")) + " ";
}
const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 30);
function warm() {
  const end = performance.now() + 8;
  while (performance.now() < end && ixAt < PAPERS.length) indexOne(PAPERS[ixAt++]);
  if (ixAt < PAPERS.length) return idle(warm);
  const s = document.createElement("script"); s.src = "yomi.js";
  s.onload = () => {
    yomiReady = !!window.YOMI; EXP.clear(); dict = null; READS = null; idle(prepare);
    if (/[ぁ-ゖ]/.test(state.q)) search();
  };
  document.head.appendChild(s);
}

// 読みがな・テーマ・コースも、空き時間に1つずつ先に作っておく（最初に開いたときに待たせない）
function prepare() {
  const end = performance.now() + 8;
  while (performance.now() < end && yoAt < PAPERS.length) indexYomi(PAPERS[yoAt++]);
  if (yoAt < PAPERS.length) return idle(prepare);
  const jobs = [themes, addThemeYomi, getDict, ...COURSES.map(c => () => coursePicks(c))];
  (function next() { const j = jobs.shift(); if (j) { j(); idle(next); } })();
}

const WORDS = new Map();
const word = raw => { let w = WORDS.get(raw); if (!w) { const s = low(raw); WORDS.set(raw, w = { raw, s, n: norm(raw), h: isHira(s) }); } return w; };
// 漢字・カタカナ・英字を含む言葉は本文で、ひらがなだけの言葉は本文のひらがなと読みがなの「単語」で探す
// （「すいみん」が「スイミング」に引っかからないように、読みは単語単位で見る）
function hit(p, w) {
  if (!w.h) return p._hay.includes(w.n);
  if (p._hayH.includes(w.s)) return true;
  if (!p._yomiW) return false;
  return p._yomiW.includes(" " + w.s + " ") || (w.s.length >= 5 && p._yomiC.includes(w.s));
}
const SYN_N = SYN_GROUPS.concat(SYN_MORE).map(g => g.map(w => ({ raw: w, n: norm(w) })));
const ALIAS_N = new Map(Object.entries(ALIAS).map(([k, v]) => [norm(k), v]));
const EXP = new Map();
let SYN_AT = null;
// 言い換えは、言葉がぴったり同じときだけ広げる（一部が同じだけで広げると、無関係な研究まで出るため）
function expandTerm(t) {
  if (EXP.has(t)) return EXP.get(t);
  if (!SYN_AT) { SYN_AT = new Map(); SYN_N.forEach(g => g.forEach(w => { if (!SYN_AT.has(w.n)) SYN_AT.set(w.n, []); SYN_AT.get(w.n).push(g); })); }
  const nt = norm(t), raw = new Set([t]), keys = [nt];
  // ひらがなで打たれたら、読みが同じキーワード（漢字）も足す：「いたみ」→「痛み」
  if (isHira(nt)) (readings().get(nt) || []).forEach(w => { raw.add(w); keys.push(norm(w)); });
  keys.forEach(k => { (ALIAS_N.get(k) || []).forEach(w => raw.add(w)); (SYN_AT.get(k) || []).forEach(g => g.forEach(w => raw.add(w.raw))); });
  const out = { t, raw: [...raw], words: [...raw].map(word) };
  EXP.set(t, out); return out;
}
// 読みがな → 言葉
let READS = null;
function readings() {
  if (READS) return READS;
  READS = new Map(); const add = (y, w) => { if (!READS.has(y)) READS.set(y, []); READS.get(y).push(w); };
  (window.YOMI_WORDS || []).forEach(([y, w]) => add(y, w)); TERMS.forEach(x => { if (!READS.has(x.y)) add(x.y, x.q); });
  return READS;
}

// 「筋トレ、朝、夜」「筋トレの前に有酸素」のような打ち方でも、知っている言葉で区切る。
// 「前・後・先」は必須にせず、順番の研究を上に出す手がかりにする
let dict = null, dmax = 0;
function getDict() {
  if (dict) return dict;
  dict = new Set();
  const add = w => { const n = word(String(w)).n; if (n.length >= 2) dict.add(n); };
  PAPERS.forEach(p => tagsOf(p).forEach(add));
  SYN_GROUPS.flat().forEach(add);
  FEATURES.forEach(f => f.terms.forEach(add));
  (window.YOMI_WORDS || []).forEach(x => add(x[1]));
  SYN_MORE.flat().forEach(add); Object.keys(ALIAS).forEach(add); TERMS.forEach(t => add(t.w));
  dmax = 0; dict.forEach(w => { if (w.length > dmax) dmax = w.length; });
  return dict;
}
const STOP = new Set(["どっち", "どちら", "どれ", "いい", "よい", "する", "したい", "やる", "ほう", "方", "ため", "とき", "時", "こと", "効果", "効く", "おすすめ", "教えて", "知りたい", "について", "やり方", "方法", "研究", "論文", "本当", "ほんと", "なに", "何", "ある", "ない", "なる", "できる", "なりたい", "いつ", "なぜ", "どう", "必要", "大事", "人", "自分", "食べ物", "飲み物"]);
const ORDER_WORDS = ["前", "後", "先", "あと", "順番", "順序", "前後"];
const ORDER_TITLE = ["先", "順番", "順序", "前後"].map(norm);
const ORDER_N = ["順番", "順序", "先", "前後", "どっち", "同日", "同じ日", "コンカレント", "併用", "→"].map(norm);
const SOLO = new Set([..."朝昼夕夜肩腰膝胸脚足腕首背尻鉄卵魚肉水塩"]); // 1文字でも意味が通る言葉
const kind = c => /[ァ-ヶー]/.test(c) ? 1 : /[A-Za-z0-9.]/.test(c) ? 2 : 0;
const found = w => { const n = word(w).n; return PAPERS.some(p => p._hay.includes(n)); };
// カタカナの言葉は、全部が知っている言葉に分かれるときだけ分ける（「フリーウエイト」を「ウエイト」にしない）
function breakUp(s, D) {
  if (!s) return [];
  for (let l = s.length; l >= 2; l--) if (D.has(norm(s.slice(0, l)))) { const r = breakUp(s.slice(l), D); if (r) return [s.slice(0, l), ...r]; }
  return null;
}
// ひらがなだけの長い文は、読みがなで区切る：「きんとれのまえにゆうさんそ」
function splitHira(tok) {
  const R = readings(), nt = norm(tok);
  if (tok.length < 5 || R.has(nt) || ALIAS_N.has(nt) || PAPERS.some(p => hit(p, word(tok)))) return [tok];
  const out = [];
  for (let i = 0; i < nt.length;) {
    let L = 0;
    for (let l = Math.min(14, nt.length - i); l >= 3; l--) { const x = nt.slice(i, i + l); if (R.has(x) || ALIAS_N.has(x)) { L = l; break; } }
    if (L) { out.push(tok.slice(i, i + L)); i += L; } else { if (/^まえに|^あとに/.test(nt.slice(i))) { out.push(nt.slice(i, i + 2) === "まえ" ? "前" : "後"); i += 3; } else i++; }
  }
  return out.some(x => x.length > 1) ? out : [tok];
}
function segment(tok) {
  const D = getDict(), nt = norm(tok);
  if (D.has(nt)) return [tok];
  if (isHira(tok)) return splitHira(tok);
  const out = []; let buf = "";
  const flush = () => {
    (buf.match(/[一-鿿々]+[ぁ-ゖ]*|[ぁ-ゖー]+|[^ぁ-ゖ一-鿿々]+/g) || []).forEach(x => {
      if (STOP.has(x) || isHira(x)) return;
      const k = (x.match(/^[一-鿿々]+/) || [""])[0];
      if (!k) { out.push(x); return; }
      if (STOP.has(k)) return;
      if (k.length === 1) { out.push(SOLO.has(k) || k === x || ORDER_WORDS.includes(k) ? k : x.slice(0, 2)); return; }
      // 「朝夜」のように、どの研究にも出てこない漢字の並びは、意味の通る1文字ずつに分ける
      if (!found(k)) { const cs = [...k].filter(c => SOLO.has(c)); if (cs.length === k.length) { out.push(...cs); return; } }
      out.push(k);
    });
    buf = "";
  };
  const mid = j => j < tok.length && kind(tok[j]) && kind(tok[j]) === kind(tok[j - 1]);
  for (let i = 0; i < tok.length;) {
    let L = 0;
    for (let l = Math.min(dmax, tok.length - i); l >= 2; l--) if (!mid(i + l) && D.has(nt.slice(i, i + l))) { L = l; break; }
    if (L) { flush(); out.push(tok.slice(i, i + L)); i += L; continue; }
    let e = i + 1; if (kind(tok[i])) while (mid(e)) e++;
    const parts = kind(tok[i]) === 1 ? breakUp(tok.slice(i, e), D) : null;
    if (parts) { flush(); out.push(...parts); } else buf += tok.slice(i, e);
    i = e;
  }
  flush();
  return out.length ? out : [tok];
}
function parseQuery(q) {
  const toks = q.normalize("NFKC").split(/[\s、。,，・\/／!?！？「」『』()（）]+/).filter(Boolean);
  const req = []; let order = false;
  toks.forEach(t => segment(t).forEach(w => {
    if (ORDER_WORDS.includes(w)) { order = true; return; }
    if (STOP.has(w)) return;
    if (/[前後]$/.test(w) && w.length > 1) order = true;
    if (!req.includes(w)) req.push(w);
  }));
  return { req, order, split: toks.length !== req.length || toks.some((t, i) => t !== req[i]) };
}
// 当たり方：タイトル3点・キーワード2点・本文1点
function termScore(p, g) {
  let best = 0;
  for (const w of g.words) {
    if (!hit(p, w)) continue;
    // 打った言葉そのものは、言い換えより少し上に
    const s = (p._t.includes(w.n) ? 3 : p._g.includes(w.n) ? 2 : 1) + (w.raw === g.t ? 0.5 : 0);
    if (s > best) best = s;
    if (best >= 3) break;
  }
  return best;
}
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hlRe = terms => terms.length ? new RegExp("(" + terms.map(reEsc).join("|") + ")", "gi") : null;
const hl = (text, re) => re ? String(text).split(re).map((x, i) => i % 2 ? `<mark>${esc(x)}</mark>` : esc(x)).join("") : esc(text);

// ===== 1行ぶんの表示 =====
const bookmark = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>`;
const dot = cat => `<i class="dot" style="--c:${CAT_COLOR[cat]}"></i>`;
function row(p, re) {
  return `<article class="row"><div class="info">${dot(p.cat)}<span>${esc(p.cat)}</span><span>${esc(p.design)}</span>${p.ev ? `<span class="ev" aria-label="研究の強さ 星${p.ev}つ">${STARS[p.ev]}</span>` : ""}${isNew(p) ? `<span class="new">新着</span>` : ""}${p.sub ? `<span class="lock">サブスク限定</span>` : ""}</div>
<h3><button class="cover" type="button" data-open="${esc(p.id)}">${hl(p.title, re)}</button></h3><p>${hl(p.sum, re)}</p>
<div class="info"><span>${p.date.slice(2).replace(/-/g, "/")}</span>${p.likes >= 0 ? `<span>いいね ${fmtN(p.likes)}</span><span>閲覧 ${fmtN(p.views)}</span>` : ""}<a href="${igUrl(p)}" target="_blank" rel="noopener">${KIND[p.kind]}を見る</a><span data-seen="${esc(p.id)}"${READ.has(p.id) ? ' class="seen"' : ""}></span></div>
<button class="fav" type="button" data-fav="${esc(p.id)}" aria-pressed="${FAV.has(p.id)}" aria-label="保存する">${bookmark}</button></article>`;
}
// 一覧：「もっと見る」は続きだけを足す（前の行は作り直さない）
function pager(list, more) {
  let items = [], re = null, at = 0;
  const add = () => {
    list.insertAdjacentHTML("beforeend", items.slice(at, at + PAGE).map(p => row(p, re)).join("")); at += PAGE;
    more.hidden = at >= items.length; more.textContent = `もっと見る（残り${items.length - at}本）`;
  };
  more.addEventListener("click", add);
  return (xs, r) => { items = xs; re = r || null; at = 0; list.textContent = ""; add(); };
}

// ===== さがす =====
const state = { q: "", cat: "", sort: "rel", shelf: "", ev: 0, sub: false, who: "" };
const WHO = { woman: /女性|女子|月経|妊/, junior: /ジュニア|子ども|子供|小学|中学|高校|思春期|ユース|10代/, senior: /高齢|シニア|マスターズ|中高年|[67]\d歳/, begin: /初心者|未経験|運動習慣のない|経験のない/, athlete: /経験者|選手|エリート|トップ|スイマー/ };
const HAS_SUB = PAPERS.some(p => p.sub);
const showList = pager($("list"), $("more"));
let homeHits = NEWEST;
const CAT_N = {}; PAPERS.forEach(p => { CAT_N[p.cat] = (CAT_N[p.cat] || 0) + 1; });
const CATS = CAT_ORDER.filter(c => CAT_N[c]);

function drawFilters() {
  const max = Math.max(...CATS.map(c => CAT_N[c]));
  $("rack").insertAdjacentHTML("beforeend", CATS.slice().sort((a, b) => CAT_N[b] - CAT_N[a]).map(c =>
    `<button class="plate" type="button" data-cat="${c}" aria-pressed="false" style="--c:${CAT_COLOR[c]};--h:${Math.round(62 + 38 * Math.sqrt(CAT_N[c] / max))}%;flex-grow:${CAT_N[c]}"><span>${c}</span><b>${CAT_N[c]}</b></button>`).join(""));
  $("chips").innerHTML = `<button class="chip" type="button" data-cat="" aria-pressed="true">すべて</button>` + CATS.map(c => `<button class="chip" type="button" data-cat="${c}" aria-pressed="false" style="--c:${CAT_COLOR[c]}"><i></i>${c}</button>`).join("")
    + (HAS_SUB ? `<button class="chip" type="button" data-sub="1" aria-pressed="false">サブスク限定</button>` : "");
}
function syncFilters() {
  document.querySelectorAll("#v-home [data-cat]").forEach(b => b.setAttribute("aria-pressed", b.dataset.cat === state.cat));
  document.querySelectorAll("#chips [data-sub]").forEach(b => b.setAttribute("aria-pressed", state.sub));
}

// 研究を読んでいる間は、上部の入力と結果を論文だけに使う。閲覧位置はこのタブ内だけ。
let reading48=false,previous48=null,position69=null;
let query48='',unfold48=false;
const page69=$('v-home'),lib69=$('library48'),bar69=document.createElement('div');
bar69.id='r69bar';bar69.hidden=true;
bar69.innerHTML='<div class="r69row"><b id="r69count" aria-live="polite"></b>'+
 '<button type="button" data-keep69="fav">保存済み</button><button type="button" data-keep69="new">未読</button>'+
 '<button type="button" id="r69filters" aria-controls="filt">絞り込み</button><button type="button" id="r69more" aria-label="研究の本棚・比較・いつもの検索など">本棚ほか</button></div>'+
 '<div id="r69applied"></div>';
lib69.prepend(bar69);
const compact69=document.createElement('button');
compact69.type='button';compact69.id='r69compact';compact69.textContent='タイトルだけ表示';compact69.setAttribute('aria-pressed','false');
$('filt').querySelector('div').append(compact69);
const more69=on=>{
 page69.classList.toggle('more69',on);
 $('r69more').setAttribute('aria-expanded',String(on));
 if($('synnote').dataset.optional69==='1')$('synnote').hidden=reading48&&!on;
};
const filters69=on=>{
 $('filt').open=on;
 $('r69filters').setAttribute('aria-expanded',String(on));
};
const sync69=()=>{
 const active=reading48;
 if(active&&$('gcShelf').parentElement!==lib69)$('libnav48').after($('gcShelf'));
 else if(!active&&$('gcShelf').parentElement===lib69)page69.querySelector('.m3say').before($('gcShelf'));
 bar69.hidden=!active;
 page69.classList.toggle('read69',active);
 $('q').placeholder=active?'論文を検索　例　筋肥大':'論文・機能を検索';
 $('q').setAttribute('aria-label',active?'研究をキーワードやDOIで検索':'論文と機能を検索');
 if(!active){more69(false);return}
 $('chips').hidden=false;
 $('homeFeat').hidden=true;
 const controls=bar69.querySelectorAll('[data-keep69]');
 for(const b of controls)b.setAttribute('aria-pressed',String(state.shelf===b.dataset.keep69));
 const labels=['who','ev','shelf','sort'].map($).filter(el=>el.selectedIndex>0).map(el=>el.selectedOptions[0].textContent);
 if(state.cat)labels.unshift(state.cat);
 if(state.sub)labels.push('サブスク限定');
 if(compact69.getAttribute('aria-pressed')==='true')labels.push('タイトルだけ');
 $('r69count').textContent=homeHits.length+'本';
 $('r69applied').innerHTML=labels.length?'<span>'+labels.map(esc).join(' ・ ')+'</span><button type="button" id="r69clear">解除</button>':'';
 $('r69filters').setAttribute('aria-expanded',String($('filt').open));
 more69(page69.classList.contains('more69')||$('watch51').open);
 const selected=$('chips').querySelector('[data-cat][aria-pressed="true"]');
 if(selected){
  const row=$('chips'),box=row.getBoundingClientRect(),pos=selected.getBoundingClientRect();
  if(pos.right>box.right||pos.left<box.left)row.scrollLeft+=pos.left-box.left;
 }
};
bar69.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const k=b.dataset.keep69;
 if(k){
  state.shelf=$('shelf').value=state.shelf===k?'':k;
  search();toTop();
 }else if(b.id==='r69clear'){
  compact69.setAttribute('aria-pressed','false');page69.classList.remove('headings69');
  clearFilters();filters69(false);toTop();
 }else if(b.id==='r69filters'){
  more69(false);$('watch51').open=false;
  filters69(!$('filt').open);
 }else if(b.id==='r69more'){
  const open=!page69.classList.contains('more69');filters69(false);
  if(!open)$('watch51').open=false;
  more69(open);
 }
});
compact69.onclick=()=>{
 const on=page69.classList.toggle('headings69');
 compact69.setAttribute('aria-pressed',String(on));sync69();
};
function quickResult48(){
 const word=state.q.trim();
 if(word!==query48){unfold48=false;query48=word}
 const h=$('homeFeat');
 const only=!reading48&&!unfold48&&!!word&&!h.hidden&&h.childElementCount>0&&!homeHits.length&&!state.cat&&!state.sub&&!state.who&&!state.ev&&!state.shelf&&state.sort==='rel';
 page69.classList.toggle('feature48',only);
 $('expand48').hidden=!only;
}
$('expand48').onclick=()=>{reading48=true;unfold48=true;search();path39.home();filters69(true)};
function library48Sync(filtered){
 const visible=reading48||filtered;
 page69.classList.toggle('reading48',visible);
 lib69.hidden=!visible;
 $('today').hidden=visible;
 $('read48').setAttribute('aria-expanded',String(visible));
 $('total').textContent=previous48?.q?'前の条件':PAPERS.length+'本';
 $('mode48').textContent=visible?'練習に戻る':previous48?'研究に戻る':'研究を読む';
 if(!visible)$('gcShelf').open=false;
 sync69();
}
function training48(){
 clearTimeout(timer);
 if(!lib69.hidden&&!page69.classList.contains('feature48')&&(reading48||homeHits.length)&&(!previous48||reading48)){
   previous48={...state};
   position69={top:reading48?scrollY:0,rows:$('list').children.length,left:$('chips').scrollLeft,tools:page69.classList.contains('more69'),filter:$('filt').open};
 }
 $('watch51').open=false;
 reading48=false;state.q=$('q').value='';clearFilters();path39.home();
}
function openPapers69(resume){
 clearTimeout(timer);
 reading48=true;
 const restore=resume&&previous48&&position69;
 if(resume&&previous48){
   Object.assign(state,previous48);$('q').value=state.q;
   for(const id of ['who','ev','shelf','sort'])$(id).value=state[id];
 }
 previous48=position69=null;
 syncFilters();search();path39.home();
 more69(!!restore?.tools);filters69(!!restore?.filter);
 if(restore){
   while(!$('more').hidden&&$('list').children.length<restore.rows){
     const n=$('list').children.length;$('more').click();if($('list').children.length===n)break;
   }
   $('chips').scrollLeft=restore.left;
 }
 scrollTo(0,restore?.top||0);
}
$('read48').addEventListener('click',()=>{
 if(!lib69.hidden){training48();scrollTo(0,0)}
 else openPapers69(true);
});
document.addEventListener('DOMContentLoaded',()=>{
 const a=document.querySelector('#v-home .applink');
 if(a)$('install48').append(a);
});
function findPapers51(state) {
  const q = state.q.trim(), notes = [];
  let base = NEWEST, re = null;
  const wr = WHO[state.who];
  if (state.cat || state.sub || state.ev || wr) base = base.filter(p => (!wr || wr.test(p.title + p.sum + p.design + p.tags)) && (!state.cat || p.cat === state.cat) && (!state.sub || p.sub) && p.ev >= state.ev);
  if (state.shelf) base = base.filter(p => state.shelf === "fav" ? FAV.has(p.id) : READ.has(p.id) === (state.shelf === "seen"));
  let list = base.map(p => ({ p, s: 0 })), ranked = false;
  const doi = q.normalize("NFKC").replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi\s*:\s*)/i, "");
  if (/^10\.\d{4,9}\/\S+$/i.test(doi)) {
    list = list.filter(({p}) => !p.sub && low(p.doi || "") === low(doi));
    notes.push("DOIが一致する研究を表示しています");
  } else if (q) {
    ensureIndex(); if (/[ぁ-ゖ]/.test(q)) ensureYomi();
    const pq = parseQuery(q), groups = pq.req.map(expandTerm);
    if (!groups.length && pq.order) { const raw = ["順番", "順序", "どっちが先", "コンカレント", "併用"]; groups.push({ t: "順番", raw, words: raw.map(word) }); }
    const scored = base.map(p => {
      let m = 0, s = 0;
      for (const g of groups) { const v = termScore(p, g); if (v) { m++; s += v; } }
      if (pq.order) s += ORDER_TITLE.some(x => p._t.includes(x)) ? 3 : ORDER_N.some(x => p._hay.includes(x)) ? 1 : 0;
      return { p, m, s };
    });
    list = groups.length ? scored.filter(x => x.m === groups.length) : scored;
    // 全部の言葉を含む研究がないときは、多く当てはまる研究を出す
    if (!list.length && groups.length >= 2) {
      const mx = scored.reduce((a, x) => Math.max(a, x.m), 0);
      if (mx) { list = scored.filter(x => x.m === mx); notes.push("すべての言葉を含む研究はなかったので、当てはまる言葉が多い研究を出しています"); }
    }
    ranked = groups.length > 0;
    re = hlRe([...new Set(groups.flatMap(g => g.raw))].sort((a, b) => b.length - a.length));
    if (pq.split && pq.req.length) notes.unshift(`「${pq.req.map(esc).join("」「")}」${pq.order ? "と、順番（前・後）" : ""}に分けて探しています`);
    else if (pq.order && !pq.req.length) notes.unshift("順番（前・後）に関係する研究を探しています");
    groups.filter(g => g.raw.length > 1 && g.t !== "順番").forEach(g => notes.push(`「${esc(g.t)}」は、${g.raw.filter(w => w !== g.t).slice(0, 5).map(esc).join("・")}${g.raw.length > 6 ? " など" : ""}でも探しています`));
  }
  const k = state.sort === "likes" || state.sort === "views" ? state.sort : "";
  if (k) { list.sort((a, b) => b.p[k] - a.p[k] || b.p.no - a.p.no); notes.push(`${asof()} 時点のInstagramの数字です（まだ数字がない投稿は最後）`); }
  else if (state.sort === "old") list.sort((a, b) => a.p.no - b.p.no);
  else if (state.sort === "rel" && ranked) list.sort((a, b) => b.s - a.s || b.p.no - a.p.no);
  return {q, list, re, notes};
}
function search() {
  const {q, list, re, notes}=findPapers51(state);
  const active = ["who","ev","shelf","sort"].map($).filter(el => el.selectedIndex > 0).map(el => el.selectedOptions[0].textContent);
  $("filterTitle").textContent = active.length ? "条件・並べ替え　" + active.join(" / ") : "しぼり込み・並べ替え";
  $("clearFilters").hidden = !(active.length || state.cat || state.sub);
  homeHits = list.map(x => x.p);
  $("count").textContent = homeHits.length + "本";
  $("hear58").hidden=!homeHits.some(p=>p&&!p.sub&&p.title&&p.sum);
  $("synnote").innerHTML = notes.join("<br>");
  $("picks").hidden = !!(q || state.shelf || state.cat || state.ev || state.sub || state.who || state.sort !== "rel"); $("want").hidden = $("today").hidden = $("picks").hidden; $("chips").hidden = !$("picks").hidden; if (!q && !$("picks").hidden && !reading48) $("filt").open = false;
  if(reading48){previous48=null;position69=null}
  library48Sync($('picks').hidden);quickResult48();
  showList(homeHits, re);
  if (!homeHits.length) $("list").innerHTML = `<div class="empty">${q ? `「${esc(q)}」に` : "この条件に"}当てはまる研究はまだありません。${near(q)}<div class="btns" style="margin-top:16px">${q ? `<button class="btn" type="button" data-copyq="「${esc(q)}」の研究を取り上げてほしいです！">リクエスト文をコピー</button><a class="btn main" href="https://ig.me/m/muscle.paper" target="_blank" rel="noopener">DMでリクエスト</a>` : ""}<button class="btn" type="button" data-reset="1">しぼり込みを全部外す</button></div></div>`;
  suggest(q);
  const related=$('related51');
  related.hidden=!q&&$('sug').hidden;
  if(related.dataset.query!==q){related.open=!!q&&!homeHits.length;related.dataset.query=q}
  related.querySelector('summary').textContent=!q?'最近の検索':[$('sug').hidden?'':'関連語',calcsFor(q).length?'計算':'',$('def').querySelector('.tooline')?.previousElementSibling?'解説':'','もちマッチョに聞く'].filter(Boolean).join(' ・ ');
  $('v-home').classList.toggle('papers51',!!q&&!!homeHits.length);
  $('synnote').dataset.optional69='';
  if(reading48){
    if($('synnote').textContent && !notes.some(n=>n.includes('すべての言葉')||n.includes('時点のInstagram'))){
      $('synnote').dataset.optional69='1';
      $('synnote').hidden=!page69.classList.contains('more69');
    }else $('synnote').hidden=false;
  }else $('synnote').hidden=false;
  watch51.sync();
}
// 打ちまちがいに近い言葉をさがす（1〜2文字ちがいまで）
function dist(a, b) {
  let r = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { let d = r[0]; r[0] = i; for (let j = 1; j <= b.length; j++) { const x = r[j]; r[j] = Math.min(r[j] + 1, r[j - 1] + 1, d + (a[i - 1] !== b[j - 1])); d = x; } }
  return r[b.length];
}
function near(q) {
  const n = norm(q).replace(/\s/g, ""); if (n.length < 3) return "別の言葉で試してください。";
  const c = new Map(); themes().list.forEach(t => { c.set(t.label, Math.min(dist(n, norm(t.label)), t.yomi ? dist(n, t.yomi) : 99)); });
  const xs = [...c].filter(x => x[1] <= (n.length >= 6 ? 2 : 1) && x[0].length >= 3).sort((a, b) => a[1] - b[1]).slice(0, 3);
  return xs.length ? `<p style="margin-top:10px">もしかして：${xs.map(x => `<button class="link" type="button" data-goq="${esc(x[0])}">${esc(x[0])}</button>`).join("　")}</p>` : "別の言葉で試すか、しぼり込みを外してください。";
}
// 検索の履歴（この端末の中だけ）。3秒そのままだった言葉を残す
let histT = 0;
function remember(q) { clearTimeout(histT); if(typeof quick44!=='undefined'&&quick44.kind(q))return; if (q.length >= 2 && homeHits.length) histT = setTimeout(() => keep("muscle-paper-hist", [q, ...load("muscle-paper-hist", []).filter(x => x !== q)].slice(0, 6)), 3000); }
// 部位の名前なら、そのメニューへ（痛みの話のときは出さない）
function partChip(q) { if (/痛|けが|ケガ|怪我|違和感/.test(q)) return ""; const x = Object.entries(PARTS).find(([, p]) => p.re.test(q)); return x ? `<a class="chip tool" href="#menu-${x[0]}">${x[1].n}のメニューを作る</a>` : ""; }
// 打っている言葉に近いテーマを出す
function suggest(q) {
  const box = $("sug"), n = norm(q).replace(/\s/g, "");
  const def = $("def"), w = n && TERMS.find(t => t.n === n || t.y === n || norm(t.q) === n);
  const cs = calcsFor(q).slice(0, 3); def.innerHTML = (w ? termBox(w) : "") + (q ? `<div class="wraps tooline">${partChip(q)}${cs.map(calcChip).join("")}<button class="chip tool" type="button" data-toask="${esc(q)}">もちマッチョに聞く</button></div>` : ""); remember(q);
  if (!n) { const h = load("muscle-paper-hist", []); box.innerHTML = h.length ? `<span class="note lead">最近の検索</span>` + h.map(x => `<button class="chip" type="button" data-goq="${esc(x)}">${esc(x)}</button>`).join("") : ""; box.hidden = !h.length; return; }
  const hits = [];
  for (const t of themes().list) {
    const i = t.key.includes(n) ? (t.key.startsWith(n) ? 0 : 1) : n.length >= 2 && (t.yomi || "").startsWith(n) ? 0 : n.includes(t.key) ? 1 : -1;
    if (i >= 0) hits.push({ t, i });
  }
  hits.sort((a, b) => a.i - b.i || b.t.papers.length - a.t.papers.length);
  box.innerHTML = hits.slice(0, 6).map(x => themeChip(x.t)).join("");
  box.hidden = !hits.length;
}
// 結果が変わったら、一覧の先頭が見える位置に戻す
function toTop() { const y = $("bar").offsetTop; const top = $("v-home").querySelector(".hero").offsetHeight; if (scrollY > top) scrollTo(0, Math.min(y, top)); }

let timer = 0;
$("q").addEventListener("input", e => { state.q = e.target.value; if(reading48){more69(false);$('watch51').open=false;filters69(false)} clearTimeout(timer); timer = setTimeout(() => { search(); toTop(); }, 160); });
$("q").addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { clearTimeout(timer); search(); toTop(); e.target.blur(); } });
$("shelf").onchange = e => { state.shelf = e.target.value; search(); };
function clearFilters() {
  Object.assign(state, { cat:"", sub:false, ev:0, who:"", shelf:"", sort:"rel" });
  for (const id of ["who","ev","shelf","sort"]) $(id).value = state[id];
  syncFilters(); search();
}
$("clearFilters").onclick = clearFilters;
$("sort").addEventListener("change", e => { state.sort = e.target.value; search(); });
$("who").addEventListener("change", e => { state.who = e.target.value; search(); });
$("ev").addEventListener("change", e => { state.ev = +e.target.value; search(); });

function drawPicks() {
  // 今日の1本：日付で決まるので、その日はだれが見ても同じ
  const d = new Date(), day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const pool = PAPERS.filter(p => !p.sub && p.sum && p.ev && p.likes >= 20);
  const today = pool.length ? pool[(day * 7919) % pool.length] : NEWEST[0];
  const hot = PAPERS.filter(isNew).sort((a, b) => b.views - a.views)[0];
  const one = (lbl, p) => `<div class="pick"><small>${lbl}</small><h3><button class="cover" type="button" data-open="${esc(p.id)}">${esc(p.title)}</button></h3><p>${esc(p.sum)}</p></div>`;
  $("picks").innerHTML = mamePick() + one("今日の1本", today) + (hot && hot.views > 0 ? one(`最近1週間でいちばん見られた（閲覧 ${fmtN(hot.views)}）`, hot) : "");
}

// ===== テーマ（キーワードごとのまとめ） =====
const MAP_SKIP_N = new Set(MAP_SKIP.map(norm));
let TH = null;
const hash36 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
function themes() {
  if (TH) return TH;
  // 言い換えグループは1つの言葉にまとめる（いちばんよく使われている言葉で表示）
  const canon = new Map(); SYN_N.forEach(g => g.forEach(w => canon.set(w.n, g[0].n)));
  canon.set(norm("ベータアラニン"), norm("β-アラニン"));
  const by = new Map();
  PAPERS.forEach(p => {
    const mine = new Set();
    tagsOf(p).forEach(w => {
      const n = word(w).n, key = canon.get(n) || n;
      let t = by.get(key); if (!t) by.set(key, t = { key, papers: [], freq: new Map() });
      t.freq.set(w, (t.freq.get(w) || 0) + 1);
      if (!mine.has(key)) { mine.add(key); t.papers.push(p); }
    });
    p._keys = [...mine];
  });
  const list = [], slug = new Map();
  by.forEach(t => {
    if (t.papers.length < 2) return;
    t.label = [...t.freq].sort((a, b) => b[1] - a[1])[0][0]; t.slug = "t-" + hash36(t.key);
    const c = {}; t.papers.forEach(p => { c[p.cat] = (c[p.cat] || 0) + 1; });
    t.cat = Object.keys(c).sort((a, b) => c[b] - c[a])[0];
    list.push(t); slug.set(t.slug, t);
  });
  return TH = { by, list, slug };
}
function addThemeYomi() {
  const y = new Map((window.YOMI_WORDS || []).map(([k, w]) => [norm(w), k]));
  themes().list.forEach(t => { t.yomi = y.get(norm(t.label)) || y.get(t.key) || ""; });
}
const themeChip = t => `<a class="chip" href="#${t.slug}" style="--c:${CAT_COLOR[t.cat]}"><i></i>${esc(t.label)}<small>${t.papers.length}</small></a>`;
const progress = ps => { const n = ps.filter(p => READ.has(p.id)).length; return { n, html: `<div class="prog" aria-hidden="true"><i style="width:${ps.length ? n / ps.length * 100 : 0}%"></i></div>` }; };

let themeDrawn = false;
function drawTheme() {
  ensureIndex();
  $("courses").innerHTML = COURSES.map(c => {
    const ps = coursePicks(c).map(x => x.p), g = progress(ps);
    return `<div class="pick"><h3><a class="cover" href="#c-${c.key}" style="color:inherit;text-decoration:none">${esc(c.name)}</a></h3><p>${esc(c.desc)}</p>${g.html}<small style="margin:6px 0 0">${g.n ? `${ps.length}本中 ${g.n}本見た` : `${ps.length}本`}</small></div>`;
  }).join("");
  if (themeDrawn) return; themeDrawn = true;
  $("feats").innerHTML = FEATURES.map(f => `<a class="chip" href="#f-${f.key}">${esc(f.name)}</a>`).join("");
  const T = themes();
  $("map").innerHTML = CATS.map(c => {
    const ks = T.list.filter(t => t.cat === c && t.papers.length >= 3 && !MAP_SKIP_N.has(t.key)).sort((a, b) => b.papers.length - a.papers.length).slice(0, 16);
    return ks.length ? `<div class="cloud" style="--c:${CAT_COLOR[c]}"><h3>${dot(c)}${c}</h3><div class="wraps">${ks.map(themeChip).join("")}</div></div>` : "";
  }).join("");
}

// ===== まとめのページ（テーマ・コース・特集・診断結果） =====
function openPage(title, desc, body, share, papers, back = /^(calc|dict|n-|app)/.test(share) ? ["#more", "ぜんぶのメニューへ"] : ["#theme", "テーマ一覧へ"]) {
  back = tyBack(back, share);
  const v = $("v-page");
  v.innerHTML = `<div class="top"><div class="in"><div class="topgo"><a class="link" href="${back[0]}">${back[1]}</a><button class="link" type="button" data-copy="${esc(share)}">リンクをコピー</button></div><h1 class="name">${esc(title)}</h1><p>${desc}</p></div></div><div class="in">${body}${papers ? `<div class="sec"><h2>ぜんぶ見る（${papers.length}本）</h2><div class="list" id="plist"></div><button class="btn more" id="pmore" type="button" hidden></button></div>` : ""}</div>`;
  if (papers) pager($("plist"), $("pmore"))(papers);
  show("page");
}
function openTheme(t) {
  const ps = t.papers.slice().reverse(), T = themes();
  const kinds = [[3, "★★★ まとめ研究"], [2, "★★ 比較試験"], [1, "★ 実験・観察"], [0, "星なし 解説など"]].map(([e, l]) => [l, ps.filter(p => p.ev === e).length]);
  const max = Math.max(...kinds.map(k => k[1]));
  // まず読む3本：タイトルで扱っている研究を先に、研究の強さ→いいね数の順
  ensureIndex();
  const w = word(t.label).n, inT = p => p._t.includes(w) || p._t.includes(t.key) ? 1 : 0;
  const first = ps.filter(p => !p.sub).sort((a, b) => inT(b) - inT(a) || b.ev - a.ev || b.likes - a.likes).slice(0, 3);
  const co = new Map(); ps.forEach(p => p._keys.forEach(k => { if (k !== t.key && !MAP_SKIP_N.has(k)) co.set(k, (co.get(k) || 0) + 1); }));
  const near = [...co].filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).map(x => T.by.get(x[0])).filter(x => x && x.slug).slice(0, 10);
  openPage(t.label, `${ps.length}本の研究・解説があります。`,
    `<div class="sec"><h2>どんな研究がある？</h2><div class="bars" style="--c:${CAT_COLOR[t.cat]}">${kinds.map(([l, n]) => `<div><span>${l}</span><span>${n ? `<i style="width:${n / max * 100}%"></i>` : ""}</span><b>${n}本</b></div>`).join("")}</div><button class="link" type="button" data-gloss="">★の意味</button></div>
    ${ps.length > 4 ? `<div class="sec"><h2>まず読む3本</h2><p class="note">テーマとの近さ、研究の強さ、いいね数で選んでいます。</p><div class="list">${first.map(p => row(p)).join("")}</div></div>` : ""}
    ${near.length ? `<div class="sec"><h2>近いテーマ</h2><div class="wraps">${near.map(themeChip).join("")}</div></div>` : ""}`, t.slug, ps);
}
function openFeature(f) {
  ensureIndex(); const ts = f.terms.map(norm);
  openPage(f.name, esc(f.desc), "", "f-" + f.key, NEWEST.filter(p => ts.some(t => p._hay.includes(t))));
}
function openCourse(c) {
  const xs = coursePicks(c), g = progress(xs.map(x => x.p));
  openPage(c.name, esc(c.desc) + (g.n ? `<br>${xs.length}本中 ${g.n}本見ました。` : ""),
    `<div class="sec">${xs.map((x, i) => `<div class="step"><b>${i + 1}. ${esc(x.st.lbl)}</b>${row(x.p)}</div>`).join("")}${c.diag ? `<div class="btns" style="margin-top:20px"><button class="btn" type="button" data-diag="1">もう一度診断する</button></div>` : ""}</div>`, "c-" + c.key);
}
// 各ステップの言葉にいちばん当てはまる研究を1本ずつ選ぶ（同点なら人気の順）。pin があればその投稿を使う
function coursePicks(c) {
  if (c._picks) return c._picks;
  ensureIndex();
  const used = new Set();
  return c._picks = c.steps.map(st => {
    if (st.pin || st.pinT) { const p = st.pin ? BY_ID.get(st.pin) : PAPERS.find(x => x.title === st.pinT); if (p) { used.add(p.id); return { st, p }; } }
    if (!st.terms) return null;
    const ws = st.terms.map(word); let best = null;
    PAPERS.forEach(p => {
      if (p.sub || used.has(p.id)) return;
      let s = 0; ws.forEach(w => { if (hit(p, w)) s += p._t.includes(w.n) ? 3 : p._g.includes(w.n) ? 2 : 1; });
      if (s && (!best || s > best.s || (s === best.s && (p.likes > best.p.likes || (p.likes === best.p.likes && p.no > best.p.no))))) best = { p, s };
    });
    if (!best) return null;
    used.add(best.p.id); return { st, p: best.p };
  }).filter(Boolean);
}
const DIAG_CACHE = new Map();
function makeDiag(key) {
  if (DIAG_CACHE.has(key)) return DIAG_CACHE.get(key);
  const [, sport, goal, level] = key.split("-");
  if (!TYPE_NAME[sport] || !DIAG_TERMS[goal] || !LEVEL_RE[level]) return null;
  ensureIndex();
  const ws = DIAG_TERMS[goal].map(word), main = sport === "swim" ? "水泳" : sport === "gym" ? "筋トレ" : "", other = sport === "swim" ? "筋トレ" : sport === "gym" ? "水泳" : "";
  const scored = [];
  PAPERS.forEach(p => {
    if (p.sub || (other && p.cat === other)) return;
    let g = 0; ws.forEach(w => { if (hit(p, w)) g += p._t.includes(w.n) ? 3 : 1; });
    if (g) scored.push({ p, s: g * 2 + (main && p.cat === main ? 4 : 0) + (LEVEL_RE[level].test(p.title + p.sum + p.tags) ? 3 : 0) + p.ev });
  });
  scored.sort((a, b) => b.s - a.s || b.p.likes - a.p.likes || b.p.no - a.p.no);
  // 同じ分野ばかりにならないように、1分野最大5本
  const picks = [], per = {};
  for (const o of scored) { if (picks.length >= 10) break; if ((per[o.p.cat] || 0) >= 5) continue; per[o.p.cat] = (per[o.p.cat] || 0) + 1; picks.push(o.p); }
  const lab = (k, v) => DIAG[k].find(x => x[0] === v)[1];
  const c = { key, diag: true, name: `あなたは「${TYPE_NAME[sport][goal]}」タイプ`, desc: `${lab("sport", sport)}・${lab("goal", goal)}・${lab("level", level)}のあなたに合いそうな研究を${picks.length}本選びました。`, _picks: picks.map(p => ({ st: { lbl: p.cat + "の研究" }, p })) };
  DIAG_CACHE.set(key, c); return c;
}
const getCourse = key => COURSES.find(x => x.key === key) || (key.startsWith("d-") ? makeDiag(key) : null);

// ===== 研究のくわしい画面 =====
const sheet = $("sheet");
function related(p, n) {
  themes(); const mine = new Set(p._keys);
  return PAPERS.filter(x => x !== p).map(x => { let s = 0; x._keys.forEach(k => { if (mine.has(k)) s += 2; }); if (s && x.cat === p.cat) s++; return { x, s }; })
    .filter(o => o.s).sort((a, b) => b.s - a.s || b.x.likes - a.x.likes || b.x.no - a.x.no).slice(0, n).map(o => o.x);
}
// DOIがない投稿は、参考文献の英語部分（著者名・年・雑誌名）で論文を検索できるようにする
function scholarQuery(ref) {
  const q = String(ref || "").split(/[／/]/)[0].replace(/[^\x20-\x7EÀ-ɏ]+/g, " ").replace(/\bet al\.?/g, " ").replace(/[(),.]/g, " ").replace(/\s+/g, " ").trim();
  const extra = q.replace(/[A-Z][a-zà-ž-]+ [A-Z]{1,3}\b/, "").match(/[A-Za-z]{3,}/g) || [];
  return /[A-Z][a-zà-ž]+ [A-Z]{1,3}\b/.test(q) && (/\b(19|20)\d{2}\b/.test(q) || extra.length) ? q : "";
}
const favText = id => FAV.has(id) ? "保存済み" : "保存する";
function drawPaper(p) {
  const g = GLOSS.find(x => x.k === p.gk), T = themes(), sq = p.doi ? "" : scholarQuery(p.ref);
  const tags = [...new Set(p._keys)].map(k => T.by.get(k)).filter(t => t && t.slug);
  sheet.innerHTML = `<div class="sheet"><header><span class="info">${dot(p.cat)}${esc(p.cat)}・${p.date.replace(/-/g, "/")}・${p.no}本目</span><button class="x" type="button" data-close="1" aria-label="閉じる">×</button></header>
  <h2 tabindex="-1" id="ptitle">${esc(p.title)}</h2><p class="big">${esc(p.sum)}</p>
  ${p.sub ? `<div class="why">結果のくわしい数値と参考文献は、Instagramのサブスクリプション限定で公開しています。</div>` : `<div class="why"><b>${esc(p.design)} ${p.ev ? `<span class="ev">${STARS[p.ev]}</span>` : ""}</b>${g ? `<span>${esc(g.d)}</span>` : ""}</div>`}
  <div class="btns"><a class="btn main" href="${igUrl(p)}" target="_blank" rel="noopener">${p.sub ? "サブスクで読む" : `${KIND[p.kind]}で解説を見る`}</a><button class="btn" type="button" data-fav="${esc(p.id)}" data-txt="1" aria-pressed="${FAV.has(p.id)}">${favText(p.id)}</button><button class="btn" type="button" data-copy="${esc(slugOf(p))}">リンクをコピー</button>${p.sub ? "" : `<button class="btn" type="button" data-card="${esc(p.id)}">画像カードを作る</button>`}</div>
  ${!p.sub&&p.sum&&typeof shelf42!=="undefined"?shelf42.link(p):""}${!p.sub&&p.sum?`<button type="button" id="play58Detail" data-tools="listen58" data-paper58="${esc(p.id)}">要約を聴く</button>`:""}
  ${!p.sub&&p.sum?`<button type="button" class="link l38jump" data-tools="learn38" data-seed38="${esc(p.id)}">この研究を見比べる・練習に生かす ›</button>`:""}
  ${p.ref && !p.sub ? `<div class="ref"><b>参考文献</b><br>${esc(p.ref)}${p.doi ? `<br>DOI ${esc(p.doi)}` : ""}</div><div class="btns">${p.doi ? `<a class="btn" href="https://doi.org/${esc(encodeURI(p.doi))}" target="_blank" rel="noopener">元の論文を開く</a>` : sq ? `<a class="btn" href="https://scholar.google.com/scholar?q=${encodeURIComponent(sq)}" target="_blank" rel="noopener">論文を探す</a>` : ""}<button class="btn" type="button" data-cite="${esc(p.id)}">参考文献をコピー</button></div>` : ""}
  ${(ts => ts.length ? `<div><h3>この研究に出てくる言葉</h3>${ts.map(t => termBox(t)).join("")}</div>` : "")(termsIn(p.title + " " + p.sum + " " + p.tags, 5))}
  ${(cs => cs.length ? `<div><h3 style="margin-bottom:8px">自分の数字で計算する</h3><div class="wraps">${cs.map(calcChip).join("")}</div></div>` : "")(CALCS.filter(c => c.src.includes(p.id)))}
  ${p.likes >= 0 ? `<p class="note">いいね ${fmtN(p.likes)}・閲覧 ${fmtN(p.views)}（${asof()} 時点）</p>` : ""}
  ${tags.length ? `<div><h3 style="margin-bottom:8px">この研究のテーマ</h3><div class="wraps">${tags.map(themeChip).join("")}</div></div>` : ""}
  <div><h3>近い研究</h3><div class="list">${related(p, 5).map(x => row(x)).join("")}</div></div></div>`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0; $("ptitle").focus({ preventScroll: true });
  pull(READ, "muscle-paper-read"); READ.delete(p.id); READ.add(p.id); keep("muscle-paper-read", [...READ]); markDay();
  document.querySelectorAll(`[data-seen="${CSS.escape(p.id)}"]`).forEach(x => { x.className = "seen"; });
}
function openGloss(k) {
  sheet.innerHTML = `<div class="sheet"><header><b>★の意味</b><button class="x" type="button" data-close="1" aria-label="閉じる">×</button></header><p>★は研究のやり方だけで決めた目安です。同じ★でも、人数や研究の質で信頼度は変わります。くわしくは元の論文を見てください。</p>${GLOSS.map(g => `<div class="why${g.k === k ? " on" : ""}"><b>${esc(g.k)} <span class="ev">${g.ev ? STARS[g.ev] : "★なし"}</span></b><span>${esc(g.d)}</span></div>`).join("")}</div>`;
  sheet.showModal(); sheet.scrollTop = 0;
}
// 閉じる：研究を開いていたときは、アドレスも元の画面のものに戻す
let baseHash = "";
function closeSheet() {
  if (sheet.open) sheet.close();
  if (location.hash.startsWith("#p-")) try { history.replaceState(null, "", baseHash ? "#" + baseHash : location.pathname + location.search); } catch (e) {}
  if (view === "saved") drawSaved();
}
sheet.addEventListener("close", () => { if (state.shelf) search(); });
sheet.addEventListener("cancel", e => { e.preventDefault(); closeSheet(); });
sheet.addEventListener("click", e => { if (e.target === sheet) closeSheet(); });

// ===== 保存 =====
let libraryQuery = "", libraryOrder = "saved";
function filterLibrary() {
  const words = norm(libraryQuery).trim().split(/\s+/);
  const papers = [...FAV].reverse().map(id => BY_ID.get(id)).filter(Boolean);
  const hits = papers.filter(p => {
    const text = norm([p.title,p.sum,p.cat,p.tags,p.design,...(p.sub ? [] : [p.ref,p.doi])].join(" "));
    return words.every(w => text.includes(w));
  });
  if (libraryOrder === "date") hits.sort((a,b) => b.no - a.no);
  if (libraryOrder === "stars") hits.sort((a,b) => b.ev - a.ev);
  $("libraryCount").textContent = hits.length + " / " + papers.length + "本";
  $("libraryList").innerHTML = hits.length ? hits.map(p => row(p)).join("") : '<p class="note">該当する研究がありません。別の言葉で試してください。</p>';
  $("libraryCopy").disabled = !hits.length;
  $("libraryCopy").onclick = e => copyText(hits.map(p => ["・" + p.title, !p.sub && p.ref, !p.sub && p.doi && "https://doi.org/" + p.doi, igUrl(p)].filter(Boolean).join("\n")).join("\n\n"), e.currentTarget);
}
function drawSaved() {
  // 「記録の引き継ぎ」（#move）では、引き継ぎだけを出す
  const mv = baseHash === "move"; $("v-saved").classList.toggle("moving", mv); $("svH").className = mv ? "name" : ""; $("svH").textContent = mv ? "記録の引き継ぎ" : "保存した研究"; $("svUp").href = mv ? "#more-rec" : "#more-read"; $("svUp").textContent = mv ? "「記録」へ" : "「研究を読む」へ";
  const favs = [...FAV].map(id => BY_ID.get(id)).filter(Boolean).reverse(), seen = [...READ].map(id => BY_ID.get(id)).filter(p => p && !FAV.has(p.id)).reverse().slice(0, 10);
  $("readinfo").textContent = `${PAPERS.length}本中 ${[...READ].filter(id => BY_ID.has(id)).length}本見ました。記録はこの端末の中だけに残ります。`;
  if (mv) $("readinfo").textContent = "新しいスマホやブラウザへ、記録をまるごと移せます。";
  $("savedBox").innerHTML = (mv||typeof learn38==='undefined'?'':learn38.portal()+(typeof shelf42==='undefined'?'':shelf42.link())) + '<a class="btn" id="jumpBackup" href="#recordTransfer">記録の引き継ぎへ</a>' + barbell() + (favs.length ? `<div class="sec"><h2>保存した${favs.length}本</h2><button class="btn" type="button" data-copyfav="1">リストをコピー</button><div id="libraryTools" class="fields">
    <input type="search" id="libraryQuery" aria-label="保存した研究を検索" placeholder="題名・著者・DOIで検索">
    <select id="libraryOrder" aria-label="保存した研究の並び順"><option value="saved">保存した順（新しい順）</option><option value="date">投稿日が新しい順</option><option value="stars">★が多い順</option></select>
    <div class="btns"><span class="note" role="status" id="libraryCount"></span><button type="button" class="btn" id="libraryCopy">検索結果を文献付きでコピー</button></div></div><div class="list" id="libraryList"></div></div>`
    : `<div class="empty">まだ保存した研究はありません。研究の右上にあるしおりを押すと、ここに集まります。<br><br><a class="btn main" href="#home">研究をさがす</a></div>`)
    + (seen.length ? `<div class="sec"><h2>最近見た研究</h2><div class="list">${seen.map(p => row(p)).join("")}</div></div>` : "") + moveBox();
  $("jumpBackup").onclick = e => { e.preventDefault(); $("recordTransfer").scrollIntoView(); };
  if (favs.length) {
    $("libraryQuery").value = libraryQuery;
    $("libraryOrder").value = libraryOrder;
    $("libraryQuery").oninput = e => { libraryQuery = e.target.value; filterLibrary(); };
    $("libraryOrder").onchange = e => { libraryOrder = e.target.value; filterLibrary(); };
    filterLibrary();
  } else libraryQuery = "";
  if (!canKeep()) $("savedBox").insertAdjacentHTML("afterbegin", `<div class="sec"><div class="why on"><b>この画面では、記録が残りません</b><span>プライベートモードなどで、保存が止められています。SafariやChromeでひらき直してください。</span></div></div>`);
}
function toggleFav(id) {
  pull(FAV, "muscle-paper-fav"); const on = !FAV.has(id), before = [...FAV];
  if (on) FAV.add(id); else FAV.delete(id);
  if (!keep("muscle-paper-fav", [...FAV])) {
    FAV.clear(); before.forEach(x => FAV.add(x)); return;
  }
  if (!sheet.open && view === "saved") drawSaved();
  if (!sheet.open && state.shelf === "fav") search();
  else if ($("watch51").open) watch51.sync();
  document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach(b => { b.setAttribute("aria-pressed", FAV.has(id)); if (b.dataset.txt) b.textContent = favText(id); });
}
async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text); const t = btn.textContent; btn.textContent = "コピーしました"; setTimeout(() => { btn.textContent = t; }, 1600); return true; }
  catch (e) { const i = document.createElement("input"); i.className = "copyfall"; i.readOnly = true; i.value = text; i.setAttribute("aria-label", "コピーする文字"); btn.replaceWith(i); i.focus(); i.select(); return false; }
}

// ===== クイズと診断 =====
// 「はい／いいえ」で予想できる題名の研究から5問。答えは一言まとめで確かめて、当たったかを自分でつける
const QUIZ_N = 5;
const NOT_YN = /とは[？?]|理由|ポイント|方法|どこ|どれ|何|なに|いつ|どっち|どちら|どう|なぜ|誰|どんな|どの|いくつ|くらい|ぐらい|、.+？.+？/;
const Q = { list: [], i: 0, ok: 0, guess: null };
const who = t => `<div class="who"><img src="mochi.png" alt="" width="56" height="56"><span>${t}</span></div>`;
const playBox = h => { $("playBox").innerHTML = `<div class="play">${h}</div>`; };
function drawPlay() {
  const r = load("muscle-paper-quiz", { n: 0, ok: 0 });
  $("playBox").innerHTML = `<div class="cards"><div class="play">${who("もちマッチョのクイズ")}<h2>研究の結果、予想できる？</h2><p>${QUIZ_N}問です。${r.n ? `これまで${r.n}問中${r.ok}問当たりました。` : ""}</p><button class="btn main" type="button" data-quiz="start">はじめる</button></div>
  <div class="play">${who("用語クイズ")}<h2>この説明、何の言葉？</h2><p>4択で5問です。</p><button class="btn main" type="button" data-tquiz="start">はじめる</button></div>
  <div class="play">${who("研究診断")}<h2>自分に合う研究を10本選ぶ</h2><p>3つの質問に答えるだけです。</p><button class="btn main" type="button" data-diag="1">診断する</button></div>
  <div class="play">${who("おまかせ")}<h2>ランダムで1本</h2><p>まだ見ていない研究から選びます。</p><button class="btn main" type="button" data-random="1">引いてみる</button></div></div>`;
}
function startQuiz() {
  const all = PAPERS.filter(p => !p.sub && /[？?]$/.test(p.title) && !NOT_YN.test(p.title) && p.sum && p.likes >= 10);
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  Q.list = all.slice(0, QUIZ_N); Q.i = 0; Q.ok = 0; Q.guess = null; drawQuiz();
}
function drawQuiz() {
  const n = Q.list.length;
  if (Q.i >= n) {
    const rank = Q.ok === n ? "論文マスター！" : Q.ok >= n - 1 ? "かなりの研究通" : Q.ok >= Math.ceil(n / 2) ? "いい線いってる" : "伸びしろたっぷり";
    return playBox(`${who("結果発表")}<div class="score">${Q.ok}/${n}</div><h2>${rank}</h2><p>研究の結果は、思っていたのと違うことがよくあるよ。</p><div class="btns"><button class="btn main" type="button" data-quiz="start">もう一回</button><button class="btn" type="button" data-quiz="share">結果をコピー</button><button class="btn" type="button" data-quiz="end">おわる</button></div>`);
  }
  const p = Q.list[Q.i], head = `${who(`${n}問中 ${Q.i + 1}問目`)}<h2>${esc(p.title)}</h2>`;
  if (Q.guess === null) playBox(`${head}<div class="opts">${[["はい", "はい、そうなる"], ["いいえ", "いいえ、そうならない"], ["条件しだい", "条件しだい"]].map(([v, l]) => `<button class="btn" type="button" data-guess="${v}">${l}</button>`).join("")}</div>`);
  else playBox(`${head}<div class="ans"><p class="note">あなたの予想：${esc(Q.guess)}</p><b>研究の結果</b><p>${esc(p.sum)}</p><button class="link" type="button" data-open="${esc(p.id)}">くわしく見る</button></div><p>予想は当たってた？</p><div class="btns"><button class="btn main" type="button" data-quiz="hit">当たった</button><button class="btn" type="button" data-quiz="miss">外れた</button></div>`);
}
function quizDo(a, b) {
  if (a === "start") return startQuiz();
  if (a === "end") { if (["#quiz", "#termquiz"].includes(location.hash)) location.hash = "play"; else drawPlay(); return; }
  if (a === "share") return copyText(`マッスル論文クイズで${Q.list.length}問中${Q.ok}問当たった！ #マッスル論文チャンネル\n${BASE_URL}#quiz`, b);
  const r = load("muscle-paper-quiz", { n: 0, ok: 0 }); r.n++; if (a === "hit") { Q.ok++; r.ok++; } keep("muscle-paper-quiz", r);
  Q.i++; Q.guess = null; drawQuiz();
}
const DQ = [["sport", "ふだん何をしてる？"], ["goal", "いちばんの目的は？"], ["level", "いまのレベルは？"]];
let dans = [];
function drawDiag() {
  const i = dans.length;
  if (i >= 3) { const h = "c-d-" + dans.join("-"); dans = []; location.hash = h; return; }
  playBox(`${who(`質問 ${i + 1} / 3`)}<h2>${DQ[i][1]}</h2><div class="opts">${DIAG[DQ[i][0]].map(([v, l]) => `<button class="btn" type="button" data-dans="${v}">${esc(l)}</button>`).join("")}</div>`);
}

// ===== もちマッチョ：データベースの中の研究だけを組み合わせて答える（AIは使わない） =====
let VOCAB = null; const DF = new Map(), RAW = new Map();
const ASK_SWIM_RE = /水泳|泳|スイム|スイマー|競泳|クロール|自由形|平泳ぎ|背泳ぎ|バタフライ|バッタ|ドルフィン|バサロ|けのび|ターン|プール|ストリームライン|ストローク|メドレー|飛び込み|スタート台?|招集|短水路|長水路|水球|息継ぎ|息つぎ|キック|バタ足|陸トレ|ドライランド|テーパ|レース|試合|大会|\d+\s*m\b/i;
const ASK_SWIM_TITLE = /水泳|泳|スイマー|競泳|プール|ドルフィン|クロール|自由形|バタフライ|平泳ぎ|背泳ぎ|ターン|けのび|ストリームライン|ストローク|招集所|飛び込み/;
const askFemOnly = p => (/^(?:女性|女子)/.test(p.title) && !/男性|男子/.test(p.title)) || /生理周期|月経|妊娠|授乳/.test(p.title);
const askMaleOnly = p => /^(?:男性|男子)/.test(p.title) && !/女性|女子/.test(p.title);
// 2文字のかなタグが別の語の中に偶然含まれる誤爆（「ロウ」∈「ロウソク」、「オフ」∈「おふろ」、「うつ」∈「うつ伏せ」）を防ぐ
function askVocabHit(qRaw, nq, w) {
  const idx = nq.indexOf(w.n);
  if (idx < 0) return false;
  if (w.raw === "うつ" && /うつ伏/.test(qRaw) && !/(?:^|[^ぁ-ゖァ-ヶ一-鿿])うつ(?!伏)/.test(qRaw)) return false;
  if (w.n.length === 2 && /^[ぁ-ゖー]+$/.test(w.n)) {
    const isKata = /^[ァ-ヶー]+$/.test(w.raw);
    const prev = idx > 0 ? qRaw[idx - 1] : "", next = idx + w.n.length < qRaw.length ? qRaw[idx + w.n.length] : "";
    if (isKata) {
      if (/[ァ-ヶー]/.test(prev) || /[ァ-ヶー]/.test(next)) return false;
      // カタカナ語がひらがな文の一部に紛れる誤爆（例：「オフ」∈「おふろ」）を防ぐ
      if (!qRaw.includes(w.raw) && (/[ぁ-ゖー]/.test(prev) || /[ぁ-ゖー]/.test(next))) return false;
    } else if (/[ぁ-ゖー]/.test(prev) && /[ぁ-ゖー]/.test(next)) {
      return false;
    }
  }
  return true;
}
const idf = t => { if (!DF.has(t)) { let d = 0; PAPERS.forEach(p => { if (p._hay.includes(t)) d++; }); DF.set(t, d ? Math.log(PAPERS.length / (1 + d)) + 0.2 : 0); } return DF.get(t); };
function answer(q) {
  ensureIndex();
  if (!VOCAB) VOCAB = [...new Set(PAPERS.flatMap(tagsOf))].map(word).filter(w => w.n.length >= 2);
  const qRaw = q.normalize("NFKC"), nq = norm(qRaw), terms = new Set();
  const add = raw => { const n = word(raw).n; terms.add(n); if (!RAW.has(n)) RAW.set(n, raw); };
  VOCAB.forEach(w => { if (askVocabHit(qRaw, nq, w)) add(w.raw); });
  ALIAS_N.forEach((ws, k) => { if (k.length >= 3 && nq.includes(k) && !(word(ws[0]).n === k && idf(k) === 0)) ws.forEach(add); });
  ASK_SYN.forEach(([re, ws]) => { if (re.test(qRaw)) ws.forEach(add); });
  SYN_N.forEach(g => { if (g.some(w => w.n.length >= 2 && askVocabHit(qRaw, nq, w))) g.forEach(w => add(w.raw)); });
  (window.YOMI_WORDS || []).forEach(([y, w]) => { if (nq.includes(y)) add(w); });
  [...terms].forEach(t => SYN_N.forEach(g => { if (g.some(w => w.n === t)) g.forEach(w => add(w.raw)); }));
  const useful = [...terms].filter(t => idf(t) > 0.8);
  if (!useful.length) return null;
  const wantSwim = ASK_SWIM_RE.test(qRaw);
  const wantFem = /女性|女子|生理|月経|妊娠|授乳|産後/.test(qRaw);
  const wantMale = /男性|男子|メンズ|(?:^|[\s、。])男(?:だよ|です|だ|の|で|向け|性|$)|女(?:性|子)?じゃ(?:ない|なく)/.test(qRaw);
  const sexMode = wantFem && !wantMale ? "female" : wantMale && !wantFem ? "male" : (typeof CTX === "object" && CTX && CTX.sex) || "";
  const hitPaper = (p, t) => t === "うつ" ? /(?:^|[^ぁ-ゖ一-鿿])うつ(?!伏)/.test(p._hay) : p._hay.includes(t);
  let scored = PAPERS.map(p => {
    if (sexMode === "male" && !wantFem && askFemOnly(p)) return null;
    let s = 0; const h = [];
    useful.forEach(t => { if (hitPaper(p, t)) { s += idf(t) * (p._t.includes(t) ? 1.6 : 1); h.push(t); } });
    if (s <= 0) return null;
    const isSwim = p.cat === "水泳" || ASK_SWIM_TITLE.test(p.title);
    if (sexMode === "female" && !wantMale && askMaleOnly(p)) s *= 0.45;
    return { p, s, h, isSwim };
  }).filter(Boolean);
  // 水泳の話題でない質問に水泳論文が混ざる誤爆を防ぐ
  const hasNonSwim = scored.some(x => !x.isSwim);
  if (!wantSwim) {
    scored.forEach(x => { if (x.isSwim) x.s *= hasNonSwim ? 0.32 : 0.45; });
  }
  scored.sort((a, b) => b.s - a.s || b.p.no - a.p.no);
  if (!scored.length || scored[0].s < 1.5) return null;
  // 視点（分野）がばらけるように3本選ぶ（水泳以外の質問では水泳枠を無理に混ぜない）
  const pool = !wantSwim && hasNonSwim ? scored.filter(x => !x.isSwim) : scored;
  const picks = [], used = new Set();
  for (const x of pool) { if (picks.length >= 3 || x.s < pool[0].s * 0.6) break; if (!used.has(x.p.cat)) { picks.push(x); used.add(x.p.cat); } }
  for (const x of pool) { if (picks.length >= 3) break; if (!picks.includes(x) && x.s >= pool[0].s * 0.5) picks.push(x); }
  return { picks: picks.map(x => x.p), total: pool.length, all: pool.map(x => x.p), shown: useful.filter(t => picks.some(x => x.h.includes(t))).slice(0, 3).map(t => RAW.get(t) || t) };
}
const POP_RE = /人気|にんき|バズ|ばず|話題|いいね|再生数|見られ|閲覧|ランキング|反響/, VIEW_RE = /再生数|見られ|閲覧/;
function popular(q) {
  if (!POP_RE.test(q)) return null;
  const key = VIEW_RE.test(q) && !/いいね/.test(q) ? "views" : "likes";
  const rest = q.replace(new RegExp(POP_RE.source, "g"), " ").replace(/[のがはをでにもなっ]?(研究|論文|投稿|リール|数|多い|順|ある|ある？|教えて|おしえて|知りたい|どれ|なに|何|は|？|\?|！|!|、|。)/g, " ").trim();
  const cat = CAT_ORDER.find(c => q.includes(c)); let pool = PAPERS, label = "";
  if (cat) { pool = PAPERS.filter(p => p.cat === cat); label = cat; }
  else if (rest.replace(/\s/g, "").length >= 2) { const a = answer(rest); if (a) { pool = a.all; label = a.shown.join("・"); } }
  const top = pool.filter(p => p[key] >= 0).sort((a, b) => b[key] - a[key] || b.no - a.no).slice(0, 5);
  return top.length ? { key, label, top } : null;
}
const say = (html, me) => { const d = document.createElement("div"); d.className = "msg" + (me ? " me" : ""); d.innerHTML = html; $("askLog").appendChild(d); return d; };
const hint = (p, lbl) => `<div class="hint"><small class="note">${lbl}</small><h3><button class="cover" type="button" data-open="${esc(p.id)}">${esc(p.title)}</button></h3><p>${esc(p.sum.length > 90 ? p.sum.slice(0, 88) + "…" : p.sum)}</p></div>`;
// 会話の中身（ask・drawAsk）は brain.js
$("askForm").addEventListener("submit", e => { e.preventDefault(); const q = $("askIn").value; if (ask(q, true)) { $("askIn").value = ""; consult40.status(); } });

// ===== 画面の切り替え（アドレスの # で決まる） =====
let view = "";
const scrolls = {};
// 下のメニューは5つ：さがす・トレ・食事と体・相談・ぜんぶ
const tabOf = v => v === "page" ? (/^(note|menu|auto|big3|hiit|aims|aim-|setshare-|relay|swim|hyrox|hyst|hytrain|hytime|hyplan)/.test(baseHash) ? "log" : /^(eatgoal|label|ownfood|shape)/.test(baseHash) ? "body" : /^([tcf]-|mame)/.test(baseHash) ? "home" : "more") : v === "coach" ? "ask" : v === "theme" ? "home" : ["home", "log", "ask", "body"].includes(v) ? v : "more";
function show(v) {
  const from = view; if (from) scrolls[from] = scrollY;
  view = v;
  ["home", "theme", "play", "saved", "ask", "coach", "log", "body", "more", "page"].forEach(x => { $("v-" + x).hidden = x !== v; });
  document.querySelectorAll("[data-tab]").forEach(a => { if (a.dataset.tab === tabOf(v)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  if(typeof bar56!=="undefined")bar56.mark();
  if (v === "home") drawToday(); stayOn();
  if (from) scrollTo(0, from !== v && (v === "home" || v === "theme" || v === "more") ? scrolls[v] || 0 : 0);
}
function route() {
  let h; try { h = decodeURIComponent(location.hash.slice(1)); } catch { h = "home"; }
  const p = h.startsWith("p-") && BY_SLUG.get(h);
  if (p) { if (!view) show("home"); drawPaper(p); return; }
  if (sheet.open) sheet.close();
  // 研究を閉じて同じ画面に戻るだけなら、作り直さない
  if (view && h === baseHash && view !== "saved") return;
  baseHash = h;
  const c = h.startsWith("c-") && getCourse(h.slice(2)), t = h.startsWith("t-") && themes().slug.get(h), f = h.startsWith("f-") && FEATURES.find(x => "f-" + x.key === h);
  if (c) return openCourse(c);
  if (t) return openTheme(t);
  if (f) return openFeature(f);
  if (routeExtra(h)) return;
  if (h === "theme" || h === "map") { drawTheme(); show("theme"); if (h === "map") $("mapsec").scrollIntoView(); return; }
  if (h === "play") { drawPlay(); return show("play"); }
  if (h === "quiz") { startQuiz(); return show("play"); }
  if (h === "saved") { drawSaved(); return show("saved"); }
  if (h === "ask") { drawAsk(); return show("ask"); }
  if (state.shelf) search();
  show("home");
}
// Keep listener order, but let start() consume the latest hash once all page modules are ready.
let routesReady62 = false;
window.addEventListener("hashchange", () => { if (routesReady62) route(); });

document.addEventListener("click", e => {
  const b = e.target.closest("button, a"); if (!b) return;
  const d = b.dataset;
  if (d.tab && b.getAttribute("aria-current") && b.hash === location.hash) scrollTo(0, 0);
  if (d.open) location.hash = slugOf(BY_ID.get(d.open));
  else if (d.fav) toggleFav(d.fav);
  else if (d.close) closeSheet();
  else if (d.gloss !== undefined) openGloss(d.gloss);
  else if (d.copy) copyText(`${BASE_URL}#${d.copy}`, b);
  else if (d.cite) { const p = BY_ID.get(d.cite); copyText(p.ref + (p.doi ? ` https://doi.org/${p.doi}` : ""), b); }
  else if (d.copyq) copyText(d.copyq, b);
  else if (d.copyfav) copyText([...FAV].map(id => BY_ID.get(id)).filter(Boolean).reverse().map(p => `・${p.title}\n${igUrl(p)}`).join("\n"), b);
  else if (d.cat !== undefined) { state.cat = b.classList.contains("plate") && state.cat === d.cat ? "" : d.cat; syncFilters(); search(); toTop(); }
  else if (d.sub) { state.sub = view !== "home" || !state.sub; syncFilters(); search(); if (view === "home") toTop(); else { scrolls.home = 0; location.hash = "home"; } }
  else if (d.reset) { state.q = $("q").value = ""; clearFilters(); }
  else if (d.quiz) quizDo(d.quiz, b);
  else if (d.guess) { Q.guess = d.guess; drawQuiz(); }
  else if (d.diag) { dans = []; if (view !== "play") { location.hash = "play"; setTimeout(drawDiag, 60); } else drawDiag(); }
  else if (d.dans) { dans.push(d.dans); drawDiag(); }
  else if (d.random) { const un = PAPERS.filter(p => !READ.has(p.id)), pool = un.length ? un : PAPERS; location.hash = slugOf(pool[Math.floor(Math.random() * pool.length)]); }
  else if (d.ask) ask(d.ask);
  else if (d.toask) { const q = d.toask; location.hash = "ask"; setTimeout(() => ask(q), 80); }
  else if (d.goq) { state.q = $("q").value = d.goq; clearFilters(); scrolls.home = 0; location.hash = "home"; }
});

// ページを書き出すときは、画面に出ていない研究も全部わたす
addEventListener("claude:export", e => e.detail.setRows("#list", NEWEST.map(p => ({ 日付: p.date, 分野: p.cat, 研究デザイン: p.design, 強さ: STARS[p.ev], タイトル: p.title, まとめ: p.sum, 参考文献: p.sub ? "" : p.ref, DOI: p.sub ? "" : p.doi, 投稿: igUrl(p), いいね: p.likes < 0 ? "" : p.likes, 閲覧: p.views < 0 ? "" : p.views, 保存: FAV.has(p.id) ? "保存済み" : "" }))));

function start(saved) {
  if (saved && saved.state) { Object.assign(state, saved.state); $("q").value = state.q; $("shelf").value = state.shelf; $("sort").value = state.sort; $("ev").value = String(state.ev); $("who").value = state.who || ""; if (saved.ask) $("askIn").value = saved.ask; }
  $("total").textContent = PAPERS.length + "本";
  $("asof").textContent = STATS_ASOF ? `いいね・閲覧数は ${STATS_ASOF.replace(/-/g, "/")} 時点です。` : "";
  drawFilters(); syncFilters(); drawPicks(); search(); routesReady62 = true; route();
  const last = load("muscle-paper-last", 0), add = PAPERS.length - last;
  if (last && add > 0) { $("since").innerHTML = `<a class="btn" href="#week">前に来たときから${add}本ふえました</a>`; $("since").hidden = false; }
  keep("muscle-paper-last", PAPERS.length); setBig(!!load("muscle-paper-big", 0));
  heal(); idle(warm);
}
function boot() {
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ state: { ...state }, ask: $("askIn").value }));
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
