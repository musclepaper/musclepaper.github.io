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
  return { id: l.id, d: l.d, k: l.k === "r" ? "r" : "p", dv: hyDvOk(l.dv) ? l.dv : "sm0", m: within(Math.round(+l.m), 0, 10000) ? Math.round(+l.m) : 0, h: +l.h === 2 ? 2 : 1, g: HYGN[l.g] ? l.g : "", t: Math.round(+l.t * 10) / 10, s, n: String(l.n || "").slice(0, 200) };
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
  return `<div class="sec"><div class="play todaybox pick5"><button class="btn" type="button" data-tools="first">初めてのHYROX・競技の流れ</button>${m.rd ? `<h2>${hyWait(m.rd)}</h2><p>${dstr(m.rd)}・${hyDvName(v)}</p><div class="btns"><a class="btn main" href="#hytrain">今日の練習を見る</a><a class="btn" href="#hyplan">タイムの計画</a></div>` : `<h2>1km走って、種目を1つ。それを8回。</h2><p>HYROX（ハイロックス）は、ランと筋力の種目を交互にやる、室内の大会です。走る距離は合計8km。どの会場でも、順番・距離・重さが同じなので、前の自分とタイムをくらべられます。</p>`}
  <details><summary>大会の日を${m.rd ? "変える" : "入れる"}</summary><div class="fields"><label for="hyRd">大会の日<input id="hyRd" type="date" min="${swDate(today())}" value="${m.rd ? swDate(m.rd) : ""}"></label></div></details></div></div>
  <div class="sec"><h2>あなたの部門と重さ</h2><div class="pick5">${hyPart(m)}</div>${wt}<p class="note">そりの重さは、そり本体を入れた合計です。${m.f === "r" && m.x === "x" ? "リレーのミックスは、担当する人の性別の重さを使います。" : m.f === "d" && m.x === "x" ? "ミックスの2人は、男性のふつうの重さを使います。ボールの的だけは、男女それぞれの高さです。" : m.x === "w" && m.p ? "女性のProは、男性のふつうと同じ重さです。ボールの的は女性の高さのままです。" : ""}2026/27の公式ルールブックの数字です。</p></div>
  <div class="sec fold"><h2>はじめての人へ</h2><a class="btn main" href="#hyst" style="margin-bottom:10px">8つの種目を1つずつ見る</a><details class="term"><summary>どれに出る？</summary>
  <div class="reason"><b>女性と男性のちがい</b><p>走る距離と順番は同じです。ちがうのは、重さと、ウォールボールの的の高さ（女性2.70m・男性3.00m）。順位は、男女と年齢ごとに分かれて出ます。</p></div>
  <div class="reason"><b>ふつう と Pro</b><p>Proは重さが1段上がります。はじめての人は、ふつうの重さから始めるのがおすすめです。</p></div>
  <div class="reason"><b>ダブルス（2人）</b><p>ランは2人いっしょに8本とも走ります。種目は1人ずつ、好きな所で交代できます。はなれて走ると罰則です。</p></div>
  <div class="reason"><b>リレー（4人）</b><p>1人がラン1kmを2回と、種目を2つ。走る量が少ないので、はじめての大会や仲間と出るときに向いています。Proはありません。</p></div>
  <div class="reason"><b>出られる年齢</b><p>大会の日に16歳以上。障がいのある人のためのアダプティブ部門には、別のルールブックがあります。</p></div></details>
  <details class="term"><summary>大会の流れ</summary><ol class="menu">${HYDAY.map(([t, d]) => `<li><b>${t}</b><p>${d}</p></li>`).join("")}</ol></details>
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
  <h3>道具がないとき</h3><p><b>ふつうのジム</b>　${s.gym[0]} ${yen(s.gym[1])}${s.gym[2]}</p><p><b>家・公園</b>　${s.home[0]} ${yen(s.home[1])}${s.home[2]}</p>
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
function hyTimeHtml() {
  const q = hyRun(), m = hyGet(), v = hyDv(m), T = HYT, msg = T.msg; T.msg = "";
  if (T.end) {
    const l = T.end, kinds = [["r", "ラン"], ["s", "種目"], ["x", "移動"]].map(([k, n]) => [n, l.s.filter(e => e[0] === k).reduce((a, e) => a + e[2], 0)]).filter(x => x[1]);
    return `<div class="sec"><div class="play">${who("おつかれさま！")}<b class="swbig">${hyC(l.t)}</b>${kinds.length > 1 ? `<div class="kpi">${kinds.map(([n, t]) => `<div><small>${n}</small><b>${hyC(t)}</b></div>`).join("")}</div>` : ""}<table class="btable"><tbody>${l.s.map(e => `<tr><th scope="row">${hyLab(e, l.m)}</th><td>${hyC(e[2])}</td></tr>`).join("")}</tbody></table><div class="btns"><button class="btn main" type="button" data-hy="save:1">記録に残す</button><button class="btn" type="button" data-hy="drop:1">残さない</button></div><p id="hyOut" aria-live="polite">${msg}</p></div></div>`;
  }
  if (q) {
    const i = q.lap.length, e = q.st[i], nx = q.st[i + 1], kg = e[0] === "s" ? hyKg(e[1], v) : "", am = e[0] === "s" ? (q.h === 1 ? hyQ(e[1]) + (kg ? `・${kg}` : "") : "決めた量で") : "";
    return `<div class="sec"><div class="play swrun"><small>${i + 1} / ${q.st.length}</small><h2>${hyLab(e, q.m)}</h2>${am ? `<p>${am}</p>` : ""}<b class="swbig" id="hyNow">0:00</b><p>合計 <b id="hyAll">0:00</b>${nx ? `　次は ${hyLab(nx, q.m)}` : "　これで最後！"}</p>${hyGap(q)}<button class="btn main swtap" type="button" data-hytap="lap"${q.pz ? " disabled" : ""}>${nx ? "終わった" : "ゴール"}<small>${nx ? "押すと次へ進みます" : "着いた瞬間に押す"}</small></button><p id="hyOut" aria-live="polite">${msg}</p><div class="btns"><button class="btn" type="button" data-hy="pause:1">${q.pz ? "続ける" : "止める"}</button>${i ? `<button class="btn" type="button" data-hy="undo:1">1つもどす</button>` : ""}<button class="btn" type="button" data-hy="quit:1">やめる</button></div>${e[0] === "s" ? `<details class="term"><summary>反則になること</summary><ul>${HYS[e[1]].rule.map(x => `<li>${x}</li>`).join("")}</ul></details>` : ""}</div></div>`;
  }
  const old = load("mp-deck-result-v1h", ""), st = hySteps();
  const set = T.only >= 0 ? `<p><b>${HYS[T.only].n}</b>だけをはかります。</p><button class="link" type="button" data-hy="only:-1">ランと交互にはかる</button>` : `${T.seq ? `<p>練習メニューの順番：${T.seq.map(i => HYS[i].n).join("→")}</p><button class="link" type="button" data-hy="noseq:1">大会の順番にもどす</button>` : hyPick("r", "回数", [[8, "8回（大会と同じ）"], [4, "4回"], [2, "2回"]], T.r)}${hyPick("m", "ラン", [[1000, "1km"], [600, "600m"], [400, "400m"], [200, "200m"], [0, "なし"]], T.m)}${hyPick("tx", "移動の時間", [[0, "分けない"], [1, "分けてはかる"]], T.x)}`;
  return `${msg ? `<div class="sec"><div class="why on"><b>${msg}</b></div></div>` : ""}<div class="sec"><div class="play pick5"><h2>区切りごとにはかる</h2>${set}${hyPick("h", "種目の量", [[1, "大会と同じ"], [2, "減らす・ちがう種目"]], T.h)}<button class="btn main swtap" type="button" data-hytap="go">スタート<small>${st.length === 1 ? hyLab(st[0]) : `${hyLab(st[0], T.m)}から・全部で${st.length}区間`}</small></button></div><p class="note" style="margin-top:10px">区間が終わるたびに押すだけです。画面が消えても、アプリをひらき直しても、時間は続いています。</p></div>
  ${hyRecHtml()}${T.add ? hyFormHtml(v) : `<div class="sec"><button class="btn" type="button" data-hy="add:1">大会の結果を入れる</button></div>`}${typeof old === "string" && old ? `<div class="sec"><details class="term"><summary>前の計時の結果（1回分）</summary><p style="white-space:pre-wrap">${esc(old)}</p></details></div>` : ""}<div class="sec"><p class="note">自分で押したタイムなので、大会の公式タイムとは少しずれます。記録は、この端末の中だけに残ります。</p></div>`;
}
const hyFormHtml = v => `<div class="sec"><form class="play" id="hyForm"><h2>大会の結果を入れる</h2><p class="note">部門は「${hyDvName(v)}」で残します。<a class="link" href="#hyrox">部門を変える</a></p><div class="fields two"><label>大会の日<input name="d" type="date" value="${swDate(today())}" max="${swDate(today())}"></label><label>ゴールのタイム<input name="t" inputmode="numeric" autocomplete="off" placeholder="1:25:30"></label></div><details class="term"><summary>区間も入れる<small>なくてもOK</small></summary><p class="note">「5:30」は「530」でも入ります。</p><div class="fields two">${HYS.map((s, i) => `<label>ラン${i + 1}<input name="r${i}" inputmode="numeric" autocomplete="off" placeholder="5:30"></label><label>${s.n}<input name="s${i}" inputmode="numeric" autocomplete="off" placeholder="${hyC(s.ex)}"></label>`).join("")}<label>移動の合計<input name="x0" inputmode="numeric" autocomplete="off" placeholder="6:00"></label></div></details><div class="fields"><label>メモ<input name="n" autocomplete="off" maxlength="200" placeholder="会場、よかった所など"></label></div><button class="btn main" type="submit">残す</button><p id="hyFOut" aria-live="polite"></p></form></div>`;
function hyRecHtml() {
  const xs = hyLogs(), v = hyDv(hyGet()), b = hyBest(v); if (!xs.length) return "";
  const full = xs.filter(l => l.k === "r" || hyFull(l)), day = new Map(); full.forEach(l => day.set(l.d, Math.min(l.t, day.get(l.d) || 1e9))); const pts = [...day], best = full.length ? Math.min(...full.map(l => l.t)) : 0, name = l => l.k === "r" ? "大会" : l.g ? HYGN[l.g] : l.s.length === 1 ? HYS[l.s[0][1]].n : hyFull(l) ? "8本通し" : "練習";
  return `<div class="sec"><h2>記録</h2><button type="button" class="btn" data-tools="story" data-s31="hyrox">ストーリーを作る</button>${best ? `<p>通しのベスト <b>${hyC(best)}</b></p>` : ""}${pts.length > 1 ? lineChart({ id: "hy-all", t: "通しのタイム（下へ行くほど速い）", unit: "", fmt: hyC, ser: [{ n: "タイム", c: 1, pts }], from: pts[0][0], to: pts[pts.length - 1][0] }) : ""}${b.r || b.s.some(Boolean) ? `<table class="btable"><caption>種目ごとのベスト（${hyDvName(v)}の重さ・量はそのまま）</caption><tbody>${b.r ? `<tr><th scope="row">ラン 1km</th><td><b>${hyC(b.r.t)}</b>　${dstr(b.r.d)}</td></tr>` : ""}${HYS.map((s, i) => b.s[i] ? `<tr><th scope="row">${s.n}</th><td><b>${hyC(b.s[i].t)}</b>　${dstr(b.s[i].d)}</td></tr>` : "").join("")}</tbody></table>` : ""}
  ${xs.slice().reverse().slice(0, 30).map(l => `<details class="term"><summary>${dstr(l.d)}　${name(l)}<small>${l.s.length ? hyC(l.t) : `${Math.round(l.t / 60)}分`}</small></summary>${l.s.length ? `<table class="btable"><tbody>${l.s.map(e => `<tr><th scope="row">${l.k === "r" && e[0] === "x" ? "移動の合計" : hyLab(e, l.m)}</th><td>${hyC(e[2])}</td></tr>`).join("")}</tbody></table>` : ""}<p class="note">${hyDvName(l.dv)}${l.s.some(e => e[0] === "s") && l.h === 2 ? "・種目の量は減らした" : ""}</p>${l.n ? `<p>メモ：${esc(l.n)}</p>` : ""}<button class="link" type="button" data-hydel="${l.id}">この記録を消す</button></details>`).join("")}</div>`;
}
function hyTick() { const q = hyRun(), n = $("hyNow"); if (!q || !n) { clearInterval(HYT.int); HYT.int = 0; return; } const t = hyNow(q); n.textContent = hyC(Math.floor(Math.max(0, t - hyCum(q)))); $("hyAll").textContent = hyC(Math.floor(t)); }
function hyTap(k) {
  const T = HYT; if (k === "go") { if (hyRun()) return; if (!keep(HYRK, { at: Date.now(), st: hySteps(), lap: [], pz: 0, m: T.m, h: T.h, g: T.g })) { T.msg = NOSAVE; hyDraw(); return; } hiLock(1); hyDraw(); scrollTo(0, 0); return; }
  const q = hyRun(); if (!q || q.pz) return; const x = hyNow(q) - hyCum(q); if (x < 1.5) return; q.lap.push(Math.round(x * 10) / 10); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
  if (q.lap.length >= q.st.length) { T.end = { id: newId(), d: today(), k: "p", dv: hyDv(hyGet()), m: q.m, h: q.h, g: q.g || "", t: Math.round(hyCum(q) * 10) / 10, s: q.lap.map((t, i) => [...q.st[i], t]), n: "" }; T.mute = Date.now() + 500; keep(HYRK, null); hiLock(0); } else keep(HYRK, q); hyDraw();
}

// ===== 画面 =====
const HYTAB = [["hyrox", "大会"], ["hyst", "種目"], ["hytrain", "練習"], ["hytime", "はかる"], ["hyplan", "計画"]]; let hyAt = "hyrox";
function openHyrox(h) {
  hyAt = h; openPage("HYROX", "", `${hyAt==="hytime"&&hyRun()?"":desk29.strip("hyrox")}<div id="hyBox"></div>`, h);
  document.querySelector("#v-page .top .in").innerHTML = `${modeSw()}<h1 class="vh">HYROX</h1><nav class="seg swseg" aria-label="HYROXの中">${HYTAB.map(([k, l]) => `<a href="#${k}"${k === h ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>`; hyDraw();
}
function hyDraw() { const b = $("hyBox"); if (!b) return; const y = scrollY, ok = mpUnlocked(); b.innerHTML = hyAt === "hyst" ? hyStHtml() : hyAt === "hytime" ? hyTimeHtml() : hyAt === "hyrox" ? hyInfoHtml() : ok ? (hyAt === "hyplan" ? hyPlanHtml() : hyTrainHtml()) : `<div class="sec">${mpOffer("hyrox")}</div><div class="sec"><a class="btn" href="#hyst">種目のやり方を見る（無料）</a></div>`; figs(); if (hyAt === "hytime" && hyRun()) { hyTick(); clearInterval(HYT.int); HYT.int = setInterval(hyTick, 200); } scrollTo(0, y); }
// ホームの1行
function hyNowState() {
  const m = hyGet(), run = hyRun(), go = (h, t) => [`<a class="btn main" href="#${h}">${t}</a>`]; if (run) return { t: "HYROXをはかっています", s: `${run.lap.length + 1}つ目の区間です。`, b: go("hytime", "もどる") };
  if (hyDone(hyLogs(), today()).length) return { t: "今日はおつかれさま！", s: `HYROXの練習を記録しました。${m.rd ? `${hyWait(m.rd)}。` : ""}`, b: ['<a class="btn" href="#hytime">記録を見る</a>'] }; if (!mpUnlocked()) return { t: m.rd ? hyWait(m.rd) : "HYROX", s: "大会の説明と、8種目のやり方・重さ。", b: go("hyrox", "見る") };
  const M = hyMake(m); return { t: `今日は「${HYGN[M.g]}」`, s: `${m.rd ? `${hyWait(m.rd)}。` : ""}約${M.min}分。${M.why}`, b: go("hytrain", "見る") };
}

// ===== ボタン =====
document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest("[data-hytap]"); if (b && !b.disabled && e.button === 0) hyTap(b.dataset.hytap); });
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset, T = HYT;
  if (D.hytap) { if (e.detail === 0) hyTap(D.hytap); return; }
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
  else if (k === "add") T.add = 1;
  else if (k === "pause") { const q = hyRun(); if (q) { if (q.pz) { q.at += Date.now() - q.pz; q.pz = 0; hiLock(1); } else { q.pz = Date.now(); hiLock(0); } keep(HYRK, q); } }
  else if (k === "undo") { const q = hyRun(); if (q) { q.lap.pop(); keep(HYRK, q); } }
  else if (k === "quit") { if (!D.sure) { D.sure = "1"; b.textContent = "本当にやめる"; return; } keep(HYRK, null); hiLock(0); }
  else if (k === "save") { if (!T.end) return; if (!hySave([...hyLogs(), T.end])) { swSay("hyOut", NOSAVE); return; } markDay(); T.end = null; T.msg = "記録に残しました。"; hyDraw(); scrollTo(0, 0); return; }
  else if (k === "drop") { if (!D.sure) { D.sure = "1"; b.textContent = "本当に残さない"; return; } T.end = null; }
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
  if (!hySave([...hyLogs(), { id: newId(), d, k: "r", dv: hyDv(hyGet()), m: 1000, h: 1, g: "", t, s, n: f.n.value.trim().slice(0, 200) }])) return say(NOSAVE); if (d === today()) markDay(); HYT.add = 0; HYT.msg = "大会の結果を残しました。"; hyDraw(); scrollTo(0, 0);
});
window.addEventListener("hashchange", () => { if (location.hash !== "#hytime") { clearInterval(HYT.int); HYT.int = 0; } if (!/^#(hytrain|hytime|home)?$/.test(location.hash)) hyAlt = 0; });
document.addEventListener("visibilitychange", () => { const q = !document.hidden && hyRun(); if (q && !q.pz && hyAt === "hytime") { hiLock(1); hyTick(); } });
