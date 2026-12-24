// マイセット（自分で組んだメニューと曜日の割り当て）・今日やること・セットの種類（アップ／ドロップ／フォースト）

// ===== 保存の形：{ s:[{id, n:名前, x:[[種目, セット数, 目標回数, 休憩(分), 最後のセットの種類]]}], w:[月〜日 = セットのid か "swim" か ""], at:曜日を決めた日 } =====
const SK = "muscle-paper-sets", SWIM = "swim", WEEK = [..."月火水木金土日"];
const RESTS = [1, 1.5, 2, 2.5, 3, 4, 5];
function cleanSets(o) {
  const r = { s: [], w: Array(7).fill(""), at: 0, p: {} }; if (!o || typeof o !== "object") return r;
  const seen = new Set();
  (Array.isArray(o.s) ? o.s : []).slice(0, 30).forEach(s => {
    if (!s || !/^[a-z0-9]{6,20}$/.test(s.id) || seen.has(s.id) || typeof s.n !== "string" || !s.n.trim()) return; seen.add(s.id);
    r.s.push({ id: s.id, n: s.n.slice(0, 30), x: (Array.isArray(s.x) ? s.x : []).filter(e => Array.isArray(e) && typeof e[0] === "string" && e[0]).slice(0, 20).map(e => [e[0].slice(0, 60), Math.min(10, Math.max(1, Math.round(+e[1]) || 3)), Math.min(100, Math.max(0, Math.round(+e[2]) || 0)), within(+e[3], .5, 10) ? +e[3] : 2, e[4] === "d" || e[4] === "f" ? e[4] : ""]) });
  });
  if (Array.isArray(o.w)) r.w = r.w.map((_, i) => o.w[i] === SWIM || seen.has(o.w[i]) ? o.w[i] : "");
  r.at = Number.isInteger(o.at) ? o.at : 0;
  // p：種目ごとの自分の設定 { 名前: [セット, 回数, 休憩, 自分で作った種目の部位] }
  if (o.p && typeof o.p === "object") Object.entries(o.p).slice(0, 200).forEach(([n, v]) => { if (n && n.length <= 60 && Array.isArray(v)) r.p[n] = [Math.min(10, Math.max(1, Math.round(+v[0]) || 3)), Math.min(100, Math.max(0, Math.round(+v[1]) || 0)), within(+v[2], .5, 10) ? +v[2] : 2, PARTS[v[3]] || XPARTS[v[3]] ? v[3] : ""]; });
  return r;
}
const mySets = () => cleanSets(load(SK, null));
const putSets = o => { OWN = null; return keep(SK, cleanSets(o)); };
const setBy = (S, id) => S.s.find(s => s.id === id);
const setItems = s => s.x.map(([n, c, hi, rest, k]) => [n, c, hi, rest, Array.from({ length: c }, (_, i) => i === c - 1 ? k : "")]);
const setLine = s => s.x.map(e => `${esc(e[0])} ${e[1]}セット`).join("・") || "まだ種目がありません";
const shortName = n => n.replace(/の日.*$|トレ.*$/, "").slice(0, 3);
// 引き継ぎ：足りないセットだけ足す。曜日は、こちらでまだ決めていないときだけ使う
function addSets(o) {
  const a = mySets(), b = cleanSets(o), has = new Set(a.s.map(s => s.id)), add = b.s.filter(s => !has.has(s.id)); const w = a.w.some(Boolean) ? a : b; return putSets({ s: [...a.s, ...add], w: w.w, at: w.at, p: { ...b.p, ...a.p } }) ? add.length : 0;
}

