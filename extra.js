// 用語辞典・週ごとの新着・画像カード・マイバーベル・用語クイズ（app.js の部品を使う）

// ===== 用語辞典 =====
TERMS.forEach(t => { t.n = norm(t.w); t.key = "w-" + hash36(t.n); });
const TERM_OF = new Map(TERMS.map(t => [t.key, t]));
// 文章の中に出てくる用語（長い言葉を優先）
function termsIn(text, max) {
  const h = norm(text), out = [];
  for (const t of TERMS.slice().sort((a, b) => b.n.length - a.n.length)) {
    if (out.length >= max) break;
    const ns = t.w.includes("・") ? t.w.split("・").map(norm) : [t.n];
    // 英字だけの略語は、ほかの英単語の一部に当てない
    if (ns.some(n => /^[a-z0-9]+$/.test(n) ? new RegExp(`(^|[^a-z0-9])${n}([^a-z0-9]|$)`).test(h) : h.includes(n)) && !out.some(o => o.n.includes(t.n))) out.push(t);
  }
  return out;
}
const hasStudy = t => { ensureIndex(); return t.has === undefined ? t.has = expandTerm(t.q).words.some(w => found(w.raw)) : t.has; };
const termBox = (t, open) => `<details class="term"${open ? " open" : ""} id="${t.key}"><summary>${esc(t.w)}<small>${esc(t.y)}</small></summary><p>${esc(t.d)}</p><div class="btns">${hasStudy(t) ? `<button class="link" type="button" data-goq="${esc(t.q)}">この言葉の研究をさがす</button>` : ""}<button class="link" type="button" data-copy="${t.key}">リンクをコピー</button></div></details>`;
function openDict(focus) {
  openPage("用語辞典", `論文や投稿によく出てくる${TERMS.length}語を、かんたんな言葉で説明しています。`,
    `<div class="sec"><label class="find" for="dq"><input id="dq" class="plain" type="search" placeholder="言葉をさがす（ひらがなでもOK）" autocomplete="off" aria-label="用語をさがす"></label>
    <div class="scroll chips" id="dgroups"><button class="chip" type="button" data-dg="" aria-pressed="true">すべて</button>${Object.keys(TERMS_BY).map(g => `<button class="chip" type="button" data-dg="${g}" aria-pressed="false">${g}</button>`).join("")}</div></div>
    <div id="dlist"></div><div class="sec"><button class="btn main" type="button" data-tquiz="start">用語クイズに挑戦</button></div>`, "dict");
  let g = "";
  const draw = () => {
    const q = norm($("dq").value.trim());
    const xs = TERMS.filter(t => (!g || t.g === g) && (!q || t.n.includes(q) || t.y.includes(q) || norm(t.d).includes(q))).sort((a, b) => (q ? (b.n.startsWith(q) || b.y.startsWith(q)) - (a.n.startsWith(q) || a.y.startsWith(q)) : 0));
    $("dlist").innerHTML = xs.length ? Object.keys(TERMS_BY).map(k => { const ys = xs.filter(t => t.g === k); return ys.length ? `<div class="sec"><h2>${k}</h2>${ys.map(t => termBox(t, focus === t || (q && xs.length <= 3))).join("")}</div>` : ""; }).join("") : `<div class="empty">この言葉はまだのっていません。</div>`;
  };
  $("dq").addEventListener("input", draw);
  $("dgroups").addEventListener("click", e => { const b = e.target.closest("[data-dg]"); if (!b) return; g = b.dataset.dg; $("dgroups").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); });
  draw();
  if (focus) $(focus.key).scrollIntoView({ block: "center" });
}

