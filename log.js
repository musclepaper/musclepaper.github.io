// 部位別メニュー（#menu）とトレ記録（#log）。記録はこの端末の中だけに残り、store.js が控えを作る
const EACH = "論文に書かれていた結果をもとにした目安です。平均の話なので、人によっては当てはまらないことがあります。";
const eachNote = `<p class="note each">${EACH}</p>`;

// ===== 部位別メニュー =====
// [種目, b=大きい種目 s=小さい種目 c=体幹, コツ（投稿にある内容だけ）, 根拠の投稿]
const PARTS = {
  chest: { n: "胸", re: /胸|大胸筋|ベンチ|むね/, gym: [
    ["ベンチプレス", "b", "手幅は肩幅の1.4〜1.7倍、肩甲骨を寄せて。", "DhBoEoDtMi4"], ["インクラインダンベルプレス", "b", "ベンチの角度は30°。45°を超えると肩が主役になります。", "DgytqmYTNZu"],
    ["ケーブルフライ", "s", "低い所から上へ引くと上部寄り、高い所から下へ引くと下部寄り。", "DdQ31pBBvDY"], ["腕立て伏せ", "b", "負荷をそろえれば、ベンチプレスとほぼ同じだけ育った研究があります。", "DgkOwucRjAd"]],
    home: [["腕立て伏せ", "b", "ベンチプレスと負荷をそろえると、育ち方はほぼ同じでした。", "DgkOwucRjAd"], ["手幅のせまい腕立て伏せ", "b", "せまい手幅のほうが、胸も三頭筋もよく働きました。", "Dg6cGxxBBMT"], ["足を台にのせた腕立て伏せ", "b", "きつくしたいときに。", ""]] },
  back: { n: "背中", re: /背中|広背筋|僧帽筋|せなか|懸垂|ラットプル/, gym: [
    ["ラットプルダウン", "b", "順手で。手幅は広くしなくても、広背筋の働きは変わりません。", "Dg9A7D2lIQv"], ["シーテッドロウ", "b", "脇をしめると広背筋、開くと僧帽筋と肩の後ろに入りやすくなります。", "DfbKnNIBGWS"],
    ["ワンハンドロウ", "b", "上体を前に倒して、引き始めをしっかり伸ばします。", "DbNrCpxgldv"], ["チェストサポートロウ", "b", "胸を台につけて、引く動きに集中します。", "DbNrCpxgldv"]],
    home: [["懸垂（できなければ足をつけて）", "b", "手幅は自分のやりやすい幅でOK。回数に差はありませんでした。", "DgJl_dshoPu"], ["リュックを持ってロウ", "b", "ひじを脇に近づけて引くと広背筋寄り。", "DcfJBd_pj4t"], ["チューブを上から引く", "s", "腕を上げた所で、背中をしっかり伸ばします。", "Ddqv5B-gy7e"]] },
  shoulder: { n: "肩", re: /肩|三角筋|サイドレイズ|かた(?!い)/, gym: [
    ["サイドレイズ", "s", "横幅を作る主役。ダンベルでもケーブルでも同じくらい育ちました。", "DegnAsfFCpx"], ["ダンベルショルダープレス", "b", "手のひらを回すアーノルドプレスは、肩の前の活動が約30%大きめ。", "Df_SHScBU_t"],
    ["リアレイズ", "s", "肩の後ろは、懸垂などの引く種目でもよく働きます。", "DgWtIahyOv7"], ["ケーブルサイドレイズ", "s", "休憩は60秒より長めに。", "DccsBukRS5d"]],
    home: [["ペットボトルやダンベルでサイドレイズ", "s", "親指を少し下に向けると、肩の横がよく働きます。痛みが出たら、手のひらを下にします。", "DgWtIahyOv7"], ["腰を高く上げた腕立て伏せ", "b", "頭のほうへ体重をかけます。", ""], ["チューブを顔の前へ引く", "s", "肩の後ろをねらいます。", ""]] },
  legs: { n: "脚", re: /脚|太もも|ふともも|もも|大腿|ハムスト|ふくらはぎ|スクワット|レッグ|下半身|足トレ/, gym: [
    ["スクワット", "b", "ひざが少し前に出てもOK。無理に止めると腰の負担が増えます。", "DgW7Uwph76o"], ["ルーマニアンデッドリフト", "b", "おしりを後ろへ引いて、もも裏を伸ばします。", ""],
    ["座って行うレッグカール", "s", "寝て行うより、もも裏が大きく育ちました。", "Dgluy2CoAjD"], ["レッグエクステンション", "s", "背もたれを少し倒すと、ももの前の中央が育ちやすくなりました。", "Dd1Dkj2NCj6"], ["立って行うカーフレイズ", "s", "座って行うより、ふくらはぎが育ちました。", "DfeEqCtEjhp"]],
    home: [["深めのスクワット", "b", "浅いだけの範囲では、育ちにくい部位がありました。", "DhFRlKkBrTM"], ["片足を後ろに置いたスクワット", "b", "左右それぞれ同じ回数を。", "DhFX6X1S5PB"], ["あお向けで片足ヒップリフト", "s", "おしりともも裏をねらいます。", ""], ["立って行うかかと上げ", "s", "かかとを下げて、しっかり伸ばします。", "DfeEqCtEjhp"]] },
  glutes: { n: "お尻", re: /お尻|おしり|尻|臀|ヒップ/, gym: [
    ["ヒップスラスト", "b", "おしりを優先したいときの主役。", "Df-ry2NCCvw"], ["ブルガリアンスクワット", "b", "歩幅を広めにして、上体を少し前へ。", "DhFX6X1S5PB"], ["スクワット", "b", "太ももが床と平行になる深さで十分育ちます。", "DhDjbH9SxQD"], ["ヒップアブダクション", "s", "おしりの上の外側をねらいます。", "DcYOlmtgdNf"]],
    home: [["片足ヒップリフト", "b", "上でしっかりおしりをしめます。", ""], ["片足を後ろに置いたスクワット", "b", "歩幅を広めにして、上体を少し前へ。", "DcVzGsdAd4M"], ["深めのスクワット", "b", "足幅は広めのほうが、おしりが働きます。", "Dg6-YfzB0yV"], ["横向きに寝て足上げ", "s", "おしりの上の外側をねらいます。", "DcYOlmtgdNf"]] },
  arms: { n: "腕", re: /腕(?!立)|二頭|三頭|前腕|カール|うで|力こぶ|二の腕/, gym: [
    ["頭の上でトライセプスエクステンション", "s", "体の横で行うより、三頭筋が大きく育ちました。", "DfjC94uhU4T"], ["インクラインカール", "s", "腕を後ろに置いて、二頭筋を伸ばして始めます。", "DfPCIRIByN-"], ["トライセプスプレスダウン", "s", "反動は使っても使わなくても、育ち方は近い結果でした。", "DfLql7VEjWd"], ["プリーチャーカール", "s", "ひじ寄りの筋肉に入りやすい種目です。", "DfPCIRIByN-"], ["リバースカール", "s", "前腕がよく働きます。", "DgJnpGshswJ"]],
    home: [["リュックでアームカール", "s", "軽めなら、効かせたい筋肉を意識すると育ちやすくなりました。", "Dg4ZmfdBie_"], ["手幅のせまい腕立て伏せ", "b", "三頭筋がよく働きます。", "Dg6cGxxBBMT"], ["リュックを頭の上で上げ下ろし", "s", "腕を上げた形のほうが、三頭筋が育ちました。", "DfjC94uhU4T"]] },
  abs: { n: "腹筋", re: /腹筋|お腹|おなか|体幹|シックスパック|腹/, gym: [
    ["ケーブルクランチ", "c", "ほかの筋肉と同じで、少しずつ重くします。", "Dbade6pg0j3"], ["ハンギングレッグレイズ", "c", "ゆらさず、ゆっくり下ろします。", "Dbade6pg0j3"], ["プランク", "p", "腰を反らさずに止まります。", ""]],
    home: [["クランチ", "c", "腰を反らさず、力を抜かずに続けます。", "DbinyR_AS9S"], ["あお向けで足上げ", "c", "腰が浮かない範囲で。", ""], ["プランク", "p", "腰を反らさずに止まります。", ""]] },
  full: { n: "全身", re: /全身/, gym: [
    ["スクワット", "b", "ひざが少し前に出てもOK。", "DgW7Uwph76o"], ["ベンチプレス", "b", "手幅は肩幅の1.4〜1.7倍。", "DhBoEoDtMi4"], ["ラットプルダウン", "b", "順手で、胸の前に引きます。", "Dd2nivJSFui"], ["ルーマニアンデッドリフト", "b", "もも裏を伸ばします。", ""], ["サイドレイズ", "s", "肩の横幅を作ります。", "DcBUBG6gCrB"], ["ケーブルクランチ", "c", "少しずつ重くします。", "Dbade6pg0j3"]],
    home: [["深めのスクワット", "b", "", "DhFRlKkBrTM"], ["腕立て伏せ", "b", "", "Db49oWqxiB9"], ["リュックを持ってロウ", "b", "ひじを脇に近づけて引きます。", "DcfJBd_pj4t"], ["片足ヒップリフト", "s", "", ""], ["プランク", "p", "腰を反らさずに止まります。", ""]] },
};
const MQ = [["part", "部位", Object.entries(PARTS).map(([k, p]) => [k, p.n])], ["min", "時間", [["20", "20分"], ["30", "30分"], ["45", "45分"], ["60", "60分"], ["75", "75分"], ["90", "90分"], ["120", "2時間"]]], ["place", "場所", [["gym", "ジム"], ["home", "家"]]], ["level", "経験", [["new", "はじめて〜半年"], ["mid", "半年〜2年"], ["pro", "2年以上"]]], ["goal", "目的", [["size", "大きくする"], ["power", "重さを伸ばす"]]]];
// 60分をこえるときに、うしろへ加える種目
const MORE = { chest: { gym: ["ダンベルフライ", "ディップス"], home: ["ひざつき腕立て伏せ"] }, back: { gym: ["懸垂", "ストレートアームプルダウン"], home: [] }, shoulder: { gym: ["フェイスプル", "バーベルショルダープレス"], home: ["チューブで肩の外回し"] }, legs: { gym: ["レッグプレス", "ランジ"], home: ["ランジ"] }, glutes: { gym: ["ルーマニアンデッドリフト", "ケーブルキックバック"], home: ["ヒップリフト"] }, arms: { gym: ["ハンマーカール", "ライイングトライセプスエクステンション"], home: [] }, abs: { gym: ["腹筋ローラー", "サイドプランク"], home: ["バイシクルクランチ", "サイドプランク"] }, full: { gym: ["ダンベルショルダープレス", "シーテッドロウ", "アームカール", "トライセプスプレスダウン"], home: ["ランジ", "クランチ"] } };
// 60分以上なら、もう1か所の部位をいっしょにできる
const subOf = m => m.sub && m.sub !== "no" && +m.min >= 60 && m.part !== "full" && m.sub !== m.part && PARTS[m.sub] && m.sub !== "full" ? m.sub : "";
const menuKey = m => MQ.map(q => m[q[0]]).join("-") + (subOf(m) ? "-" + subOf(m) : "");
function readMenu(k) { const v = String(k).split("-"), m = {}; return MQ.every((q, i) => q[2].some(o => o[0] === v[i]) && (m[q[0]] = v[i])) ? { ...m, sub: PARTS[v[5]] ? v[5] : "no" } : null; }
const restText = r => r >= 1 ? `${r}分`.replace(".5分", "分30秒") : `${r * 60}秒`;
function makeMenu(m) {
  const t = +m.min, S = { new: 2, mid: 3, pro: 4 }[m.level], cap = { new: 10, mid: 15, pro: 18 }[m.level], full = t > 60 ? { new: 12, mid: 20, pro: 24 }[m.level] : cap, heavy = m.goal === "power" && m.level !== "new" && m.place === "gym", sub = subOf(m);
  let used = 5, n = 0; const items = [];
  const fill = (part, till, max) => [...PARTS[part][m.place], ...(t > 60 && !sub ? MORE[part][m.place].map(x => [x, LIB_OF.get(x).ty, "", ""]) : [])].forEach(([name, ty, tip, id]) => {
    if (items.some(x => x.n === name)) return;
    const hv = heavy && !items.length && ty === "b", rest = ty === "b" ? (t >= 90 ? 4 : t >= 60 || hv ? 3 : t >= 45 ? 2.5 : 2) : ty === "s" ? (t >= 90 ? 2 : t >= 45 ? 1.5 : 1) : 1;
    for (let s = Math.min(S, max - n); s >= 2; s--) if (used + s * (.75 + rest) <= till + 1) {
      used += s * (.75 + rest); n += s;
      const r = ty === "p" ? "20〜40秒" : hv ? "3〜6回" : m.place === "home" && ty === "b" ? "8〜20回" : ty === "b" ? "6〜12回" : "10〜15回";
      items.push({ n: name, s, r, rest, tip, id, hi: +(r.match(/〜(\d+)回/) || [])[1] || 0 }); break;
    }
  });
  // 2か所のときは、先の部位に時間の6割を使う
  if (sub) { fill(m.part, 5 + (t - 5) * .6, Math.round(full * .6)); fill(sub, t, full); } else fill(m.part, t, full);
  return { items, sets: n, min: Math.round(used), m };
}
const menuTitle = m => `${PARTS[m.part].n}${subOf(m) ? `・${PARTS[subOf(m)].n}` : ""}トレ ${m.min}分`;
function menuHtml(M, short) {
  const src = id => { const p = BY_ID.get(id); return p ? `<button class="link" type="button" data-open="${esc(id)}">根拠：${esc(p.title)}</button>` : ""; };
  return `<ol class="menu">${M.items.map(x => `<li${short ? "" : ' class="wpic"'}>${short ? "" : picBtn(x.n)}<b>${esc(x.n)}</b><span class="mline">${x.r}×${x.s}セット・休憩${restText(x.rest)}</span>${x.tip ? `<p>${esc(x.tip)}</p>` : ""}${short ? "" : src(x.id)}</li>`).join("")}</ol><p>全部で約${M.min}分（アップ5分こみ）。${+M.m.min - M.min >= 8 ? "時間が余っても、無理に増やさなくて大丈夫です。" : ""}</p>`;
}
const MNEED = { part: "chest", min: "45", place: "gym", level: "mid", goal: "size" };
function openMenu(m) {
  m = m || { ...MNEED, ...load("muscle-paper-menu", {}) }; m = readMenu(menuKey(m)) || { ...MNEED };
  openPage("部位と時間で作る", "部位と時間を選ぶと、種目・回数・セット・休憩が決まります。", `<div class="sec" id="menuBox"></div>`, "menu", null, ["#log", "トレにもどる"]);
  const draw = () => {
    keep("muscle-paper-menu", m); const M = makeMenu(m), more = !!document.querySelector(".pick5 details[open]"), ask = MQ.map(([k, t, o]) => `<div class="pickone"><span>${t}</span><div class="btns">${o.map(([v, l]) => `<button class="chip" type="button" data-mset="${k}:${v}" aria-pressed="${m[k] === v}">${l}</button>`).join("")}</div></div>${k === "min" && +m.min >= 60 && m.part !== "full" ? `<div class="pickone"><span>もう1か所いっしょに</span><div class="btns">${[["no", "なし"], ...Object.entries(PARTS).filter(([k]) => k !== "full" && k !== m.part).map(([k, p]) => [k, p.n])].map(([v, l]) => `<button class="chip" type="button" data-mset="sub:${v}" aria-pressed="${(subOf(m) || "no") === v}">${l}</button>`).join("")}</div></div>` : ""}`);
    $("menuBox").innerHTML = `<div class="play pick5">${ask.slice(0, 2).join("")}<details${more ? " open" : ""}><summary>${MQ.slice(2).map(q => q[2].find(o => o[0] === m[q[0]])[1]).join("・")}　変える</summary>${ask.slice(2).join("")}</details></div>
    <div class="sec"><h2>${menuTitle(m)}</h2>${fitLift40.link("m:"+menuKey(m),"道具・時間で組み替え")}${menuHtml(M)}<div class="btns" style="margin-top:14px"><button class="btn main" type="button" data-mstart="${menuKey(m)}">このメニューで始める</button><button class="btn" type="button" data-msave="${menuKey(m)}">マイセットに入れる</button><button class="btn" type="button" data-copy="menu-${menuKey(m)}">メニューのリンクをコピー</button></div>${m.part === "abs" ? `<p class="note" style="margin-top:10px">腹筋だけでは、お腹の脂肪は減りにくいと報告されています。</p>` : ""}</div>
    <div class="sec"><h2>どうしてこの形？</h2>${[["休憩は短くしすぎない", "筋肉を大きくしたいときは、大きい種目で3〜5分、小さい種目で90秒〜2分が目安。時間が短いメニューでは、60秒以上を守って少し縮めています。", ["DdWBZhkAaLT", "DeWTglxFCPE"]], ["伸ばしたい種目を先に", "先にやった種目のほうが、筋力が伸びやすい結果でした。筋肉の大きさは、順番で明確な差がありませんでした。", ["DgZLbBMhTDJ"]], ["種目の数より、週のセット数", "2種目固定でも6種目を回しても、筋肉のつき方に差はありませんでした。", ["DcNPVdnynjg", "DcQZEFpBZRy"]], ["限界の1〜3回手前で止める", "つぶれるまでやらなくても、筋力の伸びに大きな差はありませんでした。筋肉の大きさは、限界に近いほうがやや有利な傾向です。", ["DcmPR19ysoS"]]].map(([t, d, ids]) => `<div class="reason"><b>${t}</b><p>${d}</p>${ids.map(i => BY_ID.get(i)).filter(Boolean).map(x => `<button class="link" type="button" data-open="${esc(x.id)}">${esc(x.title)}${x.ev ? ` <span class="ev">${STARS[x.ev]}</span>` : ""}</button>`).join("")}</div>`).join("")}
    <p class="note" style="margin-top:12px">種目・回数・セットの組み合わせは一例です。${EACH}痛みが出る種目はやめて、別の種目に変えてください。18歳未満の人は、大人が見ているところで軽めから始めてください。</p></div>`; figs();
  };
  $("menuBox").addEventListener("click", e => { const b = e.target.closest("[data-mset]"); if (!b) return; const [k, v] = b.dataset.mset.split(":"); m[k] = v; draw(); });
  draw();
}

