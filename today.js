// 次の部位の決め方・1セットずつの画面・カレンダー・体重。log.js の部品を使う

// ===== 今日のトレ：記録を見て、次にやることを1つだけ出す =====
const BIG3 = ["chest", "back", "legs"], REST_OK = 2;
const isFull = l => l.k === "g" && /^全身/.test(l.n);
// 部位ごとに、最後にやった日
function lastDays(xs) { const m = {}; xs.forEach(l => { if (l.k === "g") l.x.forEach(e => { const k = partOf(e[0]); if (k) m[k] = Math.max(m[k] || 0, l.d); }); }); return m; }
// 次の部位：胸・背中・脚と、60日以内にやった部位の中で、いちばん間があいたもの
function nextPart(xs) {
  const g = xs.filter(l => l.k === "g"), last = g[g.length - 1], t = today(); if (!last) return null;
  if (isFull(last)) return { k: "full", gap: t - last.d };
  const m = lastDays(xs), ks = [...BIG3, ...Object.keys(m).filter(k => PARTS[k] && !BIG3.includes(k) && k !== "abs" && t - m[k] <= 60)];
  return ks.map((k, i) => ({ k, i, gap: m[k] ? t - m[k] : 999 })).sort((a, b) => b.gap - a.gap || a.i - b.i)[0];
}
const doneSets = d => d.x.reduce((a, e) => a + e.s.filter(s => s[2]).length, 0), allSets = d => d.x.reduce((a, e) => a + e.s.length, 0);
// 今日やること（drawToday・nowCard）は plan.js

// ===== 1セットずつの画面 =====
// building：自分で種目を選んでいる間は、一覧のままにする
let at = null, wake = null, wakeWait = false, building = false;
const oneByOne = d => d.x.length > 0 && !d.ed && !building && load("muscle-paper-logview", "one") !== "list";
const openSet = (d, from = 0) => { const ready=waitLift70.next(d,from);if(ready)return ready; for (let q = 0; q < d.x.length; q++) { const i = (from + q) % d.x.length, j = d.x[i].s.findIndex(s => !s[2]); if (j >= 0) return [i, j]; } return null; };
// 最初に入れておく数字：入力した分 → 今日の前のセット → 前回の同じセット
function preset(e, j, xs) {
  const s = e.s[j], l = lastOf(e.n, xs), p = sameSet(l, j, kindOf(s[3])), q = beforeSet(e, j), b = q && q[2] ? q : null;
  const v = (k, xs) => { for (const x of xs) if (x !== undefined && x !== null && nf(x) > 0) return String(nf(x)); return ""; };
  return [String(s[0]).trim() || v(0, [b && b[0], p && p[0]]), String(s[1]).trim() || v(1, [p && p[1], b && b[1], !l && kindOf(s[3]) !== "u" && e.hi])];
}
function focusCard(d, xs) {
  if (!at || !d.x[at[0]] || !d.x[at[0]].s[at[1]]) at = openSet(d);
  const n = doneSets(d), all = allSets(d), foot = `<p class="why on" id="logErr"${failed ? "" : " hidden"}><b>保存できませんでした</b><span>端末の空きが足りないか、プライベートモードです。画面を閉じる前に、記録をコピーしてください。</span></p>
  <div class="exgo">${d.x.map((e, i) => `<button class="chip" type="button" data-fgo="${i}" aria-pressed="${!!at && at[0] === i}">${esc(e.n)}<small>${e.s.filter(s => s[2]).length}/${e.s.length}</small></button>`).join("")}<button class="chip tool" type="button" data-lpick="1">＋ 種目を入れる</button></div>
  <p class="note" style="margin-top:8px">台が空いていないときは、ほかの種目を押すと先にできます。</p>${gxPast(d) ? "" : tyRest()}${gxDate(d)}
  <div class="btns" style="margin-top:14px"><button class="btn${at ? "" : " main"}" type="button" data-lend="1">終わって保存する</button><button class="btn" type="button" data-fview="list">一覧で見る</button><button class="btn" type="button" data-ldrop="1">やめる</button></div><p id="logOut" aria-live="polite"></p>`;
  const head = `<div class="fhead"><b>${esc(d.n)}</b><span>${tyClock(d)}${n}/${all}セット</span></div><div class="prog" aria-hidden="true"><i style="width:${all ? n / all * 100 : 0}%"></i></div>`;
  if (!at) return `<div class="sec focus">${head}<div class="play fcard">${who("ぜんぶできた！")}<h2>おつかれさま！</h2><p>「終わって保存する」を押すと、記録に残ります。</p><button class="link" type="button" data-fback="1">さいごのセットを直す</button></div>${foot}</div>`;
  const [i, j] = at, e = d.x[i], u = unitOf(e.n), l = lastOf(e.n, xs), v = preset(e, j, xs);
  const step = (k, lbl, unit, by, mode, ph) => `<div class="stepper"><button class="btn" type="button" data-fstep="${k}:-${by}" aria-label="${lbl}をへらす">−</button><label><input id="fv${k}" inputmode="${mode}" autocomplete="off" data-lv="${i}:${j}:${k}" value="${esc(v[k])}" placeholder="${ph}" aria-label="${lbl}"><span>${unit}</span></label><button class="btn" type="button" data-fstep="${k}:${by}" aria-label="${lbl}をふやす">＋</button></div>`;
  return `<div class="sec focus">${head}<div class="play fcard"><div class="fpic">${picBtn(e.n)}<div><h2>${esc(e.n)}</h2><p class="note">${j + 1}セット目（全部で${e.s.length}）${e.hi ? `・${e.hi}回できたら重くする` : ""}</p>${l ? `<p class="note">前回 ${dstr(l.d)}　${esc(setText(l.s, e.n))}</p>` : ""}</div></div>${e.note ? `<p class="plannote">${esc(e.note)}</p>` : ""}${gxNoteBox(e.n)}
  ${u === "分" ? `<input type="hidden" id="fv0" value="">` : step(0, "重さ", "kg", 2.5, "decimal", "なし")}${step(1, u === "回" ? "回数" : "時間", u, u === "秒" ? 5 : 1, "numeric", "0")}${micBtn("fvset", u === "回" ? "「80キロ8回」と声で入れる" : "声で入れる")}${micMsg("fvset")}${kindOf(e.s[j][3]) || xopen === `${i}:${j}` ? kindBox(e, i, j, xs) : ""}<button class="btn main fok" type="button" data-fok="${i}:${j}">できた</button>
  <div class="btns fsub">${n ? `<button class="link" type="button" data-fback="1">ひとつ前を直す</button>` : ""}${kindOf(e.s[j][3]) ? "" : `<button class="link" type="button" data-xopen="${i}:${j}">ドロップ・フォーストなど</button>`}<button class="link" type="button" data-ladd="${i}">1セット増やす</button>${e.s.length > 1 ? `<button class="link" type="button" data-fskip="${i}:${j}">このセットをやめる</button>` : ""}${gxSwapBtn(e, i)}${tyWarmBtn(e, i)}</div></div>${foot}</div>`;
}
// トレ中は画面を消さない（対応している端末だけ）
async function stayOn() {
  const on = view === "log" && LT === "log" && !!draft() && !document.hidden;
  try {
    if (on && !wake && !wakeWait && navigator.wakeLock) { wakeWait = true; const w = await navigator.wakeLock.request("screen"); wake = w; w.addEventListener("release", () => { if (wake === w) wake = null; }); wakeWait = false; if (!(view === "log" && draft())) { wake = null; w.release(); } }
    else if (!on && wake) { const w = wake; wake = null; await w.release(); }
  } catch (e) { wakeWait = false; }
}
document.addEventListener("visibilitychange", stayOn);

