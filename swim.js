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
const swAll = () => logs().flatMap(l => (l.tm || []).map(e => ({ id: l.id, d: l.d, k: e.slice(0, 3).join("-"), e, t: e[3], m: l.m })));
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
  const form = `<div class="play"><h2>タイムを残す</h2><div class="pickone"><span>泳ぎ</span>${swChips("ns", Object.entries(SWST), n.s)}</div><div class="pickone"><span>プール</span>${swChips("nc", [[25, "25m"], [50, "50m"]], n.c)}</div><div class="pickone"><span>距離</span>${swChips("nd", ds.map(d => [d, d + "m"]), n.d)}</div><a class="link" href="#swimlab">ストップウォッチで測って残す</a><a class="link" href="#swimrace">目標のタイムからラップを出す</a><form id="swForm" class="fields">${swMS("swN", 0)}<label for="swD">日にち<input id="swD" type="date" value="${new Date(today() * 864e5).toISOString().slice(0, 10)}" max="${new Date(today() * 864e5).toISOString().slice(0, 10)}"></label><button class="btn main" type="submit">残す</button></form><p id="swTOut" aria-live="polite">${swMsg}</p></div>`; swMsg = "";
  let list = `<div class="empty">まだタイムはありません。昔のベストも、日にちを変えて残せます。</div>`, one = "";
  if (best.size) {
    const ev = [...new Set([...best.keys()].map(k => k.split("-").slice(0, 2).join("-")))].sort((a, b) => { const f = k => { const [s, d] = k.split("-"); return Object.keys(SWST).indexOf(s) * 1e4 + +d; }; return f(a) - f(b); }), cell = k => { const b = best.get(k); return `<td>${b ? `<button class="link" type="button" data-swsel="${k}" aria-pressed="${k === swSel}">${swT(b.t)}</button>` : "–"}</td>`; };
    if (!best.has(swSel)) swSel = xs[xs.length - 1].k;
    list = `<table class="btable swbest"><thead><tr><th scope="col">種目</th><td>25mプール</td><td>50mプール</td></tr></thead><tbody>${ev.map(k => { const [s, d] = k.split("-"); return `<tr><th scope="row">${d}m ${SWST[s]}</th>${cell(k + "-25")}${cell(k + "-50")}</tr>`; }).join("")}</tbody></table><p class="note">タイムを押すと、これまでの伸びが見られます。</p>`;
    const h = xs.filter(x => x.k === swSel), day = new Map(); h.forEach(x => day.set(x.d, Math.min(x.t, day.get(x.d) || 1e9))); const pts = [...day].sort((a, b) => a[0] - b[0]), b = best.get(swSel), first = pts[0], e = b.e, per = e[1] > 100 ? `・100mあたり ${swT(b.t / e[1] * 100)}` : "";
    one = `<div class="sec" id="swOne"><h2>${swName(e)}</h2><p>ベスト <b>${swT(b.t)}</b>　${dstr(b.d)}${per}${swPts(e, swGet().sx) ? `・公式ポイント <b>${swPts(e, swGet().sx)}点</b>` : ""}</p>${pts.length > 1 && first[1] > b.t ? `<p>最初の記録から<b>${(first[1] - b.t).toFixed(2)}秒</b>速くなりました。</p>` : ""}${pts.length > 1 ? lineChart({ id: "sw-" + swSel, t: "タイム（下へ行くほど速い）", unit: "", fmt: swT, ser: [{ n: "タイム", c: 1, pts }], from: pts[0][0], to: pts[pts.length - 1][0] }) : `<p class="note">2日分たまると、グラフになります。</p>`}
    <details class="term"><summary>残したタイム<small>${h.length}件</small></summary>${h.slice().sort((a, b) => b.d - a.d).map(x => `<div class="nurow"><div class="nuname"><b>${swT(x.t)}</b><small>${new Date(x.d * 864e5).getUTCFullYear()}年 ${dstr(x.d)}${x.m ? `<br>${esc(x.m)}` : ""}</small></div><button class="link" type="button" data-swdel="${x.id}">消す</button></div>`).join("")}</details>${e[0] !== "im" && e[1] >= 100 ? `<a class="btn" href="#swimrace" data-swaim="${swSel}" style="margin-top:12px">この種目の目標ラップを出す</a>` : ""}</div>`;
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
  openPage("水泳", "", `${swAt==="swimmake"?"":desk29.strip("swim")}<div id="swBox"></div><div class="sec"><div class="btns">${swimTools}${swAt==="swimtoday"?'<button type="button" data-tools="story" data-s31="swim" class="btn">練習を画像にする</button>':""}</div></div>`, h); const at = { swimrace: "swimtime", swimmeet: "swimtoday" }[swAt] || swAt, coach = swGet().ro === "coach", tabs = coach ? SWCTAB : SWTAB, cur = ["swimfix","swimtip"].includes(at) ? coach?"swimlesson":"swimtoday" : at;
  document.querySelector("#v-page .top .in").innerHTML = `${modeSw()}<h1 class="vh">水泳</h1><div class="rolesw" role="group" aria-label="だれが使う">${[["me", "泳ぐ人"], ["coach", "コーチ"]].map(([k, l]) => `<button type="button" data-swrole="${k}" aria-pressed="${coach === (k === "coach")}">${l}</button>`).join("")}</div><nav class="seg swseg" aria-label="水泳の中">${tabs.map(([k, l]) => `<a href="#${k}"${k === cur ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>`; swDraw();
}
function swDraw() { const b = $("swBox"); if (!b) return; const y = scrollY, ok = mpUnlocked(); b.innerHTML = swAt === "swimtoday" ? swTodayHtml() : swAt === "swimtime" ? swTimeHtml() : swAt === "swimtip" ? swTipHtml() : swAt === "swimlab" ? swLabHtml() : swAt === "swimfix" ? swFixHtml() : swAt === "swimmeet" ? swMeetHtml() : swAt === "swimteam" ? swTeamHtml() : /^swimles|^swimlan|^swimmake/.test(swAt) && !ok ? `<div class="sec">${mpOffer("coach")}</div><div class="sec"><a class="btn" href="#swimteam">名簿とまとめて計時を使う（無料）</a></div>` : swAt === "swimmake" ? smHtml() : swAt === "swimlesson" ? swLessonHtml() : swAt === "swimlanes" ? swLanesHtml() : !ok ? `<div class="sec">${mpOffer("swim")}</div>` : swAt === "swimrace" ? swRaceHtml() : swMenuHtml(swGet()); scrollTo(0, y); }
const swSay = (id, t) => { const o = $(id); if (o) o.textContent = t; };
document.addEventListener("click", e => {
  const b = e.target.closest("button, a"); if (!b) return; const D = b.dataset;
  if (D.swset) {
    const [k, v] = D.swset.split(":"), m = swGet();
    if (k === "tip") swTk = v;
    else if (k[0] === "n" && k.length === 2) { swNew = { ...swNew, [k[1]]: k === "ns" ? v : +v }; const a = [$("swNm").value, $("swNs").value, $("swD").value]; swDraw(); [$("swNm").value, $("swNs").value, $("swD").value] = a; return; }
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
  else if (D.swsel) { swSel = D.swsel; swDraw(); $("swOne").scrollIntoView({ block: "start" }); }
  else if (D.swdel) { if (!D.sure) { D.sure = "1"; b.textContent = "本当に消す"; } else { if (!saveLogs(logs().filter(l => l.id !== D.swdel))) { b.textContent = "消せませんでした"; return; } swDraw(); } }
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
  if (!saveLogs([...logs(), { id: newId(), d, k: "s", n: "水泳", dist: 0, t: 0, best: `${swName(x)} ${swT(t)}`, m: "", tm: [x] }])) { swSay("swTOut", NOSAVE); return; }
  if (d === today()) markDay(); swSel = k; swMsg = old && t < old.t ? `<b>自己ベスト！ ${(old.t - t).toFixed(2)}秒更新しました。</b>` : "残しました。"; swDraw();
});