// ===== 週ごとの新着 =====
const dayNo = d => { const [y, m, x] = d.split("-").map(Number); return Math.floor(Date.UTC(y, m - 1, x) / 864e5); };
const monday = d => { const n = dayNo(d); return n - (n + 3) % 7; };
const md = n => { const t = new Date(n * 864e5); return `${t.getUTCMonth() + 1}/${t.getUTCDate()}`; };
let WEEKS = null;
function weeks() {
  if (!WEEKS) { WEEKS = new Map(); NEWEST.forEach(p => { const k = monday(p.date); if (!WEEKS.has(k)) WEEKS.set(k, []); WEEKS.get(k).push(p); }); }
  return WEEKS;
}
function openWeek(k) {
  const W = weeks(), ks = [...W.keys()]; if (!W.has(k)) k = ks[0];
  const ps = W.get(k), i = ks.indexOf(k), y = new Date(k * 864e5).getUTCFullYear();
  const top = ps.slice().sort((a, b) => b.views - a.views).filter(p => p.views > 0).slice(0, 3);
  const per = CATS.map(c => [c, ps.filter(p => p.cat === c).length]).filter(x => x[1]);
  openPage(`${md(k)}〜${md(k + 6)}の新着`, `${y}年のこの週は${ps.length}本でした。`,
    `<div class="sec btns">${ks[i + 1] !== undefined ? `<a class="btn" href="#n-${ks[i + 1]}">前の週</a>` : ""}${i > 0 ? `<a class="btn" href="#n-${ks[i - 1]}">次の週</a>` : ""}</div>
    <div class="sec"><h2>分野の内訳</h2><div class="bars">${per.map(([c, n]) => `<div style="--c:${CAT_COLOR[c]}"><span>${c}</span><span><i style="width:${n / Math.max(...per.map(x => x[1])) * 100}%"></i></span><b>${n}本</b></div>`).join("")}</div></div>
    ${ps.length > 4 && top.length ? `<div class="sec"><h2>この週によく見られた3本</h2><div class="list">${top.map(p => row(p)).join("")}</div></div>` : ""}`, "n-" + k, ps);
}

