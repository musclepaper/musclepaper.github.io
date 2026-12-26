// もちマッチョコーチ：5つほどの質問から4週間の計画を作る。AIは使わず、データベースの研究に合わせた決まりだけで組む
const CK = "muscle-paper-coach";
const CQ = [
  ["goal", "いちばんの目的は？", [["size", "筋肉を大きくしたい"], ["power", "重いものを挙げたい"], ["fat", "脂肪を落としたい"], ["swim", "速く泳ぎたい"], ["health", "健康と体力づくり"]]],
  ["days", "週に何日できそう？", [["2", "2日"], ["3", "3日"], ["4", "4日"], ["5", "5日以上"]]],
  ["place", "どこでやる？", [["gym", "ジム"], ["home", "家"]], a => a.goal !== "swim"],
  ["race", "大会は近い？", [["no", "予定なし・まだ先"], ["soon", "3週間以内"]], a => a.goal === "swim"],
  ["level", "続けてどれくらい？", [["new", "はじめて〜半年"], ["mid", "半年〜2年"], ["pro", "2年以上"]]],
  ["age", "年齢は？", [["u18", "18歳未満"], ["mid", "18〜59歳"], ["old", "60歳以上"]]],
  ["pain", "いま、痛いところや治療中の病気はある？", [["no", "ない"], ["yes", "ある"]]],
];
const lab = (k, v) => (CQ.find(q => q[0] === k)[2].find(x => x[0] === v) || [])[1] || "";
const CX = { ans: null }; // 答えている途中
const plan0 = () => { const p = load(CK, null); return p && p.a && CQ.every(([k, , o, w]) => (w && !w(p.a)) || o.some(x => x[0] === p.a[k])) ? p : null; };
const savePlan = p => { p.at = Date.now(); keep(CK, p); };

// 種目の例。同じ動きなら入れ替えてよい
const EX = {
  gym: {
    全身A: ["スクワット", "ベンチプレス", "ラットプルダウン", "ルーマニアンデッドリフト", "サイドレイズ", "プランク"],
    全身B: ["レッグプレス", "ダンベルショルダープレス", "シーテッドロウ", "ヒップスラスト", "アームカール", "トライセプスプレスダウン"],
    上半身: ["ベンチプレス", "シーテッドロウ", "ダンベルショルダープレス", "ラットプルダウン", "サイドレイズ", "アームカール"],
    下半身: ["スクワット", "ルーマニアンデッドリフト", "レッグプレス", "座って行うレッグカール", "立って行うカーフレイズ", "プランク"],
  },
  home: {
    全身A: ["スクワット", "腕立て伏せ（きつければひざつき）", "リュックを持ってロウ", "ヒップリフト", "プランク"],
    全身B: ["片足を後ろに置いたスクワット", "腰を高く上げた腕立て伏せ", "リュックを持ってロウ", "片足ヒップリフト", "サイドプランク"],
    上半身: ["腕立て伏せ（きつければひざつき）", "リュックを持ってロウ", "腰を高く上げた腕立て伏せ", "リュックでアームカール", "プランク"],
    下半身: ["スクワット", "片足を後ろに置いたスクワット", "ヒップリフト", "かかと上げ", "サイドプランク"],
  },
};
const SMALL = /レイズ|カール|プレスダウン|かかと上げ/, CORE = /プランク/;
const DRY = ["懸垂（できなければチューブを引く）", "スクワットジャンプ", "腕立て伏せ", "プランク", "チューブで肩の外回し"];