// ===== カレンダー =====
let calM = null, calD = 0;
const ymOf = d => { const t = new Date(d * 864e5); return [t.getUTCFullYear(), t.getUTCMonth()]; };
const logItem = l => `<details class="term"><summary>${dstr(l.d)}　${esc(l.n)}<small>${l.k === "s" ? (l.tm && !l.dist ? "タイム" : l.sf && !l.dist ? "かく回数" : `${yen(l.dist || 0)}m`) : `${l.x.reduce((a, e) => a + real(e[1]).length, 0)}セット`}${l.t ? `・${l.t}分` : ""}</small></summary>${l.k === "g" ? l.x.map(e => `<p><b>${esc(e[0])}</b>　${esc(setText(e[1], e[0]))}</p>`).join("") : l.best ? `<p>${esc(l.best)}</p>` : ""}${l.m ? `<p>メモ：${esc(l.m)}</p>` : ""}<div class="btns">${l.k === "g" ? `<button class="link" type="button" data-lagain="${esc(l.id)}">同じ内容で始める</button><button class="link" type="button" data-yfrom="${esc(l.id)}">マイセットにする</button>` : ""}${gxLogBtn(l)}${rvLogBtn(l)}<button class="link" type="button" data-ldel="${esc(l.id)}">この記録を消す</button></div></details>`;
function calendar(xs) {
  if (!calM) calM = ymOf(today()); const [y, m] = calM, first = Date.UTC(y, m, 1) / 864e5, days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), pad = (first + 3) % 7, by = new Map(), t = today(), now = ymOf(t), old = ymOf(xs[0].d);
  xs.forEach(l => { if (l.d >= first && l.d < first + days) by.set(l.d, [...(by.get(l.d) || []), l]); });
  const eaten = new Map(); foods().forEach(x => { if (x[1] >= first && x[1] < first + days) eaten.set(x[1], [...(eaten.get(x[1]) || []), x]); }); const kgs = new Map(bodies().filter(x => x[0] >= first && x[0] < first + days)), vit = new Map(vitals().filter(x => x[0] >= first && x[0] < first + days).map(x => [x[0], x]));
  const cells = Array.from({ length: days }, (_, i) => { const d = first + i, ls = by.get(d); if (!ls && (eaten.has(d) || kgs.has(d) || vit.has(d))) return `<button type="button" class="e${d === t ? " now" : ""}" data-kday="${d}" aria-pressed="${d === calD}" aria-label="${m + 1}月${i + 1}日 食事や体の記録">${i + 1}</button>`; return ls ? `<button type="button" class="${ls.some(l => l.k === "g") ? "g" : ""}${ls.some(l => l.k === "s") ? " s" : ""}${d === t ? " now" : ""}" data-kday="${d}" aria-pressed="${d === calD}" aria-label="${m + 1}月${i + 1}日 ${ls.map(l => esc(l.n)).join("と")}">${i + 1}</button>` : `<span${d === t ? ' class="now"' : ""}>${i + 1}</span>`; }).join("");
  const sel = by.get(calD), had = eaten.get(calD), sum = had && sumOf(had), vv = vit.get(calD), dayline = [sum && `<b>${yen(sum[0])}kcal</b>（P${Math.round(sum[1])} F${Math.round(sum[2])} C${Math.round(sum[3])}g）`, kgs.has(calD) && `体重 <b>${kgs.get(calD)}kg</b>`, vv && vv[1] && `体脂肪率 <b>${vv[1]}%</b>`, vv && vv[2] && `血圧 <b>${vv[2]}/${vv[3]}</b>`].filter(Boolean);
  return `<div class="sec" id="calBox"><div class="calhead"><button class="btn" type="button" data-kmove="-1" aria-label="前の月"${y * 12 + m <= old[0] * 12 + old[1] ? " disabled" : ""}>‹</button><h2>${y}年${m + 1}月</h2><button class="btn" type="button" data-kmove="1" aria-label="次の月"${y * 12 + m >= now[0] * 12 + now[1] ? " disabled" : ""}>›</button></div>
  <div class="cal">${[..."月火水木金土日"].map(w => `<b>${w}</b>`).join("")}${"<span></span>".repeat(pad)}${cells}</div><p class="note" style="margin-top:8px">この月は${by.size}日トレーニングしました。</p><p class="note calkey"><i class="g"></i>筋トレ<i class="s"></i>水泳<i class="e"></i>食事・体だけ　日付を押すと中身が見えます</p>${dayline.length ? `<p class="dayline">${dstr(calD)}　${dayline.join("・")}</p>` : ""}${sel ? sel.map(l => logItem(l).replace("<details", "<details open")).join("") : ""}</div>`;
}

