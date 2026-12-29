// 水泳：悩み別（#swimfix）・大会の日の予定（#swimmeet）・コーチの道具（#swimlesson レッスン・#swimteam 名簿とまとめて計時・#swimlanes コース分け）
// 名簿は muscle-paper-team に、この端末だけで残す。{m:[{id,n:呼び名,lv,s:泳ぎ,p:100mの目安秒,g:目標,memo,ck:[できたこと],tm:[[日,泳ぎ,距離,プール,秒]]}], at:{日:[id]}, ls:[{id,d,t,x}]}

Object.assign(R, {
  yanai01: ["Yanai T. (2001). J Biomech", "10.1016/s0021-9290(00)00186-x"], celik: ["Çelik N, et al. (2026). PLoS One", "10.1371/journal.pone.0356397"], peden: ["Peden AE, et al. (2020). Int J Environ Res Public Health", "10.3390/ijerph17103557"], novais: ["Novais ML, et al. (2012). J Hum Kinet", "10.2478/v10078-012-0044-2"],
});

// ===== 悩み別：[見出し, ひとこと, 原因, ためすこと, 練習, コーチの声かけ, 研究（投稿）, 論文] =====
const SWFIX = {
  new: ["はじめて・久しぶり", "何からやればいい？", ["いきなり25mを泳ごうとして、息が続かなくなる", "力が入って、体がかたくなる", "息を止めたまま泳いでいる"], ["足がつく深さで、水の中で「ぶくぶく」と息をはく", "けのび（壁をけって伸びる）で、5秒浮く", "けのび → バタ足 → 片手ずつ、の順で1つずつ増やす"], "けのび5本 → バタ足10m×4本 → クロール12m×4本。1本ごとに、息が整うまで休む", "「今日は、楽に浮ければ100点です」", ["DeWa_H2FCZ0", "DgPM22bnwhY"], []],
  fear: ["水がこわい", "顔をつけられない", ["前に水で苦しい思いをした", "顔に水がかかる感じになれていない", "足がつかないと思うと体がかたまる"], ["まず、プールのふちを持って、口まで水に入れる", "次に、鼻から息を出しながら顔をつける。1秒でOK", "ゴーグルをつけて、底の線を見る"], "ふちを持って「顔をつける3秒×5回」。できたら、手をはなして立つ練習もする", "「いつでも立てます。やめたいときは、手をあげてください」", ["DgKDRCuIlo_"], [R.peden], "14,012人の子どもを調べた研究では、4%が前に水でこわい思いをしていて、泳ぎのレベルも低めでした。急がせないことが大切です。"],
  sink: ["脚が沈む", "下半身が落ちる", ["前を見ていて、頭が上がっている", "胸が浮いて、腰が落ちている（体の重い所と浮く所がはなれている）", "息つぎのたびに、姿勢がくずれる"], ["目線を、前ではなく真下の底へ", "胸を、水に少し押しこむつもりで乗る", "おへそを引き上げて、おなかで息を吸う"], "けのび5本 → 気をつけの姿勢でバタ足12m×4本 → けのびから、そのままクロール12m×4本", "「おしりを水面に見せて。目は底の線」", ["DgBr3xXCB1l", "DgEcFpeh9e1", "DfwTF7Zki92"], [R.yanai01], "強くけるだけでは直りにくいです。キックは体を水平に近づけますが、酸素をたくさん使います。"],
  breath: ["息つぎが苦しい", "水を飲む・息が足りない", ["水の中で息をはけていないので、吸えない", "頭を前に上げている", "あわてて、首だけ回している"], ["顔が水の中にある間、鼻から細く、ずっと息をはく", "体ごと横を向いて、片方の目は水の中に残す", "口があくのは、水面のくぼみ。上を見ない"], "ふちを持って、横向きの息つぎ10回 → 板を片手で持って、息つぎだけ12m×4本 → クロールは3回に1回か2回に1回、楽なほうで", "「はいてから、横。ほっぺは水につけたまま」", ["DgPTyZHBgtJ", "DgMoDoui4HF", "DhUgrW9sQ0S"], [], "全力の25mでは、息つぎをすると約3%遅くなります。だからといって、長い距離でがまんする必要はありません。"],
  slow: ["かいても進まない", "回しているのに遅い", ["手が水を「なでて」いて、後ろへ押せていない", "体がななめで、水にぶつかっている", "腕を急いで回しすぎて、1かきが短い"], ["手のひらとひじから先を、後ろの壁へ向ける", "入れた手を、少し前へ伸ばしてからかき始める", "25mのかいた回数を数えて、1回減らしてみる"], "こぶしを握って25m → 手を開いて25m、を4回。水の重さのちがいを感じる → かく回数を数えて25m×4本", "「手で水をつかんで、体を前へ送って」", ["DhMyTX-x2JE", "Dg4ZkaTFcOt", "DhSVr5OAzKn"], [], "かく回数は、少なければよいわけではありません。タイムもいっしょに見ます。"],
  tired: ["すぐ疲れる", "25mで息が上がる", ["最初から速すぎる", "キックを強く打ちすぎている", "1本ごとの休みが短い"], ["1本目を「遅すぎる」と感じる速さで泳ぐ", "キックは、足が浮く分だけ。2回か4回で1かき", "25mごとに、20〜30秒休む"], "25m×8本。1本目と8本目のタイムを同じにする → なれたら50m×4本", "「半分の力で。話せるくらいで帰ってきて」", ["DfeDBAxhcna", "DgtPcKytWav"], [], "泳ぐ速さが上がると、うまい人でも呼吸の回数は大きくふえます。息が上がること自体は、下手だからではありません。"],
  zig: ["まっすぐ泳げない", "コースロープに当たる", ["左右で、かく力や手の通り道がちがう", "手が、体の真ん中をこえて入っている", "息つぎの側へ体が流れている"], ["手は、肩の前に入れる。頭の前で交差しない", "底の線が、おへその真下にあるか見る", "いつもと反対側でも、息つぎを試す"], "片手クロール25m×4本（右だけ・左だけ）→ 3回に1回の息つぎで25m×4本", "「線路の上を、手がまっすぐ進むように」", ["DgMoDoui4HF", "DgMaWiehzdV", "DgeVAZhq4J2"], [], "左右の差がまったくない人は少なく、トップ選手にも差はあります。曲がらなければ、気にしすぎなくて大丈夫です。"],
  ba: ["背泳ぎで沈む", "鼻に水が入る・腰が落ちる", ["あごを引きすぎて、腰が曲がっている", "ひざが水面から出て、自転車こぎになっている", "鼻から息を出していない"], ["顔は天井へ。耳は水の中に入れる", "おへそを、水面へ近づける", "水がかかりそうなときに、鼻から少し息を出す"], "板をおなかに抱えて背面キック12m×4本 → 両手を伸ばして背面キック12m×4本 → 片手背泳ぎ25m×4本", "「おへそを天井に見せて。頭は動かさない」", ["DgAOn4TA698", "DgJTPYNQbSX", "DgJupmuPh0w"], [], "同じ速さなら、背泳ぎはクロールよりエネルギーを多く使います。ゆっくりで大丈夫です。"],
  br: ["平泳ぎで進まない", "けっても前に行かない", ["足の甲で水をけっている（足首が曲がっていない）", "ひざを大きく開いて、ブレーキになっている", "のびる前に、次をかき始めている"], ["けるときは、足首を曲げて、足の裏と内側で押す", "かかとをおしりへ。ひざは肩幅くらい", "けったら、手を前にそろえて「1、2」と待つ"], "壁を持って足首の形を確認10回 → 板でキック12m×4本 → キック2回に、かき1回で25m×4本", "「けって、のびて、1、2。進んでいる間は動かない」", ["DhDYiU5yiwc", "DgXCIl5Mf_w", "平泳ぎで短くしたい3つの時間"], [], "ゆっくり泳ぐときは、のびを長く。全力のときは、競泳選手ものびを短くしていました。"],
  fl: ["バタフライが苦しい", "手が前に戻らない", ["腕の力だけで、体を持ち上げている", "キックと腕が合っていない", "頭が最後に入っている"], ["頭を先に入れて、手があとから入る", "キックは、手が入るときと、かき終わるときの2回", "12.5mで止める。形がくずれる前に終わる"], "水中ドルフィン10m×4本 → 片手バタフライ25m×4本 → 両手で12m×4本", "「頭から先に。胸を沈めて、おしりを上げる」", ["ドルフィンは腹筋で打つ？", "Dev9YDwFOsB"], [], "女子8人の25m全力では、毎回の息つぎでも、2回に1回でも、速さに明確な差はありませんでした。"],
  fade: ["後半に遅くなる", "50m・100mでバテる", ["前半を飛ばしすぎている", "疲れて、かくリズムがばらばらになる", "強い練習で、休みが足りない"], ["前半を、いつもより1秒おさえて入ってみる", "後半は、キックより「かくリズム」をそろえる", "目標のラップを、先に決めておく"], "50m×4本を同じタイムで（1分以上休む）→ 25m全力×6本（2分休む）", "「前半は貯金じゃなくて準備。後半で勝負」", ["DgRxo1YpAaN", "DhRgTa5nHVs", "DgUWbmgh8XT"], []],
  turn: ["けのび・ターンが苦手", "壁からすぐ止まる", ["壁に近すぎて、ひざが曲がりすぎている", "けった後、すぐに浮いてしまう", "手や頭の形がくずれて、水にぶつかる"], ["ひざが約90度になる距離で、壁をける", "両手を重ねて、耳を腕ではさむ", "水面のすぐ下ではなく、50cmくらいもぐって進む"], "けのびだけ×6本（どこまで行くか、目印で見る）→ 壁の5m手前から、回ってけるだけ×6本", "「矢のように。止まりそうになってからキック」", ["Dfoi3hzkmiI", "DgO4PjDFfAj", "DhSVr5OAzKn"], [R.novais], "浅いプールでは、底にぶつからない深さで行います。"],
  start: ["飛び込みが苦手", "おなかを打つ・遅い", ["前を見ていて、頭が起きている", "上へとんでいる", "入ってすぐに、キックを始めている"], ["あごを引いて、手の間に頭をしまう", "台を、後ろへ押す", "入ったら、まずのびる。6mを過ぎてからキック"], "プールサイドにすわって入る → 片ひざをついて入る → 立って入る。許可された場所と深さだけで", "「1つの穴に、手・頭・足の順で入る」", ["DgTmZ6rl1pS", "DgoF2eySL4X", "DfQ3ethhNGF"], [], "飛び込みは、首の大けがにつながることがあります。浅い所や、教える人がいない所では、絶対にしないでください。"],
  pain: ["肩が痛い・こわい", "泳ぐと痛む", ["急に泳ぐ量がふえた", "疲れて、手が体の内側に入っている", "パドルを長く使っている"], ["痛い泳ぎとパドルを、まず休む", "キックだけの練習に変える", "泳ぐ量を、ふだんの量にもどしてから少しずつ増やす"], "痛みがない範囲で、板キックか水中ウォーキング。泳いだ距離は「タイム」の画面で週ごとに見られます", "「痛いときは、必ず教えて。休むのも練習です」", ["Df1LEGcEnu6", "DggXeGMB4LC", "Df1SQyHhISJ"], [], "ここでは診断はできません。1〜2週間続く痛み、夜の痛み、腕が上がらない、しびれるときは、整形外科で診てもらってください。"],
};
let swFixK = "";
function swFixHtml() {
  const coach = swGet().ro === "coach", x = SWFIX[swFixK];
  if (!x) return `<div class="sec"><h2>${coach ? "どんな悩みを直す？" : "どれに近い？"}</h2><div class="fixgrid">${Object.entries(SWFIX).map(([k, v]) => `<a href="#swimfix-${k}">${v[0]}<small>${v[1]}</small></a>`).join("")}</div></div>`;
  const ks = Object.keys(SWFIX), nx = ks[(ks.indexOf(swFixK) + 1) % ks.length];
  return `<div class="sec"><a class="link" href="#swimfix">悩みの一覧へ</a><h2>${x[0]}</h2><h3>よくある原因</h3><ul>${x[2].map(t => `<li>${t}</li>`).join("")}</ul></div>
  <div class="sec"><div class="play"><h2>まず、ためすこと</h2><ol class="hyol">${x[3].map(t => `<li>${t}</li>`).join("")}</ol><p><b>練習</b>　${x[4]}</p><p class="say"><b>${coach ? "声かけ" : "頭の中で"}</b>　${x[5]}</p></div></div>
  <div class="sec">${x[8] ? `<p>${x[8]}</p>` : ""}<h3>もとにした研究</h3>${swSrc(x[6])}${x[7].map(r => `<p style="margin:6px 0">${refLink(r)}</p>`).join("")}<p class="note" style="margin-top:12px">原因の見分け方と練習の本数は、教え方の一例で、論文で決まった数字ではありません。${EACH}苦しいとき、痛いときはすぐに休んでください。一人でもぐる練習はしないでください。</p><div class="btns" style="margin-top:12px"><a class="btn" href="#swimfix-${nx}">次の悩み：${SWFIX[nx][0]}</a>${coach ? `<a class="btn" href="#swimlesson">レッスンを作る</a>` : `<a class="btn" href="#swim">練習メニューを作る</a>`}</div></div>`;
}
const swRole = k => { const m = swGet(); if (m.ro !== k) { m.ro = k; swKeep(m); } };

// ===== 大会の日の予定 =====
const SWBAG = ["水着（予備も）", "キャップ", "ゴーグル（予備も）", "タオル2枚", "あたたかい上着・靴下", "飲みもの", "食べ慣れた軽い食べもの", "登録証・申しこみの控え", "ビニール袋", "お金・電車のカード"];
function swMeetGet() { const o = swGet().mt, t = (Array.isArray(o.t) ? o.t : []).filter(x => /^([01]\d|2[0-3]):[0-5]\d$/.test(x)).slice(0, 4); return { t: t.length ? t : [], u: [15, 25, 40].includes(+o.u) ? +o.u : 25, w: [15, 30, 45].includes(+o.w) ? +o.w : 30, c: [10, 20, 30].includes(+o.c) ? +o.c : 20, k: (Array.isArray(o.k) ? o.k : []).filter(i => Number.isInteger(i) && i >= 0 && i < SWBAG.length) }; }
const swMeetKeep = o => { const m = swGet(); m.mt = o; swKeep(m); };
const swHm = n => `${Math.floor(((n % 1440) + 1440) % 1440 / 60)}:${String(((n % 60) + 60) % 60).padStart(2, "0")}`, swMin = s => +s.slice(0, 2) * 60 + +s.slice(3);
function swMeetRows(o) {
  const xs = o.t.map(swMin).sort((a, b) => a - b); if (!xs.length) return []; const a = xs[0], r = [[a - o.w - o.u - 60, "会場に着く", "トイレと、招集所・サブプールの場所を先に見ておく"], [a - o.w - o.u - 15, "陸で体を動かす", "肩・股関節・足首を、はずみをつけずに大きく動かす"], [a - o.w - o.u, "水中アップを始める", `${o.u}分。最後に、レースの速さで25mを1〜2本`], [a - o.w, "アップを終える", "すぐにふいて、あたたかい上着と靴下をはく"], [a - o.c, "招集所へ", "時間は大会の案内を必ず確認"], [a - 10, "軽く体を動かす", "その場で足ぶみ、腕回し。冷やさない"]];
  xs.forEach((x, i) => { r.push([x, `${xs.length > 1 ? `${i + 1}本目の` : ""}レース`, "前半は落ち着いて入る"]); const n = xs[i + 1]; if (n) { const gap = n - x; r.push([x + 5, "ダウン", gap >= 40 ? "10分くらい、ゆっくり泳ぐ。そのあと上着を着る" : "次まで短いので、軽く泳ぐか歩くだけ"]); if (gap >= 90) r.push([x + 25, "軽く食べる", "おにぎりやバナナなど、食べ慣れたものを少し"]); r.push([n - Math.min(20, Math.max(8, Math.round(gap / 3))), "もう一度、体を温める", "陸で軽く動く"]); } else r.push([x + 5, "ダウン", "10分くらい、ゆっくり泳ぐ。食事と水分もとる"]); }); return r.sort((p, q) => p[0] - q[0]);
}
function swMeetHtml() {
  const o = swMeetGet(), r = swMeetRows(o), m = swGet();
  return `<div class="sec"><a class="link" href="#swimtoday">「今日」にもどる</a><div class="play pick5"><h2>大会の日の予定を作る</h2><form id="swMeet" class="fields two">${[0, 1, 2, 3].slice(0, Math.min(4, o.t.length + 1)).map(i => `<label>${i + 1}本目の時間<input type="time" data-swmt="${i}" value="${o.t[i] || ""}"></label>`).join("")}</form>${cwPick("mu", "水中アップの長さ", [[15, "15分"], [25, "25分"], [40, "40分"]], o.u)}${cwPick("mw", "アップからレースまで", [[15, "15分"], [30, "30分"], [45, "45分"]], o.w)}${cwPick("mc", "招集", [[10, "10分前"], [20, "20分前"], [30, "30分前"]], o.c)}</div></div>
  ${r.length ? `<div class="sec"><h2>${m.rd ? `${dstr(m.rd)}の予定` : "当日の予定"}</h2><ol class="menu">${r.map(([t, h, d]) => `<li><b>${swHm(t)}　${h}</b><p>${d}</p></li>`).join("")}</ol><button class="btn main" type="button" data-cw="mcopy:1">予定をコピー</button></div>` : `<div class="sec"><p class="empty">泳ぐ時間を入れると、会場に着く時間からダウンまで出ます。</p></div>`}
  <div class="sec"><h2>持ち物</h2>${SWBAG.map((x, i) => `<button class="chip" type="button" data-cw="bag:${i}" aria-pressed="${o.k.includes(i)}" style="margin:0 6px 8px 0">${o.k.includes(i) ? "✓ " : ""}${x}</button>`).join("")}<p class="note">${o.k.length === SWBAG.length ? "全部そろいました！" : `あと${SWBAG.length - o.k.length}こ`}</p>${o.k.length ? `<button class="link" type="button" data-cw="bag0:1">チェックを全部はずす</button>` : ""}</div>
  <div class="sec"><h2>どうしてこの形？</h2><div class="reason"><b>アップの後は、あけすぎない</b><p>100m自由形では、待ち時間10分のほうが20分より速い結果でした。200mでも、45分後より10〜20分後のほうが速くなっています。</p>${swSrc(["Df3vHhjEhMj", "Dfg2fd_hwhk"])}</div><div class="reason"><b>待つなら、着て、動く</b><p>ジュニア16人では、あたたかい服と5分の陸上運動で、100m自由形が1.05%速くなりました。</p>${swSrc(["Dgmzhv9QvMw", "Dg10xckz2rz"])}</div><p class="note" style="margin-top:12px">着く時間やダウンの長さは一例で、論文で決まった数字ではありません。招集の時間は、大会ごとの案内を必ず見てください。${EACH}</p></div>`;
}

