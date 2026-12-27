// 今年のまとめ（#year）・1回分の画像カード・マイセットをリンクで送る（#setshare-）・リレーの組み合わせ（#relay）・鍛えた筋肉の絵・自己ベスト一覧
// 新しい保存名は使わない。どれも、今ある記録から出す

// ===== 画像カード：1080×1920（ストーリーの大きさ） =====
function rvPaint(o, img) {
  const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), F = '"Hiragino Sans","Yu Gothic UI","Noto Sans JP","Meiryo",sans-serif';
  const fit = (t, w) => { t = String(t); if (x.measureText(t).width <= w) return t; while (t.length > 1 && x.measureText(t + "…").width > w) t = t.slice(0, -1); return t + "…"; }, box = (l, t, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(l, t, w, h, r) : x.rect(l, t, w, h); x.fill(); };
  x.fillStyle = "#ffd429"; x.fillRect(0, 0, W, H); x.textBaseline = "top";
  const rh = o.rows.some(r => r[2]) ? 112 : 78, room = Math.floor((1180 - 510) / rh), rows = o.rows.length > room ? o.rows.slice(0, room - 1) : o.rows, rest = o.rows.length - rows.length, bh = 490 + (rows.length ? 20 + (rows.length + (rest ? .6 : 0)) * rh : 0);
  x.fillStyle = "#fff"; box(70, 330, W - 140, bh, 48);
  if (img) { x.save(); x.beginPath(); x.arc(W / 2, 239, 118, 0, 7); x.clip(); x.drawImage(img, W / 2 - 118, 121, 236, 236); x.restore(); }
  x.fillStyle = "#1750c4"; x.fillRect(130, 412, 22, 46); x.fillStyle = "#14161a"; x.font = `700 38px ${F}`; x.fillText(fit(o.head, 740), 172, 414); x.font = `800 72px ${F}`; x.fillText(fit(o.big, W - 260), 130, 496);
  const ks = o.kpis.slice(0, 3), kw = Math.floor((W - 260 - Math.max(0, ks.length - 1) * 24) / Math.max(1, ks.length));
  ks.forEach(([v, l], i) => { const bx = 130 + i * (kw + 24); x.fillStyle = "#f4f4f2"; box(bx, 616, kw, 168, 24); x.fillStyle = "#595d66"; x.font = `700 30px ${F}`; x.fillText(l, bx + 24, 644); x.fillStyle = "#14161a"; let z = 46; do { x.font = `800 ${z}px ${F}`; z -= 2; } while (x.measureText(v).width > kw - 40 && z > 24); x.fillText(v, bx + 24, 704); });
  let y = 835; x.textAlign = "left";
  rows.forEach(([l, v, sub]) => {
    x.font = `800 36px ${F}`; const vw = v ? Math.min(420, x.measureText(v).width) : 0; if (v) { x.fillStyle = "#1750c4"; x.textAlign = "right"; x.fillText(fit(v, 420), W - 130, y); x.textAlign = "left"; }
    x.fillStyle = "#14161a"; x.font = `700 36px ${F}`; x.fillText(fit(l, W - 290 - vw), 130, y); if (sub) { x.fillStyle = "#595d66"; x.font = `400 32px ${F}`; x.fillText(fit(sub, W - 260), 130, y + 48); } y += rh;
  });
  if (rest) { x.fillStyle = "#595d66"; x.font = `700 32px ${F}`; x.fillText(`ほか${rest}つ`, 130, y); }
  x.fillStyle = "#14161a"; x.textAlign = "center"; x.font = `800 52px ${F}`; x.fillText("マッスル論文データベース", W / 2, 1590); x.font = `700 42px ${F}`; x.fillText("@muscle.paper", W / 2, 1668);
  return c.toDataURL("image/png");
}
function rvSheet(name, u, alt) {
  sheet.innerHTML = `<div class="sheet"><header><b>${esc(name)}</b><button class="x" type="button" data-close="1" aria-label="閉じる">×</button></header><p>画像を長押し（パソコンは右クリック）すると保存できます。ストーリーにそのまま使える大きさです。</p><img class="cardimg" src="${u}" alt="${esc(alt.slice(0, 500))}" width="1080" height="1920"><button class="btn" type="button" data-close="1">閉じる</button></div>`;
  if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
}
function rvCard(o) {
  const img = new Image(), done = i => {
    let u; try { u = rvPaint(o, i); } catch (e) { u = rvPaint(o, null); }
    rvSheet(o.name, u, [o.head, o.big, ...o.kpis.map(k => k[1] + k[0]), ...o.rows.map(r => r.filter(Boolean).join(" "))].join("、"));
  };
  img.onload = () => done(img); img.onerror = () => done(null); img.src = "mochi.png";
}
const rvVol = l => (l.x || []).reduce((a, e) => a + e[1].reduce((p, s) => p + setVol(s), 0), 0), rvSets = l => (l.x || []).reduce((a, e) => a + real(e[1]).length, 0);
// 1回分。メモは画像に入れない
function rvLogCard(l) {
  const t = l.t ? [[`${l.t}分`, "時間"]] : [];
  if (l.k === "s") rvCard({ name: "水泳の画像", head: dstr(l.d), big: l.dist ? `${yen(l.dist)}m 泳いだ` : "水泳の記録", kpis: t, rows: (l.tm || []).map(e => [`${e[1]}m ${SWST[e[0]]}（${e[2]}mプール）`, swT(e[3])]) });
  else { const v = rvVol(l); rvCard({ name: "トレの画像", head: dstr(l.d), big: l.n, kpis: [[`${rvSets(l)}セット`, "合計セット"], ...(v ? [[`${yen(v)}kg`, "合計重量"]] : []), ...t], rows: l.x.map(e => [e[0], "", setText(e[1], e[0])]) }); }
}
const rvLogBtn = l => l.k === "g" || l.dist || l.tm ? `<button class="link" type="button" data-tools="story" data-s31="${l.k==='g'?'gym':'swim'}" data-s31id="${esc(l.id)}">ストーリー画像</button> <button class="link" type="button" data-rv="log:${esc(l.id)}">従来の画像</button>` : "";

