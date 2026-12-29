// 水泳（#swimtoday 今日 は mode.js・#swim 練習メニュー・#swimtime タイムと伸び・#swimrace 目標のラップ・#swimtip 泳ぎのコツ）。#swimlab はかる は swimtool.js
// タイムはトレ記録（muscle-paper-log）の中に tm:[[泳ぎ, 距離, プール, 秒]] で残す。選んだ条件は muscle-paper-swim

Object.assign(R, {
  toub: ["Toubekis AG, et al. (2005). Eur J Appl Physiol", "10.1007/s00421-004-1244-9"], longl: ["Long L, et al. (2026). Front Physiol", "10.3389/fphys.2026.1922489"], saini: ["Saini AS, et al. J Strength Cond Res", "10.1519/JSC.0000000000005299"], kilen: ["Kilen A, et al. (2014). PLoS One", "10.1371/journal.pone.0095025"], scottcs: ["Scott BE, et al. (2023). J Hum Kinet", "10.5114/jhk/170882"],
  mcgib: ["McGibbon KE, et al. (2018). Sports Med", "10.1007/s40279-018-0901-9"], mcgibr: ["McGibbon KE, et al. (2020). Int J Sports Physiol Perform", "10.1123/ijspp.2019-0381"], roblap: ["Robertson E, et al. (2009). J Sports Sci", "10.1080/02640410802641400"], breen: ["Breen D, et al. (2020). J Strength Cond Res", "10.1519/JSC.0000000000003621"], keski: ["Keskinen OP, et al. (2007). Int J Sports Med", "10.1055/s-2006-924505"],
});
const SWK = "muscle-paper-swim", SWST = { fr: "クロール", br: "平泳ぎ", ba: "背泳ぎ", fl: "バタフライ", im: "個人メドレー" }, SWDS = [25, 50, 100, 200, 400, 800, 1500];
const swDists = s => s === "im" ? [100, 200, 400] : s === "fr" ? SWDS : SWDS.slice(0, 4);
const SWQ = [
  ["g", "今日の目的", [["fast", "速くなる"], ["long", "長く泳ぐ"], ["form", "フォーム"], ["easy", "のんびり"], ["taper", "大会前"]]],
  ["t", "時間", [["30", "30分"], ["45", "45分"], ["60", "60分"], ["90", "90分"], ["120", "2時間"]]],
  ["s", "泳ぎ", [["fr", "クロール"], ["br", "平泳ぎ"], ["ba", "背泳ぎ"], ["fl", "バタフライ"]]],
  ["l", "いまの力", [["new", "25〜50mなら泳げる"], ["mid", "100m続けて泳げる"], ["pro", "大会に出ている"]]],
  ["c", "プール", [["25", "25m"], ["50", "50m"]]],
];
const swSecs = Array.from({ length: 37 }, (_, i) => 50 + i * 5);
function swGet() {
  const o = load(SWK, {}), v = o && typeof o === "object" && !Array.isArray(o) ? o : {}, m = { g: "fast", t: "45", s: "fr", l: "mid", c: "25" };
  SWQ.forEach(([k, , xs]) => { if (xs.some(x => x[0] === v[k])) m[k] = v[k]; });
  m.variant = /^(?:[1-9]|[1-4]\d)$/.test(String(v.variant)) ? v.variant : "0"; m.p = swSecs.includes(+v.p) ? +v.p : 0; m.r = v.r && typeof v.r === "object" ? v.r : {}; m.sx = ["m", "f"].includes(v.sx) ? v.sx : ""; m.tp = within(+v.tp, .4, 3) ? +v.tp : 1.2; m.rd = Number.isInteger(v.rd) && v.rd >= today() ? v.rd : 0; m.ro = v.ro === "coach" ? "coach" : "me"; m.ls = v.ls && typeof v.ls === "object" ? v.ls : {}; m.mt = v.mt && typeof v.mt === "object" ? v.mt : {}; return m;
}
const swKeep = m => keep(SWK, m);
const swUp = (x, n = 5) => Math.ceil(x / n - 1e-6) * n, swClk = s => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;
// タイムの表示は1/100秒まで
function swT(t) { const c = Math.round(t * 100), m = Math.floor(c / 6000), s = ((c - m * 6000) / 100).toFixed(2); return m ? `${m}:${s.padStart(5, "0")}` : s; }

// ===== タイム =====
const swTmOk = e => Array.isArray(e) && Object.hasOwn(SWST, e[0]) && swDists(e[0]).includes(e[1]) && [25, 50].includes(e[2]) && !(e[2] === 50 && (e[1] === 25 || e[0] === "im" && e[1] === 100)) && Number.isFinite(e[3]) && e[3] / e[1] >= .36 && e[3] <= 7200;
const swTm = l => (Array.isArray(l.tm) ? l.tm : []).filter(swTmOk).slice(0, 20).map(e => e.slice(0, 4));
const swName = ([s, d, c]) => `${d}m${SWST[s]}（${c}mプール）`;
const swAll = () => logs().flatMap(l => (l.tm || []).map((e,idx) => ({ idx, id: l.id, d: l.d, k: e.slice(0, 3).join("-"), e, t: e[3], m: l.m })));
const swBest = xs => { const m = new Map(); xs.forEach(x => { if (!m.has(x.k) || x.t < m.get(x.k).t) m.set(x.k, x); }); return m; };
// 200mと400mのベストがあれば、CSS（長く続けられる速さ）を出す
function swCss(s, c) { const b = swBest(swAll()), x = b.get(`${s}-400-${c}`), y = b.get(`${s}-200-${c}`); if (!x || !y) return 0; const p = (x.t - y.t) / 2; return p >= x.t / 4 && p <= x.t / 4 * 1.25 ? p : 0; }

// ===== 練習メニュー =====
// 100mのタイム：選んだ数字 → 記録のベスト → 目安
function swPace(m) { const b = swBest(swAll()).get(`${m.s}-100-${m.c}`), a = b && swSecs.find(x => x >= b.t); return m.p || a || { new: 160, mid: 110, pro: 75 }[m.l]; }
const SWDRILL = {
  fr: [["片手クロール（25mごとに手を替える）", "使わない手は前に伸ばしたまま"], ["体を横に向けてキック", "下の腕を伸ばして、頭は水につけたまま"], ["前で手がそろうのを待つクロール", "1かきで長く進む"]],
  br: [["キック2回に、かき1回", "けった後の姿勢をまっすぐに"], ["腕を前に伸ばしてキックだけ", "ひざを開きすぎない"], ["かきは小さく、すぐ前へ戻す", "手を止める時間を短く"]],
  ba: [["片手背泳ぎ（25mごとに手を替える）", "頭を動かさない"], ["両手を伸ばして背面キック", "おへそを水面に近づける"], ["肩を大きく回す背泳ぎ", "顔は真上のまま"]],
  fl: [["片手バタフライ（25mごとに手を替える）", "うねりとキックを合わせる"], ["壁をけって、水中ドルフィン", "ひざを曲げすぎない。苦しくなる前に浮く"], ["キック3回に、かき1回", "姿勢を整えてからかく"]],
};
function swMake(m) {
  const variant = +m.variant || 0, P = swPace(m), sec = +m.t * 60, T = m.g === "taper" ? Math.max(1500, sec * .5) : sec, nw = m.l === "new", L = +m.c, css = swCss(m.s, m.c), CP = css || P * 1.1, st = SWST[m.s], B = [];
  const r50 = x => Math.max(L === 50 && x < 100 ? 100 : 50, Math.round(x / 50) * 50), E = P * 1.3, used = () => B.reduce((a, b) => a + b.sec + 60, 0);
  // 1本ごとのサークル（出発の間隔）は、泳ぐ時間＋休みを5秒きざみに
  const set = (h, n, d, pace, rest, w, tip) => { const c = swUp(d / 100 * pace + rest); if (n > 0) B.push({ h, n, d, c, w, tip, sec: n * c }); }, one = (h, d, w, tip) => B.push({ h, n: 1, d, c: 0, w, tip, sec: d / 100 * E });
  one("アップ", r50(Math.min(1200, T * .16 / E * 100)), "好きな泳ぎで、ゆっくり", nw ? "続けて泳がず、途中で休んでOK" : "");
  const downD = r50(T * .06 / E * 100), rem = () => T - used() - downD / 100 * E - 60, fit = (c, max, part = 1) => Math.max(0, Math.min(max, Math.floor((rem() * part - 60) / c)));
  if (!nw && T >= 2700) set("キック", 4, 50, P * 1.7, 15, "板を持ってキック", "水面近くで、細かく");
  const dash = (h, max, part) => {
    // 25mの全力：泳ぐ時間の4倍休む。50mプールでは残り25mをゆっくり
    const w = P / 4, c = L === 25 ? swUp(w * 5) : swUp(w * 5 + E / 4), n = fit(c, max, part); if (n >= 2) B.push({ h, n, d: L, c, w: L === 25 ? `${st}を全力で` : `${st}。前半25mを全力、後半はゆっくり`, tip: "タイムが落ちてきたら、そこで終わる", sec: n * c });
  };
  const drills = max => SWDRILL[m.s].concat(SWDRILL[m.s]).slice(variant, variant + (nw ? 2 : 3)).forEach(([w, tip], i) => { const c = swUp(L / 100 * P * 1.7 + 15), n = Math.min(max, Math.floor((rem() - 60) / c)); if (n >= 2) B.push({ h: `ドリル${i + 1}`, n, d: L, c, w, tip, sec: n * c }); });
  if (variant >= 3) {
    const {group,form,cue}=menuSwim(m);
    const quick=m.g==="fast"||m.g==="taper", easy=m.g==="easy"||m.g==="form"||form===4;
    const D=nw||m.s==="fl"||m.g==="form"?L:[50,50,100,50,100][form];
    const speed=easy?E:quick?P*1.12:CP*1.05;
    const block=(h,d,p,r,n,f,w)=>set(h,fit(swUp(d/100*p+r),n,f),d,p,r,w,"苦しければ本数を減らす");
    const rest=(quick?45:25)+5*(group%4);
    block("動きを準備",L,E,15+form*5,2+group%5,form===3?.32:.2,SWDRILL[m.s][group%3][0]);
    block(series.swim[group],D,speed,rest,[8,12,6,5,7][form],.42+.04*form,st+"。"+cue);
    block(shapes.swim[form],form===1?D:L,form===2?speed:E,20+5*form,4+group,.77,[cue,"同じフォームで反復","後半は動きのリズムを意識",SWDRILL[m.s][(group+1)%3][0],"楽な泳ぎに戻す"][form]);
  } else if (variant) {
    const quick = m.g === "fast" || m.g === "taper", easy = m.g === "easy" || m.g === "form";
    const d = nw || m.s === "fl" || m.g === "form" ? L : variant === 1 ? 50 : 100;
    const pace = easy ? E : quick ? P * 1.12 : CP * 1.04, rest = quick ? 45 : 25;
    const rep = (h, dist, speed, pause, cap, frac, text) => set(h, fit(swUp(dist / 100 * speed + pause), cap, frac), dist, speed, pause, text, "フォームが崩れたら本数を減らす");
    if (variant === 1) {
      rep("リズムをそろえる", L, E, 20, 6, .25, SWDRILL[m.s][1][0]);
      rep("同じペースで反復", d, pace, rest, 12, .72, st + (quick ? "。余力を残して速く、後半も同じタイムで" : "。楽にリズムを一定に"));
      rep("泳ぎを確認", L, E, 25, 8, .8, SWDRILL[m.s][2][0]);
    } else {
      rep("前半を抑える", d, pace * 1.12, rest, 8, .44, st + "。肩の力を抜き、後半に余力を残す");
      rep("後半の切り替え", L, pace, rest, 10, .76, st + (easy ? "。ゆっくり、姿勢を意識" : "。少しずつテンポを上げる"));
      rep("動きをリセット", L, E, 20, 6, .8, SWDRILL[m.s][0][0]);
    }
  } else if (m.g === "fast" || m.g === "taper") {
    dash("全力", nw ? 6 : 8, m.g === "taper" ? .5 : .85);
    if (m.g === "taper") set("レースの速さ", fit(swUp(P / 2 + 60), 4, .8), 50, P, 60, `${st}を、レースのつもりの速さで`, "1本ずつ、しっかり休む");
    else { if (rem() > 900) one("間のゆっくり泳ぎ", 100, "好きな泳ぎで、とても楽に", "止まって休むより、次のセットのタイムが落ちにくかった研究があります"); if (rem() > 700) dash("全力・2回目", nw ? 6 : 8, .7); }
  } else if (m.g === "long") {
    const d = nw || m.s === "fl" ? 50 : 100, rest = nw ? 30 : 15, c = swUp(d / 100 * CP + rest); set("同じ速さで", fit(c, 10), d, CP, rest, `${st}。1本目と同じタイムで最後まで`, `1本${swClk(d / 100 * CP)}くらい${css ? "（記録から出したCSSの速さ）" : "が目安"}`);
    if (rem() > 480) { const d2 = d * 2, c2 = swUp(d2 / 100 * CP * 1.04 + rest); set("少し長めに", fit(c2, 6), d2, CP * 1.04, rest, `${st}。さっきより少しゆっくり`, "かく回数がふえないように"); }
  } else if (m.g === "form") {
    drills(6); set("かく回数を数える", fit(swUp(L / 100 * E + 20), 8, .8), L, E, 20, `${st}。${L}mのかく回数を数える`, "タイムを変えずに、1回少ない数で泳げるか試す");
  } else {
    const d = L, rest = nw ? 30 : 20, n = fit(swUp(d / 100 * E + rest), 10, .6); set("ゆっくり", n, d, E, rest, `${st}で、話せるくらいの楽さ`, ""); set("ちがう泳ぎで", fit(swUp(d / 100 * E * 1.1 + rest), 8, .9), d, E * 1.1, rest, "1本ごとに泳ぎを変える", "歩いてもOK");
  }
  if (m.t === "120" && !nw && m.g !== "taper" && rem() > 1300) {
    const d = m.s === "fl" ? 50 : 100;
    set("楽な持久泳", fit(swUp(d / 100 * E + 20), 12, .6), d, E, 20, "好きな泳ぎで楽に。疲れていたら省略", "");
  }
  // 時間が余ったら、フォームを整える50mで埋める
  if (m.g !== "taper" && rem() > 300) set("フォームを整える", fit(swUp(50 / 100 * E + 20), 16), 50, E, 20, `${st}を、ていねいに`, "1かきで長く進む");
  if(m.l==="pro" && m.g!=="taper" && rem()>240){
    const d=m.s==="fl"?50:100;
    set("余裕があれば・泳ぎを整える",fit(swUp(d/100*E+20),12),d,E,20,"好きな泳ぎで楽に。疲れていたら省略","タイムを追わず、姿勢を確認");
  }
  one("おわり", downD, "好きな泳ぎで、とてもゆっくり", "");
  return { m, P, css, B, dist: B.reduce((a, b) => a + b.n * b.d, 0), min: Math.round((used() - 60) / 60) };
}
const SWWHY = {
  fast: [["全力の日は、長く休む", "25mを8本泳いだ研究では、休みが45秒より2分のほうが、その後の50mが2.4%速くなりました。泳いだ時間の約4倍休む形は、全国レベルの15人の研究でも使われています。", ["DfWZnmqhtQq", "DfnzHYiEvnB"]], ["距離は、多いほどよいわけではない", "12週間、距離を半分にして強い練習をふやした選手と、いつもどおりの選手で、100m・200m自由形の記録の変化に明確な差はありませんでした。", ["Df_HGjviK95"]]],
  long: [["ずっと同じ速さで泳ぐ", "CSS（200mと400mのタイムから出す、長く続けられる速さ）を基準にします。「タイム」に200mと400mを残すと、あなたのCSSで計算し直します。", ["Dgua-N-MVpV", "DhM5C8Jh4Gl"]]],
  form: [["1かきで長く進む", "速い選手は、1かきで長く進んでいました。疲れると、その距離が短くなります。", ["DhMyTX-x2JE"]]],
  easy: [["まず、楽に浮いて泳ぐ", "脚が沈むのはキック不足だけでなく、頭の位置や呼吸での姿勢のくずれも関わります。", ["クロールで脚が沈む原因はキック不足？"]]],
  taper: [["距離だけ減らして、速さは残す", "27研究のまとめで効果がいちばん大きかったのは、2週間で練習量を41〜60%減らし、強さと回数は変えない形でした。このメニューは、選んだ時間の約半分で終わります。", ["Df6TmmtkgJ2"]]],
};
const swSrc = xs => xs.map(i => BY_ID.get(i) || PAPERS.find(p => p.title === i)).filter(Boolean).map(p => `<button class="link" type="button" data-open="${esc(p.id)}">${esc(p.title)}</button>`).join("");
const swChips = (k, xs, v) => `<div class="btns">${xs.map(([a, l]) => `<button class="chip" type="button" data-swset="${k}:${a}" aria-pressed="${String(v) === String(a)}">${l}</button>`).join("")}</div>`;
const swLine = b => b.n === 1 ? `${b.d}m` : `${b.d}m×${b.n}本・${swClk(b.c)}ごとに出発`;
const swText = M => `水泳メニュー ${M.m.t}分（${SWST[M.m.s]}・${M.m.c}mプール）\n合計${yen(M.dist)}m・約${M.min}分\n\n${M.B.map((b, i) => `${i + 1}. ${b.h}　${swLine(b)}\n　${b.w}${b.tip ? `（${b.tip}）` : ""}`).join("\n")}`;
// メニューの中身とボタン。今日（mode.js）と練習の両方で使う
const swListHtml = M => `<div class="sec">${tyLib("swim")}<h2 style="margin-top:18px">${yen(M.dist)}m・約${M.min}分</h2><ol class="menu swmenu">${M.B.map((b, i) => `<li><b>${b.h}</b><span class="mline">${swLine(b)}</span><p>${b.w}</p>${b.tip ? `<p class="note">${b.tip}</p>` : ""}${b.n > 1 ? `<button class="link" type="button" data-swgo="${i}">出発の時間を音で知らせる</button>` : ""}</li>`).join("")}</ol>
  <div class="btns"><button class="btn main" type="button" data-swdone="1">泳いだ！記録に残す</button><button class="btn" type="button" data-swcopy="1">メニューをコピー</button><button class="btn" type="button" data-pool="plan">この練習を編集・チーム計時</button></div><p id="swOut" aria-live="polite"></p>
  <p class="note" style="margin-top:10px">「1:30ごとに出発」は、1分30秒たったら次の1本を始めるという意味です。早く着いた分が休みになります。</p></div>`;
const swWhyHtml = (m, lead = "") => `<div class="sec"><h2>どうしてこの形？</h2>${SWWHY[m.g].map(([t, d, ids]) => `<div class="reason"><b>${t}</b><p>${d}</p>${swSrc(ids)}</div>`).join("")}${m.g === "easy" ? "" : refBox(m.g === "long" ? [R.waka, R.waka2, R.scottcs] : m.g === "taper" ? [R.bosquet] : m.g === "form" ? [R.craig] : [R.toub, R.longl, R.kilen])}
  <p class="note" style="margin-top:12px">${lead}本数・サークル・ドリルの組み合わせは一例で、論文で決まった数字ではありません。${EACH}苦しいときや痛みがあるときは、すぐに休んでください。息を止めて長くもぐる練習を、一人でしないでください。チームに入っている人は、コーチのメニューを優先してください。</p></div>`;
function swMenuHtml(m) {
  const M = swMake(m), more = !!document.querySelector("#swBox .pick5 details[open]"), q = ([k, l, xs]) => `<div class="pickone"><span>${l}</span>${swChips(k, xs, m[k])}</div>`, rest = SWQ.slice(3);
  return `<div class="sec"><a class="btn" href="#swimmake">自分でメニューを作る</a></div><div class="sec"><div class="play pick5">${SWQ.slice(0, 3).map(q).join("")}<details${more ? " open" : ""}><summary>${rest.map(x => x[2].find(o => o[0] === m[x[0]])[1]).join("・")}・100m ${swClk(M.P)}　変える</summary>${rest.map(q).join("")}<div class="pickone"><span>100mを全力で泳ぐと（だいたいでOK）</span>${picked({ at: 'data-swpace="1"', l: "100mのタイム", v: M.P, xs: swSecs.map(x => [x, swClk(x)]) })}</div></details></div></div>
${swListHtml(M)}${swWhyHtml(m)}`;
}

// ===== タイムの画面 =====
let swSel = "", swNew = { s: "fr", d: 50, c: 25 }, swMsg = "";
const swMS = (id, t) => `<div class="swms"><label>分<input id="${id}m" inputmode="numeric" autocomplete="off" maxlength="3" placeholder="0" value="${t >= 60 ? Math.floor(t / 60) : ""}"></label><label>秒<input id="${id}s" inputmode="decimal" autocomplete="off" maxlength="5" placeholder="32.50" value="${t ? (t % 60).toFixed(2) : ""}"></label></div>`;
// 分と秒の欄を読む。空の分は0。おかしい数字はNaN
function swRead(id) { const a = $(id + "m").value.normalize("NFKC").trim(), b = $(id + "s").value.normalize("NFKC").trim(); if (!/^\d*$/.test(a) || !/^\d*(\.\d{1,2})?$/.test(b) || !(a + b)) return NaN; const m = +a || 0, s = +b || 0; return s < 60 || !m && s < 200 ? Math.round((m * 60 + s) * 100) / 100 : NaN; }
function swTimeHtml() {
  const xs = swAll(), best = swBest(xs), n = swNew, ds = swDists(n.s).filter(d => n.c === 25 || d !== 25 && !(n.s === "im" && d === 100)); if (!ds.includes(n.d)) n.d = ds[0];
  const form = `<div class="play"><h2>タイムを残す</h2><div class="pickone"><span>泳ぎ</span>${swChips("ns", Object.entries(SWST), n.s)}</div><div class="pickone"><span>プール</span>${swChips("nc", [[25, "25m"], [50, "50m"]], n.c)}</div><div class="pickone"><span>距離</span>${swChips("nd", ds.map(d => [d, d + "m"]), n.d)}</div><a class="link" href="#swimlab">ストップウォッチで測って残す</a><a class="link" href="#swimrace">目標のタイムからラップを出す</a>${swBook34.card}<form id="swForm" class="fields">${swMS("swN", 0)}<label for="swD">日にち<input id="swD" type="date" value="${new Date(today() * 864e5).toISOString().slice(0, 10)}" max="${new Date(today() * 864e5).toISOString().slice(0, 10)}"></label><button class="btn main" type="submit">残す</button></form><p id="swTOut" aria-live="polite">${swMsg}</p></div>`; swMsg = "";
  let list = `<div class="empty">まだタイムはありません。昔のベストも、日にちを変えて残せます。</div>`, one = "";
  if (best.size) {
    const ev = [...new Set([...best.keys()].map(k => k.split("-").slice(0, 2).join("-")))].sort((a, b) => { const f = k => { const [s, d] = k.split("-"); return Object.keys(SWST).indexOf(s) * 1e4 + +d; }; return f(a) - f(b); }), cell = k => { const b = best.get(k); return `<td>${b ? `<button class="link" type="button" data-swsel="${k}" aria-pressed="${k === swSel}">${swT(b.t)}</button>` : "–"}</td>`; };
    if (!best.has(swSel)) swSel = xs[xs.length - 1].k;
    list = `<table class="btable swbest"><thead><tr><th scope="col">種目</th><td>25mプール</td><td>50mプール</td></tr></thead><tbody>${ev.map(k => { const [s, d] = k.split("-"); return `<tr><th scope="row">${d}m ${SWST[s]}</th>${cell(k + "-25")}${cell(k + "-50")}</tr>`; }).join("")}</tbody></table><p class="note">タイムを押すと、これまでの伸びが見られます。</p>`;
    const h = xs.filter(x => x.k === swSel), day = new Map(); h.forEach(x => day.set(x.d, Math.min(x.t, day.get(x.d) || 1e9))); const pts = [...day].sort((a, b) => a[0] - b[0]), b = best.get(swSel), first = pts[0], e = b.e, per = e[1] > 100 ? `・100mあたり ${swT(b.t / e[1] * 100)}` : "";
    one = `<div class="sec" id="swOne"><h2>${swName(e)}</h2><p>ベスト <b>${swT(b.t)}</b>　${dstr(b.d)}${per}${swPts(e, swGet().sx) ? `・公式ポイント <b>${swPts(e, swGet().sx)}点</b>` : ""}</p>${pts.length > 1 && first[1] > b.t ? `<p>最初の記録から<b>${(first[1] - b.t).toFixed(2)}秒</b>速くなりました。</p>` : ""}${pts.length > 1 ? lineChart({ id: "sw-" + swSel, t: "タイム（下へ行くほど速い）", unit: "", fmt: swT, ser: [{ n: "タイム", c: 1, pts }], from: pts[0][0], to: pts[pts.length - 1][0] }) : `<p class="note">2日分たまると、グラフになります。</p>`}
    ${swBook34.history(h)}${e[0] !== "im" && e[1] >= 100 ? `<a class="btn" href="#swimrace" data-swaim="${swSel}" style="margin-top:12px">この種目の目標ラップを出す</a>` : ""}</div>`;
  }
  const css = ["25", "50"].map(c => [c, swCss("fr", c)]).filter(x => x[1]), wk = new Map(), mon = monOf(today()); logs().forEach(l => { if (l.dist && l.d >= mon - 49) wk.set(monOf(l.d), (wk.get(monOf(l.d)) || 0) + l.dist); }); const mx = Math.max(1, ...wk.values());
  return `<div class="sec">${form}</div><div class="sec"><h2>自己ベスト</h2>${list}${css.length ? `<p style="margin-top:10px">クロールのCSS（長く続けられる速さ）：${css.map(([c, p]) => `<b>100m ${swT(p)}</b>（${c}mプール）`).join("、")}</p>${refBox([R.waka, R.waka2, R.scottcs])}` : ""}</div>${one}${swPtsHtml(best)}${swSumHtml()}
  ${wk.size ? `<div class="sec"><h2>週に泳いだ距離</h2><div class="res">${bars([...wk].sort((a, b) => a[0] - b[0]).map(([d, v]) => [sday(d) + "〜", v / mx * 100, yen(v) + "m"]))}</div></div>` : ""}<div class="sec"><p class="note">25mプールはターンが多い分、同じ人でも速くなりやすいので、分けて残します。11人の研究では、最大の速さが25mプールのほうが約4.5%速い結果でした。泳いだ距離は<a class="link" href="#swimtoday">「今日」の画面</a>で残せます。記録は、この端末の中だけに残ります。</p>${refBox([R.keski])}</div>`;
}

// ===== 目標のラップ =====
function swRaceGet() { const r = swGet().r, s = ["fr", "br", "ba", "fl"].includes(r.s) ? r.s : "fr", ds = swDists(s).filter(d => d >= 100); return { s, d: ds.includes(+r.d) ? +r.d : 100, c: +r.c === 50 ? 50 : 25, x: [0, 1, 1.5, 2, 3].includes(+r.x) ? +r.x : 1.5, t: within(+r.t, 36, 7200) ? +r.t : 0 }; }
const swRaceSet = o => { const m = swGet(); m.r = o; swKeep(m); };
function swRaceHtml() {
  const o = swRaceGet(), b = swBest(swAll()).get(`${o.s}-${o.d}-${o.c}`);
  return `<div class="sec"><a class="link" href="#swimtime">タイムにもどる</a><div class="play"><h2>目標のタイムから、ラップを出す</h2><div class="pickone"><span>泳ぎ</span>${swChips("rs", Object.entries(SWST).filter(x => x[0] !== "im"), o.s)}</div><div class="pickone"><span>距離</span>${swChips("rd", swDists(o.s).filter(d => d >= 100).map(d => [d, d + "m"]), o.d)}</div><div class="pickone"><span>プール</span>${swChips("rc", [[25, "25m"], [50, "50m"]], o.c)}</div><div class="fields">${swMS("swR", o.t)}</div>${b ? `<p>いまのベストは <b>${swT(b.t)}</b></p>` : ""}<div class="pickone"><span>最初の50mを、ほかの50mより何秒速く入る？</span>${swChips("rx", [[0, "同じ"], [1, "1秒"], [1.5, "1.5秒"], [2, "2秒"], [3, "3秒"]], o.x)}</div><button class="btn main" type="button" data-swrace="1">ラップを出す</button></div></div><div id="swRes">${o.t ? swRaceRes(o, b) : ""}</div>`;
}
function swRaceRes(o, b) {
  const n = o.d / 50, p = (o.t + o.x) / n, laps = Array.from({ length: n }, (_, i) => i ? p : p - o.x); if (o.t / o.d < .36 || laps[0] <= 0 || o.t / o.d > 6) return `<div class="sec"><p>この距離のタイムとしては、合わないようです。分と秒を確かめてください。</p></div>`;
  const step = o.d > 400 ? 2 : 1, rows = []; let sum = 0, part = 0; laps.forEach((l, i) => { sum += l; part += l; if ((i + 1) % step === 0) { rows.push([(i + 1) * 50, part, sum]); part = 0; } });
  const gap = b ? b.t - o.t : 0, tip = o.d === 100 ? ["後半の50mが勝負", "国際大会の決勝に残った選手の分析では、100mは2本目の50mが最終タイムと強く関係していました。前半は、後半に落ちすぎない速さで入ります。", [R.roblap, R.mcgib]] : o.d <= 400 ? ["最初の50mは、ひかえめに", `4×200mリレーの716件の分析では、最初の50mを飛ばした人のほうが、200mが0.5〜0.9秒遅くなっていました。200mと400mでは、真ん中の区間が最終タイムと強く関係していました。`, [R.mcgibr, R.roblap, R.breen]] : ["同じラップを続けて、最後に上げる", "長い距離では、ラップのばらつきが小さいことと、最後に上げる力が大切だとまとめられています。", [R.mcgib]];
  return `<div class="sec"><h2>${o.d}m${SWST[o.s]} ${swT(o.t)}</h2><div class="kpi"><div><small>最初の50m</small><b>${swT(laps[0])}</b></div><div><small>そのあとの50m</small><b>${swT(p)}</b></div><div><small>100mあたり</small><b>${swT(o.t / o.d * 100)}</b></div></div>${gap > 0 ? `<p style="margin-top:10px">ベストまで、あと<b>${gap.toFixed(2)}秒</b>。50mごとに<b>${(gap / n).toFixed(2)}秒</b>ずつ縮める計算です。</p>` : b ? `<p style="margin-top:10px">もうこのタイムは出ています。もう少し上をねらえます。</p>` : ""}
  <table class="btable" style="margin-top:12px"><thead><tr><th scope="col">距離</th><td>${step * 50}mのラップ</td><td>通過</td></tr></thead><tbody>${rows.map(([d, l, s]) => `<tr><th scope="row">${d}m</th><td>${swT(l)}</td><td>${swT(s)}</td></tr>`).join("")}</tbody></table>
  <div class="reason"><b>${tip[0]}</b><p>${tip[1]}</p></div><div class="reason"><b>この速さに慣れる練習</b><p>${o.c === 25 ? `25mを${swT(p / 2)}、50mを${swT(p)}で、休みながらくり返します。` : `50mを${swT(p)}で、休みながらくり返します。`}25mごとに目標の音に合わせて練習した12人は、音がなくても、ねらったペースとのずれが小さくなりました。レースが速くなるかは調べていません。</p>${swSrc(["DhRgTa5nHVs"])}</div>${refBox(tip[2])}<p class="note" style="margin-top:10px">最初の50mの差は、飛び込みの分などを自分で決めるためのもので、論文で決まった数字ではありません。同じ人でも、泳ぎやプールで合うペースは変わります。${EACH}</p></div>`;
}