// ===== トレ記録 =====
// 1回分：{id, d:日, k:"g"|"s", n:名前, x:[[種目, [[kg,回],…], 上限回数]], m:メモ, t:分, dist, best}
const LK = "muscle-paper-log", DK = "muscle-paper-logdraft";
const logs = () => listOf(LK).map(cleanLog).filter(Boolean);
const saveLogs = xs => keep(LK, xs.sort((a, b) => a.d - b.d || (a.id < b.id ? -1 : 1)));
// 引き継ぎコード用：種目の名前は表にまとめて短くする。読み込むときは形を確かめて、同じ記録は足さない
const packLogs = xs => { const n = [], at = s => { let i = n.indexOf(s); if (i < 0) i = n.push(s) - 1; return i; }; return { n, x: xs.map(l => ({ ...l, n: at(l.n), x: (l.x || []).map(e => [at(e[0]), e[1], e[2]]) })) }; };
function unpackLogs(p) {
  if (!p || !Array.isArray(p.n) || !Array.isArray(p.x)) return [];
  const nm = i => typeof p.n[i] === "string" ? p.n[i].slice(0, 60) : "";
  return p.x.map(l => cleanLog(l && { ...l, n: nm(l.n), x: Array.isArray(l.x) ? l.x.map(e => Array.isArray(e) ? [nm(e[0]), e[1], e[2]] : null) : [] })).filter(Boolean);
}
// セットの種類（plan.js）：["p", 休憩秒, 同重量の追加回数] ／ "u"アップ ／ ["f", 補助の回数] ／ ["d", [[kg, 回],…]]。形がおかしいときは、ふつうのセットとして残す
const kindOf = x => x === "u" ? "u" : Array.isArray(x) ? x[0] : "";
function cleanKind(x) {
  const k = kindOf(x); if (k === "u") return "u";
  if (k === "p") return [x[1],x[2]].every(v=>Number.isInteger(+v)&&within(+v,1,999))?["p",+x[1],+x[2]]:null;
  if (k === "f") { const n = Math.round(nf(x[1])); return within(n, 1, 50) ? ["f", n] : null; }
  if (k === "d" && Array.isArray(x[1])) { const r = x[1].filter(Array.isArray).map(r => [nf(r[0]), Math.round(nf(r[1]))]).filter(r => r[1] > 0).slice(0, 5); return r.length ? ["d", r] : null; }
  return null;
}
const withKind = (s, x) => { const k = cleanKind(x); return k ? [...s, k] : s; };
const real = sets => sets.filter(s => s[2] !== "u");
const setVol = ([w, r, x]) => x === "u" ? 0 : w * r + (kindOf(x) === "p" ? w * x[2] : kindOf(x) === "f" ? w * x[1] : kindOf(x) === "d" ? x[1].reduce((a, d) => a + d[0] * d[1], 0) : 0);
function cleanLog(l) {
  if (!l || !/^[a-z0-9]{6,20}$/.test(l.id) || !Number.isInteger(l.d) || !within(l.d, 18000, 40000) || !l.n) return null;
  const x = (Array.isArray(l.x) ? l.x : []).filter(e => Array.isArray(e) && typeof e[0] === "string" && e[0] && Array.isArray(e[1])).map(e => [e[0].slice(0, 60), e[1].filter(Array.isArray).map(s => withKind([nf(s[0]), Math.round(nf(s[1]))], s[2])).filter(s => s[1] > 0), +e[2] || 0]).filter(e => e[1].length);
  if (l.k !== "s" && !x.length) return null; const t = s => String(s || "").slice(0, 200);
  const tm = l.k === "s" ? swTm(l) : [], sf = l.k === "s" ? swSf(l) : null;
  return l.k === "s" ? { id: l.id, d: l.d, k: "s", n: "水泳", dist: +l.dist || 0, t: +l.t || 0, best: t(l.best), m: t(l.m), ...(tm.length ? { tm } : {}), ...(sf ? { sf } : {}) } : { id: l.id, d: l.d, k: "g", n: String(l.n).slice(0, 60), x, m: t(l.m), t: +l.t || 0 };
}
function addLogs(xs) { const old = logs(), has = new Set(old.map(l => l.id)), add = xs.filter(l => !has.has(l.id)); return add.length && saveLogs([...old, ...add]) ? add.length : 0; }
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const dstr = d => { const t = new Date(d * 864e5); return `${t.getUTCMonth() + 1}/${t.getUTCDate()}（${"日月火水木金土"[t.getUTCDay()]}）`; };
const nf = v => { const x = num(v); return x >= 0 && x < 1000 ? Math.round(x * 100) / 100 : 0; };
const e1 = ([w, r]) => w > 0 && r > 0 && r <= 12 ? rmFrom(w, r, 0) : 0;
const bestOf = sets => real(sets).reduce((a, s) => Math.max(a, e1(s)), 0);
const wr = (w, r) => w ? `${w}kg×${r}` : `${r}回`;
const setText = (s, n) => s.map(([w, r, x]) => (n && unitOf(n) !== "回" ? (w ? `${w}kg×` : "") + r + unitOf(n) : wr(w, r)) + (x === "u" ? "（アップ）" : kindOf(x) === "p" ? `＋${x[1]}秒休んで${x[2]}回` : kindOf(x) === "f" ? `＋補助${x[1]}回` : kindOf(x) === "d" ? x[1].map(d => `→${wr(d[0], d[1])}`).join("") : "")).join("、");
const partOf = n => { const e = LIB_OF.get(n), o = e ? null : ownMoves()[n]; if (e) return e.p[0]; if (o && o[3]) return o[3]; const match=window.choose66?.part(n); if(match)return match; for (const [k, p] of Object.entries(PARTS)) if (k !== "full" && [...p.gym, ...p.home].some(x => x[0] === n)) return k; if (/デッドリフト/.test(n)) return "legs"; if (/ロウ/.test(n)) return "back"; if (/ベンチ|腕立て|フライ/.test(n)) return "chest"; if (/プレス|レイズ/.test(n) && !/レッグ|カーフ/.test(n)) return "shoulder"; return (Object.entries(PARTS).find(([k, p]) => k !== "full" && p.re.test(n)) || [""])[0]; };
const lastOf = (n, xs) => {
  const day=today();
  for(let i=xs.length-1;i>=0;i--){
    if(xs[i].d>day)continue;
    const groups=(xs[i].x||[]).filter(e=>e[0]===n);
    if(groups.length)return {d:xs[i].d,s:groups.length===1?groups[0][1]:groups.flatMap(e=>e[1])};
  }
  return null;
};
// 前回の同じ番目のセット。アップはアップどうし、本番は本番どうしで比べる
function sameSet(l,j,k,e) {
  if(!l)return null;
  const rows=l.s.filter(z=>kindOf(z[2])===k);
  const nth=e?e.s.slice(0,j).filter(z=>kindOf(z[3])===k).length:j;
  return rows[nth]||rows.at(-1)||null;
}
// 今日の、ひとつ前のセット（アップと本番はまぜない）
const beforeSet = (e, j) => j && (kindOf(e.s[j - 1][3]) === "u") === (kindOf(e.s[j][3]) === "u") ? e.s[j - 1] : null;
const draft = () => { const d = load(DK, null); return d && Array.isArray(d.x) ? d : null; };
// マイセットに同じ種目があれば、その休憩時間を使う
const restOf = n => { const e = mySets().s.flatMap(s => s.x).find(x => x[0] === n), o = ownMoves()[n]; return e ? e[3] : o ? o[2] : 2; };
function startLog(name, items, plan, protectDraft=false, preserveTimer=false) {
  if(protectDraft&&draft())return false;
  const old = logs();
  const saved=keep(DK, { n: name, at: Date.now(), m: "", plan: plan || "", x: items.map(([n, s, hi, rest, ks]) => ({ n, hi: hi || 0, rest: rest || 2, s: Array.from({ length: s || Math.max(2, (lastOf(n, old) || { s: [] }).s.length) }, (_, i) => ["", "", 0, newKind(ks && ks[i], lastOf(n, old))]) })) });
  if(protectDraft&&!saved)return false;
  if(saved&&!preserveTimer)stopTimer();
  at = null; building = !items.length; if (location.hash === "#log") drawLog(); else location.hash = "log"; scrollTo(0, 0);
  if(protectDraft)return !!saved;
}
// ドロップの回数がまだのとき、その欄へ
function needDrop(d, i, j) { saveDraft(d); $("logOut").textContent = "落とした後の回数を入れてください。"; const q = d.x[i].s[j][3][1].findIndex(r => !(nf(r[1]) > 0)), el = document.querySelector(`[data-xv="${i}:${j}:${q}:1"]`); if (el) el.focus(); }
let failed = false;
let LT = "log"; // log=今日 / myset=マイセット / moves=種目 / past=記録
const saveDraft = d => { failed = !keep(DK, d); if (failed) $("logErr") && ($("logErr").hidden = false); };
// セットの進め方。順番と重量の候補はこのタブ・この下書き内だけ。LKやマイセットは変更しない。
const flow51=(()=>{
 const key="mp-set-flow51";
 const copy=x=>JSON.parse(JSON.stringify(x)),stamp=JSON.stringify;
 const present=x=>String(x??"").trim()!=="";
 const shape=d=>stamp(d.x.map(e=>[e.n,unitOf(e.n)]));
 const eligible=d=>!!d&&!d.ed&&!gxPast(d)&&d.x.length>0;
 const ongoing=(d,i)=>d.x[i]?.s.findIndex(s=>!s[2])??-1;
 const normal=(e,s)=>unitOf(e.n)==="回"&&!kindOf(s[3]);
 const allowed=x=>present(x)&&!rowCheck34([x,"",0,0],"回");
 const number=x=>String(calcNum33(x));
 const ord=n=>String.fromCharCode(65+n);
 const display=(i,e)=>String(i+1)+"　"+esc(e.n);
 const btn=(op,title,cls="",attrs="")=>`<button type="button" data-flow51="${op}" class="${cls}" ${attrs}>${title}</button>`;
 let mode=null,last=[],lock=0,reason="";
 try{mode=JSON.parse(sessionStorage.getItem(key)||"null")}catch{}
 function persist(){
  try{if(mode)sessionStorage.setItem(key,stamp(mode));else sessionStorage.removeItem(key);return true}catch{return false}
 }
 function reset(){
  mode=null;last=[];lock=0;persist();
 }
 function usable(d,m){
  if(!m||!eligible(d)||m.at!==d.at||m.shape!==shape(d)||!Array.isArray(m.order)||![0,2,3,4].includes(m.order.length)||!Array.isArray(m.pins)||m.pins.length!==d.x.length)return false;
  return new Set(m.order).size===m.order.length&&m.order.every(i=>Number.isInteger(i)&&i>=0&&i<d.x.length)&&
   m.pins.every((v,i)=>v===""||typeof v==="string"&&allowed(v)&&unitOf(d.x[i].n)==="回");
 }
 function prepare(d){
  if(!mode){if(!d)lock=0;return}
  if(!usable(d,mode)){
   if(d?.at===mode.at)reason="種目の構成や日付が変わったため、交互入力と重量固定を解除しました。";
   reset();return;
  }
  if(mode.plans72&&!tidy72(d,mode)){reset();return}
  if(!oneByOne(d))return;
  const pos=mode.cursor;
  if(!at&&Array.isArray(pos)&&pos.length===2&&pos.every(i=>Number.isInteger(i)&&i>=0)&&d.x[pos[0]]?.s[pos[1]]&&!d.x[pos[0]].s[pos[1]][2])at=pos.slice();
 }
 function cursor(d,pos){
  if(!usable(d,mode))return;
  if(stamp(pos)===stamp(mode.cursor))return;
  mode.cursor=pos?pos.slice():null;persist();
 }
 function pin(d,i,j){
  if(!usable(d,mode)||!mode.pins[i])return "";
  const e=d.x[i],s=e?.s[j];
  return s&&normal(e,s)&&!occupied34(s)?mode.pins[i]:"";
 }
 // 予約は同じタブの表示候補。未着手の通常セットだけに出し、履歴・下書きの数字は触らない。
 const layout72=e=>stamp(e.s.map(s=>kindOf(s[3])));
 const pair72=(a,b)=>allowed(a)&&present(b)&&!rowCheck34([a,b,0,0],"回");
 function plan72(d,i,j,m=mode){
  const e=d.x[i],s=e?.s[j],p=m?.plans72?.[i],a=p?.rows?.[j];
  if(!s||!p||p.day!==today()||m.pins[i]||!normal(e,s)||occupied34(s)||!Array.isArray(a)||a.length!==2||!a.every(x=>typeof x==="string")||!pair72(...a)||p.layout!==layout72(e))return null;
  return [number(a[0]),number(a[1])];
 }
 function tidy72(d,m){
  m.plans72=d.x.map((e,i)=>{
   const rows=e.s.map((_,j)=>plan72(d,i,j,m));
   return rows.some(Boolean)?{day:today(),layout:layout72(e),rows}:null;
  });
  return !!(m.order.length||m.pins.some(Boolean)||m.plans72.some(Boolean));
 }
 function editor72(d,m,dlg,say,dirty){
  const i=at?.[0],e=d.x[i];
  if(!e||unitOf(e.n)!=="回")return;
  const ids=e.s.map((s,j)=>j).filter(j=>normal(e,e.s[j])&&!occupied34(e.s[j]));
  if(!ids.length)return;
  const box=document.createElement('details'),day=today();
  box.id="plan72";
  const row=j=>{
   const v=plan72(d,i,j,m)||["",""];
   return '<div class="ps72row"><b>'+(j+1)+'</b>'+v.map((x,k)=>'<input type="text" inputmode="'+(k?'numeric':'decimal')+'" maxlength="10" autocomplete="off" placeholder="–" aria-label="'+(j+1)+'組目の'+(k?'回数':'重量 kg')+'" value="'+esc(x)+'">').join("")+'<button type="button" data-p72="erase" aria-label="'+(j+1)+'組目の予約を消す">×</button></div>';
  };
  const action=(op,title)=>'<button type="button" data-p72="'+op+'">'+title+'</button>';
  box.innerHTML='<summary>残りセットを予約<small>'+esc(e.n)+' ・ 空き'+ids.length+'組</small></summary>'+
   '<p>通常セットの候補を先に作れます。自重は0kg。未着手の予約は履歴に入りません。</p>'+
   '<div class="ps72bar">'+action("current","今の数字で揃える")+action("previous","前回から")+'</div>'+
   '<div class="ps72row ps72heading"><b>組</b><b>重量 kg</b><b>回数</b></div>'+ids.map(row).join("")+
   '<div class="ps72bar">'+(ids.length>1?action("same","先頭に揃える"):"")+action("reset","元に戻す")+action("clear","全て消す")+'</div>'+
   '<small>下の「この設定で進める」で反映します。予約と重量固定は同じ種目には使えません。</small>';
  dlg.querySelector('.tip51').after(box);
  const fields=[...box.querySelectorAll('.ps72row:not(.ps72heading)')].map(el=>[...el.querySelectorAll('input')]);
  const read=row=>row.map(el=>el.value.trim()),init=fields.map(read);
  const put=(row,a)=>row.forEach((el,k)=>el.value=a?.[k]??"");
  const warn=(error,n)=>{
   box.open=true;say(error);
   if(n!=null)fields[n][0].focus();
   return false;
  };
  box.addEventListener("click",ev=>{
   const b=ev.target.closest('[data-p72]');if(!b)return;
   const op=b.dataset.p72;
   const display=[$("fv0").value,$("fv1").value];
   if(op==="current"||op==="same"){
    const a=op==="current"?display:read(fields[0]);
    if(!pair72(...a))return warn((op==="same"?"先頭":"今の組")+"の重さと回数を両方入れてください。自重は0kgです。");
    fields.forEach(f=>put(f,a.map(number)));
   }else if(op==="previous"){
    const data=lastOf(e.n,gxOld(d,logs()))?.s.filter(s=>!kindOf(s[2]))||[];
    const list=ids.map(j=>data[e.s.slice(0,j).filter(s=>normal(e,s)).length]);
    if(!list.some(x=>x&&pair72(x[0],x[1])))return warn("同じ順番の通常セットがありません。");
    fields.forEach((f,n)=>{if(list[n]&&pair72(list[n][0],list[n][1]))put(f,list[n])});
   }else if(op==="erase")put([...b.parentElement.querySelectorAll("input")],null);
   else fields.forEach((f,n)=>put(f,op==="reset"?init[n]:null));
   dirty();say("");
  });
  return ()=>{
   if(day!==today())return warn("日付が変わりました。閉じて現在の下書きを確認してください。");
   const rows=e.s.map(()=>null);
   for(const [n,f] of fields.entries()){
    const a=read(f);if(!a.some(present))continue;
    if(m.pins[i])return warn("この種目の重量固定を解除するか、予約を消してください。");
    if(!pair72(...a))return warn((ids[n]+1)+"組目の重さ（0〜999kg、小数2桁まで）と回数（1〜999の整数）を確認してください。",n);
    rows[ids[n]]=a.map(number);
   }
   m.plans72[i]={day,layout:layout72(e),rows};return true;
  };
 }
 function pinInput(d,i,j,el){
  if(el.id!=="fv1")return;
  if(!present(el.value)){
   if(el.dataset.auto51&&el.dataset.auto51===d.x[i].s[j][0])d.x[i].s[j][0]="";
   delete el.dataset.auto51;return;
  }
  const w=pin(d,i,j)||(usable(d,mode)&&plan72(d,i,j)?.[0]);
  // 入力中に一覧へ移っても、固定した重さを前回の別の重さで補完させない。
  if(w&&$("fv0")?.value===w){d.x[i].s[j][0]=w;el.dataset.auto51=w}
 }
 function turn(d,i,m=mode,skip=-1){
  const order=m?.order||[],p=order.indexOf(i);
  if(p<0)return null;
  for(let a=1;a<=order.length;a++){
   const k=(p+a)%order.length,n=order[k],j=d.x[n].s.findIndex((s,h)=>!s[2]&&(n!==i||h!==skip));
   if(j>=0)return [n,j];
  }
  return null;
 }
 const samePhase=(d,i,n)=>mode.round&&i!==n&&mode.order.indexOf(i)>=0&&mode.order.indexOf(n)>mode.order.indexOf(i);
 function advance(d,i,j,fallback){
  if(!usable(d,mode)){rest41.after(d,i,j,fallback);return fallback}
  const follow=turn(d,i)||fallback;
  last.push({pos:[i,j],sig:stamp(d.x[i].s[j]),name:d.x[i].n,layout:stamp(d.x.map(x=>x.s.length))});
  if(last.length>30)last.shift();
  cursor(d,follow);
  if(follow&&samePhase(d,i,follow[0]))rest41.finish("次の組");
  else rest41.after(d,i,j,follow);
  return follow;
 }
 function rolled(d,i,j){
  if(!usable(d,mode))return;
  if(last.at(-1)?.pos.join(':')===i+':'+j)last.pop();else last=[];
  cursor(d,[i,j]);lock=0;
 }
 function liveHint(d,i,j){
  if(!usable(d,mode))return "";
  const w=pin(d,i,j),n=mode.order.indexOf(i),follow=turn(d,i,mode,j);
  const desc=[];
  if(n>=0)desc.push(ord(n)+" ／ "+mode.order.length+"種目");
  const planned=plan72(d,i,j);
  if(planned)desc.push("予定 "+planned[0]+"kg × "+planned[1]+"回");
  if(w)desc.push("固定 "+w+"kg");
  if(follow)desc.push("次 "+d.x[follow[0]].n+" "+(follow[1]+1)+"組目");
  return desc.length?'<small class="hint51">'+esc(desc.join(" ・ "))+'</small>':"";
 }
 function configure(d){
  if($("panel51")||!eligible(d))return;
  const snap=stamp(d),m=usable(d,mode)?copy(mode):{at:d.at,shape:shape(d),order:[],round:false,pins:d.x.map(()=>"")};
  const dlg=document.createElement("dialog");
  dlg.id="panel51";dlg.setAttribute("aria-label","セットの進め方");
  const available=d.x.map((e,i)=>i).filter(i=>ongoing(d,i)>=0);
  const selected=available.filter(i=>m.order.includes(i));
  const canPair=available.length>1;
  // すでに終わった種目は再設定時に含めず、未完了の種目だけを扱う。
  m.order=selected.length>1?m.order.filter(i=>selected.includes(i)):[];
  const selectable=available.filter(i=>unitOf(d.x[i].n)==="回"&&d.x[i].s.some(s=>!s[2]&&!kindOf(s[3])));
  const defaults=d.x.map((ex,i)=>{
   const j=ongoing(d,i),row=ex.s[j];
   if(!row)return "";
   const done=ex.s.slice().reverse().find(s=>s[2]&&normal(ex,s)&&allowed(s[0]));
   const current=at?.[0]===i&&unitOf(ex.n)==="回"&&normal(ex,ex.s[at[1]])?$("fv0")?.value:"";
   const value=[current,normal(ex,row)?row[0]:"",done?.[0]].find(allowed);
   return value!==undefined?number(value):"";
  });
  let changed=false;
  tidy72(d,m);
  dlg.innerHTML=`<header><b>セットの進め方</b>${btn('close','閉じる')}</header>
   <section><p class="tip51">今回の下書きだけに適用します。入力済みの数字や、保存する種目の順番は変わりません。</p>
   ${canPair?`<h3>交互に記録する</h3><p>回す順に2〜4種目を選びます。「できた」で次の種目へ進みます。</p>
     <div id="pick51"></div><div id="route51"></div>
     <label class="round51"><input type="checkbox" id="round51"${m.round?' checked':''}><span>休憩タイマーは1周ごとに開始<small>周回中の自動開始を省きます。周の終わりは通常の休憩設定に従います。</small></span></label>`:
    '<small>2種目以上で交互入力が使えます。</small>'}
    ${selectable.length?`<h3>重量を固定して回数だけ入力</h3><p>空の通常セットに使う重さです。自重は0kg。アップ、補助、ドロップには使いません。</p>
    ${selectable.map(i=>`<div class="pin51"><label for="kg51_${i}">${display(i,d.x[i])}${ongoing(d,i)>=0&&occupied34(d.x[i].s[ongoing(d,i)])?'<small>入力途中の組はそのまま</small>':''}</label>
       <div><input id="kg51_${i}" data-kg51="${i}" type="text" inputmode="decimal" autocomplete="off" maxlength="12" placeholder="指定なし" value="${esc(m.pins[i])}"><span>kg</span></div>
       ${btn('pin:'+i,'','pinAction51')}</div>`).join('')}`:''}
    <p class="tip51">同じタブで使う設定です。種目の入れ替えや追加で解除されます。セット数が異なる場合、終了した種目は飛ばします。</p></section>
    <footer><p role="status" id="msg51"></p><div>${btn('clear','設定を解除')+btn('apply','この設定で進める','solid51')}</div></footer>`;
  document.body.append(dlg);
  const say=s=>{$("msg51").textContent=s};
  const save72=editor72(d,m,dlg,say,()=>{changed=true});
  function route(){
   if(!canPair)return;
   $("pick51").innerHTML=available.map(i=>{
    const e=d.x[i],n=m.order.indexOf(i),left=e.s.filter(s=>!s[2]).length;
    return btn('pick:'+i,`<strong>${n<0?'＋':ord(n)}</strong><span>${display(i,e)}</span><small>残り ${left}組</small>`,'',`aria-pressed="${n>=0}"`);
   }).join('');
   const box=$("route51");
   $("round51").disabled=m.order.length<2;
   if(!m.order.length){box.innerHTML='<small>今は1種目ずつ記録します。</small>';return}
   if(m.order.length===1){box.innerHTML='<small>もう1種目選んでください。</small>';return}
   const rows=m.order.map(i=>d.x[i].s.filter(s=>!s[2])),queue=[];
   for(let z=0;z<Math.max(...rows.map(a=>a.length))&&queue.length<8;z++)rows.forEach((a,p)=>{if(a[z])queue.push(ord(p))});
   const count=rows.reduce((v,a)=>v+a.length,0);
   box.innerHTML=`<b>${queue.slice(0,8).join(' → ')}${count>8?' …':''}</b>
    <div>${btn('rotate','先頭を交代')+btn('solo','交互をやめる')}</div>`;
  }
  function pinControl(i){
   const v=$("kg51_"+i).value;
   const b=dlg.querySelector('[data-flow51="pin:'+i+'"]');
   b.textContent=present(v)?"解除":defaults[i]?defaults[i]+"kg":"0kg";
   b.setAttribute("aria-label",d.x[i].n+"　"+b.textContent);
  }
  route();selectable.forEach(pinControl);
  const dismiss=()=>{if(!changed||confirm("まだ反映していない設定を破棄しますか？"))dlg.close()};
  dlg.oncancel=e=>{e.preventDefault();dismiss()};
  const exit=()=>dlg.close();
  window.addEventListener("hashchange",exit);
  dlg.onclose=()=>{window.removeEventListener("hashchange",exit);dlg.remove()};
  dlg.oninput=ev=>{
   changed=true;say("");
   if(ev.target.hasAttribute('data-kg51'))pinControl(+ev.target.dataset.kg51);
  };
  dlg.onclick=ev=>{
   const b=ev.target.closest('[data-flow51]');if(!b)return;
   const [op,index]=b.dataset.flow51.split(':'),i=+index;
   if(op==="close")return dismiss();
   if(op==="pick"||op==="rotate"||op==="solo"){
    if(op==="solo")m.order=[];
    else if(op==="rotate")m.order.push(m.order.shift());
    else if(m.order.includes(i))m.order.splice(m.order.indexOf(i),1);
    else if(m.order.length===4)return say("一度に4種目までです。外す種目をタップしてください。");
    else m.order.push(i);
    changed=true;say("");route();return;
   }
   if(op==="pin"){
    const el=$("kg51_"+i);el.value=present(el.value)?"":defaults[i]||"0";
    changed=true;say("");pinControl(i);return;
   }
   if(!['apply','clear'].includes(op))return;
   if(failed||stamp(draft())!==snap)return say("下書きが変わりました。閉じて現在の入力を確認してください。");
   if(op==='apply'){
    if(m.order.length===1)return say("交互にする種目をもう1つ選ぶか、選択を外してください。");
    m.pins=d.x.map(()=>"");
    for(const i of selectable){
     const el=$("kg51_"+i),x=el.value;
     if(!present(x))continue;
     if(!allowed(x)){el.focus();return say("重さは0〜999kg、小数第2位までです。")}
     if(i!==at?.[0]&&m.plans72[i]){el.focus();return say(d.x[i].n+'はセット予約中です。種目を切り替えてから予約を解除してください。')}
     m.pins[i]=number(x);
    }
    if(save72&&!save72())return;
    m.round=!!(m.order.length&&$("round51")?.checked);
   }
   if(op==='clear'||!tidy72(d,m)){
    reset();reason="1種目ずつの通常入力に戻しました。";
   }else{
    const start=m.order[0];
    if(start!==undefined)at=[start,ongoing(d,start)];
    m.cursor=at?.slice()||null;
    mode=m;
    if(!persist())reason="この画面内だけで適用します。タブの設定を保存できませんでした。";
   }
   xopen="";dlg.close();redoLog(0);
  };
  dlg.showModal();
 }
 let target=null;
 const finger=(d,i,j)=>{
  const s=d?.x[i]?.s[j];
  return s&&stamp([d.at,d.d,d.x[i].n,d.x[i].s.length,s[0],s[1],s[2],kindOf(s[3])]);
 };
 function updated(d,i,j){
  if(target?.i===i&&target.j===j&&target.at===d.at)target.sig=finger(d,i,j);
 }
 function mount(d){
  target=null;
  const box=$("logBox"),card=box.querySelector(".focus .fcard"),fast=box.querySelector("[data-next37]"),ok=card?.querySelector("[data-fok]");
  if(!card||!fast||!eligible(d))return;
  const settings=usable(d,mode),back=card.querySelector("[data-fback]");
  const status=document.createElement("div");
  status.className="flowMsg51";status.setAttribute("role","status");
  const say=text=>{status.textContent=text};
  if(ok)ok.after(status);else card.append(status);
  if(reason){say(reason);reason=""}
  if(settings&&back&&last.length){
   const prev=last.at(-1);
   back.textContent="直前を直す";
   back.setAttribute("aria-label",prev.name+" "+(prev.pos[1]+1)+"組目を直す");
   back.addEventListener("click",ev=>{
    ev.stopPropagation();
    const o=draft(),[a,b]=prev.pos;
    if(!usable(o,mode)||prev.layout!==stamp(o.x.map(x=>x.s.length))||prev.name!==o.x[a]?.n||stamp(o.x[a]?.s[b])!==prev.sig){
     say("直前の組が変更されました。一覧で確認してください。");return;
    }
    o.x[a].s[b][2]=0;saveDraft(o);
    if(failed)return say("端末の空き容量を確認してください。");
    rolled(o,a,b);at=[a,b];xopen="";rest41.undo(o,a,b);redoLog(0);
   });
  }
  if(!ok||!at)return;
  const [i,j]=at,e=d.x[i],s=e.s[j],unit=unitOf(e.n);
  if(!s)return;
  target={at:d.at,i,j,sig:finger(d,i,j)};
  cursor(d,at);
  const stale=()=>{
   say("下書きが別の画面で変わりました。");
   const refresh=document.createElement("button");
   refresh.type="button";refresh.textContent="最新の下書きを開く";
   refresh.onclick=()=>{at=null;xopen="";redoLog(0)};
   status.append(refresh);
  };
  const fresh=o=>!!o&&!!target&&target.sig===finger(o,i,j)&&shape(o)===shape(d)&&!o.ed&&!gxPast(o);
  const row=document.createElement("div");row.className="flowBar51";
  const count=settings?mode.order.length:0,kg=settings&&mode.pins[i];
  const planned=settings&&mode.plans72?.some(Boolean),suggested=planned&&plan72(d,i,j);
  const offer=unit==="回"&&e.s.some(x=>normal(e,x)&&!occupied34(x));
  row.innerHTML=btn("open",`<b>${count?count+"種目を交互に":planned?"セット予約中":settings?"重量固定中":"セットの進め方"}</b><small>${settings?(count&&mode.round?"周回ごとに休憩 ・ ":"")+"設定を変更 ›":offer?"予約・交互・重量固定 ›":"交互入力・重量固定　›"}</small>`,"flowOpen51");
  fast.before(row);row.append(fast);fast.classList.add('hand51');
  fast.innerHTML='<b>次の1組</b><small>前回を見て入力　›</small>';
  row.firstElementChild.onclick=()=>{const o=draft();if(!fresh(o))return stale();configure(o)};
  const sub=card.querySelector(".fsub");
  if(sub){
   const tools=document.createElement('details');tools.className='flowTools51';
   tools.innerHTML='<summary>セットの種類・変更・取り消し</summary><div></div>';
   for(const child of [...sub.children])if(!child.matches("[data-fback],[data-ladd]"))tools.lastElementChild.append(child);
   if(tools.lastElementChild.childElementCount)sub.after(tools);
  }
  const pic=card.querySelector(".fpic");
  if(pic){
   const notes=pic.querySelectorAll(".note");
   if(notes[1]&&notes[1].textContent.length>45){
    const fold=document.createElement("details");fold.className="history51";fold.innerHTML="<summary>前回のセットを見る</summary>";
    notes[1].before(fold);fold.append(notes[1]);
   }
  }
  const w=$("fv0"),r=$("fv1"),pinned=pin(d,i,j);
  // 通常入力でも同じ画面を素早く2回押したときに、次の候補まで完了させない。
  function blocked(ev,text){
   ev.stopPropagation();ev.preventDefault();say(text);
  }
  function guard(ev){
   if(fresh(draft())){say('');return}
   ev.stopPropagation();stale();
  }
  for(const el of [w,r])el?.addEventListener('input',guard);
  function wrong(ev,text,input){
   blocked(ev,text);input?.focus({preventScroll:true});
  }
  if(suggested){
   w.value=suggested[0];r.value=suggested[1];
   const badge=document.createElement("div");badge.className="planBadge72";
   badge.innerHTML='<span>予定 <b>'+suggested[0]+'kg × '+suggested[1]+'回</b></span>'+btn("skip72","この組の予約を解除");
   w.closest('.stepper').before(badge);
   badge.querySelector("button").onclick=()=>{
    if(!fresh(draft()))return stale();
    mode.plans72[i].rows[j]=null;persist();redoLog();
   };
   const edited=()=>{badge.querySelector('button')?.remove();badge.querySelector('span').textContent='予定 '+suggested[0]+'kg × '+suggested[1]+'回　入力を優先します'};
   w.addEventListener('input',edited,{once:true});r.addEventListener('input',edited,{once:true});
  }
  if(pinned){
   w.value=pinned;r.value="";
   const step=w.closest('.stepper');
   const badge=document.createElement("div");badge.className="badge51";
   badge.innerHTML=`<span>固定 <b>${pinned} kg</b></span>${btn("override","この組だけ変更") }`;
   step.before(badge);step.hidden=true;
   const reveal=()=>{step.hidden=false;badge.remove();delete r.dataset.auto51};
   badge.querySelector('button').onclick=()=>{reveal();w.focus({preventScroll:true});w.select()};
   w.addEventListener('input',reveal);
   const prev=e.s.slice(0,j).reverse().find(z=>z[2]&&normal(e,z)&&!rowCheck34(z,unit));
   const prior=lastOf(e.n,gxOld(d,logs())),same=sameSet(prior,j,"",e);
   const base=Number(prev?.[1]||same?.[1]||0),start=Math.max(1,Math.min(995,Math.round(base)-2));
   const choices=base>0?Array.from({length:5},(_,q)=>start+q):[5,8,10,12,15];
   const taps=document.createElement("div");taps.className="rep51";taps.setAttribute("aria-label","回数を入れる");
   taps.innerHTML=choices.map(n=>btn("rep:"+n,n+"回","","aria-pressed='false'")).join("");
   taps.onclick=ev=>{
    const pick=ev.target.closest("button");if(!pick)return;
    if(!fresh(draft()))return stale();
    r.value=pick.dataset.flow51.split(":")[1];
    r.dispatchEvent(new Event("input",{bubbles:true}));
   };
   r.oninput=()=>{for(const b of taps.children)b.setAttribute("aria-pressed",String(calcNum33(r.value)===Number(b.dataset.flow51.split(':')[1])))};
   r.closest(".stepper").after(taps);
  }else if(kg&&normal(e,s)&&occupied34(s)){
   const note=document.createElement("small");note.className="kept51";note.textContent="入力途中の組です。固定重量より入力を優先しています。";w.closest('.stepper').before(note);
  }
  if(settings){
   const follow=turn(d,i,mode,j);
   const rank=mode.order.indexOf(i);
   if(rank>=0){
    const n=follow?.[0];
    const active=document.createElement("div");active.className="cycle51";
    active.innerHTML=`<b>${ord(rank)} ／ ${count}種目</b><span>${follow?"次は "+ord(mode.order.indexOf(n))+"　"+esc(d.x[n].n)+" "+(follow[1]+1)+"組目":"交互入力の最後の組"}</span>`;
    card.querySelector('.fpic').after(active);
   }
  }
  ok.addEventListener("click",ev=>{
   const o=draft();
   if(!fresh(o)){ev.stopPropagation();return stale()}
   if(performance.now()<lock)return blocked(ev,"続けて押したため次の組は未完了です。");
   const W=w.value.trim(),R=r.value.trim(),ext=o.x[i].s[j][3]||0;
   if(!present(R))return wrong(ev,unit==="回"?"実際の回数を入れてください。":"実際の時間を入れてください。",r);
   const error=rowCheck34([W,R,0,ext],unit);
   if(error)return wrong(ev,error,errWeight(W)?w:r);
   if(!settings){lock=performance.now()+460;return}
   ev.stopPropagation();
   if(pinned&&!present(W)){say("重さを確認してください。自重は0を入力します。");w.focus({preventScroll:true});return}
   o.x[i].s[j]=[W,String(Math.round(nf(R))),0,ext];
   if(!fillKind(o.x[i],j,gxOld(o,logs()))){needDrop(o,i,j);updated(o,i,j);say("落とした段の回数を確認してください。");return}
   o.x[i].s[j][2]=1;saveDraft(o);
   if(failed)return say("下書きを保存できませんでした。端末の空き容量を確認してください。");
   at=advance(o,i,j,openSet(o,i));xopen="";lock=performance.now()+480;redoLog(0);
  });
 }
 const errWeight=v=>present(v)&&!allowed(v);
 return {mount,prepare,pin,pinInput,updated,advance,rolled,liveHint,planned:(d,i,j)=>usable(d,mode)?plan72(d,i,j):null,alternating:d=>usable(d,mode)&&!!mode.order.length};
})();
// 同じタブの「器具待ち」。下書き・種目順・マイセットには書き込まない。
const waitLift70=(()=>{
 const key='mp-lift-wait70';
 const id=d=>JSON.stringify([d.at,d.x.map(e=>e.n)]);
 const first=(d,i)=>d.x[i].s.findIndex(s=>!s[2]);
 const enabled=d=>!!d&&d.x.length>1&&!gxPast(d)&&!flow51.alternating(d);
 let held=null;
 try{held=JSON.parse(sessionStorage.getItem(key))}catch{}
 function store(){
  try{if(held)sessionStorage.setItem(key,JSON.stringify(held));else sessionStorage.removeItem(key)}catch{}
 }
 function read(d){
  if(!held)return [];
  if(!enabled(d)||held.id!==id(d)||!Array.isArray(held.rows)||!held.rows.every(i=>Number.isInteger(i)&&d.x[i])){
   held=null;store();return [];
  }
  const rows=held.rows.filter(i=>first(d,i)>=0);
  if(rows.length!==held.rows.length){
   held=rows.length?{id:held.id,rows}:null;store();
  }
  return rows;
 }
 // 先に通常の種目を回し、空き待ちだけが残ったら保留した順に案内する。
 function next(d,from,skip=-1){
  const rows=read(d);
  if(skip<0&&!rows.length)return null;
  for(let q=0;q<d.x.length;q++){
   const i=(from+q)%d.x.length;
   if(i===skip||rows.includes(i))continue;
   const j=first(d,i);
   if(j>=0)return [i,j];
  }
  if(skip<0&&rows.length)return [rows[0],first(d,rows[0])];
  return null;
 }
 function beforeSave(d){
  const rows=read(d);
  if(!rows.length)return true;
  const entered=rows.some(i=>d.x[i].s.some(s=>!s[2]&&String(s[1]).trim()));
  return confirm('器具待ちで未完了の種目があります。\n'+rows.map(i=>d.x[i].n).join('、')+'\n'+
   (entered?'「できた」を押していない組も、回数や時間を入力した分は記録に入ります。':'空欄のセットは記録に入りません。')+'このまま終了して保存しますか？');
 }
 function mount(d){
  const rows=read(d);
  if(!enabled(d)||!oneByOne(d)||!at||failed)return;
  const card=$('logBox').querySelector('.focus .fcard'),sub=card?.querySelector('.fsub');
  if(!sub)return;
  const [i,j]=at,signature=id(d),sizes=d.x.map(e=>e.s.length).join();
  const before=next(d,i+1,i);
  if(!before&&!rows.length)return;
  const warn=msg=>{card.querySelector('.flowMsg51').textContent=msg};
  const travel=(target)=>{
   const o=draft();
   if(failed||!enabled(o)||id(o)!==signature||o.x.map(e=>e.s.length).join()!==sizes||!oneByOne(o)||at?.[0]!==i||at[1]!==j||o.x[i].s[j][2]){
    warn('下書きの変更や保存状態を確認してから、もう一度開いてください。');return;
   }
   const live=read(o);
   let pos;
   if(target===null){
    pos=next(o,i+1,i);
    if(!pos||pos[0]!==before[0]){warn('次の種目が変わりました。一覧で確認してください。');return}
    held={id:signature,rows:[...live.filter(x=>x!==i),i]};
   }else{
    if(!live.includes(target)){warn('待っていた種目の状態が変わりました。一覧で確認してください。');return}
    pos=[target,first(o,target)];
    const remaining=live.filter(x=>x!==target);
    held=remaining.length?{id:signature,rows:remaining}:null;
   }
   // 休憩中なら、時間と取り消し元を保ったまま次の組の案内も切り替える。
   const map=new Map();
   o.x.forEach((e,a)=>e.s.forEach((s,b)=>map.set(a+':'+b,s[2]?{i:a,j:b,done:true}:{i:pos[0],j:pos[1],done:false})));
   store();at=pos;xopen='';rest41.relink44(o,map);redoLog(0);
  };
  if(before){
   const b=document.createElement('button');b.type='button';b.className='wait70';
   b.textContent='器具待ち ›';b.setAttribute('aria-label','器具待ち。今の入力を残して'+d.x[before[0]].n+'へ');
   b.onclick=()=>travel(null);sub.append(b);
  }
  if(!rows.length)return;
  const strip=document.createElement('div');strip.className='held70';
  strip.setAttribute('role','status');
  for(const n of rows){
   if(n===i){
    const label=document.createElement('div');
    label.innerHTML='<small>器具待ちに戻りました</small><span>続きから入力</span>';
    strip.append(label);
   }else{
    const b=document.createElement('button');b.type='button';b.dataset.resume70=n;
    b.innerHTML='<small>器具待ち</small><b>'+esc(d.x[n].n)+'</b><span>戻る ›</span>';
    b.onclick=()=>travel(n);strip.append(b);
   }
  }
  card.prepend(strip);
 }
 return {next,mount,beforeSave};
})();
function drawLog(msg) {
  OWN = null; const d = draft(), xs = logs(), on = LT === "log" && !!d;
  if(LT==="log")flow51.prepare(d);
  $("logTabs").innerHTML = [["log", "今日"], ["myset", "マイセット"], ["moves", "種目"], ["past", "記録"]].map(([k, l]) => `<a href="#${k}"${k === LT ? ' aria-current="page"' : ""}>${l}</a>`).join("");
  $("logBox").innerHTML = (msg || "") + (!msg && (LT==="past" || !d && LT!=="moves" && LT!=="myset") ? `<div class="go32"><button type="button" data-tools="day32">今日の記録<small>履歴カレンダー　›</small></button><button type="button" data-tools="story" data-s31="gym" data-m32="1">ストーリー<small>動画・画像を作る　›</small></button></div>` : "") + (LT === "myset" ? (mpUnlocked()?mysetHtml():`<div class="sec">${mpOffer("myset")}</div>`) : LT === "moves" ? movesHtml() : LT === "past" ? summary(xs) : d ? (oneByOne(d) ? focusCard(d, gxOld(d, xs)) : editor(d, gxOld(d, xs))) : starter(xs,(msg && xs.length && xs[xs.length - 1].d === today() || !xs.length && !mySets().s.length && !Object.keys(b3()).length ? "" : nowCard(xs))));
  if(LT==="log"&&!msg)$("logBox").insertAdjacentHTML("afterbegin",liftLink35());
  if(on){logControls34(d,xs);next37.mount(d,xs);gym44.mount(d)} else if(LT==="past")records34(xs);
  if(LT==="log"&&(!d||!gxPast(d))){
    const anchor=$("logBox").querySelector('[data-lift35="open"]')||$("logBox").firstElementChild;
    if(anchor)anchor.insertAdjacentHTML("afterend",'<button type="button" class="r41entry" data-r41="open"><svg width="19" height="21" viewBox="0 0 20 22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="13" r="8"/><path d="M7 1h6m-3 0v4m0 3v5l3 2m2-8 3-3"/></svg><b>休憩タイマー</b><small>合図・自動開始・履歴 ›</small></button>');
  }
  liftLayout48(d,msg);
  if(on){flow51.mount(d);waitLift70.mount(d);records71.inSet(d)}
  if(on&&!msg&&!gxPast(d)&&!failed){
    $("logBox").insertAdjacentHTML("afterbegin",calcMenu69.dock(true));
    $("logBox").querySelector(".during69").addEventListener("click",ev=>{
      if(failed&&ev.target.closest("a")){
        ev.preventDefault();
        const warning=$("logErr");
        if(warning){warning.hidden=false;warning.scrollIntoView({block:"center"})}
      }
    });
  }
  if(LT==="log"){window.side54.mount(d);window.turn58.mount(d);machine59.mount()}
  $("v-log").classList.toggle("doing", on); stayOn(); figs();
}
// まず入力、次に道具。実行中の下書きや各ツール固有のイベントは移動だけで残す。
function liftLayout48(d,msg){
  const box=$("logBox"), is=LT==="log";
  box.classList.toggle("bench48",is);
  box.classList.toggle("doing48",is&&!!d);
  if(!is)return;
  const q=sel=>box.querySelector(sel), timer=q(".r41entry"), challenge=q('[data-lift35="open"]');
  if(d){
    const card=q(".sec.focus")||q(".sec");
    if(!card)return;
    const next=q("[data-next37]"), tidy=q("[data-gym44]"), desk=q("#gymDesk34");
    const tail=card.querySelector(".exgo,.addbtn,[data-lend]");
    if(desk&&tail)tail.before(desk);
    if(tidy&&tail)tail.before(tidy);
    if(next&&!msg)card.before(next);
    if(challenge&&!live35())box.append(challenge);
    if(timer){
      const bar=document.createElement("div");
      bar.className="pair48";
      const focus=card.querySelector(".fcard"), list=card.querySelector('[data-fview="one"]');
      if(focus){
        const sequence=card.querySelector(".exgo"), hint=sequence?.nextElementSibling;
        if(sequence){
          if(hint?.classList.contains("note"))hint.remove();
          focus.after(sequence);sequence.after(bar);
        }else focus.after(bar);
        const quick=card.querySelector(".tyrest");
        if(quick){
          const fold=document.createElement("details");
          fold.className="qrest70";fold.innerHTML="<summary>すぐに休憩　1〜3分</summary>";
          bar.after(fold);quick.querySelector("span")?.remove();fold.append(quick);
        }
      }
      else if(list)list.after(bar);
      else card.append(bar);
      bar.append(timer);
    }
    return;
  }
  const start=q(".start48");
  if(!start)return;
  const compare=start.querySelector('[data-tools="trial"]');
  if(compare){compare.textContent="同じ条件の日を比較";start.querySelector(".trends65")?.prepend(compare)}
  const plan=q(".plan48");
  if(plan)plan.querySelector("summary span").textContent=plan.querySelector("h2")?.textContent||"";
  const day=q(":scope > .go32");
  if(day)q(".after48").append(day);
  const tools=q(".pair48");
  if(timer&&timer.parentElement!==tools)tools.append(timer);
  if(challenge){
    if(live35())start.querySelector(".entry65").after(challenge);
    else q("#l65Plan .make48").append(challenge);
  }
}