// ===== 今年のまとめ（#year） =====
const rvYearOf = d => ymOf(d)[0]; let rvY = 0;
// 1月10日までは、前の年を先に見せる
const rvNowYear = () => { const [y, m] = ymOf(today()); return m === 0 && new Date(today() * 864e5).getUTCDate() <= 10 ? y - 1 : y; };
// 種目ごとの自己ベスト：{名前: [推定1RM, 日, 重さ, 回数, その期間の最初の日の推定1RM, 何日やったか]}
function rvBests(xs) {
  const m = new Map();
  xs.forEach(l => (l.x || []).forEach(e => { if (unitOf(e[0]) !== "回") return; let b = 0, s = null; real(e[1]).forEach(z => { const v = e1(z); if (z[0] > 0 && v > b) { b = v; s = z; } }); if (!s) return; const o = m.get(e[0]); if (!o) m.set(e[0], [b, l.d, s[0], s[1], b, new Set([l.d])]); else { if(o[5].size===1 && o[5].has(l.d))o[4]=Math.max(b,o[4]); o[5].add(l.d); if (b > o[0]) { o[0] = b; o[1] = l.d; o[2] = s[0]; o[3] = s[1]; } } })); return m;
}
function rvYear(y) {
  const xs = logs().filter(l => l.d <= today() && rvYearOf(l.d) === y && isWork(l)).sort((a, b) => a.d - b.d), hy = hyLogs().filter(l => l.d <= today() && rvYearOf(l.d) === y), days = new Set([...xs, ...hy].map(l => l.d)), mon = Array(12).fill(0), part = {}, ex = new Map(); days.forEach(d => { mon[ymOf(d)[1]]++; });
  xs.forEach(l => (l.x || []).forEach(e => { const p = partOf(e[0]), n = real(e[1]).length; if (PARTS[p]) part[p] = (part[p] || 0) + n; ex.set(e[0], (ex.get(e[0]) || 0) + 1); }));
  const wk = [...new Set([...days].map(monOf))].sort((a, b) => a - b); let run = 0, best = 0, was = 0; wk.forEach(w => { run = w - was === 7 ? run + 1 : 1; was = w; best = Math.max(best, run); });
  const up = [...rvBests(xs)].filter(([, o]) => o[5].size > 1 && o[0] - o[4] >= .5).sort((a, b) => (b[1][0] - b[1][4]) - (a[1][0] - a[1][4]))[0];
  const tm = new Map(); logs().filter(l => l.k === "s" && l.d <= today() && rvYearOf(l.d) === y).forEach(l => (l.tm || []).forEach(e => { const k = e.slice(0, 3).join("-"); if (!tm.has(k) || e[3] < tm.get(k)[3]) tm.set(k, e); }));
  return { y, days: days.size, mon, gym: xs.filter(l => l.k === "g").length, swim: xs.filter(l => l.k === "s").length, hy: hy.length, sets: xs.reduce((a, l) => a + rvSets(l), 0), vol: xs.reduce((a, l) => a + rvVol(l), 0), dist: xs.reduce((a, l) => a + (l.dist || 0), 0), min: xs.reduce((a, l) => a + (l.t || 0), 0) + Math.round(hy.reduce((a, l) => a + l.t, 0) / 60), part: Object.entries(part).sort((a, b) => b[1] - a[1]), ex: [...ex].sort((a, b) => b[1] - a[1]).slice(0, 3), week: best, up, tm: [...tm.values()].sort((a, b) => a[1] - b[1]).slice(0, 3) };
}
const rvHours = m => m >= 60 ? `${Math.floor(m/60)}時間${m%60?m%60+"分":""}` : `${m}分`;
const rvYearKpi = r => [r.sets && [`${yen(r.sets)}セット`, "合計セット"], r.vol && [r.vol >= 1e4 ? `${(r.vol / 1000).toFixed(1)}トン` : `${yen(r.vol)}kg`, "合計重量"], r.dist && [r.dist >= 1e4 ? `${(r.dist / 1000).toFixed(1)}km` : `${yen(r.dist)}m`, "泳いだ距離"], r.hy && [`${r.hy}回`, "HYROXの記録"], r.min && [rvHours(r.min), "合計時間"]].filter(Boolean);
const rvYearRows = r => [r.part[0] && ["いちばん鍛えた部位", `${partName(r.part[0][0])} ${yen(r.part[0][1])}セット`], r.ex[0] && ["いちばんやった種目", `${r.ex[0][0]} ${r.ex[0][1]}回`], r.up && [`いちばん伸びた：${r.up[0]}`, `+${Math.round((r.up[1][0] - r.up[1][4]) * 10) / 10}kg`], r.week > 1 && ["続いた週", `${r.week}週`], ...r.tm.map(e => [`${e[1]}m ${SWST[e[0]]}（${e[2]}mプール）`, swT(e[3])])].filter(Boolean);
function openYear() {
  const has = [...new Set([...logs(), ...hyLogs()].filter(l=>l.d<=today()).map(l => rvYearOf(l.d)))].sort((a, b) => b - a), now = ymOf(today())[0]; if (!has.includes(rvY)) rvY = has.includes(rvNowYear()) ? rvNowYear() : has[0] || now;
  const r = rvYear(rvY), mx = Math.max(1, ...r.mon), last = r.y === now ? ymOf(today())[1] + 1 : 12, from = Math.max(0, r.mon.findIndex(n => n));
  openPage(`${r.y}年のまとめ`, "この端末の記録から、1年分をまとめます。", `<button type="button" id="year55Open" data-year55="${r.y}" class="btn main">年間の足あと　月別・前年と比較 ›</button>${has.length > 1 ? `<div class="sec"><div class="btns">${has.map(y => `<button class="chip" type="button" data-rv="year:${y}" aria-pressed="${y === r.y}">${y}年</button>`).join("")}</div></div>` : ""}${r.days ? `<div class="sec"><div class="play">${who(r.week > 1 ? `${r.week}週続けて動いた時期もあったね！` : "1年おつかれさま！")}<h2>${r.days}日 動いた</h2><p>${[r.gym && `筋トレ${r.gym}回`, r.swim && `水泳${r.swim}回`, r.hy && `HYROX${r.hy}回`].filter(Boolean).join("・")}</p><div class="kpi">${rvYearKpi(r).map(([v, l]) => `<div><small>${l}</small><b>${v}</b></div>`).join("")}</div><button class="btn main" type="button" data-rv="ycard:${r.y}" style="margin-top:14px">画像にする</button></div></div>
  <div class="sec"><h2>月ごとの日数</h2><div class="res">${bars(r.mon.slice(from, last).map((n, i) => [`${from + i + 1}月`, n / mx * 100, `${n}日`]))}</div></div>
  ${rvYearRows(r).length ? `<div class="sec"><h2>この年の1番</h2><table class="btable"><tbody>${rvYearRows(r).map(([a, b]) => `<tr><th scope="row" style="white-space:normal">${esc(a)}</th><td><b>${esc(b)}</b></td></tr>`).join("")}</tbody></table>${r.up ? `<p class="note">伸びは、その年の最初の日といちばんよい日の、推定1RMの差です。</p>` : ""}</div>` : ""}` : `<div class="sec"><p class="empty">${r.y}年の記録は、まだありません。トレや水泳を記録すると、ここにまとまります。</p><a class="btn" href="#log">記録する</a></div>`}`, "year", null, ["#more", "ぜんぶのメニューへ"]);
}
// ホーム：年末と年始だけ、入り口を1つ出す
{ const [, m] = ymOf(today()), d = new Date(today() * 864e5).getUTCDate(), w = document.querySelector("#want .scroll"); if (w && (m === 11 && d >= 20 || m === 0 && d <= 10) && (logs().length || hyLogs().length)) w.insertAdjacentHTML("afterbegin", `<a class="chip tool" href="#year">${rvNowYear()}年のまとめ</a>`); }

