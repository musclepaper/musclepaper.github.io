// BIG3（#big3）：目標の重さから計画を作り、今日のトレに自動で出す。RPE換算・試合の日・ポイント
// 強さ・回数・調整の決め方は、下の論文の範囲の中で組んだもの。週の並べ方そのものは、このサイトの組み方の例

Object.assign(R, {
  zourdos: ["Zourdos MC, et al. (2016). J Strength Cond Res", "10.1519/JSC.0000000000001049"], helms16: ["Helms ER, et al. (2016). Strength Cond J", "10.1519/SSC.0000000000000218"], currier: ["Currier BS, et al. (2023). Br J Sports Med", "10.1136/bjsports-2023-106807"],
  moes: ["Moesgaard L, et al. (2022). Sports Med", "10.1007/s40279-021-01636-1"], travis: ["Travis SK, et al. (2020). Sports", "10.3390/sports8090125"], burke: ["Burke R, et al. (2023). J Strength Cond Res", "10.1519/JSC.0000000000004564"], andro: ["Androulakis-Korakakis P, et al. (2020). Sports Med", "10.1007/s40279-019-01236-0"],
  colq: ["Colquhoun RJ, et al. (2018). J Strength Cond Res", "10.1519/JSC.0000000000002414"], latella: ["Latella C, et al. (2020). J Strength Cond Res", "10.1519/JSC.0000000000003657"], ipfgl: ["国際パワーリフティング連盟 IPF GL係数（2020年）", "https://www.powerlifting.sport/fileadmin/ipf/data/ipf-formula/IPF_GL_Coefficients-2020.pdf"],
});
const LIFT = {
  bench: { n: "ベンチプレス", s: "ベンチ", also: ["ベンチプレス"], off: 2, acc: ["シーテッドロウ", "トライセプスプレスダウン"] },
  squat: { n: "スクワット", s: "スクワット", also: ["スクワット", "バーベルスクワット"], off: 3, acc: ["座って行うレッグカール", "ケーブルクランチ"] },
  dead: { n: "デッドリフト", s: "デッドリフト", also: ["デッドリフト"], off: 4, acc: ["ラットプルダウン", "バックエクステンション"] },
};
const LIFTS = Object.keys(LIFT), B3K = "muscle-paper-goal", r25 = x => Math.max(20, Math.round(x / 2.5) * 2.5);
// 残り何回か（RIR）を足した「限界の回数」から、1RMの何%かを出す
// ベンチプレスの表 [1RMの%, 限界までの平均回数, 人による差（標準偏差）]：Nuzzo 2024（269研究・7,289人のまとめ）の公開資料 https://osf.io/bxjh9 。100%=1回だけは決まりごと
// 5回は約88%になり、70人の実測（Reynolds 2006：1RM = 1.1307×5RM＋0.7kg）とも合う
const BENCHT = [[100, 1, 0], [95, 2.61, 1.25], [90, 4.12, 1.46], [85, 6.24, 1.71], [80, 8.83, 2], [75, 11.52, 2.33], [70, 14.12, 2.72], [65, 16.67, 3.18], [60, 19.47, 3.71], [55, 22.97, 4.34], [50, 27.48, 5.07]];
const pctLine = T => n => { if (n <= 1) return 1; let i = 1; while (i < T.length - 1 && n > T[i][0]) i++; const [a, x] = T[i - 1], [b, y] = T[i]; return Math.max(.4, x + (n - a) * (y - x) / (b - a)); };
const pctOf = pctLine(BENCHT.map(([p, m]) => [m, p / 100])), rmFrom = (w, r, rir) => w / pctOf(r + rir);
// 人による差：回数が平均より標準偏差1つ分多い人・少ない人として計算し直した幅（この幅の出し方は、このサイトの計算）
const pctFew = pctLine(BENCHT.map(([p, m, s]) => [m - s, p / 100])),pctMany = pctLine(BENCHT.map(([p, m, s]) => [m + s, p / 100]));
const rmRange = (w, r, rir) => { const n = r + rir; return n <= 1 ? null : [w / pctMany(n), w / pctFew(n)]; };
const rmRangeText = (w, r, rir) => { const x = rmRange(w, r, rir); return x ? `<p>回数のばらつきを逆算した参考幅 <b>${Math.round(x[0])}〜${Math.round(x[1])}kg</b>。あなたの実測値がこの範囲に入る保証はありません。</p>` : ""; };
// 作った計画は、途中で重さが飛ばないように、作ったときの式のまま進める（c なし＝Epley式、c:1＝3つの点を結んだ式、c:2＝上の表）
const pctOld = n => n <= 1 ? 1 : 1 / (1 + n / 30), pct3 = pctLine([[1, 1], [5, .88], [8.8, .8], [14.1, .7]]), pctIn = G => G.c === 2 ? pctOf : G.c ? pct3 : pctOld;
// { bench:{m:始めの1RM, g:目標, s:始めた日, d:挑戦する日, wd:[曜日], acc, done:{"週-何回目":[日, その日の推定1RM]}},… }
function cleanB3(o) {
  const r = {}; if (!o || typeof o !== "object") return r;
  LIFTS.forEach(k => { const g = o[k]; if (!g || !within(+g.m, 20, 500) || !within(+g.g, 20, 600) || !Number.isInteger(g.s) || !Number.isInteger(g.d) || !within(g.s, 18000, 40000) || !within(g.d - g.s, 21, 740)) return; const wd = [...new Set((Array.isArray(g.wd) ? g.wd : []).filter(x => Number.isInteger(x) && within(x, 0, 6)))].sort().slice(0, 3); if (!wd.length) return; const done = {}; Object.entries(g.done || {}).slice(0, 400).forEach(([q, v]) => { if (/^(\d{1,3}-\d|test)$/.test(q) && Array.isArray(v) && Number.isInteger(v[0]) && within(+v[1], 10, 700)) done[q] = [v[0], r1(+v[1])]; }); r[k] = { m: r1(+g.m), g: r1(+g.g), s: g.s, d: g.d, wd, acc: g.acc ? 1 : 0, done, ...(g.c ? { c: g.c === 2 ? 2 : 1 } : {}) }; });
  return r;
}
const b3 = () => cleanB3(load(B3K, null)), saveB3 = o => keep(B3K, cleanB3(o));
// 引き継ぎ：こちらにない種目だけ入れる。同じ計画なら、できた印をまぜる
function addB3(o) { const a = b3(), b = cleanB3(o); let ch = 0; LIFTS.forEach(k => { if (!b[k]) return; if (!a[k]) { a[k] = b[k]; ch = 1; } else if (a[k].s === b[k].s && a[k].d === b[k].d) { a[k].done = { ...b[k].done, ...a[k].done }; ch = 1; } }); if (ch) saveB3(a); }

