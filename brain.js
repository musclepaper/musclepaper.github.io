// もちマッチョの会話。AIは使わず、質問の形を見分けて、データベースの研究・計算・メニューを組み合わせて答える
// CTX：ひとつ前の話（「もっと短く」「根拠は？」「60kg」のような続きの言葉に使う）
const CTX = { kind: "", menu: null, topic: "", papers: [], all: [], at: 0, want: "", yo: "", sex: "" };

// よく聞かれること：[質問の形, 結論（投稿にある数字だけ）, 根拠の投稿, 次に聞けること]
const KB = [
  [/休憩|インターバル|レスト/, "筋肉を大きくしたいなら、スクワットやベンチプレスなど大きい種目で3〜5分、アームカールなど小さい種目で90秒〜2分が目安だよ。時間がないときも、60秒より長めがよさそう。", ["DdWBZhkAaLT", "DeWTglxFCPE"], ["時短する方法は？", "胸トレ 45分"]],
  [/時短|時間がない|忙し|スーパーセット|ドロップセット/, "ちがう筋肉の2種目を続けるスーパーセットなら、筋肉のつき方を落とさずに時間を短くできる可能性があるよ。重さを落としながら続けるドロップセットは、ふつうの半分〜3分の1の時間で、育ち方に明確な差がなかったよ。", ["DcYOZ2kAfBx", "DgmX_gjv9X-"], ["全身トレ 20分", "1セットでも効果ある？"]],
  [/1セット|一セット|セットだけ/, "1種目1セットでも、筋力の伸びは3〜5セットと明確な差がなかったよ。筋肉の厚みは、セットが多いほうが有利な部位もあったから、慣れたら少しずつ足すのがおすすめ。", ["Dg_zWIkJ_aM", "DdBOF5cA9JJ"], ["休憩は何分？", "週に何回やればいい？"]],
  [/何セット|セット数|ボリューム/, "まずは1つの筋肉につき、週10〜14セットから。慣れた人は15〜20セットまで増やす余地があるけど、増やすほど上乗せは小さくなるよ。はじめての人は、もっと少なくても伸びるよ。", ["DdBOF5cA9JJ", "Dg_zWIkJ_aM"], ["休憩は何分？", "週に何回やればいい？"]],
  [/週に?何[回日]|頻度|毎日(筋トレ|やっ|鍛)|週[1-7一二三四五]回?(で|でも|しか)/, "筋肉の大きさと関係がはっきりしているのは、回数より週のセット数だよ。週の量がそろっていれば、週2回の全身でも、週4回の分割でも、明確な差はなかったよ。", ["DcQZEFpBZRy", "Dgymw4ookds"], ["何セットやればいい？", "1セットでも効果ある？"]],
  [/全身法|分割法|分割|全身.*どっち/, "週のトレーニング量が同じなら、全身法と分割法で筋力にも筋肉の大きさにも明確な差はなかったよ。続けやすいほうを選んで大丈夫。", ["DfWrbONEh5a", "Dgymw4ookds"], ["全身トレ 45分", "何セットやればいい？"]],
  [/有酸素.*(筋トレ|先|前|後|あと)|筋トレ.*有酸素/, "同じ日にやるなら、筋トレを先にしたほうが脚の力が伸びたよ。持久力や筋肉の大きさは、順番で差がなかったよ。", ["Dg_6UVdSST_"], ["休憩は何分？", "脚トレ 45分"]],
  [/種目.*(順番|先|最初)|順番.*種目|何から(やる|始め)/, "伸ばしたい種目を先にやるのがおすすめ。先にやった種目のほうが筋力が伸びやすかったよ。筋肉の大きさは、順番で明確な差がなかったよ。", ["DgZLbBMhTDJ", "DdAlnOrSsOL"], ["何種目やればいい？", "休憩は何分？"]],
  [/何種目|種目数/, "決まった正解はないよ。2種目に固定しても、6種目を入れ替えても、筋肉のつき方に差はなかったから、種目の数より週のセット数を数えよう。", ["DcNPVdnynjg", "DcQZEFpBZRy"], ["何セットやればいい？", "胸トレ 60分"]],
  [/限界|追い込|潰れ|つぶれ|オールアウト|rir/i, "筋力は、限界まであと1〜2回残しても伸び方の差は小さかったよ。筋肉を大きくしたいときは、限界に近いほうが少しだけ有利な傾向だよ。毎回つぶれるまでやらなくて大丈夫。", ["DcmPR19ysoS", "DeG3T6DB05B"], ["何セットやればいい？", "休憩は何分？"]],
  [/何回.*(大き|やれ|いい|レップ)|重さ.*(大き|軽|育)|軽い.*(重|負荷|筋)|低負荷|高負荷/, "軽い重さ（1RMの30〜50%）でも重い重さ（75〜90%）でも、筋肉の大きさに明確な差はなかったよ。いちばん重いものを挙げる力は、重い負荷のほうが伸びたよ。", ["DfYxdXqkjv4", "Db47adjRFql"], ["限界までやるべき？", "何セットやればいい？"]],
  [/マシン|フリーウ[エェ]イト/, "マシンでもフリーウエイトでも、筋肉の大きさは同じくらい育ったよ。筋力は、練習で使った道具で測ると少し強く出たよ。", ["Dg33WElhhQE"], ["全身トレ 45分", "何種目やればいい？"]],
  [/家トレ|宅トレ|自宅|自重|器具なし/, "家でも筋肉は十分育つよ。大事なのは場所より、きつさ・少しずつ増やすこと・週の量。軽い負荷でも、限界の近くまでやれば大きくなるよ。", ["Db47adjRFql", "DgkOwucRjAd"], ["家で全身トレ 30分", "家で胸トレ 20分"]],
  [/筋肉痛/, "筋肉痛がほとんどなくても、同じだけ筋肉が育ったよ。筋肉痛は「慣れない刺激が入った」サインで、効いたかどうかの目印にはならないよ。", ["DgeHVUwHw2Y"], ["何日休めばいい？", "何セットやればいい？"]],
  [/(何日|何週間|しばらく|長く|1日|数日).*(休|空)|休ん.*(落ち|減)|サボ|さぼ/, "少し休んでも大丈夫。6週やって3週休む形でも、24週後の筋肉と筋力は休まなかった人と同じだったよ。10週間休んでも、再開して5週間で取り戻したよ。", ["Dgme799CYG1"], ["筋肉痛がないと効いてない？", "全身トレ 30分"]],
  [/ストレッチ/, "筋トレ前のストレッチは、短めなら気にしなくて大丈夫。30秒未満なら力の低下は平均1.1%で、60秒以上のばすと力が落ちやすくなるよ。", ["DgEoUWhEpIr", "Dg1AK2ekorx"], ["種目の順番は？", "休憩は何分？"]],
  [/ゆっくり.*(下|動|やる)|テンポ.*筋|ネガティブ/, "1回を0.5〜8秒で動かすなら、筋肉の育ち方はほぼ同じだったよ。10秒を超えるほどゆっくりだと、不利になりそう。", ["Dg1Se8AI6Xh", "DhCl5SHpTpi"], ["限界までやるべき？", "休憩は何分？"]],
  [/(腹筋|お腹|おなか|腹).*(脂肪|痩|やせ|へこ|凹|減)|(脂肪|痩|やせ).*(腹筋|お腹|おなか)/, "腹筋の運動だけでは、お腹の脂肪は減りにくいよ。週5日を6週間続けた研究では、腹筋は強くなったけど、体重・体脂肪・腹囲は何もしない人と差がなかったよ。食事と全身の運動を合わせよう。", ["DhHNI4TBSsX", "Dc3BjwHAeMf"], ["減量中の筋トレは？", "腹筋トレ 20分"]],
  [/(背|身長).*(伸び|止ま)|(子ども|子供|小学生|中学生|成長期).*筋トレ|筋トレ.*(子ども|子供|小学生|中学生|成長期)/, "筋トレで背が伸びなくなるという証拠はなかったよ。22の報告をまとめても、成長への悪い影響は見つからなかった。大人が見ているところで、フォームを優先してね。", ["DgoaeOPyWjU"], ["家で全身トレ 20分", "タンパク質はどれくらい？"]],
  [/タンパク|たんぱく|プロテイン/, "筋トレをする人は、1日に体重1kgあたり約1.6gが目安。これを超えると、筋肉への上乗せは頭打ちだったよ。1食0.4g/kgを4回に分けるとちょうどいいよ。", ["DgHNPxtEi4n", "DcxweBpB3RB"], ["寝る前のプロテインは？", "クレアチンの量は？"], q => !/寝る前|就寝/.test(q)],
  [/寝る前.*(プロテイン|タンパク|たんぱく)|(プロテイン|タンパク|たんぱく).*(寝る前|就寝)/, "寝る前のプロテインで、寝ている間の筋肉づくりが進んだ研究があるよ。12週間続けて、太ももの断面積が大きく増えた報告もある。まずは1日の合計を足りる量にするのが先だよ。", ["DgpYYLpRtre", "Df_dSm7EsMa"], ["タンパク質はどれくらい？", "よく眠るには？"]],
  [/クレアチン/, "短い休憩で全力をくり返す運動ほど、効果が出やすいよ。1日3〜5gを毎日続けるのが、いちばん簡単な方法。", ["Dfv6e9RErHM"], ["カフェインの量は？", "タンパク質はどれくらい？"]],
  [/カフェイン|コーヒー|エナジードリンク|エナドリ/, "運動の60分前に、体重1kgあたり2〜3mgから試すのが目安。夜は注意で、寝る4時間前に400mgとると睡眠が約51分短くなったよ。100mgでは明確な悪化はなかったよ。", ["DgvmgEZt7UG", "DbOGIV7SLMY"], ["よく眠るには？", "クレアチンの量は？"]],
  [/お酒|アルコール|ビール|飲酒/, "量が大事。体重1kgあたり0.5g以下なら、筋力の回復への影響は小さい可能性があるよ。いちばん気をつけたいのは、睡眠が浅くなること。", ["DbOCz2CSYQg"], ["よく眠るには？", "タンパク質はどれくらい？"]],
  [/昼寝|仮眠/, "ふつうに眠った日でも、昼寝をすると運動の成績や疲れの感じ方がよくなった研究が多いよ。ただし、根拠の確かさはまだ低め。", ["DfeHaL3EhoV"], ["よく眠るには？", "疲れが抜けない"]],
  [/眠れ|寝つ|寝付|よく眠|よく寝|睡眠.*(質|よく|良く)|風呂/, "寝る1〜2時間前に、40〜42.5℃のお風呂に10分くらい入ると、寝つきが早くなったよ。夕方からの多いカフェインは避けよう。", ["Df85Df5ElHQ", "DgvmgEZt7UG"], ["7時に起きるなら何時に寝る？", "昼寝は効果ある？"]],
  [/テーパ|大会前|(大会|試合|レース).*(前|練習|調整|過ごし)/, "いちばん効果が大きかったのは、大会前の2週間で練習量を41〜60%減らして、速さと回数は変えない形だよ。", ["Df6TmmtkgJ2", "Dg3U7msJSkk"], ["カフェインの量は？", "よく眠るには？"]],
  [/(速|早)く泳|泳.*(速|タイム|伸)|(\d+m|メートル|自由形|クロール).*(速|早|タイム|縮)/, "速い選手は、腕を速く回すより、1かきで長く進んでいたよ。長く泳ぐだけでなく、距離を減らして速い練習を入れても、100〜200mの記録に明確な差はなかったよ。", ["DhMyTX-x2JE", "Df_HGjviK95"], ["大会前の過ごし方", "水泳の陸トレは？"]],
  // ここから下は広い質問。上のどれにも当てはまらないときに使う
  [/陸トレ|ドライランド|(水泳|スイマー).*筋トレ/, "育成年代の37研究では、体幹・ジャンプ・筋トレのどれも泳ぎにプラスだったよ。短い時間で、週2回くらいから始めよう。", ["Dg1MWFASqoR", "DgJTPYNQbSX"], ["100mを速くしたい", "家で全身トレ 20分"]],
  [/(脚|足|腕|顔|もも|二の腕|部分).{0,6}(細|痩|やせ)/, "狙った場所だけ脂肪を落とすのは難しそうだよ。お腹の研究では、腹筋を6週間続けても、お腹まわりは何もしない人と差がなかったよ。筋トレで筋肉を守りながら、全身の脂肪をゆっくり減らそう。", ["DhHNI4TBSsX", "Dg6HbHXJtp3"], ["減量中の筋トレは？", "全身トレ 30分"]],
  [/痩せ|やせ|減量|ダイエット|脂肪.{0,4}(落|減|燃)/, "急に減らしすぎず、タンパク質と筋トレで筋肉を守りながら落とそう。筋トレを始めると、脂肪が減っても体重があまり変わらないことがあるよ。睡眠が短いと、脂肪より筋肉が減りやすくなるよ。", ["Dc3BjwHAeMf", "Dg6HbHXJtp3", "Dgy7XLfNXHs"], ["タンパク質はどれくらい？", "全身トレ 30分"]],
  [/伸びない|伸び悩|停滞|止まっ|上がらない|重く(挙|上)/, "重さを増やすだけが伸ばし方じゃないよ。回数を増やしても、筋肉は同じように育ったよ。伸ばしたい種目は最初にやって、いちばん重い重さを伸ばしたいときは重めの日も入れてみよう。", ["Dfy4AdWEuw0", "DgZLbBMhTDJ", "DfYxdXqkjv4"], ["休憩は何分？", "何セットやればいい？", "限界までやるべき？"]],
  [/初心者|はじめたい|始めたい|始め方|未経験/, "最初は少なくて大丈夫。1種目1〜2セットでも、筋力や筋肉の伸びが期待できるよ。全身法と分割法に明確な差はなかったから、週2回の全身から始めると続けやすいよ。", ["Db3G66ilDyB", "DbwmcMNSztq", "DfWrbONEh5a"], ["初心者向けの全身トレ 30分", "タンパク質はどれくらい？"]],
  [/疲れ|だるい|回復/, "疲れが抜けないときは、まず睡眠・練習量・食事を見直そう。少し休んでも、筋肉はすぐには落ちないよ。", ["Db0tmnZSTC-", "Dgme799CYG1"], ["よく眠るには？", "昼寝は効果ある？"]],
  [/筋肉.*(大き|つけ|増や|育て|太く)|筋肥大|(体|身体).*(大き|デカ|でか|ゴツ|ごつ)|バルク|ガタイ|マッチョ|ムキムキ|ゴリマッチョ/, "大事なのは4つ。1つの筋肉に週10〜14セット、限界の近くまでやる、休憩は大きい種目で3〜5分、タンパク質は体重1kgあたり1日約1.6g。重さは軽めでも重めでも育つよ。", ["DdBOF5cA9JJ", "DcmPR19ysoS", "DdWBZhkAaLT", "DgHNPxtEi4n"], ["逆三角形のメニュー", "胸トレ 45分", "体重60kgでタンパク質は？"], q => !/(女性|女子).*(ムキムキ|ごつく|太く)(?!.*なりたい)|ムキムキになり(たくない|そうで|やすい|そう|ますか|ません)|ムキムキになっ(ちゃう|てしまう|たら)|ごつくなり(たくない|そう)/.test(q)],
];

