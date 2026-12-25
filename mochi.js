// もちマッチョ相談のレベルアップ部品（AIは使わず、手元の記録・166種目・目的別メニュー・775本の論文・計算ツールを組み合わせて答える）
// brain.js から最小限のフック（mochiBefore / mochiQuick / mochiKb / mochiAfter / 会話保存）で呼ぶ設計

const MC_CHAT_KEY = "muscle-paper-chat";

// データベース（data.js）の実在投稿にもとづく追加FAQ：[質問の形, 結論, 根拠の投稿ID, 次に聞けること]
const MC_KB = [
  [/朝.*夜|夜.*朝|朝トレ|夜トレ|時間帯.*筋トレ|何時.*筋トレ/, "筋肉の育ち方は朝でも夜でも大きな差はなかったよ。筋力は夕方〜夜のほうが出やすく、いつも同じ時間帯に続けると体が慣れてくる可能性もあるよ。", ["Dbhy_JNROMB", "Df8226riKKb"], ["朝食前の筋トレは？", "よく眠るには？"]],
  [/(30分|ゴールデンタイム|タイミング).*(プロテイン|タンパク|たんぱく)|(プロテイン|タンパク|たんぱく).*(30分|ゴールデンタイム|タイミング|直後|直前)/, "筋トレ後30分以内にこだわらなくて大丈夫だよ。直前でも直後でも、3時間前後あいても筋肉量に差はなかったよ。いちばん大事なのは1日の合計量。", ["DgfFHBJFznt", "DbmgKGryBZD"], ["タンパク質はどれくらい？", "1回30gまでしか吸収できない？"]],
  [/(1回|一度|一食).{0,5}(30g|30グラム|上限|吸収)|30g.*(まで|しか|吸収)/, "「1回30gまでしか使えない」という決まりは研究で確かめられていないよ。筋トレ後に100gとった研究では、25gより4〜12時間の筋タンパク合成が約40%高かったよ。", ["DgCVLruiM0B"], ["タンパク質はどれくらい？", "寝る前のプロテインは？"]],
  [/(ホエイ|ソイ|カゼイン|ピー).*(どっち|違い|比べ|おすすめ|選ぶ)|プロテイン.*(種類|どれ)/, "目的で使い分けはあるけど、種類よりも1日の総たんぱく質量とトレーニングの中身のほうがずっと大事だよ。", ["DbUphR3RIka", "DgHNPxtEi4n"], ["タンパク質はどれくらい？", "BCAAとEAAどっち？"]],
  [/\b(bcaa|eaa)\b|トレ中.*(飲|ドリンク)|筋トレ中.*(飲|ドリンク)/i, "まずは1日の総たんぱく質（体重1kgあたり1.4〜2.0g）を満たすのが先だよ。水泳の長い練習中のパフォーマンス目的なら、BCAAやEAAよりまず糖質を優先しよう。", ["Dd2m8raEhwi", "DcAMFbNycCH"], ["タンパク質はどれくらい？", "運動中の補給"]],
  [/冷水浴|水風呂|アイスバス|アイシング.*筋トレ/, "筋トレ直後の冷水浴を続けると、筋肉が大きくなる反応が鈍る可能性があるよ。筋肉を大きくしたい時期は、直後の冷やしすぎに気をつけよう。", ["DbuG1_9Sv8f", "DeTvEtYkmMm"], ["筋トレ後のサウナは？", "疲れが抜けない"]],
  [/サウナ.*(筋トレ|筋肉|落ち)|筋トレ.*サウナ/, "筋トレ後のサウナで筋肉が落ちるとは言えないよ。熱の刺激で細胞を守るたんぱく質が働くなど、よい面を示す基礎研究もあるよ。水分補給は忘れずにね。", ["Dbdb9AdS_WD"], ["冷水浴は筋肥大の邪魔？", "汗で減った水分"]],
  [/(空腹|朝食前|朝ごはん前|絶食).*(筋トレ|トレ)|筋トレ.*(空腹|朝食前)/, "未経験者が12週間続けた研究では、朝食前でも食後でも太ももの筋肉と筋力は同じように増えたよ。ただ空腹だとめまいが出た人もいたから、無理はしないでね。", ["DgrhlaBvZHq"], ["朝トレと夜トレどっち？", "食事も決めて"]],
  [/生理|月経/, "生理周期だけで筋トレの内容を一律に変える必要性は強く支持されていないよ。周期より、痛み・だるさ・睡眠など、その日の体調に合わせて調整しよう。", ["Db7lDwQCDS_", "Dgq4YKdtXte"], ["すらっと引き締めたい", "よく眠るには？"]],
  [/(体|身体|関節).*(硬く|かたく)|硬くなる|柔軟性.*筋トレ|筋トレ.*柔軟/, "筋トレで体が硬くなるというより、36研究（1,469人）のまとめでは関節の動く範囲が広がっていたよ。しっかり動かして鍛えるのがポイント。", ["DhOtx61TKOG", "DfbfwsUEnim"], ["ストレッチは筋トレ前がいい？", "フルレンジとパーシャルどっち？"]],
  [/パンプ|ふくらみ|張る/, "直後のパンプ（ふくらみ）が大きいほど筋肉が育つわけではないよ。41人の研究では、実際に重さを上げた群が最も育ったけど、直後のふくらみ自体は別の群のほうが大きかったよ。", ["DflzEUshGx3"], ["筋肉痛がないと効いてない？", "何セットやればいい？"]],
  [/パーシャル|フルレンジ|伸長位|下半分.*(育|効)/, "筋肉が伸びる側（下半分）だけのパーシャルでも、フルレンジと同程度に太ももや腕が育った研究があるよ。逆に上半分だけは育ちが小さい部位があったよ。", ["Dfq8nRJBc8v"], ["筋トレで体は硬くなる？", "ゆっくり下ろしたほうがいい？"]],
  [/(女性|女子).*(ムキムキ|ごつく|太く)(?!.*なりたい)|ムキムキになり(たくない|そうで|やすい|そう|ますか|ません)|ムキムキになっ(ちゃう|てしまう|たら)|ごつくなり(たくない|そう)/, "筋肉が太くなる割合は男女ほぼ同じでも、増える量そのものは男性のほうが多いよ。女性が筋トレで急にムキムキになる心配はほとんどいらないよ。", ["DgtkG05FP60"], ["すらっと引き締めたい", "お尻を上げたい"], q => CTX.sex !== "male" || /女性|女子/.test(q)],
  [/細マッチョ|モテ(たい|る体|る筋肉)|かっこよく(なりたい|したい)|かっこいい(体|身体|筋肉)|海で映える|魅力的な(体|身体|筋肉)/, "細マッチョは最短3〜4か月で変化を感じ始め、はっきり目指すなら6〜12か月が現実的だよ。女性から見て魅力的な男性の筋肉の研究では、腹斜筋・お尻・腹筋と、肩幅が広く腰が細い逆三角形が高く評価されていたよ。", ["DbkuTEVArTh", "DbyWdpMSjcv"], ["逆三角形のメニュー", "1日の食事を決めて", "お腹を割りたい"]],
  [/クレアチン.*(ハゲ|はげ|禿|髪|抜け毛|薄毛|脱毛)|(ハゲ|はげ|禿|髪|抜け毛|薄毛|脱毛).*クレアチン/, "クレアチンで髪が抜けるという証拠は今のところ確かめられていないよ。12週間のランダム化比較試験（5g/日）では、DHTなどのホルモンにも髪の密度や太さにもプラセボと明確な差はなかったよ。", ["DgTtPIdMf3Y", "DeycmZxEu6d"], ["クレアチンの量は？", "タンパク質はどれくらい？"]],
  [/お腹.*割|腹筋.*割|シックスパック/, "腹筋を割るカギは、腹筋運動そのものより体脂肪を落とすことだよ。腹筋だけを週5日・6週間続けても、お腹の脂肪は変わらなかった研究があるよ。食事でゆっくり脂肪を落としつつ、全身と腹筋を鍛えよう。", ["DgR4mfrp2JK", "DhHNI4TBSsX"], ["1日の食事を決めて", "腹筋トレ 20分", "減量中の筋トレは？"]],
  [/テストステロン/, "テストステロンを保つうえでエビデンスが強いのは、サプリより生活習慣だよ。深刻な寝不足を避けること、肥満の改善、減量を攻めすぎないことがまず大事だよ。", ["DbsBowYxg7G", "DbsJHdBxPoK"], ["よく眠るには？", "1日の食事を決めて"]],
  [/フォームローラー|筋膜リリース|マッサージガン/, "マッサージガンは「動けそう」という感覚は上がったけど、ジャンプや20m走の成績は上がらなかったよ。振動ローラーも静的ストレッチと回復の差はなかったよ。気持ちよさの範囲で使おう。", ["DfOdMwcEm7U", "DfY4T9yFNGX"], ["疲れが抜けない", "ストレッチは筋トレ前がいい？"]],
  [/(大会|試合|レース).*(前日|前の日).*(眠れ|寝れ|睡眠)|(眠れ|寝れ).*(大会|試合|レース)/, "前日に眠れなくても、1日だけで即終わりとは言えないよ。ただ急性の睡眠不足は全体として成績を下げやすいから、数日前から睡眠を整えておこう。", ["Dck8lbZAbm1"], ["大会前の過ごし方", "昼寝は効果ある？"]],
  [/飛び込み|スタート台|ドルフィンキック|招集所|再ウォームアップ/, "飛び込みは後ろ足で前へ押す力がカギ。入水後はけのびで伸び、6mを過ぎて深さ0.5mより下でドルフィンキックを始めると抵抗が減るよ。招集所で座りっぱなしにせず、5〜8分前に軽く体を温め直そう。", ["DfQ3ethhNGF", "DgTmZ6rl1pS", "DcNPC0uygM8"], ["100mを速くしたい", "水泳の陸トレは？"]],
];