// ===== 鍛えた筋肉の絵：主に使った筋肉のセット数で色をぬる =====
const RVC = [["#f8d2c5", "手伝いだけ"], ["#ee8a70", "1〜4セット"], ["#dc4a34", "5〜9"], ["#9c1409", "10セット以上"]];
let rvSpan = 7;
function rvMuscles(xs, from) { const main = {}, help = {}; xs.forEach(l => { if (l.k !== "g" || l.d < from) return; l.x.forEach(e => { const mv = moveOf(e[0]), f = mv && mv.p[0] !== "cardio" && FIG[mv.f], n = real(e[1]).length; if (!f) return; f.m.forEach(k => { main[k] = (main[k] || 0) + n; }); f.w.forEach(k => { help[k] = (help[k] || 0) + n; }); }); }); return { main, help }; }
function rvMapHtml(xs) {
  if (!xs.some(l => l.k === "g")) return ""; const t = today(), { main, help } = rvMuscles(xs, t - rvSpan + 1), cm = {}; Object.keys(MUS).forEach(k => { const n = main[k] || 0; if (n) cm[k] = RVC[n >= 10 ? 3 : n >= 5 ? 2 : 1][0]; else if (help[k]) cm[k] = RVC[0][0]; }); 
  const last = {}; xs.forEach(l => (l.x || []).forEach(e => { const p = partOf(e[0]); if (PARTS[p] && real(e[1]).length) last[p] = Math.max(last[p] || 0, l.d); })); const ps = Object.keys(PARTS).filter(k => k !== "full").sort((a, b) => (last[a] || 0) - (last[b] || 0)), top = Object.entries(main).sort((a, b) => b[1] - a[1]);
  return `<div class="sec" id="rvMap"><h2>鍛えた筋肉</h2><div class="btns">${[[7, "7日"], [30, "30日"]].map(([n, l]) => `<button class="chip" type="button" data-rv="span:${n}" aria-pressed="${rvSpan === n}">${l}</button>`).join("")}</div><div class="rvmap"><figure>${huFig("f", cm, `前から見た体。${top.slice(0, 5).map(([k, n]) => MUS[k] + n + "セット").join("、") || "まだ色はありません"}`)}<figcaption>前</figcaption></figure><figure>${huFig("b", cm, "後ろから見た体")}<figcaption>後ろ</figcaption></figure></div><p class="husay" id="huSay" role="status">筋肉を押すと、名前とセット数が出ます。</p>${top.length ? `<button class="btn" type="button" data-ty="mapcard" style="margin-bottom:10px">この絵を画像にする</button>` : ""}
  <p class="rvkey">${RVC.map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join("")}</p>${top.length ? `<details class="term"><summary>筋肉ごとのセット数</summary><table class="btable"><tbody>${top.map(([k, n]) => `<tr><th scope="row">${MUS[k]}</th><td>${n}セット</td></tr>`).join("")}</tbody></table><p class="note">1つの種目で主に使う筋肉が2つあるときは、両方に数えます。</p></details>` : `<p class="note">この${rvSpan}日間の筋トレの記録はありません。</p>`}
  <p style="margin:12px 0 6px"><b>前に鍛えた日</b></p><div class="rvago">${ps.map(k => `<a href="#menu-${k}"><b>${PARTS[k].n}</b><span>${last[k] ? t - last[k] ? `${t - last[k]}日前` : "今日" : "まだ"}</span></a>`).join("")}</div><p class="note">間があいた順です。押すと、その部位のメニューがひらきます。色の区切りは見やすさのためのもので、論文で決まった数字ではありません。</p></div>`;
}
// 自己ベスト一覧
function rvBestHtml(xs) { const b = [...rvBests(xs.filter(l=>l.d<=today()))].sort((a, z) => z[1][5].size - a[1][5].size || z[1][0] - a[1][0]); return b.length ? `<div class="sec"><details class="term"><summary>種目ごとの自己ベスト<small>${b.length}種目</small></summary><table class="btable"><thead><tr><th scope="col">種目</th><td>いちばんよいセット</td><td>推定1RM</td></tr></thead><tbody>${b.slice(0, 60).map(([n, o]) => `<tr><th scope="row" style="white-space:normal">${esc(n)}</th><td>${o[2]}kg×${o[3]}<small>${dstr(o[1])}</small></td><td><b>${+o[0].toFixed(1)}kg</b></td></tr>`).join("")}</tbody></table></details></div>` : ""; }

