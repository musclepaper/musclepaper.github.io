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
    { key: "rm", name: "1RM（最大の重さ）", desc: "挙げた重さと回数から推定", src: [], refs: [R.reynolds, R.nuzzo], kw: /1rm|最大重量|max/,
      f: [["w", "挙げた重さ（kg）", "60"], ["r", "できた回数（1〜12回）", "8"]], run: v => {
        const w = calcNum33(v.w), r = calcNum33(v.r); if (!(w > 0 && w <= 600 && Number.isInteger(r) && within(r, 1, 12))) return "";
        const m = rmFrom(w, r, 0);
        return out(`約${Number(m.toFixed(1))}kg`, `${w}kg × ${r}回を限界と仮定。重量を推定強度${(pctOf(r)*100).toFixed(1)}%で割った目安です。この重さが実際に挙がる保証はありません。269研究・約7,000人のまとめにある、ベンチプレスの表の間を補って計算しています。小数点以下の精度はありません。${r > 10 ? "11回以上だと当たりにくいので、10回以内の重さで測るのがおすすめです。" : ""}`) + rmRangeText(w, r, 0) + bars([90, 80, 70, 60, 50].map(p => [`${p}%の重さ`, p, `${Math.round(m * p / 100 / 2.5) * 2.5}kg`])) + `<a class="link" href="#calc-plates">バーベルのプレートを計算する</a>`; },
      note: "18〜69歳の70人の研究では、5回できる重さからの推定がいちばん正確で、11回以上は式に向かないと報告されています。「参考幅」は、表のばらつき（標準偏差1つ分）からこのサイトで計算した幅で、外れる人もいます。ほかの種目では、ずれが大きくなることがあります。いきなりこの重さに挑戦せず、補助の人やセーフティを使ってください。" },
    { key: "plates", name: "バーベルのプレート計算", desc: "目標の重さにするのに、片側へ何kgをつけるか", src: [], refs: [], kw: /プレート|ぷれーと|片側.*何|バーベル.*(何枚|つけ)/,
      f: [["w", "目標の重さ（kg）", "80"], ["bar", "バーの重さ", "", ["20kg（ふつう）", "15kg（軽め）", "10kg（短いバー）"]]], run: v => {
        const w = calcNum33(v.w), bar = parseInt(v.bar, 10) || 20; if (!within(w, 1, 500)) return "";
        if (w < bar) return `<p>バーだけで${bar}kgあります。${bar}kg以上の重さを入れてください。</p>`;
        const r = calcPlates(w, bar), diff = Math.abs(r.actual - w) > 0.01;
        const compact = r.barDraw.length > 9 ? " style=\"gap:1px\"" : "";
        const one = ([c, h]) => `<i style="--c:${c};height:${h}%${r.barDraw.length > 9 ? ";width:5px" : ""}"></i>`, show = r.barDraw;
        const visual = `<div class="mybar barcalc" role="img" aria-label="合計${r.actual}キロのバーベル"><span${compact}>${show.slice().reverse().map(one).join("")}</span><b>${r.actual}kg</b><span${compact}>${show.map(one).join("")}</span></div>`;
        const detail = r.list.length ? r.list.map(([kg, n]) => `${kg}kg×${n}枚`).join("、") : "プレートなし（バーのみ）";
        const warm = [.5, .7, .85].map(p => { const x = calcPlates(Math.max(bar, Math.round(r.actual * p / 2.5) * 2.5), bar); return x.actual < r.actual ? [`${Math.round(p * 100)}%（${x.actual}kg）`, x.list.length ? x.list.map(([kg, n]) => `${kg}kg×${n}`).join("・") : "バーのみ"] : null; }).filter(Boolean);
        return out(`片側 ${r.side}kg`, `${diff ? `片側1.25kg・合計2.5kg刻みでいちばん近い <b>${r.actual}kg</b> で出しています。` : ""}片側に <b>${detail}</b> をつけます（バー${bar}kgこみ）。`) + visual + (warm.length ? `<table class="btable"><caption>アップの目安（片側のプレート）</caption><tbody>${warm.map(([l, v]) => `<tr><th scope="row">${l}</th><td>${v}</td></tr>`).join("")}</tbody></table>` : ""); },
      note: "競技用プレート（25・20・15・10・5・2.5・1.25kg）で、枚数が少なくなる組み合わせです。アップの割合は一例で、論文で決まった数字ではありません。カラー（留め具）の重さは入っていません。" },
    { key: "bench", name: "ダンベル⇔ベンチプレス換算", desc: "バーベル・ダンベル・スミスマシンの重さを換算", src: ["Dg33WElhhQE"], refs: [R.saeter, R.tillaar], kw: /ダンベル|だんべる|ベンチプレス|べんちぷれす|スミス/,
      f: [["from", "いまの種目", "", ["バーベル", "ダンベル（片手の重さ）", "スミスマシン"]], ["w", "その最大重量（kg）", "60"]], run: v => {
        const w = calcNum33(v.w); if (!within(w, 1, 400)) return "";
        const b = v.from === "バーベル" ? w : v.from === "スミスマシン" ? w * 1.03 : w * 2 / .83, xs = [["バーベル", b, 100], ["スミスマシン", b / 1.03, 97], ["ダンベル片手", b * .83 / 2, 41.5]];
        const o = v.from === "バーベル" ? xs[2] : xs[0];
        return out(`約${half(o[1])}kg`, `${o[0]}にすると、このくらいの重さです。`) + bars(xs.map(([n, k, p]) => [n, p, `${half(k)}kg`])) + `<p>ダンベルは両手を足しても、バーベルより17%軽くなります。</p>`; },
      note: "筋トレ経験のある若い男性12人が、3種目それぞれの1RMを測った研究の比率です。慣れている種目ほど重く挙がるので、最初は1割ほど軽くして試してください。胸の筋肉の働きは3種目でほぼ同じでした。" },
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

