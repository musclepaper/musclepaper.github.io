// 手書きノート（#note）：指で書くと、種目名と「重さ×回数」を読んで文字にし、トレの記録に入れる。読み取りは ink.js（端末の中だけ・通信なし）
// ページ（線と直した内容）は IndexedDB の note:日付 と notes（日付の一覧）。覚えた字は localStorage の muscle-paper-hand

// ===== 覚えた字 =====
// c: [文字, 線, …]、w: [種目名, 線]（漢字など、1文字ずつ分けられない名前は形をまるごと覚える）
const NTK = "muscle-paper-hand", NTU = 1000, NTROW = 290, NTINK = 186; // ページの幅を1000とした大きさ。1行の高さと、その中の書く所
const ntLine = s => Array.isArray(s) && s.length <= 60 && s.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)), ntShape = st => Array.isArray(st) && st.length > 0 && st.length <= 60 && st.every(ntLine);
function ntHand() { const h = load(NTK, null) || {}, f = (a, ok) => (Array.isArray(a) ? a : []).filter(x => Array.isArray(x) && typeof x[0] === "string" && ok(x[0]) && ntShape(x[1])); return { c: f(h.c, c => [...c].length === 1).slice(-400), w: f(h.w, n => n.length > 0 && n.length <= 60).slice(-60) }; }
// 線を0〜63の細かさに縮めて残す
function ntPack(st) { const p = st.flat(), x = Math.min(...p.map(q => q[0])), y = Math.min(...p.map(q => q[1])), m = Math.max(1, Math.max(...p.map(q => q[0])) - x, Math.max(...p.map(q => q[1])) - y); return st.map(s => ntThin(s, m / 40).map(([a, b]) => [Math.round((a - x) / m * 63), Math.round((b - y) / m * 63)])); }
function ntThin(s, e) { const o = [s[0]]; for (let i = 1; i < s.length; i++) { const l = o[o.length - 1]; if (i === s.length - 1 || Math.hypot(s[i][0] - l[0], s[i][1] - l[1]) >= e) o.push(s[i]); } return o; }
function ntLearn(cs, w) {
  const h = ntHand(); cs.forEach(([c, st]) => { h.c.push([c, ntPack(st)]); const same = h.c.filter(x => x[0] === c); if (same.length > 6) h.c.splice(h.c.indexOf(same[0]), 1); });
  if (w) { h.w.push([w[0], ntPack(w[1])]); const same = h.w.filter(x => x[0] === w[0]); if (same.length > 3) h.w.splice(h.w.indexOf(same[0]), 1); } keep(NTK, h); ntReady();
}

// ===== 読める言葉 =====
const NTSHORT = { "ベンチ": "ベンチプレス", "デッド": "デッドリフト", "スクワ": "スクワット", "ラット": "ラットプルダウン", "ラットプル": "ラットプルダウン", "サイド": "サイドレイズ", "リア": "リアレイズ", "ショルダー": "ダンベルショルダープレス", "アーム": "アームカール", "レッグエクス": "レッグエクステンション", "カーフ": "立って行うカーフレイズ", "ヒップスラ": "ヒップスラスト", "インクライン": "インクラインベンチプレス", "フライ": "ダンベルフライ", "ロー": "ベントオーバーロウ", "ロウ": "ベントオーバーロウ", "ブルガリアン": "ブルガリアンスクワット", "ルーマニアン": "ルーマニアンデッドリフト", "アブローラー": "腹筋ローラー", "ペック": "ペックフライ", "ケーブル": "ケーブルフライ", "インクラインダンベル": "インクラインダンベルプレス", "レッグカール": "座って行うレッグカール", "ドロップ": "=d", "D": "=d", "アップ": "=u", "UP": "=u", "W": "=u" };
let ntWords = [], ntWhole = [], ntBuilt = "";
function ntReady() {
  const h = ntHand(); inkInit(inkGlyphs(), h.c); ntWhole = h.w.map(([n, st]) => ({ n, k: st.length, f: inkFeat(st) }));
  const m = new Map(), seen = new Map(), put = (w, n) => { w = w.replace(/（.*?）|[・&\s　]/g, ""); const k = inkKey(w); if (w && k.length <= 16 && !m.has(k) && [...k].every(c => INKC.has(c))) m.set(k, n); };
  logs().slice(-60).forEach(l => (l.x || []).forEach(e => seen.set(e[0], (seen.get(e[0]) || 0) + 1)));
  Object.entries(NTSHORT).forEach(([a, b]) => put(a, b)); [...seen.keys(), ...Object.keys(ownMoves())].forEach(n => put(n, n)); Object.entries(SAME).forEach(([a, b]) => put(a, b)); LIB.forEach(e => put(e.n, e.n)); LIB.forEach(e => e.sub && e.sub.split("・").forEach(s => put(s, e.n)));
  [...m].forEach(([k, n]) => { const g = [...k].map(c => c >= "ァ" && c <= "ヶ" ? String.fromCharCode(c.charCodeAt(0) - 96) : c).join(""); if (g !== k && k.length <= 8 && !m.has(g) && [...g].every(c => INKC.has(c))) m.set(g, n); });
  ntWords = [...m].map(([k, n]) => [k, n, seen.has(n) ? .1 : 0]);
}

// ===== ページ =====
// 下の大きなマス（ntPad）に1行ずつ書く。読めたら、線を1行の大きさにそろえてページ（ntP.st）へ移す。線のない行（ボタンで入れた分）は fix の c が 0
let ntD = 0, ntP = null, ntRow = [], ntT = 0, ntMsg = "", ntAsk = false, ntList = [], ntPad = [], ntLines = [], ntWait = 0, ntSlow = false;
const ntBlank = () => ({ st: [], fix: {}, id: "", sig: "" }), ntRowOf = s => { const y = s.map(p => p[1]); return Math.max(0, Math.floor((Math.min(...y) + Math.max(...y)) / 2 / NTROW)); };
const ntClean = p => { if (!p || !Array.isArray(p.st)) return ntBlank(); const f = {}; if (p.fix && typeof p.fix === "object") Object.entries(p.fix).forEach(([i, x]) => { if (/^\d{1,3}$/.test(i) && x && typeof x === "object") f[i] = { c: +x.c || 0, n: String(x.n || "").slice(0, 60), k: ["d", "u"].includes(x.k) ? x.k : "", s: (Array.isArray(x.s) ? x.s : []).filter(Array.isArray).map(a => [nf(a[0]), Math.round(nf(a[1]))]).filter(a => a[1] > 0).slice(0, 20), skip: x.skip ? 1 : 0 }; }); return { st: p.st.filter(s => ntLine(s) || Array.isArray(s) && s.length > 60 && s.every(q => Array.isArray(q) && q.every(Number.isFinite))).slice(0, 3000), fix: f, id: /^[a-z0-9]{6,20}$/.test(p.id) ? p.id : "", sig: String(p.sig || "") }; };
const NTMAX = 120, ntMany = () => Math.min(NTMAX, Math.max(-1, ...ntP.st.map(ntRowOf), ...Object.keys(ntP.fix).map(Number)) + 1);
let ntSaving = Promise.resolve(true);
const nt37Unwritten=new Map();
function nt37RetryUI(){
 const box=$('n37Retry');
 if(!box)return;
 box.hidden=!nt37Unwritten.has(ntD);
 box.onclick=async()=>{
  const d=ntD;box.disabled=true;
  const ok=await ntKeep();box.disabled=false;
  if(ntD===d&&ok)ntSay('この日のノートを端末に保存しました。');
 };
}
// 書くたびに残す。順番に書きこむので、前のページと入れかわらない
function ntKeep() { const d = ntD, p = JSON.parse(JSON.stringify(ntP)), any = p.st.length || Object.keys(p.fix).length; return ntSaving = ntSaving.then(async () => { try { if (any) await idbPut("note:" + d, p); else await gxIdbDel("note:" + d); const a = await ntDays(), b = any ? [...new Set([...a, d])].sort((x, y) => x - y) : a.filter(x => x !== d); if (b.join() !== a.join()) await idbPut("notes", b); nt37Unwritten.delete(d);
    if (ntD === d){ntList = b;nt37RetryUI()} return true;
  } catch (e) {
    nt37Unwritten.set(d,p);
    if(ntD===d){nt37RetryUI();ntSay("ページを端末に残せませんでした。空き容量か、プライベートモードを確かめてください。")} return false; } }); }
const ntDays = async () => { const a = await idbGet("notes"); return (Array.isArray(a) ? a : []).filter(d => Number.isInteger(d) && within(d, 18000, 40000)); };
const ntSay = t => { ntMsg = t; const o = $("ntOut"); if (o) o.textContent = t; };
async function openNote() {
  openPage("手書きノート", "", `<div id="ntBox"></div>`, "note", null, ["#log", "トレにもどる"]); ntReady(); await ntOpen(ntD && ntD !== today() && ntFresh() ? ntD : today());
}
// 書いている途中に別の画面を見て戻ったときだけ、同じ日のページをひらく
const ntFresh = () => ntP && Date.now() - ntT < 36e5;
let ntSeq35=0;
async function ntOpen(d) {
  const seq=++ntSeq35;await ntSaving; let p = null, undo = null; try { p = await idbGet("note:" + d); undo = await idbGet("note-undo:" + d); ntList = await ntDays(); } catch (e) { ntMsg = "この画面では、手書きのページを残せません。プライベートモードなどが原因です。"; } if (location.hash !== "#note"||seq!==ntSeq35) return; ntD = d; ntP = ntClean(nt37Unwritten.get(d)||p); nt32Backup = undo ? ntClean(undo) : null; ntAsk = false; ntPad = []; ntLines = []; ntAll(); ntDraw(); if (ntMany()) ntSee();
}
// 種目の並びは実施日数が多い順。同日の重複やセット数で偏らせない。
function nt31Names(){
 const rank=new Map();
 for(const l of logs())if(l.k==='g'&&l.d<=today())for(const [n,s] of l.x){
   if(!n||!s?.length)continue;
   if(!rank.has(n))rank.set(n,new Set());
   rank.get(n).add(l.d);
 }
 const top=[...rank].sort((a,b)=>b[1].size-a[1].size||Math.max(...b[1])-Math.max(...a[1])).map(a=>a[0]);
 return [...new Set([...top,'ベンチプレス','ダンベルプレス','スクワット','ラットプルダウン','デッドリフト','サイドレイズ','ダンベルショルダープレス','アームカール','レッグプレス','リアレイズ',...Object.keys(ownMoves()),...LIB.map(x=>x.n)])];
}
// 選択日より前のトレ履歴だけを参照。前日のノートや同日未確定分とは混ぜない。
const nt37Pool=name=>nt31Group().filter(g=>g.name===name).flatMap(g=>g.sets);
function nt37Past(name,source=logs()){
 if(!name)return [];
 const out=[];
 for(const l of source){
   if(l.k!=='g'||l.d>=ntD)continue;
   const sets=l.x.filter(([n])=>n===name).flatMap(e=>e[1]);
   if(sets.length)out.push({d:l.d,title:l.n,sets});
 }
 return out.reverse().sort((a,b)=>b.d-a.d).slice(0,8);
}
const nt37Pair=(s,u)=>s?(s[0]?s[0]+'kg × ':'自重 ')+s[1]+u:'';
const nt37Can=s=>!!s&&(!s[2]||s[2]==='u')&&within(s[0],0,600)&&within(s[1],1,999)&&Number.isInteger(s[1]);
const nt37Type=s=>s?.[2]==='u'?'アップ':kindOf(s?.[2])==='f'?'補助':kindOf(s?.[2])==='d'?'ドロップ':'本番';
const nt37Match=(past,here,warm)=>past?.sets.filter(s=>(s[2]==='u')===warm)[here.filter(s=>s.k!=='d'&&(s.k==='u')===warm).length];
const nt37Unclear=()=>ntItems().lost||ntRow.some(r=>r&&!r.skip&&(r.bad||r.soft&&!r.ok));
// 同じタブ、同じ日だけに復元。端末のトレ履歴や他の日は触らない。
const nt37DraftKey=d=>'mp-note37:'+d;
function nt37GetDraft(d){
 try{
  const it=JSON.parse(sessionStorage.getItem(nt37DraftKey(d)));
  if(!it||it.day!==d||typeof it.name!=='string'||it.name.length>60||typeof it.held!=='string'||![0,1].includes(it.at)||!Number.isInteger(it.count)||!within(it.count,1,20))return;
  if(!Array.isArray(it.fields)||it.fields.length!==2||!it.fields.every(f=>typeof f?.text==='string'&&f.text.length<=6&&Array.isArray(f.st)&&f.st.length<=18&&f.st.every(s=>Array.isArray(s)&&s.length>0&&s.length<=750&&s.every(p=>Array.isArray(p)&&p.length===2&&p.every(x=>Number.isFinite(x)&&within(x,0,1))))))return;
  return it;
 }catch{}
}
function nt37Dock(){
 const name=ntCur(),btn=$('ntSame'),out=$('n37Here'),draft=nt37GetDraft(ntD);
 if(!out)return;
 const rows=nt37Pool(name),last=rows.at(-1),seen=rows.filter(p=>p.k!=='d'&&p.k!=='u').length;
 const past=name&&nt37Past(name)[0],next=nt37Match(past||null,rows,false);
 btn.disabled=!name||!last||last.k==='d'||!!nt37Unclear();
 btn.textContent='直前を複製';
 btn.title=btn.disabled?'同じ種目に直前のセットがあると使えます':name+'　'+nt37Pair([last.w,last.x],unitOf(name))+'を追加';
 btn.setAttribute('aria-label',btn.title);
 out.hidden=!name&&!draft;
 out.innerHTML=(draft?'<button type="button" data-nt="wide:1"><b>連続入力の下書きを再開</b><span>'+esc(draft.name||'種目未選択')+'　未追加 ›</span></button>':'')+
 (name?'<button type="button" data-nt="ref:1"><b>'+esc(name)+'　次は本番 '+(seen+1)+'</b><span>'+(next?'前回 '+esc(nt37Pair(next,unitOf(name)))+'　›':'実績を見る　›')+'</span></button>':'');
}
const nt37Style=`<style>
#ntBox #n37Here{margin-top:4px}
#ntBox #n37Retry[hidden]{display:none}
#ntBox #n37Here button{color:inherit;border:1px solid var(--line,#b8d1cb);background:transparent;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;border-radius:12px;min-height:43px;padding:6px 10px;width:100%;font-size:13px;text-align:left;overflow-wrap:anywhere;gap:4px}
#ntBox #n37Here button span{font-size:12px}
#n30 #n37Ribbon{background:#153f42;color:white;border-radius:14px;padding:8px 10px;margin:7px 0;line-height:1.45;font-size:13px;overflow-wrap:anywhere}
#n30 #n37Ribbon span{display:block;color:#c8ebe5;font-size:12px}
#n30 #n37Ribbon b{font-size:14px}
#n30 #n37Ribbon>div{display:flex;gap:5px;margin-top:6px}
#n30 :is(#n37Recall,#n37Suggest){font-size:13px;border:0;min-height:42px;padding:5px 8px}
#n30 #n37Recall{background:#2d5c60;color:white;min-width:83px;flex:1}
#n30 #n37Suggest{background:#ddf6a5;flex:2}
#n30 :is(#n37Ribbon,#n37Suggest,#n37Draft,#n37Report,#n37Return)[hidden],#n37Sheet [hidden]{display:none}
#n30 #n37Draft{padding:8px 9px;background:#fff0d0;border-radius:12px;margin:8px 0;color:#4d3717;font-size:13px;overflow-wrap:anywhere}
#n30 #n37Draft button{font-size:13px;padding:5px 7px;margin:3px}
#n30 #n37Report{font-size:12px;font-weight:650;color:#135949;padding:4px 0;line-height:1.45;overflow-wrap:anywhere}
#n30 #n37Taps{display:grid;grid-template-columns:1.7fr 1fr 1fr;gap:5px;margin:5px 0}
#n30 #n37Taps button{font-size:14px;min-height:40px;padding:4px}
#n30 #n37Return{display:block;font-size:12px;padding:5px;color:#135949;overflow-wrap:anywhere}
#n30 .n31actions .n30grid button{font-size:14px;min-height:46px}
#n30 #n30Tune35{margin-top:2px}
#n30 #n30Tune35 button{padding:4px 6px;min-height:39px}
#n30 #n30Status{font-size:13px;line-height:1.4;padding:1px 0;overflow-wrap:anywhere}
#n37Sheet{margin:auto;padding:0;background:#f8fbfa;color:#183c40;max-height:92dvh;max-width:100vw;width:min(100vw,540px);border:0;border-radius:19px;overscroll-behavior:contain;color-scheme:light;overflow:auto}
#n37Sheet::backdrop{background:#0c2629b8}
#n37Sheet form{font:15px/1.45 system-ui;padding:13px 14px calc(12px + env(safe-area-inset-bottom));overflow-wrap:anywhere}
#n37Sheet header,#n37Sheet section,#n37Sheet :is(header,section)>div{display:flex;align-items:center;justify-content:space-between;gap:6px}
#n37Sheet :is(header,section)>div{display:block;flex:1;min-width:0}
#n37Sheet header{position:sticky;top:0;padding:7px 0;z-index:1;background:#f8fbfa}
#n37Sheet :is(button,select){max-width:100%;min-width:0;background:#fff;min-height:45px;font:600 14px/1.35 system-ui;border:1px solid #c6ddd6;color:#143d3a;border-radius:11px;padding:7px 9px;cursor:pointer;touch-action:manipulation}
#n37Sheet select{display:block;font-size:16px;width:100%;margin-top:5px}
#n37Sheet small{font-size:12px;display:block;color:#476361}
#n37Sheet h3{margin:0;line-height:1.3;color:#103b40;font-size:18px}
#n37Sheet #n37Compare{background:#153f42;color:#fff;padding:11px 12px;border-radius:13px;margin:9px auto;font-size:15px}
#n37Sheet #n37Compare small{color:#d1e6e3;margin-top:4px}
#n37Sheet #n37Compare b{color:#d7f495}
#n37Sheet #n37Switches{display:flex;gap:6px}
#n37Sheet #n37Switches button{flex:1}
#n37Sheet [aria-pressed=true]{background:#11564e;color:white;border-color:#11564e}
#n37Sheet section{padding:9px 3px;border-bottom:1px solid #d1e3dd}
#n37Sheet section button{width:88px}
#n37Sheet section.n37Same button{background:#d9f6a1;border-color:#d9f6a1}
#n37Sheet section.n37Same small{color:#15644f;font-weight:bold}
#n37Sheet section b{font-size:16px;font-variant-numeric:tabular-nums}
#n37Sheet #n37List{margin:6px 0}
#n37Sheet #n37Empty{font-size:14px;padding:13px 0}
@media(max-width:360px){
 #n30>section{padding-inline:10px}
 #n30 .n30line button{padding-inline:6px}
 #n30 #n37Suggest{font-size:12px}
}
</style>`;


