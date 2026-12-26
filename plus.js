// 種目ごとのメモ・過去の記録を直す・似た種目に変える・回数ごとの自己ベスト・週の目標とバッジ（#badge）・体のサイズと写真（#shape）・水分
// 保存名：muscle-paper-exnote（種目のメモ）・-size（体のサイズ）・-water（水分）・-wgoal（週の目標）。写真は IndexedDB の photos と photo:ID（端末の中だけ）

// ===== 種目ごとのメモ（シートの高さなど）：{ 種目: 文 } =====
const GXN = "muscle-paper-exnote";
const gxCleanNotes = o => { const r = {}; if (o && typeof o === "object" && !Array.isArray(o)) Object.entries(o).slice(0, 300).forEach(([n, v]) => { if (n && n.length <= 60 && typeof v === "string" && v.trim()) r[n] = v.trim().slice(0, 80); }); return r; };
const gxNotes = () => gxCleanNotes(load(GXN, {}));
const gxNoteBox = n => { const t = gxNotes()[n]; return `<div class="gxnote" data-gxn="${esc(n)}">${t ? `<p><b>メモ</b>　${esc(t)}</p>` : ""}<button class="link" type="button" data-gx="note:${esc(n)}">${t ? "メモを直す" : "シートの高さなどをメモ"}</button></div>`; };
const gxNoteAll = (n, html) => document.querySelectorAll(".gxnote").forEach(b => { if (b.dataset.gxn === n) b.outerHTML = html; });

// ===== 過去の記録を直す・前の日の分を書く：書きかけに ed（直す記録のid）と d（日）をつける =====
const gxPast = d => !!(d && (d.ed || d.d && d.d < today()));
const gxOld = (d, xs) => d && (d.ed || d.d) ? xs.filter(l => l.id !== d.ed && (!d.d || l.d <= d.d)) : xs;
const gxDate = d => `<label class="datebtn gxdate">いつの記録？<input type="date" data-gxd="1" value="${isoOf(d.d || today())}" max="${isoOf(today())}"></label>`;
function gxEdit(l) {
  const kind = x => kindOf(x) === "f" ? ["f", String(x[1])] : kindOf(x) === "d" ? ["d", x[1].map(r => [String(r[0]), String(r[1])])] : x === "u" ? "u" : 0;
  if (!keep(DK, { n: l.n, at: Date.now(), m: l.m || "", plan: "", ed: l.id, d: l.d, t: l.t || 0, x: l.x.map(([n, s, hi]) => ({ n, hi: hi || 0, rest: restOf(n), s: s.map(z => [String(z[0]), String(z[1]), 1, kind(z[2])]) })) })) return;
  at = null; stopTimer(); if (location.hash === "#log") drawLog(); else location.hash = "log"; scrollTo(0, 0);
}
const gxLogBtn = l => l.k === "g" ? `<button class="link" type="button" data-gx="edit:${esc(l.id)}">中身や日付を直す</button>` : `<label class="datebtn gxdate">日付を直す<input type="date" data-gxsd="${esc(l.id)}" value="${isoOf(l.d)}" max="${isoOf(today())}"></label>`;

