// もちマッチョと話しながら、計画や記録を作る（AIは使わない）。brain.js の think から talk(q) を呼ぶ
// できること：BIG3の計画・1日の食事・やせる/増やす計画・大会の計画・食べたものと体重の記録
// 数字の決め方は power.js・body.js の計算をそのまま使い、ここでは新しい数字を作らない
const TK = { k: "", v: {}, wait: [], undo: null, plan: null };
const TKJP = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
const tkNorm = q => q.normalize("NFKC").replace(/[一二三四五六七八九十](?=\s*(?:[ヶヵケかカ]月|週間?|回|食|レップ))/g, c => TKJP[c]).replace(/㎏/g, "kg");
const tkMe = () => { const c = load("muscle-paper-calc", {}), m = c.me || {}, v = TK.v, sx = (c.kcal2 || {}).sex; return { kg: v.kg || num(lastKg()) || num(m.kg) || 0, cm: v.cm || num(m.cm) || 0, age: v.age || num(m.age) || 0, male: v.male !== undefined ? v.male : sx ? (sx === "男性" ? 1 : 0) : undefined }; };
function tkKeepMe(M) { const c = load("muscle-paper-calc", {}); c.me = { ...c.me }; ["kg", "cm", "age"].forEach(k => { if (M[k]) c.me[k] = String(M[k]); }); if (M.male !== undefined) c.kcal2 = { ...c.kcal2, sex: M.male ? "男性" : "女性" }; keep("muscle-paper-calc", c); }
const tkMain = (k, t) => `<button class="btn main" type="button" data-tk="${k}">${t}</button>`;
const tkRatio = (w, kg) => kg ? `体重1kgあたり P ${(w.p / kg).toFixed(1)}g・F ${(w.f / kg).toFixed(1)}g・C ${(w.c / kg).toFixed(1)}g` : "";