// ===== 今日やること =====
const wdOf = d => (d + 3) % 7;
const didSet = (xs, v, S, from, to) => xs.some(l => l.d >= from && l.d <= to && (v === SWIM ? l.k === "s" : l.k === "g" && l.n === (setBy(S, v) || {}).n));
const setPics = s => picRow(s.x.map(e => e[0]));
const yBtn = (s, main, t) => `<button class="btn${main ? " main" : ""}" type="button" data-ystart="${esc(s.id)}">${t || esc(s.n)}</button>`;
function nowState(xs) {
  const d = draft(), t = today(), S = mySets(), wd = wdOf(t), mon = monOf(t), mine = xs.filter(l => l.d === t);
  if (d) return { t: esc(d.n), s: `とちゅうです。${allSets(d)}セット中 ${doneSets(d)}セットできました。`, b: [`<a class="btn main" href="#log">続きから</a>`] };
  const big = b3Card(S, wd); if (big) return big;
  const over = () => ({ t: "今日はおつかれさま！", s: `${mine.map(l => esc(l.n)).join("・")}を記録しました。`, b: [`<a class="btn" href="#past">記録を見る</a>`, `<a class="btn" href="#calc-sleep">寝る時刻を計算</a>`] });
  if (S.w.some(Boolean)) {
    const v = S.w[wd], late = S.w.map((v, i) => [v, i]).filter(([v, i]) => v && i < wd && mon + i >= S.at && !didSet(xs, v, S, mon + i, t)).pop();
    const go = (v, main, txt) => v === SWIM ? `<button class="btn${main ? " main" : ""}" type="button" data-yswim="1">${txt || "泳いだ記録をつける"}</button>` : yBtn(setBy(S, v), main, txt), nm = v => v === SWIM ? "泳ぐ日" : esc(setBy(S, v).n);
    const miss = late && late[0] !== v ? `${WEEK[late[1]]}曜の「${nm(late[0])}」がまだです。` : "", lb = main => miss ? [go(late[0], main, `${nm(late[0])}を今日やる`)] : [];
    if (v && !didSet(xs, v, S, t, t)) return { t: `今日は${nm(v)}`, x: v === SWIM ? null : setBy(S, v), s: (v === SWIM ? "泳いだ距離とタイムを残しましょう。" : setLine(setBy(S, v))) + (miss ? `<br>${miss}` : ""), b: [go(v, 1, v === SWIM ? "" : "始める"), ...lb(0)] };
    if (mine.length) return over();
    const nx = [1, 2, 3, 4, 5, 6, 7].find(i => S.w[(wd + i) % 7]);
    return { t: "今日は休みの日", s: miss || `次は${WEEK[(wd + nx) % 7]}曜の「${nm(S.w[(wd + nx) % 7])}」です。`, b: lb(1).length ? lb(1) : [`<a class="btn" href="#myset">マイセットを見る</a>`] };
  }
  if (mine.length) return over();
  if (S.s.some(s => s.x.length)) {
    // 曜日を決めていない人：いちばん間があいたセットを次に出す
    const last = s => xs.reduce((a, l) => l.n === s.n ? Math.max(a, l.d) : a, 0), s = S.s.filter(s => s.x.length).map((s, i) => [s, last(s), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2])[0];
    return { t: `次は${esc(s[0].n)}`, x: s[0], s: `${s[1] ? `前回から${t - s[1]}日あいています。` : ""}${setLine(s[0])}`, b: [yBtn(s[0], 1, "始める")] };
  }
  if (!xs.length) return { t: "今日のトレを決める", s: "やりたい種目を絵で選んで始めるか、部位と時間からおまかせで作れます。", b: [`<a class="btn main" href="#log">トレを始める</a>`, `<a class="btn" href="#menu">おまかせで作る</a>`] };
  const n = nextPart(xs); if (!n) return { t: "今日の練習を残す", s: "", b: [`<a class="btn main" href="#log">記録する</a>`] };
  const name = PARTS[n.k].n, m = { ...MNEED, ...load("muscle-paper-menu", {}), part: n.k }, key = readMenu(menuKey(m)) ? menuKey(m) : menuKey({ ...MNEED, part: n.k });
  const same = xs.filter(l => l.k === "g" && (n.k === "full" ? isFull(l) : partOf(l.x[0][0]) === n.k)).pop(), rest = n.gap < REST_OK;
  return { t: rest ? "今日は休む日でもOK" : `次は${name}がおすすめ`, s: rest ? "どの部位も、前回から1日以内です。やるなら、疲れの少ない部位にしましょう。" : n.gap === 999 ? `${name}の記録がまだないので選びました。` : `${name}は前回から${n.gap}日あいています。`,
    b: [same ? `<button class="btn${rest ? "" : " main"}" type="button" data-lagain="${esc(same.id)}">前回の${name}で始める</button>` : `<button class="btn${rest ? "" : " main"}" type="button" data-mstart="${key}">${name}トレを始める</button>`, `<a class="btn" href="#myset">曜日ごとのセットを組む</a>`] };
}
function weekDots(xs) {
  const t = today(), mon = monOf(t), has = new Set(xs.map(l => l.d)), S = mySets(), any = S.w.some(Boolean);
  return `<div class="wdots" role="img" aria-label="今週は${xs.filter(l => l.d >= mon).length}回記録しました">${WEEK.map((w, i) => `<div><span class="${has.has(mon + i) ? "on" : ""}${mon + i === t ? " now" : ""}">${w}</span>${any ? `<small>${S.w[i] === SWIM ? "泳ぐ" : S.w[i] ? esc(shortName(setBy(S, S.w[i]).n)) : "休"}</small>` : ""}</div>`).join("")}</div>`;
}
// ホームは1行、トレの画面は全部
function drawToday() { const xs = logs(), n = nowState(xs); $("today").innerHTML = `<div class="slim"><div><b>${n.t}</b><p>${n.s}</p></div>${n.b[0]}</div>`; }
const nowCard = xs => { const n = nowState(xs); return `<div class="sec"><div class="play todaybox">${xs.length || mySets().w.some(Boolean) ? weekDots(xs) : ""}<h2>${n.t}</h2>${n.x ? setPics(n.x) : ""}${n.s ? `<p>${n.s}</p>` : ""}<div class="btns">${n.b.join("")}</div></div></div>`; };

