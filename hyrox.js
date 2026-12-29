// HYROX（#hyrox 大会とは・#hyst 種目・#hytrain 練習・#hytime はかると記録・#hyplan タイムの計画）
// ルールと重さは公式ルールブック2026/27（2026-12-25に確認）。選んだ条件は muscle-paper-hyrox、記録は muscle-paper-hylog、計時中は muscle-paper-hyrun
// 記録の形：{id, d:日, k:"p"練習 "r"大会, dv:部門, m:ランの距離, h:1そのまま 2半分, g:練習の目的, t:合計秒, s:[["r"ラン|"s"種目|"x"移動, 番号, 秒]], n:メモ}

const HYRULE = "https://hyrox.com/rulebook/";
Object.assign(R, {
  hyrb: ["HYROX 公式ルールブック 2026/27", HYRULE], hybrandt: ["Brandt T, et al. (2025). Front Physiol", "10.3389/fphys.2025.1519240"], hyfern: ["Fernández-Navarrete, et al. (2026). Res Q Exerc Sport", "10.1080/02701367.2025.2584226"], hyrap: ["Rappelt, et al. (2026). Front Physiol", "10.3389/fphys.2026.1847569"],
  hygut: ["Gutiérrez-Hellín, et al. (2027). Int J Sports Physiol Perform", "10.1123/ijspp.2026-0098"], hychit: ["Chittenden, et al. (2026). Front Sports Act Living", "10.3389/fspor.2026.1937574"], hymar: ["Marotta, et al. (2026). Sports", "10.3390/sports14120552"],
});

// ===== 8種目 =====
// ex=33分を8つに分けた例（秒）。そり押し128秒・そり引き155秒は11人の研究の数字、ほかは配分の一例
const HYS = [
  { n: "スキーエルゴ", en: "SkiErg", u: "m", q: 1000, ex: 275, fig: "ストレートアームプルダウン", near: 1, body: "背中・おなか・腕",
    how: ["足をそろえて立ち、手を頭より高く上げてハンドルを持つ", "おなかを縮めるように体をたおしながら、太ももの横まで引き下ろす", "ひざと腰を伸ばしながら、手を上へもどす"], tips: ["腕だけで引かず、体重をあずける", "最初の100mを飛ばさない。まだ7種目残っています", "足もとの空気の強さ（ダンパー）は6から始まり、自分で変えられます"],
    rule: ["両足を台にのせてから始める", "途中で足が床につくと反則", "1,000mになったら片手をあげて、審判の合図を待ってから出る"], gym: ["ストレートアームプルダウン（軽め）", 40, "回"], home: ["うでたての形で、足を交互に引きつける", 80, "回"] },
  { n: "そり押し", en: "Sled Push", u: "m", q: 50, ex: 128, fig: "レッグプレス", near: 1, body: "前もも・お尻・ふくらはぎ",
    how: ["腕を伸ばすか、ひじを曲げて肩を近づけ、体を低くする", "小さい歩幅で、床を後ろへけり続ける", "12.5mを4本。線をこえたら反対側へ回る"], tips: ["止まると、動き出しにいちばん力がいります。ゆっくりでも止めない", "練習でも、大会と同じような床と靴で試しておく", "押した後のランは脚が重くなります。最初の200mは落ち着いて"],
    rule: ["そり全体が12.5mの線をこえてから、向きを変える", "ちがう重さのそりを使うと、やり直しか失格"], gym: ["レッグプレス", 30, "回"], home: ["壁を両手で押しながら、もも上げ", 60, "秒"] },
  { n: "そり引き", en: "Sled Pull", u: "m", q: 50, ex: 155, fig: "シーテッドロウ", near: 1, body: "背中・お尻・もも裏・握る力",
    how: ["ひざを軽く曲げて、腰を落とす", "腕だけでなく、体を後ろへたおしながらロープを引く", "12.5mを4本。引いたロープは、足の横へ流す"], tips: ["後ろへ下がりながら引くと、脚の力も使えます（箱の中だけ）", "ロープを踏まないように、いつも同じ側へ置く", "握る力を使い切らない。この後にファーマーズキャリーがあります"],
    rule: ["決められた箱の中で引く。ロープを持ったまま、前後の線を踏まない", "座ったり、ひざをついたりして引かない", "そり全体が線をこえるまで引く"], gym: ["シーテッドロウ", 40, "回"], home: ["重いリュックを、前かがみで引き上げる", 40, "回"] },
  { n: "バーピー幅跳び", en: "Burpee Broad Jump", u: "m", q: 80, ex: 300, fig: "バーピー", body: "全身。心拍がとても上がる",
    how: ["手を、つま先のすぐ前（30cm以内）につく", "胸を床につける", "起き上がって、両足で前へとぶ"], tips: ["遠くへとぶより、同じリズムを続けるほうが楽です", "起きるときは、片ひざをついてもかまいません", "とぶ前に1回息をはくと、リズムを作りやすくなります"],
    rule: ["胸を床につける", "手は、つま先から30cm以内", "両足でふみきり、両足で着く。とぶ前に余分な歩きを入れない", "足を、手の指先より前に出さない"], gym: ["バーピー幅跳び", 80, "m"], home: ["バーピー幅跳び", 80, "m"] },
  { n: "ローイング", en: "Rowing", u: "m", q: 1000, ex: 290, fig: "ローイングマシン", body: "脚・背中・お尻",
    how: ["ひざを曲げて、前に寄る", "脚で押してから、上体を起こして、最後に腕を引く", "腕、上体、脚の順にもどす"], tips: ["回数をふやすより、1回を長く強く", "ここで少し息を整えると、後半のランが楽になります", "足のベルトは、先に大きさを合わせておく"],
    rule: ["審判が確認するまで、座ったまま待つ", "休むときは、ハンドルを元の場所にもどせば休める"], gym: ["ローイングマシン（なければバイク）", 1000, "m"], home: ["なわとび", 200, "回"] },
  { n: "ファーマーズキャリー", en: "Farmers Carry", u: "m", q: 200, ex: 130, fig: "ファーマーズウォーク", body: "握る力・肩まわり・お尻",
    how: ["ケトルベルを体の両横に置いて、背中をまっすぐにして持ち上げる", "胸を張って、小さく速く歩く", "200m運んだら、立てて置く"], tips: ["落とす前に、自分から1回置くほうが早くすみます", "手の汗をふいてから持つ", "腕の力を抜いて、指で引っかけるように持つ"],
    rule: ["両腕を伸ばして、体の横で持つ", "置いて休んでもよい。その間、前へは進まない", "終わったら、箱の中に立ててもどす（守らないと30秒）"], gym: ["ダンベルを両手に持って歩く", 200, "m"], home: ["重い袋かリュックを両手に持って歩く", 200, "m"] },
  { n: "サンドバッグランジ", en: "Sandbag Lunges", u: "m", q: 100, ex: 290, fig: "ランジ", body: "お尻・前もも",
    how: ["サンドバッグを、両方の肩にのせる", "大きく1歩ふみ出して、後ろのひざを床につける", "立って体を伸ばしてから、反対の足を出す"], tips: ["歩幅は、ひざが床につくいちばん楽な幅で", "上体を立てて、息を止めない", "ここが終わると、残りはラン1kmとウォールボールだけです"],
    rule: ["後ろのひざを、毎回床につける", "1歩ごとに、立ちきってから次を出す。左右交互に", "バッグは両肩の上。床や柵に置くと、そのつど15秒"], gym: ["ダンベルを持って歩くランジ", 100, "m"], home: ["リュックを背負って歩くランジ", 100, "m"] },
  { n: "ウォールボール", en: "Wall Balls", u: "回", q: 100, ex: 400, fig: "スラスター", near: 1, body: "前もも・お尻・肩",
    how: ["ボールを胸の前で持って、まっすぐ立つ", "お尻がひざより低くなるまでしゃがむ", "立ち上がる勢いで、的へ投げる。取りながら次のしゃがみへ"], tips: ["はじめから「25回×4」のように分けておくと、つぶれにくいです", "ひじを上げっぱなしにせず、投げたら腕の力を抜く", "11人の研究では、心拍・乳酸・きつさが、いちばん高い種目でした"],
    rule: ["立った姿勢から始める", "お尻がひざより下がらない、的に当たらない回は数えない", "床ではねたボールを取って、そのまま続けない"], gym: ["スラスター（軽め）", 50, "回"], home: ["しゃがんで、立ちながら両手を上へ伸ばす", 100, "回"] },
];
// 重さ：[そり押し, そり引き, ケトルベル1つ, サンドバッグ, ボール]kg。そりの重さは、そりの本体も入れた合計
const HYWT = { w: [102, 78, 16, 10, 4], m: [152, 103, 24, 20, 6], p: [202, 153, 32, 30, 9] };
const HYF = { s: "ひとり", d: "2人（ダブルス）", r: "4人（リレー）" }, HYX = { w: "女性", m: "男性", x: "男女ミックス" };
const hyDv = m => m.f + m.x + (m.p ? 1 : 0), hyDvOk = v => typeof v === "string" && /^(s[wm][01]|d[wm][01]|dx0|r[wmx]0)$/.test(v);
const hyDvName = v => `${HYF[v[0]]}・${HYX[v[1]]}${v[2] === "1" ? "・Pro" : ""}`;
// その部門の重さと的の高さ。リレーのミックスは、担当する人の性別の重さ
function hyW(v) { const c = v[0] === "r" && v[1] === "x" ? "" : v[1] === "w" ? (v[2] === "1" ? "m" : "w") : v[2] === "1" ? "p" : "m"; return { c, w: c ? HYWT[c] : null, h: v[1] === "w" ? "2.70m" : v[1] === "m" ? "3.00m" : "女性2.70m・男性3.00m" }; }
function hyKg(i, v) { const o = hyW(v), at = { 1: 0, 2: 1, 5: 2, 6: 3, 7: 4 }[i]; if (at === undefined) return ""; const f = x => i === 5 ? `${x}kgを2つ` : `${x}kg`; return (o.w ? f(o.w[at]) : `女性 ${f(HYWT.w[at])}・男性 ${f(HYWT.m[at])}`) + (i === 7 ? `（的の高さ ${o.h}）` : ""); }
const hyQ = i => `${yen(HYS[i].q)}${HYS[i].u}`;

// ===== 選んだ条件 =====
const HYK = "muscle-paper-hyrox", HYGOALS = Array.from({ length: 25 }, (_, i) => (55 + i * 5) * 60), HYPACES = Array.from({ length: 43 }, (_, i) => 180 + i * 10);
const HYQ = [
  ["g", "目的", [["auto", "おまかせ"], ["mix", "ラン＋種目"], ["run", "ラン"], ["st", "種目の力"], ["sim", "大会の練習"], ["easy", "軽く"]]],
  ["t", "時間", [["30", "30分"], ["45", "45分"], ["60", "60分"], ["90", "90分"]]],
  ["w", "場所", [["home", "家・公園"], ["gym", "ふつうのジム"], ["full", "HYROXの道具あり"]]],
  ["l", "いまの力", [["new", "はじめて"], ["mid", "1kmを走れて筋トレ経験あり"], ["pro", "大会に出たことがある"]]],
];
function hyGet() {
  const o = load(HYK, {}), v = o && typeof o === "object" && !Array.isArray(o) ? o : {}, m = { f: "s", x: "m", p: 0, g: "auto", t: "45", w: "gym", l: "new" };
  if (HYF[v.f]) m.f = v.f; if (HYX[v.x]) m.x = v.x; if (m.f === "s" && m.x === "x") m.x = "m"; m.p = v.p && m.f !== "r" && m.x !== "x" ? 1 : 0; m.set = v.x ? 1 : 0;
  HYQ.forEach(([k, , xs]) => { if (xs.some(x => x[0] === v[k])) m[k] = v[k]; });
  m.goal = HYGOALS.includes(+v.goal) ? +v.goal : 5400; m.pace = HYPACES.includes(+v.pace) ? +v.pace : 0; m.rox = within(+v.rox, 120, 1500) ? Math.round(+v.rox / 60) * 60 : 0; m.rd = Number.isInteger(v.rd) && v.rd >= today() ? v.rd : 0;
  m.sh = Array.isArray(v.sh) && v.sh.length === 8 && v.sh.every(x => [100, 75, 50, 25, 0].includes(x)) ? v.sh.slice() : HYS.map(() => 50); return m;
}
const hyKeep = m => keep(HYK, m);
const hyC = t => { t = Math.round(t); const h = Math.floor(t / 3600), s = String(t % 60).padStart(2, "0"); return h ? `${h}:${String(Math.floor(t % 3600 / 60)).padStart(2, "0")}:${s}` : `${Math.floor(t / 60)}:${s}`; };
// 「5:30」「530」「1:20:30」「12030」を秒にする。おかしいときはNaN
function hyRead(s) { let x = String(s).normalize("NFKC").trim().replace(/[.：分時]/g, ":").replace(/秒$/, ""); if (!x) return 0; if (/^\d{3,6}$/.test(x)) x = x.replace(/(\d\d)$/, ":$1").replace(/(\d)(\d\d):/, "$1:$2:").replace(/^:/, ""); const a = x.split(":"); if (a.length < 2 || a.length > 3 || !a.every(v => /^\d{1,3}$/.test(v)) || a.slice(1).some(v => +v > 59 || v.length !== 2)) return NaN; return a.reduce((p, v) => p * 60 + +v, 0); }

// ===== 記録 =====
const HYLK = "muscle-paper-hylog", HYGN = Object.fromEntries(HYQ[0][2]);
function cleanHy(l) {
  if (!l || typeof l !== "object" || !/^[a-z0-9]{6,20}$/.test(l.id) || !Number.isInteger(l.d) || !within(l.d, 18000, 40000) || !within(+l.t, 1, 36000)) return null;
  const s = (Array.isArray(l.s) ? l.s : []).filter(e => Array.isArray(e) && ["r", "s", "x"].includes(e[0]) && Number.isInteger(e[1]) && within(e[1], 0, 15) && (e[0] !== "s" || e[1] < 8) && Number.isFinite(e[2]) && within(e[2], .1, 36000)).slice(0, 48).map(e => [e[0], e[1], Math.round(e[2] * 10) / 10]);
  const result = { id: l.id, d: l.d, k: l.k === "r" ? "r" : "p", dv: hyDvOk(l.dv) ? l.dv : "sm0", m: within(Math.round(+l.m), 0, 10000) ? Math.round(+l.m) : 0, h: +l.h === 2 ? 2 : 1, g: HYGN[l.g] ? l.g : "", t: Math.round(+l.t * 10) / 10, s, n: String(l.n || "").slice(0, 200) };
  if (l.team40) {
    const team = window.hyrox35?.parse({...result,team40:l.team40});
    if(team) result.team40=team;
  }
  if(l.loop72)hy72.restore(result,l.loop72);
  return result;
}
const hyLogs = () => { const a = load(HYLK, []); return (Array.isArray(a) ? a : []).map(cleanHy).filter(Boolean); };
const hySave = xs => keep(HYLK, xs.sort((a, b) => a.d - b.d || (a.id < b.id ? -1 : 1)));
function addHy(xs) { if (!Array.isArray(xs)) return 0; const old = hyLogs(), has = new Set(old.map(l => l.id)), add = xs.map(cleanHy).filter(l => l && !has.has(l.id)); return add.length && hySave([...old, ...add]) ? add.length : 0; }
// 同じ重さの部門で、量を減らしていない記録だけをくらべる。1kmのランは、どの部門も同じ
function hyBest(v) { const c = hyW(v).c, b = { s: [], r: null }; hyLogs().forEach(l => l.s.forEach(([k, i, t]) => { if (k === "s" && l.h === 1 && hyW(l.dv).c === c && (!b.s[i] || t < b.s[i].t)) b.s[i] = { t, d: l.d }; if (k === "r" && l.m === 1000 && (!b.r || t < b.r.t)) b.r = { t, d: l.d }; })); return b; }
const hyFull = l => l.h === 1 && l.m === 1000 && [..."01234567"].every(i => l.s.some(e => e[0] === "s" && e[1] === +i)) && l.s.filter(e => e[0] === "r").length === 8;

// ===== 部品 =====
const hyChips = (k, xs, v) => `<div class="btns">${xs.map(([a, l]) => `<button class="chip" type="button" data-hy="${k}:${a}" aria-pressed="${String(v) === String(a)}">${l}</button>`).join("")}</div>`;
const hyPick = (k, l, xs, v) => `<div class="pickone"><span>${l}</span>${hyChips(k, xs, v)}</div>`;
const hyPart = m => hyPick("f", "出る形", Object.entries(HYF), m.f) + hyPick("x", "部門", Object.entries(HYX).filter(x => m.f !== "s" || x[0] !== "x"), m.x) + (m.f === "r" || m.x === "x" ? "" : hyPick("p", "重さ", [[0, "ふつう"], [1, "Pro（重い）"]], m.p));
const hyNote = t => `<p class="note" style="margin-top:12px">${t}</p>`;
const HYOWN = "論文や公式で決まった数字ではありません。";
const hyWait = d => d - today() ? `大会まであと${d - today()}日` : "今日が大会の日！";

// ===== 大会とは =====
const HYDAY = [
  ["受付と準備", "スタートの時間はグループごとに決まっています。足首にタイムを測るチップをつけます。"], ["1kmのラン", "会場の中のコースを走ります。1kmで何周するかは会場でちがい、周の数は自分で数えます。足りないと罰則です。"], ["ロックスゾーンを通る", "ランと種目の間の場所です。ここの移動もタイムに入ります。水はここで飲めます。"], ["種目を1つ", "審判が動きを見ています。終わったら、次の1kmへ。"], ["これを8回くり返す", "最後のウォールボールが終わった所がゴールです。"],
];
function hyInfoHtml() {
  const m = hyGet(), v = hyDv(m), n = hyLogs();
  const wt = `<table class="btable"><thead><tr><th scope="col">種目</th><td>${hyDvName(v)}</td></tr></thead><tbody>${HYS.map((s, i) => `<tr><th scope="row">${i + 1}. ${s.n}</th><td>${hyQ(i)}${hyKg(i, v) ? `<br><b>${hyKg(i, v).replace(/（.*）/, "")}</b>` : ""}</td></tr>`).join("")}<tr><th scope="row">ボールの的</th><td>${hyW(v).h}</td></tr></tbody></table>`;
  return `<div class="sec"><div class="play todaybox pick5">${m.rd ? `<h2>${hyWait(m.rd)}</h2><p>${dstr(m.rd)}・${hyDvName(v)}</p><div class="btns"><a class="btn main" href="#hytrain">今日の練習を見る</a><a class="btn" href="#hyplan">タイムの計画</a></div>` : `<h2>1km走って、種目を1つ。それを8回。</h2><p>HYROX（ハイロックス）は、ランと筋力の種目を交互にやる、室内の大会です。走る距離は合計8km。どの会場でも、順番・距離・重さが同じなので、前の自分とタイムをくらべられます。</p>`}
  <details><summary>大会の日を${m.rd ? "変える" : "入れる"}</summary><div class="fields"><label for="hyRd">大会の日<input id="hyRd" type="date" min="${swDate(today())}" value="${m.rd ? swDate(m.rd) : ""}"></label></div></details></div></div>
  ${window.hy53.entry(true)}${hy34.learn()}<div class="sec"><h2>あなたの部門と重さ</h2><div class="pick5">${hyPart(m)}</div>${wt}<p class="note">そりの重さは、そり本体を入れた合計です。${m.f === "r" && m.x === "x" ? "リレーのミックスは、担当する人の性別の重さを使います。" : m.f === "d" && m.x === "x" ? "ミックスの2人は、男性のふつうの重さを使います。ボールの的だけは、男女それぞれの高さです。" : m.x === "w" && m.p ? "女性のProは、男性のふつうと同じ重さです。ボールの的は女性の高さのままです。" : ""}2026/27の公式ルールブックの数字です。</p></div>
  <div class="sec fold"><h2>はじめての人へ</h2><a class="btn main" href="#hyst" style="margin-bottom:10px">8つの種目を1つずつ見る</a><details class="term"><summary>どれに出る？</summary>
  <div class="reason"><b>女性と男性のちがい</b><p>走る距離と順番は同じです。ちがうのは、重さと、ウォールボールの的の高さ（女性2.70m・男性3.00m）。順位は、男女と年齢ごとに分かれて出ます。</p></div>
  <div class="reason"><b>ふつう と Pro</b><p>Proは重さが1段上がります。はじめての人は、ふつうの重さから始めるのがおすすめです。</p></div>
  <div class="reason"><b>ダブルス（2人）</b><p>ランは2人いっしょに8本とも走ります。種目は1人ずつ、好きな所で交代できます。はなれて走ると罰則です。</p></div>
  <div class="reason"><b>リレー（4人）</b><p>1人がラン1kmを2回と、種目を2つ。走る量が少ないので、はじめての大会や仲間と出るときに向いています。Proはありません。</p></div>
  <div class="reason"><b>出られる年齢</b><p>大会の日に16歳以上。障がいのある人のためのアダプティブ部門には、別のルールブックがあります。</p></div></details>
  <details class="term"><summary>大会の流れ</summary>${window.hy70.entry()}<ol class="menu">${HYDAY.map(([t, d]) => `<li><b>${t}</b><p>${d}</p></li>`).join("")}</ol></details>
  <details class="term"><summary>はじめてで失敗しやすいこと</summary>${[["1本目のランを飛ばす", "Proの男性24人でも、ランは1本目の時速16.1kmから8本目の13.6kmまで落ちていました。最初は「楽すぎる」くらいで入ります。"], ["周の数をまちがえる", "ランの周は自分で数えます。足りないと罰則です。"], ["出口と入り口をまちがえる", "入り口（IN）から出ると2分の罰則です。前の日か受付のあとに、歩いて見ておきましょう。"], ["反則の重なり", "多くの種目では、1回目は注意、2回目から15秒ずつ足されます。種目を終えずに先へ進むと失格です。"]].map(([a, b]) => `<div class="reason"><b>${a}</b><p>${b}</p></div>`).join("")}</details></div>
  <div class="sec"><h2>持ち物</h2><details class="term"><summary>使えるもの</summary><ul><li>つま先が閉じた、すべりにくい運動靴</li><li>ひざのサポーター、ベルト、リストバンド、手袋（手のひらだけを守るグリップはだめ）</li><li>自分で持って走る補給食や水筒ベルト（最初から最後まで自分で持つ）</li><li>ぜんそくの吸入器</li></ul></details><details class="term"><summary>使えないもの</summary><ul><li>イヤホン・耳せん</li><li>スマホ、カメラ、スマートグラス</li><li>自分で持ってきたチョーク（2分の罰則）</li></ul><p>飲み水を体にかけるのも、2分の罰則です。</p></details></div>
  <div class="sec"><h2>みんなはどれくらい？</h2><div class="reason"><b>趣味の人で、1時間26分くらい</b><p>ふだん運動している11人の研究では、ゴールは真ん中の人で86.5分。ランが51.2分、種目が32.8分でした。人数が少ないので、目安です。</p></div><div class="reason"><b>トップは1時間を切る</b><p>上位の選手の真ん中のタイムは、男性が1時間6分から57分へ、女性が1時間11分から1時間3分へと、年々速くなっています。</p></div><div class="reason"><b>参加者は27万人以上</b><p>2023/24シーズンまでの145大会・22か国で、のべ278,063人が調べられています。</p></div><div class="reason"><b>けがは、ひざに多い</b><p>出場する89人を12週間追うと、けがの73%は使いすぎによるもので、いちばん多い場所はひざでした（22%）。走る量を急にふやさないことが大切です。</p></div>${refBox([R.hybrandt, R.hyrap, R.hygut, R.hyfern, R.hychit])}
  <a class="link" href="${HYRULE}" target="_blank" rel="noopener">公式ルールブックを見る</a><br><a class="link" href="https://hyrox.com/find-my-race/" target="_blank" rel="noopener">公式の大会日程を見る</a>${hyNote(`このページは、HYROXの公式アプリではありません。ルールは毎シーズン変わることがあるので、出る前に公式の最新版を確かめてください。${EACH}胸の痛みや強い息苦しさがあるときは、すぐにやめてください。持病がある人、しばらく運動していない人は、始める前に医師に相談してください。`)}</div>`;
}

// ===== 種目 =====
let hySt = 0;
function hyStHtml() {
  const m = hyGet(), v = hyDv(m), s = HYS[hySt], b = hyBest(v), kg = hyKg(hySt, v), h = hyLogs().filter(l => l.h === 1 && hyW(l.dv).c === hyW(v).c).flatMap(l => l.s.filter(e => e[0] === "s" && e[1] === hySt).map(e => [l.d, e[2]])), day = new Map(); h.forEach(([d, t]) => day.set(d, Math.min(t, day.get(d) || 1e9))); const pts = [...day];
  return `<div class="sec"><div class="hynav" role="group" aria-label="種目を選ぶ">${HYS.map((x, i) => `<button type="button" data-hy="st:${i}" aria-pressed="${i === hySt}"><small>${i + 1}</small>${x.n}</button>`).join("")}</div></div>
  <div class="sec" id="hyOne"><h2>${hySt + 1}. ${s.n}<small class="hyen">${s.en}</small></h2><div class="hyhead">${stationArt(hySt)}<div class="kpi"><div><small>量</small><b>${hyQ(hySt)}</b></div>${kg ? `<div><small>重さ</small><b>${kg.replace(/（.*）/, "").replace(/・/, "<br>")}</b></div>` : ""}${hySt === 7 ? `<div><small>的の高さ</small><b>${hyW(v).h.replace("・", "<br>")}</b></div>` : ""}${b.s[hySt] ? `<div><small>あなたのベスト</small><b>${hyC(b.s[hySt].t)}</b></div>` : ""}</div></div>
  <p class="note">${hyDvName(v)}の重さです。<a class="link" href="#hyrox">部門を変える</a><br>使う所：${s.body}</p>
  <h3>やり方</h3><ol class="hyol">${s.how.map(x => `<li>${x}</li>`).join("")}</ol><h3>コツ</h3><ul>${s.tips.map(x => `<li>${x}</li>`).join("")}</ul><h3>反則になること</h3><ul>${s.rule.map(x => `<li>${x}</li>`).join("")}</ul>
  <h3>道具がないとき</h3>${window.hy64.entry(true)}<p><b>ふつうのジム</b>　${s.gym[0]} ${yen(s.gym[1])}${s.gym[2]}</p><p><b>家・公園</b>　${s.home[0]} ${yen(s.home[1])}${s.home[2]}</p>
  ${pts.length > 1 ? lineChart({ id: "hy-" + hySt, t: `${s.n}（下へ行くほど速い）`, unit: "", fmt: hyC, ser: [{ n: "タイム", c: 1, pts }], from: pts[0][0], to: pts[pts.length - 1][0] }) : ""}
  <div class="btns" style="margin-top:14px"><button class="btn main" type="button" data-hy="only:${hySt}">この種目だけはかる</button>${hySt < 7 ? `<button class="btn" type="button" data-hy="st:${hySt + 1}">次：${HYS[hySt + 1].n}</button>` : `<a class="btn" href="#hytrain">練習メニューへ</a>`}</div>
  ${refBox([R.hyrb, ...(hySt === 7 || hySt === 1 || hySt === 2 ? [R.hybrandt] : [])])}${hyNote(`量・重さ・反則は公式ルールブック2026/27、コツと代わりの種目は練習の一例で、${HYOWN}${EACH}`)}</div>`;
}

// ===== タイムの計画 =====
const HYSUM = HYS.reduce((a, s) => a + s.ex, 0);
function hyPlan(m, b = hyBest(hyDv(m))) {
  const G = m.goal, run = m.pace || Math.round(G * .55 / 8 / 5) * 5, rox = m.rox || Math.round(G * .07 / 60) * 60, st = G - run * 8 - rox, own = b.s.filter(Boolean).length === 8, w = HYS.map((s, i) => own ? b.s[i].t : s.ex), sum = w.reduce((a, x) => a + x, 0), each = w.map(x => Math.round(st * x / sum)); each[7] += st - each.reduce((a, x) => a + x, 0);
  let at = 0; const rows = each.map((t, i) => { at += run + rox / 8 + t; return [run, t, at]; }); return { G, run, rox, st, own, each, rows, ok: within(st, 840, 5400) };
}
function hyPlanHtml() {
  const m = hyGet(), b = hyBest(hyDv(m)), P = hyPlan(m, b), races = hyLogs().filter(hyFull), last = races[races.length - 1];
  const now = b.s.filter(Boolean).length === 8 && b.r ? b.s.reduce((a, x) => a + x.t, 0) + b.r.t * 8 + P.rox : 0;
  const share = m.f === "d" ? `<div class="sec"><h2>2人の分担</h2><p class="note">自分がやる割合を選ぶと、量が出ます。種目は1人ずつ、好きな所で何回でも交代できます。</p>${HYS.map((s, i) => { const x = m.sh[i], a = s.u === "回" ? Math.round(s.q * x / 100) : Math.round(s.q * x / 100 * 2) / 2; return `<div class="pickone"><span>${s.n}：自分 <b>${yen(a) === "0" ? 0 : a}${s.u}</b>・相手 <b>${s.q - a}${s.u}</b></span>${hyChips("sh" + i, [[100, "全部"], [75, "多め"], [50, "半分"], [25, "少なめ"], [0, "なし"]], x)}</div>`; }).join("")}</div>` : "";
  return `<div class="sec"><div class="play pick5"><h2>ゴールのタイムから、ペースを決める</h2><div class="fields three"><label>ゴール${picked({ at: 'data-hysel="goal"', l: "ゴールのタイム", v: m.goal, xs: HYGOALS.map(x => [x, hyC(x)]) })}</label><label>1kmのラン${picked({ at: 'data-hysel="pace"', l: "1kmのラン", v: m.pace, xs: [[0, "おまかせ"], ...HYPACES.map(x => [x, hyC(x)])] })}</label><label>移動の合計${picked({ at: 'data-hysel="rox"', l: "移動の合計", v: m.rox, xs: [[0, "おまかせ"], ...Array.from({ length: 19 }, (_, i) => [(i + 2) * 60, `${i + 2}分`])] })}</label></div>
  ${P.ok ? `<div class="kpi"><div><small>ラン 1km</small><b>${hyC(P.run)}</b></div><div><small>種目の合計</small><b>${hyC(P.st)}</b></div><div><small>移動の合計</small><b>${hyC(P.rox)}</b></div></div>` : `<p><b>この組み合わせでは、種目に使える時間が${P.st > 0 ? hyC(P.st) : "ありません"}${P.st > 0 ? "です" : ""}。</b>${P.st < 840 ? "ランを速くするか、ゴールを遅くしてください。" : "ランをゆっくりにしすぎています。"}</p>`}</div></div>
  ${P.ok ? `<div class="sec"><h2>${hyC(P.G)}でゴールする通過タイム</h2><table class="btable hytab"><thead><tr><th scope="col">種目</th><td>ラン</td><td>種目</td><td>終わり</td></tr></thead><tbody>${P.rows.map(([r, t, a], i) => `<tr><th scope="row">${i + 1}. ${HYS[i].n}</th><td>${hyC(r)}</td><td>${hyC(t)}</td><td><b>${hyC(a)}</b></td></tr>`).join("")}</tbody></table><div class="btns"><button class="btn main" type="button" data-hy="copy:1">計画をコピー</button><button class="btn" type="button" data-hy="cfg:full">この計画ではかる</button></div>
  <p class="note" style="margin-top:10px">${P.own ? "種目への分け方は、あなたのベストの割合で計算しました。" : "種目への分け方は一例です。8種目ぜんぶを、量を減らさずに記録すると、あなたの割合に変わります。"}移動の時間は、8回に同じだけ分けています。</p></div>` : ""}
  ${now ? `<div class="sec"><h2>今の力を合わせると</h2><p>種目ごとのベストと、1kmのベスト（${hyC(b.r.t)}）を足すと <b>${hyC(now)}</b>。続けてやると疲れて遅くなるので、実際はこれより遅くなります。</p></div>` : ""}
  ${last ? hyWeak(last) : `<div class="sec"><p class="empty">8本通しの記録を残すと、どこで何分縮められるかがここに出ます。大会の結果も「はかる」から入れられます。</p></div>`}${share}
  <div class="sec"><h2>どこに力を入れる？</h2><div class="reason"><b>いちばん大きいのは、ラン</b><p>ランは、レースの時間のおよそ半分です。1kmを10秒速くすると、8本で80秒縮まります。1時間を切る選手の分析でも、ランがいちばん大切で、次がそり引きとランジでした。</p></div><div class="reason"><b>移動も、タイムのうち</b><p>Proの男性24人は、ロックスゾーンを時速約10.5kmで通っていました。歩くより、ゆっくりでも走るほうが縮みます。</p></div>${refBox([R.hyrap, R.hymar, R.hygut, R.hybrandt])}${hyNote(`おまかせの配分（ラン55%・移動7%・残りが種目）と、種目への分け方は一例で、${HYOWN}${EACH}`)}</div>`;
}
// 同じゴールの計画とくらべて、長くかかった所を出す
function hyWeak(l) {
  const P = hyPlan({ ...hyGet(), goal: l.t, pace: 0, rox: 0 }, { s: [], r: null }), of = i => l.s.find(e => e[0] === "s" && e[1] === i)[2], runs = l.s.filter(e => e[0] === "r").sort((a, b) => a[1] - b[1]).map(e => e[2]), rs = runs.reduce((a, x) => a + x, 0), ds = HYS.map((s, i) => [s.n, of(i) - P.each[i], `hyst`]).concat([["ラン8本", rs - P.run * 8, "run"]]).sort((a, b) => b[1] - a[1]), top = ds.filter(x => x[1] > 5).slice(0, 3), fade = (runs[7] / runs[0] - 1) * 100;
  return `<div class="sec"><h2>縮められそうな所</h2><p class="note">${dstr(l.d)}の${hyC(l.t)}を、同じゴールの人の配分の例とくらべました。</p>${top.length ? `<div class="res">${bars(top.map(([n, d]) => [n, d / top[0][1] * 100, `+${hyC(d)}`]))}</div><p>いちばん長くかかっているのは <b>${top[0][0]}</b>。ここの練習から始めましょう。</p>` : `<p>大きくかたよった所はありません。全体を少しずつ速くしましょう。</p>`}<p>ランは、1本目 ${hyC(runs[0])} → 8本目 ${hyC(runs[7])}（${fade >= 0 ? `${Math.round(fade)}%遅くなった` : `${Math.round(-fade)}%速くなった`}）。${fade > 20 ? "落ち方が大きいので、次は1本目をもっとゆっくり入りましょう。" : ""}</p><p class="note">配分の例と「20%」の区切りは、${HYOWN}</p></div>`;
}

// ===== 練習メニュー =====
let hyAlt = 0, hyMsg = "";
const hyDone = (xs, t) => xs.filter(l => l.d === t);
function hyAuto(m, xs = hyLogs(), t = today()) {
  const left = m.rd ? m.rd - t : -1, days = new Set(xs.map(l => l.d)), last = xs[xs.length - 1];
  if (left === 0 || left === 1) return ["easy", left ? "大会は明日です。今日は軽く体を動かすだけにします。" : "今日は大会の日です。アップだけにして、思いきり楽しみましょう。"];
  if (left > 1 && left <= 7) return ["mix", `大会まであと${left}日。短めにして、疲れを残さないようにします。`, 1];
  if (days.has(t - 1) && days.has(t - 2)) return ["easy", "2日つづけて練習しているので、今日は軽めです。"];
  if (last && t - last.d >= 14) return ["easy", `前の練習から${t - last.d}日あいたので、軽めから戻します。`];
  const ks = m.l === "new" ? ["st", "run", "mix"] : ["mix", "run", "st", "sim"], at = {}; xs.forEach(l => { if (l.g) at[l.g] = l.d; }); const g = ks.slice().sort((a, b) => (at[a] || 0) - (at[b] || 0) || ks.indexOf(a) - ks.indexOf(b))[0];
  return [g, at[g] ? `「${HYGN[g]}」は${t - at[g]}日ぶりで、いちばん間があいた練習です。` : `「${HYGN[g]}」の練習をまだ残していないので選びました。`];
}
// 種目の順番：記録が少ないものから。同じなら、日ごとに始まりをずらす
function hyOrder(xs, t = today()) { const c = HYS.map((_, i) => xs.reduce((a, l) => a + l.s.filter(e => e[0] === "s" && e[1] === i).length, 0)); return HYS.map((_, i) => i).sort((a, b) => c[a] - c[b] || (a - t % 8 + 8) % 8 - (b - t % 8 + 8) % 8); }
function hyAmt(i, w, part) { const s = HYS[i], [n, q, u] = w === "full" ? [s.n, s.q, s.u] : s[w], min = u === "m" && q <= 100 ? 10 : 5, v = Math.max(min, w === "full" && (i === 1 || i === 2) ? Math.round(q * part / 12.5) * 12.5 : Math.round(q * part / min) * min); return { n, q: `${yen(v) === String(v) || v >= 1000 ? yen(v) : v}${u}` }; }
function hyMake(m, xs = hyLogs()) {
  const [auto, why, short] = m.g === "auto" ? hyAuto(m, xs) : [m.g, ""], ks = [auto, ...["mix", "run", "st", "sim", "easy"].filter(k => k !== auto)], g = m.g === "auto" ? ks[hyAlt % ks.length] : m.g, T = (short && g === auto ? Math.min(30, +m.t) : +m.t) * 60, nw = m.l === "new", P = hyPlan(m).ok ? hyPlan(m).run : 400, E = P * 1.2, B = [], used = () => B.reduce((a, b) => a + b.sec, 0), od = hyOrder(xs), v = hyDv(m); let cfg = null;
  const wu = Math.min(600, T * .18), cd = Math.min(420, T * .12), left = T - wu - cd, stSec = (i, part) => HYS[i].ex * part * (nw ? 1.25 : 1.05), kg = i => m.w === "full" && hyKg(i, v) ? `大会の重さは${hyKg(i, v)}。${nw ? "はじめは、もっと軽くします" : ""}` : "";
  B.push({ h: "ウォームアップ", l: `${Math.round(wu / 60)}分`, w: "ゆっくり走るか早歩き。そのあと、しゃがむ・ふみ出す動きを10回ずつ", sec: wu });
  if (g === "run") {
    const d = nw ? 400 : m.l === "mid" ? 800 : 1000, rest = nw ? 90 : 75, n = Math.max(2, Math.min(12, Math.floor(left / (d / 1000 * P + rest)))); B.push({ h: "同じ速さでくり返す", l: `${d}m×${n}本・間に${rest}秒休む`, w: `1kmを${hyC(P)}の速さ（${d === 1000 ? "" : `${d}mを${hyC(d / 1000 * P)}、`}大会で走りたい速さ）で`, tip: "最後の1本まで同じタイムで走れる速さにする", sec: n * (d / 1000 * P + rest) });
  } else if (g === "st") {
    const k = T >= 3600 ? 4 : 3, part = nw ? .25 : .5, one = od.slice(0, k).map(i => stSec(i, part) + 75), n = Math.max(2, Math.min(5, Math.floor(left / one.reduce((a, x) => a + x, 0)))); od.slice(0, k).forEach((i, j) => { const a = hyAmt(i, m.w, part); B.push({ i, h: `${"ABCD"[j]}. ${a.n}`, l: `${a.q}×${n}セット・間に60〜90秒休む`, w: kg(i), tip: HYS[i].tips[0], sec: one[j] * n }); });
  } else if (g === "easy") {
    B.push({ h: "楽に動き続ける", l: `${Math.round(left * .7 / 60)}分`, w: "話せる速さのラン・早歩き・バイク・ローイングのどれか", tip: "「もう少しできる」で終わる", sec: left * .7 }, { h: "ほぐす", l: `${Math.round(left * .3 / 60)}分`, w: "股関節・足首・胸を、痛くない範囲でゆっくり動かす", sec: left * .3 });
  } else {
    // ランと種目を交互に。sim は大会の順番で8種目（短い時間は4種目）
    const sim = g === "sim", r = sim ? (T >= 2700 ? 8 : 4) : 0, fits = [];
    for (const d of sim ? [1000, 600, 400, 200] : [nw ? 200 : 400]) for (const part of sim ? [1, .5, .25] : [nw ? .25 : .5]) fits.push([d, part, HYS.slice(0, r).reduce((a, _, i) => a + stSec(i, part) + d / 1000 * E + 40, 0)]);
    let [d, part] = sim ? fits.find(f => f[2] <= left * 1.02) || fits[fits.length - 1] : [T >= 3600 ? (nw ? 400 : m.l === "mid" ? 600 : 1000) : fits[0][0], fits[0][1]];
    let seq = sim ? HYS.slice(0, r).map((_, i) => i) : [], u = 0; if (!sim) while (seq.length < 8) { const i = od[seq.length % (nw ? 4 : 8)], c = d / 1000 * E + stSec(i, part) + 60; if (seq.length >= 2 && u + c > left) break; seq.push(i); u += c; }
    B.push({ h: `ラン${d}mと種目を交互に${seq.length}回`, l: seq.map((i, j) => { const a = hyAmt(i, m.w, part); return `<span class="hystep">${j + 1}. ラン${d}m → <b>${a.n} ${a.q}</b></span>`; }).join(""), w: sim ? "大会と同じ順番で、量を減らして通します" : "種目のあと、すぐに走り出す練習です", tip: "1周目は、わざとゆっくり。最後まで同じ速さをねらう", ks: seq, sec: seq.reduce((a, i) => a + d / 1000 * E + stSec(i, part) + (sim ? 40 : 60), 0) });
    cfg = { m: d, seq, h: part === 1 && m.w === "full" ? 1 : 2, g };
  }
  B.push({ h: "おわり", l: `${Math.round(cd / 60)}分`, w: "歩いて息を整えてから、使った所をゆっくり伸ばす", sec: cd });
  return { g, why: m.g !== "auto" ? "" : g === auto ? why : `「${HYGN[g]}」に変えました。`, B, min: Math.round(used() / 60), cfg };
}
const hyText = M => `HYROXの練習「${HYGN[M.g]}」約${M.min}分\n\n${M.B.map((b, i) => `${i + 1}. ${b.h}　${b.l.replace(/<\/span>/g, "\n").replace(/<[^>]+>/g, "").trim()}${b.w ? `\n　${b.w}` : ""}`).join("\n")}`;
const HYWHY = {
  mix: "種目で疲れた脚で走る練習です。大会は、これを8回くり返します。", run: "ランは、レースの時間のおよそ半分です。11人の研究でも、持久力が高く、走る練習が多い人ほど速い結果でした。", st: "1つの種目を、余裕を持ってできるようにします。記録が少ない種目から選んでいます。", sim: "順番と移動に慣れるための練習です。疲れが残るので、毎週はやりすぎになりやすいです。", easy: "強い練習の間に、軽い日を入れます。89人を12週間追った研究では、けがの多くが使いすぎによるものでした。",
};
function hyTrainHtml() {
  const m = hyGet(), M = hyMake(m), open = !!document.querySelector("#hyBox .pick5 details[open]"), did = hyDone(hyLogs(), today()).length, msg = hyMsg; hyMsg = "";
  return `${msg ? `<div class="sec"><div class="why on"><b>${msg}</b></div></div>` : ""}<div class="sec"><div class="play todaybox pick5">${m.rd ? `<small>${hyWait(m.rd)}</small>` : ""}<h2>${did && !hyAlt ? "今日はおつかれさま！" : `今日は「${HYGN[M.g]}」`}</h2><p>${did && !hyAlt ? "もう1本やるなら、下のメニューです。" : M.why || HYWHY[M.g]}</p>${m.g === "auto" ? `<div class="btns"><button class="btn" type="button" data-hy="alt:1">ちがう練習にする</button></div>` : ""}<details${open ? " open" : ""}><summary>${HYQ.map(q => q[2].find(o => o[0] === m[q[0]])[1]).join("・")}　変える</summary>${HYQ.map(([k, l, xs]) => hyPick(k, l, xs, m[k])).join("")}</details></div></div>
  <div class="sec"><h2>約${M.min}分のメニュー</h2><ol class="menu swmenu">${M.B.map(b => `<li><b>${b.h}</b><span class="mline">${b.l}</span>${b.w ? `<p>${b.w}</p>` : ""}${b.tip ? `<p class="note">${b.tip}</p>` : ""}</li>`).join("")}</ol>
  <div class="btns">${M.cfg ? `<button class="btn main" type="button" data-hy="cfg:menu">はかりながらやる</button>` : ""}<button class="btn${M.cfg ? "" : " main"}" type="button" data-hy="done:1">やった！記録に残す</button><button class="btn" type="button" data-hy="copym:1">メニューをコピー</button></div><p id="hyOut" aria-live="polite"></p>${tyLib("hyrox")}</div>
  <div class="sec"><h2>どうしてこの形？</h2><div class="reason"><b>${HYGN[M.g]}</b><p>${HYWHY[M.g]}</p></div>${refBox([R.hybrandt, R.hyrap, R.hychit])}${hyNote(`距離・本数・休み・代わりの種目は一例で、${HYOWN}${EACH}痛みが出る種目はやめてください。はじめての人は、週1〜2回から。18歳未満の人は、大人が見ているところで軽めから始めてください。`)}</div>`;
}

// ===== はかる：時刻から計算するので、画面が消えてもずれない。ひらき直しても続きから =====
const HYRK = "muscle-paper-hyrun", HYT = { m: 1000, r: 8, h: 1, x: 0, only: -1, seq: null, g: "", int: 0, end: null, msg: "", add: 0 };
function hyRun() { const q = load(HYRK, null); return q && Number.isFinite(q.at) && Array.isArray(q.st) && q.st.length && q.st.every(e => Array.isArray(e) && ["r", "s", "x"].includes(e[0]) && Number.isInteger(e[1])) && Array.isArray(q.lap) && Date.now() - q.at < 432e5 ? q : null; }
function hySteps() { const T = HYT, seq = T.only >= 0 ? [T.only] : T.seq || HYS.map((_, i) => i).slice(0, T.r), a = []; if (T.only >= 0) return [["s", T.only]]; seq.forEach((s, i) => { if (T.m) a.push(["r", i]); if (T.x) a.push(["x", i * 2]); a.push(["s", s]); if (T.x && i < seq.length - 1) a.push(["x", i * 2 + 1]); }); return a; }
const hyLab = (e, m) => e[0] === "r" ? `${e[1] + 1}本目のラン${m ? ` ${m}m` : ""}` : e[0] === "x" ? "移動（ロックスゾーン）" : HYS[e[1]].n;
const hyNow = q => ((q.pz || Date.now()) - q.at) / 1000, hyCum = q => q.lap.reduce((a, x) => a + x, 0);
// 通しのときだけ、計画と通過タイムをくらべる（種目が終わった所）
function hyGap(q) { if (q.m !== 1000 || q.h !== 1 || q.st.filter(e => e[0] === "s").length !== 8 || !mpUnlocked()) return ""; const e = q.st[q.lap.length - 1], P = hyPlan(hyGet()); if (!e || e[0] !== "s" || !P.ok) return ""; const d = hyCum(q) - P.rows[e[1]][2]; return `<p>計画より<b>${hyC(Math.abs(d))}</b>${d <= 0 ? "速い" : "遅い"}</p>`; }
// ===== ひとりの区間計時　過去の自分と並走 =====
// 新たな履歴は作らず、既存の練習記録を照合する。差の計算は 0.1 秒を 1 とした整数。
const hy50=(()=>{
 let planned=null,after=null,notice='';
 const dec=t=>Math.round(t*10);
 const clock=n=>hyC(Math.floor(n/10))+'.'+n%10;
 const sec=n=>(Math.abs(n)/10).toFixed(1)+'秒';
 const sign=n=>n===0?'同じ':(n<0?'−':'＋')+sec(n);
 const versus=n=>n===0?'同タイム':sec(n)+(n<0?'先行':'遅れ');
 const color=n=>n<0?'fast50':n>0?'late50':'';
 const btn=(op,text,cls='')=>`<button class="${cls}" type="button" data-p50="${op}">${text}</button>`;
 const fixed=l=>l.s.map(e=>dec(e[2]));
 const total=a=>a.reduce((n,v)=>n+v,0);
 const runs=l=>l.s.filter(e=>e[0]==='r').length;
 const separate=l=>l.s.some(e=>e[0]==='x');
 const route=l=>l.m+'m × '+runs(l)+'本 ・ 移動'+(separate(l)?'別計時':'込み');
 const title=l=>swDate(l.d).replaceAll('-','/')+'　'+clock(dec(l.t));
 const section=e=>e[0]==='r'?`ラン ${e[1]+1}`:e[0]==='s'?HYS[e[1]].n:'移動 '+(e[1]+1);
 const sameSteps=(a,b)=>a.length===b.length&&a.every((e,i)=>e[0]===b[i][0]&&e[1]===b[i][1]);
 const same=(a,b)=>!!a&&!!b&&a.dv===b.dv&&a.m===b.m&&a.h===b.h&&sameSteps(a.s,b.s);
 function valid(l){
  if(!l||l.k!=='p'||l.team40||l.h!==1||!hyDvOk(l.dv)||l.dv[0]!=='s'||l.d>today()||![200,400,600,1000].includes(l.m))return false;
  const r=runs(l),x=separate(l);
  if(![2,4,8].includes(r)||l.s.some(e=>!Number.isFinite(e[2])||e[2]<1.5)||total(fixed(l))!==dec(l.t))return false;
  const expected=[];
  for(let j=0;j<r;j++){
   expected.push(['r',j]);
   if(x)expected.push(['x',j*2]);
   expected.push(['s',j]);
   if(x&&j<r-1)expected.push(['x',j*2+1]);
  }
  return sameSteps(l.s,expected);
 }
 function pool(ds=hyLogs()){
  const seen=new Set(),duplicate=new Set();
  ds.forEach(l=>{if(seen.has(l.id))duplicate.add(l.id);seen.add(l.id)});
  return ds.filter(l=>valid(l)&&!duplicate.has(l.id)).sort((a,b)=>b.d-a.d);
 }
 const fingerprint=l=>({id:l.id,d:l.d,values:fixed(l).join('.')});
 const find=(ref,ls)=>ref&&ls.find(l=>l.id===ref.id&&l.d===ref.d&&fingerprint(l).values===ref.values);
 const setup=()=>({dv:hyDv(hyGet()),m:HYT.m,h:HYT.h,s:hySteps()});
 const reference=q=>{
  if(!q?.ref50)return null;
  const l=find(q.ref50,pool());
  return same(l,{...q,s:q.st})?l:null;
 };
 function change(){
  if(!planned)return;
  const l=find(planned,pool());
  if(l&&same(l,setup()))return;
  planned=null;
  notice=l?'条件が変わったため並走を解除しました。':'基準の記録を確認できないため並走を解除しました。';
 }
 function ready(){
  if(!planned)return null;
  change();
  if(!planned){hyDraw();return false}
  return planned;
 }
 function trigger(){
  change();
  const ls=pool(),s=setup(),here=ls.filter(l=>l.dv===s.dv),ref=find(planned,here),last=after&&find(after.now,ls);
  const matched=here.filter(l=>same(l,s));
  const message=notice;notice='';
  const text=ref?`${title(ref)}`:matched.length?`この設定で${matched.length}件 ・ 記録を選ぶ`:here.length?'過去の練習から設定を呼び出す':'自分の記録を目安に走る';
  const report=last&&find(after.base,ls);
  return `<div class="p50enter">
   ${message?'<p role="status">'+message+'</p>':''}
   ${report&&same(last,report)?btn('report:'+last.id,`<span><b>今の練習を振り返る</b><small>基準より ${versus(dec(last.t)-dec(report.t))}</small></span><span>›</span>`,'p50link recent50'):''}
   <div class="p50choose ${ref?'picked50':''}">${btn('choose',`<span><b>${ref?'並走の基準':'前回と並走'}</b><small>${text}</small></span><span aria-hidden="true">›</span>`,'p50link')}
    ${ref?btn('unset','解除'):''}</div>
   ${window.hy70.entry()}
  </div>`;
 }
 function live(q){
  if(!q.ref50)return '';
  const l=reference(q);
  if(!l)return '<p class="p50note">基準の記録を確認できません。通常の計時は続きます。</p>';
  const i=q.lap.length,v=fixed(l),pass=total(v.slice(0,i+1)),gap=total(q.lap.map(dec))-pass+v[i];
  return `<div class="p50live">
    <div><span>${i?'直前の通過差':'並走の基準'}</span><b class="${color(gap)}">${i?versus(gap):swDate(l.d).replaceAll('-','/')}</b></div>
    ${i>1?'<div><span>直前の区間差</span><b class="'+color(dec(q.lap[i-1])-v[i-1])+'">'+sign(dec(q.lap[i-1])-v[i-1])+'</b></div>':''}
    <div><span>この区間の基準</span><b>${clock(v[i])}</b></div>
    <div class="remain50"><span>基準の通過 ${clock(pass)}</span><b data-pass50="${pass}"></b></div>
  </div>`;
 }
 function tick(t){
  const node=document.querySelector('#hyBox [data-pass50]');if(!node)return;
  const left=Number(node.dataset.pass50)-Math.floor(10*Math.max(t,0));
  const text=left===0?'基準と同時刻':left>0?'あと '+hyC(Math.ceil(left/10)):'経過 ＋'+clock(-left);
  if(node.textContent!==text)node.textContent=text;
 }
 function result(l){
  const b=find(HYT.ref50,pool());
  if(!HYT.ref50)return '';
  if(!b||!same(l,b))return '<p class="p50note">基準記録を確認できません。今回のタイムのみ残せます。</p>';
  const d=dec(l.t)-dec(b.t);
  return btn('finish',`<span><b>${versus(d)}で終了</b><small>区間ごとの通過差を見る</small></span><span>›</span>`,'p50link recent50');
 }
 function saved(l){
  after=HYT.ref50?{now:fingerprint(l),base:HYT.ref50}:null;
  HYT.ref50=null;
 }
 function row(l,xs){
  if(!valid(l))return '';
  const many=xs.some(o=>o.id!==l.id&&valid(o)&&same(l,o));
  return `<div class="p50history">${many?btn('report:'+l.id,'通過差を振り返る'):''}${l.dv===hyDv(hyGet())?btn('pick:'+l.id,'この練習と並走'):''}</div>`;
 }
 function modal(name){
  const prev=$('hy50');if(prev)return;
  const d=document.createElement('dialog');d.id='hy50';d.setAttribute('aria-label',name);
  d.innerHTML=`<header><b>${name}</b>${btn('close','閉じる')}</header><section></section>`;
  document.body.appendChild(d);
  const close=()=>d.close();
  window.addEventListener('hashchange',close);
  d.addEventListener('close',()=>{window.removeEventListener('hashchange',close);d.remove()},{once:true});
  d.addEventListener('click',e=>{if(e.target.closest('[data-p50="close"]'))close()});
  d.showModal();return d;
 }
 const note=s=>`<p class="p50note">${s}</p>`;
 function choose(id){
  if(hyRun()||HYT.end||HYT.add)return;
  const d=modal('前回と並走');if(!d)return;
  const host=d.querySelector('section'),s=setup(),here=pool().filter(l=>l.dv===s.dv);
  const initial=id?here.find(l=>l.id===id):find(planned,here)||here.find(l=>same(l,s))||here[0];
  if(!initial){
   host.innerHTML=`<h2>${s.dv[0]==='s'?'最初の1件を残そう':'ひとり練習用の機能です'}</h2>
    <p>「大会」でひとりの部門を選び、「はかる」で次の条件を設定します。</p>
    <ul><li>ランありで2・4・8回</li><li>種目は大会順で「大会と同じ」量</li><li>移動は分けても、分けなくてもOK</li></ul>
    ${note('最後まで計時し「記録に残す」を押すと、次の練習で同じ区切りの自分と比べられます。手入力の大会、単独種目、反復、交代、量を変えた練習は対象外です。')}
    <a href="#hyrox" class="btn">部門を確認　›</a>`;
   return;
  }
  const label=l=>swDate(l.d).slice(5).replace('-','/')+'　'+l.m+'m × '+runs(l)+'本　'+clock(dec(l.t));
  host.innerHTML=`<label>基準にする練習<select id="pick50">${here.map(l=>`<option value="${l.id}"${l===initial?' selected':''}>${label(l)}</option>`).join('')}</select></label>
   <div id="pickDetail50"></div><p role="status" id="msg50"></p>`;
  const current=()=>here.find(l=>l.id===$('pick50').value);
  function draw(){
   const l=current(),match=here.filter(z=>same(z,l)),best=match.reduce((u,v)=>u.t<=v.t?u:v);
   let at=0;
   $('pickDetail50').innerHTML=`<div class="p50hero"><small>${swDate(l.d)}　${hyDvName(l.dv)}</small><strong>${clock(dec(l.t))}</strong><b>${route(l)}</b><small>${l.s.length}区間 ・ ${HYS[0].n} 〜 ${HYS[runs(l)-1].n}</small></div>
    ${match.length>1?`<div class="p50duo">${btn('recent','同設定の直近')+btn('fastest','同設定の最速')}</div>`:''}
    ${note(same(s,l)?'今の設定と一致します。':'この記録に合わせて回数・ラン距離・移動・量を読み込みます。')}
    ${l.loop72?'<label class="h72old"><input type="checkbox" id="h72old"><span>この周回数も使う<small>'+l.loop72.counts.map(n=>n+'周').join(' → ')+'</small></span></label>':''}
    ${btn('use','この記録を基準にする','p50primary')}
    ${note('自分のタイムを目安にします。器具の重さやコース、移動を区切る位置まで同じかご自身で確認してください。')}
    <details><summary>基準の通過時刻を見る</summary>
    ${l.s.map(e=>`<div class="p50line"><span>${section(e)}</span><b>${clock(at+=dec(e[2]))}</b></div>`).join('')}</details>`;
   host.querySelector('[data-p50="fastest"]')?.addEventListener('click',()=>{$('pick50').value=best.id;draw()});
   host.querySelector('[data-p50="recent"]')?.addEventListener('click',()=>{$('pick50').value=match[0].id;draw()});
  }
  $('pick50').onchange=draw;draw();
  host.onclick=e=>{
   if(!e.target.closest('[data-p50="use"]'))return;
   const l=current(),fresh=l&&find(fingerprint(l),pool());
   if(!fresh||!same(fresh,l)||hyDv(hyGet())!==l.dv||HYT.end||hyRun()){$('msg50').textContent='記録か設定が変わりました。画面を開き直してください。';return}
   const useLoops=$('h72old')?.checked;
   if(useLoops&&JSON.stringify(l.loop72)!==JSON.stringify(fresh.loop72)){$('msg50').textContent='周回の記録が変わりました。開き直してください。';return}
   planned=fingerprint(l);
   Object.assign(HYT,{only:-1,seq:null,m:l.m,r:runs(l),h:1,x:Number(separate(l)),g:''});
   if(useLoops)hy72.prepare(fresh.loop72.counts);
   d.close();hyDraw();window.scrollTo(0,0);
  };
 }
 function report(id){
  const ls=pool(),end=!id&&HYT.end,a=end||ls.find(l=>l.id===id);
  const choices=a?ls.filter(l=>l.id!==a.id&&same(l,a)):[];
  const orig=end?HYT.ref50:after?.now.id===id?after.base:null;
  const base=find(orig,choices)||choices.find(z=>z.d<=a.d)||choices[0];
  const d=modal('通過差の振り返り');if(!d)return;
  const host=d.querySelector('section');
  if(!a||!base){host.innerHTML=note('同じ設定の記録が見つかりません。');return}
  let mode='sum',active=0;
  host.innerHTML=`<label>比較の基準<select id="base50">${choices.map(l=>`<option value="${l.id}"${l.id===base.id?' selected':''}>${title(l)}</option>`).join('')}</select></label>
   <div id="report50"></div>
   ${end?note('今回の結果は未保存です。閉じて「記録に残す」を押してください。'):`<button type="button" id="openNote50" class="p50primary">次回の検証ノートへ</button>`}
   ${note('基準と同じ順番で計時した自分の練習との比較です。会場、実際の負荷や休み方は異なる場合があります。差の理由はタイムだけでは決まりません。')}`;
  function draw(reset){
   const b=choices.find(v=>v.id===$('base50').value);if(!b)return;
   let lap=0,pass=0;
   const rows=a.s.map((e,i)=>{
    const value=dec(e[2]),prior=dec(b.s[i][2]);lap+=value;pass+=prior;
    return {name:section(e),value,prior,delta:value-prior,sum:lap-pass,lap,pass,k:e[0]};
   });
   const max=rows.reduce((k,r,i)=>r.delta>rows[k].delta?i:k,0),min=rows.reduce((k,r,i)=>r.delta<rows[k].delta?i:k,0);
   if(reset)active=rows[max].delta>0?max:min;
   const overall=rows.at(-1).sum,m=rows[active],range=Math.max(1,...rows.map(r=>Math.abs(r[mode])));
   const breakdown=[['r','ラン'],['s','種目'],['x','移動']].map(([k,n])=>{
    const part=rows.filter(r=>r.k===k),delta=total(part.map(r=>r.delta));
    return part.length?`<div><span>${n}</span><b class="${color(delta)}">${sign(delta)}</b></div>`:'';
   }).join('');
   const peak=rows.reduce((i,r,k)=>r.sum>rows[i].sum?k:i,0);
   const back=rows[peak].sum>0&&rows[peak].sum>overall?`${rows[peak].name}終了時からゴールまでに${sec(rows[peak].sum-overall)}取り戻しました。`:'';
   const details=`<div class="inspect50"><span>${active+1} / ${rows.length}　${m.name}</span>
    <div><span>区間</span><b>${clock(m.value)}</b><small>基準 ${clock(m.prior)}</small><em class="${color(m.delta)}">${sign(m.delta)}</em></div>
    <div><span>通過</span><b>${clock(m.lap)}</b><small>基準 ${clock(m.pass)}</small><em class="${color(m.sum)}">${sign(m.sum)}</em></div>
    <div class="p50duo">${btn('prev','‹ 前の区間')+btn('next','次の区間 ›')}</div></div>`;
   $('report50').innerHTML=`<div class="p50hero"><small>${end?'今回（未保存）':swDate(a.d)}　${clock(dec(a.t))}</small><strong>${versus(overall)}で終了</strong><small>${route(a)}</small></div>
    <div class="p50stats">${breakdown}</div>
    ${back?note(back):''}
    <div class="p50duo">${['sum','delta'].map((op,i)=>`<button type="button" data-p50="${op}" aria-pressed="${mode===op}">${i?'区間ごとの差':'通過差の推移'}</button>`).join('')}</div>
    <div class="p50legend"><span>短縮 ←</span><span>→ 超過</span></div>
    <div id="bars50">${rows.map((r,i)=>{
     const v=r[mode],w=Math.abs(v)/range*50;
     return `<button type="button" data-bar50="${i}" aria-pressed="${active===i}" class="${color(v)}"><span>${r.name}</span><i><i style="left:${v<0?50-w:50}%;width:${w}%"></i></i><b>${sign(v)}</b></button>`;
    }).join('')}</div>
    <div class="p50jump">${rows[min].delta<0?btn('gain','最大の短縮へ'):''}${rows[max].delta>0?btn('loss','最大の超過へ'):''}</div>
    ${details}`;
   const q=k=>host.querySelector('[data-p50="'+k+'"]');
   q('prev').disabled=!active;q('next').disabled=active===rows.length-1;
   const inspect=i=>{active=i;draw(false);host.querySelector('.inspect50').scrollIntoView({block:'nearest'})};
   $('bars50').onclick=ev=>{const el=ev.target.closest('[data-bar50]');if(el)inspect(+el.dataset.bar50)};
   for(const k of ['sum','delta'])q(k).onclick=()=>{mode=k;draw(false)};
   q('prev').onclick=()=>inspect(active-1);q('next').onclick=()=>inspect(active+1);
   if(q('gain'))q('gain').onclick=()=>inspect(min);
   if(q('loss'))q('loss').onclick=()=>inspect(max);
  }
  $('base50').onchange=()=>draw(true);draw(true);
  if(!end)$('openNote50').onclick=()=>{d.close();window.hy43.open(a.id)};
 }
 document.addEventListener('click',e=>{
  const node=e.target.closest('#hyBox [data-p50]');if(!node)return;
  const [op,id]=node.dataset.p50.split(':');
  if(op==='choose'||op==='pick')choose(id);
  else if(op==='unset'){planned=null;hyDraw()}
  else if(op==='finish'||op==='report')report(id);
 });
 return {ready,trigger,live,tick,result,saved,row,span:t=>clock(dec(t)),clear:()=>{planned=null;notice=''}};
})();
function hyTimeHtml() {
  const q = hyRun(), m = hyGet(), v = hyDvOk(q?.dv)?q.dv:hyDv(m), T = HYT, msg = T.msg; T.msg = "";
  if (T.end) {
    const l = T.end, kinds = [["r", "ラン"], ["s", "種目"], ["x", "移動"]].map(([k, n]) => [n, l.s.filter(e => e[0] === k).reduce((a, e) => a + e[2], 0)]).filter(x => x[1]);
    return `<div class="sec p50finish"><div class="play">${who("おつかれさま！")}<b class="swbig">${hy50.span(l.t)}</b>${hy50.result(l)}${hy72.report(l)}${kinds.length > 1 ? `<div class="kpi">${kinds.map(([n, t]) => `<div><small>${n}</small><b>${hy50.span(t)}</b></div>`).join("")}</div>` : ""}<div class="btns"><button class="btn main" type="button" data-hy="save:1">記録に残す</button><button class="btn" type="button" data-hy="drop:1">残さない</button></div><p id="hyOut" aria-live="polite">${msg}</p><details class="term"><summary>区間ごとのタイム</summary><table class="btable"><tbody>${l.s.map(e => `<tr><th scope="row">${hyLab(e, l.m)}</th><td>${hy50.span(e[2])}</td></tr>`).join("")}</tbody></table></details></div></div>`;
  }
  if (q) {
    const i = q.lap.length, e = q.st[i], nx = q.st[i + 1], kg = e[0] === "s" ? hyKg(e[1], v) : "", am = e[0] === "s" ? (q.h === 1 ? hyQ(e[1]) + (kg ? `・${kg}` : "") : "決めた量で") : "";
    return `<div class="sec"><div class="play swrun solo50"><small>${i + 1} / ${q.st.length}</small><h2>${hyLab(e, q.m)}</h2>${am ? `<p>${am}</p>` : ""}<b class="swbig" id="hyNow"${q.loop72?` data-h72id="${esc(hy72.id(q))}"`:""}>0:00</b><p>合計 <b id="hyAll">0:00</b>${nx ? `　次は ${hyLab(nx, q.m)}` : "　これで最後！"}</p>${hyGap(q)}${hy50.live(q)}${hy72.live(q)}<button class="btn main swtap" type="button" data-hytap="lap"${q.pz ? " disabled" : ""}>${hy72.button(q,`${nx ? "終わった" : "ゴール"}<small>${nx ? "押すと次へ進みます" : "着いた瞬間に押す"}</small>`)}</button><p id="hyOut" aria-live="polite">${msg}</p><div class="btns"><button class="btn" type="button" data-hy="pause:1">${q.pz ? "続ける" : "止める"}</button>${i||hy72.state(q)?.done ? `<button class="btn" type="button" data-hy="undo:1">1つもどす</button>` : ""}<button class="btn" type="button" data-hy="quit:1">やめる</button></div>${hy72.state(q)?"":hy34.countHtml(q)}${e[0] === "s" ? `<details class="term"><summary>反則になること</summary><ul>${HYS[e[1]].rule.map(x => `<li>${x}</li>`).join("")}</ul></details>` : ""}</div></div>`;
  }
  if(T.add)return `<div class="p50head"><button type="button" data-hy="canceladd:1">‹ 計時と記録に戻る</button></div>${hyFormHtml(v)}`;
  const old = load("mp-deck-result-v1h", ""), st = hySteps();
  const expanded=document.querySelector("#hyBox .h70advanced")?.open??(!!T.x||T.h===2);
  const advanced=T.only>=0?`${hyPick("h", "種目の量", [[1, "大会と同じ"], [2, "減らす・ちがう種目"]], T.h)}`:`<details class="h70advanced"${expanded?" open":""}><summary>移動・種目の量<small>${T.x?"分けて計時":"移動込み"} ・ ${T.h===1?"大会と同じ":"減らす・変更"}</small></summary>${hyPick("tx", "移動の時間", [[0, "分けない"], [1, "分けてはかる"]], T.x)}${hyPick("h", "種目の量", [[1, "大会と同じ"], [2, "減らす・ちがう種目"]], T.h)}</details>`;
  const set = T.only >= 0 ? `<p><b>${HYS[T.only].n}</b>だけをはかります。</p><button class="link" type="button" data-hy="only:-1">ランと交互にはかる</button>` : `${T.seq ? `<p>練習メニューの順番：${T.seq.map(i => HYS[i].n).join("→")}</p><button class="link" type="button" data-hy="noseq:1">大会の順番にもどす</button>` : hyPick("r", "繰り返す回数", [[8, "8回（大会と同じ）"], [4, "4回"], [2, "2回"]], T.r)}${hyPick("m", "ラン1本の距離", [[1000, "1km"], [600, "600m"], [400, "400m"], [200, "200m"], [0, "なし"]], T.m)}`;
  return `${msg ? `<div class="sec"><div class="why on"><b>${msg}</b></div></div>` : ""}<div class="sec p50start"><div class="p50head"><h2>区間をはかる</h2><button type="button" data-hy="add:1">大会結果を入力　›</button></div>${hy50.trigger()}<div class="play pick5 p50setup">${set}${advanced}${hy72.setup()}<button class="btn main swtap" type="button" data-hytap="go">${hy72.current()?"周回つきでスタート":"スタート"}<small>${st.length === 1 ? hyLab(st[0]) : `${hyLab(st[0], T.m)}から・全部で${st.length}区間`}</small></button></div><p class="note" style="margin-top:10px">区間ごとにタップ。画面を閉じても計時は続きます。</p></div>
  <div class="tools62">${window.hy59.entry()}${window.rep62.entry()}</div><div class="pairTools56">${window.hy53.entry()}${window.hy56.entry()}</div>${hyRecHtml()}${typeof old === "string" && old ? `<div class="sec"><details class="term"><summary>前の計時の結果（1回分）</summary><p style="white-space:pre-wrap">${esc(old)}</p></details></div>` : ""}<div class="sec"><p class="note">自分で押したタイムなので、大会の公式タイムとは少しずれます。記録は、この端末の中だけに残ります。</p></div>`;
}
const hyFormHtml = v => `<div class="sec"><form class="play" id="hyForm"><h2>大会の結果を入れる</h2><p class="note">部門は「${hyDvName(v)}」で残します。<a class="link" href="#hyrox">部門を変える</a></p><div class="fields two"><label>大会の日<input name="d" type="date" value="${swDate(today())}" max="${swDate(today())}"></label><label>ゴールのタイム<input name="t" inputmode="numeric" autocomplete="off" placeholder="1:25:30"></label></div>${hy34.raceTools}<details class="term"><summary>区間も入れる<small>なくてもOK</small></summary><p class="note">「5:30」は「530」でも入ります。</p><div class="fields two">${HYS.map((s, i) => `<label>ラン${i + 1}<input name="r${i}" inputmode="numeric" autocomplete="off" placeholder="5:30"></label><label>${s.n}<input name="s${i}" inputmode="numeric" autocomplete="off" placeholder="${hyC(s.ex)}"></label>`).join("")}<label>移動の合計<input name="x0" inputmode="numeric" autocomplete="off" placeholder="6:00"></label></div></details><div class="fields"><label>メモ<input name="n" autocomplete="off" maxlength="200" placeholder="会場、よかった所など"></label></div><button class="btn main" type="submit">残す</button><p id="hyFOut" aria-live="polite"></p></form></div>`;
function hyRecHtml() {
  const xs = hyLogs(), v = hyDv(hyGet()), b = hyBest(v); if (!xs.length) return window.hy43?.emptyEntry()||"";
  const full = xs.filter(l => l.dv===v&&(l.k === "r" || hyFull(l))), day = new Map(); full.forEach(l => day.set(l.d, Math.min(l.t, day.get(l.d) || 1e9))); const pts = [...day], best = full.length ? Math.min(...full.map(l => l.t)) : 0, name = l => l.k === "r" ? "大会" : l.team40 ? (l.team40.size===2?"ペア":l.team40.size+"人")+"交代" : l.n.startsWith("反復練習｜") ? "反復練習" : l.g ? HYGN[l.g] : l.s.length === 1 && l.s[0][0] === "s" ? HYS[l.s[0][1]].n : hyFull(l) ? "8本通し" : "練習";
  return `<div class="sec p50records"><div class="p50head"><h2>記録</h2><button type="button" data-tools="story" data-s31="hyrox">ストーリーを作る　›</button></div>${window.hy43?.entry()||""}${hy34.analysis(xs,v)}${best || b.r || b.s.some(Boolean) ? `<details class="term"><summary>部門・種目ごとのベスト</summary>` : ""}${best ? `<p>現在の部門の通しベスト <b>${hyC(best)}</b></p>` : ""}${pts.length > 1 ? lineChart({ id: "hy-all", t: "通しのタイム（下へ行くほど速い）", unit: "", fmt: hyC, ser: [{ n: "タイム", c: 1, pts }], from: pts[0][0], to: pts[pts.length - 1][0] }) : ""}${b.r || b.s.some(Boolean) ? `<table class="btable"><caption>種目ごとのベスト（${hyDvName(v)}の重さ・量はそのまま）</caption><tbody>${b.r ? `<tr><th scope="row">ラン 1km</th><td><b>${hyC(b.r.t)}</b>　${dstr(b.r.d)}</td></tr>` : ""}${HYS.map((s, i) => b.s[i] ? `<tr><th scope="row">${s.n}</th><td><b>${hyC(b.s[i].t)}</b>　${dstr(b.s[i].d)}</td></tr>` : "").join("")}</tbody></table>` : ""}
  ${best || b.r || b.s.some(Boolean) ? "</details>" : ""}${xs.slice().reverse().slice(0, 30).map(l => `<details class="term"><summary>${dstr(l.d)}　${name(l)}<small>${l.s.length ? hyC(l.t) : `${Math.round(l.t / 60)}分`}</small></summary>${l.s.length ? `<table class="btable"><tbody>${l.s.map(e => `<tr><th scope="row">${l.k === "r" && e[0] === "x" ? "移動の合計" : hyLab(e, l.m)}</th><td>${hyC(e[2])}</td></tr>`).join("")}</tbody></table>` : ""}<p class="note">${hyDvName(l.dv)}${l.s.some(e => e[0] === "s") && l.h === 2 ? "・練習用に量などを調整" : ""}</p>${l.n ? `<p>メモ：${esc(l.n)}</p>` : ""}${hy72.report(l)}${hy50.row(l,xs)}${l.team40?`<button class="btn" type="button" data-h40record="${l.id}">交代の内訳と分担を見る</button>`:""}<button class="btn" type="button" data-hy43="${l.id}">検証ノートを開く</button><button class="btn" type="button" data-hy37="${l.id}">この記録から次の練習へ</button> <button class="link" type="button" data-hydel="${l.id}">この記録を消す</button></details>`).join("")}</div>`;
}
function hyTick() { const q = hyRun(), n = $("hyNow"); if (!q || !n) { clearInterval(HYT.int); HYT.int = 0; return; } const t = hyNow(q); if(q.ref50)hy50.tick(t); n.textContent = hyC(Math.floor(Math.max(0, t - hyCum(q)))); $("hyAll").textContent = hyC(Math.floor(t)); }
function hyTap(k) {
  const T = HYT; if (k === "go") { if (hyRun()||T.end||T.add) return; const ref=hy50.ready();if(ref===false)return; if (!keep(HYRK, { ...hy72.config(),...(ref?{ref50:ref}:{}),at: Date.now(), dv:hyDv(hyGet()), st: hySteps(), lap: [], pz: 0, m: T.m, h: T.h, g: T.g })) { T.msg = NOSAVE; hyDraw(); return; } hy50.clear();hy72.reset();T.ref50=null;hiLock(1); hyDraw(); scrollTo(0, 0); return; }
  const q = hyRun(); if (!q || hy72.stale(q) || q.pz) return; const x = hyNow(q) - hyCum(q); if (x < 1.5 || hy72.mark(q,x)) return; q.lap.push(Math.round(x * 10) / 10); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
  if (q.lap.length >= q.st.length) { if(!hy72.write(null))return; T.ref50=q.ref50||null; T.end = { id: newId(), d: today(), k: "p", dv: hyDvOk(q.dv)?q.dv:hyDv(hyGet()), m: q.m, h: q.h, g: q.g || "", t: Math.round(hyCum(q) * 10) / 10, s: q.lap.map((t, i) => [...q.st[i], t]), n: "" }; if(q.loop72)hy72.restore(T.end,q.loop72); T.mute = Date.now() + 500; hiLock(0); } else if(!hy72.write(q))return; hyDraw();
}


// 「周回ボード」の周回数だけを区間計時に渡す。単独ボードの進捗は常に独立。
const hy72=(()=>{
 'use strict';
 let plan=null,detached=false;
 const range=n=>Number.isInteger(n)&&n>=1&&n<=20;
 const stamp=()=>JSON.stringify([HYT.m,hySteps()]);
 const eligible=()=>location.hash==='#hytime'&&!HYT.add&&!HYT.end&&!hyRun()&&HYT.only<0&&!HYT.seq&&HYT.m>0;
 function current(){
  if(plan&&plan.stamp!==stamp()){plan=null;detached=true}
  return plan?.counts;
 }
 function prepare(counts){
  if(!eligible()||![2,4,8].includes(counts.length)||!counts.every(range))return false;
  HYT.r=counts.length;
  detached=false;plan={counts,stamp:stamp()};
  return true;
 }
 function setup(){
  const ns=current();
  if(detached){detached=false;return '<p class="note" role="status">区間の変更で周回計時を解除しました。周回ボードから再設定できます。</p>'}
  if(!ns)return '';
  return '<div class="h72ready"><span>周回も計時　'+ns.map(n=>n+'周').join('・')+'</span><button type="button" data-h72off>解除</button></div>';
 }
 function config(){
  const counts=current();
  return counts?{loop72:{counts,marks:counts.map(()=>[])}}:{};
 }
 const tenths=s=>Math.round(s*10);
 const fmt=n=>hyC(Math.floor(n/10))+'.'+n%10;
 // 各ランの最終周は区間そのもの。中間の通過だけを0.1秒単位で保持。
 function valid(o,steps,times){
  if(!o||!steps.length||steps.at(-1)[0]==='r'||!Array.isArray(o.counts)||!Array.isArray(o.marks)||![2,4,8].includes(o.counts.length)||o.marks.length!==o.counts.length)return false;
  let r=0;
  for(let i=0;i<steps.length;i++){
   if(steps[i][0]!=='r')continue;
   const n=o.counts[r],a=o.marks[r];
   if(steps[i][1]!==r||!range(n)||!Array.isArray(a)||a.length>=n)return false;
   if(a.some((x,j)=>!Number.isSafeInteger(x)||x>432000||x-(j?a[j-1]:0)<15))return false;
   if(i<times.length&&(a.length!==n-1||tenths(times[i])-(a.at(-1)||0)<15))return false;
   if(i>times.length&&a.length)return false;
   r++;
  }
  return r===o.counts.length;
 }
 function restore(l,o){
  if(l.k!=='p'||l.team40||l.m<=0||!valid(o,l.s,l.s.map(e=>e[2])))return;
  l.loop72={counts:o.counts.slice(),marks:o.marks.map(a=>a.slice())};
 }
 function report(l){
  if(!l.loop72)return '';
  const rows=l.s.filter(e=>e[0]==='r').map((e,i)=>{
   const ends=[...l.loop72.marks[i],tenths(e[2])];
   const laps=ends.map((v,j)=>v-(ends[j-1]||0));
   return '<div><b>ラン '+(i+1)+'　'+l.m+'m ／ '+laps.length+'周</b><span>計 '+fmt(ends.at(-1))+'</span></div>'+
    laps.map((v,j)=>'<div><span>'+(j+1)+'周目</span><b>'+fmt(v)+'</b><span>通過 '+fmt(ends[j])+'</span></div>').join('');
  }).join('');
  return '<details class="term h72times"><summary>1周ずつのタイム</summary><small>通過は各ランの開始から。移動を分けない場合はその時間も含みます。</small>'+rows+'</details>';
 }
 function state(q){
  const i=q.lap.length,e=q.st[i],o=q.loop72;
  if(e?.[0]!=='r'||!valid(o,q.st,q.lap))return null;
  const marks=o.marks[e[1]],n=o.counts[e[1]],done=marks.length;
  return {marks,n,done,left:n-done};
 }
 function button(q,normal){
  const s=state(q);
  if(!s||!q.st[q.lap.length+1])return normal;
  const next=hyLab(q.st[q.lap.length+1],q.m);
  return '<span class="h72tap">'+(s.left>1?'1周通過':'最終周を通過')+'</span><small>'+(s.left>1?'残り '+s.left+' 周　／　全 '+s.n+' 周':'次は '+esc(next))+'</small>';
 }
 function live(q){
  const s=state(q);
  if(!s)return '';
  const {n,done,marks}=s;
  const last=done?fmt(marks.at(-1)-(marks.at(-2)||0)):'—';
  return '<section class="h72live" role="status"><div><b>'+(done+1)+' / '+n+' 周目</b><span>前の周　'+last+'</span></div><div class="h72dots" aria-hidden="true">'+
   Array.from({length:n},(_,i)=>'<i class="'+(i<done?'past':i===done?'here':'')+'"></i>').join('')+'</div></section>';
 }
 function write(q){
  if(!keep(HYRK,q)){swSay('hyOut',NOSAVE);return false}
  return true;
 }
 function mark(q,t){
  const s=state(q);if(!s)return false;
  const value=tenths(t);
  if(value-(s.marks.at(-1)||0)<15)return true;
  if(s.left===1)return false;
  s.marks.push(value);
  if(write(q)){
   hyDraw();
   try{navigator.vibrate?.(35)}catch{}
  }
  return true;
 }
 function undo(q){
  const s=state(q);
  if(s?.done)s.marks.pop();
  else{
   q.lap.pop();
   if(Array.isArray(q.count34))q.count34.length=q.lap.length+1;
  }
  return write(q);
 }
 function reset(){plan=null;detached=false}
 const id=q=>[q.at,q.pz,q.lap.length,state(q)?.done??0].join('/');
 function stale(q){
  const dom=$('hyNow');
  if(!dom||(!q.loop72&&!dom.hasAttribute('data-h72id')))return false;
  if(dom.dataset.h72id===id(q))return false;
  hyDraw();swSay('hyOut','別の画面で計時が変わりました。表示を確認してください。');return true;
 }
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-h72off]')&&eligible()){reset();hyDraw()}
 });
 return {current,prepare,eligible,config,setup,restore,report,button,live,mark,undo,state,stale,id,write,reset};
})();

// ===== 画面 =====
const HYTAB = [["hyrox", "大会"], ["hyst", "種目"], ["hytrain", "練習"], ["hytime", "はかる"], ["hyplan", "計画"]]; let hyAt = "hyrox";
function openHyrox(h) {
  hyAt = h;
  const start64=h==="hyrox"||h==="hytrain"?`<div class="hy64Start">${h==="hyrox"?'<button type="button" class="learn64" data-tools="first">初めてのHYROX・競技の流れ　›</button>':""}${window.hy64.entry()}</div>`:"";
  openPage("HYROX", "", `${start64}${'<details class="aid48 hy48"><summary>'+((hyAt==="hyrox"||hyAt==="hytime")?'反復・':'')+'ペア交代・ラン分析・目標ペース</summary>'+((hyAt==="hyrox"||hyAt==="hytime")?window.hy37.entry:"")+window.hyrox35.entry+(hyAt==="hytime"?window.hy46.entry:"")+desk29.strip("hyrox")+"</details>"}<div id="hyBox"></div>`, h);
  document.querySelector("#v-page .top .in").innerHTML = `${modeSw()}<h1 class="vh">HYROX</h1><nav class="seg swseg" aria-label="HYROXの中">${HYTAB.map(([k, l]) => `<a href="#${k}"${k === h ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>`; hyDraw();
}
function hyDraw() { const b = $("hyBox"); if (!b) return; const y = scrollY, ok = mpUnlocked(); b.innerHTML = hyAt === "hyst" ? hyStHtml() : hyAt === "hytime" ? hyTimeHtml() : hyAt === "hyrox" ? hyInfoHtml() : ok ? (hyAt === "hyplan" ? hyPlanHtml() : hyTrainHtml()) : `<div class="sec">${mpOffer("hyrox")}</div><div class="sec"><a class="btn" href="#hyst">種目のやり方を見る（無料）</a></div>`; figs(); if(hyAt==="hytime"){const aid=document.querySelector("#v-page .hy48");if(aid){aid.hidden=!!(hyRun()||HYT.end||HYT.add);if(aid.hidden)aid.open=false}hy34.drawCompare(true);hy34.totals()} if (hyAt === "hytime" && hyRun()) { hyTick(); clearInterval(HYT.int); HYT.int = setInterval(hyTick, 200); } scrollTo(0, y); }
// ホームの1行
function hyNowState() {
  const m = hyGet(), run = hyRun(), go = (h, t) => [`<a class="btn main" href="#${h}">${t}</a>`]; if (run) return { t: "HYROXをはかっています", s: `${run.lap.length + 1}つ目の区間です。`, b: go("hytime", "もどる") };
  if (hyDone(hyLogs(), today()).length) return { t: "今日はおつかれさま！", s: `HYROXの練習を記録しました。${m.rd ? `${hyWait(m.rd)}。` : ""}`, b: ['<a class="btn" href="#hytime">記録を見る</a>'] }; if (!mpUnlocked()) return { t: m.rd ? hyWait(m.rd) : "HYROX", s: "大会の説明と、8種目のやり方・重さ。", b: go("hyrox", "見る") };
  const M = hyMake(m); return { t: `今日は「${HYGN[M.g]}」`, s: `${m.rd ? `${hyWait(m.rd)}。` : ""}約${M.min}分。${M.why}`, b: go("hytrain", "見る") };
}

// ===== ボタン =====
document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest("[data-hytap]"); if (b && b.dataset.hytap==="lap"&&!b.disabled && e.button === 0) hyTap(b.dataset.hytap); });
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset, T = HYT;
  if (D.hytap) { if (D.hytap==="go"||e.detail === 0) hyTap(D.hytap); return; }
  if (D.hydel) { if (!D.sure) { D.sure = "1"; b.textContent = "本当に消す"; } else if (hySave(hyLogs().filter(l => l.id !== D.hydel))) hyDraw(); else b.textContent = "消せませんでした"; return; }
  if (!D.hy || Date.now() < (T.mute || 0)) return; const [k, v] = D.hy.split(":"), m = hyGet();
  if (k === "st") { hySt = +v; hyDraw(); if (scrollY > 300) $("hyOne").scrollIntoView({ block: "start" }); return; }
  if (k === "f" || k === "x") { m[k] = v; if (m.f === "s" && m.x === "x") m.x = "w"; hyKeep(m); }
  else if (k === "p") { m.p = +v; hyKeep(m); }
  else if (/^sh[0-7]$/.test(k)) { m.sh[+k[2]] = +v; hyKeep(m); }
  else if (["g", "t", "w", "l"].includes(k)) { m[k] = v; hyAlt = 0; hyKeep(m); }
  else if (k === "alt") hyAlt++;
  else if (k === "copy") { const P = hyPlan(m); copyText(`HYROX ${hyC(P.G)}の計画（${hyDvName(hyDv(m))}）\nラン1km ${hyC(P.run)}・移動の合計 ${hyC(P.rox)}\n\n${P.rows.map(([, t, a], i) => `${i + 1}. ${HYS[i].n} ${hyC(t)}　終わり ${hyC(a)}`).join("\n")}`, b); return; }
  else if (k === "copym") { copyText(hyText(hyMake(m)), b); return; }
  else if (k === "cfg") { const c = v === "menu" ? hyMake(m).cfg : null; if (hyRun()) { location.hash = "hytime"; return; } Object.assign(T, { only: -1, end: null }, c ? { m: c.m, seq: c.seq, h: c.h, g: c.g, x: 0 } : { m: 1000, r: 8, seq: null, h: 1, g: "", x: 0 }); location.hash = "hytime"; return; }
  else if (k === "only") { T.only = +v; T.seq = null; T.g = ""; T.end = null; if (+v >= 0) { T.h = 1; location.hash = "hytime"; } }
  else if (k === "done") { const M = hyMake(m); b.disabled = true; if (!hySave([...hyLogs(), { id: newId(), d: today(), k: "p", dv: hyDv(m), m: 0, h: 1, g: M.g, t: M.min * 60, s: [], n: "" }])) { b.disabled = false; swSay("hyOut", NOSAVE); return; } markDay(); hyAlt = 0; hyMsg = `「${HYGN[M.g]}」${M.min}分を残しました。`; hyDraw(); scrollTo(0, 0); return; }
  else if (k === "r" || k === "m" || k === "h") { T[k] = +v; T.seq = k === "r" ? null : T.seq; }
  else if (k === "tx") T.x = +v;
  else if (k === "noseq") { T.seq = null; T.g = ""; }
  else if (k === "add"){T.add=1;hyDraw();scrollTo(0,0);return}
  else if(k==="canceladd"){
    const form=$("hyForm");
    if(form&&[...form.querySelectorAll("input,textarea")].some(x=>x.value!==x.defaultValue)&&!confirm("入力途中の大会結果を破棄して戻りますか？"))return;
    T.add=0;hyDraw();scrollTo(0,0);return;
  }
  else if (k === "pause") { const q = hyRun(); if(q&&hy72.stale(q))return; if(q) { if (q.pz) { q.at += Date.now() - q.pz; q.pz = 0; } else q.pz = Date.now(); if(!hy72.write(q))return;hiLock(q.pz?0:1); } }
  else if (k === "undo") { const q = hyRun(); if(q&&(hy72.stale(q)||!hy72.undo(q)))return; }
  else if (k === "quit") { const q=hyRun();if(!q||hy72.stale(q))return;if (!D.sure) { D.sure = "1"; b.textContent = "本当にやめる"; return; } if(!hy72.write(null))return; hiLock(0); }
  else if (k === "save") { if (!T.end) return; if (!hySave([...hyLogs(), T.end])) { swSay("hyOut", NOSAVE); return; } markDay(); hy50.saved(T.end);T.end = null; T.msg = "記録に残しました。"; hyDraw(); scrollTo(0, 0); return; }
  else if (k === "drop") { if (!D.sure) { D.sure = "1"; b.textContent = "本当に残さない"; return; } T.end = null;T.ref50=null; }
  hyDraw();
});
document.addEventListener("change", e => {
  const t = e.target, m = hyGet(); if (t.id === "hyRd") { const d = Math.floor(Date.parse(t.value + "T00:00:00Z") / 864e5); m.rd = within(d, today(), today() + 730) ? d : 0; } else if (t.dataset && t.dataset.hysel) m[t.dataset.hysel] = +t.value; else return; hyKeep(m); hyDraw();
});
document.addEventListener("submit", e => {
  if (e.target.id !== "hyForm") return; e.preventDefault(); const f = e.target.elements, d = Math.floor(Date.parse(f.d.value + "T00:00:00Z") / 864e5), t = hyRead(f.t.value), s = [], say = x => swSay("hyFOut", x);
  if (!within(d, 18000, today())) return say("日にちを確かめてください。"); if (!within(t, 1800, 21600)) return say("ゴールのタイムを「1:25:30」の形で入れてください。");
  for (let i = 0; i < 8; i++) for (const k of ["r", "s"]) { const x = hyRead(f[k + i].value); if (!(x >= 0) || x && !within(x, 30, 3600)) return say(`${k === "r" ? `ラン${i + 1}` : HYS[i].n}のタイムを確かめてください（例：5:30）。`); if (x) s.push([k, i, x]); }
  const x = hyRead(f.x0.value); if (!(x >= 0)) return say("移動の合計を確かめてください（例：6:00）。"); if (x) s.push(["x", 0, x]); const sum = s.reduce((a, z) => a + z[2], 0); if (sum > t + 60) return say(`区間を足すと${hyC(sum)}で、ゴールより長くなります。確かめてください。`);
  if(hyLogs().some(l=>l.k==="r"&&l.d===d&&l.t===t&&l.dv===hyDv(hyGet()))&&!confirm("同じ日・部門・タイムの大会記録があります。もう1件追加しますか？"))return;
  if (!hySave([...hyLogs(), { id: newId(), d, k: "r", dv: hyDv(hyGet()), m: 1000, h: 1, g: "", t, s, n: f.n.value.trim().slice(0, 200) }])) return say(NOSAVE); if (d === today()) markDay(); HYT.add = 0; HYT.msg = "大会の結果を残しました。"; hyDraw(); scrollTo(0, 0);
});
window.addEventListener("hashchange", () => { if (location.hash !== "#hytime") { clearInterval(HYT.int); HYT.int = 0; } if (!/^#(hytrain|hytime|home)?$/.test(location.hash)) hyAlt = 0; });
document.addEventListener("visibilitychange", () => { const q = !document.hidden && hyRun(); if (q && !q.pz && hyAt === "hytime") { hiLock(1); hyTick(); } });

// 競技順の予習・練習の補助カウント・手元のリザルト比較。
const hy34=(()=>{
 const button=(op,t,v="")=>'<button class="chip" type="button" data-hx34="'+op+'" data-hxv="'+v+'">'+t+'</button>';
 const fixed=t=>hyC(Math.floor((Math.round(t*10))/10))+"."+Math.round(t*10)%10;
 const gap=t=>(Math.abs(t)<.05?"":t>0?"+":"−")+Math.abs(t).toFixed(1)+"秒";
 const iso=d=>new Date(d*864e5).toISOString().slice(0,10);
 const sum=xs=>Math.round(xs.reduce((a,b)=>a+b,0)*10)/10;
 const perms=[0,1,2,3,4,5,6,7];
 let seen=new Set(),quiz=null,idx=0;
 const card=()=>{
   const s=HYS[idx],v=hyDv(hyGet());
   return '<div class="hx34ticket"><small>'+hyDvName(v)+' ／ 8種目</small><h3>'+(idx+1)+'本目のラン 1km → '+s.n+'</h3><p>'+s.en+'　'+hyQ(idx)+' '+hyKg(idx,v)+'</p><p>'+(idx===7?"種目が終わればゴール":"次はラン1km → "+HYS[idx+1].n)+'</p></div>'+
   '<p>確認済み '+seen.size+' / 8種目</p><div class="btns">'+HYS.map((s,i)=>'<button type="button" class="chip" data-hx34="station" data-hxv="'+i+'" aria-pressed="'+(i===idx)+'" aria-label="'+s.n+'">'+(seen.has(i)?"✓ ":"")+(i+1)+'</button>').join("")+'</div>'+
   '<div class="btns">'+button("seen",seen.has(idx)?"確認を外す":"確認して次へ")+button("how","この種目の動きを見る",idx)+'</div>';
 };
 function quizHtml(){
   if(!quiz)return button("quiz","種目の順番を8問で練習");
   const {items,pos,answers}=quiz;
   if(pos>=items.length){
     const miss=items.filter((v,i)=>answers[i]!==v);
     return '<p><b>'+items.length+'問中 '+(items.length-miss.length)+'問正解</b></p>'+
       (miss.length?'<p>復習 '+miss.map(i=>(i+1)+". "+HYS[i].n).join("、")+'</p>'+button("retry","間違えた問題だけもう一度"):"")+button("quiz","最初から練習");
   }
   const i=items[pos],answered=answers.length>pos;
   const opts=[i,(i+1)%8,(i+4)%8].sort((a,b)=>HYS[a].n.localeCompare(HYS[b].n,"ja"));
   return '<p><b>'+(pos+1)+' / '+items.length+'問　'+(i+1)+'本目のランの後は？</b></p>'+
   (answered?'<p>'+(answers[pos]===i?"正解":"正解は "+HYS[i].n)+"　"+hyQ(i)+'</p>'+button("next",pos+1===items.length?"結果を見る":"次の問題"):
     '<div class="btns">'+opts.map(k=>button("answer",HYS[k].n,k)).join("")+'</div>');
 }
 function learn(){
   return '<div class="sec"><details class="hx34"><summary>初参加の予習　順番カードと確認クイズ</summary><p>頭の中で会場を一周。出場部門を変えると表示する重さが切り替わります。</p><div id="hx34card">'+card()+'</div><details><summary>何番目に何をする？</summary><div id="hx34quiz" aria-live="polite">'+quizHtml()+'</div></details><small>練習用。大会中にスマホで操作する想定はありません。実際の周回数・動作・用具は大会の案内を優先してください。</small><a class="link" href="https://hyrox.com/the-fitness-race/" target="_blank" rel="noopener noreferrer">HYROX公式の種目順</a></details></div>';
 }
 function countSpec(q){
   const [kind,i]=q.st[q.lap.length];
   if(kind==="x"||kind==="s"&&q.h!==1)return null;
   if(kind==="r")return {total:q.m,unit:"m",steps:[100,200,250,400].filter(x=>x<=q.m),label:"ランの通過"};
   const s=HYS[i];
   return {total:s.q,unit:s.u,steps:[[100,250,500],[12.5],[12.5],[5,10,20],[100,250,500],[25,50,100],[10,25,50],[1,5,10,20]][i],label:s.n};
 }
 const counts=q=>{
   const a=q.count34?.[q.lap.length],s=countSpec(q);
   return s&&Array.isArray(a)&&a.length<=100&&a.every(v=>s.steps.includes(v))&&sum(a)<=s.total?a:[];
 };
 function countHtml(q) {
   const spec=countSpec(q);if(!spec)return "";
   const vals=counts(q),n=sum(vals),remaining=spec.total-n;
   const recent=vals.slice(-6).join(" ＋ ");
   return '<details class="hx34" id="hx34count"><summary>補助カウンター　'+n+' / '+spec.total+spec.unit+'</summary><p><b>'+(remaining?"残り "+remaining+spec.unit:"予定の量に到達")+'</b>　'+spec.label+'</p><progress value="'+n+'" max="'+spec.total+'"></progress>'+
     '<div class="btns">'+spec.steps.map(v=>'<button type="button" class="btn" data-hx34="inc" data-hxv="'+v+'" '+(v>remaining||q.pz?'disabled':'')+'>＋'+v+spec.unit+'</button>').join("")+
     (vals.length?button("dec","最後の入力を戻す"):"")+'</div>'+
     (vals.length?'<p>直近 '+recent+spec.unit+' ／ 入力'+vals.length+'回</p>':"")+'<small>練習で同伴者が数えるための補助です。量を数えても区間の時計は自動で進みません。</small></details>';
 }
 function updateCount(op,v) {
   const q=hyRun();if(!q)return;
   const idx=q.lap.length,a=counts(q),spec=countSpec(q);
   if(!spec)return;
   if(op==="inc"){
     if(q.pz||!spec.steps.includes(v)||sum(a)+v>spec.total)return;
     a.push(v);
   }else a.pop();
   if(!Array.isArray(q.count34))q.count34=[];
   q.count34[idx]=a;
   if(!keep(HYRK,q)){swSay("hyOut",NOSAVE);return}
   $("hx34count").outerHTML=countHtml(q);$("hx34count").open=true;
 }
 const fields=perms.flatMap(i=>["r"+i,"s"+i]);
 const raceTools='<details class="hx34"><summary>結果をまとめて貼り付け</summary><label>区間の並び<select id="hx34order"><option value="mixed">ランと種目を交互</option><option value="two">ラン8本 → 種目8つ</option></select></label><label>タイム16個（最後に移動合計も追加可）<textarea id="hx34times" rows="3" maxlength="600" placeholder="5:30 4:20 …"></textarea></label><small>空白・改行・カンマで区切り、各タイムを分:秒で記入してください。下の入力欄で確認してから保存します。</small><div class="btns">'+button("fill","区間欄に反映")+button("undoFill","直前の反映を戻す")+'</div><p id="hx34warn" role="status"></p></details><p id="hx34sum" class="note" aria-live="polite"></p>';
 function totals(){
   const f=$("hyForm")?.elements;if(!f)return;
   const values=fields.map(id=>hyRead(f[id].value)),move=hyRead(f.x0.value),all=hyRead(f.t.value);
   const runs=sum(values.filter((_,i)=>i%2===0)),st=sum(values.filter((_,i)=>i%2)),n=values.filter(v=>v>0).length,total=runs+st+move;
   $("hx34sum").textContent=values.some(v=>!(v>=0))||!(move>=0)?"区間の書式を確認してください。":
    n+" / 16区間　ラン計 "+hyC(runs)+" ／ 種目計 "+hyC(st)+" ／ 移動込み "+hyC(total)+(all>0?"　"+(all===total?"ゴールと一致":all>total?"差（未入力や加算など）"+hyC(all-total):"ゴールより "+hyC(total-all)+" 長い"):"");
 }
 function paste(undo) {
   const form=$("hyForm"),f=form.elements,all=[...fields,"x0"];
   const warn=s=>swSay("hx34warn",s),before=all.map(k=>f[k].value);
   if(undo){
     if(!form.hxPrior||JSON.stringify(before)!==JSON.stringify(form.hxLast))return warn("反映後の手直しを守るため、今は戻せません。");
     all.forEach((k,i)=>f[k].value=form.hxPrior[i]);delete form.hxPrior;
     totals();warn("直前の内容に戻しました。");return;
   }
   const values=$("hx34times").value.normalize("NFKC").trim().split(/[\s,、;／/]+/).map(hyRead);
   if(values.length!==16&&values.length!==17)return warn("16個または17個の区間タイムを入れてください。");
   const bad=values.findIndex((v,i)=>!Number.isFinite(v)||!within(v,i===16?0:30,3600));
   if(bad!==-1)return warn((bad+1)+"番目の時間を確認してください。入力欄は変更していません。");
   const order=$("hx34order").value==="mixed"?fields:perms.map(i=>"r"+i).concat(perms.map(i=>"s"+i));
   form.hxPrior=before;
   values.forEach((v,i)=>f[order[i]||"x0"].value=hyC(v));
   form.hxLast=all.map(k=>f[k].value);
   f.r0.closest("details").open=true;
   totals();warn("区間を反映しました。"+(values.length===16&&f.x0.value?"以前の移動合計を保持しました。":"")+"各欄とゴールとの差を確認してください。");
 }
 const byKind=(l,k)=>l.s.filter(e=>e[0]===k).sort((a,b)=>a[1]-b[1]).map(e=>e[2]);
 const valid=l=>hyFull(l)&&["r","s"].every(k=>{
   const rows=l.s.filter(e=>e[0]===k);
   return rows.length===8&&perms.every(i=>rows.some(x=>x[1]===i));
 });
 const label=l=>iso(l.d)+" "+(l.k==="r"?"大会":"練習")+" "+fixed(l.t);
 const select=(id,title,rows)=>'<label>'+title+'<select id="hx34'+id+'">'+rows.map(l=>'<option value="'+l.id+'">'+label(l)+'</option>').join("")+'</select></label>';
 function analysis(xs,v) {
   const rows=xs.filter(l=>l.dv===v&&valid(l)).reverse();
   return '<details class="hx34"><summary>8本の区間分析・過去2件の比較</summary><p>'+hyDvName(v)+' ／ ラン8本と種目8つの記録が対象です。大会と練習は分けて比べます。</p>'+
    (rows.length?select("A","分析する記録 A",rows)+'<div id="hx34second"></div><div id="hx34details"></div>':'<p>この部門で16区間がそろった記録はありません。計時するか大会結果を入力してください。</p>')+'</details>';
 }
 function drawCompare(reset) {
   const sel=$("hx34A");if(!sel)return;
   const logs=hyLogs().filter(valid),a=logs.find(l=>l.id===sel.value);
   if(!a)return;
   const matches=logs.filter(l=>l.id!==a.id&&l.dv===a.dv&&l.k===a.k&&!!byKind(l,"x").length===!!byKind(a,"x").length).reverse();
   if(reset)$("hx34second").innerHTML=matches.length?select("B","比較する記録 B",matches):"<p>同じ区分・移動の計り方で比較できる記録はありません。</p>";
   const b=matches.find(l=>l.id===$("hx34B")?.value);
   const r=byKind(a,"r"),s=byKind(a,"s"),x=byKind(a,"x"),br=b?byKind(b,"r"):[],bs=b?byKind(b,"s"):[];
   const avg=sum(r)/8,mid=(r.slice().sort((a,b)=>a-b)[3]+r.slice().sort((a,b)=>a-b)[4])/2;
   const sd=Math.sqrt(r.reduce((a,v)=>a+(v-avg)**2,0)/8);
   const stats=[["ラン中央値",fixed(mid)],["ランの標準偏差",sd.toFixed(1)+"秒"],["後半4本 − 前半4本",gap(sum(r.slice(4))-sum(r.slice(0,4)))],["最終ラン − 最初",gap(r[7]-r[0])],["ラン合計",fixed(sum(r))],["種目合計",fixed(sum(s))],["移動",x.length?fixed(sum(x)):"分離記録なし"],["総時間 − 入力計",gap(a.t-sum([...r,...s,...x]))]];
   let notes="";
   if(b){
     stats.push(["ゴール A − B",gap(a.t-b.t)],["ラン A − B",gap(sum(r)-sum(br))],["種目 A − B",gap(sum(s)-sum(bs))]);
     if(x.length)stats.push(["移動 A − B",gap(sum(x)-sum(byKind(b,"x")))]);
     const changes=r.map((t,i)=>t+s[i]-br[i]-bs[i]);
     const largest=changes.reduce((k,v,i)=>Math.abs(v)>Math.abs(changes[k])?i:k,0);
     notes='<p id="hx34max">'+(Math.abs(changes[largest])<.05?"8組とも同じ合計です。":"ラン＋種目の差が最大　"+(largest+1)+"本目と"+HYS[largest].n+"（"+gap(changes[largest])+"）")+'</p>';
   }
   const detail=perms.map(i=>'<li><b>'+(i+1)+'. '+HYS[i].n+'</b><p>ラン '+fixed(r[i])+(b?'（'+gap(r[i]-br[i])+'）':'')+'<br>種目 '+fixed(s[i])+(b?'（'+gap(s[i]-bs[i])+'）':'')+'</p><small>ラン＋種目 '+fixed(r[i]+s[i])+(b?'　累積差 '+gap(sum(r.slice(0,i+1))+sum(s.slice(0,i+1))-sum(br.slice(0,i+1))-sum(bs.slice(0,i+1))):"")+'</small></li>').join("");
   $("hx34details").innerHTML='<div class="hx34stats">'+stats.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join("")+'</div>'+notes+'<small>差は＋が長く、−が短い時間です。累積差はランと種目だけで計算。移動を分離していない記録では区間に含まれることがあります。タイム差だけで原因は特定できません。</small><details><summary>8組のラン・種目・累積差</summary><ol>'+detail+'</ol></details>';
 }
 document.addEventListener("change",e=>{if(/^hx34[AB]$/.test(e.target.id))drawCompare(e.target.id==="hx34A")});
 document.addEventListener("input",e=>{if(e.target.closest("#hyForm"))totals()});
 document.addEventListener("click",e=>{
   const b=e.target.closest("[data-hx34]");if(!b)return;
   const op=b.dataset.hx34,n=+b.dataset.hxv;
   if(op==="fill"||op==="undoFill"){paste(op==="undoFill");return}
   if(op==="inc"||op==="dec"){updateCount(op,n);return}
   if(op==="how"){hySt=n;location.hash="hyst";return}
   if(op==="station")idx=n;
   if(op==="seen"){
     if(seen.has(idx))seen.delete(idx);else{seen.add(idx);const next=perms.find(i=>!seen.has(i)&&i>idx)??perms.find(i=>!seen.has(i));if(next!==undefined)idx=next}
   }
   if(op==="station"||op==="seen"){$("hx34card").innerHTML=card();return}
   if(op==="quiz")quiz={items:perms.slice(),answers:[],pos:0};
   if(op==="answer"&&quiz.answers.length===quiz.pos)quiz.answers.push(n);
   if(op==="next"&&quiz.answers.length>quiz.pos)quiz.pos++;
   if(op==="retry")quiz={items:quiz.items.filter((v,i)=>quiz.answers[i]!==v),answers:[],pos:0};
   $("hx34quiz").innerHTML=quizHtml();
 });
 return {learn,countHtml,raceTools,analysis,drawCompare,totals};
})();

// 入場・動作・交代・退場を分けて測るジム練習。公式の順位・ベスト・本番計時には使わない。
window.hyrox35=(()=>{
 const style=document.createElement("style");
 style.textContent=[
 '.h35entry{display:flex;align-items:center;justify-content:space-between;gap:12px;box-sizing:border-box;width:100%;margin:10px 0 0;padding:14px 15px;color:#fff;background:#242735;text-align:left;border-radius:15px;border:0;font:750 16px system-ui;cursor:pointer}.h35entry small{display:block;margin-top:3px;font-size:12px;color:#ffe0a6}.h35entry i{font:800 23px system-ui;color:#ffcc63}',
 '#hyrox35{font:15px/1.55 system-ui;font-variant-numeric:tabular-nums;color:#232731;width:min(100%,580px);height:auto;max-height:97dvh;overscroll-behavior:contain;overflow:auto;box-sizing:border-box;padding:0;border:0;border-radius:18px;background:#f6f5f2}#hyrox35 *{box-sizing:border-box}#hyrox35>div{padding:0 15px calc(18px + env(safe-area-inset-bottom,0px))}#hyrox35 header{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 15px;position:sticky;z-index:2;top:0;background:inherit;font-size:17px}',
 '#hyrox35 button{font:700 14px/1.4 system-ui;min-height:44px;cursor:pointer;border-radius:11px;padding:8px 11px;background:#e7e6e4;color:#262932;border:0}#hyrox35 button:disabled{opacity:.45;cursor:default}#hyrox35 button[aria-pressed=true]{color:#fff;background:#282b37}#hyrox35 button.h35main{width:100%;font-size:18px;font-weight:850;background:#ffc956;color:#18191f;min-height:54px;margin:10px 0}#hyrox35 small{display:block;color:#555966;font-size:13px;line-height:1.55}#hyrox35 p{margin:8px 0}#hyrox35 summary{padding:9px 0;cursor:pointer;font-weight:700}#hyrox35 input,#hyrox35 select{max-width:100%;min-width:0;width:100%;color:#24242d;background:white;border:1px solid #c1c4ce;font:16px system-ui;min-height:43px;padding:8px 7px;border-radius:9px;margin:3px 0}#hyrox35 label{display:block;font-size:14px;font-weight:650;min-width:0}',
 '#hyrox35 .h35flex{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#hyrox35 .h35flex button{flex:auto}#hyrox35 .h35grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#hyrox35 .h35card{background:white;padding:13px;border-radius:15px;margin:9px 0;overflow-wrap:anywhere}#hyrox35 .h35card b{font-size:16px}#hyrox35 .h35card summary{font-size:16px;padding:3px 0}#hyrox35 .h35card p{font-size:14px}#hyrox35 .h35tag{display:inline-flex;align-items:center;justify-content:center;background:#262934;color:#fff1c7;font-size:12px;font-weight:800;padding:3px 8px;border-radius:6px;margin-right:7px}',
 '#hyrox35 .h35board{border-radius:17px;padding:15px 16px;background:linear-gradient(118deg,#252734 65%,#40382b);color:white}#hyrox35 .h35board small,#hyrox35[data-live] small{color:#d7d9e3}#hyrox35 .h35board strong{font-size:25px;color:#ffce6e;display:block}#hyrox35 .h35track{display:flex;gap:3px;height:8px;margin:10px 0;border-radius:3px;overflow:hidden}#hyrox35 .h35track i{flex:1;display:block;background:#707385}#hyrox35 .h35track i.done{background:#fff}#hyrox35 .h35track i.now{background:#ffc74f}#hyrox35 [role=status]{font-weight:700;color:#96310e;overflow-wrap:anywhere}#hyrox35 [hidden]{display:none!important}',
 '#hyrox35[data-live]{background:#1e202b;color:white;height:100dvh;max-height:100dvh}#hyrox35[data-live] .h35main{font-size:21px;min-height:76px}#hyrox35 .h35stage{font-size:clamp(26px,8vw,39px);font-weight:800;letter-spacing:-.03em;margin:8px 0}#hyrox35 #h35clock{display:block;font-size:clamp(45px,16vw,90px);line-height:1.25;letter-spacing:-.045em;color:#ffce69}#hyrox35 #h35phase{font-weight:800;font-size:21px}#hyrox35 #h35pilot{padding:16px;background:#2e3142;border-radius:17px;margin:12px 0;overflow-wrap:anywhere}#hyrox35 #h35pilot.change{background:#124d4d}#hyrox35 #h35ahead{font-size:17px;font-weight:700}#hyrox35[data-live] [role=status]{color:#ffd598}#hyrox35 .h35pair{display:flex;height:12px;border-radius:6px;overflow:hidden;margin:9px 0}#hyrox35 .h35pair i:first-child{background:#106e6c}#hyrox35 .h35pair i:last-child{background:#df9131}'
 ].join("");
 document.head.appendChild(style);
 const entry='<button type="button" class="h35entry" data-hyrox35><span>交代練習・トランジション<small>無料・1〜4人 ／ 分担を決めて交代ごとに計測</small></span><i aria-hidden="true">⇄</i></button>';
 const fixed=s=>{const n=Math.round(s*10);return Math.floor(n/600)+":"+String(Math.floor(n%600/10)).padStart(2,"0")+"."+(n%10)};
 const diff=s=>(s>.049?"+":s<-.049?"−":"")+Math.abs(s).toFixed(1)+"秒";
 const sum=xs=>Math.round(xs.reduce((s,v)=>s+v,0)*10)/10;
 const btn=(op,t,id="",extra="")=>'<button type="button" data-h35="'+op+'" data-h35idx="'+id+'" '+extra+'>'+t+'</button>';
 const pick=(name,opts,v)=>'<select '+name+'>'+opts.map(([k,t])=>'<option value="'+k+'"'+(k===v?" selected":"")+'>'+t+'</option>').join("")+'</select>';
 const step=[50,12.5,12.5,5,50,10,5,1],example=[250,25,25,10,250,50,20,10];
 const row=(i,n=2)=>({i,q:example[i],turns:n,first:"A"});
 const units=x=>x.q+HYS[x.i].u;
 // 交代は実施した順に保持する。合計と内訳が一致しない場合は従来の集計だけを使う。
 const roster=n=>[..."ABCD"].slice(0,n);
 const title=n=>["","ソロ","ペア","3人","4人"][n];
 const colour={A:"#17626b",B:"#9c4323",C:"#5243a2",D:"#91365d"};
 const badge=w=>'<span class="h40badge" style="background:'+colour[w]+'">'+w+'</span>';
 const day40=d=>new Date(d*864e5).toISOString().slice(0,10);
 const auto=(x,n,k)=>[roster(n)[(roster(n).indexOf(x.first)+k)%n],(Math.floor(x.q/step[x.i]/x.turns)+(k<x.q/step[x.i]%x.turns?1:0))*step[x.i]];
 const parts=(x,n)=>x.parts||Array.from({length:x.turns},(_,k)=>auto(x,n,k));
 const favKey="muscle-paper-hy-rotation40";
 function config(p){
   if(!p||![2,3,4].includes(p.size)||!Number.isInteger(p.aim)||p.aim<1||p.aim>600||!Array.isArray(p.rows)||!p.rows.length||p.rows.length>8)return;
   const rows=[];
   for(const x of p.rows){
     if(!x||!Number.isInteger(x.i)||!HYS[x.i]||!Array.isArray(x.parts)||!x.parts.length||x.parts.length>8)return;
     const list=[];let q=0;
     for(const y of x.parts){
       if(!Array.isArray(y)||!roster(p.size).includes(y[0])||y[0]===list.at(-1)?.[0]||!Number.isFinite(y[1])||y[1]<=0||!Number.isInteger(y[1]/step[x.i]))return;
       list.push([y[0],y[1]]);q+=y[1];
     }
     if(q>HYS[x.i].q)return;
     rows.push({i:x.i,parts:list});
   }
   return {size:p.size,aim:p.aim,rows};
 }
 function parse(l){
   const p=l.team40,c=config(p);
   if(!c||l.k!=="p"||l.h!==2||l.m!==0||!Array.isArray(p.hit)||p.hit.length!==c.rows.reduce((n,x)=>n+x.parts.length*2+1,0)||p.hit.some(v=>!Number.isFinite(v)||v<.5||v>36000||Math.round(v*10)/10!==v)||sum(p.hit)!==l.t)return;
   if(c.rows.length*3!==l.s.length)return;
   let t=0;
   for(const [j,x] of c.rows.entries()){
     const move=[],work=[];
     for(const z of x.parts){move.push(p.hit[t++]);work.push(p.hit[t++])}
     if(JSON.stringify(l.s.slice(j*3,j*3+3))!==JSON.stringify([["x",j*2,sum(move)],["s",x.i,sum(work)],["x",j*2+1,p.hit[t++]]]))return;
   }
   return {...c,hit:p.hit.slice(),at:Number.isSafeInteger(p.at)?p.at:0};
 }
 const ordered=()=>hyLogs().filter(l=>l.team40&&l.d<=today()).sort((a,b)=>b.d-a.d||b.team40.at-a.team40.at);
 const sizeCss=`
 #hyrox35 .h40bar{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:11px 0}
 #hyrox35 .h40bar button{min-width:0;padding:6px 2px}
 #hyrox35 .h40badge{display:inline-flex;color:white;font:bold 15px system-ui;width:27px;height:27px;vertical-align:middle;align-items:center;justify-content:center;border-radius:9px;margin-right:5px}
 #hyrox35 .h40tokens{display:flex;gap:5px;flex-wrap:wrap;margin:7px 0}
 #hyrox35 .h40tokens>span{display:inline-flex;align-items:center;background:#f1f2f6;color:#222535;font-weight:700;font-size:14px;padding-right:7px;border-radius:9px;gap:0}
 #hyrox35 .h40line{display:grid;grid-template-columns:minmax(15px,.4fr) minmax(60px,1.8fr) minmax(66px,2fr) 20px;gap:6px;align-items:center}
 #hyrox35 .h40box{background:#edf1f6;color:#242637;border-radius:14px;padding:10px 12px;margin:8px 0}
 #hyrox35 .h40box small{color:#535667}
 #hyrox35 .h40box button{background:#fff}
 #hyrox35 .h40note{color:#8b320f;font-weight:700;font-size:14px;margin-top:6px}
 #hyrox35 .h40stat{display:grid;grid-template-columns:auto 1fr auto;gap:4px;align-items:center;margin:10px 0;font-size:14px}
 #hyrox35 .h40stat small{grid-column:2/-1}
 #hyrox35 .h40split{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:3px}
 #hyrox35 .h40hr{border-top:1px solid #dadce5;padding:10px 0 4px}
 #hyrox35 #h35call{font-size:16px;font-weight:bold;margin:3px 0;color:#ffe3a7}
 #hyrox35 #h35lead{margin:3px 0 10px}
 #hyrox35 #h35phase .h40badge{font-size:22px;height:36px;width:36px;border:1px solid #ffffff90}
 #hyrox35 #h35waiting{margin-top:2px}
 #hyrox35 .h40box .h40go{background:#163f3c;color:#fff;width:100%}
 #hyrox35 .h40tag{display:inline-block;color:#4d4e5a;border-radius:11px;background:#ecedf2;padding:2px 7px;font-size:12px}
 #hyrox35 #h35actual{font-weight:bold;font-size:19px}
 #hyrox35 .h40line button{padding:2px}
 #hyrox35 .h40nudge{display:flex;gap:7px;align-items:center}
 #hyrox35 .h40nudge input{text-align:center}
 #hyrox35 .h40nudge button{min-width:57px}
 #hyrox35[data-live] button.h40edit{width:100%;color:#fff;background:#393f54;margin:0 0 6px}
 #hyrox35 #h35phase{font-size:clamp(19px,6vw,25px)}
 #hyrox35 #h35pilot{padding:12px 14px;margin:10px 0}

 #hyrox35 #h35warn:empty{margin:0}
 #hyrox35 .h40small{font-size:13px}
 @media(max-height:670px){#hyrox35[data-live] header{padding:4px 15px}#hyrox35[data-live] .h35stage{font-size:24px}#hyrox35[data-live] .h35main{min-height:56px;margin:4px 0}#hyrox35[data-live] #h35pilot{padding:10px}#hyrox35[data-live] #h35clock{font-size:44px}}
 `;
 style.textContent+=sizeCss;
 let opened;
 function open(initial,historyId){
   if(opened?.open)return;
   const d=document.createElement("dialog");d.id="hyrox35";d.setAttribute("aria-label","HYROXの切り替え練習");opened=d;document.body.appendChild(d);
   const get=id=>d.querySelector("#h35"+id),el=sel=>d.querySelector(sel);
   const draw=html=>{d.innerHTML='<header><b>トランジション練習</b>'+btn("exit","閉じる")+'</header><div>'+html+'</div>';d.scrollTop=0};
   let pair=true,rows=[row(1),row(7)],aim=10,seq=[],stage="edit",session=null,timer,done=false,cardText="";
   let size=2,correcting=false,hist=[],fav=null;
   const limits=x=>Math.floor(x.q/step[x.i]);
   const teamConfig=()=>({size,aim,rows:rows.map(x=>({i:x.i,parts:parts(x,size)}))});
   const rosterOptions=()=>roster(size).map(w=>[w,w]);
   const abc=()=>roster(size);
   const cap=x=>Math.max(1,Math.min(8,Number.isFinite(x.q)?limits(x):1));
   function makeRow(i,j){
     const x=row(i);x.turns=Math.min(size,cap(x));x.first=abc()[j%size];return x;
   }
   function rotate(rounds=1,shift=0){
     let k=shift;
     rows.forEach(x=>{delete x.parts;x.turns=rounds?Math.min(size*rounds,cap(x)):1;x.first=abc()[k%size];k+=x.turns});
   }
   function choose(n){
     size=n;pair=size>1;rotate();
   }
   if([1,3,4].includes(initial))choose(initial);
   function loadPlan(p){
     size=p.size;aim=p.aim;pair=true;
     rows=p.rows.map(v=>{
       const x={i:v.i,q:sum(v.parts.map(t=>t[1])),first:v.parts[0][0],turns:v.parts.length};
       if(JSON.stringify(v.parts)!==JSON.stringify(parts(x,size)))x.parts=v.parts.map(t=>t.slice());
       return x;
     });
   }
   const manual=x=>!!x.parts;
   const anyManual=()=>rows.some(manual);
   function splitEditor(x,j){
     if(!pair)return "";
     const tail=HYS[x.i].u;
     if(x.parts)return `<div class="h40box"><div class="h40split"><b>個別の分担</b>${btn("equal","自動に戻す",j)}</div><small>順番と担当量を変更できます。${step[x.i]}${tail}単位</small>
      ${x.parts.map(([who,q],k)=>`<div class="h40line"><span>${k+1}</span>${pick('data-h40person="'+j+'" data-pos="'+k+'" aria-label="'+(k+1)+'番 担当者"',rosterOptions(),who)}<input type="number" min="${step[x.i]}" max="${HYS[x.i].q}" step="${step[x.i]}" inputmode="decimal" data-h40qty="${j}" data-pos="${k}" aria-label="${k+1}番の量（${tail}）" value="${Number.isFinite(q)?q:""}"><span>${tail}</span></div>`).join("")}
      <div id="h35check${j}" aria-live="polite" class="h40small"></div>${x.turns>1?btn("fill","残りを最後の人へ",j):""}</div>`;
     return '<div class="h35flex">'+btn("manual","担当ごとに量・順番を変える",j)+'</div>';
   }
   function archive(){
     if(!pair)return "";
     hist=ordered();
     fav=config(load(favKey,null));
     const brief=p=>title(p.size)+" ／ "+p.rows.map(x=>HYS[x.i].n).join(" → ");
     return `<details class="h35card" id="h35plans"><summary>分担を保存・呼び出す${hist.length?" ／ 履歴 "+hist.length:""}</summary>
       <small>いつもの分担をこの端末に1件保存。実施記録は別に残ります。</small>
       <div class="h35flex">${btn("pin",fav?"いまの分担で上書き":"この分担を保存")}</div>
       ${fav?'<div class="h40box">'+brief(fav)+'<div class="h35flex">'+btn("read","呼び出す")+btn("clear","設定を消す")+'</div></div>':""}
       <small role="status" id="h35saved"></small>
       ${hist.length?'<b>記録から振り返る</b><small>この版で保存したペア・チームの練習</small>'+pick('id="h35pastChoice" aria-label="記録を選択"',hist.map((l,j)=>[j,day40(l.d)+"　"+title(l.team40.size)+"　"+fixed(l.t)+"　"+HYS[l.team40.rows[0].i].n]),0)+'<div id="h35pastInfo"></div><div class="h35flex">'+btn("pastReview","内訳を見る")+btn("pastUse","分担を使う")+'</div>':""}
       </details>`;
   }
   function pastInfo(){
     if(!get("pastChoice"))return;
     const l=hist[+get("pastChoice").value];
     get("pastInfo").textContent=l.team40.rows.map(z=>HYS[z.i].n+" "+sum(z.parts.map(t=>t[1]))+HYS[z.i].u).join("→");
   }
   function totalInfo(){
     if(!pair)return;
     const teams=abc().map(w=>{
       const a=seq.filter(t=>t.k==="work"&&t.who===w);
       return '<div class="h40stat">'+badge(w)+'<b>'+a.length+'枠</b><span>担当 '+new Set(a.map(x=>x.j)).size+'種目</span><small>'+(a.length?rows.map((x,j)=>{const q=sum(a.filter(y=>y.j===j).map(y=>y.amount));return q?HYS[x.i].n+" "+q+HYS[x.i].u:""}).filter(Boolean).join(" ／ "):"今回は担当なし")+'</small></div>';
     });
     get("teamInfo").innerHTML=teams.join("");
     const off=abc().filter(w=>!seq.some(t=>t.k==="work"&&t.who===w));
     get("unused").textContent=off.length?off.join("・")+" に担当がありません。分割数や順番を確認してください。":"";
   }
   function splitChecks(){
     if(!pair)return;
     get("teamInfo").textContent="分担を確認してください。";get("unused").textContent="";
     rows.forEach((x,j)=>{
       if(!x.parts)return;
       const total=sum(x.parts.map(t=>t[1])),delta=x.q-total,t=HYS[x.i].u;
       const bad=x.parts.some(([w,v],k)=>!(v>0)||!Number.isInteger(v/step[x.i])||w===x.parts[k-1]?.[0]);
       const c=get("check"+j);
       c.classList.toggle("h40note",bad||delta!==0);
       c.textContent=bad?"同じ人の連続・量の単位を確認":!Number.isFinite(delta)?"合計を入力してください":total+t+" ／ "+units(x)+"　"+(delta===0?"合計一致":delta>0?"あと "+delta+t:Math.abs(delta)+t+" 超過");
     });
   }
   function teamTools(){
     return !pair?"":`<details class="h35card" id="h35teams"><summary>全員の分担・まとめて調整</summary><div id="h35teamInfo"></div>
       <div class="h35flex">${btn("round","1種目1人",0)}${btn("round","1周ずつ",1)}${btn("round","2周ずつ",2)}${btn("rotate","担当をずらす")}</div>
       <small>「1種目1人」は種目ごとに担当を交代。周回は合計を変えず、分けられる量まで。人数に満たない種目の続きは次の人から始めます。「ずらす」は全担当を1人ずつ送ります。</small></details>
       <div class="h40note" id="h35unused"></div>`;
   }
   function teamEvent(op,j){
     const redraw=id=>{edit(id);if(id>=0)get("item"+id)?.scrollIntoView({block:"nearest"})};
     const sticky=msg=>{edit();get("plans").open=true;get("saved").textContent=msg;get("plans").scrollIntoView({block:"nearest"})};
     const reset=()=>!anyManual()||confirm("手で調整した分担を自動で割り振り直しますか？");
     if(["solo","pair","team"].includes(op)){
       const n=op==="solo"?1:op==="pair"?2:j;
       if(n!==size&&reset()){choose(n);edit()}return true;
     }
     if(op==="round"){
       if(reset()){rotate(j);edit();get("teams").open=true}return true;
     }
     if(op==="rotate"){
       const next=w=>abc()[(abc().indexOf(w)+1)%size];
       rows.forEach(x=>{x.first=next(x.first);if(x.parts)x.parts.forEach(t=>t[0]=next(t[0]))});
       edit();get("teams").open=true;return true;
     }
     if(op==="manual"||op==="equal"){
       const x=rows[j];
       if(op==="manual"){
         if(!Number.isInteger(limits(x))||limits(x)<x.turns||x.q>HYS[x.i].q){get("warn").scrollIntoView({block:"center"});return true}
         x.parts=parts(x,size);
       }else{if(!confirm("この種目を自動の分担に戻しますか？"))return true;x.first=x.parts[0][0];delete x.parts}
       redraw(j);return true;
     }
     if(op==="fill"){
       const x=rows[j],a=x.parts.slice(0,-1),v=x.q-sum(a.map(t=>t[1]));
       if(!(v>0)||!Number.isInteger(v/step[x.i])||a.some(t=>!(t[1]>0)||!Number.isInteger(t[1]/step[x.i]))){
         get("check"+j).textContent="最後の人の量が残るよう、先の担当を調整してください。";return true;
       }
       x.parts.at(-1)[1]=v;el('[data-h40qty="'+j+'"][data-pos="'+a.length+'"]').value=v;preview();return true;
     }
     if(op==="pin"){
       preview();
       if(!cardText){get("saved").textContent=get("warn").textContent;return true}
       if(fav&&!confirm("保存中の分担1件をいまの内容で上書きしますか？"))return true;
       if(keep(favKey,teamConfig()))sticky("分担を保存しました。");else get("saved").textContent=NOSAVE;
       return true;
     }
     if(op==="clear"){
       if(confirm("保存した分担だけを消しますか？ 実施記録は残ります。")){
         if(keep(favKey,null))sticky("保存した分担を消しました。");else get("saved").textContent=NOSAVE;
       }return true;
     }
     if(op==="read"||op==="pastUse"||op==="pastReview"){
       const l=op==="read"?null:hist[+get("pastChoice").value];
       if(op==="pastReview"){
         const before={rows,size,pair,aim};
         loadPlan(l.team40);seq=stages();
         session={id:l.id,v:l.dv,date:l.d,hit:l.team40.hit,at:l.team40.at,restore:before};
         done=true;result();return true;
       }
       if(confirm("いまの分担を置き換えますか？")){
         loadPlan(l?l.team40:fav);edit();get("board").scrollIntoView({block:"nearest"});
       }return true;
     }
     return false;
   }
   const sig=()=>"切替練習｜"+title(size)+"｜"+rows.map(x=>HYS[x.i].n+" "+units(x)+(pair?" "+(x.parts?"個別 "+x.turns+"分割":x.first+"から"+x.turns+"分割"):"")).join("／");
   const stop=()=>clearInterval(timer);
   function stages(){
     if(!rows.length||rows.length>8)throw Error("1〜8種目で作ってください。");
     if(!Number.isInteger(aim)||aim<1||aim>600)throw Error("移動・交代の目安は1〜600秒で入力してください。");
     const out=[];
     rows.forEach((x,j)=>{
       const i=x.i,u=step[i],chunks=x.q/u,count=pair?x.turns:1;
       if(!Number.isInteger(chunks)||x.q<=0||x.q>HYS[i].q)throw Error((j+1)+"番目の量は"+u+HYS[i].u+"単位、最大"+hyQ(i)+"です。");
       if(chunks<count)throw Error((j+1)+"番目の量を分けられません。交代数を減らすか量を確認してください。");
       const assignments=pair?parts(x,size):[["",x.q]];
       if(assignments.some(([w,q],k)=>!(q>0)||!Number.isInteger(q/u)||w===assignments[k-1]?.[0]))throw Error((j+1)+"番目の担当者と量を確認してください。同じ人の連続は1枠にまとめます。");
       if(sum(assignments.map(y=>y[1]))!==x.q)throw Error((j+1)+"番目の分担の合計を "+units(x)+" に合わせてください。");
       out.push({j,i,k:"in",label:"入場・用具を準備"});
       for(let n=0;n<count;n++){
         const [who,amount]=assignments[n];
         if(n)out.push({j,i,k:"swap",who,label:"交代 → "+who});
         out.push({j,i,k:"work",who,amount,label:(who?who+"担当　":"動作　")+amount+HYS[i].u});
       }
       out.push({j,i,k:"out",label:"退場・次へ移動"});
     });
     return out;
   }
   function preview(){
     const warn=get("warn");warn.textContent="";el('[data-h35="run"]').disabled=true;
     splitChecks();
     try{
       seq=stages();const moves=seq.filter(x=>x.k!=="work").length,swaps=seq.filter(x=>x.k==="swap").length;
       get("board").innerHTML='<small>ジムでの切り替え練習　／　'+title(size)+'</small><strong>'+rows.length+'種目　交代 '+swaps+'回</strong><div class="h35track" aria-hidden="true">'+seq.map(x=>'<i class="'+(x.k==="work"?"now":"")+'"></i>').join("")+'</div><small>移動・交代だけの目安 '+hyC(moves*aim)+'　／　計 '+seq.length+'区間</small>';
       rows.forEach((x,j)=>{const a=seq.filter(t=>t.j===j&&t.k==="work");
         get("line"+j).innerHTML=pair?'<span class="h40tokens">'+a.map(t=>'<span>'+badge(t.who)+t.amount+HYS[x.i].u+'</span>').join("")+'</span>':a[0].label});
       totalInfo();
       el('[data-h35="run"]').disabled=false;
       cardText=["HYROX 切り替え練習（"+title(size)+"）",...rows.map((x,j)=>(j+1)+". "+HYS[x.i].n+"　"+seq.filter(y=>y.j===j&&y.k==="work").map(y=>y.label).join(" → ")),"入場・交代・退場の目安　各"+aim+"秒"].join("\n");
     }catch(err){warn.textContent=err.message;get("board").textContent="計測内容を確認してください。";cardText="";rows.forEach((_,j)=>get("line"+j).textContent="")}
   }
   function edit(expand=-1){
     delete d.dataset.live;stage="edit";
     draw('<div id="h35board" class="h35board"></div><div class="h40bar">'+[1,2,3,4].map(n=>btn(n===1?"solo":n===2?"pair":"team",title(n),n,"aria-pressed="+(n===size))).join("")+'</div>'+
       teamTools()+
       '<details><summary>別の組み合わせを使う・目安を変える</summary><div class="h35flex">'+btn("preset","マシン2種","0,4")+btn("preset","運ぶ・歩く","5,6")+btn("preset","8種目の順番","0,1,2,3,4,5,6,7")+'</div><label>入場・交代・退場の各目安（秒）<input type="number" id="h35aim" min="1" max="600" step="1" inputmode="numeric" value="'+(Number.isFinite(aim)?aim:"")+'"></label><small>比較用の目安です。走る時間と動作時間は含みません。</small></details>'+
       rows.map((x,j)=>'<details id="h35item'+j+'" class="h35card" '+(j===expand?"open":"")+'><summary><span class="h35tag">'+String(j+1).padStart(2,"0")+'</span>'+HYS[x.i].n+'<small id="h35line'+j+'"></small></summary>'+
         '<label>種目'+pick('data-h35pick="'+j+'"',HYS.map((s,i)=>[i,s.n]),x.i)+'</label><div class="h35grid"><label>合計（'+HYS[x.i].u+'）<input type="number" step="'+step[x.i]+'" inputmode="decimal" data-h35qty="'+j+'" value="'+(Number.isFinite(x.q)?x.q:"")+'"></label>'+
         (pair?'<label>担当の分け方'+pick('data-h35turns="'+j+'"',Array.from({length:8},(_,i)=>[i+1,i===0?"1人で担当":(i+1)+"分割"]),x.turns)+'</label>'+(x.parts?"":'<label>先に動く人'+pick('data-h35who="'+j+'"',rosterOptions(),x.first)+'</label>'):"")+'</div>'+
         splitEditor(x,j)+'<small>'+step[x.i]+HYS[x.i].u+'単位。最大'+hyQ(x.i)+(x.parts?'':'。自動分担の端数は先頭から順に配分')+'。 </small><div class="h35flex">'+(j?btn("up","上へ",j):"")+(j<rows.length-1?btn("down","下へ",j):"")+(rows.length>1?btn("remove","外す",j):"")+'</div></details>').join("")+
       archive()+'<div class="h35flex">'+(rows.length<8?btn("add","＋ 種目を追加"):"")+btn("copy","分担をコピー")+'</div><p role="status" id="h35warn"></p>'+btn("run","入場から計測を始める","","class=h35main")+
       '<small>短縮練習の編集例です。量・用具は状況に合わせて調整し、動作中の操作は同伴者に。公式レースの計時や交代ルールの判定には使えません。<a href="https://hyrox.com/rulebook/" target="_blank" rel="noopener noreferrer">公式ルール</a></small>');
     preview();pastInfo();
   }
   function ready(){
     preview();if(!cardText)return;
     if(hyRun()||HYT.end||HI.run||CWT.run||SWL.run){get("warn").textContent="進行中の計時や未保存のHYROX結果を先に確認してください。";return}
     done=false;correcting=false;stage="live";d.dataset.live="1";
     session={start:performance.now(),stop:null,hit:[],v:hyDv(hyGet()),date:today(),id:newId(),at:Date.now()};
     liveScreen();
   }
   function liveScreen(){
     stage="live";d.dataset.live="1";
     draw('<small id="h35index"></small><div id="h35rail" class="h35track"></div><div class="h35stage" id="h35title"></div><div id="h35pilot"><div id="h35phase"></div><b id="h35clock"></b><small id="h35elapsed"></small></div><p id="h35ahead"></p>'+(pair?'<div id="h35call"></div><small id="h35lead"></small><small id="h35waiting"></small>':'')+btn("lap","次へ","","class=h35main")+'<div class="h35flex">'+btn("pause","一時停止")+btn("undo","直前へ戻す")+'</div>'+(pair?btn("correct","量を変更","","class=h40edit")+'<div id="h35change" hidden></div>':"")+'<p id="h35warn" role="status"></p><details><summary>ここまでの区間</summary><div id="h35past"></div></details>');
     live();timer=setInterval(clock,100);
   }
   function changeType(at){
     const x=seq[at],next=seq[at+2];
     if(!x||x.k!=="work")return "";
     if(next?.j===x.j&&next.k==="work")return x.amount+next.amount>2*step[x.i]?"edit":"";
     return rows[x.j].turns<8&&x.amount>=2*step[x.i]?"add":"";
   }
   function calls(at){
     if(!pair)return;
     const x=seq[at],rest=seq.slice(at).filter(s=>s.k==="work"),u=HYS[x.i].u;
     const other=rest.find(s=>s!==x),here=rest.filter(s=>s.j===x.j);
     get("lead").textContent=x.k==="work"?"この担当を終えると "+(sum(here.slice(1).map(s=>s.amount))||0)+u+" 残り":x.k==="out"?"この種目は完了":("あと "+here.length+"枠 ／ "+sum(here.map(s=>s.amount))+u);
     const desc=s=>s.who+"　"+(s.j!==x.j?HYS[s.i].n+" ":"")+s.amount+HYS[s.i].u;
     get("call").textContent=other?(x.k==="work"?"待機　":"次の担当　")+desc(other):"最終担当";
     if(x.k==="out"&&!other)get("call").textContent="退場で計測終了";
     session.waiting=null;
     if(other&&other.j===x.j&&(other.who!==x.who||x.k==="swap")){
       for(let k=at-1;k>=0;k--)if(seq[k].k==="work"&&seq[k].who===other.who){
         session.waiting={who:other.who,from:sum(session.hit.slice(0,k+1))};break;
       }
     }
     get("waiting").textContent="";
     const mode=changeType(at),change=el('[data-h35="correct"]');
     change.hidden=!mode||correcting;
     if(mode)change.textContent=mode==="edit"?"量を変更　"+x.who+" ⇄ "+other.who:"＋ 最後の担当を途中で交代";
     if(x.k==="work")get("phase").innerHTML=(session.stop!==null?"停止中　":"")+badge(x.who)+x.label.slice(1);
     get("change").hidden=!correcting;
     el('[data-h35="pause"]').disabled=correcting;
     el('[data-h35="undo"]').disabled=correcting||!at;
     get("past").innerHTML=session.hit.map((v,i)=>'<p>'+HYS[seq[i].i].n+'　'+seq[i].label+'　'+fixed(v)+'</p>').reverse().join("");
   }
   function adjust(op,j){
     const at=session.hit.length,x=seq[at],next=seq[at+2],inc=step[x.i],u=HYS[x.i].u;
     if(op==="correct"){
       const mode=changeType(at);if(!mode)return;
       const extra=mode==="add",total=extra?x.amount:x.amount+next.amount;
       correcting={resume:session.stop===null,extra,total};
       const defaultWho=abc()[(abc().indexOf(x.who)+1)%size];
       const defaultQ=extra?Math.ceil(x.amount/(inc*2))*inc:x.amount;
       if(correcting.resume)pause();else live();
       get("warn").textContent="";
       get("change").innerHTML=`<div class="h40box"><b>一時停止中 ／ 2人で ${total}${u}</b>
       ${extra?'<label>残りを任せる人'+pick('id="h35relief"',rosterOptions().filter(([w])=>w!==x.who),defaultWho)+'</label>':""}
       <label for="h35actual">${x.who} の実施量（${u}）</label><div class="h40nudge">${btn("nudge","−"+inc,-1)}<input id="h35actual" type="number" inputmode="decimal" min="${inc}" max="${total-inc}" step="${inc}" value="${defaultQ}">${btn("nudge","＋"+inc,1)}</div>
       <div id="h35balance" aria-live="polite"></div>
       ${correcting.resume?btn("applyLap","この量で交代へ","","class=h40go"):""}
       <div class="h35flex">${btn("apply",correcting.resume?"量を反映して続行":"量を反映") }${btn("cancel","取り消す")}</div>
       <small>変更は今回の分担と結果に反映。ここでの操作時間は計測に含みません。</small></div>`;
       recalc();get("change").scrollIntoView({block:"nearest"});return;
     }
     if(!correcting)return;
     if(op==="nudge"){get("actual").value=get("actual").valueAsNumber+j*inc;recalc();return}
     if(op==="apply"||op==="applyLap"){
       if(!recalc())return;
       const target=rows[x.j],a=parts(target,size),k=seq.slice(0,at).filter(s=>s.j===x.j&&s.k==="work").length;
       const v=get("actual").valueAsNumber;
       a[k][1]=v;
       if(correcting.extra){
         a.push([get("relief").value,correcting.total-v]);target.turns=a.length;
       }else a[k+1][1]=correcting.total-v;
       target.parts=a;
       seq=stages();
       get("warn").textContent="量を変更しました。動作を終えたら交代へ進みます。";
     }
     const resume=correcting.resume;
     correcting=false;
     if(resume)pause();else live();
     if(op==="applyLap"&&resume)hit();
     d.scrollTop=0;
   }
   function recalc(){
     const at=session.hit.length,x=seq[at],q=get("actual").valueAsNumber,total=correcting.total,inc=step[x.i],u=HYS[x.i].u;
     const who=correcting.extra?get("relief").value:seq[at+2].who;
     const ok=Number.isInteger(q/inc)&&q>0&&q<total;
     get("balance").textContent=ok?"次の "+who+" は "+(total-q)+u+"（合計は同じ）":inc+"〜"+(total-inc)+u+" を"+inc+u+"単位で入力";
     el('[data-h35="apply"]').disabled=!ok;
     if(correcting.resume)el('[data-h35="applyLap"]').disabled=!ok||elapsed()-sum(session.hit)<.499;
     el('[data-h35="nudge"][data-h35idx="-1"]').disabled=!Number.isFinite(q)||q<=inc;
     el('[data-h35="nudge"][data-h35idx="1"]').disabled=!Number.isFinite(q)||q>=total-inc;
     return ok;
   }
   function teamReport(prev){
     const z=seq.map((x,i)=>({...x,t:session.hit[i],old:prev?.team40?.hit[i]}));
     const work=z.filter(x=>x.k==="work"),swaps=z.filter(x=>x.k==="swap"),total=sum(work.map(x=>x.t));
     const compare=v=>prev?.team40?diff(v.t-v.old):"";
     const lines=[],blocks=[],bars=[];
     for(const w of abc()){
       const group=work.filter(x=>x.who===w),secs=sum(group.map(x=>x.t));
       const labels=rows.map((x,j)=>{
         const hits=group.filter(y=>y.j===j);
         if(!hits.length)return "";
         return HYS[x.i].n+" "+sum(hits.map(x=>x.amount))+HYS[x.i].u+"（"+fixed(sum(hits.map(x=>x.t)))+"）";
       }).filter(Boolean).join(" ／ ");
       const ratio=total?Math.round(100*secs/total):0;
       lines.push(w+"　"+group.length+"枠　"+fixed(secs)+"（"+ratio+"%） "+labels);
       blocks.push('<div class="h40stat">'+badge(w)+'<span>'+group.length+'枠 ・ '+ratio+'%</span><b>'+fixed(secs)+'</b><small>'+labels+'</small></div>');
       if(secs)bars.push('<i style="background:'+colour[w]+';flex:'+secs+'"></i>');
     }
     const count=swaps.length,exchange=sum(swaps.map(x=>x.t)),average=count?exchange/count:0;
     const sw=x=>z[z.indexOf(x)-1].who+" → "+x.who;
     const worst=swaps.slice().sort((a,b)=>b.t-a.t)[0];
     const worstText=count?HYS[worst.i].n+"　"+sw(worst)+"　"+fixed(worst.t):"";
     const swapLine=count?"交代"+count+"回　平均 "+fixed(average)+"　最長 "+worstText:"種目内の交代なし";
     const detail=z.filter(x=>x.k==="work"||x.k==="swap").map(x=>(x.j+1)+". "+HYS[x.i].n+" "+(x.k==="work"?x.who+" "+x.amount+HYS[x.i].u:sw(x))+"　"+fixed(x.t)+(prev?.team40?" ／ "+compare(x):""));
     const compareLine=prev?.team40?"動作 "+diff(total-sum(work.map(x=>x.old)))+" ／ 交代 "+diff(exchange-sum(swaps.map(x=>x.old))):"";
     const heading=compareLine?"同じ分担・部門の前回 "+day40(prev.d)+"　"+compareLine:"";
     return {
       lines:["担当別の動作時間",...lines,swapLine,heading,...detail].filter(Boolean),
       html:`<div class="h35card" id="h35summary"><div class="h40split"><b>担当別の動作時間</b><b>${fixed(total)}</b></div>
        <div class="h35pair" aria-hidden="true">${bars.join("")}</div>${blocks.join("")}
        <small>割合は動作時間に占める比率です。担当内容や負荷が違うため、順位はつけません。</small>
        ${count?`<div class="h40hr"><b>交代合計 ${fixed(exchange)}</b><br>${count}回 ／ 平均 ${fixed(average)} ／ 目安内 ${swaps.filter(x=>x.t<=aim).length}回<small>最長　${worstText}</small></div>`:""}
        ${heading?'<p class="h40box">'+heading+'<small>A〜Dの担当者・器具や負荷が同じかはご自身で確認してください。</small></p>':""}
        <details><summary>担当・交代ごとのタイム</summary>${detail.map(t=>'<p class="h40hr">'+t+'</p>').join("")}</details></div>`
     };
   }
   const elapsed=()=>Math.max(0,Math.round(((session.stop??performance.now())-session.start)/100)/10);
   function clock(){
     if(stage!=="live")return;
     const t=elapsed(),current=t-sum(session.hit),x=seq[session.hit.length];
     get("clock").textContent=fixed(current);
     if(pair&&session.waiting)get("waiting").textContent=session.waiting.who+" の前の担当終了から "+fixed(t-session.waiting.from);
     get("elapsed").textContent="合計 "+fixed(t)+(x.k==="work"?" ／ 動作中":" ／ 目安 "+aim+"秒との差 "+diff(current-aim));
   }
   function live(){
     const at=session.hit.length,x=seq[at],next=seq[at+1],paused=session.stop!==null;
     get("index").textContent=(x.j+1)+" / "+rows.length+"種目　｜　区間 "+(at+1)+" / "+seq.length;
     get("rail").innerHTML=seq.map((_,i)=>'<i class="'+(i<at?"done":i===at?"now":"")+'"></i>').join("");
     get("title").textContent=HYS[x.i].n;
     get("phase").textContent=(paused?"停止中　":"")+x.label;
     get("pilot").classList.toggle("change",x.k!=="work");
     get("ahead").textContent=pair&&["swap","in","out"].includes(x.k)?({swap:"交代が済んだら動作へ",in:"準備ができたら動作へ",out:next?"このあと "+HYS[next.i].n:"最後の区間です"})[x.k]:next?"次　"+(next.i!==x.i?HYS[next.i].n+"　":"")+next.label:"この区間で終了です";
     const lap=el('[data-h35="lap"]');lap.disabled=paused;lap.textContent=next?({in:"準備完了・動作へ",work:"動作を終えた",swap:"交代完了・動作へ",out:"次の種目へ"})[x.k]:"練習を終える";
     el('[data-h35="pause"]').textContent=paused?"再開":"一時停止";el('[data-h35="undo"]').disabled=!at;
     get("past").innerHTML=session.hit.map((v,i)=>'<p>'+HYS[seq[i].i].n+'　'+seq[i].label+'　'+fixed(v)+'</p>').join("");
     calls(at);clock();
   }
   function pause(){
     if(session.stop===null)session.stop=performance.now();else{session.start+=performance.now()-session.stop;session.stop=null}
     live();
   }
   function hit(){
     if(session.stop!==null)return;
     const v=Math.round((elapsed()-sum(session.hit))*10)/10;
     if(v<.5){get("warn").textContent="押し間違い防止のため、0.5秒未満は進みません。";return}
     get("warn").textContent="";session.hit.push(v);
     if(session.hit.length===seq.length)result();else live();
   }
   function stats(){
     const times=(pred)=>sum(session.hit.filter((_,i)=>pred(seq[i])));
     const stages=rows.map((x,j)=>({i:x.i,entry:times(y=>y.j===j&&y.k==="in"),work:times(y=>y.j===j&&y.k==="work"),swap:times(y=>y.j===j&&y.k==="swap"),exit:times(y=>y.j===j&&y.k==="out")}));
     const t=sum(session.hit),move=times(y=>y.k!=="work"),exchanges=times(y=>y.k==="swap");
     const longest=seq.map((x,i)=>({...x,v:session.hit[i]})).filter(y=>y.k!=="work").sort((a,b)=>b.v-a.v)[0];
     const record={id:session.id,d:session.date,k:"p",dv:session.v,m:0,h:2,g:"",t,n:sig(),s:stages.flatMap((x,j)=>[["x",j*2,sum([x.entry,x.swap])],["s",x.i,x.work],["x",j*2+1,x.exit]])};
     if(pair)record.team40={...teamConfig(),at:session.at,hit:session.hit.slice()};
     return {t,move,exchanges,longest,stages,record};
   }
   function result(){
     stage="result";delete d.dataset.live;stop();
     const z=stats(),a=z.longest,n=seq.filter(x=>x.k!=="work").length;
     const prev=pair&&ordered().find(l=>l.id!==session.id&&l.dv===session.v&&(l.d<session.date||l.d===session.date&&l.team40.at<session.at)&&l.team40.size===size&&JSON.stringify(l.team40.rows)===JSON.stringify(z.record.team40.rows))||
       (!anyManual()&&size<=2?hyLogs().filter(l=>!l.team40&&l.n===sig()&&l.k==="p"&&l.h===2&&l.dv===session.v&&l.id!==session.id&&l.d<=(session.restore?session.date-1:session.date)).at(-1):null);
     const breakdown=pair?teamReport(prev):null;
     const delta=prev?diff(z.move-sum(prev.s.filter(x=>x[0]==="x").map(x=>x[2]))):"";
     const summary=rows.map((x,j)=>{const v=z.stages[j];return HYS[x.i].n+"　"+units(x)+"\n入 "+fixed(v.entry)+" ／ 動作 "+fixed(v.work)+" ／ 交代 "+fixed(v.swap)+" ／ 出 "+fixed(v.exit)});
     cardText=["HYROX 切替練習　合計 "+fixed(z.t),"動作以外 "+fixed(z.move)+"　うち交代 "+fixed(z.exchanges),...summary,...(breakdown?.lines||[])].join("\n");
     draw((session.restore?'<div class="h40split"><b>'+day40(session.date)+' ／ '+title(size)+'</b>'+btn("return","編集に戻る")+'</div>':"")+'<div class="h35board"><small>合計 '+fixed(z.t)+' ／ 入場・交代・退場の合計</small><strong>'+fixed(z.move)+'</strong><small>設定の目安と比較 '+diff(z.move-n*aim)+(delta?"　同じ分担の前回比 "+delta:"")+'</small></div>'+
       (session.restore?"":btn("save","短縮練習として記録","","class=h35main"))+'<p role="status" id="h35warn"></p>'+
       '<div class="h35card"><small>最も時間がかかった切り替え</small><b>'+HYS[a.i].n+'　'+a.label+'　'+fixed(a.v)+'</b><p>移動距離や器具の調整でも変わります。次回はこの区間の手順を先に確認できます。</p></div>'+
       (breakdown?.html||"")+
       '<details class="h35card"><summary>種目ごとの内訳</summary>'+summary.map(t=>'<p>'+t.replace("\n","<br>")+'</p>').join("")+'</details>'+
       (session.restore?"":btn("resume","終了を取り消して退場へ戻る"))+'<div class="h35flex">'+btn("copy","内訳をコピー")+btn("restart","同じ分担で再計測")+btn("edit","分担を直す")+'</div><small>記録では入場と交代をまとめて移動とし、退場も移動として残します。部門の自己ベストには入りません。</small>');
   }
   function exit(){
     if(stage==="live"&&!confirm("計測途中の結果を破棄して閉じますか？"))return;
     if(stage==="result"&&!done&&!confirm("結果を保存せずに閉じますか？"))return;
     stop();d.close();
   }
   d.oninput=e=>{
     if(stage==="live"&&correcting&&["h35actual","h35relief"].includes(e.target.id)){recalc();return}
     if(stage!=="edit")return;
     const x=e.target,a=x.dataset;
     if(x.id==="h35pastChoice"){pastInfo();return}
     if(a.h40person!=null)rows[+a.h40person].parts[+a.pos][0]=x.value;
     if(a.h40qty!=null)rows[+a.h40qty].parts[+a.pos][1]=x.valueAsNumber;
     if(x.id==="h35aim")aim=x.valueAsNumber;
     if(a.h35qty!=null)rows[+a.h35qty].q=x.valueAsNumber;
     if(a.h35pick!=null){
       const j=+a.h35pick;
       if(rows[j].parts&&!confirm("この種目の個別分担をリセットしますか？")){x.value=rows[j].i;return}
       rows[j]=makeRow(+x.value,j);edit(j);get("item"+j).scrollIntoView({block:"nearest"});return;
     }
     if(a.h35turns!=null){
       const j=+a.h35turns,prev=rows[j];
       if(prev.parts){
         if(!confirm("分割数を変えて、この種目を自動分担に戻しますか？")){x.value=prev.turns;return}
         delete prev.parts;prev.turns=+x.value;edit(j);get("item"+j).scrollIntoView({block:"nearest"});return;
       }
       prev.turns=+x.value;
     }
     if(a.h35who!=null)rows[+a.h35who].first=x.value;
     preview();
   };
   d.onclick=e=>{
     const b=e.target.closest("[data-h35]");if(!b||b.disabled)return;
     const op=b.dataset.h35,id=b.dataset.h35idx,j=+id;
     if(op==="exit"){exit();return}
     if(op==="copy"){if(cardText)copyText(cardText,b);return}
     if(stage==="edit"){
       if(op==="run"){ready();return}
       if(teamEvent(op,j))return;
       if(op==="preset"){
         if(anyManual()&&!confirm("手で調整した分担をリセットしますか？"))return;
         rows=id.split(",").map(i=>row(+i));rotate();
       }
       if(op==="add"&&rows.length<8){rows.push(makeRow(HYS.findIndex((s,i)=>!rows.some(x=>x.i===i)),rows.length));edit(rows.length-1);get("item"+(rows.length-1)).scrollIntoView({block:"nearest"});return}
       if(op==="remove"&&rows.length>1){
         if(rows[j].parts&&!confirm("個別に分担を変えた種目を外しますか？"))return;
         rows.splice(j,1);
       }
       if(op==="up"||op==="down"){
         const to=j+(op==="up"?-1:1);
         [rows[j],rows[to]]=[rows[to],rows[j]];edit(to);get("item"+to).scrollIntoView({block:"nearest"});return;
       }
       edit();return;
     }
     if(stage==="live"){
       if(["correct","apply","applyLap","cancel","nudge"].includes(op)){adjust(op,j);return}
       if(op==="lap")hit();
       if(op==="pause")pause();
       if(op==="undo"&&session.hit.length){session.hit.pop();get("warn").textContent="直前の区間に戻し、経過時間をつなげました。";live()}
       return;
     }
     if(op==="return"&&session.restore){
       ({rows,size,pair,aim}=session.restore);edit();get("plans").open=true;get("plans").scrollIntoView({block:"nearest"});return;
     }
     if(op==="resume"&&!done){
       session.hit.pop();session.stop=session.start+(sum(session.hit))*1000;liveScreen();get("warn").textContent="退場の計測をやり直します。再開を押してください。";return;
     }
     if(op==="save"&&!done){
       const {record}=stats();
       if(record.t>36000||record.s.some(x=>x[2]>36000)){get("warn").textContent="10時間を超えるため、内訳をコピーしてください。";return}
       const xs=hyLogs();
       if(!xs.some(x=>x.id===record.id)&&!hySave([...xs,record])){get("warn").textContent=NOSAVE;return}
       done=true;b.disabled=true;b.textContent="保存済み";el('[data-h35="resume"]').hidden=true;markDay();
       if(location.hash==="#hytime"&&!hyRun()&&!HYT.end&&!HYT.add&&$("hyBox"))hyDraw();
       get("warn").textContent="HYROXの「はかる」に保存しました。";
     }
     if(op==="edit"||op==="restart"){
       if(!done&&!confirm("未保存の結果を閉じて進みますか？"))return;
       edit();if(op==="restart")ready();
     }
   };
   function hidden(e){
     if(stage!=="live"||(!document.hidden&&e.type!=="pagehide"))return;
     if(correcting&&correcting.resume){correcting.resume=false;el('[data-h35="applyLap"]').hidden=true;el('[data-h35="apply"]').textContent="量を反映"}
     if(session.stop===null)pause();
     get("warn").textContent="画面が隠れたため一時停止しました。";
   }
   document.addEventListener("visibilitychange",hidden);
   window.addEventListener("pagehide",hidden);
   d.addEventListener("cancel",e=>{e.preventDefault();exit()});
   d.addEventListener("close",()=>{stop();document.removeEventListener("visibilitychange",hidden);window.removeEventListener("pagehide",hidden);d.remove();opened=null},{once:true});
   if(initial?.plan46){const from46=config(initial.plan46);if(from46)loadPlan(from46)}
   edit();d.showModal();
   if(historyId){
     const index=hist.findIndex(l=>l.id===historyId);
     if(index>=0){get("pastChoice").value=index;teamEvent("pastReview",0)}
   }
 }
 document.addEventListener("click",e=>{if(e.target.closest("[data-hyrox35]"))open();const b=e.target.closest("[data-h40record]");if(b)open(2,b.dataset.h40record)});
 return {open,entry,parse};
})();

// 個人の記録から同じランと種目を反復する。距離と量は短縮練習として保存し、自己ベストに算入しない。
window.hy37=(()=>{
 const style=document.createElement("style");
 style.textContent=[
 '.hy37entry{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;color:#153e35;background:#e6f5e7;border:1px solid #afd7bc;border-radius:14px;margin:9px 0 0;min-height:58px;padding:11px 14px;font:750 16px/1.45 system-ui;cursor:pointer}.hy37entry small{display:block;color:#3f6459;font-size:12px;margin-top:2px}.hy37entry i{font:750 23px system-ui}',
 '#hy37{--ink:#222b35;--accent:#116456;--bright:#e3fc85;box-sizing:border-box;border:0;border-radius:21px;background:#f4f6f5;color:var(--ink);width:min(100%,570px);padding:0;max-height:97dvh;overflow:auto;overscroll-behavior:contain;font:15px/1.5 system-ui;font-variant-numeric:tabular-nums}#hy37 *{box-sizing:border-box}#hy37 header{position:sticky;top:0;z-index:2;display:flex;gap:8px;align-items:center;justify-content:space-between;padding:9px 15px;background:inherit;font-size:18px}#hy37>div{padding:0 15px calc(17px + env(safe-area-inset-bottom,0px))}#hy37 h3{font-size:18px;line-height:1.4;margin:10px 0 6px}#hy37 p{margin:7px 0;overflow-wrap:anywhere}#hy37 small{display:block;color:#4c6066;line-height:1.5;font-size:13px}#hy37 summary{padding:10px 0;cursor:pointer;font-weight:700;line-height:1.55}#hy37 details{border-top:1px solid #a4b7b65c}#hy37 [hidden]{display:none!important}',
 '#hy37 label{min-width:0;font-weight:650;font-size:14px;display:block}#hy37 :is(input,select){font:16px system-ui;padding:8px 7px;min-width:0;width:100%;max-width:100%;min-height:43px;display:block;background:#fff;color:#16252d;border:1px solid #bdcdcc;border-radius:10px;margin:4px 0}#hy37 button{cursor:pointer;min-height:44px;border:none;background:#e0eae8;border-radius:12px;font:700 14px/1.35 system-ui;color:#172e32;padding:8px 10px}#hy37 button:disabled{opacity:.45}#hy37 button[aria-pressed=true]{background:#1c3540;color:white}#hy37 .h37cta{display:block;width:100%;font-size:17px;min-height:53px;margin:10px 0;background:var(--accent);color:white}#hy37 .h37grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:7px 0}#hy37 .h37row{display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap}#hy37 .h37row button{flex:auto}#hy37 [role=status]{font-size:14px;font-weight:650;color:#a03713}#hy37 [role=status]:empty{display:none}',
 '#hy37 .h37hero{background:linear-gradient(126deg,#182938,#203739 65%,#325847);margin:9px 0;padding:16px;border-radius:18px;color:white;overflow-wrap:anywhere}#hy37 .h37hero strong{display:block;color:var(--bright);font-size:clamp(23px,7vw,33px);line-height:1.32;letter-spacing:-.025em;margin:4px 0}#hy37 .h37hero small{color:#cfdfdd}#hy37 .h37tile{margin:8px 0;background:white;border-radius:14px;padding:13px;overflow-wrap:anywhere}#hy37 .h37tile b{font-size:17px}#hy37 .h37tag{font-size:12px;font-weight:800;color:#2e5043;background:#e3f2df;border-radius:6px;padding:4px 7px}#hy37 .h37slot{display:flex;align-items:center;gap:8px;margin-top:8px}#hy37 .h37slot small{min-width:43px}#hy37 .h37slot b{font-size:14px;min-width:63px;text-align:right}#hy37 .h37bars{display:flex;gap:2px;flex:1;height:12px;overflow:hidden;border-radius:4px}#hy37 .h37bars i{display:block;background:#128578}#hy37 .h37bars i+i{background:#b8c6cf}#hy37 .h37bars i+i+i{background:#f2ae48}#hy37 .h37triple{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}#hy37 .h37triple label{font-size:12px}#hy37 .h37triple input{padding:6px 4px}',
 '#hy37[data-live]{height:100dvh;max-height:100dvh;color:#fff;background:#152732}#hy37[data-live] small{color:#d2e3e3}#hy37[data-live] [role=status]{color:#ffd783}#hy37[data-live] .h37cta{background:var(--bright);color:#223029;font-size:21px;min-height:90px;touch-action:manipulation}#hy37 .h37dial{border-radius:20px;background:#223f4a;min-height:28dvh;display:grid;align-content:center;justify-items:center;text-align:center;padding:18px 10px;margin:12px 0}#hy37 .h37dial[data-kind=x]{background:#454039}#hy37 .h37dial[data-kind=s]{background:#16453f}#hy37 .h37dial b{font-size:clamp(40px,13vw,75px);letter-spacing:-.035em;color:var(--bright);line-height:1.35}#hy37 .h37dial strong{font-size:clamp(19px,5vw,25px)}#hy37 .h37progress{height:7px;border-radius:4px;background:#435c64;display:flex;overflow:hidden;gap:3px;margin:9px 0}#hy37 .h37progress i{flex:1}#hy37 .h37progress i.done{background:#95cbbe}#hy37 .h37progress i.now{background:var(--bright)}'
 ].join("");
 document.head.appendChild(style);
 const entry='<button class="hy37entry" type="button" data-hy37=""><span>記録から次の練習へ<small>見直す区間を選ぶ → ランと1種目を反復</small></span><i aria-hidden="true">↗</i></button>';
 const btn=(op,t,n="",css="")=>'<button type="button" data-h37="'+op+'" data-h37n="'+n+'" class="'+css+'">'+t+'</button>';
 const primary=(op,t)=>btn(op,t,"","h37cta");
 const box=(...x)=>'<div class="h37grid">'+x.join("")+'</div>';
 const flex=(...x)=>'<div class="h37row">'+x.join("")+'</div>';
 const option=(id,label,opts,value)=>'<label>'+label+'<select id="h37'+id+'">'+opts.map(([k,t])=>'<option value="'+k+'"'+(k===value?" selected":"")+'>'+esc(t)+'</option>').join("")+'</select></label>';
 const amount=(id,label,v,step=1)=>'<label>'+label+'<input id="h37'+id+'" type="number" inputmode="'+(step===1?"numeric":"decimal")+'" step="'+step+'" min="0" value="'+(Number.isFinite(v)?v:"")+'"></label>';
 const step=[50,12.5,12.5,5,50,10,5,1],example=[200,12.5,12.5,10,200,40,10,8];
 const round=x=>Math.round(x*10)/10,sum=a=>round(a.reduce((s,v)=>s+v,0));
 const time=s=>{const v=Math.round(s*10);return hyC(Math.floor(v/10))+"."+(v%10)};
 const diff=t=>(round(t)===0?"":t>0?"+":"−")+Math.abs(round(t)).toFixed(1)+"秒";
 const median=a=>{const xs=a.slice().sort((a,b)=>a-b);return (xs[Math.floor(xs.length/2)]+xs[Math.ceil(xs.length/2)-1])/2};
 const range=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
 const day=d=>new Date(d*864e5).toISOString().slice(0,10);
 const actions=p=>p.order==="r"?["r","x","s"]:["s","x","r"];
 const places=[["in","屋内"],["out","屋外"],["belt","トレッドミル"]];
 const tag=p=>["反復練習",p.order==="r"?"ラン先":"種目先",HYS[p.i].n+" "+p.q+HYS[p.i].u,p.m+"m×"+p.rounds,"休み目安"+p.rest+"秒",Object.fromEntries(places)[p.place],p.load?p.load+"kg":"重量未指定"].join("｜");
 const drills=[100,200,300,400,500,600,800];
 function validate(p){
   if(!HYS[p.i]||!Number.isInteger(p.q/step[p.i])||!range(p.q,step[p.i],HYS[p.i].q))return "種目の量は "+step[p.i]+HYS[p.i].u+" 単位で、最大 "+hyQ(p.i)+" です。";
   if(!drills.includes(p.m)||!Number.isInteger(p.rounds)||!range(p.rounds,2,5))return "距離と反復数を確認してください。";
   if(!Number.isInteger(p.rest)||!range(p.rest,0,900))return "セット間の休みは0〜900秒の整数で入力してください。";
   if(!range(p.load,0,500)||round(p.load)!==p.load)return "重量は0〜500kg、小数第1位までで入力してください。";
   return "";
 }
 function readOwn(l){
   if(!l||l.h!==2||l.k!=="p"||!l.n.startsWith("反復練習｜"))return null;
   const [_,kind,task,dist,rest,place,weight]=l.n.split("｜"),i=HYS.findIndex(s=>task?.startsWith(s.n+" "));
   if(i<0)return null;
   const p={i,order:kind==="ラン先"?"r":"s",m:l.m,q:parseFloat(task.slice(HYS[i].n.length+1)),rounds:+dist?.split("×")[1],rest:parseFloat(rest?.slice(4)),place:places.find(x=>x[1]===place)?.[0],load:weight==="重量未指定"?0:parseFloat(weight)};
   if(!p.place||validate(p)||!l.n.startsWith(tag(p)+"｜")||l.s.length!==p.rounds*3||
      l.s.some(([k,j,t],pos)=>k!==actions(p)[pos%3]||j!==(k==="s"?i:Math.floor(pos/3))||!range(t,.5,3599.9))||
      Math.abs(l.t-sum(l.s.map(v=>v[2])))>.05)return null;
   return p;
 }
 function grouped(l){
   const part=k=>l.s.filter(e=>e[0]===k),r=part("r"),s=part("s"),x=part("x");
   if(l.m!==1000||l.h!==1||r.length!==8||s.length!==8||![0,1,15].includes(x.length))return null;
   const pairs=HYS.map((_,i)=>({i,r:r.find(e=>e[1]===i)?.[2],s:s.find(e=>e[1]===i)?.[2]}));
   if(pairs.some(v=>!v.s||!v.r))return null;
   if(l.s.filter(e=>e[0]!=="x").some(([k,j],i)=>j!==Math.floor(i/2)||k!==(i%2?"s":"r")))return null;
   const extra=round(l.t-sum(l.s.map(v=>v[2])));
   if(extra< -1)return null;
   return {pairs,extra,zones:x.length};
 }
 const list=()=>hyLogs().filter(l=>l.d<=today()).sort((a,b)=>b.d-a.d||b.id.localeCompare(a.id));
 const type=l=>readOwn(l)?"反復練習":l.n.startsWith("切替練習｜")?"切り替え":l.n.startsWith("つなぎ測定｜")?"つなぎ":l.k==="r"?"大会":hyFull(l)?"通し練習":"練習";
 const label=l=>day(l.d)+" "+type(l)+" "+time(l.t);
 const analysis=(l,all)=>{
   const own=readOwn(l);
   if(!l)return {i:0,title:"まず基準を作る",why:"同じランと種目を2回ずつ。時間の変化が大きい部分を次の練習で見直せます。"};
   if(own)return {i:own.i,own,title:"前回の設定で再計測",why:recommend(own,l.s.map(x=>x[2])).message};
   const full=grouped(l);
   if(full){
     const prev=all.filter(a=>a.dv===l.dv&&a.k===l.k&&a.d<l.d).map(grouped).filter(a=>a&&a.zones===full.zones).slice(0,5);
     const items=full.pairs.map((x,i)=>{
       const r=median(prev.length?prev.map(y=>y.pairs[i].r):full.pairs.map(y=>y.r)),s=prev.length?median(prev.map(y=>y.pairs[i].s)):null;
       const dr=round(x.r-r),ds=s===null?0:round(x.s-s);
       return {...x,dr,ds,score:Math.max(dr,ds)};
     }).sort((a,b)=>b.score-a.score||a.i-b.i);
     const first=items[0],lead=first.score>0,byRun=first.dr>=first.ds;
     const baseline=prev.length?"過去"+prev.length+"件の各区間中央値":"今回のラン8本の中央値";
     const title=!lead?"中央値より遅い区間なし":byRun?"ラン"+(first.i+1)+"をもう一度":HYS[first.i].n+"をもう一度";
     const why=lead?baseline+"より "+diff(first.score)+"。"+(byRun?"同じ距離を繰り返して、種目前のペースがそろうか確認。":"ランを同じ距離にして、種目の所要時間が安定するか確認。"):baseline+"を上回る遅れはありません。確認したい種目を選べます。";
     return {i:first.i,title,why,items,prev:prev.length,baseline,extra:full.extra,ref:full.zones};
   }
   const activities=l.s.filter(t=>t[0]==="s"),transfer=l.n.startsWith("切替練習｜")&&l.h===2&&l.m===0&&activities.length&&l.s.length===activities.length*3&&l.s.every((e,i)=>e[0]===(i%3===1?"s":"x"));
   if(transfer){
     const moves=activities.map((v,j)=>({i:v[1],t:sum([l.s[3*j][2],l.s[3*j+2][2]])})).sort((a,b)=>b.t-a.t);
     return {i:moves[0].i,title:"移動を分けてみる",why:HYS[moves[0].i].n+"の入場・交代・退場は計 "+time(moves[0].t)+"。次はランと種目の間を別に計り、動作の準備を確認しましょう。人数や交代数で変わるため直接は比べません。"};
   }
   const i=activities[0]?.[1]??0;
   if(l.n.startsWith("つなぎ測定｜")&&l.s.map(v=>v[0]).join("")==="rxsxr")return {i,title:"同じつなぎを繰り返す",why:"前後のラン差は "+diff(l.s[4][2]-l.s[0][2])+"。次は同じ順序を繰り返して、走る時間と種目を分けてみます。"};
   return {i,title:activities.length?"選んだ種目から試す":"種目を選んで始める",why:"区間がそろわない、または合計に矛盾があるため順位は付けません。"+(activities.length?"記録の最初の種目を候補にしています。":"種目と距離は自由に変更できます。")};
 };
 function breakdown(p,values){
   return Array.from({length:p.rounds},(_,i)=>{
     const row=values.slice(i*3,i*3+3);
     return {...Object.fromEntries(actions(p).map((k,j)=>[k,row[j]])),t:sum(row)};
   });
 }
 function recommend(p,values){
   const all=breakdown(p,values),first=all[0],last=all.at(-1);
   const changes=["r","x","s"].map(k=>({k,v:round(last[k]-first[k])})).sort((a,b)=>b.v-a.v);
   const {k,v}=changes[0],name={r:"ラン",x:"移動",s:HYS[p.i].n}[k];
   const focus={r:"距離と種目量をそろえ、最初のランのペースを繰り返せるか確認。",x:"器具までの動線と準備の順を決め、移動だけを比較。",s:"重さと量をそろえ、動作の途中で止まった箇所を確認。"}[k];
   const message=v>0?name+"の最終セットが最初より "+diff(v)+"。"+focus:"最終セットはどの区間も最初と同じか短め。量を増やさず、同じ条件で再現できるか確認。";
   return {all,message,changes};
 }
 let active=null;
 function open(id="",job=null){
   if(active?.open)return;
   const d=document.createElement("dialog");active=d;d.id="hy37";d.setAttribute("aria-label","HYROX 振り返りと反復練習");document.body.appendChild(d);
   const get=k=>d.querySelector("#h37"+k),act=k=>d.querySelector('[data-h37="'+k+'"]');
   const set=(k,t)=>{const node=get(k);if(node&&node.textContent!==t)node.textContent=t};
   const note=t=>set("msg",t);
   let stage="",p,src,insight,chosen,dv,run,timer,prior,saved=false,report="";
   const paint=(title,html)=>{d.innerHTML='<header><b>'+title+'</b>'+btn("exit","閉じる")+'</header><div>'+html+'</div>';d.scrollTop=0};
   const verbs=k=>({r:"ラン",s:HYS[p.i].n,x:"移動"})[k];
   const amounts=k=>({r:"ラン "+p.m+"m",s:HYS[p.i].n+" "+p.q+HYS[p.i].u,x:"移動・準備"})[k];
   const summary=()=>actions(p).map(amounts).join(" → ");
   const history=()=>list().filter(l=>{
     if(l.dv!==dv||l.id===run?.id)return false;
     const parsed=readOwn(l);
     return parsed&&tag(parsed)===tag(p);
   });
   function home(key){
     if(key!==id)job=null;
     stage="home";delete d.dataset.live;
     const all=list(),has=key&&all.find(l=>l.id===key);
     src=key==="none"?null:has||all.find(l=>l.dv===hyDv(hyGet()))||null;
     dv=src?.dv||hyDv(hyGet());insight=analysis(src,all);chosen=insight.i;
     const title=src?hyDvName(dv)+" ／ "+type(src):"最初の反復練習";
     paint("振り返りと次の練習",
       (all.length?option("src","振り返る記録",[["","記録なしで始める"],...all.map(l=>[l.id,label(l)+" ／ "+hyDvName(l.dv)])],src?.id||""):"")+
       '<div class="h37hero"><small>'+title+'</small><strong>'+insight.title+'</strong><p>'+insight.why+'</p></div>'+
       (insight.items?'<details id="h37more"><summary>8区間の差と選定理由</summary><small>'+insight.baseline+'と比較。＋は時間が長い区間です。'+(insight.prev?"同じ部門・大会か練習か・移動の分け方が同じ過去の最大5件を採用し、別日のみを使います。":"前の記録が足りないため種目間を順位付けしません。")+'</small>'+
        (Math.abs(insight.extra)>.05?'<small>総時間と区間合計の差 '+diff(insight.extra)+' は区間へ配分していません。</small>':"")+
        insight.items.map(x=>'<div class="h37tile"><b>'+(x.i+1)+'. '+HYS[x.i].n+'</b><p>ラン '+time(x.r)+'（'+diff(x.dr)+'）<br>種目 '+time(x.s)+(insight.prev?'（'+diff(x.ds)+'）':'')+'</p>'+btn("pick","この組を試す",x.i)+'</div>').join("")+'</details>':"")+
       (insight.own?'<details><summary>この練習のセット別タイム</summary>'+graphs(insight.own,src.s.map(x=>x[2]))+'</details>':"")+
       '<div class="h37tile">'+option("pick","次に試す種目",HYS.map((s,i)=>[i,(i+1)+". "+s.n]),chosen)+'<small>同じランと1種目を繰り返して、移動も分けて測ります。</small>'+primary("setup",insight.own?"前回の設定を確認":"反復練習を組む")+'</div>'+
       (src?btn("memo43","この記録の検証ノート"):"")+
       '<small>タイム差は混雑や器具にも左右されます。種目が原因だとは判断できません。</small>'+
       '<details><summary>この練習の考え方</summary><small>ランと種目を分けて測る研究を参考に、短い反復用に設計。区間の選び方・例の距離や量はアプリ独自です。大会中の操作は想定していません。</small><a href="https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2025.1519240/full" target="_blank" rel="noopener noreferrer">Brandt ほか、2025年</a></details>');
   }
   function plan(i){
     p=insight.own?.i===i?{...insight.own}:{i,m:200,q:example[i],order:"r",rounds:2,rest:60,place:"in",load:0};
     if(job&&i!==job.station)job=null;
     if(job?.pair&&!insight.own)p.order="s";
     setup();
   }
   function setup(){
     stage="setup";delete d.dataset.live;run=null;
     const loadLabel=p.i===5?"片手の重量（kg）":p.i===1||p.i===2?"そり込みの重量（kg）":"使用重量（kg）";
     paint("反復練習を組む",
       (job?'<div class="h37tile"><small>次に試す工夫</small><b>'+esc(job.cue)+'</b></div>':'')+
       '<div class="h37hero"><small>'+hyDvName(dv)+' ／ 短縮練習</small><strong>'+HYS[p.i].n+'</strong><p id="h37summary"></p><small id="h37meters"></small></div>'+
       option("order","1セットの順序",[["r","ラン → 移動 → 種目"],["s","種目 → 移動 → ラン"]],p.order)+
       box(option("metersSel","ラン1本",drills.map(v=>[v,v+" m"]),p.m),amount("qty","種目の量（"+HYS[p.i].u+"）",p.q,step[p.i]))+
       box(option("rounds","繰り返し",[2,3,4,5].map(v=>[v,v+"セット"]),p.rounds),amount("rest","休み目安（秒）",p.rest))+
       '<details><summary>場所・重量をそろえる</summary>'+box(option("place","走る場所",places,p.place),amount("load",loadLabel,p.load,.1))+'<small>0なら重量未指定。設定が違う練習は比較対象から外します。</small></details>'+
       '<div id="h37ref"></div><p id="h37msg" role="status"></p>'+primary("start","計時を始める")+
       flex(btn("manual","手元のタイムを入力"),btn("planCopy","練習をコピー"),btn("home","種目を変える"))+
       '<small>量・重量は例です。余裕のある設定にし、移動中の入力は同伴者に任せてください。各セット後に手動で次を開始します。</small>');
     preview();
   }
   function preview(){
     for(const [k,id] of [["q","qty"],["load","load"],["rest","rest"]])p[k]=get(id).valueAsNumber;
     p.order=get("order").value;p.m=+get("metersSel").value;p.rounds=+get("rounds").value;p.place=get("place").value;
     const error=validate(p);note(error);
     for(const op of ["start","manual","planCopy"])act(op).disabled=!!error;
     set("summary",error?"量と時間を確認してください":summary());
     set("meters",error?"":p.rounds+"セット合計　ラン "+p.m*p.rounds+"m ／ 種目 "+p.q*p.rounds+HYS[p.i].u);
     prior=error?null:history()[0];
     get("ref").innerHTML=prior?'<div class="h37tile"><span class="h37tag">同じ設定の前回</span><p>'+day(prior.d)+'　実働 '+time(prior.t)+'</p><small>休憩時間を除く。路面や器具などの違いはご自身で確認してください。</small></div>':"";
   }
   function newRun(manual){
     run={id:newId(),date:today(),vals:[],rest:[],start:performance.now(),stop:null,waiting:false,manual};
     saved=false;
   }
   const orderAt=i=>actions(p)[i%3];
   const elapsed=()=>Math.max(0,((run.stop??performance.now())-run.start)/1000);
   function begin(){
     preview();if(validate(p))return;
     if(hyRun()||HYT.end||HI.run||CWT.run||SWL.run){note("ほかの計時や未保存の結果を先に確認してください。");return}
     newRun(false);live();
   }
   function live(){
     stage="live";d.dataset.live="1";
     paint("ラン × 1種目",'<div class="h37row"><b id="h37where"></b><small id="h37progressLabel"></small></div><div id="h37progress" class="h37progress"></div>'+
       '<div class="h37dial" id="h37dial"><strong id="h37phase"></strong><b id="h37clock"></b><small id="h37bench"></small></div><p id="h37next"></p><p id="h37msg" role="status"></p>'+
       primary("hit","次へ")+box(btn("pause","一時停止"),btn("undo","前の区間へ"))+'<small>移動と動作中は同伴者が操作。画面を離れると停止します。休みから自動では進みません。</small>');
     update();clearInterval(timer);timer=setInterval(tick,100);
   }
   function update(){
     const i=run.vals.length,rounds=Math.floor(i/3),paused=run.stop!==null,wait=run.waiting;
     const k=orderAt(i),next=orderAt(i+1);
     set("where",wait?"セット間の休み":(rounds+1)+" / "+p.rounds+" セット");
     set("progressLabel","完了 "+i+" / "+p.rounds*3+" 区間");
     get("progress").innerHTML=Array.from({length:p.rounds*3},(_,j)=>'<i class="'+(j<i?"done":j===i?"now":"")+'"></i>').join("");
     get("dial").dataset.kind=wait?"rest":k;
     set("phase",paused?"一時停止中":wait?"次の準備":amounts(k));
     set("next",wait?"次　"+amounts(k):i===p.rounds*3-1?"この区間で終了":i%3===2?"次　休みの目安 "+p.rest+"秒":"次　"+amounts(next));
     act("hit").textContent=wait?"次のセットを始める":i===p.rounds*3-1?"終了・振り返る":k==="x"?"移動完了 → "+verbs(next):verbs(k)+" 完了";
     act("hit").disabled=paused;act("pause").textContent=paused?"再開":"一時停止";act("undo").disabled=!i||paused;
     tick();
   }
   function tick(){
     if(stage!=="live")return;
     const t=elapsed(),i=run.vals.length;
     set("clock",time(t));
     if(run.waiting)set("bench",t<p.rest?"目安まで "+time(p.rest-t):"準備が整ったら次へ");
     else{
       const baseline=i>=3?run.vals[i-3]:prior?.s[i]?.[2];
       set("bench",baseline?(i>=3?"直前の同区間 ":"前回の同区間 ")+time(baseline)+" ／ 差 "+diff(t-baseline):"実働合計 "+time(sum(run.vals)+t));
     }
   }
   function pause(){
     if(run.stop===null)run.stop=performance.now();
     else{run.start+=performance.now()-run.stop;run.stop=null}
     note("");update();
   }
   function hit(){
     if(run.stop!==null)return;
     const t=round(elapsed());
     if(t<.5){note("連続タップを防ぎました。");return}
     if(t>3599.9){note("区間が60分以上です。時間を確認してください。");return}
     note("");
     if(run.waiting){run.rest.push(t);run.waiting=false}
     else{
       run.vals.push(t);
       if(run.vals.length===p.rounds*3){result();return}
       run.waiting=run.vals.length%3===0;
     }
     run.start=performance.now();update();
   }
   function undo(){
     if(!run.vals.length||run.stop!==null)return;
     if(!run.waiting&&run.vals.length%3===0){
       run.start-=run.rest.pop()*1000;run.waiting=true;
     }else{
       run.start-=run.vals.pop()*1000;run.waiting=false;
     }
     update();note("直前の区間に戻り、経過をつなげました。");
   }
   function manual(fresh){
     if(fresh){
       preview();if(validate(p))return;
       newRun(true);
     }
     stage="manual";delete d.dataset.live;
     paint(fresh?"タイムを入力":"区間タイムの確認",
       '<p>'+summary()+'</p><small>移動も区別して入力します。秒、または分:秒で小数第1位まで。分からない区間は0で埋めないでください。</small>'+
       '<label>練習した日<input id="h37date" type="date" value="'+day(run.date)+'" min="'+day(18000)+'" max="'+day(today())+'"></label>'+
       Array.from({length:p.rounds},(_,j)=>'<div class="h37tile"><b>'+(j+1)+'セット目</b><div class="h37triple">'+actions(p).map((k,i)=>{
         const n=j*3+i;
         return '<label>'+(k==="s"?"種目":verbs(k))+'<input type="text" inputmode="decimal" autocomplete="off" id="h37t'+n+'" value="'+(run.vals[n]!=null?String(run.vals[n]):"")+'" placeholder="秒" maxlength="9"></label>';
       }).join("")+'</div><small id="h37row'+j+'"></small></div>').join("")+
       '<p role="status" id="h37msg"></p>'+primary("review","振り返りを見る")+btn("cancel",fresh?"設定に戻る":"変更をやめる"));
     readTime(false);
   }
   function parse(s){
     const m=s.normalize("NFKC").trim().match(/^(?:(\d{1,2}):([0-5]\d)|(\d{1,4}))(?:\.(\d))?$/);
     return m?60*(+m[1]||0)+Number(m[2]||m[3])+(+m[4]||0)/10:NaN;
   }
   function readTime(commit){
     const date=Date.parse(get("date").value+"T00:00:00Z")/864e5;
     const values=Array.from({length:p.rounds*3},(_,i)=>parse(get("t"+i).value));
     for(let j=0;j<p.rounds;j++){
       const a=values.slice(j*3,j*3+3);
       set("row"+j,a.every(x=>range(x,.5,3599.9))?"セット合計 "+time(sum(a)):"");
     }
     const bad=values.findIndex(v=>!range(v,.5,3599.9));
     if(!commit){note("");return}
     if(!Number.isInteger(date)||!range(date,18000,today())){note("練習した日を確認してください。");return}
     if(bad>=0){note((1+Math.floor(bad/3))+"セット目の"+verbs(orderAt(bad))+"を0.5秒以上60分未満で入力してください。");get("t"+bad).focus();return}
     if(sum(values)>36000){note("計10時間以内で入力してください。");return}
     run.date=date;run.vals=values;result();
   }
   function graphs(cfg,values){
     const a=breakdown(cfg,values),mx=Math.max(...a.map(x=>x.t));
     return '<small>緑 ラン ／ 灰 移動 ／ 黄 種目</small>'+a.map((x,j)=>'<div class="h37slot"><small>'+(j+1)+'本目</small><div class="h37bars" role="img" aria-label="ラン '+time(x.r)+' 移動 '+time(x.x)+' 種目 '+time(x.s)+'">'+["r","x","s"].map(k=>'<i style="width:'+100*x[k]/mx+'%"></i>').join("")+'</div><b>'+time(x.t)+'</b></div>').join("")+
     '<details><summary>全区間の実績とランの換算</summary>'+a.map((x,i)=>'<p><b>'+(i+1)+'セット　'+time(x.t)+'</b><br>ラン '+time(x.r)+'　換算 '+time(x.r*1000/cfg.m)+' / km<br>移動 '+time(x.x)+'　種目 '+time(x.s)+'</p>').join("")+'</details>';
   }
   function result(){
     clearInterval(timer);delete d.dataset.live;stage="result";
     const {all,changes,message}=recommend(p,run.vals),total=sum(run.vals),a=history().find(l=>l.d<=run.date);
     const best=Math.min(...all.map(x=>x.t)),spread=Math.max(...all.map(x=>x.t))-best;
     const breakTime=run.rest.length?run.rest.map(time).join(" ／ "):"未計測";
     const cmp=a?breakdown(p,a.s.map(x=>x[2])):null;
     const comparison=cmp?'<div class="h37tile"><span class="h37tag">同じ入力設定 ／ '+day(a.d)+'</span><p><b>実働合計 '+diff(total-a.t)+'</b></p>'+["r","s","x"].map(k=>'<p>'+verbs(k)+'　'+diff(sum(all.map(v=>v[k]))-sum(cmp.map(v=>v[k])))+'</p>').join("")+'<small>休みの実績や器具が違う場合は単純比較できません。</small></div>':"";
     report=[tag(p),"実働 "+time(total)+" ／ 休み "+breakTime,...all.map((x,j)=>(j+1)+"セット　ラン "+time(x.r)+" ／ 移動 "+time(x.x)+" ／ 種目 "+time(x.s)),message,...(a?["同じ入力設定の前回比 "+diff(total-a.t)]:[])].join("\n");
     paint("反復の振り返り",'<div class="h37hero"><small>実働（セット間の休みを除く）</small><strong>'+time(total)+'</strong><p>'+message+'</p></div>'+
       '<div class="h37tile">'+graphs(p,run.vals)+'<small>最速と最遅のセット差 '+diff(spread)+' ／ 休み '+breakTime+'</small></div>'+
       '<details><summary>最終セットと最初の差</summary>'+changes.map(x=>'<p>'+verbs(x.k)+'　'+diff(x.v)+'</p>').join("")+'<small>＋は所要時間が長くなった区間です。差だけで原因は特定できません。</small></details>'+
       comparison+'<p role="status" id="h37msg"></p>'+primary("save","練習として保存")+
       flex(btn("correct","時間を修正"),btn("copy","内訳をコピー"),btn("next","次回の設定へ"))+
       '<small>短縮練習のため公式タイム・自己ベストには入りません。</small>');
   }
   function save(){
     if(saved)return;
     const noteText=tag(p)+"｜実休み "+(run.rest.length?run.rest.map(v=>v+"秒").join("/"):"未計測")+"（休み除外）";
     const l={id:run.id,d:run.date,k:"p",dv,m:p.m,h:2,g:"",n:noteText,t:sum(run.vals),s:run.vals.map((t,i)=>[orderAt(i),orderAt(i)==="s"?p.i:Math.floor(i/3),t])};
     if(!readOwn(cleanHy(l))){note("合計時間と区間数を確認してください。");return}
     const xs=hyLogs();
     if(xs.some(x=>x.id===l.id)){note("登録済みの記録があります。");return}
     if(!hySave([...xs,l])){note(NOSAVE);return}
     saved=true;act("save").disabled=act("correct").disabled=true;act("save").textContent="保存済み";
     if(run.date===today())markDay();
     note("練習を保存しました。「はかる」の履歴から振り返れます。");
     if(job?.id)act("save").insertAdjacentHTML("afterend",primary("link43","検証ノートへ手応えを残す"));
     if(location.hash==="#hytime"&&!hyRun()&&!HYT.end&&!HYT.add&&$("hyBox"))hyDraw();
   }
   function leave(){
     if(stage==="live"){
       if(run.stop===null)pause();
       if(!confirm("練習を中止して計測途中の結果を破棄しますか？")){note("一時停止中です。再開を押すと練習に戻れます。");return}
     }
     if((stage==="result"||stage==="manual")&&!saved&&!confirm("未保存の結果を閉じますか？"))return;
     clearInterval(timer);d.close();
   }
   d.oninput=e=>{
     if(stage==="setup")preview();
     if(stage==="manual")readTime(false);
   };
   d.onchange=e=>{
     if(e.target===get("src"))home(e.target.value||"none");
     if(e.target===get("pick")){chosen=+e.target.value;act("setup").textContent=insight.own?.i===chosen?"前回の設定を確認":"反復練習を組む"}
   };
   d.onclick=e=>{
     const b=e.target.closest("[data-h37]");if(!b||b.disabled)return;
     const op=b.dataset.h37;
     if(op==="exit")return leave();
     if(op==="memo43"&&src){d.close();window.hy43.open(src.id);return}
     if(op==="link43"&&saved&&job){d.close();window.hy43.open(src.id,job.id,run.id);return}
     if(op==="home")return home(src?.id||"none");
     if(op==="pick")return plan(+b.dataset.h37n);
     if(op==="setup")return plan(chosen);
     if(op==="start")return begin();
     if(op==="manual")return manual(true);
     if(op==="review")return readTime(true);
     if(op==="cancel"){if(run.vals.length)return result();if(confirm("入力途中のタイムを破棄しますか？"))setup();return}
     if(op==="planCopy"){copyText(tag(p)+"\n"+summary()+" × "+p.rounds+"セット",b);return}
     if(op==="hit")return hit();
     if(op==="pause")return pause();
     if(op==="undo")return undo();
     if(op==="save")return save();
     if(op==="copy"){copyText(report,b);return}
     if(op==="correct"&&!saved)return manual(false);
     if(op==="next"&&(saved||confirm("未保存の結果を破棄して設定へ進みますか？")))setup();
   };
   const hidden=()=>{if(document.hidden&&stage==="live"&&run.stop===null){pause();note("画面が隠れたため一時停止しました。")}};
   document.addEventListener("visibilitychange",hidden);
   d.addEventListener("cancel",e=>{e.preventDefault();leave()});
   d.addEventListener("close",()=>{clearInterval(timer);document.removeEventListener("visibilitychange",hidden);d.remove();if(active===d)active=null},{once:true});
   home(id);
   if(job&&src?.id===id&&Number.isInteger(job.station)&&HYS[job.station])plan(job.station);
   d.showModal();
 }
 document.addEventListener("click",e=>{const b=e.target.closest("[data-hy37]");if(b)open(b.dataset.hy37)});
 return {entry,open,readOwn};
})();

// HYROXの記録を読み取り、次に試したい一つの工夫と、その後の実践を結ぶ。
// タイム・自己ベスト・従来のメモには書き込まず、参照先が消えたら差を出さない。
window.hy43=(()=>{
 const KEY='mp-hy-review43-v1';
 const tags=['ペース配分','区切り方','動作の再現','移動と準備','交代の合図','計測方法','その他'];
 const states=['次に試す','続けたい工夫','保留'];
 const verdict=['試せなかった','手応えあり','もう一度確認','見直したい'];
 const rounded=s=>Math.round(s*10)/10;
 const sum=a=>rounded(a.reduce((s,x)=>s+x,0));
 const span=s=>{const n=Math.round(s*10);return hyC(Math.floor(n/10))+'.'+n%10};
 const change=x=>(rounded(x)<0?'−':rounded(x)>0?'＋':'±')+Math.abs(x).toFixed(1)+'秒';
 const day=d=>new Date(d*864e5).toISOString().slice(0,10);
 const gap=d=>d?d<today()?'予定から '+(today()-d)+'日':d===today()?'今日試す':day(d)+' 予定':'日付未定';
 const goodDay=d=>Number.isInteger(d)&&d>=18000&&d<=40000;
 const idOK=id=>typeof id==='string'&&/^[a-z0-9]{6,20}$/.test(id);
 const idx=(a,n)=>Number.isInteger(n)&&n>=0&&n<a.length;
 const textOK=(x,max)=>typeof x==='string'&&x.length<=max;
 const ref=x=>({id:x.id,d:x.d,t:x.t});
 const recordOK=v=>v&&idOK(v.id)&&goodDay(v.d)&&Number.isFinite(v.t)&&v.t>=1&&v.t<=36000;
 const find=(xs,v)=>xs.find(l=>l.id===v.id&&l.d===v.d&&l.t===v.t);
 const valid=p=>p&&idOK(p.id)&&recordOK(p.base)&&typeof p.metric==='string'&&/^[a-z0-9]{1,12}$/.test(p.metric)&&
   (p.station===null||idx(HYS,p.station))&&idx(tags,p.tag)&&idx(states,p.state)&&textOK(p.note,120)&&textOK(p.cue,100)&&p.cue.trim()&&
   (p.when===null||goodDay(p.when)&&p.when>=p.base.d)&&Array.isArray(p.tests)&&
   p.tests.every(t=>t&&recordOK(t.log)&&t.log.id!==p.base.id&&t.log.d>=p.base.d&&idx(verdict,t.result)&&typeof t.same==='boolean'&&textOK(t.memo,140))&&
   new Set(p.tests.map(t=>t.log.id)).size===p.tests.length;
 function source(){
  try{
   const raw=localStorage.getItem(KEY),a=raw===null?[]:JSON.parse(raw);
   if(!Array.isArray(a)||!a.every(valid)||new Set(a.map(p=>p.id)).size!==a.length)return null;
   return {raw,a};
  }catch{return null}
 }
 const logs=()=>hyLogs().filter(x=>x.d<=today()).sort((x,y)=>y.d-x.d||y.id.localeCompare(x.id));
 const own=l=>window.hy37.readOwn(l);
 const title=l=>l.team40?l.team40.size+'人交代':l.k==='r'?'大会':own(l)?'反復':hyFull(l)?'通し練習':l.n.startsWith('つなぎ測定｜')?'つなぎ':l.g?'メニュー実施':'練習';
 const label=l=>day(l.d)+'　'+title(l)+' '+span(l.t)+'　'+hyDvName(l.dv);
 const logCard=l=>'<small>'+esc(label(l))+'</small>';
 function focusList(l){
  if(!l)return [];
  const all=[{key:'all',label:l.g&&!l.s.length?'記録した時間':'全体',v:l.t,i:null,kind:'all',group:'全体'}];
  const delta=rounded(l.t-sum(l.s.map(x=>x[2])));
  if(delta<-.05||!l.s.length)return all;
  const only=k=>l.s.filter(x=>x[0]===k);
  const runs=only('r'),stations=only('s'),moves=only('x');
  const after=[],work=[],xs=[],rs=[];
  const reps=own(l);
  if(reps||l.team40){
   const station=reps?.i??null;
   if(reps){
    for(const [list,name,key] of [[runs,'ラン','r'],[stations,HYS[station].n,'s'],[moves,'移動','x']]){
     const values=list.map(x=>x[2]);
     all.push({key:'sum'+key,label:name+' 計',v:sum(values),group:'まとめ',kind:key,i:station});
     all.push({key:'gap'+key,label:name+' 最長と最短の差',v:rounded(Math.max(...values)-Math.min(...values)),group:'ばらつき',kind:key,i:station});
    }
   }else{
    let j=0;
    for(const [n,row] of l.team40.rows.entries()){
     const start=j++,names=HYS[row.i].n;
     const swaps=[],weights=[];
     row.parts.forEach((item,i)=>{
      if(i)swaps.push(l.team40.hit[j++]);
      const v=l.team40.hit[j++];
      weights.push(v);
      work.push({key:'leg'+n+'a'+i,label:(n+1)+'. '+names+' '+item[0]+' '+item[1]+HYS[row.i].u+'（'+(i+1)+'枠目）',v,i:row.i,kind:'s',group:'担当別'});
     });
     if(swaps.length)xs.push({key:'sw'+n,label:(n+1)+'. '+names+' 交代計',v:sum(swaps),i:row.i,kind:'team',group:'交代'});
     after.push({key:'e'+n,label:(n+1)+'. '+names+' 入場〜退場',v:sum(l.team40.hit.slice(start,j+1)),i:row.i,kind:'team',group:'種目別'});
     j++;
    }
    return all.concat(xs,after,work);
   }
  }
  if(moves.length>1)all.push({key:'mov',label:'移動の合計',v:sum(moves.map(a=>a[2])),i:reps?.i??null,kind:'x',group:'まとめ'});
  for(const [j,[k,i,v]] of l.s.entries()){
   const n=reps?(Math.floor(j/3)+1)+'本目 ':'';
   const next=l.s.slice(j+1).find(x=>x[0]!=='x'),prior=l.s.slice(0,j).reverse().find(x=>x[0]!=='x');
   if(k==='s'){
    const name=n+HYS[i].n;
    work.push({key:'s'+j,label:name,v,i,kind:'s',group:'種目'});
    // 未入力のランや、セット間の休みを飛び越えて前後のタイムを結ばない。
    const adjacent=next?.[0]==='r'&&l.m>0&&
      (l.k!=='r'||i<7&&next[1]===i+1)&&(!reps||Math.floor(j/3)===Math.floor(l.s.indexOf(next)/3));
    if(adjacent){
     const r=l.s.indexOf(next),val=rounded(v+next[2]);
     after.push({key:'w'+j,label:name+' ＋ 次のラン',v:val,i,kind:'pair',group:'種目から次のランへ',pair:[v,l.s[r][2]]});
    }
   }else if(k==='r'){
    const num=runs.indexOf(l.s[j])+1;
    rs.push({key:'r'+j,label:'ラン '+num+(l.m?'（'+l.m+'m）':''),v,i:reps?.i??(next?.[0]==='s'?next[1]:prior?.[0]==='s'?prior[1]:null),kind:'r',group:'ラン'});
   }else{
    const moveName=moves.length===1&&l.k==='r'?'移動合計':(moves.indexOf(l.s[j])+1)+'回目の移動';
    xs.push({key:'x'+j,label:n+moveName,v,i:reps?.i??(next?.[0]==='s'?next[1]:prior?.[0]==='s'?prior[1]:null),kind:'x',group:'移動'});
   }
  }
  return all.concat(after,work,rs,xs);
 }
 const focus=(l,key)=>focusList(l).find(m=>m.key===key);
 function mismatch(a,b,key){
  if(!a||!b)return '元の記録または実践記録が見つかりません。';
  if(a.k!==b.k)return '大会と練習が異なります。';
  if(a.dv!==b.dv)return '部門の設定が異なります。';
  if(a.m!==b.m||a.h!==b.h)return 'ラン距離または種目の量の設定が異なります。';
  if(a.g||b.g)return '練習メニューの実施時間にはタイム差を出しません。';
  const team=x=>x.team40?JSON.stringify([x.team40.size,x.team40.rows]):'';
  if(team(a)!==team(b))return '人数・分担・順番が一致しません。';
  const pa=own(a),pb=own(b);
  if(pa||pb){
   if(!pa||!pb||JSON.stringify(pa)!==JSON.stringify(pb))return '反復の設定が異なります。距離・場所・重量や休みを確認してください。';
  }else if(a.h===2&&!a.team40){
   if(!a.n.startsWith('つなぎ測定｜')||a.n!==b.n)return '短縮した量や手順を確認できません。';
  }
  const shape=l=>JSON.stringify(l.s.map(r=>r.slice(0,2)));
  if(shape(a)!==shape(b))return '区間数・順番・移動の記録方法が違います。';
  if([a,b].some(l=>l.s.length&&sum(l.s.map(x=>x[2]))>l.t+.05))return '区間合計が記録時間を超えています。';
  if(!focus(a,key)||!focus(b,key))return '指定した区間を確認できません。';
  if(!a.s.length&&a.k!=='r')return '練習の内容を確認できません。';
  return '';
 }
 const presets={
   all:['流れを決める','開始前に動く順番を声に出し、迷ったところを控える'],
   x:['動線を確認','器具を置く場所と出口を先に見て、迷わず切り替えられたか確認する'],
   s:['区切りを決める','動作を区切る場所を先に決め、予定どおり動けたか記録する'],
   r:['ペースを確認','同じ距離で前半・後半の通過を見て、ペースが変わる場所を控える'],
   pair:['つなぎを確認','種目を終える前に次の走り出しを意識し、種目と次のランをセットで確認する'],
   team:['合図を統一','交代直前に同じ短い言葉で合図して、次の人が迷わなかったか確認する']
 };
 const button=(act,t,cls='',more='')=>'<button type="button" data-h43="'+act+'" class="'+cls+'" '+more+'>'+esc(t)+'</button>';
 const field=(k,t,v,max,placeholder='')=>`<label>${t}<textarea rows="2" maxlength="${max}" id="h43${k}" placeholder="${esc(placeholder)}">${esc(v)}</textarea></label>`;
 const options=(a,n)=>a.map((t,i)=>'<option value="'+i+'"'+(i===n?' selected':'')+'>'+esc(t)+'</option>').join('');
 const choices=(arr,id)=>arr.map(l=>'<option value="'+l.id+'"'+(l.id===id?' selected':'')+'>'+esc(label(l))+'</option>').join('');
 const marker=n=>'<span class="badge43">'+esc(n)+'</span>';
 const two=(...x)=>'<div class="row43">'+x.join('')+'</div>';
 const enabled=(s,t)=>button(s,t,'go43');
 const css=document.createElement('style');
 css.textContent=`
 .hy43entry{display:flex;justify-content:space-between;gap:9px;background:#163741;color:white;width:100%;border-radius:16px;align-items:center;padding:13px 15px;min-height:58px;border:0;text-align:left;font:720 16px/1.45 system-ui;cursor:pointer;margin:8px 0}
 .hy43entry small{display:block;color:#c0ebca;font-size:13px;font-weight:570;margin-top:2px}
 .hy43entry strong{flex:none;color:#162f33;background:#dcf897;border-radius:10px;padding:7px 9px;font-size:13px}
 #hy43{max-height:96dvh;width:min(100%,560px);background:#f4f5f1;overscroll-behavior:contain;color:#142d34;border:0;border-radius:20px;margin:auto;padding:0;font:15px/1.52 system-ui;font-variant-numeric:tabular-nums;overflow:auto;overflow-wrap:anywhere}
 #hy43::backdrop{background:#0b161f87}
 #hy43,#hy43 *{box-sizing:border-box}
 #hy43 header{display:flex;gap:10px;justify-content:space-between;align-items:center;padding:10px 14px;background:inherit;font-size:17px;position:sticky;z-index:2;top:0}
 #hy43 main{display:block;padding:0 14px calc(16px + env(safe-area-inset-bottom,0px))}
 #hy43 :is(button,input,textarea,select){font:650 16px/1.4 system-ui;color:#17353b;background:white;border:1px solid #bfcfcc;min-height:44px;border-radius:11px;padding:8px 9px;min-width:0;max-width:100%}
 #hy43 :is(input,select,textarea){display:block;width:100%;margin:3px 0;font-weight:500}
 #hy43 input[type=date]{appearance:none}
 #hy43 textarea{resize:vertical}
 #hy43 button{font-size:14px;cursor:pointer}
 #hy43 button:disabled{opacity:.49;cursor:default}
 #hy43 button.go43{background:#15514a;color:white;border:0;font-size:16px;min-height:51px;width:100%;margin:7px 0}
 #hy43 button.wide43{width:100%;margin:7px 0}
 #hy43 label{display:block;font-size:14px;font-weight:675;margin:11px 0;min-width:0}
 #hy43 .check43{display:flex;align-items:center;gap:9px;background:#e3eee9;color:#183e39;border-radius:11px;padding:9px 11px;cursor:pointer}
 #hy43 .check43 input{flex:none;min-height:20px;width:22px;height:22px;accent-color:#125048}
 #hy43 small{display:block;color:#496569;font-size:13px;line-height:1.58;margin:3px 0}
 #hy43 b{line-height:1.45}
 #hy43 p{font-size:15px;line-height:1.55;margin:6px 0;white-space:pre-line}
 #hy43 .well43{border-radius:15px;padding:12px 13px;background:#fff;margin:10px 0}
 #hy43 .hero43{border-radius:16px;padding:15px;background:linear-gradient(129deg,#103c40,#142635);color:#fff;margin:4px 0 10px}
 #hy43 .hero43 small{color:#c5e5df}
 #hy43 .hero43 strong{color:#e0ffa7;font-size:21px;line-height:1.4;margin:8px 0;display:block}
 #hy43 .row43{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:7px 0;align-items:stretch}
 #hy43 .row43>*{min-width:0}
 #hy43 .row43 label{margin:2px 0}
 #hy43 .tagline43{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:space-between;font-size:14px}
 #hy43 .badge43{display:inline-block;padding:3px 9px;border-radius:8px;font:700 13px system-ui;color:#17423c;background:#def2df;margin:3px 0}
 #hy43 .hero43 .badge43{background:#d4f698}
 #hy43 .warn43{display:block;padding:9px 11px;background:#fff0d6;color:#74421c;border-radius:11px;font-size:14px;margin:6px 0}
 #hy43 details{padding:5px 0;border-top:1px solid #d0dbd9}
 #hy43 details summary{cursor:pointer;padding:9px 0;min-height:41px;font-weight:670;font-size:14px}
 #hy43 .stats43 div{padding:10px 8px;border-radius:10px;background:#eaf3f1;color:#154340}
 #hy43 .stats43 b{display:block;font-size:18px}
 #hy43 .strip43{display:flex;height:10px;gap:3px;border-radius:8px;overflow:hidden;margin:11px 0 6px}
 #hy43 .strip43 i{background:#18a891}
 #hy43 .strip43 i+i{background:#f1bc48}
 #hy43 #h43Msg{font-weight:660;color:#943d1c;margin:7px 0;font-size:14px;scroll-margin-top:90px}
 #hy43 #h43Msg:empty,#hy43 [hidden]{display:none!important}
 #hy43 .block43{display:flex;flex-wrap:wrap;gap:5px;margin:7px 0}
 #hy43 .block43 button{flex:auto;padding:6px 7px;font-size:14px}
 #hy43 button[aria-pressed="true"]{background:#163c42;color:white;border-color:#163c42}
 #hy43 .muted43{font-size:13px}
 #hy43 .graph43{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px;align-items:center;margin:5px 0;font-size:13px}
 #hy43 .graph43 i{height:11px;display:block;border-radius:7px;background:#1b8076}
 #hy43 .graph43:first-of-type i{background:#698389}
 #hy43 button:focus-visible{outline:3px solid #ba8d1b;outline-offset:2px}
 @media(max-width:350px){#hy43 main{padding-inline:10px}#hy43 .hero43{padding:12px}#hy43 .well43{padding:11px}#hy43 .row43 button{padding-inline:5px;font-size:14px}}
 `;
 document.head.appendChild(css);
 function entry(){
  const store=source(),pending=store?.a.filter(p=>p.state===0)||[],queued=pending.length;
  const planned=pending.filter(p=>p.when!==null).sort((a,b)=>a.when-b.when)[0];
  const subtitle=planned?gap(planned.when)+' ／ '+tags[planned.tag]:'変えることを一つ決め、次の記録で確かめる';
  return '<button type="button" class="hy43entry" data-hy43=""><span>次回の検証ノート<small>'+subtitle+'</small></span><strong>'+(queued?queued+'件':'開く')+' ›</strong></button>';
 }
 let active=null;
 function open(id='',planId='',afterId=''){
  if(active?.open)return;
  const d=document.createElement('dialog');active=d;
  d.id='hy43';d.setAttribute('aria-label','HYROX 次回の検証ノート');document.body.appendChild(d);
  const q=k=>d.querySelector('#h43'+k),action=k=>d.querySelector('[data-h43="'+k+'"]');
  let bank=source(),all=logs(),page='home',card=null,dirty=false,undo=null,focusLog=id,filter=-1,phrase='',editTry=-1;
  const draw=(heading,html)=>{
   d.innerHTML='<header><b>'+esc(heading)+'</b>'+button('close','閉じる')+'</header><main><div role="status" id="h43Msg"></div>'+html+'</main>';d.scrollTop=0;dirty=false;
  };
  const alert43=t=>{q('Msg').textContent=t;q('Msg').scrollIntoView({block:'nearest'})};
  const allow=()=>!dirty||confirm('入力途中の内容を破棄しますか？');
  const leave=()=>{if(allow())d.close()};
  const footer=()=>'<small>この端末の検証用メモです。計時結果や自己ベストは変更しません。ストーリーに載せたり、外部へ送ったりしません。</small>';
  const noteSource=()=>all.find(l=>l.id===focusLog);
  const byId=k=>bank.a.find(x=>x.id===k);
  const undoBtn=()=>undo?button('undo','直前の保存・削除を戻す','wide43'):'';
  const fresh=()=>{
   const latest=source();
   if(!latest||latest.raw!==bank.raw){alert43('別の画面でノートが変わりました。閉じて開き直してください。');return false}
   return true;
  };
  function store(next,back=true){
   if(!fresh())return false;
   if(!next.every(valid)){alert43('項目と日付を確認してください。');return false}
   if(!keep(KEY,next)){alert43(NOSAVE);return false}
   undo=back?bank.a:null;
   bank=source();dirty=false;
   return !!bank;
  }
  function commit(p,text){
   if(store([p,...bank.a.filter(x=>x.id!==p.id)])){
    card=byId(p.id);detail();alert43(text);
   }
  }
  function desk(){
   page='home';card=null;all=logs();
   if(!bank){draw('次回の検証ノート','<p>保存済みノートを読み取れないため、上書きを止めています。HYROXの計時記録はそのままです。</p>');return}
   if(!all.length&&!bank.a.length){
    draw('次回の検証ノート','<div class="hero43"><small>まだ記録がありません</small><strong>練習を記録して、次に試す工夫を決める</strong><p>大会や練習の結果を保存すると、区間を選んで後日の記録と結びつけられます。</p></div>'+
     '<div class="well43"><b>たとえば、次のランまで意識する</b><p>スキーエルゴの区間と次のラン。切り替えを変えた日は、両方の合計がどう変わったかを確認できます。</p></div>'+
     enabled('first','ランと1種目の反復練習へ')+button('firstRace','大会の結果を入力する','wide43')+footer());return;
   }
   const current=noteSource(),items=bank.a;
   draw('次回の検証ノート',
    (current?'<div class="well43"><b>この記録のノート</b>'+logCard(current)+button('all','すべての記録へ')+'</div>':'')+
    (all.length?enabled('new',current?'この記録から工夫を残す':'＋ 記録から工夫を残す'):'')+
    (items.length?'<div class="block43">'+['すべて',...states].map((n,i)=>button('filter:'+i,n,'','aria-pressed="'+(filter===i-1)+'"')).join('')+'</div><input id="h43Search" maxlength="60" type="search" aria-label="検証ノートを検索" placeholder="種目・工夫・メモで探す" value="'+esc(phrase)+'">':'')+
    '<div id="h43List"></div>'+undoBtn()+footer());
   index();
  }
  function index(){
   const normal=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'');
   const list=bank.a.filter(x=>(filter===-1||x.state===filter)&&(!noteSource()||x.base.id===focusLog||x.tests.some(t=>t.log.id===focusLog))).map(x=>({x,a:find(all,x.base)})).filter(({x,a})=>{
    const m=focus(a,x.metric);
    return normal([x.cue,x.note,tags[x.tag],m?.label,HYS[x.station]?.n,...x.tests.map(t=>t.memo)].join(' ')).includes(normal(phrase));
   }).sort((a,b)=>a.x.state-b.x.state||((a.x.when??Infinity)-(b.x.when??Infinity)));
   q('List').innerHTML=list.map(({x,a})=>{
    const m=focus(a,x.metric);
    return `<div class="well43"><div class="tagline43">${marker(states[x.state])}<small>${x.state===0?gap(x.when):day(x.base.d)}</small></div>
      <small>${esc(m?.label||'元の記録なし')} ／ ${tags[x.tag]}</small><b>${esc(x.cue)}</b>
      <small>実践 ${x.tests.length}回${x.tests.length?' ・ 直近 '+verdict[x.tests[0].result]:''}</small>
      <div class="row43">${button('show:'+x.id,'詳しく見る')+(a?button('check:'+x.id,'実践を記録'):button('erase:'+x.id,'削除'))}</div></div>`;
   }).join('')||'<p>該当するノートはありません。</p>';
  }
  function metricCard(l,m){
   if(!m)return '<span class="warn43">区間情報を確認できません。</span>';
   const delta=rounded(l.t-sum(l.s.map(y=>y[2])));
   return `<div class="hero43">${logCard(l)}<strong>${esc(m.label)}　${span(m.v)}</strong>${m.pair?
      '<div class="strip43" aria-hidden="true"><i style="flex:'+m.pair[0]+'"></i><i style="flex:'+m.pair[1]+'"></i></div><small>緑 種目 '+span(m.pair[0])+' ／ 黄 次のラン '+span(m.pair[1])+'</small><small>移動は含みません。</small>':
      !l.s.length?'<small>区間の入力がないため全体だけを表示します。</small>':''}
      ${l.s.length&&delta!==0?'<small>合計と区間の差 '+change(delta)+'。差は区間に配分しません。</small>':''}</div>`;
  }
  const selected=()=>all.find(l=>l.id===q('From').value);
  function form(edit=null,clone=false){
   if(!all.length)return desk();
   page='form';card=edit;
   const base=edit?find(all,edit.base):noteSource()||all[0];
   if(!base)return desk();
   const fixed=edit&&!clone&&edit.tests.length;
   draw(clone?'別の工夫を試す':edit?'ノートを編集':'次に一つだけ変える',
    '<label>元の大会・練習<select id="h43From" '+(edit?'disabled':'')+'>'+choices(all,base.id)+'</select></label>'+
    '<label>確かめる区間<select id="h43Metric" '+(fixed?'disabled':'')+'></select></label><div id="h43Preview"></div>'+
    '<label>見直したいこと<select id="h43Tag" '+(fixed?'disabled':'')+'>'+options(tags,edit?.tag??0)+'</select></label>'+
    field('Note','実際に起きたこと（任意）',edit?.note||'',120,'例　切り替えの直前に足が止まった')+
    field('Cue','次に試す工夫',clone?'':edit?.cue||'',100,'一つだけ、次に確かめられること')+
    (fixed?'<small>実践済みの工夫と区間は変更しません。別案は詳細から追加できます。</small>':button('sample','例文を入れる','wide43'))+
    '<details id="h43Plan"><summary>次回の予定日・反復する種目</summary><label>予定日（任意）<input type="date" id="h43When" max="'+day(40000)+'" value="'+(edit?.when&&!clone?day(edit.when):'')+'"></label>'+
    '<label>反復練習に使う種目<select id="h43Station"><option value="">指定しない</option>'+options(HYS.map(s=>s.n),-1)+'</select></label><small>予定の目印として使います。通知や自動開始はありません。</small></details>'+
    enabled('keep','この工夫を保存')+button('cancel','戻る','wide43'));
   if(fixed)q('Cue').readOnly=true;
   q('From').dataset.clone=clone?'1':'0';
   loadMetrics(edit?.metric||'all');
   if(edit)q('Station').value=edit.station??'';
   else propose();
  }
  function loadMetrics(key){
   const l=selected(),opts=focusList(l);
   const names=[...new Set(opts.map(m=>m.group))];
   q('Metric').innerHTML=names.map(n=>'<optgroup label="'+esc(n)+'">'+opts.filter(m=>m.group===n).map(m=>'<option value="'+m.key+'">'+esc(m.label)+'</option>').join('')+'</optgroup>').join('');
   q('Metric').value=opts.some(m=>m.key===key)?key:'all';
   q('When').min=day(l.d);preview();
  }
  const selectedMetric=()=>focus(selected(),q('Metric').value);
  function preview(){
   const l=selected(),m=selectedMetric();
   q('Preview').innerHTML=metricCard(l,m);
   if(action('sample'))action('sample').textContent='例文を入れる ／ '+presets[m.kind][0];
  }
  function propose(){
   const m=selectedMetric();
   q('Station').value=m.i??'';
   q('Tag').value=({r:0,s:1,x:3,team:4,pair:0,all:6})[m.kind];
  }
  function keepForm(){
   const base=selected(),m=selectedMetric(),cue=q('Cue').value.trim(),when=q('When'),copy=q('From').dataset.clone==='1';
   const next=when.value?Date.parse(when.value+'T00:00:00Z')/864e5:null;
   if(!cue){alert43('次に試す工夫を一つ入れてください。');q('Cue').focus();return}
   if(!when.checkValidity()||next!==null&&(!goodDay(next)||next<base.d)){q('Plan').open=true;alert43('予定日は元の記録の日以降で入力してください。');return}
   const original=card&&!copy?card:null;
   if(!m||JSON.stringify(find(logs(),base))!==JSON.stringify(base)){alert43('元の記録が変わりました。開き直してください。');return}
   const station=q('Station').value===''?null:+q('Station').value;
   const p={id:original?.id||newId(),base:ref(base),metric:m.key,tag:+q('Tag').value,note:q('Note').value.trim(),cue,when:next,station,state:original?.state||0,tests:original?.tests||[]};
   if(original?.tests.length&&(p.cue!==original.cue||p.metric!==original.metric||p.base.id!==original.base.id)){alert43('実践のある工夫は別案として残してください。');return}
   commit(p,'次に試す工夫を保存しました。');
  }
  function deltaPanel(a,b,key,confirmed){
   const reason=mismatch(a,b,key);
   if(reason)return '<span class="warn43">'+esc(reason)+' タイム差は出さず手応えだけ残せます。</span>';
   if(!confirmed)return '<small>条件が確認できるまではタイム差を表示しません。</small>';
   const first=focus(a,key),last=focus(b,key),net=rounded(last.v-first.v);
   const rows=first.pair?[['種目',first.pair[0],last.pair[0]],['次のラン',first.pair[1],last.pair[1]]]:[];
   const conflict=rows.length&&((rows[0][2]-rows[0][1])*(rows[1][2]-rows[1][1])<0);
   const meaning=net===0?'同じ値':first.key.startsWith('gap')?net<0?'ばらつき減':'ばらつき増':net<0?'短縮':'増加';
   return `<div class="well43"><b>${esc(first.label)}</b>
     <div class="row43 stats43"><div><small>もと</small><b>${span(first.v)}</b></div><div><small>実践</small><b>${span(last.v)}</b></div></div>
     <div class="tagline43"><b>${change(net)}</b>${marker(meaning)}</div>
     ${rows.map(([label,x,y])=>'<div class="tagline43"><small>'+label+'　'+span(x)+' → '+span(y)+'</small><b>'+change(y-x)+'</b></div>').join('')}
     ${conflict?'<span class="warn43">種目と次のランで変化が逆です。片方だけで判断せず、合計も確認しましょう。</span>':''}
     ${key!=='all'?'<small>全体の差 '+change(b.t-a.t)+'</small>':''}
     <small>差は実践 − もと。変化の原因はタイムだけでは判断できません。</small></div>`;
  }
  function trial(id='',j=-1){
   page='trial';editTry=j;
   const a=find(all,card.base),old=j>=0?card.tests[j]:null;
   const possible=all.filter(l=>l.id!==a?.id&&l.d>=card.base.d&&!card.tests.some((t,k)=>k!==j&&t.log.id===l.id));
   if(!a)return detail();
   const compatible=possible.filter(l=>!mismatch(a,l,card.metric));
   const other=possible.filter(l=>!compatible.includes(l));
   const o=(n,ls)=>ls.length?'<optgroup label="'+n+'">'+choices(ls,'')+'</optgroup>':'';
   if(!possible.length){
    draw('次の実践を結びつける','<div class="hero43"><small>次に試す工夫</small><strong>'+esc(card.cue)+'</strong></div><p>この日以降に結びつけられる別の記録がありません。練習結果を保存してから戻ってください。</p>'+exercise()+button('cancel','詳細へ戻る','wide43'));return;
   }
   draw(old?'実践の記録を直す':'実践の結果を残す',
    '<div class="hero43">'+logCard(a)+'<strong>'+esc(card.cue)+'</strong><small>確認する区間　'+esc(focus(a,card.metric)?.label||'—')+'</small></div>'+
    '<label>この工夫を試した記録<select id="h43After" '+(old?'disabled':'')+'>'+o('記録上の条件が一致',compatible)+o('手応えのみ',other)+'</select></label>'+
    '<label class="check43" id="h43SameDay"><input type="checkbox" id="h43Later">同じ日で、元の記録より後の実践です</label>'+
    '<label class="check43" id="h43Confirm"><input type="checkbox" id="h43Same">実際の距離・重量・担当・休みなども比較できる条件でした</label>'+
    '<div id="h43Compare"></div>'+
    '<label>自分の手応え<select id="h43Judgement"><option value="">選んでください</option>'+options(verdict,old?.result??-1)+'</select></label>'+
    field('Memo','分かったこと・次に直したいこと',old?.memo||'',140,'例　切り替えはスムーズ。次は前半のペースをそろえる')+
    '<label>今後の扱い<select id="h43State">'+options(states,card.state)+'</select></label>'+
    enabled('record',old?'結果を更新':'実践を結びつける')+button('cancel','詳細へ戻る','wide43'));
   const sid=old?.log.id||id;
   if(sid&&possible.some(x=>x.id===sid))q('After').value=sid;
   if(old){q('Same').checked=old.same;q('Later').checked=true}
   previewTrial();
  }
  function previewTrial(){
   const a=find(all,card.base),b=all.find(l=>l.id===q('After').value);
   const sameDay=b.d===card.base.d,skipped=q('Judgement').value==='0',blocked=skipped||!!mismatch(a,b,card.metric);
   q('SameDay').hidden=!sameDay;
   q('Confirm').hidden=blocked;
   if(skipped)q('Same').checked=false;
   q('Compare').innerHTML=skipped?'<small>試せなかった理由だけを残します。タイム差の集計からは外します。</small>':deltaPanel(a,b,card.metric,q('Same').checked&&(!sameDay||q('Later').checked));
  }
  function record(){
   const a=find(all,card.base),b=all.find(l=>l.id===q('After').value),n=q('Judgement').value;
   const saved=logs();
   if(!a||!b||JSON.stringify(find(saved,a))!==JSON.stringify(a)||JSON.stringify(find(saved,b))!==JSON.stringify(b)){alert43('記録が変わったため保存していません。開き直してください。');return}
   if(a.d===b.d&&!q('Later').checked){alert43('同日のため、実施順を確認してください。');return}
   if(n===''){alert43('手応えを選んでください。');return}
   const tests=card.tests.slice();
   const t={log:ref(b),result:+n,memo:q('Memo').value.trim(),same:+n!==0&&!mismatch(a,b,card.metric)&&q('Same').checked};
   if(editTry<0)tests.unshift(t);else tests[editTry]=t;
   tests.sort((x,y)=>y.log.d-x.log.d);
   commit({...card,tests,state:+q('State').value},'手応えと実践の記録を保存しました。');
  }
  const exercise=()=>card.station===null?'':button('drill',HYS[card.station].n+' の反復を組む','wide43');
  function detail(){
   if(!card)return desk();
   page='detail';all=logs();
   const a=find(all,card.base),m=focus(a,card.metric),items=card.tests;
   const visible=items.filter(t=>find(all,t.log));
   const validRuns=visible.filter(t=>t.result!==0&&t.same&&!mismatch(a,find(all,t.log),card.metric));
   const seen=visible.filter(t=>t.result!==0);
   const last=seen[0];
   const hero=`<div class="hero43"><div class="tagline43">${marker(states[card.state])}<small>${card.state===0?gap(card.when):tags[card.tag]}</small></div>
    <strong>${esc(card.cue)}</strong>${card.note?'<small>元の気づき　'+esc(card.note)+'</small>':''}
    ${last?.memo?'<small>直近の気づき　'+esc(last.memo)+'</small>':''}</div>`;
   const main=m?`<div class="well43"><small>元の記録 ／ ${tags[card.tag]}</small>${logCard(a)}<b>${esc(m.label)}　${span(m.v)}</b>${m.pair?'<small>種目 '+span(m.pair[0])+' ・ 次のラン '+span(m.pair[1])+'（移動を除く）</small>':''}</div>`:
     '<span class="warn43">元の記録を確認できません。ノートの文章は残り、タイム差は表示しません。</span>';
   const values=m?[{t:m.v,name:'もと'},...validRuns.slice(0,6).reverse().map(t=>({t:focus(find(all,t.log),card.metric).v,name:day(t.log.d).slice(5)}))]:[];
   const mx=Math.max(1,...values.map(e=>e.t));
   const rows=values.length>1?'<div class="well43"><b>条件を確認した実践</b><small>'+esc(m.label)+' ／ 直近6件まで</small>'+
     values.map(({name,t})=>'<div class="graph43"><span>'+name+'</span><i style="width:'+Math.max(1,t/mx*100)+'%"></i><b>'+span(t)+'</b></div>').join('')+'</div>':'';
   const tests=items.map((t,j)=>{
    const b=find(all,t.log);
    return `<details ${j===0?'open':''}><summary>${day(t.log.d)}　${verdict[t.result]}</summary>
     ${b?logCard(b):'<small>実践の記録なし</small>'}
     ${t.memo?'<p>'+esc(t.memo)+'</p>':''}${deltaPanel(a,b,card.metric,t.same)}
     ${two(a&&b?button('amend:'+j,'手応えを直す'):'',button('unlink:'+j,'関連を外す'))}</details>`;
   }).join('');
   draw('検証ノート',hero+main+
    (m?enabled('check:'+card.id,'実践した記録を結びつける')+exercise():'')+
    (items.length?'<div class="well43"><b>実践した記録 '+items.length+'件</b><small>手応えあり '+seen.filter(t=>t.result===1).length+'件 ／ 試せたもの '+seen.length+'件 ・ タイム差あり '+validRuns.length+'件</small></div>'+rows+tests:'')+
    (m?two(button('edit','ノートを編集'),button('clone','同じ区間で別案')):'')+
    '<details><summary>今後の扱い・削除</summary><div class="block43">'+states.map((name,j)=>button('state:'+j,name,'','aria-pressed="'+(j===card.state)+'"')).join('')+'</div>'+button('erase:'+card.id,'ノートだけを削除','wide43')+'</details>'+
    button('desk','ノート一覧','wide43')+undoBtn()+footer());
  }
  function erase(id){
   if(!confirm('このノートと関連付けだけを削除しますか？ 計時した記録は残ります。'))return;
   if(store(bank.a.filter(p=>p.id!==id))){desk();alert43('ノートを削除しました。')}
  }
  d.oninput=e=>{
   if(e.target===q('Search')){phrase=e.target.value;index();return}
   if(page==='form'||page==='trial'){dirty=true;q('Msg').textContent=''}
  };
  d.onchange=e=>{
   const x=e.target;
   if(x===q('From')){loadMetrics('all');propose()}
   if(x===q('Metric')){preview();propose()}
   if(x===q('After')){
    q('Same').checked=q('Later').checked=false;previewTrial();
   }
   if(x===q('Same')||x===q('Later')||x===q('Judgement'))previewTrial();
  };
  d.onclick=e=>{
   const b=e.target.closest('[data-h43]');if(!b||b.disabled)return;
   const [op,key]=b.dataset.h43.split(':'),j=+key;
   if(op==='close')return leave();
   if(op==='first'||op==='firstRace'){
    if(hyRun()||HYT.end){alert43('進行中の計時や未保存の結果を先に確認してください。');return}
    if(op==='first'){d.close();window.hy37.open();return}
    d.addEventListener('close',()=>{
     HYT.add=1;
     if(location.hash!=='#hytime'){location.hash='hytime';return}
     hyDraw();$('hyForm')?.scrollIntoView({block:'start'});
    },{once:true});
    d.close();return;
   }
   if(op==='desk')return desk();
   if(op==='all'){focusLog='';filter=-1;phrase='';return desk()}
   if(op==='filter'){filter=j-1;return desk()}
   if(op==='new')return form();
   if(op==='show'||op==='check'){
    card=byId(key);
    if(!card)return desk();
    return op==='show'?detail():trial();
   }
   if(op==='edit')return form(card);
   if(op==='clone')return form(card,true);
   if(op==='cancel'){
    if(allow())card?detail():desk();
    return;
   }
   if(op==='sample'){
    if(q('Cue').value.trim()&&!confirm('入力中の工夫を例文で置き換えますか？'))return;
    q('Cue').value=presets[selectedMetric().kind][1];dirty=true;q('Cue').focus();return;
   }
   if(op==='keep')return keepForm();
   if(op==='record')return record();
   if(op==='erase')return erase(key);
   if(op==='amend')return trial('',j);
   if(op==='unlink'){
    if(confirm('この実践と手応えをノートから外しますか？ 元のタイムは消えません。'))commit({...card,tests:card.tests.filter((_,i)=>i!==j)},'関連付けを外しました。');return;
   }
   if(op==='state')return commit({...card,state:j},'今後の扱いを変更しました。');
   if(op==='undo'&&undo){
    if(store(undo,false)){focusLog='';phrase='';filter=-1;desk();alert43('直前の変更を戻しました。')}
    return;
   }
   if(op==='drill'){
    const a=find(logs(),card.base);
    if(!a||!fresh()){if(!a)alert43('元の記録を確認できません。');return}
    if(hyRun()||HYT.end||HI.run||CWT.run||SWL.run){alert43('進行中の計時や未保存の結果を確認してください。');return}
    const request={id:card.id,cue:card.cue,station:card.station,pair:focus(a,card.metric)?.kind==='pair'};
    d.close();window.hy37.open(a.id,request);return;
   }
  };
  const left=()=>{if(d.open)d.close()};
  window.addEventListener('hashchange',left);
  d.addEventListener('cancel',e=>{e.preventDefault();leave()});
  d.addEventListener('close',()=>{
   window.removeEventListener('hashchange',left);d.remove();if(active===d)active=null;
   if(location.hash==='#hytime'&&!hyRun()&&!HYT.end&&!HYT.add&&$('hyBox'))hyDraw();
  },{once:true});
  if(bank&&planId&&(card=byId(planId))){
   const test=all.find(l=>l.id===afterId&&l.d>=card.base.d);
   if(test&&!card.tests.some(t=>t.log.id===test.id))trial(afterId);
   else {detail();if(afterId)alert43('実践の実施日または既存の関連付けを確認してください。')}
  }else if(bank&&noteSource()&&!bank.a.some(x=>x.base.id===id||x.tests.some(t=>t.log.id===id)))form();
  else if(bank&&!bank.a.length&&all.length)form();
  else desk();
  d.showModal();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-hy43]');if(b)open(b.dataset.hy43);
 });
 const emptyEntry=()=>'<div class="sec">'+(source()?.a.length?entry():'<button class="btn hy43empty" type="button" data-hy43="">次回の検証ノート</button><p class="note">大会や練習の結果を残すと、次に試すことを記録できます。</p>')+'</div>';
 return {entry,open,emptyEntry};
})();

// 2人の担当総量を固定し、交代回数が違う案を実測する。通常の大会記録とは別保存。
// 内部時間は0.1秒の整数。時計の進行中のみ performance.now() を加える。
window.hy46=(()=>{
 const KEY="mp-hy-ab46", stride=[50,12.5,12.5,5,50,10,5,1], base=[8,4,4,4,8,8,8,20];
 const flags=["特になし","合図のずれ","用具の調整","待ち・中断","計時ミス","条件変更"];
 const cap=40, max=35999, copy=x=>JSON.parse(JSON.stringify(x)), hasInt=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const all=a=>a.reduce((s,x)=>s+x,0),avg=a=>all(a)/a.length;
 const dec=t=>t.toFixed(1), sec=t=>dec(t/10)+"秒";

 const span=t=>{const v=Math.round(t);return Math.floor(v/600)+":"+String(Math.floor(v/10)%60).padStart(2,"0")+"."+v%10};
 const delta=t=>Math.abs(t)<.001?"同タイム":(t>0?"②":"①")+"が "+(Number.isInteger(t)?sec(Math.abs(t)):(Math.abs(t)/10).toFixed(2)+"秒")+" 短い";
 const phaseTitle=["① まとめる","② 刻む"];
 const role=n=>n?"B":"A", h=s=>esc(String(s??""));
 const station=c=>HYS[c.i], qty=(c,n=c.n)=>n*stride[c.i]+station(c).u;
 const tag=c=>station(c).n+"　"+qty(c);
 const split=c=>"A "+qty(c,c.a)+" ／ B "+qty(c,c.n-c.a);
 const count=(c,k)=>k?c.high:c.low, turns=(c,k)=>count(c,k)*2-1;
 const order=c=>c.nRuns===4?(c.rev?[1,0,0,1]:[0,1,1,0]):c.rev?[1,0]:[0,1];
 const seqName=c=>order(c).map(n=>n?"②":"①").join(" → ");
 const first=(c,j)=>j>=2&&c.flip?1-c.lead:c.lead;
 function work(c,k,leader){
  const r=count(c,k),a=[];
  for(let j=0;j<r;j++){
   for(const w of [leader,1-leader]){
    const q=w?c.n-c.a:c.a;
    a.push([w,Math.floor(q/r)+(j<q%r?1:0)]);
   }
  }
  return a;
 }
 function route(c,j){
  const w=work(c,order(c)[j],first(c,j)),p=[];
  w.forEach(([who,n],i)=>{
   if(i)p.push({exchange:true,from:w[i-1][0],who});
   p.push({who,n});
  });
  return p;
 }
 const title=(c,v)=>v.exchange?role(v.from)+" → "+role(v.who):role(v.who)+"　"+qty(c,v.n);
 const setup=i=>({i,n:base[i],a:base[i]/2,low:1,high:2,lead:0,rev:false,nRuns:2,flip:false,rest:90,env:""});
 const validConfig=c=>c&&hasInt(c.i,0,7)&&hasInt(c.n,4,station(c).q/stride[c.i])&&hasInt(c.a,2,c.n-2)&&
   hasInt(c.high,2,Math.min(4,c.a,c.n-c.a))&&hasInt(c.low,1,c.high-1)&&hasInt(c.lead,0,1)&&
   typeof c.rev==="boolean"&&typeof c.flip==="boolean"&&[2,4].includes(c.nRuns)&&hasInt(c.rest,0,1800)&&typeof c.env==="string"&&c.env.length<=90;
 const goodTime=t=>hasInt(t,1,max);
 const goodRest=t=>t===null||hasInt(t,0,864000);
 const validRound=(r,n)=>r&&Array.isArray(r.v)&&r.v.length===n&&r.v.every(goodTime)&&["タップ","手入力","修正あり"].includes(r.method)&&hasInt(r.flag,0,flags.length-1)&&typeof r.memo==="string"&&r.memo.length<=100&&goodRest(r.rest)&&Number.isSafeInteger(r.end);
 function valid(s,saved){
  if(!s||typeof s.id!=="string"||!/^[a-z0-9]{5,32}$/.test(s.id)||!hasInt(s.day,18000,40000)||!validConfig(s.c)||!Array.isArray(s.r)||s.r.length>s.c.nRuns||
   !s.r.every((r,i)=>validRound(r,route(s.c,i).length)))return false;
  const t=s.tail;
  if(t){
   if(saved||s.r.length>=s.c.nRuns||!Array.isArray(t.v)||!t.v.every(goodTime)||!hasInt(t.part,0,max)||!goodRest(t.rest)||!hasInt(t.counter,0,100))return false;
   const path=route(s.c,s.r.length), x=path[t.v.length];
   if(t.v.length>path.length||t.counter>(x?.n||0))return false;
  }
  return !saved||s.r.length===s.c.nRuns&&typeof s.note==="string"&&s.note.length<=160&&typeof s.same==="boolean";
 }
 function read(){
  try{
   const raw=localStorage.getItem(KEY),d=raw===null?{draft:null,history:[]}:JSON.parse(raw);
   if(!d||!Array.isArray(d.history)||d.history.length>cap||d.history.some(v=>!valid(v,true))||d.draft!==null&&!valid(d.draft,false))return null;
   const a=[...d.history,...(d.draft?[d.draft]:[])];
   return new Set(a.map(x=>x.id)).size===a.length?{raw,d}:null;
  }catch{return null}
 }
 // 既存の2人交代ログの担当量だけを使い、入退場込みの秒数は流用しない。
 function seeds(){
  const list=[];
  for(const l of hyLogs().filter(l=>l.team40?.size===2&&l.d<=today()).sort((a,b)=>b.d-a.d||b.team40.at-a.team40.at)){
   for(const x of l.team40.rows){
    const c=setup(x.i);
    c.n=all(x.parts.map(p=>p[1]))/stride[x.i];
    c.a=all(x.parts.filter(p=>p[0]==="A").map(p=>p[1]))/stride[x.i];
    c.lead=+(x.parts[0][0]==="B");
    if(validConfig(c))list.push([isoOf(l.d)+"　"+tag(c)+" ・ "+split(c),c]);
    if(list.length===30)return list;
   }
  }
  return list;
 }
 function summary(s,j){
  const path=route(s.c,j),r=s.r[j],items=path.map((x,i)=>({...x,t:r.v[i]}));
  const by=who=>items.filter(v=>!v.exchange&&v.who===who).map(v=>v.t);
  const shifts=items.filter(v=>v.exchange);
  return {j,k:order(s.c)[j],total:all(r.v),pieces:items,a:all(by(0)),b:all(by(1)),swap:all(shifts.map(v=>v.t)),shifts};
 }
 function analyze(s){
  const totals=s.r.map((_,j)=>summary(s,j));
  const groups=[0,1].map(k=>{
   const a=totals.filter(x=>x.k===k);
   const mean=field=>avg(a.map(v=>v[field]));
   return {total:mean("total"),a:mean("a"),b:mean("b"),swap:mean("swap"),count:turns(s.c,k),shifts:a.flatMap(v=>v.shifts)};
  });
  const [u,v]=groups;
  const pairs=[];
  for(let i=0;i<totals.length;i+=2){
   const a=totals.slice(i,i+2).sort((a,b)=>a.k-b.k);
   pairs.push(a[0].total-a[1].total);
  }
  return {totals,groups,pairs,a:u.a-v.a,b:u.b-v.b,extra:v.swap-u.swap,net:u.total-v.total,budget:u.total-v.a-v.b,flip:pairs.length===2&&pairs[0]*pairs[1]<0};
 }
 const entry=`<button type="button" data-hy46 style="width:100%;display:flex;justify-content:space-between;align-items:center;gap:6px;color:#1b433f;background:#edf4ed;border:1px solid #c4d9cb;border-radius:14px;padding:11px 14px;text-align:left;margin:7px 0;font:750 15px/1.4 system-ui;cursor:pointer"><span>ペア交代 A/Bテスト<small style="font-size:12px;display:block;margin-top:2px;font-weight:550">同じ担当量で交代回数を比べる・無料</small></span><span aria-hidden="true">›</span></button>`;
 const button=(op,t,k="",cls="",a="")=>`<button type="button" data-h46="${op}" data-k46="${h(k)}" class="${cls}" ${a}>${t}</button>`;
 const main=(op,t,k="")=>button(op,t,k,"big46");
 const badge=i=>`<b class="badge46 p46${i}">${role(i)}</b>`;
 const select=(id,t,a,n)=>`<label>${t}<select id="j46${id}">${a.map(([k,s])=>`<option value="${h(k)}" ${k===n?"selected":""}>${h(s)}</option>`).join("")}</select></label>`;
 const choice=(cmd,opts,v)=>`<div class="g46">${opts.map(([n,t])=>button(cmd,t,n,n===v?"sel46":"",`aria-pressed="${n===v}"`)).join("")}</div>`;
 const spanList=(lo,hi,f)=>Array.from({length:hi-lo+1},(_,j)=>[lo+j,f(lo+j)]);
 const card=t=>`<div class="card46">${t}</div>`, hero=t=>`<div class="hero46">${t}</div>`;
 function scheme(c,k,start=c.lead){
  const chunks=work(c,k,start);
  return `<div class="pair46"><div class="row46"><b>${phaseTitle[k]}</b><span>交代 ${turns(c,k)}回</span></div>
    <div class="parts46">${chunks.map(([w,n])=>`<i style="flex:${n}" class="p46${w}"></i>`).join("")}</div>
    <div class="chain46">${chunks.map(([w,n])=>`<span>${badge(w)}${qty(c,n)}</span>`).join("")}</div></div>`;
 }
 function parse(raw){
  const s=String(raw).trim().normalize("NFKC").replace("：",":");
  const digit=/^(\d{1,4})(?:\.(\d))?$/.exec(s),clock=/^(\d{1,2}):([0-5]?\d)(?:\.(\d))?$/.exec(s);
  const t=digit?Number(digit[1])*10+Number(digit[2]||0):clock?(Number(clock[1])*60+Number(clock[2]))*10+Number(clock[3]||0):0;
  return goodTime(t)?t:null;
 }

 function open(){
  if(document.getElementById("hy46"))return;
  const dlg=document.createElement("dialog");
  dlg.id="hy46";dlg.setAttribute("aria-labelledby","j46title");
  dlg.innerHTML=`<style>${css}</style><div class="head46"><strong id="j46title"></strong>${button("exit","閉じる")}</div><section></section><div id="j46msg" role="status"></div><div class="foot46"></div>`;
  document.body.append(dlg);
  const pick=s=>dlg.querySelector(s), get=id=>pick("#j46"+id), body=pick("section"), foot=pick(".foot46");
  const snap=read(),draft=()=>snap.d.draft,history=()=>snap.d.history;
  const msg=t=>{get("msg").textContent=t};
  let timer=0,view="",dirty=false,c=setup(7),seed=[],editing=-1,recent=null,review=null;
  let live=null,start=null,lastHit=-Infinity,stuck=false;
  const halt=()=>{clearInterval(timer);timer=0};
  function show(k,name,html,bottom=""){
   halt();view=k;dirty=false;dlg.dataset.state=k;
   get("title").textContent=name;msg("");body.innerHTML=html;foot.innerHTML=bottom;body.scrollTop=0;
  }
  function store(active,past=history()){
   try{
    if(stuck||localStorage.getItem(KEY)!==snap.raw){stuck=true;msg("別の画面の変更を検出しました。上書きせず、閉じて開き直してください。");return false}
    if(active&&!valid(active,false)||past.length>cap||past.some(x=>!valid(x,true))){msg("記録に不正な値があります。内容を確認してください。");return false}
    const d={draft:active,history:past};
    if(!keep(KEY,d))throw Error();
    snap.raw=JSON.stringify(d);snap.d=d;return true;
   }catch{msg("この端末に保存できません。空き容量を確認して再度お試しください。");return false}
  }
  const ok=()=>!dirty||confirm("画面で編集中の変更を破棄しますか？ 確定したタイムは残ります。");
  const homeBtn=()=>button("home","一覧へ");
  const stamp=s=>`${isoOf(s.day).replaceAll("-","/")} ・ ${s.c.nRuns}本`;
  function home(){
   const a=draft(),xs=history();
   let head="";
   if(a){
    const j=a.r.length;
    head=hero(`<small>${stamp(a)}　練習中</small><h2>${tag(a.c)}</h2>
      <p>${j} / ${a.c.nRuns}本確定　${a.tail?`${a.tail.v.length}区間を記録`:split(a.c)}</p>
      ${main("resume",j===a.c.nRuns?"比較結果を開く":"続きから再開 ›")}`)+button("drop","途中のテストを破棄","","plain46");
   }else{
    head=hero(`<small>ペア練習　/　1種目・2本から</small><h2>何回交代すると速い？</h2>
      <p>AとBは2人の担当者、①と②は分担案。2人の担当量はそのまま。長めにまとめた場合と短く刻んだ場合で、動作と交代にかかる秒数を比べます。</p>
      ${main("new","2つの案を組む ›")}`);
   }
   const historyHtml=xs.map((x,i)=>{
    const a=analyze(x),t=x.same?(a.flip?"順番で逆転":delta(a.net)):"参考記録";
    return button("rec",`<small>${stamp(x)}　${t}</small><b>${tag(x.c)}</b><small>${h(x.c.env)||split(x.c)}　›</small>`,i,"record46");
   }).join("");
   show("home","ペア交代 A/Bテスト",head+
    `<p>動作の開始から最後の担当が終了するまで。入退場や各試行の間の休みは合計に含めません。音は出ません。</p>
    <details><summary>コーチの押し方・比較の条件</summary>
    <p>同じ人を担当A・Bのままにして、負荷・器具・距離・判定位置をそろえます。動作が終わったときと、次の人が動き始めたときに1回ずつタップしてください。</p>
    <p>交代が短すぎて押し分けられないときは、別に測った各区間の秒数を入力できます。この練習は独自の比較用で、公式競技の採点ではありません。</p></details>
    ${xs.length?`<div class="row46"><h3>比較ノート</h3><small>${xs.length} / ${cap}件</small></div>${historyHtml}`:""}
    <small>この端末だけに保存。通常の練習回数やベスト、引っ越しデータには入りません。</small>`);
  }
  function setupPage(input){
   if(draft())return home();
   c=copy(input||setup(7));seed=seeds();
   show("setup","ペアの分担を設定",
     `<div id="j46pick"></div>${card(`<div id="j46qty"></div><div id="j46scheme"></div>`)}
     ${card(`<h3>測る順番</h3><div id="j46seq"></div>
       <details><summary>先頭・休み・練習条件</summary><div id="j46lead"></div>
       <label>次のスタートまでの休みの目安（秒）<input id="j46rest" autocomplete="off" inputmode="numeric" maxlength="5" value="${c.rest}"></label>
       <small>0で目安なし。次の本は手動で始めます。</small>
       <label>器具・負荷・場所のメモ<input id="j46env" autocomplete="off" maxlength="90" value="${h(c.env)}" placeholder="例　同じボール・同じ的"></label></details>`)}
     <p>量は練習の例です。2人で同じ条件を再現できる量を選んでください。①と②は交代の回数だけを変えます。</p>`,
     homeBtn()+main("prepare","この条件で準備"));
   get("pick").innerHTML=`${seed.length?`<details><summary>交代練習から担当量を使う</summary>
     ${select("seed","2人の分担を使える記録",seed.map(([n],i)=>[i,n]),0)}${button("seed","担当量と先頭を読み込む")}
     <small>両者が2枠以上に分けられる直近30種目。計測値や入退場は読み込みません。</small></details>`:""}
     ${select("station","1種目を選択",HYS.map((s,i)=>[i,s.n]),c.i)}`;
   renderPlan();
  }
  function renderPlan(){
   const upper=Math.min(4,c.a,c.n-c.a);
   get("station").value=c.i;
   get("qty").innerHTML=`<div class="g46">${select("total","1本の合計",spanList(4,station(c).q/stride[c.i],n=>qty(c,n)),c.n)}
     ${select("share","Aの担当",spanList(2,c.n-2,n=>qty(c,n)),c.a)}</div>
     <div class="bar46">${badge(0)}${qty(c,c.a)}　${badge(1)}${qty(c,c.n-c.a)} ${button("equal","均等に","","mini46")}</div>
     ${upper>2?`<div class="g46">${select("low","① 交代回数",spanList(1,upper-1,r=>r*2-1+"回"),c.low)}
       ${select("high","② 交代回数",spanList(c.low+1,upper,r=>r*2-1+"回"),c.high)}</div>`:""}`;
   get("scheme").innerHTML=scheme(c,0)+scheme(c,1);
   get("seq").innerHTML=choice("length",[[2,"2本で試す"],[4,"4本・順番を反転"]],c.nRuns)+
    choice("reverse",[[0,"①から"],[1,"②から"]],+c.rev)+
    `<p class="hint46">${seqName(c)}　／　合計 ${qty(c,c.n*c.nRuns)}</p>`;
   get("lead").innerHTML=choice("lead",[[0,"Aから始める"],[1,"Bから始める"]],c.lead)+
      (c.nRuns===4?choice("flip",[[0,"先頭を固定"],[1,"後半の先頭を交代"]],+c.flip):"");
  }
  function prepare(){
   const rest=get("rest").value.normalize("NFKC").trim();
   if(!/^\d{1,4}$/.test(rest)||+rest>1800){get("rest").closest("details").open=true;get("rest").focus();return msg("休みは0〜1800秒の整数を入力してください。")}
   c.rest=Number(rest);c.env=get("env").value.trim();
   const baseId=Date.now().toString(36);
   let id=baseId,serial=0;
   while(history().some(x=>x.id===id))id=baseId+(++serial).toString(36);
   const a={c:copy(c),id,day:today(),r:[],tail:null};
   if(store(a))ready();
  }
  function ready(){
   const a=draft(),j=a.r.length;c=a.c;
   if(a.tail){
    if(a.tail.v.length===route(c,j).length)return form(j,true);
    return track(false);
   }
   if(j===c.nRuns)return result();
   const k=order(c)[j],p=a.r[j-1];
   show("ready",`${j+1} / ${c.nRuns}本目・準備`,hero(`<small>${tag(c)}</small><h2>${phaseTitle[k]}　交代${turns(c,k)}回</h2>
    <div class="chain46">${work(c,k,first(c,j)).map(([w,n])=>`<span>${badge(w)}${qty(c,n)}</span>`).join("")}</div>
    <p>${role(first(c,j))} の動き始めに「スタート」。準備ができてから押してください。</p>
    ${p?'<strong id="j46between"></strong>':""}${main("start","スタート")}`)+
    button("manual","別に測った区間タイムを入力","","wide46")+
    `<div class="row46"><h3>${seqName(c)}</h3><small>${c.nRuns}本</small></div>
      ${c.env?`<p>${h(c.env)}</p>`:""}${a.r.map((x,i)=>rowTime(a,i)).join("")}
      <p>動作終了 → 次の人が開始 → 動作終了の順に押します。保存済み区間から再開できます。</p>`,homeBtn());
   if(p){
    const update=()=>{
     const ds=breakNow(p);
     get("between").textContent=ds===null?"休みは計測なし":c.rest*10>ds?`休みの目安　残り ${Math.ceil((c.rest*10-ds)/10)}秒`:"休み "+span(ds);
    };
    update();timer=setInterval(update,500);
   }
  }
  function rowTime(s,j){
   const r=s.r[j],k=order(s.c)[j];
   return button("adjust",`<b>${j+1}本　${phaseTitle[k]}　${span(all(r.v))}</b><small>${r.method}${r.flag?" ・ "+flags[r.flag]:""}　修正 ›</small>`,j,"record46");
  }
  function breakNow(prev){
   if(!prev?.end)return null;
   const t=Math.round((Date.now()-prev.end)/100);
   return goodRest(t)?t:null;
  }

  // 直前の区間を取り消す場合は、その時間と現在の経過を合算する。
  const elapsed=(stamp=performance.now())=>Math.max(0,live.part+(start===null?0:Math.round((stamp-start)/100)));
  function remember(){
   const next={...draft(),tail:copy(live)};
   if(store(next))return true;
   start=null;return false;
  }
  function track(fresh){
   const a=draft();c=a.c;
   const j=a.r.length;
   live=fresh?{v:[],part:0,counter:0,rest:breakNow(a.r.at(-1)),end:0}:copy(a.tail);
   start=fresh?performance.now():null;lastHit=-Infinity;
   if(fresh&&!remember())return;
   show("live",phaseTitle[order(c)[j]]+" ・ "+(j+1)+"/"+c.nRuns+"本",
    `<div class="row46"><small>${tag(c)}</small><small id="j46totalTime"></small></div>
      <div class="path46" id="j46rail"></div>
      <div class="panel46" id="j46board"><small id="j46stage"></small><h2 id="j46who"></h2><strong id="j46clock"></strong>
       <div id="j46next"></div></div>
      <div class="g46">${button("pause","一時停止")}${button("undo","直前を取消")}</div>
      <div id="j46counter"></div><small id="j46prior"></small>
      <details><summary>区間を見直す</summary><div id="j46splits"></div>${button("resetLive","この1本を最初から","","wide46")}</details>`,
      main("lap","動作終了"));
   paintClock();clock();timer=setInterval(clock,75);
   if(!fresh)msg("確定した区間を復元。時計を確認して再開してください。");
  }
  function paintClock(){
   const a=draft(),j=a.r.length,path=route(c,j),k=live.v.length,x=path[k],n=path[k+1];
   const hold=start===null;
   get("rail").innerHTML=path.map((z,i)=>`<i class="${i<k?"finished46":i===k?"current46":""}" style="flex:${z.exchange?1:2}"></i>`).join("");
   get("board").dataset.swap=+!!x.exchange;
   get("who").textContent=title(c,x);
   get("stage").textContent=(hold?"停止中 ・ ":"")+(x.exchange?"交代計測中":`担当 ${k/2+1} / ${(path.length+1)/2}`);
   get("next").innerHTML=n?`<small>次の動作</small> ${title(c,x.exchange?n:path[k+2])}`:"最後の動作";
   const tap=pick('[data-h46="lap"]');
   tap.textContent=hold?"再開する":x.exchange?role(x.who)+" が動き始めた":n?"動作終了 → 交代へ":"最後の動作終了";
   tap.classList.toggle("swap46",!!x.exchange&&!hold);
   pick('[data-h46="undo"]').disabled=!k;
   pick('[data-h46="pause"]').textContent=hold?"再開":"一時停止";
   const recent=live.v.map((v,i)=>({t:v,label:title(c,path[i])})).reverse();
   get("prior").textContent=recent.length?"直前　"+recent[0].label+"　"+sec(recent[0].t):"押した区間は0.1秒単位で端末に保存";
   get("splits").innerHTML=recent.map(x=>`<p>${x.label}　${span(x.t)}</p>`).join("")||"<p>最初の担当です</p>";
   counter();
  }
  function counter(){
   const x=route(c,draft().r.length)[live.v.length];
   if(!x||x.exchange){get("counter").innerHTML="";return}
   get("counter").innerHTML=`<div class="count46">${button("down","−","", "","aria-label=カウントを戻す"+(!live.counter?" disabled":""))}
    <b>${qty(c,live.counter)} / ${qty(c,x.n)}</b>
    ${button("up","＋"+qty(c,1),"","",live.counter>=x.n?"disabled":"")}</div>
    <small>${live.counter===x.n?"到達。終わったら下のボタンをタップ":"任意のカウンター。自動では進みません"}</small>`;
  }
  function clock(){
   if(view!=="live")return;
   const t=elapsed();
   if(t>max){
    start=null;live.part=max;paintClock();remember();
    msg("1区間の上限は59:59.9です。実測値を確認してください。");
   }
   get("clock").textContent=span(Math.min(t,max));
   get("totalTime").textContent="合計 "+span(all(live.v)+Math.min(t,max));
  }
  function freeze(note){
   if(view!=="live"||start===null)return true;
   live.part=Math.min(elapsed(),max);start=null;paintClock();clock();
   if(!remember())return false;
   msg(note||"停止中の時間は加算されません。");return true;
  }
  function togglePause(){
   if(start!==null)return freeze();
   if(stuck)return msg("ほかの画面で変更がありました。閉じて開き直してください。");
   if(!remember())return;
   msg("");start=performance.now();lastHit=start;paintClock();clock();
  }
  function hit(){
   if(start===null){togglePause();return}
   const stamp=performance.now(),t=elapsed(stamp);
   if(stamp-lastHit<250||t<3){msg("連続タップを無視しました。");return}
   if(t>max){clock();return}
   lastHit=stamp;live.v.push(t);live.counter=0;live.part=0;
   const path=route(c,draft().r.length);
   const finish=live.v.length===path.length;
   if(finish){live.end=Date.now();start=null}
   else start=stamp;
   msg("");
   if(!remember()){
    live.v.pop();live.part=t;live.end=0;paintClock();clock();return;
   }
   if(finish)return form(draft().r.length,true);
   paintClock();clock();body.scrollTop=0;
  }
  function undo(){
   if(!live.v.length)return;
   const t=performance.now(),next=elapsed(t)+live.v.at(-1);
   if(next>max)return msg("戻すと1区間の上限を超えます。完了後にタイムを修正してください。");
   live.v.pop();live.part=next;live.counter=0;
   if(start!==null)start=t;
   lastHit=t;msg("1区間戻し、時計をつなげました。");
   remember();paintClock();clock();
  }

  function form(index,fromClock=false){
   const a=draft(),p=a.r[index],t=fromClock?a.tail:null;
   editing=index;const path=route(c,index);
   const values=t?.v||p?.v||[];
   review={v:values.slice(),clock:fromClock,method:p?.method||(!t?"手入力":"タップ"),end:t?.end||p?.end||0,rest:t?.rest??p?.rest??null};
   const fields=path.map((x,i)=>{
    const label=title(c,x);
    const buttons=x.exchange?`<div class="nudge46">${button("shift","前へ 0.1",i,"mini46",'aria-label="直前の動作を0.1秒長くして交代を0.1秒短くする"')}${button("shiftBack","交代へ 0.1",i,"mini46",'aria-label="直前の動作を0.1秒短くして交代を0.1秒長くする"')}</div>`:"";
    return `<div class="field46 ${x.exchange?"handover46":""}"><label for="j46time${i}">${x.exchange?"交代　":""}${label}</label>
      <input id="j46time${i}" inputmode="decimal" data-idx46="${i}" placeholder="秒" autocomplete="off" maxlength="9" value="${values[i]?dec(values[i]/10):""}"></div>${buttons}`;
   }).join("");
   show("review",`${index+1}本目 ・ ${p||t?"タイムの確認":"区間を入力"}`,
    `<b>${phaseTitle[order(c)[index]]} ／ ${tag(c)}</b>
    <p>各区間を秒、または 分:秒 で入力。例 65.4 または 1:05.4。累積タイムは入れません。</p>
    ${card(fields+'<small>境界の補正は直前の動作と交代に0.1秒を振り替え、合計を保ちます。</small>')}
    <div id="j46check" role="status" class="hint46"></div>
    ${select("flag","この試行で気になったこと",flags.map((v,j)=>[j,v]),p?.flag||0)}
    <label>メモ（任意）<input id="j46memo" autocomplete="off" maxlength="100" placeholder="例　交代前の声が届かなかった" value="${h(p?.memo)}"></label>
    ${fromClock?button("undoEnd","終了タップを取り消す","","wide46"):""}
    ${fromClock?button("again","この1本だけ測り直す","","wide46"):""}`,
    button("backReview",fromClock?"後で確認":"戻る")+main("accept",p?"変更を確定":index+1===c.nRuns?"確定して比較":"確定して次へ"));
   preview();
  }
  function values(){
   return Array.from(body.querySelectorAll("[data-idx46]"),i=>parse(i.value));
  }
  function preview(){
   const v=values(),n=v.filter(x=>!x).length;
   get("check").textContent=n?`あと ${n} 区間を確認してください`:`合計 ${span(all(v))}　交代計 ${sec(all(v.filter((x,i)=>i%2)))}`;
  }
  function shift(i,t){
   const vals=values(),x=vals[i-1],y=vals[i];
   if(!x||!y||!goodTime(x+t)||!goodTime(y-t))return msg("両方の時間を0.1〜3,599.9秒の範囲にしてください。");
   get("time"+(i-1)).value=dec((x+t)/10);get("time"+i).value=dec((y-t)/10);
   dirty=true;preview();msg("合計を変えずに区切りを0.1秒移しました。");
  }
  function accept(){
   const v=values(),i=v.findIndex(x=>!x),a=copy(draft());
   if(i>=0){get("time"+i).focus();return msg("1区間0.1〜3,599.9秒。小数第1位までで入力してください。")}
   const edited=review.method==="タップ"&&review.v.some((x,j)=>x!==v[j]);
   a.r[editing]={v,method:edited?"修正あり":review.method,flag:+get("flag").value,memo:get("memo").value.trim(),rest:review.rest,end:review.end};
   a.tail=null;
   if(store(a))ready();
  }
  function resumeLast(restart){
   if(!confirm(restart?"この1本のタイムを破棄し、開始前へ戻しますか？":"最後の動作へ一時停止で戻りますか？ この画面での未確定の修正は戻ります。"))return;
   const a=copy(draft());
   if(restart)a.tail=null;
   else{a.tail.part=a.tail.v.pop();a.tail.end=0;a.tail.counter=0}
   if(store(a))ready();
  }

  const observed=s=>s.r.some(x=>x.flag);
  const avgText=t=>Number.isInteger(t)?sec(t):Number((t/10).toFixed(2))+"秒";
  const costDiff=t=>(t>0?"＋":t<0?"−":"±")+avgText(Math.abs(t));
  const verdict=(a,same,s)=>!same?"条件未確認 ・ 参考差":a.flip?"順番で結果が逆転":observed(s)?"気になる区間あり ・ 参考差":a.net===0?"両案は同タイム":a.net>0?"② 刻む方が短い":"① まとめる方が短い";
  function outcome(a,same,s){
   const [u,v]=a.groups,maxT=Math.max(u.total,v.total);
   return `<small>${tag(s.c)}　${s.r.length===4?"各案2本の平均":"各案1本"}</small><h2>${verdict(a,same,s)}</h2>
     ${a.groups.map((r,k)=>`<div class="row46"><b>${phaseTitle[k]}</b><b>${avgText(r.total)}</b></div>
     <div class="stack46">${[r.a,r.b,r.swap].map((t,i)=>`<i class="p46${i}" style="width:${t*100/maxT}%"></i>`).join("")}</div>`).join("")}
     <div class="legend46"><span>Aの動作</span><span>Bの動作</span><span>交代</span></div>
     <b>差 ${avgText(Math.abs(a.net))}</b>　${a.net?`${a.net>0?"②":"①"} の合計が短い`:"同じ"}`;
  }
  function costRows(a){
   const [u,v]=a.groups;
   const row=(name,first,second)=>`<div class="metric46"><b>${name}</b><span>${avgText(first)}</span><span>${avgText(second)}</span><strong>${costDiff(second-first)}</strong></div>`;
   return card(`<h3>2人の動作と交代の内訳</h3><div class="metric46"><small>区間</small><b>①</b><b>②</b><small>② − ①</small></div>
    ${row(badge(0),u.a,v.a)}${row(badge(1),u.b,v.b)}${row("交代",u.swap,v.swap)}${row("合計",u.total,v.total)}
    <p>②の動作は合わせて${avgText(Math.abs(a.a+a.b))}${a.a+a.b>0?"短縮":a.a+a.b<0?"延長":"の差"}。交代は${u.count}回から${v.count}回に増え、計${costDiff(a.extra)}でした。</p>`);
  }
  function scenario(a){
   const v=a.groups[1],budget=a.budget;
   const reason=budget<=0?"②の動作だけで①の合計以上です。交代を縮めるだけでは逆転しません。":
    `②の動作を変えずに①と並ぶ目安は、交代${v.count}回で計 ${avgText(budget)}（1回あたり約 ${(budget/(10*v.count)).toFixed(2)}秒）。`;
   return `<details><summary>交代を短くしたら？</summary><p>${reason}</p>
     <label>②の交代1回の仮タイム（秒）<input inputmode="decimal" maxlength="8" id="j46what" autocomplete="off" value="${dec(Math.max(1,Math.round(v.swap/v.count)-5)/10)}"></label>
     <div class="g46">${button("nudge","−0.1秒",-1)}${button("nudge","＋0.1秒",1)}</div>
     <div id="j46project" class="hint46" role="status"></div><small>仮定の試算です。実測や記録には入りません。</small></details>`;
  }
  function hypothetical(){
   const v=parse(get("what").value);
   if(!v){get("project").textContent="0.1〜3,599.9秒で入力してください。";return}
   const [a,b]=analyze(recent).groups, t=b.a+b.b+v*b.count;
   get("project").textContent=`仮の② ${avgText(t)} ／ ${delta(a.total-t)}`;
  }
  function individual(s,a){
   const unit=qty(s.c,1);
   const person=[0,1].map(w=>{
    const amount=w?s.c.n-s.c.a:s.c.a;
    const normalized=t=>Number((t/10).toFixed(2))+"秒";
    return `<div class="piece46">${badge(w)}　担当 ${qty(s.c,amount)} ・ ${unit}あたり<br>
      ${a.groups.map((g,k)=>`<p>${phaseTitle[k]}　${normalized((w?g.b:g.a)/amount)}</p>`).join("")}
      ${a.totals.map(x=>{
       const mine=x.pieces.filter(v=>!v.exchange&&v.who===w);
       if(mine.length<2)return "";
       const edge=v=>normalized(v.t/v.n);
       return `<small>${x.j+1}本目　最初 ${edge(mine[0])} → 最後 ${edge(mine.at(-1))}</small><br>`;
      }).join("")}</div>`;
   }).join("");
   return `<details><summary>AとBの動作ペース</summary><p>担当量が違う枠も、動作の秒数を${unit}あたりに換算して比べます。交代は除きます。</p>${person}<small>案ごとの値は試行の平均です。各試行の最初と最後は、その人の担当が2枠以上のときだけ表示します。</small></details>`;
  }
  function direction(a){
   const cols=a.groups.map(r=>{
    const part=w=>r.shifts.filter(x=>x.from===w).map(x=>x.t);
    return [part(0),part(1)];
   });
   return `<details><summary>渡す向きによる違い</summary>
    <p>全試行の該当する交代だけをまとめます。</p>
    ${[0,1].map(w=>`<h3>${badge(w)} → ${badge(1-w)}</h3>${cols.map((col,i)=>`<p>${phaseTitle[i]}　${col[w].length?"平均 "+avgText(avg(col[w]))+"（"+col[w].length+"回）／ 最長 "+sec(Math.max(...col[w])):"計測なし"}</p>`).join("")}`).join("")}
    <small>渡す側と受ける側を含む時間です。片方の責任や能力を表す数値ではありません。</small></details>`;
  }
  function rawRounds(s,a,saved){
   return `<details><summary>1本ずつ確認${saved?"":"・修正"}</summary>${a.totals.map((x,j)=>{
    const r=s.r[j];
    return `<div class="piece46"><b>${j+1}本目　${phaseTitle[x.k]} ／ ${span(x.total)}</b><small>${r.method}${r.rest==null?"":"　前の休み "+span(r.rest)}${r.flag?"　"+flags[r.flag]:""}</small>
      ${r.memo?`<p>${h(r.memo)}</p>`:""}
      ${x.pieces.map(v=>`<div class="row46"><span>${title(s.c,v)}</span><b>${sec(v.t)}</b></div>`).join("")}
      ${saved?"":button("adjust","この試行を修正",j,"wide46")}</div>`;
   }).join("")}</details>`;
  }
  function result(saved=null){
   const s=saved||draft(),a=analyze(s);
   recent=s;c=s.c;
   const roundInfo=a.pairs.map((v,i)=>`<p>${i===0?"前半":"後半"} ${order(c)[2*i]?"②→①":"①→②"}　${role(first(c,2*i))}先頭　${delta(v)}</p>`).join("");
   const flagList=s.r.map((r,j)=>r.flag?`${j+1}本目　${flags[r.flag]}`:"").filter(Boolean);
   const verify=saved?"":`<label class="verify46"><input type="checkbox" id="j46same"> 同じ2人・担当量・器具や負荷・動線で測った</label>`;
   const again=saved?card(`<h3>次の練習へ</h3><p>${split(c)}。交代練習に渡すのは最初の2本の分担のみです。既存の分担や記録を上書きしません。</p>
     <div class="g46">${button("plan","①で交代練習",0)}${button("plan","②で交代練習",1)}</div>
     ${!draft()?button("retry","順番を逆にして再テスト","","wide46"):"<small>再テストは途中のテストを終えてから。</small>"}`):"";
   const note=saved?`${s.note?card(`<h3>次に試すこと</h3><p>${h(s.note)}</p>`):""}`:
    `<label>次に試すこと（任意）<textarea id="j46note" rows="2" maxlength="160" placeholder="例　合図を一言にして、同じ配分で再計測"></textarea></label>`;
   show(saved?"past":"result",saved?"比較ノート":"2案の振り返り",
    `<div class="hero46" id="j46verdict">${outcome(a,!!s.same,s)}</div>
      <small>${stamp(s)}　${split(c)}${c.env?"　"+h(c.env):""}</small>
      ${verify}${flagList.length?`<p class="hint46">${flagList.join(" ／ ")}。結果は参考にしてください。</p>`:""}
      ${costRows(a)}${s.c.nRuns===4?card(`<h3>前半と後半</h3>${roundInfo}${a.flip?"<small>短い案が入れ替わりました。順番で差が出ていないか再確認してください。</small>":""}`):""}
      ${note}${again}${scenario(a)}${individual(s,a)}${direction(a)}${rawRounds(s,a,!!saved)}
      <p>手動の計測には押し遅れがあります。わずかな差や少数の試行で最適な方法は決まりません。</p>
      ${saved?button("erase","この比較を削除","","plain46"):""}`,
     homeBtn()+(saved?"":main("save","比較を保存")));
   hypothetical();
  }
  function saveResult(){
   if(history().length>=cap)return msg("保存は40件までです。一覧で不要な比較を選んで削除してください。途中のテストは残ります。");
   const s={...draft(),same:get("same").checked,note:get("note").value.trim()};
   if(store(null,[s,...history()])){result(s);msg("この端末の比較ノートに保存しました。")}
  }
  function plan(k){
   const conf=recent.c;
   const parts=work(conf,k,conf.lead).map(([w,n])=>[role(w),n*stride[conf.i]]);
   const plan46={size:2,aim:10,rows:[{i:conf.i,parts}]};
   leave(true);window.hyrox35.open({plan46});
  }

  function updatePlan(){
   c.n=Math.max(4,Math.min(c.n,station(c).q/stride[c.i]));
   c.a=Math.max(2,Math.min(c.a,c.n-2));
   const hi=Math.min(4,c.a,c.n-c.a);
   c.low=Math.max(1,Math.min(hi-1,c.low));
   c.high=Math.min(hi,Math.max(c.low+1,c.high));
   renderPlan();
  }
  function leave(force=false){
   if(view==="live"&&!freeze()&&!force&&!confirm("現在の途中時間を保存できません。前回の保存時点まで戻って閉じますか？"))return;
   if(!force&&!ok())return;
   halt();dlg.close();
  }
  function navigate(){leave(true)}
  function hide(e){
   if(e.type==="pagehide"||document.hidden)freeze("画面が隠れたため一時停止しました。");
  }
  function cleanup(){
   halt();document.removeEventListener("visibilitychange",hide);
   window.removeEventListener("pagehide",hide);window.removeEventListener("hashchange",navigate);dlg.remove();
  }
  window.addEventListener("hashchange",navigate);document.addEventListener("visibilitychange",hide);
  window.addEventListener("pagehide",hide);
  dlg.addEventListener("close",cleanup,{once:true});
  dlg.oncancel=e=>{e.preventDefault();leave()};
  dlg.oninput=e=>{
   if(e.target===get("what")){hypothetical();return}
   if(["setup","review","result"].includes(view))dirty=true;
   if(view==="review"&&e.target.dataset.idx46!==undefined)preview();
  };
  dlg.onchange=e=>{
   const el=e.target;
   if(view==="result"&&el===get("same")){get("verdict").innerHTML=outcome(analyze(recent),el.checked,recent);return}
   if(view!=="setup"||el.tagName!=="SELECT"||el===get("seed"))return;
   dirty=true;
   const n=Number(el.value);
   if(el===get("station")){c.i=n;c.n=base[n];c.a=c.n/2;c.low=1;c.high=2}
   if(el===get("total")){c.n=n;c.a=Math.ceil(n/2)}
   if(el===get("share"))c.a=n;
   if(el===get("low"))c.low=n;
   if(el===get("high"))c.high=n;
   updatePlan();
  };
  dlg.onclick=e=>{
   const b=e.target.closest("[data-h46]");if(!b||b.disabled)return;
   const op=b.dataset.h46,i=Number(b.dataset.k46);
   if(op==="exit"){leave();return}
   msg("");
   if(op==="home"){if(ok())home();return}
   if(view==="home"){
    if(op==="new")setupPage();
    if(op==="rec")result(history()[i]);
    if(op==="resume")ready();
    if(op==="drop"&&confirm("この途中のテストと未保存の結果だけを破棄しますか？")&&store(null))home();
    return;
   }
   if(view==="setup"){
    if(op==="prepare"){prepare();return}
    if(op==="seed"){
     const src=seed[+get("seed").value][1];
     Object.assign(c,{i:src.i,n:src.n,a:src.a,lead:src.lead});
     msg("以前の担当量を反映。負荷・担当名は実際の条件を確認してください。");
    }
    if(op==="equal"){c.a=Math.ceil(c.n/2);if(c.n%2)msg("単位が割り切れないためAが1単位多くなります。")}
    if(op==="length")c.nRuns=i;
    if(op==="reverse")c.rev=!!i;
    if(op==="lead")c.lead=i;
    if(op==="flip")c.flip=!!i;
    dirty=true;updatePlan();return;
   }
   if(op==="adjust"&&ok()){form(i);return}
   if(view==="ready"){
    if(op==="start")track(true);
    if(op==="manual")form(draft().r.length);
    return;
   }
   if(view==="live"){
    if(op==="lap")hit();
    if(op==="pause")togglePause();
    if(op==="undo")undo();
    if(op==="resetLive"){
     const running=start!==null;
     if(!freeze())return;
     if(confirm("この1本の計測を消して開始前に戻りますか？ ほかの本は残ります。")){
      if(store({...draft(),tail:null}))ready();
     }else if(running)togglePause();
    }
    if(op==="down"||op==="up"){
     const x=route(c,draft().r.length)[live.v.length];
     if(!x.exchange){live.counter=Math.max(0,Math.min(x.n,live.counter+(op==="up"?1:-1)));counter()}
    }
    return;
   }
   if(view==="review"){
    if(op==="accept")accept();
    if(op==="shift"||op==="shiftBack")shift(i,op==="shift"?1:-1);
    if(op==="again"||op==="undoEnd")resumeLast(op==="again");
    if(op==="backReview"&&ok()){if(review.clock)home();else ready()}
    return;
   }
   if(op==="save"&&view==="result")saveResult();
   if(op==="nudge"){
    const v=parse(get("what").value);
    if(v)get("what").value=dec(Math.max(1,Math.min(max,v+i))/10);
    hypothetical();
   }
   if(view==="past"){
    if(op==="retry")setupPage({...c,rev:!c.rev});
    if(op==="plan")plan(i);
    if(op==="erase"&&confirm("この比較1件を削除しますか？ 通常の練習記録や他の比較は残ります。")&&store(draft(),history().filter(x=>x.id!==recent.id)))home();
   }
  };
  if(!snap)show("invalid","ペア交代 A/Bテスト",card("端末の保存データを確認できません。上書きせずに停止しました。"));
  else home();
  dlg.showModal();
 }

 const css=`
 #hy46{box-sizing:border-box;position:fixed;inset:0;width:min(100%,530px);max-width:100%;height:min(96dvh,925px);max-height:100dvh;margin:auto;border:0;border-radius:19px;background:#f4f6f3;color:#202d30;overflow:hidden;overscroll-behavior:contain;padding:0;font:15px/1.5 system-ui;font-variant-numeric:tabular-nums}
 #hy46::backdrop{background:#0b1a20ca}
 #hy46[open]{display:flex;flex-direction:column}
 #hy46 *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
 #hy46 section{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:13px}
 #hy46 .head46,#hy46 .foot46,#hy46 .row46,#hy46 .bar46{display:flex;align-items:center;justify-content:space-between;gap:7px}
 #hy46 .head46,#hy46 .foot46{flex:none;padding:10px 13px;background:#fff}
 #hy46 .head46{font-size:17px;border-bottom:1px solid #dae2de}
 #hy46 .foot46{padding-bottom:max(10px,env(safe-area-inset-bottom));border-top:1px solid #dae2de}
 #hy46 .foot46:empty,#hy46 #j46msg:empty{display:none}
 #hy46 #j46msg{padding:9px 14px;color:#773c12;background:#fff1d5;font-size:13px;font-weight:650;max-height:20%;overflow:auto}
 #hy46 :is(button,input,select,textarea){border:1px solid #c7d5cf;border-radius:11px;min-height:44px;max-width:100%;background:#fff;color:#203636;font:700 14px/1.35 system-ui;padding:8px 11px;margin:0}
 #hy46 :is(input,select,textarea){display:block;width:100%;font-size:16px;font-weight:600;margin-top:4px}
 #hy46 select{text-overflow:ellipsis}
 #hy46 label{display:block;font-size:13px;font-weight:650;margin:5px 0 9px}
 #hy46 button{cursor:pointer;touch-action:manipulation}
 #hy46 button:disabled{opacity:.48;cursor:default}
 #hy46 button:active{transform:scale(.984)}
 #hy46 :focus-visible{outline:3px solid #088978;outline-offset:1px}
 #hy46 .big46{background:#086253;border:0;color:white;width:100%;font-size:16px;min-height:49px}
 #hy46 .foot46 .big46{flex:1}
 #hy46 .wide46{width:100%;margin:4px 0}
 #hy46 .mini46{font-size:13px;padding:6px 9px;min-height:37px}
 #hy46 .plain46{background:transparent;border:0;color:#96402b;font-size:13px}
 #hy46 .record46{display:block;text-align:left;width:100%;margin-top:8px;padding:11px}
 #hy46 .record46 b{display:block;margin:3px 0;font-size:16px}
 #hy46 .g46{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}
 #hy46 .g46 label{margin:0}
 #hy46 .sel46{background:#deeee7;border-color:#297b66;color:#095947}
 #hy46 .hero46,#hy46 .card46,#hy46 details{background:white;border-radius:16px;border:1px solid #dae3de;padding:13px;margin:0 0 10px}
 #hy46 details{margin-top:10px}
 #hy46 summary{cursor:pointer;font-weight:750}
 #hy46 :is(p,small){color:#506264;font-size:13px;line-height:1.55}
 #hy46 p{margin:9px 0}
 #hy46 h2,#hy46 h3{margin:4px 0;font-size:18px;line-height:1.4}
 #hy46 h2{font-size:23px}
 #hy46 .hero46{background:linear-gradient(125deg,#153840,#144e4d);color:#fff;padding:16px;border:0}
 #hy46 .hero46 h2{color:#e4ffac}
 #hy46 .hero46 :is(p,small){color:#d0efe3}
 #hy46 .hero46 .big46{background:#dafa91;color:#13353b;margin-top:7px}
 #hy46 .hint46{font-weight:700;color:#135347;background:#e0eee2;border-radius:11px;padding:10px;font-size:14px;margin:9px 0}
 #hy46 .piece46,#hy46 .pair46{border-top:1px solid #dbe5dd;padding-top:10px;margin-top:10px}
 #hy46 .chain46{display:flex;flex-wrap:wrap;gap:5px;font-size:14px;margin:10px 0}
 #hy46 .chain46 span{display:inline-flex;align-items:center;gap:5px;background:#f0f4f2;color:#21383d;font-weight:bold;border-radius:8px;padding-right:7px}
 #hy46 .badge46{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:8px;font-size:14px;font-weight:800;color:#fff}
 #hy46 .p460{background:#086854}
 #hy46 .p461{background:#6347a0}
 #hy46 .p462{background:#f99f4a}
 #hy46 .parts46,#hy46 .stack46,#hy46 .path46{display:flex;border-radius:6px;overflow:hidden;height:9px;margin:7px 0}
 #hy46 .stack46{height:13px;background:#062728;margin:5px 0 12px}
 #hy46 .stack46 .p460,#hy46 .legend46 span:nth-child(1)::before{background:#4ad9a9}
 #hy46 .stack46 .p461,#hy46 .legend46 span:nth-child(2)::before{background:#b19bec}
 #hy46 .legend46{display:flex;gap:13px;font-size:12px;margin-bottom:11px;color:#deece9}
 #hy46 .legend46 span::before{content:"";display:inline-block;border-radius:50%;width:9px;height:9px;background:#f99f4a;margin-right:4px}
 #hy46 .metric46{display:grid;grid-template-columns:.65fr 1fr 1fr 1.1fr;align-items:center;gap:4px;text-align:right;font-size:14px;min-height:37px;border-bottom:1px solid #e1e7e3}
 #hy46 .metric46>:first-child{text-align:left}
 #hy46 .verify46{display:flex;align-items:center;gap:6px;line-height:1.5;background:#e8f0e8;padding:10px;border-radius:11px}
 #hy46 .verify46 input{width:20px;height:20px;min-height:20px;flex:none;accent-color:#0b6350;margin:0}
 #hy46 .field46{display:grid;grid-template-columns:1fr minmax(75px,40%);gap:8px;align-items:center;margin:5px 0;padding:3px 6px}
 #hy46 .field46 input{text-align:right;margin:0}
 #hy46 .field46 label{font-size:15px;margin:0}
 #hy46 .handover46{background:#fff0df;color:#71441c;border-radius:12px}
 #hy46 .nudge46{display:flex;justify-content:flex-end;gap:5px;padding-bottom:5px}
 #hy46[data-state="live"]{background:#102429;color:#fff;height:100dvh;max-height:100dvh}
 #hy46[data-state="live"] :is(.head46,.foot46,details){background:#102429;border-color:#325052}
 #hy46[data-state="live"] :is(small,p){color:#bfd4d1}
 #hy46[data-state="live"] button{background:#234148;border-color:#3b595e;color:#fff}
 #hy46[data-state="live"] .big46{background:#deff97;color:#163431;border:0;font-size:23px;min-height:clamp(72px,13dvh,112px)}
 #hy46[data-state="live"] .swap46{background:#ffc381;color:#4c2d14}
 #hy46 .path46{gap:3px;height:8px;margin:10px 0}
 #hy46 .path46 i{background:#2f5355}
 #hy46 .path46 .current46{background:#f6ac56}
 #hy46 .path46 .finished46{background:#d3f896}
 #hy46 .panel46{padding:15px;border-radius:18px;background:#1b4944;text-align:center}
 #hy46 .panel46 h2{font-size:clamp(28px,8vw,42px);color:#dfff9c;line-height:1.15}
 #hy46 .panel46[data-swap="1"]{background:#664027}
 #hy46 .panel46[data-swap="1"] h2{color:#ffcf98}
 #hy46 #j46clock{display:block;font-size:clamp(48px,14vw,69px);line-height:1.22;letter-spacing:-1px}
 #hy46 #j46next{font-size:17px;margin-top:6px}
 #hy46 .count46{display:grid;grid-template-columns:auto 1fr auto;align-items:center;text-align:center;font-size:18px;gap:8px}
 #hy46 .count46 button{min-width:56px}
 #hy46 #j46counter{margin:12px 0}
 @media(max-width:350px){#hy46{border-radius:0;height:100dvh}#hy46 section{padding:10px}#hy46 .card46,#hy46 .hero46{padding:11px}#hy46 .metric46{font-size:13px}#hy46 .foot46{padding-left:9px;padding-right:9px}}
 @media(max-height:650px){#hy46 .panel46{padding:9px}#hy46 #j46clock{font-size:40px}#hy46 .head46{padding:5px 11px}}
 `;
 document.addEventListener("click",e=>{if(e.target.closest("[data-hy46]"))open()});
 return {entry,open};
})();

// 個人の実績を基準に、元の履歴・計時・既存の目標とは別に仮の配分を作る。すべて0.1秒の整数。
window.hy53=(()=>{
 const key='mp-hy53-v1';
 const kinds={r:'ラン',s:'種目',x:'移動'};
 const sum=a=>a.reduce((v,t)=>v+t,0),ds=t=>Math.round(t*10);
 const time=t=>hyC(Math.floor(t/10))+(t%10?'.'+t%10:'');
 const diff=t=>t===0?'±0秒':(t>0?'−':'＋')+Math.abs(t)/10+'秒';
 const remain=t=>t===0?'目標ぴったり':t>0?'あと '+t/10+'秒':'目標より '+Math.abs(t)/10+'秒速い';
 const sample=()=>{
  const s=[];
  [302,307,314,321,330,334,337,345].forEach((t,i)=>{
   s.push(['r',i,t],['s',i,[275,153,211,277,300,123,250,340][i]]);
  });
  s.push(['x',0,386]);
  return {k:'r',sample:true,m:1000,h:1,s,t:sum(s.map(a=>a[2])),id:'demo'};
 };
 function parse(l){
  if(!l.sample&&(l.d>today()||l.dv[0]!=='s'||l.h!==1||l.team40))return;
  const race=l.k==='r',n=l.s.filter(e=>e[0]==='r').length,sep=l.s.some(e=>e[0]==='x');
  if(race?n!==8||l.m!==1000:![2,4,8].includes(n)||![200,400,600,1000].includes(l.m))return;
  const meta=[];
  const add=(k,i,round,name)=>meta.push({k,i,round,name});
  for(let i=0;i<n;i++){
   add('r',i,i,'ラン '+(i+1));
   if(sep&&!race)add('x',i*2,i,(i+1)+'. '+HYS[i].n+'へ');
   add('s',i,i,HYS[i].n);
   if(sep&&!race&&i<n-1)add('x',i*2+1,i,(i+1)+'. '+HYS[i].n+'後');
  }
  if(sep&&race)add('x',0,-1,'ロックスゾーン合計');
  if(l.s.length!==meta.length||!meta.every((o,j)=>o.k===l.s[j][0]&&o.i===l.s[j][1]&&l.s[j][2]>=.1))return;
  const cells=meta.map((o,j)=>{
   const base=ds(l.s[j][2]);
   return {...o,j,base,cap:Math.floor(base/2)};
  });
  const total=ds(l.t),extra=total-sum(cells.map(a=>a.base));
  if(extra<0||(!race&&extra!==0)||!cells.some(c=>c.cap))return;
  const route=[l.dv,l.k,l.m,n,+sep].join('-');
  const id=l.id,day=l.d;
  // 保存した案が元のタイムに対応するかを簡易照合。履歴やメモのコピーは残さない。
  const stamp=[route,day,total,...cells.map(c=>c.base)].join('/').split('').reduce((s,c)=>(Math.imul(s,31)+c.charCodeAt(0))>>>0,7);
  return {id,cells,n,sep,race,day,total,extra,route,stamp,m:l.m,sample:!!l.sample,dv:l.dv,
   title:l.sample?'入力例 ・ 架空のラン８本と８種目':isoOf(l.d).replaceAll('-','/')+' '+(race?'大会':l.m+'m × '+n+'本')+' '+time(total)+' ・ '+hyDvName(l.dv)};
 }
 function pool(){
  const all=hyLogs(),seen=new Set(),dup=new Set();
  for(const a of all){if(seen.has(a.id))dup.add(a.id);seen.add(a.id)}
  return all.filter(a=>!dup.has(a.id)).map(parse).filter(Boolean).sort((a,b)=>b.day-a.day||a.id.localeCompare(b.id));
 }
 // 指定された秒数だけを配分。均等の場合は上限に届いた区間を外し、残りを再配分する。
 function distribute(rows,budget,even){
  if(!rows.length||budget<0||budget>sum(rows.map(c=>c.cap)))return null;
  const result=new Map();let left=budget,a=[...rows];
  while(a.length){
   const w=c=>even?1:c.base,den=sum(a.map(w));
   const filled=a.filter(c=>left*w(c)>=c.cap*den);
   if(filled.length){
    for(const c of filled){result.set(c.j,c.cap);left-=c.cap}
    a=a.filter(c=>!result.has(c.j));continue;
   }
   const order=a.map(c=>({j:c.j,v:Math.floor(left*w(c)/den),f:(left*w(c))%den})).sort((x,y)=>y.f-x.f||x.j-y.j);
   const rest=left-sum(order.map(c=>c.v));
   order.forEach((c,i)=>result.set(c.j,c.v+(i<rest?1:0)));left=0;break;
  }
  return left?null:result;
 }
 function entry(dashboard=false){
  if(timerInUse()||dashboard&&!pool().length)return '';
  return '<button class="simulate53" type="button" data-h53><span><b>短縮シミュレーター</b><small>どこで何秒縮める？　２案を比べて練習へ</small></span><i aria-hidden="true">›</i></button>';
 }
 const timerInUse=()=>hyRun()||HYT.end||HYT.add;
 function open(id=''){
  if($('hyd53')||timerInUse())return;
  const d=document.createElement('dialog');
  d.id='hyd53';d.setAttribute('aria-labelledby','h53Title');
  d.innerHTML=`<header><div><small>HYROX　／　個人</small><h2 id="h53Title">短縮シミュレーター</h2></div><button type="button" data-sim="exit">閉じる</button></header><div id="h53zone"></div><div id="h53msg" role="status"></div><footer></footer>`;
  document.body.appendChild(d);
  const el=id=>d.querySelector('#h53'+id),zone=el('zone'),say=t=>el('msg').textContent=t,foot=d.querySelector('footer');
  const b=(k,t,cls='',attr='')=>`<button type="button" data-sim="${k}" class="${cls}" ${attr}>${t}</button>`;
  const opt=(a,p)=>a.map(([k,t])=>`<option value="${k}"${k===p?' selected':''}>${esc(t)}</option>`).join('');
  const select=(k,a,p,label)=>`<select id="h53${k}" aria-label="${label}">${opt(a,p)}</select>`;
  const disabled=a=>a?' disabled':'';
  const available=pool(),examples=[...available,parse(sample())];
  const read=()=>{try{return localStorage.getItem(key)}catch{return undefined}};
  let raw=read(),plans={},source,goal,cut,pins,focus=0,view='',history=[],savedState='',openPlans=false;
  function loadPlans(){
   let data;
   try{data=JSON.parse(raw||'{}')}catch{}
   plans={};
   if(!data||typeof data!=='object')return;
   for(const slot of ['A','B']){
    const p=data[slot],o=p&&available.find(a=>a.id===p.id&&a.stamp===p.stamp);
    if(o&&Number.isInteger(p.goal)&&p.goal>0&&p.goal<=sum(o.cells.map(c=>c.cap))&&Array.isArray(p.cut)&&p.cut.length===o.cells.length&&p.cut.every((n,i)=>Number.isInteger(n)&&Math.abs(n)<=o.cells[i].cap)&&Array.isArray(p.pins)&&p.pins.length===o.cells.length&&p.pins.every(x=>typeof x==='boolean'))plans[slot]=p;
   }
  }
  loadPlans();
  const slots=()=>Object.keys(plans).filter(k=>plans[k].id===source.id);
  const fresh=()=>source.sample||pool().some(l=>l.id===source.id&&l.stamp===source.stamp);
  const snap=()=>({id:source.id,stamp:source.stamp,goal,cut:[...cut],pins:[...pins]});
  const serial=p=>JSON.stringify([p.goal,p.cut,p.pins]);
  const dirty=()=>serial(snap())!==savedState&&!slots().some(k=>serial(plans[k])===serial(snap()));
  const okDiscard=(next=false)=>!dirty()||confirm(next?'選んだ区間だけを引き継ぎます。配分を保存せずに反復練習へ進みますか？':'保存していない配分を破棄しますか？');
  const restore=p=>{goal=p.goal;cut=[...p.cut];pins=[...p.pins]};
  const mark=()=>{history.push(snap());if(history.length>50)history.shift()};
  const gain=()=>sum(cut),max=()=>sum(source.cells.map(c=>c.cap)),groups=()=>Object.keys(kinds).filter(k=>source.cells.some(c=>c.k===k));
  const current=()=>source.cells[focus];
  const total=(k,from=cut)=>sum(source.cells.filter(c=>c.k===k).map(c=>from[c.j]));
  const goalTxt=()=>time(source.total-goal);
  const kindNote=()=>source.sample?'架空の例です。計測記録には残りません。':source.race?'大会の記録　'+hyDvName(source.dv):source.m+'m × '+source.n+'本　'+hyDvName(source.dv);
  const movement=()=>!source.sep?'移動の別計時がないため単独では調整できません。':source.race?'ロックスゾーンは合計だけを調整します。':'器具への移動と次のランまでの移動を分けて調整できます。';
  const extra=()=>source.extra?'合計と区間の差 '+time(source.extra)+' はそのまま残します。':'';
  function begin(l){
   source=l;focus=0;history=[];goal=Math.min(max(),Math.max(1,Math.min(600,Math.round(l.total*.025/10)*10)));
   cut=l.cells.map(()=>0);pins=l.cells.map(()=>false);savedState=serial(snap());openPlans=!!slots().length;
   editor();
  }
  function render(next,html,actions,top=0){
   view=next;zone.innerHTML=html;foot.innerHTML=actions;say('');zone.scrollTop=top;
  }
  function hero(){
   const gap=goal-gain();
   return `<div class="score53"><div class="times53"><div><small>${source.sample?'入力例':'元の合計'}</small><strong>${time(source.total)}</strong></div><i aria-hidden="true">→</i><div><small>試算　${diff(gain())}</small><strong>${time(source.total-gain())}</strong></div></div>
   <div class="progress53"><i style="width:${Math.max(0,Math.min(100,gain()*100/goal))}%"></i></div><div class="pair53"><span>目標 ${goalTxt()}</span><b>${remain(gap)}</b></div></div>`;
  }
  function byKind(){
   const k=current().k;
   return groups().map(a=>b('tag-'+a,kinds[a]+'<strong>'+diff(total(a))+'</strong>','','aria-pressed="'+(a===k)+'"')).join('');
  }
  function card(c){
   const used=cut[c.j],siblings=source.cells.filter(a=>a.k===c.k);
   return `<div class="nav53">${b('prev','‹','','aria-label="前の区間"'+disabled(siblings.length<2))}${select('row',siblings.map(a=>[a.j,a.name+(pins[a.j]?' ・固定':'')+(cut[a.j]?' '+diff(cut[a.j]):'')]),focus,'調整する区間')}${b('next','›','','aria-label="次の区間"'+disabled(siblings.length<2))}</div>
    <div class="pair53"><small>${c.k==='r'?source.m+'m　':c.round<0?'計８種目分　':''}${time(c.base)} → <b id="h53after">${time(c.base-used)}</b></small>${b('pin',pins[c.j]?'固定中 ✓':'固定する','pin53','aria-pressed="'+pins[c.j]+'"')}</div>
    <div class="adjust53">${b('slower','＋5秒','','aria-label="区間タイムを5秒長くする"')}<b id="h53change">${diff(used)}</b>${b('faster','−5秒','','aria-label="区間タイムを5秒短くする"')}</div>
    <input type="range" id="h53slider" min="${-c.cap}" max="${c.cap}" step="1" value="${used}" aria-label="短縮する秒数" aria-valuetext="${diff(used)}">
    <div class="pair53 scale53"><span>← 長く</span><span>短く →</span></div>
    <details><summary>正確な秒数を入力・元に戻す</summary><label>変更後の秒数（0.1秒単位）<input id="h53exact" inputmode="decimal" value="${(c.base-used)/10}" maxlength="8"></label><div class="pair53">${b('resetCell','この区間を戻す')+b('exact','入力を使う','go53')}</div></details>`;
  }
  function editor(top=0){
   const recent=Object.keys(plans);
   const srcOptions=examples.map(l=>{
    const at=recent.filter(k=>plans[k].id===l.id);
    return [l.id,(at.length?at.join('・')+'案　':'')+l.title];
   });
   render('edit',`<label class="source53">${select('source',srcOptions,source.id,'基準にする記録')}</label>
    ${source.sample?'<p class="warn53">架空の例です。計測した記録には残りません。</p>':''}
    <div id="h53score">${hero()}</div>
    <div class="pair53 title53">${b('goal','目標を変更　›','plain53')}<small>手動変更は自動で固定</small></div>
    <div class="tabs53" id="h53tags">${byKind()}</div><section id="h53cell">${card(current())}</section>
    <p>${movement()}${extra()}</p>
    ${!source.sample?`<details id="h53shelf" ${openPlans?'open':''}><summary>２つの案を保存・比較${slots().length?'　'+slots().join(' / '):''}</summary>
      <p>この端末に全記録で共通の２枠。実績は変わりません。</p>
      ${['A','B'].map(k=>{
       const plan=plans[k],same=plan?.id===source.id;
       return `<div class="plan53"><b>${k}案　${same?time(source.total-sum(plan.cut)):plan?'別の記録で使用中':'空き'}</b><div>${same?b('read-'+k,'開く'):''}${b('save-'+k,k+'に保存')}${plan?b('remove-'+k,'削除'):''}</div></div>`;
      }).join('')}
      ${slots().length===2?b('compare','ＡとＢを比較する','full53'):''}
      ${recent.length?'':raw&&raw!=='{}'?b('clear','参照できない配分を消す','full53'):''}
     </details>`:''}
    <details><summary>使える記録・計算の範囲</summary><p>「はかる」で個人のランと種目を標準の順・種目量で２、４、８組計測。または大会のランと種目を８組すべて入力します。区間数が合わない、区間合計が総時間を超えるなどの記録は使いません。</p>
    <p>手動の調整は各区間の元の長さの半分まで。自動配分は短縮のみです。すべて計算用の仮定で、達成予測や公式判定ではありません。</p>
    ${source.sample&&location.hash==='#hytime'?b('enter','大会結果を入力する','full53'):''}${source.sample&&!recent.length&&raw&&raw!=='{}'?b('clear','参照できない配分を消す','full53'):''}</details>`,
    b('undo','戻す','',disabled(!history.length))+b('allocate','残りを配分')+b('result','結果を見る','go53'),top);
   const slider=el('slider');
   let holding=false;
   slider.oninput=()=>{
    if(!holding){mark();holding=true}
    const cell=current();cut[focus]=+slider.value;pins[focus]=true;
    el('score').innerHTML=hero();el('tags').innerHTML=byKind();
    el('after').textContent=time(cell.base-cut[focus]);el('change').textContent=diff(cut[focus]);
    el('exact').value=(cell.base-cut[focus])/10;slider.setAttribute('aria-valuetext',diff(cut[focus]));
    const pin=d.querySelector('[data-sim=pin]');pin.textContent='固定中 ✓';pin.setAttribute('aria-pressed','true');
    d.querySelector('[data-sim=undo]').disabled=false;say('');
   };
   slider.onchange=()=>{holding=false;el('row').selectedOptions[0].textContent=current().name+' ・固定 '+diff(cut[focus])};
   if(el('shelf'))el('shelf').ontoggle=()=>{const s=el('shelf');if(s)openPlans=s.open};
  }
  const parseSec=x=>{const v=x.normalize('NFKC').trim();return /^\d{1,5}(\.\d)?$/.test(v)?ds(+v):NaN};
  const back=()=>b('back','調整に戻る');
  function goalScreen(){
   render('goal',`${hero()}<section><h3>何秒縮めますか？</h3>
    <div class="quick53">${[10,30,60,120,300].filter(n=>n*10<=max()).map(n=>b('quick-'+n,n+'秒')).join('')}</div>
    <label>縮めたい合計（秒）<input id="h53seconds" value="${goal/10}" maxlength="8" inputmode="decimal"></label>
    <label>またはゴールタイム<input id="h53finish" value="${goalTxt()}" placeholder="1:20:00" maxlength="10" autocomplete="off"></label>
    <p>一方を変更するともう一方も更新されます。すでに調整した区間はそのままです。</p>
    <small>初期値は元の約2.5％、最大60秒の例です。記録から予測した値ではありません。</small></section>`,
    back()+b('applyGoal','目標を決める','go53'));
   const display=v=>{
    const ok=Number.isInteger(v)&&v>0&&v<=max();
    foot.querySelector('[data-sim=applyGoal]').disabled=!ok;
    say(ok?'短縮目標 '+v/10+'秒　→　'+time(source.total-v):'短縮は0.1〜'+max()/10+'秒。タイムは 分:秒 または 時:分:秒 で入力してください。');
    return ok;
   };
   el('seconds').oninput=()=>{const n=parseSec(el('seconds').value);el('finish').value=display(n)?time(source.total-n):''};
   el('finish').oninput=()=>{
    const x=el('finish').value.trim().normalize('NFKC');
    const match=x.match(/^((?:\d{1,2}:)?\d{1,2}:\d{2}|\d{3,6})(?:\.(\d))?$/);
    const n=match?source.total-ds(hyRead(match[1]))-Number(match[2]||0):NaN;
    el('seconds').value=display(n)?n/10:'';
   };
  }
  const sums=(a,p)=>groups().map(k=>`<div class="trio53"><b>${kinds[k]}</b><span>${diff(total(k,a))}</span><strong>${diff(total(k,p))}</strong></div>`).join('');
  let proposed=null;
  function allocate(){
   const combos=[['all','全区間'],...groups().map(k=>[k,kinds[k]+'のみ']),['late','後半のランのみ']];
   render('allocation',`${hero()}<section><h3>残りを振り分ける</h3>
    <label>対象${select('scope',combos,'all','配分先')}</label>
    <label>分け方${select('method',[['ratio','元の時間に比例'],['flat','同じ秒数ずつ']],'ratio','配分方法')}</label>
    <p>手動で固定した区間と対象外は維持。対象内の未固定分だけ再計算します。</p>
    <div id="h53proposal"></div></section>`,back()+b('applySplit','この配分を使う','go53'));
   const refresh=()=>{
    const k=el('scope').value,inside=c=>k==='all'||c.k===k||k==='late'&&c.k==='r'&&c.round>=source.n/2;
    const target=source.cells.filter(c=>inside(c)&&!pins[c.j]);
    const budget=goal-gain()+sum(target.map(c=>cut[c.j]));
    const m=distribute(target,budget,el('method').value==='flat');
    proposed=m?source.cells.map(c=>m.get(c.j)??cut[c.j]):null;
    const valid=m&&proposed.some((v,i)=>v!==cut[i]);
    foot.querySelector('[data-sim=applySplit]').disabled=!valid;
    el('proposal').innerHTML=m?`<div class="trio53"><small>${target.length}区間</small><small>現在</small><small>変更後</small></div>${sums(cut,proposed)}
    <p>試算 ${time(source.total-sum(proposed))}　／　0.1秒単位</p>`:'';
    say(valid?'対象の'+target.length+'区間に計 '+budget/10+'秒を配分します。':m?'今の配分と同じです。':!target.length?'対象がすべて固定されています。':budget<0?'対象外だけで目標を超えています。':'対象内で縮められるのは最大 '+sum(target.map(c=>c.cap))/10+'秒です。対象か目標を変更してください。');
   };
   el('scope').onchange=el('method').onchange=refresh;refresh();
  }
  function compare(){
   const a=plans.A,p=plans.B;
   if(!a||!p||slots().length!==2)return;
   render('compare',`<h3>どちらで試しますか？</h3><p>${esc(source.title)}</p><section>
    <div class="trio53"><small>２案の比較</small><b>Ａ案</b><b>Ｂ案</b></div>
    <div class="trio53"><b>試算</b><strong>${time(source.total-sum(a.cut))}</strong><strong>${time(source.total-sum(p.cut))}</strong></div>
    <div class="trio53"><b>目標</b><span>${time(source.total-a.goal)}</span><span>${time(source.total-p.goal)}</span></div>${sums(a.cut,p.cut)}</section>
    <h3>差のある区間</h3><p>各案の区間タイムです。固定の違いは含めません。</p>
    <section>${source.cells.filter(c=>a.cut[c.j]!==p.cut[c.j]).map(c=>`<div class="trio53"><b>${c.name}</b><span>${time(c.base-a.cut[c.j])}</span><strong>${time(c.base-p.cut[c.j])}</strong></div>`).join('')||'区間ごとのタイムは同じです。'}</section>`,back()+b('read-A','Ａを開く')+b('read-B','Ｂを開く','go53'));
  }
  function results(){
   const steps=source.cells;
   const changes=[...steps].filter(c=>cut[c.j]).sort((a,b)=>cut[b.j]-cut[a.j]);
   const pick=changes[0]||current();
   const later=available.filter(o=>o.route===source.route&&o.day>source.day);
   let elapsed=0;
   const lines=steps.map(c=>{
    const t=c.base-cut[c.j];elapsed+=t;
    return `<div class="rows53">${b('focus-'+c.j,c.name,'plain53')}<span>${time(t)}<small>${diff(cut[c.j])}</small></span><b>${time(elapsed)}</b></div>`;
   }).join('');
   const sample=source.sample,chosen=[pick,...changes,current(),...steps].filter((c,i,a)=>a.indexOf(c)===i);
   render('result',`${hero()}<p>${esc(kindNote())}　${extra()}</p>
    <section><h3>次の練習で確かめる</h3>
    ${select('trial',chosen.map(c=>[c.j,c.name+'　'+diff(cut[c.j])]),pick.j,'練習する区間')}
    <div id="h53drill"></div>${sample?'<small>自分の記録を選ぶと反復練習に進めます。</small>':b('drill','反復練習の設定へ','full53 go53')}</section>
    ${changes.length?`<details open><summary>試算を変えた ${changes.length}区間</summary>${changes.map(c=>`<div class="gains53">${b('focus-'+c.j,c.name,'plain53')}<div><i class="${cut[c.j]<0?'more53':''}" style="width:${Math.abs(cut[c.j])*100/Math.max(...changes.map(c=>Math.abs(cut[c.j])))}%"></i></div><b>${diff(cut[c.j])}</b></div>`).join('')}</details>`:''}
    <details id="h53chart"><summary>区間タイムと累計</summary>
    <p>${source.race&&source.sep?'移動は合計だけを最後に足すため、途中の累計は移動を除いた値です。':source.race?'入力した区間だけの累計です。':'計測した区間順の通過目安です。'}${extra()}</p>
    <div class="rows53"><small>タップで調整</small><small>試算</small><small>累計</small></div>
    ${lines}${source.extra?`<div class="rows53"><b>内訳外</b><span>${time(source.extra)}</span><b>${time(elapsed+source.extra)}</b></div>`:''}</details>
    ${later.length?`<details id="h53verify"><summary>後日の実績と照合</summary><small>同じ部門・距離・順番・移動の計り方の記録です。会場や体調は考慮しません。</small>${select('follow',later.map(o=>[o.id,o.title]),later[0].id,'後日の記録')}<div id="h53verified"></div></details>`:''}
    ${!sample?'<p>反復は短い練習です。距離や量が違うため、ここでの秒数は反復の目標として自動設定しません。</p>':''}`,
    back()+(sample?'':b('shelf','保存・比較','go53')));
   const drill=()=>{
    const c=steps[+el('trial').value],total=c.round<0;
    const station=total?'<label>移動を試す種目'+select('station',HYS.map((s,i)=>[i,s.n]),0,'移動を試す種目')+'</label>':'';
    el('drill').innerHTML=`<p class="trial53">${time(c.base)} → ${time(c.base-cut[c.j])}　${diff(cut[c.j])}</p>${station}
    <p>${total?'合計の内訳は不明です。練習する種目を選びます。':c.k==='x'?(c.i%2?HYS[c.round].n+'から次のランまでを別計時。':'ランから'+HYS[c.round].n+'までを別計時。'):c.k==='r'?'ランと次の'+HYS[c.round].n+'を続けて計測。':HYS[c.round].n+'をランの後に試します。'}</p>`;
   };
   el('trial').onchange=drill;drill();
   if(later.length){
    const check=()=>{
     const l=later.find(o=>o.id===el('follow').value);
     const gap=source.total-gain()-l.total;
     const rows=steps.map(c=>({c,gap:c.base-cut[c.j]-l.cells[c.j].base})).sort((a,b)=>a.gap-b.gap);
     el('verified').innerHTML=`<p>試算との合計差　<b>${diff(gap)}</b>　／　試算以内 ${rows.filter(r=>r.gap>=0).length}区間</p>
      <p>＋は試算より時間がかかった区間です。${l.extra||source.extra?'合計差には内訳外の時間差も含みます。':''}</p>
      <div class="trio53"><small>区間</small><small>後日実績</small><small>試算との差</small></div>
      ${rows.map(({c,gap})=>`<div class="trio53">${b('focus-'+c.j,c.name,'plain53')}<span>${time(l.cells[c.j].base)}</span><b>${diff(gap)}</b></div>`).join('')}`;
    };
    el('follow').onchange=check;check();
   }
  }
  function persist(slot,remove){
   if(!fresh())return say('元の記録が変わりました。いったん閉じて確認してください。');
   if(source.sample&&slot)return;
   if(raw===undefined||read()!==raw)return say('保存欄を確認できません。閉じてからもう一度お試しください。');
   if((plans[slot]||!slot)&&!confirm(!slot?'参照できない配分を削除しますか？':slot+'案を'+(remove?'削除':'上書き')+'しますか？'))return;
   const next={...plans};
   if(slot){if(remove)delete next[slot];else next[slot]=snap()}
   if(!keep(key,next))return say('保存できません。空き容量を確認してください。');
   raw=read();loadPlans();openPlans=true;editor(zone.scrollTop);
   say(!slot?'参照できない配分を削除しました。':slot+'案を'+(remove?'削除しました。':'この端末に保存しました。'));
  }
  function setCut(v){
   const c=current(),value=Math.max(-c.cap,Math.min(c.cap,v));
   if(!Number.isInteger(v))return;
   if(value!==cut[focus]){mark();cut[focus]=value;pins[focus]=true;editor(zone.scrollTop)}
   if(value!==v)say('調整範囲の端まで変更しました。');
  }
  function close(){if(d.open)d.close()}
  d.onclose=()=>{window.removeEventListener('hashchange',close);d.remove()};
  d.oncancel=e=>{e.preventDefault();if(view!=='edit')editor();else if(okDiscard())close()};
  window.addEventListener('hashchange',close);
  d.onchange=e=>{
   if(e.target===el('source')){
    const id=e.target.value;
    if(!okDiscard()){e.target.value=source.id;return}
    begin(examples.find(o=>o.id===id));
   }
   if(e.target===el('row')){focus=+e.target.value;editor(zone.scrollTop)}
  };
  d.onclick=e=>{
   const tapped=e.target.closest('[data-sim]');if(!tapped||tapped.disabled)return;
   const [k,arg]=tapped.dataset.sim.split('-');
   if(k==='exit'){if(okDiscard())close();return}
   if(k==='back')return editor();
   if(k==='goal')return goalScreen();
   if(k==='quick'){el('seconds').value=arg;return el('seconds').oninput()}
   if(k==='applyGoal'){
    const goalNew=parseSec(el('seconds').value);
    if(!Number.isInteger(goalNew)||goalNew<1||goalNew>max())return;
    if(goal!==goalNew){mark();goal=goalNew}return editor();
   }
   if(k==='tag'){focus=source.cells.find(c=>c.k===arg).j;return editor(zone.scrollTop)}
   if(k==='focus'){focus=+arg;return editor()}
   if(k==='prev'||k==='next'){
    const siblings=source.cells.filter(c=>c.k===current().k);
    focus=siblings[(siblings.indexOf(current())+(k==='next'?1:-1)+siblings.length)%siblings.length].j;
    return editor(zone.scrollTop);
   }
   if(k==='slower'||k==='faster')return setCut(cut[focus]+(k==='slower'?-50:50));
   if(k==='exact'){
    const c=current(),v=c.base-parseSec(el('exact').value);
    if(!Number.isInteger(v)||Math.abs(v)>c.cap)return say('秒数は '+(c.base-c.cap)/10+'〜'+(c.base+c.cap)/10+' の範囲で入力してください。');
    return setCut(v);
   }
   if(k==='pin'||k==='resetCell'){
    mark();if(k==='resetCell'){cut[focus]=0;pins[focus]=false}else pins[focus]=!pins[focus];return editor(zone.scrollTop);
   }
   if(k==='undo'){if(history.length)restore(history.pop());return editor(zone.scrollTop)}
   if(k==='allocate')return allocate();
   if(k==='applySplit'&&proposed){mark();cut=proposed;proposed=null;editor();return say('未固定の区間に配分しました。結果で内訳を確認できます。')}
   if(k==='result')return results();
   if(k==='save'||k==='remove'||k==='clear')return persist(arg,k==='remove');
   if(k==='shelf'){openPlans=true;editor();el('shelf').scrollIntoView({block:'nearest'});return}
   if(k==='compare')return compare();
   if(k==='read'&&slots().includes(arg)){
    if(!fresh())return say('元の記録を確認できません。');
    mark();restore(plans[arg]);editor();return say(arg+'案を開きました。「戻す」で前の配分に戻れます。');
   }
   if(k==='enter'&&!timerInUse()&&okDiscard()){close();HYT.add=1;hyDraw();scrollTo(0,0);return}
   if(k==='drill'&&!source.sample){
    if(!fresh())return say('元の記録を確認できません。');
    if(timerInUse()||HI.run||CWT.run||SWL.run)return say('進行中の計時や未保存の結果を確認してください。');
    const c=source.cells[+el('trial').value],station=c.round<0?+el('station').value:c.round;
    if(!okDiscard(true))return;
    const cue=c.name+'　'+time(c.base)+' → '+time(c.base-cut[c.j])+' の試算。距離と量が異なるので、反復の目標タイムではありません。';
    close();window.hy37.open(source.id,{station,cue,pair:c.k==='x'&&!source.race&&c.i%2===1});
   }
  };
  begin(examples.find(l=>l.id===id)||available.find(l=>l.dv===hyDv(hyGet()))||examples[0]);d.showModal();
 }
 document.addEventListener('click',e=>{const btn=e.target.closest('[data-h53]');if(btn)open(btn.dataset.h53)});
 return Object.freeze({open,entry,pool});
})();

// ２人の測定ペースを共通の単位で比べ、既存の交代計時用の分担を作る。
// 表示時刻は0.1秒の整数。距離・回数は各種目の最小刻みの整数で保持。
window.hy56=(()=>{
 const key='mp-hy-pair-clock56',units=[50,12.5,12.5,5,50,10,5,1],strategies=['持ち時間','同じ量','累計で調整'];
 const maximum=i=>HYS[i].q/units[i],qty=(i,n)=>n*units[i]+HYS[i].u;
 const dec=t=>Math.round(t*10),time=t=>hyC(Math.floor(t/10))+(t%10?'.'+t%10:''),seconds=t=>t/10+'秒';
 const delta=t=>t===0?'同じ':(t<0?'−':'＋')+seconds(Math.abs(t));
 const sum=a=>a.reduce((v,x)=>v+x,0);
 const int=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
 const seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 const copy=o=>JSON.parse(JSON.stringify(o)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const nums=v=>{
  const s=String(v).normalize('NFKC').trim();
  if(/^\d{1,5}(?:\.\d)?$/.test(s))return dec(+s);
  const p=s.match(/^(\d{1,3}):([0-5]\d)(?:\.(\d))?$/);
  return p?(+p[1]*60+(+p[2]))*10+(+p[3]||0):NaN;
 };
 const limits=r=>[Math.floor((r.turns+1-r.first)/2),r.n-Math.floor((r.turns+r.first)/2)];
 const valid=r=>!!r&&int(r.i,0,7)&&int(r.n,2,maximum(r.i))&&int(r.first,0,1)&&int(r.turns,2,Math.min(8,r.n))&&int(r.swap,0,6000)&&
   ['a','b'].every(k=>int(r[k],1,maximum(r.i))&&int(r[k+'t'],r[k],360000))&&(r.lock===null||int(r.lock,...limits(r)))&&['manual','example','log'].includes(r.source)&&
   (r.source!=='log'||int(r.date,18000,today()));
 const defaults=i=>({i,n:maximum(i),first:0,turns:Math.min(4,maximum(i)),swap:50,a:Math.max(1,Math.floor(maximum(i)/4)),b:Math.max(1,Math.floor(maximum(i)/4)),at:0,bt:0,lock:null,source:'manual',date:0});
 const label=r=>r.source==='example'?'架空の例':r.source==='log'?isoOf(r.date)+' の計時':'入力値';
 const stamp=r=>HYS[r.i].n+'　'+qty(r.i,r.n);
 const badge=n=>'<b class="person56 '+(n?'b56':'a56')+'">'+(n?'B':'A')+'</b>';
 const b=(k,t,cls='',a='')=>`<button type="button" data-p56="${k}" class="${cls}" ${a}>${t}</button>`;
 const off=v=>v?'disabled':'',pressed=v=>'aria-pressed="'+v+'"';
 const select=(id,values,chosen,title)=>`<select aria-label="${title}" id="p56${id}">${values.map(([k,s])=>`<option value="${k}"${k===chosen?' selected':''}>${esc(s)}</option>`).join('')}</select>`;
 const input=(id,v,label,ph)=>`<input id="p56${id}" inputmode="decimal" aria-label="${label}" value="${esc(String(v))}" placeholder="${ph}" maxlength="9" autocomplete="off">`;
 const merge=(a,b)=>a===b?'同じ時間':(a>b?'A':'B')+'が'+seconds(Math.abs(a-b))+'長い';
 function measured(){
  const out=[],logs=hyLogs().filter(l=>l.d<=today()&&l.team40?.size===2).sort((a,b)=>b.d-a.d||b.team40.at-a.team40.at);
  for(const l of logs){
   let k=0;
   for(const [j,x] of l.team40.rows.entries()){
    const r={...defaults(x.i),a:0,b:0,at:0,bt:0,swap:0,first:x.parts[0][0]==='A'?0:1,turns:x.parts.length,source:'log',date:l.d};
    for(const [z,[who,q]] of x.parts.entries()){
     const side=who.toLowerCase(),move=dec(l.team40.hit[k++]),work=dec(l.team40.hit[k++]);
     if(z)r.swap+=move;
     r[side]+=q/units[r.i];r[side+'t']+=work;
    }
    k++;r.n=r.a+r.b;r.swap=Math.round(r.swap/(r.turns-1));
    if(valid(r))out.push({r,id:l.id,j,title:isoOf(l.d)+'　'+(j+1)+'番目 '+qty(r.i,r.n)+'　'+hyDvName(l.dv)});
   }
  }
  return out;
 }
 // 各人の合計量を先に決めてから、割り切れない刻みだけ各人の前の枠へ回す。
 function split(r,mode,carry=0){
  const [lo,hi]=limits(r);
  const choices=seq(lo,hi).map(a=>{
   const at=Math.round(a*r.at/r.a),bt=Math.round((r.n-a)*r.bt/r.b);
   return {a,b:r.n-a,at,bt,gap:at-bt,score:mode===1?Math.abs(2*a-r.n):Math.abs(at-bt+(mode===2?carry:0))};
  });
  choices.sort((u,v)=>u.score-v.score||(mode===1?0:u.at+u.bt-v.at-v.bt)||(r.first?u.a-v.a:v.a-u.a));
  const best=choices.find(x=>x.a===r.lock)||choices[0];
  const assigned=[best.a,best.b],slots=[lo,r.n-hi],pace=[r.at/r.a,r.bt/r.b],done=[0,0],used=[0,0];
  let tally=0;
  const parts=seq(0,r.turns-1).map(k=>{
   const who=(r.first+k)%2,count=slots[who],q=Math.floor(assigned[who]/count)+(used[who]++<assigned[who]%count?1:0);
   const begin=done[who];done[who]+=q;tally+=q;
   return {who,q,tally,t:Math.round(done[who]*pace[who])-Math.round(begin*pace[who]),extra:q>Math.floor(assigned[who]/count)};
  });
  const swaps=(r.turns-1)*r.swap;
  return {...best,r,parts,swaps,total:best.at+best.bt+swaps,lo,hi};
 }
 function calculate(rows,mode){
  let carry=0;
  const items=rows.map(r=>{const v=split(r,mode,carry);carry+=v.gap;return v});
  const add=k=>sum(items.map(v=>v[k]));
  return {items,at:add('at'),bt:add('bt'),total:add('total'),swaps:add('swaps'),count:sum(rows.map(r=>r.turns-1))};
 }
 const entry=()=>'<button type="button" class="open56" data-h56><span><b>ペアの持ち時間</b><small>２人のペースで分担を試算</small></span><i aria-hidden="true">›</i></button>';
 const read=()=>{try{return localStorage.getItem(key)}catch{return undefined}};
 function decode(raw){
  try{
   const data=JSON.parse(raw);
   if(data&&int(data.mode,0,2)&&Array.isArray(data.rows)&&data.rows.length&&data.rows.length<=8&&data.rows.every(valid))return data;
  }catch{}
 }
 const pretty=(v,withTime=true)=>v.parts.map(p=>`<span class="chip56">${badge(p.who)}${qty(v.r.i,p.q)}${withTime?'<small>'+time(p.t)+'</small>':''}</span>`).join('');
 const pair=(v)=>`<div class="split56">
   <div>${badge(0)}<strong>${qty(v.r.i,v.a)}</strong><small>${time(v.at)}</small></div>
   <div>${badge(1)}<strong>${qty(v.r.i,v.b)}</strong><small>${time(v.bt)}</small></div>
  </div>`;
 const timerBusy=()=>hyRun()||HYT.end||HYT.add||$('hyrox35')?.open||$('hy37')?.open;
 function open(){
  if($('hy56')||timerBusy())return;
  const d=document.createElement('dialog');
  d.id='hy56';d.setAttribute('aria-labelledby','p56title');
  d.innerHTML=`<header><div><small>HYROX　／　ペア練習</small><h2 id="p56title">ペアの持ち時間</h2></div>${b('leave','閉じる')}</header><div id="p56body"></div><div id="p56msg" role="status"></div><footer></footer>`;
  document.body.appendChild(d);
  const q=k=>d.querySelector('#p56'+k),body=q('body'),foot=d.querySelector('footer');
  const say=t=>q('msg').textContent=t;
  const source=measured();
  let rows=[],mode=0,raw=read(),saved=decode(raw),view='',edit=-1,form,initial,history=[],slide=0,lock=0;
  const page=(kind,title,text,actions,top=0)=>{
   view=kind;q('title').textContent=title;body.innerHTML=text;foot.innerHTML=actions;body.scrollTop=top;say('');
  };
  const snapshot=()=>({rows:copy(rows),mode});
  const changed=()=>rows.length&&!same(snapshot(),saved);
  const mark=()=>{history.push(snapshot());if(history.length>40)history.shift()};
  const restore=v=>{rows=copy(v.rows);mode=v.mode};
  const dirty=()=>view==='edit'&&!same(make(),initial);
  const ok=()=>!dirty()||confirm('まだ追加していない種目の入力を取り消しますか？');
  const close=()=>{if(d.open)d.close()};
  const leave=()=>{
   if(view==='cue'||view==='comparison')return board();
   if(view==='edit'&&rows.length){if(ok())board();return}
   if(!dirty()&&!changed()||confirm('未保存の試算を破棄しますか？ 以前に保存した案と実績は残ります。'))close();
  };
  const swapNotes='<p>交代は種目内のみ。入退場・ラン・休憩は含めません。体への負担や達成タイムは予測しません。</p>';
  function archive(){
   return `<details id="p56archive"><summary>${saved?'保存した案を開く・削除':'この端末に保存する内容'}</summary>
    <p>２人の計測量と秒数・分担条件をこの端末に１案だけ保存できます。メモや名前は保存しません。元の履歴を消しても保存した案は残ります。</p>
    ${saved?`<p>${saved.rows.map(stamp).join('、')} ・ ${strategies[saved.mode]}</p>${b('load','この案を開く','wide56')}`:''}
    ${raw&&raw!=='null'?b('forget','保存した案だけ削除','wide56 warn56'):''}</details>`;
  }
  function make(){
   const r={...form};
   if(view!=='edit')return r;
   r.at=nums(q('at').value);r.bt=nums(q('bt').value);r.swap=nums(q('swap').value);
   return r;
  }
  function newRow(j=-1){
   edit=j;form=j>=0?copy(rows[j]):defaults(HYS.findIndex((_,i)=>!rows.some(r=>r.i===i)));
   if(j<0&&rows.length)form.first=1-rows.at(-1).first;
   editor();initial=copy(make());
  }
  function editor(y=0){
   const r=form,logs=source.filter(x=>x.r.i===r.i);
   const choices=(low=1)=>seq(low,maximum(r.i)).map(n=>[n,qty(r.i,n)]);
   const block=k=>`<label>${badge(k==='b'?1:0)} 測った量${select(k,choices(),r[k],k.toUpperCase()+'の測定量')}${input(k+'t',r[k+'t']?r[k+'t']/10:'',k.toUpperCase()+'の動作秒数','秒')}</label>`;
   page('edit',edit<0?'ペアの持ち時間':'種目の条件を変更',
    `<div class="pair56"><label>種目${select('i',HYS.map((s,i)=>[i,s.n]),r.i,'種目')}</label><label>練習の合計${select('n',choices(2),r.n,'合計量')}</label></div>
     <section><div class="between56"><b>２人の動作時間</b>${b('example','例で試す','light56')}</div>
     ${logs.length?`<details class="from56"><summary>ペアの実績から入力　${logs.length}件</summary>
      ${select('past',logs.map((x,i)=>[i,x.title]),0,'元にする練習')}
      <p>同じ２人でＡ・Ｂの順、重量や用具も同じか確認してください。本人の自動照合はありません。</p>${b('import','この種目の実績を使う','wide56')}</details>`:''}
     <div class="pair56 inputs56">${block('a')+block('b')}</div>
     <div class="between56"><small id="p56stamp">${label(r)}</small>${b('swapAB','ＡとＢを入替','quiet56')}</div>
     <small>各自の合計を秒または 分:秒 で入力。交代や待ち時間は除いてください。</small></section>
     <div class="triple56"><label>先頭${select('first',[[0,'Ａ'],[1,'Ｂ']],r.first,'先に動く人')}</label><label>交代数${select('turns',seq(2,Math.min(8,r.n)).map(n=>[n,(n-1)+'回']),r.turns,'交代回数')}</label>
     <label>交代１回（秒）${input('swap',r.swap/10,'交代１回の秒数','例 5')}</label></div>
     <div id="p56live"></div>
     ${!rows.length?archive():''}
     <details><summary>分担をどう決める？</summary><p>各自の時間を量で割り、そのペースが続くと仮定します。${qty(r.i,1)}刻みで両者に１枠以上ずつ。各人の枠で割り切れない分はその人の先の枠から足します。</p>
     <p>初期の交代５秒は仮の値です。交代時間は両者の動作とは別に足します。目安は練習用で、公式の競技判定ではありません。</p>${swapNotes}</details>`,
     (rows.length?b('back','戻る'):'')+b('add',edit<0?'分担を確認':'変更を反映','go56','disabled'),y);
   const apply=e=>{
    form=make();
    if(form.source==='example'){
     if(e?.target===q('at'))form.exA=false;
     if(e?.target===q('bt'))form.exB=false;
     if(!form.exA&&!form.exB)form.source='manual';
    }else{form.source='manual';form.date=0}
    form.lock=null;q('stamp').textContent=label(form);preview()
   };
   for(const k of ['at','bt','swap'])q(k).oninput=apply;
   for(const k of ['a','b','turns','n','first'])q(k).onchange=e=>{
    form[k]=+e.target.value;form.lock=null;
    if(k==='n'){
     form.turns=Math.min(form.n,form.turns);
     q('turns').innerHTML=seq(2,Math.min(8,form.n)).map(n=>`<option value="${n}"${n===form.turns?' selected':''}>${n-1}回</option>`).join('');
    }
    if(k==='a'||k==='b')apply();else preview();
   };
   q('i').onchange=e=>{
    const i=+e.target.value;if(!ok()){e.target.value=r.i;return}
    form=defaults(i);editor();
   };
   function importRow(){
    const chosen=logs[+q('past').value];if(!chosen)return;
    if(!measured().some(x=>x.id===chosen.id&&x.j===chosen.j&&same(x.r,chosen.r)))return say('実績が変わりました。開き直してください。');
    if(!confirm('Ａ・Ｂの担当者と条件を確認しましたか？ この種目の入力を計時結果で置き換えます。'))return;
    form=copy(chosen.r);editor();say('入場・退場を除き、各人の動作合計と平均交代秒を使いました。');
   }
   if(logs.length)d.querySelector('[data-p56=import]').onclick=importRow;
   preview();
  }
  function preview(){
   const r=make(),live=q('live'),accept=foot.querySelector('[data-p56=add]');
   accept.disabled=!valid(r);say('');
   if(accept.disabled){
    live.innerHTML='<p>ＡとＢの秒数を入れると分担が出ます。例　65.3 または 1:05.3</p>';
    if(!int(r.swap,0,6000))say('交代１回は０〜600秒、小数第１位までです。');
    else if(!Number.isInteger(r.at)||!Number.isInteger(r.bt)||r.at>360000||r.bt>360000)say('動作時間は0.1秒〜10時間で入力してください。');
    else if(r.at<r.a||r.bt<r.b)say('最小の刻みが0.1秒未満になるため、測定量と秒数を確認してください。');
    return;
   }
   const list=copy(rows),j=edit<0?rows.length:edit;list[j]=r;
   const z=calculate(list,mode).items[j];
   live.innerHTML=`<div class="estimate56"><div class="between56"><small>${r.lock===null?strategies[mode]:'手動で固定'}　／　${stamp(r)}</small><b>${time(z.total)}</b></div>
    ${pair(z)}<small>${merge(z.at,z.bt)}　・　交代 ${seconds(z.swaps)}</small></div>
    <div class="tokens56">${pretty(z,false)}</div>`;
   if(r.source==='example')say('架空のペースで試算中です。');
  }
  const hero=v=>`<div class="estimate56"><div class="between56"><small>${v.items.length}種目の試算　／　交代込み</small><strong>${time(v.total)}</strong></div>
   <div class="clock56"><b>Ａ ${time(v.at)}</b><b>Ｂ ${time(v.bt)}</b></div><div class="amount56"><i style="width:${100*v.at/(v.at+v.bt)}%"></i></div>
   <small>${merge(v.at,v.bt)}　・　交代${v.count}回 ${time(v.swaps)}</small></div>`;
  function board(y=0){
   const result=calculate(rows,mode);
   const lines=result.items.map((v,i)=>{
    const r=v.r;
    return `<section><div class="between56"><b>${i+1}. ${stamp(r)}</b>${b('edit-'+i,'変更','light56')}</div>
      <small>${label(r)}${r.lock===null?'':' ／ 手動固定'}　・　交代${r.turns-1}回 ${time(v.swaps)}</small>
      ${pair(v)}<div class="tokens56">${pretty(v)}</div>
      <details><summary>分担と順番を調整</summary>
       <p>合計を維持し、${qty(r.i,1)}ずつ相手に移します。固定した種目は配分方法を変えても同じ量です。</p>
       <div class="between56">${b('minus-'+i,'Ａを減らす','',off(v.a<=v.lo))+b('plus-'+i,'Ａを増やす','',off(v.a>=v.hi))}</div>
       ${r.lock!==null?b('unlock-'+i,'自動に戻す','wide56'):b('hold-'+i,'この分担を固定','wide56')}
       <div class="between56">${b('up-'+i,'上へ','quiet56',off(!i))+b('down-'+i,'下へ','quiet56',off(i===rows.length-1))+b('remove-'+i,'外す','warn56',off(rows.length===1))}</div>
      </details></section>`;
   }).join('');
   page('board','２人の分担表',hero(result)+
    `<div class="tabs56">${strategies.map((s,i)=>b('mode-'+i,s,'',pressed(i===mode))).join('')}</div>
    <small>${['各種目の動作時間の差を小さくします。','各種目の量を等分。端数は先頭を優先します。','各種目の終了ごとに、それまでの累計の差を小さくします。順番で変わります。'][mode]}</small>
    <div class="between56">${b('compare','３案を比べる','quiet56')+b('undo','１つ戻す','quiet56',off(!history.length))}</div>
    ${lines}${rows.length<8?b('more','＋ 次の種目を追加','wide56'):''}
    ${b('save',saved?'この案で上書き':'この案を保存','wide56')+archive()+swapNotes}
    <small>交代計時には担当の順番と量を渡します。時間の試算は写しません。入退場の各目安は計時側で調整してください。</small>`,
    b('cue','手順を大きく表示')+b('timer','交代計時へ','go56'),y);
   if(rows.some(r=>r.source==='example'))say('架空のペースを含みます。実績への登録はありません。');
  }
  function comparison(){
   const all=[0,1,2].map(n=>calculate(rows,n)),even=all[1];
   page('comparison','３つの分け方',`<p>手動で固定した担当量、開始順、交代数はすべて共通です。「同じ量」からの秒数差も表示します。</p>
    ${all.map((v,n)=>`<section><div class="between56"><h3>${strategies[n]}</h3>${b('use-'+n,n===mode?'選択中':'この案にする','light56')}</div>
     ${hero(v)}<p>「同じ量」比　${delta(v.total-even.total)}</p>
     ${v.items.map(p=>`<div class="between56"><small>${HYS[p.r.i].n}</small><b>Ａ ${qty(p.r.i,p.a)}　Ｂ ${qty(p.r.i,p.b)}</b></div>`).join('')}</section>`).join('')}
    <p>一定ペース・一定の交代秒を仮定した試算です。全体の最速や実際の疲労を示すものではありません。</p>`,b('back','分担表に戻る'));
  }
  function cue(){
   const steps=calculate(rows,mode).items.flatMap(({parts,r},i)=>parts.map((p,j)=>({...p,r,i,j})));
   const s=steps[slide],next=steps[slide+1],r=s.r;
   page('cue','交代の手順',`<small>計測・自動保存なし ／ 同伴者が操作してください</small>
    <div class="call56 ${s.who?'sideB56':''}"><small>${s.i+1}種目目　／　${s.j+1} / ${r.turns}枠</small><h3>${HYS[r.i].n}</h3>
     <strong>${s.who?'Ｂ':'Ａ'}　${qty(r.i,s.q)}</strong>
     <b>累計 ${qty(r.i,s.tally)} まで</b><p>残り ${qty(r.i,r.n-s.tally)}　／　動作の試算 ${time(s.t)}</p>
     <progress max="${r.n}" value="${s.tally}"></progress></div>
    <section><small>${!next?'最後の枠です':s.i!==next.i?'次の種目':'次の担当'}</small>
     ${next?`<h3>${badge(next.who)} ${HYS[next.r.i].n}　${qty(next.r.i,next.q)}</h3>`:'<h3>この担当で終了</h3>'}</section>
    ${select('jump',steps.map((x,i)=>[i,(i+1)+' / '+steps.length+'　'+HYS[x.r.i].n+'　'+(x.who?'Ｂ':'Ａ')+' '+qty(x.r.i,x.q)]),slide,'手順に移動')}
    ${b('back','分担表に戻る','wide56')}`,b('prev','１つ戻る','',off(slide===0))+b('next',next?'次の担当へ':'分担表に戻る','go56'));
   q('jump').onchange=e=>{slide=+e.target.value;cue()};
  }
  function persist(remove){
   if(raw===undefined||raw!==read())return say('別画面で保存欄が変わったか、読み出せません。上書きを止めました。');
   if((remove||raw&&raw!=='null')&&!confirm(remove?'保存した分担案だけを削除しますか？':'保存中の１案を今の内容で置き換えますか？'))return;
   if(read()!==raw)return say('別画面で保存欄が変わりました。上書きを止めました。');
   if(!keep(key,remove?null:snapshot()))return say('保存できませんでした。空き容量を確認してください。');
   raw=read();saved=decode(raw);if(view==='board')board(body.scrollTop);else editor(body.scrollTop);
   say(remove?'保存した案を削除しました。':'この端末に１案保存しました。');
  }
  d.onclick=e=>{
   const t=e.target.closest('[data-p56]');if(!t||t.disabled)return;
   const [k,v]=t.dataset.p56.split('-'),j=+v;
   if(k==='leave'||k==='back')return leave();
   if(k==='load'&&saved){
    if(read()!==raw)return say('保存した案が変わりました。開き直してください。');
    if((dirty()||changed())&&!confirm('現在の入力を保存した案に置き換えますか？'))return;
    restore(saved);history=[];return board();
   }
   if(k==='forget'||k==='save')return persist(k==='forget');
   if(k==='example'){
    if(!ok())return;
    form=defaults(form.i);form.at=400;form.bt=600;form.exA=form.exB=true;form.source='example';return editor();
   }
   if(k==='swapAB'){
    const a=make();form={...a,a:a.b,b:a.a,at:a.bt,bt:a.at,exA:!!a.exB,exB:!!a.exA,first:1-a.first,lock:a.lock===null?null:a.n-a.lock};return editor(body.scrollTop);
   }
   if(k==='add'){
    const r=make();if(!valid(r))return;
    if(rows.length)mark();if(edit>=0)rows[edit]=r;else rows.push(r);return board();
   }
   if(k==='more'||k==='edit')return newRow(k==='edit'?j:-1);
   if(k==='mode'||k==='use'){if(mode!==j){mark();mode=j}return board()}
   if(k==='undo'&&history.length){restore(history.pop());return board()}
   if(k==='compare')return comparison();
   if(k==='cue'){slide=0;lock=performance.now()+350;return cue()}
   if(k==='prev'||k==='next'){
    if(performance.now()<lock)return;lock=performance.now()+350;
    slide+=k==='prev'?-1:1;
    return slide>=sum(rows.map(o=>o.turns))?board():cue();
   }
   if(k==='timer'){
    if(timerBusy()||HI.run||CWT.run||SWL.run)return say('進行中の計時や未保存の結果を先に確認してください。');
    if(changed()&&!confirm('未保存のペース試算は残りません。種目・担当順と量だけを交代計時へ渡しますか？'))return;
    const plan46={size:2,aim:10,rows:calculate(rows,mode).items.map(p=>({i:p.r.i,parts:p.parts.map(x=>[x.who?'B':'A',x.q*units[p.r.i]])}))};
    close();window.hyrox35.open({plan46});return;
   }
   if(!['minus','plus','hold','unlock','remove','up','down'].includes(k))return;
   const r=rows[j],p=calculate(rows,mode).items[j];
   if(k==='remove'&&!confirm(stamp(r)+' を今回の分担から外しますか？'))return;
   mark();
   if(k==='up'||k==='down'){
    const a=j+(k==='up'?-1:1);[rows[j],rows[a]]=[rows[a],rows[j]];
   }else if(k==='remove')rows.splice(j,1);
   else r.lock=k==='unlock'?null:p.a+(k==='minus'?-1:k==='plus'?1:0);
   board(body.scrollTop);
   if(k==='minus'||k==='plus'||k==='hold'||k==='unlock')body.querySelectorAll('section details')[j].open=true;
  };
  d.oncancel=e=>{e.preventDefault();leave()};
  d.onclose=()=>{window.removeEventListener('hashchange',close);d.remove()};
  window.addEventListener('hashchange',close);
  newRow();d.showModal();
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-h56]'))open()});
 return Object.freeze({open,entry});
})();

// 実際に使える場所と器具で組む小さな練習。大会・既存の練習ログには書き込まない。
window.hy59=(()=>{
 const key='mp-hy-mini59',copy=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const kind=['距離でラン','時間でラン','バイク・時間','その場で足踏み','ランなし'];
 const choices=[
  [['プルダウン','回',10],['その場で足踏み','秒',30]],
  [['レッグプレス','回',10],['その場でもも上げ','秒',30]],
  [['シーテッドロウ','回',10],['チューブロウ','回',10]],
  [['その場でバーピー','回',5],['その場でスクワット','回',10]],
  [['バイク','秒',45],['なわとび','回',30]],
  [['ダンベルを持って歩く','m',20,1],['ダンベルを持って静止','秒',20]],
  [['その場でランジ','回',10],['自重スクワット','回',10]],
  [['スクワット','回',10],['ダンベルスラスター','回',10]]
 ];
 const options=HYS.map((h,i)=>[[h.n,h.u,[200,25,25,10,200,40,20,10][i],[1,2,3,5,6].includes(i)],...choices[i]]);
 const menu=(i,v=0)=>({i,v,q:options[i][v][2]});
 const fresh=()=>({run:0,dist:200,rounds:2,break:30,lane:0,rows:[menu(1,1),menu(7,1)]});
 const num=x=>/^\d{1,5}(?:\.\d)?$/.test(String(x).normalize('NFKC').trim())?+String(x).normalize('NFKC').trim():NaN;
 const ok=(n,min,max,decimal=false)=>Number.isFinite(n)&&n>=min&&n<=max&&(decimal?Number.isInteger(n*10):Number.isInteger(n));
 const goodRow=r=>r&&ok(r.i,0,7)&&ok(r.v,0,2)&&ok(r.q,1,options[r.i][r.v][1]==='m'?5000:999,options[r.i][r.v][1]==='m');
 const valid=p=>p&&ok(p.run,0,4)&&(p.run===4?p.dist===0:ok(p.dist,1,p.run?999:5000,p.run===0))&&ok(p.rounds,1,5)&&ok(p.break,0,600)&&(p.lane===0||ok(p.lane,1,500,true))&&Array.isArray(p.rows)&&p.rows.length>=1&&p.rows.length<=4&&p.rows.every(goodRow);
 const item=r=>options[r.i][r.v];
 const full=r=>item(r)[0]+' '+r.q+item(r)[1];
 const btn=(k,n,cls='',x='')=>`<button type="button" data-m59="${k}" class="${cls}" ${x}>${n}</button>`;
 const sel=(k,title,rows,at)=>`<label>${title}<select id="m59${k}">${rows.map((n,i)=>`<option value="${i}" ${i===at?'selected':''}>${n}</option>`).join('')}</select></label>`;
 const input=(k,n,v,dec=false,ph='')=>`<label>${n}<input id="m59${k}" autocomplete="off" inputmode="${dec?'decimal':'numeric'}" maxlength="7" placeholder="${ph}" value="${v}"></label>`;
 const dis=z=>z?'disabled':'';
 const distance=n=>Math.round(n*10)/10;
 const fmt=ms=>{
  const s=Math.floor(ms/1000),h=Math.floor(s/3600),pad=v=>String(v).padStart(2,'0');
  return (h?h+':'+pad(Math.floor(s/60)%60):Math.floor(s/60))+':'+pad(s%60);
 };
 const clock=ms=>fmt(ms)+'.'+Math.floor(ms/100)%10;
 const delta=ms=>Math.abs(ms)<100?'±0秒':(ms<0?'−':'+')+clock(Math.abs(ms));
 const lane=(q,l)=>{
  if(!l)return '';
  const a=Math.round(q*10),b=Math.round(l*10),n=Math.floor(a/b),tail=a%b/10;
  return n?`片道 ${l}m × ${n}本${tail?' ＋ '+tail+'m':''}`:`片道の途中 ${tail}m`;
 };
 const steps=p=>{
  const list=[];
  for(let j=0;j<p.rounds;j++){
   p.rows.forEach((r,i)=>{
    const add=(k,title,q,u,len=0)=>list.push({k,title,q,u,len,i,j});
    if(p.run!==4){
     if(i>0||j>0&&!p.break)add('move','移動・次の準備',0,'');
     add('run',p.run<2?'ラン':p.run===2?'バイク':'その場で足踏み',p.dist,p.run?'秒':'m',p.run?0:p.lane);
    }
    add('prep','移動・器具準備',0,'');
    const [title,u,,floor]=item(r);add('work',title,r.q,u,floor?p.lane:0);
   });
   if(j+1<p.rounds&&p.break)list.push({k:'rest',title:'周の間の休憩',q:p.break,u:'秒',len:0,i:-1,j});
  }
  return list;
 };
 const describe=x=>x.title+(x.u?' '+x.q+x.u:'');
 const legalResult=t=>t&&valid(t.p)&&Array.isArray(t.actual)&&t.actual.length===t.p.rounds*t.p.rows.length&&t.actual.every((r,i)=>goodRow(r)&&r.i===t.p.rows[i%t.p.rows.length].i)&&Array.isArray(t.laps)&&t.laps.length===steps(t.p).length&&t.laps.every(v=>ok(v,0,86400000));
 const summary=p=>(p.run===4?'ランなし':(p.run<2?'ラン':p.run===2?'バイク':'足踏み')+p.dist+(p.run?'秒':'m'))+' ・ '+p.rows.length+'種目 × '+p.rounds+'周';
 const entry=()=>`<button type="button" id="h59Open" aria-haspopup="dialog"><span><b>ジムでミニ練習</b><small>使える器具で組む ・ タイマー付き</small></span><strong>›</strong></button>`;
 // 使える設備から絞り込む。選択中の情報はこのタブだけに保持し、保存済みの練習とは分離。
 const bridge64=Symbol();
 window.hy64=(()=>{
  const labels={
   stand:'立って動ける',walk:'重りを運べる通路',jump:'伏せて前に跳べる',burpee:'その場でバーピー可',
   lane:'そり用のレーン',high:'頭上の空間',skip:'なわとび可',
   ski:'スキーエルゴ',sled:'そり',rope:'そり用ロープ',erg:'ローイングマシン',
   kb:'ケトルベル一組',bag:'サンドバッグ',ball:'ボールと専用の的',
   cable:'プルダウン',leg:'レッグプレス',row:'シーテッドロウ',band:'チューブ',bike:'バイク',db:'ダンベル一組',cord:'なわとび'
  };
  const sections=[
   ['使える場所',['stand','walk','jump','burpee','lane','high','skip']],
   ['ジムのマシン・小物',['db','cable','leg','row','band','bike','cord']],
   ['専用の道具・器具',['ski','sled','rope','erg','kb','bag','ball']]
  ];
  // 各行はミニ練習の元種目、代用1、代用2の順。未選択を利用可能とみなさない。
  const needs=[
   [['ski'],['cable'],['stand']],
   [['sled','lane'],['leg'],['stand']],
   [['sled','lane','rope'],['row'],['band','stand']],
   [['jump'],['burpee'],['stand']],
   [['erg'],['bike'],['cord','skip']],
   [['kb','walk'],['db','walk'],['db','stand']],
   [['bag','walk'],['stand'],['stand']],
   [['ball','high'],['stand'],['db','stand','high']]
  ];
  const gear=new Set(),rows=[];
  const all=HYS.map((s,i)=>i),missing=(i,v)=>needs[i][v].filter(k=>!gear.has(k));
  const option=(i,v)=>({i,v,lack:missing(i,v),name:options[i][v][0]});
  const choicesFor=i=>options[i].map((_,v)=>option(i,v));
  const words=keys=>keys.map(k=>labels[k]).join('・');
  const rowAt=i=>rows.findIndex(r=>r.i===i);
  const conflict=r=>missing(r.i,r.v).length>0;
  const button=(k,t,cls='',attrs='')=>`<button type="button" data-h64="${k}" class="${cls}" ${attrs}>${t}</button>`;
  const selected=value=>'aria-pressed="'+String(value)+'"';
  const entry=(short=false)=>`<button type="button" id="h64Open" aria-haspopup="dialog">
    <span><b>道具から練習を探す</b><small>${short?'この種目の道具と代用を確認':'無料 ・ 使える器具と場所から代用も探せます'}</small></span><i>›</i></button>`;
  function show(seed){
   if($('hy64')||document.querySelector('dialog[open]'))return;
   const d=document.createElement('dialog');d.id='hy64';d.setAttribute('aria-labelledby','h64Title');
   d.innerHTML=`<header><div><small>HYROX　／　ミニ練習</small><h2 id="h64Title">道具から練習を探す</h2></div>${button('close','閉じる')}</header>
    <nav aria-label="道具から練習を組む">${['場所・器具','練習候補','確認'].map((s,i)=>button('tab:'+i,(i+1)+'　'+s)).join('')}</nav>
    <div id="h64Body"></div><footer><div id="h64Status" role="status"></div><div id="h64Actions"></div></footer>`;
   document.body.append(d);
   const body=$('h64Body'),status=$('h64Status'),actions=$('h64Actions');
   let step=0,focus=all.includes(seed)?seed:-1,filter=0;
   const close=()=>{if(d.open)d.close()};
   const relevant=()=>focus<0?all:[focus];
   const summary=()=>relevant().map(i=>{
    const list=choicesFor(i),valid=list.filter(x=>!x.lack.length);
    return {i,list,valid,kind:!valid.length?3:valid[0].v?2:1};
   });
   const title=i=>`<div class="station64"><i>${String(i+1).padStart(2,'0')}</i><div><b>${HYS[i].n}</b><small>${HYS[i].en}</small></div></div>`;
   const note=t=>'<p class="note64">'+t+'</p>';
   const active=()=>rows.filter(conflict);
   const count=()=>{
    const x=summary(),a=x.filter(o=>o.kind===1).length,b=x.filter(o=>o.kind===2).length;
    return [a+b,a,b,x.length-a-b];
   };
   const select=()=>`<label class="aim64">練習したい種目<select id="h64Aim"><option value="-1">8種目すべて</option>${HYS.map((s,i)=>`<option value="${i}" ${focus===i?'selected':''}>${i+1}. ${s.n}</option>`).join('')}</select></label>`;
   function footer(text,html){
    const warn=active().length;
    status.textContent=text;actions.innerHTML=html;
    d.querySelectorAll('nav button').forEach((b,i)=>{
     b.setAttribute('aria-pressed',String(step===i));
     if(i===2)b.textContent='3　確認'+(warn?' !':rows.length?' '+rows.length:'');
    });
   }
   const action=(k,text,b=false)=>button(k,text,'main64',dis(b));
   function gearStats(){
    const [total,a,b]=count();
    for(const section of body.querySelectorAll('[data-group64]')){
     const bs=[...section.querySelectorAll('[data-h64]')];
     section.querySelector('strong').textContent=bs.filter(b=>b.getAttribute('aria-pressed')==='true').length+' / '+bs.length;
    }
    const msg=total?'元の種目 '+a+'　・　代用のみ '+b:'場所や道具を選ぶと候補を絞れます';
    footer(msg,action('find',total?'候補を見る　'+total+' / '+relevant().length+'種目':'何が足りないか確認'));
   }
   function inventory(){
    const keys=new Set(relevant().flatMap(i=>needs[i].flat()));
    body.innerHTML=select()+
     note(focus<0?'使えるものをタップ。道具なしなら、まず「立って動ける」などの場所を選びます。':HYS[focus].n+'の練習候補に関係する項目だけを表示中。ほかの選択は残ります。')+
     sections.map(([name,ids],i)=>{
      const keysHere=ids.filter(k=>keys.has(k));if(!keysHere.length)return '';
      return `<details data-group64="${i}" ${focus>=0||i===0?'open':''}><summary>${name}<strong></strong></summary>
        <div class="keys64">${keysHere.map(k=>button('key:'+k,labels[k],'',selected(gear.has(k)))).join('')}</div>
        ${focus<0&&keysHere.includes('row')?note('シーテッドロウはそり引きの代用。5番のローイングマシンは「専用の道具・器具」にあります。'):''}</details>`;
     }).join('')+
     note('自分で確認した設備が対象です。利用の可否や空き状況は施設で確認してください。')+
     `<div class="tools64">${button('reset','選択をリセット','',dis(!gear.size&&!rows.length))}</div>`+
     '<small>選択はこのタブの再読み込みまで残ります。位置情報や施設名は使いません。</small>';
    gearStats();
   }
   const lookup=(i,v)=>{
    const r=option(i,v),picked=rows[rowAt(i)],same=picked?.v===v;
    if(r.lack.length)return `<div class="missing64"><b>${r.v?'代用　':''}${r.name}</b><small>未確認　${words(r.lack)}</small></div>`;
    return button('add:'+i+':'+v,`<span><b>${r.name}</b><small>${v?'代用':'元の種目'} ・ ${words(needs[i][v])}</small></span><strong>${same?'選択中':picked?'変更':'＋ 選ぶ'}</strong>`,'row64',selected(same)+' '+dis(!picked&&rows.length>=4));
   };
   function card(o){
    const {i,list,valid}=o,k=rowAt(i),picked=rows[k];
    const extra=list.filter(x=>x.lack.length);
    return `<article data-station64="${i}">${title(i)}
     ${picked&&conflict(picked)?'<p class="warn64">選んだ動きに足りないもの　'+words(missing(i,picked.v))+'</p>':''}
     ${valid.map(r=>lookup(i,r.v)).join('')}
     ${extra.length?`<details class="under64" ${!valid.length?'open':''}><summary>${o.kind===2?'元の種目で未確認　'+words(list[0].lack):'未確認の候補 '+extra.length+'件'}</summary>
        ${extra.map(r=>lookup(i,r.v)).join('')}${button('need:'+i,'この種目の道具を確認')}</details>`:''}
     <div class="tools64">${button('guide:'+i,'元の種目を図で見る')}${picked?button('drop:'+i,'選択から外す'):''}</div>
    </article>`;
   }
   function optionsView(){
    const numbers=count(),items=summary().filter(o=>filter?o.kind===filter:o.valid.length);
    body.innerHTML=select()+
     `<div class="filters64">${['候補あり','元の種目','代用のみ','未確認'].map((s,j)=>button('filter:'+j,s+'<b>'+numbers[j]+'</b>','',selected(filter===j))).join('')}</div>`+
     (items.length?note(filter===3?'選び忘れた道具がないか確認できます。':'同じ種目からは1つ、合計4つまで。代用は元の距離や負荷と同じではありません。')+items.map(card).join(''):
       `<div class="empty64"><b>この条件で該当する種目はありません</b>${button('tab:0','使える場所・器具を見直す')}${focus>=0?button('any','8種目すべてから探す'):''}</div>`);
    const warns=active().length;
    footer(warns?'選択中の '+warns+' 件は道具の見直しが必要です':rows.length===4?'4種目を選択済み。入れ替えは選択を外してから。':rows.length?'選んだ順にミニ練習へ渡せます':'条件を確認し、練習したい動きを選びます',
     button('tab:0','道具を変更')+action('tab:2','確認へ　'+rows.length+' / 4',!rows.length));
   }
   function review(){
    const invalid=active(),keys=new Set(rows.flatMap(r=>needs[r.i][r.v]));
    if(!rows.length){
     body.innerHTML='<div class="empty64"><b>まだ練習を選んでいません</b>'+note('場所や道具を選ぶと、今あるものに合わせた候補を探せます。')+'</div>';
     footer('',button('tab:0','場所・器具')+action('find','候補を見る'));return;
    }
    const list=rows.map((r,j)=>{
     const missingNow=missing(r.i,r.v),replacement=choicesFor(r.i).filter(x=>!x.lack.length);
     return `<article>${title(r.i)}
      <div class="move64"><small>${r.v?'代用':'元の種目'} ／ 入力量の例</small><b>${full(r)}</b></div>
      ${missingNow.length?'<p class="warn64">使えるか再確認　'+words(missingNow)+'</p>'+replacement.map(x=>lookup(r.i,x.v)).join(''):''}
      <div class="tools64">${j?button('up:'+j,'↑ 1つ上へ'):''}${button('change:'+r.i,'変更')}${button('drop:'+r.i,'外す')}</div>
     </article>`;
    }).join('');
    const tally=sections.map(([name,l])=>{
     const shown=l.filter(k=>keys.has(k));
     return !shown.length?'':'<small>'+name+'</small><div class="keys64">'+shown.map(k=>button('confirm:'+k,labels[k],'',selected(gear.has(k)))).join('')+'</div>';
    }).join('');
    body.innerHTML=`<div class="ready64"><b>使うものを最終確認　${keys.size}項目</b><small>空いていないものをタップすると、下の練習に変更できる候補があれば表示します。</small>${tally}</div>
     ${list}${note('ランなし・1周で渡します。量・ラン・休憩は次の画面で変更できます。代用の距離や回数は換算値ではありません。')}`;
    const busy=!!blocked();
    footer(invalid.length?invalid.length+' 件の道具を確認するか、別の動きに変更してください。':busy?'進行中の計時や結果入力を終えてから渡せます。':'次の画面で調整。自動で保存・計時しません。',
     button('more','さらに選ぶ','',dis(rows.length>=4))+action('go','ミニ練習へ　'+rows.length+'種目',!!invalid.length||busy));
   }
   function refresh(next=step,retain=false){
    const position=body.scrollTop;
    step=next;
    if(step===0)inventory();else if(step===1)optionsView();else review();
    body.scrollTop=retain?position:0;
   }
   function find(){
    filter=count()[0]?0:3;refresh(1);
   }
   d.onchange=e=>{
    if(e.target.id!=='h64Aim')return;
    focus=+e.target.value;
    if(step===1)find();else refresh();
   };
   d.onclick=e=>{
    const b=e.target.closest('[data-h64]');if(!b||b.disabled||!d.open)return;
    const [action,k,v]=b.dataset.h64.split(':'),i=+k;
    if(action==='close')return close();
    if(action==='tab')return i===1?find():refresh(i);
    if(action==='find')return find();
    if(action==='filter'){filter=i;return refresh(1)}
    if(action==='need'){focus=i;return refresh(0)}
    if(action==='more'||action==='any'){focus=-1;return find()}
    if(action==='change'){focus=i;return find()}
    if(action==='reset'){
     if(!confirm('この画面の道具と練習の選択を消しますか？ 保存済みの記録は変わりません。'))return;
     gear.clear();rows.length=0;focus=-1;return refresh(0);
    }
    if(action==='key'||action==='confirm'){
     if(gear.has(k))gear.delete(k);else gear.add(k);
     if(action==='key'){
      b.setAttribute('aria-pressed',String(gear.has(k)));
      body.querySelector('[data-h64="reset"]').disabled=!gear.size&&!rows.length;
      return gearStats();
     }
     refresh(2,true);body.querySelector('[data-h64="confirm:'+k+'"]')?.focus({preventScroll:true});return;
    }
    if(action==='guide'){
     close();hySt=i;
     if(location.hash==='#hyst'){hyDraw();$('hyOne')?.scrollIntoView({block:'start'})}
     else location.hash='hyst';
     return;
    }
    if(action==='add'){
     const j=rowAt(i);
     if(missing(i,+v).length||j<0&&rows.length>=4)return;
     if(j>=0&&rows[j].v===+v)rows.splice(j,1);
     else if(j>=0)rows[j]=menu(i,+v);
     else rows.push(menu(i,+v));
    }else if(action==='up'&&i>0&&i<rows.length)[rows[i],rows[i-1]]=[rows[i-1],rows[i]];
    else if(action==='drop'&&rowAt(i)>=0)rows.splice(rowAt(i),1);
    else if(action==='go'){
     if(!rows.length||active().length||blocked())return refresh(2);
     const p={run:4,dist:0,rounds:1,break:0,lane:0,rows:copy(rows)};
     if(!valid(p))return;
     close();open(bridge64,p);return;
    }else return;
    refresh(step,true);
    body.querySelector('[data-h64="'+b.dataset.h64+'"]')?.focus({preventScroll:true});
   };
   d.onclose=()=>{window.removeEventListener('hashchange',close);d.remove()};
   window.addEventListener('hashchange',close);
   refresh();d.showModal();
  }
  document.addEventListener('click',e=>{if(e.target.closest('#h64Open'))show(hyAt==='hyst'?hySt:-1)});
  return Object.freeze({entry,open:show});
 })();
 const blocked=()=>hyRun()||HYT.end||HYT.add||HI.run||CWT.run||SWL.run;
 function open(source,preset){
  if(document.querySelector('dialog[open]')||$('hy59'))return;
  const from64=source===bridge64&&valid(preset);
  const d=document.createElement('dialog');d.id='hy59';d.setAttribute('aria-labelledby','m59Title');
  d.innerHTML=`<header><div><small>HYROX　／　練習用</small><h2 id="m59Title"></h2></div>${btn('close','閉じる')}</header><div id="m59Body"></div><div role="status" id="m59Msg"></div><footer></footer>`;
  document.body.append(d);
  const q=k=>d.querySelector('#m59'+k),body=q('Body'),foot=d.querySelector('footer');
  const msg=v=>q('Msg').textContent=v;
  let raw=null,saved=null,readable=true;
  try{
   raw=localStorage.getItem(key);if(raw!==null){
    const m=JSON.parse(raw);if(!m||!valid(m.p)||m.last!==null&&!legalResult(m.last))throw Error();
    saved=m;
   }
  }catch{readable=false}
  let plan=copy(from64?preset:saved?.p||fresh()),initial=copy(plan),mode='',editing=-1,sub=null,oldSub='',alternative=false,receipt=null,session=null,interval=0,lock=0;
  const view=(k,n,html,actions)=>{
   mode=k;d.classList.toggle('on59',k==='run');q('Title').textContent=n;body.innerHTML=html;body.scrollTop=0;foot.innerHTML=actions;msg('');
  };
  const action=(k,n)=>btn(k,n,'go59');
  const live=()=>session&&!session.complete;
  const changed=()=>!same(plan,initial);
  const editDirty=()=>mode==='edit'&&oldSub!==JSON.stringify(sub);
  const stop=()=>{clearInterval(interval);interval=0};
  const close=()=>{stop();if(d.open)d.close()};
  const exit=()=>{
   if(live()){
    pause();
    if(!confirm('このミニ練習の計時を終了しますか？ 途中のタイムは残りません。'))return;
   }else if(receipt&&!same(receipt,saved?.last)){
    if(!confirm('今回のタイムを残さずに閉じますか？'))return;
   }else if((editDirty()||changed())&&!confirm('保存していないミニ練習の編集を破棄しますか？'))return;
   close();
  };
  const save=(p,last)=>{
   if(!readable||!valid(p)||last&&!legalResult(last)){msg('保存内容を確認できません。以前の内容を保護しています。');return false}
   try{
    if(localStorage.getItem(key)!==raw){msg('別の画面で練習が変わりました。上書きせずに、開き直してください。');return false}
    if(from64&&saved&&!same(saved.p,p)&&!confirm('保存してあるミニ練習の組み合わせを、この内容で更新しますか？'))return false;
    const data=copy({p,last}),s=JSON.stringify(data);
    localStorage.setItem(key,s);raw=s;saved=data;initial=copy(p);return true;
   }catch{msg('保存できません。この画面の内容は残しています。');return false}
  };
  function config(){
   const p=plan;
   view('plan','ジムでミニ練習',
    `<div class="title59"><b>${from64&&same(p,preset)?'道具から選んだ練習':saved?'自分の組み合わせ':'今日の組み合わせ'}</b>${saved?.last?btn('last','前回の結果'):''}</div>
    <div class="pair59">${sel('Run','各種目の前',kind,p.run)}${input('Dist',p.run?'時間（秒）':'距離（m）',p.dist||'',!p.run)}</div>
    <div class="pair59">${sel('Rounds','繰り返し',['1周','2周','3周','4周','5周'],p.rounds-1)}${input('Break','周の間の休憩（秒）',p.break)}</div>
    <div class="floor59">${input('Lane','折り返す片道（m）',p.lane||'',true,'任意')}<small>短いコースなら入力。<br>平地の距離種目にも使えます。</small></div>
    <div id="m59Items"></div><div id="m59Totals" aria-live="polite"></div>
    <small>内容・量は自由に変えられる練習例です。代用種目は公式距離や負荷と同等とは限りません。施設の利用ルールを確認してください。</small>
    ${saved?`<div class="pair59">${btn('reset','例から組み直す')}${btn('clear','端末の保存を消す')}</div>`:''}`,
    btn('store','組合せを保存','',dis(!readable))+action('preview','流れを確認'));
   const val=k=>num(q(k).value);
   function read(){
    p.dist=p.run===4?0:val('Dist');p.break=val('Break');p.rounds=+q('Rounds').value+1;
    p.lane=q('Lane').value.trim()?val('Lane'):0;
    if(p.rounds===1)p.break=0;
    q('Break').disabled=p.rounds===1;
    q('Dist').disabled=p.run===4;msg('');refresh();
   }
   q('Run').onchange=()=>{
    const k=+q('Run').value;
    q('Dist').value=k===4?'':k===0?200:60;
    p.run=k;q('Dist').parentElement.firstChild.nodeValue=k?'時間（秒）':'距離（m）';q('Dist').inputMode=k?'numeric':'decimal';
    read();
   };
   q('Rounds').onchange=()=>{if(q('Rounds').value==='0')q('Break').value=0;read()};
   for(const k of ['Dist','Lane','Break'])q(k).oninput=read;
   read();
   if(!readable)msg('保存した内容を読み込めません。今回は端末へ保存せずに使えます。');
  }
  function refresh(){
   const p=plan,legal=valid(p);
   q('Items').innerHTML=p.rows.map((r,i)=>`<div class="choice59">
    ${btn('edit:'+i,`<span>${i+1}</span><span><small>${HYS[r.i].n}${r.v?' の代用':' ・ そのまま'}</small><b>${full(r)}</b></span><i>›</i>`)}
    ${i?btn('up:'+i,'↑','','aria-label="'+(i+1)+'番目を一つ上へ"'):''}</div>`).join('')+
    (p.rows.length<4?btn('add','＋ 種目を選ぶ　'+p.rows.length+' / 4','add59'):'');
   const info=q('Totals');
   info.textContent=legal?summary(p)+(p.run===0?'　計 '+distance(p.dist*p.rows.length*p.rounds)+'m走':''):
    !ok(p.lane,0,500,true)||p.lane&&p.lane<1?'片道は1〜500m（小数1桁まで）か空欄にしてください。':
    !ok(p.break,0,600)?'休憩は0〜600秒の整数です。':p.run===0?'ランは1〜5000m（小数1桁まで）です。':'時間は1〜999秒の整数です。';
   info.classList.toggle('error59',!legal);
   for(const k of ['preview','store','add','edit','up'])d.querySelectorAll('[data-m59^="'+k+'"]').forEach(b=>{b.disabled=!legal||k==='store'&&!readable});
  }
  function edit(i,alt=false){
   editing=i;alternative=alt;
   const at=HYS.findIndex((_,index)=>!plan.rows.some(r=>r.i===index));
   sub=i<0?menu(at):copy(plan.rows[i]);oldSub=JSON.stringify(sub);
   redrawEdit();
  }
  function redrawEdit(){
   const title=alternative?'空いている器具に変更':editing<0?'種目を追加':'種目と量を変更';
   const [name,u,,floor]=item(sub);
   const top=alternative?`<div class="lead59"><b>${HYS[sub.i].n}</b><small>移動の計時を一時停止中。今回と以降の同じ枠だけ変わります。終了済みの周は変わりません。</small></div>`:
    sel('Event','練習したい種目',HYS.map(h=>h.n),sub.i);
   view('edit',title,`${top}${sel('Alt','使える器具・代わりの動き',options[sub.i].map(([n],j)=>(j?'代用　':'')+n),sub.v)}
    ${input('Amount','1回の量（'+u+'）',sub.q,u==='m')}
    <div class="chips59">${(u==='m'?[10,25,50,100,200]:u==='回'?[5,10,15,20,30]:[15,30,45,60,90]).map(v=>btn('qty:'+v,v+u)).join('')}</div>
    <div class="lead59" id="m59Idea"></div><small>選んだ動きの単位で設定します。量は入力例です。代用から戻すと量も入力例に戻ります。</small>
    ${!alternative&&editing>=0&&plan.rows.length>1?btn('remove','この種目を外す','add59'):''}`,btn('back','戻る')+action('apply',alternative?'変更して停止のまま':'組み合わせに入れる'));
   const preview=()=>{
    sub.q=num(q('Amount').value);const ok=goodRow(sub);
    q('Idea').innerHTML=ok?`<small>${name}</small><strong>${sub.q}${u}</strong><small>${floor?lane(sub.q,plan.lane):''}${!alternative?'　全'+plan.rounds+'周で '+distance(sub.q*plan.rounds)+u:''}</small>`:u==='m'?'1〜5000m、小数1桁までで入力してください。':'1〜999の整数を入力してください。';
    foot.querySelector('.go59').disabled=!ok||alternative&&same(sub,plan.rows[editing]);
   };
   if(q('Event'))q('Event').onchange=e=>{sub=menu(+e.target.value);redrawEdit()};
   q('Alt').onchange=e=>{sub=menu(sub.i,+e.target.value);redrawEdit()};
   q('Amount').oninput=preview;preview();
  }
  function flow(){
   if(!valid(plan))return;
   const p=plan,a=steps(p);
   const run=a.find(x=>x.k==='run');
   const row=(title,hint)=>`<div class="row59"><b>${title}</b>${hint?`<small>${hint}</small>`:''}</div>`;
   view('flow','スタート前に確認',`<div class="lead59"><b>${summary(p)}</b><small>${run?'各種目の前に '+describe(run):'走らずに器具準備から'}${p.break?' ・ 周間の休憩 '+p.break+'秒':''}</small></div>
    <b>1周の流れ</b>
    ${p.rows.map((r,i)=>`<section>${run?row(describe(run),lane(run.q,run.len)):''}
      ${row((i+1)+'. '+full(r),(r.v?HYS[r.i].n+'の代用　':'')+(item(r)[3]?lane(r.q,p.lane):''))}</section>`).join('')}
    <p>準備と移動は別に計ります。器具が埋まっていたら準備中に切り替えられます。</p>
    <small>秒数の区間もボタンで進みます。画面が隠れると一時停止。画面を離れると計時が終了します。端末の操作は立ち止まってから、または同行者に頼んでください。</small>`,
    btn('back','組み直す')+action('go','計時スタート'));
  }

  const now=()=>performance.now();
  const elapsed=()=>Math.max(0,Math.round(session.ms+(session.on?now()-session.since:0)));
  const sum=a=>a.reduce((n,v)=>n+v,0);
  const index=()=>session.laps.length;
  function actual(p,items){
   let n=0;
   return steps(p).map(x=>{
    if(x.k!=='work')return x;
    const r=items[n++],[title,u,,floor]=item(r);
    return {...x,title,q:r.q,u,len:floor?p.lane:0,v:r.v};
   });
  }
  function start(){
   if(mode!=='flow'||!valid(plan))return;
   if(blocked())return msg('進行中の計時や未保存の結果を先に確認してください。');
   if(receipt&&!same(receipt,saved?.last)&&!confirm('今回の未保存のタイムを破棄して始めますか？'))return;
   receipt=null;
   const items=Array.from({length:plan.rounds},()=>copy(plan.rows)).flat();
   session={path:actual(plan,items),actual:items,laps:[],on:true,since:now(),ms:0,count:0};
   showRun();interval=setInterval(tick,150);
  }
  function tick(){
   if(mode!=='run'||!live())return;
   const x=session.path[index()],ms=elapsed(),timer=x.u==='秒',diff=ms-1000*x.q;
   q('Dial').textContent=timer?(diff<0?fmt(Math.ceil(-diff/1000)*1000):'+'+fmt(diff)):clock(ms);
   q('Phase').textContent=session.on?(timer?(diff<0?'残り':'設定時間に到達 ・ 操作で次へ'):'この区間'):'一時停止中';
   q('Total').textContent='合計 '+clock(sum(session.laps)+ms);
   q('Dial').classList.toggle('past59',timer&&diff>=0);
  }
  function pause(){
   if(!live()||!session.on)return;
   session.ms=elapsed();session.on=false;if(mode==='run')showRun();
  }
  function showRun(){
   const s=session,x=s.path[index()],next=s.path[index()+1],prep=x.k==='prep',active=s.on;
   const h=x.k==='rest'?'休憩':('第'+(x.j+1)+'周 ／ '+plan.rounds+'周　'+(x.i+1)+'種目目');
   const left=x.len?distance(x.q-s.count*x.len):0;
   const countable=x.len>0&&x.q>=x.len*2;
   const meter=countable?`<section class="meter59">
    <b>${s.count}本済み　残り ${left}m</b>
    <div class="pair59">${btn('less','1本戻す','',dis(!s.count))}${btn('plus','片道 ＋1本','',dis(!active||left<x.len))}</div>
    <small>本数カウンターは任意。端末の操作は同行者に。</small></section>`:'';
   const title=x.u?describe(x):x.title;
   view('run',h,`<div class="progress59"><span style="width:${100*index()/s.path.length}%"></span></div>
    <div class="dial59"><small>${index()+1} / ${s.path.length} 区間</small><b>${title}</b>
     <small>${x.len?lane(x.q,x.len):x.v?HYS[plan.rows[x.i].i].n+'の代用':''}</small>
     <div id="m59Phase"></div><strong id="m59Dial"></strong><span id="m59Total"></span></div>
    <div class="next59"><div><small>${next?'次の区間':'最後の区間です'}</small>
     <b>${next?describe(next):'完了したら結果へ'}</b>${next?.k==='prep'||next?.k==='move'?`<small>その後　${describe(s.path[index()+2])}</small>`:''}</div>
     ${prep?btn('replace','器具を変更'):''}</div>
    ${meter}
    <small>秒数を過ぎても操作するまで進みません。停止中の時間は除きます。</small>`,
    `<div class="pair59">${btn('pause',active?'一時停止':'再開')}${btn('undo','前の区間に戻す','',dis(!index()))}</div>
    ${action('next',next?prep||x.k==='move'?'準備完了 ・ 開始':'この区間を完了':'ゴール ・ 結果へ')}`);
   foot.querySelector('.go59').disabled=!active;tick();
  }
  function replace(){
   const s=session,x=s.path[index()];
   if(!goodRow(sub)||x.k!=='prep'||x.i!==editing)return;
   for(let j=x.j;j<plan.rounds;j++)s.actual[plan.rows.length*j+x.i]=copy(sub);
   plan.rows[x.i]=copy(sub);s.path=actual(plan,s.actual);
   showRun();msg('種目を変更しました。準備時間を再開してください。');
  }
  function next(){
   const s=session,x=s.path[index()];
   if(!s.on||now()<lock||elapsed()<350)return;
   const ms=elapsed();
   if((x.u==='秒'&&ms+1000<x.q*1000||s.count&&s.count*x.len+0.01<x.q)){
    pause();
    if(!confirm('設定量が残っています。この区間を今の時点で終えますか？'))return;
   }
   lock=now()+360;s.on=true;s.laps.push(ms);s.ms=0;s.since=now();s.count=0;
   if(index()<s.path.length)return showRun();
   stop();s.complete=true;
   receipt={p:copy(plan),actual:copy(s.actual),laps:s.laps.slice()};
   result(receipt,false);
  }
  function undo(){
   if(!index())return;
   pause();
   if(!confirm('今の区間の時間を前の区間に戻しますか？ 片道カウンターは0に戻ります。'))return;
   session.ms+=session.laps.pop();session.count=0;showRun();msg('計時を戻しました。再開を押してください。');
  }
  function result(t,old){
   const path=actual(t.p,t.actual),total=sum(t.laps);
   const compare=!old&&saved?.last&&same(saved.last.p,t.p)&&same(saved.last.actual,t.actual)?saved.last:null;
   const by=k=>sum(t.laps.filter((_,i)=>k.includes(path[i].k)));
   const parts=[['ランなど',by(['run'])],['種目',by(['work'])],['移動・準備',by(['prep','move'])],['休憩',by(['rest'])]];
   const rows=Array.from({length:t.p.rounds},(_,j)=>{
    const tms=sum(t.laps.filter((_,i)=>path[i].j===j&&path[i].k!=='rest'));
    const lines=path.map((x,i)=>x.j!==j?'':`<div class="line59"><span>${describe(x)}${x.v?'<small>'+HYS[t.p.rows[x.i].i].n+'の代用</small>':''}</span><b>${clock(t.laps[i])}${compare?'<small>'+delta(t.laps[i]-compare.laps[i])+'</small>':''}</b></div>`).join('');
    return `<details ${j?'':'open'}><summary>${j+1}周目　${clock(tms)}（休憩除く）</summary>${lines}</details>`;
   }).join('');
   const done=!old&&same(saved?.last,t);
   view(old?'last':'result',old?'前回のミニ練習':'ミニ練習の結果',
    `<div class="lead59"><small>${summary(t.p)}</small><strong>${clock(total)}</strong>
    <small>${compare?'同じ設定の前回との差　'+delta(total-sum(compare.laps)):'移動・準備・休憩を含む合計'}</small></div>
    <div class="split59">${parts.filter(([_,v])=>v>0).map(([n,v])=>`<span><small>${n}</small><b>${clock(v)}</b></span>`).join('')}</div>
    <small>距離・回数・秒数は設定量、右は押した時点の時間です。${compare?'右下は前回からの差です。':''}</small>
    ${rows}<p>保存するとこの端末のミニ練習1件を更新します。大会・通常の練習記録には含めません。次回の組み合わせには最終周の設定を使います。</p>`,
    old?btn('back','戻る')+action('reuse','この設定で組む'):btn('again','もう一度')+btn('finish',done?'保存済み':'結果と設定を保存','go59',dis(done||!readable)));
  }
  d.onclick=e=>{
   const b=e.target.closest('[data-m59]');if(!b||!d.open||b.disabled)return;
   const [k,a]=b.dataset.m59.split(':'),i=+a;
   if(k==='close')return exit();
   if(mode==='run'){
    if(k==='pause'){
     if(session.on)return pause();
     session.since=now();session.on=true;showRun();
    }
    if(k==='undo')return undo();
    if(k==='next')return next();
    if(k==='replace'){pause();return edit(session.path[index()].i,true)}
    if(k==='plus'||k==='less'){
     const x=session.path[index()];
     if(k==='plus'&&session.on&&x.len&&distance(x.len*(session.count+1))<=x.q)session.count++;
     if(k==='less'&&session.count)session.count--;
     showRun();
    }
    return;
   }
   if(mode==='result'&&k==='finish'){
    if(save(receipt.p,receipt)){b.disabled=true;b.textContent='保存済み';msg('ミニ練習の結果と設定をこの端末に保存しました。')}
    return;
   }
   if(mode==='result'&&k==='again'){
    if(!same(receipt,saved?.last)&&!confirm('今回の結果を保存せず、同じ設定で組み直しますか？'))return;
    receipt=null;session=null;return config();
   }
   if(mode==='last'&&k==='reuse'){
    if(changed()&&!confirm('編集中の組み合わせを前回の設定に置き換えますか？'))return;
    plan=copy(saved.last.p);return config();
   }
   if(mode==='edit'){
    if(k==='back'){
     if(editDirty()&&!confirm('この種目の変更を取り消しますか？'))return;
     return alternative?showRun():config();
    }
    if(k==='qty'){q('Amount').value=i;q('Amount').oninput()}
    if(k==='apply'&&goodRow(sub)){
     if(alternative)return replace();
     if(editing<0)plan.rows.push(copy(sub));else plan.rows[editing]=copy(sub);
     config();
    }
    if(k==='remove'&&editing>=0&&!alternative&&plan.rows.length>1&&confirm('この種目を組み合わせから外しますか？')){
     plan.rows.splice(editing,1);config();
    }
    return;
   }
   if(k==='back')return config();
   if(k==='go')return start();
   if(mode!=='plan')return;
   if(k==='last'&&saved?.last)return result(saved.last,true);
   if(k==='add'&&plan.rows.length<4)return edit(-1);
   if(k==='edit')return edit(i);
   if(k==='up'&&i>0){
    [plan.rows[i],plan.rows[i-1]]=[plan.rows[i-1],plan.rows[i]];return refresh();
   }
   if(k==='preview')return flow();
   if(k==='store'&&save(plan,saved?.last||null)){config();msg('ミニ練習の組み合わせを保存しました。')}
   if(k==='reset'&&confirm('編集中の組み合わせを例に戻しますか？ 保存内容は変わりません。')){plan=fresh();config()}
   if(k==='clear'&&confirm('この端末のミニ練習の保存設定と結果だけを削除しますか？')){
    try{
     if(localStorage.getItem(key)!==raw)return msg('ほかの変更を保護しました。開き直してください。');
     localStorage.removeItem(key);raw=null;saved=null;plan=fresh();initial=copy(plan);config();msg('ミニ練習の保存を消しました。');
    }catch{msg('削除できませんでした。')}
   }
  };
  const hidden=()=>{if(document.hidden&&live()&&session.on){pause();msg('画面が隠れたため一時停止しました。')}};
  d.oncancel=e=>{e.preventDefault();exit()};
  d.onclose=()=>{stop();document.removeEventListener('visibilitychange',hidden);window.removeEventListener('hashchange',close);d.remove()};
  document.addEventListener('visibilitychange',hidden);window.addEventListener('hashchange',close);
  config();d.showModal();
 }
 document.addEventListener('click',e=>{if(e.target.closest('#h59Open'))open()});
 return Object.freeze({entry,open});
})();

// 回数練習。カウントは同伴者の手動入力。既存のタイムと補助カウンターを変更しない。
window.rep62=(()=>{
 const key='mp-hy-reps62-v1',limit=8,cap=1000;
 const names=['ウォールボール','スクワット','バーピー（回数練習）','ランジ（歩数練習）'];
 const units=['回','回','回','歩'],kinds=['上限で区切る','均等に分ける'];
 const copy=x=>JSON.parse(JSON.stringify(x));
 const ok=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const num=t=>/^\d{1,4}$/.test(t.normalize('NFKC').trim())?Number(t.normalize('NFKC').trim()):NaN;
 const weight=t=>!t.trim()?null:/^\d{1,2}(\.\d)?$/.test(t.normalize('NFKC').trim())?Math.round(Number(t.normalize('NFKC').trim())*10):NaN;
 const btn=(k,t,c='',attrs='')=>`<button type="button" data-r62="${k}" class="${c}" ${attrs}>${t}</button>`;
 const dis=x=>x?'disabled':'';
 const primary=(k,t,blocked=false)=>btn(k,t,'go62',dis(blocked));
 const select=(k,t,list,v)=>`<label>${t}<select id="r62${k}">${list.map((n,i)=>`<option value="${i}" ${i===v?'selected':''}>${n}</option>`).join('')}</select></label>`;
 const input=(k,t,n,ph='',decimal=false)=>`<label>${t}<input autocomplete="off" id="r62${k}" maxlength="6" inputmode="${decimal?'decimal':'numeric'}" value="${n}" placeholder="${ph}"></label>`;
 const grid=(...a)=>`<div class="two62">${a.join('')}</div>`;
 const fmt=t=>{
  const n=Math.floor(t/1000);
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')+'.'+Math.floor(t/100)%10;
 };
 const diff=t=>Math.abs(t)<100?'±0秒':(t<0?'−':'+')+fmt(Math.abs(t));
 const sign=n=>(n<0?'':n?'＋':'±')+n;
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const hits=g=>sum(g.taps.map(t=>t[1]));
 const total=s=>sum(s.gs.map(hits));
 const count=s=>sum(s.gs.map(g=>g.taps.length));
 const kg=c=>c.w===null?'':(' ・ '+c.w/10+'kg');
 const unit=c=>units[c.e];
 const name=c=>names[c.e]+kg(c);
 const base=()=>({e:0,goal:30,w:null,rest:15,m:0,n:10});
 const split=(remain,m,n)=>{
  if(!ok(remain,1,300)||!ok(n,1,remain)||!ok(m,0,1))return [];
  const groups=m?n:Math.ceil(remain/n);
  return Array.from({length:groups},(_,i)=>m?Math.floor(remain/n)+(i<remain%n?1:0):Math.min(n,remain-i*n));
 };
 const pieces=(xs,u)=>xs.length?xs.length<=7?xs.join(' ＋ ')+u:xs[0]===xs.at(-1)?xs[0]+u+' × '+xs.length+'組':
   xs[0]+u+' × '+xs.filter(n=>n===xs[0]).length+'組 ＋ '+xs.at(-1)+u+' × '+xs.filter(n=>n===xs.at(-1)).length+'組':'';
 const configuration=c=>c&&ok(c.e,0,names.length-1)&&(c.w===null||ok(c.w,1,999))&&ok(c.rest,0,300)&&split(c.goal,c.m,c.n).length;
 const valid=s=>{
  if(!s||!configuration(s.c)||!ok(s.d,18000,40000)||!Array.isArray(s.gs)||!ok(s.gs.length,1,cap))return false;
  let prior=0,n=0,tries=0;
  for(const [j,g] of s.gs.entries()){
   if(!g||!ok(g.a,prior,86400000)||(!j&&g.a!==0)||!ok(g.b,g.a,86400000)||!Array.isArray(g.taps)||!g.taps.length||!ok(g.target,1,s.c.goal-n))return false;
   prior=g.a;
   for(const t of g.taps){
    if(!Array.isArray(t)||t.length!==2||!ok(t[0],prior,g.b)||!ok(t[1],0,1)||n>=s.c.goal||++tries>cap)return false;
    prior=t[0];n+=t[1];
   }
   prior=g.b;
  }
  return true;
 };
 const same=(s,t)=>s.c.e===t.c.e&&s.c.w===t.c.w&&s.c.goal===t.c.goal;
 const entry=()=>`<button type="button" id="rep62Open" aria-haspopup="dialog"><span><b>有効・無効カウンター</b><small>ウォールボール ・ 休憩と組分け</small></span><strong>›</strong></button>`;
 // 各組の試技を1回目からそろえる。休憩をまたいで連続数を伸ばさない。
 function metrics(s){
  let work=0,rest=0,streak=0,longest=0,first=-1,attempt=0,n=0,prior=0;
  const bins=[],sections=[];
  const groups=s.gs.map((g,i)=>{
   const delay=i?s.gs[i].a-s.gs[i-1].b:0;rest+=delay;
   const misses=[];streak=0;
   g.taps.forEach(([t,y],j)=>{
    attempt++;
    const slot=Math.floor(j/5);
    if(!bins[slot])bins.push([0,0]);
    bins[slot][0]++;bins[slot][1]+=1-y;
    if(y){
     n++;streak++;longest=Math.max(longest,streak);
     if(n%10===0){const end=work+t-g.a;sections.push(end-prior);prior=end}
    }else{
     streak=0;misses.push(j+1);if(first===-1)first=attempt;
    }
   });
   const duration=g.b-g.a;work+=duration;
   return {n:hits(g),misses,duration,delay};
  });
  return {groups,work,rest,all:work+rest,n,attempt,first,longest,bins,sections};
 }
 const dots=(xs,live=false)=>`<div class="dots62" aria-label="有効は丸、無効は×">${(live?xs.slice(-14):xs).map(t=>`<span class="${t[1]?'':'miss62'}">${t[1]?'○':'×'}</span>`).join('')}</div>`;
 let parked=null;
 function open(){
  if($('rep62')||document.querySelector('dialog[open]'))return;
  const d=document.createElement('dialog');d.id='rep62';d.setAttribute('aria-labelledby','r62Title');
  d.innerHTML=`<header><div><small>HYROX　／　回数練習</small><h2 id="r62Title"></h2></div>${btn('exit','閉じる')}</header><div id="r62Body"></div><div id="r62Msg" role="status"></div><footer></footer>`;
  document.body.append(d);
  const q=k=>d.querySelector('#r62'+k),act=k=>d.querySelector('[data-r62="'+k+'"]'),body=q('Body'),foot=d.querySelector('footer');
  const say=t=>q('Msg').textContent=t;
  let raw=null,history=[],canStore=true;
  try{
   raw=localStorage.getItem(key);
   const a=raw===null?[]:JSON.parse(raw);
   if(!Array.isArray(a)||a.length>limit||!a.every(valid))throw Error();
   history=a;
  }catch{canStore=false}
  const keep=next=>{
   if(!canStore||!next.every(valid)){say('データを確認できません。以前の記録は変更していません。');return false}
   try{
    if(localStorage.getItem(key)!==raw){say('ほかの画面で保存内容が変わりました。上書きせずに止めました。');return false}
    const z=next.length?JSON.stringify(next):null;
    if(z===null)localStorage.removeItem(key);else localStorage.setItem(key,z);
    history=next;raw=z;return true;
   }catch{say('保存できません。空き容量などを確認してください。');return false}
  };
  let page='',cfg=copy(history[0]?.c||base()),s=null,order=false,stage='',record=null,pinned=-1,completed=false;
  let ms=0,started=0,on=false,lock=0,timer=0,cue=null,backup=null;
  const now=()=>performance.now();
  const current=()=>s.gs.at(-1);
  const elapsed=()=>ms+(on?Math.max(0,Math.round(now()-started)):0);
  const stop=()=>{if(on)ms=elapsed();on=false};
  const resume=()=>{started=now();on=true};
  const clear=()=>{clearInterval(timer);timer=0};
  const view=(k,t,html,f)=>{
   page=k;d.classList.toggle('active62',['live','rest'].includes(k));
   q('Title').textContent=t;body.innerHTML=html;foot.innerHTML=f;body.scrollTop=0;say('');
  };
  const busy=()=>hyRun()||HYT.end||HYT.add||HI.run||CWT.run||SWL.run;
  const close=()=>{clear();if(d.open)d.close()};
  const plan=(remain,m,n)=>`<div class="plan62"><small>${remain}${unit(cfg)}を ${split(remain,m,n).length} 組に</small><b>${pieces(split(remain,m,n),unit(cfg))}</b></div>`;
  function setup(){
   clear();s=null;stage='';record=null;pinned=-1;completed=false;
   const hist=history.length?`<details id="r62Archive"><summary>この端末の結果 ・ ${history.length}件</summary>
     ${history.map((r,i)=>btn('past:'+i,`<span><b>${name(r.c)}</b><small>${isoOf(r.d)}　${total(r)} / ${r.c.goal}${unit(r.c)}　無効${count(r)-total(r)}</small></span><b>${fmt(r.gs.at(-1).b)} ›</b>`,'past62')).join('')}</details>`:'';
   view('config','有効・無効カウンター',
    `<div class="lead62"><b>有効な回数だけで目標へ</b><small>同伴者が1回ずつ判定してタップ。組の途中で休んでも残りを分け直せます。</small></div>
     ${select('Ex','練習する動き',names,cfg.e)}
     ${grid(input('Goal','目標（1〜300）',cfg.goal),input('Weight','使用重量（kg）',cfg.w===null?'':cfg.w/10,'任意',true))}
     ${grid(select('Kind','組の分け方',kinds,cfg.m),input('Size',cfg.m?'何組に分ける？':'1組の上限',cfg.n))}
     <div id="r62Sample"></div>
     ${grid(input('Secs','休憩の目安（秒）',cfg.rest),btn('hands',order?'左側に有効 ⇄':'右側に有効 ⇄','','aria-pressed="'+order+'"'))}
     <small>左右のボタンは入れ替えられます。休憩0秒は時間の目安なし。区切り・再開は手動です。</small>
     ${hist}
     <small>練習用の例です。自動判定や大会結果への反映はありません。結果は保存を選んだときだけ、この端末に最大${limit}件残せます。</small>`,
    primary('go','計測を始める'));
   const refresh=()=>{
    const c={e:+q('Ex').value,m:+q('Kind').value,n:num(q('Size').value),goal:num(q('Goal').value),w:weight(q('Weight').value),rest:num(q('Secs').value)};
    q('Size').parentElement.firstChild.nodeValue=c.m?'何組に分ける？':'1組の上限（'+unit(c)+'）';
    const issue=!ok(c.goal,1,300)?'目標は1〜300の整数です。':!ok(c.n,1,c.goal)?'組数・上限は1〜目標の範囲で入力してください。':
      !ok(c.rest,0,300)?'休憩は0〜300秒の整数です。':c.w!==null&&!ok(c.w,1,999)?'重量は0.1〜99.9kg、または空欄です。':'';
    q('Sample').innerHTML=issue?`<p class="warn62">${issue}</p>`:plan(c.goal,c.m,c.n);
    act('go').disabled=!!issue;
    if(!issue)cfg=c;
   };
   for(const k of ['Goal','Weight','Size','Secs'])q(k).oninput=refresh;
   q('Kind').onchange=()=>{const n=num(q('Goal').value);if(ok(n,1,300))q('Size').value=Math.min(n,+q('Kind').value?3:10);refresh()};
   q('Ex').onchange=refresh;refresh();
   if(!canStore)say('保存済みの内容を読み込めません。今回は保存せずに使えます。');
  }
  function start(){
   if(busy())return say('ほかの計測や未保存の結果を先に確認してください。');
   if(!configuration(cfg)||act('go').disabled)return;
   const z=split(cfg.goal,cfg.m,cfg.n);
   s={c:copy(cfg),d:today(),gs:[{a:0,b:0,target:z[0],taps:[]}]};
   cue={m:cfg.m,n:cfg.n};stage='live';ms=0;resume();lock=now()+160;run();timer=setInterval(tick,120);
  }
  function tick(){
   if(!s||!['rest','live'].includes(page))return;
   const t=elapsed(),g=current(),rest=page==='rest',v=rest?t-g.b:t-g.a;
   q('Clock').textContent=fmt(t);
   q('Sub').textContent=(rest?'休憩 ':'この組 ')+fmt(v);
   if(rest){
    const due=cfg.rest*1000-v;
    q('Due').textContent=!on?'計時停止中':!cfg.rest?'手動で再開':due>0?'あと '+Math.ceil(due/1000)+'秒':'目安から ＋'+fmt(-due);
   }
  }
  function layout(){
   const a=act('hands');
   if(a){a.textContent=page==='live'?'左右を入れ替え':(order?'左側に有効 ⇄':'右側に有効 ⇄');a.setAttribute('aria-pressed',String(order))}
   if(page==='live')q('Tap').classList.toggle('left62',order);
  }
  function run(){
   stage='live';
   view('live',names[cfg.e],
    `<div class="timing62"><span id="r62Sub"></span><span>合計 <b id="r62Clock"></b></span></div>
    <div class="score62"><small id="r62Group"></small><div class="count62"><strong id="r62Good"></strong><span>／ ${cfg.goal}${unit(cfg)}</span></div>
    <div class="meter62"><i id="r62Fill"></i></div>
    <div class="numbers62" id="r62Totals"></div></div>
    <div class="signal62" id="r62Cue" role="status"></div>
    <div id="r62Trail"></div>
    <div class="twice62">${btn('correct','直前の判定を変更')}${btn('undo','1回戻す')}</div>
    <div class="twice62">${btn('hands','左右入替')}${btn('finish','ここまでで終了')}</div>`,
    `<div id="r62Tap">${btn('miss','無効<small>×</small>')}${btn('hit','有効<small>＋1</small>')}</div>
    <div class="twice62">${btn('pause','一時停止')}${btn('break','休憩へ','go62')}</div>`);
   layout();refresh();
  }
  function refresh(){
   const n=total(s),g=current(),i=hits(g),taps=g.taps,remain=cfg.goal-n,exhausted=count(s)>=cap;
   q('Group').textContent=s.gs.length+'組目 ・ 有効 '+i+' / '+g.target+unit(cfg)+kg(cfg);
   q('Good').textContent=n;
   q('Fill').style.width=100*n/cfg.goal+'%';
   q('Totals').innerHTML=`<b>あと ${remain}${unit(cfg)}</b><span>無効 ${count(s)-n}</span>`;
   const last=taps.at(-1);
   const line=q('Cue');
   line.textContent=!on?'計時停止中':exhausted?'計測上限です。結果へ進んでください。':i>=g.target?'組の目安に到達 ・ 休憩または続行':
    last&&!last[1]?'無効 ・ 残りは変わりません':'この組　あと '+(g.target-i)+unit(cfg);
   line.classList.toggle('alert62',!on||i>=g.target||!!last&&!last[1]);
   q('Trail').innerHTML=taps.length?(taps.length>14?'<small>直近の14回</small>':'')+dots(taps,true):'<small>この組の判定を表示します</small>';
   act('hit').disabled=act('miss').disabled=!on||exhausted;
   act('pause').textContent=on?'一時停止':'再開';
   act('correct').disabled=!taps.length;act('undo').disabled=!taps.length&&s.gs.length<=1;
   act('undo').textContent=taps.length||s.gs.length===1?'1回戻す':'休憩に戻る';
   act('break').disabled=!taps.length||!on||exhausted;
   act('finish').disabled=!taps.length;tick();
  }
  function tap(yes){
   if(!on||count(s)>=cap)return;
   if(now()<lock)return say('連打を防ぐため直後のタップは数えていません。');
   const g=current(),t=elapsed();lock=now()+180;say('');
   g.taps.push([t,yes?1:0]);
   if(total(s)===cfg.goal)return finish(true);
   refresh();
  }
  function correction(undo){
   const g=current();
   if(!g.taps.length){
    if(s.gs.length===1)return;
    s.gs.pop();return rest(false);
   }
   if(undo)g.taps.pop();else g.taps.at(-1)[1]=1-g.taps.at(-1)[1];
   if(total(s)===cfg.goal)return finish(true);
   refresh();say(undo?'最後のタップを取り消しました。':'直前の判定を'+(g.taps.at(-1)[1]?'有効':'無効')+'に変更しました。');
  }
  function rest(mark=true){
   const g=current(),rem=cfg.goal-total(s);
   if(mark){
    if(!on||!g.taps.length)return;
    backup=copy(cue);
    g.b=elapsed();
    cue.n=Math.min(rem,Math.max(1,cue.n-(cue.m?1:0)));
   }
   stage='rest';
   view('rest','休憩 ・ 残りを組み直す',
    `<div class="timing62"><span id="r62Sub"></span><span>合計 <b id="r62Clock"></b></span></div>
     <div class="score62"><small>${s.gs.length}組目　有効 ${hits(g)} ・ 無効 ${g.taps.length-hits(g)}　${fmt(g.b-g.a)}</small>
     <b id="r62Due"></b><small>残り ${rem}${unit(cfg)}　／　目標 ${cfg.goal}${unit(cfg)}</small></div>
     <p>残りの分け方を変えられます</p>
     ${grid(select('How','分け方',kinds,cue.m),input('Next',cue.m?'組数':'1組の上限',cue.n))}
     <div id="r62Plan"></div>
     <small>入力中も休憩に含みます。再開は手動です。「区切りを戻す」を押すと休憩分を直前の動作に戻します。</small>
     <div class="twice62">${btn('cancelRest','区切りを戻す')}${btn('finish','ここまでで終了')}</div>`,
     btn('pause',on?'一時停止':'再開')+primary('work','次の組へ'));
   q('How').onchange=()=>{q('Next').value=Math.min(rem,+q('How').value?3:10);restUpdate()};
   q('Next').oninput=restUpdate;restUpdate();tick();
  }
  function restUpdate(){
   const rem=cfg.goal-total(s),m=+q('How').value,n=num(q('Next').value),a=split(rem,m,n);
   q('Next').parentElement.firstChild.nodeValue=m?'組数':'1組の上限';
   q('Plan').innerHTML=a.length?plan(rem,m,n):`<p>1〜${rem}の整数を入力してください。</p>`;
   act('work').disabled=!a.length||!on;
   act('work').textContent=a.length?'次は '+a[0]+unit(cfg)+' ・ 開始':'次の組へ';
   act('pause').textContent=on?'一時停止':'計時再開';
   if(a.length)cue={m,n};
  }
  function work(){
   const a=split(cfg.goal-total(s),cue.m,cue.n);
   if(!a.length||!on||act('work').disabled)return;
   s.gs.push({a:elapsed(),b:0,target:a[0],taps:[]});
   lock=now()+180;run();
  }

  function freeze(){
   stop();if(page==='live')refresh();if(page==='rest')restUpdate();tick();
  }
  function pause(){
   if(on)return freeze();
   if(busy())return say('ほかの計時を先に確認してください。');
   resume();lock=now()+180;say('');if(page==='live')refresh();else restUpdate();tick();
  }
  function finish(auto=false){
   const g=current();
   if(!g.taps.length)return;
   const fromRest=stage==='rest';freeze();
   if(!auto&&!confirm('ここまでの判定で終了しますか？'+(fromRest?' 最後の休憩は合計に含みません。':'')))return say('一時停止中です。続ける場合は再開を押してください。');
   if(!fromRest)g.b=auto?g.taps.at(-1)[0]:ms;
   ms=g.b;clear();stage='done';result(copy(s),-1);
  }
  function result(data,i){
   record=data;pinned=i;completed=total(data)===data.c.goal;
   const c=data.c,h=metrics(data),u=unit(c);
   const prev=completed?history.slice(i+1).find(z=>same(z,data)&&total(z)===z.c.goal):null;
   const ratio=(a,b)=>Math.round(1000*a/b)/10+'%';
   const bars=h.bins.map(([tries,bad],k)=>`<div class="bin62">
     <b>${k*5+1}〜${k*5+5}回目</b><div><i style="width:${100*bad/tries}%"></i></div><span>${bad} / ${tries}</span>
    </div>`).join('');
   const section=`<section><h3>組のどこで無効になった？</h3><small>各組の1回目から5回ずつ集計。無効数 ／ 試技数</small>
    ${h.bins.length>5?`<details><summary>全${h.bins.length}区分を表示</summary>${bars}</details>`:bars}</section>`;
   const pace=h.sections.length?`<details><summary>有効10${u}ごとのタイム</summary>
    <small>動作開始から有効10${u}に達するたびの時間。無効の試技を含み、休憩と一時停止は除きます。</small>
    ${h.sections.map((v,i)=>`<div class="compare62"><span>${10*i+1}〜${10*i+10}${u}</span><b>${fmt(v)}　${i?deltaPace(v,h.sections[0]):'基準'}</b></div>`).join('')}</details>`:'';
   const detail=h.groups.map((g,j)=>{
    const z=data.gs[j];
    return `<details class="group62"><summary>${j+1}組目　有効 ${g.n} ・ 無効 ${g.misses.length}　${fmt(g.duration)}</summary>
     <small>目安 ${z.target}${u}　直前の休憩 ${fmt(g.delay)}</small>${dots(z.taps)}
     <small>${g.misses.length?'無効は '+g.misses.join('、')+'回目':'この組の無効なし'}</small></details>`;
   }).join('');
   const comparison=()=>{
    if(!completed)return '<small>途中終了は達成タイムの比較から除きます。</small>';
    if(!prev)return '<small>同じ種目・目標・使用重量で達成した直近の保存結果があると差を表示します。</small>';
    const old=metrics(prev);
    return `<section><h3>${isoOf(prev.d)}の達成結果との差</h3>
     <small>同じ種目・目標・入力重量${c.w===null?'（両方とも未入力）':''}。組の切り方・休憩・判定の違いは含みます。</small>
     ${[['合計',diff(h.all-old.all)],['動作',diff(h.work-old.work)],['休憩',diff(h.rest-old.rest)],['無効',sign(h.attempt-old.attempt)+'回']].map(([k,v])=>`<div class="compare62"><span>${k}</span><b>${v}</b></div>`).join('')}</section>`;
   };
   const editable=i<0;
   view('result',editable?completed?'目標に到達':'途中までの結果':'保存した結果',
    `<div class="lead62"><small>${isoOf(data.d)}　${name(c)}</small>
     <strong>${h.n} / ${c.goal}${u}　${fmt(h.all)}</strong><small>試技 ${h.attempt} ・ 無効 ${h.attempt-h.n} ・ 有効率 ${ratio(h.n,h.attempt)}</small></div>
     <div class="metrics62">${[['動作',fmt(h.work)],['休憩',fmt(h.rest)],['組内の連続有効・最長',h.longest+u],['全体で最初の無効',h.first<0?'なし':h.first+'回目']].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
     ${editable?btn('reopen',completed?'最後の1回を無効に戻して見直す':'最後の判定を見直す・続ける','wide62'):''}
     ${section}${comparison()}
     <h3>${data.gs.length}組の判定を開く</h3><small>○ 有効　× 無効 ・ 表示時間は組内の動作時間です。</small>
     ${detail}${pace}
     ${!editable?btn('remove','この保存結果を削除','wide62'):''}
     <small>手動判定とタップの時刻から集計。一時停止と最後の休憩は含めません。大会・通常の練習履歴とは別です。</small>`,
    editable?btn('again','組み直す')+primary('save','結果を保存',!canStore):btn('home','設定へ')+primary('repeat','この条件で練習'));
   if(editable&&!canStore)say('以前の保存を保護するため、この画面では保存できません。');
  }
  function deltaPace(v,base){return '初回比 '+diff(v-base)}
  function again(keepConfig=false){
   if(pinned<0&&!confirm('未保存の結果を破棄して、次の設定に戻りますか？'))return;
   if(keepConfig)cfg=copy(record.c);setup();
  }
  function store(){
   if(pinned>=0||!record||!canStore)return;
   if(history.length>=limit&&!confirm('一番古い回数練習の結果1件と入れ替えますか？'))return;
   if(!keep([copy(record),...history].slice(0,limit)))return;
   s=null;stage='';result(history[0],0);say('この端末に保存しました。');
  }
  function leave(){
   if(['live','rest'].includes(page)){
    freeze();
    if(!confirm('計測を中止しますか？ 途中の判定は残りません。'))return say('一時停止中です。続ける場合は再開を押してください。');
   }else if(page==='result'&&pinned<0&&!confirm('今回の結果を保存せず閉じますか？'))return;
   close();
  }
  const remember=()=>{
   if(s&&['live','rest','result'].includes(page)&&pinned<0){
    stop();parked=copy({s,stage,cue,ms,order,backup});
   }
   close();
  };
  function unpark(){
   if(!parked)return;
   s=parked.s;stage=parked.stage;ms=parked.ms;order=parked.order;cue=parked.cue;backup=parked.backup;
   parked=null;cfg=copy(s.c);
   if(stage==='done')return result(copy(s),-1);
   if(stage==='rest')rest(false);else run();
   timer=setInterval(tick,120);say('停止中です。計測を再開するには再開ボタンを押してください。');
  }
  const hidden=()=>{if(document.hidden&&on){freeze();say('画面が隠れたため一時停止しました。')}};
  d.onclick=e=>{
   const b=e.target.closest('[data-r62]');if(!b||!d.open||b.disabled)return;
   const [k,v]=b.dataset.r62.split(':'),idx=+v;
   if(k==='exit')return leave();
   if(k==='hands'){order=!order;layout();return}
   if(page==='park'){
    if(k==='resume')unpark();
    if(k==='clear'&&confirm('中断した判定を破棄して新しく計りますか？')){parked=null;setup()}
    return;
   }
   if(page==='config'){
    if(k==='go')start();
    if(k==='past'&&history[idx])result(history[idx],idx);
    return;
   }
   if(page==='result'){
    if(k==='home'||k==='again'||k==='repeat')return again(k==='repeat');
    if(k==='save')return store();
    if(k==='remove'&&pinned>=0&&confirm('この練習の保存結果を1件削除しますか？')&&keep(history.filter((_,i)=>i!==pinned)))setup();
    if(k==='reopen'&&pinned<0&&s){
     if(completed)current().taps.at(-1)[1]=0;
     current().b=0;record=null;run();timer=setInterval(tick,120);
     say(completed?'最後の1回を無効に戻しました。判定を直すか、再開してください。':'停止中です。直前の判定を直すか再開してください。');
    }
    return;
   }
   if(k==='pause')return pause();
   if(k==='finish')return finish();
   if(page==='rest'){
    if(k==='work')return work();
    if(k==='cancelRest'){if(backup)cue=copy(backup);current().b=0;run();say('休憩時間を元の組に戻しました。')}
    return;
   }
   if(k==='hit'||k==='miss')return tap(k==='hit');
   if(k==='break')return rest();
   if(k==='undo'||k==='correct')return correction(k==='undo');
  };
  d.oncancel=e=>{e.preventDefault();leave()};
  d.onclose=()=>{clear();window.removeEventListener('hashchange',remember);document.removeEventListener('visibilitychange',hidden);d.remove()};
  window.addEventListener('hashchange',remember);document.addEventListener('visibilitychange',hidden);
  if(parked){
   const t=parked.s;
   view('park','中断した計測があります',`<div class="lead62"><b>${name(t.c)}</b><small>有効 ${total(t)} ／ ${t.c.goal}　無効 ${count(t)-total(t)}　${fmt(parked.ms)}</small></div><p>ページを開き直す前までの一時保管です。</p>`,btn('clear','新規')+primary('resume','中断分を確認'));
  }else setup();
  d.showModal();
 }
 document.addEventListener('click',e=>{if(e.target.closest('#rep62Open'))open()});
 return Object.freeze({open,entry});
})();

// 練習用の周回ボード。各ランの周回と種目の終了を別のタップとして数える。
// 計時・大会記録と独立し、現在のタブにだけ途中結果を残す。
window.hy70=(()=>{
 'use strict';
 const key='mp-hy-laps70',range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 const total=a=>a.reduce((sum,v)=>sum+v,0);
 const valid=s=>s&&Array.isArray(s.laps)&&s.laps.length>=1&&s.laps.length<=8&&
  s.laps.every(n=>Number.isInteger(n)&&n>=1&&n<=20)&&Number.isInteger(s.step)&&s.step>=0&&s.step<=total(s.laps)+s.laps.length;
 function loadBoard(){
  try{const s=JSON.parse(sessionStorage.getItem(key));return valid(s)?s:null}catch{return null}
 }
 let board=loadBoard(),local=true;
 const finished=()=>board&&board.step===total(board.laps)+board.laps.length;
 const label=()=>board?(finished()?'結果を見る':'途中から開く'):'単独・区間計時と連動';
 function store(s){
  board=s;
  try{
   if(s)sessionStorage.setItem(key,JSON.stringify(s));else sessionStorage.removeItem(key);
   local=true;
  }catch{local=false}
  document.querySelectorAll('[data-h70-open] small').forEach(el=>el.textContent=label());
 }
 const entry=()=>'<button type="button" data-h70-open aria-haspopup="dialog"><b>周回ボード</b><small>'+label()+'</small></button>';
 const option=(n,value,suffix)=>'<option value="'+n+'"'+(n===value?' selected':'')+'>'+n+suffix+'</option>';
 const laps=n=>range(1,20).map(x=>option(x,n,'周')).join('');
 const button=(action,text,cls='')=>'<button type="button" class="'+cls+'" data-h70="'+action+'">'+text+'</button>';
 function position(s){
  let left=s.step;
  for(let i=0;i<s.laps.length;i++){
   const quota=s.laps[i];
   if(left<=quota)return {i,quota,done:left,station:left===quota};
   left-=quota+1;
  }
  return null;
 }
 function open(){
  if(document.querySelector('dialog[open]')||$('hy70'))return;
  const dialog=document.createElement('dialog');dialog.id='hy70';
  dialog.setAttribute('aria-labelledby','h70Title');
  dialog.innerHTML='<header><div><small>HYROX　／　練習用</small><h2 id="h70Title">ランの周回ボード</h2></div>'+button('close','閉じる')+'</header><div id="h70Body"></div>';
  document.body.appendChild(dialog);
  const body=$('h70Body'),basis=hy72.current()||board?.laps||[],draft=HYS.map((_,i)=>basis[i]||2);
  let runs=basis.length||(hy72.eligible()?HYT.r:8),blockUntil=0;
  function config(){
   body.innerHTML='<p>ランが1本終わるたびに次の種目を案内します。1本あたりの周回数を選んでください。</p>'+
    '<div class="h70pick"><label>ランの本数<select id="h70Runs">'+range(1,8).map(n=>option(n,runs,'本')).join('')+'</select></label>'+
    '<label>全ランの周回数<select id="h70Laps"><option value="" disabled>個別設定</option>'+laps(draft[0])+'</select></label></div>'+
    '<details><summary>1本ずつ周回数を変える</summary><div id="h70Custom"></div></details>'+
    '<div class="h70plan" id="h70Plan" role="status"></div>'+button('start','周回だけ数える','h70main')+
    '<div id="h72settings"></div>'+
    '<p class="h70small">本数が少ない場合は競技順の先頭から。周回数は練習コースに合わせて指定します。距離の自動判定はありません。</p>'+
    (board?button('cancel','ボードに戻る'):'');
   sync(true);
  }
  function sync(render){
   const list=draft.slice(0,runs);
   const ok=hy72.eligible()&&[2,4,8].includes(runs);
   $('h72settings').innerHTML=ok?
    button('time','区間計時にセット　›','h72clock')+'<p id="h72hint" class="h70small">ラン '+HYT.m+'m × '+runs+'本。1周ずつ計り、最終周で次の区間へ進みます。次の画面でスタート。</p>':
    '<p id="h72hint" class="h70small">区間計時にも使う場合は、「はかる」で大会順・ランありの2、4、8本から選んでください。</p>';
   if(render)$('h70Custom').innerHTML=list.map((n,i)=>'<label>ラン'+(i+1)+' → '+HYS[i].n+'<select data-run70="'+i+'">'+laps(n)+'</select></label>').join('');
   $('h70Laps').value=list.every(n=>n===list[0])?String(list[0]):'';
   $('h70Plan').innerHTML='<b>'+runs+'本 ・ 合計 '+total(list)+'周</b><small>'+list.map(n=>n+'周').join(' → ')+'</small>';
  }
  function draw(focus=false){
   const {laps:list,step}=board,x=position(board),done=x?x.i:list.length;
   const heading=x?'ラン '+(x.i+1)+' / '+list.length:'練習終了';
   const value=!x?total(list)+'周':x.station?'種目へ':'残り '+(x.quota-x.done)+' 周';
   const text=!x?'全'+list.length+'種目が終了':x.station?HYS[x.i].n:x.done+' / '+x.quota+' 周 通過';
   const upcoming=!x?'':x.station?(x.i+1===list.length?'この種目で終了':'次のラン　'+list[x.i+1]+'周'):'次は　'+HYS[x.i].n;
   const action=x&&!x.station?'1周通過':x&&x.i+1===list.length?'種目終了 ・ 完了':'種目終了 ・ 次のラン';
   body.innerHTML='<div class="h70bar" aria-hidden="true">'+list.map((n,i)=>'<i class="'+(i<done?'complete':i===done?'now':'')+'">'+(i+1)+'</i>').join('')+'</div>'+
    '<section role="status" aria-atomic="true" class="h70view'+(x?.station?' station':'')+'"><small>'+heading+'</small><strong>'+value+'</strong><b>'+text+'</b>'+
    (upcoming?'<span>'+upcoming+'</span>':'')+'</section>'+
    (x?button('next',action,'h70main'):button('again','同じ設定でもう一度','h70main'))+
    '<div class="h70actions">'+button('undo','一つ戻す')+button('edit','設定し直す')+'</div>'+
    '<details'+(!x?' open':'')+'><summary>全'+list.length+'本の進み具合</summary>'+list.map((n,i)=>'<div class="h70row"><span>'+(i+1)+'  '+HYS[i].n+'</span><b>'+(i<done?'完了':x&&i===done&&x.station?'種目中':((x&&i===done?x.done:0)+' / '+n+'周'))+'</b></div>').join('')+'</details>'+
    '<p class="h70small">'+(local?'閉じてもこのタブで再開できます。':'一時保存できません。再読込せずにお使いください。')+'大会記録・計時には反映しません。</p>'+button('clear','このボードを消す','h70clear');
   body.querySelector('[data-h70=undo]').disabled=!step;
   if(focus)body.querySelector('.h70main').focus({preventScroll:true});
   dialog.scrollTop=0;
  }
  dialog.onchange=e=>{
   const a=e.target,n=+a.value;
   if(a.id==='h70Runs'){runs=n;sync(true)}
   if(a.id==='h70Laps'&&n){draft.fill(n);sync(true)}
   if(a.dataset.run70!==undefined){draft[+a.dataset.run70]=n;sync(false)}
  };
  dialog.onclick=e=>{
   const op=e.target.closest('[data-h70]')?.dataset.h70;
   if(op==='close'){dialog.close();return}
   if(op==='time'){
    if(!hy72.prepare(draft.slice(0,runs))){$('h72hint').textContent='計時の設定が変わりました。閉じて開き直してください。';return}
    dialog.close();hyDraw();document.querySelector('#hyBox [data-hytap=go]')?.scrollIntoView({block:'center'});return;
   }
   if(op==='start'){
    if(board&&board.step&&!finished()&&!confirm('今の周回を終了し、最初から数え直しますか？'))return;
    store({laps:draft.slice(0,runs),step:0});blockUntil=performance.now()+360;draw(e.detail===0);return;
   }
   if(!board)return;
   if(op==='next'||op==='again'){
    if(performance.now()<blockUntil)return;
    blockUntil=performance.now()+480;
    if(op==='again'&&!finished()||op==='next'&&finished())return;
    store({...board,step:op==='again'?0:board.step+1});draw(e.detail===0);
   }else if(op==='undo'&&board.step>0){
    store({...board,step:board.step-1});draw(e.detail===0);
   }else if(op==='edit'){config();dialog.scrollTop=0}
   else if(op==='cancel')draw();
   else if(op==='clear'&&confirm('このボードの周回と進捗を消しますか？ 区間タイムや練習記録は消えません。')){
    store(null);runs=8;draft.fill(2);config();dialog.scrollTop=0;
   }
  };
  const close=()=>dialog.close();
  window.addEventListener('hashchange',close);
  dialog.onclose=()=>{window.removeEventListener('hashchange',close);dialog.remove()};
  if(board)draw();else config();
  dialog.showModal();
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-h70-open]'))open()});
 return {entry,open};
})();