// 直近の種目に絞る。前回の数字は比較用で、下書きには写さない。
function recentMoves65(xs){
  const list=[],seen=new Set(),day=today();
  const recent=xs.filter(l=>l.k==="g"&&l.d<=day).reverse().sort((a,b)=>b.d-a.d);
  for(const l of recent){
    for(const [n] of l.x){
      if(!n.trim()||seen.has(n))continue;
      seen.add(n);
      const set=l.x.filter(e=>e[0]===n).flatMap(e=>e[1]).find(s=>!kindOf(s[2]));
      const text=set?(set[0]?set[0]+"kg × ":"")+set[1]+unitOf(n):"通常セットなし";
      list.push({n,text,id:l.id,d:l.d});
      if(list.length===6)return list;
    }
  }
  return list;
}
function recentStart65(xs){
  const list=recentMoves65(xs);
  if(!list.length)return "";
  const row=({n,text,id,d})=>`<button type="button" data-l65recent="${esc(n)}" data-l65id="${esc(id)}" aria-label="${esc(n)}だけで記録を始める。${dstr(d)}　${esc(text)}">
    <b>${esc(n)}</b><small>${esc(dstr(d).split("（")[0])}　${esc(text)}</small></button>`;
  const grid=items=>`<div class="moves65">${items.map(row).join("")}</div>`;
  return `<section class="recent65" aria-labelledby="recent65label"><div class="caption65"><h3 id="recent65label">最近の種目</h3>${xs.some(l=>l.k==="g"&&l.d>=today()-89&&l.d<=today())?'<button type="button" data-tools="sequence72">履歴から組む　›</button>':'<small>1種目で始める</small>'}</div>
    ${grid(list.slice(0,2))}
    ${list.length>2?`<details><summary>ほかの${list.length-2}種目</summary>${grid(list.slice(2))}</details>`:""}
    </section>`;
}
// 別画面から始めた記録、保存に失敗した下書き、計時中の休憩を保護する。
function begin65(b,name,items){
  if(location.hash!=="#log"||LT!=="log"||!b.isConnected||!items.length)return;
  const message=$("l65Message");
  const explain=t=>{if(message){message.textContent=t;message.scrollIntoView({block:"center"})}};
  try{
    const raw=localStorage.getItem(DK);
    if(raw!==null&&raw!=="null"){
      if(draft()){
        drawLog();
        const out=$("logOut");
        if(out)out.textContent="書きかけの記録が見つかりました。続きから入力できます。";
      }else explain("下書きの状態を確認できないため、上書きせずに止めました。");
      return;
    }
  }catch{return explain("この端末の下書きを読み込めません。保存先を確認してください。")}
  if(!startLog(name,items,"",true,true))explain("下書きを作成できません。ほかの画面の記録と端末の空き容量を確認してください。");
}
function starter(xs,rec48 = "") {
  const S = mySets(), mine = new Set(S.s.map(s => s.n)), ready = S.s.filter(s => s.x.length), left = xs.length - load("muscle-paper-bk", { n: 0 }).n;
  const same = [...new Map(xs.filter(l => l.k === "g" && l.d<=today() && !mine.has(l.n)).map(l => [l.n, l])).values()].reverse().sort((a, b) => b.d - a.d).slice(0, 4);
  const last=same[0];
  const repeat=(l,main)=>`<button type="button" class="repeat48" data-lagain="${esc(l.id)}"><span><small>${main?"まとめて開始 ・ ":""}${dstr(l.d).split("（")[0]}　${l.x.length}種目</small><b>${esc(l.n)}</b></span><span aria-hidden="true">›</span></button>`;
  const notebook=tyIco('<path d="M4 20l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L8 19zM14 7l3 3M12 20h8"/>');
  const head=(ic,label,hint)=>`<summary>${desk29.ico(ic)}<span><b>${label}</b><small>${hint}</small></span></summary>`;
  return `<div class="start48 start65">
    <div class="head48"><h2>今日のトレ記録</h2><span>${dstr(today())}</span></div>
    <div class="entry65 entry68">
      <button type="button" data-lnew="1">${tyIco('<path d="M4 7v10M8 4v16M16 4v16M20 7v10M1 12h3m4 0h8m4 0h3"/>')}<span><b>種目を選ぶ</b><small>イラストから記録</small></span></button>
      <a class="note48" href="#note">${notebook}<span><b>手書きノート</b><small>${typeof ntDraft73==='undefined'?'指で 100 × 3':esc(ntDraft73.hint())}</small></span></a>
    </div>
    ${calcMenu69.dock()}
    <p id="l65Message" role="status"></p>
    ${recentStart65(xs)}
    ${last?`<div class="last48 last68">${repeat(last,true)}<button class="sel68" type="button" data-again68="${last.d}" data-workout68="${esc(last.id)}">種目を編集</button></div>`:""}
    ${ready.length||same.length>1?`<details class="menu48"><summary>${ready.length?"自分のセット":""}${ready.length&&same.length>1?"・":""}${same.length>1?"ほかの履歴から始める":""}</summary>${ready.length?`<div class="btns">${ready.map(s=>yBtn(s)).join("")}</div>`:""}${same.slice(1).map(l=>repeat(l,false)).join("")}</details>`:""}
    ${rec48?`<details class="menu48 plan48"><summary>今日の提案<span></span></summary>${rec48}</details>`:""}
    <div class="head48 support65"><h2>練習ツール</h2><a href="#visit">${desk29.ico("map")}ジム検索</a></div>
    <details class="menu48 fold65 rPaper" id="l65Gear"${typeof rest41!=="undefined"&&rest41.peek()?" open":""}>${head("timer","休憩・補助ツール","タイマー・左右別・交代・マシン")}
      <div class="pair48"></div>
      <div class="gear65 gear69"><button type="button" data-tools="voice">音声ガイド</button><button type="button" data-tools="hub">道具を探す</button></div>
    </details>
    <details class="menu48 fold65" id="l65Plan">${head("book","メニュー・フォーム","相談して組む・動きを見る")}
      ${desk29.strip("gym")}
      <div class="make48">
      <a href="#auto">自動メニュー　›</a>
      ${fitLift40.link("today","今日だけ組み替え ・ 時間と道具")}
      <button type="button" data-dc="quick:gym" class="dcBtn">時短練習　›</button>
      <a href="#more-gym">部位と時間・競技・BIG3など　›</a>
    </div></details>
    <details class="menu48 fold65" id="l65Review">${head("graph","記録の振り返り","履歴・セット比較・ストーリー")}
      <div class="after48"></div>
      <div class="review72"><button type="button" data-tools="records71" data-sport71="gym">マイ記録表</button><button type="button" data-tools="week72">7日一覧</button></div>
      <details class="compare72"><summary>詳しく比較する</summary><div class="trends65"><button type="button" data-tools="split65" data-sport65="gym">セット別の差</button><button type="button" data-dc="insight">前回の練習と比較</button><button type="button" data-tools="week">直近7日と前の7日</button></div></details>
    </details>
  ${left >= 5 ? `<p class="note" style="margin-top:14px">控えを取っていない記録が${left}回分あります。<a class="link" href="#past" data-ty="past:keep">「記録」の「体・控え」</a>で、コピーできます。</p>` : ""}</div>`;
}
function exBlock(e, i, xs) {
  const l = lastOf(e.n, xs);
  return `<div class="day ex" data-ex="${i}"><div class="yhead">${picBtn(e.n)}<div><b>${esc(e.n)}</b>${e.hi ? `<p class="note">${e.hi}回できたら重くする</p>` : ""}${l ? `<p class="note">前回 ${dstr(l.d)}　${esc(setText(l.s, e.n))}</p>` : ""}${e.note ? `<p class="note plannote">${esc(e.note)}</p>` : ""}${gxNoteBox(e.n)}</div></div>
  ${e.s.map((s, j) => { const p = sameSet(l, j, kindOf(s[3]),e) || [String((beforeSet(e, j) || [""])[0]).trim(), ""]; return `<div class="setrow"><button class="xnum" type="button" data-xopen="${i}:${j}" aria-label="${j + 1}セット目の種類を選ぶ">${j + 1}</button><input inputmode="decimal" autocomplete="off" aria-label="${j + 1}セット目の重さ" data-lv="${i}:${j}:0" value="${esc(s[0])}" placeholder="${unitOf(e.n) === "分" ? "なし" : p[0] || "kg"}"><i>kg</i><input inputmode="numeric" autocomplete="off" aria-label="${j + 1}セット目の回数" data-lv="${i}:${j}:1" value="${esc(s[1])}" placeholder="${p[1] || unitOf(e.n)}"><i>${unitOf(e.n)}</i><button class="btn ok" type="button" data-lok="${i}:${j}" aria-pressed="${!!s[2]}">${s[2] ? "できた！" : "できた"}</button></div>${xopen === `${i}:${j}` || kindOf(s[3]) && !s[2] ? kindBox(e, i, j, xs) : cleanKind(s[3]) ? `<p class="note">${esc(setText([[nf(s[0]), Math.round(nf(s[1])), cleanKind(s[3])]]))}</p>` : ""}`; }).join("")}
  <div class="btns"><button class="link" type="button" data-ladd="${i}">＋ 1セット増やす</button><button class="link" type="button" data-lcut="${i}">− 1セット減らす</button><button class="link" type="button" data-lrm="${i}">この種目を外す</button>${gxSwapBtn(e, i)}${tyWarmBtn(e, i)}</div></div>`;
}
function editor(d, xs) {
  return `<div class="sec"><h2>${esc(d.n)}</h2>${d.ed ? `<div class="why on" style="margin-bottom:10px"><b>前の記録を直しています</b><span>「直して保存する」を押すまで、元の記録はそのまま残ります。</span></div>` : ""}${d.x.length && !d.ed ? `<button class="btn" type="button" data-fview="one" style="margin-bottom:10px">1セットずつ大きく表示する</button>` : ""}<p class="note">入力した分はすぐ保存されます。途中で閉じても、続きから書けます。回数だけの種目は、重さを空けたままでOKです。左の番号を押すと、アップ・ドロップ・フォーストを選べます。</p><p class="why on" id="logErr"${failed ? "" : " hidden"}><b>保存できませんでした</b><span>端末の空きが足りないか、プライベートモードです。画面を閉じる前に、記録をコピーしてください。</span></p>
  ${d.x.map((e, i) => exBlock(e, i, xs)).join("")}
  <button class="btn addbtn" type="button" data-lpick="1">＋ 種目を選んで入れる</button>
  <div class="fields" style="margin-top:14px"><label for="logMemo">メモ<input id="logMemo" autocomplete="off" maxlength="200" value="${esc(d.m || "")}" placeholder="調子、気づいたことなど"></label></div>${gxDate(d)}
  <div class="btns" style="margin-top:14px"><button class="btn main" type="button" data-lend="1">${d.ed ? "直して保存する" : "終わって保存する"}</button><button class="btn" type="button" data-ldrop="1">やめる</button></div><p id="logOut" aria-live="polite"></p></div>`;
}
const weekSets = (xs, mon) => { const c = {}; xs.filter(l => l.k === "g" && l.d >= mon && l.d < mon + 7).forEach(l => l.x.forEach(e => { const k = partOf(e[0]) || "etc"; if (k === "cardio") return; c[k] = (c[k] || 0) + real(e[1]).length; })); return c; };
const monOf = n => n - (n + 3) % 7;
// 水泳のタイムや回数を測っただけの記録は、練習の回数に数えない
const isWork = l => !(l.k === "s" && !l.dist && (l.tm || l.sf));
let gname = "", shown = 10, pastTab = "sum"; // pastTab：記録の中のタブ sum・cal・grow・keep（all はぜんぶ出す。テスト用）
function summary(xs) {
  if (!xs.length) return `<div class="sec"><div class="empty">まだ記録はありません。1回書くと、次からは前回の重さが先に入り、伸びが見えるようになります。</div>${bodyBox()}</div>` + backupBox(xs);
  const mon = monOf(today()), c = weekSets(xs.filter(l=>l.d<=today()), mon), ks = Object.keys(c).sort((a, b) => c[b] - c[a]), mx = Math.max(14, ...Object.values(c)), wk = xs.filter(l => l.d >= mon && l.d <= today() && isWork(l)), dist = wk.reduce((a, l) => a + (l.dist || 0), 0);
  const pwk = xs.filter(l => l.d >= mon - 7 && l.d < mon && isWork(l)), pc = weekSets(xs, mon - 7), wkSets = Object.values(c).reduce((a, b) => a + b, 0), prevSets = Object.values(pc).reduce((a, b) => a + b, 0);
  const volOf = ls => ls.reduce((a, l) => a + (l.x || []).reduce((p, e) => p + e[1].reduce((q, s) => q + setVol(s), 0), 0), 0);
  const wkVol = volOf(wk), prevVol = volOf(pwk), diffTxt = (now, prev, u) => prev ? `<span class="wkdiff">先週比 ${now >= prev ? "+" : "−"}${yen(Math.abs(now - prev))}${u}</span>` : "";
  const okParts = ks.filter(k => c[k] >= 10 && PARTS[k]).map(k => partName(k)), lowPart = ks.slice().reverse().find(k => c[k] < 10 && PARTS[k] && k !== "abs");
  const wkTip = okParts.length ? `${okParts.join("・")}は週10セット以上の目安に入っています。${lowPart ? `${partName(lowPart)}（${c[lowPart]}セット）も少しずつ増やす余地があります。` : ""}` : lowPart ? `${partName(lowPart)}は今週${c[lowPart]}セットです。大きくしたい部位は週10〜14セットが目安です。` : "";
  const byDay=new Map();
  for(const l of xs){
    if(l.k!=="g"||l.d>today())continue;
    for(const [name,sets] of l.x){
      const rows=real(sets);if(!rows.length)continue;
      if(!byDay.has(name))byDay.set(name,new Map());
      const days=byDay.get(name);
      if(!days.has(l.d))days.set(l.d,[]);
      days.get(l.d).push(...rows);
    }
  }
  const count=new Map([...byDay].map(([name,days])=>[name,days.size]));
  const names = [...count].filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).map(x => x[0]); if (!names.includes(gname)) gname = names[0] || "";
  let g = "";
  if (gname) {
    const h = [...byDay.get(gname)].sort((a,b)=>a[0]-b[0]).slice(-8), kg = unitOf(gname)==="回"&&h.some(x=>bestOf(x[1])>0), v = h.map(x=>kg?bestOf(x[1]):Math.max(0,...x[1].map(s=>s[1]))), m = Math.max(...v, 1);
    g = `<div class="sec"><h2>伸びを見る</h2><div class="fields"><label for="gsel">種目<select id="gsel">${names.map(n => `<option${n === gname ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label></div><p class="note" style="margin:10px 0">${kg ? "その日の本番で最も高い推定1RMです。重量なし、13回以上は推定外です。" : unitOf(gname) === "回" ? "その日のいちばん多い回数です。" : "その日のいちばん長い時間です。"}</p><div class="res">${bars(h.map((x, i) => [dstr(x[0]), v[i] / m * 100, kg ? v[i] ? `${+v[i].toFixed(1)}kg` : "推定外" : `${v[i]}${unitOf(gname)}`]))}</div>${gxRepHtml(gname, xs)}</div>`;
  }
  const on = k => pastTab === "all" || pastTab === k;
  return tyPast(pastTab) + (on("sum") ? `<div class="sec"><h2>今週</h2>${gxGoalLine()}${wk.length ? `<div class="kpi" style="margin-bottom:10px"><div><small>回数</small><b>${wk.length}回</b>${diffTxt(wk.length, pwk.length, "回")}</div>${wkSets ? `<div><small>合計セット</small><b>${wkSets}セット</b>${diffTxt(wkSets, prevSets, "セット")}</div>` : ""}${wkVol ? `<div><small>合計重量</small><b>${yen(wkVol)}kg</b>${diffTxt(wkVol, prevVol, "kg")}</div>` : ""}${dist ? `<div><small>泳いだ距離</small><b>${yen(dist)}m</b></div>` : ""}</div>` : `<p>今週はまだ記録がありません。</p>`}${ks.length ? `<p class="note" style="margin:8px 0 10px">部位ごとのセット数です。大きくしたい筋肉は、週10〜14セットが目安です。</p><div class="res">${bars(ks.map(k => [partName(k), c[k] / mx * 100, `${c[k]}セット`]))}</div>${wkTip ? `<p class="note" style="margin-top:8px">${wkTip}</p>` : ""}<div class="btns" style="margin-top:8px"><button class="link" type="button" data-open="DdBOF5cA9JJ">根拠を見る</button></div>` : ""}${wk.length ? `<div class="btns" style="margin-top:10px"><button class="btn" type="button" data-wcard="1">今週の記録を画像にする</button></div>` : ""}</div>${rvMapHtml(xs)}` : "") + (on("cal") ? calendar(xs) : "") + (on("grow") ? (g || `<div class="sec"><p class="empty">同じ種目の本番を2日記録すると、ここに伸びのグラフが出ます。</p></div>`) + tyTrend(xs) + rvBestHtml(xs) : "") + (on("keep") ? `<div class="sec"><h2>体の記録</h2>${bodyBox()}<a class="link" href="#body">体脂肪率・血圧・グラフを見る</a></div>` : "") + (on("cal") ? `
  <div class="sec"><h2>これまでの${xs.length}回</h2>${tyFind(xs)}<div id="tyAll">${xs.slice().reverse().slice(0, shown).map(logItem).join("")}${xs.length > shown ? `<button class="btn more" type="button" data-lmore="1">もっと見る（残り${xs.length - shown}回）</button>` : ""}</div></div>` : "") + (on("keep") ? backupBox(xs) : "");
}
function backupBox(xs) {
  const b = load("muscle-paper-bk", { n: 0, d: 0 }), left = xs.length - b.n;
  return `<div class="sec"><div class="why${left >= 5 ? " on" : ""}"><b>${left >= 5 ? "そろそろ控えを取っておきましょう" : "記録の守り方"}</b><span>記録は端末の中に二重に保存し、7日分の控えも作っています。それでも、ブラウザのデータを消したとき、スマホをなくしたとき、長い間ひらかずにブラウザが自動で消したときは戻せません。引き継ぎコードをメモアプリに残しておくと、そのときも戻せます。${b.d ? `前回のコピーは${dstr(b.d)}です。` : ""}</span><div class="btns" style="margin-top:8px"><button class="btn${left >= 5 ? " main" : ""}" type="button" data-move="copy">引き継ぎコードをコピー</button>${xs.length ? `<button class="btn" type="button" data-ltext="1">記録を文字でコピー</button><button class="btn" type="button" data-ty="csv">表で保存（Excel用）</button>` : ""}<a class="btn" href="#saved">コードから戻す</a><button class="btn" type="button" data-lbk="1">端末の控えを見る</button></div><div id="bkOut" aria-live="polite"></div></div>${eachNote}</div>`;
}
// 曜日ごとの控え：今ある記録に、足りない分だけ足す
async function showBackups() {
  const o = $("bkOut"), rows = []; try { for (let i = 0; i < 7; i++) { const b = await idbGet("day" + i); if (b && b.o) { let n = 0; try { n = JSON.parse(b.o[LK] || "[]").length; } catch (e) {} rows.push([b.t, i, n]); } } } catch (e) { o.innerHTML = `<p>この画面では、控えを作れません。引き継ぎコードを使ってください。</p>`; return; }
  rows.sort((a, b) => b[0] - a[0]); o.innerHTML = rows.length ? `<p>ない記録だけを戻します。今の記録は消えません。</p>${rows.map(([t, i, n]) => { const d = new Date(t); return `<button class="link" type="button" data-lback="${i}">${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}の控え（トレ記録${n}回）から戻す</button>`; }).join("<br>")}` : `<p>まだ控えはありません。</p>`;
}
async function useBackup(i) { const b = await idbGet("day" + i); let xs = []; try { xs = JSON.parse(b.o[LK] || "[]"); } catch (e) {} const n = addLogs((Array.isArray(xs) ? xs : []).map(cleanLog).filter(Boolean)); drawLog(`<div class="sec"><div class="why on"><b>${n ? `${n}回分の記録を足しました` : "足りない記録はありませんでした"}</b></div></div>`); scrollTo(0, 0); }
const logText = xs => xs.map(l => `${new Date(l.d * 864e5).toISOString().slice(0, 10)} ${l.n}${l.dist ? ` ${l.dist}m` : ""}${l.t ? ` ${l.t}分` : ""}\n${(l.x || []).map(e => `・${e[0]} ${setText(e[1], e[0])}`).join("\n")}${l.best ? `・${l.best}` : ""}${l.m ? `\nメモ：${l.m}` : ""}`.trim()).join("\n\n");
function endLog() {
  const d = draft(); if (!d) return drawLog(); const all = logs(), old = gxOld(d, all), past = gxPast(d);
  if(!validLog34(d,old)||!waitLift70.beforeSave(d))return;
  // 重さを空けたまま回数だけ入れたときは、薄く出ていた重さ（前回か、ひとつ前のセット）を使う
  const x = d.x.map(e => [e.n, e.s.map((s, j) => logValue44(e,j,old)).filter(s => s[1] > 0), e.hi || 0]).filter(e => e[1].length);
  if (!x.length) { $("logOut").textContent = "まだ回数が入っていません。1セットだけでも入れてください。"; return; }
  const l = { id: d.ed || newId(), d: d.d || today(), k: "g", n: d.n, x, m: (d.m || "").trim(), t: past ? d.t || 0 : Math.min(300, Math.max(1, Math.round((Date.now() - d.at) / 6e4))) };
  if (!saveLogs([...all.filter(o => o.id !== l.id), l])) { $("logErr").hidden = false; $("logErr").scrollIntoView({ block: "center" }); return; }
  keep(DK, null); stopTimer(); markDay(); const pk = d.ed ? "" : d.plan || planNext(d.n), big = /^b3-/.test(pk) ? b3Done(pk, x) : ""; if (pk && !/^b3-/.test(pk)) { const p = plan0(); if (p) { p.done = p.done || {}; p.done[pk] = today(); savePlan(p); } } try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {}
  const tips = x.map(([n, s, hi]) => {
    const b = bestOf(s), was = old.reduce((a, o) => Math.max(a, ...(o.x || []).filter(e => e[0] === n).map(e => bestOf(e[1])), 0), 0), all = hi && real(s).length && real(s).every(z => z[1] >= hi), up = was && b > was + .4;
    return `<li><b>${esc(n)}</b>　${up ? `自己ベスト！推定1RM ${Math.round(was)}→${Math.round(b)}kg。` : ""}${all ? (s[0][0] ? "全部のセットで目標の上まで届いたので、次は少しだけ重くしてみましょう。" : "全部のセットで目標の上まで届いたので、次は荷物を持つなど、少しきつくしてみましょう。") : unitOf(n) !== "回" ? `次は、少しだけ長くやってみましょう。` : big && LIFTS.some(k => LIFT[k].n === n) ? "次の重さは、計画のほうで自動で決まります。" : "次は、合計で1回多くをねらいましょう。"}</li>`;
  }).join("");
  const vol = x.reduce((a, e) => a + e[1].reduce((p, s) => p + setVol(s), 0), 0);
  drawLog(`<div class="sec"><div class="play">${who(d.ed ? "直したよ！" : "おつかれさま！")}<h2>${d.ed ? "直しました" : "保存しました"}</h2><div class="go32"><button type="button" data-d32="${l.d}" data-tools="day32">この日の記録<small>履歴カレンダー　›</small></button><button type="button" data-d32="${l.d}" data-tools="story" data-s31="gym" data-m32="1">ストーリー<small>動画・画像を作る　›</small></button></div>${past ? `<p>${dstr(l.d)}の記録です。</p>` : ""}<p>${x.reduce((a, e) => a + real(e[1]).length, 0)}セット${vol ? `・合計${yen(vol)}kg` : ""}${l.t ? `・約${l.t}分` : ""}</p>${big}<ul>${tips}</ul><button class="link" type="button" data-open="Dfy4AdWEuw0">根拠：重さでも回数でも、筋肉は育つ</button><div class="btns"><a class="btn" href="#past">記録を見る</a><button class="btn" type="button" data-tools="story" data-s31="gym" data-s31id="${esc(l.id)}">ストーリー画像</button>${mySets().s.some(z => z.n === l.n) ? "" : `<button class="btn" type="button" data-yfrom="${l.id}">この内容をマイセットにする</button>`}</div>${eachNote}</div></div>`);
  scrollTo(0, 0);
}

// ===== 休憩タイマー =====
let tEnd = 0, tInt = 0, beep = null;
function startTimer(min) { rest41.start(Math.round(min*60)); }
function stopTimer() { rest41.finish(); }
function tick() { rest41.tick(); }

document.addEventListener("input", e => {
  const t = e.target; if (t.dataset.lv) { const d = draft(); if (!d) return; const [i, j, k] = t.dataset.lv.split(":").map(Number); if (d.x[i] && d.x[i].s[j]) { flow51.pinInput(d,i,j,t);d.x[i].s[j][k] = t.value.slice(0, 40); if(t.value.length>40)t.value=d.x[i].s[j][k]; saveDraft(d); if(!failed)flow51.updated(d,i,j); if($("gymDesk34")?.open)$("gymDesk34").dispatchEvent(new Event("count34")); const nx = !k && document.querySelector(`[data-lv="${i}:${j + 1}:0"]`); if (nx && !lastOf(d.x[i].n, logs())) nx.placeholder = t.value.trim() || "kg"; } }
  else if (t.id === "logMemo") { const d = draft(); if (d) { d.m = t.value; saveDraft(d); const memo=document.querySelector("[data-memo34]"); if(memo)memo.value=d.m; } }
});
document.addEventListener("change", e => { if (e.target.id === "gsel") { gname = e.target.value; drawLog(); $("gsel").scrollIntoView({ block: "center" }); } });
document.addEventListener("submit", e => {
  if (e.target.id === "swimForm") {
    e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)), dist = Math.round(num(v.dist)) || 0, t = Math.round(num(v.t)) || 0;
    if (!(dist > 0 && dist <= 50000)) { $("swimOut").textContent = "泳いだ距離を入れてください（1〜50000m）。"; return; }
    if (!saveLogs([...logs(), { id: newId(), d: today(), k: "s", n: "水泳", dist: within(dist, 1, 50000) ? dist : 0, t: within(t, 1, 600) ? t : 0, best: "", m: v.m.trim() }])) { $("swimOut").textContent = "保存できませんでした。端末の空きか、プライベートモードを確かめてください。"; return; }
    markDay(); swAlt = 0; swTMsg = "保存しました。おつかれさまでした。"; swDraw(); scrollTo(0, 0);
  }
});
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (D.mstart) { const m = readMenu(D.mstart); if (!m) return; if (draft() && !b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "書きかけの記録を消して始める"; return; } startLog(menuTitle(m), makeMenu(m).items.map(x => [x.n, x.s, x.hi, x.rest])); }
  else if (D.l65recent) {
    const match=recentMoves65(logs()).find(r=>r.id===D.l65id&&r.n===D.l65recent);
    if(!match){if($("l65Message"))$("l65Message").textContent="履歴が変わりました。トレ記録を開き直してください。";return}
    begin65(b,nameFor([match.n]),[defOf(match.n)]);
  }
  else if (D.lnew) pickMoves(ns => b.closest(".start65")?begin65(b,nameFor(ns),ns.map(defOf)):startLog(nameFor(ns), ns.map(defOf)));
  else if (D.lpick) pickMoves(addToDraft, ((draft() || { x: [] }).x[0] || {}).n ? partOf(draft().x[0].n) : "");
  else if (D.msave) { const m = readMenu(D.msave); if (!m) return; const S = mySets(), s = { id: newId(), n: menuTitle(m).replace(/トレ.*/, "の日"), x: makeMenu(m).items.map(x => [x.n, x.s, x.hi, x.rest, ""]) }; S.s.push(s); if (!putSets(S)) { b.textContent = "保存できませんでした"; return; } yed = s.id; yOpen = -1; location.hash = "myset"; }
  else if (D.lagain) {
    const l = logs().find(x => x.id === D.lagain);
    if(!l)return;
    const items=l.x.map(e => [e[0],e[1].length,e[2],restOf(e[0]),e[1].map(s=>kindOf(s[2]))]);
    if(b.closest(".start65")){if(l.k==="g"&&l.d<=today())begin65(b,l.n,items);return}
    if(draft()&&!D.sure){D.sure="1";b.textContent="途中の記録を消して始める";return;}
    startLog(l.n,items);
  }
  else if (D.lok) {
    const d = draft(); if (!d) return; const [i, j] = D.lok.split(":").map(Number), s = d.x[i].s[j], ins = b.parentElement.querySelectorAll("input");
    if (!s[2]) { const err=rowCheck34(s,unitOf(d.x[i].n));if(err){$("logOut").textContent=err;$("logOut").scrollIntoView({block:"center"});return;} [0, 1].forEach(k => { if (!String(s[k]).trim() && num(ins[k].placeholder) > 0) { s[k] = ins[k].placeholder; ins[k].value = s[k]; } }); if (!(nf(s[1]) > 0)) { ins[1].focus(); return; } if (!fillKind(d.x[i], j, gxOld(d,logs()))) { needDrop(d, i, j); return; } s[2] = 1; } else s[2] = 0;
    saveDraft(d);
    if(!failed){if(s[2])rest41.after(d,i,j,openSet(d,i));else rest41.undo(d,i,j)}
    b.setAttribute("aria-pressed", !!s[2]); b.textContent = s[2] ? "できた！" : "できた"; $("gymDesk34")?.dispatchEvent(new Event("count34")); if (kindOf(s[3])) redoLog();
  }
  else if (D.ladd || D.lcut || D.lrm) { const d = draft(); if (!d) return; const i = +(D.ladd || D.lcut || D.lrm); if((D.lcut&&d.x[i].s.length>1&&occupied34(d.x[i].s.at(-1))||D.lrm&&d.x[i].s.some(occupied34))&&!D.sure){D.sure="1";b.textContent=D.lrm?"入力ごと種目を外す":"最後の入力を削除する";return;} if (D.ladd) d.x[i].s.push(["", "", 0]); else if (D.lcut) { if (d.x[i].s.length > 1) d.x[i].s.pop(); } else d.x.splice(i, 1); xopen="";at=null;saveDraft(d); const y = scrollY; drawLog(); scrollTo(0, y); }
  else if (D.lend) endLog();
  else if (D.ldrop) { if (!D.sure) { D.sure = "1"; b.textContent = "本当にやめる（入力が消えます）"; } else { keep(DK, null); stopTimer(); drawLog(); scrollTo(0, 0); } }
  else if (D.ldel) { if (!D.sure) { D.sure = "1"; b.textContent = "本当に消す（元に戻せません）"; } else { saveLogs(logs().filter(l => l.id !== D.ldel)); const y = scrollY; drawLog(); scrollTo(0, y); } }
  else if (D.lmore) { shown += 20; const y = scrollY; drawLog(); scrollTo(0, y); }
  else if (D.lbk) showBackups();
  else if (D.lback) useBackup(D.lback);
  else if (D.ltext) copyText(logText(logs()), b);
  else if (D.tplus) rest41.change(30);
  else if (D.tstop) stopTimer();
});

// 記録途中のメニュー操作。元のDKを使い、確定した記録への書き込みは既存のendLogだけ。
let lastEdit34=null;
const occupied34=s=>!!s[2]||!!String(s[0]).trim()||!!String(s[1]).trim()||!!kindOf(s[3]);
function rowCheck34(s,unit) {
  const isNum=(v,r,hi=999)=>!String(v).trim()||((r?Number.isInteger(calcNum33(v)):Math.abs(calcNum33(v)*100-Math.round(calcNum33(v)*100))<1e-6)&&within(calcNum33(v),r?1:0,hi));
  if(!isNum(s[0],false))return "重さは0〜999kg、小数第2位までの数字を入力してください。";
  if(!isNum(s[1],true))return `${unit==="回"?"回数":"時間"}は1〜999の整数を入力してください。`;
  const x=s[3],k=kindOf(x);
  if(k==="d"&&x[1].some(z=>!isNum(z[0],false)||!isNum(z[1],true)))return "ドロップの重量と回数を確認してください。";
  if(k==="p"&&(unit!=="回"||(!cleanKind(x)&&(String(s[1]).trim()||s[2]||String(x[2]??"").trim()))))return "レストポーズの休憩秒と追加回数はそれぞれ1〜999の整数です。";
  if(k==="f"&&!isNum(x[1],true,50))return "補助回数は1〜50の整数です。";
  return "";
}
function validLog34(d,xs) {
  const error=(i,j,t)=>{
    if(oneByOne(d)){building=true;at=null;drawLog();}
    const out=$("logOut");
    if(out){out.textContent=`${d.x[i].n}・${j+1}セット目　${t}`;out.scrollIntoView({block:"center"});}
    return false;
  };
  if(failed){$("logErr").hidden=false;return false;}
  for(let i=0;i<d.x.length;i++){
    const e=d.x[i];
    for(let j=0;j<e.s.length;j++){
      const s=e.s[j],bad=rowCheck34(s,unitOf(e.n));
      if(bad)return error(i,j,bad);
      if(!String(s[1]).trim()&&(s[2]||String(s[0]).trim()||kindOf(s[3])==="p"&&String(s[3][2]??"").trim()||kindOf(s[3])==="d"&&s[3][1].some(z=>z.some(v=>String(v).trim()))))
        return error(i,j,"回数または時間が未入力です。不要なセットは入力欄を空にするか、セットを外してください。");
      if(nf(s[1])>0&&!fillKind(e,j,xs))return error(i,j,"ドロップ後の回数を入力してください。");
    }
  }
  return true;
}
function series34(text,unit){
  const chunks=text.normalize("NFKC").trim().split(/[,、\n;；]+/).map(x=>x.trim()).filter(Boolean);
  let rows=[];
  for(const c of chunks){
    const m=c.match(/^(?:(\d+(?:\.\d{1,2})?)\s*(?:kg|キロ)?\s*[x×*]\s*)?(\d+)\s*(回|秒|分)?(?:\s*[x×*]\s*(\d+)\s*(?:セット)?)?$/i);
    if(!m||m[3]&&m[3]!==unit||unit==="分"&&m[1]||!within(+m[2],1,999)||m[1]&&+m[1]>999)return [];
    const n=+(m[4]||1);
    if(!within(n,1,30-rows.length))return [];
    for(let j=0;j<n;j++)rows.push([String(+(m[1]||0)),String(+m[2]),0]);
  }
  return rows;
}
function logControls34(d,xs) {
  if(!d.x.length)return;
  const el=document.createElement("details");
  el.className="term";el.id="gymDesk34";
  const q=s=>el.querySelector(s),btn=(k,l)=>`<button class="chip" type="button" data-edit34="${k}">${l}</button>`;
  const old=gxOld(d,xs).filter(l=>l.d<=today());
  const pos=at?at[0]:0;
  el.innerHTML=`<summary>まとめ入力・順番・途中集計</summary>
    <div class="fields"><label>操作したい種目<select data-active34>${d.x.map((e,i)=>`<option value="${i}"${i===pos?" selected":""}>${i+1}　${esc(e.n)}</option>`).join("")}</select></label></div>
    <div data-data34></div>
    <div class="btns">${btn('jump','この種目へ')}${btn('up','順番を前へ')}${btn('down','後ろへ')}</div>
    <details><summary>セットをまとめて入力</summary>
    <label>重量kg × 回数 × セット数<textarea maxlength="360" rows="2" data-series34 style="width:100%;font-size:16px" placeholder="100×3、90×6×2"></textarea></label>
    <p class="note">区切りは読点か改行。自重は回数だけ、時間は30秒など。合計30セットまで。すでに入力した行と特殊セットは残し、空きがなければ追加します。入力した行は終了時に保存されます。</p>
    <p data-preview34 aria-live="polite"></p>
    <div class="btns">${btn("apply","上の内容を反映")}${btn("previous","前回の本番を下書きに")}${btn("repeat","直近の本番を1組複製")}</div>
    </details>
    <details><summary>休憩・記録名・メモ</summary>
    <div class="fields"><label>この種目の休憩（秒）<input data-rest34 inputmode="numeric"></label><label>今回の名前<input data-title34 maxlength="60" value="${esc(d.n)}"></label>
    <label>今回のメモ<input data-memo34 maxlength="200" value="${esc(d.m||"")}"></label></div>
    ${btn("changes","今回の記録に反映")}</details>
    <div class="btns">${btn("undo","直前の変更を戻す")}</div><p role="status" data-msg34></p>`;
  const anchor=$("logBox").querySelector(".fcard,.day.ex")||$("logBox").querySelector("[data-lpick]");
  if(!anchor)return;
  anchor.before(el);
  const sel=q("[data-active34]"),status=s=>q("[data-msg34]").textContent=s;
  const current=()=>{const o=draft();return o&&o.at===d.at&&o.x[+sel.value]?.n===d.x[+sel.value]?.n?o:null;};
  const recent=e=>lastOf(e.n,old);
  function read(statsOnly=false){
    const o=current();if(!o)return;
    const p=o.x[+sel.value],prior=recent(p);
    const unit=unitOf(p.n);
    const stats=e=>{
      const completed=e.s.filter(s=>s[2]&&nf(s[1])>0).map(s=>withKind([nf(s[0]),nf(s[1])],s[3]));
      const rows=real(completed);
      return {main:rows.length,warm:completed.length-rows.length,vol:unitOf(e.n)==="回"?rows.reduce((t,x)=>t+setVol(x),0):0};
    };
    const values=o.x.map(stats),pick=values[+sel.value],sum=k=>values.reduce((a,v)=>a+v[k],0);
    const last=prior?real(prior.s):[];
    q("[data-data34]").innerHTML=`<p>「できた」全体　<b>本番${sum("main")}・アップ${sum("warm")}</b>　${+sum("vol").toFixed(2)}kg</p>
     <p>選択中　本番${pick.main}セット${unit==="回"?`・${+pick.vol.toFixed(2)}kg`:""}${prior?`<br>前回 ${dstr(prior.d)}　${esc(setText(last,p.n))||"本番なし"}`:""}</p><p class="note">総重量は「回」の本番のみ。補助とドロップを含みます。</p>`;
    q('[data-edit34="undo"]').hidden=!lastEdit34||lastEdit34.after!==JSON.stringify(o);
    q('[data-edit34="up"]').disabled=+sel.value===0;
    q('[data-edit34="down"]').disabled=+sel.value===o.x.length-1;
    q('[data-edit34="previous"]').disabled=!last.length;
    if(statsOnly)return;
    q("[data-memo34]").value=o.m||"";
    q('[data-rest34]').value=Math.round((p.rest||2)*60);
    q('[data-series34]').value="";q("[data-preview34]").textContent="";
    status("");
  }
  function jump(i){
    const o=current();if(!o)return;
    if(oneByOne(o)){at=[i,Math.max(0,o.x[i].s.findIndex(s=>!s[2]))];redoLog(0);}
    else document.querySelector(`[data-ex="${i}"]`)?.scrollIntoView({block:"start"});
  }
  sel.addEventListener("change",()=>read());
  el.addEventListener("count34",()=>read(true));
  el.addEventListener("toggle",()=>{if(el.open)read(true);});
  q("[data-series34]").addEventListener("input",e=>{
    const name=d.x[+sel.value].n,rows=series34(e.target.value,unitOf(name));
    q("[data-preview34]").textContent=rows.length?`${rows.length}セット　${setText(rows,name)}`:"入力例　100×3、90×6×2。単位と区切りも確認してください。";
  });
  el.addEventListener("click",e=>{
    const k=e.target.closest("[data-edit34]")?.dataset.edit34;if(!k)return;
    const o=current();if(!o)return status("記録が更新されています。開き直してください。");
    const before=JSON.stringify(o),i=+sel.value,p=o.x[i];
    let chosen=i,text="";
    if(k==="jump")return jump(i);
    if(k==="undo"){
      if(!lastEdit34||before!==lastEdit34.after)return status("別の入力があるため、元に戻せません。");
      saveDraft(JSON.parse(lastEdit34.before));if(failed)return;
      lastEdit34=null;at=null;xopen="";redoLog();return;
    }
    if(k==="up"||k==="down"){
      const j=i+(k==="up"?-1:1);
      if(!o.x[j])return;
      [o.x[i],o.x[j]]=[o.x[j],o.x[i]];
      chosen=j;text="順番を変更しました。";
    }else if(k==="changes"){
      const sec=calcNum33(q("[data-rest34]").value),name=q("[data-title34]").value.trim();
      if(!within(sec,10,900)||!Number.isInteger(sec)||!name)return status("名前と休憩10〜900秒の整数を入力してください。");
      p.rest=sec/60;o.n=name;o.m=q("[data-memo34]").value.trim();text="この記録の設定を更新しました。";
    }else{
      let rows;
      if(k==="apply")rows=series34(q("[data-series34]").value,unitOf(p.n));
      else if(k==="previous")rows=real(recent(p)?.s||[]).map(([w,r])=>[String(w),String(r),0]);
      else if(k==="repeat"){
        const set=p.s.slice().reverse().find(s=>s[2]&&kindOf(s[3])!=="u"&&nf(s[1]));
        rows=set?[[String(set[0]||0),String(set[1]),0]]:[];
      }else return;
      if(!rows.length||rows.length>30)return status("反映するセットがありません。1〜30セットを確認してください。");
      let j=0;
      for(const row of rows){while(j<p.s.length&&occupied34(p.s[j]))j++;p.s[j++]=row;}
      text=`${rows.length}セットを入力しました。${k==="apply"?"":"補助・ドロップは複製していません。"}内容を確認してから保存してください。`;
    }
    saveDraft(o);if(failed)return;
    lastEdit34={before,after:JSON.stringify(o)};
    at=null;xopen="";redoLog();
    const fresh=$("gymDesk34");
    if(fresh){
      fresh.open=true;const s=fresh.querySelector("[data-active34]");s.value=chosen;s.dispatchEvent(new Event("change"));
      fresh.querySelector("[data-msg34]").textContent=text;
    }
  });
  read();
}

const session35="mp-set-challenge35";
const fit35=z=>Array.isArray(z)&&Number.isFinite(z[0])&&within(z[0],0,999)&&Number.isInteger(z[1])&&within(z[1],1,999);
function live35(){
  const s=load(session35,null);
  return s&&typeof s.name==="string"&&s.name&&/^[a-z0-9]{6,20}$/.test(s.id)&&Number.isInteger(s.d)&&within(s.d,18000,40000)&&Number.isFinite(s.at)&&within(s.rest,0,900)&&Array.isArray(s.ref)&&s.ref.every(fit35)&&Array.isArray(s.goal)&&within(s.goal.length,1,30)&&s.goal.every(fit35)&&Array.isArray(s.rows)&&s.rows.length===s.goal.length&&s.rows.every(z=>z===null||fit35(z))?s:null;
}
function liftLink35(){
  const s=live35();
  return `<button type="button" data-lift35="open" style="display:flex;align-items:center;justify-content:space-between;text-align:left;gap:8px;color:#effffb;background:#133f40;border-radius:16px;width:100%;padding:13px 17px;margin:10px 0;border:0;line-height:1.5"><span><b style="font-size:17px;color:#ccfa87">${s?"挑戦の続きを記録":"前回に挑戦"}　›</b><small style="display:block;font-size:12px;color:#effffb">${s?`${esc(s.name)}　${s.rows.filter(Boolean).length} / ${s.goal.length}セット`:"セット別の目安・休憩タイマー・前回比"}</small></span><svg viewBox="0 0 64 48" width="52" height="40" aria-hidden="true" fill="none" stroke="#ccfa87" stroke-linecap="round"><path d="M6 24h52M12 14v20m40-20v20" stroke-width="5"/><path d="M21 8v32M43 8v32" stroke-width="8"/></svg></button>`;
}
function history35(){
  const map=new Map();
  for(const l of logs().reverse()){
    if(l.k!=="g"||l.d>today())continue;
    const byName=new Map();
    for(const [name,sets] of l.x){
      const rows=sets.filter(z=>!kindOf(z[2])&&fit35(z));
      if(!rows.length)continue;
      if(!byName.has(name))byName.set(name,[]);
      byName.get(name).push(...rows.map(z=>z.slice(0,2)));
    }
    for(const [name,rows] of byName){
      if(!map.has(name))map.set(name,[]);
      const a=map.get(name);if(a.length<20)a.push({d:l.d,rows:rows.slice(0,30)});
    }
  }
  return map;
}
const liftStyle35=`#lift35{background:#f3f7f4;color:#173636;max-width:480px;font-size:15px;line-height:1.5;overscroll-behavior:contain;font-variant-numeric:tabular-nums;padding:0 15px max(18px,env(safe-area-inset-bottom));max-height:94dvh;text-align:left}
#lift35 *{box-sizing:border-box}#lift35 h2{font-size:21px;line-height:1.35;margin:6px 0;color:inherit;overflow-wrap:anywhere}
#lift35 small{display:block;font-size:13px;color:#43635d;line-height:1.5}
#lift35 button{font:inherit;font-weight:700;line-height:1.4;min-height:44px;padding:9px 11px;border:none;border-radius:12px;background:#dfede7;color:#184f45;cursor:pointer;white-space:normal}
#lift35 button:disabled{opacity:.4}#lift35 button:active{transform:translateY(1px)}
#lift35 .top,#lift35 .row{display:flex;align-items:center;justify-content:space-between;gap:7px;margin:9px 0}
#lift35 .top{position:sticky;top:0;z-index:3;padding:9px 0;background:#f3f7f4;margin:0}
#lift35 .top>strong{font-size:18px;display:flex;align-items:center;gap:8px}
#lift35 .top>strong:before{content:"";background:#1f826f;width:7px;height:19px;border-radius:5px;display:block}
#lift35 .row>*{flex:1;min-width:0}
#lift35 .main{background:#10705c;color:white;min-height:52px;font-size:17px;width:100%;margin:8px 0}
#lift35 .board{border-radius:20px;background:linear-gradient(145deg,#113235,#205a52);color:#f2fff6;padding:16px;margin:0 0 12px}
#lift35 .board small{color:#bce3d3}#lift35 .board strong{display:block;font-size:clamp(26px,8vw,36px);font-weight:850;color:#d7ff86;letter-spacing:-.035em}
#lift35 .digit{font-size:58px;font-weight:850;line-height:1.2}
#lift35 .track{height:7px;border-radius:9px;background:#ffffff36;overflow:hidden;margin:12px 0}
#lift35 .track i{display:block;height:100%;background:#d7ff86}
#lift35 .steps{display:flex;gap:6px;overflow:auto;margin:10px 0}#lift35 .steps button{min-width:40px;padding:7px 10px;white-space:nowrap}
#lift35 .steps button[aria-current=true]{background:#145647;color:white}#lift35 .box{border-radius:14px;padding:12px;background:white;margin:8px 0}
#lift35 label{display:block;font-size:13px;font-weight:700;color:#315e54;margin:7px 0}
#lift35 select,#lift35 input{width:100%;font:inherit;font-size:16px;color:#123c33;padding:10px 8px;border:1px solid #abc6be;background:white;border-radius:11px;min-height:45px}
#lift35 .line{display:grid;grid-template-columns:22px 1fr 1fr;align-items:center;gap:5px;padding:7px 1px;border-bottom:1px solid #dce9e5;font-size:14px}
#lift35 .line b{color:#0f6857;overflow-wrap:anywhere}#lift35 .line button{font-size:14px;padding:5px}
#lift35 .control{display:grid;grid-template-columns:55px 1fr 55px;align-items:center;gap:8px;margin:6px 0 10px}
#lift35 .control input,#lift35 .control button{font-size:25px;font-weight:800;text-align:center;height:54px;min-width:0}
#lift35 .link{background:none;text-decoration:underline;font-size:14px}#lift35 [role=status]{color:#923d29;font-weight:700}
#lift35 [hidden]{display:none!important}`;
document.addEventListener("click",e=>{if(e.target.closest('[data-lift35="open"]'))lift35()});
function lift35(){
if($("lift35"))return;
  const dlg=document.createElement("dialog");dlg.id="lift35";dlg.setAttribute("aria-label","前回に挑戦");
  const btn=(k,t,c="")=>`<button type="button" data-l35="${k}" class="${c}">${t}</button>`;
  dlg.innerHTML=`<style>${liftStyle35}</style><div class="top"><strong>前回に挑戦</strong>${btn("close","閉じる")}</div><section></section><p role="status"></p>`;
  document.body.append(dlg);
  const area=dlg.querySelector("section"),q=k=>dlg.querySelector(`[data-l35="${k}"]`),msg=t=>dlg.querySelector("[role=status]").textContent=t;
  const map=history35(),names=[...new Set([...map.keys(),"ベンチプレス","スクワット","デッドリフト","腕立て伏せ",...LIB.map(x=>x.n)])];
  let sound41=false;
  let ses=live35(),src=0,i=0,timer=0,step=2.5,choice=names[0],selected=0;
  const stop=()=>{clearInterval(timer);timer=0;};
  function draw(html){stop();area.innerHTML=html;msg("");dlg.scrollTop=0;}
  function update(next){
    if(JSON.stringify(live35())!==JSON.stringify(ses)){msg("ほかの画面で下書きが変わりました。閉じて開き直してください。");return false;}
    if(!keep(session35,next)){msg("保存できませんでした。画面を閉じず、空き容量を確認してください。");return false;}
    ses=next;return true;
  }
  const choose=(key,text,pairs,v)=>`<label>${text}<select data-l35="${key}">${pairs.map(([k,t])=>`<option value="${k}"${k===v?" selected":""}>${esc(t)}</option>`).join("")}</select></label>`;
  const field=(k,t,v,mode="numeric")=>`<label>${t}<input data-l35="${k}" inputmode="${mode}" value="${esc(String(v))}"></label>`;
  const card=(tag,name,num,note)=>`<div class="board"><small>${tag}</small><h2>${esc(name)}</h2><strong>${num}</strong><small>${note}</small></div>`;
  const data=()=>map.get(choice)||[],fmt=(n,[w,r])=>(w?`${w}kg × `:"")+r+unitOf(n);
  function setup(){
    const prior=data(),before=prior[src],rows=before?.rows||[],unit=unitOf(choice);
    draw(card(before?`比較する記録　${isoOf(before.d)}`:"初回は基準づくり",choice,before?fmt(choice,rows[0]):"自分の重さで",before?`1セット目 ／ 通常セット${rows.length}組`:"今回は実績を記録。次から並べて比較できます。")
      +choose("exercise","種目を選ぶ",names.map((n,j)=>[j,(map.has(n)?"記録あり　":"")+n]),names.indexOf(choice))
      +(prior.length>1?choose("record","比べる日・記録",prior.map((v,j)=>[j,`${isoOf(v.d)}　${fmt(choice,v.rows[0])}〜　${v.rows.length}組`]),src):"")
      +(before?`<div class="box">${choose("mode","今回の目安",[[0,"同じ内容"],...rows.flatMap(([w,r],j)=>r<999?[[j+1,`${j+1}組目だけ＋1${unit}`]]:[])],0)}
        <div class="line"><span></span><small>前回</small><small>今回の目安</small></div><div data-l35="grid"></div></div>`:
        `<div class="row">${unit==="分"?"":field("mass","重量kg・自重0",0,"decimal")}${field("reps",`目安（${unit}）`,"")}${field("sets","セット数",3)}</div>`)
      +field("rest","セット間休憩（秒）0でなし",Math.max(0,Math.min(900,Math.round(restOf(choice)*60))))
      +btn("begin","セットを始める","main")
      +`<small>通常セットのみ、1種目30組まで。目安は実績に合わせて変更できます。途中で終えても大丈夫です。</small>`+
      (draft()?'<p>通常記録は編集中です。この挑戦は別の1件として保存します。同じ運動を両方に入力しないでください。</p>':""));
    if(before)grid();
  }
  function grid(){
    q("grid").innerHTML=data()[src].rows.map(([w,r],j)=>`<div class="line"><span>${j+1}</span><span>${fmt(choice,[w,r])}</span><b>${fmt(choice,[w,r+(+q("mode").value===j+1?1:0)])}</b></div>`).join("");
  }
  function begin(){
    const ref=data()[src]?.rows||[],rest=calcNum33(q("rest").value);
    if(!Number.isInteger(rest)||!within(rest,0,900))return msg("休憩は0〜900秒の整数です。");
    let goal;
    if(ref.length)goal=ref.map(([w,r],j)=>[w,r+(+q("mode").value===j+1?1:0)]);
    else{
      const w=calcNum33(q("mass")?.value||0),r=calcNum33(q("reps").value),n=calcNum33(q("sets").value);
      if(!fit35([w,r])||rowCheck34([w,r],unitOf(choice))||!Number.isInteger(n)||!within(n,1,30))return msg("重さ0〜999kg（小数2桁まで）、回数や時間1〜999、セット数1〜30を確認してください。");
      goal=Array.from({length:n},()=>[w,r]);
    }
    if(update({id:newId(),at:Date.now(),d:today(),name:choice,ref,source:data()[src]?.d||0,goal,rest,until:0,rows:goal.map(()=>null),note:""})){i=0;work();}
  }
  const delta=(n,r,s)=>{
    if(!r||!s)return "";
    if(s[0]!==r[0])return "重量が異なるため比較なし";
    const diff=s[1]-r[1];return diff?(diff>0?"+":"")+diff+unitOf(n):"前回と同じ";
  };
  function work(){
    const s=ses,u=unitOf(s.name),v=s.rows[i]||s.goal[i],r=s.ref[i],edit=!!s.rows[i];
    const control=(k,t,n)=>`<label>${t}<div class="control">${btn(k+"Down","−")}<input inputmode="${k==="w"?"decimal":"numeric"}" data-l35="${k}" value="${n}" aria-label="${t}">${btn(k+"Up","＋")}</div></label>`;
    draw(card(`${isoOf(s.d)} ／ ${i+1}組目・全${s.rows.length}組`,s.name,fmt(s.name,s.goal[i]),`今回の目安　${r?`／ 前回 ${fmt(s.name,r)}`:""}`)
      +`<div class="steps">${s.rows.map((z,j)=>`<button type="button" data-l35="set${j}" aria-current="${i===j}">${z?"✓ ":""}${j+1}</button>`).join("")}</div>`
      +`<div class="box"><b>実際にできた分</b>${u==="分"?"":control("w","重さ（kg）",v[0])}${control("r","実績（"+u+"）",v[1])}
        <small data-l35="diff"></small>${btn("done",edit?"この組を修正":`${i+1}組目を記録`,"main")}</div>`+
      (u!=="分"?`<details><summary>重さの刻み・休憩設定</summary>${choose("step","＋−ボタンの幅",[.5,1,1.25,2,2.5,5,10].map(x=>[x,`${x}kg`]),step)}`:"<details><summary>休憩設定</summary>")+
      field("rest","休憩の秒数（0でなし）",s.rest)+btn("restSave","次の休憩から使う")+"</details>"
      +`<div class="row">${btn("summary","ここまで確認")}${edit?btn("remove","組を取り消す"):btn("hold","中断して閉じる")}</div><small>「記録」を押した組だけ端末に残ります。</small>`);
    q("set"+i).scrollIntoView({block:"nearest",inline:"center"});preview();
  }
  const values=()=>[q("w")?calcNum33(q("w").value):0,calcNum33(q("r").value)];
  function preview(){
    const v=values(),valid=fit35(v)&&!rowCheck34(v,unitOf(ses.name));
    q("diff").textContent=valid?delta(ses.name,ses.ref[i],v):"重さは0〜999kg、実績は1〜999の整数です。";
  }function resume(){
    const next=ses.rows.indexOf(null);
    if(next<0)return summary();
    i=next;if(ses.held||ses.until>Date.now())rest();else work();
  }
  function complete(){
    const s=ses,v=values();
    if(!fit35(v)||rowCheck34(v,unitOf(s.name)))return msg("実績は整数、重量は小数第2位までを確認してください。");
    const rows=s.rows.slice(),editing=!!rows[i];rows[i]=v;
    if(update({...s,rows,held:0,until:!editing&&s.rest&&rows.includes(null)?Date.now()+s.rest*1000:0}))resume();
  }
  function rest(){
    const s=ses;
    draw(`<div class="board" style="text-align:center"><small>セット間の休憩</small><div class="digit" data-l35="clock"></div><div class="track"><i data-l35="bar"></i></div><small>${esc(s.name)}　次は${i+1}組目</small><strong>${fmt(s.name,s.goal[i])}</strong></div>`+
      `<div class="row">${btn("short","−15秒")}${btn("pause","一時停止")}${btn("long","＋15秒")}</div>`+
      btn("skip","次の入力へ","main")+btn("summary","ここまで確認","link")+
      btn("sound41",sound41?"休憩の合図　オン":"休憩の合図　オフ")+
      "<small>オンで通常の休憩タイマーと同じ音・振動を使用。この画面を閉じると合図はオフになり、時間は進みます。</small>");
    let before41=0;
    q("sound41").setAttribute("aria-pressed",String(sound41));
    function paint(){
      let n=Math.max(0,Math.ceil(((ses.held||0)||(ses.until-Date.now()))/1000));
      if(sound41&&!ses.held&&!rest41.peek()&&dlg.open)rest41.notify(before41,n,ses.until);
      before41=n;
      q("clock").textContent=Math.floor(n/60)+":"+String(n%60).padStart(2,"0");
      q("bar").style.width=Math.min(100,n*100/Math.max(1,ses.rest))+"%";
      q("pause").textContent=ses.held?"再開":"一時停止";
      if(!n){stop();work();msg("休憩が終わりました。");}
    }
    timer=setInterval(paint,220);paint();
  }
  function summary(){
    const s=ses,done=s.rows.filter(Boolean),unit=unitOf(s.name),n=done.length;
    const pairs=s.rows.flatMap((z,j)=>z&&s.ref[j]&&z[0]===s.ref[j][0]?[[z[1],s.ref[j][1]]]:[]);
    const gain=pairs.reduce((a,p)=>a+p[0]-p[1],0),sum=done.reduce((a,v)=>a+v[1],0),vol=done.reduce((a,v)=>a+v[0]*v[1],0);
    draw(card(`実績 ${n} / ${s.rows.length}組　${isoOf(s.d)}`,s.name,`${sum}${unit}${unit==="回"&&vol?`・${+vol.toFixed(2)}kg`:""}`,
      pairs.length?`同じ重量・同じ組順の${pairs.length}組だけで前回比 ${gain>0?"+":""}${gain}${unit}。`:"同じ重量の比較対象なし")
      +`<div class="box"><div class="line"><span></span><small>前回 ${s.source?dstr(s.source).split("（")[0]:""}</small><small>実績を押すと修正</small></div>`+
      s.rows.map((z,j)=>`<div class="line"><span>${j+1}</span><span>${s.ref[j]?fmt(s.name,s.ref[j]):"—"}</span>${btn("set"+j,z?fmt(s.name,z):"未入力")}</div>`).join("")+"</div>"
      +`<label>今日のメモ<input data-l35="note" value="${esc(String(s.note||""))}" maxlength="200" placeholder="次回の自分に残すこと"></label>`+
      (n?btn("finish",`記録した${n}組だけを保存`,"main"):"")
      +`<div class="row">${n<s.rows.length?btn("resume","続きを入力"):""}${btn("discard","挑戦を破棄","link")}</div><small>未入力の目安は保存しません。通常の書きかけは別に残ります。</small>`);
  }
  function finish(){
    const s=ses;if(!s||!s.rows.some(Boolean)||JSON.stringify(live35())!==JSON.stringify(s))return msg("下書きが更新されています。開き直してください。");
    const xs=logs(),z={k:"g",id:s.id,d:s.d,n:s.name.slice(0,50)+"・セット比較",x:[[s.name,s.rows.filter(Boolean),0]],m:String(s.note||"").slice(0,200),t:Math.min(300,Math.max(1,Math.round((Date.now()-s.at)/60000)))};
    if(xs.some(l=>l.id===s.id))return msg("この挑戦はすでに保存済みです。履歴を確認してください。");
    if(!saveLogs([...xs,z]))return msg("履歴を保存できませんでした。下書きは残っています。");
    keep(session35,null);ses=null;
    draw(card("保存しました",z.x[0][0],`${z.x[0][1].length}セット`,esc(setText(z.x[0][1],z.x[0][0])))+btn("day","この日の記録を開く","main")+btn("close","閉じる","link"));
    selected=z.d;if(z.d===today())markDay();
  }
  dlg.onchange=e=>{
    const k=e.target.dataset.l35;
    if(k==="exercise"){choice=names[+e.target.value];src=0;setup();}
    if(k==="record"){src=+e.target.value;setup();}
    if(k==="mode")grid();
    if(k==="step")step=+e.target.value;
  };
  dlg.oninput=e=>{
    const k=e.target.dataset.l35;
    if(["w","r"].includes(k))preview();
    if(k==="note")update({...ses,note:e.target.value});
  };
  dlg.onclick=e=>{
    const b=e.target.closest("button[data-l35]");if(!b)return;const k=b.dataset.l35;
    if(k==="close"||k==="hold")return dlg.close();
    if(k==="begin")return begin();
    if(k==="day"){
      dlg.close();const button=document.createElement("button");button.dataset.tools="day32";button.dataset.d32=String(selected);
      button.hidden=true;document.body.append(button);button.click();button.remove();return;
    }
    const s=ses;if(!s)return;
    if(k==="sound41"){
      const err=rest41.challenge(!sound41);
      if(err)return msg(err);
      sound41=!sound41;b.setAttribute("aria-pressed",String(sound41));
      b.textContent=sound41?"休憩の合図　オン":"休憩の合図　オフ";
      return msg(sound41?"この画面の休憩中に合図を使います。":"画面の表示だけにしました。");
    }
    if(k==="done")complete();
    else if(k==="summary")summary();
    else if(k==="resume")resume();
    else if(k==="finish")finish();
    else if(k==="restSave"){
      const sec=calcNum33(q("rest").value);
      if(!Number.isInteger(sec)||!within(sec,0,900))return msg("休憩は0〜900秒の整数です。");
      if(update({...s,rest:sec}))msg(`次の休憩は${sec}秒です。`);
    }
    else if(k==="remove"||k==="discard"){
      if(!b.dataset.confirm){b.textContent=k==="remove"?"この組を空ける":"下書きを消す";b.dataset.confirm="1";return;}
      if(k==="discard"){if(update(null))dlg.close();}
      else{const rows=s.rows.slice();rows[i]=null;if(update({...s,rows,until:0,held:0}))work();}
    }
    else if(k.startsWith("set")){i=+k.slice(3);if(update({...s,until:0,held:0}))work();}
    else if(/^[wr](Up|Down)$/.test(k)){
      const t=q(k[0]),n=calcNum33(t.value);if(!Number.isFinite(n))return t.focus();
      t.value=+Math.max(k[0]==="r"?1:0,Math.min(999,n+(k.endsWith("Up")?1:-1)*(k[0]==="r"?1:step))).toFixed(2);preview();
    }
    else if(["pause","long","short","skip"].includes(k)){
      const held=k==="pause"?!s.held:!!s.held;
      const time=k==="skip"?0:Math.max(0,Math.min(1800000,(s.held||s.until-Date.now())+(k==="long"?15000:k==="short"?-15000:0)));
      if(update({...s,until:held?0:Date.now()+time,held:held?time:0}))resume();
    }
  };
  dlg.onclose=()=>{
    stop();dlg.remove();window.removeEventListener("hashchange",exit);
    if(view==="log"&&LT==="log"){
      const quick=$("logBox").querySelector('[data-lift35="open"]');
      if(quick){
        quick.outerHTML=liftLink35();
        if($("logBox").querySelector(".start48"))liftLayout48(null);
      }
    }
  };
  const exit=()=>dlg.close();window.addEventListener("hashchange",exit);
  dlg.showModal();if(ses)resume();else setup();
}

const next37=(()=>{
 const style=`#next37{box-sizing:border-box;width:min(100% - 12px,454px);max-width:none;max-height:calc(100dvh - 16px);border:0;border-radius:23px;margin:auto;background:#f1f6f1;color:#132f33;font-size:15px;line-height:1.45;font-variant-numeric:tabular-nums;padding:0 14px max(13px,env(safe-area-inset-bottom));overscroll-behavior:contain;overflow-x:hidden;text-align:left}
#next37::backdrop{background:#061f25a8}
#next37 *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
#next37 [hidden]{display:none!important}
#next37 button,#next37 input,#next37 select{font:inherit;display:block;min-height:44px;border-radius:13px;background:white;border:1px solid #c7d9d4;padding:7px 9px;color:inherit;margin:0;line-height:1.3;max-width:100%;font-weight:700;touch-action:manipulation}
#next37 button{cursor:pointer}#next37 button:disabled{opacity:.42;color:#475756;cursor:default}
#next37 button:active:not(:disabled){background:#d2efdb}
#next37 select,#next37 input{width:100%;font-size:16px}
#next37 small{display:block;font-size:12px;color:#496765;font-weight:600}
#next37 .n37head,#next37 .n37row{display:flex;align-items:center;justify-content:space-between;gap:7px}
#next37 .n37head{position:sticky;z-index:3;top:0;background:#f1f6f1;padding:9px 0}
#next37 .n37head select,#next37 .n37head b{flex:1;font-size:17px}
#next37 .n37head button{white-space:nowrap;background:transparent;font-size:14px}
#next37 .n37score{padding:13px 14px 10px;border-radius:18px;background:linear-gradient(148deg,#103c40,#0d544c);color:#effffa}
#next37 .n37score small{color:#c3e3db}
#next37 .n37score strong{font-size:clamp(26px,8vw,35px);font-weight:850;letter-spacing:-.04em;color:#d7ff90;line-height:1.4}
#next37 .n37score button,#next37 .n37score select{font-size:13px;border:1px solid #6e9992;background:#194e4e;color:#eefff9}
#next37 .n37score .n37title{font-weight:750;font-size:14px}
#next37 .n37score .n37ref{display:flex;align-items:center;gap:6px;padding:5px 0}
#next37 .n37score .n37ref span{flex:1}
#next37 .n37score button.n37refit{color:#152f30;background:#c4f69c;font-weight:800;line-height:1.25;border:0}
#next37 .n37rail{display:flex;gap:6px;overflow:auto;scroll-snap-type:x proximity;padding:4px 0 2px;scrollbar-width:thin;overscroll-behavior-x:contain}
#next37 .n37rail button{scroll-snap-align:center;white-space:nowrap;flex-shrink:0;flex-grow:1;min-width:65px;max-width:126px;min-height:48px;line-height:1.35;text-align:left;padding:5px 8px}
#next37 .n37rail small{font-size:11px;margin-bottom:1px;font-weight:500}
#next37 .n37rail [aria-pressed=true]{color:#163430;background:#e1faf2;border-color:white}
#next37 .n37rail [aria-pressed=true] small{color:#39645e}
#next37 .n37mini{min-height:40px;font-size:13px;border:none;background:none;color:#126252;padding:6px 3px}
#next37 .n37bar{display:flex;gap:3px;margin:7px 0 0;height:5px}
#next37 .n37bar i{flex:1;border-radius:9px;background:#ffffff47}
#next37 .n37bar .n37ready{background:#def978}
#next37 .n37bar .n37target{background:#f9fffa}
#next37 .n37edit{display:grid;grid-template-columns:1fr 1fr;gap:9px}
#next37 .n37single{grid-template-columns:1fr}
#next37 .n37num{background:white;border-radius:17px;padding:8px 9px 9px;min-width:0}
#next37 .n37num label{display:block;font-size:13px;font-weight:750;text-align:center;color:#436560}
#next37 .n37num label b{font-size:11px;margin-left:4px}
#next37 .n37num input{background:none;border:0;font-size:clamp(27px,8.4vw,34px);padding:4px 0;text-align:center;letter-spacing:-.04em;min-height:49px;width:100%}
#next37 .n37num button{font-size:24px;flex:1;width:100%;max-width:none;background:#e0f1eb;border:0;padding:5px 0;min-height:49px}
#next37 .n37num button:last-child{background:#c6f49f}
#next37 .n37aux{display:grid;grid-template-columns:90px 1fr 1fr;gap:6px;align-items:center;font-size:13px;margin:6px 0}
#next37 [data-id37=delta]{font-size:13px;color:#275b53;min-height:24px;text-align:center;line-height:1.6;padding:4px 0;font-weight:700}
#next37 [data-id37=save]{width:100%;background:#105b4d;color:white;font-size:18px;min-height:55px;font-weight:800;border:0}
#next37 .n37sticky{position:sticky;bottom:0;padding:5px 0 3px;background:#f1f6f1;z-index:1}
#next37 .n37rest{display:flex;align-items:center;padding:4px 6px 4px 12px;gap:6px;background:#244041;color:white;border-radius:14px;font-size:15px;margin-bottom:8px}
#next37 .n37rest span{flex:1;font-size:16px;font-weight:800}
#next37 .n37rest button{font-size:13px;border:0;background:#ffffff22;min-height:38px}
#next37 .n37info{padding:7px 0;gap:5px;display:flex;align-items:center;justify-content:space-between;font-size:13px}
#next37 .n37info button{min-height:40px;flex-shrink:0}
#next37 .n37info span{flex:1;font-weight:750}
#next37 [role=status]{font-size:14px;color:#963f27;font-weight:700}
#next37 [role=status]:not(:empty){margin:6px 0}
#next37 details{margin:5px 0}
#next37 summary{font-weight:700;padding:11px 0;font-size:14px}
#next37 .n37slot{display:flex;align-items:center;gap:7px;justify-content:space-between;padding:9px 7px;margin:5px 0;width:100%;font-size:13px}
#next37 .n37slot[aria-current=true]{border-color:#3d7c73;background:#dcf2e9}
#next37 .n37slot b{flex:1;text-align:left}
#next37 .n37slot:disabled{opacity:1;color:#20584c;background:#e9f5e3}
#next37 .n37set{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:8px}
#next37 .n37set label{font-weight:700;color:#245b50;font-size:13px}
@media(max-width:350px){#next37{padding-inline:10px}#next37 .n37num{padding-inline:6px}#next37 .n37score{padding-inline:10px}#next37 .n37head select{font-size:16px}#next37 .n37info{font-size:12px}}`;
 // 「次の1組」は通常の下書きの一行だけを更新する。候補・調整値はダイアログ内だけで保持。
 let cue=null;
 const type=k=>({u:"アップ",f:"補助",d:"ドロップ",p:"レストポーズ"})[k]||"通常";
 const stamp=o=>JSON.stringify(o);
 const present=v=>String(v??"").trim()!=="";
 const cell=s=>[s[0],s[1],s[3]];
 const occupied=s=>present(s[0])||present(s[1])||kindOf(s[3])==="d"&&s[3][1].some(r=>r.some(present))||kindOf(s[3])==="f"&&present(s[3][1]);
 const fmt=(s,u,short=false)=>!s?"":(+s[0]?s[0]+(short?"":"kg ")+"×"+(short?"":" "):"")+(s[1]||"—")+(short&&+s[0]&&u==="回"?"":u);
 const positions=d=>d.x.flatMap((e,i)=>e.s.map((s,j)=>[i,j]));
 const match=(e,j)=>e.s.slice(0,j).filter(s=>kindOf(s[3])===kindOf(e.s[j][3])).length;
 function history(d,i,k,xs){
  const n=d.x[i].n,ls=[];
  for(let a=xs.length-1;a>=0&&ls.length<20;a--){
   const l=xs[a];
   if(l.k!=="g"||l.id===d.ed||l.d>(d.d||today())||l.d>today())continue;
   const rows=l.x.filter(z=>z[0]===n).flatMap(z=>z[1]).filter(r=>kindOf(r[2])===k);
   if(rows.length)ls.push({id:l.id,day:l.d,title:l.n,rows});
  }
  return ls;
 }
 function cues(d,i,k,refs){
  const key=i+":"+k,item=cue&&cue.at===d.at&&cue.day===(d.d||today())?cue.by.get(key):null;
  const ix=item&&item.n===d.x[i].n?refs.findIndex(o=>o.id===item.id):-1;
  return ix>=0?{ix,offset:item.offset}:{ix:0,offset:0};
 }
 function initial(d){
  if(oneByOne(d)&&at&&d.x[at[0]]?.s[at[1]]&&!d.x[at[0]].s[at[1]][2])return at;
  return openSet(d);
 }
 function mount(d,xs){
  if(d.ed||!d.x.length)return;
  const anchor=$("logBox").querySelector('[data-lift35="open"]');
  if(!anchor)return;
  const b=document.createElement("button");b.type="button";b.dataset.next37="";
  b.style.cssText="display:flex;align-items:center;justify-content:space-between;text-align:left;gap:7px;border:0;background:linear-gradient(135deg,#103638,#126557);color:#fff;margin:10px 0;width:100%;padding:13px 15px;border-radius:17px;line-height:1.4";
  function caption(o){
   const p=initial(o);
   if(!p){b.innerHTML='<b>セットを確認する</b><span>一覧 ›</span>';return}
   const [i,j]=p,e=o.x[i],s=e.s[j],k=kindOf(s[3]),refs=history(o,i,k,xs),hint=cues(o,i,k,refs),r=refs[hint.ix]?.rows[match(e,j)+hint.offset];
   b.innerHTML=`<span style="min-width:0;overflow-wrap:anywhere"><b style="display:block;color:#d4ff95;font-size:18px">次の1組　›</b><small style="display:block;font-size:13px;color:#fff">${esc(e.n)} ・ ${j+1} / ${e.s.length}</small></span><span style="text-align:right;flex-shrink:0"><small style="display:block;color:#c6eee6;font-size:12px">${r?(hint.ix?"参考・":"前回の")+type(k):"片手で入力"}</small><b style="font-size:15px">${r?esc(fmt(r,unitOf(e.n))):"開く ›"}</b></span>`;
  }
  anchor.before(b);caption(d);
   // 通常の大きなカードでも、空の行に前回の別々の組の重量・回数が混ざらないようにする。
   if(oneByOne(d)&&at&&$("fv1")){
    const [i,j]=at,e=d.x[i],s=e.s[j],k=kindOf(s[3]);
    const refs=history(d,i,k,xs),hint=cues(d,i,k,refs),ref=refs[hint.ix]?.rows[match(e,j)+hint.offset];
    if(ref&&!occupied(s)){
     if($("fv0")&&unitOf(e.n)!=="分")$("fv0").value=String(ref[0]);
     $("fv1").value=String(ref[1]);
    }
   }
  if(!live35()){
   anchor.style.cssText="display:block;text-align:left;min-height:43px;border:0;background:none;color:#286154;font-size:14px;font-weight:700;padding:5px";
   anchor.textContent="前回に挑戦（別の記録として始める） ›";
   $("logBox").append(anchor);
  }
  $("gymDesk34")?.addEventListener("count34",()=>{const o=draft();if(o?.at===d.at)caption(o)});
  b.onclick=()=>{const o=draft();if(!o||o.at!==d.at||o.ed)return drawLog();open(o)};
 }
 function open(d){
  if($("next37"))return;
  const dlg=document.createElement("dialog");
  dlg.id="next37";dlg.setAttribute("aria-label","次の1組を記録");
  const btn=(k,t,c="",attrs="")=>`<button type="button" data-id37="${k}" class="${c}" ${attrs}>${t}</button>`;
  const options=(pairs,val)=>pairs.map(([v,t])=>`<option value="${v}" ${String(v)===String(val)?"selected":""}>${esc(t)}</option>`).join("");
  const select=(k,t,pairs,v)=>`<select data-id37="${k}" aria-label="${t}">${options(pairs,v)}</select>`;
  dlg.innerHTML=`<style>${style}</style><div class="n37head"></div><section></section><div class="n37sticky"><div class="n37rest" hidden><button type="button" data-r41="open" aria-label="休憩タイマーを開く"><span></span> ›</button>${btn("more","＋30秒")}${btn("end","休憩終了")}</div><div role="status" aria-live="polite"></div>${btn("save","できた")}</div><div class="n37info"></div><div class="n37other"></div>`;
  document.body.append(dlg);
  const q=s=>dlg.querySelector(s),field=k=>q(`[data-id37="${k}"]`),msg=t=>{q("[role=status]").textContent=t};
  const section=q("section"),footer=q(".n37other"),all=logs(),state=new Map(),src=new Map(),offset=new Map();
  let position=initial(d),last=null,lock=0,confirm="",step=2.5,sec=5,changed=false;
  const session=cue&&cue.at===d.at&&cue.day===(d.d||today())?cue:null;
  if(session){step=session.step;sec=session.sec}
  let i=0,j=0,e,s,k,u,records,ref,idx,ordinal,selected,lastDone,sourceKey,slotKey;
  function before(){
   const o=draft();
   if(failed||!o||stamp(o)!==stamp(d)){
    msg(failed?"下書き保存に失敗しています。元の画面を確認してください。":"別の画面で下書きが更新されています。閉じて開き直してください。");return false;
   }
   return true;
  }
  function showRest(){
   const el=q(".n37rest"),label=rest41.peek();
   el.hidden=!label||gxPast(d);
   if(!el.hidden)el.querySelector("span").textContent=label;
  }
  const unused=ii=>{const jj=d.x[ii].s.findIndex(z=>!z[2]);return jj<0?null:[ii,jj]};
  const totalText=()=>{
   const sets=d.x.flatMap(z=>z.s.filter(x=>x[2]&&x[3]!=="u").map(x=>unitOf(z.n)==="回"?setVol(withKind([nf(x[0]),nf(x[1])],x[3])):0));
   const sum=+sets.reduce((n,x)=>n+x,0).toFixed(2);
   return "本番 "+sets.length+"組"+(sum>0?" ・ 総重量 "+sum.toLocaleString('ja-JP')+" kg":"");
  };
  const plan=()=>positions(d).map(([a,b])=>{
   const ex=d.x[a],v=ex.s[b],kind=kindOf(v[3]),old=v[2]||occupied(v),txt=old?fmt(v,unitOf(ex.n)):"未入力";
   return btn("slot-"+a+"-"+b,`<b>${v[2]?"✓ ":""}${esc(ex.n)}　${b+1}<small>${type(kind)}${!v[2]&&old?"・途中":""}</small></b><span>${esc(txt)}${kind==="f"?'<small>＋補助 '+esc(v[3][1]||"—")+'回</small>':kind==="d"?'<small>↓ '+esc(v[3][1].map(z=>fmt(z,"回",true)).join(" → "))+'</small>':""}</span>`,"n37slot",`${v[2]?"disabled":""} aria-current="${!!position&&i===a&&j===b}"`);
  }).join("");
  const collect=()=>Array.from(section.querySelectorAll("input")).map(t=>t.value);
  const array=(z,prev)=>{
   const pref=(a,b)=>present(a)?String(a):String(b??"");
   const v=[u==="分"?"0":pref(z[0],prev?.[0]??0),pref(z[1],prev?.[1])];
   if(k==="f")v.push(pref(z[3][1],prev?.[2]?.[1]));
   if(k==="d")z[3][1].forEach(([w,r],a)=>v.push(pref(w,prev?.[2]?.[1]?.[a]?.[0]),pref(r,prev?.[2]?.[1]?.[a]?.[1])));
   return v;
  };
  function paint(){
   confirm="";msg("");showRest();
   const count=positions(d).filter(([a,b])=>d.x[a].s[b][2]).length,total=allSets(d);
   const names=d.x.map((x,index)=>[index,`${x.n}　${x.s.filter(v=>v[2]).length}/${x.s.length}`]);
   const title=t=>q(".n37head").innerHTML=t+btn("close","閉じる");
   const save=field("save");save.hidden=!position;save.disabled=Date.now()<lock;
   q(".n37info").innerHTML=last?`<span>✓ ${esc(last.text)}</span>${btn("undo","取り消す")}`:'<small>「できた」を押した組だけ下書きに反映します。</small>';
   if(!position){
    title("<b>ここまでの記録</b>");section.innerHTML=`<div class="n37score"><small>今回の下書き</small><strong>${count} / ${total} セット</strong><small>${totalText()}</small><p>すべて入力しました。閉じて「終わって保存する」を押すと、履歴に残ります。</p></div>`;footer.innerHTML=plan();dlg.scrollTop=0;return;
   }
   [i,j]=position;e=d.x[i];s=e.s[j];k=kindOf(s[3]);u=unitOf(e.n);sourceKey=i+":"+k;slotKey=i+":"+j;
   title(d.x.length>1?select("exercise","記録する種目",names,i):`<b>${esc(e.n)}</b>`);
   records=history(d,i,k,all);
   if(!src.has(sourceKey)){const hint=cues(d,i,k,records);src.set(sourceKey,hint.ix);offset.set(sourceKey,hint.offset)}
   if(state.has(slotKey))src.set(sourceKey,state.get(slotKey).day);
   ref=records[src.get(sourceKey)||0];ordinal=match(e,j);
   idx=state.get(slotKey)?.at??(ordinal+(offset.get(sourceKey)||0));
   if(!ref?.rows[idx])idx=-1;
   selected=ref?.rows[idx];
   lastDone=e.s.slice(0,j).reverse().find(z=>z[2]&&kindOf(z[3])===k&&!rowCheck34(z,u));
   const fallback=selected||(!ref&&lastDone?cell(lastDone):null);
   const mismatch=k==="d"&&fallback&&s[3][1].length!==fallback[2][1].length;
   const active=state.get(slotKey)?.values||array(s,mismatch?null:fallback);
   const fixed=flow51.pin(d,i,j),planned=flow51.planned(d,i,j);
   if(!state.has(slotKey)&&planned){active[0]=planned[0];active[1]=planned[1]}
   if(!state.has(slotKey)&&fixed){active[0]=fixed;active[1]=""}
   const days=records.map((x,a)=>[a,`${isoOf(x.day)} ・ ${x.title} ・ ${x.rows.length}組`]);
   const link=ref?`<div class="n37rail" aria-label="参考にするセット">${ref.rows.map((r,a)=>btn("ref-"+a,`<small>${a+1}組目</small>${esc(fmt(r,u,true))}`,"",`aria-pressed="${idx===a}" aria-label="${a+1}組目の${esc(fmt(r,u))}を使う"`)).join("")}</div>`:"";
   const label=ref?(src.get(sourceKey)?"参考":"前回")+" "+dstr(ref.day).split("（")[0]:"前回の"+type(k)+"なし";
   const headline=selected?fmt(selected,u):ref?"候補を選ぶ":lastDone?fmt(lastDone,u):"初回の入力";
   const note=selected?(k==="p"?tech66.tag(selected[2]):k==="f"?`＋補助${selected[2][1]}回`:k==="d"?"↓ "+selected[2][1].map(r=>fmt(r,u,true)).join(" → "):""):ref?"同じ順番の記録なし":lastDone?"今日の直前の組":"実績を入力してください";
   const pane=`<div class="n37score"><div class="n37row"><span class="n37title">${j+1} / ${e.s.length} セット ・ ${type(k)}</span><small>${label}</small></div><div class="n37bar">${e.s.map((z,n)=>`<i class="${z[2]?"n37ready":n===j?"n37target":""}"></i>`).join("")}</div>
    <div class="n37ref"><span><strong>${esc(headline)}</strong>${note?`<small>${esc(note)}</small>`:""}</span>${selected?btn("use","この値<br>を使う","n37refit"):""}</div>${link}</div>`;
   const stepper=(a,n,b,show)=>`<div class="n37num"><label>${n}<b>${show}</b><input data-id37="v${a}" aria-label="${n}" inputmode="${a?"numeric":"decimal"}" maxlength="12" autocomplete="off" value="${esc(active[a])}"></label><div class="n37row">${btn("minus-"+a,"−","",`aria-label="${n}を${b}減らす"`)}${btn("plus-"+a,"＋","",`aria-label="${n}を${b}増やす"`)}</div></div>`;
   const aux=(a,l,dec)=>`<input data-id37="v${a}" aria-label="${l}" inputmode="${dec?"decimal":"numeric"}" maxlength="12" placeholder="${dec?"kg":"回"}" value="${esc(active[a])}">`;
   const inc=u==="秒"?sec:1;
   section.innerHTML=pane+flow51.liveHint(d,i,j)+`<div class="n37row"><small>${state.has(slotKey)?"調整中":occupied(s)?"入力途中の値を優先":"実際の記録に調整"}</small>
    ${lastDone?btn("prev","直前 "+esc(fmt(lastDone,u,true)),"n37mini"):""}${btn("reset","元の値","n37mini")}</div>
    <div class="n37edit ${u==="分"?"n37single":""}">${u==="分"?'<input type="hidden" data-id37="v0" value="0">':stepper(0,"重さ kg",step,`±${step}`)}${stepper(1,u==="回"?"回数":"時間 "+u,inc,`±${inc}`)}</div>
    ${k==="p"?`<small>休憩と追加回数は元の欄で調整　${esc(tech66.tag(s[3]))}</small>`:k==="d"?s[3][1].map((r,a)=>`<div class="n37aux"><b>↓${a+1}段 kg × 回</b>${aux(2+a*2,`${a+1}段 重さ`,true)}${aux(3+a*2,`${a+1}段 回数`)}</div>`).join(""):k==="f"?`<div class="n37aux"><b>＋ 補助回数</b>${aux(2,"補助回数")}回</div>`:""}<div data-id37="delta" aria-live="polite"></div>`;
   const widths=u==="分"?"":`<label>重さの刻み${select("step","重さの刻み",[.25,.5,1,1.25,2,2.5,5,10].map(x=>[x,x+" kg"]),step)}</label>`;
   footer.innerHTML=`<details data-list37><summary>全種目と入力先を確認　${count} / ${total}</summary><small>${totalText()}（回の本番のみ集計）</small>${plan()}</details>
   <details data-pref37><summary>${days.length>1?"別の日の記録・":""}入力の設定</summary>
   ${days.length>1?`<label>参考にする記録${select("record","参考にする記録",days,src.get(sourceKey)||0)}</label>`:""}
   <div class="n37set">${widths}${u==="秒"?`<label>時間の刻み${select("sec","時間の刻み",[1,5,10,15,30].map(v=>[v,v+"秒"]),sec)}</label>`:""}${u!=="分"?btn("bw","重さを0に"):""}</div>
   <small>同じ種目・同じ種類の直近20件まで。候補を選ぶと次の組もその続きになります。下書きの入力を優先します。閉じると未反映の調整は消えます。</small></details>`;
   save.textContent=`${j+1}セット目　できた`;
   const rail=q(".n37rail"),sel=rail?.querySelector('[aria-pressed="true"]');
   if(sel)rail.scrollLeft=sel.offsetLeft-rail.offsetLeft+sel.offsetWidth/2-rail.clientWidth/2;
   dlg.scrollTop=0;preview();if(mismatch)msg("ドロップの段数が異なるため自動入力しません。各段の実績を入力してください。");
  }
  const str=v=>String(calcNum33(v));
  function row(){
   const v=collect(),w=v[0],r=v[1];
   if(!present(w))return "重さがないときは0を入力してください。";
   if(!present(r))return `実績（${u}）を入力してください。`;
   const error=rowCheck34([w,r],u);
   if(error)return error;
   let extra=s[3]||0;
   if(k==="f"){
    if(!present(v[2])||rowCheck34([w,r,0,["f",v[2]]],u))return "補助回数は1〜50の整数で入力してください。";
    extra=["f",str(v[2])];
   }else if(k==="d"){
    const rows=[];
    for(let a=2;a<v.length;a+=2){
     if(!present(v[a])||!present(v[a+1])||rowCheck34(v.slice(a,a+2),"回"))return "落とした段ごとに重量と回数を入力してください。";
     rows.push([str(v[a]),str(v[a+1])]);
    }
    extra=["d",rows];
   }
   return [str(w),str(r),1,extra];
  }
  function preview(){
   const v=row(),delta=field("delta");
   const sign=x=>(x>0?"＋":x<0?"−":"")+Math.abs(+x.toFixed(2));
   if(typeof v==="string"){delta.textContent=v;return}
   if(selected){
    const dw=v[0]-selected[0],dr=v[1]-selected[1];
    delta.textContent=(k==="d"||k==="f"?"主セット":"選んだ組")+"と比べて　"+(dw?sign(dw)+" kg ・ "+sign(dr)+u:dr?"同じ重さで "+sign(dr)+u:"同じ内容");
   }else delta.textContent=u==="回"&&+v[0]&&k!=="u"?`この1組　${+setVol(withKind([+v[0],+v[1]],v[3])).toFixed(2)} kg`:k==="u"?"アップは総重量から除外":"実績を確認してください";
  }
  function adjust(){
   confirm="";msg("");state.set(slotKey,{values:collect(),at:idx,day:src.get(sourceKey)||0});
   preview();
  }
  function choose(z,n){
   if(!z)return;
   if(k==="d"&&z[2][1].length!==s[3][1].length){
    msg("ドロップの段数が違います。通常画面で段数を合わせるか、各段の実績を直接入力してください。");return;
   }
   const empty=["","",0,k==="f"?["f",""]:k==="d"?["d",s[3][1].map(()=>["",""])]:s[3]];
   state.set(slotKey,{values:array(empty,z),at:n,day:src.get(sourceKey)||0});paint();
  }
  function ask(key,t){
   if(confirm===key){confirm="";return true}
   confirm=key;msg(t);return false;
  }
  function write(o){
   if(!before())return false;
   saveDraft(o);
   if(failed){msg("端末に保存できませんでした。未反映のため、元の入力を確認してください。");return false}
   d=o;changed=true;return true;
  }
  function commit(){
   if(!position||Date.now()<lock||s[2])return;
   const v=row();if(typeof v==="string")return msg(v);
   const replacing=(present(s[0])&&calcNum33(s[0])!==+v[0])||(present(s[1])&&calcNum33(s[1])!==+v[1])||((k==="f"||k==="d")&&occupied(s)&&stamp(s[3])!==stamp(v[3]));
   if(replacing&&!ask("replace","入力途中の値が変わります。直す場合は「できた」をもう一度押してください。"))return;
   const next=JSON.parse(stamp(d));next.x[i].s[j]=v;
   if(!write(next))return;
   last={text:`${e.n} ${j+1}組目　${fmt(v,u)}`,pos:[i,j],prev:s,offset:offset.get(sourceKey),key:sourceKey};
   state.delete(slotKey);if(idx>=0)offset.set(sourceKey,idx-ordinal);
   const following=d.x[i].s.findIndex((v,b)=>b>j&&!v[2]);
   position=flow51.advance(d,i,j,following>=0?[i,following]:openSet(d,i));
   lock=Date.now()+550;paint();setTimeout(()=>{if(dlg.open&&Date.now()>=lock)field("save").disabled=false},580);
  }
  function undo(){
   if(!last)return;
   const [a,b]=last.pos,next=JSON.parse(stamp(d));next.x[a].s[b]=last.prev;
   if(!write(next))return;
   rest41.undo(d,a,b);flow51.rolled(d,a,b);position=last.pos;offset.set(last.key,last.offset||0);last=null;lock=0;paint();msg("この組を入力前に戻しました。");
  }
  function exit(){
   if(state.size&&!ask("discard","まだ「できた」を押していない調整があります。破棄するにはもう一度閉じてください。"))return;
   dlg.close();
  }
  dlg.oninput=ev=>{if(ev.target.matches("section input"))adjust()};
  dlg.onchange=ev=>{
   const id=ev.target.dataset.id37,value=+ev.target.value;
   if(id==="exercise"){
    const p=unused(value);
    if(!p){msg("この種目はすべて入力済みです。");field("exercise").value=i;return}
    position=p;paint();
   }else if(id==="record"){
    src.set(sourceKey,value);offset.delete(sourceKey);
    if(state.has(slotKey)){
     state.set(slotKey,{at:ordinal,day:value,values:collect()});paint();msg("調整した値は残しました。参考の値を使う場合は、使いたい組を押してください。");
    }else paint();
   }else if(id==="step"||id==="sec"){
    if(id==="step")step=value;else sec=value;
    paint();
   }
  };
  dlg.onclick=ev=>{
   const b=ev.target.closest("button[data-id37]");if(!b||b.disabled)return;
   const [cmd,a,h]=b.dataset.id37.split("-"),n=+a;
   if(cmd==="close")return exit();
   if(cmd==="undo")return undo();
   if(cmd==="more"){if(rest41.peek())rest41.change(30);return showRest()}
   if(cmd==="end"){stopTimer();return showRest()}
   if(!position)return;
   if(cmd==="save")return commit();
   if(cmd==="slot"){if(!d.x[n]?.s[+h]||d.x[n].s[+h][2])return;position=[n,+h];return paint()}
   if(cmd==="reset"){state.delete(slotKey);return paint()}
   if(cmd==="ref"||cmd==="use")return choose(ref?.rows[cmd==="ref"?n:idx],cmd==="ref"?n:idx);
   if(cmd==="prev")return choose(cell(lastDone),idx);
   if(cmd==="bw"){field("v0").value="0";return adjust()}
   if(cmd==="minus"||cmd==="plus"){
    const el=field("v"+n),v=present(el.value)?calcNum33(el.value):0;
    if(!Number.isFinite(v))return msg("数値を確認してから調整してください。");
    const x=+(v+(cmd==="minus"?-1:1)*(n===0?step:u==="秒"?sec:1)).toFixed(2);
    el.value=String(Math.max(n,Math.min(999,x)));adjust();
   }
  };
  const leave=()=>dlg.close(),loop=setInterval(showRest,500);
  window.addEventListener("hashchange",leave);
  dlg.oncancel=ev=>{ev.preventDefault();exit()};
  dlg.onclose=()=>{
   clearInterval(loop);window.removeEventListener("hashchange",leave);dlg.remove();
   if(changed&&stamp(draft())===stamp(d)){
    const by=new Map(session?.by||[]);
    for(const [key,index] of src){
     const [ii,kind]=key.split(":"),record=history(d,+ii,kind,all)[index];
     if(record)by.set(key,{n:d.x[ii].n,id:record.id,offset:offset.get(key)||0});
    }
    cue={at:d.at,day:d.d||today(),step,sec,by};
   }
   if(view==="log"&&LT==="log"&&(changed||stamp(draft())!==stamp(d))){
    at=position;xopen="";redoLog();
   }
  };
  dlg.showModal();paint();
 }
 return {mount};
})();

// 既存の保存処理と整理画面で、空欄を埋める順序と丸め方を共有する。
function logValue44(e,j,old){
 const s=e.s[j], l=lastOf(e.n,old);
 const p=sameSet(l,j,kindOf(s[3]),e)||[nf((beforeSet(e,j)||[0])[0])];
 if(nf(s[1])>0)fillKind(e,j,old);
 return withKind([String(s[0]).trim()?nf(s[0]):p[0],Math.round(nf(s[1]))],s[3]);
}

// 実施中だけのセット整理。1件ずつのプレビュー確定時だけ DK に書く。
const gym44=(()=>{
 const dup=o=>JSON.parse(JSON.stringify(o)), str=JSON.stringify, has=x=>!!String(x??"").trim();
 const short=n=>(+n.toFixed(2)).toLocaleString("ja-JP",{maximumFractionDigits:2});
 const main=s=>!s.k||s.k==="u", special=s=>s.k==="f"||s.k==="d";
 const label=s=>({u:"アップ",f:"補助",d:"ドロップ",p:"レストポーズ"})[s.k]||"本番";
 const mark=s=>s.err?"要修正":!s.v?"空き":s.done?"完了":"未完了";
 const text=s=>s.v?((s.unit!=="回"&&!s.v[0]?"":s.v[0]+" kg × ")+s.v[1]+s.unit+
    (s.k==="p"?tech66.tag(s.v[2]):s.k==="f"?` ＋補助${s.v[2]?.[1]||0}回`:s.k==="d"?s.v[2]?.[1].map(z=>` → ${z[0]}kg × ${z[1]}回`).join("")||"":""))
    :s.err?esc(String(s.raw[0]||"—"))+" × "+esc(String(s.raw[1]||"—")):"入力なし";
 const detail=s=>[text(s),s.k==="f"&&s.v?"":label(s),mark(s),s.infer?"補完あり":""].filter(Boolean).map(a=>`<span>${a}</span>`).join(" · ");
 // fillKind は補助・ドロップの補完を実データへ書き込むため、必ずコピーで集計。
 function read(d,old){
  return dup(d).x.map((e,i)=>{
   const unit=unitOf(e.n), prev=lastOf(e.n,old);
   return e.s.map((s,j)=>{
    const raw=d.x[i].s[j], k=kindOf(s[3]), done=!!s[2], noReps=!has(s[1]);
    let err=rowCheck34(s,unit), v=null, from="", extra=false;
    if(!err&&noReps&&(done||has(s[0])||k==="d"&&s[3][1].some(r=>r.some(has))))
     err=(unit==="回"?"回数":"時間")+"が未入力です。";
    if(!err&&!noReps){
     if(!nf(s[1]))err="数字を確認してください。";
     else if(!fillKind(e,j,old))err="ドロップ後の回数を入れてください。";
     else{
      v=logValue44(e,j,old);
      if(!has(raw[0])&&(unit==="回"||v[0]))from=sameSet(prev,j,k,e)?"前回":has((beforeSet(e,j)||[])[0])?"直前":"重量なし";
      extra=str(raw[3])!==str(s[3]);
     }
    }
    return {raw,i,j,k,unit,v,done,err,from,extra,infer:!!from||extra};
   });
  });
 }
 function tally(rows){
  const valid=rows.filter(s=>s.v), warm=valid.filter(s=>s.k==="u").length;
  return {n:valid.length,warm,work:valid.length-warm,vol:valid.reduce((n,s)=>n+(s.unit==="回"?setVol(s.v):0),0),
   fix:rows.filter(s=>s.err).length,empty:rows.filter(s=>!s.v&&!s.err).length,
   infer:valid.filter(s=>s.infer).length,unchecked:valid.filter(s=>!s.done).length};
 }
 function mount(d){
  if(d.ed||gxPast(d)||!d.x.length)return;
  const spot=$("logBox").querySelector("[data-next37]")||$("gymDesk34");
  if(!spot)return;
  const b=document.createElement("button");
  b.type="button";b.dataset.gym44="";
  b.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:5px;width:100%;min-height:44px;font:inherit;font-size:14px;font-weight:750;color:#17594c;background:#eff8f2;border:1px solid #cee5d7;border-radius:13px;padding:7px 10px;margin:6px 0 10px";
  b.innerHTML='<span>セット整理・保存前の確認</span><span aria-hidden="true">›</span>';
  spot.after(b);
  b.onclick=()=>{
   const cur=draft();
   if(failed){$("logErr")?.scrollIntoView({block:"center"});return}
   if(!cur||cur.at!==d.at||cur.ed||gxPast(cur))return drawLog();
   open(cur);
  };
 }
 const btn=(cmd,t,clazz="",attr="")=>`<button type="button" data-g44="${cmd}" class="${clazz}" ${attr}>${t}</button>`;
 const opt=(v,t,p)=>`<option value="${v}" ${p?"selected":""}>${esc(t)}</option>`;
 function open(initial){
  if($("gym44"))return;
  const dialog=document.createElement("dialog"), q=s=>dialog.querySelector(s);
  dialog.id="gym44";dialog.setAttribute("aria-label","セット整理・保存前の確認");
  dialog.innerHTML=`<style>${style}</style><header><b>セット整理</b><small data-t44></small>${btn("close","記録に戻る")}</header><section></section><aside role="status"></aside><footer></footer>`;
  document.body.append(dialog);
  const clock=new MutationObserver(()=>{q("[data-t44]").textContent=rest41.peek()});
  if($("tleft"))clock.observe($("tleft"),{childList:true});q("[data-t44]").textContent=rest41.peek();
  const mid=q("section"),foot=q("footer"),message=q("aside");
  const old=gxOld(initial,logs()), historyStamp=str(old), undo=[];
  let activeFilter="",d=initial, map=read(d,old), ex=at?.[0]||0, selected=new Set(), preview=null, mode="", jump=null, changed=false, conflict=false;
  if(!map[ex]||!map[ex].length)ex=0;
  const first=map.flat().find(a=>a.err);
  if(first)ex=first.i;
  const rows=()=>map[ex], pick=()=>rows().filter(a=>selected.has(a.j));
  const exName=(i,src=d)=>`${i+1}. ${src.x[i].n}`;
  const unit=()=>unitOf(d.x[ex].n);
  const summary=t=>`本番 ${t.work}　アップ ${t.warm}　${short(t.vol)} kg`;
  const msg=t=>{message.textContent=t};
  function current(){
   if(conflict||failed||str(draft())!==str(d)||str(gxOld(d,logs()))!==historyStamp){
    conflict=true;msg("別の変更を検出しました。上書きせず、記録に戻って開き直してください。");return false;
   }
   return true;
  }
  function close(){
   window.removeEventListener("hashchange",leave);
   clock.disconnect();dialog.remove();
   if(location.hash!=="#log")return;
   if(jump&&!conflict){
    const [i,j,field]=jump;
    building=true;at=null;xopen=i+":"+j;drawLog();
    const el=$("logBox").querySelector(`[data-lv="${i}:${j}:${field}"]`);
    el?.focus({preventScroll:true});el?.scrollIntoView({block:"center"});
   }else if(changed||conflict){redoLog();$("logBox").querySelector("[data-gym44]")?.focus({preventScroll:true})}
  }
  function leave(){dialog.close()}
  dialog.addEventListener("close",close,{once:true});
  window.addEventListener("hashchange",leave);
  const choose=(s,yes)=>yes?selected.add(s.j):selected.delete(s.j);
  function row(s){
   const sub=s.err||[label(s),s.from?`${s.from}から${s.v[0]}kg`.replace("重量なしから0kg","空欄は0kg"):"",s.extra?"補助・段を補完":""].filter(Boolean).join(" · ");
   return `<article>${btn("pick",`<b>${s.j+1}</b><span><strong>${text(s)}</strong><small>${esc(sub)}</small></span><em>${mark(s)}</em>`,s.err?"warn":"",`data-n44="${s.j}" aria-pressed="${selected.has(s.j)}"`)}${btn("jump","直す","",`data-n44="${s.j}" aria-label="${s.j+1}セット目を記録画面で直す"`)}</article>`;
  }
  function home(info=""){
   preview=null;mode="";activeFilter="";selected.clear();msg(info);
   const t=tally(map.flat()), now=tally(rows());
   mid.innerHTML=`<div class="g44card"><small>保存予定　全 ${d.x.length} 種目の入力</small><b>${summary(t)}</b>
    <small>回数・時間を入力すると未完了でも保存されます。時間種目とアップはこの重量集計の対象外です。</small></div>
    <div class="g44chips">${[["fix","要修正"],["unchecked","未完了"],["infer","補完あり"],["empty","空き"]].map(([k,c])=>btn(k,`${c} ${t[k]}`,k==="fix"&&t.fix?"warn":"",!t[k]?"disabled":"")).join("")}</div>
    <label><select aria-label="種目を選ぶ" data-field44="exercise">${map.map((r,i)=>opt(i,exName(i)+"　"+tally(r).n+"組"+(r.some(s=>s.err)?"・要修正":""),i===ex)).join("")}</select></label>
    <div class="g44line"><small>${summary(now)}</small>${btn("next","次の種目 ›","",map.length<2?"disabled":"")}</div>
    <p>直したいセットをタップしてまとめて選択</p><div class="g44chips">${btn("all","全選択")}${btn("work","本番だけ")}${btn("warm","アップだけ")}${btn("none","解除")}</div>
    <div class="g44rows">${rows().map(row).join("")||"<p>セットがありません。記録画面で追加できます。</p>"}</div>
    <details><summary>全種目の保存予定を見る</summary>${map.map((r,i)=>`<p><b>${esc(exName(i))}</b></p>${r.filter(a=>a.v||a.err).map(a=>`<small>${a.j+1}　${detail(a)}${a.err?"　"+esc(a.err):""}</small>`).join("")||"<small>保存なし</small>"}${btn("go","この種目へ","",`data-n44="${i}"`)}`).join("")}</details>`;
   mid.scrollTop=0;toolbar();
  }
  function toolbar(){
   q(".g44rows").querySelectorAll('[data-g44="pick"]').forEach(b=>b.setAttribute("aria-pressed",selected.has(+b.dataset.n44)));
   foot.innerHTML=`${undo.length?btn("undo","1つ戻す"):""}${btn("edit",selected.size?`${selected.size}組をまとめて直す ›`:"セットを選択","solid",!selected.size?"disabled":"")}`;
  }

const modes=()=>[
   ...(unit()==="分"?[]:[["delta","重量を増減"],["weight","同じ重量に"],["pair","片側→合計"],["pin","補完を固定"]]),
   ["reps",unit()==="回"?"回数を直す":`時間を直す（${unit()}）`],
   ["warmup","アップに"],["normal","本番に"],["done","完了に"],["release","未完了に"],
   ["move","別の種目へ"],["order","順番を変更"],["clear","入力を消す"],["remove","行を外す"]
  ];
  const title=()=>modes().find(a=>a[0]===mode)?.[1];
  const number=(key,label,holder,decimal=true)=>`<label>${label}<input data-field44="${key}" inputmode="${decimal?"decimal":"numeric"}" placeholder="${holder}" autocomplete="off" maxlength="9"></label>`;
  const field=k=>q(`[data-field44="${k}"]`);
  function edit(){
   preview=null;mode="";msg("");
   mid.innerHTML=`<h3>${esc(exName(ex))}</h3>
    <p>選択中の ${pick().length} 組</p><div class="g44picked">${pick().map(s=>`<small>${s.j+1}　${detail(s)}</small>`).join("")}</div>
    <div class="g44modes">${modes().map(([k,t])=>btn(k,t,["remove","clear"].includes(k)?"risk":"","aria-pressed=false")).join("")}</div>
    <div class="g44args"></div>`;
   foot.innerHTML=btn("back","選び直す")+btn("review","変更を確認","solid","disabled");
   mid.scrollTop=0;
  }
  function settings(key){
   mode=key;msg("");
   q(".g44modes").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.g44===mode));
   const note=t=>`<p>${t}</p>`, args=q(".g44args");
   const to=d.x.map((e,n)=>n!==ex&&unitOf(e.n)===unit()?opt(n,exName(n)):"").join("");
   const quick=(key,opts)=>`<div class="g44chips">${opts.map(v=>btn("fill",String(v),"",`data-fieldname="${key}" data-amount="${v}"`)).join("")}</div>`;
   args.innerHTML=({
    delta:`<div class="g44split"><label>増減<select data-field44="sign">${opt(1,"＋ 足す")}${opt(-1,"− 引く")}</select></label>${number("amount","重量差（kg）","例 2.5")}</div>${quick("amount",[1.25,2.5,5,10,20])}${note("選択中の各重量に同じ差を適用します。補完値も含みます。")}`,
    weight:number("amount","重量をそろえる（kg）","0〜999")+note("自重で残す場合は 0 を入力。回数と完了状態はそのままです。"),
    pair:number("bar","バー・器具の重量（kg）","例 20")+quick("bar",[0,10,15,20])+note("今の入力を片側分として 2 倍し、バーの重さを足します。左右同重量で片側分だけを記入した場合に使います。"),
    pin:note("前回・直前の組からの重量や、補助回数・ドロップ段の補完値を、今の数字で入力済みにします。"),
    reps:number("amount",unit()==="回"?"自力で行った回数（回）":`時間（${unit()}）`,"1〜999",false)+quick("amount",unit()==="秒"?[15,30,45,60,90]:[1,3,5,8,10])+note("未入力の行も保存予定に加わります。重量が空欄の場合は補完値を確認してください。"),
    warmup:note("アップも保存されます。週のセット数や自己ベストの集計から外れます。"),
    normal:note("アップから通常セットに戻します。補助・ドロップはそのまま移動できますが、ここでは種類を変えられません。"),
    done:note("回数・時間が入ったセットを完了にします。休憩タイマーは開始しません。"),
    release:note("チェックだけを外します。数字は残り、履歴にも保存されます。"),
    move:to?`<label>移動先（${unit()}の種目のみ）<select data-field44="target">${opt("","移動先を選択")}${to}</select></label>
     <label>入れる位置<select data-field44="place">${opt("slot","空いている通常枠を優先")}${opt("first","先頭に挿入")}${opt("last","末尾に追加")}</select></label>
     ${note("移動先の入力は上書きしません。枠が足りない分は末尾に追加します。")}`:note("同じ単位の別種目がありません。記録画面で追加してからお試しください。"),
    order:`<label>まとめて入れる位置<select data-field44="place">${opt("","位置を選択")}${rows().map(s=>selected.has(s.j)?"":opt(s.j,`${s.j+1}組目の前・${s.v?s.v[0]+"kg × "+s.v[1]+unit():mark(s)}`)).join("")}${opt("last","末尾")}</select></label>${note("選んだセット同士の順番は維持します。")}`,
    clear:note("選択した組の重量・回数・補助やドロップの詳細・チェックを消し、空の通常枠に戻します。"),
    remove:note("選択した行を入力ごと外します。全て外すと次に使える空の通常枠が1組残ります。")
   })[mode];
   q('[data-g44="review"]').disabled=mode==="move"&&!to;
   mid.scrollTop=mid.scrollHeight;
  }
  function parse(key,whole=false){
   const s=field(key).value.trim().normalize("NFKC");
   if(!(whole?/^\d{1,3}$/:/^\d{1,3}(?:\.\d{1,2})?$/).test(s)||whole&&+s<1)
    throw Error(whole?"1〜999 の整数で入力してください。":"0〜999kg、小数第2位まで入力できます。");
   return Number(s);
  }
  // 関係しない行も含め、入力順・移動先の違いで補完元が変わる場合だけ元値を明記する。
  function propose(){
   const src=pick(), next=dup(d), slots=next.x[ex], before=slots.s.slice(), targets=src.map(s=>before[s.j]);
   const chosen=new Set(targets), beforeRows=new Map(), affected=new Set([ex]);
   next.x.forEach((e,i)=>e.s.forEach((s,j)=>beforeRows.set(s,map[i][j])));
   let dest=ex, note="", pinned=0;
   const blank=()=>["","",0,null];
   const requireValue=s=>{if(!s.v)throw Error(`${s.j+1}組目を先に入力・修正してください。`)};
   const changeWeight=["weight","delta","pair"].includes(mode), removal=mode==="remove"||mode==="clear";
   const checkedW=n=>{
    if(!Number.isFinite(n)||n<0||n>999)throw Error("変更後の重量が 0〜999 kg を外れます。");
    return String(+n.toFixed(2));
   };
   if((changeWeight||mode==="warmup"||mode==="normal")&&src.some(s=>!main(s)))
    throw Error("補助・ドロップの詳細を守るため、通常かアップだけを選んでください。");
   if(mode==="move"||mode==="order"){
    const place=field("place").value;
    if(!place)throw Error("移す位置を選んでください。");
    slots.s=before.filter(s=>!chosen.has(s));
    if(mode==="move"){
     const v=field("target").value;
     if(!v||+v===ex||unitOf(next.x[+v]?.n)!==unit())throw Error("同じ単位の移動先を選んでください。");
     dest=+v;affected.add(dest);
     if(!slots.s.length)slots.s.push(blank());
     const end=next.x[dest].s;
     if(place==="slot"){
      const free=end.map((s,i)=>!occupied34(s)?i:-1).filter(i=>i>=0);
      targets.forEach((s,j)=>j<free.length?end[free[j]]=s:end.push(s));
      note=`通常の空き枠を ${Math.min(free.length,targets.length)} 組使用。残りは末尾に追加。`;
     }else end.splice(place==="first"?0:end.length,0,...targets);
    }else slots.s.splice(place==="last"?slots.s.length:slots.s.indexOf(before[+place]),0,...targets);
   }else if(mode==="remove"){
    slots.s=before.filter(s=>!chosen.has(s));if(!slots.s.length)slots.s.push(blank());
   }else{
    src.forEach((s,n)=>{
     const r=targets[n];
     if(mode==="weight")r[0]=checkedW(parse("amount"));
     if(mode==="delta"||mode==="pair"){
      const w=has(r[0])?nf(r[0]):s.v?.[0];
      if(rowCheck34([r[0],""],unit())||w===undefined||mode==="pair"&&!has(r[0]))throw Error(`${s.j+1}組目の重量を先に入力・修正してください。`);
      r[0]=checkedW(mode==="pair"?w*2+parse("bar"):(Math.round(w*100)+Number(field("sign").value)*Math.round(parse("amount")*100))/100);
     }
     if(mode==="reps")r[1]=String(parse("amount",true));
     if(mode==="pin"){
      requireValue(s);
      if(s.from)r[0]=String(s.v[0]);
      if(s.extra)r[3]=dup(s.v[2]);
     }
     if(mode==="warmup"||mode==="normal")r[3]=mode==="warmup"?"u":null;
     if(mode==="done"||mode==="release"){
      requireValue(s);r[2]=mode==="done"?1:0;
     }
     if(mode==="clear")r.splice(0,r.length,...blank());
    });
   }
   // 変更行の重さが後ろへ連鎖しないよう、先頭から補完値を再評価する。
   for(const i of affected){
    const e=next.x[i], tmp=dup(e);
    e.s.forEach((r,j)=>{
     const prev=beforeRows.get(r);
     if(!prev?.v||chosen.has(r)&&removal)return;
     const wWanted=!(changeWeight&&chosen.has(r)), raw=tmp.s[j];
     const v=logValue44(tmp,j,old);
     let locked=false;
     if(wWanted&&!has(r[0])&&v[0]!==prev.v[0]){
      raw[0]=r[0]=String(prev.v[0]);locked=true;
     }
     if(special(prev)&&str(v[2])!==str(prev.v[2])){
      raw[3]=r[3]=dup(prev.v[2]);locked=true;
     }
     if(locked)pinned++;
    });
   }
   const out=read(next,old), byRef=new Map();
   next.x.forEach((e,i)=>e.s.forEach((s,j)=>byRef.set(s,out[i][j])));
   for(const [r,after] of byRef){
    const prev=beforeRows.get(r);
    if(chosen.has(r)&&after.err&&!removal)throw Error(`${prev.j+1}組目　${after.err}`);
    if(prev?.v&&chosen.has(r)&&["move","order","done","release","pin"].includes(mode)&&str(after.v)!==str(prev.v))
     throw Error("補完値が変わります。補助やドロップの数値を先に固定してください。");
    if(prev?.v&&!chosen.has(r)&&str(after.v)!==str(prev.v))throw Error("ほかの組の補完値が変わります。重量を先に入力してください。");
    if(prev?.err&&!chosen.has(r)&&!after.err)throw Error("別の組の未入力を先に直してください。");
   }
   if(str(d)===str(next))throw Error("変更がありません。セットや操作を選び直してください。");
   const afterEach=targets.map(s=>byRef.get(s));
   const index=new Map();
   for(const [r,after] of byRef){
    const prev=beforeRows.get(r);
    if(prev&&!(removal&&chosen.has(r)))index.set(prev.i+":"+prev.j,{i:after.i,j:after.j,done:after.done});
   }
   return {next,out,dest,note,pinned,src,afterEach,removal,index};
  }

function review(){
   if(!current())return;
   let result;
   try{result=propose()}catch(error){msg(error.message);return}
   const {src,out,dest,note,pinned,afterEach,removal}=result;
   const before=tally(map.flat()), after=tally(out.flat());
   const impacts=[...new Set([ex,dest])].map(i=>{
    const a=tally(map[i]), b=tally(out[i]), diff=+(b.vol-a.vol).toFixed(2);
    const metrics=[a.work===b.work?"":`本番 ${a.work} → ${b.work}組`,a.warm===b.warm?"":`アップ ${a.warm} → ${b.warm}組`,diff?`${diff>0?"+":""}${short(diff)} kg`:""].filter(Boolean);
    return metrics.length?`<div class="g44impact"><small>${esc(exName(i))}</small><b>${metrics.join("　")}</b></div>`:"";
   }).join("");
   preview=result;msg("");
   q(".g44modes").hidden=q(".g44args").hidden=q(".g44picked").hidden=true;
   const temp=document.createElement("div");temp.className="g44confirm";
   temp.innerHTML=`<div class="g44card"><small>${esc(title())}${dest!==ex?" → "+esc(exName(dest)):""}</small>
    <b>${before.n}組 → ${after.n}組　${short(before.vol)} → ${short(after.vol)} kg</b>
    <small>変更後の全体　${summary(after)}</small></div>
    ${src.map((s,n)=>{
     const a=afterEach[n];
     return `<div class="g44diff"><small>${s.j+1}組目　${detail(s)}</small><b>→ ${a?`${a.j+1}組目　${detail(a)}`:"行を外す"}</b></div>`;
    }).join("")}
    ${impacts?`<div class="g44summary">${impacts}</div>`:""}
    ${note?"<p>"+esc(note)+"</p>":""}
    ${pinned?`<p>ほかの入力に影響させないよう ${pinned} 組の補完値を固定します。</p>`:""}
    ${removal?'<p class="warn">選んだ組の内容は消えます。</p>':""}
    ${after.fix?`<p>未修正が ${after.fix} 組残ります。</p>`:""}
    <p>今日の下書きだけを変更します。履歴への保存は記録画面の「終わって保存する」から。</p>`;
   mid.append(temp);mid.scrollTop=0;
   foot.innerHTML=btn("revise","修正に戻る")+btn("apply",removal?"消去を反映":"下書きに反映",removal?"danger":"solid");
  }
  function commit(next,idx,goingBack){
   if(!current())return;
   if(!keep(DK,next)){msg("端末に保存できませんでした。下書きは変更していません。");return}
   if(goingBack){
    const u=undo.pop();at=u.at;
    if(u.timer)rest41.relink44(next,null,u.timer);
   }else{
    const timer=rest41.relink44(next,preview.index);
    undo.push({d,ex,at,timer});if(undo.length>12)undo.shift();
    const focus=at&&preview.index.get(at.join(":"));
    at=focus&&!focus.done?[focus.i,focus.j]:null;
   }
   lastEdit34=null;xopen="";changed=true;
   d=next;map=read(d,old);ex=idx;
   home(goingBack?"直前の変更を元に戻しました。":"下書きに反映。閉じる前なら元に戻せます。");
  }
  const filters={fix:s=>!!s.err,unchecked:s=>s.v&&!s.done,infer:s=>s.infer,empty:s=>!s.v&&!s.err};
  function find(key){
   const fn=filters[key];
   for(let a=0;a<map.length;a++){
    const idx=(ex+a)%map.length, matching=map[idx].filter(fn);
    if(!matching.length)continue;
    if(activeFilter===key&&!a&&matching.length===selected.size&&matching.every(s=>selected.has(s.j))&&map.some((r,i)=>i!==ex&&r.some(fn)))continue;
    if(ex!==idx){ex=idx;home()}
    activeFilter=key;selected.clear();matching.forEach(s=>choose(s,true));toolbar();
    msg("この種目の "+matching.length+" 組を選択。"+(map.some((r,i)=>i!==ex&&r.some(fn))?"もう一度押すと次の対象種目へ。":""));
    const hit=q('[data-g44="pick"][aria-pressed="true"]');
    if(hit)hit.scrollIntoView({block:"nearest"});
    return;
   }
  }
  function back(){
   if(preview){
    q(".g44confirm").remove();preview=null;msg("");
    q(".g44modes").hidden=q(".g44args").hidden=q(".g44picked").hidden=false;
    foot.innerHTML=btn("back","選び直す")+btn("review","変更を確認","solid");mid.scrollTop=mid.scrollHeight;
   }else{
    const nums=[...selected];home();selected=new Set(nums);toolbar();
   }
  }
  dialog.addEventListener("cancel",e=>{if(mode||preview||q(".g44modes")){e.preventDefault();back()}});
  dialog.onchange=e=>{if(e.target===field("exercise")){ex=+e.target.value;home()}};
  dialog.onclick=e=>{
   const b=e.target.closest("[data-g44]");
   if(!b||b.disabled)return;
   const cmd=b.dataset.g44,n=+b.dataset.n44;
   if(cmd==="close")return leave();
   if(conflict)return;
   msg("");
   if(cmd==="edit")return edit();
   if(cmd==="back"||cmd==="revise")return back();
   if(cmd==="review")return review();
   if(cmd==="apply"&&preview)return commit(preview.next,preview.dest,false);
   if(cmd==="undo"&&undo.length){const u=undo.at(-1);return commit(u.d,u.ex,true)}
   if(cmd==="jump"&&current()){
    const s=rows()[n];jump=[ex,n,s.err&&(!has(s.raw[1])||!rowCheck34([s.raw[0],""],unit()))?1:0];return leave();
   }
   if(cmd==="go"||cmd==="next"){ex=cmd==="next"?(ex+1)%map.length:n;return home()}
   if(cmd==="fill"){field(b.dataset.fieldname).value=b.dataset.amount;return}
   if(cmd==="pick"){activeFilter="";choose(rows()[n],!selected.has(n));return toolbar()}
   if(["all","none","work","warm"].includes(cmd)){
    activeFilter="";rows().forEach(s=>choose(s,cmd==="all"||cmd==="work"&&s.k!=="u"||cmd==="warm"&&s.k==="u"));return toolbar();
   }
   if(filters[cmd])return find(cmd);
   if(modes().some(([k])=>cmd===k))settings(cmd);
  };
  home();dialog.showModal();
 }
 const style=`
 #gym44{background:#f7f9f6;color:#183937;width:min(100%,510px);max-width:100%;height:min(94dvh,890px);max-height:100%;margin:auto;padding:0;border:0;border-radius:20px;box-sizing:border-box;overflow:hidden;font-size:14px;line-height:1.5;font-variant-numeric:tabular-nums;overscroll-behavior:contain}
 #gym44::backdrop{background:#0c211ecc}
 #gym44[open]{display:flex;flex-direction:column}
 #gym44 *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
 #gym44 [hidden]{display:none!important}
 #gym44 header,#gym44 footer,#gym44 .g44line{position:static;display:flex;align-items:center;justify-content:space-between;gap:7px;background:#fff;padding:10px 13px;flex:none}
 #gym44 header{font-size:18px;border-bottom:1px solid #dae5df}
 #gym44 footer{padding-bottom:max(10px,env(safe-area-inset-bottom));border-top:1px solid #dae5df}
 #gym44 section{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px}
 #gym44 button,#gym44 input,#gym44 select{font:inherit;color:inherit;min-height:43px;border:1px solid #cadbd3;border-radius:12px;padding:7px 10px;background:white;line-height:1.35}
 #gym44 button{cursor:pointer;font-size:14px;font-weight:700;touch-action:manipulation}
 #gym44 :disabled{opacity:.54;cursor:default}
 #gym44 .solid,#gym44 .danger{flex:1;background:#106552;color:white;min-height:48px;border-color:transparent;font-size:15px}
 #gym44 .danger{background:#a73a24}
 #gym44 label{display:block;font-size:13px;font-weight:700;margin:9px 0 5px}
 #gym44 select,#gym44 input{display:block;width:100%;font-size:16px;font-weight:600;margin-top:5px;min-height:46px;text-overflow:ellipsis}
 #gym44 small{display:block;font-size:13px;color:#506b63}
 #gym44 h3{font-size:18px;margin:0}
 #gym44 p{font-size:14px;margin:7px 0}
 #gym44 .g44card{background:linear-gradient(130deg,#0b3c3b,#136552);padding:13px;border-radius:15px;color:#fbfff7}
 #gym44 .g44card small{color:#dbf1e8}
 #gym44 .g44card b{display:block;font-size:17px;letter-spacing:-.3px;color:#dcffa3;margin:4px 0}
 #gym44 .g44line{background:none;padding:0}#gym44 [data-t44]{font-weight:bold;color:#935019;font-size:12px}
 #gym44 .g44line button{font-size:13px;min-height:38px;flex-shrink:0;border:0;color:#125a49;background:transparent;padding:6px}
 #gym44 .g44chips{display:flex;flex-wrap:wrap;gap:5px;margin:7px 0}
 #gym44 .g44chips button{padding:6px;min-height:37px;font-size:13px;flex:auto}
 #gym44 .warn,#gym44 .warn small,#gym44 .warn em,#gym44 .risk{color:#94381f}
 #gym44 .warn{background:#fff0de;border-color:#e5ae82}
 #gym44 article{display:grid;grid-template-columns:1fr auto;gap:5px;margin-bottom:6px}
 #gym44 [data-g44=pick]{display:flex;align-items:center;gap:7px;text-align:left;padding:8px 9px}
 #gym44 [data-g44=pick] b{display:grid;place-items:center;width:24px;border-radius:50%;height:24px;font-size:13px;background:#e7efed;flex:none}
 #gym44 [data-g44=pick] span{flex:1}
 #gym44 [data-g44=pick] strong{display:block;font-size:15px}
 #gym44 em{font-style:normal;font-size:12px;color:#426f64;flex:none}
 #gym44 [aria-pressed=true]{background:#def3eb;border-color:#08735f;box-shadow:inset 0 0 0 1px #08735f}
 #gym44 [aria-pressed=true] b{background:#0a6552;color:white}
 #gym44 details,#gym44 .g44picked{padding:11px;border:1px solid #dfe9e3;border-radius:13px;background:white}
 #gym44 details{margin:10px 0}
 #gym44 summary{font-weight:700;cursor:pointer}
 #gym44 details button{margin-top:5px}
 #gym44 .g44modes,#gym44 .g44split{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:12px 0}
 #gym44 .g44diff{border-bottom:1px solid #cadbd3;padding:10px 0}
 #gym44 .g44diff b{display:block;font-size:15px;margin-top:5px}
 #gym44 .g44summary{border-radius:12px;background:#eaf2eb;padding:2px 11px;margin:11px 0}#gym44 .g44impact{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:7px 0;gap:4px}#gym44 .g44impact b{font-size:14px}#gym44 .g44diff span{display:inline-block;vertical-align:top}#gym44 aside{position:static;inset:auto;margin:0;flex:none;background:#fff8dd;color:#714218;padding:8px 13px;max-height:20%;overflow:auto;font-size:13px}
 #gym44 aside:empty{display:none}
 @media(max-width:360px){#gym44[open]{height:100dvh;border-radius:0}#gym44 section{padding:9px}#gym44 .g44chips button{font-size:12px;padding:5px}#gym44 .g44card b{font-size:15px}#gym44 [data-g44=pick] strong{font-size:14px}}
 `;
 return {mount};
})();