// ===== 名簿 =====
const TMK = "muscle-paper-team", TMLV = { a: "水なれ", b: "25mまで", c: "100mまで", d: "選手" }, TMCK = ["水に顔をつける", "水の中で息をはく", "浮いて、立てる", "けのび5m", "バタ足10m", "息つぎができる", "クロール25m", "背泳ぎ25m", "平泳ぎ25m", "バタフライ25m", "ターン", "続けて100m"];
const tmTmOk = e => Array.isArray(e) && Number.isInteger(e[0]) && within(e[0], 18000, 40000) && swTmOk(e.slice(1));
function cleanMem(x) { if (!x || typeof x !== "object" || !/^[a-z0-9]{6,20}$/.test(x.id) || !String(x.n || "").trim()) return null; const s = (v, n) => String(v || "").slice(0, n); return { id: x.id, n: s(x.n, 20).trim(), lv: TMLV[x.lv] ? x.lv : "b", s: SWST[x.s] ? x.s : "fr", p: swSecs.includes(+x.p) ? +x.p : 0, g: s(x.g, 60), gr: s(x.gr, 12).trim(), memo: s(x.memo, 200), ck: (Array.isArray(x.ck) ? x.ck : []).filter((i, j, a) => Number.isInteger(i) && i >= 0 && i < TMCK.length && a.indexOf(i) === j), tm: (Array.isArray(x.tm) ? x.tm : []).filter(tmTmOk).map(e => e.slice(0, 5)).slice(-300) }; }
function teamGet() {
  const o = load(TMK, {}), v = o && typeof o === "object" && !Array.isArray(o) ? o : {}, m = (Array.isArray(v.m) ? v.m : []).map(cleanMem).filter(Boolean).slice(0, 200), ids = new Set(m.map(x => x.id)), at = {};
  if (v.at && typeof v.at === "object") Object.entries(v.at).forEach(([d, xs]) => { if (/^\d{5}$/.test(d) && Array.isArray(xs)) { const k = [...new Set(xs.filter(i => ids.has(i)))]; if (k.length) at[d] = k; } });
  return { m, at, ls: (Array.isArray(v.ls) ? v.ls : []).filter(l => l && /^[a-z0-9]{6,20}$/.test(l.id) && Number.isInteger(l.d) && l.x).map(l => ({ id: l.id, d: l.d, t: String(l.t || "").slice(0, 80), x: String(l.x).slice(0, 4000) })).slice(-60) };
}
const teamKeep = T => keep(TMK, T), swCoachTop = () => mpUnlocked() ? "swimmake" : "swimteam";
// 引き継ぎ：いない人と、ないタイムだけを入れる
function addTeam(r) {
  if (!r || typeof r !== "object" || !Array.isArray(r.m)) return 0; const T = teamGet(); let n = 0; r.m.map(cleanMem).filter(Boolean).forEach(x => { const o = T.m.find(y => y.id === x.id); if (!o) { T.m.push(x); n++; } else { const has = new Set(o.tm.map(String)); o.tm.push(...x.tm.filter(e => !has.has(String(e)))); o.tm.sort((a, b) => a[0] - b[0]); } });
  Object.entries(r.at || {}).forEach(([d, xs]) => { if (Array.isArray(xs)) T.at[d] = [...new Set([...(T.at[d] || []), ...xs])]; }); const L = new Set(T.ls.map(l => l.id)); (Array.isArray(r.ls) ? r.ls : []).forEach(l => { if (l && !L.has(l.id)) T.ls.push(l); }); return teamKeep(T) ? n : 0;
}
const cwChips = (k, xs, v) => `<div class="btns">${xs.map(([a, l]) => `<button class="chip" type="button" data-cw="${k}:${a}" aria-pressed="${String(v) === String(a)}">${l}</button>`).join("")}</div>`;
const cwPick = (k, l, xs, v) => `<div class="pickone"><span>${l}</span>${cwChips(k, xs, v)}</div>`;
const CWT = { s: "fr", d: 50, c: 25, gap: 0, run: null, int: 0, msg: "", open: "", add: 0, tab: "in", gr: "", day: 0, sort: "new", bs: "fr" };
const tmBest = x => { const b = new Map(); x.tm.forEach(e => { const k = e.slice(1, 4).join("-"); if (!b.has(k) || e[4] < b.get(k)[4]) b.set(k, e); }); return b; };
const TMTAB = [["in", "出欠"], ["run", "計る"], ["list", "ひとりずつ"], ["best", "ベスト表"]], tmGroups = T => [...new Set(T.m.map(x => x.gr).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ja"));
const tmDays = (T, x, n) => Object.entries(T.at).filter(([d, xs]) => +d > today() - n && xs.includes(x.id)).length, tmLast = (T, x) => Math.max(0, ...Object.entries(T.at).filter(([, xs]) => xs.includes(x.id)).map(([d]) => +d)), tmIco = x => `<i class="tmi" aria-hidden="true">${esc([...x.n][0])}</i>`;
const tmShown = T => { if (CWT.gr && !tmGroups(T).includes(CWT.gr)) CWT.gr = ""; return T.m.filter(x => !CWT.gr || x.gr === CWT.gr); };
// ベスト表：泳ぎごとに、人×距離。チームでいちばん速いタイムを太字にする
function tmTable(T) {
  const xs = tmShown(T), all = xs.map(x => [x, tmBest(x)]), key = d => [CWT.bs, d, CWT.c].join("-"), ds = swDists(CWT.bs).filter(d => all.some(([, b]) => b.has(key(d)))), top = Object.fromEntries(ds.map(d => [d, Math.min(...all.filter(([, b]) => b.has(key(d))).map(([, b]) => b.get(key(d))[4]))]));
  return { ds, top, rows: all.filter(([, b]) => ds.some(d => b.has(key(d)))).map(([x, b]) => [x, ds.map(d => b.has(key(d)) ? b.get(key(d))[4] : 0)]).sort((a, b) => { const i = ds.findIndex((_, j) => a[1][j] && b[1][j]); return i < 0 ? 0 : a[1][i] - b[1][i]; }) };
}
const tmTableText = T => { const o = tmTable(T); return [["呼び名", ...o.ds.map(d => d + "m")], ...o.rows.map(([x, ts]) => [x.n, ...ts.map(t => t ? swT(t) : "")])].map(l => l.join("\t")).join("\n"); };
function tmCard(T, x) {
  const t = today(), b = [...tmBest(x).values()], n30 = tmDays(T, x, 30), at = tmLast(T, x), last = x.tm[x.tm.length - 1], prev = last && x.tm.slice(0, -1).filter(e => e.slice(1, 4).join() === last.slice(1, 4).join()).pop(), up = last && prev ? last[4] - prev[4] : 0;
  return `<details class="tmc" data-tmid="${x.id}"${CWT.open === x.id ? " open" : ""}><summary>${tmIco(x)}<span><b>${esc(x.n)}</b><small>${[x.gr && esc(x.gr), TMLV[x.lv], x.g && `目標：${esc(x.g)}`].filter(Boolean).join("・")}</small></span><em>${last ? `<b>${swT(last[4])}</b>${last[2]}m${SWST[last[1]]}` : `<b>${n30}回</b>30日で`}</em></summary>
  <div class="kpi"><div><small>30日で</small><b>${n30}回</b></div><div><small>さいごに来た日</small><b>${at ? at === t ? "今日" : `${t - at}日前` : "—"}</b></div><div><small>できたこと</small><b>${x.ck.length}/${TMCK.length}</b></div></div>
  ${x.memo ? `<p class="say"><b>メモ</b>　${esc(x.memo)}</p>` : ""}${last ? `<p>いちばん新しい：${last[2]}m${SWST[last[1]]} <b>${swT(last[4])}</b>${prev ? `（前より${Math.abs(up).toFixed(2)}秒${up <= 0 ? "速い" : "遅い"}）` : ""}</p>` : ""}${progressChart(x)}${b.length ? `<table class="btable"><caption>ベスト</caption><tbody>${b.map(e => `<tr><th scope="row">${e[2]}m ${SWST[e[1]]}（${e[3]}m）</th><td><b>${swT(e[4])}</b>　${dstr(e[0])}</td></tr>`).join("")}</tbody></table>` : `<p class="note">まだタイムはありません。「計る」で残せます。</p>`}
  <p><b>できたこと</b></p><div class="btns">${TMCK.map((c, i) => `<button class="chip" type="button" data-cw="ck:${x.id}:${i}" aria-pressed="${x.ck.includes(i)}">${c}</button>`).join("")}</div>
  <details class="term"><summary>名前・目標・メモを直す</summary><form data-tmedit="${x.id}"><div class="fields two"><label>呼び名<input name="n" maxlength="20" value="${esc(x.n)}" autocomplete="off"></label><label>グループ<input name="gr" maxlength="12" value="${esc(x.gr)}" autocomplete="off" placeholder="Aチーム" list="tmGrs"></label><label>いまの力<select name="lv">${Object.entries(TMLV).map(([k, l]) => `<option value="${k}"${k === x.lv ? " selected" : ""}>${l}</option>`).join("")}</select></label><label>100mの目安<select name="p"><option value="0">タイムから計算</option>${swSecs.map(s => `<option value="${s}"${s === x.p ? " selected" : ""}>${swClk(s)}</option>`).join("")}</select></label></div><div class="fields"><label>目標<input name="g" maxlength="60" value="${esc(x.g)}" autocomplete="off" placeholder="息つぎで25m"></label><label>メモ<input name="memo" maxlength="200" value="${esc(x.memo)}" autocomplete="off" placeholder="次に見る所"></label></div><button class="btn main" type="submit">直した内容を残す</button><p aria-live="polite"></p></form><button class="link" type="button" data-cw="tmdel:${x.id}">名簿から消す</button></details></details>`;
}
function swTeamHtml() {
  queueMicrotask(()=>{if(swAt==="swimteam")cw34.after(teamGet())});
  const T = teamGet(), t = today(), here = T.at[t] || [], q = CWT.run, msg = CWT.msg; CWT.msg = ""; const ds = swDists(CWT.s).filter(d => d >= CWT.c && !(CWT.c === 50 && CWT.s === "im" && d === 100)); if (!ds.includes(CWT.d)) CWT.d = ds[0];
  if (q) return `<div class="sec"><div class="play"><small>${q.d}m${SWST[q.s]}（${q.c}mプール）${q.gap ? `・${q.gap}秒ずつあけて出発` : ""}</small><b class="swbig" id="cwNow">0.0</b><p>着いた人の名前を押します。</p><p id="c34watch" role="status"></p><div class="tmgrid">${q.ids.map((id, i) => { const x = T.m.find(y => y.id === id), v = q.at2[id]; return `<button class="btn${v ? "" : " main"}" type="button" data-cwhit="${id}"${v ? " disabled" : ""}>${cw34.label(q,i)}${esc(x ? x.n : q.names[i])}<br><small>${v ? swT(v) : q.gap ? `${i + 1}番目` : "泳いでいます"}</small></button>`; }).join("")}</div>${cw34.live(q)}<p id="swOut" aria-live="polite">${msg}</p><div class="btns">${q.log.length ? `<button class="btn" type="button" data-cw="tundo:1">1つもどす</button><button class="btn main" type="button" data-cw="tsave:1">${q.log.length}人のタイムを残す</button>` : ""}<button class="btn" type="button" data-cw="tquit:1">やめる</button></div></div></div>`;
  const add = `<form class="play" id="tmForm"><h2>名簿に入れる</h2><div class="fields"><label>呼び名（あだ名でOK。1行に1人、まとめて入れられます）<textarea name="n" rows="3" autocomplete="off" maxlength="2000" placeholder="ゆうくん&#10;さきちゃん"></textarea></label></div><div class="fields two"><label>いまの力<select name="lv">${Object.entries(TMLV).map(([k, l]) => `<option value="${k}"${k === "b" ? " selected" : ""}>${l}</option>`).join("")}</select></label><label>グループ（なくてもOK）<input name="gr" maxlength="12" value="${esc(CWT.gr)}" autocomplete="off" placeholder="Aチーム" list="tmGrs"></label></div><button class="btn main" type="submit">入れる</button><p id="swOut" aria-live="polite">${/続けて/.test(msg) ? msg : ""}</p><p class="note">名簿は、この端末の中だけに残ります。本名、住所、電話番号、病気のことは書かないでください。</p></form>`;
  if (!T.m.length) return window.swim38.entry+`<div class="sec">${add}</div><div class="sec"><p class="empty">名簿に入れると、出欠、まとめて計時、タイムの伸び、ベスト表が使えます。</p></div>`;
  const gs = tmGroups(T), xs = tmShown(T), tab = CWT.tab, day = CWT.day && CWT.day <= t ? CWT.day : t, on = T.at[day] || [], grs = `<datalist id="tmGrs">${gs.map(g => `<option value="${esc(g)}">`).join("")}</datalist>`, now = xs.filter(x => here.includes(x.id)).length;
  const head = `<div class="sec">${cwChips("tab", TMTAB, tab)}${gs.length ? `<div class="btns" style="margin-top:10px">${["", ...gs].map(g => `<button class="chip" type="button" data-cw="gr:${esc(encodeURIComponent(g))}" aria-pressed="${CWT.gr === g}">${g ? esc(g) : `全員 ${T.m.length}`}</button>`).join("")}</div>` : ""}</div>${msg && !/続けて/.test(msg) && tab !== "run" ? `<div class="sec"><p>${msg}</p></div>` : ""}`;
  let body = "";
  if (tab === "in") {
    const mon = Array.from({ length: 30 }, (_, i) => t - i).filter(d => (T.at[d] || []).length).slice(0, 8).reverse();
    body = `<div class="sec"><h2>${day === t ? "今日" : dstr(day)}来た人　${xs.filter(x => on.includes(x.id)).length}/${xs.length}人</h2><div class="btns" style="margin-bottom:10px"><button class="chip" type="button" data-cw="day:-1">← 前の日</button>${day < t ? `<button class="chip" type="button" data-cw="day:1">次の日 →</button>` : ""}<button class="chip" type="button" data-cw="all:1">${xs.every(x => on.includes(x.id)) ? "全員はずす" : "全員来た"}</button></div>${cw34.attendance(T)}<div class="tmhere">${xs.map(x => `<button class="chip" type="button" data-cw="here:${x.id}" aria-pressed="${on.includes(x.id)}">${on.includes(x.id) ? "✓ " : ""}${esc(x.n)}</button>`).join("")}</div>${here.length ? `<div class="btns" style="margin-top:14px"><button class="btn main" type="button" data-cw="tab:run">来ている${now}人を計る</button><a class="btn" href="#swimlanes">コース分け</a></div>` : ""}</div>
    ${mon.length ? `<div class="sec"><h2>出欠の表</h2><div class="tmwide"><table class="btable"><thead><tr><th scope="col">呼び名</th>${mon.map(d => `<th scope="col">${dstr(d).replace(/\(.*|（.*/, "")}</th>`).join("")}<th scope="col">30日で</th></tr></thead><tbody>${xs.map(x => `<tr><th scope="row">${esc(x.n)}</th>${mon.map(d => `<td>${(T.at[d] || []).includes(x.id) ? "○" : "・"}</td>`).join("")}<td><b>${tmDays(T, x, 30)}</b></td></tr>`).join("")}</tbody></table></div></div>` : ""}`;
  } else if (tab === "run") body = `<div class="sec"><div class="play pick5"><h2>まとめて計る</h2>${cwPick("s", "泳ぎ", Object.entries(SWST), CWT.s)}${cwPick("d", "距離", ds.map(d => [d, d + "m"]), CWT.d)}${cwPick("c", "プール", [[25, "25m"], [50, "50m"]], CWT.c)}${cwPick("gap", "出発", [[0, "いっせい"], [3, "3秒ずつ"], [5, "5秒ずつ"], [10, "10秒ずつ"], [15,"15秒ずつ"], [20,"20秒ずつ"]], CWT.gap)}${cw34.heat(T)}<button class="btn main swtap" type="button" data-cwgo="1"${now ? "" : " disabled"}>スタート<small>${CWT.d}m${SWST[CWT.s]}・${now}人</small></button><p id="cwOut" aria-live="polite">${now ? msg : "先に「出欠」で、来ている人を押してください。"}</p></div></div>`;
  else if (tab === "best") {
    const o = tmTable(T);
    body = `<div class="sec"><div class="play pick5">${cwPick("bs", "泳ぎ", Object.entries(SWST), CWT.bs)}${cwPick("c", "プール", [[25, "25m"], [50, "50m"]], CWT.c)}</div>${o.rows.length ? `<div class="tmwide" style="margin-top:12px"><table class="btable"><thead><tr><th scope="col">呼び名</th>${o.ds.map(d => `<th scope="col">${d}m</th>`).join("")}</tr></thead><tbody>${o.rows.map(([x, ts]) => `<tr><th scope="row">${esc(x.n)}</th>${ts.map((v, i) => `<td>${v ? v === o.top[o.ds[i]] ? `<b>${swT(v)}</b>` : swT(v) : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="note">太い字は、この中でいちばん速いタイムです。</p><button class="btn" type="button" data-cw="bcopy:1">表をコピー（表計算に貼れます）</button> <a class="btn" href="#relay">リレーの組み合わせ</a>` : `<p class="empty">この泳ぎのタイムは、まだありません。「計る」で残すと、ここに並びます。</p>`}</div>`;
  } else {
    const sorted = CWT.sort === "often" ? xs.slice().sort((a, b) => tmDays(T, b, 30) - tmDays(T, a, 30)) : CWT.sort === "away" ? xs.slice().sort((a, b) => tmLast(T, a) - tmLast(T, b)) : xs;
    body = `<div class="sec">${xs.length > 3 ? cwPick("sort", "並べ方", [["new", "入れた順"], ["often", "よく来る順"], ["away", "しばらく来ていない順"]], CWT.sort) : ""}${sorted.map(x => tmCard(T, x)).join("")}</div>`;
  }
  return window.swim38.entry+`${head}${body}<div class="sec">${CWT.add ? add : `<button class="btn" type="button" data-cw="add:1">＋ 名簿に入れる</button><p class="note" style="margin-top:8px">名簿は、この端末の中だけに残ります。スマホを変えるときは、「記録の引き継ぎ」で移せます。</p>`}${grs}</div>`;
}
function cwTick() { const q = CWT.run, n = $("cwNow"); if (!q || !n) { clearInterval(CWT.int); return; } const now=Math.floor((Date.now()-q.t0)/100)/10;cw34.tick(q,now);const t=Math.max(0,now),m=Math.floor(t/60); n.textContent = m ? `${m}:${(t % 60).toFixed(1).padStart(4, "0")}` : t.toFixed(1); }

// ===== コース分け =====
const cwPace = x => { if (x.p) return x.p; const c = x.tm.filter(e => e[1] === "fr" && e[2] >= 50 && e[2] <= 400).map(e => e[4] / e[2] * 100 * (e[2] === 50 ? 1.08 : 1)); return c.length ? Math.min(...c) : 0; };
const CL_ = { n: 3, d: 50, r: 8, k: "easy" }, CLK = { easy: ["楽に", 1.3, 20], keep: ["続けられる速さ", 1.12, 15], fast: ["速く", 1.02, 60] };
function cwLanes() { const T = teamGet(), here = T.at[today()] || [], xs = T.m.filter(x => !here.length || here.includes(x.id)), ok = xs.map(x => [x, cwPace(x)]).filter(x => x[1]).sort((a, b) => a[1] - b[1]), n = Math.min(CL_.n, ok.length), [, f, rest] = CLK[CL_.k]; let at = 0; const lanes = Array.from({ length: n }, (_, i) => { const c = Math.ceil((ok.length - at) / (n - i)), g = ok.slice(at, at += c); return { g, c: swUp(g[g.length - 1][1] * f * CL_.d / 100 + rest) }; }); return { lanes, no: xs.filter(x => !cwPace(x)), here: here.length }; }
function swLanesHtml() {
  const L = cwLanes(), T = teamGet();
  return `<div class="sec"><div class="play pick5"><h2>コース分けと、出発の間隔</h2>${cwPick("ln", "使うコース", [1, 2, 3, 4, 5, 6].map(x => [x, `${x}つ`]), CL_.n)}${cwPick("ld", "距離", [25, 50, 100, 200].map(x => [x, `${x}m`]), CL_.d)}${cwPick("lr", "本数", [4, 6, 8, 10, 12].map(x => [x, `${x}本`]), CL_.r)}${cwPick("lk", "強さ", Object.entries(CLK).map(([k, v]) => [k, v[0]]), CL_.k)}</div></div>
  ${L.lanes.length ? `<div class="sec"><h2>${L.here ? "今日来ている人" : "名簿の全員"}のコース</h2>${L.lanes.map((l, i) => `<div class="reason"><b>${i + 1}コース　${swClk(l.c)}ごとに出発</b><p>${l.g.map(([x, p]) => `${esc(x.n)}（100m ${swClk(p)}）`).join("、")}</p><p class="note">${CL_.d}m×${CL_.r}本で約${Math.ceil(l.c * CL_.r / 60)}分</p></div>`).join("")}<div class="btns" style="margin-top:12px"><button class="btn main" type="button" data-cw="lcopy:1">コース分けをコピー</button><button class="btn" type="button" data-pool="custom">チーム計時をひらく</button></div></div>` : `<div class="sec"><p class="empty">${T.m.length ? "100mの目安がある人がいません。名簿で「100mの目安」を選ぶか、まとめて計ってタイムを残してください。" : "先に、名簿に入れてください。"}</p><a class="btn" href="#swimteam">名簿へ</a></div>`}
  ${L.no.length && L.lanes.length ? `<div class="sec"><p>100mの目安がない人：${L.no.map(x => esc(x.n)).join("、")}</p></div>` : ""}<div class="sec"><p class="note">速い順に、人数がなるべく同じになるように分けます。出発の間隔は、そのコースでいちばんゆっくりな人に合わせています。50mのタイムから出すときの「1.08倍」や、強さごとの休みは一例で、論文で決まった数字ではありません。泳ぐ人の様子を見て変えてください。</p></div>`;
}

// ===== レッスン作り =====
const LSQ = [
  ["w", "だれに", [["kid", "子ども"], ["adult", "成人・はじめて"], ["mid", "成人・25m泳げる"], ["old", "60代〜"], ["pro", "選手"]]],
  ["t", "時間", [["30", "30分"], ["45", "45分"], ["60", "60分"]]],
  ["h", "テーマ", [["water", "水なれ"], ["float", "浮く・姿勢"], ["kick", "キック"], ["fr", "クロール"], ["br_", "息つぎ"], ["ba", "背泳ぎ"], ["br", "平泳ぎ"], ["fl", "バタフライ"], ["easy", "長く楽に"], ["fast", "速く"]]],
];
// テーマ：[今日のゴール, [[練習, 声かけ, 見る所]…], 最後の泳ぎ]
const LST = {
  water: ["顔をつけて、水の中で息をはける", [["ふちを持って、口→鼻→目の順に水へ", "「ろうそくを吹くみたいに、ふーっ」", "肩に力が入っていないか"], ["水の中でじゃんけん・底の色さがし", "「何色だった？」", "目をあけられているか"], ["水中ジャンプで、立つ練習", "「いつでも立てるね」", "足が底につく深さか"], ["だるま浮き（ひざをかかえて浮く）", "「背中を風船みたいに」", "あわてずに立てるか"]], "好きな動きで、反対の壁まで歩くか進む"],
  float: ["力を抜いて、まっすぐ浮く", [["伏し浮き5秒 → 立つ", "「おでこを水にあずけて」", "首に力が入っていないか"], ["けのび。どこまで行けるか見る", "「耳を腕ではさんで、矢の形」", "前を見て、頭が上がっていないか"], ["けのびから、気をつけの姿勢で進む", "「胸に体重を乗せて」", "腰が落ちていないか"], ["上向きに浮く", "「おへそを天井へ」", "あごを引きすぎていないか"]], "けのび → 好きな泳ぎ12m"],
  kick: ["ひざではなく、足のつけ根から打つ", [["ふちにすわって、足先で水をはねる", "「足首はぶらぶら」", "ひざが大きく曲がっていないか"], ["板を持ってバタ足12m", "「水面を小さくあわ立てて」", "足が水から出すぎていないか"], ["板なし、手を伸ばしてバタ足", "「目は底の線」", "腰が沈んでいないか"], ["横向きキック", "「下の手を遠くへ」", "体がぐらぐらしていないか"]], "キックを小さくして、クロール25m"],
  fr: ["前へ伸びて、後ろまで押す", [["けのび → キック → 片手クロール", "「反対の手は前で待つ」", "手が交差していないか"], ["前で手がそろうのを待つクロール", "「タッチしたら、交代」", "急いで回していないか"], ["こぶしで泳ぐ → 手を開いて泳ぐ", "「水の重さがちがうね」", "ひじが先に落ちていないか"], ["25mのかいた回数を数える", "「1回だけ減らせるかな」", "タイムが遅くなりすぎていないか"]], "かく回数を数えながら25m"],
  br_: ["水の中ではいて、横で吸う", [["ふちを持って、横向きの息つぎ", "「ほっぺは水につけたまま」", "上を向いていないか"], ["板を片手で持って、息つぎだけ", "「はいてから、横」", "水の中で息を止めていないか"], ["横向きキックから、顔だけ出し入れ", "「体ごと横へ」", "首だけ回していないか"], ["2回に1回・3回に1回をくらべる", "「楽なほうでいいよ」", "息つぎで止まっていないか"]], "息つぎだけ気をつけて、クロール25m"],
  ba: ["おへそを上げて、頭を動かさない", [["板をおなかに抱えて、背面キック", "「天井だけ見て」", "ひざが水から出ていないか"], ["両手を伸ばして背面キック", "「耳は水の中」", "腰が曲がっていないか"], ["片手背泳ぎ", "「小指から入れるよ」", "頭が左右にゆれていないか"], ["頭の上に手のひら。落とさず泳ぐつもりで", "「おでこにコップがある気持ち」", "肩が回っているか"]], "ゆっくり背泳ぎ25m。ぶつからないよう、人をあける"],
  br: ["けって、のびて、待つ", [["ふちを持って、足首を曲げる形の確認", "「足の裏で水を押すよ」", "足の甲でけっていないか"], ["板を持ってキック。けったら2秒待つ", "「けって、のびて、1、2」", "ひざが開きすぎていないか"], ["かきは小さく、すぐ前へ", "「おにぎりを作って、前へわたす」", "手が胸より後ろへ行っていないか"], ["キック2回に、かき1回", "「進んでいる間は動かない」", "かきとキックが同時になっていないか"]], "のびを長くして、平泳ぎ25m"],
  fl: ["頭が先、手はあと", [["水中ドルフィン", "「おでこから、波になる」", "ひざだけで打っていないか"], ["手を前に伸ばして、キックとうねり", "「胸を沈めて、おしりを上げる」", "体がかたくなっていないか"], ["片手バタフライ", "「入ってトン、かいてトン」", "キックが2回入っているか"], ["両手で3かきだけ", "「形がきれいなうちに終わろう」", "頭が最後に入っていないか"]], "3かきバタフライ → 楽なクロールで25m"],
  easy: ["同じ速さで、長く続ける", [["25m×4本を、同じタイムで", "「半分の力で」", "1本目が速すぎないか"], ["50m×4本。30秒休む", "「最後の1本が、いちばん楽に見えるように」", "後半に息を止めていないか"], ["かく回数をそろえて泳ぐ", "「数が変わらないように」", "キックを打ちすぎていないか"], ["人の後ろについて泳ぐ", "「前の人の泡を見て」", "間があきすぎ・近すぎでないか"]], "止まらずに、泳げるだけ。歩いてもOK"],
  fast: ["短く、本気で。しっかり休む", [["けのび・ターンだけを全力で", "「水の上に出るまでが勝負」", "けった後、姿勢がくずれていないか"], ["25m全力×4本。2分休む", "「1本ずつ、レースのつもり」", "タイムが落ちてきたら終わる"], ["12mダッシュ → 楽に25mまで", "「最初の5回を、いちばん速く」", "力んで、かきが短くないか"], ["目標タイムで50m×3本", "「前半をおさえて、後半そろえる」", "ラップの差が大きくないか"]], "リレーか、2人で競争。声をかけ合う"],
};
const LSA = { kid: ["1回の説明は短く。見本を見せて、すぐに動く", "待つ時間を短くする。順番待ちの人にも、やることを作る", "水から目をはなさない。人数を、始めと終わりに数える"], adult: ["「できていないこと」より「今日できたこと」を先に言う", "理由を1つだけそえる。直す所は1回に1つ", "体調、痛い所、薬を始める前に聞く"], mid: ["前と後の動画を見せて、自分で気づいてもらう", "ドリルの後は、すぐにふつうの泳ぎへつなげる", "タイムか、かく回数を1つだけ残す"], old: ["水に入る前後に、すべらないように声をかける", "息が上がりすぎない強さで。こまめに休む", "寒そうなら早めに上がる。めまい・胸の痛みがあればすぐ中止"], pro: ["今日の目的と、終わりの条件を先に伝える", "強い練習は、休みの長さも守らせる", "肩の痛みと、前の日の睡眠を聞く"] };
let lsAlt = 0, lsMsg = "";
function lsGet() { const o = swGet().ls, m = { w: "adult", t: "60", h: "fr" }; LSQ.forEach(([k, , xs]) => { if (xs.some(x => x[0] === o[k])) m[k] = o[k]; }); return m; }
function lsMake(m) {
  const T = +m.t, [goal, dr, end] = LST[m.h], n = T >= 60 ? 3 : T >= 45 ? 3 : 2, ds = Array.from({ length: n }, (_, i) => dr[(i + lsAlt) % dr.length]).sort((a, b) => dr.indexOf(a) - dr.indexOf(b)), hi = 3, up = T >= 45 ? 7 : 5, last = T >= 45 ? 8 : 5, cool = T >= 45 ? 4 : 3, tip = 2, each = Math.floor((T - hi - up - last - cool - tip) / n), add = T - hi - up - last - cool - tip - each * n;
  const B = [{ h: "あいさつ・体調の確認", t: hi, w: `今日のゴールを1つ伝える：「${goal}」` }, { h: "ウォームアップ", t: up, w: m.w === "pro" ? "楽に300〜600m。最後に25mを1本だけ速く" : m.h === "water" ? "プールの中を歩く・ジャンプする" : "水中ウォーキング、けのび、楽な泳ぎ" }];
  ds.forEach((d, i) => B.push({ h: `練習${i + 1}`, t: each + (i < add ? 1 : 0), w: d[0], say: d[1], see: d[2] })); B.push({ h: "まとめの泳ぎ", t: last, w: end, say: "「最初とくらべて、どこが変わった？」" }, { h: "クールダウン・ふり返り", t: cool, w: "ゆっくり泳ぐか歩く。よくなった所を、1人に1つ伝える" });
  return { m, goal, B, tip, mame: mameOf(today() + lsAlt) };
}
const lsName = (k, v) => LSQ.find(q => q[0] === k)[2].find(x => x[0] === v)[1];
const lsText = L => `レッスン計画　${lsName("w", L.m.w)}・${L.m.t}分・${lsName("h", L.m.h)}\nゴール：${L.goal}\n\n${L.B.map((b, i) => `${i + 1}. ${b.h}（${b.t}分）\n　${b.w}${b.say ? `\n　声かけ：${b.say}` : ""}${b.see ? `\n　見る所：${b.see}` : ""}`).join("\n")}\n${L.B.length + 1}. 最後の豆知識（${L.tip}分）\n\n${mameText(L.mame)}`;
function swLessonHtml() {
  const m = lsGet(), L = lsMake(m), T = teamGet(), msg = lsMsg; lsMsg = "";
  return `${msg ? `<div class="sec"><div class="why on"><b>${msg}</b></div></div>` : ""}<div class="sec"><div class="play pick5"><h2>今日のレッスンを作る</h2>${LSQ.map(([k, l, xs]) => cwPick("L" + k, l, xs, m[k])).join("")}</div></div>
  <div class="sec"><h2>${lsName("h", m.h)}・${m.t}分</h2><p><b>今日のゴール</b>　${L.goal}</p><ol class="menu">${L.B.map(b => `<li><b>${b.h}</b><span class="mline">${b.t}分</span><p>${b.w}</p>${b.say ? `<p class="say"><b>声かけ</b>　${b.say}</p>` : ""}${b.see ? `<p class="note">見る所：${b.see}</p>` : ""}</li>`).join("")}<li><b>最後の豆知識</b><span class="mline">${L.tip}分</span><p>${L.mame[2]}</p></li></ol>
  <div class="btns"><button class="btn main" type="button" data-cw="lscopy:1">計画をコピー</button><button class="btn" type="button" data-cw="lssave:1">この計画を残す</button><button class="btn" type="button" data-cw="lsalt:1">ちがう案にする</button></div><p id="swOut" aria-live="polite"></p></div>
  <div class="sec"><h2>レッスンの最後に話す豆知識</h2>${mameHtml(L.mame, "そのまま話せるよ")}<a class="link" href="#mame">ほかの豆知識を選ぶ</a></div>
  <div class="sec"><h2>${lsName("w", m.w)}に教えるとき</h2><ul>${LSA[m.w].map(x => `<li>${x}</li>`).join("")}</ul></div>
  ${T.ls.length ? `<div class="sec"><h2>残した計画</h2>${T.ls.slice().reverse().map(l => `<details class="term"><summary>${dstr(l.d)}　${esc(l.t)}</summary><p style="white-space:pre-wrap">${esc(l.x)}</p><div class="btns"><button class="link" type="button" data-cw="lsre:${l.id}">コピー</button><button class="link" type="button" data-cw="lsdel:${l.id}">消す</button></div></details>`).join("")}</div>` : ""}
  <div class="sec"><h2>教え方の研究</h2><div class="reason"><b>動画を見せると、のびやすい</b><p>大学生30人のクロールの授業では、言葉だけより、自分の動画を見せて教えたほうが、泳ぎがよくなりました。撮るときは、本人（子どもは保護者）とプールの許可を取ってください。</p>${refLink(R.celik)}${swSrc(["DglhDgEMhjq"])}</div><div class="reason"><b>前半は「水」、後半は「手」に意識を向ける</b><p>クロール初心者の男児20人では、前半は水の動き、後半は手の動きに意識を切りかえると、25mが速くなりました。</p>${swSrc(["DeWa_H2FCZ0"])}</div><div class="reason"><b>浅いプールは、最初の練習に向いている</b><p>水泳教室がはじめての幼児21人では、浅いプールのほうが、顔つけや、けのびなど5つの力が高くなりました。</p>${swSrc(["DgPM22bnwhY"])}</div><div class="reason"><b>目標タイムは、のびるけれど気持ちの負担も</b><p>15歳前後の24人では、自分の目標タイムを決めると100mがよく縮みましたが、気分の負担も大きくなりました。</p>${swSrc(["Dgw_w0sMVRj"])}</div><p class="note" style="margin-top:12px">流れ・時間・声かけは教え方の一例で、論文で決まった数字ではありません。${EACH}クラブや施設の決まりと、監視の体制を優先してください。</p></div>`;
}

// ===== ボタン =====
document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest("[data-cwhit],[data-cwgo]"); if (b && !b.disabled && e.button === 0) cwHit(b.dataset); });
function cwHit(D) {
  const T = teamGet(), t = today(); if (D.cwgo) { if (CWT.run) return; const cfg=cw34.start(T),ids=cfg.ids; if (!ids.length) return; CWT.run = { ...cfg,t0: Date.now()+cfg.prep*1000, s: CWT.s, d: CWT.d, c: CWT.c, gap: CWT.gap, ids, at2: {}, log: [] }; clearInterval(CWT.int); CWT.int = setInterval(cwTick, 100); hiLock(1); swDraw(); CWT.mute = Date.now() + 400; return; }
  const q = CWT.run, id = D.cwhit; if (!q || !q.ids.includes(id) || q.at2[id] || Date.now() < (CWT.mute || 0)) return; const sec = Math.round((Date.now() - q.t0 - q.ids.indexOf(id) * q.gap * 1000) / 10) / 100; if (sec / q.d < .36) { swSay("swOut", "早すぎるので、数えませんでした。"); return; } q.at2[id] = sec; q.log.push(id); swDraw();
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (D.cwhit || D.cwgo) { if (e.detail === 0) cwHit(D); return; }
  if (D.swrole) { swRole(D.swrole); const next = D.swrole === "coach" ? swCoachTop() : "swimtoday"; if (location.hash === "#" + next) openSwim(next); else location.hash = next; scrollTo(0, 0); return; }
  if (!D.cw) return; const [k, v, w] = D.cw.split(":"), T = teamGet(), t = today(), o = swMeetGet(), sure = l => { if (D.sure) return true; D.sure = "1"; b.textContent = l; return false; };
  if (["s", "d", "c", "gap"].includes(k)) CWT[k] = k === "s" ? v : +v;
  else if (k === "ln" || k === "ld" || k === "lr") CL_[k[1]] = +v; else if (k === "lk") CL_.k = v;
  else if (k === "mu" || k === "mw" || k === "mc") { o[k[1]] = +v; swMeetKeep(o); }
  else if (k === "bag") { const i = +v; o.k = o.k.includes(i) ? o.k.filter(x => x !== i) : [...o.k, i]; swMeetKeep(o); }
  else if (k === "bag0") { o.k = []; swMeetKeep(o); }
  else if (k === "mcopy") { copyText(`大会の日の予定\n${swMeetRows(o).map(([a, h, d]) => `${swHm(a)} ${h}（${d}）`).join("\n")}`, b); return; }
  else if (/^L[wth]$/.test(k)) { const m = swGet(); m.ls = { ...lsGet(), [k[1]]: v }; swKeep(m); lsAlt = 0; }
  else if (k === "lsalt") lsAlt++;
  else if (k === "lscopy") { copyText(lsText(lsMake(lsGet())), b); return; }
  else if (k === "lssave") { const L = lsMake(lsGet()); T.ls.push({ id: newId(), d: t, t: `${lsName("w", L.m.w)}・${lsName("h", L.m.h)}・${L.m.t}分`, x: lsText(L) }); T.ls = T.ls.slice(-60); if (!teamKeep(T)) { swSay("swOut", NOSAVE); return; } b.disabled = true; swSay("swOut", "残しました。下の「残した計画」で、いつでも見られます。"); return; }
  else if (k === "lsre") { const l = T.ls.find(x => x.id === v); if (l) copyText(l.x, b); return; }
  else if (k === "lsdel") { if (!sure("本当に消す")) return; T.ls = T.ls.filter(x => x.id !== v); teamKeep(T); }
  else if (k === "lcopy") { copyText(`コース分け　${CL_.d}m×${CL_.r}本（${CLK[CL_.k][0]}）\n${cwLanes().lanes.map((l, i) => `${i + 1}コース ${swClk(l.c)}ごと：${l.g.map(x => x[0].n).join("、")}`).join("\n")}`, b); return; }
  else if (k === "tab" || k === "sort" || k === "bs") { CWT[k] = v; CWT.open = ""; }
  else if (k === "gr") CWT.gr = decodeURIComponent(v);
  else if (k === "day") CWT.day = Math.min(t, (CWT.day || t) + +v);
  else if (k === "bcopy") { copyText(tmTableText(T), b); return; }
  else if (k === "here" || k === "all") { const d = CWT.day || t, a = T.at[d] || [], ids = tmShown(T).map(x => x.id); T.at[d] = k === "all" ? ids.every(i => a.includes(i)) ? a.filter(i => !ids.includes(i)) : [...new Set([...a, ...ids])] : a.includes(v) ? a.filter(x => x !== v) : [...a, v]; if (!teamKeep(T)) CWT.msg = NOSAVE; }
  else if (k === "add") CWT.add = 1;
  else if (k === "ck") { const x = T.m.find(y => y.id === v), i = +w; if (x) { x.ck = x.ck.includes(i) ? x.ck.filter(y => y !== i) : [...x.ck, i].sort((p, q) => p - q); CWT.open = v; teamKeep(T); } }
  else if (k === "tmdel") { if (!sure("本当に消す（タイムも消えます）")) return; T.m = T.m.filter(x => x.id !== v); CWT.open = ""; teamKeep(T); }
  else if (k === "tundo") { const q = CWT.run; if (q) delete q.at2[q.log.pop()]; }
  else if (k === "tquit") { if (!sure("本当にやめる")) return; CWT.run = null; clearInterval(CWT.int); hiLock(0); }
  else if (k === "tsave") {
    const q = CWT.run; if (!q) return; const left = q.ids.length - q.log.length; if (left && !sure(`まだ${left}人。ここで残す`)) return; let best = [], n = 0;
    if(q.log.some(id=>!T.m.some(m=>m.id===id)||!tmTmOk([q.day,q.s,q.d,q.c,q.at2[id]]))){swSay("swOut","名簿またはタイムが変わりました。未保存です。対象を確認してください。");return}
    q.log.forEach(id => { const x = T.m.find(y => y.id === id), z = [q.day, q.s, q.d, q.c, q.at2[id]]; if (!x || !tmTmOk(z)) return; const old = tmBest(x).get([q.s, q.d, q.c].join("-")); if (old && z[4] < old[4]) best.push(x.n); x.tm.push(z); n++; }); if (!teamKeep(T)) { swSay("swOut", NOSAVE); return; }
    cw34.finished(q,T); CWT.run = null; clearInterval(CWT.int); hiLock(0); CWT.msg = `${n}人のタイムを残しました。${best.length ? `自己ベスト：${best.map(esc).join("、")}` : ""}`;
  }
  swDraw();
});
document.addEventListener("change", e => { const i = e.target.dataset && e.target.dataset.swmt; if (i === undefined) return; const o = swMeetGet(), a = [...document.querySelectorAll("[data-swmt]")].map(x => x.value).filter(Boolean); o.t = a; swMeetKeep(o); swDraw(); });
document.addEventListener("submit", e => {
  const f = e.target; if (f.id === "swMeet") { e.preventDefault(); return; } const id = f.dataset && f.dataset.tmedit; if (f.id !== "tmForm" && !id) return; e.preventDefault(); const T = teamGet(), out = f.querySelector("[aria-live]"), gr = f.elements.gr.value.trim().slice(0, 12), ns = [...new Set((id ? [f.elements.n.value] : f.elements.n.value.split(/[\n、,]/)).map(x => x.trim().slice(0, 20)).filter(Boolean))]; if (!ns.length) { out.textContent = "呼び名を入れてください。"; return; }
  const dup = ns.filter(n => T.m.some(x => x.n === n && x.id !== id)), fresh = ns.filter(n => !dup.includes(n)); if (!fresh.length) { out.textContent = "同じ呼び名の人がいます。"; return; }
  if (id) { const x = T.m.find(y => y.id === id); if (!x) return; Object.assign(x, { n: fresh[0], gr, lv: f.elements.lv.value, p: +f.elements.p.value, g: f.elements.g.value.trim(), memo: f.elements.memo.value.trim() }); CWT.open = id; }
  else { if (T.m.length + fresh.length > 200) { out.textContent = "名簿は200人までです。"; return; } fresh.forEach((n, i) => { const x = { id: newId() + i.toString(36), n, gr, lv: f.elements.lv.value }; T.m.push(x); (T.at[today()] = T.at[today()] || []).push(x.id); }); CWT.add = 1; }
  if (!teamKeep(T)) { out.textContent = NOSAVE; return; } CWT.msg = id ? "直した内容を残しました。" : `${fresh.length > 1 ? `${fresh.length}人` : esc(fresh[0])}を入れました。${dup.length ? "同じ呼び名の人は、とばしました。" : ""}続けて入れられます。`; swDraw(); if (!id) { const i = document.querySelector("#tmForm [name=n]"); if (i) i.focus({ preventScroll: true }); }
});
window.addEventListener("hashchange", () => { if (location.hash !== "#swimlesson") lsAlt = 0; if (location.hash !== "#swimteam") { CWT.add = 0; CWT.open = ""; CWT.day = 0; } else if (CWT.run) { clearInterval(CWT.int); CWT.int = setInterval(cwTick, 100); } });

// 出欠の操作は表示中の選手だけに適用。計時の一時設定は名簿に保存しない。
const cw34=(()=>{
 const cfg={query:"",status:"all",lv:"",order:"roster",num:0,start:1,prep:0,heat:0,omit:new Set(),expanded:false};
 let last=null,undo=null,previous="";
 const iso=d=>new Date(d*864e5).toISOString().slice(0,10);
 const chip=(op,t,id="")=>'<button type="button" class="chip" data-cwt34="'+op+'" data-cwtid="'+id+'">'+t+'</button>';
 const select=(k,l,a)=>'<label>'+l+'<select data-cwt34sel="'+k+'" id="c34'+k+'">'+a.map(([v,t])=>'<option value="'+v+'"'+(String(cfg[k])===String(v)?" selected":"")+'>'+esc(t)+'</option>').join("")+'</select></label>';
 const date=()=>CWT.day||today();
 function shown(T) {
   const day=T.at[date()]||[],q=cfg.query.normalize("NFKC").trim().toLowerCase();
   return tmShown(T).filter(x=>x.n.normalize("NFKC").toLowerCase().includes(q)&&(!cfg.lv||x.lv===cfg.lv)&&(cfg.status==="all"||day.includes(x.id)===(cfg.status==="here")));
 }
 function attendance(T) {
   const active=cfg.query||cfg.lv||cfg.status!=="all";
   return '<details class="c34"'+(active||undo?' open':'')+'><summary>出欠を検索・日付を指定・まとめて変更</summary><label>呼び名で検索<input id="c34find" type="search" maxlength="20" autocomplete="off" value="'+esc(cfg.query)+'"></label><div class="c34cols">'+select("status","出欠",[["all","すべて"],["here","出席"],["away","未チェック"]])+select("lv","習熟度",[["","全レベル"],...Object.entries(TMLV)])+'<label>日付<input id="c34day" type="date" min="'+iso(18000)+'" max="'+iso(today())+'" value="'+iso(date())+'"></label></div><div class="btns">'+chip("today","今日へ")+chip("reset","絞り込みを解除")+'</div><div class="btns">'+chip("include","表示中を全員出席")+chip("exclude","表示中を外す")+chip("reuse","前回の参加者を追加")+(undo?chip("undo","一括操作を戻す"):"")+'</div><p id="c34size" class="note">対象 '+shown(T).length+'人。前回の参加者は表示中の人だけを対象に、直前の出席記録から追加します。</p></details>';
 }
 function filter(T) {
   const ids=shown(T).map(x=>x.id);
   document.querySelectorAll('.tmhere [data-cw^="here:"]').forEach(b=>b.hidden=!ids.includes(b.dataset.cw.slice(5)));
   if($("c34size"))$("c34size").textContent="対象 "+ids.length+"人。まとめて変更するのは表示中の人だけです。";
   const all=document.querySelector('[data-cw="all:1"]');
   if(all)all.hidden=!!(cfg.query||cfg.lv||cfg.status!=="all");
 }
 function mark(T,op) {
   const day=date(),current=T.at[day]||[],xs=shown(T).map(x=>x.id);
   if(op==="undo"){
     if(!undo)return;
     if(JSON.stringify(T.at[undo.day]||[])!==undo.after){CWT.msg="出欠が変わったため、元に戻せません。";undo=null;return}
     T.at[undo.day]=undo.before;
     if(!teamKeep(T)){CWT.msg=NOSAVE;return}
     CWT.day=undo.day;undo=null;CWT.msg="一括操作を戻しました。";return;
   }
   const prior=Object.keys(T.at).map(Number).filter(d=>d<day&&T.at[d].some(id=>tmShown(T).some(x=>x.id===id))).sort((a,b)=>b-a)[0];
   if(op==="reuse"&&!prior){CWT.msg="前回の出席記録がありません。";return}
   const add=op==="reuse"?xs.filter(id=>T.at[prior].includes(id)):xs;
   const changed=op==="exclude"?current.filter(id=>!xs.includes(id)):[...new Set([...current,...add])];
   if(changed.length===current.length){CWT.msg="対象の変更はありません。";return}
   T.at[day]=changed;
   if(!teamKeep(T)){CWT.msg=NOSAVE;return}
   undo={day,before:current,after:JSON.stringify(changed)};
   CWT.msg=(op==="reuse"?iso(prior)+"から ":"")+Math.abs(changed.length-current.length)+"人の出欠を変更しました。";
 }
 const personal=x=>tmBest(x).get([CWT.s,CWT.d,CWT.c].join("-"))?.[4];
 function plan(T) {
   const present=tmShown(T).filter(x=>(T.at[today()]||[]).includes(x.id));
   const xs=present.filter(x=>!cfg.omit.has(x.id));
   if(cfg.order==="fast"||cfg.order==="slow")xs.sort((a,b)=>{
     const p=personal(a),q=personal(b);return !p||!q?Number(!!q)-Number(!!p):(cfg.order==="fast"?p-q:q-p);
   });
   if(cfg.order==="name")xs.sort((a,b)=>a.n.localeCompare(b.n,"ja"));
   const n=cfg.num||xs.length||1,total=Math.ceil(xs.length/n);
   cfg.heat=Math.max(0,Math.min(cfg.heat,total-1));
   const chosen=xs.slice(cfg.heat*n,(cfg.heat+1)*n);
   return {present,xs,n,total,chosen};
 }
 function heat(T) {
   const {present,xs,n,total,chosen}=plan(T), options=Array.from({length:total},(_,i)=>[i,(i+1)+"組目"]);
   const intro=present.length?"出席 "+present.length+"人 ／ 計時対象 "+xs.length+"人":"出欠で今日の参加者を登録してください。";
   const overview=chosen.map((x,i)=>(cfg.num?cfg.start+i+"コース":i+1+"番")+"　"+esc(x.n)+"　＋"+(i*CWT.gap)+"秒"+(personal(x)?"　自己ベスト "+swT(personal(x)):"")).join("<br>");
   return '<div id="c34panel"><details class="c34"'+(cfg.expanded?" open":"")+'><summary>計時する人・組と出発順を選ぶ</summary><p>'+intro+'</p><div class="c34cols">'+select("order","並べ方",[["roster","名簿順"],["name","名前順"],["fast","速い順"],["slow","遅い順"]])+select("num","1組の人数",[[0,"全員を一組"],...Array.from({length:10},(_,i)=>[i+1,i+1+"人"])])+select("start","最初のコース",Array.from({length:10},(_,i)=>[i,i+"コース"]))+select("prep","準備カウント",[[0,"なし"],[3,"3秒"],[5,"5秒"],[10,"10秒"]])+'</div><small>速さ順は同じ泳法・距離・プールのベストを採用し、記録のない人を後ろにします。人数を指定すると先頭コースから順に割り当てます。実際の空きコースを確認してください。</small><div class="btns">'+chip("all","全員を対象に戻す")+'</div><div class="btns">'+present.map(x=>'<button type="button" class="chip" data-cwt34="omit" data-cwtid="'+x.id+'" aria-pressed="'+(!cfg.omit.has(x.id))+'">'+(cfg.omit.has(x.id)?"対象外 ":"✓ ")+esc(x.n)+'</button>').join("")+'</div></details>'+
   (total>1?'<div class="c34cols">'+select("heat","計る組",options)+'</div>':"")+
   (chosen.length?(cfg.num||cfg.expanded||CWT.gap?'<div id="c34preview"><b>出発順</b><p>'+overview+'</p></div>':""):'<p>計時する人がいません。</p>')+
   (last?'<details class="c34"><summary>前の組の結果（この画面のみ）</summary>'+last.html+chip("anon","匿名で結果をコピー")+'</details>':"")+'</div>';
 }
 function start(T) {
   const {chosen}=plan(T);
   const ids=chosen.map(x=>x.id);
   return {ids,prep:cfg.prep,first:cfg.num?cfg.start:null,day:today(),marks:chosen.map(x=>personal(x)||0),names:chosen.map(x=>x.n),gr:CWT.gr};
 }
 function label(q,i){return q.first!=null?(q.first+i)+"コース ":""}
 function report(q) {
   const sorted=q.log.slice().sort((a,b)=>q.at2[a]-q.at2[b]);
   const lines=sorted.map(id=>{
     const i=q.ids.indexOf(id),v=q.at2[id],old=q.marks[i],rank=sorted.findIndex(k=>q.at2[k]===v)+1;
     return [rank+"位",i,q.names[i],swT(v),old?Math.abs(v-old)<.005?"同タイム":(v<old?"自己ベスト比 −":"自己ベスト比 ＋")+Math.abs(v-old).toFixed(2)+"秒":"初計測"];
   });
   const title=q.d+"m "+SWST[q.s]+" ／ "+q.c+"mプール　計時 "+sorted.length+"/"+q.ids.length+"人";
   const html='<p>'+title+'</p>'+lines.map(([r,i,name,v,d])=>'<p><b>'+r+'　'+esc(name)+'　'+v+'</b><br>'+label(q,i)+d+'</p>').join("");
   const text=[title,...lines.map(([r,i,name,v])=>r+"　選手"+(i+1)+"　"+v)].join("\n");
   return {html,text};
 }
 function live(q){
   const missing=q.ids.filter(id=>!q.at2[id]).map(id=>esc(q.names[q.ids.indexOf(id)]));
   return '<progress value="'+q.log.length+'" max="'+q.ids.length+'"></progress><p>計時済み '+q.log.length+' / '+q.ids.length+'人</p>'+
   (q.log.length?'<details class="c34"><summary>着順・自己ベスト差・押し間違いの修正</summary>'+report(q).html+'<div class="btns">'+q.log.map(id=>chip("clear",esc(q.names[q.ids.indexOf(id)])+" を再計時",id)).join("")+'</div><small>選んだ人のゴールだけを取り消します。時計は進み続けます。</small></details>':"")+
   (missing.length?'<details class="c34"><summary>まだ押していない人（'+missing.length+'人）</summary>'+missing.join("・")+'</details>':"");
 }
 function tick(q,t) {
   const i=q.gap?Math.floor(t/q.gap)+1:q.ids.length;
   const text=t<0?"準備　あと"+Math.ceil(-t)+"秒":i<q.ids.length?"次は "+q.names[i]+"　あと"+Math.ceil(i*q.gap-t)+"秒":"全員が出発しました";
   if(text!==previous||!$("c34watch")?.textContent){swSay("c34watch",text);previous=text}
   document.querySelectorAll("[data-cwhit]").forEach((b,j)=>{b.disabled=!!q.at2[q.ids[j]]||t<q.gap*j});
 }
 function finished(q,T){
   last=report(q);
   if(plan(T).total>cfg.heat+1)cfg.heat++;
 }
 function refresh(){
   swDraw();
   if($("c34find"))filter(teamGet());
 }
 document.addEventListener("input",e=>{if(e.target.id==="c34find"){cfg.query=e.target.value;filter(teamGet())}});
 document.addEventListener("change",e=>{
   const el=e.target,k=el.dataset.cwt34sel;
   if(el.id==="c34day"){
     const d=Date.parse(el.value+"T00:00:00Z")/864e5;
     if(Number.isInteger(d)&&within(d,18000,today()))CWT.day=d;
     refresh();return;
   }
   if(!k||!Object.hasOwn(cfg,k))return;
   cfg[k]=typeof cfg[k]==="number"?Number(el.value):el.value;
   if(["status","lv"].includes(k)){filter(teamGet());return}
   if(k!=="heat")cfg.heat=0;
   cfg.expanded=true;refresh();
 });
 document.addEventListener("click",e=>{
   const b=e.target.closest("[data-cwt34]");if(!b)return;
   const op=b.dataset.cwt34,id=b.dataset.cwtid;
   if(op==="today")CWT.day=today();
   else if(op==="reset"){cfg.status="all";cfg.query=cfg.lv=""}
   else if(["include","exclude","reuse","undo"].includes(op))mark(teamGet(),op);
   else if(op==="omit"||op==="all"){
     if(op==="all")cfg.omit.clear();else if(cfg.omit.has(id))cfg.omit.delete(id);else cfg.omit.add(id);
     cfg.heat=0;cfg.expanded=true;
   }else if(op==="clear"){
     const q=CWT.run;if(!q?.at2[id])return;
     if(!b.dataset.sure){b.dataset.sure="1";b.textContent="この人だけ取り消す";return}
     delete q.at2[id];q.log=q.log.filter(k=>k!==id);
   }else if(op==="anon"){if(last)copyText(last.text,b);return}
   refresh();
 });
 function after(T) {
   if($("c34find"))filter(T);
   if(CWT.run){cwTick();return}
   const b=document.querySelector("[data-cwgo]");
   if(b){const p=plan(T);b.disabled=!p.chosen.length;const detail=b.querySelector("small");if(!detail)return;detail.textContent=CWT.d+"m"+SWST[CWT.s]+"・"+p.chosen.length+"人"+(p.total>1?"（"+(cfg.heat+1)+"組目）":"")}
 }
 return {attendance,heat,tick,start,live,finished,label,after};
})();

// 同時スタートの複数コース用。通過記録と配置はダイアログ内だけ。名簿への書き込みは完泳タイムを明示選択した時だけ。
window.swim38=(()=>{
 const entry='<div class="sec"><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px"><button class="btn" type="button" data-swim38 style="width:100%;white-space:normal">コース別ラップ</button><button class="btn main" type="button" data-swim42 style="width:100%;white-space:normal">反復タイム表</button></div><p class="note" style="margin-top:6px">同時スタートの途中ラップ ／ 時差つきの反復練習</p></div>';
 const style='<style>'+
 '#sc38{--ink:#142b40;--lake:#006653;box-sizing:border-box;color-scheme:light;background:#f2f6f8;color:var(--ink);width:min(100%,560px);max-width:100%;margin:auto;padding:0;border:0;border-radius:20px;max-height:96vh;max-height:96dvh;overscroll-behavior:contain;overflow-y:auto;line-height:1.45;font-size:15px;font-variant-numeric:tabular-nums;text-align:left}#sc38::backdrop{background:#001527b8}'+
 '#sc38 *{box-sizing:border-box;min-width:0}#sc38 h2,#sc38 h3,#sc38 p{margin:0;color:inherit;line-height:1.45}#sc38 h2{font-size:18px}#sc38 h3{font-size:16px}#sc38 p{font-size:13px}#sc38 small{font-size:12px;display:block;line-height:1.4;color:#435970}#sc38 .pad{padding:12px;display:grid;gap:10px}'+
 '#sc38 button,#sc38 select{border-radius:11px;min-height:44px;max-width:100%;font:inherit;font-size:15px;line-height:1.3;color:inherit;background:white;border:1px solid #c1cfd9;padding:6px 9px;margin:0}#sc38 button{font-weight:700;touch-action:manipulation;cursor:pointer}#sc38 select{width:100%;display:block;font-size:16px}#sc38 label{color:inherit;font-size:13px;display:grid;gap:3px;margin:0}#sc38 button.primary{width:100%;background:var(--lake);color:#fff;border:0;font-size:17px;min-height:52px}#sc38 button:disabled{opacity:.52;cursor:default}'+
 '#sc38 .line{display:flex;align-items:center;justify-content:space-between;gap:7px}#sc38 .duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}#sc38 .panel{display:grid;gap:8px;background:white;border:1px solid #dae3eb;border-radius:15px;padding:10px}#sc38 .tag{font-weight:bold;color:#005d50;background:#d8f5e9;padding:3px 7px;border-radius:7px;font-size:13px}#sc38 summary{cursor:pointer;padding:6px 0;font-weight:bold}#sc38 details[open] summary{margin-bottom:6px}'+
 '#sc38 .lane{display:grid;grid-template-columns:29px 1fr;gap:4px;align-items:center}#sc38 .lane b{text-align:center;color:#006653}#sc38 .dock{position:sticky;bottom:0;background:#f2f6f8;padding:6px 0 max(5px,env(safe-area-inset-bottom));display:grid;gap:6px}'+
 '#sc38 .clock{display:grid;gap:3px;text-align:center;color:#fff;background:#10283d;border-radius:14px;padding:8px}#sc38 .clock strong{font:700 clamp(34px,10vw,46px)/1.05 ui-monospace,monospace;color:#9ff8d4}#sc38 .clock small{color:#e1ebf2}#sc38 #sc38msg{color:#734100;font-size:13px;min-height:19px;font-weight:600;text-align:center}'+
 '#sc38 .touch{display:grid;gap:2px;text-align:left;background:#fff;border:1px solid #a3b8cb;padding:8px 9px;min-height:93px;overflow:hidden;user-select:none;-webkit-touch-callout:none}#sc38 .touch:active{background:#b7eedf}#sc38 .touch b{color:#052c46;display:block;font-size:16px}#sc38 .clip{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#sc38 .touch strong{color:#006653;font-size:19px}#sc38 .touch i{display:block;background:#dfe7eb;border-radius:5px;height:5px;overflow:hidden}#sc38 .touch i span{height:100%;background:#007d68;display:block}#sc38 .touch.finish{background:#d7f6eb;border-color:#90d4c0}#sc38 .touch.edit{background:#fff1ce;border-color:#cd7b12}#sc38 .touch .tag{margin-right:5px}'+
 '#sc38 table{table-layout:fixed;border-collapse:collapse;width:100%;font-size:13px;text-align:right;color:inherit;margin:0}#sc38 td,#sc38 th{padding:7px 2px;text-align:right;font-size:inherit;background:none;color:inherit;border:0;border-bottom:1px solid #e2e8ec}#sc38 tr:last-child td{border:0}#sc38 tr td:first-child,#sc38 tr th:first-child{text-align:left}#sc38 td.best{color:#006653;font-weight:bold;background:#ddf8f0}#sc38 .score{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;border-bottom:1px solid #e3e9ee;padding-bottom:6px;gap:7px}#sc38 .score strong{font-size:18px}#sc38 .score small{grid-column:2 / -1;font-size:12px;margin-top:-4px}#sc38 #sc38msg:empty:not(.live){display:none}#sc38 .empty{display:grid;place-items:center;background:#e2ebf0;color:#5b7283;font-weight:600;font-size:14px;border-radius:10px;border:1px dashed #a0b4c2;margin:0;padding:8px}#sc38 .score input{width:20px;height:20px;accent-color:#006653;vertical-align:middle}#sc38 .score label{display:flex;align-items:center;min-height:43px;overflow-wrap:anywhere;cursor:pointer}'+
 '@media(max-width:360px),(max-height:690px){#sc38 .pad{padding:8px;gap:6px}#sc38 .panel{padding:8px}#sc38 .duo{gap:5px}#sc38 button{font-size:14px;padding:5px}#sc38 .touch{min-height:78px;padding:5px;gap:1px}#sc38 .touch strong{font-size:17px}#sc38 table{font-size:12px}#sc38 .touch b{font-size:14px}}'+
 '</style>';
 const btn=(op,l,c='',off=false)=>'<button type="button" data-sc38="'+op+'" class="'+c+'"'+(off?' disabled':'')+'>'+l+'</button>';
 const select=(k,l,opts,v)=>'<label>'+(k.startsWith('slot')?'':l)+'<select aria-label="'+l+'" data-sc38set="'+k+'">'+opts.map(([a,b])=>'<option value="'+esc(String(a))+'"'+(a===v?' selected':'')+'>'+esc(String(b))+'</option>').join('')+'</select></label>';
 const nums=(k,l,arr,v,u='')=>select(k,l,arr.map(x=>[x,x+u]),v);
 const range=n=>Array.from({length:n},(_,i)=>i);
 const diff=x=>(x>0?'+':x<0?'−':'')+(Math.abs(x)/100).toFixed(2);
 const fmt=x=>swT(x/100);
 const lap=(a,i)=>a[i]-(i?a[i-1]:0);
 const full=(r,p)=>p.a.length===r.d/r.step;
 const info=r=>SWST[r.s]+' '+r.d+'m ・ '+r.c+'mプール';
 const key=r=>[r.s,r.d,r.c].join('-');
 const end=p=>p.a.at(-1)||0;
 const stamp=()=>performance.now();
 function open(){
  if(CWT.run||document.getElementById('sc38'))return;
  const T=teamGet(),present=new Set(T.at[today()]||[]),grs=tmGroups(T);
  const cfg={s:CWT.s,d:100,c:CWT.c,step:50,n:4,start:1,delay:0,source:present.size?'here':'anon',group:grs.includes(CWT.gr)?CWT.gr:'',heat:0};
  const dlg=document.createElement('dialog');dlg.id='sc38';dlg.setAttribute('aria-label','コース別ラップ計時');
  dlg.innerHTML=style+'<div class="pad"></div>';document.body.append(dlg);
  const box=dlg.querySelector('.pad'),lookup=id=>dlg.querySelector('#sc38'+id);
  let slots=[],pool=[],current=null,mode='setup',edit='',timer=0,archive=[],selected=0,updated=false,wake=null;
  const anon=()=>cfg.source==='anon';
  const count=()=>Math.max(1,Math.ceil(pool.length/cfg.n));
  function reset(){
   pool=anon()?range(cfg.n).map(i=>({id:'',n:''})):T.m.filter(x=>(cfg.source==='all'||present.has(x.id))&&(!cfg.group||cfg.group===x.gr));
   slots=range(count()*cfg.n).map(i=>pool[i]||null);cfg.heat=0;
  }
  if(cfg.group&&![...present].some(id=>T.m.find(x=>x.id===id)?.gr===cfg.group))cfg.group='';
  reset();
  const heat=()=>slots.slice(cfg.heat*cfg.n,(cfg.heat+1)*cfg.n);
  const pickRace=()=>archive.length?select('archive','この画面の記録',[['','記録を選択'],...archive.map((r,i)=>[String(i),(i+1)+'本目　'+info(r)+'　'+(r.heat+1)+'組'])],''):'';
  function show(html){box.innerHTML=html;dlg.scrollTop=0}
  function setup(){
   mode='setup';
   const dists=swDists(cfg.s).filter(d=>d>=2*cfg.c&&!(cfg.c===50&&cfg.s==='im'&&d===100));
   if(!dists.includes(cfg.d))cfg.d=dists[0];
   const steps=[25,50,100].filter(x=>x>=cfg.c&&cfg.d>=2*x&&cfg.d%x===0);
   if(!steps.includes(cfg.step))cfg.step=steps.at(-1);
   const rows=heat(),active=rows.filter(Boolean).length;
   const source=[['anon','番号だけで計る']];if(present.size)source.push(['here','今日の出席者　'+present.size+'人']);if(T.m.length)source.push(['all','名簿全員　'+T.m.length+'人']);
   const opts=[['','空ける'],...pool.map(y=>[y.id,y.n+(y.gr?'・'+y.gr:'')])];
   const laneSelect=anon()?[]:rows.map((x,i)=>{
    return '<div class="lane"><b>'+ (cfg.start+i)+'番</b>'+select('slot'+i,(cfg.start+i)+'コースの選手',opts,x?.id||'')+'</div>';
   });
   show('<div class="line"><h2>コース別ラップ</h2>'+btn('close','閉じる')+'</div>'+
    '<div class="panel"><div class="duo">'+select('s','泳ぎ',Object.entries(SWST),cfg.s)+nums('d','泳ぐ距離',dists,cfg.d,'m')+nums('c','プール',[25,50],cfg.c,'m')+nums('step','タップする間隔',steps,cfg.step,'m')+'</div>'+
    '<small>'+cfg.d/cfg.step+'回タップでゴール。'+(cfg.step/cfg.c%2?'両端のタッチを確認してください。':'同じ側で計れます。')+'</small></div>'+
    '<div class="panel"><div class="duo">'+select('source','参加者',source,cfg.source)+select('delay','スタートまで',[[0,'押した瞬間'],[3,'3秒後'],[5,'5秒後'],[10,'10秒後']],cfg.delay)+'</div>'+
    '<div class="duo">'+nums('n','コース数',[1,2,3,4,5,6,7,8],cfg.n)+nums('start','最初のコース',range(11),cfg.start)+'</div>'+
    (anon()?'<small>'+cfg.start+'〜'+(cfg.start+cfg.n-1)+'コース。名簿への保存はありません。</small>':
     '<div class="duo">'+(grs.length?select('group','グループ',[['','全グループ'],...grs.map(g=>[g,g])],cfg.group):'')+
     (count()>1?select('heat','組を選ぶ',range(count()).map(i=>[i,(i+1)+'組目 ／ '+count()+'組']),cfg.heat):'')+'</div>'+
     (pool.length?'<small>選手を選ぶと入れ替え。人数・参加範囲の変更で名簿順に戻ります。</small><div class="duo">'+laneSelect.join('')+'</div><div class="duo">'+btn('reverse','左右を反転')+btn('reset','名簿順に戻す')+'</div>':'<p>該当する人がいません。範囲を変えてください。</p>'))+
    '</div>'+pickRace()+
    '<div class="dock">'+btn('start',active+'人で同時スタート'+(cfg.delay?'（'+cfg.delay+'秒後）':''),'primary',!active)+'<small>1コースに1人。画面を開いたまま、通過のたびに選手を押します。</small></div>');
  }

  function release(){if(wake){wake.release().catch(()=>{});wake=null}}
  function stop(){clearInterval(timer);timer=0;release()}
  function start(){
   if(mode!=='setup'||!heat().some(Boolean)||CWT.run)return;
   const data=teamGet(),go=stamp()+cfg.delay*1000;
   const lineup=heat().map((x,i)=>{
    if(!x)return null;
    const player=x.id&&data.m.find(y=>y.id===x.id&&y.n===x.n);
    const pb=player?tmBest(player).get(key(cfg))?.[4]:0;
    return {no:cfg.start+i,n:x.n,id:x.id,a:[],pb:Math.round((pb||0)*100),checked:!!x.id,saved:false};
   });
   const lanes=lineup.filter(Boolean);
   current={...cfg,lanes,go,day:today(),events:[],interrupted:false};
   mode='live';edit='';
   show('<div class="clock"><small>'+info(cfg)+' ・ '+cfg.step+'mごと</small><strong id="sc38time">0.00</strong><small id="sc38count"></small></div>'+
    '<div class="duo">'+lineup.map((p,i)=>p?'<button type="button" class="touch" data-sc38tap="'+lanes.indexOf(p)+'"><b class="clip"><span class="tag">'+p.no+(p.n?'番':'コース')+'</span>'+esc(p.n)+'</b><strong></strong><small class="clip"></small><i><span></span></i></button>':'<div class="empty">'+(cfg.start+i)+'番 ・ 空き</div>').join('')+'</div>'+
    '<div id="sc38msg" class="live" role="status"></div><div class="duo">'+btn('undo','直前を戻す')+btn('choose','選んで戻す')+btn('move','別コースに移す')+btn('end','終了・集計')+'</div>');
   paint();timer=setInterval(tick,65);
   if(navigator.wakeLock)navigator.wakeLock.request('screen').then(lock=>{if(mode==='live'&&go===current.go&&!complete())wake=lock;else lock.release().catch(()=>{})}).catch(()=>{});
  }
  const complete=()=>current.lanes.every(p=>full(current,p));
  const msg=t=>{lookup('msg').textContent=t};
  const control=k=>dlg.querySelector('[data-sc38="'+k+'"]');
  function tick(){
   if(mode!=='live')return;
   const elapsed=stamp()-current.go;
   if(elapsed>7200000&&!complete()){interrupt();return}
   lookup('time').textContent=complete()?fmt(Math.max(...current.lanes.map(end))):elapsed<0?'あと '+Math.ceil(-elapsed/1000)+'秒':fmt(Math.round(elapsed/10));
  }
  function paint(message=''){
   const r=current,done=r.lanes.filter(p=>full(r,p)).length;
   dlg.querySelectorAll('[data-sc38tap]').forEach((b,i)=>{
    const p=r.lanes[i],j=p.a.length,done=full(r,p),distance=(j+1)*r.step;
    b.classList.toggle('finish',done);b.classList.toggle('edit',!!edit);
    b.querySelector('strong').textContent=edit==='move'?'移動先にする':edit==='choose'?'ここを戻す':done?'完 '+fmt(end(p)):distance===r.d?'ゴール '+distance+'m':'次 '+distance+'m';
    b.querySelector('small').textContent=j?'区間 '+fmt(lap(p.a,j-1)):'通過でタップ';
    b.querySelector('i span').style.width=(100*j*r.step/r.d)+'%';
    b.setAttribute('aria-label',p.no+'コース '+p.n+' '+b.querySelector('strong').textContent);
   });
   const last=r.lanes[r.events.at(-1)];
   lookup('count').textContent=done+' / '+r.lanes.length+'人 完泳'+(last?'　直前 '+last.no+'コ '+last.a.length*r.step+'m':'　同時スタート');
   for(const k of ['undo','choose','move'])control(k).disabled=!last||(k==='move'&&r.lanes.length<2);
   control('choose').textContent=edit==='choose'?'修正をやめる':'選んで戻す';control('move').textContent=edit==='move'?'移動をやめる':'別コースに移す';
   control('end').textContent=complete()?'結果を見る':!last?'計時をやめる':'途中で集計';
   control('end').classList.toggle('primary',complete());
   control('end').style.minHeight='44px';
   delete control('end').dataset.ok;
   msg(message||(complete()?'全員ゴール。修正もできます。':''));
   if(complete())release();
   tick();
  }
  function undo(i){
   const r=current,p=r.lanes[i],at=r.events.lastIndexOf(i);
   if(at<0){msg('このコースには記録がありません');return}
   const d=p.a.length*r.step;p.a.pop();r.events.splice(at,1);edit='';
   paint(p.no+'コース '+d+'m を戻しました');
  }
  function hit(i){
   if(mode!=='live')return;
   const r=current,p=r.lanes[i],elapsed=stamp()-r.go;
   if(!p)return;
   if(elapsed<0){msg('スタート前です');return}
   if(elapsed>7200000||document.hidden){interrupt();return}
   if(edit==='choose'){undo(i);return}
   const moving=edit==='move',src=r.lanes[r.events.at(-1)];
   if(moving&&p===src){edit='';paint('移動を取り消しました');return}
   if(full(r,p)){msg(p.no+'コースは完泳済みです');return}
   const time=moving?end(src):Math.round(elapsed/10);
   if(time-end(p)<r.step*36){msg(p.no+'コースは早すぎるため未記録');return}
   if(moving){src.a.pop();r.events.pop()}
   p.a.push(time);r.events.push(i);edit='';
   paint(moving?src.no+'コ → '+p.no+'コに移動':p.no+'コ '+p.a.length*r.step+'m 通過 '+fmt(time));
  }
  function interrupt(){
   if(mode!=='live')return;
   current.interrupted=!complete();
   finish();
  }
  function finish(){
   stop();
   if(!current.events.length){setup();return}
   archive.push(current);selected=archive.length-1;
   review();
  }
  const label=p=>p.no+'番'+(p.n?'　'+p.n:'コース');
  const prior=(r,p)=>{
   for(let i=selected-1;i>=0;i--){
    const old=archive[i];
    if(key(old)!==key(r)||old.interrupted)continue;
    const same=old.lanes.find(x=>p.id?p.id===x.id:!x.id&&p.no===x.no);
    if(same&&full(old,same))return end(same);
   }
   return 0;
  };
  const order=r=>[...r.lanes].sort((x,y)=>y.a.length-x.a.length||end(x)-end(y)||x.no-y.no);
  function rank(r,x,i){
   if(i>=x.a.length)return '—';
   return 1+r.lanes.filter(y=>y.a[i]<x.a[i]).length;
  }
  function score(r,p){
   const last=full(r,p),j=p.a.length,save=last&&p.id&&!r.interrupted&&!p.saved;
   const pb=last&&p.pb?'ベスト比 '+diff(end(p)-p.pb)+'秒':'',prev=last&&prior(r,p);
   const detail=[!last?'通過 '+j*r.step+'m':pb,prev?(p.id?'前の1本 ':'同コース比 ')+diff(end(p)-prev)+'秒':'',p.saved?'保存済み':''].filter(Boolean).join(' ／ ');
   return '<div class="score"><b class="tag">'+(last?rank(r,p,j-1)+'位':'途中')+'</b><label>'+(save?'<input type="checkbox" data-sc38save="'+r.lanes.indexOf(p)+'"'+(p.checked?' checked':'')+'>':'')+esc(label(p))+'</label><strong>'+(j?fmt(end(p)):'—')+'</strong>'+(detail?'<small>'+detail+'</small>':'')+'</div>';
  }
  function splits(r,p){
   const a=p.a,last=a.length;
   if(!last)return '<p>通過なし</p>';
   const parts=a.map((t,i)=>lap(a,i)),fast=Math.min(...parts);
   const overview=[];
   if(last>1)overview.push('最速 '+fmt(fast)+'（'+((parts.indexOf(fast)+1)*r.step)+'m通過の区間）');
   if(full(r,p)&&last%2===0){
    const mid=a[last/2-1],back=end(p)-mid;
    overview.push('前半 '+fmt(mid)+' ／ 後半 '+fmt(back)+'（'+diff(back-mid)+'秒）');
   }
   return '<p>'+overview.join('<br>')+'</p><table><thead><tr><th>距離</th><th>区間</th><th>累積</th><th>通過順</th></tr></thead><tbody>'+
   a.map((t,i)=>'<tr><td>'+(i+1)*r.step+'m</td><td'+(parts[i]===fast?' class="best"':'')+'>'+fmt(parts[i])+'</td><td>'+fmt(t)+'</td><td>'+rank(r,p,i)+'位</td></tr>').join('')+
   '</tbody></table>'+btn('copy'+r.lanes.indexOf(p),'区間をコピー')+'<small>個人ラップ分析で '+r.step+'m・区間ごと を選んで貼り付け。</small>';
  }

  function compare(r){
   const ps=r.lanes.filter(p=>p.a.length);
   if(ps.length<2)return '';
   const opts=ps.map(x=>[r.lanes.indexOf(x),label(x)]);
   return '<details class="panel"><summary>2人を区間ごとに比べる</summary><div class="duo">'+select('left','A',opts,opts[0][0])+select('right','B',opts,opts[1][0])+'</div><div id="sc38pair"></div></details>';
  }
  function showPair(){
   const out=lookup('pair');if(!out)return;
   const r=archive[selected];
   const [a,b]=['left','right'].map(id=>r.lanes[+dlg.querySelector('[data-sc38set="'+id+'"]').value]);
   if(a===b){out.textContent='違うコースを選んでください。';return}
   const points=range(Math.min(a.a.length,b.a.length)),gap=i=>a.a[i]-b.a[i];
   out.innerHTML='<small>共通の通過点まで。差は累積の A − B（秒）。＋ならBが先です。</small><table><thead><tr><th>距離</th><th>A 区間</th><th>B 区間</th><th>差</th></tr></thead><tbody>'+
    points.map(i=>'<tr><td>'+(i+1)*r.step+'m</td><td>'+fmt(lap(a.a,i))+'</td><td>'+fmt(lap(b.a,i))+'</td><td>'+diff(gap(i))+'</td></tr>').join('')+'</tbody></table>';
  }
  function saveState(){
   const r=archive[selected],b=control('save');if(!b)return;
   const n=r.lanes.filter(p=>p.id&&full(r,p)&&p.checked&&!p.saved).length;
   b.disabled=!n;b.textContent=n?n+'人の完泳タイムを名簿に保存':'保存する人を選択';
  }
  function review(message=''){
   mode='review';
   const r=archive[selected],sorted=order(r),done=sorted.filter(p=>full(r,p)),save=!r.interrupted&&done.some(p=>p.id&&!p.saved);
   const spread=done.length>1?' ・ 先頭から最後まで '+fmt(end(done.at(-1))-end(done[0])):'';
   show('<div class="line"><h2>'+(selected+1)+'本目 ・ '+(r.heat+1)+'組</h2>'+btn('close','閉じる')+'</div>'+
    '<div class="panel"><h3>'+info(r)+'</h3><small>完泳 '+done.length+' / '+r.lanes.length+'人'+spread+'</small>'+
    (r.interrupted?'<p class="tag">画面の中断または上限時間のため参考記録です。名簿に保存できません。</p>':'')+
    sorted.map(p=>score(r,p)).join('')+
    (save?'<small>チェックした人の完泳タイムだけを保存します。マイナスは短縮です。</small>'+btn('save','名簿に保存','primary'):'')+
    '<div id="sc38msg" role="status">'+esc(message)+'</div>'+btn('all','コース番号と全ラップをコピー')+
    '<small>呼び名は含みません。この画面を閉じると途中ラップと未保存の計時結果は消えます。</small></div>'+
    compare(r)+'<div class="panel"><h3>'+r.step+'mごとのラップ</h3>'+sorted.filter(p=>p.a.length).map(p=>'<details><summary>'+esc(label(p))+' ・ '+fmt(end(p))+'</summary>'+splits(r,p)+'</details>').join('')+'<small>手動計時の参考値。最初の区間はスタート方法の影響を受けます。</small></div>'+
    (archive.length>1?pickRace():'')+
    '<div class="dock"><div class="duo">'+btn('setup','設定に戻る')+btn('again','同じ配置でもう1本')+'</div>'+(r.heat+1<count()&&canReuse(r)?btn('next','次の組を準備','primary'):'')+'</div>');
   saveState();showPair();
  }
  function save(){
   if(mode!=='review')return;
   const r=archive[selected],T2=teamGet(),todo=r.lanes.filter(p=>p.id&&p.checked&&!p.saved&&full(r,p));
   if(!todo.length||r.interrupted)return;
   for(const p of todo){
    const x=T2.m.find(x=>x.id===p.id&&x.n===p.n),record=[r.day,r.s,r.d,r.c,end(p)/100];
    if(!x||!tmTmOk(record)){msg('名簿またはタイムを確認してください。未保存です。');return}
    if(x.tm.length>=300){msg(p.no+'コースは300件に達しました。未保存です。');return}
    if(x.tm.some(e=>e.every((v,i)=>v===record[i]))){msg(p.no+'コースは同日・同条件で同タイムが保存済みです。チェックを外してください。');return}
    x.tm.push(record);
   }
   if(!teamKeep(T2)){msg(NOSAVE);return}
   todo.forEach(p=>{p.saved=true});updated=true;review(todo.length+'人の完泳タイムを保存しました。');
  }
  function copyRace(r){
   const rows=[info(r)+' / '+r.step+'mごと・手動計時'+(r.interrupted?'（中断）':'')];
   for(const p of order(r)){
    const last=full(r,p),j=p.a.length;
    rows.push(p.no+'コース '+(last?rank(r,p,j-1)+'位':'途中 '+j*r.step+'m')+(j?' '+fmt(end(p))+'　区間 '+p.a.map((_,i)=>fmt(lap(p.a,i))).join(' / '):''));
   }
   return rows.join('\n');
  }
  function canReuse(r){return r.source===cfg.source&&r.n===cfg.n&&r.group===cfg.group&&r.start===cfg.start&&r.lanes.every(p=>p.id?p.id===slots[r.heat*r.n+p.no-r.start]?.id:anon())}
  function again(r){
   const reuse=canReuse(r);
   for(const k of ['s','d','c','step','n','source','group','delay','start'])cfg[k]=r[k];
   if(!reuse)reset();
   cfg.heat=r.heat;
   if(!anon()){
    for(let i=0;i<cfg.n;i++){
     const id=r.lanes.find(p=>p.no===cfg.start+i)?.id;
     swap(i,id||'');
    }
   }
   setup();
  }
  function swap(i,id){
   const idx=cfg.heat*cfg.n+i,j=id?slots.findIndex(x=>x?.id===id):-1;
   const x=pool.find(t=>t.id===id);
   if(j>=0)slots[j]=slots[idx];slots[idx]=x||null;
  }
  function close(){
   if(archive.length||mode==='live'){
    const sure=mode==='live'?'計時をやめて閉じますか？ 未保存の結果と途中ラップは消えます。':'未保存の結果と途中ラップは消えます。閉じますか？';
    if(!window.confirm(sure))return;
   }
   dlg.close();cleanup();
  }
  function cleanup(){
   if(mode==='closed')return;
   mode='closed';stop();document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',interrupt);
   dlg.remove();
   if(updated&&swAt==='swimteam'&&location.hash==='#swimteam')swDraw();
  }
  function hidden(){if(document.hidden)interrupt()}
  document.addEventListener('visibilitychange',hidden);
  window.addEventListener('pagehide',interrupt);
  dlg.addEventListener('cancel',e=>{e.preventDefault();close()});dlg.addEventListener('close',cleanup);
  dlg.addEventListener('change',e=>{
   const f=e.target,k=f.dataset.sc38set,v=f.value;
   if(f.hasAttribute('data-sc38save')&&mode==='review'){archive[selected].lanes[+f.dataset.sc38save].checked=f.checked;saveState();return}
   if(!k)return;
   if(k==='archive'){if(v!==''&&archive[+v]){selected=+v;review()}return}
   if(k==='left'||k==='right'){showPair();return}
   if(mode!=='setup')return;
   if(k.startsWith('slot'))swap(+k.slice(4),v);
   else if(Object.hasOwn(cfg,k)){
    cfg[k]=['source','group','s'].includes(k)?v:+v;
    if(['source','group','n'].includes(k))reset();
   }
   const top=dlg.scrollTop;setup();dlg.scrollTop=top;
  });
  dlg.addEventListener('pointerdown',e=>{
   const b=e.target.closest('button');if(!b||b.disabled||e.button!==0)return;
   if(b.hasAttribute('data-sc38tap'))hit(+b.dataset.sc38tap);
   else if(b.dataset.sc38==='start')start();
  });
  dlg.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   const k=b.dataset.sc38;
   if(b.hasAttribute('data-sc38tap')){if(e.detail===0)hit(+b.dataset.sc38tap);return}
   if(k==='start'){if(e.detail===0)start();return}
   if(k==='close'){close();return}
   if(mode==='setup'){
    if(k==='reset'){reset();setup()}
    if(k==='reverse'){slots.splice(cfg.heat*cfg.n,cfg.n,...heat().reverse());setup()}
   }else if(mode==='live'){
    if(k==='end'){
     if(!complete()&&!b.dataset.ok){b.dataset.ok='1';b.textContent='確定する';msg('途中の人は名簿に保存されません');return}
     finish();
    }else if(k==='undo'&&current.events.length)undo(current.events.at(-1));
    else if(k==='choose'||k==='move'){
     edit=edit===k?'':k;
     paint(edit==='choose'?'直前を戻すコースを押す':edit==='move'?'直前のタッチの移動先を押す':'');
    }
   }else if(mode==='review'){
    const r=archive[selected];
    if(k==='all')copyText(copyRace(r),b);
    else if(k.startsWith('copy')){
     const a=r.lanes[+k.slice(4)].a;
     copyText(a.map((_,i)=>fmt(lap(a,i))).join(' '),b);
    }else if(k==='save')save();
    else if(k==='again')again(r);
    else if(k==='next'){cfg.heat=r.heat+1;setup()}
    else if(k==='setup')setup();
   }
  });
  setup();dlg.showModal();
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-swim38]'))open()});
 return {entry,open};
})();


