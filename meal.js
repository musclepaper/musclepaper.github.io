// 食事のコーチ：今日の献立（次に食べるもの・押すだけの記録）、押して選ぶ食品、PFCだけの入力、カレンダーへの登録
// 献立の量は body.js の mealsOf が目標から計算する。残りの食事は、もう食べた分に合わせて自動で直す

// ===== 今日の献立 =====
const eatP = () => { const e = eat(), P = prepOf(); return e.goal && e.goal.prep && P ? P : { up: 420, bed: 1380, tr: "", meals: 4, ...(e.day || {}) }; };
const didNow = () => { const d = eat().did; return d && d[0] === today() ? d : [today(), [], [], []]; };
const mealFoods = m => [...m.list.map(([f, g]) => [f.n, `${g}g`, nutOf(f, g)]), ...(m.powder ? [[`プロテイン（たんぱく質${m.powder}g分・目安）`, "", [m.powder * 5, m.powder, m.powder * .08, m.powder * .12]]] : [])];
const mealSlot = m => { const h = m.m % 1440 / 60; return h >= 4 && h < 10.5 ? 0 : h < 15 && h >= 10.5 ? 1 : h >= 17 ? 2 : 3; };
// 献立は「今日」専用。前日から画面を開いたままの場合は意図しない日付に書き込まない。
function mealDay67(btn) {
  const day=Number(btn.closest('[data-meal67-day]')?.dataset.meal67Day);
  if(btn.isConnected && day===today())return true;
  btn.textContent='日付が変わりました。開き直してください';
  return false;
}
function mealConfirm67(m,done=false){
  const slot=mealSlot(m),xs=foods().filter(x=>x[1]===today()&&x[2]===slot);
  const same=mealFoods(m).every(([name,amount,values])=>{
    const j=xs.findIndex(x=>x[3]===name.slice(0,40)&&x[4]===amount.slice(0,20)&&values.every((v,i)=>r1(v)===x[i+5]));
    if(j<0)return false;
    xs.splice(j,1);return true;
  });
  return (!done&&!same)||window.confirm('今日の'+SLOT[slot]+'に'+(same?'同じ内容の':'この食事の')+'記録があります。さらにもう1食分追加しますか？');
}
function markMeal67(i){
  const o=eat(), d=didNow();
  o.did=[today(),[...new Set([...d[1],i])],d[2].filter(j=>j!==i),d[3]];
  NU.lastMeal=i;NU.lastIds=(NU.last||[]).join();
  return saveEat(o);
}
function eatMeal(m) {
  const d=NU.d,s=NU.slot;
  try{NU.d=0;NU.slot=mealSlot(m);return putFood(mealFoods(m))}
  finally{NU.d=d;NU.slot=s}
}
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
  const top = M.full || i === undefined ? `<h2>今日の献立はおしまい！</h2><p>${M.full ? "記録量に合わせ、残りの献立の提案を終了しました。目標との正確な差は食事合計で確認できます。" : "また明日、ここに出します。"}</p>` : `<h2>${hm(m.m)}<small>${i + 1}食目${m.l.length ? `・${m.l.join("・")}` : ""}${m.m + 45 < now ? "（すぎています）" : ""}</small></h2>${mealLines(m)}<p class="note">献立のPFC目安　P${m.p} F${m.f} C${m.c}（約${yen(mealK(m))} kcal）<br>下のボタンで入る食品の合計　<b>${meal67.point(mealFoods(m).reduce((a,x)=>a+r1(x[2][0]),0))} kcal</b></p><div class="btns"><button class="btn main" type="button" data-ndid="${i}">これを食べた</button><button class="btn" type="button" data-nalt="${i}">ほかの献立</button><button class="btn" type="button" data-nskip="${i}">食べない</button></div>`;
  return `<div class="sec"><div class="play coachbox" data-meal67-day="${today()}"><p class="note">${i === undefined || M.full ? "今日の献立" : "次に食べるもの"}</p>${top}${M.full && !M.done.length && !M.skip.length ? "" : all}${set}${cal}<p class="note">ちがうものを食べたら、下から入れてください。残りの献立の量が、自動で変わります。</p></div></div>`;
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
const photoBox = () => `<div class="btns"><a class="btn" href="#label">袋の成分表示を読む（会員）</a><button type="button" class="btn" data-pfc66>数字を直接入力</button><a class="btn" href="#ownfood">商品の数字を残しておく</a></div><p class="note">数字は「栄養成分表示」を写してください。料理だけの写真からは量や材料を判定できません。上の検索欄で食品名と量を入力できます。</p><details><summary>別のアプリで見積もった結果を使う</summary><p class="note">GeminiやChatGPTなど、いつも使っているAIアプリに写真と下の文を送って、返ってきた文をここに貼ると、そのまま入ります。</p><div class="btns"><button class="btn" type="button" data-ncopy="1">AIに送る文をコピー</button></div><textarea id="nuPaste" rows="3" autocomplete="off" placeholder="カレーライス 750kcal P20 F25 C110" aria-label="AIの返事を貼る"></textarea><p class="note">AIの見積もりは、量を大きくまちがえることがあります。写真はこのサイトには送られません。外部サービスへ送る場合は、個人情報にご注意ください。</p></details>`;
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
  if (D.ndid) {
    if(!mpUnlocked()||!mealDay67(b))return;
    const g=goalOn(today()),i=+D.ndid;
    if(!g)return;
    const M=dayMeals(foods().filter(x=>x[1]===today()),g),m=M.ms[i];
    if(!m||!M.left.includes(i)||M.full){redoBody();return}
    if(!mealFoods(m).length){b.textContent='計上できる食品がありません';return}
    if(!mealConfirm67(m))return;
    b.disabled=true;
    if(!eatMeal(m)){b.disabled=false;b.textContent='保存できませんでした';return}
    if(!markMeal67(i))NU.msg+=' 食事は保存しました。献立のチェックは未保存です。';
    redoBody();
  }
  else if (D.nskip && mpUnlocked() && mealDay67(b)) { mark(d => d[2].push(+D.nskip)); redoBody(); }
  else if (D.nalt && mpUnlocked() && mealDay67(b)) { const i = +D.nalt; mark(d => { while (d[3].length <= i) d[3].push(0); d[3][i] = (d[3][i] + 1) % 20; }); redoBody(); }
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
 const link=()=>'<div style="display:grid;grid-template-columns:1.35fr 1.3fr 1fr;gap:5px;margin:6px 0 9px">'+[['past','前の食事をアレンジ'],['label','表示から換算'+(mpUnlocked()?'':'・会員')]].map(([k,n])=>'<button type="button" class="chip" data-meal38="'+k+'" aria-label="'+n+'" style="flex:1;min-width:0;font-size:13px;padding:5px 2px;min-height:41px;white-space:normal;justify-content:center"><span style="word-break:keep-all">'+n.replace('をア','を<wbr>ア').replace('・会員','<wbr>・会員')+'</span></button>').join('')+'<button type="button" class="chip" data-meal41 style="min-width:0;font-size:13px;padding:5px 2px;min-height:41px;white-space:normal;justify-content:center">作り置き</button></div>';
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