// 週ごとの進め方：[見出し, 残す回数, 説明]
function weekRule(a, w) {
  const easy = a.age === "u18" || a.age === "old" || a.level === "new";
  return [
    ["慣れる週", 3, "軽めの重さで、動きをそろえます。物足りないくらいでOKです。"],
    ["量を守る週", easy ? 3 : 2, "先週と同じ重さで、全部のセットをやりきります。"],
    ["伸ばす週", 2, "先週より1〜2回多く、または少しだけ重くします。"],
    ["確かめる週", easy ? 2 : 1, "重さか回数が、1週目より伸びたかを確かめます。疲れがたまっていたら、セット数を半分にしてかまいません。"],
  ][w];
}
function lifts(a, w, name) {
  const sets = Math.min(a.level === "new" ? 2 : a.level === "mid" ? 3 : 4, a.age === "mid" ? 4 : 3), rir = weekRule(a, w)[1];
  const heavy = a.goal === "power" && a.level !== "new" && a.age === "mid";
  return EX[a.place][name].map((e, i) => {
    if (CORE.test(e)) return `${e}　20〜40秒×${Math.min(sets, 3)}`;
    const reps = a.place === "home" ? "8〜20回" : heavy && i < 2 ? "3〜6回" : SMALL.test(e) || a.age !== "mid" ? "10〜15回" : "6〜12回";
    return `${e}　${reps}×${SMALL.test(e) ? Math.min(sets, 3) : sets}セット（あと${rir}回できる所まで）`;
  });
}
function swims(a, n, w) {
  const taper = a.race === "soon", cut = taper ? (w === 0 ? "ふだんの6割の距離" : "ふだんの4割の距離") : "";
  const S = {
    fast: ["スピードの日", ["アップと、フォームを意識したゆっくり泳ぎ", a.level === "new" ? "25mを速く×6本（1本ごとに1分以上休む）" : "25〜50mを全力に近い速さ×8本（しっかり休む）", "かく回数を数えて、1かきで長く進む練習", "ゆっくり泳いで終わり"]],
    css: ["持久の日", ["アップ", a.level === "new" ? "50m×8本を、同じタイムでそろえる（休み20秒）" : "100m×8〜10本を、CSSのペースで（休み15〜20秒）", "けのびとドルフィンキックで、壁からの伸びを練習", "ゆっくり泳いで終わり"]],
    tech: ["技術の日", ["アップ", "スカーリングやドリルを15分", "25mごとに、かく回数を1回減らして泳ぐ", "ターンと壁のけり出しを10本"]],
  };
  const seq = { 2: ["fast", "css"], 3: ["fast", "css", "tech"], 4: ["fast", "css", "tech", "fast"], 5: ["fast", "css", "tech", "fast", "css"] }[n];
  const days = seq.map(k => [S[k][0] + (cut ? `（${cut}）` : ""), S[k][1]]);
  if (!taper) for (let i = 0; i < 2; i++) days.push(["陸トレ（20〜30分）", DRY.map(e => CORE.test(e) ? `${e}　30秒×2` : `${e}　6〜10回×${a.level === "new" ? 2 : 3}`)]);
  return days;
}
function menu(a, w) {
  const n = +a.days;
  if (a.goal === "swim") return swims(a, n, w);
  const walk = a.age === "old" ? ["バランスと散歩の日", ["息が少し上がる速さで20〜30分歩く", "かべの近くで片足立ち　左右30秒×2"]] : ["有酸素の日", ["息が少し上がる運動を20〜40分（速歩き・自転車・水泳など）"]];
  const max = a.goal === "health" || a.level === "new" || a.age !== "mid" ? Math.min(n, 3) : Math.min(n, 4), lift = a.goal === "health" ? 2 : a.goal === "fat" ? Math.min(max, 3) : max;
  const names = lift === 4 ? ["上半身", "下半身", "上半身", "下半身"] : ["全身A", "全身B", "全身A"].slice(0, lift);
  const days = names.map(x => [`筋トレ：${x}`, lifts(a, w, x)]);
  while (days.length < n) days.push(walk);
  return days;
}
// 計画の理由と、根拠になる研究（id は登録済みの投稿）
function reasons(a) {
  const r = [], add = (t, d, ...ids) => r.push({ t, d, ids }), swim = a.goal === "swim";
  if (swim && a.race === "soon") add("大会前は、距離を減らして速さは残す", "2週間で練習量を41〜60%減らし、強度と回数は変えない形が、いちばん成績につながっていました。", "Df6TmmtkgJ2", "Dg3U7msJSkk");
  if (swim) {
    add("長く泳ぐだけにしない", "距離を減らして速い練習を入れても、100〜200mの記録に明確な差はありませんでした。", "Df_HGjviK95", "Dgl1t7VF7GU");
    add("1かきで長く進む", "速い選手は、腕を速く回すより、1かきで長く進んでいました。", "DhMyTX-x2JE", "DdTpTMHglzQ");
    if (a.race !== "soon") add("陸トレは短く、週2回から", "育成年代の37研究では、体幹・ジャンプ・筋トレのどれも泳ぎにプラスでした。", "Dg1MWFASqoR", "DgJTPYNQbSX");
    add("肩の疲れを見逃さない", "練習時間や距離が長い選手ほど、肩の腱が傷んでいる傾向がありました。", "Df1LEGcEnu6", "DggXeGMB4LC");
  } else {
    if (a.goal !== "health") add(a.level === "new" ? "最初は少ないセットで十分" : "大事なのは週のセット数", a.level === "new" ? "1種目1〜2セットでも、筋力や筋肉の伸びが期待できます。" : "伸びが止まったら、1つの筋肉につき週10〜14セットを目安に、少しずつ足します。", ...(a.level === "new" ? ["Db3G66ilDyB", "DbwmcMNSztq"] : ["DdBOF5cA9JJ", "DcQZEFpBZRy"]));
    add("分け方は続けやすい形でいい", "週の量が同じなら、全身法と分割法に明確な差はありませんでした。", "DfWrbONEh5a", "Dgymw4ookds");
    if (a.goal === "power") add("重さを追うなら、重めの日を入れる", "軽くても筋肉は育ちますが、最大重量は重い負荷のほうが伸びました。", "DfYxdXqkjv4");
    if (a.age === "mid") add("毎回つぶれるまでやらなくていい", "筋力は、限界の手前で止めても差が小さいと報告されています。", "DcmPR19ysoS", "DeG3T6DB05B");
    add("少しずつ重く、または回数を多く", "重さを増やしても回数を増やしても、筋肉は同じように育ちました。", "Dfy4AdWEuw0", "DfoXrB8BRTA");
    if (a.place === "home") add("家でも育つ", "軽い負荷でも、限界の近くまでやれば筋肉は大きくなります。", "Db47adjRFql"); else add("種目は入れ替えてOK", "マシンとフリーウエイトで、筋肉のつき方に差はありませんでした。", "Dg33WElhhQE");
    if (a.goal === "fat") add("体重だけで判断しない", "筋トレを始めると、脂肪が減っても体重があまり変わらないことがあります。睡眠が短いと、脂肪より筋肉が減りやすくなります。", "Dg6HbHXJtp3", "Dgy7XLfNXHs");
    if (a.goal === "health") add("歩く量も効く", "死亡リスクの低下は、60歳未満で8,000〜10,000歩、60歳以上で6,000〜8,000歩あたりで頭打ちになりました。", "DhG_ZpUhnoW", "DgjJ_84JMzD");
    if (a.goal === "size" && +a.days >= 4 || a.goal === "fat") add("有酸素は筋トレのあと", "筋トレを先にしたほうが、脚の力が伸びました。", "Dg_6UVdSST_");
  }
  if (a.age === "u18") add("成長期でも筋トレはできる", "背が伸びなくなるという証拠はありませんでした。大人が見ているところで、フォームを優先します。", "DgoaeOPyWjU");
  if (a.age === "old") add("何歳からでも力はつく", "75歳以上の研究をまとめても、筋トレで筋力が上がっていました。", "DglTUzzhq6w", "Dg1gKOmvNhp");
  add("眠りも練習のうち", "疲れが抜けないときは、まず睡眠・練習量・食事を見直します。", "Db0tmnZSTC-");
  return r;
}
const coachCalcs = a => (a.goal === "swim" ? ["css", "stroke", ...(a.race === "soon" ? ["taper", "carb"] : ["pace"]), "sleep"] : a.goal === "health" ? ["steps", "sleep", "hr"] : a.goal === "fat" ? (a.age === "u18" ? ["protein", "sleep"] : ["protein", "lose", "energy", "sleep"]) : ["protein", "rm", "load", "sets", "sleep"]).map(k => CALCS.find(c => c.key === k));