// 反復の実測値から、同距離を次に泳ぐときの出発間隔を試算。単位は 1/100 秒。
// 選手名・IDや目標値の参照は持たず、時差と計測番号だけを使用する。
window.pool71=(()=>{
 'use strict';
 const pad=n=>String(n).padStart(2,'0');
 const clock=x=>Math.floor(x/60)+':'+pad(x%60);
 const sec=t=>(t/100).toFixed(2).replace(/\.?0+$/,'');
 const range=n=>Array.from({length:n},(_,i)=>i);
 const median=a=>Math.round((a[(a.length-1)>>1]+a[a.length>>1])/2);
 const num=(s,min,max)=>{
  const x=String(s).normalize('NFKC').trim();
  return /^\d+$/.test(x)&&+x>=min&&+x<=max?+x:null;
 };
 function measured(s){
  const m=s.match(/^(?:(\d{1,3}):([0-5]\d)|(\d{1,4}))(?:\.(\d{1,2}))?$/);
  return m?(m[3]?+m[3]:60*+m[1]+ +m[2])*100+ +(m[4]||'').padEnd(2,'0'):NaN;
 }
 function parseLines(s){
  const people=[];
  for(const [line,raw] of s.normalize('NFKC').split(/\r?\n/).entries()){
   if(!raw.trim())continue;
   const times=raw.trim().split(/[\s、,\/]+/).map(measured);
   if(times.some(t=>!Number.isInteger(t)||t<100||t>720000))throw Error((line+1)+'行目は秒か分:秒で入力してください。1秒〜120分、小数は2桁までです。');
   if(times.length>60)throw Error((line+1)+'行目は60本までです。');
   people.push({id:people.length+1,times});
  }
  if(!people.length)throw Error('タイムを1人分以上入力してください。');
  if(people.length>24)throw Error('1回に24人までです。');
  return people;
 }
 function arrange(input,n,rest,gap,common,order,stat){
  const xs=input.map(p=>{
   const a=p.times.slice().sort((u,v)=>u-v);
   return {...p,t:stat==='median'?median(a):a.at(-1)};
  });
  // 切り上げ。最後の組の出発が次の先頭に重なる場合は次の5秒へ進める。
  const lane=(place,list)=>{
   const pace=Math.max(...list.map(p=>p.t))+rest*100;
   const stagger=gap*100*(list.length-1);
   const cycle=Math.ceil(Math.max(pace,stagger+1)/500)*5;
   return {place,list,cycle,limited:stagger>=pace};
  };
  let groups;
  if(order==='same'){
   const ids=[...new Set(xs.map(p=>p.lane))].sort((a,b)=>a-b);
   groups=ids.map(k=>lane(k,xs.filter(p=>p.lane===k).sort((a,b)=>a.wave-b.wave)));
  }else{
   // 近いタイムを連続して配置。人数差が1以内の全パターンから
   // 1人あたりの余り時間の合計が最も少ない区切りを選ぶ。
   xs.sort((a,b)=>a.t-b.t||a.id-b.id);
   const size=Math.floor(xs.length/n);
   let best=Infinity;
   function split(done,left,i,cost){
    if(done.length===n){
     if(cost<best){groups=done;best=cost}
     return;
    }
    for(const extra of [1,0]){
     if(extra>left||n-done.length-1<left-extra)continue;
     const len=size+extra,g=lane(done.length+1,xs.slice(i,i+len));
     split(done.concat(g),left-extra,i+len,cost+g.cycle*len);
    }
   }
   split([],xs.length%n,0,0);
  }
  const slow=Math.max(...groups.map(g=>g.cycle));
  if(common)groups.forEach(g=>{g.cycle=slow});
  return groups;
 }
 function open(source){
  if($('pool71')||document.querySelector('dialog[open]:not(#swim42)')||$('swim42')&&!source)return;
  const record=source?.ps?.map((p,i)=>({
   id:i+1,lane:p.lane,wave:p.wave,times:p.a.slice(0,p.seen).filter(Number.isFinite),
   manual:p.manual.some((m,j)=>m&&Number.isFinite(p.a[j]))
  }));
  const active=record?.filter(p=>p.times.length);
  if(record&&!active.length)return;
  const d=document.createElement('dialog');d.id='pool71';d.setAttribute('aria-labelledby','p71title');
  const max=record?Math.min(8,active.length):8;
  const option=(v,l,sel=false)=>'<option value="'+v+'"'+(sel?' selected':'')+'>'+l+'</option>';
  const select=(id,title,html)=>'<label>'+title+'<select id="p71'+id+'">'+html+'</select></label>';
  const input=(id,title,v)=>'<label>'+title+'<input type="text" maxlength="4" autocomplete="off" inputmode="numeric" id="p71'+id+'" value="'+v+'"></label>';
  const button=(k,t)=>'<button type="button" data-p71="'+k+'">'+t+'</button>';
  const sample='36.8 37.4 38\n39.1 40 39.8\n44 43.9 45\n45 46 46.3\n48 49 50\n49.5 51 50';
  const count=record?source.n:6;
  const labelled=record?source.d+'m '+SWST[source.s]+'・'+source.pool+'mプール':'';
  const matches=record?record.filter(p=>!p.times.length).map(p=>'#'+p.id):[];
  const pre=record?'<section class="p71source"><b>'+esc(labelled)+'　'+active.length+'人</b><small>実測のある本のみ'+(active.some(p=>p.manual)?'（手修正を含む）':'')+'。'+(matches.length?'計測なしで除外　'+matches.join('、')+'。計測した選手だけで間隔を詰めます。':'')+(source.interrupted?' 中断までの参考値です。':'')+'</small></section>':
    '<div class="p71entry"><label for="p71times">同じ距離のタイムを1人1行で</label>'+button('sample','見本を試す')+'</div>'+
    '<textarea id="p71times" rows="3" autocomplete="off" spellcheck="false" placeholder="例　1人目は38秒、2人目は40秒なら&#10;38&#10;40"></textarea>'+
    '<small>1〜24人。1人で複数本なら「1:05 64.5 66」のように同じ行へ。先頭の行から順に番号が付きます。</small>';
  d.innerHTML='<header><h2 id="p71title">次のサークル表</h2>'+button('close',record?'計時表へ':'閉じる')+'</header><div class="p71body">'+
   pre+'<div class="p71fields">'+select('lanes','コース数',(record?option(0,'コース維持',true):'')+range(max).map(i=>option(i+1,(i+1)+'コース',!record&&!i)).join(''))+
   input('rest','休み（秒）',10)+input('reps','次の本数',count)+'</div>'+
   '<details class="p71opt"><summary>時差・出発秒・計算方法</summary><div class="p71pairs">'+
   input('gap','同じコースの時差（秒）',record?Math.max(1,Math.ceil(source.gap/100)):5)+input('start','先頭の出発秒（0〜59）',0)+
   select('stat','基準タイム',option('slow','各自の最遅')+option('median','各自の中央値'))+
   select('sync','サークル',option('split','コースごと')+option('all','全員共通'))+'</div></details>'+
   '<button class="p71go" type="button" data-p71="go">出発表を作る</button>'+
   '<div role="status" id="p71msg"></div><div id="p71out" hidden></div>'+
   '<details class="p71about"><summary>計算方法と注意点</summary><p>コース内で一番遅い基準タイムに、指定した休みを加え、5秒単位で切り上げます。最終組の出発が次の先頭に重なる場合はさらに延長。全員共通では最も長いサークルに合わせます。</p>'+
   '<p>コース数を指定すると、基準タイムの近い人がまとまるよう人数差1人以内で振り分けます。番号と配置はこの表の中だけの仮案です。実際の休みや追いつきは泳ぐ速さで変わります。現場の状況に合わせて調整してください。</p></details>'+
   '<small>表を閉じると内容は消えます。カウントは別画面で開始します。記録の変更や送信は行いません。</small></div>';
  document.body.append(d);
  const get=id=>d.querySelector('#p71'+id),out=get('out'),status=get('msg');
  let result=null,demo=false,serial=0;
  const val=(k,a,b,label)=>{
   const v=num(get(k).value,a,b);
   if(v===null)throw Error(label+'は'+a+'〜'+b+'の整数で入力してください。');
   return v;
  };
  const name=p=>record?p.lane+'コ'+p.wave+'番':'#'+p.id;
  const group=g=>result.same?g.place+'コース':'仮'+g.place+'コース';
  function view(ix,j){
   const g=result.groups[ix],p=g.list[j],{reps,start,gap}=result;
   const offset=j*gap;
   const seconds=range(reps).map(n=>(start+offset+n*g.cycle)%60);
   const slack=g.cycle*100-p.t;
   const below=p.times.filter(t=>g.cycle*100-t<result.rest*100).length;
   result.pick={seconds,cycle:g.cycle,place:group(g),order:j+1,offset};
   result.personal=[demo?'【見本】':'',labelled,group(g)+' '+(j+1)+'番手　'+clock(g.cycle)+' × '+reps+'本',
    '先頭 '+pad(start)+'秒の出発から '+offset+'秒後','出発秒　'+seconds.map(pad).join(' → ')].filter(Boolean).join('\n');
   const target=get('solo');
   target.innerHTML='<div class="p71top"><span>'+name(p)+' → '+group(g)+'の'+(j+1)+'番手</span><b>'+clock(g.cycle)+' × '+reps+'本</b></div>'+
     '<div class="p71main"><small>最初の出発</small><strong>'+pad(seconds[0])+'<small> 秒</small></strong>'+
     '<span>先頭 '+pad(start)+'秒から<br>＋'+offset+'秒</span></div>'+
     '<div class="p71rail">'+seconds.map((s,i)=>'<span><small>'+(i+1)+'本目</small>'+pad(s)+'</span>').join('')+'</div>'+
     '<p>基準 '+sec(p.t)+'秒　余り '+sec(slack)+'秒</p>'+
     (below?'<p class="p71warn">過去'+p.times.length+'本のうち'+below+'本は、このサークルなら休みが'+result.rest+'秒未満です。</p>':'')+
     '<div class="p71twins">'+button('expand','大きく表示')+button('solo','1人分をコピー')+'</div>'+button('pace72','この選手の出発をカウント　›');
   out.querySelectorAll('[data-place71]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.place71===ix+'-'+j)));
   resetCopy();
  }
  function resetCopy(){
   ++serial;status.textContent='';
   if(get('echo'))get('echo').replaceChildren();
  }
  function reset(){
   out.hidden=true;out.replaceChildren();result=null;resetCopy();
  }
  function make(firstRender=false){
   reset();
   try{
    const list=record?active:parseLines(get('times').value);
    const lanes=val('lanes',record?0:1,max,'コース数'),same=!lanes;
    if(lanes>list.length)throw Error('人数以内のコース数にしてください。');
    const reps=val('reps',1,100,'次の本数'),gap=val('gap',1,60,'時差'),rest=val('rest',0,600,'休み'),start=val('start',0,59,'先頭の出発秒');
    const groups=arrange(list,lanes,rest,gap,get('sync').value==='all',same?'same':'new',get('stat').value);
    result={groups,rest,start,gap,reps,same};
    const header=(demo?'【見本】':'')+(labelled||'次のサークル表')+'　'+list.length+'人';
    const txt=[header,'先頭 '+pad(start)+'秒発 ／ '+gap+'秒間隔 ／ '+reps+'本'];
    const cards=groups.map((g,i)=>{
     const heading=group(g)+'　'+clock(g.cycle)+' × '+reps+'本';
     txt.push('',heading);
     const rows=g.list.map((p,j)=>{
      const at=start+j*gap;
      txt.push(name(p)+' → '+(j+1)+'番手　'+pad(at%60)+'秒発（先頭から＋'+(j*gap)+'秒）');
      return '<button type="button" data-place71="'+i+'-'+j+'"><b>'+name(p)+'</b><span>'+(j+1)+'番手</span><span>'+pad(at%60)+'秒発</span><span>'+sec(g.cycle*100-p.t)+'秒</span></button>';
     }).join('');
     return '<section class="p71lane"><h3>'+heading+'</h3><small>'+(record?'元の位置':'入力番号')+'　→　新しい順・出発秒・基準での余り</small>'+rows+
      (g.limited?'<small>最終組と次の先頭が重ならないよう延長</small>':'')+'</section>';
    }).join('');
    result.team=txt.join('\n');
    out.innerHTML='<div class="p71caption">'+(demo?'見本　':'')+list.length+'人・'+groups.length+'コース　'+(get('stat').value==='slow'?'各自の最遅':'各自の中央値')+'で試算</div>'+
      '<div id="p71solo"></div><div id="p71echo" role="status"></div>'+
      '<div class="p71entry"><b>選手を押すと出発秒を表示</b>'+button('all','全員分をコピー')+'</div>'+cards+
      '<small>コピーする表には氏名・実測タイムを含めません。'+(record?'全員分には元のコース・順番が入ります。':'')+'</small>';
    out.hidden=false;view(0,0);
    if(!firstRender)out.scrollIntoView({block:'start'});
   }catch(e){status.textContent=e.message}
  }
  // 選択した1人の出発秒だけを大きく。計時や元表の内容は変更しない。
  let enlarged=null,number=0,previousScroll=0;
  function expand(){
   if(!result||!result.pick||enlarged)return;
   previousScroll=d.scrollTop;
   enlarged=document.createElement('section');
   enlarged.className='p71wide';
   enlarged.innerHTML='<div class="p71entry"><h2>自分の出発秒</h2>'+button('shrink','一覧へ')+'</div>'+
    '<div class="p71hero" aria-live="polite"></div><div class="p71switch">'+button('prev','‹ 前の本')+button('next','次の本 ›')+'</div>'+
    button('pace72','この本からカウント　›')+'<div class="p71sheet"></div><small>表示はプールの時計の秒針です。本数を押すと開始位置を選べます。</small>';
   number=0;
   d.classList.add('p71zoom');d.append(enlarged);d.scrollTop=0;
   focusNumber(0);
   enlarged.querySelector('[data-p71=shrink]').focus({preventScroll:true});
  }
  function focusNumber(index){
   if(!enlarged||!Number.isInteger(index)||index<0||index>=result.reps)return;
   number=index;
   const {seconds,cycle,place,order,offset}=result.pick,at=Math.floor(index/12)*12;
   enlarged.querySelector('.p71hero').innerHTML='<small>'+(demo?'見本 ・ ':'')+place+'の'+order+'番手　'+clock(cycle)+'サークル</small>'+
    '<b>'+(index+1)+' / '+result.reps+' 本目</b><strong>'+pad(seconds[index])+'<small>秒</small></strong>'+
    '<p>先頭の1本目から '+clock(index*cycle+offset)+'</p><div>'+(index+1<seconds.length?'次は '+pad(seconds[index+1])+'秒':'最後の1本')+'</div>';
   enlarged.querySelector('[data-p71=prev]').disabled=!index;
   enlarged.querySelector('[data-p71=next]').disabled=index===result.reps-1;
   enlarged.querySelector('.p71sheet').innerHTML=seconds.slice(at,at+12).map((s,k)=>
     '<button type="button" data-select71="'+(at+k)+'" aria-pressed="'+(index===at+k)+'"><small>'+(at+k+1)+'本目</small>'+pad(s)+'秒</button>').join('');
  }
  function shrink(){
   enlarged.remove();enlarged=null;d.classList.remove('p71zoom');d.scrollTop=previousScroll;
   d.querySelector('[data-p71=expand]').focus({preventScroll:true});
  }
  d.oncancel=e=>{if(enlarged){e.preventDefault();shrink()}};
  async function copy(text){
   const token=++serial;
   try{
    await navigator.clipboard.writeText(text);
    if(d.open&&token===serial)get('echo').textContent='出発表をコピーしました。';
   }catch{
    if(!d.open||token!==serial)return;
    get('echo').innerHTML='<label>長押しでコピーしてください<textarea readonly rows="4"></textarea></label>';
    const box=get('echo').querySelector('textarea');box.value=text;box.focus();box.select();
   }
  }
  d.oninput=e=>{if(e.target===get('times'))demo=false;reset()};
  d.onchange=e=>{if(e.target.matches('select'))reset()};
  d.onclick=e=>{
   const el=e.target.closest('button');if(!el)return;
   if(el.dataset.p71==='pace72'&&result?.pick){
    const {cycle,place,order,offset}=result.pick;
    window.swim35.fromTable(d,{cycle,place,order,offset,reps:result.reps,index:enlarged?number:0,start:result.start,demo});
    return;
   }
   if(enlarged){
    if(el.dataset.p71==='shrink')shrink();
    else if(el.dataset.p71==='prev')focusNumber(number-1);
    else if(el.dataset.p71==='next')focusNumber(number+1);
    else if(el.dataset.select71)focusNumber(+el.dataset.select71);
    return;
   }
   if(el.dataset.place71&&result){
    const [i,j]=el.dataset.place71.split('-').map(Number);
    view(i,j);get('solo').scrollIntoView({block:'nearest'});return;
   }
   const op=el.dataset.p71;
   if(op==='expand')expand();
   if(op==='close')d.close();
   if(op==='sample'&&!record){
    if(get('times').value.trim()&&!demo&&!confirm('入力したタイムを見本に置き換えますか？'))return;
    get('times').value=sample;get('lanes').value='2';demo=true;make();
   }
   if(op==='go')make();
   if(op==='all'&&result)copy(result.team);
   if(op==='solo'&&result)copy(result.personal);
  };
  const leave=()=>d.close();
  d.onclose=()=>{removeEventListener('hashchange',leave);d.remove()};
  addEventListener('hashchange',leave);
  d.showModal();
  if(record)make(true);
 }
 return {open};
})();

// 反復タイム表。全員の予定出発を100分の1秒の整数で持つ。名簿は出席者の呼び出しにだけ使う。
window.swim42=(()=>{
 const css='<style>'+
 '#swim42{color-scheme:light;box-sizing:border-box;width:min(100%,560px);max-width:100%;max-height:97vh;max-height:97dvh;overscroll-behavior:contain;overflow-y:auto;background:#f0f5f7;color:#123143;border:0;border-radius:18px;padding:0;margin:auto;font-size:15px;line-height:1.45;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}#swim42::backdrop{background:#00182ec2}'+
 '#swim42 *{box-sizing:border-box;min-width:0}#swim42 [hidden]{display:none!important}#swim42 .pad42{display:grid;gap:10px;padding:12px}#swim42 :is(h2,h3,p,small){margin:0;color:inherit;font-size:inherit;line-height:1.42}#swim42 h2{font-size:19px}#swim42 h3{font-size:16px}#swim42 p{font-size:14px}#swim42 small{font-size:12px;color:#465e70;display:block}'+
 '#swim42 :is(button,input,select){border:1px solid #bfced8;border-radius:11px;padding:7px 9px;min-height:43px;margin:0;background:white;color:inherit;font:inherit;line-height:1.35;max-width:100%}#swim42 :is(input,select){width:100%;display:block;font-size:16px}#swim42 button{font-weight:bold;cursor:pointer;touch-action:manipulation}#swim42 button:disabled{opacity:.48;cursor:default}#swim42 button.go42,#swim42 [aria-pressed=true]{background:#006856;color:white;border:0}#swim42 button.go42{width:100%;min-height:48px;font-size:16px}#swim42 label{display:grid;gap:3px;font-size:13px;margin:0;color:inherit}#swim42 label.ck42{display:flex;align-items:center;gap:7px;cursor:pointer}#swim42 input[type=checkbox]{width:21px;height:21px;min-height:0;accent-color:#006856}'+
 '#swim42 .box42{display:grid;gap:8px;background:white;border-radius:14px;border:1px solid #d9e3e7;padding:10px}#swim42 .two42{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#swim42 .line42{display:flex;align-items:center;justify-content:space-between;gap:6px}#swim42 .dock42{display:grid;gap:6px;position:sticky;bottom:0;background:#f0f5f7;padding:5px 0 max(5px,env(safe-area-inset-bottom))}#swim42 [role=status]{font-size:13px;font-weight:600;color:#744100}#swim42 [role=status]:empty{display:none}#swim42 summary{cursor:pointer;font-size:14px;font-weight:700;padding:6px 0}#swim42 .row42{display:grid;grid-template-columns:1fr 86px 43px;gap:5px;align-items:center;padding:4px 0}'+
 '#swim42 .ink42{padding:12px;border-radius:15px;background:#0e3048;color:white;display:grid;gap:3px}#swim42 .ink42 b{color:#a1f7db;font-size:23px}#swim42 .ink42 small{color:#daeaf6}#swim42 .ink42.hit42{background:#005e54}#swim42 .ink42 strong{font-size:18px}#swim42 .pad42.live42{padding:9px;gap:7px}#swim42 .live42 .ink42{padding:9px}#swim42 .ink42 .line42 b{font:700 29px/1.15 ui-monospace,monospace;white-space:nowrap}'+
 '#swim42 .tap42{display:grid;gap:3px;text-align:left;border-bottom-width:3px;border-color:#bfd1dc;min-height:78px;padding:8px;user-select:none;-webkit-touch-callout:none}#swim42 .tap42>*{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#swim42 .tap42 strong{font-size:17px;color:#006957}#swim42 .tap42:active,#swim42 .tap42.rest42{background:#d9f4e9;border-color:#89d6be}#swim42 .tap42.wait42{background:#e5edf3}#swim42 .tap42.ask42{background:#fff0bf;border-color:#ebc775}#swim42 .taps42{display:grid;gap:6px;grid-template-columns:repeat(2,minmax(0,1fr))}#swim42 .taps42.many42{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}#swim42 .many42 .tap42{gap:0;min-height:58px;padding:3px 5px;font-size:13px}#swim42 .many42 .tap42 strong{font-size:14px}#swim42 .many42 .tap42 small{font-size:11px}'+
 '#swim42 .hold42{background:#fff2ce;padding:9px;border-radius:12px;display:grid;gap:4px;color:#5c3705}#swim42 .strip42{display:flex;gap:6px}#swim42 .strip42>*{flex:1;padding:6px 2px;font-size:13px}#swim42 .record42{display:grid;gap:5px;width:100%;text-align:left}#swim42 .record42 small{font-weight:400}#swim42 table{table-layout:fixed;border-collapse:collapse;width:100%;font-size:13px;color:inherit;margin:0}#swim42 th,#swim42 td{background:none;text-align:right;border:0;border-bottom:1px solid #e2e9ee;font:inherit;padding:6px 0;color:inherit}#swim42 th:first-child,#swim42 td:first-child{text-align:left;width:16%}#swim42 .good42{color:#006957;font-weight:700}#swim42 .graph42{display:flex;gap:4px;align-items:end;height:68px;border-bottom:1px solid #b2c8cf}#swim42 .graph42 span{flex:1;background:#127c73;border-radius:4px 4px 0 0}'+
 '@media(max-width:360px),(max-height:700px){#swim42 .pad42{padding:8px;gap:7px}#swim42 button{font-size:13px;padding:5px}#swim42 .box42{padding:8px}#swim42 .tap42{min-height:68px;padding:6px}#swim42 .tap42 strong{font-size:15px}#swim42 .many42 .tap42{font-size:12px;min-height:54px;padding:3px}#swim42 .many42 .tap42 strong{font-size:12px}#swim42 .many42 .tap42 small{font-size:10px}#swim42 .ink42 .line42 b{font-size:25px}#swim42 table{font-size:12px}}'+
 '#swim42 .live42 #x42hud{position:sticky;top:0;z-index:1}#swim42 .many42.four42{grid-template-columns:repeat(4,minmax(0,1fr))}#swim42 .many42.four42 .tap42{padding-inline:2px}#swim42 .many42.four42 .tap42 small{font-size:10px}#swim42 .tap42:focus-visible{outline:3px solid #057bba;outline-offset:1px}'+
 '</style>';
 const span=n=>Array.from({length:n},(_,i)=>i);
 const attr=s=>esc(String(s));
 const btn=(op,t,c='',disabled=false)=>'<button type="button" class="'+c+'" data-x42="'+op+'"'+(disabled?' disabled':'')+'>'+t+'</button>';
 const field=(k,l,v,ph='')=>'<label>'+l+'<input type="text" id="x42'+k+'" maxlength="10" inputmode="decimal" autocomplete="off" value="'+attr(v)+'" placeholder="'+ph+'"></label>';
 const sel=(k,l,a,v)=>'<label>'+l+'<select id="x42'+k+'">'+a.map(([n,t])=>'<option value="'+attr(n)+'"'+(String(n)===String(v)?' selected':'')+'>'+attr(t)+'</option>').join('')+'</select></label>';
 const num=(k,l,a,v)=>sel(k,l,a.map(n=>[n,n]),v);
 const parse=v=>{
  const t=String(v).normalize('NFKC').trim(),a=t.match(/^(\d{1,3}):([0-5]\d)(?:\.(\d{1,2}))?$/),b=t.match(/^(\d{1,4})(?:\.(\d{1,2}))?$/);
  return a?(+a[1]*60+ +a[2])*100+ +(a[3]||'').padEnd(2,'0'):b?+b[1]*100+ +(b[2]||'').padEnd(2,'0'):NaN;
 };
 const fmt=t=>Number.isFinite(t)?swT(t/100):'—';
 const diff=t=>Number.isFinite(t)?(t>0?'＋':t<0?'−':'')+(Math.abs(t)/100).toFixed(2):'—';
 const valid=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 const avg=a=>a.length?Math.round(a.reduce((s,v)=>s+v,0)/a.length):null;
 const row=(t,v)=>'<div class="line42"><span>'+t+'</span><b>'+v+'</b></div>';
 const head=t=>'<div class="line42"><h2>'+t+'</h2>'+btn('close','閉じる')+'</div>';
 const status='<div id="x42msg" role="status"></div>';
 const title=r=>r.d+'m '+SWST[r.s]+' ・ '+r.n+'本 × '+r.sets+'セット';
 const rep=(r,j)=>r.sets===1?(j+1)+'本目':(1+Math.floor(j/r.n))+'セット '+(j%r.n+1)+'本目';
 const label=p=>p.lane+'コ'+p.wave+'番';
 const mark=(r,p,j)=>r.starts[j]+(p.wave-1)*r.gap;
 const metric=(r,p,j)=>{
  const t=p.a[j];if(!Number.isFinite(t))return null;
  return {goal:p.goal?t-p.goal:null,rest:j+1<r.total?r.starts[j+1]-r.starts[j]-t:null};
 };
 // 本人用の出力は、先にこの人の計時と共通の練習条件だけを取り出してから作る。
 function one47(r,p,prior){
  const solo=q=>q.a.slice(0,q.seen).map((t,i)=>({t,manual:!!q.manual[i]}));
  const previous=prior&&prior.ps.find(q=>q.id===p.id);
  const match=!!previous&&prior.starts.length===r.starts.length&&r.starts.every((x,j)=>x===prior.starts[j]);
  return {d:r.d,s:r.s,pool:r.pool,c:r.c,n:r.n,sets:r.sets,total:r.total,goal:p.goal,
   rows:solo(p),stopped:!!r.interrupted,added:r.starts.map((v,i)=>i>0?v-r.starts[i-1]-r.c-(i%r.n?0:r.extra):0),
   before:match?solo(previous):null,different:!!prior&&!match};
 }
 const sec47=v=>Number.isFinite(v)?diff(v)+'秒':'—';
 const cent47=t=>(t/100).toFixed(2);
 const number47=(r,i)=>r.sets===1?String(i+1):1+Math.floor(i/r.n)+'-'+(i%r.n+1);
 const key47=r=>r.d+'m '+SWST[r.s]+' ／ '+r.pool+'mプール';
 const desc47=(r,x)=>x.ignored?'修正除外':x.t==='-'?'休み':x.t===null?'欠測':fmt(x.t);
 const sigma47=a=>{if(a.length<2)return null;const m=a.reduce((n,x)=>n+x,0)/a.length;return Math.round(Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/a.length))};
 const meanDelta47=a=>{
  if(!a.length)return null;
  const m=a.reduce((v,z)=>v+z,0)/a.length;
  return Math.sign(m)*Math.round(Math.abs(m));
 };
 function analyze47(r,o){
  const count=r.rows.length;
  const validTime=x=>!!x&&Number.isFinite(x.t)&&(o.manual||!x.manual);
  const rows=span(count).slice(o.first,o.last+1).map(i=>{
   const source=r.rows[i],t=source.t,ok=validTime(source);
   return {i,t,manual:source.manual,ok,ignored:source.manual&&!o.manual&&Number.isFinite(t),
    prev:ok&&o.prior&&validTime(r.before?.[i])?t-r.before[i].t:null};
  });
  const actual=rows.filter(x=>x.ok),values=actual.map(x=>x.t).sort((a,b)=>a-b),n=values.length;
  if(!n)return null;
  const middle=avg([values[Math.floor((n-1)/2)],values[Math.floor(n/2)]]);
  const ref=o.basis==='aim'?r.goal:o.basis==='quick'?values[0]:o.basis==='custom'?o.time:middle;
  const label={mid:'中央値',aim:'入力目標',quick:'最速',custom:'指定タイム'}[o.basis];
  const bands=[0,0,0],byIndex=new Map(rows.map(x=>[x.i,x]));
  const halves=[],sets=[],prior=[],vs=span(r.sets).map(()=>[]);
  const groups=span(r.sets).map(()=>[]);
  let streak=0,longest=0,end=null,drop=null,gain=null,total=0;
  rows.forEach((x,j)=>{
   groups[Math.floor(x.i/r.n)].push(x);
   if(!x.ok){streak=0;return}
   total+=x.t;
   const last=rows[j-1],connected=last?.ok&&x.i%r.n&&!r.added[x.i];
   if(!connected)streak=0;
   x.delta=x.t-ref;x.band=x.delta < -o.band?0:x.delta>o.band?2:1;bands[x.band]++;
   if(connected){
    x.swing=x.t-last.t;
    if(x.swing>0&&(!drop||x.swing>drop.swing))drop=x;
    if(x.swing<0&&(!gain||x.swing<gain.swing))gain=x;
   }
   streak=x.band===1?streak+1:0;
   if(streak>longest){longest=streak;end=x.i}
   if(x.prev!==null)prior.push(x.prev);
   const other=byIndex.get(x.i-r.n);
   if(other?.ok){
    x.setChange=x.t-other.t;sets.push(x.setChange);vs[Math.floor(x.i/r.n)].push(x.setChange);
   }
  });
  // 前後を同じ組数で比較。セット境界をまたがず、奇数本なら中央を除く。
  const perSet=groups.map((g,i)=>{
   if(!g.length)return null;
   const pairs=[];
   for(let h=0;h<Math.floor(g.length/2);h++){
    const a=g[h],b=g[g.length-1-h];
    if(a.ok&&b.ok){pairs.push([a,b]);halves.push([a,b])}
   }
   const v=g.filter(x=>x.ok);
   return {i,n:v.length,fit:v.filter(x=>x.band===1).length,size:g.length,pairs,vs:vs[i]};
  }).filter(Boolean);
  const split=xs=>meanDelta47(xs.map(([a,b])=>b.t-a.t));
  const range=number47(r,o.first)+' 〜 '+number47(r,o.last);
  return {rows,n,values,ref,middle,label,bands,perSet,halves,front:avg(halves.map(z=>z[0].t)),back:avg(halves.map(z=>z[1].t)),drift:split(halves),split,
   range,longest,end,drop,gain,prior,sets,delta:meanDelta47(prior),total,mean:avg(values),spread:sigma47(values),
   speed:Math.round(100*total/(r.d*n)),abs:avg(actual.map(x=>Math.abs(x.delta))),
   manual:rows.filter(x=>x.manual).length,excluded:rows.filter(x=>x.ignored).length,
   blanks:rows.filter(x=>x.t===null).length,rest:rows.filter(x=>x.t==='-').length,
   extended:rows.filter(x=>x.i>o.first&&r.added[x.i]).length};
 }
 const band47=['速い側','範囲内','遅い側'];
 const colors47=['#0f5385','#087455','#9b471a'];
 const trend47=(r,a)=>a.longest?a.longest+'本連続　'+number47(r,a.end+1-a.longest)+' 〜 '+number47(r,a.end):'範囲内は0本';
 const swing47=(r,x)=>x?number47(r,x.i-1)+' → '+number47(r,x.i)+'　'+sec47(x.swing):'該当なし';
 const notes47=['一言なし','そろった本のリズムを振り返ろう','前半と後半の感覚を比べてみよう','出発から最初の数かきに注目しよう','各セットの入り方を確認しよう','今回の手応えを一言で残そう'];
 function text47(r,a,o){
  const lines=['水泳　反復レポート',key47(r),'サークル '+fmt(r.c)+' ／ '+r.n+'本 × '+r.sets+'セット',
   '対象 '+a.range+'　計時 '+a.n+'本（'+a.n*r.d+'m）','休み '+a.rest+'本　欠測 '+a.blanks+'本　修正値の除外 '+a.excluded+'本',
   '中央値 '+fmt(a.middle)+'　100m換算 '+fmt(a.speed),'平均 '+fmt(a.mean)+'　標準偏差 '+(a.spread===null?'—':cent47(a.spread)+'秒'),
   '基準 '+a.label+' '+fmt(a.ref)+' ±'+cent47(o.band)+'秒',a.bands.map((v,i)=>band47[i]+' '+v+'本').join('　'),
   trend47(r,a),'前後差 '+sec47(a.drift)+'（'+a.halves.length+'組）',
   '連続する2本の最大の遅れ　'+swing47(r,a.drop),'連続する2本の最大の短縮　'+swing47(r,a.gain)];
  if(o.prior&&a.prior.length)lines.push('前回の同じ本との差 '+sec47(a.delta)+'（'+a.prior.length+'組）');
  if(o.note)lines.push(notes47[o.note]);
  if(o.table)lines.push('本　タイム　基準差（秒）',...a.rows.map(x=>number47(r,x.i)+'　'+desc47(r,x)+(x.manual?'*':'')+(x.ok?'　'+diff(x.delta):'')));
  lines.push('手動計時・予定出発が基準。＋は遅く、−は速い。'+(r.sets>1?'番号はセット-本。':'')+(a.manual?'手修正あり（*）。':'')+(a.extended?'出発の延長あり。':'')+(r.stopped?'途中で中断。':''));
  return lines.join('\n');
 }
 // 同じグラフを画面と本人向けの保存画像に描く。横軸は計測順、上ほど速い。
 function chart47(ctx,r,a,o,w,h,focus=-1){
  const x=ctx,gap=20,side=120,left=side+gap,len=w-left-gap;
  const floor=Math.max(0,a.ref-o.band);
  const rawLo=Math.min(floor,a.values[0]),rawHi=Math.max(a.ref+o.band,a.values.at(-1));
  const pad=Math.max(5,Math.ceil((rawHi-rawLo)*.15)),lo=rawLo-pad,hi=rawHi+pad;
  const y=t=>22+(t-lo)/(hi-lo)*(h-82),step=len/a.rows.length,xx=i=>left+(i+.5)*step;
  const line=(l,t,rx,ry,color,b=3)=>{x.strokeStyle=color;x.lineWidth=b;x.beginPath();x.moveTo(l,t);x.lineTo(rx,ry);x.stroke()};
  const say=(s,l,t,color='#345766',size=26,max=130)=>{
   x.fillStyle=color;x.font='700 '+size+'px Arial,"Yu Gothic UI",sans-serif';x.fillText(s,l,t,max);
  };
  x.save();x.textAlign='center';x.textBaseline='middle';
  x.fillStyle='#eff6f8';x.fillRect(left,8,len,h-55);
  x.fillStyle='#bceedd';x.fillRect(left,y(floor),len,y(a.ref+o.band)-y(floor));
  x.setLineDash([9,7]);line(left,y(a.ref),left+len,y(a.ref),'#278670');x.setLineDash([]);
  const top=y(rawLo),bottom=y(rawHi),at=y(a.ref);
  if(at-top>39)say(fmt(rawLo),side/2,top,'#225379',25,side);
  if(bottom-at>39)say(fmt(rawHi),side/2,bottom,'#994c20',25,side);
  say(fmt(a.ref),side/2,at,'#075244',26,side);
  a.rows.forEach((row,i)=>{
   const u=xx(i),prev=a.rows[i-1];
   if(i>0&&(row.i%r.n===0||r.added[row.i])){
    x.setLineDash([7,5]);line(u-step/2,8,u-step/2,h-47,'#63899f',2);x.setLineDash([]);
   }
   if(row.ok&&prev?.ok&&row.i%r.n&&!r.added[row.i])line(xx(i-1),y(prev.t),u,y(row.t),'#527884',4);
  });
  a.rows.forEach((row,i)=>{
   const u=xx(i),v=row.ok?y(row.t):h-65;
   if(focus===row.i){
    line(u,9,u,h-47,'#142c47',3);
    x.strokeStyle='#142c47';x.lineWidth=3;x.beginPath();x.arc(u,v,17,0,Math.PI*2);x.stroke();
   }
   if(row.ok){
    const rad=Math.min(10,step*.36);
    x.fillStyle=colors47[row.band];
    x.beginPath();x.arc(u,v,rad,0,Math.PI*2);x.fill();
    if(row.manual){x.strokeStyle='white';x.lineWidth=2;x.stroke()}
   }else say(row.ignored?'除':row.t==='-'?'休':'×',u,v,'#775350',23,Math.min(48,step));
   const period=Math.ceil(73/step);
   if(a.rows.length<=10||!(i%period)&&(i===a.rows.length-1||a.rows.length-1-i>=period)||i===a.rows.length-1){
    say(number47(r,row.i),Math.min(w-35,u),h-21,'#335266',24,Math.min(69,step*period));
   }
  });x.restore();
 }
 function card47(c,r,a,o){
  const h=o.table?Math.ceil(a.rows.length/4)*68+1480:1440;
  c.width=1080;c.height=h;
  const x=c.getContext('2d',{alpha:false}),dark='#0a2c40',teal='#076655',light='#e9f2f2';
  const box=(l,t,w,h,v)=>{x.fillStyle=v;x.fillRect(l,t,w,h)};
  const say=(v,l,t,size,color=dark,max=970,weight=700)=>{
   x.textAlign='left';x.fillStyle=color;x.font=weight+' '+size+'px Arial,"Yu Gothic UI","Hiragino Sans",sans-serif';
   x.fillText(String(v),l,t,max);
  };
  box(0,0,c.width,h,light);box(0,0,1080,280,dark);
  for(let i=0;i<14;i++){
   x.beginPath();x.strokeStyle=i%3?'#78e1df42':'#7ee9e875';x.lineWidth=4;
   for(let j=780;j<1120;j+=5)x.lineTo(j,i*12+80+Math.sin(j*.019+i*.12)*34-(j-680)*.26);
   x.stroke();
  }
  say('SWIM   /   REPEATS',50,69,36,'#a0eed5');
  say(key47(r),48,151,60,'white',828);
  say('サークル '+fmt(r.c)+'     '+r.n+'本 × '+r.sets+'セット     対象 '+a.range,51,229,34,'#e0f3f9');
  const stats=[['計時した距離',a.n*r.d+'m'],['中央値',fmt(a.middle)],['100m換算',fmt(a.speed)]];
  stats.forEach(([k,v],i)=>{
   const l=45+i*335;say(k,l,346,32,teal);
   say(v,l-2,425,61,dark,300);
  });
  box(40,474,1000,536,'white');
  say(a.label+' '+fmt(a.ref)+' ±'+cent47(o.band)+'秒',66,536,39,teal,674);
  say('上ほど速い',819,536,30,dark,190);
  x.save();x.translate(57,562);chart47(x,r,a,o,959,292);x.restore();
  a.bands.forEach((v,i)=>{
   const l=68+i*320;
   box(l,880,295,10,'#e2ecef');box(l,880,295*v/a.n,10,colors47[i]);
   say(band47[i]+'   '+v+'本',l,962,42,colors47[i],292);
  });
  say('範囲内    '+trend47(r,a),47,1086,39);
  say('前後差    '+sec47(a.drift)+'（対になる'+a.halves.length+'組）',47,1148,37);
  say(o.prior&&a.prior.length?'前回の同じ本との差    '+sec47(a.delta)+'（'+a.prior.length+'組）':'ばらつき（標準偏差）   '+(a.spread===null?'—':cent47(a.spread)+'秒'),47,1207,35);
  if(o.note)say(notes47[o.note],47,1270,37,teal);
  else say('実測 '+a.n+'本　休み '+a.rest+'本　欠測 '+a.blanks+'本　除外 '+a.excluded+'本',47,1270,33,teal);
  if(o.table){
   say((r.sets>1?'セット-本':'本')+'　タイム　　* 手修正',47,1340,31);
   a.rows.forEach((v,i)=>{
    const l=44+i%4*249,t=1364+Math.floor(i/4)*68;
    box(l,t,239,60,'white');
    say(number47(r,v.i),l+8,t+40,26,'#526d79',60);
    say(desc47(r,v)+(v.manual?'*':''),l+74,t+41,30,v.ok?colors47[v.band]:'#805736',155);
   });
  }
  box(0,h-111,1080,111,dark);
  say('手動計時・予定出発基準　＋は遅く、−は速い　'+(r.stopped?'途中中断':'')+(a.extended?' 出発延長あり':''),39,h-66,28,'white',995);
  say('対象 '+a.rows.length+'本　休み '+a.rest+'　欠測 '+a.blanks+'　修正あり '+a.manual+'　除外 '+a.excluded,39,h-24,28,'#bceede',995);
 }
 const style47=`<style>
 #swim42 .ath47{display:grid;gap:10px;padding:0 1px}
 #swim42 .ath47 .flag47{display:flex;flex-wrap:wrap;gap:4px;font-size:12px;font-weight:bold}
 #swim42 .ath47 .flag47 span{background:#e1f0ec;color:#225d58;padding:4px 9px;border-radius:99px}
 #swim42 .ath47 .hero47{display:grid;gap:4px;border-radius:15px;background:linear-gradient(127deg,#092d40,#075059);color:#fff;padding:14px}
 #swim42 .ath47 .hero47 small{color:#c3e9ee}
 #swim42 .ath47 .hero47 strong{font-size:24px;color:#a8f5db;letter-spacing:.01em}
 #swim42 .ath47 #x42graph47{display:block;width:100%;height:auto;cursor:crosshair;touch-action:pan-y}
 #swim42 .ath47 #x42png47{display:block;width:100%;height:auto;border:1px solid #bfd4d7;border-radius:10px}
 #swim42 .ath47 .third47{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
 #swim42 .ath47 .third47 span{display:block;padding:7px 5px;background:#f1f5f7;border-radius:9px;text-align:center;line-height:1.45;font-weight:bold;font-size:12px}
 #swim42 .ath47 .third47 b{display:block;font-size:18px}
 #swim42 .ath47 .strip47{display:flex;overflow:hidden;height:9px;border-radius:99px}
 #swim42 .ath47 .row47{display:grid;grid-template-columns:46px minmax(0,1fr) 46px;gap:4px}
 #swim42 .ath47 .bar47{font-size:13px;display:flex;align-items:center;justify-content:space-between;gap:6px;background:#eaf2f6;border-radius:8px;padding:9px}
 #swim42 .ath47 details summary{font-size:15px}
 #swim42 .ath47 details>div{display:grid;gap:8px}
 #swim42 .ath47 .go42{background:#006956}
 #swim42 .ath47 .spot47{color:#095c58;font-weight:bold}
 #swim42 .ath47 .row42{grid-template-columns:1fr 1fr 1fr;font-size:13px}
 #swim42 .ath47 .jump47{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;text-align:left;font-size:13px;gap:4px}
 #swim42 .ath47 pre{white-space:pre-wrap;overflow-wrap:anywhere;font-family:inherit;font-size:14px;line-height:1.6;color:#193949;background:white;margin:0;padding:10px;user-select:text}
 #swim42 .ath47 label.ck42{min-height:37px}
 #swim42 .ath47 .dock42{box-shadow:0 -6px 8px #f0f5f7;margin-top:-4px;padding-top:7px}
 #swim42 .ath47 .flag47 .warn47{color:#754105;background:#fff1d2}
 #swim42 .ath47 :is(button,input,select):focus-visible{outline:3px solid #1880af;outline-offset:1px}
 </style>`;
 function report47(host,r,back,exported,fileIndex){
  const get=k=>host.querySelector('#x42'+k+'47'),piece=(id,t,more='')=>'<button id="x42'+id+'47" type="button" '+more+'>'+t+'</button>';
  const ck=(id,t,yes=false)=>'<label class="ck42"><input id="x42'+id+'47" type="checkbox" '+(yes?'checked':'')+'>'+t+'</label>';
  const fold=(id,t,h)=>'<details class="box42" id="x42'+id+'47"><summary>'+t+'</summary><div>'+h+'</div></details>';
  const nums=span(r.rows.length).map(i=>[i,rep(r,i)]);
  const scopes=[['all','全体　'+nums.length+'本'],...span(r.sets).filter(i=>r.sets>1&&i*r.n<nums.length).map(i=>[i,(i+1)+'セット目']),['part','本を指定']];
  const bases=[['mid','中央値'],['quick','最速'],...(r.goal?[['aim','入力目標']]:[]),['custom','指定する']];
  const out=h=>'<div id="x42'+h+'47"></div>';
  host.innerHTML=style47+`<div class="ath47">
   <div class="line42"><h2>本人用レポート</h2>${piece('Back','‹ 計時表へ')}</div>
   <small>この1人の参考タイムです。名前・コース・他の選手の結果は入りません。</small>
   <div id="x42Edit47" class="ath47">
    <div class="two42">${sel('Range47','表示する範囲',scopes,'all')}${sel('Basis47','タイムの基準',bases,'mid')}</div>
    <div class="two42" id="x42Part47" hidden>${sel('First47','最初',nums,0)}${sel('Last47','最後',nums,nums.length-1)}</div>
    <div id="x42Custom47" hidden>${field('Time47','比べたいタイム（秒または分:秒）','','例　34.50')}</div>
    <div id="x42Alert47" class="hold42" role="status" hidden></div>
    <div id="x42Results47" class="ath47">
     <div id="x42Hero47" class="hero47"></div>
     <div class="box42"><div class="line42"><h3>ペースの分布</h3><small>上ほど速い</small></div>
      <div id="x42Axis47" class="spot47"></div>
      <canvas width="940" height="300" id="x42graph47" aria-label="計時順のグラフ。下の選択欄から各本を確認できます"></canvas>
      ${out('Bands')}
      <small>緑の帯は基準の範囲。点を押すか、本を選んで確認。休・×・除は休み、欠測、修正値の除外です。</small>
      <div class="row47">${piece('Prev','‹','aria-label="前の本"')}<select id="x42Rep47" aria-label="確認する本"></select>${piece('Next','›','aria-label="次の本"')}</div>
      ${out('Point')}
     </div>
    </div>
    ${fold('Filter','許容する秒数・修正値・前回との比較',
      field('Band47','基準の前後それぞれ何秒まで（0.01〜60秒）','0.50')+ck('Manual','手修正したタイムも含める',true)+
      (r.before?ck('Prior','前回の同じ本と比較する')+'<small>同じ名簿の選手・練習条件・出発間隔で両方を計時した本だけを比べます。名前は入りません。</small>':
       '<small>'+(r.different?'前回と延長が違うため比較しません。':'この画面内に、同じ名簿の選手・同じ練習条件の前回がある場合のみ比較できます。番号のみの計時は比較しません。')+'</small>')+
      piece('Reset','表示条件を戻す'))}
    <div class="ath47" id="x42Insights47">
     <div class="box42"><h3>リズムを振り返る</h3>${out('Runs')}</div>
     ${fold('Compare','前半と後半・セットの違い',out('Pairs'))}
     ${fold('More','ばらつきと100m換算',out('Stats'))}
    </div>
    <div class="dock42">${piece('Show','保存・コピー用に確認','class="go42"')}</div>
   </div>
   <div id="x42Ready47" class="ath47" hidden>
    <div class="box42">
     ${sel('Note47','本人への一言',notes47.map((t,i)=>[i,t]),0)}
     ${ck('Table','各本のタイム一覧も入れる')}
     <small>画像にはグラフが入ります。本人には保存画像か文章を渡してください。計時表に戻ると名前が表示されます。自動送信しません。</small>
    </div>
    <canvas id="x42png47" aria-label="保存する本人用画像"></canvas>
    ${fold('CopyView','コピーする文章を確認','<pre id="x42Text47"></pre>')}
    <div class="dock42"><div id="x42Done47" role="status"></div><div class="two42">${piece('Copy','文章をコピー')}${piece('Save','画像を保存','class="go42"')}</div>${piece('Return','分析に戻る')}</div>
   </div>
  </div>`;
  const val=k=>get(k).value,check=k=>!!get(k)?.checked;
  const option=()=>{
   const v=val('Range'),max=nums.length-1;
   const first=v==='all'?0:v==='part'?+val('First'):+v*r.n;
   const last=v==='all'?max:v==='part'?+val('Last'):Math.min(max,first+r.n-1);
   return {first,last,basis:val('Basis'),time:parse(val('Time')),band:parse(val('Band')),manual:check('Manual'),prior:check('Prior'),note:+val('Note'),table:check('Table')};
  };
  let a=null,o=null,index=0;
  function cursor(next){
   if(!a)return;
   index=Math.max(o.first,Math.min(next,o.last));
   get('Rep').value=index;
   get('Prev').disabled=index===o.first;get('Next').disabled=index===o.last;
   const c=get('graph'),ctx=c.getContext('2d');
   ctx.clearRect(0,0,c.width,c.height);chart47(ctx,r,a,o,c.width,c.height,index);
   const x=a.rows[index-o.first];
   get('Point').innerHTML='<div class="bar47"><b>'+desc47(r,x)+(x.manual?' *':'')+'</b><span>'+(x.ok?'基準差 '+sec47(x.delta):'集計の対象外')+'</span></div>'+
    '<small>'+[x.manual?'手修正あり':'',r.added[index]?'出発延長 ＋'+cent47(r.added[index])+'秒':'',Number.isFinite(x.swing)?'直前との差 '+sec47(x.swing):'',Number.isFinite(x.setChange)?'前セットの同じ本との差 '+sec47(x.setChange):'',Number.isFinite(x.prev)?'前回との差 '+sec47(x.prev):''].filter(Boolean).join(' ・ ')+'</small>';
  }
  function refresh(){
   o=option();get('Part').hidden=val('Range')!=='part';get('Custom').hidden=o.basis!=='custom';
   let error=o.first>o.last?'最後の本を最初の本以降にしてください。':!valid(o.band,1,6000)?'許容幅は0.01〜60秒で入力してください。':
    o.basis==='custom'&&!valid(o.time,1,720000)?'比べたいタイムを0.01〜7200秒で入力してください。':'';
   a=error?null:analyze47(r,o);
   if(!a&&!error)error='この条件に計測タイムがありません。範囲や手修正の選択を見直してください。';
   get('Results').hidden=get('Insights').hidden=!a;get('Show').disabled=!a;
   get('Alert').hidden=!!a;get('Alert').textContent=error;
   if(!a)return;
   get('Hero').innerHTML='<small>'+key47(r)+' ・ サークル '+fmt(r.c)+'</small><strong>中央値 '+fmt(a.middle)+'</strong>'+
    '<b>'+a.n+'本 ・ '+a.n*r.d+'m　平均 '+fmt(a.mean)+'</b><small>休み '+a.rest+' ／ 欠測 '+a.blanks+' ／ 除外 '+a.excluded+
    (r.stopped?' ・ 途中中断':'')+(a.extended?' ・ 延長あり':'')+'</small>';
   get('Axis').textContent=a.label+' '+fmt(a.ref)+' ±'+cent47(o.band)+'秒';
   get('Bands').innerHTML='<div class="strip47">'+a.bands.map((v,i)=>'<i style="background:'+colors47[i]+';width:'+100*v/a.n+'%"></i>').join('')+'</div>'+
    '<div class="third47">'+a.bands.map((v,i)=>'<span style="color:'+colors47[i]+'">'+band47[i]+'<b>'+v+'本</b></span>').join('')+'</div>';
   get('Rep').replaceChildren(...a.rows.map(x=>new Option(rep(r,x.i),x.i)));
   cursor(index);
   const jump=(x,l)=>x?'<button class="jump47" data-find47="'+x.i+'" type="button"><span>'+l+'</span><b>'+swing47(r,x)+' ›</b></button>':'';
   get('Runs').innerHTML='<p>範囲内の最長</p><h3 class="spot47">'+trend47(r,a)+'</h3><div style="display:grid;gap:6px;margin:6px 0">'+jump(a.drop,'最大の遅れ')+jump(a.gain,'最大の短縮')+'</div>'+
     '<small>同じセットの連続した本を比較。休み・欠測・除外・出発延長をまたぎません。＋は遅く、−は速い方向です。</small>';
   get('Pairs').innerHTML='<h3>後半 − 前半　'+sec47(a.drift)+'</h3>'+
    (a.halves.length?row('前半平均　'+a.halves.length+'本',fmt(a.front))+row('後半平均　'+a.halves.length+'本',fmt(a.back)):'<small>対になる記録がありません。</small>')+
    '<small>選択した範囲をセットごとに端から対にし、前後とも計時した組だけの差を平均します。奇数本の中央は除きます。延長がある場合は条件が異なります。</small>'+
    a.perSet.map(s=>'<div class="box42"><b>'+ (s.i+1)+'セット目 ・ '+s.n+' / '+s.size+'本を計時</b>'+row('範囲内',s.fit+'本')+row('前後差 '+s.pairs.length+'組',sec47(a.split(s.pairs)))+
     (s.vs.length?row('前セットとの差 '+s.vs.length+'組',sec47(meanDelta47(s.vs))):'')+'</div>').join('')+
    (a.sets.length?'<small>前セットとはセット内の同じ本番号で両方を計時した本を比べます。</small>':'');
   get('Stats').innerHTML=row('100m換算',fmt(a.speed))+row('基準とのずれの平均',cent47(a.abs)+'秒')+row('標準偏差',a.spread===null?'—':cent47(a.spread)+'秒')+
    '<small>換算は選んだタイムの平均を距離比で計算。タイム予測ではありません。ずれは絶対値の平均、標準偏差は計測本数で割り2本以上で表示します。</small>';
   if(o.prior)get('Runs').insertAdjacentHTML('beforeend','<p class="spot47">前回との差　'+sec47(a.delta)+'（'+a.prior.length+'組）</p>');
  }
  function previewCard(){
   if(!a)return;
   o=option();
   card47(get('png'),r,a,o);
   get('Text').textContent=text47(r,a,o);
   get('Done').textContent='';
  }
  get('Back').onclick=e=>{e.stopPropagation();back()};
  get('Prev').onclick=()=>cursor(index-1);get('Next').onclick=()=>cursor(index+1);
  get('Rep').onchange=()=>cursor(+val('Rep'));
  get('graph').onclick=e=>{
   if(!a)return;
   const c=get('graph'),b=c.getBoundingClientRect();
   const f=((e.clientX-b.left)*c.width/b.width-140)/(c.width-160);
   cursor(o.first+Math.floor(f*a.rows.length));
  };
  get('Runs').onclick=e=>{
   const button=e.target.closest('[data-find47]');
   if(!button)return;
   cursor(+button.dataset.find47);get('graph').scrollIntoView({block:'center'});
  };
  for(const k of ['Range','First','Last','Basis','Prior','Manual'])if(get(k))get(k).onchange=refresh;
  for(const k of ['Time','Band'])get(k).oninput=refresh;
  get('Reset').onclick=()=>{
   get('Range').value='all';get('Basis').value='mid';get('Band').value='0.50';
   get('Time').value='';get('First').value=0;get('Last').value=nums.length-1;
   get('Manual').checked=true;if(get('Prior'))get('Prior').checked=false;
   index=0;refresh();host.scrollTop=0;host.closest('dialog').scrollTop=0;
  };
  get('Show').onclick=()=>{
   refresh();if(!a)return;
   get('Edit').hidden=true;get('Ready').hidden=false;
   previewCard();host.closest('dialog').scrollTop=0;
  };
  get('Return').onclick=()=>{
   get('Ready').hidden=true;get('Edit').hidden=false;host.closest('dialog').scrollTop=0;
  };
  get('Note').onchange=get('Table').onchange=previewCard;
  get('Save').onclick=()=>{
   if(!a||get('Ready').hidden)return;
   try{
    const suffix=fileIndex();
    const link=document.createElement('a');link.download='swim-repeats-'+suffix+'.png';link.href=get('png').toDataURL('image/png');link.click();
    exported('画像 '+suffix);
    get('Done').textContent='画像 '+suffix+' の保存を開始しました。保存先を確認してください。';
   }catch{get('Done').textContent='画像を保存できません。文章で残してください。'}
  };
  get('Copy').onclick=async()=>{
   if(!a||get('Ready').hidden)return;
   const text=get('Text').textContent,done=get('Done');
   try{await navigator.clipboard.writeText(text);if(done.isConnected){exported('コピー');done.textContent='この1人の文章をコピーしました。'}}
   catch{if(done.isConnected){get('CopyView').open=true;done.textContent='「コピーする文章を確認」から選択してコピーしてください。'}}
  };
  refresh();
 }
 function open(){
  if(document.getElementById('swim42')||CWT.run||document.getElementById('sc38'))return;
  const d=document.createElement('dialog');d.id='swim42';d.setAttribute('aria-label','水泳の反復タイム表');d.innerHTML=css+'<div class="pad42"></div>';document.body.append(d);
  const root=d.querySelector('.pad42'),f=k=>d.querySelector('#x42'+k),control=k=>d.querySelector('[data-x42="'+k+'"]');
  const report=s=>{if(f('msg'))f('msg').textContent=s};
  const paint=(h,live=false)=>{root.classList.toggle('live42',live);root.innerHTML=h;d.scrollTop=0};
  const T=teamGet(),here=T.at[today()]||[],present=T.m.filter(x=>here.includes(x.id)),groups=tmGroups(T);
  const cfg={src:present.length?'here':'anon',group:'',people:Math.min(24,present.length||4),lanes:Math.min(2,present.length||4),first:1,
    s:'fr',d:50,pool:25,n:4,sets:2,cycle:'1:00',extra:'30',gap:'5',delay:5,goal:'',sound:false};
  let order=[],goals=Object.create(null),r=null,stage='',timer=0,audio=null,pulse=0,skip=false,undo=[],last='',clock=0,sessions=[],selected=0,editIndex=-1;
  // レポートに名前やコースを含めず、コーチだけがこの画面で保存操作の控えを見られる。
  const receipts47=new WeakMap();
  let ticket47=0;
  const named=()=>cfg.src!=='anon';
  const roster=()=>named()?(cfg.src==='here'?present:T.m).filter(x=>!cfg.group||x.gr===cfg.group):span(24).map(i=>({id:'_anon'+i,n:'選手'+(i+1)}));
  const init=()=>{order=roster()};init();
  const remember=()=>{for(const k of Object.keys(cfg)){const e=f(k);if(e)cfg[k]=e.type==='checkbox'?e.checked:typeof cfg[k]==='number'?+e.value:e.value}};
  function make(){
   const c=parse(cfg.cycle),gap=parse(cfg.gap),extra=cfg.sets===1?0:parse(cfg.extra),goal=cfg.goal.trim()?parse(cfg.goal):0,min=cfg.d*36;
   if(!valid(cfg.people,1,24)||cfg.people>order.length||!valid(cfg.lanes,1,Math.min(cfg.people,8)))throw Error('選手は1〜24人。コース数は人数以内です。');
   if(!valid(cfg.d,25,1500)||cfg.d%cfg.pool||cfg.s==='im'&&cfg.d%(cfg.pool*4))throw Error('距離をプール長の倍数にしてください。個人メドレーは4倍単位です。');
   if(!valid(cfg.n,1,30)||!valid(cfg.sets,1,6)||cfg.n*cfg.sets>60)throw Error('1〜30本、1〜6セット、合計60本以内です。');
   const waves=Math.ceil(cfg.people/cfg.lanes);
   if(!valid(c,min,720000)||!valid(extra,0,180000)||!valid(gap,waves>1?100:0,6000)||gap*(waves-1)>=c)throw Error('同じコースの時差は1〜60秒。最後の出発は次の1本より前にしてください。サークルと休みも確認してください。');
   if(cfg.goal.trim()&&!valid(goal,min,c))throw Error('目標は距離に合う値で、サークル以内にしてください。');
   const total=cfg.n*cfg.sets,starts=span(total).map(i=>i*c+Math.floor(i/cfg.n)*extra);
   if(starts.at(-1)+c+gap*(waves-1)>3600000)throw Error('予定全体が10時間を超えます。');
   const ps=order.slice(0,cfg.people).map((x,i)=>{
    const custom=(goals[x.id]||'').trim(),g=custom?parse(custom):goal;
    if(custom&&!valid(g,min,c))throw Error((i+1)+'人目の目標を確認してください。');
    if(g&&g>c)throw Error('目標をサークル以内にしてください。');
    return {id:x.id,name:x.n,lane:cfg.first+i%cfg.lanes,wave:Math.floor(i/cfg.lanes)+1,goal:g,a:Array(total).fill(null),manual:[]};
   });
   return {ps,n:cfg.n,d:cfg.d,s:cfg.s,pool:cfg.pool,sets:cfg.sets,c,gap,total,starts,waves,min,extra,day:today(),pending:[]};
  }
  function layout(){
   if(!order.length)return '';
   return order.slice(0,named()?order.length:cfg.people).map((x,i)=>'<div class="row42"><span><b>'+attr(x.n)+'</b><small>'+(i<cfg.people?(cfg.first+i%cfg.lanes)+'コース・'+(1+Math.floor(i/cfg.lanes))+'番':'控え')+'</small></span>'+
    (i<cfg.people?'<input data-aim42="'+i+'" aria-label="'+attr(x.n)+'の個人目標" type="text" inputmode="decimal" maxlength="10" placeholder="共通" value="'+attr(goals[x.id]||'')+'">':'<small>控え</small>')+btn('up'+i,i<cfg.people?'↑':'入替','',!i)+'</div>').join('');
  }
  const past=()=>sessions.length?sel('past','この画面の結果',[['','選んで表示'],...sessions.map((x,i)=>[i,(i+1)+'回目 ・ '+title(x)])],''):'';
  function setup(){
   stage='setup';
   const src=[['anon','番号だけ'],...(present.length?[['here','今日の出席者']]:[]),...(T.m.length?[['all','名簿全員']]:[])];
   paint(head('反復タイム表')+'<small>選手をタップして到着を記録。予定どおり出発した場合のタイムを計算します。画面を離れると計時は終了します。</small>'+
    '<div class="box42"><div class="two42">'+sel('src','参加者',src,cfg.src)+num('people','人数',span(Math.min(24,order.length)).map(i=>i+1),cfg.people)+
     num('lanes','コース数',span(Math.min(8,cfg.people)).map(i=>i+1),cfg.lanes)+num('first','最初のコース',span(11),cfg.first)+'</div>'+
    (named()&&groups.length?sel('group','グループ',[['','全て'],...groups.filter(x=>cfg.src!=='here'||present.some(p=>p.gr===x)).map(x=>[x,x])],cfg.group):'')+
    (named()&&order.length>cfg.people?'<small>先頭の'+cfg.people+'人を計時します。ほかの'+(order.length-cfg.people)+'人は控えです。</small>':'')+
    '<details id="x42detail"><summary>出発順と個人目標を調整</summary><small>上から順に各コースへ。↑で順番を替え、控えは最後の人と交代します。空欄は共通目標です。</small><div id="x42layout">'+layout()+'</div></details></div>'+
    '<div class="box42"><div class="two42">'+sel('s','泳ぎ',Object.entries(SWST),cfg.s)+num('pool','プール（m）',[25,50],cfg.pool)+
    num('d','1本の距離（m）',[25,50,75,100,150,200,300,400,800,1500],cfg.d)+num('n','本数',span(30).map(i=>i+1),cfg.n)+num('sets','セット',span(6).map(i=>i+1),cfg.sets)+field('extra','セット間の追加休み',cfg.extra)+field('cycle','出発サークル',cfg.cycle)+field('gap','同じコースの時差',cfg.gap)+field('goal','共通の目標（任意）',cfg.goal,'例 42.5')+num('delay','開始前（秒）',[0,3,5,10],cfg.delay)+'</div>'+
    '<small>秒または分:秒で入力。例　1:05 ＝ 65秒。</small><label class="ck42"><input type="checkbox" id="x42sound"'+(cfg.sound?' checked':'')+'>各組の出発で短い合図音</label></div>'+past()+
    '<div class="dock42"><div id="x42preview"></div>'+status+btn('start','計時を始める','go42')+'</div>');
   preview();
  }
  function preview(){
   remember();f('extra').disabled=cfg.sets===1;
   try{
    const s=make();
    f('preview').innerHTML='<div class="ink42"><strong>'+s.ps.length+'人 ・ 1人 '+s.d*s.total+'m</strong><small>'+s.waves+'組 ・ 最終サークルまで '+swClk((s.starts.at(-1)+s.c+s.gap*(s.waves-1))/100)+'</small></div>';
    control('start').disabled=false;report('');
   }catch(e){control('start').disabled=true;f('preview').textContent='';report(e.message)}
  }

  const elapsed=()=>Math.round((performance.now()-r.base)/10);
  const due=(p,t)=>r.starts.findLastIndex(x=>x+(p.wave-1)*r.gap<=t);
  const allDone=()=>r.ps.every(p=>p.a.every(x=>x!==null));
  const playing=()=>stage==='run'&&r&&d.open;
  function silence(){
   clearInterval(timer);timer=0;
   if(audio){try{audio.close().catch(()=>{})}catch{}audio=null}
  }
  function beep(){
   if(!audio||audio.state!=='running'||document.hidden||!playing())return;
   try{
    const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=970;g.gain.value=.07;
    o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.13);
   }catch{}
  }
  function start(){
   if(stage!=='setup'||document.hidden)return;
   remember();try{r=make()}catch(e){report(e.message);return}
   if(CWT.run||SWP.on||SWL.run||document.querySelector('#swim35[open],#swim36[open],#sc38[open]')){report('ほかの計時を止めてから開始してください。');return}
   if(cfg.sound)try{audio=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{})}catch{}
   r.config={...cfg};r.goals=Object.assign(Object.create(null),goals);r.order=order.slice();
   stage='run';r.base=performance.now()+cfg.delay*1000;skip=false;undo=[];last='';pulse=-1;clock=NaN;
   paint('<div id="x42hud" class="ink42"><div class="line42"><strong id="x42cue"></strong><b id="x42time"></b></div><small id="x42sub"></small></div>'+
     '<div class="taps42'+(r.ps.length>8?' many42'+(cfg.lanes%4===0?' four42':''):'')+'">'+r.ps.map((p,i)=>'<button type="button" class="tap42" data-hit42="'+i+'"><b>'+p.lane+'-'+p.wave+' '+attr(p.name)+'</b><strong></strong><small></small></button>').join('')+'</div>'+
     '<div class="line42"><small id="x42last"></small><small id="x42done"></small></div>'+
     '<div class="hold42" id="x42pending" hidden></div>'+status+
     '<div class="strip42">'+btn('undo','直前を戻す')+btn('skip','1本休み')+btn('extra10','次＋10秒')+'</div>'+btn('end','ここまでで集計'),true);
   timer=setInterval(tick,85);tick();
   if(cfg.sound&&!audio)report('音が使えないため、画面で出発を確認してください。');
  }
  function tick(){
   if(!playing())return;
   const t=elapsed();
   if(document.hidden||t>3600000){interrupt();return}
   const z=Math.floor(t/10);
   if(clock===z)return;clock=z;
   let recent=null,next=null,seq=0;
   for(let j=0;j<r.total&&!next;j++){
    for(let w=0;w<r.waves;w++){
     const at=r.starts[j]+w*r.gap;
     if(t<at){next={at,j,w};break}
     recent={at,j,w,seq:seq++};
    }
   }
   const finished=allDone();
   if(recent&&recent.seq!==pulse){
    pulse=recent.seq;if(!finished&&t-recent.at<35)beep();
   }
   const flash=!finished&&recent&&t-recent.at<90;
   const ev=flash?recent:next;
   f('hud').classList.toggle('hit42',!!flash);
   f('cue').textContent=finished?'全員終了':ev?(flash?'出発！ ':'次 ')+(ev.w+1)+'番手':'全員出発済み';
   f('time').textContent=finished?'完了':flash?'GO':next?swClk(Math.ceil((next.at-t)/100)):swClk(t/100);
   f('sub').textContent=(ev?rep(r,ev.j)+' ・ ':'')+r.d+'m '+SWST[r.s]+' ／ コース-番手で表示';
   let hits=0;
   r.ps.forEach((p,i)=>{
    const b=f('hud').nextElementSibling.children[i],j=due(p,t),val=p.a[j],waiting=j<0||val!==null;
    const ask=r.pending.some(q=>q.i===i),last=p.a.findLastIndex(x=>Number.isFinite(x));
    const name=ask?'本数を確認':j<0?'開始待ち':waiting?j===r.total-1?'終了':'次 '+(j+2)+'本目':(j+1)+'本目';
    const show=ask?'時刻は保持済み':waiting&&j<r.total-1?'あと '+swClk(Math.ceil((mark(r,p,j+1)-t)/100)):last<0?'到着でタップ':'前 '+fmt(p.a[last]);
    const txt=!ask&&!waiting&&r.ps.length<=8?name+' '+Math.floor((t-mark(r,p,j))/100)+'秒':name;
    const state=ask?'ask42':j<0?'wait42':waiting?'rest42':'';
    const signature=txt+'|'+show+'|'+state;
    if(b.dataset.key!==signature){
     b.dataset.key=signature;b.className='tap42 '+state;b.querySelector('strong').textContent=txt;b.querySelector('small').textContent=show;
     b.setAttribute('aria-label',label(p)+' '+p.name+' '+name);
    }
    hits+=p.a.filter(Number.isFinite).length;
   });
   f('last').textContent=last||'数字はコースと番手';f('done').textContent=hits+' / '+r.ps.length*r.total+'本 計測';
   control('undo').disabled=!undo.length||!!r.pending.length;
   control('extra10').disabled=!r.starts.some(x=>x>Math.max(0,t))||finished||!!r.pending.length;
   control('skip').setAttribute('aria-pressed',skip);
   control('skip').textContent=skip?'休み解除':'1本休み';
   control('end').textContent=finished?'結果を見る':'ここまでで集計';
   control('end').classList.toggle('go42',finished);
  }
  function refresh(s=''){
   clock=NaN;report(s);
   if(playing())tick();
  }
  function record(i,j,val,also=-1){
   const p=r.ps[i],pre=p.a.slice();
   undo.push({i,pre,previous:last});p.a[j]=val;if(also>=0)p.a[also]='-';
   last=label(p)+' '+(j+1)+'本目 '+(Number.isFinite(val)?fmt(val):'休み');
   skip=false;
  }
  function pending(){
   const q=r.pending[0],b=f('pending');b.hidden=!q;
   if(!q){b.innerHTML='';return}
   const p=r.ps[q.i];
   b.innerHTML='<b>'+attr(p.name)+' ・ '+label(p)+'　保留 '+r.pending.length+'件</b>'+
    '<small>前の到着が未記録です。タップした時刻から計算し、選んだ本だけを計測します。</small>'+
    '<div class="two42">'+btn('late',q.j+'本目 '+fmt(q.earlier),'',q.earlier>720000)+btn('onTime',(q.j+1)+'本目 '+fmt(q.current),'',q.current<r.min||q.current>720000)+'</div>'+
    '<small>'+q.j+'本目を選ぶと次は休み。'+(q.j+1)+'本目を選ぶと前は欠測。</small>'+btn('reject','このタッチを破棄');
  }
  function hit(i,t){
   if(!playing())return;
   const p=r.ps[i],j=due(p,t);
   if(document.hidden||t>3600000){interrupt();return}
   if(r.pending.some(q=>q.i===i)){report('この人の保留を先に確認してください。');return}
   if(j<0){report(label(p)+' は出発前です');return}
   if(p.a[j]!==null){report(label(p)+' は記録済みです');return}
   if(skip){record(i,j,'-');refresh(label(p)+' のこの1本を休みにしました。');return}
   const time=t-mark(r,p,j);
   if(j>0&&p.a[j-1]===null){
    r.pending.push({i,j,current:time,earlier:t-mark(r,p,j-1)});
    pending();refresh();return;
   }
   if(time<r.min||time>720000){report(label(p)+' の到着時刻を確認してください。未記録です。');return}
   record(i,j,time);refresh();
  }
  function resolve(k){
   const q=r.pending.shift();if(!q)return;
   if(k==='late')record(q.i,q.j-1,q.earlier,q.j);
   if(k==='onTime')record(q.i,q.j,q.current);
   pending();refresh();
   if(stage==='stopped'&&!r.pending.length)finish();
  }
  function restore(){
   if(!undo.length||r.pending.length)return;
   const e=undo.at(-1);
   if(e.starts){
    if(elapsed()>=e.starts[e.j]){report('元の出発時刻を過ぎたため、延長を戻せません。');return}
    r.starts=e.starts;
   }else r.ps[e.i].a=e.pre;
   undo.pop();last=e.previous;skip=false;refresh('直前の操作を戻しました。');
  }
  function extend(){
   const t=elapsed(),j=r.starts.findIndex(x=>x>Math.max(0,t));
   if(j<0||r.pending.length)return;
   if(r.starts.at(-1)+r.c+(r.waves-1)*r.gap+1000>3600000){report('10時間を超えるため延長できません。');return}
   undo.push({starts:r.starts.slice(),j,previous:last});
   for(let n=j;n<r.total;n++)r.starts[n]+=1000;
   last=(j+1)+'本目以降 ＋10秒';refresh('次の本から全員の出発を10秒遅らせました。');
  }
  function interrupt(){
   if(!playing())return;
   r.interrupted=true;freeze();
  }
  function freeze(at=elapsed()){
   r.end=Math.min(at,3600000);stage='stopped';silence();pressed.clear();
   if(!r.pending.length){finish();return}
   paint(head('タッチの確認')+'<div class="hold42" id="x42pending"></div>'+status);
   pending();
  }
  function finish(){
   r.ps.forEach(p=>{p.seen=due(p,r.end)+1});
   if(!r.ps.some(p=>p.seen)){setup();return}
   r.stopped=true;sessions.push(r);selected=sessions.length-1;review();
  }

  function summary(p){
   const a=p.a.filter(Number.isFinite),m=avg(a);
   return {n:a.length,mean:m,best:a.length?Math.min(...a):null,max:a.length?Math.max(...a):null,ok:a.filter(x=>p.goal&&x<=p.goal).length};
  }
  function review(msg=''){
   stage='review';r=sessions[selected];const all=r.ps.flatMap(p=>p.a.filter(Number.isFinite));
   const miss=r.ps.reduce((s,p)=>s+p.a.slice(0,p.seen).filter(v=>v===null).length,0);
   const rest=r.ps.reduce((s,p)=>s+p.a.filter(v=>v==='-').length,0);
   const eligible=r.ps.filter(p=>p.a.some(Number.isFinite)),out=eligible.filter(p=>receipts47.has(p));
   paint(head('反復の振り返り')+'<div class="ink42"><small>'+title(r)+'</small><b>'+all.length+'本 ・ 計測分 '+all.length*r.d+'m</b><small>欠測 '+miss+'本 ／ 休み '+rest+'本 ／ 平均 '+fmt(avg(all))+'</small></div>'+
    (r.interrupted?'<p>画面の中断または時間上限で計時を終了しました。中断までの参考値です。</p>':'')+status+
    (all.length?btn('circle71','次のサークル表　実測から試算 ›'):'')+
    '<small>各人を押すと全タイム・修正・本人用レポートを開けます。名簿・自己ベストには登録しません。</small>'+
    (out.length?'<div class="box42"><b>レポート出力操作 '+out.length+' / '+eligible.length+'人</b><small>この画面内の控えです。画像の番号はファイル名の末尾です。保存・受け渡しの完了は別途確認してください。</small>'+(out.length<eligible.length?btn('remaining47','まだ出力していない選手へ'):'')+'</div>':'')+
    r.ps.map((p,i)=>{
     const a=summary(p);return btn('person'+i,'<div class="line42"><b>'+attr(p.name)+' ・ '+label(p)+'</b><span>'+a.n+'/'+p.seen+'本</span></div><small>平均 '+fmt(a.mean)+'　最速 '+fmt(a.best)+(p.goal?'　目標内 '+a.ok+'本':'')+'</small>'+(receipts47.has(p)?'<small class="good42">出力操作　'+receipts47.get(p).join(' ・ ')+'</small>':''),'record42');
    }).join('')+
    '<details class="box42"><summary>本ごとの全員平均</summary>'+span(r.total).filter(j=>r.ps.some(p=>p.seen>j)).map(j=>{
      const a=r.ps.map(p=>p.a[j]).filter(Number.isFinite);
      return row(rep(r,j)+' ・ '+a.length+'人',fmt(avg(a)));
    }).join('')+'<small>人数が違う場合、同じ顔ぶれの比較にはなりません。</small></details>'+
    (sessions.length>1?past():'')+
    '<div class="dock42">'+btn('copy','番号と全タイムをコピー')+btn('again','同じ配置で次の練習へ','go42')+'<small>この画面を閉じると結果は消えます。</small></div>');
   report(msg);
  }
  function details(i,msg=''){
   stage='person';editIndex=i;
   const p=r.ps[i],a=summary(p),nums=span(p.seen),last=nums.at(-1),pair=Number.isFinite(p.a[0])&&Number.isFinite(p.a[last])&&last>0;
   const anon=r.config.src==='anon';
   const prior=sessions.slice(0,selected).reverse().find(s=>s.s===r.s&&s.pool===r.pool&&s.d===r.d&&s.c===r.c&&s.n===r.n&&s.sets===r.sets&&s.extra===r.extra&&anon===(s.config.src==='anon')&&s.ps.some(x=>x.id===p.id));
   const prev=prior&&summary(prior.ps.find(x=>x.id===p.id));
   paint(head('1人ずつ確認')+'<div class="ink42"><strong>'+attr(p.name)+' ・ '+label(p)+'</strong><b>'+a.n+'本 ・ '+a.n*r.d+'m</b><small>平均 '+fmt(a.mean)+'　最速 '+fmt(a.best)+(a.n>1?'　幅 '+fmt(a.max-a.best):'')+'</small>'+
    (p.goal?'<small>目標 '+fmt(p.goal)+' 以内　'+a.ok+' / '+a.n+'本</small>':'')+
    (pair?'<small>最終 − 最初　'+diff(p.a[last]-p.a[0])+'秒</small>':'')+
    (prev&&prev.n&&a.n?'<small>'+(anon?'同じ番号の':'')+'前回平均 '+fmt(prev.mean)+'（'+prev.n+'本）との差 '+diff(a.mean-prev.mean)+'秒</small>':'')+'</div>'+
    (prev&&prev.n&&a.n&&r.starts.some((x,j)=>prior.starts[j]!==x)?'<small>前回とは休憩の延長が異なります。</small>':'')+
    btn('report47','本人用レポート','go42',!a.n)+
    '<small>'+(a.n?'この人だけのペースの分布や前後差を名前なしで画像・文章にできます。':'1本以上計測するとレポートを作れます。')+'</small>'+
    '<div class="box42"><table><thead><tr><th>本</th><th>泳ぎ</th><th>目標差</th><th>余り</th></tr></thead><tbody>'+
    nums.map(j=>{
     const m=metric(r,p,j);
     return '<tr><td>'+(j+1)+(p.manual[j]?'*':'')+'</td><td class="'+(m&&p.a[j]===a.best?'good42':'')+'">'+(m?fmt(p.a[j]):p.a[j]==='-'?'休み':'欠測')+'</td><td>'+diff(m?.goal)+'</td><td>'+diff(m?.rest)+'</td></tr>';
    }).join('')+'</tbody></table><small>目標差は実測 − 目標。余りは予定した次の出発までの秒数で、負の値は超過です。* は手修正。</small></div>'+
    (r.sets>1?'<div class="box42"><h3>セットの平均</h3>'+span(r.sets).filter(j=>j*r.n<p.seen).map(j=>{
     const xs=p.a.slice(j*r.n,(j+1)*r.n).filter(Number.isFinite);return row((j+1)+'セット目 ・ '+xs.length+'本',fmt(avg(xs)));
    }).join('')+'</div>':'')+
    (nums.length?'<details class="box42"><summary>取り逃しや間違いを直す</summary>'+sel('number','修正する本',nums.map(j=>[j,(j+1)+'本目 ・ '+(Number.isFinite(p.a[j])?fmt(p.a[j]):p.a[j]==='-'?'休み':'欠測')]),0)+field('actual','実測（秒または分:秒）','','手元の計時値')+btn('fix','実測値に直す','go42')+'<div class="two42">'+btn('missing','欠測に戻す')+btn('resting','休みにする')+'</div></details>':'')+
    '<div class="dock42">'+status+'<div class="two42">'+btn('review','全員に戻る')+btn('next','次の選手','',r.ps.length<2)+'</div></div>');
   const action=control('report47');
   action.onclick=e=>{
    e.stopPropagation();
    if(!a.n)return;
    stage='report47';
    paint('');
    report47(root,one47(r,p,anon?null:prior),()=>details(i),
     tag=>receipts47.set(p,[...new Set([...(receipts47.get(p)||[]),tag])].slice(-3)),()=>String(++ticket47).padStart(2,'0'));
   };
   report(msg);
  }
  function fix(k){
   const p=r.ps[editIndex],j=+f('number').value,x=k==='missing'?null:k==='resting'?'-':parse(f('actual').value);
   if(k==='fix'&&!valid(x,r.min,720000)){report('距離と実測タイムを確認してください。');return}
   if(Number.isFinite(x)&&((p.a[j-1]>r.starts[j]-r.starts[j-1])||(Number.isFinite(p.a[j+1])&&x>r.starts[j+1]-r.starts[j]))){report('隣の出発に重なるため、前後の本を確認してください。');return}
   if(!confirm((j+1)+'本目を修正しますか？'))return;
   p.a[j]=x;p.manual[j]=true;
   for(const session of sessions.slice(selected))for(const q of session.ps)if(q.id===p.id)receipts47.delete(q);
   details(editIndex,'修正を反映しました。出力済みの場合は作り直してください。');
  }
  function copy(b){
   const rows=[title(r)+'　手動計時・予定出発からの差'+(r.interrupted?'（途中で中断）':''),r.pool+'mプール ／ サークル '+fmt(r.c)+' ／ 同コースの時差 '+fmt(r.gap),'コース-番手　平均　各本（*は手修正）'];
   for(const p of r.ps)rows.push(label(p)+'　'+fmt(summary(p).mean)+'　'+p.a.slice(0,p.seen).map((v,j)=>(Number.isFinite(v)?fmt(v):v==='-'?'休み':'欠測')+(p.manual[j]?'*':'')).join(' / '));
   copyText(rows.join('\n'),b);
  }
  function close(){
   if(stage==='report47'){details(editIndex);return}
   if(stage==='run'){if(confirm('計時を止めて結果を確認しますか？'))freeze();return}
   if((sessions.length||stage==='stopped')&&!confirm('この画面の結果は消えます。閉じますか？'))return;
   d.close();cleanup();
  }
  function hidden(){if(document.hidden)interrupt()}
  function cleanup(){
   if(stage==='closed')return;stage='closed';silence();d.remove();
   document.removeEventListener('visibilitychange',hidden);
   window.removeEventListener('pagehide',interrupt);window.removeEventListener('hashchange',interrupt);
  }
  document.addEventListener('visibilitychange',hidden);
  window.addEventListener('pagehide',interrupt);window.addEventListener('hashchange',interrupt);
  d.oncancel=e=>{e.preventDefault();close()};d.onclose=cleanup;
  root.oninput=e=>{
   if(stage!=='setup'||e.target.tagName!=='INPUT')return;
   if(e.target.hasAttribute('data-aim42'))goals[order[+e.target.dataset.aim42].id]=e.target.value;
   preview();
  };
  root.onchange=e=>{
   if(e.target===f('past')&&e.target.value!==''){selected=+e.target.value;review();return}
   if(stage!=='setup'||e.target.tagName!=='SELECT')return;
   remember();
   if(e.target===f('src')||e.target===f('group')){
    if(e.target===f('src'))cfg.group='';
    init();cfg.people=named()?Math.min(24,order.length):4;
   }
   if(!cfg.people){cfg.group='';init();cfg.people=Math.min(24,order.length)}
   cfg.lanes=Math.min(cfg.people,cfg.lanes);
   const top=d.scrollTop;setup();d.scrollTop=top;
  };
  // タッチした時刻で計算。スクロールや指の移動があった場合は記録しない。
  const pressed=new Map();
  root.onpointerdown=e=>{
   const b=e.target.closest('[data-hit42]');
   if(playing()&&b&&e.button===0){
    pressed.set(e.pointerId,{b,t:elapsed(),x:e.clientX,y:e.clientY});
    try{b.setPointerCapture(e.pointerId)}catch{}
   }
  };
  root.onpointercancel=root.onlostpointercapture=e=>pressed.delete(e.pointerId);
  root.onpointerup=e=>{
   const q=pressed.get(e.pointerId);pressed.delete(e.pointerId);
   if(q&&Math.hypot(q.x-e.clientX,q.y-e.clientY)<18)hit(+q.b.dataset.hit42,q.t);
  };
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   if(b.hasAttribute('data-hit42')){if(e.detail===0)hit(+b.dataset.hit42,elapsed());return}
   const k=b.dataset.x42;
   if(k==='close'){close();return}
   if(stage==='setup'){
    if(k==='start')start();
    else if(k.startsWith('up')){
     const i=+k.slice(2),j=Math.min(i-1,cfg.people-1);[order[i],order[j]]=[order[j],order[i]];
     f('layout').innerHTML=layout();preview();
    }
   }else if((stage==='run'||stage==='stopped')&&['late','onTime','reject'].includes(k))resolve(k);
   else if(stage==='run'){
    if(k==='undo')restore();
    if(k==='extra10')extend();
    if(k==='skip'){skip=!skip;refresh(skip?'休みにする人を押してください。':'')}
    if(k==='end'){const end=elapsed();if(allDone()||confirm('ここまでで集計しますか？ 未計測は欠測になります。'))freeze(end)}
   }else if(stage==='review'){
    if(k==='again'){Object.assign(cfg,r.config);order=r.order.slice();goals=Object.assign(Object.create(null),r.goals);setup()}
    else if(k==='copy')copy(b);
    else if(k==='circle71')window.pool71.open(r);
    else if(k==='remaining47'){
     const j=r.ps.findIndex(p=>p.a.some(Number.isFinite)&&!receipts47.has(p));
     if(j>=0)details(j);
    }
    else if(k.startsWith('person'))details(+k.slice(6));
   }else if(stage==='person'){
    if(k==='review')review();else if(k==='next')details((editIndex+1)%r.ps.length);else fix(k);
   }
  };
  setup();d.showModal();
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-swim42]'))open()});
 return {open};
})();