// ===== 似た種目に変える（台が空いていないとき） =====
function gxAlike(n, d) {
  const e = moveOf(n); if (!e) return []; const F = FIG[e.f], has = new Set(d.x.map(x => x.n)), home = yPlace() === "home" || e.q === "hm";
  return LIB.filter(o => o !== e && !has.has(o.n) && o.p[0] === e.p[0] && unitOf(o.n) === unitOf(n) && (home ? o.q === "hm" || o.q === "bw" || o.q === "db" : o.q !== "hm")).map((o, i) => { const G = FIG[o.f], same = G.m.filter(m => F.m.includes(m)).length; return [same ? same * 4 / Math.max(G.m.length, F.m.length) + (o.ty === e.ty ? 2 : 0) + G.w.filter(m => F.w.includes(m)).length * .3 + (o.f === e.f ? 1 : 0) + (o.q !== e.q ? .5 : 0) : 0, i, o.n]; }).filter(x => x[0]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 6).map(x => x[2]);
}
function gxSwapSheet(i) {
  const d = draft(), e = d && d.x[i]; if (!e) return; const xs = gxAlike(e.n, d), done = e.s.filter(s => s[2]).length;
  sheet.innerHTML = `<div class="sheet"><header><b>似た種目に変える</b><button class="x" type="button" data-close="1" aria-label="閉じる">×</button></header><p>「${esc(e.n)}」${done ? `の残り${e.s.length - done}セットを、` : "を、"}今日だけほかの種目にします。マイセットは変わりません。</p>${xs.length ? `<div class="gxsw">${xs.map(n => `<button class="btn" type="button" data-gx="swap:${i}:${esc(n)}">${pic(n)}<b>${esc(n)}</b><small>${GEAR[moveOf(n).q]}</small></button>`).join("")}</div><p class="note">おもに使う筋肉が近い順です。</p>` : ""}<button class="btn" type="button" data-gx="swapall:${i}">ほかの種目から選ぶ</button></div>`;
  if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; figs();
}
function gxSwap(i, n) {
  const d = draft(), e = d && d.x[i]; if (!e) return; const old = logs(), left = e.s.filter(s => !s[2]), done = e.s.filter(s => s[2]), u = unitOf(n) === unitOf(e.n), mk = s => ["", "", 0, newKind(kindOf(s[3]), lastOf(n, old))];
  const o = { n, hi: u ? e.hi : 0, rest: e.rest, s: (left.length ? left : [["", "", 0, 0]]).map(mk) }; let k = i; if (done.length) { e.s = done; d.x.splice(++k, 0, o); } else d.x[i] = o;
  saveDraft(d); at = [k, 0]; stopTimer(); if (sheet.open) sheet.close(); redoLog(0);
}
// 計画（BIG3）で決まっている種目は、変えると計画が進まなくなるので出さない
const gxSwapBtn = (e, i) => e.note || !e.s.some(s => !s[2]) ? "" : `<button class="link" type="button" data-gx="sw:${i}">似た種目に変える</button>`;

// ===== 回数ごとの自己ベスト =====
function gxReps(n, xs) {
  if (unitOf(n) !== "回") return []; const all = xs.flatMap(l => (l.x || []).filter(e => e[0] === n).flatMap(e => real(e[1]).filter(s => s[0] > 0).map(s => [s[0], s[1], l.d]))), out = [];
  [1, 3, 5, 8, 10, 12, 15].forEach(r => { const b = all.filter(s => s[1] >= r).sort((a, z) => z[0] - a[0] || z[1] - a[1] || a[2] - z[2])[0]; if (b) out.push([r, ...b]); }); return out;
}
const gxRepHtml = (n, xs) => { const r = gxReps(n, xs); return r.length ? `<details class="term"><summary>回数ごとの自己ベスト</summary><table class="btable"><tbody>${r.map(([k, w, c, d]) => `<tr><th scope="row">${k}回以上できた重さ</th><td><b>${w}kg</b>×${c}</td><td>${dstr(d).split("（")[0]}</td></tr>`).join("")}</tbody></table></details>` : ""; };