// ===== ストーリー用の画像カード =====
function wrap(cx, text, w) {
  const lines = []; let l = "";
  // 数字や英単語は途中で折り返さない
  for (const c of text.match(/[A-Za-z0-9.,%]+|[\s\S]/g) || []) { if (cx.measureText(l + c).width > w && !/[、。？！」）]/.test(c)) { lines.push(l); l = c; } else l += c; }
  if (l) lines.push(l); return lines;
}
function paintCard(p, img) {
  const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d"), F = '"Hiragino Sans","Yu Gothic UI","Noto Sans JP","Meiryo",sans-serif', col = CAT_COLOR[p.cat];
  x.fillStyle = "#ffd429"; x.fillRect(0, 0, W, H);
  // バーベル
  x.fillStyle = "#9aa0aa"; x.fillRect(150, 226, 780, 26);
  [[200, 170], [246, 130], [292, 96]].forEach(([dx, h], i) => { x.fillStyle = [col, "#14161a", "#fff"][i]; x.fillRect(dx, 239 - h / 2, 38, h); x.fillRect(W - dx - 38, 239 - h / 2, 38, h); });
  // 先に文字の大きさを決めて、白い部分の高さを合わせる
  x.font = `800 74px ${F}`; const tl = wrap(x, p.title, W - 260).slice(0, 5);
  let size = 58, ls; do { size -= 2; x.font = `500 ${size}px ${F}`; ls = wrap(x, p.sum, W - 260); } while (tl.length * 100 + ls.length * size * 1.6 > 860 && size > 26);
  const bh = 330 + tl.length * 100 + ls.length * size * 1.6;
  x.fillStyle = "#fff"; x.beginPath(); x.roundRect ? x.roundRect(70, 330, W - 140, bh, 48) : x.rect(70, 330, W - 140, bh); x.fill();
  if (img) { x.save(); x.beginPath(); x.arc(W / 2, 239, 118, 0, 7); x.clip(); x.drawImage(img, W / 2 - 118, 121, 236, 236); x.restore(); }
  x.textBaseline = "top"; x.fillStyle = col; x.fillRect(130, 412, 22, 46);
  x.fillStyle = "#14161a"; x.font = `700 38px ${F}`; x.fillText(`${p.cat}　${p.ev ? STARS[p.ev] : ""}`, 172, 414);
  let y = 500; x.font = `800 74px ${F}`; tl.forEach(l => { x.fillText(l, 130, y); y += 100; });
  y += 26; x.font = `500 ${size}px ${F}`;
  x.fillStyle = "#33373f"; ls.forEach(l => { x.fillText(l, 130, y); y += size * 1.6; });
  x.fillStyle = "#595d66"; x.font = `400 28px ${F}`; x.fillText((wrap(x, p.ref || p.design, W - 260)[0] || ""), 130, 330 + bh - 76);
  x.fillStyle = "#14161a"; x.textAlign = "center"; x.font = `800 52px ${F}`; x.fillText("マッスル論文データベース", W / 2, 1590); x.font = `700 42px ${F}`; x.fillText("@muscle.paper", W / 2, 1668);
  return c.toDataURL("image/png");
}
function makeCard(id) {
  const p = BY_ID.get(id), img = new Image();
  const done = i => {
    let url; try { url = paintCard(p, i); } catch (e) { url = paintCard(p, null); } // 絵が使えない環境では、絵なしで作る
    sheet.innerHTML = `<div class="sheet"><header><b>画像カード</b><button class="x" type="button" data-close="1" aria-label="閉じる">×</button></header><p>画像を長押し（パソコンは右クリック）すると保存できます。ストーリーにそのまま使える大きさです。</p><img class="cardimg" src="${url}" alt="${esc(p.title)}の画像カード" width="1080" height="1920"><button class="btn" type="button" data-back="${esc(p.id)}">研究にもどる</button></div>`;
    sheet.scrollTop = 0;
  };
  img.onload = () => done(img); img.onerror = () => done(null); img.src = "mochi.png";
}
function paintWeekCard(info, img) {
  const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d"), F = '"Hiragino Sans","Yu Gothic UI","Noto Sans JP","Meiryo",sans-serif';
  x.fillStyle = "#ffd429"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#9aa0aa"; x.fillRect(150, 226, 780, 26);
  [[200, 170], [246, 130], [292, 96]].forEach(([dx, h], i) => { x.fillStyle = ["#cf2e29", "#14161a", "#fff"][i]; x.fillRect(dx, 239 - h / 2, 38, h); x.fillRect(W - dx - 38, 239 - h / 2, 38, h); });
  const kpis = [info.sets ? [`${info.sets}セット`, "合計セット"] : null, info.vol ? [`${yen(info.vol)}kg`, "合計重量"] : null, info.dist ? [`${yen(info.dist)}m`, "泳いだ距離"] : null].filter(Boolean).slice(0, 3);
  const shownParts = info.parts.slice(0, 6);
  const bh = Math.min(1180, (shownParts.length ? 578 + shownParts.length * 78 : 500) + (info.st > 1 ? 82 : 24));
  x.fillStyle = "#fff"; x.beginPath(); x.roundRect ? x.roundRect(70, 330, W - 140, bh, 48) : x.rect(70, 330, W - 140, bh); x.fill();
  if (img) { x.save(); x.beginPath(); x.arc(W / 2, 239, 118, 0, 7); x.clip(); x.drawImage(img, W / 2 - 118, 121, 236, 236); x.restore(); }
  x.textBaseline = "top"; x.fillStyle = "#1750c4"; x.fillRect(130, 412, 22, 46);
  x.fillStyle = "#14161a"; x.font = `700 38px ${F}`; x.fillText(`${info.range} のトレーニング記録`, 172, 414);
  x.font = `800 72px ${F}`; x.fillText(`今週 ${info.days}回`, 130, 496);
  const kw = Math.floor((W - 260 - Math.max(0, kpis.length - 1) * 24) / Math.max(1, kpis.length));
  kpis.forEach(([val, lbl], i) => {
    const bx = 130 + i * (kw + 24);
    x.fillStyle = "#f4f4f2"; x.beginPath(); x.roundRect ? x.roundRect(bx, 616, kw, 168, 24) : x.rect(bx, 616, kw, 168); x.fill();
    x.fillStyle = "#595d66"; x.font = `700 30px ${F}`; x.fillText(lbl, bx + 24, 644);
    x.fillStyle = "#14161a"; x.font = `800 ${kpis.length >= 3 ? 38 : 46}px ${F}`; x.fillText(val, bx + 24, 704);
  });
  let y = 840;
  if (shownParts.length) {
    x.fillStyle = "#14161a"; x.font = `700 38px ${F}`; x.fillText("部位ごとのセット数", 130, y); y += 68;
    const mx = Math.max(14, ...shownParts.map(p => p[1]));
    shownParts.forEach(([nm, n]) => {
      x.fillStyle = "#14161a"; x.font = `700 34px ${F}`; x.fillText(nm, 130, y);
      x.fillStyle = "#ecece8"; x.fillRect(340, y + 6, 460, 32);
      x.fillStyle = "#1750c4"; x.fillRect(340, y + 6, Math.max(12, Math.round(460 * n / mx)), 32);
      x.fillStyle = "#14161a"; x.font = `800 34px ${F}`; x.fillText(`${n}セット`, 822, y);
      y += 78;
    });
  }
  if (info.st > 1) { x.fillStyle = "#595d66"; x.font = `700 32px ${F}`; x.fillText(`${info.st}日連続で記録中`, 130, 330 + bh - 82); }
  x.fillStyle = "#14161a"; x.textAlign = "center"; x.font = `800 52px ${F}`; x.fillText("マッスル論文データベース", W / 2, 1590);
  x.font = `700 42px ${F}`; x.fillText("@muscle.paper", W / 2, 1668);
  return c.toDataURL("image/png");
}
function makeWeekCard() {
  const xs = logs(), mon = monOf(today()), wk = xs.filter(l => l.d >= mon), c = weekSets(xs, mon);
  const parts = Object.keys(c).sort((a, b) => c[b] - c[a]).map(k => [partName(k), c[k]]);
  const info = { range: `${md(mon)}〜${md(mon + 6)}`, days: wk.length, sets: Object.values(c).reduce((a, b) => a + b, 0), vol: wk.reduce((a, l) => a + (l.x || []).reduce((p, e) => p + e[1].reduce((q, s) => q + setVol(s), 0), 0), 0), dist: wk.reduce((a, l) => a + (l.dist || 0), 0), parts, st: streak() };
  const img = new Image(), done = i => {
    let url; try { url = paintWeekCard(info, i); } catch (e) { url = paintWeekCard(info, null); }
    sheet.innerHTML = `<div class="sheet"><header><b>今週の記録カード</b><button class="x" type="button" data-close="1" aria-label="閉じる">×</button></header><p>画像を長押し（パソコンは右クリック）すると保存できます。ストーリーにそのまま使える大きさです。</p><img class="cardimg" src="${url}" alt="今週のトレーニング記録の画像カード" width="1080" height="1920"><button class="btn" type="button" data-close="1">閉じる</button></div>`;
    if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
  };
  img.onload = () => done(img); img.onerror = () => done(null); img.src = "mochi.png";
}

