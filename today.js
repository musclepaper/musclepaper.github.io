// 今日のトレ（ホーム）・1セットずつの画面・カレンダー・体重。log.js の部品を使う

// ===== 今日のトレ：記録を見て、次にやることを1つだけ出す =====
const BIG3 = ["chest", "back", "legs"], REST_OK = 2;
const isFull = l => l.k === "g" && /^全身/.test(l.n);
// 部位ごとに、最後にやった日
function lastDays(xs) { const m = {}; xs.forEach(l => { if (l.k === "g") l.x.forEach(e => { const k = partOf(e[0]); if (k) m[k] = Math.max(m[k] || 0, l.d); }); }); return m; }
// 次の部位：胸・背中・脚と、60日以内にやった部位の中で、いちばん間があいたもの
function nextPart(xs) {
  const g = xs.filter(l => l.k === "g"), last = g[g.length - 1], t = today(); if (!last) return null;
  if (isFull(last)) return { k: "full", gap: t - last.d };
  const m = lastDays(xs), ks = [...BIG3, ...Object.keys(m).filter(k => !BIG3.includes(k) && k !== "abs" && t - m[k] <= 60)];
  return ks.map((k, i) => ({ k, i, gap: m[k] ? t - m[k] : 999 })).sort((a, b) => b.gap - a.gap || a.i - b.i)[0];
}
const doneSets = d => d.x.reduce((a, e) => a + e.s.filter(s => s[2]).length, 0), allSets = d => d.x.reduce((a, e) => a + e.s.length, 0);
function weekDots(xs) {
  const t = today(), mon = monOf(t), has = new Set(xs.map(l => l.d));
  return `<div class="wdots" role="img" aria-label="今週は${xs.filter(l => l.d >= mon).length}回記録しました">${[..."月火水木金土日"].map((w, i) => `<span class="${has.has(mon + i) ? "on" : ""}${mon + i === t ? " now" : ""}">${w}</span>`).join("")}</div>`;
}
function drawToday() {
  const d = draft(), xs = logs(), t = today(), box = h => { $("today").innerHTML = `<div class="play todaybox">${h}</div>`; };
  if (d) return box(`<small class="note">とちゅうの記録があります</small><h2>${esc(d.n)}</h2><p>${allSets(d)}セット中 ${doneSets(d)}セットできました。</p><a class="btn main" href="#log">続きから</a>`);
  if (!xs.length) return box(`<h2>今日のトレを決める</h2><p>部位と時間を選ぶだけで、種目・回数・休憩まで決まります。記録もそのまま残せます。</p><div class="btns"><a class="btn main" href="#menu">メニューを作る</a><a class="btn" href="#coach">4週間の計画</a></div>`);
  if (xs.some(l => l.d === t)) return box(`${weekDots(xs)}<h2>今日はおつかれさま！</h2><p>${xs.filter(l => l.d === t).map(l => esc(l.n)).join("・")}を記録しました。</p><div class="btns"><a class="btn" href="#log">記録を見る</a><a class="btn" href="#calc-sleep">寝る時刻を計算</a></div>`);
  const n = nextPart(xs);
  if (!n) return box(`${weekDots(xs)}<h2>今日の練習を残す</h2><div class="btns"><a class="btn main" href="#log">記録する</a><a class="btn" href="#menu">筋トレのメニュー</a></div>`);
  const name = PARTS[n.k].n, m = { ...MNEED, ...load("muscle-paper-menu", {}), part: n.k }, key = readMenu(menuKey(m)) ? menuKey(m) : menuKey({ ...MNEED, part: n.k });
  const same = xs.filter(l => l.k === "g" && (n.k === "full" ? isFull(l) : l.x.some(e => partOf(e[0]) === n.k) && partOf(l.x[0][0]) === n.k)).pop(), rest = n.gap < REST_OK;
  box(`${weekDots(xs)}<h2>${rest ? "今日は休む日でもOK" : `次は${name}がおすすめ`}</h2><p>${rest ? "どの部位も、前回から1日以内です。やるなら、疲れの少ない部位にしましょう。" : n.gap === 999 ? `${name}の記録がまだないので選びました。` : `${name}は前回から${n.gap}日あいています。`}</p>
  <div class="btns">${same ? `<button class="btn${rest ? "" : " main"}" type="button" data-lagain="${esc(same.id)}">前回の${name}で始める</button>` : ""}<button class="btn${same || rest ? "" : " main"}" type="button" data-mstart="${key}">${same ? "新しいメニューで" : `${name}トレを始める`}</button><a class="btn" href="#menu">ほかの部位</a></div>`);
}