// 作り置き。材料は表示前の値で合計し、食事に残す一品だけ最後に丸める。
// 保存した仕込みは材料を固定。食事IDの先頭で同じ仕込みの実績を集約し、別の残量台帳は持たない。
window.meal41=(()=>{
 const key='mp-cook41-v1',max=24,stamp=JSON.stringify;
 const fmt=v=>r1(v).toLocaleString('ja-JP'),round=x=>Math.round((x+Number.EPSILON)*1000)/1000;
 const number=s=>{const t=String(s??'').normalize('NFKC').trim();return /^(?:\d{1,6}(?:\.\d{1,3})?|\.\d{1,3})$/.test(t)?+t:NaN};
 const valid=n=>Number.isFinite(n)&&n>0&&n<=100000;
 const text=v=>fmt(v[0])+' kcal ・ P '+fmt(v[1])+'　F '+fmt(v[2])+'　C '+fmt(v[3]);
 const metric=(v,label)=>'<div class="b41meter"><small>'+label+'</small><div>'+v.map((x,i)=>'<span><small>'+['kcal','P g','F g','C g'][i]+'</small><b>'+fmt(x)+'</b></span>').join('')+'</div></div>';
 const times=(v,x)=>v.map(a=>a*x);
 const value=x=>times(x.v,number(x.qty)/x.base);
 const total=r=>r.rows.reduce((s,x)=>value(x).map((v,i)=>s[i]+v),[0,0,0,0]);
 const units=x=>x.g?'g':'回分';
 const named=n=>typeof n==='string'&&!!n.trim()&&n!==DAYSUM&&n.length<=40;
 const allowed=r=>r&&named(r.name)&&(r.held===undefined||Number.isFinite(r.held)&&r.held>=0&&r.held<=(r.ready||r.count))&&Number.isInteger(r.count)&&r.count>0&&r.count<=100&&(!r.ready||valid(r.ready))&&Array.isArray(r.rows)&&r.rows.length>0&&r.rows.length<=30&&r.rows.every(x=>x&&named(x.n)&&Array.isArray(x.v)&&meal34.valid(x.v)&&valid(x.base)&&valid(number(x.qty))&&meal34.valid(value(x)));
 const prefix=r=>'b41'+r.id;
 const related=(xs,r)=>r.id?xs.filter(x=>x[0].startsWith(prefix(r))):[];
 const tag=()=>newId().slice(-10);
 const shelf=()=>{
  const rows=load(key,[]);
  if(!Array.isArray(rows)||rows.some(r=>!allowed(r)||!/^[a-z0-9]{10}$/.test(r.id)||!Number.isInteger(r.day)||r.day<18000||r.day>40000))return null;
  return rows;
 };
 const ratio=(r,x)=>{
  const m=x[4].match(/^(\d+(?:\.\d{1,10})?)(g|食分|%)$/);
  if(!m)return NaN;
  return Number(m[1])/(m[2]==='g'?r.ready:m[2]==='食分'?r.count:100);
 };
 const used=(r,xs)=>xs.reduce((s,x)=>s+ratio(r,x),0);
 const kept=r=>(r.held||0)/(r.ready||r.count);
 const portion=(r,k)=>round(k*r.count)+'食分'+(r.ready?' ・ '+round(k*r.ready)+'g':'');
 const button=(op,t,c='',off=false)=>'<button type="button" data-b41="'+op+'" class="'+c+'"'+(off?' disabled':'')+'>'+t+'</button>';
 const input=(id,label,v='',hint='')=>'<label>'+label+'<input type="text" inputmode="decimal" autocomplete="off" id="b41'+id+'" maxlength="10" value="'+esc(String(v))+'" placeholder="'+hint+'"></label>';
 const options=(a,v)=>a.map(([k,t])=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+t+'</option>').join('');
 const css='#meal41[open]{display:flex;flex-direction:column;overflow:hidden}#meal41 .head35{position:static;flex:none}#meal41 .main35{overflow:auto;overscroll-behavior:contain;flex:1 1 auto;display:grid;gap:10px;align-content:start;padding-bottom:10px}'+
  '#meal41 *{min-width:0}#meal41 .b41foot{flex:none;display:grid;gap:6px;border-top:1px solid var(--line);padding:10px 12px max(10px,env(safe-area-inset-bottom))}#meal41 .b41foot:empty{display:none}#meal41 .b41foot .primary35{min-height:48px;font-size:16px}'+
  '#meal41 .b41box{display:grid;gap:8px;border:1px solid var(--line);border-radius:15px;padding:10px;background:var(--panel)}#meal41 .b41grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}#meal41 .b41row{display:flex;align-items:center;gap:7px;justify-content:space-between}#meal41 .b41row button{flex-shrink:0}#meal41 small{color:var(--sub);line-height:1.42}#meal41 .b41line{display:grid;grid-template-columns:1fr minmax(60px,24%) auto;align-items:center;gap:6px;padding:8px 0;border-bottom:1px solid var(--line)}#meal41 .b41line input{text-align:right;padding:6px}#meal41 .b41line button{padding:5px 8px}'+
  '#meal41 .b41meter{border-radius:16px;font-variant-numeric:tabular-nums;color:#fff;background:linear-gradient(118deg,#0d5145,#153444);padding:11px 12px}#meal41 .b41meter small{color:#c8ebe5}#meal41 .b41meter>div{display:grid;grid-template-columns:1.28fr repeat(3,1fr);gap:4px;margin-top:6px}#meal41 .b41meter b{display:block;font-size:17px;line-height:1.25}'+
  '#meal41 label{display:grid;gap:3px}#meal41 .b41line label{text-align:center;line-height:1.2}#meal41 :is(select,input){background:var(--bg);color:var(--ink)}#meal41 .b41results button{display:block;text-align:left;padding:9px 10px;width:100%;margin:6px 0}#meal41 .b41results button small{font-weight:400}#meal41 .b41check{display:flex;align-items:center;gap:7px;min-height:44px;font-size:14px}#meal41 .b41check input{width:21px;height:21px;flex-shrink:0;accent-color:#086458}#meal41 .b41bar{background:#d2e5e1;height:9px;border-radius:9px;overflow:hidden}#meal41 .b41bar i{display:block;height:100%;background:#007868}'+
  '@media(max-width:360px){#meal41 .b41meter b{font-size:15px}#meal41 .b41box{padding:8px}#meal41 button:not(.btn){font-size:13px;padding:6px}}@media(max-height:500px){#meal41[open]{display:block;overflow:auto}#meal41 .main35{overflow:visible}}';
 function open(){
  const pane=localPane35('meal41','作り置き',css);if(!pane)return;
  const {root,el,close}=pane,foot=document.createElement('div');foot.className='b41foot';el.append(foot);
  const f=id=>el.querySelector('#b41'+id),op=k=>el.querySelector('[data-b41="'+k+'"]'),val=k=>f(k).value;
  const warn=t=>{if(f('Warn'))f('Warn').textContent=t};
  const actions=h=>{foot.innerHTML='<div class="notice35" id="b41Warn" role="status"></div>'+h};
  const paint=(t,h)=>{el.querySelector('.head35 b').textContent=t;root.innerHTML=h;root.scrollTop=0};
  const day=location.hash==='#food'?(NU.d||today()):today();
  const empty=()=>({name:'',rows:[],ready:'',count:'4',gross:'',tare:'',weigh:false});
  let r=empty(),stage='build',undo=[],dirty=false,member=false,choice=[],locked=false,priorWeigh=null,check=null;
  let dest=day,slot=NU.slot<0?slotNow():NU.slot,which='',raw='',plate='',left='',editing=null,snapshot=[];
  const ask=()=>!dirty||confirm('まだ保存していない作り置きの入力を破棄しますか？');
  el.querySelector('[data-close35]').onclick=()=>{if(ask())close()};
  el.oncancel=e=>{if(!ask())e.preventDefault()};
  const resume=()=>{if(el.open&&!document.hidden&&access()&&stage==='find')hits()};
  document.addEventListener('visibilitychange',resume);
  el.addEventListener('close',()=>document.removeEventListener('visibilitychange',resume),{once:true});
  function access(){
   if(locked)return false;
   if((member||r.id||r.rows.some(x=>x.member))&&!mpUnlocked()){
    locked=true;dirty=false;paint('作り置き','<p>保存した仕込みと登録商品を使うには会員連携が必要です。食事への追加はしていません。</p>');
    actions(button('close','閉じる'));return false;
   }
   return true;
  }
  function remember(all=false){undo.push(stamp(all?r:{rows:r.rows}));if(undo.length>20)undo.shift();dirty=true}
  function resize(){
   const a=number(r.count),b=number(val('People'));
   if(!Number.isInteger(a)||a<1||a>100||!Number.isInteger(b)||b<1||b>100||a===b)return warn('変更前後に異なる1〜100の整数を入力してください。');
   const next=r.rows.map(x=>({...x,qty:round(number(x.qty)*b/a)}));
   if(next.some(x=>!valid(x.qty)||!meal34.valid(value(x))))return warn('材料の量が範囲を外れます。手動で見直してください。');
   if(!confirm(a+'食分 → '+b+'食分に材料を一括調整します。出来上がりの重さは空欄に戻しますか？'))return;
   remember(true);r.rows=next;r.count=String(b);r.weigh=false;r.ready=r.gross=r.tare='';build();
   warn(b+'食分に変更しました。計量後に出来上がりの重さを入力できます。');
  }
  const validate=()=>{
   const n=number(r.count),weight=r.weigh?number(r.gross)-number(r.tare):number(r.ready);
   if(!named(r.name.trim()))return '料理名を入力してください。';
   if(!r.rows.length)return '材料を追加してください。';
   if(!r.rows.every(x=>valid(number(x.qty))&&meal34.valid(value(x))))return '各材料の量と単位を確認してください。';
   if(!Number.isInteger(n)||n<1||n>100)return '分ける数は1〜100の整数で入力してください。';
   if(r.weigh&&(!valid(number(r.gross))||!(number(r.tare)>=0)||!(weight>0)))return '容器込みの重さより軽い容器の重さを入力してください。';
   if((r.weigh||r.ready!=='')&&!valid(round(weight)))return '出来上がりは0より大きく、100,000g以内です。';
   if(!total(r).some(x=>x>0))return '栄養値のある材料を1品以上追加してください。';
   return '';
  };
  function normalize(){
   const ready=r.weigh?round(number(r.gross)-number(r.tare)):r.ready!==''?number(r.ready):0;
   return {name:r.name.trim(),rows:r.rows.map(x=>({...x,qty:number(x.qty)})),count:number(r.count),ready};
  }
  function build(){
   stage='build';member=false;editing=null;
   const saved=mpUnlocked()?shelf():[];
   paint('作り置き ・ 材料',
    (saved?.length?button('list','保存した仕込みを開く（'+saved.length+'）'):'')+
    '<label>料理名<input id="b41Name" maxlength="40" autocomplete="off" placeholder="例　鶏と野菜の炊き込みご飯" value="'+esc(r.name)+'"></label>'+
    '<div id="b41Total"></div>'+
    '<div><div class="b41row"><b>材料 '+r.rows.length+' 品</b>'+button('undo','1つ戻す','',!undo.length)+'</div>'+
    r.rows.map((x,i)=>'<div class="b41line"><div><b>'+esc(x.n)+'</b><small id="b41Value'+i+'"></small></div>'+
     '<label><input type="text" inputmode="decimal" aria-label="'+esc(x.n)+'の量" maxlength="10" data-qty41="'+i+'" value="'+esc(String(x.qty))+'">'+units(x)+'</label>'+button('del'+i,'外す')+'</div>').join('')+'</div>'+
    button('find','＋ 材料を追加',r.rows.length?'':'primary35',r.rows.length>=30)+
    '<div class="b41box"><div class="b41grid">'+input('Count','何食分に分ける？',r.count,'例 4')+
     '<div id="b41Net">'+input('Weight','出来上がり（g）',r.ready,'不明は空欄')+'</div></div>'+
     '<label class="b41check"><input type="checkbox" id="b41Scale"'+(r.weigh?' checked':'')+'>容器の重さを引く</label>'+
     '<div id="b41TareBox" class="b41grid">'+input('Gross','容器込み（g）',r.gross)+input('Tare','空の容器（g）',r.tare)+'</div>'+
     '<small id="b41Portions"></small>'+
     (r.rows.length?'<details><summary>食数に合わせて材料も増減</summary><small>変更前の食数を上に入力。新しい食数に比例させて全材料を調整します。小数第3位まで。</small><div class="b41grid">'+input('People','新しい食数')+button('resize','一括調整')+'</div></details>':'')+'</div>'+
     '<small>出来上がりは容器を除いた重さ。gで取り分けるときに入力します。水分で変わるため材料の重さは自動で使いません。</small>'+
    '<details><summary>計算方法と会員機能</summary><p>材料の合計を全体に均等に配分します。調理中の流出や盛り付けの偏りは補正できません。Pはたんぱく質、Fは脂質、Cは炭水化物です。</p><p>今回の取り分けと食事への記録は無料。繰り返し使う仕込みの保存と登録商品は会員向けです。</p></details>');
   actions(r.rows.length?'<div class="b41grid">'+button('serve','食べた分を計算','primary35')+button('split54','お弁当の小分け')+'</div>':button('serve','食べた分を計算','primary35'));
   preview();
  }
  function preview(){
   const err=validate(),v=total(r);
   const validRows=r.rows.length&&r.rows.every(x=>valid(number(x.qty))&&meal34.valid(value(x)));
   r.rows.forEach((x,i)=>{f('Value'+i).textContent=valid(number(x.qty))&&meal34.valid(value(x))?fmt(value(x)[0])+' kcal ・ P '+fmt(value(x)[1])+'g':'量を確認'});
   f('Total').innerHTML=validRows?metric(v,'材料の合計 ・ 料理全体'):'<small>食品を選んで、使った分量を入れます。材料を追加するとお弁当を2〜8食に小分けして記録できます。</small>';
   f('Net').hidden=r.weigh;f('TareBox').hidden=!r.weigh;
   const z=normalize();
   f('Portions').textContent=!err?'1食分　'+(z.ready?'約'+round(z.ready/z.count)+'g ・ ':'')+text(times(v,1/z.count)):'';
   op('serve').disabled=!!err;if(op('split54'))op('split54').disabled=!!err;warn(dirty&&r.rows.length?err:'');
  }
  function find(){
   stage='find';
   paint('材料を追加','<label>食品名や量で検索<input type="search" id="b41Find" placeholder="例　白米200g" maxlength="48" autocomplete="off"></label>'+
    '<div class="b41grid">'+button('past','履歴から選ぶ')+button('pfc','PFCの合計で追加')+'</div>'+
    '<small id="b41Hint"></small><div class="b41results" id="b41Hits"></div>');
   actions(button('build','材料に戻る'));hits();
  }
  function hits(){
   const term=val('Find').trim(),a=foodParse(term||'ごはん');
   const amount=term.normalize('NFKC');
   if(/[、,，]/.test(amount)){choice=[];textHits('材料名と量を1品ずつ検索してください。');return}
   if(/(?:ml|cc|ミリリットル)/i.test(amount)){choice=[];textHits('mlは重さに換算できません。食品名で検索してgで入力してください。');return}
   choice=foodFind(a.q).filter(x=>!x.own||mpUnlocked()).slice(0,12).map(x=>{
    const g=x.cnt?false:true,qty=g?gramsOf(x,a):a.g?NaN:(a.n??1);
    return {n:x.n,base:g?100:1,g,qty:round(qty),v:x.v.slice(),member:!!x.own};
   });
   textHits(!choice.length?'見つかりません。食品名を短くするか、PFCの合計で追加してください。':term?'使う量を確認。追加した後にも変更できます。':'表示は例です。食品名を入力して絞り込めます。');
  }
  function textHits(hint){
   f('Hint').textContent=hint;
   f('Hits').innerHTML=choice.map((x,i)=>{
    const ok=valid(x.qty)&&meal34.valid(value(x));
    return button('pick'+i,esc(x.n)+(x.member?' ・ 登録商品':'')+'<small>'+(ok?round(x.qty)+units(x)+' ・ '+text(value(x)):'量や単位を確認')+'</small>','',!ok);
   }).join('');
  }
  function past(){
   stage='past';const seen=new Set();
   choice=[];
   for(const x of foods().slice().reverse()){
    if(x[1]>day||x[3]===DAYSUM||seen.has(x[3]+x[4]))continue;
    seen.add(x[3]+x[4]);
    const m=x[4].match(/^(\d+(?:\.\d{1,3})?)g$/),b=m&&valid(+m[1])?+m[1]:1;
    choice.push({n:x[3],g:!!m,qty:b,base:b,v:x.slice(5),member:false,sourceId:x[0]});if(choice.length===20)break;
   }
   paint('食事の履歴から追加','<small id="b41Hint"></small><div id="b41Hits" class="b41results"></div>');
   textHits(choice.length?'記録した栄養値を使います。重さが不明なものは元の量で1回分です。過去の記録は残ります。':'選べる記録がありません。');
   actions(button('find','検索に戻る'));
  }
  function pfc(){
   stage='pfc';
   paint('この材料の合計','<label>材料名<input id="b41Custom" maxlength="40"></label>'+
    '<div class="b41grid">'+input('P','たんぱく質（g）')+input('F','脂質（g）')+input('C','炭水化物（g）')+'</div>'+
    '<small>今回使う分の合計を入力。0gなら0を入れます。kcalは既存の数字入力と同じ P×4＋F×9＋C×4 の概算です。</small><div id="b41Macro"></div>');
   actions('<div class="b41grid">'+button('find','戻る')+button('custom','材料に追加','primary35')+'</div>');custom();
  }
  function custom(){
   const n=val('Custom').trim(),[p,fat,c]=['P','F','C'].map(k=>number(val(k))),v=[p*4+fat*9+c*4,p,fat,c];
   const ok=named(n)&&meal34.valid(v)&&p<=500&&fat<=500&&c<=1000&&v[0]>0;
   f('Macro').innerHTML=ok?metric(v,'この材料の合計'):'<small>名前とP・F・Cの3項目を確認してください。</small>';
   op('custom').disabled=!ok;return ok?{n,v,base:1,g:false,qty:1,member:false}:null;
  }

  // 重量・食数・割合で記録した行を同じ全量の比に戻す。編集時は元の取り分をいったん除外。
  const other=()=>related(snapshot,r).filter(x=>x[0]!==editing?.[0]);
  const available=()=>1-kept(r)-used(r,other());
  const enough=x=>x>0.000000001;
  function initialPortion(){
   which='count';raw='1';plate='';left='';editing=null;dest=day;slot=NU.slot<0?slotNow():NU.slot;
   if(available()<1/r.count)which='all';
  }
  function start(z){
   if(z)r=z;
   if(!access())return;
   if(!allowed(r))return warn('料理名・材料・分量を確認してください。');
   snapshot=foods().slice();initialPortion();serve();
  }
  const stock=(r,xs)=>{
   const rem=1-kept(r)-used(r,xs);
   return !Number.isFinite(rem)||rem< -1e-9?'記録内容を確認':!enough(rem)?r.held?'残りなし':'全量を記録済み':'残り '+portion(r,rem);
  };
  function library(){
   if(!mpUnlocked())return;
   member=true;dirty=false;stage='list';const data=shelf(),xs=foods();
   paint('保存した仕込み','<small>この端末の食事記録から残量を計算します。通常の引き継ぎコードには仕込みの材料は含まれません。</small>'+
    (data?.length?data.slice().reverse().map(x=>'<div class="b41box"><div class="b41row"><b>'+esc(x.name)+'</b><small>'+isoOf(x.day)+'</small></div><small>'+stock(x,related(xs,x))+' ・ 全'+x.count+'食</small><div class="b41grid">'+button('load'+x.id,'取り分け・修正','primary35')+button('clone'+x.id,'同じ材料で作る')+'</div><details><summary>材料と管理</summary>'+breakdown(x)+button('remove'+x.id,'仕込みだけ削除')+'</details></div>').join(''):'<p>'+(data?'保存した仕込みはありません。':'保存データを確認できないため変更できません。')+'</p>'));
   actions(button('build','材料に戻る'));
  }
  const stored=()=>shelf()?.find(x=>x.id===r.id);
  function family(){
   if(!r.id||editing||!mpUnlocked())return;
   const held=number(val('Held')),unit=r.ready?'g':'食分',max=(1-used(r,related(snapshot,r)))*(r.ready||r.count);
   if(!Number.isFinite(held)||held<0||held>max+1e-7)return warn('食事と重ならない量を0以上で入力してください。');
   if(!confirm('自分の記録に含めない累計を'+held+unit+'に変更しますか？ 食事は変更しません。'))return;
   const a=shelf(),now=foods();
   if(!a||stamp(a.find(x=>x.id===r.id))!==stamp(r)||stamp(related(now,r))!==stamp(related(snapshot,r)))return warn('別の画面で更新されました。開き直してください。');
   const z={...r,held};
   if(!allowed(z)||!keep(key,a.map(x=>x.id===r.id?z:x)))return warn(NOSAVE);
   r=z;initialPortion();dirty=false;serve();warn(held+unit+'を食事に含めず、残量だけ調整しました。');
  }
  function store(){
   if(r.id||!mpUnlocked()){warn('仕込みの保存には会員連携が必要です。今回はそのまま取り分けて記録できます。');return}
   const a=shelf();
   if(!a)return warn('仕込みデータを確認できません。既存データは変更していません。');
   if(a.length>=max)return warn('仕込みは'+max+'件までです。不要な仕込みを整理してください。');
   const z={...r,id:tag(),day:today()};
   if(!allowed(z)||a.some(x=>x.id===z.id)||related(foods(),z).length)return warn('料理名や分量を確認してください。');
   if(!keep(key,[...a,z]))return warn(NOSAVE);
   dirty=false;r=z;undo=[];serve();warn('仕込みを保存しました。まだ食事には追加していません。');
  }
  function breakdown(z){
   return '<div class="b41box">'+z.rows.map(x=>'<div><b>'+esc(x.n)+'　'+number(x.qty)+units(x)+'</b><small>'+text(value(x))+'</small></div>').join('')+'</div>';
  }
  function serve(){
   if(!access())return;
   stage='serve';check=null;
   if(!Number.isInteger(dest)||dest<18000||dest>today())dest=day;
   const v=total(r),linked=related(snapshot,r),rem=available(),supply=Number.isFinite(rem)&&enough(rem);
   const modes=[['count','食数で'],...(r.ready?[['grams','重さで'],['plate','盛り付け − 食べ残し']]:[]),['percent','全体の割合で'],['all','残り全部']];
   paint(editing?'記録した量を直す':'取り分け',
    '<div class="b41row"><b>'+esc(r.name)+'</b>'+button(r.id?'list':'revise',r.id?'保存一覧':'材料を直す')+'</div>'+
    '<div class="b41box"><div class="b41row"><span>全'+r.count+'食'+(r.ready?' ・ '+r.ready+'g':'')+'</span><b>'+fmt(v[0])+' kcal</b></div>'+
    '<small>1食分 '+(r.ready?'約'+round(r.ready/r.count)+'g ・ ':'')+text(times(v,1/r.count))+'</small>'+
    (r.id?'<div class="b41bar"><i style="width:'+Math.min(100,Math.max(0,rem*100))+'%"></i></div><b>'+stock(r,other())+'</b>':'')+
    '<details><summary>材料・全量'+(r.ready?'・100g当たり':'')+'</summary><p>全量　'+text(v)+'</p>'+(r.ready?'<p>100g　'+text(times(v,100/r.ready))+'</p>':'')+breakdown(r)+'</details></div>'+
    (r.id&&!editing?'<details><summary>家族に分けた量・廃棄分'+(r.held?'　'+r.held+(r.ready?'g':'食分'):'')+'</summary><small>自分の食事に入れず、残量から引く累計です。0で解除できます。</small><div class="b41grid">'+input('Held',r.ready?'累計（g）':'累計（食分）',r.held||0)+button('family','残量だけ更新')+'</div></details>':'')+
    (editing?'<div class="b41box"><small>修正前 '+isoOf(editing[1])+' '+SLOT[editing[2]]+' ・ '+esc(editing[4])+'。残量に元の分を戻して計算しています。</small>'+button('cancelEdit','修正をやめる')+'</div>':'')+
    (supply&&!editing?'<button id="b54Start" type="button" data-b41="split54">お弁当の小分け　2〜8食を記録 ›</button>':'')+
    (supply?'<label>食べた量<select id="b41Mode">'+options(modes,which)+'</select></label>'+
    '<div id="b41Amounts"></div><div id="b41Calc" aria-live="polite"></div>'+
    '<div class="b41grid"><label>記録日<input type="date" id="b41Day" min="'+isoOf(18000)+'" max="'+isoOf(today())+'" value="'+isoOf(dest)+'"></label><label>時間帯<select id="b41Slot">'+options(SLOT.map((n,i)=>[i,n]),slot)+'</select></label></div>':'')+
    (linked.length&&!editing?'<details '+(!supply?'open':'')+'><summary>取り分け履歴を直す（'+linked.length+'件）</summary>'+linked.slice().reverse().map(x=>'<div class="b41row"><div><b>'+isoOf(x[1])+' '+SLOT[x[2]]+' ・ '+esc(x[4])+'</b><small>'+text(x.slice(5))+'</small></div>'+button('edit'+x[0],'修正')+'</div>').join('')+'</details>':'')+
    (!r.id?button('store','仕込みを保存して残量を管理'+(mpUnlocked()?'':' ・ 会員'))+'<small>保存前でも食べた分だけ記録できます。閉じると材料と残量は残りません。</small>':
     '<small>この仕込みから追加した食事だけが残量に反映されます。通常の食事履歴で複製した分は差し引きません。</small>'));
   actions(supply?button('confirm',editing?'修正内容を確認':'食事への追加を確認','primary35'):button('again','同じ材料で次の仕込みへ','primary35'));
   if(supply)amounts();
   else warn(Number.isFinite(rem)&&rem>=-1e-9?r.held?'取り分けられる残量がありません。':'この仕込みは全量を記録済みです。':'量や単位に不整合があります。取り分け履歴で確認してください。');
  }
  function amounts(){
   f('Amounts').innerHTML=which==='all'?'<small>この仕込みの未記録分をすべて使います。</small>':
    which==='plate'?'<div class="b41grid">'+input('Plate','盛り付け（g）',plate)+input('Left','食べ残し（g）',left,'なしは0')+'</div>':
    input('Amount',which==='count'?'食数（半分は0.5）':which==='grams'?'食べた重さ（g）':'全量に対する割合（%）',raw)+
    '<div class="row35">'+(which==='count'?[.5,1,1.5,2]:which==='grams'?[50,100,150,200]:[10,25,50,75]).map(n=>button('quick'+n,n+(which==='count'?'食':which==='grams'?'g':'%'))).join('')+'</div>';
   update();
  }
  function calculate(){
   const rem=available(),u=number(raw),pl=number(plate),l=number(left);
   if(!Number.isFinite(rem)||!enough(rem))return {error:'取り分け済みの量を確認してください。'};
   if(which==='plate'&&(!valid(pl)||!Number.isFinite(l)||l<0||l>=pl||pl>rem*r.ready+1e-7))return {error:'盛り付けは残量以内で、食べ残しは0以上かつ盛り付け未満です。'};
   const a=which==='plate'?round(pl-l):u;
   const fraction=which==='all'?rem:which==='count'?a/r.count:which==='percent'?a/100:a/r.ready;
   if(!(fraction>0&&Number.isFinite(fraction)))return {error:'食べた量を0より大きい数字で入力してください。'};
   if(fraction>rem+1e-9)return {error:'残りの量を超えています。全て食べた場合は「残り全部」を選んでください。'};
   if(!Number.isInteger(dest)||dest<18000||dest>today()||!SLOT[slot])return {error:'記録日と時間帯を確認してください。'};
   const amt=which==='count'?a+'食分':which==='percent'?a+'%':which!=='all'?a+'g':allText(rem);
   if(!amt||amt.length>20)return {error:'表示できる量に分けてください。'};
   const v=total(r),calc=times(v,fraction),values=calc.map(r1);
   let adjusted=false;
   // 最後の一皿だけ、日誌の0.1単位の丸め残りを吸収。外部で大きく修正した栄養値は再配分しない。
   if(!r.held&&!enough(rem-fraction)&&other().length){
    const sums=sumOf(other());
    values.forEach((x,i)=>{
     const last=r1(r1(v[i])-sums[i]);
     if(last>=0&&last!==x&&Math.abs(last-calc[i])<=(other().length+1)*.05001){values[i]=last;adjusted=true}
    });
   }
   if(!meal34.valid(values)||!values.some(Boolean))return {error:'量が小さすぎるか、1件の記録上限を超えています。'};
   return {values,amt,fraction,after:Math.max(0,rem-fraction),adjusted};
  }
  function allText(x){
   for(const [k,s] of [[r.count,'食分'],[r.ready,'g'],[100,'%']]){
    if(k>0&&Math.abs(x-round(k*x)/k)<1e-9&&round(k*x)>0)return round(k*x)+s;
   }
   // 例：3等分とグラムを併用して、残りが割り切れないとき。
   return Number((x*100).toFixed(10))+'%';
  }
  function update(){
   const a=calculate();
   op('confirm').disabled=!!a.error;warn(a.error||'');
   f('Calc').innerHTML=a.error?'':metric(a.values,'今回 '+esc(a.amt)+' ・ 全量の約'+round(a.fraction*100)+'%')+
    '<small>今回の記録後　残り '+portion(r,a.after)+'</small>'+
    (a.adjusted?'<small>最後の一皿に、既に記録した分の丸め差を含めています。</small>':'');
  }
  function previewRecord(){
   const a=calculate();if(a.error)return warn(a.error);
   const xs=snapshot.filter(x=>x[1]===dest&&x[0]!==editing?.[0]),same=xs.some(x=>x[2]===slot&&x[3]===r.name),prior=xs.some(x=>r.rows.some(y=>y.sourceId===x[0])),dup=same||prior;
   if(xs.some(x=>x[3]===DAYSUM))return warn('合計だけの記録がある日に重ねて追加できません。');
   const id=editing?.[0]||(r.id?prefix(r)+newId().slice(-7):newId());
   const row=[id,dest,slot,r.name,a.amt,...a.values];
   if(!editing&&snapshot.some(x=>x[0]===id))return warn('もう一度確認してください。');
   stage='confirm';check={row,dup};
   const vs=sumOf([...xs,row]);
   paint(editing?'修正の確認':'追加の確認',
    '<div class="b41box"><b>'+isoOf(dest)+' ・ '+SLOT[slot]+'</b><strong>'+esc(r.name)+'　'+esc(a.amt)+'</strong><small>材料を別々に追加せず、料理1品で記録します。</small></div>'+
    metric(a.values,'食べた分')+
    (editing?'<div class="b41box"><small>修正前　'+isoOf(editing[1])+' '+SLOT[editing[2]]+' ・ '+esc(editing[4])+'</small><p>'+text(editing.slice(5))+'</p></div>':'')+
    '<div class="b41box"><b>記録後の'+SLOT[slot]+'</b><small>'+text(sumOf([...xs,row].filter(x=>x[2]===slot)))+'</small><b>記録後の日計</b><small>'+text(vs)+'</small></div>'+
    (dup?'<label class="b41check"><input id="b41Dup" type="checkbox"><span>'+(same?'同じ時間帯に同名の料理があります。':'')+(prior?'この日の食事に材料の元の記録も残ります。':'')+'重複がないか確認しました。</span></label>':'')+
    '<small>'+(r.id?'この仕込みの残り　'+portion(r,a.after):'今回は食事だけを記録します。仕込みの保存は取り分け画面からできます。')+'</small>');
   actions('<div class="b41grid">'+button('back','取り分けに戻る')+button('commit',editing?'修正する':'記録する','primary35',dup)+'</div>');
  }

  function commit(){
   if(stage!=='confirm'||!check||!el.open||!access()||check.dup&&!f('Dup').checked)return;
   const now=foods(),row=check.row;
   const relevant=xs=>xs.filter(x=>x[1]===dest||x[0]===editing?.[0]||x[0]===row[0]||r.id&&x[0].startsWith(prefix(r)));
   if(stamp(relevant(now))!==stamp(relevant(snapshot))||r.id&&stamp(stored())!==stamp(r)){
    warn('食事か仕込みが変更されました。記録せず、最新の状態を確認してください。');return;
   }
   const updated=editing?now.map(x=>x[0]===editing[0]?row:x):[...now,row];
   if(stamp(cleanFoods([row])[0])!==stamp(row))return warn('量・名前・日付を確認してください。');
   if(editing&&stamp(editedRow(now))===stamp(row))return warn('修正前と同じ内容です。');
   const priorQuery=NU.q;
   if(!meal34.record(now,updated,r.name+(editing?'の取り分けを直しました。':'を1品として追加しました。')))return warn(NOSAVE);
   stage='saved';dirty=false;check=null;markDay();
   NU.q=priorQuery;
   if(location.hash==='#food'){NU.d=dest===today()?0:dest;NU.slot=slot;redoBody()}
   close();
   if(location.hash==='#food')document.querySelector('.m34undo')?.scrollIntoView({block:'nearest'});
  }
  function editedRow(xs){return xs.find(x=>x[0]===editing?.[0])}
  // 同じ鍋の料理を、食べた分だけ複数の日・食事に記録。保存するのは既存形式の食事行だけ。
  const boxes54=(()=>{
   let rows=[],mode='',pending=null,changed=false,before=false;
   const btn=(k,t,off=false,style='')=>button('boxes-'+k,t,style,off);
   const row=(d,s)=>({day:isoOf(Math.max(18000,d)),slot:s,gross:'',tare:'',count:''});
   const parseDate=s=>s?Date.parse(s+'T00:00:00Z')/864e5:NaN;
   const goodDay=x=>Number.isInteger(x)&&x>=18000&&x<=today();
   const source=(i,k)=>'data-col54="'+k+'" data-i54="'+i+'" id="b54'+k+i+'"';
   const field=(i,k,title,hint='')=>'<label>'+title+'<input type="text" inputmode="decimal" maxlength="10" autocomplete="off" '+source(i,k)+' value="'+esc(rows[i][k])+'" placeholder="'+hint+'"></label>';
   const weights=()=>mode==='grams';
   const equal=()=>mode==='equal';
   const unit=()=>weights()?'g':'食分';
   const capacity=()=>weights()?r.ready:r.count;
   function start54(){
    if(!el.open||!access()||editing||!allowed(r)||!enough(available()))return;
    const d=goodDay(dest)?dest:today();
    rows=[row(d,slot),row(d-1,slot)];
    mode=r.ready?'grams':'count';before=dirty;changed=false;draft();
   }
   function card(x,i){
    const a=equal()?'<small>残りの '+rows.length+' 分の1</small>':weights()?'<div class="b41grid">'+field(i,'gross','容器込み（g）','重さ')+field(i,'tare','空の容器（g）','なしは空欄')+'</div>':field(i,'count','食数（半分は0.5）','食べた分');
    return '<section class="box54"><div class="b41row"><b>'+ (i+1)+'食目</b><small id="b54Net'+i+'"></small>'+btn('remove'+i,'外す',rows.length<=2)+'</div>'+
     '<div class="date54"><label>食べた日<input type="date" '+source(i,'day')+' min="'+isoOf(18000)+'" max="'+isoOf(today())+'" value="'+esc(x.day)+'"></label>'+
     '<label>時間帯<select '+source(i,'slot')+'>'+options(SLOT.map((n,j)=>[j,n]),x.slot)+'</select></label></div>'+a+'</section>'
   }
   function draft(focus=false){
    stage='boxes54';pending=null;
    const methods=[...(r.ready?[['grams','容器の重さを引いて測る']]:[]),['count','食数で指定'],['equal','残り全部を均等に分ける']];
    paint('お弁当の小分け','<div class="top54"><div class="b41row"><b>'+esc(r.name)+'</b><small>残り '+portion(r,available())+'</small></div>'+
     '<label>分け方<select id="b54Mode">'+options(methods,mode)+'</select></label>'+
     '<small>'+(equal()?'手入力の量を使わず、残り全部を均等に分けます。食数を追加すると1食分も変わります。':'食べた分だけを記録。各食の日付と量を確認してください。')+'</small></div>'+
     rows.map(card).join('')+
     '<div class="b41grid">'+btn('add','＋ 1食分',rows.length===8)+btn('clone','最後の量を複製',rows.length===8||equal())+'</div>'+
     '<details class="repeat54"><summary>1食目に合わせて一括入力</summary><small>現在の入力を置き換えます。</small>'+
     btn('week','1食目から1日ずつ前にする')+btn('slot','すべて同じ時間帯にする')+(weights()?btn('tare','空の容器をすべて同じ重さにする'):'')+'</details>'+
     '<small>2〜8食。材料の合計を各食の比率で配分します。分け方に偏りがあると実際の量とずれます。'+(r.id?'保存した仕込みの残量に反映されます。':'材料と残量は保存されません。')+'</small>');
    actions('<div class="sum54" id="b54Summary" aria-live="polite"></div><div class="b41grid">'+btn('back','1食の画面へ')+btn('check','記録を確認',true,'primary35')+'</div>');
    update54();
    if(focus)root.querySelectorAll('.box54')[rows.length-1].scrollIntoView({block:'nearest'})
   }
   // 日誌の最小単位 0.1 で合計を合わせる。各食の切り捨て分を小数部分の大きい順に戻す。
   function distribute(parts,after){
    const v=total(r),prior=other(),sums=sumOf(prior);
    let adjusted=false,priorError=false;
    const values=parts.map(()=>[]);
    v.forEach((x,j)=>{
     const raw=parts.map(p=>x*p.fraction*10),base=raw.map(n=>Math.floor(n+1e-8)),low=base.reduce((a,n)=>a+n,0);
     const order=raw.map((n,i)=>({i,frac:n-base[i]})).filter(p=>p.frac>1e-8).sort((a,b)=>b.frac-a.frac||a.i-b.i);
     const exact=raw.reduce((a,n)=>a+n,0);
     let goal=Math.max(low,Math.min(low+order.length,Math.round(exact+1e-8)));
     if(!r.held&&!enough(after)&&prior.length){
      const left=Math.round(x*10)-Math.round(sums[j]*10);
      if(left>=low&&left<=low+order.length&&Math.abs(left-exact)<=(prior.length+1)*.50001)goal=left;
      else if(left!==goal)priorError=true;
     }
     for(const p of order.slice(0,goal-low))base[p.i]++;
     base.forEach((n,i)=>{values[i].push(n/10);if(n!==Math.round(raw[i]))adjusted=true})
    });
    return {values,adjusted,priorError};
   }
   function analyze(){
    const rem=available(),parts=[];
    if(!enough(rem)||!Number.isFinite(rem)||rows.length<2||rows.length>8)return {error:'仕込みの残量を確認してください。',parts};
    let error='',sum=0;
    const warn54=(i,msg)=>{if(!error)error=(i+1)+'食目の'+msg};
    for(const [i,x] of rows.entries()){
     const d=parseDate(x.day);
     if(!goodDay(d)||isoOf(d)!==x.day||!SLOT[x.slot])warn54(i,'日付と時間帯を確認してください。');
     const gross=number(x.gross),tare=x.tare.trim()?number(x.tare):0;
     const n=weights()?round(gross-tare):number(x.count);
     if(!equal()&&(!valid(n)||weights()&&(!valid(gross)||!Number.isFinite(tare)||tare<0))){
      warn54(i,weights()?'空の容器を除いた量を正しく入力してください。':'食数を0より大きい数で入力してください。');
      parts.push(null);continue
     }
     const fraction=equal()?rem/rows.length:n/capacity();
     let amt=equal()?allText(fraction):n+unit();
     // 各食を保存後に読み戻して足しても、残量判定の誤差を超えない桁数を残す。
     const accurate=()=>Math.abs(ratio(r,[0,0,0,0,amt])-fraction)<1e-11;
     if(equal()&&!accurate())amt=Number((fraction*100).toFixed(10))+'%';
     if(!Number.isFinite(fraction)||!enough(fraction)||!amt||amt.length>20||!accurate()){
      warn54(i,'分量が細かすぎます。');parts.push(null);continue
     }
     sum+=fraction;parts.push({d,slot:x.slot,amt,fraction});
    }
    if(error)return {error,parts};
    if(sum>rem+1e-9)return {error:'残量を超えています。各食の量を確認してください。',parts};
    const after=Math.max(rem-sum,0),a=distribute(parts,after);
    for(const [i,p] of parts.entries()){
     p.values=a.values[i];
     if(!meal34.valid(p.values)||!p.values.some(Boolean))warn54(i,'量が小さすぎるか、1件の上限を超えます。');
     const existing=snapshot.filter(x=>x[1]===p.d);
     if(existing.some(x=>x[3]===DAYSUM))warn54(i,'日は合計だけの記録があるため追加できません。');
     p.same=existing.some(x=>x[2]===p.slot&&x[3]===r.name)||parts.some(q=>q!==p&&q.d===p.d&&q.slot===p.slot);
     p.source=existing.some(x=>r.rows.some(y=>y.sourceId===x[0]));
    }
    return {...a,parts,error,after,dup:parts.some(p=>p.same||p.source),sum};
   }
   const item=p=>(p.amt.endsWith('%')&&p.amt.length>8?'約'+round(p.fraction*100)+'%':p.amt)+(equal()&&r.ready&&!p.amt.endsWith('g')?'（約'+round(p.fraction*r.ready)+'g）':'');
   function fillable(a){
    if(equal()||a.parts.length!==rows.length||a.parts.filter(p=>!p).length!==1)return;
    const i=a.parts.indexOf(null),x=rows[i],k=weights()?'gross':'count';
    if(x[k].trim())return;
    const rest=available()-a.parts.reduce((s,p)=>s+(p?p.fraction:0),0),net=round(rest*capacity());
    const tare=weights()&&x.tare.trim()?number(x.tare):0,v=round(net+tare);
    if(valid(net)&&valid(v)&&Math.abs(net/capacity()-rest)<1e-11)return {i,k,v,net}
   }
   function update54(){
    const a=analyze();
    rows.forEach((x,i)=>{
     const node=el.querySelector('#b54Net'+i),p=a.parts[i];
     node.textContent=!p?'量を入力':item(p)+(p.values&&!a.error?' ・ '+fmt(p.values[0])+' kcal':'');
    });
    const out=el.querySelector('#b54Summary'),empty=rows.some(x=>!equal()&&!(weights()?x.gross:x.count));
    out.textContent=a.error?empty?'食べた量を各欄に入力してください。':a.error:rows.length+'食で '+fmt(a.values.reduce((s,v)=>s+v[0],0))+' kcal ・ 残り '+portion(r,a.after);
    out.classList.toggle('issue54',!!a.error&&!empty);
    const fill=fillable(a);
    if(fill)out.innerHTML=btn('finish','残り '+fill.net+unit()+' を'+(fill.i+1)+'食目に入れる');
    op('boxes-check').disabled=!!a.error;
    warn('')
   }
   function input54(t){
    if(stage==='review54'&&t.id==='b54Dup'){op('boxes-save').disabled=!t.checked;return}
    if(stage!=='boxes54')return;
    const k=t.dataset.col54;
    if(t.id==='b54Mode'){if(mode!==t.value){mode=t.value;changed=dirty=true;draft()}return}
    const x=rows[+t.dataset.i54];
    const next=k==='slot'?+t.value:t.value;
    if(x&&['gross','tare','count','day','slot'].includes(k)&&x[k]!==next){x[k]=next;changed=dirty=true;update54()}
   }
   function preview54(){
    const a=analyze();if(a.error)return warn(a.error);
    const next=a.parts.map(p=>[r.id?prefix(r)+newId().slice(-7):newId(),p.d,p.slot,r.name,p.amt,...p.values]);
    if(stamp(cleanFoods(next))!==stamp(next)||next.some(z=>snapshot.some(x=>x[0]===z[0])))return warn('記録内容を確認し、もう一度お試しください。');
    const dates=[...new Set(next.map(x=>x[1]))].sort((a,b)=>b-a);
    const summary=dates.map(d=>{
     const was=snapshot.filter(x=>x[1]===d),more=next.filter(x=>x[1]===d);
     return '<div><b>'+isoOf(d)+'　'+fmt(sumOf(was)[0])+' → '+fmt(sumOf([...was,...more])[0])+' kcal</b><small>'+text(sumOf([...was,...more]))+'</small></div>'
    }).join('');
    const cards=a.parts.map((p,i)=>'<div class="confirm54"><div class="b41row"><b>'+isoOf(p.d)+'　'+SLOT[p.slot]+'</b>'+btn('edit'+i,'直す')+'</div><strong>'+esc(item(p))+'</strong><small>'+text(p.values)+'</small>'+
     (p.same?'<small class="issue54">同じ時間帯に同名の料理があります。</small>':'')+
     (p.source?'<small class="issue54">材料にした食事の記録も残っています。</small>':'')+'</div>').join('');
    pending={next,dup:a.dup};stage='review54';
    paint('小分けの確認',metric(sumOf(next),esc(r.name)+' ・ '+dates.length+'日分の合計')+
     '<div class="b41row"><span>追加 '+next.length+'食</span><b>残り '+portion(r,a.after)+'</b></div>'+cards+
     (a.dup?'<label class="b41check"><input type="checkbox" id="b54Dup"><span>日時と食べた量を確認し、二重の記録がないことを確認しました。</span></label>':'')+
     '<details id="b54Totals"><summary>追加後の日別合計を見る</summary>'+summary+'</details>'+
     '<small>'+(a.adjusted?'合計が合うように0.1単位の端数を各食に配分しました。':'各食の数値は小数第1位までで記録します。')+
     (a.priorError?'以前の記録の差は今回の各食には配分できないため、仕込み全体と合計が異なる場合があります。':'')+'</small>'+
     '<small>食事画面で直後に「元に戻す」を押すと今回の分をまとめて取り消せます。'+(!r.id?'仕込み自体は保存されません。':'')+'</small>');
    actions('<div class="b41grid">'+btn('revise','小分けに戻る')+btn('save',next.length+'食を記録',a.dup,'primary35')+'</div>');
   }
   function commit54(){
    if(!pending||stage!=='review54'||!el.open||!access()||pending.dup&&!el.querySelector('#b54Dup')?.checked)return;
    const next=pending.next,dates=new Set(next.map(x=>x[1])),now=foods();
    const affects=xs=>xs.filter(x=>dates.has(x[1])||r.id&&x[0].startsWith(prefix(r))||next.some(z=>x[0]===z[0]));
    // 旧データの読込で行が失われた場合や別画面で対象日が変わった場合は全件とも追加しない。
    let original;
    try{original=JSON.parse(localStorage.getItem(FDK)??'[]')}catch{}
    if(!Array.isArray(original)||stamp(original)!==stamp(now))return warn('食事の元の記録を確認できません。上書きせずに停止しました。');
    if(stamp(affects(now))!==stamp(affects(snapshot))||r.id&&stamp(stored())!==stamp(r))return warn('この日の食事か仕込みが変わりました。記録せず停止しました。開き直して確認してください。');
    if(next.some(x=>!goodDay(x[1]))||stamp(cleanFoods(next))!==stamp(next))return warn('日付と入力内容を確認してください。');
    const query=NU.q;
    if(!meal34.record(now,[...now,...next],r.name+' を'+next.length+'食に分けて記録しました。'))return warn(NOSAVE);
    pending=null;stage='saved';dirty=false;NU.q=query;markDay();
    close();
    if(location.hash==='#food'){
     NU.d=next[0][1]===today()?0:next[0][1];NU.slot=next[0][2];redoBody();
     document.querySelector('.m34undo')?.scrollIntoView({block:'center'});
    }
   }
   function click54(k){
    if(stage==='review54'){
     if(k==='save')return commit54();
     if(k==='revise'||/^edit\d+$/.test(k)){
      draft();if(k!=='revise')root.querySelectorAll('.box54')[+k.slice(4)]?.scrollIntoView({block:'center'})
     }
     return;
    }
    if(stage!=='boxes54')return;
    if(k==='back'){
     if(changed&&!confirm('小分けの入力を取り消して1食の画面に戻りますか？ 材料は残ります。'))return;
     dirty=before;return serve()
    }
    if(k==='check')return preview54();
    if(k==='finish'){
     const fill=fillable(analyze());if(!fill)return;
     const x=rows[fill.i];x[fill.k]=String(fill.v);
     el.querySelector('#b54'+fill.k+fill.i).value=x[fill.k];
     changed=dirty=true;update54();return
    }
    const last=rows[rows.length-1],d=parseDate(rows[0].day);
    if(k==='add'||k==='clone'){
     if(rows.length>=8)return;
     const x=row((parseDate(last.day)||today())-1,last.slot);
     if(k==='clone'){x.count=last.count;x.gross=last.gross;x.tare=last.tare}
     rows.push(x)
    }else if(/^remove\d+$/.test(k)){
     if(rows.length<=2)return;
     const i=+k.slice(6);if(!rows[i])return;
     if(!equal()&&(weights()?rows[i].gross||rows[i].tare:rows[i].count)&&!confirm((i+1)+'食目を外しますか？'))return;
     rows.splice(i,1)
    }else if(['week','slot','tare'].includes(k)){
     if(k==='week'&&(!goodDay(d)||d-rows.length+1<18000))return warn('1食目の日付を確認してください。');
     if(k==='tare'&&(!weights()||!Number.isFinite(number(rows[0].tare))))return warn('1食目の空の容器の重さを入力してください。');
     if(!confirm('2食目以降の'+({week:'日付',slot:'時間帯',tare:'空の容器の重さ'})[k]+'を置き換えますか？'))return;
     rows.forEach((x,i)=>{if(k==='week')x.day=isoOf(d-i);else x[k]=rows[0][k]})
    }else return;
    changed=dirty=true;draft(k==='add'||k==='clone')
   }
   return {start:start54,click:click54,input:input54}
  })();
  function revise(copy=false){
   r={name:r.name,rows:r.rows.map(x=>({...x,v:x.v.slice()})),count:String(r.count),ready:r.ready?String(r.ready):'',gross:'',tare:'',weigh:false};
   if(copy){undo=[];r.ready=''}
   else if(priorWeigh)Object.assign(r,priorWeigh);
   dirty=true;build();if(copy)warn('材料を複製しました。出来上がりの重さは今回の計量値を入力してください。');
  }
  function edit(id){
   const x=related(snapshot,r).find(x=>x[0]===id);if(!x)return;
   const m=x[4].match(/^(\d+(?:\.\d+)?)(g|食分|%)$/);
   if(!m)return warn('単位を確認できません。食事履歴で見直してください。');
   editing=x;which=m[2]==='g'?'grams':m[2]==='食分'?'count':'percent';
   if(which==='percent'&&!Number.isFinite(number(m[1]))&&Math.abs(available()-Number(m[1])/100)<1e-9)which='all';
   raw=m[1];dest=x[1];slot=x[2];plate=left='';serve();
  }
  function add(x){
   if(!x||!valid(x.qty)||r.rows.length>=30||x.member&&!mpUnlocked())return;
   remember();r.rows.push(x);build();
   const latest=root.querySelector('[data-qty41="'+(r.rows.length-1)+'"]');
   if(latest)latest.scrollIntoView({block:'nearest'});
  }
  root.addEventListener('input',e=>{
   if(!access())return;
   const t=e.target;
   if(stage==='boxes54'||stage==='review54')return boxes54.input(t);
   if(stage==='find'&&t===f('Find'))hits();
   if(stage==='pfc')custom();
   if(stage==='build'){
    if(t.hasAttribute('data-qty41'))r.rows[+t.dataset.qty41].qty=t.value;
    else if(t===f('Name'))r.name=t.value;
    else if(t===f('Count'))r.count=t.value;
    else if(t===f('Weight'))r.ready=t.value;
    else if(t===f('Gross'))r.gross=t.value;
    else if(t===f('Tare'))r.tare=t.value;
    else if(t===f('Scale'))r.weigh=t.checked;
    dirty=true;preview();
   }
   if(stage==='serve'){
    if(t===f('Held'))return;
    if(t===f('Amount'))raw=t.value;
    if(t===f('Plate'))plate=t.value;
    if(t===f('Left'))left=t.value;
    if(t===f('Day'))dest=Date.parse(t.value+'T00:00:00Z')/864e5;
    if(t===f('Slot'))slot=+t.value;
    dirty=true;update();
   }
  });
  root.addEventListener('change',e=>{
   if(!access())return;
   if(stage==='boxes54'||stage==='review54')return boxes54.input(e.target);
   if(e.target===f('Mode')){
    which=val('Mode');raw=which==='count'?'1':which==='percent'?'25':'';amounts();
   }
   if(e.target===f('Dup'))op('commit').disabled=!e.target.checked;
  });
  el.addEventListener('click',e=>{
   const b=e.target.closest('[data-b41]');if(!b||b.disabled)return;
   const k=b.dataset.b41;
   if(k==='close')return close();
   if(!access())return;
   if(k.startsWith('boxes-'))return boxes54.click(k.slice(6));
   if(k==='split54'){
    if(stage==='build'&&!validate()){
     priorWeigh={weigh:r.weigh,ready:r.ready,gross:r.gross,tare:r.tare};start(normalize())
    }
    if(stage==='serve')boxes54.start();
    return;
   }
   if(k==='build'){if(stage==='list'){r=empty();undo=[];dirty=false}return build()}
   if(k==='list'){
    if(dirty&&!ask())return;
    if(stage==='build'){r=empty();undo=[];dirty=false}
    library();return;
   }
   if(stage==='list'){
    const a=shelf();if(!a)return warn('保存データを確認できません。');
    const z=a.find(x=>['load','clone','remove'].some(p=>k===p+x.id));
    if(!z)return warn('最新の仕込みを確認してください。');
    if(k.startsWith('load')){dirty=false;start(z)}
    if(k.startsWith('clone')){r=z;revise(true)}
    if(k.startsWith('remove')&&confirm('仕込みの材料と残量管理を削除しますか？ 食事の記録は残ります。')){
     if(stamp(a)!==stamp(shelf()))return warn('保存内容が変更されました。開き直してください。');
     if(!keep(key,a.filter(x=>x.id!==z.id)))return warn(NOSAVE);
     library();
    }
    return;
   }
   if(stage==='build'){
    if(k==='find')find();
    else if(k==='serve'&&!validate()){priorWeigh={weigh:r.weigh,ready:r.ready,gross:r.gross,tare:r.tare};start(normalize())}
    else if(k==='resize')resize();
    else if(k==='undo'&&undo.length){Object.assign(r,JSON.parse(undo.pop()));dirty=true;build()}
    else if(/^del\d+$/.test(k)){remember();r.rows.splice(+k.slice(3),1);build()}
   }else if(['find','past','pfc'].includes(stage)){
    if(k==='find')find();
    else if(k==='past')past();
    else if(k==='pfc')pfc();
    else if(k==='custom')add(custom());
    else if(/^pick\d+$/.test(k))add(choice[+k.slice(4)]);
   }else if(stage==='serve'){
    if(k==='family')family();
    else if(k==='revise')revise();
    else if(k==='store')store();
    else if(k==='again')revise(true);
    else if(k==='confirm')previewRecord();
    else if(/^quick/.test(k)){raw=k.slice(5);f('Amount').value=raw;dirty=true;update()}
    else if(k==='cancelEdit'){initialPortion();serve()}
    else if(k.startsWith('edit'))edit(k.slice(4));
   }else if(stage==='confirm'){
    if(k==='back')serve();
    else if(k==='commit')commit();
   }
  });
  build();
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-meal41]'))open()});
 return {open};
})();