// ===== 計画の中身 =====
const PHASE = { vol: ["量をためる", "6〜8回で、筋肉と土台を作ります。"], str: ["重さに慣れる", "80%をこえる重さを中心にします。"], peak: ["仕上げる", "本番に近い、少ない回数にします。"], tap: ["疲れを抜く", "重さは保ったまま、量を半分くらいに減らします。"] };
function phaseAt(W, w) { const r = W - 1 - w; if (r <= 0) return "tap"; if (r <= (W >= 8 ? 3 : W >= 6 ? 2 : 1)) return "peak"; if (r <= 7) return W < 6 && r > 2 ? "vol" : "str"; return Math.floor((r - 4) / 4) % 2 ? "vol" : "str"; }
// [セット, 回数, 残す回数RIR, 休憩（分）]：1日目=重い日、2日目=量の日、3日目=中くらいの日
const MENU3 = { vol: [[4, 6, 2, 4], [4, 8, 2, 3], [3, 5, 4, 3]], str: [[4, 4, 2, 4], [4, 6, 2, 3], [3, 4, 3, 3]], peak: [[3, 2, 2, 5], [3, 5, 3, 4], [3, 3, 3, 4]], tap: [[2, 2, 2, 5], [2, 3, 3, 4], [1, 2, 3, 4]] };
function b3Days(k, G) {
  const out = [], W = Math.max(3, Math.ceil((G.d - G.s) / 7)), end = G.d - LIFT[k].off; const cnt = {};
  for (let d = G.s; d < end; d++) if (G.wd.includes(wdOf(d))) { const w = Math.floor((d - G.s) / 7), n = cnt[w] = (cnt[w] || 0) + 1, ph = phaseAt(W, w), r = W - 1 - w, x = MENU3[ph][n - 1], light = (ph === "vol" || ph === "str") && r % 4 === 0 && w > 0; out.push({ d, w, n, key: `${w}-${n}`, ph, light, sets: Math.max(1, x[0] - (light ? 1 : 0)), reps: x[1], rir: x[2], rest: x[3], pct: pctIn(G)(x[1] + x[2]) }); }
  return out;
}
// いまの1RMの見積もり：最近2回の平均。2週間より空いたら、5%下げて戻す
function b3Max(G) { const v = Object.entries(G.done).filter(x => x[0] !== "test").map(x => x[1]).sort((a, b) => a[0] - b[0]), xs = [G.m, ...v.map(x => x[1])].slice(-2), last = v.length ? v[v.length - 1][0] : G.s, m = xs.reduce((a, b) => a + b, 0) / xs.length; return { m, back: today() - last > 14, use: today() - last > 14 ? m * .95 : m }; }
const b3Kg = (G, s) => r25(b3Max(G).use * s.pct);
const b3Line = (k, G, s) => `${b3Kg(G, s)}kg × ${s.reps}回 × ${s.sets}セット`;
function b3State() {
  const o = b3(), t = today(), now = [], late = [], test = []; LIFTS.forEach(k => { const G = o[k]; if (!G || t > G.d) return; if (t === G.d) { if (!G.done.test) test.push([k, G]); return; } const ds = b3Days(k, G), a = ds.find(s => s.d === t); if (a) { if (!G.done[a.key]) now.push([k, G, a]); return; } const m = ds.filter(s => s.d < t && s.d >= t - 3 && !G.done[s.key]).pop(), nx = ds.find(s => s.d > t); if (m && !(nx && nx.d === t + 1) && !Object.values(G.done).some(v => v[0] >= m.d)) late.push([k, G, m]); });
  return { now, late, test };
}
// 今日のカード（plan.js の nowState から呼ぶ）
function b3Card(S, v) {
  const { now, late, test } = b3State(), mine = setBy(S, v), more = mine && mine.x.length ? [yBtn(mine, 0, `${esc(mine.n)}をやる`)] : [];
  if (test.length) return { t: `今日は${test.map(x => LIFT[x[0]].s).join("・")}に挑戦する日`, s: test.map(([k, G]) => { const a = tries(b3Max(G).use, G.g); return `${LIFT[k].n}：${a.join("kg → ")}kg`; }).join("<br>") + "<br>補助の人か、セーフティーバーを必ず使ってください。", b: [`<button class="btn main" type="button" data-pogo="test">挑戦を始める</button>`, ...more] };
  const l = now.length ? now : late; if (!l.length) return null;
  return { t: now.length ? `今日は${l.map(x => LIFT[x[0]].s).join("・")}の日` : `${l.map(x => LIFT[x[0]].s).join("・")}の計画がまだです`, x: { x: l.map(x => [LIFT[x[0]].n]) }, s: l.map(([k, G, s]) => `${LIFT[k].n}　<b>${b3Line(k, G, s)}</b>（残り${s.rir}回）`).join("<br>") + (now.length ? "" : `<br>${dstr(l[0][2].d)}の分です。`), b: [`<button class="btn main" type="button" data-pogo="${now.length ? "now" : "late"}">${now.length ? "始める" : "今日やる"}</button>`, ...more] };
}
const tries = (m, g) => { const a = r25(m * .9), b = Math.max(a + 2.5, r25(m * .96)), c = g <= m * 1.035 && g > b ? g : Math.max(b + 2.5, r25(m * 1.01)); return [a, b, c]; };
const warmUp = (w, one) => [[.4, 5], [.6, 3], [.75, 2], ...(one ? [[.85, 1]] : [])].map(([p, r]) => [Math.max(20, Math.round(w * p / 2.5) * 2.5), r]).filter((x, i, a) => x[0] < w && (!i || x[0] > a[i - 1][0]));
function b3Go(which) {
  const st = b3State(), x = [], keys = [];
  if (which === "test") st.test.forEach(([k, G]) => { const a = tries(b3Max(G).use, G.g); keys.push(`${k}:test`); x.push({ n: LIFT[k].n, hi: 0, rest: 5, note: "1回ずつ。失敗したら、その日は終わりにします。", s: [...warmUp(a[0], 1).map(([w, r]) => [String(w), String(r), 0, "u"]), ...a.map(w => [String(w), "1", 0, 0])] }); });
  else st[which === "late" ? "late" : "now"].forEach(([k, G, s]) => {
    const w = b3Kg(G, s); keys.push(`${k}:${s.key}`); x.push({ n: LIFT[k].n, hi: 0, rest: s.rest, note: `あと${s.rir}回できそうな所で止めます。${s.ph === "vol" || s.ph === "str" ? `最後のセットだけは、残り${s.rir}回になるまで続けてOK。その回数で、次の重さが決まります。` : ""}`, s: [...warmUp(w).map(([w, r]) => [String(w), String(r), 0, "u"]), ...Array.from({ length: s.sets }, () => [String(w), String(s.reps), 0, 0])] });
    if (G.acc && s.ph !== "tap") LIFT[k].acc.forEach(n => { if (!x.some(e => e.n === n)) x.push({ n, hi: 12, rest: 2, s: Array.from({ length: s.ph === "peak" ? 2 : 3 }, () => ["", "", 0, 0]) }); });
  });
  if (!x.length) return; const main = x.filter(e => e.note), rest = x.filter(e => !e.note);
  keep(DK, { n: `BIG3 ${keys.map(q => LIFT[q.split(":")[0]].s).join("・")}`, at: Date.now(), m: "", plan: "b3-" + keys.join(","), x: [...main, ...rest] }); at = null; building = false; LT = "log"; if (location.hash === "#log") drawLog(); else location.hash = "log"; scrollTo(0, 0);
}
// 記録を保存したとき（log.js の endLog から呼ぶ）：最後の本番セットから1RMを見積もり直す
function b3Done(plan, x) {
  const o = b3(); let t = ""; plan.slice(3).split(",").forEach(q => {
    const [k, key] = q.split(":"), G = o[k], e = x.find(e => LIFT[k] && LIFT[k].also.includes(e[0])); if (!G || !e) return; const ss = real(e[1]).filter(s => s[0] > 0); if (!ss.length) return;
    if (key === "test") { const b = Math.max(...ss.map(s => s[0])); G.done.test = [today(), b]; t += `<p><b>${LIFT[k].n} ${b}kg</b>${b >= G.g ? `　目標の${G.g}kgを達成しました！` : ""}</p>`; return; }
    const s = b3Days(k, G).find(s => s.key === key); if (!s) return; const l = ss[ss.length - 1], was = b3Max(G).m, est = Math.min(was * 1.06, Math.max(was * .92, l[0] / pctIn(G)(l[1] + (l[1] >= s.reps ? s.rir : 0)))); G.done[key] = [today(), r1(est)]; const now = b3Max(G).m; t += `<p>${LIFT[k].n}の推定1RM　<b>${now.toFixed(1)}kg</b>（目標 ${G.g}kg）</p>`;
  }); saveB3(o); return t;
}