// ===== 週の目標とバッジ（#badge） =====
const GXG = "muscle-paper-wgoal", gxGoal = () => { const n = load(GXG, 0); return Number.isInteger(n) && within(n, 1, 7) ? n : 0; };
const gxDays = () => new Set([...logs().filter(isWork), ...hyLogs()].map(l => l.d));
// 週に n 日以上うごいた週が、いくつ続いているか（今週は、届いたら数える）と、これまでの最長
function gxRun(days, n) {
  const c = new Map(); days.forEach(d => { const w = monOf(d); c.set(w, (c.get(w) || 0) + 1); }); const ok = w => (c.get(w) || 0) >= n, mon = monOf(today()); let now = ok(mon) ? 1 : 0, w = mon - 7; while (ok(w)) { now++; w -= 7; }
  let best = 0, run = 0, was = 0; [...c.keys()].filter(ok).sort((a, b) => a - b).forEach(k => { run = k - was === 7 ? run + 1 : 1; was = k; best = Math.max(best, run); }); return { wk: c.get(mon) || 0, now, best };
}
function gxGoalLine() {
  const g = gxGoal(); if (!g) return `<p style="margin:8px 0"><a class="link" href="#badge">週の目標を決める・バッジを見る</a></p>`; const r = gxRun(gxDays(), g);
  return `<div class="gxgoal"><span aria-hidden="true">${Array.from({ length: g }, (_, i) => `<i${i < r.wk ? ' class="on"' : ""}></i>`).join("")}</span><p>${r.wk >= g ? `<b>今週の目標（${g}日）に届きました！</b>` : `週${g}日の目標まで、<b>あと${g - r.wk}日</b>`}${r.now > 1 ? `　${r.now}週続いています` : ""}</p><a class="link" href="#badge">目標とバッジ</a></div>`;
}
const gxTop = (n, xs) => xs.reduce((a, l) => Math.max(a, ...(l.x || []).filter(e => e[0] === n).flatMap(e => real(e[1]).filter(s => s[1] > 0).map(s => s[0])), 0), 0);
function gxBadges() {
  const xs = logs(), days = gxDays(), B = (k, t, v, u, st, f = yen) => ({ k, t, v, u, st, f }), km = v => String(Math.round(v * 10) / 10);
  return [B("day", "うごいた日", days.size, "日", [1, 10, 30, 50, 100, 200, 365, 500, 1000]), B("run", "続いた週（最長）", gxRun(days, 1).best, "週", [2, 4, 8, 12, 26, 52, 104]), B("vol", "持ち上げた合計", xs.reduce((a, l) => a + rvVol(l), 0) / 1000, "トン", [1, 10, 50, 100, 300, 500, 1000, 3000], km),
    ...LIFTS.map(k => B(k, `${LIFT[k].n}の重さ`, gxTop(LIFT[k].n, xs), "kg", [40, 60, 80, 100, 120, 140, 160, 180, 200, 250], km)), B("swim", "泳いだ合計", xs.reduce((a, l) => a + (l.dist || 0), 0) / 1000, "km", [1, 5, 10, 25, 50, 100, 200, 500], km), B("hy", "HYROXの記録", hyLogs().length, "回", [1, 5, 10, 30, 50]), B("read", "読んだ研究", READ.size, "本", [10, 30, 50, 100, 300, 500])];
}
const gxGot = b => b.st.filter(s => b.v >= s);
function openBadge() {
  const g = gxGoal(), r = gxRun(gxDays(), g || 1), bs = gxBadges(), on = bs.filter(b => b.v > 0), off = bs.filter(b => !(b.v > 0)), got = bs.reduce((a, b) => a + gxGot(b).length, 0);
  const card = b => { const nx = b.st.find(s => b.v < s), pv = gxGot(b).pop() || 0; return `<div class="gxb"><div><b>${b.t}</b><span>${b.f(b.v)}${b.u}</span></div><p class="gxm">${b.st.slice(0, Math.max(5, gxGot(b).length + 1)).map(s => `<i class="${b.v >= s ? "on" : ""}">${yen(s)}<small>${b.u}</small></i>`).join("")}</p>${nx ? `<div class="prog" aria-hidden="true"><i style="width:${Math.max(2, (b.v - pv) / (nx - pv) * 100)}%"></i></div><p class="note">次の${yen(nx)}${b.u}まで、あと${b.f(Math.max(b.u === "トン" || b.u === "km" ? .1 : 0, nx - b.v))}${b.u}</p>` : `<p class="note">ぜんぶ集めました！</p>`}</div>`; };
  openPage("目標とバッジ", "記録をつけると、バッジが集まります。", `<div class="sec"><div class="play">${who(g ? r.wk >= g ? "今週の目標、達成だね！" : `今週は${r.wk}日。あと${g - r.wk}日！` : "週に何日うごく？")}<h2>${g ? `週${g}日が目標` : "週の目標を決める"}</h2><div class="btns" role="group" aria-label="週に何日うごくか">${[0, 1, 2, 3, 4, 5, 6, 7].map(n => `<button class="chip" type="button" data-gx="goal:${n}" aria-pressed="${g === n}">${n ? `${n}日` : "決めない"}</button>`).join("")}</div>${g ? `<p>${r.now ? `いま<b>${r.now}週</b>続いています。` : ""}${r.best ? `いちばん長く続いたのは${r.best}週です。` : "目標に届いた週から、数えはじめます。"}</p>` : ""}<p class="note">筋トレ・水泳・HYROXの記録がある日を数えます。体調が悪い週は、休んで大丈夫です。</p></div></div>
  <div class="sec"><h2>集めたバッジ ${got}個</h2>${on.length ? on.map(card).join("") + (got ? `<button class="btn main" type="button" data-gx="card:1" style="margin-top:14px">画像にする</button>` : "") : `<p class="empty">まだありません。1回記録すると、最初のバッジがもらえます。</p><a class="btn main" href="#log">記録する</a>`}${off.length && on.length ? `<details class="term"><summary>まだはじめていないもの<small>${off.length}つ</small></summary>${off.map(card).join("")}</details>` : ""}<p class="note" style="margin-top:12px">バッジの区切りは、続ける楽しみのためのものです。研究で決まった目標ではありません。無理に重くしないでください。</p></div>`, "badge", null, ["#more", "ぜんぶのメニューへ"]);
}