// ===== マイバーベル：見た研究が増えるほど重くなる =====
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
function markDay() { const a = load("muscle-paper-days", []), t = today(); if (!a.includes(t)) { a.push(t); keep("muscle-paper-days", a.slice(-400)); } }
function streak() { const s = new Set(load("muscle-paper-days", [])); let t = today(), n = 0; if (!s.has(t)) t--; while (s.has(t)) { n++; t--; } return n; }
const PLATES = [[25, "#cf2e29", 100], [20, "#1a5fd0", 100], [15, "#e0a800", 90], [10, "#1a8449", 78], [5, "#f1f1ee", 60], [2.5, "#14161a", 48], [1.25, "#9aa0aa", 38]];
function barbell() {
  const n = [...READ].filter(id => BY_ID.has(id)).length, kg = 20 + n * 2.5, st = streak(); let side = n * 1.25; const ps = [];
  PLATES.forEach(([w, c, h]) => { while (side >= w) { ps.push([c, h]); side -= w; } });
  const show = ps.slice(0, 9), one = ([c, h]) => `<i style="--c:${c};height:${h}%"></i>`;
  return `<div class="sec"><h2>マイバーベル ${kg.toLocaleString("ja-JP")}kg</h2><p class="note">研究を1本見るたびに2.5kg重くなります。${st > 1 ? `${st}日連続で読んでいます。` : ""}</p><div class="mybar" role="img" aria-label="${kg}キロのバーベル"><span>${show.slice().reverse().map(one).join("")}</span><img src="mochi.png" alt="" width="72" height="72"><span>${show.map(one).join("")}</span></div></div>`;
}