// ===== 文から読み取る =====
function tkDay(q) {
  const t = today(), n = new Date(t * 864e5), y = n.getUTCFullYear(), at = (yy, m, d) => Math.floor(Date.UTC(yy, m - 1, d) / 864e5), next = (m, d, yy) => { if (m < 1 || m > 12 || d < 1 || d > 31) return 0; const x = at(yy || y, m, d); return !yy && x < t ? at(y + 1, m, d) : x; };
  const ny = /来年/.test(q) ? y + 1 : /再来年/.test(q) ? y + 2 : 0; let m;
  if (m = q.match(/(20\d\d)\s*[年\/\-]\s*(\d{1,2})\s*[月\/\-]\s*(\d{1,2})/)) return next(+m[2], +m[3], +m[1]);
  if (m = q.match(/(\d{1,2})\s*月\s*(\d{1,2})\s*日?/) || q.match(/(?:^|[^\d.])(\d{1,2})\/(\d{1,2})(?!\d)/)) return next(+m[1], +m[2], ny);
  if (m = q.match(/(\d{1,2})\s*[ヶヵケかカ]月(半)?/)) return t + Math.round((+m[1] + (m[2] ? .5 : 0)) * 30.4);
  if (/半年/.test(q)) return t + 182; if (/(1|一)年(後|で|以内|かけ)/.test(q)) return t + 365;
  if (m = q.match(/(\d{1,3})\s*週(間|後|で|以内)/)) return t + m[1] * 7; if (m = q.match(/(\d{1,3})\s*日(後|以内|間)/)) return t + +m[1];
  if (m = q.match(/(?:^|[^\d])(\d{1,2})月(末|下旬|上旬|初め|はじめ)?/)) return next(+m[1], m[2] ? (/末|下/.test(m[2]) ? 28 : 5) : 15, ny);
  return 0;
}
function tkWeek(q) {
  const m = q.match(/(?:^|[^\dヶヵケかカ毎今先来])((?:[月火水木金土日](?:曜日?)?[・、,と\/ ]*){2,7})(?=に|が|は|で|の|$|や|。|、)/), one = m ? [...m[1].replace(/曜日?/g, "")].map(c => WEEK.indexOf(c)).filter(i => i >= 0) : [...q.matchAll(/([月火水木金土日])曜/g)].map(x => WEEK.indexOf(x[1]));
  const a = [...new Set(one)].sort(); if (a.length) return a.slice(0, 3); const f = q.match(/週(?:に)?\s*(\d)\s*(?:回|で|日|$)/); return f ? [[0], [0, 3], [0, 2, 4]][Math.min(3, Math.max(1, +f[1])) - 1] : null;
}
const tkClock = (h, half, pm) => Math.min(1439, ((+h % 24) + (pm && +h < 12 ? 12 : 0)) * 60 + (half ? 30 : 0));
// 体のこと・時刻・活動。lift のときは、重さを体重と読まない
function tkBody(q, lift) {
  const r = {}; let m, s = q;
  if (/女性|女子|(^|[\s、])女([\s、。]|$|で|の)/.test(s)) r.male = 0; else if (/男性|男子|(^|[\s、])男([\s、。]|$|で|の)/.test(s)) r.male = 1;
  if (m = s.match(/(\d{1,2})\s*[歳才]/)) r.age = +m[1];
  if (m = s.match(/(?:身長\D{0,3})(1\d\d(?:\.\d)?)/) || s.match(/(1\d\d(?:\.\d)?)\s*(?:cm|センチ)/i)) r.cm = +m[1];
  if (m = s.match(/(?:仕上がり|大会の(?:日|時|とき)|本番|目標)\D{0,8}(\d{1,2}(?:\.\d)?)\s*(?:%|パー)/)) { r.tb = +m[1]; s = s.replace(m[0], " "); }
  if (m = s.match(/体脂肪率?\D{0,4}(\d{1,2}(?:\.\d)?)/) || s.match(/(\d{1,2}(?:\.\d)?)\s*(?:%|パー(?:セント)?)/)) r.bf = +m[1];
  if (m = s.match(/体重\D{0,4}(\d{2,3}(?:\.\d)?)(?!\s*倍)/) || !lift && s.match(/(\d{2,3}(?:\.\d)?)\s*(?:kg|キロ)/i)) r.kg = +m[1];
  if (m = s.match(/(朝|夜|午後|夕方)?\s*(\d{1,2})時(半)?(?:くらい|ごろ|頃)?(?:に|は|には|から)?\s*(?:筋?トレ|ジム|練習)/) || s.match(/(?:筋?トレ|ジム|練習)(?:の時間)?(?:は|が|を)?\s*(朝|夜|午後|夕方)?\s*(\d{1,2})時(半)?/)) r.tr = tkClock(m[2], m[3], /夜|午後|夕/.test(m[1] || ""));
  if (m = s.match(/(\d{1,2})時(半)?(?:くらい|ごろ|頃)?(?:に|には)?\s*起/) || s.match(/起き(?:る|て)(?:の|時間)?(?:は|が)?\s*(\d{1,2})時(半)?/)) r.up = tkClock(m[1], m[2]);
  if (m = s.match(/(\d{1,2})時(半)?(?:くらい|ごろ|頃)?(?:に|には)?\s*(?:寝|ね)/) || s.match(/寝る(?:の|時間)?(?:は|が)?\s*(\d{1,2})時(半)?/)) r.bed = tkClock(m[1], m[2], +m[1] >= 8);
  if (m = s.match(/([3-6])\s*食/)) r.meals = +m[1];
  if (/デスクワーク|座って/.test(s)) r.act = Object.keys(ACTS)[0]; else if (/立ち仕事/.test(s)) r.act = Object.keys(ACTS)[1]; else if (/力仕事|肉体労働/.test(s)) r.act = Object.keys(ACTS)[2];
  return r;
}
const tkLift = q => /インクライン|デクライン|ダンベル|ナロー|スミス|ブルガリアン|ルーマニアン|ジャンプ/.test(q) ? "" : /ベンチ(?!シート|台)/.test(q) ? "bench" : /スクワ/.test(q) ? "squat" : /デッ[ドト]/.test(q) ? "dead" : "";
const TKGOAL = /たい|目指|めざ|目標|ように|伸ば|超え|到達|狙/, TKNOW = /しか|限界|max|マックス|いける|できる|(挙|上|あ)がる|(挙|上|あ)げられる|いま|今|現在|ベスト|だけど|なんだ/i;
// 「115キロ1レップしかいけない、120キロにしたい」→ 今の重さと回数・目標
function tkKilos(q, lo = 20) {
  let s = q.replace(/体重\D{0,4}\d{2,3}(?:\.\d)?\s*(?:kg|キロ)?/gi, " ").replace(/\d+\s*[歳才%]|1\d\d(?:\.\d)?\s*(?:cm|センチ)|\d+\s*(?:[ヶヵケかカ]月|週間|日後|日間)|\d+\s*月(?:\s*\d+\s*日)?|\d{1,2}\/\d{1,2}|週\s*\d\s*回?|\d+\s*(?:セット|食|時)/gi, " ");
  const xs = []; const re = /(\d{1,3}(?:\.\d+)?)\s*(kg|キロ(?:グラム)?)?(半)?/gi; let m; while (m = re.exec(s)) { if (/^\s*(回|レップ|rep)/i.test(s.slice(re.lastIndex))) continue; const w = +m[1] + (m[3] ? .5 : 0); if (within(w, lo, 500) && (m[2] || lo >= 20)) xs.push({ w, a: m.index, b: re.lastIndex, u: !!m[2] }); }
  if (xs.some(x => x.u) && xs.length > 2) xs.splice(0, xs.length, ...xs.filter(x => x.u));
  xs.forEach((x, i) => { const seg = s.slice(x.b, i + 1 < xs.length ? xs[i + 1].a : s.length), r = seg.match(/^\D{0,5}?(\d{1,2})\s*(?:回|レップ|rep|発)/i), pre = s.slice(Math.max(0, x.a - 6), x.a); x.r = r && +r[1] >= 1 && +r[1] <= 12 ? +r[1] : 0; x.now = TKNOW.test(seg.slice(0, 22)) || /いま|今|現在|max|ベスト/i.test(pre); x.goal = /目標|→|から$/.test(pre) || TKGOAL.test(seg) && !/しか|限界/.test(seg.slice(0, 14)); });
  const r = {}; if (xs.length >= 2) { const g = xs.filter(x => x.goal).sort((a, b) => b.w - a.w)[0] || [...xs].sort((a, b) => b.w - a.w)[0], c = xs.filter(x => x !== g).sort((a, b) => b.w - a.w)[0]; r.g = g.w; r.w = c.w; r.r = c.r || 1; }
  else if (xs.length) { const x = xs[0], now = TK.k === "b3" && TK.wait.includes("now") ? !(x.goal && !x.now) : TK.k === "b3" && TK.wait.includes("goal") ? false : x.goal && !x.now ? false : x.now || x.r ? true : !(TK.v.w && !TK.v.g); if (now) { r.w = x.w; r.r = x.r || 1; } else r.g = x.w; }
  const t = q.match(/体重の?\s*(\d(?:\.\d+)?)\s*倍/); if (t) r.times = +t[1]; return r;
}