const nt31Styles=`<style>
#ntBox .n31group,#n30 .n31group{margin:6px 0;border-radius:14px;border:1px solid var(--line,#c7d9d6);padding:8px;max-width:100%;min-width:0;overflow:hidden}
#ntBox .n31roll,#n30 .n31roll{display:flex;gap:6px;overflow-x:auto;overscroll-behavior-x:contain;min-width:0;padding:3px 0}
#ntBox .n31roll button,#n30 .n31roll button{display:grid;gap:0;width:auto;flex:none;padding:6px 10px;min-height:43px;border:1px solid var(--line,#bad5d1);border-radius:11px;background:var(--panel,#e9f4ef);font-size:15px;line-height:1.25;cursor:pointer;touch-action:manipulation;color:var(--ink,#173c3d);font-weight:650;font-variant-numeric:tabular-nums}
#n30 .n31roll button{color:#14423f;border-color:#b5d3ca;background:#e9f4ef}
#ntBox .n31roll button small,#n30 .n31roll button small{font-size:11px;font-weight:500}
#ntBox .n31group .n31title{min-height:32px;padding:0;font-size:15px;font-weight:750;border:0;align-items:center;justify-content:space-between}
#ntBox .n31group .n31title small{margin-left:auto}
#ntBox .n31help{font-size:13px;color:var(--sub);margin:6px 0}
#ntBox .n31roll .n31num,#n30 .n31roll .n31num{min-width:42px;font-size:17px;display:inline-block}
#ntBox .n31title,#ntBox .n31group{overflow-wrap:anywhere}
#ntBox .n31head{display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap}
#ntBox .n31head .btn{flex:1}
#ntBox .ntbar .btn{padding-inline:9px;font-size:14px}
#ntBox .ntdock{grid-template-columns:minmax(0,1fr)}
#ntBox .ntpad{height:clamp(120px,21dvh,200px)}
#ntBox .n31check{padding:10px 0;display:flex;justify-content:space-between;gap:5px;align-items:center;font-size:13px}
#ntBox #ntLabels{margin-top:10px}
#ntBox #ntLabels .n31empty{padding:10px 0;font-size:14px;line-height:1.65;color:var(--sub)}
#ntBox #ntLabels details summary{font-size:13px;padding:8px 0;cursor:pointer}
#ntBox #ntLabels .n31raw button{font-size:15px}
#ntBox .n31roll .n31kg,#n30 .n31roll .n31kg{border-color:#17665d;background:#105452;color:white}
#n31Edit{padding:18px;max-width:min(92vw,420px);width:100%;margin:auto;border:0;border-radius:18px;background:var(--bg);color:var(--ink)}
#n31Edit::backdrop{background:#0e2325b8}
#n31Edit .n31pair{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}
#n31Edit label{min-width:0}
#n31Edit input{width:100%;min-width:0;font-size:18px;min-height:48px;padding:8px;border:1px solid var(--line);border-radius:12px}
#n31Edit h3{overflow-wrap:anywhere}
#n31Edit .btn{width:100%}

@media(max-height:760px){#ntBox #ntDock{position:static}}
@media(max-width:345px){#ntBox .n31head button,#ntBox .n31head a{font-size:13px;padding-inline:6px}}
#nt32Tools{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}
#nt32Tools button,#ntSum [data-tools="day32"]{flex:1;min-width:max-content;padding:6px;min-height:41px;border:1px solid var(--line);border-radius:10px;font-size:13px;color:inherit;font-weight:650;cursor:pointer;background:transparent}
#nt32Tools [data-n32=clear]{color:var(--sub)}
#nt32Tools [data-n32=restore],#ntSum [data-tools="day32"]{background:#e1f5eb;color:#125543}
#ntSum .ntsum{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#n32Modal{box-sizing:border-box;width:min(94vw,460px);max-width:94vw;max-height:89vh;max-height:89dvh;background:white;color:#173c3d;border:0;border-radius:18px;padding:14px;overscroll-behavior:contain;line-height:1.55;margin:auto}
#n32Modal[open]{display:flex;flex-direction:column;gap:6px}
#n32Modal::backdrop{background:#071e23ad}
#n32Modal h3{margin:0;color:#143939;font-size:18px}
#n32Modal p{font-size:13px;color:#375a5a;margin:3px 0}
#n32Modal .n32Area{overflow:auto;overscroll-behavior:contain;font-size:14px}
#n32Modal button{min-width:42px;min-height:43px;border:1px solid #bfd8cf;border-radius:10px;font:inherit;font-weight:650;cursor:pointer;background:#edf7f3;color:#16433f;padding:4px 7px;touch-action:manipulation}
#n32Modal footer,#n32List section>div{display:flex;align-items:center;gap:5px;position:static}
#n32Modal footer{font-size:13px;justify-content:flex-end;flex-wrap:wrap}
#n32Modal [data-n32=ok]{background:#105d50;color:#fff}
#n32Modal [data-n32=forget]{color:#94252a;background:#fff4ef}
#n32Modal button:disabled{opacity:.35}
#n32List section{margin:10px 0;border:1px solid #d1e6df;border-radius:12px;overflow:hidden}
#n32List section>div{padding:4px;border-top:1px solid #ebf1ef}
#n32List section>div:first-child{background:#e2f3ed}
#n32List span,#n32List b{flex:1;overflow-wrap:anywhere;padding-left:4px}
#n32List button{font-size:19px;background:white}
</style>`;
function nt31Group(){
 const groups=[];let group=null;
 ntRow.forEach((r,i)=>{
   if(!r||r.skip||r.bad)return;
   if(r.n){group={name:r.n,i,sets:[]};groups.push(group)}
   if(!group)return;
   if(r.ok||!r.soft)r.s.forEach(([w,x],j)=>group.sets.push({i,j,w,x,k:r.k}));
 });
 return groups;
}
const nt31Chips=g=>g.sets.map(({i,j,w,x,k},z)=>`<button type="button" data-n31chip="${i}:${j}" aria-label="${z+1}セット目 ${w}kg ${x}${unitOf(g.name)}を編集"><small>${k==='u'?'アップ':k==='d'?'ドロップ':'#'+(z+1)}</small>${w?w+'×':'自重 '}${x}${unitOf(g.name)}</button>`).join('');
const nt31Quick=(w,unit)=>[1,2,3,4,5,6,7,8,9,10,12,15,20,25,30].map(q=>`<button type="button" class="n31num" data-n31q="${q}" aria-label="${w}kgで${q}${unit}を追加">${q}</button>`).join('');
function nt31Edit(i,j,onDone){
 const page=ntP,r=ntRow[i],pair=r?.s[j];
 if(!pair||$('n31Edit')||ntS||ntPad.length){ntSay('先に書きかけの行を確定してください。');return}
 const name=nt31Group().find(g=>g.sets.some(a=>a.i===i&&a.j===j))?.name;
 if(!name)return;
 const dlg=document.createElement('dialog');dlg.id='n31Edit';
 dlg.innerHTML=`<form><h3>${esc(name)}　${nt37Pool(name).findIndex(a=>a.i===i&&a.j===j)+1}件目</h3>
 <div class="n31pair"><label>重量（kg）<input id="n31W" inputmode="decimal" maxlength="6" value="${pair[0]}"></label><label>${esc(unitOf(name))}<input id="n31R" inputmode="numeric" maxlength="3" value="${pair[1]}"></label></div>
 <p role="status" id="n31Problem"></p>
 <button class="btn main" type="submit">このセットを変更</button>
 <div class="n31pair"><button type="button" class="btn" id="n31Delete">1セット削除</button><button class="btn" type="button" id="n31Close">戻る</button></div></form>`;
 document.body.append(dlg);dlg.showModal();
 const apply=value=>{
   if(page!==ntP||r!==ntRow[i]||location.hash!=='#note')return dlg.close();
   const s=r.s.slice();if(value)s[j]=value;else s.splice(j,1);
   const st=ntOf(i);ntP.fix[i]={n:r.n||'',k:r.k||'',c:st.length,s};
   if(!s.length&&!r.n){if(!st.length)delete ntP.fix[i];else ntP.fix[i].skip=1}
   ntRead(i);ntDone();dlg.close();onDone?.();
 };
 $('n31Close').onclick=()=>dlg.close();
 $('n31Delete').onclick=e=>{if(!e.target.dataset.sure){e.target.dataset.sure='1';e.target.textContent='1つ削除する';return}apply(null)};
 dlg.querySelector('form').onsubmit=e=>{
   e.preventDefault();
   const w=$('n31W').value.normalize('NFKC').trim(),x=$('n31R').value.normalize('NFKC').trim();
   if(!/^\d{1,3}(\.\d{1,2})?$/.test(w)||+w>600||!/^\d{1,3}$/.test(x)||+x<1){$('n31Problem').textContent='重量は0〜600、回数は1〜999で入力してください。';return}
   apply([+w,+x]);
 };
 const leave=()=>dlg.close();window.addEventListener('hashchange',leave);
 dlg.onclose=()=>{window.removeEventListener('hashchange',leave);dlg.remove()};
}
// ===== 日ごとのノート整理。履歴の書き込みは ntSave に限定する =====
let nt32Backup = null;
function nt32Tools() {
 const box=$('nt32Tools');if(!box)return;
 const n=ntMany();
 box.innerHTML=(n?'<button type="button" data-n32="sort">↑↓ 並べ替え</button><button type="button" data-n32="clear">一覧を消す</button>':'')+
 (nt32Backup?'<button type="button" data-n32="restore">消去を戻す</button>':'');
 box.onclick=e=>{const a=e.target.closest('[data-n32]');if(a)nt32Organize(a.dataset.n32)};
}
// 同名は履歴で一種目になる。ドロップは親セットに結び付けたまま移す。
function nt32Groups() {
 const groups=[], leading=[];let g,duplicate=false,drop=false;
 for(const [i,r] of ntRow.entries()){
  if(!r)continue;
  if(!r.skip&&(r.bad||r.soft&&!r.ok))return {error:'読み取りが曖昧な行を先に確認してください。'};
  if(!r.skip&&r.n){
   g=groups.find(x=>x.n===r.n);
   if(g)duplicate=true;
   else groups.push(g={n:r.n,head:[],units:[]});
  }
  if(r.skip||!r.s.length){(g?g.head:leading).push({i});continue}
  if(!g)return {error:'種目名のない行を先に修正してください。'};
  for(const [w,x] of r.s){
   const p={i,w,x,k:r.k};
   if(r.k==='d'){
    const a=g.units.at(-1);
    if(!a||a[0].k==='u'||a.length>=6)return {error:'ドロップは通常セットの後に最大5回までです。元の行を確認してください。'};
    a.push(p);drop=true;
   }else g.units.push([p]);
  }
 }
 return {groups,leading,duplicate,drop};
}
// 原本の各行の筆跡は1回だけ、最初の移動先に平行移動する。横に複数書いた行も二重に数えない。
function nt32Page({groups,leading}) {
 const page={...ntP,fix:{},st:[]},used=new Set(),lines=[];
 function emit(part,name){
  const {i,w,x}=part,r=ntRow[i],last=lines.at(-1);
  if(x!==undefined&&last&&last.i===i&&last.s.length){last.s.push([w,x]);return}
  lines.push({i,n:r.skip?r.n:name,k:r.k,skip:r.skip?1:0,s:x===undefined?[]:[[w,x]]});
 }
 leading.forEach(p=>emit(p,''));
 for(const g of groups){
  let first=true;
  for(const p of [...g.head,...g.units.flat()]){
   emit(p,first?g.n:'');
   if(!ntRow[p.i].skip)first=false;
  }
 }
 if(lines.length>NTMAX)throw Error('分割後の行が120行を超えます。移動を減らしてください。');
 lines.forEach(({i,...r},j)=>{
  const st=used.has(i)?[]:ntOf(i);used.add(i);
  page.fix[j]={...r,c:st.length};
  for(const stroke of st)page.st.push(stroke.map(([x,y])=>[x,y+(j-i)*NTROW]));
 });
 if(page.st.length!==ntP.st.length||page.st.some(s=>ntRowOf(s)>=lines.length))throw Error('筆跡の移動先が不明です。行を確認してください。');
 return page;
}
// 消去・復元はページ本体、日付索引、復元用原本を同じトランザクションで更新する。
async function nt32Write(mode,d,before,next,backup){
 if(!await ntSaving)throw Error('直前の入力が保存されていません。空き容量を確認してください。');
 const db=await openDb(),key='note:'+d,undo='note-undo:'+d;
 return new Promise((ok,ng)=>{
  const tx=db.transaction('kv','readwrite'),kv=tx.objectStore('kv'),read=kv.get(key),saved=kv.get(undo),days=kv.get('notes');
  let list=[],issue='';
  tx.oncomplete=()=>ok(list);
  tx.onabort=()=>ng(Error(issue||'保存できませんでした。端末の空き容量を確認してください。'));
  days.onsuccess=()=>{
   const same=(a,b)=>JSON.stringify(ntClean(a))===JSON.stringify(ntClean(b));
   if(ntD!==d||location.hash!=='#note'||!same(read.result,before)||!same(saved.result,backup)||!same(ntP,before)){
    issue='ページが変更されています。一度ノートを開き直してください。';tx.abort();return;
   }
   list=Array.isArray(days.result)?days.result:[];
   if(mode!=='forget'){
    if(next.st.length||Object.keys(next.fix).length){kv.put(next,key);list=[...new Set([...list,d])].sort((a,b)=>a-b)}
    else{kv.delete(key);list=list.filter(x=>x!==d)}
    kv.put(list,'notes');
   }
   if(mode==='clear'||(mode==='restore'&&(before.st.length||Object.keys(before.fix).length)))kv.put(before,undo);
   else if(mode!=='sort')kv.delete(undo);
  };
 });
}
function nt32Organize(mode) {
 if(ntPad.length||ntS){ntSay('先に書きかけの行を確認してください。');return}
 if($('n32Modal'))return;
 const d=ntD,before=JSON.parse(JSON.stringify(ntP)),backup=nt32Backup,has=ntMany()>0;
 const dlg=document.createElement('dialog'),day=isoOf(d);
 dlg.id='n32Modal';dlg.setAttribute('aria-labelledby','n32Label');
 const button=(k,t,attr='')=>'<button type="button" data-n32="'+k+'" '+attr+'>'+t+'</button>';
 const sort=mode==='sort',restore=mode==='restore',state=sort?nt32Groups():{},moves=[];
 const {groups,duplicate,drop}=state;
 let issue=state.error||'',busy=false;
 if(sort&&!issue&&groups.length<2&&!groups.some(g=>g.units.length>1))issue='2種目以上、または同じ種目に2セット以上あると移動できます。';
 const title=sort?'種目・セットの並べ替え':restore?'消去した一覧を戻す':'一覧を一度に消しますか？';
 const size=ntRow.reduce((v,r)=>v+(r&&!r.skip&&!r.bad?r.s.length:0),0);
 const msg=sort?(issue||'矢印で移動し、最後に確定してください。'+(duplicate?' 同名の種目は履歴と同じくまとめます。':'')+(drop?' ドロップは元のセットと一緒に移動します。':'')+(ntP.st.length?' 1行の筆跡はまとめて移動先の先頭セットに残ります。':'')):
 restore?'この日の消去前の一覧と筆跡を復元します。'+(has?' 今の一覧は復元用に残り、もう一度入れ替えられます。':''):
 'この日のノートだけ、種目・セット・筆跡の一覧を空にします。消去前の一覧はこの端末に各日1回分残り、復元できます。'+(backup?' 前回の復元用データは置き換わります。':'');
 const preview=restore?backup:before;
 const names=[...new Set(Object.values(preview.fix).filter(r=>!r.skip&&r.n).map(r=>r.n))];
 const sample=(sort||!names.length)?'':'<p><b>'+(restore?'戻す種目':'消す種目')+'</b>　'+names.slice(0,4).map(esc).join('、')+(names.length>4?' ほか':'')+'</p>';
 const actions=issue?'':sort?button('undo','1つ戻す','disabled')+button('ok','順番を確定','disabled'):button('ok',restore?'復元する':'この日を消去');
 dlg.innerHTML='<h3 id="n32Label">'+title+'</h3><div class="n32Area"><b>'+day+' ・ 現在 '+size+'セット</b>'+sample+'<p>'+esc(msg)+'</p><div id="n32List"></div>'+
 (restore?'<details><summary>復元用データを削除</summary><p>この日の復元用データだけを完全に削除します。取り消せません。</p>'+button('forget','復元用データを完全に削除')+'</details>':'')+
 '</div><p id="n32Status" role="status">'+(sort?'履歴はノートから記録に反映するまで変わりません。':'保存済みのトレ履歴、マイセット、ほかの日のノートには影響しません。')+'</p><footer>'+button('cancel','やめる','autofocus')+actions+'</footer>';
 document.body.append(dlg);
 const status=$('n32Status'),list=$('n32List');
 function draw(){
  const arrows=(i,j,label)=>{
   const idx=j<0?i:j,a=j<0?groups:groups[i].units;
   return [-1,1].map(m=>button('move',m<0?'↑':'↓','aria-label="'+esc(label)+(m<0?'を上へ':'を下へ')+'" data-pos="'+[i,j,m].join(':')+'"'+(a[idx+m]?'':' disabled'))).join('');
  };
  list.innerHTML=groups.map((g,i)=>'<section><div><b>'+(i+1)+'. '+esc(g.n)+'</b>'+arrows(i,-1,g.n)+'</div>'+
    g.units.map((u,j)=>'<div><span>'+(j+1)+'　'+u.map(p=>(p.k==='u'?'アップ ':'')+(p.w?p.w+'kg × ':'自重 ')+p.x+esc(unitOf(g.n))).join(' → ')+'</span>'+arrows(i,j,g.n+'の'+(j+1)+'セット目')+'</div>').join('')+'</section>').join('');
  dlg.querySelector('[data-n32="undo"]').disabled=dlg.querySelector('[data-n32="ok"]').disabled=!moves.length;
 }
 if(sort&&!issue)draw();
 const leave=()=>dlg.close();
 dlg.onclose=()=>{window.removeEventListener('hashchange',leave);dlg.remove()};
 window.addEventListener('hashchange',leave);
 dlg.oncancel=e=>{if(busy)e.preventDefault()};
 dlg.onclick=async e=>{
  const t=e.target.closest('[data-n32]');if(!t||busy)return;
  const k=t.dataset.n32;
  if(k==='cancel')return leave();
  if(k==='move'||k==='undo'){
   const [i,j,m]=k==='move'?t.dataset.pos.split(':').map(Number):moves.pop();
   const a=j<0?groups:groups[i].units,idx=j<0?i:j,to=idx+m;
   if(!a[to])return;
   [a[idx],a[to]]=[a[to],a[idx]];
   const pos=[j<0?to:i,j<0?-1:to,-m];
   if(k==='move')moves.push(pos);
   draw();
   const focus=list.querySelector('[data-pos="'+pos.join(':')+'"]');
   if(focus){focus.focus({preventScroll:true});focus.scrollIntoView({block:'nearest'})}
   status.textContent=k==='undo'?'移動を1つ戻しました。':(j<0?'種目':'セット')+'を'+(to+1)+'番目へ移動しました。';
   return;
  }
  busy=true;
  try{
   const action=k==='forget'?'forget':mode,next=action==='forget'?before:sort?nt32Page(state):restore?backup:ntBlank();
   const revision=await nt32Write(action,d,before,next,backup);
   if(location.hash==='#note'&&ntD===d){
    ntList=revision;ntP=next;ntT=Date.now();ntAsk=false;ntSlow=false;
    if(action!=='sort')nt32Backup=action==='clear'||(action==='restore'&&has)?before:null;
    ntAll();ntDraw();
    if(action==='sort'||action==='restore')$('ntLabels')?.scrollIntoView({block:'start'});
    ntSay(action==='forget'?'復元用データを削除しました。':sort?'並び順をノートに保存しました。':restore?'この日のノートを復元しました。':'ノートを空にしました。「消去を戻す」で復元できます。');
   }
   leave();
  }catch(x){status.textContent=x.message||'保存できませんでした。';busy=false}
 };
 dlg.showModal();
}