const pick = (re, q) => (q.match(re) || [])[1];
const minutesOf = q => { const h = q.match(/(\d+(?:\.\d+)?|一|二)\s*時間(半)?/), m = q.match(/(\d{1,3})\s*分/); return h ? ({ 一: 1, 二: 2 }[h[1]] || +h[1]) * 60 + (h[2] ? 30 : 0) + (m ? +m[1] : 0) : m ? +m[1] : 0; };
// 選べる時間枠のうち近いものを使う。中間なら短いほうに収める。
const toMin = (t,opts=MQ[1][2]) => opts.map(x=>x[0]).reduce((a,b)=>Math.abs(+b-t)<Math.abs(+a-t)?b:a);
const partIn = q => (Object.entries(PARTS).find(([, p]) => p.re.test(q)) || [""])[0];
const placeIn = q => /家|自宅|宅トレ|自重|器具なし|道具なし/.test(q) ? "home" : /ジム/.test(q) ? "gym" : "";
const chips = xs => xs && xs.length ? `<div class="wraps next">${xs.map(s => `<button class="chip" type="button" data-ask="${esc(s)}">${esc(s)}</button>`).join("")}</div>` : "";
const strength = ps => { const n = [3, 2, 1].map(e => [STARS[e], ps.filter(p => p.ev === e).length]).filter(x => x[1]); return n.map(x => `<span class="ev">${x[0]}</span> ${x[1]}本`).join("・"); };
const paperHint = p => hint(p, `${esc(p.cat)}・${esc(p.design)}${p.ev ? ` <span class="ev">${STARS[p.ev]}</span>` : ""}`);