function openCalcs() {
  openPage("計算ツール", `論文の数字をもとにした${CALCS.length}種類の計算です。体重などを入れると、目安がすぐに出ます。`,
    Object.entries(CALC_BY).map(([g, xs]) => `<div class="sec"><h2>${g}</h2><div class="golist g2">${xs.map(c => `<a href="#calc-${c.key}"><b>${c.name}</b><small>${c.desc}</small></a>`).join("")}</div></div>`).join(""), "calc");
}
// 体重・身長・年齢・性別は、どの計算や目標でも同じ数字を使い回す
const ME = ["kg", "cm", "age", "sex"];
function openCalc(c) {
  const mem = load("muscle-paper-calc", {}), my = mem[c.key] || {}, me = { ...(mem.me || {}), ...(mem.kcal2 && mem.kcal2.sex && !(mem.me && mem.me.sex) ? { sex: mem.kcal2.sex } : {}) };
  const val = k => esc((ME.includes(k) && me[k]) || my[k] || "");
  const field = ([k, l, ph, opts]) => { const id = `k-${c.key}-${k}`, cur = ME.includes(k) ? (me[k] || my[k] || "") : (my[k] || ""); return `<label for="${id}">${l}${opts ? `<select id="${id}" name="${k}">${opts.map(o => `<option${o === cur ? " selected" : ""}>${o}</option>`).join("")}</select>` : `<input id="${id}" name="${k}" inputmode="${/タイム|時刻/.test(l) ? "text" : "decimal"}" autocomplete="off" placeholder="${ph}" value="${val(k)}">`}</label>`; };
  const more = CALCS.filter(x => x.g === c.g && x !== c);
  openPage(c.name, c.desc, `<div class="sec"><form class="play" data-calc="${c.key}"><div class="fields">${c.f.map(field).join("")}</div>${c.key==="rm"?`<div class="btns">${["w:-2.5","w:2.5","r:-1","r:1"].map(k=>`<button type="button" class="chip" data-rmadj="${k}">${+k.slice(2)>0?"+":""}${k.slice(2)}${k[0]==="w"?"kg":"回"}</button>`).join("")}</div><p class="note">前回の数字を保存。ベンチプレスの限界回数で推定します。</p><button type="button" class="chip" data-lastbench>トレ記録から前回のベンチを入力</button>`:""}<div class="res" aria-live="polite"></div><p class="note">${c.note}</p>${c.src.length || c.refs.length ? `${eachNote}<div class="srcs"><b>もとにした研究</b>${c.src.map(id => BY_ID.get(id)).filter(Boolean).map(p => `<button class="link" type="button" data-open="${esc(p.id)}">投稿：${esc(p.title)}</button>`).join("")}${c.refs.map(refLink).join("")}</div>` : ""}</form></div>
    <div class="sec"><h2>${c.g}のほかの計算</h2><div class="wraps">${more.map(calcChip).join("")}</div></div>`, "calc-" + c.key, null, ["#calc", "計算ツール一覧へ"]);
  const f = $("v-page").querySelector("[data-calc]"), opt = c.opt || [];
  const go = () => { const v = Object.fromEntries(new FormData(f)); f.querySelector(".res").innerHTML = c.run(v) || `<p class="note">${c.f.every(x => opt.includes(x[0]) || String(v[x[0]]).trim()) ? "入れた数字を確かめてください。" : "数字を入れると、ここに結果が出ます。"}</p>`; return v; };
  f.addEventListener("input", () => { const v = go(), m = load("muscle-paper-calc", {}); m[c.key] = v; m.me = { ...m.me }; ME.forEach(k => { if (v[k]) m.me[k] = v[k]; }); if (v.sex) m.kcal2 = { ...(m.kcal2 || {}), sex: v.sex }; keep("muscle-paper-calc", m); });
  f.addEventListener("submit", e => { e.preventDefault(); document.activeElement.blur(); }); go();
}
