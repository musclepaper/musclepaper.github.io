// 水泳の「はかる」（#swimlab ストップウォッチ・かく回数・テンポ音）と、公式ポイント・泳いだ合計
// 押したときの動きは data-swx・data-swtap。かく回数の記録はトレ記録に sf:[泳ぎ, プール, 回数, 秒] で残す

Object.assign(R, {
  fass23: ["Fassone M, et al. (2023). Front Sports Act Living", "10.3389/fspor.2023.1268146"], huot: ["Huot-Marchand F, et al. (2005). Sports Biomech", "10.1080/14763140508522854"],
});

// ===== World Aquatics ポイント（公式の基準タイム：短水路 2026-09-01〜2027-08-31、長水路 2026-01-01〜12-31） =====
const SWWA = { until: { 25: Date.UTC(2027, 7, 31) / 864e5, 50: Date.UTC(2026, 11, 31) / 864e5 }, t: {
  25: {
    m: { fr: [19.9, 44.84, 98.61, 212.25, 440.46, 846.88], ba: [22.11, 48.16, 105.12], br: [24.95, 55.28, 119.52], fl: [21.32, 47.68, 106.85], im: [0, 49.28, 108.88, 234.81] },
    f: { fr: [22.83, 49.93, 109.36, 230.25, 474, 908.24], ba: [25.23, 54.02, 117.33], br: [28.37, 62.36, 132.5], fl: [23.72, 52.71, 119.32], im: [0, 55.11, 121.63, 255.48] } },
  50: {
    m: { fr: [20.91, 46.4, 102, 219.96, 452.12, 870.67], ba: [23.55, 51.6, 111.92], br: [25.95, 56.88, 125.48], fl: [22.27, 49.45, 110.34], im: [0, 0, 112.69, 242.5] },
    f: { fr: [23.61, 51.71, 112.23, 234.18, 484.12, 920.48], ba: [26.86, 57.13, 123.14], br: [29.16, 64.13, 137.55], fl: [24.43, 54.6, 121.81], im: [0, 0, 125.7, 263.65] } },
} };
// 1000×(基準÷タイム)の3乗。小数は切り捨て（公式の決まり）
function swPts([s, d, c, t], sx) { const b = ((SWWA.t[c] || {})[sx] || {})[s], v = b && b[[50, 100, 200, 400, 800, 1500].indexOf(d)]; return v ? Math.floor(1000 * (v / t) ** 3 + 1e-9) : 0; }
function swPtsHtml(best) {
  const sx = swGet().sx, xs = [...best.values()].filter(b => swPts(b.e, "m")); if (!xs.length) return "";
  const r = sx ? xs.map(b => [b.e, swPts(b.e, sx)]).sort((a, b) => b[1] - a[1]) : [], mx = Math.max(1, ...r.map(x => x[1])), old = [25, 50].some(c => today() > SWWA.until[c] && r.some(x => x[0][2] === c));
  return `<div class="sec" id="swPt"><h2>得意な種目をくらべる</h2><div class="pickone"><span>どちらの基準で計算する？</span>${swxChips("sx", [["m", "男子"], ["f", "女子"]], sx)}</div>${r.length ? `<div class="res" style="margin-top:10px">${bars(r.slice(0, 8).map(([e, p]) => [`${e[1]}m${SWST[e[0]]}（${e[2]}m）`, p / mx * 100, `${p}点`]))}</div>` : ""}
  <p class="note" style="margin-top:8px">World Aquatics（世界水泳連盟）の公式ポイントです。世界記録がもとの基準タイムと同じなら1000点。ちがう距離や泳ぎでも、点数でくらべられます。基準タイムは2026年版${old ? "です。新しい年の点数とは、少しちがうことがあります" : "です"}。25mの種目は、公式の基準がないので出ません。</p><a class="link" href="https://www.worldaquatics.com/swimming/points" target="_blank" rel="noopener">公式の説明を見る</a></div>`;
}