// 目的別メニュー（AIMS）への誘導パターン
const MC_AIMS = [
  ["hip", /(お尻|おしり|ヒップ).*(上げ|あげ|大きく|鍛え|メニュー|作り)|脚.*太くしたくない|桃尻/],
  ["slim", /すらっと|引き締めたい|女性向け.*メニュー|メリハリ.*メニュー/],
  ["vline", /逆三角|肩幅.*広|背中.*広.*メニュー/],
  ["home", /(家|自宅|宅トレ).*(道具なし|器具なし|自重だけ).*(メニュー|トレ)?|道具なし.*筋トレ/],
  ["teen", /(10代|中学生|高校生).*(体づくり|筋トレ|メニュー)/],
  ["senior", /(60代|70代|シニア|高齢).*(筋トレ|メニュー|始め)/],
  ["peaty", /ピーティー|peaty/i],
  ["swim", /(水泳|競泳|スイマー).*(陸トレ|ドライランド).*(メニュー|種目|何)/],
  ["first", /はじめての筋トレ|マシン中心.*メニュー/],
];

// ===== 1. 今日の提案・今週のふりかえり・自己ベスト一覧 =====
function mochiToday(q) {
  if (!/(今日|きょう).*(何|なに|トレ|やる|やれ|おすすめ|予定|メニュー)|(何|なに)(を)?(やれば|やろう|したら|すれば)(いい|よい)/.test(q) || /食べ|食事|ごはん|飯|カロリー|飲/.test(q)) return "";
  const xs = logs(), n = nowState(xs), t = today(), g = goalOn(t), s = sumOf(foods().filter(x => x[1] === t));
  const eatLine = g ? `<p><b>食事</b>　今日は${yen(s[0])} / ${yen(g.k)}kcal（${g.k - s[0] > 0 ? `あと${yen(g.k - s[0])}kcal` : "カロリー到達"}・たんぱく質${g.p - s[1] > 0 ? `あと${Math.ceil(g.p - s[1])}g` : "到達"}）。</p>` : "";
  return `<p><b>${n.t}</b></p>${n.x ? setPics(n.x) : ""}${n.s ? `<p>${n.s}</p>` : ""}${eatLine}<div class="btns" style="margin-top:10px">${n.b.join("")}${g ? `<a class="btn" href="#food">食事を見る</a>` : ""}</div>${chips(["今週のふりかえり", "自己ベストを見せて", "あと何を食べればいい？"])}`;
}