// ===== 体のサイズ：[[日, {場所: cm}],…] =====
const GXS = "muscle-paper-size", GXP = [["waist", "ウエスト"], ["chest", "胸囲"], ["hip", "ヒップ"], ["arm", "腕"], ["thigh", "太もも"], ["calf", "ふくらはぎ"]];
const gxCleanSizes = xs => { const m = new Map(); (Array.isArray(xs) ? xs : []).forEach(x => { if (!Array.isArray(x) || !Number.isInteger(x[0]) || !within(x[0], 18000, 40000) || !x[1] || typeof x[1] !== "object") return; const o = {}; GXP.forEach(([k]) => { const v = Math.round(+x[1][k] * 10) / 10; if (within(v, 10, 250)) o[k] = v; }); if (Object.keys(o).length) m.set(x[0], o); }); return [...m].sort((a, b) => a[0] - b[0]).slice(-600); };
const gxSizes = () => gxCleanSizes(load(GXS, []));
let gxDay = 0, gxAt = "", gxMsg = "";
const gxLastOf = (xs, k) => { for (let i = xs.length - 1; i >= 0; i--) if (xs[i][1][k]) return xs[i][1][k]; return ""; };
function openShape() { gxDay = 0; gxMsg = ""; openPage("体のサイズと写真", "体重だけでは見えない変化を残します。", `<div id="gxShape"></div><div id="gxPhotos"></div>`, "shape", null, ["#body", "体のグラフへ"]); gxShapeDraw(); gxPhotoDraw(); }
function gxShapeDraw() {
  const b = $("gxShape"); if (!b) return; const xs = gxSizes(), t = today(), d = gxDay || t, mine = (xs.find(x => x[0] === d) || [0, {}])[1], has = GXP.filter(([k]) => xs.some(x => x[1][k])); if (!has.some(p => p[0] === gxAt)) gxAt = (has[0] || [""])[0];
  const pts = xs.filter(x => x[1][gxAt]).map(x => [x[0], x[1][gxAt]]), nm = (GXP.find(p => p[0] === gxAt) || [])[1], diff = v => (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(Math.round(v * 10) / 10) + "cm";
  b.innerHTML = `<div class="sec"><form class="play" id="gxForm"><h2>${d === t ? "今日のサイズ" : `${dstr(d)}のサイズ`}</h2><p class="note">測ったところだけで大丈夫です（cm）。</p><div class="fields two">${GXP.map(([k, l]) => inF("gxs-" + k, l, mine[k] || "", gxLastOf(xs, k) || "")).join("")}</div><div class="btns"><button class="btn main" type="submit">残す</button><label class="datebtn">日を変える<input type="date" id="gxDate" value="${isoOf(d)}" max="${isoOf(t)}"></label>${Object.keys(mine).length ? `<button class="link" type="button" data-gx="sdel:${d}">この日のサイズを消す</button>` : ""}</div><p id="gxOut" aria-live="polite">${gxMsg}</p><p class="note">同じ時間に、力を入れずに、同じ場所で測ると、くらべやすくなります。</p></form></div>
  ${has.length ? `<div class="sec"><h2>変化</h2><div class="btns" role="group" aria-label="見る場所">${has.map(([k, l]) => `<button class="chip" type="button" data-gx="at:${k}" aria-pressed="${gxAt === k}">${l}</button>`).join("")}</div>${lineChart({ id: "gxs", t: nm, unit: "cm", dec: 1, from: Math.min(pts[0][0], t - 6), to: t, ser: [{ n: nm, c: 1, pts }] })}${pts.length > 1 ? `<p>はじめ（${dstr(pts[0][0]).split("（")[0]}）から <b>${diff(pts[pts.length - 1][1] - pts[0][1])}</b></p>` : ""}</div>` : ""}`;
}

// ===== 体の写真：小さくしてから、端末の中（IndexedDB）だけに残す =====
const GXMAX = 60, GXURL = new Map(), gxSel = { a: "", b: "" };
const gxIdbDel = async k => { const d = await openDb(); return new Promise((ok, ng) => { const t = d.transaction("kv", "readwrite"); t.objectStore("kv").delete(k); t.oncomplete = ok; t.onerror = t.onabort = () => ng(t.error); }); };
const gxPhotos = async () => { const a = await idbGet("photos"); return (Array.isArray(a) ? a : []).filter(p => p && /^[a-z0-9]{6,20}$/.test(p.id) && Number.isInteger(p.d)).sort((x, y) => x.d - y.d || (x.id < y.id ? -1 : 1)); };
async function gxUrl(id) { if (!GXURL.has(id)) { const b = await idbGet("photo:" + id); if (!b) return ""; GXURL.set(id, URL.createObjectURL(b instanceof Blob ? b : new Blob([b], { type: "image/jpeg" }))); } return GXURL.get(id); }
// 長い辺を1200にそろえる。撮った場所などの情報は、描き直すと残らない
function gxShrink(file) {
  return new Promise((ok, ng) => { const u = URL.createObjectURL(file), img = new Image(); img.onerror = () => { URL.revokeObjectURL(u); ng(Error("img")); }; img.onload = () => { const k = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k)); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => b ? b.arrayBuffer().then(ok, ng) : ng(Error("blob")), "image/jpeg", .85); }; img.src = u; });
}
async function gxPhotoDraw(msg = "") {
  const b = $("gxPhotos"); if (!b) return; let ps; try { ps = await gxPhotos(); } catch (e) { b.innerHTML = `<div class="sec"><h2>体の写真</h2><p>この画面では写真を残せません。プライベートモードを切ると使えることがあります。</p></div>`; return; }
  const ids = ps.map(p => p.id); if (!ids.includes(gxSel.a)) gxSel.a = ids[0] || ""; if (!ids.includes(gxSel.b)) gxSel.b = ids[ids.length - 1] || "";
  const url = Object.fromEntries(await Promise.all(ps.map(async p => [p.id, await gxUrl(p.id).catch(() => "")]))), kg = new Map(bodies()), A = ps.find(p => p.id === gxSel.a), B = ps.find(p => p.id === gxSel.b); if (!b.isConnected) return;
  const one = (p, l) => `<figure><img src="${url[p.id]}" alt="${dstr(p.d)}の体の写真"><figcaption>${l}　${isoOf(p.d).slice(2).replace(/-/g, "/")}${kg.has(p.d) ? `<small>${kg.get(p.d)}kg</small>` : ""}</figcaption></figure>`, opt = v => ps.map(p => `<option value="${p.id}"${p.id === v ? " selected" : ""}>${isoOf(p.d).slice(2).replace(/-/g, "/")}</option>`).join("");
  b.innerHTML = `<div class="sec"><h2>体の写真</h2><div class="why"><b>写真は、この端末の中だけに残ります</b><span>どこにも送りません。引き継ぎコードにも入らないので、なくしたくない写真は、スマホの写真アプリにも残してください。ブラウザのデータを消すと、いっしょに消えます。</span></div>
  ${ps.length > 1 ? `<div class="gxcmp">${one(A, "前")}${one(B, "後")}</div><div class="fields two"><label>前の写真<select data-gxsel="a">${opt(gxSel.a)}</select></label><label>後の写真<select data-gxsel="b">${opt(gxSel.b)}</select></label></div>` : ""}
  ${ps.length ? `<div class="gxth">${ps.slice().reverse().map(p => `<button type="button" data-gx="photo:${p.id}" aria-label="${dstr(p.d)}の写真を大きく見る"><img src="${url[p.id]}" alt="" loading="lazy"><small>${isoOf(p.d).slice(2).replace(/-/g, "/")}</small></button>`).join("")}</div>` : `<p>同じ場所・同じ向き・同じ明るさで撮ると、2枚ならべてくらべられます。</p>`}
  <div class="btns" style="margin-top:12px"><button class="btn main" type="button" data-gx="pick:1">写真を入れる</button><label class="datebtn">撮った日<input type="date" id="gxPd" value="${isoOf(today())}" max="${isoOf(today())}"></label></div><input type="file" hidden id="gxFile" accept="image/*"><p id="gxPout" aria-live="polite">${msg}</p></div>`;
}
let gxTook = 0;
async function gxPut(file, d) {
  const o = $("gxPout"); if (o) o.textContent = "入れています…"; let ps; try { ps = await gxPhotos(); } catch (e) { return gxPhotoDraw("写真を残せませんでした。"); }
  if (ps.length >= GXMAX) return gxPhotoDraw(`写真は${GXMAX}枚までです。使わないものを消してから入れてください。`); let buf; try { buf = await gxShrink(file); } catch (e) { return gxPhotoDraw("この写真は読み込めませんでした。別の写真を選んでください。"); }
  const id = newId(); try { await idbPut("photo:" + id, buf); await idbPut("photos", [...ps, { id, d }]); } catch (e) { return gxPhotoDraw("保存できませんでした。端末の空きを確かめてください。"); }
  gxSel.b = id; try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {} return gxPhotoDraw("入れました。");
}