// ===== 泳いだ合計の距離 =====
const SWGOAL = [[1500, "オリンピックのトライアスロンの泳ぎ"], [3800, "アイアンマンレースの泳ぎ"], [10000, "オリンピックのマラソンスイミング"], [15000, "東京湾アクアライン"], [34000, "ドーバー海峡"], [42195, "フルマラソン"], [63000, "琵琶湖のはしからはし"], [100000, "100km"]];
function swSumHtml() {
  const sum = logs().reduce((a, l) => a + (l.k === "s" && l.dist || 0), 0); if (!sum) return "";
  const n = Math.floor(sum / 1e5) + 1, nx = SWGOAL.find(g => g[0] > sum) || [n * 1e5, `${n * 100}km`], done = SWGOAL.filter(g => g[0] <= sum), km = v => `${+(v / 1000).toFixed(1)}km`;
  return `<div class="sec" id="swSum"><h2>これまで泳いだ合計</h2><div class="kpi"><div><small>合計</small><b>${km(sum)}</b></div><div><small>次の目標まで</small><b>${yen(nx[0] - sum)}m</b></div></div><div class="res" style="margin-top:10px">${bars([[nx[1], sum / nx[0] * 100, `${Math.floor(sum / nx[0] * 100)}%`]])}</div>${done.length ? `<p style="margin-top:10px">${done.map(g => `<span class="swgot">✓ ${g[1]}</span>`).join("")}</p>` : ""}<p class="note">距離は、だいたいの長さです。</p></div>`;
}

// ===== はかる =====
const swxChips = (k, xs, v) => `<div class="btns">${xs.map(([a, l]) => `<button class="chip" type="button" data-swx="${k}:${a}" aria-pressed="${String(v) === String(a)}">${l}</button>`).join("")}</div>`;
const SWL = { at: "watch", s: "fr", d: 100, c: 25, u: 50, run: null, end: null, msg: "", tap: [], fs: "fr", fc: 25, int: 0, mute: 0 };
const SWLT = [["watch", "ストップウォッチ"], ["count", "かく回数"], ["tempo", "テンポ音"]], SWCYC = s => s === "br" || s === "fl";
const swUnits = () => [25, 50, 100].filter(u => u >= SWL.c && u <= SWL.d && SWL.d % u === 0 && SWL.d / u <= 60);
function swLabHtml() { return `<div class="sec">${swxChips("at", SWLT, SWL.at)}<button type="button" class="btn" style="margin-top:14px" data-pool="custom">チーム計時（人数とコース数を決める）</button></div>${SWL.at === "watch" ? swWatchHtml() : SWL.at === "count" ? swCountHtml() : mpUnlocked() ? swTempoHtml() : `<div class="sec">${mpOffer("swim")}</div>`}`; }