// ===== マイセットをリンクで送る（#setshare-） =====
// リンクの形：[1, 名前, [[種目, セット, 回数, 休憩, 最後のセット, 自分で作った種目の部位],…]]。形を変えると、前に送ったリンクが読めなくなる
function rvPack(s) { const o = ownMoves(); let t = ""; new TextEncoder().encode(JSON.stringify([1, s.n, s.x.map(e => [e[0], e[1], e[2], e[3], e[4], moveOf(e[0]) ? "" : (o[e[0]] || [])[3] || ""])])).forEach(c => { t += String.fromCharCode(c); }); return btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function rvUnpack(s) {
  try { if (s.length > 12000) return null; const a = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)))); if (!Array.isArray(a) || a[0] !== 1 || !Array.isArray(a[2])) return null; const p = {}; a[2].forEach(e => { if (Array.isArray(e) && typeof e[0] === "string" && !moveOf(e[0]) && e[5]) p[e[0]] = [e[1], e[2], e[3], e[5]]; }); const r = cleanSets({ s: [{ id: "shared0", n: a[1], x: a[2] }], p }), z = r.s[0]; return z && z.x.length ? { n: z.n, x: z.x, p: r.p } : null; } catch (e) { return null; }
}
async function rvSend(s, b) { const url = `${BASE_URL}#setshare-${rvPack(s)}`; if (navigator.share) { try { await navigator.share({ title: s.n, url }); return; } catch (e) { if (e.name === "AbortError") return; } } copyText(url, b); }
let rvGot = null;
function openSetShare(h) {
  rvGot = rvUnpack(h.slice(9)); const s = rvGot;
  openPage(s ? s.n : "トレのメニュー", s ? `${s.x.length}種目・${s.x.reduce((a, e) => a + e[1], 0)}セットのメニューです。` : "", s ? `<div class="sec">${s.x.map(([n, c, hi, rest, k]) => `<div class="day ex yitem"><div class="yhead">${picBtn(n)}<div class="ycover"><b>${esc(n)}</b><span>${c}セット${hi ? ` × ${hi}${unitOf(n)}` : ""}${unitOf(n) === "分" ? "" : `・休憩${restText(rest)}`}${k ? `・最後は${k === "d" ? "ドロップ" : "フォースト"}` : ""}</span></div></div></div>`).join("")}<div class="btns" style="margin-top:14px"><button class="btn main" type="button" data-rv="got:go">このまま始める</button>${mpUnlocked() ? `<button class="btn" type="button" data-rv="got:save">自分のマイセットに入れる</button>` : ""}</div><p id="rvOut" aria-live="polite"></p><p class="note">絵を押すと、やり方が見られます。重さは、自分に合わせて決めてください。</p>${eachNote}</div>` : `<div class="sec"><p class="empty">このリンクは、途中で切れているようです。送った人に、もう一度送ってもらってください。</p><a class="btn" href="#aims">目的に合うメニューを見る</a></div>`, h, null, ["#log", "トレへ"]);
}