// ===== 水分：[[日, ml],…] =====
const GXW = "muscle-paper-water", gxCleanWater = xs => { const m = new Map(); (Array.isArray(xs) ? xs : []).forEach(x => { if (Array.isArray(x) && Number.isInteger(x[0]) && within(x[0], 18000, 40000) && within(+x[1], 1, 15000)) m.set(x[0], Math.round(+x[1])); }); return [...m].sort((a, b) => a[0] - b[0]).slice(-400); };
const gxWater = () => gxCleanWater(load(GXW, []));
function gxWaterBox(d) {
  const xs = gxWater(), v = (xs.find(x => x[0] === d) || [0, 0])[1], wk = xs.filter(x => x[0] > d - 7 && x[0] <= d);
  return `<div class="play gxw" id="gxWater"><div class="gxwh"><b>水分</b><span>${yen(v)}<small>ml</small></span></div><div class="btns">${[["コップ", 200], ["ペットボトル", 500], ["少し", 100]].map(([l, n]) => `<button class="chip" type="button" data-gx="water:${d}:${n}">${l} ＋${n}</button>`).join("")}${v ? `<button class="chip" type="button" data-gx="water:${d}:-100">−100</button>` : ""}</div>${wk.length > 2 ? `<p class="note">記録した${wk.length}日の平均は${yen(wk.reduce((a, x) => a + x[1], 0) / wk.length)}mlです。</p>` : ""}${v ? `<p class="note">必要な量は、汗や食事や体格で変わるので、目標は出していません。</p>` : ""}</div>`;
}