// ===== 体重（1日1つ、週の平均で見る） =====
const BK = "muscle-paper-body";
const cleanBody = xs => { const m = new Map(); (Array.isArray(xs) ? xs : []).forEach(x => { if (Array.isArray(x) && Number.isInteger(x[0]) && within(x[0], 18000, 40000) && within(+x[1], 20, 300)) m.set(x[0], Math.round(x[1] * 10) / 10); }); return [...m].sort((a, b) => a[0] - b[0]).slice(-1500); };
const bodies = () => cleanBody(load(BK, []));
function addBodies(xs) { const old = bodies(), has = new Set(old.map(x => x[0])), add = cleanBody(xs).filter(x => !has.has(x[0])); return add.length && keep(BK, cleanBody([...old, ...add])) ? add.length : 0; }
function bodyBox(open) {
  const xs = bodies(), t = today(), mine = xs.find(x => x[0] === t), wk = new Map(); xs.forEach(([d, w]) => { const k = monOf(d); wk.set(k, [...(wk.get(k) || []), w]); });
  const rows = [...wk].slice(-8).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length, v.length]);
  return `<details class="term" id="bodyBox"${open ? " open" : ""}><summary>体重<small>${xs.length ? `${xs[xs.length - 1][1]}kg（${dstr(xs[xs.length - 1][0]).split("（")[0]}）` : "残したい人だけ"}</small></summary>
  <form id="bodyForm" class="bodyform"><label for="bodyIn">今日の体重（kg）<input id="bodyIn" inputmode="decimal" autocomplete="off" value="${mine ? mine[1] : ""}" placeholder="${xs.length ? xs[xs.length - 1][1] : "60.0"}"></label><button class="btn main" type="submit">${mine ? "直す" : "残す"}</button></form><p id="bodyOut" aria-live="polite"></p>
  ${rows.length ? `<table class="btable"><caption>週の平均</caption><tbody>${rows.map(([k, a, n], i) => { const p = i ? Math.round((a - rows[i - 1][1]) * 10) / 10 : 0; return `<tr><th scope="row">${dstr(k).split("（")[0]}〜</th><td><b>${a.toFixed(1)}kg</b></td><td>${i ? (p > 0 ? "+" : p < 0 ? "−" : "±") + Math.abs(p).toFixed(1) : ""}</td><td>${n}日分</td></tr>`; }).reverse().join("")}</tbody></table>` : `<p class="note">1日ごとの上下に振り回されないように、週の平均で見せます。</p>`}${mine ? `<button class="link" type="button" data-bdel="1">今日の体重を消す</button>` : ""}</details>`;
}

