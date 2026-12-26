// 筋トレ・水泳・HYROXの切りかえ（保存名 muscle-paper-mode）と、自動メニュー（#auto 筋トレ・#swimtoday 水泳の今日）
// 押したときの動きは data-appmode・data-auto。「さがす」「食事・体」「相談」は、どちらでも同じものを使う

// ===== 切りかえ =====
const MODEK = "muscle-paper-mode", MODEICO = { gym: '<path d="M2.5 10v4M6 6.5v11M18 6.5v11M21.5 10v4M6 12h12"/>', swim: '<path d="M2.5 13c2.400 0 2.400 1.700 4.750 1.700S9.600 13 12 13s2.400 1.700 4.750 1.700S19.100 13 21.500 13M2.500 18c2.400 0 2.400 1.700 4.750 1.700S9.600 18 12 18s2.400 1.700 4.750 1.700S19.100 18 21.500 18M5.500 10l5-4 5.500 5"/><circle cx="18" cy="7" r="1.8"/>', hyrox: '<path d="M13 2.500L4.500 14h6.500l-1 7.500L18.500 10H12z"/>' };
const MODES = { gym: ["筋トレ", "トレ", "log", "auto", "#ffd429"], swim: ["水泳", "水泳", "swimtoday", "swimtoday", "#5ccdf0"], hyrox: ["HYROX", "HYROX", "hyrox", "hytrain", "#ff9f5a"] };
const modeNow = () => { const k = load(MODEK, "gym"); return Object.hasOwn(MODES, k) ? k : "gym"; }, swimMode = () => modeNow() === "swim";
const modeSvg = k => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MODEICO[k]}</svg>`;
const modeSw = stay => `<div class="appsw" role="group" aria-label="トレーニングを選ぶ">${Object.entries(MODES).map(([k, [l]]) => `<button type="button" data-appmode="${k}"${stay ? ' data-stay="1"' : ""} aria-pressed="${modeNow() === k}">${modeSvg(k)}${l}</button>`).join("")}</div>`;
function drawMode() {
  const k = modeNow(), [, tab, to, quick, color] = MODES[k], c = document.documentElement.classList; c.toggle("swimode", k === "swim"); c.toggle("hyroxmode", k === "hyrox");
  const t = document.querySelector('.tabs [data-tab="log"]'); t.setAttribute("href", "#" + to); t.innerHTML = modeSvg(k) + tab;
  const q = $("quickAuto"); q.setAttribute("href", "#" + quick);
  document.querySelectorAll("[data-appmode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.appmode === k));
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.content = color; });
}
function setMode(k) { if (modeNow() !== k) keep(MODEK, k); drawMode(); }
// 水泳や筋トレの画面をリンクからひらいたときも、切りかえを合わせる
function modeFor(h) { if (/^swim|^relay$/.test(h)) setMode("swim"); else if (/^hy(rox|st|train|time|plan)$/.test(h)) setMode("hyrox"); else if (/^(log|myset|moves|past|auto|menu|big3|setshare|note)(-|$)/.test(h)) setMode("gym"); }
document.querySelectorAll("[data-modesw]").forEach(x => { x.outerHTML = modeSw(x.dataset.modesw === "stay"); });
drawMode();

// ===== 筋トレ：記録から、今日の部位を決める =====
let auAlt = 0;
// 間があいた順。胸・背中・脚と、60日以内にやった部位から選ぶ（nextPart と同じ決め方）
function partRank(xs) {
  const g = xs.filter(l => l.k === "g"), last = g[g.length - 1], t = today(), m = lastDays(xs); if (!last) return [{ k: "full", gap: 999 }, ...BIG3.map(k => ({ k, gap: 999 }))];
  const ks = [...BIG3, ...Object.keys(m).filter(k => PARTS[k] && !BIG3.includes(k) && k !== "abs" && t - m[k] <= 60)], r = ks.map((k, i) => ({ k, i, gap: m[k] ? t - m[k] : 999 })).sort((a, b) => b.gap - a.gap || a.i - b.i);
  return isFull(last) ? [{ k: "full", gap: t - last.d }, ...r] : r;
}
const autoPref = () => { const m = { ...MNEED, ...load("muscle-paper-menu", {}) }; return readMenu(menuKey({ ...m, sub: "no" })) || { ...MNEED }; };
function gymAuto(xs, alt = 0) {
  const r = partRank(xs), all = [...r, ...Object.keys(PARTS).filter(k => !r.some(x => x.k === k)).map(k => ({ k, gap: -1 }))], x = all[alt % all.length], m = { ...autoPref(), part: x.k, sub: "no" };
  // 75分以上あるときは、次に間があいた部位もいっしょにする
  if (+m.min >= 75 && x.k !== "full") { const near = { legs: "glutes", glutes: "legs" }[x.k], s = r.find(y => y.k !== x.k && y.k !== "full" && y.k !== near && y.gap >= REST_OK); if (s) m.sub = s.k; }
  const n = PARTS[x.k].n, rest = !alt && r[0].gap < REST_OK, mon = weekSets(xs, monOf(today()))[x.k] || 0, first = !xs.some(l => l.k === "g");
  const why = alt ? `${n}に変えました。${x.gap > 0 && x.gap < 999 ? `前回から${x.gap}日あいています。` : x.gap === 0 ? "今日もうやった部位です。" : ""}` : first ? "まだ記録がないので、全身をひと通りやるメニューです。次からは、記録を見て部位を決めます。" : rest ? "どの部位も、前回から1日以内です。やるなら軽めにしましょう。" : x.gap === 999 ? `${n}の記録がまだないので選びました。` : `${n}は前回から${x.gap}日あいていて、いちばん間があいた部位です。`;
  const M = makeMenu(m); M.items = M.items.map(e => { const l = lastOf(e.n, xs); if (!l) return e; const s = real(l.s), up = e.hi && s.length && s.every(z => z[1] >= e.hi); return { ...e, tip: `前回 ${setText(l.s, e.n)}。${up ? (s[0][0] ? "全部できたので、今日は少しだけ重く。" : "全部できたので、今日は少しきつく。") : "今日は合計で1回多くをねらう。"}` }; });
  return { m, M, why: why + (mon && x.k !== "full" ? `今週の${n}は、いま${mon}セットです。` : ""), rest, title: `${n}${subOf(m) ? `・${PARTS[subOf(m)].n}` : ""}` };
}
function openAuto() {
  openPage("自動メニュー", "これまでの記録から、今日の部位と種目を決めます。", `<div id="autoBox"></div>`, "auto", null, ["#log", "トレにもどる"]); drawAuto();
}
function drawAuto() {
  const b = $("autoBox"); if (!b) return; const more = !!b.querySelector(".pick5 details[open]"), xs = logs(), A = gymAuto(xs, auAlt), k = menuKey(A.m), S = mySets(), v = todayV(S, xs), s = v && setBy(S, leftOf(xs.filter(l => l.d === today()), v, S)), y = scrollY;
  b.innerHTML = `<div class="sec"><div class="play todaybox pick5"><h2>${A.rest ? "今日は休む日でもOK" : `今日は${A.title}`}</h2><p>${A.why}</p>${s && s.x.length ? `<p>マイセットの予定では「${esc(s.n)}」です。</p>${yBtn(s, 0, "予定のセットで始める")}` : ""}<div class="btns"><button class="btn main" type="button" data-mstart="${k}">このメニューで始める</button>${fitLift40.link("m:"+k,"道具・時間で組み替え")}<button class="btn" type="button" data-auto="alt">ちがう部位にする</button></div>
  <details${more ? " open" : ""}><summary>${MQ.slice(1).map(q => q[2].find(o => o[0] === A.m[q[0]])[1]).join("・")}　変える</summary>${MQ.slice(1).map(([q, t, o]) => `<div class="pickone"><span>${t}</span><div class="btns">${o.map(([w, l]) => `<button class="chip" type="button" data-auto="${q}:${w}" aria-pressed="${A.m[q] === w}">${l}</button>`).join("")}</div></div>`).join("")}</details></div></div>
  <div class="sec"><h2>${menuTitle(A.m)}</h2>${menuHtml(A.M)}<div class="btns" style="margin-top:14px"><button class="btn" type="button" data-msave="${k}">マイセットに入れる</button><a class="btn" href="#menu-${k}">自分で部位を選ぶ</a></div>${tyLib("gym")}</div>
  <div class="sec"><p class="note">部位は、前にやった日からいちばん間があいたものを選びます。この決め方と、種目・回数・セットの組み合わせは一例で、論文で決まった数字ではありません。${EACH}痛みが出る種目はやめてください。18歳未満の人は、大人が見ているところで軽めから始めてください。</p></div>`; figs(); scrollTo(0, y);
}

// ===== 水泳：記録から、今日の練習を決める =====
let swAlt = 0, swSeen = 5, swTMsg = "";
const SWGN = Object.fromEntries(SWQ[0][2]), swGoalOf = l => { const x = /^メニュー：([^・]+)・/.exec(l.m || ""); return x ? (SWQ[0][2].find(g => g[1] === x[1]) || [""])[0] : ""; };
const swSwims = xs => xs.filter(l => l.k === "s" && isWork(l));
// 日 t の練習を1つ決める。xs は水泳の記録
function swPick(xs, m, t) {
  const w = swSwims(xs).filter(l => l.d < t), last = w[w.length - 1], days = new Set(w.map(l => l.d)), left = m.rd ? m.rd - t : -1;
  if (left === 0) return ["easy", "今日は大会の日です。アップの後に冷やさないようにして、思いきり泳ぎましょう。"];
  if (left === 1) return ["easy", "大会は明日です。今日は軽く体を動かすだけにします。"];
  if (left > 1 && left <= 14) return ["taper", `大会まであと${left}日。速さは残して、泳ぐ距離を減らします。`];
  if (!last) return m.l === "new" ? ["easy", "まだ記録がないので、楽に泳ぐメニューから始めます。"] : ["form", "まだ記録がないので、フォームを整えるメニューから始めます。"];
  const gap = t - last.d; if (gap >= 14) return ["easy", `前に泳いでから${gap}日あいたので、軽めから戻します。`];
  if (days.has(t - 1) && days.has(t - 2)) return ["easy", "2日つづけて泳いでいるので、今日は軽めです。"];
  const at = {}; w.forEach(l => { const g = swGoalOf(l); if (g) at[g] = l.d; }); const ks = m.l === "new" ? ["form", "long", "easy"] : ["fast", "long", "form"], g = ks.slice().sort((a, b) => (at[a] || 0) - (at[b] || 0) || ks.indexOf(a) - ks.indexOf(b))[0];
  return [g, at[g] ? `「${SWGN[g]}」は${t - at[g]}日ぶりで、いちばん間があいた練習です。` : `「${SWGN[g]}」の練習をまだ残していないので選びました。`];
}
function swAutoNow(xs = logs()) {
  const m = swGet(), t = today(), [g, why] = swPick(xs, m, t), ks = [g, ...["fast", "long", "form", "easy"].filter(k => k !== g)], a = ks[swAlt % ks.length], short = m.rd - t === 1 || m.rd === t;
  // 次の回：今日の分を泳いだとして、2日後にひらいたときの練習
  const nx = swPick([...xs, { id: "x", d: t, k: "s", n: "水泳", dist: 1, m: `メニュー：${SWGN[a]}・` }], m, t + 2);
  return { m: { ...m, g: a, ...(short ? { t: "30" } : {}) }, why: a === g ? why : `「${SWGN[a]}」に変えました。`, next: m.rd && m.rd - t < 3 ? "" : SWGN[nx[0]] };
}
const swCur = () => swAt === "swimtoday" ? swAutoNow().m : swGet(), swDid = xs => swSwims(xs).filter(l => l.d === today());
const swDate = d => new Date(d * 864e5).toISOString().slice(0, 10);
function swSetBox(m) {
  const q = SWQ.slice(1), open = document.querySelector("#swBox .pick5 details[open]") && !swDid(logs()).length || !load(SWK, null) && !logs().some(l => l.k === "s");
  return `<details${open ? " open" : ""}><summary>${q.map(x => x[2].find(o => o[0] === m[x[0]])[1]).join("・")}　変える</summary>${q.map(([k, l, xs]) => `<div class="pickone"><span>${l}</span>${swChips(k, xs, swGet()[k])}</div>`).join("")}<div class="fields"><label for="swRd">大会の日（ある人だけ）<input id="swRd" type="date" min="${swDate(today())}" value="${m.rd ? swDate(m.rd) : ""}"></label></div><p class="note">大会の日を入れると、2週間前から泳ぐ距離を自動で減らします。</p></details>`;
}
function swTodayHtml() {
  const xs = logs(), t = today(), mon = monOf(t), w = swSwims(xs), wk = w.filter(l => l.d >= mon), has = new Set(w.map(l => l.d)), did = swDid(xs), ok = mpUnlocked(), msg = swTMsg; swTMsg = "";
  const dots = `<div class="wdots" role="img" aria-label="今週は${wk.length}回泳ぎました">${WEEK.map((x, i) => `<div><span class="${has.has(mon + i) ? "on" : ""}${mon + i === t ? " now" : ""}">${x}</span></div>`).join("")}</div>${wk.length ? `<p class="note">今週は${wk.length}回・${yen(wk.reduce((a, l) => a + (l.dist || 0), 0))}m</p>` : ""}`;
  let top = "", list = "";
  if (ok) {
    const A = swAutoNow(xs), M = swMake(A.m), done = did.length && !swAlt;
    top = `<div class="sec"><div class="play todaybox pick5">${dots}<h2>${done ? "今日はおつかれさま！" : `今日は「${SWGN[A.m.g]}」`}</h2><p>${done ? `${yen(did.reduce((a, l) => a + (l.dist || 0), 0))}mを残しました。${A.next ? `次は「${SWGN[swPick(xs, A.m, t + 2)[0]]}」の予定です。` : ""}` : A.why}</p><div class="btns"><button class="btn" type="button" data-auto="swim">${done ? "もう1本メニューを見る" : "ちがう練習にする"}</button></div>${swSetBox(A.m)}</div></div>`;
    list = done ? "" : swListHtml(M) + (A.next ? `<p class="note" style="margin-top:8px">次に泳ぐときは「${A.next}」の予定です。記録を見て、そのつど決め直します。</p>` : "");
  } else top = `<div class="sec"><div class="play todaybox">${dots}<h2>${did.length ? "今日はおつかれさま！" : "今日の水泳"}</h2><p>泳いだ距離やタイムを残せます。</p></div></div>`;
  const form = `<div class="sec"><form class="play" id="swimForm"><h2>泳いだ練習を残す</h2><div class="fields"><label for="sw-d">泳いだ距離（m）<input id="sw-d" name="dist" inputmode="numeric" placeholder="3000" autocomplete="off"></label><label for="sw-t">時間（分）<input id="sw-t" name="t" inputmode="numeric" placeholder="90" autocomplete="off"></label><label for="sw-m">メモ<input id="sw-m" name="m" autocomplete="off" maxlength="200" placeholder="調子、メニューなど"></label></div><button class="btn main" type="submit">記録する</button><a class="link" href="#swimtime">種目ごとのタイムを残す</a><p id="swimOut" aria-live="polite"></p></form></div>`;
  const all = xs.filter(l => l.k === "s").reverse(), past = all.length ? `<div class="sec"><h2>これまでの水泳</h2>${all.slice(0, swSeen).map(logItem).join("")}${all.length > swSeen ? `<button class="btn more" type="button" data-auto="more">もっと見る（残り${all.length - swSeen}件）</button>` : ""}</div>` : "";
  const why = ok && list ? swWhyHtml(swAutoNow(xs).m, "練習の順番の決め方と、") : "";
  return (msg ? `<div class="sec"><div class="why on"><b>${msg}</b></div></div>` : "") + top + list + (ok ? "" : form + `<div class="sec">${mpOffer("swim")}</div>`) + (ok ? form : "") + past + `<div class="sec"><h2>こんなときに</h2><div class="golist g2"><a href="#swimfix"><b>泳ぎの悩み</b><small>沈む・苦しい・進まない</small></a><a href="#swimmeet"><b>大会の日の予定</b><small>時間割と持ち物</small></a><a href="#swimrace"><b>目標のラップ</b><small>50mごとの通過</small></a><a href="#aim-swim"><b>陸トレ</b><small>泳ぐ人の筋トレ</small></a></div></div>` + why;
}
// ホームの1行
function swNowState(xs) {
  const did = swDid(xs), go = t => [`<a class="btn main" href="#swimtoday">${t}</a>`]; if (did.length) return { t: "今日はおつかれさま！", s: `水泳${yen(did.reduce((a, l) => a + (l.dist || 0), 0))}mを記録しました。`, b: ['<a class="btn" href="#swimtime">タイムを残す</a>'] };
  if (!mpUnlocked()) return { t: "今日の水泳", s: "泳いだ距離やタイムを残せます。", b: go("ひらく") };
  const A = swAutoNow(xs), M = swMake(A.m); return { t: `今日は「${SWGN[A.m.g]}」`, s: `${yen(M.dist)}m・約${M.min}分。${A.why}`, b: go("見る") };
}

// ===== ボタン =====
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (D.appmode) { setMode(D.appmode); if (!D.stay) { swAlt = 0; location.hash = D.appmode === "swim" && swGet().ro === "coach" ? swCoachTop() : MODES[D.appmode][2]; scrollTo(0, 0); } }
  else if (D.auto === "alt") { auAlt++; drawAuto(); }
  else if (D.auto === "swim") { swAlt++; swDraw(); }
  else if (D.auto === "more") { swSeen += 20; swDraw(); }
  else if (D.auto) { const [k, v] = D.auto.split(":"); keep("muscle-paper-menu", { ...MNEED, ...load("muscle-paper-menu", {}), [k]: v }); drawAuto(); }
  // 記録を消したあと（log.js）、水泳の一覧も書き直す
  else if (D.ldel && b.isConnected && $("swBox") && !logs().some(l => l.id === D.ldel)) swDraw();
});
document.addEventListener("change", e => {
  if (e.target.id !== "swRd") return; const d = Math.floor(Date.parse(e.target.value + "T00:00:00Z") / 864e5), m = swGet(); m.rd = within(d, today(), today() + 730) ? d : 0; swKeep(m); swAlt = 0; swDraw();
});
window.addEventListener("hashchange", () => { if (location.hash !== "#auto") auAlt = 0; if (!["#swimtoday", "#hiit"].includes(location.hash)) swAlt = 0; });