// ===== リレーの組み合わせ（#relay）：名簿のベストから、合計がいちばん速い4人 =====
const RVR = { k: "me", d: 50, c: 25, here: 0 }, RVLEG = ["ba", "br", "fl", "fr"];
function rvRelay(xs, k, d, c) {
  const t = (x, s) => { const b = tmBest(x).get([s, d, c].join("-")); return b ? b[4] : 0; }, by = s => xs.map(x => [x, t(x, s)]).filter(e => e[1]).sort((a, b) => a[1] - b[1]);
  if (k === "fr") { const a = by("fr").slice(0, 4); return a.length === 4 ? { a: a.map(([x, v]) => [x, "fr", v]), t: a.reduce((p, e) => p + e[1], 0) } : null; }
  // 泳ぎごとの速い4人だけ調べれば、いちばん速い組が必ず入る（ほかの3人と重なっても、4人目が残るため）
  const L = RVLEG.map(s => by(s).slice(0, 4)); let best = null; const go = (i, a, sum) => { if (best && sum >= best.t) return; if (i === 4) { best = { a: a.slice(), t: sum }; return; } L[i].forEach(([x, v]) => { if (a.some(e => e[0] === x)) return; a.push([x, RVLEG[i], v]); go(i + 1, a, sum + v); a.pop(); }); }; go(0, [], 0); return best;
}
function rvRelayTeams() { const T = teamGet(), here = T.at[today()] || []; let xs = tmShown(T); if (RVR.here && here.length) xs = xs.filter(x => here.includes(x.id)); const r = []; for (let i = 0; i < 4; i++) { const b = rvRelay(xs, RVR.k, RVR.d, RVR.c); if (!b) break; r.push(b); xs = xs.filter(x => !b.a.some(e => e[0] === x)); } return { T, r, xs, here: here.length }; }
const rvRelayName = () => `4×${RVR.d}m${RVR.k === "me" ? "メドレーリレー" : "フリーリレー"}`;
const rvRelayText = () => `${rvRelayName()}（${RVR.c}mプール）\n` + rvRelayTeams().r.map((b, i) => `${"ABCD"[i]}チーム 合計${swT(b.t)}\n` + b.a.map(([x, s, v], j) => `${j + 1} ${SWST[s]} ${x.n} ${swT(v)}`).join("\n")).join("\n\n");
function openRelay() { openPage("リレーの組み合わせ", "練習用にチームを分けるか、名簿のベストで速い4人を選べます。", `<div class="sec"><button type="button" class="btn main" id="relay55Start" data-relay55>接戦リレー　複数チームを均等に分ける</button></div><div id="rvRelay"></div>`, "relay", null, ["#swimteam", "名簿へ"]); rvRelayDraw(); }
function rvRelayDraw() {
  const b = $("rvRelay"); if (!b) return; const { T, r, here } = rvRelayTeams(), gs = tmGroups(T), pick = (k, l, xs, v) => `<div class="pickone"><span>${l}</span><div class="btns">${xs.map(([a, n]) => `<button class="chip" type="button" data-rv="${k}:${a}" aria-pressed="${String(v) === String(a)}">${n}</button>`).join("")}</div></div>`;
  if (!T.m.length) { b.innerHTML = `<div class="sec"><p class="empty">先に、名簿に選手とタイムを入れてください。</p><a class="btn main" href="#swimteam">名簿へ</a></div>`; return; }
  const key = [RVR.d, RVR.c].join("-"), lack = (RVR.k === "me" ? RVLEG : ["fr"]).map(s => [s, tmShown(T).filter(x => tmBest(x).has(`${s}-${key}`)).length]);
  b.innerHTML = `<div class="sec"><div class="play pick5">${pick("rk", "リレー", [["me", "メドレー"], ["fr", "フリー"]], RVR.k)}${pick("rd", "1人の距離", [[50, "50m"], [100, "100m"]], RVR.d)}${pick("rc", "プール", [[25, "25m"], [50, "50m"]], RVR.c)}${here ? pick("rh", "選ぶ人", [[0, "名簿の全員"], [1, "今日来ている人"]], RVR.here) : ""}${gs.length ? pick("rg", "グループ", [["", "全員"], ...gs.map(g => [esc(encodeURIComponent(g)), esc(g)])], encodeURIComponent(CWT.gr)) : ""}</div></div>
  ${r.length ? r.map((q, i) => `<div class="sec"><h2>${"ABCD"[i]}チーム　合計 ${swT(q.t)}</h2><table class="btable"><tbody>${q.a.map(([x, s, v], j) => `<tr><th scope="row">${j + 1}　${SWST[s]}　<b>${esc(x.n)}</b></th><td>${swT(v)}</td></tr>`).join("")}</tbody></table></div>`).join("") + `<div class="sec"><button class="btn" type="button" data-rv="rcopy:1">文字をコピー</button><p class="note" style="margin-top:10px">1人ずつのベストを合計した目安です。引きつぎがあるので、本番の合計とは変わります。${RVR.k === "fr" ? "速い順に並べているだけなので、泳ぐ順番は話し合って決めてください。" : ""}男女の区別はしていません。大会の決まりに合わせるときは、グループを男女で分けて選んでください。</p></div>` : `<div class="sec"><p class="empty">4人分のタイムがそろっていません。</p><p>いまある${RVR.d}m（${RVR.c}mプール）のタイム：${lack.map(([s, n]) => `${SWST[s]} ${n}人`).join("・")}</p><a class="btn" href="#swimteam">名簿で計る</a></div>`}`;
}

