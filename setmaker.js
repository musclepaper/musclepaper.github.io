// 水泳：自分でメニューを作る（#swimmake）・もらったメニューを見る（#swimset-◯◯）
// 保存名 muscle-paper-swimmenu：{cur: メニュー, a:[{id,d,m}]}。押したときの動きは data-sm
// メニュー：{t:題, c:プール, p:100mの目安秒, n:人数, l:コース数, g:時差秒, b:[{h:区分, r:くり返し, z:後の休み秒, x:[{n,d,s,k,e,m,c:出発の間隔秒(0=決めない),w:メモ}]}]}

Object.assign(R, {
  usr19: ["Nugent F, et al. (2019). Open Access J Sports Med", "10.2147/OAJSM.S180598"], usr20: ["Williamson D, et al. (2020). J Hum Kinet", "10.2478/hukin-2020-0040"], usr23: ["Cuenca-Fernández F, et al. (2023). Res Sports Med", "10.1080/15438627.2021.1929227"], usr24: ["Papadimitriou K. (2024). Sports", "10.3390/sports12080227"],
});

// ===== 言葉の表 =====
const SMK = "muscle-paper-swimmenu";
const SMH = { up: ["W-up", "ウォームアップ"], kick: ["Kick", "キック"], pull: ["Pull", "プル"], drill: ["Drill", "ドリル"], pre: ["Pre-main", "メインの準備"], main: ["Main", "メイン"], sprint: ["Sprint", "スプリント"], down: ["Down", "クールダウン"] };
// 種目：[書き方, 読み, クロールを1としたときの時間の目安]
const SMS = { fr: ["FR", "クロール", 1], ba: ["BA", "背泳ぎ", 1.12], br: ["BR", "平泳ぎ", 1.25], fl: ["FLY", "バタフライ", 1.1], im: ["IM", "個人メドレー", 1.12], ch: ["Choice", "好きな泳ぎ", 1.05], s1: ["S1", "自分の専門種目", 1.1] };
const SMT = { s: ["Swim", "ふつうに泳ぐ", 1], k: ["Kick", "キックだけ", 1.45], p: ["Pull", "手だけ", 1.06], d: ["Drill", "ドリル", 1.35], skps: ["SKPS", "泳ぐ・キック・手だけ・泳ぐ を同じ距離ずつ", 1.15] };
// 強さ：[書き方, 説明, 時間の目安, 休みの目安秒, 分け方]
const SME = { easy: ["Easy", "楽に", 1.3, 20, "lo"], smooth: ["Smooth", "きれいな形で、楽に", 1.22, 20, "lo"], mod: ["Moderate", "ふつう。長く続けられる", 1.14, 15, "mid"], thr: ["Threshold", "ややきつい。続けられるぎりぎり", 1.08, 15, "mid"], hard: ["Hard", "きつい", 1.03, 30, "hi"], fast: ["Fast", "レースに近い速さ", .98, 60, "hi"], max: ["Max", "全力", .94, 120, "hi"] };
const SMM = { "": ["なし", ""], des: ["Descending", "1本ごとに速くする"], bld: ["Build up", "1本の中でだんだん速くする"], neg: ["Negative split", "後半を前半より速く泳ぐ"], even: ["Even pace", "全部を同じタイムでそろえる"], tup: ["Tempo up", "腕を回すテンポを上げる"], dps: ["DPS", "かく回数を減らして、1かきで長く進む"], hypo: ["Hypoxic", "息つぎの回数を決めて減らす。苦しくなる前に吸う"], alt: ["Fast / Easy", "速い1本と楽な1本を交互に"], dive: ["Dive", "飛び込みから"] };
const SMDS = [25, 50, 75, 100, 150, 200, 300, 400, 800], SMNS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20];