// ===== 用語クイズ（4択） =====
const TQ = { list: [], i: 0, ok: 0, pick: null };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function startTerms() {
  TQ.list = shuffle(TERMS.slice()).slice(0, 5).map(t => ({ t, c: shuffle([t, ...shuffle(TERMS.filter(x => x !== t && x.g === t.g)).slice(0, 3)]) }));
  TQ.i = 0; TQ.ok = 0; TQ.pick = null; drawTerms();
}
function drawTerms() {
  const n = TQ.list.length;
  if (TQ.i >= n) return playBox(`${who("用語クイズの結果")}<div class="score">${TQ.ok}/${n}</div><h2>${TQ.ok === n ? "用語マスター！" : TQ.ok >= 3 ? "かなり分かってる" : "辞典で復習しよう"}</h2><div class="btns"><button class="btn main" type="button" data-tquiz="start">もう一回</button><a class="btn" href="#dict">用語辞典を見る</a><button class="btn" type="button" data-quiz="end">おわる</button></div>`);
  const { t, c } = TQ.list[TQ.i], hide = t.d.split(t.w).join("○○");
  playBox(`${who(`${n}問中 ${TQ.i + 1}問目`)}<h2>これは何の説明？</h2><div class="ans">${esc(hide)}</div><div class="opts">${c.map((x, i) => `<button class="btn${TQ.pick !== null && x === t ? " right" : TQ.pick === i ? " wrong" : ""}" type="button" data-tpick="${i}"${TQ.pick !== null ? " disabled" : ""}>${esc(x.w)}${TQ.pick !== null && x === t ? "　正解" : ""}</button>`).join("")}</div>${TQ.pick !== null ? `<button class="btn main" type="button" data-tquiz="next">次へ</button>` : ""}`);
}