// 商品くらべ。比較用の買い物メモと食事の記録を別々に管理する。
window.meal57=(()=>{
 const key='muscle-paper-compare57',limit=20,units=['g','ml'],names=['kcal','たんぱく質','脂質','炭水化物'];
 const norm=x=>String(x).normalize('NFKC').trim(),str=JSON.stringify;
 const num=x=>/^(?:\d{1,6}(?:\.\d{1,3})?|\.\d{1,3})$/.test(norm(x))?Number(norm(x)):NaN;
 const disp=x=>x===null?'—':x>0&&x<.05?'<0.1':r1(x).toLocaleString('ja-JP');
 const btn=(key,title,cls='',idx='',extra='')=>`<button type="button" data-m57="${key}" data-i="${idx}" class="${cls}" ${extra}>${title}</button>`;
 const one=u=>u==='g'?'個':'本';
 const good=x=>x&&typeof x.n==='string'&&x.n.trim()&&x.n!==DAYSUM&&x.n.length<=40&&units.includes(x.u)&&
   Number.isFinite(x.s)&&x.s>=.1&&x.s<=100000&&Number.isInteger(x.c)&&x.c>=1&&x.c<=999&&
   (x.p===null||Number.isInteger(x.p)&&x.p>=1&&x.p<=999999)&&[1,100].includes(x.b)&&
   (x.v===null?x.p!==null:Array.isArray(x.v)&&meal34.valid(x.v)&&x.v.some(z=>z>0));
 const fresh=u=>({n:'',s:'',u,c:1,p:null,b:1,v:null});
 const stats=(x,q)=>x.v&&(x.b===1&&q===x.s||mpUnlocked())?x.v.map(v=>v*q/(x.b===1?x.s:100)):null;
 const money=(x,q)=>x.p===null?null:x.p*q/(x.s*x.c);
 const pf=v=>`<span>${disp(v[0])} kcal</span><span>P ${disp(v[1])}</span><span>F ${disp(v[2])}</span><span>C ${disp(v[3])}</span>`;
 function open(){
  const pane=localPane35('meal57','商品くらべ');if(!pane)return;
  const {el,root,q,close}=pane;root.id='m57body';
  const foot=document.createElement('footer');foot.className='ft57';el.append(foot);
  const field=k=>q('m57'+k),val=k=>field(k).value;
  const day=location.hash==='#food'?(NU.d||today()):today(),snapshot=foods().slice();
  let slot=location.hash==='#food'&&NU.slot>=0?NU.slot:slotNow(),raw,xs=[],u='g',mode='unit',portion='150',dirty=false,stage='',editing=-1;
  const clear=()=>!dirty||confirm('保存前の変更を破棄しますか？');
  el.querySelector('[data-close35]').onclick=()=>{if(clear())close()};
  el.oncancel=e=>{if(!clear())e.preventDefault()};
  const warn=t=>{foot.querySelector('[role=alert]').textContent=t};
  const screen=(k,html,f)=>{
    stage=k;root.innerHTML=html;foot.innerHTML='<div role="alert" class="notice35"></div>'+f;root.scrollTop=0;
  };
  try{
   raw=localStorage.getItem(key);xs=raw===null?[]:JSON.parse(raw);
   if(!Array.isArray(xs)||xs.length>limit||!xs.every(good))throw Error();
  }catch{screen('err','商品メモを読み込めません。元のデータを残し、変更を止めました。','');return}
  if(xs.length)u=xs[0].u;
  function synced(){
   try{if(raw===localStorage.getItem(key))return true}catch{}
   warn('商品メモを読み直してください。別画面の変更か保存状態を確認してください。');return false;
  }
  function write(next){
   if(!synced())return false;
   try{
    const change=next.length?str(next):null;
    if(change)localStorage.setItem(key,change);else localStorage.removeItem(key);
    raw=change;xs=next;dirty=false;return true;
   }catch{warn('商品を保存できません。空き容量などを確認してください。');return false}
  }
  function destination(){
   return `<div class="dest57"><b>${isoOf(day)}${day===today()?' ・ 今日':''}</b><select aria-label="記録する時間帯" id="m57Slot">${SLOT.map((n,i)=>`<option value="${i}" ${slot===i?'selected':''}>${n}</option>`).join('')}</select></div>`;
  }
  function list(){
   dirty=false;
   if(!xs.length)return edit(-1);
   const group=units.map(v=>[v,xs.filter(x=>x.u===v).length]).filter(a=>a[1]);
   if(!group.some(a=>a[0]===u))u=group[0][0];
   const options=[['unit','1'+one(u)],['size','100'+u],['p','P／100円'],['eat','量指定']];
   screen('list',`<div class="top57"><b>${group.length<2?(u==='g'?'食品':'飲料')+'　'+group[0][1]+'件':group.map(([v,n])=>btn('unit',v+' · '+n,'',v,'aria-pressed="'+(v===u)+'"')).join('')}</b>${btn('new','＋ 商品を追加','add57','',''+(xs.length>=limit?'disabled':''))}</div>
    <div class="tabs57">${options.map(([k,n])=>btn('mode',n,'',k,'aria-pressed="'+(mode===k)+'"')).join('')}</div>
    ${mode==='eat'?`<div class="dest57"><label for="m57Qty">そろえる量（${u}）</label><input inputmode="decimal" id="m57Qty" maxlength="10" value="${esc(portion)}"></div>`:''}
    <div id="m57List"></div><small class="fine57">P たんぱく質 ・ F 脂質 ・ C 炭水化物（g）<br>価格は入力額からの概算です。差は丸め前の値で計算します。商品メモはこの端末に${limit}件まで。食事には価格を含めません。</small>`,destination());
   el.querySelector('#m57Slot').onchange=e=>{slot=+e.target.value;render()};
   if(field('Qty'))field('Qty').oninput=e=>{portion=e.target.value;render()};
   render();
  }
  function row(x,i){
   const qty=mode==='eat'?num(portion):mode==='size'?100:x.s,full=stats(x,x.s);
   const cost=money(x,qty),p=x.p&&full?full[1]*100*x.c/x.p:null;
   const v=stats(x,qty),pv=mode==='p'?p:cost;
   return {x,i,qty,full,p,cost,v,pv};
  }
  function forBook(r){
   const {qty,x,full,v}=r,custom=mode==='eat'||(mode==='size'&&mpUnlocked());
   const amount=custom?qty:x.s,values=(custom?v:full)?.map(r1);
   if(!(amount>=.1&&amount<=100000)||!values||!meal34.valid(values)||!values.some(Boolean))return null;
   return {amount:amount+x.u,values};
  }
  function render(){
   const box=field('List'),protein=mode==='p',custom=mode==='eat'||(mode==='size'&&mpUnlocked()),count=one(u);
   if(mode==='eat'&&!(num(portion)>=.1&&num(portion)<=100000)){box.innerHTML='<div class="notice35">0.1〜100000'+u+'の量を入力してください。</div>';return}
   const rows=xs.map(row).filter(r=>r.x.u===u).sort((a,b)=>a.pv===null?(b.pv===null?0:1):b.pv===null?-1:(protein?-1:1)*(a.pv-b.pv));
   const best=rows[0].pv,measure=protein?'たんぱく質の多い順 ／ 100円':(mode==='unit'?'1'+count:rows[0].qty+u)+'あたりの価格が安い順';
   const max=Math.max(...rows.map(r=>r.pv||0));
   const hint=mode==='size'&&!mpUnlocked()?' ※ 栄養と記録は1'+count+'分':custom&&!mpUnlocked()?' ※ 栄養換算は会員向け':'';
   box.innerHTML=`<small class="hint57">${measure}${rows.length>1&&best!==null?' ・ 先頭との差':''}${hint}</small>`+rows.map((r,j)=>{
     const {x,i,full,v,pv,qty}=r,b=forBook(r),delta=pv===null?null:Math.abs(pv-best),suffix=protein?'g':'円';
     const z=custom?v:full;
     const msg=z?`<small>${custom?qty+u:'1'+count}分</small><div class="pf57">${pf(z)}</div>`:
       !x.v?'<small>栄養未入力 ・ 価格のみ</small>':'<small>分量を換算して記録するには会員連携が必要です。</small>';
     const action=b?btn('log',SLOT[slot]+'に'+(custom?b.amount:'1'+count)+'記録','primary35',i,'data-book="'+b.amount+'"'):!x.v?btn('edit','編集・栄養を入力','',i):
      !z?mode==='eat'&&full?btn('whole','1'+count+'で見る','',i):'<small>換算は会員向け</small>':'<small>記録量を確認</small>';
     return `<article class="card57"><div class="head57"><div><b>${esc(x.n)}</b><small>${x.s}${x.u} × ${x.c}${count}${x.p!==null?' ・ '+disp(x.p)+'円':''}</small></div><div><strong>${pv===null?'—':disp(pv)+suffix}</strong><small>${pv===null?'比較外':!j||delta<1e-9?protein?'100円あたり':mode==='unit'?'1'+count+'あたり':qty+u+'あたり':(protein?'−':'+')+disp(delta)+suffix}</small></div></div>
      <div class="bar57" aria-hidden="true"><i style="width:${max&&pv?pv/max*100:0}%"></i></div>${msg}
      <div class="opts57${!x.v?' price57':''}">${x.v?btn('edit','編集','',i):''}${btn('dup','複製','',i)}${action}</div></article>`;
   }).join('');
  }

  function edit(i,duplicate=false){
   if((i<0||duplicate)&&xs.length>=limit)return warn('20件あります。不要な商品を編集から削除してください。');
   const x=xs[i]||fresh(u);
   const from=!!x.v&&x.b===100;
   if(from&&!mpUnlocked()){
    screen('lock','100単位の栄養換算は会員向けです。メモを削除しても食事記録は残ります。',`<div class="actions57">${btn('back','一覧へ')}${btn('remove','商品を削除','',i)}</div>`);
    return;
   }
   editing=duplicate?-1:i;dirty=false;
   const input=(key,title,v,placeholder='',mode='decimal')=>`<label>${title}<input id="m57${key}" inputmode="${mode}" autocomplete="off" maxlength="10" value="${v??''}" placeholder="${placeholder}"></label>`;
   const history=[...new Map([...snapshot].filter(y=>y[3]!==DAYSUM&&/^(\d+(?:\.\d{1,3})?)(g|ml)$/.test(y[4])&&y.slice(5).some(Boolean))
     .map(y=>[y[3]+'・'+y[4],y])).values()].sort((a,b)=>b[1]-a[1]).slice(0,40);
   const copy=editing<0&&!duplicate&&history.length;
   screen('edit',`<div class="intro57"><b>${editing>=0?'商品を編集':duplicate?'似た商品を追加':xs.length?'新しい商品':'価格だけでも比べられます'}</b><small>${duplicate?'複製した量と栄養を確かめて、別の名前と金額を入力。':'内容量は1つ分、値段はまとめて支払う金額。1つ分の栄養も入れると食事に記録できます。'}</small></div>
    ${copy?`<select id="m57Past" aria-label="食事履歴から入力"><option value="">食事の記録を1つ分として入力</option>${history.map((y,k)=>`<option value="${k}">${esc(y[3])} ・ ${y[4]} ・ ${isoOf(y[1])}</option>`).join('')}</select>`:''}
    <label>商品名<input id="m57Name" autocomplete="off" maxlength="40" placeholder="例　高たんぱくヨーグルト" value="${esc(duplicate?'':x.n)}"></label>
    <div class="pair57">${input('Size','1つの内容量',x.s,'例　110')}<label>単位<select id="m57U">${units.map(k=>`<option ${x.u===k?'selected':''}>${k}</option>`).join('')}</select></label></div>
    <div class="pair57">${input('Count','入数',x.c,'例　4','numeric')}${input('Price','合計価格（円）',duplicate?null:x.p,'任意','numeric')}</div>
    <div id="m57Quote" aria-live="polite"></div>
    <div class="line57"><b>栄養の入力</b><select id="m57Basis" aria-label="栄養表示の基準"><option value="1">1つ分</option>${mpUnlocked()?'<option value="100">100単位</option>':''}</select></div>
    <div class="pair57">${names.map((n,k)=>input('V'+k,n+(k?'（g）':''),x.v?.[k],'任意')).join('')}</div>
    <small class="fine57">栄養は4欄すべて入力、またはすべて空欄にします。ゼロは 0 と入力。${mpUnlocked()?'':'100g・100ml表示からの換算は会員向けです。'}この端末の商品メモに保存します。</small>
    ${editing>=0?btn('remove','この商品を削除','remove57',editing):''}`,
    `<div class="actions57">${btn('back',xs.length?'一覧へ':'閉じる')}${btn('save',editing>=0?'変更を保存':'保存して比べる','primary35')}</div>`);
   field('Basis').value=String(x.b);
   if(copy)field('Past').onchange=e=>{
    const y=history[e.target.value];if(!y)return;
    e.target.value='';
    if(dirty&&!confirm('名前・量・栄養を履歴で入れ替え、入数と金額をリセットしますか？'))return;
    const [,s,k]=y[4].match(/^([\d.]+)(g|ml)$/);
    Object.entries({Name:y[3],U:k,Size:s,Count:1,Price:'',Basis:1}).forEach(([key,v])=>field(key).value=v);
    y.slice(5).forEach((z,j)=>field('V'+j).value=z);dirty=true;preview();
   };
   preview();
  }
  function read(){
   const vs=names.map((_,k)=>val('V'+k)),v=vs.every(z=>!z.trim())?null:vs.map(num);
   return {n:val('Name').trim(),u:val('U'),s:num(val('Size')),c:num(val('Count')),p:val('Price').trim()?num(val('Price')):null,b:+val('Basis'),v};
  }
  function preview(){
   const x=read(),unit=one(x.u),b=field('Basis');
   b.options[0].text='1'+unit+'あたり';
   if(b.options.length>1)b.options[1].text='100'+x.u+'あたり';
   const text=good({...x,n:'価格',v:null})?'1'+unit+' '+disp(money(x,x.s))+'円　／　100'+x.u+' '+disp(money(x,100))+'円':'入数と合計価格で単価を計算します';
   field('Quote').textContent=text;
  }
  function save(){
   const x=read();
   if(!x.n||x.n===DAYSUM)return warn('商品が区別できる名前を入力してください。');
   if(xs.some((y,j)=>j!==editing&&norm(y.n).toLowerCase()===norm(x.n).toLowerCase()))return warn('同名の商品があります。味や容量などを名前に添えてください。');
   if(!(x.s>=.1&&x.s<=100000))return warn('内容量は1つ分を 0.1〜100000 で入力してください。');
   if(!Number.isInteger(x.c)||x.c<1||x.c>999)return warn('入数は1〜999の整数で入力してください。');
   if(x.p!==null&&!(Number.isInteger(x.p)&&x.p>=1&&x.p<=999999))return warn('合計価格は1〜999999円の整数で入力してください。');
   if(!x.v&&x.p===null)return warn('合計価格か栄養のどちらかを入力してください。');
   if(!x.v)x.b=1;
   if((x.b===100||xs[editing]?.b===100)&&!mpUnlocked())return warn('栄養の換算には会員連携が必要です。一覧に戻ってください。');
   if(!good(x))return warn('栄養の4欄に表示どおりの数字を入力してください。全項目が0の場合は価格だけで比較できます。');
   const v=stats(x,x.s);
   if(v&&(!meal34.valid(v.map(r1))||!v.map(r1).some(Boolean)))return warn('1つ分の栄養が記録範囲外です。内容量と栄養表示の基準を確認してください。');
   if(v&&x.u==='g'&&v.slice(1).reduce((a,b)=>a+b,0)>x.s*1.1+1&&!confirm('P・F・Cの合計が内容量を超えています。表示と単位を確認しましたか？'))return;
   const next=xs.slice();if(editing<0)next.unshift(x);else next[editing]=x;
   if(write(next)){if(u!==x.u)mode='unit';u=x.u;list()}
  }
  function record(i,displayed){
   if(stage!=='list'||!el.open||!synced())return;
   const x=xs[i],b=forBook(row(x,i));
   if(!b||b.amount!==displayed){render();return warn('量と換算条件を確認してください。')}
   const now=foods(),atDay=rows=>rows.filter(y=>y[1]===day);
   if(str(atDay(now))!==str(atDay(snapshot)))return warn('この日の記録が更新されました。閉じて開き直してください。');
   const same=atDay(now).some(y=>y[2]===slot&&norm(y[3])===norm(x.n));
   if(same&&!confirm(isoOf(day)+'の'+SLOT[slot]+'には「'+x.n+'」の記録があります。もう一度追加しますか？'))return;
   if(!synced()||str(foods())!==str(now))return warn('記録が更新されました。閉じて確認してください。');
   const made=[newId(),day,slot,x.n,b.amount,...b.values];
   if(now.some(y=>y[0]===made[0])||str(cleanFoods([made])[0])!==str(made))return warn('登録内容を確認してください。');
   const oldQuery=NU.q;
   if(!meal34.record(now,[...now,made],x.n+' '+b.amount+' を'+SLOT[slot]+'に記録しました。'))return warn(NOSAVE);
   stage='done';markDay();NU.q=oldQuery;
   if(location.hash==='#food'){
    NU.d=day===today()?0:day;NU.slot=slot;redoBody();close();
    document.querySelector('.m34undo')?.scrollIntoView({block:'nearest'});
   }else screen('done',`${isoOf(day)}の${SLOT[slot]}に記録しました。<a class="jump35" href="#food">食事へ</a>`,'');
  }
  root.addEventListener('input',e=>{
   if(stage!=='edit'||e.target.id==='m57Past')return;
   dirty=true;warn('');preview();
  });
  el.addEventListener('click',e=>{
   const b=e.target.closest('[data-m57]');if(!b||b.disabled||!el.open)return;
   const k=b.dataset.m57,z=b.dataset.i,i=+z;
   warn('');
   if(k==='save'&&stage==='edit')save();
   if(k==='back'&&clear())xs.length?list():close();
   if(k==='remove'&&xs[i]&&confirm('商品メモから「'+xs[i].n+'」を削除しますか？ 食事の履歴は残ります。')&&write(xs.filter((_,j)=>i!==j)))list();
   if(stage!=='list')return;
   if(k==='new')edit(-1);
   if(k==='edit'||k==='dup')edit(i,k==='dup');
   if(k==='unit'){u=z;mode='unit';list()}
   if(k==='mode'||k==='whole'){mode=k==='whole'?'unit':z;list()}
   if(k==='log')record(i,b.dataset.book);
  });
  list();
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-meal57]'))open()});
 return Object.freeze({open});
})();

