// HIITタイマー（#hiit）。時間は時計から毎回計算するので、画面が止まってもずれない

Object.assign(R, {
  tabata: ["Tabata I, et al. (1996). Med Sci Sports Exerc", "10.1097/00005768-199610000-00018"], helg: ["Helgerud J, et al. (2007). Med Sci Sports Exerc", "10.1249/mss.0b013e3180304570"], gunn: ["Gunnarsson TP, Bangsbo J. (2012). J Appl Physiol", "10.1152/japplphysiol.00334.2012"],
});
// 区間：[呼び方, 秒, 種類 w=全力 m=中くらい e=らく r=休み]
const HIITS = {
  tabata: { n: "タバタ", s: "20秒全力・10秒休み×8（4分）", d: "とてもきつい方法です。研究では、固定した自転車を倒れこむ寸前の強さでこぎ、週5日・6週間で、最大酸素摂取量が7増え、無酸素の力が28%伸びました。軽い強さでは、同じ効果は期待できません。", r: "tabata", make: () => Array.from({ length: 8 }, (_, i) => [["全力", 20, "w"], ...(i < 7 ? [["休み", 10, "r"]] : [])]).flat() },
  t102030: { n: "10-20-30", s: "30秒らく→20秒ふつう→10秒全力（約19分）", d: "ランニング向き。5分の区切りを3回、間に2分休みます。走る量を半分に減らしても、7週間で5kmが48秒速くなり、上の血圧も5下がりました。", r: "gunn", make: () => Array.from({ length: 3 }, (_, i) => [...Array.from({ length: 5 }, () => [["らくに", 30, "e"], ["ふつうに", 20, "m"], ["全力", 10, "w"]]).flat(), ...(i < 2 ? [["歩いて休む", 120, "r"]] : [])]).flat() },
  n4x4: { n: "4分×4", s: "4分きつめ・3分らく×4（25分）", d: "全力ではなく、最大心拍数の90〜95%（会話ができない強さ）を4分続けます。週3日・8週間で、最大酸素摂取量が7.2%増えました。", r: "helg", make: () => Array.from({ length: 4 }, (_, i) => [["きつめ", 240, "w"], ...(i < 3 ? [["らくに動く", 180, "e"]] : [])]).flat() },
  own: { n: "自分で決める", s: "秒数と回数を選ぶ", d: "", r: "", make: o => Array.from({ length: o.n }, (_, i) => [["がんばる", o.w, "w"], ...(i < o.n - 1 && o.r ? [["休み", o.r, "r"]] : [])]).flat() },
};
const HIK = "muscle-paper-hiit", HI = { k: "tabata", o: { w: 30, r: 30, n: 10 }, mv: [], run: null, int: 0, lock: null };
const hiLoad = () => { const s = load(HIK, null); if (s && HIITS[s.k]) { HI.k = s.k; const o = s.o || {}; HI.o = { w: within(+o.w, 5, 600) ? +o.w : 30, r: within(+o.r, 0, 600) ? +o.r : 30, n: within(+o.n, 1, 60) ? +o.n : 10 }; HI.mv = (Array.isArray(s.mv) ? s.mv : []).filter(n => typeof n === "string" && LIB_OF.has(n)).slice(0, 8); } };
const clk = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, hiSum = ph => ph.reduce((a, p) => a + p[1], 0);
function hiSetup() {
  const h = HIITS[HI.k], ph = h.make(HI.o), num3 = (k, l, xs, f) => `<label>${l}${picked({ at: `data-hio="${k}"`, l, v: HI.o[k], xs: xs.map(x => [x, f(x)]) })}</label>`;
  return `<div class="sec"><div class="opts hiopts">${Object.entries(HIITS).map(([k, x]) => `<button class="btn" type="button" data-hik="${k}" aria-pressed="${k === HI.k}"><span>${x.n}<small>${x.s}</small></span></button>`).join("")}</div></div>
  <div class="sec"><div class="play"><h2>${h.n}</h2>${h.d ? `<p>${h.d}</p>` : ""}${HI.k === "own" ? `<div class="yrow y3">${num3("w", "がんばる", [10, 15, 20, 30, 40, 45, 60, 90, 120, 180, 240], x => x < 60 ? `${x}秒` : `${x / 60}分`)}${num3("r", "休み", [0, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180], x => !x ? "なし" : x < 60 ? `${x}秒` : `${x / 60}分`)}${num3("n", "くり返し", [3, 4, 5, 6, 8, 10, 12, 15, 20, 30], x => `${x}回`)}</div>` : ""}
  <p>動く時間と休みで<b>${clk(hiSum(ph))}</b>。始める前に、5〜10分のウォームアップをしてください。</p>${HI.mv.length ? picRow(HI.mv) : ""}<div class="btns"><button class="btn main" type="button" data-higo="1">はじめる</button><button class="btn" type="button" data-himv="1">${HI.mv.length ? "種目を選び直す" : "種目を選ぶ（なくてもOK）"}</button>${HI.mv.length ? `<button class="link" type="button" data-himv="0">種目をなしにする</button>` : ""}</div></div>
  <p class="note each" style="margin-top:12px">HIITは体への負担が大きい運動です。心臓の病気や高血圧がある人、妊娠中の人、ふだん運動していない人は、始める前に医師に相談してください。胸の痛み、めまい、強い息苦しさが出たら、すぐにやめます。${EACH}</p>${refBox([R.tabata, R.helg, R.gunn])}</div>`;
}
const HIC = { w: "全力", m: "ふつう", e: "らく", r: "休み", p: "準備" };
function hiState() { const q = HI.run; let t = ((q.pause || Date.now()) - q.at) / 1000, i = 0; while (i < q.ph.length && t >= q.ph[i][1]) { t -= q.ph[i][1]; i++; } return { i, left: i < q.ph.length ? q.ph[i][1] - t : 0 }; }
function hiRunHtml() {
  const q = HI.run, s = hiState(); if (s.i >= q.ph.length) return `<div class="sec"><div class="play">${who("おつかれさま！")}<h2>${esc(q.n)}が終わりました</h2><p>${q.swim ? "息が整ったら、次のセットへ。" : "すぐに止まらず、3〜5分ゆっくり動いて息を整えましょう。"}</p><div class="btns">${q.swim ? `<button class="btn main" type="button" data-hiend="1">メニューにもどる</button>` : `<button class="btn main" type="button" data-hisave="1">記録に残す（${q.min}分）</button><button class="btn" type="button" data-hiend="1">残さずに終わる</button>`}</div></div></div>`;
  const [l, sec, k, mv] = q.ph[s.i], nx = q.ph[s.i + 1], work = q.ph.filter(p => p[2] === "w").length, no = q.ph.slice(0, s.i + 1).filter(p => p[2] === "w").length;
  return `<div class="hirun hi-${k}" id="hiRun"><small id="hiNo">${k === "p" ? "まもなく始まります" : `${no}/${work}本目`}</small><b class="hilab" id="hiLab">${l}</b><b class="hinum${q.swim ? " hisw" : ""}" id="hiNum">${q.swim ? clk(Math.ceil(s.left)) : Math.ceil(s.left)}</b>${mv ? `<div class="himv">${pic(mv)}<span>${esc(mv)}</span></div>` : ""}<p>${q.swim ? (nx ? "0になったら、次の1本を出発" : "これで最後！") : nx ? `次は ${nx[0]} ${nx[1]}秒${nx[3] && nx[3] !== mv ? `・${esc(nx[3])}` : ""}` : "これで最後！"}</p><p id="hiAll"></p><div class="btns"><button class="btn" type="button" data-hipause="1">${q.pause ? "続ける" : "止める"}</button><button class="btn" type="button" data-hiend="1">やめる</button></div></div>`;
}
function openHiit() { if (!HI.run) hiLoad(); openPage("HIITタイマー", "短い全力と休みを、音で知らせます。", `<div id="hiBox"></div>`, "hiit", undefined, ["#log", "トレにもどる"]); hiDraw(); }
function hiDraw() { const b = $("hiBox"); if (!b) return; b.innerHTML = HI.run ? hiRunHtml() : hiSetup(); document.body.classList.toggle("hion", !!HI.run); figs(); }
function hiBeep(f, len) { try { const o = beep.createOscillator(), g = beep.createGain(); g.gain.value = .18; o.frequency.value = f; o.connect(g); g.connect(beep.destination); o.start(); o.stop(beep.currentTime + len); } catch (e) {} }
function hiTick() {
  const q = HI.run; if (!q || q.pause) return; const s = hiState(), sec = Math.ceil(s.left);
  if (s.i !== q.i) { q.i = s.i; q.sec = sec; if (s.i >= q.ph.length) { hiBeep(660, .8); clearInterval(HI.int); hiLock(0); } else hiBeep(q.ph[s.i][2] === "w" ? 1040 : 520, .4); try { navigator.vibrate && navigator.vibrate(q.ph[s.i] && q.ph[s.i][2] === "w" ? [200, 80, 200] : 250); } catch (e) {} hiDraw(); }
  else if (sec !== q.sec) { q.sec = sec; if (sec <= 3 && sec > 0) hiBeep(780, .09); const n = $("hiNum"); if (n) n.textContent = q.swim ? clk(sec) : sec; }
  const a = $("hiAll"); if (a && s.i < q.ph.length) a.textContent = `残り ${clk(Math.ceil(s.left + hiSum(q.ph.slice(s.i + 1))))}`;
}
async function hiLock(on) { try { if (on && navigator.wakeLock) HI.lock = await navigator.wakeLock.request("screen"); else if (!on && HI.lock) { const l = HI.lock; HI.lock = null; await l.release(); } } catch (e) {} }
function hiStop() { clearInterval(HI.int); HI.run = null; hiLock(0); document.body.classList.remove("hion"); }
document.addEventListener("visibilitychange", () => { if (!document.hidden && HI.run && !HI.run.pause) { hiLock(1); hiTick(); } });
// ほかの画面へ行ったら止めておく。もどると続きから
window.addEventListener("hashchange", () => { if (location.hash !== "#hiit") { document.body.classList.remove("hion"); const q = HI.run; if (q && !q.pause) { if (hiState().i >= q.ph.length) return; q.pause = Date.now(); clearInterval(HI.int); hiLock(0); } } });
const hiKeep = () => keep(HIK, { k: HI.k, o: HI.o, mv: HI.mv });
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset, again = () => { const y = scrollY; hiDraw(); scrollTo(0, y); };
  if (D.hik) { HI.k = D.hik; hiKeep(); again(); }
  else if (D.himv === "0") { HI.mv = []; hiKeep(); again(); }
  else if (D.himv) pickMoves(ns => { HI.mv = ns.slice(0, 8); hiKeep(); hiDraw(); }, "whole");
  else if (D.higo) {
    try { beep = beep || new (window.AudioContext || window.webkitAudioContext)(); beep.resume(); } catch (x) { beep = null; }
    stopTimer(); let i = 0; const ph = HIITS[HI.k].make(HI.o).map(p => p[2] === "w" && HI.mv.length ? [...p, HI.mv[i++ % HI.mv.length]] : p); HI.run = { n: HIITS[HI.k].n === "自分で決める" ? "HIIT" : HIITS[HI.k].n, ph: [["準備", 10, "p"], ...ph], at: Date.now(), i: 0, sec: 10, pause: 0, min: Math.max(1, Math.round(hiSum(ph) / 60)) }; clearInterval(HI.int); HI.int = setInterval(hiTick, 100); hiLock(1); hiDraw(); scrollTo(0, 0);
  }
  else if (D.hipause) { const q = HI.run; if (!q) return; if (q.pause) { q.at += Date.now() - q.pause; q.pause = 0; clearInterval(HI.int); HI.int = setInterval(hiTick, 100); hiLock(1); } else { q.pause = Date.now(); clearInterval(HI.int); hiLock(0); } hiDraw(); }
  else if (D.hiend) { const sw = HI.run && HI.run.swim; hiStop(); if (sw) location.hash = "swim"; else hiDraw(); }
  else if (D.hisave) { const q = HI.run; if (!q) return; const ok = saveLogs([...logs(), { id: newId(), d: today(), k: "g", n: q.n === "HIIT" ? "HIIT" : `HIIT（${q.n}）`, x: [["HIIT", [[0, q.min]], 0]], m: HI.mv.join("・"), t: q.min }]); if (!ok) { b.textContent = NOSAVE; return; } markDay(); hiStop(); location.hash = "past"; }
});
document.addEventListener("change", e => { const k = (e.target.dataset || {}).hio; if (!k) return; HI.o[k] = +e.target.value; hiKeep(); hiDraw(); });