// 左右の組は独立した端末内の帳簿へ。標準のログは、片側を明示したときに空の下書きだけへ転記する。
window.side54=(()=>{
 const key='mp-lift-sides-v1',isRepeat=n=>unitOf(n)==='回',str=JSON.stringify;
 const read=()=>{try{return localStorage.getItem(key)}catch{return undefined}};
 const validDate=d=>Number.isInteger(d)&&d>=18000&&d<=40000;
 const validName=n=>typeof n==='string'&&n.trim()===n&&!!n&&n.length<=60;
 const validLoad=n=>Number.isFinite(n)&&n>=0&&n<=999&&Math.round(n*100)/100===n;
 const validCount=n=>Number.isInteger(n)&&n>0&&n<=999;
 const validSet=s=>Array.isArray(s)&&s.length===5&&validLoad(s[0])&&validLoad(s[2])&&validCount(s[1])&&validCount(s[3])&&[0,1].includes(s[4]);
 function unpack(raw){
  if(raw===null)return [];
  try{
   const book=JSON.parse(raw),ids=new Set();
   if(!Array.isArray(book))return null;
   for(const p of book){
    if(!p||!validDate(p.d)||!validName(p.n)||!Array.isArray(p.s)||p.s.length<1||p.s.length>60||!p.s.every(validSet)||typeof p.m!=='string'||p.m.length>120||ids.has(p.d+':'+p.n))return null;
    ids.add(p.d+':'+p.n);
   }
   return book;
  }catch{return null}
 }
 const kg=n=>n===0?'自重':n+'kg';
 const pair=(s,i)=>kg(s[i])+' × '+s[i+1];
 const gap=s=>s[0]!==s[2]?'重量が別':s[1]===s[3]?'同じ回数':(s[1]>s[3]?'左':'右')+'が'+Math.abs(s[1]-s[3])+'回多い';
 const total=(rows,i)=>rows.reduce((n,s)=>n+s[i],0);
 const signed=t=>t>0?'＋'+t:t===0?'±0':'−'+Math.abs(t);
 const same=(a,b)=>a&&b&&a[0]===b[0]&&a[2]===b[2]&&a[4]===b[4];
 const textGap=(a,b)=>same(a,b)?'左 '+signed(a[1]-b[1])+'回　右 '+signed(a[3]-b[3])+'回':!b?'前の組なし':a[0]!==b[0]||a[2]!==b[2]?'重量違い':'開始側違い';
 const options=(arr,v)=>arr.map(([k,t])=>`<option value="${k}" ${k===v?'selected':''}>${esc(t)}</option>`).join('');
 const b=(k,t,cls='',attrs='')=>`<button type="button" data-lr="${k}" class="${cls}" ${attrs}>${t}</button>`;
 const off=disabled=>disabled?'disabled':'';
 const heading='左右別セット';
 function mount(d){
  const bar=$('logBox')?.querySelector('.pair48');
  if(LT!=='log'||!bar||bar.querySelector('[data-side54]'))return;
  const button=document.createElement('button');button.type='button';button.dataset.side54='';
  button.innerHTML='<svg width="22" height="20" viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M11 2v16M7 5l-4 5 4 5M15 5l4 5-4 5"/></svg>'+heading;
  button.onclick=()=>open();bar.append(button);
 }
 function open(preferred=''){
  if($('bilateral54'))return;
  const dlg=document.createElement('dialog');
  dlg.id='bilateral54';dlg.setAttribute('aria-labelledby','lr54title');
  dlg.innerHTML=`<header><div><small>片手・片脚　／　通常の履歴と別保存</small><h2 id="lr54title">左右別セット</h2></div>${b('exit','閉じる')}</header><div id="lr54body"></div><div id="lr54msg" role="status"></div><footer></footer>`;
  document.body.append(dlg);
  const q=id=>dlg.querySelector('#lr54'+id),body=q('body'),foot=dlg.querySelector('footer'),say=t=>q('msg').textContent=t;
  const render=(kind,html,actions='',y=0)=>{
   view=kind;body.innerHTML=html;foot.innerHTML=actions;say('');body.scrollTop=y;
  };
  const active=location.hash==='#log'&&LT==='log',d0=active?draft():null,where=d0&&Array.isArray(at)?at.slice():null;
  const startName=d0?.x[where?.[0]??0]?.n;
  const frequent=['ワンハンドローイング','ブルガリアンスクワット','ダンベルカール','サイドレイズ','ダンベルプレス'];
  const day0=d0?.d&&validDate(d0.d)&&d0.d<=today()?d0.d:today();
  let raw=read(),book=unpack(raw),view='',name='',day=day0,edit=-1,compareDay=0,undo=null,alternating=false;
  let buffer,untouched='',lock=0;
  const rows=()=>book.filter(o=>o.n===name&&o.d<=today()).sort((a,b)=>b.d-a.d);
  const thisDay=()=>book.find(o=>o.n===name&&o.d===day);
  const sets=()=>thisDay()?.s||[];
  const earlier=()=>rows().filter(o=>o.d<day);
  const previous=()=>earlier().find(o=>o.d===compareDay)||earlier()[0];
  const index=()=>edit<0?sets().length:edit;
  const ref=()=>previous()?.s[index()];
  const newBuffer=(s,carry=false)=>({
   left:s?String(s[0]):'',right:s?String(s[2]):'',lr:s&&!carry?String(s[1]):'',rr:s&&!carry?String(s[3]):'',
   split:!!s&&s[0]!==s[2],first:s?(carry&&alternating?1-s[4]:s[4]):0,note:thisDay()?.m||''
  });
  const dirty=()=>buffer&&str(buffer)!==untouched;
  const guard=()=>!dirty()||confirm('未保存の重量・回数やメモを破棄しますか？ 保存した組は残ります。');
  const close=()=>{if(dlg.open)dlg.close()};
  const sourceNames=()=>{
   const live=d0?.x.map(x=>x.n)||[],recent=book.slice().sort((a,b)=>b.d-a.d).map(p=>p.n);
   return [...new Set([preferred,startName,...live,...recent,...frequent])].filter(n=>validName(n)&&isRepeat(n));
  };
  function leave(){
   if(view==='pick'||view==='handoff'||view==='summary')return input();
   if(guard())close();
  }
  function reset(which=-1){
   edit=which;
   buffer=newBuffer(edit>=0?sets()[which]:sets().at(-1),edit<0);
   untouched=str(buffer);
  }
  function choose(n,d){
   if(!validName(n)||!isRepeat(n))return say('回数で記録する種目を60文字以内で指定してください。');
   if(!validDate(d)||d>today())return say('今日までの日付を選んでください。');
   if(!guard())return;
   if(name!==n||d!==day){undo=null;compareDay=0}
   name=n;day=d;reset();input();
  }
  function write(next){
   if(read()!==raw){say('別の画面で左右別セットが変わりました。上書きせず閉じて、再度確認してください。');return false}
   if(!unpack(str(next))||!keep(key,next)){say('保存できません。入力内容と端末の空き容量を確認してください。');return false}
   const actual=read();
   if(actual!==str(next)){say('保存結果を確認できません。閉じてから確認してください。');return false}
   raw=actual;book=next;return true;
  }
  function store(list,m,verb){
   const prior=thisDay(),next=book.filter(o=>o!==prior);
   if(list.length)next.push({d:day,n:name,s:list,m});
   if(!write(next))return false;
   undo={prior,verb};reset();return true;
  }
  const val=(v,reps)=>{
   const a=v.normalize('NFKC').trim();
   if(reps)return /^\d{1,3}$/.test(a)&&validCount(+a)?+a:null;
   return /^\d{1,3}(?:\.\d{1,2})?$/.test(a)&&validLoad(+a)?+a:null;
  };
  const parse=()=>{
   const a=buffer;
   return [val(a.left),val(a.lr,1),val(a.split?a.right:a.left),val(a.rr,1),a.first];
  };
  function pick(){
   const mine=sourceNames(),other=[...LIB_OF.keys()].filter(n=>validName(n)&&isRepeat(n));
   render('pick',`<h3>種目を選ぶ</h3><label>検索・新しい種目名<input id="lr54search" type="search" placeholder="種目名を入力" maxlength="60" autocomplete="off"></label>
    <div id="lr54choices"></div>`,b('back','入力に戻る')+b('useName','入力した名前を使う','go54'));
   let list=[];
   const show=()=>{
    const v=q('search').value.normalize('NFKC').trim();
    list=(v?[...new Set([...mine,...other])].filter(n=>kata(n).includes(kata(v))):mine).slice(0,28);
    q('choices').innerHTML=list.map((n,i)=>{
     const stamp=book.filter(o=>o.n===n).sort((a,b)=>b.d-a.d)[0];
     const mark=d0?.x.some(e=>e.n===n)?'トレ中':stamp?isoOf(stamp.d):'';
     return b('pickName-'+i,esc(n)+'<small>'+mark+' ›</small>','choice54');
    }).join('')||'<p>回数で記録する種目なら、入力した名前で始められます。</p>';
   };
   q('search').oninput=show;
   q('choices').onclick=e=>{const btn=e.target.closest('button');if(btn)choose(list[+btn.dataset.lr.split('-')[1]],day)};
   show();
  }
  const caption=(s,j)=>`<b>${j+1}組目　${s[4]?'右':'左'}から</b><small>左 ${pair(s,0)}　／　右 ${pair(s,2)}</small>`;
  const fields=(key,side,count)=>`<label>${side}${count?'（回）':'（kg）'}<input id="lr54${key}" inputmode="${count?'numeric':'decimal'}" value="${esc(buffer[key])}" maxlength="${count?3:6}" placeholder="${count?'回数':'重量'}" autocomplete="off"></label>`;

  function transferTarget(){
   if(!active||!d0||d0.ed||gxPast(d0)||day!==today()||day0!==day||LT!=='log'||location.hash!=='#log'||failed||str(d0)!==str(draft()))return;
   let i,j;
   if(oneByOne(d0)){
    if(!where||str(where)!==str(at))return;
    [i,j]=where;
   }else{
    const matches=d0.x.map((e,k)=>e.n===name?k:-1).filter(k=>k>=0);
    if(matches.length!==1)return;
    i=matches[0];j=d0.x[i].s.findIndex(s=>!occupied34(s));
   }
   const e=d0.x[i],s=e?.s[j];
   if(!s||e.n!==name||occupied34(s)||flow51.pin(d0,i,j))return;
   return {i,j};
  }
  function input(y=0){
   const a=buffer,all=sets(),last=all[index()-1],past=ref(),z=previous();
   const count=all.length;
   const picker=`<div class="pick54">${b('pick',esc(name)+'<i aria-hidden="true">⌄</i>','name54')}<label>${day===today()?'今日':isoOf(day).slice(5).replace('-','/')}<input id="lr54day" aria-label="記録日" type="date" min="${isoOf(18000)}" max="${isoOf(today())}" value="${isoOf(day)}"></label></div>`;
   const order=`<div class="line54"><b>${index()+1}組目${edit<0?'':'を修正'}</b><div class="start54">${['左から','右から'].map((t,i)=>b('start-'+i,t,'','aria-pressed="'+(i===a.first)+'"')).join('')}</div></div>`;
   const sides=['左','右'].map((label,i)=>{
    const key=i?'rr':'lr',kgKey=i?'right':'left';
    return `<div class="half54">${a.split?fields(kgKey,label,false):''}${fields(key,label,true)}
      <div>${b('minus-'+key,'−1','','aria-label="'+label+'を1回減らす"')+b('plus-'+key,'＋1','','aria-label="'+label+'を1回増やす"')}</div></div>`;
   }).join('');
   render('input',picker+
    (past?`<button class="past54" type="button" data-lr="previous"><span><small>${isoOf(z.d).slice(5).replace('-','/')}の${index()+1}組目</small>左 ${pair(past,0)}　右 ${pair(past,2)}</span><b>使う</b></button>`:'')+
    `<section>${order}
    <div class="kg54">${a.split?'<span>重さを別々に入力</span>':fields('left','共通の重量',false)}${b('zero','自重')+b('weight',a.split?'共通に戻す':'左右別の重さ','quiet54')}</div>
    <div class="sides54">${sides}</div>
    <div class="tools54">${b('copy-0','左 → 右')+b('copy-1','右 → 左')+b('swap','入れ替え')}</div>
    <div id="lr54live"></div>
    <div class="line54">${last?b('last','直前と同じ','quiet54'):'<small>片側の重さを入力</small>'}<label class="flip54"><input type="checkbox" id="lr54flip"${alternating?' checked':''}>開始を交互に</label></div>
    </section>
    ${count?`<div class="saved54"><div class="line54"><b>${count}組 保存済み</b>${undo?b('undo','直前を戻す','quiet54'):''}</div>
      ${b('edit-'+(count-1),'<span>'+caption(all.at(-1),count-1)+'</span><b>修正 ›</b>','choice54')}
      ${transferTarget()?b('send-'+(count-1),'通常の入力欄に片側を写す　›','transfer54'):''}</div>`:undo?b('undo','削除した組を戻す','transfer54'):''}
    <details id="lr54memoBox"><summary>この日の条件メモ${a.note?' ・ 記入あり':''}</summary><label>台の高さ、器具など<input id="lr54note" value="${esc(a.note)}" placeholder="同じ種目と日付で共有" maxlength="120"></label>
    <p>組と一緒に保存します。${count?'メモだけの更新もできます。':''}</p>${count?b('memo','メモだけ保存'):''}</details>
    <p>この端末だけの別記録です。通常の履歴・総負荷・引き継ぎには自動で加えません。</p>`,
    (edit<0?b('summary','履歴・比較'):b('cancel','修正をやめる'))+b('commit',edit<0?'左右１組を保存':'修正を保存','go54'),y);
   q('day').onchange=e=>{const next=Math.floor(Date.parse(e.target.value+'T00:00:00Z')/86400000);e.target.value=isoOf(day);if(next!==day)choose(name,next)};
   q('flip').onchange=e=>{alternating=e.target.checked};
   for(const k of ['left','right','lr','rr','note']){
    const field=q(k);if(field)field.oninput=()=>{buffer[k]=field.value;refresh()};
   }
   refresh();
  }
  function refresh(){
   const s=parse(),p=ref();
   q('live').innerHTML=validSet(s)?`<b>${gap(s)}</b>${p?'<small>比較日比　'+textGap(s,p)+'</small>':''}`:'<small>左右とも実際にできた回数を入力</small>';
   say('');
  }
  function summary(y=0){
   const all=sets(),past=earlier(),p=previous(),here=thisDay();
   const matched=all.map((s,i)=>same(s,p?.s[i])?i:-1).filter(i=>i>=0);
   const equal=all.filter(s=>s[0]===s[2]);
   const delta=i=>matched.reduce((n,j)=>n+all[j][i]-p.s[j][i],0);
   const recent=rows();
   const aligned=here?past.filter(o=>o.s.length===all.length&&o.s.every((s,i)=>same(s,all[i]))).slice(0,5):[];
   render('summary',`<div class="line54"><h3>${esc(name)}</h3>${b('pick','種目変更','quiet54')}</div>
    <label>表示する日<select id="lr54dates">${options([...new Set([day,...recent.map(o=>o.d),today()])].sort((a,b)=>b-a).map(d=>[d,isoOf(d)+(d===today()?'　今日':'')+'　'+(recent.find(o=>o.d===d)?.s.length||0)+'組']),day)}</select></label>
    ${here?`<div class="stat54"><div class="line54"><strong>左 ${total(all,1)}回</strong><strong>右 ${total(all,3)}回</strong></div>
    <p>同じ重さ ${equal.length}組${equal.length?'　'+gap([0,total(equal,1),0,total(equal,3)]):' ・ 左右差を出しません'}</p>
    ${here.m?'<small>'+esc(here.m)+'</small>':''}</div>`:'<p>この日の左右別セットはありません。</p>'}
    ${p?`<label>比較する日<select id="lr54prior">${options(past.map(o=>[o.d,isoOf(o.d)+'　'+o.s.length+'組']),p.d)}</select></label>
    ${p.m?'<p>比較日のメモ　'+esc(p.m)+'</p>':''}
    ${here?`<div class="against54"><small>同じ組順・重量・開始側　${matched.length}組</small>
    ${matched.length?'<b>左 '+signed(delta(1))+'回　／　右 '+signed(delta(3))+'回</b>':'<p>条件が違うため、差は表示しません。</p>'}</div>`:''}`:''}
    ${aligned.length?`<details><summary>同じ条件の日を見る　${aligned.length}件</summary>
     <p>全組の重量・開始側・組数が一致した過去５件まで。日付を選ぶと比較先が変わります。メモや器具は照合しません。</p>
     ${aligned.map(o=>b('compare-'+o.d,'<b>'+isoOf(o.d)+'</b><span>左 '+total(o.s,1)+'回　右 '+total(o.s,3)+'回</span>','choice54')).join('')}</details>`:''}
    ${all.map((s,j)=>{
     const scale=Math.max(s[1],s[3]),prev=p?.s[j];
     return `<section class="review54"><div class="line54"><b>${j+1}組目　${s[4]?'右':'左'}から</b><small>${gap(s)}</small></div>
     ${[0,2].map(i=>`<div class="bar54"><b>${i?'右':'左'}</b><div><i style="width:${100*s[i+1]/scale}%"></i></div><span>${pair(s,i)}</span></div>`).join('')}
     ${p?`<small>${prev?'比較日　左 '+pair(prev,0)+'　右 '+pair(prev,2):'比較日にこの組はありません。'}</small>${prev?'<b>'+textGap(s,prev)+'</b>':''}`:''}
     <div class="tools54">${b('edit-'+j,'修正')+b('duplicate-'+j,'複製')+b('remove-'+j,'削除','danger54')}</div>
     ${transferTarget()?b('send-'+j,'通常の入力欄に片側を写す　›','transfer54'):''}</section>`;
    }).join('')}
    <p>棒は各組の左右の回数です。重量が違う組も回数の合計には含めます。体の状態や原因は判定しません。</p>
    ${undo?b('undo','直前の保存・変更を戻す','transfer54'):''}`,b('back','入力に戻る','go54'),y);
   q('dates').onchange=e=>{
    const next=+e.target.value;e.target.value=String(day);
    if(!guard())return;day=next;compareDay=0;undo=null;reset();summary();
   };
   if(p)q('prior').onchange=e=>{compareDay=+e.target.value;summary(body.scrollTop)};
  }
  function transfer(j,side=-1){
   const match=transferTarget(),s=sets()[j];
   if(!match||!s||read()!==raw)return say('表示中の未入力欄か元のセットが変わりました。いったん閉じて確認してください。');
   if(side===-1){
    render('handoff',`<h3>通常の１組へ写す</h3><section><b>${esc(name)}</b><p>左右別セットの${j+1}組目 → 通常の${match.j+1}セット目</p>
     <p>どちらか片側の重量と回数だけを入力します。両側の合算や完了・保存はしません。</p>
     ${b('toL-'+j,'左を使う　'+pair(s,0),'transfer54')+b('toR-'+j,'右を使う　'+pair(s,2),'transfer54')}</section>
     <p>左右別セットはそのまま残ります。通常の履歴には、通常画面で保存した内容だけが入ります。</p>`,b('back','入力に戻る'));return;
   }
   const d=draft(),{i,j:q}=match;
   if(!d||str(d)!==str(d0)||failed||!guard())return;
   if(read()!==raw||str(draft())!==str(d0))return say('記録が変わりました。通常の入力欄は変えていません。');
   const old=d.x[i].s[q],target=[String(s[side]),String(s[side+1]),0,old[3]||0];
   if(occupied34(old)||rowCheck34(target,'回'))return say('未入力の通常セットだけに写せます。');
   d.x[i].s[q]=target;
   if(!keep(DK,d))return say('通常の下書きに保存できません。端末の空き容量を確認してください。');
   at=[i,q];xopen='';flow51.updated(d,i,q);close();drawLog();
   const marked=oneByOne(d)?$('fv1'):document.querySelector('[data-lv="'+i+':'+q+':1"]');
   marked?.scrollIntoView({block:'center'});
  }
  function replaceWith(s){
   const a=buffer;
   if(!s)return;
   if((a.lr||a.rr||a.left&&a.left!==String(s[0])||a.split&&a.right!==String(s[2]))&&dirty()&&!confirm('入力中の数字を置き換えますか？'))return;
   buffer={...newBuffer(s),note:a.note,first:alternating?a.first:s[4]};
   input();say('数字を読み込みました。確認してから保存してください。');
  }
  function save(){
   const s=parse(),list=sets().slice(),n=index();
   if(!validLoad(s[0])||!validLoad(s[2]))return say('重量を0〜999kg、小数第２位までで入力してください。自重は0です。');
   if(!validSet(s))return say('左右それぞれ1〜999回の整数を入力してください。');
   if(n>=60)return say('１日１種目につき60組まで記録できます。');
   const verb=edit>=0?'修正':'保存';list[n]=s;
   if(str(list)===str(sets())&&buffer.note===(thisDay()?.m||''))return say('変更がありません。');
   if(!store(list,buffer.note,verb))return;
   lock=performance.now()+500;input();
   say((n+1)+'組目を'+verb+'しました。左右別セットだけに保存しています。');
  }
  function click(e){
   const t=e.target.closest('[data-lr]');if(!t||t.disabled)return;
   const [k,arg]=t.dataset.lr.split('-'),j=+arg;
   if(k==='exit'){if(guard())close();return}
   if(k==='back')return input();
   if(k==='pick')return pick();
   if(k==='useName')return choose(q('search').value.trim(),day);
   if(k==='summary')return summary();
   if(k==='compare'){compareDay=j;return summary()}
   if(k==='commit'){if(performance.now()>=lock||dirty())save();return}
   if(k==='cancel'){if(guard()){reset();input()}return}
   if(k==='edit'||k==='duplicate'){
    if(!guard())return;
    const current=sets()[j];reset(k==='edit'?j:-1);
    if(k==='duplicate'){buffer={...newBuffer(current),first:alternating?buffer.first:current[4]}}
    input();if(k==='duplicate')say('複製した数字を確認してから保存してください。');return;
   }
   if(k==='remove'){
    const s=sets()[j];
    if(!guard()||!confirm(isoOf(day)+' '+name+'の'+(j+1)+'組目（左 '+pair(s,0)+'・右 '+pair(s,2)+'）を削除しますか？'+(sets().length===1?' 条件メモも消えます。':'')))return;
    if(!store(sets().filter((_,i)=>j!==i),thisDay().m,'削除'))return;
    summary();say('削除しました。「直前の保存・変更を戻す」で戻せます。');return;
   }
   if(k==='undo'&&undo){
    if(!guard())return;
    const list=book.filter(o=>o!==thisDay());if(undo.prior)list.push(undo.prior);
    const action=undo.verb;
    if(!write(list))return;undo=null;reset();if(view==='summary')summary();else input();
    say('直前の'+action+'を戻しました。');return;
   }
   if(k==='memo'){
    if(thisDay()?.m===buffer.note)return say('条件メモに変更がありません。');
    const copy={...buffer},old=JSON.parse(untouched),idx=edit;
    if(!store(sets(),buffer.note,'メモ変更'))return;
    edit=idx;buffer=copy;untouched=str({...old,note:copy.note});input();say('条件メモだけを更新しました。');return;
   }
   if(k==='send')return transfer(j);
   if(k==='toL'||k==='toR')return transfer(j,k==='toL'?0:2);
   if(k==='previous')return replaceWith(ref());
   if(k==='last')return replaceWith(sets()[index()-1]);
   const a=buffer;
   if(k==='start')a.first=j;
   else if(k==='weight'){
    if(a.split&&a.left!==a.right&&!confirm('左右の重量を左の値にそろえますか？'))return;
    a.right=a.left;a.split=!a.split;
   }else if(k==='zero')a.left=a.right='0';
   else if(k==='swap'){
    [a.lr,a.rr]=[a.rr,a.lr];
    if(a.split)[a.left,a.right]=[a.right,a.left];
    a.first=1-a.first;
   }else if(k==='copy'){
    const src=j?'rr':'lr',dst=j?'lr':'rr',w=j?'right':'left',to=j?'left':'right';
    if(!validCount(val(a[src],1))||a.split&&!validLoad(val(a[w])))return say('コピー元の回数と、左右別の場合は重量を確認してください。');
    if(a[dst]&&(a[dst]!==a[src]||a.split&&a[w]!==a[to])&&!confirm('入力済みの'+(j?'左':'右')+'側を上書きしますか？'))return;
    a[dst]=a[src];if(a.split)a[to]=a[w];
   }else if(k==='minus'||k==='plus'){
    const current=val(a[arg],1);
    if(!current&&a[arg])return say('回数を1〜999の整数に直してください。');
    if(!current&&k==='minus')return;
    if(current===999&&k==='plus')return say('回数は999回までです。');
    a[arg]=String((current||0)+(k==='plus'?1:-1)||'');
    q(arg).value=a[arg];refresh();return;
   }else return;
   input(body.scrollTop);
  }
  window.addEventListener('hashchange',close);
  dlg.onclose=()=>{window.removeEventListener('hashchange',close);dlg.remove()};
  dlg.oncancel=e=>{e.preventDefault();leave()};
  dlg.onclick=click;
  if(book){name=sourceNames()[0];reset();input()}
  else render('error','<p>左右別セットを読み込めないため、新しい入力を停止しました。既存の記録は変更していません。</p>');
  dlg.showModal();
 }
 return Object.freeze({mount,open});
})();