// ----- ストップウォッチ：押した瞬間（pointerdown）で測る -----
const swSum = (a, n) => a.slice(0, n).reduce((x, y) => x + y, 0);
function swWatchHtml() {
  const L = SWL, q = L.run, ev = `${L.d}m${SWST[L.s]}（${L.c}mプール）`;
  if (L.end) {
    const l = L.end, T = swSum(l, l.length), h = l.length / 2, dif = l.length % 2 ? null : swSum(l.slice(h), h) - swSum(l, h);
    return `<div class="sec"><div class="play"><h2>${ev}</h2><b class="swbig">${swT(T)}</b><table class="btable"><thead><tr><th scope="col">距離</th><td>ラップ</td><td>通過</td></tr></thead><tbody>${l.map((x, i) => `<tr><th scope="row">${(i + 1) * L.u}m</th><td>${swT(x)}</td><td>${swT(swSum(l, i + 1))}</td></tr>`).join("")}</tbody></table>${dif === null ? "" : `<p>後半は前半より<b>${Math.abs(dif).toFixed(2)}秒</b>${dif < 0 ? "速い" : "遅い"}泳ぎでした。</p>`}<div class="btns"><button class="btn main" type="button" data-swx="save:1">このタイムを残す</button><button class="btn" type="button" data-swx="again:1">残さずに、もう一度</button></div><p id="swLOut" aria-live="polite"></p></div><p class="note" style="margin-top:12px">手で押したタイムなので、大会の公式タイムとは少しずれます。</p></div>`;
  }
  if (q) { const n = q.laps.length + 1, N = L.d / L.u, last = q.laps[q.laps.length - 1]; return `<div class="sec"><div class="play swrun"><small>${ev}</small><b class="swbig" id="swNow">0.0</b><p>${last ? `${(n - 1) * L.u}mまで ${swT(swSum(q.laps, q.laps.length))}（ラップ ${swT(last)}）` : "泳いでいます"}</p><button class="btn main swtap" type="button" data-swtap="lap">${n === N ? "ゴール" : `${n * L.u}m`}<small>${n === N ? "着いた瞬間に押す" : "通った瞬間に押す"}</small></button><p id="swLOut" aria-live="polite">${L.msg}</p><div class="btns">${last ? `<button class="btn" type="button" data-swx="undo:1">1つもどす</button>` : ""}<button class="btn" type="button" data-swx="quit:1">やめる</button></div></div></div>`; }
  const ds = swDists(L.s).filter(d => d >= L.c && !(L.c === 50 && L.s === "im" && d === 100)); if (!ds.includes(L.d)) L.d = ds.includes(100) ? 100 : ds[0]; const us = swUnits(); if (!us.includes(L.u)) L.u = us.includes(50) ? 50 : us[0];
  return `<div class="sec"><div class="play"><h2>プールサイドからタイムを測る</h2><div class="pickone"><span>泳ぎ</span>${swxChips("s", Object.entries(SWST), L.s)}</div><div class="pickone"><span>プール</span>${swxChips("c", [[25, "25m"], [50, "50m"]], L.c)}</div><div class="pickone"><span>距離</span>${swxChips("d", ds.map(d => [d, d + "m"]), L.d)}</div>${us.length > 1 ? `<div class="pickone"><span>ラップを押す間隔</span>${swxChips("u", us.map(u => [u, u === L.d ? "ゴールだけ" : `${u}mごと`]), L.u)}</div>` : ""}<button class="btn main swtap" type="button" data-swtap="go">スタート<small>${ev}</small></button><p aria-live="polite">${L.msg}</p></div><p class="note" style="margin-top:12px">測ったタイムは、自己ベストと伸びのグラフにそのまま入れられます。</p></div>`;
}
function swTick() { const q = SWL.run, n = $("swNow"); if (!q) { clearInterval(SWL.int); return; } if (n) { const t = (Date.now() - q.at) / 1000, m = Math.floor(t / 60); n.textContent = m ? `${m}:${(Math.floor(t * 10 % 600) / 10).toFixed(1).padStart(4, "0")}` : (Math.floor(t * 10) / 10).toFixed(1); } }
function swTap(k) {
  const L = SWL, now = Date.now(); L.msg = "";
  if (k === "go") { if (L.run) return; L.run = { at: now, laps: [] }; clearInterval(L.int); L.int = setInterval(swTick, 50); hiLock(1); swDraw(); return; }
  if (k === "lap") {
    const q = L.run; if (!q) return; const t = Math.round((now - q.at) / 10) / 100, x = Math.round((t - swSum(q.laps, q.laps.length)) * 100) / 100;
    if (x / L.u < .36) { swSay("swLOut", "早すぎるので、数えませんでした。"); return; }
    q.laps.push(x); if (q.laps.length >= L.d / L.u) { L.end = q.laps; L.run = null; L.mute = now + 500; clearInterval(L.int); hiLock(0); } swDraw(); return;
  }
  if (k === "beat") { const a = L.tap, l = a[a.length - 1]; if (l && now - l > 5000) a.length = 0; if (l && now - l < 250) return; a.push(now); if (a.length > 7) a.shift(); const b = $("swBeat"); if (b) b.innerHTML = swBeatHtml(); }
}
// ラップはメモに入れる。長いときは2つずつまとめる
function swLapText(l, u) { let a = l, w = u; while (a.length > 1 && a.length % 2 === 0 && a.map(swT).join(" / ").length > 180) { a = a.filter((_, i) => i % 2 === 0).map((x, i) => x + a[i * 2 + 1]); w *= 2; } return a.length < 2 ? "" : `${w}mごと：${a.map(swT).join(" / ")}`.slice(0, 200); }