function nt31Rows(b,raw){
 const grouped=nt31Group(),cost=grouped.reduce((a,g)=>a+g.sets.length,0);
 const warn=ntItems().lost||ntRow.some(r=>r&&!r.skip&&(r.bad||r.soft&&!r.ok));
 const last=grouped.at(-1),end=last?.sets.at(-1);
 const lastWeight=end&&!warn&&end.k!=='d'&&end.k!=='u';
 const data=grouped.map(g=>`<div class="n31group"><button type="button" class="n31title" data-nt="fix:${g.i}">${esc(g.name)}<small>${g.sets.length}セット ・ 行を編集</small></button><div class="n31roll">${nt31Chips(g)||'<small>重量と回数を追加</small>'}</div></div>`).join('');
 const prior=b.querySelector('details')?.open;
 b.innerHTML=`<div class="n31check"><b>${cost}セット　${$('ntSave').disabled&&cost&&!warn?'履歴に反映済み':'ノート編集中'}</b><button type="button" class="chip" data-tools="my" style="width:auto;min-height:36px;font-size:13px">マイセット連携</button></div>`+
   (data||(!ntMany()?'<div class="n31empty">よく使う種目を選択 → 重量と回数を記入。<br>続けて同じ重量なら回数ボタンだけで追加。</div>':''))+
   (ntMany()?`<details${warn||prior?' open':''}><summary>${warn?'確認が必要な行があります':'筆跡と各行を確認・修正'}</summary><div class="n31raw">${raw}</div></details>`:'')+
   (lastWeight?`<small>${esc(last.name)}　${end.w}kg固定・タップで追加</small><div class="n31roll"><button class="n31kg" type="button" data-nt="wide:1">重量変更</button>${nt31Quick(end.w,unitOf(last.name))}</div>`:'');
 const latest=[...b.querySelectorAll('.n31group .n31roll')].at(-1);
 if(latest&&!$('ntSave').disabled)latest.scrollLeft=latest.scrollWidth;
 b.onclick=e=>{
   const n=e.target.closest('[data-n31chip],[data-n31q]');if(!n)return;
   if(n.dataset.n31chip)return nt31Edit(...n.dataset.n31chip.split(':').map(Number));
   if(ntPad.length||ntS)return ntSay('先に書きかけの行を確認してください。');
   if(lastWeight&&!nt37Rapid(last.name+':'+end.w+':'+n.dataset.n31q))ntAdd({n:'',k:'',s:[[end.w,+n.dataset.n31q]]});
 };
}

