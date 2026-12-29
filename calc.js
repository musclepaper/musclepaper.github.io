// 計算ツール。どれも論文の数字だけを使う（refs の数字は PubMed の要旨・本文で確認済み。確認できない数字は使わない）
const num = v => { const x = parseFloat(String(v).normalize("NFKC")); return isFinite(x) ? x : NaN; };
// 「1:05.3」「65.3」のどちらでも秒にする（分:秒形式では秒が60未満であることを検証）
const secs = v => { const s = String(v).normalize("NFKC").trim(); if (!/^(\d+:)?\d+(\.\d+)?$/.test(s)) return NaN; const a = s.split(":").map(Number); if (a.length === 2 && a[1] >= 60) return NaN; return a.length === 2 ? a[0] * 60 + a[1] : a[0]; };
const mmss = t => { const x = Math.round(t * 10) / 10, m = Math.floor(x / 60), s = (x - m * 60).toFixed(1); return m ? `${m}:${s.padStart(4, "0")}` : `${s}秒`; };
// 「23:00」「23時」「23」を分にする（24時は24:00のみ許可し、24:30等は拒否）
const clock = v => { const m = String(v).normalize("NFKC").trim().match(/^(\d{1,2})(?:[:時](\d{1,2})?分?)?$/); if (!m) return NaN; const h = +m[1], mn = +(m[2] || 0); if (h > 24 || mn > 59 || (h === 24 && mn > 0)) return NaN; return (h % 24) * 60 + mn; };
const hm = t => { const x = ((Math.round(t) % 1440) + 1440) % 1440; return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`; };
const out = (big, note) => `<div class="score">${big}</div><p>${note}</p>`;
const within = (x, a, b) => x >= a && x <= b;
const yen = n => Math.round(n).toLocaleString("ja-JP");
const half = x => Math.round(x * 2) / 2;
const bars = xs => `<div class="bars">${xs.map(([l, w, r]) => `<div><span>${l}</span><span>${w ? `<i style="width:${w}%"></i>` : ""}</span><b>${r}</b></div>`).join("")}</div>`;

const R = {
  morton: ["Morton RW, et al. (2018). Br J Sports Med", "10.1136/bjsports-2017-097608"],
  reynolds: ["Reynolds JM, et al. (2006). J Strength Cond Res", "10.1519/R-15304.1"],
  nuzzo: ["Nuzzo JL, et al. (2024). Sports Med", "10.1007/s40279-023-01937-7"],
  saeter: ["Saeterbakken AH, et al. (2011). J Sports Sci", "10.1080/02640414.2010.543916"],
  tillaar: ["van den Tillaar R, et al. (2012). J Strength Cond Res", "10.1519/JSC.0b013e3182443430"],
  sets: ["Schoenfeld BJ, et al. (2017). J Sports Sci", "10.1080/02640414.2016.1210197"],
  guest: ["Guest NS, et al. (2021). J Int Soc Sports Nutr", "10.1186/s12970-020-00383-4"],
  wikoff: ["Wikoff D, et al. (2017). Food Chem Toxicol", "10.1016/j.fct.2017.04.002"],
  hultman: ["Hultman E, et al. (1996). J Appl Physiol", "10.1152/jappl.1996.81.1.232"],
  jeuk: ["Jeukendrup A. (2014). Sports Med", "10.1007/s40279-014-0148-z"],
  mifflin: ["Mifflin MD, et al. (1990). Am J Clin Nutr", "10.1093/ajcn/51.2.241"],
  garthe: ["Garthe I, et al. (2011). Int J Sport Nutr Exerc Metab", "10.1123/ijsnem.21.2.97"],
  waka: ["Wakayoshi K, et al. (1992). Eur J Appl Physiol", "10.1007/BF00717953"],
  waka2: ["Wakayoshi K, et al. (1992). Ann Physiol Anthropol", "10.2114/ahs1983.11.301"],
  bosquet: ["Bosquet L, et al. (2007). Med Sci Sports Exerc", "10.1249/mss.0b013e31806010e0"],
  craig: ["Craig AB, Pendergast DR. (1979). Med Sci Sports", "https://pubmed.ncbi.nlm.nih.gov/522640/"],
  tanaka: ["Tanaka H, et al. (2001). J Am Coll Cardiol", "10.1016/s0735-1097(00)01054-8"],
  uth: ["Uth N, et al. (2004). Eur J Appl Physiol", "10.1007/s00421-003-0988-y"],
  met: ["Herrmann SD, et al. (2024). J Sport Health Sci", "10.1016/j.jshs.2023.10.010"],
  nsf: ["Hirshkowitz M, et al. (2015). Sleep Health", "10.1016/j.sleh.2014.12.010"],
  iversen: ["Iversen VM, et al. (2021). Sports Med", "10.1007/s40279-021-01490-1"],
  sodal: ["Sødal LK, et al. (2023). Sports Med Open", "10.1186/s40798-023-00620-5"],
  bouvet: ["Bouvet A, Bideau N. (2025). J Sports Sci Med", "10.52082/jssm.2025.891"],
  thomas: ["Thomas DT, et al. (2016). Med Sci Sports Exerc", "10.1249/MSS.0000000000000852"],
  savoie: ["Savoie FA, et al. (2015). Sports Med", "10.1007/s40279-015-0349-0"],
  gardiner: ["Gardiner CL, et al. (2025). Sleep", "10.1093/sleep/zsae230"],
  kreider: ["Kreider RB, et al. (2017). J Int Soc Sports Nutr", "10.1186/s12970-017-0173-z"],
  barnes: ["Barnes MJ. (2014). Sports Med", "10.1007/s40279-014-0192-8"],
  lakic: ["Lakićević N. (2019). J Funct Morphol Kinesiol", "10.3390/jfmk4030041"],
  haghayegh: ["Haghayegh S, et al. (2019). Sleep Med Rev", "10.1016/j.smrv.2019.04.008"],
  paluch: ["Paluch AE, et al. (2022). Lancet Public Health", "10.1016/S2468-2667(21)00302-9"],
};
const AGE18 = ["18歳以上", "18歳未満"];
// すべて Herrmann SD, et al. (2024) Adult Compendium of Physical Activities で確認した METs 値のみ
const METS = [
  ["クロール（ゆっくり）", 5.8], ["クロール（速く）", 9.8], ["平泳ぎ（ゆっくり）", 5.3], ["平泳ぎ（練習・試合）", 10.3],
  ["背泳ぎ（ゆっくり）", 4.8], ["背泳ぎ（練習・試合）", 9.5], ["バタフライ", 13.8], ["水中ウォーキング", 4.8],
  ["筋トレ（8〜15回をいろいろ）", 3.5], ["筋トレ（スクワット・デッドリフト）", 5], ["筋トレ（きつい）", 6], ["自重トレーニング", 3],
  ["サーキットトレーニング（ふつう）", 5], ["サーキットトレーニング（きつい）", 7.5],
  ["散歩（時速4.5〜5.5km）", 3.8], ["速歩き（時速5.6〜6.3km）", 4.8],
  ["ランニング（時速8km）", 8.5], ["ランニング（時速10km）", 9.3], ["ランニング（時速12km）", 11.8],
  ["自転車", 7], ["エアロバイク", 6.8], ["クロストレーナー（ふつう）", 5], ["クロストレーナー（きつい）", 9],
  ["ローイングマシン（ふつう）", 5], ["ローイングマシン（きつい）", 7.5],
  ["階段上り（ふつう）", 6.8], ["階段上り（速め）", 9.3], ["ステアクライマー", 9.3],
  ["なわとび", 11], ["バスケットボール（試合）", 8], ["サッカー（ふつう）", 7], ["テニス（シングルス）", 8],
  ["ヨガ", 2.3], ["ピラティス（一般）", 2.8], ["ストレッチ", 2.3],
];
const WARN = t => `<div class="why"><b>${t}</b></div>`;

const BAR_PLATES = [[25, "#cf2e29", 100], [20, "#1a5fd0", 100], [15, "#e0a800", 90], [10, "#1a8449", 78], [5, "#f1f1ee", 60], [2.5, "#14161a", 48], [1.25, "#9aa0aa", 38]];
function calcPlates(total, bar) {
  const side = Math.round(Math.max(0, (total - bar) / 2) / 1.25) * 1.25;
  let rem = Math.round(side * 100);
  const list = [], barDraw = [];
  BAR_PLATES.forEach(([w, c, h]) => {
    const unit = Math.round(w * 100), n = Math.floor(rem / unit);
    if (n > 0) { list.push([w, n, c]); for (let i = 0; i < n; i++) barDraw.push([c, h, w]); rem -= n * unit; }
  });
  return { actual: bar + side * 2, side, list, barDraw };
}

// 数値欄では途中まで読めた数値を採用しない。会話文の抽出用 num は従来どおり。
const calcNum33 = v => { const s = String(v ?? "").normalize("NFKC").trim(); return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s) && Number.isFinite(+s) ? +s : NaN; };
const CALC_BY = {
  "筋トレ": [
    { key: "rm", name: "1RM（最大の重さ）", desc: "挙げた重さと回数から推定", src: [], refs: [R.reynolds, R.nuzzo, ["Helms et al. 余力を使う評価", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4961270/"]], kw: /1rm|最大重量|max/,
      f: [["w", "挙げた重さ（kg）", "60"], ["r", "できた回数（1〜12回）", "8"], ["rir","あと何回できた？（限界なら0回）","",["0","1","2","3","4"]]], run: rmResult34,
      note: "18〜69歳の70人の研究では、5回できる重さからの推定がいちばん正確で、11回以上は式に向かないと報告されています。「参考幅」は、表のばらつき（標準偏差1つ分）からこのサイトで計算した幅で、外れる人もいます。ほかの種目では、ずれが大きくなることがあります。いきなりこの重さに挑戦せず、補助の人やセーフティを使ってください。" },
    { key: "bench", name: "ダンベル ⇄ ベンチ換算", desc: "片手の重さと回数から、ベンチの1RM・同じ回数・10回の目安を比較", src: ["Dg33WElhhQE"], refs: [R.saeter, R.nuzzo, ["Farias et al. (2020) 表1・10RM", "10.33155/j.ramd.2019.12.003"]], kw: /ダンベル|だんべる|ベンチプレス|べんちぷれす|スミス|同じ回数/,
      f: [["from", "使った器具", "", ["ダンベル（片手の重さ）", "バーベル", "スミスマシン"]], ["w", "重さ（片手 kg）", "例 25"], ["r","できた回数","1〜12"],["rir","あと何回できた？","",["0","1","2","3","4"]],["target","比べたい回数","1〜12"]], run: pressResult67,
      note:"両手を同時に使うフラットプレス用。ダンベルは片手、バーは合計の重さで入力します。試算はこの端末だけに残り、トレ履歴には入りません。" },
    { key: "plates", name: "バーベルのプレート計算", desc: "目標の重さにするのに、片側へ何kgをつけるか", src: [], refs: [], kw: /プレート|ぷれーと|片側.*何|バーベル.*(何枚|つけ)/,
      f: [["w", "目標の重さ（kg）", "80"], ["bar", "バーの重さ", "", ["20kg（ふつう）", "15kg（軽め）", "10kg（短いバー）"]]], run: v => {
        const w = calcNum33(v.w), bar = parseInt(v.bar, 10) || 20; if (!within(w, 1, 500)) return "";
        if (w < bar) return `<p>バーだけで${bar}kgあります。${bar}kg以上の重さを入れてください。</p>`;
        const r = calcPlates(w, bar), diff = Math.abs(r.actual - w) > 0.000001;
        const compact = r.barDraw.length > 9 ? " style=\"gap:1px\"" : "";
        const one = ([c, h]) => `<i style="--c:${c};height:${h}%${r.barDraw.length > 9 ? ";width:5px" : ""}"></i>`, show = r.barDraw;
        const visual = `<div class="mybar barcalc" role="img" aria-label="合計${r.actual}キロのバーベル"><span${compact}>${show.slice().reverse().map(one).join("")}</span><b>${r.actual}kg</b><span${compact}>${show.map(one).join("")}</span></div>`;
        const detail = r.list.length ? r.list.map(([kg, n]) => `${kg}kg×${n}枚`).join("、") : "プレートなし（バーのみ）";
        const warm = [.5, .7, .85].map(p => { const x = calcPlates(Math.max(bar, Math.round(r.actual * p / 2.5) * 2.5), bar); return x.actual < r.actual ? [`${Math.round(p * 100)}%（${x.actual}kg）`, x.list.length ? x.list.map(([kg, n]) => `${kg}kg×${n}`).join("・") : "バーのみ"] : null; }).filter(Boolean).filter((x,i,a)=>a.findIndex(y=>y[0].split("（")[1]===x[0].split("（")[1])===i);
        return out(`片側 ${r.side}kg`, `${diff ? `片側1.25kg・合計2.5kg刻みでいちばん近い <b>${r.actual}kg</b> で出しています（目標より${+Math.abs(w-r.actual).toFixed(3)}kg${w<r.actual?"重い":"軽い"}）。` : ""}片側に <b>${detail}</b> をつけます（バー${bar}kgこみ）。`) + visual + (warm.length ? `<table class="btable"><caption>アップの目安（片側のプレート）</caption><tbody>${warm.map(([l, v]) => `<tr><th scope="row">${l}</th><td>${v}</td></tr>`).join("")}</tbody></table>` : ""); },
      note: "競技用プレート（25・20・15・10・5・2.5・1.25kg）で、枚数が少なくなる組み合わせです。アップの割合は一例で、論文で決まった数字ではありません。カラー（留め具）の重さは入っていません。" },
    { key: "load", name: "何kgで何回できる？", desc: "1RMから、重さごとの限界回数を出す", src: ["DfYxdXqkjv4"], refs: [R.nuzzo], kw: /何回|回数|レップ/,
      f: [["ex", "種目", "", ["ベンチプレス", "レッグプレス"]], ["w", "1RM（kg）", "80"]], run: v => {
        const w = calcNum33(v.w); if (!within(w, 1, 600)) return ""; const T = v.ex === "レッグプレス" ? [[90, 9, ""], [80, 13, ""], [70, 19, ""]] : BENCHT.slice(1, 9).map(([p, m, sd]) => [p, Math.round(m), `（±${Math.round(sd)}回）`]);
        return out(`${half(w * .8)}kgで約${T.find(x => x[0] === 80)[1]}回`, "1RMの80%で、限界までやったときの平均です。") + bars(T.map(([p, n, spread]) => [`${p}% ${half(w * p / 100)}kg`, Math.min(100, n * 5), `約${n}回${spread}`])); },
      note: "269研究・7,289人の解析（Nuzzo 2024）から出た平均です。ベンチプレスの±は回数のばらつき（標準偏差）です。個人の限界を決める数字ではありません。レッグプレスも人によって回数は変わります。ほかの種目では、参考として使ってください。" },
    { key: "sets", name: "週のセット数チェック", desc: "1つの筋肉に足りているか確かめる", src: ["DdBOF5cA9JJ", "DgcLu8YTBq8", "Dg_zWIkJ_aM"], refs: [R.sets], kw: /セット|せっと/,
      f: [["s", "1回のセット数（その筋肉だけ）", "4"], ["d", "週に何回", "2"]], run: v => {
        const s = calcNum33(v.s), d = calcNum33(v.d), n = s * d; if (!Number.isInteger(s) || !Number.isInteger(d) || !within(n, 1, 60) || !within(d, 1, 7)) return "";
        return out(`週${n}セット`, n < 5 ? "少なめですが、むだではありません。1種目1セットでも筋肉が増えた研究があります。もっと伸ばしたいなら、週に2〜3セットずつ増やしてみましょう。" : n < 10 ? "ちょうどよい入り口です。伸びが止まったら、週10セット以上を試す価値があります。" : n <= 20 ? "十分な量です。増やすほど上乗せは小さくなるので、まずは今の量で重さや回数を伸ばしましょう。" : "かなり多めです。これ以上増やすより、疲れが抜けているか、1セットの質が落ちていないかを確かめましょう。"); },
      note: "15研究の解析では、週のセットが1つ増えるごとに筋肉の増え方が平均0.37%ずつ大きくなりました。5未満・5〜9・10以上の順に大きくなる傾向です。" },
    { key: "time", name: "筋トレの所要時間", desc: "種目・セット数・休憩から時間を出す", src: ["DdWBZhkAaLT", "DcYOZ2kAfBx", "DgmX_gjv9X-"], refs: [R.iversen, R.sodal], kw: /時短|休憩|インターバル|時間がない/,
      f: [["n", "種目の数", "5"], ["s", "1種目のセット数", "3"], ["r", "セット間の休憩（分）", "2"]], run: v => {
        const n = calcNum33(v.n), s = calcNum33(v.s), r = calcNum33(v.r); if (!(Number.isInteger(n) && Number.isInteger(s) && within(n, 1, 20) && within(s, 1, 10) && within(r, 0, 10))) return "";
        const totalSets = n * s, t = totalSets * (40 / 60) + Math.max(0, totalSets - 1) * r;
        const pairs = Math.floor(n / 2), odd = n % 2, ssBlocks = pairs * s + odd * s, ssWork = pairs * s * (80 / 60) + odd * s * (40 / 60), h = ssWork + Math.max(0, ssBlocks - 1) * r;
        return out(`約${Math.round(t)}分`, `1セットを40秒、最後のセット後の休憩は除いて計算しました（アップは別）。`) + (n >= 2 ? `<p>ちがう筋肉の2種目を続けてやるスーパーセットなら、約${Math.round(h)}分です${odd ? "（余る1種目は通常セットで計算）" : ""}。きつさは上がりますが、筋肉のつき方に明確な差はなかったと報告されています。</p>` : ""); },
      note: "筋肉を大きくしたいときの休憩は、スクワットやベンチプレスなど大きい種目で3〜5分、アームカールなど小さい種目で90秒〜2分が目安です。" },
  ],
  "水泳": [
    { key: "pace", name: "水泳のペース", desc: "タイムから50m・100mのペースを出す", src: ["DgUWbmgh8XT"], refs: [R.bouvet], kw: /ペース|ぺーす/,
      f: [["d", "距離（m）", "200"], ["t", "タイム（例 2:20.5）", "2:20"]], run: v => {
        const d = calcNum33(v.d), t = secs(v.t); if (!(within(d, 25, 10000) && t > 5)) return "";
        return out(mmss(t / d * 100), "100mあたりのペースです。") + bars([25, 50, 200, 400].map(x => [`${x}m`, 0, mmss(t / d * x)])); },
      note: "同じ速さで泳いだ場合の計算です。飛び込みやターンの影響は入っていません。" },
    { key: "css", name: "CSS（持久ペース）", desc: "400mと200mのタイムから練習ペースを出す", src: ["DhM5C8Jh4Gl"], refs: [R.waka, R.waka2], kw: /css|クリティカル|持久/,
      f: [["a", "400mのタイム（例 5:10）", "5:10"], ["b", "200mのタイム（例 2:25）", "2:25"]], run: v => {
        const a = secs(v.a), b = secs(v.b); if (!(a > b * 2 && b > 60 && a <= 3600)) return a && b ? `<p>400mは200mの2倍より長いタイムになります（例：200m 2:25・400m 5:10）。入力を確かめてください。</p>` : "";
        const p = (a - b) / 2; return out(mmss(p), "100mあたりのCSSペースです。長く続けられる速さの目安で、持久力の練習の基準に使えます。") + bars([50, 100, 200, 400].map(x => [`${x}m`, 0, mmss(p * x / 100)])); },
      note: "2本とも全力で、十分に休んでから測ってください。大学生スイマー9人の研究では、この考え方で出した速度が400mの速さや乳酸がたまり始める速度と強く関係していました。" },
    { key: "stroke", name: "ストローク長とテンポ", desc: "1かきで何m進んでいるかを出す", src: ["DhMyTX-x2JE", "DdTpTMHglzQ"], refs: [R.craig], kw: /ストローク|テンポ|ピッチ|1かき/,
      f: [["d", "泳いだ距離（m）", "25"], ["t", "タイム（秒）", "18"], ["n", "かいた回数（片手で1回）", "18"]], run: v => {
        const d = calcNum33(v.d), t = secs(v.t), n = calcNum33(v.n); if (!(within(d, 5, 1500) && t > 3 && within(n, 3, 3000)) || d / t > 2.6) return "";
        return out(`${(d / n).toFixed(2)}m`, "片手1かきで進む距離です。") + bars([["両手1サイクル換算", 0, `${(d / n * 2).toFixed(2)}m`], ["テンポ（片手）", 0, `${(t / n).toFixed(2)}秒`], ["1分のかき数", 0, `${Math.round(n / t * 60)}回`], ["速さ", 0, `${(d / t).toFixed(2)}m/秒`]]) + `<p>同じタイムで、かく回数を1回減らせたら片手1かき${(d / (n - 1)).toFixed(2)}mです。</p>`; },
      note: "壁をけって進んだ分も入るので、実際の1かきより長めに出ます。左右2かきを1サイクルとして数えることもあるので、「両手1サイクル換算」も並べています。速い選手ほど1かきで長く進んでいたと報告されています。" },
    { key: "taper", name: "大会前の練習量（テーパー）", desc: "2週間でどこまで減らすかを出す", src: ["Df6TmmtkgJ2", "Dg3U7msJSkk"], refs: [R.bosquet], kw: /テーパ|大会前|調整|レース前/,
      f: [["d", "ふだんの週の距離（m）", "20000"], ["n", "週の練習回数", "5"]], run: v => {
        const d = calcNum33(v.d), n = calcNum33(v.n); if (!(within(d, 500, 150000) && within(n, 1, 14))) return ""; const r = x => yen(Math.round(d * x / 100) * 100);
        return out(`${r(.6)}→${r(.4)}m`, "2週間前の週→大会の週の距離の例です。2週間の合計で、ふだんの半分になります。") + bars([["ふだん", 100, r(1) + "m"], ["2週間前", 60, r(.6) + "m"], ["大会の週", 40, r(.4) + "m"]]) + `<p>練習回数は週${Math.round(n)}回のまま、速く泳ぐ本数も残して、ゆっくり泳ぐ距離を減らします。</p>`; },
      note: "27研究の解析で効果がいちばん大きかった、2週間で練習量を41〜60%減らし、強度と回数は変えない形です。週ごとの配分は一例です。チームに所属している人は、コーチのメニューを優先してください。" },
  ],
  "食事・水分": [
    { key: "protein", name: "1日のタンパク質", desc: "筋トレをしている人の目安", src: ["DgHNPxtEi4n", "DcxweBpB3RB"], refs: [R.morton], kw: /タンパク|たんぱく|プロテイン|ぷろていん/,
      f: [["kg", "体重（kg）", "60"]], run: v => { const w = calcNum33(v.kg); return within(w, 25, 200) ? out(`${Math.round(w * 1.6)}g`, `体重1kgあたり1.6g。4回に分けるなら、1回に約${Math.round(w * 0.4)}gです。筋肉のためには、これより増やしても上乗せは小さいと報告されています。`) : ""; },
      note: "健康な人が筋トレをする場合の目安です。腎臓の病気などで食事の指導を受けている人は、医師の指示を優先してください。" },
    { key: "energy", name: "1日の消費カロリー", desc: "体格と年齢から、じっとしていても使う量を出す", src: ["Debmp1ilFEe"], refs: [R.mifflin], kw: /カロリー|代謝|消費/,
      f: [["sex", "性別", "", ["男性", "女性"]], ["kg", "体重（kg）", "60"], ["cm", "身長（cm）", "170"], ["age", "年齢（19〜78歳）", "30"], ["act", "ふだんの動き", "", ["座っていることが多い", "立ち仕事や家事、軽い運動", "力仕事や、活発な運動の習慣"]]], run: v => {
        const w = calcNum33(v.kg), c = calcNum33(v.cm), a = calcNum33(v.age); if (!(within(w, 30, 250) && within(c, 120, 220) && a > 0)) return ""; if (!within(a, 19, 78)) return "<p>この式は19〜78歳の人から作られているので、計算できません。成長期は、体重を減らすより、しっかり食べることが大切です。</p>";
        const r = 10 * w + 6.25 * c - 5 * a + (v.sex === "男性" ? 5 : -161), k = { "座っていることが多い": 1.5, "立ち仕事や家事、軽い運動": 1.75, "力仕事や、活発な運動の習慣": 2 }[v.act];
        if (!Number.isInteger(a) || !["男性", "女性"].includes(v.sex) || !Number.isFinite(k)) return "";
        return out(`約${yen(Math.round(r * k / 50) * 50)}kcal`, `安静時の推定値約${yen(Math.round(r / 10) * 10)}kcal × 活動係数${k}（丸める前の値で計算）。ふだんの運動も含む1日の消費量です。運動分は重ねて足しません。食べてよい量を決める数字ではありません。`); },
      note: "498人を測って作られた式（Mifflin 1990）です。じっとしているときの量に、活動量の例として1.5・1.75・2.0のいずれかをかけた概算です。実際は人によってずれるので、2〜3週間の体重の動きに合わせて直してください。" },
    { key: "lose", name: "体重を落とすペース", desc: "筋肉を残しやすい速さで、何週間かかるか", src: ["Dc3BjwHAeMf", "Dg6HbHXJtp3", "Dgy7XLfNXHs"], refs: [R.garthe], kw: /減量|痩せ|やせ|ダイエット|体重/,
      f: [["yo", "年齢", "", AGE18], ["kg", "いまの体重（kg）", "70"], ["to", "目標の体重（kg）", "65"], ["cm", "身長（cm）", "170"]], run: v => {
        const a = calcNum33(v.kg), b = calcNum33(v.to), c = calcNum33(v.cm); if (v.yo !== AGE18[0]) return `<p>18歳未満の人には、体重を落とす計算を出していません。成長に必要な栄養が足りなくなるおそれがあります。体重が気になるときは、保護者や医師、コーチに相談してください。</p>`;
        if (!(within(a, 35, 250) && within(b, 30, 250) && within(c, 120, 220))) return ""; if (b >= a) return "<p>目標は、いまの体重より軽い数字を入れてください。</p>";
        if (b / (c / 100) ** 2 < 18.5) return "<p>目標がBMI 18.5より低く、やせすぎの範囲に入ります。計算は出していません。目標を見直すか、医師や管理栄養士に相談してください。</p>";
        const n = Math.ceil(Math.log(b / a) / Math.log(1 - .007)); return out(`約${n}週間`, `最初は1週間に約${(a * .007).toFixed(1)}kgずつ減らすペースです（体重の0.7%）。`); },
      note: "アスリート24人の研究では、週0.7%で落とした群は筋トレをしながら除脂肪量が2.1%増え、週1.4%を目標に急いだ群は増えませんでした。体調が悪いとき、月経が止まったときは中止して受診してください。" },
    { key: "carb", name: "レース前の炭水化物", desc: "食べる時間に合わせた量の目安", src: ["Dflyf9GhELJ"], refs: [R.thomas], kw: /炭水化物|補食|糖質/,
      f: [["kg", "体重（kg）", "60"], ["h", "レースの何時間前（1〜4）", "3"]], run: v => {
        const w = calcNum33(v.kg), h = calcNum33(v.h); if (!(within(w, 25, 200) && within(h, 1, 4))) return "";
        const g = Math.round(w * h); return out(`約${g}g`, `体重1kgあたり${h}gの計算です。ごはん（炊いたもの）なら約${Math.round(g / 0.36 / 10) * 10}gにあたります。`); },
      note: "1〜4時間前に体重1kgあたり1〜4gという目安（ACSM等の合同見解：Thomas 2016）から計算しています。短いレースなら少なめでも足ります。はじめての食べ方は、本番の前に練習で試してください。" },
    { key: "fuel", name: "運動中の補給", desc: "続ける時間から、糖質の量を出す", src: [], refs: [R.jeuk], kw: /補給|炭水化物|スポーツドリンク|糖質/,
      f: [["t", "運動の時間（分）", "120"]], run: v => {
        const t = calcNum33(v.t); if (!within(t, 5, 1440)) return "";
        if (t < 45) return out("0g", "短い運動なら、補給がなくても困らないことがほとんどです。のどがかわいたら水を飲みましょう。");
        if (t <= 75) return out("少し / 口ゆすぎ", "1時間くらいの強めの運動では、少量の糖質をとるか、糖質飲料で口をゆすぐだけでも成績が上がることがあると報告されています。");
        if (t < 120) return out("1時間に約30g", `${Math.round(t)}分なら合計で約${Math.round(t / 60 * 30)}gです。1時間をこえる持久運動は1時間に30〜60gという目安の、少ないほうで計算しました。スポーツドリンク（糖質5〜6%）なら1時間に約500〜600mLにあたります。`);
        return t <= 180 ? out("1時間に60gまで", `${Math.round(t)}分なら、合計で最大${Math.round(t)}gほどです。糖質はゼリーなどからもとれます。飲水量は発汗や環境で変わります。`) : out("1時間に約90g", "3時間を超える長い運動の目安です。ブドウ糖だけでは吸収しきれないので、果糖も入ったものを選びます。"); },
      note: "Jeukendrup (2014) をもとに、1時間くらいまでは少量か口ゆすぎ、1時間をこえたら1時間に30〜60g、2〜3時間は60g、もっと長い運動は90gで分けています。よく練習している選手の研究が中心です。強度が低いときは少なめでかまいません。おなかが痛くなることがあるので、練習で試してから本番で使ってください。" },
    { key: "sweat", name: "汗で減った水分", desc: "練習の前と後の体重から計算", src: ["DbhxMA2RNMj"], refs: [R.savoie, ["NATA 発汗量の計算", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5634236/"]], kw: /水分|汗|脱水/, opt: ["c", "urine"],
      f: [["a", "練習前の体重（kg）", "60"], ["b", "練習後の体重（kg）", "59.2"], ["c", "飲水量（mL・空欄は0）", "500"], ["urine", "練習中の尿量（mL・空欄は0）", "0"]], run: v => {
        const a = calcNum33(v.a), b = calcNum33(v.b), cRaw = String(v.c ?? "").trim(), c = cRaw ? calcNum33(cRaw) : 0, u = String(v.urine ?? "").trim() ? calcNum33(v.urine) : 0; if (!(within(a, 20, 250) && within(b, 20, 250) && within(c, 0, 10000) && within(u, 0, 10000)) || Math.abs(a - b) > a * .1) return "";
        const p = (a - b) / a * 100;
        const loss = (a - b) * 1000 + c - u;
        if (loss < -1e-6) return "<p>発汗量がマイナスになります。体重・飲水量・尿量、測定時の服装を確認してください。</p>";
        return out(`発汗 約${yen(Math.round(loss))}mL`, `体重差を水分に換算し、飲水量${c}mLを足して尿量${u}mLを引いた概算です。体重は${p === 0 ? "変化なし" : Math.abs(p).toFixed(1) + "%" + (p < 0 ? "増加" : "減少")}。この量をそのまま飲む指示ではありません。`); },
      note: "前後で同じ体重計を使い、汗や濡れた衣類の影響を除いてください。食事などの影響は含みません。体重の約2〜3%の脱水でも、筋トレの成績が落ちる可能性があると報告されています。" },
  ],
  "サプリ・お酒": [
    { key: "caffeine", name: "カフェインの量", desc: "体重と寝る時刻から、量と飲む時刻を出す", src: ["DbOGIV7SLMY", "DgvmgEZt7UG", "Dck8buNAKE7"], refs: [R.guest, R.wikoff, R.gardiner, ["EFSA カフェインの評価", "https://www.efsa.europa.eu/en/topics/topic/caffeine"]], kw: /カフェイン|かふぇいん|コーヒー|エナジードリンク|エナドリ|プレワークアウト/, opt: ["st", "bed"],
      f: [["yo", "あてはまるもの", "", ["18歳以上", "18歳未満", "妊娠中・授乳中"]], ["kg", "体重（kg）", "60"], ["st", "運動を始める時刻（例 18:00）", "18:00"], ["bed", "寝る時刻（例 23:00）", "23:00"]], run: v => {
        const w = calcNum33(v.kg); if (v.yo === "妊娠中・授乳中") return "<p>量の目安は出していません。1日にどれくらいまでなら大丈夫か、かかりつけの医師に確認してください。</p>";
        if (!within(w, 20, 200)) return "";
        if (v.yo !== "18歳以上") return "<p>18歳未満には競技目的のカフェイン量を表示していません。</p>";
        const lo = Math.min(200, Math.floor(w * 2 / 5) * 5), md = Math.min(200, Math.floor(w * 3 / 5) * 5), s = clock(v.st), b = clock(v.bed); let t = "";
        if (isFinite(s)) { const drink = s - 60; t = `<p>飲むのは、運動の60分前の<b>${hm(drink)}</b>ごろが目安です。</p>`; if (isFinite(b)) { const gap = ((b - drink + 1440) % 1440) / 60; t += gap <= 5 ? WARN(`寝るまで約${half(gap)}時間しかありません。今日はカフェインなしがおすすめです。`) + "<p>寝る4時間前に400mgとった研究では、睡眠が約51分短くなりました。少量でも睡眠に影響する場合があります。</p>" : gap >= 20 ? `<p>寝る時刻より後の運動開始として入力されています（次の就寝まで約${half(gap)}時間）。就寝前の夜トレなら、カフェインは控えるのが安全です。</p>` : `<p>飲んでから寝るまで約${half(gap)}時間あります。寝つきが悪くなる人は、量を減らすか、もっと早い時間にしてください。</p>`; } }
        const mgTxt = lo === md ? `最大${md}mg` : `${lo}〜${md}mg`;
        const cofLo = Math.floor(lo / .6 / 10) * 10, cofMd = Math.floor(md / .6 / 10) * 10;
        const cofTxt = cofLo === cofMd ? `約${cofMd}mL` : `約${cofLo}〜${cofMd}mL`;
        return out(mgTxt, "健康な成人の換算例（2〜3mg/kg、5mg単位で切り下げ、1回200mgで打ち止め）。推奨量や個人の安全量ではありません。") + t + bars([["コーヒー換算", 0, cofTxt]]) + "<p>EFSAの評価は1回200mgまで、1日に分けた合計は400mgまで。お茶やサプリなど全ての摂取源を含みます。</p>"; },
      note: "研究では3〜6mg/kgで効果が確かめられ、2mg/kgでも効く可能性があります。9mg/kgのような多い量は副作用が増えるだけで、必要ありません。心臓の病気や不安が強い人、薬を飲んでいる人は医師に相談してください。コーヒーは100mLに60mgとして計算しています。" },
    { key: "creatine", name: "クレアチンの量", desc: "早くためる方法と、ゆっくりためる方法", src: ["Dfv6e9RErHM", "Dg70gXOyJ_M"], refs: [R.hultman, R.kreider], kw: /クレアチン|くれあちん/,
      f: [["yo", "年齢", "", AGE18], ["kg", "体重（kg）", "60"]], run: v => {
        const w = calcNum33(v.kg); if (v.yo !== AGE18[0]) return "<p>18歳未満の人には量の目安を出していません。まずは食事と睡眠を整えて、使いたいときは保護者と医師、コーチに相談してください。</p>"; if (!within(w, 35, 200)) return "";
        const g = w * .3; return out("1日3〜5g", "毎日続けるだけの、いちばん簡単な方法です。1日3gでも、約4週間で筋肉の中の量が同じくらいまで増えました。") + `<p>早くためたいときは、最初の5〜7日だけ<b>1日約${Math.round(g)}g</b>（約${half(g / 4)}gを4回）。そのあとは1日3〜5gにします。</p>`; },
      note: "体の水分が増えて、体重が少し増えることがあります。腎臓の病気がある人、薬を飲んでいる人は、使う前に医師に相談してください。" },
    { key: "alcohol", name: "筋トレ後のお酒の量", desc: "研究条件の純アルコール量を飲み物に換算", src: ["DbOCz2CSYQg"], refs: [R.lakic, R.barnes], kw: /お酒|アルコール|ビール|飲酒/,
      f: [["yo", "年齢", "", ["20歳以上", "20歳未満"]], ["kg", "体重（kg）", "60"]], run: v => {
        const w = calcNum33(v.kg); if (v.yo !== "20歳以上") return "<p>20歳未満の飲酒は法律で禁止されています。</p>"; if (!within(w, 35, 200)) return ""; const g = w * .5;
        return out(`純アルコール${+g.toFixed(1)}g相当`, "研究での体重1kgあたり0.5gを換算した例です。推奨量や安全な上限ではありません。") + bars([["ビール5%", 0, `${Math.round(g / .04 / 10) * 10}mL`], ["酎ハイ7%", 0, `${Math.round(g / .056 / 10) * 10}mL`], ["ワイン12%", 0, `${Math.round(g / .096 / 10) * 10}mL`]]); },
      note: "筋力の回復への影響が小さかった量で、体に安全な量という意味ではありません。少ない量でも睡眠は浅くなります。運転をする人、妊娠中・授乳中の人、薬を飲んでいる人は飲まないでください。" },
  ],
  "体力・健康": [
    { key: "hr", name: "最大心拍数と運動の強さ", desc: "年齢から、強さごとの心拍数を出す", src: ["Df8iViRChpT"], refs: [R.tanaka], kw: /心拍/,
      f: [["age", "年齢", "30"]], run: v => {
        const a = calcNum33(v.age); if (!within(a, 18, 90)) return a > 0 && a < 18 ? "<p>この式は大人のデータから作られているので、18歳未満は計算できません。</p>" : ""; const m = 208 - .7 * a, r = (x, y) => `${Math.round(m * x)}〜${Math.round(m * y)}`;
        return out(`約${Math.round(m)}拍/分`, "208−0.7×年齢で出した、最大心拍数の推定です。") + bars([["らくに話せる", 60, r(.57, .63)], ["少し息が上がる", 74, r(.64, .76)], ["きつい", 93, r(.77, .95)]]); },
      note: "351研究・18,712人から作られた式です。同じ年齢でも10拍くらいは前後します。泳いでいるときの腕時計の心拍は、低めに出やすいと報告されています。心臓の薬を飲んでいる人は使えません。" },
    { key: "vo2", name: "持久力（VO2max）の推定", desc: "朝の安静時心拍数から出す", src: [], refs: [R.uth, R.tanaka], kw: /vo2|酸素摂取|持久力/,
      f: [["age", "年齢", "30"], ["hr", "安静時の心拍数（起きてすぐ・1分）", "60"]], run: v => {
        const a = calcNum33(v.age), h = calcNum33(v.hr); if (!(within(a, 18, 90) && within(h, 30, 110))) return "";
        return out(`約${Math.round(15.3 * (208 - .7 * a) / h)}`, "mL/kg/分。大きいほど、体に酸素を取り込む力が高いことを表します。"); },
      note: "よく鍛えた男性46人の研究の式（15.3×最大心拍数÷安静時心拍数）です。女性や運動習慣のない人では確かめられていません。人と比べるより、自分の変化を見るのに使ってください。" },
    { key: "kcal", name: "運動の消費カロリー", desc: "泳ぐ・筋トレ・歩くなど35種類", src: ["Dg_ev-PTQnG", "Debmp1ilFEe"], refs: [R.met], kw: /カロリー|消費|mets/,
      f: [["ex", "運動", "", METS.map(x => x[0])], ["kg", "体重（kg）", "60"], ["t", "時間（分）", "30"]], run: v => {
        const m = (METS.find(x => x[0] === v.ex) || [])[1], w = calcNum33(v.kg), t = calcNum33(v.t); if (!(m && within(w, 20, 200) && within(t, 1, 600))) return "";
        const kcal = x => x < 10 ? +x.toFixed(1) : Math.round(x), h = t / 60;
        return out(`約${kcal(m * w * h)}kcal`, `運動中の総消費量（${m} METs × ${w}kg × ${t}分 ÷ 60）です。安静分の1 METを引いた上乗せ分は約<b>${kcal((m - 1) * w * h)}kcal</b>。1日の消費量に運動を含めた場合は重ねて足しません。`); },
      note: "19〜59歳のデータをまとめた2024年版の表（Herrmann 2024）の数字です。運動した分、ほかの時間の活動や食欲が変わることもあるので、そのまま体重が減るとは限りません。" },
    { key: "sleep", name: "寝る時刻", desc: "起きる時刻から、布団・お風呂・コーヒーの時刻を逆算する", src: ["DgW7RugRR8I", "Dck8lbZAbm1", "Df85Df5ElHQ", "DgvmgEZt7UG"], refs: [R.nsf, R.haghayegh, R.gardiner], kw: /睡眠|すいみん|寝|眠/,
      f: [["yo", "年齢", "", ["6〜13歳", "14〜17歳", "18〜64歳", "65歳以上"]], ["up", "起きる時刻（例 6:30）", "6:30"]], run: v => {
        const u = clock(v.up), [a, b] = { "6〜13歳": [9, 11], "14〜17歳": [8, 10], "18〜64歳": [7, 9] }[v.yo] || [7, 8]; if (!isFinite(u)) return "";
        return out(`${hm(u - b * 60 - 15)}〜${hm(u - a * 60 - 15)}`, `この間に布団に入ると、${a}〜${b}時間眠れます（寝つくまでを15分として計算）。`) + (m => `<p><b>${hm(m)}に布団に入る日の流れ</b></p>` + bars([...(/18|65/.test(v.yo) ? [["コーヒー", 0, `${hm(m - 240)}より前`]] : []), ["お風呂", 0, `${hm(m - 120)}〜${hm(m - 60)}`], ["布団に入る", 0, hm(m)]]) + `<p>お風呂は40〜42.5℃に10分くらい。寝つきが早くなったと報告されています。${/18|65/.test(v.yo) ? "寝る4時間前にカフェインを400mgとった研究では、睡眠が約51分短くなりました。少ない量でも眠れない人は、もっと早い時間までにしてください。" : ""}</p>`)(Math.round((u - (a + b) * 30 - 15) / 15) * 15); },
      note: "専門家18人が研究をもとに決めた、年齢ごとの目安です。大学の水泳選手では、試合前夜に長く眠った選手ほど200ヤード自由形が速い関連がありました。" },
    { key: "steps", name: "歩数チェック", desc: "健康のために、あと何歩歩くといいか", src: ["DhG_ZpUhnoW", "DghOapZBfPT"], refs: [R.paluch], kw: /歩数|ウォーキング|1万歩|歩く/,
      f: [["yo", "年齢", "", ["18〜59歳", "60歳以上"]], ["n", "いまの1日の歩数", "5000"]], run: v => {
        const n = calcNum33(v.n), [a, b] = v.yo === "60歳以上" ? [6000, 8000] : [8000, 10000]; if (!within(n, 0, 100000)) return "";
        return n >= a ? out("届いています", `${yen(a)}〜${yen(b)}歩あたりで、死亡リスクの低下は頭打ちになりました。今の生活を続けましょう。`) : out(`あと${yen(a - n)}歩`, `目安は1日${yen(a)}〜${yen(b)}歩です。まずは1日${yen(Math.min(a - n, 1000))}歩（約${Math.max(1, Math.round(Math.min(a - n, 1000) / 100))}分）だけ増やしてみましょう。`); },
      note: "15の集団・47,471人のまとめです。約5,800歩の人でも、いちばん歩かない人よりリスクが低い関連がありました。歩けば必ず長生きするという証明ではありません。" },
  ],
};
const CALCS = Object.entries(CALC_BY).flatMap(([g, xs]) => xs.map(c => (c.g = g, c)));
const calcsFor = q => { const s = low(q); return s.length < 2 ? [] : CALCS.filter(c => c.kw.test(s) || c.name.includes(q)); };
const calcChip = c => `<a class="chip tool" href="#calc-${c.key}">計算：${esc(c.name)}</a>`;
const refLink = ([t, d]) => `<a class="link" href="${/^http/.test(d) ? d : "https://doi.org/" + d}" target="_blank" rel="noopener">論文：${esc(t)}</a>`;

// Public links use the same #calc-* routes as the catalog. Access stays with mpPage.
const calcMenu69=(()=>{
  const short={
    rm:['1RM','最大重量','マックス ベンチプレス max 何キロ'],
    bench:['ダンベル','ベンチ換算','スミス レップ 片手 DB 換算'],
    plates:['プレート','片側の枚数','重量 交換 バー ウエイト'],
    load:['限界回数','1RMから','何回 負荷 重さ 重量 レップ'],
    sets:['セット数','週の合計','週あたり 部位 ボリューム'],
    time:['所要時間','休憩込み','時間 トレーニング 分'],
    ratio:['BIG3','体重比','ビッグ3 スクワット ベンチプレス デッドリフト 倍率']
  };
  const names={
    rm:['推定1RM','重さと回数から最大重量を推定'],
    bench:['ダンベル換算','片手の重さからベンチの1RM・10回を推定'],
    plates:['プレート計算','バーベルの片側に必要な枚数'],
    load:['限界回数','1RMから重さ別の回数を計算'],
    sets:['週のセット数','部位別に1週間の量を確認'],
    time:['筋トレの時間','セット数や休憩を含む所要時間'],
    ratio:['BIG3の体重比','挙げた重さは体重の何倍？']
  };
  const title=c=>[c.g,c.name,c.desc,...(short[c.key]||[]),...(names[c.key]||[])].join(' ').normalize('NFKC').toLowerCase();
  const back='<a class="calcBack69" href="#log">筋トレへ戻る</a>';
  function dock(live=false){
    const tools=CALC_BY['筋トレ'];
    const tag=mpUnlocked()?'':'<small>会員</small>';
    const header='<strong>筋トレの計算</strong>'+tag;
    const options=tools.map(c=>{
      const [name,hint]=short[c.key]||[c.name,''];
      return '<a href="#calc-'+c.key+'" aria-label="'+esc(c.name)+'"><b>'+esc(name)+'</b><small>'+esc(hint)+'</small></a>';
    }).join('')+'<a href="#calc" class="all69"><b>全'+CALCS.length+'種</b><small>一覧へ ›</small></a>';
    const nav='<nav class="dock69" aria-label="筋トレの計算ツール">'+options+'</nav>';
    return live?'<details class="during69"><summary>'+header+'</summary>'+nav+'</details>':
      '<section class="startCalc69"><div>'+header+'</div>'+nav+'</section>';
  }
  function catalog(){
    const groups=Object.entries(CALC_BY);
    const rows=groups.map(([g,xs])=>'<section class="calcGrp69" data-group69="'+esc(g)+'"><h2>'+esc(g)+' <small>'+xs.length+'</small></h2><div>'+
      xs.map(c=>'<a href="#calc-'+c.key+'" data-tool69="'+c.key+'"><b>'+esc(names[c.key]?.[0]||c.name)+'</b><small>'+esc(names[c.key]?.[1]||c.desc)+'</small></a>').join('')+'</div></section>').join('');
    const select='<select id="group69" aria-label="計算の分野"><option value="">全分野</option>'+groups.map(([g])=>'<option>'+esc(g)+'</option>').join('')+'</select>';
    openPage('計算ツール','全'+CALCS.length+'種。目的や使う器具名で絞り込めます。',
      '<div id="calcs69"><div class="find69"><input id="query69" type="search" aria-label="計算を検索" placeholder="例　回数、週" autocomplete="off">'+select+'</div>'+
      '<div class="count69"><span id="sum69" role="status"></span><button type="button" id="clear69" hidden>絞り込みを解除</button></div>'+rows+'</div>','calc',null,modeNow()==='gym'?['#log','筋トレへ戻る']:undefined);
    const box=$('calcs69'),q=$('query69'),sel=$('group69'),clear=$('clear69');
    const map=new Map(CALCS.map(c=>[c.key,title(c)]));
    function draw(){
      const words=q.value.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
      let count=0;
      box.querySelectorAll('[data-group69]').forEach(group=>{
        const omit=!!sel.value&&sel.value!==group.dataset.group69;
        const before=count;
        group.querySelectorAll('a').forEach(a=>{
          const text=map.get(a.dataset.tool69);
          a.hidden=omit||!words.every(word=>text.includes(word));
          if(!a.hidden)count++;
        });
        group.hidden=count===before;
        group.querySelector("h2 small").textContent=count-before;
      });
      clear.hidden=!words.length&&!sel.value;
      $('sum69').textContent=clear.hidden?'':count?count+'件':'該当する計算がありません';
    }
    q.oninput=sel.onchange=draw;
    clear.onclick=()=>{q.value=sel.value='';draw();q.focus()};
  }
  function switcher(c,f){
    const groups=Object.entries(CALC_BY).map(([g,xs])=>'<optgroup label="'+esc(g)+'">'+
      xs.filter(x=>x!==c).map(x=>'<option value="'+x.key+'">'+esc(x.name)+'</option>').join('')+'</optgroup>').join('');
    f.insertAdjacentHTML('beforebegin','<div class="switch69"><select id="switch69" aria-label="ほかの計算に切り替える"><option value="">計算を切り替える</option>'+groups+'</select>'+(c.g==='筋トレ'||draft()?back:'')+'</div>');
    const s=$('switch69');
    s.onchange=()=>{if(CALCS.some(x=>x.key===s.value))location.hash='calc-'+s.value};
  }
  return {dock,catalog,switcher};
})();
function openCalcs() { calcMenu69.catalog() }
// 体重・身長・年齢・性別は、どの計算や目標でも同じ数字を使い回す
const ME = ["kg", "cm", "age", "sex"];
function openCalc(c) {
  const mem = load("muscle-paper-calc", {}), my = mem[c.key] || {}, me = { ...(mem.me || {}), ...(mem.kcal2 && mem.kcal2.sex && !(mem.me && mem.me.sex) ? { sex: mem.kcal2.sex } : {}) };
  const val = k => esc((ME.includes(k) && me[k]) || my[k] || "");
  const field = ([k, l, ph, opts]) => { const id = `k-${c.key}-${k}`, cur = ME.includes(k) ? (me[k] || my[k] || "") : (my[k] || ""); return `<label for="${id}">${l}${opts ? `<select id="${id}" name="${k}">${opts.map(o => `<option${o === cur ? " selected" : ""}>${o}</option>`).join("")}</select>` : `<input id="${id}" name="${k}" inputmode="${/タイム|時刻/.test(l) ? "text" : "decimal"}" autocomplete="off" placeholder="${ph}" value="${val(k)}">`}</label>`; };
  const more = CALCS.filter(x => x.g === c.g && x !== c);
  openPage(c.name, c.desc, `<div class="sec"><form class="play" data-calc="${c.key}"><div class="fields">${c.f.map(field).join("")}</div>${c.key==="rm"?`<div class="btns">${["w:-2.5","w:2.5","r:-1","r:1"].map(k=>`<button type="button" class="chip" data-rmadj="${k}">${+k.slice(2)>0?"+":""}${k.slice(2)}${k[0]==="w"?"kg":"回"}</button>`).join("")}</div><p class="note">重さ・回数・余力をこの端末に保存。前回のセットを使うときは余力も見直してください。</p><button type="button" class="chip" data-lastbench>トレ記録から前回のベンチを入力</button>`:""}<div class="res" aria-live="polite"></div><p class="note">${c.note}</p>${c.src.length || c.refs.length ? `${eachNote}<div class="srcs"><b>もとにした研究</b>${c.src.map(id => BY_ID.get(id)).filter(Boolean).map(p => `<button class="link" type="button" data-open="${esc(p.id)}">投稿：${esc(p.title)}</button>`).join("")}${c.refs.map(refLink).join("")}</div>` : ""}</form></div>
    <div class="sec"><h2>${c.g}のほかの計算</h2><div class="wraps">${more.map(calcChip).join("")}</div></div>`, "calc-" + c.key, null, ["#calc", "計算ツール一覧へ"]);
  const f = $("v-page").querySelector("[data-calc]"), opt = c.opt || [];
  calcMenu69.switcher(c,f);
  if(c.key==="bench")pressUI67(f,my);
  if(c.key==="rm")f.insertAdjacentHTML("beforebegin",'<a class="btn b67link" href="#calc-bench">ダンベルとベンチを回数で換算　›</a>');
  const go = () => { const v = Object.fromEntries(new FormData(f)); f.querySelector(".res").innerHTML = c.run(v) || `<p class="note">${c.f.every(x => opt.includes(x[0]) || String(v[x[0]]).trim()) ? "入れた数字を確かめてください。" : "数字を入れると、ここに結果が出ます。"}</p>`; return v; };
  f.addEventListener("input", () => { const v = go(), m = load("muscle-paper-calc", {}); m[c.key] = v; m.me = { ...m.me }; ME.forEach(k => { if (v[k]) m.me[k] = v[k]; }); if (v.sex) m.kcal2 = { ...(m.kcal2 || {}), sex: v.sex }; keep("muscle-paper-calc", m); });
  f.addEventListener("submit", e => { e.preventDefault(); document.activeElement.blur(); }); go();
  strength34(f,c.key);
}

function rmValues34(v) {
  const w=calcNum33(v.w),r=calcNum33(v.r),q=calcNum33(v.rir??0);
  if (!within(w,0.01,600) || !Number.isInteger(r) || !within(r,1,12) || !Number.isInteger(q) || !within(q,0,4)) return null;
  const n=r+q,m=rmFrom(w,r,q);
  return {w,r,q,n,m};
}
function rmResult34(v) {
  const x=rmValues34(v);
  if (!x) return "";
  const {w,r,q,n,m}=x, p=pctOf(n), a=BENCHT.findIndex(t=>t[1]>=n);
  const why=n===1?'1回が限界なら、その重さをそのまま使います。':
    BENCHT.slice(a-1,a+1).map(t=>`${t[0]}%で${t[1]}回`).join("、")+"の間を直線で補いました。";
  return out(`約${+m.toFixed(1)}kg`,`${w}kg × ${r}回${q?` ＋ あと${q}回`:""}で${n}回が限界と仮定。ベンチプレスの推定値です。${n>10?"合計11回以上は誤差が大きくなります。":""}`)
    + `<details class="term"><summary>なぜこの重さ？</summary><p>${why}</p><p>限界${n}回は1RMの約${(100*p).toFixed(2)}%。${w}kg ÷ ${p.toFixed(4)} ≈ ${+m.toFixed(1)}kg（計算は丸める前の値）。小数点以下の精度はありません。</p>${rmRangeText(w,r,q)}</details>`
    + `<p class="note">実際に挙がる保証はありません。いきなりこの重さに挑戦しないでください。</p>`
    + bars([90,80,70,60,50].map(t=>[`${t}%の目安`,t,`${+(m*t/100).toFixed(1)}kg`]));
}
// 既存の記録・目標と分けて、この端末に明示的に残した試算だけを扱う。
function strength34(f,key) {
  if(!["rm","plates"].includes(key))return;
  const el=document.createElement("div");
  f.querySelector(".res").after(el);
  const input=(k,l,p,v="")=>`<label>${l}<input data-s34="${k}" inputmode="decimal" autocomplete="off" placeholder="${p}" value="${v}"></label>`;
  const btn=(k,l)=>`<button class="chip" type="button" data-t34="${k}">${l}</button>`;
  const pick=(k,l,x,d)=>`<label>${l}<select data-s34="${k}">${x.map(([v,t])=>`<option value="${v}"${v===d?" selected":""}>${t}</option>`).join("")}</select></label>`;
  const q=s=>el.querySelector(s), get=k=>q(`[data-s34="${k}"]`), read=k=>calcNum33(get(k).value);
  const str=n=>String(+n.toFixed(3)),diff=x=>(x>0?"+":"")+str(x);
  const v=()=>Object.fromEntries(new FormData(f)),emit=()=>f.elements.w.dispatchEvent(new Event("input",{bubbles:true}));
  const transfer=w=>within(w,10,500)?`<a class="link" data-bar34="${w}" href="#calc-plates">${str(w)}kgをプレート計算へ</a>`:"";
  const msg=t=>q("[data-msg34]").textContent=t;
  if(key==="plates")return rack34({el,f,input,btn,get,read,q,str,diff,msg,emit});
  const K="mp-estimates-34",readHistory=()=>{
    const a=load(K,[]);
    return Array.isArray(a)?a.filter(t=>t&&[t.w,t.r,t.rir].every(Number.isFinite)&&rmValues34(t)&&Number.isInteger(t.d)&&within(t.d,18000,40000)).slice(0,16):[];
  };
  const show=t=>`${dstr(t.d)}　${t.w}kg × ${t.r}回${+t.rir?`＋余力${t.rir}`:""}`;
  const label=t=>`${show(t)} → 約${+rmValues34(t).m.toFixed(1)}kg`;
  const steps=[.5,1,1.25,2,2.5,5,10].map(x=>[x,`${x}kg刻み`]);
  el.innerHTML=`<p class="note" data-error34></p>
    <details class="term"><summary>次のセットを組む・早見表</summary>
    <div class="fields two">${pick("step","使える重量の間隔",steps,2.5)}${pick("round","端数の扱い",[["down","超えない重さ"],["near","最も近い重さ"]],"down")}</div>
    <div class="fields two">${input("pct","強度（1〜100%）","80",80)}${input("sets","セット数（1〜30）","3",3)}</div>
    <div data-load34 aria-live="polite"></div>
    <div class="fields two">${input("rep","次の回数（1〜12）","5",5)}${pick("margin","何回残す？",[0,1,2,3,4].map(x=>[x,`${x}回`]),2)}</div>
    <div data-target34></div>
    <details><summary>1〜12回の限界重量表</summary><div data-table34></div></details>
    </details>
    <details class="term"><summary>目標1RMまでの差・手持ちの重量で何回？</summary>
    <div class="fields two">${input("aim","目標1RM（kg）","130")}${input("bar","使いたい重量（kg）","100")}</div><div data-goal34 aria-live="polite"></div></details>
    <details class="term"><summary>履歴を比較・トレ記録から選ぶ</summary>
    <p class="note">この端末に直近16件まで。トレ記録には追加しません。</p>
    <div class="btns">${btn("save","試算を残す")}${btn("logs","ベンチ記録を選ぶ")}</div><div data-log34></div>
    <div data-history34></div><div data-compare34></div></details>
    <p class="note" role="status" data-msg34></p>`;
  let hist=readHistory(),ix=0,rows=[];
  function history(){
    q("[data-history34]").innerHTML=hist.length?pick("history","比較する試算",hist.map((t,i)=>[i,label(t)]),ix)
      +`<div class="btns">${btn("restore","呼び出す")}${btn("erase","選んだ1件を削除")}</div>`:"";
  }
  function draw(){
    const t=v(),x=rmValues34(t);
    q("[data-error34]").textContent=(t.w&&!within(calcNum33(t.w),.01,600))?"重さは0.01〜600kg。単位や回数は付けずに入力してください。":t.r&&(!Number.isInteger(calcNum33(t.r))||!within(calcNum33(t.r),1,12))?"回数は1〜12の整数です。小数や13回以上は推定できません。":"";
    for(const k of ["load","target","table","goal","compare"])q(`[data-${k}34]`).textContent="";
    if(!x)return;
    const {m,n}=x,step=read("step"),round=z=>+(Math.max(0,get("round").value==="near"?Math.round(z/step):Math.floor(z/step+1e-9))*step).toFixed(3);
    const pct=read("pct"),rep=read("rep"),sets=read("sets"),margin=read("margin");
    const weight=z=>round(z)>0?`<b>${round(z)}kg</b>（丸め前 約${+z.toFixed(2)}kg、実際は推定値の${(round(z)*100/m).toFixed(1)}%） ${transfer(round(z))}`:"指定した間隔より軽いため、刻みを小さくしてください。";
    q("[data-load34]").innerHTML=within(pct,1,100)?`<p>${pct}%なら ${weight(m*pct/100)}</p>`:"強度は1～100%で入力してください。";
    const target=m*pctOf(rep+margin),valid=within(rep,1,12)&&Number.isInteger(rep);
    q("[data-target34]").innerHTML=valid?`<p>${rep}回＋残り${margin}回なら ${weight(target)}</p>`+
      (rep+margin>10?"<p>11回以上の換算は誤差が大きくなります。</p>":"")+
      (!Number.isInteger(sets)||!within(sets,1,30)?"セット数は1〜30の整数です。":round(target)>0?`<p>同じ重さで${sets}セットなら${rep*sets}回、総重量 <b>${str(round(target)*rep*sets)}kg</b>。実際の余力はセットごとに変わります。</p>`:""):"次の回数は1〜12の整数です。";
    q("[data-table34]").innerHTML=`<table class="btable"><caption>ベンチの目安・余力なし</caption><thead><tr><th>回</th><th>%</th><th>計算値</th><th>設定</th></tr></thead><tbody>${Array.from({length:12},(_,i)=>{
      const p=pctOf(i+1),z=m*p;return `<tr${i+1===n?' class="now"':""}><th scope="row">${i+1}</th><td>${(p*100).toFixed(1)}</td><td>${+z.toFixed(1)}kg</td><td>${round(z)||"–"}${round(z)?"kg":""}</td></tr>`;
    }).join("")}</tbody></table><p class="note">11〜12回は特に誤差が大きい範囲です。</p>`;
    const aim=read("aim"),bar=read("bar");
    const r=Array.from({length:12},(_,i)=>i+1).filter(i=>bar<=m*pctOf(i)+1e-7).pop();
    q("[data-goal34]").innerHTML=(get("aim").value?within(aim,1,600)?`<p>目標と推定値の差 <b>${diff(+(aim-m).toFixed(1))}kg</b>。目標1RMなら同じ限界${n}回に相当するのは約${+(aim*pctOf(n)).toFixed(1)}kgです。</p>`:"目標は1〜600kgです。":"")+
      (get("bar").value?within(bar,1,600)?`<p>${bar}kgは推定1RMの${(bar*100/m).toFixed(1)}%。${r?`表では限界約${r}回${r===12?"以上（12回までの表）":""}。`:"推定1RMを超えるため、回数は表示しません。"}</p>`:"重量は1〜600kgです。":"");
    if(hist[ix]){
      const old=rmValues34(hist[ix]).m;
      q("[data-compare34]").textContent=`選んだ推定値との差 ${diff(+(m-old).toFixed(1))}kg（${diff(+((m/old-1)*100).toFixed(1))}%）。挙げ方や余力の見積もりが同じときの参考です。`;
    }
  }
const benchSets=()=>logs().filter(l=>l.d<=today()&&l.k==="g").reverse().flatMap(l=>(l.x||[]).filter(a=>a[0]==="ベンチプレス").reverse().flatMap(a=>real(a[1]).reverse().map(([w,r])=>({w,r,d:l.d,rir:0})))).filter(rmValues34).slice(0,12);
  // 従来のショートカットもこの画面では一覧と同じセットを使う。
  f.addEventListener("click",e=>{
    const b=e.target.closest("[data-lastbench],[data-rmadj]");if(!b)return;
    e.stopPropagation();
    if(b.hasAttribute("data-lastbench")){
      const t=benchSets()[0];if(!t){b.textContent="前回の対象記録がありません";return;}
      fill(t);b.textContent=dstr(t.d)+"の直近の対象セットを反映。余力は0回に戻しました。";
      return;
    }
    const [k,n]=b.dataset.rmadj.split(":"),field=f.elements[k];
    const x=field.value.trim()?calcNum33(field.value):0;
    if(!Number.isFinite(x)||k==="r"&&!Number.isInteger(x)){field.focus();return;}
    field.value=+Math.max(k==="w"?2.5:1,Math.min(k==="w"?600:12,x+Number(n))).toFixed(2);emit();
  });
  function fill(t){
    if(!t)return;
    f.elements.w.value=t.w;f.elements.r.value=t.r;f.elements.rir.value=t.rir||0;emit();
  }
  el.addEventListener("click",e=>{
    const z=e.target.closest("[data-bar34]");
    if(z){const o=load("muscle-paper-calc",{});o.plates={...o.plates,w:z.dataset.bar34};
      if(!keep("muscle-paper-calc",o)){e.preventDefault();msg("重量を引き継げません。プレート計算で入力してください。");}return;}
    const k=e.target.closest("[data-t34]")?.dataset.t34;
    if(!k)return;
    if(k==="logs"){
      rows=benchSets();
      q("[data-log34]").innerHTML=rows.length?pick("log","直近の本番セット（余力は入力し直してください）",rows.map((t,i)=>[i,show(t)]),0)+btn("read","この記録で試す"):"12回以内のベンチプレス本番記録がありません。";
    }else if(k==="read")fill(rows[read("log")]);
    else if(k==="restore")fill(hist[ix]);
    else if(k==="save"||k==="erase"){
      const x=rmValues34(v());
      if(k==="save"&&!x)return msg("まず重さと回数を確認してください。");
      const last=k==="save"?{d:today(),w:x.w,r:x.r,rir:x.q}:null;
      const next=last?[last,...hist.filter(t=>!["d","w","r","rir"].every(p=>last[p]===t[p]))].slice(0,16):hist.filter((_,i)=>i!==ix);
      if(!keep(K,next))return msg("保存できません。端末の空き容量を確認してください。");
      hist=next;ix=0;history();draw();msg(last?"この端末に試算を保存しました。":"選択した試算を削除しました。");
    }
  });
  f.addEventListener("input",e=>{if(e.target.dataset.s34==="history")ix=read("history");msg("");draw();});
  history();draw();
}
// 片側の利用可能枚数から、同じ合計なら枚数が最少の組み合わせを残す。単位は0.25kg。
function rackOptions34(weights,stock){
  let dp=new Map([[0,{n:0,a:weights.map(()=>0)}]]);
  weights.forEach((w,i)=>{
    const u=Math.round(w*4);
    for(const [s,x] of [...dp]){
      for(let j=1;j<=stock[i]&&s+u*j<=1000;j++){
        const y=dp.get(s+u*j);
        if(y&&y.n<=x.n+j)continue;
        const a=x.a.slice();a[i]=j;dp.set(s+u*j,{n:x.n+j,a});
      }
    }
  });
  return dp;
}
function rack34({el,f,input,btn,get,read,q,str,diff,msg,emit}){
  const weights=[25,20,15,10,5,2.5,1.25,1,.5,.25],K="mp-rack-34";
  const o=load(K,null),valid=a=>Array.isArray(a)&&a.length===weights.length&&a.every(n=>Number.isInteger(n)&&within(n,0,20));
  const saved=valid(o?.stock)&&within(+o.bar,1,60)&&within(+o.clips,0,10);
  const init=saved?o.stock:[0,4,1,1,1,1,1,0,0,0];
  el.innerHTML=`<details class="term"><summary>うちのジムの枚数で計算・付け替え</summary>
    <p>上の標準計算とは別に、ここでは手元の器具だけで組みます。目標重量は上と共通です。</p>
    <div class="fields two">${input("rod","バー（kg）","20",saved?+o.bar:parseInt(f.elements.bar.value,10))}${input("clips","カラー片側（kg）","0",saved?+o.clips:0)}</div>
    <details><summary>使えるプレート・片側の枚数</summary>
    <p class="note">初期値は例です。左右で同じ枚数を用意できる分のみ。ない重さは0枚、各20枚まで。</p>
    <div class="fields two">${weights.map((w,i)=>input(`n${i}`,`${w}kgの枚数`,"0",init[i])).join("")}</div>
    <div class="btns">${btn("clear","枚数をすべて0に")}${btn("store","器具をこの端末に保存")}</div></details>
    <p data-stock34></p>
    <div data-rack34 aria-live="polite"></div>
    <details><summary>今付いている枚数から合計・変更点を出す</summary>
    <p class="note">左右同じ組み合わせで片側だけ入力。空欄は0枚です。</p>
    <div class="fields two">${weights.map((w,i)=>input(`h${i}`,`${w}kgの枚数`,"0")).join("")}</div>
    <div data-now34></div>${btn("setbar","今の合計を目標欄に転記")}</details>
    <p class="note" role="status" data-msg34></p></details>`;
  let cache="",dp=null,cur=0;
  const counts=k=>weights.map((_,i)=>get(k+i).value.trim()?read(k+i):0);
  const describe=a=>a.map((n,i)=>n?`${weights[i]}kg×${n}枚`:"").filter(Boolean).join("・")||"なし";
  function draw(){
    const bar=read("rod"),clips=read("clips"),base=bar+2*clips,stock=counts("n"),now=counts("h"),target=calcNum33(f.elements.w.value);
    const out=q("[data-rack34]"),here=q("[data-now34]"),info=q("[data-stock34]");
    cur=0;out.innerHTML=here.innerHTML=info.textContent="";
    if(!valid(stock)||!within(bar,1,60)||!within(clips,0,10)){
      info.textContent="バー1〜60kg、カラー片側0〜10kg、枚数は0〜20の整数です。";return;
    }
    if(stock.join()!==cache){cache=stock.join();dp=rackOptions34(weights,stock);}
    const total=xs=>base+2*weights.reduce((sum,x,i)=>sum+x*xs[i],0);
    info.textContent=`器具の範囲 ${str(base)}〜${str(total(stock))}kg。片側の在庫は${describe(stock)}。`;
    const keys=[...dp.keys()].sort((a,b)=>a-b),kg=t=>base+t/2;
    const below=keys.filter(j=>kg(j)<=target+1e-8).pop(),above=keys.find(j=>kg(j)>target+1e-8);
    let aim;
    if(within(target,1,500)){
      if(below!==undefined){
        aim=dp.get(below).a;
        out.innerHTML=`<p><b>${str(kg(below))}kg</b> ${Math.abs(kg(below)-target)<1e-8?"ちょうど":`（目標を超えず${str(target-kg(below))}kg下）`}<br>片側 ${describe(aim)}</p>`;
      }else out.textContent="バーとカラーだけで目標を超えます。";
      if(above!==undefined&&kg(above)<=500)out.innerHTML+=`<p class="note">次に重い組み合わせは${str(kg(above))}kg。片側 ${describe(dp.get(above).a)}</p>`;
    }else out.textContent="上の目標の重さを1〜500kgで入力してください。";
    if(!valid(now))return void(here.textContent="今の枚数は0〜20の整数で入力してください。");
    cur=total(now);here.innerHTML=`<p>今の合計 <b>${str(cur)}kg</b></p>`;
    if(now.some((x,i)=>x>stock[i]))here.innerHTML+="<p>在庫を超えています。使える枚数を確認してください。</p>";
    else if(aim){
      const take=now.map((x,i)=>Math.max(0,x-aim[i])),put=now.map((x,i)=>Math.max(0,aim[i]-x));
      here.innerHTML+=`<p>${str(total(aim))}kgへ（左右合計 ${diff(total(aim)-cur)}kg）<br>片側で減らす分 ${describe(take)}<br>片側で足す分 ${describe(put)}</p><p class="note">枚数の差です。左右の釣り合いと固定を確認してください。</p>`;
    }
  }
  f.addEventListener("input",e=>{if(e.target===f.elements.bar)get("rod").value=parseInt(e.target.value,10);msg("");draw();});
  el.addEventListener("click",e=>{
    const k=e.target.closest("[data-t34]")?.dataset.t34;
    if(k==="clear"){weights.forEach((_,i)=>get("n"+i).value="0");draw();msg("入力欄のみ0にしました。保存済みの設定はそのままです。");}
    if(k==="setbar"){
      if(!within(cur,1,500))return msg("転記できる重さは1〜500kgです。");
      f.elements.w.value=str(cur);emit();
    }
    if(k==="store"){
      const stock=counts("n"),bar=read("rod"),clips=read("clips");
      if(!valid(stock)||!within(bar,1,60)||!within(clips,0,10))return msg("器具の重さと枚数を確認してください。");
      msg(keep(K,{stock,bar,clips})?"器具の設定をこの端末に保存しました。":"保存できませんでした。");
    }
  });
  draw();
  setupPlate56({f,el,weights,read,counts,valid});
}

// セット間の付け替え順。通常の計算ページ・会員確認を通った場合だけ開く。
function plate56Open(){
  const box=document.getElementById('plate56');
  if(!box||location.hash!=='#calc-plates'||typeof mpUnlocked!=='function'||!mpUnlocked())return false;
  box.open=true;box.scrollIntoView({block:'start'});return true;
}
function setupPlate56({f,el,weights,read,counts,valid}){
  if(typeof mpUnlocked!=='function'||!mpUnlocked())return;
  const box=document.createElement('details'),rack=el.querySelector('details');
  box.id='plate56';box.className='term';
  const by=k=>box.querySelector('#p56'+k);
  const btn=(k,s,c='',attr='')=>'<button type="button" class="'+c+'" data-p56="'+k+'" '+attr+'>'+esc(s)+'</button>';
  const g=n=>String(n/1000),text=n=>g(n)+'kg';
  const prefix=(a,b)=>{let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;return i};
  const edits=(a,b)=>a.length+b.length-2*prefix(a,b);
  const print=a=>{
    const groups=[];for(const w of a){if(groups.at(-1)?.w===w)groups.at(-1).n++;else groups.push({w,n:1})}
    return groups.map(({w,n})=>w+'kg'+(n>1?' × '+n:'')).join(' → ')||'なし';
  };
  const grams=x=>{
    const v=calcNum33(x);
    return Number.isFinite(v)&&Math.abs(v*1000-Math.round(v*1000))<1e-7?Math.round(v*1000):NaN;
  };
  const fmt=a=>a.map(g).join(' → ');
  let output=null,index=0,compare=false,source=null;
  box.innerHTML=`<summary>セット別のプレート交換ナビ<small>前の重量から残せるプレートと、外す順・足す順</small></summary>
   <div id="p56Body">
    <div id="p56Controls">
     <label>セット順に総重量を入力（kg）<textarea id="p56List" rows="2" maxlength="240" placeholder="例　60 80 90 80 60" autocomplete="off"></textarea></label>
     <small>空白・改行・矢印で区切り、最大20セット。80×3 は80kgを3セットです。</small>
     <div class="row56">${btn('example','5セットの例')}${btn('add','目標欄から追加')}</div>
     <details id="p56History"><summary>以前のトレ記録を使う</summary><div id="p56Logs"></div></details>
     <div class="gear56"><div id="p56Description"></div>${btn('gear','器具・枚数を変更')}</div>
     <details id="p56Limits"><summary>丸め方・台の制限・開始時の枚数</summary>
      <label>目標どおり組めないとき<select id="p56Mode"><option value="down">超えない重さ</option><option value="near">近い方（同差は軽い方）</option><option value="exact">ぴったりだけ</option></select></label>
      <label>片側に載せる上限枚数（1〜30枚）<input id="p56Limit" value="12" maxlength="2" inputmode="numeric" autocomplete="off"></label>
      <label class="check56"><input type="checkbox" id="p56Use">「今付いている枚数」から開始</label>
      <small id="p56Initial"></small>
      <label class="check56"><input type="checkbox" id="p56Clear">最後にプレートを全部外す</label>
      <small>枚数の上限は自分で指定します。厚み・バーの長さ・器具の耐荷重は判定できません。</small>
     </details>
     ${btn('go','付け替え順を計算','main56')}
     <small>枚数の初期値は例です。手元の左右の枚数をご確認ください。トレ記録は変更しません。</small>
    </div>
    <div id="p56Msg" role="status"></div>
    <div id="p56Result" hidden></div>
   </div>`;
  f.querySelector('.fields').after(box);
  const back=document.createElement('button');
  back.type='button';back.id='p56Return';back.hidden=true;back.textContent='セット別の交換ナビへ戻る';
  rack.append(back);
  back.onclick=()=>{if(guard()){rack.open=false;back.hidden=true;gear();box.open=true;top()}};
  const top=()=>box.scrollIntoView({block:'start'});
  const status=s=>{by('Msg').textContent=s};
  const guard=()=>{
    if(mpUnlocked()&&box.isConnected)return true;
    output=null;source=null;box.remove();back.remove();return false;
  };
  function config(){
    const stock=counts('n'),current=counts('h'),bar=grams(read('rod')),clips=grams(read('clips')),limit=readLimit();
    if(!valid(stock)||!within(bar,1000,60000)||!within(clips,0,10000))throw Error('器具欄でバーとカラーを小数第3位まで、片側の枚数を0〜20枚に設定してください。');
    if(!Number.isInteger(limit)||!within(limit,1,30))throw Error('片側に載せる上限は1〜30枚の整数です。');
    if(by('Use').checked&&(!valid(current)||current.some((n,i)=>n>stock[i])||current.reduce((a,b)=>a+b,0)>limit))
      throw Error('今の枚数が在庫または台の上限を超えています。器具・枚数を見直してください。');
    const start=by('Use').checked?weights.flatMap((w,i)=>Array(current[i]).fill(w)):[];
    return {stock,bar,clips,limit,start};
  }
  function readLimit(){return calcNum33(by('Limit').value)}
  function gear(){
    const info=by('Description');
    try{
      const {stock,bar,clips,limit,start}=config();
      const names=weights.map((w,i)=>stock[i]?w+'×'+stock[i]:'').filter(Boolean);
      info.innerHTML='<b>バー '+text(bar)+' ／ カラー片側 '+text(clips)+'</b><small>片側の在庫（kg×枚）　'+(names.join(' ・ ')||'なし')+'<br>片側上限 '+limit+'枚</small>';
      by('Initial').textContent=by('Use').checked?'内側から '+print(start)+'。違う順番なら開始時の枚数を使わず、空のバーから計算します。':'オフのときはプレートなしから開始します。';
    }catch(e){info.textContent=e.message;by('Initial').textContent=e.message}
  }
  function logs56(){
    if(!guard())return;
    const xs=[];
    for(const l of logs().filter(l=>l.d<=today()&&l.k==='g').sort((a,b)=>b.d-a.d)){
      for(const [name,sets] of l.x||[]){
        if(!['ベンチプレス','スクワット','バーベルスクワット','デッドリフト'].includes(name)||!Array.isArray(sets))continue;
        const w=real(sets).map(a=>grams(a[0])).filter(x=>within(x,1000,500000));
        if(w.length&&w.length<=20)xs.push({name,w,d:l.d});
        if(xs.length===8)break;
      }
      if(xs.length===8)break;
    }
    source=xs;
    by('Logs').innerHTML=xs.length?'<small>最近のベンチ・スクワット・デッドリフトから1〜500kgの重量を使用。アップ・回数・余力は転記しません。</small>'+xs.map((r,i)=>btn('log:'+i,dstr(r.d)+'　'+r.name+'　'+fmt(r.w)+'kg')).join(''):'<small>最近の対象記録がありません。最大20セットのベンチ・スクワット・デッドリフトが対象です。</small>';
  }
  function parse(){
    const raw=by('List').value.normalize('NFKC').trim().replace(/\s*([×xX*])\s*/g,'×').replace(/(\d)\s*kg(?=\s|×|→|->|,|、|\/|$)/gi,'$1');
    if(!raw)throw Error('重さを順番に入力するか、「5セットの例」を試してください。');
    const out=[];
    for(const part of raw.split(/(?:->|[\s、→,\/])+/).filter(Boolean)){
      const m=part.match(/^([0-9]+(?:\.[0-9]{1,3})?)(?:×([1-9]\d?))?$/),n=m?grams(m[1]):NaN;
      if(!within(n,1000,500000))throw Error('重さは1〜500kgを小数第3位まで。例　60 80×2 70');
      const repeats=Number(m[2]||1);if(out.length+repeats>20)throw Error('繰り返しを含めて20セットまでです。');
      for(let j=0;j<repeats;j++)out.push(n);
    }
    if(!out.length)throw Error('重さを入力してください。');
    return out;
  }
  // 重量はgで扱う。左右で同じ組み方のため、片側250gを1単位として到達重量を探索する。
  function solve(targets,bar,clips,stock,start,limit,kind,returnEmpty){
    const base=bar+2*clips,max=Math.floor((500000-base)/500);
    const units=weights.map(w=>w*4),len=units.length;
    const table=Array.from({length:len+1},()=>new Int16Array(max+1).fill(999));
    table[len][0]=0;
    for(let i=len-1;i>=0;i--){
      const w=units[i];
      for(let s=0;s<=max;s++){
        for(let n=0;n<=Math.min(stock[i],limit)&&n*w<=s;n++){
          table[i][s]=Math.min(table[i][s],n+table[i+1][s-n*w]);
        }
      }
    }
    const slots=[];
    for(let t=0;t<=max;t++)if(table[0][t]<=limit)slots.push(t);
    const kg=t=>base+500*t;
    const choices=targets.map((goal,i)=>{
      const lo=slots.filter(t=>kg(t)<=goal).at(-1),hi=slots.find(t=>kg(t)>=goal);
      const near=lo===undefined?hi:hi===undefined||goal-kg(lo)<=kg(hi)-goal?lo:hi;
      const hit=kind==='near'?near:lo;
      if(goal<base||hit===undefined||kind==='exact'&&kg(hit)!==goal){
        const examples=[lo,hi].filter(t=>t!==undefined).map(t=>g(kg(t))+'kg').join(' ／ ');
        throw new Error((i+1)+'セット目の '+g(goal)+'kg は'+(goal<base?'バーとカラーの合計より軽いため':'この枚数では')+'作れません。近い重量は '+examples+' です。');
      }
      return {goal,unit:hit,actual:kg(hit),lo:lo===undefined?null:kg(lo),hi:hi===undefined?null:kg(hi)};
    });
    // 各重量の最少枚数の案は必ず含める。他の候補も重い順に組んで内側の共通部分を比較する。
    const cache=new Map(),bound=112;
    let clipped=false;
    function candidates(unit){
      if(cache.has(unit))return cache.get(unit);
      const stacks=[],path=[];
      function visit(i,rest,room,first){
        if(rest===0){
          if(first||stacks[0].join()!==path.join())stacks.push(path.slice());
          return;
        }
        for(let n=Math.min(room,stock[i],Math.floor(rest/units[i]));n>=0;n--){
          const remain=rest-n*units[i];
          if(table[i+1][remain]>room-n)continue;
          for(let j=0;j<n;j++)path.push(weights[i]);
          visit(i+1,remain,room-n,first);path.length-=n;
          if(first&&stacks.length||stacks.length>bound)return;
        }
      }
      visit(0,unit,table[0][unit],true);visit(0,unit,limit,false);
      if(stacks.length>bound){clipped=true;stacks.length=bound}
      // 今の組み方が有効なら、候補数に関わらずそのまま残せるようにする。
      if(start.reduce((n,w)=>n+4*w,0)===unit&&!stacks.some(s=>s.join()===start.join()))stacks.push(start);
      cache.set(unit,stacks);return stacks;
    }
    // 同じ重量が連続する時は組み替えない。各段の最小累計と直前の候補を保存して末尾から復元。
    const stages=[];
    for(const step of choices){
      const prev=stages.at(-1);
      if(prev&&prev.unit===step.unit){step.pos=stages.length-1;continue}
      const stacks=candidates(step.unit);
      const old=prev?.nodes||[{stack:start,cost:0,volume:0}];
      const nodes=stacks.map(stack=>{
        let best=null;
        for(let j=0;j<old.length;j++){
          const item=old[j],cost=item.cost+edits(item.stack,stack),volume=item.volume+stack.length;
          if(!best||cost<best.cost||cost===best.cost&&volume<best.volume)best={stack,cost,volume,prior:j};
        }
        return best;
      });
      step.pos=stages.length;stages.push({unit:step.unit,nodes});
    }
    const last=stages.at(-1).nodes;
    let index=0,score=Infinity;
    last.forEach(({cost,stack},i)=>{const now=cost+(returnEmpty?stack.length:0);if(now<score){score=now;index=i}});
    for(let i=stages.length-1;i>=0;i--){
      const stage=stages[i];stage.stack=stage.nodes[index].stack;index=stage.nodes[index].prior;
    }
    const simple=choices.map(x=>stages[x.pos].nodes[0].stack),best=choices.map(x=>stages[x.pos].stack);
    if(returnEmpty){simple.push([]);best.push([]);choices.push({goal:base,actual:base,unload:true})}
    function line(configs){
      let before=start;
      return configs.map((stack,i)=>{
        const matched=prefix(before,stack),row={...choices[i],stack,before,stay:stack.slice(0,matched),take:before.slice(matched).reverse(),put:stack.slice(matched)};
        before=stack;return row;
      });
    }
    const least=line(simple),smart=line(best);
    const count=rows=>rows.reduce((n,r)=>n+r.take.length+r.put.length,0);
    return {least,smart,clipped,baseline:count(least),moves:count(smart),base,start};
  }
  function clear(s=''){
    output=null;by('Controls').hidden=false;by('Result').hidden=true;by('Result').replaceChildren();
    status(s);gear();
  }
  function insert(weights,replace=false){
    if(by('List').value.trim()&&replace&&!confirm('今の重量列を入れ替えますか？ トレ記録は変わりません。'))return;
    const value=replace?fmt(weights):[by('List').value.trim(),fmt(weights)].filter(Boolean).join(' ');
    if(value.length>240)return status('入力は240文字以内にしてください。');
    by('List').value=value;by('History').open=false;clear();
  }
  function run(){
    try{
      const {bar,clips,stock,limit,start}=config();
      output=solve(parse(),bar,clips,stock,start,limit,by('Mode').value,by('Clear').checked);
      index=0;compare=false;status('');display();
    }catch(e){clear(e.message);by('Msg').scrollIntoView({block:'center'})}
  }
  function display(){
    const {smart,least,clipped,baseline,moves,start,base}=output,rows=compare?least:smart;
    const item=rows[index],count=rows.filter(x=>!x.unload).length;
    const side=a=>a.reduce((n,w)=>n+w*1000,0);
    const startKg=base+2*side(item.before);
    const before=(a,b)=>a===b?'目標どおり':(a>b?'目標より ＋':'目標より −')+text(Math.abs(a-b));
    const nearby=item.actual!==item.goal?'<small>近い候補　'+[item.lo,item.hi].filter(w=>w!==null).map(text).join(' ／ ')+'</small>':'';
    const hint=clipped?'組み合わせが多いため、各重量112案と開始時の組み方までで比較しました。最少とは限りません。':'各重量の組み合わせを重い順に並べ、全セットの付け外しが少ない経路を計算しました。';
    const countLine=compare?'片側 '+baseline+'枚分':moves<baseline?'個別の例より片側 '+(baseline-moves)+'枚分少ない':'片側 '+moves+'枚分 ・ 個別の例と同数';
    const names=rows.map((r,i)=>'<option value="'+i+'"'+(index===i?' selected':'')+'>'+(r.unload?'片付け':(i+1)+'セット目')+'　'+text(r.actual)+(r.actual===r.goal?'':'（目標 '+text(r.goal)+'）')+'</option>').join('');
    const stacks=[...new Set(weights)].map(w=>[w,Math.max(...[start,...rows.map(r=>r.stack)].map(a=>a.filter(x=>x===w).length))]).filter(([,n])=>n);
    const action=(title,a,c)=>'<div class="step56 '+c+'"><b>'+title+'</b><span>'+print(a)+'</span></div>';
    const graph=item.stack.length?`<div class="stack56" aria-label="片側の内側から外側へ ${print(item.stack)}"><b>内</b>${item.stack.map((w,i)=>'<i class="'+(i<item.stay.length?'fixed56':'new56')+'" style="height:'+Math.round(52+43*Math.sqrt(w/25))+'%">'+(item.stack.length>6?'':w)+'</i>').join('')}<b>外</b></div>`:'<p>プレートなし</p>';
    const changes=item.take.length+item.put.length;
    by('Controls').hidden=true;by('Result').hidden=false;
    by('Result').innerHTML=`
     <div class="switch56">${btn('smart','交換を少なく','',`aria-pressed="${!compare}"`)}${btn('least','各セット最少枚数','',`aria-pressed="${compare}"`)}</div>
     <small>${count}セット全体　${countLine}</small>
     <select id="p56Step" aria-label="表示するセット">${names}</select>
     <div class="hero56">
       <small>${item.unload?'片付け':(index+1)+' / '+count+' セット ・ 目標 '+text(item.goal)}</small>
       <strong>${text(startKg)} → ${text(item.actual)}</strong>
       <div>${item.unload?'プレートを全部外す':before(item.actual,item.goal)}　／　片側 ${text(side(item.stack))}</div>
       ${nearby}${graph}
       <small>内 → 外　${print(item.stack)}</small>
     </div>
     <b>片側の作業　${changes?'付け外し '+changes+'枚分':'付け替えなし'}</b>
     <div class="ops56">
       ${action('残す',item.stay,'left56')}${action('外す',item.take,'out56')}${action('足す',item.put,'in56')}
     </div>
     <small>外すのは外側から。足すのは表示順で、左右とも同じ構成です。カラーの着脱は枚数に含みません。</small>
     <div class="row56">${btn('prev','前へ','',index?'':'disabled')}${index<rows.length-1?btn('next',rows[index+1].unload?'片付けへ':'次 '+text(rows[index+1].actual)+' ›','main56'):btn('first','最初に戻る')}</div>
     <details id="p56Before"><summary>交換前の並びを確かめる</summary>
       <p>内 → 外　${print(item.before)}</p><small>交換前の片側 ${text(side(item.before))}。内側から同じ順に重なる分だけ残します。交換方法を切り替えたときも元の並びを確認してください。</small>
     </details>
     <details id="p56All"><summary>全セットの順番・用意する枚数</summary>
       <p>片側で最大　${stacks.map(([w,n])=>w+'kg × '+n).join(' ・ ')||'なし'}</p>
       <small>最初は内側から ${print(start)} ／ バーと両カラー計 ${text(base)}</small>
       ${rows.map((r,i)=>`<button type="button" data-p56="step:${i}" data-target56="${r.goal}" data-actual56="${r.actual}" data-stack56="${r.stack.join(',')}"><b>${r.unload?'片付け':(i+1)+'　'+text(r.goal)+' → '+text(r.actual)}</b><small>内側から　${print(r.stack)} ／ 交換 ${r.take.length+r.put.length}枚分</small></button>`).join('')}
       <p>片側の作業合計　交換優先 ${moves}枚分 ／ 各セットを最少枚数で組む例 ${baseline}枚分</p>
       <small>1枚を外して付け直すと2枚分です。${hint}</small>
     </details>
     ${clipped?'<small>候補が多いため一部の案で比較しました。詳細は全セットの順番へ。</small>':''}
     ${btn('edit','重量・器具を変更')}
     <small>開始時と前のセットが実物と一致することを確認してください。トレ記録には反映しません。</small>`;
    top();
  }
  box.addEventListener('toggle',()=>{if(box.open&&guard()&&!output)gear()});
  by('History').addEventListener('toggle',()=>{if(by('History').open)logs56()});
  box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.preventDefault()});
  box.addEventListener('input',e=>{
    e.stopPropagation();if(e.target===by('Step')||!guard())return;clear();
  });
  box.addEventListener('change',e=>{
    if(!guard())return;
    if(e.target===by('Step')&&output){index=+e.target.value;display()}
  });
  box.addEventListener('click',e=>{
    const b=e.target.closest('[data-p56]');if(!b||b.disabled||!guard())return;
    const [k,v]=b.dataset.p56.split(':');
    if(k==='go'){run();return}
    if(k==='log'&&source?.[+v]){insert(source[+v].w,true);return}
    if(k==='example'){insert([60000,80000,90000,80000,60000],true);return}
    if(k==='add'){
      const n=grams(f.elements.w.value);
      if(!within(n,1000,500000))return status('上の目標欄を1〜500kgで入力してください。');
      insert([n]);return
    }
    if(k==='gear'){
      rack.open=true;rack.querySelector('details').open=true;back.hidden=false;rack.scrollIntoView({block:'start'});return
    }
    if(!output)return;
    if(k==='edit'){clear();top();return}
    if(k==='smart'||k==='least')compare=k==='least';
    if(k==='prev')index--;
    if(k==='next')index++;
    if(k==='first')index=0;
    if(k==='step')index=+v;
    display();
  });
  const reset=()=>{
    if(!guard())return;
    clear(output?'器具が変わりました。もう一度計算してください。':'');
  };
  f.addEventListener('input',e=>{if(e.target!==f.elements.w)reset()});
  el.addEventListener('click',e=>{if(e.target.closest('[data-t34="clear"]'))reset()});
  gear();
}

