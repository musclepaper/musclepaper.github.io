// 近くのジム・プール（#visit）。帰省先や旅行先で、ビジター（1回だけ）で行けそうな所をさがす
// 会員でなくても入れる店は visitdata.js（通信なしで出る）。ほかの場所は OpenStreetMap（Overpass API）、住所と地図は国土地理院。どちらも無料・登録なし。押したときだけ問い合わせる
// 保存名 muscle-paper-places：[{id, n:名前, y, x, k:種類, w:ホームページ, p:値段などのメモ}]（この端末だけ）。押したときの動きは data-vs

const VSK = "muscle-paper-places", VSKIND = { all:["全候補","#344354"], ok: ["1回だけOKのジム", "#1750c4"], pool: ["プール", "#1c7fb8"], gym: ["ほかのジム", "#c4501f"], pub: ["体育館など", "#4a7a2c"] };
const VS = { q: "", f: "all", s: "near", ch: "", r: 5, at: null, list: null, busy: "", msg: "", cand: [], sel: "", z: 0, seen: 12 };
const vsGet = () => vsClean42(load(VSK, []));
function vsClean42(o) { return (Array.isArray(o) ? o : []).filter(p => p && typeof p.id === "string" && p.id.length < 30 && p.n && Number.isFinite(p.y) && Number.isFinite(p.x)).map(p => ({ id: p.id, n: String(p.n).slice(0, 60), y: p.y, x: p.x, k: Object.hasOwn(VSKIND,p.k)&&p.k!=="all" ? p.k : "gym", ownYen:Number.isInteger(p.ownYen)&&p.ownYen>=0&&p.ownYen<=1000000?p.ownYen:null, w: /^https?:\/\//.test(p.w) ? String(p.w).slice(0, 300) : "", p: String(p.p || "").slice(0, 120) })).slice(-60); };
const vsKeep = a => keep(VSK, a);
function addPlaces(r) {
  if (!Array.isArray(r)) return 0;
  const old = vsGet(), ids = new Set(old.map(p=>p.id)), n=old.length;
  for(const p of r){
    if(old.length>=60)break;
    const row=vsClean42([p])[0];
    if(row&&!ids.has(row.id)){ids.add(row.id);old.push(row);}
  }
  return old.length>n&&vsKeep(old)?old.length-n:0;
}
// 会社が公式ページに出している、1回だけ使うときの案内（2026年12月に確認）
const VSPRICE = [
  [/コナミ/, "「都度利用」は、店の区分で1回2,530〜3,630円（税込）。先に、都度利用の申しこみが必要", "https://www.konami.com/sportsclub/riyo/fitness/tsudoriyo/"],
  [/ティップネス|tipness|ティップ\.?クロス/i, "ビジターは1回3,300円、25歳以下は1回1,100円（税込）。予約なしで入れる。身分証明書がいる。使えない店もある", "https://faq-tipness.dga.jp/customer/faq_detail.html?category=&page=100&id=10182"],
  [/fit ?24(?!-)/i, "「1dayチケット」で、その日は何度でも出入りできる。会員登録をして、マイページで買う。18歳から", "https://www.fit24.jp/qa/"],
  [/ジェクサー.*(上野|浦和)|jexer.*(ueno|urawa)/i, "ウェア・シューズ・タオルつきのビジターが1回5,500円（税込）。身分証明書がいる", "https://jexer.jp/fitness/ueno/news/2026060802.html"],
  [/エニタイム|anytime/i, "この店のページからは、1回の値段が分からなかった。ビジターを受けつけるかは、店に電話で確かめて", "https://www.anytimefitness.co.jp/"],
  [/joyfit|ジョイフィット/i, "ビジターを受けつける店がある。値段は店ごとにちがう", "https://joyfit.jp/search/"],
  [/ゴールドジム|gold'?s/i, "ビジター料金は店ごとにちがう", "https://www.goldsgym.jp/"],
];
// 会員でなくても1回だけ使えるチェーン：[名前, ページの頭, 使い方, 公式の案内, 店をまとめて見分ける言葉]
const VSCH = {
  g: ["ゴールドジム", "https://www.goldsgym.jp/shop/", "1回5時間まで。身分証明書がいる", "https://www.goldsgym.jp/shop/", /ゴールドジム|gold'?s/i],
  p: ["パワーハウスジム", "", "スタッフがいる時間だけの店が多い。室内シューズを持っていく", "https://phg-network.jp/", /パワーハウス|power ?house/i],
  f: ["FIT PLACE24", "https://fitplace.jp/gyms/", "予約がいる。公式LINEでチケットを買う。18歳から。値段は紹介記事のもの（公式ページには出ていない）", "https://fitplace.jp/faq/", /fit ?place|フィットプレイス/i],
  l: ["LifeFit", "https://lifefit.tech/store/", "アプリで登録して「お試しチケット」を買う。24時間・入会金なし。初めての人は1回目が無料になる店が多い", "https://lifefit.tech/", /life ?fit|ライフフィット/i],
  a: ["エニタイム", "https://www.anytimefitness.co.jp/", "ビジターOKと店のページに書いてある店だけ。スタッフがいる時間だけ。身分証明書がいる。現金だけの店も多い", "https://www.anytimefitness.co.jp/", /エニタイム|anytime/i],
  j: ["JOYFIT24", "https://joyfit.jp/", "受付の時間だけの店が多い。値段は店ごとにちがう", "https://joyfit.jp/search/", /joyfit|ジョイフィット/i],
  o: ["", "", "予約がいる。支払いはキャッシュレスだけ", "https://gpf-gym.com/", /get ?power/i],
};
let vsAll_ = null;
const vsAll = () => vsAll_ || (vsAll_ = Object.entries(VSDATA).flatMap(([c, t]) => t.split("~").map(x => { const [n, y, z, p, u, m] = x.split("|"), h = VSCH[c]; return { id: c + Math.round(y * 1e4) + "_" + Math.round(z * 1e4), n: (h[0] + " " + n).trim(), y: +y, x: +z, k: "ok", c, yen: +p, w: h[1] + u, m: m || "", a: "" }; })));
const vsYen = p => `<span class="vsyen">${p.c === "f" ? "約" : ""}${p.yen.toLocaleString("ja-JP")}円<small>1回・税込</small></span>`;
const vsKm = (a, b) => { const r = Math.PI / 180, d = (b.y - a.y) * r, e = (b.x - a.x) * r, h = Math.sin(d / 2) ** 2 + Math.cos(a.y * r) * Math.cos(b.y * r) * Math.sin(e / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
async function vsJson(url, body) { const c = new AbortController(), t = setTimeout(() => c.abort(), 25000); try { const r = await fetch(url, { signal: c.signal, ...(body ? { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body } : {}) }); if (!r.ok) throw Error(r.status); return await r.json(); } finally { clearTimeout(t); } }
function vsKindOf(t) {
  const n = t.name || "", s = t.sport || ""; if (/学校|小学|中学|高校|高等|大学|保育|幼稚|こども園|道場|空手|柔道|剣道|ダンス|バレエ|ヨガ|ゴルフ|テニス|ボウリング|サーフ|乗馬|弓道|卓球|釣/.test(n) || /^(private|no)$/.test(t.access || "")) return "";
  if (/swimming/.test(s) || t.leisure === "swimming_pool" || /プール|スイミング|スイム|水泳/.test(n)) return "pool"; if (t.leisure === "fitness_centre" || /fitness|weightlifting|bodybuilding/.test(s) || /ジム|フィットネス|トレーニング|GYM/i.test(n)) return "gym";
  return /体育館|スポーツセンター|スポーツプラザ|スポーツパーク|アリーナ|B&G|総合運動|健康センター/.test(n) ? "pub" : "";
}
async function vsFind(at) {
  vsFilterReset();
  VS.at = at; VS.cand = []; VS.sel = ""; VS.z = 0; VS.seen = 12; VS.f = "all"; VS.s = "near"; VS.ch = ""; VS.busy = "ほかのジムやプールもさがしています"; VS.msg = "";
  const shop = vsAll().map(p => ({ ...p, km: vsKm(at, p) })).sort((a, b) => a.km - b.km), ok = shop.filter(p => p.km <= VS.r); const extra=placesExtra(at); VS.list = [...ok,...extra].sort((a,b)=>a.km-b.km); VS.far = ok.length ? [] : shop.slice(0, 5); vsDraw(); if ($("vsRes")) $("vsRes").scrollIntoView({ block: "start" });
  const w = `(around:${VS.r * 1000},${at.y.toFixed(4)},${at.x.toFixed(4)})`, q = `[out:json][timeout:20];(nwr[leisure=fitness_centre][name]${w};nwr[leisure=sports_centre][name]${w};nwr[leisure=swimming_pool][name]${w};nwr[sport~"fitness|weightlifting|bodybuilding|powerlifting"][name]${w};nwr[name~"フィットネス|ジム|GYM|Gym|トレーニングセンター"]${w};);out center tags 300;`;
  try {
    const j = await vsJson("https://overpass-api.de/api/interpreter", "data=" + encodeURIComponent(q)), seen = new Set();
    VS.list = [...ok,...extra, ...(j.elements || []).map(e => { const t = e.tags || {}, y = e.lat || e.center && e.center.lat, x = e.lon || e.center && e.center.lon, k = vsKindOf(t); if (!k || !Number.isFinite(y) || !Number.isFinite(x)) return null; const s = u => /^https?:\/\//.test(u || "") ? u : ""; return { id: e.type[0] + e.id, n: String(t["name:ja"] || t.name).slice(0, 60), y, x, k, km: vsKm(at, { y, x }), w: s(t.website || t["contact:website"] || t.url), ig: s(t["contact:instagram"]), h: String(t.opening_hours || "").slice(0, 80), fee: String(t.charge || "").slice(0, 60), a: [t["addr:city"], t["addr:quarter"] || t["addr:suburb"]].filter(Boolean).join("") }; }).filter(p => p && !extra.some(o=>vsKm(o,p)<.4&&placeName(o.n)===placeName(p.n)) && !ok.some(o => VSCH[o.c][4].test(p.n) && vsKm(o, p) < .5) && !seen.has(p.n + Math.round(p.km * 5)) && seen.add(p.n + Math.round(p.km * 5)))].sort((a,b)=>a.km-b.km);
  } catch (e) { VS.msg = "ほかのジムやプールは、今は地図のデータにつながりませんでした。少し待ってから、もう一度押してください。"; }
  VS.busy = "";  vsDraw();
}
async function vsPlace(q) {
  const direct=placeMatch(q);
  if(direct)return vsFind({...direct,n:direct.n+" 付近"});
  if(/^(北海道)?小樽市?$/.test(q.replace(/\s/g,"")))return vsFind({n:"小樽市（中心部）",y:43.1907,x:140.9946});

  VS.at=null; VS.busy = `「${q}」の場所を調べています`; VS.msg = ""; VS.list = null; VS.cand = []; vsDraw();
  try {
    const g = async t => (await vsJson("https://msearch.gsi.go.jp/address-search/AddressSearch?q=" + encodeURIComponent(t))).map(x => ({ n: x.properties.title, x: x.geometry.coordinates[0], y: x.geometry.coordinates[1] })).filter(p => within(p.y, 20, 46) && within(p.x, 122, 154));
    let xs = await g(q); if (!xs.length && /駅$/.test(q)) xs = await g(q.slice(0, -1)); const bare = q.replace(/駅$/, "");
    const esc_ = bare.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), city = new RegExp(`^.{2,3}[都道府県](.{1,6}[市郡])?${esc_}[市区町村]?$`), rank = p => !/駅$/.test(q) && city.test(p.n) || p.n === q && /[市区町村駅]$/.test(q) ? 0 : p.n === bare || p.n.endsWith(bare + "駅") ? 1 : new RegExp(`${esc_}[市区町村]$`).test(p.n) ? 2 : p.n.includes(bare) ? 3 : 9; xs = [...new Map(xs.map(p => [p.n, p])).values()].map((p, i) => [p, rank(p), p.n.length, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3]).map(a => a[0]);
    VS.busy = ""; if (!xs.length) { VS.msg = `「${esc(q)}」が見つかりませんでした。市や区の名前で入れてみてください。`; vsDraw(); return; }
    if (xs.length === 1 || xs.filter(p => rank(p) === 0).length === 1) { vsFind(xs[0]); return; } VS.cand = xs.slice(0, 8); vsDraw();
  } catch (e) { VS.busy = ""; VS.msg = "今は住所のデータにつながりませんでした。少し待ってから、もう一度押してください。"; vsDraw(); }
}
const vsLocal = {text:"",cost:"all",saved:false,visits:4};
function vsFilterReset(){
  Object.assign(vsLocal,{text:"",cost:"all",saved:false});
  Object.assign(VS,{f:"all",s:"near",ch:"",sel:"",seen:12});
}
function vsShown(){
  const saved=new Map(vsGet().map(x=>[x.id,x]));
  const parts=vsLocal.text.normalize("NFKC").trim().split(/\s+/).map(placeName).filter(Boolean);
  const cost=p=>saved.get(p.id)?.ownYen??p.yen;
  const ok=(VS.list||[]).filter(p=>{
    if(VS.f!=="all"&&p.k!==VS.f||VS.f==="ok"&&VS.ch&&p.c!==VS.ch)return false;
    if(vsLocal.saved&&!saved.has(p.id))return false;
    const price=cost(p);
    if(vsLocal.cost==="unknown"&&Number.isFinite(price))return false;
    if(vsLocal.cost==="known"&&!Number.isFinite(price))return false;
    if(/^\d+$/.test(vsLocal.cost)&&!(Number.isFinite(price)&&price<=+vsLocal.cost))return false;
    const words=placeName([p.n,p.a,p.h,p.m,saved.get(p.id)?.p].filter(Boolean).join(" "));
    return parts.every(word=>words.includes(word));
  });
  return VS.s==="yen"?ok.sort((a,b)=>(cost(a)??Infinity)-(cost(b)??Infinity)||a.km-b.km):ok;
}
const vsLocalActive=()=>!!(vsLocal.saved||vsLocal.text||vsLocal.cost!=="all"||VS.ch&&VS.f==="ok");
function vsTools(count,my){
  const limits=[["all","料金すべて"],["known","金額あり"],["unknown","金額未確認"],...[500,1000,1500,2000,2500,3000,4000,5000].map(n=>[String(n),n.toLocaleString("ja-JP")+"円以内"])];
  return `<form id="vsRefine" class="v30box">
    <div class="v30head"><b role="status">条件に一致　${count}件</b><button class="link" type="button" data-vs="clear:1">条件をリセット</button></div>
    <input id="vsFilter" type="search" aria-label="結果の店名・住所・自分のメモで絞る" placeholder="店名・住所・自分のメモ" maxlength="50" autocomplete="off" enterkeyhint="search" value="${esc(vsLocal.text)}">
    <div class="v30pair"><select id="vsCost" aria-label="都度料金の上限">${limits.map(([k,n])=>`<option value="${k}"${k===vsLocal.cost?' selected':''}>${n}</option>`).join('')}</select>
    <select id="vsSort" aria-label="表示順"><option value="near">近い順</option><option value="yen"${VS.s==="yen"?' selected':''}>安い順</option></select></div>
    <div class="v30pair"><label><input id="vsSaved" type="checkbox"${vsLocal.saved?' checked':''}>お気に入り</label><button class="btn main" type="submit">絞り込む</button></div>
    ${vsLocal.cost!=="all"||VS.s==="yen"?'<p class="note">自分で入力した1回分の金額を優先し、なければ収録料金を使います。上限指定時は金額未確認の施設を除外します。</p>':''}
    ${my.length?'<button type="button" class="link" data-vs="compare:1">保存した全'+my.length+'件を比較</button>':''}
  </form>`;
}
const vsLocalStyle=`<style>
#vsBox .v30box{margin:12px 0;background:var(--panel);padding:14px;border-radius:15px;display:grid;gap:10px;min-width:0}
#vsBox .v30pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#vsBox .v30head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#vsBox .v30head .link{font-size:13px}
#vsBox .v30pair label{display:flex;align-items:center;gap:5px;font-size:14px}
#vsBox .v30pair input[type=checkbox]{width:19px;height:19px;accent-color:#155547}
#vsBox .v30box input[type=search],#vsBox .v30box select,#vsBox #vsVisits{display:block;background:var(--bg);color:var(--ink);width:100%;min-width:0;border:1px solid var(--line);min-height:44px;padding:8px;border-radius:10px;font-size:16px}
#vsBox .v30box select{font-size:14px}
#vsBox .v30row{border-bottom:1px solid var(--line);padding:10px 0;overflow-wrap:anywhere}
#vsBox .v30row:last-child{border:0}
#vsBox .v30row strong{font-size:17px;display:block;font-variant-numeric:tabular-nums}
#vsBox .v30row p{font-size:13px;color:var(--sub);margin:5px 0}
#vsBox .v30row .link{white-space:normal;text-align:start;overflow-wrap:anywhere;font-size:15px}
#vsBox .v30row .v30pair{margin-top:4px}
#vsBox .v30row small{font-size:12px}
#vsBox .v30row label{font-size:12px}
#vsBox .v30wrap{max-height:380px;overflow:auto;overscroll-behavior:contain}
#vsBox .v30jump{display:block;margin:14px 0;width:100%}
#vsBox .v30memo{max-width:100%}
#vsBox .v30memo input{min-width:0;width:100%}
#vsBox :is(#vsRefine,#vsCompare,.vscard){scroll-margin-top:90px}
#vsBox .v30guide summary{cursor:pointer;font-weight:700;padding:10px 0}
</style>`;
function vsCompare(saved){
  if(!saved.length)return "";
  const places=new Map(vsAll().map(p=>[p.id,p]));
  const ordered=saved.map(p=>{
    const facility=places.get(p.id);
    return {...p,price:p.ownYen??facility?.yen,approx:p.ownYen==null&&facility?.c==="f",dist:VS.at?vsKm(VS.at,p):null};
  }).sort((a,b)=>(a.price??Infinity)-(b.price??Infinity)||a.dist-b.dist);
  const yen=x=>x.toLocaleString("ja-JP")+"円";
  const cards=ordered.map(p=>{
    const origin=p.ownYen!=null?"自分の入力":p.approx?"参考価格":"収録料金";
    const name=p.price==null?"未確認":(p.approx?"約":"")+yen(p.price);
    return `<div class="v30row"><button type="button" class="link" data-vs="jump:${esc(p.id)}">${esc(p.n)} ↓</button>
      <p>${p.dist==null?"":"検索地点から約"+p.dist.toFixed(1)+"km・"}${VSKIND[p.k][0]}</p>
      <div class="v30pair"><div><small>1回${p.price==null?"":"（"+origin+"）"}</small><strong>${name}</strong></div><div><small>月合計の目安</small><strong data-v30total="${p.price??''}">${p.price==null?"—":yen(p.price*vsLocal.visits)}</strong></div></div>
      ${p.p?'<p>'+esc(p.p)+'</p>':''}</div>`;
  }).join('');
  return `<div class="sec" id="vsCompare"><h2>お気に入り　${saved.length}件</h2>
    <div class="v30box"><div class="v30pair"><label for="vsVisits">月に何回通う？</label><select id="vsVisits">${Array.from({length:31},(_,i)=>`<option value="${i+1}"${i+1===vsLocal.visits?' selected':''}>${i+1}回</option>`).join('')}</select></div>
    <div class="v30wrap">${cards}</div><p class="note">都度料金 × 回数の比較です。交通費・初期費用・割引は含みません。施設名を押すと料金やメモを編集できます。</p></div>
    <h3>保存した施設の詳細</h3>${saved.slice().reverse().map(p=>vsCard({...p,km:-1},0,1)).join("")}</div>`;
}
function vsRefine(){
  const f=$("vsRefine");if(!f)return;
  VS.q=$("vsQ")?.value.slice(0,40)??VS.q;
  vsLocal.text=$("vsFilter").value.trim().slice(0,50);
  vsLocal.cost=$("vsCost").value;vsLocal.saved=$("vsSaved").checked;
  VS.s=$("vsSort").value;VS.sel="";VS.seen=12;
  vsDraw();$("vsRefine")?.scrollIntoView({block:"nearest"});
}
document.addEventListener("change",e=>{
  if(["vsCost","vsSaved","vsSort"].includes(e.target.id))vsRefine();
  if(e.target.id==="vsVisits"){
    vsLocal.visits=+e.target.value;
    document.querySelectorAll("#vsCompare [data-v30total]").forEach(t=>{
      if(t.dataset.v30total)t.textContent=(+t.dataset.v30total*vsLocal.visits).toLocaleString("ja-JP")+"円";
    });
  }
});
// 地図：国土地理院の淡色地図のタイルを並べて、番号のピンを立てる
function vsMap(ps) {
  const W = Math.min(720, ($("vsBox").clientWidth || 340)), H = 300, z = Math.min(16, Math.max(9, (VS.r <= 3 ? 13 : VS.r <= 5 ? 12 : 11) + VS.z)), n = 256 * 2 ** z, px = p => [(p.x + 180) / 360 * n, (1 - Math.asinh(Math.tan(p.y * Math.PI / 180)) / Math.PI) / 2 * n], sel = ps.find(p => p.id === VS.sel), [cx, cy] = px(sel || VS.at), x0 = cx - W / 2, y0 = cy - H / 2; let t = "";
  for (let i = Math.floor(x0 / 256); i * 256 < x0 + W; i++) for (let j = Math.floor(y0 / 256); j * 256 < y0 + H; j++) t += `<img src="https://cyberjapandata.gsi.go.jp/xyz/pale/${z}/${i}/${j}.png" alt="" width="256" height="256" style="left:${Math.round(i * 256 - x0)}px;top:${Math.round(j * 256 - y0)}px" draggable="false">`;
  const pin = (p, l, c, on) => { const [x, y] = px(p), a = x - x0, b = y - y0; return within(a, 0, W) && within(b, 0, H) ? l === "" ? `<i class="vsme" style="left:${a}px;top:${b}px"></i>` : `<button type="button" class="vspin${on ? " on" : ""}" style="left:${a}px;top:${b}px;--c:${c}" data-vs="sel:${p.id}" aria-label="${esc(p.n)}">${l}</button>` : ""; };
  return `<p hidden class="vsOffline" role="status">背景地図を読み込めません。施設名と住所は下の一覧で確認できます。</p><div class="vsmap" style="height:${H}px">${t}${pin(VS.at, "", "")}${ps.map((p, i) => pin(p, i + 1, VSKIND[p.k][1], p.id === VS.sel)).reverse().join("")}<div class="vszoom"><button type="button" data-vs="z:1" aria-label="大きく">＋</button><button type="button" data-vs="z:-1" aria-label="小さく">−</button></div></div><p class="note">地図：<a class="link" href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">国土地理院</a>　場所：<a class="link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></p>`;
}
const vsG = q => "https://www.google.com/search?q=" + encodeURIComponent(q);
function vsCard(p, i, my) {
  const saved=my?p:vsGet().find(x=>x.id===p.id);
  const o = my ? vsAll().find(x => x.id === p.id) : p.k === "ok" ? p : null, c = o ? null : VSPRICE.find(x => x[0].test(p.n)), a = [p.a || (!my && VS.at && VS.at.n !== "今いる場所" ? VS.at.n : ""), p.n].filter(Boolean).join(" "), l = (u, t, m) => `<a class="btn${m ? " main" : ""}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
  return `<div class="vscard${p.id === VS.sel ? " on" : ""}" id="vs-${my?"saved-":""}${esc(p.id)}"><div class="vshead">${i ? `<i style="background:${VSKIND[p.k][1]}">${i}</i>` : ""}<div><b>${esc(p.n)}</b><small>${VSKIND[p.k][0]}${p.km >= 0 ? `・約${p.km < 1 ? Math.round(p.km * 1000 / 50) * 50 + "m" : p.km.toFixed(1) + "km"}` : ""}${p.a ? `・${esc(p.a)}` : ""}</small></div>${saved?.ownYen!=null?`<span class="vsyen">${saved.ownYen.toLocaleString("ja-JP")}円<small>自分の入力・1回</small></span>`:o ? vsYen(o) : ""}</div>${saved?.ownYen!=null&&o?`<p class="note">収録料金 ${o.c==="f"?"約":""}${o.yen.toLocaleString("ja-JP")}円</p>`:""}${o ? `<p class="say">${o.m ? `<b>${esc(o.m)}</b><br>` : ""}${VSCH[o.c][2]}</p>` : ""}${p.id==="otaruB1"?"<p>営業状況・都度利用は要確認。地図は街区の目安です。</p>":""}${p.h ? `<p class="note">時間（地図の情報）：${esc(p.h)}</p>` : ""}${p.fee ? `<p class="note">料金（地図の情報）：${esc(p.fee)}</p>` : ""}${c ? `<p class="say">${c[1]}<br><a class="link" href="${c[2]}" target="_blank" rel="noopener">公式の案内</a></p>` : ""}${my && p.p ? `<p class="say"><b>メモ</b>　${esc(p.p)}</p>` : ""}
  <div class="btns">${vs42.action(p)}${i&&!my?`<button class="btn" data-vs="pin:${p.id}">地図の中心へ</button>`:""}${o ? l(o.w, o.c !== "f" ? "公式ページ" : "店のページ", 1) + (o.c === "f" ? l(VSCH.f[3], "予約のしかた") : "") : l(vsG(`${a} ${p.k === "pool" ? "一般利用 料金" : "ビジター 料金"}`), "値段をしらべる", 1)}${p.w && !o ? l(p.w, p.id==="otaruB1"?"JBBF掲載情報":"ホームページ") : ""}${o ? "" : l(p.ig || vsG(`${p.n} instagram`), "インスタ")}${l(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}`, "行き方")}${my ? `<button class="btn" type="button" data-vs="del:${esc(p.id)}">消す</button>` : `<button class="btn" type="button" data-vs="fav:${p.id}" aria-pressed="${!!saved}">${saved ? "お気に入り済み" : "お気に入りに保存"}</button>`}</div>${my ? `<form data-vsmemo="${esc(p.id)}" class="fields v30memo"><label>1回分の金額（円・任意）<input name="ownYen" inputmode="numeric" type="number" step="1" min="0" max="1000000" value="${p.ownYen??''}" placeholder="未確認なら空欄"></label><label>持ち物や利用条件のメモ<input name="memo" maxlength="120" value="${esc(p.p)}" autocomplete="off" placeholder="1回600円・室内シューズがいる"></label><button class="chip" type="submit">料金・メモを保存</button><small role="status">${VS.memoSaved===p.id?"保存しました":""}</small></form>` : ""}</div>`;
}
function openVisit() { openPage("近くのジム・プール", "都度利用・会員制・公共施設をまとめて検索。全店舗を保証するものではありません。", `<div id="vsBox"></div>`, "visit", null, ["#more", "ぜんぶのメニューへ"]); vsDraw(); }
function vsDraw() {
  const b = $("vsBox"); if (!b) return; const y = scrollY, ps = vsShown(), my = vsGet(), chs = Object.keys(VSCH).filter(c => (VS.list || []).some(p => p.c === c)), n = k => (VS.list || []).filter(p => k === "all" || p.k === k).length;
  const pending=[...b.querySelectorAll("form[data-vsmemo]")].filter(f=>f.dataset.vsmemo!==VS.memoSaved).map(f=>[f.dataset.vsmemo,f.elements.memo.value,f.elements.ownYen.value]);
  b.innerHTML = `${vsLocalStyle}${vs42.entry()}<div class="sec"><form class="play" id="vsForm"><div class="fields"><label for="vsQ">地名・駅・収録店名<input id="vsQ" autocomplete="off" enterkeyhint="search" maxlength="40" value="${esc(VS.q)}" placeholder="地名・最寄り駅・店舗名を入力"></label></div><div class="pickone"><span>広さ</span><div class="btns">${[3, 5, 10].map(r => `<button class="chip" type="button" data-vs="r:${r}" aria-pressed="${VS.r === r}">${r}kmまで</button>`).join("")}</div></div><div class="btns"><button class="btn main" type="submit"${VS.busy ? " disabled" : ""}>さがす</button><button class="btn" type="button" data-vs="here:1"${VS.busy ? " disabled" : ""}>今いる場所から</button></div><p id="vsOut" role="status">${esc(VS.busy) || VS.msg}</p>${VS.cand.length ? `<p><b>どこですか？</b></p><div class="btns">${VS.cand.map((c, i) => `<button class="chip" type="button" data-vs="cand:${i}">${esc(c.n)}</button>`).join("")}</div>` : ""}<p class="note">押すと、入れた地名か、だいたいの場所（約100m単位）を、国土地理院とOpenStreetMapに送ってさがします。名前や記録は送りません。</p></form></div>
  <div class="btns"><button class="chip" type="button" data-tools="catalog">全国の収録店を名前で探す</button><button class="chip" type="button" data-tools="maps">Googleマップで追加検索 ↗</button></div><p class="note">地図にない店はGoogleマップで検索できます。入力した地名・店名がGoogleに送られます。</p>
  ${my.length?`<button class="btn v30jump" type="button" data-vs="compare:1">お気に入り ${my.length}件の料金を比べる</button>`:""}
  ${VS.list && VS.at ? `<div class="sec" id="vsRes"><h2>${esc(VS.at.n)}のまわり</h2><p class="note">全候補は周辺データに載っている施設です。都度利用が未確認の店も含みます。</p><div class="btns">${Object.entries(VSKIND).map(([k, v]) => `<button class="chip" type="button" data-vs="f:${k}" aria-pressed="${VS.f === k}">${v[0]} ${n(k)}</button>`).join("")}</div>${VS.f==="ok"&&chs.length>1?`<label class="vssel">ジム<select id="vsCh"><option value="">ぜんぶ</option>${chs.map(c=>`<option value="${c}"${VS.ch===c?" selected":""}>${VSCH[c][0]||"そのほか"}</option>`).join("")}</select></label>`:""}${vsTools(ps.length,my)}${ps.length ? `${vsMap(ps.slice(0, VS.seen))}<p>${WARN(VS.f === "ok" ? "収録料金は2026年12月26日時点の情報です。変わることがあるので、行く前に店のページを見てください。" : "だれでも1回だけ使えるか、いくらかは、行く前に必ず公式の案内で確かめてください。会員だけの所も入っています。")}</p>${ps.slice(0, VS.seen).map((p, i) => vsCard(p, i + 1)).join("")}${ps.length > VS.seen ? `<button class="btn more" type="button" data-vs="more:1">もっと見る（残り${ps.length - VS.seen}か所）</button>` : ""}` : vsLocalActive()?'<p class="empty">この条件に一致する施設はありません。絞り込みを解除してみてください。</p>' : VS.f === "ok" ? `<p class="empty">${VS.r}kmの中には、1回だけOKと分かっているジムがありません。近い順に出します。</p>${(VS.far || []).map(p => vsCard(p, 0)).join("")}` : `<p class="empty">${VS.busy ? "さがしています。" : "地図のデータには見つかりませんでした。広さを広げるか、下の検索をためしてください。"}</p>`}<div class="btns" style="margin-top:12px"><a class="btn" href="${vsG(`${VS.at.n} 市民プール 料金`)}" target="_blank" rel="noopener">市民プールを検索</a><a class="btn" href="${vsG(`${VS.at.n} ジム ビジター 1回 料金`)}" target="_blank" rel="noopener">ビジターのジムを検索</a></div></div>` : ""}
  ${vsCompare(my)}
  <div class="sec"><details class="v30guide"><summary>都度利用できるチェーンと料金の目安</summary>${Object.entries(VSCH).filter(([, h]) => h[0]).map(([c, h]) => { const a = vsAll().filter(p => p.c === c), y = a.map(p => p.yen).sort((p, q) => p - q), t = v => v.toLocaleString("ja-JP"); return `<div class="vsch"><div><b>${h[0]}</b><span>${c === "f" ? "約" : ""}${y[0] === y[y.length - 1] ? t(y[0]) : t(y[0]) + "〜" + t(y[y.length - 1])}円</span></div><p>${a.length}店・${h[2]}　<a class="link" href="${h[3]}" target="_blank" rel="noopener">公式</a></p></div>`; }).join("")}<p class="note" style="margin-top:12px">ほかのサイトでもさがせます：<a class="link" href="https://www.visitorgym.com/" target="_blank" rel="noopener">レッツゴー!! ビジタージム</a>（個人のジムも多い）、<a class="link" href="https://gyym.jp/facilities/machine-gym" target="_blank" rel="noopener">GYYM</a>（予約して1回だけ使う。ティップネスやエニタイムの一部など）</p></details></div>
  <div class="sec"><details class="term"><summary>行く前に確かめること</summary><ul><li>会員でなくても、1回だけ使えるか。予約がいるか</li><li>料金と、払い方（現金だけの所もあります）</li><li>年末年始の休み、プールの点検の休み</li><li>持ち物：室内シューズ、タオル、水泳帽、身分証</li><li>身長や年齢の決まり、いれずみの決まり</li></ul></details><p class="note">場所のデータは、世界中の人が作っている地図（OpenStreetMap）のものです。のっていない所や、閉まった所もあります。</p></div>`;
  for(const f of b.querySelectorAll("form[data-vsmemo]")){
    const p=pending.find(x=>x[0]===f.dataset.vsmemo);
    if(p){f.elements.memo.value=p[1];f.elements.ownYen.value=p[2]}
  }
  VS.memoSaved=""; scrollTo(0,y);
}
document.addEventListener("submit", e => {
  if(e.target.id==="vsRefine"){e.preventDefault();vsRefine();return}
  if (e.target.id === "vsForm") { e.preventDefault(); const q = $("vsQ").value.trim().slice(0, 40); VS.q = q; if (VS.busy) return; if (!q) { swSay("vsOut", "市や区の名前を入れてください。"); return; } document.activeElement.blur(); vsPlace(q); }
  else if (e.target.dataset.vsmemo) { e.preventDefault(); const a = vsGet(), p = a.find(x => x.id === e.target.dataset.vsmemo); if (!p) return; p.p=e.target.elements.memo.value.trim();const raw=e.target.elements.ownYen.value;p.ownYen=raw===""?null:+raw;
    if(!vsKeep(a)){e.target.querySelector("small").textContent=NOSAVE;return}
    VS.memoSaved=p.id;vsDraw();$("vs-saved-"+p.id)?.scrollIntoView({block:"nearest"}); }
});
document.addEventListener("click", e => {
  const b = e.target.closest("button[data-vs]"); if (!b) return; const i = b.dataset.vs.indexOf(":"), k = b.dataset.vs.slice(0, i), v = b.dataset.vs.slice(i + 1); if ($("vsQ")) VS.q = $("vsQ").value.slice(0, 40);
  if(k==="compare"||k==="jump"){ $(k==="compare"?"vsCompare":"vs-saved-"+v)?.scrollIntoView({block:"start"});return; }
  if(k==="clear"){vsFilterReset();vsDraw();$("vsRes")?.scrollIntoView({block:"start"});return;}
  if (k === "s") { VS.s = v; VS.seen = 12; } else if (k === "f") { VS.f = v; VS.ch=""; VS.seen = 12; VS.sel = ""; } else if (k === "r") { VS.r = +v; if (VS.at && VS.list && !VS.busy) { vsFind(VS.at); return; } }
  else if (k === "more") VS.seen += 12; else if (k === "z") VS.z = Math.min(4, Math.max(-3, VS.z + +v));
  else if (k === "cand") { vsFind(VS.cand[+v]); return; }
  else if(k==="pin"){VS.sel=v;VS.z=2;vsDraw();document.querySelector("#vsRes .vsmap")?.scrollIntoView({block:"center"});return;}
  else if (k === "sel") { VS.sel = v; vsDraw(); const c = $("vs-" + v); if (c) c.scrollIntoView({ block: "center" }); return; }
  else if (k === "fav") { const a = vsGet(), p = [...VS.list, ...(VS.far || [])].find(x => x.id === v), h = a.some(x => x.id === v); if (!p) return;
    if(h&&!b.dataset.sure){b.dataset.sure="1";b.textContent="メモも含めて削除";return}
    if(!h&&a.length>=60){b.textContent="保存は60件まで";return}
    if (!vsKeep(h ? a.filter(x => x.id !== v) : [...a, { id: p.id, n: p.n, y: p.y, x: p.x, k: p.k, w: p.w, p: "" }])) VS.msg = NOSAVE; }
  else if (k === "del") { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "本当に消す"; return; } vsKeep(vsGet().filter(x => x.id !== v)); }
  else if (k === "here") { if (!navigator.geolocation) { swSay("vsOut", "この端末では、場所がわかりません。地名でさがしてください。"); return; } VS.busy = "今いる場所を確かめています"; vsDraw(); navigator.geolocation.getCurrentPosition(p => vsFind({ n: "今いる場所", y: Math.round(p.coords.latitude * 1000) / 1000, x: Math.round(p.coords.longitude * 1000) / 1000 }), () => { VS.busy = ""; VS.msg = "場所がわかりませんでした。地名でさがしてください。"; vsDraw(); }, { timeout: 12000, maximumAge: 300000 }); return; }
  vsDraw();
});
document.addEventListener("change", e => { if (e.target.id === "vsCh") { VS.ch = e.target.value; VS.seen = 12; VS.sel = ""; vsDraw(); } });

document.addEventListener("error",e=>{
 if(e.target.matches?.(".vsmap img")){
  e.target.style.visibility="hidden";
  const fallback=e.target.closest(".vsmap").previousElementSibling;
  if(fallback?.classList.contains("vsOffline"))fallback.hidden=false;
 }
},true);

// 個人用の見学・利用ノート。位置情報や外部リンクは記録しない。
const vs42=(()=>{
  const key="mp-visit42-list", tags=["都度利用","予約不要","ラック","ベンチ台","ダンベル","マシン","25m","50m","練習コース","フィン可","パドル可","シャワー","貸しロッカー","駐車場","レンタル"], kinds=["ジム","プール","体育館・その他"], modes=["都度","月会費","入会月"], states=["行きたい","また行く","保留"];
  const h=v=>esc(String(v??"")),money=v=>v==null?"未確認":v.toLocaleString("ja-JP")+"円",dur=v=>v==null?"未確認":(v>=60?Math.floor(v/60)+"時間":"")+(v%60||!v?v%60+"分":"");
  const dateOK=v=>typeof v==="string"&&/^\d{4}-\d\d-\d\d$/.test(v)&&isoOf(dayOf(v))===v;
  const fee=v=>Number.isInteger(v)&&v>=0&&v<=1000000;
  function read(){
    try{
      const raw=localStorage.getItem(key),data=raw==null?{rows:[],req:[],times:4,mode:0,budget:null}:JSON.parse(raw);
      if(!Array.isArray(data.rows)||data.rows.length>60||!Array.isArray(data.req)||!data.req.every(i=>Number.isInteger(i)&&tags[i])||!modes[data.mode]||!Number.isInteger(data.times)||data.times<1||data.times>31||!(data.budget==null||fee(data.budget)))throw Error();
      for(const p of data.rows){
        if(!/^[a-z0-9]+$/.test(p.id)||typeof p.n!=="string"||!kinds[p.k]||!states[p.s]||!Array.isArray(p.eq)||!p.eq.every(x=>[0,1,2].includes(x))||![p.ticket,p.month,p.join,p.extra,p.min].every(v=>v==null||fee(v))||![p.check,p.next].every(v=>!v||dateOK(v))||!Array.isArray(p.logs)||!p.logs.every(l=>dateOK(l.date)&&(l.paid==null||fee(l.paid))))throw Error();
      }
      return {raw,data};
    }catch{return {}}
  }
  function entry(){
    const a=read().data?.rows;
    return `<div id="v42start" class="btns" style="margin:8px 0"><button class="btn" type="button" data-v42="board" style="flex:1;text-align:left;background:#123e45;color:white;border:0">候補ノート ${a?.length||""}　<span style="font-size:12px;color:#acebd7">設備・費用・再訪 ›</span></button><button class="btn" type="button" data-v42="new">＋ 手入力</button></div>`;
  }
  const title=id=>read().data?.rows.some(p=>p.src===id)?"候補を編集":"＋ 候補にする";
  const action=p=>`<button type="button" class="btn" data-v42="src" data-ref42="${h(p.id)}">${title(p.id)}</button>`;
  document.addEventListener("click",e=>{
    const b=e.target.closest("#vsBox button[data-v42]");
    if(b)open(b.dataset.v42==="src"?{id:b.dataset.ref42}:b.dataset.v42);
  });
  const btn=(a,t,id="",c="")=>`<button type="button" class="${c}" data-v42do="${a}" data-i="${id}">${t}</button>`;
  const select=(id,label,arr,v)=>`<label>${label}<select id="v42${id}">${arr.map((t,i)=>`<option value="${i}"${i===v?" selected":""}>${t}</option>`).join("")}</select></label>`;
  const inp=(id,label,v,type="text",attrs="")=>`<label>${label}<input id="v42${id}" type="${type}" ${attrs} value="${h(v)}"></label>`;
  const num=(id,label,v)=>inp(id,label,v,"text",'inputmode="numeric" maxlength="10" placeholder="未確認"');
  const fold=s=>String(s).normalize("NFKC").toLowerCase().replace(/\s+/g,"");
  const css=`#v42{width:min(100%,550px);max-width:100%;background:#f3f7f5;color:#153941;border-radius:22px;border:none;box-sizing:border-box;padding:0;max-height:96vh;max-height:96dvh;font-size:14px;line-height:1.54;overflow:hidden}
#v42::backdrop{background:#071a23ae}#v42 *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
#v42 .shell{display:flex;flex-direction:column;max-height:96vh;max-height:96dvh}
#v42 :is(button,select,input,textarea){font:inherit;font-size:15px;line-height:1.32;min-height:42px;padding:9px;border-radius:12px;border:1px solid #bfceca;background:#fff;color:#13504f;max-width:100%;margin:0}
#v42 :is(select,input,textarea){width:100%;font-size:16px;display:block;color:#13343e;min-height:45px}
#v42 button{font-weight:700;cursor:pointer}#v42 button:active{transform:scale(.985)}
#v42 :is(button,select,input,textarea):focus-visible{outline:3px solid #58bba3;outline-offset:1px}
#v42 button.hot{background:#006858;border-color:#006858;color:#fff}#v42 button.sel{background:#d4f2e9;color:#005b47;border-color:#328470}
#v42 .bad,#v42 button.bad{color:#a13c29}#v42 .muted{background:#eef3f1;border:none;color:#486565}
#v42 .head,#v42 .row,#v42 .pair,#v42 .tools,#v42Foot{display:flex;align-items:center;gap:6px}
#v42 .head{padding:11px 14px;background:#103d44;color:white;justify-content:space-between}
#v42 .head small{letter-spacing:.14em;color:#96e6ca;font-size:11px;font-weight:800}
#v42 .head strong{font-size:19px;line-height:1.35;display:block}
#v42 .head button{background:#ffffff15;color:#fff;border:1px solid #ffffff55}
#v42Body{padding:12px;overflow:auto;overscroll-behavior:contain}
#v42Foot{background:#fff;border-top:1px solid #d5e2dc;padding:9px 12px calc(10px + env(safe-area-inset-bottom));flex-wrap:wrap}
#v42Foot:empty,#v42Error:empty{display:none}#v42Error{background:#fff1d1;color:#7e3822;padding:9px 12px;font-weight:700}
#v42Foot button,#v42 .pair>*{flex:1}#v42 .tools{flex-wrap:wrap}#v42 .row{justify-content:space-between}
#v42 :is(.box,details){background:white;border-radius:16px;border:1px solid #d9e5e2;padding:12px;margin-bottom:10px}
#v42 :is(summary,h3){font-size:16px;font-weight:800;color:#143c45;margin:0;line-height:1.5;cursor:pointer}
#v42 summary{padding:4px 0}#v42 summary small{font-weight:500;color:#55726f}
#v42 p{font-size:13px;color:#4b6867;margin:6px 0 10px;line-height:1.6}#v42 p:last-child{margin-bottom:0}
#v42 label{display:block;font-size:13px;font-weight:650;line-height:1.85;margin:3px 0}
#v42 .amount{font-size:23px;font-weight:800;letter-spacing:-.03em;color:#006957;font-variant-numeric:tabular-nums}
#v42 .badge{display:inline-block;font-size:12px;color:#166152;background:#e3f4ed;padding:3px 7px;border-radius:7px;margin:2px 3px 2px 0;font-weight:700}
#v42 .pending{background:#fff2d4;color:#824d12}#v42 .absent{background:#fbe9e2;color:#883621}
#v42 .well{padding:12px;background:#e4f3ed;color:#104e45;border-radius:14px;margin-bottom:10px}
#v42 .small button{font-size:13px;padding:7px;min-height:38px}#v42 .small{margin-top:6px}
#v42 .grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}#v42 .grid button{text-align:left;font-size:13px;padding:8px}
#v42 .line{padding:8px 0;border-bottom:1px solid #e6efeb}
#v42 .diff{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#v42 .diff>div{padding:10px;background:white;border-radius:12px}
#v42 .diff>strong{grid-column:1/-1;font-size:12px;color:#546967;margin-top:2px}
#v42 .names{position:sticky;top:-12px;background:#f3f7f5;padding:8px 0;border-bottom:1px solid #d0e0dd;z-index:1}
#v42 .names>div{background:#16454c;color:white;font-weight:700}
#v42 .names>div+div{background:#006959}#v42 .names b{display:block;overflow:auto;max-height:4.6em}
#v42 .names small{color:#a3e3d8}#v42 .story{font-size:12px;color:#50726f}#v42 .lead{font-weight:750;color:#00604f}
@media(max-width:360px){#v42Body{padding:9px}#v42 .box{padding:10px}#v42 button{font-size:14px}#v42 .small button{font-size:12px}#v42 .diff{gap:5px}#v42 .diff>div{padding:7px}}`;
  function open(first){
    if($("v42"))return;
    const snap=read(), d=snap.data, now=()=>isoOf(today());
    const modal=document.createElement("dialog");
    modal.id="v42";
    modal.setAttribute("aria-labelledby","v42Title");
    modal.innerHTML=`<style>${css}</style><div class="shell"><div class="head"><div><small>MY PLACES　/　この端末</small><strong id="v42Title">候補ノート</strong></div>${btn("exit","閉じる")}</div><div id="v42Body"></div><div id="v42Error" role="status"></div><div id="v42Foot"></div></div>`;
    document.body.appendChild(modal);
    const el=id=>$("v42"+id), body=el("Body"),val=id=>el(id).value.trim(),err=msg=>{el("Error").textContent=msg};
    let view="list",dirty=false,edit,selected=[],q="",kind=0,filter=0,sort=0,diff=false,scroll=0;
    const catalog=new Map(vsAll().map(p=>[p.id,p])), fav=new Map(vsGet().map(p=>[p.id,p]));
    const source=p=>{
      const own=fav.get(p.src)?.ownYen,orig=catalog.get(p.src);
      return fee(p.ticket)?[p.ticket,"ノート入力"]:fee(own)?[own,"お気に入り"]:fee(orig?.yen)?[orig.yen,orig.c==="f"?"収録の概算":"収録料金"]:[null,"未確認"];
    };
    function info(p,mode=d.mode,times=d.times){
      const [t,src]=source(p),ticket=p.eq[0]===2?null:t;
      const m=p.month, join=p.join,extra=p.extra;
      const base=[ticket==null?null:ticket*times,m,m==null||join==null?null:m+join][mode];
      const total=base==null||extra==null?null:base+extra*times;
      const pending=d.req.filter(i=>!p.eq[i]),bad=d.req.filter(i=>p.eq[i]===2),n=d.req.length-pending.length-bad.length;
      const cross=cost=>cost==null||!ticket?"算出不可":Math.max(1,Math.ceil(cost/ticket))+"回〜";
      return {ticket,src,base,total,pending,bad,n,cross:cross(m),first:cross(m!=null&&join!=null?m+join:null),minutes:p.min==null?null:p.min*times,last:p.logs[0]?.date||"",due:p.next&&p.next<=now(),over:d.budget!=null&&total!=null&&total>d.budget};
    }
    function screen(name,title,html,footer=""){
      if(view==="list"&&el("List"))scroll=body.scrollTop;
      view=name;dirty=false;err("");el("Title").textContent=title;body.innerHTML=html;el("Foot").innerHTML=footer;
      body.scrollTop=name==="list"?scroll:0;
    }
    function sync(){
      const b=$("v42start");if(b)b.outerHTML=entry();
      document.querySelectorAll('#vsBox button[data-v42="src"]').forEach(b=>b.textContent=title(b.dataset.ref42));
    }
    function save(changes){
      try{
        if(localStorage.getItem(key)!==snap.raw){err("別画面で更新されました。閉じて開き直してください。");return false}
        const changed={...d,...changes};
        if(!keep(key,changed))throw Error();
        snap.raw=JSON.stringify(changed);
        Object.assign(d,changed);dirty=false;sync();return true;
      }catch{err("保存できませんでした。端末の空き容量と保存設定を確認してください。");return false}
    }
    function number(id,max=1000000){
      const s=val(id).normalize("NFKC");
      if(!s)return null;
      if(/^\d+$/.test(s)&&+s<=max)return +s;
      const t=el(id);t.closest("details")?.setAttribute("open","");t.focus();
      throw Error(`${t.parentElement.textContent}は0〜${max.toLocaleString("ja-JP")}の整数で入力してください。`);
    }
    const yes=(t,c="")=>`<span class="badge ${c}">${t}</span>`;
    const terms=a=>a.map(i=>tags[i]).join("・");
    const eqline=p=>p.eq.map((x,i)=>x===1?i:-1).filter(i=>i>=0);
    const fmt=v=>v?v.replaceAll("-","/"):"未設定";
    const feeText=o=>o.total!=null?money(o.total):o.base!=null?money(o.base)+" ＋ 実費未確認":"未確認";

    function list(){
      selected=selected.filter(id=>d.rows.some(p=>p.id===id));
      const due=d.rows.filter(p=>p.next&&p.next<=now()).length;
      const summary=`<div class="well"><div class="row"><strong>月${d.times}回・${modes[d.mode]}</strong>${btn("conditions","条件を変更")}</div>
        <p>${d.req.length?"必須　"+terms(d.req):"設備・利用条件は指定なし"}${d.budget!=null?` ／ 予算 ${money(d.budget)}`:""}</p>
        ${due?btn("due",`予定日が今日までの候補 ${due}件`):""}</div>`;
      const filters=`<details id="v42Refine"${q||kind||filter||sort?" open":""}><summary>絞り込み・並べ替え</summary>
        ${inp("Q","施設名・メモ・確認済み設備",q,"search",'maxlength="80" placeholder="空白で複数指定"')}
        <div class="pair">${select("Kind","種類",["すべて",...kinds],kind)}${select("Filter","条件",["すべて","必須すべて○","未確認も含む","予算内のみ","行きたい","また行く","保留","予定日まで","利用歴あり"],filter)}</div>
        ${select("Sort","順番",["最近編集した順","設備の一致順","月の総額が安い順","往復が短い順","次の予定順","最近利用した順"],sort)}
        ${btn("clear","絞り込み解除")}</details>`;
      screen("list","候補ノート",summary+(d.rows.length?filters:`<div class="box"><h3>気になる場所を２つ比べよう</h3><p>検索結果の「＋ 候補にする」から追加できます。見つからない施設は、名前だけでも手入力できます。</p><p>保存するのはこの端末内のみ。お気に入りとは別で、現在の引っ越しデータには含まれません。</p></div>`)+`<div id="v42List"></div>`);
      render();body.scrollTop=scroll;
    }
    function render(){
      const words=q.trim().split(/\s+/).map(fold);
      const a=d.rows.map(p=>({p,o:info(p)})).filter(({p,o})=>
        (!kind||p.k+1===kind)&&words.every(w=>fold([p.n,p.note,terms(eqline(p))].join("/")).includes(w))&&
        [true,d.req.length&&o.n===d.req.length,d.req.length&&!o.bad.length,d.budget!=null&&o.total!=null&&!o.over,p.s===0,p.s===1,p.s===2,o.due,o.last][filter]);
      const big=v=>v??Infinity,compare=(a,b)=>a<b?-1:a>b?1:0;
      a.sort(({p:a,o:x},{p:b,o:y})=>[
        0,x.bad.length-y.bad.length||y.n-x.n,big(x.total)-big(y.total),big(a.min)-big(b.min),compare(a.next||"z",b.next||"z"),compare(y.last,x.last)
      ][sort]);
      let html=`<p role="status">${a.length} / ${d.rows.length}件　${selected.length?"比較中 "+selected.map(id=>h(d.rows.find(p=>p.id===id).n)).join("・"):"「比較に追加」で２件を選択"}</p>`;
      if(!a.length&&d.rows.length)html+=`<div class="box">${filter===3&&d.budget==null?"先に条件で月予算を指定してください。":[1,2].includes(filter)&&!d.req.length?"先に条件で必要な設備を選んでください。":"一致する候補がありません。"}${btn("clear","絞り込み解除")}</div>`;
      el("List").innerHTML=html+a.map(({p,o})=>{
        const picked=selected.includes(p.id);
        return `<div class="box"${picked?' style="border:2px solid #389681"':""}>
          <div class="row"><span>${yes(kinds[p.k])}${yes(states[p.s],"muted")}</span>${btn("pick",picked?"✓ 比較中":"比較に追加",p.id,picked?"sel":"")}</div>
          <h3 style="margin:7px 0">${h(p.n)}</h3>
          <strong class="amount">${money(o.total??o.base)}</strong> <span class="story">${o.total!=null?"月の総額":o.base!=null?"＋ 実費未確認":p.eq[0]===2&&d.mode===0?"都度利用なし":"料金を入力"}</span>
          ${o.total!=null&&d.budget!=null?yes(o.over?"予算超過":"予算内",o.over?"absent":""):""}
          <p>${o.ticket!=null?`都度 ${money(o.ticket)}（${o.src}）`:""}${p.min!=null?` 往復 ${dur(p.min)}`:""}${p.month!=null?` 月会費 ${money(p.month)}`:""}</p>
          ${d.req.length?`${yes(o.n+" / "+d.req.length+" 条件一致")}${o.pending.length?yes("要確認　"+terms(o.pending),"pending"):""}${o.bad.length?yes("なし　"+terms(o.bad),"absent"):""}`:eqline(p).map(i=>yes(tags[i])).join("")}
          ${p.next?yes((o.due?"予定を確認 ":"次回 ")+fmt(p.next),o.due?"pending":""):""}${o.last?yes(`前回 ${fmt(o.last)}・計${p.logs.length}日`,"muted"):""}
          ${p.note?`<p style="white-space:pre-wrap">${h(p.note)}</p>`:""}
          <div class="pair small">${btn("edit","設備・費用",p.id)}${btn("log","利用日・予定",p.id)}</div></div>`;
      }).join("")+(d.rows.length?`<p>金額は入力または収録情報による試算です。最新の利用条件は施設でご確認ください。この端末内のみ、引っ越し対象外です。</p>`:"");
      el("Foot").innerHTML=btn("new","＋ 手入力")+(selected.length?btn("unpick","解除"):"")+(d.rows.length?btn("compare",selected.length===2?"２件を比較":`比較 ${selected.length}/2`,"",selected.length===2?"hot":"muted"):"");
    }

    function conditions(){
      screen("cond","比較の条件",`<div class="box"><h3>１か月の通い方</h3><div class="pair">${select("Times","回数",Array.from({length:31},(_,i)=>i+1+"回"),d.times-1)}${select("Mode","料金プラン",modes,d.mode)}</div>${num("Budget","月の予算（円・任意）",d.budget)}
        <p>総額は利用料＋交通費などの実費×回数。入会月は月会費に初期費用を加算。未入力の実費を０円にはしません。</p></div>
        <div class="box"><h3>外せない条件</h3><p>選んだ項目がすべて揃う候補だけに絞れます。</p><div class="grid">${tags.map((t,i)=>`<button type="button" data-v42do="req" data-i="${i}" class="${d.req.includes(i)?"sel":""}" aria-pressed="${d.req.includes(i)}">${d.req.includes(i)?"✓ ":""}${t}</button>`).join("")}</div></div>`,btn("back","戻る")+btn("apply","条件を保存","","hot"));
    }
    function editor(p){
      edit=p||{id:Date.now().toString(36),n:"",k:0,s:0,eq:[],logs:[]};
      const exists=d.rows.some(x=>x.id===edit.id), r=edit;
      const [ref,refName]=source({...r,ticket:null});
      screen("edit",exists?"候補を編集":"候補を追加",`<div class="box">
        ${inp("Name","施設名",r.n,"text",'maxlength="80" autocomplete="off" placeholder="名前だけで保存できます"')}
        <div class="pair">${select("Type","種類",kinds,r.k)}${select("State","候補の状況",states,r.s)}</div>
        <label>メモ<textarea id="v42Note" rows="2" maxlength="300" placeholder="営業時間・休館日・持ち物など">${h(r.note)}</textarea></label></div>
        <details${exists?" open":""}><summary>料金と移動　<small>任意・税込で入力</small></summary>
        <p>無料なら 0 、未確認なら空欄。${ref!=null?`都度が空欄のとき ${refName} ${money(ref)}を使用。`:""}</p>
        <div class="pair">${num("Ticket","都度（円）",r.ticket)}${num("Month","月会費（円）",r.month)}</div>
        ${num("Join","初期費用の合計（円）",r.join)}
        ${num("Extra","毎回の交通費・貸出など合計（円）",r.extra)}
        ${num("Min","往復の移動時間（分）",r.min)}</details>
        <details><summary>設備・利用条件　<small>○ あり / × なし</small></summary><p>タップで「？ 未確認 → ○ あり → × なし」の順に切り替え。実際に確認した内容だけ記録しましょう。</p><div class="grid">${tags.map((t,i)=>eqButton(i,r.eq[i]||0)).join("")}</div>
        ${inp("Check","確認した日",r.check,"date",`max="${now()}"`)}${btn("checked","今日確認した")}</details>
        <p>お気に入りとは別に、この端末だけに保存します。${!exists?"保存後に次の予定・利用実績を記録できます。":""}</p>${exists?btn("delete","この候補を削除","","bad"):""}`,btn("back","戻る")+btn("save","保存","","hot"));
    }
    function eqButton(i,x){
      return `<button type="button" data-v42do="eq" data-i="${i}" data-eq="${x}" class="${["muted","sel","bad"][x]}" aria-label="${tags[i]} ${["未確認","あり","なし"][x]}">${["？","○","×"][x]} ${tags[i]}</button>`;
    }
    function logs(p){
      edit=p;
      const m=p.logs.filter(l=>l.date.startsWith(now().slice(0,7))), paid=m.filter(l=>l.paid!=null);
      screen("log","利用日・予定",`<div class="well"><h3>${h(p.n)}</h3><p>今月 ${m.length}日　支払額 ${paid.length?money(paid.reduce((s,x)=>s+x.paid,0)):"記録なし"} ${m.length>paid.length?`（${m.length-paid.length}日分は金額未入力）`:""}</p></div>
        <div class="box">${inp("Next","次の予定（任意）",p.next,"date")}<div class="tools small">${btn("tom","明日")}${btn("week","１週間後")}${btn("none","予定なし")}</div>
        <p>日付を記録するだけです。予約や通知は行いません。</p></div>
        <div class="box"><h3>行った日の記録</h3><p>１日１件。支払った合計額を任意で記入できます。予定だけなら利用日は空欄のまま保存。</p>
        ${inp("Date","利用日（任意）","","date",`max="${now()}"`)}${btn("today","今日利用した")}
        ${num("Paid","支払額（円）",null)}
        <p id="v42Hint" role="status"></p></div>
        ${p.logs.length?`<div class="box"><h3>利用履歴 ${p.logs.length}日</h3>${p.logs.map((l,i)=>`<div class="line"><b>${fmt(l.date)}</b>　${l.paid==null?"金額未入力":money(l.paid)}<div class="pair small">${btn("change","金額を直す",i)}${btn("remove","記録を削除",i,"bad")}</div></div>`).join("")}</div>`:""}`,btn("back","戻る")+btn("saveLog","保存","","hot"));
    }
    function comparison(){
      const rows=selected.map(id=>d.rows.find(p=>p.id===id)),[a,b]=rows.map(p=>info(p)),gap=a.total!=null&&b.total!=null?Math.abs(a.total-b.total):null;
      const values=[];
      function add(title,fn){const [x,y]=rows.map((p,i)=>fn(p,i?b:a));if(!diff||x!==y)values.push(`<strong>${title}</strong><div>${h(x)}</div><div>${h(y)}</div>`)}
      add("１回分の利用料",(p,o)=>p.eq[0]===2?"都度なし":money(o.ticket)+(o.ticket!=null?"・"+o.src:""));
      add("月会費",p=>money(p.month));add("初期費用",p=>money(p.join));add("実費 / 回",p=>money(p.extra));
      modes.forEach((x,i)=>add(x+"での月額",p=>feeText(info(p,i))));
      add("月会費が都度以下になる回数",(_,o)=>o.cross);
      add("初期費用込みで都度以下になる回数",(_,o)=>o.first);
      add("往復時間 / 月",(_,o)=>dur(o.minutes));
      add("必須のうち未確認",(_,o)=>terms(o.pending)||"なし");
      [...new Set([...d.req,...tags.map((_,i)=>i).filter(i=>rows.some(p=>p.eq[i]))])].forEach(i=>add((d.req.includes(i)?"★ ":"")+tags[i],p=>["未確認","○ あり","× なし"][p.eq[i]||0]));
      add("確認日",p=>fmt(p.check));add("前回",(_,o)=>fmt(o.last));add("次の予定",p=>fmt(p.next));add("メモ",p=>p.note||"—");
      screen("compare","２件を比較",`<div class="well"><strong>月${d.times}回・${modes[d.mode]}</strong><div class="lead">${gap==null?"総額が揃えば差額を表示":gap?`${a.total<b.total?"Ａ":"Ｂ"}が月 ${money(gap)} 安い`:"月の総額は同じ"}</div><p>実費はどちらのプランも同額として試算。回数の上限・割引や最新料金は各施設で確認してください。</p></div>
      <div class="diff names">${rows.map((p,i)=>`<div><small>${i?"Ｂ":"Ａ"}</small><b>${h(p.n)}</b>${feeText(i?b:a)}</div>`).join("")}</div>
      <div class="diff">${values.join("")||"<strong>表示項目に違いはありません。</strong>"}</div>`,btn("back","一覧")+btn("diff",diff?"全部見る":"違いだけ")+btn("conditions","条件変更"));
    }


    let fromCompare=false;
    function close(){modal.close();modal.remove();window.removeEventListener("hashchange",close)}
    function discard(){return !dirty||confirm("未保存の変更を破棄しますか？")}
    function reset(){q="";kind=sort=filter=scroll=0}
    function storeRow(row){
      const rows=[row,...d.rows.filter(p=>p.id!==row.id)];
      if(rows.length>60)return err("候補は60件までです。既存の候補は削除していません。");
      if(save({rows})){reset();list()}
    }
    function onDate(){
      const found=edit.logs.find(l=>l.date===val("Date"));
      el("Paid").value=found?.paid??"";
      el("Hint").textContent=found?"記録済みの日です。保存すると支払額が更新されます。":"";
    }
    function input(e){
      err("");
      if(view==="list"){
        if(!el("Q"))return;
        q=val("Q");kind=+val("Kind");sort=+val("Sort");filter=+val("Filter");render();
      }else{
        dirty=true;
        if(e.target.id==="v42Date")onDate();
      }
    }
    modal.oninput=input;
    modal.onchange=e=>{if(e.target.tagName==="SELECT")input(e)};
    modal.oncancel=e=>{e.preventDefault();if(discard())close()};
    window.addEventListener("hashchange",close);
    modal.onclick=e=>{
      const b=e.target.closest("[data-v42do]");if(!b)return;
      const k=b.dataset.v42do,id=b.dataset.i,i=+id;
      err("");
      try{
        if(k==="exit"){if(discard())close();return}
        const p=d.rows.find(x=>x.id===id);
        if(k==="back"){if(discard())view==="cond"&&fromCompare?comparison():list()}
        if(k==="new")editor();
        if(k==="edit")editor(p);
        if(k==="conditions"){fromCompare=view==="compare";conditions()}
        if(k==="req"){
          dirty=true;const on=b.classList.toggle("sel");
          b.setAttribute("aria-pressed",on);b.textContent=(on?"✓ ":"")+tags[i];
        }
        if(k==="apply"){
          const req=[...body.querySelectorAll('[data-v42do="req"].sel')].map(x=>+x.dataset.i);
          if(save({req,budget:number("Budget"),times:+val("Times")+1,mode:+val("Mode")}))fromCompare?comparison():list();
        }
        if(k==="eq"){dirty=true;b.outerHTML=eqButton(i,(+b.dataset.eq+1)%3)}
        if(k==="checked"){dirty=true;el("Check").value=now()}
        if(k==="save"){
          const n=val("Name");if(!n){el("Name").focus();return err("施設名を入力してください。")}
          const check=val("Check");
          if(!el("Check").validity.valid||check&&(!dateOK(check)||check>now()))return err("確認日は今日までの日付を指定してください。");
          const eq=[...body.querySelectorAll("[data-eq]")].map(x=>+x.dataset.eq);
          if(d.rows.some(p=>p.id!==edit.id&&fold(p.n)===fold(n))&&!confirm("同名の候補があります。別施設として保存しますか？"))return;
          storeRow({...edit,n,check,eq,k:+val("Type"),s:+val("State"),note:val("Note"),ticket:number("Ticket"),join:number("Join"),extra:number("Extra"),min:number("Min",1440),month:number("Month")});
        }
        if(k==="delete"&&confirm("この候補と利用履歴を削除しますか？ お気に入りは残ります。")&&save({rows:d.rows.filter(x=>x.id!==edit.id)}))list();
        if(k==="due"||k==="clear"){reset();if(k==="due")filter=7;list()}
        if(k==="pick"){
          if(selected.includes(id))selected=selected.filter(x=>x!==id);
          else if(selected.length<2)selected.push(id);
          else return err("先に「✓ 比較中」をタップして１件外してください。");
          render();
        }
        if(k==="unpick"){selected=[];render()}
        if(k==="compare"){if(selected.length!==2)return err("比べたい候補の「比較に追加」を２件分押してください。");diff=false;comparison()}
        if(k==="diff"){diff=!diff;comparison()}
        if(k==="log")logs(p);
        if(["tom","week","none"].includes(k)){dirty=true;el("Next").value=k==="none"?"":isoOf(today()+(k==="week"?7:1))}
        if(k==="today"||k==="change"){dirty=true;el("Date").value=k==="today"?now():edit.logs[i].date;onDate();el("Date").scrollIntoView({block:"center"})}
        if(k==="remove"&&discard()&&confirm("選択した日の利用記録を削除しますか？"))storeRow({...edit,logs:edit.logs.filter((_,j)=>j!==i)});
        if(k==="saveLog"){
          const next=val("Next"),date=val("Date"),paid=number("Paid");
          if(!el("Next").validity.valid||next&&!dateOK(next))return err("予定日を確認してください。");
          if(!el("Date").validity.valid||date&&(date>now()||!dateOK(date)))return err("利用日は今日までの日付を指定してください。");
          if(!date&&paid!=null)return err("支払額を記録する利用日を指定してください。");
          const logs=edit.logs.filter(l=>l.date!==date);
          if(date){
            if(logs.length>=365)return err("利用記録は365日までです。");
            if(logs.length!==edit.logs.length&&!confirm("同じ日の支払額を更新しますか？"))return;
            logs.push({date,paid});logs.sort((a,b)=>b.date.localeCompare(a.date));
          }
          storeRow({...edit,next,logs});
        }
      }catch(ex){err(ex.message)}
    };
    modal.showModal();
    if(!d){err("候補データを読み込めないため、上書きせずに停止しました。");return}
    if(first==="new"){editor();return}
    if(first?.id){
      const p=d.rows.find(p=>p.src===first.id);
      if(p){editor(p);return}
      const ref=fav.get(first.id)||(VS.list||[]).find(x=>x.id===first.id)||catalog.get(first.id);
      if(ref){editor({id:Date.now().toString(36),src:first.id,n:ref.n,k:ref.k==="pool"?1:ref.k==="pub"?2:0,s:0,eq:[],logs:[]});return}
    }
    list();

  }
  return {open,entry,action};
})();
