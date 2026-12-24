// 食事のコーチ：今日の献立（次に食べるもの・押すだけの記録）、押して選ぶ食品、PFCだけの入力、カレンダーへの登録
// 献立の量は body.js の mealsOf が目標から計算する。残りの食事は、もう食べた分に合わせて自動で直す

// ===== 今日の献立 =====
const eatP = () => { const e = eat(), P = prepOf(); return e.goal && e.goal.prep && P ? P : { up: 420, bed: 1380, tr: "", meals: 4, ...(e.day || {}) }; };
const didNow = () => { const d = eat().did; return d && d[0] === today() ? d : [today(), [], [], []]; };
const mealFoods = m => [...m.list.map(([f, g]) => [f.n, `${g}g`, nutOf(f, g)]), ...(m.powder ? [[`プロテイン（たんぱく質${m.powder}g分・目安）`, "", [m.powder * 5, m.powder, m.powder * .08, m.powder * .12]]] : [])];
const mealSlot = m => { const h = m.m % 1440 / 60; return h >= 4 && h < 10.5 ? 0 : h < 15 && h >= 10.5 ? 1 : h >= 17 ? 2 : 3; };
function eatMeal(m) { const d = NU.d, s = NU.slot; NU.d = 0; NU.slot = mealSlot(m); const ok = putFood(mealFoods(m)); NU.d = d; NU.slot = s; return ok; }
function dayMeals(xs, g) {
  const P = eatP(), [, done, skip, alt] = didNow(), base = mealsOf(P, g, alt), left = base.map((_, i) => i).filter(i => !done.includes(i) && !skip.includes(i)), s = sumOf(xs);
  // 残りの目標 ÷ 残りの食事で予定していた量。1回が大きくなりすぎないように、1.4倍まで
  const k = (i, q) => { const plan = left.reduce((a, j) => a + base[j][q], 0); return plan > 0 ? Math.max(0, Math.min(1.4, (g[q] - s[i]) / plan)) : 0; }, r = { p: k(1, "p"), f: k(2, "f"), c: k(3, "c") };
  const fit = mealsOf(P, { p: g.p * r.p, f: g.f * r.f, c: g.c * r.c }, alt); return { P, done, skip, left, full: s[0] >= g.k * .97 || r.p < .15 && r.c < .15, ms: base.map((m, i) => left.includes(i) ? fit[i] : m) };
}
const mealLines = m => `<ul class="eatlist">${mealFoods(m).map(([n, a]) => { const q = n.match(/^プロテイン（(.*)・目安）$/); return `<li>${esc(q ? "プロテイン" : n.replace(/（.*/, ""))}<span>${esc(q ? q[1] : a)}</span></li>`; }).join("")}</ul>`;
const mealK = m => m.p * 4 + m.f * 9 + m.c * 4;
function coachCard(xs, g) {
  const M = dayMeals(xs, g), n = M.ms.length, h = new Date(), now = h.getHours() * 60 + h.getMinutes(), i = M.left[0], m = M.ms[i], P = M.P;
  const all = `<details class="term"><summary>今日の${n}食を見る<small>${M.done.length}食できた</small></summary>${M.ms.map((x, j) => M.full && M.left.includes(j) ? "" : `<div class="meal${M.left.includes(j) ? "" : " done"}"><div class="mtime"><b>${hm(x.m)}</b><small>${x.l.join("・") || "食事"}</small></div><div><p><b>P ${x.p}g</b>・F ${x.f}g・C ${x.c}g</p><p class="note">${mealFoods(x).map(f => `${esc(f[0].replace(/（たん.*/, "").replace(/（.*/, ""))}${f[1]}`).join("＋")}</p></div>${M.left.includes(j) ? `<button class="btn" type="button" data-ndid="${j}">食べた</button>` : `<span class="note">${M.done.includes(j) ? "食べた" : "食べない"}</span>`}</div>`).join("")}${M.done.length || M.skip.length ? `<button class="link" type="button" data-nredo="1">印をはじめに戻す（記録は残ります）</button>` : ""}</details>`;
  const set = g.prep && prepOf() ? `<a class="link" href="#prep">時刻は、大会の計画から</a>` : `<details class="term"${NU.time ? " open" : ""}><summary>時刻と回数を変える<small>${n}食</small></summary><div class="fields two">${[["up", "起きる", 240, 720], ["tr", "トレを始める", 300, 1380], ["bed", "寝る", 1200, 1560]].map(([k, l, a, z]) => `<label for="nt-${k}">${l}<select id="nt-${k}" data-ntime="${k}">${k === "tr" ? `<option value=""${P.tr === "" ? " selected" : ""}>しない日</option>` : ""}${Array.from({ length: (z - a) / 30 + 1 }, (_, q) => (a + q * 30) % 1440).map(v => `<option value="${v}"${P[k] === v ? " selected" : ""}>${hm(v)}</option>`).join("")}</select></label>`).join("")}<label for="nt-meals">1日の食事<select id="nt-meals" data-ntime="meals">${[3, 4, 5, 6].map(v => `<option value="${v}"${P.meals === v ? " selected" : ""}>${v}回</option>`).join("")}</select></label></div></details>`;
  const cal = `<details class="term"><summary>時間になったら知らせてもらう</summary>${calMeals()}</details>`;
  const top = M.full || i === undefined ? `<h2>今日の献立はおしまい！</h2><p>${M.full ? "目標の量に届いています。おつかれさま。" : "また明日、ここに出します。"}</p>` : `<h2>${hm(m.m)}<small>${i + 1}食目${m.l.length ? `・${m.l.join("・")}` : ""}${m.m + 45 < now ? "（すぎています）" : ""}</small></h2>${mealLines(m)}<p class="note">約${yen(Math.round(mealK(m) / 10) * 10)}kcal・P${m.p} F${m.f} C${m.c}　野菜は好きなだけ、油やおかずで脂質の残りを</p><div class="btns"><button class="btn main" type="button" data-ndid="${i}">これを食べた</button><button class="btn" type="button" data-nalt="${i}">ほかの献立</button><button class="btn" type="button" data-nskip="${i}">食べない</button></div>`;
  return `<div class="sec"><div class="play coachbox"><p class="note">${i === undefined || M.full ? "今日の献立" : "次に食べるもの"}</p>${top}${M.full && !M.done.length && !M.skip.length ? "" : all}${set}${cal}<p class="note">ちがうものを食べたら、下から入れてください。残りの献立の量が、自動で変わります。</p></div></div>`;
}