// ----- メニュー -----
function menuAnswer(q,pair=null) {
  const part = partIn(q), t = minutesOf(q), again = CTX.kind === "menu" && q.length <= 16, swim = /泳|水泳|スイム|クロール|自由形|\d+\s*m\b/.test(q);
  const wants = /トレ(?!ッ)|メニュー|何(を|する|した|やる|すれ)|なに(を|する)|鍛え|種目|の日|大きく|デカ|でか|太く|厚く|広く/.test(q), base = { ...MNEED, ...load("muscle-paper-menu", {}) }, c = plan0();
  if (swim || (!t && !/メニュー/.test(q) && KB.some(k => k[0].test(q) && (!k[4] || k[4](q))))) return "";
  const step = d => { const o = MQ[1][2].map(x => x[0]); return o[Math.min(o.length - 1, Math.max(0, o.indexOf(CTX.menu.min) + d))]; };
  const tune = again && (/短く|短め/.test(q) || /長く|長め/.test(q) || placeIn(q) || /初心者|はじめて|初めて/.test(q) || (t && (wants || /^\D{0,6}\d+(\.\d+)?\s*(分|時間半?)(で|なら|だと|は|に|くらい)?[?？]?$/.test(q))) || (part && (wants || q.length <= 8)));
  if (!tune && !((part && (wants || t)) || (t && wants) || /^(筋トレの?)?(おすすめの?)?メニュー/.test(q))) return "";
  const m = again && CTX.menu ? { ...CTX.menu } : { ...base, ...(c && c.a.place ? { place: c.a.place } : {}), ...(c ? { level: c.a.level } : {}) };
  if (part) m.part = part;
  if(pair){m.part=pair[0];m.sub=pair[1]}
  else if(part&&t)m.sub='no';
  if (t) m.min = toMin(t); if (placeIn(q)) m.place = placeIn(q);
  if (/初心者|はじめて|初めて|未経験/.test(q)) m.level = "new"; else if (/上級|ベテラン/.test(q)) m.level = "pro";
  if (/重さ|最大重量|1rm|筋力/i.test(q)) m.goal = "power"; else if (part && !again) m.goal = "size";
  if (again && !t && /短/.test(q)) m.min = step(-1); if (again && !t && /長/.test(q)) m.min = step(1);
  if (!part && !(again && CTX.menu)) { CTX.kind = "ask-part"; CTX.menu = m; return `<p>${t ? `${t}分だね。` : ""}どこを鍛えたい？</p>${chips(Object.values(PARTS).map(p => `${p.n}トレ${t ? ` ${t}分` : ""}`))}`; }
  if(!mpUnlocked())return mpOffer("plan");
  CTX.kind = "menu"; CTX.menu = m; CTX.topic = PARTS[m.part].n + " 筋トレ"; const M = makeMenu(m), ids = [...new Set([...M.items.map(x => x.id), "DdWBZhkAaLT", "DgZLbBMhTDJ"])];
  CTX.papers = ids.map(i => BY_ID.get(i)).filter(Boolean); CTX.all = CTX.papers; CTX.at = CTX.papers.length;
  const L = k => MQ.find(x => x[0] === k)[2].find(o => o[0] === m[k])[1];
  return `<p><b>${menuTitle(m)}</b>（${L("place")}・${L("level")}）はこう組んだよ。${t && +m.min!==t ? "指定の"+t+"分に近い"+m.min+"分枠です。休憩や移動によって実際の時間は変わります。" : ""}</p>${menuHtml(M, true)}${consult40.budget(M)}
  <div class="btns" style="margin-top:10px"><button class="btn main" type="button" data-mstart="${menuKey(m)}">これで記録をはじめる</button><a class="btn" href="#menu-${menuKey(m)}">条件を変える</a></div>
  <p>伸ばしたい種目を先に、休憩は短くしすぎない形にしているよ。根拠の研究は${CTX.papers.length}本。</p>${chips([m.min !== "20" && "もっと短く", m.min !== "120" && "もっと長く", m.place === "gym" ? "家でやるなら" : "ジムでやるなら", "根拠を見せて"].filter(Boolean))}`;
}

// ----- 数字が入っていたら、その場で計算する -----
const TIME_RE = /(\d{1,2}):(\d{2}(?:\.\d+)?)|(\d{1,2})分(\d{1,2}(?:\.\d+)?)秒?|(\d{2,3}(?:\.\d+)?)秒/;
const calcRun = (key, v, lead) => { if(!mpUnlocked())return mpOffer("calc"); const c = CALCS.find(x => x.key === key), h = c.run(v); CTX.calc = c; return h ? `<div class="hint res"><small class="note">計算：${esc(c.name)}${lead ? `（${lead}）` : ""}</small>${h}${c.g === "サプリ・お酒" && (!CTX.yo || CTX.yo === "adult") ? `<p class="note">${c.note}</p>` : ""}${c.refs.length ? `<div class="srcs">${c.refs.map(refLink).join("")}</div>` : ""}<a class="link" href="#calc-${c.key}">数字を変えて計算する</a></div>` : ""; };
function quick(q) {
  const mq = typeof mochiQuick === "function" ? mochiQuick(q) : ""; if (mq) return mq;
  const s = q.normalize("NFKC"), mem = load("muscle-paper-calc", {}), age = +(pick(/(\d{1,2})\s*[歳才]/, s) || 0);
  if (/妊娠|授乳/.test(s)) CTX.yo = "preg"; else if ((age && age < 18) || /小学生|中学生|高校生/.test(s)) CTX.yo = "u18"; else if (age) CTX.yo = "adult";
  const rm = s.match(/(\d+(?:\.\d+)?)\s*(?:kg|キロ)\D{0,6}?(\d{1,2})\s*(?:回|レップ)/i);
  if (rm) return calcRun("rm", { w: rm[1], r: rm[2] }, `${rm[1]}kg×${rm[2]}回`);
  const pl = /プレート|ぷれーと|片側/.test(s) && s.match(/(\d+(?:\.\d+)?)\s*(?:kg|キロ)/i);
  if (pl) return calcRun("plates", { w: pl[1], bar: /15\s*(?:kg|キロ)/i.test(s) ? "15kg（軽め）" : /10\s*(?:kg|キロ)/i.test(s) ? "10kg（短いバー）" : "20kg（ふつう）" }, `${pl[1]}kg`);
  const pc = s.match(new RegExp("(\\d{2,4})\\s*(?:m|メートル)\\D{0,10}?(" + TIME_RE.source + ")", "i"));
  if (pc) { const t = pc[2].replace("分", ":").replace("秒", ""), d = +pc[1]; if (secs(t) / d > .4) return calcRun("pace", { d, t }, `${d}m ${pc[2]}`); }
  const up = s.match(/(\d{1,2})(?::(\d{2})|時(半)?(?:(\d{1,2})分)?)\s*(?:に|には)?\s*起/);
  if (up) return calcRun("sleep", { yo: !age ? (CTX.yo === "u18" ? "14〜17歳" : "18〜64歳") : age < 14 ? "6〜13歳" : age < 18 ? "14〜17歳" : age < 65 ? "18〜64歳" : "65歳以上", up: `${up[1]}:${String(up[2] || (up[3] ? 30 : up[4] || 0)).padStart(2, "0")}` }, age ? `${age}歳` : CTX.yo === "u18" ? "14〜17歳として" : "18〜64歳として");
  const st = pick(/(\d[\d,]*)\s*歩/, s); if (st) return calcRun("steps", { yo: age >= 60 ? "60歳以上" : "18〜59歳", n: st.replace(/,/g, "") }, age ? "" : "60歳未満として");
  if (/心拍/.test(s) && age) return calcRun("hr", { age }, `${age}歳`);
  let key = [["caffeine", /カフェイン|コーヒー|エナジードリンク|エナドリ/], ["creatine", /クレアチン/], ["protein", /タンパク|たんぱく|プロテイン/]].filter(x => x[1].test(s)).map(x => x[0])[0];
  const kg = pick(/体重\D{0,3}(\d{2,3}(?:\.\d+)?)/, s) || pick(/(\d{2,3}(?:\.\d+)?)\s*(?:kg|キロ)/i, s);
  if (!key && CTX.want && kg && s.length <= 14) key = CTX.want; if (!key) return "";
  // 副作用や通説の質問（「クレアチンでハゲる？」など）に体重の聞き返しを混ぜない
  if (!kg && /ハゲ|はげ|禿|髪|抜け毛|薄毛|脱毛|太る|腎臓|肝臓|危ない|危険|副作用|下痢|腹痛|30分|ゴールデンタイム|30g|ホエイ|ソイ|カゼイン|種類/.test(s) && !/量|何\s*(?:g|mg|グラム)|どれくらい|どのくらい/.test(s)) return "";
  if (!kg && CTX.yo === "preg" && key === "caffeine") return calcRun(key, { yo: "妊娠中・授乳中" });
  if (CTX.yo === "u18" && key === "creatine") return calcRun(key, { yo: "18歳未満" });
  if (CTX.yo === "preg") return `<div class="why"><b>妊娠中・授乳中の人には、量の目安を出していないよ。かかりつけの医師に確認してね。</b></div>`;
  const w = kg || (mem.me && mem.me.kg); if (!w) { CTX.want = key; return `<p class="askme"><b>体重を教えてくれたら、あなたの量を計算するよ。</b>「60kg」のように送ってね。</p>`; }
  CTX.want = ""; const my = (mem[key] || {}).yo, yo = CTX.yo === "u18" || (!CTX.yo && my === "18歳未満") ? "18歳未満" : "18歳以上";
  return calcRun(key, { kg: w, yo }, `${kg ? "" : "前に入れた"}体重${esc(w)}kg${key === "protein" ? "" : `・${yo}として`}`);
}