// ===== 画面 =====
const box = h => { $("coachBox").innerHTML = h; figs(); };
function drawCoach() {
  if (CX.ans) return drawCQ();
  const p = plan0();
  if (!p) return box(`<div class="sec"><div class="play">${who("もちマッチョコーチ")}<h2>研究をもとに、4週間の計画を作る</h2><p>質問に答えると、やること・量・進め方と、その理由になる研究が出ます。</p><button class="btn main" type="button" data-coach="new">計画を作る</button></div></div>`);
  if (p.a.pain === "yes") return box(`<div class="sec"><div class="play">${who("もちマッチョコーチ")}<h2>まずは痛みや病気のことを相談しよう</h2><p>痛いところや治療中の病気があるときは、運動の計画を出していません。病院や、いつもみてもらっている先生に、やっていい運動を聞いてください。</p><p>強い痛み、しびれ、胸の痛みや息苦しさがあるときは、早めに受診してください。</p><div class="btns"><button class="btn main" type="button" data-coach="new">よくなったので作り直す</button></div></div></div>
    <div class="sec"><h2>関係する研究</h2><div class="list">${["Df1LEGcEnu6", "DggXeGMB4LC", "Db0tmnZSTC-"].map(id => BY_ID.get(id)).filter(Boolean).map(x => row(x)).join("")}</div></div>`);
  const a = p.a, W = a.race === "soon" ? 2 : 4, now = Math.min(W - 1, Math.max(0, Math.floor((today() - p.start) / 7))), w = Math.min(W - 1, p.w ?? now), M = menu(a, w), done = p.done || {};
  const n = M.filter((_, i) => done[`${w}-${i}`]).length, all = Array.from({ length: W }, (_, k) => menu(a, k).length).reduce((x, y) => x + y, 0), tot = Object.keys(done).length;
  const next = M.findIndex((_, i) => !done[`${w}-${i}`]), over = today() - p.start >= W * 7 || tot >= all, rule = a.goal === "swim" ? (a.race === "soon" ? ["大会の2週間前", "大会の週"][w] : ["慣れる週", "量を守る週", "伸ばす週", "確かめる週"][w]) : weekRule(a, w)[0];
  const ruleTxt = a.goal === "swim" ? (a.race === "soon" ? "回数は変えず、ゆっくり泳ぐ距離を減らします。速く泳ぐ本数は残します。" : ["本数を守り、タイムを記録します。", "先週と同じ本数で、タイムをそろえます。", "速い本数を1〜2本足すか、休みを5秒短くします。", "同じ練習で、1週目よりタイムやかく回数がよくなったかを確かめます。疲れていたら量を半分にします。"][w]) : weekRule(a, w)[2];
  box(`${over ? `<div class="sec"><div class="play">${who("おつかれさま！")}<h2>${W}週間おわったよ</h2><p>${tot}回やりきりました。伸びていたら同じ形でもう一度、止まっていたら1種目だけセットを1つ足すのがおすすめです。</p><div class="btns"><button class="btn main" type="button" data-coach="again">同じ計画をもう一度</button><button class="btn" type="button" data-coach="new">作り直す</button></div></div></div>` : ""}
  <div class="sec"><h2>今日の調子は？</h2><div id="check">${drawCheck(p)}</div></div>
  <div class="sec"><h2>あなたの${W}週間</h2><p class="note">${CQ.filter(q => q[0] !== "pain" && a[q[0]]).map(q => lab(q[0], a[q[0]])).join("・")}　<button class="link" type="button" data-coach="new">作り直す</button></p>
    <div class="scroll chips" style="padding:0 0 12px">${Array.from({ length: W }, (_, k) => `<button class="chip" type="button" data-cweek="${k}" aria-pressed="${k === w}">${k + 1}週目${k === now ? "（今）" : ""}</button>`).join("")}</div>
    <div class="play planuse"><b>この計画の使い方</b><p>曜日の予定に入れておくと、その日にひらくだけで種目が並びます。下の「この日を始める」からでも始められます。</p><button class="btn main" type="button" data-yplan="1">マイセットの曜日に入れる</button></div>
    <div class="why on"><b>${rule}　${M.length}回中 ${n}回できた</b><span>${ruleTxt}</span></div>
    ${M.map(([t, xs], i) => `<div class="day${done[`${w}-${i}`] ? " ok" : ""}"><div><b>${i + 1}. ${t}</b>${i === next && w === now && !over ? `<span class="new">次はこれ</span>` : ""}</div><ul>${xs.map(x => `<li>${x}</li>`).join("")}</ul>${planPart(a, t) !== null ? `${picRow(planItems(a, w, planPart(a, t)).map(x => x[0]))}<button class="btn main" type="button" data-cstart="${w}-${i}">この日を始める</button>${!over&&a.goal!=="swim"&&!done[`${w}-${i}`]?fitLift40.link(`c:${w}-${i}`,"今日だけ調整"):""}` : ""}<button class="btn" type="button" data-cdone="${w}-${i}" aria-pressed="${!!done[`${w}-${i}`]}">${done[`${w}-${i}`] ? "できた（取り消す）" : "できたら押す"}</button></div>`).join("")}
    <p class="note" style="margin-top:12px">${a.goal === "swim" ? "チームに入っている人は、コーチのメニューを優先してください。泳ぐ練習と陸トレは同じ日でもかまいません。" : `休憩は、大きい種目で3〜5分、小さい種目で90秒〜2分。曜日は自由です。${a.place === "home" && a.goal !== "health" ? "回数が20回を超えたら、ゆっくり下ろすか、荷物を重くします。" : ""}`}種目と回数は一例です。研究の数字に合わせて組んでいますが、あなただけに合わせた指導ではありません。${EACH}</p></div>
  <div class="sec"><h2>自分の数字を出す</h2><div class="wraps">${coachCalcs(a).map(calcChip).join("")}</div>${a.goal === "fat" && a.age === "u18" ? `<p class="note" style="margin-top:10px">成長期なので、食べる量を減らす計画は出していません。体重が気になるときは、保護者や医師に相談してください。</p>` : ""}</div>
  <div class="sec"><h2>どうしてこの計画？</h2>${reasons(a).map(r => `<div class="reason"><b>${r.t}</b><p>${r.d}</p>${r.ids.map(id => BY_ID.get(id)).filter(Boolean).map(x => `<button class="link" type="button" data-open="${esc(x.id)}">${esc(x.title)}${x.ev ? ` <span class="ev">${STARS[x.ev]}</span>` : ""}</button>`).join("")}</div>`).join("")}</div>`);
}
// 筋トレの日なら種目の表の名前、陸トレなら ""、有酸素や泳ぐ日は null
const planPart = (a, t) => t.startsWith("筋トレ：") ? t.slice(4) : t.startsWith("陸トレ") ? "" : null;
function drawCQ() {
  const a = CX.ans, qs = CQ.filter(q => !q[3] || q[3](a)), i = qs.findIndex(q => a[q[0]] === undefined);
  if (i < 0) { savePlan({ a, start: today(), done: {}, log: [] }); CX.ans = null; drawCoach(); return scrollTo(0, 0); }
  const [k, t, o] = qs[i];
  box(`<div class="sec"><div class="play">${who(`質問 ${i + 1} / ${qs.length}`)}<h2>${t}</h2><div class="opts">${o.map(([v, l]) => `<button class="btn" type="button" data-cans="${k}:${v}">${l}</button>`).join("")}</div>${i ? `<button class="link" type="button" data-coach="back">ひとつ戻る</button>` : `<button class="link" type="button" data-coach="quit">やめる</button>`}</div></div>`);
}
// 今日の調子 → 今日どうするか
const CD = [["sleep", "きのうの睡眠", [["ok", "7時間以上"], ["mid", "6時間くらい"], ["bad", "5時間以下"]]], ["tired", "体の疲れ", [["ok", "少ない"], ["mid", "ふつう"], ["bad", "強い"]]], ["body", "体の痛み", [["ok", "なし"], ["mid", "筋肉痛"], ["bad", "ズキッとする痛み"]]]];
function drawCheck(p) {
  const c = (p.log || []).find(x => x.d === today()) || {};
  return `<div class="play">${CD.map(([k, t, o]) => `<div class="pickone"><span>${t}</span><div class="btns">${o.map(([v, l]) => `<button class="chip" type="button" data-cday="${k}:${v}" aria-pressed="${c[k] === v}">${l}</button>`).join("")}</div></div>`).join("")}${CD.every(x => c[x[0]]) ? advise(c, p) : ""}</div>`;
}
function advise(c, p) {
  const bad = (c.sleep === "bad") + (c.tired === "bad"), link = id => { const x = BY_ID.get(id); return x ? `<button class="link" type="button" data-open="${esc(id)}">${esc(x.title)}</button>` : ""; };
  let t, d, ids;
  if (c.body === "bad") [t, d, ids] = ["今日は痛いところを使わない", "痛い動きはやめて、休みにしましょう。数日たっても続くとき、はれやしびれがあるときは受診してください。", []];
  else if (bad === 2) [t, d, ids] = ["今日は休むか、軽く動くだけ", "寝不足と強い疲れが重なっています。散歩くらいにして、早く寝る日にしましょう。1日休んでも筋肉は落ちません。", ["Dgme799CYG1", "Db0tmnZSTC-"]];
  else if (bad) [t, d, ids] = ["今日は量を半分に", `セット数や距離を半分にして、${p.a.goal === "swim" ? "速く泳ぐ本数は少なめに" : "あと3〜4回できる所で"}止めましょう。`, [c.sleep === "bad" ? "Dck8lbZAbm1" : "Db0tmnZSTC-"]];
  else if (c.body === "mid") [t, d, ids] = ["予定どおりでOK。痛む筋肉は軽めに", "筋肉痛の強さと、筋肉の育ち方は別ものです。筋肉痛が強い場所は、別の日に回してもかまいません。", ["DgeHVUwHw2Y"]];
  else [t, d, ids] = ["予定どおりいこう", "前回より1回多く、を目標にしてみましょう。", []];
  return `<div class="ans"><b>${t}</b><p>${d}</p>${ids.map(link).join("")}<p class="note" style="margin-top:8px">分け方は、研究で決まった線引きではなく、このサイトの目安です。</p></div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset, p = plan0();
  if (d.coach === "new") { CX.ans = {}; drawCoach(); scrollTo(0, 0); }
  else if (d.coach === "quit") { CX.ans = null; drawCoach(); }
  else if (d.coach === "back") { const ks = CQ.map(q => q[0]).filter(k => CX.ans[k] !== undefined); delete CX.ans[ks.pop()]; drawCoach(); }
  else if (d.coach === "again") { savePlan({ a: p.a, start: today(), done: {}, log: p.log || [] }); drawCoach(); scrollTo(0, 0); }
  else if (d.cans && CX.ans) { const [k, v] = d.cans.split(":"); CX.ans[k] = v; drawCoach(); }
  else if (!p) return;
  else if (d.cweek) { p.w = +d.cweek; if (p.w === Math.floor((today() - p.start) / 7)) delete p.w; savePlan(p); drawCoach(); }
  else if (d.cstart) { if (draft() && !d.sure) { d.sure = "1"; b.textContent = "書きかけの記録を消して始める"; return; } const [w, i] = d.cstart.split("-").map(Number), t = (menu(p.a, w)[i] || [""])[0], k = planPart(p.a, t); if (k !== null) startLog(k || "陸トレ", planItems(p.a, w, k), d.cstart); }
  else if (d.cdone) { p.done = p.done || {}; if (p.done[d.cdone]) delete p.done[d.cdone]; else p.done[d.cdone] = today(); savePlan(p); drawCoach(); }
  else if (d.cday) { const [k, v] = d.cday.split(":"); p.log = (p.log || []).filter(x => x.d > today() - 60); let c = p.log.find(x => x.d === today()); if (!c) p.log.push(c = { d: today() }); c[k] = v; savePlan(p); $("check").innerHTML = drawCheck(p); }
});

// ===== 悩みの答えに、計算ツールとコーチへの入り口をつける =====
const ADVICE = [
  [/伸びない|停滞|止ま|大きく|筋肥大|ベンチ|デカ/, "size", ["sets", "rm", "bench"], ["週のセット数を数える", "前回より1回多くできているか、記録で確かめる", "7時間以上眠れているか見直す"]],
  [/痩|やせ|減量|脂肪|ダイエット|体重/, "fat", ["protein", "lose", "energy"], ["体重だけでなく、腹囲や見た目も一緒に記録する", "筋トレを続けて、筋肉を守る", "睡眠を削らない"]],
  [/速く|タイム|\dm|メートル|水泳|泳/, "swim", ["css", "stroke", "pace"], ["いまのタイムと、25mのかく回数を測る", "週に1回は、しっかり休んで速く泳ぐ日を作る", "4週間後に同じ条件で測りなおす"]],
  [/眠|睡眠|寝/, "", ["sleep", "caffeine"], ["起きる時刻を毎日そろえる", "午後のカフェインを減らしてみる", "それを1週間続けて変化を見る"]],
  [/大会|試合|レース|本番/, "swim", ["taper", "carb", "caffeine"], ["2週間前から距離を減らし、速さは残す", "食べるものは、練習で試したものだけにする", "寝る時刻を早めにそろえる"]],
  [/疲れ|だるい|回復/, "", ["sleep", "sweat"], ["今週の量を半分にして様子を見る", "睡眠時間を1時間のばす", "食事の量が足りているか確かめる"]],
  [/痛|ケガ|けが|怪我/, "pain", [], ["痛い動きは休む", "いつ、どの動きで痛むかをメモする", "続くとき、強いときは受診する"]],
];
function coachTail(q) {
  const m = ADVICE.filter(([re]) => re.test(q)), pain = m.find(x => x[1] === "pain"), x = pain || m[0], cs = pain ? [] : [...new Set([...calcsFor(q), ...(x ? x[2].map(k => CALCS.find(c => c.key === k)) : [])])].slice(0, 3);
  return (x ? `<div class="hint"><b>まずやってみること</b><ol>${x[3].map(s => `<li>${s}</li>`).join("")}</ol></div>` : "") + (cs.length || x ? `<div class="wraps" style="margin-top:10px">${cs.map(calcChip).join("")}${x && !pain ? `<a class="chip tool" href="#coach">コーチに4週間の計画を作ってもらう</a>` : ""}</div>` : "");
}