// ===== 押して選ぶ =====
const TAPS = { 主食: ["ごはん（白米）", "ごはん（玄米）", "おにぎり（具なし）", "もち", "食パン", "オートミール", "うどん（ゆで）", "そば（ゆで）", "パスタ（ゆで）", "さつまいも（蒸し・皮つき）"], "肉・魚": ["鶏むね肉（皮なし・焼き）", "鶏もも肉（皮つき・焼き）", "ささみ（ゆで）", "鶏のから揚げ", "豚もも肉（脂身なし・焼き）", "豚ロース（焼き）", "ローストビーフ", "ハンバーグ", "鮭（焼き）", "さば（焼き）", "まぐろ（赤身・刺身）", "ツナ缶（水煮）", "さば水煮缶"], "卵・乳・豆": ["ゆで卵", "目玉焼き", "納豆", "木綿豆腐", "牛乳", "豆乳（無調整）", "ヨーグルト（無糖）", "ヨーグルト（無脂肪・無糖）", "プロセスチーズ"], "野菜・果物": ["ブロッコリー（ゆで）", "キャベツ（生）", "トマト", "アボカド", "バナナ", "りんご", "みかん", "キウイ", "アーモンド"], "料理・間食": ["カレー（ポーク・ごはん別）", "チャーハン", "ぎょうざ", "お好み焼き", "親子丼の具（ごはん別）", "カップラーメン（塩味・お湯を入れた後）", "みそ汁（みその分だけ・具は別）", "ミルクチョコレート", "アイスクリーム", "ポテトチップス", "ビール"] };
function tapBox(often) {
  const ks = [...(often ? ["よく食べる"] : []), ...Object.keys(TAPS), "数字だけ", "写真・表示"], k = ks.includes(NU.mode) ? NU.mode : ks[0];
  const body = k === "よく食べる" ? often : k === "数字だけ" ? `<form id="pfcForm"><div class="pfcin">${PFC.map(([l, n]) => `<label for="nq${l}">${n}（g）<input id="nq${l}" inputmode="decimal" autocomplete="off" placeholder="0"></label>`).join("")}</div><p id="nqK" class="note" aria-live="polite">カロリーは自動で計算します。</p><button class="btn main" type="submit">入れる</button></form>` : k === "写真・表示" ? photoBox() : `<div class="wraps taps">${TAPS[k].map(n => { const f = foodBy(n), [l, g] = f.por[0]; return `<button class="chip" type="button" data-ntap="${esc(n)}">${esc(TAPS[k].filter(x => x.replace(/（.*/, "") === n.replace(/（.*/, "")).length > 1 ? n : n.replace(/（.*/, ""))}<small>${esc(l)}・${Math.round(f.v[0] * g / 100)}kcal</small></button>`; }).join("")}</div><p class="note">押すと1回分が入ります。量は、入れたあとに半分や2倍にできます。</p>`;
  return `<div class="tapmode" role="group" aria-label="入れ方">${ks.map(x => `<button class="chip" type="button" data-nmode="${x}" aria-pressed="${x === k}">${x}</button>`).join("")}</div>${body}`;
}
// 料理の写真は、このサイトでは計算しない。使っている人のAIアプリに読ませて、返事を貼ってもらう
const PHOTOQ = "この料理の写真を見て、食べ物ごとに量とカロリーとPFCを見積もってください。返事は1つにつき1行で、次の形だけにしてください。\n料理名 500kcal P30 F15 C60";
const photoBox = () => `<div class="btns"><a class="btn" href="#label">袋の成分表示を読む</a><a class="btn" href="#ownfood">商品の数字を残しておく</a></div><h3 class="sub">料理の写真から</h3><p class="note">GeminiやChatGPTなど、いつも使っているAIアプリに写真と下の文を送って、返ってきた文をここに貼ると、そのまま入ります。</p><div class="btns"><button class="btn" type="button" data-ncopy="1">AIに送る文をコピー</button></div><textarea id="nuPaste" rows="3" autocomplete="off" placeholder="カレーライス 750kcal P20 F25 C110" aria-label="AIの返事を貼る"></textarea><p class="note">AIの見積もりは、量を大きくまちがえることがあります。写真はこのサイトには送られません。</p>`;
// 「カレー 750kcal P20 F25 C110」を読む。いくつ並んでいてもよい
function pfcText(t) {
  const N = "\\s*[:：]?\\s*(\\d+(?:\\.\\d+)?)\\s*g?", S = "[\\s・,、/|]*", re = new RegExp(`([^\\n]*?)(?:(?:約\\s*)?(\\d+(?:\\.\\d+)?)\\s*kcal)?${S}(?:P|たんぱく質|タンパク質)${N}${S}(?:F|脂質)${N}${S}(?:C|炭水化物)${N}`, "gi"), out = []; let m; const s = t.normalize("NFKC").replace(/(\d),(\d{3})/g, "$1$2");
  while ((m = re.exec(s)) && out.length < 12) { const [p, f, c] = m.slice(3).map(Number); if (p > 500 || f > 500 || c > 1000) continue; const n = m[1].replace(/^[\s\-*・●\d.)、,]+|[\s:：、,|（(]+$/g, "").slice(0, 30) || "数字で入れた食事"; out.push({ n, cnt: 1, v: [m[2] ? +m[2] : p * 4 + f * 9 + c * 4, p, f, c], por: [["1食", 100]], key: "", al: [] }); }
  return out;
}

