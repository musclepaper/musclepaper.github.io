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
  if(VS.busy&&VS.list&&VS.busy.includes("ほかのジム"))return;
  vsFilterReset();near52.reset(true);
  VS.at = at; VS.cand = []; VS.sel = ""; VS.z = 0; VS.seen = 12; VS.f = "all"; VS.s = "near"; VS.ch = ""; VS.busy = "ほかのジムやプールもさがしています"; VS.msg = "";
  const shop = vsAll().map(p => ({ ...p, km: vsKm(at, p) })).sort((a, b) => a.km - b.km), ok = shop.filter(p => p.km <= VS.r); const extra=placesExtra(at); VS.list = [...ok,...extra].sort((a,b)=>a.km-b.km); VS.far = ok.length ? [] : shop.slice(0, 5); vsDraw(); if ($("vsRes")) $("vsRes").scrollIntoView({ block: "start" });
  const w = `(around:${VS.r * 1000},${at.y.toFixed(4)},${at.x.toFixed(4)})`, q = `[out:json][timeout:20];(nwr[leisure=fitness_centre][name]${w};nwr[leisure=sports_centre][name]${w};nwr[leisure=swimming_pool][name]${w};nwr[sport~"fitness|weightlifting|bodybuilding|powerlifting|swimming"][name]${w};nwr[name~"フィットネス|ジム|GYM|Gym|トレーニングセンター|プール|スイミング"]${w};);out center tags 300;`;
  try {
    const j = await vsJson("https://overpass-api.de/api/interpreter", "data=" + encodeURIComponent(q)), seen = new Map();
    VS.list = [...ok,...extra, ...(j.elements || []).map(e => { const t = e.tags || {}, y = e.lat || e.center && e.center.lat, x = e.lon || e.center && e.center.lon, k = vsKindOf(t); if (!k || !Number.isFinite(y) || !Number.isFinite(x)) return null; const s = u => /^https?:\/\//.test(u || "") ? u : ""; return { id: e.type[0] + e.id, n: String(t["name:ja"] || t.name).slice(0, 60), y, x, k, km: vsKm(at, { y, x }), w: s(t.website || t["contact:website"] || t.url), ig: s(t["contact:instagram"]), h: String(t.opening_hours || "").slice(0, 80), fee: String(t.charge || "").slice(0, 60), a: [t["addr:city"], t["addr:quarter"] || t["addr:suburb"]].filter(Boolean).join("") }; }).filter(p => p && !extra.some(o=>vsKm(o,p)<.12&&placeName(o.n)===placeName(p.n)) && !ok.some(o => VSCH[o.c][4].test(p.n) && vsKm(o, p) < (placeName(o.n)===placeName(p.n) ? .12 : .03)) && !vsRepeat52(seen,p))].sort((a,b)=>a.km-b.km);
  } catch (e) { VS.msg = "ほかのジムやプールは、今は地図のデータにつながりませんでした。少し待ってから、もう一度押してください。"; }
  if($("vsQ"))VS.q=$("vsQ").value.slice(0,40);
  VS.busy = "";  vsDraw();
}
// 同名・起点から同距離でも、別の場所なら残す。
function vsRepeat52(seen,p) {
  const key=placeName(p.n), list=seen.get(key)||[];
  if(list.some(other=>vsKm(p,other)<.03))return true;
  list.push(p);seen.set(key,list);return false;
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
  return `<div class="sec" id="vsCompare"><h2>お気に入り　${saved.length}件</h2>${near52.savedPairs(ordered)}
    <div class="v30box"><div class="v30pair"><label for="vsVisits">月に何回通う？</label><select id="vsVisits">${Array.from({length:31},(_,i)=>`<option value="${i+1}"${i+1===vsLocal.visits?' selected':''}>${i+1}回</option>`).join('')}</select></div>
    <div class="v30wrap">${cards}</div><p class="note">都度料金 × 回数の比較です。交通費・初期費用・割引は含みません。施設名を押すと料金やメモを編集できます。</p></div>
    <h3>保存した施設の詳細</h3>${saved.slice().reverse().map(p=>vsCard({...p,km:-1},0,1)).join("")}</div>`;
}
function vsRefine(){
  const f=$("vsRefine");if(!f)return;
  VS.q=$("vsQ")?.value.slice(0,40)??VS.q;
  vsLocal.text=$("vsFilter").value.trim().slice(0,50);
  vsLocal.cost=$("vsCost").value;vsLocal.saved=$("vsSaved").checked;
  VS.s=$("vsSort").value;VS.sel="";VS.seen=12;near52.changed();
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
function vsMap(ps,two=false,wide=true) {
  const W=Math.min(720,$("vsBox").clientWidth||340),H=252;
  const pos=p=>[(p.x+180)/360,(1-Math.asinh(Math.tan(p.y*Math.PI/180))/Math.PI)/2];
  const group=[VS.at,...ps].map(pos),xs=group.map(v=>v[0]),ys=group.map(v=>v[1]);
  const u=Math.min(...xs),v=Math.min(...ys),dx=Math.max(...xs)-u,dy=Math.max(...ys)-v;
  const fit=Math.min(16,Math.max(8,Math.floor(Math.log2(Math.min(Math.max(40,W-56)/Math.max(1e-8,dx),(H-56)/Math.max(1e-8,dy))/256))));
  const z=wide?Math.min(16,Math.max(8,fit)):Math.min(17,Math.max(8,fit+VS.z));
  const n=256*2**z,px=p=>pos(p).map(z=>z*n);
  const sel=ps.find(p=>p.id===VS.sel);
  const [cx,cy]=wide||two||!sel?[(u+dx/2)*n,(v+dy/2)*n]:px(sel);
  const x0=cx-W/2,y0=cy-H/2;
  const meters=2*Math.PI*6371000*Math.cos(VS.at.y*Math.PI/180)/n;
  const scale=[50000,20000,10000,5000,2000,1000,500,200,100,50,20,10].find(d=>d/meters<84)||10;
  let t=`<span class="n52scale" style="width:${scale/meters}px">${scale>=1000?scale/1000+' km':scale+' m'}</span><span class="n52north" aria-hidden="true">↑ 北</span>`;
  for (let i = Math.floor(x0 / 256); i * 256 < x0 + W; i++) for (let j = Math.floor(y0 / 256); j * 256 < y0 + H; j++) t += `<img src="https://cyberjapandata.gsi.go.jp/xyz/pale/${z}/${i}/${j}.png" alt="" width="256" height="256" style="left:${Math.round(i * 256 - x0)}px;top:${Math.round(j * 256 - y0)}px" draggable="false">`;
  // ピンは中心・ズームボタン・隣のピンを避ける。ずらしたときも実座標は点と引出線で示す。
  const taken=[];
  const pin=(p,l,c,on)=>{
    const [x,y]=px(p),a=x-x0,b=y-y0;
    if(!within(a,0,W)||!within(b,0,H))return '';
    if(l===''){
      taken.push([a,b,32]);
      return `<i class="vsme" style="left:${a}px;top:${b}px"></i>`;
    }
    const free=(u,v)=>u>17&&v>17&&u<W-17&&v<H-17&&!(u>W-72&&v<122)&&!(u<114&&v>H-47)&&!(u<66&&v<50)&&!taken.some(([i,j,g])=>(u-i)**2+(v-j)**2<g*g);
    let left=a,top=b;
    if(!free(left,top)){
      search:for(const r of [20,34,44,57,74]){
        for(let j=0;j<16;j++){
          const angle=(j+4)*Math.PI/8,xx=a+r*Math.cos(angle),yy=b+r*Math.sin(angle);
          if(free(xx,yy)){left=xx;top=yy;break search}
        }
      }
    }
    taken.push([left,top,36]);
    const line=left!==a||top!==b?`<i class="n52leader" style="left:${a}px;top:${b}px;width:${Math.hypot(top-b,left-a)}px;transform:rotate(${Math.atan2(top-b,left-a)}rad)"></i>`:'';
    return line+`<button type="button" class="vspin${on?' on':''}" style="left:${left}px;top:${top}px;--c:${c}" ${two?'data-near52="pair"':'data-vs="sel:'+esc(p.id)+'"'} aria-label="${l}　${esc(p.n)}">${l}</button>`;
  };
  return `<p hidden class="vsOffline" role="status">背景地図を読み込めません。ピンの位置と施設名で確認できます。</p><div class="vsmap" data-width52="${W}" style="height:${H}px">${t}${pin(VS.at, "", "")}${ps.map((p, i) => pin(p, two?"AB"[i]:i+1, VSKIND[p.k][1], !two&&p.id === VS.sel)).reverse().join("")}<div class="vszoom"><button type="button" data-vs="z:1" aria-label="大きく">＋</button><button type="button" data-vs="z:-1" aria-label="小さく">−</button></div></div><p class="note">地図　<a class="link" href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">国土地理院</a>　場所　<a class="link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></p>`;
}
const vsG = q => "https://www.google.com/search?q=" + encodeURIComponent(q);
function vsCard(p, i, my) {
  const saved=my?p:vsGet().find(x=>x.id===p.id);
  const o = my ? vsAll().find(x => x.id === p.id) : p.k === "ok" ? p : null, c = o ? null : VSPRICE.find(x => x[0].test(p.n)), a = [p.a || (!my && VS.at && VS.at.n !== "今いる場所" ? VS.at.n : ""), p.n].filter(Boolean).join(" "), l = (u, t, m) => `<a class="btn${m ? " main" : ""}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
  return `<div class="vscard${p.id === VS.sel ? " on" : ""}" id="vs-${my?"saved-":""}${esc(p.id)}"><div class="vshead">${i ? `<i style="background:${VSKIND[p.k][1]}">${i}</i>` : ""}<div><b>${esc(p.n)}</b><small>${VSKIND[p.k][0]}${p.km >= 0 ? `・約${p.km < 1 ? (p.km<.01?"10m未満":Math.round(p.km*100)*10+"m") : p.km.toFixed(1) + "km"}` : ""}${p.a ? `・${esc(p.a)}` : ""}</small></div>${saved?.ownYen!=null?`<span class="vsyen">${saved.ownYen.toLocaleString("ja-JP")}円<small>自分の入力・1回</small></span>`:o ? vsYen(o) : ""}</div>${i&&!my?`<details class="n52info"${p.id===VS.sel?" open":""}><summary>料金・地図・候補に追加</summary>`:""}${saved?.ownYen!=null&&o?`<p class="note">収録料金 ${o.c==="f"?"約":""}${o.yen.toLocaleString("ja-JP")}円</p>`:""}${o ? `<p class="say">${o.m ? `<b>${esc(o.m)}</b><br>` : ""}${VSCH[o.c][2]}</p>` : ""}${p.id==="otaruB1"?"<p>営業状況・都度利用は要確認。地図は街区の目安です。</p>":""}${p.h ? `<p class="note">時間（地図の情報）：${esc(p.h)}</p>` : ""}${p.fee ? `<p class="note">料金（地図の情報）：${esc(p.fee)}</p>` : ""}${c ? `<p class="say">${c[1]}<br><a class="link" href="${c[2]}" target="_blank" rel="noopener">公式の案内</a></p>` : ""}${my && p.p ? `<p class="say"><b>メモ</b>　${esc(p.p)}</p>` : ""}
  <div class="btns">${vs42.action(p)}<button type="button" class="btn" data-v56src="${esc(p.id)}">空き時間で比べる</button>${i&&!my?`<button class="btn" data-vs="pin:${p.id}">地図の中心へ</button>`:""}${o ? l(o.w, o.c !== "f" ? "公式ページ" : "店のページ", 1) + (o.c === "f" ? l(VSCH.f[3], "予約のしかた") : "") : l(vsG(`${a} ${p.k === "pool" ? "一般利用 料金" : "ビジター 料金"}`), "値段をしらべる", 1)}${p.w && !o ? l(p.w, p.id==="otaruB1"?"JBBF掲載情報":"ホームページ") : ""}${o ? "" : l(p.ig || vsG(`${p.n} instagram`), "インスタ")}${l(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}`, "行き方")}${my ? `<button class="btn" type="button" data-vs="del:${esc(p.id)}">消す</button>` : `<button class="btn" type="button" data-vs="fav:${p.id}" aria-pressed="${!!saved}">${saved ? "お気に入り済み" : "お気に入りに保存"}</button>`}</div>${i&&!my?"</details>":""}${my ? `<form data-vsmemo="${esc(p.id)}" class="fields v30memo"><label>1回分の金額（円・任意）<input name="ownYen" inputmode="numeric" type="number" step="1" min="0" max="1000000" value="${p.ownYen??''}" placeholder="未確認なら空欄"></label><label>持ち物や利用条件のメモ<input name="memo" maxlength="120" value="${esc(p.p)}" autocomplete="off" placeholder="1回600円・室内シューズがいる"></label><button class="chip" type="submit">料金・メモを保存</button><small role="status">${VS.memoSaved===p.id?"保存しました":""}</small></form>` : ""}</div>`;
}
function openVisit() { openPage("近くのジム・プール", "都度利用・会員制・公共施設をまとめて検索。全店舗を保証するものではありません。", `<div id="vsBox"></div>`, "visit", null, ["#more", "ぜんぶのメニューへ"]); vsDraw(); }
function vsDraw() {
  const b = $("vsBox"); if (!b) return; const y = scrollY, ps = vsShown(), my = vsGet(), chs = Object.keys(VSCH).filter(c => (VS.list || []).some(p => p.c === c)), n = k => (VS.list || []).filter(p => k === "all" || p.k === k).length;
  const draft52=near52.capture();
  const pending=[...b.querySelectorAll("form[data-vsmemo]")].filter(f=>f.dataset.vsmemo!==VS.memoSaved).map(f=>[f.dataset.vsmemo,f.elements.memo.value,f.elements.ownYen.value]);
  b.innerHTML = `${vsLocalStyle}<div class="sec n52find"><form class="play" id="vsForm"><div class="fields"><label for="vsQ">地名・駅・収録店名<input id="vsQ" autocomplete="off" enterkeyhint="search" maxlength="40" value="${esc(VS.q)}" placeholder="地名・最寄り駅・店舗名を入力"></label></div><div class="pickone"><span>半径</span><div class="btns">${[3, 5, 10].map(r => `<button class="chip" type="button" data-vs="r:${r}"${VS.busy?" disabled":""} aria-pressed="${VS.r === r}">${r}kmまで</button>`).join("")}</div></div><div class="btns"><button class="btn main" type="submit"${VS.busy ? " disabled" : ""}>さがす</button><button class="btn" type="button" data-vs="here:1"${VS.busy ? " disabled" : ""}>今いる場所から</button></div><p id="vsOut" role="status">${esc(VS.busy) || VS.msg}</p>${VS.cand.length ? `<p><b>どこですか？</b></p><div class="btns">${VS.cand.map((c, i) => `<button class="chip" type="button" data-vs="cand:${i}">${esc(c.n)}</button>`).join("")}</div>` : ""}<p class="note">押すと、入れた地名か、だいたいの場所（約100m単位）を、国土地理院とOpenStreetMapに送ってさがします。名前や記録は送りません。</p></form></div>
  ${vs42.entry()}<div class="p62Ways"><button type="button" id="v56Start" class="btn" aria-label="空き時間で施設を比べる">空き時間で比較　›</button><button type="button" id="p62Open" class="btn" aria-haspopup="dialog">回数券手帳　›</button></div><div class="btns n52extras"><button class="chip" type="button" data-tools="catalog">収録店を名前で探す</button><button class="chip" type="button" data-tools="maps">Googleマップ検索 ↗</button></div><p class="note">マップ検索時は入力した地名・店名がGoogleに送られます。</p>
  ${my.length?`<button class="btn v30jump" type="button" data-vs="compare:1">お気に入り ${my.length}件 ・ 料金と距離</button>`:""}
  ${VS.list && VS.at ? `<div class="sec" id="vsRes"><h2>${esc(VS.at.n)}のまわり</h2><p class="note">都度利用が未確認の施設も含みます。距離は直線の目安です。</p><div class="btns n52cats">${Object.entries(VSKIND).map(([k, v]) => `<button class="chip" type="button" data-vs="f:${k}" aria-pressed="${VS.f === k}">${v[0]} ${n(k)}</button>`).join("")}</div>${VS.f==="ok"&&chs.length>1?`<label class="vssel">ジム<select id="vsCh"><option value="">ぜんぶ</option>${chs.map(c=>`<option value="${c}"${VS.ch===c?" selected":""}>${VSCH[c][0]||"そのほか"}</option>`).join("")}</select></label>`:""}${near52.filters(vsTools(ps.length,my),ps.length)}${ps.length ? `${near52.tabs(ps)}<p>${WARN(VS.f === "ok" ? "収録料金は2026年12月26日時点の情報です。変わることがあるので、行く前に店のページを見てください。" : "だれでも1回だけ使えるか、いくらかは、行く前に必ず公式の案内で確かめてください。会員だけの所も入っています。")}</p>${ps.slice(0, VS.seen).map((p, i) => vsCard(p, i + 1)).join("")}${ps.length > VS.seen ? `<button class="btn more" type="button" data-vs="more:1">もっと見る（残り${ps.length - VS.seen}か所）</button>` : ""}` : vsLocalActive()?'<p class="empty">この条件に一致する施設はありません。絞り込みを解除してみてください。</p>' : VS.f === "ok" ? `<p class="empty">${VS.r}kmの中には、1回だけOKと分かっているジムがありません。近い順に出します。</p>${(VS.far || []).map(p => vsCard(p, 0)).join("")}` : `<p class="empty">${VS.busy ? "さがしています。" : "地図のデータには見つかりませんでした。広さを広げるか、下の検索をためしてください。"}</p>`}<div class="btns" style="margin-top:12px"><a class="btn" href="${vsG(`${VS.at.n} 市民プール 料金`)}" target="_blank" rel="noopener">市民プールを検索</a><a class="btn" href="${vsG(`${VS.at.n} ジム ビジター 1回 料金`)}" target="_blank" rel="noopener">ビジターのジムを検索</a></div></div>` : ""}
  ${vsCompare(my)}
  <div class="sec"><details class="v30guide"><summary>都度利用できるチェーンと料金の目安</summary>${Object.entries(VSCH).filter(([, h]) => h[0]).map(([c, h]) => { const a = vsAll().filter(p => p.c === c), y = a.map(p => p.yen).sort((p, q) => p - q), t = v => v.toLocaleString("ja-JP"); return `<div class="vsch"><div><b>${h[0]}</b><span>${c === "f" ? "約" : ""}${y[0] === y[y.length - 1] ? t(y[0]) : t(y[0]) + "〜" + t(y[y.length - 1])}円</span></div><p>${a.length}店・${h[2]}　<a class="link" href="${h[3]}" target="_blank" rel="noopener">公式</a></p></div>`; }).join("")}<p class="note" style="margin-top:12px">ほかのサイトでもさがせます：<a class="link" href="https://www.visitorgym.com/" target="_blank" rel="noopener">レッツゴー!! ビジタージム</a>（個人のジムも多い）、<a class="link" href="https://gyym.jp/facilities/machine-gym" target="_blank" rel="noopener">GYYM</a>（予約して1回だけ使う。ティップネスやエニタイムの一部など）</p></details></div>
  <div class="sec"><details class="term"><summary>行く前に確かめること</summary><ul><li>会員でなくても、1回だけ使えるか。予約がいるか</li><li>料金と、払い方（現金だけの所もあります）</li><li>年末年始の休み、プールの点検の休み</li><li>持ち物：室内シューズ、タオル、水泳帽、身分証</li><li>身長や年齢の決まり、いれずみの決まり</li></ul></details><p class="note">場所のデータは、世界中の人が作っている地図（OpenStreetMap）のものです。のっていない所や、閉まった所もあります。</p></div>`;
  for(const f of b.querySelectorAll("form[data-vsmemo]")){
    const p=pending.find(x=>x[0]===f.dataset.vsmemo);
    if(p){f.elements.memo.value=p[1];f.elements.ownYen.value=p[2]}
  }
  near52.after(draft52);VS.memoSaved=""; scrollTo(0,y);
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
  if(k==="clear"){vsFilterReset();near52.reset();vsDraw();$("vsRes")?.scrollIntoView({block:"start"});return;}
  if((k==="cand"||k==="r")&&VS.busy)return;
  if (k === "s") { VS.s = v; VS.seen = 12; } else if (k === "f") { VS.f = v; VS.ch=""; VS.seen = 12; VS.sel = "";near52.changed(); } else if (k === "r") { VS.r = +v; if (VS.at && VS.list && !VS.busy) { vsFind(VS.at); return; } }
  else if (k === "more") VS.seen += 12; else if (k === "z") {near52.zoom();VS.z = Math.min(8, Math.max(-6, VS.z + +v));}
  else if (k === "cand") { vsFind(VS.cand[+v]); return; }
  else if(k==="pin"||k==="sel"){near52.locate(v);return;}
  else if (k === "fav") { const a = vsGet(), p = [...VS.list, ...(VS.far || [])].find(x => x.id === v), h = a.some(x => x.id === v); if (!p) return;
    if(h&&!b.dataset.sure){b.dataset.sure="1";b.textContent="メモも含めて削除";return}
    if(!h&&a.length>=60){b.textContent="保存は60件まで";return}
    if (!vsKeep(h ? a.filter(x => x.id !== v) : [...a, { id: p.id, n: p.n, y: p.y, x: p.x, k: p.k, w: p.w, p: "" }])) VS.msg = NOSAVE; }
  else if (k === "del") { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "本当に消す"; return; } vsKeep(vsGet().filter(x => x.id !== v)); }
  else if (k === "here") { if (!navigator.geolocation) { swSay("vsOut", "この端末では、場所がわかりません。地名でさがしてください。"); return; } VS.busy = "今いる場所を確かめています"; vsDraw(); navigator.geolocation.getCurrentPosition(p => vsFind({ n: "今いる場所", y: Math.round(p.coords.latitude * 1000) / 1000, x: Math.round(p.coords.longitude * 1000) / 1000 }), () => { VS.busy = ""; VS.msg = "場所がわかりませんでした。地名でさがしてください。"; vsDraw(); }, { timeout: 12000, maximumAge: 300000 }); return; }
  vsDraw();
});
document.addEventListener("change", e => { if (e.target.id === "vsCh") { VS.ch = e.target.value; VS.seen = 12; VS.sel = "";near52.changed(); vsDraw(); } });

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

  // 日付ごとに、以前の日計と新しい明細を分けて保持。未記入と0円は区別する。
  const list45=l=>Array.isArray(l?.visits45)?l.visits45:[];
  const parts45=l=>list45(l).length?[...(l.prior45?[l.prior45]:[]),...l.visits45]:[l];
  function daily45(original,date,visits){
    const old=list45(original).length?original.prior45:original?{paid:original.paid??null}:null;
    const {visits45,prior45,...rest}=original||{date};
    if(!visits.length)return old?{...rest,paid:old.paid}:null;
    const row={...rest,date,visits45:visits};
    if(old)row.prior45=old;
    const all=parts45(row);
    row.paid=all.every(a=>a.paid!=null)?all.reduce((n,a)=>n+a.paid,0):null;
    return row;
  }
  function changePlan45(item,next){
    if(next===item.next)return item;
    const changed={...item,next};
    if(item.prep45&&next)changed.prep45={...item.prep45,packed:[]};
    else delete changed.prep45;
    return changed;
  }
  function lane45(a){
    const active=a?.find(p=>p.live45),todayPlan=a?.find(p=>p.next===isoOf(today()));
    const badge=active?"訪問中":todayPlan?"今日の予定":"準備と履歴";
    return `<button class="btn" data-v42="journal" data-v45start type="button" style="flex:1;min-width:0;padding:8px 4px;color:#0a584f;background:#e6f5ef;border:1px solid #b9dccc">訪問手帳<small style="display:block;font-size:11px;line-height:1.45">${badge} ›</small></button>`;
  }
  const decor45=`
  #v42 .v45{font-variant-numeric:tabular-nums}
  #v42 .v45 .row{padding:0;border:0;margin:0;min-height:0}
  #v42 .v45 .j45cover .small{margin-top:7px;padding:0}
  #v42 .v45 .j45cover .small button{flex:1}
  #v42 .v45 [hidden]{display:none!important}
  #v42 .v45 .j45cover{background:linear-gradient(120deg,#103c45,#086559);border-radius:17px;padding:15px;color:white;margin-bottom:11px}
  #v42 .v45 .j45cover h3{line-height:1.4;font-size:19px;color:#fff}
  #v42 .v45 .j45cover :is(p,small){color:#cff1e5}
  #v42 .v45 .j45cover .day45{display:block;font-size:19px;letter-spacing:.01em;color:#dcffac;font-weight:800;margin:3px 0}
  #v42 .v45 .j45cover button{background:#ffffff12;color:#f1fffa;border-color:#8dc0b9}
  #v42 .v45 .j45cover .j45ready{background:#dcffac;color:#093d3d;border:0;width:100%;min-height:46px;margin-top:8px}
  #v42 .v45 .j45stack{display:grid;gap:7px;margin:8px 0}
  #v42 .v45 .j45cards{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}
  #v42 .v45 .j45cards button{text-align:left;font-size:14px;padding:8px}
  #v42 .v45 .j45cards button.j45on,#v42 .v45 button[aria-pressed=true]{color:#006250;background:#def4eb;border-color:#379883}
  #v42 .v45 .j45cards button.j45miss{color:#94401e;background:#fff2df;border-color:#d39162}
  #v42 .v45 .j45strip{background:#fff;border:1px solid #ccddd6;border-radius:15px;display:block;width:100%;padding:11px 12px;text-align:left}
  #v42 .v45 .j45strip .row{align-items:flex-start}
  #v42 .v45 .j45strip small{display:block;font-size:12px;font-weight:500;margin-top:4px;color:#55736d}
  #v42 .v45 .j45strip .badge{flex:none}
  #v42 .v45 .j45strip strong{font-size:16px}
  #v42 .v45 .j45bar{background:#d7efe5;height:7px;border-radius:9px;overflow:hidden;margin:10px 0}
  #v42 .v45 .j45bar div{background:#107658;height:100%;border-radius:9px}
  #v42 .v45 .j45nums{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:10px}
  #v42 .v45 .j45nums div{padding:9px 5px;border-radius:11px;background:#ffffff14}
  #v42 .v45 .j45nums small,#v42 .v45 .j45nums b{display:block;font-size:12px;line-height:1.5}
  #v42 .v45 .j45nums b{font-size:15px}
  #v42 .v45 .j45unit45{border-top:1px solid #d9e6e0;padding:9px 0}
  #v42 .v45 .j45space{margin:9px 0}
  #v42 .v45 .j45tight{font-size:13px;padding:6px 9px;min-height:37px}
  #v42 .v45 .j45wide{display:block;width:100%;margin-top:10px}
  #v42 .v45 .j45chips{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}
  #v42 .v45 .j45chips button{flex:auto;padding:7px;font-size:14px}
  #v42 .v45 .j45record{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
  #v42 .v45 .j45record div{padding:8px;background:#e8f4ee;border-radius:12px}
  #v42 .v45 .j45record b{display:block;font-size:15px;color:#17463e}
  #v42 .v45 .j45record small{display:block;font-size:12px;color:#476b62}
  #v42 .v45 .note45{white-space:pre-wrap}
  #v42 .v45 .pair button.add45{flex:none;min-width:58px}
  #v42 .v45 :is(.j45cover,.box) :last-child{margin-bottom:0}
  #v42 .v45 textarea{resize:vertical}
  #v42 .v45 :is(.box,details) h3{cursor:default}
  #v42 .v45 .key45{display:flex;align-items:center;gap:6px;margin:4px 0}
  #v42 .v45 .key45 input{width:19px;min-height:19px;height:19px;flex:none;accent-color:#066958}
  #v42 .v45 .muted45{font-size:13px;color:#536e6a}
  #v42 .v45 .vsdash45{padding:7px 10px;border-radius:12px;background:#f3f7f4}
  #v42 .v45 .replace45{font-weight:700;color:#006453}
  @media(max-width:355px){#v42 .v45 .j45cover{padding:12px}#v42 .v45 .j45nums b{font-size:13px}#v42 .v45 .j45chips button{font-size:13px}#v42Foot button{padding:8px 6px}#v42 .v45 .j45cards button{font-size:13px}}
  `;


  function entry(){
    const a=read().data?.rows;
    return `<div id="v42start" class="btns" style="display:flex;flex-wrap:nowrap;gap:5px;margin:8px 0"><button class="btn" type="button" data-v42="board" style="flex:1.15;min-width:0;padding:8px 3px;background:#123e45;color:white;border:0">候補ノート ${a?.length||""}<small style="display:block;font-size:11px;color:#acebd7">設備・料金比較 ›</small></button>${lane45(a)}<button class="btn" type="button" data-v42="new" style="font-size:13px;padding:7px">＋ 手入力</button></div>`;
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
    modal.innerHTML=`<style>${css}${decor45}</style><div class="shell"><div class="head"><div><small>MY PLACES　/　この端末</small><strong id="v42Title">候補ノート</strong></div>${btn("exit","閉じる")}</div><div id="v42Body"></div><div id="v42Error" role="status"></div><div id="v42Foot"></div></div>`;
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


    // 端末時計が戻った場合や同時刻でも、別の候補・明細を上書きしない。
    function fresh45(used){
      const base=Date.now().toString(36);
      let id=base,n=0;
      while(used.has(id))id=base+(++n).toString(36).padStart(3,"0");
      return id;
    }
    const newPlace45=()=>fresh45(new Set(d.rows.map(p=>p.id)));
    const book45=journal45();
    function journal45(){
      const stuff=[["シューズ","ウェア","タオル","飲み物","利用証"],["水着","キャップ","ゴーグル","タオル","飲み物"],["室内履き","ウェア","タオル","飲み物"]];
      const gym=["ラック","ベンチ台","ダンベル","マシン","ケーブル","有酸素マシン","シャワー","ロッカー"];
      const pool=["25m","50m","練習コース","フィン","パドル","ビート板","シャワー","ロッカー"];
      const congestion=["記録なし","空き","普通","混雑"], again=["未定","また行く","時間を変える","ほかも探す"];
      const areas=["朝・午前","昼・午後","夕方・夜","夜間"], periods=["〜11:59","12〜16時台","17〜20時台","21時〜"];
      const fields=b=>document.getElementById("v45"+b), value=b=>fields(b).value.trim();
      const act=(key,t,id="",cls="",extra="")=>`<button type="button" data-go45="${key}" data-ref45="${h(id)}" class="${cls}" ${extra}>${t}</button>`;
      const form=(key,title,v="",type="text",attr="")=>`<label>${title}<input id="v45${key}" type="${type}" value="${h(v)}" autocomplete="off" ${attr}></label>`;
      const amount=(key,title,v="",placeholder="任意")=>form(key,title,v,"text",`inputmode="numeric" maxlength="9" placeholder="${placeholder}"`);
      const memo=(key,title,v="",placeholder="")=>`<label>${title}<textarea id="v45${key}" rows="2" maxlength="180" placeholder="${placeholder}">${h(v)}</textarea></label>`;
      const toggle=(key,arr,selected)=>`<div class="j45chips">${arr.map((t,i)=>act(key,t,i,"",`aria-pressed="${i===selected}"`)).join("")}</div>`;
      const box=t=>`<div class="box">${t}</div>`, hero=t=>`<div class="j45cover">${t}</div>`;
      const line=(title,t)=>`<div><small>${title}</small><b>${t}</b></div>`;
      const tags45=(a,cls="")=>a.map(s=>yes(h(s),cls)).join("");
      const bday=["日","月","火","水","木","金","土"], weekday=n=>((dayOf(n)+4)%7+7)%7;
      const fmtDay=n=>n?fmt(n)+`（${bday[weekday(n)]}）`:"";
      const brief=n=>n===now()?"今日":n===isoOf(today()+1)?"明日":n===isoOf(today()-1)?"昨日":fmtDay(n).slice(n.slice(0,4)===now().slice(0,4)?5:0);
      const pad=n=>String(n).padStart(2,"0");
      function nowTime(){const t=new Date();return pad(t.getHours())+":"+pad(t.getMinutes())}
      const clockOK=s=>typeof s==="string"&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s);
      const mins=t=>clockOK(t)?Number(t.slice(0,2))*60+Number(t.slice(3)):null;
      const atClock=n=>(n>=1440?"翌 ":"")+pad(Math.floor(n%1440/60))+":"+pad(n%60);
      const stay=(a,b,night)=>!a||!b?null:mins(b)-mins(a)+(night?1440:0);
      const range=v=>v.start?(v.start+(v.finish?" – "+(v.night?"翌 ":"")+v.finish:"〜")):v.finish?"終了 "+v.finish:"時刻なし";
      const slot=t=>mins(t)<720?0:mins(t)<1020?1:mins(t)<1260?2:3;
      const words=a=>Array.isArray(a)&&a.length<=24&&a.every(t=>typeof t==="string"&&t.length>0&&t.length<=36);
      const natural=(n,lo,hi)=>n===null||Number.isInteger(n)&&n>=lo&&n<=hi;
      const copy=v=>JSON.parse(JSON.stringify(v));
      const stamp=()=>fresh45(new Set(place().logs.flatMap(l=>list45(l).map(v=>v.id))));
      const distinct=a=>[...new Map(a.map(t=>[fold(t),t])).values()];
      const isPrep=p=>p&&typeof p.goal==="string"&&(!p.arrive||clockOK(p.arrive))&&natural(p.length,1,1440)&&words(p.kit)&&words(p.packed)&&words(p.want)&&p.packed.every(t=>p.kit.includes(t));
      function valid(p){
        if(p.prep45&&(!p.next||!isPrep(p.prep45))||p.usual45&&!words(p.usual45))return false;
        if(p.live45&&(!clockOK(p.live45.start)||!dateOK(p.live45.date)||p.live45.prep&&!isPrep(p.live45.prep)))return false;
        const ids=new Set();
        return p.logs.every(l=>{
          if(l.visits45==null)return true;
          if(!Array.isArray(l.visits45)||!l.visits45.length||l.visits45.length>24||l.prior45&&!natural(l.prior45.paid,0,1000000))return false;
          return l.visits45.every(x=>{
            if(!x||!/^[a-z0-9]+$/.test(x.id)||ids.has(x.id))return false;
            ids.add(x.id);
            return (!x.start||clockOK(x.start))&&(!x.finish||clockOK(x.finish))&&natural(x.paid,0,1000000)&&natural(x.wait,0,1440)
              &&congestion[x.level]&&again[x.return]&&words(x.used)&&words(x.missed)&&typeof x.note==="string"&&(!x.prep||isPrep(x.prep));
          });
        });
      }
      let currentId="",adding=false,needle="",indexMode=0,days=0,selectedEq="",prep=null,draft45=null,oldDate="",noteID="",mode="",allKit=false;
      const place=()=>d.rows.find(p=>p.id===currentId);
      const visits=p=>p.logs.flatMap(l=>list45(l).map(v=>({...v,date:l.date,span:stay(v.start,v.finish,v.night)})))
        .sort((a,b)=>b.date.localeCompare(a.date)||b.start.localeCompare(a.start)||b.id.localeCompare(a.id));
      const planned=p=>p.next&&p.prep45?p.prep45:null;
      const tallyKit=p=>p.kit.length?`持ち物 ${p.packed.length}/${p.kit.length}`:"持ち物なし";
      const defaults=p=>({kit:[...(p.usual45||stuff[p.k])],packed:[],goal:"",length:null,arrive:"",want:[]});
      const equip=p=>p.k===1?pool:gym;
      const back=(title="施設に戻る",k="place")=>act(k,title,"","muted");
      function show(v,title,content,foot=""){
        screen("book"+v,title,`<div class="v45">${content}</div>`,foot);
      }
      function write(p){
        if(!valid(p)){err("訪問データを確認できません。上書きしていません。");return false}
        return save({rows:d.rows.map(x=>x.id===p.id?p:x)});
      }
      function requireGood(p){
        if(!p||!valid(p)){err("訪問の保存形式が異なるため開けません。元のデータは残っています。");return false}
        return true;
      }
      function overview(){
        adding=false;currentId="";if(d.rows.length<=3){needle="";indexMode=0}
        const intro=d.rows.length?
         `<div class="row"><strong>${d.rows.length}件の候補から選ぶ</strong>${act("add","＋ 新しい施設","","j45tight")}</div>
         ${d.rows.length>3?form("query","施設を探す",needle,"search",'maxlength="80" placeholder="名前で絞り込む"'):""}
         <div id="v45filters"></div><div id="v45places" class="j45stack"></div>`:
         hero(`<small>ジム・プール・体育館</small><h3>次に行く場所を決めよう</h3><p>施設名だけで始められます。持ち物や利用時間を準備し、訪問後に使えた器具・混雑を残せます。</p>${act("add","＋ 施設名を入れる","","j45ready")}`);
        show("Board","訪問手帳",intro+`<p>候補ノートと連動。この端末のみ、引っ越し対象外です。施設の予約・位置情報の取得・通知は行いません。</p>`,back("候補ノートへ","board42"));
        if(d.rows.length)drawPlaces();
      }
      function drawPlaces(){
        const order=p=>p.live45?"0":p.next===now()?"1":p.next>now()?"2"+p.next:p.next?"3":p.logs.length?"4":"5";
        const a=d.rows.filter(p=>(!needle||fold(p.n).includes(fold(needle)))&&(!indexMode||[false,p.next||p.live45,p.logs.length][indexMode]))
          .sort((a,b)=>order(a).localeCompare(order(b)));
        fields("filters").innerHTML=d.rows.length>3?toggle("idx",["すべて","予定・訪問中","利用あり"],indexMode):"";
        fields("places").innerHTML=a.map(p=>{
          const last=p.logs[0], rec=planned(p), state=p.live45?"訪問中":p.next===now()?"今日":p.next?p.next<now()?"予定日経過":"予定あり":kinds[p.k];
          if(!valid(p))return `<p class="bad">${h(p.n)} ・ 記録形式を確認できません。上書きは行いません。</p>`;
          const hint=p.live45?`${brief(p.live45.date)} ${h(p.live45.start)}〜　退館を記録`:p.next?[brief(p.next),rec?.arrive,rec&&valid(p)?tallyKit(rec):""].filter(Boolean).join("　"):last?`前回 ${brief(last.date)}　利用 ${p.logs.length}日`:"予定を立てる・今すぐ記録";
          return act("place",`<span class="row"><strong>${h(p.n)}</strong>${yes(state,p.live45||p.next&&p.next<=now()?"pending":"muted")}</span><small>${h(hint)}　›</small>`,p.id,"j45strip");
        }).join("")||box("条件に合う施設がありません。"+act("reset","すべて表示","","j45wide"));
      }
      function quickVisit(v){
        return act("detail",`<span class="row"><strong>${brief(v.date)}　${v.start||"時刻なし"}</strong>${yes(v.level?congestion[v.level]:v.return?again[v.return]:"詳細へ",v.level===3?"pending":"")}</span>
        <small>${[v.span!=null?dur(v.span):"",v.wait!=null?"待ち"+v.wait+"分":"",v.paid!=null?money(v.paid):"支払い未記録",v.missed.length?"使えず "+v.missed.length+"件":""].filter(Boolean).join(" ・ ")}　›</small>`,v.id,"j45strip");
      }
      function startPlace(id=currentId,notice=""){
        const p=d.rows.find(x=>x.id===id);if(!requireGood(p))return;
        currentId=id;selectedEq="";days=0;adding=false;
        const vs=visits(p), plannedNow=planned(p), has=p.next, active=p.live45, simple=p.logs.some(l=>!list45(l).length||l.prior45);
        const title=active?`訪問中　${brief(active.date)} ${active.start}〜`:has?`${brief(has)} ${plannedNow?.arrive||""}${has<now()?" · 予定日経過":""}`:"次の訪問を準備";
        const sub=active?`${act("out","退館・記録へ","","j45ready")}<div class="tools small">${act("stop","訪問開始を取り消す")}</div>`:
          has?`${act("start","今ここに到着","","j45ready")}<div class="tools small">${act("plan","予定を編集")}${act("later","あとから記録")}</div>`:
          `${act("plan","日時と持ち物を決める","","j45ready")}<div class="pair small">${act("start","今ここに到着")}${act("later","あとから記録")}</div>`;
        const plan=active?active.prep:plannedNow;
        const due=plan&&has&&!active?`<p>${estimate(plan.arrive,plan.length,p)}</p>`:"";
        const inProgress=plan&&(plan.goal||plan.want.length)?`${plan.goal?`<p class="note45">${h(plan.goal)}</p>`:""}${plan.want.length?"<div>"+tags45(plan.want)+"</div>":""}`:"";
        const kit=plannedNow?.kit.length&&!active?box(`<div class="row"><h3>${tallyKit(plannedNow)}</h3>${act("kitLeft",allKit?"すべて表示":"残りだけ","","j45tight")}</div>
          <div class="j45bar"><div style="width:${Math.round(100*plannedNow.packed.length/plannedNow.kit.length)}%"></div></div>
          <div class="j45cards">${plannedNow.kit.map((s,i)=>{
            const done=plannedNow.packed.includes(s);
            return done&&allKit?"":act("pack",(done?"✓ ":"○ ")+h(s),i,"",`aria-pressed="${done}"`);
          }).join("")}</div>${plannedNow.packed.length===plannedNow.kit.length?'<p class="replace45">持ち物がそろいました</p>':"<p>タップして準備済み。チェックは自動保存。</p>"}`):"";
        const recent=vs.length?`<div class="row j45space"><h3>訪問記録 ${vs.length}回</h3>${act("insight","時間帯・再訪を検討","","j45tight")}</div>
          <div class="j45stack">${vs.slice(0,2).map(quickVisit).join("")}</div>
          ${vs.length>2?act("insight","すべての記録を見る","","j45wide"):""}`:"";
        show("Place","訪問手帳",`${notice?`<div role="status" class="well">${h(notice)}</div>`:""}${hero(`<small>${kinds[p.k]} ・ ${states[p.s]}</small><h3>${h(p.n)}</h3><strong class="day45">${title}</strong>${due}${inProgress}${sub}`)}
          ${kit}${recent}
          ${simple||p.note?box(`${simple?"<p>従来の日計は「利用日・日計」から確認できます。</p>":""}${p.note?`<p class="note45">候補メモ　${h(p.note)}</p>`:""}`):""}
          <p>入退館はこの端末の時計で手動記録。予約・位置情報・施設との連携はありません。</p>`,
          back("施設一覧","home")+act("daily","利用日・日計"));
      }
      function estimate(start,length,p){
        return [length!=null?`滞在 ${dur(length)}`:"",start&&length?`退館 ${atClock(mins(start)+length)}`:"",length&&p.min!=null?`往復込み ${dur(length+p.min)}`:""].filter(Boolean).join(" ・ ");
      }



      function numeric(key,title,max=1000000,min=0){
        const target=fields(key),s=value(key).normalize("NFKC");
        if(!s)return null;
        if(/^\d{1,9}$/.test(s)&&Number(s)>=min&&Number(s)<=max)return Number(s);
        target.closest("details")?.setAttribute("open","");target.focus();
        throw Error(`${title}は${min}〜${max.toLocaleString("ja-JP")}の整数で入力してください。`);
      }
      function timeValue(key){
        const s=value(key);
        if(!fields(key).validity.valid||s&&!clockOK(s)){fields(key).focus();throw Error("時刻を確認してください。")}
        return s;
      }
      function stampDay(key){
        const t=value(key);
        if(fields(key).validity.badInput||!dateOK(t)||t<"1900-01-01"||t>"9999-12-31"){
          fields(key).focus();throw Error("日付を確認してください。");
        }
        return t;
      }
      function ownTag(k,placeholder){
        return `<div class="pair"><input aria-label="${placeholder}" id="v45${k}Name" maxlength="28" placeholder="${placeholder}" autocomplete="off">${act("addName","追加",k,"add45")}</div>`;
      }
      const labels=a=>distinct(a).slice(0,24);
      const altEq=p=>[...d.req,...eqline(p)].filter(i=>i>=2&&i<=12).map(i=>["フィン可","パドル可"].includes(tags[i])?tags[i].replace("可",""):tags[i]);
      let recList=[],kitList=[],wishList=[];
      function planFrom(v=null){
        const p=place(), before=planned(p);
        if(v&&before&&!confirm("次の予定を作り直しますか？ 保存するまで今の予定は残ります。"))return;
        prep=copy(v?v.prep||defaults(p):before||defaults(p));
        if(v){
          prep.packed=[];
          prep.arrive=v.start||prep.arrive;
          prep.length=prep.length||v.span;
          prep.want=labels([...v.missed,...prep.want]);
        }
        kitList=labels([...prep.kit,...stuff[p.k],"小銭","鍵・南京錠","着替え"]);
        wishList=labels([...prep.want,...altEq(p),...equip(p)]);
        const next=v?isoOf(today()+7):p.next||now();
        show("Prep","訪問の準備",`<h3>${h(p.n)}</h3>
          ${v?`<p>${brief(v.date)}の訪問から作成。使えなかった器具を次回の候補に入れました。日時を確認してください。</p>`:""}
          ${box(`${form("next","行く日",next,"date",'min="'+now()+'"')}
          <div class="tools small">${act("when","今日",0)}${act("when","明日",1)}${act("when","1週間後",7)}</div>
          <div class="pair">${form("arrival","到着時刻",prep.arrive,"time")}${amount("length","滞在予定（分）",prep.length)}</div>
          <div class="tools small">${[30,60,90,120].map(n=>act("stay",n+"分",n)).join("")}</div>
          <p id="v45estimate" role="status"></p>`)}
          ${box(`<h3>持ち物を選ぶ</h3><p>選んだ物を出発前にチェックできます。選択は次回の初期リストになります。</p>
          <div id="v45kit" class="j45cards"></div>${ownTag("kit","持ち物を追加")}
          <div class="tools small">${act("kitDefault","標準に戻す")}${act("kitClear","持ち物なし")}</div>`)}
          ${box(`<h3>今回の目的</h3>${memo("goal","やりたい練習・混んでいたらどうするか",prep.goal,"例　ラックが埋まっていたらダンベル")}
          <p>使いたい器具や設備を選択。訪問後に使えたかを振り返れます。</p>
          <div id="v45wish" class="j45chips"></div>${ownTag("wish","器具・設備を追加")}`)}
          ${p.next?act("dropPlan","予定を取り消す","","bad j45wide"):""}
          <p>日付を変えると荷物のチェックだけがリセットされます。施設の予約は行いません。</p>`,back()+act("savePlan","予定を保存","","hot"));
        planItems();planHint();
      }
      function planItems(){
        for(const [id,a,selected] of [["kit",kitList,prep.kit],["wish",wishList,prep.want]]){
          fields(id).innerHTML=a.map((s,i)=>act(id,(selected.includes(s)?"✓ ":"＋ ")+h(s),i,"",`aria-pressed="${selected.includes(s)}"`)).join("");
        }
      }
      function planHint(){
        const s=value("arrival"), n=Number(value("length").normalize("NFKC"));
        fields("estimate").textContent=n>=1&&n<=1440&&Number.isInteger(n)?estimate(s,n,place()):"時刻と滞在時間から退館時刻を確認できます。";
      }
      function addName(k){
        const s=value(k+"Name"),a=k==="kit"?kitList:k==="wish"?wishList:recList;
        if(!s){fields(k+"Name").focus();return err("追加する名前を入力してください。")}
        const found=a.findIndex(x=>fold(x)===fold(s));
        if(found<0&&a.length>=24)return err("この欄は24項目までです。");
        if(found<0)a.push(s);
        const target=found<0?s:a[found];
        if(k==="actual"){
          if(!draft45.used.includes(target)&&!draft45.missed.includes(target))draft45.used.push(target);
          drawEquipment();
        }else{
          const set=k==="kit"?prep.kit:prep.want;
          if(!set.includes(target))set.push(target);
          planItems();
        }
        dirty=true;fields(k+"Name").value="";
        if(found>=0)err("同じ名前があるため、既存の項目を選びました。");
      }
      function savePlan(){
        const p=place(), next=stampDay("next");
        if(next<now())return err("予定日は今日以降を選んでください。過去の利用は「あとから記録」から。");
        if(value("kitName")||value("wishName"))return err("入力した名前の横で「追加」を押すか、欄を空にしてください。");
        const pack=copy(prep);
        pack.arrive=timeValue("arrival");pack.length=numeric("length","滞在予定",1440,1);
        pack.goal=value("goal");pack.packed=next===p.next?pack.packed.filter(t=>pack.kit.includes(t)):[];
        if(write({...p,next,prep45:pack,usual45:pack.kit})){
          allKit=false;startPlace(p.id,"予定を保存しました。持ち物はこの画面でチェックできます。");
        }
      }
      function packItem(i){
        const p=place(),packet=copy(p.prep45),item=packet.kit[i];
        if(!item)return;
        if(packet.packed.includes(item))packet.packed=packet.packed.filter(t=>t!==item);
        else packet.packed.push(item);
        const y=body.scrollTop;
        if(write({...p,prep45:packet})){startPlace();body.scrollTop=y}
      }
      function startVisit(){
        const p=place(),other=d.rows.find(x=>x.live45);
        if(other)return err("訪問中の施設があります。「"+other.n+"」で退館を記録するか、開始を取り消してください。");
        const live={date:now(),start:nowTime(),prep:p.next===now()?copy(planned(p)):null};
        if(write({...p,live45:live}))startPlace(p.id,"到着時刻を記録しました。閉じてもこの端末で続けられます。");
      }
      function prepFor(date){
        const p=place();
        if(mode==="edit")return draft45.prep;
        if(mode==="live")return date===p.live45.date?p.live45.prep:null;
        return date===p.next?planned(p):null;
      }
      function formVisit(kind,id=""){
        const p=place(), a=visits(p);
        const x=a.find(v=>v.id===id), live=p.live45;
        mode=kind;noteID=id;
        const date=x?.date||(kind==="live"?live.date:p.next&&p.next<now()?p.next:now());
        oldDate=date;
        const seed={id:stamp(),date,start:kind==="live"?live.start:"",finish:"",night:false,wait:null,paid:null,level:0,return:0,used:[],missed:[],note:""};
        draft45=copy(x||seed);
        const s=draft45;
        if(mode==="live"&&dayOf(now())-dayOf(date)<=1){
          s.finish=nowTime();s.night=now()>date;
        }
        const goal=prepFor(date);
        recList=labels([...s.used,...s.missed,...goal?.want||[],...equip(p),...altEq(p)]);
        const visitsBefore=a.find(z=>z.id!==id&&z.date<=date);
        const title=kind==="edit"?"訪問を編集":kind==="live"?"退館を記録":"訪問を記録";
        show("Record",title,`<h3>${h(p.n)}</h3>
          ${box(`${form("date","利用日（到着日）",date,"date",`max="${now()}" min="1900-01-01"`)}
          ${kind==="later"?`<div class="tools small">${act("useDay","今日",0)}${act("useDay","昨日",1)}</div>`:""}
          <div class="pair">${form("start","到着",s.start,"time")}${form("finish","退館",s.finish,"time")}</div>
          <div class="row"><label class="key45"><input type="checkbox" id="v45night" ${s.night?"checked":""}>翌日退館</label>${act("now","今の時刻で退館","","j45tight")}</div>
          <div class="pair">${amount("paid","今回の支払額（円）",s.paid,"無料なら 0")}${amount("wait","待ち時間計（分）",s.wait,"待ちなしは 0")}</div>
          <div class="tools small">${visitsBefore?.paid!=null?act("cost","前の支払 "+money(visitsBefore.paid),visitsBefore.paid):""}${act("noWait","待ちなし")}</div>
          <p id="v45span" class="vsdash45" role="status"></p><p id="v45same" class="muted45"></p>`)}
          ${box(`<h3>その時の混み具合</h3><div id="v45crowd">${toggle("density",congestion,s.level)}</div>
            <p id="v45target"></p>
            <h3>使ったもの・使えなかったもの</h3><p>タップで「✓ 使えた → × 使えず → 未記録」。施設の設備情報には反映しません。</p>
            <div class="j45cards" id="v45equipment"></div>${ownTag("actual","ほかに使ったもの")}`)}
          ${box(`<h3>次はどうする？</h3><div id="v45again">${toggle("again",again,s.return)}</div>
            ${memo("note","訪問メモ",s.note,"例　夕方はラック待ち。次は午前に試す")}
            <div id="v45consume"></div>`)}
            <p>実際に支払った額だけを入力。未確認の料金や時間は空欄で残せます。1日24回・1施設365日まで。</p>`,
          mode==="edit"?back("戻る","see"):back());
        el("Foot").insertAdjacentHTML("beforeend",act("saveStop",mode==="edit"?"変更を保存":"訪問を保存","","hot"));
        dateChanged();spanHint();
      }
      function dateChanged(){
        const p=place(), date=value("date"),l=p.logs.find(l=>l.date===date), goal=prepFor(date);
        fields("target").textContent=goal?[goal.goal,goal.want.length?"★ 使いたいもの　"+goal.want.join("・"):""].filter(Boolean).join(" ／ "):"";
        fields("same").textContent=l?(list45(l).length?`この日の訪問 ${list45(l).length}回。${noteID&&oldDate===date?"選択した1回を直します。":"別の訪問として追加します。"}`:"以前の日計を残し、今回分を加算します。すでに含めた支払額は重複入力しないでください。"):"";
        fields("consume").innerHTML=mode!=="edit"&&p.next&&date===p.next?'<label class="key45"><input id="v45clear" type="checkbox" checked>この日の予定を完了にする</label>':"";
        recList=labels([...draft45.used,...draft45.missed,...goal?.want||[],...recList]);
        drawEquipment();
      }
      function spanHint(){
        const a=value("start"),b=value("finish"),n=fields("night").checked,span=stay(a,b,n);
        const raw=value("wait").normalize("NFKC"), wait=/^\d+$/.test(raw)?+raw:null;
        const notes=span==null?"入退館を入れると滞在時間がわかります。":span<0||span>1440?"翌日退館と入力順を確認してください。":wait>span?"待ち時間が滞在時間を超えています。":
          [`滞在 ${dur(span)}`,wait!=null?"待ち以外 "+dur(span-wait):"",place().min!=null?"往復の目安込み "+dur(span+place().min):""].filter(Boolean).join(" ／ ");
        fields("span").textContent=notes;
      }
      function drawEquipment(){
        const want=prepFor(value("date"))?.want||[];
        fields("equipment").innerHTML=recList.map((t,i)=>{
          const status=draft45.used.includes(t)?1:draft45.missed.includes(t)?2:0;
          return act("equip",["○ ","✓ ","× "][status]+(want.includes(t)?"★ ":"")+h(t),i,["","j45on","j45miss"][status],`aria-label="${h(t)}　${["未記録","使えた","使えず"][status]}"`);
        }).join("");
      }



      function replaceDay(a,date,id,replacement){
        const day=a.find(l=>l.date===date);
        const list=list45(day).filter(x=>x.id!==id);
        if(replacement)list.push(replacement);
        const out=a.filter(l=>l.date!==date);
        if(list.length>24)throw Error("1日に保存できる訪問は24回までです。");
        const row=daily45(day,date,list);
        if(row){
          const sum=parts45(row).reduce((n,x)=>n+(x.paid??0),0);
          if(!fee(sum))throw Error("支払額の1日合計は100万円までです。");
          out.push(row);
        }
        if(out.length>365)throw Error("この施設の利用記録は365日までです。");
        return out.sort((a,b)=>b.date.localeCompare(a.date));
      }
      function saveStop(){
        const p=place(), date=stampDay("date"), start=timeValue("start"), finish=timeValue("finish"), night=fields("night").checked;
        if(date>now())return err("利用日には今日までの日付を指定してください。");
        if(night&&(!start||!finish))return err("翌日退館は到着と退館の両方を入力してください。");
        const span=stay(start,finish,night), endDay=dayOf(date)+(night?1:0);
        if(span!=null&&(span<0||span>1440))return err("滞在は24時間以内です。時刻の前後と「翌日退館」を確認してください。");
        if(date===now()&&start>nowTime()||finish&&(endDay>today()||endDay===today()&&finish>nowTime()))return err("未来の時刻は記録できません。時刻と利用日を確認してください。");
        const paid=numeric("paid","支払額"),wait=numeric("wait","待ち時間",1440);
        if(wait!=null&&span!=null&&wait>span)return err("待ち時間が滞在時間を超えています。");
        if(value("actualName"))return err("入力した器具名の横で「追加」を押すか、欄を空にしてください。");
        const {date:before,span:duration,...base}=draft45;
        const item={...base,start,finish,night,wait,paid,note:value("note"),prep:copy(prepFor(date)||null)};
        const onDay=p.logs.find(l=>l.date===date), fresh=mode!=="edit"||date!==oldDate;
        if(fresh&&onDay){
          const warning=list45(onDay).length?"同じ日の履歴に別の訪問として追加しますか？":"この日は以前の日計があります。以前の金額を残して今回分を加算します。重複していませんか？";
          if(!confirm(warning))return;
        }
        let logs=p.logs;
        if(mode==="edit"&&oldDate!==date)logs=replaceDay(logs,oldDate,item.id,null);
        logs=replaceDay(logs,date,item.id,item);
        const updated={...p,logs};
        if(mode==="live")delete updated.live45;
        if(mode!=="edit"&&fields("clear")?.checked&&date===p.next){
          updated.next="";delete updated.prep45;
        }
        if(write(updated))detail(item.id,"訪問を保存しました。");
      }
      function dailyDetail(p,index){
        if(!requireGood(p)||!p.logs[index])return;
        currentId=p.id;days=0;selectedEq="";
        const row=p.logs[index], these=visits(p).filter(v=>v.date===row.date);
        const paid=parts45(row).filter(x=>x.paid!=null), subtotal=paid.reduce((s,x)=>s+x.paid,0);
        const budget=row.paid==null?`${paid.length?money(subtotal)+" ＋ ":""}未入力分あり`:money(row.paid);
        show("Day","この日の明細",`${hero(`<small>${fmtDay(row.date)}　訪問 ${these.length}回</small>
          <h3>${h(p.n)}</h3><strong class="day45">日計　${budget}</strong>
          ${row.prior45?`<p>以前の日計　${row.prior45.paid==null?"金額未入力":money(row.prior45.paid)}を含みます。</p>`:""}`)}
          <p>到着日でまとめています。記録を開くとその1回だけ編集・削除できます。</p>
          <div class="j45stack">${these.map(quickVisit).join("")}</div>`,back("日計一覧","daily")+act("place","訪問手帳へ","","hot"));
      }
      function compareNote(v,prior){
        if(!prior)return `<p>前回との比較は、この施設の訪問を2回記録すると表示します。</p>`;
        const delta=(a,b,unit,show=n=>n.toLocaleString("ja-JP")+unit)=>{
          if(a==null||b==null)return "比較なし";
          const diff=a-b;
          return diff===0?"同じ":(diff>0?"＋":"−")+show(Math.abs(diff));
        };
        const changed=(list,from)=>list.filter(t=>from.some(x=>fold(t)===fold(x)));
        const freed=changed(v.used,prior.missed), blocked=changed(v.missed,prior.used);
        return box(`<div class="row"><h3>前回との差</h3><span class="muted45">${brief(prior.date)} ${prior.start}</span></div>
          <div class="j45record">
            ${line("滞在",delta(v.span,prior.span,"分"))}
            ${line("支払額",delta(v.paid,prior.paid,"円"))}
            ${line("待ち時間",delta(v.wait,prior.wait,"分"))}
            ${line("混み具合",v.level&&prior.level?congestion[prior.level]+" → "+congestion[v.level]:"比較なし")}
          </div>
          ${freed.length?`<p>今回使えた　${tags45(freed)}</p>`:""}${blocked.length?`<p>今回は使えず　${tags45(blocked,"pending")}</p>`:""}
          ${v.date===prior.date&&(!v.start||!prior.start)?"<p>同じ日の時刻未入力分は、時刻のある訪問の後に並べています。</p>":""}${act("detail","前回の記録を開く ›",prior.id,"j45wide j45tight")}`);
      }
      function planResult(v){
        const goal=v.prep;if(!goal)return "";
        const list=goal.want, matches=a=>list.filter(t=>a.some(x=>fold(t)===fold(x)));
        const have=matches(v.used),miss=matches(v.missed),unset=list.filter(t=>!have.includes(t)&&!miss.includes(t));
        const duration=goal.length!=null&&v.span!=null?v.span-goal.length:null;
        const diff=duration==null?"":duration===0?"滞在は予定どおり":"予定より"+Math.abs(duration)+"分"+(duration<0?"短い":"長い");
        return box(`<div class="row"><h3>予定の振り返り</h3>${list.length?yes(`希望 ${have.length}/${list.length} 達成`):""}</div>
          ${goal.goal?`<p class="note45">${h(goal.goal)}</p>`:""}
          ${goal.arrive||goal.length?`<p>${[goal.arrive?"予定 "+goal.arrive:"",goal.length?"滞在予定 "+dur(goal.length):"",diff].filter(Boolean).join(" ・ ")}</p>`:""}
          ${unset.length?`<p>未記録　${tags45(unset,"muted")}</p>`:""}`);
      }
      function detail(id,notice=""){
        const p=place(), a=visits(p), index=a.findIndex(x=>x.id===id), v=a[index];
        if(!v)return startPlace();
        noteID=id;
        const totals=v.span!=null&&p.min!=null?dur(v.span+p.min):"",charge=p.logs.find(l=>l.date===v.date);
        const todo=v.return===1?1:v.return===3?2:null;
        const day=parts45(charge).length>1?`<p>この日の合計　${charge.paid==null?"未入力分あり":money(charge.paid)}${charge.prior45?"（以前の日計を含む）":""}</p>`:"";
        show("Detail","訪問の振り返り",`${notice?`<p role="status" class="replace45">${h(notice)}</p>`:""}
          ${hero(`<small>${fmtDay(v.date)}　${range(v)}</small><h3>${h(p.n)}</h3>
          <div class="j45nums">${line("滞在",v.span==null?"未記録":dur(v.span))}${line("待ち",v.wait==null?"未記録":dur(v.wait))}${line("支払額",v.paid==null?"未記録":money(v.paid))}</div>
          <p>${[v.level?"混雑度　"+congestion[v.level]:"",v.span!=null&&v.wait!=null?"待ち以外 "+dur(v.span-v.wait):"",totals?"往復の目安込み "+totals:""].filter(Boolean).join(" ／ ")}</p>${day}`)}
          ${box(`<div class="row"><h3>${again[v.return]==="未定"?"訪問メモ":again[v.return]}</h3>${act("editStop","編集",id,"j45tight")}</div>
            ${v.used.length?`<p>使えた　${tags45(v.used)}</p>`:""}${v.missed.length?`<p>使えず　${tags45(v.missed,"pending")}</p>`:""}
            ${v.note?`<p class="note45">${h(v.note)}</p>`:""}
            ${todo!=null&&todo!==p.s?act("adopt","候補も「"+states[todo]+"」にする",todo,"j45tight j45wide"):""}`)}
          ${planResult(v)}
          ${compareNote(v,a[index+1])}
          <div class="pair">${act("insight","時間帯と履歴","","muted")}${act("deleteStop","この1回を削除",id,"bad")}</div>
          <p>設備や時間帯の評価はこのときの自分の記録です。混雑予測や施設の公式情報ではありません。</p>`,
          back()+act("repeat","次回を準備",id,"hot"));
      }
      function insight(){
        const p=place(), a=visits(p), all=distinct(a.flatMap(x=>[...x.used,...x.missed])).sort((a,b)=>a.localeCompare(b,"ja"));
        const filtered=a.filter(v=>{
          const weekend=[0,6].includes(weekday(v.date));
          return (!days||(days===2)===weekend)&&(!selectedEq||[...v.used,...v.missed].some(s=>fold(s)===fold(selectedEq)));
        });
        const average=(a,k)=>{const known=a.filter(v=>v[k]!=null);return known.length?`${Math.round(known.reduce((s,v)=>s+v[k],0)/known.length)}分（${known.length}回）`:"未記録"};
        const eqHit=v=>selectedEq&&v.used.some(s=>fold(s)===fold(selectedEq));
        const slots=areas.map((name,i)=>{
          const r=filtered.filter(v=>v.start&&slot(v.start)===i);
          if(!r.length)return "";
          const busy=r.filter(v=>v.level), heavy=busy.filter(v=>v.level===3);
          return `<div class="j45unit45"><div class="row"><b>${name}　${r.length}回</b><small>${periods[i]}</small></div>
           <p>待ち平均 ${average(r,"wait")}<br>${busy.length?`混雑 ${heavy.length}/${busy.length}回`:"混み具合は未記録"}${selectedEq?" ・ 使えた "+r.filter(eqHit).length+"/"+r.length+"回":""}</p>${act("repeat","直近の "+r[0].start+" で次回を準備",r[0].id,"j45tight")}</div>`;
        }).join("");
        const noTime=filtered.filter(v=>!v.start).length;
        const known=filtered.filter(v=>v.paid!=null), sum=known.reduce((s,x)=>s+x.paid,0);
        show("Insight","時間帯と履歴",`<h3>${h(p.n)}</h3>
          ${toggle("weekday",["全日","平日","土日"],days)}
          ${all.length?`<label>器具・設備で絞り込み<select id="v45machine"><option value="">指定なし</option>${all.map(t=>`<option value="${h(t)}" ${fold(t)===fold(selectedEq)?"selected":""}>${h(t)}</option>`).join("")}</select></label>`:""}
          ${filtered.length?`<div class="well">
            <strong>${filtered.length}回の記録${selectedEq?" ・ 使えた "+filtered.filter(eqHit).length+"回":""}</strong>
            <p>滞在平均 ${average(filtered,"span")}<br>支払い ${known.length?money(sum)+"（"+known.length+"回分）":"未記録"}${known.length<filtered.length?` ・ ${filtered.length-known.length}回未入力`:""}</p>
          </div>${box(`<h3>到着した時間帯ごと</h3>${slots}${noTime?`<p>到着時刻のない${noTime}回は時間帯集計に含めません。</p>`:""}`)}
          <p>記入した項目だけを集計。器具指定時は「使えた／使えず」を選んだ回だけ。平日は月〜金で、祝日は区別しません。以前の日計や月会費は含みません。</p>
          <div class="j45stack" id="v45history"></div>`:box("<p>この条件の訪問はありません。</p>")}`,
          back()+act("clearFilters","条件を解除"));
        if(filtered.length){
          let rendered=0;
          const add=()=>{
            fields("history").querySelector("[data-more45]")?.remove();
            const chunk=filtered.slice(rendered,rendered+20);rendered+=chunk.length;
            fields("history").insertAdjacentHTML("beforeend",chunk.map(quickVisit).join(""));
            if(rendered<filtered.length){
              fields("history").insertAdjacentHTML("beforeend",'<button type="button" data-more45>さらに表示</button>');
              fields("history").querySelector("[data-more45]").onclick=add;
            }
          };
          add();
        }
      }



      function input(e){
        if(!view.startsWith("book"))return false;
        const id=e.target.id;
        if(id==="v45query"){needle=value("query");drawPlaces();return true}
        if(id==="v45machine"){selectedEq=value("machine");insight();return true}
        dirty=true;
        if(view==="bookPrep")planHint();
        if(view==="bookRecord"){
          if(id==="v45date")dateChanged();
          spanHint();
        }
        return true;
      }
      function press(b){
        const k=b.dataset.go45,id=b.dataset.ref45,j=+id,p=place();
        if(k==="home"&&discard())overview();
        if(k==="board42"&&discard())list();
        if(k==="idx"){indexMode=j;drawPlaces()}
        if(k==="reset"){needle="";indexMode=0;overview()}
        if(k==="add"){adding=true;editor()}
        if(k==="place"&&discard()){allKit=false;startPlace(id||currentId)}
        if(k==="daily")logs(p);
        if(k==="plan")planFrom();
        if(k==="when"){fields("next").value=isoOf(today()+j);dirty=true}
        if(k==="stay"){fields("length").value=j;dirty=true;planHint()}
        if(k==="kit"||k==="wish"){
          const key=k==="kit"?"kit":"want",t=(k==="kit"?kitList:wishList)[j];
          const a=prep[key];prep[key]=a.includes(t)?a.filter(v=>t!==v):[...a,t];
          dirty=true;planItems();
        }
        if(k==="kitDefault"||k==="kitClear"){
          prep.kit=k==="kitDefault"?[...stuff[p.k]]:[];
          kitList=labels([...prep.kit,...kitList]);dirty=true;planItems();
        }
        if(k==="addName")addName(id);
        if(k==="savePlan")savePlan();
        if(k==="dropPlan"&&confirm("次回の予定と準備中のチェックを取り消しますか？ 利用履歴と持ち物の種類は残ります。")&&write(changePlan45(p,"")))startPlace();
        if(k==="pack")packItem(j);
        if(k==="kitLeft"){allKit=!allKit;startPlace()}
        if(k==="start")startVisit();
        if(k==="stop"&&confirm("今回の到着時刻を取り消しますか？ 訪問履歴や予定は残ります。")){
          const r={...p};delete r.live45;if(write(r))startPlace();
        }
        if(k==="out"&&p.live45)formVisit("live");
        if(k==="later")formVisit("later");
        if(k==="editStop")formVisit("edit",id);
        if(k==="cost"||k==="noWait"){fields(k==="cost"?"paid":"wait").value=k==="cost"?id:"0";dirty=true;spanHint()}
        if(k==="useDay"){
          fields("date").value=isoOf(today()-j);dateChanged();spanHint();dirty=true;
        }
        if(k==="now"){
          const t=value("date");
          if(!dateOK(t)||dayOf(t)<today()-1||t>now())return err("現在の時刻で退館できるのは今日か昨日の利用のみです。");
          fields("finish").value=nowTime();fields("night").checked=t!==now();spanHint();dirty=true;
        }
        if(k==="density"){draft45.level=j;fields("crowd").innerHTML=toggle(k,congestion,j);dirty=true}
        if(k==="again"){draft45.return=j;fields("again").innerHTML=toggle(k,again,j);dirty=true}
        if(k==="equip"){
          const t=recList[j],x=draft45;
          if(x.used.includes(t)){x.used=x.used.filter(v=>v!==t);x.missed.push(t)}
          else if(x.missed.includes(t))x.missed=x.missed.filter(v=>v!==t);
          else x.used.push(t);
          dirty=true;drawEquipment();
        }
        if(k==="saveStop")saveStop();
        if(k==="see"&&discard())detail(noteID);
        if(k==="detail")detail(id);
        if(k==="adopt"&&write({...p,s:j}))detail(noteID,"候補の状況を「"+states[j]+"」に変更しました。");
        if(k==="repeat")planFrom(visits(p).find(v=>v.id===id));
        if(k==="deleteStop"){
          const x=visits(p).find(v=>v.id===id);
          if(confirm(`${fmtDay(x.date)} ${x.start||""} の訪問1回とその支払額を削除しますか？ ほかの回や以前の日計は残ります。`)
            &&write({...p,logs:replaceDay(p.logs,x.date,id,null)}))startPlace(p.id,"選択した1回を削除しました。");
        }
        if(k==="insight")insight();
        if(k==="weekday"){days=j;insight()}
        if(k==="clearFilters"){days=0;selectedEq="";insight()}
      }
      return {overview,startPlace,press,input,dailyDetail,isAdding:()=>adding};
    }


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
          <div class="pair small">${btn("edit","設備・費用",p.id)}${btn("log","利用日・予定",p.id)}</div><div class="pair small">${btn("visit",p.live45?"訪問中 ・ 退館を記録":"訪問の準備・記録　›",p.id,"sel")}</div></div>`;
      }).join("")+(d.rows.length?`<p>金額は入力または収録情報による試算です。最新の利用条件は施設でご確認ください。この端末内のみ、引っ越し対象外です。</p>`:"");
      el("Foot").innerHTML=btn("new","＋ 手入力")+(selected.length?btn("unpick","解除"):"")+(d.rows.length?btn("compare",selected.length===2?"２件を比較":`比較 ${selected.length}/2`,"",selected.length===2?"hot":"muted"):"");
    }

    function conditions(){
      screen("cond","比較の条件",`<div class="box"><h3>１か月の通い方</h3><div class="pair">${select("Times","回数",Array.from({length:31},(_,i)=>i+1+"回"),d.times-1)}${select("Mode","料金プラン",modes,d.mode)}</div>${num("Budget","月の予算（円・任意）",d.budget)}
        <p>総額は利用料＋交通費などの実費×回数。入会月は月会費に初期費用を加算。未入力の実費を０円にはしません。</p></div>
        <div class="box"><h3>外せない条件</h3><p>選んだ項目がすべて揃う候補だけに絞れます。</p><div class="grid">${tags.map((t,i)=>`<button type="button" data-v42do="req" data-i="${i}" class="${d.req.includes(i)?"sel":""}" aria-pressed="${d.req.includes(i)}">${d.req.includes(i)?"✓ ":""}${t}</button>`).join("")}</div></div>`,btn("back","戻る")+btn("apply","条件を保存","","hot"));
    }
    function editor(p){
      edit=p||{id:newPlace45(),n:"",k:0,s:0,eq:[],logs:[]};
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
      const m=p.logs.filter(l=>l.date.startsWith(now().slice(0,7))), paid=m.flatMap(parts45).filter(l=>l.paid!=null), unknown=m.filter(l=>l.paid==null);
      screen("log","利用日・予定",`<div class="well"><h3>${h(p.n)}</h3><p>今月 ${m.length}日　支払額 ${paid.length?money(paid.reduce((s,x)=>s+x.paid,0)):"記録なし"} ${unknown.length?`（${unknown.length}日分に金額未入力）`:""}</p></div>
        <div class="box">${btn("visit","訪問手帳で準備と1回ごとの記録",p.id,"sel")}${inp("Next","次の予定（任意）",p.next,"date")}<div class="tools small">${btn("tom","明日")}${btn("week","１週間後")}${btn("none","予定なし")}</div>
        <p>日付を記録するだけです。予約や通知は行いません。</p></div>
        <div class="box"><h3>行った日の記録</h3><p>ここでは1日1件の日計を入力。訪問手帳の明細がある日は二重入力にご注意ください。予定だけなら利用日は空欄で保存。</p>
        ${inp("Date","利用日（任意）","","date",`max="${now()}"`)}${btn("today","今日利用した")}
        ${num("Paid","支払額（円）",null)}
        <p id="v42Hint" role="status"></p></div>
        ${p.logs.length?`<div class="box"><h3>利用履歴 ${p.logs.length}日</h3>${p.logs.map((l,i)=>`<div class="line"><b>${fmt(l.date)}</b>　${l.paid==null?"金額未入力":money(l.paid)}<div class="pair small">${list45(l).length?btn("day45","明細 "+list45(l).length+"回",i,"sel"):""}${!list45(l).length||l.prior45?btn("change",list45(l).length?"以前の日計":"金額を直す",i):""}${btn("remove","日ごと削除",i,"bad")}</div></div>`).join("")}</div>`:""}`,btn("back","戻る")+btn("saveLog","保存","","hot"));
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
      if(save({rows})){reset();if(book45.isAdding())book45.startPlace(row.id);else list()}
    }
    function onDate(){
      const found=edit.logs.find(l=>l.date===val("Date"));
      const detail=list45(found).length>0;
      el("Paid").disabled=detail&&!found.prior45;
      el("Paid").value=(detail?found.prior45?.paid:found?.paid)??"";
      el("Hint").textContent=detail?(found.prior45?"以前の日計だけを表示中。訪問手帳の支払額は別に加算します。":"この日の金額は訪問手帳の明細で直せます。"):found?"記録済みの日です。保存すると支払額が更新されます。":"";
    }
    function input(e){
      err("");
      if(book45.input(e))return;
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
      const b45=e.target.closest("[data-go45]");
      if(b45){err("");try{book45.press(b45)}catch(ex){err(ex.message)}return}
      const b=e.target.closest("[data-v42do]");if(!b)return;
      const k=b.dataset.v42do,id=b.dataset.i,i=+id;
      err("");
      try{
        if(k==="exit"){if(discard())close();return}
        const p=d.rows.find(x=>x.id===id);
        if(k==="back"){if(discard())book45.isAdding()?book45.overview():view==="cond"&&fromCompare?comparison():list()}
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
        if(k==="visit"&&discard())book45.startPlace(id);
        if(k==="day45"&&discard())book45.dailyDetail(edit,i);
        if(["tom","week","none"].includes(k)){dirty=true;el("Next").value=k==="none"?"":isoOf(today()+(k==="week"?7:1))}
        if(k==="today"||k==="change"){dirty=true;el("Date").value=k==="today"?now():edit.logs[i].date;onDate();el("Date").scrollIntoView({block:"center"})}
        if(k==="remove"&&discard()&&confirm(list45(edit.logs[i]).length?"この日の訪問手帳の明細・日計をすべて削除しますか？":"選択した日の利用記録を削除しますか？"))storeRow({...edit,logs:edit.logs.filter((_,j)=>j!==i)});
        if(k==="saveLog"){
          const next=val("Next"),date=val("Date"),paid=number("Paid");
          if(!el("Next").validity.valid||next&&!dateOK(next))return err("予定日を確認してください。");
          if(!el("Date").validity.valid||date&&(date>now()||!dateOK(date)))return err("利用日は今日までの日付を指定してください。");
          if(!date&&paid!=null)return err("支払額を記録する利用日を指定してください。");
          const logs=edit.logs.filter(l=>l.date!==date);
          if(date){
            if(logs.length>=365)return err("利用記録は365日までです。");
            const existing=edit.logs.find(l=>l.date===date), details=list45(existing);
            if(details.length&&!existing.prior45)return err("この日は訪問手帳から金額を直せます。予定だけ保存するときは利用日を空欄にしてください。");
            if(existing&&!confirm(details.length?"以前の日計を変更しますか？ 訪問手帳の支払額が別に加算されます。":"同じ日の支払額を更新しますか？"))return;
            const updated=details.length?daily45({...existing,prior45:{paid}},date,details):{...existing,date,paid};
            if(!fee(parts45(updated).reduce((n,x)=>n+(x.paid??0),0)))return err("支払額の1日合計は100万円までです。");
            logs.push(updated);logs.sort((a,b)=>b.date.localeCompare(a.date));
          }
          if(edit.prep45&&next!==edit.next&&!confirm(next?"予定日を変更して持ち物のチェックをリセットしますか？":"訪問手帳の次回予定とチェックも取り消しますか？"))return;
          storeRow({...changePlan45(edit,next),logs});
        }
      }catch(ex){err(ex.message)}
    };
    modal.showModal();
    if(!d){err("候補データを読み込めないため、上書きせずに停止しました。");return}
    if(first==="journal"){book45.overview();return}
    if(first==="new"){editor();return}
    if(first?.id){
      const p=d.rows.find(p=>p.src===first.id);
      if(p){editor(p);return}
      const ref=fav.get(first.id)||(VS.list||[]).find(x=>x.id===first.id)||catalog.get(first.id);
      if(ref){editor({id:newPlace45(),src:first.id,n:ref.n,k:ref.k==="pool"?1:ref.k==="pub"?2:0,s:0,eq:[],logs:[]});return}
    }
    list();

  }
  const sources=()=>read().data?.rows.map(x=>({n:x.n,ticket:x.eq[0]===2?null:x.ticket}))||[];
  return {open,entry,action,sources};
})();

// 自分で確認した時間と料金を使い、同じ空き時間に各施設へ往復する案を比べる。
window.visit56=(()=>{
 const key='mp-visit-window56-v1',fields=['out','back','before','after'],costs=['ticket','fare','rent'];
 const money=v=>v==null?'未確認':v.toLocaleString('ja-JP')+'円',dur=n=>n+'分';
 const valid=n=>Number.isInteger(n)&&n>=0;
 const hm=t=>typeof t==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t)?+t.slice(0,2)*60+Number(t.slice(3)):null;
 const clock=t=>!valid(t)?'—':(t>=1440?'翌日 ':'')+String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
 const dayOK=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&dayOf(s)>=18000&&dayOf(s)<=40000&&isoOf(dayOf(s))===s;
 const num=(n,max)=>n===null||valid(n)&&n<=max;
 const windowOK=w=>w&&dayOK(w.date)&&hm(w.start)!=null&&hm(w.end)!=null&&typeof w.next==='boolean'&&
   hm(w.end)+1440*Number(w.next)>hm(w.start)&&hm(w.end)+1440*Number(w.next)-hm(w.start)<=1440&&
   num(w.budget,1000000)&&valid(w.target)&&w.target>0&&w.target<=1440;
 const hours=p=>{
  if(p.mode!=='custom')return null;
  const a=hm(p.open),z=hm(p.close),last=hm(p.last);
  if(a==null||z==null||z===a)return false;
  const base=p.tomorrow?1440:0,start=base+a,end=base+z+(z<a?1440:0);
  const limit=p.unlimited?end:last==null?null:base+last+(last<a?1440:0);
  if(limit!==null&&(limit<start||limit>end))return false;
  return {start,end,limit}
 };
 const rowOK=p=>p&&typeof p.n==='string'&&p.n.trim()&&p.n.length<=60&&fields.every(k=>num(p[k],1440))&&costs.every(k=>num(p[k],1000000))&&
   ['unknown','full','custom','no'].includes(p.mode)&&['open','close','last'].every(k=>p[k]===''||hm(p[k])!==null)&&
   typeof p.unlimited==='boolean'&&typeof p.tomorrow==='boolean'&&hours(p)!==false;
 function read(){
  try{
   const raw=localStorage.getItem(key);
   if(raw===null)return {raw};
   const a=JSON.parse(raw);
   if(a?.v===1&&windowOK(a.w)&&Array.isArray(a.rows)&&a.rows.length<=4&&a.rows.every(rowOK))return {raw,a};
  }catch{}
  return {bad:true}
 }
 function calc(w,p){
  const start=hm(w.start),end=hm(w.end)+(w.next?1440:0),h=hours(p);
  const miss=costs.filter(k=>p[k]==null),sum=costs.reduce((n,k)=>n+(p[k]??0),0);
  const a={p,miss,sum,cost:miss.length?null:sum,min:null,confirmed:false,fit:false};
  if(p.mode==='no')return {...a,msg:'この日は利用不可'};
  if(fields.some(k=>p[k]==null))return {...a,msg:'移動・準備時間が未確認'};
  const arrival=start+p.out,enter=Math.max(arrival,h?.start??start);
  const departure=Math.min(end-p.back,h?.end??end);
  if(h&&enter>h.end)return {...a,msg:'到着時には利用時間外'};
  if(h?.limit!=null&&enter>h.limit)return {...a,msg:'最終入館を'+dur(enter-h.limit)+'過ぎます'};
  const begin=enter+p.before,finish=departure-p.after,min=finish-begin;
  const confirmed=p.mode==='full'||p.mode==='custom'&&h.limit!==null;
  if(min<0)return {...a,msg:'移動・待ち・準備だけで'+dur(-min)+'不足'};
  const latest=Math.min(departure-p.after-w.target-p.before,h?.limit??Infinity)-p.out;
  return {...a,min,arrival,enter,begin,finish,departure,latest,confirmed,fit:confirmed&&min>=w.target,
   msg:!confirmed?(h?'最終入館が未確認':'利用時間が未確認'):min<w.target?'希望まであと'+dur(w.target-min):'希望時間を確保できる計算'}
 }
 const b=(k,t,c='',off=false)=>'<button type="button" data-trip56="'+k+'" class="'+c+'" '+(off?'disabled':'')+'>'+t+'</button>';
 const field=(k,t,v,kind='num',hint='未確認')=>'<label>'+t+'<input autocomplete="off" id="v56'+k+'" '+(kind==='num'?'type="text" inputmode="numeric" maxlength="8" placeholder="'+hint+'"':kind==='text'?'type="text" maxlength="60"':'type="'+kind+'"')+' value="'+esc(String(v??''))+'"></label>';
 const box=(k,t,v)=>'<label class="check56"><input type="checkbox" id="v56'+k+'" '+(v?'checked':'')+'>'+t+'</label>';
 const pair=(a,b)=>'<div class="pair56">'+a+b+'</div>';
 const line=(a,b)=>'<div class="line56"><span>'+a+'</span><b>'+b+'</b></div>';
 const blank=(n='')=>({n,mode:'unknown',open:'',last:'',close:'',tomorrow:false,unlimited:false,out:null,back:null,before:null,after:null,ticket:null,fare:null,rent:null});
 function catalog(){
  const fav=vsGet(),prices=new Map(vsAll().map(x=>[x.id,x])),list=[],seen=new Set();
  const add=(x,where)=>{
   if(!x?.n||seen.has(x.id))return;
   seen.add(x.id);
   const own=fav.find(y=>y.id===x.id)?.ownYen,rec=prices.get(x.id);
   list.push({id:x.id,n:String(x.n).slice(0,60),where,ref:own??rec?.yen,label:own!=null?'お気に入りの入力額':rec?.c==='f'?'収録の概算':'収録金額'})
  };
  fav.forEach(x=>add(x,'お気に入り'));
  for(const x of [...(VS.list||[]),...(VS.far||[])])add(x,'検索結果');
  for(const x of vs42.sources())list.push({n:x.n,ref:x.ticket,label:'候補ノート入力額',where:'候補ノート'});
  return list
 }
 function open(id){
  if(document.querySelector('dialog[open]'))return;
  const dlg=localPane35('visit56','空き時間で施設を比べる');if(!dlg)return;
  const {root,el,close}=dlg,q=k=>dlg.q('v56'+k),value=k=>q(k).value.trim();
  const refs=catalog(),first=id?refs.find(p=>p.id===id):null;
  let saved=read(),w=saved.a?.w||null,rows=saved.a?.rows||[],idx=-1,source=null,sort='time',stage='',edited=false,dirty=false,proposed=first;
  const errors='<div id="v56Status" class="notice35" role="status"></div>';
  const say=t=>{q('Status').textContent=t;if(t)q('Status').scrollIntoView({block:'nearest'})};
  const show=(k,h)=>{stage=k;edited=false;root.innerHTML=h;el.scrollTop=0};
  const leave=()=>!(edited||dirty)||confirm('保存していない時間と施設の変更を破棄しますか？');
  const cancel=()=>!edited||confirm('この画面で入力中の変更を取り消しますか？');
  el.querySelector('[data-close35]').onclick=()=>{if(leave())close()};
  el.oncancel=e=>{if(!leave())e.preventDefault()};
  const take=(k,label,max=1440)=>{
   const s=value(k).normalize('NFKC');if(!s)return null;
   if(!/^\d+$/.test(s)||!num(+s,max)){q(k).focus();throw Error(label+'は0〜'+max.toLocaleString('ja-JP')+'の整数で入力します。')}
   return +s
  };
  function setup(){
   const z=w||{date:isoOf(today()),start:'',end:'',target:null,budget:null,next:false};
   show('setup','<div class="hero56"><small>同じ出発地へ戻る日帰りの比較</small><b>移動と着替えを引くと何分？</b><small>ジムやプールを4件まで比較できます。</small></div>'+
    (proposed?'<strong>'+esc(proposed.n)+' の予定を入力</strong>':'')+
    field('date','出発日',z.date,'date')+pair(field('start','出発できる時刻',z.start,'time'),field('end','戻る期限',z.end,'time'))+
    box('next','戻るのは翌日（24時間以内）',z.next)+
    pair(field('target','希望の練習時間（分）',z.target,'num','必須'),field('budget','今回の予算（円）',z.budget,'num','任意'))+
    errors+(w?pair(b('cancel','戻る'),b('window','条件を反映','primary35')):b('window','施設を選ぶ','primary35'))+
    '<small>この比較では営業時間・料金や位置情報を取得しません。確認した数値を入力し、試算として利用してください。保存するまではこの画面だけに残ります。</small>');
   q('date').min=isoOf(18000);q('date').max=isoOf(40000)
  }
  function apply(){
   const z={date:value('date'),start:value('start'),end:value('end'),target:take('target','希望時間'),next:q('next').checked,budget:take('budget','予算',1000000)};
   if(!dayOK(z.date)||hm(z.start)===null||hm(z.end)===null)return say('日付と出発・戻りの時刻を確認してください。');
   if(!z.target)return say('希望時間は1分以上で入力してください。');
   if(!windowOK(z))return say('戻る期限は出発より後の24時間以内です。翌日の場合はチェックしてください。');
   if(w&&rows.length&&(w.date!==z.date||w.start!==z.start||w.end!==z.end||w.next!==z.next)){
    if(!confirm('予定日時を変えるので、各施設の利用可能時間を未確認に戻します。移動時間と入力額は引き継ぎますか？'))return;
    rows=rows.map(p=>({...p,mode:'unknown',open:'',last:'',close:'',tomorrow:false,unlimited:false}))
   }
   w=z;dirty=true;
   if(!rows.length||proposed&&rows.length<4){editor(-1,proposed);proposed=null}
   else dashboard()
  }
  function caption(){
   return '<div class="hero56"><small>'+esc(w.date)+' ・ '+(w.date<isoOf(today())?'過去の日付 ・ ':'')+'希望 '+dur(w.target)+'</small><b>'+w.start+' → '+(w.next?'翌日 ':'')+w.end+'</b><small>空き '+dur(hm(w.end)-hm(w.start)+(w.next?1440:0))+' ／ 予算 '+(w.budget==null?'指定なし':money(w.budget))+'</small></div>'
  }
  function editor(i,ref=null,copy=false){
   idx=copy?-1:i;
   const p=i<0?blank(ref?.n):rows[i];
   source=ref;
   const pick=!ref&&i<0&&refs.length?'<label>施設名を取り込む<select id="v56pick"><option value="">手入力</option>'+refs.map((x,j)=>'<option value="'+j+'">'+esc(x.where+' ・ '+x.n)+'</option>').join('')+'</select></label>':'';
   show('edit',caption()+pick+field('name','施設名・案の名前',p.n,'text')+
    '<div class="box56"><b>移動と準備（分）</b>'+pair(field('out','行き',p.out),field('back','帰り',p.back))+b('same','行きと同じ時間を帰りに入力')+
    pair(field('before','受付・着替え',p.before),field('after','シャワー・退館',p.after))+'<small>かからない時間は0を入力してください。</small></div>'+
    '<div class="box56"><label>この日のビジター利用<select id="v56mode">'+[['unknown','未確認'],['full','予定時間内は利用できる'],['custom','利用時間を指定'],['no','利用できない']].map(([v,n])=>'<option value="'+v+'" '+(v===p.mode?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
    '<div id="v56hours" class="stack56">'+pair(field('open','入館開始',p.open,'time'),field('close','退館期限',p.close,'time'))+
    '<small>退館が開始より早い時刻なら、翌日退館として計算します。</small>'+
    (w.next?box('tomorrow','入館開始が出発日の翌日',p.tomorrow):'')+
    field('last','最終入館（空欄は未確認）',p.last,'time')+box('unlimited','最終入館の制限がないことを確認した',p.unlimited)+'</div></div>'+
    '<div class="box56"><b>1回分の支払い（円）</b><div id="v56reference"></div>'+
    field('ticket','都度利用料',p.ticket)+pair(field('fare','往復の交通費',p.fare),field('rent','貸出・その他',p.rent))+
    '<small>0円と未確認は区別します。無料や不要な場合のみ0を入れてください。</small></div>'+
    errors+pair(b('cancel','戻る'),b('add',idx<0?'比較に入れる':'変更を反映','primary35')));
   if(copy)say('移動手段などを変更し、違う案の名前を付けてください。');
   toggle();reference()
  }
  function toggle(){q('hours').hidden=value('mode')!=='custom';q('last').disabled=q('unlimited').checked}
  function reference(){
   q('reference').innerHTML=source?(num(source.ref,1000000)&&source.ref!=null?
    '<small>'+esc(source.label)+'　'+money(source.ref)+'。最新料金を確認してください。</small>'+b('ref','金額を確認して入力欄に写す'):'<small>この施設の金額は未確認です。</small>'):''
  }
  function add(){
   const p=blank(value('name'));if(!p.n)return say('施設名を入力してください。');
   if(rows.some((x,i)=>i!==idx&&x.n===p.n))return say('同じ名前の案があります。施設名の後ろに移動手段などを追加してください。');
   for(const k of fields)p[k]=take(k,'所要時間');
   for(const k of costs)p[k]=take(k,'支払い',1000000);
   p.mode=value('mode');
   if(p.mode==='custom'){
    p.open=value('open');p.close=value('close');p.tomorrow=q('tomorrow')?.checked||false;
    p.unlimited=q('unlimited').checked;p.last=p.unlimited?'':value('last');
    if(!hours(p))return say('利用開始・退館期限と、その間にある最終入館時刻を確認してください。')
   }
   if(!rowOK(p))return say('入力内容を確認してください。');
   if(idx<0){if(rows.length>=4)return say('4件までです。');rows.push(p)}else rows[idx]=p;
   dirty=true;dashboard()
  }
  function card(a){
   const {p,i,cost,min,confirmed,fit}=a;
   const budget=cost==null?'金額が未確認':w.budget==null?'1回分の総額':cost<=w.budget?'予算の残り '+money(w.budget-cost):'予算を '+money(cost-w.budget)+'超過';
   const short=a.miss.map(k=>({ticket:'利用料',fare:'往復交通費',rent:'貸出など'})[k]).join('・');
   const timeline=min==null?'':line('出発 → 到着',w.start+' → '+clock(a.arrival))+
    line('入館'+(a.enter>a.arrival?'（待ち '+dur(a.enter-a.arrival)+'）':''),clock(a.enter))+
    line('練習できる枠',clock(a.begin)+' 〜 '+clock(a.finish))+
    line('退館 → 戻り',clock(a.departure)+' → '+clock(a.departure+p.back))+
    (fit?line('希望時間だけ練習して戻る場合',clock(a.begin+w.target+p.after+p.back)):'');
   return '<section class="box56" data-trip-index="'+i+'"><div class="line56"><b>'+esc(p.n)+'</b>'+b('edit:'+i,'編集')+'</div>'+
    '<div class="values56"><span>練習枠'+(min!==null&&!confirmed?'（仮の上限）':'')+'<strong>'+(min==null?'—':dur(min))+'</strong></span>'+
    '<span>総額の目安<strong>'+money(cost)+'</strong></span></div>'+
    '<div class="badges56"><span class="'+(fit?'yes56':'')+'">'+a.msg+'</span><span class="'+(cost!==null&&(w.budget==null||w.budget>=cost)?'yes56':'')+'">'+budget+'</span></div>'+
    (fit?line('希望時間に間に合う最終出発',clock(a.latest)):'')+
    (short?'<small>'+short+'が未確認。'+(a.miss.length===costs.length?'':'入力済み '+money(a.sum))+'</small>':'')+
    '<details><summary>時刻・費用の内訳と変更</summary>'+timeline+
    line('都度利用料',money(p.ticket))+line('往復交通費',money(p.fare))+line('貸出・その他',money(p.rent))+
    pair(b('copy:'+i,'別の案に複製','',rows.length>=4),b('remove:'+i,'案を外す'))+'</details></section>'
  }
  function gaps(){
   if(!q('gap'))return;
   const i=+value('base'),ref=calc(w,rows[i]);
   q('gap').innerHTML=rows.map((p,j)=>{
    if(i===j)return '';
    const a=calc(w,p),dt=a.min-ref.min,dc=a.cost-ref.cost;
    const when=a.confirmed&&ref.confirmed?(dt?dur(Math.abs(dt))+(dt>0?'長い':'短い'):'同じ時間'):'時間の比較なし';
    const fee=a.cost!==null&&ref.cost!==null?(dc?money(Math.abs(dc))+(dc>0?'高い':'安い'):'同じ総額'):'金額の比較なし';
    return line(esc(p.n),when+' ／ '+fee)
   }).join('')
  }
  function dashboard(){
   const all=rows.map((p,i)=>({...calc(w,p),i})),ready=all.filter(x=>x.fit&&x.cost!==null&&(w.budget==null||x.cost<=w.budget));
   const rank=a=>sort==='time'?(a.confirmed?-a.min:Infinity):(a.cost??Infinity);
   all.sort((a,b)=>rank(a)-rank(b)||a.i-b.i);
   show('main',caption()+pair(b('setup','日時・予算を変更'),b('new','＋ 施設を追加','primary35',rows.length>=4))+
     (rows.length?'<div class="line56"><b>条件内 '+ready.length+' / '+rows.length+'件</b><select id="v56sort" aria-label="並べ替え"><option value="time">練習が長い順</option><option value="cost" '+(sort==='cost'?'selected':'')+'>総額が安い順</option></select></div><small>利用時間と費用がそろい、希望時間と予算を満たす案を数えます。未確認の項目はその並べ替えで最後に表示します。</small>':'<small>施設を追加してください。</small>')+
     errors+all.map(card).join('')+
     (rows.length>=2?'<details class="box56"><summary>基準の施設を選んで差を見る</summary><label>この案と比べて<select id="v56base">'+rows.map((p,i)=>'<option value="'+i+'">'+esc(p.n)+'</option>').join('')+'</select></label><div id="v56gap"></div><small>時間と金額はそれぞれ、両方の案で計算できた場合だけ比較します。仮の上限は含めません。</small></details>':'')+
     '<small>入力による試算です。当日の利用条件と料金を施設に確認してください。1件の比較表をこのブラウザだけに保存します。候補ノート・引き継ぎとは別です。</small>'+
     (saved.bad?'<small>保存済みの表を読み取れません。上書きを停止しています。</small>':'')+
     '<div class="dock56">'+b('save',dirty?'比較表を保存':'保存済み','primary35',saved.bad||!dirty)+'</div>'+
     (saved.a?b('erase','保存した比較表を消去'):''));gaps()
  }
  function save(erase){
   if(erase&&!confirm('この比較表と編集中の変更を消去しますか？ 候補ノートやお気に入りには影響しません。'))return;
   const old=read();
   if(saved.bad||old.bad||old.raw!==saved.raw)return say('別画面で変更されたか、保存内容を読めません。上書きせずに止めました。開き直してください。');
   const data={v:1,w,rows};
   const fail=()=>say('比較表を保存・消去できません。端末の空きや設定をご確認ください。');
   try{
    if(erase)localStorage.removeItem(key);
    else if(!windowOK(w)||!rows.every(rowOK)||!keep(key,data))return fail();
    const out=read();
    if(out.bad||out.raw!==(erase?null:JSON.stringify(data)))return fail();
    saved=out;dirty=false;
    if(erase){rows=[];w=null;proposed=null;setup();say('保存した比較表を消去しました。')}
    else {dashboard();say('このブラウザに比較表を保存しました。')}
   }catch{fail()}
  }
  root.oninput=e=>{
   if(stage!=='main'&&e.target!==q('pick'))edited=true;
   if(stage==='edit'&&e.target===q('name')&&source&&value('name')!==source.n){
    if(q('pick'))q('pick').value='';
    source=null;reference()
   }
  };
  root.onchange=e=>{
   const t=e.target;
   if(t===q('sort')){sort=value('sort');dashboard();return}
   if(t===q('base')){gaps();return}
   if(t!==q('pick'))edited=true;
   if(t===q('mode')||t===q('unlimited'))toggle();
   if(t===q('pick')){
    const ref=value('pick')!==''?refs[+value('pick')]:null;
    if(edited&&!confirm('施設の入力をリセットして選び直しますか？')){t.value=source?String(refs.indexOf(source)):'';return}
    editor(-1);source=ref;q('pick').value=ref?String(refs.indexOf(ref)):'';q('name').value=ref?.n||'';edited=true;reference()
   }
  };
  root.onclick=e=>{
   const cmd=e.target.closest('[data-trip56]')?.dataset.trip56;if(!cmd)return;
   const [k,j]=cmd.split(':'),i=+j;
   try{
    if(k==='window')apply();
    if(k==='setup')setup();
    if(k==='new'&&rows.length<4)editor(-1);
    if(k==='same'){q('back').value=value('out');edited=true}
    if(k==='ref'&&source?.ref!=null){q('ticket').value=source.ref;edited=true}
    if(k==='cancel'&&cancel())dashboard();
    if(k==='add')add();
    if(k==='edit')editor(i);
    if(k==='copy'&&rows.length<4)editor(i,null,true);
    if(k==='remove'&&confirm('この案を比較から外しますか？')){rows.splice(i,1);dirty=true;dashboard()}
    if(k==='save'||k==='erase')save(k==='erase')
   }catch(x){say(x.message||'入力内容を確認してください。')}
  };
  if(!w)setup();
  else if(first&&rows.length<4){editor(-1,first);proposed=null}
  else{dashboard();if(first)say('比較は4件までです。いずれかの案を外してから追加してください。')}
 }
 document.addEventListener('click',e=>{
  const t=e.target.closest('#v56Start,[data-v56src]');if(t)open(t.dataset.v56src)
 });
 return {open}
})();