function mochiWeek(q) {
  if (!/(今週|最近|この1週間).*(どう|ふりかえり|振り返り|まとめ|調子|記録|結果|進み|セット)|足りて(い)?ない部位|バランス.*(どう|チェック|見)|ふりかえり|振り返り/.test(q)) return "";
  const xs = logs();
  if (!xs.length) return `<p>まだトレ記録がないみたい。1回でも記録すると、ここで今週の回数・部位のバランス・先週との違いをまとめて見られるよ！</p><div class="btns" style="margin-top:10px"><a class="btn main" href="#log">トレを始める</a><a class="btn" href="#aims">目的で選ぶメニュー</a></div>`;
  const t = today(), mon = monOf(t), wk = xs.filter(l => l.d >= mon && isWork(l)), pwk = xs.filter(l => l.d >= mon - 7 && l.d < mon && isWork(l));
  const c = weekSets(xs, mon), pc = weekSets(xs, mon - 7), ks = Object.keys(c).sort((a, b) => c[b] - c[a]);
  const wkSets = Object.values(c).reduce((a, b) => a + b, 0), prevSets = Object.values(pc).reduce((a, b) => a + b, 0);
  const volOf = ls => ls.reduce((a, l) => a + (l.x || []).reduce((p, e) => p + e[1].reduce((q, s) => q + setVol(s), 0), 0), 0);
  const wkVol = volOf(wk), prevVol = volOf(pwk), dist = wk.reduce((a, l) => a + (l.dist || 0), 0), mx = Math.max(14, ...Object.values(c), 1);
  const okParts = ks.filter(k => c[k] >= 10 && PARTS[k]).map(k => partName(k));
  const lowPart = ks.slice().reverse().find(k => c[k] < 10 && PARTS[k] && k !== "abs");
  const missingBig = ["chest", "back", "legs"].filter(k => !c[k]).map(k => partName(k));
  let tip = "";
  if (okParts.length) tip += `${okParts.join("・")}は週10セット以上の目安に入っているよ。`;
  if (lowPart) tip += `${partName(lowPart)}（${c[lowPart]}セット）はまだ伸ばす余地があるよ。`;
  if (!wk.length) tip = "今週はまだ記録がないよ。1回だけでも始めると流れができるよ。";
  else if (missingBig.length && missingBig.length < 3) tip += `今週まだやっていない大きな部位は${missingBig.join("・")}だよ。`;
  // 体重の7日平均
  const bs = bodies(), wNow = bs.filter(x => x[0] > t - 7), wPrev = bs.filter(x => x[0] <= t - 7 && x[0] > t - 14);
  const avg = a => a.reduce((s, x) => s + x[1], 0) / a.length;
  const wLine = wNow.length ? `<p><b>体重（7日平均）</b>　${avg(wNow).toFixed(1)}kg${wPrev.length ? `（前の週より ${avg(wNow) >= avg(wPrev) ? "+" : "−"}${Math.abs(avg(wNow) - avg(wPrev)).toFixed(1)}kg）` : ""}</p>` : "";
  const g = goalOn(t), s = sumOf(foods().filter(x => x[1] === t));
  const fLine = g && s[0] > 0 ? `<p><b>今日の食事</b>　${yen(s[0])} / ${yen(g.k)}kcal（P ${Math.round(s[1])} / ${g.p}g）</p>` : "";
  CTX.papers = [BY_ID.get("DdBOF5cA9JJ")].filter(Boolean); CTX.all = CTX.papers; CTX.at = CTX.papers.length;
  return `<p><b>今週のふりかえり（${md(mon)}〜${md(mon + 6)}）</b></p>
  <div class="kpi"><div><small>回数</small><b>${wk.length}回</b>${pwk.length ? `<span class="wkdiff">先週比 ${wk.length >= pwk.length ? "+" : "−"}${Math.abs(wk.length - pwk.length)}回</span>` : ""}</div>${wkSets ? `<div><small>合計セット</small><b>${wkSets}セット</b>${prevSets ? `<span class="wkdiff">先週比 ${wkSets >= prevSets ? "+" : "−"}${Math.abs(wkSets - prevSets)}セット</span>` : ""}</div>` : ""}${wkVol ? `<div><small>合計重量</small><b>${yen(wkVol)}kg</b>${prevVol ? `<span class="wkdiff">先週比 ${wkVol >= prevVol ? "+" : "−"}${yen(Math.abs(wkVol - prevVol))}kg</span>` : ""}</div>` : ""}${dist ? `<div><small>泳いだ距離</small><b>${yen(dist)}m</b></div>` : ""}</div>
  ${ks.length ? `<div class="res" style="margin-top:10px">${bars(ks.map(k => [partName(k), c[k] / mx * 100, `${c[k]}セット`]))}</div>` : ""}
  <p style="margin-top:8px">${tip}</p>${wLine}${fLine}
  <div class="btns" style="margin-top:10px">${wk.length ? `<button class="btn main" type="button" data-wcard="1">今週の記録を画像にする</button>` : ""}<a class="btn" href="#past">記録をくわしく見る</a>${ks.length ? `<button class="link" type="button" data-open="DdBOF5cA9JJ">根拠（週10〜14セット）</button>` : ""}</div>
  ${chips([missingBig[0] ? `${missingBig[0]}トレ 45分` : "今日なにやる？", "自己ベストを見せて", "あと何を食べればいい？"])}`;
}