// ===== 押したとき =====
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("button[data-rv]"); if (!b) return; const i = b.dataset.rv.indexOf(":"), k = b.dataset.rv.slice(0, i), v = b.dataset.rv.slice(i + 1);
  if (k === "log") { const l = logs().find(x => x.id === v); if (l) rvLogCard(l); }
  else if (k === "year") { rvY = +v; openYear(); }
  else if (k === "ycard") { const r = rvYear(+v); rvCard({ name: `${r.y}年のまとめ`, head: `${r.y}年のまとめ`, big: `${r.days}日 動いた`, kpis: rvYearKpi(r), rows: rvYearRows(r) }); }
  else if (k === "span") { rvSpan = +v; const m = $("rvMap"); if (m) { m.outerHTML = rvMapHtml(logs()); figs(); const n = document.querySelector(`#rvMap [data-rv="span:${v}"]`); if (n) n.focus({ preventScroll: true }); } }
  else if (k === "send") { const s = mySets().s.find(x => x.id === v); if (s) rvSend(s, b); }
  else if (k === "got" && rvGot) {
    if (v === "go") { if (draft()) { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "とちゅうの記録を消して始める"; $("rvOut").innerHTML = `とちゅうの記録があります。<a class="link" href="#log">続きを書く</a>`; return; } } startLog(rvGot.n, setItems(rvGot)); }
    else { const S = mySets(); if (S.s.length >= 30) { $("rvOut").textContent = "マイセットは30個までです。使わないものを消してから入れてください。"; return; } S.s.push({ id: newId(), n: rvGot.n, x: rvGot.x }); S.p = { ...rvGot.p, ...S.p }; if (!putSets(S)) { $("rvOut").textContent = NOSAVE; return; } b.disabled = true; $("rvOut").innerHTML = `入れました。<a class="link" href="#myset">マイセットを見る</a>`; }
  }
  else if (k === "rcopy") copyText(rvRelayText(), b);
  else if (/^r[kdchg]$/.test(k)) { if (k === "rk") RVR.k = v; else if (k === "rd") RVR.d = +v; else if (k === "rc") RVR.c = +v; else if (k === "rh") RVR.here = +v; else CWT.gr = decodeURIComponent(v); rvRelayDraw(); const n = [...document.querySelectorAll("#rvRelay [data-rv]")].find(x => x.dataset.rv === b.dataset.rv); if (n) n.focus({ preventScroll: true }); }
});