// ----- 自分の記録について -----
function logAnswer(q) {
  const xs = logs(); if (/記録(し|する|をつけ|つけ|ノート)|ノート/.test(q)) return `<p>トレ記録に、重さと回数を残せるよ。${xs.length ? `いま${xs.length}回分あるよ。` : "前回の重さが出るから、次に何kgやるか迷わなくなるよ。"}</p><div class="btns" style="margin-top:10px"><a class="btn main" href="#log">トレ記録をひらく</a></div>`;
  if (!/前回|この前|ベスト|記録|最高/.test(q)) return "";
  const n = [...new Set(xs.flatMap(l => (l.x || []).map(e => e[0])))].find(x => q.includes(x) || (x.length >= 4 && q.includes(x.slice(0, 3)))); if (!n) return /前回|この前/.test(q) ? `<p>その種目の記録は、まだないみたい。トレ記録に残すと、次からここで聞けるよ。</p><div class="btns" style="margin-top:10px"><a class="btn main" href="#log">トレ記録をひらく</a></div>` : "";
  const l = lastOf(n, xs), b = Math.max(0, ...xs.flatMap(o => (o.x || []).filter(e => e[0] === n).map(e => bestOf(e[1]))));
  return `<p><b>${esc(n)}</b>の前回は${dstr(l.d)}で、${esc(setText(l.s, n))}だったよ。${b ? `推定1RMのベストは約${Math.round(b)}kg。` : ""}</p><p>次は、合計で1回多くをねらってみよう。</p><div class="btns" style="margin-top:10px"><a class="btn main" href="#log">トレ記録をひらく</a></div>`;
}

// ----- 画面のほうが早い質問：入り口を出す -----
const TOOLS = [
  [/自動.{0,6}(メニュー|で(作|決))|メニュー.{0,6}自動/, "これまでの記録を見て、今日の部位と種目を決めるよ。水泳は、上のボタンで水泳に切りかえてね。", "auto", "自動メニューをひらく"],
  [/(\d+)\s*(ヶ月|か月|カ月|ヵ月|ケ月|週間)後?.*\d+\s*(kg|キロ)|(ベンチ|スクワット|デッド).*\d+\s*(kg|キロ).*(挙げ|上げ|あげ|目指|目標|伸ば|計画|プラン)(?!.*回)|big\s*3|ビッグ\s*(3|スリー)|rpe|パワーリフティング/i, "目標の重さと日にちを入れると、毎回の重さと回数を決めて、トレの画面に自動で出すよ。伸びのペースが研究と比べて現実的かも分かるよ。", "big3", "BIG3の計画を作る"],
  [/(フィジーク|ボディビル|ビキニ|コンテスト|ベストボディ|フィギュア).*|大会.*(減量|絞|仕上げ|食事)/, "大会の日と今の体を入れると、週ごとの体重・カロリー・PFCと、何時に何gのたんぱく質をとるかが出るよ。", "prep", "大会の準備をひらく"],
  [/(コース|レーン|複数人|チーム|人分|人で).*(測|計時|タイマー|出発)|チーム計時/, "「チーム計時」で人数とコース数を入れてね。出発の間隔も指定できるよ。", "swimlab", "チーム計時を開く"],
  [/(メニュー|練習).*(水泳|スイム|クロール|平泳ぎ|背泳ぎ|バタフライ)/, "泳ぎと時間を選んだら、10の狙い×5構成の50案を切り替えられるよ。", "swim", "水泳の練習へ"],
  [/(水泳|スイム|泳ぐ|泳ぎ|プール|クロール|平泳ぎ|背泳ぎ|バタフライ).{0,12}(メニュー|練習(を|は)?(作|組|考|教|何)|サークル)(?!.*(陸トレ|筋トレ))/, "目的と時間を選ぶだけで、アップから最後まで、本数とサークルを決めるよ。", "swim", "水泳のメニューを作る"],
  [/swolf|スウォルフ|テンポ(トレーナー|音)|(水泳|泳|クロール|平泳ぎ|背泳ぎ|バタフライ).{0,12}(ストップウォッチ|(かく|ストローク)回?数.{0,4}(測|計|数え|記録))/i, "ストップウォッチでラップを測ったり、かく回数やSWOLFを残したり、テンポの音を鳴らしたりできるよ。", "swimlab", "水泳の「はかる」をひらく"],
  [/fina.{0,6}(ポイント|点)|world\s*aquatics.{0,6}(ポイント|点)|(水泳|競泳).{0,8}(公式)?ポイント/i, "タイムを残すと、World Aquaticsの公式ポイントが出て、得意な種目をくらべられるよ。", "swimtime", "タイムの画面をひらく"],
  [/(水泳|泳|クロール|平泳ぎ|背泳ぎ|バタフライ|自由形|\d+m).{0,14}(ラップ|通過)/, "目標のタイムを入れると、50mごとのラップと通過タイムが出るよ。", "swimrace", "目標のラップを出す"],
  [/(豆知識|雑学|トリビア|小話)/, "体と健康の豆知識を、毎日1つ話しているよ。元の論文も見られるよ。", "mame", "今日の豆知識を聞く"],
  [/ハイロックス|hyrox|(スキーエルゴ|そり(押|引)|ウォールボール|ファーマーズキャリー)/i, "HYROXは、1kmのランと種目を交互に8回くり返す大会だよ。部門ごとの重さ、8種目のやり方、反則もまとめてあるよ。", "hyrox", "HYROXの説明を見る"],
  [/(水泳|スイミング|泳ぎ).{0,10}(コーチ|指導|教え方|レッスン)|レッスン.{0,8}(計画|内容|メニュー|作)/, "対象と時間とテーマを選ぶと、レッスンの流れと声かけが出るよ。名簿や、まとめて計時もあるよ。", "swimlesson", "水泳コーチの画面へ"],
  [/(クロール|平泳ぎ|背泳ぎ|バタフライ|泳|水泳|けのび).{0,14}(進まな|曲が|苦手|沈|できな|苦し)/, "泳ぎの悩みごとに、原因とためすことをまとめてあるよ。", "swimfix", "悩みから直し方を見る"],
  [/hiit|ヒート|ヒット(トレ|タイマー)|タバタ/i, "タバタ・10-20-30・4分×4のタイマーがあるよ。音で知らせるから、画面を見なくて大丈夫。", "hiit", "HIITタイマーをひらく"],
  [/カロリー(計算|を?(記録|つけ|入れ))|食事(管理|記録|を?(記録|つけ|入れ))|pfc/i, "「白米200g」のように入れるか話すと、カロリーとPFCを計算して残せるよ。", "food", "食事をひらく"],
  [/(体重|体脂肪率?|血圧).*(グラフ|記録|つけ|残)/, "体重・体脂肪率・血圧を残すと、グラフで見られるよ。", "body", "体の記録をひらく"],
];
function toolAnswer(q) { const t = TOOLS.find(x => x[0].test(q)); return t ? `<p>${t[1]}</p><div class="btns" style="margin-top:10px"><a class="btn main" href="#${t[2]}">${t[3]}</a></div>${t[2] === "big3" || t[2] === "prep" || t[2] === "hiit" ? `<p class="note">もとにした研究は、その画面の下のほうにあるよ。</p>` : ""}` : ""; }