// ===== 記録の引き継ぎ（別のブラウザや新しいスマホへ） =====
// 形：MPDB1~保存した研究~見た研究~その他。最後まで貼れていないコードは読み込まない
const CODE_IDS = s => s.split(".").filter(x => /^[\w-]{8,20}$/.test(x));
function makeCode(detail = false) {
  const rest = { quiz: load("muscle-paper-quiz", {}), days: load("muscle-paper-days", []), coach: load(CK, null), log: packLogs(logs()), body: bodies(), sets: mySets(), food: detail ? foods() : packFoods(), eat: eat(), vital: vitals(), prep: prepOf(), goal: b3(), hy: hyLogs(), hyset: load(HYK, null), team: teamGet(), smenu: smGet(), places: vsGet(), ...gxPack() };
  return ["MPDB1", [...FAV].join("."), [...READ].join("."), btoa(JSON.stringify(rest).replace(/[^\x20-\x7e]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))), "end"].join("~");
}
function readCode(s) {
  const a = String(s).replace(/\s+/g, "").split("~"); if (a[0] !== "MPDB1") return "引き継ぎコードではないようです。「MPDB1」から始まる文字を、全部貼ってください。";
  let r; try { if (a.length !== 5 || a[4] !== "end") throw 0; r = JSON.parse(atob(a[3])); } catch (e) { return "コードが途中で切れています。もう一度コピーして、最後まで貼ってください。"; }
  if (!r || typeof r !== "object" || Array.isArray(r)) return "記録の形式を確認してください。";
  const failures = writeFailures;
  const f0 = FAV.size, r0 = READ.size; pull(FAV, "muscle-paper-fav"); pull(READ, "muscle-paper-read");
  CODE_IDS(a[1]).forEach(x => FAV.add(x)); CODE_IDS(a[2]).forEach(x => READ.add(x));
  keep("muscle-paper-fav", [...FAV]); keep("muscle-paper-read", [...READ]);
  if (r && Array.isArray(r.days)) keep("muscle-paper-days", [...new Set([...load("muscle-paper-days", []), ...r.days.filter(Number.isInteger)])].sort((x, y) => x - y).slice(-400));
  if (r && r.quiz && r.quiz.n > load("muscle-paper-quiz", { n: 0 }).n) keep("muscle-paper-quiz", { n: +r.quiz.n || 0, ok: +r.quiz.ok || 0 });
  const mine = plan0(); if (r && r.coach && r.coach.a && (!mine || r.coach.at > mine.at)) { keep(CK, r.coach); if (!plan0()) mine ? keep(CK, mine) : keep(CK, null); }
  const ln = r ? addLogs(unpackLogs(r.log)) : 0, bn = r ? addBodies(r.body) : 0, sn = r ? addSets(r.sets) : 0, fn = r ? addFoods(r.food) : 0, vn = r ? addVitals(r.vital) : 0, hn = addHy(r.hy), tn = addTeam(r.team), mn = addSm(r.smenu), pn = addPlaces(r.places), gn = gxTake(r); if (r.hyset && !load(HYK, null)) { keep(HYK, r.hyset); hyKeep(hyGet()); }
  if (r) { addEat(r.eat); addB3(r.goal); if (!prepOf() && cleanPrep(r.prep)) keep(PRK, cleanPrep(r.prep)); }
  if (writeFailures !== failures) return "一部の記録を保存できませんでした。空き容量を確認して、もう一度読み込んでください。";
  return `読み込みました。保存が${FAV.size - f0}本、見た研究が${READ.size - r0}本${ln ? `、トレ記録が${ln}回分` : ""}${bn ? `、体重が${bn}日分` : ""}${sn ? `、マイセットが${sn}個` : ""}${fn ? `、食事が${fn}品` : ""}${vn ? `、体脂肪率・血圧が${vn}日分` : ""}${hn ? `、HYROXが${hn}回分` : ""}${tn ? `、水泳の名簿が${tn}人分` : ""}${mn ? `、水泳メニューが${mn}個` : ""}${pn ? `、ジム・プールが${pn}か所` : ""}${gn}ふえました。`;
}
const canKeep = () => { try { localStorage.setItem("muscle-paper-test", "1"); const ok = localStorage.getItem("muscle-paper-test") === "1"; localStorage.removeItem("muscle-paper-test"); return ok; } catch (e) { return false; } };
function downloadRecords() {
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([makeCode(true)], {type:"text/plain;charset=utf-8"}));
  link.href = url;
  link.download = "muscle-paper-" + new Date(today()*86400000).toISOString().slice(0,10) + ".txt";
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  $("moveout").textContent = "ダウンロード先にファイルがあることを確認してください。";
}
async function previewRecords(input) {
  const file = input.files[0], out = $("moveout"), box = $("movein");
  if (!file) return;
  input.value = "";
  try {
    if (file.size > 32*1024*1024) throw Error();
    const code = (await file.text()).trim(), a = code.split("~");
    if (a.length !== 5 || a[0] !== "MPDB1" || a[4] !== "end" || [a[1],a[2]].some(v => CODE_IDS(v).join(".") !== v)) throw Error();
    const r = JSON.parse(atob(a[3]));
    if (!r || !Array.isArray(r.food) || !Array.isArray(r.log?.x) || !Array.isArray(r.body)) throw Error();
    const meals = cleanFoods(r.food), sessions = unpackLogs(r.log);
    if (meals.length !== r.food.length || sessions.length !== r.log.x.length) throw Error();
    if (!box.isConnected) return;
    box.value = code;
    out.textContent = "ファイル内の保存研究 " + CODE_IDS(a[1]).length + "本、トレ " + sessions.length + "回、食事 " + meals.length + "件、体重 " + r.body.length + "件。まだ反映していません。「読み込む」で取り込みます。";
  } catch {
    box.value = "";
    out.textContent = "このファイルは読み込めません。アプリで保存した引き継ぎファイルを選んでください。";
  }
  out.scrollIntoView({block:"center"});
}
document.addEventListener("change", e => { if (e.target.id === "recordFile") previewRecords(e.target); });
const moveBox = () => `<div class="sec" id="recordTransfer"><h2>記録の引き継ぎ</h2><div class="play"><p>サイトを更新しても、保存した研究やトレ記録は消えません。ただし、次のときは引き継がれません。</p><ul><li>ブラウザの履歴やデータを消したとき</li><li>InstagramからひらいたときとSafariなど、別のアプリでひらいたとき</li><li>プライベートモードや、新しいスマホでひらいたとき</li></ul><p>端末を変える前に、ファイルを保存しておきましょう。端末に残っている60日より前の食事も明細のまま保存できます。</p>
<div class="btns"><button class="btn main" type="button" data-move="file">記録をファイルに保存</button><button class="btn" type="button" data-move="choose">ファイルを選ぶ</button></div>
<input type="file" hidden id="recordFile" accept=".txt,text/plain">
<p class="note">ファイルとコードには体の記録が含まれます。暗号化されていないので、自分だけが開ける場所に保管してください。入力途中のトレは含みません。</p><button class="btn main" type="button" data-move="copy">引き継ぎコードをコピー</button><label class="fields" for="movein"><span>コードを貼って戻す</span><textarea id="movein" rows="3" placeholder="MPDB1~…" autocomplete="off" spellcheck="false"></textarea></label><button class="btn" type="button" data-move="read">読み込む</button><p id="moveout" aria-live="polite"></p><p class="note">コードには、保存・見た研究・クイズ・コーチ・トレ記録・マイセット・体の記録・食事・BIG3と大会の計画・HYROXの記録・水泳コーチの名簿・作った水泳メニュー・残したジムとプール・種目のメモ・体のサイズ・水分が入ります（体の写真と、計算ツールに入れた数字は入りません。60日より前の食事は、1日の合計にまとめます）。記録は重複を避けて取り込みます。すでに日ごとの合計がある日の食事明細は取り込めません。計画は新しいものに変わる場合があります。</p></div></div>`;