// ===== まとめて入れるセット：[key, 名前, ひとこと, 区分, ブロックの中身, もと(論文か空), 説明] =====
// 行：[本数, 距離, 種目, 形, 強さ, 変化, 出発の間隔(0=目安から), メモ]。r=くり返し、z=後の休み
const SMQ = [
  ["up600", "アップ 600m", "軽く体を起こす", "up", [{ r: 1, z: 30, x: [[1, 200, "ch", "s", "easy", "", 0, ""], [4, 50, "ch", "d", "smooth", "", 0, "25m ドリル＋25m スイム"], [4, 50, "fr", "s", "mod", "des", 0, ""]] }], []],
  ["upskps", "SKPS 400m", "泳ぐ・キック・手だけ・泳ぐ", "up", [{ r: 1, z: 30, x: [[1, 400, "fr", "skps", "smooth", "", 0, "100mずつ"]] }], []],
  ["kick8", "キック 8×50", "後半4本を速く", "kick", [{ r: 1, z: 60, x: [[4, 50, "ch", "k", "mod", "", 0, ""], [4, 50, "ch", "k", "hard", "bld", 0, ""]] }], []],
  ["pull4", "プル 4×100", "1かきで長く進む", "pull", [{ r: 1, z: 60, x: [[4, 100, "fr", "p", "mod", "dps", 0, "かく回数を数える"]] }], []],
  ["des100", "10×100 ディセンディング", "だんだん速く", "main", [{ r: 1, z: 120, x: [[5, 100, "fr", "s", "mod", "des", 0, ""], [5, 100, "fr", "s", "thr", "des", 0, ""]] }], []],
  ["ladder", "はしご 100〜400m", "上って下りる", "main", [{ r: 1, z: 120, x: [[1, 100, "fr", "s", "mod", "", 0, ""], [1, 200, "fr", "s", "mod", "", 0, ""], [1, 400, "fr", "s", "thr", "neg", 0, ""], [1, 200, "fr", "s", "thr", "", 0, ""], [1, 100, "fr", "s", "hard", "", 0, ""]] }], []],
  ["imset", "IM 4×(4×50)", "FLY→BA→BR→FR", "main", [{ r: 4, z: 60, x: [[1, 50, "fl", "s", "mod", "", 0, ""], [1, 50, "ba", "s", "mod", "", 0, ""], [1, 50, "br", "s", "mod", "", 0, ""], [1, 50, "fr", "s", "hard", "", 0, ""]] }], []],
  ["fasteasy", "速い・楽を交互 12×50", "速い1本＋楽な1本", "main", [{ r: 6, z: 0, x: [[1, 50, "s1", "s", "fast", "", 0, ""], [1, 50, "ch", "s", "easy", "", 0, ""]] }], []],
  ["broken", "ブロークン200", "50mごとに10秒休む", "main", [{ r: 3, z: 300, x: [[4, 50, "s1", "s", "fast", "even", -10, "1本ごとに10秒だけ休む。合計タイムから休みを引く"]] }], []],
  ["tou", "8×25 全力・2分休み", "速さを上げる", "sprint", [{ r: 1, z: 300, x: [[8, 25, "s1", "s", "max", "", -120, "長く休んで、1本ずつ全力"]] }], ["toub"], "25m×8本では、休みが2分のほうが45秒より、後の50mが2.4%速いと報告されました。"],
  ["long12", "12×25 全力（休みは約4倍）", "短い全力をくり返す", "sprint", [{ r: 1, z: 300, x: [[12, 25, "fr", "s", "max", "", -4, "泳いだ時間の約4倍休む"]] }], ["longl"], "全国レベルの中長距離選手15人の研究で使われたセットです。同じ考え方の10×35m・8×50mのほうが、血中乳酸は高くなりました。"],
  ["long8", "8×50 全力（休みは約4倍）", "きつめの全力", "sprint", [{ r: 1, z: 300, x: [[8, 50, "fr", "s", "max", "", -4, "泳いだ時間の約4倍休む"]] }], ["longl"], "全国レベルの中長距離選手15人の研究で使われた4種類のうち、10×35mと並んで血中乳酸がいちばん高くなったセットです。"],
  ["usr20", "20×25 レースペース", "100mの速さで、35秒休み", "main", [{ r: 1, z: 300, x: [[20, 25, "fr", "s", "fast", "even", -35, "100mベストの速さを守る。守れなくなったら終わる"]] }], ["usr20"], "14人の研究では、だんだんタイムが3.3〜10.8%落ち、とてもきつい練習でした（心拍は平均188拍/分）。"],
  ["usr50", "20×50 レースペース", "200mの速さで、同じ時間だけ休む", "main", [{ r: 1, z: 300, x: [[20, 50, "fr", "s", "fast", "even", -1, "200mのレースの速さ。泳いだ時間と同じだけ休む"]] }], ["usr23"], "全国レベルの14人では、10×100mより乳酸が低く、ジャンプ力の戻りも早いという結果でした。"],
  ["down", "ダウン 300m", "ゆっくり", "down", [{ r: 1, z: 0, x: [[1, 200, "ch", "s", "easy", "", 0, ""], [2, 50, "ba", "s", "easy", "", 0, ""]] }], []],
];
// ===== 1回分のメニュー：[名前, だれ向け, セットのkey…]（組み合わせはこのサイトの例） =====
const SMF = [
  ["基本の持久", "選手・約1時間", ["up600", "kick8", "des100", "down"]],
  ["スプリント", "選手・約1時間", ["up600", "kick8", "tou", "pull4", "down"]],
  ["レースペース", "選手・約1時間", ["up600", "upskps", "usr20", "down"]],
  ["IM・4種目", "選手・約1時間", ["upskps", "kick8", "imset", "fasteasy", "down"]],
  ["長めの持久", "選手・約1時間半", ["up600", "kick8", "pull4", "ladder", "des100", "down"]],
];

// ===== 形を確かめる =====
const smInt = (v, a, b, d) => Number.isFinite(+v) && +v >= a && +v <= b ? Math.round(+v) : d, smStr = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").slice(0, n);
const smBlank = () => ({ t: "", c: 25, p: 90, n: 6, l: 1, g: 5, b: [] });
function cleanSm(m) {
  if (!m || typeof m !== "object" || Array.isArray(m)) return null;
  const has = (o, k, d) => Object.hasOwn(o, k) ? k : d;
  return { t: smStr(m.t, 40), c: +m.c === 50 ? 50 : 25, p: smInt(m.p, 50, 240, 90), n: smInt(m.n, 1, 100, 6), l: smInt(m.l, 1, 12, 1), g: smInt(m.g, 0, 30, 5), b: (Array.isArray(m.b) ? m.b : []).slice(0, 30).filter(b => b && Array.isArray(b.x)).map(b => ({ h: has(SMH, b.h, "main"), r: smInt(b.r, 1, 20, 1), z: smInt(b.z, 0, 1800, 0), x: b.x.slice(0, 20).filter(x => x && typeof x === "object").map(x => ({ n: smInt(x.n, 1, 100, 1), d: smInt(x.d, 5, 5000, 50), s: has(SMS, x.s, "fr"), k: has(SMT, x.k, "s"), e: has(SME, x.e, "mod"), m: has(SMM, x.m, ""), c: smInt(x.c, 0, 7200, 0), w: smStr(x.w, 60) })) })) };
}
function smGet() {
  const o = load(SMK, {}), v = o && typeof o === "object" && !Array.isArray(o) ? o : {};
  return { cur: cleanSm(v.cur) || smBlank(), a: (Array.isArray(v.a) ? v.a : []).map(x => x && /^[a-z0-9]{6,20}$/.test(x.id) && Number.isInteger(x.d) && cleanSm(x.m) ? { id: x.id, d: x.d, m: cleanSm(x.m) } : null).filter(Boolean).slice(-80) };
}
const smKeep = S => keep(SMK, S);
function addSm(r) { if (!r || typeof r !== "object" || !Array.isArray(r.a)) return 0; const S = smGet(), ids = new Set(S.a.map(x => x.id)); let n = 0; r.a.forEach(x => { const m = x && cleanSm(x.m); if (m && /^[a-z0-9]{6,20}$/.test(x.id) && Number.isInteger(x.d) && !ids.has(x.id)) { S.a.push({ id: x.id, d: x.d, m }); n++; } }); if (!S.cur.b.length && r.cur && cleanSm(r.cur)) S.cur = cleanSm(r.cur); S.a.sort((a, b) => a.d - b.d); return smKeep(S) ? n : 0; }