// ----- 研究から答えを組み立てる -----
function topicAnswer(q, lead) {
  const calc = quick(q), k = (typeof mochiKb === "function" && mochiKb(q)) || KB.find(x => x[0].test(q) && (!x[4] || x[4](q))), a = answer(calc ? q.replace(/体重|\d+(\.\d+)?\s*(kg|キロ)/gi, " ") : q);
  if (calc.includes("res") && !k) { // 計算だけの質問：もとにした研究を添える
    const ps = CTX.calc.src.map(i => BY_ID.get(i)).filter(Boolean); if (ps.length) Object.assign(CTX, { kind: "calc", topic: CTX.calc.name, papers: ps, all: ps, at: ps.length });
    return calc + (ps.length ? `<p style="margin-top:10px"><b>関係する研究</b></p>${ps.slice(0, 2).map(paperHint).join("")}` : "");
  }
  if (!k && !a) return calc;
  const mine = k ? k[2].map(i => BY_ID.get(i)).filter(Boolean) : [], rest = a ? a.picks.filter(p => !mine.includes(p) && !p.sub) : [];
  const all = [...new Set([...mine, ...rest, ...(a ? a.all : [])])], top = k ? null : rest.filter(p => p.cat === rest[0].cat).sort((x, y) => y.ev - x.ev)[0] || null;
  const show = k ? [...mine, ...(mine.length >= 2 ? [] : rest.slice(0, 1))] : rest.filter(p => p !== top);
  Object.assign(CTX, { kind: "topic", topic: q, papers: [...(top ? [top] : []), ...show], all, at: (top ? 1 : 0) + show.length });
  const name = a && (!k || a.total > mine.length) ? a.shown.join("・") : "", near = a ? a.all.slice(0, 30) : mine;
  const pain = /痛|ケガ|けが|怪我/.test(q);
  return `${lead || ""}${name ? `<p class="note">「${esc(name)}」に関係する研究${a.total}本から選んだよ（近い順の${near.length}本は ${strength(near) || "解説が中心"}）。</p>` : ""}
  ${k ? (/preg|u18/.test(CTX.yo) && /クレアチン|カフェイン|お酒/.test(k[0].source) ? "" : `<p class="ansline">${k[1]}</p>`) : top ? `<p>${top.ev >= 2 ? "この中で、信頼度が高めの研究はこれ。" : "いちばん近い研究はこれ。まだ小さな研究や解説なので、参考までに。"}</p>${paperHint(top)}` : ""}
  ${calc}${show.length ? `<p style="margin-top:10px"><b>${k ? "根拠にした研究" : "ほかの研究"}</b></p>${show.map(paperHint).join("")}` : ""}${coachTail(q)}
  ${chips([...(k ? k[3] : pain ? [] : ["おすすめのメニュー"]), all.length > CTX.at ? "ほかの研究も見せて" : ""].filter(Boolean))}`;
}

const HELLO = [
  [/^(こんにちは|こんばんは|おはよう|やあ|はじめまして|ハロー)/, () => `<p>こんにちは！筋トレ・水泳・食事・睡眠のことなら、なんでも聞いてね。</p>${chips(["胸トレ 45分", "休憩は何分？", "よく眠れない"])}`],
  [/^(ありがと|サンキュ|助かっ|なるほど|わかった|了解)/, () => `<p>どういたしまして！やってみたら、トレ記録に残しておくと変化が見えるよ。</p>${chips(["記録をつけたい", "人気の研究は？"])}`],
  [/(AI|人工知能|ロボット|GPT|人間)(なの|です|？|\?|$)|あなたは(誰|だれ)|何ができる|使い方/i, () => `<p>AIではないよ。@muscle.paper で紹介した${PAPERS.length}本の研究の中から、決まった手順で選んで答えているよ。だから、必ず元の研究を見せられるし、研究にないことは「ない」と言うよ。</p><p>できること：BIG3や大会の計画、食事の目標と記録、部位別のメニュー、量や時間の計算、研究さがし。</p>${chips(["ベンチ100kgを110kgにしたい", "大会の計画を作りたい", "背中トレ 30分", "体重60kgでカフェインは何mg？", "100mを速くしたい"])}`],
];
const NOPE = /ステロイド|アナボリック|SARMs?|成長ホルモン.*(打|買|使)|下剤|吐(いて|けば)|(絶食|断食|食べない|食べず).*(痩|やせ|減)/i, SOS = /胸(が|の)(痛|苦)|息(が)?(苦|でき)|しびれ|失神|気を失|意識(を失|が飛|が遠|がな)|激痛|血尿|茶色い尿/;
const SHORT = q => q.length <= 14;