// ===== 文字の大きさ =====
function setBig(on) { document.documentElement.classList.toggle("big", on); keep("muscle-paper-big", on ? 1 : 0); document.querySelectorAll("[data-big]").forEach(b => { b.textContent = on ? "文字をふつうに戻す" : "文字を大きくする"; }); }

document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.move === "file") downloadRecords();
  else if (d.move === "choose") $("recordFile").click();
  else if (d.move === "copy") {
    const stamp = { n:logs().length, d:today() };
    copyText(makeCode(), b).then(ok => {
      if (ok) keep("muscle-paper-bk", stamp);
      else if ($("moveout")) $("moveout").textContent = "自動コピーできませんでした。選択した文字をコピーするか、ファイルに保存してください。";
    });
  }
  else if (d.move === "read") { let m;
    try { m = readCode($("movein").value); }
    catch { m = "読み込みを中断しました。記録を確認してください。"; }
    if (m.startsWith("読み込みました")) { drawSaved(); search(); } $("moveout").textContent = m; $("moveout").scrollIntoView({ block: "center" }); }
  else if (d.card) makeCard(d.card);
  else if (d.wcard) makeWeekCard();
  else if (d.back) drawPaper(BY_ID.get(d.back));
  else if (d.big) setBig(!document.documentElement.classList.contains("big"));
  else if (d.tquiz === "start") { if (view !== "play") { location.hash = "termquiz"; } else startTerms(); }
  else if (d.tquiz === "next") { TQ.i++; TQ.pick = null; drawTerms(); }
  else if (d.tpick) { TQ.pick = +d.tpick; if (TQ.list[TQ.i].c[TQ.pick] === TQ.list[TQ.i].t) TQ.ok++; drawTerms(); }
});
function routeExtra(h) {
  modeFor(h); if(mpPage(h))return true;
  if (h === "dict") { openDict(); return true; }
  if (TERM_OF.has(h)) { openDict(TERM_OF.get(h)); return true; }
  if (h === "calc") { openCalcs(); return true; }
  if (h.startsWith("calc-")) { const c = CALCS.find(x => x.key === h.slice(5)); c ? openCalc(c) : openCalcs(); return true; }
  if (h === "coach") { CX.ans = null; drawCoach(); show("coach"); return true; }
  if (h === "log" || h === "myset" || h === "moves" || h === "past") { LT = h; if (h !== "myset" || view !== "log") xopen = ""; drawLog(); show("log"); return true; }
  if (h === "more" || h.startsWith("more-")) { tyGo(h.slice(5)); show("more"); return true; }
  if (h === "food" || h === "body" || h === "prep") { BT = h; boMsg = ""; if (h !== "prep") prEdit = false; drawBody(); show("body"); return true; }
  if (h === "eatgoal") { openEatGoal(); return true; }
  if (h === "label" || h === "ownfood") { openLabel(h === "label"); return true; }
  if (h === "note") { openNote(); return true; }
  if (h === "big3") { openBig3(); return true; }
  if (h === "hiit") { openHiit(); return true; }
  if (/^swim(today|time|race|tip|lab|fix|meet|lesson|team|lanes|make)?$/.test(h) || h.startsWith("swimfix-")) { openSwim(h); return true; }
  if (h.startsWith("swimset-")) { openSwimSet(h); return true; }
  if (h.startsWith("setshare-")) { openSetShare(h); return true; }
  if (h === "year") { openYear(); return true; }
  if (h === "look") { openLook(); return true; }
  if (h === "badge") { openBadge(); return true; }
  if (h === "shape") { openShape(); return true; }
  if (h === "relay") { openRelay(); return true; }
  if (h === "visit") { openVisit(); return true; }
  if (h === "words") { openWords(); return true; }
  if (h === "health") { openHealth(); return true; }
  if (/^hy(rox|st|train|time|plan)$/.test(h)) { openHyrox(h); return true; }
  if (h === "mame") { openMame(); return true; }
  if (h === "auto") { openAuto(); return true; }
  if (h === "aims" || h.startsWith("aim-")) { openAim(h.slice(4)); return true; }
  if (h === "menu" || h.startsWith("menu-")) { const k = h.slice(5); openMenu(readMenu(k) || (PARTS[k] ? { ...MNEED, ...load("muscle-paper-menu", {}), part: k } : null)); return true; }
  if (h === "week") { openWeek(monday(LATEST_DATE)); return true; }
  if (/^n-\d+$/.test(h)) { openWeek(+h.slice(2)); return true; }
  if (h === "move") { drawSaved(); show("saved"); return true; }
  if (h === "termquiz") { startTerms(); show("play"); return true; }
  if (h === "talkroom") { if (typeof openTalkRoom === "function") openTalkRoom(); return true; }
  return false;
}