// ===== マイセットの画面 =====
let yed = "", ySwim = false;
const TPL = [["週2回：全身", { 0: "full", 3: "full" }], ["週3回：胸・背中・脚", { 0: "chest", 2: "back", 4: "legs" }], ["週4回：胸・背中・脚・肩", { 0: "chest", 1: "back", 3: "legs", 4: "shoulder" }], ["週5回：胸・背中・脚・肩・腕", { 0: "chest", 1: "back", 2: "legs", 3: "shoulder", 4: "arms" }]];
const fromPart = k => { const m = { ...MNEED, ...load("muscle-paper-menu", {}), part: k }; return { id: newId(), n: `${PARTS[k].n}の日`, x: makeMenu(readMenu(menuKey(m)) ? m : { ...MNEED, part: k }).items.map(x => [x.n, x.s, x.hi, x.rest, ""]) }; };
const yPlace = () => (load("muscle-paper-menu", {}).place === "home" ? "home" : "gym");
function mysetHtml() {
  const S = mySets(), e = yed && setBy(S, yed); if (e) return setEditor(e); yed = "";
  const place = `<div class="pickone"><span>場所</span><div class="btns">${[["gym", "ジム"], ["home", "家"]].map(([v, l]) => `<button class="chip" type="button" data-yplace="${v}" aria-pressed="${yPlace() === v}">${l}</button>`).join("")}</div></div>`;
  if (!S.s.length) return `<div class="sec"><div class="play"><h2>自分のセットを組む</h2><p>一度組めば、その曜日にひらくだけで種目とセットが並びます。重さは前回の数字が先に入ります。</p>${place}<div class="opts">${TPL.map((t, i) => `<button class="btn" type="button" data-ytpl="${i}">${t[0]}</button>`).join("")}<button class="btn" type="button" data-ynew="1">種目を自分で選んで作る</button></div>${planBtn()}<p class="note">お手本は、あとから種目も曜日も変えられます。分け方は、続けやすい形で大丈夫です。</p><button class="link" type="button" data-open="DfWrbONEh5a">根拠を見る</button></div></div>`;
  const wd = wdOf(today());
  return `<div class="sec"><h2>1週間の予定</h2><div class="yweek">${WEEK.map((w, i) => `<label for="yw${i}"${i === wd ? ' class="now"' : ""}><b>${w}</b><select id="yw${i}" data-yday="${i}"><option value="">休み</option>${S.s.map(s => `<option value="${esc(s.id)}"${S.w[i] === s.id ? " selected" : ""}>${esc(s.n)}</option>`).join("")}<option value="${SWIM}"${S.w[i] === SWIM ? " selected" : ""}>泳ぐ</option></select></label>`).join("")}</div><p class="note" style="margin-top:8px">曜日を決めない人は、全部「休み」のままで大丈夫です。間があいたセットから順に出します。</p></div>
  <div class="sec"><h2>自分のセット</h2>${S.s.map(s => `<div class="day"><div><b>${esc(s.n)}</b><p class="note">${setLine(s)}</p></div>${s.x.length ? setPics(s) : ""}<div class="btns">${s.x.length ? yBtn(s, 1, "始める") : ""}<button class="btn" type="button" data-yedit="${esc(s.id)}">中身を変える</button></div></div>`).join("")}</div>
  <div class="sec"><h2>新しいセットを作る</h2><div class="play"><button class="btn main" type="button" data-ynew="1">種目を自分で選んで作る</button><p>お手本から作る</p>${place}<div class="btns">${Object.entries(PARTS).map(([k, p]) => `<button class="chip" type="button" data-ypart="${k}">${p.n}の日</button>`).join("")}</div>${planBtn()}</div></div>`;
}
let yOpen = -1;
function setEditor(s) {
  return `<div class="sec" id="yEditor"><button class="link" type="button" data-ydone="1">マイセットにもどる</button><div class="fields" style="margin:8px 0 14px"><label for="yName">セットの名前<input id="yName" maxlength="30" autocomplete="off" value="${esc(s.n)}"></label></div>
  ${s.x.map(([n, c, hi, rest, k], i) => `<div class="day ex yitem"><div class="yhead">${picBtn(n)}<button class="ycover" type="button" data-yopen="${i}" aria-expanded="${yOpen === i}"><b>${esc(n)}</b><span>${c}セット${hi ? ` × ${hi}回` : ""}${unitOf(n) === "分" ? "" : `・休憩${restText(rest)}`}${k ? `・最後は${k === "d" ? "ドロップ" : "フォースト"}` : ""}</span></button></div>${yOpen === i ? `<div class="yrow">
  <label>セット${picked({ at: `data-yf="${i}:1"`, l: "セット数", v: c, xs: setOpts })}</label><label>目標の回数${picked({ at: `data-yf="${i}:2"`, l: "目標の回数", v: hi, xs: hiOpts(hi) })}</label><label>休憩${picked({ at: `data-yf="${i}:3"`, l: "休憩", v: rest, xs: restOpts(rest) })}</label><label>最後のセット${picked({ at: `data-yf="${i}:4"`, l: "最後のセットの種類", v: k, xs: [["", "ふつう"], ["d", "ドロップ"], ["f", "フォースト"]] })}</label></div>
  <div class="btns">${i ? `<button class="btn" type="button" data-yup="${i}">↑ 前にする</button>` : ""}<button class="btn" type="button" data-yrm="${i}">この種目を外す</button></div>` : ""}</div>`).join("") || `<p class="empty">まだ種目がありません。</p>`}
  <button class="btn addbtn" type="button" data-ypick="1">＋ 種目を選んで入れる</button>
  <p id="yOut" aria-live="polite"></p><p class="note">種目を押すと、セット数・回数・休憩を変えられます。すぐ保存されます。</p><div class="btns" style="margin-top:14px"><button class="btn main" type="button" data-ydone="1">できあがり</button><button class="btn" type="button" data-ydel="${esc(s.id)}">このセットを消す</button></div></div>`;
}
const redoSets = top => { const y = scrollY; drawLog(); scrollTo(0, top ? 0 : y); };
function editSet(f) { const S = mySets(), s = setBy(S, yed); if (!s) return; f(s); if (!putSets(S) && $("yOut")) $("yOut").textContent = "保存できませんでした。端末の空きか、プライベートモードを確かめてください。"; }

