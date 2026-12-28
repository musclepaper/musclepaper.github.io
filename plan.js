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
function drawToday() { const xs = logs(), k = draft() ? "gym" : modeNow(), n = k === "swim" ? swNowState(xs) : k === "hyrox" ? hyNowState() : nowState(xs); $("today").innerHTML = dayCoach.home(xs,k,n); }
const nowCard = xs => { const n = nowState(xs); return `<div class="sec"><div class="play todaybox" data-d67-card="gym" data-no-swipe data-d67-base="${today()}"><div class="d67LogHead">${day67.head(today())}</div>${xs.length || hasPlan(mySets()) ? weekDots(xs) : ""}<h2>${n.t}</h2>${n.x ? setPics(n.x) : ""}${n.s ? `<p>${n.s}</p>` : ""}<div class="btns">${n.b.join("")}</div></div></div>`; };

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
  if (!S.s.length) return `${fitLift40.link("today","時間・道具に合わせて今日だけ組む")}<div class="sec"><div class="play"><h2>自分のセットを組む</h2><p>一度組めば、その曜日にひらくだけで種目とセットが並びます。重さは前回の数字が先に入ります。</p>${place}<div class="opts">${TPL.map((t, i) => `<button class="btn" type="button" data-ytpl="${i}">${t[0]}</button>`).join("")}<button class="btn" type="button" data-ynew="1">種目を自分で選んで作る</button></div>${planBtn()}<p class="note">お手本は、あとから種目も曜日も変えられます。分け方は、続けやすい形で大丈夫です。</p><button class="link" type="button" data-open="DfWrbONEh5a">根拠を見る</button></div></div>`;
  return `${fitLift40.link("today","今日だけ組み替え ・ 時間と道具")}<div class="sec"><h2>自分のセット</h2>${S.s.map(s => `<div class="day"><div><b>${esc(s.n)}</b><p class="note">${setLine(s)}</p></div>${s.x.length ? setPics(s) : ""}<div class="btns">${s.x.length ? yBtn(s, 1, "始める") + fitLift40.link("s:"+s.id,"今日だけ調整") : ""}<button class="btn" type="button" data-yedit="${esc(s.id)}">中身を変える</button>${s.x.length ? `<button class="link" type="button" data-rv="send:${esc(s.id)}">リンクで送る</button>` : ""}</div></div>`).join("")}</div>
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
const newKind = (k, l) => k === "u" ? "u" : k === "f" ? ["f", ""] : k === "p" ? ["p",5,""] : k === "d" ? ["d", Array.from({ length: (lastDrop(l) || [0, 0, [0, [0]]])[2][1].length }, () => ["", ""])] : 0;
const lighter = w => { if (!(w > 0)) return 0; const by = w <= 12 ? 1 : 2.5, r = Math.round(w * .8 / by) * by; return r < w ? r : Math.max(0, w - by); };
// ドロップの欄に薄く出す数字：前回と同じ重さなら前回のとおり、ちがうときは2割ほど軽く
function dropHint(e, j, xs) {
  const rows = e.s[j][3][1], main = nf(preset(e, j, xs)[0]), l = lastOf(e.n, xs), was = lastDrop(l); let w = main;
  return rows.map((r, i) => { const o = was && was[2][1][i]; const h = was && was[0] === main && o ? o[0] : lighter(w); w = nf(r[0]) || h; return [h, o ? o[1] : 0]; });
}
function kindBox(e, i, j, xs) {
  const s = e.s[j], k = kindOf(s[3]); let h = "";
  if (k === "d") { const ph = dropHint(e, j, xs); h = s[3][1].map((r, q) => `<div class="setrow"><span>↓</span><input inputmode="decimal" autocomplete="off" aria-label="${q + 1}回目に落とした重さ" data-xv="${i}:${j}:${q}:0" value="${esc(r[0])}" placeholder="${ph[q][0] || "kg"}"><i>kg</i><input inputmode="numeric" autocomplete="off" aria-label="${q + 1}回目に落とした後の回数" data-xv="${i}:${j}:${q}:1" value="${esc(r[1])}" placeholder="${ph[q][1] || "回"}"><i>回</i><button class="link" type="button" data-xcut="${i}:${j}:${q}" aria-label="この段を消す">消す</button></div>`).join("") + (s[3][1].length < 5 ? `<button class="link" type="button" data-xadd="${i}:${j}">もう1段落とす</button>` : "") + `<p class="note">休まずに重さを落として続けた分を書きます。</p>`; }
  if (k === "p") h = `<div class="setrow frow"><span>休憩</span><input aria-label="レストポーズの秒数" inputmode="numeric" data-xv="${i}:${j}:0:0" value="${esc(String(s[3][1]))}"><i>秒</i><input aria-label="休憩後の回数" inputmode="numeric" data-xv="${i}:${j}:0:1" value="${esc(String(s[3][2]))}"><i>回</i></div><p class="note">上の回数には休憩前の分だけを入れてください。</p>`;
  if (k === "f") h = `<div class="setrow frow"><span>補助つきで</span><input inputmode="numeric" autocomplete="off" aria-label="補助してもらった回数" data-xv="${i}:${j}:0:0" value="${esc(s[3][1])}" placeholder="2"><i>回</i></div><p class="note">上の回数は自分の力だけでできた分、ここには手伝ってもらった分を書きます。必ず補助の人がいるときに。</p>`;
  if (k === "u") h = `<p class="note">アップは、週のセット数や自己ベストに数えません。</p>`;
  return `<div class="xbox"><div class="btns" role="group" aria-label="${j + 1}セット目の種類">${(unitOf(e.n)==="回"?SETKIND.concat([["p","レストポーズ"]]):SETKIND).map(([v, l]) => `<button class="chip" type="button" data-xkind="${i}:${j}:${v}" aria-pressed="${k === v}">${l}</button>`).join("")}</div>${h}</div>`;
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
  if (D.xv) { const d = draft(); if (!d) return; const [i, j, q, k] = D.xv.split(":").map(Number), x = d.x[i] && d.x[i].s[j] && d.x[i].s[j][3], v = e.target.value.slice(0, 7); if (kindOf(x) === "p") x[1+k] = v; else if (kindOf(x) === "f") x[1] = v; else if (kindOf(x) === "d" && x[1][q]) x[1][q][k] = v; else return; saveDraft(d); if (!k) redoHints(i, j); }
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

const fitLift40=(()=>{
    // 元の予定と実績には触れない。組み替え案はこの画面の中で扱う。
    const floor=new Set("pushup pushnarrow pushknee pike airsquat lungebw jumpsquat bridge1 calfraise bridge sidelie crunch legraise plank sideplank bicycle superman vup revcrunch hipraise deadbug climber burpee jack inchworm".split(" "));
    const freeDB=new Set("shrug sideraise dbpress arnold rearraise frontraise lunge curl hammer overhead twist goblet rdldb rdl1 trikick sidebend farmer".split(" "));
    const eq={bb:"バーベル",db:"ダンベル",kb:"ケトルベル",mc:"マシン",cb:"ケーブル",bw:"自重",hm:"家の道具",aux:"台・バー等",etc:"未分類"};
    const all=Object.keys(eq);
    function equipment(n){
      const e=moveOf(n);
      if(!e||!eq[e.q])return ["etc"];
      return [e.q,...((e.q==="bw"&&!floor.has(e.f))||(e.q==="db"&&!freeDB.has(e.f))?["aux"]:[])];
    }
    const safe=n=>esc(String(n));
    const part=n=>moveOf(n)?.p[0]||ownMoves()[n]?.[3]||"";
    const named=n=>moveOf(n)?.n||n;
    const total=x=>x.reduce((s,r)=>s+r.c,0);
    const time=v=>v%60?(v<60?"":Math.floor(v/60)+"分")+String(v%60).padStart(2,"0")+"秒":v/60+"分";
    const int=(x,lo,hi,def)=>Number.isInteger(+x)&&+x>=lo&&+x<=hi?+x:def;
    const arr=row=>[row.n,row.c,row.h,row.r,row.k];
    function item([n,c,h,r,k],prev){
      const u=unitOf(n),old=prev.get(n);
      const duration=u==="回"?0:(u==="分"?60:1)*(old?Math.max(...old.rows.map(s=>s[1])):u==="分"?1:30);
      return {n,c:int(c,1,10,+c>10?10:1),h:u==="回"?int(h,0,100,0):0,r:within(+r,.5,10)?+r:2,k:["d","f"].includes(k)?k:"",duration,pin:false};
    }
    function estimate(rows,config){
      let work=0,idle=0,change=0;
      const times=rows.map((row,j)=>{
        const rest=Math.round(row.r*60);
        work+=row.c*(row.duration||config.work);
        idle+=(row.c-1)*rest;
        const end=config.prep*60+work+idle+change;
        if(j<rows.length-1)change+=Math.max(rest,config.change*60);
        return end;
      });
      return {times,work,idle,change,seconds:work+idle+change+config.prep*60};
    }
    // 固定した種目と休憩は維持。短縮した種目の特別な最終セットは通常に戻す。
    function shorten(rows,cfg,even){
      const counts=rows.map(e=>e.pin?e.c:0);
      const collect=()=>rows.flatMap((e,i)=>counts[i]?[{...e,c:counts[i],k:counts[i]===e.c?e.k:""}]:[]);
      const fits=()=>estimate(collect(),cfg).seconds<=cfg.limit*60;
      if(!fits())return null;
      for(let pass=0;pass<(even?10:1);pass++)rows.forEach((row,i)=>{
        if(row.pin)return;
        const before=counts[i],min=before?before+1:Math.min(2,row.c);
        for(let n=even?Math.min(row.c,min):row.c;n>=min;n--){
          counts[i]=n;
          if(fits())return;
          counts[i]=before;
        }
      });
      return collect();
    }
    const link=(key="today",title="今日だけ組み替え")=>mpUnlocked()?`<button type="button" class="btn" data-fit40="${safe(key)}">${safe(title)}</button>`:"";
    function snapshot(){
      const d=today(),mon=monOf(d),prev=new Map(),week=new Map(),counts=new Map(),S=mySets(),records=logs().filter(l=>l.d<=d).sort((a,b)=>a.d-b.d);
      const recent=records.filter(l=>l.k==="g");
      for(const log of recent){
        const main=new Map();
        for(const [n,sets] of log.x){
          const rows=real(sets);if(!rows.length)continue;
          if(!main.has(n))main.set(n,[]);
          main.get(n).push(...rows);
          if(log.d>=mon){
            week.set(part(n),(week.get(part(n))||0)+rows.length);
            counts.set(n,(counts.get(n)||0)+rows.length);
          }
        }
        for(const [n,rows] of main)prev.set(n,{d:log.d,rows});
      }
      return {d,mon,prev,week,counts,S,records,recent};
    }
    function origins(key,snap){
      const {d,records,recent,S}=snap,list=[];
      const add=(id,title,x,min=0,note="")=>{if(x?.length)list.push({id,title,x,min,note})};
      const value=todayV(S,records),remaining=leftOf(records.filter(l=>l.d===d),value,S);
      const due=setBy(S,remaining);
      if(due)add("due","今日の予定 ・ "+due.n,due.x);
      const work=planOk();
      if(work&&work.a.goal!=="swim"&&Number.isInteger(work.start)&&work.start<=d&&d<work.start+28){
        const a=work.a,w0=Math.floor((d-work.start)/7);
        for(let w=0;w<4;w++)menu(a,w).forEach(([title],i)=>{
          const p=planPart(a,title),id=`c:${w}-${i}`;
          if(p&&(w===w0||id===key)&&!work.done?.[`${w}-${i}`])add(id,`計画 ${w+1}週 ${i+1}日目 ・ ${p}`,planItems(a,w,p),0,"週の計画はそのままです。調整分は「できた」に自動反映しません。");
        });
      }
      const from=(id,m,label,note)=>{if(m)add(id,label+menuTitle(m),makeMenu(m).items.map(v=>[v.n,v.s,v.hi,v.rest,""]),+m.min,note)};
      if(key.startsWith("m:"))from(key,readMenu(key.slice(2)),"選んだ案 ・ ","");
      const suggested=gymAuto(records);
      from("auto",suggested.m,"自動 ・ ",suggested.rest?"続けて記録があります。休む選択肢もあります。":"");
      for(const x of S.s)add("s:"+x.id,"マイセット ・ "+x.n,x.x);
      for(const l of recent.slice().reverse().filter(l=>l.x.some(z=>real(z[1]).length)).slice(0,8)){
        const x=l.x.filter(z=>real(z[1]).length).map(([n,s,h])=>[n,real(s).length,h,restOf(n),""]);
        add("r:"+l.id,"記録 "+dstr(l.d)+" ・ "+l.n,x,0,"アップを除いたセット数を利用。休憩は現在の設定、種類はふつうです。");
      }
      return list;
    }
    const clone=o=>JSON.parse(JSON.stringify(o));
    let active;
    const css=`#lt40{padding:0;margin:auto;border:0;border-radius:23px;max-height:94vh;max-height:94dvh;width:min(calc(100vw - 16px),510px);height:min(94vh,950px);height:min(94dvh,950px);max-width:none;background:#f6f9f7;color:#153c39;line-height:1.5;box-shadow:0 14px 60px #031d3055;font-size:14px;overflow:hidden}