// ===== 目標が現実的か =====
// 研究の計画は6〜10週間で2〜11%の伸び。8週間あたりに直して比べる
function b3Check(m, g, days) { const W = days / 7, need = g / m - 1, per = (g / m) ** (8 / W) - 1; return { W, need, per, v: need <= 0 ? 0 : per <= .05 ? 1 : per <= .11 ? 2 : 3, real: r25(m * 1.05 ** (W / 8) - 1.2), top: r25(m * 1.11 ** (W / 8) - 1.2), wk: Math.ceil(Math.log(g / m) / Math.log(1.05) * 8) }; }
const b3Verdict = (c, g) => c.v === 0 ? "もう届いている重さです。目標を上げてみましょう。" : `いまより<b>${(c.need * 100).toFixed(0)}%</b>増やす目標です。研究の6〜10週間の計画では、2〜11%伸びました。` + (c.v === 1 ? "<b>現実的なペース</b>です。" : c.v === 2 ? "<b>届く人もいる、きつめのペース</b>です。途中の伸びを見て、重さを決めていきます。" : `<b>研究で見られた伸びより速いペース</b>です。この日までなら、${c.real}〜${c.top}kgくらいが目安です。${g}kgには、あと約${c.wk}週間みておくと現実的です。`) + (c.v > 1 ? "（始めたばかりの人は、もっと速く伸びることがあります）" : "");
const B3F = { l: "", wd: null };
function b3Form(o) {
  const free = LIFTS.filter(k => !o[k]); if (!free.length) return ""; const l = free.includes(B3F.l) ? B3F.l : free[0]; B3F.l = l; const b = liftBest(l, 60), wd = B3F.wd || (B3F.wd = [0, 3]);
  return `<form class="play" id="b3Form"><h2>${Object.keys(o).length ? "ほかの種目も計画する" : "目標から計画を作る"}</h2><div class="btns" role="group" aria-label="種目">${free.map(k => `<button class="chip" type="button" data-polift="${k}" aria-pressed="${k === l}">${LIFT[k].n}</button>`).join("")}</div>
  <p class="note">いま挙げられる重さと回数（もう1回もできない所まで）</p><div class="fields two">${inF("b3w", "重さ（kg）", b ? b.w : "", "80")}${inF("b3r", "回数", b ? b.r : "", "5", "numeric")}</div><div class="fields two">${inF("b3g", "目標の重さ（1回・kg）", "", "100")}<label for="b3d">挑戦する日<input type="date" id="b3d" name="b3d" min="${isoOf(today() + 28)}" value="${isoOf(today() + 91)}"></label></div>
  <div class="pickone"><span>やる曜日（週2〜3回がおすすめ）</span><div class="btns">${WEEK.map((w, i) => `<button class="chip day1" type="button" data-poday="${i}" aria-pressed="${wd.includes(i)}">${w}</button>`).join("")}</div></div><label class="ck"><input type="checkbox" id="b3a" checked>背中や腕などの補助種目も入れる</label><div id="b3Res" class="res" aria-live="polite"></div><button class="btn main" type="submit">この計画をトレに入れる</button><p id="b3Out" aria-live="polite"></p></form>`;
}
const liftBest = (k, days) => { let b = null; logs().forEach(l => { if (l.d > today() || l.d <= today() - days) return; (l.x || []).forEach(e => { if (LIFT[k].also.includes(e[0])) real(e[1]).forEach(s => { const v = e1(s); if (v && (!b || v > b.v)) b = { v, w: s[0], r: s[1], d: l.d }; }); }); }); return b; };
function b3Read() { const v = Object.fromEntries(new FormData($("b3Form"))), w = calcNum33(v.b3w), r = calcNum33(v.b3r), g = calcNum33(v.b3g), d = dayOf(v.b3d); return { w, r, g, d, m: within(w, 20, 450) && Number.isInteger(r) && within(r, 1, 12) ? rmFrom(w, r, 0) : 0 }; }
function b3Live() { const f = $("b3Form"); if (!f) return; const v = b3Read(), n = v.d - today(); $("b3Res").innerHTML = !v.m ? `<p class="note">重さと回数（1〜12回）を入れると、1RMの目安が出ます。</p>` : `<p>いまの1RMの目安　<b>約${v.m.toFixed(1)}kg</b></p>${rmRangeText(v.w, v.r, 0)}` + (within(v.g, 20, 600) && n >= 28 ? `<p>${b3Verdict(b3Check(v.m, v.g, n), v.g)}</p>` : ""); }
function b3Plan(k, G) {
  const t = today(), ds = b3Days(k, G), M = b3Max(G), nx = ds.find(s => s.d >= t && !G.done[s.key]), left = G.d - t, pts = [[G.s, G.m], ...Object.entries(G.done).map(x => x[1]).sort((a, b) => a[0] - b[0])].filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i || i === a.length - 1), hit = G.done.test, ch = b3Check(M.m, G.g, Math.max(7, left)), W = Math.max(...ds.map(s => s.w), 0) + 1;
  if (left < 0 || hit) return `<div class="play b3one"><h3>${LIFT[k].n}　目標${G.g}kg</h3><p>${hit ? `結果は<b>${hit[1]}kg</b>でした。${hit[1] >= G.g ? "目標達成です！" : `始めの目安から${(hit[1] - G.m) >= 0 ? "+" : ""}${(hit[1] - G.m).toFixed(1)}kgです。`}` : "挑戦する日がすぎました。"}</p><button class="btn main" type="button" data-podel="${k}" data-sure="1">片づけて、次の目標を決める</button></div>`;
  return `<div class="play b3one"><h3>${LIFT[k].n}　目標${G.g}kg</h3><div class="kpi"><div><small>いまの目安</small><b>${M.m.toFixed(1)}kg</b></div><div><small>挑戦まで</small><b>あと${left}日</b></div></div>${left > 20 && ch.v === 3 ? `<p>${b3Verdict(ch, G.g)}</p>` : ""}${M.back ? `<p class="note">2週間より間があいたので、5%軽い重さから戻します。</p>` : ""}
  ${nx ? `<div class="nextup"><small>${nx.d === t ? "今日" : dstr(nx.d)}・${PHASE[nx.ph][0]}${nx.light ? "（軽めの週）" : ""}</small><b>${b3Line(k, G, nx)}</b><span>1RMの約${Math.round(nx.pct * 100)}%。あと${nx.rir}回できそうな所で止める（RPE${10 - nx.rir}）</span></div>` : `<p>練習は終わりです。${dstr(G.d)}まで、しっかり休みましょう。</p>`}
  ${lineChart({ id: "b3" + k, t: "推定1RM", unit: "kg", dec: 1, from: G.s, to: G.d, lines: [[G.g, `目標 ${G.g}kg`]], ser: [{ n: "推定1RM", c: 1, pts }] })}
  <details class="term"><summary>全部の予定<small>${ds.length}回</small></summary>${Array.from({ length: W }, (_, w) => { const xs = ds.filter(s => s.w === w); return xs.length ? `<div class="b3wk"><b>${w + 1}週目　${PHASE[xs[0].ph][0]}${xs[0].light ? "・軽めの週" : ""}</b>${xs.map(s => `<p${G.done[s.key] ? ' class="ok"' : ""}>${dstr(s.d)}　${G.done[s.key] ? "できた" : b3Line(k, G, s) + `・残り${s.rir}回`}</p>`).join("")}</div>` : ""; }).join("")}<div class="b3wk"><b>${dstr(G.d)}　挑戦する日</b><p>${tries(M.use, G.g).join("kg → ")}kg</p></div><p class="note">重さは、記録した回数に合わせて自動で変わります。</p></details>
  <button class="link" type="button" data-podel="${k}">この計画をやめる</button></div>`;
}