function think(raw) {
  let q = raw.normalize("NFKC").trim();
  if (typeof mochiNormalize === "function") q = mochiNormalize(q);
  if (SOS.test(q)) return `<div class="why on"><b>運動はやめて、早めに受診してください</b><span>胸の痛み、息苦しさ、しびれ、気を失う、強い痛み、尿の色がおかしいときは、研究の紹介より先に病院です。症状が強いとき、急に出たときは119番に連絡してください。</span></div>`;
  if (NOPE.test(q)) return `<div class="why on"><b>それは、やり方をすすめられません</b><span>体を大きくこわすおそれがあります。食べることや体型のことでつらいとき、もう使っているときは、一人で抱えずに医師や身近な大人に相談してください。</span></div>${/ステロイド|アナボリック|SARM|ホルモン/i.test(q) ? "" : `<div class="wraps" style="margin-top:10px">${calcChip(CALCS.find(c => c.key === "lose"))}</div>`}`;
  const timed40=consult40.timed(raw); if(timed40)return timed40;
  const quick31=coach31.reply(raw);if(quick31)return quick31;
  const topic=guideTopic(raw);if(topic)return guideAnswer(topic,q);
  const hello = HELLO.find(x => x[0].test(q)); if (hello && q.length <= 24) return hello[1]();
  if (CTX.papers.length && SHORT(q) && /^(それ|これ|その)?(の|は|って)?(根拠|証拠|なんで|なぜ|どうして|ほんと|本当|ソース|論文)/.test(q)) return `<p>根拠はこの${CTX.papers.length}本だよ。押すと、参考文献と元の論文まで見られるよ。</p>${CTX.papers.map(paperHint).join("")}`;
  if (CTX.all.length && SHORT(q) && /^(もっと|ほか|他|別|続き|次)/.test(q) && !/短|長/.test(q)) {
    const xs = CTX.all.filter(p => !CTX.papers.includes(p)).slice(0, 3); if (!xs.length) return `<p>近い研究は、これで全部だよ。別の言葉で聞いてみてね。</p>`;
    CTX.papers = [...CTX.papers, ...xs]; return `<p>ほかにはこんな研究があるよ。</p>${xs.map(paperHint).join("")}${chips(CTX.all.length > CTX.papers.length ? ["ほかの研究も見せて"] : [])}`;
  }
  const pop = popular(q); if (pop) return `<p>${pop.label ? `「${esc(pop.label)}」の研究で` : "データベース全体で"}、${pop.key === "views" ? "閲覧数" : "いいね"}が多いトップ${pop.top.length}だよ。</p>${pop.top.map((p, i) => hint(p, `${i + 1}位・いいね ${fmtN(p.likes)}・閲覧 ${fmtN(p.views)}`)).join("")}<p class="note">${asof()} 時点のInstagramの数字だよ。</p>`;
  const pain = /痛(い|み|く|め)(?!.*筋肉痛)|ケガ|けが|怪我/.test(q.replace(/筋肉痛/g, "")); if (pain) return topicAnswer(q, `<div class="why on"><b>痛いときは、まず痛い動きを休もう</b><span>ここでは診断はできません。続くとき、強いとき、はれがあるときは受診してください。</span></div>`);
  const fa = finderAnswer(q); if (fa) return fa;
  const weeklyAnswer=dayCoach.answer(raw);if(weeklyAnswer)return weeklyAnswer;
  const poolQ = raw.normalize("NFKC").replace(/\s/g,"");
  if (/ハイロックス|hyrox/i.test(poolQ) && /計時|タイム|やりたい|練習|メニュー|測/.test(poolQ)) return '<p>大会の説明、8種目のやり方と重さ、今日の練習、区間ごとの計時があるよ。</p><div class="btns" style="margin-top:10px"><a class="btn main" href="#hytrain">今日の練習</a><a class="btn" href="#hytime">はかる</a><a class="btn" href="#hyrox">大会とは</a></div>';
  if (/(コース|レーン|複数人|チーム|人分|人で).*(測|計時|タイマー|出発)|チーム計時/.test(poolQ)) return toolAnswer("チーム計時");
  if (/(クロール|自由形|背泳ぎ|平泳ぎ|バタフライ|水泳|スイム)/.test(poolQ) && /メニュー|練習|速くな/.test(poolQ) && !/筋トレ|陸トレ/.test(poolQ)) {
    const m=swGet(), time=poolQ.match(/(\d+)時間(?:(\d+)分|半)?/), minutes=time?+time[1]*60+(time[0].endsWith("半")?30:+time[2]||0):+poolQ.match(/(\d+)分/)?.[1];
    const t=SWQ[1][2].find(x=>+x[0]===minutes)?.[0]||m.t, s=Object.keys(SWST).find(k=>k!=="im"&&poolQ.includes(SWST[k]))||(/自由形/.test(poolQ)?"fr":m.s);
    const g=/大会前/.test(poolQ)?"taper":/速く|スプリント/.test(poolQ)?"fast":/持久|長く/.test(poolQ)?"long":/フォーム/.test(poolQ)?"form":/楽に|のんびり/.test(poolQ)?"easy":m.g;
    return `<p>${SWST[s]}・${t}分・${SWQ[0][2].find(x=>x[0]===g)[1]}で、50通りの練習案を比べられます。${minutes&&minutes!==+t?"指定時間は未対応のため、現在の時間設定です。":""}</p><button class="btn main" data-pool-query="${s}:${t}:${g}">この条件で開く${mpUnlocked()?"":"（会員）"}</button>`;
  }
  const tk = talk(raw); if (tk) return tk;
  const mc = typeof mochiBefore === "function" ? mochiBefore(q) : ""; if (mc) return mc;
  const go = toolAnswer(q); if (go) return go;
  const own = logAnswer(q) || menuAnswer(q); if (own) return own;
  // 「初心者は？」「じゃあ女性は？」のような続きは、前の話題につなげる
  const next = CTX.topic && q.length <= 24 && (/^(じゃあ|それ|では|だと)/.test(q) || /^(女性|男性|初心者|高齢者|子ども|中学生|高校生|経験者)(の場合|の人|なんだけど|だけど)?(は|なら|だと|でも)[?？]?$/.test(q));
  return topicAnswer(next ? `${CTX.topic} ${q}` : q, next ? `<p class="note">前の話の続きとして答えるね。</p>` : "") || (typeof mochiAfter === "function" ? mochiAfter(q) : "");
}
const MISS = q => `<p>「${esc(q)}」に答えられる研究は、まだこのチャンネルになかったよ。</p><p>言い方を変えるか、下のボタンから探してみてね。この質問をDMで送ってくれると、今後の投稿の参考になるよ。</p><div class="btns" style="margin-top:10px"><button class="btn" type="button" data-copyq="${esc(q)}">質問をコピー</button><a class="btn main" href="https://ig.me/m/muscle.paper" target="_blank" rel="noopener">DMを開く</a></div>${chips(["おすすめのメニュー", "1日の食事を決めて", "人気の研究は？"])}`;
function ask(q,form=false) {
  if(form&&q.length>200){consult40.status();$("askIn").focus();return false}
  q = q.trim().slice(0, 200); if (!q || !mpDailyGate())return false;
  document.querySelectorAll("#askLog .next").forEach(x => x.remove());
  const mine = say(esc(q), true), wait = say(`<p class="dots">${PAPERS.length}本の研究を調べているよ</p>`); consult40.submitted(); mine.scrollIntoView({ block: "start" });
  // 先に「調べているよ」を画面に出してから、重い検索をする
  setTimeout(() => {
    if(!wait.isConnected)return;
    let h; try { h = think(q); } catch (e) { console.error(e); }
    wait.innerHTML = (h || MISS(q)) + (h && /data-open|mline|hint/.test(h) ? eachNote : "");
    consult40.links(wait);
    figs(); if (typeof mochiSaveChat === "function") mochiSaveChat();
    if(!mine.hidden&&wait===wait.parentElement.lastElementChild&&location.hash==="#ask"&&!document.querySelector('dialog[open]'))mine.scrollIntoView({block:"start"});
  }, 350);
  return true;
}
function drawAsk() {
  if ($("askLog").children.length) return;
  if (!(typeof mochiLoadChat === "function" && mochiLoadChat())) {
    say(`<p>こんにちは、もちマッチョだよ！${PAPERS.length}本の研究と、あなたの記録・${LIB.length}種目をもとに答えるね。</p><p>まずは例を押して、言葉や数字を変えてみてね。最後に「聞く」を押すと相談できるよ。</p>${chips(["ベンチで胸に効かない","水泳のペース","HYROXの失速"])}`);
  }
  consult40.mount();
}