function records34(xs) {
  const gym=xs.filter(l=>l.k==="g"&&l.d<=today()).sort((a,b)=>b.d-a.d);
  if(!gym.length)return;
  const dock=$("logBox").querySelector(".sec");if(!dock)return;
  const el=document.createElement("details");
  el.className="term";el.id="gymRecords34";
  el.innerHTML=`<summary>筋トレ記録を種目・重量から探す</summary>
    <div class="fields"><label>種目・練習名・メモ（スペースで絞り込み）<input type="search" data-query34 placeholder="ベンチ 胸" maxlength="100"></label></div>
    <div class="fields two"><label>期間<select data-days34><option value="0">すべて</option><option value="7">7日</option><option value="30">30日</option><option value="90">90日</option></select></label><label>セットの種類<select data-kind34><option value="">本番すべて</option><option value="f">補助あり</option><option value="d">ドロップ</option><option value="u">アップのみ</option></select></label>
    <label>最低重量（kg）<input inputmode="decimal" data-kg34></label><label>最低回数（回）<input inputmode="numeric" data-reps34></label></div>
    <button class="chip" type="button" data-reset34>条件を解除</button>
    <p class="note">重量と回数は同じセットの本体で照合します。回数指定時は時間の種目を除きます。</p>
    <p data-count34 role="status"></p><div data-matches34></div>`;
  dock.before(el);
  const q=k=>el.querySelector(`[data-${k}34]`),norm=s=>s.normalize("NFKC").toLowerCase().replace(/[ぁ-ゖ]/g,x=>String.fromCharCode(x.charCodeAt(0)+96));
  let limit=12;
  function show(){
    const terms=norm(q("query").value).trim().split(/\s+/),kind=q("kind").value,days=+q("days").value;
    const number=k=>q(k).value.trim()?calcNum33(q(k).value):0;
    const kg=number("kg"),r=number("reps");
    if(!within(kg,0,999)||!within(r,0,999)||!Number.isInteger(r)){
      q("count").textContent="重量と回数は0〜999。回数は整数です。";q("matches").innerHTML="";return;
    }
    const result=[],dates=new Set();
    let count=0;
    for(const l of gym) {
      if(days&&l.d<=today()-days)continue;
      const lines=[];
      for(const [name,sets] of l.x){
        if(r&&unitOf(name)!=="回")continue;
        const text=norm(`${l.n} ${name} ${l.m} ${isoOf(l.d)}`);
        if(terms.some(x=>!text.includes(x)))continue;
        const rows=sets.filter(s=>s[0]>=kg&&s[1]>=r&&(kind?kindOf(s[2])===kind:s[2]!=="u"));
        if(!rows.length)continue;
        lines.push([name,rows]);count+=rows.length;
      }
      if(lines.length){dates.add(l.d);result.push({l,lines});}
    }
    q("count").textContent=`${dates.size}日・${result.length}記録・${count}セット`;
    q("matches").innerHTML=result.slice(0,limit).map(({l,lines})=>`<details><summary>${isoOf(l.d)}　${esc(l.n)}</summary>${lines.map(([name,rows])=>`<p><b>${esc(name)}</b><br>${esc(setText(rows,name))}</p>`).join("")}${l.m?`<p>${esc(l.m)}</p>`:""}<button type="button" class="chip" data-tools="day32" data-d32="${l.d}">この日全体を見る</button>${gxLogBtn(l)}</details>`).join("")+
      (result.length>limit?`<button type="button" class="link" data-more34>さらに12件（残り${result.length-limit}件）</button>`:"");
  }
  el.addEventListener("toggle",()=>{if(el.open)show();});
  el.addEventListener("input",()=>{limit=12;show();});
  el.addEventListener("click",e=>{
    if(e.target.closest("[data-more34]")){limit+=12;show();}
    if(e.target.closest("[data-reset34]")){el.querySelectorAll("input").forEach(x=>x.value="");el.querySelectorAll("select").forEach(x=>x.selectedIndex=0);limit=12;show();}
  });
}