// ===== 4週間の計画 → マイセット =====
const PLANDAY = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4] };
// 1日分の種目を、記録の形にする
function planItems(a, w, name) {
  const swim = a.goal === "swim", sets = swim ? (a.level === "new" ? 2 : 3) : Math.min(a.level === "new" ? 2 : a.level === "mid" ? 3 : 4, a.age === "mid" ? 4 : 3), heavy = a.goal === "power" && a.level !== "new" && a.age === "mid";
  return (swim ? DRY : EX[a.place][name]).map((n, i) => { const c = CORE.test(n), s = SMALL.test(n); return [(moveOf(n) || { n }).n, c || s ? Math.min(sets, 3) : sets, c ? 0 : swim ? 10 : a.place === "home" ? 20 : heavy && i < 2 ? 6 : s || a.age !== "mid" ? 15 : 12, c ? 1 : s || swim ? 1.5 : 3, ""]; });
}
const planOk = () => { const p = plan0(); return p && p.a.pain !== "yes" ? p : null; };
// 計画から入れたセットで記録したら、計画のほうにも「できた」をつける
function planNext(name) { const p = planOk(), m = /^(.+)（計画）$/.exec(name); if (!p || !m) return ""; const w = Math.min(p.a.race === "soon" ? 1 : 3, Math.max(0, Math.floor((today() - p.start) / 7))), i = menu(p.a, w).findIndex(([t], i) => !(p.done || {})[`${w}-${i}`] && (planPart(p.a, t) || (planPart(p.a, t) === "" ? "陸トレ" : null)) === m[1]); return i < 0 ? "" : `${w}-${i}`; }
const planBtn = () => planOk() ? `<button class="btn" type="button" data-yplan="1">4週間の計画の内容を入れる</button>` : "";
function planToSets(b) {
  const p = planOk(); if (!p) return; const S = mySets(), a = p.a, days = menu(a, 0).map(x => x[0]);
  if (S.w.some(Boolean) && !b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "いまの曜日の予定を入れ替える（記録とセットは残ります）"; return; }
  const put = (n, x) => { const old = S.s.find(s => s.n === n); if (old) { old.x = x; return old.id; } const s = { id: newId(), n, x }; S.s.push(s); return s.id; }, w = Array(7).fill("");
  if (a.goal === "swim") { PLANDAY[+a.days].forEach(i => { w[i] = SWIM; }); const id = put("陸トレ（計画）", planItems(a, 0)); if (a.race !== "soon") [6, 5, 3, 2, 1].filter(i => !w[i]).slice(0, 2).forEach(i => { w[i] = id; }); }
  else { const ls = days.filter(t => t.startsWith("筋トレ：")).map(t => t.slice(4)); PLANDAY[ls.length].forEach((d, i) => { w[d] = put(`${ls[i]}（計画）`, planItems(a, 0, ls[i])); }); }
  S.w = w; S.at = today(); if (!putSets(S)) return; yed = ""; if (location.hash === "#myset") redoSets(1); else location.hash = "myset";
}