// Same curve as the 1RM tool. Applying the bench curve to other equipment is an approximation.
function pressResult67(v){
 const db="ダンベル（片手の重さ）",bb="バーベル",sm="スミスマシン";
 const from=v.from,w=calcNum33(v.w),r=calcNum33(v.r),rir=calcNum33(v.rir),target=calcNum33(v.target);
 if(![bb,db,sm].includes(from))return "";
 const input=s=>'<p class="note">'+s+'</p>';
 if(!String(v.w??'').trim())return input(from===db?'左右同じダンベルの片方の重さを入力してください。':'バーを含む総重量を入力してください。');
 if(!within(w,1,400))return input('重さは1〜400kgの数字で入力してください。');
 if(![r,target].every(x=>Number.isInteger(x)&&within(x,1,12))||!Number.isInteger(rir)||!within(rir,0,4))return input('回数は1〜12回の整数、余力は0〜4回で入力してください。');
 const names=[bb,db,sm],indices=from===bb?[1,0,2]:from===sm?[0,2,1]:[0,1,2];
 const weight=[1,.83/2,1/1.03],mass=rmFrom(w,r,rir)/weight[names.indexOf(from)];
 const label=['ベンチ（バー込み）','ダンベル片手','スミス（総重量）'];
 const kg=x=>Number(x.toFixed(1))+'kg';
 const val=(i,n)=>mass*pctOf(n)*weight[i];
 const reps=[...new Set([1,r,target,10])];
 const note=rir?'（余力'+rir+'回、合計'+(r+rir)+'回で限界と仮定）':'（余力なしと仮定）';
 const ref=[81.5,70.3/2,74.6];
 const direct=r===10&&!rir;
 const study=direct?w/ref[names.indexOf(from)]*ref[indices[0]]:0;
 return `<div class="press67" id="press67">
   <div class="p67hero"><small>${from===db?'片手 ':''}${w}kg × ${r}回${note}</small>
    <b>${label[0]} ・ 推定1RM</b><strong id="b67RM">${kg(mass)}</strong>
    <span>${indices[0]===1?'ダンベル片手':'ベンチ'}で同じ${r}回　<b id="b67Same">${kg(val(indices[0],r))}</b></span>
   </div>
   <table><caption>各回数で限界とした場合の換算目安（kg）</caption>
    <thead><tr><th>回数</th><th>ベンチ<br>総重量</th><th>ダンベル<br>片手</th><th>スミス<br>総重量</th></tr></thead>
    <tbody>${reps.map(n=>'<tr data-reps67="'+n+'"'+(n===target?' class="pick67"':'')+'><th>'+n+'回</th>'+weight.map((_,i)=>'<td>'+Number(val(i,n).toFixed(1))+'</td>').join('')+'</tr>').join('')}</tbody>
   </table>
   <p>器具の違いを研究の平均比で置き換えた概算です。実際に挙がる重さや開始重量を保証するものではありません。${r+rir>10||target>10?'11回以上の推定は特に誤差が大きくなります。':''}</p>
   ${direct?`<p class="p67observed"><b>別の10回テストの平均比を使うと</b><br>${label[indices[0]]}で約${kg(study)} × 10回。上の表とは参加者と測定条件が違います。</p>`:''}
   <details><summary>計算の根拠と限界</summary><p>フラットベンチを想定。入力の回数に余力を足し、ベンチプレスの平均回数表を直線補間しました。${r+rir}回では1RMの約${+(100*pctOf(r+rir)).toFixed(1)}%です。</p>
    <p>男性12人の1RM測定をもとに、ダンベル両手の合計をバーベルの83%、スミスはバーベル重量÷1.03と仮定。各器具で同じ回数と負荷の関係を使っています。器具をまたいだ個人の換算式として検証されたものではありません。</p>
    <p>別の男性19人の10RM試験では、ベンチ81.5kg、ダンベル合計70.3kg、スミス74.6kgが平均でした。余力なしの10回を入れると、この平均比による別の試算も表示します。経験や可動域、スミスの補助機構で差が出ます。</p></details>
  </div>`;
}
function pressUI67(f,old){
 const field=k=>f.elements.namedItem(k),from=field('from'),w=field('w'),region=f.querySelector('.fields');
 function caption(){
  const text=from.value.startsWith('ダンベル')?'重さ（片手 kg）':'重さ（総重量 kg）';
  w.closest('label').firstChild.textContent=text;
  w.placeholder=from.value.startsWith('ダンベル')?'例 25':'例 60';
 }
 if(!Object.hasOwn(old,'r'))field('r').value=old.w?'1':'';
 if(!Object.hasOwn(old,'target'))field('target').value='10';
 field('r').inputMode=field('target').inputMode='numeric';
 region.insertAdjacentHTML('afterend','<div class="sample67"><button type="button" data-b67="demo">片手25kg × 10回の例</button><button type="button" data-b67="clear">クリア</button></div>');
 const refresh=()=>{caption();w.dispatchEvent(new Event('input',{bubbles:true}))};
 f.querySelector('[data-b67="demo"]').onclick=()=>{from.selectedIndex=0;w.value='25';field('r').value='10';field('rir').value='0';field('target').value='10';refresh()};
 f.querySelector('[data-b67="clear"]').onclick=()=>{w.value='';field('r').value='';field('rir').value='0';field('target').value='10';refresh();w.focus()};
 from.addEventListener('input',caption);caption();
}