// ----- かく回数 -----
const swSfOk = e => Array.isArray(e) && Object.hasOwn(SWCNT, e[0]) && [25, 50].includes(e[1]) && Number.isInteger(e[2]) && within(e[2], 4, 200) && Number.isFinite(e[3]) && e[3] / e[1] >= .36 && e[3] / e[1] <= 8;
const SWCNT = { fr: "片手で1回と数える", ba: "片手で1回と数える", br: "1かき1けりで1回と数える", fl: "両手の1かきで1回と数える" };
const swSf = l => swSfOk(l.sf) ? l.sf.slice(0, 4) : null, swBeatSec = () => { const a = SWL.tap; return a.length < 3 ? 0 : (a[a.length - 1] - a[0]) / (a.length - 1) / 1000; };
function swBeatHtml() { const c = swBeatSec(), n = SWL.tap.length, two = !SWCYC(SWL.fs); return c ? `<div class="kpi"><div><small>1分のかき数</small><b>${Math.round(60 / c * (two ? 2 : 1))}回</b></div><div><small>1かきの時間</small><b>${(two ? c / 2 : c).toFixed(2)}秒</b></div></div>` : `<p class="note">${n ? `あと${3 - n}回押すと出ます。` : "3回押すと、かく速さが出ます。"}</p>`; }
function swCountHtml() {
  const L = SWL, two = !SWCYC(L.fs), h = logs().filter(l => l.sf && l.sf[0] === L.fs && l.sf[1] === L.fc).sort((a, b) => a.d - b.d), day = new Map(); h.forEach(l => day.set(l.d, Math.min(l.sf[2] + l.sf[3], day.get(l.d) || 1e9))); const pts = [...day], z = h.length && h[h.length - 1].sf;
  const r = z ? `<div class="sec" id="swCnt"><h2>${L.fc}m${SWST[L.fs]}</h2><div class="kpi"><div><small>1かきで進む</small><b>${(z[1] / z[2]).toFixed(2)}m</b></div><div><small>1かきの時間</small><b>${(z[3] / z[2]).toFixed(2)}秒</b></div><div><small>SWOLF</small><b>${+(z[2] + z[3]).toFixed(1)}</b></div></div><p style="margin-top:10px">SWOLFは「秒＋かいた回数」です。同じ泳ぎ・同じプールなら、小さいほど少ない力で速く進めた目安になります。</p>${pts.length > 1 ? lineChart({ id: "swolf", t: "SWOLF（下へ行くほどよい）", unit: "", dec: 1, ser: [{ n: "SWOLF", c: 1, pts }], from: pts[0][0], to: pts[pts.length - 1][0] }) : `<p class="note">2日分たまると、グラフになります。</p>`}
  <details class="term"><summary>残した回数<small>${h.length}件</small></summary>${h.slice().reverse().map(l => `<div class="nurow"><div class="nuname"><b>${l.sf[2]}回・${swT(l.sf[3])}秒</b><small>${dstr(l.d)}　SWOLF ${+(l.sf[2] + l.sf[3]).toFixed(1)}</small></div><button class="link" type="button" data-swdel="${l.id}">消す</button></div>`).join("")}</details></div>` : "";
  return `<div class="sec"><div class="play"><div class="pickone"><span>泳ぎ</span>${swxChips("fs", Object.entries(SWST).filter(x => x[0] !== "im"), L.fs)}</div><div class="pickone"><span>プール</span>${swxChips("fc", [[25, "25m"], [50, "50m"]], L.fc)}</div><h2>はしからはしまで、何回かいた？</h2><form id="swCForm" class="fields two"><label>かいた回数<input id="swCn" inputmode="numeric" autocomplete="off" maxlength="3" placeholder="18"></label><label>タイム（秒）<input id="swCs" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="20.5"></label><button class="btn main" type="submit" style="grid-column:1/-1">残す</button></form><p class="note">${SWCNT[L.fs]}。</p><p id="swCOut" aria-live="polite">${L.msg}</p></div></div>${r}
  <div class="sec"><div class="play"><h2>泳いでいる人のかく速さ</h2><p>${two ? "右手が水に入るたびに押します。" : "手が前にそろうたびに押します。"}</p><button class="btn main swtap" type="button" data-swtap="beat">かくたびに押す</button><div id="swBeat">${swBeatHtml()}</div><button class="link" type="button" data-swx="totempo:1">この速さをテンポ音にする</button></div></div>
  <div class="sec"><div class="reason"><b>かく回数は、少なければよいわけではない</b><p>トップ選手17人の200mクロールでは、2年でタイムが縮んだとき、平均ではかくテンポが上がり、1かきの距離は変わっていませんでした。回数だけでなく、タイムもいっしょに見ます。</p></div>${refBox([R.huot, R.craig])}<p class="note" style="margin-top:10px">壁をけって進んだ分も入るので、1かきの距離は実際より長めに出ます。SWOLFの「何点なら上手」という決まりは、論文で決まった数字ではありません。身長などでも変わるので、ほかの人ではなく前の自分とくらべてください。${EACH}</p></div>`;
}

