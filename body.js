// 食事（#food）・体（#body）・大会の準備（#prep）。食品の数字は foods.js（日本食品標準成分表）、計算の数字は PubMed で確認した論文だけを使う

Object.assign(R, {
  helms14: ["Helms ER, et al. (2014). J Int Soc Sports Nutr", "10.1186/1550-2783-11-20"], chappell: ["Chappell AJ, et al. (2018). J Int Soc Sports Nutr", "10.1186/s12970-018-0209-z"], escal: ["Escalante G, et al. (2021). BMC Sports Sci Med Rehabil", "10.1186/s13102-021-00296-y"],
  murphy: ["Murphy C, Koehler K. (2022). Scand J Med Sci Sports", "10.1111/sms.14075"], hall: ["Hall KD. (2008). Int J Obes", "10.1038/sj.ijo.0803720"], hulmi: ["Hulmi JJ, et al. (2017). Front Physiol", "10.3389/fphys.2016.00689"], rossow: ["Rossow LM, et al. (2013). Int J Sports Physiol Perform", "10.1123/ijspp.8.5.582"],
  permeal: ["Schoenfeld BJ, Aragon AA. (2018). J Int Soc Sports Nutr", "10.1186/s12970-018-0215-1"], trom: ["Trommelen J, et al. (2023). Cell Rep Med", "10.1016/j.xcrm.2023.101324"], snij: ["Snijders T, et al. (2019). Front Nutr", "10.3389/fnut.2019.00017"],
  jsh: ["日本高血圧学会 JSH2025 (2025). Hypertens Res", "10.1038/s41440-025-02331-8"], reds: ["Mountjoy M, et al. (2023). Br J Sports Med", "10.1136/bjsports-2023-106994"],
});
const refBox = rs => `<details class="term refs"><summary>もとにした研究<small>${rs.length}本</small></summary><div class="srcs">${rs.map(refLink).join("")}</div></details>`;
const NOSAVE = "保存できませんでした。端末の空きか、プライベートモードを確かめてください。";

// ===== 声で入れる：使える端末だけにボタンを出す =====
const MicSR = window.SpeechRecognition || window.webkitSpeechRecognition;
const MIC_SVG = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>`;
const micBtn = (id, label) => MicSR ? `<button class="btn mic" type="button" data-mic="${id}" aria-label="声で入れる">${MIC_SVG}${label ? `<span>${label}</span>` : ""}</button>` : "";
const micMsg = id => `<p class="note" id="${id}Mic" aria-live="polite"></p>`;
let micOn = null; if (MicSR) { $("askMic").innerHTML = MIC_SVG; $("askMic").hidden = false; }
// 相談は下書きだけを更新する。送信は既存のフォーム操作に任せる。
function listenQuestion(button) {
  if (micOn) { micOn.stop(); return; }
  const input = $("askIn"), note = $("askInMic");
  const icon = button.innerHTML, label = button.getAttribute("aria-label");
  const scope = new AbortController(), opts = { signal: scope.signal };
  let recognizer, idle, restart, limit, last = input.value;
  const ready = "下書きを確認して「聞く」を押してください。マイクで続きを入力できます。";
  const retry = "音声入力が止まりました。マイクを押すと続けられます。";
  const session = { stop: () => finish(input.value ? ready : retry) };

  function finish(message) {
    if (micOn !== session) return;
    micOn = null;
    scope.abort();
    clearTimeout(idle); clearTimeout(restart); clearTimeout(limit);
    button.classList.remove("on");
    button.innerHTML = icon;
    button.setAttribute("aria-label", label);
    note.textContent = message;
    // 認識途中の文字も画面に残し、停止後の遅い通知は無視する。
    try { recognizer?.abort(); } catch {}
  }
  function resetIdle() {
    clearTimeout(idle);
    idle = setTimeout(session.stop, 30000);
  }
  function begin() {
    if (micOn !== session) return;
    if (document.hidden || !button.isConnected || input.value !== last) return finish("");
    const prefix = last;
    let r, heard = false;
    const current = () => micOn === session && recognizer === r;
    try {
      r = recognizer = new MicSR();
      r.lang = "ja-JP";
      r.continuous = true;
      r.interimResults = true;
      r.maxAlternatives = 1;
      r.onresult = e => {
        if (!current()) return;
        if (input.value !== last || document.hidden || !button.isConnected) return finish("");
        // results は今回の開始からの全文。途中結果は置き換え、二重に追記しない。
        const words = Array.from(e.results, x => x[0].transcript).join("");
        if (!words.trim()) return;
        heard = true;
        last = input.value = prefix + words;
        input.scrollLeft = input.scrollWidth;
        resetIdle();
      };
      r.onerror = e => {
        if (!current()) return;
        finish(["not-allowed", "service-not-allowed"].includes(e.error)
          ? "マイクを使用できません。キーボードから入力してください。" : retry);
      };
      r.onend = () => {
        if (!current()) return;
        recognizer = null;
        // 連続認識でも文ごとに終了するブラウザに対応。無音・エラー時には繰り返さない。
        if (!heard) return session.stop();
        restart = setTimeout(begin, 250);
      };
      r.start();
    } catch { finish(retry); }
  }

  micOn = session;
  button.classList.add("on");
  button.textContent = "停止";
  button.setAttribute("aria-label", "音声入力を停止");
  note.textContent = "音声入力中。「停止」で下書きに残ります。自動送信しません。音声はブラウザのサービスが文字に変換します。";
  input.addEventListener("input", () => finish(""), opts);
  input.form.addEventListener("submit", () => finish(""), { ...opts, capture: true });
  window.addEventListener("hashchange", session.stop, opts);
  window.addEventListener("pagehide", session.stop, opts);
  document.addEventListener("visibilitychange", () => { if (document.hidden) session.stop(); }, opts);
  resetIdle();
  limit = setTimeout(session.stop, 180000);
  begin();
}
$("askForm").addEventListener("submit", () => { $("askInMic").textContent = ""; });
$("askIn").addEventListener("input", () => { $("askInMic").textContent = ""; });


function listen(id, b, done) {
  const say = t => { const o = $(id + "Mic"); if (o) o.textContent = t; }, off = () => { b.classList.remove("on"); micOn = null; clearTimeout(tm); };
  if (micOn) { micOn.stop(); return; } let got = "", r, tm = 0; const sorry = "聞き取れませんでした。キーボードのマイクのボタンでも、声で入れられます。";
  try { r = new MicSR(); r.lang = "ja-JP"; r.interimResults = true; r.maxAlternatives = 1; } catch (e) { say(sorry); return; }
  r.onresult = e => { got = [...e.results].map(x => x[0].transcript).join(""); say(`「${got}」`); if (e.results[e.results.length - 1].isFinal) { r.stop(); } };
  r.onerror = e => { say(e.error === "not-allowed" || e.error === "service-not-allowed" ? "この画面ではマイクを使えません。キーボードのマイクのボタンを使ってください。" : sorry); };
  r.onend = () => { off(); if (got) done(got); };
  micOn = r; b.classList.add("on"); say("話してください…（声は、ブラウザの会社のしくみで文字になります）"); tm = setTimeout(() => { if (micOn === r && !got) { try { r.abort(); } catch (e) {} off(); say(sorry); } }, 9000);
  try { r.start(); } catch (e) { off(); say(sorry); }
}
// 「80キロ8回」「100キロを5回」
function parseSet(t) { const s = t.normalize("NFKC"), w = s.match(/(\d+(?:\.\d+)?)\s*(?:kg|キロ|㎏)(半)?/i), r = s.match(/(\d{1,3})\s*(?:回|かい|レップ|分|秒)/); return [w ? +w[1] + (w[2] ? .5 : 0) : null, r ? +r[1] : null]; }

// ===== 保存の形 =====
// 食事：[[id, 日, 朝0 昼1 夜2 間食3, 名前, 量, kcal, P, F, C],…]
// 食事の設定：{ own:[[名前, 量の呼び方, g（わからないとき0）, kcal, P, F, C],…], goal:{k,p,f,c,t} }
// 体：[[日, 体脂肪率, 血圧の上, 血圧の下],…]（0は未記入。体重は today.js の muscle-paper-body）
const FDK = "muscle-paper-food", EK = "muscle-paper-eat", VK = "muscle-paper-vital", PRK = "muscle-paper-prep";
const SLOT = ["朝", "昼", "夜", "間食"], r1 = x => Math.round(x * 10) / 10;
const nut = (v, max) => { const x = +v; return isFinite(x) && x > 0 ? Math.min(max, r1(x)) : 0; };
const cleanFoods = xs => { const seen = new Set(); return (Array.isArray(xs) ? xs : []).filter(x => Array.isArray(x) && /^[a-z0-9]{5,20}$/.test(x[0]) && !seen.has(x[0]) && Number.isInteger(x[1]) && within(x[1], 18000, 40000) && typeof x[3] === "string" && x[3] && seen.add(x[0])).map(x => [x[0], x[1], SLOT[x[2]] ? x[2] : 3, x[3].slice(0, 40), String(x[4] || "").slice(0, 20), nut(x[5], 20000), nut(x[6], 2000), nut(x[7], 2000), nut(x[8], 3000)]); };
let FDC = null, FDS = null; // 食事は数が多くなるので、同じ中身なら読み直さない
const foods = () => { let s = null; try { s = localStorage.getItem(FDK); } catch (e) {} if (!FDC || s !== FDS) { FDC = cleanFoods(load(FDK, [])); FDS = s; } return FDC; };
const saveFoods = xs => { FDC = null; return keep(FDK, xs.sort((a, b) => a[1] - b[1])); };
const DAYSUM = "この日の合計";
// 引き継ぎコード用：60日より前は、1日の合計にまとめて短くする
function packFoods() {
  const old = today() - 60, by = new Map(), out = []; foods().forEach(x => { if (x[1] >= old || x[3] === DAYSUM) out.push(x); else { const s = by.get(x[1]) || ["t" + x[1], x[1], 3, DAYSUM, "", 0, 0, 0, 0]; [5, 6, 7, 8].forEach(i => { s[i] = r1(s[i] + x[i]); }); by.set(x[1], s); } });
  return [...by.values(), ...out];
}
function addFoods(xs) { const old = foods(), has = new Set(old.map(x => x[0])), days = new Set(old.map(x => x[1])), sums = new Set(old.filter(x => x[3] === DAYSUM).map(x => x[1])), add = cleanFoods(xs).filter(x => !has.has(x[0]) && (x[3] === DAYSUM ? !days.has(x[1]) : !sums.has(x[1]))); return add.length && saveFoods([...old, ...add]) ? add.length : 0; }
function cleanEat(o) {
  const r = { own: [], goal: null, sets: [], day: null, did: null }; if (!o || typeof o !== "object") return r; const seen = new Set(), sseen = new Set();
  (Array.isArray(o.own) ? o.own : []).slice(0, 300).forEach(x => { if (Array.isArray(x) && typeof x[0] === "string" && x[0].trim() && !seen.has(x[0])) { seen.add(x[0]); r.own.push([x[0].slice(0, 40), String(x[1] || "1つ").slice(0, 16), nut(x[2], 5000), nut(x[3], 9000), nut(x[4], 900), nut(x[5], 900), nut(x[6], 2000)]); } });
  const g = o.goal; if (g && within(+g.k, 500, 9000)) r.goal = { k: Math.round(g.k), p: Math.round(nut(g.p, 900)), f: Math.round(nut(g.f, 900)), c: Math.round(nut(g.c, 2000)), prep: g.prep ? 1 : 0 };
  if(r.goal && g.via67){const meta=meal67.proof({...r.goal,via67:g.via67});if(meta)r.goal.via67=meta}
  // day：食べる時刻のもと（分）。did：今日の献立で [日, 食べた番号, 食べない番号, 献立の変え方]
  const D = o.day, mn = x => Number.isInteger(x) && within(x, 0, 1439); if (D && mn(D.up) && mn(D.bed)) r.day = { up: D.up, bed: D.bed, tr: mn(D.tr) ? D.tr : "", meals: within(+D.meals, 3, 6) ? Math.round(D.meals) : 4 };
  if (Array.isArray(o.did) && Number.isInteger(o.did[0])) { const ns = a => (Array.isArray(a) ? a : []).filter(x => Number.isInteger(x) && within(x, 0, 99)).slice(0, 6); r.did = [o.did[0], ns(o.did[1]), ns(o.did[2]), ns(o.did[3])]; }
  (Array.isArray(o.sets) ? o.sets : []).slice(0, 30).forEach(s => {
    if (!s || !/^[a-z0-9]{5,20}$/.test(s.id) || sseen.has(s.id) || typeof s.n !== "string" || !s.n.trim() || !Array.isArray(s.xs)) return;
    const xs = s.xs.slice(0, 20).filter(x => Array.isArray(x) && typeof x[0] === "string" && x[0].trim()).map(x => [x[0].slice(0, 40), String(x[1] || "").slice(0, 20), nut(x[2], 20000), nut(x[3], 2000), nut(x[4], 2000), nut(x[5], 3000)]);
    if (xs.length) { sseen.add(s.id); r.sets.push({ id: s.id, n: s.n.trim().slice(0, 30), xs }); }
  });
  return r;
}
const eat = () => cleanEat(load(EK, null)), saveEat = o => keep(EK, cleanEat(o));
function addEat(o) { const a = eat(), b = cleanEat(o), has = new Set(a.own.map(x => x[0])), add = b.own.filter(x => !has.has(x[0])), shas = new Set(a.sets.map(s => s.id)), sadd = b.sets.filter(s => !shas.has(s.id)); if (add.length || sadd.length || (!a.goal && b.goal) || (!a.day && b.day)) saveEat({ own: [...a.own, ...add], goal: a.goal || b.goal, day: a.day || b.day, did: a.did, sets: [...a.sets, ...sadd] }); }
const cleanVital = xs => { const m = new Map(); (Array.isArray(xs) ? xs : []).forEach(x => { if (!Array.isArray(x) || !Number.isInteger(x[0]) || !within(x[0], 18000, 40000)) return; const f = within(+x[1], 2, 70) ? r1(+x[1]) : 0, s = within(+x[2], 50, 280) ? Math.round(x[2]) : 0, d = within(+x[3], 30, 180) ? Math.round(x[3]) : 0; if (f || s && d) m.set(x[0], [x[0], f, s && d ? s : 0, s && d ? d : 0]); }); return [...m.values()].sort((a, b) => a[0] - b[0]).slice(-3000); };
const vitals = () => cleanVital(load(VK, []));
function addVitals(xs) { const old = vitals(), has = new Set(old.map(x => x[0])), add = cleanVital(xs).filter(x => !has.has(x[0])); return add.length && keep(VK, cleanVital([...old, ...add])) ? add.length : 0; }
const sumOf = xs => xs.reduce((a, x) => [a[0] + x[5], a[1] + x[6], a[2] + x[7], a[3] + x[8]], [0, 0, 0, 0]);

// ===== 食品をさがす =====
// 1つの食品：{ n, v:100gあたり[kcal,P,F,C], por:[[呼び方, g]], own, cnt:1ならgがわからず「1個分」で数える }
const ownFood = x => { const g = x[2] || 100; const m=!x[2]&&x[1].match(/^(\d+(?:\.\d+)?)(ml|個|袋|本|切れ|枚|包|食|杯|缶|箱|パック|粒|つ)$/i); return { named46:m&&+m[1]>0?{u:m[2].toLowerCase(),b:+m[1]}:null, n: x[0], own: 1, cnt: !x[2], v: x.slice(3).map(v => v / g * 100), por: [[x[1], g]], key: norm(x[0]), al: [] }; };
const FOODX = FOODS.map(([n, k, p, f, c, por, al]) => ({ n, v: [k, p, f, c], por, key: norm(n), base: norm(n.replace(/（.*/, "")), al: norm(al).split(" ").filter(Boolean) }));
// 「白米200g」「卵2個」「200gのごはん」「バナナ半分」を、名前と量に分ける
function foodParse(t) {
  let s = t.normalize("NFKC").trim().replace(/(\d+)\s*[\/⁄]\s*(\d+)(?=\s*(?:杯|個|本|枚|切れ|玉|膳|丁|つ|缶|袋|人前|g|kg|ml)$)/i,(_,a,b)=>+b?String(+a/+b):"0").replace(/(を?(食べ|飲み|のみ|たべ)(ました|た)?|です|だよ|くらい|ぐらい(?!む))[。.]*$/, "").replace(/[。.]$/, "").trim().replace(/[一二三四五六七八九](?=(?:杯|個|本|枚|切れ|玉|膳|丁|つ|缶|袋|人前)$)/, x => "一二三四五六七八九".indexOf(x) + 1), m;
  if (m=s.match(/^(.+?)\s*[-−]\s*\d+(?:\.\d+)?(?:g|kg|グラム|個|本|枚|ml)?$/i))return {q:m[1],n:0};
  if (m = s.match(/^(\d+(?:\.\d+)?)\s*(g|グラム|ml|cc)\s*の?\s*(.+)$/i)) return { q: m[3], g: +m[1], ml:/^(ml|cc)$/i.test(m[2]) };
  if (m = s.match(/^(.+?)\s*(?:の|を)?\s*(半分|半個|半丁)$/)) return { q: m[1], n: .5, u: m[2] === "半丁" ? "半丁" : "" };
  if (m = s.match(/^(.+?)\s*(?:の|を)?\s*(\d+(?:\.\d+)?)\s*(kg|キロ(?:グラム)?|g|グラム|ml|ミリリットル|ミリ|cc|[^\d\s]{0,3})$/i)) { const u = m[3].toLowerCase(), g = /^(g|グラム|ml|ミリリットル|ミリ|cc)$/.test(u) ? +m[2] : /^(kg|キロ)/.test(u) ? m[2] * 1000 : 0; return g ? { q: m[1], g, ml:/^(ml|ミリリットル|ミリ|cc)$/i.test(u) } : { q: m[1], n: +m[2], u }; }
  if (m = s.match(/^(.+?)\s*(?:の|を)?\s*(大盛り?|小盛り?)$/)) return { q: m[1], n: 1, u: m[2].slice(0, 2) };
  return { q: s };
}
function gramsOf(f, a) {
  // 登録された量の単位を区別する。cnt食品の内部値100は登録１回分を表す。
  if(f.named46){
    const {u,b}=f.named46;
    if(Object.hasOwn(a,"g"))return a.ml&&u==="ml"?a.g/b*100:0;
    if(a.u&&a.n!=null)return a.u===u?a.n/b*100:0;
  }
  if(a.ml&&(f.own||f.powder66))return 0;
  if (Object.hasOwn(a,"g")) return f.cnt ? (a.g>0?100:0) : a.g; if(a.n===0)return 0; const d = f.por[0][1]; if (!a.n) return d; if (a.u === "半丁") return d;
  const p = a.u && f.por.find(([l]) => l.startsWith(a.u) || l.replace(/^[^\d]*1/, "") === a.u); if (p) return a.n * p[1];
  return a.u || a.n < 20 || f.cnt ? a.n * d : a.n;
}
const amtText = (f, g) => f.named46 ? Number((f.named46.b*g/100).toFixed(3))+f.named46.u : f.cnt ? `${r1(g / 100)}×${f.por[0][0]}` : `${r1(g)}g`;
const nutOf = (f, g) => f.v.map(v => v * g / 100);
const nutLine = v => `${yen(v[0])}kcal・P${r1(v[1])} F${r1(v[2])} C${r1(v[3])}`;
function foodFind(q) {
  const s = norm(q).replace(/\s+/g, ""); if (!s) return []; const used = new Set(foods().slice(-120).map(x => x[3]));
  const sc = f => { const b = f.base || f.key; let v = f.key === s || b === s ? 90 : f.al.includes(s) ? 80 : b.startsWith(s) ? 60 : f.key.includes(s) ? 45 : s.length > 1 && f.al.some(a => a.startsWith(s)) ? 40 : s.length > 1 && f.al.some(a => a.includes(s)) ? 25 : b.length > 1 && s.includes(b) ? 20 : 0; return v ? v + (f.own ? 15 : 0) + (used.has(f.n) ? 8 : 0) : 0; };
  return [...eat().own.map(ownFood), ...FOODX].map((f, i) => [f, sc(f), i]).filter(x => x[1]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
}
// 入力した文を、食品の候補にする。いくつも書いてあれば、1つずついちばん近いものを選ぶ
function foodHits(t) {
  const px = pfcText(t); if (px.length) return px.length > 1 ? { many: px.map(f => ({ x: f.n, a: { q: f.n }, fs: [f] })) } : { one: { a: { q: px[0].n }, fs: px } };
  const one = x => { const a = foodParse(x); return { a, fs: foodFind(a.q) }; }, cut = t.normalize("NFKC").replace(/([\dgム個杯本枚切れ分盛り玉])と(?=\D)/g, "$1、").split(/[、,+\n]+|\s*それと\s*/).map(x => x.trim()).filter(Boolean);
  if (cut.length > 1) return { many: cut.map(x => ({ x, ...one(x) })) };
  const o = one(t); if (!o.fs.length && t.includes("と")) { const ys = t.split("と").filter(Boolean).map(x => ({ x, ...one(x) })); if (ys.length > 1 && ys.every(y => y.fs.length)) return { many: ys }; }
  return { one: o };
}

// ===== 今日の目標 =====
// 記録、設定した固定目標、大会の週別試算を混ぜない。日付は食事と同じ整数日。
const meal67=(()=>{
  const point=n=>r1(n).toLocaleString('ja-JP',{maximumFractionDigits:1});
  const date=d=>isoOf(d).replaceAll('-','/');
  const kinds={own:'カロリーを手入力',pfc:'PFCから換算',lose:'体格と活動から試算・減らす',
    gain:'体格と活動から試算・増やす',keep:'体格と活動から試算・維持',carry:'大会連動を解除した時の値'};
  function proof(g){
    const a=g?.via67;
    if(!a || g.prep || !Object.hasOwn(kinds,a.kind) || !Number.isInteger(a.d) || a.d<18000 || a.d>40000)return;
    const v={kind:a.kind,d:a.d};
    if(a.kind==='pfc' && g.k!==4*g.p+9*g.f+4*g.c)return;
    if(['lose','keep','gain'].includes(a.kind)){
      if(!Number.isInteger(a.use)||a.use<1||a.use>20000||!Number.isInteger(a.diff)||Math.abs(a.diff)>500)return;
      Object.assign(v,{use:a.use,diff:a.diff});
    }
    return v;
  }
  function state(d){
    const fixed=eat().goal;
    if(!fixed?.prep)return {g:fixed,source:fixed?'固定目標':'目標未設定'};
    const L=prepPlan();
    if(!L)return {g:null,source:'大会計画を確認できません'};
    const {P,wk}=L;
    if(d<P.s||d>P.d)return {g:null,L,source:d<P.s?'大会計画の開始前':'大会計画の終了後'};
    if(L.tightCarb)return {g:null,L,source:'大会計画の条件を要確認'};
    const index=Math.min(wk.length-1,Math.floor((d-P.s)/7)), {k,p,f,c}=wk[index];
    return {g:{k,p,f,c,prep:1},L,index,source:'大会計画・第'+(index+1)+'週'};
  }
  function week(L,i){
    const w=L.wk[i],end=L.wk[i+1] ? L.wk[i+1].d-1 : L.P.d;
    const span=date(w.d)+' 〜 '+date(end);
    const next=L.wk[i+1];
    return '<p>適用日　'+span+'<br>大会日　'+date(L.P.d)
      +(next?'<br>次の週　'+date(next.d)+'から '+yen(next.k)+' kcal／日':'（当日も最終週の値）')+'</p>'+
      '<p>この週の推定消費 約'+yen(w.use67)+' − 調整分 約'+yen(w.cut)+' → <b>'+yen(w.k)+' kcal／日</b><br>'+
      '週初の計画体重と活動量から試算し、開始時の体組成・目標・残りの日数で調整。10 kcal単位に丸め、推定安静時消費を下限にします。</p>'+
      '<p>調整分は計算済みです。記録との差から重ねて引く必要はありません。実際の消費量や体重変化は推定とずれます。</p>';
  }
  function origin(s,d){
    const {g,L,index}=s;
    if(g?.prep)return week(L,index);
    if(!g)return L?'<p>'+date(L.P.s)+' 〜 '+date(L.P.d)+' の計画です。この日の食事には目標を表示していません。</p>':
      '<p>1日の目標は未設定です。記録した食品の合計だけを表示しています。</p>';
    const v=g.via67;
    let msg=v?kinds[v.kind]+'（'+date(v.d)+' 設定）':'以前に保存した固定値です。設定方法の記録は残っていません。';
    if(v?.kind==='pfc')msg+='<br>P '+g.p+'×4 ＋ F '+g.f+'×9 ＋ C '+g.c+'×4 ＝ '+yen(g.k)+' kcal';
    if(v?.use)msg+='<br>推定消費 約'+yen(v.use)+(v.diff?' '+(v.diff>0?'＋':'−')+' 約'+yen(Math.abs(v.diff)):'')+
      ' → '+yen(g.k)+' kcal（50 kcal単位'+(v.kind==='lose'?'で切り上げ':'で四捨五入')+'）';
    return '<p>'+msg+'</p><p>現在の固定目標を全日と比較します。'+(d===today()?'大会への自動連動はオフです。':'この日の設定履歴ではありません。')+'</p>';
  }
  function detail(s,d,xs,total){
    const {g}=s,delta=g?r1(g.k-total):0,recorded=xs.length>0;
    const tag=!g?'内訳と目標設定':!recorded?'まだ食事の記録がありません':delta>0?'目標まで '+point(delta)+' kcal':
      delta<0?'目標を '+point(-delta)+' kcal 上回る':'目標と同じ';
    const rows=[...SLOT,'引き継いだ日合計'].map((label,i)=>{
      const ys=xs.filter(x=>x[3]===DAYSUM?i===4:x[2]===i);
      return ys.length?'<div><span>'+label+'</span><b>'+point(sumOf(ys)[0])+' kcal</b></div>':'';
    }).join('');
    const compare=g&&recorded?'<p>目標 '+yen(g.k)+' − 記録 '+point(total)+' ＝ <b>'+(delta<0?'−':'')+point(Math.abs(delta))+' kcal</b><br>'+
      '記録した分との比較です。食べ切る量や運動で消費する量を示す数字ではありません。</p>':'';
    const grams=sumOf(xs);
    const pfc=g&&recorded?'<div class="prog" aria-hidden="true"><i style="width:'+Math.min(100,total/g.k*100)+'%"></i></div><p>目標 − 記録　'+
      PFC.map(([label,,key],i)=>{
        const v=r1(g[key]-grams[i+1]);
        return label+' '+(v<0?'−':v>0?'＋':'')+point(Math.abs(v))+'g';
      }).join(' ・ ')+'</p>':'';
    return '<summary>'+tag+(g?' ・ 計算を見る':'')+'</summary><div class="m67break">'+
      '<b>'+date(d)+' の食事</b>'+(rows?'<div class="m67slots">'+rows+'</div><p>記録した食品のkcalを合計。PFCからの換算値とは差が出る場合があります。</p>':'<p>未記録の食事は含みません。</p>')+
      compare+pfc+(mpUnlocked()?origin(s,d):'')+'</div>';
  }
  function current(s,d){
    const {g,source}=s;
    return '<div class="sec"><div id="sourceGoal67" class="m67panel"><b>'+date(d)+'　'+source+(g?'　'+yen(g.k)+' kcal／日':'')+'</b>'+
      origin(s,d)+(NU.d&&NU.d!==d?'<p>食事の表示日は '+date(NU.d)+' です。ここでは今日の設定を変更します。</p>':'')+
      (g?.prep?'<p>下の試算か手入力の数字を使うと、大会連動が解除され、全日の比較が固定目標に変わります。</p>':'')+
      '<a class="link" href="#prep">大会の計画を確認</a></div></div>';
  }
  function stage(L,i,d){
    const cur=state(d),linked=cur.g?.prep;
    return '<details id="prepGoal67" class="m67panel"><summary>'+
      (linked?'食事に連動中':'食事に未反映')+' ・ 計算を見る</summary>'+
      week(L,i)+'<p>'+date(d)+' の食事　'+cur.source+(cur.g?' '+yen(cur.g.k)+' kcal':'')+'</p>'+
      '<a class="link" href="#food" data-today67>今日の食事を確認</a></details>';
  }
  function manual(){
    const v=Object.fromEntries(new FormData($('goalOwn'))),by=v.ou==='kg',w=by?calcNum33($('gkg').value):1;
    if(by&&!within(w,30,250))return {error:'上の体重を確認してください。'};
    const values=[v.op,v.of,v.oc].map(x=>x.trim()?calcNum33(x):0);
    if(!values.every(Number.isFinite))return {error:'PFCは0以上の数値で入力してください。'};
    const [p,f,c]=values.map(x=>Math.round(x*w));
    if(p>900||f>900||c>2000)return {error:'PFCが記録範囲を超えています。入力単位を確認してください。'};
    const fromPfc=p*4+f*9+c*4,k=v.ok.trim()?calcNum33(v.ok):fromPfc;
    if(!within(k,500,9000))return {error:'カロリーは500〜9000で入力してください。'};
    return {goal:{k:Math.round(k),p,f,c,via67:{kind:v.ok.trim()?'own':'pfc',d:today()}},fromPfc,by,w};
  }
  function bind(){
    const el=$('ou'),out=$('goalPreview67');
    const fields=['op','of','oc'].map(id=>$(id));
    const draw=()=>{
      const {goal,error,fromPfc,by,w}=manual();
      if(error){out.textContent=fields.some(x=>x.value.trim())||$('ok').value.trim()?error:'';return}
      out.textContent=(by?'画面の体重 '+w+'kg で換算。':'')+
        'P '+goal.p+'×4 ＋ F '+goal.f+'×9 ＋ C '+goal.c+'×4 ＝ '+yen(fromPfc)+' kcal。'+
        (goal.via67.kind==='own'?'手入力した '+yen(goal.k)+' kcal を優先します。':'この換算値を使います。');
    };
    el.addEventListener('change',()=>{
      const by=el.value==='kg',w=calcNum33($('gkg').value);
      if(fields.some(x=>x.value.trim())&&(!within(w,30,250)||fields.some(x=>x.value.trim()&&!Number.isFinite(calcNum33(x.value))))){
        el.value=by?'g':'kg';out.textContent='上の体重とPFCの数字を確認してから単位を変えてください。';return;
      }
      for(const field of fields)if(field.value.trim()){
        const n=calcNum33(field.value);
        field.value=by?+((n/w).toFixed(4)):Math.round(n*w);
      }
      draw();
    });
    $('goalOwn').addEventListener('input',e=>{if(e.target!==el)draw()});
    $('gkg').addEventListener('input',draw);draw();
  }
  return {proof,state,point,detail,current,stage,manual,bind};
})();
function goalOn(d) { return meal67.state(d).g }
document.addEventListener('click',e=>{if(e.target.closest('[data-today67]')){NU.d=0;NU.item='';NU.msg='';NU.save=-1}});
const NU = { d: 0, slot: -1, q: "", open: -1, item: "", msg: "", save: -1 };
const slotNow = () => { const h = new Date().getHours(); return h >= 4 && h < 10 ? 0 : h >= 11 && h < 15 ? 1 : h >= 17 && h < 23 ? 2 : 3; };
const PFC = [["P", "たんぱく質", "p"], ["F", "脂質", "f"], ["C", "炭水化物", "c"]];
const pfcBar = (i, v, g) => `<div class="pfc" style="--c:var(--s${i})"><span><i></i>${PFC[i - 1][1]}</span><b>${Math.round(v)}${g ? `<small> / ${g}g</small>` : "<small>g</small>"}</b><div class="prog" aria-hidden="true"><i style="width:${g ? Math.min(100, v / g * 100) : 0}%"></i></div></div>`;
function meal30Date(d,t){
  return `<div class="m30date"><input id="m30date" aria-label="食事の日を選ぶ" type="date" min="${isoOf(18000)}" max="${isoOf(t)}" value="${isoOf(d)}"><button type="button" class="chip" data-nuday="${t-d}"${d===t?' disabled':''}>今日</button></div>`;
}
function meal30Slots(xs,slot){
  return SLOT.map((l,i)=>{
    const a=xs.filter(x=>x[2]===i&&x[3]!==DAYSUM),s=sumOf(a);
    return `<button type="button" class="${a.length?"has48":""}" data-nuslot="${i}" aria-pressed="${slot===i}"><b>${l}</b><small>${a.length?meal67.point(s[0])+' kcal':'未記録'}</small></button>`;
  }).join('');
}
function meal30Copy(d,slot){
  const dates=[...new Set(foods().filter(x=>x[1]<d&&x[1]>=d-30&&x[3]!==DAYSUM).map(x=>x[1]))].sort((a,b)=>b-a);
  if(!dates.length)return '';
  return `<details class="m30fold" id="m30copy"><summary>過去30日から選んで追加</summary><div class="m30pair"><label>コピー元の日<select id="m30from">${dates.map(day=>`<option value="${day}">${dstr(day)}</option>`).join('')}</select></label><label>時間帯<select id="m30slot"><option value="-1">すべて</option>${SLOT.map((x,i)=>`<option value="${i}">${x}</option>`).join('')}</select></label></div><div id="m30list"></div><button type="button" class="btn main" data-m30copy="1" disabled>${SLOT[slot]}に追加</button><p id="m30total" role="status"></p></details>`;
}
function meal30Update(refresh){
  const wrap=$('m30copy');if(!wrap)return;
  const date=+$('m30from').value,slot=+$('m30slot').value;
  const xs=foods().filter(x=>x[1]===date&&(slot<0||x[2]===slot)&&x[3]!==DAYSUM);
  if(refresh)$('m30list').innerHTML=xs.map(x=>`<label><input type="checkbox" value="${x[0]}"><span>${SLOT[x[2]]}・${esc(x[3])}<small>${esc(x[4])}　${yen(x[5])}kcal</small></span></label>`).join('')||'<p>この時間帯の記録はありません。</p>';
  const ids=new Set([...wrap.querySelectorAll('input:checked')].map(b=>b.value));
  const selected=xs.filter(x=>ids.has(x[0]));
  wrap.querySelector('button').disabled=!selected.length;
  $('m30total').textContent=selected.length?selected.length+'品　'+nutLine(sumOf(selected)):'食品を選んでください。元の記録は残ります。';
  return selected;
}
function meal30Shift(x){
  if(x[3]===DAYSUM)return '';
  return `<div class="m30shift"><b>記録を移動</b><div class="m30pair"><input aria-label="移動先の日" id="m30next" type="date" min="${isoOf(18000)}" max="${isoOf(today())}" value="${isoOf(x[1])}"><select aria-label="移動先の時間帯" id="m30which">${SLOT.map((l,i)=>`<option value="${i}"${i===x[2]?' selected':''}>${l}</option>`).join('')}</select></div><button class="btn" type="button" data-m30shift="${x[0]}">この日時に移す</button><span role="status" id="m30error"></span></div>`;
}
function meal30Trend(t){
  const weights=bodies().filter(x=>x[0]>t-14&&x[0]<=t);
  const a=weights.filter(x=>x[0]>t-7),b=weights.filter(x=>x[0]<=t-7);
  const avg=xs=>xs.reduce((n,x)=>n+x[1],0)/xs.length;
  const change=a.length>=3&&b.length>=3?r1(avg(a)-avg(b)):null;
  const wdays=new Map(weights);
  return `<div class="m30panel"><div class="m30title"><b>体重の推移</b><button class="link" type="button" data-tools="rest">睡眠・回復へ</button></div>
  <div class="m30pair">${[a,b].map((xs,i)=>`<div><small>${i?'その前の':'直近の'}7日 ／ ${xs.length}日</small><strong>${xs.length?r1(avg(xs))+'kg':'未記録'}</strong></div>`).join('')}</div>
  <div class="m30dots" aria-label="14日間の記録日">${Array.from({length:14},(_,i)=>`<i title="${dstr(t-13+i)}" class="${wdays.has(t-13+i)?'on':''}"></i>`).join('')}</div>
  <p class="note">${change===null?'各週3日以上記録すると平均の差が出ます。':'平均の差 '+(change>0?'+':'')+change+'kg。'}未記録日は除外。色のついた日は測定済みです。差は丸める前の平均で計算します。</p></div>`;
}
function meal30Prep(P,L,i,left,t){
  const observed=bodies().filter(x=>x[0]>t-7&&x[0]<=t), meals=foods().filter(x=>x[1]>t-7&&x[1]<=t);
  const count=new Set(meals.map(x=>x[1])).size;
  const phase=left===0?'大会当日':left<=7?'最終週':L.wk[i].hold?'体重維持の期間':'準備期間';
  return `<div class="m30panel"><div class="m30title"><b>${esc(P.n)} ／ ${phase}</b><button type="button" class="link" data-predit="1">編集</button></div><strong>${left===0?'本日':('あと '+left+' 日')}</strong><small>${isoOf(P.d)}　計画 ${i+1} / ${L.N} 週</small><progress max="${P.d-P.s}" value="${Math.max(0,t-P.s)}"></progress><div class="m30pair"><a href="#food">7日間の食事<b>${count}日記録</b></a><a href="#body">7日間の平均体重<b>${observed.length?r1(observed.reduce((n,x)=>n+x[1],0)/observed.length)+'kg':'未記録'}</b></a></div><p class="note">日々の変動だけで食事を削らず、睡眠・練習・体調も確認。水分や塩分を急に減らさないでください。</p><div class="m30pair"><button class="btn" data-tools="rest">睡眠・回復</button><button class="btn" data-tools="nutrition">食事と練習</button></div></div>`;
}
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='m30date'){
    const d=dayOf(el.value);
    if(!within(d,18000,today())){el.value=isoOf(NU.d||today());return}
    NU.d=d===today()?0:d;NU.item='';NU.msg='';NU.save=-1;redoBody(1);
  }else if(el.closest('#m30copy'))meal30Update(el.tagName==='SELECT');
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.m30copy){
    const xs=meal30Update(false);if(!xs.length)return;
    if(putFood(xs.map(x=>[x[3],x[4],x.slice(5)]))){redoBody();$('nuHits')?.scrollIntoView({block:'center'})}
    else $('m30total').textContent=NOSAVE;
  }else if(b.dataset.m30shift){
    const day=dayOf($('m30next').value),slot=+$('m30which').value;
    if(!within(day,18000,today())||!SLOT[slot]){$('m30error').textContent='日付を確認してください。';return}
    const xs=foods().map(x=>x[0]===b.dataset.m30shift?[x[0],day,slot,...x.slice(3)]:x);
    if(!saveFoods(xs)){$('m30error').textContent=NOSAVE;return}
    NU.item='';NU.msg='';NU.last=[];NU.d=day===today()?0:day;NU.slot=slot;NU.save=-1;redoBody(1);
  }
});

// 食事は記録が先。補助操作を隠しても従来の入力・保存処理と遷移先は共用する。
const meal48=(()=>{
  const icons={
    food:'M5 3v7a3 3 0 0 0 6 0V3M8 3v18M18 3c-3 2-4 6-4 10h4m0-10v18',
    copy:'M4 12a8 8 0 1 0 2-5.3L3 10m0-6v6h6M12 8v5l3 2',
    box:'M4 7h16v13H4zM3 4h18v3H3zM10 11h4',
    water:'M12 2c0 0-7 8-7 12a7 7 0 0 0 14 0c0-4-7-12-7-12ZM8 14a4 4 0 0 0 3 3.8',
    chart:'M3 4v16h18M7 15l5-6 4 3 5-7',
    camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
    list:'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',
    plus:'M12 5v14M5 12h14'
  };
  const icon=k=>`<svg class="icon48" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
  function section(k,title,sub,body,opened=false){
    return `<details class="section48" id="food48${k}" ${opened?'open':''}><summary>${icon(k)}<span><b>${title}</b><small>${sub}</small></span></summary><div class="inside48">${body}</div></details>`;
  }
  function controls(day,slot){
    const target=$("food48");
    const same=target&&+target.dataset.day===day;
    const previous=target?.querySelector(".section48[open]")?.id;
    const picker=same&&$('food48Pick')?.open&&(!NU.msg||target.dataset.keepPicker==="1");
    const water=gxWater().find(x=>x[0]===day)?.[1];
    const heading=`<div class="title48"><h2 id="food48Title">${SLOT[slot]}を記録</h2>
      <div class="actions68">${foods().length?'<button type="button" id="past68" aria-controls="m34History">'+icon('copy')+'履歴</button>':''}
      <button type="button" data-waterjump="1">${icon("water")}水分${water!=null?` ${water}ml`:" ＋"}</button></div></div>`;
    return {heading,picker,opened:k=>same&&previous==="food48"+k&&!NU.msg};
  }
  function jump(node){
    if(!node)return;
    const rect=node.getBoundingClientRect();
    if(rect.top<98||rect.bottom>innerHeight-85)node.scrollIntoView({block:rect.height>innerHeight*.5?"start":"center"});
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest("#food48 button, #food48 summary");
    if(!b)return;
    if(b.id==="past68"){
      const history=$("m34History"),chart=$("food48chart");
      if(!history||!chart)return;
      document.querySelectorAll("#food48 .section48[open]").forEach(s=>{if(s!==chart)s.open=false});
      chart.open=history.open=true;
      history.querySelector("summary").focus({preventScroll:true});
      requestAnimationFrame(()=>history.scrollIntoView({block:"start"}));
      return;
    }
    if(b.hasAttribute("data-nmode"))$("food48").dataset.keepPicker="1";
    if(b.hasAttribute("data-waterjump")){
      const water=$("food48water");
      if(water)water.open=true;
    }
    const section=b.closest(".section48");
    if(b.tagName==="SUMMARY"&&section&&b.parentElement===section&&!section.open){
      document.querySelectorAll("#food48 .section48[open]").forEach(s=>s.open=false);
      requestAnimationFrame(()=>{if(section.open)jump(section)});
    }
    if(b.matches(".open48")){
      requestAnimationFrame(()=>{if($("food48Pick")?.open)jump($("food48Pick"))});
    }
    if(b.matches("[data-ntap],[data-nuagain],[data-nuprev],[data-nuset],[data-nfix],[data-m30copy]")){
      requestAnimationFrame(()=>{if(NU.msg)jump($("nuHits"))});
    }
  },true);
  document.addEventListener("input",e=>{
    if(e.target.id==="nuIn"&&$("food48Pick")?.open)$("food48Pick").open=false;
  });
  return {icon,section,controls};
})();
// 複数日の食品と新しい検索を、一食分の下書きにする。保存は従来の putFood だけを通す。
const meal51=(()=>{
 const max=20;
 const clean=s=>String(s).normalize('NFKC').toLowerCase().replace(/\s+/g,'');
 const trim3=n=>String(Math.round(n*1000)/1000);
 const history=()=>foods().filter(x=>x[3]!==DAYSUM&&x[1]<=today()).slice().reverse();
 const unitList=f=>{
  if(f.named46)return [[f.named46.u,100/f.named46.b]];
  if(f.cnt)return [['倍',100]];
  const units=[['g',1]];
  for(const [name,g] of f.por){
   const m=name.match(/^1(杯|個|本|枚|切れ|玉|膳|丁|つ|缶|袋|人前|パック|食|片|尾|粒|房|皿)$/);
   if(m&&g>0&&!units.some(([u])=>u===m[1]))units.push([m[1],g]);
  }
  return units;
 };
 function initial(token,index=0,custom){
  const f=token.fs[index],a=token.a;
  if(!f)return {token,raw:token.x||a.q,missing:true};
  const units=unitList(f),u=Math.max(0,units.findIndex(([l])=>l===a.u));
  let g=custom??gramsOf(f,a);
  // gが分からない1回分の商品や、未対応の単位を推測で変換しない。
  if(custom==null&&((f.cnt&&!f.named46&&Object.hasOwn(a,'g'))||
    (a.u&&a.n!=null&&!['大盛','小盛','半丁'].includes(a.u)&&!units.some(([l])=>l===a.u)&&!f.por.some(([l])=>l.startsWith(a.u)||l.replace(/^1/,'')===a.u))))g=0;
  const amount=g>0?trim3(g/units[u][1]):'';
  return {n:f.n,index,f,token,units,u,amount,base:amount};
 }
 function fromLog(x){
  const m=x[4].match(/^(\d+(?:\.\d{1,3})?)([^\d.].*)?$/),can=m&&+m[1]>0;
  return {x,n:x[3],units:[[can?m[2]||'倍':'',1]],u:0,amount:can?m[1]:'',base:can?m[1]:'',fixed:!can};
 }
 function asG(a,n){
  const raw=n*a.units[a.u][1];
  return a.f.named46?raw:a.f.cnt?r1(raw/100)*100:r1(raw);
 }
 function row(a){
  if(a.missing)return;
  if(a.x&&a.fixed)return a.x.slice();
  const n=calcNum33(a.amount);
  if(!(n>0&&n<=100000&&Math.abs(n*1000-Math.round(n*1000))<1e-6))return;
  if(a.x)return meal34.scale(a.x,n/+a.base);
  const f=a.f,g=asG(a,n);
  if(!Number.isFinite(g)||g<=0||!(f.named46?g*f.named46.b/100>=.001:r1(g/(f.cnt?100:1))>0))return;
  const text=amtText(f,g),nums=nutOf(f,g).map(r1);
  if(text.length>20||!meal34.valid(nums))return;
  return [0,0,0,f.n,text,...nums];
 }
 const entry=()=>'<button type="button" id="m51Open" data-build51="start" aria-label="まとめて記録　履歴と検索から選ぶ" aria-haspopup="dialog"><span>まとめて記録</span></button>';
 function open(focus=-1){
  if(!$('food48'))return;
  const pane=localPane35('meal51','まとめて記録');if(!pane)return;
  const {el,root,q,close}=pane;
  const selected=NU.d||today(),todayAt=today(),slot=NU.slot>=0?NU.slot:slotNow();
  const prior=history(),source=[],seen=new Set();
  for(const x of prior){
   const id=JSON.stringify(x.slice(3));if(seen.has(id))continue;
   seen.add(id);source.push(x);
  }
  let list=[],count=6,confirmed='',done=false,recent=!!source.length,dirty=false,explicit=false;
  const key=i=>'m51'+i,at=i=>q(key(i)),on=(k,f)=>at(k).onclick=f;
  root.innerHTML=`<div class="dest51">
   ${selected===todayAt?'<b>今日の食事</b>':'<select aria-label="追加先の日付" id="m51Day"><option value="'+selected+'">'+isoOf(selected)+'</option><option value="'+todayAt+'">今日</option></select>'}
   <div class="slots51" role="group" aria-label="追加先の時間帯">${SLOT.map((l,i)=>'<button type="button" data-slot51="'+i+'" aria-pressed="'+(i===slot)+'">'+l+'</button>').join('')}</div></div>
   <details id="m51Pick"><summary>食品を追加 <small>履歴・検索</small></summary>
    <form id="m51Box"><input id="m51Q" autocomplete="off" type="search" enterkeyhint="search" aria-label="履歴と食品を検索" maxlength="200" placeholder="白米200g、卵2個"><button type="submit" id="m51New">候補を追加</button></form>
    <div class="m51filter" role="group" aria-label="食品の候補"><button type="button" id="m51Past">履歴から</button><button type="button" id="m51DB">食品を探す</button></div>
    <div id="m51Results"></div><button type="button" id="m51More">さらに表示</button>
   </details>
   <p id="m51Note" role="status"></p>
   <div id="m51Cart"></div><button type="button" id="m51Next">＋ 食品を追加</button>`;
  const foot=document.createElement('div');foot.className='foot51';
  foot.innerHTML='<p id="m51Warn" role="status"></p><div id="m51Total"></div><button type="button" id="m51Save">追加</button>';el.append(foot);
  const send=foot.querySelector('#m51Save'),warn=foot.querySelector('#m51Warn');
  function say(s){at('Note').textContent=s}
  const dest=()=>[+(at('Day')?.value||selected),+root.querySelector('[data-slot51][aria-pressed="true"]').dataset.slot51];
  const label=([d,s])=>(d===today()?'今日':isoOf(d))+'の'+SLOT[s];
  function tokens(value){
   const h=foodHits(value);return h.many||[{...h.one,x:value}];
  }
  function addRows(rows){
   if(!rows.length||list.length+rows.length>max){say('一度に20品までです。選んだ分を先に登録してください。');at('Note').scrollIntoView({block:'center'});return false}
   list.push(...rows);dirty=true;confirmed='';say('');return true;
  }
  function results(){
   const text=at('Q').value.trim(),search=clean(text);
   at('Past').setAttribute('aria-pressed',String(recent));at('DB').setAttribute('aria-pressed',String(!recent));
   at('New').disabled=!text;at('Past').disabled=!source.length;
   let html='',more=false;
   if(recent){
    const plain=clean(foodParse(text).q),match=source.filter(x=>!search||clean(x[3]+x[4]).includes(search)||clean(x[3]).includes(plain));
    more=match.length>count;
    html=match.slice(0,count).map(x=>{
     const picked=list.some(a=>a.x?.[0]===x[0]);
     return '<button type="button" data-hist51="'+x[0]+'" aria-pressed="'+picked+'"><span><b>'+esc(x[3])+'　'+esc(x[4])+'</b><small>'+isoOf(x[1])+'・'+SLOT[x[2]]+'　'+yen(x[5])+'kcal</small></span><strong>'+(picked?'✓':'＋')+'</strong></button>';
    }).join('')||'<small>履歴がありません。「食品を探す」から選べます。</small>';
   }else if(text){
    const parts=tokens(text),fs=parts[0]?.fs||[];
    if(parts.length>1)html='<small>'+parts.length+'品の入力。上の「候補を追加」で1品ずつ確認できます。</small>';
    else{
     more=fs.length>count;
     html=fs.slice(0,count).map((f,i)=>{
      const x=row(initial(parts[0],i));
      return '<button type="button" data-find51="'+i+'"><span><b>'+esc(f.n)+'</b><small>'+(x?esc(x[4])+'　'+yen(x[5])+'kcal':'量を指定してください')+'</small></span><strong>＋</strong></button>';
     }).join('')||'<small>候補なし。食品名を短くして試してください。</small>';
    }
   }else html='<small>食品名と量を入力。読点で区切ると複数の食品をまとめて選べます。</small>';
   at('Results').innerHTML=html;at('More').hidden=!more;
  }
  function card(a,i){
   const remove='<button type="button" data-remove51="'+i+'" aria-label="'+(i+1)+'品目を外す">×</button>';
   if(a.missing)return '<div class="item51"><div class="title51"><b>候補なし ・ 名前を直す</b>'+remove+'</div><div class="replace51"><input data-fix51="'+i+'" value="'+esc(a.raw)+'" maxlength="100" aria-label="食品名を訂正"><button type="button" data-retry51="'+i+'">再検索</button></div></div>';
   const options=a.token?.fs||[];
   const heading=options.length>1?'<select data-type51="'+i+'" aria-label="'+(i+1)+'品目の候補">'+options.map((f,j)=>'<option value="'+j+'"'+(a.index===j?' selected':'')+'>'+esc(f.n)+'</option>').join('')+'</select>':'<b>'+esc(a.n)+'</b>';
   const units=a.units.length>1?'<select data-unit51="'+i+'" aria-label="'+(i+1)+'品目の単位">'+a.units.map(([l],k)=>'<option value="'+k+'"'+(a.u===k?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>':'<span>'+esc(a.units[0][0])+'</span>';
   const src=a.x?isoOf(a.x[1])+'・'+SLOT[a.x[2]]+'　'+(a.x[4]||'分量表記なし'):a.f.cnt&&!a.f.named46?'1倍 = '+a.f.por[0][0]:a.token.x;
   const adj=a.fixed?'':`<div class="qty51"><button type="button" data-step51="${i}" data-by="-1" aria-label="${i+1}品目を減らす">−</button>
   <input data-amount51="${i}" value="${esc(a.amount)}" aria-label="${i+1}品目の量" inputmode="decimal" autocomplete="off" maxlength="12" placeholder="量">${units}
   <button type="button" data-step51="${i}" data-by="1" aria-label="${i+1}品目を増やす">＋</button></div>`;
   return '<div class="item51"><div class="title51">'+heading+remove+'</div><div class="source51"><small>'+esc(src||a.n)+'</small>'+(a.fixed?'':'<button type="button" data-reset51="'+i+'">元の量</button>')+'</div>'+adj+'<small class="value51" id="m51Line'+i+'"></small></div>';
  }
  function summarize(commit=false){
   const to=dest(),values=list.map(row),usable=values.filter(Boolean),s=sumOf(usable);
   const old=foods(),names=new Set(old.filter(x=>x[1]===to[0]&&x[2]===to[1]).map(x=>x[3]));
   const dup=new Set();let stale=false;
   list.forEach((a,i)=>{
    const r=values[i];if(a.missing)return;
    const invalidHistory=a.x&&!old.some(z=>z[0]===a.x[0]&&JSON.stringify(z)===JSON.stringify(a.x));
    if(invalidHistory)stale=true;
    if(r){if(names.has(r[3]))dup.add(r[3]);names.add(r[3])}
    const msg=at('Line'+i);
    msg.textContent=invalidHistory?'参照した履歴が変更されています。':r?((r[4]?r[4]+' ・ ':'')+nutLine(r.slice(5))):'量と単位を確認してください（小数3桁まで）。';
    msg.classList.toggle('invalid51',!r||!!invalidHistory);
   });
   const bad=list.length-usable.length,valid=list.length&&!bad&&!stale&&to[0]>=18000&&to[0]<=today();
   foot.querySelector('#m51Total').innerHTML='<b>'+usable.length+'品　'+yen(s[0])+' kcal</b><small>P '+r1(s[1])+'　F '+r1(s[2])+'　C '+r1(s[3])+' g</small>';
   send.disabled=!(at('Pick').open&&list.length)&&!valid;
   const sig=JSON.stringify([to,values,old.filter(x=>x[1]===to[0]&&x[2]===to[1])]);
   const check=dup.size>0;
   warn.textContent=stale?'履歴が更新されました。該当品を外し、開き直してください。':bad?bad+'品の名前・量を確認するか「×」で外してください。':check?'同じ食品名があります。重複しないか確認してください。':'';
   send.textContent=!list.length?'食品を選んでください':at('Pick').open?'選んだ'+list.length+'品を確認':label(to)+'に'+list.length+'品を追加';
   if(!commit||!valid){confirmed='';return}
   if(check&&sig!==confirmed){confirmed=sig;send.textContent='同名を含めて追加する';return}
   if(done||!el.open||!$('food48'))return;
   const prev=[NU.d,NU.slot];NU.d=to[0]===today()?0:to[0];NU.slot=to[1];
   if(!putFood(values.map(x=>[x[3],x[4],x.slice(5)]))){[NU.d,NU.slot]=prev;warn.textContent=NOSAVE;return}
   done=true;NU.item='';NU.save=-1;close();redoBody();$('nuHits')?.scrollIntoView({block:'center'});
  }
  function render(){
   at('Cart').innerHTML=list.map(card).join('');at('Next').hidden=list.length<3||at('Pick').open;
   results();summarize();
  }
  const showCart=()=>{at('Pick').open=false;at('Next').hidden=list.length<3;root.scrollTop=0};
  function findMore(){at('Pick').open=true;at('Next').hidden=true;root.scrollTop=0;at('Q').focus()}
  at('Pick').ontoggle=()=>{if(el.open){at('Next').hidden=at('Pick').open||list.length<3;summarize()}};
  at('Q').oninput=()=>{count=6;if(!explicit)recent=!at('Q').value&&!!source.length;results()};
  at('Box').onsubmit=e=>{
   e.preventDefault();const text=at('Q').value.trim();if(!text)return;
   if(addRows(tokens(text).map(m=>initial(m)))){at('Q').value='';render();showCart()}
  };
  on('Next',findMore);
  on('More',()=>{count+=8;results()});
  on('Past',()=>{count=6;explicit=true;recent=true;results()});on('DB',()=>{count=6;explicit=true;recent=false;results()});
  function reset(a){return a.x?fromLog(a.x):initial(a.token,a.index)}
  root.oninput=e=>{
   const p=e.target.dataset;
   if(p.amount51!=null){list[+p.amount51].amount=e.target.value;dirty=true;summarize()}
   if(p.fix51!=null){list[+p.fix51].raw=e.target.value;dirty=true}
  };
  root.onchange=e=>{
   const d=e.target.dataset;
   if(d.type51!=null){const i=+d.type51;list[i]=initial(list[i].token,+e.target.value);dirty=true;render()}
   if(d.unit51!=null){
    const a=list[+d.unit51],j=+e.target.value;
    const v=calcNum33(a.amount);
    const g=v>0?asG(a,v):0;
    a.amount=g>0?trim3(g/a.units[j][1]):'';
    a.u=j;dirty=true;render();
   }
   if(e.target===at('Day'))summarize();
  };
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;const p=b.dataset;
   if(p.slot51!=null){root.querySelectorAll('[data-slot51]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));summarize()}
   if(p.hist51){
    const x=source.find(x=>x[0]===p.hist51),i=list.findIndex(a=>a.x?.[0]===p.hist51);if(!x)return;
    if(i>=0)list.splice(i,1);else if(!addRows([fromLog(x)]))return;
    render();
   }
   if(p.find51!=null){
    const text=at('Q').value.trim(),part=tokens(text)[0];
    if(part?.fs?.[+p.find51]&&addRows([initial(part,+p.find51)])){at('Q').value='';render();showCart()}
   }
   if(p.remove51!=null){list.splice(+p.remove51,1);if(!list.length)findMore();render()}
   if(p.reset51!=null){const i=+p.reset51;list[i]=reset(list[i]);render()}
   if(p.retry51!=null){
    const i=+p.retry51,value=list[i].raw.trim();if(!value)return;
    const rows=tokens(value);
    if(rows.length!==1)return say('1品ずつ名前を直してください。');
    list[i]=initial(rows[0]);dirty=true;say('');render();
   }
   if(p.step51!=null){
    const a=list[+p.step51],unit=a.units[a.u][0],step=/^(g|ml)$/i.test(unit)?10:.5,v=calcNum33(a.amount);
    const n=(Number.isFinite(v)?v:0)+step*Number(p.by);if(n<=0)return;
    a.amount=trim3(n);dirty=true;render();
   }
  };
  const leave=()=>!dirty||!list.length||confirm('まとめて記録の未保存の変更を破棄しますか？');
  el.querySelector('[data-close35]').onclick=()=>{if(leave())close()};
  el.oncancel=e=>{if(!leave())e.preventDefault()};
  send.onclick=()=>{if(at('Pick').open){showCart();summarize()}else summarize(true)};
  const query=NU.q.trim();
  if(query){
   const pieces=tokens(query);let j=0;
   if(pieces.length>max){at('Q').value=query;at('Pick').open=true;say('一度に20品までです。入力を分けてください。')}
   else{
    list=pieces.map(m=>{
     const i=pieces.length===1&&NU.open>=0&&m.fs[NU.open]?NU.open:0;
     const h=m.fs.length?HITS[pieces.length===1?i:j++]:null;
     const value=pieces.length===1&&h&&h.f.n===m.fs[i]?.n&&h.g!==gramsOf(h.f,m.a)?h.g:undefined;
     return initial(m,i,value);
    });
   }
  }else at('Pick').open=true;
  render();
  if(focus>=0&&at('Cart').children[focus])at('Cart').children[focus].scrollIntoView({block:'center'});
 }
 document.addEventListener('click',e=>{const b=e.target.closest('#food48 [data-build51]');if(b)open(+b.dataset.build51>=0?+b.dataset.build51:-1)});
 function multi(h){
  let missing=0;
  const rows=h.many.map((m,i)=>{
   const item=initial(m),r=row(item);
   if(r)HITS.push({f:item.f,g:asG(item,calcNum33(item.amount))});
   else missing++;
   return '<button type="button" data-build51="'+i+'"><span>'+esc(r?r[3]:m.x)+'</span><small>'+(r?esc(r[4]):'要確認')+'　›</small></button>';
  });
  const summary=missing?missing+'品の名前や量を直してください。':'合計　'+nutLine(sumOf(HITS.map(x=>[0,0,0,0,0,...nutOf(x.f,x.g).map(r1)])));
  return '<div class="multi51"><div><b>'+h.many.length+'品の候補</b><button type="button" data-build51="edit">まとめて調整</button></div>'+rows.join('')+'<p id="m34All">'+summary+'</p>'+(missing||rows.length>max?'<button type="button" data-build51="edit" class="btn">入力を見直す</button>':'<button type="button" id="add51" data-nuall="1" class="btn main">'+SLOT[NU.slot<0?slotNow():NU.slot]+'に'+rows.length+'品を追加</button>')+'</div>';
 }
 function quick(){
  const d=NU.d||today(),s=NU.slot<0?slotNow():NU.slot;
  const named=new Set(foods().filter(x=>x[1]===d&&x[2]===s).map(x=>x[3]));
  const parts=foodHits(NU.q).many;
  if(!parts||parts.length!==HITS.length||parts.length>max)return open();
  for(const h of HITS){
   if(named.has(h.f.n))return open();
   named.add(h.f.n);
  }
  addHits(HITS);
 }
 return {entry,open,multi,quick};
})();

function foodHtml() {
  const t = today(), d = NU.d || t, reference = bodies().filter(x=>x[0]<=d).at(-1), xs = foods().filter(x => x[1] === d), s = sumOf(xs), status67 = mpUnlocked()?meal67.state(d):{}, g = status67.g, slot = NU.slot < 0 ? slotNow() : NU.slot, sets = mpUnlocked()?eat().sets:[];
  const cnt = new Map(); foods().slice(-400).forEach(x => { if (x[3] !== DAYSUM) { const k = x[3] + "|" + x[4]; cnt.set(k, [(cnt.get(k) || [0])[0] + 1, x]); } }); const often = [...cnt.values()].sort((a, b) => b[0] - a[0] || b[1][1] - a[1][1]).slice(0, 8), prev = foods().filter(x => x[1] === d - 1 && x[2] === slot && x[3] !== DAYSUM);
  const ui=meal48.controls(d,slot),section=meal48.section;
  const totals=`<div class="eatnum"><small class="caption48">${d===t?"今日":"この日"}の食事合計</small><b>${meal67.point(s[0])}</b><span>kcal</span><button type="button" class="rhythm43link" data-tools="rhythm43" data-end43="${d}" aria-label="生活の週間表　食事・睡眠・練習">週間表 ›</button></div>${g?`<div class="m67line"><span>${status67.source}</span><b>目標 ${yen(g.k)} kcal</b></div>`:status67.L?`<div class="m67line">${status67.source}</div>`:""}<div class="pfcs">${[1, 2, 3].map(i => pfcBar(i, s[i], g && g[PFC[i - 1][2]])).join("")}</div>`;
  const picker=tapBox(often.length ? `<div class="wraps">${often.map(([, x]) => `<button class="chip" type="button" data-nuagain="${esc(x[0])}">${esc(x[3])}<small>${esc(x[4])}</small></button>`).join("")}</div>` : "");
  const extras=sets.length ? `<h3 class="sub">いつものセット</h3><div class="wraps">${sets.map(st => `<button class="chip" type="button" data-nuset="${esc(st.id)}">${esc(st.n)}<small>${yen(st.xs.reduce((a, x) => a + x[2], 0))}kcal</small></button>`).join("")}</div><details class="term nusetmgr"><summary>いつものセットを整理する<small>${sets.length}個</small></summary>${sets.map(st => `<div class="nurow"><div class="nuname"><b>${esc(st.n)}</b><small>${esc(st.xs.map(x => x[0]).join("・"))}（${yen(st.xs.reduce((a, x) => a + x[2], 0))}kcal）</small></div><button class="link" type="button" data-nusetdel="${esc(st.id)}">消す</button></div>`).join("")}</details>` : "";
  const prior=prev.length && !xs.some(x => x[2] === slot||x[3]===DAYSUM) ? `<button class="chip nuprev" type="button" data-nuprev="${slot}">前日の${SLOT[slot]}を追加（${prev.length}品・${meal67.point(sumOf(prev)[0])}kcal）</button>` : "";
  const list=xs.length ? `<details class="log48" open><summary>${d === t ? "今日" : "この日"}の記録 <span>${xs.length}${xs.some(x=>x[3]===DAYSUM)?"件":"品"}</span></summary>${[...SLOT,"引き継いだ日合計"].map((l, i) => { const ys = xs.filter(x => x[3]===DAYSUM ? i===4 : x[2] === i), realYs = ys.filter(x => x[3] !== DAYSUM); return ys.length ? `<h3 class="sub">${l}<small>${meal67.point(sumOf(ys)[0])}kcal・P${Math.round(sumOf(ys)[1])}g</small></h3><div class="nulist">${ys.map(x => `<div class="nurow"><button class="nuname" type="button" data-nuitem="${esc(x[0])}" aria-expanded="${NU.item === x[0]}"><b>${esc(x[3])}</b><small>${esc(x[4])}${x[4] ? "・" : ""}${nutLine(x.slice(5))}</small></button></div>${NU.item === x[0] ? itemEdit(x) : ""}`).join("")}</div>${realYs.length >= 2 ? (NU.save === i ? `<div class="nuedit nusavebox"><label>名前<input id="nuSetName" maxlength="30" autocomplete="off" value="いつもの${l}"></label><button class="btn main" type="button" data-nusavego="${i}">残す</button><button class="btn" type="button" data-nusavecancel="1">やめる</button></div>` : `<button class="link" type="button" data-nusave="${i}">この${l}を「いつものセット」に残す</button>`) : ""}` : ""; }).join("")}</details>` : "";
  const fullTools=meal34.food(d,xs),undo=fullTools.match(/<div class="m34undo"[^>]*>[\s\S]*?<\/div>/)?.[0]||"";
  const recordTools=undo?fullTools.replace(undo,""):fullTools;
  return `<div id="food48" data-day="${d}">
    <div class="m30day">
      <div class="calhead"><button class="btn" type="button" data-nuday="-1" aria-label="前の日">‹</button>${meal30Date(d,t)}<button class="btn" type="button" data-nuday="1" aria-label="次の日"${d >= t ? " disabled" : ""}>›</button></div>
      <div class="play eatbox m30sum">${totals}
      <details class="m30fold" id="meal67">${meal67.detail(status67,d,xs,s[0])}${reference && (g || s[1] > 0) ? `<p class="note">${dstr(reference[0])}の${reference[1]}kgを基準に、たんぱく質は体重1kgあたり${(s[1] / reference[1]).toFixed(1)}g${g ? `（目標 ${(g.p / reference[1]).toFixed(1)}g）` : ""}</p>` : ""}${g ? `<a class="link" href="#eatgoal">${g.prep ? "目標（大会の計画から）" : "目標を変える"}</a>` : `<a class="btn" href="#eatgoal">1日の目標を決める${mpUnlocked()?"":"（会員）"}</a>`}${status67.L?` <a class="link" href="#prep">大会計画を確認</a>`:""}</details>
      </div>
    </div>
    <section class="m30entry" aria-labelledby="food48Title">
      ${ui.heading}
      <div class="m30slots" role="group" aria-label="いつの食事か">${meal30Slots(xs,slot)}</div>
      <form id="nuForm" class="nuform"><input id="nuIn" autocomplete="off" enterkeyhint="done" value="${esc(NU.q)}" maxlength="200" placeholder="食品名と量　例　白米200g" aria-label="食べたものと量">${micBtn("nuIn")}</form>${micMsg("nuIn")}<div id="nuHits" aria-live="polite">${hitsHtml()}</div>
      ${window.protein66?.entry()||""}
      <div class="quick48">
         <details id="food48Pick" ${ui.picker?"open":""}>
           <summary class="open48" aria-label="食品を選ぶ${sets.length?'・いつものセット':''}">${sets.length?'食品・セット':'食品を選ぶ'}</summary>
           <div class="pickbox48"><small>食品を押すと${SLOT[slot]}に追加します。</small>${prior}${picker}${extras}</div>
         </details>
         <button type="button" class="use48" data-meal38="past" aria-label="前の食事をアレンジ" aria-haspopup="dialog">前の食事</button>
         ${meal51.entry()}
      </div>
      ${foods().some(x=>x[1]<d&&x[3]!==DAYSUM)?'<button type="button" id="m71Open" aria-haspopup="dialog">食事を組み合わせる<small>別々の日から選ぶ　›</small></button>':''}
    </section>
    ${undo}
    ${list}
    <div class="tools48">
      ${section('camera','商品・栄養表示','単価・量の換算・商品登録',
        `<button type="button" class="btn" data-meal57>商品くらべ・単価</button>
         <button type="button" class="btn" data-meal38="label">表示から換算${mpUnlocked()?'':'（会員）'}</button>
         <a class="btn" href="#ownfood">商品の数字を登録${mpUnlocked()?'':'（会員）'}</a>
         <button type="button" class="btn" id="food48Photo" data-nmode="写真・表示" aria-expanded="${!!(mpUnlocked()&&NU.photo68)}">料理の写真から記録する方法${mpUnlocked()?'':'（会員）'}</button>
         <div id="photo68">${mpUnlocked()&&NU.photo68?photoBox():""}</div>`,ui.opened('camera'))}
      ${section('box','献立・作り置き','調理前後の換算・一食分の取り分け',
        `${meal35.link(d)}<button type="button" class="btn" data-meal41>作り置き</button><button type="button" class="btn" id="m60Open">調理前後の重さ換算</button><button type="button" class="btn" id="m63Open" aria-haspopup="dialog">食事履歴から買い物リスト</button>
         ${mpUnlocked() && g && d === t ? `<details class="m30fold m30coach"${NU.time?' open':''}><summary>今日の献立・時間を確認</summary>${coachCard(xs,g)}</details>` : ""}`,ui.opened('box')||!!NU.time)}
      ${section('chart','履歴と振り返り','食事の検索・グラフ・食事と練習',
        `${recordTools}${meal30Copy(d,slot)}<button type="button" class="btn" data-tools="nutrition">食事と練習　直近14日</button>
         <a class="btn" href="#body">カロリーとPFCのグラフを見る</a>`,ui.opened('chart'))}
      ${section('water','水分・睡眠','飲んだ量の記録・睡眠と回復',
        `${gxWaterBox(d)}<div class="stGrid"><button class="btn" data-tools="water">水分の推移</button><button class="btn" data-tools="rest">睡眠・回復</button></div>`,ui.opened('water'))}
    </div>
    ${mpUnlocked()?"":`<details class="m30fold"><summary>写真入力・目標・いつものセット（会員）</summary>${mpOffer("food")}</details>`}
    <p class="note source48">銘柄別プロテインは各メーカーの表示値を使用。一般食品の数字は文部科学省の「日本食品標準成分表（八訂）増補2023年」です。料理の数値は目安です。</p>
  </div>`;
}
const itemEdit = x => { const m = x[4].match(/^(\d+(?:\.\d+)?)(.*)$/); return `<div class="nuedit">${m ? `<label>量<input id="nuAmt" inputmode="decimal" autocomplete="off" value="${m[1]}"><span>${esc(m[2])}</span></label><button class="btn" type="button" data-nufix="${esc(x[0])}">直す</button>` : ""}<button class="btn" type="button" data-nudel="${esc(x[0])}">消す</button></div><small role="status" id="m34Adjusted"></small>${meal46.revise(x)}${meal30Shift(x)}`; };
let HITS = [];
const hitRow = (f, g, i, o) => `<div class="nurow"><button class="nuname" type="button" data-nuopen="${i}" aria-expanded="${o}"><b>${esc(f.n)}</b><small>${esc(amtText(f, g))}・${nutLine(nutOf(f, g))}</small></button><button class="btn main" type="button" data-nuadd="${i}" aria-label="${esc(f.n)}を入れる">入れる</button></div>${o ? `<div class="nuedit">${f.cnt ? "" : `<label>量<input id="nuG" inputmode="decimal" autocomplete="off" value="${r1(g)}"><span>g</span></label>`}<div class="btns">${(f.cnt ? [.5, 1, 1.5, 2, 3].map(k => [f.named46 ? amtText(f,k*100) : `${k}${/^1/.test(f.por[0][0]) ? f.por[0][0].slice(1) : "つ分"}`, k * 100]) : [...f.por, ...f.por.slice(0, 1).map(([l, w]) => [/^1/.test(l) ? "2" + l.slice(1) : l + "×2", w * 2]), ["100g", 100]]).filter((p, j, a) => a.findIndex(q => q[1] === p[1]) === j).map(([l, w]) => `<button class="chip" type="button" data-nug="${i}:${w}">${esc(l)}${f.cnt || l === "100g" ? "" : `<small>${w}g</small>`}</button>`).join("")}</div></div>` : ""}`;
function hitsHtml() {
  const q = NU.q.trim(), prior = NU.draft34===q?HITS:[]; NU.draft34=q; HITS = []; if (!q) return NU.msg ? `<div class="numsg"><p>${NU.msg}</p>${lastBtns()}</div>` : ""; const h = foodHits(q), none = x => /プロテイン|ホエイ|ソイ/.test(x) ? `<p class="note numiss">プロテインは、商品で数字が違います。袋の<a class="link" href="#label">成分表示を読む</a>と、次からは名前で選べます。</p>` : `<p class="note numiss">「${esc(x)}」は見つかりませんでした。商品なら<a class="link" href="#label">成分表示を読む</a>と入れられます。</p>`;
  if (h.many) return meal51.multi(h);
  if (!h.one.fs.length) return none(h.one.a.q);
  HITS = h.one.fs.slice(0, NU.limit34||6).map((f,i) => ({ f, g: prior[i]?.f.n===f.n?prior[i].g:gramsOf(f, h.one.a) })); return HITS.map((x, i) => hitRow(x.f, x.g, i, NU.open === i)).join("")+(h.one.fs.length>HITS.length?`<button type="button" class="chip" data-numore34="1">候補をもっと見る（残り${h.one.fs.length-HITS.length}件）</button>`:"");
}
const drawHits = () => { $("nuHits").innerHTML = hitsHtml(); };
function putFood(list) {
  const d = NU.d || today(), slot = NU.slot < 0 ? slotNow() : NU.slot, add = list.map(([n, a, v]) => [newId(), d, slot, n, a, ...v.map(r1)]); if (!add.length||add.some(x=>!meal34.valid(x.slice(5)))||!saveFoods([...foods(), ...add])) return false;
  meal34.invalidate(); NU.q = ""; NU.open = -1; NU.msg = `${add.map(x => esc(x[3])).join("・")}を入れました（${yen(sumOf(add)[0])}kcal）。`; NU.last = add.map(x => x[0]); markDay(); return true;
}

// ===== 1日の目標 =====
const ACTS = { "座っていることが多い": 1.5, "立ち仕事や家事、軽い運動": 1.75, "毎日しっかり運動・力仕事": 2 };
const rmrOf = (male, w, h, a) => 10 * w + 6.25 * h - 5 * a + (male ? 5 : -161);
const lastKg = () => { const b = bodies(); return b.length ? b[b.length - 1][1] : ""; }, lastFat = () => { const v = vitals().filter(x => x[1]); return v.length ? v[v.length - 1][1] : ""; };
const meVal = k => k === "kg" ? lastKg() || (load("muscle-paper-calc", {}).me || {}).kg || "" : (load("muscle-paper-calc", {}).me || {})[k] || "";
const inF = (id, l, v, ph, mode) => `<label for="${id}">${l}<input id="${id}" name="${id}" inputmode="${mode || "decimal"}" autocomplete="off" value="${esc(v === undefined || v === null ? "" : v)}" placeholder="${ph || ""}"></label>`;
const inS = (id, l, xs, v) => `<label for="${id}">${l}<select id="${id}" name="${id}">${xs.map(x => { const [a, b] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(a)}"${String(v) === String(a) ? " selected" : ""}>${esc(b)}</option>`; }).join("")}</select></label>`;
const WAYS = [["lose", "減らす（筋肉を残して）"], ["keep", "そのまま保つ"], ["gain", "増やす（筋肉をつける）"]];
function goalCalc(v) {
  const w = calcNum33(v.gkg), h = calcNum33(v.gcm), a = calcNum33(v.gage), male = v.gsex === "男性"; if (!(within(w, 30, 250) && within(h, 120, 220) && Number.isInteger(a) && within(a, 1, 110) && ["男性", "女性"].includes(v.gsex) && Object.keys(ACTS).includes(v.gact))) return null;
  if (!within(a, 19, 78)) return { no: "使っている式は19〜78歳の人から作られたので、計算できません。成長期は、減らすことより、しっかり食べることが大切です。" };
  const bmi = w / (h / 100) ** 2; if (v.gway === "lose" && bmi < 18.5) return { no: "いまの体重はBMI 18.5より低く、やせすぎの範囲です。減らす目標は出していません。" };
  const rest = rmrOf(male, w, h, a), tdee = rest * (ACTS[v.gact] || 1.5), cut = Math.min(500, w * .005 * 7700 / 7);
  // 減量時は50kcalへの丸めで不足分が上限を超えないようにする。
  const k = v.gway === "lose" ? Math.ceil(Math.max(rest, tdee - cut) / 50) * 50 : Math.round((v.gway === "gain" ? tdee + 300 : tdee) / 50) * 50;
  const p = Math.round(Math.min(w, 30 * (h / 100) ** 2) * (v.gway === "lose" ? 2.2 : 1.6)), f = Math.round(k * .25 / 9), c = Math.max(0, Math.round((k - p * 4 - f * 9) / 4)); return { k, p, f, c, tdee, cut };
}
function openEatGoal() {
  if(!mpUnlocked())return;
  const t67=today(),status67=meal67.state(t67),g=status67.g, _mc = load("muscle-paper-calc", {}), male = (_mc.me || {}).sex || (_mc.kcal2 || {}).sex, plan = prepOf(), P = plan && t67 >= plan.s && t67 <= plan.d && !prepPlan(plan).tightCarb ? plan : null;
  openPage("1日の目標", "体と目的から、カロリーとPFCを計算します。", `${meal67.current(status67,t67)}${P && !g?.prep ? `<div class="sec"><div class="why${g && g.prep ? " on" : ""}"><b>大会の計画があります</b><span>連動すると固定目標が置き換わります。計画の期間外は目標が表示されません。</span>${g && g.prep ? "<span>いま、この数字を使っています。</span>" : `<button class="btn" type="button" data-nuprep="1">大会の計画の数字を使う</button>`}</div></div>` : ""}<div class="sec"><form class="play" id="goalForm"><h2>体格と活動から試算</h2><p class="note">試算を表示しただけでは目標は変わりません。</p><div class="fields two">${inS("gsex", "性別", ["男性", "女性"], male || "男性")}${inF("gage", "年齢", meVal("age"), "25", "numeric")}${inF("gcm", "身長（cm）", meVal("cm"), "170")}${inF("gkg", "体重（kg）", meVal("kg"), "65")}</div><div class="fields">${inS("gact", "ふだんの活動", Object.keys(ACTS))}${inS("gway", "目的", WAYS)}</div><div class="res" id="goalRes" aria-live="polite"></div></form></div>
  <div class="sec"><h2>自分で決める</h2><form class="play" id="goalOwn"><p>カロリー欄を空にするとPFCから換算します。体重1kgあたりに切り替えると、画面の体重を使って入力値を変換します。</p><div class="fields">${inS("ou", "PFCの入れ方", [["g", "1日のグラム"], ["kg", "体重1kgあたりのグラム"]])}</div><div class="fields two">${inF("ok", "カロリー（空けると自動）", g ? g.k : "", "2200", "numeric")}${inF("op", "たんぱく質（g）", g ? g.p : "", "120", "numeric")}${inF("of", "脂質（g）", g ? g.f : "", "60", "numeric")}${inF("oc", "炭水化物（g）", g ? g.c : "", "290", "numeric")}</div><p id="goalPreview67" aria-live="polite" class="note"></p><button class="btn" type="submit">この数字を使う</button><p id="goalOut" aria-live="polite"></p></form></div>
  <div class="sec">${refBox([R.mifflin, R.morton, R.murphy, R.helms14, R.hall])}${eachNote}</div>`, "eatgoal", undefined, ["#food", "食事にもどる"]);
  const f = $("goalForm"), go = () => { const v = Object.fromEntries(new FormData(f)), r = goalCalc(v); f._r = r; $("goalRes").innerHTML = !r ? `<p class="note">数字を入れると、ここに結果が出ます。</p>` : r.no ? `<p>${r.no}</p>` : `<small>試算 ・ 未適用</small><div class="score">${yen(r.k)}kcal</div><p>たんぱく質 <b>${r.p}g</b>・脂質 <b>${r.f}g</b>・炭水化物 <b>${r.c}g</b></p><p class="note">${v.gway === "lose" ? `使う量（約${yen(Math.round(r.tdee / 50) * 50)}kcal）から、週に体重の0.5%くらい減るように引いています。1日500kcalをこえて減らすと筋肉が増えにくいので、そこを上限にしています。` : v.gway === "gain" ? "使う量より300kcal多くしています。どれだけ多くするのが一番よいかは、研究でまだ決まっていません。" : "使う量と同じにしています。"}ふだんの活動を含む試算で、運動分は重ねて足しません。たんぱく質は、体重（BMI30相当まで）1kgあたり${v.gway === "lose" ? "2.2g（研究で差が出なくなる範囲の上のほう）" : "1.6g"}、脂質はカロリーの25%、残りが炭水化物です。2〜3週間の体重の動きを見て直してください。</p><button class="btn main" type="button" data-nugoal="1">この目標を使う</button>`; const m = load("muscle-paper-calc", {}); m.me = { ...m.me, sex: v.gsex }; [["gkg", "kg"], ["gcm", "cm"], ["gage", "age"]].forEach(([a, b]) => { if (String(v[a]).trim()) m.me[b] = v[a]; }); m.kcal2 = { sex: v.gsex }; keep("muscle-paper-calc", m); };
  f.addEventListener("input", go); f.addEventListener("submit", e => e.preventDefault()); go();
  meal67.bind();
}

// ===== 成分表示を読む =====
// 「1袋(80g)当たり 熱量 312kcal たんぱく質 5.2g 脂質 …」から数字を取り出す
function parseLabel(raw) {
  const s = String(raw??'').slice(0,12000).normalize("NFKC").replace(/(\d),(?=\d{3}(?!\d))/g,"$1").replace(/[ \t]+/g," ").replace(/(\d)\s*[.・]\s*(\d)/g,"$1.$2").replace(/[Oo](?=\s*g)/g,"0");
  const at=key=>{
    const m=s.match(new RegExp(`(?:${key})\\s*(?:\\((?:g|kcal)\\))?\\s*[:：=]?\\s*(\\d+(?:\\.\\d{1,3})?)(?![\\d.])\\s*(mg|kg|ml|g|kcal|kj)?`,"i"));
    if(!m)return null;
    const u=m[2]?.toLowerCase();
    if(u==="ml"||u==="kg"||u==="kcal"||u==="kj")return null;
    return u==='mg'?+m[1]/1000:+m[1];
  };
  const km=s.match(/(?:^|[^\d.−-])(\d+(?:\.\d{1,3})?)\s*(?:k\s*cal|kca[1I|]|キロカロリー)/i);
  const k=km?+km[1]:at("熱\\s*量|エネルギー|カロリー");
  const p=at("た\\s*ん\\s*[ぱばはほ]{1,2}\\s*く\\s*質|タンパク質|蛋白質|んぱく質|プロテイン"),f=at("脂\\s*質|脂資|旨質");
  const c0=at("炭\\s*水\\s*化\\s*物|炭水化|水化物"),sug=at("糖\\s*質"),fib=at("食物繊維");
  const c=c0??(sug!==null&&fib!==null?Number((sug+fib).toFixed(6)):null);
  const counted=s.match(/(\d+(?:\.\d+)?|一)\s*(食分?|袋|個|本|枚|パック|包装?|缶|瓶|カップ|切れ|スクープ|杯|人前|つ|粒)\s*(?:(?:当|あ)た?り\s*)?\(?\s*(?:約)?\s*(\d+(?:\.\d+)?)\s*(kg|g|ml|l)(?=\s*(?:\)|当|あ|分))/i);
  const mass=counted||s.match(/()()(\d+(?:\.\d+)?)\s*(kg|g|ml|l)\s*\)?\s*(?:当|あ)た?り/i);
  if(mass){
    const t=mass[4].toLowerCase(),unit=t==="ml"||t==="l"?"ml":"g";
    const g=+(+mass[3]*(['kg','l'].includes(t)?1000:1)).toFixed(5);
    return {k,p,f,c,u:counted?(mass[1]==="一"?"1":mass[1])+mass[2]:g+unit,g,unit};
  }
  const by=s.match(/(\d+(?:\.\d+)?|一)?\s*(食分?|袋|個|本|枚|パック|包装?|缶|瓶|カップ|切れ|スクープ|杯|人前|つ|粒)\s*\)?\s*(?:当|あ)た?り/i);
  const u=by?(by[1]&&by[1]!=="一"?by[1]:"1")+by[2]:"";
  return {k,p,f,c,u,g:0,unit:'g'};
}

const labelOk = r => { const e = r.p * 4 + r.f * 9 + r.c * 4; return !(r.k > 20 && Math.abs(e - r.k) > Math.max(25, r.k * .25)); };
// パッケージ表示は１つ。分けた各回は、保存する直前まで元の表示値から計算する。
const meal46=(()=>{
 const unitList=['g','ml','個','袋','枚','本','包','食','杯','切れ','缶','箱','パック','粒','つ'];
 const names=['エネルギー','たんぱく質','脂質','炭水化物'];
 const axes=['K','P','F','C'],stamp=JSON.stringify;
 const tidy=s=>String(s??"").normalize("NFKC").trim();
 const clean=s=>esc(String(s??''));
 const write=(v,n=3)=>Number(v.toFixed(n));
 const sig=(n,u)=>write(n)+u;
 const fmt=v=>v.map((x,i)=>i?['','P','F','C'][i]+write(x)+'g':write(x)+' kcal').join(' ・ ');
 const nowDay=()=>NU.d||today(),nowSlot=()=>NU.slot<0?slotNow():NU.slot;
 const dayVal=s=>{const d=dayOf(s);return Number.isInteger(d)&&d>=18000&&d<=today()&&s===isoOf(d)?d:NaN};
 // 同一単位系内だけ換算。例えば100mlを100gとみなさない。
 function parse(s,u='',fraction=false){
   s=tidy(String(s??'').replace(/([0-9０-９])(?=[¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])/g,"$1 ")).replace(/⁄/g,'/').toLowerCase();
   const suffix=s.match(/(?:kcal|mg|kg|ml|cc|g|l|個|袋|枚|本|包|食|杯|切れ|缶|箱|パック|粒|つ)$/i)?.[0];
   let coef=1;
   if(suffix){
     if(u==='g'&&suffix==='kg'||u==='ml'&&suffix==='l')coef=1000;
     else if(u==='g'&&suffix==='mg')coef=.001;
     else if(suffix!==u&&!(u==='ml'&&suffix==='cc'))return NaN;
     s=s.slice(0,-suffix.length).trim();
   }
   if(/^(?:\d{1,6}(?:\.\d{1,3})?|\.\d{1,3})$/.test(s))return write(+s*coef,6);
   const m=fraction&&s.match(/^(?:(\d{1,4})\s+)?(\d{1,5})\s*\/\s*(\d{1,5})$/);
   if(m&&+m[3]&&(!m[1]||+m[2]<+m[3]))return (+m[1]||0)*coef+coef*+m[2]/+m[3];
   return NaN;
 }
 const options=(a,v)=>a.map(([k,l])=>`<option value="${clean(k)}" ${String(v)===String(k)?'selected':''}>${clean(l)}</option>`).join('');
 const btn=(id,text,cls='',v='',opts='')=>`<button type="button" class="${cls}" data-m46="${id}" data-v46="${v}" ${opts}>${text}</button>`;
 const input=(id,l,v='',hint='',mode='decimal',max=15)=>`<label>${l}<input type="text" autocomplete="off" maxlength="${max}" id="m46${id}" inputmode="${mode}" value="${clean(v)}" placeholder="${clean(hint)}"></label>`;
 const grid=(s,c='two46')=>`<div class="${c}">${s}</div>`;
 const bar=s=>`<div class="strip46">${s}</div>`;
 const card=(s,c='plate46')=>`<div class="${c}">${s}</div>`;
 const check=(k,t)=>`<label class="check46"><input type="checkbox" id="m46${k}"><span>${t}</span></label>`;
 const meter=(v,head,extra='')=>`<div class="tile46">${head}${extra}${grid(v.map((n,i)=>`<div><small>${['kcal','P (g)','F (g)','C (g)'][i]}</small><b>${write(n)}</b></div>`).join(''),'four46')}</div>`;
 const extract=(s,g=0)=>{
   const m=tidy(s).match(/^(\d+(?:\.\d+)?)\s*(g|ml|個|袋|本|切れ|枚|包|食|杯|缶|箱|パック|粒|つ)$/i);
   return g>0?{unit:'g',base:g}:m?{unit:m[2].toLowerCase(),base:+m[1]}:{unit:'個',base:1};
 };
 function fromOwn(x){
   const [name,desc,g,...v]=x;
   return {name,...extract(desc,g),v,origin:desc};
 }
 function baseOf(s){
   const n=s.name.trim(),u=s.unit,b=parse(s.base,u);
   const v=s.v.map((val,i)=>parse(val,i?'g':'kcal'));
   if(!n||n.length>40||n===DAYSUM)return {error:'商品名を40文字以内で入力してください。',id:'Name'};
   if(!unitList.includes(u)||!(b>=.001&&b<=100000))return {error:'表示１回分の量と単位を確認してください。',id:'Base'};
   const i=v.findIndex((x,i)=>!Number.isFinite(x)||x<0||x>[20000,2000,2000,3000][i]);
   if(i>=0||!meal34.valid(v))return {error:`${names[i]}の数字と単位を確認してください。ゼロの場合も 0 を入力します。`,id:axes[i]};
   const risk=[];
   if(!labelOk({k:v[0],p:v[1],f:v[2],c:v[3]})||!v[0]&&v.slice(1).some(Boolean))risk.push('表示のkcalとP・F・Cの概算に開きがあります。');
   if(u==='g'&&v[1]+v[2]+v[3]>b+1)risk.push('P・F・Cの合計が基準の重さを超えています。');
   return {n,u,b,v,risk};
 }
 function product(x){
   const row=[x.n,sig(x.b,x.u),x.u==='g'?x.b:0,...x.v];
   return stamp(cleanEat({own:[row]}).own[0])===stamp(row)?row:null;
 }
 const status=s=>({error:s});
 function part(x,y){
   const {u,b}=x,raw=y.fields,amount=k=>parse(raw[k],u,true),count=k=>parse(raw[k],'',true);
   const rest=k=>tidy(raw[k])?amount(k):0;
   const day=dayVal(y.date),slot=+y.slot;
   if(!Number.isInteger(day)||!Number.isInteger(slot)||!SLOT[slot])return status('記録する日と時間帯を確認してください。');
   const unit=v=>sig(v,u),num=v=>write(v,4);
   let qty,whole=0,memo='',restText='';
   if(y.how==='direct'){
     qty=amount('Taken');memo='食べた量を指定';
   }else if(y.how==='ratio'){
     const n=count('Units');
     if(!(n>0))return status('表示何回分かを入力してください。1/3 のように書けます。');
     qty=n*b;memo=`${unit(b)} × ${tidy(raw.Units)} 回分`;
   }else if(y.how==='scale'){
     if(u!=='g')return status('容器ごとの差は g の表示で使えます。');
     const start=amount('Before'),end=amount('After');
     if(!(start>0&&end>=0&&end<start))return status('同じ容器ごと、食べる前と後を量ってください。後は前より少ない量です。');
     qty=start-end;memo=`容器込み ${unit(start)} − ${unit(end)}`;
   }else if(y.how==='left'){
     const one=amount('Size'),packs=count('Packs'),left=amount('Left');
     if(!(one>0&&packs>0))return status('１つの内容量と、開けた数を入力してください。');
     whole=one*packs;
     if(!(left>=0&&left<whole))return status('残した量を合計で入力。食べ切ったら 0 です。');
     qty=whole-left;memo=`${unit(one)} × ${num(packs)}${u==="ml"?"本":"袋"} − ${unit(left)}`;restText=`残り ${unit(left)}`;
   }else if(y.how==='divide'){
     whole=amount('Whole');
     const total=count('Pieces'),taken=count('Mine'),left=rest('Skip');
     if(!(whole>0&&Number.isInteger(total)&&total<=10000&&total>0))return status('全体の量と、何等分かを整数で入力してください。');
     if(!(taken>0&&taken<=total))return status('自分の取り分は全体を超えない数にします。');
     const share=whole*taken/total;
     if(!(left>=0&&left<share))return status('食べ残しは自分の取り分より少なくしてください。');
     qty=share-left;memo=`${unit(whole)} ÷ ${total} × ${tidy(raw.Mine)}`+(left?` − ${unit(left)}`:'');
     restText=`１つ ${unit(whole/total)} ／ 自分の取り分 ${unit(share)}`;
   }else return status('計算方法を選んでください。');
   if(!(qty>=.001&&qty<=100000&&whole<=100000))return status('食べた量と単位を確認してください。量は0.001〜100,000の範囲です。');
   const v=x.v.map(z=>z*qty/b);
   if(!meal34.valid(v.map(r1)))return status('換算した値が記録できる範囲を超えます。表示の量と単位を確認してください。');
   return {qty,whole,memo,restText,day,slot,v};
 }
 // 量は0.001、栄養値は0.1単位の端数を大きい順に配分。
 function distribute(xs,scale){
   const values=xs.map(v=>write(v*scale,9)),floor=values.map(Math.floor);
   const n=Math.round(write(xs.reduce((a,b)=>a+b,0)*scale,8))-floor.reduce((a,b)=>a+b,0);
   const ranks=values.map((v,i)=>[i,write(v-floor[i],8)]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
   for(let i=0;i<n&&i<ranks.length;i++)floor[ranks[i][0]]++;
   return floor.map(v=>v/scale);
 }
 function split(items){
   const cols=axes.map((k,j)=>distribute(items.map(x=>x.v[j]),10));
   return items.map((x,i)=>cols.map(a=>a[i]));
 }

 const css=`#meal46{--leaf:#0e665c;--mid:#416a65;--line46:#d1e4dd;--pale:#eff6f2;background:#fafcf9;color:#123e40;font-size:14px}
#meal46[open]{display:flex;flex-direction:column;overflow:hidden}
#meal46 *{min-width:0}
#meal46 .head35{position:static;flex:none;background:#fafcf9;border-color:var(--line46)}
#meal46 .head35 b{font-size:17px}
#meal46 .main35{overflow:auto;overscroll-behavior:contain;flex:1;padding-block:8px 15px;scroll-padding-block:12px}
#meal46 :is(input:not([type=checkbox]),select){display:block;padding:9px;background:white;color:#153d3b;border:1px solid #b6cdc6;border-radius:12px;font:500 16px/1.35 system-ui;margin-top:4px;min-height:44px;width:100%}
#meal46 ul{padding-left:19px;margin:3px 0}
#meal46 li{font-size:12px}
#meal46 label{display:block;font-weight:650;font-size:13px}
#meal46 small{color:var(--mid);font-size:12px;line-height:1.5;font-weight:450}
#meal46 :is(button:not(.btn),.jump35){border-color:#cfe2d9;background:#fff;color:#124e4b;white-space:normal;line-height:1.35;padding:8px;min-height:43px}
#meal46 :is(button[aria-pressed=true],button.primary35){background:var(--leaf);border-color:var(--leaf);color:#fff}
#meal46 :is(button,input,select):focus-visible{outline:3px solid #91c1ae;outline-offset:2px}
#meal46 .sub46{padding:4px 6px;font-size:12px;min-height:37px}
#meal46 h3{font-size:16px;margin:2px 0 6px}
#meal46 .step46{display:flex;align-items:center;gap:6px;margin:4px 0 10px;font-size:13px;font-weight:700}
#meal46 .step46 span{color:#527069;flex:1;text-align:center;padding:0 0 6px;border-bottom:3px solid #dce9df}
#meal46 .step46 [aria-current]{color:var(--leaf);border-color:var(--leaf)}
#meal46 :is(.plate46,.paper46,.tip46,.flag46){background:#fff;border:1px solid var(--line46);padding:12px;margin:9px 0;border-radius:16px}
#meal46 .paper46{background:var(--pale)}
#meal46 .tip46{background:#f3f7ea;border-color:#dbe8c6;color:#23573e}
#meal46 .flag46{color:#704310;background:#fff0d0;border-color:#e9d49e;font-size:13px;padding:9px 11px}
#meal46 .flag46:empty{display:none}
#meal46 .check46{display:flex;align-items:center;gap:9px;padding:8px 1px;font-size:14px}
#meal46 .check46 input{appearance:auto;flex:none;margin:0;width:22px;height:22px;accent-color:#115e55}
#meal46 :is(.two46,.three46,.four46,.dest46,.pick46){display:grid;gap:7px;margin:7px 0;align-items:end;grid-template-columns:repeat(2,minmax(0,1fr))}
#meal46 .three46{grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch}
#meal46 .four46{grid-template-columns:repeat(4,minmax(0,1fr));align-items:stretch}
#meal46 .dest46{grid-template-columns:minmax(0,1.65fr) minmax(0,1fr)}
#meal46 .pick46{align-items:stretch}
#meal46 :is(.two46,.three46,.four46,.pick46) button{font-size:13px;padding-inline:3px}
#meal46 .strip46{display:flex;justify-content:space-between;align-items:center;gap:7px}
#meal46 .strip46 button{flex:none}
#meal46 .strip46 p{margin:0}
#meal46 .strip46 b{font-weight:740}
#meal46 .tile46{background:linear-gradient(112deg,#0c4b48,#14615b 58%,#164951);padding:12px 13px;border-radius:16px;margin:7px 0;color:white;font-variant-numeric:tabular-nums}
#meal46 .tile46 small{color:#d0e9e2}
#meal46 .tile46 strong{display:block;font-size:22px;line-height:1.3;color:#efffe0}
#meal46 .tile46 .four46{margin:9px 0 0;gap:4px}
#meal46 .tile46 .four46 b{font-size:17px;line-height:1.25}
#meal46 .tile46 .rule46{border-top:1px solid #ffffff40;margin:7px 0;padding-top:6px}
#meal46 .math46{font-variant-numeric:tabular-nums;line-height:1.55;margin:6px 0 0;font-weight:650}
#meal46 .meter46{border-radius:9px;display:flex;background:#ffffff40;overflow:hidden;height:9px;margin:9px 0}
#meal46 .meter46 i{background:#c1e892}
#meal46 .tag46{display:inline-block;color:#105445;font-weight:700;background:#e0f1e6;padding:3px 7px;border-radius:8px;font-size:12px}
#meal46 .tab46{display:block;text-align:left;width:100%;margin:6px 0}
#meal46 .tab46 small{font-weight:450}
#meal46 .row46{padding:8px 0;border-top:1px solid var(--line46)}
#meal46 .row46:first-child{padding-top:0;border:0}
#meal46 .row46 p{font-size:13px;margin:2px 0}
#meal46 .foot46{border-top:1px solid var(--line46);flex:none;background:#fff;padding:9px 12px max(9px,env(safe-area-inset-bottom))}
#meal46 .foot46 button{min-height:46px}
#meal46 .foot46 small{margin-bottom:5px}
#meal46 .foot46 .flag46{margin:1px 0 6px}
#meal46 .bar46{display:grid;gap:7px;grid-template-columns:.8fr 1.45fr}
#meal46 details{padding:7px 0;border-color:var(--line46)}
#meal46 details summary{font-size:14px}
@media(max-width:350px){#meal46 .tile46 .four46 b{font-size:15px}#meal46 .tile46 strong{font-size:19px}#meal46 .tile46,#meal46 .plate46,#meal46 .paper46{padding:9px}#meal46 .step46{font-size:12px;gap:3px}}
@media(max-height:510px){#meal46[open]{display:block;overflow:auto}#meal46 .main35{overflow:visible}}
`;
 const link=(i='',name='')=>i===''?`<button type="button" data-open46="" style="display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;border:none;border-radius:17px;background:linear-gradient(118deg,#0f4f4c,#1b6056);color:#fff;padding:13px 15px;margin:6px 0 14px;width:100%"><span><b style="font-size:16px">食べた分を分けて記録</b><small style="display:block;color:#d0f3df;font-size:12px">個包装・食べ残し・何回かに分けた日</small></span><span style="font-size:21px">›</span></button>`:mpUnlocked()?`<button type="button" class="chip" data-open46="${i}" data-name46="${clean(name)}">換算</button>`:'';
 const revise=x=>mpUnlocked()&&x[3]!==DAYSUM&&!x[0].startsWith('b41')?`<button type="button" class="chip" data-correct46="${x[0]}">商品の表示で計算し直す</button>`:'';
 const modeName={direct:'食べた量',ratio:'分数・何回分',left:'袋の残り',scale:'容器ごと量る',divide:'個包装・シェア'};
 function open(source='',id='',key=''){
   if(!mpUnlocked())return;
   const snap=foods(),cache=stamp(snap),editing=id&&snap.find(x=>x[0]===id);
   if(id&&(!editing||editing[3]===DAYSUM||id.startsWith('b41')))return;
   const own=eat().own,saved=own.find(x=>x[0]===editing?.[3]);
   const fromPage=(source===''&&!id&&$('labForm'))?capture():null;
   const item=source!==''?(key?own.find(x=>x[0]===key):own[+source]):saved;
   const defaultUnit=editing&&/^\d+(?:\.\d+)?(?:g|ml|袋|個|本|枚|杯|缶|パック)$/.test(editing[4])?extract(editing[4]).unit:"g";
   const initial=item?fromOwn(item):fromPage||{name:editing?.[3]||'',unit:defaultUnit,base:['g','ml'].includes(defaultUnit)?100:1,v:['','','','']};
   const pane=localPane35('meal46',editing?'表示から計算し直す':'食べた分を分けて記録',css);
   if(!pane)return;
   const {el,root,close}=pane;
   const bottom=document.createElement('div');bottom.className='foot46';el.append(bottom);
   const q=k=>el.querySelector('#m46'+k),val=k=>q(k)?.value??'';
   let x=null,index=-1,parts=[],tmp=null,step=0,dirty=false,ready=null,from=null,library=own.slice();
   const active=()=>{
     if(!el.open)return false;
     if(mpUnlocked())return true;
     dirty=false;ready=null;step=0;el.querySelector('.head35 b').textContent='会員メニュー';
     root.innerHTML='<p>会員連携を確認してください。入力は記録していません。</p>';bottom.replaceChildren();return false;
   };
   function discard(){
     if(!dirty||confirm('記録前の入力を破棄して閉じますか？'))close();
   }
   el.querySelector('[data-close35]').onclick=discard;
   el.oncancel=e=>{e.preventDefault();discard()};
   const notice=s=>{if(q('Notice'))q('Notice').textContent=s};
   function page(n,html,buttons){
     step=n;ready=null;
     root.innerHTML=`<div class="step46">${["１　表示","２　食べた分","３　確認"].map((t,i)=>`<span ${n===i+1?'aria-current="step"':''}>${t}</span>`).join("")}</div>`+html;
     bottom.innerHTML=`<div class="flag46" id="m46Notice" role="status"></div>`+buttons;
     el.scrollTop=root.scrollTop=0;
   }
   function baseInput(){
     return {name:val('Name'),unit:val('Unit'),base:val('Base'),v:axes.map(val)};
   }
   function baseView(s=initial){
     const base=s.base??'',prev=editing?card(`<b>修正する記録</b>　${isoOf(editing[1])}・${SLOT[editing[2]]}
       <p>${clean(editing[3])}　${clean(editing[4])}</p><small>${fmt(editing.slice(5))}。保存前に変更前後を比べられます。</small>`):"";
     page(1,prev+
       (!parts.length&&own.length?`<details id="m46Shelf"><summary>登録商品から選ぶ　${own.length}品</summary>
        <input type="search" id="m46Find" aria-label="登録商品の絞り込み" placeholder="商品名で絞り込み" maxlength="40" autocomplete="off"><div id="m46Items"></div></details>`:"")+
       input("Name","商品名",s.name,"例　豆乳ドリンク","text",40)+
       card(`<h3>栄養表示の「〇〇当たり」</h3><small>内容量と表示の基準が違う場合は、表示の方を使います。</small>
         ${grid(input("Base","基準量",base,"例　150")+`<label>単位<select id="m46Unit" ${parts.length?'disabled':''}>${options(unitList.map(u=>[u,u]),s.unit)}</select></label>`)}
         ${parts.length?'<small>単位を変える場合は、今回分を取り消してから始め直してください。</small>':
           grid([['100g','100 g'],['100ml','100 ml'],['1袋','１袋'],['1個','１個']].map(([k,t])=>btn("preset",t,"",k)).join(""),'four46')}
         <small>１袋（85g）なら、85g または１袋を選べます。</small>`,"paper46")+
       grid(axes.map((k,i)=>input(k,names[i]+(i?'（g）':'（kcal）'),s.v[i],i?'0':'例　156')).join(""))+
       '<small>すべて同じ基準の表示値を入れます。０も入力してください。P はたんぱく質、F は脂質、C は炭水化物です。</small>'+
       '<div id="m46Info"></div>'+
       `<details><summary>この表示を商品として残す</summary><small>食事とは別に登録します。単位と表示値は次回も確認してください。登録値は小数１桁までです。</small>
       ${btn('register','登録・更新する','full35')}<div id="m46Registered" role="status"></div></details>`,
       btn('next','食べた分を計算する　›','primary35 full35'));
     drawShelf();info();
   }
   function drawShelf(){
     if(!q('Items'))return;
     const qname=tidy(val('Find')).toLowerCase();
     library=own.filter(t=>tidy(t[0]).toLowerCase().includes(qname));
     q('Items').innerHTML=library.slice(0,12).map((x,i)=>btn("load",`<b>${clean(x[0])}</b><small>${clean(x[1])}${x[2]?' ／ '+x[2]+'g':''} ・ ${x[3]} kcal</small>`,"tab46",i)).join("")||
       '<small>該当する商品はありません。</small>';
     if(library.length>12)q("Items").insertAdjacentHTML("beforeend","<small>先頭12件を表示。名前で絞り込めます。</small>");
   }
   function info(){
     const data=baseOf(baseInput());
     const target=q('Info');target.innerHTML='';
     if(data.error)return;
     target.innerHTML=card(`<strong>${sig(data.b,data.u)} 当たり ${fmt(data.v)}</strong>`+
       (data.risk.length?`<div class="flag46">${data.risk.join(" ")} 単位と基準量を確認してください。</div>`:""),"tip46");
   }
   function next(register=false){
     const base=baseOf(baseInput());
     if(base.error){q(base.id)?.focus();return notice(base.error)}
     if(base.risk.length&&!confirm(base.risk.join("\n")+"\n単位と基準量を確認しましたか？"))return;
     if(!active())return;
     if(register){
       const row=product(base);
       if(!row)return notice('登録できる上限か小数１桁を超えています。食事の試算はそのまま続けられます。');
       const result=storeOwn(row);
       if(!result.ok)return notice(result.message);
       own.splice(0,own.length,...eat().own);drawShelf();
       notice('');q("Registered").textContent='「'+base.n+'」を登録しました。食事はまだ記録していません。';return;
     }
     if(parts.length&&base.u!==x.u)return notice('単位が異なります。元の単位に戻してください。');
     const changed=x&&stamp(base)!==stamp(x);
     if(parts.length&&changed&&!confirm('確認中の全'+parts.length+'回を新しい表示値で計算し直しますか？'))return;
     if(changed&&tmp&&x.u!==base.u){
       if(!confirm("基準の単位が変わりました。古い単位の量を消して入力し直しますか？"))return;
       tmp=draft(dayVal(tmp.date)||nowDay(),+tmp.slot);
     }
     x=base;
     if(from==="review"){from=null;return review()}
     if(!tmp){
       const intended=editing&&String(editing[4]).endsWith(x.u)?editing[4].slice(0,-x.u.length):'';
       tmp=draft(editing?.[1]??nowDay(),editing?.[2]??nowSlot());
       if(intended&&parse(intended)>0)tmp.fields.Taken=intended;
       if(!editing&&fromPage&&fromPage.unit===x.u&&fromPage.name.trim()===x.n&&parse(fromPage.base,x.u)===x.b&&fromPage.take>0)tmp.fields.Taken=String(fromPage.take);
     }
     portion();
   }
   function draft(day,slot){return {date:isoOf(day),slot:String(slot),how:'direct',fields:{Packs:'1',Mine:'1'}}}
   function portion(){
     const y=tmp;
     page(2,bar(`<div><b>${clean(x.n)}</b><small>${sig(x.b,x.u)}当たり ${fmt(x.v)}</small></div>${btn("basis","表示を直す","sub46")}`)+
       `<div class="dest46">
         <label>記録日<input id="m46Date" type="date" min="${isoOf(18000)}" max="${isoOf(today())}" value="${clean(y.date)}"></label>
         <label>時間帯<select id="m46Slot">${options(SLOT.map((l,i)=>[i,l]),y.slot)}</select></label></div>`+
       grid(Object.entries(modeName).filter(([k])=>k!=='scale'||x.u==='g').map(([k,t])=>btn('how',k==='left'&&x.u==='ml'?'ボトルの残り':t,'',k,`aria-pressed="${y.how===k}"`)).join(''),'pick46')+
       `<div class="paper46" id="m46Fields"></div><div id="m46Trial" aria-live="polite"></div>`+
       (parts.length&&index<0?btn('dropDraft','この回をやめて確認に戻る','full35'):""),
       (parts.length?`<small>今回の下書き　${index>=0?index+1+'回目を編集':parts.length+'回 ＋ 今回'}</small>`:"")+
       grid(btn('basis','‹　栄養表示')+btn('append',editing?'修正内容を見る':index<0?'この回を確認する':'変更を確認する','primary35'),'bar46'));
     fields();
   }
   const unitPart=()=>`（${x.u}）`;
   function fields(){
     const {how,fields:z}=tmp,U=unitPart();
     const field=(k,l,h='',u=true)=>input(k,l+(u?U:''),z[k]??'',h,how==='ratio'||k==='Mine'?'text':'decimal');
     const parts=how==='direct'?field('Taken','食べた量',x.u==='g'?'例　120':x.u==='ml'?'例　250':'例　2.5')+`<small>単位は ${x.u}。${x.u==='ml'?'1.5L':x.u==='g'?'0.2kg':'1/2'} のように入力できます。</small>`:
       how==='ratio'?field('Units',`表示の ${sig(x.b,x.u)} を何回分？`,'例　1/3',false)+
       grid(['1/4','1/3','1/2','2/3','3/4','1','1 1/2','2'].map(n=>btn('fraction',n,'',n)).join(''),'four46')+
       '<small>整数と分数の間に空白を入れると、１と半分は「1 1/2」です。</small>':
       how==='scale'?`<b>容器はそのまま</b><small>同じ容器・ふたで食べる前後の重さを入れます。差を食べた分として計算します。</small>`+
         grid(field('Before','食べる前','例　332')+field('After','食べた後','例　217')):
       how==='left'?'<b>開けた容器をまとめて計算</b>'+
         grid(field('Size',x.u==='ml'?'１本の量':'１袋の量','例　180')+field('Packs',x.u==='ml'?'本数':'袋の数','1',false))+field('Left','全部の残り','食べ切ったら 0')+
         '<small>袋や容器は除き、今回食べなかった量をまとめて入力します。</small>':
       '<b>１袋のうち何個？ 何人分？</b><small>同じ量に分けた場合の試算です。</small>'+
       field('Whole','全体の量','例　240')+grid(field('Pieces','何等分','例　6',false)+field('Mine','自分の取り分','例　2',false))+
       field('Skip','自分が残した量','任意・なければ 0')+
       '<small>８個入りを２個食べたら「８」「２」。自分の食べ残しだけ引きます。</small>';
     q('Fields').innerHTML=parts;
     root.querySelectorAll('[data-m46=how]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v46===how));
     trial();
   }
   function trial(){
     const z=part(x,tmp);
     q('Trial').innerHTML=z.error?`<small>${clean(z.error)}</small>`:
       meter(split([z])[0],`<small>この回　${tmp.how==="left"&&x.u==="ml"?"ボトルの残り":modeName[tmp.how]}</small><strong>${sig(z.qty,x.u)} 食べた</strong>`,
         (z.whole?`<div class="meter46"><i style="width:${Math.min(100,100*z.qty/z.whole)}%"></i></div><small>${clean(z.restText)}　全体の ${write(z.qty/z.whole*100,1)}％</small>`:"")+
         `<div class="math46">${clean(z.memo)}</div><small>表示値 × ${write(z.qty/x.b,5)}（概算）</small>`);
   }

   function add(){
     const z=part(x,tmp);
     if(z.error)return notice(z.error);
     if(index<0&&parts.length>=(editing?1:12))return notice('一度に記録できる回数を超えています。');
     if(index<0)parts.push(tmp);else parts[index]=tmp;
     tmp=null;index=-1;review();
   }
   function review(){
     const items=parts.map(y=>part(x,y));
     const bad=items.findIndex(z=>z.error);
     if(bad>=0){edit(bad,false);return notice(items[bad].error)}
     const allocated=split(items),amounts=distribute(items.map(z=>z.qty),1000);
     const qty=amounts.reduce((a,v)=>a+v,0);
     const total=allocated.reduce((a,v)=>a.map((n,j)=>write(n+v[j],1)),[0,0,0,0]);
     const counted=new Set(),counts=new Set(),days=new Map();
     let dup=false;
     const rows=items.map((z,i)=>{
       const v=allocated[i];
       const match=snap.filter(r=>r[1]===z.day&&r[2]===z.slot&&r[0]!==id&&tidy(r[3])===tidy(x.n));
       const key=z.day+'/'+z.slot;
       const repeated=counted.has(key);
       counted.add(key);
       if(!days.has(z.day))days.set(z.day,[]);
       days.get(z.day).push(i);
       if(match.length||repeated)dup=true;
       const adjusted=amounts[i]!==write(z.qty)||v.some((n,j)=>n!==r1(z.v[j]));
       if(adjusted)counts.add(i);
       return `<div class="row46">${bar(`<div><span class="tag46">${i+1}回目</span> <b>${isoOf(z.day)}・${SLOT[z.slot]}</b></div><b>${sig(amounts[i],x.u)}</b>`)}
         <p>${fmt(v)}</p><small>${clean(z.memo)}${adjusted?' ・ 端数調整あり':''}</small>
         ${match.length||repeated?`<div class="flag46">${match.length?'同名の記録あり　'+match.map(a=>clean(a[4])).slice(0,4).join('・'):''}${repeated?' 今回の中にも同じ日・時間帯があります。':''}</div>`:''}
         ${grid(btn("edit","直す","sub46",i)+(!editing&&items.length<12?btn("repeat","別の回へ","sub46",i):"")+(items.length>1?btn("remove","外す","sub46",i):""),items.length>1&&items.length<12?'three46':'two46')}</div>`;
     }).join("");
     const entries=items.map((z,i)=>[editing?.[0]||newId(),z.day,z.slot,x.n,sig(amounts[i],x.u),...allocated[i]]);
     const after=[...days.entries()].sort((a,b)=>a[0]-b[0]).map(([d,ix])=>{
       const dayTotal=sumOf(snap.filter(r=>r[1]===d&&r[0]!==id));
       return `<div class="row46"><b>${isoOf(d)}　${ix.length}回分</b>
         <small>${fmt(dayTotal)} →</small><p>${fmt(ix.reduce((v,i)=>v.map((n,j)=>n+allocated[i][j]),dayTotal))}</p></div>`;
     }).join("");
     const previous=editing?card(`<b>修正前　${isoOf(editing[1])}・${SLOT[editing[2]]}</b><small>${clean(editing[3])}　${clean(editing[4])} ／ ${fmt(editing.slice(5))}</small><p>変更後との差 ${allocated[0].map((n,i)=>{const d=write(n-editing[5+i],1);return (i?['','P','F','C'][i]+' ':'')+(d>0?'＋':'')+d+(i?'g':'kcal')}).join(" ／ ")}</p>`,"paper46"):"";
     const ask=dup?check("Dup","同名・同じ時間帯の重複を確認しました"):"";
     page(3,bar(`<div><b>${clean(x.n)}</b><small>${sig(x.b,x.u)}当たり ${fmt(x.v)}</small></div>${btn("basis","表示を直す","sub46")}`)+
       meter(total,`<small>${editing?'修正後':parts.length+"回の合計"}　／　${days.size}日</small><strong>${sig(qty,x.u)}</strong>`)+
       previous+card(rows)+
       (!editing&&parts.length<12?btn("more","＋　別の量・別の回を追加","full35"):"")+
       (items.length>1?`<details><summary>分けたときの端数${counts.size?'を調整しました':'について'}</summary><small>各回の計算後に合計が合うよう、量は0.001単位、栄養値は0.1単位の端数を配分。端数の大きい回から、同じ場合は入力順です。</small></details>`:"")+
       `<details><summary>記録後の１日合計を確認</summary>${after}<small>修正中の１件を除いた値に、今回の分を足します。</small></details>`+
       `<small>記録するのは食べた量と栄養値だけです。商品登録や入力途中の計算は自動保存しません。</small>`,
       ask+grid(btn("edit","‹　量を直す","",parts.length-1)+btn("save",editing?'この１件を修正':`${parts.length}回を食事に記録`,"primary35","",dup?"disabled":""),'bar46'));
     ready={entries,dup};
   }
   function edit(i,copy){
     if(!parts[i]||copy&&editing)return;
     tmp={...parts[i],fields:{...parts[i].fields}};
     index=copy?-1:i;
     portion();
     if(copy)notice("同じ量を写しました。新しい日付・時間帯を選んでください。");
   }
   function save(){
     if(!active()||step!==3||!ready||ready.dup&&!q("Dup")?.checked)return;
     const {entries}=ready,now=foods();
     if(cache!==stamp(now)||!safeStore(now))return notice("食事記録が変わったか、内容を読み直せません。保存せず最新の状態を確認してください。");
     if(entries.some(r=>now.some(a=>a[1]===r[1]&&a[3]===DAYSUM)))return notice("この日は合計だけの履歴です。重複を防ぐため別の日を選んでください。");
     if(editing&&stamp(entries[0])===stamp(editing))return notice("修正前と同じ内容です。");
     const combined=editing?now.map(a=>a[0]===id?entries[0]:a):[...now,...entries];
     if(!entries.length||stamp(cleanFoods(combined))!==stamp(combined))return notice('この量や日付・単位をそのまま保存できません。入力を確認してください。');
     const label=x.n+(editing?'の量と表示値を修正しました。':`を${parts.length}回に分けて記録しました。`);
     const before=NU.q;
     if(!meal34.record(now,combined,label))return notice(NOSAVE);
     ready=null;dirty=false;step=0;
     markDay();NU.q=before;
     const last=entries.at(-1);
     NU.slot=last[2];NU.d=last[1]===today()?0:last[1];
     close();
     if(location.hash==="#food"){redoBody();document.querySelector('.m34undo')?.scrollIntoView({block:'center'})}
     else location.hash="food";
   }
   function change(e){
     const elem=e.target;
     if(!elem.matches("input,select")||!active())return;
     if(elem.id==="m46Dup"){
       bottom.querySelector('[data-m46=save]').disabled=!elem.checked;return;
     }
     if(elem.id==="m46Find"){drawShelf();return}
     notice("");dirty=true;
     if(step===1){info();if(q("Registered"))q("Registered").textContent=""}
     else if(step===2){
       if(elem.id==="m46Date")tmp.date=elem.value;
       else if(elem.id==="m46Slot")tmp.slot=elem.value;
       else tmp.fields[elem.id.slice(3)]=elem.value;
       trial();
     }
   }
   el.addEventListener("input",change);el.addEventListener("change",change);
   el.addEventListener("click",e=>{
     const t=e.target.closest("[data-m46]");
     if(!t||!el.contains(t)||!active())return;
     const a=t.dataset.m46,v=t.dataset.v46;notice("");
     if(a==="load"){
       if(!library[+v]||dirty&&!confirm("表示の入力を登録商品に置き換えますか？"))return;
       dirty=true;baseView(fromOwn(library[+v]));
     }else if(a==="preset"){
       const r=extract(v);q("Base").value=r.base;q("Unit").value=r.unit;info();dirty=true;
     }else if(a==="next"||a==="register")next(a==="register");
     else if(a==="basis"){
       from=step===3?"review":"portion";
       baseView({name:x.n,unit:x.u,base:x.b,v:x.v});
     }else if(a==="how"){
       if(!Object.hasOwn(modeName,v))return;
       tmp.how=v;fields();
     }else if(a==="fraction"){
       q("Units").value=tmp.fields.Units=v;dirty=true;trial();
     }else if(a==="append"){dirty=true;add()}
     else if(a==="edit"||a==="repeat")edit(+v,a==="repeat");
     else if(a==="more"&&!editing&&parts.length<12){
       tmp=draft(dayVal(parts.at(-1).date),+parts.at(-1).slot);index=-1;portion();
     }else if(a==="dropDraft"){tmp=null;index=-1;review()}
     else if(a==="remove"&&parts.length>1){
       parts.splice(+v,1);review();
     }else if(a==="save")save();
   });
   baseView();
 }
 function safeStore(rows){
   try{
     const raw=JSON.parse(localStorage.getItem(FDK)??'[]');
     return Array.isArray(raw)&&stamp(raw)===stamp(rows);
   }catch{return false}
 }

 function capture(){
   const v=k=>$(k)?.value??"",name=v("ln"),n=v("lg"),u=v("lunit46"),desc=v("lu");
   const unit=tidy(n)?(u||"g"):tidy(desc)?extract(desc).unit:"g";
   const base=tidy(n)?n:tidy(desc)?extract(desc).base:100;
   const qty=v('lau')==='g'?parse(v('la'),unit,true):parse(v('la'),'',true)*parse(base,unit);
   const take=tidy(n)||tidy(desc)?write(qty,6):0;
   return {name,unit,base,v:axes.map(k=>v('l'+k.toLowerCase())),take};
 }
 function unitUI(){
   const u=$('lunit46')?.value||'g';
   if($("lau"))$("lau").options[1].textContent=u;
 }
 function planOwn(row){
   if(!mpUnlocked())return {message:'会員連携を確認してください。'};
   let raw;
   try{raw=JSON.parse(localStorage.getItem(EK)??'{}')}catch{return {message:'登録済みの商品を読み取れません。'}}
   const box=eat(),before=stamp(box);
   if(!raw||typeof raw!=='object'||raw.own&&stamp(raw.own)!==stamp(box.own))return {message:'既存の商品を保護するため更新しません。'};
   const old=box.own.find(t=>t[0]===row[0]);
   if(old&&stamp(old)===stamp(row))return {ok:true,exists:true};
   if(!old&&box.own.length>=300)return {message:'登録商品は300件までです。前の商品は消していません。'};
   if(old&&!confirm(`「${row[0]}」の登録表示を変更しますか？\n前　${old[1]} ／ ${fmt(old.slice(3))}\n今回　${row[1]} ／ ${fmt(row.slice(3))}\nすでに記録した食事は変わりません。`))return {message:'商品を変更せずに戻りました。'};
   box.own=[row,...box.own.filter(t=>t[0]!==row[0])];
   return {ok:true,box,before};
 }
 function storeOwn(row){
   const pending=planOwn(row);
   if(!pending.ok||pending.exists)return pending;
   if(!mpUnlocked()||stamp(eat())!==pending.before)return {message:'登録内容が変わりました。内容を確認してください。'};
   return saveEat(pending.box)?{ok:true}:{message:NOSAVE};
 }
 function legacy(saveOnly){
   if(!mpUnlocked())return labSay('会員連携を確認してください。');
   const s=capture(),named=tidy($('lu').value),qty=tidy($('lg').value);
   if(!qty&&!named){s.base=1;s.unit="つ"}
   if(qty&&/^\d+(?:\.\d+)?\s*(?:g|ml)$/i.test(named)){
     const explicit=extract(named);
     if(explicit.unit!==s.unit||explicit.base!==parse(qty,s.unit))return labSay("「どの量の数字か」と基準量・単位が一致しません。","lg");
   }
   const missing=s.v.map((v,i)=>!tidy(v)&&i?names[i]:"").filter(Boolean);
   if(missing.length){
     if(!confirm(missing.join("・")+" が未入力です。0gとして記録しますか？"))return;
     s.v=s.v.map(v=>tidy(v)||'0');
   }
   const x=baseOf(s);
   if(x.error)return labSay(x.error,({Name:'ln',Base:'lg',K:'lk',P:'lp',F:'lf',C:'lc'})[x.id]);
   if(x.risk.length&&!confirm(x.risk.join("\n")+"\n基準と栄養表示を確認しましたか？"))return;
   const unit=$("lau").value==="g",a=parse($("la").value,unit?x.u:"",true),q=unit?a/x.b:a;
   if(!saveOnly&&unit&&!qty&&!/^\d+(?:\.\d+)?\s*(?:g|ml)$/i.test(named))return labSay("先に基準量を入れてください。","lg");
   const row=product(x);
   if(row&&named.length<=16&&named&&x.u!=='ml'&&(x.u==='g'||!qty))row[1]=named;
   if(saveOnly){
     if(!row)return labSay("登録商品の上限か小数１桁を超えています。表示値を確認してください。");
     const res=storeOwn(row);return labSay(res.ok?`「${x.n}」を残しました。`:res.message);
   }
   const amt=x.b*q;
   if(!(amt>=.001&&amt<=100000))return labSay("食べた量と単位を確認してください。","la");
   const label=sig(amt,x.u),v=split([{v:x.v.map(z=>z*q)}])[0];
   if(!meal34.valid(v))return labSay("食べた分が記録の上限を超えています。基準と単位を確認してください。");
   if(!safeStore(foods())||foods().some(y=>y[1]===nowDay()&&y[3]===DAYSUM))return labSay("記録の状態か日付を確認してください。保存していません。");
   if(foods().some(y=>y[1]===nowDay()&&y[2]===nowSlot()&&y[3]===x.n)&&!confirm("この時間帯に同名の記録があります。さらに１件追加しますか？"))return;
   const pending=row?planOwn(row):{message:"表示値が登録商品の上限か小数１桁を超えます。"};
   if(!pending.ok&&!confirm(pending.message+"\n商品登録をせず食事だけ記録しますか？"))return;
   if(!mpUnlocked()||!putFood([[x.n,label,v]]))return labSay(NOSAVE);
   if(pending.box&&(pending.before!==stamp(eat())||!saveEat(pending.box)))NU.msg+=" 商品の登録はできませんでした。";
   location.hash="food";
 }
 function read(text){
   const r=parseLabel(text),count=[r.k,r.p,r.f,r.c].filter(v=>v!==null).length;
   if(!$("labForm")||!mpUnlocked())return 0;
   const pairs=[['lk',r.k],['lp',r.p],['lf',r.f],['lc',r.c],['lu',r.u],['lg',r.g||'']];
   const target=$("labRead46");
   if(!count){if(target)target.replaceChildren();return 0}
   const apply=()=>{
     if(!mpUnlocked())return;
     for(const [k,v] of pairs)$(k).value=v??'';
     $("lunit46").value=r.unit||"g";unitUI();
     $("la").value=r.g||"1";$("lau").value=r.g?"g":"x";
     target?.replaceChildren();checkLabel();
     labSay("表示の単位・数量と、今回の商品名を確認してください。");
   };
   if(pairs.some(([k,v])=>$(k).value&&tidy($(k).value)!==String(v??''))||$("lunit46").value!==r.unit&&$("lg").value){
     if(!target)return 0;
     target.innerHTML=`<details class="m30fold" open><summary>入力中の値を保護しています</summary>
       <p>新しい表示　${clean(r.u||"基準不明")} ${r.g?clean(r.g+r.unit):''}</p>
       ${pairs.slice(0,4).map(([k,v],i)=>`<p>${names[i]}　${clean($(k).value||'—')} → ${v??'空欄'}</p>`).join("")}
       <button type="button" class="btn" id="m46Replace">今回の表示で更新</button> <button type="button" class="link" id="m46Ignore">入力を維持</button></details>`;
     const prev=stamp(capture());
     $("m46Replace").onclick=()=>{
       if(stamp(capture())!==prev)return labSay("手入力が変わったので保護しました。もう一度読み直してください。");
       apply();
     };
     $("m46Ignore").onclick=()=>target.replaceChildren();
   }else apply();
   return count;
 }
 document.addEventListener("click",e=>{
   const t=e.target.closest("[data-open46],[data-correct46]");
   if(t)open(t.dataset.open46??"",t.dataset.correct46||"",t.dataset.name46||"");
 });
 return {open,link,revise,legacy,unitUI,read};
})();
function openLabel(photo) {
  const ocr = window.MP_OCR;
  openPage(photo ? "成分表示を読む" : "数字を自分で入れる", photo ? "袋や箱のうらの「栄養成分表示」から、カロリーとPFCを入れます。" : "プロテインや外食など、商品や店の表示を見て入れます。一度残せば、次からは名前で選べます。", `${meal46.link()}${photo ? `<div class="sec"><div class="play">${ocr ? `<h2>写真から読む</h2><p>表示の部分だけを、明るい所で、まっすぐ、大きく撮ってください。写真は端末の中だけで読み取り、どこにも送りません。</p><label class="btn main filebtn">写真を撮る・選ぶ<input type="file" id="labPic" accept="image/*"></label><p id="labMsg" aria-live="polite"></p><p class="note">初めての1回だけ、文字を読む部品（約6MB）を読み込みます。</p>` : ""}<h2>${ocr ? "文字を貼って読む" : "文字を貼る"}</h2>${ocr ? "" : `<p>写真から直接読む機能は、<a class="link" href="https://musclepaper.github.io/#label" target="_blank" rel="noopener">アプリ版</a>で使えます。</p>`}<label class="fields" for="labText"><span>iPhoneは、下の欄を長押しして「テキストをスキャン」を選ぶと、カメラで表示を読めます。Androidは、写真をGoogleレンズでひらいて文字をコピーします。</span><textarea id="labText" rows="4" placeholder="1袋（80g）当たり 熱量312kcal たんぱく質5.2g 脂質…" autocomplete="off"></textarea></label></div></div>` : ""}
  <div class="sec"><form class="play" id="labForm"><button type="button" class="chip" id="stYogurt">パルテノ 砂糖不使用 100g の値を入力</button><p class="note">手元の表示と一致するときのみ使用してください。</p>${photo ? "<h2>数字を確かめる</h2>" : ""}<div class="fields">${inF("ln", "名前", "", "チョコ味プロテイン", "text")}</div><div class="fields two">${inF("lu", "どの量の数字か", "", "1袋", "text")}${inF("lg", "基準量（分かれば）", "", "80")}${inS("lunit46","基準の単位",["g","ml"],"g")}${inF("lk", "カロリー（kcal）", "", "312")}${inF("lp", "たんぱく質（g）", "", "5.2")}${inF("lf", "脂質（g）", "", "12")}${inF("lc", "炭水化物（g）", "", "46")}</div><div id="labRead46"></div><p id="labWarn" class="note" aria-live="polite"></p><div class="fields two">${inF("la", "食べた量", "1", "1")}${inS("lau", "単位", [["x", "つ分"], ["g", "g"]])}</div><button type="button" class="btn" data-open46="">残り・分数・複数回を計算</button><button class="btn main" type="submit">食事に入れる</button><button class="link" type="button" data-nukeep="1">食べていないけど、食品だけ残す</button><p id="labOut" aria-live="polite"></p></form></div>
  ${eat().own.length ? `<div class="sec"><h2>残してある食品</h2><div class="nulist">${eat().own.map((x, i) => `<div class="nurow"><div class="nuname"><b>${esc(x[0])}</b><small>${esc(x[1])}${x[2] ? `（${x[2]}g）` : ""}・${nutLine(x.slice(3))}</small></div>${meal46.link(i,x[0])}<button class="link" type="button" data-own46="${esc(x[0])}" data-nuown="${i}">消す</button></div>`).join("")}</div></div>` : ""}`, photo ? "label" : "ownfood", undefined, ["#food", "食事にもどる"]);
  if(photo)window.read66?.mount();
}
document.addEventListener('click',e=>{
 if(e.target.id!=='stYogurt')return;
 for(const [id,v] of Object.entries({ln:'パルテノ（プレーン砂糖不使用）',lu:'1個',lg:100,lunit46:'g',lk:99,lp:10.2,lf:4.3,lc:4.9,la:1,lau:'x'}))$(id).value=v;
 meal46.unitUI();checkLabel();
});
function fillLabel(text) { return meal46.read(text) }

const labelVals = () => ({ n: $("ln").value.trim(), u: $("lu").value.trim() || "1つ", g: num($("lg").value) || 0, k: num($("lk").value), p: num($("lp").value) || 0, f: num($("lf").value) || 0, c: num($("lc").value) || 0 });
function checkLabel() { const r = labelVals(); $("labWarn").textContent = r.k > 0 && $("lp").value && $("lf").value && $("lc").value && !labelOk(r) ? `P×4＋F×9＋C×4は約${Math.round(r.p * 4 + r.f * 9 + r.c * 4)}kcalで、カロリーと離れています。読みまちがいがないか、表示と見くらべてください（お酒や食物繊維が多い食品では、離れることがあります）。` : ""; }
function keepOwn(r) { const e = eat(); e.own = [[r.n, r.u, r.g, r.k, r.p, r.f, r.c], ...e.own.filter(x => x[0] !== r.n)]; return saveEat(e); }

// ===== グラフ：線と、積み重ねた棒。指でなぞると、その日の数字が出る =====
const CHART = new Map(); let bRange = 30;
const RANGES = [[30, "1か月"], [90, "3か月"], [365, "1年"]], sday = d => dstr(d).split("（")[0];
function niceAxis(lo, hi, n = 4) { if (hi - lo < 1e-6) { lo -= 1; hi += 1; } const raw = (hi - lo) / n, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x >= raw); const a = Math.floor(lo / s) * s, t = []; for (let v = a; v < hi + s * .999; v += s) t.push(Math.round(v * 1000) / 1000); return t; }
const CW = 360, CH0 = 190, CL = 40, CR = 26, CT = 12, CB = 24;
// o: { id, t:題, unit, ser:[{n, c:色の番号, pts:[[日,値]], avg}], lines:[[値, ラベル]], from, to, dec }
function lineChart(o) {
  const vs = [...o.ser.flatMap(s => s.pts.map(p => p[1])), ...(o.lines || []).map(l => l[0])], ax = niceAxis(Math.min(...vs), Math.max(...vs)), y0 = ax[0], y1 = ax[ax.length - 1], X = d => CL + (d - o.from) / Math.max(1, o.to - o.from) * (CW - CL - CR), Y = v => CT + (1 - (v - y0) / (y1 - y0)) * (CH0 - CT - CB);
  const xt = Array.from({ length: 4 }, (_, i) => Math.round(o.from + (o.to - o.from) * i / 3)).filter((d, i, a) => a.indexOf(d) === i), path = ps => ps.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join("");
  const days = [...new Set(o.ser.flatMap(s => s.pts.map(p => p[0])))].sort((a, b) => a - b); CHART.set(o.id, { o, X, Y, days, line: 1 }); const f = v => o.fmt ? o.fmt(v) : v.toFixed(o.dec || 0);
  const body = o.ser.map(s => { const avg = s.avg && s.pts.length > 6 ? s.pts.map(([d]) => { const w = s.pts.filter(p => p[0] > d - 7 && p[0] <= d); return [d, w.reduce((a, p) => a + p[1], 0) / w.length]; }) : null, e = (avg || s.pts)[s.pts.length - 1], many = s.pts.length > 45; return `${avg ? s.pts.map(p => `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${many ? 1.6 : 2.4}" class="cdot faint" style="--c:var(--s${s.c})"/>`).join("") : ""}<path d="${path(avg || s.pts)}" class="cline${s.dash ? " dash" : ""}" style="--c:var(--s${s.c})"/>${avg || many || s.dash ? "" : s.pts.map(p => `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="4" class="cdot" style="--c:var(--s${s.c})"/>`).join("")}${o.ser.length > 1 && s.s && e ? `<text x="${Math.min(CW - 20, X(e[0]) + 7).toFixed(1)}" y="${(Y(e[1]) + 4).toFixed(1)}" class="ctxt strong">${s.s}</text>` : ""}`; }).join("");
  return `<figure class="chart" data-chart="${o.id}"><figcaption><b>${o.t}</b>${o.ser.length > 1 ? `<span class="cleg">${o.ser.map(s => `<i style="--c:var(--s${s.c})"></i>${s.n}`).join("")}</span>` : ""}</figcaption><p class="cread" aria-live="polite">${chartRead(o.id, days[days.length - 1])}</p>
  <svg viewBox="0 0 ${CW} ${CH0}" role="img" tabindex="0" aria-label="${o.t}のグラフ。左右のキーで日を動かせます">${ax.map(v => `<line x1="${CL}" x2="${CW - CR}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="cgrid"/><text x="${CL - 6}" y="${(Y(v) + 4).toFixed(1)}" class="ctxt end">${o.fmt ? o.fmt(v).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "") : +v.toFixed(2)}</text>`).join("")}${xt.map((d, i) => `<text x="${X(d).toFixed(1)}" y="${CH0 - 6}" class="ctxt${i === xt.length - 1 && xt.length > 1 ? " end2" : i ? " mid" : ""}">${sday(d)}</text>`).join("")}${(o.lines || []).map(([v, l]) => `<line x1="${CL}" x2="${CW - CR}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="cgoal"/><text x="${CW - CR}" y="${(Y(v) - 4).toFixed(1)}" class="ctxt end">${l}</text>`).join("")}${body}<line class="chair" y1="${CT}" y2="${CH0 - CB}" hidden/></svg>
  <details class="ctable"><summary>数字で見る</summary><table class="btable"><thead><tr><th scope="col">日</th>${o.ser.map(s => `<td>${s.n}</td>`).join("")}</tr></thead><tbody>${days.slice(-40).reverse().map(d => `<tr><th scope="row">${sday(d)}</th>${o.ser.map(s => { const p = s.pts.find(p => p[0] === d); return `<td>${p ? f(p[1]) + o.unit : "–"}</td>`; }).join("")}</tr>`).join("")}</tbody></table></details></figure>`;
}
function chartRead(id, d) {
  const c = CHART.get(id); if (!c) return ""; const o = c.o;
  if (c.line) return `${sday(d)}　${o.ser.map(s => { const p = s.pts.find(p => p[0] === d); return p ? `${o.ser.length > 1 ? s.n + " " : ""}<b>${o.fmt ? o.fmt(p[1]) : p[1].toFixed(o.dec || 0)}${o.unit}</b>` : ""; }).filter(Boolean).join("　")}`;
  const b = o.bars.find(b => b[0] === d); return b ? `${sday(d)}${o.wk ? "からの週の平均" : ""}　<b>${yen(b[1][0])}kcal</b>　P${Math.round(b[1][1])} F${Math.round(b[1][2])} C${Math.round(b[1][3])}g` : "";
}
// PFCの棒：高さ＝カロリー（P×4・F×9・C×4）
function pfcChart(id, bs, goal, wk, from, to) {
  const kc = v => [v[1] * 4, v[2] * 9, v[3] * 4], top = Math.max(goal || 0, ...bs.map(b => kc(b[1]).reduce((a, x) => a + x, 0)), 100), ax = niceAxis(0, top), y1 = ax[ax.length - 1], n = wk ? Math.ceil((to - from + 1) / 7) : to - from + 1, bw = (CW - CL - 8) / n, X = d => CL + (Math.floor((d - from) / (wk ? 7 : 1)) + .5) * bw, H = CH0 - CT - CB, w = Math.min(22, Math.max(2, bw - 2));
  CHART.set(id, { o: { bars: bs, wk }, X, days: bs.map(b => b[0]) }); const xt = Array.from({ length: 4 }, (_, i) => from + Math.round((n - 1) * i / 3) * (wk ? 7 : 1)).filter((d, i, a) => a.indexOf(d) === i);
  return `<figure class="chart" data-chart="${id}"><figcaption><b>カロリーとPFC${wk ? "（週の平均）" : ""}</b><span class="cleg">${PFC.map((x, i) => `<i style="--c:var(--s${i + 1})"></i>${x[1]}`).join("")}</span></figcaption><p class="cread" aria-live="polite">${chartRead(id, bs[bs.length - 1][0])}</p><svg viewBox="0 0 ${CW} ${CH0}" role="img" tabindex="0" aria-label="カロリーとPFCのグラフ。左右のキーで日を動かせます">${ax.map(v => { const y = CT + (1 - v / y1) * H; return `<line x1="${CL}" x2="${CW - 8}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" class="cgrid"/><text x="${CL - 6}" y="${(y + 4).toFixed(1)}" class="ctxt end">${v}</text>`; }).join("")}${bs.map(b => { let y = CT + H; return kc(b[1]).map((v, i) => { const h = v / y1 * H; y -= h; return h > .5 ? `<rect x="${(X(b[0]) - w / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(.5, h - (h > 4 && i < 2 ? 2 : 0)).toFixed(1)}" rx="${w > 6 && i === 2 ? 3 : 0}" fill="var(--s${i + 1})"/>` : ""; }).join(""); }).join("")}${goal ? `<line x1="${CL}" x2="${CW - 8}" y1="${(CT + (1 - goal / y1) * H).toFixed(1)}" y2="${(CT + (1 - goal / y1) * H).toFixed(1)}" class="cgoal"/><text x="${CW - 8}" y="${(CT + (1 - goal / y1) * H - 4).toFixed(1)}" class="ctxt end">目標 ${yen(goal)}</text>` : ""}${xt.map((d, i) => `<text x="${X(d).toFixed(1)}" y="${CH0 - 6}" class="ctxt${i === xt.length - 1 && xt.length > 1 ? " end2" : i ? " mid" : ""}">${sday(d)}</text>`).join("")}<line class="chair" y1="${CT}" y2="${CH0 - CB}" hidden/></svg>
  <details class="ctable"><summary>数字で見る</summary><table class="btable"><thead><tr><th scope="col">${wk ? "週" : "日"}</th><td>kcal</td><td>P</td><td>F</td><td>C</td></tr></thead><tbody>${bs.slice(-40).reverse().map(b => `<tr><th scope="row">${sday(b[0])}</th><td>${yen(b[1][0])}</td>${[1, 2, 3].map(i => `<td>${Math.round(b[1][i])}g</td>`).join("")}</tr>`).join("")}</tbody></table></details></figure>`;
}
function chartAt(fig, x) { const c = CHART.get(fig.dataset.chart); if (!c || !c.days.length) return; const d = c.days.reduce((a, b) => Math.abs(c.X(b) - x) < Math.abs(c.X(a) - x) ? b : a); chartSet(fig, d); }
function chartSet(fig, d) { const c = CHART.get(fig.dataset.chart), l = fig.querySelector(".chair"); fig.dataset.at = d; l.removeAttribute("hidden"); l.setAttribute("x1", c.X(d)); l.setAttribute("x2", c.X(d)); fig.querySelector(".cread").innerHTML = chartRead(fig.dataset.chart, d); }
["pointerdown", "pointermove"].forEach(t => document.addEventListener(t, e => { const s = e.target.closest && e.target.closest(".chart svg"); if (!s) return; const b = s.getBoundingClientRect(); chartAt(s.parentElement, (e.clientX - b.left) / b.width * CW); }));
document.addEventListener("keydown", e => { const s = e.target.closest && e.target.closest(".chart svg"); if (!s || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); const f = s.parentElement, c = CHART.get(f.dataset.chart), i = c.days.indexOf(+f.dataset.at); chartSet(f, c.days[Math.min(c.days.length - 1, Math.max(0, (i < 0 ? c.days.length - 1 : i) + (e.key === "ArrowLeft" ? -1 : 1)))]); });

// ===== 体 =====
let boDay = 0, boMsg = "";
const isoOf = d => new Date(d * 864e5).toISOString().slice(0, 10), dayOf = s => /^\d{4}-\d\d-\d\d$/.test(s) ? Math.floor(Date.parse(s + "T00:00:00Z") / 864e5) : NaN;
// 日々の入力、グラフ、保存済みの二日比較。タブ移動ではフォームを作り直さない。
const body49=(()=>{
 const ids=['bokg','bofat','bosys','bodia'],labels=['体重','体脂肪率','血圧・上','血圧・下'];
 const units=['kg','%','mmHg','mmHg'],diff=(a,b,i)=>{
  const n=r1(a-b);
  return (n>0?'＋':n<0?'−':'')+Math.abs(n).toFixed(i<2?1:0)+(i===1?'pt':'');
 };
 function records(w,v){
  const map=new Map(w.map(([d,kg])=>[d,[kg,0,0,0]]));
  for(const [d,f,s,q] of v)map.set(d,[map.get(d)?.[0]||0,f,s,q]);
  return map;
 }
 function markup(d,t,w,v,mw,mv,charts,warn){
  const rec=records(w,v),exists=rec.has(d),before=[...rec.keys()].filter(k=>k<d).sort((a,b)=>b-a);
  const field=(i,value)=>{
    const prev=before.find(k=>rec.get(k)[i]),a=prev?rec.get(prev)[i]:0;
    return '<div>'+inF(ids[i],labels[i]+'（'+units[i]+'）',value||'',i<2?'–.–':'–',i<2?'decimal':'numeric')+
    (prev?'<small>前回 '+(isoOf(d).slice(0,4)===isoOf(prev).slice(0,4)?sday(prev):isoOf(prev))+'　'+a+'</small><b class="bdiff49" data-diff49="'+i+'" data-previous="'+a+'"></b>':'')+'</div>';
  };
  const step=(dir,title)=>'<button type="button" data-day49="'+(d+dir)+'" aria-label="'+title+'"'+(d+dir<18000||d+dir>t?' disabled':'')+'>'+(dir<0?'‹':'›')+'</button>';

  const journal=journal34.render(d,w,v);

  return `<div id="body49">
   <div class="bnav49" role="group" aria-label="体の記録">${['記録','推移','履歴・比較'].map((x,i)=>'<button type="button" data-tab49="'+i+'" aria-pressed="'+(i===0)+'" aria-controls="bpane49'+i+'">'+x+'</button>').join('')}</div>
   <div id="tools61">${body53.entry()}${window.tape61.entry()}</div>
   <div id="bpane490">
    <form id="boForm" class="bcard49" data-day="${d}" data-stored="${(rec.get(d)||[]).join()}">
     <div class="bdate49">${step(-1,'前日')}<input type="date" id="boDate" aria-label="記録する日" min="${isoOf(18000)}" max="${isoOf(t)}" value="${isoOf(d)}">${step(1,'翌日')}</div>
     <div class="btitle49"><h2>${d===t?'今日':dstr(d)}の測定</h2>${d!==t?'<button type="button" data-day49="'+t+'">今日に戻る</button>':'<span id="bstate49">'+(exists?'記録済み':'未記録')+'</span>'}</div>
     <div class="bfields49">${field(0,mw?.[1])}${field(1,mv[1])}</div>
     <details id="bp49"${mv[2]?' open':''}><summary>血圧${!mv[2]?'を追加':''}<small>任意</small></summary><div class="bfields49">${field(2,mv[2])}${field(3,mv[3])}</div></details>
     <button class="btn main" type="submit">${exists?'この日の記録を更新':(d===t?'今日':'この日')+'の測定を保存'}</button>
     <p id="boOut" role="status">${esc(boMsg)}</p>${journal.undo}<button type="button" class="btn" id="bReload49" hidden>保存済みの値を読み直す</button>
     <p class="bhint49">${exists?'空欄にした項目は保存済みの値を残します。':'測った項目だけで保存できます。'}</p>
     ${exists?'<details class="bmanage49"><summary>この日の記録を削除</summary><button type="button" data-bodel="'+d+'">削除を確認</button></details>':''}
    </form>${warn||''}
    <div id="bc32Summary">${composition32.panel()}</div>
   </div>
   <div id="bpane491" hidden>${meal30Trend(t)}<div id="bplots49">${charts}</div></div>
   <div id="bpane492" hidden><div id="bcompare49"></div>${journal.list||'<p class="note">測定を保存するとここから確認・訂正できます。</p>'}</div>
   ${brief38.hook()}
   <div class="blinks49"><a class="btn" href="#shape">サイズ・写真</a><button class="btn" data-tools="nutrition">食事と練習</button></div>
   ${pose35.links(d)}${refBox([R.jsh])}
  </div>`;
 }
 function charts(out,none){
  const names={kg:'体重',fat:'体脂肪率',bp:'血圧',pfc:'食事'};
  const series=out.map(html=>html.match(/data-chart="(\w+)"/)[1]);
  function jump(key){
   if(key==='pfc')return '';
   const days=CHART.get(key).days,d=days.at(-1);
   return '<button type="button" class="bjump49" data-j34="body:'+d+'">'+isoOf(d)+' の記録を開く ›</button>';
  }
  return '<div class="bcard49"><h2>推移 <small>今日までの記録</small></h2><div class="bnav49" role="group" aria-label="期間">'+
    RANGES.map(([n,l])=>'<button type="button" data-borange="'+n+'" aria-pressed="'+(bRange===n)+'">'+l+'</button>').join('')+'</div>'+
    (out.length?'<div class="bseries49" role="group" aria-label="グラフの種類">'+series.map((k,i)=>'<button type="button" data-plot49="'+k+'" aria-pressed="'+(!i)+'">'+names[k]+'</button>').join('')+'</div>'+
     out.map((html,i)=>'<div id="bplot49'+series[i]+'" '+(i?'hidden':'')+'>'+html+jump(series[i])+'</div>').join(''):'<p class="note">この期間の記録はありません。別の期間を選べます。</p>')+
    (none.length&&out.length?'<p class="note">この期間は '+none.join('・')+' の記録なし</p>':'')+'</div>';
 }
 function dirty(){return ids.some(id=>$(id)&&$(id).value.trim()!==$(id).defaultValue)}
 function fresh(d){
  if(!$('boForm')||d!==+$('boForm').dataset.day)return false;
  const saved=(records(bodies(),vitals()).get(d)||[]).join();
  if($('boForm').dataset.stored===saved)return true;
  $('boOut').textContent='この日の記録が別の場所で変わりました。上書きせずに止めました。';
  $('bReload49').hidden=false;return false;
 }
 function canLeave(){return !dirty()||confirm('保存していない測定値があります。入力を破棄して進みますか？')}
 function move(day){
  if(!$('boForm'))return;
  const d=+$('boForm').dataset.day;
  $('boDate').value=isoOf(d);
  if(!Number.isInteger(day)||day<18000||day>today()){$('boOut').textContent='今日までの日付を選んでください。';return}
  if(!mpUnlocked()||day===d||!canLeave())return;
  boDay=day===today()?0:day;boMsg='';redoBody();
 }
 function update(){
  const changed=dirty();
  if($('bstate49'))$('bstate49').textContent=changed?'入力中':$('boForm').querySelector('[data-bodel]')?'記録済み':'未記録';
  $('body49').querySelector('[data-tab49="0"]').textContent=changed?'記録 •':'記録';
  $('boForm').querySelectorAll('[data-diff49]').forEach(el=>{
    const i=+el.dataset.diff49,a=calcNum33($(ids[i]).value);
    el.textContent=within(a,[20,2,50,30][i],[300,70,280,180][i])&&(i<2||Number.isInteger(a))?'前回差 '+diff(r1(a),+el.dataset.previous,i)+(i===0?' kg':''):'';
  });
 }
 function compare(){
  const box=$('bcompare49'),map=records(bodies(),vitals());
  const days=[...map.keys()].filter(x=>x<=today()).sort((a,b)=>a-b);
  if(days.length<2){box.innerHTML=days.length?'<p class="note">2日分を保存すると、日ごとの差が見られます。</p>':'';return}
  const d=+$('boForm').dataset.day,r=days.indexOf(d);
  const pos=[r>0?r-1:r===0?0:days.length-2,r>0?r:r===0?1:days.length-1];
  function paint(){
   const [a,b]=pos.map(i=>days[i]);
   const pick=(i,k)=>`<div><small>${i?'比較日':'基準日'}</small><input type="date" aria-label="${i?'比較日':'基準日'}" value="${isoOf(k)}" min="${isoOf(days[i])}" max="${isoOf(days[days.length-2+i])}" data-choose49="${i}"><div class="bsteps49">${[-1,1].map(dir=>'<button type="button" aria-label="'+(i?'比較日':'基準日')+'を'+(dir<0?'前':'次')+'の記録にする" data-shift49="'+i+'" data-dir="'+dir+'"'+(pos[i]+dir<(i?pos[0]+1:0)||pos[i]+dir>(i?days.length-1:pos[1]-1)?' disabled':'')+'>'+(dir<0?'‹ 前':'次 ›')+'</button>').join('')}</div></div>`;
   const rows=labels.map((label,i)=>{
    const x=map.get(a)[i],y=map.get(b)[i];
    return !x&&!y?'':'<tr><th scope="row">'+label+'<small>'+units[i]+'</small></th><td>'+(x||'—')+'</td><td>'+(y||'—')+'</td><td>'+(x&&y?diff(y,x,i):'—')+'</td></tr>';
   }).join('');
   box.innerHTML='<div class="bcard49"><h2>2日を比べる <small>'+ (b-a)+'日間隔</small></h2><div class="bpair49">'+pick(0,a)+pick(1,b)+'</div><p id="bnotice49" role="status">前・次で記録のある日へ移動</p><table><thead><tr><th>測定</th><th>'+sday(a)+'</th><th>'+sday(b)+'</th><th>差</th></tr></thead><tbody>'+rows+'</tbody></table><p class="bhint49">保存した値のみ。— は未測定、pt は体脂肪率の差です。</p></div>';
  }
  box.onclick=e=>{
   const btn=e.target.closest('[data-shift49]');if(!btn||btn.disabled||!mpUnlocked())return;
   pos[+btn.dataset.shift49]+=+btn.dataset.dir;paint();
  };
  box.onchange=e=>{
   if(e.target.dataset.choose49==null||!mpUnlocked())return;
   const i=+e.target.dataset.choose49,k=days.indexOf(dayOf(e.target.value));
   if(k<0||(i?k<=pos[0]:k>=pos[1])){
    e.target.value=isoOf(days[pos[i]]);$('bnotice49').textContent=k<0?'その日は未記録です。前・次で記録を選べます。':'比較日は基準日より後にしてください。';return;
   }
   pos[i]=k;paint();
  };paint();
 }
 function plot(k){
  const root=$('bplots49'),all=root.querySelectorAll('[data-plot49]');
  if(!$('bplot49'+k))return;
  all.forEach(btn=>{const yes=btn.dataset.plot49===k;btn.setAttribute('aria-pressed',String(yes));$('bplot49'+btn.dataset.plot49).hidden=!yes});
 }
 function range(n){
  if(!mpUnlocked()||!RANGES.some(([v])=>n===v))return;
  if(!$('bplots49'))return;
  const chosen=$('bplots49').querySelector('[data-plot49][aria-pressed=true]')?.dataset.plot49;
  bRange=n;$('bplots49').innerHTML=bodyHtml(true);if(chosen)plot(chosen);
 }
 function init(){
  const root=$('body49');if(!root)return;
  // 既存のグラフの選択日を反映。food / prep では購読しない。
  const watch=new MutationObserver(changes=>{
   for(const {target:fig} of changes){
    const day=+fig.dataset.at,cmd=fig.parentElement?.querySelector('.bjump49');
    if(!cmd||!Number.isInteger(day)||cmd.dataset.j34==='body:'+day)continue;
    cmd.dataset.j34='body:'+day;cmd.textContent=isoOf(day)+' の記録を開く ›';
   }
  });
  watch.observe($('bplots49'),{subtree:true,attributes:true,attributeFilter:['data-at']});
  $('boForm').addEventListener('focusout',e=>{
   if(ids.includes(e.target.id)&&Number.isFinite(calcNum33(e.target.value)))e.target.value=e.target.value.normalize('NFKC').trim();
  });
  function cancelDelete(){
   const pending=root.querySelector('[data-bodel][data-sure]');
   if(pending){delete pending.dataset.sure;pending.textContent='削除を確認'}
  }
  const management=root.querySelector('.bmanage49');
  if(management)management.ontoggle=()=>{if(!management.open)cancelDelete()};
  $('boForm').oninput=e=>{if(ids.includes(e.target.id)){$('boOut').textContent='';cancelDelete();update()}};
  root.onclick=e=>{
   const btn=e.target.closest('button');if(!btn||!mpUnlocked())return;
   const p=btn.dataset;
   if(btn.id==='bReload49'&&canLeave()){boMsg='読み直しました。';redoBody();return}
   if(p.day49)move(+p.day49);
   if(p.plot49)plot(p.plot49);
   if(p.tab49!=null){
    cancelDelete();
    root.querySelectorAll('[data-tab49]').forEach(b=>{const on=b===btn;b.setAttribute('aria-pressed',String(on));$(b.getAttribute('aria-controls')).hidden=!on});
    if(p.tab49==='2'){
     if(!$('bcompare49').childElementCount)compare();
     if($('j34List'))$('j34List').open=true;
    }
   }
  };update();
 }
 return {markup,charts,move,init,range,canLeave,fresh};
})();

function bodyHtml(graphOnly=false) {
  const t = today(), d = boDay || t, w = bodies(), v = vitals(), mw = w.find(x => x[0] === d), mv = v.find(x => x[0] === d) || [0, 0, 0, 0], from = t - bRange + 1, inR = xs => xs.filter(x => x[0] >= from && x[0] <= t);
  const kg = inR(w), fat = inR(v.filter(x => x[1])), bp = inR(v.filter(x => x[2])), by = new Map(); foods().forEach(x => { if (x[1] >= from && x[1] <= t) by.set(x[1], [...(by.get(x[1]) || []), x]); });
  const wk = bRange > 31, days = [...by].map(([k, xs]) => [k, sumOf(xs)]), g = goalOn(t); let bs = days;
  if (wk) { const m = new Map(); days.forEach(([k, s]) => { const q = from + Math.floor((k - from) / 7) * 7; m.set(q, [...(m.get(q) || []), s]); }); bs = [...m].map(([k, xs]) => [k, [0, 1, 2, 3].map(i => xs.reduce((a, x) => a + x[i], 0) / xs.length)]); } bs.sort((a, b) => a[0] - b[0]);
  const first = xs => Math.max(from, Math.min(t - 6, xs[0][0])), lastBp = bp[bp.length - 1], out = [], none = [];
  if (kg.length) out.push(lineChart({ id: "kg", t: "体重", unit: "kg", dec: 1, from: first(kg), to: t, ser: [{ n: "体重", c: 1, pts: kg, avg: 1 }] }) + (kg.length > 6 ? `<p class="note">点が毎日の体重、線が7日間の平均です。</p>` : "")); else none.push("体重");
  if (fat.length) out.push(lineChart({ id: "fat", t: "体脂肪率", unit: "%", dec: 1, from: first(fat), to: t, ser: [{ n: "体脂肪率", c: 1, pts: fat.map(x => [x[0], x[1]]), avg: 1 }] }) + `<p class="note">家の体組成計は、水分や時間で大きくずれます。同じ時間に測って、数字より向きを見てください。</p>`); else none.push("体脂肪率");
  if (bs.length) out.push(pfcChart("pfc", bs, g && g.k, wk, wk || !bs.length ? from : first(bs), t)); else none.push("カロリーとPFC");
  const warning=`<div class="why on"><b>とても高い数字です</b><span>少し休んで測り直してください。それでも180/120以上のとき、頭痛・胸の痛み・息苦しさ・しびれがあるときは、すぐに受診してください。</span></div>`;
  if (bp.length) out.push(lineChart({ id: "bp", t: "血圧", unit: "", from: first(bp), to: t, lines: [[130, "130"], [80, "80"]], ser: [{ n: "上", s: "上", c: 1, pts: bp.map(x => [x[0], x[2]]) }, { n: "下", s: "下", c: 2, pts: bp.map(x => [x[0], x[3]]) }] }) + (lastBp[2] >= 180 || lastBp[3] >= 120 ? warning : `<p class="note">点線は、日本高血圧学会の2025年版で目標とされる130/80です（未満をめざす）。高い日が続くときは、受診してください。重いものを挙げるときは、息を止めないようにします。</p>`)); else none.push("血圧");
  const charts=body49.charts(out,none);
  if(graphOnly===true)return charts;
  const selectedBP=mv[2]?mv:v.filter(x=>x[0]>d-30&&x[0]<=d&&x[2]).pop();
  const warn=selectedBP&&(selectedBP[2]>=180||selectedBP[3]>=120)?'<p class="note">'+isoOf(selectedBP[0])+' の血圧 '+selectedBP[2]+'/'+selectedBP[3]+'</p>'+warning:'';
  return body49.markup(d,t,w,v,mw,mv,charts,warn);
}

// 測定ボード。日々の測定、採寸、チェックイン、体組成の保存値を混ぜずに同じ日付で照合する。
const body53=(()=>{
 const key='mp-measure-board53-v1',labels=['並べて見る','項目と目標','測定予定'];
 const names={daily:'日々の測定',size:'サイズ・写真',tape:'チェックイン',scan:'体組成'};
 const fmt=x=>Number.isFinite(x)?x.toFixed(1):'—';
 const sign=(v,u)=>{const n=r1(v);return (n>0?'＋':n<0?'−':'±')+fmt(Math.abs(n))+(u==='%'?'pt':u)};
 const brief=d=>isoOf(d).slice(5).replace('-','/');
 const relative=(d,t)=>d===t?'今日':d<t?(t-d)+'日前':(d-t)+'日後';
 const b=(k,text,attr='')=>'<button type="button" data-b53="'+k+'" '+attr+'>'+text+'</button>';
 const date=(id,d,min,max,name)=>'<input type="date" id="'+id+'" value="'+(d?isoOf(d):'')+'" min="'+isoOf(min)+'" max="'+isoOf(max)+'" aria-label="'+name+'">';
 const catalog=()=>[
   ['kg','体重','kg','daily',20,300],['fat','体脂肪率','%','daily',2,70],
   ...GXP.map(([k,n])=>['s_'+k,n,'cm','size',.1,300]),
   ...[['waist','ウエスト'],['chest','胸囲'],['thigh','太もも']].map(([k,n])=>['t_'+k,n,'cm','tape',.1,300]),
   ['i_w','体重','kg','scan',.1,600],['i_m','骨格筋量','kg','scan',.1,600],['i_f','体脂肪率','%','scan',.1,99.9]
 ];
 const meta=k=>catalog().find(a=>a[0]===k);
 const valid=(k,x)=>{const m=meta(k);return m&&Number.isFinite(x)&&x===r1(x)&&x>=m[4]&&x<=m[5]};
 function snapshot(){
  const data=Object.fromEntries(catalog().map(([k])=>[k,new Map()]));
  const put=(k,d,v)=>{if(Number.isInteger(d)&&d>=10957&&d<=today()&&Number.isFinite(v)&&v>0)data[k].set(d,r1(v))};
  bodies().forEach(([d,v])=>put('kg',d,v));vitals().forEach(([d,v])=>put('fat',d,v));
  for(const [d,row] of gxSizes())for(const [k] of GXP)put('s_'+k,d,row[k]);
  const tape=pose35.periods38()?.tape,scan=composition32.periods38();
  for(const row of tape||[])for(const k of ['waist','chest','thigh'])put('t_'+k,row.d,row[k]);
  for(const row of scan||[])for(const k of ['w','m','f'])put('i_'+k,row.d,row[k]);
  return {data,missing:[!tape?'チェックイン':'',!scan?'体組成':''].filter(Boolean)};
 }
 function read(){
  try{
   const raw=localStorage.getItem(key);if(raw===null)return {raw};
   const c=JSON.parse(raw);
   if(c?.version===1&&Array.isArray(c.pick)&&c.pick.length&&c.pick.length<=4&&new Set(c.pick).size===c.pick.length&&c.pick.every(k=>meta(k))&&
    c.goal&&typeof c.goal==='object'&&!Array.isArray(c.goal)&&Object.entries(c.goal).every(([k,v])=>valid(k,v))&&
    (c.day===0||Number.isInteger(c.day)&&c.day>=18000&&c.day<=40000)&&Number.isInteger(c.interval)&&c.interval>=0&&c.interval<=365&&(!c.interval||c.day))return {raw,c};
  }catch{}
  return {bad:true};
 }
 function entry(){
  if(!mpUnlocked())return '';
  const c=read().c;
  const sub=c?.day?'予定 '+brief(c.day)+'　'+relative(c.day,today()):'変化・目標・測定予定';
  return '<button type="button" id="b53Entry"><span>測定ボード</span><small>'+sub+'　›</small></button>';
 }
 function chart(pts,from,end,goal,at,baseline,name,unit){
  if(!pts.length)return '<small>この期間は測定がありません。</small>';
  const values=pts.map(p=>p[1]);if(goal)values.push(goal);
  let lo=Math.min(...values),hi=Math.max(...values);if(lo===hi){lo-=.5;hi+=.5}
  const X=d=>+(7+292*(d-from)/Math.max(1,end-from)).toFixed(2);
  const Y=v=>+(53-45*(v-lo)/(hi-lo)).toFixed(2);
  const guide=(d,cls)=>d>=from&&d<=end?'<path class="'+cls+'" d="M'+X(d)+' 1V60"/>':'';
  const lines=[],dots=[];
  for(const [i,[d,v]] of pts.entries()){
   const x=X(d),y=Y(v);
   if(i&&d===pts[i-1][0]+1)lines.push('M'+X(d-1)+' '+Y(pts[i-1][1])+' L'+x+' '+y);
   dots.push('M'+x+' '+y+'h.01');
  }
  const focus=pts.find(([d])=>d===at);
  return '<svg viewBox="0 0 306 62" class="m53plot" role="img" aria-label="'+esc(name)+' 実測'+pts.length+'日。最小 '+fmt(Math.min(...pts.map(p=>p[1])))+unit+'、最大 '+fmt(Math.max(...pts.map(p=>p[1])))+unit+'">'+
   (goal?'<path class="m53target" d="M3 '+Y(goal)+' H303"/>':'')+guide(baseline,'m53base')+guide(at,'m53cursor')+
   '<path class="m53line" d="'+lines.join(' ')+'"/><path class="m53dots" d="'+dots.join(' ')+'"/>'+
   (focus?'<circle cx="'+X(at)+'" cy="'+Y(focus[1])+'" r="4.3" stroke="white" stroke-width="1.8"/>':'')+'</svg>';
 }
 function open(){
  if(!mpUnlocked()||!$('body49')||location.hash!=='#body')return;
  let dirty=false;
  const dlg=localPane35('body53','測定ボード','',cleanup);if(!dlg)return;
  const {root,q,el,close}=dlg;
  let snapshot53=snapshot(),saved=read();
  const initial=()=>{const first=['kg','s_waist','fat'],used=Object.keys(snapshot53.data).filter(k=>snapshot53.data[k].size);
   return {version:1,pick:used.length?used.sort((a,b)=>(first.includes(a)?first.indexOf(a):4)-(first.includes(b)?first.indexOf(b):4)).slice(0,3):first,goal:{},day:0,interval:0}};
  let c=saved.c||initial(),tab=0,days=[],from=0,end=today(),span=84,at=0,baseline=0,common=false,edit=[],values={};
  const guard=()=>{if(mpUnlocked())return true;close();return false};
  const say=msg=>{const o=q('b53Msg');if(o){o.textContent=msg;if(msg)o.scrollIntoView({block:'nearest'})}};
  const discard=()=>!dirty||confirm('まだ保存していない設定があります。変更を取り消しますか？');
  function cleanup(){
   window.removeEventListener('storage',changed);window.removeEventListener('focus',check);
   const link=$('b53Entry');if(link)link.outerHTML=entry();
  }
  function check(){if(!guard())return;if(!tab&&!dirty){const y=el.scrollTop;end=today();snapshot53=snapshot();paint();el.scrollTop=y}}
  function changed(e){
   if(!guard())return;
   if(!e.key||e.key===key){say('別の画面で設定が変わりました。閉じて開き直してください。');return}
   if(!tab)check();
  }
  window.addEventListener('focus',check);window.addEventListener('storage',changed);
  el.querySelector('[data-close35]').onclick=()=>{if(discard())close()};
  el.addEventListener('cancel',e=>{if(!discard())e.preventDefault()});
  function save(next,msg){
   if(!guard())return false;
   const old=read();
   if(saved.bad||old.bad||old.raw!==saved.raw){say('設定が読み取れないか、別の画面で変わりました。上書きせずに停止しました。閉じて開き直してください。');return false}
   if(!keep(key,next)){say('設定を保存できません。端末の空きとブラウザの設定を確認してください。');return false}
   const result=read();if(!result.c||result.raw!==JSON.stringify(next)){say('保存した設定を確認できません。画面を開き直してください。');return false}
   saved=result;c=result.c;dirty=false;tab=0;baseline=at=0;common=false;snapshot53=snapshot();paint();say(msg);return true;
  }
  function top(){
   return '<div class="m53tabs" role="group" aria-label="測定ボードの表示">'+labels.map((n,i)=>b('tab:'+i,n,'aria-pressed="'+(tab===i)+'"')).join('')+'</div>'+
    '<div role="status" class="notice35" id="b53Msg"></div>'+
    (saved.bad?'<p>ボードの設定を読み取れません。既存の設定を保護するため、変更は保存できません。</p>':'')+
    (snapshot53.missing.length?'<p>'+snapshot53.missing.join('・')+'の記録は読み取れませんでした。</p>':'')+
    (body49Dirty()?'<small class="m53caution">入力中の測定値は含めず、保存済みの記録を表示します。</small>':'');
  }
  function body49Dirty(){return ['bokg','bofat','bosys','bodia'].some(id=>$(id)&&$(id).value.trim()!==$(id).defaultValue)}
  function selectDates(){
   const all=[...new Set(c.pick.flatMap(k=>[...snapshot53.data[k].keys()]))].sort((a,b)=>a-b);
   from=span?Math.max(10957,end-span+1):Math.min(end,all[0]||end);
   days=all.filter(d=>d>=from&&d<=end&&(!common||c.pick.every(k=>snapshot53.data[k].has(d))));
   if(!days.includes(at))at=days.at(-1)||0;
   if(!days.includes(baseline))baseline=days[0]||0;
  }
  function report(){
   selectDates();
   const index=days.indexOf(at);
   const filters='<div class="m53range">'+[[28,'4週'],[84,'12週'],[180,'180日'],[0,'全期間']].map(([n,s])=>b('span:'+n,s,'aria-pressed="'+(span===n)+'"')).join('')+'</div>'+
    '<div class="m53filter"><small>'+isoOf(from)+' 〜 '+isoOf(end)+'</small><label><input id="b53Together" type="checkbox" '+(common?'checked':'')+'>同日だけ</label></div>';
   const last=c.day?b('tab:2','次の測定　'+isoOf(c.day)+' ・ '+relative(c.day,today()),'class="m53next"'):'';
   if(!days.length)return filters+'<section class="m53empty"><b>'+(common?'全項目がそろった日がありません。':'この期間の保存記録はありません。')+'</b><p>'+(common?'「同日だけ」を外すと個別の測定日が見られます。':'期間を広げるか、すでに測った項目を選んでください。')+'</p>'+b('tab:1','項目と目標を選ぶ','class="primary35 full35"')+b('tab:2','測定・予定へ','class="full35"')+'</section>'+last;
   return filters+'<div class="m53slide">'+b('move:-1','‹','aria-label="前の測定日" '+(index<=0?'disabled':''))+
    '<div><b id="b53At">'+isoOf(at)+'</b><small>'+days.length+'日分の記録</small></div>'+b('move:1','›','aria-label="次の測定日" '+(index>=days.length-1?'disabled':''))+'</div>'+
    (days.length>1?'<input id="b53Slide" type="range" min="0" max="'+(days.length-1)+'" value="'+index+'" aria-label="測定日を選ぶ" aria-valuetext="'+isoOf(at)+'">':'')+
    '<div id="b53Plots"></div><div class="m53baseRow"><small>比較基準　<b id="b53Base">'+isoOf(baseline)+'</b></small>'+b('baseline','選択日を基準に')+'</div>'+
    '<small class="m53note">点は実測、横の破線は自分の目標です。たて軸は項目別。基準差は選択日から基準日を引いた値です。</small>'+
    '<details><summary>期間の平均・最小・最大</summary><small>表示中の実測だけで計算します。未測定日や目標値は含みません。</small>'+
    c.pick.map(k=>{
     const [,n,u,s]=meta(k),data=snapshot53.data[k],xs=days.filter(d=>data.has(d)).map(d=>data.get(d));
     const avg=xs.length?r1(xs.reduce((a,x)=>a+x,0)/xs.length):null;
     return '<p><b>'+n+' ・ '+names[s]+'</b><small>'+(xs.length?xs.length+'日　平均 '+fmt(avg)+u+'<br>最小 '+fmt(Math.min(...xs))+u+'　最大 '+fmt(Math.max(...xs))+u:'未測定')+'</small></p>'
    }).join('')+'</details>'+last;
  }
  function plots(){
   if(!q('b53Plots'))return;
   const i=days.indexOf(at);
   q('b53At').textContent=isoOf(at);q('b53Base').textContent=isoOf(baseline);
   root.querySelector('[data-b53="move:-1"]').disabled=i===0;
   root.querySelector('[data-b53="move:1"]').disabled=i===days.length-1;
   const slider=q('b53Slide');if(slider){slider.value=i;slider.setAttribute('aria-valuetext',isoOf(at))}
   q('b53Plots').innerHTML=c.pick.map((k,idx)=>{
    const [,title,u,src]=meta(k),data=snapshot53.data[k],x=data.get(at),y=data.get(baseline),goal=c.goal[k];
    const pts=days.filter(d=>data.has(d)).map(d=>[d,data.get(d)]);
    const delta=x&&y?sign(x-y,u):'—',tail=pts.at(-1);
    return '<section class="m53card shade'+idx+'"><div class="m53heading"><div><small>'+names[src]+'</small><b>'+title+'</b></div>'+
     '<strong>'+(x?fmt(x)+'<small>'+u+'</small>':'未測定')+'</strong><span>基準差<b>'+delta+'</b></span></div>'+
     chart(pts,from,end,goal,at,baseline,title,u)+
     '<div class="m53info"><small>'+(tail?'最終 '+brief(tail[0])+'　'+fmt(tail[1])+u:'')+'</small>'+
      (goal?'<small>目標 '+fmt(goal)+u+(x?'（差 '+sign(x-goal,u)+'）':'')+'</small>':b('goal:'+k,'目標を追加'))+'</div></section>';
   }).join('');
  }
  function settings(){
   edit=c.pick.slice();values={...c.goal};
   return '<p class="m53tip">並べたい項目を1〜4個選びます。目標は自分で決めた値があるときだけ入力してください。</p>'+
    '<div id="b53Editor"></div><details class="m53pick"><summary id="b53Choices">表示項目を選ぶ</summary>'+
    Object.entries(names).map(([s,n])=>'<h3>'+n+'</h3><div class="m53buttons">'+catalog().filter(a=>a[3]===s).map(([k,label])=>b('pick:'+k,label,'aria-pressed="'+edit.includes(k)+'"')).join('')+'</div>').join('')+
    '</details><small>同名でも記録元ごとに区別します。表示から外しても目標は残ります。目標を消すには欄を空にして保存してください。</small>'+
    b('save','表示と目標を保存','class="primary35 full35"')+'<small>目標と予定はこのブラウザだけに保存します。記録の引き継ぎには含まれません。</small>';
  }
  function editor(){
   q('b53Choices').textContent='表示項目を選ぶ　'+edit.length+' / 4';
   q('b53Editor').innerHTML=edit.map((k,i)=>{
    const [,n,u,s]=meta(k);
    const a=[...snapshot53.data[k]].sort((a,b)=>a[0]-b[0]).at(-1);
    return '<div class="m53edit"><div><small>'+names[s]+'</small><b>'+n+'（'+u+'）</b><small>'+(a?'直近 '+brief(a[0])+'　'+fmt(a[1]):'まだ記録がありません')+'</small></div>'+
     '<label>目標<input autocomplete="off" id="b53Goal_'+k+'" data-g53="'+k+'" inputmode="decimal" maxlength="6" aria-label="'+names[s]+' '+n+'の目標" value="'+esc(String(values[k]??''))+'" placeholder="任意"></label>'+
     b('up:'+k,'↑','aria-label="'+n+'を上へ" '+(!i?'disabled':''))+'</div>';
   }).join('');
   for(const btn of root.querySelectorAll('[data-b53^="pick:"]'))btn.setAttribute('aria-pressed',String(edit.includes(btn.dataset.b53.split(':')[1])));
  }
  function saveGoals(){
   const goal={...c.goal};
   for(const k of edit){
    const raw=String(values[k]??'').normalize('NFKC').trim(),[,n,u,,lo,hi]=meta(k);
    if(!raw){delete goal[k];continue}
    if(!/^\d{1,3}(?:\.\d)?$/.test(raw)||!valid(k,+raw)){
     q('b53Goal_'+k).focus();say(n+'は'+lo+'〜'+hi+u+'の範囲で、小数第1位まで入力してください。');return
    }
    goal[k]=+raw;
   }
   save({...c,pick:edit.slice(),goal},'表示する項目と目標を保存しました。');
  }

  function plan(){
   const d=c.day||today(),due=c.pick.filter(k=>snapshot53.data[k].has(d));
   const status=c.day?'予定日 '+isoOf(d)+'　'+relative(d,today()):'今日の測定';
   return '<div class="m53agenda"><b>'+status+'</b><span>'+due.length+' / '+c.pick.length+' 項目</span>'+
    c.pick.map(k=>{const [,n,u,s]=meta(k),x=snapshot53.data[k].get(d);
      return '<div><small>'+names[s]+'　'+n+'</small><b>'+(x?fmt(x)+u:'—')+'</b></div>'}).join('')+'</div>'+
    (c.day&&c.interval?b('next','次の予定へ進める　'+isoOf(d+c.interval),'class="full35" '+(d+c.interval>40000?'disabled':'')):'')+
    '<h3>測定を記録する</h3><div class="m53buttons">'+[...new Set(c.pick.map(k=>meta(k)[3]))].map(s=>b('record:'+s,names[s])).join('')+'</div>'+
    '<small>日々の測定とチェックインは'+isoOf(Math.min(d,today()))+'で開きます。他の記録は日付を確認してください。予定を進めても記録は増えません。</small>'+
    '<div class="m53fields"><label>次の測定日'+date('b53Date',d,18000,40000,'次の測定日')+'</label>'+
    '<label>間隔（日）<input id="b53Every" inputmode="numeric" maxlength="3" value="'+(c.interval||'')+'" placeholder="任意"></label></div>'+
    '<small>1〜365日。空欄なら1回だけ。繰り返しは自分で進めます。この端末の画面内だけのお知らせです。</small>'+
    b('plan','予定を保存','class="primary35 full35"')+(c.day?b('clear','予定だけ解除','class="full35"'):'');
  }
  function paint(){
   root.innerHTML=top()+(tab===0?report():tab===1?settings():plan());
   if(tab===0)plots();if(tab===1)editor();el.scrollTop=0
  }
  root.oninput=e=>{
   if(!guard())return;
   const t=e.target;
   if(t.dataset.g53){values[t.dataset.g53]=t.value;dirty=true}
   if(t.id==='b53Slide'){at=days[+t.value];plots()}
   if(t.id==='b53Date'||t.id==='b53Every')dirty=true
  };
  root.onchange=e=>{if(guard()&&e.target.id==='b53Together'){common=e.target.checked;at=baseline=0;paint()}};
  root.onclick=e=>{
   if(!guard())return;
   const graph=e.target.closest('.m53plot');
   if(graph){
    const r=graph.getBoundingClientRect(),x=from+((e.clientX-r.left)/r.width*306-7)/292*(end-from);
    at=days.reduce((a,d)=>Math.abs(d-x)<Math.abs(a-x)?d:a);plots();return
   }
   const cmd=e.target.closest('[data-b53]')?.dataset.b53;if(!cmd)return;
   const [k,v]=cmd.split(':');
   if(k==='tab'||k==='goal'){
    if(k==='tab'&&tab===+v)return;
    if(!discard())return;
    dirty=false;tab=k==='goal'?1:+v;paint();
    if(k==='goal')q('b53Goal_'+v)?.focus()
   }else if(k==='span'){span=+v;at=baseline=0;paint()}
   else if(k==='move'){at=days[days.indexOf(at)+(+v)]||at;plots()}
   else if(k==='baseline'){baseline=at;plots();say('比較基準を '+isoOf(at)+' に変更しました。')}
   else if(k==='pick'){
    const has=edit.includes(v);
    if(has&&edit.length===1)return say('1項目以上が必要です。');
    if(!has&&edit.length===4)return say('4項目までです。どれかを外してください。');
    edit=has?edit.filter(x=>x!==v):[...edit,v];dirty=true;say('');editor()
   }else if(k==='up'){
    const i=edit.indexOf(v);if(i>0){[edit[i-1],edit[i]]=[edit[i],edit[i-1]];dirty=true;editor()}
   }else if(k==='save')saveGoals();
   else if(k==='plan'){
    const raw=q('b53Date').value,daysRaw=q('b53Every').value.normalize('NFKC').trim(),d=raw?dayOf(raw):0;
    if(!Number.isInteger(d)||d<18000||d>40000||isoOf(d)!==raw)return say('測定日を確認してください。');
    if(daysRaw&&(!/^\d{1,3}$/.test(daysRaw)||+daysRaw<1||+daysRaw>365))return say('間隔は1〜365日か空欄にしてください。');
    if(d+(+daysRaw)>40000)return say('次回の予定が日付の上限を超えます。');
    save({...c,day:d,interval:+daysRaw},'測定予定を保存しました。')
   }else if(k==='next'){
    if(dirty)return say('先に変更した予定を保存してください。');
    if(c.day&&c.interval&&c.day+c.interval<=40000&&confirm('未測定の項目も含めて次の予定日 '+isoOf(c.day+c.interval)+' に進みますか？'))save({...c,day:c.day+c.interval},'予定日を進めました。')
   }else if(k==='clear'&&confirm('測定予定を解除しますか？ 目標と測定記録は残ります。'))save({...c,day:0,interval:0},'予定を解除しました。');
   else if(k==='record'){
    if(!discard()||v==='size'&&!body49.canLeave())return;
    const day=Math.min(c.day||today(),today());
    close();
    if(v==='daily'){body49.move(day);$('body49').querySelector('[data-tab49="0"]').click();$('boForm').scrollIntoView({block:'center'})}
    if(v==='size')location.hash='shape';
    if(v==='tape')pose35.open('check',day);
    if(v==='scan')$('bc32Summary')?.querySelector('[data-tools="composition"]')?.click()
   }
  };
  paint()
 }
 document.addEventListener('click',e=>{if(e.target.closest('#b53Entry'))open()});
 return {entry,open}
})();

// ===== 大会の準備 =====
const CATS2 = ["フィジーク", "ボディビル", "クラシックフィジーク", "ビキニ", "ボディフィットネス・フィギュア", "ベストボディなど", "そのほか"];
const cleanPrep = p => { if (!p || typeof p !== "object" || !Number.isInteger(p.d) || !within(p.d, 18000, 40000) || !Number.isInteger(p.s) || p.s >= p.d || p.d - p.s > 730 || !within(+p.kg, 35, 250) || !within(+p.cm, 120, 220) || !within(+p.age, 18, 90) || !within(+p.bf, 3, 60) || !(within(+p.tb, 3, 40) || (+p.tb === +p.bf && +p.tb <= 60))) return null; const n = (v, d) => { const x = Math.round(+v); return isFinite(x) ? Math.min(1439, Math.max(0, x)) : d; }; return { d: p.d, s: p.s, n: CATS2.includes(p.n) ? p.n : CATS2[6], male: p.male ? 1 : 0, age: +p.age, cm: +p.cm, kg: r1(+p.kg), bf: r1(+p.bf), tb: r1(+p.tb), act: Object.keys(ACTS).includes(p.act) ? p.act : Object.keys(ACTS)[1], up: n(p.up, 420), bed: n(p.bed, 1380), tr: p.tr === "" || p.tr === null || p.tr === undefined ? "" : n(p.tr, 1080), meals: Math.min(6, Math.max(3, Math.round(+p.meals) || 5)) }; };
const prepOf = () => cleanPrep(load(PRK, null));
// 週ごとの体重・カロリー・PFC。1週間に減らすのは体重の1%まで、食べる量はじっとしていても使う量より下げない
function prepPlan(P0) {
  const P = P0 || prepOf(); if (!P) return null; const N = Math.max(1, Math.ceil((P.d - P.s) / 7)), lean = P.kg * (1 - P.bf / 100), goal = r1(lean / (1 - P.tb / 100)), wk = []; let w = P.kg, low = 0, tightCarb = 0;
  // 端数の週は残り日数で計算する。8日間を2週間分として扱わない。
  const weeks = (P.d - P.s) / 7, need = goal < P.kg ? 1 - (goal / P.kg) ** (1 / weeks) : 0;
  const rate = Math.min(.01, Math.max(.005, need)), hold = goal < P.kg ? Math.max(0, Math.floor(weeks - Math.log(goal / P.kg) / Math.log(1 - rate) + 1e-8)) : N, run = N - hold;
  for (let i = 0; i < N; i++) {
    const days = Math.min(7, P.d - P.s - i * 7), rest = rmrOf(P.male, w, P.cm, P.age), use = rest * ACTS[P.act];
    const want = i >= hold ? Math.max(0, Math.min(w - goal, w * (1 - (1 - rate) ** (days / 7)))) : 0;
    const loss = Math.max(0, Math.min(want, (use - rest) * days / 7700)), cut = loss * 7700 / days;
    if (want - loss > .001) low = 1;
    const k = Math.max(Math.ceil(rest / 10) * 10, Math.round((use - cut) / 10) * 10), p = Math.round(lean * 2.7), f = Math.round(k * (P.male ? .2 : .25) / 9), remC = Math.round((k - p * 4 - f * 9) / 4);
    if (remC < 0) tightCarb = 1;
    wk.push({ use67:Math.round(use), d: P.s + i * 7, w: r1(w), k, p, f, c: Math.max(0, remC), days, cut: Math.round(cut), hold: i < hold }); w -= loss;
  }
  const min = goal < P.kg ? Math.ceil(Math.log(goal / P.kg) / Math.log(.99)) : 0; return { P, N, lean, goal, wk, end: r1(w), need, rate, low, tightCarb, min, run };
}
// 食事の時刻：起きてから・トレの前後・寝る前を先に決めて、残りは間のいちばん長い所に入れる
function mealTimes(P) {
  const up = P.up, bed = P.bed <= up ? P.bed + 1440 : P.bed, n = P.meals, xs = []; let tr = P.tr === "" ? null : P.tr < up - 60 ? P.tr + 1440 : P.tr;
  const put = (m, l, o) => { const x = xs.find(x => Math.abs(x.m - m) < 75); if (x) { if (l && !x.l.includes(l)) x.l.push(l); return; } if (xs.length < n) xs.push({ m, l: l ? [l] : [], o }); };
  if (tr !== null) { put(Math.min(bed - 60, tr + 90), "トレ後"); put(Math.max(up + 10, tr - 90), "トレ前"); } put(up + 30, "起きてから"); put(bed - 60, "寝る前"); xs.sort((a, b) => a.m - b.m);
  if (xs.length < 2) return xs;
  while (xs.length < n) { let g = 0; for (let i = 1; i < xs.length; i++) if (xs[i].m - xs[i - 1].m > xs[g + 1].m - xs[g].m) g = i - 1; xs.splice(g + 1, 0, { m: Math.round((xs[g].m + xs[g + 1].m) / 30) * 15, l: [] }); }
  return xs;
}
const foodBy = n => FOODX.find(f => f.n === n), MAINS = ["鶏むね肉（皮なし・焼き）", "鮭（焼き）", "ささみ（ゆで）", "豚もも肉（脂身なし・焼き）", "まぐろ（赤身・刺身）"];
const ALTC = ["ごはん（白米）", "もち", "うどん（ゆで）", "さつまいも（蒸し・皮つき）", "パスタ（ゆで）"], ALTM = ["オートミール", "ごはん（白米）", "食パン", "もち"];
function mealsOf(P, w, alt) {
  const ts = mealTimes(P), n = ts.length, has = (x, l) => x.l.includes(l), cw = ts.map(x => has(x, "トレ前") || has(x, "トレ後") ? 1.6 : has(x, "寝る前") ? .5 : 1), fw = ts.map(x => has(x, "トレ前") || has(x, "トレ後") ? .5 : 1), s = a => a.reduce((x, y) => x + y, 0); let mi = 0;
  return ts.map((x, i) => {
    const p = w.p / n, c = w.c * cw[i] / s(cw), f = w.f * fw[i] / s(fw), list = [], av = (alt || [])[i] || 0, cb = foodBy(has(x, "起きてから") ? ALTM[av % ALTM.length] : has(x, "寝る前") ? "バナナ" : ALTC[av % ALTC.length]), cg = Math.min(cb.n === "オートミール" ? 80 : 900, Math.round(c / cb.v[3] * 20) * 5); if (cg >= 10) list.push([cb, cg]); let lp = p - cg * cb.v[1] / 100, lc = c - cg * cb.v[3] / 100; const powder = has(x, "トレ後") || has(x, "寝る前");
    if (lc > 12) { const b = foodBy("バナナ"), g = Math.min(300, Math.round(lc / b.v[3] * 10) * 10); list.push([b, g]); lp -= g * b.v[1] / 100; }
    if (!powder && lp > 5) { const m = foodBy(has(x, "起きてから") && av % 2 === 0 ? "ゆで卵" : MAINS[(mi++ + av) % MAINS.length]); let g = Math.round(lp / m.v[1] * 20) * 5; if (m.n === "ゆで卵") { list.push([m, 100]); lp -= 12.5; if (lp > 5) { const y = foodBy("ヨーグルト（無脂肪・無糖）"), q = Math.min(300, Math.round(lp / 4 * 10) * 10); list.push([y, q]); lp -= q * .04; } } else { list.push([m, g]); lp = 0; } }
    return { ...x, p: Math.round(p), c: Math.round(c), f: Math.round(f), list, powder: lp > 5 ? Math.round(lp) : 0 };
  });
}
// 入れた数字を確かめて、計画を作る。だめなときは { no: 理由 }
function prepMake({ d, n, male, age, cm, kg, bf, tb, act, up, bed, tr, meals }) {
    const no = t => ({ no: t });
    if (!(d >= today() + 7)) return no("大会の日は、1週間より先の日を選んでください。"); if (!(d <= today() + 730)) return no("大会の日は、2年以内で選んでください。"); if (age < 18) return no("18歳未満の人には、体重を落とす計画を出していません。成長に必要な栄養が足りなくなるおそれがあります。保護者や医師、コーチに相談してください。"); if (!Number.isInteger(age) || !within(age, 19, 78)) return no("使っている消費カロリーの式（Mifflin 1990）は19〜78歳の人から作られたので、この年齢では計算できません。"); if (!within(cm, 120, 220) || !within(kg, 35, 250)) return no("身長と体重を入れてください。"); if (!within(bf, 4, 60)) return no("今の体脂肪率を入れてください。わからないときは、体組成計やジムで測ってから使ってください。");
    if (tb > bf) return no("減量または維持の試算です。目標は現在の体脂肪率以下で入力してください。");
    if (tb < (male ? 5 : 12)) return no(`大会の日の体脂肪率は、${male ? "5" : "12"}%以上にしてください。それより低い計画は、体への負担が大きいので出していません。`); if (!isFinite(up) || !isFinite(bed) || tr !== "" && !isFinite(tr)) return no("時刻は「7:00」のように入れてください。");
    if ((bed - up + 1440) % 1440 < 180) return no("食事の時刻を割り振れません。起きる時刻と寝る時刻を確認してください。");
    const P = cleanPrep({ d, s: today(), n: n, male, age, cm, kg, bf, tb, act: act, up, bed, tr, meals: meals }), L = P && prepPlan(P); if (!L) return no("入れた数字を確かめてください。"); if (L.tightCarb) return no("この条件では、たんぱく質と脂質だけで目標カロリーを超えます。日程や目標を管理栄養士と見直してください。"); if (Math.min(L.goal, L.end) / (cm / 100) ** 2 < 18.5 && L.goal < kg) return no(`目標の体重（約${L.goal}kg）はBMI 18.5より低く、やせすぎの範囲に入ります。体脂肪率の目標を上げてください。`);
    return { P, L };
}
let prEdit = false;
const PRX = { up: "7:00", bed: "23:00", tr: "18:00" };
function prepForm(P) {
  const _mc = load("muscle-paper-calc", {}), v = (k, d) => P ? P[k] : d, sx = P ? (P.male ? "男性" : "女性") : (_mc.me || {}).sex || (_mc.kcal2 || {}).sex || "男性";
  return `<div class="sec"><form class="play" id="prForm"><h2>${P ? "計画を直す" : "体づくりの計画"}</h2><p>体づくり競技向けの試算。目標体脂肪率が空欄なら現状維持です。</p><h3 class="sub">1　種目と出場日</h3>${stage31.form()}<div class="fields">${inS("prn", "出る種目", CATS2, v("n", CATS2[0]))}<label for="prd">大会の日<input type="date" id="prd" name="prd" value="${P ? isoOf(P.d) : ""}" min="${isoOf(today() + 7)}"></label></div><h3 class="sub">2　今の状態と目標</h3><div class="fields two">${inS("prsex", "性別", ["男性", "女性"], sx)}${inF("prage", "年齢", v("age", meVal("age")), "25", "numeric")}${inF("prcm", "身長（cm）", v("cm", meVal("cm")), "170")}${inF("prkg", "今の体重（kg）", P ? lastKg() || P.kg : meVal("kg"), "75")}${inF("prbf", "今の体脂肪率（%）", v("bf", lastFat()), "18")}${inF("prtb", "大会の日の体脂肪率（%）", v("tb", ""), "空欄で維持")}</div>
  <details class="prep31"><summary>3　生活リズムを調整（任意）</summary><div class="fields">${inS("pract", "ふだんの活動", Object.keys(ACTS), v("act", Object.keys(ACTS)[1]))}</div><div class="fields two">${inF("prup", "起きる時刻", P ? hm(P.up) : "", PRX.up, "text")}${inF("prbed", "寝る時刻", P ? hm(P.bed) : "", PRX.bed, "text")}${inF("prtr", "トレを始める時刻", P && P.tr !== "" ? hm(P.tr) : "", PRX.tr, "text")}${inS("prmeals", "1日の食事の回数", [3, 4, 5, 6].map(n => [n, `${n}回`]), v("meals", 5))}</div>
  </details><p class="note">目標体脂肪率が未定なら、空欄のまま現在の体重を維持する計画にします。体脂肪率の目標はスポーツ医や管理栄養士と相談してください。</p><div class="btns"><button class="btn main" type="submit">計画を作る</button>${P ? "" : `<a class="btn" href="#ask">もちマッチョに話して作る</a>`}${P ? `<button class="btn" type="button" data-prback="1">もどる</button>` : ""}</div><p id="prOut" aria-live="polite"></p></form></div>`;
}
const MEALTIP = `<details class="term"><summary>1回に30gまでしか吸収できない？</summary><p>「3時間に30gまで」という決まりは、研究では確かめられていません。たんぱく質を一度に100gとった研究では、25gのときより筋肉を作る働きが大きく、12時間をこえて続きました。多くとった分がむだになるわけではありません。</p><p>それでも分けて食べるのは、1日の合計に届きやすいからです。目安は、1回に体重1kgあたり0.4〜0.55gを、4回以上です。</p><div class="srcs">${[R.trom, R.permeal].map(refLink).join("")}</div></details>`;
function prepHtml() {
  const P=prepOf(),t=today();
  const head=`<div id="bc32Stage">${composition32.stage(P)}</div><div id="bc32Summary">${composition32.panel()}</div>`;
  if(!P||prEdit)return head+`<details class="bc32plan"${prEdit?" open":""}><summary>${P?"計画を直す":"食事・体重の計画を作る"}<small>任意 ／ 大会日と現在の状態から試算</small></summary>${prepForm(P)}</details><div class="sec btns"><a class="btn" href="#body">日々の体重・体調</a><a class="btn" href="#food">食事を記録</a></div>`;
  const L=prepPlan(P),left=P.d-t;
  if (left < 0) return head+`<div class="sec"><div class="play">${who("おつかれさま！")}<h2>大会が終わりました</h2><p>終わったあとは、食べる量を少しずつ戻します。女性27人の研究では、体重や多くのホルモンは3〜4か月で戻りましたが、男性ホルモンと甲状腺ホルモンの一部は戻りきっていませんでした。体調が戻らないとき、月経が来ないときは受診してください。</p><button class="btn main" type="button" data-prdel="1">この計画を片づける</button><button type="button" data-tools="rest" class="btn">回復の記録へ</button></div>${refBox([R.hulmi])}</div>`;
  const i = Math.min(L.N - 1, Math.max(0, Math.floor((t - P.s) / 7))), w = L.wk[i], ms = mealsOf(P, w), rec = bodies().filter(x => x[0] >= P.s - 7), wk7 = bodies().filter(x => x[0] > t - 7 && x[0] <= t), avg = wk7.length ? wk7.reduce((a, x) => a + x[1], 0) / wk7.length : 0, x0 = Math.min(P.s, rec.length ? rec[0][0] : P.s), planW = w.w - (w.w - (L.wk[i + 1] || { w: L.end }).w) * Math.min(1, Math.max(0, (t - w.d) / w.days)), off = avg ? avg - planW : 0;
  const hard = L.need > .01 || L.low, over = L.goal < P.kg && L.end - L.goal > .3, use = goalOn(t)?.prep;
  const verdict = L.goal >= P.kg ? "体重はそのままで、食事と練習を続ける計画です。" : over ? `この試算の上限（1週間に体重の1%まで）では、大会の日は約${L.end}kgまでです。目標の${L.goal}kgには、週1%で計算しても約${L.min}週間以上が目安です。無理に急がず、大会の日か目標を見直すのがおすすめです。` : L.run < L.N ? `この試算では最初の${L.N - L.run}週間は体重を保ち、残り${P.d - P.s - 7 * (L.N - L.run)}日間を減量期間として試算します。` : `減量期の想定は週${(L.rate * 100).toFixed(1)}%です。体調やパフォーマンスが落ちる場合は計画を見直しましょう。`;
  return `${head}${meal30Prep(P,L,i,left,t)}<details class="prep31" open><summary>今週の計画（推定）</summary><div class="sec"><div class="play eatbox">${meal67.stage(L,i,t)}<p>${verdict}</p><div class="kpi"><div><small>今週の体重</small><b>${w.w}kg</b></div><div><small>1日の試算</small><b>${yen(w.k)}kcal</b></div></div><div class="pfcs plain">${[[1, w.p], [2, w.f], [3, w.c]].map(([n, v]) => `<div class="pfc" style="--c:var(--s${n})"><span><i></i>${PFC[n - 1][1]}</span><b>${v}<small>g</small></b></div>`).join("")}</div><p class="note">体重1kgあたり　P ${(w.p / w.w).toFixed(1)}g・F ${(w.f / w.w).toFixed(1)}g・C ${(w.c / w.w).toFixed(1)}g</p>${use ? `<p class="note">この週の1日分が「食事」の目標です。</p>` : L.tightCarb || t<P.s ? "" : `<button class="btn main" type="button" data-nuprep="1">食事の目標を大会計画に連動</button>`}</div>
  ${w.cut > 500 ? `<div class="why"><b>いまの週は、1日${w.cut}kcalの不足です</b><span>1日500kcalをこえる不足では、筋肉が増えにくくなると報告されています。日程に余裕があれば、もう少しゆっくりにできます。</span></div>` : ""}${hard && !over ? `<div class="why"><b>かなり急ぐ計画です</b><span>疲れ、眠れない、力が落ちるときは、食べる量を戻してください。</span></div>` : ""}${L.tightCarb ? `<div class="why"><b>カロリーに対して炭水化物の余裕がほとんどありません</b><span>たんぱく質と脂質だけで目標カロリーに近くなるため、日程を延ばすか目標体脂肪率を見直すことをおすすめします。</span></div>` : ""}
  ${wk7.length >= 3 && t - P.s >= 10 && Math.abs(off) > planW * .007 ? `<div class="why on"><b>${off > 0 ? `予定より${off.toFixed(1)}kg重いです` : `予定より${(-off).toFixed(1)}kg軽いです`}</b><span>${off > 0 ? "測定条件や食事記録の抜けを確認し、無理に追いつこうとせず日程や目標を見直しましょう。" : "減量を急がず、食事量と体調を専門家に相談してください。"}</span>${left>=7?'<button class="btn" type="button" data-prre="1">今の体重から計画を作り直す</button>':""}</div>` : ""}</div>
  </details><details class="prep31"><summary>今日の食事例と記録（${ms.length}回）</summary><div class="sec" data-meal67-day="${t}"><p class="note">1日${ms.length}回。たんぱく質は同じ量ずつ、炭水化物はトレの前後に多めです。「食べた」で今日（${isoOf(t)}）に記録します。例のPFCと、登録する食品の合計は異なる場合があります。</p>${ms.map((m, j) => `<div class="meal"><div class="mtime"><b>${hm(m.m)}</b><small>${m.l.join("・") || "食事"}</small></div><div><p><b>P ${m.p}g</b>・F ${m.f}g・C ${m.c}g</p><p class="note">例：${m.list.map(([f, g]) => `${f.n.replace(/（.*/, "")}${g}g`).concat(m.powder ? [`プロテイン（たんぱく質${m.powder}g分）`] : []).join("＋")}</p></div><button class="btn" type="button" data-prat="${j}">食べた</button></div>`).join("")}<a class="link" href="#food" data-today67>今日の食事を確認</a><p class="note">例はたんぱく質と炭水化物を合わせたものです。脂質の残り、野菜、果物は、好みで加えてください。</p>${MEALTIP}</div>
  </details><details class="prep31"><summary>体重の推移と週ごとの計画</summary><div class="sec"><p class="note">体重は各期間の開始時点、kcalとPFCは1日分です。除脂肪量が一定で体重1kgに7,700kcalと仮定した試算です。水分や代謝の変化で実測とはずれます。</p>${lineChart({ id: "prep", t: "予定と実際", unit: "kg", dec: 1, from: x0, to: P.d, ser: [{ n: "予定", c: 2, dash: 1, pts: [...L.wk.map(x => [x.d, x.w]), [P.d, L.end]] }, ...(rec.length ? [{ n: "実際", c: 1, pts: rec }] : [])] })}<details class="term"><summary>週ごとの数字<small>${P.d - P.s}日間</small></summary><div class="tscroll"><table class="btable wide"><thead><tr><th scope="col">週</th><td>体重</td><td>kcal</td><td>P</td><td>F</td><td>C</td></tr></thead><tbody>${L.wk.map((x, j) => `<tr${j === i ? ' class="now"' : ""}><th scope="row">${sday(x.d)}〜（${x.days}日分）</th><td>${x.w}</td><td>${yen(x.k)}</td><td>${x.p}</td><td>${x.f}</td><td>${x.c}</td></tr>`).join("")}</tbody></table></div></details></div>
  </details><details class="prep31"><summary>体調・練習・食事の考え方</summary><div class="sec"><div class="reason"><b>トレーニングの質を確認</b><p>同じ種目の重量や回数、疲労の変化を確認。無理に重さを維持せず、必要なら休養し、コーチや専門家に相談しましょう。</p></div><div class="reason"><b>たんぱく質は、除脂肪体重1kgあたり2.3〜3.1g</b><p>この計画では2.7g（1日${w.p}g）にしています。寝る前のたんぱく質も、眠っている間に使われます。</p></div><div class="reason"><b>最後の1週間に、新しいことをしない</b><p>水を抜く、塩を急に抜くといった方法は、見た目が良くなる証拠が少なく、命にかかわることもあります。水はいつもどおり飲みます。炭水化物を増やす仕上げを試すなら、本番より前に一度練習しておきます。</p></div>
  </div></details><div class="sec"><div class="why" style="margin-top:14px"><b>こんなときは中止して受診</b><span>めまい、気を失う、動悸、月経が3か月来ない、食べることが止められない・こわい、強い落ち込み。女性27人の研究では、4か月の減量で女性ホルモンなどが下がり、月経の乱れも増えました。</span></div>${refBox([R.helms14, R.chappell, R.escal, R.murphy, R.hall, R.permeal, R.trom, R.snij, R.hulmi, R.rossow, R.reds, R.mifflin])}${eachNote}<p class="note">カロリーは式からの推定です。1kg減らすのに必要な量は、体脂肪が少ない人ほど7,700kcalより少ないと報告されているので、毎日の体重の平均を見て直してください。</p></div>
  <div class="sec btns"><button class="btn" type="button" data-predit="1">計画を直す</button><button class="btn" type="button" data-prdel="1">計画をやめる</button></div>`;
}

// ===== 画面 =====
let BT = "food";
function drawBody() {
  $("bodyTabs").innerHTML = [["food", "食事"], ["body", "体"], ["prep", "ボディメイク大会"]].map(([k, l]) => `<a href="#${k}"${k === BT ? ' aria-current="page"' : ""}>${l}</a>`).join("");
  const prepShown=BT==="prep"?[...$("bodyBox2").querySelectorAll(".prep31")].map(e=>e.open):[];
  const wasOpen = BT==="food" && $("bodyBox2").querySelector(".m30coach[open]");
  $("bodyBox2").innerHTML = BT === "food" ? foodHtml() : !mpUnlocked() ? `<div class="sec">${BT==="prep"?'<div class="prepLead31"><b>フィジーク・ボディビル</b><p>大会を見つけて、出場日と準備の進み具合を記録できます。</p><button class="btn" data-tools="stage">国内大会の日程・追加</button></div>':""}<div class="m30panel"><b>${BT==="body"?"体重とコンディション":"会員用の体づくり計画"}</b><p>${BT==="body"?"日々の体重・血圧と、InBodyの測定値・前回差を確認できます。":"大会までの日数、食事や体重の推移、InBodyの測定結果をまとめて確認できます。"}</p><div class="m30pair"><a href="#food">食事を記録</a><button class="btn" data-tools="rest">睡眠・回復</button></div></div>${mpOffer(BT)}</div>` : BT === "body" ? bodyHtml() : prepHtml();
  if((BT==="body"&&!mpUnlocked())||BT==="prep")$("bodyBox2").insertAdjacentHTML('afterbegin','<div class="sec" style="padding-top:3px;padding-bottom:0">'+brief38.hook()+pose35.links(BT==="body"?(boDay||today()):undefined,BT==="prep")+'</div>');
  if(prepShown.length>1&&prepShown.length===$("bodyBox2").querySelectorAll(".prep31").length)$("bodyBox2").querySelectorAll(".prep31").forEach((e,i)=>e.open=!!prepShown[i]);
  if(wasOpen && $("bodyBox2").querySelector(".m30coach")) $("bodyBox2").querySelector(".m30coach").open=true;
  if(BT==="food")meal34.init(NU.d||today());else if(BT==="body"&&mpUnlocked()){journal34.init();body49.init()}
  if(BT==="prep")stage31.deck49?.();
  if ($("m30copy")) $("m30copy").ontoggle = e => {if(e.target.open)meal30Update(true)};
}
const redoBody = top => { const y = scrollY; drawBody(); scrollTo(0, top ? 0 : y); };

document.addEventListener("input", e => {
  const i = e.target.id;
  if (i === "nuIn") { NU.limit34=6; NU.q = e.target.value.slice(0, 200); NU.open = -1; NU.msg = ""; drawHits(); }
  else if (i === "nuG") { const x = HITS[NU.open], g = calcNum33(e.target.value); e.target.setCustomValidity(g>0?"":"量を確認してください"); if (x && g > 0) { x.g = g;if($("m34All"))$("m34All").textContent="候補の合計　"+nutLine(sumOf(HITS.map(h=>[0,0,0,0,0,...nutOf(h.f,h.g).map(r1)]))); const s = e.target.closest(".nuedit").previousElementSibling.querySelector("small"); s.textContent = `${amtText(x.f, g)}・${nutLine(nutOf(x.f, g))}`; } }
  else if(i==="nuAmt"){
    const x=foods().find(x=>x[0]===NU.item),a=calcNum33(e.target.value),m=x?.[4].match(/^([\d.]+)/);
    const next=m&&a>0&&meal34.scale(x,a/+m[1]);
    $("m34Adjusted").textContent=next?"変更後 "+nutLine(next.slice(5)):"量を確認してください。";
  }
  else if(i==="labText"){const n=fillLabel(e.target.value);if(!e.target.value.trim())$("labOut").textContent="";else if($("m46Replace"))labSay("新しい表示を確認してから反映してください。");else if(n<3)labSay("読み取りにくい項目があります。数値と単位を確認してください。");}
  else if (/^l[kpfc]$/.test(i) && $("labForm")) checkLabel();
});
document.addEventListener("change", async e => {
  const i = e.target.id;
  if (i === "boDate") body49.move(dayOf(e.target.value));
  else if(i==="lunit46")meal46.unitUI();
  else if(i==="labPic"&&e.target.files[0]&&mpUnlocked()){
    const m=$("labMsg"),f=e.target.files[0],field=e.target,seq=field._read46=(field._read46||0)+1;
    const current=()=>field.isConnected&&field===$("labPic")&&seq===field._read46&&mpUnlocked();
    try{
      const text=await window.MP_OCR(f,t=>{if(current())m.textContent=t});
      if(!current())return;
      const n=fillLabel(text);
      m.textContent=$("m46Replace")?"入力中の数字と新しい候補を照合してください。":n>=3?"読み取りました。数字と単位を用紙で確認してください。":n?"一部だけ読めました。残りを手入力してください。":"読めませんでした。表示の部分だけで試すか手入力してください。";
      if(n)$("labForm").scrollIntoView({block:"start"});
    }catch{if(current())m.textContent="この端末で読み取れませんでした。文字貼り付けか手入力をお試しください。"}
    if(current())field.value="";
  }
});
document.addEventListener("submit", e => {
  const i = e.target.id;
  if (i === "nuForm") {
   e.preventDefault();
   if(foodHits(NU.q).many){meal51.open();return}
   if($("nuG")&&!$("nuG").reportValidity())return;
   if(HITS.length)addHits([HITS[NU.open>=0?NU.open:0]]);
  }
  else if (i === "goalOwn") {
    e.preventDefault();if(!mpUnlocked())return;
    const {goal,error}=meal67.manual();
    if(error){$("goalOut").textContent=error;return}
    const o=eat();o.goal=goal;
    if(saveEat(o))location.hash="food";else $("goalOut").textContent=NOSAVE;
  }
  else if (i === "labForm") { e.preventDefault(); meal46.legacy(false); }
  else if (i === "boForm") {
    e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)), d = +e.target.dataset.day, kg = v.bokg.trim() ? r1(calcNum33(v.bokg)) : 0, f = v.bofat.trim() ? calcNum33(v.bofat) : 0, s = v.bosys.trim() ? calcNum33(v.bosys) : 0, q = v.bodia.trim() ? calcNum33(v.bodia) : 0, no = t => { $("boOut").textContent = t; };
    if(!Number.isInteger(d)||d<18000||d>today()||dayOf($("boDate").value)!==d)return no("日付を選び直してください。");
    if((v.bosys.trim()||v.bodia.trim()) && !(Number.isInteger(s)&&Number.isInteger(q)&&within(s,50,280)&&within(q,30,180)&&s>q))$("bp49").open=true;
    if (![v.bokg,v.bofat,v.bosys,v.bodia].some(x=>x.trim())) return no("どれか1つ入れてください。"); if (v.bokg.trim() && !within(kg, 20, 300)) return no("体重は20〜300の数字で入れてください。"); if (v.bofat.trim() && !within(f, 2, 70)) return no("体脂肪率は2〜70の数字で入れてください。"); if ((v.bosys.trim() || v.bodia.trim()) && !(Number.isInteger(s)&&Number.isInteger(q)&&within(s, 50, 280) && within(q, 30, 180) && s > q)) return no("血圧は、上と下の両方を入れてください（例 120と75）。");
    if(!mpUnlocked())return no(NOSAVE);
    if(!body49.fresh(d))return;
    if(!journal34.save(d,kg,f,s,q))return no(NOSAVE);
    boDay=d===today()?0:d;boMsg="残しました。";markDay();redoBody();
  }
  else if (i === "prForm") {
    e.preventDefault(); if(!mpUnlocked())return; const v = Object.fromEntries(new FormData(e.target)), no = t => { $("prOut").textContent = t; }, d = dayOf(v.prd), age = calcNum33(v.prage), male = v.prsex === "男性", bf = calcNum33(v.prbf), tb = v.prtb.trim() ? calcNum33(v.prtb) : bf, kg = calcNum33(v.prkg), cm = calcNum33(v.prcm), ck = (s, x) => String(s).trim() ? clock(s) : clock(x), up = ck(v.prup, PRX.up), bed = ck(v.prbed, PRX.bed), tr = v.prtr.trim() ? clock(v.prtr) : "";
    const r = prepMake({ d, n: v.prn, male, age, cm, kg, bf, tb, act: v.pract, up, bed, tr, meals: +v.prmeals }); if (r.no) return no(r.no); const { P, L } = r;
    if (!keep(PRK, P)) return no(NOSAVE); const o = eat(); if (!o.goal || o.goal.prep) { const w = L.wk[0]; o.goal = { k: w.k, p: w.p, f: w.f, c: w.c, prep: 1 }; if(!saveEat(o))return no("大会の計画のみ保存しました。食事の設定を確認してください。"); } prEdit = false; redoBody(1);
  }
});
function labSay(t, id) { $("labOut").textContent = t; if (id) $(id).focus(); }
function addHits(hs) {
 if(!hs.length||hs.some(x=>!x||!(x.g>0)||!(x.f.named46 ? x.g*x.f.named46.b/100>=.001 : r1(x.g/(x.f.cnt?100:1))>0)||!meal34.valid(nutOf(x.f,x.g)))){
  $("nuHits").innerHTML='<p class="why on">量が小さすぎるか大きすぎます。単位と数字を確認してください。</p>';HITS=[];return
 }
 if (putFood(hs.map(x => [x.f.n, amtText(x.f, x.g), nutOf(x.f, x.g)]))) redoBody(); else $("nuHits").innerHTML = `<p class="why on">${NOSAVE}</p>`; }
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (D.mic === "askIn") listenQuestion(b);
  else if (D.mic) { const id = D.mic; listen(id, b, t => { if (id === "fvset") { const [w, r] = parseSet(t); [[0, w], [1, r]].forEach(([k, v]) => { const el = $("fv" + k); if (el && v !== null) { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); } }); if (w === null && r === null) $("fvsetMic").textContent = `「${t}」から数字が見つかりませんでした。「80キロ8回」のように話してください。`; return; } const el = $(id); if (!el) return; el.value = t; el.dispatchEvent(new Event("input", { bubbles: true })); }); }
  else if (D.nuday) { const n = Math.max(18000,(NU.d || today()) + +D.nuday); NU.d = n >= today() ? 0 : n; NU.item = ""; NU.msg = ""; NU.save = -1; redoBody(); }
  else if (D.nuslot) { NU.slot = +D.nuslot; NU.msg=""; redoBody(); }
  else if (D.numore34){NU.limit34=HITS.length+6;drawHits()}
  else if (D.nuopen) { NU.open = NU.open === +D.nuopen ? -1 : +D.nuopen; drawHits(); }
  else if (D.nug) { const [i, g] = D.nug.split(":").map(Number); HITS[i].g = g; addHits([HITS[i]]); }
  else if (D.nuadd) { if(+D.nuadd===NU.open && $("nuG") && !$("nuG").reportValidity())return;addHits([HITS[+D.nuadd]]); }
  else if (D.nuall) meal51.quick();
  else if (D.nuagain) { const x = foods().find(x => x[0] === D.nuagain); if (x && putFood([[x[3], x[4], x.slice(5)]])) redoBody(); }
  else if (D.nuset) { const st = eat().sets.find(s => s.id === D.nuset); if (st && putFood(st.xs.map(x => [x[0], x[1], x.slice(2)]))) redoBody(); }
  else if (D.nusave !== undefined) { NU.save = +D.nusave; redoBody(); setTimeout(() => { const el = $("nuSetName"); if (el) el.focus(); }, 30); }
  else if (D.nusavecancel) { NU.save = -1; redoBody(); }
  else if (D.nusavego !== undefined) { const d = NU.d || today(), slot = +D.nusavego, ys = foods().filter(x => x[1] === d && x[2] === slot && x[3] !== DAYSUM), nm = (($("nuSetName") || {}).value || "").trim() || `いつもの${SLOT[slot]}`; if (ys.length) { const o = eat(); o.sets = [{ id: newId(), n: nm, xs: ys.map(x => [x[3], x[4], x[5], x[6], x[7], x[8]]) }, ...o.sets.filter(s => s.n !== nm)]; if (saveEat(o)) { NU.save = -1; NU.msg = `「${esc(nm)}」をいつものセットに残しました。`; redoBody(); } } }
  else if (D.nusetdel) { if (!D.sure) { D.sure = "1"; b.textContent = "本当に消す"; return; } const o = eat(); o.sets = o.sets.filter(s => s.id !== D.nusetdel); saveEat(o); redoBody(); }
  else if (D.nuprev) { const d = (NU.d || today()) - 1, ys = foods().filter(x => x[1] === d && x[2] === +D.nuprev && x[3] !== DAYSUM); NU.slot = +D.nuprev; if (putFood(ys.map(x => [x[3], x[4], x.slice(5)]))) redoBody(); }
  else if (D.nuitem) { NU.item = NU.item === D.nuitem ? "" : D.nuitem; redoBody(); }
  else if (D.nufix||D.nudel) {
    const id=D.nufix||D.nudel,old=foods(),x=old.find(y=>y[0]===id),out=$("m34Adjusted");if(!x||!out)return;
    let next;
    if(D.nufix){
      const a=calcNum33($("nuAmt").value),m=x[4].match(/^([\d.]+)/),y=m&&a>0&&meal34.scale(x,a/+m[1]);
      if(!y){out.textContent="量を確認してください。";return}
      next=old.map(r=>r[0]===id?y:r);
    }else{
      if(!D.sure){D.sure="1";b.textContent="削除を確定";return}
      next=old.filter(r=>r[0]!==id);
    }
    if(!meal34.record(old,next,x[3]+(D.nufix?"の量を変更しました。":"を削除しました。"))){out.textContent=NOSAVE;return}
    redoBody();document.querySelector(".m34undo")?.scrollIntoView({block:"center"});
  }
  else if (D.nugoal && mpUnlocked()) {
    const f=$("goalForm");if(!f)return;
    const v=Object.fromEntries(new FormData(f)),r=goalCalc(v),o=eat();
    if(!r||r.no||!['lose','keep','gain'].includes(v.gway)||!within(r.k,500,9000)){b.textContent='試算の入力を確認してください';return}
    const diff=v.gway==='gain'?300:v.gway==='lose'?-Math.round(Math.min(r.cut,r.tdee-r.tdee/ACTS[v.gact])):0;
    o.goal={k:r.k,p:r.p,f:r.f,c:r.c,via67:{kind:v.gway,d:today(),use:Math.round(r.tdee),diff}};
    if(saveEat(o))location.hash='food';else b.textContent=NOSAVE;
  }
  else if (D.nuprep && mpUnlocked()) { const o = eat(), L = prepPlan(); if (!L || L.tightCarb || today()<L.P.s || today()>L.P.d) { b.textContent="計画の期間・内容を確認してください";return; } const w = goalOnce(L); o.goal = { k: w.k, p: w.p, f: w.f, c: w.c, prep: 1 }; if (saveEat(o)) { if (location.hash === "#prep") redoBody(); else location.hash = "food"; } else b.textContent=NOSAVE; }
  else if (D.nukeep) meal46.legacy(true);
  else if (D.nuown && mpUnlocked()) { if (!D.sure) { D.sure = "1"; b.textContent = "本当に消す"; return; } const o = eat(), j=o.own.findIndex(x=>x[0]===D.own46);if(j<0)return; o.own.splice(j, 1); if(saveEat(o))openLabel(baseHash === "label");else labSay(NOSAVE); }
  else if (D.borange) body49.range(+D.borange);
  else if (D.bodel) { if(!mpUnlocked())return; if (!D.sure) { D.sure = "1"; b.textContent = dstr(+D.bodel)+"の体重・体脂肪率・血圧を消す"; return; }
    if(!body49.fresh(+D.bodel)||!body49.canLeave()){delete D.sure;b.textContent='削除を確認';return}
    boMsg=journal34.save(+D.bodel,0,0,0,0,true)?"消しました。":NOSAVE; redoBody(); }
  else if (D.predit) { prEdit = true; redoBody(1); }
  else if (D.prback) { prEdit = false; redoBody(1); }
  else if (D.prdel && mpUnlocked()) { if (!D.sure) { D.sure = "1"; b.textContent = "本当にやめる（体重と食事の記録は残ります）"; return; } const L = prepPlan(), o = eat(); if(!keep(PRK, null)){b.textContent=NOSAVE;return;} if (o.goal && o.goal.prep) { o.goal = L && !L.tightCarb && L.P.s<=today() && L.P.d >= today() ? { ...goalOnce(L), prep: 0,via67:{kind:"carry",d:today()} } : null; saveEat(o); } prEdit = false; redoBody(1); }
  else if (D.prre && mpUnlocked()) {
    const P=prepOf(),t=today(),w7=bodies().filter(x=>x[0]>t-7&&x[0]<=t);
    if(!P||P.d-t<7||w7.length<3){b.textContent='計画と直近の記録を確認してください';return}
    const kg=r1(w7.reduce((a,x)=>a+x[1],0)/w7.length),f=vitals().filter(x=>x[1]&&x[0]>t-21&&x[0]<=t).pop();
    const lean=P.kg*(1-P.bf/100),bf=f?f[1]:r1(Math.max(P.tb,(1-Math.min(lean,kg*.97)/kg)*100));
    const result=prepMake({...P,kg,bf});
    if(result.no){b.textContent=result.no;return}
    if(keep(PRK,result.P))redoBody(1);else b.textContent=NOSAVE;
  }
  else if (D.prat && mpUnlocked()) {
    const L=prepPlan(),t=today(),j=+D.prat;
    if(!L||L.tightCarb||t<L.P.s||t>L.P.d||!mealDay67(b))return;
    const m=mealsOf(L.P,goalOnce(L))[j];
    if(!m||!mealFoods(m).length)return;
    const linked=goalOn(t)?.prep;
    if(!mealConfirm67(m,linked&&didNow()[1].includes(j)))return;
    b.disabled=true;
    if(!eatMeal(m)){b.textContent='保存できませんでした';b.disabled=false;return}
    b.textContent='今日に記録済み';
    if(linked&&!markMeal67(j))b.textContent='食事のみ記録済み';
  }
});
const goalOnce = L => { const w = L.wk[Math.min(L.N - 1, Math.max(0, Math.floor((today() - L.P.s) / 7)))]; return { k: w.k, p: w.p, f: w.f, c: w.c }; };

document.addEventListener('click',e=>{if(e.target.closest('[data-waterjump]')){$('gxWater')?.scrollIntoView({block:'center'});$('gxWater')?.querySelector('button')?.focus({preventScroll:true})}});

// 大会の選択だけを反映し、作成中の入力は維持する。
document.addEventListener('click',e=>{
  if(!e.target.closest?.('[data-stg]'))return;
  queueMicrotask(()=>{
    const slot=$('bc32Stage');
    if(slot&&mpUnlocked())slot.innerHTML=composition32.stage(prepOf());
  });
});

// 食事の履歴検索・内訳・複数編集。保存済みの栄養値だけで集計する。
const meal34=(()=>{
 const opts=xs=>xs.map(([id,label])=>`<option value="${id}">${label}</option>`).join('');
 const slotOptions=()=>SLOT.map((s,i)=>[i,s]);
 const slot=()=>NU.slot<0?slotNow():NU.slot;
 const q=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
 const unit=['kcal','P','F','C'];
 const values=x=>x.map((v,i)=>(i?r1(v):Math.round(v)).toLocaleString('ja-JP')).join(' / ');
 const dayNav=(xs,d,kind)=>{const ds=[...new Set(xs)].sort((a,b)=>a-b),before=ds.filter(x=>x<d).pop(),after=ds.find(x=>x>d);
 return '<div class="m34days">'+[[before,'‹ 前の記録日'],[today(),'今日'],[after,'次の記録日 ›']].map(([x,label])=>`<button type="button" class="chip" data-j34="${kind}:${x||0}"${!x||x===d?' disabled':''}>${label}</button>`).join('')+'</div>'};
 const panel=(id,title,html)=>`<details class="m34 m30fold" id="${id}"><summary>${title}</summary>${html}</details>`;
 const button=(id,text)=>`<button type="button" id="${id}" class="btn">${text}</button>`;
 let undo=null;
 function record(before,after,msg){
  if(!saveFoods(after))return false;
  undo={before,after:JSON.stringify(foods()),msg};
  NU.last=[];NU.msg='';NU.item='';NU.save=-1;NU.q='';NU.open=-1;
  return true;
 }
 const debt=()=>undo?`<div class="m34undo" role="status">${esc(undo.msg)}${button('m34undo','元に戻す')}</div>`:'';
 function food(d,xs){
  if(!foods().length&&!undo)return '';
  const real=xs.filter(x=>x[3]!==DAYSUM);
  const history=panel('m34History','履歴から探す・食べた日に移動',dayNav(foods().map(x=>x[1]),d,'food')+
   `<label>食品名<input id="m34Search" type="search" maxlength="50" placeholder="例　ヨーグルト"></label>
   <div class="m30pair"><label>時間帯<select id="m34Slot">${opts([[-1,'すべて'],...slotOptions()])}</select></label><label>期間<select id="m34Range">${opts([[0,'すべて'],[7,'7日間'],[30,'30日間'],[90,'90日間']])}</select></label></div><p id="m34Count"></p><div id="m34Found"></div>${button('m34More','さらに10件')}`);
  const report=panel('m34Report','食事の内訳と記録日の平均',`<div class="m30pair"><label>${dstr(d)}まで<select id="m34Span">${opts([[1,'選択日'],[7,'7日間'],[28,'28日間']])}</select></label><label>食品別の並び<select id="m34Rank">${opts([[0,'エネルギー'],[1,'たんぱく質'],[2,'脂質'],[3,'炭水化物']])}</select></label></div><div id="m34Totals"></div>`);
  const batch=real.length?panel('m34Batch','まとめてコピー・移動・削除',`<div id="m34Pick"></div><div class="m30pair"><label>操作<select id="m34Action">${opts([['copy','コピー'],['move','移動'],['scale','量を変更'],['del','削除']])}</select></label><label id="m34Mult">倍率<input id="m34Ratio" inputmode="decimal" value="1"></label></div><div class="m30pair" id="m34Dest"><label>追加先の日付<input type="date" min="${isoOf(18000)}" max="${isoOf(today())}" value="${isoOf(today())}" id="m34Date"></label><label>時間帯<select id="m34To">${opts([[-1,'元のまま'],...slotOptions()])}</select></label></div><p role="status" id="m34Preview"></p>${button('m34Apply','この内容で進む')}`):'';
  return '<div class="m34tools">'+debt()+history+report+batch+'</div>';
 }
 function history(limit=10){
  const str=q($('m34Search').value),s=+$('m34Slot').value,n=+$('m34Range').value,t=today(),d=NU.d||t;
  const rows=foods().filter(x=>(s<0||x[2]===s)&&(!n||x[1]>t-n&&x[1]<=t)&&q(x[3]).includes(str)).reverse();
  $('m34Count').textContent=(n?'今日までの':'全期間の')+rows.length+'件。追加先は'+dstr(d)+'の'+SLOT[slot()]+'です。';
  // 同じ日・時間帯の記録は検索に一致しない食品も含めて一食分。各食にひとつだけ入口を出す。
  const groups=new Map(),seen=new Set(),key=x=>x[1]+':'+x[2];
  for(const x of foods())if(x[1]<d&&x[3]!==DAYSUM)groups.set(key(x),(groups.get(key(x))||0)+1);
  const reuse=x=>{
   const id=key(x),count=groups.get(id);
   if(!count||x[3]===DAYSUM||seen.has(id))return '';
   seen.add(id);
   return `<button type="button" class="reuse68" data-reuse68="${id}" aria-haspopup="dialog">${SLOT[x[2]]}の${count}品を調整して使う　›</button>`;
  };
  $('m34Found').innerHTML=rows.slice(0,limit).map(x=>`<div><button type="button" data-j34="food:${x[1]}:${x[0]}"><small>${isoOf(x[1])} ・ ${SLOT[x[2]]}</small><b>${esc(x[3])}　${esc(x[4])}</b><small>${nutLine(x.slice(5))}</small></button>${x[3]!==DAYSUM?`<button type="button" class="chip" data-c34="${x[0]}" aria-label="${esc(x[3])}をコピー">追加</button>`:''}${reuse(x)}</div>`).join('')||'<p>該当する記録がありません。</p>';
  $('m34More').hidden=limit>=rows.length;$('m34More').onclick=()=>history(limit+10);
 }
 function report(d){
  const n=+$('m34Span').value,i=+$('m34Rank').value,xs=foods().filter(x=>x[1]>d-n&&x[1]<=d);
  const count=new Set(xs.map(x=>x[1])).size;
  if(!count){$('m34Totals').textContent='記録がありません。';return}
  const s=sumOf(xs),named=xs.filter(x=>x[3]!==DAYSUM),total=xs.length-named.length;
  const row=(name,v)=>`<div><b>${esc(name)}</b><span>${v}</span></div>`;
  const amounts=new Map();
  for(const a of named)amounts.set(a[3],(amounts.get(a[3])||0)+a[5+i]);
  const top=[...amounts].sort((a,b)=>b[1]-a[1]).slice(0,5).filter(x=>x[1]>0);
  $('m34Totals').innerHTML=`<p>記録あり ${count}/${n}日 ・ kcal / P / F / C（g）</p>${row('合計',values(s))}${n>1?row('記録日平均',values(s.map(v=>v/count))):''}<p>時間帯ごとの合計</p>${SLOT.map((l,j)=>{const a=named.filter(x=>x[2]===j);return a.length?row(l,values(sumOf(a))):''}).join('')}${total?'<small>引き継いだ日合計は時間帯・食品別から除外。</small>':''}${top.length?'<p>食品別の合計 ・ '+unit[i]+' 上位5品</p>'+top.map(([l,v])=>row(l,(i?r1(v)+'g':yen(v)+'kcal')+'（'+Math.round(v/s[i]*100)+'%）')).join(''):''}<small>割合は期間合計に対する値。未記録日は平均に含めません。</small>`;
 }
 const valid=v=>v.length===4&&v.every((x,i)=>Number.isFinite(x)&&x>=0&&x<=[20000,2000,2000,3000][i]);
 function scale(x,r){
  if(r===1)return x.slice();
  const m=x[4].match(/^(\d+(?:\.\d+)?)(.*)$/);
  if(!m||!(+m[1]>0))return null;
  const amount=Math.round(+m[1]*r*1000)/1000,txt=amount+m[2],v=x.slice(5).map(y=>r1(y*r));
  if(amount<=0||txt.length>20||!valid(v))return null;
  return [...x.slice(0,4),txt,...v];
 }
 function batch(d){
  const list=foods().filter(x=>x[1]===d&&x[3]!==DAYSUM),box=$('m34Pick');
  box.innerHTML=`<p>${isoOf(d)}に記録した食品</p><div class="m34days">${[[-1,'全品'],...slotOptions().filter(([i])=>list.some(x=>x[2]===i))].map(([i,l])=>`<button class="chip" type="button" data-p34="${i}">${l}</button>`).join('')}</div>`+list.map(x=>`<label><input type="checkbox" value="${x[0]}"><span>${SLOT[x[2]]} ・ ${esc(x[3])}<small>${esc(x[4])}　${yen(x[5])}kcal</small></span></label>`).join('');
  const b=$('m34Apply'),msg=$('m34Preview'),a=$('m34Action');
  let confirm='';
  function calc(commit=false){
   const type=a.value,del=type==='del',copy=type==='copy',move=type==='move',dest=copy||move;
   const ids=new Set([...box.querySelectorAll('input:checked')].map(el=>el.value)),rows=list.filter(x=>ids.has(x[0])),to=dayOf($('m34Date').value),s=+$('m34To').value;
   $('m34Dest').hidden=!dest;$('m34Mult').hidden=del||move;
   const val=$('m34Ratio').value.normalize('NFKC').trim(),r=del||move?1:/^\d*(?:\.\d{1,3})?$/.test(val)?Number(val):0;
   const stop=t=>{msg.textContent=t;b.disabled=true;confirm='';b.textContent='内容を確認'};
   if(!rows.length)return stop('変更する食品を選んでください。');
   if(dest&&!(to>=18000&&to<=today()))return stop('日付を確認してください。');
   if(!(r>0&&r<=100))return stop('倍率は0より大きく100以下、小数3桁までです。');
   const edited=rows.map(x=>scale(x,r));
   if(edited.some(x=>!x))return stop('量を換算できない食品があります。選択・倍率を確認してください。');
   if(dest)edited.forEach(x=>{x[1]=to;if(s>=0)x[2]=s});
   const old=foods();
   if(rows.some(x=>JSON.stringify(old.find(y=>y[0]===x[0]))!==JSON.stringify(x)))return stop('食品が変更されています。開き直してください。');
   if(dest&&old.some(x=>x[1]===to&&x[3]===DAYSUM))return stop('合計だけの記録がある日に追加できません。');
   if(!copy&&!del&&JSON.stringify(rows)===JSON.stringify(edited))return stop('変更後と元の内容が同じです。');
   const text=a.selectedOptions[0].textContent,summary=rows.length+'品を'+(dest?isoOf(to)+'・'+(s<0?'元の時間帯':SLOT[s])+'に':'')+text;
   const clash=dest&&edited.some(x=>old.some(y=>(copy||!ids.has(y[0]))&&y[1]===x[1]&&y[2]===x[2]&&y[3]===x[3]));
   const sig=JSON.stringify([type,edited,clash]);
   b.disabled=false;
   msg.textContent=summary+'。'+nutLine(sumOf(edited))+(clash?' 同じ時間帯に同名の食品があります。':'');
   if(!commit||confirm!==sig){confirm=commit?sig:'';b.textContent=commit?text+'を確定':'内容を確認';return}
   const map=new Map(edited.map(x=>[x[0],x]));
   const next=copy?old.concat(edited.map(x=>[newId(),...x.slice(1)])):del?old.filter(x=>!ids.has(x[0])):old.map(x=>map.get(x[0])||x);
   if(!record(old,next,summary+'しました。'))return stop(NOSAVE);
   if(dest)NU.d=to===today()?0:to;
   redoBody();document.querySelector('.m34undo')?.scrollIntoView({block:'center'});
  }
  box.onclick=e=>{const t=e.target.closest('[data-p34]');if(!t)return;const i=+t.dataset.p34,els=[...box.querySelectorAll('input')].filter((v,j)=>i<0||list[j][2]===i),on=!els.every(v=>v.checked);els.forEach(v=>v.checked=on);calc()};
  $('m34Batch').oninput=()=>calc();$('m34Batch').onchange=()=>calc();b.onclick=()=>calc(true);calc();
 }
 function init(d){
  if($('m34Batch'))$('m34Batch').ontoggle=e=>{if(e.target.open&&e.target.isConnected&&!$('m34Pick').children.length)batch(d)};
  if($('m34History')){
   const refresh=()=>{if($('m34History')?.open)history()};$('m34History').oninput=refresh;$('m34History').ontoggle=refresh;
   $('m34Report').onchange=()=>report(d);$('m34Report').ontoggle=e=>{if(e.target.open&&e.target.isConnected)report(d)};
  }
  if($('m34undo'))$('m34undo').onclick=()=>{
   if(!undo)return;
   if(JSON.stringify(foods())!==undo.after){$('m34undo').parentElement.textContent='ほかの変更を保護するため元に戻せません。';undo=null;return}
   if(!saveFoods(undo.before)){$('m34undo').textContent=NOSAVE;return}
   undo=null;NU.msg='変更を取り消しました。';NU.last=[];redoBody();
  };
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-j34],[data-c34]');if(!b)return;
  if(b.dataset.c34){
   const x=foods().find(y=>y[0]===b.dataset.c34);
   if(x&&putFood([[x[3],x[4],x.slice(5)]])){redoBody();$('nuHits')?.scrollIntoView({block:'center'})}
   else $('m34Count').textContent=x?NOSAVE:'食品が見つかりません。';
   return;
  }
  const [kind,date,id]=b.dataset.j34.split(':'),d=+date;if(!Number.isInteger(d)||d<18000||d>today())return;
  if(kind==='body'){
   if(!mpUnlocked())return;
   if(!body49.canLeave())return;
   boDay=d===today()?0:d;boMsg='';redoBody();$('boForm')?.scrollIntoView({block:'center'});return;
  }
  NU.d=d===today()?0:d;NU.item=id||'';NU.msg='';NU.save=-1;redoBody(1);
  if(id)document.querySelector('[data-nuitem="'+id+'"]')?.scrollIntoView({block:'center'});
 });
 const invalidate=()=>{undo=null};
 return {food,init,valid,scale,record,dayNav,panel,invalidate};
})();


const journal34=(()=>{
 let undo=null;
 const snapshot=()=>[bodies(),vitals()];
 function save(d,kg,f,s,q,del=false){
  const [weights,values]=snapshot(),old=values.find(x=>x[0]===d)||[d,0,0,0];
  const next=del?weights.filter(x=>x[0]!==d):kg?cleanBody([...weights.filter(x=>x[0]!==d),[d,kg]]):weights;
  const nv=del?values.filter(x=>x[0]!==d):cleanVital([...values.filter(x=>x[0]!==d),[d,f||old[1],s||old[2],q||old[3]]]);
  if(JSON.stringify([next,nv])===JSON.stringify([weights,values]))return true;
  if(!write([next,nv]))return false;
  undo={d,before:[weights,values],after:JSON.stringify(snapshot())};return true;
 }
 function write([w,v]){
  const [before,old]=snapshot(),change=JSON.stringify(before)!==JSON.stringify(w);
  if(change&&!keep(BK,w))return false;
  if(JSON.stringify(old)!==JSON.stringify(v)&&!keep(VK,v)){if(change)keep(BK,before);return false}
  return true;
 }
 function render(d,w,v){
  const ds=[...new Set([...w,...v].map(x=>x[0]))].sort((a,b)=>b-a);
  const back=undo&&undo.d===d?'<button type="button" class="chip" id="j34Undo">直前の変更を戻す</button>':'';
  if(!ds.length)return {undo:back,list:''};
  return {undo:back,list:'<div class="bfrom49">'+isoOf(d)+' から別の記録を開く</div>'+meal34.dayNav(ds,d,'body')+meal34.panel('j34List','数値で記録を確認・修正',`<label>表示する記録<select id="j34Metric"><option value="0">すべて</option><option value="1">体重</option><option value="2">体脂肪率</option><option value="3">血圧</option></select></label><div id="j34Rows"></div><button id="j34More" class="btn" type="button">さらに14日</button>`)};
 }
 function renderList(limit=14){
  const wm=new Map(bodies().map(x=>[x[0],x[1]])),vm=new Map(vitals().map(x=>[x[0],x]));
  const k=+$('j34Metric').value,ds=[...new Set([...wm.keys(),...vm.keys()])].sort((a,b)=>b-a).filter(d=>!k||(k===1?wm.has(d):vm.get(d)?.[k-1]));
  $('j34Rows').innerHTML=ds.slice(0,limit).map(d=>{
   const v=vm.get(d),fields=[wm.has(d)?wm.get(d)+'kg':'',v?.[1]?v[1]+'%':'',v?.[2]?v[2]+'/'+v[3]:''];
   return `<button class="btn" type="button" data-j34="body:${d}"><small>${isoOf(d)}</small>${fields.filter(Boolean).join(' ・ ')} ›</button>`;
  }).join('')||'<p>該当する記録はありません。</p>';
  $('j34More').hidden=limit>=ds.length;$('j34More').onclick=()=>renderList(limit+14);
 }
 function init(){
  if($('j34List')){$('j34Metric').onchange=()=>renderList();$('j34List').ontoggle=e=>{if(e.target.open&&e.target.isConnected)renderList()}}
  if($('j34Undo'))$('j34Undo').onclick=()=>{
   if(!mpUnlocked()||!undo||!body49.canLeave())return;
   if(undo.after!==JSON.stringify(snapshot())){$('boOut').textContent='別の変更があるので元に戻せません。';undo=null;return}
   if(!write(undo.before)){$('boOut').textContent=NOSAVE;return}
   undo=null;boMsg='変更を戻しました。';redoBody();
  };
 }
 return {save,render,init};
})();


// 35 端末内で一度に一つだけ開く。外側の記録や検索文字列は確定まで変更しない。
function localPane35(id,title,styles='',cleanup=()=>{}){
 if(document.querySelector('dialog.local35[open]'))return null;
 const el=document.createElement('dialog');el.id=id;el.className='local35';el.setAttribute('aria-labelledby','title'+id);
 el.innerHTML=`<style>
 dialog.local35{margin:auto;color:var(--ink,#132727);background:var(--bg,#fff);padding:0;border:0;border-radius:22px;max-width:min(98vw,540px);width:100%;max-height:94vh;max-height:94dvh;overscroll-behavior:contain;font:15px/1.55 system-ui,sans-serif;overflow:auto;overflow-wrap:anywhere}
 dialog.local35::backdrop{background:#0e1a2cac}
 dialog.local35 *{box-sizing:border-box}
 dialog.local35 [hidden]{display:none!important}
 dialog.local35 .head35{position:sticky;z-index:4;top:0;background:var(--bg,#fff);padding:9px 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line,#c6d7d4)}
 dialog.local35 .head35 b{font-size:18px}
 dialog.local35 .main35{padding:12px clamp(10px,3.4vw,18px) max(16px,env(safe-area-inset-bottom))}
 dialog.local35 :is(h3,p){font-size:inherit;color:inherit;margin:6px 0}
 dialog.local35 button:not(.btn),dialog.local35 .jump35{border:1px solid var(--line,#c6d7d4);background:var(--panel,#f1f4f4);color:inherit;border-radius:12px;display:flex;align-items:center;justify-content:center;min-width:0;min-height:42px;font:650 14px/1.45 system-ui;padding:6px 10px;cursor:pointer;touch-action:manipulation;text-decoration:none}
 dialog.local35 button:disabled{opacity:.48}
 dialog.local35 button[aria-pressed=true],dialog.local35 button.primary35{background:#085f56;color:white;border-color:#085f56}
 dialog.local35 :is(input:not([type=checkbox]),textarea,select){min-width:0;max-width:100%;width:100%;border:1px solid var(--line,#c6d7d4);font:inherit;font-size:16px;padding:8px;border-radius:10px;min-height:43px}
 dialog.local35 :is(label,small){font-size:13px}
 dialog.local35 small{display:block;line-height:1.6}
 dialog.local35 .row35{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:7px 0}
 dialog.local35 .row35>*{flex:1;min-width:0}
 dialog.local35 .row35 button{padding-inline:4px}
 dialog.local35 .sub35{color:var(--sub,#466461)}
 dialog.local35 details{padding:10px 0;border-top:1px solid var(--line,#c6d7d4)}
 dialog.local35 summary{cursor:pointer;padding:6px 0;font-weight:650}
 dialog.local35 .hero35{border-radius:18px;background:#153535;color:white;padding:13px 14px;margin:0 0 10px;font-variant-numeric:tabular-nums}
 dialog.local35 .hero35 small{color:#cfe5e0}
 dialog.local35 .hero35 strong{font-size:23px;font-weight:780;line-height:1.3;letter-spacing:-.02em}
 dialog.local35 .hero35 em{font-weight:700;color:#d5f594;font-style:normal}
 dialog.local35 .full35{width:100%;margin:8px 0}
 dialog.local35 .notice35:not(:empty){padding:8px 10px;border-radius:10px;background:#fff0c2;color:#513413;font-size:14px}
 dialog.local35 :focus{scroll-margin-top:80px}
 @media(max-width:480px){dialog.local35{margin:auto auto 0;max-width:100vw;border-radius:20px 20px 0 0}}
 ${styles}</style><div class="head35"><b id="title${id}">${title}</b><button type="button" data-close35>閉じる</button></div><div class="main35"></div>`;
 const root=el.querySelector('.main35'),q=id=>root.querySelector('#'+id),close=()=>el.close();
 document.body.appendChild(el);el.showModal();el.querySelector('[data-close35]').onclick=close;
 window.addEventListener('hashchange',close);
 el.onclose=()=>{window.removeEventListener('hashchange',close);cleanup();el.remove()};
 el.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))close()});
 return {el,root,q,close};
}
const meal35=(()=>{
 const style=`
 #meal35 .plot35{display:grid;grid-template-columns:5em 1fr auto;align-items:center;gap:8px;margin:7px 0;font-size:12px}
 #meal35 .plot35>span{text-align:right}
 #meal35 .plot35>i{display:flex;height:8px;background:#ffffff35;border-radius:4px;overflow:hidden}
 #meal35 .plot35>i i{background:#79c5b9}
 #meal35 .plot35>i b{background:#d5f594}
 #meal35 .draftRow35{display:grid;grid-template-columns:minmax(0,1fr) 86px 40px;gap:6px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line)}
 #meal35 :is(.draftRow35,#choices35) small{font-size:12px}
 #meal35 .draftRow35 label{display:block;font-size:11px;text-align:right}
 #meal35 .draftRow35 input{padding:6px;text-align:right;font-variant-numeric:tabular-nums}
 #meal35 .draftRow35 button{padding:4px}
 #meal35 .suggest35{display:grid;gap:7px}
 #meal35 .suggest35 button{display:grid;width:100%;justify-content:stretch;text-align:left;gap:2px;padding:10px}
 #meal35 .suggest35 button small{font-weight:400}
 #meal35 .suggest35 button>b{display:flex;align-items:center;gap:5px;justify-content:space-between}
 #meal35 .suggest35 button>b>i{font-style:normal;white-space:nowrap}
 #meal35 #basket35{margin-bottom:8px}
 #meal35 .sum35{background:var(--panel);border-radius:12px;padding:8px 10px;margin:8px 0;font-size:13px}
 #meal35 .tab35{flex-wrap:nowrap}
 #meal35 .tab35 button{font-size:13px}
 #meal35 #m35Save{min-height:49px;font-size:16px}
 #meal35 .split35{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}
 #meal35 .split35 span{font-size:13px}
 #meal35 #choice35:empty{display:none}
 #meal35 #choice35{padding:8px 0}
 #meal35 #m35Pinbox{border:1px dashed var(--line);padding:8px;border-radius:12px}
 #meal35 #m35Msg{scroll-margin-top:75px}
 `;
 const num=x=>r1(x).toLocaleString('ja-JP'),display=(v,i)=>num(v)+(i?'g':'kcal');
 const total=xs=>sumOf(xs).map(r1),amount=x=>x[4].match(/^(\d+(?:\.\d+)?)(.*)$/);
 const scaled=(x,f)=>meal34.scale(x,f),join=xs=>xs.map(x=>x[3]+' '+x[4]).join('、');
 const item=x=>({x,value:amount(x)?.[1]||''});
 const clone=draft=>draft.map(x=>({x:x.x.slice(),value:x.value}));
 const readItem=({x,value})=>{
  const m=amount(x);if(!m)return x;
  if(!/^\d*(?:\.\d{1,3})?$/.test(value.normalize('NFKC').trim()))return null;
  const n=calcNum33(value),r=n/+m[1];
  return n>0&&r<=100?scaled(x,r):null;
 };
 const dayData=d=>foods().filter(x=>x[1]===d);
 const goal=d=>{const g=mpUnlocked()&&goalOn(d);return g?[g.k,g.p,g.f,g.c]:null};
 const signature=d=>JSON.stringify([dayData(d),goal(d)]);
 const summary=xs=>nutLine(total(xs));
 function link(d){
  return `<button type="button" class="btn" data-meal35 style="width:100%;margin-top:8px;display:flex;justify-content:space-between;gap:8px;border-radius:14px;padding:10px 12px;text-align:left;font-size:15px"><span>次の一食を組む<small style="display:block;font-size:12px;font-weight:500">${goal(d)?'いつもの食事で目標との差を試算':'食べる前に量と栄養を試算'}</small></span><span aria-hidden="true">＋</span></button>`;
 }
 // 記録済みの実際の組合せだけを比較し、食品の交差合成や不足分の自動補充をしない。
 function alternatives(history,remaining,slot,divide,priority,exclude){
  const groups=new Map(),seen=new Set(),out=[];
  for(const x of history){
   const id=x[1]+':'+x[2];if(!groups.has(id))groups.set(id,[]);
   groups.get(id).push(x);
  }
  for(const xs of groups.values()){
   if(xs.length>10||xs.some(x=>exclude.has(x[3])))continue;
   const key=xs.map(x=>x[3]).sort().join('\u0000');if(seen.has(key))continue;
   seen.add(key);
   let best=null;
   for(const ratio of [1,.75,.5,1.25]){
    const rows=xs.map(x=>scaled(x,ratio));if(rows.some(x=>!x))continue;
    const s=total(rows);if(!s[0])continue;
    const target=remaining.map(v=>Math.max(0,v)/divide);
    const loss=s.reduce((a,v,i)=>a+(remaining[i]!==null?(i===priority?4:i===0?1:.55)*Math.abs(v-target[i])/Math.max([120,8,6,15][i],target[i]):0),0);
    const score=loss+Math.abs(1-ratio)*.15+(xs[0][2]===slot?0:.1);
    if(!best||best.score>score)best={rows,score,ratio,s};
   }
   if(best)out.push(best);
  }
  return out.sort((a,b)=>a.score-b.score).slice(0,4);
 }
 function open(){
  const pane=localPane35('meal35','次の一食を組む',style);if(!pane)return;
  const {el,root,q,close}=pane,here=location.hash==='#food';
  const d=here?(NU.d||today()):today(),old=dayData(d),v0=total(old),g=goal(d),base=signature(d);
  const history=foods().filter(x=>x[1]<d&&x[1]>=d-60&&x[3]!==DAYSUM).slice().reverse();
  const remaining=g?.map((n,i)=>n>0?r1(n-v0[i]):null);
  let slot=here&&NU.slot>=0?NU.slot:slotNow(),plate=[],held=null,prev=null,fn=[],exclude=new Set(),confirmed='';
  const mode=remaining&&remaining[0]>0&&history.length?'plan':'pick';
  let tab=mode;
  const btn=(id,t)=>`<button type="button" id="${id}">${t}</button>`;
  root.innerHTML=`<div id="m35Day" class="hero35"></div>
   <div class="row35" id="m35Slot" role="group" aria-label="記録する時間帯">${SLOT.map((s,i)=>`<button type="button" data-mealslot35="${i}" aria-pressed="${slot===i}">${s}</button>`).join('')}</div>
   <div id="m35Msg" class="notice35" role="status"></div>
   <div id="basket35"></div>
   <div id="m35Actions" hidden>
    <div id="m35Current" class="sum35"></div>
    <div class="row35">${btn('m35Pin','案を控える')}${btn('m35Undo','1つ戻す')}${btn('m35Clear','空にする')}</div>
    <div id="m35Pinbox" hidden><b>控えた案</b><div id="m35Old"></div><div class="row35">${btn('m35Swap','案を入れ替える')}${btn('m35Drop','控えを消す')}</div></div>
    <button type="button" id="m35Save" class="full35 primary35">記録内容を確認</button>
   </div>
   <div class="row35 tab35"><button type="button" id="pick35">食品を選ぶ</button><button type="button" id="plan35">履歴から提案${mpUnlocked()?'':'（会員）'}</button></div>
   <div id="m35Manual">
    <input type="search" placeholder="食品名で検索　例 白米150g" aria-label="組み合わせる食品" id="m35Query" maxlength="48" autocomplete="off">
    <p class="sub35" id="m35SearchHint"></p>
   </div>
   <div id="m35Planner" hidden>
    <div class="row35"><label>残りの食事回数<select id="m35Count">${[1,2,3,4].map(n=>`<option value="${n}">${n}回</option>`).join('')}</select></label><label>比較の中心<select id="m35Focus"><option value="0">エネルギー</option><option value="1">たんぱく質</option><option value="2">脂質</option><option value="3">炭水化物</option></select></label></div>
    <div id="m35Aim" class="sum35"></div>
    <details><summary>今回は使わない食品</summary><div id="m35Avoid"></div><small>選んだ食品を含む過去の食事を候補から外します。アレルギーや原材料の判定はしません。</small></details>
   </div>
   <div id="choice35"></div><div class="suggest35" id="choices35"></div>
   <small class="sub35">記録を確定するまでは試算です。画面を閉じると控えた案を含め消えます。目標に合わせて食べ切る必要はありません。</small>`;
  const notice=t=>q('m35Msg').textContent=t;
  const taken=x=>x.map(readItem);
  function invalidate(){confirmed='';q('m35Save').textContent='記録内容を確認';notice('')}
  function render(){
   q('basket35').innerHTML=plate.map(({x,value},i)=>{
    const m=amount(x);
    return `<div class="draftRow35"><div><b>${esc(x[3])}</b><small class="sub35" data-cost35="${i}"></small></div>${m?`<label>${esc(m[2]||'量')}<input inputmode="decimal" data-weight35="${i}" aria-label="${esc(x[3])}の量" maxlength="9" value="${esc(value)}"></label>`:'<small>元の1品分</small>'}<button type="button" data-remove35="${i}" aria-label="${esc(x[3])}を外す">×</button></div>`;
   }).join('');
   update();
  }
  function update(){
   invalidate();
   const xs=taken(plate),ok=xs.every(Boolean),s=ok?total(xs):[0,0,0,0],after=s.map((v,i)=>r1(v+v0[i]));
   xs.forEach((x,i)=>{root.querySelector('[data-cost35="'+i+'"]').textContent=x?yen(x[5])+'kcal ・ P'+num(x[6])+'g':'入力を確認'});
   const meter=(label,i)=>{
    const t=g?.[i],n=after[i],cap=Math.max(t,n,1),label2=t?display(Math.abs(t-n),i)+(n>t?'超':'残り'):display(n,i);
    return `<div class="plot35"><b>${label}</b><i><i style="width:${100*v0[i]/cap}%"></i><b style="width:${100*s[i]/cap}%"></b></i><span>${t?(n===t?'目標と同じ':n>t?display(n-t,i)+'超':'残り '+display(t-n,i)):label2}</span></div>`;
   };
   q('m35Day').innerHTML=`<small>${isoOf(d)} ・ ${plate.length?'追加後の1日合計':'記録した合計'}</small><div class="split35"><strong>${yen(after[0])} kcal</strong>${g?'<span>目標 '+yen(g[0])+' kcal</span>':''}</div>${g?['カロリー','たんぱく質','脂質','炭水化物'].map(meter).join(''):'<small>P '+num(after[1])+'g　F '+num(after[2])+'g　C '+num(after[3])+'g</small>'}${plate.length?`<small>記録済 ${yen(v0[0])}　<em>今回 ＋${yen(s[0])} kcal</em></small>`:''}`;
   q('m35Actions').hidden=!(plate.length||held||prev);
   q('m35Current').textContent=ok?(plate.length?'この一食　'+summary(xs):'食品を追加するか案を戻してください。'):'量に0より大きい数値を入れてください。';
   q('m35Pin').disabled=q('m35Save').disabled=!ok||!plate.length;q('m35Clear').disabled=!plate.length;q('m35Undo').disabled=!prev;
   q('m35Pinbox').hidden=!held;
   if(held){
    const h=total(taken(held)),difference=s.map((v,i)=>{const delta=r1(v-h[i]);return (delta>0?'+':'')+display(delta,i)});
    q('m35Old').innerHTML=`<small>${esc(join(taken(held)))}<br>${nutLine(h)}</small>${plate.length&&ok?'<small>いまの案との差　'+difference[0]+'　P '+difference[1]+'　F '+difference[2]+'　C '+difference[3]+'</small>':''}`;
   }
  }
  function fill(xs){
   if(xs.length>12){notice('一度に試せるのは12品です。');return}
   prev=clone(plate);plate=xs;render();
   el.scrollTop=0;
  }
  function choices(){
   const manual=tab==='pick',ready=!manual&&mpUnlocked()&&remaining&&remaining[0]>0&&history.length;
   q('m35Manual').hidden=!manual;q('m35Planner').hidden=!ready;
   q('pick35').setAttribute('aria-pressed',String(manual));q('plan35').setAttribute('aria-pressed',String(!manual));
   q('choice35').innerHTML='';fn=[];
   if(manual){
    const input=q('m35Query').value.trim();
    if(input){
     const a=foodParse(input);
     fn=foodFind(a.q).slice(0,12).map(f=>{
      const g=gramsOf(f,a);if(!(g>0)||a.g&&f.cnt)return null;
      const x=['',d,slot,f.n,amtText(f,g),...nutOf(f,g).map(r1)];
      return meal34.valid(x.slice(5))&&Number.parseFloat(x[4])>0?x:null;
     }).filter(Boolean);
     q('m35SearchHint').textContent=fn.length?'タップで案に追加します。':'食品名と量を確認してください。';
    }else{
     const seen=new Set();
     for(const x of [...old,...history]){
      const id=x[3]+'|'+x[4];if(x[3]!==DAYSUM&&!seen.has(id)&&fn.length<8){seen.add(id);fn.push(x)}
     }
     if(!fn.length)fn=FOODX.slice(0,5).map(f=>{const g=f.por[0][1];return ['',d,slot,f.n,amtText(f,g),...nutOf(f,g).map(r1)]});
     q('m35SearchHint').textContent=seen.size?'最近の食品 ・ タップで追加':'食品の例 ・ タップで追加';
    }
    q('choices35').innerHTML=fn.map((x,i)=>`<button type="button" data-pick35="${i}"><b>${esc(x[3])}<i>＋ ${esc(x[4])}</i></b><small>${nutLine(x.slice(5))}</small></button>`).join('');
    return;
   }
   if(!ready){
    q('choices35').innerHTML=!mpUnlocked()?'<p>目標との差から組み合わせを探すのは会員機能です。食品を選んで行う試算は無料で使えます。</p><a class="jump35" href="#eatgoal">目標設定・会員案内</a>':!g?'<p>1日の目標が未設定です。先に目標を設定するか「食品を選ぶ」から試算してください。</p><a class="jump35" href="#eatgoal">目標設定</a>':remaining[0]<=0?'<p>記録した量がカロリー目標に届いているため、目標との差による提案はありません。必要に応じて「食品を選ぶ」で試算できます。</p>':'<p>選択日の前60日間に食事の記録がありません。まずは食品を選んで試算できます。</p>';
    return;
   }
   const count=+q('m35Count').value,focus=+q('m35Focus').value;
   q('m35Aim').textContent='残りを'+count+'回で分けた目安　'+['','P ','F ','C '].flatMap((l,i)=>remaining[i]===null?[]:[l+display(Math.max(0,remaining[i])/count,i)]).join(' ・ ');
   fn=alternatives(history,remaining,slot,count,focus,exclude);
   q('choice35').innerHTML='<small>過去60日の食事を0.5〜1.25倍で試算。選択項目の差を重視し、普段の量と時間帯も考慮。選ぶと今の案を置き換えます。</small>';
   q('choices35').innerHTML=fn.map(({rows,s,ratio},i)=>`<button type="button" data-pick35="${i}"><b>${dstr(rows[0][1])}・${SLOT[rows[0][2]]} ×${ratio}<i>${yen(s[0])} kcal</i></b><span>${esc(join(rows))}</span><small>P ${num(s[1])}g　F ${num(s[2])}g　C ${num(s[3])}g</small></button>`).join('')||'<p>条件に合う食事がありません。使わない食品を見直すか、食品を選んでください。</p>';
  }
  q('m35Avoid').innerHTML=[...new Set(history.map(x=>x[3]))].map(n=>`<label style="display:block;padding:6px 2px"><input type="checkbox" value="${esc(n)}"> ${esc(n)}</label>`).join('');
  q('m35Avoid').onchange=e=>{const v=e.target.value;if(e.target.checked)exclude.add(v);else exclude.delete(v);choices()};
  q('m35Count').onchange=q('m35Focus').onchange=q('m35Query').oninput=choices;
  q('pick35').onclick=()=>{tab='pick';choices()};
  q('plan35').onclick=()=>{tab='plan';choices()};
  q('basket35').oninput=e=>{const a=plate[+e.target.dataset.weight35];if(a){a.value=e.target.value;update()}};
  q('m35Slot').onclick=e=>{
   const a=e.target.closest('[data-mealslot35]');if(!a)return;slot=+a.dataset.mealslot35;
   q('m35Slot').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===a)));invalidate();choices();
  };
  q('choices35').onclick=e=>{
   const b=e.target.closest('[data-pick35]');if(!b)return;const x=fn[+b.dataset.pick35];
   if(tab==='pick')fill([...plate,item(x)]);
   else if(mpUnlocked())fill(x.rows.map(item));
   else choices();
  };
  q('basket35').onclick=e=>{const b=e.target.closest('[data-remove35]');if(b)fill(plate.filter((_,i)=>i!==+b.dataset.remove35))};
  q('m35Pin').onclick=()=>{held=clone(plate);update();notice('この案を控えました。別の案にすると差が出ます。')};
  q('m35Drop').onclick=()=>{held=null;update()};
  q('m35Swap').onclick=()=>{if(!held)return;const temp=clone(held);held=plate.length&&taken(plate).every(Boolean)?clone(plate):null;fill(temp)};
  q('m35Clear').onclick=()=>fill([]);
  q('m35Undo').onclick=()=>{if(prev){plate=prev;prev=null;render()}};
  q('m35Save').onclick=()=>{
   const xs=taken(plate);
   if(!xs.length||!xs.every(Boolean))return;
   if(base!==signature(d)){notice('記録や会員状態が変わりました。画面を開き直してください。');return}
   if(old.some(x=>x[3]===DAYSUM)){notice('合計だけの記録がある日には追記できません。');return}
   const sig=JSON.stringify([slot,xs]);
   const dup=xs.some((x,i)=>old.some(y=>y[2]===slot&&y[3]===x[3])||xs.some((y,j)=>i!==j&&x[3]===y[3]));
   if(confirmed!==sig){
    confirmed=sig;notice(isoOf(d)+'の'+SLOT[slot]+'に'+xs.length+'品。'+(dup?'同名の食品があります。':'')+'食べた分だけ記録してください。');
    q('m35Save').textContent='食べた '+yen(total(xs)[0])+' kcal を記録';q('m35Msg').scrollIntoView({block:'center'});return;
   }
   const oldDay=NU.d,oldSlot=NU.slot;NU.d=d===today()?0:d;NU.slot=slot;
   if(!putFood(xs.map(x=>[x[3],x[4],x.slice(5)]))){NU.d=oldDay;NU.slot=oldSlot;notice(NOSAVE);return}
   q('m35Save').disabled=true;
   if(here){redoBody();close();$('nuHits')?.scrollIntoView({block:'center'})}
   else root.innerHTML=`<div class="hero35"><strong>${SLOT[slot]}に${xs.length}品を記録</strong><p>${summary(xs)}</p></div><a class="jump35" href="#food">食事記録を確認する</a>`;
  };
  render();choices();
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-meal35]'))open()});
 return {link,open};
})();

const brief38=(()=>{
 const style=`#brief38 .main35{font-variant-numeric:tabular-nums}
#brief38 .b38nav{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;gap:6px;margin:0 0 6px}
#brief38 .b38nav button{min-height:46px;font-size:19px}
#brief38 .b38nav input{padding:6px 5px;box-sizing:border-box;width:100%;text-align:center}
#brief38 .b38grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0}
#brief38 .b38grid label{font-weight:700;padding:3px 0}
#brief38 .b38grid select{font-size:16px;padding:7px 4px}
#brief38 .b38hero{border-radius:18px;background:linear-gradient(140deg,#102e37,#175250);color:#edfff9;padding:13px 12px;margin:5px 0 9px}
#brief38 .b38hero small{color:#d0e7e4;font-weight:600;font-size:12px}
#brief38 .b38hero b{font-size:15px}
#brief38 .b38series{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:5px;margin:9px 0 3px}
#brief38 .b38series div:last-child{text-align:right}
#brief38 .b38series strong{color:#f2fffb;font-size:clamp(21px,6.4vw,29px);line-height:1.2;letter-spacing:-.03em;display:block}
#brief38 .b38series div:last-child strong{color:#d5fa92}
#brief38 .b38series strong span{font-size:14px;letter-spacing:0}
#brief38 .b38series em{font-size:20px;color:#c2dece;font-style:normal}
#brief38 .b38hero svg{display:block;width:100%;height:auto;margin:2px 0 4px}
#brief38 .b38hero .line38{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px}
#brief38 .b38hero .badge38{font-size:14px;color:#dcffaa;background:#0c242a88;border-radius:10px;padding:4px 8px;line-height:1.5}
#brief38 .b38hero button{background:#f2fffe1a;border:1px solid #cdfce642;color:#edfff9;width:100%;margin-top:6px}
#brief38 .b38hero input[type=range]{width:100%;padding:0;margin:0;min-height:32px;accent-color:#dcffa4;border:0}
#brief38 .b38hero .b38dot{display:inline-block;background:#dbffd6;width:7px;height:7px;border-radius:50%;margin-right:3px}
#brief38 .b38table{margin:7px 0;padding:5px 0}
#brief38 .b38table>div{display:grid;align-items:center;grid-template-columns:1.25fr repeat(3,minmax(0,1fr));gap:4px;border-bottom:1px solid #dde8e6;padding:8px 1px;font-size:13px}
#brief38 .b38table>div>span{text-align:right}
#brief38 .b38table>div>span:last-child{font-weight:750;color:#145851}
#brief38 .b38table small{font-size:11px;line-height:1.35;color:#54726e}
#brief38 .b38table>div:first-child{font-size:12px;color:#416762}
#brief38 .b38card{border-radius:14px;background:#edf5f1;color:#133f3b;padding:10px 12px;margin:8px 0}
#brief38 .b38card strong{font-size:17px}
#brief38 .b38card button{width:100%;min-height:42px;margin:8px 0 0;background:#fff}
#brief38 .b38card .primary35{background:#0f6256}
#brief38 .b38legend{display:flex;align-items:center;justify-content:space-between;gap:4px;flex-wrap:wrap;margin:6px 0}
#brief38 .b38legend span{color:#2e5a53;font-size:13px;flex:1}
#brief38 .b38legend button{padding:5px 8px;min-height:38px}
#brief38 .b38call{border-left:3px solid #80b7ad;padding:2px 9px;font-size:13px;margin:8px 0 12px;color:#235b52}
#brief38 .b38periods{font-size:12px;display:grid;grid-template-columns:1fr 1fr;gap:7px}
#brief38 .b38periods label{font-size:13px}
#brief38 .b38date{padding:6px 2px}
#brief38 .b38input{display:grid;grid-template-columns:minmax(0,1fr) 75px;align-items:center;gap:5px}
#brief38 .b38week{font-weight:700;font-size:14px;padding:4px 0}
#brief38 .b38weak{font-size:15px;display:flex;gap:6px;justify-content:space-between;border-top:1px solid #cce0dc;padding:8px 0;line-height:1.45}
#brief38 .b38weak span{white-space:nowrap}
#brief38 label,#brief38 .row35>*{min-width:0}
#brief38 .row35{flex-wrap:nowrap}
#brief38 button[data-action38]{touch-action:manipulation}
#brief38 [role=status]:not(:empty){background:#fff1ce;color:#74370d;padding:9px;border-radius:12px;margin:7px 0}
@media(max-width:342px){#brief38 .main35{padding-inline:9px}#brief38 .b38hero{padding-inline:10px}#brief38 .b38table>div{font-size:12px}}
`;
 const minDay38=10957;
 const num=x=>Number(x.toFixed(2)).toLocaleString("ja-JP",{maximumFractionDigits:2});
 const delta=(a,b)=>{if(!Number.isFinite(a)||!Number.isFinite(b))return "—";const v=+(a-b).toFixed(2);return (v>0?"＋":v<0?"−":"")+num(Math.abs(v))};
 const md=d=>isoOf(d).slice(5).replace("-","/");
 const range=(d,n)=>n===1?isoOf(d):md(d-n+1)+"〜"+md(d);
 const relative=(d,g)=>g==null?"":d===g?"大会当日":d>g?"大会"+(d-g)+"日後":"大会"+(g-d)+"日前";
 const days=(d,n)=>Array.from({length:n},(_,i)=>d-n+1+i);
 const within38=(rows,d,n)=>rows?.filter(x=>x.d<=d&&x.d>d-n)||[];
 const count=(v,n)=>v+" / "+n+"日";
 const metric38=[["kg","体重","kg"],["fat","体脂肪率","%"],["waist","ウエスト","cm"],["chest","胸囲","cm"],["thigh","太もも","cm"]];
 function mean(vs,median=false){
  const xs=vs.filter(Number.isFinite).sort((a,b)=>a-b);
  if(!xs.length)return null;
  if(!median)return xs.reduce((s,x)=>s+x,0)/xs.length;
  return (xs[Math.floor(xs.length/2)]+xs[Math.floor((xs.length-1)/2)])/2;
 }
 function hook(){
  if(!mpUnlocked())return "";
  const event=stage31.chosen(),info=event?relative(today(),dayOf(event.date)):"体重・採寸・練習";
  return `<button type="button" data-brief38 style="-webkit-tap-highlight-color:transparent;touch-action:manipulation;background:#143e40;color:#f2fffc;border:0;border-radius:16px;padding:12px 14px;display:flex;align-items:center;text-align:left;gap:10px;width:100%;justify-content:space-between;line-height:1.4;margin-top:6px">
  <svg width="45" height="43" viewBox="0 0 48 44" fill="none" aria-hidden="true"><path d="M2 32L13 25L24 32L35 12L46 8" stroke="#dbfd96" stroke-width="3" stroke-linejoin="round"/><path d="M2 18L13 14L24 22L35 17L46 26" stroke="#91dcd4" stroke-width="2.5" stroke-dasharray="5 3"/><circle r="4" cx="35" cy="12" fill="#dbfd96"/></svg>
  <span style="flex:1"><b style="font-size:17px">週ごとに比べる</b><small style="display:block;color:#dbf6ee">${info} ・ 日付を選んで比較</small></span><b style="font-size:22px;color:#dfff9e">›</b></button>`;
 }
 function refresh(){document.querySelectorAll("[data-brief38]").forEach(el=>el.outerHTML=hook())}
 const button=(cmd,label,cls="",atts="")=>`<button type="button" data-action38="${cmd}" class="${cls}" ${atts}>${label}</button>`;
 const choices=(opts,val)=>opts.map(([v,n])=>`<option value="${v}" ${String(v)===String(val)?"selected":""}>${esc(n)}</option>`).join("");
 function compareTable(lines,last="差"){
  return `<div class="b38table"><div><b>項目</b><span>比較先</span><span>選択中</span><span>${last}</span></div>${lines.map(([title,b,a,unit,d])=>`<div><b>${title}<small>${unit||""}</small></b><span>${b??"—"}</span><span>${a??"—"}</span><span>${d??delta(a,b)}</span></div>`).join("")}</div>`;
 }
 function chart(a,b,i){
  const raw=[...a,...b].filter(Number.isFinite);
  if(!raw.length||a.length<2)return "";
  const lo=Math.min(...raw),hi=Math.max(...raw),min=lo===hi?lo-1:lo,max=hi===lo?hi+1:hi;
  const px=j=>44+242*j/(a.length-1),py=v=>13+66*(max-v)/(max-min);
  const trace=(xs,dash,color)=>xs.map((v,j)=>v===null?"":`<g>${j&&xs[j-1]!==null?`<line x1="${px(j-1)}" y1="${py(xs[j-1])}" x2="${px(j)}" y2="${py(v)}" stroke="${color}" stroke-width="2" ${dash?'stroke-dasharray="4 3"':""}/>`:""}<circle cx="${px(j)}" cy="${py(v)}" r="${dash?4:2.8}" stroke="${color}" fill="${dash?"#174745":color}"/></g>`).join("");
  return `<svg viewBox="0 0 296 94" role="img" aria-label="選択期間は黄緑の点、比較先は水色の丸。未記録の日は線をつなぎません。">
   ${[min,max].map(v=>`<text x="0" y="${py(v)+4}" font-size="11" fill="#d7f5f2">${num(v)}</text><line x1="40" y1="${py(v)}" x2="290" y2="${py(v)}" stroke="#ffffff31"/>`).join("")}
   <line id="b38cursor" x1="${px(i)}" x2="${px(i)}" y1="3" y2="89" stroke="#ffffffa5" stroke-width="1"/>
   ${trace(b,true,"#86d9fa")}${trace(a,false,"#dafa8e")}</svg>`;
 }
 function weakList(sessions){
  const group=new Map();
  for(const x of sessions)for(const w of new Set(x.weak.map(t=>t.trim())))group.set(w,(group.get(w)||0)+1);
  return [...group].sort((a,b)=>b[1]-a[1]).slice(0,5);
 }
 function open(){
  if(!mpUnlocked())return;
  const pane=localPane35("brief38","体とステージの振り返り",style);
  if(!pane)return;
  const {root,q,el,close}=pane;
  const today38=today(),events=stage31.events38(),target=events.find(x=>x.active),P=prepOf();
  const goal=target?dayOf(target.date):P?.d;
  const pose=pose35.periods38(),scan=composition32.periods38(),weights=new Map(bodies()),fats=new Map(vitals().filter(x=>x[1]).map(x=>[x[0],x[1]]));
  const tape=new Map((pose?.tape||[]).map(x=>[x.d,x]));
  const workout=[...logs().filter(isWork),...hyLogs()];
  const progress=stage31.progress();
  const gate=()=>{if(mpUnlocked())return true;root.innerHTML=mpOffer("body");return false};
  const latest=Math.max(0,...[...weights.keys(),...fats.keys(),...[...tape].filter(([,x])=>[x.waist,x.chest,x.thigh].some(Number.isFinite)).map(([d])=>d)].filter(d=>d<=today38));
  let end=today38,n=7,back=end-n,metric=0,med=false,time=0,baseEvent=null,weak=[];
  const pair=(a,b)=>[within38(a,end,n),within38(a,back,n)].map(xs=>b(xs));
  const val=(d,k)=>k==="kg"?weights.get(d)??null:k==="fat"?fats.get(d)??null:time&&tape.get(d)?.when!==time?null:tape.get(d)?.[k]??null;
  const date=day=>isoOf(day);
  const dateInput=(id,day,until,label)=>`<input type="date" id="b38${id}" aria-label="${label}" value="${date(day)}" min="${date(minDay38)}" max="${date(until)}">`;
  function message(s){q("b38Status").textContent=s}
  function figure(){
   const [k,title,unit]=metric38[metric],values=d=>days(d,n).map(m=>val(m,k));
   const a=values(end),b=values(back),na=a.filter(Number.isFinite).length,nb=b.filter(Number.isFinite).length;
   const av=mean(a,med),bv=mean(b,med),valid=n===1?na&&nb:na>=3&&nb>=3;
   const label=metric>=2?"チェックイン":metric===0?"日々の体重":"日々の体脂肪率";
   const stat=(v,size,d)=>`<div><small>${d===end?"選択中":"比較先"}${n>1&&isoOf(end).slice(0,4)!==isoOf(back).slice(0,4)?" "+isoOf(d).slice(0,4)+"年":""}</small><small>${range(d,n)}</small><strong>${v===null?"—":num(v)+`<span> ${unit}</span>`}</strong><small>${count(size,n)}</small></div>`;
   const dUnit=k==="fat"?"ポイント":unit;
   const kind=n===1?"指定日":med?"中央値":"平均";
   const diff=valid?delta(av,bv)+" "+dUnit:n===1?"比較なし":"両期間に3日以上で差を表示";
   const note=n===1?"指定日に記録がないときは「—」。":metric>=2?"採寸の位置・左右を揃えて比較してください。":"記録のある日だけを集計。空白は未記録です。";
   const plot=chart(a,b,n-1);
   const hasFocus=na||nb;
   q("b38Graph").innerHTML=`<div class="b38hero"><div class="line38"><b>${title} ・ ${kind}</b><span class="badge38" id="b38Diff">${diff}</span></div>
     <div class="b38series">${stat(bv,nb,back)}<em>→</em>${stat(av,na,end)}</div>
     ${plot?`${plot}<div class="line38"><small style="color:#9de6ff">○ 比較先</small><small style="color:#d5fc97">● 選択中</small></div>
       <input type="range" min="0" max="${n-1}" value="${n-1}" aria-label="日ごとの測定を比べる" id="b38Scrub">
       <div id="b38Tip" class="line38" aria-live="polite"></div>`:""}
     ${!hasFocus?`<small>${label}に数値がありません。比較期間や項目を変えてください。</small>`:""}
    </div><small class="sub35">${note} ${metric===1?"差は％ポイント。":""}差は丸める前の値で計算。体組成計の別記録は混ぜません。</small>`;
   function point(){
    if(!gate())return;
    const i=+q('b38Scrub').value,x=44+242*i/(n-1);
    for(const key of ["x1","x2"])q("b38cursor").setAttribute(key,x);
    const side=(d,xs)=>`<small>${md(d-n+1+i)}　${xs[i]===null?"—":num(xs[i])+unit}</small>`;
    q("b38Tip").innerHTML=side(back,b)+side(end,a);
   }
   if(q("b38Scrub")){q("b38Scrub").oninput=point;point()}
  }
  function records(){
   const actions=(d,k)=>button("review-"+d,md(d)+" を開く"+(k?" ›":""),"");
   const [k,title,unit]=metric38[metric];
   const rows=days(end,n).reverse().map(day=>{
    const other=back-(end-day),a=val(day,k),b=val(other,k);
    return [`${md(day)}<small>比較 ${md(other)}</small>`,b,a,unit,delta(a,b)];
   });
   q("b38Records").innerHTML=`<summary>日別の数字 ・ ${title}</summary><small>上の日付が選択中の期間、下が比較先。未記録は「—」。</small>${compareTable(rows,metric===1?"差 pt":"差")}<small>${isoOf(back-n+1)} 〜 ${isoOf(back)} と ${isoOf(end-n+1)} 〜 ${isoOf(end)}</small>`;
   const am=within38(scan,end,n),bm=within38(scan,back,n);
   const x=am[0],y=x&&bm.find(z=>x.source===z.source&&x.time&&x.time===z.time&&x.state&&x.state!==4&&x.state===z.state);
   const scanInfo=!scan?"記録の形式を確認できませんでした。":!x?"選択中の期間に測定がありません。":!y?"比較先に同じ条件での測定がありません。":"機器区分・時間帯・食事や運動の条件が一致した測定日を比較。";
   q("b38Scan").innerHTML=`<summary>体組成計 ・ ${y?"同じ条件で比較":"記録を確認"}</summary>
   <small>${scanInfo}</small>${x?`<b>${y?isoOf(y.d)+" → ":""}${isoOf(x.d)}</b><small>${esc(x.condition)}</small>`:""}
   ${x?compareTable([["体重","w","kg"],["骨格筋量","m","kg"],["体脂肪率","f","%・差pt"],["体水分量","a","L"]].map(([l,key,unit])=>[l,y?.[key],x[key],unit])):""}
   <small>選択中の最後の測定と、比較先で条件を満たす最後の測定です。個別の機器の一致までは確認できません。</small>
   ${button("composition","体組成の記録へ","full35")}`;
   const [a,b]=pair(workout,xs=>new Set(xs.map(r=>r.d)).size);
   const [pa,pb]=pair(pose?.sessions,xs=>xs);
   const sessions=pose?.sessions;
   const [ca,cb]=pair(pose?.tape,xs=>xs.length);
   const lines=[["練習日",b,a,"日"]];
   const secs=xs=>Math.round(xs.reduce((s,r)=>s+r.elapsed,0)/60*10)/10;
   if(sessions)lines.push(["ポーズ練習",pb.length,pa.length,"件"],["所要時間",secs(pb),secs(pa),"分"]);
   if(pose?.tape)lines.push(["体チェック",cb,ca,"日"]);
   weak=weakList(pa);
   q("b38Pose").innerHTML=`<summary>練習・ポーズの課題 ${weak.length?"・ "+weak.length+"種":""}</summary>
    ${compareTable(lines)}
    <small>筋トレ・水泳・HYROXが同じ日に重なる場合も練習日は1日。ポージングは別集計です。所要時間には準備と切替を含めます。</small>
    ${!sessions||!pose?.tape?"<p>読み取れない記録は集計から外しました。</p>":""}
    ${weak.length?`<div class="b38card"><b>もう一度やりたいポーズ</b><small>選択中の期間に自分で課題にした回数。多い順に最大5種。</small>
      ${weak.map(([w,c])=>`<div class="b38weak">${esc(w)}<span>${c}回</span></div>`).join("")}
      ${button("weak","この順番で練習を準備","primary35")}</div>`:button("pose","ポーズの練習へ","full35")}
    <div class="row35">${actions(back,false)}${actions(end,true)}</div><small>それぞれの最終日の運動を開きます。</small>`;
  }
  const eventInfo=()=>{
   if(!goal)return '<div class="b38call">大会を決めると日付を基準に比較できます。</div>';
   const prior=baseEvent?relative(back,dayOf(baseEvent.date)):"";
   return `<div class="b38call">${esc(target?.n||"食事計画の大会")} ｜ ${isoOf(goal)}<br><b>選択日　${relative(end,goal)}</b>${prior?`<br>比較先　${esc(baseEvent.n)} ・ ${prior}`:""}</div>`;
  };
  function checkIn(){
   const stage=target?`<div class="b38card"><b>今日の準備　${progress?.done||0} / ${progress?.total||5}</b><small>${relative(today38,goal)} ・ ${target.date}</small><strong>${goal<today38?"当日の記録を振り返る":esc(target.task||"チェック済み")}</strong>
   ${target.deadline?`<small>申込締切 ${target.deadline} （${dayOf(target.deadline)<today38?"日付経過・要確認":dayOf(target.deadline)===today38?"本日":"あと"+(dayOf(target.deadline)-today38)+"日"}）</small>`:""}
   ${P&&P.d!==goal?`<small>食事計画は ${isoOf(P.d)} のままです。</small>`:""}
   ${button("stage","大会・準備を確認")}</div>`:button("stage","大会を選ぶ","full35");
   return `${stage}<div class="row35">${button("check","選択日の採寸")}${button("pose","ポージング")}</div>`;
  }
  function render(){
   if(!gate())return;
   const earlier=events.map((x,i)=>[i,x,dayOf(x.date)+(end-goal)]).filter(([,x,b])=>dayOf(x.date)<today38&&b<=end-n&&b>=minDay38+n-1);
   const marks=goal?[0,7,14,28,56,84].filter(o=>goal-o<=today38&&goal-o>=minDay38+n*2-1):[];

   root.innerHTML=`${eventInfo()}
    <div class="row35">${[1,7,14,28].map(v=>button("size-"+v,v===1?"1日ずつ":v+"日","","aria-pressed="+(v===n))).join("")}</div>
    <small class="sub35">選択期間の最終日</small><div class="b38nav">${button("back","‹","","aria-label=前の期間 "+(end-n<minDay38+2*n-1?"disabled":""))}
    ${dateInput("End",end,today38,"選択期間の最終日")}${button("next","›","","aria-label=次の期間 "+(end===today38?"disabled":""))}</div>
    <div class="b38grid"><select id="b38Metric" aria-label="数値を選択">${choices(metric38.map(([,l],i)=>[i,l]),metric)}</select>
     ${n===1?button("today","今日へ"):`<select id="b38Kind" aria-label="集計方法">${choices([[0,"平均"],[1,"中央値"]],+med)}</select>`}
    </div>
    ${metric>=2?`<label>採寸の時間帯<select id="b38When">${choices(["すべて","朝","昼","夕方","夜"].map((w,i)=>[i,w]),time)}</select></label>`:""}
    <div id="b38Status" role="status"></div>
    <div id="b38Graph"></div>
    <details id="b38Options"><summary>比較先を変える${earlier.length?" ・ 過去の大会":""}</summary>
     <label>比較先の最終日${dateInput("Back",back,end-n,"比較先の最終日")}</label>
     <small>期間が重ならないように同じ長さの2期間を比べます。</small>
     <div class="row35">${button("reset","直前の期間")}${button("today","今日まで")}${latest?button("last","最新記録へ"):""}</div>
     ${marks.length?`<b>目標の大会を基準に移動</b><div class="row35">${marks.map(o=>button("milestone-"+o,o?o/7+"週前":"当日")).join("")}</div>`:""}
     ${earlier.length?`<label>同じ時期にそろえる<select id="b38Earlier">${choices([["","過去の大会を選ぶ"],...earlier.map(([ix,x])=>[ix,x.date+"　"+x.n])],events.indexOf(baseEvent)<0?"":events.indexOf(baseEvent))}</select></label>
       <small>目標の大会と同じ残り日数・経過日数の最終日にそろえます。大会の目標設定や食事計画は変えません。</small>`:""}
     <small>平均は合計÷記録日数。中央値は並べた中央の値（偶数なら中央2つの平均）。差は丸める前に計算します。</small></details>
     <details id="b38Records"></details><details id="b38Scan"></details><details id="b38Pose"></details>
     ${checkIn()}`;
   figure();records();
   el.scrollTop=0;
  }
  function change(day,size=n,other=day-size,event=null){
   if(!Number.isInteger(day)||!Number.isInteger(other)||day>today38||other<minDay38+size-1||other>day-size){
    message("未来日や重なる期間は選べません。2000年以降の2期間を指定してください。");
    q("b38End").value=date(end);q("b38Back").value=date(back);return;
   }
   end=day;n=size;back=other;baseEvent=event;render();
  }
  root.onchange=ev=>{
   if(!gate())return;
   const {id,value}=ev.target;
   if(id==="b38Metric"){metric=+value;render()}
   if(id==="b38Kind"){med=value==="1";render()}
   if(id==="b38End")change(dayOf(value));
   if(id==="b38Back")change(end,n,dayOf(value));
   if(id==="b38When"){time=+value;render()}
   if(id==="b38Earlier"){
    if(value==="")return change(end);
    const e=events[+value];if(e)change(end,n,dayOf(e.date)+end-goal,e);
   }
  };
  function openOther(cmd,d){
   close();
   if(["weak","check","pose"].includes(cmd))return pose35.open(cmd==="check"?"check":"pose",end,cmd==="weak"?weak.map(z=>z[0]):null);
   const b=document.createElement("button");b.type="button";b.dataset.tools=cmd==="review"?"day32":cmd;
   if(cmd==="review")b.dataset.d32=d;
   document.body.appendChild(b);b.click();b.remove();
  }
  root.onclick=ev=>{
   const a=ev.target.closest("[data-action38]");if(!a||!gate())return;
   const [cmd,arg]=a.dataset.action38.split("-");
   if(cmd==="back")change(end-n);
   else if(cmd==="next")change(Math.min(today38,end+n));
   else if(cmd==="today")change(today38);
   else if(cmd==="reset")change(end);
   else if(cmd==="last")change(latest);
   else if(cmd==="size")change(end,+arg);
   else if(cmd==="milestone")change(goal-arg);
   else if(["weak","pose","check","stage","review","composition"].includes(cmd))openOther(cmd,+arg);
  };
  render();
 }
 document.addEventListener('click',ev=>{if(ev.target.closest('[data-brief38]'))open()});
 return {open,hook,refresh};
})();

// 左右の周囲長。日々の測定、サイズ・写真、チェックインとは別に扱い、既存の片側の値を推測しない。
window.tape61=(()=>{
 const key='mp-tape61-v1',parts=['上腕','前腕','太もも','ふくらはぎ'],contexts=['朝','昼','夕方','夜','指定なし'],poses=['立つ・自然に','立つ・力を入れる','座る','その他'];
 const anchors=['肩 〜 肘','肘 〜 手首','脚の付け根 〜 膝','膝 〜 足首'];
 const raw=()=>{try{return localStorage.getItem(key)}catch{return undefined}};
 const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const sane=a=>Array.isArray(a)&&a.length<=6000&&a.every(x=>x&&int(x.d,18000,40000)&&int(x.k,0,3)&&int(x.p,0,3)&&int(x.w,0,4)&&int(x.h,1,9)&&typeof x.m==='string'&&x.m.length<=48&&
  [x.l,x.r].every(s=>Array.isArray(s)&&s.length<=3&&s.every(v=>int(v,1,3000)))&&x.l.length+x.r.length)&&new Set(a.map(x=>x.d+':'+x.k)).size===a.length;
 function read(s){
  if(s===null)return [];
  try{const a=JSON.parse(s);return sane(a)?a:null}catch{return null}
 }
 const usable=()=>mpUnlocked()&&!!$('body49')&&location.hash==='#body';
 const signature=x=>JSON.stringify([x.k,x.p,x.w,x.h,x.m.normalize('NFKC').trim().replace(/\s+/g,' ')]);
 const match=(x,y)=>signature(x)===signature(y);
 const mid=s=>{
  if(!s.length)return null;
  const v=s.slice().sort((a,b)=>a-b);
  return v.length===2?(v[0]+v[1])/2:v[Math.floor(v.length/2)];
 };
 const delta=(r,l)=>r!=null&&l!=null?r-l:null;
 const values=x=>{const l=mid(x.l),r=mid(x.r);return [l,r,delta(r,l)]};
 const fmt=(v,sign=false)=>v==null?'—':(sign?(v>0?'＋':v<0?'−':'±'):'')+(Math.abs(v)/10).toFixed(Number.isInteger(v)?1:2);
 const brief=x=>poses[x.p]+' ・ '+contexts[x.w]+' ・ 位置 '+x.h+(x.m?' ・ '+x.m:'');
 const b=(k,t,c='',attr='')=>`<button type="button" data-t61="${k}" class="${c}" ${attr}>${esc(t)}</button>`;
 const off=x=>x?'disabled':'';
 const options=(list,v)=>list.map(([n,t])=>`<option value="${n}"${n===v?' selected':''}>${esc(t)}</option>`).join('');
 const select=(k,t,a,v)=>`<label>${t}<select id="t61${k}">${options(a.map((s,i)=>[i,s]),v)}</select></label>`;
 const entry=()=>mpUnlocked()?'<button type="button" id="t61Entry"><span>左右の採寸</span><small>腕・脚を比べる　›</small></button>':'';
 function guide(k,h){
  const edge=[[35,61,20,105],[20,105,11,147],[50,139,47,204],[47,204,44,266]][k],t=h/10;
  const [x,y,u,v]=edge,X=x+(u-x)*t,Y=y+(v-y)*t;
  const mirror=`<path d="M35 61 L20 105 11 147 M50 139 L47 204 44 266" stroke="#b5d4cf" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <path d="M${x} ${y} L${u} ${v}" stroke="#317f70" stroke-width="17" stroke-linecap="round"/>
  <path d="M${X-11} ${Y}h22" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M${X-11} ${Y}h22" stroke="#e49a2a" stroke-width="5" stroke-linecap="round"/>`;
  return `<svg viewBox="-8 0 146 282" role="img" aria-label="${parts[k]}の目印　上から位置${h}">
   <g fill="#b5d4cf"><circle cx="65" cy="24" r="20"/><path d="M34 57Q65 37 96 57L79 102 87 136Q65 157 43 136L51 102Z"/></g>
   ${mirror}<g transform="translate(130) scale(-1 1)">${mirror}</g></svg>`;
 }
 function open(){
  if(!usable())return;
  let base=raw(),rows=read(base);
  const pane=localPane35('tape61','左右の採寸','',rows?cleanup:()=>{});if(!pane)return;
  const {root,q,el,close}=pane,f=id=>q('t61'+id);
  if(!rows){
   root.innerHTML='<p>左右の採寸を読み込めないため、記録を変更しません。保存先を確認して開き直してください。</p>';return;
  }
  let d=+($('boForm')?.dataset.day||today()),k=0,tab=0,dirty=false,undo=null,kind=0,chosen=0,older=0,range=0,limit=10;
  if(!int(d,18000,today()))d=today();
  const guard=()=>{if(el.open&&usable())return true;close();return false};
  const canLeave=()=>!dirty||confirm('左右の採寸の未保存の入力を取り消しますか？');
  const recent=()=>rows.filter(x=>x.k===k&&x.d<=today()).sort((a,b)=>b.d-a.d);
  const saved=()=>rows.find(x=>x.k===k&&x.d===d);
  const prev=()=>recent().find(x=>x.d<d);
  const say=(t,bad=false)=>{const box=f('Msg');if(!box)return;box.textContent=t;box.classList.toggle('warn61',bad);if(t)box.scrollIntoView({block:'nearest'})};
  const ready=()=>{if(!guard())return false;if(raw()===base)return true;say('別の画面で記録が変わりました。上書きせず、一度閉じて開き直してください。',true);return false};
  const updated=e=>{if(!guard())return;if(!e.key||e.key===key)ready()};
  const focus=()=>{if(!guard())return;ready()};
  function cleanup(){window.removeEventListener('storage',updated);window.removeEventListener('focus',focus)}
  window.addEventListener('storage',updated);window.addEventListener('focus',focus);
  el.querySelector('[data-close35]').onclick=()=>{if(canLeave())close()};
  el.oncancel=e=>{if(!canLeave())e.preventDefault()};
  function paint(){
   if(!guard())return;
   dirty=false;
   root.innerHTML=`<div class="nav61">${['測る','履歴・推移'].map((t,i)=>b('tab:'+i,t,'','aria-pressed="'+(tab===i)+'"')).join('')}</div>
    <div class="parts61">${parts.map((t,i)=>b('part:'+i,t,'','aria-pressed="'+(k===i)+'"')).join('')}</div>
    <div id="t61Msg" role="status"></div><div id="t61Pane"></div>
    ${undo?b('undo','直前の保存・削除を戻す','wide61'):''}
    <details><summary>集計方法と保存先</summary>
     <p>自分から見た左右を入力。片側1回ならその値、2回なら平均、3回なら中央の値を使います。差は右から左を引いた値です。</p>
     <p>図は目印を覚えるための略図です。図の位置・姿勢・時間帯・目印メモが一致する記録を同じ条件として表示します。実際の測り方や位置は自分で確認してください。</p>
     <p>1日1部位につき1件、端末内に合計6,000件まで。「サイズ・写真」「測定ボード」とは別に保存します。数値の評価は行いません。</p></details>`;
   if(tab)history();else form();el.scrollTop=0;
  }
  const datum=(s,i,x)=>`<input aria-label="${s==='l'?'左':'右'} ${i+1}回目（cm）" id="t61${s+i}" type="text" maxlength="5" inputmode="decimal" autocomplete="off" placeholder="—" value="${x?.[s][i]!=null?fmt(x[s][i]):''}">`;
  function form(){
   const x=saved(),before=prev(),z=x||before||{p:0,w:4,h:5,m:''};
   const col=i=>`<div class="line61"><b>${i+1}回目</b>${datum('l',i,x)+datum('r',i,x)}</div>`;
   f('Pane').innerHTML=`<div class="date61">${b('prev','‹','',off(d<=18000)+' aria-label="前日"')}<input id="t61Day" aria-label="採寸日" type="date" min="${isoOf(18000)}" max="${isoOf(today())}" value="${isoOf(d)}">${b('next','›','',off(d>=today())+' aria-label="翌日"')}</div>
    <div class="guide61"><div id="t61Map"></div><div>
     <div class="between61"><b>${anchors[k]}</b><span id="t61Level"></span></div>
     <input type="range" min="1" max="9" id="t61Spot" aria-label="上から下への位置" value="${z.h}">
     <small>上に近い 1　 ↔　9 下に近い</small>
     <div class="pair61">${select('Pose','姿勢',poses,z.p)+select('Time','時間帯',contexts,z.w)}</div></div></div>
    <label class="memo61">目印メモ（任意）<input id="t61Mark" value="${esc(z.m)}" autocomplete="off" maxlength="48" placeholder="例　袖の縫い目の高さ"></label>
    <small id="t61Condition">${x?'保存済みの値を表示中':before?'前回の測り方だけを引き継ぎました':'図とメモで同じ位置を覚えます'}。自分から見た左右です。</small>
    <div class="line61 title61"><b>cm</b><b>左</b><b>右</b></div>${col(0)}
    <details id="t61Extra"${x&&(x.l.length>1||x.r.length>1)?' open':''}><summary>2・3回目を追加</summary>${col(1)+col(2)}</details>
    <div id="t61Stats"></div>
    ${b('save',x?'この日の採寸を更新':'この日の採寸を保存','wide61 primary35')}
    <div class="pair61">${b('swap','左右を入れ替え')+b('reset','入力を戻す')}</div>
    ${x?b('del','この日の'+parts[k]+'だけ削除','wide61 erase61'):''}`;
   refresh();
  }
  function info(){
   return {d,k,p:+f('Pose').value,w:+f('Time').value,h:+f('Spot').value,m:f('Mark').value.trim()};
  }
  function parse(s){
   const v=s.value.normalize('NFKC').trim();
   if(!v)return null;
   const n=/^\d{1,3}(?:[.,]\d)?$/.test(v)?Math.round(+v.replace(',','.')*10):NaN;
   return int(n,1,3000)?n:NaN;
  }
  const cells=v=>`<div class="stats61">${['左','右','右 − 左'].map((label,i)=>`<div><small>${label}</small><strong>${fmt(v[i],i===2)}</strong></div>`).join('')}</div>`;
  const shift=(a,b)=>values(a).map((v,i)=>delta(v,values(b)[i]));
  const signed=xs=>xs.map((v,i)=>['左','右','差'][i]+' '+fmt(v,true)).join('　');
  const spread=s=>s.length===0?'未入力':s.length===1?'1回':(s.length===2?'平均':'中央値')+' ・ 幅 '+fmt(Math.max(...s)-Math.min(...s));
  function refresh(){
   const x=info(),a=f('Stats');
   f('Map').innerHTML=guide(k,x.h);f('Level').textContent='位置 '+x.h;
   let invalid=false;
   for(const side of ['l','r']){
    x[side]=[];
    for(let i=0;i<3;i++){
     const el=f(side+i),v=parse(el);
     el.setAttribute('aria-invalid',String(Number.isNaN(v)));if(Number.isNaN(v))invalid=true;
     if(v!==null)x[side].push(v);
    }
   }
   const has=x.l.length+x.r.length>0,ok=!invalid&&has;
   root.querySelector('[data-t61=save]').disabled=!ok;
   const past=recent().filter(z=>z.d<d),other=past.find(z=>match(z,x));
   const reference=other?'同条件 '+isoOf(other.d)+'　左 '+fmt(mid(other.l))+' ／ 右 '+fmt(mid(other.r)):past.length?'同条件の過去記録なし':'';
   a.innerHTML=!ok?`<small class="${invalid?'warn61':''}">${invalid?'0.1〜300.0cm、小数1桁までで入力してください。':'片側だけでも保存できます。'}${reference?'<br>'+reference:''}</small>`:
    `<div class="total61">${cells(values(x))}<small>左 ${spread(x.l)}　／　右 ${spread(x.r)}（cm）</small></div>
    ${other?'<small>'+isoOf(other.d)+' 同条件からの変化（cm）<br>'+signed(shift(x,other))+'</small>':reference?'<small>'+reference+'</small>':''}`;
   return ok?x:null;
  }
  function chart(all,at){
   const ids=kind?[2]:[0,1],points=all.filter(x=>ids.some(i=>values(x)[i]!==null));
   if(points.length<2)return '<small>この表示に使える同条件の採寸が2日分あると、推移が表示されます。</small>';
   const y=points.flatMap(x=>ids.map(i=>values(x)[i])).filter(n=>n!=null);
   let low=Math.min(...y,kind?0:Infinity),high=Math.max(...y,kind?0:-Infinity);
   if(low===high){low=Math.max(kind?-1:0,low-1);high+=1}
   const first=points[0].d,last=points.at(-1).d;
   const X=d=>+(43+265*(d-first)/(last-first)).toFixed(2),Y=n=>+(10+96*(high-n)/(high-low)).toFixed(2);
   const axis=[low,high,...(kind&&low<0&&high>0?[0]:[])].map(n=>{
    const crowded=n===0&&low<0&&high>0&&Math.min(Y(0)-Y(high),Y(low)-Y(0))<14;
    const title=crowded?'':'<text x="0" y="'+(Y(n)+4)+'" fill="#527069" font-size="11">'+fmt(n,kind===1&&n!==0)+'</text>';
    return title+'<path d="M42 '+Y(n)+'H312" stroke="#accdc4" '+(n?'stroke-dasharray="3,3"':'')+'/>';
   }).join('');
   const dots=ids.map(i=>{
    let lines='',circles='',pen=false;
    const color=['#116755','#3f60a9','#8e531a'][i];
    for(const row of all){
     const val=values(row)[i];if(val==null){pen=false;continue}
     const x=X(row.d),y=Y(val);
     lines+=(pen?'L':'M')+x+','+y;pen=true;
     circles+=`<circle cx="${x}" cy="${y}" r="${row.d===at?4:2.6}" fill="${color}" stroke="white" stroke-width="0.8"/>`;
    }
    return `<path d="${lines}" stroke="${color}" stroke-width="2.3" fill="none" ${i===1?'stroke-dasharray="5,3"':''}/>${circles}`;
   }).join('');
   return `<div class="trend61"><div>${kind?'右 − 左（cm）':'<span>● 左</span>　<b>┄ 右</b>（cm）'}<small>${points.length}日分</small></div>
    <svg viewBox="0 0 320 118" role="img" aria-label="${parts[k]}の${kind?'左右差':'左右の値'}の推移">${axis+ dots}</svg>
    <div><small>${isoOf(first)}</small><small>${isoOf(last)}</small></div></div>`;
  }
  function history(){
   const a=recent(),pane=f('Pane');
   if(!a.length){pane.innerHTML='<p>この部位の保存済みの採寸がありません。</p>'+b('tab:0','測る','primary35 wide61');return}
   const x=a.find(z=>z.d===chosen)||a.find(z=>z.d<=d)||a[0];chosen=x.d;
   const same=a.filter(z=>z.d<x.d&&match(z,x));
   const ref=same.find(z=>z.d===older)||same[0];older=ref?.d||0;
   const dated=a=>a.map(z=>[z.d,isoOf(z.d)+'　'+contexts[z.w]]);
   const pts=[...same.filter(z=>!range||z.d>x.d-range).reverse(),x];
   const list=a.filter(z=>z.d!==x.d);
   const row=(z,s)=>`<div class="item61"><div><b>${isoOf(z.d)} ・ ${s}</b><small>左 ${fmt(mid(z.l))}　／　右 ${fmt(mid(z.r))}</small>
    <small>${esc(brief(z))}</small></div>${b('pick:'+z.d,'表示')}</div>`;
   const rawText=s=>s.length?s.map(v=>fmt(v)).join(' ・ '):'未記録';
   const historyCard=(z,title)=>`<p>${title}　${isoOf(z.d)}<br>左　${rawText(z.l)}<br>右　${rawText(z.r)}</p>`;
   pane.innerHTML=`<label>基準にする採寸日<select id="t61Chosen">${options(dated(a),x.d)}</select></label>
    <div class="total61"><small>${esc(brief(x))}（cm）</small>${cells(values(x))}</div>
    <div class="pair61">${b('kind:0','左右の値','','aria-pressed="'+!kind+'"')+b('kind:1','右 − 左','','aria-pressed="'+!!kind+'"')}</div>
    <div class="parts61 range61">${[30,90,365,0].map(n=>b('range:'+n,n?n+'日':'全期間','','aria-pressed="'+(range===n)+'"')).join('')}</div>
    ${chart(pts,x.d)}
    <small>同じ条件で、選択日までの推移です。${kind?'＋は右が大きく、−は左が大きい表示です。':''}</small>
    ${ref?`<label>比較先　同じ条件の過去の日<select id="t61Other">${options(dated(same),ref.d)}</select></label>
     <div class="reference61">${cells(values(ref))}<small>${x.d-ref.d}日間の変化（選択日 − 比較先、cm）</small><b>${signed(shift(x,ref))}</b></div>`:'<p>同条件の過去の記録はまだありません。</p>'}
    <details><summary>1回ごとの数値を確認（cm）</summary>${historyCard(x,'基準')+(ref?historyCard(ref,'比較先'):'')}</details>
    ${b('edit','この日を開いて訂正','wide61')}
    ${x.d<today()?b('today',a.some(u=>u.d===today())?'今日の採寸を開く':'この条件で今日測る','wide61'):''}
    ${list.length?'<h3>ほかの採寸日</h3>'+list.slice(0,limit).map(z=>row(z,match(x,z)?'同条件':'条件違い')).join('')+(list.length>limit?b('more','さらに表示','wide61'):''):''}`;
  }
  function commit(next,msg,remember=true){
   if(!ready())return;
   if(!sane(next)){say(next.length>6000?'端末内に保存できるのは6,000件までです。':'入力した値や日付を確認してください。',true);return}
   if(!keep(key,next)){say('端末に保存できません。空き容量をご確認ください。',true);return}
   undo=remember?{rows,d,k}:null;
   base=raw();rows=next;chosen=d;older=0;paint();say(msg);
  }
  function store(){
   if(!ready())return;
   if(!int(d,18000,today()))return say('今日までの日付を選んでください。',true);
   const x=refresh(),old=saved();if(!x)return;
   if(old){
    if(JSON.stringify(x)===JSON.stringify(old))return say('変更はありません。');
    const reduced=old.l.length>x.l.length||old.r.length>x.r.length;
    const question=(reduced?'以前の回数より少なくなります。':'')+(!match(x,old)?'比較条件が変わります。':'')+isoOf(d)+' の'+parts[k]+'の記録を置き換えますか？';
    if(!confirm(question))return;
   }
   commit([...rows.filter(v=>v!==old),x],isoOf(d)+' の'+parts[k]+'を保存しました。');
  }
  function dayTo(n){
   if(!int(n,18000,today())||!canLeave()){if(f('Day'))f('Day').value=isoOf(d);return}
   d=n;tab=0;chosen=d;older=0;paint();
  }
  root.oninput=e=>{
   if(!guard()||tab||e.target===f('Day'))return;
   dirty=true;say('');refresh();
  };
  root.onchange=e=>{
   if(!guard())return;
   if(e.target===f('Day')){dayTo(dayOf(e.target.value));return}
   if(!tab){root.oninput(e);return}
   if(e.target===f('Chosen')){chosen=+e.target.value;older=0;limit=10}
   if(e.target===f('Other'))older=+e.target.value;
   history();
  };
  root.onclick=e=>{
   const target=e.target.closest('[data-t61]');if(!target||target.disabled||!guard())return;
   const [action,v]=target.dataset.t61.split(':'),n=+v;
   if(action==='tab'&&n!==tab&&canLeave()){tab=n;chosen=d;older=0;limit=10;paint();return}
   if(action==='part'&&n!==k&&canLeave()){k=n;older=0;limit=10;paint();return}
   if(action==='undo'&&undo&&ready()&&canLeave()){
    const u=undo;
    if(!confirm('直前の'+parts[u.k]+'の変更を取り消しますか？'))return;
    const former=[k,d,tab];k=u.k;d=u.d;tab=0;
    commit(u.rows,'直前の変更を戻しました。',false);if(undo)[k,d,tab]=former;
    return;
   }
   if(tab){
    if(action==='edit'){dayTo(chosen);return}
    if(action==='today'){
     const source=recent().find(x=>x.d===chosen);
     dayTo(today());
     if(!saved()&&source){
      f('Pose').value=source.p;f('Time').value=source.w;f('Spot').value=source.h;f('Mark').value=source.m;
      f('Condition').textContent=isoOf(source.d)+' の測り方だけを使います。自分から見た左右です。';refresh();
     }
     return;
    }
    if(action==='pick'){chosen=n;older=0;limit=10;el.scrollTop=0}
    if(action==='kind')kind=n;
    if(action==='range')range=n;
    if(action==='more')limit+=10;
    const y=el.scrollTop;history();el.scrollTop=y;return;
   }
   if(action==='prev'||action==='next'){dayTo(d+(action==='prev'?-1:1));return}
   if(action==='save')return store();
   if(action==='reset'&&canLeave()){paint();return}
   if(action==='del'&&saved()&&ready()&&confirm(isoOf(d)+' の'+parts[k]+'だけを削除しますか？ 入力中の変更も取り消します。')){
    const old=saved();commit(rows.filter(x=>x!==old),'この日の'+parts[k]+'の採寸を削除しました。');return;
   }
   if(action==='swap'){
    for(let i=0;i<3;i++){
     const l=f('l'+i),r=f('r'+i);
     [l.value,r.value]=[r.value,l.value];
    }
    dirty=true;refresh();say('左右を入れ替えました。まだ保存していません。');
   }
  };
  paint();
 }
 document.addEventListener('click',e=>{if(e.target.closest('#t61Entry'))open()});
 return Object.freeze({open,entry});
})();

// 過去の複数日から、食べた食品を元の時間帯にまとめて追加する。
// 選択と量の編集はダイアログ内だけ。保存前に参照日と追加先の両方を再照合。
const meal71=(()=>{
 'use strict';
 const fmt=d=>isoOf(d).replaceAll('-','/');
 const num=n=>r1(n).toLocaleString('ja-JP');
 const key=x=>x[2]+'|'+x[3].normalize('NFKC').replace(/\s+/g,'').toLowerCase();
 const sum=items=>num(sumOf(items)[0])+' kcal';
 const btn=(id,label,attrs='')=>'<button type="button" data-f71="'+id+'" '+attrs+'>'+label+'</button>';
 const totals=(xs,title)=>'<div class="nut71"><small>'+title+'</small><b>'+sum(xs)+'</b><div>'+sumOf(xs).slice(1).map((v,i)=>['たんぱく質','脂質','炭水化物'][i]+' '+num(v)+' g').map(v=>'<span>'+v+'</span>').join('')+'</div></div>';
 function open(){
  if(location.hash!=='#food'||!$('food48')?.isConnected||document.querySelector('dialog[open]'))return;
  const pane=localPane35('food71','食事を組み合わせる');
  if(!pane)return;
  const {root,el,q,close}=pane;
  const now=today(),dest=Number($('food48').dataset.day),old=foods().slice(),current=old.filter(x=>x[1]===dest);
  if(!Number.isInteger(dest)||dest>now||dest<18000||dest!==(NU.d||now)){
   root.textContent='食事の日付を確認して開き直してください。';return;
  }
  if(current.some(x=>x[3]===DAYSUM)){root.textContent='この日は引き継いだ合計だけがあるため、重ねて追加できません。ほかの日を選んでください。';return}
  const byDay=new Map(),bucket=new Set(current.map(key)),held=new Map();
  old.forEach((x,i)=>{
   if(x[1]>=dest||x[3]===DAYSUM)return;
   if(!byDay.has(x[1]))byDay.set(x[1],[]);
   byDay.get(x[1]).push(i);
  });
  const days=[...byDay.keys()].sort((a,b)=>b-a);
  if(!days.length){
   root.innerHTML='<p>朝は昨日、昼は先週のように、別の日から食べたものを選んでまとめられます。</p><p>まずは食事を1品記録してください。翌日から使えます。1日合計だけの記録は対象外です。</p>'+btn('close','食事に戻る','class="primary35 full35"');
   root.querySelector('button').onclick=close;return;
  }
  let day=days[0],mode='pick',saved=false,checking=false;
  const foot=document.createElement('div');foot.className='foot71';el.append(foot);
  const ask=()=>saved||!held.size||confirm('選んだ食品と量を破棄して閉じますか？');
  el.querySelector('[data-close35]').onclick=()=>{if(ask())close()};
  el.oncancel=e=>{if(!ask())e.preventDefault()};
  const items=()=>[...held.values()].sort((a,b)=>a.x[2]-b.x[2]);
  const dateName=d=>d===now?'今日':d===now-1?'昨日':d===now-7?'先週の今日':isoOf(d).slice(0,4)===isoOf(now).slice(0,4)?dstr(d):fmt(d);
  const date=d=>d===now||d===now-1||d===now-7?dateName(d)+'　'+fmt(d):fmt(d);
  const from=(x,i)=>{
   const amount=String(x[4]).normalize('NFKC').trim().match(/^(\d+(?:\.\d{1,3})?)\s*(g|ml|個|本|枚|杯|袋|丁|食|切れ|人前|パック|粒|缶|箱|尾|皿|回分|玉|包|さじ)$/i);
   // 量と単位を確認できない行や合成表記は元の数字だけを使う。
   const base=amount&&+amount[1]>0&&/^\d/.test(x[4])&&x[4].trim()===String(x[4]).normalize('NFKC').trim()?+amount[1]:0;
   return {x,i,base,unit:base?amount[2]:'',val:base?String(base):''};
  };
  const scale=a=>{
   if(!a.base)return a.x.slice();
   const text=a.val.normalize('NFKC').trim();
   if(!/^(?:\d{1,6}(?:\.\d{1,3})?|\.\d{1,3})$/.test(text)||+text<=0||+text>100000)return null;
   return meal34.scale(a.x,+text/a.base);
  };
  const destination='<div class="to71"><span>追加先</span> <b>'+date(dest)+'</b></div>';
  const warn=s=>{foot.querySelector('[role="alert"]').textContent=s};
  const buttons=(left,right)=>'<div role="alert"></div><div class="pair71">'+left+btn('next',right,'class="primary35"')+'</div>';
  const next=()=>foot.querySelector('[data-f71=next]');
  function pick(restore=false){
   mode='pick';
   const chip=d=>btn('day:'+d,d===dest-1?(dest===now?'昨日':'前日'):'7日前','aria-pressed="'+(day===d)+'"'+(byDay.has(d)?'':' disabled'));
   const opt=days.slice(0,120);
   if(!opt.includes(day))opt.push(day);
   root.innerHTML=destination+
    '<small class="sub35">日付を切り替えて別の日からも選べます。朝・昼・夜・間食はそのまま引き継ぎます。</small>'+
    '<div class="sources71">'+chip(dest-1)+chip(dest-7)+'<select id="f71day" aria-label="もとにする日">'+opt.map(n=>'<option value="'+n+'"'+(n===day?' selected':'')+'>'+fmt(n)+'</option>').join('')+'</select></div>'+
    (days.length>120?'<label>日付を指定<input id="f71calendar" type="date" value="'+isoOf(day)+'" min="'+isoOf(days.at(-1))+'" max="'+isoOf(days[0])+'"></label>':'')+
    '<div id="f71groups"></div><small class="sub35">同じ時間帯の同名食品は重複を避けます。違う日の同じ食品に替えるときは、先に選んだ方を外してください。合計だけの記録は除きます。</small>';
   foot.innerHTML='<div id="f71picked" role="status"></div>'+buttons(btn('reset','選択解除'),'量を確認　›');
   q('f71day').onchange=e=>changeDay(+e.target.value);
   if(q('f71calendar'))q('f71calendar').onchange=e=>changeDay(dayOf(e.target.value));
   paint();
   root.scrollTop=0;
   if(restore)q('f71day').focus({preventScroll:true});
  }
  function changeDay(n){
   if(!byDay.has(n)){if(q('f71calendar'))q('f71calendar').value=isoOf(day);warn('この日に選べる食品はありません。表示は変更していません。');return}
   day=n;pick();
  }
  function paint(){
   const candidates=byDay.get(day);
   const avail=i=>!bucket.has(key(old[i]))&&!held.has(key(old[i]));
   const on=i=>held.get(key(old[i]))?.i===i;
   const can=candidates.some(avail),all=candidates.some(on);
   const card=(i)=>{
    const x=old[i],k=key(x),picked=on(i),other=held.get(k);
    const hint=bucket.has(k)?'登録済み':other&&!picked?(other.x[1]===day?'選択済み':dateName(other.x[1])+'を選択中'):'';
    return '<label class="row71'+(hint?' block71':'')+'"><input type="checkbox" data-id71="'+i+'"'+(hint?' disabled':'')+(picked?' checked':'')+'><span><b>'+esc(x[3])+'</b><small>'+esc(x[4])+(hint?' ・ '+hint:'')+'</small></span><span>'+num(x[5])+' kcal</span></label>';
   };
   const groups=SLOT.map((name,s)=>{
    const rows=candidates.filter(i=>old[i][2]===s);
    if(!rows.length)return '';
    const active=rows.some(avail);
    return '<section><div class="slot71"><b>'+name+'</b><small>'+sum(rows.map(i=>old[i]))+'</small>'+btn('slot:'+s,active?'まとめて選ぶ':'外す',active||rows.some(on)?'':'disabled')+'</div>'+rows.map(card).join('')+'</section>';
   }).join('');
   q('f71groups').innerHTML='<div class="full71"><b>'+dateName(day)+'　'+sum(candidates.map(i=>old[i]))+'</b>'+btn('slot:4',can?'1日分を選ぶ':'この日を外す',can||all?'':'disabled')+'</div>'+groups;
   const chosen=items(),sources=new Set(chosen.map(a=>a.x[1]));
   foot.querySelector('#f71picked').textContent=held.size?sources.size+'日から '+held.size+'品　'+SLOT.map((n,s)=>chosen.some(a=>a.x[2]===s)?n:'').filter(Boolean).join('・'):'食品にチェックしてから量を確認します';
   next().disabled=!held.size;
   foot.querySelector('[data-f71=reset]').disabled=!held.size;
   warn('');
  }
  function edit(){
   if(!held.size){pick();return}
   mode='edit';
   const food=a=>'<div class="edit71"><div><b>'+esc(a.x[3])+'</b><small>'+dateName(a.x[1])+'　'+esc(a.x[4])+'</small></div>'+
    (a.base?'<label><input type="text" inputmode="decimal" autocomplete="off" maxlength="12" data-amt71="'+a.i+'" value="'+esc(a.val)+'" aria-label="'+esc(SLOT[a.x[2]]+'の'+a.x[3]+'の量（'+a.unit+'）')+'"><span>'+esc(a.unit)+'</span></label>':'<small>元の量で追加</small>')+
    btn('drop:'+a.i,'外す','aria-label="'+esc(SLOT[a.x[2]]+'の'+a.x[3]+'を外す')+'"')+
    '<small id="line71_'+a.i+'" class="line71"></small></div>';
   root.innerHTML=destination+'<small class="sub35">食べた量に直してください。元の表示値に比例して再計算します。</small>'+
    SLOT.map((n,s)=>{const rows=items().filter(a=>a.x[2]===s);return rows.length?'<section><div class="slot71"><b>'+n+'</b><small>'+rows.length+'品</small></div>'+rows.map(food).join('')+'</section>':''}).join('')+
    '<div id="f71after"></div><small class="sub35">既存の記録は残ります。作り置きの残量は変わりません。追加直後なら「元に戻す」で取り消せます。</small>';
   foot.innerHTML='<div id="f71picked" role="status"></div>'+buttons(btn('back','‹ 選び直す'),held.size+'品を追加する');
   next().disabled=true;
   update();root.scrollTop=0;foot.querySelector('[data-f71=back]').focus({preventScroll:true});
  }
  function update(){
   const rows=items(),scaled=rows.map(scale),valid=scaled.length&&scaled.every(Boolean);
   rows.forEach((a,i)=>{
    const v=scaled[i],line=q('line71_'+a.i);
    line.textContent=v?sum([v])+'　たんぱく質 '+num(v[6])+' g':'量・単位を確認してください。0より大きく、小数3桁まで。';
    line.classList.toggle('bad71',!v);
    root.querySelector('[data-amt71="'+a.i+'"]')?.setAttribute('aria-invalid',String(!v));
   });
   next().disabled=!valid;
   foot.querySelector('#f71picked').textContent=valid?'今回 ＋'+sum(scaled)+'　合計 '+sum([...current,...scaled]):'入力した量を確認してください';
   q('f71after').innerHTML=valid?totals(scaled,'今回の追加分')+totals([...current,...scaled],'追加後の1日合計'):'';
   warn('');
   return valid?scaled:null;
  }
  function save(){
   if(checking||saved||!el.open||mode!=='edit')return;
   const selected=update();
   if(!selected)return;
   if(location.hash!=='#food'||(NU.d||today())!==dest||today()!==now||Number($('food48')?.dataset.day)!==dest)return warn('日付が変わりました。閉じて追加先を確認してください。');
   const dates=new Set([dest,...selected.map(x=>x[1])]);
   const signature=xs=>JSON.stringify(xs.filter(x=>dates.has(x[1])));
   const before=foods();
   if(signature(before)!==signature(old))return warn('食事が別の画面で変わりました。閉じて選び直してください。');
   const seen=new Set(bucket);
   for(const x of selected){
    if(seen.has(key(x)))return warn('同じ時間帯に同じ食品があります。選び直してください。');
    seen.add(key(x));
   }
   const ids=new Set(before.map(x=>x[0]));
   const additions=selected.map(x=>[newId(),dest,...x.slice(2)]);
   for(const x of additions){
    if(ids.has(x[0])||JSON.stringify(cleanFoods([x]))!==JSON.stringify([x]))return warn('記録形式を確認できませんでした。閉じて選び直してください。');
    ids.add(x[0]);
   }
   checking=true;
   // 既存の検索と登録済み食品の編集は閉じず、未確定の入力値にも触れない。
   const draft={q:NU.q,open:NU.open,item:NU.item,save:NU.save};
   const inputs=['nuAmt','nuSetName','nuG'].filter(id=>$(id)).map(id=>[id,$(id).value]);
   if(!meal34.record(before,before.concat(additions),dateName(dest)+'に'+additions.length+'品を追加しました。')){
    checking=false;return warn(NOSAVE);
   }
   Object.assign(NU,draft);
   saved=true;next().disabled=true;markDay();close();redoBody();
   for(const [id,value] of inputs)if($(id)){
    $(id).value=value;
    if(id!=='nuSetName')$(id).dispatchEvent(new Event('input',{bubbles:true}));
   }
   $('m34undo')?.scrollIntoView({block:'center'});
  }
  root.addEventListener('change',e=>{
   const i=e.target.dataset.id71;
   if(i==null||mode!=='pick')return;
   const x=old[+i],k=key(x);
   if(e.target.checked){if(!bucket.has(k)&&!held.has(k))held.set(k,from(x,+i))}
   else if(held.get(k)?.i===+i)held.delete(k);
   paint();q('f71groups').querySelector('[data-id71="'+i+'"]')?.focus({preventScroll:true});
  });
  root.oninput=e=>{
   const i=e.target.dataset.amt71;
   if(i==null||mode!=='edit')return;
   const a=held.get(key(old[+i]));if(!a)return;
   a.val=e.target.value;update();
  };
  el.addEventListener('click',e=>{
   const b=e.target.closest('[data-f71]');if(!b||b.disabled||saved||!el.open)return;
   const [action,id]=b.dataset.f71.split(':');
   if(action==='next'){if(mode==='pick')edit();else save();return}
   if(action==='back'){pick(true);return}
   if(action==='drop'){held.delete(key(old[+id]));edit();return}
   if(action==='reset'){
    if(items().some(a=>a.base&&String(a.base)!==a.val)&&!confirm('調整した量を含めて選択を解除しますか？'))return;
    held.clear();paint();return;
   }
   if(action==='day'){changeDay(+id);return}
   if(action==='slot'){
    const rows=byDay.get(day).filter(i=>+id===4||old[i][2]===+id);
    const add=rows.some(i=>!bucket.has(key(old[i]))&&!held.has(key(old[i])));
    for(const i of rows){
     const x=old[i],k=key(x);
     if(add){if(!bucket.has(k)&&!held.has(k))held.set(k,from(x,i))}
     else if(held.get(k)?.i===i)held.delete(k);
    }
    paint();
   }
  });
  pick();
 }
 document.addEventListener('click',e=>{if(e.target.closest('#m71Open'))open()});
 return {open};
})();