// ===== 1セットずつの画面 =====
// building：自分で種目を選んでいる間は、一覧のままにする
let at = null, wake = null, wakeWait = false, building = false;
const oneByOne = d => d.x.length > 0 && !building && load("muscle-paper-logview", "one") !== "list";
const openSet = (d, from = 0) => { for (let q = 0; q < d.x.length; q++) { const i = (from + q) % d.x.length, j = d.x[i].s.findIndex(s => !s[2]); if (j >= 0) return [i, j]; } return null; };
// 最初に入れておく数字：入力した分 → 今日の前のセット → 前回の同じセット
function preset(e, j, xs) {
  const s = e.s[j], l = lastOf(e.n, xs), p = l ? l.s[j] || l.s[l.s.length - 1] : null, b = j && e.s[j - 1][2] ? e.s[j - 1] : null;
  const v = (k, xs) => { for (const x of xs) if (x !== undefined && x !== null && nf(x) > 0) return String(nf(x)); return ""; };
  return [v(0, [s[0], b && b[0], p && p[0]]), v(1, [s[1], p && p[1], b && b[1]])];
}
function focusCard(d, xs) {
  if (!at || !d.x[at[0]] || !d.x[at[0]].s[at[1]]) at = openSet(d);
  const n = doneSets(d), all = allSets(d), foot = `<p class="why on" id="logErr"${failed ? "" : " hidden"}><b>保存できませんでした</b><span>端末の空きが足りないか、プライベートモードです。画面を閉じる前に、記録をコピーしてください。</span></p>
  <div class="exgo">${d.x.map((e, i) => `<button class="chip" type="button" data-fgo="${i}" aria-pressed="${!!at && at[0] === i}">${esc(e.n)}<small>${e.s.filter(s => s[2]).length}/${e.s.length}</small></button>`).join("")}</div>
  <p class="note" style="margin-top:8px">台が空いていないときは、ほかの種目を押すと先にできます。</p>
  <div class="btns" style="margin-top:14px"><button class="btn${at ? "" : " main"}" type="button" data-lend="1">終わって保存する</button><button class="btn" type="button" data-fview="list">一覧で見る・種目を足す</button><button class="btn" type="button" data-ldrop="1">やめる</button></div><p id="logOut" aria-live="polite"></p>`;
  const head = `<div class="fhead"><b>${esc(d.n)}</b><span>${n}/${all}セット</span></div><div class="prog" aria-hidden="true"><i style="width:${all ? n / all * 100 : 0}%"></i></div>`;
  if (!at) return `<div class="sec focus">${head}<div class="play fcard">${who("ぜんぶできた！")}<h2>おつかれさま！</h2><p>「終わって保存する」を押すと、記録に残ります。</p><button class="link" type="button" data-fback="1">さいごのセットを直す</button></div>${foot}</div>`;
  const [i, j] = at, e = d.x[i], l = lastOf(e.n, xs), v = preset(e, j, xs);
  const step = (k, lbl, unit, by, mode, ph) => `<div class="stepper"><button class="btn" type="button" data-fstep="${k}:-${by}" aria-label="${lbl}をへらす">−</button><label><input id="fv${k}" inputmode="${mode}" autocomplete="off" data-lv="${i}:${j}:${k}" value="${esc(v[k])}" placeholder="${ph}" aria-label="${lbl}"><span>${unit}</span></label><button class="btn" type="button" data-fstep="${k}:${by}" aria-label="${lbl}をふやす">＋</button></div>`;
  return `<div class="sec focus">${head}<div class="play fcard"><div><h2>${esc(e.n)}</h2><p class="note">${j + 1}セット目（全部で${e.s.length}）${e.hi ? `・${e.hi}回できたら重くする` : ""}</p>${l ? `<p class="note">前回 ${dstr(l.d)}　${esc(setText(l.s))}</p>` : ""}</div>
  ${step(0, "重さ", "kg", 2.5, "decimal", "なし")}${step(1, "回数", "回", 1, "numeric", "0")}<button class="btn main fok" type="button" data-fok="${i}:${j}">できた</button>
  <div class="btns fsub">${n ? `<button class="link" type="button" data-fback="1">ひとつ前を直す</button>` : ""}<button class="link" type="button" data-ladd="${i}">セットを足す</button>${e.s.length > 1 ? `<button class="link" type="button" data-fskip="${i}:${j}">このセットをやめる</button>` : ""}</div></div>${foot}</div>`;
}
// トレ中は画面を消さない（対応している端末だけ）
async function stayOn() {
  const on = view === "log" && !!draft() && !document.hidden;
  try {
    if (on && !wake && !wakeWait && navigator.wakeLock) { wakeWait = true; const w = await navigator.wakeLock.request("screen"); wake = w; w.addEventListener("release", () => { if (wake === w) wake = null; }); wakeWait = false; if (!(view === "log" && draft())) { wake = null; w.release(); } }
    else if (!on && wake) { const w = wake; wake = null; await w.release(); }
  } catch (e) { wakeWait = false; }
}
document.addEventListener("visibilitychange", stayOn);