// ===== 引き継ぎ：足りない分だけ入れる =====
const gxPack = () => ({ exn: gxNotes(), size: gxSizes(), water: gxWater().slice(-120), wgoal: gxGoal() });
function gxTake(r) {
  if (!r || typeof r !== "object") return ""; const a = gxNotes(), b = gxCleanNotes(r.exn), nn = Object.keys(b).filter(k => !(k in a)).length; if (nn) keep(GXN, { ...b, ...a });
  const s = gxSizes(), hs = new Set(s.map(x => x[0])), as = gxCleanSizes(r.size).filter(x => !hs.has(x[0])); if (as.length) keep(GXS, gxCleanSizes([...s, ...as]));
  const w = gxWater(), hw = new Set(w.map(x => x[0])), aw = gxCleanWater(r.water).filter(x => !hw.has(x[0])); if (aw.length) keep(GXW, gxCleanWater([...w, ...aw])); if (!gxGoal() && Number.isInteger(r.wgoal) && within(r.wgoal, 1, 7)) keep(GXG, r.wgoal);
  return `${nn ? `、種目のメモが${nn}つ` : ""}${as.length ? `、体のサイズが${as.length}日分` : ""}${aw.length ? `、水分が${aw.length}日分` : ""}`;
}

// ===== 押したとき =====
document.addEventListener("click", async e => {
  const b = e.target.closest && e.target.closest("button[data-gx]"); if (!b) return; const i = b.dataset.gx.indexOf(":"), k = b.dataset.gx.slice(0, i), v = b.dataset.gx.slice(i + 1);
  const again = q => { const n = [...document.querySelectorAll("[data-gx]")].find(x => x.dataset.gx === (q || b.dataset.gx)); if (n) n.focus({ preventScroll: true }); };
  if (k === "note") { const box = b.closest(".gxnote"); box.innerHTML = `<form class="bodyform gxform"><label>「${esc(v)}」のメモ<input maxlength="80" autocomplete="off" value="${esc(gxNotes()[v] || "")}" placeholder="例：シート4・背もたれ2"></label><button class="btn main" type="submit">残す</button></form>`; box.querySelector("input").focus(); }
  else if (k === "edit") { const l = logs().find(x => x.id === v); if (!l || l.k !== "g") return; if (draft() && !b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "とちゅうの記録を消して、こちらを直す"; return; } gxEdit(l); }
  else if (k === "sw") gxSwapSheet(+v);
  else if (k === "swap") { const j = v.indexOf(":"); gxSwap(+v.slice(0, j), v.slice(j + 1)); }
  else if (k === "swapall") { const d = draft(), x = d && d.x[+v]; if (!x) return; sheet.close(); pickMoves(ns => { gxSwap(+v, ns[0]); if (ns.length > 1) { const was = at; addToDraft(ns.slice(1)); at = was; redoLog(0); } }, partOf(x.n)); }
  else if (k === "goal") { keep(GXG, +v); const y = scrollY; openBadge(); scrollTo(0, y); again(); }
  else if (k === "card") { const bs = gxBadges().filter(x => gxGot(x).length); rvCard({ name: "バッジの画像", head: "集めたバッジ", big: `${bs.reduce((a, x) => a + gxGot(x).length, 0)}個`, kpis: [], rows: bs.map(x => [x.t, `${yen(gxGot(x).pop())}${x.u} 達成`]) }); }
  else if (k === "at") { gxAt = v; gxShapeDraw(); again(); }
  else if (k === "sdel") { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "本当に消す"; return; } gxMsg = keep(GXS, gxSizes().filter(x => x[0] !== +v)) ? "消しました。" : NOSAVE; gxShapeDraw(); }
  else if (k === "pick") { gxTook = dayOf($("gxPd").value) || today(); $("gxFile").click(); }
  else if (k === "photo") { const p = (await gxPhotos()).find(x => x.id === v), u = p && await gxUrl(v); if (!u) return; sheet.innerHTML = `<div class="sheet"><header><b>${dstr(p.d)}の写真</b><button class="x" type="button" data-close="1" aria-label="閉じる">×</button></header><img class="gxbig" src="${u}" alt="${dstr(p.d)}の体の写真"><button class="btn" type="button" data-gx="pdel:${v}">この写真を消す</button></div>`; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
  else if (k === "pdel") { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "本当に消す（元に戻せません）"; return; } let m = "消しました。"; try { await idbPut("photos", (await gxPhotos()).filter(p => p.id !== v)); await gxIdbDel("photo:" + v); if (GXURL.has(v)) { URL.revokeObjectURL(GXURL.get(v)); GXURL.delete(v); } } catch (x) { m = "消せませんでした。もう一度ためしてください。"; } sheet.close(); gxPhotoDraw(m); }
  else if (k === "water") { const [d, n] = v.split(":").map(Number), xs = gxWater(), was = (xs.find(x => x[0] === d) || [0, 0])[1], now = Math.min(15000, Math.max(0, was + n)), ok = keep(GXW, gxCleanWater([...xs.filter(x => x[0] !== d), [d, now]])); if (ok) { $("gxWater").outerHTML = gxWaterBox(d); again(); } }
});
document.addEventListener("submit", e => {
  if (e.target.classList.contains("gxform")) { e.preventDefault(); const box = e.target.closest(".gxnote"), n = box.dataset.gxn, a = gxNotes(), t = e.target.querySelector("input").value.trim(); if (t) a[n] = t; else delete a[n]; if (keep(GXN, a)) gxNoteAll(n, gxNoteBox(n)); }
  else if (e.target.id === "gxForm") {
    e.preventDefault(); const o = {}; let bad = ""; GXP.forEach(([k, l]) => { const s = $("gxs-" + k).value.trim(); if (!s) return; const v = num(s); if (within(v, 10, 250)) o[k] = v; else bad = l; }); if (bad) { $("gxOut").textContent = `${bad}は、10〜250の数字で入れてください。`; return; } if (!Object.keys(o).length) { $("gxOut").textContent = "1つでも数字を入れてください。"; return; }
    const d = gxDay || today(); gxMsg = keep(GXS, gxCleanSizes([...gxSizes().filter(x => x[0] !== d), [d, o]])) ? "残しました。" : NOSAVE; gxShapeDraw();
  }
});
document.addEventListener("change", e => {
  const t = e.target, D = t.dataset || {}, day = () => { const d = dayOf(t.value); return within(d, 18000, today()) ? d : 0; };
  if (D.gxd) { const d = draft(), x = day(); if (!d) return; if (!x) { t.value = isoOf(d.d || today()); return; } if (x === today() && !d.ed) delete d.d; else d.d = x; saveDraft(d); if (gxPast(d)) stopTimer(); redoLog(); }
  else if (D.gxsd) { const x = day(), xs = logs(), l = xs.find(q => q.id === D.gxsd); if (!l || !x) return; l.d = x; if (!saveLogs(xs)) return; if (view === "log") redoLog(); else if ($("swBox")) { const y = scrollY; swDraw(); scrollTo(0, y); } }
  else if (t.id === "gxDate") { gxDay = day() === today() ? 0 : day(); gxMsg = ""; gxShapeDraw(); }
  else if (D.gxsel) { gxSel[D.gxsel] = t.value; gxPhotoDraw(); }
  else if (t.id === "gxFile") { const f = t.files[0]; t.value = ""; if (f) gxPut(f, gxTook || today()); }
});