// ----- テンポ音：先の音まで予約しておくので、ずれにくい -----
const SWP = { on: 0, int: 0, next: 0, q: [] };
const swTpKeep = v => { const m = swGet(); m.tp = Math.round(Math.max(.4, Math.min(3, v)) * 100) / 100; swKeep(m); return m.tp; };
function swTempoHtml() {
  const t = swGet().tp; return `<div class="sec"><div class="play swrun"><h2>音に合わせてかく</h2><b class="swbig" id="swTp">${t.toFixed(2)}秒</b><p id="swTpN">1分に${Math.round(60 / t)}回</p><div class="btns">${[[-.05, "−0.05"], [-.01, "−0.01"], [.01, "＋0.01"], [.05, "＋0.05"]].map(([v, l]) => `<button class="btn" type="button" data-swx="tp:${v}" aria-label="${l}秒">${l}</button>`).join("")}</div><button class="btn main swtap" type="button" data-swx="play:1">${SWP.on ? "音を止める" : "音を鳴らす"}</button><p id="swLOut" aria-live="polite">${SWL.msg}</p></div>
  <p class="note" style="margin-top:12px">クロールと背泳ぎは、手が水に入るたびに1回。平泳ぎとバタフライは、1かきに1回鳴ると考えて合わせます。数字が小さいほど速いテンポです。</p></div>
  <div class="sec"><h2>使い方</h2><div class="reason"><b>まず、いつもの速さを測る</b><p>「かく回数」で測った「1かきの時間」から始めて、0.01〜0.05秒ずつ変えます。</p></div><div class="reason"><b>速くしすぎると、1かきが短くなる</b><p>若い競泳選手13人の50mクロールでは、いつものテンポより5%速い音に合わせると、1かきで進む距離が短くなりました。</p></div>${refBox([R.fass23])}<div class="reason"><b>スマホは、ぬらさない・落とさない</b><p>プールサイドに置いて鳴らします。水の中では聞こえにくいです。プールの決まりを守り、まわりの人の迷惑にならない音にしてください。画面を消すと、止まることがあります。</p></div><p class="note" style="margin-top:12px">変える幅の0.01〜0.05秒は、論文で決まった数字ではありません。${EACH}</p></div>`;
}
function swBeatOn() {
  if (!SWP.on || !beep) return; const t = swGet().tp, now = beep.currentTime; if (SWP.next <= now) SWP.next = now + .05; SWP.q = SWP.q.filter(x => x[1] > now - 4);
  while (SWP.next < now + 1.6) { try { const o = beep.createOscillator(), g = beep.createGain(); g.gain.value = .25; o.frequency.value = 1320; o.connect(g); g.connect(beep.destination); o.start(SWP.next); o.stop(SWP.next + .06); SWP.q.push([o, SWP.next]); } catch (e) { return; } SWP.next += t; }
}
const swBeatCut = () => { const now = beep ? beep.currentTime : 0, last = SWP.q.filter(x => x[1] <= now).pop(); SWP.q.forEach(([o, at]) => { if (at > now) try { o.stop(0); o.disconnect(); } catch (e) {} }); SWP.q = last ? [last] : []; return last ? last[1] : 0; };
function swBeatStop() { if (!SWP.on) return; SWP.on = 0; clearInterval(SWP.int); swBeatCut(); hiLock(0); }