// ===== 泳ぎのコツ =====
const SWTIP = {
  fr: ["クロール", [["息つぎは、頭を上げずに体の回転で", "頭を前に上げると、脚が沈みやすくなります。", ["クロールで呼吸を意識すると、リズムが崩れる", "クロールで脚が沈む原因はキック不足？"]], ["1かきで長く進む", "速い選手は、1かきで長く進んでいました。", ["DhMyTX-x2JE"]], ["キックは、姿勢のためにも打つ", "25m全力では、腕だけより最高速度が約10%上がりました。ただし酸素を多く使うので、長い距離では打ちすぎに注意です。", ["DfeDBAxhcna"]], ["100mの後半は、かくリズムをそろえる", "若い経験者32人では、上位の選手ほど、かく間隔のばらつきが小さい結果でした。", ["DgRxo1YpAaN"]]]],
  br: ["平泳ぎ", [["進んでいない時間を短くする", "腕を前へ戻す時間、かき終わりからけるまでの間、長すぎるのびの3つです。", ["平泳ぎはどこを短くすべき？", "平泳ぎで短くしたい3つの時間"]], ["のびの長さは、速さで変える", "競泳選手は、ゆっくりのときはのびをとり、全力ではのびを縮めていました。", ["DgXCIl5Mf_w"]], ["リズムを最後まで同じに", "男子23人の100mでは、リズムが安定した泳ぎがいちばん多く、記録もよい傾向でした。", ["Dgg5zkQwSCq"]]]],
  ba: ["背泳ぎ", [["速く泳いでも、体の回転は残す", "男子10人の研究では、クロールは速いほど回転が小さくなり、背泳ぎでは肩と腰の回転が保たれていました。", ["DgAOn4TA698"]], ["スタートは、股関節から伸ばす", "全国レベルの11人では、股関節から伸ばすと5mまでがいちばん速く、ひざからがいちばん遅い結果でした。", ["DfWcwNKkvxY"]], ["足かけは、水面より少し高めに", "足かけを使うと、5mと15mが速くなりました。", ["DgewkVpvqaN"]]]],
  fl: ["バタフライ", [["呼吸は、毎回でも2回に1回でも", "女子8人の25m全力では、速さに明確な差はありませんでした。リズムが合うほうを選べます。", ["Dev9YDwFOsB"]], ["腹筋だけで打たない", "ドルフィンキックは、体の中心から骨盤、ひざ、足首へとつなげます。", ["ドルフィンは腹筋で打つ？"]]]],
  st: ["スタート", [["反応より、前へ飛び出す速さ", "15mまでのタイムには、反応の速さより、前への飛び出しの速さが大切でした。", ["スタートは反応速度と飛び出し速度、どっちが大事？"]], ["入水したら、まず伸びる", "キックは6mを過ぎてからが目安です。0.5mより深いほうが、水面のすぐ下より抵抗が小さくなりました。", ["DgTmZ6rl1pS"]], ["脚の置き方は、慣れたほうで", "15人の研究では、慣れた脚の置き方のほうが15mが速い結果でした。", ["DgoF2eySL4X"]]]],
  tu: ["ターン", [["壁に近づきすぎず、ひざは約90度", "18人の研究で、いちばん速かった形です。ふだんより少しだけ壁から離れた位置でした。", ["Dfoi3hzkmiI"]], ["ける時間は、短すぎても長すぎてもだめ", "短くしすぎると、壁を出る速さが落ちます。", ["Dfoi3hzkmiI"]]]],
  do: ["ドルフィン", [["足先のスピードを上げる", "速さの差の72%は、足先のいちばん速い瞬間の速さで説明できました。", ["DgpDuMhu7XV"]], ["テンポを上げすぎない", "男子8人では、自分に合うテンポより速く打っても、速くなりませんでした。", ["DfePScDkh_m"]], ["足首は、柔らかさだけでなく力も", "足首の動きをテープで制限すると、約5〜6%遅くなりました。ストレッチで広げても、速くはなりませんでした。", ["Dfthhlzh4Ky"]]]],
  go: ["道具", [["フィンで速くなっても、実力は別に見る", "フィンをつけると速さも泳ぎ方も変わります。外した後も速くなるかは、まだ分かっていません。", ["Dg4uK7GwqjP"]], ["パドルは、ひとかきが長くなる", "大きいほど1かきの距離がのび、腕の回転は遅くなりました。", ["Dgq_TaIMjm-"]]]],
  up: ["アップ", [["泳ぐ10〜20分前までに終える", "100m自由形では、待ち時間10分のほうが20分より速い結果でした。", ["レース前のアップは何分前までにやる？", "Df3vHhjEhMj"]], ["待つ間は、冷やさない", "30分待つ間に、暖かい服を着たり、陸上で軽く動いたりすると、100mが速くなった研究があります。", ["Dfg2fd_hwhk", "DgRdCQSN2iv"]], ["長ければよいわけではない", "男子40人では、背泳ぎ・平泳ぎ・バタフライは、アップ1200mのほうが1800mより速い結果でした。", ["DfEWlTvEar2"]]]],
};
let swTk = "fr";
const swTipHtml = () => `<div class="sec"><a class="btn main" href="#swimfix" style="margin-bottom:14px">悩みから選ぶ（沈む・苦しい・進まない）</a>${swChips("tip", Object.entries(SWTIP).map(([k, x]) => [k, x[0]]), swTk)}<div style="margin-top:8px">${SWTIP[swTk][1].map(([t, d, ids]) => `<div class="reason"><b>${t}</b><p>${d}</p>${swSrc(ids)}</div>`).join("")}</div><p class="note" style="margin-top:12px">${EACH}</p><a class="btn" href="#t-${encodeURIComponent("水泳")}" data-swpapers="1" style="margin-top:12px">水泳の研究を全部見る</a></div>`;

