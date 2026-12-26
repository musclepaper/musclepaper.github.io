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
  const isCoach=swGet().ro==="coach", swimTools=isCoach?
  '<button type="button" class="chip" data-pool="custom">チーム計時</button><button type="button" class="chip" data-tools="rank">チーム順位</button><a class="chip" href="#swimfix">技術の悩み</a>':
  '<a class="chip" href="#swimtip">泳ぎのコツ</a><a class="chip" href="#swimmeet">大会予定</a><a class="chip" href="#swimrace">レース目標</a>';
  openPage("水泳", "", `${window.swim35.entry}${window.swim36.entry}${swAt==="swimmake"?"":desk29.strip("swim")}<div id="swBox"></div><div class="sec"><div class="btns">${swimTools}${swAt==="swimtoday"?'<button type="button" data-tools="story" data-s31="swim" class="btn">練習を画像にする</button>':""}</div></div>`, h); const at = { swimrace: "swimtime", swimmeet: "swimtoday" }[swAt] || swAt, coach = swGet().ro === "coach", tabs = coach ? SWCTAB : SWTAB, cur = ["swimfix","swimtip"].includes(at) ? coach?"swimlesson":"swimtoday" : at;
  document.querySelector("#v-page .top .in").innerHTML = `${modeSw()}<h1 class="vh">水泳</h1><div class="rolesw" role="group" aria-label="だれが使う">${[["me", "泳ぐ人"], ["coach", "コーチ"]].map(([k, l]) => `<button type="button" data-swrole="${k}" aria-pressed="${coach === (k === "coach")}">${l}</button>`).join("")}</div><nav class="seg swseg" aria-label="水泳の中">${tabs.map(([k, l]) => `<a href="#${k}"${k === cur ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>`; swDraw();
}
function swDraw() { const b = $("swBox"); if (!b) return; const y = scrollY, ok = mpUnlocked(); b.innerHTML = swAt === "swimtoday" ? swTodayHtml() : swAt === "swimtime" ? swTimeHtml() : swAt === "swimtip" ? swTipHtml() : swAt === "swimlab" ? swLabHtml() : swAt === "swimfix" ? swFixHtml() : swAt === "swimmeet" ? swMeetHtml() : swAt === "swimteam" ? swTeamHtml() : /^swimles|^swimlan|^swimmake/.test(swAt) && !ok ? `<div class="sec">${mpOffer("coach")}</div><div class="sec"><a class="btn" href="#swimteam">名簿とまとめて計時を使う（無料）</a></div>` : swAt === "swimmake" ? smHtml() : swAt === "swimlesson" ? swLessonHtml() : swAt === "swimlanes" ? swLanesHtml() : !ok ? `<div class="sec">${mpOffer("swim")}</div>` : swAt === "swimrace" ? swRaceHtml() : swMenuHtml(swGet()); if(swAt==="swimtime") swBook34.live(); scrollTo(0, y); }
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
      swSay("swTOut","分・秒に反映しました。内容を確認して残してください。");live();return;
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
 const source=()=>{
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
   const sm=smGet();add("自作中のメニュー",sm.cur);
   const auto=swMake(swCur());
   if(auto?.B?.length)all.push({title:"現在の自動メニュー",blocks:auto.B.map((b,i)=>({title:b.h+"・"+b.w,n:b.n,d:b.d,c:b.c||Math.ceil(b.sec/b.n),goal:0,rest:i<auto.B.length-1?60:0}))});
   sm.a.slice().reverse().forEach(s=>add("保存済み "+(s.m.t||swDate(s.d)),s.m));
   return all;
 };
 let active=null;
 function open(){
   if(active?.open)return;
   const d=document.createElement("dialog");active=d;d.id="swim35";d.setAttribute("aria-label","水泳のペースクロック");document.body.appendChild(d);
   const find=id=>d.querySelector("#s35"+id),node=sel=>d.querySelector(sel);
   const paint=html=>{d.innerHTML='<header><b>ペースクロック</b>'+btn("exit","閉じる")+'</header><div>'+html+'</div>';d.scrollTop=0};
   const presets=source();
   let cfg={mode:"manual",lines:"2×50 @1:30 /70 アップ\n4×50 @1:15 /60 メイン\n1×50 @1:40 ダウン",delay:5,gap:20,offset:0,beep:false},session=null,loop=0,ac=null,stage="build",saved=false;
   const tidy=()=>{clearInterval(loop);if(ac){ac.close().catch(()=>{});ac=null}};
   function blocks(){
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
       if(!(x.n>0&&x.d>0&&x.c>=5&&x.c<=7200&&x.goal>=0&&x.goal<=x.c&&x.rest>=0&&x.rest<=1800))throw Error((i+1)+"行目の本数・距離・間隔（5秒〜2時間）・目標・休みを確認してください。");
       for(let j=0;j<x.n;j++){
         const span=x.c+(j===x.n-1&&i<xs.length-1?x.rest:0);
         list.push({...x,rep:j+1,block:i+1,span,at:total,hit:null,checked:false});
         total+=span;meters+=x.d;
         if(list.length>300||meters>50000||total>36000)throw Error("1回に再生できるのは300本・50km・10時間までです。");
       }
     });
     if(![cfg.delay,cfg.offset].every(n=>Number.isInteger(n)&&n>=0&&n<=180))throw Error("準備と出発差は0〜180秒の整数にしてください。");
     return {list,xs,total,meters};
   }
   function read(){
     cfg.mode=find("Source").value;cfg.lines=find("Lines").value;cfg.gap=find("Gap").valueAsNumber;cfg.delay=find("Delay").valueAsNumber;cfg.offset=find("Offset").valueAsNumber;cfg.beep=find("Sound").checked;
   }
   function preview(){
     read();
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
     paint('<div class="s35hero" id="s35Preview"></div><label>練習を選ぶ<select id="s35Source"><option value="manual">その場で組む</option>'+presets.map((v,i)=>'<option value="'+i+'">'+esc(v.title)+'</option>').join("")+'</select></label>'+
       '<div id="s35Manual"><label>本数 × 距離m　@ 出発間隔　/ 目標秒（任意）<textarea id="s35Lines" rows="3" maxlength="2000" spellcheck="false"></textarea></label><small>例　4×50 @1:15 /60 メイン　→ 75秒ごとに50mを4本。目標は60秒。初期値は編集できる例です。</small></div>'+
       '<details><summary>予告音・準備・行間の休み・チーム出発差</summary><div class="s35grid">'+[["Delay","開始まで（秒）",cfg.delay],["Gap","手入力の行間（秒）",cfg.gap],["Offset","自分の出発差（秒）",cfg.offset]].map(([id,t,v])=>'<label>'+t+'<input id="s35'+id+'" type="number" inputmode="numeric" min="0" value="'+v+'"></label>').join("")+'<label>出発3秒前から予告音<input type="checkbox" id="s35Sound" style="width:26px" '+(cfg.beep?"checked":"")+'></label></div><small>チームの2人目が5秒後なら出発差は5秒。端末の消音・音量設定で音が聞こえない場合があります。</small></details>'+
       '<div id="s35List"></div><p id="s35Err" role="status"></p>'+btn("play","▶　練習を再生","s35main")+'<small>スマホは水のかからない場所に。操作はプールサイドの同伴者へ。画面が隠れると一時停止します。</small>');
     find("Lines").value=cfg.lines;find("Source").value=cfg.mode;preview();
   }
   const elapsed=()=>((session.stop??performance.now())-session.start)/1000;
   function sound(k){
     if(!ac||ac.state!=="running")return;
     try{const g=ac.createGain(),o=ac.createOscillator();o.frequency.value=k?620:1020;g.gain.value=.08;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+(k?.08:.23))}catch{}
   }
   function start(){
     read();let a;
     try{a=timeline()}catch(err){find("Err").textContent=err.message;return}
     if((typeof CWT!=="undefined"&&CWT.run)||SWL.run||HI.run||hyRun()){find("Err").textContent="ほかの計時を終えてから再生できます。";return}
     if(cfg.beep)try{ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{})}catch{}
     session={...a,start:performance.now()+(cfg.delay+cfg.offset)*1000,index:0,stop:null,key:"",id:newId(),day:today()};
     saved=false;stage="run";d.dataset.running="yes";
     paint('<small id="s35Step"></small><div class="s35runhead" id="s35Name"></div><div class="s35dial" id="s35Dial"><div><em id="s35Mode"></em><b id="s35Time"></b><small id="s35Inner"></small></div></div><p id="s35Ahead"></p>'+btn("hit","到着を記録","s35main")+'<div class="s35cols">'+btn("hold","一時停止")+btn("more","休み＋10秒")+btn("end","結果へ")+'</div><p id="s35Note" role="status"></p>');
     loop=setInterval(tick,100);tick();
   }
   function tick(){
     if(stage!=="run")return;
     const a=session,t=elapsed();
     while(a.index<a.list.length&&t>=a.list[a.index].at+a.list[a.index].span)a.index++;
     if(a.index>=a.list.length){finish();return}
     const x=a.list[a.index],pos=t-x.at,n=a.list[a.index+1],left=pos<0?-pos:x.span-pos,secLeft=Math.ceil(left),paused=a.stop!==null;
     const key=[a.index,Math.floor(t*10),paused,x.hit,x.span].join("/");
     if(key===a.key)return;
     a.key=key;
     const alarm=pos>=0&&pos<.4?a.index+"-go":secLeft<=3&&(pos<0||n)?a.index+"-"+(pos<0?"lead":"end")+secLeft:"";
     if(alarm&&alarm!==a.alarm&&!paused){sound(pos>=0&&pos<.4?0:1);a.alarm=alarm}
     find("Step").textContent=(a.index+1)+" / "+a.list.length+"本　｜　"+x.block+"行目 "+x.rep+" / "+x.n+"本";
     find("Name").textContent=x.d+"m　"+x.title;
     find("Mode").textContent=paused?"一時停止中":pos<0?"最初の出発まで":pos<1?"スタート！":n?"次の出発まで":"最終サークル残り";
     find("Dial").classList.toggle("warn",secLeft<=5);
     find("Dial").style.setProperty("--pct",Math.max(0,Math.min(100,pos/x.span*100))+"%");
     find("Time").textContent=fmt(secLeft);
     find("Inner").textContent=x.hit!=null?"到着 "+sec(x.hit):pos<0?"準備":"経過 "+sec(pos);
     find("Ahead").textContent=n?"次　"+n.d+"m "+n.title:"最後の1本です";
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
     find("Result").innerHTML='<small>完了として確認した距離</small><strong>'+r.meters+' m</strong>'+r.text;
     find("Rows").innerHTML=session.list.slice(0,session.seen).map((x,i)=>'<div class="s35row"><div><b>'+(i+1)+'. '+esc(x.title)+' '+x.d+'m</b><small>'+(x.hit===null?"計時なし":"到着 "+sec(x.hit)+(x.goal?"　目標比 "+(x.hit>x.goal?"+":"")+sec(x.hit-x.goal):""))+'</small></div><button type="button" data-s35="check" data-idx="'+i+'" aria-pressed="'+x.checked+'" '+(saved?"disabled":"")+'>'+(x.checked?"✓ 完了":"未確認")+'</button></div>').join("");
     node('[data-s35="save"]').disabled=saved||!r.meters;
     node('[data-s35="repeat"]').disabled=!r.matched.some(x=>x.hit>x.goal);
   }
   function finish(){
     session.time=Math.max(0,elapsed());session.seen=session.list.filter(x=>x.at<=session.time&&elapsed()>=0).length;
     tidy();stage="result";delete d.dataset.running;
     paint('<div class="s35hero" id="s35Result"></div><small>到着を押した本だけ完了にしています。計時しなかった本も、実際に泳いだら「未確認」を押してください。公式タイムや自己ベストには入りません。</small><div id="s35Rows"></div>'+btn("save","確認済みの距離を記録","s35main")+'<p role="status" id="s35Err"></p><div class="s35cols">'+btn("copy","実績をコピー")+btn("repeat","目標超過分を組み直す")+btn("back","設定へ")+'</div>');
     recap();
   }
   function exit(){
     if(stage==="run"&&!confirm("練習を終了して結果を確認しますか？"))return;
     if(stage==="run"){finish();return}
     if(stage==="result"&&!saved&&completed().length&&!confirm("未保存の結果を閉じますか？"))return;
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
       if(op==="more"&&elapsed()>=x.at){x.span+=10;session.list.slice(session.index+1).forEach(row=>row.at+=10);find("Note").textContent="現在のサークルを10秒延長しました。"}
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
   d.addEventListener("close",()=>{tidy();document.removeEventListener("visibilitychange",hidden);d.remove();active=null},{once:true});
   setup();d.showModal();
 }
 document.addEventListener("click",e=>{if(e.target.closest("[data-swim35]"))open()});
 return {entry,open};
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