// ===== 入れたあとの直し =====
const lastBtns = () => NU.last && NU.last.length && foods().some(x => NU.last.includes(x[0])) ? `<div class="btns"><button class="chip" type="button" data-nfix="0">取り消す</button><button class="chip" type="button" data-nfix="0.5">半分にする</button><button class="chip" type="button" data-nfix="2">2倍にする</button></div>` : "";
function fixLast(k) {
  const ids = NU.last || []; if (!k) { saveFoods(foods().filter(x => !ids.includes(x[0]))); if (NU.lastMeal !== undefined && NU.lastIds === ids.join()) { const o = eat(); if (o.did) o.did[1] = o.did[1].filter(i => i !== NU.lastMeal); saveEat(o); } NU.last = null; NU.msg = "取り消しました。"; return; }
  saveFoods(foods().map(x => { if (!ids.includes(x[0])) return x; const m = x[4].match(/^(\d+(?:\.\d+)?)(.*)$/); return [...x.slice(0, 4), m ? r1(m[1] * k) + m[2] : x[4], ...x.slice(5).map(v => r1(v * k))]; }));
  NU.msg = `${foods().filter(x => ids.includes(x[0])).map(x => `${esc(x[3])} ${esc(x[4])}`).join("・")}に直しました。`;
}

// ===== カレンダー（Googleカレンダーの登録画面をひらくか、.ics ファイルを渡す。ログインの情報は使わない） =====
const SITE = "https://musclepaper.github.io/", stampOf = (d, m) => { const t = new Date((d * 1440 + m) * 6e4).toISOString(); return t.slice(0, 16).replace(/[-:]/g, "") + "00"; };
const gcal = e => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.t)}&dates=${stampOf(e.d, e.m)}/${stampOf(e.d, e.m + e.len)}${e.rule ? `&recur=${encodeURIComponent("RRULE:" + e.rule)}` : ""}&details=${encodeURIComponent(e.s)}`;
const icsText = s => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
const icsOf = es => ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//muscle.paper//JP", "CALSCALE:GREGORIAN", ...es.flatMap(e => ["BEGIN:VEVENT", `UID:${e.id}@musclepaper.github.io`, `DTSTAMP:${new Date().toISOString().slice(0, 19).replace(/[-:]/g, "")}Z`, `DTSTART:${stampOf(e.d, e.m)}`, `DTEND:${stampOf(e.d, e.m + e.len)}`, ...(e.rule ? [`RRULE:${e.rule}`] : []), `SUMMARY:${icsText(e.t)}`, `DESCRIPTION:${icsText(e.s)}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsText(e.t)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT"]), "END:VCALENDAR"].join("\r\n");
let CALS = [];
const calBox = (es, note) => { CALS = es; return `<p class="note">スマホのカレンダーが、時間になると知らせてくれます。${note}</p>${es.some(e => e.rule) ? `<h3 class="sub">Googleカレンダー</h3><p class="note">1つずつ開いて「保存」を押します。</p><div class="wraps">${es.filter(e => e.rule).map(e => `<a class="chip" href="${esc(gcal(e))}" target="_blank" rel="noopener">${esc(e.short)}</a>`).join("")}</div>` : ""}<h3 class="sub">まとめて入れる</h3><div class="btns"><button class="btn" type="button" data-nics="1">カレンダーのファイルを作る</button></div><p class="note">iPhoneのカレンダーは、このファイルを開くだけで全部入ります。Googleカレンダーは、パソコンの「設定 → インポート」から入れられます。</p><p id="calOut" aria-live="polite"></p>`; };
function mealEvents() { const g = goalOn(today()); if (!g) return []; const P = eatP(); return mealsOf(P, g).map((m, i) => ({ id: `meal${i + 1}`, d: today() + (m.m >= 1440 ? 1 : 0), m: m.m % 1440, len: 20, rule: "FREQ=DAILY", t: `${i + 1}食目を食べる（P${m.p}g）`, short: `${hm(m.m)} ${i + 1}食目`, s: `約${Math.round(mealK(m) / 10) * 10}kcal・P${m.p} F${m.f} C${m.c}\n例：${mealFoods(m).map(f => f[0].replace(/（.*/, "") + f[1]).join("＋")}\n食べたら記録：${SITE}#food` })); }
const calMeals = () => calBox(mealEvents(), "献立の中身は、その日の画面で変えられます。");
// トレの予定：曜日で決めた人は毎週くり返し、順番に回す人は4週間分
function setEvents(S) {
  const tr = eatP().tr, m = tr === "" ? 1140 : tr, t = today(), ev = (v, d, x) => { const s = setBy(S, v); return { d, m, len: 60, t: setsName(S, v), short: `${WEEK[wdOf(d)]} ${setsName(S, v)}`, s: `${s ? s.x.map(e => `${e[0]} ${e[1]}セット`).join("\n") + "\n" : ""}記録：${SITE}#log`, ...x }; };
  return cycOn(S) ? cycAhead(S, logs(), 28).map((v, i) => v ? ev(v, t + i, { id: `cyc${t + i}` }) : 0).filter(Boolean) : S.w.map((v, i) => v ? ev(v, t + (i - wdOf(t) + 7) % 7, { id: `week${i}`, rule: `FREQ=WEEKLY;BYDAY=${["MO", "TU", "WE", "TH", "FR", "SA", "SU"][i]}` }) : 0).filter(Boolean);
}
const calSets = S => calBox(setEvents(S), `時刻は${hm(eatP().tr === "" ? 1140 : eatP().tr)}です（食事の「時刻と回数を変える」で変えられます）。${cycOn(S) ? "順番に回す予定は、4週間分を入れます。休んでずれたら、もう一度作ってください。" : ""}`);