// ===== セットの種類 =====
// 記録は [kg, 回, 種類]。種類："u"アップ ／ ["f", 補助の回数] ／ ["d", [[kg, 回],…]]
const SETKIND = [["", "ふつう"], ["u", "アップ"], ["d", "ドロップ"], ["f", "フォースト"]];
// ドロップの段の数は、前回と同じにしておく
const lastDrop = l => l && l.s.slice().reverse().find(s => kindOf(s[2]) === "d");
const newKind = (k, l) => k === "u" ? "u" : k === "f" ? ["f", ""] : k === "d" ? ["d", Array.from({ length: (lastDrop(l) || [0, 0, [0, [0]]])[2][1].length }, () => ["", ""])] : 0;
const lighter = w => { if (!(w > 0)) return 0; const by = w <= 12 ? 1 : 2.5, r = Math.round(w * .8 / by) * by; return r < w ? r : Math.max(0, w - by); };
// ドロップの欄に薄く出す数字：前回と同じ重さなら前回のとおり、ちがうときは2割ほど軽く
function dropHint(e, j, xs) {
  const rows = e.s[j][3][1], main = nf(preset(e, j, xs)[0]), l = lastOf(e.n, xs), was = lastDrop(l); let w = main;
  return rows.map((r, i) => { const o = was && was[2][1][i]; const h = was && was[0] === main && o ? o[0] : lighter(w); w = nf(r[0]) || h; return [h, o ? o[1] : 0]; });
}
function kindBox(e, i, j, xs) {
  const s = e.s[j], k = kindOf(s[3]); let h = "";
  if (k === "d") { const ph = dropHint(e, j, xs); h = s[3][1].map((r, q) => `<div class="setrow"><span>↓</span><input inputmode="decimal" autocomplete="off" aria-label="${q + 1}回目に落とした重さ" data-xv="${i}:${j}:${q}:0" value="${esc(r[0])}" placeholder="${ph[q][0] || "kg"}"><i>kg</i><input inputmode="numeric" autocomplete="off" aria-label="${q + 1}回目に落とした後の回数" data-xv="${i}:${j}:${q}:1" value="${esc(r[1])}" placeholder="${ph[q][1] || "回"}"><i>回</i><button class="link" type="button" data-xcut="${i}:${j}:${q}" aria-label="この段を消す">消す</button></div>`).join("") + (s[3][1].length < 5 ? `<button class="link" type="button" data-xadd="${i}:${j}">もう1段落とす</button>` : "") + `<p class="note">休まずに重さを落として続けた分を書きます。</p>`; }
  if (k === "f") h = `<div class="setrow frow"><span>補助つきで</span><input inputmode="numeric" autocomplete="off" aria-label="補助してもらった回数" data-xv="${i}:${j}:0:0" value="${esc(s[3][1])}" placeholder="2"><i>回</i></div><p class="note">上の回数は自分の力だけでできた分、ここには手伝ってもらった分を書きます。必ず補助の人がいるときに。</p>`;
  if (k === "u") h = `<p class="note">アップは、週のセット数や自己ベストに数えません。</p>`;
  return `<div class="xbox"><div class="btns" role="group" aria-label="${j + 1}セット目の種類">${SETKIND.map(([v, l]) => `<button class="chip" type="button" data-xkind="${i}:${j}:${v}" aria-pressed="${k === v}">${l}</button>`).join("")}</div>${h}</div>`;
}
// 薄い数字を本当の数字にする。回数がまだの段があれば false
function fillKind(e, j, xs) {
  const x = e.s[j][3], k = kindOf(x); if (k === "f") { if (!(nf(x[1]) > 0)) x[1] = "2"; return true; } if (k !== "d") return true;
  const ph = dropHint(e, j, xs); x[1].forEach((r, i) => { if (!String(r[0]).trim() && ph[i][0]) r[0] = String(ph[i][0]); if (!(nf(r[1]) > 0) && ph[i][1]) r[1] = String(ph[i][1]); });
  return x[1].every(r => nf(r[1]) > 0);
}
function redoHints(i, j) { const d = draft(), e = d && d.x[i]; if (!e || !e.s[j] || kindOf(e.s[j][3]) !== "d") return; dropHint(e, j, logs()).forEach((h, q) => { const el = document.querySelector(`[data-xv="${i}:${j}:${q}:0"]`); if (el) el.placeholder = h[0] || "kg"; }); }

