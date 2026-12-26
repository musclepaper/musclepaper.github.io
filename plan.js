// マイセット（自分で組んだメニューと曜日の割り当て）・今日やること・セットの種類（アップ／ドロップ／フォースト）

// ===== 保存の形：{ s:[{id, n:名前, x:[[種目, セット数, 目標回数, 休憩(分), 最後のセットの種類]]}], w:[月〜日], at:曜日を決めた日, c:順番に回す予定 } =====
// 1日分は ""（休み）か、セットのid・"swim" を "+" でつないだもの。c は { on, q:[1日目, 2日目,…], off:[毎週休む曜日], at:始めた日, p:その日が何番目か }
const SK = "muscle-paper-sets", SWIM = "swim", WEEK = [..."月火水木金土日"];
const RESTS = [1, 1.5, 2, 2.5, 3, 4, 5];
function cleanSets(o) {
  const r = { s: [], w: Array(7).fill(""), at: 0, p: {} }; if (!o || typeof o !== "object") return r;
  const seen = new Set();
  (Array.isArray(o.s) ? o.s : []).slice(0, 30).forEach(s => {
    if (!s || !/^[a-z0-9]{6,20}$/.test(s.id) || seen.has(s.id) || typeof s.n !== "string" || !s.n.trim()) return; seen.add(s.id);
    r.s.push({ id: s.id, n: s.n.slice(0, 30), x: (Array.isArray(s.x) ? s.x : []).filter(e => Array.isArray(e) && typeof e[0] === "string" && e[0]).slice(0, 20).map(e => [e[0].slice(0, 60), Math.min(10, Math.max(1, Math.round(+e[1]) || 3)), Math.min(100, Math.max(0, Math.round(+e[2]) || 0)), within(+e[3], .5, 10) ? +e[3] : 2, e[4] === "d" || e[4] === "f" ? e[4] : ""]) });
  });
  const okDay = v => typeof v === "string" ? [...new Set(v.split("+"))].filter(x => x === SWIM || seen.has(x)).slice(0, 5).join("+") : "";
  if (Array.isArray(o.w)) r.w = r.w.map((_, i) => okDay(o.w[i]));
  if (o.c && Array.isArray(o.c.q) && o.c.q.length) { const q = o.c.q.slice(0, 14).map(okDay); r.c = { on: o.c.on ? 1 : 0, q, off: [...new Set((Array.isArray(o.c.off) ? o.c.off : []).filter(x => Number.isInteger(x) && within(x, 0, 6)))].sort().slice(0, 6), at: Number.isInteger(o.c.at) ? o.c.at : today(), p: Number.isInteger(o.c.p) && within(o.c.p, 0, q.length - 1) ? o.c.p : 0 }; }
  r.at = Number.isInteger(o.at) ? o.at : 0;
  // p：種目ごとの自分の設定 { 名前: [セット, 回数, 休憩, 自分で作った種目の部位] }
  if (o.p && typeof o.p === "object") Object.entries(o.p).slice(0, 200).forEach(([n, v]) => { if (n && n.length <= 60 && Array.isArray(v)) r.p[n] = [Math.min(10, Math.max(1, Math.round(+v[0]) || 3)), Math.min(100, Math.max(0, Math.round(+v[1]) || 0)), within(+v[2], .5, 10) ? +v[2] : 2, PARTS[v[3]] || XPARTS[v[3]] ? v[3] : ""]; });
  return r;
}
const mySets = () => cleanSets(load(SK, null));
const putSets = o => { OWN = null; return keep(SK, cleanSets(o)); };
// 2つ以上のセットの日は、1つのセットにまとめて見せる
const idsOf = v => v ? v.split("+") : [], hasSwim = v => idsOf(v).includes(SWIM);
function setBy(S, v) {
  const ss = idsOf(v).map(id => S.s.find(s => s.id === id)).filter(Boolean); if (ss.length < 2) return ss[0]; const has = new Set(), all = ss.every(s => /の日$/.test(s.n));
  return { id: ss.map(s => s.id).join("+"), n: (ss.map(s => s.n.replace(/の日$/, "")).join("・") + (all ? "の日" : "")).slice(0, 40), x: ss.flatMap(s => s.x).filter(e => !has.has(e[0]) && has.add(e[0])) };
}
const setsName = (S, v) => { const s = setBy(S, v); return s ? s.n + (hasSwim(v) ? "＋泳ぐ" : "") : hasSwim(v) ? "泳ぐ日" : "休み"; };
const setItems = s => s.x.map(([n, c, hi, rest, k]) => [n, c, hi, rest, Array.from({ length: c }, (_, i) => i === c - 1 ? k : "")]);
const setLine = s => s.x.map(e => `${esc(e[0])} ${e[1]}セット`).join("・") || "まだ種目がありません";
const shortName = n => n.replace(/の日.*$|トレ.*$/, "").slice(0, 3);
// 引き継ぎ：足りないセットだけ足す。曜日は、こちらでまだ決めていないときだけ使う
function addSets(o) {
  const a = mySets(), b = cleanSets(o), has = new Set(a.s.map(s => s.id)), add = b.s.filter(s => !has.has(s.id)); const w = a.w.some(Boolean) ? a : b; return putSets({ s: [...a.s, ...add], w: w.w, at: w.at, c: a.c || b.c, p: { ...b.p, ...a.p } }) ? add.length : 0;
}