// ===== BIG3 =====
const tkSet = (m, s) => `${r25(m * s.pct)}kg×${s.reps}回×${s.sets}`;
function tkB3() {
  if(!mpUnlocked())return mpOffer("plan");
  const v = TK.v, k = v.l, n = LIFT[k].n, o = b3(), M = tkMe(); TK.k = "b3"; let m = v.w ? rmFrom(v.w, v.r || 1, 0) : 0, from = "";
  if (!m) { const b = liftBest(k, 90); if (b) { m = b.v; from = `記録にあった${dstr(b.d)}の${b.w}kg×${b.r}回から計算したよ。`; } }
  if (v.times && !v.g) { if (M.kg) v.g = r25(M.kg * v.times); else { TK.wait = ["kg"]; return `<p>体重の${v.times}倍だね。体重は何kg？</p>`; } }
  if (!m) { TK.wait = ["now"]; return `<p>${v.g ? `${n}<b>${v.g}kg</b>が目標だね。` : `${n}の計画を作るよ。`}</p><p class="askme"><b>いま、何kgを何回できる？</b>「80kg 5回」のように送ってね。${v.g ? "" : "目標の重さも、いっしょに書いて大丈夫。"}</p>`; }
  if (!v.g) { TK.wait = ["goal"]; const a = r25(m * 1.05), b = r25(m * 1.1); return `<p>${from}いまの1RM（1回だけ挙げられる重さ）は<b>約${m.toFixed(1)}kg</b>だね。</p><p class="askme"><b>何kgを目指す？</b></p>${chips([...new Set([a, b])].filter(x => x > m).map(x => `${x}kgにしたい`))}`; }
  if (v.g <= m) { const g = v.g; v.g = 0; TK.wait = ["goal"]; return `<p>いまの1RMは約${m.toFixed(1)}kgだから、${g}kgはもう挙げられる計算だよ。1回だけの重さに、補助の人かセーフティーバーをつけて挑戦してみよう。</p><p class="askme"><b>その次は、何kgを目指す？</b></p>`; }
  if (!within(m, 20, 450) || v.g > 600) return ""; const t = today(), c0 = b3Check(m, v.g, 56); let d = v.ld, note = "";
  if (!d) { d = t + Math.min(728, Math.max(8, c0.wk) * 7); note = `日にちが無かったから、研究の伸び方で届きそうな長さにしたよ。`; } else if (d - t < 28) { d = t + 28; note = "4週間より短いと、仕上げの時間が足りないから、4週間にしたよ。"; } else if (d - t > 730) d = t + 728;
  const wd = v.wd || (o[k] ? o[k].wd : [0, 3]), G = { m: r1(m), g: v.g, s: t, d, wd, acc: v.acc === 0 ? 0 : 1, done: {}, c: 2 }, ds = b3Days(k, G), W = Math.round((d - t) / 7), ch = b3Check(m, v.g, d - t), wks = [...new Set(ds.map(s => s.w))]; TK.plan = { k, G }; TK.wait = [];
  const rows = []; wks.forEach(w => { const xs = ds.filter(s => s.w === w), key = xs.map(s => tkSet(m, s)).join("|") + xs[0].ph, last = rows[rows.length - 1]; if (last && last.key === key) last.b = w + 1; else rows.push({ key, a: w + 1, b: w + 1, xs, ph: xs[0].ph, light: xs[0].light }); });
  const full = rows.reduce((a, r) => Math.max(a, r.xs.length), 0), at = tries(v.g, v.g);
  return `<p>${from}<b>${n} ${m === v.w ? v.w : `約${m.toFixed(1)}`}kg → ${v.g}kg</b>、${W}週間の計画を組んだよ。</p><p>${b3Verdict(ch, v.g)}${note}</p>
  <div class="tscroll"><table class="btable wide tkplan"><caption>毎週のセット（重さ×回数×セット）</caption><thead><tr><th scope="col">週</th>${Array.from({ length: full }, (_, i) => `<td>${["重い日", "量の日", "中くらいの日"][i]}</td>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${r.a === r.b ? r.a : `${r.a}〜${r.b}`}週<small>${r.light ? "軽めの週" : PHASE[r.ph][0]}</small></th>${Array.from({ length: full }, (_, i) => `<td>${r.xs[i] ? tkSet(m, r.xs[i]) : "–"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
  <p><b>やる日</b>　${wd.map(i => WEEK[i]).join("・")}曜。休憩は3〜5分、<b>あと2回できそうな所</b>で止める。</p>${G.acc ? `<p><b>補助の種目</b>　${LIFT[k].acc.map(x => `${x} 12回×3セット`).join("、")}</p>` : ""}<p><b>${dstr(d)}に挑戦</b>　順調なら ${at.join("kg → ")}kg</p>
  <p><b>食事</b>　${M.kg ? `たんぱく質は1日<b>約${Math.round(M.kg * 1.6)}g</b>（体重${M.kg}kg×1.6g）。` : "たんぱく質は、体重1kgあたり1日約1.6g。"}減量と同時だと伸びにくいから、重さを伸ばす間は食べる量を減らしすぎないでね。クレアチンは1日3〜5g。</p>
  ${o[k] ? `<p class="note">いま入っている${n}の計画（目標${o[k].g}kg）と入れかわるよ。トレの記録は残るよ。</p>` : ""}<div class="btns" style="margin-top:10px">${tkMain("b3", "この計画をトレに入れる")}</div><p class="note">2回目からの重さは、記録した回数に合わせて自動で変わるよ。重いセットは、必ず補助の人かセーフティーバーをつけてね。</p>${refBox([R.currier, R.moes, R.zourdos, R.travis, R.morton, R.murphy])}
  ${chips([wd.length < 3 ? "週3回にして" : "週2回にして", W < 13 ? "3か月でやりたい" : "8週間でやりたい", "食事も決めて", G.acc ? "補助の種目なし" : "補助の種目も入れて"])}`;
}
// BIG3のほかの種目：伸びの見通しと、2日分のセットだけ出す
function tkOther(q) {
  const e = LIB.map(x => x.n).filter(n => n.length > 2 && q.includes(n)).sort((a, b) => b.length - a.length)[0]; if (!e || !TKGOAL.test(q)) return ""; const old = TK.k; TK.k = ""; const x = tkKilos(q, 1); TK.k = old; if (!x.w || !x.g || x.g <= x.w) return "";
  if(!mpUnlocked())return mpOffer("plan");
  const m = rmFrom(x.w, x.r || 1, 0), c = b3Check(x.w, x.g, 56), kg = p => m * p < 40 ? Math.max(1, Math.round(m * p)) : r25(m * p); if (c.need <= 0) return "";
  return `<p><b>${esc(e)} ${x.w}kg → ${x.g}kg</b>（いまの1RMは約${m.toFixed(1)}kg）</p><table class="btable"><tbody><tr><th scope="row">重い日</th><td>${kg(.8)}kg×5回×3セット</td></tr><tr><th scope="row">量の日</th><td>${kg(.7)}kg×10回×3セット</td></tr></tbody></table><p>週に1回ずつ。あと2回できそうな所で止めて、全部のセットで回数をこなせたら、次はいちばん小さい重さだけ増やそう。</p><p>研究の伸び方だと、${Math.min(104, Math.max(4, c.wk))}週間くらいみておくと現実的だよ。</p><p class="note">重さの割合は目安で、2日の分け方はこのサイトの組み方だよ。</p>${refBox([R.currier, R.zourdos, R.moes])}${chips(["食事も決めて"])}`;
}

// ===== 1日の食事・やせる・増やす =====
const TKASK = { male: ["性別", "男性"], age: ["年齢", "28歳"], cm: ["身長", "172cm"], kg: ["体重", "78kg"], bf: ["体脂肪率", "18%"], d: ["大会の日", "4月20日"] };
const tkMissing = ks => { TK.wait = ks; return `<p class="askme"><b>${ks.map(k => TKASK[k][0]).join("・")}を教えて。</b>${ks.length > 1 ? `「${ks.map(k => TKASK[k][1]).join(" ")}」のように、まとめて送って大丈夫。` : `「${TKASK[ks[0]][1]}」のように送ってね。`}</p>`; };
const tkMeals = (P, w) => `<div class="tkmeals">${mealsOf(P, w).map(m => `<div class="meal"><div class="mtime"><b>${hm(m.m)}</b><small>${m.l.join("・") || "食事"}</small></div><div><p><b>P ${m.p}g</b>・F ${m.f}g・C ${m.c}g</p><p class="note">例：${m.list.map(([f, g]) => `${f.n.replace(/（.*/, "")}${g}g`).concat(m.powder ? [`プロテイン（たんぱく質${m.powder}g分）`] : []).join("＋")}</p></div></div>`).join("")}</div>`;
const tkKcal = (w, kg) => `<div class="kpi"><div><small>1日に食べる量</small><b>${yen(w.k)}kcal</b></div><div><small>たんぱく質</small><b>${w.p}g</b></div><div><small>脂質</small><b>${w.f}g</b></div><div><small>炭水化物</small><b>${w.c}g</b></div></div><p class="note">${tkRatio(w, kg)}</p>`;
const tkDayP = () => { const v = TK.v; return { up: v.up === undefined ? 420 : v.up, bed: v.bed === undefined ? 1380 : v.bed, tr: v.tr === undefined ? "" : v.tr, meals: v.meals || 4 }; };
function tkEat(lead) {
  if(!mpUnlocked())return mpOffer("food");
  const v = TK.v, M = tkMe(); TK.k = "eat"; const miss = ["male", "age", "cm", "kg"].filter(k => M[k] === undefined || M[k] === 0 && k !== "male"); if (miss.length) return (lead || `<p>1日の食事を決めよう。</p>`) + tkMissing(miss);
  TK.wait = []; const way = v.way || "keep", r = goalCalc({ gkg: M.kg, gcm: M.cm, gage: M.age, gsex: M.male ? "男性" : "女性", gact: v.act || Object.keys(ACTS)[1], gway: way }); if (!r) return `<p>身長・体重・年齢を確かめて、もう一度送ってね。</p>`; if (r.no) return `<p>${r.no}</p>`;
  let more = ""; if (way === "lose" && v.tg) {
    if (v.tg >= M.kg) v.tg = 0; else if (v.tg / (M.cm / 100) ** 2 < 18.5) return `<div class="why on"><b>${v.tg}kgは、やせすぎの範囲に入るよ</b><span>その身長だと、${Math.ceil(18.5 * (M.cm / 100) ** 2)}kgより下はBMI 18.5未満です。そこまで減らす計画は出していません。体型のことでつらいときは、一人で抱えずに医師や身近な大人に相談してください。</span></div>`;
    else { const wkLoss = Math.max(.05, Math.min(r.cut, r.tdee - r.k) * 7 / 7700), n = Math.ceil((M.kg - v.tg) / wkLoss), end = today() + n * 7; more = `<p><b>${M.kg}kg → ${v.tg}kg</b>は、筋肉を残しやすいこのペース（週に約${wkLoss.toFixed(1)}kg）で、<b>約${n}週間</b>。${dstr(end)}ごろが目安だよ。</p>${v.cd && v.cd < end - 7 ? `<p>${dstr(v.cd)}までだと、${Math.max(v.tg, M.kg - wkLoss * (v.cd - today()) / 7).toFixed(1)}kgくらい。急ぐほど筋肉が減りやすいから、日にちか目標をゆるめるのがおすすめ。</p>` : ""}`; }
  }
  tkKeepMe(M); TK.plan = { k: "eat", r }; const w = { k: r.k, p: r.p, f: r.f, c: r.c };
  return `${lead || ""}<p><b>${way === "lose" ? "筋肉を残してやせる" : way === "gain" ? "筋肉をつけて増やす" : "いまの体重を保つ"}食事</b>（${M.male ? "男性" : "女性"}・${M.age}歳・${M.cm}cm・${M.kg}kg）</p>${more}${tkKcal(w, M.kg)}<p><b>いつ、何を食べる？</b></p>${tkMeals(tkDayP(), w)}<p class="note">例はたんぱく質と炭水化物を合わせたものだよ。野菜や果物、脂質の残りは好みで。</p>${way === "lose" ? "<p>やせる間も、重さと回数はできるだけ落とさないでね。疲れるときは、セット数のほうを減らそう。</p>" : ""}
  <div class="btns" style="margin-top:10px">${tkMain("eat", "この数字を食事の目標にする")}</div><p class="note">カロリーは式からの推定。2〜3週間の体重の動きを見て直してね。</p>${refBox([R.mifflin, R.morton, R.murphy, R.helms14, R.permeal])}${chips([v.tr === undefined && "トレは19時から", v.meals ? "" : "1日5食にして", way !== "lose" && "やせたい", way !== "gain" && "体重を増やしたい"].filter(Boolean))}`;
}

// ===== 大会 =====
function tkPrep() {
  if(!mpUnlocked())return mpOffer("prep");
  const v = TK.v, M = tkMe(), old = prepOf(); TK.k = "prep"; if (v.bf === undefined && num(lastFat())) v.bf = num(lastFat());
  const miss = ["d", "male", "age", "cm", "kg", "bf"].filter(k => k === "d" ? !v.d : k === "bf" ? !v.bf : k === "male" ? M.male === undefined : !M[k]);
  if (miss.length) return `<p>${v.n ? `${esc(v.n)}の大会だね！` : "大会の計画を作ろう！"}${v.d ? `${dstr(v.d)}まで、あと${v.d - today()}日。` : ""}</p>${tkMissing(miss)}${miss.includes("bf") ? `<p class="note">体脂肪率は、体組成計やジムで測った数字で大丈夫。</p>` : ""}`;
  TK.wait = []; const D = tkDayP(), r = prepMake({ d: v.d, n: v.n || CATS2[6], male: M.male, age: M.age, cm: M.cm, kg: M.kg, bf: v.bf, tb: v.tb || (M.male ? 7 : 15), act: v.act || Object.keys(ACTS)[1], up: D.up, bed: D.bed, tr: D.tr, meals: v.meals || 5 }); if (r.no) return `<p>${r.no}</p>`;
  tkKeepMe(M); const { P, L } = r, w = L.wk[0], over = L.goal < P.kg && L.end - L.goal > .3; TK.plan = { k: "prep", P, L };
  return `<p><b>${esc(P.n)}　${dstr(P.d)}</b>まで、あと${P.d - today()}日の計画だよ。</p><p>${L.goal >= P.kg ? "体重はそのままで、食事と練習を続ける形で大丈夫。" : over ? `筋肉を残せる速さ（1週間に体重の1%まで）だと、大会の日は約<b>${L.end}kg</b>まで。目標の${L.goal}kgには${L.min}週間くらい必要だから、大会の日か仕上がりの体脂肪率を見直すのがおすすめ。` : `体重 <b>${P.kg}kg → ${L.end}kg</b>。1週間に体重の${(L.rate * 100).toFixed(1)}%ずつ、筋肉を残しやすい速さ（0.5〜1%）で落とすよ。${L.run < L.N ? `最初の${L.N - L.run}週間は、体重を保って大丈夫。` : ""}`}</p>
  <p><b>今週の食事</b></p>${tkKcal(w, P.kg)}${tkMeals(P, w)}
  <details class="term"><summary>計画表を見る<small>${L.N}週</small></summary><div class="tscroll"><table class="btable wide"><thead><tr><th scope="col">週</th><td>体重</td><td>kcal</td><td>P</td><td>F</td><td>C</td></tr></thead><tbody>${L.wk.map(x => `<tr><th scope="row">${sday(x.d)}〜</th><td>${x.w}</td><td>${yen(x.k)}</td><td>${x.p}</td><td>${x.f}</td><td>${x.c}</td></tr>`).join("")}</tbody></table></div></details>
  <p><b>トレ</b>　重さと回数はできるだけ落とさない。疲れるときは、セット数のほうを減らす。最後の1週間に、水や塩を急に抜くことはしないでね。</p>${w.cut > 500 ? `<p class="note">いまの週は1日${w.cut}kcalの不足。500kcalをこえると筋肉が増えにくくなると報告されているよ。日程に余裕があれば、ゆっくりめに。</p>` : ""}${old ? `<p class="note">いま入っている大会の計画（${dstr(old.d)}）と入れかわるよ。</p>` : ""}
  <div class="btns" style="margin-top:10px">${tkMain("prep", "この計画を使う")}</div><p class="note">めまい、動悸、月経が止まる、食べるのがこわい、などがあるときは中止して受診してね。</p>${refBox([R.helms14, R.chappell, R.escal, R.murphy, R.permeal, R.reds, R.mifflin])}${chips([v.tr === undefined && "トレは19時から", "1日4食にして", `仕上がり${P.male ? 8 : 17}%にして`].filter(Boolean))}`;
}

// ===== 食べたもの・体重 =====
function tkLeft() {
  const t = today(), s = sumOf(foods().filter(x => x[1] === t)), g = goalOn(t); if (!g) return `<p>今日は合計<b>${yen(s[0])}kcal</b>（P${Math.round(s[1])} F${Math.round(s[2])} C${Math.round(s[3])}）。</p>${chips(["食事も決めて", "今日あと何を食べればいい？"].slice(0, 1))}`;
  const left = g.k - s[0], p = Math.round(g.p - s[1]), src = [["鶏むね肉（皮なし・焼き）", 200], ["ツナ缶（水煮）", 140], ["ヨーグルト（無脂肪・無糖）", 400], ["ゆで卵", 150]].map(([n, max]) => { const f = foodBy(n), gr = Math.min(max, Math.ceil(p / f.v[1] * 10) * 10); return [f, gr]; }).filter(([f, gr]) => left <= 0 || f.v[0] * gr / 100 <= left + 50).slice(0, 3);
  return `<p>今日は<b>${yen(s[0])}</b> / ${yen(g.k)}kcal。${left > 0 ? `あと<b>${yen(left)}kcal</b>食べられるよ。` : "目標のカロリーには届いているよ。"}${p > 0 ? `たんぱく質は、あと<b>${p}g</b>。` : "たんぱく質も届いているよ。"}</p>${p > 5 && left > 60 ? `<p>たとえば：${src.map(([f, gr]) => `${f.n.replace(/（.*/, "")}${gr}g（P${Math.round(f.v[1] * gr / 100)}）`).join("、または")}</p>` : ""}`;
}
function tkAte(q) {
  const day = /昨日|きのう/.test(q) ? 1 : 0, sl = /朝|けさ/.test(q) ? 0 : /昼|ランチ/.test(q) ? 1 : /夜|晩|夕/.test(q) ? 2 : /間食|おやつ/.test(q) ? 3 : -1; let s = q.replace(/(今日|昨日|きのう|さっき|いま|今|けさ|今朝)(の|は|に)?/g, "").replace(/(朝|昼|夜|晩|夕)(ごはん|ご飯|飯|食)?(に|は|で|の)/g, "").replace(/(間食|おやつ|ランチ)(に|は|で)/g, "").replace(/を?(食べ|飲み|飲ん|のん|たべ)(まし)?(た|だ)(よ|んだ(けど|よ)?|から)?[。!！]*$/, "").replace(/を?(食事|記録)に(入れ|つけ|残し)て[。]*$/, "").trim();
  const list = [], miss = [];
  { const h = foodHits(s), xs = h.many || [{ ...h.one, x: s }]; xs.forEach(o => { if (o.fs.length) { const f = o.fs[0], g = gramsOf(f, o.a); list.push([f.n, amtText(f, g), nutOf(f, g)]); } else miss.push(o.a.q); }); }
  const none = miss.length ? `<p class="note">「${miss.map(esc).join("」「")}」は食品の表になかったよ。商品や外食は<a class="link" href="#label">成分表示を読む</a>と、次から名前で入れられるよ。</p>` : ""; if (!list.length) return `<p>食べたものを、うまく見つけられなかったよ。</p>${none}`;
  const keepNU = { ...NU }, before = new Set(foods().map(x => x[0])); NU.d = day ? today() - 1 : 0; NU.slot = sl; const ok = putFood(list); Object.assign(NU, keepNU); if (!ok) return `<p>${NOSAVE}</p>`; const add = foods().filter(x => !before.has(x[0])); TK.undo = { k: "food", ids: add.map(x => x[0]) };
  return `<p>${day ? "昨日の" : ""}<b>${SLOT[add[0][2]]}</b>に入れたよ。</p><table class="btable"><tbody>${add.map(x => `<tr><th scope="row">${esc(x[3])} ${esc(x[4])}</th><td>${yen(x[5])}kcal・P${Math.round(x[6])}</td></tr>`).join("")}</tbody></table>${none}${day ? "" : tkLeft()}<div class="btns" style="margin-top:10px"><button class="btn" type="button" data-tk="undo">取り消す</button><a class="btn" href="#food">食事を見る</a></div>`;
}
function tkWeigh(kg) {
  if(!mpUnlocked())return mpOffer("body");
  const t = today(), xs = bodies(), old = xs.find(x => x[0] === t), last = xs.filter(x => x[0] < t).pop(); if (!keep(BK, cleanBody([...xs.filter(x => x[0] !== t), [t, kg]]))) return `<p>${NOSAVE}</p>`; markDay(); TK.undo = { k: "kg", old }; TK.v.kg = kg;
  const P = prepPlan(), i = P ? Math.min(P.N - 1, Math.max(0, Math.floor((t - P.P.s) / 7))) : 0;
  return `<p>今日の体重<b>${kg}kg</b>を残したよ。${last ? `${dstr(last[0])}より${kg >= last[1] ? "+" : "−"}${Math.abs(kg - last[1]).toFixed(1)}kg。` : ""}${P && P.P.d >= t ? `大会の計画では、今週は${P.wk[i].w}kgが目安だよ。` : ""}</p><p class="note">1日の増え減りは、ほとんど水分。7日間の平均で見よう。</p><div class="btns" style="margin-top:10px"><button class="btn" type="button" data-tk="undo">取り消す</button><a class="btn" href="#body">グラフを見る</a></div>`;
}

// 「72kgから65kgに」＝体重を減らす話か（種目の名前が無いときだけ使う）
const tkFall = q => { const k = [...q.matchAll(/(\d{2,3}(?:\.\d)?)\s*(?:kg|キロ|から|→)/gi)].map(x => +x[1]); return k.length > 1 && k[1] < k[0] && within(k[0], 40, 200) && !LIB.some(x => q.includes(x.n)); };

// ===== 入り口 =====
const TKCAT = [[/クラシック\s*フィジーク/, 2], [/フィジーク/, 0], [/ボディビル/, 1], [/ビキニ/, 3], [/フィギュア|ボディフィットネス/, 4], [/ベストボディ/, 5]];
const tkClear = ks => ks.forEach(k => { delete TK.v[k]; });
function talk(raw) {
  const q = tkNorm(raw), v = TK.v, asks = /[?？]\s*$/.test(q), drug = /カフェイン|クレアチン|プロテイン|タンパク|たんぱく|何\s*mg|プレート|1rm/i.test(q); let m;
  // 記録：食べた・体重
  if (m = q.match(/^(?:今日|今朝|けさ)?の?体重(?:は|が|を)?\s*(\d{2,3}(?:\.\d+)?)\s*(?:kg|キロ)?(?:だった|でした|です|だよ|を?(?:記録|残し).*)?[。!！]*$/i)) if (within(+m[1], 25, 250) && !(TK.wait.includes("kg"))) return tkWeigh(+m[1]);
  if (/(食べ|飲ん|のん|たべ)(まし)?(た|だ)(よ|んだ(けど|よ)?|から)?[。!！]*$|(食事|記録)に(入れ|つけ|残し)て[。]*$/.test(q) && q.length < 140 && !/研究|論文|前回/.test(q)) return tkAte(q);
  if (/あと(何|なに|どれ|どのくらい).*食べ|今日の(カロリー|食事|pfc|ごはん)|残り(の)?(カロリー|kcal|たんぱく|タンパク)/i.test(q)) return tkLeft();
  if (/^(やめ|キャンセル|リセット|もういい|中止)/.test(q) && TK.k) { TK.k = ""; TK.wait = []; TK.v = {}; return `<p>わかった、いまの話はここまでにするね。</p>`; }
  // 大会
  const cat = TKCAT.find(x => x[0].test(q)), swim = /泳|水泳|スイム|競泳|マラソン|駅伝|\d+\s*m\b/.test(q), show = !swim && !/とは|違い|歴史|ポージング/.test(q) && (cat && (q.length < 90) || /大会|コンテスト|コンテスト/.test(q) && /減量|絞|仕上げ|食事|計画|出る|出たい|出場|出よう/.test(q));
  if (show && !(asks && /研究|論文/.test(q))) { if (TK.k !== "prep") tkClear(["d", "tb"]); TK.k = "prep"; Object.assign(v, tkBody(q)); if (cat) { v.n = CATS2[cat[1]]; if (cat[1] === 3 || cat[1] === 4) v.male = 0; } const d = tkDay(q); if (d) v.d = d; return tkPrep(); }
  // BIG3の目標
  const l = tkLift(q), kil = l && !drug ? tkKilos(q) : null;
  if (l && !drug && !/研究|論文|フォーム|やり方|違い|どっち/.test(q) && (kil.g || kil.times || kil.w && TKNOW.test(q) && /しか|限界|max|マックス/i.test(q) || /伸びな|停滞|伸び悩|伸ばしたい|強くなり|強くしたい|上がらな|挙がらな|(重く|挙げ|上げ|あげ)たい|(計画|プラン)(を|が|作|立)/.test(q))) {
    if (v.l !== l || TK.k !== "b3") tkClear(["w", "r", "g", "ld", "times", "acc"]); TK.k = "b3"; TK.wait = []; Object.assign(v, { l }, tkBody(q, 1)); ["w", "r", "g", "times"].forEach(k => { if (kil[k]) v[k] = kil[k]; }); const d = tkDay(q), wd = tkWeek(q); if (d) v.ld = d; if (wd) v.wd = wd;
    const lead = !kil.w && !kil.g && /伸びな|停滞|伸び悩|上がらな|挙がらな/.test(q) ? KB.find(k => k[0].test("停滞")) : null, out = tkB3(); return out ? (lead ? `<p class="ansline">${lead[1]}</p>` : "") + out : "";
  }
  const oth = !l && !drug ? tkOther(q) : ""; if (oth) return oth;
  // やせたい・増やしたい・食事を決める
  const lose = !l && /\d\s*(kg|キロ)?\s*(から|→)\s*\d{2,3}(\.\d)?\s*(kg|キロ)/i.test(q) && tkFall(q) || /(^|[\s、。,]|体重を?|もっと|あと\d*k?g?|キロ|kg|で|に|まで)(やせ|痩せ|減量し|落とし|減らし|絞り)たい|ダイエット(したい|の計画|を始め)|減量(の計画|メニュー|プラン|したい)/i.test(q) && !/脚|足|腕|顔|お腹|おなか|もも|部分/.test(q), gain = /増量|バルクアップ|体重を?.{0,6}増やし/.test(q), food = /食事.{0,8}(決め|教え|考え|作|メニュー|プラン|計画|どう|何)|食べ方を|何を?食べ(れば|たら|る)|pfc.{0,8}(決め|教え|いくつ|どのくらい|どれくらい|バランス)|1日.{0,6}(カロリー|kcal).{0,8}(教え|いくつ|どのくらい|どれくらい|何)/i.test(q) && !/寝|眠|試合|レース|前に|前は|後に|研究|論文|記録/.test(q) && !swim;
  if (!drug && (lose || gain || food)) {
    if (lose || gain) { v.way = lose ? "lose" : "gain"; tkClear(["tg", "cd"]); } else if (TK.k === "b3" && !v.way) v.way = "keep"; const b = tkBody(q.replace(/\d+(?:\.\d+)?\s*(?:kg|キロ)/gi, " "), 1); Object.assign(v, b);
    const ks = [...q.matchAll(/(\d{1,3}(?:\.\d)?)\s*(?:kg|キロ)/gi)].map(x => +x[1]), M = tkMe(); if (lose) { const by = q.match(/(\d{1,2}(?:\.\d)?)\s*(?:kg|キロ)(?:くらい|ぐらい|ほど)?(?:を|だけ)?(?:やせ|痩せ|落と|減ら)/i), d = tkDay(q); if (d) v.cd = d; if (ks.length > 1) { v.kg = Math.max(...ks); v.tg = Math.min(...ks); } else if (by && +by[1] < 35) { if (M.kg) v.tg = r1(M.kg - by[1]); else v.less = +by[1]; } else if (ks.length) { if (M.kg && ks[0] < M.kg) v.tg = ks[0]; else v.kg = ks[0]; } } else if (ks.length) v.kg = ks[0];
    const k = lose && !ks.length ? KB.find(x => x[0].test("減量")) : null; return tkEat(k ? `<p class="ansline">${k[1]}</p>` : "");
  }
  // 続きの返事（「28歳 172cm 78kg」「週3回にして」「トレは19時」）
  if (!TK.k || asks || drug || q.length > 90) return ""; const b3k = TK.k === "b3", p = tkBody(q, b3k), d = tkDay(q); let hit = Object.keys(p).length > 0; const nums = (q.match(/\d+(?:\.\d+)?/g) || []).map(Number), want = TK.wait.filter(k => !["male", "d", "now", "goal"].includes(k) && p[k] === undefined), only = /^[\d\s.,、・\/男女性子]+$/.test(q);
  if (only && want.length && !/\//.test(q)) { const free = nums.filter(x => !Object.values(p).includes(x)); if (free.length === want.length) { want.forEach((k, i) => { p[k] = free[i]; }); hit = true; } } if (/^(男|女)性?です?$/.test(q)) { p.male = /男/.test(q) ? 1 : 0; hit = true; }
  if (b3k) {
    const x = TK.wait.includes("kg") ? {} : tkKilos(q), wd = tkWeek(q); if (TK.wait.includes("kg") && nums.length === 1) { p.kg = nums[0]; hit = true; } if ((x.w || x.g || x.times) && (TK.wait.length || TKGOAL.test(q) || /にして|に変え|でお願い/.test(q))) { ["w", "r", "g", "times"].forEach(k => { if (x[k]) p[k] = x[k]; }); if (!TK.wait.length && x.w && !x.g && !TKNOW.test(q)) { p.g = x.w; delete p.w; delete p.r; } hit = true; }
    if (wd) { p.wd = wd; hit = true; } if (/補助/.test(q)) { p.acc = /なし|いらない|外|抜/.test(q) ? 0 : 1; hit = true; }
  }
  if (d) { p[b3k ? "ld" : TK.k === "prep" ? "d" : "cd"] = d; hit = true; } if (!hit) return "";
  Object.assign(v, p); if (v.less && tkMe().kg) { v.tg = r1(tkMe().kg - v.less); delete v.less; } if (p.g) delete v.times; return b3k ? tkB3() : TK.k === "prep" ? tkPrep() : tkEat();
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-tk]"); if (!b) return; const k = b.dataset.tk, P = TK.plan, box = b.parentElement, done = h => { box.outerHTML = `<div class="why on tkdone">${h}</div>`; };
  if (k === "undo") { const u = TK.undo; if (!u) return; if (u.k === "food") saveFoods(foods().filter(x => !u.ids.includes(x[0]))); else keep(BK, cleanBody([...bodies().filter(x => x[0] !== today()), ...(u.old ? [u.old] : [])])); TK.undo = null; done("<b>取り消したよ</b>"); return; }
  if (!P) { done("<b>もう一度、上の内容を送ってね</b>"); return; }
  if (k === "b3" && P.G) { const o = b3(); o[P.k] = P.G; if (!saveB3(o)) return done(`<b>${NOSAVE}</b>`); const n = b3Days(P.k, P.G)[0]; done(`<b>トレに入れたよ！</b><span>最初は${n.d === today() ? "今日" : dstr(n.d)}。その日になると、トレの画面に重さと回数が出るよ。</span><div class="btns"><a class="btn main" href="#log">トレをひらく</a><a class="btn" href="#big3">計画を見る</a></div>`); }
  else if (k === "eat" && P.r) { const o = eat(); o.goal = { k: P.r.k, p: P.r.p, f: P.r.f, c: P.r.c }; done(saveEat(o) ? `<b>食事の目標にしたよ！</b><span>「白米200gと卵2個食べた」と送れば、ここから記録できるよ。</span><div class="btns"><a class="btn main" href="#food">食事をひらく</a></div>` : `<b>${NOSAVE}</b>`); }
  else if (k === "prep" && P.P) { const o = eat(), w = P.L.wk[0]; if (!keep(PRK, P.P)) return done(`<b>${NOSAVE}</b>`); o.goal = { k: w.k, p: w.p, f: w.f, c: w.c, prep: 1 }; saveEat(o); done(`<b>大会の計画に入れたよ！</b><span>食事の目標も、週ごとに自動で変わるよ。</span><div class="btns"><a class="btn main" href="#prep">大会の計画を見る</a></div>`); }
  else done("<b>もう一度、上の内容を送ってね</b>");
});