// ===== ボタン =====
const redoLog = y => { const s = scrollY; drawLog(); scrollTo(0, y === undefined ? s : y); };
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (D.fstep) { const [k, by] = D.fstep.split(":"), i = $("fv" + k), v = Math.min(999, Math.max(0, Math.round((nf(i.value) + +by) * 100) / 100)); i.value = v || ""; i.dispatchEvent(new Event("input", { bubbles: true })); }
  else if (D.fok) {
    const d = draft(); if (!d) return drawLog(); const [i, j] = D.fok.split(":").map(Number), r = Math.round(nf($("fv1").value)); if (!(r > 0)) { $("fv1").focus(); $("logOut").textContent = "数字を入れてください。"; return; }
    const x = d.x[i].s[j][3] || 0, err=rowCheck34([$("fv0").value,$("fv1").value,0,x],unitOf(d.x[i].n));
    if(err){$("logOut").textContent=err;$("logOut").scrollIntoView({block:"center"});return;}
    d.x[i].s[j] = [$("fv0").value.trim(), String(r), 0, x]; if (!fillKind(d.x[i], j, gxOld(d,logs()))) { needDrop(d, i, j); return; } d.x[i].s[j][2] = 1; xopen = ""; saveDraft(d); at = openSet(d, i); rest41.after(d,i,j,at); redoLog();
  }
  else if (D.fback) { const d = draft(); if (!d) return; let p = null; const cur = at ? at[0] : d.x.length - 1; for (let q = 0; q < d.x.length && !p; q++) { const i = (cur - q + d.x.length) % d.x.length; for (let j = d.x[i].s.length - 1; j >= 0; j--) if (d.x[i].s[j][2]) { p = [i, j]; break; } } if (p) { d.x[p[0]].s[p[1]][2] = 0; saveDraft(d); at = p; if(!failed)rest41.undo(d,p[0],p[1]); redoLog(); } }
  else if (D.fgo) { const d = draft(); if (!d) return; const i = +D.fgo, j = d.x[i].s.findIndex(s => !s[2]); if (j < 0) { $("logOut").textContent = "この種目は、もう全部できています。"; return; } at = [i, j]; redoLog(0); }
  else if (D.fskip) { const d = draft(); if (!d) return; const [i, j] = D.fskip.split(":").map(Number); if(occupied34(d.x[i].s[j])&&!D.sure){D.sure="1";b.textContent="このセットの入力も消す";return;} d.x[i].s.splice(j, 1); saveDraft(d); at = openSet(d, i); if (!at) stopTimer(); redoLog(); }
  else if (D.fview) { keep("muscle-paper-logview", D.fview); building = false; at = null; redoLog(0); }
  else if (D.kmove) { const n = calM[0] * 12 + calM[1] + +D.kmove; calM = [Math.floor(n / 12), n % 12]; calD = 0; $("calBox").outerHTML = calendar(logs()); }
  else if (D.kday) { calD = calD === +D.kday ? 0 : +D.kday; $("calBox").outerHTML = calendar(logs()); }
  else if (D.bdel) { keep(BK, bodies().filter(x => x[0] !== today())); $("bodyBox").outerHTML = bodyBox(true); }
});
document.addEventListener("submit", e => {
  if (e.target.id !== "bodyForm") return; e.preventDefault(); const w = Math.round(num($("bodyIn").value) * 10) / 10;
  if (!within(w, 20, 300)) { $("bodyOut").textContent = "20〜300の数字で入れてください。"; return; }
  const ok = keep(BK, cleanBody([...bodies().filter(x => x[0] !== today()), [today(), w]])); if (ok) $("bodyBox").outerHTML = bodyBox(true); $("bodyOut").textContent = ok ? "残しました。" : "保存できませんでした。端末の空きか、プライベートモードを確かめてください。";
});