// ===== 計算 =====
const smSwim = (x, p) => x.d / 100 * p * SMS[x.s][2] * SMT[x.k][2] * SME[x.e][2];
const smAuto = (x, p, rest) => swUp(smSwim(x, p) + (rest === undefined ? SME[x.e][3] : rest));
// 1本にかかる時間。間隔を決めていない行は、泳ぐ時間＋休みの目安
const smSec = (x, p) => x.c || smAuto(x, p);
const smBlockSec = (b, p) => b.r * b.x.reduce((a, x) => a + x.n * smSec(x, p), 0) + (b.r > 1 ? (b.r - 1) * b.z : 0) + b.z;
const smDist = b => b.r * b.x.reduce((a, x) => a + x.n * x.d, 0);
function smSum(m) {
  const o = { d: 0, t: 0, h: {}, e: { lo: 0, mid: 0, hi: 0 }, s: {} };
  m.b.forEach(b => { const d = smDist(b); o.d += d; o.t += smBlockSec(b, m.p); o.h[b.h] = (o.h[b.h] || 0) + d; b.x.forEach(x => { const q = b.r * x.n * x.d; o.e[SME[x.e][4]] += q; o.s[x.s] = (o.s[x.s] || 0) + q; }); }); return o;
}
// 人数とコースの確認：1コースの最大人数、最後の人の時差、間に合わない行
function smLane(m) {
  const k = Math.ceil(m.n / m.l), late = (k - 1) * m.g, bad = [];
  m.b.forEach((b, i) => b.x.forEach((x, j) => { const s = smSwim(x, m.p), back = x.d > 2 * m.c ? s * 2 * m.c / x.d : 0; if (x.n * b.r > 1 && smSec(x, m.p) <= late) bad.push([i, j, "最後の人が出る前に、先頭の次の出発が来ます"]); else if (back && late >= back - 3) bad.push([i, j, "先頭が戻ってきたとき、まだ出ていない人がいます"]); else if (x.c && s > x.c) bad.push([i, j, "目安の速さだと、泳ぎ終わる前に次の出発が来ます"]); }));
  return { k, late, bad };
}
const smLine = x => `${x.n > 1 ? x.n + "×" : ""}${x.d}m ${SMS[x.s][0]}${x.k === "s" ? "" : " " + SMT[x.k][0]}`, smSub = x => [SME[x.e][0], x.m ? SMM[x.m][0] : "", x.c ? "@" + swClk(x.c) : "", x.w].filter(Boolean).join("・");
const smMin = s => s >= 3600 ? `${Math.floor(Math.round(s / 60) / 60)}時間${Math.round(s / 60) % 60 ? `${Math.round(s / 60) % 60}分` : ""}` : `${Math.max(1, Math.round(s / 60))}分`;
function smText(m) {
  const o = smSum(m); return `${m.t || "水泳メニュー"}　合計${yen(o.d)}m・約${smMin(o.t)}（${m.c}mプール）\n\n${m.b.map(b => `【${SMH[b.h][0]}】${b.r > 1 ? `${b.r}回くり返す　` : ""}${yen(smDist(b))}m\n${b.x.map(x => `${smLine(x)}　${smSub(x)}`).join("\n")}${b.z ? `\n（終わったら${swClk(b.z)}休む）` : ""}`).join("\n\n")}`;
}
// チーム計時（deck.js）へ：距離 本数 出発間隔 セット後の休み 種目
const smDeck = m => ({ people: m.n, lanes: Math.min(m.l, m.n), gap: m.g, lead: 5, text: m.b.flatMap(b => Array.from({ length: b.r }, () => b.x.map((x, i) => `${x.d} ${x.n} ${Math.ceil(smSec(x, m.p))} ${i === b.x.length - 1 ? b.z : 0} ${SMH[b.h][0]} ${SMS[x.s][0]} ${SMT[x.k][0]} ${SME[x.e][0]}`)).flat()).join("\n") });

// ===== 送るための文字（リンク） =====
function smPack(m) {
  const a = [1, m.t, m.c, m.p, m.n, m.l, m.g, m.b.map(b => [b.h, b.r, b.z, b.x.map(x => [x.n, x.d, x.s, x.k, x.e, x.m, x.c, x.w])])], u = new TextEncoder().encode(JSON.stringify(a)); let s = ""; u.forEach(c => { s += String.fromCharCode(c); });
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function smUnpack(s) {
  try { if (s.length > 12000) return null; const b = atob(s.replace(/-/g, "+").replace(/_/g, "/")), a = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0)))); if (!Array.isArray(a) || a[0] !== 1 || !Array.isArray(a[7])) return null; const m = cleanSm({ t: a[1], c: a[2], p: a[3], n: a[4], l: a[5], g: a[6], b: a[7].map(b => ({ h: b[0], r: b[1], z: b[2], x: b[3].map(x => ({ n: x[0], d: x[1], s: x[2], k: x[3], e: x[4], m: x[5], c: x[6], w: x[7] })) })) }); return m && m.b.length ? m : null; } catch (e) { return null; }
}