// ===== カレンダー =====
let calM = null, calD = 0;
const ymOf = d => { const t = new Date(d * 864e5); return [t.getUTCFullYear(), t.getUTCMonth()]; };
const logItem = l => `<details class="term"><summary>${dstr(l.d)}　${esc(l.n)}<small>${l.k === "s" ? `${yen(l.dist || 0)}m` : `${l.x.reduce((a, e) => a + e[1].length, 0)}セット`}${l.t ? `・${l.t}分` : ""}</small></summary>${l.k === "g" ? l.x.map(e => `<p><b>${esc(e[0])}</b>　${esc(setText(e[1]))}</p>`).join("") : l.best ? `<p>${esc(l.best)}</p>` : ""}${l.m ? `<p>メモ：${esc(l.m)}</p>` : ""}<div class="btns">${l.k === "g" ? `<button class="link" type="button" data-lagain="${esc(l.id)}">同じ内容で始める</button>` : ""}<button class="link" type="button" data-ldel="${esc(l.id)}">この記録を消す</button></div></details>`;
function calendar(xs) {
  if (!calM) calM = ymOf(today()); const [y, m] = calM, first = Date.UTC(y, m, 1) / 864e5, days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), pad = (first + 3) % 7, by = new Map(), t = today(), now = ymOf(t), old = ymOf(xs[0].d);
  xs.forEach(l => { if (l.d >= first && l.d < first + days) by.set(l.d, [...(by.get(l.d) || []), l]); });
  const cells = Array.from({ length: days }, (_, i) => { const d = first + i, ls = by.get(d); return ls ? `<button type="button" class="${ls.some(l => l.k === "g") ? "g" : ""}${ls.some(l => l.k === "s") ? " s" : ""}${d === t ? " now" : ""}" data-kday="${d}" aria-pressed="${d === calD}" aria-label="${m + 1}月${i + 1}日 ${ls.map(l => esc(l.n)).join("と")}">${i + 1}</button>` : `<span${d === t ? ' class="now"' : ""}>${i + 1}</span>`; }).join("");
  const sel = by.get(calD);
  return `<div class="sec" id="calBox"><div class="calhead"><button class="btn" type="button" data-kmove="-1" aria-label="前の月"${y * 12 + m <= old[0] * 12 + old[1] ? " disabled" : ""}>‹</button><h2>${y}年${m + 1}月</h2><button class="btn" type="button" data-kmove="1" aria-label="次の月"${y * 12 + m >= now[0] * 12 + now[1] ? " disabled" : ""}>›</button></div>
  <div class="cal">${[..."月火水木金土日"].map(w => `<b>${w}</b>`).join("")}${"<span></span>".repeat(pad)}${cells}</div><p class="note" style="margin-top:8px">この月は${by.size}日トレーニングしました。</p><p class="note calkey"><i class="g"></i>筋トレ<i class="s"></i>水泳　日付を押すと中身が見えます</p>${sel ? sel.map(l => logItem(l).replace("<details", "<details open")).join("") : ""}</div>`;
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
    const d = draft(); if (!d) return drawLog(); const [i, j] = D.fok.split(":").map(Number), r = Math.round(nf($("fv1").value)); if (!(r > 0)) { $("fv1").focus(); $("logOut").textContent = "回数を入れてください。"; return; }
    d.x[i].s[j] = [$("fv0").value.trim(), String(r), 1]; saveDraft(d); at = openSet(d, i); if (at) startTimer(d.x[i].rest); else stopTimer(); redoLog();
  }
  else if (D.fback) { const d = draft(); if (!d) return; let p = null; const cur = at ? at[0] : d.x.length - 1; for (let q = 0; q < d.x.length && !p; q++) { const i = (cur - q + d.x.length) % d.x.length; for (let j = d.x[i].s.length - 1; j >= 0; j--) if (d.x[i].s[j][2]) { p = [i, j]; break; } } if (p) { d.x[p[0]].s[p[1]][2] = 0; saveDraft(d); at = p; stopTimer(); redoLog(); } }
  else if (D.fgo) { const d = draft(); if (!d) return; const i = +D.fgo, j = d.x[i].s.findIndex(s => !s[2]); if (j < 0) { $("logOut").textContent = "この種目は、もう全部できています。"; return; } at = [i, j]; redoLog(0); }
  else if (D.fskip) { const d = draft(); if (!d) return; const [i, j] = D.fskip.split(":").map(Number); d.x[i].s.splice(j, 1); saveDraft(d); at = openSet(d, i); if (!at) stopTimer(); redoLog(); }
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