document.addEventListener("input", e => {
  const D = e.target.dataset || {};
  if (D.xv) { const d = draft(); if (!d) return; const [i, j, q, k] = D.xv.split(":").map(Number), x = d.x[i] && d.x[i].s[j] && d.x[i].s[j][3], v = e.target.value.slice(0, 7); if (kindOf(x) === "f") x[1] = v; else if (kindOf(x) === "d" && x[1][q]) x[1][q][k] = v; else return; saveDraft(d); if (!k) redoHints(i, j); }
  else if (D.lv && D.lv.endsWith(":0")) { const [i, j] = D.lv.split(":").map(Number); redoHints(i, j); }
  else if (e.target.id === "yName") editSet(s => { if (e.target.value.trim()) s.n = e.target.value.trim(); });
  else if (D.yf) { const [i, k] = D.yf.split(":").map(Number); editSet(s => { if (s.x[i]) s.x[i][k] = k === 4 ? e.target.value : num(e.target.value) || 0; }); redoSets(); }
});
document.addEventListener("change", e => {
  const D = e.target.dataset || {}; if (D.yday === undefined) return;
  const S = mySets(); if (!S.w.some(Boolean)) S.at = today(); S.w[+D.yday] = e.target.value; putSets(S);
});
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (D.ystart) { const s = setBy(mySets(), D.ystart); if (!s) return; if (draft() && !D.sure) { D.sure = "1"; b.textContent = "書きかけの記録を消して始める"; return; } startLog(s.n, setItems(s)); }
  else if (D.yswim) { ySwim = true; if (location.hash === "#log") drawLog(); else location.hash = "log"; setTimeout(() => { const f = $("swimForm"); if (f) f.scrollIntoView({ block: "center" }); }, 80); }
  else if (D.ytpl) { const S = mySets(), made = {}; Object.entries(TPL[+D.ytpl][1]).forEach(([i, k]) => { if (!made[k]) S.s.push(made[k] = fromPart(k)); S.w[i] = made[k].id; }); S.at = today(); putSets(S); redoSets(1); }
  else if (D.ypart) { const S = mySets(), s = fromPart(D.ypart); S.s.push(s); putSets(S); yed = s.id; yOpen = -1; redoSets(1); }
  else if (D.ynew) pickMoves(ns => { const S = mySets(), s = { id: newId(), n: nameFor(ns).replace(/トレ$/, "の日").replace("自分のメニュー", `セット${S.s.length + 1}`), x: ns.map(defOf) }; S.s.push(s); putSets(S); yed = s.id; yOpen = -1; redoSets(1); });
  else if (D.ypick) pickMoves(ns => { editSet(s => ns.forEach(n => s.x.push(defOf(n)))); redoSets(); }, (partOf(((setBy(mySets(), yed) || { x: [] }).x[0] || [""])[0]) || ""));
  else if (D.yopen) { yOpen = yOpen === +D.yopen ? -1 : +D.yopen; redoSets(); }
  else if (D.yplan) planToSets(b);
  else if (D.yfrom) {
    const l = logs().find(x => x.id === D.yfrom); if (!l) return; const S = mySets(), s = { id: newId(), n: l.n, x: l.x.map(([n, st, hi]) => [n, st.length, hi, restOf(n), (k => k === "u" ? "" : k)(kindOf(st[st.length - 1][2]))]) };
    S.s.push(s); if (!putSets(S)) return; yed = s.id; if (location.hash === "#myset") redoSets(1); else location.hash = "myset";
  }
  else if (D.yedit) { yed = D.yedit; yOpen = -1; redoSets(1); }
  else if (D.ydone) { yed = ""; redoSets(1); }
  else if (D.ydel) { if (!D.sure) { D.sure = "1"; b.textContent = "本当に消す（記録は残ります）"; return; } const S = mySets(); S.s = S.s.filter(s => s.id !== D.ydel); putSets(S); yed = ""; redoSets(1); }
  else if (D.yup) { const i = +D.yup; editSet(s => { [s.x[i - 1], s.x[i]] = [s.x[i], s.x[i - 1]]; }); yOpen = i - 1; redoSets(); }
  else if (D.yrm) { editSet(s => s.x.splice(+D.yrm, 1)); yOpen = -1; redoSets(); }
  else if (D.yplace) { keep("muscle-paper-menu", { ...MNEED, ...load("muscle-paper-menu", {}), place: D.yplace }); redoSets(); }
  else if (D.xkind) { const [i, j, k] = D.xkind.split(":"), d = draft(); if (!d || !d.x[i] || !d.x[i].s[j]) return; if (kindOf(d.x[i].s[j][3]) !== k) { const v = [0, 1].map(q => { const el = $("fv" + q); return el ? el.value : d.x[i].s[j][q]; }); d.x[i].s[j] = [v[0], v[1], d.x[i].s[j][2], newKind(k, lastOf(d.x[i].n, logs()))]; saveDraft(d); } redoLog(); }
  else if (D.xadd) { const [i, j] = D.xadd.split(":").map(Number), d = draft(); if (!d) return; d.x[i].s[j][3][1].push(["", ""]); saveDraft(d); redoLog(); }
  else if (D.xcut) { const [i, j, q] = D.xcut.split(":").map(Number), d = draft(); if (!d) return; const x = d.x[i].s[j][3][1]; x.splice(q, 1); if (!x.length) d.x[i].s[j][3] = 0; saveDraft(d); redoLog(); }
  else if (D.xopen) { xopen = xopen === D.xopen ? "" : D.xopen; redoLog(); }
});
let xopen = "";