function mochiBests(q) {
  if (!/(自己ベスト|ベスト一覧|ベスト記録|ベストを見せて|記録のまとめ|いままでのベスト)/.test(q)) return "";
  const xs = logs(), map = new Map();
  xs.forEach(l => (l.x || []).forEach(([n, sets]) => {
    const kg = bestOf(sets), rp = Math.max(0, ...real(sets).map(s => s[1]));
    const val = kg > 0 ? kg : rp, kind = kg > 0 ? "kg" : unitOf(n);
    const cur = map.get(n);
    if (!cur || val > cur.val) map.set(n, { n, val, kind, d: l.d, cnt: (cur ? cur.cnt : 0) + 1 });
    else cur.cnt++;
  }));
  const rows = [...map.values()].sort((a, b) => b.cnt - a.cnt || b.val - a.val).slice(0, 6);
  if (!rows.length) return `<p>まだ筋トレの記録がないよ。1回記録すると、種目ごとの自己ベストをここで一覧できるよ。</p><div class="btns" style="margin-top:10px"><a class="btn main" href="#log">トレを始める</a></div>`;
  return `<p><b>これまでの自己ベスト（よくやる上位${rows.length}種目）</b></p><table class="btable"><thead><tr><th scope="col">種目</th><td>ベスト</td><td>日</td></tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${esc(r.n)}</th><td><b>${r.kind === "kg" ? `1RM約${Math.round(r.val)}kg` : `${r.val}${r.kind}`}</b></td><td>${dstr(r.d).split("（")[0]}</td></tr>`).join("")}</tbody></table><div class="btns" style="margin-top:10px"><a class="btn" href="#past">伸びグラフを見る</a></div>${chips(["今週のふりかえり", "今日なにやる？"])}`;
}

// ===== 2. 種目のやり方・フォーム相談（166種目＋動く絵＋関連研究） =====
let MC_MOVES = null;
const MC_MOVE_ALIAS = { ベンチ: "ベンチプレス", デッド: "デッドリフト", ラットプル: "ラットプルダウン", ブルガリアン: "ブルガリアンスクワット", アブローラー: "腹筋ローラー", ヒップスラ: "ヒップスラスト" };
function mochiFindMove(q) {
  if (!MC_MOVES) {
    const m = [];
    LIB.forEach(e => {
      m.push([norm(e.n), e]);
      if (e.sub) e.sub.split("・").forEach(s => { const k = norm(s.trim()); if (k.length >= 3) m.push([k, e]); });
    });
    Object.entries({ ...SAME, ...MC_MOVE_ALIAS }).forEach(([alias, target]) => { const e = LIB_OF.get(target); if (e) m.push([norm(alias), e]); });
    MC_MOVES = m.sort((a, b) => b[0].length - a[0].length);
  }
  const nq = norm(q);
  const hit = MC_MOVES.find(([k]) => nq.includes(k));
  return hit ? hit[1] : null;
}

function mochiMove(q) {
  if (/どっち|どちら|違い|ちがい|比べ|比較|vs|研究|論文|前回|ベスト|何kg|キロ|\dkg|メニュー|時間|分|セット|計画/i.test(q)) return "";
  const e = mochiFindMove(q); if (!e || !HOW[e.f]) return "";
  const askForm = /フォーム|やり方|コツ|こつ|効かせ|使い方|姿勢|呼吸|どこ(に|を)?(効|使|鍛)|筋肉|教えて|どう(や|す|動)|ポイント|手順/.test(q) || norm(q).replace(/[?？!！。、\s]/g, "").length <= norm(e.n).length + 3;
  if (!askForm) return "";
  const F = FIG[e.f], t = tipOf(e.n), rel = movePapers(e.n, e, t && t[3]).slice(0, 2);
  const last = lastOf(e.n, logs()), best = logs().reduce((a, o) => Math.max(a, ...(o.x || []).filter(x => x[0] === e.n).map(x => bestOf(x[1])), 0), 0);
  CTX.kind = "move"; CTX.topic = e.n; CTX.papers = [t && BY_ID.get(t[3]), ...rel].filter(Boolean); CTX.all = CTX.papers; CTX.at = CTX.papers.length;
  return `<div class="fpic mcmove">${picBtn(e.n)}<div><b>${esc(e.n)}</b><p class="note">${e.p.map(partName).join("・")}・${GEAR[e.q]}</p><div class="wraps vmus" style="margin-top:6px">${F.m.map(m => `<span class="hot">${musName(e, m)}</span>`).join("")}${F.w.slice(0, 2).map(m => `<span class="warm">${musName(e, m)}</span>`).join("")}</div></div></div>
  <ol class="vhow" style="margin-top:10px">${HOW[e.f].split("|").map(s => `<li>${s}</li>`).join("")}</ol>
  ${t ? `<div class="why" style="margin-top:10px"><b>研究からのコツ</b><span>${esc(t[2])}</span>${BY_ID.get(t[3]) ? `<button class="link" type="button" data-open="${esc(t[3])}">${esc(BY_ID.get(t[3]).title)}</button>` : ""}</div>` : ""}
  ${last ? `<p class="note" style="margin-top:8px">あなたの前回（${dstr(last.d)}）：${esc(setText(last.s, e.n))}${best ? `・自己ベスト1RM約${Math.round(best)}kg` : ""}</p>` : ""}
  ${rel.length ? `<p style="margin-top:10px"><b>この種目に関係する研究</b></p>${rel.map(paperHint).join("")}` : ""}
  <div class="btns" style="margin-top:10px"><button class="btn main" type="button" data-vopen="${esc(e.n)}">動く絵を大きく見る・設定</button><button class="btn" type="button" data-mc="start:${esc(e.n)}">この種目で始める</button></div>`;
}

// ===== 3. 目的別メニュー（AIMS）との連携 =====
function mochiAim(q) {
  if (/研究|論文|とは|なんで|なぜ/.test(q)) return "";
  const hit = MC_AIMS.find(([, re]) => re.test(q)); if (!hit) return "";
  const k = hit[0], A = AIMS[k]; if (!A) return "";
  const d0 = A.days[0], why = A.why[0];
  CTX.kind = "aim"; CTX.topic = A.t; CTX.papers = A.why.map(x => BY_ID.get(x[1])).filter(Boolean); CTX.all = CTX.papers; CTX.at = CTX.papers.length;
  return `<p>ぴったりのメニューがあるよ！<b>${esc(A.t)}</b>（${esc(A.s)}）</p>
  ${picRow(d0[1].map(x => x[0]))}
  <p style="margin-top:8px"><b>${esc(d0[0])}</b>：${d0[1].map(x => `${esc(x[0])} ${x[2] ? `${x[2]}${unitOf(x[0])}×` : ""}${x[1]}セット`).join("、")}${A.days.length > 1 ? `（全${A.days.length}パターン）` : ""}</p>
  ${why ? `<p class="ansline">${esc(why[0])}</p>${BY_ID.get(why[1]) ? paperHint(BY_ID.get(why[1])) : ""}` : ""}
  <div class="btns" style="margin-top:10px"><a class="btn main" href="#aim-${k}">メニューを全部見る</a><button class="btn" type="button" data-aimgo="${k}:0">今日から始める</button></div>`;
}

// ===== 4. 「AとB、どっちがいい？」比較モード =====
function mochiCompare(q) {
  if (q.length > 48 || !/どっち|どちら|違い|ちがい|比べ|比較|\bvs\b/i.test(q)) return "";
  const m = q.match(/^(.+?)(?:と|vs\.?|対)(.+?)(?:[、,\s]*(?:は|の|って|だと|なら)?(?:どっち|どちら|違い|ちがい|比べ|比較))/i);
  if (!m) return "";
  const clean = s => s.replace(/^(筋トレ|水泳|スクワット|デッドリフト|ベンチプレス|プロテイン)(の|は|で|、|\s)+/, "").replace(/[、。\s?？!！]+$/g, "").trim();
  const aRaw = clean(m[1]), bRaw = clean(m[2]);
  if (aRaw.length < 2 || bRaw.length < 2) return "";
  // 専用のKB/MC_KBがあればそちらに任せる
  if (MC_KB.some(k => k[0].test(q)) || KB.some(k => k[0].test(q) && (!k[4] || k[4](q)))) return "";
  ensureIndex(); ensureYomi();
  const ga = expandTerm(aRaw), gb = expandTerm(bRaw);
  const scored = PAPERS.filter(p => !p.sub).map(p => {
    const sa = termScore(p, ga), sb = termScore(p, gb);
    if (!(sa > 0 && sb > 0)) return null;
    const bonus = (/どっち|違い|比べ|比較|vs|より|と/.test(p.title) ? 2 : 0) + (p.ev * 0.4);
    return { p, s: sa + sb + bonus };
  }).filter(Boolean).sort((x, y) => y.s - x.s || y.p.likes - x.p.likes || y.p.no - x.p.no);
  if (!scored.length) return "";
  const top = scored.slice(0, 3).map(x => x.p);
  Object.assign(CTX, { kind: "topic", topic: `${aRaw} ${bRaw}`, papers: top, all: scored.map(x => x.p), at: top.length });
  return `<p class="note">「${esc(aRaw)}」と「${esc(bRaw)}」を比べた研究が${scored.length}本見つかったよ。</p>
  <p class="ansline">${esc(top[0].sum)}</p>
  ${top.map(paperHint).join("")}
  ${chips([scored.length > 3 ? "ほかの研究も見せて" : "", "根拠は？"].filter(Boolean))}`;
}

// ===== 5. 計算ツール全種類のチャット即時計算 =====
function mochiQuick(q) {
  const s = q.normalize("NFKC"), mem = load("muscle-paper-calc", {}), age = +(pick(/(\d{1,2})\s*[歳才]/, s) || 0);
  const kg = pick(/体重\D{0,3}(\d{2,3}(?:\.\d+)?)/, s) || pick(/(\d{2,3}(?:\.\d+)?)\s*(?:kg|キロ)/i, s);
  const wMe = kg || lastKg() || (mem.me && mem.me.kg);

  // ダンベル⇔ベンチプレス換算
  if (/ダンベル|だんべる|スミス/.test(s) && /ベンチ|換算|何\s*(?:kg|キロ)/i.test(s) && !/1rm|レップ|回/.test(s)) {
    const w = pick(/(\d{1,3}(?:\.\d+)?)\s*(?:kg|キロ)/i, s);
    if (w) {
      const from = /ダンベル.{0,12}\d|片手.{0,8}\d/.test(s) ? "ダンベル（片手の重さ）" : /スミス.{0,12}\d/.test(s) ? "スミスマシン" : "バーベル";
      return calcRun("bench", { from, w }, `${from} ${w}kg`);
    }
  }
  // 水泳 CSS（400m と 200m のタイム両方）
  if (/400\s*m/i.test(s) && /200\s*m/i.test(s)) {
    const t4 = s.match(/400\s*m\D{0,8}(\d{1,2}:\d{2}(?:\.\d+)?)/i), t2 = s.match(/200\s*m\D{0,8}(\d{1,2}:\d{2}(?:\.\d+)?)/i);
    if (t4 && t2) return calcRun("css", { a: t4[1], b: t2[1] }, `400m ${t4[1]} / 200m ${t2[1]}`);
  }
  // 週のセット数チェック（「1回4セット 週2回」）
  const st1 = s.match(/(?:1回|１回|日)?\s*(\d{1,2})\s*セット.*週\D{0,3}(\d)\s*回/) || s.match(/週\D{0,3}(\d)\s*回.*(\d{1,2})\s*セット/);
  if (st1 && /足り|チェック|セット/.test(s)) {
    const a = /週/.test(st1[0].slice(0, 2)) ? [st1[2], st1[1]] : [st1[1], st1[2]];
    return calcRun("sets", { s: a[0], d: a[1] }, `1回${a[0]}セット×週${a[1]}回`);
  }
  // 筋トレの所要時間（「5種目 3セット 休憩2分」）
  const tm = s.match(/(\d{1,2})\s*種目.*?(\d{1,2})\s*セット/);
  if (tm && /時間|何分|かかる/.test(s)) {
    const r = +(pick(/休憩\D{0,3}(\d(?:\.\d+)?)\s*分/, s) || 2);
    return calcRun("time", { n: tm[1], s: tm[2], r }, `${tm[1]}種目×${tm[2]}セット・休憩${r}分`);
  }
  // 汗で減った水分（練習前と後の体重）
  if (/汗|脱水|練習前|練習後|水分/.test(s)) {
    const ws = [...s.matchAll(/(\d{2,3}(?:\.\d+)?)\s*(?:kg|キロ)/gi)].map(x => +x[1]);
    if (ws.length >= 2 && ws[0] > ws[1]) {
      const dr = +(pick(/(\d{2,4})\s*(?:ml|ミリ|cc)/i, s) || 0);
      return calcRun("sweat", { a: ws[0], b: ws[1], c: dr }, `${ws[0]}kg→${ws[1]}kg`);
    }
  }
  // 運動の消費カロリー（METS一致＋時間）
  if (/消費カロリー|何\s*kcal|カロリー.*消費|どれくらい消費/.test(s)) {
    const min = minutesOf(s), s2 = s.replace(/ウォーキング|歩く/, "散歩"), mt = METS.find(([n]) => s2.includes(n.replace(/（.*/, "")));
    if (min && mt && wMe) return calcRun("kcal", { ex: mt[0], kg: wMe, t: min }, `${mt[0]} ${min}分・体重${wMe}kg`);
  }
  // お酒の量
  if (/お酒|アルコール|ビール|飲酒/.test(s) && wMe && /どれくらい|どのくらい|何\s*(?:ml|本|杯|g)|上限|まで/.test(s)) {
    const yo = (age && age < 20) || CTX.yo === "u18" ? "20歳未満" : "20歳以上";
    return calcRun("alcohol", { yo, kg: wMe }, `体重${wMe}kg・${yo}`);
  }
  return "";
}

// ===== 6. 音声入力ゆれ補正・性別訂正フォロー・拡張FAQ・用語辞典・厳格フォールバック =====
// スマホ音声入力のよくある誤変換を安全に整える（例：「向き向きマッチョメン」→「ムキムキマッチョメン」）
function mochiNormalize(q) {
  let s = q;
  if (/マッチョ|筋トレ|なりたい|男|女|体|身体|筋肉/.test(s)) {
    s = s.replace(/向き向き|ムキ向き|向きムキ|むき向き|向きむき/g, "ムキムキ");
  }
  return s;
}

const MC_MALE_SELF = /(?:^|[\s、。!！?？]|だから|だけど|だし|なので|けど|僕は|俺は|自分は|いや|いえ)(?:男|男性|男子|メンズ)(?:だよ|です|だ|なんだ(?:けど)?|だけど|なので|向け|向き|$|[\s、。!！?？])|女(?:性|子)?じゃ(?:ない|なく)/;
const MC_FEM_SELF = /(?:^|[\s、。!！?？]|だから|だけど|だし|なので|けど|私は|わたしは|自分は|いや|いえ)(?:女|女性|女子|レディース)(?:だよ|です|だ|なんだ(?:けど)?|だけど|なので|向け|向き|$|[\s、。!！?？])|男(?:性|子)?じゃ(?:ない|なく)/;

// 性別訂正（「ムキムキマッチョメンだから男だよ」「男だよ」「女じゃないよ」「女性なんだけど」）を文脈つきで処理
function mochiSexFollowup(q) {
  const mHit = MC_MALE_SELF.test(q), fHit = MC_FEM_SELF.test(q);
  // 「男性と女性の違い」など両方含む比較や、一般的な質問文はここでは奪わない
  if (mHit === fHit) return "";
  const prevSex = CTX.sex, nextSex = mHit ? "male" : "female";
  CTX.sex = nextSex;
  const label = nextSex === "male" ? "男性" : "女性";
  // 通常の長文質問（例：「男性が1日に必要なタンパク質は？」）は性別記憶だけして通常ルートへ流す
  const isCorrection = /(?:だから|だし|なので|じゃ(?:ない|なく)|だよ|なんだ|だけど|です|向け|向き)[。!！?？]*$/.test(q) || q.length <= 12;
  if (!isCorrection || /[?？]$/.test(q)) return "";
  const prevWrong = nextSex === "male"
    ? CTX.papers.some(p => askFemOnly(p))
    : CTX.papers.some(p => askMaleOnly(p));
  const stripped = q
    .replace(/(?:いや|いえ|ちがう|違う|そうじゃなくて)[、,\s]*/g, "")
    .replace(/(?:女|女性|女子|男|男性|男子)じゃ(?:ない|なくて)(?:よ|けど|から)?[、,\s]*/g, "")
    .replace(/(?:だから|だし|なので|だけど|けど)?(?:僕は|俺は|私は|わたしは|自分は)?(?:男|男性|男子|メンズ|女|女性|女子|レディース)(?:だよ|です|だ|なんだ(?:けど)?|だけど|なので|向け|向き)?[。!！?？]*$/g, "")
    .trim();
  const lead = prevWrong
    ? `<p><b>${label}だね、ごめんね！</b>${label}向けに答えるね。</p>`
    : `<p>わかったよ、<b>${label}向け</b>で考えるね。</p>`;
  const target = stripped.length >= 2 ? stripped : CTX.topic;
  if (target) {
    const aim = mochiAim(target); if (aim) return lead + aim;
    const ans = topicAnswer(target, lead); if (ans) return ans;
  }
  const sugs = nextSex === "male"
    ? ["ムキムキになりたい", "細マッチョになりたい", "逆三角形のメニュー", "1日の食事を決めて"]
    : ["すらっと引き締めたい", "お尻を上げたい", "女性は筋トレでムキムキになる？", "1日の食事を決めて"];
  return `${lead}<p>どんな体づくりや研究を知りたい？下から選んでも、そのまま話しかけても大丈夫だよ。</p>${chips(sugs)}`;
}

function mochiKb(q) {
  return MC_KB.find(x => x[0].test(q) && (!x[4] || x[4](q))) || null;
}

function mochiTerm(q) {
  if (q.length > 36) return "";
  const askDef = /とは|って何|ってなに|の意味|ってどういう|教えて/.test(q);
  const nq = norm(q.replace(/(とは|って何|ってなに|の意味|ってどういう|を?教えて|[?？!！。、\s])+/g, ""));
  if (!nq) return "";
  const t = TERMS.find(x => {
    const ns = x.w.includes("・") ? x.w.split("・").map(norm) : [x.n];
    return ns.some(n => n === nq || (askDef && n.length >= 2 && nq.includes(n))) || x.y === nq;
  });
  if (!t) return "";
  return `<p><b>${esc(t.w)}</b>（${esc(t.y)}）</p><p class="ansline">${esc(t.d)}</p><div class="btns" style="margin-top:10px">${hasStudy(t) ? `<button class="btn main" type="button" data-goq="${esc(t.q)}">この言葉の研究をさがす</button>` : ""}<a class="btn" href="#${t.key}">用語辞典で見る</a></div>`;
}

// brain.js の think() の途中（talk の後、menuAnswer の前）で呼ぶ
function mochiBefore(q) {
  return mochiSexFollowup(q) || mochiToday(q) || mochiWeek(q) || mochiBests(q) || mochiCompare(q) || mochiMove(q) || mochiAim(q) || "";
}

// ゆる検索フォールバックで誤爆しやすい一般語（これら単独で無関係な水泳・断食論文を出さない）
const MC_GENERIC = new Set(["向き", "向け", "速い", "速く", "早い", "早く", "体", "身体", "強い", "強く", "高い", "高く", "長い", "長く", "短い", "短く", "大きい", "大きく", "小さい", "小さく", "多い", "少ない", "良い", "悪い", "姿勢", "毎日", "全部", "同じ", "違う", "方法", "理由", "原因", "時間", "変化", "状態", "治し", "直し", "改善", "対策", "男", "女", "男性", "女性"]);

// brain.js の think() が空（MISS）になりそうなときに呼ぶフォロー
function mochiAfter(q) {
  const def = mochiTerm(q); if (def) return def;
  // 語句を少しゆるめて近い研究を最大2本探す（無関係な水泳論文・一般語単独ヒットを厳格に除外）
  ensureIndex(); ensureYomi();
  const toks = parseQuery(q).req.filter(w => {
    if (w.length < 2 || MC_GENERIC.has(w)) return false;
    // 助詞・断定がくっついた2文字断片（「男だ」「海で」「体に」「僕は」など）を除外
    if (w.length === 2 && /^[一-鿿][はがをにでともだじ]$/.test(w)) return false;
    return true;
  });
  if (toks.length) {
    const wantSwim = ASK_SWIM_RE.test(q);
    const wantFem = /女性|女子|生理|月経|妊娠|授乳|産後/.test(q);
    const gs = toks.map(expandTerm);
    const hits = PAPERS.filter(p => {
      if (p.sub) return false;
      if (!wantSwim && (p.cat === "水泳" || ASK_SWIM_TITLE.test(p.title))) return false;
      if (CTX.sex === "male" && !wantFem && askFemOnly(p)) return false;
      return true;
    }).map(p => {
      let s = 0, matched = 0, bestIdf = 0;
      gs.forEach(g => {
        const ts = termScore(p, g);
        if (ts > 0) {
          matched++;
          s += ts;
          const v = idf(word(g.t).n);
          if (v > bestIdf) bestIdf = v;
        }
      });
      return { p, s, matched, bestIdf };
    }).filter(x => {
      if (x.s < 3.0) return false;
      if (toks.length >= 2 && x.matched < 2 && !(x.s >= 3.5 && x.bestIdf >= 3.0)) return false;
      return true;
    }).sort((a, b) => b.s - a.s || b.p.likes - a.p.likes || b.p.no - a.p.no).slice(0, 2);
    if (hits.length) {
      CTX.papers = hits.map(x => x.p); CTX.all = CTX.papers; CTX.at = CTX.papers.length;
      return `<p>ぴったり同じ質問の研究はなかったけど、近い話題ならこの${hits.length}本があるよ。</p>${hits.map(x => paperHint(x.p)).join("")}<div class="btns" style="margin-top:10px"><button class="btn" type="button" data-goq="${esc(toks.join(" "))}">研究をさがすで広く見る</button></div>`;
    }
  }
  return "";
}

// ===== 7. 会話履歴の自動保存・復元・リセット・種目スタート =====
function mochiSaveChat() {
  const log = $("askLog"); if (!log) return;
  const rows = [...log.children].filter(d => !d.querySelector(".dots")).slice(-40).map(d => [d.classList.contains("me") ? 1 : 0, d.innerHTML]);
  keep(MC_CHAT_KEY, rows);
}

function mochiLoadChat() {
  const rows = load(MC_CHAT_KEY, []);
  if (!Array.isArray(rows) || !rows.length) return false;
  rows.slice(-40).forEach(r => { if (Array.isArray(r) && typeof r[1] === "string") say(r[0] ? r[1] : r[1].replace(/\d+本の研究と、あなたの記録・\d+種目/, `${PAPERS.length}本の研究と、あなたの記録・${LIB.length}種目`), !!r[0]); });
  figs();
  return true;
}

function mochiClearChat() {
  keep(MC_CHAT_KEY, []);
  Object.assign(TK, { k: "", v: {}, wait: [], undo: null, plan: null });
  Object.assign(CTX, { kind: "", menu: null, topic: "", papers: [], all: [], at: 0, want: "", yo: "", sex: "" });
  const log = $("askLog"); if (log) log.innerHTML = "";
  drawAsk();
  scrollTo(0, 0);
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-mc]"); if (!b) return;
  const v = b.dataset.mc;
  if (v === "clear") mochiClearChat();
  else if (v.startsWith("start:")) {
    const n = v.slice(6);
    if (draft() && !b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "書きかけの記録を消して始める"; return; }
    startLog(nameFor([n]), [defOf(n)]);
  }
});
