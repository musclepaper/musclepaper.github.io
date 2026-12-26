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
const lastBtns=()=>{
 const ids=NU.last,seen=ids?.length?foods().filter(x=>ids.includes(x[0])):[];
 if(!seen.length||seen.some(x=>x[1]!==(NU.d||today())))return '';
 if(NU.fix38?.id!==ids.join())NU.fix38={id:ids.join(),snapshot:JSON.stringify(seen)};
 return `<div class="btns"><button class="chip" type="button" data-nfix="0">取り消す</button><button class="chip" type="button" data-nfix="0.5">半分にする</button><button class="chip" type="button" data-nfix="2">2倍にする</button></div>`;
};
function fixLast(k) {
 const ids=NU.last||[],all=foods(),seen=all.filter(x=>ids.includes(x[0]));
 if(![0,.5,2].includes(k)||!ids.length)return;
 if(seen.length!==ids.length||seen.some(x=>x[1]!==(NU.d||today()))||NU.fix38?.id!==ids.join()||NU.fix38.snapshot!==JSON.stringify(seen)){
  NU.last=null;NU.msg='追加した内容が変わっています。食品ごとに記録を確認してください。';return;
 }
 if(!k){
  if(!saveFoods(all.filter(x=>!ids.includes(x[0])))){NU.msg=NOSAVE;return}
  if(NU.lastMeal!==undefined&&NU.lastIds===ids.join()){
   const o=eat();if(o.did)o.did[1]=o.did[1].filter(i=>i!==NU.lastMeal);saveEat(o);
  }
  NU.last=null;NU.msg='取り消しました。';return;
 }
 const edited=all.map(x=>{
  if(!ids.includes(x[0]))return x;
  if(x[4])return meal34.scale(x,k);
  const v=x.slice(5).map(n=>r1(n*k));return meal34.valid(v)?[...x.slice(0,5),...v]:null;
 });
 if(edited.some(x=>!x)){NU.msg='換算後の量を確認できません。一品ずつ量を変更してください。';return}
 if(!saveFoods(edited)){NU.msg=NOSAVE;return}
 const changed=foods().filter(x=>ids.includes(x[0]));
 NU.fix38.snapshot=JSON.stringify(changed);
 NU.msg=changed.map(x=>esc(x[3])+' '+esc(x[4])).join('・')+'に直しました。';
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

// 空欄は0。符号や数字以外の文字、上限外の値は0にすり替えず入力を残す。
function meal38Quick(){
 const xs=PFC.map(([l])=>$('nq'+l).value.normalize('NFKC').trim());
 const bad=xs.findIndex((v,i)=>v&&(!/^(?:\d+(?:\.\d{1,3})?|\.\d{1,3})$/.test(v)||+v>[500,500,1000][i]));
 if(bad>=0){$('nqK').textContent=PFC[bad][1]+'は0〜'+[500,500,1000][bad]+'gの数字で入力してください。';return null}
 return xs.map(v=>r1(+v));
}
document.addEventListener("input", e => {
  if (/^nq[PFC]$/.test(e.target.id)) { const a=meal38Quick();if(!a)return;const [p,f,c]=a; $("nqK").innerHTML = `約<b>${yen(Math.round(p * 4 + f * 9 + c * 4))}kcal</b>（P×4＋F×9＋C×4）`; }
  else if (e.target.id === "nuPaste") { const t = e.target.value; if (pfcText(t).length) { NU.q = t; NU.msg = ""; drawHits(); $("nuHits").scrollIntoView({ block: "center" }); } }
});
document.addEventListener("change", e => {
  const k = (e.target.dataset || {}).ntime; if (!k) return; const o = eat(), P = eatP(), v = e.target.value; o.day = { up: P.up, bed: P.bed, tr: P.tr, meals: P.meals, [k]: v === "" ? "" : +v }; o.did = null; saveEat(o); NU.time = 1; redoBody();
});
document.addEventListener("submit", e => {
  if (e.target.id !== "pfcForm") return; e.preventDefault(); const a=meal38Quick();if(!a)return;const [p,f,c]=a; if (!(p + f + c > 0)) { $("nqK").textContent = "P・F・Cのどれかを、グラムで入れてください。"; return; }
  if (putFood([["数字で入れた食事", "", [p * 4 + f * 9 + c * 4, p, f, c]]])) redoBody();else $("nqK").textContent=NOSAVE;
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

// 食事の履歴は一日・時間帯単位で参照。追加ボタンを押すまで元の行を変更しない。
const meal38=(()=>{
 const button=(id,label,cls='')=>'<button type="button" id="m38'+id+'" class="'+cls+'">'+label+'</button>';
 const number=x=>r1(x).toLocaleString('ja-JP'),pp=x=>x===0?'±0':(x>0?'+':'')+number(x);
 const fixed=x=>Math.round((x+Number.EPSILON)*1000)/1000;
 const amount=s=>{const v=String(s??'').normalize('NFKC').trim();return /^(?:\d{1,6}(?:\.\d{1,3})?|\.\d{1,3})$/.test(v)?+v:NaN};
 const display=v=>number(v[0])+' kcal ・ P '+number(v[1])+'　F '+number(v[2])+'　C '+number(v[3]);
 const units=['kcal','P','F','C'];
 function meter(v,prev,label){
  const text=v.map((n,j)=>'<div><small>'+units[j]+'</small><b>'+number(n)+'</b>'+(prev?'<em>'+pp(r1(n-prev[j]))+'</em>':'')+'</div>').join('');
  return '<div class="m38meter"><small>'+esc(label)+'</small><div>'+text+'</div></div>';
 }
 const link=()=>'<div style="display:flex;gap:6px;margin:6px 0 9px">'+[['past','前の食事をアレンジ'],['label','表示から換算'+(mpUnlocked()?'':'・会員')]].map(([k,n])=>'<button type="button" class="chip" data-meal38="'+k+'" style="flex:1;min-width:0;font-size:13px;padding:5px 2px;min-height:41px;white-space:normal;justify-content:center">'+n+'</button>').join('')+'</div>';
 const css=`
 #meal38[open]{display:flex;flex-direction:column;overflow:hidden}
 #meal38 .head35{position:static;flex:none}
 #meal38 .main35{overflow:auto;overscroll-behavior:contain;flex:1 1 auto;padding-bottom:8px}
 #meal38 .m38foot{padding:9px 12px max(9px,env(safe-area-inset-bottom));border-top:1px solid var(--line);flex:none}
 #meal38 .m38foot:empty{display:none}
 #meal38 .m38foot button{width:100%}
 #meal38 .m38foot small{margin:0 0 4px}
 #meal38 .m38meter{border-radius:16px;padding:11px 13px;background:linear-gradient(112deg,#0c4b49,#1e3043);color:white;font-variant-numeric:tabular-nums;margin:7px 0 9px}
 #meal38 .m38meter small{font-size:12px;color:#cde9e3}
 #meal38 .m38meter>div{display:grid;grid-template-columns:1.32fr repeat(3,1fr);gap:4px;margin-top:5px}
 #meal38 .m38meter b,#meal38 .m38meter em{display:block;font-size:17px;line-height:1.3}
 #meal38 .m38meter em{font-size:12px;font-weight:600;color:#def79d;font-style:normal}
 #meal38 .m38pair{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:end;margin:6px 0}
 #meal38 select,#meal38 input{display:block;margin-top:3px;box-sizing:border-box;max-width:100%;min-width:0;width:100%;background:var(--bg,#fff);color:inherit;font-variant-numeric:tabular-nums}
 #meal38 .m38pair>*,#meal38 .m38halves>*{min-width:0}
 #meal38 .m38halves{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0}
 #meal38 .m38halves button{font-size:13px;padding:5px 3px}
 #meal38 details{border:0;padding:4px 0}
 #meal38 summary{font-weight:650;font-size:14px;cursor:pointer;padding:6px 0}
 #meal38 .m38muted{font-size:12px;color:var(--sub,#476060);line-height:1.52;display:block}
 #meal38 .m38line{padding:9px 0;border-bottom:1px solid var(--line)}
 #meal38 .m38line>div:first-child{display:grid;grid-template-columns:minmax(0,1fr) minmax(70px,24%) 36px;align-items:center;gap:6px}
 #meal38 .m38line button[data-show38]{text-align:left;display:block;background:transparent;border:0;padding:0 5px 0 0;line-height:1.42}
 #meal38 .m38line button[data-show38] small{font-size:12px;font-weight:400}
 #meal38 .m38line input{text-align:right;margin:0;padding:6px}
 #meal38 .m38line [data-tick38]{padding:4px;min-height:42px;font-size:14px}
 #meal38 .m38line.off38 button[data-show38]{text-decoration:line-through;opacity:.65}
 #meal38 .m38short{display:flex;align-items:center;gap:5px;margin:5px 0;flex-wrap:wrap}
 #meal38 .m38short button{flex:1;padding:3px 5px;font-size:13px;min-width:46px}
 #meal38 .m38extra{margin-top:7px;background:var(--panel,#eff5f3);padding:8px;border-radius:12px}
 #meal38 .m38extra :is(button,input){background:var(--bg,#fff)}
 #meal38 .m38find>button{display:block;text-align:left;width:100%;padding:9px;margin:5px 0}
 #meal38 .m38find small{font-weight:400;font-size:12px}
 #meal38 .m38wide{display:flex;align-items:center;justify-content:space-between;gap:5px}
 #meal38 .m38wide button{min-width:70px;flex:none}
 #meal38 .m38wide b{font-size:15px}
 #meal38 #m38Destination{width:95px;flex:none}
 #meal38 .m38note:empty{display:none}
 #meal38 .m38note{background:#fff1ce;color:#6a4216;padding:8px 10px;font-size:13px;border-radius:10px;margin:5px 0}
 #meal38 .m38result{background:var(--panel,#f1f6f5);padding:9px 11px;border-radius:12px;font-size:14px;line-height:1.5;margin:8px 0}
 #meal38 .m38stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:6px 0}
 #meal38 .m38stats input{padding:6px}
 #meal38 .m38stats label{font-size:12px}
 #meal38 .m38section{border-top:1px solid var(--line);padding:8px 0}
 #meal38 .m38check{display:flex;gap:8px;padding:9px 0;align-items:center}
 #meal38 .m38check input{width:20px;height:20px;flex:none;accent-color:#10584f}
 @media(max-width:360px){#meal38 .m38line>div:first-child{gap:5px}#meal38 .m38meter b{font-size:15px}#meal38 .m38line button[data-show38]{font-size:13px}}
 @media(max-height:480px){#meal38[open]{display:block;overflow:auto}#meal38 .main35{overflow:visible}}
 `;
 const regular=x=>x[3]!==DAYSUM;
 const stamp=xs=>JSON.stringify(xs),total=xs=>sumOf(xs).map(r1);
 const fmt=d=>isoOf(d).replaceAll('-','/');
 function source(x,original=x,member=false){
  const m=String(x[4]).match(/^(\d+(?:\.\d{1,3})?)([^\d.].*)?$/);
  const base=m&&+m[1]>0?+m[1]:null;
  return {x,base,unit:base?m[2]||'':'',value:base?String(base):'',off:false,original,member};
 }
 const amountOf=a=>{
  if(!a.base)return a.x.slice();
  const n=amount(a.value);
  if(!Number.isFinite(n)||n<=0)return null;
  // 編集中の商品の量は、先に丸めた一食分からではなく表示原値から計算する。
  if(a.product){
   const value=a.product.raw.map(x=>r1(x*(n/a.product.base))),text=fixed(n)+a.unit;
   if(!meal34.valid(value)||n>100000||text.length>20)return null;
   return [...a.x.slice(0,4),text,...value];
  }
  return meal34.scale(a.x,n/a.base);
 };
 function open(mode='past'){
  const pane=localPane35('meal38','食事をアレンジ',css);if(!pane)return;
  const {el,root,q,close}=pane;
  const foot=document.createElement('div');foot.className='m38foot';el.append(foot);
  const field=k=>q('m38'+k),at=k=>foot.querySelector('#m38'+k);
  const here=location.hash==='#food',day=here?(NU.d||today()):today(),old=foods().slice(),target=old.filter(x=>x[1]===day);
  let slot=here&&NU.slot>=0?NU.slot:slotNow(),plate=[],chosen=null,sub=-1,dirty=false,saved=false,undo=[];
  const name=t=>{qTitle().textContent=t;root.scrollTop=0;foot.innerHTML=''};
  const qTitle=()=>el.querySelector('.head35 b');
  const notice=t=>{if(at('Warn'))at('Warn').textContent=t};
  const warn='<div class="m38note" id="m38Warn" role="alert"></div>';
  const ask=()=>!dirty||saved||confirm('この画面の未記録の変更を破棄して閉じますか？');
  el.querySelector('[data-close35]').onclick=()=>{if(ask())close()};
  el.oncancel=e=>{if(!ask())e.preventDefault()};
  const destination=()=>'<div class="m38wide"><div><small class="m38muted">追加先の記録</small><b>'+fmt(day)+(day===today()?' ・ 今日':'')+'</b></div><select id="m38Destination" aria-label="追加先の時間帯">'+SLOT.map((n,i)=>'<option value="'+i+'"'+(slot===i?' selected':'')+'>'+n+'</option>').join('')+'</select></div>';
  function locked(){
   name('商品表示から換算');root.innerHTML=mpOffer('food')+(plate.length?button('Back','食事の編集へ戻る','full35'):'');
   if(field('Back'))field('Back').onclick=draw;
  }
  const groups=new Map();
  for(const x of old){
   if(x[1]>=day||!regular(x))continue;
   const id=x[1]+':'+x[2];if(!groups.has(id))groups.set(id,{id,d:x[1],slot:x[2],xs:[]});
   groups.get(id).xs.push(x);
  }
  const sessions=[...groups.values()].sort((a,b)=>b.d-a.d||b.slot-a.slot);
  const loadMeal=g=>{chosen=g;plate=(g?.xs||[]).map(x=>source(x));sub=-1;dirty=false;undo=[]};
  const remember=()=>{undo.push(plate.map(a=>({...a})));if(undo.length>12)undo.shift();dirty=true};
  const rows=()=>plate.filter(a=>!a.off).map(amountOf);
  const requiresMember=()=>plate.some(a=>a.member&&!a.off);
  const signed=()=>fmt(day)+' '+SLOT[slot];
  function choose(){
   name('元にする一食を選ぶ');
   root.innerHTML='<input type="search" id="m38Query" aria-label="過去の一食を食品名で検索" maxlength="40" placeholder="食べたものを検索"><div class="m38short" id="m38Slots">'+['全て',...SLOT].map((n,i)=>'<button type="button" data-from38="'+(i-1)+'">'+n+'</button>').join('')+'</div><small id="m38Count" class="m38muted"></small><div id="m38Found" class="m38find"></div>'+button('More','さらに10食','full35');
   foot.innerHTML=button('Return','編集に戻る');
   at('Return').onclick=draw;
   let filter=-1,max=10,subset=[];
   const render=()=>{
    const text=norm(field('Query').value).replace(/\s/g,'');
    subset=sessions.filter(g=>(filter<0||g.slot===filter)&&(!text||g.xs.some(x=>norm(x[3]).replace(/\s/g,'').includes(text))));
    root.querySelectorAll('[data-from38]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.from38===filter)));
    field('Count').textContent=subset.length+'食 ・ 選択日より前の日を検索。1日合計だけの記録は除きます。';
    field('Found').innerHTML=subset.slice(0,max).map((g,i)=>'<button type="button" data-session38="'+i+'">'+fmt(g.d)+'　'+SLOT[g.slot]+' ・ '+number(total(g.xs)[0])+' kcal<small>'+esc(g.xs.map(x=>x[3]).slice(0,4).join('、'))+(g.xs.length>4?' ほか':'')+'</small></button>').join('');
    field('More').hidden=subset.length<=max;
   };
   field('Query').oninput=()=>{max=10;render()};
   field('Slots').onclick=e=>{if(e.target.dataset.from38!==undefined){filter=+e.target.dataset.from38;max=10;render()}};
   field('More').onclick=()=>{max+=10;render()};
   field('Found').onclick=e=>{
    const b=e.target.closest('[data-session38]');if(!b)return;
    if(dirty&&!confirm('編集中の内容を選んだ食事で置き換えますか？'))return;
    loadMeal(subset[+b.dataset.session38]);draw();
   };
   render();
  }


  function replace(index){
   name(index<0?'一品足す':'食品の入れ替え');
   const oldRow=plate[index],before=oldRow&&amountOf(oldRow);
   root.innerHTML=(before?'<div class="m38result">入れ替え前　<b>'+esc(before[3])+' '+esc(before[4])+'</b><small>'+display(before.slice(5))+'</small></div>':'')+
    '<input type="search" id="m38Find" maxlength="40" aria-label="食品を検索" placeholder="食品名・商品名">'+button('Product','商品表示から入力'+(mpUnlocked()?'':' ・ 会員'),'full35')+
    '<small class="m38muted" id="m38PickHint"></small><div id="m38Db" class="m38find"></div>';
   foot.innerHTML=button('Back','追加せず戻る');at('Back').onclick=draw;
   field('Product').onclick=()=>{if(mpUnlocked())label(index);else locked()};
   const recent=[],seen=new Set();
   for(const x of [...old].reverse())if(regular(x)&&x[1]<=day&&!seen.has(x[3])){recent.push(x);seen.add(x[3]);if(recent.length===8)break}
   let list=[];
   function found(){
    const term=field('Find').value.trim();
    const prior=before?.[4]?.match(/^(\d+(?:\.\d+)?)g$/);
    const use=!term&&recent.length;
    list=use?recent:foodFind(term||'ごはん').filter(f=>!f.own||mpUnlocked()).slice(0,15).flatMap(f=>{
      const g=prior&&!f.cnt?+prior[1]:f.por[0][1],v=nutOf(f,g).map(r1);
      const a=prior&&!f.cnt?before[4]:amtText(f,g);
      return !meal34.valid(v)||a.length>20?[]:[['',day,slot,f.n,a,...v]];
    });
    field('PickHint').textContent=use?'最近の記録 ・ 記録した量のまま選べます。':!list.length?'候補がありません。食品名を短くしてください。':prior?'g表示の食品は入れ替え前の重さで試算します。ほかは表示の1回分です。':'表示の1回分を追加します。量は後から変更できます。';
    field('Db').innerHTML=list.map((x,i)=>'<button type="button" data-swap38="'+i+'">'+esc(x[3])+'　'+esc(x[4])+'<small>'+display(x.slice(5))+(before?'　差 '+pp(r1(x[5]-before[5]))+' kcal':'')+'</small></button>').join('');
   }
   field('Find').oninput=found;found();
   field('Db').onclick=e=>{const k=e.target.closest('[data-swap38]');if(!k)return;add(list[+k.dataset.swap38],index,false)};
  }
  function add(x,index,member,product=null){
   remember();
   const a={...source(x,index<0?null:plate[index].original,member),product};
   if(index<0)plate.push(a);else plate[index]=a;
   sub=-1;draw();
   field('List').children[index<0?plate.length-1:index]?.scrollIntoView({block:'nearest'});
  }
  function draw(){
   name('一食をアレンジ');
   const ref=chosen?fmt(chosen.d)+'　'+SLOT[chosen.slot]:'元の記録なし';
   root.innerHTML=destination()+'<div id="m38Measure"></div>'+
    '<div class="m38wide"><div><small class="m38muted">元にした食事</small><b>'+ref+'</b></div>'+(sessions.length?button('Choose','別の食事'):'')+'</div>'+
    (plate.length?'<small class="m38muted">食品名で入れ替え・量の調整。右端で今回は除外。</small>':'<p>まだ記録がないときは「一品足す」から始めます。</p>')+
    '<div id="m38List"></div><div class="m38halves">'+button('MoreFood','＋ 一品足す')+button('FromLabel','表示から換算'+(mpUnlocked()?'':'・会員'))+'</div>'+
    (plate.length?'<div class="m38halves">'+button('Undo','編集を戻す')+button('Share','取り分ける')+'</div><div id="m38Part" hidden class="m38extra"><label>今の量を何人で等分？<input inputmode="numeric" value="2" id="m38People"></label>'+button('Divide','選択中の品を1人分にする','full35')+'<small>人数は2〜20人。各品は小数第3位に丸めます。</small></div>':'')+
    '<small class="m38muted">P たんぱく質・F 脂質・C 炭水化物（g）。日付と時間帯でまとめた内容です。記録済みの栄養値から比例計算します。</small>';
   foot.innerHTML=warn+'<small id="m38Day"></small>'+button('Go','追加内容を確認','primary35');
   field('List').innerHTML=plate.map((a,i)=>{
    const n=esc(a.x[3]),unit=esc(a.unit||'量'),visible=i===sub;

    return '<section class="m38line'+(a.off?' off38':'')+'"><div><button type="button" data-show38="'+i+'" aria-expanded="'+visible+'">'+n+'　'+(visible?'▴':'▾')+'<small id="m38Line'+i+'"></small></button>'+
     (a.base?'<input aria-label="'+n+'の量 '+unit+'" data-amt38="'+i+'" value="'+esc(a.value)+'" inputmode="decimal" maxlength="10"'+(a.off?' disabled':'')+'>':'<small>固定</small>')+
     '<button type="button" aria-label="'+n+(a.off?'を戻す':'を除外')+'" data-tick38="'+i+'">'+(a.off?'戻':'×')+'</button></div>'+
     (visible?'<div class="m38extra"><small>基準　'+n+' '+esc(a.x[4]||'量の記録なし')+'</small><small id="m38Detail"></small>'+
       (a.base?'<div class="m38short">'+[[0.5,'半量'],[1,'元の量'],[1.5,'1.5倍'],[2,'2倍']].map(([k,v])=>'<button type="button" data-times38="'+k+'">'+v+'</button>').join('')+'</div>':'<small>量が数字でないため、入れ替えか除外を選んでください。</small>')+
       (a.product?button('AdjustLabel','表示の数字を修正','full35'):'')+'<div class="m38halves">'+button('Swap','入れ替え')+button('Restore',a.original?'元の食品に戻す':'足した品を削除')+'</div></div>':'')+'</section>';
   }).join('');
   field('Destination').onchange=()=>{slot=+field('Destination').value;refresh()};
   if(field('Choose'))field('Choose').onclick=choose;
   field('MoreFood').onclick=()=>replace(-1);field('FromLabel').onclick=()=>label(-1);
   if(plate.length){
    field('Undo').disabled=!undo.length;
    field('Undo').onclick=()=>{if(undo.length){plate=undo.pop();sub=-1;draw()}};
    field('Share').onclick=()=>{const p=field('Part');p.hidden=!p.hidden;if(!p.hidden)p.scrollIntoView({block:'nearest'})};
    field('Divide').onclick=()=>{
     const n=amount(field('People').value);
     if(!Number.isInteger(n)||n<2||n>20)return notice('人数は2〜20人の整数で入力してください。');
     const edited=plate.map(a=>a.off?a:{...a,value:String(fixed(amount(a.value)/n))});
     if(!rows().length||!rows().every(Boolean)||edited.some(a=>!a.off&&(!a.base||!amountOf(a))))return notice('量を読み取れない食品があります。数字を直すか除外してください。');
     remember();plate=edited;sub=-1;draw();notice('選んだ品を'+n+'人で等分しました。');
    };
   }
   const list=field('List');
   list.onfocusin=e=>{if(e.target.matches('input'))e.target.dataset.edited38=''};
   list.oninput=e=>{
    const i=e.target.dataset.amt38;if(i===undefined)return;
    if(!e.target.dataset.edited38){remember();e.target.dataset.edited38='1';field('Undo').disabled=false}
    plate[+i].value=e.target.value;refresh();
   };
   list.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    const {show38,tick38,times38}=b.dataset;
    if(show38!==undefined){sub=sub===+show38?-1:+show38;const y=root.scrollTop;draw();root.scrollTop=y;if(sub>=0)field('Swap').scrollIntoView({block:'nearest'});return}
    if(tick38!==undefined){const a=plate[+tick38];remember();a.off=!a.off;sub=-1;const y=root.scrollTop;draw();root.scrollTop=y;return}
    if(times38!==undefined&&sub>=0){
     const a=plate[sub],next={...a,value:String(fixed(a.base*+times38)),off:false};
     if(!amountOf(next))return notice('換算後の量が範囲外です。');
     remember();plate[sub]=next;const y=root.scrollTop;draw();root.scrollTop=y;return;
    }
    if(b===field('AdjustLabel'))label(sub,plate[sub].product);
    else if(b===field('Swap'))replace(sub);
    else if(b===field('Restore')){
     remember();const a=plate[sub];
     if(a.original)plate[sub]=source(a.original);else plate.splice(sub,1);
     sub=-1;draw();
    }
   };
   at('Go').onclick=preview;refresh();
  }
  function refresh(){
   const data=rows(),good=data.length&&data.every(Boolean);
   const dayTotals=total(target);
   plate.forEach((a,i)=>{
    const x=amountOf(a);
    field('Line'+i).textContent=a.off?'今回は除外':x?(x[4]||'量なし')+' ・ '+number(x[5])+' kcal':'量を確認（'+(a.unit||'数値')+'）';
    if(i===sub)field('Detail').textContent=x?display(x.slice(5)):'0より大きい数字を入力してください。';
   });
   at('Go').disabled=!good;
   notice(!data.length?'':!good?'量は0より大きい数字で小数3桁まで。保存できる範囲か確認してください。':'');
   field('Measure').innerHTML=good?meter(total(data),chosen?total(chosen.xs):null,'今回の'+data.length+'品'+(chosen?' ・ 下段は元の一食との差':'')):'';
   at('Day').textContent=good?'追加後の日計　'+number(dayTotals[0]+total(data)[0])+' kcal ・ P '+number(dayTotals[1]+total(data)[1])+'g':'';
   at('Go').textContent=good?SLOT[slot]+'に入れる '+data.length+'品を確認':'食品と量を選択';
  }
  function preview(){
   const xs=rows();
   if(!xs.length||xs.some(x=>!x))return;
   if(requiresMember()&&!mpUnlocked())return locked();
   name('記録する内容');
   const existing=target.filter(x=>x[2]===slot);
   const dup=xs.filter((x,i)=>existing.some(y=>y[3]===x[3])||xs.slice(0,i).some(y=>y[3]===x[3]));
   root.innerHTML='<h3>'+signed()+' に追加</h3>'+meter(total(xs),null,'今回の'+xs.length+'品')+
    xs.map(x=>'<div class="m38section"><b>'+esc(x[3])+' '+esc(x[4])+'</b><small>'+display(x.slice(5))+'</small></div>').join('')+
    '<div class="m38result">記録後の日計<small>'+display(total([...target,...xs]))+'</small></div>'+
    (dup.length?'<label class="m38check"><input id="m38Dupe" type="checkbox"><span>同名の食品（'+esc([...new Set(dup.map(x=>x[3]))].join('、'))+'）を重ねて追加します</span></label>':'')+
    '<small>元の食事と現在の記録はそのまま残ります。実際に食べた量を確認してください。</small>';
   foot.innerHTML=warn+'<div class="m38halves">'+button('Back','編集に戻る')+button('Record','この内容で記録','primary35')+'</div>';
   const save=at('Record');
   if(field('Dupe')){save.disabled=true;field('Dupe').onchange=()=>{save.disabled=!field('Dupe').checked}};
   at('Back').onclick=draw;
   const stale=()=>{
    const all=foods();
    if(stamp(all.filter(x=>x[1]===day))!==stamp(target))return true;
    return chosen&&stamp(chosen.xs)!==stamp(all.filter(x=>x[1]===chosen.d&&x[2]===chosen.slot&&regular(x)));
   };
   save.onclick=()=>{
    if(saved||!el.open||field('Dupe')&&!field('Dupe').checked)return;
    if(requiresMember()&&!mpUnlocked())return locked();
    if(target.some(x=>!regular(x)))return notice('合計だけが引き継がれた日には重ねて追加できません。');
    if(stale())return notice('画面を開いた後に記録が変わりました。閉じて元の記録を確認してください。');
    const oldDay=NU.d,oldSlot=NU.slot;
    NU.d=day===today()?0:day;NU.slot=slot;
    if(!putFood(xs.map(x=>[x[3],x[4],x.slice(5)]))){NU.d=oldDay;NU.slot=oldSlot;return notice(NOSAVE)}
    saved=true;save.disabled=true;
    if(here){redoBody();close();$('nuHits')?.scrollIntoView({block:'center'})}
    else{NU.d=oldDay;NU.slot=oldSlot;name('食事を記録しました');root.innerHTML='<p>'+signed()+'に記録しました。</p><a href="#food" class="jump35">食事を開く</a>'}
   };
  }


  function label(index=-1,product=null){
   if(!mpUnlocked())return locked();
   name(product?'商品表示を修正':'商品表示から換算');
   const prior=dirty,own=eat().own.slice();
   let changed=false,pinned=null;
   const back=()=>{if(!changed||confirm('換算途中の入力を破棄しますか？')){dirty=prior;draw()}};
   const item=(id,title,style='',placeholder='')=>'<label>'+title+'<input inputmode="decimal" autocomplete="off" id="m38'+id+'" maxlength="10" placeholder="'+placeholder+'" '+style+'></label>';
   root.innerHTML='<div class="m38wide"><b>'+(index>=0?'入れ替え　'+esc(plate[index].x[3]):signed()+'の一品')+'</b>'+button('Cancel','食事へ')+'</div>'+
    (own.length?'<details id="m38Library"><summary>登録済みの商品から入力</summary><select id="m38Own" aria-label="残してある食品"><option value="">商品を選ぶ</option>'+own.map((x,i)=>'<option value="'+i+'">'+esc(x[0])+'　'+esc(x[1])+'</option>').join('')+'</select></details>':'')+
    '<label>商品名<input id="m38Name" maxlength="40" autocomplete="off" placeholder="例　高たんぱくヨーグルト"></label>'+
    '<div class="m38pair"><label>表示の基準<select id="m38By"><option value="g">100g 当たり</option><option value="cup">1個当たり（g）</option><option value="ml">100ml 当たり</option><option value="bottle">1本当たり（ml）</option><option value="unit">1個・重さ不明</option></select></label>'+
    item('Size','<span id="m38SizeText"></span>','','例　113')+'</div>'+
    '<div class="m38stats">'+[['K','kcal'],['P','たんぱく質'],['F','脂質'],['C','炭水化物']].map(([k,v])=>item(k,v,'',k==='K'?'kcal':'g')).join('')+'</div>'+
    '<small class="m38muted">上の基準の表示値をそのまま入力。0gも「0」と入力します。</small>'+
    '<div class="m38pair"><label>量の決め方<select id="m38How"><option value="eat">食べた量</option><option value="count">個数で入力</option><option value="left">残した量</option></select></label>'+
    item('Amount','<span id="m38Unit"></span>')+'</div>'+
    '<div class="m38short" id="m38Quick">'+[[.5,'半分'],[1,'1つ分'],[1.5,'1.5個'],[2,'2つ分']].map(([k,v])=>'<button type="button" data-portion38="'+k+'">'+v+'</button>').join('')+'</div>'+
    '<div id="m38Sample" aria-live="polite"></div><div class="m38note" id="m38Issue"></div>'+
    '<label class="m38check" id="m38CheckBox" hidden><input type="checkbox" id="m38Check">基準量と商品の表示を再確認しました</label>'+
    '<div id="m38Base" class="m38result" hidden></div><div id="m38Pinned"></div><div class="m38halves">'+button('Pin','比較用に控える')+button('Reset','次の商品を入力')+'</div>'+
    '<small class="m38muted">商品の表示値に基づく試算です。食事への追加で商品マスターは変更しません。比較用の控えはこの画面だけに残ります。</small>';
   foot.innerHTML=warn+button('Use',index>=0?'この商品に入れ替える':'食事の編集に追加','primary35');
   const val=k=>field(k).value,set=(k,x)=>{field(k).value=x};
   const by=()=>val('By'),unit=()=>by()==='unit'?'個':by()==='g'||by()==='cup'?'g':'ml';
   const each=()=>['cup','bottle','unit'].includes(by()),pack=()=>by()==='unit'?1:amount(val('Size'));
   const base=()=>each()?pack():100;
   function fields(reset=false){
    const u=unit(),none=u==='個';
    field('Size').parentElement.hidden=none;field('SizeText').textContent='1'+(u==='ml'?'本':'個')+'の量（'+u+'）'+(each()?'':' 任意');
    field('How').options[1].textContent=u==='ml'?'本数で入力':'個数で入力';
    field('How').options[0].disabled=field('How').options[2].disabled=none;
    if(reset||none){set('How',each()?'count':'eat');if(reset)set('Amount',each()?1:100)}
    const count=val('How')==='count',name=u==='ml'?'本':'個';
    field('Unit').textContent=count?name+'数':(val('How')==='left'?'残り':'摂取量')+'（'+u+'）';
    [...field('Quick').children].forEach((b,i)=>{b.textContent=i===0?'半分':b.dataset.portion38+name;b.disabled=!(pack()>0)});
   }
   const packText=(v,u)=>fixed(v)+u;
   function calc(){
    const n=val('Name').trim(),basis=base(),size=pack(),v=['K','P','F','C'].map(k=>amount(val(k))),how=val('How'),a=amount(val('Amount')),u=unit();
    if(!n||n===DAYSUM||n.length>40)return {error:'商品名を入力してください。'};
    if(!(basis>0&&basis<=100000)||((how!=='eat'||val('Size').trim())&&by()!=='unit'&&!(size>0&&size<=100000)))return {error:'商品の内容量を入れてください。量が不明なら「1個・重さ不明」を選びます。'};
    if(!meal34.valid(v))return {error:'kcal、たんぱく質、脂質、炭水化物の4つを表示どおり入力してください。'};
    if(!Number.isFinite(a)||a<0||how!=='left'&&!a)return {error:'食べた量は0より大きい数で入力します。残りは0でも記録できます。'};
    if(how==='left'&&!(a<size))return {error:'残した量は1個分の内容量より少なくしてください。'};
    const taken=fixed(how==='count'?a*size:how==='left'?size-a:a),mult=taken/basis,scaled=v.map(x=>r1(x*mult));
    if(!(taken>0&&taken<=100000)||!meal34.valid(scaled))return {error:'換算値が大きすぎるか、量が小さすぎます。単位を確認してください。'};
    const text=packText(taken,u);
    const caution=(!labelOk({k:v[0],p:v[1],f:v[2],c:v[3]})||!v[0]&&v.slice(1).some(Boolean))?'表示のkcalとP・F・Cからの概算が異なります。表示の基準が同じか確認してください。':u==='g'&&v[1]+v[2]+v[3]>basis+1?'表示の合計が基準重量より多くなっています。1個と100gを取り違えていないか確認してください。':'';
    return {x:['',day,slot,n,text,...scaled],n,u,v,amount:taken,mult,scale:packText(basis,u),warning:caution,per100:u==='個'?null:v.map(x=>r1(x*100/basis)),unitP:v[0]?r1(v[1]*100/v[0]):null};
   }
   function paint(){
    if(!mpUnlocked())return locked();
    const data=calc(),p=field('Pinned'),ready=!data.error;
    field('Issue').textContent=(!ready&&changed?data.error:'')||data.warning||'';
    field('CheckBox').hidden=!data.warning;
    const enabled=ready&&(!data.warning||field('Check').checked);
    at('Use').disabled=field('Pin').disabled=!enabled;
    field('Sample').innerHTML=ready?meter(data.x.slice(5),'','食べた '+data.x[4]+' ・ 表示 '+data.scale+' の '+fixed(data.mult)+'倍'):'';
    field('Base').hidden=!ready;
    if(ready){
     const base=data.per100?'100'+data.u+'当たり　'+display(data.per100):'重量が不明のため、100g換算は行いません。';
     field('Base').innerHTML=base+'<small>'+(data.unitP===null?'0 kcal のため100 kcal換算はありません。':'100 kcal 当たりのたんぱく質　'+number(data.unitP)+'g')+'</small>';
    }
    p.innerHTML=pinned?'<div class="m38result"><b>控え　'+esc(pinned.n)+'</b><small>'+esc(pinned.x[4])+' ・ '+display(pinned.x.slice(5))+'</small><small id="m38Diff"></small></div>'+button('Drop','控えを外す','full35'):'';
    if(pinned){
     if(ready)field('Diff').textContent=data.per100&&pinned.per100&&data.u===pinned.u?'入力中 − 控え（100'+data.u+'当たり）　'+data.per100.map((x,i)=>units[i]+' '+pp(r1(x-pinned.per100[i]))).join(' ・ '):'重さ・容量の基準が揃わないため、100単位での比較はしません。';
     field('Drop').onclick=()=>{pinned=null;paint()};
    }
   }
   function modify(){
    field('Check').checked=false;changed=dirty=true;fields();paint();
   }
   field('Cancel').onclick=back;
   if(own.length)field('Own').onchange=()=>{
    const id=val('Own');if(id==='')return;
    if(changed&&!confirm('入力中の表示値を選択した商品に置き換えますか？'))return;
    const [n,_,g,...v]=own[+id];set('Name',n);set('By',g?'cup':'unit');set('Size',g||'');['K','P','F','C'].forEach((k,i)=>set(k,v[i]));
    fields(true);modify();field('Library').open=false;
   };
   field('By').onchange=()=>{set('Size','');fields(true);modify()};
   field('How').onchange=()=>{set('Amount',val('How')==='count'?1:'');modify()};
   field('Check').onchange=paint;
   root.querySelectorAll('input:not([type=checkbox])').forEach(inp=>inp.oninput=modify);
   field('Quick').onclick=e=>{const b=e.target.closest('[data-portion38]');if(!b)return;set('How','count');set('Amount',b.dataset.portion38);modify()};
   field('Pin').onclick=()=>{const p=calc();if(!p.error&&mpUnlocked()){pinned=p;paint();field('Pinned').scrollIntoView({block:'nearest'})}};
   field('Reset').onclick=()=>{
    if(changed&&!confirm('比較用の控えを残し、換算欄を空にしますか？'))return;
    for(const k of ['Name','Size','K','P','F','C'])set(k,'');
    if(own.length)set('Own','');
    set('By','g');field('Check').checked=false;changed=false;dirty=prior;fields(true);paint();root.scrollTop=0;
   };
   const keys=['Name','By','Size','K','P','F','C','How','Amount'];
   at('Use').onclick=()=>{
    if(!mpUnlocked())return locked();
    const info=calc();
    if(info.error||info.warning&&!field('Check').checked)return paint();
    add(info.x,index,true,{...Object.fromEntries(keys.map(k=>[k,val(k)])),base:base(),raw:info.v.slice()});
   };
   if(product){
    keys.forEach(k=>set(k,product[k]));
    const row=amountOf(plate[index]);
    if(row&&row[4]!==plate[index].x[4]){
     set('How',unit()==='個'?'count':'eat');set('Amount',plate[index].value);
    }
    fields();paint();
   }else{fields(true);paint()}
  }
  if(mode==='label')label();
  else{loadMeal(sessions.find(g=>g.slot===slot)||sessions[0]);draw()}
 }
 document.addEventListener('click',e=>{const b=e.target.closest('[data-meal38]');if(b)open(b.dataset.meal38)});
 return {link,open};
})();