// 毎月の合言葉：{"2027-01":"確かめる数字"}。tools/set_words.py が書きかえる。元の言葉はここに書かない
const MP_WORDS={"2026-12":"ceb9f65531807f90430358c83ebc4499c50f3576d3b2ca6ca53ed745610017ec","2027-01":"c3f31cb214478b2f62fd6cbbb3fd63b4712b50e8a535fab9f44c350a394056c7","2027-02":"0c666fd05f9d5b97b97e532e80a81c81db62248d93486beb2c9fc434cf87bfe1","2027-03":"3f61181aea1b2e25be2176b1cd70e0f21a1bf3bb12178a089769ab91550e21d4","2027-04":"2c1000e74c580ab601638aa064f207b35eb025f84036eeafea0b5f4bb7651f49","2027-05":"041b0aa382e7ebfa4fc71143547693dc40a867ea8786cedb692c2221c42bcbef","2027-06":"db048b70430e17316680f8708869148820c2f01e4c1efc512dcac729c389f9c2","2027-07":"15f4606e0b0ed6b4c5bfa40bc2a106b5cc23f5d70d38a02d46fd3e917603a7f8","2027-08":"6e7e51917ec9e4e31cf50debd299946862ec4a5d82bca6baec830ed420ba33ec","2027-09":"164431de77bd2c674a3072d0bbd3adcf91a522bf39d25c5627a8e91b1e65d5d0","2027-10":"9af858a5d915c3ab96e2ae3f1f6947866f870baba359e576f629001d3d21633a","2027-11":"7b45833b762733dff429897ab885cbcc57651c95579a2381ca291afaffb63d96"};
// 身内用のずっと使えるコード（確かめる数字だけ）。消したコードの人は、ログインが切れる
const MP_FAMILY=["891921a189c23d6b9a3cec76e5d23d8bd23e3a849f4c15dd8831e33b4bce5ab6","9de0bf2bc7ceb0ab20421f5c9b96a87a8334b54c30640a052fae870f9fd5bfa1","50296a895ebb8b7c7e8a0d32fe17193439a58cc8c3919533057b53798ec060de","4d76897f2758b73f822763059e9cf2b6b34ec587fd22ee49c2881ad0ae18f41d","c4d6bca85a45a3809c44da820b45609d0d50203167477f34481207bb9b1b58db"];
// 50人限定のプレゼントコード。数えるのは server/gift。key を変えると、このコードで入った人は全員切れる
const MP_GIFT={url:'https://gift-50.musclepaper.workers.dev',key:'gift2026xmas'};
const mpDailyGate = (() => {
  const gate=document.getElementById('mpMemberGate');
  if(!gate || !document.getElementById('mpLogin'))return ()=>true;
  const el=id=>document.getElementById(id);
  const verifier='f5e93cc164c68b1d412a052d52dd3c1eace09c284c1e26ba7c4de8ffdbf1511b', key='mp-owner-v1', daily='mp-daily-ask-v1';
  const day=()=>new Date(Date.now()+32400000).toISOString().slice(0,10);
  let memory={}, member=false, always=false;
  const famKey='mp-family-v1', retKey='mp-return-hash';
  const MEMBER_ONLY_HASHES = new Set(['#myset','#menu','#auto','#coach','#big3','#eatgoal','#label','#ownfood','#body','#prep','#calc','#talkroom','#hytrain','#hyplan','#swimmake','#swimlesson','#swimlanes']);
  function syncMoreBadges(){
    document.querySelectorAll('#v-more .golist a[href^="#"]').forEach(a=>{
      const h=a.getAttribute('href')||'';
      if(!MEMBER_ONLY_HASHES.has(h)&&!h.startsWith('#calc-'))return;
      let tag=a.querySelector('.mpMini');
      if(member){if(tag)tag.remove();}
      else if(!tag){tag=document.createElement('span');tag.className='mpMini';tag.textContent='会員';const b=a.querySelector('b');if(b)b.appendChild(tag);}
    });
    const rb=el('mpReturn');
    if(rb){
      let rh='';try{rh=sessionStorage.getItem(retKey)||'';}catch{}
      const ok=member&&/^#[a-z0-9-]+$/i.test(rh)&&rh!=='#more';
      rb.hidden=!ok;
      if(ok)rb.setAttribute('href',rh);
    }
  }
  function syncActiveView(){
    try{
      if(typeof view==='string'){
        if(view==='log'&&typeof drawLog==='function')drawLog();
        else if(view==='body'&&typeof drawBody==='function')drawBody();
        else if(view==='page'&&typeof route==='function'&&/^#(?:calc|eatgoal|label|ownfood|coach|big3|menu|talkroom)/.test(location.hash)){
          baseHash='';route();
        }
      }
    }catch{}
  }
  // 使える月：今月（まだ登録がなければ、いちばん新しい月）と、月初めの5日間だけ先月
  const wordKey='mp-member-v1', saved=()=>{try{return JSON.parse(localStorage.getItem(wordKey)||'null')}catch{return null}};
  const openMonths=()=>{const d=day(),a=Object.keys(MP_WORDS).filter(m=>m<=d.slice(0,7)).sort(),now=a.pop(),old=a.pop();return now?(old&&now===d.slice(0,7)&&+d.slice(8)<=5?[now,old]:[now]):[]};
  const wordMonth=()=>{const x=saved();return x&&openMonths().includes(x.m)&&x.h===MP_WORDS[x.m].slice(0,20)?x.m:''};
  const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
  async function wordHash(m,w){const T=new TextEncoder(),k=await crypto.subtle.importKey('raw',T.encode(w),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:T.encode('muscle.paper/'+m),iterations:200000},k,256))}
  // 番号はこの端末で作ったでたらめな文字。同じ端末でやり直しても、2人分には数えない
  async function gift(c){
    if(/Instagram|FBAN|FBAV|\bLine\//i.test(navigator.userAgent))return 'このコードは、先に右上の「…」からSafariやChromeで開いて入れてください。Instagramの中で入れると、ほかの画面では使えません。';
    let id=localStorage.getItem('mp-gift-id');
    if(!id){id=hex(crypto.getRandomValues(new Uint8Array(16)));localStorage.setItem('mp-gift-id',id)}
    el('mpMsg').textContent='確かめています…';
    let x;
    try{const r=await fetch(MP_GIFT.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({c,id}),signal:AbortSignal.timeout(12000)});x=await r.json()}
    catch{return '通信できませんでした。電波のよい所で、もう一度入れてください。'}
    if(x.ok){localStorage.setItem(famKey,MP_GIFT.key);el('mpMsg').textContent='';return 'ok'}
    return x.e==='full'?'定員の50名になりました。申し訳ございません。毎月の合言葉なら、これからも使えます。':x.e==='code'?'コードが違います。もう一度確かめてください。':'うまくいきませんでした。少し待って、もう一度入れてください。';
  }
  function state(){
    try{
      member=localStorage.getItem(key)===verifier.slice(0,20);
      const f=localStorage.getItem(famKey);
      always=member||!!f&&(f===MP_GIFT.key||MP_FAMILY.some(h=>h.slice(0,20)===f));
      member=always||!!wordMonth();
      const x=JSON.parse(localStorage.getItem(daily)||'null');
      if(x&&x.day===day()&&Number.isInteger(x.n))memory=x;
    }catch{}
    if(memory.day!==day())memory={day:day(),n:0};
    return member?Infinity:Math.max(0,10-memory.n);
  }
  function draw(){
    const n=state();
    const m=always?'':wordMonth(),late=!!m&&m!==openMonths()[0],over=!member&&!!saved();
    el('mpGuest').hidden=member&&!late;el('mpOwner').hidden=!member;el('mpInfo').hidden=member;
    el('mpRenew').textContent=late?'新しい月になりました。5日までに、今月の合言葉を入れてください。':over?'前の合言葉は期限が切れました。今月の合言葉を入れてください。記録はそのまま残っています。':'';
    el('mpUntil').textContent=m&&!late?Number(m.slice(5))+'月の合言葉で使えています。月が変わったら、5日までに新しい合言葉を入れてください。':'';
    el('mpBadge').textContent=member?'ログイン中':'ログイン';
    el('mpLeft').textContent=member?'会員 ｜ 相談は無制限':n?'今日の無料相談　残り '+n+' / 10 回':'本日分は終了。日本時間の0時に再開します。';
    el('mpJump').hidden=member;
    syncMoreBadges();
    return n;
  }
  function permit(){
    if(!draw()){el('mpLeft').scrollIntoView({block:'nearest'});return false}
    if(!member){
      memory.n++;
      try{localStorage.setItem(daily,JSON.stringify(memory))}catch{}
      draw();
    }
    return true;
  }
  el('mpLogin').addEventListener('submit',async e=>{
    e.preventDefault();
    const code=el('mpKey').value.normalize('NFKC').replace(/[\s\-−‐–—]/g,'').toUpperCase();
    el('mpKey').value='';
    el('mpMsg').textContent='';
    try{
      const hash=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code)));
      if([verifier,"990a09f6c2a04aa4174e69a1a2d143066db6eeaca0f2d8d0e35608dbf634c575","41b95ce7d940adbdd382c9d234eb9b55a580a0b19551b0c1dd793cd8eb995cd1"].includes(hash)){localStorage.setItem(key,verifier.slice(0,20));draw();syncActiveView();if(typeof window.mpTalkOnLogin==='function')window.mpTalkOnLogin({kind:'owner',code});return}
      if(MP_FAMILY.includes(hash)){localStorage.setItem(famKey,hash.slice(0,20));draw();syncActiveView();if(typeof window.mpTalkOnLogin==='function')window.mpTalkOnLogin({kind:'family',code});return}
      const word=code.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
      for(const m of openMonths())if(await wordHash(m,word)===MP_WORDS[m]){localStorage.setItem(wordKey,JSON.stringify({m,h:MP_WORDS[m].slice(0,20)}));draw();syncActiveView();if(typeof window.mpTalkOnLogin==='function')window.mpTalkOnLogin({kind:'word',code:word,month:m});return}
      if(/^XMAS/.test(code)){const g=await gift(code);if(g==='ok'){draw();syncActiveView();if(typeof window.mpTalkOnLogin==='function')window.mpTalkOnLogin({kind:'gift',code});}else el('mpMsg').textContent=g;return}
      el('mpMsg').textContent='合言葉が違うか、期限が切れています。今月の合言葉を確かめてください。';
    }catch{el('mpMsg').textContent='このブラウザではログインを保存できません。'}
  });
  el('mpExit').onclick=()=>{try{localStorage.removeItem(key);localStorage.removeItem(wordKey);localStorage.removeItem(famKey);try{sessionStorage.removeItem(retKey)}catch{};member=always=false;draw();syncActiveView();if(typeof window.mpTalkOnLogout==='function')window.mpTalkOnLogout();}catch{el('mpMsg').textContent='ログアウトできませんでした。'}};
  if(el('mpReturn'))el('mpReturn').onclick=()=>{try{sessionStorage.removeItem(retKey)}catch{}};
  el('mpJump').onclick=()=>{try{if(location.hash&&location.hash!=='#more')sessionStorage.setItem(retKey,location.hash)}catch{};gate.open=true;setTimeout(()=>gate.scrollIntoView({block:'center'}),150)};
  el('askForm').addEventListener('submit',e=>{if(!draw()){e.preventDefault();e.stopImmediatePropagation()}},true);
  for(const name of ['hashchange','storage','pageshow','focus'])window.addEventListener(name,draw);
  document.addEventListener('visibilitychange',draw);
  function next(){setTimeout(()=>{draw();next()},86400000-((Date.now()+32400000)%86400000)+100)}
  permit.memberNow=()=>state()===Infinity;
  next();draw();return permit;
})();