// 調理前後の重さ換算。入力値は 0.001g 単位で照合し、食べた分の1行だけを通常の食事に渡す。
window.meal60=(()=>{
 const modes=['食べた量を調理後のgで','調理前のgから逆算','皿に盛った量と食べ残し','鍋の取り分け前と後','温め直して重さが変わった'];
 const unit=['調理前','調理後'];
 const btn=(k,t,c='',attrs='')=>`<button type="button" class="${c}" data-w60="${k}" ${attrs}>${t}</button>`;
 const escText=t=>esc(String(t??''));
 const input=(k,n,placeholder,s='')=>`<label>${n}<input autocomplete="off" inputmode="decimal" maxlength="18" id="w60${k}" value="${escText(s)}" placeholder="${placeholder}"></label>`;
 const grp=(...a)=>`<div class="pair60">${a.join('')}</div>`;
 const normalize=s=>String(s??'').normalize('NFKC').toLowerCase().trim();
 const read=(s,optional=false)=>{
  const t=normalize(s);if(optional&&!t)return 0;
  const m=t.match(/^(\d{1,6}(?:\.\d{1,3})?|\.\d{1,3})\s*(kg|キログラム|g|グラム)?$/);
  if(!m)return NaN;
  const n=Math.round(+m[1]*(m[2]==='kg'||m[2]==='キログラム'?1e6:1000));
  return n<=1e8?n:NaN;
 };
 const times=n=>n<.0005?'0.001倍未満':Math.round(n*1000)/1000+'倍';
 const format=n=>n>0&&n<.5?'0.001g未満':(Math.round(n)/1000).toLocaleString('ja-JP',{maximumFractionDigits:3})+'g';
 const pct=x=>x>0&&x<.0005?'0.1%未満':x<1&&x>=.9995?'99.9%超':r1(x*100)+'%';
 const error=t=>({error:t});
 const valid=(n,min=1)=>Number.isFinite(n)&&n>=min;
 const macro=(a,txt)=>`<div class="nut60"><small>${txt}</small><div>${a.map((x,i)=>`<span><small>${['kcal','P g','F g','C g'][i]}</small><b>${r1(x).toLocaleString('ja-JP')}</b></span>`).join('')}</div></div>`;
 const classify=f=>{
  if(/(?:（|・)(?:生|乾燥)(?:・|）)/.test(f.n))return 0;
  if(/^ごはん（|(?:（|・)(?:ゆで|焼き|焼いたもの|蒸し|煮|炊き)(?:・|）)/.test(f.n))return 1;
  return -1;
 };
 function open(){
  const pane=localPane35('meal60','調理前後の重さ換算');if(!pane)return;
  const {el,root,q,close}=pane;root.id='w60Body';
  const foot=document.createElement('footer');el.append(foot);
  const at=k=>q('w60'+k),act=k=>el.querySelector('[data-w60="'+k+'"]');
  const here=location.hash==='#food',day=here?(NU.d||today()):today(),snapshot=foods().slice();
  let slot=here&&NU.slot>=0?NU.slot:slotNow(),stage='',mode=0,dirty=false,query='',matches=[],picked=null,basis=-1,check=null;
  const form={raw:'',done:'',rawTare:'',doneTare:'',dish:'',full:'',left:'',from:'',pot:'',after:'',part:'',hot:'',end:''};
  let servings=[''],tare=false,scroll=0;
  const warn=t=>{foot.querySelector('[role=alert]').textContent=t};
  const screen=(k,title,html,actions,y=0)=>{
   stage=k;el.querySelector('.head35 b').textContent=title;
   root.innerHTML=html;root.scrollTop=y;foot.innerHTML='<div class="notice35" role="alert"></div>'+actions;
  };
  const ask=()=>!dirty||confirm('途中の計量値を破棄して閉じますか？ 食事の記録は変わりません。');
  el.querySelector('[data-close35]').onclick=()=>{if(ask())close()};
  el.oncancel=e=>{if(!ask())e.preventDefault()};
  const base=()=>{
   const b=read(form.raw),c=read(form.done),bt=read(form.rawTare,true),ct=read(form.doneTare,true);
   if(!valid(b)||!valid(c))return error('調理前と調理後の全量を入力してください。単位はg、100,000g以内です。');
   if(!valid(bt,0)||!valid(ct,0)||bt>=b||ct>=c)return error('空の容器の重さは、それぞれの全量より小さい数字にしてください。');
   return {b:b-bt,c:c-ct,bt,ct};
  };
  function calc(){
   const z=base();if(z.error)return z;
   const {b,c,ct}=z;
   const get=k=>read(form[k]);
   let food=0,remain=0,ago=0,details='';
   if(mode===0){
    const rows=servings.map(x=>read(x));
    if(!rows.every(x=>valid(x)))return error('食べた分を入力してください。空のおかわり欄は外せます。');
    food=rows.reduce((a,v)=>a+v,0);
    if(food>c)return error('食べた量の合計が調理後の全量を超えています。');
    if(rows.length>1)details=rows.map(format).join(' ＋ ')+' を合算';
   }
   if(mode===1){
    const n=get('from');
    if(!valid(n)||n>b)return error('調理前の全量までの重さを入力してください。');
    food=n/b*c;details='調理前 '+format(n)+' に相当する調理後の量です。';
   }
   if(mode===2){
    const all=get('full'),rest=get('left'),dish=read(form.dish,true);
    if(!valid(dish,0)||!valid(all)||!valid(rest,0))return error('食べる前と後の計量値を入れてください。残りなしなら0、皿込みなら空の皿の重さを使います。');
    if(dish>=all||rest<dish)return error('食後の重さは空の皿以上、食前は皿より重くしてください。');
    if(rest>all)return error('食べ残しが盛った量を超えています。食前と食後を確認してください。');
    if(all-dish>c)return error('盛った量が調理後の全量を超えています。皿と容器の重さを確認してください。');
    food=all-rest;remain=rest-dish;
    details='盛り付け '+format(all-dish)+' − 食べ残し '+format(remain);
   }
   if(mode===3){
    const before=get('pot'),after=get('after');
    if(!valid(before)||!valid(after,0)||after<ct||before<=ct)return error(ct?'同じ鍋を含めて2回量ってください。取り分け後の重さは鍋以上です。':'同じ鍋の中身を取り分け前と後で2回量ってください。');
    if(before-ct>c||after>before)return error('鍋の中身が全量を超えるか、取り分け後のほうが重くなっています。');
    food=before-after;ago=c-(before-ct);
    details='今回取り分けた '+format(food)+' を全て食べた場合です。';
   }
   if(mode===4){
    const part=get('part'),hot=get('hot'),end=get('end');
    if(!valid(part)||!valid(hot)||!valid(end,0))return error('取り分けた量・温め直した量・残した量を入力。残りなしは0です。');
    if(part>c||end>hot)return error('取り分けは調理後の全量まで、食べ残しは温め直した量までです。');
    food=part*((hot-end)/hot);remain=part-food;
    details='温め直した後に食べた '+format(hot-end)+' は、温め直す前の '+format(food)+' に相当します。';
   }
   const f=food/c;
   return {...z,food,remain,ago,left:Math.max(0,c-ago-remain-food),f,amount:[b*f,food],details};
  }
  const strip=z=>{
   const xs=[['食べた',z.food],['皿の残り',z.remain],['全体の残り',z.left],['先に別に取った分',z.ago]];
   const key=xs.map(([n,v],j)=>[mode===3&&j===2?'鍋の残り':n,v,j]).filter(x=>Math.round(x[1])||x[2]===0);
   return `<div class="ratio60" aria-hidden="true">${key.map(([n,v,j])=>`<i class="c${j}" style="width:${v/z.c*100}%"></i>`).join('')}</div>
    <div class="keys60">${key.map(([n,v,j])=>`<span><i class="c${j}"></i>${n} ${format(v)}</span>`).join('')}</div>`;
  };
  function plate(z){
   return `<div class="hero60">
    <small>食べた分 ・ 全量の ${pct(z.f)}</small>
    <div>${z.amount.map((n,i)=>`<span><small>${unit[i]}換算</small><strong>${format(n)}</strong></span>`).join('')}</div>
    ${strip(z)}</div>${z.details?`<small class="rule60">${z.details}</small>`:''}`;
  }
  const pair=(a,b)=>grp(input(a[0],a[1],a[2],form[a[0]]),input(b[0],b[1],b[2],form[b[0]]));
  function portions(){
   at('Portion').innerHTML=[
    ()=>servings.map((v,i)=>`<div class="portion60">${input('g'+i,i?'おかわり '+i+'（g）':'食べた量（g）','調理後・容器を除く',v)}
     ${i?btn('less:'+i,'外す','',`aria-label="おかわり${i}を外す"`):btn('all','全量')}</div>`).join('')+
     (servings.length<4?btn('more','＋ おかわりを足す','wide60'):''),
    ()=>input('from','調理前の量（g）','調理後に何gになる？',form.from)+'<small>盛り付ける量を逆算できます。食事への追加は実際に食べた分だけにしてください。</small>',
    ()=>pair(['full','食べる前（g）','例　360'],['left','食べた後（g）','例　190'])+input('dish','空の皿（g）','皿抜きで計量したら空欄',form.dish)+'<small>皿込みの場合は前後で同じ皿を使います。</small>',
    ()=>pair(['pot','取り分け前（g）','今回の直前'],['after','取り分け後（g）','残りなしは0'])+`<small id="w60PotHint"></small>${btn('initial','まだ誰も取っていない','wide60')}`,
    ()=>pair(['part','温め直す前（g）','取り分けた分'],['hot','温めた後（g）','同じ分を再計量'])+input('end','温めた後の食べ残し（g）','食べきったら0',form.end)+'<small>すべて器を除いた重さです。温め直した分だけをもう一度換算します。</small>'
   ][mode]();
  }
  function paint(){
   const z=base(),a=calc();
   at('TareStatus').textContent=form.rawTare||form.doneTare?'容器ごと量ったとき ・ 容器分を入力中':'容器ごと量ったとき';
   at('Net').innerHTML=z.error?'':`<b>${format(z.b)} → ${format(z.c)}</b><span>${z.c===z.b?'変化なし':(z.c>z.b?'＋':'−')+format(Math.abs(z.c-z.b))}</span>`;
   if(at('PotHint'))at('PotHint').textContent=read(form.doneTare,true)>0?'上で入力した鍋を含めて計量します。空になったら鍋の重さを入力。':'鍋の重さは除きます。鍋ごと量る場合は上で空の重さを入力。';
   if(act('all'))act('all').disabled=!!z.error;
   if(act('initial'))act('initial').disabled=!!z.error;
   at('Result').innerHTML=a.error?`<p class="error60">${a.error}</p>`:plate(a);
   at('Formula').innerHTML=z.error?'調理前後を実際に量ってください。':
    `<p>調理後 ÷ 調理前　${format(z.c)} ÷ ${format(z.b)} ≈ ${times(z.c/z.b)}</p>
     <div>調理前100g → 調理後 約${format(z.c/z.b*100000)}</div><div>調理後100g → 調理前 約${format(z.b/z.c*100000)}</div>
     ${!a.error?`<p>食べた割合は ${format(a.food)} ÷ ${format(z.c)}。全体の残りは未配膳分だけです。</p>`:''}`;
   act('food').disabled=!!a.error||a.f<=0;
   act('food').textContent=!a.error&&a.f===0?'食べた量は0gです':picked?'食品を確認して進む':'食品を選んで記録';
  }
  function weigh(){
   screen('weigh','調理前後の重さ換算',
    `<div class="head60"><b>1　同じ食材の全量</b>${btn('swap','前後を交換')}</div>
    ${pair(['raw','調理前（g）','例　300'],['done','調理後（g）','例　670'])}
    <details id="w60Tare" ${tare?'open':''}><summary id="w60TareStatus">容器ごと量ったとき</summary>
     ${pair(['rawTare','調理前の容器（g）','任意'],['doneTare','調理後の容器（g）','任意'])}
     <small>空欄は0gです。閉じても容器分を引きます。</small></details>
    <div class="net60" id="w60Net"></div>
    <label>2　わかる数字を選択<select id="w60Mode">${modes.map((n,i)=>`<option value="${i}" ${i===mode?'selected':''}>${n}</option>`).join('')}</select></label>
    <div id="w60Portion"></div><div id="w60Result" aria-live="polite"></div>
    <details><summary>換算式と100gあたりの目安</summary><div id="w60Formula"></div></details>
    <small>数字だけならg、kgは単位付きで入力します。同じ食材1品が均一と仮定する概算です。煮汁・脂の流出、追加の油や具材は補正しません。複数の材料は「作り置き」で計算できます。</small>`,
    btn('clear','リセット')+btn('food','食品を選んで記録','primary35'));
   portions();paint();root.scrollTop=scroll;
   at('Tare').ontoggle=e=>{if(e.target.isConnected)tare=e.target.open};
   at('Mode').onchange=e=>{mode=+e.target.value;warn('');portions();paint()};
  }

  function search(){
   screen('search','食品の状態を選ぶ',`${plate(calc())}
    <label>食品名<input type="search" id="w60Query" maxlength="40" value="${escText(query)}" placeholder="例　鶏むね肉"></label>
    <div class="short60">${['ごはん','鶏むね肉','パスタ','キャベツ'].map((n,i)=>btn('quick:'+i,n)).join('')}</div>
    <small>量は先ほどの計量値を使用します。生と焼きなど、記録したい状態を1つだけ選んでください。</small>
    <div id="w60Names"></div>`,btn('weigh','計量に戻る'));
   at('Query').oninput=e=>{query=e.target.value;hits()};hits();
  }
  function hits(){
   const word=query.trim();
   matches=foodFind(word||'ごはん').filter(x=>!x.own&&!x.cnt&&FOODX.includes(x)&&x.n.length<=40).slice(0,16);
   at('Names').innerHTML=matches.map((f,i)=>{
    const a=classify(f);
    return btn('pick:'+i,`<span><b>${esc(f.n)}</b><small>100g　${f.v[0]} kcal ・ P ${f.v[1]}g</small></span><span>${a<0?'状態を指定':unit[a]} ›</span>`,'line60');
   }).join('')||'<p>該当する食品がありません。名前を短くして探すか、計量に戻ってください。</p>';
  }
  function make(){
   const z=calc();
   if(!picked||basis<0||!FOODX.includes(picked)||z.error||!(z.f>0))return error('記録する食品と量を確認してください。');
   const g=Math.round(z.amount[basis])/1000;
   const n=classify(picked)<0?picked.n+'（'+unit[basis]+'）':picked.n;
   const v=nutOf(picked,g).map(r1);
   if(!g||!meal34.valid(v)||!v.some(Boolean)||n.length>40)return error('この食品・量は記録できる範囲外です。計量値と食品を確認してください。');
   return {n,g,v};
  }
  function review(){
   const a=calc(),known=classify(picked),target=snapshot.filter(x=>x[1]===day);
   screen('review','食べた分の確認',
    `<div class="head60"><b>${esc(picked.n)}</b>${btn('search','選び直す')}</div>
    <small>100gあたり　${nutLine(picked.v)}</small>
    ${known===-1?`<p>この食品の数字はどちらの状態ですか？</p>${grp(...unit.map((n,i)=>btn('basis:'+i,n+' '+format(a.amount[i]),'','aria-pressed="'+(basis===i)+'"')))}`:''}
    <div id="w60Chosen"></div>
    <div class="head60 time60"><b>${isoOf(day)}${day===today()?'・今日':''}</b><select id="w60Slot" aria-label="記録する時間帯">${SLOT.map((s,i)=>`<option value="${i}" ${slot===i?'selected':''}>${s}</option>`).join('')}</select></div>
    <div id="w60Target"></div>
    <small>今回の1品だけを追加します。換算に使った計量値や残りの量は保存しません。P・F・C はたんぱく質・脂質・炭水化物です。</small>`,
    btn('weigh','計量に戻る')+btn('record','記録する','primary35','disabled'));
   function update(){
    check=null;act('record').disabled=true;at('Target').replaceChildren();
    const r=make();
    if(r.error){at('Chosen').innerHTML=basis<0?plate(a):`<p>${r.error}</p>`;return}
    at('Chosen').innerHTML=`<div class="hero60"><small>記録する重さ　／　${unit[basis]}の食品</small><strong>${format(r.g*1000)}</strong><small>${unit[1-basis]}なら ${format(a.amount[1-basis])} 相当</small></div>
     ${macro(r.v,'今回の1品')}<small>${unit[basis]}の量と食品表の数値を使用。前後の栄養を二重に加えません。</small>`;
    if(target.some(y=>y[3]===DAYSUM)){warn('この日は合計だけの記録があるため追加できません。');return}
    const row=[newId(),day,slot,r.n,r.g+'g',...r.v];
    if(JSON.stringify(cleanFoods([row])[0])!==JSON.stringify(row))return warn('記録内容を確認してください。');
    const stem=n=>n.replace(/（.*/,'');
    const dup=target.filter(y=>y[2]===slot&&stem(y[3])===stem(picked.n));
    at('Target').innerHTML=macro(sumOf([...target,row]),'記録後のこの日全体')+
     (dup.length?`<label class="dup60"><input type="checkbox" id="w60Agree"><span>${SLOT[slot]}に似た食品があります。重複しないことを確認しました。<small>${dup.slice(0,3).map(y=>esc(y[3]+' '+y[4])).join('、')}</small></span></label>`:'');
    act('record').textContent=SLOT[slot]+'に記録する';act('record').disabled=!!dup.length;
    if(at('Agree'))at('Agree').onchange=e=>{act('record').disabled=!e.target.checked};
    check={row,dup:!!dup.length};
   }
   at('Slot').onchange=e=>{slot=+e.target.value;warn('');update()};
   update();
  }
  function record(){
   if(stage!=='review'||!check||!el.open||check.dup&&!at('Agree')?.checked)return;
   const now=foods(),row=check.row,onDay=xs=>JSON.stringify(xs.filter(y=>y[1]===day)),r=make();
   // 通常の食事行に戻せないデータがある場合は、空欄とみなして上書きしない。
   try{
    const saved=localStorage.getItem(FDK);
    if(saved!==null&&JSON.stringify(JSON.parse(saved))!==JSON.stringify(now)){
     warn('現在の食事データを安全に読み直せません。元の記録を残して、追加を止めました。');return;
    }
   }catch{warn('食事の保存状態を確認できません。記録を変更せずに止めました。');return}
   if(onDay(now)!==onDay(snapshot)||now.some(y=>y[0]===row[0])||r.error||
      JSON.stringify(row.slice(1))!==JSON.stringify([day,slot,r.n,r.g+'g',...r.v])){
    warn('食事か入力が変わりました。閉じて最新の内容を確認してください。');return;
   }
   const prior=NU.q;
   if(!meal34.record(now,[...now,row],row[3]+' '+row[4]+' を'+SLOT[slot]+'に追加しました。'))return warn(NOSAVE);
   stage='done';dirty=false;check=null;markDay();NU.q=prior;
   if(location.hash==='#food'){
    NU.d=day===today()?0:day;NU.slot=slot;redoBody();close();
    document.querySelector('.m34undo')?.scrollIntoView({block:'nearest'});
   }else screen('saved','食事に記録しました',`<b>${isoOf(day)} の${SLOT[slot]}に追加しました。</b><a class="jump35" href="#food">食事を開く</a>`,'');
  }
  root.addEventListener('input',e=>{
   if(stage!=='weigh'||e.target.tagName!=='INPUT')return;
   const k=e.target.id.slice(3);
   if(/^g[0-3]$/.test(k))servings[+k[1]]=e.target.value;
   else if(Object.hasOwn(form,k))form[k]=e.target.value;
   dirty=true;warn('');paint();
  });
  el.addEventListener('click',e=>{
   const b=e.target.closest('[data-w60]');if(!b||!el.open||b.disabled)return;
   const [k,i]=b.dataset.w60.split(':');warn('');
   if(k==='weigh')return weigh();
   if(k==='record')return record();
   if(k==='search')return search();
   if(k==='pick'&&matches[+i]){picked=matches[+i];basis=classify(picked);return review()}
   if(k==='quick'){query=b.textContent;at('Query').value=query;return hits()}
   if(k==='basis'&&picked&&classify(picked)===-1){basis=+i;return review()}
   if(stage!=='weigh')return;
   if(k==='food'){
    const a=calc();if(a.error||a.f<=0)return;
    scroll=root.scrollTop;return picked?review():search();
   }
   if(k==='clear'){
    if(dirty&&!confirm('今回の計量値をすべて消しますか？ 食事は変わりません。'))return;
    for(const k of Object.keys(form))form[k]='';
    query='';picked=null;basis=-1;dirty=false;servings=[''];mode=0;tare=false;scroll=0;return weigh();
   }
   if(k==='swap'){
    [form.raw,form.done]=[form.done,form.raw];
    [form.rawTare,form.doneTare]=[form.doneTare,form.rawTare];
    for(const id of ['raw','done','rawTare','doneTare'])at(id).value=form[id];
    dirty=true;paint();return;
   }
   if(k==='initial'&&!base().error){form.pot=form.done;dirty=true}
   if(k==='all'&&!base().error){
    if(servings.some(x=>x.trim())&&!confirm('おかわりを含めた入力を、調理後の全量に置き換えますか？'))return;
    servings=[String(base().c/1000)];dirty=true;
   }
   if(k==='more'&&servings.length<4)servings.push('');
   if(k==='less'&&+i>0&&+i<servings.length){
    if(servings[+i].trim()&&!confirm('このおかわりの入力を外しますか？'))return;
    servings.splice(+i,1);
   }
   portions();paint();if(k==='more')at('g'+(servings.length-1)).focus();
  });
  weigh();
 }
 document.addEventListener('click',e=>{if(e.target.closest('#m60Open'))open()});
 return Object.freeze({open});
})();