function ntDraw() {
  const b = $("ntBox"); if (!b) return; const t = today(), old = ntList.filter(x => x < ntD).pop(), next = ntList.find(x => x > ntD) || (ntD < t ? t : 0), has = ntHand();
  b.innerHTML = `${nt31Styles}${nt37Style}<div class="sec ntsec"><div class="nthead"><button class="btn" type="button" data-nt="go:${old || ""}" aria-label="前のページ"${old ? "" : " disabled"}>‹</button><label>${ntD === t ? "今日 " : ""}${dstr(ntD)}<input type="date" id="ntDay" value="${isoOf(ntD)}" max="${isoOf(t)}" aria-label="日付を選ぶ"></label><button class="btn" type="button" data-nt="go:${next || ""}" aria-label="次のページ"${next ? "" : " disabled"}>›</button></div>
  ${ink35.entry(ntD)}<div class="n31head"><button class="btn main" type="button" data-nt="wide:1">連続・拡大入力</button><button class="chip" type="button" data-tools="sets">まとめ入力</button><a class="chip" href="#past">履歴</a></div>
  <div id="nt32Tools"></div><div class="ntlist" id="ntLabels"></div><div id="ntSum"></div>
  <div class="ntdock" id="ntDock"><p id="ntOut" role="status">${esc(ntMsg)}</p><button type="button" class="btn" id="n37Retry" hidden>この画面だけに未保存の変更があります ・ 再保存</button><div id="n37Here" hidden></div><div class="ntstrip" id="ntStrip"></div><div class="ntpad"><canvas id="ntInk" aria-label="手書きする所"></canvas><p class="nthint">種目を選び、1行で書く<br><b>重量 × 回数</b></p></div>
  <div class="ntbar"><button class="btn" type="button" data-nt="undo:1">戻す</button><button class="btn" type="button" data-nt="same:1" id="ntSame">前と同じ</button><button class="btn main" type="button" data-nt="save:1" id="ntSave"></button></div></div></div>
  <div class="sec"><details class="term"><summary>読みちがいを減らす</summary><p>0〜9を1回ずつ書くと、あなたの数字の形を覚えます。</p><button class="btn" type="button" data-nt="teach:1">数字を教える</button><p class="note" style="margin-top:10px">読みちがいは、上の行を押すと直せます。直した字も覚えて、次から読みやすくなります。</p>${has.c.length + has.w.length ? `<button class="link" type="button" data-nt="forget:1">覚えた字を消す</button>` : ""}</details>
  <details class="term"><summary>書き方の見本</summary><p><b>100×3</b>　→　100kg×3回</p><p><b>62.5×8</b>　→　62.5kg×8回</p><p><b>80×10×3</b>　→　80kg×10回を3セット</p><p><b>15回</b>　→　重さなしで15回</p><p><b>ドロップ 90×1</b>　→　前のセットのドロップ</p><p><b>アップ 40×10</b>　→　アップのセット</p><p><b>ベンチ</b>　→　ベンチプレス（種目は、マスの上のボタンでも入ります）</p></details>
  <p class="note" style="margin-top:12px">読み取りは、このスマホの中だけでします。書いたものは、どこにも送りません。手書きのページと覚えた字はこの端末だけに残り、引き継ぎコードには入りません。「記録に入れる」を押した分は、ふつうのトレの記録として引き継げます。</p></div>`; ntMsg = "";
  ntSize(); ntLabels(); ntStrip();nt37RetryUI();
}
let ntCx = null, ntW = 0;
function ntSize() { const c = $("ntInk"); if (!c) return; const r = Math.min(3, devicePixelRatio || 1); ntW = c.clientWidth; c.width = Math.round(ntW * r); c.height = Math.round(c.clientHeight * r); ntCx = c.getContext("2d"); ntPaint(); }
function ntPaint() {
  if (!ntCx || !$("ntInk")) return; const k = ntCx.canvas.width / NTU, st = getComputedStyle($("ntInk")), h = ntCx.canvas.height / k; ntCx.setTransform(k, 0, 0, k, 0, 0); ntCx.clearRect(0, 0, NTU, h); ntCx.lineCap = ntCx.lineJoin = "round";
  ntCx.strokeStyle = st.getPropertyValue("--line"); ntCx.lineWidth = 3; ntCx.beginPath(); ntCx.moveTo(40, h * .84); ntCx.lineTo(NTU - 40, h * .84); ntCx.stroke();
  ntCx.strokeStyle = ntCx.fillStyle = st.color; ntCx.lineWidth = 13; ntPad.forEach(s => ntStroke(s, 0)); const e = document.querySelector(".nthint"); if (e) e.hidden = ntPad.length > 0 || !!ntS;
}
function ntStroke(s, from) { ntCx.beginPath(); if (s.length === 1) { ntCx.arc(s[0][0], s[0][1], 7, 0, 7); ntCx.fill(); return; } ntCx.moveTo(...s[Math.max(0, from - 1)]); for (let i = Math.max(1, from); i < s.length; i++) ntCx.lineTo(...s[i]); ntCx.stroke(); }
// いちばん下の行が、マスのすぐ上に見えるように動かす
function ntSee() {
 const r=$("ntSum"), d=$("ntDock");if(!r||!d)return;
 const rect=d.getBoundingClientRect(),isSticky=getComputedStyle(d).position==="sticky";
 const y=isSticky?r.getBoundingClientRect().bottom-rect.top+8:Math.min(rect.top-74,rect.bottom-innerHeight+82);
 if(y>0)scrollBy(0,y);
}