// ===== 今日やること =====
const wdOf = d => (d + 3) % 7;
const didOne = (xs, id, S) => xs.some(l => id === SWIM ? l.k === "s" : l.k === "g" && l.n === (setBy(S, id) || {}).n);
// その日の分から、もうやったものを引いた残り
function leftOf(xs, v, S) { const ids = idsOf(v), all = ids.filter(x => x !== SWIM).join("+"), ok = all && didOne(xs, all, S); return ids.filter(id => !(id === SWIM ? didOne(xs, id, S) : ok || didOne(xs, id, S))).join("+"); }
const didSet = (xs, v, S, from, to) => !!v && !leftOf(xs.filter(l => l.d >= from && l.d <= to), v, S);
// 順番に回す予定：記録を見て、いま何番目かを決める。やらなかった日は、次の日にそのまま持ちこす
const cycOn = S => !!(S.c && S.c.on && S.c.q.some(Boolean)), hasPlan = S => cycOn(S) || S.w.some(Boolean);
function cycNow(S, xs) {
  const c = S.c, t = today(), n = c.q.length, by = new Map(); let p = c.p, hit = -1; xs.forEach(l => { if (l.d >= c.at) by.set(l.d, [...(by.get(l.d) || []), l]); });
  for (let d = Math.max(c.at, t - 800); d <= t; d++) {
    const ls = by.get(d); let j = -1; if (ls) for (let k = 0; k < n && j < 0; k++) { const q = (p + k) % n; if (c.q[q] && didSet(ls, c.q[q], S, d, d)) j = q; }
    if (j >= 0) { p = (j + 1) % n; if (d === t) hit = j; } else if (d < t && !c.q[p]) p = (p + 1) % n;
  }
  return { p, hit };
}
// 今日から先の予定（全部できたとして）
function cycAhead(S, xs, days) { const c = S.c, t = today(), n = c.q.length, r = cycNow(S, xs); let p = r.p; return Array.from({ length: days }, (_, i) => { if (!i && r.hit >= 0) return c.q[r.hit]; const v = c.q[p]; if (c.off.includes(wdOf(t + i))) { if (!v) p = (p + 1) % n; return ""; } p = (p + 1) % n; return v; }); }
const todayV = (S, xs) => cycOn(S) ? cycAhead(S, xs, 1)[0] : S.w[wdOf(today())];
const setPics = s => picRow(s.x.map(e => e[0]));
const yBtn = (s, main, t) => `<button class="btn${main ? " main" : ""}" type="button" data-ystart="${esc(s.id)}">${t || esc(s.n)}</button>`;
function nowState(xs) {
  const d = draft(), t = today(), S = mySets(), wd = wdOf(t), mon = monOf(t), mine = xs.filter(l => l.d === t);
  if (d) return { t: esc(d.n), s: `とちゅうです。${allSets(d)}セット中 ${doneSets(d)}セットできました。`, b: [`<a class="btn main" href="#log">続きから</a>`] };
  const big = b3Card(S, todayV(S, xs)); if (big) return big;
  const over = () => ({ t: "今日はおつかれさま！", s: `${mine.map(l => esc(l.n)).join("・")}を記録しました。`, b: [`<a class="btn" href="#past">記録を見る</a>`, `<a class="btn" href="#calc-sleep">寝る時刻を計算</a>`] });
  const go = (v, main, txt) => { const s = setBy(S, v), sw = m => `<button class="btn${m ? " main" : ""}" type="button" data-yswim="1">${s ? "泳いだ記録をつける" : txt || "泳いだ記録をつける"}</button>`; return (s ? yBtn(s, main, txt) : "") + (hasSwim(v) ? sw(main && !s) + (main ? `<a class="btn" href="#swimtoday">今日の泳ぐメニュー</a>` : "") : ""); };
  if (cycOn(S)) {
    const c = cycNow(S, xs), a = cycAhead(S, xs, 15), k = a.findIndex((v, i) => i && v), nx = k > 0 ? `次は${k === 1 ? "明日" : dstr(t + k)}の「${esc(setsName(S, a[k]))}」です。` : "";
    if (c.hit >= 0) { const o = over(); o.s += nx ? `<br>${nx}` : ""; return o; }
    if (!a[0]) return { t: "今日は休みの日", s: nx, b: [k > 0 ? go(a[k], 0, "今日やってしまう") : "", `<a class="btn" href="#myset">予定を見る</a>`] };
    const r = leftOf(mine, a[0], S); return { t: `今日は${esc(setsName(S, r))}`, x: setBy(S, r), s: `${S.c.q.length}日の${c.p + 1}日目。${setBy(S, r) ? setLine(setBy(S, r)) : ""}`, b: [go(r, 1, setBy(S, r) ? "始める" : ""), `<button class="btn" type="button" data-yskip="1">今日は飛ばす</button>`] };
  }
  if (S.w.some(Boolean)) {
    const v = leftOf(mine, S.w[wd], S), late = S.w.map((v, i) => [v, i]).filter(([v, i]) => v && i < wd && mon + i >= S.at && !didSet(xs, v, S, mon + i, t)).pop();
    const nm = v => esc(setsName(S, v));
    const miss = late && late[0] !== S.w[wd] ? `${WEEK[late[1]]}曜の「${nm(late[0])}」がまだです。` : "", lb = main => miss ? [go(late[0], main, `${nm(late[0])}を今日やる`)] : [];
    if (v) return { t: `今日は${nm(v)}`, x: setBy(S, v), s: (!setBy(S, v) ? "泳いだ距離とタイムを残しましょう。" : setLine(setBy(S, v))) + (miss ? `<br>${miss}` : ""), b: [go(v, 1, v === SWIM ? "" : "始める"), ...lb(0)] };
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
  if (!xs.length) return { t: "今日のトレを決める", s: "やりたい種目を絵で選んで始めるか、自動で作れます。", b: [`<a class="btn main" href="#log">トレを始める</a>`, `<a class="btn" href="#auto">自動メニュー</a>`] };
  const n = nextPart(xs); if (!n) return { t: "今日の練習を残す", s: "", b: [`<a class="btn main" href="#log">記録する</a>`] };
  const name = PARTS[n.k].n, m = { ...MNEED, ...load("muscle-paper-menu", {}), part: n.k }, key = readMenu(menuKey(m)) ? menuKey(m) : menuKey({ ...MNEED, part: n.k });
  const same = xs.filter(l => l.k === "g" && (n.k === "full" ? isFull(l) : partOf(l.x[0][0]) === n.k)).pop(), rest = n.gap < REST_OK;
  return { t: rest ? "今日は休む日でもOK" : `次は${name}がおすすめ`, s: rest ? "どの部位も、前回から1日以内です。やるなら、疲れの少ない部位にしましょう。" : n.gap === 999 ? `${name}の記録がまだないので選びました。` : `${name}は前回から${n.gap}日あいています。`,
    b: [same ? `<button class="btn${rest ? "" : " main"}" type="button" data-lagain="${esc(same.id)}">前回の${name}で始める</button>` : `<button class="btn${rest ? "" : " main"}" type="button" data-mstart="${key}">${name}トレを始める</button>`, `<a class="btn" href="#myset">曜日ごとのセットを組む</a>`] };
}
function weekDots(xs) {
  const t = today(), mon = monOf(t), has = new Set(xs.map(l => l.d)), S = mySets(), any = hasPlan(S), cyc = cycOn(S) ? cycAhead(S, xs, 7) : null, lab = v => { const s = setBy(S, v); return s ? esc(shortName(s.n)) : v ? "泳ぐ" : "休"; };
  return `<div class="wdots" role="img" aria-label="今週は${xs.filter(l => l.d >= mon).length}回記録しました">${WEEK.map((w, i) => `<div><span class="${has.has(mon + i) ? "on" : ""}${mon + i === t ? " now" : ""}">${w}</span>${any ? `<small>${cyc ? (mon + i < t ? "・" : lab(cyc[mon + i - t])) : lab(S.w[i])}</small>` : ""}</div>`).join("")}</div>`;
}
// ホームは1行、トレの画面は全部
function drawToday() { const xs = logs(), k = draft() ? "gym" : modeNow(), n = k === "swim" ? swNowState(xs) : k === "hyrox" ? hyNowState() : nowState(xs); $("today").innerHTML = `<div class="slim"><div><b>${n.t}</b><p>${n.s}</p></div>${n.b[0]}</div>`; }
const nowCard = xs => { const n = nowState(xs); return `<div class="sec"><div class="play todaybox">${xs.length || hasPlan(mySets()) ? weekDots(xs) : ""}<h2>${n.t}</h2>${n.x ? setPics(n.x) : ""}${n.s ? `<p>${n.s}</p>` : ""}<div class="btns">${n.b.join("")}</div></div></div>`; };

// ===== マイセットの画面 =====
let yed = "";
const TPL = [["週2回：全身", { 0: "full", 3: "full" }], ["週3回：胸・背中・脚", { 0: "chest", 2: "back", 4: "legs" }], ["週4回：胸・背中・脚・肩", { 0: "chest", 1: "back", 3: "legs", 4: "shoulder" }], ["週5回：胸・背中・脚・肩・腕", { 0: "chest", 1: "back", 2: "legs", 3: "shoulder", 4: "arms" }], ["4日で回す：胸＋三頭・背中＋二頭・肩・脚", ["chest+tri", "back+bi", "shoulder", "legs"]]];
// 大きい部位に、腕の片側だけを組み合わせる
const DUO = { "chest+tri": ["胸・三頭の日", "chest", { gym: ["頭の上でトライセプスエクステンション", "トライセプスプレスダウン"], home: ["手幅のせまい腕立て伏せ", "リュックを頭の上で上げ下ろし"] }], "back+bi": ["背中・二頭の日", "back", { gym: ["インクラインカール", "プリーチャーカール"], home: ["リュックでアームカール"] }] };
const fromPart = k => { if (DUO[k]) { const [n, p, o] = DUO[k], s = fromPart(p); s.n = n; o[yPlace()].forEach(x => { if (!s.x.some(e => e[0] === x)) s.x.push([x, 3, 15, 1.5, ""]); }); return s; } const m = { ...MNEED, ...load("muscle-paper-menu", {}), part: k }; return { id: newId(), n: `${PARTS[k].n}の日`, x: makeMenu(readMenu(menuKey(m)) ? m : { ...MNEED, part: k }).items.map(x => [x.n, x.s, x.hi, x.rest, ""]) }; };
const yPlace = () => (load("muscle-paper-menu", {}).place === "home" ? "home" : "gym");
function mysetHtml() {
  const S = mySets(), e = yed && setBy(S, yed); if (e) return setEditor(e); yed = "";
  const place = `<div class="pickone"><span>場所</span><div class="btns">${[["gym", "ジム"], ["home", "家"]].map(([v, l]) => `<button class="chip" type="button" data-yplace="${v}" aria-pressed="${yPlace() === v}">${l}</button>`).join("")}</div></div>`;
  if (!S.s.length) return `<div class="sec"><div class="play"><h2>自分のセットを組む</h2><p>一度組めば、その曜日にひらくだけで種目とセットが並びます。重さは前回の数字が先に入ります。</p>${place}<div class="opts">${TPL.map((t, i) => `<button class="btn" type="button" data-ytpl="${i}">${t[0]}</button>`).join("")}<button class="btn" type="button" data-ynew="1">種目を自分で選んで作る</button></div>${planBtn()}<p class="note">お手本は、あとから種目も曜日も変えられます。分け方は、続けやすい形で大丈夫です。</p><button class="link" type="button" data-open="DfWrbONEh5a">根拠を見る</button></div></div>`;
  return `<div class="sec"><h2>自分のセット</h2>${S.s.map(s => `<div class="day"><div><b>${esc(s.n)}</b><p class="note">${setLine(s)}</p></div>${s.x.length ? setPics(s) : ""}<div class="btns">${s.x.length ? yBtn(s, 1, "始める") : ""}<button class="btn" type="button" data-yedit="${esc(s.id)}">中身を変える</button>${s.x.length ? `<button class="link" type="button" data-rv="send:${esc(s.id)}">リンクで送る</button>` : ""}</div></div>`).join("")}</div>
  ${weekHtml(S)}<div class="sec"><h2>新しいセットを作る</h2><div class="play"><button class="btn main" type="button" data-ynew="1">種目を自分で選んで作る</button><p>お手本から作る</p>${place}<div class="btns">${[...Object.entries(PARTS).map(([k, p]) => [k, `${p.n}の日`]), ...Object.entries(DUO).map(([k, d]) => [k, d[0]])].map(([k, l]) => `<button class="chip" type="button" data-ypart="${k}">${l}</button>`).join("")}</div>${planBtn()}<a class="link" href="#aims">目的に合うお手本を見る</a></div></div>`;
}
// 予定：曜日で決めるか、順番に回す。1日に2つ以上のセットを入れられる
let yDayAt = "";
function weekHtml(S) {
  const c = S.c, on = !!(c && c.on), wd = wdOf(today()), q = on ? c.q : S.w, now = on ? cycNow(S, logs()) : null, at = on ? now.hit >= 0 ? now.hit : now.p : wd;
  const row = (v, i) => `<div class="yday${i === at ? " now" : ""}"><button type="button" data-ydaybtn="${i}" aria-expanded="${yDayAt === i}"><b>${on ? i + 1 : WEEK[i]}</b><span>${esc(setsName(S, v))}</span><i>変える</i></button>${yDayAt === i ? `<div class="ypick"><p class="note">2つ以上選べます</p><div class="wraps">${S.s.map(s => `<button class="chip" type="button" data-ytog="${i}:${esc(s.id)}" aria-pressed="${idsOf(v).includes(s.id)}">${esc(s.n)}</button>`).join("")}<button class="chip" type="button" data-ytog="${i}:${SWIM}" aria-pressed="${hasSwim(v)}">泳ぐ</button><button class="chip" type="button" data-ytog="${i}:" aria-pressed="${!v}">休み</button></div>${on && q.length > 1 ? `<button class="link" type="button" data-ycut="${i}">この日を予定から外す</button>` : ""}</div>` : ""}</div>`;
  return `<div class="sec"><h2>予定</h2><div class="btns" role="group" aria-label="予定の決め方"><button class="chip" type="button" data-ymode="0" aria-pressed="${!on}">曜日で決める</button><button class="chip" type="button" data-ymode="1" aria-pressed="${on}">順番に回す</button></div>
  ${on ? `<p class="note">曜日に関係なく、1日目から順に回します。できなかった日は、次の日にそのまま持ちこします。</p>` : ""}<div class="ydays">${q.map(row).join("")}</div>
  ${on ? `${q.length < 14 ? `<button class="btn addbtn" type="button" data-yplus="1">＋ 次の日を作る</button>` : ""}<div class="pickone"><span>毎週かならず休む曜日</span><div class="btns">${WEEK.map((w, i) => `<button class="chip day1" type="button" data-yoff="${i}" aria-pressed="${c.off.includes(i)}">${w}</button>`).join("")}</div></div>${c.q.some(Boolean) ? `<div class="pickone"><span>今日は何日目？</span><div class="btns">${q.map((_, i) => `<button class="chip day1" type="button" data-ystep="${i}" aria-pressed="${i === at}">${i + 1}</button>`).join("")}</div></div>` : ""}` : `<p class="note" style="margin-top:8px">決めない人は、全部「休み」のままで大丈夫です。間があいたセットから順に出します。</p>`}${hasPlan(S) ? `<details class="term"><summary>予定をカレンダーに入れる</summary>${calSets(S)}</details>` : ""}</div>`;
}
// 1日分を書きかえる
function putDay(i, f) { const S = mySets(), on = S.c && S.c.on; if (!S.w.some(Boolean)) S.at = today(); const q = on ? S.c.q : S.w; q[i] = f(q[i]); if (on) { const n = cycNow(mySets(), logs()); S.c.p = n.hit >= 0 ? n.hit : n.p; S.c.at = today(); } putSets(S); redoSets(); }
let yOpen = -1;
function setEditor(s) {
  return `<div class="sec" id="yEditor"><button class="link" type="button" data-ydone="1">マイセットにもどる</button><div class="fields" style="margin:8px 0 14px"><label for="yName">セットの名前<input id="yName" maxlength="30" autocomplete="off" value="${esc(s.n)}"></label></div>
  ${s.x.map(([n, c, hi, rest, k], i) => `<div class="day ex yitem"><div class="yhead">${picBtn(n)}<button class="ycover" type="button" data-yopen="${i}" aria-expanded="${yOpen === i}"><b>${esc(n)}</b><span>${c}セット${hi ? ` × ${hi}回` : ""}${unitOf(n) === "分" ? "" : `・休憩${restText(rest)}`}${k ? `・最後は${k === "d" ? "ドロップ" : "フォースト"}` : ""}</span></button></div>${yOpen === i ? `<div class="yrow">
  <label>セット${picked({ at: `data-yf="${i}:1"`, l: "セット数", v: c, xs: setOpts })}</label><label>目標の回数${picked({ at: `data-yf="${i}:2"`, l: "目標の回数", v: hi, xs: hiOpts(hi) })}</label><label>休憩${picked({ at: `data-yf="${i}:3"`, l: "休憩", v: rest, xs: restOpts(rest) })}</label><label>最後のセット${picked({ at: `data-yf="${i}:4"`, l: "最後のセットの種類", v: k, xs: [["", "ふつう"], ["d", "ドロップ"], ["f", "フォースト"]] })}</label></div>
  <div class="btns">${i ? `<button class="btn" type="button" data-yup="${i}">↑ 前にする</button>` : ""}<button class="btn" type="button" data-yrm="${i}">この種目を外す</button></div>` : ""}</div>`).join("") || `<p class="empty">まだ種目がありません。</p>`}
  <button class="btn addbtn" type="button" data-ypick="1">＋ 種目を選んで入れる</button>
  <p id="yOut" aria-live="polite"></p><p class="note">種目を押すと、セット数・回数・休憩を変えられます。長押しして上下に動かすと、順番を変えられます。すぐ保存されます。</p><div class="btns" style="margin-top:14px"><button class="btn main" type="button" data-ydone="1">できあがり</button><button class="btn" type="button" data-ydel="${esc(s.id)}">このセットを消す</button></div></div>`;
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
  S.w = w; S.at = today(); if (S.c) S.c.on = 0; if (!putSets(S)) return; yed = ""; if (location.hash === "#myset") redoSets(1); else location.hash = "myset";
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
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (D.ystart) { const s = setBy(mySets(), D.ystart); if (!s) return; if (draft() && !D.sure) { D.sure = "1"; b.textContent = "書きかけの記録を消して始める"; return; } startLog(s.n, setItems(s)); }
  else if (D.yswim) { location.hash = "swimtoday"; setTimeout(() => { const f = $("swimForm"); if (f) f.scrollIntoView({ block: "center" }); }, 80); }
  else if (D.ytpl) { const S = mySets(), made = {}, T = TPL[+D.ytpl][1]; if (Array.isArray(T)) { const ss = T.map(fromPart); S.s.push(...ss); S.c = { on: 1, q: ss.map(s => s.id), off: [], at: today(), p: 0 }; } else Object.entries(T).forEach(([i, k]) => { if (!made[k]) S.s.push(made[k] = fromPart(k)); S.w[i] = made[k].id; }); S.at = today(); putSets(S); redoSets(1); }
  else if (D.ypart) { const S = mySets(), s = fromPart(D.ypart); S.s.push(s); putSets(S); yed = s.id; yOpen = -1; redoSets(1); }
  else if (D.ynew) pickMoves(ns => { const S = mySets(), s = { id: newId(), n: nameFor(ns).replace(/トレ$/, "の日").replace("自分のメニュー", `セット${S.s.length + 1}`), x: ns.map(defOf) }; S.s.push(s); putSets(S); yed = s.id; yOpen = -1; redoSets(1); });
  else if (D.ypick) pickMoves(ns => { editSet(s => ns.forEach(n => s.x.push(defOf(n)))); redoSets(); }, (partOf(((setBy(mySets(), yed) || { x: [] }).x[0] || [""])[0]) || ""));
  else if (D.yopen) { yOpen = yOpen === +D.yopen ? -1 : +D.yopen; redoSets(); }
  else if (D.ydaybtn) { yDayAt = yDayAt === +D.ydaybtn ? "" : +D.ydaybtn; redoSets(); }
  else if (D.ytog) { const [i, id] = D.ytog.split(":"); putDay(+i, v => { if (!id) return ""; const a = idsOf(v); return (a.includes(id) ? a.filter(x => x !== id) : [...a, id]).join("+"); }); }
  else if (D.ymode) { const S = mySets(); if (D.ymode === "1") { const q = S.w.filter(Boolean); S.c = S.c ? { ...S.c, on: 1 } : { on: 1, q: q.length ? q : S.s.filter(s => s.x.length).slice(0, 14).map(s => s.id), off: [], at: today(), p: 0 }; if (!S.c.q.length) S.c.q = [""]; } else if (S.c) S.c.on = 0; yDayAt = ""; putSets(S); redoSets(); }
  else if (D.yplus) { const S = mySets(); S.c.q.push(""); putSets(S); yDayAt = S.c.q.length - 1; redoSets(); }
  else if (D.ycut) { const S = mySets(), n = cycNow(S, logs()), i = +D.ycut, p = n.hit >= 0 ? n.hit : n.p; S.c.q.splice(i, 1); S.c.p = Math.min(S.c.q.length - 1, p > i ? p - 1 : p); S.c.at = today(); yDayAt = ""; putSets(S); redoSets(); }
  else if (D.yoff) { const S = mySets(), i = +D.yoff, a = S.c.off; S.c.off = a.includes(i) ? a.filter(x => x !== i) : [...a, i]; putSets(S); redoSets(); }
  else if (D.ystep) { const S = mySets(); S.c.p = +D.ystep; S.c.at = today(); putSets(S); redoSets(); }
  else if (D.yskip) { const S = mySets(), n = cycNow(S, logs()); S.c.p = (n.p + 1) % S.c.q.length; S.c.at = today(); putSets(S); drawLog(); }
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

// ===== 種目を長押しして並べ替える（ボタンで動かしたい人には「前にする」を残す） =====
const HOLD = 400, SLOP = 10;
let yDrag = null;
// a番目を b番目へ動かしたあと、ひらいている種目が何番目になるか
const openAfter = (o, a, b) => o === a ? b : o > a && o <= b ? o - 1 : o < a && o >= b ? o + 1 : o;
function moveItem(a, b, n) {
  const w = writeFailures; let done = false;
  editSet(s => { if (!s.x[b] || !s.x[a] || s.x[a][0] !== n) return; s.x.splice(b, 0, s.x.splice(a, 1)[0]); done = true; });
  const ok = done && writeFailures === w; if (ok) yOpen = openAfter(yOpen, a, b);
  redoSets(); if ($("yOut")) $("yOut").textContent = ok ? `${n}を${b + 1}番目に動かしました。` : "順番を保存できませんでした。もう一度ためしてください。";
}
function liftItem() {
  const g = yDrag; if (!g || g.off) return; if (!g.row.isConnected) return dropItem(false);
  g.rows = [...document.querySelectorAll("#yEditor .yitem")]; g.from = g.to = g.rows.indexOf(g.row); if (g.from < 0) return dropItem(false);
  // ひらいている設定欄は動かす間だけたたむ。つかんだ見出しは指の下に残す
  const was = g.row.getBoundingClientRect().top; g.top0 = scrollY; $("yEditor").classList.add("ysort");
  scrollBy({ top: g.row.getBoundingClientRect().top - was, behavior: "instant" }); const slip = g.row.getBoundingClientRect().top - was;
  g.box = g.rows.map(r => { const b = r.getBoundingClientRect(); return { t: b.top + scrollY, b: b.bottom + scrollY }; });
  g.on = true; g.y0 = g.y + scrollY + slip; g.gap = g.rows.length > 1 ? g.box[1].t - g.box[0].b : 0;
  g.row.classList.add("ydrag"); if (navigator.vibrate) navigator.vibrate(15);
  g.raf = requestAnimationFrame(rollItem);
}
function placeItem() {
  const g = yDrag, me = g.box[g.from], last = g.box[g.box.length - 1], h = me.b - me.t + g.gap;
  const dy = Math.max(g.box[0].t - me.t, Math.min(last.b - me.b, g.y + scrollY - g.y0)), top = me.t + dy, end = me.b + dy; g.to = g.from;
  g.box.forEach((b, i) => { const mid = (b.t + b.b) / 2, up = i > g.from && end > mid, down = i < g.from && top < mid; if (up) g.to = i; else if (down && i < g.to) g.to = i; if (i !== g.from) g.rows[i].style.transform = up ? `translateY(${-h}px)` : down ? `translateY(${h}px)` : ""; });
  g.row.style.transform = `translateY(${dy}px)`;
}
// 画面の上や下の端まで動かしたら、一覧を送る
function rollItem() {
  const g = yDrag; if (!g || !g.on) return; if (!g.row.isConnected) return dropItem(false);
  const top = 90, end = innerHeight - 140, last = g.box[g.box.length - 1].b - scrollY;
  const by = g.y < top && g.box[0].t - scrollY < top ? Math.max(-12, (g.y - top) / 5) : g.y > end && last > end ? Math.min(12, (g.y - end) / 5) : 0;
  if (by) scrollBy({ top: by, behavior: "instant" }); placeItem(); g.raf = requestAnimationFrame(rollItem);
}
// save が false なら、元の順番のまま戻す。指がまだ触れている間は off にして、離したときに開閉しないようにする
function dropItem(save) {
  const g = yDrag; if (!g || g.off) return; clearTimeout(g.wait); cancelAnimationFrame(g.raf); g.off = true; if (!g.on) return;
  const top = g.row.getBoundingClientRect().top, live = g.row.isConnected;
  g.rows.forEach(r => { r.style.transform = ""; }); g.row.classList.remove("ydrag"); if ($("yEditor")) $("yEditor").classList.remove("ysort");
  if (!live) return; if (!save || g.to === g.from) return scrollTo({ top: g.top0, behavior: "instant" });
  moveItem(g.from, g.to, g.name); const now = document.querySelectorAll("#yEditor .yitem")[g.to]; if (now) scrollBy({ top: now.getBoundingClientRect().top - top, behavior: "instant" });
}
document.addEventListener("touchstart", e => {
  if (yDrag) { if (e.touches.length > 1) return dropItem(false); dropItem(false); yDrag = null; }
  const head = e.touches.length === 1 && e.target.closest && e.target.closest("#yEditor .yhead"); if (!head) return;
  const p = e.touches[0], el = e.target, g = yDrag = { row: head.closest(".yitem"), name: head.querySelector("b").textContent, x: p.clientX, y: p.clientY, sx: p.clientX, sy: p.clientY };
  g.wait = setTimeout(liftItem, HOLD);
  // 途中で画面が描き直されても届くように、触れた要素そのもので受ける
  const end = v => { if (yDrag === g) { if (g.on) { if (v.cancelable) v.preventDefault(); if (v.type === "touchend" && !g.off) placeItem(); } dropItem(v.type === "touchend"); if (!v.touches.length) yDrag = null; } if (!v.touches.length) { el.removeEventListener("touchend", end); el.removeEventListener("touchcancel", end); } };
  el.addEventListener("touchend", end, { passive: false }); el.addEventListener("touchcancel", end);
}, { passive: true });
$("logBox").addEventListener("touchmove", e => {
  const g = yDrag; if (!g || g.off) return; const p = e.touches[0]; if (e.touches.length > 1) return dropItem(false);
  g.x = p.clientX; g.y = p.clientY;
  if (!g.on) { if (Math.hypot(g.x - g.sx, g.y - g.sy) > SLOP) dropItem(false); return; }
  if (!e.cancelable) return dropItem(false); e.preventDefault();
}, { passive: false });
$("logBox").addEventListener("contextmenu", e => { if (yDrag && e.target.closest(".yhead")) e.preventDefault(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) dropItem(false); });
addEventListener("blur", () => dropItem(false));