// 食事の履歴は読み取り専用。買い物の数量は1/1000単位の整数、価格は販売単位ごとの円。
window.meal63=(()=>{
 const key='muscle-paper-cart63',cap=60,max=1000000000;
 const units=['g','ml','個','本','袋','枚','パック','箱','缶','杯','食','玉','束','切れ'];
 const aisles=['青果','肉・魚','冷蔵','冷凍','飲料','常温・調味料','その他'];
 const esc63=x=>esc(String(x)),num=n=>n.toLocaleString('ja-JP'),qty=(k,u)=>num(k/1000)+u;
 const norm=x=>String(x).normalize('NFKC').trim(),int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
 const read=(s,zero=NaN)=>!norm(s)?zero:/^\d{1,7}(\.\d{1,3})?$/.test(norm(s))?Math.round(Number(norm(s))*1000):NaN;
 const money=(s,limit)=>!norm(s)?null:/^\d{1,8}$/.test(norm(s))&&int(Number(norm(s)),1,limit)?Number(norm(s)):NaN;
 const id=x=>JSON.stringify([x.n,x.u]);
 const same=(x,y)=>id(x)===id(y);
 const blank=(u='個')=>({n:'',u,q:1000,h:0,p:units.indexOf(u)<2?null:1000,c:null,a:6,b:false});
 const empty=()=>({v:1,xs:[],budget:null});
 const checkName=n=>typeof n==='string'&&n===n.trim()&&n.length>0&&n.length<=40&&n!==DAYSUM&&!/[\x00-\x1f]/.test(n);
 const math=x=>{
  const need=Math.max(0,x.q-x.h),packs=!need?0:x.p===null?null:Math.ceil(need/x.p);
  return {need,packs,after:!need?x.h-x.q:packs===null?null:packs*x.p-need,cost:!need?0:packs===null||x.c===null?null:packs*x.c};
 };
 const valid=x=>x&&checkName(x.n)&&units.includes(x.u)&&int(x.q,1,max)&&int(x.h,0,max)&&
   (x.p===null||int(x.p,1,max))&&(x.c===null||x.p!==null&&int(x.c,1,999999))&&int(x.a,0,aisles.length-1)&&
   typeof x.b==='boolean'&&(!x.b||x.q>x.h)&&(math(x).packs||0)<=1000000;
 const validList=o=>o&&o.v===1&&(o.budget===null||int(o.budget,1,99999999))&&Array.isArray(o.xs)&&o.xs.length<=cap&&
    o.xs.every(valid)&&new Set(o.xs.map(id)).size===o.xs.length;
 // 見た目が似た品名・単位は勝手に同一視しない。「茶碗1杯」など分量不明の行は保留。
 function parse(s){
  const t=norm(s);
  const a=t.match(/^(\d{1,7}(?:\.\d{1,3})?)\s*(?:[×x]\s*1\s*)?(kg|g|ml|l|個|本|袋|枚|パック|箱|缶|杯|食|玉|束|切れ)$/i);
  if(!a)return null;
  const u=a[2].toLowerCase(),q=read(a[1])*(u==='kg'||u==='l'?1000:1);
  return int(q,1,max)?{u:u==='kg'?'g':u==='l'?'ml':u,q}:null;
 }
 const btn=(k,t,c='',i=-1,attr='')=>`<button type="button" data-m63="${k}" data-i="${i}" class="${c}" ${attr}>${t}</button>`;
 const primary=(k,t)=>btn(k,t,'primary35');
 const opts=(list,n)=>list.map((x,i)=>`<option value="${i}" ${i===n?'selected':''}>${esc63(x)}</option>`).join('');
 const select=(k,l,list,n)=>`<label>${l}<select id="m63${k}">${opts(list,n)}</select></label>`;
 const input=(k,l,v,ph='',type='decimal')=>`<label>${l}<input inputmode="${type}" id="m63${k}" autocomplete="off" maxlength="${type==='text'?40:12}" value="${esc63(v)}" placeholder="${esc63(ph)}"></label>`;
 const pair=(...items)=>`<div class="pair63">${items.join('')}</div>`;
 const amount=(x,m)=>m.need===0?'在庫で足りる':m.packs===null?'不足 '+qty(m.need,x.u):num(m.packs)+'点 × '+qty(x.p,x.u);
 const sum=a=>a.reduce((s,x)=>s+x,0);
 function products(){
  // 比較メモの品名、重さ・容量、価格だけを手動で選択できる。会員の栄養換算を使わない。
  try{
   const xs=JSON.parse(localStorage.getItem('muscle-paper-compare57')||'[]');
   if(!Array.isArray(xs)||xs.length>20)return [];
   return xs.flatMap(x=>{
    if(!x||!checkName(x.n)||!['g','ml'].includes(x.u)||!Number.isFinite(x.s)||!int(x.c,1,999)||!(x.p===null||int(x.p,1,999999)))return [];
    const p=read(x.s)*x.c;
    return int(p,1,max)?[{...blank(x.u),n:x.n,p,c:x.p,q:p}]:[];
   });
  }catch{return []}
 }
 function open(){
  const pane=localPane35('meal63','買い物リスト');if(!pane)return;
  const {el,root,q,close}=pane;
  const foot=document.createElement('footer');el.append(foot);
  const field=k=>q('m63'+k),val=k=>field(k).value,action=k=>el.querySelector('[data-m63="'+k+'"]');
  const tell=t=>foot.querySelector('[role=alert]').textContent=t;
  const end=location.hash==='#food'&&NU.d?NU.d:today(),memo=products();
  let page='',dirty=false,raw,cart,prior=null,filter=0,edit=-1,oldUnit='',source=[],range=0,slot=0,times=1,groups=[],selected=new Set(),plan=[];
  function screen(k,title,html,actions,y=0){
   page=k;dirty=false;
   el.querySelector('.head35 b').textContent=title;
   root.innerHTML=html;root.scrollTop=y;
   foot.innerHTML='<div class="notice35" role="alert"></div>'+actions;
  }
  const ask=()=>!dirty||confirm('追加・保存前の入力を破棄しますか？ 食事の記録は変わりません。');
  el.querySelector('[data-close35]').onclick=()=>{if(ask())close()};
  el.oncancel=e=>{if(!ask())e.preventDefault()};
  try{
   raw=localStorage.getItem(key);cart=raw===null?empty():JSON.parse(raw);
   if(!validList(cart))throw Error();
  }catch{
   screen('err','買い物リスト','<p>保存内容を読めません。上書きせずに止めました。食事の記録はそのままです。</p>','');return;
  }
  function save(next,msg,back=false,y=0){
   if(!validList(next))return tell('数量・価格や重複を見直してください。最大'+cap+'品まで保存できます。');
   try{
    if(localStorage.getItem(key)!==raw)return tell('別の画面で変更されています。上書きせず、開き直してください。');
    const z=next.xs.length||next.budget!==null?JSON.stringify(next):null;
    if(z===null)localStorage.removeItem(key);else localStorage.setItem(key,z);
    raw=z;
   }catch{return tell('保存できません。空き容量などをご確認ください。')}
   prior=back?null:cart;cart=next;list(y);tell(msg);
  }
  function list(y=0){
   const xs=cart.xs,rows=xs.map((x,i)=>({x,i,m:math(x)}));
   const shop=rows.filter(z=>z.m.need),left=shop.filter(z=>!z.x.b),done=shop.length-left.length;
   const cost=sum(shop.map(z=>z.m.cost||0)),unknown=shop.filter(z=>z.m.cost===null).length,remain=sum(left.map(z=>z.m.cost||0));
   const diff=cart.budget===null?null:cart.budget-cost;
   const budget=diff===null?'':diff<0?'入力額だけで予算を'+num(-diff)+'円超過':unknown?'予算 '+num(cart.budget)+'円 ・ 未入力あり':'予算まで '+num(diff)+'円';
   const stats=`<div class="hero35 overview63"><div><small>購入済み ／ 買う品</small><strong>${done} / ${shop.length}品</strong></div>
    <div><small>${unknown?'価格のある品の計':'購入見積もり'}</small><strong>${unknown===shop.length&&unknown?'未入力':num(cost)+'円'}</strong></div>
    <div class="bar63"><i style="width:${shop.length?100*done/shop.length:0}%"></i></div>
    <small>${unknown?'金額未定 '+unknown+'品 ・ 残りの判明分 '+num(remain)+'円':'残り '+num(remain)+'円'}${budget?'　'+budget:''}</small></div>`;
   const show=rows.filter(({x,m})=>!filter||filter===1&&m.need&&!x.b||filter===2&&x.b||filter===3&&!m.need);
   const row=({x,i,m})=>`<div class="item63 ${x.b?'done63':''}">
     ${m.need?btn('check',x.b?'✓':'','box63',i,`aria-label="${esc63(x.n)}を購入済み" aria-pressed="${x.b}"`):'<span class="home63">在庫</span>'}
     ${btn('edit',`<span><b>${esc63(x.n)}</b><small>${amount(x,m)}</small>${x.h?`<small>必要 ${qty(x.q,x.u)} ・ 在庫 ${qty(x.h,x.u)}</small>`:''}</span>
       <span>${!m.need?'':m.cost===null?'詳細':num(m.cost)+'円'} ›</span>`,'itemedit63',i)}
    </div>`;
   const groups=aisles.map((a,i)=>{
    const local=show.filter(z=>z.x.a===i);
    return local.length?`<section><h3>${a}<small>${local.length}品</small></h3>${local.map(row).join('')}</section>`:'';
   }).join('');
   const tabs=`<div class="tabs63">${['すべて','未購入','購入済み','在庫で足りる'].map((n,i)=>btn('filter',n,'',i,'aria-pressed="'+(i===filter)+'"')).join('')}</div>`;
   if(!xs.length)filter=0;
   const intro=`<div class="hero35"><small>いつもの食事から</small><strong>何を何点、買い足す？</strong>
     <p>食事の記録を選び、家にある量を引いて、必要な袋数や金額をまとめられます。</p></div>
     <h3>例えば、ヨーグルト</h3><p>1個110gを5個分。手元に110gあり、2個入りを買うなら<span class="eg63"> 2点 × 220g</span>。</p>
     <small>この例は保存されません。記録がなくても手入力から使えます。</small>`;
   screen('list','買い物リスト',`${xs.length?stats:intro}
    <div class="actions63">${btn('budget',cart.budget?'予算 '+num(cart.budget)+'円':'予算を入れる')+ (prior?btn('undo','1つ戻す'):'')}</div>
    ${xs.length?tabs+(groups||'<p>この条件の品はありません。</p>')+
     '<small>品名を押して在庫と売り方を調整。「点」は袋やセットなどの販売単位です。金額は購入済みを含む見積もりです。</small>'+
     '<details><summary>買い物を整理する</summary><div class="ops63">'+(done?btn('reset','購入チェックを全部外す')+btn('drop','購入済みだけ削除'):'')+btn('clear','全品と予算を消す')+'</div></details>':''}
    <small>この端末に最大${cap}品。食事・商品メモは変更しません。購入チェックで在庫は自動更新されません。</small>`,
    btn('new','＋ 手入力')+primary('history',xs.length?'食事から追加':'食事履歴から作る'),y);
  }

  function budget(){
   screen('budget','今回の予算',input('Budget','買い物の予算（円）',cart.budget??'','空欄で解除','numeric')+
    '<small>入力した価格での見積もりと比べます。購入チェックを付けた品も含みます。</small>',btn('back','戻る')+primary('limit','保存'));
   field('Budget').oninput=()=>{dirty=true};
  }
  const unitNote=u=>u==='ml'?'例　500mlを6本まとめて買うときは、1点分を 3000ml に。':u==='g'?'例　110gの2個入りなら、1点分は 220g。':'例　4'+u+'入りを買うときは、1点分に 4 を入力。';
  function editor(i=-1,pick=-1){
   edit=i;
   const x=pick!==-1?memo[pick]:cart.xs[i]||blank();
   oldUnit=x.u;
   const picker=i<0&&memo.length?select('From','「商品くらべ」から選ぶ（任意）',['手入力',...memo.map(z=>z.n+' ・ '+qty(z.p,z.u)+(z.c?'／'+num(z.c)+'円':''))],pick+1):'';
   const hint=pick!==-1?'<small>1点分の合計量と価格をコピーしました。必要量は今回の買い物に合わせて変えられます。</small>':'';
   screen('edit',i<0?'買う品を追加':'量と売り方を調整',
    `${picker}${hint}
    ${input('Name','品名',x.n,'例　ヨーグルト','text')}
    ${pair(select('Unit','単位',units,units.indexOf(x.u)),select('Aisle','売り場',aisles,x.a))}
    ${pair(input('Need','必要な量',x.q/1000),input('Have','家にある量',x.h?x.h/1000:'','0'))}
    <div class="sell63">${pair(input('Pack','1点分の量',x.p?x.p/1000:'','未定'),input('Cost','1点の価格（円）',x.c??'','未定','numeric'))}
     <small id="m63Hint"></small></div>
    <div id="m63Calc" aria-live="polite"></div>
    <details id="m63Vs"><summary>別の売り方と比べる</summary><div id="m63Choice"></div></details>
    ${i>=0?btn('remove','この品をリストから削除','del63'):''}
    <small>必要な量・在庫・販売量は同じ単位で入力します。容量が分からないときは不足量だけ残せます。</small>`,
    btn('back','戻る')+primary('keep',i<0?'リストに追加':'変更を保存'));
   if(field('From'))field('From').onchange=()=>{
    if(!dirty||confirm('入力中の内容を置き換えますか？'))editor(-1,+val('From')-1);
    else field('From').value=String(pick+1);
   };
   for(const k of ['Name','Need','Have','Pack','Cost'])field(k).oninput=()=>{dirty=true;calculate()};
   field('Aisle').onchange=()=>{dirty=true;calculate()};
   field('Unit').onchange=()=>{
    const u=units[+val('Unit')];
    if(u===oldUnit)return;
    if((i>=0||dirty||pick!==-1)&&!confirm('単位を変えると数量・在庫・販売量・価格は消えます。変更しますか？')){
     field('Unit').value=String(units.indexOf(oldUnit));return;
    }
    oldUnit=u;dirty=true;
    for(const k of ['Have','Cost','Need','Pack'])field(k).value='';
    if(units.indexOf(u)>1)field('Pack').value='1';
    choice(u);calculate();
   };
   choice(oldUnit);calculate();
  }
  function choice(u){
   const choices=memo.filter(z=>z.u===u);
   field('Choice').innerHTML=`<small>今の不足分を買い切るのに必要な金額と、使った後の残りで比べます。</small>
    ${choices.length?select('Product','同じ単位の商品メモから選ぶ',['店頭の値を入力',...choices.map(z=>z.n+' ・ '+qty(z.p,u)+(z.c?'／'+num(z.c)+'円':''))],0):''}
    ${pair(input('Alt','別の1点分（'+u+'）','','量'),input('Yen','1点の価格（円）','','価格','numeric'))}
    <div id="m63CostDiff" aria-live="polite"></div>${btn('swap','こちらの売り方に替える','switch63')}`;
   if(field('Product'))field('Product').onchange=()=>{
    const z=choices[+val('Product')-1];
    field('Alt').value=z?z.p/1000:'';
    field('Yen').value=z?.c??'';
    dirty=true;calculate();
   };
   for(const k of ['Alt','Yen'])field(k).oninput=()=>{
    if(field('Product'))field('Product').value=0;
    dirty=true;calculate();
   };
  }
  function compare(x){
   const panel=field('CostDiff');
   action('swap').disabled=true;
   if(!x||x.q<=x.h){
    panel.textContent=!x?'先に必要な量と単位を確認してください。':'家にある量で足ります。';return;
   }
   const p=read(val('Alt')),c=money(val('Yen'),999999),z={...x,p,c};
   if(!int(p,1,max)||!int(c,1,999999)||math(z).packs>1000000){
    panel.textContent='別の販売量と価格を入力してください。価格は1〜999,999円の整数です。';return;
   }
   const m=math(x),v=math(z),delta=m.cost===null?null:v.cost-m.cost;
   panel.innerHTML=`<b>${amount(z,v)}　${num(v.cost)}円</b><small>使った後の残り ${qty(v.after,x.u)}</small>
    ${delta===null?'':`<p>今の案との差　${delta?num(Math.abs(delta))+'円'+(delta>0?'高い':'安い'):'同じ金額'} ・ ${v.after===m.after?'同じ残量':'残り '+qty(Math.abs(v.after-m.after),x.u)+(v.after>m.after?'多い':'少ない')}</p>`}`;
   action('swap').disabled=false;
  }
  function swap(){
   if(action('swap').disabled)return;
   const p=val('Pack'),c=val('Cost');
   field('Pack').value=val('Alt');field('Cost').value=val('Yen');
   field('Alt').value=p;field('Yen').value=c;
   if(field('Product'))field('Product').value='0';
   dirty=true;calculate();field('Calc').scrollIntoView({block:'center'});
   tell('上の販売量と価格を入れ替えました。保存するまではリストに反映されません。');
  }
  function calculate(){
   const x={n:val('Name').trim(),u:units[+val('Unit')],q:read(val('Need')),h:read(val('Have'),0),
     p:read(val('Pack'),null),c:money(val('Cost'),999999),a:+val('Aisle'),b:false};
   const bad=!int(x.q,1,max)||!int(x.h,0,max)?'必要な量は0より大きく、在庫は0以上で入力してください。いずれも100万以内、小数第3位までです。':
    x.p!==null&&!int(x.p,1,max)?'1点分の量は0より大きく100万以内、小数第3位までです。':
    x.c!==null&&x.p===null?'価格を入れる場合は、1点分の量も入力してください。':
    x.c!==null&&!int(x.c,1,999999)?'1点の価格は1〜999,999円の整数で入力してください。':
    math(x).packs>1000000?'購入点数が100万を超えています。単位を確認してください。':
    !!x.n&&!checkName(x.n)?'品名を確認してください。':
    cart.xs.some((z,i)=>i!==edit&&same(z,x))?'同じ品名・単位が登録済みです。リストの品を押して数量を調整してください。':'';
   for(const [k,l] of [['Need','必要な量'],['Have','家にある量'],['Pack','1点分の量']])field(k).parentElement.firstChild.nodeValue=l+'（'+x.u+'）';
   field('Hint').textContent=unitNote(x.u);
   action('keep').disabled=!!bad||!checkName(x.n);
   compare(bad?null:x);
   if(bad){field('Calc').innerHTML='<p class="notice35">'+bad+'</p>';return null}
   const m=math(x),u=x.u;
   field('Calc').innerHTML=`<div class="hero35"><small>必要 ${qty(x.q,u)} − 在庫 ${qty(x.h,u)}　${m.need?'不足 '+qty(m.need,u):''}</small>
     <strong>${amount(x,m)}</strong>
     <small>${m.packs===null?'1点分の量を入れると購入点数が分かります。':(m.need?'買う量 '+qty(m.packs*x.p,u)+' ／ ':'')+'使った後の残り '+qty(m.after,u)}</small>
     ${m.cost!==null?`<b>見積もり ${num(m.cost)}円</b>`:''}</div>`;
   return valid(x)?x:null;
  }
  function keep(){
   const x=calculate();if(!x)return;
   const xs=cart.xs.slice();
   if(edit>=0){
    const z=xs[edit];
    if(z.b){
     if(['n','u','q','h','p'].some(k=>z[k]!==x[k])){
      if(!confirm('購入済みの品名や量が変わります。チェックを外して保存しますか？'))return;
     }else x.b=true;
    }
    xs[edit]=x;
   }else xs.push(x);
   filter=0;save({...cart,xs},edit>=0?'変更しました。':'買い物に追加しました。');
  }
  const spans=[1,3,7,14];
  function history(reuse=false){
   if(!reuse)source=foods().filter(x=>x[1]<=end&&x[1]>end-14&&x[3]!==DAYSUM&&x[3].trim());
   slot=0;times=1;range=spans.findIndex(n=>source.some(x=>x[1]>end-n));
   if(range<0)range=0;
   screen('history','食事履歴から選ぶ',
    `<div class="from63"><b>${isoOf(end)} まで</b><small>食事画面の選択日を含む期間です。日付は食事画面で変更できます。</small></div>
     ${pair(select('Range','期間',spans.map(n=>n===1?'選択日だけ':n+'日分'),range),select('Slot','時間帯',['すべて',...SLOT],slot))}
     <div class="pickbar63"><b id="m63Picked"></b>${btn('all','全て選ぶ')}${btn('none','選択解除')}</div>
     <div id="m63Groups"></div>
     <small>同じ品名で単位がそろう記録を合算します。料理名は材料に分けません。調理後・調理前の違いや、同名の別商品を確かめてください。</small>`,
     btn('back','戻る')+primary('review','選んだ品を確認'));
   for(const k of ['Range','Slot'])field(k).onchange=()=>{
    if(selected.size&&!confirm('期間か時間帯を変えると、選択を解除します。変更しますか？')){
     field('Range').value=String(range);field('Slot').value=String(slot);return;
    }
    range=+val('Range');slot=+val('Slot');gather();
   };
   gather();
  }
  function gather(){
   const map=new Map();
   for(const r of source){
    if(r[1]<=end-spans[range]||slot&&+r[2]!==slot-1)continue;
    const n=r[3].trim(),a=parse(r[4]),u=a?.u||'',k=JSON.stringify([n,u,u?'':r[4]]);
    if(!map.has(k))map.set(k,{n,u,q:0,rows:[],orig:r[4]});
    const x=map.get(k);x.rows.push(r);x.q+=a?.q||0;
   }
   groups=[...map.values()].sort((a,b)=>b.rows.length-a.rows.length||b.rows.at(-1)[1]-a.rows.at(-1)[1]);
   selected=new Set();
   field('Groups').innerHTML=groups.map((g,i)=>`<div class="choose63">
      <label><input type="checkbox" data-pick63="${i}"><span>${esc63(g.n)}<small>${g.rows.length}件${!g.u?' ・ 量を次で入力':''}</small></span><b>${g.u?qty(g.q,g.u):esc63(g.orig||'量なし')}</b></label>
      <details><summary>元の記録</summary>${g.rows.map(r=>`<small>${isoOf(r[1])}　${SLOT[r[2]]}　${esc63(r[4]||'量なし')}</small>`).join('')}</details></div>`).join('')||
     '<p>この期間・時間帯には品別の記録がありません。期間を変えるか、リストの手入力を使えます。</p>';
   field('Groups').onchange=e=>{
    if(!e.target.matches('[data-pick63]'))return;
    const i=+e.target.dataset.pick63;
    e.target.checked?selected.add(i):selected.delete(i);
    picked();
   };
   picked();
  }
  function picked(){
   field('Picked').textContent=selected.size+' / '+groups.length+'品';
   action('all').disabled=!groups.length||groups.length>cap;
   action('none').disabled=!selected.size;
   action('review').disabled=!selected.size||selected.size>cap;
   tell(selected.size>cap?'一度に選べるのは'+cap+'品までです。':'');
  }
  function review(){
   plan=[...selected].map(i=>groups[i]).map(g=>({n:g.n,u:g.u||'個',q:g.u?g.q:null,orig:g.orig,t:g.rows.length}));
   screen('review','買う量を確認',
    `<small>選択した記録の合計を何回分買うか決めます。食べる量の提案ではありません。</small>
     ${select('Times','まとめて用意する回数',Array.from({length:10},(_,i)=>(i+1)+'回分'),times-1)}
     <small>下の欄は1回分です。単位が不明な品は、選んだ記録すべての合計量を入力してください。</small>
     ${plan.map((z,i)=>`<div class="review63"><b>${esc63(z.n)}</b>
       <small>${z.t}件　${z.q!==null?'合計 '+qty(z.q,z.u):esc63(z.orig||'量不明')+' ・ 要入力'}</small>
       ${pair(input('Q'+i,'1回分',z.q!==null?z.q/1000:'','合計を入力'),select('U'+i,'単位',units,units.indexOf(z.u)))}<small id="m63Sum${i}"></small></div>`).join('')}
     <small>既存の品と品名・単位が一致した場合は、必要量だけを足します。購入済みの品は、いったんチェックを外すか削除してください。</small>`,
     btn('choose','選び直す')+primary('import','買い物に追加'));
   field('Times').onchange=()=>{times=+val('Times')+1;dirty=true;evaluate()};
   plan.forEach((z,i)=>{
    field('Q'+i).oninput=()=>{dirty=true;evaluate()};
    field('U'+i).onchange=()=>{field('Q'+i).value='';dirty=true;evaluate()};
   });
   evaluate();
  }
  function evaluate(){
   let count=0,merges=0,invalid=false;const xs=cart.xs.slice(),seen=new Set();
   plan.forEach((z,i)=>{
    const n=z.n,u=units[+val('U'+i)],q=read(val('Q'+i))*times;
    const idx=xs.findIndex(x=>same(x,{n,u})),old=xs[idx],k=id({n,u});
    const next=old?{...old,q:old.q+q}:{...blank(u),q,n};
    const bad=!checkName(n)?'この品名は手入力から追加してください。':!int(q,1,max)?'量を確認してください。合計100万以内。':
     seen.has(k)?'同じ品名・単位は1行にまとめてください。':old?.b?'購入済みです。チェックを確認してください。':
     !valid(next)?'合計量・販売点数が上限を超えます。':'';
    seen.add(k);
    const box=field('Sum'+i);
    box.textContent=bad||(!old?'追加する量 '+qty(q,u):'既存 '+qty(old.q,u)+' ＋ '+qty(q,u)+' → '+qty(next.q,u));
    box.classList.toggle('bad63',!!bad);
    if(bad){invalid=true;return}
    if(old){xs[idx]=next;merges++}else xs.push(next);
    count++;
   });
   const full=xs.length>cap;
   action('import').disabled=invalid||full||!count;
   tell(full?'保存は合計'+cap+'品までです。品数を減らしてください。':invalid?'量や重複を確認してください。':merges?'既存の'+merges+'品に必要量を加算します。':'');
   action('import').textContent=invalid||full?'買い物に追加':count+'品を追加';
   return {xs,merges,count};
  }
  function add(){
   const {xs,merges,count}=evaluate();
   if(action('import').disabled)return;
   if(merges&&!confirm('同じ品名・単位の'+merges+'品は、前の必要量に足して保存しますか？'))return;
   filter=0;save({...cart,xs},'食事から'+count+'品を追加しました。品名を押して在庫と価格を入力できます。');
  }
  el.addEventListener('click',e=>{
   const b=e.target.closest('[data-m63]');if(!b||b.disabled||!el.open)return;
   const k=b.dataset.m63,i=+b.dataset.i,x=cart.xs[i];
   if(k==='back'){if(ask())list();return}
   if(page==='list'){
    if(k==='new')editor();
    if(k==='budget')budget();
    if(k==='edit'&&x)editor(i);
    if(k==='history')history();
    if(k==='filter'&&int(i,0,3)){filter=i;list()}
    if(k==='check'&&x&&math(x).need){
     const xs=cart.xs.slice();xs[i]={...x,b:!x.b};
     save({...cart,xs},x.b?'未購入に戻しました。':'購入済みにしました。',false,root.scrollTop);
    }
    if(k==='undo'&&prior){filter=0;save(prior,'直前の操作を戻しました。',true)}
    if(k==='reset'&&confirm('購入チェックをすべて外しますか？ 在庫・必要量は変更しません。')){
     filter=0;save({...cart,xs:cart.xs.map(z=>({...z,b:false}))},'チェックを外しました。');
    }
    if(k==='drop'&&confirm('購入済みの品だけを買い物リストから削除しますか？')){
     filter=0;save({...cart,xs:cart.xs.filter(z=>!z.b)},'購入済みを削除しました。');
    }
    if(k==='clear'&&confirm('この端末の買い物リストと予算をすべて消しますか？ 食事記録と商品メモは残ります。')){
     filter=0;save(empty(),'買い物リストと予算を消しました。');
    }
   }else if(page==='budget'&&k==='limit'){
    const budget=money(val('Budget'),99999999);
    if(Number.isNaN(budget))return tell('1〜99,999,999円の整数を入力してください。空欄で解除できます。');
    save({...cart,budget},budget?'予算を保存しました。':'予算を解除しました。');
   }else if(page==='edit'){
    if(k==='swap')swap();
    if(k==='keep')keep();
    if(k==='remove'&&edit>=0&&confirm('この品を買い物リストから削除しますか？')){
     filter=0;save({...cart,xs:cart.xs.filter((_,j)=>j!==edit)},'1品削除しました。');
    }
   }else if(page==='history'){
    if(k==='all'||k==='none'){
     selected.clear();
     root.querySelectorAll('[data-pick63]').forEach(ch=>{ch.checked=k==='all';if(ch.checked)selected.add(+ch.dataset.pick63)});
     picked();
    }
    if(k==='review'&&selected.size)review();
   }else if(page==='review'){
    if(k==='import')add();
    if(k==='choose'&&ask()){
     const keep=[...selected],r=range,t=slot;
     history(true);range=r;slot=t;field('Range').value=r;field('Slot').value=t;gather();
     for(const j of keep){
      const ch=root.querySelector('[data-pick63="'+j+'"]');
      if(ch){selected.add(j);ch.checked=true}
     }
     picked();
    }
   }
  });
  list();
 }
 document.addEventListener('click',e=>{if(e.target.closest('#m63Open'))open()});
 return Object.freeze({open});
})();