document.addEventListener("input", e => {
  if (/^nq[PFC]$/.test(e.target.id)) { const [p, f, c] = ["P", "F", "C"].map(x => nf($("nq" + x).value) || 0); $("nqK").innerHTML = `約<b>${yen(Math.round(p * 4 + f * 9 + c * 4))}kcal</b>（P×4＋F×9＋C×4）`; }
  else if (e.target.id === "nuPaste") { const t = e.target.value; if (pfcText(t).length) { NU.q = t; NU.msg = ""; drawHits(); $("nuHits").scrollIntoView({ block: "center" }); } }
});
document.addEventListener("change", e => {
  const k = (e.target.dataset || {}).ntime; if (!k) return; const o = eat(), P = eatP(), v = e.target.value; o.day = { up: P.up, bed: P.bed, tr: P.tr, meals: P.meals, [k]: v === "" ? "" : +v }; o.did = null; saveEat(o); NU.time = 1; redoBody();
});
document.addEventListener("submit", e => {
  if (e.target.id !== "pfcForm") return; e.preventDefault(); const [p, f, c] = ["P", "F", "C"].map(x => nf($("nq" + x).value) || 0); if (!(p + f + c > 0) || p > 500 || f > 500 || c > 1000) { $("nqK").textContent = "P・F・Cのどれかを、グラムで入れてください。"; return; }
  if (putFood([["数字で入れた食事", "", [p * 4 + f * 9 + c * 4, p, f, c]]])) redoBody();
});
document.addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset, mark = f => { const o = eat(); o.did = didNow().map(x => Array.isArray(x) ? [...x] : x); f(o.did); saveEat(o); };
  if (D.ndid) { const g = goalOn(today()), i = +D.ndid, m = dayMeals(foods().filter(x => x[1] === today()), g).ms[i]; if (!mealFoods(m).length || eatMeal(m)) { mark(d => d[1].push(i)); NU.lastMeal = i; NU.lastIds = (NU.last || []).join(); redoBody(); } }
  else if (D.nskip) { mark(d => d[2].push(+D.nskip)); redoBody(); }
  else if (D.nalt) { const i = +D.nalt; mark(d => { while (d[3].length <= i) d[3].push(0); d[3][i] = (d[3][i] + 1) % 20; }); redoBody(); }
  else if (D.nredo) { const o = eat(); o.did = null; saveEat(o); redoBody(); }
  else if (D.nmode) { NU.mode = D.nmode; redoBody(); }
  else if (D.ntap) { const f = foodBy(D.ntap), g = f.por[0][1]; if (putFood([[f.n, amtText(f, g), nutOf(f, g)]])) redoBody(); }
  else if (D.nfix) { fixLast(+D.nfix); redoBody(); }
  else if (D.ncopy) { try { await navigator.clipboard.writeText(PHOTOQ); b.textContent = "コピーしました"; } catch (x) { $("nuPaste").value = PHOTOQ; $("nuPaste").select(); b.textContent = "下の文を選んでコピーしてください"; } }
  else if (D.nics) { if (location.hash === "#food") CALS = mealEvents(); else if (location.hash === "#myset") CALS = setEvents(mySets()); const u = URL.createObjectURL(new Blob([icsOf(CALS)], { type: "text/calendar" })), a = document.createElement("a"); a.href = u; a.download = "muscle-paper.ics"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); $("calOut").textContent = `${CALS.length}件の予定をファイルにしました。ダウンロードしたファイルを開いてください。`; }
});
