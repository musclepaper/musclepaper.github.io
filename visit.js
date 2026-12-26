// 近くのジム・プール（#visit）。帰省先や旅行先で、ビジター（1回だけ）で行けそうな所をさがす
// 会員でなくても入れる店は visitdata.js（通信なしで出る）。ほかの場所は OpenStreetMap（Overpass API）、住所と地図は国土地理院。どちらも無料・登録なし。押したときだけ問い合わせる
// 保存名 muscle-paper-places：[{id, n:名前, y, x, k:種類, w:ホームページ, p:値段などのメモ}]（この端末だけ）。押したときの動きは data-vs

const VSK = "muscle-paper-places", VSKIND = { all:["全候補","#344354"], ok: ["1回だけOKのジム", "#1750c4"], pool: ["プール", "#1c7fb8"], gym: ["ほかのジム", "#c4501f"], pub: ["体育館など", "#4a7a2c"] };
const VS = { q: "", f: "all", s: "near", ch: "", r: 5, at: null, list: null, busy: "", msg: "", cand: [], sel: "", z: 0, seen: 12 };
const vsGet = () => { const o = load(VSK, []); return (Array.isArray(o) ? o : []).filter(p => p && typeof p.id === "string" && p.id.length < 30 && p.n && Number.isFinite(p.y) && Number.isFinite(p.x)).map(p => ({ id: p.id, n: String(p.n).slice(0, 60), y: p.y, x: p.x, k: VSKIND[p.k] ? p.k : "gym", w: /^https?:\/\//.test(p.w) ? String(p.w).slice(0, 300) : "", p: String(p.p || "").slice(0, 120) })).slice(-60); };
const vsKeep = a => keep(VSK, a);
function addPlaces(r) { if (!Array.isArray(r)) return 0; const old = vsGet(), ids = new Set(old.map(p => p.id)), add = r.filter(p => p && !ids.has(p.id)); if (!add.length) return 0; vsKeep([...old, ...add]); const n = vsGet().length - old.length; vsKeep(vsGet()); return n; }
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
const VSNG = /chocozap|チョコザップ|ちょこざっぷ|カーブス|curves/i; // 会員でないと入れないチェーンは出さない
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
  VS.at = at; VS.cand = []; VS.sel = ""; VS.z = 0; VS.seen = 12; VS.f = "all"; VS.s = "near"; VS.ch = ""; VS.busy = "ほかのジムやプールもさがしています"; VS.msg = "";
  const shop = vsAll().map(p => ({ ...p, km: vsKm(at, p) })).sort((a, b) => a.km - b.km), ok = shop.filter(p => p.km <= VS.r); const extra=placesExtra(at); VS.list = [...ok,...extra].sort((a,b)=>a.km-b.km); VS.far = ok.length ? [] : shop.slice(0, 5); vsDraw(); if ($("vsRes")) $("vsRes").scrollIntoView({ block: "start" });
  const w = `(around:${VS.r * 1000},${at.y.toFixed(4)},${at.x.toFixed(4)})`, q = `[out:json][timeout:20];(nwr[leisure=fitness_centre][name]${w};nwr[leisure=sports_centre][name]${w};nwr[leisure=swimming_pool][name]${w};nwr[sport~"fitness|weightlifting|bodybuilding|powerlifting"][name]${w};nwr[name~"フィットネス|ジム|GYM|Gym|トレーニングセンター"]${w};);out center tags 300;`;
  try {
    const j = await vsJson("https://overpass-api.de/api/interpreter", "data=" + encodeURIComponent(q)), seen = new Set();
    VS.list = [...ok,...extra, ...(j.elements || []).map(e => { const t = e.tags || {}, y = e.lat || e.center && e.center.lat, x = e.lon || e.center && e.center.lon, k = vsKindOf(t); if (!k || !y) return null; const s = u => /^https?:\/\//.test(u || "") ? u : ""; return { id: e.type[0] + e.id, n: String(t["name:ja"] || t.name).slice(0, 60), y, x, k, km: vsKm(at, { y, x }), w: s(t.website || t["contact:website"] || t.url), ig: s(t["contact:instagram"]), h: String(t.opening_hours || "").slice(0, 80), fee: String(t.charge || "").slice(0, 60), a: [t["addr:city"], t["addr:quarter"] || t["addr:suburb"]].filter(Boolean).join("") }; }).filter(p => p && !extra.some(o=>vsKm(o,p)<.4&&placeName(o.n)===placeName(p.n)) && !ok.some(o => VSCH[o.c][4].test(p.n) && vsKm(o, p) < .5) && !seen.has(p.n + Math.round(p.km * 5)) && seen.add(p.n + Math.round(p.km * 5)))].sort((a,b)=>a.km-b.km);
  } catch (e) { VS.msg = "ほかのジムやプールは、今は地図のデータにつながりませんでした。少し待ってから、もう一度押してください。"; }
  VS.busy = "";  vsDraw();
}
async function vsPlace(q) {
  const direct=placeMatch(q);
  if(direct)return vsFind({...direct,n:direct.n+" 付近"});
  if(/^(北海道)?小樽市?$/.test(q.replace(/\s/g,"")))return vsFind({n:"小樽市（中心部）",y:43.1907,x:140.9946});

  VS.busy = `「${q}」の場所を調べています`; VS.msg = ""; VS.list = null; VS.cand = []; vsDraw();
  try {
    const g = async t => (await vsJson("https://msearch.gsi.go.jp/address-search/AddressSearch?q=" + encodeURIComponent(t))).map(x => ({ n: x.properties.title, x: x.geometry.coordinates[0], y: x.geometry.coordinates[1] })).filter(p => within(p.y, 20, 46) && within(p.x, 122, 154));
    let xs = await g(q); if (!xs.length && /駅$/.test(q)) xs = await g(q.slice(0, -1)); const bare = q.replace(/駅$/, "");
    const esc_ = bare.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), city = new RegExp(`^.{2,3}[都道府県](.{1,6}[市郡])?${esc_}[市区町村]?$`), rank = p => !/駅$/.test(q) && city.test(p.n) || p.n === q && /[市区町村駅]$/.test(q) ? 0 : p.n === bare || p.n.endsWith(bare + "駅") ? 1 : new RegExp(`${esc_}[市区町村]$`).test(p.n) ? 2 : p.n.includes(bare) ? 3 : 9; xs = [...new Map(xs.map(p => [p.n, p])).values()].map((p, i) => [p, rank(p), p.n.length, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3]).map(a => a[0]);
    VS.busy = ""; if (!xs.length) { VS.msg = `「${esc(q)}」が見つかりませんでした。市や区の名前で入れてみてください。`; vsDraw(); return; }
    if (xs.length === 1 || xs.filter(p => rank(p) === 0).length === 1) { vsFind(xs[0]); return; } VS.cand = xs.slice(0, 8); vsDraw();
  } catch (e) { VS.busy = ""; VS.msg = "今は住所のデータにつながりませんでした。少し待ってから、もう一度押してください。"; vsDraw(); }
}
const vsShown = () => { const a = (VS.list || []).filter(p => (VS.f === "all" || p.k === VS.f) && (!VS.ch || VS.f !== "ok" || p.c === VS.ch)); return VS.f === "ok" && VS.s === "yen" ? a.sort((p, q) => p.yen - q.yen || p.km - q.km) : a; };
// 地図：国土地理院の淡色地図のタイルを並べて、番号のピンを立てる
function vsMap(ps) {
  const W = Math.min(720, ($("vsBox").clientWidth || 340)), H = 300, z = Math.min(16, Math.max(9, (VS.r <= 3 ? 13 : VS.r <= 5 ? 12 : 11) + VS.z)), n = 256 * 2 ** z, px = p => [(p.x + 180) / 360 * n, (1 - Math.asinh(Math.tan(p.y * Math.PI / 180)) / Math.PI) / 2 * n], sel = ps.find(p => p.id === VS.sel), [cx, cy] = px(sel || VS.at), x0 = cx - W / 2, y0 = cy - H / 2; let t = "";
  for (let i = Math.floor(x0 / 256); i * 256 < x0 + W; i++) for (let j = Math.floor(y0 / 256); j * 256 < y0 + H; j++) t += `<img src="https://cyberjapandata.gsi.go.jp/xyz/pale/${z}/${i}/${j}.png" alt="" width="256" height="256" style="left:${Math.round(i * 256 - x0)}px;top:${Math.round(j * 256 - y0)}px" draggable="false">`;
  const pin = (p, l, c, on) => { const [x, y] = px(p), a = x - x0, b = y - y0; return within(a, 0, W) && within(b, 0, H) ? l === "" ? `<i class="vsme" style="left:${a}px;top:${b}px"></i>` : `<button type="button" class="vspin${on ? " on" : ""}" style="left:${a}px;top:${b}px;--c:${c}" data-vs="sel:${p.id}" aria-label="${esc(p.n)}">${l}</button>` : ""; };
  return `<p hidden class="vsOffline" role="status">背景地図を読み込めません。施設名と住所は下の一覧で確認できます。</p><div class="vsmap" style="height:${H}px">${t}${pin(VS.at, "", "")}${ps.map((p, i) => pin(p, i + 1, VSKIND[p.k][1], p.id === VS.sel)).reverse().join("")}<div class="vszoom"><button type="button" data-vs="z:1" aria-label="大きく">＋</button><button type="button" data-vs="z:-1" aria-label="小さく">−</button></div></div><p class="note">地図：<a class="link" href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">国土地理院</a>　場所：<a class="link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></p>`;
}
const vsG = q => "https://www.google.com/search?q=" + encodeURIComponent(q);
function vsCard(p, i, my) {
  const o = my ? vsAll().find(x => x.id === p.id) : p.k === "ok" ? p : null, c = o ? null : VSPRICE.find(x => x[0].test(p.n)), a = [p.a || (!my && VS.at && VS.at.n !== "今いる場所" ? VS.at.n : ""), p.n].filter(Boolean).join(" "), l = (u, t, m) => `<a class="btn${m ? " main" : ""}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
  return `<div class="vscard${p.id === VS.sel ? " on" : ""}" id="vs-${p.id}"><div class="vshead">${i ? `<i style="background:${VSKIND[p.k][1]}">${i}</i>` : ""}<div><b>${esc(p.n)}</b><small>${VSKIND[p.k][0]}${p.km >= 0 ? `・約${p.km < 1 ? Math.round(p.km * 1000 / 50) * 50 + "m" : p.km.toFixed(1) + "km"}` : ""}${p.a ? `・${esc(p.a)}` : ""}</small></div>${o ? vsYen(o) : ""}</div>${o ? `<p class="say">${o.m ? `<b>${esc(o.m)}</b><br>` : ""}${VSCH[o.c][2]}</p>` : ""}${p.id==="otaruB1"?"<p>別名 B1ジム・ビーワンジム。営業状況・都度利用は要確認。地図は街区の目安です。</p>":""}${p.h ? `<p class="note">時間（地図の情報）：${esc(p.h)}</p>` : ""}${p.fee ? `<p class="note">料金（地図の情報）：${esc(p.fee)}</p>` : ""}${c ? `<p class="say">${c[1]}<br><a class="link" href="${c[2]}" target="_blank" rel="noopener">公式の案内</a></p>` : ""}${my && p.p ? `<p class="say"><b>メモ</b>　${esc(p.p)}</p>` : ""}
  <div class="btns">${i&&!my?`<button class="btn" data-vs="pin:${p.id}">地図の中心へ</button>`:""}${o ? l(o.w, o.c !== "f" ? "公式ページ" : "店のページ", 1) + (o.c === "f" ? l(VSCH.f[3], "予約のしかた") : "") : l(vsG(`${a} ${p.k === "pool" ? "一般利用 料金" : "ビジター 料金"}`), "値段をしらべる", 1)}${p.w && !o ? l(p.w, p.id==="otaruB1"?"JBBF掲載情報":"ホームページ") : ""}${o ? "" : l(p.ig || vsG(`${p.n} instagram`), "インスタ")}${l(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}`, "行き方")}${my ? `<button class="btn" type="button" data-vs="del:${p.id}">消す</button>` : `<button class="btn" type="button" data-vs="fav:${p.id}" aria-pressed="${vsGet().some(x => x.id === p.id)}">${vsGet().some(x => x.id === p.id) ? "残しました" : "残す"}</button>`}</div>${my ? `<form data-vsmemo="${p.id}" class="fields"><label>値段や持ち物のメモ<input maxlength="120" value="${esc(p.p)}" autocomplete="off" placeholder="1回600円・室内シューズがいる"></label><button class="chip" type="submit">メモを残す</button></form>` : ""}</div>`;
}
function openVisit() { openPage("近くのジム・プール", "都度利用・会員制・公共施設をまとめて検索。全店舗を保証するものではありません。", `<div id="vsBox"></div>`, "visit", null, ["#more", "ぜんぶのメニューへ"]); vsDraw(); }
function vsDraw() {
  const b = $("vsBox"); if (!b) return; const y = scrollY, ps = vsShown(), my = vsGet(), chs = Object.keys(VSCH).filter(c => (VS.list || []).some(p => p.c === c)), n = k => (VS.list || []).filter(p => k === "all" || p.k === k).length;
  b.innerHTML = `<div class="sec"><form class="play" id="vsForm"><div class="fields"><label for="vsQ">地名・駅・収録店名<input id="vsQ" autocomplete="off" enterkeyhint="search" maxlength="40" value="${esc(VS.q)}" placeholder="小樽、B1ジム、博多駅"></label></div><div class="pickone"><span>広さ</span><div class="btns">${[3, 5, 10].map(r => `<button class="chip" type="button" data-vs="r:${r}" aria-pressed="${VS.r === r}">${r}kmまで</button>`).join("")}</div></div><div class="btns"><button class="btn main" type="submit"${VS.busy ? " disabled" : ""}>さがす</button><button class="btn" type="button" data-vs="here:1"${VS.busy ? " disabled" : ""}>今いる場所から</button></div><p id="vsOut" role="status">${VS.busy || VS.msg}</p>${VS.cand.length ? `<p><b>どこですか？</b></p><div class="btns">${VS.cand.map((c, i) => `<button class="chip" type="button" data-vs="cand:${i}">${esc(c.n)}</button>`).join("")}</div>` : ""}<p class="note">押すと、入れた地名か、だいたいの場所（約100m単位）を、国土地理院とOpenStreetMapに送ってさがします。名前や記録は送りません。</p></form></div>
  <div class="btns"><button class="chip" type="button" data-tools="catalog">全国の収録店を名前で探す</button><button class="chip" type="button" data-tools="maps">Googleマップで追加検索 ↗</button></div><p class="note">地図にない店はGoogleマップで検索できます。入力した地名・店名がGoogleに送られます。</p>
  ${VS.list && VS.at ? `<div class="sec" id="vsRes"><h2>${esc(VS.at.n)}のまわり</h2><p class="note">全候補は周辺データに載っている施設です。都度利用が未確認の店も含みます。</p><div class="btns">${Object.entries(VSKIND).map(([k, v]) => `<button class="chip" type="button" data-vs="f:${k}" aria-pressed="${VS.f === k}">${v[0]} ${n(k)}</button>`).join("")}</div>${VS.f === "ok" && n("ok") > 1 ? `<div class="btns">${[["near", "近い順"], ["yen", "安い順"]].map(([k, l]) => `<button class="chip" type="button" data-vs="s:${k}" aria-pressed="${VS.s === k}">${l}</button>`).join("")}${chs.length > 1 ? `<label class="vssel">ジム<select id="vsCh"><option value="">ぜんぶ</option>${chs.map(c => `<option value="${c}"${VS.ch === c ? " selected" : ""}>${VSCH[c][0] || "そのほか"}</option>`).join("")}</select></label>` : ""}</div>` : ""}${ps.length ? `${vsMap(ps.slice(0, VS.seen))}<p>${WARN(VS.f === "ok" ? "2026年12月26日に公式ページで調べた値段です。変わることがあるので、行く前に店のページを見てください。" : "だれでも1回だけ使えるか、いくらかは、行く前に必ず公式の案内で確かめてください。会員だけの所も入っています。")}</p>${ps.slice(0, VS.seen).map((p, i) => vsCard(p, i + 1)).join("")}${ps.length > VS.seen ? `<button class="btn more" type="button" data-vs="more:1">もっと見る（残り${ps.length - VS.seen}か所）</button>` : ""}` : VS.f === "ok" ? `<p class="empty">${VS.r}kmの中には、1回だけOKと分かっているジムがありません。近い順に出します。</p>${(VS.far || []).map(p => vsCard(p, 0)).join("")}` : `<p class="empty">${VS.busy ? "さがしています。" : "地図のデータには見つかりませんでした。広さを広げるか、下の検索をためしてください。"}</p>`}<div class="btns" style="margin-top:12px"><a class="btn" href="${vsG(`${VS.at.n} 市民プール 料金`)}" target="_blank" rel="noopener">市民プールを検索</a><a class="btn" href="${vsG(`${VS.at.n} ジム ビジター 1回 料金`)}" target="_blank" rel="noopener">ビジターのジムを検索</a></div></div>` : ""}
  <div class="sec"><h2>会員でなくても入れるジム</h2>${Object.entries(VSCH).filter(([, h]) => h[0]).map(([c, h]) => { const a = vsAll().filter(p => p.c === c), y = a.map(p => p.yen).sort((p, q) => p - q), t = v => v.toLocaleString("ja-JP"); return `<div class="vsch"><div><b>${h[0]}</b><span>${c === "f" ? "約" : ""}${y[0] === y[y.length - 1] ? t(y[0]) : t(y[0]) + "〜" + t(y[y.length - 1])}円</span></div><p>${a.length}店・${h[2]}　<a class="link" href="${h[3]}" target="_blank" rel="noopener">公式</a></p></div>`; }).join("")}<p class="note" style="margin-top:12px">ほかのサイトでもさがせます：<a class="link" href="https://www.visitorgym.com/" target="_blank" rel="noopener">レッツゴー!! ビジタージム</a>（個人のジムも多い）、<a class="link" href="https://gyym.jp/facilities/machine-gym" target="_blank" rel="noopener">GYYM</a>（予約して1回だけ使う。ティップネスやエニタイムの一部など）</p></div>
  ${my.length ? `<div class="sec"><h2>残した場所</h2>${my.slice().reverse().map(p => vsCard({ ...p, km: -1 }, 0, 1)).join("")}</div>` : ""}
  <div class="sec"><details class="term"><summary>行く前に確かめること</summary><ul><li>会員でなくても、1回だけ使えるか。予約がいるか</li><li>料金と、払い方（現金だけの所もあります）</li><li>年末年始の休み、プールの点検の休み</li><li>持ち物：室内シューズ、タオル、水泳帽、身分証</li><li>身長や年齢の決まり、いれずみの決まり</li></ul></details><p class="note">場所のデータは、世界中の人が作っている地図（OpenStreetMap）のものです。のっていない所や、閉まった所もあります。</p></div>`; scrollTo(0, y);
}
document.addEventListener("submit", e => {
  if (e.target.id === "vsForm") { e.preventDefault(); const q = $("vsQ").value.trim().slice(0, 40); VS.q = q; if (VS.busy) return; if (!q) { swSay("vsOut", "市や区の名前を入れてください。"); return; } document.activeElement.blur(); vsPlace(q); }
  else if (e.target.dataset.vsmemo) { e.preventDefault(); const a = vsGet(), p = a.find(x => x.id === e.target.dataset.vsmemo); if (!p) return; p.p = e.target.querySelector("input").value.trim(); VS.msg = vsKeep(a) ? "" : NOSAVE; vsDraw(); }
});
document.addEventListener("click", e => {
  const b = e.target.closest("button[data-vs]"); if (!b) return; const i = b.dataset.vs.indexOf(":"), k = b.dataset.vs.slice(0, i), v = b.dataset.vs.slice(i + 1); if ($("vsQ")) VS.q = $("vsQ").value.slice(0, 40);
  if (k === "s") { VS.s = v; VS.seen = 12; } else if (k === "f") { VS.f = v; VS.seen = 12; VS.sel = ""; } else if (k === "r") { VS.r = +v; if (VS.at && VS.list && !VS.busy) { vsFind(VS.at); return; } }
  else if (k === "more") VS.seen += 12; else if (k === "z") VS.z = Math.min(4, Math.max(-3, VS.z + +v));
  else if (k === "cand") { vsFind(VS.cand[+v]); return; }
  else if(k==="pin"){VS.sel=v;VS.z=2;vsDraw();document.querySelector("#vsRes .vsmap")?.scrollIntoView({block:"center"});return;}
  else if (k === "sel") { VS.sel = v; vsDraw(); const c = $("vs-" + v); if (c) c.scrollIntoView({ block: "center" }); return; }
  else if (k === "fav") { const a = vsGet(), p = [...VS.list, ...(VS.far || [])].find(x => x.id === v), h = a.some(x => x.id === v); if (!p) return; if (!vsKeep(h ? a.filter(x => x.id !== v) : [...a, { id: p.id, n: p.n, y: p.y, x: p.x, k: p.k, w: p.w, p: "" }])) VS.msg = NOSAVE; }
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