// 練習用の均等チーム。名簿は操作時に読み取るだけ。名前、タイム、組み分けは保存しない。
window.relay55=(()=>{
 const letters='ABCDEFGH',strokes=['背泳ぎ','平泳ぎ','バタフライ','自由形'],keys=['ba','br','fl','fr'];
 const clock=v=>{const m=Math.floor(v/6000),s=(v%6000/100).toFixed(2);return m?m+':'+s.padStart(5,'0'):s};
 const sec=v=>(v/100).toFixed(2)+'秒',tag=x=>'#'+String(x.id).padStart(2,'0');
 const b=(k,t,attrs='')=>'<button type="button" data-r55="'+k+'" '+attrs+'>'+t+'</button>';
 const opts=(a,v,name=String)=>a.map(k=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+name(k)+'</option>').join('');
 function time(token,d){
  if(token==='-')return 0;
  const p=token.match(/^(?:(\d{1,3}):([0-5]\d)|(\d{1,4}))(?:\.(\d{1,2}))?$/);
  if(!p)return null;
  const v=((+p[1]||0)*60+Number(p[2]||p[3]))*100+Number((p[4]||'').padEnd(2,'0'));
  return v>=d*36&&v<=720000?v:null
 }
 function parse(raw,cfg){
  const xs=[],seen=new Set(),lines=raw.normalize('NFKC').split(/\r?\n/),width=cfg.med?4:1;
  let columns=0;
  for(const [i,s] of lines.entries()){
   if(!s.trim())continue;
   const error=msg=>({error:(i+1)+'行目　'+msg,line:i});
   if(xs.length>=64)return error('最大64人です。');
   const p=s.trim().replace(/、/g,',').split(/\s*,\s*|\s+/);
   if(p.length!==width&&p.length!==width+1)return error(cfg.med?'背・平・バタ・自由形の順でタイムを4つ。未計測は - です。':'タイム1つ、または番号とタイムを入力してください。');
   if(columns&&columns!==p.length)return error('列の数が異なります。番号を入力する場合は全員に付けてください。');
   columns=p.length;
   const code=p.length===width?String(xs.length+1):p.shift();
   if(!/^\d{1,3}$/.test(code)||!+code)return error('選手番号は1〜999の数字です。');
   if(seen.has(+code))return error('番号 '+Number(code)+' が重複しています。');
   const values=p.map(t=>time(t,cfg.dist));
   if(values.includes(null))return error('タイムを確認してください。秒または 分:秒 で小数第2位までです。');
   if(!values.some(Boolean))return error('泳げる種目のタイムが必要です。');
   xs.push({id:+code,t:values});seen.add(+code)
  }
  const need=cfg.legs*cfg.n;
  if(xs.length<need)return {error:need+'人必要です。あと'+(need-xs.length)+'人入力するか、チーム数を減らしてください。'};
  return {xs}
 }
 // 入力順に空いている枠を探す。枠が足りない泳法は、すでに選んだ人の担当を変えて確保する。
 function select(xs,cfg){
  const count=cfg.n*cfg.legs;
  if(!cfg.med)return {picked:xs.slice(0,count),wait:xs.slice(count)};
  const assigned=Array(count).fill(null),picked=[],wait=[];
  function fit(x,seen){
   for(let j=0;j<count;j++){
    if(!x.t[j%4]||seen[j])continue;
    seen[j]=true;
    if(!assigned[j]||fit(assigned[j],seen)){assigned[j]=x;return true}
   }
   return false
  }
  for(const x of xs)(picked.length<count&&fit(x,[])?picked:wait).push(x);
  if(picked.length<count){
   const short=strokes.map((s,i)=>[s,cfg.n-xs.filter(x=>x.t[i]).length]).filter(z=>z[1]>0);
   return {error:short.length?'担当できる人が不足しています。'+short.map(([k,n])=>k+' あと'+n+'人').join('、'):'同じ人に複数の担当が重なり、全員を別の泳者にできません。タイムを補うかチーム数を減らしてください。'}
  }
  return {picked,wait}
 }
 // 選んだ人数の範囲で、各泳法にチーム数ずつ、合算の速い配置を求める。最大9^4状態。
 function groups(picked,cfg){
  if(!cfg.med)return [picked.slice()];
  const stride=[1,9,81,729];
  let prev=new Map([[0,{v:0,path:''}]]);
  for(const x of picked){
   const next=new Map();
   for(const [state,z] of prev)for(let j=0;j<4;j++){
    if(!x.t[j]||Math.floor(state/stride[j])%9>=cfg.n)continue;
    const k=state+stride[j],v=z.v+x.t[j];
    if(!next.has(k)||v<next.get(k).v)next.set(k,{v,path:z.path+j});
   }
   prev=next
  }
  const match=prev.values().next().value;
  if(!match)return null;
  return keys.map((_,i)=>picked.filter((x,j)=>+match.path[j]===i))
 }
 const leg=(cfg,j)=>cfg.med?j:0;
 const sum=(team,cfg)=>team.reduce((n,x,j)=>n+x.t[leg(cfg,j)],0);
 const spread=sums=>Math.max(...sums)-Math.min(...sums);
 function arrange(xs,cfg){
  const set=select(xs,cfg);if(set.error)return set;
  const g=groups(set.picked,cfg);
  if(!g)return {error:'泳法の組み合わせを確認してください。'};
  const teams=Array.from({length:cfg.n},()=>[]),sums=teams.map(()=>0);
  // 速さの帯ごとに、現在の合計が少ないチームから長いタイムを引き受ける。
  let before=0;
  g.forEach((people,s)=>{
   people.sort((a,b)=>a.t[s]-b.t[s]);
   for(let i=0;i<people.length;i+=cfg.n){
    const order=teams.map((_,j)=>j).sort((a,b)=>sums[a]-sums[b]||a-b);
    order.forEach((j,k)=>{const x=people[i+cfg.n-1-k];teams[j].push(x);sums[j]+=x.t[s]})
   }
   before+=spread(teams.map((_,i)=>people.slice(i*people.length/cfg.n,(i+1)*people.length/cfg.n).reduce((v,x)=>v+x.t[s],0)))
  });
  // 同じ泳法の2人を交換して二乗和が減る間だけ改善。最大差は広がらない。全組み合わせ最適とは限らない。
  for(let n=0;n<128;n++){
   let best=0,a,b,u,v,delta;
   for(let i=0;i<teams.length;i++)for(let k=i+1;k<teams.length;k++){
    for(let j=0;j<cfg.legs;j++)for(let h=cfg.med?j:0;h<(cfg.med?j+1:cfg.legs);h++){
     const diff=teams[i][j].t[leg(cfg,j)]-teams[k][h].t[leg(cfg,h)],gain=diff*(sums[i]-sums[k]-diff);
     if(gain>best){best=gain;a=i;b=k;u=j;v=h;delta=diff}
    }
   }
   if(!best)break;
   [teams[a][u],teams[b][v]]=[teams[b][v],teams[a][u]];sums[a]-=delta;sums[b]+=delta
  }
  if(!cfg.med)teams.forEach(a=>a.sort((x,y)=>y.t[0]-x.t[0]));
  return {teams,wait:set.wait,before}
 }
 const copy=a=>({teams:a.teams.map(t=>t.slice()),wait:a.wait.slice(),before:a.before});
 function open(){
  if(document.querySelector('dialog[open]')||CWT.run)return;
  const dlg=localPane35('relay55','接戦リレー');if(!dlg)return;
  const {el,root,close}=dlg,q=id=>dlg.q('r55'+id);
  let cfg={n:3,legs:4,dist:50,pool:25,med:false},raw='',imported='',pairs=[],dirty=false,demo=false,stage='input';
  let xs=[],draft=null,original=null,undo=[],selected=null,board=false,round=1;
  const canLose=()=>!dirty||confirm('この画面の入力と組み分けを消しますか？ 名簿は変わりません。');
  el.querySelector('[data-close35]').onclick=()=>{if(canLose())close()};
  el.oncancel=e=>{if(!canLose())e.preventDefault()};
  const say=t=>{q('Status').textContent=t;if(t)q('Status').scrollIntoView({block:'nearest'})};
  const status='<div id="r55Status" class="notice35" role="status"></div>';
  const pick=(k,t,options)=>'<label>'+t+'<select id="r55'+k+'">'+options+'</select></label>';
  const pressed=on=>'aria-pressed="'+on+'"';
  function reset(){raw='';imported='';pairs=[];dirty=false;demo=false}
  function input(){
   stage='input';board=false;selected=null;
   const tip=cfg.med?'番号　背泳ぎ　平泳ぎ　バタフライ　自由形':'番号　自由形';
   root.innerHTML='<div class="r55grid">'+b('free','フリー',pressed(!cfg.med))+b('med','メドレー',pressed(cfg.med))+'</div>'+
    '<div class="r55grid">'+pick('N','チーム数',opts([2,3,4,5,6,7,8],cfg.n,n=>n+'組'))+
    (cfg.med?'<div><small>1組の人数</small><b>4人固定</b></div>':pick('Legs','1組の人数',opts([2,3,4,5,6,7,8],cfg.legs,n=>n+'人'))) +
    pick('Dist','1人の距離',opts([25,50,100,200],cfg.dist,n=>n+'m'))+pick('Pool','プール',opts(cfg.dist===25?[25]:[25,50],cfg.pool,n=>n+'m'))+'</div>'+
    '<div class="r55ink"><b id="r55Count"></b><small>先頭から優先。入らない人は次の交代候補。</small></div>'+
    '<div class="r55grid">'+b('demo','架空の番号で試す')+b('roster','名簿から選ぶ')+'</div>'+
    '<div id="r55Source" class="r55panel" hidden><small>今の距離・プールに一致する名簿のベストを番号で読み込みます。</small><div class="r55grid">'+b('present','今日の出席者')+b('all','全員')+'</div></div>'+
    (imported?'<div data-origin55><small>'+esc(imported)+'</small>'+mapping()+'</div>':'')+
    '<label for="r55Input"><b>'+tip+'</b></label><small>1行1人、最大64人。番号は全員省略で自動採番。30.45 や 1:02.3 の形式で入力。'+(cfg.med?'未計測は半角の - 。':'')+'</small>'+
    '<textarea id="r55Input" autocomplete="off" autocorrect="off" spellcheck="false" rows="5" maxlength="5400" placeholder="'+(cfg.med?'1 34.8 37.4 - 31.2':'1 31.25&#10;2 29.68')+'">'+esc(raw)+'</textarea>'+
    status+'<div class="r55action">'+b('clear','消去')+b('build','均等に分ける','class="primary35"')+'</div>'+
    '<small>無料・実名不要。タイムと組み分けはこの画面だけで使い、閉じると消えます。名簿に書き込みません。</small>';
   el.scrollTop=0;count()
  }
  function count(){
   const n=raw.split(/\r?\n/).filter(s=>s.trim()).length,need=cfg.legs*cfg.n;
   q('Count').textContent=cfg.legs+'人 × '+cfg.n+'組 　'+n+' / '+need+'人'+(n>need?'（控え '+(n-need)+'人）':'')
  }
  function mapping(){
   return !pairs.length?'':'<details><summary>コーチ用・番号と呼び名を確認</summary><small>読み込み時の名簿の並び順です。</small>'+pairs.map(([id,n])=>'<div>'+tag({id})+'　'+esc(n)+'</div>').join('')+'</details>'
  }
  function example(){
   if(raw&&!canLose())return;
   reset();demo=true;
   const n=cfg.n*cfg.legs;
   raw=Array.from({length:n},(_,i)=>{
    const a=[0,1,2,3].map(j=>clock(Math.round((2794+((i*199+j*103)%620)+[302,595,146,0][j]+(i*i+7*j)%37)*cfg.dist/50)));
    if(cfg.med&&i%3===0)a[(i+2)%4]='-';
    return (i+1)+' '+(cfg.med?a.join(' '):a[3])
   }).join('\n');
   imported='架空データです。番号とタイムは編集できます。';input()
  }
  function roster(present){
   const t=teamGet(),here=t.at[today()]||[],data=[],miss=[],names=[];
   t.m.forEach((x,i)=>{
    if(present&&!here.includes(x.id))return;
    const best=tmBest({...x,tm:x.tm.filter(a=>a[0]<=today())});
    const vals=(cfg.med?keys:['fr']).map(k=>best.get([k,cfg.dist,cfg.pool].join('-'))?.[4]);
    if(!vals.some(Boolean)){miss.push(i+1);return}
    names.push([i+1,x.n]);data.push([i+1,...vals.map(v=>v?clock(Math.round(v*100)):'-')].join(' '))
   });
   if(!data.length)return say(present&&!here.length?'今日の出席記録がありません。':'条件に合うタイムがありません。距離やプールを確認してください。');
   if(data.length>64)return say('該当者が64人を超えます。出席者を絞るか、番号とタイムを手入力してください。');
   if(raw&&!canLose())return;
   reset();pairs=names;raw=data.join('\n');dirty=true;
   imported=(present?'今日の出席者':'名簿')+'から'+data.length+'人。'+(miss.length?'該当タイムなし '+miss.length+'人（番号 '+miss.slice(0,12).join('、')+(miss.length>12?' ほか':'')+'）':'');input()
  }
  let turns=new Map(),recent=new Map(),originalGap=0;
  function build(){
   const p=parse(raw,cfg);if(p.error){
    if(p.line!==undefined){
     const v=q('Input'),lines=raw.split('\n'),start=lines.slice(0,p.line).reduce((s,x)=>s+x.length+1,0);
     v.focus();v.setSelectionRange(start,start+lines[p.line].length)
    }
    return say(p.error)
   }
   const out=arrange(p.xs,cfg);if(out.error)return say(out.error);
   xs=p.xs;turns.clear();recent.clear();round=1;install(out)
  }
  function install(a){
   draft=a;original=copy(a);undo=[];selected=null;
   originalGap=spread(draft.teams.map(t=>sum(t,cfg)));result()
  }
  const remember=()=>{undo.push(copy(draft));if(undo.length>30)undo.shift()};
  const title=()=>cfg.legs+'×'+cfg.dist+'m '+(cfg.med?'メドレー':'フリー')+' ・ '+cfg.pool+'mプール';
  const groupTitle=(i,x)=>i<0?'交代候補':letters[i]+'組';
  const role=j=>cfg.med?strokes[j]:(j+1)+'泳';
  function result(keep=false){
   const y=el.scrollTop;
   stage='result';el.classList.toggle('announce55',board);
   const a=draft.teams.map(t=>sum(t,cfg)),low=Math.min(...a),gap=spread(a);
   const card=(team,i)=>{
    let past=0;
    const line=team.map((x,j)=>{
     const v=x.t[leg(cfg,j)];past+=v;
     if(board)return '<div><small>'+role(j)+'</small><strong>'+tag(x)+'</strong></div>';
     return b('pick:'+i+':'+j,'<span>'+role(j)+'</span><strong>'+tag(x)+'</strong><span>'+clock(v)+'</span>',pressed(selected?.x===x)+' aria-label="'+groupTitle(i)+' '+role(j)+' '+tag(x)+' '+clock(v)+' 入れ替える"')
    }).join('');
    return '<section class="r55team" data-team55="'+i+'"><div class="r55head"><b>'+groupTitle(i)+'</b>'+
     (board?'':'<strong>'+clock(a[i])+'</strong><span>'+(!a[i]||a[i]===low?'先頭':'＋'+sec(a[i]-low))+'</span>')+'</div>'+
     '<div class="'+(board?'r55board':'r55order')+'">'+line+'</div></section>'
   };
   let timeline='';
   if(!board){
    const running=a.map(()=>0);
    for(let j=0;j<cfg.legs;j++){
     draft.teams.forEach((t,i)=>running[i]+=t[j].t[leg(cfg,j)]);
     timeline+='<div><b>'+role(j)+'終了　差 '+sec(spread(running))+'</b><small>'+running.map((v,i)=>letters[i]+' '+clock(v)).join(' ／ ')+'</small></div>'
    }
   }
   root.innerHTML='<div class="r55head"><b>'+(demo?'例 ・ ':'')+'第'+round+'ラウンド</b>'+b('board',board?'コーチ画面へ':'番号だけ発表')+'</div>'+
    (board?'<div class="r55ink"><b>'+title()+'</b><small>左から順に泳ぎます。番号だけを表示中。</small></div>':
     '<div class="r55ink"><small>'+title()+'</small><strong>合計の差　'+sec(gap)+'</strong><small>速い順に集めたとき '+sec(draft.before)+' ／ 自動案 '+sec(originalGap)+'</small></div>'+
     '<div class="r55grid">'+b('input','入力へ戻る')+b('undo','交換を戻す',undo.length?'':'disabled')+'</div>'+
     '<div class="r55hint" id="r55Hint" role="status">'+(selected?'<span>'+tag(selected.x)+' と交換する番号を選択</span>'+b('cancel','やめる'):'番号を2人選ぶと交代できます。')+'</div>'+status)+
    draft.teams.map(card).join('')+
    (draft.wait.length?'<div class="r55panel"><b>交代候補　'+draft.wait.length+'人</b><div class="r55wait">'+draft.wait.map((x,j)=>board?'<b>'+tag(x)+'</b>':b('pick:-1:'+j,tag(x),pressed(selected?.x===x))).join('')+'</div>'+
      (board?'':'<small>次の組はこれまでの出場回数が少ない人を優先します。泳法によっては交代できません。</small>'+b('next','次の組を作る','class="primary35"'))+'</div>':'')+
    (board?'':'<details class="r55panel"><summary>各泳者の通過時刻と差</summary>'+timeline+'</details>'+
     (round>1?'<details class="r55panel"><summary>今回までの出場予定回数</summary><small>'+xs.map(x=>tag(x)+' '+((turns.get(x)||0)+(draft.wait.includes(x)?0:1))+'回').join(' ／ ')+'</small></details>':'')+
     '<div class="r55grid">'+(cfg.med?'':b('order','最速を最後に'))+b('restore','自動案に戻す')+'</div>'+mapping()+
     '<details class="r55panel"><summary>組み分け方法と制約</summary><p>入力順に担当できる人を選びます。メドレーはその中で合計が最短になる担当を選びます。次に同じ泳法の人を交換してチームの差を縮めます。最小差を保証する計算ではありません。</p><p>「速い順」は同じ担当者を泳法ごとに速い順から組に分けた場合です。表示は入力値の合計で、引き継ぎや疲労は含みません。練習の案として確認してください。</p></details>');
   el.scrollTop=keep?y:0;
  }
  function choose(i,j){
   const team=i<0?draft.wait:draft.teams[i],x=team[j];if(!x)return;
   if(!selected){selected={i,j,x};result(true);return}
   const old=selected;
   if(old.x===x){selected=null;result(true);return}
   if(i<0&&old.i<0){selected={i,j,x};result(true);return}
   if(i>=0&&!old.x.t[leg(cfg,j)]||old.i>=0&&!x.t[leg(cfg,old.j)]){
    return say('交換後の担当種目に未計測があるため、変更していません。別の番号を選んでください。')
   }
   const v=spread(draft.teams.map(t=>sum(t,cfg)));
   remember();
   (old.i<0?draft.wait:draft.teams[old.i])[old.j]=x;team[j]=old.x;
   selected=null;result(true);say('交換しました。差 '+sec(v)+' → '+sec(spread(draft.teams.map(t=>sum(t,cfg))))+'。')
  }
  function rotate(){
   if(!draft.wait.length||!confirm('今の組み分けを出場1回として数え、次の組を作りますか？ 前の組には戻れません。'))return;
   const score=new Map(turns),last=new Map(recent);
   draft.teams.flat().forEach(x=>{score.set(x,(score.get(x)||0)+1);last.set(x,round)});
   const order=xs.slice().sort((x,y)=>(score.get(x)||0)-(score.get(y)||0)||(last.get(x)||0)-(last.get(y)||0));
   const a=arrange(order,cfg);
   if(a.error)return say(a.error);
   const count=draft.wait.filter(x=>!a.wait.includes(x)).length;
   turns=score;recent=last;round++;install(a);say('交代候補から'+count+'人入りました。')
  }
  root.onclick=e=>{
   const k=e.target.closest('[data-r55]')?.dataset.r55;if(!k)return;
   if(stage==='input'){
    if(k==='clear'&&canLose()){reset();input()}
    if(k==='demo')example();
    if(k==='build')build();
    if(k==='roster')q('Source').hidden=!q('Source').hidden;
    if(k==='present'||k==='all')roster(k==='present');
    if((k==='free'||k==='med')&&cfg.med!==(k==='med')&&canLose()){cfg.med=k==='med';cfg.legs=4;reset();input()}
    return
   }
   if(k==='board'){selected=null;board=!board;result();return}
   if(board)return;
   if(k==='input'){
    if((round>1||undo.length)&&!confirm('交代回数と入れ替えをリセットし、タイムの入力に戻りますか？'))return;
    input();return
   }
   if(k==='next')return rotate();
   if(k.startsWith('pick:')){const [,i,j]=k.split(':');choose(+i,+j);return}
   selected=null;
   if(k==='undo'&&undo.length)draft=undo.pop();
   if(k==='restore'){remember();draft=copy(original)}
   if(k==='order'&&!cfg.med){
    remember();draft.teams.forEach(t=>t.sort((x,y)=>y.t[0]-x.t[0]))
   }
   result(k==='cancel')
  };
  root.oninput=e=>{
   if(e.target===q('Input')){
    raw=e.target.value;dirty=!!raw;demo=false;count();say('');
    if(imported){imported='';pairs=[];inputSourceClear()}
   }
  };
  function inputSourceClear(){root.querySelector('[data-origin55]')?.remove()}
  root.onchange=e=>{
   const k=e.target.id,v=+e.target.value;
   if(k==='r55N')cfg.n=v;
   else if(k==='r55Legs'&&!cfg.med)cfg.legs=v;
   else if(k==='r55Dist'||k==='r55Pool'){
    if(!canLose()){e.target.value=k==='r55Dist'?cfg.dist:cfg.pool;return}
    if(k==='r55Dist'){cfg.dist=v;if(v===25)cfg.pool=25}
    else cfg.pool=v;
    reset();input()
   }else return;
   count();say('')
  };
  input()
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-relay55]'))open()});
 return {open}
})();