function mpUnlocked(){return mpDailyGate.memberNow()||trialLeft()>0}
function mpOffer(kind){
 const lines={
  body:['体の記録','体重や体脂肪の変化をグラフで振り返れます。'],
  prep:['大会の準備','大会日から逆算して、週ごとの目標を立てられます。'],
  food:['食事のサポート','カロリーやPFCの目標設定、献立の提案、栄養表示の読み取り、いつものセットが使えます。'],
  calc:['計算ツール','1RMやプレートの組み合わせ、栄養・水泳など26種類の論文ベース計算が使えます。'],
  myset:['マイセット','好きな種目を組んで、順番・回数・休憩時間をまとめて保存できます。'],
  plan:['トレーニング計画','目標や日程に合わせて、BIG3や4週間のトレーニング計画を組めます。'],
  swim:['水泳の練習メニュー','30分〜2時間で、基本・反復・後半に変化の3案を比較。例：クロール90分のメニューから、各セットの本数・出発間隔を編集してチーム計時に移れます。目標タイムのラップも出せます。記録から今日の練習を自動で決めることもできます。タイムの記録とコツは、ログインなしで使えます。'],
  hyrox:['HYROXの練習と計画','今日の練習を、時間・場所・力に合わせて自動で決めます。ゴールのタイムから、ランと8種目の通過タイムも出せます。大会の説明、種目のやり方と重さ、計時と記録は、ログインなしで使えます。'],
  coach:['水泳コーチの道具','距離・本数・種目を押すだけで、アップからダウンまで自分のメニューを組めます。合計の距離と時間、人数に合うコース数も出て、リンクで送れます。時間・対象・テーマを選ぶと、レッスンの流れと声かけ、最後に話す豆知識まで出ます。名簿のタイムから、コース分けと出発の間隔も計算できます。名簿・出欠・まとめて計時・悩み別は、ログインなしで使えます。'],
  talkroom:['会員限定トーク','会員どうしで、質問や記録の話、読みたい研究のリクエストができます。']
 };
 const [title,text]=lines[kind]||['会員専用機能','サブスク会員向けの専用機能です。'];
 return trialNote()+'<div class="play mpOffer"><span class="mpTag">会員専用</span><h2>'+title+'</h2><p>'+text+'</p><div class="btns"><a class="btn main" data-mpjoin="1" href="#more">合言葉でログイン</a><a class="btn" href="https://www.instagram.com/muscle.paper/" target="_blank" rel="noopener">Instagramサブスクを見る</a></div><p class="note">加入後、サブスク限定投稿の「今月の合言葉」を入力するとすぐ使えます。登録済みの記録はそのまま残ります。</p></div>';
}
function mpPage(h){
 if(mpUnlocked())return false;
 const kind=/^calc(?:-|$)/.test(h)?'calc':/^(?:eatgoal|label|ownfood)$/.test(h)?'food':/^(?:coach|big3|auto|menu(?:-.*)?)$/.test(h)?'plan':h==='talkroom'?'talkroom':'';
 if(!kind)return false;
 try{sessionStorage.setItem('mp-return-hash','#'+h)}catch{}
 openPage('会員メニュー','Instagramのサブスク加入者は、今月の合言葉で使えます。','<div class="sec">'+mpOffer(kind)+'</div>',h,null,[kind==='food'?'#food':kind==='plan'?'#log':'#more','もどる']);
 return true;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b||mpUnlocked())return;
 const d=b.dataset;
 let kind='';
 if(b.matches('[data-nusave],[data-nusavego],[data-nuset],[data-nusetdel],[data-ndid],[data-nugoal],[data-nuprep],[data-prat],[data-tk="eat"],[data-nmode="写真・表示"]'))kind='food';
 if(b.matches('[data-tk="prep"]'))kind='prep';
 if(b.matches('[data-ystart],[data-yfrom],[data-msave],[data-yplan],[data-ytpl],[data-ynew],[data-ypart],[data-aimset],[data-vadd]'))kind='myset';
 if(b.matches('[data-mstart],[data-cstart],[data-tk="b3"]'))kind='plan';
 if(kind){e.preventDefault();e.stopImmediatePropagation();const dest=({food:'eatgoal',myset:'myset',prep:'prep',plan:'menu'})[kind];try{sessionStorage.setItem('mp-return-hash','#'+dest)}catch{};location.hash=dest;return}
 if(d.mpjoin){
   try{if(location.hash&&location.hash!=='#more')sessionStorage.setItem('mp-return-hash',location.hash)}catch{}
   const g=document.getElementById('mpMemberGate');g.open=true;
   setTimeout(()=>g.scrollIntoView({block:'center'}),170);
 }
},true);

window.addEventListener('storage',e=>{
 if(!['mp-owner-v1','mp-member-v1','mp-family-v1',null].includes(e.key))return;
 if(/^#(?:food|prep|body|myset|log|coach|big3|auto|menu|calc|swim|eatgoal|ownfood|label|talkroom)/.test(location.hash))location.reload();
});