// ===== RPE換算・試合・ポイント =====
const GLC = { m3: [1199.72839, 1025.18162, .00921], w3: [610.32796, 1045.59282, .03048], m1: [320.98041, 281.40258, .01008], w1: [142.40398, 442.52671, .04724] };
const glp = (key, bw, kg) => { const [a, b, c] = GLC[key]; return 100 / (a - b * Math.exp(-c * bw)) * kg; };
const RPES = [10, 9, 8, 7, 6];
const rpeTable = m => `<div class="tscroll"><table class="btable rpe"><caption>${m ? `1RM ${m.toFixed(1)}kgのときの重さ（kg）` : "1RMの何%か"}</caption><thead><tr><th scope="col">回数</th>${RPES.map(r => `<td>RPE${r}<small>残り${10 - r}回</small></td>`).join("")}</tr></thead><tbody>${[1, 2, 3, 4, 5, 6, 8, 10].map(n => `<tr><th scope="row">${n}回</th>${RPES.map(r => { const p = pctOf(n + 10 - r); return `<td>${m ? Math.round(m * p / 2.5) * 2.5 : Math.round(p * 100) + "%"}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
function rpeLive() { const f = $("rpeForm"); if (!f) return; const v = Object.fromEntries(new FormData(f)), w = calcNum33(v.rw), r = calcNum33(v.rr), q = calcNum33(v.rq), ok = RPES.includes(q) && Number.isInteger(r) && within(w, 1, 600) && within(r, 1, 12); $("rpeRes").innerHTML = ok ? `<div class="score">約${rmFrom(w, r, 10 - q).toFixed(1)}kg</div><p>${r}回＋残り${10 - q}回を限界として推定した1RMです。${r + 10 - q > 10 ? "合計11回以上は誤差が大きくなります。" : ""}</p>${rmRangeText(w, r, 10 - q)}${rpeTable(rmFrom(w, r, 10 - q))}` : (v.rw || v.rr ? `<p class="note">重量1〜600kg、回数1〜12の整数を入力してください。下の表は重量ではなく割合です。</p>` : "") + rpeTable(0); }
function glLive() {
  const f = $("glForm"); if (!f) return; const v = Object.fromEntries(new FormData(f)), male = v.gls === "男性", bw = calcNum33(v.glb), a = [v.gl0,v.gl1,v.gl2].map(x => !String(x).trim() ? 0 : within(calcNum33(x), 0, 999) ? calcNum33(x) : NaN), sum = a[0] + a[1] + a[2], ok = bw >= (male ? 40 : 35) && bw <= 250;
  $("glRes").innerHTML = !ok || !sum ? `<p class="note">体重は${male?40:35}〜250kg、各重量は0〜999kgの数字のみ。記録がない種目は空欄です。</p>` : (a.every(Boolean) ? `<div class="score">${glp(male ? "m3" : "w3", bw, sum).toFixed(1)}点</div><p>合計${yen(sum)}kg（体重の${(sum / bw).toFixed(1)}倍）のIPF GLポイントです。</p>` : "") + (a[1] ? `<p>ベンチだけ　<b>${glp(male ? "m1" : "w1", bw, a[1]).toFixed(1)}点</b></p>` : "") + `<p class="note">体重のちがう人どうしを比べる点数で、その体重の世界トップ選手が100点くらいです。ノーギアの係数を使っています。</p>` + a.map((x, i) => x ? `<p>${LIFT[["squat", "bench", "dead"][i]].s}の試技の例　<b>${tries(x, 0).join(" → ")}kg</b></p>` : "").join("") + `<p class="note">試技は、1本目90%・2本目96%・3本目で自己ベスト更新をねらう形です。よく使われる決め方で、論文で決まった数字ではありません。</p>`;
}
function openBig3() {
  const y = view === "page" && baseHash === "big3" ? scrollY : 0, o = b3(), best = LIFTS.map(k => [k, liftBest(k, 90)]), has = best.filter(x => x[1]), sum = has.length === 3 ? has.reduce((a, x) => a + x[1].v, 0) : 0, order = ["squat", "bench", "dead"];
  openPage("BIG3", "ベンチプレス・スクワット・デッドリフトの重さを伸ばすページです。", `${has.length ? `<div class="sec"><div class="kpi">${best.map(([k, b]) => `<div><small>${LIFT[k].s}</small><b>${b ? `${Math.round(b.v)}kg` : "–"}</b>${b && num(lastKg()) ? `<small>体重の${(b.v / num(lastKg())).toFixed(2)}倍</small>` : ""}</div>`).join("")}</div><p class="note">最近90日の記録から推定した1RMです。${sum ? `合計は約${yen(sum)}kg。` : ""}</p></div>` : ""}
  ${Object.keys(o).length ? `<div class="sec"><h2>進行中の計画</h2>${LIFTS.filter(k => o[k]).map(k => b3Plan(k, o[k])).join("")}</div>` : ""}<div class="sec">${b3Form(o)}</div>
  <div class="sec"><details class="term"><summary>RPE・RIR・1RMの換算</summary><form id="rpeForm"><p>RPEは、セットのきつさの点数です。10が限界、9は「あと1回できた」、8は「あと2回」。残りの回数をRIRといいます。</p><div class="fields three">${inF("rw", "重さ（kg）", "", "80")}${inF("rr", "回数", "", "5", "numeric")}${inS("rq", "きつさ", RPES.map(r => [r, `RPE${r}（残り${10 - r}回）`]), 8)}</div><div class="res" id="rpeRes" aria-live="polite"></div><p class="note">269研究・約7,000人のまとめにある、ベンチプレスの表をもとにしています。5回の重さは1RMの約88%で、70人の実測とも合います。同じ%でもできる回数は人によって違い、ベンチの80%では2回ほどずれます。スクワットとデッドリフトも同じ表で計算するので、ずれが大きくなることがあります。2〜5回の重さから出すと、当たりやすくなります。残りの回数は、始めたばかりの人ほどずれやすいです。</p></form></details>
  <details class="term"><summary>試合の試技とポイント</summary><form id="glForm"><div class="fields two">${inS("gls", "性別", ["男性", "女性"], (load("muscle-paper-calc", {}).me || {}).sex || (load("muscle-paper-calc", {}).kcal2 || {}).sex)}${inF("glb", "体重（kg）", meVal("kg"), "74")}</div><div class="fields three">${order.map((k, i) => { const b = best.find(x => x[0] === k)[1]; return inF("gl" + i, LIFT[k].s, b ? r25(b.v) : "", ["120", "90", "150"][i]); }).join("")}</div><div class="res" id="glRes" aria-live="polite"></div></form></details>
  <details class="term"><summary>どうしてこの計画？</summary><p><b>重い日を入れる</b>　178本の研究のまとめでは、1RMの80%をこえる重さを、数セット、週3回の組み合わせが、筋力でいちばん上位でした。</p><p><b>日ごとに変える</b>　計画的に変えるほうが、変えないより1RMが伸びました。経験者では、日ごとに変える形がより伸びました。</p><p><b>限界まで行かない</b>　残り1〜3回で止めます。最後のセットの回数で、次の重さを決めます。</p><p><b>最後の1週間は減らす</b>　重さは保って量を減らし、ベンチは2日、デッドリフトは4日前から休みます。1週間をこえて休むと、力が落ち始めます。</p><p class="note">4週ごとの軽めの週と、週の並べ方は、研究で「これが一番」と決まったものではなく、このサイトの組み方です。</p></details>${refBox([R.currier, R.moes, R.zourdos, R.helms16, R.travis, R.burke, R.andro, R.colq, R.latella, R.reynolds, R.nuzzo, R.ipfgl])}
  <p class="note each">重い重さは、必ずセーフティーバーか補助の人をつけてください。痛みがある日はやめます。18歳未満の人は、大人の指導のもとで、軽めから始めてください。${EACH}</p></div>`, "big3", undefined, ["#log", "トレにもどる"]);
  b3Live(); rpeLive(); glLive(); if (y) scrollTo(0, y);
}
document.addEventListener("input", e => { const f = e.target.form; if (!f) return; if (f.id === "b3Form") b3Live(); else if (f.id === "rpeForm") rpeLive(); else if (f.id === "glForm") glLive(); });
document.addEventListener("submit", e => {
  if (e.target.id === "rpeForm" || e.target.id === "glForm") return e.preventDefault(); if (e.target.id !== "b3Form") return; e.preventDefault(); const v = b3Read(), no = t => { $("b3Out").textContent = t; }, n = v.d - today();
  if (!v.m) return no("いまの重さと回数（1〜12回）を入れてください。"); if (v.m > 500) return no("保存できる計画は推定1RMが500kgまでです。"); if (!within(v.g, 20, 600)) return no("目標の重さを入れてください。"); if (v.g <= v.m) return no(`いまの目安（約${v.m.toFixed(1)}kg）より重い目標にしてください。`); if (!(n >= 28)) return no("挑戦する日は、4週間より先にしてください。"); if (n > 730) return no("挑戦する日は、2年以内にしてください。"); if (!B3F.wd.length) return no("やる曜日を選んでください。");
  const o = b3(); o[B3F.l] = { m: r1(v.m), g: v.g, s: today(), d: v.d, wd: B3F.wd, acc: $("b3a").checked ? 1 : 0, done: {}, c: 2 }; if (!saveB3(o)) return no(NOSAVE); B3F.l = ""; openBig3(); scrollTo(0, 0);
});
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (D.pogo) { if (draft() && !D.sure) { D.sure = "1"; b.textContent = "書きかけの記録を消して始める"; return; } b3Go(D.pogo); }
  else if (D.polift) { B3F.l = D.polift; const y = scrollY; $("b3Form").outerHTML = b3Form(b3()); b3Live(); scrollTo(0, y); }
  else if (D.poday) { const i = +D.poday, a = B3F.wd; if (a.includes(i)) B3F.wd = a.filter(x => x !== i); else if (a.length < 3) B3F.wd = [...a, i].sort(); else { $("b3Out").textContent = "1つの種目は、週3回までです。"; return; } document.querySelectorAll("[data-poday]").forEach(x => x.setAttribute("aria-pressed", B3F.wd.includes(+x.dataset.poday))); }
  else if (D.podel) { if (!D.sure) { D.sure = "1"; b.textContent = "本当にやめる（トレの記録は残ります）"; return; } const o = b3(); delete o[D.podel]; saveB3(o); openBig3(); }
});