document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest("[data-swtap]"); if (b && e.button === 0) swTap(b.dataset.swtap); });
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  // キーボードや読み上げから押したとき（指で押した分は pointerdown で数えずみ）
  if (D.swtap) { if (e.detail === 0) swTap(D.swtap); return; }
  if (!D.swx || Date.now() < SWL.mute) return;
  const [k, v] = D.swx.split(":"), L = SWL; L.msg = "";
  if (k === "sx") { const m = swGet(); m.sx = v; swKeep(m); }
  else if (k === "at") { L.at = v; swBeatStop(); }
  else if (k === "s" || k === "fs") { L[k] = v; if (k === "fs") L.tap = []; }
  else if (["c", "d", "u", "fc"].includes(k)) L[k] = +v;
  else if (k === "undo") { if (L.run) L.run.laps.pop(); }
  else if (k === "quit") { if (!D.sure) { D.sure = "1"; b.textContent = "本当にやめる"; return; } L.run = null; clearInterval(L.int); hiLock(0); }
  else if (k === "again") L.end = null;
  else if (k === "save") {
    if (!L.end) return; const t = Math.round(swSum(L.end, L.end.length) * 100) / 100, x = [L.s, L.d, L.c, t]; if (!swTmOk(x)) { swSay("swLOut", "この距離のタイムとしては合わないので、残せません。"); return; }
    const old = swBest(swAll()).get(x.slice(0, 3).join("-")); if (!saveLogs([...logs(), { id: newId(), d: today(), k: "s", n: "水泳", dist: 0, t: 0, best: `${swName(x)} ${swT(t)}`, m: swLapText(L.end, L.u), tm: [x] }])) { swSay("swLOut", NOSAVE); return; }
    markDay(); L.end = null; swSel = x.slice(0, 3).join("-"); L.msg = `${old && t < old.t ? `<b>自己ベスト！ ${(old.t - t).toFixed(2)}秒更新しました。</b>` : "残しました。"}<a class="link" href="#swimtime">伸びを見る</a>`;
  }
  else if (k === "totempo") { const c = swBeatSec(); if (!c) { swSay("swCOut", ""); $("swBeat").innerHTML = `<p>先に、かくたびに3回以上押してください。</p>`; return; } if (mpUnlocked()) swTpKeep(SWCYC(L.fs) ? c : c / 2); L.at = "tempo"; }
  else if (k === "tp") { const t = swTpKeep(swGet().tp + +v); $("swTp").textContent = `${t.toFixed(2)}秒`; $("swTpN").textContent = `1分に${Math.round(60 / t)}回`; if (SWP.on) { const l = swBeatCut(); SWP.next = l ? l + t : 0; swBeatOn(); } return; }
  else if (k === "play") {
    if (SWP.on) swBeatStop();
    else { try { beep = beep || new (window.AudioContext || window.webkitAudioContext)(); beep.resume(); } catch (z) { beep = null; } if (!beep) { swSay("swLOut", "この端末では、音を鳴らせませんでした。"); return; } SWP.on = 1; SWP.next = 0; SWP.q = []; swBeatOn(); clearInterval(SWP.int); SWP.int = setInterval(swBeatOn, 200); hiLock(1); }
    b.textContent = SWP.on ? "音を止める" : "音を鳴らす"; return;
  }
  swDraw();
});
document.addEventListener("submit", e => {
  if (e.target.id !== "swCForm") return; e.preventDefault(); const L = SWL, f = i => $(i).value.normalize("NFKC").trim(), n = f("swCn"), s = f("swCs"), x = [L.fs, L.fc, /^\d+$/.test(n) ? +n : NaN, /^\d+(\.\d{1,2})?$/.test(s) ? +s : NaN];
  if (!(x[2] > 0 && x[3] > 0)) { swSay("swCOut", "回数とタイムを入れてください（例：18回、20.5秒）。"); return; }
  if (!swSfOk(x)) { swSay("swCOut", `${L.fc}mの回数とタイムとしては、合わないようです。確かめてください。`); return; }
  if (!saveLogs([...logs(), { id: newId(), d: today(), k: "s", n: "水泳", dist: 0, t: 0, best: `${L.fc}m${SWST[L.fs]} ${x[2]}回・${swT(x[3])}秒（SWOLF ${+(x[2] + x[3]).toFixed(1)}）`, m: "", sf: x }])) { swSay("swCOut", NOSAVE); return; }
  markDay(); L.msg = "残しました。"; swDraw(); L.msg = "";
});
window.addEventListener("hashchange", () => { if (location.hash !== "#swimlab") { swBeatStop(); SWL.msg = ""; } });
document.addEventListener("visibilitychange", () => { if (!document.hidden && (SWL.run || SWP.on)) { hiLock(1); swBeatOn(); } });