// ===== 画面 =====
const SWTAB = [["swimtoday","今日"],["swim","自動"],["swimmake","自作"],["swimtime","記録"],["swimlab","計時"]], SWCTAB = [["swimmake","自作"],["swimteam","名簿"],["swimlab","計時"],["swimlanes","班分け"],["swimlesson","指導案"]]; let swAt = "swim";
function openSwim(h) {
  swAt = h.split("-")[0]; if (h.startsWith("swimfix-")) swFixK = Object.hasOwn(SWFIX, h.slice(8)) ? h.slice(8) : ""; else if (h === "swimfix") swFixK = ""; if (/^swim(lesson|team|lanes)$/.test(h)) swRole("coach"); else if (/^swim(today|time|race|meet)?$/.test(h)) swRole("me");
  const tail=swAt==="swimtoday"?'<div class="sec"><button type="button" data-tools="story" data-s31="swim" class="btn">練習を画像にする</button></div>':'';
  openPage("水泳","",swim52.shell()+'<div id="swBox"></div>'+tail,h); const at = { swimrace: "swimtime", swimmeet: "swimtoday" }[swAt] || swAt, coach = swGet().ro === "coach", tabs = coach ? SWCTAB : SWTAB, cur = ["swimfix","swimtip"].includes(at) ? coach?"swimlesson":"swimtoday" : at;
  document.querySelector("#v-page .top .in").innerHTML = `${modeSw()}<h1 class="vh">水泳</h1><div class="rolesw" role="group" aria-label="だれが使う">${[["me", "泳ぐ人"], ["coach", "コーチ"]].map(([k, l]) => `<button type="button" data-swrole="${k}" aria-pressed="${coach === (k === "coach")}">${l}</button>`).join("")}</div><nav class="seg swseg" aria-label="水泳の中">${tabs.map(([k, l]) => `<a href="#${k}"${k === cur ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>`; swim52.start(); swDraw();
}
function swDraw() { const b = $("swBox"); if (!b) return; const y = scrollY, ok = mpUnlocked(); b.innerHTML = swAt === "swimtoday" ? swTodayHtml() : swAt === "swimtime" ? swTimeHtml() : swAt === "swimtip" ? swTipHtml() : swAt === "swimlab" ? swLabHtml() : swAt === "swimfix" ? swFixHtml() : swAt === "swimmeet" ? swMeetHtml() : swAt === "swimteam" ? swTeamHtml() : /^swimles|^swimlan|^swimmake/.test(swAt) && !ok ? `<div class="sec">${mpOffer("coach")}</div><div class="sec"><a class="btn" href="#swimteam">名簿とまとめて計時を使う（無料）</a></div>` : swAt === "swimmake" ? window.swim44.entry+smHtml() : swAt === "swimlesson" ? swLessonHtml() : swAt === "swimlanes" ? swLanesHtml() : !ok ? `<div class="sec">${mpOffer("swim")}</div>` : swAt === "swimrace" ? swRaceHtml() : swMenuHtml(swGet()); if(swAt==="swimtime") swBook34.live(); swim52.attach(); scrollTo(0, y); }

// 水泳内の入口。保存するのは道具の識別子だけ。入力途中の数値とメモはこのページのメモリに置く。
// 出発の予定を秒針で確認する。計時器や練習記録には書き込まない。
const swimClock70=(()=>{
 let last={cycle:'1:15',start:'45',reps:'8',place:'1',gap:'5',index:0};
 const pad=n=>String(n).padStart(2,'0');
 const duration=n=>Math.floor(n/60)+':'+pad(n%60);
 const clean=v=>String(v).normalize('NFKC').trim();
 const nat=(v,min,max)=>{const s=clean(v);return /^\d+$/.test(s)&&+s>=min&&+s<=max?+s:null};
 function plan(v){
  const m=clean(v.cycle).match(/^(\d{1,2}):([0-5]\d)$/);
  const cycle=m?+m[1]*60+ +m[2]:nat(v.cycle,1,3599);
  const start=nat(v.start,0,59),reps=nat(v.reps,1,100),place=nat(v.place,1,20),gap=place===1?0:nat(v.gap,1,60);
  if(!cycle)return 'サークルは1〜3599秒。例　1分15秒は「1:15」か「75」';
  if(start==null)return '先頭が出る秒針の位置を0〜59で入力してください。';
  if(!reps)return '本数を1〜100で入力してください。';
  if(!place)return '自分の順番を1〜20で入力してください。';
  if(gap==null)return '前の人との間隔を1〜60秒で入力してください。';
  const offset=(place-1)*gap;
  if(offset>=cycle)return '先頭の次の出発と重なります。間隔や順番を見直してください。';
  const rows=Array.from({length:reps},(_,i)=>{
   const t=offset+i*cycle;
   return {second:(start+t)%60,t};
  });
  return {start,cycle,place,offset,rows};
 }
 function open(){
  if($('poolClock70'))return;
  const el=document.createElement('dialog');
  el.id='poolClock70';el.setAttribute('aria-labelledby','pc70title');
  const field=(k,title,max)=>'<label>'+title+'<input type="text" autocomplete="off" maxlength="'+max+'" inputmode="'+(k==='cycle'?'text':'numeric')+'" data-c70val="'+k+'"></label>';
  const btn=(k,text)=>'<button type="button" data-c70="'+k+'">'+text+'</button>';
  el.innerHTML='<header><h2 id="pc70title">出発秒の早見表</h2>'+btn('close','閉じる')+'</header>'+
   '<div class="pc70pad"><p>プールの秒針で出発を確認。選んだ本からカウントもできます。</p>'+
   '<div class="pc70fields">'+field('cycle','サークル',5)+field('start','先頭の秒',2)+field('reps','本数',3)+'</div>'+
   '<div class="pc70cycle">'+[45,60,75,90,120].map(n=>btn(duration(n),duration(n))).join('')+'</div>'+
   '<details><summary>時差スタート　<span id="pc70order"></span></summary><div class="pc70fields">'+field('place','自分は何番目？',2)+field('gap','間隔（秒）',2)+'</div></details>'+
   '<div id="pc70msg" role="status"></div><div id="pc70answer">'+
   '<div id="pc70next" aria-live="polite"></div><div class="pc70move">'+btn('prev','‹ 前の本')+btn('next','次の本 ›')+'</div>'+
   btn('pace72','この本からカウント　›')+'<div id="pc70grid" aria-label="本数を選ぶ"></div>'+btn('copy','出発表をコピー')+'</div></div>';
  document.body.append(el);
  const get=k=>el.querySelector('[data-c70="'+k+'"]'),fields=Array.from(el.querySelectorAll('input'));
  for(const field of fields)field.value=last[field.dataset.c70val];
  const extra=el.querySelector('details');extra.open=+last.place>1;
  let p,index=last.index;
  function select(i){
   index=last.index=Math.max(0,Math.min(i,p.rows.length-1));
   const row=p.rows[index],n=p.rows[index+1];
   $('pc70next').innerHTML='<div><small>'+(index+1)+' / '+p.rows.length+' 本目の秒針</small><strong>'+pad(row.second)+'<span>秒</span></strong><small>先頭の1本目から '+duration(row.t)+'</small></div>'+
    '<div class="pc70dial" aria-hidden="true"><i style="transform:rotate('+row.second*6+'deg)"></i></div>'+
    '<b>'+(n?'次は '+pad(n.second)+' 秒　／　'+(p.cycle>=60?Math.floor(p.cycle/60)+'分':'')+(p.cycle%60?p.cycle%60+'秒':'')+'後':'最後の出発')+'</b>';
   get('prev').disabled=!index;get('next').disabled=!n;
   $('pc70grid').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));
  }
  function update(i){
   const v=Object.fromEntries(fields.map(f=>[f.dataset.c70val,f.value]));
   p=plan(v);
   const bad=typeof p==='string';
   $('pc70msg').textContent=bad?p:'';
   $('pc70answer').hidden=bad;
   $('pc70order').textContent=bad?'設定を確認':p.place===1?'先頭':p.place+'番目・'+p.offset+'秒後';
   if(bad)return;
   last={...v,index:i};
   $('pc70grid').innerHTML=p.rows.map((r,i)=>btn(i,'<small>'+(i+1)+'本目</small>'+pad(r.second)+'秒')).join('');
   select(i);
  }
  async function copy(text){
   try{await navigator.clipboard.writeText(text);if(el.isConnected)$('pc70msg').textContent='出発表をコピーしました。'}
   catch{
    if(!el.isConnected)return;
    const edit=document.createElement('textarea');
    edit.readOnly=true;edit.rows=4;edit.value=text;edit.setAttribute('aria-label','コピーする出発表');
    el.querySelector('#pc70msg').textContent='この端末では下の表を選択してコピーしてください。';
    el.querySelector('#pc70msg').append(edit);edit.focus();edit.select();
   }
  }
  const close=()=>el.close();
  el.onclose=()=>{window.removeEventListener('hashchange',close);el.remove()};
  window.addEventListener('hashchange',close);
  el.oninput=()=>update(0);
  el.onclick=e=>{
   const b=e.target.closest('[data-c70]');if(!b)return;
   const k=b.dataset.c70;
   if(k==='close')close();
   else if(k.includes(':')){fields[0].value=k;update(0)}
   else if(typeof p==='string')return;
   else if(k==='pace72')window.swim35.fromTable(el,{cycle:p.cycle,place:'早見表',order:p.place,offset:p.offset,reps:p.rows.length,index,start:p.start});
   else if(k==='copy')copy('サークル '+duration(p.cycle)+' × '+p.rows.length+'本　先頭 '+pad(p.start)+'秒　'+p.place+'番目（+'+p.offset+'秒）\n'+p.rows.map((r,i)=>(i+1)+'本目　'+pad(r.second)+'秒　先頭の1本目から '+duration(r.t)).join('\n'));
   else{
    select(k==='next'?index+1:k==='prev'?index-1:+k);
    const card=$('pc70next'),top=el.querySelector('header').getBoundingClientRect().bottom;
    const diff=card.getBoundingClientRect().top-top;
    if(diff<0)el.scrollTop+=diff-6;
   }
  };
  update(index);el.showModal();
 }
 return {open};
})();

const swim52=(()=>{
 const entries=[
  ['watch','1人のタイムを測る','ストップウォッチ・通過ラップ・目標との差','計時',0,'個人 ゴール 測定'],
  ['repeat','反復タイム表','何本も測る・時差出発・個人レポート','計時',0,'計る 選手 何人 集計 反復 コーチ'],
  ['lane','コース別ラップ','一斉スタートで複数人の通過を取る','計時',0,'同時 レーン コーチ 複数人'],
  ['team','チーム計時','人数とコース数から振り分けて測る','計時',0,'20人 レーン 何人 コーチ'],
  ['clock70','出発秒の早見表','秒針の位置・自分の順番に合わせて確認','合図',0,'出発早見表 サークル早見表 時差 何秒 時計'],
  ['pace','ペースクロック','練習を再生・サークルに合わせて出発','合図',0,'一定 スタート 時計'],
  ['pulse','一定間隔の合図','秒やテンポを指定して繰り返す','合図',0,'音 ピー リズム スタート'],
  ['random','ランダムスタート','待ち時間を変えて反応の練習','合図',0,'音 ピー 合図'],
  ['cue61','自作の声かけ練習','合図と答えを時間差で出す・復唱・復習','合図',0,'掛け声 読み上げ 音声 台本 ポーズ コール'],
  ['cycle71','次のサークル表','実測と休みからコース別の出発表を試算','練習',0,'サークル組み直し 次の組分け 泳力別サークル 時差 ペース 休憩 反復'],
  ['pool','ペースを決める','持ちタイム・出発間隔・レーンの計算','練習',0,'泳力 グループ ペース試算'],
  ['auto','自動メニュー','時間・泳ぎ・目的で決める','練習',1,'練習メニュー'],
  ['create','自作メニュー','セットを組む・保存した練習を見る','練習',1,'練習メニュー 自分で 作成'],
  ['check','プール用チェック表','自作の練習で泳いだ本数を確認','練習',1,'進み具合 途中 続き 数える'],
  ['adjust','自作の時間調整','練習できる時間に合わせて組み替える','練習',1,'短縮'],
  ['lesson','指導案','テーマを決めてレッスンを組む','チーム',1,'コーチ 練習'],
  ['attendance','今日の出欠','名簿・参加者の確認からまとめて計時へ','チーム',0,'登録 コーチ 来た人'],
  ['call62','大会の招集ボード','次に呼ぶ選手・組ごとの進行と重なり','チーム',0,'試合 コーチ 集合 呼出 競技 順番 タイムテーブル 予定'],
  ['pb','チームのベスト表','名簿のタイムを種目ごとに確認','チーム',0,'コーチ 記録'],
  ['rank','チーム順位','ランキングを確認','チーム',0,'コーチ 比較'],
  ['group','コース分け','泳力や人数で班を決める','チーム',1,'レーン 班分け'],
  ['relay','リレーの組み合わせ','チームの出場順を考える','チーム',0,'メドレー'],
  ['distance','泳いだ練習を残す','距離・時間・メモ・本数からの計算','記録',0,'今日 練習記録 何メートル'],
  ['time','タイムを残す','種目別の記録・自己ベスト・伸び','記録',0,'履歴 秒 グラフ'],
  ['strokes','かく回数','ストローク・SWOLFの記録','記録',0,'テンポ 回数'],
  ['split','ラップ比較','前後半の差・2回のレースを比較','記録',0,'分析 区間 失速 通過'],
  ['trial','前回と比べる','同じ泳ぎと距離の記録を振り返る','記録',0,'分析 比較'],
  ['story','練習のストーリー','記録から画像・動画を作る','記録',0,'写真 ストーリーズ'],
  ['meet','大会の予定','当日の時間割と持ち物','大会・技術',0,'試合'],
  ['race','目標のラップ','レースの通過タイムを決める','大会・技術',1,'ペース 試合'],
  ['tips','泳ぎのコツ','泳法ごとのポイント','大会・技術',0,'クロール 平泳ぎ 背泳ぎ バタフライ'],
  ['fix','泳ぎの悩み','沈む・苦しい・進まないとき','大会・技術',0,'コツ 技術'],
  ['land','陸トレ','水泳のための筋トレ','大会・技術',0,'飛び込み 陸上']
 ];
 const get=k=>entries.find(e=>e[0]===k);
 const member=()=>mpUnlocked();
 const role=()=>swGet().ro==='coach'?'coach':'me';
 const key=()=> 'mp-swim-pins-52-'+role();
 const pins=()=>{const a=load(key(),[]);return Array.isArray(a)?[...new Set(a.filter(k=>get(k)))].slice(0,3):[]};
 const cats=()=>role()==='coach'?['計時','チーム','合図','練習','記録','大会・技術']:['練習','合図','計時','記録','大会・技術','チーム'];
 const fixed={auto:'swim',create:'swimmake',lesson:'swimlesson',group:'swimlanes',time:'swimtime',meet:'swimmeet',race:'swimrace',tips:'swimtip',fix:'swimfix',land:'aim-swim',relay:'relay'};
 const modal={cycle71:['pool71'],pace:['swim35'],pulse:['swim36','pulse'],random:['swim36','random'],cue61:['cue61'],call62:['call62'],check:['pool39'],adjust:['swim44'],lane:['swim38'],repeat:['swim42']};
 const studio={pool:'pool',split:'splits',trial:'trial',rank:'rank',story:'story'};
 const ids={distance:['sw-d','sw-t','sw-m'],time:['swNm','swNs','swD','sw34raw','sw34kind','sw34start','sw34memo']};
 const pages={distance:'swimtoday',time:'swimtime'};
 const formIds={distance:'swimForm',time:'swForm'};
 const drafts={distance:null,time:null};
 const fields=k=>ids[k].map(id=>$(id)?.value??'');
 const integer=(v,max)=>{const s=String(v).normalize('NFKC').trim();return /^\d+$/.test(s)&&+s>=1&&+s<=max?+s:0};
 let cat='',term='',target='',delta=null,back=null;
 const btn=(op,label,extra='')=>'<button type="button" data-s52="'+op+'" '+extra+'>'+label+'</button>';
 const note=t=>{if($('pool52Status'))$('pool52Status').textContent=t};
 const ongoing=()=>swAt==='swimlab'&&!!(SWL.run||SWL.end)||swAt==='swimteam'&&!!CWT.run;
 function shell(){
  return '<div id="pool52Bar"><div id="pool52Hold"></div><div id="pool52Pins"></div>'+
  '<details class="aid48 swim48" id="pool52Tools"><summary id="pool52Open"><b>水泳の道具</b><span>'+(role()==='coach'?'計時・出欠・指導':'合図・比較・大会')+'</span></summary>'+
  '<div id="pool52Shelf"><input id="pool52Query" type="search" maxlength="48" aria-label="水泳の道具を検索" placeholder="例　ラップ、合図、出欠" autocomplete="off">'+
  '<div id="pool52Cats" role="group" aria-label="目的で絞る"></div><p id="pool52Status" role="status"></p><div id="pool52Rows"></div></div></details><button type="button" id="pc70quick" data-s52="go:clock70" aria-haspopup="dialog">出発早見表　›</button></div>';
 }
 const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
 function rows(){
  if(!$('pool52Rows'))return;
  const p=pins(),paid=member(),words=norm(term).trim().split(/\s+/).filter(Boolean);
  const list=entries.filter(a=>words.length?words.every(w=>norm(a.slice(1).join(' ')).includes(w)):cat==='固定'?p.includes(a[0]):a[3]===cat);
  $('pool52Cats').innerHTML=[...cats(),...(p.length?['固定']:[])].map(s=>btn('cat:'+s,s==='固定'?'★':s,'aria-label="'+(s==='固定'?'固定した道具':s)+'" aria-pressed="'+(!words.length&&s===cat)+'"')).join('');
  $('pool52Rows').innerHTML=list.map(([k,n,h,,lock])=>{
   const on=p.includes(k);
   const cues=k==='pace'?'data-swim35':k==='pulse'||k==='random'?'data-swim36="'+k+'"':'';
   return '<div class="s52row">'+btn('go:'+k,'<b>'+n+(lock&&!paid?'<em>会員</em>':'')+'</b><small>'+h+'</small>',cues)+
    btn('pin:'+k,on?'★':'☆','aria-pressed="'+on+'" aria-label="'+n+'の固定を'+(on?'外す':'追加')+'"')+'</div>';
  }).join('')||'<p>見つかりません。短い言葉に変えるか、目的を選んでください。</p>';
  note(words.length?'検索結果 '+list.length+'件　すべての目的から検索':'☆でよく使う道具を上に固定　'+p.length+' / 3');
 }
 function refresh(){
  if(!$('pool52Bar'))return;
  $('pool52Bar').hidden=!!ongoing();
  if(ongoing())return;
  const p=pins(),paid=member(),hold=[];
  if(SWL.run||SWL.end){
   const a=SWL.run;
   hold.push(['watch',a?'1人の計時に戻る':'未保存のタイムを見る',SWST[SWL.s]+' '+SWL.d+'m ・ '+(a?a.laps.length*SWL.u+'m通過':'ゴール済み')]);
  }
  if(CWT.run){const q=CWT.run;hold.push(['attendance','名簿の計時に戻る',q.log.length+' / '+q.ids.length+'人を計測済み'])}
  const pending=paid&&swAt!=='swimmake'&&window.pool39?.pending?.();
  if(pending)hold.push(['check','チェック表を再開',yen(pending.meters)+'m 済み ・ 残り '+yen(pending.todo)+'m']);
  for(const k of ['distance','time'])if(drafts[k]&&pages[k]!==swAt)hold.push([k,k==='distance'?'距離の入力に戻る':'タイムの入力に戻る','この画面の下書き ・ 未保存']);
  $('pool52Hold').innerHTML=hold.map(([k,n,h])=>btn('go:'+k,'<span><b>'+n+'</b><small>'+h+'</small></span><i aria-hidden="true">›</i>')).join('');
  $('pool52Pins').innerHTML=p.map(k=>btn('go:'+k,get(k)[1]+(get(k)[4]&&!paid?'（会員）':''))).join('');
  if($('pool52Tools').open)rows();
 }
 function pin(k){
  if(!get(k))return;
  const list=pins(),remove=list.includes(k);
  if(!remove&&list.length>=3){note('3個まで固定できます。先に★を押して1個外してください。');return}
  const next=remove?list.filter(x=>x!==k):list.concat(k);
  if(!keep(key(),next)){note('端末に保存できませんでした。');return}
  if(cat==='固定'&&!next.length)cat=cats()[0];
  refresh();note(get(k)[1]+(remove?'の固定を外しました。':'を固定しました。')+'　'+next.length+' / 3');
  $('pool52Rows').querySelector('[data-s52="pin:'+k+'"]')?.focus({preventScroll:true});
 }
 function direct(data){
  const b=document.createElement('button');b.type='button';b.hidden=true;Object.assign(b.dataset,data);
  document.body.append(b);try{b.click()}finally{b.remove()}
 }
 function reveal(){
  if(!target)return;
  const b=$(formIds[target]);
  target='';
  if(b)requestAnimationFrame(()=>{if(b.isConnected)b.scrollIntoView({block:'center',behavior:'instant'})});
 }
 function go(k){
  const item=get(k);if(!item)return;
  const locked=item[4]&&!member();
  if((k==='lane'||k==='repeat')&&CWT.run)k='attendance';
  const same=(k==='watch'||k==='strokes')&&swAt==='swimlab';
  if(same&&SWL.at==='tempo'&&SWP.on)swBeatStop();
  if(k==='strokes'&&(SWL.run||SWL.end))k='watch';
  if(k==='watch'||k==='strokes')SWL.at=k==='watch'?'watch':'count';
  const href=locked?fixed[k]||'swimmake':fixed[k]||({watch:'swimlab',strokes:'swimlab',attendance:'swimteam',pb:'swimteam',distance:'swimtoday'})[k];
  const roster=$('tmForm');
  if(href&&roster?.elements.n?.value.trim()&&!confirm('まだ名簿に追加していない入力があります。入力を破棄して移動しますか？'))return;
  if(href==='swimteam'&&!CWT.run){CWT.tab=k==='pb'?'best':'in';CWT.day=0}
  $('pool52Tools').open=false;
  if(href){
   target=pages[k]===href?k:'';
   if(location.hash!=='#'+href){location.hash=href;return}
   if(same||href==='swimteam')swDraw();
   window.scrollTo({top:0,behavior:'instant'});reveal();return;
  }
  if(k==='clock70'){swimClock70.open();return}
  if(modal[k]){
   const [service,param]=modal[k];
   if(param)window[service].open(param);else window[service].open();
  }else if(k==='team')direct({pool:'custom'});
  else if(studio[k])direct({tools:studio[k],...(k==='story'?{s31:'swim'}:{})});
 }
 function showDraft(k){
  const host=$('pool52Draft'+k);if(!host)return;
  const d=drafts[k];
  host.hidden=!d;
  if(!d)return;
  const old=k==='distance'&&d.day!==today();
  host.innerHTML='<small>'+(old?'日付が変わりました。内容を確認してください。':'入力中 ・ 再読み込みで消えます')+'</small>'+btn('discard:'+k,'下書きを消す');
 }
 function track(k){
  if(!$(formIds[k]))return;
  const a=fields(k),is= k==='time'?a.some((v,i)=>i!==2&&v.trim()):a.some(v=>v.trim());
  drafts[k]=is?{day:drafts[k]?.day??today(),a,open:k==='time'&&$('sw34raw')?.closest('details')?.open}:null;
  showDraft(k);
 }
 function discard(k){
  if(!drafts[k]||!$(formIds[k])||!confirm('入力中の下書きを消しますか？ 保存した記録は残ります。'))return;
  drafts[k]=null;
  for(const id of ids[k])if($(id))$(id).value=id==='swD'?new Date(today()*864e5).toISOString().slice(0,10):'';
  if(k==='time')swBook34.live();else{delta=null;back=null;distance()}
  showDraft(k);
 }
 function distance(){
  if(!$('pool52Calc'))return;
  const d=integer($('pool52D').value,5000),n=integer($('pool52N').value,100),s=integer($('pool52S').value,100),sum=d*n*s;
  const raw=$('sw-d').value.trim(),base=integer(raw,50000),ok=sum>0&&sum<=50000;
  const plus=ok&&base>0&&base+sum<=50000;
  $('pool52Eq').textContent=!ok?'1本は1〜5000m、本数・セットは各1〜100の整数で、合計50000mまでです。':d+'m × '+n+'本 × '+s+'組 ＝ '+yen(sum)+'m';
  const use=$('pool52Use'),add=$('pool52Add');
  use.textContent=raw?'距離を置き換える':'距離欄に入れる';use.disabled=!ok;
  add.hidden=!raw;add.disabled=!plus;add.textContent=plus?'足して '+yen(base+sum)+'m':'加算できません';
  $('pool52Back').hidden=!back;
  delta={raw,base,sum,ok,plus};
 }
 function put(k){
  if(!$('pool52Calc'))return;
  distance();
  const f=$('sw-d'),{raw,base,sum,ok,plus}=delta;
  if(k==='back'){
   if(!back||f.value!==back.next)return;
   f.value=back.prev;back=null;
  }else{
   if(!ok||k==='add'&&!plus)return;
   if(k==='use'&&raw&&!confirm('距離欄を '+sum+'m に置き換えますか？'))return;
   back={prev:f.value,next:String(k==='add'?base+sum:sum)};f.value=back.next;
  }
  track('distance');distance();
  $('pool52Eq').textContent='距離欄に反映しました。まだ履歴に保存していません。';
 }
 function attach(){
  refresh();
  if(swAt==='swimmake'){
   // 時間調整と進行を同じ段に。もとのボタンと再開表示をそのまま使う。
   const change=$('swBox').querySelector('[data-swim44]'),paper=$('p39Entry');
   if(change&&paper){
    const row=document.createElement('div'),a=change.parentNode,b=paper.parentNode;
    row.className='sm70row';
    a.before(row);row.append(a,b);
   }
  }
  for(const k of ['distance','time']){
   const f=$(formIds[k]);if(!f||swAt!==pages[k])continue;
   const d=drafts[k];
   if(d){
    ids[k].forEach((id,i)=>{if($(id))$(id).value=d.a[i]});
    if(k==='time'){if(d.open)$('sw34raw').closest('details').open=true;swBook34.live()}
   }
   f.insertAdjacentHTML('beforeend','<div class="s52draft" id="pool52Draft'+k+'" hidden></div>');
   if(k==='distance'){
    $('sw-d').closest('label').insertAdjacentHTML('afterend',
      '<details id="pool52Calc"><summary>本数から距離を計算</summary><div class="s52fields">'+
      [['D','1本（m）','50'],['N','本数',''],['S','セット','1']].map(([id,n,v])=>'<label>'+n+'<input type="text" id="pool52'+id+'" inputmode="numeric" maxlength="5" autocomplete="off" value="'+v+'"></label>').join('')+
      '</div><p id="pool52Eq" role="status"></p><div class="s52actions">'+btn('use','距離欄に入れる','id="pool52Use"')+btn('add','足す','id="pool52Add"')+btn('back','元に戻す','id="pool52Back"')+'</div></details>');
    back=null;distance();
   }
   showDraft(k);
  }
  reveal();
 }
 function start(){
  cat=cats()[0];term='';
  const d=$('pool52Tools');
  d.addEventListener('toggle',()=>{if(d.open)rows()});
  $('pool52Query').oninput=e=>{term=e.target.value;rows()};
 }
 document.addEventListener('click',e=>{
  const x=e.target.closest('[data-s52]');
  if(!x)return;
  const [op,k]=x.dataset.s52.split(':');
  if(op==='cat'){term='';cat=k;$('pool52Query').value='';rows();$('pool52Cats').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}
  if(op==='pin')pin(k);
  if(op==='go'){
   if(x.matches('[data-swim35],[data-swim36]'))$('pool52Tools').open=false;
   else go(k);
  }
  if(op==='discard')discard(k);
  if(['use','add','back'].includes(op))put(op);
 });
 function change(e){
  if(e.target.closest?.('#pool52Calc')){distance();return}
  if(ids.distance.includes(e.target.id)){
   if(e.target.id==='sw-d'){back=null;distance()}
   track('distance');
  }else if(ids.time.includes(e.target.id))track('time');
 }
 document.addEventListener('input',change);
 document.addEventListener('change',change);
 document.addEventListener('submit',e=>{
  const f=e.target,k=f.id==='swimForm'?'distance':f.id==='swForm'?'time':'';
  if(!k)return;
  if(k==='distance'){
   const t=$('sw-t').value.trim(),d=integer($('sw-d').value,50000);
   const bad=!d?'泳いだ距離は1〜50000mの整数で入力してください。':t&&!integer(t,600)?'時間は1〜600分の整数で入力するか、空欄にしてください。':'';
   if(bad||drafts[k]&&drafts[k].day!==today()&&!confirm('日付が変わりました。この練習を今日の記録として残しますか？')){
    e.preventDefault();e.stopImmediatePropagation();swSay('swimOut',bad||'保存していません。');return;
   }
  }
  const pending=drafts[k];
  drafts[k]=null;
  // 成功時の再描画は既存のsubmit処理。ブラウザのイベント伝搬後に失敗時だけ戻す。
  setTimeout(()=>{if(f.isConnected&&pending&&!drafts[k]){drafts[k]=pending;showDraft(k)}},0);
 },true);
 document.addEventListener('pool39closed',refresh);
 return {shell,start,attach,track,pending:()=>!!(drafts.distance||drafts.time||SWL.end)};
})();
const swSay = (id, t) => { const o = $(id); if (o) o.textContent = t; };
document.addEventListener("click", e => {
  const b = e.target.closest("button, a"); if (!b) return; const D = b.dataset;
  if (D.swset) {
    const [k, v] = D.swset.split(":"), m = swGet();
    if (k === "tip") swTk = v;
    else if (k[0] === "n" && k.length === 2) { swNew = { ...swNew, [k[1]]: k === "ns" ? v : +v }; swBook34.redraw(); return; }
    else if (k[0] === "r" && k.length === 2) { const t = swRead("swR"), o = swRaceGet(); o[k[1]] = k === "rs" ? v : +v; o.t = k === "rx" && t > 0 ? t : k === "rs" || k === "rd" ? 0 : o.t; swRaceSet(o); }
    else { if (k === "s" || k === "l") m.p = 0; m[k] = v; swKeep(m); }
    swDraw();
  }
  else if (D.swgo) {
    const x = swMake(swCur()).B[+D.swgo]; if (!x) return; try { beep = beep || new (window.AudioContext || window.webkitAudioContext)(); beep.resume(); } catch (z) { beep = null; }
    hiStop(); stopTimer(); HI.run = { n: `${x.h} ${x.d}m×${x.n}本`, swim: swAt, ph: [["準備", 10, "p"], ...Array.from({ length: x.n }, () => [`${x.d}m`, x.c, "w"])], at: Date.now(), i: 0, sec: 10, pause: 0, min: Math.max(1, Math.round(x.sec / 60)) }; HI.int = setInterval(hiTick, 100); hiLock(1); location.hash = "hiit"; scrollTo(0, 0);
  }
  else if (D.swdone) { const M = swMake(swCur()), g = SWQ[0][2].find(x => x[0] === M.m.g)[1]; b.disabled = true; if (!saveLogs([...logs(), { id: newId(), d: today(), k: "s", n: "水泳", dist: M.dist, t: M.min, best: "", m: `メニュー：${g}・${SWST[M.m.s]}` }])) { b.disabled = false; swSay("swOut", NOSAVE); return; } markDay(); const ok = `おつかれさま！${yen(M.dist)}mを残しました。ちがう距離だったときは、「今日」の下の一覧で消して入れ直せます。`; if (swAt === "swimtoday") { swAlt = 0; swTMsg = ok; swDraw(); scrollTo(0, 0); return; } b.textContent = "記録しました"; swSay("swOut", ok); }
  else if (D.swcopy) copyText(swText(swMake(swCur())), b);
  else if (D.swsel) { swSel = D.swsel; swBook34.redraw(); $("swOne").scrollIntoView({ block: "start" }); }
  else if (D.swaim) { const [s, d, c] = D.swaim.split("-"); swRaceSet({ ...swRaceGet(), s, d: +d, c: +c, t: 0 }); }
  else if (D.swrace) { const t = swRead("swR"); if (!(t > 0)) { $("swRes").innerHTML = `<div class="sec"><p>目標のタイムを入れてください（例：1分 05.50秒）。</p></div>`; $("swRs").focus(); return; } const o = { ...swRaceGet(), t }; swRaceSet(o); swDraw(); $("swRes").scrollIntoView({ block: "start" }); }
  else if (D.swpapers) { e.preventDefault(); state.cat = "水泳"; syncFilters(); search(); scrolls.home = 0; location.hash = "home"; }
});
document.addEventListener("change", e => { if (e.target.dataset && e.target.dataset.swpace) { const m = swGet(); m.p = +e.target.value; swKeep(m); swDraw(); } });
document.addEventListener("submit", e => {
  if (e.target.id !== "swForm") return; e.preventDefault();
  const t = swRead("swN"), d = Math.floor(Date.parse($("swD").value + "T00:00:00Z") / 864e5), x = [swNew.s, swNew.d, swNew.c, t];
  if (!(t > 0)) { swSay("swTOut", "タイムを入れてください（例：0分 32.50秒）。"); return; }
  if (!within(d, 18000, today())) { swSay("swTOut", "日にちを確かめてください。"); return; }
  if (!swTmOk(x) || t / x[1] > 8) { swSay("swTOut", `${x[1]}mのタイムとしては、合わないようです。分と秒を確かめてください。`); return; }
  const k = x.slice(0, 3).join("-"), old = swBest(swAll()).get(k);
  if ($("sw34raw").value.trim()) { swSay("swTOut","貼り付けたタイムを先に分・秒に分けてください。"); return; }
  const memo=swBook34.memo();
  if (swAll().some(v=>v.d===d&&v.k===k&&v.t===t&&v.m===memo)&&!confirm("同じ日・種目・タイム・メモが記録済みです。別の1本として追加しますか？"))return;
  if (!saveLogs([...logs(), { id: newId(), d, k: "s", n: "水泳", dist: 0, t: 0, best: `${swName(x)} ${swT(t)}`, m: memo, tm: [x] }])) { swSay("swTOut", NOSAVE); return; }
  if (d === today()) markDay(); swSel = k; swMsg = old && t < old.t ? `<b>自己ベスト！ ${(old.t - t).toFixed(2)}秒更新しました。</b>` : "残しました。"; swDraw();
});

// タイム帳。既存ログの tm とメモのみを使い、距離・計時と別の種目を守る。
const swBook34 = (() => {
  const iso = d => new Date(d * 864e5).toISOString().slice(0, 10);
  const delta = t => Math.abs(t) < .005 ? "同タイム" : Math.abs(t).toFixed(2)+"秒"+(t<0?"短縮":"長く");
  const parseTime = s => {
    const m=s.normalize("NFKC").trim().match(/^(?:(\d{1,3})[:分]([0-5]?\d)|(\d{1,4}))(?:[.](\d{1,2}))?秒?$/);
    return m ? (+m[1]||0)*60+Number(m[2]||m[3])+Number("0."+(m[4]||0)) : NaN;
  };
  const card = '<details class="sw34"><summary>記録の条件・メモ・タイム貼り付け</summary><label>タイムを貼り付け<input id="sw34raw" autocomplete="off" maxlength="18" placeholder="1:04.28 または 1分4.28秒"></label><button class="btn" type="button" data-sw34="paste">分・秒に分ける</button><div class="sw34cols"><label>場面<select id="sw34kind"><option value="">指定なし</option><option>大会</option><option>練習</option><option>リレー</option></select></label><label>スタート<select id="sw34start"><option value="">指定なし</option><option>飛び込み</option><option>壁から</option><option>引き継ぎ</option></select></label></div><label>メモ<input id="sw34memo" maxlength="150" placeholder="会場、レーン、意識したことなど"></label></details><p id="sw34live" class="note" aria-live="polite"></p>';
  const fields = ["swNm","swNs","swD","sw34raw","sw34kind","sw34start","sw34memo"];
  const memo = () => ["kind","start"].map(k=>$("sw34"+k).value).filter(Boolean).map(t=>"【"+t+"】").join("")+$("sw34memo").value.trim();
  function redraw() {
    const a=fields.map(id=>$(id)?.value),open=$("sw34raw")?.closest("details").open;
    swDraw();
    fields.forEach((id,i)=>{if($(id)&&a[i]!=null)$(id).value=a[i]});
    if(open)$("sw34raw").closest("details").open=true;
    live();
  }
  function live() {
    if(!$("sw34live"))return;
    const t=swRead("swN"),n=swNew,k=[n.s,n.d,n.c].join("-"),h=swAll().filter(x=>x.k===k);
    const b=swBest(h).get(k);
    const hint=b?"同条件ベスト "+swT(b.t):"この種目・プールでは初めての計測です。";
    $("sw34live").textContent=swTmOk([n.s,n.d,n.c,t])&&t/n.d<=8?hint+"　入力値は100m換算 "+swT(t*100/n.d)+(b?" ／ ベスト比 "+delta(t-b.t):""):hint;
  }
  function history(h) {
    return '<details id="sw34book" class="sw34"><summary>期間や条件で比べる・記録を修正（'+h.length+'件）</summary><div class="sw34cols"><label>期間<select id="sw34period"><option value="0">すべて</option><option value="30">直近30日</option><option value="90">直近90日</option><option value="365">直近365日</option></select></label><label>場面<select id="sw34event"><option value="">すべて</option><option>大会</option><option>練習</option><option>リレー</option></select></label><label>スタート<select id="sw34gate"><option value="">すべて</option><option>飛び込み</option><option>壁から</option><option>引き継ぎ</option></select></label><label>順序<select id="sw34sort"><option value="new">新しい順</option><option value="old">古い順</option><option value="fast">速い順</option></select></label></div><label>メモを検索<input type="search" id="sw34q" maxlength="80"></label><label>比較用の目標タイム（任意）<input id="sw34goal" placeholder="1:02.50" maxlength="16"></label><div id="sw34analysis"></div><div id="sw34rows"></div><p class="note" id="sw34note" role="status"></p></details>';
  }
  const selection=()=>{
    const period=+$("sw34period").value,key=$("sw34q").value.normalize("NFKC").trim().toLowerCase();
    const fmt=["event","gate"].map(k=>$("sw34"+k).value).filter(Boolean);
    const h=swAll().filter(x=>x.k===swSel&&(!period||x.d>=today()-period+1&&x.d<=today())&&fmt.every(t=>x.m.includes("【"+t+"】"))&&x.m.normalize("NFKC").toLowerCase().includes(key));
    const order=$("sw34sort").value;
    return h.sort((a,b)=>order==="fast"?a.t-b.t||b.d-a.d:order==="new"?b.d-a.d:a.d-b.d);
  };
  const name=x=>iso(x.d)+"　"+swT(x.t);
  let visible=[];
  function draw() {
    const out=$("sw34analysis"),rows=$("sw34rows");
    if(!out)return;
    const h=visible=selection();
    rows.innerHTML="";
    if(!h.length){out.textContent="一致するタイムがありません。絞り込みを変えてください。";return}
    const dates=[...new Set(h.map(x=>x.d))].sort((a,b)=>b-a);
    const bestOn=d=>Math.min(...h.filter(x=>x.d===d).map(x=>x.t));
    const last=bestOn(dates[0]),fast=h.reduce((a,b)=>a.t<=b.t?a:b);
    const sorted=h.map(x=>x.t).sort((a,b)=>a-b),med=(sorted[Math.floor(h.length/2)]+sorted[Math.ceil(h.length/2)-1])/2;
    let body='<p><b>'+h.length+'本 ／ '+dates.length+'日</b>　最速 '+swT(fast.t)+' ／ 中央値 '+swT(med)+'</p><p>最新日の最速 '+swT(last)+'（'+iso(dates[0])+'）'+(dates.length>1?'<br>前の計測日比 '+delta(last-bestOn(dates[1]))+'（'+iso(dates[1])+'）':'')+'</p>';
    const goal=parseTime($("sw34goal").value);
    if($("sw34goal").value.trim()){
      body+=swTmOk([...fast.e.slice(0,3),goal])&&goal/fast.e[1]<=8?'<p>目標 '+swT(goal)+' 以内は <b>'+h.filter(x=>x.t<=goal+.0001).length+' / '+h.length+'本</b>　最新日は'+(last<=goal+.0001?'達成':'あと '+(last-goal).toFixed(2)+'秒')+'</p>':'<p>目標の分・秒を確認してください。</p>';
    }
    if(h.length>1){
      const options=h.map((x,i)=>'<option value="'+i+'">'+name(x)+'</option>').join("");
      body+='<div class="sw34cols"><label>基準<select id="sw34base">'+options+'</select></label><label>比較先<select id="sw34vs">'+options+'</select></label></div><p id="sw34pair"></p>';
    }
    out.innerHTML=body+'<button type="button" class="chip" data-sw34="copy">一覧をコピー（メモなし）</button>';
    if(h.length>1){$("sw34vs").selectedIndex=1;pair()}
    rows.innerHTML=h.map((x,i)=>'<details><summary>'+name(x)+'　'+(x.t===fast.t?"最速":"+"+(x.t-fast.t).toFixed(2))+'</summary><p>'+esc(x.m)+'</p><p>100m換算 '+swT(x.t*100/x.e[1])+'</p><label>タイム修正<input id="sw34t'+i+'" maxlength="16" value="'+swT(x.t)+'"></label><button type="button" class="btn" data-sw34="edit" data-n="'+i+'">修正を保存</button> <button type="button" class="chip" data-sw34="remove" data-n="'+i+'">この1本を消す</button><p role="status"></p></details>').join("");
  }
  function pair() {
    const x=visible[+$("sw34base").value],y=visible[+$("sw34vs").value];
    $("sw34pair").textContent=x===y?"別の記録を選んでください。":"基準 → 比較先　"+delta(y.t-x.t)+"（"+((y.t-x.t)/x.t*100).toFixed(1)+"%）／ "+Math.abs(y.d-x.d)+"日差";
  }
  function change(x,remove,t) {
    const all=logs(),l=all.find(a=>a.id===x.id),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    if(!l||l.d!==x.d||l.m!==x.m||!eq(l.tm?.[x.idx],x.e))return "記録が変わりました。開き直してください。";
    const old=swName(x.e)+" "+swT(x.t),single=l.tm.length===1&&!l.dist&&!l.t&&!l.sf;
    if(!remove){
      const e=[...x.e.slice(0,3),t];
      if(!swTmOk(e)||t/x.e[1]>8)return "距離に合う分・秒を確認してください。";
      if(/^\d+mごと：/.test(l.m))return "ラップ合計と一致しなくなるため、計時した記録は修正できません。";
      l.tm[x.idx]=e;
      if(single||l.best===old)l.best=swName(e)+" "+swT(t);
    } else {
      l.tm.splice(x.idx,1);
      if(single)all.splice(all.indexOf(l),1);
      else if(l.best===old)l.best="";
    }
    return saveLogs(all)?"":NOSAVE;
  }
  document.addEventListener("input",e=>{
    if(["swNm","swNs"].includes(e.target.id))live();
    if(["sw34q","sw34goal"].includes(e.target.id))draw();
  });
  document.addEventListener("change",e=>{
    if(["sw34period","sw34sort","sw34event","sw34gate"].includes(e.target.id))draw();
    if(["sw34base","sw34vs"].includes(e.target.id))pair();
  });
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-sw34]");if(!b)return;
    const op=b.dataset.sw34;
    if(op==="paste"){
      const t=parseTime($("sw34raw").value);
      if(!(t>0&&t<=7200)){swSay("swTOut","タイムの書式を確認してください。");return}
      $("swNm").value=Math.floor(t/60);$("swNs").value=(t%60).toFixed(2);$("sw34raw").value="";
      swSay("swTOut","分・秒に反映しました。内容を確認して残してください。");live();swim52.track('time');return;
    }
    if(op==="copy"){copyText([swName(visible[0].e),...visible.map(name)].join("\n"),b);return}
    const i=+b.dataset.n,x=visible[i];if(!x)return;
    if(op==="remove"&&!b.dataset.ask){b.dataset.ask="1";b.textContent="本当に消す";return}
    const error=change(x,op==="remove",parseTime($("sw34t"+i).value));
    if(error){b.parentElement.querySelector('[role=status]').textContent=error;return}
    const opts=["period","sort","event","gate","q","goal"].map(k=>[k,$("sw34"+k).value]);
    redraw();
    if($("sw34book")&&swSel===x.k){
      $("sw34book").open=true;
      opts.forEach(([k,v])=>$("sw34"+k).value=v);draw();
      $("sw34note").textContent=op==="remove"?"この1本を消しました。":"修正を保存しました。";
    }
  });
  document.addEventListener("toggle",e=>{if(e.target.id==="sw34book"&&e.target.open)draw()},true);
  return { card, history, redraw, live, memo };
})();

// プールサイド用の練習クロック。確定した距離だけを既存の水泳記録へ。
window.swim35=(()=>{
 const style=document.createElement("style");
 style.textContent=[
 '.s35entry{display:flex;align-items:center;justify-content:space-between;gap:10px;box-sizing:border-box;width:100%;text-align:left;margin:10px 0 0;padding:13px 16px;border:0;border-radius:16px;background:#093e5a;color:white;font:700 16px system-ui;cursor:pointer}.s35entry small{font-size:12px;display:block;color:#baf3ec;margin-top:4px}.s35entry i{font:700 24px system-ui;color:#84ffdc}',
 '#swim35{color:#143242;background:#f3f8fa;width:min(100%,560px);height:auto;max-height:96dvh;overflow:auto;padding:0;border:0;border-radius:20px;overscroll-behavior:contain;box-sizing:border-box;font:15px/1.5 system-ui;font-variant-numeric:tabular-nums}',
 '#swim35 *{box-sizing:border-box}#swim35>div{padding:0 16px calc(18px + env(safe-area-inset-bottom,0px))}#swim35 header{position:sticky;z-index:2;top:0;display:flex;align-items:center;justify-content:space-between;background:inherit;padding:10px 16px;gap:8px}#swim35 header b{font-size:17px}#swim35 p{margin:6px 0 10px}#swim35 small{display:block;color:#486270;font-size:13px;line-height:1.5}#swim35 summary{cursor:pointer;padding:9px 0;font-weight:700}',
 '#swim35 button{cursor:pointer;min-height:43px;border:none;border-radius:12px;font-size:14px;background:#dceaf0;color:#183b4a;padding:8px 12px;font-weight:750;line-height:1.35}#swim35 button:disabled{opacity:.45;cursor:default}#swim35 .s35main{font-size:17px;background:#008071;color:white;width:100%;min-height:52px;margin:9px 0}#swim35 input,#swim35 select,#swim35 textarea{padding:10px;font:16px system-ui;min-height:44px;border:1px solid #a6bbc5;background:white;color:#102f3c;border-radius:10px;display:block;width:100%;max-width:100%;min-width:0;margin:4px 0}#swim35 label{display:block;font-size:14px;font-weight:700;min-width:0;margin-top:6px}',
 '#swim35 .s35grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#swim35 .s35hero{padding:18px;border-radius:19px;overflow-wrap:anywhere;background:linear-gradient(145deg,#0d4c65,#092a44);color:#f9ffff;margin:6px 0 12px}#swim35 .s35hero small{color:#c0e6ef}#swim35 .s35hero strong{display:block;font-size:clamp(26px,7vw,36px);color:#82ffda;letter-spacing:-.02em}#swim35 .s35rail{display:flex;gap:3px;height:8px;margin:12px 0 7px}#swim35 .s35rail i{border-radius:5px;background:#6af0c6}#swim35 .s35rail i:nth-child(even){background:#82b9ff}',
 '#swim35 .s35row{display:flex;justify-content:space-between;align-items:center;gap:8px;background:white;border-radius:12px;padding:10px;margin:6px 0;overflow-wrap:anywhere}#swim35 .s35row input{width:90px}#swim35 [role=status]{color:#9d390d;font-weight:700}#swim35 .s35hero [role=status]{color:#a1f3e6}#swim35 [hidden]{display:none!important}',
 '#swim35[data-running]{background:#092b42;color:white;max-height:100dvh;height:100dvh}#swim35[data-running] small{color:#c2dce7}#swim35[data-running] .s35main{background:#76ffce;color:#082d3b;min-height:72px;font-size:22px}#swim35 .s35dial{--pct:0%;display:grid;place-items:center;margin:12px auto;aspect-ratio:1;width:min(76vw,36dvh,315px);border-radius:50%;background:radial-gradient(closest-side,#092b42 92%,transparent 93%),conic-gradient(#79fcd1 var(--pct),#244e63 0);text-align:center}#swim35 .s35dial b{display:block;font-size:clamp(39px,min(15vw,9dvh),80px);line-height:1.2;letter-spacing:-.045em}#swim35 .s35dial em{font:700 17px system-ui;color:#84fcdc}#swim35 .s35dial.warn{background:radial-gradient(closest-side,#092b42 92%,transparent 93%),conic-gradient(#ffc76c var(--pct),#244e63 0);color:#ffd181}#swim35 .s35runhead{font-size:22px;overflow-wrap:anywhere;font-weight:750}#swim35 .s35cols{display:flex;gap:6px;flex-wrap:wrap}#swim35 .s35cols button{flex:1}'
 ].join("");
 document.head.appendChild(style);
 const entry='<button type="button" class="s35entry" data-swim35><span>練習を再生・ペースクロック<small>連続スタート ／ 到着タイムと泳いだ距離</small></span><i aria-hidden="true">▶</i></button>';
 const fmt=s=>Math.floor(Math.max(0,s)/60)+":"+String(Math.floor(Math.max(0,s))%60).padStart(2,"0");
 const sec=t=>Number.isFinite(t)?t.toFixed(1)+"秒":"—";
 const parse=v=>{const s=v.normalize("NFKC").trim(),m=s.match(/^(\d{1,3}):([0-5]\d)$/);return m?+m[1]*60+ +m[2]:/^\d+$/.test(s)?+s:NaN};
 const btn=(op,label,cl="")=>'<button type="button" class="'+cl+'" data-s35="'+op+'">'+label+'</button>';
 const source=(adjusted)=>{
   const all=[];
   if(!mpUnlocked())return all;
   const add=(title,m)=>{
     if(!m?.b?.length)return;
     const total=m.b.reduce((a,b)=>a+b.r*b.x.reduce((v,x)=>v+x.n,0),0);
     if(!total||total>300)return;
     const blocks=[];
     m.b.forEach(b=>{for(let j=0;j<b.r;j++)b.x.forEach((x,i)=>{
       blocks.push({title:SMH[b.h][1]+"・"+SMS[x.s][1]+" "+SMT[x.k][1]+(x.w?" "+x.w:""),n:x.n,d:x.d,c:smSec(x,m.p),goal:0,rest:i===b.x.length-1?b.z:0});
     })});
     if(blocks.length)all.push({title,blocks});
   };
   if(adjusted)add("今回の別案 ・ "+(adjusted.t||"水泳"),adjusted);
   const sm=smGet();add("自作中のメニュー",sm.cur);
   const auto=swMake(swCur());
   if(auto?.B?.length)all.push({title:"現在の自動メニュー",blocks:auto.B.map((b,i)=>({title:b.h+"・"+b.w,n:b.n,d:b.d,c:b.c||Math.ceil(b.sec/b.n),goal:0,rest:i<auto.B.length-1?60:0}))});
   sm.a.slice().reverse().forEach(s=>add("保存済み "+(s.m.t||swDate(s.d)),s.m));
   return all;
 };
 let active=null;
 // Both tables pass only the selected swimmer's schedule. No names or previous times.
 function fromTable(host,t){
   if(!host?.open||active||document.hidden||!t||!['pool71','poolClock70'].includes(host.id))return;
   const {cycle,offset,order,reps,index,start}=t;
   if(![cycle,offset,order,reps,index,start].every(Number.isInteger)||
    cycle<1||cycle>7800||offset<0||offset>=cycle||order<1||order>24||
    reps<1||reps>100||index<0||index>=reps||start<0||start>=60)return;
   open(null,{...t,host,place:String(t.place),n:reps-index,first:(start+index*cycle)%60});
 }
 function open(adjusted=null,link=null){
   if(active)return;
   const d=document.createElement("dialog");active=d;d.id="swim35";d.setAttribute("aria-label","水泳のペースクロック");document.body.appendChild(d);
   const find=id=>d.querySelector("#s35"+id),node=sel=>d.querySelector(sel);
   const paint=html=>{d.innerHTML='<header><b>ペースクロック</b>'+btn("exit","閉じる")+'</header><div>'+html+'</div>';d.scrollTop=0};
   const presets=link?[]:source(adjusted);
   let cfg={mode:"manual",lines:"2×50 @1:30 /70 アップ\n4×50 @1:15 /60 メイン\n1×50 @1:40 ダウン",delay:5,gap:20,offset:0,beep:false},session=null,loop=0,ac=null,stage="build",saved=false;
   if(adjusted&&presets[0]?.title.startsWith("今回の別案"))cfg.mode="0";
   const tidy=()=>{clearInterval(loop);if(ac){ac.close().catch(()=>{});ac=null}};
   function blocks(){
     if(link)return [{title:link.place+'・'+link.order+'番手',n:link.n,d:0,c:link.cycle,goal:0,rest:0}];
     if(cfg.mode!=="manual"){
       if(!mpUnlocked()||!presets[+cfg.mode])throw Error("メニューは会員連携後に読み込めます。");
       return presets[+cfg.mode].blocks;
     }
     return cfg.lines.normalize("NFKC").split(/\n/).map(s=>s.trim()).filter(Boolean).map((s,i)=>{
       const m=s.match(/^(\d{1,3})\s*[xX×*]\s*(\d{1,4})m?\s*[@＠]\s*([\d:]+)(?:\s*\/\s*([\d:]+))?(?:\s+(.{1,50}))?$/i);
       if(!m)throw Error((i+1)+"行目を確認。例　4×50 @1:15 /60 メイン");
       return {n:+m[1],d:+m[2],c:parse(m[3]),goal:m[4]?parse(m[4]):0,title:m[5]||"セット "+(i+1),rest:cfg.gap};
     });
   }
   function timeline(){
     const xs=blocks(),list=[];
     if(!xs.length)throw Error("1行以上入力してください。");
     let total=0,meters=0;
     xs.forEach((x,i)=>{
       if(!(x.n>0&&(link||x.d>0)&&x.c>=5&&x.c<=7200&&x.goal>=0&&x.goal<=x.c&&x.rest>=0&&x.rest<=1800))throw Error((i+1)+"行目の本数・距離・間隔（5秒〜2時間）・目標・休みを確認してください。");
       for(let j=0;j<x.n;j++){
         const span=x.c+(j===x.n-1&&i<xs.length-1?x.rest:0);
         list.push({...x,rep:j+1,block:i+1,span,at:total,hit:null,checked:false});
         total+=span;meters+=x.d;
         if(list.length>300||meters>50000||total>36000)throw Error("1回に再生できるのは300本・50km・10時間までです。");
       }
     });
     if(!link&&![cfg.delay,cfg.offset].every(n=>Number.isInteger(n)&&n>=0&&n<=180))throw Error("準備と出発差は0〜180秒の整数にしてください。");
     return {list,xs,total,meters};
   }
   function read(){
     if(link){
       cfg.delay=Number(find("Delay").value);
       cfg.offset=link.offset;cfg.beep=find("Sound").checked;return;
     }
     cfg.mode=find("Source").value;cfg.lines=find("Lines").value;cfg.gap=find("Gap").valueAsNumber;cfg.delay=find("Delay").valueAsNumber;cfg.offset=find("Offset").valueAsNumber;cfg.beep=find("Sound").checked;
   }
   function preview(){
     read();
     if(link){
       const why=link.cycle<5||link.cycle>7200?'カウントは5秒〜2時間のサークルに対応しています。':
        link.cycle*link.n+link.offset+cfg.delay>36000?'カウントは準備を含め10時間までです。表で本数を減らしてください。':'';
       find("Err").textContent=why;
       node('[data-s35="play"]').disabled=!!why;
       const lag=cfg.delay+cfg.offset;
       find("First72").textContent=lag?'自分の出発は開始から'+(lag>=60?Math.floor(lag/60)+'分':'')+(lag%60?lag%60+'秒':'')+'後':'押した瞬間に出発';
       node('[data-s35="play"]').textContent=cfg.beep?'音ありで開始':'画面だけで開始';
       return;
     }
     find("Manual").hidden=cfg.mode!=="manual";
     find("Err").textContent="";node('[data-s35="play"]').disabled=true;
     try{
       const {list,xs,total,meters}=timeline(),cut=xs.slice(0,32);
       find("Preview").innerHTML='<small>合計 '+list.length+'本　／　最終サークルまで</small><strong>'+meters+' m　'+fmt(total)+'</strong><div class="s35rail" aria-hidden="true">'+cut.map(x=>'<i style="flex:'+x.d*x.n+'"></i>').join("")+'</div><small>最初　'+esc(list[0].title)+' '+list[0].d+'m　'+fmt(list[0].c)+'ごと</small>';
       find("List").innerHTML='<details><summary>'+xs.length+'行の出発予定を確認</summary>'+xs.map(x=>'<div class="s35row"><b>'+esc(x.title)+'</b><span>'+x.n+'×'+x.d+'m<br>'+fmt(x.c)+'ごと</span></div>').join("")+'<small>各行の最後のサークルも含みます。再生終了後の休みは含みません。</small></details>';
       node('[data-s35="play"]').disabled=false;
     }catch(err){find("Err").textContent=err.message;find("List").innerHTML="";find("Preview").textContent="練習の内容を確認してください。"}
   }
   function setup(){
     stage="build";delete d.dataset.running;
     if(link){
       const sec=String(link.first).padStart(2,'0');
       paint('<div class="s35hero"><small>'+(link.demo?'見本 ・ ':'')+esc(link.place)+' ・ '+link.order+'番手</small>'+
        '<strong>'+fmt(link.cycle)+' × '+link.n+'本</strong>'+ (link.index+1)+'本目から'+link.reps+'本目まで'+
        '<small>先頭から ＋'+link.offset+' 秒</small></div>'+
        '<label>先頭が出るまでの準備<select id="s35Delay">'+[0,5,10,15,30,60].map(n=>'<option value="'+n+'"'+(cfg.delay===n?' selected':'')+'>'+(n?n+'秒':'なし ・ 先頭が出たら押す')+'</option>').join('')+'</select></label>'+
        '<b id="s35First72"></b><small>プールの時計に自動同期しません。先頭を'+sec+'秒発に合わせるなら、準備なしを選び、秒針が'+sec+'秒のときに開始します。</small>'+
        '<label class="s72sound"><input type="checkbox" id="s35Sound" '+(cfg.beep?'checked':'')+'>3秒前から予告音と出発音</label>'+
        '<p id="s35Err" role="status"></p>'+btn("play","画面だけで開始","s35main")+
        '<small>スマホは水のかからない場所に置いてください。端末の音量や消音設定で音が出ない場合があります。画面が隠れると一時停止。到着タイムはこの画面だけで確認できます。</small>');
       preview();return;
     }
     paint('<div class="s35hero" id="s35Preview"></div><label>練習を選ぶ<select id="s35Source"><option value="manual">その場で組む</option>'+presets.map((v,i)=>'<option value="'+i+'">'+esc(v.title)+'</option>').join("")+'</select></label>'+
       '<div id="s35Manual"><label>本数 × 距離m　@ 出発間隔　/ 目標秒（任意）<textarea id="s35Lines" rows="3" maxlength="2000" spellcheck="false"></textarea></label><small>例　4×50 @1:15 /60 メイン　→ 75秒ごとに50mを4本。目標は60秒。初期値は編集できる例です。</small></div>'+
       '<details><summary>予告音・準備・行間の休み・チーム出発差</summary><div class="s35grid">'+[["Delay","開始まで（秒）",cfg.delay],["Gap","手入力の行間（秒）",cfg.gap],["Offset","自分の出発差（秒）",cfg.offset]].map(([id,t,v])=>'<label>'+t+'<input id="s35'+id+'" type="number" inputmode="numeric" min="0" value="'+v+'"></label>').join("")+'<label>出発3秒前から予告音<input type="checkbox" id="s35Sound" style="width:26px" '+(cfg.beep?"checked":"")+'></label></div><small>チームの2人目が5秒後なら出発差は5秒。端末の消音・音量設定で音が聞こえない場合があります。</small></details>'+
       '<div id="s35List"></div><p id="s35Err" role="status"></p>'+btn("play","▶　練習を再生","s35main")+'<small>スマホは水のかからない場所に。操作はプールサイドの同伴者へ。画面が隠れると一時停止します。</small>');
     find("Lines").value=cfg.lines;find("Source").value=cfg.mode;preview();
   }
   const elapsed=()=>((session.stop??performance.now())-session.start)/1000;
   function sound(k){
     if(!ac||ac.state!=="running"||document.hidden||!d.open)return;
     try{const g=ac.createGain(),o=ac.createOscillator();o.frequency.value=k?620:1020;g.gain.value=.08;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+(k?.08:.23))}catch{}
   }
   function start(){
     if(stage!=="build"||!d.open||document.hidden)return;
     if(link){
       preview();
       if(!link.host.open||node('[data-s35="play"]').disabled)return;
     }
     read();let a;
     try{a=timeline()}catch(err){find("Err").textContent=err.message;return}
     if((typeof CWT!=="undefined"&&CWT.run)||SWL.run||HI.run||hyRun()){find("Err").textContent="ほかの計時を終えてから再生できます。";return}
     if(cfg.beep)try{ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{})}catch{}
     session={...a,start:performance.now()+(cfg.delay+cfg.offset)*1000,index:0,stop:null,key:"",id:newId(),day:today()};
     saved=false;stage="run";d.dataset.running="yes";
     paint('<small id="s35Step"></small><div class="s35runhead" id="s35Name"></div><div class="s35dial" id="s35Dial"><div><em id="s35Mode"></em><b id="s35Time"></b><small id="s35Inner"></small></div></div><p id="s35Ahead"></p>'+btn("hit","到着を記録","s35main")+'<div class="s35cols">'+btn("hold","一時停止")+btn("more","休み＋10秒")+btn("end","結果へ")+'</div><p id="s35Note" role="status"></p>');
     if(link){
       node('[data-s35="more"]').hidden=true;
       if(cfg.beep){
         const warn=()=>{
           if(stage==="run"&&(!ac||ac.state!=="running"))find("Note").textContent="音が使えません。画面で出発を確認してください。";
         };
         if(!ac)warn();else{ac.onstatechange=warn;setTimeout(warn,800)}
       }
     }
     loop=setInterval(tick,100);tick();
   }
   function tick(){
     if(stage!=="run"||!d.open)return;
     const a=session,t=elapsed();
     while(a.index<a.list.length&&t>=a.list[a.index].at+a.list[a.index].span)a.index++;
     if(a.index>=a.list.length){finish();return}
     const x=a.list[a.index],pos=t-x.at,n=a.list[a.index+1],left=pos<0?-pos:x.span-pos,secLeft=Math.ceil(left),paused=a.stop!==null;
     const key=[a.index,Math.floor(t*10),paused,x.hit,x.span].join("/");
     if(key===a.key)return;
     a.key=key;
     const alarm=pos>=0&&pos<.4?a.index+"-go":secLeft<=3&&(pos<0||n)?a.index+"-"+(pos<0?"lead":"end")+secLeft:"";
     if(alarm&&alarm!==a.alarm&&!paused){sound(pos>=0&&pos<.4?0:1);a.alarm=alarm}
     find("Step").textContent=link?(link.demo?"見本 ・ ":"")+(link.index+a.index+1)+" / "+link.reps+"本　｜　"+fmt(link.cycle)+"サークル":(a.index+1)+" / "+a.list.length+"本　｜　"+x.block+"行目 "+x.rep+" / "+x.n+"本";
     find("Name").textContent=link?x.title:x.d+"m　"+x.title;
     find("Mode").textContent=paused?"一時停止中":pos<0?"最初の出発まで":pos<1?"スタート！":n?"次の出発まで":"最終サークル残り";
     find("Dial").classList.toggle("warn",secLeft<=5);
     find("Dial").style.setProperty("--pct",Math.max(0,Math.min(100,pos/x.span*100))+"%");
     find("Time").textContent=link&&!paused&&pos>=0&&pos<.7?"GO":fmt(secLeft);
     find("Inner").textContent=x.hit!=null?"到着 "+sec(x.hit):pos<0?"準備":"経過 "+sec(pos);
     find("Ahead").textContent=n?(link?"次は "+(link.index+a.index+2)+"本目":"次　"+n.d+"m "+n.title):"最後の1本です";
     const hit=node('[data-s35="hit"]');hit.disabled=pos<.5||paused;hit.textContent=x.hit!==null?"到着を取り消す":"到着を記録"+(x.goal?"　目標 "+x.goal+"秒":"");
     node('[data-s35="hold"]').textContent=paused?"再開":"一時停止";
     node('[data-s35="more"]').disabled=pos<0;
   }
   function hold(){
     if(session.stop===null)session.stop=performance.now();else{session.start+=performance.now()-session.stop;session.stop=null}
     tick();
   }
   const completed=()=>session.list.filter(x=>x.checked);
   const summary=()=>{const a=completed(),timed=a.filter(x=>x.hit!==null),matched=timed.filter(x=>x.goal),meters=a.reduce((s,x)=>s+x.d,0);
     return {a,meters,timed,matched,text:a.length+"本・"+meters+"m ／ 計時 "+timed.length+"本"+(matched.length?" ／ 目標以内 "+matched.filter(x=>x.hit<=x.goal).length+"/"+matched.length+"本":"")}};
   function recap(){
     const r=summary();
     if(link){
       const cells=session.list.slice(0,session.seen);
       const times=cells.map(x=>x.hit).filter(Number.isFinite);
       find("Result").innerHTML='<small>'+(link.demo?'見本 ・ ':'')+esc(link.place)+' ・ '+link.order+'番手</small><strong>到着 '+times.length+' / '+cells.length+'本</strong>'+
         (times.length?'平均 '+sec(times.reduce((a,b)=>a+b,0)/times.length)+'　最速 '+sec(Math.min(...times)):'到着タイムなし');
       find("Rows").innerHTML=cells.map((x,i)=>'<div class="s35row"><b>'+(link.index+i+1)+'本目</b><span>'+(x.hit===null?'未計時':sec(x.hit)+'　残り '+sec(x.span-x.hit))+'</span></div>').join("");
       return;
     }
     find("Result").innerHTML='<small>完了として確認した距離</small><strong>'+r.meters+' m</strong>'+r.text;
     find("Rows").innerHTML=session.list.slice(0,session.seen).map((x,i)=>'<div class="s35row"><div><b>'+(i+1)+'. '+esc(x.title)+' '+x.d+'m</b><small>'+(x.hit===null?"計時なし":"到着 "+sec(x.hit)+(x.goal?"　目標比 "+(x.hit>x.goal?"+":"")+sec(x.hit-x.goal):""))+'</small></div><button type="button" data-s35="check" data-idx="'+i+'" aria-pressed="'+x.checked+'" '+(saved?"disabled":"")+'>'+(x.checked?"✓ 完了":"未確認")+'</button></div>').join("");
     node('[data-s35="save"]').disabled=saved||!r.meters;
     node('[data-s35="repeat"]').disabled=!r.matched.some(x=>x.hit>x.goal);
   }
   function finish(){
     session.time=Math.max(0,elapsed());session.seen=session.list.filter(x=>x.at<=session.time&&elapsed()>=0).length;
     tidy();stage="result";delete d.dataset.running;
     if(link){
       paint('<div class="s35hero" id="s35Result"></div><small>残りは到着からサークル終了までの時間です。未計時は平均から外しています。閉じると到着タイムは消えます。</small><div id="s35Rows"></div>'+
         btn("exit","出発表へ戻る","s35main")+btn("back","もう一度設定"));
       recap();return;
     }
     paint('<div class="s35hero" id="s35Result"></div><small>到着を押した本だけ完了にしています。計時しなかった本も、実際に泳いだら「未確認」を押してください。公式タイムや自己ベストには入りません。</small><div id="s35Rows"></div>'+btn("save","確認済みの距離を記録","s35main")+'<p role="status" id="s35Err"></p><div class="s35cols">'+btn("copy","実績をコピー")+btn("repeat","目標超過分を組み直す")+btn("back","設定へ")+'</div>');
     recap();
   }
   function exit(){
     if(stage==="run"&&!confirm("練習を終了して結果を確認しますか？"))return;
     if(stage==="run"){finish();return}
     if(stage==="result"&&!saved&&completed().length&&!confirm(link?"到着タイムを消して出発表へ戻りますか？":"未保存の結果を閉じますか？"))return;
     tidy();d.close();
   }
   d.onclick=e=>{
     const b=e.target.closest("[data-s35]");if(!b||b.disabled)return;
     const op=b.dataset.s35;
     if(op==="exit")return exit();
     if(op==="play")return start();
     if(stage==="run"){
       tick();if(stage!=="run")return;
       const x=session.list[session.index];
       if(op==="hold")hold();
       if(op==="hit"){
         const p=elapsed()-x.at;if(p<.5||session.stop!==null)return;
         x.hit=x.hit!==null?null:Math.round(p*10)/10;x.checked=x.hit!==null;
       }
       if(op==="more"&&!link&&elapsed()>=x.at){x.span+=10;session.list.slice(session.index+1).forEach(row=>row.at+=10);find("Note").textContent="現在のサークルを10秒延長しました。"}
       if(op==="end"){if(confirm("ここまでで終了し、結果を確認しますか？"))finish();return}
       tick();return;
     }
     if(stage!=="result")return;
     const r=summary();
     if(op==="check"&&!saved){const x=session.list[+b.dataset.idx];x.checked=!x.checked;recap()}
     if(op==="save"&&!saved&&r.meters){
       const xs=logs(),row={id:session.id,d:session.day,k:"s",n:"水泳",dist:r.meters,t:Math.min(600,Math.max(1,Math.round(session.time/60))),best:"",m:"ペースクロック　"+r.text};
       if(!xs.some(x=>x.id===row.id)&&!saveLogs([...xs,row])){find("Err").textContent=NOSAVE;return}
       saved=true;markDay();recap();find("Err").textContent="水泳の記録に保存しました。";
     }
     if(op==="copy")copyText([r.text,...r.a.map(x=>x.title+" "+x.d+"m　"+(x.hit!==null?sec(x.hit):"計時なし"))].join("\n"),b);
     if(op==="back"||op==="repeat"){
       if(!saved&&r.a.length&&!confirm("未保存の結果から設定画面に戻りますか？"))return;
       if(op==="repeat"){
         cfg.mode="manual";cfg.lines=r.matched.filter(x=>x.hit>x.goal).map(x=>"1×"+x.d+" @"+fmt(x.c)+" /"+x.goal+" "+x.title).join("\n");
       }
       setup();
     }
   };
   d.addEventListener("input",()=>{if(stage==="build")preview()});
   d.addEventListener("cancel",e=>{e.preventDefault();exit()});
   function hidden(){if(document.hidden&&stage==="run"&&session.stop===null){hold();if(stage==="run")find("Note").textContent="画面が隠れたため一時停止しました。"}}
   document.addEventListener("visibilitychange",hidden);
   function leave(){
     if(d.open){tidy();d.close()}
   }
   function sleep(){
     if(stage==="run"&&session.stop===null){hold();if(stage==="run")find("Note").textContent="画面を離れたため一時停止しました。"}
   }
   if(link){
     link.host.addEventListener("close",leave,{once:true});
     window.addEventListener("hashchange",leave);
     window.addEventListener("pagehide",sleep);
   }
   d.addEventListener("close",()=>{
     tidy();document.removeEventListener("visibilitychange",hidden);
     if(link){
       link.host.removeEventListener("close",leave);
       window.removeEventListener("hashchange",leave);
       window.removeEventListener("pagehide",sleep);
     }
     d.remove();active=null;
   },{once:true});
   setup();d.showModal();
 }
 document.addEventListener("click",e=>{if(e.target.closest("[data-swim35]"))open()});
 return {entry,open,fromTable};
})();

// 出発やリズムを知らせる独立した合図。泳いだ距離やストローク数は集計しない。
window.swim36=(()=>{
 const style=document.createElement("style");
 style.textContent=[
 '.sw36links{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:8px}.sw36links button{font:750 14px/1.45 system-ui;display:block;cursor:pointer;text-align:left;border:1px solid #18697538;background:#e9f7f3;border-radius:14px;min-height:55px;padding:9px 11px;color:#12434a}.sw36links small{display:block;font-size:12px;font-weight:500;line-height:1.5}.sw36links button+button{background:#fff2d8;color:#593e13;border-color:#9f7c333b}',
 '#sw36{--sea:#143b48;--blue:#006d61;--lime:#91fbd4;--hot:#ffce6e;color:var(--sea);background:#f1f6f5;font:15px/1.5 system-ui;font-variant-numeric:tabular-nums;border:0;border-radius:22px;max-height:96dvh;width:min(100%,560px);padding:0;overflow:auto;overscroll-behavior:contain;box-sizing:border-box}#sw36 *{box-sizing:border-box}#sw36 header{display:flex;align-items:center;justify-content:space-between;gap:8px;position:sticky;top:0;z-index:2;padding:9px 15px;background:inherit;font-size:18px}#sw36>div{padding:0 15px calc(16px + env(safe-area-inset-bottom,0px))}#sw36 p{margin:7px 0;overflow-wrap:anywhere}#sw36 small{display:block;font-size:13px;color:#4b6670;line-height:1.5}#sw36 summary{font-weight:750;cursor:pointer;padding:10px 0}#sw36 details{border-bottom:1px solid #d7e3e0}#sw36 [hidden]{display:none!important}',
 '#sw36 button{font:700 14px/1.4 system-ui;cursor:pointer;padding:9px 11px;border-radius:11px;min-height:43px;background:#dfece9;color:var(--sea);border:0}#sw36 button:disabled{opacity:.46;cursor:default}#sw36 button[aria-pressed=true]{background:var(--sea);color:white}#sw36 button.sc36primary{background:var(--blue);color:white;font-size:17px;width:100%;min-height:52px}#sw36 input,#sw36 select{font:16px system-ui;font-variant-numeric:tabular-nums;background:white;color:var(--sea);border:1px solid #bdcecf;padding:8px;width:100%;min-width:0;max-width:100%;border-radius:10px;min-height:43px;display:block;margin:3px 0}#sw36 input[type=checkbox]{width:20px;min-height:20px;accent-color:var(--blue)}#sw36 label{display:block;font-size:14px;font-weight:700;min-width:0}#sw36 .sc36check{display:flex;gap:9px;align-items:center;cursor:pointer;min-height:42px}#sw36 input[type=range]{accent-color:#137b69;padding:0}#sw36 .sc36grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:6px 0}#sw36 .sc36row{display:flex;align-items:center;gap:6px;margin:7px 0;flex-wrap:wrap}#sw36 .sc36row button{flex:auto}#sw36 .sc36actions{display:grid;grid-template-columns:1fr 2fr;gap:8px;margin:10px 0}#sw36 .sc36sheet{padding:12px;background:white;border-radius:14px;margin:9px 0}#sw36 [role=status]{font-size:14px;font-weight:700;color:#8d3d13}#sw36 [role=status]:empty{display:none}',
 '#sw36 .sc36banner{position:relative;border-radius:17px;padding:14px 15px;background:linear-gradient(120deg,#0b3346,#145959);color:white;overflow:hidden;margin:9px 0}#sw36 .sc36banner strong{color:var(--lime);font-size:clamp(22px,6.7vw,34px);letter-spacing:-.025em;display:block}#sw36 .sc36banner small{color:#d5edea}#sw36 .sc36banner svg{display:block;width:100%;height:30px;margin-top:5px}#sw36[data-mode=random] .sc36banner{background:linear-gradient(120deg,#202839,#413a33)}#sw36[data-mode=random] .sc36banner strong{color:var(--hot)}',
 '#sw36[data-live]{height:100dvh;max-height:100dvh;background:#092d3d;color:#fff}#sw36[data-live] small{color:#d1e3e4}#sw36[data-live] [role=status]{color:#ffd38d}#sw36 .sc36pad{padding:15px 10px;min-height:clamp(175px,35dvh,330px);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6px;border:2px solid #476573;border-radius:22px;margin:12px 0;background:#123d4a}#sw36 .sc36pad b{font-size:clamp(36px,14vw,80px);letter-spacing:-.045em;line-height:1.35;color:var(--lime)}#sw36[data-mode=random] .sc36pad b{color:var(--hot)}#sw36 .sc36pad span{font-size:18px;font-weight:700}#sw36 .sc36pad[data-cue=on]{border-color:var(--lime)}#sw36 .sc36pad[data-cue=on] b{color:white}#sw36[data-live] .sc36primary{background:var(--lime);color:#103645;font-size:20px;min-height:67px;touch-action:manipulation}#sw36 #u36Tap{background:var(--hot);color:#352915;font-size:23px;min-height:96px}#sw36 #u36Tap:disabled{background:#36535f;color:white}#sw36 .sc36meter{height:8px;border-radius:8px;overflow:hidden;background:#416370;margin:7px 0}#sw36 .sc36meter i{display:block;background:var(--lime);height:100%}#sw36 .sc36mark{font-size:18px;color:var(--hot);font-weight:750}#sw36 ol{padding-left:23px;line-height:1.8}#sw36 .sc36value{display:block;font-size:21px;letter-spacing:-.025em}'
 ].join("");
 document.head.appendChild(style);
 const entry='<div class="sw36links"><button type="button" data-swim36="pulse">一定間隔の合図<small>秒・テンポ・セット</small></button><button type="button" data-swim36="random">ランダムスタート<small>予告なしの反応練習</small></button></div>';
 const key="mp-swim-cues36";
 const defaults={interval:1.2,bpm:50,unit:"sec",accent:"4",lead:3,n:20,sets:2,rest:15,from:2,to:5,wait:4,hint:false,response:false,randomN:4,randomSets:1,pitch:"880",volume:25,mute:false};
 const rounded=(x,p=2)=>Math.round(x*10**p)/10**p;
 const duration=t=>t<60?rounded(t,1)+"秒":Math.floor(t/60)+"分"+(Math.floor(t%60)?Math.floor(t%60)+"秒":"");
 const option=(id,title,items,v)=>'<label>'+title+'<select id="u36'+id+'">'+items.map(([k,t])=>'<option value="'+k+'"'+(k===v?" selected":"")+'>'+t+'</option>').join("")+'</select></label>';
 const num=(id,title,x,lo,hi,step="1")=>'<label>'+title+'<input id="u36'+id+'" type="number" inputmode="'+(step==="1"?"numeric":"decimal")+'" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+(Number.isFinite(x)?x:"")+'" autocomplete="off"></label>';
 const check=(id,title,v)=>'<label class="sc36check"><input type="checkbox" id="u36'+id+'"'+(v?" checked":"")+'>'+title+'</label>';
 const action=(key,t,cl="",attr="")=>'<button class="'+cl+'" type="button" data-cue36="'+key+'" '+attr+'>'+t+'</button>';
 const grid=(...a)=>'<div class="sc36grid">'+a.join("")+'</div>';
 const row=(...a)=>'<div class="sc36row">'+a.join("")+'</div>';
 const alt=(id,t,on)=>action(id,t,"",'aria-pressed="'+on+'"');
 const median=a=>{const s=a.slice().sort((a,b)=>a-b);return (s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2};
 const settings=()=>{
   const obj=load(key,null),x={...defaults};
   if(!obj||typeof obj!=="object")return x;
   for(const k of Object.keys(x))if(typeof obj[k]===typeof x[k])x[k]=obj[k];
   if(!["sec","bpm"].includes(x.unit))x.unit="sec";
   if(!["0","2","3","4","6","8"].includes(x.accent))x.accent="4";
   if(!["550","880","1250","1650"].includes(x.pitch))x.pitch="880";
   return x;
 };
 let modal=null;
 function open(mode="pulse"){
   if(modal?.open)return;
   let random=mode==="random",cfg=settings(),view="edit",ctx=null,run=null,timer=0,taps=[],sampleStop=0,opToken=0;
   const sources=new Set(),d=document.createElement("dialog");
   modal=d;d.id="sw36";d.setAttribute("aria-label","水泳の合図");document.body.appendChild(d);
   const get=k=>d.querySelector("#u36"+k),btn=k=>d.querySelector('[data-cue36="'+k+'"]');
   const say=(k,t)=>{const e=get(k);if(e&&e.textContent!==t)e.textContent=t};
   const note=t=>say("Message",t);
   const paint=markup=>{
     d.dataset.mode=random?"random":"pulse";
     d.innerHTML='<header><b>水泳の合図</b>'+action("close","閉じる")+'</header><div>'+markup+'</div>';
     d.scrollTop=0;
   };
   const between=(v,min,max,int=false)=>Number.isFinite(v)&&v>=min&&v<=max&&(!int||Number.isInteger(v));
   const pulse=()=>cfg.unit==="bpm"?60/cfg.bpm:cfg.interval;
   const count=()=>random?cfg.randomN:cfg.n,sets=()=>random?cfg.randomSets:cfg.sets;
   function bounds(){
     const n=count(),s=sets(),times=n*s;
     if(!between(n,1,random?100:1000,true)||!between(s,1,30,true)||times>3000)throw Error("回数は1〜"+(random?100:1000)+"回、セットは1〜30、合計3000回以内の整数にしてください。");
     if(!between(cfg.lead,0,120)||!between(cfg.rest,0,1800))throw Error("準備は0〜120秒、セット間は0〜1800秒で入力してください。");
     if(!between(cfg.volume,1,100,true))throw Error("音量を1〜100にしてください。");
     let min,max;
     if(random){
       if(!between(cfg.from,.5,120)||!between(cfg.to,.5,120)||cfg.to-cfg.from<.09999)throw Error("ランダム待ちは0.5〜120秒の範囲で、最長を最短より0.1秒以上長くしてください。");
       if(!between(cfg.wait,0,600))throw Error("次の試行までの休みは0〜600秒で入力してください。");
       const fixed=cfg.lead+(times-s)*cfg.wait+(s-1)*cfg.rest;
       min=fixed+times*cfg.from;max=fixed+times*(cfg.to+(cfg.response?2.5:0));
     }else{
       if(!between(pulse(),.25,600))throw Error("合図間隔は0.25〜600秒（0.1〜240 BPM）です。");
       min=max=cfg.lead+(times-1)*pulse()+(s-1)*cfg.rest;
     }
     if(max>21600)throw Error("長い練習は分けてください。1回の目安は6時間以内です。");
     return {min,max,n,s,times};
   }
   function read(){
     for(const k of Object.keys(cfg)){
       const el=get(k);if(!el)continue;
       cfg[k]=typeof cfg[k]==="number"?el.valueAsNumber:typeof cfg[k]==="boolean"?el.checked:el.value;
     }
   }
   function preview(){
     read();note("");btn("start").disabled=btn("remember").disabled=true;
     say("Level","音量 "+cfg.volume+"%");
     const out=get("Summary");
     try{
       const {min,max,n,s}=bounds();
       const headline=random?cfg.from+" 〜 "+cfg.to+" 秒待ち":rounded(pulse(),3)+" 秒ごと　"+rounded(60/pulse(),1)+" BPM";
       const marks=Array.from({length:16},(_,i)=>{
         const big=!random&&+cfg.accent&&i%+cfg.accent===0;
         const h=random?[9,19,7,12,23,10,14,20][i%8]:big?26:13;
         return '<rect x="'+(i*18+3)+'" y="'+(28-h)+'" rx="2" width="7" height="'+h+'" fill="'+(random?"#ffd681":big?"#89ffd6":"#72b4bb")+'"/>';
       }).join("");
       out.innerHTML='<small>'+(random?(cfg.response?"陸上でタップ反応":"ランダムに出発"):"一定間隔")+'　／　'+n+'回 × '+s+'セット</small><strong>'+headline+'</strong><svg viewBox="0 0 288 30" aria-hidden="true">'+marks+'</svg><small>'+n*s+'回　目安 '+(random?duration(min)+" 〜 ":"")+duration(max)+(cfg.mute?" ／ 画面のみ":"")+'</small>';
       btn("start").disabled=btn("remember").disabled=false;
     }catch(err){out.textContent="設定を確認してください。";note(err.message)}
   }
   const controls=()=>random?
     grid(num("from","最短（秒）",cfg.from,.5,120,"0.1"),num("to","最長（秒）",cfg.to,.5,120,"0.1"))+
     check("hint","待ち時間を表示する（初期は非表示）",cfg.hint)+
     check("response","陸上で反応時間を測る",cfg.response)+
     '<small>待ち時間は毎回抽選。反応測定は乾いた手で座って操作し、飛び込みには使いません。</small>':
     '<div class="sc36grid">'+(cfg.unit==="sec"?num("interval","何秒ごと",cfg.interval,.25,600,"0.01"):num("bpm","1分あたりの回数",cfg.bpm,.1,240,"0.1"))+option("unit","設定単位",[["sec","秒"],["bpm","テンポ（BPM）"]],cfg.unit)+'</div>'+
     row(action("minus",cfg.unit==="sec"?"−0.05秒":"−1 BPM"),action("tap","タップで合わせる"),action("plus",cfg.unit==="sec"?"＋0.05秒":"＋1 BPM"))+
     '<details><summary>よく使う間隔・拍の強調</summary>'+row(...[.75,1,5,10,30,60].map(v=>action("quick-"+v,v+"秒")))+option("accent","まとまりの最初だけ音を高くする",[["0","強調なし"],["2","2拍"],["3","3拍"],["4","4拍"],["6","6拍"],["8","8拍"]],cfg.accent)+'</details>';
   function setup(){
     shutdown();view="edit";delete d.dataset.live;run=null;taps=[];
     paint(grid(alt("pulse","一定間隔",!random),alt("random","ランダム",random))+
       '<div class="sc36banner" id="u36Summary"></div><div class="sc36sheet">'+controls()+'</div>'+
       grid(num(random?"randomN":"n","1セットの合図数",count(),1,random?100:1000),num(random?"randomSets":"sets","セット数",sets(),1,30))+
       '<details><summary>準備・休み・音の設定</summary>'+
       grid(num("lead","最初の準備（秒）",cfg.lead,0,120,"0.1"),num("rest","セット間（秒）",cfg.rest,0,1800,"0.1"))+
       (random?num("wait","同じセット内の試行間休み（秒）",cfg.wait,0,600,"0.1")+'<small>準備や休みが終わってからランダム待ちに入ります。反応測定は合図後2.5秒までです。</small>':'<small>セットの間だけ、通常の合図間隔に休みを足します。</small>')+
       option("pitch","音の高さ",[["550","低め　550 Hz"],["880","標準　880 Hz"],["1250","高め　1250 Hz"],["1650","高い　1650 Hz"]],cfg.pitch)+
       '<label><span id="u36Level"></span><input id="u36volume" type="range" min="1" max="100" value="'+cfg.volume+'"></label>'+
       check("mute","音なし・画面だけで合図",cfg.mute)+row(action("remember","この設定を保存"),action("reset","標準値に戻す"))+'</details>'+
       '<p id="u36Message" role="status"></p><div class="sc36actions">'+action("sample","試聴")+action("start","合図を始める","sc36primary")+'</div>'+
       '<small>記録やSWOLFの集計をしない合図専用の練習です。音量と施設のルールを確認してください。画面を離れると停止します。</small>');
     preview();
   }
   function changeInterval(t){
     const next=Math.max(.25,Math.min(600,t));
     get(cfg.unit==="sec"?"interval":"bpm").value=cfg.unit==="sec"?rounded(next,3):rounded(60/next,3);
     preview();
   }
   function sonicStop(){
     clearTimeout(sampleStop);
     for(const o of sources){try{o.stop(0);o.disconnect()}catch{}}
     sources.clear();
   }
   function shutdown(){
     clearInterval(timer);timer=0;opToken++;sonicStop();
     if(ctx){const old=ctx;ctx=null;old.onstatechange=null;try{old.close().catch(()=>{})}catch{}}
   }
   function tone(strong=false,offset=0){
     if(cfg.mute||!ctx||ctx.state!=="running"||document.hidden||!d.open)return;
     const o=ctx.createOscillator(),g=ctx.createGain(),time=ctx.currentTime+offset;
     const end=time+(strong ? .11 : .075);
     o.frequency.value=Number(cfg.pitch)*(strong?1.25:1);o.type="sine";o.connect(g);g.connect(ctx.destination);
     g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(cfg.volume*.0017,time+.006);g.gain.setValueAtTime(cfg.volume*.0017,end-.012);g.gain.linearRampToValueAtTime(0,end);
     sources.add(o);o.onended=()=>{sources.delete(o);o.disconnect();g.disconnect()};
     o.start(time);o.stop(end);
   }
   function noAudio(){
     const el=get("Message");if(!el)return;
     note("この端末で音を開始できませんでした。");
     if(view==="starting")el.insertAdjacentHTML("beforeend",row(action("silentStart","音なし・画面だけで続ける")));
   }
   async function audio(){
     if(cfg.mute)return true;
     const version=opToken;
     try{
       const C=window.AudioContext||window.webkitAudioContext;
       if(!C)throw Error();
       const a=ctx=new C();
       if(a.state!=="running")await Promise.race([a.resume(),new Promise(resolve=>setTimeout(resolve,1700))]);
       if(version!==opToken||document.hidden||!d.open)return false;
       if(a.state!=="running")throw Error();
       a.onstatechange=()=>{if(a===ctx&&a.state!=="running"&&view==="run")pause("音声が中断されました。")};
       return true;
     }catch{
       if(version===opToken){shutdown();noAudio()}
       return false;
     }
   }
   async function sample(){
     read();shutdown();
     if(cfg.mute){note("画面のみの設定です。開始すると画面で合図します。");return}
     if(!await audio())return;
     try{tone();if(!random&&+cfg.accent)tone(true,.29);note(!random&&+cfg.accent?"通常音、強調音の順です。":"この音で合図します。");sampleStop=setTimeout(shutdown,650)}
     catch{shutdown();note("試聴できませんでした。")}
   }
   const reaction=()=>random&&cfg.response;
   const activeOther=()=>SWP.on||SWL.run||HI.run||CWT.run||hyRun()||document.querySelector("#swim35[open],#hyrox35[open]");
   const now=()=>performance.now();
   function queue(part,at,seconds){
     run.part=part;run.due=at+seconds*1000;run.length=seconds;run.armed=false;
   }
   function drawLive(){
     d.dataset.live="1";
     paint('<div class="sc36row"><span id="u36Set"></span><b class="sc36mark" id="u36Count"></b></div>'+
       '<div class="sc36meter"><i id="u36Bar"></i></div><div class="sc36pad" id="u36Pad"><span id="u36Head"></span><b id="u36Read"></b><small id="u36Sub"></small></div>'+
       (reaction()?action("respond","合図でタップ","sc36primary",'id="u36Tap"')+'<p id="u36Last" aria-live="polite"></p>':"")+
       '<p id="u36Message" role="status"></p>'+grid(action("pause","一時停止"),action("end","終了して結果へ"))+
       '<small>'+(reaction()?"合図が出る前のタップはフライングです。":"合図音の有無にかかわらず、画面でも確認できます。")+' 画面が隠れた場合は自動では再開しません。</small>');
   }
   function show(){
     if(!run||view!=="run"&&view!=="paused")return;
     const x=run,at=now(),paused=view==="paused",left=Math.max(0,(x.due-at)/1000);
     const active=x.part==="wait",waiting=random&&!cfg.hint&&["wait","lead","recover","rest"].includes(x.part);
     const flash=at<x.highlight,done=x.part==="done";
     const paintKey=[x.results.length,x.group,x.part,paused,flash,waiting||paused||done||flash?0:Math.floor(left*10)].join("/");
     if(x.paintKey===paintKey)return;
     x.paintKey=paintKey;
     let title="",value="",caption="";
     if(paused){
       title="一時停止中";value="停止";caption=random?"再開後に待ち時間を抽選し直します。":"残り "+rounded(x.remaining,2)+" 秒から再開";
     }else if(flash||x.part==="tap"){
       title=x.part==="tap"?"合図が出ました":random?"スタートの合図":"合図 "+x.lastIndex+" / "+count();
       value=random?"GO":String(x.lastIndex);
       caption=x.part==="tap"?"下のボタンを押してください":x.lastStrong?"強調拍":random?"":"次の合図まで "+rounded(pulse(),3)+"秒";
     }else if(done){title="合図終了";value="完了"}
     else if(waiting){title=active?"合図が出たらスタート":x.part==="rest"?"セット間の休み":"次の試行の準備";value=active?"構えて":"準備中";caption="残り時間は非表示です"}
     else{
       title=({lead:"準備",rest:"セット間の休み",recover:"次の試行の準備",wait:random?"スタートまで":"次の合図まで"})[x.part]||"準備";
       value=left>=60?Math.floor(left/60)+":"+String(Math.floor(left%60)).padStart(2,"0"):left.toFixed(1)+"秒";
       caption=active&&!random?rounded(pulse(),3)+"秒ごと ／ "+rounded(60/pulse(),1)+" BPM":x.part==="rest"?"次は "+(x.group+1)+"セット目":random?"毎回ランダム":"";
     }
     say("Set",(flash?x.lastGroup:x.group)+1+" / "+sets()+" セット");
     say("Count",x.results.length+" / "+x.limits.times+(reaction()?" 試行":" 回"));
     get("Bar").style.width=(100*x.results.length/x.limits.times)+"%";
     get("Pad").dataset.cue=flash&&!paused?"on":"";
     say("Head",title);say("Read",value);say("Sub",caption);
     btn("pause").textContent=paused?"再開":"一時停止";
     btn("pause").disabled=done;
     if(reaction()){
       get("Tap").disabled=paused||!["wait","tap"].includes(x.part);
       say("Tap",x.part==="tap"&&!paused?"今、タップ！":"合図でタップ");
       say("Last",x.results.length?"前回　"+resultLabel(x.results.at(-1)):"合図を待ってください。");
     }
   }
   function resultLabel(r){
     return r.milliseconds!=null?r.milliseconds+" ms":({early:"フライング",miss:"時間切れ",signal:"合図"}[r.kind]||"");
   }
   function advance(at,kind,ms){
     const x=run;
     x.results.push({group:x.group+1,index:x.index+1,wait:x.wait||0,kind,milliseconds:ms});
     x.index++;
     if(x.results.length>=x.limits.times){queue("done",at,random&&!reaction() ? .75 : .16);return}
     const groupDone=x.index>=count();
     if(groupDone){x.group++;x.index=0}
     if(random){
       queue(groupDone?"rest":"recover",at,groupDone?cfg.rest:cfg.wait);
     }else{
       if(groupDone&&cfg.rest>0)queue("rest",at,cfg.rest);
       else queue("wait",at,pulse());
     }
   }
   function cue(t){
     const x=run,at=x.due;
     const strong=!random&&!!+cfg.accent&&x.index%+cfg.accent===0;
     if(!x.armed)tone(strong);
     x.lastStrong=strong;x.lastIndex=x.index+1;x.lastGroup=x.group;
     x.highlight=t+(random?420:Math.min(200,pulse()*420));
     if(reaction()){x.stimulus=t;queue("tap",t,2.5)}
     else advance(random?t:at,"signal");
   }
   function tick(){
     if(view!=="run")return;
     const x=run,t=now();
     if(document.hidden||!d.open){pause("画面を離れたので停止しました。");return}
     if(t-x.lastTick>800||t-x.due>220){
       // 復帰直後に古い合図を連続発火させない。
       pause("時計の進みが不安定なため停止しました。");return;
     }
     x.lastTick=t;
     try{
       if(x.part==="done"&&t>=x.due){finish();return}
       if(["lead","rest","recover"].includes(x.part)&&t>=x.due){
         const wait=random?cfg.from+Math.random()*(cfg.to-cfg.from):x.part==="lead"?0:pulse();
         x.wait=wait;queue("wait",x.due,wait);
       }
       if(x.part==="wait"&&!random&&!x.armed&&x.due>t&&x.due-t<=55){
         tone(!!+cfg.accent&&x.index%+cfg.accent===0,(x.due-t)/1000);x.armed=true;
       }
       if(t>=x.due&&x.part==="wait")cue(t);
       else if(x.part==="tap"&&t>=x.due)advance(t,"miss");
       show();
     }catch{pause("音声または表示に問題があり、停止しました。")}
   }
   async function start(resume=false){
     if(view==="starting"||view==="run")return;
     if(activeOther()){note("ほかの計時やテンポ音を止めてから始めてください。");return}
     if(!resume&&view==="edit")read();
     let limits;
     try{limits=bounds()}catch(err){note(err.message);return}
     shutdown();
     const token=opToken,previous=view;
     view="starting";
     const b=btn(resume?"pause":previous==="edit"?"start":"again");if(b)b.disabled=true;
     note("準備しています…");
     const ok=await audio();
     if(token!==opToken||!ok||!d.open||document.hidden){
       if(view==="starting"){view=previous;if(b)b.disabled=false;if(!ok&&!get("Message")?.textContent)note("合図を開始できませんでした。")}
       return;
     }
     view="run";
     const t=now();
     if(!resume){
       run={group:0,index:0,results:[],limits,lastTick:t,highlight:0,lastGroup:0};
       queue("lead",t,cfg.lead);drawLive();
     }else{
       run.highlight=0;run.lastTick=t;
       if(random&&["wait","tap"].includes(run.part))queue("lead",t,0);
       else queue(run.part,t,run.remaining);
       note("");btn("pause").disabled=false;
     }
     timer=setInterval(tick,20);tick();
   }
   function pause(message){
     if(view!=="run")return;
     if(run.part==="done"){finish();return}
     run.remaining=Math.max(0,(run.due-now())/1000);
     view="paused";shutdown();show();note(message);
   }
   function respond(){
     if(view!=="run"||!reaction()||document.hidden)return;
     const x=run,t=now();
     if(x.part==="wait"){advance(t,"early")}
     else if(x.part==="tap"){const dt=Math.round(t-x.stimulus);if(dt>=2500)advance(t,"miss");else advance(t,"hit",dt)}
     else return;
     x.highlight=0;show();
   }
   function finish(){
     shutdown();view="result";delete d.dataset.live;
     const xs=run.results,ok=xs.filter(x=>x.kind==="hit").map(x=>x.milliseconds);
     const early=xs.filter(x=>x.kind==="early").length,miss=xs.filter(x=>x.kind==="miss").length;
     const headline=reaction()?"反応 "+ok.length+" / "+xs.length+" 回":"合図 "+xs.length+" / "+run.limits.times+" 回";
     const summary=reaction()?"フライング "+early+" ／ 時間切れ "+miss:random?"待ち時間 "+cfg.from+"〜"+cfg.to+"秒":rounded(pulse(),3)+"秒ごと　"+rounded(60/pulse(),1)+" BPM";
     const report=[headline,summary];
     if(ok.length)report.push("最短 "+Math.min(...ok)+" ms ／ 中央値 "+rounded(median(ok),1)+" ms");
     const groups=[...new Set(xs.map(x=>x.group))].map(g=>{
       const a=xs.filter(x=>x.group===g),valid=a.filter(x=>x.kind==="hit").map(x=>x.milliseconds);
       const label=g+"セット目　"+a.length+" / "+count()+"回"+(valid.length?"　中央値 "+rounded(median(valid),1)+" ms":"");
       report.push(label);
       const lines=a.map(x=>"抽選 "+rounded(x.wait,2)+"秒　"+resultLabel(x));
       if(random)report.push(...lines);
       return random?'<details><summary>'+label+'</summary><ol>'+lines.map(t=>'<li>'+t+'</li>').join("")+'</ol></details>':'<p>'+label+'</p>';
     }).join("");
     run.report=report.join("\n");
     paint('<div class="sc36banner"><small>'+(xs.length===run.limits.times?"設定した練習が終了":"ここまでの結果")+'</small><strong>'+headline+'</strong><small>'+summary+'</small></div>'+
       (ok.length?grid('<div class="sc36sheet"><small>最短</small><b class="sc36value">'+Math.min(...ok)+' ms</b></div>','<div class="sc36sheet"><small>中央値</small><b class="sc36value">'+rounded(median(ok),1)+' ms</b></div>'):"")+
       (reaction()?'<small>画面の合図を出す処理からタップまでの参考値です。音・表示・入力の遅延を含み、競技の公式反応時間とは異なります。フライングと時間切れは統計から除外しています。</small>':"")+
       '<div class="sc36sheet">'+(groups||"記録された合図はありません。")+'</div>'+
       action("again","同じ設定でもう一度","sc36primary")+row(action("edit","設定へ"),action("copy","結果をコピー"))+
       '<p id="u36Message" role="status"></p><small>今回の結果は画面を閉じると消えます。</small>');
   }
   function onInput(e){
     if(view!=="edit")return;
     if(ctx)shutdown();
     if(e.target.id==="u36unit"){
       const from=cfg.unit;
       read();
       if(from==="sec"&&between(cfg.interval,.25,600))cfg.bpm=rounded(60/cfg.interval,6);
       if(from==="bpm"&&between(cfg.bpm,.1,240))cfg.interval=rounded(60/cfg.bpm,6);
       setup();return;
     }
     preview();
   }
   d.addEventListener("input",onInput);
   d.addEventListener("pointerdown",e=>{
     if(e.button===0&&e.isPrimary&&e.target.closest('[data-cue36="respond"]')){e.preventDefault();respond()}
   });
   function close(){
     if(view==="run"||view==="paused"){finish();return}
     shutdown();d.close();
   }
   d.onclick=e=>{
     const b=e.target.closest("[data-cue36]");if(!b||b.disabled)return;
     const k=b.dataset.cue36;
     if(k==="close"){close();return}
     if(k==="silentStart"){
       cfg.mute=true;
       if(get("mute"))get("mute").checked=true;
       start(view==="paused");return;
     }
     if(k==="respond"){if(e.detail===0)respond();return}
     if(k==="pause"){if(view==="paused")start(true);else pause("再開を押すまで合図は鳴りません。");return}
     if(k==="end"){finish();return}
     if(k==="again"||k==="start"){start();return}
     if(k==="edit"){setup();return}
     if(k==="copy"){if(run?.report)copyText(run.report,b);return}
     if(view!=="edit")return;
     if(k==="pulse"||k==="random"){read();random=k==="random";setup();return}
     if(k==="sample"){sample();return}
     if(k==="remember"){read();try{bounds();note(keep(key,cfg)?"この端末に設定を保存しました。":NOSAVE)}catch(err){note(err.message)}return}
     if(k==="reset"){cfg={...defaults};setup();note("標準値に戻しました。次回も使うには設定を保存してください。");return}
     if(k.startsWith("quick-")){changeInterval(Number(k.slice(6)));return}
     if(k==="tap"){
       const t=now();
       if(t-taps.at(-1)>4000)taps=[];
       if(t-taps.at(-1)<250){note("0.25秒以上空けて押してください。");return}
       taps.push(t);taps=taps.slice(-9);
       if(taps.length<2){note("同じ間隔でもう一度タップしてください。");return}
       const sec=median(taps.slice(1).map((v,i)=>(v-taps[i])/1000));
       changeInterval(sec);note((taps.length-1)+"間隔の中央値を反映しました。");return;
     }
     if(k==="plus"||k==="minus"){
       const sign=k==="plus"?1:-1;
       if(cfg.unit==="sec")changeInterval((cfg.interval||1)+sign*.05);
       else changeInterval(60/Math.max(.1,Math.min(240,(cfg.bpm||50)+sign)));
     }
   };
   function interrupt(){
     if(view==="run")pause("画面やアプリを離れたため停止しました。");
     else if(view==="starting"||view==="edit"&&ctx){
       shutdown();
       if(view==="starting"){
         view=get("Summary")?"edit":btn("again")?"result":"paused";
         const button=btn(view==="edit"?"start":view==="result"?"again":"pause");
         if(button)button.disabled=false;
         note("開始を中止しました。もう一度押してください。");
       }
     }
   }
   const hide=()=>{if(document.hidden)interrupt()};
   document.addEventListener("visibilitychange",hide);
   addEventListener("pagehide",interrupt);addEventListener("blur",interrupt);addEventListener("hashchange",interrupt);
   d.addEventListener("cancel",e=>{e.preventDefault();close()});
   d.addEventListener("close",()=>{
     shutdown();document.removeEventListener("visibilitychange",hide);removeEventListener("pagehide",interrupt);removeEventListener("blur",interrupt);removeEventListener("hashchange",interrupt);d.remove();if(modal===d)modal=null;
   },{once:true});
   setup();d.showModal();
 }
 document.addEventListener("click",e=>{const x=e.target.closest("[data-swim36]");if(x)open(x.dataset.swim36)});
 return {entry,open};
})();

// 自作メニューの別案。元の練習や残り時間を記録扱いにしない。
window.swim44=(()=>{
 const entry='<div class="sec"><button class="btn" type="button" data-swim44 style="background:#113750;color:white;text-align:left;width:100%;white-space:normal;line-height:1.4;padding:12px 15px">時間に合わせて組み直す<span style="display:block;color:#cfebea;font-size:12px">退水時刻・距離・プール長で自作の別案を作る</span></button></div>';
 const pad=n=>String(n).padStart(2,'0');
 const fmt=n=>n<60?n+'秒':Math.floor(n/60)+'分'+(n%60?pad(n%60)+'秒':'');
 const meters=n=>yen(n)+'m';
 const now=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
 const wall=n=>(n>=86400?'翌 ':'')+pad(Math.floor(n/3600)%24)+':'+pad(Math.floor(n/60)%60)+(n%60?':'+pad(n%60):'');
 const stamp=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s)?Number(s.slice(0,2))*3600+Number(s.slice(3))*60:NaN;
 const checked=(x,a,b,t)=>{
  const s=String(x).normalize('NFKC').trim();
  if(!/^\d+$/.test(s)||+s<a||+s>b)throw Error(t+'は'+a+'〜'+b+'の整数です。');
  return +s;
 };
 const copy=o=>JSON.parse(JSON.stringify(o));
 const total=a=>a.reduce((s,n)=>s+n,0);
 const name=b=>SMH[b.h][1];
 const main=b=>b.h==='main'||b.h==='sprint';
 const counts=b=>b.r*total(b.x.map(x=>x.n));
 const units=b=>b.r*b.x.length;
 const empty=()=>({b:null,d:0,t:0,rows:0,n:0});
 const rate=(b,p)=>({b,d:smDist(b),t:smBlockSec(b,p),n:counts(b),rows:units(b)});
 const choices={keep:'全部残す',min:'必ず一部残す',auto:'調整に任せる',skip:'今回は外す'};
 const defaultRule=b=>b.h==='up'||b.h==='down'?'keep':main(b)?'min':'auto';
 const rules=['全体を残す','メイン優先','距離優先'];
 const note=['各区分をなるべく残し、本数を分けます。','メインとスプリントを先に確保します。','1分あたりの距離が長い行から増やします。'];
 function budget(a){
  const start=stamp(a.start);
  if(!Number.isInteger(start))throw Error('開始時刻を入力してください。');
  const duration=a.mode==='clock'?(stamp(a.end)-start+86400)%86400:checked(a.min,1,360,'持ち時間')*60;
  if(!Number.isInteger(duration)||duration<=0||duration>21600)throw Error('開始から退水まで1分〜6時間で設定してください。翌日にも対応します。');
  const reserve=checked(a.buffer,0,90,'予備時間')*60;
  if(reserve>=duration)throw Error('予備時間を持ち時間より短くしてください。');
  const pool=+a.pool;
  const d=a.cap.trim()?checked(a.cap,pool,50000,'距離上限'):50000;
  return {start,duration,reserve,t:duration-reserve,d,pool,p:checked(a.pace,50,240,'100mの目安秒'),bonus:+a.bonus,pair:a.pair};
 }
 // 行の順序・個人メドレー・SKPS・指定された変化を壊さずに作れる候補だけ列挙する。
 function levels(part,lim,i){
  const block=copy(part.b),{pool,p,bonus,pair}=lim;
  const tag=(i+1)+' '+name(block)+' ／ ';
  const fails=msg=>{throw Error(tag+msg)};
  if(part.rule==='skip')return {values:[empty()],min:0,part,joined:0};
  let joined=0;
  for(const x of block.x){
   const unit=pool*(x.s==='im'||x.k==='skps'?4:1);
   let sec=smSec(x,p);
   if(x.d%unit){
    if(pair&&pool===50&&unit===50&&x.d===25&&x.n%2===0&&x.k==='s'&&!x.m&&!x.w&&['easy','smooth','mod'].includes(x.e)){
     x.d=50;x.n/=2;sec*=2;joined++;x.c=sec;
    }else fails(x.d+'mは'+unit+'m単位に合いません。プール長か区分の指定を確認してください。');
   }
   if(bonus)x.c=sec+bonus;
   if(smSec(x,p)>7200||smSec(x,p)<5)fails('1本の出発間隔を5秒〜2時間にしてください。');
  }
  const all=rate(block,p),values=[empty()];
  if(part.rule==='keep')values.push(all);
  else{
   const row=block.x[0];
   const simple=block.x.length===1&&!row.w&&['','even','alt','bld','dps','neg','tup'].includes(row.m);
   if(simple){
    const step=row.m==='alt'?2:1;
    for(let n=step;n<row.n;n+=step){
     if(row.m==='alt'&&row.n%2!==0)continue;
     values.push(rate({...block,r:1,x:[{...row,n}]},p));
    }
   }
   for(let r=1;r<=block.r;r++)values.push(rate({...block,r},p));
  }
  return {values,min:part.rule==='auto'?0:1,part,joined};
 }
 const sizes=(all,picks)=>{
  const sum={d:0,t:0,rows:0,n:0};
  all.forEach((u,i)=>{const z=u.values[picks[i]];for(const key of Object.keys(sum))sum[key]+=z[key]});
  return sum;
 };
 const fits=(z,lim)=>z.d<=lim.d&&z.t<=lim.t&&z.rows<=300;
 function next(sum,u,j,k){
  const a=u.values[j],b=u.values[k];
  return {d:sum.d-a.d+b.d,t:sum.t-a.t+b.t,rows:sum.rows-a.rows+b.rows,n:sum.n-a.n+b.n};
 }
 // 上限内で一段ずつ増やす。距離優先は近似で、数学的な最大値は保証しない。
 function allocate(all,lim,policy){
  const pick=all.map(u=>u.min);
  let sum=sizes(all,pick);
  if(!fits(sum,lim))throw Error('残す指定だけで'+meters(sum.d)+'・'+fmt(sum.t)+(sum.rows>300?'・展開後'+sum.rows+'行':'')+'。上限か「残し方」を変更してください。');
  for(;;){
   let best=null,weight=Infinity;
   for(let i=0;i<all.length;i++){
    const u=all[i],j=pick[i],v=u.values;
    if(j>=v.length-1)continue;
    const plus=next(sum,u,j,j+1);if(!fits(plus,lim))continue;
    const time=plus.t-sum.t,dist=plus.d-sum.d;
    const ratio=v[j].d/v.at(-1).d;
    const score=policy===2?time/dist:ratio+time/1e8+(policy===1&&!main(u.part.b)?2:0);
    if(score<weight){weight=score;best={i,plus}}
   }
   if(!best)break;
   pick[best.i]++;sum=best.plus;
  }
  return {policy,pick,sum};
 }
 function plan(parts,lim){
  const all=parts.map((s,i)=>levels(s,lim,i));
  const variants=[],seen=new Set();
  for(let i=0;i<3;i++){
   const v=allocate(all,lim,i),key=v.pick.join(',');
   if(v.sum.d&&!seen.has(key)){variants.push(v);seen.add(key)}
  }
  if(!variants.length)throw Error('この条件では1本も入りません。上限や「残し方」を確認してください。');
  return {all,variants,lim};
 }
 const css='<style>'+
 '#swim44{--sea:#006859;--ink:#0d3042;--sub:#436073;border:0;padding:0;margin:auto;width:min(100%,555px);max-width:100%;max-height:96vh;max-height:96dvh;overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;background:#edf4f6;color:var(--ink);color-scheme:light;border-radius:19px;font:15px/1.45 system-ui;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}#swim44::backdrop{background:#041e30cc}'+
 '#swim44 *{box-sizing:border-box;min-width:0}#swim44 [hidden]{display:none!important}#swim44 .pad44{padding:12px;display:grid;gap:8px}#swim44 :is(p,h2,h3,small){color:inherit;font:inherit;margin:0}#swim44 h2{font-weight:800;font-size:18px}#swim44 h3{font-weight:750;font-size:16px}#swim44 p{font-size:14px}#swim44 small{color:var(--sub);font-size:12px;display:block}'+
 '#swim44 :is(input,select,button){font:inherit;font-size:16px;color:inherit;min-height:43px;background:white;border:1px solid #b9cbd2;border-radius:11px;padding:6px 8px;width:100%;margin:0;line-height:1.32;max-width:100%}#swim44 label{display:grid;gap:4px;margin:0;font-size:13px;font-weight:650;color:inherit}#swim44 button{cursor:pointer;font-size:14px;font-weight:700;touch-action:manipulation}#swim44 button:disabled{cursor:default;opacity:.47}#swim44 button.active44,#swim44 button[aria-pressed=true]{background:var(--sea);border:1px solid var(--sea);color:white}#swim44 button.active44{font-size:16px;min-height:48px}#swim44 button:focus-visible{outline:3px solid #0266a0}'+
 '#swim44 .line44{display:flex;align-items:center;justify-content:space-between;gap:6px}#swim44 .line44 button{width:auto;padding:5px 9px;min-width:40px}#swim44 .two44,#swim44 .modes44,#swim44 .four44{display:grid;gap:6px;grid-template-columns:repeat(2,minmax(0,1fr));align-items:end}#swim44 .modes44{grid-template-columns:repeat(var(--v),minmax(0,1fr));align-items:stretch}#swim44 .four44{grid-template-columns:repeat(4,minmax(0,1fr))}#swim44 .modes44 button,#swim44 .four44 button{font-size:13px;padding-inline:3px}#swim44 .modes44 small{color:inherit;font-size:11px}'+
 '#swim44 .card44,#swim44 .hero44{display:grid;gap:8px;background:white;padding:12px;border-radius:15px;border:1px solid #d7e4eb}#swim44 .hero44{color:#f8fffd;background:#0c3549;border:none;gap:6px}#swim44 .hero44 strong{color:#9dffd8;line-height:1.2;font-size:24px;letter-spacing:-.4px}#swim44 .hero44 small{color:#d1ebee}#swim44 .rail44{height:9px;display:flex;gap:2px;overflow:hidden;background:#345263;border-radius:8px;margin:2px 0}#swim44 .rail44 i{background:#77cbe7}#swim44 .rail44 .accent44{background:#a1ffd9}#swim44 .rail44 .end44{background:#f1d67b}'+
 '#swim44 summary{cursor:pointer;font-weight:700;font-size:14px;min-height:32px;padding:5px 0}#swim44 details[open]>summary{margin-bottom:6px}#swim44 details.card44{display:block}#swim44 .stack44{display:grid;gap:8px}#swim44 .block44{display:grid;gap:6px;padding:8px 0;border-top:1px solid #d8e5ea}#swim44 .block44>div>select{font-size:14px}#swim44 .block44 b{font-size:15px}#swim44 label.ck44{display:flex;align-items:center;gap:6px}#swim44 .ck44 input{width:21px;height:21px;min-height:0;flex:none;accent-color:var(--sea)}'+
 '#swim44 .bad44,#swim44 [role=status]{color:#864410;font-size:13px;line-height:1.45;font-weight:650}#swim44 [role=status]:empty{display:none}#swim44 .dock44{display:grid;gap:6px;position:sticky;bottom:0;background:#edf4f6;padding:5px 0 max(4px,env(safe-area-inset-bottom))}#swim44 .tag44{font-size:12px;color:#006859;padding:3px 6px;background:#ddf5ea;font-weight:700;border-radius:8px}#swim44 .tick44{font-size:13px;color:var(--sea);font-weight:750}'+
 '@media(max-width:355px){#swim44 .pad44{padding:8px;gap:6px}#swim44 .card44,#swim44 .hero44{padding:9px;gap:6px}#swim44 .hero44 strong{font-size:21px}#swim44 button{font-size:13px;padding:5px 4px}#swim44 select{font-size:14px}#swim44 .modes44 button{font-size:12px}#swim44 .block44>div>select{font-size:13px}}'+
 '</style>';

 const press=(op,msg,cls='',off=false)=>'<button type="button" class="'+cls+'" data-a44="'+op+'"'+(off?' disabled':'')+'>'+msg+'</button>';
 const opt=(v,t,k)=>'<option value="'+esc(String(v))+'"'+(String(v)===String(k)?' selected':'')+'>'+esc(t)+'</option>';
 const sel=(key,label,items,value)=>'<label>'+label+'<select id="a44'+key+'">'+items.map(([n,t])=>opt(n,t,value)).join('')+'</select></label>';
 const field=(key,label,value,type='text',hint='')=>'<label>'+label+'<input type="'+type+'" id="a44'+key+'" '+(type==='text'?'inputmode="numeric" maxlength="6" ':'')+'value="'+esc(String(value))+'" placeholder="'+esc(hint)+'" autocomplete="off"></label>';
 const two=(x,y)=>'<div class="two44">'+x+y+'</div>';
 const line=(x,y)=>'<div class="line44">'+x+y+'</div>';
 const title=t=>line('<h2>'+t+'</h2>',press('close','閉じる'));
 const status='<div role="status" id="a44Msg"></div>';
 const locked=()=>typeof mpUnlocked!=='function'||!mpUnlocked();
 const baseName=s=>(s.id?'保存 '+dstr(s.d):'自作中')+' ・ '+(s.m.t||'名前なし')+' ／ '+meters(smSum(s.m).d);
 const summary=b=>(b.r>1?b.r+'周 ／ ':'')+b.x.map(x=>smLine(x)).join('・');
 const timeText=(m,lim)=>wall(lim.start)+' → '+wall(lim.start+smSum(m).t);
 function open(){
  if(locked()||document.getElementById('swim44'))return;
  const saved=smGet();
  const menus=[{m:saved.cur},...saved.a.slice().reverse()].filter(s=>s.m.b.some(b=>b.x.length));
  const d=document.createElement('dialog');d.id='swim44';d.setAttribute('aria-label','自作メニューの時間調整');
  d.innerHTML=css+'<div class="pad44"></div>';document.body.append(d);
  const root=d.querySelector('.pad44'),get=k=>d.querySelector('#a44'+k);
  const btn=k=>d.querySelector('[data-a44="'+k+'"]');
  const say=t=>{if(get('Msg'))get('Msg').textContent=t};
  const paint=h=>{root.innerHTML=h;d.scrollTop=0};
  const choicesFor=menus.map((s,i)=>[i,baseName(s)]);
  let source=0,parts=[],stage='',draft=null,lastPick=null,undo=[],history=[],dirty=false,published=false,closed=false,ix=0;
  const recent=[];
  const local=now();
  const cfg={mode:'minutes',min:'45',start:local,end:wall((stamp(local)+45*60)%86400),buffer:'0',cap:'',pool:25,pace:90,bonus:0,pair:false};
  const makePart=(b,added='')=>({b,rule:defaultRule(b),added});
  const trim=s=>smStr(s,40).trim();
  const guard=()=>{
   if(closed)return false;
   if(locked()){close();return false}
   return true;
  };
  function changed(first=false){
   const s=menus[source].m;
   parts=s.b.filter(b=>b.x.length).map(b=>makePart(b));
   cfg.pace=s.p;
   if(first){
    cfg.pool=s.c;
    cfg.min=String(Math.max(1,Math.min(360,Math.ceil(smSum(s).t/60))));
    cfg.end=wall((stamp(cfg.start)+Number(cfg.min)*60)%86400);
   }
   history=[];dirty=false;
  }
  function page(){
   stage='setup';
   if(!menus.length){
    paint(title('時間に合わせて組み直す')+'<div class="card44"><h3>元にするメニューがありません</h3><p>自作の画面で泳ぐ内容を1行以上入れると、時間ごとに別案を作れます。</p>'+press('close','自作に戻る','active44')+'</div>');return;
   }
   paint(title('時間に合わせて組み直す')+
    '<div class="card44">'+sel('Source','使うメニュー',choicesFor,source)+
    '<small id="a44Original"></small></div>'+
    '<div class="card44">'+two(press('minutes','持ち時間から'),press('clock','退水時刻から'))+
    '<div class="two44">'+field('start','開始予定',cfg.start,'time')+field('min','持ち時間（分）',cfg.min)+field('end','退水時刻',cfg.end,'time')+'</div>'+
    '<div class="four44" id="a44Quick">'+[30,45,60,90].map(n=>press('time'+n,n+'分')).join('')+'</div>'+
    two(field('buffer','予備時間（分）',cfg.buffer),field('cap','距離上限（m）',cfg.cap,'text','指定なし'))+
    '<small>開始と退水の間は最大6時間。休みを含めて組み、予備時間は空けます。</small></div>'+
    '<details class="card44" id="a44PoolPanel"><summary id="a44PoolLabel">プールと出発間隔</summary><div class="stack44">'+
    two(sel('pool','プール長',[[25,'25m'],[50,'50m']],cfg.pool),field('pace','100mの目安秒',cfg.pace))+
    sel('bonus','1本の出発間隔を延ばす',[[0,'元の設定'],[5,'＋5秒'],[10,'＋10秒'],[15,'＋15秒'],[30,'＋30秒'],[60,'＋60秒']],cfg.bonus)+
    '<small>100mの目安は自動間隔に使います。秒を足すと、調整後の全行が固定間隔になります。余った時間を埋めるために間隔を詰めることはありません。</small>'+
    '<label class="ck44"><input id="a44pair" type="checkbox"'+(cfg.pair?' checked':'')+'>25mを2本つないで50mにする</label>'+
    '<small>50mプールで、メモ・変化のない普通の泳ぎ（Easy・Smooth・Moderate）の偶数本だけ。25m地点の休みはなくなり、出発間隔は2本分になります。</small>'+
    press('fit','合わない区分をまとめて外す')+'</div></details>'+
    '<details class="card44" id="a44Edit"><summary id="a44EditTitle">区分の残し方と並び</summary>'+
    '<small>「全部残す」は本数も維持。「必ず一部残す」は少なくとも1周、単純な1行なら1本から。お任せの区分は入らない場合があります。</small>'+
    '<div id="a44Rows"></div>'+two(press('undoEdit','1つ戻す'),press('reset','元の区分に戻す'))+
    '<details id="a44Library"><summary>＋ ほかの練習から区分を足す</summary><div class="stack44">'+sel('from','メニュー',choicesFor,source)+
    '<label>追加する区分<select id="a44piece"></select></label>'+press('append','この区分を足す')+
    '<small>最後のクールダウンの前に追加します。自動の出発間隔は今回の目安で計算します。</small></div></details></details>'+
    '<div class="dock44"><div id="a44Preview"></div>'+status+press('go','候補を比べる','active44')+'</div>');
   fromMenu();partsList();preview();
  }
  function fromMenu(){
   const s=menus[+get('from').value];
   get('piece').innerHTML=s.m.b.map((b,i)=>b.x.length?opt(i,name(b)+' ・ '+meters(smDist(b))+'　'+summary(b),-1):'').join('');
  }
  function partsList(){
   get('EditTitle').textContent='区分の残し方・並び・追加　'+parts.filter(v=>v.rule!=='skip').length+' / '+parts.length;
   get('Rows').innerHTML=parts.map(({b,rule,added},i)=>
    '<div class="block44">'+line('<b>'+(i+1)+'. '+name(b)+'</b>','<b>'+meters(smDist(b))+'</b>')+
    (added?'<small>追加　'+esc(added)+'</small>':'')+
    '<small>'+esc(summary(b))+'</small>'+line('<select data-rule44="'+i+'" aria-label="'+(i+1)+' '+name(b)+'の残し方">'+Object.entries(choices).map(([k,t])=>opt(k,t,rule)).join('')+'</select>',
    press('up'+i,'↑','',!i)+press('down'+i,'↓','',i===parts.length-1))+'</div>').join('');
   get('Rows').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-label',(1+Math.floor(i/2))+'番の区分を'+(i%2?'下':'上')+'に移動'));
   btn('undoEdit').disabled=!history.length;
  }
  function track(){
   history.push(parts.map(v=>({...v})));if(history.length>20)history.shift();dirty=true;
  }
  function read(){
   for(const k of Object.keys(cfg)){
    const e=get(k);if(!e)continue;cfg[k]=e.type==='checkbox'?e.checked:e.value;
   }
  }
  function preview(msg=''){
   read();const m=menus[source].m,s=smSum(m),clock=cfg.mode==='clock';
   get('Original').textContent='元の練習　'+meters(s.d)+' ・ '+fmt(s.t)+' ・ '+m.c+'mプール。元データは残ります。';
   get('min').parentElement.hidden=get('Quick').hidden=clock;
   get('end').parentElement.hidden=!clock;
   for(const k of ['minutes','clock'])btn(k).setAttribute('aria-pressed',String(cfg.mode===k));
   get('pair').disabled=+cfg.pool!==50;
   get('PoolLabel').textContent=cfg.pool+'mプール・100m '+(cfg.pace||'—')+'秒・間隔＋'+cfg.bonus+'秒';
   btn('go').disabled=true;get('Preview').replaceChildren();draft=null;
   try{
    const lim=budget(cfg);
    draft=plan(parts,lim);
    const v=draft.variants[0].sum;
    get('Preview').innerHTML='<div class="hero44">'+line('<b>使える時間 '+fmt(lim.t)+'</b>','<small>退水 '+wall(lim.start+lim.duration)+'</small>')+
      '<small>候補 '+draft.variants.length+'案 ／ 最初の案は '+meters(v.d)+' ・ '+fmt(v.t)+'</small></div>';
    btn('go').disabled=false;say(msg);
   }catch(e){say(e.message)}
  }
  function adjust(){
   if(!guard())return;
   const k=get('Source').value;
   if(+k!==source){
    if(dirty&&!confirm('選んだメニューの区分と100mの目安に切り替えますか？ 持ち時間とプール長は維持します。')){get('Source').value=source;return}
    source=+k;changed();page();
   }
  }
  function apply(key){
   if(!menus.length)return;
   if(key==='go'){
    preview();if(!draft)return;
    ix=0;lastPick=draft.variants[0].pick.slice();undo=[];stage='result';show();return;
   }
   if(key==='minutes'||key==='clock'){
    read();
    if(key!==cfg.mode){
     const v=stamp(cfg.start),minutes=Number(String(cfg.min).normalize('NFKC').trim());
     if(key==='clock'&&Number.isInteger(v)&&Number.isInteger(minutes)&&minutes>0&&minutes<=360)get('end').value=wall((v+minutes*60)%86400);
     if(key==='minutes'&&Number.isInteger(v)&&Number.isInteger(stamp(cfg.end)))get('min').value=String(((stamp(cfg.end)-v+86400)%86400)/60);
     cfg.mode=key;
    }
    preview();return;
   }
   if(key.startsWith('time')){get('min').value=key.slice(4);preview();return}
   let msg='';
   if(key==='append'){
    if(parts.length>=30){say('区分は30個までです。');return}
    const m=menus[+get('from').value].m,b=m.b[+get('piece').value];
    const pos=b.h==='down'||parts.at(-1)?.b.h!=='down'?parts.length:parts.length-1;
    track();parts.splice(pos,0,makePart(b,m.t||'名前なし'));msg=name(b)+'を'+(pos+1)+'番目に追加しました。';
   }else if(key==='fit'){
    read();let lim;
    try{lim=budget(cfg)}catch(e){say(e.message);return}
    const bad=parts.filter((v,i)=>{try{levels(v,lim,i);return false}catch{return true}});
    if(!bad.length){say('今のプール長と間隔で使えます。');return}
    if(!confirm('以下の区分を丸ごと外しますか？\n'+bad.map(b=>name(b.b)+' '+meters(smDist(b.b))).join('\n')))return;
    track();bad.forEach(b=>b.rule='skip');get('Edit').open=true;msg=bad.length+'区分を外しました。';
   }else if(key==='reset'){
    track();parts=menus[source].m.b.filter(b=>b.x.length).map(b=>makePart(b));
   }else if(key==='undoEdit'){
    if(!history.length)return;
    parts=history.pop();
   }else if(/^(up|down)\d+$/.test(key)){
    const i=Number(key.match(/\d+/)[0]),j=i+(key.startsWith('up')?-1:1);if(!parts[j])return;
    track();[parts[i],parts[j]]=[parts[j],parts[i]];
   }else return;
   partsList();preview(msg);
  }

  let fileTitle='',withMemo=false;
  const menu=()=>{
   const {all,lim}=draft,m=menus[source].m;
   return {...m,t:trim(fileTitle)||'練習の別案',c:lim.pool,p:lim.p,b:all.map((u,i)=>u.values[lastPick[i]].b).filter(Boolean)};
  };
  function existing(m){
   const sig=JSON.stringify(cleanSm(m)),a=smGet().a;
   return recent.find(x=>x.sig===sig&&a.some(s=>s.id===x.id&&JSON.stringify(s.m)===sig))?.id;
  }
  function show(msg='',stay=false){
   const {all,lim,variants}=draft;
   if(!fileTitle)fileTitle=trim(Math.floor(lim.t/60)+'分版 '+(menus[source].m.t||'水泳'));
   const scroll=d.scrollTop,m=menu(),sum=sizes(all,lastPick),left=lim.t-sum.t,old=smSum(menus[source].m);
   const changed=JSON.stringify(lastPick)!==JSON.stringify(variants[ix].pick);
   const joined=total(all.map((u,i)=>lastPick[i]?u.joined:0));
   let cursor=lim.start,warnings=0;
   const blocks=all.map((u,i)=>{
    const j=lastPick[i],v=u.values[j],b=v.b,base=u.part.b,removed=!b;
    const plus=j+1<u.values.length?next(sum,u,j,j+1):null,minus=j>u.min?next(sum,u,j,j-1):null;
    const inc=plus&&fits(plus,lim),dec=minus&&minus.d;
    const oldCount=counts(base),shift=v.d-smDist(base);
    const moving=shift!==0||!!u.part.added||!!u.joined;
    const at=cursor;cursor+=v.t;
    const slow=b?.x.some(x=>smSec(x,lim.p)<smSwim(x,lim.p));if(slow)warnings++;
    const opts=u.values.length-1>u.min?line(
     press('less'+i,'−','',!dec),'<small>'+(removed?'お任せで省略':b.r>1?b.r+'周':v.n+'本')+(plus&&!inc?' ・ 上限':'')+'</small>'+press('more'+i,'＋','',!inc)):'';
    return '<div class="block44">'+
      line('<b>'+(i+1)+'. '+name(base)+'</b>',removed?'<small>今回は外す</small>':'<b>'+meters(v.d)+'</b>')+
      (removed?'<small>'+meters(smDist(base))+'を省略</small>':
       '<div class="tick44">'+wall(at)+' → '+wall(cursor)+'　'+fmt(v.t)+'</div>'+
       (moving?'<small class="bad44">'+(u.part.added?'追加 ／ ':'')+(u.joined?'25mを連結 ／ ':'')+oldCount+'本 → '+v.n+'本　'+(shift>0?'＋':'')+shift+'m</small>':'')+
       b.x.map(x=>'<div><p>'+esc(smLine(x))+'　@'+swClk(smSec(x,lim.p))+'</p><small>'+esc([SME[x.e][0],x.m?SMM[x.m][0]:'',x.w].filter(Boolean).join(' ／ '))+'</small></div>').join('')+
       (b.z||b.r>1?'<small>'+b.r+'周'+(b.z?' ／ 各周の後に '+fmt(b.z)+'休み':'')+'</small>':'')+
       (slow?'<small class="bad44">100mの目安から見ると出発間隔が短い行があります。</small>':''))+
       opts+'</div>';
   }).join('');
   const savedId=existing(m),warn=warnings>0;
   const stats=smSum(m),mainM=(stats.h.main||0)+(stats.h.sprint||0);
   const partsRail=m.b.map(b=>'<i style="flex:'+smBlockSec(b,m.p)+'" class="'+(main(b)?'accent44':b.h==='down'?'end44':'')+'"></i>').join('')+(left?'<i style="flex:'+left+';background:transparent"></i>':'');
   paint(title('今日の別案')+
    (variants.length>1?'<div class="modes44" style="--v:'+variants.length+'">'+variants.map((v,i)=>'<button type="button" data-a44="use'+i+'" aria-pressed="'+(ix===i)+'">'+rules[v.policy]+'<small>'+meters(v.sum.d)+'</small></button>').join('')+'</div>':'')+
    '<div class="hero44">'+line('<b>'+timeText(m,lim)+'</b>','<small>'+m.c+'mプール</small>')+
    '<strong>'+meters(sum.d)+' ・ '+fmt(sum.t)+'</strong>'+
    '<div class="rail44" aria-hidden="true">'+partsRail+'</div>'+
    '<small>'+sum.n+'本 ／ メイン・スプリント '+meters(mainM)+' ／ 空き '+fmt(left)+'</small>'+
    '<small>退水 '+wall(lim.start+lim.duration)+'　予備 '+fmt(lim.reserve)+' は別に確保</small></div>'+
    '<div class="card44">'+line('<small>元の練習 '+meters(old.d)+'・'+fmt(old.t)+'</small>','<span class="tag44">'+(changed?'調整済み':variants.length===1?'候補1案':rules[variants[ix].policy])+'</span>')+
    '<small>'+(variants.length===1?'同じ内容の候補は1つにまとめています。':note[variants[ix].policy])+'時間は各行の最終サークル・各周の最後の休み込み。実際の終了時刻は前後します。</small>'+
    (joined?'<p class="bad44">25mをつないだ行が'+joined+'行あります。途中の壁で休めません。</p>':'')+
    (warn?'<p class="bad44">出発間隔が目安より短い区分が'+warnings+'つあります。必要なら条件に戻って間隔を延ばしてください。</p>':'')+
    two(press('back','条件を変える'),press('undo','調整を戻す','',!undo.length))+'</div>'+
    '<div class="card44">'+line('<h3>泳ぐ順番と時刻</h3>',press('board','時刻表の画像'))+'<small>＋と−で、上限内で1段ずつ調整。順番を変える場合は「条件を変える」へ。</small>'+blocks+'</div>'+
    '<div class="card44">'+
    '<label>別名で保存する名前<input type="text" id="a44Name" maxlength="40" autocomplete="off" value="'+esc(fileTitle)+'"></label>'+
    press('keep',savedId?'別名で保存済み':'この案を別名で保存','',!!savedId)+
    '<label class="ck44"><input id="a44Memo" type="checkbox"'+(withMemo?' checked':'')+'>コピーに名前と行メモを含める</label>'+
    press('copy','時刻つきでコピー')+
    '<small>チェック表は別名で保存して開きます。途中のチェック表があるときは、その再開確認が先です。ペースクロックは保存せず開けます。最後の休みは再生に含みません。</small>'+
    (sum.n>300?'<small class="bad44">ペースクロックの上限は300本です。</small>':'')+'</div>'+
    '<div class="dock44">'+status+two(press('clockGo','ペースクロック','',sum.n>300),press('check',savedId?'チェック表へ':'保存してチェック表へ','active44'))+'</div>');
   root.querySelectorAll('[data-a44^="less"],[data-a44^="more"]').forEach(b=>{
    const op=b.dataset.a44;
    b.setAttribute('aria-label',(+op.slice(4)+1)+'番の区分を'+(op.startsWith('less')?'減らす':'増やす'));
   });
   if(stay)d.scrollTop=scroll;
   say(msg);
  }
  function write(){
   if(!guard())return;
   const m=menu(),id=existing(m);
   if(id)return id;
   const s=smGet(),sum=smSum(m);
   if(s.a.length>=80){say('保存は80件までです。既存のメニューは残しました。');return}
   const safe=cleanSm(m);
   if(!sum.d||!sm31fits(safe,safe.b)||smSum(safe).d!==sum.d||smSum(safe).t!==sum.t||!fits(sizes(draft.all,lastPick),draft.lim)){
    say('上限または練習内容を確認してください。保存していません。');return;
   }
   const newKey=newId();
   s.a.push({id:newKey,d:today(),m:safe});
   if(!smKeep(s)){say('端末に保存できません。時刻つきコピーを利用してください。');return}
   recent.push({id:newKey,sig:JSON.stringify(safe)});published=true;
   return newKey;
  }
  let sheet=0,byTime=false,prevScroll=0;
  function timetable(){
   const m=menu(),rows=[];let t=0;
   for(const b of m.b)for(let j=1;j<=b.r;j++){
    b.x.forEach((x,i)=>{
     const rest=i===b.x.length-1?b.z:0,c=smSec(x,m.p);
     rows.push({x,t,c,h:name(b)+(b.r>1?' '+j+'/'+b.r:''),rest});
     t+=x.n*c+rest;
    });
   }
   const pages=Math.ceil(rows.length/6),s=smSum(m);
   const at=sec=>byTime?wall(draft.lim.start+sec):Math.floor(sec/60)+':'+pad(sec%60);
   sheet=Math.max(0,Math.min(pages-1,sheet));
   stage='board';
   paint(title('泳ぐ順番を画像に')+
    '<div class="card44">'+two(press('elapsed','開始からの経過'),press('actual','予定の時刻'))+
    '<canvas id="a44Sheet" width="1080" height="1920" style="display:block;width:min(100%,34dvh);height:auto;margin:auto;border-radius:14px" aria-label="練習の時刻表"></canvas>'+
    line(press('prev','前へ','',sheet===0),'<b>'+(sheet+1)+' / '+pages+' 枚</b>'+press('next','次へ','',sheet===pages-1))+
    '<small>1枚につき6行。名前・行メモは載せません。変更した休みや出発位置、メモの指示は元の内容も確認してください。</small></div>'+
    '<div class="dock44">'+status+two(press('return','別案に戻る'),press('png','この画像を保存','active44'))+'</div>');
   btn('elapsed').setAttribute('aria-pressed',String(!byTime));btn('actual').setAttribute('aria-pressed',String(byTime));
   const x=get('Sheet').getContext('2d');
   const box=(l,y,w,h,c)=>{x.fillStyle=c;x.fillRect(l,y,w,h)};
   const type=(str,l,y,n,max,col='#f2fcff',align='left')=>{
    x.font='800 '+n+'px Arial,"Yu Gothic UI","Hiragino Sans",sans-serif';x.fillStyle=col;x.textAlign=align;x.fillText(str,l,y,max);
   };
   const lime='#a7ffde',sea='#0a2a40',sky='#9de6fb';
   box(0,0,1080,1920,sea);box(0,0,1080,22,lime);
   for(let i=0;i<3;i++){
    x.strokeStyle='#347c88';x.lineWidth=7;x.beginPath();x.moveTo(740,98+i*30);
    for(let p=740;p<1020;p+=94)x.bezierCurveTo(p+32,58+i*30,p+62,138+i*30,p+94,98+i*30);
    x.stroke();
   }
   type('POOL  /  SESSION',64,113,48,620,sky);
   type(meters(s.d),58,243,107,480,lime);
   type(fmt(s.t),1015,237,73,430,'#fff','right');
   type(m.c+'mプール　／　'+(byTime?'出発予定':'開始から')+'　／　1本の間隔',64,322,43,952);
   const slice=rows.slice(sheet*6,sheet*6+6),alt=byTime?'時刻':'経過';
   const desc=[];
   slice.forEach(({x:v,t,c,h,rest},i)=>{
    const y=373+222*i,mode=[SME[v.e][0],v.m?SMM[v.m][0]:'',rest?'後 '+swClk(rest)+' 休み':''].filter(Boolean).join(' ／ ');
    box(52,y,976,208,i%2?'#123951':'#0c4657');
    box(52,y,7,208,i%2?sky:lime);
    type(at(t),83,y+78,64,310,lime);
    type(h,83,y+159,44,300,'#f7faf8');
    type(smLine(v),418,y+76,60,574);
    type('@'+swClk(c),418,y+156,51,205,sky);
    const label=SME[v.e][0]+(v.m?' / '+SMM[v.m][0]:'');
    type(label,642,y+(rest?132:155),38,353);
    if(rest)type('後 '+swClk(rest)+' 休み',642,y+179,36,353,sky);
    desc.push(alt+' '+at(t)+' '+h+' '+smLine(v)+' @'+swClk(c)+' '+mode);
   });
   const boundary=rows[(sheet+1)*6];
   type((boundary?'次の行 ':'終了目安 ')+at(boundary?boundary.t:t),62,1815,57,690,lime);
   type((sheet+1)+' / '+pages,1016,1815,52,236,'#fff','right');
   type('MUSCLE  /  PAPER      ・      予定表（メモ省略）',62,1884,35,939,sky);
   get('Sheet').setAttribute('aria-label',desc.join('。'));
  }
  function act(key,b){
   const {lim,all,variants}=draft;
   if(key==='board'){prevScroll=d.scrollTop;sheet=0;byTime=false;timetable();return}
   if(stage==='board'){
    if(key==='png'){
     try{
      const a=document.createElement('a');a.href=get('Sheet').toDataURL('image/png');
      a.download='pool-session-'+pad(sheet+1)+'.png';a.click();
      say('選んだ1枚を保存します。次のページは別に保存してください。');
     }catch{say('保存できませんでした。画面のスクリーンショットも使えます。')}
    }else if(key==='return'){stage='result';show();d.scrollTop=prevScroll}
    else{
     if(key==='prev')sheet--;if(key==='next')sheet++;
     if(key==='elapsed'||key==='actual')byTime=key==='actual';
     timetable();
    }
    return;
   }
   if(key==='back'){fileTitle='';withMemo=false;page();return}
   if(/^use\d+$/.test(key)){
    if(+key.slice(3)===ix)return;
    undo.push([ix,lastPick]);ix=+key.slice(3);lastPick=variants[ix].pick.slice();show();return;
   }
   if(key==='undo'&&undo.length){[ix,lastPick]=undo.pop();show('直前の調整を戻しました。',true);return}
   if(/^(more|less)\d+$/.test(key)){
    const i=+key.slice(4),u=all[i],j=lastPick[i],k=j+(key.startsWith('more')?1:-1);
    if(!u||k<u.min||k>=u.values.length)return;
    const sum=next(sizes(all,lastPick),u,j,k);
    if(!sum.d||!fits(sum,lim))return;
    undo.push([ix,lastPick]);if(undo.length>30)undo.shift();
    lastPick=lastPick.slice();lastPick[i]=k;show(name(u.part.b)+'を調整。合計 '+meters(sum.d)+'・'+fmt(sum.t),true);return;
   }
   const m=menu();
   if(key==='copy'){
    let cursor=lim.start;
    const lines=[(withMemo?m.t:'練習案')+'　'+timeText(m,lim)+' ／ '+m.c+'mプール',meters(smSum(m).d)+' ／ '+fmt(smSum(m).t)];
    for(const block of m.b){
     lines.push(wall(cursor)+'　'+name(block)+' × '+block.r+'周');
     for(const x of block.x)lines.push(smLine(x)+' @'+swClk(smSec(x,m.p))+' '+SME[x.e][0]+(x.m?' '+SMM[x.m][0]:'')+(withMemo&&x.w?' '+x.w:''));
     if(block.z)lines.push('各周の後に '+fmt(block.z)+'休み');
     cursor+=smBlockSec(block,m.p);
    }
    copyText(lines.join('\n'),b);
   }else if(key==='clockGo'){
    if(total(m.b.map(counts))>300)return;
    if(document.querySelector('#swim35[open]')){say('開いているペースクロックを閉じてください。');return}
    close();if(!locked())window.swim35.open(m);
   }else if(key==='keep'||key==='check'){
    const id=write();if(!id)return;
    if(key==='keep'){show('別のメニューとして保存しました。',true);return}
    close();if(!locked())window.pool39.open(id);
   }
  }
  function close(){
   if(closed)return;closed=true;
   document.removeEventListener('visibilitychange',resume);
   window.removeEventListener('focus',resume);window.removeEventListener('hashchange',close);window.removeEventListener('pagehide',close);
   d.close();d.remove();
   if(published&&!locked()&&$('sm39Saved'))$('sm39Saved').innerHTML=sm39Saved(smGet());
  }
  function resume(){if(!document.hidden)guard()}
  root.onclick=e=>{
   if(!guard())return;
   const b=e.target.closest('button');if(!b||b.disabled)return;
   const k=b.dataset.a44;
   if(k==='close')close();else if(stage==='setup')apply(k);else act(k,b);
  };
  root.oninput=e=>{
   if(!guard())return;
   if(stage==='setup'&&e.target.tagName==='INPUT'){dirty=true;preview()}
   if(stage==='result'&&e.target===get('Name')){
    fileTitle=e.target.value;const id=existing(menu());
    btn('keep').disabled=!!id;btn('keep').textContent=id?'別名で保存済み':'この案を別名で保存';
    btn('check').textContent=id?'チェック表へ':'保存してチェック表へ';say('');
   }
   if(stage==='result'&&e.target===get('Memo'))withMemo=e.target.checked;
  };
  root.onchange=e=>{
   if(!guard()||stage!=='setup'||e.target.tagName!=='SELECT')return;
   const target=e.target;
   if(target===get('Source')){adjust();return}
   if(target===get('from')){fromMenu();return}
   if(target===get('piece'))return;
   if(target.dataset.rule44!=null){
    track();parts[+target.dataset.rule44].rule=target.value;partsList();
   }
   dirty=true;preview();
  };
  window.addEventListener('hashchange',close);window.addEventListener('pagehide',close);
  window.addEventListener('focus',resume);document.addEventListener('visibilitychange',resume);
  d.oncancel=e=>{e.preventDefault();close()};d.onclose=close;
  if(menus.length)changed(true);page();d.showModal();
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-swim44]'))open()});
 return {entry,open};
})();

// 競技をまたぐ自作コール。台本・チェック・再生位置はこのダイアログの中だけ。
window.cue61=(()=>{
 const examples={
  color:['色と数字','4 青 / 1番\n4 赤 / 2番\n4 緑 / 3番'],
  swim:['水泳','5 第1コース / 1組目\n5 第2コース / 2組目\n5 第3コース / 3組目'],
  pose:['ポージング','8 正面 / 目線の確認\n6 右向き / 指先の確認\n8 後ろ / 左右の確認\n6 左向き / 立ち位置の確認'],
  gym:['筋トレ','5 1セット目 / 重量の確認\n5 2セット目 / 回数の確認\n5 3セット目 / 記録の確認'],
  mixed:['HYROX','5 ランのあと / スキー\n5 次の目印 / そり押し\n5 その次 / そり引き']
 };
 const fmt=t=>{
  const n=Math.round(t/100),m=Math.floor(n/600),s=n%600/10;
  return m?m+'分'+(s?s+'秒':''):s+'秒';
 };
 function script(s){
  const list=[];
  const fail=(i,t)=>{throw Error((i+1)+'行目　'+t)};
  if(s.length>3000)throw Error('台本は3,000文字以内にしてください。');
  s.split(/\r?\n/).forEach((line,i)=>{
   const raw=line.trim();if(!raw)return;
   if(list.length>=32)fail(i,'合図は32件までです。');
   const parts=raw.split(/[\/／]/).map(t=>t.trim());
   if(parts.length>2||parts.length===2&&!parts[1])fail(i,'「/」の後ろに一言を入れるか「/」を外してください。');
   const prefix=parts[0].match(/^(\S+)\s+(.+)$/),p=prefix?.[1].normalize('NFKC')||'';
   const hasSeconds=/^[+−\-.\d]+秒?$/.test(p);
   let seconds=5,word=parts[0],reply=parts[1]||'';
   if(hasSeconds){
    const n=p.replace(/秒$/,'');
    if(!/^\d{1,3}(?:\.\d)?$/.test(n)||Number(n)<1||Number(n)>600)fail(i,'秒数は1〜600、小数は小数第1位までです。');
    seconds=Number(n);word=prefix[2].trim();
   }
   if(!word||/^[+\-−.\d]+秒?$/.test(word.normalize('NFKC')))fail(i,'合図の言葉を入れてください。');
   if([...word].length>32||[...reply].length>32)fail(i,'合図・後の一言は各32文字までです。');
   list.push({id:list.length,ms:Math.round(seconds*1000),word,reply});
  });
  if(!list.length)throw Error('合図を1行以上入れてください。');
  return list;
 }
 function build(cfg,run=true){
  const {list,rounds,prep,delay,gap,rest,shuffle}=cfg;
  const phases=[],calls=[];
  const add=(kind,ms,pos)=>{if(ms)phases.push({kind,ms,pos})};
  add('prep',prep,0);
  for(let lap=1;lap<=rounds;lap++){
   const batch=[...list];
   if(run&&shuffle&&batch.length>1){
    for(let i=batch.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1));[batch[i],batch[j]]=[batch[j],batch[i]];
    }
    const prev=calls[calls.length-1];
    if(prev&&batch[0].id===prev.id)batch.push(batch.shift());
   }
   batch.forEach((cue,j)=>{
    const pos=calls.length;
    if(j>0)add('gap',gap,pos);else if(pos)add('rest',rest,pos);
    calls.push({...cue,lap,start:phases.length});
    add('word',cue.ms,pos);
    if(cue.reply)add('reply',delay,pos);
   });
  }
  const total=phases.reduce((s,p)=>s+p.ms,0);
  if(total>10800000)throw Error('合計は3時間以内にしてください。周数や時間を減らせます。');
  return {phases,calls,total};
 }
 function open(){
  const pane=localPane35('cue61','自作の声かけ練習','',dispose);
  if(!pane)return;
  const {root,el,close}=pane,q=id=>pane.q('c61'+id);
  const num=(id,title,val,min,max)=>'<label>'+title+'<input type="number" id="c61'+id+'" min="'+min+'" max="'+max+'" step="1" value="'+val+'" inputmode="numeric"></label>';
  const tick=(id,title,on=false)=>'<label class="box61"><input type="checkbox" id="c61'+id+'" '+(on?'checked':'')+'>'+title+'</label>';
  root.innerHTML=`
   <section id="c61Edit">
    <div class="hero61"><small>CALL & RESPONSE</small><strong>自分の言葉で、合図を出す</strong><p>秒数と合図を1行ずつ。「/」の後ろに書いた言葉は、指定秒数のあとに出ます。</p></div>
    <div class="row35"><select id="c61Preset" aria-label="台本の例">${Object.entries(examples).map(([k,[l]])=>'<option value="'+k+'">'+l+'</option>').join('')}</select><button id="c61Load">例を使う</button></div>
    <label for="c61Script">台本　<span>秒数　合図 / あとの一言</span></label>
    <textarea id="c61Script" rows="4" maxlength="3000" spellcheck="false" autocomplete="off" placeholder="5 正面 / 目線を確認"></textarea>
    <small>秒数なしは5秒。「/」以降は省略可。合図と一言は各32文字、32行まで。</small>
    <details id="c61Add"><summary>1行ずつ書き足す</summary>
     <div class="row35"><label>秒数<input type="number" id="c61Sec" min="1" max="600" step="0.1" value="5" inputmode="decimal"></label><label>合図<input id="c61Word" type="text" maxlength="32"></label></div>
     <label>あとの一言（任意）<input id="c61Reply" type="text" maxlength="32"></label>
     <div class="row35"><button id="c61Append">末尾に追加</button><button id="c61Empty">台本を空に</button></div>
     <button id="c61Select" class="full35">コピー用に台本を全選択</button>
     <small id="c61AddMsg" role="status"></small>
    </details>
    <div class="row35">${num('Rounds','周数',1,1,20)}<label>順番<select id="c61Order"><option value="same">台本どおり</option><option value="mix">毎周シャッフル</option></select></label></div>
    <details id="c61Timing"><summary>準備・間隔・復唱</summary>
     <div class="row35">${num('Prep','最初の準備（秒）',3,0,90)}${num('Delay','一言の表示（秒）',2,1,60)}</div>
     <div class="row35">${num('Gap','合図の間（秒）',1,0,60)}${num('Rest','周の間（秒）',5,0,600)}</div>
     ${tick('Hide','次の合図を伏せる',true)}${tick('Echo','4秒以上の合図を途中でもう一度読む')}
     <small>最後の合図のあとには間を入れません。合計は3時間までです。</small>
    </details>
    <div class="audio61">${tick('Voice','端末内の日本語で読み上げる')}
     <div id="c61Speech" hidden>
      <label>音声<select id="c61Choose"></select></label>
      <div class="row35"><label>速さ<select id="c61Rate"><option value="0.8">ゆっくり</option><option value="1" selected>標準</option><option value="1.2">速め</option></select></label>
      <label>音量<select id="c61Volume"><option value=".25">25%</option><option value=".5" selected>50%</option><option value=".75">75%</option><option value="1">100%</option></select></label></div>
      ${tick('TalkBack','あとの一言も読む',true)}
      <div class="row35"><button id="c61Listen">1行目を試聴</button><button id="c61Quiet">試聴を止める</button></div>
     </div>
     <small id="c61AudioNote" role="status"></small>
    </div>
    <div class="start61"><div id="c61Info" role="status"></div><button class="primary35 full35" id="c61Start">無音で始める</button></div>
    <small>例は自由に変更できます。読み上げは時間が短いと途中で止まります。録音・外部送信・自動保存なし。画面を閉じると消えます。</small>
   </section>
   <section id="c61Live" hidden>
    <div class="stage61">
     <div class="top61"><span id="c61Lap"></span><span id="c61Number"></span></div>
     <div id="c61Line"><i></i></div>
     <div class="field61">
      <span id="c61Phase"></span><strong id="c61Call" aria-live="polite"></strong>
      <b id="c61Clock"></b>
     </div>
     <div id="c61Future"></div>
    </div>
    <div id="c61PauseNote" role="status"></div>
    <div class="row35"><button id="c61Pause" class="primary35">一時停止</button><button id="c61Mark">★ 復習に追加</button></div>
    <div class="row35"><button id="c61Again">合図からやり直す</button><button id="c61Next">この合図を飛ばす</button></div>
    <div class="row35"><button id="c61Repeat">もう一度読む</button><button id="c61Mute">音声を切る</button></div>
    <small id="c61VoiceState" role="status"></small>
    <details id="c61Assist"><summary>この合図の時間を調整</summary>
     <div class="row35"><button id="c61Extend">今だけ5秒延長</button><button id="c61Peek">一言を先に見る</button></div>
     <small id="c61Adjusted" role="status"></small>
    </details>
    <button class="full35" id="c61End">ここまでで終了</button>
   </section>
   <section id="c61Recap" hidden>
    <div class="hero61"><small>REVIEW</small><strong id="c61Title"></strong><p id="c61Tally"></p></div>
    <small>合図の表示を集計しています。動作の成否は判定しません。復習したい行を選んでください。</small>
    <div id="c61Review"></div>
    <div class="start61"><button id="c61Drill" class="primary35 full35">選んだ合図をもう1周</button><div class="row35"><button id="c61Full">全行を再生</button><button id="c61Back">台本に戻る</button></div>
     <small id="c61RetryMsg" role="status"></small></div>
   </section>`;
  let state='edit',dead=false,dirty=false,audioOn=false,voices=[],uttering=null,speechWait=0,speaker=null;
  let session,idx=0,paused=false,remaining=0,extra=0,ends=0,last=0,timer=0,echoed=false,flags=new Set(),outcome=[];
  const other=()=>SWP.on||SWL.run||HI.run||CWT.run||hyRun()||document.querySelector('#swim35[open],#hyrox35[open],#sw36[open]');
  const text=(k,s)=>{if(q(k).textContent!==s)q(k).textContent=s};
  const button=(k,fn)=>{q(k).onclick=fn};
  const ms=k=>{
   const input=q(k),v=input.valueAsNumber;
   if(!Number.isInteger(v)||!input.validity.valid)throw Error(input.parentElement.firstChild.textContent+'は'+input.min+'〜'+input.max+'の整数です。');
   return v;
  };
  function config(){
   if(q('Word').value.trim()||q('Reply').value.trim())throw Error('「1行ずつ書き足す」に未追加の言葉があります。追加するか空にしてください。');
   return {list:script(q('Script').value),rounds:ms('Rounds'),shuffle:q('Order').value==='mix',prep:ms('Prep')*1000,gap:ms('Gap')*1000,rest:ms('Rest')*1000,delay:ms('Delay')*1000};
  }
  function preview(){
   if(dead||state!=='edit')return;
   try{
    const cfg=config(),p=build(cfg,false);
    text('Info',cfg.list.length+'行 × '+cfg.rounds+'周　計 '+p.calls.length+'回 ／ '+fmt(p.total));
    q('Start').disabled=false;q('Info').className='';
   }catch(e){text('Info',e.message);q('Start').disabled=true;q('Info').className='bad61'}
   text('Start',q('Voice').checked&&voices.length?'音声で始める':'無音で始める');
  }
  function stopVoice(){
   clearTimeout(speechWait);
   if(!uttering)return;
   uttering=null;
   try{speaker?.cancel()}catch{}
  }
  function voiceNote(s){text(state==='live'?'VoiceState':'AudioNote',s)}
  function silent(reason){
   stopVoice();audioOn=false;
   q('Voice').checked=false;q('Speech').hidden=true;
   q('Repeat').hidden=q('Mute').hidden=true;
   voiceNote(reason+' 画面だけで続けます。');preview();
  }
  const isLocal=v=>v?.localService===true&&/^ja(?:[-_]|$)/i.test(v.lang);
  function getVoices(){
   try{return typeof window.SpeechSynthesisUtterance==='function'?Array.from(speaker?.getVoices()||[]).filter(isLocal):[]}catch{return []}
  }
  function options(){
   if(dead||state!=='edit')return;
   const chosen=q('Choose').value;
   voices=getVoices();q('Choose').replaceChildren();
   voices.forEach((v,i)=>q('Choose').add(new Option(v.name,String(i))));
   if(voices[+chosen])q('Choose').value=chosen||'0';
   q('Speech').hidden=!q('Voice').checked||!voices.length;
   text('AudioNote',!voices.length?'端末内の日本語音声が見つかりません。無音で使えます。':q('Voice').checked?'試聴・開始で音が出ます。ほかの音声が使用中なら無音に切り替わります。':'無音です。音声は必要なときだけオンに。');
   preview();
  }
  function speak(words){
   if(dead||document.hidden||!el.open||!q('Voice').checked||state==='live'&&(!audioOn||paused))return;
   stopVoice();
   try{
    const selected=voices[+q('Choose').value];
    const v=getVoices().find(v=>v.name===selected?.name&&v.lang===selected.lang&&v.voiceURI===selected.voiceURI);
    if(!isLocal(v)){silent('端末内の日本語音声を確認できません。');return}
    if(speaker.speaking||speaker.pending||speaker.paused){silent('ほかの読み上げが動作中です。');return}
    const u=new SpeechSynthesisUtterance(words);
    u.voice=v;u.lang=v.lang;u.rate=+q('Rate').value;u.volume=+q('Volume').value;
    if(!isLocal(u.voice)){silent('音声を確認できません。');return}
    uttering=u;
    u.onstart=()=>{if(uttering===u)clearTimeout(speechWait)};
    u.onend=()=>{if(uttering===u){clearTimeout(speechWait);uttering=null}};
    u.onerror=()=>{if(uttering===u){uttering=null;silent('読み上げを開始できませんでした。')}};
    speechWait=setTimeout(()=>{if(uttering===u)silent('音声の開始が遅れました。')},1700);
    speaker.speak(u);
   }catch{silent('この端末では読み上げができません。')}
  }

  const here=()=>session.phases[idx],current=()=>session.calls[here().pos];
  const waiting=()=>!['word','reply'].includes(here().kind);
  function show(page){
   state=page;
   for(const key of ['Edit','Live','Recap'])q(key).hidden=key.toLowerCase()!==page;
   el.scrollTop=0;
  }
  function markUI(){
   q('Mark').disabled=waiting();q('Again').disabled=waiting();q('Repeat').disabled=paused||waiting();
   const marked=!waiting()&&flags.has(current().id);
   q('Mark').setAttribute('aria-pressed',String(marked));text('Mark',marked?'★ 復習に追加済み':'☆ 復習に追加');
  }
  function paint(ms){
   const phase=here(),pct=Math.max(0,Math.min(100,(1-ms/(phase.ms+extra))*100));
   q('Line').firstElementChild.style.width=pct+'%';
   const secs=Math.max(0,Math.ceil(ms/1000));
   text('Clock',secs>=60?Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0'):String(secs));
  }
  function cue(){
   const {kind}=here(),a=current();
   if(kind==='word')speak(a.word);
   if(kind==='reply'&&q('TalkBack').checked)speak(a.reply);
  }
  function enter(i,now=performance.now()){
   stopVoice();idx=i;
   if(i>=session.phases.length){finish(false);return}
   const phase=here(),{kind,pos}=phase,a=current();
   remaining=phase.ms;ends=now+remaining;echoed=false;extra=0;
   q('Extend').disabled=false;q('Peek').disabled=kind!=='word'||!a.reply;
   text('Adjusted',q('Peek').disabled?'延長はこの表示にだけ反映されます。':'一言を先に出すと、合図の残り時間は省略されます。');
   const title={prep:'準備',word:'合図',reply:'あとの一言',gap:'切り替え',rest:'周の間'}[kind];
   const line=kind==='word'?a.word:kind==='reply'?a.reply:kind==='rest'?'ひと休み':kind==='gap'?'次の合図へ':'まもなく開始';
   text('Number',(pos+1)+' / '+session.calls.length+' 回');text('Lap',a.lap+' / '+session.cfg.rounds+' 周');
   text('Phase',title);text('Call',line);
   q('Call').className=[...line].length>14?'long61':[...line].length>7?'medium61':'';
   q('Live').dataset.phase=kind;
   const next=session.calls[pos+(waiting()?0:1)];
   text('Future',q('Hide').checked?'次の合図は非表示':next?'次　'+next.word:'最後の合図です');
   text('Next',waiting()?'待ちを飛ばす':'この合図を飛ばす');
   markUI();paint(remaining);
   if(!paused)cue();
  }
  function advance(skip,now){
   const phase=here(),{pos}=phase;
   let next=idx+1;
   if(!waiting()){
    if(skip){
     outcome[pos]='skip';
     while(next<session.phases.length&&session.phases[next].pos===pos)next++;
    }else if(session.phases[next]?.pos!==pos)outcome[pos]='done';
   }
   enter(next,now);
  }
  function hold(msg='一時停止しました。'){
   if(state!=='live'||paused)return;
   clearInterval(timer);stopVoice();paused=true;
   text('Pause','再開');text('PauseNote',msg);q('Live').classList.add('paused61');markUI();
  }
  function tickNow(){
   if(dead||!el.open||state!=='live'||paused)return;
   if(document.hidden){hold('画面を離れたため停止しました。');return}
   const now=performance.now();
   if(now-last>1300){hold('画面更新が遅れたため停止しました。');return}
   last=now;remaining=Math.max(0,ends-now);
   if(!remaining){advance(false,ends);return}
   paint(remaining);
   if(!echoed&&here().kind==='word'&&q('Echo').checked&&here().ms>=4000&&remaining<=(here().ms+extra)/2){
    echoed=true;
    if(remaining>=1000&&!uttering)cue();
   }
  }
  function run(){
   paused=false;last=performance.now();ends=last+remaining;
   text('Pause','一時停止');text('PauseNote','');q('Live').classList.remove('paused61');
   clearInterval(timer);timer=setInterval(tickNow,70);markUI();
  }
  function start(kind){
   if(dead||document.hidden||state==='live')return;
   const notice=state==='edit'?'Info':'RetryMsg';text(notice,'');
   if(other()){text(notice,'ほかの計時や合図を停止してから始めてください。');return}
   let cfg;
   try{
    cfg=config();
    if(kind==='drill'){
     cfg.list=cfg.list.filter(a=>flags.has(a.id));cfg.rounds=1;cfg.shuffle=false;
     if(!cfg.list.length)return;
    }
    session={...build(cfg),cfg};
   }catch(e){text(notice,e.message);return}
   outcome=[];flags.clear();stopVoice();show('live');paused=false;
   audioOn=q('Voice').checked&&voices.length>0;
   if(!audioOn)q('Voice').checked=false;
   q('Mute').hidden=q('Repeat').hidden=!audioOn;
   voiceNote(audioOn?'端末内音声。時間内に収まらない言葉は途中で止まります。':'無音で進行中です。');
   enter(0);run();
  }
  function reviewCount(){
   q('Drill').disabled=!flags.size;
   text('Drill',flags.size?'選んだ'+flags.size+'行を台本順にもう1周':'復習したい行を選択');
  }
  function finish(early){
   clearInterval(timer);stopVoice();paused=false;show('recap');
   const done=outcome.filter(x=>x==='done').length,skip=outcome.filter(x=>x==='skip').length;
   text('Title',early?'ここまでの振り返り':'予定の合図が終了');
   text('Tally','最後まで表示 '+done+'回　飛ばした合図 '+skip+'回　残り '+(session.calls.length-done-skip)+'回');
   text('RetryMsg','');
   const host=q('Review');host.replaceChildren();
   session.cfg.list.forEach(a=>{
    const indices=session.calls.map((p,i)=>p.id===a.id?i:-1).filter(i=>i>=0);
    const row=document.createElement('button'),content=document.createElement('span'),hint=document.createElement('small'),star=document.createElement('b');
    content.textContent=a.word+(a.reply?' → '+a.reply:'');
    hint.textContent=fmt(a.ms)+' ／ 表示完了 '+indices.filter(i=>outcome[i]==='done').length+'回 ・ 飛ばした数 '+indices.filter(i=>outcome[i]==='skip').length+'回';
    content.append(hint);row.append(content,star);row.dataset.review61=a.id;
    const set=()=>{row.setAttribute('aria-pressed',String(flags.has(a.id)));star.textContent=flags.has(a.id)?'★':'☆';reviewCount()};
    row.onclick=()=>{if(flags.has(a.id))flags.delete(a.id);else flags.add(a.id);set()};set();host.append(row);
   });
   reviewCount();
  }
  function background(){
   if(state==='live')hold('画面を離れたため停止しました。再開は手動です。');
   stopVoice();
  }
  function hide(){if(document.hidden)background()}
  function dispose(){
   if(dead)return;
   dead=true;clearInterval(timer);stopVoice();
   window.removeEventListener('pagehide',background);
   window.removeEventListener('hashchange',background);
   document.removeEventListener('visibilitychange',hide);
   speaker?.removeEventListener?.('voiceschanged',options);
  }
  function quit(){
   if(state==='live')hold();
   stopVoice();
   if((dirty||state!=='edit')&&!confirm('台本と復習のチェックは保存されません。閉じますか？'))return;
   dispose();close();
  }
  el.querySelector('[data-close35]').onclick=quit;
  el.oncancel=e=>{e.preventDefault();quit()};
  window.addEventListener('pagehide',background);window.addEventListener('hashchange',background);
  document.addEventListener('visibilitychange',hide);
  button('Start',()=>start('all'));button('Full',()=>start('all'));button('Drill',()=>start('drill'));
  button('Back',()=>{show('edit');options();preview()});
  button('Pause',()=>{
   if(!paused){hold();return}
   if(document.hidden||other()){text('PauseNote','ほかの計時を止めてから再開してください。');return}
   run();if(remaining>=750)cue();
  });
  button('End',()=>finish(true));
  button('Mark',()=>{
   const id=current().id;
   if(flags.has(id))flags.delete(id);else flags.add(id);
   markUI();
  });
  button('Next',()=>advance(true,performance.now()));
  button('Again',()=>enter(current().start));
  button('Peek',()=>{if(state==='live'&&here().kind==='word'&&current().reply)enter(idx+1)});
  button('Extend',()=>{
   if(state!=='live'||extra>=60000)return;
   extra+=5000;ends+=5000;remaining+=5000;q('Extend').disabled=extra>=60000;
   text('Adjusted','今回だけ ＋'+fmt(extra)+' ／ 最大60秒。台本の秒数は変わりません。');paint(remaining);
  });
  button('Repeat',()=>{if(!paused&&!waiting())speak(q('Call').textContent)});
  button('Mute',()=>silent('読み上げを止めました。'));
  button('Listen',()=>{
   stopVoice();
   if(other()){voiceNote('ほかの計時や合図を停止してください。');return}
   try{const [item]=script(q('Script').value);voiceNote('試聴　'+item.word);speak(item.word)}
   catch(e){voiceNote(e.message)}
  });
  button('Quiet',()=>{stopVoice();voiceNote('試聴を止めました。')});
  q('Voice').onchange=()=>{stopVoice();options()};
  function replace(value){
   if(q('Script').value.trim()&&(dirty||!value)&&!confirm('入力中の台本を置き換えますか？'))return;
   stopVoice();q('Script').value=value;dirty=false;text('AddMsg','');preview();
  }
  button('Load',()=>replace(examples[q('Preset').value][1]));
  button('Empty',()=>replace(''));
  button('Select',()=>{
   stopVoice();q('Script').focus();q('Script').select();q('Script').setSelectionRange(0,q('Script').value.length);
   text('AddMsg','端末のコピー操作で台本を控えられます。音声や周数などの設定は含みません。');
  });
  button('Append',()=>{
   const w=q('Word').value.trim(),r=q('Reply').value.trim(),s=q('Sec').value;
   if(!w||!s||!q('Sec').validity.valid||/[\/／]/.test(w+r)){text('AddMsg','秒数（1〜600）と合図を入力し、言葉には「/」を入れないでください。');return}
   const next=[q('Script').value.trim(),s+' '+w+(r?' / '+r:'')].filter(Boolean).join('\n');
   try{script(next)}catch(e){text('AddMsg',e.message);return}
   stopVoice();q('Script').value=next;q('Word').value='';q('Reply').value='';dirty=true;
   text('AddMsg','末尾に追加しました。');preview();
  });
  q('Edit').addEventListener('input',e=>{
   if(e.target.id!=='c61Preset')stopVoice();
   if(['c61Script','c61Word','c61Reply'].includes(e.target.id))dirty=true;
   preview();
  });
  try{speaker=window.speechSynthesis;speaker?.addEventListener?.('voiceschanged',options)}catch{}
  q('Script').value=examples.color[1];
  options();
 }
 return {open};
})();

// 競技会の進行から、番号だけの呼び出し表を作る。名簿・通知・永続保存に触れない。
window.call62=(()=>{
 const sec=s=>{
  const value=String(s).normalize('NFKC').trim().replace(/^(\d{1,2})(\d\d)(\d\d)?$/,(_,h,m,t)=>h+':'+m+(t?':'+t:''));
  const m=/^([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/.exec(value);
  return m?+m[1]*3600 + +m[2]*60 + +(m[3]||0):NaN;
 };
 const pad=n=>String(n).padStart(2,'0');
 const clock=(n,full=false)=>{
  const t=(n%86400+86400)%86400;
  return (n<0?'前日 ':n>=86400?'翌日 ':'')+pad(Math.floor(t/3600))+':'+pad(Math.floor(t/60)%60)+(full||t%60?':'+pad(t%60):'');
 };
 const span=s=>{
  const t=Math.abs(s),h=Math.floor(t/3600),m=Math.floor(t/60)%60;
  return (h?h+'時間':'')+(m?m+'分':'')+(t%60||!t?t%60+'秒':'');
 };
 const drift=s=>s===0?'予定どおり':span(s)+(s>0?'遅れ':'早い');
 const wall=()=>{const d=new Date();return d.getHours()*3600+d.getMinutes()*60+d.getSeconds()};
 const num=(v,max,min=1)=>/^\d+$/.test(v)&&Number(v)>=min&&Number(v)<=max;
 const sign=(id,heat)=>id*1000+heat;
 const original=(ev,heat)=>ev.first+(heat-1)*ev.stride;
 const error=s=>{throw Error(s)};
 function read(program,entries,eventsOnly=false){
  const events=new Map(),rows=[],used=new Set(),lanes=new Set();
  const parts=s=>s.normalize('NFKC').trim().split(/[\s,、]+/);
  let prev=-1;
  program.split(/\r?\n/).forEach((s,i)=>{
   if(!s.trim())return;
   const [n,h,m,...name]=parts(s),t=sec(h),id=Number(n),title=name.join(' ');
   const bad=msg=>error('競技 '+(i+1)+'行目　'+msg);
   if(events.size>=80)bad('競技は80件までです。');
   if(!num(n,999))bad('競技番号は1〜999です。');
   if(events.has(id))bad('競技番号が重複しています。');
   if(!Number.isFinite(t))bad('第1組の開始を 09:30 または 09:30:15 の形式で入れてください。');
   if(!num(m,3600))bad('組間隔は1〜3600秒の整数です。');
   if([...title].length>28)bad('種目名は28文字までです。');
   if(t<=prev)bad('同じプールの競技を開始時刻の早い順に並べてください。');
   events.set(id,{id,first:t,stride:Number(m),title,order:events.size});prev=t;
  });
  if(!events.size)error('競技を1つ以上入れてください。');
  if(eventsOnly)return;
  entries.split(/\r?\n/).forEach((s,i)=>{
   if(!s.trim())return;
   const a=parts(s),[no,n,g,l,deadline]=a;
   const bad=msg=>error('出場 '+(i+1)+'行目　'+msg);
   if(rows.length>=240)bad('出場は延べ240件までです。');
   if(a.length<3||a.length>5)bad('番号、競技、組、任意のコースと締切を空白で区切ってください。');
   if(!num(no,9999))bad('選手番号は1〜9999です。');
   const event=events.get(Number(n));
   if(!num(n,999)||!event)bad('競技番号が上の表にありません。');
   if(!num(g,200))bad('組は1〜200です。');
   if(l&&l!=='-'&&!num(l,20,0))bad('コースは0〜20、不明なら「-」です。');
   const group=+g,lane=l&&l!=='-'?+l:null,person=+no,heat=sign(event.order,group);
   const fixed=deadline==null?null:sec(deadline),base=original(event,group);
   if(base>=86400)bad('開始が翌日に入ります。1日分ずつ作ってください。');
   if(deadline&&(!Number.isFinite(fixed)||fixed>base))bad('固定締切は予定開始までの時刻にしてください。');
   const key=event.id+'-'+group+'-'+person,track=heat+'-'+lane;
   if(used.has(key))bad('同じ競技・組に選手番号 '+person+' が2回あります。');
   if(lane!=null&&lanes.has(track))bad('同じ組の'+lane+'コースが重複しています。');
   used.add(key);lanes.add(track);
   rows.push({event,person,heat,group,lane,key,fixed,base});
  });
  if(!rows.length)error('出場番号を1つ以上入れてください。');
  return {events,rows};
 }
 function offset(changes,heat){
  let last=-1,delta=0;
  for(const x of changes)if(x.from<=heat&&x.from>=last){last=x.from;delta=x.delta}
  return delta;
 }
 function calculate(data,changes,states){
  const rows=data.rows.map(r=>{
   const diff=offset(changes,r.heat),race=r.base+diff;
   if(race<0||race>=86400)error('補正後の競技が日付をまたぎます。時刻を見直してください。');
   const due=r.fixed??race-data.lead*60,when=due-data.travel*60;
   return {...r,race,diff,due,when,mode:states.get(r.key)||0,issues:[]};
  });
  const seen=new Map(),active=rows.filter(r=>r.mode!==3);
  for(const r of active.slice().sort((a,b)=>a.race-b.race||a.heat-b.heat)){
   const prev=seen.get(r.person);
   if(prev){
    const room=r.when-prev.race-data.busy*60;
    r.room=room;r.from=prev.event.id+'番'+prev.group+'組';
    if(room<=0){
     r.issues.push(room?'前の出場と '+span(room)+' 重複':'前の出場から余裕なし');
     prev.issues.push('次の呼出と重なる可能性');
    }
   }
   seen.set(r.person,r);
   if(r.due>r.race)r.issues.push('固定締切が開始より後');
  }
  let prev;
  for(const r of active.slice().sort((a,b)=>a.heat-b.heat)){
   if(prev&&r.heat>prev.heat&&r.race<=prev.race){
    r.issues.push('前の組より開始が早いか同時刻');
    prev.issues.push('次の組と予定が逆転・同時刻');
   }
   prev=r;
  }
  return rows.sort((a,b)=>a.when-b.when||a.heat-b.heat||a.person-b.person);
 }
 function open(){
  let timer=0,dead=false,sim=null,demo=false,dirty=false,setup=null,changes=[],states=new Map(),history=[],rows=[],filter='next',lastView='';
  function dispose(){dead=true;clearInterval(timer)}
  const pane=localPane35('call62','大会の招集ボード','',dispose);if(!pane)return;
  const {el,root,close}=pane,q=id=>pane.q('cb62'+id),text=(k,s)=>{if(q(k).textContent!==s)q(k).textContent=s};
  const number=(id,label,value,min,max)=>'<label>'+label+'<input id="cb62'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" inputmode="numeric" value="'+value+'"></label>';
  const timeField=(id,label)=>'<label>'+label+'<input type="text" id="cb62'+id+'" placeholder="09:30:00" maxlength="8" inputmode="text" autocomplete="off"></label>';
  root.innerHTML=`
   <section id="cb62Edit">
    <div class="header62"><small>MEET DAY　/　コーチ用</small><strong>次に誰を、いつ呼ぶ？</strong>
     <p>1組の開始と組の間隔から逆算。名前は不要です。</p>
     <button id="cb62Sample">架空の大会で試す ›</button>
    </div>
    <small id="cb62Trial" hidden>架空例を編集中です。仮の時刻で開きます。</small>
    <label for="cb62Program">1　競技を開始順に</label>
    <small>競技番号　1組の開始　組間隔（秒）　種目名</small>
    <textarea id="cb62Program" rows="3" placeholder="1 09:30 50 50m自由形&#10;2 09:50 100 100m背泳ぎ" autocomplete="off" spellcheck="false"></textarea>
    <details id="cb62AddRace"><summary>競技を1つずつ追加</summary>
     <div class="row35">${number('NewEvent','競技番号','',1,999)}${timeField('First','1組の開始')}</div>
     <div class="row35">${number('Step','組間隔（秒）','',1,3600)}<label>種目名（任意）<input id="cb62Title" maxlength="28" autocomplete="off"></label></div>
     <small>09:30 は 0930、09:30:15 は 093015 でも入力できます。</small>
     <div class="row35"><button id="cb62AddEvent">競技を追加</button><button id="cb62ResetEvent">追加欄を空に</button></div>
     <small id="cb62NewMsg" role="status"></small>
    </details>
    <label for="cb62Entries">2　出場する選手</label>
    <small>選手番号　競技番号　組　コース（任意）</small>
    <textarea id="cb62Entries" rows="4" placeholder="11 1 3 5&#10;12 1 3 6&#10;11 2 1" autocomplete="off" spellcheck="false"></textarea>
    <details id="cb62Add"><summary>同じ組をまとめて追加・締切を指定</summary>
      <label>選手番号（複数は空白で区切る）<input type="text" id="cb62No" placeholder="例　11 12 13" autocomplete="off"></label>
      <div class="row35">${number('Evt','競技番号','',1,999)}
      ${number('Heat','組',1,1,200)}</div>
      ${number('Lane','コース（1人ずつ追加する場合のみ）','',0,20)}
      ${timeField('Deadline','固定の招集締切（任意）')}
      <small>例「11 1 3 - 09:05」。コース不明なら - 。5列目に入れた締切は進行が変わっても移動しません。</small>
      <div class="row35"><button id="cb62Append">末尾に追加</button><button id="cb62Discard">追加欄を空に</button></div>
      <small id="cb62AddMsg" role="status"></small>
    </details>
    <label>3　逆算する時間（分）</label>
    <div class="row35">${number('Lead','開始の何分前が締切',10,0,180)}${number('Travel','締切の何分前に呼ぶ',5,0,180)}</div>
    ${number('Busy','出場開始から次の呼出に戻れるまで（分）',5,0,180)}
    <small>初期値は計算例です。大会の要項と会場の指示に合わせてください。1日・1プール用。競技80件、出場延べ240件まで。</small>
    <div id="cb62Warn" role="alert"></div>
    <div class="foot62"><button class="primary35 full35" id="cb62Build">招集順を計算する</button><div class="row35"><button id="cb62Resume" hidden>変更を破棄して戻る</button><button id="cb62Clear">入力をクリア</button></div></div>
    <small>時刻は予想です。名簿や出欠に触れません。アプリ外への連絡・自動保存はなく、閉じると消えます。</small>
   </section>
   <section id="cb62Board" hidden>
    <div id="cb62Head"><span id="cb62Badge"></span><b id="cb62Now"></b><button id="cb62EditBtn">入力を直す</button></div>
    <div id="cb62Focus"></div>
    <button id="cb62Waiting" class="full35" hidden></button>
    <div class="row35"><button id="cb62ShiftBtn">進行を補正</button><button id="cb62WatchBtn">時刻を試す</button><button id="cb62Undo" disabled>1つ戻す</button></div>
    <div class="tool62" id="cb62Watch" hidden>
     ${timeField('TestAt','確認したい時刻を固定')}
     <div class="row35"><button id="cb62SetTime">仮時刻で見る</button><button id="cb62Real">端末時計に戻す</button></div>
     <div class="row35"><button id="cb62Minus">−5分</button><button id="cb62Plus">＋5分</button></div>
     <small>ここを変えても実際の予定は変わりません。</small>
    </div>
    <div class="tool62" id="cb62Shift" hidden>
     <b>この組から先の進行を合わせる</b>
     <label>競技<select id="cb62Event"></select></label>
     <div class="row35">${number('Group','何組目',1,1,200)}${timeField('Actual','この組の開始')}</div>
     <small id="cb62Estimate"></small>
     <div class="row35"><button id="cb62AtNow">今の時刻を入れる</button><button id="cb62Apply" class="primary35">この時刻で補正</button></div>
     <div class="row35"><button data-delta62="-60">1分早く</button><button data-delta62="60">1分遅く</button><button data-delta62="300">5分遅く</button></div>
     <small>次の補正点の手前まで反映。固定の締切は変わりません。ほかのチームだけの組も基準にできます。</small>
     <div id="cb62Adjustments"></div><button class="full35" id="cb62Reset">補正を全て外す</button>
    </div>
    <div id="cb62Msg" role="status"></div>
    <div id="cb62Filters"><select aria-label="選手を絞る" id="cb62Person"></select><select id="cb62View" aria-label="表示する予定">
     <option value="next">未呼出</option><option value="wait">集合待ち</option><option value="check">要確認</option><option value="done">集合済</option><option value="all">全件</option>
    </select></div>
    <small id="cb62Totals"></small>
    <div id="cb62List"></div>
    <small id="cb62Rules"></small>
    <small>会場の正式な招集と時刻を優先してください。この画面から自動連絡はしません。閉じると消えます。</small>
   </section>`;

  const now=()=>sim??wall();
  const button=(id,fn)=>q(id).onclick=fn;
  const show=(id,on)=>q(id).hidden=!on;
  const cfg=['Program','Entries','Lead','Travel','Busy'];
  const raw=()=>cfg.map(k=>q(k).value);
  const put=arr=>cfg.forEach((k,i)=>q(k).value=arr[i]);
  const msg=t=>text('Msg',t);
  const loc=(event,g)=>'競技'+event.id+' ・ '+g+'組';
  const person=r=>'#'+r.person;
  const lane=r=>r.lane==null?'':r.lane+'コース';
  const action=(r,n,t)=>'<button data-state62="'+n+'" data-key62="'+r.key+'">'+t+'</button>';
  const check=(r,t)=>r.mode!==3&&(r.issues.length>0||r.mode<2&&t>=r.due);
  function summarize(group){
   return group.slice(0,6).map(person).join('　')+(group.length>6?' ほか'+(group.length-6)+'人':'');
  }
  function headline(t,active,late){
   const waiting=rows.filter(r=>r.mode===1),urgent=waiting[0];
   show('Waiting',!!urgent);
   if(urgent){
    q('Waiting').classList.toggle('late62',t>=urgent.due);
    text('Waiting','集合待ち '+waiting.length+'件　'+person(urgent)+(waiting.length>1?' ほか':'')+'　'+
      (t>=urgent.due?'締切を確認':'最初の締切')+' '+clock(urgent.due)+' ›');
   }
   const first=active[0];
   if(!first){
    q('Focus').innerHTML='<div class="header62"><small>全体　／　次の呼び出し</small><strong>未呼出の予定なし</strong><p>集合待ち '+rows.filter(r=>r.mode===1).length+'件 ・ 開始予定を過ぎた未呼出 '+late+'件</p></div>';
    return;
   }
   const same=active.filter(r=>r.when===first.when&&r.heat===first.heat);
   const tie=active.filter(r=>r.when===first.when).length-same.length;
   const target=same[0];
   q('Focus').innerHTML='<div class="header62 '+(target.when<=t?'due62':'')+'"><small>全体　／　次に呼ぶ　'+loc(target.event,target.group)+'</small>'+
    '<div class="call62line"><b>'+clock(target.when)+'</b><strong id="cb62Left"></strong></div>'+
    '<div class="call62people">'+summarize(same)+'</div>'+
    (same.length>6?'<details><summary>同時に呼ぶ全員を確認</summary>'+same.map(person).join('　')+'</details>':'')+
    '<p>'+esc(target.event.title)+'　締切 '+clock(target.due)+' ・ 開始 '+clock(target.race)+'</p>'+
    (tie?'<small>別の組にも同時刻の呼出 '+tie+'件</small>':'')+
    '<button id="cb62Batch" data-group62="'+target.key+'">'+(same.length===1?'この1人':same.length+'人まとめて')+'を呼んだ</button></div>';
  }
  function badge(r,t){
   if(r.mode===3)return '欠場';
   if(r.mode===2)return '集合済';
   if(t>=r.race)return '開始予定を通過';
   if(t>=r.due)return '締切時刻に到達';
   if(r.mode===1)return '集合待ち';
   return t>=r.when?'今呼ぶ':'未呼出';
  }
  function card(r,t){
   const danger=check(r,t),wait=r.mode===1;
   const hint=r.room===undefined?'':'<small>'+r.from+'からの余裕　'+(r.room<0?'−':'')+span(r.room)+'</small>';
   const shift=r.diff?'　'+drift(r.diff):'';
   return '<article data-row62="'+r.key+'" class="'+(danger?'alert62':'')+'">'+
    '<div class="top62"><strong>'+person(r)+'</strong><b>呼出 '+clock(r.when)+'</b><span>'+badge(r,t)+'</span></div>'+
    '<div>'+loc(r.event,r.group)+'　'+lane(r)+'　'+esc(r.event.title)+'</div>'+
    '<small>締切 '+clock(r.due)+(r.fixed!=null?'（固定）':'')+'　開始 '+clock(r.race)+shift+'</small>'+
    (r.mode===3?'':hint)+(r.issues.length?'<div class="issues62">'+r.issues.join(' ／ ')+'</div>':'')+
    '<div class="row35">'+(r.mode===3?action(r,0,'欠場を取り消す'):r.mode===2?action(r,1,'集合待ちに戻す'):(
      (wait?action(r,0,'未呼出に戻す'):action(r,1,'呼んだ'))+action(r,2,'集合済')+action(r,3,'欠場')))+
    '</div></article>';
  }
  function render(force=true){
   if(dead||!setup||q('Board').hidden)return;
   const t=now(),personNo=+q('Person').value;
   const active=rows.filter(r=>!r.mode&&r.race>t);
   const late=rows.filter(r=>!r.mode&&r.race<=t).length;
   text('Now',clock(t,true));text('Badge',(demo?'架空例 ・ ':'')+(sim===null?'端末時刻':'仮時刻'));
   const signature=rows.map(r=>(r.race<=t?3:r.due<=t?2:r.when<=t?1:0)).join('');
   if(force||signature!==lastView){
    lastView=signature;
    const all=rows.filter(r=>!personNo||r.person===personNo);
    const open=all.filter(r=>!r.mode),wait=all.filter(r=>r.mode===1),done=all.filter(r=>r.mode===2),issues=all.filter(r=>check(r,t));
    const group={next:open,wait,done,check:issues,all};
    const captions={next:'未呼出',wait:'集合待ち',check:'要確認',done:'集合済',all:'全件'};
    headline(t,active,late);
    for(const option of q('View').options)option.textContent=captions[option.value]+' '+group[option.value].length;
    text('Totals',(personNo?'#'+personNo+' の予定':'出場 '+new Set(all.map(r=>r.person)).size+'人')+' ・ 延べ'+all.length+'件 ／ 集合済 '+done.length+' ・ 要確認 '+issues.length);
    const next=group[filter];
    const sorted=filter==='next'?[...next.filter(r=>r.race>t),...next.filter(r=>r.race<=t)]:next;
    q('List').innerHTML=sorted.map(r=>card(r,t)).join('')||'<p>この条件に該当する予定はありません。</p>';
    q('Undo').disabled=!history.length;
    text('Rules','上の「次に呼ぶ」は全体から表示。予想開始を過ぎた未呼出は下に残ります。余裕は前の開始＋'+setup.busy+'分から次の呼出までです。');
   }
   if(active.length&&q('Left')){
    const n=active[0].when-t;
    text('Left',n===0?'今です':n>0?'あと '+span(n):span(n)+' 経過');
   }
  }
  function sync(){
   rows=calculate(setup,changes,states);render();
  }
  function snapshot(mode){
   history.push({mode,changes:[...changes],states:new Map(states)});if(history.length>40)history.shift();
  }
  function changeState(list,mode){
   if(mode===3&&!confirm('この出場だけ欠場扱いにしますか？ 呼出と重なりの計算から外れます。'))return;
   snapshot('呼び出し状況');
   for(const item of list)states.set(item.key,mode);
   sync();msg(summarize(list)+'　'+['未呼出','呼出済・集合待ち','集合済','欠場'][mode]);
  }
  q('Focus').onclick=e=>{
   const key=e.target.closest('[data-group62]')?.dataset.group62;if(!key)return;
   const first=rows.find(r=>r.key===key);
   if(!first||first.mode!==0)return;
   const together=rows.filter(r=>r.mode===0&&r.heat===first.heat&&r.when===first.when);
   if(together.length>6&&!confirm(together.length+'人全員を呼出済みにしますか？'))return;
   changeState(together,1);
  };
  q('List').onclick=e=>{
   const b=e.target.closest('[data-state62]');if(!b)return;
   const row=rows.find(r=>r.key===b.dataset.key62);
   if(row)changeState([row],+b.dataset.state62);
  };
  q('Person').onchange=()=>render();
  q('View').onchange=()=>{filter=q('View').value;render()};
  button('Waiting',()=>{
   q('Person').value='0';filter='wait';q('View').value='wait';render();
   q('Filters').scrollIntoView({block:'center'});
  });
  function anchor(){
   const e=setup.events.get(+q('Event').value),g=+q('Group').value;
   if(!e||!Number.isInteger(g)||g<1||g>200)error('組は1〜200の整数で入れてください。');
   const first=original(e,g),from=sign(e.order,g),est=first+offset(changes,from);
   if(first>=86400)error('予定時刻が翌日になります。組を見直してください。');
   if(!setup.rows.some(r=>r.heat>=from))error('この組以降の出場はありません。');
   return {e,g,from,first,est};
  }
  function estimate(){
   try{
    const {first,est}=anchor();
    text('Estimate','予定 '+clock(first,true)+'　補正後 '+clock(est,true));
    q('Actual').value=clock(est,true);
   }catch(e){text('Estimate',e.message);q('Actual').value=''}
  }
  function log(){
   text('Adjustments',changes.map(c=>c.label+'から '+drift(c.delta)).join(' ／ '));
   q('Reset').disabled=!changes.length;
  }
  function apply(next,notice){
   const revised=calculate(setup,next,states);
   snapshot('進行の補正');changes=next;rows=revised;estimate();log();render();msg(notice);
  }
  function correct(bump=null){
   try{
    const {e,g,from,first,est}=anchor(),actual=bump==null?sec(q('Actual').value):est+bump;
    if(!Number.isFinite(actual)||actual<0||actual>=86400)error('時刻は同じ日の 00:00:00〜23:59:59 にしてください。');
    if(actual===est)error('時刻の変更はありません。');
    const delta=actual-first,label=loc(e,g);
    const next=changes.filter(c=>c.from!==from).concat({from,delta,label}).sort((a,b)=>a.from-b.from);
    apply(next,label+'から '+drift(delta)+'。次の補正点の前まで反映しました。');
   }catch(e){msg(e.message)}
  }
  function toggle(id){
   const on=q(id).hidden;
   show('Shift',id==='Shift'&&on);show('Watch',id==='Watch'&&on);msg('');
   if(!on)return;
   if(id==='Shift'){
    const first=rows.find(r=>!r.mode&&r.race>now())||rows[0];
    q('Event').value=String(first.event.id);q('Group').value=first.group;estimate();log();
   }else q('TestAt').value=clock(now(),true);
  }
  button('ShiftBtn',()=>toggle('Shift'));button('WatchBtn',()=>toggle('Watch'));
  q('Event').onchange=()=>{q('Group').value=1;estimate()};
  q('Group').oninput=estimate;
  button('AtNow',()=>{q('Actual').value=clock(now(),true)});
  button('Apply',()=>correct());
  q('Shift').querySelectorAll('[data-delta62]').forEach(b=>b.onclick=()=>correct(+b.dataset.delta62));
  button('Reset',()=>{
   if(changes.length&&confirm('進行の補正を全て外しますか？ 呼出・集合の印は残ります。'))apply([],'補正を外しました。');
  });
  button('Undo',()=>{
   const item=history.pop();if(!item)return;
   states=item.states;changes=item.changes;sync();
   if(!q('Shift').hidden){estimate();log()}
   msg(item.mode+'を1つ戻しました。');
  });
  function setTime(t){
   if(t!==null&&(!Number.isFinite(t)||t<0||t>=86400)){msg('同じ日の00:00〜23:59:59を入力してください。');return}
   sim=t;q('TestAt').value=clock(now(),true);render();msg(t===null?'端末の時計で更新します。':'仮時刻は固定です。');
  }
  button('SetTime',()=>setTime(sec(q('TestAt').value)));button('Real',()=>setTime(null));
  button('Plus',()=>setTime(now()+300));button('Minus',()=>setTime(now()-300));

  function value(k){
   const v=q(k).valueAsNumber;
   if(!Number.isInteger(v)||v<0||v>180)error('逆算する時間は0〜180分の整数にしてください。');
   return v;
  }
  function pending(){return ['No','Lane','Deadline'].some(k=>q(k).value.trim()||q(k).validity.badInput)}
  const raceFields=['NewEvent','First','Step','Title'];
  const clearRace=()=>{raceFields.forEach(k=>q(k).value='');text('NewMsg','')};
  button('ResetEvent',clearRace);
  button('AddEvent',()=>{
   try{
    const [n,h,s,name]=raceFields.map(k=>q(k).value.trim());
    if(!n||!h||!s)error('競技番号、開始時刻、組間隔を入れてください。');
    const t=sec(h);if(!Number.isFinite(t))error('開始時刻は 09:30 または 0930 の形式です。');
    const next=[q('Program').value.trim(),[n,clock(t),s,name].join(' ').trim()].filter(Boolean).join('\n');
    read(next,'',true);
    q('Program').value=next;q('Program').scrollTop=q('Program').scrollHeight;
    clearRace();text('NewMsg','競技'+n+'を追加しました。');text('Warn','');dirty=true;
   }catch(e){text('NewMsg',e.message)}
  });
  function emptyAdd(){
   ['No','Evt','Lane','Deadline'].forEach(k=>q(k).value='');
   q('Heat').value='1';text('AddMsg','');
  }
  function start(sample=false){
   try{
    if(raceFields.some(k=>q(k).value.trim()))error('競技の追加欄に入力があります。追加するか空にしてください。');
    if(pending())error('追加欄に未反映の入力があります。「末尾に追加」または「追加欄を空に」を押してください。');
    const cfg={...read(q('Program').value,q('Entries').value),lead:value('Lead'),travel:value('Travel'),busy:value('Busy'),raw:raw()};
    const changed=!!setup&&JSON.stringify(cfg.raw)!==JSON.stringify(setup.raw);
    const preserve=setup&&!sample&&JSON.stringify([...setup.events])===JSON.stringify([...cfg.events]);
    if(!sample&&changed&&(changes.length||states.size)&&!confirm(preserve?
      '競技・組・選手番号が同じ出場は印を引き継ぎ、進行補正も残します。再計算しますか？':
      '競技表が変わるため呼出・集合の印と補正をリセットします。組み直しますか？'))return;
    const fresh=preserve?new Map(cfg.rows.filter(r=>states.has(r.key)).map(r=>[r.key,states.get(r.key)])):new Map();
    const deltas=preserve?changes:[];
    const revised=calculate(cfg,deltas,fresh);
    if(sample||changed||!setup){history=[];filter='next'}
    changes=deltas;states=fresh;rows=revised;
    setup=cfg;q('View').value=filter;
    q('Event').replaceChildren();
    for(const e of setup.events.values())q('Event').add(new Option('競技'+e.id+'　'+e.title,e.id));
    q('Person').replaceChildren(new Option('全選手','0'));
    for(const p of [...new Set(setup.rows.map(r=>r.person))].sort((a,b)=>a-b))q('Person').add(new Option('#'+p,p));
    text('Warn','');show('Edit',false);show('Board',true);show('Shift',false);show('Watch',false);msg('');
    render();el.scrollTop=0;
    clearInterval(timer);timer=setInterval(()=>{if(!dead&&!document.hidden&&sim===null)render(false)},1000);
   }catch(e){text('Warn',e.message);q('Warn').scrollIntoView({block:'center'})}
  }
  function edit(){
   clearInterval(timer);show('Edit',true);show('Board',false);show('Resume',!!setup);show('Trial',demo);
   text('Warn','');text('Build',setup?'変更を反映して戻る':'招集順を計算する');
   el.scrollTop=0;
  }
  function discard(){return !(setup||dirty||q('Program').value||q('Entries').value)||confirm('この表の入力・印・補正は保存されません。破棄してよろしいですか？')}
  button('EditBtn',edit);
  button('Build',()=>start());
  button('Resume',()=>{put(setup.raw);clearRace();emptyAdd();start()});
  button('Sample',()=>{
   if(!discard())return;
   put(['1 10:00 55 50m自由形\n2 10:15 110 100m背泳ぎ\n3 10:26 85 100m平泳ぎ\n4 10:58 50 50m自由形',
    '11 1 1 3\n12 1 1 6\n21 1 4 2 09:55\n11 2 1 5\n22 2 3 7\n12 3 2 6\n23 4 1 2\n24 4 1 4','10','5','5']);
   demo=true;sim=9*3600+44*60+30;clearRace();emptyAdd();start(true);
  });
  button('Clear',()=>{
   if(!discard())return;
   setup=null;changes=[];states.clear();history=[];sim=null;demo=false;dirty=false;
   rows=[];['Focus','List','Event','Person','Adjustments'].forEach(k=>q(k).replaceChildren());
   put(['','','10','5','5']);clearRace();emptyAdd();edit();
  });
  button('Discard',emptyAdd);
  button('Append',()=>{
   try{
    const vals=['No','Evt','Heat','Lane','Deadline'].map(k=>q(k).value.trim());
    if(!vals[0]||!vals[1]||!vals[2])error('選手番号、競技番号、組を入れてください。');
    const people=vals[0].normalize('NFKC').split(/[\s,、]+/).filter(Boolean);
    if(!people.length||people.some(n=>!num(n,9999)))error('選手番号は1〜9999の数字を空白で区切ってください。');
    if(people.length>240)error('出場は延べ240件までです。');
    if(people.length>1&&vals[3])error('複数人のときはコースを空にしてください。');
    if(vals[4]&&!vals[3])vals[3]='-';
    const next=[q('Entries').value.trim(),...people.map(no=>[no,...vals.slice(1)].join(' ').trim())].filter(Boolean).join('\n');
    read(q('Program').value,next);
    q('Entries').value=next;q('Entries').scrollTop=q('Entries').scrollHeight;
    q('No').value=q('Lane').value=q('Deadline').value='';
    text('AddMsg',(people.length>1?people.length+'人':'選手 #'+vals[0])+' を追加しました。競技と組は続けて使えます。');text('Warn','');dirty=true;
   }catch(e){text('AddMsg',e.message)}
  });
  q('Edit').oninput=()=>{dirty=true;text('Warn','');text('AddMsg','');text('NewMsg','')};
  el.querySelector('[data-close35]').onclick=()=>{if(discard()){dispose();close()}};
  el.oncancel=e=>{if(!discard())e.preventDefault()};
 }
 return {open};
})();