// ===== 読み取り =====
const ntOf = i => ntP.st.filter(s => ntRowOf(s) === i);
function ntRead(i) {
  const st = ntOf(i), f = ntP.fix[i]; if (f && f.c === st.length) { ntRow[i] = { ...f, ok: 1, cand: ntRow[i] && ntRow[i].cand || [] }; return; } if (f) delete ntP.fix[i]; if (!st.length) { ntRow[i] = null; return; }
  ntRow[i] = ntTake(inkLine(st, NTINK, ntWords, 8, ntWhole));
}
function ntTake(r) {
  const x = r && r.xs[0], cand = r ? [...new Set(r.xs.map(y => y.n).filter(n => n && n[0] !== "="))] : []; if (!x || x.v > .5) return { bad: 1, cand, s: [] };
  const s = inkParse(x.t).flatMap(a => Array.from({ length: a.q }, () => [nf(a.w), Math.round(nf(a.r))])).filter(a => a[1] > 0).slice(0, 20), k = x.n === "=d" ? "d" : x.n === "=u" ? "u" : "", y = r.xs[1]; if (!s.length && (!x.n || k)) return { bad: 1, cand, s: [] };
  return { n: k ? "" : x.n, k, s, cand, v: x.v, soft: x.v > (x.n ? .33 : .28) || s.some(a => a[0] > 250) || !!(y && y.v - x.v < .012 && x.n) };
}
const ntAll = () => { ntRow = []; for (let i = 0; i < ntMany(); i++) ntRead(i); };
const ntBox4 = st => { const p = st.flat(), x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
// 2行に分けて書いてあれば、上下に分ける
function ntSplit(st) {
  const g = []; st.map(s => ({ s, b: ntBox4([s]) })).sort((a, b) => a.b[1] - b.b[1]).forEach(o => { const l = g[g.length - 1]; if (l && o.b[1] <= l.u) { l.x.push(o.s); l.u = Math.max(l.u, o.b[3]); } else g.push({ x: [o.s], u: o.b[3] }); }); if (g.length < 2) return [st];
  const [, t, , u] = ntBox4(st); return g.every(l => { const [a, b, c, d] = ntBox4(l.x); return d - b > (u - t) * .25 && c - a > (d - b) * 1.2; }) ? g.map(l => st.filter(s => l.x.includes(s))) : [st];
}
// マスに書いた線を、ページの1行の大きさにそろえる
function ntNorm(st) { const [a, b, c, d] = ntBox4(st), k = Math.min(133 / Math.max(1, d - b), 960 / Math.max(1, c - a), 3), f = v => Math.round(v * 10) / 10; return st.map(s => ntThin(s.map(([x, y]) => [f((x - a) * k + 20), f((y - b) * k + 26)]), 5)); }
const ntText = (r, cur) => [r.n || "", r.k === "d" ? "ドロップ" : r.k === "u" ? "アップ" : "", r.s.length ? ntSets(r, r.n || cur) : ""].filter(Boolean).join("　");
const ntCur = () => { for (let i = ntMany() - 1; i >= 0; i--) if (ntRow[i] && ntRow[i].n && !ntRow[i].skip) return ntRow[i].n; return ""; };
function ntLook() {
  clearTimeout(ntWait); const cur = ntCur(); ntLines = ntPad.length ? ntSplit(ntPad).map(p => { const st = ntNorm(p), r = inkLine(st, NTINK, ntWords, 8, ntWhole), c = [], v = r && r.xs[0] ? r.xs[0].v : 9; (r ? r.xs : []).forEach((x, i) => { const t = x.v < v + .12 ? ntTake({ xs: r.xs.slice(i) }) : { bad: 1 }; if (!t.bad && !c.some(o => ntText(o, cur) === ntText(t, cur))) c.push(t); }); return { st, r: ntTake(r), c: c.slice(0, 4) }; }) : [];
  const sure = ntLines.length && ntLines.every(l => !l.r.bad && !l.r.soft); ntStrip(sure && !ntSlow); if (sure && !ntSlow && !ntLines.some(l=>l.r.s.some(a=>a[0]===0)) && ink35.delay()>=0) ntWait = setTimeout(() => ntCommit(), ink35.delay() || (ntLines.some(l => l.r.s.length) ? 1900 : 2300));
}
// マスの上の帯：書く前は種目のボタン、書いたあとは読み取った文字
function ntStrip(auto) {
  const o = $("ntStrip"); if (!o) return; const cur = ntCur(), b = (k, l, c = "") => `<button class="chip${c}" type="button" data-nt="${k}">${l}</button>`;
  if (!ntPad.length) { const seen=nt31Names(); o.innerHTML = b("wide:1","連続入力") + seen.filter(n => n !== cur).slice(0, 14).map(n => b("name:" + esc(n), esc(n))).join("") + b("other:1", "ほかの種目"); o.scrollLeft = 0; return; }
  if (!ntLines.length) { o.innerHTML = `<span>読んでいます</span>`; return; }
  const one = ntLines.length === 1 ? ntLines[0] : null; o.innerHTML = one && one.r.bad ? `<span>読めませんでした</span>${b("clear:1", "書き直す")}${b("hand:1", "文字で直す")}` : auto ? b("take:0", ntLines.map(l => esc(ntText(l.r, cur))).join(" ／ "), " ntsure") + b("hand:1", "直す") : `<span>読み取り候補を選択</span>${one ? one.c.map((c, i) => b("take:" + i, esc(ntText(c, cur)))).join("") : b("take:0", ntLines.map(l => l.r.bad ? "？" : esc(ntText(l.r, cur))).join(" ／ "))}${b("hand:1", "直す")}`; o.scrollLeft = 0;
}
// マスの内容をページへ移す。pick は選んだ候補の番号（押して選んだときは、その字の形も覚える）
function ntCommit(pick = -1) {
  clearTimeout(ntWait); if (!ntP || !ntPad.length) return -1; if (!ntLines.length) { ntLook(); clearTimeout(ntWait); } let row = -1;
  if(ntMany()+ntLines.length>NTMAX){ntSay("行数の上限です。書き直すか不要な行を整理してください。");return -1}
  for (const l of ntLines) {
    const i = ntMany(); if (i >= NTMAX) { ntSay("このページはいっぱいです。"); break; } row = i; ntP.st.push(...l.st.map(s => s.map(([x, y]) => [x, y + i * NTROW]))); const r = pick >= 0 && l.c[pick] || l.r, sure = !r.bad && (pick >= 0 || !r.soft);
    if (sure) { ntP.fix[i] = { c: l.st.length, n: r.n, k: r.k, s: r.s }; if (pick >= 0 && (l.r.soft || pick > 0)) ntTeach(l.st, r, r.s, r.s.every(a => a[0] === r.s[0][0] && a[1] === r.s[0][1]) ? r.s.length : ""); } ntRow[i] = { cand: l.r.cand }; ntRead(i);
  }
  ntPad = []; ntLines = []; ntSlow = false; ntDone(); return row;
}
function ntDone() { ntT = Date.now(); ntAsk = false; ntSay(""); ntPaint(); ntLabels(); ntStrip(); ntKeep(); ntSee(); }
function ntAdd(f) { ntNow(); if(ntPad.length)return; let i = ntMany(); const l = ntRow[i - 1]; if (f.n && !f.s.length && l && l.n && !l.s.length && !ntOf(i - 1).length) i--; if (i >= NTMAX) { ntSay("このページはいっぱいです。"); return; } ntP.fix[i] = { c: 0, n: f.n, k: f.k, s: f.s }; ntRead(i); ntDone(); }
function ntUndo() {
  nt37Tap={};
  clearTimeout(ntWait); clearTimeout(ntSoon.t); ntSlow = true; if (ntPad.length) { ntPad.pop(); ntLines = []; ntPaint(); ntLook(); return; }
  const i = ntMany() - 1; if (i < 0) return; const st = ntOf(i); ntP.st = ntP.st.filter(s => ntRowOf(s) !== i); delete ntP.fix[i]; ntRow.length = i; if (st.length) { const [a, b, c, d] = ntBox4(st), h = ntCx ? ntCx.canvas.height / ntCx.canvas.width * NTU : 400, k = Math.min(h * .6 / Math.max(1, d - b), 900 / Math.max(1, c - a), 3); ntPad = st.map(s => s.map(([x, y]) => [(x - a) * k + 50, (y - b) * k + h * .2])); } ntDone(); ntSlow = true; if (ntPad.length) ntLook();
}
// 行をつないで、種目とセットにする。戻り値は [種目, セット] の一覧
function ntItems() {
  const xs = []; let cur = null, lost = 0; ntRow.forEach(r => { if (!r || r.bad || r.skip) return; if (r.n) { cur = xs.find(e => e[0] === r.n); if (!cur) xs.push(cur = [r.n, []]); } if (!r.s.length) return; if (!cur) { lost++; return; }
    r.s.forEach(([w, n]) => { const l = cur[1][cur[1].length - 1]; if (r.k === "d" && l && l[2] !== "u" && (!l[2] || l[2][0] === "d")) { if (!l[2]) l[2] = ["d", []]; if (l[2][1].length < 5) l[2][1].push([w, n]); } else cur[1].push(r.k === "u" ? [w, n, "u"] : [w, n]); }); }); return { xs: xs.filter(e => e[1].length), lost };
}
function ntSets(r,n){
 const sets=[];
 for(const [w,q] of r.s){
   const label=(w?w+"kg×":"")+q+(n?unitOf(n):"回");
   if(sets.at(-1)?.[0]===label)sets.at(-1)[1]++;else sets.push([label,1]);
 }
 return [...sets].map(([label,c])=>c>1?label+"（"+c+"セット）":label).join("、");
}
const ntMini = st => { const [a, b, c, d] = ntBox4(st), p = v => Math.round(v); return `<svg viewBox="${p(a - 8)} ${p(b - 8)} ${p(c - a + 16)} ${p(d - b + 16)}" preserveAspectRatio="xMaxYMid meet" aria-hidden="true"><path d="${st.map(s => "M" + (s.length > 1 ? s : [s[0], s[0]]).map(q => p(q[0]) + " " + p(q[1])).join("L")).join("")}"/></svg>`; };
function ntLabels() {
  const b = $("ntLabels"); if (!b) return; let cur = "", no = 0; b.innerHTML = ntRow.map((r, i) => {
    if (!r || !r.bad && !r.skip && !r.n && !r.s.length) return ""; if (r.n) { cur = r.n; no = 0; } const q = r.bad || r.soft && !r.ok, st = ntOf(i), set = r.skip || r.bad ? "" : ntSets(r, cur), a = r.k === "d" ? "ドロップ" : r.k === "u" ? "アップ" : set ? ++no : ""; if (!r.k && r.s.length > 1) no += r.s.length - 1;
    return `<button type="button" data-nt="fix:${i}" class="${r.n ? "n" : ""}${q ? " q" : ""}" aria-label="${i + 1}行目を直す"><span>${r.skip ? "読まない行" : r.bad ? "読めませんでした" : (r.n ? `<b>${esc(r.n)}</b>` : "") + (set ? `<em><small>${a}</small>${set}</em>` : "") + (!cur && r.s.length ? "<small>（上に種目の名前を）</small>" : "")}</span>${q ? "<i>合ってる？</i>" : ""}${st.length ? ntMini(st) : ""}</button>`;
  }).join("") || `<p class="ntempty">種目のボタンを押して、重さ×回数を書いてください。<br>1行ずつ、ここに文字でならびます。</p>`;
  const { xs, lost } = ntItems(), sv = $("ntSave"), done = ntP.sig && ntP.sig === JSON.stringify(xs) && logs().some(l => l.id === ntP.id && l.d===ntD && l.k==="g" && JSON.stringify(l.x.map(e=>[e[0],e[1]]))===ntP.sig); sv.textContent = ntAsk ? "上書きする" : done ? "記録に入っています" : ntP.id && logs().some(l => l.id === ntP.id) ? "記録を書き直す" : "記録に入れる"; sv.disabled = !xs.length || done; $("ntSame").disabled = !ntRow.some(r => r && !r.bad && !r.skip && r.s.length);
  nt31Rows(b,b.innerHTML); nt32Tools();ink35.last();nt37Dock();
  const prev=$('ink35last'),apply=prev?.onclick;
  if(prev?.querySelector('button')&&apply)prev.onclick=e=>{
    const b=e.target.closest('button');if(!b||ntPad.length||ntS)return apply(e);
    if(confirm(ntCur()+' に '+b.textContent+' を1セット追記しますか？'))apply(e);
  };
  $("ntSum").innerHTML = lost || done ? `<div class="ntsum">${lost ? `<p class="note">種目の名前がない行は、記録に入りません。</p>` : ""}${done ? `<button type="button" data-tools="day32" data-d32="${ntD}">この日の記録・ストーリー</button><a class="link" href="#past" data-ty="past:sum">記録を見る</a>` : ""}</div>` : "";
}
const ntSoon = () => { clearTimeout(ntSoon.t); clearTimeout(ntWait); ntLines = []; ntSoon.t = setTimeout(ntLook, 350); };
// 書きかけがあれば、ページへ移してから次へ進む
function ntNow() { clearTimeout(ntSoon.t); if (ntP && ntPad.length) ntCommit(); }

// ===== 指で書く。2本目の指は無視する。ペンを使っている間は、手のひらも無視する =====
let ntS = null, ntPen = 0;
const ntXY = e => { const r = $("ntInk").getBoundingClientRect(), k = NTU / r.width; return [Math.round((e.clientX - r.left) * k * 10) / 10, Math.round((e.clientY - r.top) * k * 10) / 10]; };
document.addEventListener("pointerdown", e => {
  if (!e.target || e.target.id !== "ntInk" || e.button > 0) return; e.preventDefault(); if (e.pointerType === "pen") { ntPen = Date.now(); if (ntS && !ntS.pen) ntS = null; } else if (e.pointerType === "touch" && Date.now() - ntPen < 3000) return; if (ntS || ntPad.length > 150) return; if(ntMany()>=NTMAX){ntSay("このページはいっぱいです。別の日を選んでください。");return}
  clearTimeout(ntSoon.t); clearTimeout(ntWait); ntSlow = false; try { e.target.setPointerCapture(e.pointerId); } catch (x) {} ntS = { id: e.pointerId, pen: e.pointerType === "pen", p: [ntXY(e)] }; if (!ntPad.length) ntPaint();
});
document.addEventListener("pointermove", e => {
  if (!ntS || ntS.id !== e.pointerId || !$("ntInk")) return; if (ntS.pen) ntPen = Date.now();
  const n = ntS.p.length; (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(v => { const p = ntXY(v), l = ntS.p[ntS.p.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 2.3 && ntS.p.length<1200) ntS.p.push(p); }); if (ntS.p.length > n) ntStroke(ntS.p, n);
});
function ntUp(e) {
  const s = ntS; if (!s || s.id !== e.pointerId) return; ntS = null; if (!$("ntInk")) return; if (e.type === "pointercancel") { ntPaint(); if (ntPad.length) ntSoon(); return; }
  const end=ntXY(e),last=s.p.at(-1);if(Math.hypot(last[0]-end[0],last[1]-end[1])>1){s.p.push(end);ntStroke(s.p,s.p.length-1)}if (s.p.length === 1) ntStroke(s.p, 0); ntPad.push(s.p); if (ntPad.length === 1) { ntLines = []; ntStrip(); } ntSoon();
}
document.addEventListener("pointerup", ntUp); document.addEventListener("pointercancel", ntUp);
addEventListener("pagehide", ntNow); document.addEventListener("visibilitychange", () => { if (document.hidden) ntNow(); });
window.addEventListener("hashchange", () => { ntS = null; if (location.hash !== "#note") ntNow(); });
window.addEventListener("resize", () => { if ($("ntInk") && location.hash === "#note") ntSize(); });

// ===== 直す =====
let ntFx = null;
function ntFix(i) {
  const r = ntRow[i]; if (!r) return; const s = r.s[0] || ["", ""]; ntFx = { i, n: r.n || "", k: r.k || "", w: s[0] || "", r: s[1] || "", q: Math.max(1, r.s.filter(a => a[0] === s[0] && a[1] === s[1]).length), many: r.s.some(a => a[0] !== s[0] || a[1] !== s[1]) ? r.s : null, cand: r.cand || [], tab: r.n || r.bad && !r.s.length ? "n" : "s", find: "" }; ntFixDraw();
}
function ntFixDraw() {
  const f = ntFx, seen = nt31Names(), near = [...new Set([f.n, ...f.cand, ...seen, "ベンチプレス", "スクワット", "デッドリフト", "ラットプルダウン", "ダンベルショルダープレス"])].filter(Boolean).slice(0, 10), chip = (k, v, l, on) => `<button class="chip" type="button" data-nt="${k}:${esc(v)}" aria-pressed="${on}">${esc(l)}</button>`;
  sheet.innerHTML = `<div class="sheet ntfix"><header><b>${f.i + 1}行目を直す</b><button class="x" type="button" data-close="1" aria-label="閉じる">×</button></header>${ntOf(f.i).length ? `<canvas id="ntMini" height="120" aria-hidden="true"></canvas>` : ""}
  <h3>種目の名前</h3><div class="btns">${chip("fn", "", "なし（重さと回数だけ）", !f.n)}${near.map(n => chip("fn", n, n, n === f.n)).join("")}</div><label class="tyfind"><input id="ntFind" type="search" autocomplete="off" maxlength="60" placeholder="ほかの種目をさがす・名前を入れる" value="${esc(f.find)}" aria-label="ほかの種目をさがす"></label><div class="btns" id="ntHits"></div>
  <h3>重さ×回数</h3>${f.many ? `<p>${esc(ntSets({ s: f.many }, f.n))}</p><button class="link" type="button" data-nt="one:1">1つの重さと回数に直す</button>` : `<div class="fields three"><label>重さ（kg）<input id="ntFw" inputmode="decimal" autocomplete="off" value="${esc(String(f.w))}" placeholder="なし"></label><label>回数<input id="ntFr" inputmode="numeric" autocomplete="off" value="${esc(String(f.r))}" placeholder="なし"></label><label>セット数<input id="ntFq" inputmode="numeric" autocomplete="off" value="${esc(String(f.q))}"></label></div>`}
  <div class="btns">${[["", "ふつう"], ["d", "ドロップ"], ["u", "アップ"]].map(([k, l]) => chip("fk", k, l, f.k === k)).join("")}</div><p id="ntFout" role="status"></p><button class="btn main" type="button" data-nt="put:1">これで直す</button><div class="btns"><button class="link" type="button" data-nt="skip:1">この行は読まない</button><button class="link" type="button" data-nt="wipe:1">この行を消す</button></div></div>`;
  if (!sheet.open) sheet.showModal(); ntHits(); const c = $("ntMini"); if (!c) return; const w = c.width = 640, st = ntOf(f.i), x = c.getContext("2d"); x.scale(w / NTU, w / NTU); x.translate(0, -f.i * NTROW); x.strokeStyle = getComputedStyle(sheet).color; x.lineWidth = 9; x.lineCap = x.lineJoin = "round"; st.forEach(s => { x.beginPath(); x.moveTo(...s[0]); s.forEach(p => x.lineTo(...p)); if (s.length === 1) x.lineTo(s[0][0] + 1, s[0][1]); x.stroke(); });
}
function ntHits() { const q = kata(ntFx.find), o = $("ntHits"); if (!o) return; const xs = q ? [...new Set([...LIB.filter(e => kata(e.n + e.sub).includes(q)).map(e => e.n), ...Object.keys(ownMoves()).filter(n => kata(n).includes(q))])].slice(0, 8) : [], me = ntFx.find.trim(); o.innerHTML = xs.map(n => `<button class="chip" type="button" data-nt="fn:${esc(n)}">${esc(n)}</button>`).join("") + (me && !xs.includes(me) ? `<button class="chip tool" type="button" data-nt="fn:${esc(me)}">「${esc(me)}」のまま使う</button>` : ""); }
const ntHold = () => { if ($("ntFw")) { ntFx.w = $("ntFw").value; ntFx.r = $("ntFr").value; ntFx.q = $("ntFq").value; } };
function ntPut() {
  ntHold(); const f=ntFx;
  if(!f.many){
    for(const k of ['w','r','q'])f[k]=String(f[k]??'').normalize('NFKC').trim();
    if((f.w&&!/^\d{1,3}(\.\d{1,2})?$/.test(f.w))||(f.r&&(!/^\d{1,3}$/.test(f.r)||+f.r<1))||(f.q&&(!/^\d{1,2}$/.test(f.q)||!within(+f.q,1,20)))){
     $('ntFout').textContent='重量は999.99kgまで、回数は1〜999、セット数は1〜20で確認してください。';return
    }
  }
  const w = nf(f.w), r = Math.round(nf(f.r)), q = Math.min(20, Math.max(1, Math.round(nf(f.q)) || 1)), s = f.many || (r > 0 ? Array.from({ length: q }, () => [w, r]) : []); if (!s.length && (w || f.k)) { $("ntFout").textContent = "回数を入れてください。"; return; } if (!f.n && !s.length) { $("ntFout").textContent = "種目の名前か、回数を入れてください。"; return; }
  const st = ntOf(f.i); ntTeach(st, f, s, f.many ? "" : q); ntP.fix[f.i] = { c: st.length, n: f.n, k: f.k, s }; ntClose(f.i);
}
function ntClose(i) {
 // Removing a heading must not silently assign the remaining sets to the previous lift.
 const oldName=ntRow[i]?.n;
 if(oldName&&(!ntP.fix[i]||ntP.fix[i].skip)){
   for(let j=i+1;j<ntMany();j++){
     const r=ntRow[j];if(!r||r.skip)continue;
     if(r.n||r.bad||r.soft&&!r.ok)break;
     if(!r.s.length)continue;
     ntP.fix[j]={c:ntOf(j).length,n:oldName,k:r.k||'',s:r.s};ntRead(j);break;
   }
 }
 closeSheet(); if (sheet.open) sheet.close(); ntRead(i); for (let j = 0; j < ntMany(); j++) if (j !== i && ntRow[j] && !ntRow[j].ok) ntRead(j); ntDone(); }
// 直した答えに合わせて字を切り分け、その形を覚える
function ntTeach(st, f, s, q) {
  const G = inkSpans(st, NTINK); if (!G.n) return; inkFit(G); const num = s.length && q ? (([w, r]) => { const a = q > 1 ? `×${q}` : ""; return w ? [`${w}×${r}${a}`, `${w}kg×${r}${a}`, `${w}kg${r}回${a}`, `${w}×${r}回${a}`, `${w}kg×${r}回${a}`] : [`${r}回${a}`, `${r}${a}`]; })(s[0]) : [""], nm = f.n ? [...ntWords.filter(x => x[1] === f.n).map(x => x[0])] : f.k ? ntWords.filter(x => x[1] === "=" + f.k).map(x => x[0]).concat("") : [""]; let best = null;
  for (const a of nm.length ? nm : []) for (const b of num) { const t = a + b; if (!t) continue; const r = inkWord(G, t); if (r && r.D[G.n] < 1e9 && (!best || r.D[G.n] < best.v)) best = { v: r.D[G.n], r, t }; }
  if (best && best.v / G.pre[G.n] < .62) { const p = inkPath(best.r, G.n); if (p) { ntLearn([...best.t].map((c, k) => [c, G.S.slice(p[k][0], p[k][1]).map(x => x.s)]).filter(x => x[0] !== "." && x[0] !== "ー"), null); return; } }
  if (f.n && !s.length) ntLearn([], [f.n, st]);
}

// ===== 記録に入れる =====
function ntSave() {
  ntNow(); if(ntPad.length)return; const { xs,lost } = ntItems(); if(lost||ntRow.some(r=>r&&!r.skip&&(r.bad||r.soft&&!r.ok))){ntSay("種目のない数字や曖昧な行があります。該当行を押して直してください。");return} if (!xs.length) return;
  const anomaly=nt32Groups().error;
  if(anomaly){ntSay(anomaly);return}
  const all = logs(), old = ntP.id && all.find(l => l.id === ntP.id && l.d===ntD && l.k==="g"), sig = JSON.stringify(xs), now = old && JSON.stringify(old.x.map(e => [e[0], e[1]]));
  if (old && ntP.sig && now !== ntP.sig && ntAsk!==now) { ntAsk = now; ntLabels(); ntSay("この記録は、ほかの画面で直されています。上書きするなら、もう一度押してください。"); return; }
  const id = old ? old.id : newId(), l = cleanLog({ id, d: ntD, k: "g", n: old ? old.n : nameFor(xs.map(e => e[0])).replace(/トレ$/, "の日").replace("自分のメニュー", "手書きのトレ"), x: xs.map(([n, s]) => [n, s, old?.x?.find(x=>x[0]===n)?.[2]||restOf(n)]), m: old ? old.m : "", t: old ? old.t : 0 }); ntAsk = false;
  if (!l || !saveLogs([...all.filter(x => x.id !== id), l])) { ntSay(NOSAVE); return; } ntP.id = id; ntP.sig = sig; ntKeep(); ntLabels(); ntSay(`${dstr(ntD)}の記録に入れました。`); ntSee();
}

// ===== 数字を教える =====
let ntTg = null;
function ntTeachBox() {
  ntTg = { st: [] }; sheet.innerHTML = `<div class="sheet"><header><b>数字を教える</b><button class="x" type="button" data-close="1" aria-label="閉じる">×</button></header><p>マスの中に、左上の小さい数字を、いつもの字で書いてください。</p><canvas id="ntTen" width="1000" height="560" aria-label="0から9を書く所"></canvas><p id="ntTout" role="status"></p><div class="btns"><button class="btn main" type="button" data-nt="ten:1">覚えさせる</button><button class="btn" type="button" data-nt="tenx:1">書き直す</button></div></div>`; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; ntTenDraw();
}
function ntTenDraw() { const c = $("ntTen"); if (!c) return; const x = c.getContext("2d"), s = getComputedStyle(sheet); x.clearRect(0, 0, 1000, 560); x.strokeStyle = s.getPropertyValue("--line"); x.fillStyle = s.getPropertyValue("--sub"); x.font = "700 40px sans-serif"; x.lineWidth = 3; for (let i = 0; i < 10; i++) { const a = i % 5 * 200, b = Math.floor(i / 5) * 280; x.strokeRect(a + 3, b + 3, 194, 274); x.fillText(i, a + 14, b + 46); } x.strokeStyle = s.color; x.lineWidth = 9; x.lineCap = x.lineJoin = "round"; ntTg.st.forEach(p => { x.beginPath(); x.moveTo(...p[0]); p.forEach(q => x.lineTo(...q)); x.stroke(); }); }
const ntTenXY = e => { const r = $("ntTen").getBoundingClientRect(), k = 1000 / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
document.addEventListener("pointerdown", e => { if (!e.target || e.target.id !== "ntTen" || ntTg.on) return; e.preventDefault(); try { e.target.setPointerCapture(e.pointerId); } catch (x) {} ntTg.on = e.pointerId || 1; ntTg.st.push([ntTenXY(e)]); });
document.addEventListener("pointermove", e => { if (!ntTg || !ntTg.on || ntTg.on !== (e.pointerId || 1) || !$("ntTen")) return; const s = ntTg.st[ntTg.st.length - 1], p = ntTenXY(e), l = s[s.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 5) { s.push(p); ntTenDraw(); } });
["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, e => { if (ntTg && ntTg.on === (e.pointerId || 1)) ntTg.on = 0; }));
function ntTenPut() {
  const by = Array.from({ length: 10 }, () => []); ntTg.st.forEach(s => { const x = s.reduce((a, p) => a + p[0], 0) / s.length, y = s.reduce((a, p) => a + p[1], 0) / s.length; if (s.length > 1) by[Math.min(4, Math.max(0, Math.floor(x / 200))) + (y > 280 ? 5 : 0)].push(s); }); const no = by.map((s, i) => s.length ? "" : i).filter(x => x !== "");
  if (no.length) { $("ntTout").textContent = `まだ書いていない数字があります：${no.join("、")}`; return; } ntLearn(by.map((s, i) => [String(i), s]), null); sheet.close(); ntAll(); ntDraw(); ntSay("数字の形を覚えました。");
}

// ===== ボタン =====
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-nt]"); if (!b) return; const [k, ...a] = b.dataset.nt.split(":"), v = a.join(":");
  if (k === "wide"||k==="ref") ntWide(k==="ref");
  else if (k === "go") { if (v) { ntNow(); if(!ntPad.length)ntOpen(+v); } }
  else if (k === "undo") ntUndo();
  else if (k === "clear") { clearTimeout(ntWait); ntPad = []; ntLines = []; ntPaint(); ntStrip(); }
  else if (k === "take") ntCommit(+v);
  else if (k === "hand") { clearTimeout(ntWait); const i = ntCommit(); if (i >= 0) ntFix(i); }
  else if (k === "name") ntAdd({ n: v, k: "", s: [] });
  else if (k === "other") { ntNow(); const i = ntMany(); if (i < NTMAX) { ntRow[i] = { n: "", k: "", s: [], cand: [], ok: 1 }; ntFix(i); if (ntFx) $("ntFind").focus(); } }
  else if (k === "same") {
    if(ntS||ntPad.length||nt37Unclear())return ntSay('書きかけの行を先に確認してください。');
    const item=nt37Pool(ntCur()).at(-1);
    if(item&&item.k!=='d'&&!nt37Rapid('same:'+ntCur()))ntAdd({n:'',k:item.k,s:[[item.w,item.x]]});
  }
  else if (k === "save") ntSave();
  else if (k === "fix") { ntNow(); ntFix(+v); }
  else if (k === "fn") { ntHold(); ntFx.n = v; ntFx.find = ""; if (v && !ntFx.cand.includes(v)) ntFx.cand.unshift(v); ntFixDraw(); }
  else if (k === "fk") { ntHold(); ntFx.k = v; ntFixDraw(); }
  else if (k === "one") { ntFx.many = null; ntFixDraw(); }
  else if (k === "put") ntPut();
  else if (k === "skip") { const i = ntFx.i; if (!ntOf(i).length) delete ntP.fix[i]; else ntP.fix[i] = { c: ntOf(i).length, n: "", k: "", s: [], skip: 1 }; ntClose(i); }
  else if (k === "wipe") { const i = ntFx.i; ntP.st = ntP.st.filter(s => ntRowOf(s) !== i); delete ntP.fix[i]; ntClose(i); }
  else if (k === "teach") ntTeachBox();
  else if (k === "ten") ntTenPut();
  else if (k === "tenx") { ntTg = { st: [] }; ntTenDraw(); }
  else if (k === "forget") { if (b.dataset.sure) { keep(NTK, { c: [], w: [] }); ntReady(); ntAll(); ntDraw(); ntSay("覚えた字を消しました。"); } else { b.dataset.sure = 1; b.textContent = "もう一度押すと、覚えた字を消します"; } }
});
document.addEventListener("input", e => { if (e.target.id === "ntFind" && ntFx) { ntFx.find = e.target.value; ntHits(); } });
document.addEventListener("change", e => { if (e.target.id !== "ntDay") return; const d = dayOf(e.target.value); if (within(d, 18000, today())) { ntNow(); if(!ntPad.length)ntOpen(d);else e.target.value=isoOf(ntD); } else e.target.value = isoOf(ntD); });

// ===== 重量・回数の拡大入力。確定前の候補はページや履歴に送らない =====
let nt37Tap={};
function nt37Rapid(k){
 const now=performance.now(),near=nt37Tap.d===ntD&&nt37Tap.k===k&&now-nt37Tap.t<330;
 if(!near)nt37Tap={d:ntD,k,t:now};
 return near;
}
function ntWide(startRef=false){
 if(!ntP||location.hash!=="#note"||$("n30"))return;
 if(ntPad.length||ntS){ntSay("書きかけの行を先に確定するか、書き直してください。");return}
 const date=ntD,page=ntP,modal=document.createElement("dialog");
 modal.id="n30";modal.setAttribute("aria-label","数字を大きく手書き");
 const names=nt31Names();
 const b=(id,t)=>'<button type="button" id="n30'+id+'">'+t+'</button>';
 modal.innerHTML=`<style>
 #n30{margin:auto;padding:0;width:min(100vw,680px);max-width:none;border:none;border-radius:20px;max-height:100dvh;overflow:auto;background:#f6faf9;color:#173c3d;overscroll-behavior:contain;box-shadow:0 10px 50px #0b263550;color-scheme:light}
 #n30::backdrop{background:#0b2026bb}
 #n30>section{padding:16px;padding-bottom:calc(16px + env(safe-area-inset-bottom));font:15px/1.5 system-ui}
 #n30 :is(input,button,select){font:600 15px system-ui;background:white;color:#153d3d;border:1px solid #c2d9d7;border-radius:12px;min-height:44px;padding:6px 10px;min-width:0;max-width:100%;box-sizing:border-box}
 #n30 button{cursor:pointer;touch-action:manipulation}
 #n30 :is(button[aria-pressed=true],#n30Add,#n30Next){background:#105452;color:white;border-color:#105452}
 #n30 button:disabled{opacity:.50;cursor:auto}
 #n30 input{font-size:16px;width:100%}
 #n30 .n30line{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0}
 #n30 .n30grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}
 #n30 .n30grid button{font-size:17px}
 #n30 #n30Canvas{display:block;width:100%;height:clamp(166px,28dvh,320px);background:white;touch-action:none;user-select:none;-webkit-user-select:none;box-sizing:border-box;outline:2px solid #398b87;border-radius:12px}
 #n30 #n30Canvas.big{height:clamp(255px,48dvh,480px)}
 #n30 small{color:#325c5e;font-size:13px}
 #n30 .n30roll{display:flex;overflow-x:auto;gap:6px;margin:6px 0}
 #n30 .n30roll button{flex:none;font-size:13px}
 #n30Choices button{flex:1}
 #n30Status{font-size:14px;overflow-wrap:anywhere}
 #n30Name{flex:1}
 #n30 strong{font-size:17px}
 #n30 #n30Lock{width:19px;min-height:19px;height:19px;accent-color:#105452}
 #n30 #n30Flow[hidden],#n30 #n30Sets[hidden]{display:none}
 #n30 #n30Flow,#n30 #n30Sets{margin:4px 0}
 #n30 #n30Sets button,#ntBox .n31group .n31roll button{font-size:13px;padding:5px 7px}
 #n30 #n30Sets[hidden]{display:none}
 #n30 .n31actions{position:sticky;bottom:0;z-index:2;padding:5px 0 max(5px,env(safe-area-inset-bottom));background:#f6faf9}
 #n30 .n31actions .n30line button{font-size:12px;padding:5px 7px}
 #n30 .n31actions .n30line button:last-child{flex:1}
 @media(max-height:590px){#n30 .n31actions{position:static}}
 #n30 #n30Save{background:#105452;color:white}
 #n30 .n30line button{font-size:13px;padding:6px 8px}
 #n30 .n30line label{display:flex;align-items:center;gap:4px}
 #n30 #n30Canvas:not(.big){height:clamp(136px,20dvh,238px)}
 #n30 .n30line,#n30 .n30grid{margin:5px 0}
 #n30 small:empty{display:none}
 #n30[open]{display:flex;flex-direction:column;overflow:hidden}
 #n30>section{overflow-y:auto;overscroll-behavior:contain;min-height:0;flex:1 1 auto;padding-bottom:12px}
 #n30 .n31actions{position:static;flex:none;padding:6px 14px max(6px,env(safe-area-inset-bottom));border-top:1px solid #c7ddd8;background:#fff}
 #n30 .n31actions .n30grid,#n30 .n31actions .n30line{margin:4px 0}
 #n30.n37Focus :is(.n37Quiet,#n30Selected,#n30Sets,#n30Tune35,#n30NamesQuick,#n30Flow,#n37Taps){display:none}
 #n30.n37Focus #n30Canvas:not(.big){height:clamp(125px,min(27dvh,100dvh - 530px),285px)}
 #n30 #n37Single{font-size:12px;padding:5px;background:#ddf6a5;color:#0e423d}
 #n30 #n37Single[hidden]{display:none}
 #n30 #n37Report.n37Warn{color:#963510}
 #n30 #n30Prompt{font-size:14px}
 @media(max-width:360px){
  #n30 .n31actions{padding-inline:9px}
  #n30 .n30line strong{font-size:14px}
  #n30 .n30line #n37Focus{font-size:12px}
  #n30 #n30Prompt{font-size:12px}
  #n30 #n30Prompt+button{padding-inline:4px}
 }
 @media(max-height:500px){#n30[open]{display:block;overflow:auto}#n30>section{overflow:visible}}
 @media(max-width:540px){#n30{border-radius:0;height:100dvh}#n30>section{padding-top:calc(8px + env(safe-area-inset-top))}}
 </style>
 <section>
 <div class="n30line"><strong>連続セット</strong><button type="button" id="n37Focus" aria-pressed="false">手書き集中</button><small>${dstr(date)}</small>${b('Exit','閉じる')}</div>
 <div id="n37Draft" hidden><span id="n37Memo"></span><button type="button" id="n37Forget">下書きだけ消す</button></div>
 <div class="n30line n37Quiet"><label for="n30Name">種目</label><input id="n30Name" list="n30Names" placeholder="検索・直接入力" maxlength="60" autocomplete="off"><datalist id="n30Names">${names.map(n=>'<option value="'+esc(n)+'"></option>').join('')}</datalist></div>
 <div id="n30NamesQuick" class="n30roll">${names.slice(0,12).map((n,i)=>'<button type="button" data-n30pick="'+i+'">'+esc(n)+'</button>').join('')}</div>
 <div id="n37Ribbon" hidden><b id="n37Into"></b><span id="n37From"></span>
 <div><button type="button" id="n37Recall">実績一覧</button><button type="button" id="n37Suggest"></button></div></div>
 <small id="n30Selected"></small><div class="n31roll" id="n30Sets"></div>
 <div class="n30grid">${b("Weight","重量")}${b("Reps","回数")}</div>
 <div class="n30line n37Quiet"><label><input type="checkbox" id="n30Lock" checked>重量固定</label>${b("Change","重量変更")}${b("NameNext","次の種目")}</div>
 <div id="n37Taps"><button type="button" id="n37Warm">アップにする</button><button type="button" id="n37Less">−1回</button><button type="button" id="n37More">+1回</button></div>
 <div id="n30Flow"></div><div id="n30Tune35" hidden></div>
 <div class="n30line"><b id="n30Prompt"></b><button type="button" id="n37Single" hidden></button>${b('Zoom','拡大')}</div>
 <canvas id="n30Canvas" aria-label="手書き数字欄"></canvas>
 <div class="n30line" id="n30Choices" aria-live="polite"></div>
 <div id="n30Correct35" hidden></div>
 <div class="n30line">${b('Undo','1画戻す')}${b('Clear','消す')}${b('Body','自重')}${b('Next','回数へ')}</div>
 <div class="n30line"><label for="n30Typed" id="n30Edit"></label><input id="n30Typed" maxlength="6" inputmode="decimal" autocomplete="off" style="flex:1"><select id="n30Count" aria-label="セット数">${Array.from({length:20},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'セット</option>').join('')}</select></div>
 <div id="n30Status" role="status"></div>
 <small id="n37Return"></small>
 <small class="n37Quiet">「ノートに追加」した後「記録に入れる」で履歴に反映。回数ボタンは1タップで1セット追加します。</small>
 </section>
 <div class="n31actions"><div id="n37Report" role="status"></div><div class="n30grid">${b('Repeat','直前を使う')}${b('Add','ノートに追加')}</div>
 <div class="n30line">${b('Back','追加を戻す')}${b('Mine','マイセット')}${b('Save','記録に入れる')}</div></div>
`;
 document.body.append(modal);modal.showModal();
 const get=id=>modal.querySelector('#n30'+id),canvas=get("Canvas"),ctx=canvas.getContext("2d"),typed=get("Typed"),name=get("Name");
 const blank=()=>({st:[],opts:[],text:""});
 let fields=[blank(),blank()],at=0,stroke=null,penTime=-Infinity,ratio=1,writing=false;
 name.value=ntCur();
 const current=()=>fields[at];
 const cleanName=()=>{const n=name.value.trim();return Object.hasOwn(NTSHORT,n)?NTSHORT[n]:n};
 const valid=(n,i)=>i===0?/^(?:0|[1-9]\d{0,2})(?:\.\d{1,2})?$/.test(n)&&Number(n)<=600:/^[1-9]\d{0,2}$/.test(n);
 const last=()=>{const x=nt37Pool(cleanName()).at(-1);return x&&x.k!=='d'?[x.w,x.x]:null};
 const unit=()=>cleanName()?unitOf(cleanName()):"回";
 function paint(){
   const W=canvas.width,H=canvas.height;
   ctx.clearRect(0,0,W,H);ctx.strokeStyle="#d1e5e4";ctx.lineWidth=ratio;ctx.setLineDash([7*ratio,5*ratio]);ctx.beginPath();
   for(let i=1;i<3;i++){ctx.moveTo(i*W/3,H*.05);ctx.lineTo(i*W/3,H*.95)}
   ctx.moveTo(W*.04,H*.83);ctx.lineTo(W*.96,H*.83);ctx.stroke();ctx.setLineDash([]);
   ctx.strokeStyle=ctx.fillStyle="#0e4849";ctx.lineWidth=4*ratio;ctx.lineCap=ctx.lineJoin="round";
   for(const s of current().st){
     ctx.beginPath();
     for(const [x,y] of s)ctx.lineTo(x*W,y*H);
     if(s.length===1){ctx.arc(s[0][0]*W,s[0][1]*H,2.8*ratio,0,7);ctx.fill()}else ctx.stroke();
   }
 }
 function size(){
   ratio=Math.min(devicePixelRatio||1,3);
   canvas.width=Math.round(canvas.clientWidth*ratio);canvas.height=Math.round(canvas.clientHeight*ratio);paint();
 }
 const obs=new ResizeObserver(size);obs.observe(canvas);
 function refresh(){
   const f=current(),n=cleanName(),w=fields[0].text,r=fields[1].text;
   get("Weight").textContent='重量　'+(w||'—')+' kg';get("Reps").textContent='回数　'+(r||'—')+' '+unit();
   get("Weight").setAttribute("aria-pressed",String(!at));get("Reps").setAttribute("aria-pressed",String(!!at));
   get("Prompt").textContent=at?'② '+(unit()==='回'?'回数':unit())+'だけを書く':'① 重量だけを書く';
   get("Next").textContent=at?"重量へ":"回数へ";
   get("Body").hidden=!!at;get("Undo").disabled=!f.st.length;get("Clear").disabled=!f.st.length&&!f.text;
   get("Choices").innerHTML=f.opts.length?f.opts.map((x,i)=>'<button type="button" data-n30value="'+i+'" aria-pressed="'+(x===f.text)+'">'+x+'</button>').join(''):'<small>'+(f.st.length?'候補なし。書き直すか、下の数字欄で入力。':'数字は横に並べます。× は不要です。')+'</small>';
   const correct=get('Correct35');
   correct.hidden=!f.text||!f.st.length||!/^\d+(\.\d+)?$/.test(f.text);
   if(!correct.hidden){
    correct.innerHTML='<small>違う桁だけタップ</small>'+[...f.text].map((n,i)=>n==='.'?'<b>・</b>':'<button type="button" data-digit35="'+i+'" aria-label="'+(i+1)+'文字目 '+n+'を直す">'+n+'</button>').join('');
   }
   get("Edit").textContent=at?'回数を入力':'重量を入力';
   if(document.activeElement!==typed)typed.value=f.text;
   typed.inputMode=at?'numeric':'decimal';
   get("Repeat").disabled=!last();
   const ready=!!n&&valid(w,0)&&valid(r,1)&&!stroke;
   get("Add").disabled=!ready||writing;
   get("Status").textContent=!n?'種目を選んでください。':!valid(w,0)?'重量を0〜600kgで入力（小数2桁まで）。':!valid(r,1)?'回数を1〜999の整数で入力。':n+'　'+w+'kg × '+r+unit()+' × '+get('Count').value+'セット';
   drawFlow();
 }
 function focus(i){
   if(stroke)return;
   typed.blur();at=i;refresh();paint();
 }
 function read(){
   const f=current();
   const st=f.st.map(s=>s.map(([x,y])=>[x*canvas.clientWidth,y*canvas.clientHeight]));
   f.opts=inkNumberOptions(st,!at);f.text=f.opts[0]||'';
   refresh();paint();
 }
 const point=e=>{
   const r=canvas.getBoundingClientRect(),u=x=>Math.max(0,Math.min(1,x));
   return [u((e.clientX-r.left)/r.width),u((e.clientY-r.top)/r.height)];
 };
 canvas.onpointerdown=e=>{
   if(e.button>0||stroke||writing||current().st.length>=18)return;
   if(e.pointerType==='pen')penTime=performance.now();
   if(e.pointerType==='touch'&&performance.now()-penTime<2000)return;
   e.preventDefault();typed.blur();
   canvas.setPointerCapture(e.pointerId);
   penStash={text:current().text,opts:current().opts};stroke={id:e.pointerId,line:[point(e)]};current().st.push(stroke.line);get('Add').disabled=true;get('Save').disabled=true;paint();
 };
 canvas.onpointermove=e=>{
   if(stroke?.id!==e.pointerId)return;
   const line=stroke.line,[x,y]=point(e),[a,b]=line.at(-1);
   if(line.length<750&&Math.hypot(x-a,y-b)>.0015){line.push([x,y]);paint()}
 };
 canvas.onpointerup=e=>{if(e.pointerId===stroke?.id){canvas.onpointermove(e);stroke=null;read()}};
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===stroke?.id){stroke=null;current().st.pop();Object.assign(current(),penStash);paint();refresh()}};
 typed.oninput=()=>{current().text=typed.value.normalize("NFKC").trim();refresh()};
 let currentName=name.value;
 name.oninput=()=>{if(currentName!==name.value){
   if(currentName.trim()&&anyUnsaved()&&!confirm("未追加の数字を消して種目を変えますか？")){name.value=currentName;return}
   if(currentName.trim()||held){fields=[blank(),blank()];held='';at=0;paint()}
   currentName=name.value;warm=false;staged='';restored=false;get('Count').value='1';
  }refresh()};get("Count").onchange=refresh;
 modal.onclick=e=>{
   const k=e.target.dataset;
   if(stroke||!k)return;
   if(k.n30pick!=null){const n=names[+k.n30pick];if(n!==name.value&&(!anyUnsaved()||confirm("未追加の数字をリセットして種目を変えますか？")))setName(n)}
   if(k.n30value!=null){current().text=current().opts[+k.n30value];refresh()}
 };
 get('Correct35').onclick=e=>{
   const b=e.target.closest('[data-digit35],[data-change35]');if(!b||stroke)return;
   if(b.dataset.digit35!==undefined){
    const k=+b.dataset.digit35;
    const swap=n=>current().text.slice(0,k)+n+current().text.slice(k+1);
    get('Correct35').innerHTML='<small>'+(k+1)+'文字目を変更</small><div>'+[0,1,2,3,4,5,6,7,8,9,''].map(n=>'<button type="button" data-change35="'+swap(n)+'"'+(valid(swap(n),at)?'':' disabled')+'>'+(n===''?'削除':n)+'</button>').join('')+'<button type="button" data-change35="">戻る</button></div>';
   }else{
    const val=b.dataset.change35;if(val&&valid(val,at))current().text=val;
    refresh();
   }
 };
 get("Weight").onclick=()=>focus(0);get("Reps").onclick=()=>focus(1);get("Next").onclick=()=>focus(1-at);
 get("Undo").onclick=()=>{if(!stroke){current().st.pop();read()}};
 get("Clear").onclick=()=>{if(!stroke){fields[at]=blank();focus(at)}};
 get("Body").onclick=()=>{if(!stroke){fields[0]={...blank(),text:"0"};focus(1)}};
 get("Zoom").onclick=e=>{e.target.textContent=canvas.classList.toggle("big")?"縮小":"拡大";get("Prompt").scrollIntoView({block:'start'})};
 get("Repeat").onclick=()=>{const a=nt37Pool(cleanName()).at(-1);if(a&&a.k!=='d')use37([a.w,a.x,a.k],false,'この日の直前')};
 const lock=get('Lock'),bar=get('Flow'),roll=get('Sets');
 const anyUnsaved=()=>get('Count').value!=='1'||fields[1].text||fields[1].st.length||fields[0].st.length||fields[0].text!==held;
 let held='',undoEntry=null;const undoStack=[];
 // 日付・種目を固定した参照。履歴から直接ノートに書かず、まず数字欄へ戻す。
 const $37=id=>modal.querySelector('#n37'+id);
 const archive=logs(),historyCache=new Map();
 let warm=false,cachedDraft='',volatile=false,staged='',preview=null,restored=false,penStash=null,suspect=false;
 function focus37(v){
  if(stroke)return;
  modal.classList.toggle('n37Focus',v);
  $37('Focus').setAttribute('aria-pressed',String(v));
  $37('Focus').textContent=v?'一覧に戻る':'手書き集中';
  modal.querySelector('section').scrollTop=0;
 }
 $37('Focus').onclick=()=>focus37(!modal.classList.contains('n37Focus'));
 const pastOf=n=>{
   if(!n)return [];
   if(!historyCache.has(n))historyCache.set(n,nt37Past(n,archive));
   return historyCache.get(n);
 };
 const status37=t=>get('Status').textContent=t;
 const writable=()=>modal.open&&!writing&&!stroke&&date===ntD&&page===ntP&&location.hash==='#note';
 function cache37(){
  if(!writable())return;
  const pending=anyUnsaved(),storeKey=nt37DraftKey(date);
  const record=pending?JSON.stringify({day:date,name:name.value,count:+get('Count').value,fields,at,held,warm,lock:lock.checked}):'';
  if(record!==cachedDraft){
   try{
    if(record)sessionStorage.setItem(storeKey,record);else sessionStorage.removeItem(storeKey);
    cachedDraft=record;volatile=false;
   }catch{volatile=true}
  }
  const box=$37('Draft');
  box.hidden=!pending||(!restored&&!volatile);
  $37('Memo').textContent=volatile?'このタブに下書きを残せません。閉じる前にノートへ追加してください。':'この日の下書きを再開しました。まだノートには入っていません。';
  $37('Return').textContent=volatile?'':pending?'未追加の数字は、このタブでだけ一時保存します。':'';
 }
 function restore37(it){
  currentName=name.value=it.name;warm=it.warm===true;lock.checked=it.lock!==false;
  get('Count').value=it.count;held=valid(it.held,0)?it.held:'';
  fields=it.fields.map((f,i)=>({st:f.st,text:f.text,opts:Array.isArray(f.opts)?f.opts.filter(n=>typeof n==='string'&&valid(n,i)).slice(0,3):[]}));
  at=it.at;restored=true;
 }
 function display37(n,here){
  const past=pastOf(n)[0],opt=nt37Match(past,here,warm),ordinal=here.filter(s=>s.k!=='d'&&(s.k==='u')===warm).length+1;
  const row=$37('Ribbon'),suggest=$37('Suggest');
  row.hidden=!n;
  const title=(warm?'アップ':'本番')+' '+ordinal;
  $37('Focus').disabled=!n;
  const one=$37('Single');
  one.hidden=!nt37Can(opt);
  if(!one.hidden){
   one.textContent='前回 '+opt[at]+(at?unit():'kg');
   one.onclick=()=>{
    if(!writable())return;
    const active=current();
    if((active.st.length||active.text&&(at||active.text!==held))&&!confirm((at?(unit()==='回'?'回数':'時間'):'重量')+'の欄だけを前回の数字に戻しますか？'))return;
    fields[at]={...blank(),text:String(opt[at])};staged=dstr(past.d)+' から'+(at?'回数・時間':'重量')+'だけ入力。未追加';focus(at);
   };
  }
  $37('Into').textContent=n+'　次は'+title;
  $37('From').textContent=staged||(!past?'この日より前の実績はありません':dstr(past.d)+'　'+(opt?(nt37Can(opt)?'同じ順から数字欄に呼出':'特殊セットは実績一覧で確認'):'この順番の実績なし'));
  suggest.hidden=!nt37Can(opt);
  if(!suggest.hidden){
   suggest.textContent='前回 '+nt37Pair(opt,unit())+' を使う';
   suggest.onclick=()=>use37(opt,false,dstr(past.d)+' '+title);
  }
  const btn=$37('Warm');btn.disabled=!n;
  btn.setAttribute('aria-pressed',String(warm));btn.textContent=warm?'アップ中':'アップにする';
  for(const [id,delta] of [['Less',-1],['More',1]]){
   const u=unit(),v=fields[1].text;
   $37(id).textContent=(delta<0?'−1':'+1')+u;
   $37(id).disabled=!n||!valid(v,1)||!valid(String(+v+delta),1);
  }
  const unitCount=+get('Count').value;
  $37('Report').textContent=n&&valid(fields[0].text,0)&&valid(fields[1].text,1)?
   n+'　'+title+(unitCount>1?'〜'+(ordinal+unitCount-1):'')+' に '+nt37Pair([+fields[0].text,+fields[1].text],unit())+' を追加':'';
  if(!warm&&opt&&unitCount===1&&nt37Can(opt)&&+fields[0].text===opt[0]&&$37('Report').textContent){
   const diff=+fields[1].text-opt[1];
   $37('Report').textContent+=diff?'（前回比 '+(diff>0?'+':'')+diff+unit()+'）':'（前回と同じ）';
  }
  suspect=!!(nt37Can(opt)&&fields.some((f,i)=>{
    if(!f.st.length||!valid(f.text,i)||!opt[i]||!+f.text)return false;
    const ratio=Math.max(opt[i],+f.text)/Math.min(opt[i],+f.text);
    return Math.abs(ratio-10)<.0001||Math.abs(ratio-100)<.0001;
  }));
  $37('Report').classList.toggle('n37Warn',suspect);
  if(suspect)$37('Report').textContent='前回と桁が違います。数字を確認　'+$37('Report').textContent;
  cache37();
 }
 function use37(s,weightOnly,from){
  if(!writable()||!nt37Can(s))return;
  const w=fields[0],dirtyW=w.st.length||w.text!==held;
  if((weightOnly?dirtyW:anyUnsaved())&&!confirm(weightOnly?'書きかけの重量だけを置き換えますか？ 回数は残ります。':'数字とセット数を選んだ1セットに置き換えますか？'))return;
  fields[0]={...blank(),text:String(s[0])};
  if(!weightOnly){fields[1]={...blank(),text:String(s[1])};get('Count').value='1';warm=s[2]==='u'}
  staged=from+' から'+(weightOnly?'重量のみ':'1セット')+'を入力。未追加';
  preview?.close();restored=false;focus(1);
  status37(staged);get('Weight').scrollIntoView({block:'center'});
 }
 function open37(){
  const n=cleanName();
  if(!writable()||!n||preview?.open)return;
  const here=nt37Pool(n),past=pastOf(n),u=unit();
  const entries=past.map((p,i)=>({...p,label:(i?'':'前回　')+isoOf(p.d)+'　'+p.title+'（'+p.sets.length+'）'}));
  if(here.length)entries.push({day:true,label:'この日のノート　'+here.length+'件',sets:here.map(s=>[s.w,s.x,s.k||undefined])});
  const w=document.createElement('dialog');preview=w;w.id='n37Sheet';w.setAttribute('aria-label','同じ種目の実績を参照');
  w.innerHTML=`<form method="dialog"><header><div><small>数字欄に呼び出す</small><h3>${esc(n)}</h3></div><button id="n37Close">戻る</button></header>
   ${entries.length?'<select id="n37PickDay" aria-label="参照する実績">'+entries.map((p,i)=>'<option value="'+i+'">'+esc(p.label)+'</option>').join('')+'</select><div id="n37Compare"></div><div id="n37Switches"><button type="button" aria-pressed="true" id="n37Both">重量と'+esc(u==='回'?'回数':u)+'</button><button type="button" aria-pressed="false" id="n37WeightOnly">重量だけ</button></div><div id="n37List"></div><small>補助・ドロップ付きは参照のみ。追加する前に数字と種別を確認してください。</small>':'<div id="n37Empty">同名の実績はまだありません。ノートに追加するとこの日のセットも選べます。</div>'}
   <small>${esc(isoOf(date))} より前の直近8件と、この日の入力を表示。選んだだけではノートもトレ履歴も変わりません。</small></form>`;
  document.body.append(w);w.showModal();
  const close=()=>{w.remove();if(preview===w)preview=null};
  w.onclose=close;w.oncancel=e=>{e.preventDefault();w.close()};
  if(!entries.length)return;
  const grab=id=>w.querySelector('#n37'+id),sel=grab('PickDay');
  let only=false;
  const render=()=>{
   const p=entries[+sel.value],regular=p.sets.filter(s=>s[2]!=='u'&&s[2]!=='d'),done=here.filter(s=>!s.k||s.k===''),warmups=here.filter(s=>s.k==='u').length;
   const same=warm?warmups:done.length;
   let a=0,b=0;
   const summary=regular.reduce((t,s)=>t+s[1],0),hereCount=done.reduce((t,s)=>t+s.x,0);
   grab('Compare').innerHTML='<b>本番 '+regular.length+'セット ・ 計 '+summary+esc(u)+'</b><small>'+(p.day?'アップ・ドロップの追加分を除く':'この日　'+done.length+'セット ・ 計 '+hereCount+esc(u)+'　次は'+(warm?'アップ ':'本番 ')+(same+1))+'</small>';
   grab('List').innerHTML=p.sets.map((s,i)=>{
    const isWarm=s[2]==='u',isDrop=s[2]==='d',pos=isWarm?++a:isDrop?0:++b;
    const match=(!p.day&&!isDrop&&isWarm===warm&&pos===same+1),label=isDrop?'ドロップ':(isWarm?'アップ ':'本番 ')+pos;
    const pair=nt37Pair(s,u),info=Array.isArray(s[2])?' ・ '+setText([s],n):'';
    return '<section class="'+(match?'n37Same':'')+'"><div><small>'+label+(match?'　次と同じ順':'')+'</small><b>'+esc(pair)+'</b>'+(info?'<small>'+esc(nt37Type(s)+info)+'</small>':'')+'</div>'+(nt37Can(s)?'<button type="button" aria-label="'+esc(label+'の'+pair+(only?'から重量のみ':'')+'を入力')+'" data-fill37="'+i+'">'+(only?'重量のみ':'入力欄へ')+'</button>':'<small>参照のみ</small>')+'</section>';
   }).join('');
   grab('Both').setAttribute('aria-pressed',String(!only));grab('WeightOnly').setAttribute('aria-pressed',String(only));
  };
  grab('Both').onclick=()=>{only=false;render()};grab('WeightOnly').onclick=()=>{only=true;render()};
  sel.onchange=render;render();
  grab('List').onclick=e=>{
    const btn=e.target.closest('[data-fill37]');if(!btn||cleanName()!==n)return;
    const p=entries[+sel.value];
    use37(p.sets[+btn.dataset.fill37],only,(p.day?'この日':dstr(p.d))+' '+(+btn.dataset.fill37+1)+'件目');
  };
 }
 $37('Recall').onclick=open37;
 $37('Forget').onclick=()=>{
  if(!writable()||!confirm('未追加の下書きだけを消しますか？ ノートと履歴は残ります。'))return;
  restored=false;focus37(false);setName(ntCur());
 };
 $37('Warm').onclick=()=>{if(writable()){warm=!warm;refresh()}};
 for(const [id,delta] of [['Less',-1],['More',1]])$37(id).onclick=()=>{
  if(!writable()||!valid(fields[1].text,1))return;
  const v=String(+fields[1].text+delta);
  if(valid(v,1)){fields[1]={...blank(),text:v};focus(1)}
 };


 function setName(n){
   warm=false;staged='';restored=false;currentName=name.value=n;fields=[blank(),blank()];held='';get('Count').value='1';focus(0);
 }
 function drawFlow(){
   const group=nt31Group().filter(g=>g.name===cleanName());
   const v=group.flatMap(g=>g.sets);
   const last=v.at(-1);
   get('Selected').textContent=v.length?v.length+'セット・押すと編集':'セットを追加するとここに並びます';
   roll.innerHTML=nt31Chips({sets:v,name:cleanName()});roll.hidden=!v.length;roll.scrollLeft=roll.scrollWidth;
   const w=fields[0].text;
   const tune=get('Tune35');
   tune.hidden=!valid(w,0)||!cleanName();
   if(!tune.hidden&&tune.dataset.weight!==w){
    tune.dataset.weight=w;
    tune.innerHTML=[-10,-5,-2.5,2.5,5].map(d=>'<button type="button" aria-label="'+(d>0?'＋':'−')+Math.abs(d)+'kgへ調整" data-w35="'+d+'"'+(+w+d<0||+w+d>600?' disabled':'')+'>'+(d>0?'+':'')+d+'</button>').join('');
   }
   bar.hidden=!cleanName()||!valid(w,0);
   if(!bar.hidden){
     const key=w+'|'+unit();
     if(bar.dataset.result!==key){bar.dataset.result=key;
       bar.innerHTML='<small>'+w+'kg ・ タップで1セット追加</small><div class="n31roll">'+nt31Quick(+w,unit())+'</div>';
     }
   }
   display37(cleanName(),v);
   get('Back').disabled=!undoEntry||ntMany()!==undoEntry.i+1||ntRow[undoEntry.i]!==undoEntry.row;
   get('Save').textContent=anyUnsaved()?'下書きは未反映':$('ntSave').textContent;
   get('Save').disabled=$('ntSave').disabled||!!stroke||writing||!!anyUnsaved();
 }
 function append(rep=null){
   if(writing||stroke||page!==ntP||date!==ntD||location.hash!=="#note")return;
   const n=cleanName(),w=fields[0].text,r=rep===null?fields[1].text:String(rep),q=rep===null?+get('Count').value:1;
   if(n[0]==='='){get('Status').textContent='種目名を指定してください。';return}
   if(!n||!valid(w,0)||!valid(r,1)||!(q>=1&&q<=20))return;
   if(suspect&&!confirm('手書きの数字が前回と1〜2桁違います。'+n+' '+w+'kg × '+r+unit()+'を追加しますか？'))return;
   if(rep!==null&&nt37Rapid(n+':'+w+':'+r)){status37('連続タップを止めました。もう一度押すと追加します。');return}
   if(ntMany()>=NTMAX){get("Status").textContent="このページはいっぱいです。";return}
   const i=ntMany();
   ntAdd({n:ntCur()===n?"":n,s:Array.from({length:q},()=>[+w,+r]),k:warm?"u":""});
   if(ntMany()!==i+1||!ntRow[i]){status37('追加を確認できません。数字を残しています。');return}
   if(undoEntry){undoStack.push(undoEntry);if(undoStack.length>11)undoStack.shift()}
   undoEntry={i,row:ntRow[i],name:n,w,r,warm,q};restored=false;staged='';
   held=lock.checked?w:'';
   fields=[{...blank(),text:held},blank()];get("Count").value="1";focus(held?1:0);
   get("Status").textContent=(warm?'アップを追加　':'追加　')+n+' '+w+'kg × '+r+unit()+' × '+q+'セット';
   ntSaving.then(ok=>{if(!ok&&modal.open)get('Status').textContent='保存に失敗しました。閉じずに端末の空き容量をご確認ください。'});
 }
 typed.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(at)append();else focus(1)}};
 get('Add').onclick=()=>append();
 get('Back').onclick=()=>{
   if(!undoEntry||stroke||ntMany()!==undoEntry.i+1||ntRow[undoEntry.i]!==undoEntry.row)return;
   const prev=undoEntry;
   if(prev.name!==cleanName()&&!confirm('別の種目「'+prev.name+'」の直前の追加を取り消しますか？'))return;
   ntUndo();undoEntry=undoStack.pop()||null;refresh();
   status37(prev.name+' '+prev.w+'kg × '+prev.r+unitOf(prev.name)+' × '+prev.q+'セットの追加を取消。保存済みの履歴は変わりません。');
 };
 get('Save').onclick=()=>{if(anyUnsaved()||stroke)return;ntSave();refresh();get('Status').textContent=$('ntOut').textContent};
 get('NameNext').onclick=()=>{if(!stroke&&(!anyUnsaved()||confirm("未追加の数字をリセットして次の種目に移りますか？"))){setName('');name.focus();name.scrollIntoView({block:'center'})}};
 get('Change').onclick=()=>{if(!stroke){focus(0);typed.focus();typed.select()}};
 get('Mine').onclick=()=>{if(stroke||anyUnsaved()){get('Status').textContent='未追加の数字を追加するか消してください。';return}exit();document.querySelector('#ntBox [data-tools=my]')?.click()};
 get('Tune35').onclick=e=>{
  const shift=e.target.closest('[data-w35]');if(!shift||stroke||writing||!valid(fields[0].text,0))return;
  const n=Math.round((Number(fields[0].text)+Number(shift.dataset.w35))*100)/100;
  if(!valid(String(n),0))return;
  fields[0]={...blank(),text:String(n)};focus(1);
  get('Status').textContent='次の重量　'+n+'kg。回数を入れて追加してください。';
 };
 bar.onclick=e=>{
  const b=e.target.closest('[data-n31q]');if(!b||writing||stroke)return;
  const r=fields[1];
  if((r.st.length||r.text||get('Count').value!=='1')&&!confirm('入力中の回数とセット数を置き換えて、'+b.dataset.n31q+unit()+'を1セットだけ追加しますか？'))return;
  append(+b.dataset.n31q)
 };
 roll.onclick=e=>{const b=e.target.closest('[data-n31chip]');if(b&&!stroke)nt31Edit(...b.dataset.n31chip.split(':').map(Number),refresh)};
 const exit=()=>{if(modal.open)modal.close()};
 const requestClose=()=>{
   if(stroke)return;
   cache37();
   if(!anyUnsaved()||!volatile||confirm("一時保存できません。未追加の数字を破棄して閉じますか？"))exit();
 };
 get("Exit").onclick=requestClose;modal.oncancel=e=>{e.preventDefault();requestClose()};
 window.addEventListener("hashchange",exit);
 modal.onclose=()=>{preview?.close();obs.disconnect();window.removeEventListener("hashchange",exit);modal.remove();if(location.hash==="#note"){nt37Dock();ntSee()}};
 const lastPair=last();
 if(lastPair){held=String(lastPair[0]);fields[0].text=held;at=1}
 const pending=nt37GetDraft(date);
 if(pending)restore37(pending);
 size();refresh();
 if(startRef&&(!pending||cleanName()===ntCur()))open37();
}