// ===== 文字で入れる：「4x100 FR @1:30 des」 =====
function smRead(line, p) {
  let t = String(line).normalize("NFKC").toLowerCase().replace(/[×✕*]/g, "x").replace(/、|，/g, " ").trim(); if (!t) return null;
  const x = { n: 1, d: 0, s: "fr", k: "s", e: "mod", m: "", c: 0, w: "" }; let r = 1, h = "";
  let g = t.match(/^(\d+)\s*(?:rounds?|回|セット|x)\s*[(（]?\s*(?=\d+\s*x)/); if (g) { r = smInt(g[1], 1, 20, 1); t = t.slice(g[0].length).replace(/[)）]/g, " "); }
  g = t.match(/(\d+)\s*m?\s*(?:x|を)\s*(\d+)\s*(m(?![a-z])|本)?/) || t.match(/(\d+)\s*m?\s+(\d+)\s*(本)/); if (g) { const a = +g[1], b = +g[2], sw = g[3] === "本" || a >= 25 && b < 25; [x.n, x.d] = sw ? [b, a] : [a, b]; t = t.replace(g[0], " "); } else { g = t.match(/(\d{2,4})\s*m?(?![\d:])/); if (!g) return null; x.d = +g[1]; t = t.replace(g[0], " "); }
  g = t.match(/(?:@|on|サークル)?\s*(\d{1,2})[:'分](\d{2})(?:秒|")?/); if (g) { x.c = +g[1] * 60 + +g[2]; t = t.replace(g[0], " "); } else { g = t.match(/(?:@|on\s|サークル)\s*(\d{2,3})(?:秒|s)?/); if (g) { x.c = +g[1]; t = t.replace(g[0], " "); } }
  const W = [[/背泳ぎ|バック|\bba(ck)?\b|\bbk\b/, "s", "ba"], [/平泳ぎ|ブレ(スト)?|\bbr(east)?\b/, "s", "br"], [/バタフライ|バッタ|フライ|\bfl(y)?\b/, "s", "fl"], [/個人メドレー|個メ|\bim\b/, "s", "im"], [/choice|チョイス|好きな/, "s", "ch"], [/\bs1\b|専門/, "s", "s1"], [/クロール|自由形|\bfr(ee)?\b/, "s", "fr"], [/skps/, "k", "skps"], [/キック|\bkick\b|\bk\b/, "k", "k"], [/プル|\bpull\b|\bp\b/, "k", "p"], [/ドリル|\bdrill\b|\bd\b/, "k", "d"], [/\bswim\b/, "k", "s"], [/easy|イージー|楽/, "e", "easy"], [/smooth/, "e", "smooth"], [/threshold|\bthr\b|\bat\b/, "e", "thr"], [/moderate|\ben-?1\b/, "e", "mod"], [/\ben-?2\b/, "e", "thr"], [/ハード|hard|\ben-?3\b/, "e", "hard"], [/ファースト|fast|レースペース/, "e", "fast"], [/全力|max|sprint|ダッシュ/, "e", "max"], [/\bdes(c|cending)?\b|ディセンディング/, "m", "des"], [/build( ?up)?|ビルド(アップ)?/, "m", "bld"], [/neg(ative)?( ?split)?|ネガティブ/, "m", "neg"], [/\beven\b|イーブン/, "m", "even"], [/tempo ?up|テンポアップ/, "m", "tup"], [/\bdps\b/, "m", "dps"], [/hypo(xic)?|ハイポ/, "m", "hypo"], [/\bdive\b|飛び込み/, "m", "dive"], [/w-?up|アップ/, "h", "up"], [/\bdown\b|ダウン/, "h", "down"], [/\bmain\b|メイン/, "h", "main"]];
  W.forEach(([re, k, v]) => { const q = t.match(re); if (!q) return; if (k === "h") h = v; else x[k] = v; t = t.replace(q[0], " "); });
  x.w = t.replace(/\s+/g, " ").trim().slice(0, 60); if (!(x.d >= 5 && x.d <= 5000 && x.n >= 1 && x.n <= 100)) return null;
  return { r, h: h || { k: "kick", p: "pull", d: "drill" }[x.k] || "", x };
}

// ===== 画面 =====
const SMU = { o: -1, at: -1, ln: -1, sec: "up", x: { n: 4, d: 50, s: "fr", k: "s", e: "mod", m: "", c: 0, w: "" }, msg: "", tab: "set", undo: null };
const smChips = (k, xs, v) => `<div class="btns">${xs.map(([a, l, t]) => `<button class="chip" type="button" data-sm="${k}:${a}" aria-pressed="${String(v) === String(a)}"${t ? ` title="${esc(t)}"` : ""}>${l}</button>`).join("")}</div>`;
const smPick = (k, l, xs, v) => `<div class="pickone"><span>${l}</span>${smChips(k, xs, v)}</div>`;
const smStep = (k, v, l) => `<div class="smstep"><button class="chip" type="button" data-sm="${k}:-1" aria-label="${l}をへらす">−</button><b>${v}</b><button class="chip" type="button" data-sm="${k}:1" aria-label="${l}をふやす">＋</button></div>`;
const smShare = (o, t) => { const all = o.lo + o.mid + o.hi || 1, xs = [["lo", "楽", "#4aa8c9"], ["mid", "持久", "#1c6fb0"], ["hi", "速い", "#d4552f"]]; return `<div class="smbar" role="img" aria-label="${xs.map(([k, l]) => `${l}${Math.round(o[k] / all * 100)}%`).join("、")}">${xs.map(([k, , c]) => o[k] ? `<i style="width:${o[k] / all * 100}%;background:${c}"></i>` : "").join("")}</div><p class="note smkey">${xs.map(([k, l, c]) => `<span><i style="background:${c}"></i>${l} ${Math.round(o[k] / all * 100)}%</span>`).join("")}</p>`; };
// メニューの表。ed=true のときは、押して直せる
function smView(m, ed) {
  const L = smLane(m), bad = new Map(L.bad.map(([i, j, t]) => [i + "." + j, t]));
  return m.b.map((b, i) => `<div class="smb${ed && SMU.at === i ? " on" : ""}"><div class="smh"><b>${SMH[b.h][0]}</b><small>${SMH[b.h][1]}</small><span>${yen(smDist(b))}m・${smMin(smBlockSec(b, m.p))}</span></div>${b.r > 1 ? `<p class="smr">${b.r}回くり返す</p>` : ""}<div class="sml">${b.x.map((x, j) => { const at = `<b>${smLine(x)}</b><span>${esc(smSub(x)) || "　"}</span>${bad.has(i + "." + j) && (ed || x.c) ? `<em>${bad.get(i + "." + j)}</em>` : ""}`; return ed ? `<button type="button" data-sm="line:${i}.${j}" aria-pressed="${SMU.at === i && SMU.ln === j}">${at}</button>` : `<div>${at}</div>`; }).join("")}</div>${b.z ? `<p class="note">終わったら ${swClk(b.z)} 休む</p>` : ""}${ed ? `<div class="btns smact"><button class="chip" type="button" data-sm="add:${i}">＋ 1行</button><button class="chip" type="button" data-sm="o:${i}" aria-expanded="${SMU.o === i}">くり返し・並べかえ</button></div>${SMU.o === i ? `<div class="btns smact"><button class="chip" type="button" data-sm="up:${i}"${i ? "" : " disabled"} aria-label="上へ">↑</button><button class="chip" type="button" data-sm="dn:${i}"${i < m.b.length - 1 ? "" : " disabled"} aria-label="下へ">↓</button><button class="chip" type="button" data-sm="cp:${i}">同じものを増やす</button><button class="chip" type="button" data-sm="rm:${i}">消す</button></div><div class="smtwo"><span>くり返し</span>${smStep("br." + i, b.r + "回", "くり返し")}<span>終わった後の休み</span>${smStep("bz." + i, b.z ? swClk(b.z) : "なし", "休み")}</div>` : ""}` : ""}</div>`).join("");
}
function smHead(m) { const o = smSum(m); return `<div class="kpi"><div><small>合計</small><b>${yen(o.d)}m</b></div><div><small>時間の目安</small><b>${o.d ? smMin(o.t) : "—"}</b></div><div><small>メイン</small><b>${yen((o.h.main || 0) + (o.h.sprint || 0))}m</b></div></div>${o.d ? smShare(o.e) : ""}${o.d ? `<p class="note">${Object.entries(o.s).sort((a, b) => b[1] - a[1]).map(([k, d]) => `${SMS[k][0]} ${yen(d)}m`).join("　")}</p>` : ""}`; }
function smEditor(m) {
  const x = SMU.x, ed = SMU.ln >= 0, au = smAuto(x, m.p), s = Math.round(smSwim(x, m.p));
  return `<div class="play pick5" id="smEd"><h2>${ed ? "この行を直す" : SMU.at >= 0 ? `${SMH[m.b[SMU.at].h][0]} に1行入れる` : "1行ずつ入れる"}</h2>${ed || SMU.at >= 0 ? "" : smPick("sec", "どこに", Object.entries(SMH).map(([k, v]) => [k, v[0], v[1]]), SMU.sec)}
  ${smPick("xd", "距離", [...new Set([...SMDS, x.d])].sort((a, b) => a - b).map(d => [d, d]), x.d)}${smPick("xn", "本数", [...new Set([...SMNS, x.n])].sort((a, b) => a - b).map(n => [n, n]), x.n)}${smPick("xs", "種目", Object.entries(SMS).map(([k, v]) => [k, v[0], v[1]]), x.s)}${smPick("xk", "形", Object.entries(SMT).map(([k, v]) => [k, v[0], v[1]]), x.k)}${smPick("xe", "強さ", Object.entries(SME).map(([k, v]) => [k, v[0], v[1]]), x.e)}${smPick("xm", "変化", Object.entries(SMM).map(([k, v]) => [k, v[0], v[1]]), x.m)}
  <div class="pickone"><span>出発の間隔</span><div class="btns"><button class="chip" type="button" data-sm="xc:0" aria-pressed="${!x.c}">決めない</button><button class="chip" type="button" data-sm="xc:${au}" aria-pressed="${x.c === au}">目安 ${swClk(au)}</button></div>${smStep("xcs", x.c ? swClk(x.c) : "—", "間隔")}</div>
  <p class="note">${SMS[x.s][1]}・${SMT[x.k][1]}・${SME[x.e][1]}${x.m ? `・${SMM[x.m][1]}` : ""}。1本は約${swClk(s)}${x.c ? `、休みは約${Math.max(0, x.c - s)}秒` : ""}の見こみ。</p>${x.m === "hypo" ? WARN("息を止める競争にしない。水の中で気を失う事故につながります。必ず見ている人がいる所で、苦しくなる前に吸う。") : ""}
  <div class="fields"><label for="smW">メモ<input id="smW" maxlength="60" autocomplete="off" value="${esc(x.w)}" placeholder="4本目だけ全力、パドルあり など"></label></div>
  <div class="btns"><button class="btn main" type="button" data-sm="put:1">${ed ? "直した内容にする" : "入れる"}</button>${ed ? `<button class="btn" type="button" data-sm="ldel:1">この行を消す</button>` : ""}${ed || SMU.at >= 0 ? `<button class="btn" type="button" data-sm="off:1">やめる</button>` : ""}</div></div>`;
}
function smHtml() {
  const S = smGet(), m = S.cur, msg = SMU.msg; SMU.msg = ""; if (!m.b[SMU.at]) { SMU.at = SMU.ln = -1; } else if (!m.b[SMU.at].x[SMU.ln]) SMU.ln = -1;
  const L = smLane(m), tabs = [["set", "セットを選ぶ"], ["btn", "ボタンで"], ["txt", "文字で"]], tab = SMU.at >= 0 ? "btn" : SMU.tab;
  const input = tab === "btn" ? smEditor(m) : tab === "set" ? `<div class="play"><h2>押すと、下に入ります</h2>${Object.entries(SMH).map(([h, v]) => { const xs = SMQ.filter(q => q[3] === h); return xs.length ? `<p><b>${v[0]}</b></p><div class="golist g2">${xs.map(q => `<button type="button" data-sm="q:${q[0]}"><b>${q[1]}</b><small>${q[2]}${q[5].length ? "・論文あり" : ""}</small></button>`).join("")}</div>` : ""; }).join("")}<p><b>1回分まるごと</b></p><div class="golist g2">${SMF.map((f, i) => `<button type="button" data-sm="f:${i}"><b>${f[0]}</b><small>${f[1]}</small></button>`).join("")}<button type="button" data-sm="f:auto"><b>自動で作ったもの</b><small>「練習」で選んだ条件</small></button></div></div>`
    : `<div class="play"><h2>いつもの書き方で入れる</h2><label class="fields" for="smTxt"><span>1行に1つ。何行でもOK</span><textarea id="smTxt" rows="5" autocomplete="off" spellcheck="false" placeholder="W-up 400 choice easy&#10;8x50 kick @1:10&#10;10x100 FR des @1:40&#10;4x25 max"></textarea></label><button class="btn main" type="button" data-sm="txt:1">入れる</button><p class="note">例：<b>10x100 FR des @1:40</b>＝100mクロールを10本、だんだん速く、1分40秒ごとに出発。日本語でも読めます（50m 8本 キック）。</p></div>`;
  return `${msg ? `<div class="sec"><div class="why on"><b>${msg}</b>${SMU.undo ? `<button class="link" type="button" data-sm="undo:1">元にもどす</button>` : ""}</div></div>` : ""}
  <div class="sec"><div class="fields"><label for="smT">メニューの名前<input id="smT" maxlength="40" autocomplete="off" value="${esc(m.t)}" placeholder="火曜 スプリント"></label></div>${smHead(m)}</div>
  <div class="sec" id="smList">${m.b.length ? smView(m, true) : `<p class="note">まだ空です。下のセットを押すと、ここに並びます。</p>`}</div>
  <div class="sec">${SMU.at >= 0 ? "" : `<div class="smtabs">${smChips("tab", tabs, SMU.tab)}</div>`}${input}</div>
  <div class="sec"><div class="play"><h2>何人で、何コース使う？</h2><div class="smtwo"><span>人数</span>${smStep("n", m.n + "人", "人数")}<span>コース</span>${smStep("l", m.l + "コース", "コース")}<span>前の人との時差</span>${smStep("g", m.g + "秒", "時差")}<span>100mの目安</span>${smStep("p", swClk(m.p), "目安")}</div>${smPick("c", "プール", [[25, "25m"], [50, "50m"]], m.c)}
  <p>1コースに<b>最大${L.k}人</b>。最後の人は、先頭の${L.late}秒後に出ます。</p>${m.b.length ? (L.bad.length ? WARN(`${L.bad.length}か所で、ぶつかるか間に合わないかもしれません。上の表の注意を見て、コースか間隔を変えてください。`) : `<p class="note">この人数でも、出発は間に合う見こみです。</p>`) : ""}</div></div>
  ${m.b.length ? `<div class="sec"><div class="btns"><button class="btn main" type="button" data-sm="save:1">このメニューを残す</button><button class="btn" type="button" data-sm="send:1">リンクで送る</button><button class="btn" type="button" data-sm="img:1">画像にする</button><button class="btn" type="button" data-sm="copy:1">文字をコピー</button><button class="btn" type="button" data-sm="deck:1">このまま計る</button><button class="btn" type="button" data-sm="log:1">泳いだ記録にする</button><button class="btn" type="button" data-sm="new:1">新しく作る</button></div><p id="swOut" aria-live="polite"></p><p class="note">リンクは、もらった人がログインなしで見られます。名前やメモに、人の本名や連絡先は書かないでください。</p></div>` : ""}
  ${S.a.length ? `<div class="sec"><h2>残したメニュー（${S.a.length}）</h2>${S.a.slice().reverse().map(x => { const o = smSum(x.m); return `<details class="term"><summary>${esc(x.m.t || "名前なし")}<small>${dstr(x.d)}・${yen(o.d)}m・${smMin(o.t)}</small></summary>${smView(x.m)}<div class="btns"><button class="btn" type="button" data-sm="open:${x.id}">ひらいて直す</button><button class="link" type="button" data-sm="adel:${x.id}">消す</button></div></details>`; }).join("")}</div>` : ""}
  ${smWords()}`;
}
const smWords = () => `<div class="sec"><h2>研究で使われたセット</h2>${SMQ.filter(q => q[5].length).map(q => `<div class="reason"><b>${q[1]}</b><p>${q[6]}</p>${q[5].map(k => refLink(R[k])).join("")}</div>`).join("")}<div class="reason"><b>レースペース練習（USRPT）は、まだ研究が少ない</b><p>2019年のまとめでは、条件に合う長期の研究が1つもありませんでした。2024年のまとめでも、条件に合ったのは4本だけです。ほかの練習と組み合わせて使ってください。</p>${refLink(R.usr19)}${refLink(R.usr24)}</div></div>
  <div class="sec"><h2>書き方の辞典</h2>${[["種目", SMS], ["形", SMT], ["強さ", SME], ["変化", SMM], ["区分", SMH]].map(([t, o]) => `<details class="term"><summary>${t}</summary><table class="btable"><tbody>${Object.entries(o).filter(([k]) => k).map(([, v]) => `<tr><th scope="row">${v[0]}</th><td>${v[1]}</td></tr>`).join("")}</tbody></table></details>`).join("")}<p class="note" style="margin-top:12px">論文の印がないセット、出発の間隔、時間の見こみ、種目や強さごとの倍率は、組み方の一例で、論文で決まった数字ではありません。${EACH}息を止める練習は一人でしないでください。</p></div>`;

// ===== もらったメニュー =====
let smGot = null;
function openSwimSet(h) {
  smGot = smUnpack(h.slice(8)); const m = smGot;
  openPage(m ? m.t || "水泳メニュー" : "水泳メニュー", m ? `${m.c}mプール・100m ${swClk(m.p)}の人に合わせた時間です。` : "", m ? `<div class="sec">${smHead(m)}</div><div class="sec">${smView(m)}</div><div class="sec"><div class="btns"><button class="btn main" type="button" data-sm="got:save">自分のメニューに入れる</button><button class="btn" type="button" data-sm="got:copy">文字をコピー</button><button class="btn" type="button" data-sm="got:img">画像にする</button></div><p id="swOut" aria-live="polite"></p></div>${smWords()}` : `<div class="sec"><p class="empty">このリンクは、途中で切れているようです。送った人に、もう一度送ってもらってください。</p><a class="btn" href="#swimmake">自分で作る</a></div>`, h, null, ["#swimmake", "メニュー作りへ"]);
}

// ===== 画像 =====
function smImage(m) {
  const W = 1080, F = '"M PLUS 1p", "Hiragino Sans", "Yu Gothic", sans-serif', o = smSum(m), rows = m.b.reduce((a, b) => a + 1 + b.x.length * 1.15 + (b.z || b.r > 1 ? .6 : 0) + .5, 0), H = Math.min(6000, Math.round(330 + rows * 62 + 90)), c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, W, H); x.fillStyle = "#5ccdf0"; x.fillRect(0, 0, W, 250); x.fillStyle = "#14161a"; x.font = `800 60px ${F}`; x.fillText((m.t || "水泳メニュー").slice(0, 16), 60, 110); x.font = `700 40px ${F}`; x.fillText(`合計 ${yen(o.d)}m　約${smMin(o.t)}　${m.c}mプール`, 60, 190); let y = 330;
  const fit = (t, w) => { while (t.length > 1 && x.measureText(t).width > w) t = t.slice(0, -2) + "…"; return t; };
  m.b.forEach(b => {
    x.fillStyle = "#0b6d92"; x.font = `800 40px ${F}`; x.fillText(SMH[b.h][0], 60, y); x.font = `400 30px ${F}`; x.fillStyle = "#5a636b"; x.textAlign = "right"; x.fillText(`${yen(smDist(b))}m`, W - 60, y); x.textAlign = "left"; y += 60;
    b.x.forEach(l => { x.fillStyle = "#14161a"; x.font = `700 40px ${F}`; const t = smLine(l); x.fillText(t, 90, y); const w = x.measureText(t).width; x.fillStyle = "#454c54"; x.font = `400 32px ${F}`; x.fillText(fit(smSub(l), W - 180 - w), 110 + w, y); y += 70; });
    const n = [b.r > 1 ? `${b.r}回くり返す` : "", b.z ? `終わったら${swClk(b.z)}休む` : ""].filter(Boolean).join("　"); if (n) { x.fillStyle = "#b1421f"; x.font = `700 30px ${F}`; x.fillText(n, 90, y - 8); y += 38; } y += 30;
  });
  x.fillStyle = "#5a636b"; x.font = `700 28px ${F}`; x.fillText("マッスル論文データベース　@muscle.paper", 60, H - 40);
  sheet.innerHTML = `<div class="sheet"><header><b>メニューの画像</b><button class="x" type="button" data-close="1" aria-label="閉じる">×</button></header><p>画像を長押し（パソコンは右クリック）すると、保存したり送ったりできます。</p><img class="cardimg" src="${c.toDataURL("image/png")}" alt="${esc(smText(m).slice(0, 400))}" width="${W}" height="${H}"><button class="btn" type="button" data-close="1">閉じる</button></div>`; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
}
async function smSend(m, b) { const url = `${BASE_URL}#swimset-${smPack(m)}`; if (navigator.share) { try { await navigator.share({ title: m.t || "水泳メニュー", url }); return; } catch (e) { if (e.name === "AbortError") return; } } copyText(url, b); }

// ===== 動き =====
const smRow = (q, m) => ({ h: q[3], b: q[4].map(b => ({ h: q[3], r: b.r, z: b.z, x: b.x.map(([n, d, s, k, e, v, c, w]) => { const x = { n, d, s, k, e, m: v, c: 0, w }, t = smSwim(x, m.p); x.c = c === 0 ? smAuto(x, m.p) : c > -10 ? swUp(t * (1 - c)) : swUp(t - c); if (n === 1 && b.r === 1) x.c = 0; return x; }) })) });
function smFromAuto(p) { const M = swMake(swGet()), s = M.m.s, H = /アップ/, K = /キック/, D = /ドリル|フォーム/, Q = /ダウン/; return M.B.map(b => cleanSm({ b: [{ h: H.test(b.h) ? "up" : Q.test(b.h) ? "down" : K.test(b.h) ? "kick" : D.test(b.h) ? "drill" : "main", r: 1, z: 60, x: [{ n: b.n, d: b.d, s: H.test(b.h) || Q.test(b.h) ? "ch" : s, k: K.test(b.h) ? "k" : D.test(b.h) ? "d" : "s", e: H.test(b.h) || Q.test(b.h) ? "easy" : /全力/.test(b.h + b.w) ? "max" : /速/.test(b.h + b.w) ? "fast" : "mod", c: b.c, w: smStr(b.w, 60) }] }] }).b[0]); }
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || !b.dataset.sm) return; const i = b.dataset.sm.indexOf(":"), k = b.dataset.sm.slice(0, i), v = b.dataset.sm.slice(i + 1), S = smGet(), m = S.cur, U = SMU, x = U.x, sure = l => { if (b.dataset.sure) return true; b.dataset.sure = "1"; b.textContent = l; return false; };
  if (k === "got") { if (!smGot) return; if (v === "copy") copyText(smText(smGot), b); else if (v === "img") smImage(smGot); else { S.a.push({ id: newId(), d: today(), m: smGot }); if (!smKeep(S)) { swSay("swOut", NOSAVE); return; } b.disabled = true; $("swOut").innerHTML = `入れました。<a class="link" href="#swimmake">メニュー作りで見る</a>`; } return; }
  if (!mpUnlocked()) return; const w = $("smW"); if (w) x.w = w.value.trim().slice(0, 60); let to = "";
  const snap = () => { U.undo = JSON.stringify(m); }, edits = ["put", "ldel", "up", "dn", "cp", "rm", "q", "f", "txt", "new", "open"]; if (edits.includes(k)) snap();
  if (k === "undo") { const o = U.undo && cleanSm(JSON.parse(U.undo)); if (o) S.cur = o; U.undo = null; U.at = U.ln = -1; }
  else if (k === "tab") U.tab = v;
  else if (k === "o") U.o = U.o === +v ? -1 : +v;
  else if (k === "sec") { U.sec = v; const d = { kick: "k", pull: "p", drill: "d" }[v]; x.k = d || "s"; if (v === "up" || v === "down") { x.e = "easy"; x.s = "ch"; } else if (v === "sprint") x.e = "max"; else if (x.e === "easy") { x.e = "mod"; x.s = "fr"; } x.c = 0; }
  else if (/^x[dnskem]$/.test(k)) { const auto = x.c && x.c === smAuto(x, m.p); x[k[1]] = k === "xd" || k === "xn" ? +v : v; if (auto) x.c = smAuto(x, m.p); }
  else if (k === "xc") x.c = +v;
  else if (k === "xcs") x.c = Math.max(5, (x.c || smAuto(x, m.p)) + 5 * v);
  else if (k === "put") {
    if (U.ln >= 0) { m.b[U.at].x[U.ln] = { ...x }; U.msg = "直しました。"; U.at = U.ln = -1; x.w = ""; }
    else { if (U.at >= 0) m.b[U.at].x.push({ ...x }); else { const l = m.b[m.b.length - 1]; if (l && l.h === U.sec && l.r === 1 && l.x.length < 20) l.x.push({ ...x }); else if (m.b.length < 30) m.b.push({ h: U.sec, r: 1, z: 0, x: [{ ...x }] }); else { U.msg = "これ以上は入りません（30個まで）。"; } } U.msg = U.msg || `${smLine(x)} を入れました。続けて入れられます。`; x.w = ""; }
  }
  else if (k === "line") { const [a, c] = v.split(".").map(Number); if (U.at === a && U.ln === c) { U.at = U.ln = -1; x.w = ""; } else { U.at = a; U.ln = c; U.x = { ...m.b[a].x[c] }; to = "smEd"; } }
  else if (k === "ldel") { m.b[U.at].x.splice(U.ln, 1); if (!m.b[U.at].x.length) m.b.splice(U.at, 1); U.at = U.ln = -1; x.w = ""; U.msg = "1行消しました。"; }
  else if (k === "off") { U.at = U.ln = -1; x.w = ""; }
  else if (k === "add") { U.at = +v; U.ln = -1; x.w = ""; to = "smEd"; }
  else if (k === "up" || k === "dn") { const a = +v, c = a + (k === "up" ? -1 : 1); if (m.b[c]) { [m.b[a], m.b[c]] = [m.b[c], m.b[a]]; U.o = c; } U.at = U.ln = -1; }
  else if (k === "cp") { if (m.b.length < 30) m.b.splice(+v + 1, 0, JSON.parse(JSON.stringify(m.b[+v]))); }
  else if (k === "rm") { m.b.splice(+v, 1); U.o = -1; U.at = U.ln = -1; U.msg = "消しました。"; }
  else if (k.startsWith("br.")) { const o = m.b[+k.slice(3)]; o.r = Math.min(20, Math.max(1, o.r + +v)); }
  else if (k.startsWith("bz.")) { const o = m.b[+k.slice(3)]; o.z = Math.min(1800, Math.max(0, o.z + 30 * v)); }
  else if (k === "n") m.n = Math.min(100, Math.max(1, m.n + +v)); else if (k === "l") m.l = Math.min(12, Math.max(1, m.l + +v)); else if (k === "g") m.g = Math.min(30, Math.max(0, m.g + 5 * v)); else if (k === "p") m.p = Math.min(240, Math.max(50, m.p + 5 * v)); else if (k === "c") m.c = +v;
  else if (k === "q") { const q = SMQ.find(z => z[0] === v); if (!q) return; m.b.push(...smRow(q, m).b); m.b = m.b.slice(0, 30); U.msg = `「${q[1]}」を入れました。`; }
  else if (k === "f") { if (v === "auto") { m.b = smFromAuto(m.p); m.t = m.t || "自動メニュー"; m.c = +swGet().c; m.p = Math.min(240, Math.max(50, swPace(swGet()))); } else { const f = SMF[+v]; m.b = f[2].flatMap(z => smRow(SMQ.find(q => q[0] === z), m).b); m.t = m.t || f[0]; } U.msg = "1回分のメニューに入れかえました。"; to = "smList"; }
  else if (k === "txt") { const ls = $("smTxt").value.split(/\n/).filter(l => l.trim()), no = []; let n = 0; ls.forEach(l => { const r = smRead(l, m.p); if (!r) { no.push(l.trim().slice(0, 30)); return; } const h = r.h || (n ? m.b[m.b.length - 1].h : "main"), last = m.b[m.b.length - 1]; if (r.r === 1 && n && last.h === h && last.r === 1) last.x.push(r.x); else m.b.push({ h, r: r.r, z: 0, x: [r.x] }); n++; }); S.cur = cleanSm(m); U.msg = `${n}行を入れました。${no.length ? `読めなかった行：${no.map(esc).join("／")}` : ""}`; if (!ls.length) U.msg = "メニューを書いてから押してください。"; }
  else if (k === "new") { if (!S.a.some(z => JSON.stringify(z.m) === JSON.stringify(m)) && !sure("残していません。本当に空にする")) return; S.cur = { ...smBlank(), c: m.c, p: m.p, n: m.n, l: m.l, g: m.g }; U.at = U.ln = -1; }
  else if (k === "open") { const o = S.a.find(z => z.id === v); if (!o) return; S.cur = o.m; U.at = U.ln = -1; U.msg = `「${esc(o.m.t || "名前なし")}」をひらきました。`; to = "swBox"; }
  else if (k === "adel") { if (!sure("本当に消す")) return; S.a = S.a.filter(z => z.id !== v); }
  else if (k === "save") { S.a.push({ id: newId(), d: today(), m: JSON.parse(JSON.stringify(m)) }); S.a = S.a.slice(-80); if (!smKeep(S)) { swSay("swOut", NOSAVE); return; } swDraw(); swSay("swOut", "残しました。下の「残したメニュー」で、いつでもひらけます。"); return; }
  else if (k === "send") { smSend(m, b); return; } else if (k === "img") { smImage(m); return; } else if (k === "copy") { copyText(smText(m), b); return; }
  else if (k === "deck") { if (smLane(m).k > 1 && m.b.some(q => q.x.some(l => smSec(l, m.p) <= smLane(m).late))) { swSay("swOut", "出発の間隔が、最後の人の時差より短い行があります。コースを増やすか、間隔を長くしてください。"); return; } keep("mp-pool-draft-v1", smDeck(m)); const z = document.createElement("button"); z.dataset.pool = "custom"; z.hidden = true; document.body.append(z); z.click(); z.remove(); return; }
  else if (k === "log") { const o = smSum(m); b.disabled = true; if (!saveLogs([...logs(), { id: newId(), d: today(), k: "s", n: "水泳", dist: o.d, t: Math.min(600, Math.max(1, Math.round(o.t / 60))), best: "", m: `自分のメニュー：${m.t || "名前なし"}` }])) { b.disabled = false; swSay("swOut", NOSAVE); return; } markDay(); swSay("swOut", `${yen(o.d)}mを記録しました。`); return; }
  else return;
  if (!smKeep(S)) U.msg = NOSAVE; swDraw(); if (to && $(to)) $(to).scrollIntoView({ block: "start" }); else if (k === "put" || k === "q") { const l = $("smList"); if (l && U.msg) { const t = document.querySelector("#swBox .why.on"); if (t) t.classList.add("smtoast"); } }
});
document.addEventListener("input", e => { if (e.target.id === "smT") { const S = smGet(); S.cur.t = smStr(e.target.value, 40); smKeep(S); } });