#lt40[open]{display:flex;flex-direction:column}
#lt40::backdrop{background:rgba(4,25,27,.64)}
#lt40 *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
#lt40 button,#lt40 select,#lt40 input{appearance:auto;-webkit-tap-highlight-color:transparent;font:inherit;line-height:1.3;background:#e5efeb;border:none;color:#174542;border-radius:12px;height:auto;min-height:43px;max-width:100%;font-weight:650;padding:9px 6px;cursor:pointer}
#lt40 select,#lt40 input{display:block;width:100%;font-size:16px;font-weight:500;padding:8px 4px;border:1px solid #c0d6d0;background:white;border-radius:10px;margin:4px 0}
#lt40 button:disabled{opacity:.47}
#lt40 button[aria-pressed=true],#lt40 .ltStart{background:#0d564e;color:#fff}
#lt40 label,#lt40 small,#lt40 p{display:block;font-size:13px;line-height:1.52;color:#47655f}
#lt40 label{font-weight:650}
#lt40 p{margin:5px 0}
#lt40 #ltBody{display:block;padding:10px 13px 16px;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;min-height:0;flex:1;margin:0;scroll-padding:10px}
#lt40 header,#lt40 footer{position:static;display:flex;align-items:center;justify-content:space-between;flex:none;background:white;min-height:0;margin:0;padding:7px 12px;box-shadow:none;border-bottom:1px solid #dbe8e4}
#lt40 header b{font-size:17px;letter-spacing:.025em;color:#16413e}
#lt40 button.ltSmall{font-size:13px;padding:5px 12px;min-height:37px;flex:none}
#lt40 footer{display:block;padding-bottom:max(env(safe-area-inset-bottom),10px);border-bottom:0;border-top:1px solid #dbe8e4}
#lt40 #ltMessage:not(:empty){padding:7px 13px;background:#fff0c5;color:#604812;font-size:13px;max-height:17vh;overflow:auto}
#lt40 .ltFoot{display:grid;grid-template-columns:49px 49px 1fr;gap:6px}
#lt40 .ltFoot button{min-height:46px}
#lt40 .ltHero{background:linear-gradient(110deg,#113438,#125952);border-radius:18px;margin:10px 0;padding:13px;color:white}
#lt40 .ltHero b{font-size:21px;letter-spacing:-.04em;color:#fff}
#lt40 .ltHero em{padding:4px 8px;background:#d6fc95;color:#193a1b;font-size:12px;font-style:normal;border-radius:8px;font-weight:700}
#lt40 .ltHero em.ltBad{background:#ffda97;color:#693b10}
#lt40 .ltHero .ltLine,#lt40 .ltHero small,#lt40 .ltHero p,#lt40 .ltHero label{font-size:13px;color:#d5eae6}
#lt40 .ltMeter{display:flex;overflow:hidden;background:#426566;height:9px;border-radius:6px;margin:11px 0 6px}
#lt40 .ltTime{display:grid;grid-template-columns:1.5fr repeat(4,1fr);align-items:center;gap:4px;margin:11px 0 5px}
#lt40 .ltTime label{display:flex;align-items:center;background:white;color:#114944;border-radius:10px;padding-right:4px;gap:2px}
#lt40 .ltTime input{margin:0;padding:4px 0;text-align:center;border:none;font-weight:750;color:#173e3b;appearance:textfield}
#lt40 .ltTime input::-webkit-inner-spin-button{appearance:none}
#lt40 .ltHero button{background:#ffffff1a;color:#eafcf9;font-size:13px;padding-inline:4px}
#lt40 .ltTime button[aria-pressed=true]{background:#d6fc95;color:#123c36}
#lt40 .ltHero button.ltSmall{font-size:12px;background:transparent;text-decoration:underline;text-underline-offset:3px}
#lt40 .ltLine{display:flex;justify-content:space-between;align-items:center;gap:5px}
#lt40 h3{margin:11px 0;font-size:16px;color:#153a36}
#lt40 .ltGrid,#lt40 .ltGrid3{display:grid;gap:7px;grid-template-columns:repeat(2,minmax(0,1fr));margin:7px 0}
#lt40 .ltGrid3{grid-template-columns:repeat(3,minmax(0,1fr))}
#lt40 .ltWrap{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
#lt40 .ltPill{font-size:13px;min-height:37px;padding:6px 9px;border-radius:24px}
#lt40 .ltCard,#lt40 .ltRow,#lt40 .ltOption{background:white;border:1px solid #d3e3dc;border-radius:15px;padding:12px;margin:8px 0}
#lt40 .ltWarm,#lt40 .ltBlock{background:#fff5dc;border-color:#efd392;color:#6c4019}
#lt40 .ltBlocked{background:#ffe1ac;color:#6f3d14;padding:6px 10px}
#lt40 .ltFit{background:white;color:#61400a;border:1px solid #efd392}
#lt40 .ltFit small{color:#76531b;font-weight:450;margin-top:2px}
#lt40 .ltWarm small{font-size:12px}
#lt40 .ltRow{overflow:hidden;padding:0}
#lt40 .ltFront{width:100%;display:grid;grid-template-columns:30px 1fr 16px;align-items:center;gap:8px;text-align:left;padding:10px;border-radius:0;background:transparent;font-weight:500}
#lt40 .ltFront b,#lt40 .ltOption b{display:block;color:#103e38;font-size:16px;line-height:1.5;margin:2px 0}
#lt40 .ltIdx{background:#e3f2e8;border-radius:10px;padding:7px 3px;text-align:center;color:#19765e;font-size:14px;font-weight:bold}
#lt40 .ltFront i{font-style:normal;font-size:17px}
#lt40 .ltFront small{color:#50716b;font-size:12px}
#lt40 .ltFront[aria-expanded=true]{background:#e7f5ed}
#lt40 .ltEdit{padding:10px}
#lt40 .ltWide{width:100%;margin:5px 0}
#lt40 .ltOption{display:block;width:100%;text-align:left;font-weight:500}
#lt40 .ltOption em{font-style:normal;font-size:12px;color:#135543}
#lt40 summary{cursor:pointer;line-height:1.5;padding-block:5px;font-weight:700}
@media(max-width:355px){#lt40 #ltBody{padding-inline:10px}#lt40 .ltHero{padding:11px 9px}#lt40 .ltHero b{font-size:19px}#lt40 .ltHero em,#lt40 .ltHero .ltLine{font-size:12px}#lt40 .ltTime button{font-size:12px;padding-inline:1px}#lt40 .ltGrid,#lt40 .ltGrid3{gap:4px}#lt40 .ltFoot{grid-template-columns:44px 44px 1fr}#lt40 .ltFoot button{font-size:13px}}`;
    function open(key="today"){
      if(!mpUnlocked()){location.hash="myset";return}
      if(active?.open)return;
      const snap=snapshot(),sources=origins(key,snap);
      const {prev,week,counts}=snap;
      const known=new Map();
      for(const set of snap.S.s)for(const row of set.x)if(!known.has(row[0]))known.set(row[0],row);
      const box=document.createElement("dialog");active=box;box.id="lt40";box.setAttribute("aria-label","今日だけ組み替え");
      const btn=(id,label,cls="",attrs="")=>`<button type="button" data-lt40="${safe(id)}" class="${cls}" ${attrs}>${label}</button>`;
      const pressed=v=>`aria-pressed="${v}"`;
      const opts=(values,sel)=>values.map(([v,l])=>`<option value="${safe(v)}"${sel==v?" selected":""}>${safe(l)}</option>`).join("");
      const selector=(id,title,values,sel)=>`<label>${title}<select data-ltfield="${id}">${opts(values,sel)}</select></label>`;
      const q=s=>box.querySelector(s),field=k=>q(`[data-ltfield="${k}"]`);
      const options=(numbers,unit)=>numbers.map(n=>[n,n+unit]);
      let cfg,original,stack=[],nextStack=[],editing=-1,pick=null,note="",pane="",dirty=false,pending="";
      function init(src){
        const seen=new Set(),x=src.x.map(r=>item(r,prev)).filter(r=>!seen.has(named(r.n))&&seen.add(named(r.n)));
        const cut=x.slice(0,20);
        cfg={id:src.id,x:cut,held:[],limit:src.min||45,prep:5,work:45,change:2,gear:[...all],name:""};
        if(!src.min)cfg.limit=Math.min(180,Math.max(10,5*Math.ceil(estimate(cut,cfg).seconds/300)));
        cfg.name=title(src.title,mySets());
        original=clone(cfg);stack=[];nextStack=[];editing=-1;pick=null;pane="";dirty=false;pending="";
        note=x.length>=21||src.x.length>x.length||src.x.some(r=>r[1]>10)?"同名は最初の1件。最大20種目・各10セットにまとめました。":"";
      }
      function title(n,S){
        const base=n.split(" ・ ").at(-1).slice(0,20).trim()||"筋トレ";
        let j=1,label;
        do{label=base+"（調整"+(j===1?"":j)+"）";j++}while(S.s.some(x=>x.n===label));
        return label;
      }
      function push(){
        stack.push(clone(cfg));if(stack.length>25)stack.shift();nextStack=[];pending="";dirty=true;note="";
      }
      const available=n=>equipment(n).every(k=>cfg.gear.includes(k));
      const gear=n=>equipment(n).map(v=>eq[v]).join("＋");
      const issues=()=>cfg.x.filter(x=>!available(x.n));
      const asSets=n=>`${n}セット`;
      const valid=()=>cfg.x.length&&!issues().length&&estimate(cfg.x,cfg).seconds<=cfg.limit*60;
      const clock=v=>{
        const d=new Date(Date.now()+v*1000);
        return (d.getDate()!==new Date().getDate()?"翌":"")+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
      };
      function history(n){
        const l=prev.get(n);if(!l)return "本番の記録なし";
        return "前回 "+dstr(l.d)+"　"+l.rows.slice(0,3).map(([w,r])=>(w&&unitOf(n)!=="分"?w+"kg×":"")+r+unitOf(n)).join(" / ")+(l.rows.length>3?" ほか":"");
      }
      function summary(){
        const {seconds:end,work,idle,change}=estimate(cfg.x,cfg),diff=cfg.limit*60-end;
        const left=diff<0?time(-diff)+" 超過":diff?time(diff)+" 余裕":"時間ぴったり";
        const bar=(s,c)=>`<i style="width:${s*100/Math.max(end,cfg.limit*60)}%;background:${c}"></i>`;
        return `<div class="ltHero"><div class="ltLine"><b>約${time(end)}</b><em class="${diff<0?"ltBad":""}">${left}</em></div>
        <div class="ltMeter">${bar(cfg.prep*60,"#9cbdbe")}${bar(work,"#cefa90")}${bar(idle,"#67dec1")}${bar(change,"#ffce75")}</div>
        <div class="ltLine ltNote"><span>${cfg.x.length}種目 / ${asSets(total(cfg.x))}</span><span>今から ${clock(end)} 頃まで</span></div>
        <div class="ltTime"><label><input type="number" min="10" max="180" inputmode="numeric" data-ltfield="limit" value="${cfg.limit}" aria-label="使える時間（分）">分</label>
          ${[15,30,45,60].map(v=>btn("limit:"+v,v+"分","",pressed(cfg.limit===v))).join("")}</div>
        <div class="ltLine"><span>使える時間を選択</span>${btn("pane:options","内訳・見積もり","ltSmall",pressed(pane==="options"))}</div>
        ${pane==="options"?`<div class="ltInner"><p>準備 ${cfg.prep}分 ・ 動作 ${time(work)}<br>セット間 ${time(idle)} ・ 種目間 ${time(change)}</p>
        <div class="ltGrid3">
        ${selector("prep","準備",options([0,5,10,15,20,30],"分"),cfg.prep)}
        ${selector("work","1組",options([30,45,60,75,90,120],"秒"),cfg.work)}
        ${selector("change","移動",options([0,1,2,3,5,10],"分"),cfg.change)}</div>
        <small>セット間は各休憩、種目間は直前の休憩と移動の長い方で計算。最後の休憩は含みません。秒・分の種目は個別の見積もりを使います。追加のアップや待ち時間は準備に含めてください。</small></div>`:""}
        </div>`;
      }
      function gearOptions(){
        return `<div class="ltCard"><div class="ltWrap">${btn("preset:all","すべて")}${btn("preset:bw","床のみ")}${btn("preset:db","床＋ダンベル")}</div>
          <div class="ltWrap">${all.map(k=>btn("gear:"+k,eq[k],"ltPill",pressed(cfg.gear.includes(k)))).join("")}</div>
          <small>使えるものを選びます。台やバーが必要な自重種目は床のみから除外。表示は代表器具です。必要な設備は自分でも確認してください。</small></div>`;
      }
      function weekView(){
        const after=new Map();cfg.x.forEach(z=>after.set(part(z.n),(after.get(part(z.n))||0)+z.c));
        const parts=[...new Set([...after.keys(),...week.keys()])];
        return `<div class="ltCard"><h3>月曜から今日まで</h3><small>記録済み ＋ 今回の案 → 合計の見込み</small>
         ${parts.map(v=>`<div class="ltLine"><b>${safe(partName(v))}</b><span>${week.get(v)||0} ＋ ${after.get(v)||0} → <strong>${asSets((week.get(v)||0)+(after.get(v)||0))}</strong></span></div>`).join("")||"まだありません"}
         <small>主な部位を各種目1つだけ集計。アップ・下書き・未来日は除きます。目標量や回復の判定ではありません。</small></div>`;
      }
      function shortenOptions(){
        const diff=estimate(cfg.x,cfg).seconds-cfg.limit*60;
        if(diff<=0)return "";
        const preview=even=>{
          const short=shorten(cfg.x,cfg,even);
          return !short?.length?"":btn("fit:"+(even?1:0),`${even?"種目数を優先":"前の種目を優先"}<small>${short.length}種目 ・ ${asSets(total(short))}<br>${time(estimate(short,cfg).seconds)}</small>`,"ltFit");
        };
        const a=preview(false),b=preview(true);
        return `<div class="ltCard ltWarm"><b>休憩を削らず収める</b>${a||b?`<div class="ltGrid">${a+b}</div>
          <small>固定は全セット維持。他は原則2セットから。減らした種目の最後は通常セットです。</small>`:`<p>固定と準備を残すと収まりません。時間か固定を見直してください。</p>`}</div>`;
      }
      const range=(v,nums,unit)=>options([...new Set([...nums,v])].sort((a,b)=>a-b),unit);
      function card(r,i,end){
        const {n,pin}=r,blocked=!available(n),show=editing===i;
        const reps=r.h&&unitOf(n)==="回"?` × ${r.h}回`:"",kind=r.k?(r.k==="d"?"・最後ドロップ":"・最後フォースト"):"";
        const lines=prev.get(n)?.rows;
        const detail=()=>`<div class="ltEdit"><small>${safe(history(n))}<br>今週この種目は ${counts.get(n)||0}セット ・ ${safe(partName(part(n)))}</small>
        ${lines?.length>3?`<details><summary>前回の全セット</summary><small>${safe(setText(lines,n))}</small></details>`:""}
        <div class="ltGrid3">${selector("c:"+i,"セット数",options([1,2,3,4,5,6,7,8,9,10],""),r.c)}
        ${r.duration?selector("duration:"+i,"1組の目安",range(r.duration,unitOf(n)==="分"?[60,120,180,300,600,900,1200,1800,2700,3600]:[10,15,20,30,45,60,75,90,120],"").map(([v])=>[v,time(v)]),r.duration):
          selector("h:"+i,"目標",range(r.h,[0,1,2,3,4,5,6,7,8,9,10,12,15,20,25,30,40,50,60,80,100],"回").map(([v,l])=>[v,v?l:"自由"]),r.h)}
        ${selector("r:"+i,"休憩",range(r.r,[.5,1,1.5,2,2.5,3,4,5,6,8,10],"").map(([v])=>[v,time(Math.round(v*60))]),r.r)}</div>
        ${r.duration?"<small>1組の目安は見積もり専用。最初は前回の最長値、未記録なら30秒または1分です。</small>":""}
        <div class="ltGrid">${btn("pin:"+i,pin?"固定を外す":"セット数を固定","",pressed(pin))}${btn("swap:"+i,"種目を変更")}</div>
        <div class="ltGrid3">${btn("up:"+i,"↑ 前へ","",i===0?"disabled":"")}${btn("down:"+i,"↓ 後へ","",i===cfg.x.length-1?"disabled":"")}${btn("hold:"+i,"外す")}</div></div>`;
        return `<section id="ltRow${i}" class="ltRow${blocked?" ltBlock":""}"><button class="ltFront" type="button" data-lt40="row:${i}" aria-expanded="${show}">
        <span class="ltIdx">${String(i+1).padStart(2,"0")}</span><span><small>${safe(gear(n))}${pin?" ・ 固定":""}</small>
        <b>${safe(n)}</b><span>${asSets(r.c)}${reps} ・ 休憩${time(Math.round(r.r*60))}${kind}</span>
        <small>開始から ${time(end)} で終了</small></span><i>${show?"−":"＋"}</i></button>
        ${show?detail():""}${!show&&blocked?`<div class="ltBlocked">器具が合いません<div class="ltGrid">${btn("swap:"+i,"代わりを探す")}${btn("hold:"+i,"今日は外す")}</div></div>`:""}</section>`;
      }
      function candidates(){
        const before=pick.i<0?null:cfg.x[pick.i],search=pick.query.trim().normalize("NFKC").toLowerCase().replace(/\s/g,"");
        const has=new Set(cfg.x.map(r=>named(r.n)));
        const possible=LIB.filter(z=>available(z.n)&&!has.has(z.n)&&(!pick.group||z.p.includes(pick.group))
          &&(!search||(z.n+z.sub+z.f+gear(z.n)).normalize("NFKC").toLowerCase().replace(/\s/g,"").includes(search)));
        const rank=z=>{
          const kind=before&&moveOf(before.n)?.ty===z.ty?1:0;
          const familiar=prev.has(z.n)?1:0;
          const prime=pick.group===z.p[0]?1:0;
          return pick.order==="often"?(prev.get(z.n)?.d||0):pick.order==="week"?-(week.get(z.p[0])||0)*100-(counts.get(z.n)||0):prime*100+kind*10+familiar;
        };
        possible.sort((a,b)=>rank(b)-rank(a));
        const rows=possible.slice(0,pick.cap).map(z=>{
          const key=LIB.indexOf(z),x=choice(z);
          const result=cfg.x.slice();if(before)result[pick.i]=x;else result.push(x);
          const delta=estimate(result,cfg).seconds-estimate(cfg.x,cfg).seconds;
          const tag=delta?(delta<0?"−":"＋")+time(Math.abs(delta)):"時間同じ";
          return btn("choose:"+key,`<span class="ltLine"><small>${safe(gear(z.n))} ・ ${safe(partName(z.p[0]))}</small><em>${tag}</em></span><b>${safe(z.n)}</b>
          <span>${asSets(x.c)} ・ 休憩${time(Math.round(x.r*60))} ・ 今週 ${counts.get(z.n)||0}組</span><small>${safe(history(z.n))}</small>`,"ltOption");
        });
        return `<p>候補 ${possible.length}件　${before?"選ぶと入れ替え":"選ぶと最後に追加"}</p>`+rows.join("")+(possible.length>rows.length?btn("more","ほかの候補","ltWide"):!rows.length?"<p>候補がありません。部位を「すべて」にするか、使える道具を見直してください。</p>":"");
      }
      function choice(z){
        const current=pick.i<0?null:cfg.x[pick.i],n=z.n,own=snap.S.p[n],set=known.get(n);
        const c=prev.get(n)?.rows.length||(z.ty==="m"?1:3);
        const row=item(Array.isArray(own)?[n,...own.slice(0,3)]:set?set.slice(0,4):[n,c,z.ty==="b"?12:15,z.ty==="b"?2.5:z.ty==="s"?1.5:1],prev);
        if(current){
          row.c=current.c;row.pin=current.pin;
          row.r=Math.max(row.r,current.r);
        }
        // 回数と種類は交換元から持ち越さない。
        row.k="";
        return row;
      }
      function picker(){
        const x=cfg.x[pick.i];
        return `<section class="ltCard"><b>${x?safe(x.n)+" を変更":"種目を追加"}</b><p>使える道具で絞り込み。${x?"セット数は維持し、休憩は短くしません。":"初期値は種目の設定や記録から。"}目的や負荷が同等とは限りません。</p>
        <input type="search" aria-label="種目名や別名を検索" data-ltfield="query" placeholder="名前・別名で探す" maxlength="50" value="${safe(pick.query)}">
        <div class="ltGrid">${selector("group","部位",[["","すべて"],...[...new Set(LIB.flatMap(z=>z.p))].map(v=>[v,partName(v)])],pick.group)}
        ${selector("order","並び順",[["match","部位・種類"],["often","最近やった順"],["week","今週少ない部位"]],pick.order)}</div></section>
        <div id="ltResults">${candidates()}</div>`;
      }
      function deltaView(){
        const from=original.x,to=cfg.x,used=estimate(from,cfg).seconds,now=estimate(to,cfg).seconds;
        const stats=r=>`${asSets(r.c)}${r.h?" × "+r.h+"回":r.duration?" × "+time(r.duration):""} / 休憩${time(Math.round(60*r.r))}${r.k?(r.k==="d"?"・ドロップ":"・フォースト"):""}`;
        const diff=from.flatMap((r,i)=>{
          const j=to.findIndex(z=>r.n===z.n);
          if(j<0)return [`<p>外す ・ ${safe(r.n)} ${asSets(r.c)}</p>`];
          const e=to[j],a=stats(r),b=stats(e);
          if(i===j&&a===b)return [];
          return [`<p><b>${safe(e.n)}</b> ${i!==j?(i+1)+"番 → "+(j+1)+"番":""}${a!==b?"<br>"+a+" → "+b:""}</p>`];
        }).concat(to.filter(e=>!from.some(r=>r.n===e.n)).map(r=>`<p>追加 ・ ${safe(r.n)}　${stats(r)}</p>`));
        if(!diff.length)return "";
        return `<details id="ltDiff" class="ltCard"><summary>元の案からの変更 ・ ${used===now?"同じ時間":time(Math.abs(used-now))+(now<used?"短縮":"追加")}</summary>
          <small>準備・移動・1組の時間を同じにして比較</small><b>${asSets(total(from))} → ${asSets(total(to))}</b>${diff.join("")}</details>`;
      }
      function editor(){
        const src=sources.find(z=>z.id===cfg.id),ends=estimate(cfg.x,cfg).times,blocked=issues().length;
        return `${selector("source","もとにするメニュー",sources.map(z=>[z.id,z.title]),cfg.id)}
          ${pending?`<section class="ltCard ltWarm">編集中の案を閉じて「${safe(pending.title)}」に切り替えますか？<div class="ltGrid">${btn("switch","切り替える")}${btn("stay","戻る")}</div></section>`:""}
          ${plan0()?.a.pain==="yes"?"<p class=\"ltBlock\">計画に痛みや治療中の病気の回答があります。始める前に医師などに運動の可否を相談してください。</p>":""}
          ${src.note?`<small>${safe(src.note)}</small>`:""}
          ${summary()}
          <div class="ltGrid">${btn("pane:gear",blocked?`道具 ・ ${blocked}件を確認`:cfg.gear.length===all.length?"使える道具":`道具 ${cfg.gear.length}種類`,blocked?"ltBlocked":"",pressed(pane==="gear"))}
          ${btn("pane:week","今週と比べる","",pressed(pane==="week"))}</div>
          ${pane==="gear"?gearOptions():pane==="week"?weekView():""}
          <div id="ltShort">${shortenOptions()}</div>
          ${deltaView()}<div class="ltLine"><h3>今日の順番</h3>${btn("add","＋ 種目を追加","ltSmall",cfg.x.length>=20?"disabled":"")}</div>
          ${cfg.x.map((r,i)=>card(r,i,ends[i])).join("")||"<p>種目を追加してください。</p>"}
          ${cfg.held.length?`<details class="ltCard" id="ltHeld"><summary>今日外した種目　${cfg.held.length}</summary>${cfg.held.map((r,i)=>btn("restore:"+i,"＋ "+safe(r.n)+" を戻す","ltWide")).join("")}</details>`:""}
          <div class="ltLine"><p>元の予定は完了になりません。</p>${btn("reset","初期案へ","ltSmall")}</div>
          <p>回数・時間は目安です。痛みの出る種目は中止してください。18歳未満の方は大人の見ているところで軽めから始めてください。</p>
          <details class="ltCard" id="ltSave"><summary>別のマイセットとして残す</summary><label>新しい名前<input maxlength="30" data-ltfield="name" value="${safe(cfg.name)}"></label>
          <p>種目・セット数・目標回数・休憩・最後の種類を追加します。時間枠と固定は今回のみ。予定や曜日は変更しません。</p>${btn("save","新規保存する","ltWide")}</details>`;
      }
      function footer(){
        if(pick)return btn("cancelPick","変更せず戻る","ltWide");
        const saved=draft(),blocked=issues().length,empty=!cfg.x.length;
        const message=saved?"下書きあり ・ 続きへ":empty?"種目を追加":blocked?"道具を確認":"時間を調整";
        return `<div class="ltFoot">${btn("undo","戻す","",!stack.length?"disabled":"")}${btn("redo","進む","",!nextStack.length?"disabled":"")}
          ${saved?btn("resume",message,"ltStart"):valid()?btn("begin","この案で記録を始める","ltStart"):btn(empty?"add":blocked?"nextIssue":"fitView",message,"ltStart")}</div>`;
      }
      function say(text){
        note=text;q("#ltMessage").textContent=text;
      }
      function render(move){
        const body=q("#ltBody"),scroll=body.scrollTop;
        body.innerHTML=pick?picker():editor();q("#ltFooter").innerHTML=footer();say(note);
        body.scrollTop=move==="top"?0:scroll;
        if(move&&move!=="top")q(move)?.scrollIntoView({block:"nearest"});
      }
      function close(){
        window.removeEventListener("hashchange",close);
        if(active===box)active=null;
        if(box.open)box.close();
        box.remove();
      }
      function permission(){
        if(!mpUnlocked()){close();location.hash="myset";return false}
        return true;
      }
      function begin(){
        if(draft()){note="別の下書きがあります。上書きせず、続きから開けます。";return render()}
        if(!valid())return say("時間と使える道具を確認してください。");
        if(snap.d!==today())return say("日付が変わりました。閉じてから開き直してください。");
        const s={x:cfg.x.map(arr)},label=title(sources.find(z=>z.id===cfg.id).title,mySets());
        if(!startLog(label,setItems(s),"",true))return say("下書きを保存できません。端末の空き容量をご確認ください。");
        close();
      }
      function save(){
        if(!cfg.x.length)return say("種目がありません。");
        const S=mySets(),n=cfg.name.trim();
        if(!n||n.length>30)return say("名前は1〜30文字で入力してください。");
        if(S.s.some(s=>s.n===n))return say("同名のセットがあります。別の名前を付けてください。");
        if(S.s.length>=30)return say("マイセットは30件までです。保存せず今回だけ記録できます。");
        if(n.endsWith("（計画）"))return say("末尾の（計画）は週の計画用です。別の名前を使ってください。");
        S.s.push({id:newId(),n,x:cfg.x.map(arr)});
        if(!putSets(S))return say("保存できませんでした。空き容量をご確認ください。");
        if(location.hash==="#myset"||location.hash==="#log"&&!draft())drawLog();
        say("「"+n+"」を追加しました。曜日は変更していません。");
      }
      function hasMove(n){
        return cfg.x.some(r=>named(r.n)===named(n));
      }
      function openPicker(i){
        pick={i,group:i>=0?part(cfg.x[i].n):"",order:"match",query:"",cap:12};
        note="";render("top");
      }
      function hold(row){
        cfg.held=cfg.held.filter(z=>named(z.n)!==named(row.n));
        cfg.held.unshift(row);cfg.held=cfg.held.slice(0,40);
      }
      function event(e){
        const b=e.target.closest("[data-lt40]");if(!b||!box.contains(b))return;
        const [k,v]=b.dataset.lt40.split(":"),i=+v,r=cfg.x[i];
        if(k==="close")return close();
        if(!permission())return;
        const bad=field("limit")&&!int(field("limit").value,10,180,0);
        if(bad&&["begin","fit","fitView"].includes(k))return say("使える時間は10〜180分です。");
        if(k==="resume"){close();location.hash="log";return}
        if(k==="begin")return begin();
        if(k==="save")return save();
        if(k==="row"){editing=editing===i?-1:i;return render("#ltRow"+i)}
        if(k==="pane"){pane=pane===v?"":v;return render(pane==="options"?".ltInner":pane?".ltCard":null)}
        if(k==="fitView")return render(".ltWarm");
        if(k==="nextIssue")return render(".ltBlock");
        if(k==="switch"){if(pending)init(pending);return render("top")}
        if(k==="stay"){pending="";return render()}
        if(k==="add")return cfg.x.length<20?openPicker(-1):say("20種目までです。");
        if(k==="swap")return openPicker(i);
        if(k==="more"){pick.cap+=20;q("#ltResults").innerHTML=candidates();return}
        if(k==="cancelPick"){const id=pick.i;pick=null;return render(id<0?"top":"#ltRow"+id)}
        if(k==="choose"){
          const z=LIB[i];
          if(!pick||!z||hasMove(z.n)||!available(z.n))return;
          const row=choice(z);push();
          editing=pick.i<0?cfg.x.length:pick.i;cfg.x[editing]=row;
          cfg.held=cfg.held.filter(y=>named(y.n)!==named(row.n));
          pick=null;note="セット数・目標・休憩を確認してください。";return render("#ltRow"+editing);
        }
        if(k==="undo"||k==="redo"){
          const f=k==="undo"?stack:nextStack,g=f===stack?nextStack:stack;
          if(!f.length)return;
          g.push(clone(cfg));cfg=f.pop();dirty=!!stack.length;editing=-1;pending="";note=k==="undo"?"1つ戻しました。":"やり直しました。";
          return render("top");
        }
        if(k==="fit"){
          const after=shorten(cfg.x,cfg,!!i);
          if(!after?.length)return say("固定を保つと収まりません。");
          push();
          const omitted=cfg.x.filter(x=>!after.some(y=>x.n===y.n)),reduced=total(cfg.x)-total(after);
          omitted.reverse().forEach(hold);cfg.x=after;editing=-1;pane="";
          note=`${reduced}セット減。${omitted.length?omitted.length+"種目を「今日外した種目」に移動。":""}元の内容は保持しています。`;
          return render("top");
        }

        if(k==="restore"){
          const z=cfg.held[i];if(!z||hasMove(z.n))return say("すでに含まれています。");
          if(cfg.x.length>=20)return say("20種目までです。");
          push();cfg.held.splice(i,1);cfg.x.push(z);editing=cfg.x.length-1;
          return render("#ltRow"+editing);
        }
        if(k==="gear"||k==="preset"){
          if(k==="gear"&&cfg.gear.length===1&&cfg.gear[0]===v)return say("使える道具を1つ以上残してください。");
          push();cfg.gear=k==="preset"?(v==="all"?[...all]:v==="db"?["bw","db"]:["bw"]):cfg.gear.includes(v)?cfg.gear.filter(x=>x!==v):[...cfg.gear,v];
          const n=issues().length;
          note=n?n+"種目で道具が合いません。変更か、今日は外すを選べます。":"使える道具に収まっています。";
          return render();
        }
        if(k==="reset"){push();cfg=clone(original);pane="";editing=-1;return render("top")}
        if(k==="limit"){push();cfg.limit=i;return render()}
        if(!r)return;
        if(k==="pin"){push();r.pin=!r.pin;note=r.pin?"短縮してもこの種目の全セットを残します。":"固定を外しました。"}
        else if(k==="hold"){push();hold(cfg.x.splice(i,1)[0]);editing=-1;note="外した種目は後から戻せます。"}
        else if(k==="up"||k==="down"){
          const j=i+(k==="up"?-1:1);if(!cfg.x[j])return;
          push();[cfg.x[i],cfg.x[j]]=[cfg.x[j],cfg.x[i]];editing=j;
        }else return;
        render(editing<0?null:"#ltRow"+editing);
      }
      function update(e){
        const t=e.target,id=t.dataset.ltfield;if(!id||!permission())return;
        const [k,s]=id.split(":"),v=+t.value;
        if(k==="query"||k==="name")return;
        if(k==="source"){
          if(t.value===cfg.id)return;
          const src=sources.find(z=>z.id===t.value);if(!src)return;
          if(dirty)pending=src;else init(src);
          return render("top");
        }
        if(k==="limit"){
          if(!int(v,10,180,0)){t.value=cfg.limit;say("使える時間は10〜180分です。元の値に戻しました。")}
          return;
        }
        if(pick){
          if(k==="group"||k==="order"){
            pick[k]=t.value;pick.cap=12;q("#ltResults").innerHTML=candidates();
          }
          return;
        }
        if(k==="prep"||k==="work"||k==="change"){
          push();cfg[k]=v;return render();
        }
        if(["c","h","r","duration"].includes(k)&&cfg.x[+s]){
          push();const row=cfg.x[+s];
          if(k==="c"&&row.k&&row.c>v){row.k="";note="セット数を減らしたので最後も通常セットにしました。"}
          row[k]=v;render("#ltRow"+s);
        }
      }
      function typing(e){
        const id=e.target.dataset.ltfield;if(!id||!permission())return;
        if(id==="query"){pick.query=e.target.value;pick.cap=12;q("#ltResults").innerHTML=candidates()}
        if(id==="name"){cfg.name=e.target.value.slice(0,30);dirty=true}
        if(id==="limit"){
          const v=int(e.target.value,10,180,0);
          if(!v)return say("使える時間は10〜180分で入力します。");
          if(v===cfg.limit)return;
          if(!e.target.dataset.changed){push();e.target.dataset.changed="1"}
          cfg.limit=v;
          // キーボードとフォーカスを保ち、変更に関係する表示だけ更新。
          const el=document.createElement("div");el.innerHTML=summary();
          q(".ltHero>.ltLine").replaceWith(el.querySelector(".ltHero>.ltLine"));
          q(".ltMeter").replaceWith(el.querySelector(".ltMeter"));
          q(".ltTime").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lt40==="limit:"+v)));
          q("#ltShort").innerHTML=shortenOptions();
          q("#ltFooter").innerHTML=footer();say("");
        }
      }
      const first=sources.find(z=>z.id===key)||sources[0];
      if(!first){active=null;return}
      init(first);
      box.innerHTML=`<style>${css}</style><header><b>今日だけ組み替え</b>${btn("close","閉じる","ltSmall")}</header><main id="ltBody"></main><div id="ltMessage" role="status"></div><footer id="ltFooter"></footer>`;
      box.addEventListener("click",event);box.addEventListener("change",update);
      box.addEventListener("input",typing);box.addEventListener("close",close,{once:true});
      window.addEventListener("hashchange",close);
      document.body.append(box);render("top");box.showModal();
    }
    document.addEventListener("click",e=>{
      const target=e.target.closest("button[data-fit40]");
      if(target)open(target.dataset.fit40);
    });
    return Object.freeze({open,link});
})();