// １台を交代で使う間だけ、端末のメモリー上で回す。通常記録への転記は自分の分だけ。
window.turn58=(()=>{
 const btn=(id,t,c='',attr='')=>`<button type="button" class="${c}" data-gt="${id}" ${attr}>${t}</button>`;
 const raw=()=>{try{return localStorage.getItem(DK)}catch{return undefined}};
 const kg=n=>n===0?'自重':n+'kg', wr58=z=>kg(z.w)+' × '+z.r+'回';
 const letter=i=>'ABCD'[i];
 const text=x=>String(x).normalize('NFKC').trim();
 const parse=(v,min,max,decimal=false)=>{
  const t=text(v);
  return (decimal?/^\d{1,3}(?:\.\d{1,2})?$/:/^\d{1,3}$/).test(t)&&within(+t,min,max)?+t:NaN;
 };
 const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 function mount(d){
  const bar=$('logBox')?.querySelector('.pair48');
  if(!bar||d&&(d.ed||gxPast(d))||bar.querySelector('[data-turn58]'))return;
  const el=document.createElement('button');
  el.type='button';el.dataset.turn58='';
  el.innerHTML='<svg width="22" height="21" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h15l-4-4m5 12H5l4 4"/></svg>交代トレ';
  el.onclick=open;bar.append(el);
 }
 function open(){
  if($('turn58')||location.hash!=='#log'||LT!=='log')return;
  const base=raw(),before=draft(),day=today();
  const dlg=document.createElement('dialog');
  dlg.id='turn58';dlg.setAttribute('aria-labelledby','gtTitle');
  dlg.innerHTML=`<header><div><small id="gtStep"></small><h2 id="gtTitle">交代トレ</h2></div>${btn('exit','閉じる')}</header><div id="gtBody"></div><div role="status" id="gtMsg"></div><footer></footer>`;
  document.body.append(dlg);
  const g=k=>dlg.querySelector('#gt'+k),body=g('Body'),err=t=>g('Msg').textContent=t;
  const footer=dlg.querySelector('footer');
  const options=(xs,v)=>xs.map(([i,t])=>`<option value="${i}" ${i===v?'selected':''}>${esc(t)}</option>`).join('');
  const num=(key,v,label,decimal=false)=>`<label>${label}<input id="gt${key}" inputmode="${decimal?'decimal':'numeric'}" autocomplete="off" maxlength="${decimal?6:3}" value="${esc(String(v))}" placeholder="—"></label>`;
  const usable=n=>typeof n==='string'&&n.trim()&&n.length<=60&&unitOf(n)==='回';
  const names=before?before.x.map(e=>e.n):[...new Set([...logs().filter(x=>x.k==='g').slice(-5).reverse().flatMap(x=>x.x.map(e=>e[0])),'ベンチプレス','スクワット','レッグプレス','ラットプルダウン','ダンベルプレス','ショルダープレス','デッドリフト','懸垂'].filter(usable))];
  const choices=names.map((n,i)=>[i,(before?(i+1)+'　':'')+n]).filter(([i])=>usable(names[i]));
  let previous;
  let idx=before&&Array.isArray(at)&&choices.some(([i])=>i===at[0])?at[0]:choices[0]?.[0];
  let name='',me=0,count=2,start=0,lock=0,dirty=false,mode='',tick,seq,plans,history=[],omit=new Set(),changed=false;
  const badge=i=>letter(i)+(i===me?'・自分':'');
  const own=()=>seq.log.filter(z=>z.i===me);
  const selected=()=>own().filter((_,j)=>!omit.has(j));
  const person=i=>seq.team[i];
  const last=i=>seq.log.filter(z=>z.i===i).at(-1);
  const amount=i=>seq.log.filter(z=>z.i===i).length;
  const current=()=>seq.line[0];
  const nextValue=i=>person(i).entry||last(i)||person(i);
  const view=(m,s,html,foot='')=>{
   clearInterval(tick);mode=m;g('Step').textContent=s;err('');body.innerHTML=html;footer.innerHTML=foot;body.scrollTop=0;
  };
  const fresh=()=>raw()===base&&day===today()&&!failed&&location.hash==='#log'&&LT==='log'&&(!before||!before.ed&&!gxPast(before));
  function setup(){
   const title='1台を交代で使用 ・ 2〜4人';
   if(!choices.length||!fresh()||base===undefined||!before&&base!==null&&base!=='null'){
    view('error',title,'<p>今日の通常記録で、回数を数える種目を選んでから開いてください。過去の編集や読み込めない下書きには書き込めません。</p>');return;
   }
   plans=Array.from({length:4},()=>({w:'',r:10,n:3,s:90}));
   view('setup',title,`<label>種目<select id="gtExercise">${options(choices,idx)}</select></label>
    <div class="duo58"><label>人数<select id="gtCount">${options([2,3,4].map(i=>[i,i+'人']),2)}</select></label>
    <label>自分の順番<select id="gtMe"></select></label></div>
    <h3>A から順に交代</h3><div id="gtPlayers"></div>
    <small>重量は合計。自重は0、休みは0〜999秒。セット終了を押すと各自の休みを計ります。</small>
    ${btn('copy','先頭の設定を全員にコピー','full58')}
    <small style="margin-top:6px">閉じる前に自分の分だけ下書きに写せます。ほかの人の数字は残りません。</small>`,btn('begin','A から始める','main58'));
   const draw=()=>{
    g('Players').innerHTML=plans.slice(0,count).map((p,i)=>`<div class="input58 ${me===i?'self58':''}"><b>${letter(i)}</b>${num(i+'w',p.w,'kg',true)+num(i+'r',p.r,'回')+num(i+'n',p.n,'組')+num(i+'s',p.s,'休み 秒')}</div>`).join('');
   };
   const redraw=()=>{
    count=+g('Count').value;if(me>=count)me=0;
    g('Me').innerHTML=options(plans.slice(0,count).map((_,i)=>[i,letter(i)+'　'+(i+1)+'番目']),me);draw();
   };
   redraw();
   g('Players').oninput=e=>{const [i,k]=e.target.id.slice(2);plans[+i][k]=e.target.value;dirty=true;err('')};
   g('Count').onchange=redraw;
   g('Me').onchange=()=>{me=+g('Me').value;draw()};
   g('Exercise').onchange=()=>{idx=+g('Exercise').value};
   dlg.querySelector('[data-gt="copy"]').onclick=()=>{
    if(!confirm('先頭の重量・回数・組数・休みで、参加する全員の設定をそろえますか？'))return;
    for(let i=1;i<count;i++)plans[i]={...plans[0]};
    dirty=true;draw();
   };
  }
  function begin(){
   const team=plans.slice(0,count).map(p=>({w:parse(p.w,0,999,true),r:parse(p.r,1,999),n:parse(p.n,1,12),s:parse(p.s,0,999)}));
   for(const [i,p] of team.entries())for(const [k,t] of Object.entries({w:'重量は0〜999kg、小数2桁まで',r:'回数は1〜999',n:'組数は1〜12',s:'休みは0〜999秒'})){
    if(!Number.isFinite(p[k])){g(i+k).focus();return err(letter(i)+'　'+t+'です。')}
   }
   name=names[idx];start=Date.now();dirty=true;
   const past=lastOf(name,logs().filter(l=>l.k==='g'&&l.d<day));
   previous=past?{d:past.d,sets:past.s.filter(s=>!kindOf(s[2]))}:null;
   seq={team,line:team.map((_,i)=>i),log:[]};live();
  }
  function checkpoint(){history.push(JSON.stringify(seq));if(history.length>64)history.shift()}
  function undo(){
   if(!history.length)return;
   seq=JSON.parse(history.pop());omit=new Set([...omit].filter(k=>k<own().length));live();err('直前の操作を戻しました。');
  }
  function times(){
   if(mode!=='live'||!dlg.open)return;
   for(const i of seq.line){
    const when=last(i)?.time,wait=when?Math.min(person(i).s,Math.max(0,Math.ceil((when+person(i).s*1000-Date.now())/1000))):0;
    const el=g('Timer'+i);el.textContent=!when?'初回':wait?'休み '+clock(wait):'休み終了';el.classList.toggle('rest58',wait>0);
   }
  }
  function difference(){
   const prior=seq.log.at(-1),now=parse(g('W').value,0,999,true);
   if(!prior||!Number.isFinite(now))return g('Diff').textContent='実際の重量・回数に合わせて変更';
   const d=Math.round((now-prior.w)*100)/100;
   g('Diff').textContent='直前 '+letter(prior.i)+' '+kg(prior.w)+'  →  '+(d? (d>0?'合計 ＋':'合計 −')+Math.abs(d)+'kg':'同じ重量');
  }
  const pair=z=>`<div class="duo58">${num('W',z.w,'重量（kg）',true)+num('R',z.r,'回数（回）')}</div>`;
  const undobtn=()=>history.length?btn('undo','1つ戻す'):'';
  // 前回の通常組は自分の番でだけ提示。同日分は対象外。
  function takePrior(i){
   if(i!==me)return;
   const row=previous?.sets[amount(i)];
   if(!row||!Number.isFinite(parse(row[0],0,999,true))||!Number.isFinite(parse(row[1],1,999)))return err('前回の同じ組に通常の記録がありません。');
   if(!confirm(dstr(previous.d)+' の通常 '+(amount(i)+1)+'組目（'+wr58({w:row[0],r:row[1]})+'）を今の欄に入れますか？'))return;
   g('W').value=row[0];g('R').value=row[1];g('R').oninput();
  }
  function live(){
   changed=false;
   if(!seq.line.length)return review();
   const i=current(),p=person(i),z=nextValue(i);
   view('live',name,`<section class="now58"><div>${amount(i)+1} / ${p.n} 組目<span>${seq.log.length}組 記入済み</span></div>
   <strong>${badge(i)} の番</strong><div id="gtDiff"></div></section>
   ${pair(z)}<div class="duo58">${btn('minus','− 1 回')+btn('plus','＋ 1 回')}</div>
   ${i===me&&previous?.sets[amount(i)]?btn('prior','前回の自分 ・ 通常 '+(amount(i)+1)+'組目から入力','full58'):''}
   <h3>交代順<small>休みは目安 ・ 自動で進みません</small></h3>
   ${seq.line.map((id,k)=>`<div class="row58 ${k?'':'self58'}"><div><b>${badge(id)}　${amount(id)+1}/${person(id).n}組</b><small>${k?wr58(nextValue(id)):'この番'}</small></div><b id="gtTimer${id}"></b>${k?btn('first-'+id,'先に'):'<span>いま</span>'}</div>`).join('')}
   <div class="duo58">${btn('pass','最後尾へ','',seq.line.length===1?'disabled':'')+btn('retire',letter(i)+' はここまで')}</div>
   <small>次の番には各自の直前の実績が入ります。写す前に実績を直せます。</small>`,
    `<div class="duo58">${undobtn()+btn('review','実績を見る')}</div>${btn('done',letter(i)+' のセット終了','main58')}`);
   const change=()=>{changed=true;difference();err('')};
   g('W').oninput=g('R').oninput=change;
   difference();tick=setInterval(times,500);
   if(dlg.open)times();
  }
  function read(){
   const w=parse(g('W').value,0,999,true),r=parse(g('R').value,1,999);
   if(!Number.isFinite(w)||!Number.isFinite(r)){
    err('重量は0〜999kgで小数2桁まで、回数は1〜999の整数です。');return;
   }
   return {w,r};
  }
  function remember(){
   if(!changed)return true;
   const z=read();if(!z)return false;
   person(current()).entry=z;changed=false;return true;
  }
  function complete(){
   if(Date.now()<lock)return;
   const i=current(),p=person(i),z=read();if(!z)return;
   // 戻すときは計画値ではなく、押した直前の数字を復元する。
   p.entry=z;checkpoint();delete p.entry;
   const time=Date.now();lock=time+500;
   seq.log.push({...z,i,time});seq.line.shift();
   if(amount(i)<p.n)seq.line.push(i);
   live();
  }
  function review(){
   const ownCount=own().length;
   view('review',name,`<section class="now58"><div>${seq.line.length?'途中の確認':'交代終了'}<span>全員で ${seq.log.length}組</span></div><strong>${badge(me)}　${ownCount}組</strong>
    <div>${own().reduce((n,z)=>n+z.r,0)}回　／　重量×回数の合計 ${Math.round(own().reduce((n,z)=>n+z.r*z.w,0)*100)/100} kg</div></section>
    <h3>自分だけ下書きへ<small>写す組にチェック</small></h3>
    ${ownCount?seq.log.map((z,j)=>z.i===me?item(z,j):'').join(''):'<p>自分の実績はまだありません。</p>'}
    <details><summary>ほかの人の実績を確認・修正</summary>${seq.team.map((p,i)=>i!==me?`<h3>${letter(i)}　${amount(i)} / ${p.n}組</h3>`+seq.log.map((z,j)=>z.i===i?item(z,j):'').join(''):'').join('')}</details>
    <div class="duo58">${undobtn()+btn('exit','転記せず終了')}</div>
    <small>写すと交代トレを終了します。ほかの人の記録と未選択の組は残りません。</small>`,
    (seq.line.length?btn('back','順番に戻る','full58'):'')+(ownCount?btn('preview','写す内容を確認','main58'):''));
   function item(z,j){
    const mine=z.i===me,k=seq.log.slice(0,j).filter(o=>o.i===z.i).length;
    return `<div class="item58"><label>${mine?`<input data-omit="${k}" type="checkbox" ${omit.has(k)?'':'checked'}>`:''}${k+1}. ${wr58(z)}</label>${btn('edit-'+j,'直す')}</div>`;
   }
  }
  function edit(j){
   const z=seq.log[j];
   view('edit',name,`<h3>${badge(z.i)}　${wr58(z)} を修正</h3>${pair(z)}
    <p>実施した時刻や順番は変わりません。その人の最後の組を修正すると、次回の初期値も変わります。順番待ちで入力済みの数字は残します。</p>`,
    btn('cancel','取り消す','full58')+btn('save-'+j,'修正する','main58'));
  }
  // 完了済み・特殊セット・固定重量・別画面の変更を壊さず、最後の記入の後ろだけを使う。
  function target(){
   if(!fresh()||!usable(name)||!selected().length)return null;
   const d=before?JSON.parse(base):{n:'交代トレ',at:start,m:'',plan:'',x:[{n:name,hi:0,rest:2,s:[]}]};
   const i=before?idx:0,e=d.x[i];
   if(!e||e.n!==name||!Array.isArray(e.s))return null;
   let j=e.s.length;
   while(j>0&&!occupied34(e.s[j-1]))j--;
   if(j+selected().length>30)return null;
   for(const [offset,z] of selected().entries()){
    const pos=j+offset,row=[String(z.w),String(z.r),0,0];
    if(!e.s[pos])e.s[pos]=['','',0,0];
    if(occupied34(e.s[pos])||flow51.pin(d,i,pos)||rowCheck34(row,'回'))return null;
    e.s[pos]=row;
   }
   return {d,i,j,more:before?Math.max(0,e.s.length-before.x[i].s.length):0};
  }
  function preview(){
   if(!selected().length)return err('自分の実績を1組以上選んでください。');
   const to=target();
   if(!to)return err('転記先の変更・日付・重量固定・30組の上限を確認してください。下書きは変更していません。');
   const {i,j,more}=to;
   view('preview',name,`<h3>${badge(me)}　${selected().length}組だけ</h3>
    <p>${before?'通常の下書きの '+(i+1)+' 種目目へ'+(more?'（末尾に'+more+'組追加）':''):'通常の下書きを新しく作成'}。既存の記入はそのままです。</p>
    <section class="list58">${selected().map((z,k)=>`<div>${j+k+1} 組目<b>${wr58(z)}</b></div>`).join('')}</section>
    <p>${seq.line.length?'まだ順番が残っています。':''}写すと交代トレを終了し、選んでいない分とほかの人の数字は消えます。</p>
    <small>ここでは完了にしません。通常記録で内容を確認し、最後に保存してください。</small>`,
    btn('cancel','実績に戻る','full58')+btn('send','交代を終了して下書きへ','main58'));
  }
  function transfer(){
   const to=target();
   if(!to)return err('下書きか設定が変わりました。何も写していません。');
   const {d,i,j}=to;
   if(!keep(DK,d))return err('下書きを保存できません。端末の空き容量を確認してください。');
   close();if(!before)building=false;
   at=[i,j];xopen='';flow51.updated(d,i,j);drawLog();
   const el=oneByOne(d)?$('fv1'):document.querySelector('[data-lv="'+i+':'+j+':1"]');
   el?.scrollIntoView({block:'center'});
  }
  function ask(){if(!dirty||confirm('交代トレの入力を消して閉じますか？ 通常の記録はそのままです。'))close()}
  function close(){
   clearInterval(tick);window.removeEventListener('hashchange',close);window.removeEventListener('pagehide',close);
   if(dlg.open)dlg.close();dlg.remove();
  }
  dlg.onclose=close;
  dlg.oncancel=e=>{e.preventDefault();ask()};
  dlg.onchange=e=>{
   if(e.target.dataset.omit===undefined)return;
   const k=+e.target.dataset.omit;if(e.target.checked)omit.delete(k);else omit.add(k);err('');
  };
  dlg.onclick=e=>{
   const button=e.target.closest('[data-gt]');if(!button||!dlg.open||button.disabled)return;
   const [act,value]=button.dataset.gt.split('-'),id=+value;
   if(act==='exit')return ask();
   if(mode==='setup'){if(act==='begin')begin();return}
   if(act==='undo'){
    if(changed&&!confirm('この番の入力を取り消して、直前の操作を戻しますか？'))return;
    return undo();
   }
   if(mode==='live'){
    const i=current();
    if(act==='minus'||act==='plus'){
     const r=parse(g('R').value,1,999),v=r+(act==='plus'?1:-1);
     if(!Number.isFinite(v)||!within(v,1,999))return err('回数は1〜999の整数です。');
     g('R').value=v;changed=true;err('');return;
    }
    if(act==='prior')return takePrior(i);
    if(act==='done')return complete();
    if(act==='retire'){
     if(!confirm(letter(i)+' の残りの組をやめますか？ 今回の入力は含めず、実施済みの分は残します。'))return;
     checkpoint();seq.line.shift();return live();
    }
    if(!remember())return;
    if(act==='review')return review();
    if(act==='first'&&seq.line.includes(id)){checkpoint();seq.line=[id,...seq.line.filter(k=>k!==id)];return live()}
    if(act==='pass'){checkpoint();seq.line.push(seq.line.shift());return live()}
   }
   if(act==='back')return live();
   if(act==='cancel')return review();
   if(act==='edit')return edit(id);
   if(act==='save'){
    const z=read();if(!z)return;
    const old=seq.log[id];
    if(old.w!==z.w||old.r!==z.r){
     checkpoint();
     Object.assign(old,z);
    }
    return review();
   }
   if(act==='preview')return preview();
   if(act==='send'&&mode==='preview')transfer();
  };
  window.addEventListener('hashchange',close);window.addEventListener('pagehide',close);
  setup();dlg.showModal();
 }
 return Object.freeze({mount,open});
})();
