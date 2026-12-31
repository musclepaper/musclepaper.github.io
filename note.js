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
  const m = new Map(), seen = new Map(), put = (w, n) => { w = w.replace(window.choose66?.names.includes(n) ? /[（）・&\s　]/g : /（.*?）|[・&\s　]/g, ""); const k = inkKey(w); if (w && k.length <= 16 && !m.has(k) && [...k].every(c => INKC.has(c))) m.set(k, n); };
  logs().slice(-60).forEach(l => (l.x || []).forEach(e => seen.set(e[0], (seen.get(e[0]) || 0) + 1)));
  Object.entries(NTSHORT).forEach(([a, b]) => put(a, b)); [...seen.keys(), ...Object.keys(ownMoves())].forEach(n => put(n, n)); Object.entries(SAME).forEach(([a, b]) => put(a, b)); LIB.forEach(e => put(e.n, e.n)); LIB.forEach(e => e.sub && e.sub.split("・").forEach(s => put(s, e.n)));
  [...m].forEach(([k, n]) => { const g = [...k].map(c => c >= "ァ" && c <= "ヶ" ? String.fromCharCode(c.charCodeAt(0) - 96) : c).join(""); if (g !== k && k.length <= 8 && !m.has(g) && [...g].every(c => INKC.has(c))) m.set(g, n); });
  ntWords = [...m].map(([k, n]) => [k, n, seen.has(n) ? .1 : 0]);
}

// ===== ページ =====
// 下の大きなマス（ntPad）に1行ずつ書く。読めたら、線を1行の大きさにそろえてページ（ntP.st）へ移す。線のない行（ボタンで入れた分）は fix の c が 0
let ntD = 0, ntP = null, ntRow = [], ntT = 0, ntMsg = "", ntAsk = false, ntList = [], ntPad = [], ntLines = [], ntWait = 0, ntSlow = false;
const ntBlank = () => ({ st: [], fix: {}, id: "", sig: "" }), ntRowOf = s => { const y = s.map(p => p[1]); return Math.max(0, Math.floor((Math.min(...y) + Math.max(...y)) / 2 / NTROW)); };
const ntClean = p => { if (!p || !Array.isArray(p.st)) return ntBlank(); const f = {}; if (p.fix && typeof p.fix === "object") Object.entries(p.fix).forEach(([i, x]) => { if (/^\d{1,3}$/.test(i) && x && typeof x === "object") f[i] = { c: +x.c || 0, n: String(x.n || "").slice(0, 60), k: ["d", "u"].includes(x.k)||window.tech66?.decode(x.k) ? x.k : "", s: (Array.isArray(x.s) ? x.s : []).filter(Array.isArray).map(a => [nf(a[0]), Math.round(nf(a[1]))]).filter(a => a[1] > 0).slice(0, 20), skip: x.skip ? 1 : 0 }; }); return { st: p.st.filter(s => ntLine(s) || Array.isArray(s) && s.length > 60 && s.every(q => Array.isArray(q) && q.every(Number.isFinite))).slice(0, 3000), fix: f, id: /^[a-z0-9]{6,20}$/.test(p.id) ? p.id : "", sig: String(p.sig || "") }; };
const NTMAX = 120, ntMany = () => Math.min(NTMAX, Math.max(-1, ...ntP.st.map(ntRowOf), ...Object.keys(ntP.fix).map(Number)) + 1);
let ntSaving = Promise.resolve(true);
const nt37Unwritten=new Map();
function nt37RetryUI(){
 const box=$('n37Retry');
 if(!box)return;
 box.hidden=!nt37Unwritten.has(ntD);
 window.nt64.refresh();
 box.onclick=async()=>{
  const d=ntD;box.disabled=true;
  const ok=await ntKeep();box.disabled=false;
  if(ntD===d&&ok)ntSay('この日のノートを端末に保存しました。');
 };
}
// One pending line per day. The page and its index are committed together. Never
// promote an interrupted stroke (or an unconfirmed number) into training history.
const ntDraft73=(()=>{
 const rawKey=d=>'mp-pad73:'+d, logKey=d=>'mp-journal73:'+d;
 const memory=new Map(),unsaved=new Map();
 const loadRaw=k=>{try{return localStorage.getItem(k)}catch{return null}};
 const put=(k,prev,data)=>{
  try{
   if(localStorage.getItem(k)!==prev)return false;
   if(data==null)localStorage.removeItem(k);else localStorage.setItem(k,data);
   return true;
  }catch{return false}
 };
 const parse=raw=>{try{return JSON.parse(raw)}catch{return null}};
 const normal=p=>JSON.stringify(ntClean(p));
 // A compact change marker so pen moves never have to serialize the whole page.
 const tag=s=>{
  let x=0,y=1;for(let i=0;i<s.length;i++){x=Math.imul(31,x)+s.charCodeAt(i)|0;y=Math.imul(65599,y)+s.charCodeAt(i)|0}
  return [s.length,x,y].join('.');
 };
 let ctx=null;
 const valid=(x,d)=>x?.d===d&&x.v===1&&Number.isFinite(x.t)&&typeof x.base==='string'&&typeof x.name==='string'&&x.name.length<=60&&(
   x.keys?typeof x.keys.w==='string'&&typeof x.keys.r==='string'&&x.keys.w.length<=1000&&x.keys.r.length<=1000&&typeof x.keys.u==='boolean'&&!x.pad:
   Array.isArray(x.pad)&&x.pad.length>0&&x.pad.length<=151&&x.pad.every(line=>Array.isArray(line)&&line.length>0&&line.length<=1201&&line.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<1e5)))
 );
 function status(){
  const b=$('n73State');
  if(!b||ctx?.d!==ntD)return;
  const error=ctx.warning||ctx.conflict||ctx.problem||(nt37Unwritten.has(ntD)?'ノート未保存・再保存してください':'');
  const text=error||(ctx.queue?(ctx.log?'端末に一時保存中':'ノートを保存中…'):
    ctx.restored?'書きかけを復元しました':ctx.raw?'書きかけを端末に保存済み':
    ntMany()?($('ntSave')?.textContent==='履歴に反映済み'?'ノート・履歴に保存済み':'ノートに自動保存済み ・ 履歴は別に保存'):'この端末に下書きを自動保存');
  if(b.textContent!==text)b.textContent=text;
  b.closest('#n73Status').classList.toggle('warning73',!!error);
 }
 function remember(pad,keys=null){
  if(!ctx||ctx.d!==ntD||!ntP||ctx.conflict)return;
  ctx.restored=false;
  const d=ntD,k=rawKey(d),x=pad?.length||keys?JSON.stringify({v:1,d,t:Date.now(),base:ctx.base,name:ntCur(),pad:pad||null,keys}):null;
  if(x===ctx.raw&&!ctx.warning){status();return true}
  if(put(k,ctx.raw,x)){
   ctx.raw=x;memory.delete(d);ctx.warning='';status();return true;
  }
  memory.set(d,{x,old:ctx.raw});
  ctx.warning=loadRaw(k)!==ctx.raw?'別画面の下書きがあります。上書きしていません':'書きかけを保存できません。画面を閉じずに空き容量を確認';
  status();return false;
 }
 function freeze(){
  if(!ctx||ctx.d!==ntD||!ntP)return;
  clearTimeout(ntSoon.t);clearTimeout(ntWait);
  if(ntS){if(ntS.p.length)ntPad.push(ntS.p);ntS=null;ntLines=[]}
  if(ntPad.length){
   ntSlow=true;ntT=Date.now();remember(ntPad);
   if(location.hash==='#note'&&!document.hidden&&$('ntInk')){ntPaint();ntLook()}
  }
 }
 function begin(d,stored){
  const db=normal(stored),current=nt37Unwritten.get(d),log=loadRaw(logKey(d)),raw=loadRaw(rawKey(d));
  const j=parse(log);
  ctx={d,db,log,raw,queue:0,seq:0,pending:new Set(),conflict:'',warning:'',problem:'',restored:false,origin:null};
  let chosen=stored,redo=false;
  if(log){
   const good=j?.d===d&&j.v===1&&Array.isArray(j.from)&&window.nt64.archiveForStory(j.p)&&j.p.st.every(s=>s.length&&s.length<=1500&&s.every(q=>q.length===2&&q.every(n=>Number.isFinite(n)&&Math.abs(n)<1e5)));
   if(good&&normal(j.p)===db){if(put(logKey(d),log,null))ctx.log=null}
   else if(good&&j.from.includes(tag(db))){chosen=j.p;redo=true}
   else ctx.problem='別の保存内容があります。未保存分は上書きしていません';
  }
  if(current&&!ctx.problem){
   const prior=unsaved.get(d);
   if(prior===db||normal(current)===db){chosen=current;redo=true}
   else ctx.problem='別画面の変更を検出しました。以前の内容は上書きしません';
  }
  if(ctx.problem)ctx.lockLog=true;
  ctx.base=tag(normal(chosen));ctx.redo=redo;
  return ntClean(chosen);
 }
 function links(){
  const links=$('n73Links');if(!links||!ctx||ctx.d!==ntD)return;
  links.replaceChildren();
  const link=(s,f)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.onclick=f;links.append(b)};
  if(ctx.conflict){
   link('中身を確認',()=>{
    const x=ctx.withheld;if(!x||ntS||ntPad.length||nt49?.pending())return;
    if(x.name!==ntCur()||!confirm('この日のノートが変わりました。書きかけの入力だけを現在の種目に戻しますか？ 履歴には追加しません。')){if(x.name!==ntCur())ntSay('「'+(x.name||'種目未選択')+'」の書きかけです。種目を確認してください。');return}
    ctx.conflict='';restore(x);links();
   });
   link('下書きを削除',()=>{if(confirm('この日の未追加の1行だけを削除しますか？')){ctx.conflict='';remember(null);links()}});
  }
  if(window.nt61?.saved?.(ntD))link('罫線の続き',()=>$('n61Open')?.click());
  if(nt37GetDraft(ntD))link('拡大の続き',()=>ntWide());
  let recent=0;
  try{
   for(let i=0;i<localStorage.length;i++){
    const m=/^mp-(pad|journal|wide|rule)73:(\d{5})$/.exec(localStorage.key(i));
    if(!m)continue;
    const d=+m[2];if(d===ntD||d<18000||d>today()||d<=recent)continue;
    if(m[1]==='pad'?!valid(parse(loadRaw(rawKey(d))),d):m[1]==='wide'?!nt37GetDraft(d):m[1]==='rule'?!window.nt61?.saved?.(d):parse(loadRaw(logKey(d)))?.d!==d)continue;
    recent=d;
   }
  }catch{}
  if(recent)link(dstr(recent).split('（')[0]+'の続き ›',()=>go(recent));
  else if(ntD===today()&&!ntMany()&&!ctx.raw&&!links.children.length){
   const last=ntList.filter(d=>d<ntD).at(-1);
   if(last)link(dstr(last).split('（')[0]+'のノート ›',()=>go(last));
  }
 }
 function restore(x){
  if(x.keys)nt49.resume(x.keys);
  else{ntPad=x.pad;ntSlow=true;ntPaint();ntLook()}
  ctx.restored=true;status();
 }
 function mount(){
  if(!ctx||ctx.d!==ntD)return;
  // Other editors (sort, history, ruled sheets) refresh the page only after committing.
  const s=normal(ntP);ctx.base=tag(s);
  if(!ctx.redo&&!ctx.problem&&!ctx.queue&&!nt37Unwritten.has(ntD))ctx.db=s;
  if(ctx.redo){ctx.redo=false;ntKeep()}
  const mem=memory.get(ntD),x=parse(mem&&mem.old===ctx.raw?mem.x:ctx.raw);
  if(mem)ctx.warning='書きかけはこの画面だけに残っています';
  if(x&&valid(x,ntD)&&!ntPad.length&&!nt49.pending()){
   if(x.base===ctx.base&&x.name===ntCur())restore(x);
   else{ctx.conflict='別の内容の下書きあり';ctx.withheld=x}
  }else if(ctx.raw&&!valid(x,ntD)&&!mem)ctx.warning='書きかけを読み込めませんでした';
  links();status();
 }
 function go(d){
  if(!ntP||ntD===d)return;
  freeze();
  if(ctx?.warning||nt37Unwritten.has(ntD)){ntSay('端末への保存が完了していません。再保存してから移動してください。');$('ntDay').value=isoOf(ntD);return}
  ntOpen(d);
 }
 function journal(p){
  const c=ctx,rev=++c.seq,k=logKey(c.d);
  c.queue++;c.base=tag(normal(p));c.pending.add(c.base);
  const raw=JSON.stringify({v:1,d:c.d,from:[tag(c.db),...c.pending],p});
  if(!c.lockLog&&put(k,c.log,raw))c.log=raw;
  else c.problem='一時保存できません。ノートの保存を確認してください';
  status();
  return async()=>{
   const d=c.d,db=await openDb(),value=normal(p),any=p.st.length||Object.keys(p.fix).length;
   let list,reason='';
   await new Promise((ok,fail)=>{
    const tx=db.transaction('kv','readwrite'),kv=tx.objectStore('kv'),key='note:'+d,old=kv.get(key),days=kv.get('notes');
    tx.oncomplete=ok;tx.onabort=()=>fail(Error(reason||'ノートを保存できませんでした。'));
    days.onsuccess=()=>{
     const prior=normal(old.result);
     if(prior!==c.db&&prior!==value){reason='別の画面で更新されました。上書きを止めました。';c.problem=reason;tx.abort();return}
     const a=Array.isArray(days.result)?days.result:[];
     list=any?[...new Set([...a,d])].sort((a,b)=>a-b):a.filter(v=>v!==d);
     if(any)kv.put(p,key);else kv.delete(key);
     if(list.join()!==a.join())kv.put(list,'notes');
    };
   });
   c.db=value;
   if(rev===c.seq){
    c.pending.clear();
    if(!c.lockLog&&c.log&&put(k,c.log,null))c.log=null;
    if(!c.lockLog)c.problem='';
   }
   return list;
  };
 }
 function keep(){
  const d=ntD,p=JSON.parse(JSON.stringify(ntP)),c=ctx,write=journal(p);
  return ntSaving=ntSaving.catch(()=>false).then(async()=>{
   try{
    const list=await write();
    nt37Unwritten.delete(d);unsaved.delete(d);if(c===ctx)ntList=list;
    return true;
   }catch(e){
    nt37Unwritten.set(d,p);unsaved.set(d,c.db);
    if(c===ctx)ntSay(c.problem||'ページを保存できません。空き容量を確認して再保存してください。');
    return false;
   }finally{
    c.queue--;if(c===ctx){nt37RetryUI();status()}
   }
  });
 }
 function hint(){
  const d=ntD&&ntFresh()?ntD:today();
  if(d!==today())return dstr(d).split('（')[0]+'の続き';
  if(memory.has(d)||loadRaw(rawKey(d))||loadRaw(logKey(d))||nt37GetDraft(d)||window.nt61?.saved?.(d))return '書きかけを再開';
  if(ntD===d&&ntP&&ntMany())return '今日の続き';
  return '指で 100 × 3';
 }
 const busy=()=>!!ntS||!!ntPad.length||!!nt49?.pending()&&!!$('n49W')||!!ctx?.queue||memory.size>0||nt37Unwritten.size>0;
 return {begin,mount,go,freeze,remember,keep,links,status,hint,busy};
})();
function ntKeep(){return ntDraft73.keep()}
const ntDays = async () => { const a = await idbGet("notes"); return (Array.isArray(a) ? a : []).filter(d => Number.isInteger(d) && within(d, 18000, 40000)); };
const ntSay = t => { ntMsg = t; const o = $("ntOut"); if (o) o.textContent = t; };
async function openNote() {
  openPage("手書きノート", "", `<div id="ntBox"></div>`, "note", null, ["#log", "トレにもどる"]); ntReady(); await ntOpen(ntD && ntD !== today() && ntFresh() ? ntD : today());
}
// 書いている途中に別の画面を見て戻ったときだけ、同じ日のページをひらく
const ntFresh = () => ntP && Date.now() - ntT < 36e5;
let ntSeq35=0;
async function ntOpen(d) {
  const seq=++ntSeq35;
  clearTimeout(ntWait);clearTimeout(ntSoon.t);
  const prev=$('ntDock');if(prev)prev.inert=true;
  await ntSaving; let p = null, undo = null; try { p = await idbGet("note:" + d); undo = await idbGet("note-undo:" + d); ntList = await ntDays(); } catch (e) { ntMsg = "この画面では、手書きのページを残せません。プライベートモードなどが原因です。"; } if (location.hash !== "#note"||seq!==ntSeq35) return; ntD = d; ntS=null;ntSlow=false;ntP = ntDraft73.begin(d,p); nt32Backup = undo ? ntClean(undo) : null; ntAsk = false; ntPad = []; ntLines = []; ntAll(); ntDraw(); if (ntMany()) ntSee();
  document.dispatchEvent(new Event('note47ready'));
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
 return [...new Set([...top,'ベンチプレス','ダンベルプレス','スクワット','ラットプルダウン','デッドリフト','サイドレイズ','ダンベルショルダープレス','アームカール','レッグプレス','リアレイズ',...Object.keys(ownMoves()),...LIB.map(x=>x.n),...(window.choose66?.names||[])])];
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
const nt37Type=s=>s?.[2]==='u'?'アップ':kindOf(s?.[2])==='f'?'補助':kindOf(s?.[2])==='d'?'ドロップ':kindOf(s?.[2])==='p'?'レストポーズ':'本番';
const nt37Match=(past,here,warm)=>past?.sets.filter(s=>(s[2]==='u')===warm)[here.filter(s=>s.k!=='d'&&(s.k==='u')===warm).length];
const nt37Unclear=()=>ntItems().lost||ntRow.some(r=>r&&!r.skip&&(r.bad||r.soft&&!r.ok));
// 拡大・罫線の未追加分は日別に分離。再開しても履歴には書き込まない。
const nt37DraftKey=d=>'mp-note37:'+d;
const ntMode73=(()=>{
 const memory=new Map();
 const ink=(lines,max)=>Array.isArray(lines)&&lines.length<=18&&lines.every(line=>Array.isArray(line)&&line.length>=1&&line.length<=max&&line.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=1)));
 const raw=key=>{try{return localStorage.getItem(key)}catch{return undefined}};
 const read=key=>{
   const fallback=memory.get(key),disk=raw(key);
   if(fallback&&(disk===undefined||fallback.base===disk))return fallback.value;
   if(fallback)memory.delete(key);
   return disk;
 };
 function slot(key){
   let base=read(key);
   const current=()=>base===read(key);
   function save(data){
     if(!current())return -1;
     const value=data?JSON.stringify({...data,at73:Date.now()}):null;
     try{
       if(value)localStorage.setItem(key,value);else localStorage.removeItem(key);
       memory.delete(key);base=value;return 1;
     }catch{
       // 端末に書けない場合も、タブ内で続けられるようにする。
       memory.set(key,{base:raw(key),value});base=value;return 0;
     }
   }
   return {save,current,volatile:()=>memory.has(key)};
 }
 return {slot,read,ink};
})();
function nt37GetDraft(d){
 try{
  const text=ntMode73.read('mp-wide73:'+d)||sessionStorage.getItem(nt37DraftKey(d));
  if(!text||text.length>1800000)return;
  const it=JSON.parse(text);
  if(!it||it.day!==d||typeof it.name!=='string'||it.name.length>60||typeof it.held!=='string'||it.held.length>6||![0,1].includes(it.at)||!Number.isInteger(it.count)||!within(it.count,1,20))return;
  if(!Array.isArray(it.fields)||it.fields.length!==2||!it.fields.every(f=>typeof f?.text==='string'&&f.text.length<=6&&ntMode73.ink(f.st,750)))return;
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
 const resume=$('n68Resume');
 resume.hidden=!draft;
 resume.innerHTML=draft?'<button type="button" data-nt="wide:1"><b>連続入力の下書きを再開</b><span>'+esc(draft.name||'種目未選択')+'　未追加 ›</span></button>':'';
 out.hidden=!name;
 out.innerHTML=(name?'<button type="button" data-nt="ref:1"><b>拡大入力　次は本番 '+(seen+1)+'</b><span>'+(next?'前回 '+esc(nt37Pair(next,unitOf(name)))+'　›':'実績を見る　›')+'</span></button>':'');
}
const nt37Style=`<style>
#ntBox #n37Here{margin-top:4px}
#ntBox #n37Retry[hidden]{display:none}
#ntBox :is(#n37Here,#n68Resume) button{color:inherit;border:1px solid var(--line,#b8d1cb);background:transparent;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;border-radius:12px;min-height:43px;padding:6px 10px;width:100%;font-size:13px;text-align:left;overflow-wrap:anywhere;gap:4px}
#ntBox :is(#n37Here,#n68Resume) button span{font-size:12px}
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
const nt31Chips=g=>g.sets.map(({i,j,w,x,k},z)=>`<button type="button" data-n31chip="${i}:${j}" aria-label="${z+1}セット目 ${w}kg ${x}${unitOf(g.name)}を編集"><small>${k==='u'?'アップ':k==='d'?'ドロップ':tech66.label(k)||'#'+(z+1)}</small>${w?w+'×':'自重 '}${x}${unitOf(g.name)}</button>`).join('');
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
 box.innerHTML=(n?'<button type="button" data-n32="sort">↑↓ 並べ替え・移動</button><button type="button" data-n32="clear">一覧を消す</button>':'')+
 (nt32Backup?'<button type="button" data-n32="restore">消去を戻す</button>':'');
 const sort=box.querySelector('[data-n32=sort]'),bar=$('ntLabels')?.querySelector('.n31check');
 if(sort&&bar&&nt31Group().some(g=>g.sets.length)){
  bar.append(sort);sort.onclick=()=>nt32Organize('sort');
 }
 box.onclick=e=>{const a=e.target.closest('[data-n32]');if(a)nt32Organize(a.dataset.n32)};
}
// 同名は履歴で一種目になる。ドロップは親セットに結び付けたまま移す。
function nt32Groups(source=ntRow) {
 const groups=[], leading=[];let g,duplicate=false,drop=false;
 for(const [i,r] of source.entries()){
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
    if(a&&tech66.decode(a[0].k))return {error:"補助・レストポーズの後にドロップは付けられません。別の本番セットに分けてください。"};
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
  if(x!==undefined&&!name&&last&&last.i===i&&last.s.length){last.s.push([w,x]);return}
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
async function nt32Write(mode,d,before,next,backup,guard=null){
 if(!await ntSaving)throw Error('直前の入力が保存されていません。空き容量を確認してください。');
 const db=await openDb(),key='note:'+d,undo='note-undo:'+d;
 return new Promise((ok,ng)=>{
  const tx=db.transaction('kv','readwrite'),kv=tx.objectStore('kv'),read=kv.get(key),saved=kv.get(undo),days=kv.get('notes');
  let list=[],issue='';
  tx.oncomplete=()=>ok(list);
  tx.onabort=()=>ng(Error(issue||'保存できませんでした。端末の空き容量を確認してください。'));
  days.onsuccess=()=>{
   if(guard){try{guard()}catch(e){issue=e.message||"変更を検出しました。";tx.abort();return}}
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
// 日ごとの並べ替え。ドラッグせず、セットのまとまりと差し込み位置を選ぶ。
function nt52Order(day,base,backup){
 const state=nt32Groups(),{groups=[],duplicate,drop}=state;
 const dlg=document.createElement('dialog');
 const b=(k,t,a='')=>'<button type="button" data-n32="'+k+'" '+a+'>'+t+'</button>';
 const btn=(k,t,y)=>b(k,t,y?'':'disabled');
 dlg.id='n32Modal';dlg.className='order52';dlg.setAttribute('aria-labelledby','n32Label');
 dlg.innerHTML=`<header><small>${isoOf(day)}　／　手書きノート</small><h3 id="n32Label"></h3></header>
 <div class="n32Area"><div id="n32List"></div></div>
 <p id="n32Status" role="status"></p><footer></footer>`;
 document.body.append(dlg);
 const q=id=>dlg.querySelector('#'+id),title=q('n32Label'),list=q('n32List'),status=q('n32Status'),area=dlg.querySelector('.n32Area'),foot=dlg.querySelector('footer');
 const src=groups.map(g=>({...g,units:[...g.units]})),stack=[],redo=[],chosen=new Set();
 const seq=ntSeq35,linked=!!base.id&&logs().some(l=>l.id===base.id);
 const label=(s,n)=>(s.k==='u'?'アップ　':tech66.label(s.k))+(s.w?s.w+'kg × ':'自重 ')+s.x+unitOf(n);
 const describe=(u,n)=>u.map(s=>label(s,n)).join(' → ');
 const asText=u=>JSON.stringify(u.map(g=>[g.n,g.units.map(a=>a.map(s=>[s.i,s.w,s.x,s.k]))]));
 const original=asText(src);
 let active=-1,anchor=-1,mode='',busy=false,draft=null,top=0;
 const dirty=()=>original!==asText(groups);
 const current=()=>location.hash==='#note'&&ntD===day&&ntSeq35===seq;
 const dismiss=()=>{if(dlg.open)dlg.close()};
 const cancel=()=>{if(!busy&&(!dirty()||confirm('今回の並べ替えと修正を保存せずに閉じますか？')))dismiss()};
 const delta=(tag,arr)=>{stack.push({tag,previous:[...groups]});if(stack.length>60)stack.shift();redo.length=0;groups.splice(0,groups.length,...arr)};
 const key=(g,i)=>'data-i="'+g+':'+i+'"';
 const changed=(g)=>{const old=src.find(v=>v.n===g.n);return !old||g.units.length!==old.units.length||g.units.some((s,i)=>s!==old.units[i])};
 const disabled=()=>busy||!current();
 const hint=`${duplicate?'同じ名前の種目は１つにまとめます。':''}${drop?'ドロップは親セットと一緒に移動します。':''}${base.st.length?'同じ行の筆跡は分割せず、並べ替え後の先頭側に残します。':''}`;
 const say=s=>{status.textContent=s};
 function controls(){
  if(chosen.size){
   const a=groups[active].units;
   const more=a.length>chosen.size;
   foot.innerHTML=(more?'<div class="batch52">'+(a.some((_,j)=>j>anchor&&!chosen.has(j))?b('tail','ここから下'):'')+(a.some(([s],j)=>!chosen.has(j)&&s.k===a[anchor][0].k&&s.w===a[anchor][0].w)?b('weight','同じ重さ'):'')+b('all','全部')+'</div>':'')+b('reset','選択解除')+b('place',chosen.size+'組の移動先を選ぶ','class="go52"');
   say(groups[active].n+'　'+chosen.size+'組選択中'+(chosen.size===1?' ・ 数値も直せます':' ・ 元の順で移します'));
  }else{
   foot.innerHTML=b('cancel','やめる')+btn('undo','戻す',stack.length)+(redo.length?b('redo','やり直す'):'')+btn('ok','順番を確定',dirty());
   say(dirty()?'ノートにだけ保存します。トレ記録は変わりません。':'セットを１つ選ぶと、移動や数値の修正ができます。');
  }
 }
 function reset(){chosen.clear();active=anchor=-1;draft=null}
 function draw(scroll=0){
  mode='sort';list.oninput=null;title.textContent='並べ替え・移動';
  const arrows=(i,j,n)=>{
   const k=j<0?i:j,a=j<0?groups:groups[i].units;
   return [-1,1].map(m=>b('move',m<0?'↑':'↓','aria-label="'+esc(n)+(m<0?'を上へ':'を下へ')+'" data-pos="'+[i,j,m].join(':')+'"'+(a[k+m]&&!chosen.size?'':' disabled'))).join('');
  };
  list.innerHTML=`<p>矢印で１つずつ移動。まとめて移すときは、左側のセットをタップ。</p>${hint?'<p class="help52">'+hint+'</p>':''}`+
   groups.map((g,i)=>`<section data-g="${i}"><div><b>${i+1}. ${esc(g.n)}<small>${g.units.length}組${changed(g)?'　変更中':''}</small></b>${arrows(i,-1,g.n)}</div>`+
    g.units.map((u,j)=>{
     const selected=i===active&&chosen.has(j),label=describe(u,g.n);
     return `<div>${b('pick',`<i>${selected?'✓':j+1}</i>${esc(label)}`,key(i,j)+' aria-pressed="'+selected+'" aria-label="'+esc(g.n+'の'+(j+1)+'組目 '+label)+'"'+(active!==-1&&active!==i?' disabled':''))}${arrows(i,j,g.n+'の'+(j+1)+'セット目')}</div>`
    }).join('')+'</section>').join('');
  controls();
  area.scrollTop=scroll;
 }
 function focus(s,view='nearest'){
  const item=list.querySelector(s);
  if(item){item.focus({preventScroll:true});item.scrollIntoView({block:view})}
 }
 function pick(i,j,how){
  if(active!==-1&&i!==active)return;
  const a=groups[i].units;
  if(how==='pick'){
   if(chosen.has(j))chosen.delete(j);else chosen.add(j);
   anchor=chosen.has(j)?j:Math.min(...chosen);
  }else if(how==='tail')a.forEach((_,z)=>{if(z>=anchor)chosen.add(z)});
  else if(how==='all')a.forEach((_,z)=>chosen.add(z));
  else if(how==='weight')a.forEach(([p],z)=>{const s=a[anchor][0];if(p.k===s.k&&p.w===s.w)chosen.add(z)});
  if(!chosen.size)reset();else active=i;
  draw(area.scrollTop);
  focus('[data-i="'+i+':'+j+'"]');
 }
 function movement(){
  mode='place';top=area.scrollTop;title.textContent='どこへ移しますか？';
  const from=groups[active],a=from.units,arr=a.filter((_,j)=>chosen.has(j)),one=arr.length===1,unit=unitOf(from.n);
  const alt=groups.map((g,i)=>unitOf(g.n)===unit?`<option value="${i}">${esc(g.n)}${i===active?'（この中で移動）':''}</option>`:'').join('');
  list.innerHTML=`<div class="source52"><small>移動元　${esc(from.n)} ／ ${arr.length}組</small>
  ${a.map((v,j)=>chosen.has(j)?'<strong>'+ (j+1)+'. '+esc(describe(v,from.n))+'</strong>':'').join('')}</div>
  <label>移動先の種目<select id="n52Dest">${alt}<option value="new">＋ 別の種目名を入力</option></select></label>
  <label hidden id="n52NameLine">種目名<input id="n52Name" autocomplete="off" maxlength="60" placeholder="同じ単位の種目"></label>
  <label>入れる位置<select id="n52Pos"></select></label>
  ${one?`<details id="n52Edit"><summary>この組の数値を直す</summary>${arr[0].map((s,j)=>`<small>${j?'ドロップ '+j:s.k==='u'?'アップ':'本番'}</small><div class="edit52">
   <label>重量（kg）<input inputmode="decimal" id="n52W${j}" maxlength="10" value="${s.w}"></label><label>${unit==='回'?'回数':'時間（'+esc(unit)+'）'}<input inputmode="numeric" id="n52R${j}" maxlength="6" value="${s.x}"></label></div>`).join('')}<small>自重は 0kg。修正だけなら位置はそのままで。</small></details>`:''}
  <div id="n52Summary"></div>`;
  foot.innerHTML=b('back','選択に戻る')+b('stage','仮置きする','class="go52" disabled');
  q('n52Dest').value=String(active);
  const items=i=>i<groups.length?groups[i].units.filter((_,j)=>i!==active||!chosen.has(j)):[];
  function places(){
   const v=q('n52Dest').value,i=v==='new'?groups.length:+v,left=items(i);
   q('n52NameLine').hidden=v!=='new';
   const pos=q('n52Pos');
   pos.innerHTML=Array.from({length:left.length+1},(_,k)=>`<option value="${k}">${k===left.length?(k?'末尾':'最初の組'):k===0?'先頭':(k+1)+'組目の前　'+esc(label(left[k][0],from.n))}</option>`).join('');
   pos.value=String(i===active?Math.min(...chosen):left.length);
   preview();
  }
  function preview(){
   const dest=q('n52Dest').value,adding=dest==='new',i=adding?groups.length:+dest,pos=+q('n52Pos').value;
   const name=adding?q('n52Name').value.trim():groups[i].n,panel=q('n52Summary'),apply=foot.querySelector('[data-n32=stage]');
   draft=null;apply.disabled=true;panel.innerHTML='';
   try{
    if(!name||name.startsWith('=')||unitOf(name)!==unit)throw Error('移動先は「'+unit+'」で記録する種目を選んでください。');
    if(adding&&groups.some(g=>g.n===name))throw Error('同じ名前の種目があります。移動先の一覧から選んでください。');
    const part=one?[arr[0].map((s,j)=>{
     const val=id=>q(id+j).value.trim().normalize('NFKC');
     const w=val('n52W'),r=val('n52R');
     if(!/^\d{1,3}(?:\.\d{1,2})?$/.test(w)||!/^\d{1,3}$/.test(r)||!+r)throw Error('重量は0〜999.99kg、回数・時間は1〜999の整数で入力してください。');
     return +w===s.w&&+r===s.x?s:{...s,w:+w,x:+r};
    })]:arr;
    const left=items(i),target={...(adding?{n:name,head:[]}:groups[i]),units:[...left.slice(0,pos),...part,...left.slice(pos)]};
    const next=[...groups];
    next[active]={...from,units:items(active)};next[i]=target;
    const empty=i!==active&&!next[active].units.length;
    if(empty&&!next[active].head.length)next.splice(active,1);
    const rank=next.indexOf(target);
    const warn=empty?'移動元の「'+from.n+'」は記録から外れます。':'';
    panel.innerHTML=`<div class="preview52"><small>移動後　${esc(name)} ／ ${target.units.length}組</small>
    ${target.units.map((u,k)=>`<div class="${k>=pos&&k<pos+part.length?'in52':''}">${k+1}. ${esc(describe(u,name))}</div>`).join('')}</div>${warn?'<p class="warn52">'+esc(warn)+'</p>':''}`;
    if(asText(next)===asText(groups))throw Error('現在と同じです。移動先・位置・数値を変更できます。');
    nt32Page({...state,groups:next});
    say((i===active?name:from.n+' → '+name)+'　'+(pos+1)+'組目から'+part.length+'組。まだ保存しません。');
    draft={next,rank,pos,count:part.length,name};apply.disabled=false;
   }catch(e){say(e.message||'移動先を確認してください。')}
  }
  q('n52Dest').onchange=places;
  list.oninput=e=>{if(e.target.matches('input'))preview()};
  q('n52Pos').onchange=preview;places();area.scrollTop=0;
 }
 function events(){
  dlg.oncancel=e=>{e.preventDefault();if(mode==='place')back();else cancel()};
  dlg.onclose=()=>{window.removeEventListener('hashchange',dismiss);dlg.remove()};
  window.addEventListener('hashchange',dismiss);
  dlg.onclick=async e=>{
   const node=e.target.closest('[data-n32]');if(!node||node.disabled||disabled())return;
   const k=node.dataset.n32;
   if(k==='cancel')return cancel();
   if(k==='back')return back();
   if(k==='reset'){reset();draw(area.scrollTop);return}
   if(k==='pick'){const [i,j]=node.dataset.i.split(':').map(Number);return pick(i,j,k)}
   if(k==='all'||k==='weight'||k==='tail')return pick(active,anchor,k);
   if(k==='place')return movement();
   if(k==='stage'&&draft){
    const {next,rank,pos,count,name}=draft;
    delta(name+'　'+count+'組',next);reset();draw(top);
    focus('[data-i="'+rank+':'+pos+'"]','center');
    say(name+'　'+(pos+1)+'組目から'+count+'組を仮置きしました。'+(dirty()?'確定するとノートに保存します。':'最初の状態に戻りました。'));return;
   }
   if(k==='move'){
    const [i,j,m]=node.dataset.pos.split(':').map(Number);
    const arr=[...groups],a=j<0?arr:[...groups[i].units],idx=j<0?i:j,to=idx+m;
    if(!a[to])return;
    [a[idx],a[to]]=[a[to],a[idx]];
    if(j>=0)arr[i]={...groups[i],units:a};
    const tag=j<0?groups[i].n:groups[i].n+'の'+(j+1)+'組目';
    delta(tag,arr);draw(area.scrollTop);
    const dest=[j<0?to:i,j<0?-1:to,-m];focus('[data-pos="'+dest.join(':')+'"]');
    say(tag+'を'+(to+1)+'番目へ移動しました。');return;
   }
   if(k==='undo'||k==='redo'){
    const undo=k==='undo',v=(undo?stack:redo).pop();if(!v)return;
    (undo?redo:stack).push({tag:v.tag,previous:[...groups]});groups.splice(0,groups.length,...v.previous);
    draw(area.scrollTop);say(v.tag+'の変更を'+(undo?'戻しました。':'やり直しました。'));return;
   }
   if(k==='ok'&&dirty()&&mode==='sort'){
    busy=true;node.disabled=true;
    try{
     const next=nt32Page(state);
     const stored=ntClean(next);
     if(stored.st.length!==base.st.length||Object.values(stored.fix).reduce((a,r)=>a+(r.skip?0:r.s.length),0)!==src.reduce((a,g)=>a+g.units.flat().length,0))throw Error('セット数か筆跡が一致しないため保存を中止しました。');
     const revision=await nt32Write('sort',day,base,next,backup,()=>{if(!current()||ntS||ntPad.length)throw Error('入力が変わっています。ノートを開き直してください。')});
     if(current()){
      ntList=revision;ntP=next;ntT=Date.now();ntAsk=false;ntSlow=false;ntAll();ntDraw();
      ntSay('');
      receipt(next);
     }
     dismiss();
    }catch(x){say(x.message||'保存できませんでした。');busy=false;node.disabled=false}
   }
  };
 }
 function back(){
  if(busy)return;
  if([...list.querySelectorAll('input')].some(x=>x.value!==x.defaultValue)&&!confirm('この画面の入力を破棄し、セットの選択へ戻りますか？'))return;
  draft=null;draw(top);
 }
 function receipt(next){
  const host=$('ntLabels'),panel=document.createElement('div'),snap=JSON.parse(JSON.stringify(next));
  const gone=src.filter(g=>g.units.length&&!groups.some(a=>a.n===g.n&&a.units.length));
  panel.id='receipt52';
  panel.innerHTML=`<strong>ノートに保存しました</strong><p>${groups.filter(g=>g.units.length).length}種目 ・ ${groups.reduce((n,g)=>n+g.units.length,0)}組（ドロップは親に含む）</p>
   ${gone.length?'<p>記録から外れる種目　'+gone.map(g=>esc(g.n)).join('、')+'</p>':''}
   <p>${linked?'連携済みの１件はまだ更新していません。':'トレ記録への追加は、内容を確認してから。'}</p>
   <div><button type="button" data-r52="reverse">整理を戻す</button><button type="button" data-r52="review">${linked?'更新内容を確認':'記録前の確認'} →</button></div>`;
  host.prepend(panel);
  panel.scrollIntoView({block:'center'});
  let waiting=false;
  panel.onclick=async e=>{
   const el=e.target.closest('[data-r52]');if(!el||waiting)return;
   const check=()=>{if(!current()||ntS||ntPad.length||!panel.isConnected||ntP!==next||JSON.stringify(next)!==JSON.stringify(snap))throw Error('入力が変わっています。ノートを確認してください。')};
   try{
    check();
    if(el.dataset.r52==='review')return ntSave();
    if(!confirm('今回の整理をまとめて戻しますか？ 保存済みのトレ記録は変わりません。'))return;
    waiting=true;el.disabled=true;
    const revision=await nt32Write('sort',day,snap,base,backup,check);
    if(current()){
     ntList=revision;ntP=base;ntT=Date.now();ntAsk=false;ntSlow=false;ntAll();ntDraw();
     ntSay('整理前のノートに戻しました。');$('ntLabels')?.scrollIntoView({block:'start'});
    }
   }catch(x){ntSay(x.message||'元に戻せませんでした。');waiting=false;el.disabled=false}
  };
 }
 events();
 if(state.error||!groups.length||!groups.some(g=>g.units.length)&&groups.length<2){
  title.textContent='ノートの確認';
  list.innerHTML='<p>'+esc(state.error||'セットを記入してから移動・修正できます。')+'</p>';
  foot.innerHTML=b('cancel','ノートに戻る');
 }else draw();
 dlg.showModal();
}
function nt32Organize(mode) {
 if(ntPad.length||ntS){ntSay('先に書きかけの行を確認してください。');return}
 if($('n32Modal'))return;
 const d=ntD,before=JSON.parse(JSON.stringify(ntP)),backup=nt32Backup,has=ntMany()>0;
 if(mode==='sort')return nt52Order(d,before,backup);
 const dlg=document.createElement('dialog'),day=isoOf(d);
 dlg.id='n32Modal';dlg.setAttribute('aria-labelledby','n32Label');
 const button=(k,t,attr='')=>'<button type="button" data-n32="'+k+'" '+attr+'>'+t+'</button>';
 const restore=mode==='restore';
 let busy=false;
 const title=restore?'消去した一覧を戻す':'一覧を一度に消しますか？';
 const size=ntRow.reduce((v,r)=>v+(r&&!r.skip&&!r.bad?r.s.length:0),0);
 const msg= restore?'この日の消去前の一覧と筆跡を復元します。'+(has?' 今の一覧は復元用に残り、もう一度入れ替えられます。':''):
 'この日のノートだけ、種目・セット・筆跡の一覧を空にします。消去前の一覧はこの端末に各日1回分残り、復元できます。'+(backup?' 前回の復元用データは置き換わります。':'');
 const preview=restore?backup:before;
 const names=[...new Set(Object.values(preview.fix).filter(r=>!r.skip&&r.n).map(r=>r.n))];
 const sample=!names.length?'':'<p><b>'+(restore?'戻す種目':'消す種目')+'</b>　'+names.slice(0,4).map(esc).join('、')+(names.length>4?' ほか':'')+'</p>';
 const actions=button('ok',restore?'復元する':'この日を消去');
 dlg.innerHTML='<h3 id="n32Label">'+title+'</h3><div class="n32Area"><b>'+day+' ・ 現在 '+size+'セット</b>'+sample+'<p>'+esc(msg)+'</p><div id="n32List"></div>'+
 (restore?'<details><summary>復元用データを削除</summary><p>この日の復元用データだけを完全に削除します。取り消せません。</p>'+button('forget','復元用データを完全に削除')+'</details>':'')+
 '</div><p id="n32Status" role="status">'+'保存済みのトレ履歴、マイセット、ほかの日のノートには影響しません。'+'</p><footer>'+button('cancel','やめる','autofocus')+actions+'</footer>';
 document.body.append(dlg);
 const status=$('n32Status');
 const leave=()=>dlg.close();
 dlg.onclose=()=>{window.removeEventListener('hashchange',leave);dlg.remove()};
 window.addEventListener('hashchange',leave);
 dlg.oncancel=e=>{if(busy)e.preventDefault()};
 dlg.onclick=async e=>{
  const t=e.target.closest('[data-n32]');if(!t||busy)return;
  const k=t.dataset.n32;
  if(k==='cancel')return leave();
  busy=true;
  try{
   const action=k==='forget'?'forget':mode,next=action==='forget'?before:restore?backup:ntBlank();
   const revision=await nt32Write(action,d,before,next,backup);
   if(location.hash==='#note'&&ntD===d){
    ntList=revision;ntP=next;ntT=Date.now();ntAsk=false;ntSlow=false;
    nt32Backup=action==='clear'||(action==='restore'&&has)?before:null;
    ntAll();ntDraw();
    if(action==='restore')$('ntLabels')?.scrollIntoView({block:'start'});
    ntSay(action==='forget'?'復元用データを削除しました。':restore?'この日のノートを復元しました。':'ノートを空にしました。「消去を戻す」で復元できます。');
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
 const quickPrior=b.querySelector('.n49repeat')?.open;
 b.innerHTML=`<div class="n31check">${cost?'<button type="button" data-n58-open aria-haspopup="dialog"><span>セット表で見直す　›</span>':''}<b>${cost}セット　${$('ntSave').disabled&&cost&&!warn?'履歴に反映済み':'ノート編集中'}</b>${cost?'</button>':''}<button type="button" class="chip" data-tools="my" style="width:auto;min-height:36px;font-size:13px">マイセット連携</button></div>`+
   (data||(!ntMany()?'<div class="n31empty">よく使う種目を選択 → 重量と回数を記入。<br>続けて同じ重量なら回数ボタンだけで追加。</div>':''))+
   (ntMany()?`<details${warn||prior?' open':''}><summary>${warn?'確認が必要な行があります':'筆跡と各行を確認・修正'}</summary><div class="n31raw">${raw}</div></details>`:'')+
   (lastWeight?`<details class="n49repeat"${quickPrior?' open':''}><summary>${end.w?end.w+'kg':'自重'}のまま回数だけ追加</summary><small>${esc(last.name)}　タップで1セット追加</small><div class="n31roll"><button class="n31kg" type="button" data-nt="wide:1">重量変更</button>${nt31Quick(end.w,unitOf(last.name))}</div></details>`:'');
 const latest=[...b.querySelectorAll('.n31group .n31roll')].at(-1);
 if(latest&&!$('ntSave').disabled)latest.scrollLeft=latest.scrollWidth;
 b.onclick=e=>{
   const n=e.target.closest('[data-n31chip],[data-n31q]');if(!n)return;
   if(n.dataset.n31chip)return nt31Edit(...n.dataset.n31chip.split(':').map(Number));
   if(ntPad.length||ntS)return ntSay('先に書きかけの行を確認してください。');
   if(lastWeight&&!nt37Rapid(last.name+':'+end.w+':'+n.dataset.n31q))ntAdd({n:'',k:'',s:[[end.w,+n.dataset.n31q]]});
 };
}

// 入口を「種目 → 入力 → 確認」にまとめる。手書き、数字とも既存のノートにのみ追加する。
let nt49=null;
function nt49Setup(){
 const box=$('ntBox'),page=box.querySelector('.ntsec'),dock=$('ntDock'),labels=$('ntLabels');
 const q=k=>$('n49'+k),b=(k,t,more='')=>'<button type="button" id="n49'+k+'" '+more+'>'+t+'</button>';
 const stamp=ntD;
 let current=null,mode='ink',dirty=false,written='',active=null;
 const originalHead=page.querySelector('.n31head'),ink=page.querySelector('.ink35entry');
 const wide=originalHead.querySelector('[data-nt="wide:1"]');
 wide.textContent='拡大入力';wide.className='n49wide';
 box.classList.add('simple49');
 page.querySelector('.nthead').after(dock);
 const again71=logs().some(l=>l.k==='g'&&l.d<ntD);
 dock.insertAdjacentHTML('beforebegin',again71?
  '<div class="j71top">'+window.nt64.link()+'<button id="n71Launch" type="button" aria-haspopup="dialog">前回からまとめ入力<small>種目とセットを選ぶ　›</small></button></div>':window.nt64.link());
 if(again71)$('n71Launch').onclick=()=>window.nt71.open();
 $('n64Open').onclick=()=>window.nt64.open();
 dock.insertAdjacentHTML('afterbegin',`<div class="n49where"><button type="button" id="n49Pick" aria-haspopup="dialog"><span><small id="n49Step"></small><b id="n49Title"></b></span><span id="n49PickHint"></span></button></div>
  <div class="n49modes" id="n49Methods" aria-label="入力方法">${b('Write','手書き')}${b('Keys','数字で入力')}</div>`);
 const past67Sync=ref67.mount(q('Pick'),fill68);
 dock.insertAdjacentHTML('beforebegin','<div id="n73Status"><span id="n73State" role="status"></span><span id="n73Links"></span></div>');
 q('Methods').append(wide);
 q('Write').insertAdjacentHTML('afterend','<button type="button" id="n61Open" aria-haspopup="dialog">罫線入力</button>');
 $('n61Open').onclick=()=>window.nt61.open();
 const strip=$('ntStrip'),pad=page.querySelector('.ntpad');
 // 候補の出現で指の下のキャンバスが動かないよう、読み取り帯はマスの直後に置く。
 pad.insertAdjacentHTML('afterend',`<div id="n49Numbers" hidden>
   <div class="n49pair">
    <label>重量（kg）<input id="n49W" inputmode="decimal" autocomplete="off" enterkeyhint="next" placeholder="kg"></label>
    <label><span id="n49Unit"></span><input id="n49R" type="text" inputmode="numeric" enterkeyhint="done" autocomplete="off" placeholder="回数"></label>
    <div class="n49step">${b('LessW','−2.5','aria-label="2.5kg減らす"')}${b('MoreW','＋2.5','aria-label="2.5kg増やす"')}</div>
    <div class="n49step">${b('LessR','−1')}${b('MoreR','＋1')}</div>
   </div>
   <div class="n49options">${b('Zero','自重')}<label><input type="checkbox" id="n49Warm">アップ</label>${b('Slash','次のセット /')}</div>
   <div id="n49Caption" role="status"></div>${b('Reset','未追加の数字を戻す','hidden')}
   ${b('Add','ノートに追加')}
   ${b('Ladder','段階セット　重量変更・ドロップ　›','aria-haspopup="dialog"')}
  </div>
  <div id="n49Active" hidden></div>`);
 pad.after(strip);
 tech66.mount(q('Active'));
 const foot=page.querySelector('.ntbar');
 foot.before($('ntOut'),$('n37Retry'));
 const more=document.createElement('details');more.id='n49More';
 more.innerHTML='<summary>まとめ入力・作戦ノート・履歴・設定</summary>';
 more.append(ink,originalHead);
 originalHead.insertAdjacentHTML('beforeend','<button type="button" class="chip" data-tools="my">マイセット</button>');
 const check=document.createElement('details');check.id='n49Tools';
 check.innerHTML='<summary>前回の記録・筆跡・消去と復元</summary>';
 check.append($('n37Here'),$('n41Dock'),$('ink35last'),$('nt32Tools'));
 const past=$('n47Dock');
 const earlier=document.createElement('div');earlier.id='n68Resume';earlier.hidden=true;
 page.append(labels,$('ntSum'),earlier,past,check,more);
 const msg=t=>q('Caption').textContent=t;
 const name=()=>ntCur(),unit=()=>unitOf(name())||'回';
 const latest=()=>nt37Pool(name()).filter(z=>z.k!=='d').at(-1);
 const pending=()=>mode==='numbers'&&dirty;
 const safe=()=>location.hash==='#note'&&ntD===stamp&&dock.isConnected&&ntP&&!ntS&&!ntPad.length;
 function values(){
  const w=q('W').value.normalize('NFKC').trim();
  const z=q('R').value.normalize('NFKC').trim();
  const list=z.split('/').map(s=>s.trim());
  const good=/^\d{1,3}(?:\.\d{1,2})?$/.test(w)&&+w<=600;
  const valid=s=>/^\d{1,3}$/.test(s)&&+s>=1;
  return {w,good,ok:good&&list.length<=20&&list.every(valid),list,z,tail:valid(list.at(-1))};
 }
 function preview(){
  const {w,good,ok,list,z,tail}=values(),n=name();
  const u=unit(),warm=q('Warm').checked;
  const warn=!!nt37Unclear();
  q('W').disabled=q('R').disabled=q('Warm').disabled=q('Zero').disabled=!n;
  q('LessW').disabled=!n||!good||+w<2.5;q('MoreW').disabled=!n||!good||+w>597.5;
  q('LessR').disabled=!n||!tail||+list.at(-1)<=1;q('MoreR').disabled=!n||!tail||+list.at(-1)>=999;
  q('Slash').disabled=!n||!tail||list.length>=20;
  q('Add').disabled=!ok||!n||warn;
  q('Reset').hidden=!dirty;window.nt64.hint(dirty);
  const pair=(+w?w+'kg × ':u==='回'?'自重 × ':'')+list[0]+u;
  q('Add').textContent=(warm?'アップ　':'')+(!ok||!n?'ノートに追加':list.length===1?pair+' を追加':list.length+'セットをまとめて追加');
  const label=!n?'最初に種目を選んでください。':warn?'先に確認が必要な行を直してください。':w&&!good?'重量は0〜600kg、小数点以下2桁までです。':
    list.length>20?'一度に追加できるのは20セットまでです。':z&&!list.every(s=>/^\d{1,3}$/.test(s)&&+s>0)?(z.endsWith('/')?'次のセットを入力してください。':u+'は1〜999の整数を / で区切ります。'):
    list.length>1&&good?(+w?w+'kg':'自重')+'　'+list.map(v=>+v+u).join('・'):
    written?written:'同じ重量なら 8/7/6 のようにまとめて入力できます。';
  msg(label);
 }
 function seed(){
  const e=latest();
  q('W').value=e?e.w:'';q('R').value=e?e.x:'';
  q('Warm').checked=!!e&&e.k==='u';
  written=e?'直前の値です。変更するか、そのまま追加できます。':'';
  active=e?JSON.stringify(e):'';dirty=false;
 }
 function sync(){
  const n=name(),changed=n!==current,rows=nt37Pool(n),last=latest(),u=unit();
  if(changed||!dirty&&active!==(last?JSON.stringify(last):''))seed();
  current=n;
  box.classList.toggle('current49',!!n);
  q('Step').textContent=n?'入力中　・　本番 '+rows.filter(z=>z.k!=='u'&&z.k!=='d').length+'セット':'最初に';
  q('Title').textContent=n||'種目を選ぶ';
  past67Sync(n);
  q('PickHint').textContent=n?'種目変更　›':'部位・検索　›';
  q('Unit').textContent=u==='回'?'回数':u==='秒'?'時間（秒）':'数量（'+u+'）';
  q('R').placeholder=u;
  q('R').setAttribute('aria-label',q('Unit').textContent);
  q('Active').hidden=!rows.length;
  tech66.sync();
  q('Active').textContent=rows.length?'今回　'+rows.slice(-4).map(t=>(t.k==='u'?'アップ ':t.k==='d'?'ドロップ ':tech66.label(t.k))+(t.w?t.w+'×':'自重 ')+t.x+u).join(' / '):'';
  $('ntSame').hidden=$('ntSame').disabled||mode==='numbers';
  const done=$('ntSave').disabled&&ntItems().xs.length;
  $('ntSave').textContent=done?'履歴に反映済み':ntP.id?'履歴の更新を確認':'履歴に保存';
  $('ntSave').title='セットを確認してから履歴に反映します';
  page.querySelector('.nthint').innerHTML=n?(u==='回'?'1行で書く':'単位は'+esc(u))+'<b>重量 × '+(u==='回'?'回数':esc(u))+'</b>':'種目を選んでから書く<b>重量 × 回数</b>';
  const unclear=!!nt37Unclear()||!!check.querySelector('.i41bad');
  if(unclear)check.open=true;
  check.hidden=!n&&!ntMany()&&!nt32Backup&&$('n41Dock').hidden;
  const bad=check.querySelector('.i41bad');
  check.querySelector('summary').textContent=bad?'筆跡に確認が必要です':'前回の記録・筆跡・消去と復元';
  box.classList.toggle('filled49',ntItems().xs.length>0);
  if(mode==='numbers')preview();
  window.nt64.refresh();
 }
 function abandon(){
  if(!pending())return true;
  if(!confirm('まだ追加していない数字を取り消しますか？ 追加済みのセットは残ります。'))return false;
  seed();preview();stash73();return true;
 }
 function change(next){
  if(!safe())return ntSay('書きかけの行を先に確認してください。');
  if(next===mode||!abandon())return;
  mode=next;const keys=mode==='numbers';
  q('Write').setAttribute('aria-pressed',String(!keys));q('Keys').setAttribute('aria-pressed',String(keys));
  pad.hidden=keys;q('Numbers').hidden=!keys;
  box.classList.toggle('keys49',keys);
  if(keys)seed();else ntSize();
  sync();
 }
 q('Write').setAttribute('aria-pressed','true');q('Keys').setAttribute('aria-pressed','false');
 q('Write').onclick=()=>change('ink');q('Keys').onclick=()=>change('numbers');
 // 履歴の値は数字欄で仮置き。「追加」までノートや履歴に書き込まない。
 function fill68(n,date,s){
  if(!safe()||current!==n||name()!==n||date>=stamp||nt37Unclear())return '入力中の行を確認してから、もう一度開いてください。';
  const [w,r,k]=s;
  if(pending()&&!confirm('入力中の数字をこのセットに置き換えますか？ 追加済みのセットは残ります。'))return '';
  change('numbers');
  q('W').value=String(w);q('R').value=String(r);q('Warm').checked=k==='u';
  dirty=true;
  written=dstr(date)+' の'+(Array.isArray(k)?'本番分だけ':k==='u'?'アップ':'セット')+'を入力中。確認してから追加してください。';
  preview();stash73();
  requestAnimationFrame(()=>{
   if(!dock.isConnected||!pending()||location.hash!=='#note')return;
   q('Keys').focus({preventScroll:true});
   q('Numbers').scrollIntoView({block:'nearest'});
  });
  return true;
 }
 function stash73(){
  ntDraft73.remember(null,dirty?{w:q('W').value,r:q('R').value,u:q('Warm').checked}:null);
 }
 function resume(keys){
  change('numbers');
  if(mode!=='numbers')return;
  q('W').value=keys.w;q('R').value=keys.r;q('Warm').checked=keys.u;
  dirty=true;written='書きかけの数字です。確認してから追加してください。';preview();
 }
 function touch(){dirty=!!(q('W').value||q('R').value);written='';preview();stash73()}
 for(const k of ['W','R']){
  q(k).oninput=touch;
  q(k).onkeydown=e=>{
   if(e.key!=='Enter'||e.isComposing)return;
   e.preventDefault();
   if(k==='W'){q('R').focus();q('R').select()}else q('R').blur();
  };
 }
 q('Warm').onchange=touch;
 q('Reset').onclick=()=>{seed();preview();stash73()};
 q('Zero').onclick=()=>{q('W').value='0';touch();q('R').focus();q('R').select()};
 q('Slash').onclick=()=>{
  q('R').value=q('R').value.trim()+'/';touch();q('R').focus();q('R').setSelectionRange(q('R').value.length,q('R').value.length);
 };
 for(const id of ['LessW','MoreW','LessR','MoreR']){
  q(id).onclick=()=>{
   const {w,list}=values(),sign=id.startsWith('More')?1:-1;
   if(id.endsWith('W'))q('W').value=String(Math.round((+w+sign*2.5)*100)/100);
   else{list[list.length-1]=String(+list.at(-1)+sign);q('R').value=list.join('/')}
   touch();
  };
 }
 q('Ladder').onclick=()=>window.nt55.open();
 q('Add').onclick=()=>{
  const {w,list,ok}=values(),n=name();
  if(!safe()||current!==n||mode!=='numbers'||!n||!ok||nt37Unclear())return;
  if(ntMany()>=NTMAX){msg('この日の行数が上限です。');return}
  const warm=q('Warm').checked,k=warm?'u':'';
  const signature=n+':'+w+':'+list.join('/')+':'+k;
  if(nt37Rapid(signature))return msg('連続タップを止めました。セットは重複していません。');
  const index=ntMany();
  ntAdd({n:'',k,s:list.map(x=>[+w,+x])});
  if(ntMany()!==index+1||!ntRow[index])return msg('追加できませんでした。内容を確認してください。');
  seed();
  written=list.length+'セット追加しました。次は直前の値を表示しています。';
  preview();ntSaving.then(ok=>{if(!ok&&dock.isConnected)msg('ノートの保存に失敗しました。画面を閉じずに再保存してください。')});
 };
 q('Pick').onclick=()=>{
  if(!safe())return ntSay('書きかけの行を先に確認してください。');
  if(window.choose66)return window.choose66.open(name(),(n,save)=>{
   if(!safe())return false;
   const change=n!==name(),reset=change&&pending();
   if(reset&&!confirm('まだ追加していない数字を取り消しますか？ 追加済みのセットは残ります。'))return false;
   if(save&&!save())return false;
   if(reset){seed();preview()}
   if(change)ntAdd({n,k:'',s:[]});
   return true;
  });
  const dlg=document.createElement('dialog');dlg.id='n49Dialog';dlg.setAttribute('aria-label','種目を選ぶ');
  dlg.innerHTML='<header><b>種目を選ぶ</b>'+b('Close','閉じる')+'</header><input type="search" id="n49Query" placeholder="例　ベンチ、スクワット" aria-label="種目を検索" autocomplete="off"><div id="n49List"></div>';
  document.body.append(dlg);
  const here=[...new Set(nt31Group().map(g=>g.name))],names=[...new Set([...here,...nt31Names()])];
  function show(){
   const key=kata(q('Query').value.normalize('NFKC').trim());
   const rows=names.filter(n=>!key||kata(n).includes(key));
   q('List').innerHTML=rows.map(n=>{
    const e=here.includes(n)&&nt37Pool(n).at(-1);
    const tag=e?'今回　'+esc(nt37Pair([e.w,e.x],unitOf(n))):n===name()?'選択中':'';
    return '<button type="button" data-n49pick="'+esc(n)+'"><span>'+esc(n)+'</span><small>'+tag+'　›</small></button>';
   }).join('')||'<p>候補がありません。拡大入力では新しい種目名を直接入力できます。</p>';
   q('List').scrollTop=0;
  }
  const leave=()=>dlg.close();
  dlg.onclose=()=>{window.removeEventListener('hashchange',leave);dlg.remove()};
  window.addEventListener('hashchange',leave);
  q('Close').onclick=leave;q('Query').oninput=show;
  q('List').onclick=e=>{
   const row=e.target.closest('[data-n49pick]');if(!row||!safe())return;
   const n=row.dataset.n49pick;
   if(n!==name()&&!abandon())return;
   if(n!==name())ntAdd({n,k:'',s:[]});
   leave();
  };
  show();dlg.showModal();
 };
 page.addEventListener('click',e=>{
  const hit=e.target.closest('a,button');
  if(!hit||hit.closest('#n73Status')||hit.dataset.nt?.startsWith('go:')||hit.id==='n64Open'||hit.id==='n71Launch'||hit.id==='n67Ref'||hit.hasAttribute('data-n58-open')||!pending()||(hit.closest('#n49Numbers,#n49Methods')&&!hit.hasAttribute('data-nt'))||hit===q('Pick'))return;
  if(hit===$('ntSave')){
   e.stopPropagation();e.preventDefault();msg('未追加の数字があります。「追加」を押すか入力を取り消してください。');return;
  }
  if(!abandon()){e.stopPropagation();e.preventDefault()}
 },true);
 return {sync,pending,abandon,resume};
}
function ntDraw() {
  const b = $("ntBox"); if (!b) return; const t = today(), old = ntList.filter(x => x < ntD).pop(), next = ntList.find(x => x > ntD) || (ntD < t ? t : 0), has = ntHand();
  b.innerHTML = `${nt31Styles}${nt37Style}<div class="sec ntsec"><div class="nthead"><button class="btn" type="button" data-nt="go:${old || ""}" aria-label="前のページ"${old ? "" : " disabled"}>‹</button><label>${ntD === t ? "今日 " : ""}${dstr(ntD)}<input type="date" id="ntDay" value="${isoOf(ntD)}" max="${isoOf(t)}" aria-label="日付を選ぶ"></label><button class="btn" type="button" data-nt="go:${next || ""}" aria-label="次のページ"${next ? "" : " disabled"}>›</button></div>
  ${ink35.entry(ntD)}<div class="n31head"><button class="btn main" type="button" data-nt="wide:1">連続・拡大入力</button><button class="chip" type="button" data-tools="sets">まとめ入力</button><a class="chip" href="#past">履歴</a></div>
   <style>
    #n41Dock{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:6px 0}
    #n41Dock[hidden]{display:none}
    #n41Dock button{background:#e1f1eb;color:#104e43;padding:9px 5px;border-radius:12px;font-size:14px;min-height:43px;line-height:1.4;font-weight:650;touch-action:manipulation}
    #n41Dock button.i41bad{background:#ffe5a5;color:#5e3b18}
    #n41Dock button[disabled]{display:none}
    #n41Dock button:only-child{grid-column:1/-1}
   </style><div id="n41Dock"></div>
  <div id="n47Dock" hidden></div><div id="nt32Tools"></div><div class="ntlist" id="ntLabels"></div><div id="ntSum"></div>
  <div class="ntdock" id="ntDock"><p id="ntOut" role="status">${esc(ntMsg)}</p><button type="button" class="btn" id="n37Retry" hidden>この画面だけに未保存の変更があります ・ 再保存</button><div id="n37Here" hidden></div><div class="ntstrip" id="ntStrip"></div><div class="ntpad"><canvas id="ntInk" aria-label="手書きする所"></canvas><p class="nthint">種目を選び、1行で書く<br><b>重量 × 回数</b></p></div>
  <div class="ntbar"><button class="btn" type="button" data-nt="undo:1">戻す</button><button class="btn" type="button" data-nt="same:1" id="ntSame">前と同じ</button><button class="btn main" type="button" data-nt="save:1" id="ntSave"></button></div></div></div>
  <div class="sec"><details class="term"><summary>読みちがいを減らす</summary><p>0〜9を1回ずつ書くと、あなたの数字の形を覚えます。</p><button class="btn" type="button" data-nt="teach:1">数字を教える</button><p class="note" style="margin-top:10px">読みちがいは、上の行を押すと直せます。直した字も覚えて、次から読みやすくなります。</p>${has.c.length + has.w.length ? `<button class="link" type="button" data-nt="forget:1">覚えた字を消す</button>` : ""}</details>
  <details class="term"><summary>書き方の見本</summary><p><b>100×3</b>　→　100kg×3回</p><p><b>62.5×8</b>　→　62.5kg×8回</p><p><b>80×10×3</b>　→　80kg×10回を3セット</p><p><b>15回</b>　→　重さなしで15回</p><p><b>ドロップ 90×1</b>　→　前のセットのドロップ</p><p><b>アップ 40×10</b>　→　アップのセット</p><p><b>ベンチ</b>　→　ベンチプレス（種目は、マスの上のボタンでも入ります）</p></details>
  <p class="note" style="margin-top:12px">読み取りは、このスマホの中だけでします。書いたものは、どこにも送りません。手書きのページと覚えた字はこの端末だけに残り、引き継ぎコードには入りません。履歴に保存した分は、ふつうのトレの記録として引き継げます。</p></div>`; ntMsg = "";
  nt49=nt49Setup();
  ntSize(); ntLabels(); ntStrip();nt37RetryUI();ntDraft73.mount();
}
let ntCx = null, ntW = 0;
function ntSize() { const c = $("ntInk"); if (!c?.clientWidth) return; const r = Math.min(3, devicePixelRatio || 1); ntW = c.clientWidth; c.width = Math.round(ntW * r); c.height = Math.round(c.clientHeight * r); ntCx = c.getContext("2d"); ntPaint(); }
function ntPaint() {
  if (!ntCx || !$("ntInk")) return; const k = ntCx.canvas.width / NTU, st = getComputedStyle($("ntInk")), h = ntCx.canvas.height / k; ntCx.setTransform(k, 0, 0, k, 0, 0); ntCx.clearRect(0, 0, NTU, h); ntCx.lineCap = ntCx.lineJoin = "round";
  ntCx.strokeStyle = st.getPropertyValue("--line"); ntCx.lineWidth = 3; ntCx.beginPath(); ntCx.moveTo(40, h * .84); ntCx.lineTo(NTU - 40, h * .84); ntCx.stroke();
  ntCx.strokeStyle = ntCx.fillStyle = st.color; ntCx.lineWidth = 13; ntPad.forEach(s => ntStroke(s, 0)); const e = document.querySelector(".nthint"); if (e) e.hidden = ntPad.length > 0 || !!ntS;
}
function ntStroke(s, from) { ntCx.beginPath(); if (s.length === 1) { ntCx.arc(s[0][0], s[0][1], 7, 0, 7); ntCx.fill(); return; } ntCx.moveTo(...s[Math.max(0, from - 1)]); for (let i = Math.max(1, from); i < s.length; i++) ntCx.lineTo(...s[i]); ntCx.stroke(); }
// いちばん下の行が、マスのすぐ上に見えるように動かす
function ntSee() {
 if($('n49Pick'))return;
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
  return { n: k ? "" : x.n, k, s, cand, v: x.v, soft: !!x.soft73 || x.v > (x.n ? .33 : .28) || s.some(a => a[0] > 250) || !!(y && y.v - x.v < .012 && x.n) };
}
const ntAll = () => { ntRow = []; for (let i = 0; i < ntMany(); i++) ntRead(i); };
const ntBox4=st=>{
 let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;
 for(const line of st)for(const [x,y] of line){a=Math.min(x,a);b=Math.min(y,b);c=Math.max(x,c);d=Math.max(y,d)}
 return [a,b,c,d];
};
// 2行に分けて書いてあれば、上下に分ける
function ntSplit(st) {
  const g = []; st.map(s => ({ s, b: ntBox4([s]) })).sort((a, b) => a.b[1] - b.b[1]).forEach(o => { const l = g[g.length - 1]; if (l && o.b[1] <= l.u) { l.x.push(o.s); l.u = Math.max(l.u, o.b[3]); } else g.push({ x: [o.s], u: o.b[3] }); }); if (g.length < 2) return [st];
  const [, t, , u] = ntBox4(st); return g.every(l => { const [a, b, c, d] = ntBox4(l.x); return d - b > (u - t) * .25 && c - a > (d - b) * 1.2; }) ? g.map(l => st.filter(s => l.x.includes(s))) : [st];
}
// マスに書いた線を、ページの1行の大きさにそろえる
function ntNorm(st) { const [a, b, c, d] = ntBox4(st), k = Math.min(133 / Math.max(1, d - b), 960 / Math.max(1, c - a), 3), f = v => Math.round(v * 10) / 10; return st.map(s => ntThin(s.map(([x, y]) => [f((x - a) * k + 20), f((y - b) * k + 26)]), 5)); }
const ntText = (r, cur) => [r.n || "", r.k === "d" ? "ドロップ" : r.k === "u" ? "アップ" : tech66.label(r.k), r.s.length ? ntSets(r, r.n || cur) : ""].filter(Boolean).join("　");
const ntCur = () => { for (let i = ntMany() - 1; i >= 0; i--) if (ntRow[i] && ntRow[i].n && !ntRow[i].skip) return ntRow[i].n; return ""; };
function ntLook() {
  clearTimeout(ntWait); const cur = ntCur(); ntLines = ntPad.length ? ntSplit(ntPad).map(p => { const st = ntNorm(p), r = inkLine(st, NTINK, ntWords, 8, ntWhole), c = [], v = r && r.xs[0] ? r.xs[0].v : 9; (r ? r.xs : []).forEach((x, i) => { const t = x.v < v + .12 ? ntTake({ xs: r.xs.slice(i) }) : { bad: 1 }; if (!t.bad && !c.some(o => ntText(o, cur) === ntText(t, cur))) c.push(t); }); return { st, r: ntTake(r), c: c.slice(0, 4) }; }) : [];
  const sure = ntLines.length && ntLines.every(l => !l.r.bad && !l.r.soft); ntStrip(sure && !ntSlow); if (sure && !ntSlow && !ntLines.some(l=>l.r.s.some(a=>a[0]===0)) && ink35.delay()>=0) ntWait = setTimeout(() => ntCommit(), ink35.delay() || (ntLines.some(l => l.r.s.length) ? 1900 : 2300));
}
// マスの上の帯：書く前は種目のボタン、書いたあとは読み取った文字
function ntStrip(auto) {
  const o = $("ntStrip"); if (!o) return; const cur = ntCur(), b = (k, l, c = "") => `<button class="chip${c}" type="button" data-nt="${k}">${l}</button>`;
  if (!ntPad.length) { const seen=nt31Names(),leaders=cur&&nt37Pool(cur).length?sequence72.next(cur,nt31Group().map(g=>g.name),ntD):[];
    o.innerHTML = [...new Set(leaders.length?leaders:seen)].filter(n => n !== cur).slice(0,14).map(n=>leaders.includes(n)?b("name:"+esc(n),'<small>次の候補</small>'+esc(n),' next72'):b("name:"+esc(n),esc(n))).join("") + b("other:1", "ほかの種目"); o.scrollLeft = 0; return; }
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
function ntDone() { ntT = Date.now(); ntAsk = false; ntSay(""); ntPaint(); ntLabels(); ntStrip(); ntKeep(); ntDraft73.remember(ntPad);ntSee(); }
function ntAdd(f) { ntNow(); if(ntPad.length)return; let i = ntMany(); const l = ntRow[i - 1]; if (f.n && !f.s.length && l && l.n && !l.s.length && !ntOf(i - 1).length) i--; if (i >= NTMAX) { ntSay("このページはいっぱいです。"); return; } ntP.fix[i] = { c: 0, n: f.n, k: f.k, s: f.s }; ntRead(i); ntDone(); }
function ntUndo() {
  nt37Tap={};
  clearTimeout(ntWait); clearTimeout(ntSoon.t); ntSlow = true; if (ntPad.length) { ntPad.pop(); ntLines = []; ntPaint(); ntLook(); ntDraft73.remember(ntPad);return; }
  const i = ntMany() - 1; if (i < 0) return; const st = ntOf(i); ntP.st = ntP.st.filter(s => ntRowOf(s) !== i); delete ntP.fix[i]; ntRow.length = i; if (st.length) { const [a, b, c, d] = ntBox4(st), h = ntCx ? ntCx.canvas.height / ntCx.canvas.width * NTU : 400, k = Math.min(h * .6 / Math.max(1, d - b), 900 / Math.max(1, c - a), 3); ntPad = st.map(s => s.map(([x, y]) => [(x - a) * k + 50, (y - b) * k + h * .2])); } ntDone(); ntSlow = true; if (ntPad.length) ntLook();
}
// 行をつないで、種目とセットにする。戻り値は [種目, セット] の一覧
function ntItems(source=ntRow) {
  const xs = []; let cur = null, lost = 0; source.forEach(r => { if (!r || r.bad || r.skip) return; if (r.n) { cur = xs.find(e => e[0] === r.n); if (!cur) xs.push(cur = [r.n, []]); } if (!r.s.length) return; if (!cur) { lost++; return; }
    r.s.forEach(([w, n]) => { const l = cur[1][cur[1].length - 1]; if (r.k === "d" && l && l[2] !== "u" && (!l[2] || l[2][0] === "d")) { if (!l[2]) l[2] = ["d", []]; if (l[2][1].length < 5) l[2][1].push([w, n]); } else cur[1].push(tech66.set(w,n,r.k)); }); }); return { xs: xs.filter(e => e[1].length), lost };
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
    if (!r || !r.bad && !r.skip && !r.n && !r.s.length) return ""; if (r.n) { cur = r.n; no = 0; } const q = r.bad || r.soft && !r.ok, st = ntOf(i), set = r.skip || r.bad ? "" : ntSets(r, cur), a = r.k === "d" ? "ドロップ" : r.k === "u" ? "アップ" : set ? tech66.label(r.k,++no) : ""; if (!r.k && r.s.length > 1) no += r.s.length - 1;
    return `<button type="button" data-nt="fix:${i}" class="${r.n ? "n" : ""}${q ? " q" : ""}" aria-label="${i + 1}行目を直す"><span>${r.skip ? "読まない行" : r.bad ? "読めませんでした" : (r.n ? `<b>${esc(r.n)}</b>` : "") + (set ? `<em><small>${a}</small>${set}</em>` : "") + (!cur && r.s.length ? "<small>（上に種目の名前を）</small>" : "")}</span>${q ? "<i>合ってる？</i>" : ""}${st.length ? ntMini(st) : ""}</button>`;
  }).join("") || `<p class="ntempty">種目のボタンを押して、重さ×回数を書いてください。<br>1行ずつ、ここに文字でならびます。</p>`;
  const { xs, lost } = ntItems(), sv = $("ntSave"), done = ntP.sig && ntP.sig === JSON.stringify(xs) && logs().some(l => l.id === ntP.id && l.d===ntD && l.k==="g" && JSON.stringify(l.x.map(e=>[e[0],e[1]]))===ntP.sig); sv.textContent = ntAsk ? "上書きする" : done ? "記録に入っています" : ntP.id && logs().some(l => l.id === ntP.id) ? "記録を書き直す" : "記録に入れる"; sv.disabled = !xs.length || done; $("ntSame").disabled = !ntRow.some(r => r && !r.bad && !r.skip && r.s.length);
  nt31Rows(b,b.innerHTML); nt32Tools();ink35.last();nt37Dock();nt41.dock();nt47.dock();
  nt49?.sync();
  const prev=$('ink35last'),apply=prev?.onclick;
  if(prev?.querySelector('button')&&apply)prev.onclick=e=>{
    const b=e.target.closest('button');if(!b||ntPad.length||ntS)return apply(e);
    if(confirm(ntCur()+' に '+b.textContent+' を1セット追記しますか？'))apply(e);
  };
  $("ntSum").innerHTML = lost || done ? `<div class="ntsum">${lost ? `<p class="note">種目の名前がない行は、記録に入りません。</p>` : ""}${done ? `<button class="chip" type="button" data-nt="save:1" id="nt44view">反映内容を確認</button><button type="button" data-tools="day32" data-d32="${ntD}">この日の記録・ストーリー</button><a class="link" href="#past" data-ty="past:sum">記録を見る</a>` : ""}</div>` : "";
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
  const n = ntS.p.length; (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(v => { const p = ntXY(v), l = ntS.p[ntS.p.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 2.3 && ntS.p.length<1200) ntS.p.push(p); }); if(ntS.p.length>n){
   ntStroke(ntS.p,n);
   const t=performance.now();
   if(!ntS.t73||t-ntS.t73>180){ntS.t73=t||1;ntDraft73.remember([...ntPad,ntS.p])}
  }
});
function ntUp(e) {
  const s = ntS; if (!s || s.id !== e.pointerId) return; ntS = null; if (!$("ntInk") || e.type!=="pointerup") {
    if(s.p.length>1){ntPad.push(s.p);ntLines=[]}ntDraft73.freeze();ntPaint();return;
  }
  const end=ntXY(e),last=s.p.at(-1);if(Math.hypot(last[0]-end[0],last[1]-end[1])>1){s.p.push(end);ntStroke(s.p,s.p.length-1)}if (s.p.length === 1) ntStroke(s.p, 0); ntPad.push(s.p); ntDraft73.remember(ntPad); if (ntPad.length === 1) { ntLines = []; ntStrip(); } ntSoon();
}
document.addEventListener("pointerup", ntUp); document.addEventListener("pointercancel", ntUp);
document.addEventListener("lostpointercapture", ntUp);
addEventListener("pagehide",ntDraft73.freeze);
document.addEventListener("visibilitychange",()=>{
 if(document.hidden)ntDraft73.freeze();
 else if(location.hash==='#note'&&ntPad.length&&!ntS&&$('ntInk')){ntSlow=true;ntPaint();ntLook()}
});
window.addEventListener('hashchange',()=>{
 if(location.hash==='#note')return;
 ntDraft73.freeze();ntPad=[];ntLines=[];
});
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
  <div class="btns">${[["", "ふつう"], ["d", "ドロップ"], ["u", "アップ"]].map(([k, l]) => chip("fk", k, l, f.k === k)).join("")}</div>${tech66.decode(f.k)?'<p class="note">'+tech66.label(f.k)+'を維持します。変更は「補助・ドロップ・休憩」から。</p>':""}<p id="ntFout" role="status"></p><button class="btn main" type="button" data-nt="put:1">これで直す</button><div class="btns"><button class="link" type="button" data-nt="skip:1">この行は読まない</button><button class="link" type="button" data-nt="wipe:1">この行を消す</button></div></div>`;
  if (!sheet.open) sheet.showModal(); ntHits(); const c = $("ntMini"); if (!c) return; const w = c.width = 640, st = ntOf(f.i), x = c.getContext("2d"); x.scale(w / NTU, w / NTU); x.translate(0, -f.i * NTROW); x.strokeStyle = getComputedStyle(sheet).color; x.lineWidth = 9; x.lineCap = x.lineJoin = "round"; st.forEach(s => { x.beginPath(); x.moveTo(...s[0]); s.forEach(p => x.lineTo(...p)); if (s.length === 1) x.lineTo(s[0][0] + 1, s[0][1]); x.stroke(); });
}
function ntHits() { const q = kata(ntFx.find), o = $("ntHits"); if (!o) return; const xs = q&&window.choose66 ? window.choose66.search(nt31Names(),ntFx.find).slice(0,8) : q ? [...new Set([...LIB.filter(e => kata(e.n + e.sub).includes(q)).map(e => e.n), ...Object.keys(ownMoves()).filter(n => kata(n).includes(q))])].slice(0, 8) : [], me = ntFx.find.trim(); o.innerHTML = xs.map(n => `<button class="chip" type="button" data-nt="fn:${esc(n)}">${esc(window.choose66?.label(n)||n)}</button>`).join("") + (me && !xs.includes(me) ? `<button class="chip tool" type="button" data-nt="fn:${esc(me)}">「${esc(me)}」のまま使う</button>` : ""); }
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
  if($("n44")||$("n41")||$("n30")||$("n32Modal")||ntS||!ntP||location.hash!=="#note")return;
  ntNow();
  if(ntPad.length)return;
  const {xs,lost}=ntItems();
  if(lost||ntRow.some(r=>r&&!r.skip&&(r.bad||r.soft&&!r.ok))||nt32Groups().error){
    ntSay("未確認の行があります。先に筆跡を確認してください。");
    nt41.open(false);return;
  }
  if(xs.length)nt44.open();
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
  else if (k === "go") { if(v)ntDraft73.go(+v); }
  else if (k === "undo") ntUndo();
  else if (k === "clear") { clearTimeout(ntWait); ntPad = []; ntLines = []; ntPaint(); ntStrip(); ntDraft73.remember(null); }
  else if (k === "take") ntCommit(+v);
  else if (k === "hand") { clearTimeout(ntWait); const i = ntCommit(); if (i >= 0) ntFix(i); }
  else if (k === "name") ntAdd({ n: v, k: "", s: [] });
  else if (k === "other") { ntNow(); const i = ntMany(); if (i < NTMAX) { ntRow[i] = { n: "", k: "", s: [], cand: [], ok: 1 }; ntFix(i); if (ntFx) $("ntFind").focus(); } }
  else if (k === "same") {
    if(ntS||ntPad.length||nt37Unclear())return ntSay('書きかけの行を先に確認してください。');
    const item=nt37Pool(ntCur()).at(-1);
    if(item&&item.k!=='d'&&!nt37Rapid('same:'+ntCur()))ntAdd({n:'',k:item.k==='u'?'u':'',s:[[item.w,item.x]]});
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
document.addEventListener("change",e=>{
 if(e.target.id!=="ntDay")return;
 const d=dayOf(e.target.value);
 if(within(d,18000,today()))ntDraft73.go(d);else e.target.value=isoOf(ntD);
});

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
 <div class="n30line"><b id="n30Prompt"></b><button type="button" id="n37Single" hidden></button>${b('Zoom','拡大')}</div>
 <canvas id="n30Canvas" aria-label="手書き数字欄"></canvas>
 <div class="n30line" id="n30Choices" aria-live="polite"></div>
 <div id="n30Correct35" hidden></div>
 <div class="n30line">${b('Undo','1画戻す')}${b('Clear','消す')}${b('Body','自重')}${b('Next','回数へ')}</div>
 <div class="n30line"><label for="n30Typed" id="n30Edit"></label><input id="n30Typed" maxlength="6" inputmode="decimal" autocomplete="off" style="flex:1"><select id="n30Count" aria-label="セット数">${Array.from({length:20},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'セット</option>').join('')}</select></div>
 <div id="n30Status" role="status"></div>
 <div id="n30Flow"></div><div id="n30Tune35" hidden></div>
 <small id="n37Return"></small>
 <small class="n37Quiet">「ノートに追加」した後「履歴に保存」で反映。回数ボタンは1タップで1セット追加します。</small>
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
   try{canvas.setPointerCapture(e.pointerId)}catch{}
   penStash={text:current().text,opts:current().opts};stroke={id:e.pointerId,line:[point(e)]};current().st.push(stroke.line);get('Add').disabled=true;get('Save').disabled=true;paint();
 };
 canvas.onpointermove=e=>{
   if(stroke?.id!==e.pointerId)return;
   const line=stroke.line,[x,y]=point(e),[a,b]=line.at(-1);
   if(line.length<750&&Math.hypot(x-a,y-b)>.0015){line.push([x,y]);paint()}
 };
 canvas.onpointerup=e=>{if(e.pointerId===stroke?.id){canvas.onpointermove(e);stroke=null;read()}};
 function finishInk73(){
   if(!stroke)return;
   const keep=stroke.line.length>1;stroke=null;
   if(keep)read();else{current().st.pop();Object.assign(current(),penStash);paint();refresh()}
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===stroke?.id)finishInk73()};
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
 const wide73=ntMode73.slot('mp-wide73:'+date);
 function cache37(){
  if(!modal.open||writing||stroke||date!==ntD||page!==ntP)return;
  const pending=anyUnsaved(),data=pending?{day:date,name:name.value,count:+get('Count').value,fields,at,held,warm,lock:lock.checked}:null;
  const record=pending?JSON.stringify(data):'';
  const conflict=!wide73.current();
  if(!conflict&&(record!==cachedDraft||volatile)){
    const result=wide73.save(data);
    if(result>=0){
      cachedDraft=record;volatile=result===0;
      if(!volatile||!pending)try{sessionStorage.removeItem(nt37DraftKey(date))}catch{}
      if(typeof ntDraft73!=='undefined')ntDraft73.links?.();
    }
  }
  const box=$37('Draft');
  box.hidden=!conflict&&!volatile&&(!pending||!restored);
  $37('Memo').textContent=conflict?'別の画面で下書きが変わりました。ここからは上書きできません。':volatile?'端末への保存に失敗しました。閉じる前にノートへ追加してください。':'この日の下書きを再開しました。まだノートには入っていません。';
  $37('Return').textContent=conflict||volatile?'':pending?'拡大入力の下書きをこの端末に自動保存しました。':'';
  if(conflict)get('Add').disabled=true;
 }
 lock.onchange=cache37;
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
   if(!wide73.current())return status37('別の画面で下書きが変わりました。開き直して確認してください。');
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
 if(window.choose66){
   const btn=document.createElement('button');btn.id='n30Choose66';btn.type='button';btn.textContent='部位から選ぶ';btn.setAttribute('aria-haspopup','dialog');
   get('NamesQuick').prepend(btn);
   btn.onclick=()=>{if(!stroke)window.choose66.open(cleanName(),(n,save)=>{
     if(!modal.open||ntD!==date||ntP!==page||stroke)return false;
     if(n!==cleanName()&&anyUnsaved()&&!confirm('未追加の数字をリセットして種目を変えますか？'))return false;
     if(save&&!save())return false;
     if(n!==cleanName())setName(n);
     return true;
   },true)};
 }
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
   if(!anyUnsaved()||!volatile&&wide73.current()||confirm("端末に保存できていません。この入力画面を閉じますか？"))exit();
 };
 get("Exit").onclick=requestClose;modal.oncancel=e=>{e.preventDefault();requestClose()};
 const leaving73=()=>{finishInk73();if(location.hash!=='#note')exit()};
 const hiding73=()=>{if(document.hidden)finishInk73()};
 window.addEventListener('pagehide',finishInk73);
 document.addEventListener('visibilitychange',hiding73);
 window.addEventListener("hashchange",leaving73);
 modal.onclose=()=>{window.removeEventListener('pagehide',finishInk73);document.removeEventListener('visibilitychange',hiding73);window.removeEventListener('hashchange',leaving73);preview?.close();obs.disconnect();modal.remove();if(location.hash==="#note"){nt37Dock();ntSee()}};
 const lastPair=last();
 if(lastPair){held=String(lastPair[0]);fields[0].text=held;at=1}
 const pending=nt37GetDraft(date);
 if(pending)restore37(pending);
 size();refresh();
 if(startRef&&(!pending||cleanName()===ntCur()))open37();
}

const nt41=(()=>{
    // 手書き原本と前回の数値は参照専用。変更するのは、確認画面で選択された日付のノートだけ。
    const deep=v=>JSON.parse(JSON.stringify(v));
    const safe=s=>esc(String(s));
    const text=(r,name)=>!r||r.bad?"読み取りなし":r.skip?"対象外":r.s.length?[r.k==="u"?"アップ":r.k==="d"?"ドロップ":tech66.label(r.k),ntSets(r,name)].filter(Boolean).join(" "):"種目の見出し";
    function pageRows(){
      const rows=[];
      for(let i=0;i<ntMany();i++){
        const r=ntRow[i];if(!r)continue;
        rows.push({i,n:r.n||"",k:r.k||"",s:r.s.map(z=>z.slice()),cand:r.cand||[],bad:!!r.bad,soft:!!r.soft&&!r.ok,skip:!!r.skip});
      }
      return rows;
    }
    // 所属先を行の並びから引き直す。確定済みの既存行も数値の取り違えを目視できる。
    function scan(rows,past){
      const tails=new Map(),cache=new Map();
      let current="";
      return rows.map((r,i)=>{
        const prior=current;
        let why="",tip="";
        if(!r.skip){
          if(r.n)current=r.n;
          if(r.bad)why="筆跡を読めませんでした";
          else if(r.soft)why="読み取り候補を確認";
          else if(!current&&r.s.length)why="種目を指定してください";
          let tail=tails.get(current);
          for(const [w,x] of r.s){
            if(r.k==="d"){
              if(!tail||tail.kind==="u")why=why||"ドロップの前に本番セットが必要です";
              else if(++tail.drops>5)why=why||"ドロップは本番1組につき5回までです";
            }else{
              tail={drops:0,kind:r.k};tails.set(current,tail);
            }
            if(!past||why||r.k==="d"||!current)continue;
            const key=current+"\n"+r.k;
            if(!cache.has(key)){
              const match=nt37Past(current,past).map(l=>l.sets.filter(s=>nt37Can(s)&&(s[2]||"")===r.k)).find(v=>v.length)||[];
              cache.set(key,match);
            }
            const old=cache.get(key);
            if(old.length){
              const flags=(v,j)=>v>0&&old.every(z=>z[j]>0&&(v/z[j]>=5||z[j]/v>=5));
              if(flags(w,0))tip="前回と重量の桁が違うかも";
              else if(flags(x,1))tip="前回と回数・時間に大きな差";
            }
          }
        }
        return {i,r,prior,name:r.skip?r.n:current,why,tip};
      });
    }
    function sessions(){
      const out=[];
      const records=logs().filter(l=>l.k==="g"&&l.d<ntD).reverse().sort((a,b)=>b.d-a.d);
      for(const l of records){
        const rows=[];
        let unsupported=0;
        for(const [n,sets] of l.x){
          for(const p of sets){
            if(!nt37Can(p)){unsupported++;continue}
            rows.push({i:rows.length,n,k:p[2]||"",s:[[p[0],p[1]]],cand:[]});
          }
        }
        if(!rows.length)continue;
        out.push({l,rows:rows.slice(0,NTMAX),unsupported,over:Math.max(0,rows.length-NTMAX)});
        if(out.length===20)break;
      }
      return out;
    }
    const button=(k,t,c="",attrs="")=>`<button type="button" data-ink41="${safe(k)}" class="${c}" ${attrs}>${t}</button>`;
    function dock(){
      const root=$("n41Dock");if(!root)return;
      const rows=pageRows(),bad=scan(rows).filter(n=>n.why).length;
      const count=rows.length;
      root.innerHTML=button("past","前回から書く","",logs().some(l=>l.k==="g"&&l.d<ntD&&l.x.some(z=>z[1].some(nt37Can)))?"":"disabled")
        +button("check",bad?`${bad}行を確認する`:"筆跡を確認",bad?"i41bad":"",count?"":"disabled");
      const buttons=[...root.querySelectorAll("button:not(:disabled)")];
      root.hidden=!buttons.length;
      if(buttons.length===1)buttons[0].style.gridColumn="1/-1";
      root.onclick=e=>{
        const b=e.target.closest("[data-ink41]");if(b)open(b.dataset.ink41==="past");
      };
    }
    const valid=(v,w)=>w?/^\d{1,3}(\.\d\d?)?$/.test(v)&&+v<=999.99:/^\d{1,3}$/.test(v)&&+v>=1;
    const clean=v=>String(v??"").normalize("NFKC").trim();
    function handwriting(st,r){
      if(!st.length||st.length>64)return [];
      // 種目名を含む行は、通常の読み取りで名前と分かれた数字の部分だけを比較する。
      if((r.n||r.k)&&st.length>2){
        const read=inkLine(st,NTINK,ntWords,8,ntWhole);
        const match=read?.xs.find(a=>a.n===(r.k?"="+r.k:r.n)&&a.start41>0);
        if(match)st=read.G.S.slice(match.start41).map(x=>x.s);
      }
      return inkChoices41(st);
    }
    function entry(ink,start,name){
      const u=unitOf(name);
      return ink.map(({w,r,q},j)=>button(start+":"+j,(w?w+"×":"自重 ")+r+u+(q>1?" × "+q+"組":""))).join("");
    }
    function shape(r){return {n:r.n||"",k:r.k||"",s:deep(r.s),skip:!!r.skip}}
    function normalize(r){
      const s=r.s.map(([w,x])=>[clean(w),clean(x)]);
      if(s.some(([w,x])=>!valid(w||"0",true)||!valid(x,false)))return null;
      return {...shape(r),n:r.n.trim(),s:s.map(([w,x])=>[+w,+x])};
    }
    const css=`#n41{margin:auto;padding:0;width:min(510px,calc(100vw - 12px));height:min(95vh,950px);height:min(95dvh,950px);max-width:none;max-height:96dvh;border:none;border-radius:20px;background:#f5f9f7;color:#153e39;box-shadow:0 16px 70px #102b4066;overflow:hidden;line-height:1.52;font-size:14px;color-scheme:light}
#n41[open]{display:flex;flex-direction:column}
#n41::backdrop{background:#051f21af}
#n41 *{box-sizing:border-box;min-width:0;max-width:100%;overflow-wrap:anywhere}
#n41 input,#n41 select,#n41 button{min-height:43px;border-radius:11px;border:1px solid transparent;outline-offset:2px;font:600 14px/1.34 system-ui;color:#17483e;cursor:pointer;padding:7px;background:#e4efea;touch-action:manipulation;margin:0}
#n41 input,#n41 select{font-size:16px;font-weight:500;background:white;border-color:#bfd5ce;display:block;width:100%}
#n41 button:disabled{opacity:.46;cursor:default}
#n41 button[aria-pressed=true],#n41 button.i41main{background:#115849;color:white}
#n41 label,#n41 p,#n41 small{display:block;margin:4px 0;color:#45645e;font-size:13px}
#n41 header,#n41 footer{position:static;display:flex;justify-content:space-between;align-items:center;padding:6px 12px;min-height:0;background:white;box-shadow:none;flex:none;border-bottom:1px solid #d6e4de}
#n41 header b{color:#163f3a;font-size:17px}
#n41 footer{border-top:1px solid #d6e4de;display:block;padding-bottom:max(7px,env(safe-area-inset-bottom));border-bottom:none}
#n41Body{overflow:hidden auto;overscroll-behavior:contain;min-height:0;flex:1;padding:7px 13px 18px;scroll-padding:12px}
#n41Msg:not(:empty){padding:8px 12px;font-size:13px;color:#614015;background:#fff1c9;overflow:auto;max-height:18vh}
#n41 .i41line{display:flex;justify-content:space-between;gap:5px;align-items:center;margin:5px 0}
#n41 .i41line>button{flex:1}
#n41 button.i41sm{flex:none;min-height:36px;padding:5px 10px;font-size:13px}
#n41 .i41line>button.i41main{flex:2.6;min-height:48px}
#n41 .i41line>button.i41review{flex:none;padding:6px 11px;font-size:13px;background:#dcf58e;color:#284617}
#n41 .i41line>button.i41review:disabled{background:#eef4eb;color:#496158;opacity:1}
#n41 button.i41full{width:100%;margin-block:4px}
#n41 .i41bar{text-align:left;color:#365f54;font-size:13px}
#n41 .i41bar select{padding:7px 4px}
#n41 .i41nav{display:grid;grid-template-columns:45px minmax(0,1fr) 45px;gap:5px;margin-bottom:8px}
#n41 .i41nav button{font-size:24px;padding:0;line-height:1}
#n41 .i41bar label{font-size:12px;margin-top:0}
#n41 .i41bar b{color:#145a50}
#n41Count{white-space:nowrap}
#n41 section{padding:0}#n41 .i41field{overflow:visible;max-height:none}
#n41 .i41ink{display:block;color:white;background:linear-gradient(125deg,#102f38,#165853);border-radius:16px;margin:7px 0;padding:10px 13px 12px}
#n41 .i41ink strong{font-size:18px;color:white;font-weight:750;line-height:1.35}
#n41 .i41ink p,#n41 .i41ink small{color:#d5eeea;margin:4px 0;font-size:13px}
#n41 .i41ink small{font-size:12px}
#n41 .i41ink p b{font-weight:700;font-size:16px;color:#dcff99}
#n41 .i41ink em{font-style:normal;background:#ffffff21;color:#e3f3ed;padding:3px 8px;border-radius:8px;font-size:12px;flex:none}
#n41 .i41warn{font-size:13px;color:#ffde87}
#n41 .i41caution{padding:8px 11px;background:#fff0c7;border-radius:12px;color:#644315}
#n41 .i41sample{display:block;position:relative;margin:7px 0;padding:8px;width:100%;background:#faf9f0;background-image:linear-gradient(#8eadb323 1px,transparent 1px),linear-gradient(90deg,#8eadb323 1px,transparent 1px);background-size:18px 18px;overflow:hidden}
#n41 .i41sample svg{display:block;width:100%;height:61px;fill:none;stroke:#13353e;stroke-width:8;stroke-linecap:round;stroke-linejoin:round}
#n41 .i41sample[aria-pressed=true] svg{height:131px}
#n41 .i41sample:after{content:"＋";position:absolute;top:0;left:1px;background:#edf2ebe8;border-radius:5px;color:#246756;font-size:15px;padding:2px 5px}
#n41 .i41sample[aria-pressed=true]:after{content:"−"}
#n41 details{margin:5px 0;padding:4px 9px;background:white;border:1px solid #dae6df;border-radius:13px}
#n41 summary{cursor:pointer;font-size:14px;line-height:1.5;min-height:36px;padding:7px 0;color:#164d44;font-weight:650}
#n41 summary span{font-weight:400;color:#4c6862;font-size:13px}
#n41 .i41rail{display:flex;gap:5px;overflow-x:auto;padding:5px 0;scrollbar-width:thin}
#n41 .i41rail button{white-space:nowrap;flex:none;max-width:none;font-size:14px}
#n41 .i41pair{display:grid;grid-template-columns:1fr 18px 1fr;align-items:center;gap:5px;margin:4px 0}
#n41 .i41pair b{text-align:center;font-size:20px}
#n41 .i41pair input{font-size:24px;text-align:center;color:#113f38;font-weight:700;padding:7px 2px;min-height:48px;font-variant-numeric:tabular-nums}
#n41 .i41pair label{font-weight:600;margin:0}
#n41 .i41pair div{display:grid;grid-template-columns:1fr 1fr;gap:4px}
#n41 .i41pair button{padding:3px;min-height:41px;font-size:14px}
#n41 .i41entry{padding:8px 9px;display:grid;grid-template-columns:1fr 50px;align-items:center;gap:6px;background:white;border:1px solid #dae6df;border-radius:14px;margin:7px 0}
#n41 .i41entry button:first-child{background:none;padding:0;text-align:left;font-weight:400}
#n41 .i41entry b{display:block;font-size:15px}
#n41 .i41entry button:last-child{padding-inline:3px}
#n41Pad{display:block;width:100%;aspect-ratio:840/306;border:1px solid #afcfc6;border-radius:10px;touch-action:none;background:linear-gradient(transparent 78%,#c1d6d2 78%,#c1d6d2 79%,transparent 79%),#f7f8ef}
#n41 #n41InkOpts{color:#435f58;min-height:24px;font-size:13px}
@media(max-width:355px){#n41Body{padding-inline:9px}#n41 .i41line>button.i41main{font-size:13px}#n41 .i41ink{padding:8px 10px}#n41 footer{padding-inline:8px}#n41 #n41Mark{font-size:12px}#n41 .i41kind button{font-size:13px}#n41 header b{font-size:16px}}
@media(max-height:660px){#n41 .i41sample svg{height:46px}#n41 .i41ink{padding-block:6px}#n41 footer .i41line{margin:1px 0}#n41 .i41line>button.i41main{min-height:43px}}
`;
    function open(repeat=false){
      if(!ntP||location.hash!=="#note"||$("n41")||$("n30")||$("n32Modal"))return;
      if(ntS||ntPad.length)return ntSay("書きかけの行を先に確認してください。");
      if(repeat&&nt37Unclear())return ntSay("「行を確認する」で読み取りが不明な行を先に直してください。");
      const day=ntD,page=ntP,base=deep(ntP),backup=nt32Backup,seq=ntSeq35;
      const src=repeat?sessions():[],history=logs().filter(l=>l.d<day),names=nt31Names();
      const initial=pageRows(),original=scan(initial,history);
      if(!(repeat?src.length:initial.length))return;
      const dlg=document.createElement("dialog");
      dlg.id="n41";dlg.setAttribute("aria-label",repeat?"前回から書く":"筆跡を確認");
      const q=k=>dlg.querySelector("#n41"+k),btn=button;
      const drafts=new Map(),selected=new Map(),ignored=new Set(),strokes=new Map(),choiceCache=new Map(),moves=[];
      if(!repeat)for(const line of base.st){const i=ntRowOf(line);if(!strokes.has(i))strokes.set(i,[]);strokes.get(i).push(line)}
      let session=0,rows,idx=0,pair=0,scope="",message="",checking=false,busy=false,choice=[],floating=null;
      const row=()=>rows[idx],asIs=()=>drafts.get(idx)||selected.get(idx)||row();
      const staged=()=>[...selected.entries()].sort(([a],[b])=>a-b);
      const projected=()=>repeat?original:scan(rows.map((r,i)=>selected.get(i)||r));
      const before=()=>repeat?row().n:projected()[idx]?.prior||"";
      const effective=()=>asIs().n.trim()||before();
      const beforeTag=(i)=>repeat?rows[i].n:original[i].name;
      const count=()=>[...selected.values()].reduce((s,z)=>s+(z.skip?0:z.s.length),0);
      const isFresh=()=>ntP===page&&ntD===day&&seq===ntSeq35&&location.hash==="#note"&&!ntPad.length&&!ntS;
      const option=(v,label,s)=>`<option value="${v}" ${v===s?"selected":""}>${safe(label)}</option>`;
      const needs=i=>original[i]?.why||original[i]?.tip;
      const slots=()=>rows.map((row,i)=>i).filter(i=>scope==="problem"?needs(i):scope==="work"?rows[i].k!=="u":true);
      function reset(at=0){
        session=at;rows=repeat?src[session].rows:initial;
        scope=!repeat&&original.some((z,i)=>needs(i))?"problem":"";
        idx=slots()[0]||0;pair=0;message="";checking=false;
        selected.clear();drafts.clear();ignored.clear();moves.length=0;
      }
      function switchTo(i,j=0){
        idx=i;pair=j;message="";checking=false;render("top");
      }
      function advance(){
        const list=slots(),at=list.indexOf(idx);
        const next=list.slice(at+1).concat(list.slice(0,at)).find(i=>!selected.has(i)&&!ignored.has(i));
        if(next!==undefined)return switchTo(next);
        if(selected.size)return preview();
        say("この範囲は最後まで確認しました。行を選べば戻れます。");
      }
      function say(text){
        message=text;q("Msg").textContent=message;
      }
      function dirty(){
        return selected.size||drafts.size||floating?.pending();
      }
      function closeNow(){
        window.removeEventListener("hashchange",closeNow);floating?.halt();
        if(dlg.open)dlg.close();dlg.remove();
      }
      function askClose(){
        if(!busy&&(!dirty()||confirm("この画面の未反映分を取り消して閉じますか？ ノートの原本と履歴は変わりません。")))closeNow();
      }
      function labels(){
        const list=slots(),position=list.indexOf(idx),srcText=repeat?src[session]:null;
        const filter=repeat?"本番のみ":"要確認のみ";
        const canFilter=repeat?rows.some(z=>z.k==="u")&&rows.some(z=>!z.k):original.some((z,i)=>needs(i));
        const short=i=>`${selected.has(i)?"✓ ":drafts.has(i)?"編 ":ignored.has(i)?"保 ":!repeat&&needs(i)?"! ":""}${repeat?i+1+"組":rows[i].i+1+"行"}　${beforeTag(i)||"名前なし"} ${rows[i].k==="u"?"・アップ":""}`;
        return `<div class="i41bar">
          ${repeat?`<label>前の練習<select id="n41Session" aria-label="前の練習">${src.map(({l},i)=>option(i,isoOf(l.d)+"　"+l.n,session)).join("")}</select></label>`:""}
          <div class="i41line"><b>${position+1} / ${list.length} ${repeat?"セット":"行"}</b>${canFilter?btn("filter",scope?"すべて表示":filter,"i41sm"):""}<span id="n41Count"></span></div>
          <div class="i41nav">${btn("prev","‹","","aria-label=\"前へ\""+(position?"":" disabled"))}
          <select id="n41Jump" aria-label="行を選択">${list.map(i=>option(i,short(i),idx)).join("")}</select>
          ${btn("next","›","","aria-label=\"次へ\""+(position+1===list.length?" disabled":""))}</div>
          ${repeat&&(srcText.unsupported||srcText.over)?`<small>補助・ドロップ等の対象外 ${srcText.unsupported}組。${srcText.over?"先頭120組まで。":""}</small>`:""}
          ${repeat&&scope&&[...selected.values()].some(z=>z.k==="u")?"<small>表示外の選択済みアップも確認に含めます。</small>":""}
        </div>`;
      }
      function topCard(){
        const r=row(),prior=beforeTag(idx),alert=!repeat&&needs(idx),st=strokes.get(r.i);
        const sets=nt37Past(prior,history)[0]?.sets.filter(p=>nt37Can(p)&&(p[2]||"")===r.k)||[];
        const priorLine=!repeat&&sets.length?`<small>前の練習　${safe(setText(sets.slice(0,3),prior))}${sets.length>3?" ほか":""}</small>`:"";
        const seen=nt37Pool(prior);
        const index=repeat?rows.slice(0,idx+1).filter(z=>z.n===prior&&z.k===r.k).length:0;
        return `<section class="i41ink">
          <div class="i41line"><strong>${safe(prior||"種目が未指定")}</strong><em>${repeat?(r.k==="u"?"アップ ":"本番 ")+index:r.i+1+"行目"}</em></div>
          ${st?.length?`<button type="button" data-ink41="zoom" class="i41sample" aria-label="筆跡を拡大" aria-pressed="false">${ntMini(st).replace("xMaxYMid","xMidYMid")}</button>`:""}
          <p>${repeat?"前回":"元の読み"}　<b>${safe(text(r,prior))}</b></p>${priorLine}
          ${alert?`<div class="i41warn">${safe(alert)}${!original[idx].why?" ・ 目安です":""}</div>`:""}
          ${repeat&&seen.length?`<small>この日のノートに同種目がすでに${seen.length}組あります。</small>`:""}
        </section>`;
      }
      function nameBox(){
        const r=asIs(),n=effective(),prior=before(),current=row();
        const opts=[...new Set([prior,...(current.cand||[]),...names])].filter(Boolean).slice(0,8);
        const open=!n||!repeat&&current.bad&&!r.n;
        const kind=repeat?[["","本番"],["u","アップ"]]:[["","本番"],["u","アップ"],["d","ドロップ"]];
        return `<details id="n41NameBox" ${open?"open":""}><summary><b id="n41Title">${safe(n||"種目を選ぶ")}</b>　<span>${r.n.trim()?"種目を変える":prior?"上の種目を継続":"要指定"}</span></summary>
          <input id="n41Name" maxlength="60" aria-label="種目名" value="${safe(r.n||"")}" placeholder="${safe(prior||"検索または直接入力")}" autocomplete="off">
          <div class="i41rail" id="n41Names">${opts.map(n=>btn("name:"+names.indexOf(n),safe(n),"",`data-title="${safe(n)}"`)).join("")}</div>
          ${!repeat&&prior?btn("inherit","上の種目を継続 ・ "+safe(prior),"i41full"):""}
          ${!repeat&&current.n?"<small>種目を変えると次の見出しまでの行も変わります。変更一覧で確かめられます。</small>":""}
        </details><div class="i41line i41kind">${kind.map(([k,l])=>btn("kind:"+k,l,"",`aria-pressed="${r.k===k}"`)).join("")}</div>`;
      }
      function fieldBox(){
        const r=asIs(),n=effective(),u=unitOf(n),s=r.s[pair]||["",""];
        const multi=r.s.length>1;
        const candidate=choice.length?`<div class="i41rail" aria-label="筆跡からの別候補">${entry(choice,"pick",n)}</div>`:"";
        return `<section class="i41field">
         ${multi?`<small>この行のどの組を直す？</small><div class="i41rail" id="n41Pairs">${r.s.map(([w,x],j)=>btn("pair:"+j,`${j+1}　${safe(w||0)}×${safe(x||"＿")}`,"",`aria-pressed="${pair===j}"`)).join("")}</div>`:""}
         <div class="i41pair">
         <label>重量（kg）<input id="n41W" value="${safe(s[0])}" maxlength="7" inputmode="decimal" placeholder="自重 0"></label><b>×</b>
         <label id="n41Unit">${u==="回"?"回数":"時間（"+u+"）"}<input id="n41R" value="${safe(s[1])}" maxlength="4" inputmode="numeric" placeholder="未入力"></label></div>
         <div class="i41pair"><div>${btn("dw:-2.5","−2.5")}${btn("dw:2.5","+2.5")}</div><b></b>
         <div>${btn("dr:-1","−1")}${btn("dr:1","+1")}</div></div>
         ${candidate}
         <details><summary>桁の修正・組を追加</summary><small>選択中の重さ</small>
         <div class="i41line">${btn("div","÷10")}${btn("mul","×10")}${btn("zero","自重")}</div>
         <div class="i41line">${btn("dup","複製")}${btn("remove","1組を外す")}${btn("reset","元に戻す")}</div>
         ${!repeat?btn("ignore",r.skip?"この行を読む":"筆跡だけ残す","i41full"):""}</details>
         <details id="n41Draw"><summary>数字を手書きで直す</summary>
          <small>例　100×3　候補を押すと上の数字に入ります。ここの筆跡は使い切りです。</small>
          <canvas id="n41Pad" width="840" height="306" aria-label="重量と回数を書く"></canvas>
          <div id="n41InkOpts" class="i41rail"></div><div class="i41line">${btn("strokeBack","1画戻す")}${btn("strokeClear","消す")}</div>
         </details>
        </section>`;
      }
      function bottom(){
        const n=asIs();
        return `<div class="i41line">${btn("later","保留")}${btn("undo","戻す","",moves.length?"":"disabled")}
          ${btn("stage",n.skip?"対象外にして次":repeat?"実施分に選んで次":"確認して次へ","i41main")}</div>
          <div class="i41line"><small id="n41Mark"></small>${btn("preview","選択分を確認","i41review",!selected.size?"disabled":"")}</div>`;
      }
      function status(){
        if(checking)return;
        q("Count").textContent=selected.size+"件 選択中";
        q("Mark").textContent=(drafts.has(idx)?"編集中":selected.has(idx)?"選択済み":ignored.has(idx)?"保留":repeat?"前回の数値":"元の行")+" ・ ノート未反映";
        q("Footer").querySelector('[data-ink41="preview"]').disabled=!selected.size;
      }
      function readPack(){
        const value=normalize(asIs());
        if(!value)return say("重さは0〜999.99kg、回数・時間は1〜999の整数で確認してください。");
        if(value.skip)return {n:"",k:"",s:[],skip:true};
        if(!value.n&&!before())return say("この行の種目名を指定してください。");
        if(value.n.startsWith("=")||value.n.length>60)return say("60文字以内の種目名にしてください。");
        if(!value.s.length&&(!value.n||value.k||repeat))return say("回数または時間を入力してください。");
        if(value.s.length>20)return say("1行は20セットまでです。");
        return value;
      }
      function changeHere(){
        if(!drafts.has(idx)){
          drafts.set(idx,shape(asIs()));selected.delete(idx);
        }
        ignored.delete(idx);say("");status();
        return drafts.get(idx);
      }
      function fields(){
        const r=changeHere();r.skip=false;
        r.s[pair]=[q("W").value,q("R").value];
        if(r.s.length===1&&r.s[0].every(z=>!z.trim()))r.s=[];
      }
      function protect(){
        if(!floating?.pending())return true;
        if(!confirm("手書きの候補はまだ数字欄に入っていません。ここで書いた分だけ破棄しますか？"))return false;
        floating.remove(true);return true;
      }
      function selectHere(){
        const v=readPack();if(!v)return;
        if(!repeat){
          const probe=scan(rows.map((r,i)=>i===idx?v:selected.get(i)||r));
          if(probe[idx].why)return say(probe[idx].why);
        }
        moves.push({i:idx,v:selected.get(idx),draft:drafts.get(idx),ignored:ignored.has(idx)});
        if(moves.length>120)moves.shift();
        selected.set(idx,v);ignored.delete(idx);drafts.delete(idx);
        advance();
      }
      function undo(){
        const top=moves.pop();if(!top)return;
        const i=top.i;
        selected.delete(i);drafts.delete(i);ignored.delete(i);
        if(top.v)selected.set(i,top.v);
        if(top.draft)drafts.set(i,top.draft);
        if(top.ignored)ignored.add(i);
        if(!slots().includes(i))scope="";
        switchTo(i);
      }
      function appendRows(){
        const output=[];
        for(const [,value] of staged()){
          const last=output.at(-1);
          if(last&&last.n===value.n&&last.k===value.k&&last.s.length+value.s.length<=20){
            last.s.push(...value.s);
          }else output.push(deep(value));
        }
        return output;
      }
      function notice(){
        const additions=repeat?appendRows():[];
        if(repeat&&ntMany()+additions.length>NTMAX)return {error:`残り${NTMAX-ntMany()}行です。追加分は${additions.length}行です。選択を減らしてください。`};
        const list=projected(),affected=[];
        if(!repeat)for(const [i,t] of list.entries()){
          if(t.why&&(selected.has(i)||!original[i].why))return {error:`${rows[i].i+1}行目 ・ ${t.why}`,i};
          if(!selected.has(i)&&!t.r.skip&&t.r.s.length&&t.name!==original[i].name){
            if(unitOf(t.name)!==unitOf(original[i].name))return {error:`単位が変わります。${rows[i].i+1}行目の数字も確認してください。`,i};
            if(original[i].name&&!t.r.n)affected.push(`${rows[i].i+1}行目　${original[i].name} → ${t.name}`);
          }
        }
        return {list,affected,additions};
      }
      // 複数行を同じ桁で読んだ場合でも、行ごとに明示的に選んだ分だけ直す。
      function matches(list){
        const found=new Map(),candidates=new Map();
        if(repeat)return found;
        for(const [i,value] of staged()){
          const old=rows[i],n=list[i].name,from=old.s[0]?.[0],to=value.s[0]?.[0];
          if(value.skip||old.k||value.k||!n||old.bad||old.skip||n!==original[i].name||unitOf(n)!=="回"||!from||!to||from===to||old.s.length!==value.s.length)continue;
          if(old.s.some(([w])=>w!==from)||value.s.some(([w])=>w!==to))continue;
          const key=JSON.stringify([n,from]);
          candidates.set(key,candidates.has(key)&&candidates.get(key)!==to?null:to);
        }
        for(const [i,old] of rows.entries()){
          if(selected.has(i)||drafts.has(i)||ignored.has(i)||old.k||old.bad||old.skip||old.soft||list[i].name!==original[i].name)continue;
          const n=list[i].name,key=JSON.stringify([n,old.s[0]?.[0]]),to=candidates.get(key);
          if(!to||old.s.some(([w])=>w!==old.s[0][0]))continue;
          const value=shape(old);
          value.s=old.s.map(([w,x])=>[to,x]);
          found.set(i,value);
        }
        return found;
      }
      function suggestions(list){
        const similar=matches(list);
        if(!similar.size)return "";
        return `<details id="n41Same"><summary>同じ種目・同じ元の重さ　${similar.size}行</summary>
          <small>重さだけ直す行を選べます。押していない行は変更しません。</small>
          ${[...similar].map(([i,v])=>btn("correct:"+i,`${rows[i].i+1}行目　${safe(list[i].name)}<br>${safe(text(rows[i],list[i].name))} → ${safe(text(v,list[i].name))}`,"i41full")).join("")}</details>`;
      }
      function preview(){
        if(!selected.size)return say("確認した分を選んでください。");
        const info=notice();
        if(info.error){
          if(info.i!==undefined){scope="";switchTo(info.i)}
          return say(info.error);
        }
        floating?.halt();checking=true;
        const {list,affected,additions}=info;
        const remaining=repeat?0:list.filter(t=>t.why).length;
        const omitted=rows.length-selected.size;
        q("Body").innerHTML=`<section class="i41ink">
          <div class="i41line"><strong>${repeat?"追記":"修正"}の確認</strong><em>${safe(dstr(day))}</em></div>
          <p><b>${repeat?`${additions.length}行 ・ ${count()}セット`:`${selected.size}行を更新`}</b></p>
          <small>この日のノートのみ。トレ履歴は「記録に入れる」を押すまで変わりません。</small>
          ${omitted?`<small>未選択の${omitted}${repeat?"組は追加しません。":"行は書き換えません。"}</small>`:""}
          ${drafts.size?`<div class="i41warn">編集中の${drafts.size}件は反映せず、この画面を閉じると消えます。</div>`:""}</section>
          ${remaining?`<p>ほかに${remaining}行の確認が残ります。</p>`:""}
          ${affected.length?`<div class="i41caution">見出しの変更で種目の所属も変わります。${affected.map(v=>"<p>"+safe(v)+"</p>").join("")}</div>`:""}
          ${repeat&&ntMany()?"<p>既存の行の後に追記します。実施済みの行と重なっていないか確認してください。</p>":""}
          ${suggestions(list)}
          ${staged().map(([i,v])=>{
            const n=repeat?v.n:list[i].name,old=beforeTag(i),src=rows[i];
            const value=text(v,n);
            const from=text(src,old);
            return `<div class="i41entry"><button type="button" data-ink41="edit:${i}"><b>${repeat?i+1+"組":src.i+1+"行"}　${safe(v.skip?"筆跡だけ残す":n)}</b>
             ${old!==n||value!==from?`<small>${safe((old!==n?old+"　":"")+from)} →</small>`:""}
             <span>${safe(value)}</span></button>${btn("exclude:"+i,"外す","i41sm",`aria-label="${i+1}件目を選択から外す"`)}</div>`;
          }).join("")}`;
        q("Footer").innerHTML=`<div class="i41line">${btn("back","戻る")}${btn("apply",repeat?"ノートに追加":"ノートを修正","i41main")}</div>`;
        q("Body").scrollTop=0;say("");
      }
      async function apply(){
        if(!checking||busy||!selected.size)return;
        if(!isFresh())return say("元のページが変わりました。選び直してください。");
        const info=notice();
        if(info.error)return say(info.error);
        const next=deep(base);
        if(repeat){
          info.additions.forEach((value,i)=>{next.fix[ntMany()+i]={c:0,n:value.n,k:value.k,s:value.s}});
        }else{
          for(const [i,value] of staged()){
            const pos=rows[i].i;
            next.fix[pos]={c:strokes.get(pos)?.length||0,n:value.n,k:value.k,s:value.s,skip:value.skip?1:0};
          }
        }
        busy=true;say("この日のノートに保存中…");
        try{
          // 並べ替えと同じ競合チェックを行い、消去前の復元データは変更しない。
          const list=await nt32Write("sort",day,base,next,backup);
          if(isFresh()){
            ntList=list;ntP=next;ntT=Date.now();ntAsk=false;ntSlow=false;
            ntAll();ntDraw();
            if(repeat)ntSee();else $("ntLabels")?.scrollIntoView({block:"start"});
            ntSay((repeat?count()+"セット追加。":selected.size+"行を確認。")+"履歴に反映するには記録ボタンを押してください。");
          }
          closeNow();
        }catch(e){busy=false;say(e.message||"保存できませんでした。ページを確認してください。")}
      }
      function render(scroll){
        if(checking||busy)return;
        const top=q("Body").scrollTop;
        floating?.halt();
        const st=strokes.get(row().i);
        if(!choiceCache.has(idx))choiceCache.set(idx,st?handwriting(st,row()):[]);
        choice=choiceCache.get(idx);
        q("Body").innerHTML=labels()+topCard()+nameBox()+fieldBox();
        q("Footer").innerHTML=bottom();
        q("Body").scrollTop=scroll==="top"?0:top;
        if(scroll==="field")q("W").scrollIntoView({block:"nearest"});
        const chip=q("Pairs")?.querySelector('[aria-pressed="true"]');
        if(chip)q("Pairs").scrollLeft=Math.max(0,chip.offsetLeft-q("Pairs").offsetLeft-20);
        status();say(message);
        floating=newInk();
      }
      function newInk(){
        const c=q("Pad"),g=c.getContext("2d"),lines=[],el=q("InkOpts");
        let stroke=null,candidates=[],timer=0,live=true;
        function paint(){
          g.clearRect(0,0,c.width,c.height);g.lineWidth=10;g.lineCap="round";g.lineJoin="round";
          g.strokeStyle=g.fillStyle="#113c39";
          for(const s of lines){
            g.beginPath();
            if(s.length===1){g.arc(...s[0],5,0,Math.PI*2);g.fill()}
            else{g.moveTo(...s[0]);for(const p of s.slice(1))g.lineTo(...p);g.stroke()}
          }
        }
        function recognize(){
          if(!live)return;
          clearTimeout(timer);candidates=[];
          el.innerHTML=lines.length?"読み取り中":"";
          if(!lines.length)return;
          timer=setTimeout(()=>{
            if(!live||stroke)return;
            candidates=inkChoices41(ntNorm(lines));
            el.innerHTML=entry(candidates,"new",effective())||"数字が不明です。上の欄からも直せます。";
          },180);
        }
        const point=e=>{
          const r=c.getBoundingClientRect(),clamp=v=>Math.max(0,Math.min(1,v));
          return [c.width*clamp((e.clientX-r.left)/r.width),c.height*clamp((e.clientY-r.top)/r.height)];
        };
        c.onpointerdown=e=>{
          if(!live||busy||stroke||e.button>0||!e.isPrimary)return;
          if(lines.length>=28)return say("28画までです。「消す」で書き直せます。");
          e.preventDefault();clearTimeout(timer);el.textContent="";candidates=[];
          try{c.setPointerCapture(e.pointerId)}catch{}
          stroke={id:e.pointerId,points:[point(e)]};lines.push(stroke.points);paint();
        };
        c.onpointermove=e=>{
          if(stroke?.id!==e.pointerId)return;
          const p=point(e),s=stroke.points,last=s.at(-1);
          if(s.length<450&&Math.hypot(p[0]-last[0],p[1]-last[1])>1.5){s.push(p);paint()}
        };
        c.onpointerup=e=>{if(stroke?.id===e.pointerId){c.onpointermove(e);stroke=null;recognize()}};
        c.onpointercancel=c.onlostpointercapture=e=>{if(stroke?.id===e.pointerId){lines.pop();stroke=null;paint();recognize()}};
        return {
          halt(){live=false;clearTimeout(timer);c.width=1},
          remove(all){if(!stroke){if(all)lines.length=0;else lines.pop();paint();recognize()}},
          get(i){return candidates[i]},pending:()=>live&&!!lines.length
        };
      }
      function use(v){
        if(!v)return;
        if(asIs().s.length+v.q-1>20)return say("1行は20セットまでです。");
        const r=changeHere();r.s.splice(pair,1,...Array.from({length:v.q},()=>[v.w,v.r]));r.skip=false;
        render("field");say("候補を数字欄に入れました。合っていれば下のボタンで選んでください。");
      }
      function click(e){
        if(busy)return;
        const b=e.target.closest("[data-ink41]");if(!b||!dlg.contains(b))return;
        const [k,v]=b.dataset.ink41.split(":"),i=+v;
        if(k==="close")return askClose();
        if(k==="apply")return apply();
        if(k==="correct"&&checking){
          const value=matches(projected()).get(i);if(!value)return;
          moves.push({i});selected.set(i,value);return preview();
        }
        if(k==="back")return switchTo(idx,pair);
        if(k==="edit"){scope="";return switchTo(i)}
        if(k==="exclude"){
          const undo=selected.get(i);
          moves.push({i,v:undo});
          selected.delete(i);ignored.add(i);
          if(selected.size)return preview();
          scope="";return switchTo(i);
        }
        if(k==="zoom"){
          b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")==="true"?"false":"true");
          b.scrollIntoView({block:"nearest"});return;
        }
        if(k==="strokeClear"||k==="strokeBack")return floating.remove(k==="strokeClear");
        if(k==="new")return use(floating.get(i));
        if(!protect())return;
        if(k==="pick")return use(choice[i]);
        if(k==="pair")return switchTo(idx,i);
        if(k==="undo")return undo();
        if(k==="filter"){
          scope=scope?"":repeat?"work":"problem";
          const list=slots();return switchTo(list.includes(idx)?idx:list[0]);
        }
        if(k==="prev"||k==="next"){
          const list=slots(),n=list[list.indexOf(idx)+(k==="prev"?-1:1)];
          if(n!==undefined)return switchTo(n);return;
        }
        if(k==="stage"){if(e.isTrusted&&e.detail>1)return;return selectHere()}
        if(k==="preview")return preview();
        if(k==="later"){
          if(selected.has(idx)){
            moves.push({i:idx,v:selected.get(idx)});
            selected.delete(idx);
          }
          ignored.add(idx);status();return advance();
        }
        if(k==="reset"){
          drafts.delete(idx);ignored.delete(idx);selected.delete(idx);return switchTo(idx);
        }
        if(k==="name"||k==="inherit"||k==="kind"||k==="ignore"){
          const r=changeHere();
          if(k==="ignore")r.skip=!r.skip;
          else{
            r.skip=false;
            if(k==="kind")r.k=v;
            else r.n=k==="inherit"?"":b.dataset.title;
          }
          render();
          if(r.skip)say("この行の数字は使いません。元の筆跡は残ります。");
          return;
        }
        if(k==="remove"||k==="dup"){
          const r=changeHere();
          if(k==="dup"){
            const a=normalize(r);
            if(!a?.s[pair])return say("複製する数字を確認してください。");
            if(a.s.length>=20)return say("1行は20セットまでです。");
            const index=pair+1;r.s.splice(index,0,a.s[pair].slice());pair=index;
          }else {r.s.splice(pair,1);pair=Math.max(0,pair-1)}
          r.skip=false;return render("field");
        }
        if(["dr","dw","div","mul","zero"].includes(k)){
          const w=k!=="dr",input=q(w?"W":"R"),raw=clean(input.value);
          if(!valid(raw,w)&&k!=="zero")return say("先に数字を入力してください。");
          const n=k==="zero"?0:k==="div"?+raw/10:k==="mul"?+raw*10:+raw+i;
          if(!valid(String(n),w))return say("その値には変更できません。重さは小数2桁までです。");
          input.value=String(n);fields();
        }
      }
      function onInput(e){
        if(busy||checking)return;
        const t=e.target;
        if(t===q("W")||t===q("R"))fields();
        else if(t===q("Name")){
          const x=changeHere();x.n=t.value.slice(0,60);x.skip=false;
          q("Title").textContent=effective()||"種目を選ぶ";
          const u=unitOf(effective());q("Unit").firstChild.nodeValue=u==="回"?"回数":"時間（"+u+"）";
          const key=kata(t.value);
          q("Names").innerHTML=names.filter(n=>!key||kata(n).includes(key)||kata(moveOf(n)?.sub||"").includes(key)).slice(0,12)
             .map(n=>btn("name:"+names.indexOf(n),safe(n),"",`data-title="${safe(n)}"`)).join("");
        }
      }
      function onChange(e){
        if(busy)return;
        const t=e.target;
        if(t===q("Session")){
          if(dirty()&&!confirm("未反映の選択を取り消し、別の練習を読み込みますか？")){t.value=session;return}
          reset(+t.value);render("top");
        }
        if(t===q("Jump")){
          if(!protect()){t.value=idx;return}
          switchTo(+t.value);
        }
      }
      dlg.innerHTML=`<style>${css}</style><header><b>${repeat?"前回から書く":"筆跡を確認"}</b>${btn("close","閉じる","i41sm")}</header>
      <div id="n41Body"></div><div id="n41Msg" role="status"></div><footer id="n41Footer"></footer>`;
      dlg.addEventListener("click",click);dlg.addEventListener("change",onChange);dlg.addEventListener("input",onInput);
      dlg.addEventListener("keydown",e=>{
        if(e.isComposing||e.key!=="Enter")return;
        if(e.target===q("W")){e.preventDefault();q("R").focus();q("R").select()}
        else if(e.target===q("R")){e.preventDefault();q("R").blur()}
      });
      dlg.addEventListener("toggle",e=>{
        if(e.target.tagName==="DETAILS"&&e.target.open&&e.target.isConnected)e.target.scrollIntoView({block:"nearest"});
      },true);
      dlg.addEventListener("cancel",e=>{e.preventDefault();askClose()});
      dlg.addEventListener("close",closeNow,{once:true});
      window.addEventListener("hashchange",closeNow);
      document.body.append(dlg);reset();render("top");dlg.showModal();
    }
    return Object.freeze({dock,open});
})();

// 前回と今回を１組ずつ照合。差や空欄は記入の手がかりだけにし、自動で補完しない。
const nt47=(()=>{
 const css47=`#n47{--dark:#123d40;--primary:#0e635c;--muted:#496963;--edge:#cee0d8;--soft:#e7f2ed;background:#f7faf8;color:var(--dark);margin:auto;padding:0;width:min(540px,100vw);height:min(94dvh,910px);max-height:96dvh;max-width:none;overflow:hidden;color-scheme:light;border-radius:22px;font:14px/1.5 system-ui,sans-serif;border:none}
#n47[open]{display:flex;flex-direction:column}
#n47 *{min-width:0;box-sizing:border-box;overflow-wrap:anywhere}
#n47 [hidden]{display:none!important}
#n47::backdrop{background:#0c202dbc}
#n47 :is(button,select,input){margin:0;padding:8px;border:1px solid #bcd3c8;background:white;color:var(--primary);border-radius:12px;font:650 14px/1.35 system-ui;white-space:normal;min-height:43px;touch-action:manipulation}
#n47 :is(select,input){display:block;width:100%;font-size:16px;color:#113b39;margin:4px 0 6px}
#n47 label{display:block;font-size:13px;font-weight:650}
#n47 input{font-size:21px;text-align:center}
#n47 :is(button,summary,select){cursor:pointer}
#n47 :focus-visible{outline:3px solid #7ab7a0;outline-offset:1px}
#n47 :is(button[aria-pressed=true],.main47){background:var(--primary);border-color:var(--primary);color:white}
#n47 button:disabled{opacity:.47;cursor:default}
#n47 :is(button.wide47,.full47){display:block;width:100%;margin:6px 0}
#n47 button.small47{padding:6px;font-size:13px;min-height:37px}
#n47 button.mint47{background:var(--soft);color:var(--primary);border-color:#c8e2d6}
#n47 :is(.head47,.bar47,.row47){display:flex;align-items:center;justify-content:space-between;gap:7px}
#n47 .head47{flex:none;padding:10px 13px;border-bottom:1px solid var(--edge);background:white}
#n47 .head47 span{font-size:17px;font-weight:780}
#n47 .head47 button{flex:none}
#n47 h3{margin:0 0 5px;font-size:16px;line-height:1.5}
#n47 p{margin:4px 0;font-size:14px}
#n47 small{font-size:12px;color:var(--muted);line-height:1.5}
#n47 details{padding:7px 0}
#n47 summary{padding:5px 0;font-size:14px;font-weight:700}
#n47 #n47Body{flex:1 1 auto;overflow:auto;overscroll-behavior:contain;padding:10px 13px 14px;scroll-padding-block:12px}
#n47 #n47Footer{flex:none;padding:8px 12px max(10px,env(safe-area-inset-bottom));background:white;border-top:1px solid var(--edge)}
#n47 :is(.two47,.tri47,.four47,.foot47,.grid47){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:7px 0}
#n47 .tri47{grid-template-columns:repeat(3,minmax(0,1fr))}
#n47 .four47{grid-template-columns:repeat(4,minmax(0,1fr))}
#n47 .foot47{grid-template-columns:.85fr 1.4fr;margin:0}
#n47 .grid47{grid-template-columns:1.05fr .95fr;align-items:end}
#n47 :is(.tri47,.two47,.four47,.foot47) button{padding-inline:4px;font-size:13px}
#n47 .foot47 button{min-height:47px;font-size:14px}
#n47 :is(.box47,.note47,.hero47,.notice47,.warn47){padding:11px 12px;border-radius:16px;margin:8px 0;background:white;border:1px solid var(--edge)}
#n47 .note47{background:#eaf4ef}
#n47 .hero47{background:linear-gradient(128deg,#0d4848,#135f59 72%,#104a50);color:#fff;border:0}
#n47 .hero47 strong{display:block;font-size:20px;line-height:1.4}
#n47 .hero47 small{color:#c9efe3}
#n47 .hero47 .tri47{margin-bottom:2px}
#n47 .hero47 .tri47>div{padding:5px 7px;background:#ffffff14;border-radius:10px}
#n47 :is(.warn47,.notice47){background:#fff1d4;color:#623d12;border-color:#f0dfbc;line-height:1.45;font-size:13px}
#n47 .notice47{padding:8px 10px;margin:0 0 7px}
#n47 .notice47:empty{display:none}
#n47 .pill47{display:inline-block;border-radius:9px;background:#d7eee1;color:#13594e;font-size:12px;font-weight:660;padding:4px 8px}
#n47 .gray47{background:#ecf0ef;color:#42625f}
#n47 .amber47{background:#ffecc7;color:#7b4715}
#n47 .mark47{background:#174f50;color:white}
#n47 .box47.draft47{border:2px solid #278a71;padding:10px 11px}
#n47 .stack47{display:grid;grid-template-columns:minmax(0,1fr) 10px minmax(0,1fr);align-items:center;gap:4px;margin:8px 0}
#n47 .stack47>div{height:100%;padding:8px;background:#f1f4f1;border-radius:12px}
#n47 .stack47>div:last-child{background:#e4f3eb}
#n47 .stack47 b{display:block;font-size:16px;font-variant-numeric:tabular-nums}
#n47 .bar47 strong{font-size:16px}
#n47 .row47{border-top:1px solid var(--edge);padding:8px 0}
#n47 .row47 button{flex:none}
#n47 .sample47 svg{display:block;max-width:100%;height:81px;background:white;border:1px solid var(--edge);border-radius:10px;width:100%;padding:8px;stroke:#153c44;fill:none;stroke-width:5;stroke-linejoin:round;stroke-linecap:round}
#n47 .sample47{margin:8px 0}
#n47 .meter47{display:flex;height:7px;border-radius:8px;margin:8px 0 4px;background:#ffffff38;overflow:hidden}
#n47 .meter47 i{background:#d1ef9f}
@media(max-width:540px){#n47{margin:auto auto 0;border-radius:22px 22px 0 0}}
@media(max-width:350px){#n47 #n47Body{padding-inline:9px}#n47 .box47{padding:9px}#n47 .stack47 b{font-size:14px}#n47 .stack47>div{padding-inline:5px}#n47 .tri47 button{font-size:12px}#n47 .pill47{padding:3px 6px}#n47 .hero47 strong{font-size:17px}}
@media(max-height:490px){#n47[open]{display:block;overflow:auto}#n47 #n47Body{overflow:visible}}`;
 const deep=s=>JSON.parse(JSON.stringify(s)),eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 const safe=s=>esc(String(s??"")),button=(a,t,c='',o='')=>`<button type="button" data-n47="${a}" class="${c}" ${o}>${t}</button>`;
 const row=(s,c="two47")=>`<div class="${c}">${s}</div>`;
 const badge=(t,c="")=>`<span class="pill47 ${c}">${t}</span>`;
 const disabled=b=>b?"disabled":"",pressed=b=>`aria-pressed="${!!b}"`;
 const round=x=>+x.toFixed(2),delta=x=>(round(x)>0?'＋':round(x)<0?'−':'±')+Math.abs(round(x));
 const text=(p,name)=>p?(p.w?p.w+"kg × ":"自重 ")+p.r+unitOf(name):"—";
 const changes=(old,next,name)=>{
   if(!old||!next)return "";
   const diff=[];
   if(old.w!==next.w)diff.push(old.w&&next.w?delta(next.w-old.w)+"kg":next.w?"自重から加重":"自重に変更");
   if(old.r!==next.r)diff.push(delta(next.r-old.r)+unitOf(name));
   return diff.join(" ・ ")||"同じ数値";
 };
 const phaseName=k=>k==="u"?"アップ":"本番";
 const phase=(g,k)=>g.units.filter(s=>s.k===k);
 const paired=p=>p.a&&p.b&&!p.a.special;
 const same=p=>paired(p)&&p.a.w===p.b.w&&p.a.r===p.b.r;
 const setOK=(w,r)=>Number.isFinite(w)&&w>=0&&w<=600&&round(w)===w&&Number.isInteger(r)&&r>=1&&r<=999;
 const groupError="種目名や未確定の筆跡を先に確認してください。";
 function groups(rows){
   const map=new Map();let g;
   rows.forEach((r,i)=>{
     if(!r||r.skip)return;
     if(r.bad||r.soft&&!r.ok)throw Error(groupError);
     if(r.n){
       if(!map.has(r.n))map.set(r.n,{name:r.n,units:[],first:i});
       g=map.get(r.n);
     }
     if(!g){if(r.s.length)throw Error(groupError);return}
     r.s.forEach(([w,n],j)=>{
       const p={i,j,w,r:n,k:r.k||"",extra:[]};
       if(r.k==="d"){
         const top=g.units.at(-1);
         if(!top||top.k==="u"||top.extra.length>=5)throw Error("ドロップの親セットを確認してください。");
         top.extra.push(p);
       }else g.units.push(p);
     });
   });
   return [...map.values()];
 }
 function source(past,k){
   return (past?.sets||[]).filter(s=>(s[2]==='u')===(k==='u')).map((s,i)=>{
     const d=kindOf(s[2])==="d";
     return {w:s[0],r:s[1],k,i,special:nt37Can(s)&&setOK(s[0],s[1])?"":nt37Type(s),extra:d?s[2][1].map(([w,r])=>({w,r})):[]};
   });
 }
 // 同じ重量で近い回数の組を手がかりに前後を保って照合。差が大きいだけで１組を分断しない。
 function align(old,here,smart){
   const out=[],n=old.length,m=here.length;
   const hit=(a,b)=>{
     const w=a.w===b.w?0:(!a.w||!b.w?1.52:Math.min(1.45,.42+Math.abs(a.w-b.w)/Math.max(1,a.w,b.w)*3.2));
     return w+Math.min(.35,Math.abs(a.r-b.r)*.07)+(a.special ? .04 : 0);
   };
   let i=0,j=0;
   const step=t=>{
     const p={i,j,a:t===2?null:old[i++],b:t===1?null:here[j++]};out.push(p);
   };
   if(!smart||m*n>40000){
     while(i<n||j<m)step(i===n?2:j===m?1:0);
     return out;
   }
   const cost=Array.from({length:n+1},()=>new Float64Array(m+1));
   for(let a=n;a>=0;a--)for(let b=m;b>=0;b--){
     cost[a][b]=a===n?m-b:b===m?n-a:Math.min(cost[a+1][b+1]+hit(old[a],here[b]),1+cost[a+1][b],1+cost[a][b+1]);
   }
   while(i<n||j<m){
     if(i===n)step(2);
     else if(j===m)step(1);
     else if(cost[i][j]>=hit(old[i],here[j])+cost[i+1][j+1]-1e-8)step(0);
     else step(cost[i+1][j]<=cost[i][j+1]?1:2);
   }
   return out;
 }
 function dock(){
   const el=$("n47Dock");if(!el)return;
   const current=nt31Group(),names=new Set(current.map(t=>t.name));
   const can=names.size&&logs().some(l=>l.k==="g"&&l.d<ntD&&l.x.some(([n,s])=>names.has(n)&&s.length));
   el.hidden=!can;
   if(!can){el.replaceChildren();return}
   el.innerHTML=`<button type="button" data-n47-open style="display:flex;align-items:center;justify-content:space-between;width:100%;gap:7px;text-align:left;background:#134d50;color:#fff;border:0;padding:10px 12px;border-radius:14px;margin:5px 0;line-height:1.38;min-height:44px"><b>前回とセット照合</b><small style="font-size:12px;color:#d8f3de">差・空欄を確認　›</small></button>`;
   el.querySelector("button").onclick=()=>open();
 }

 // 書き込み候補を元の行・列に結び付ける。追加で元の筆跡を複製しない。
 function rebuild(base,raw,original,work){
   const edits=new Map(),at=new Map(),extra=new Map();
   const expected=[];
   function put(map,key,op){
     if(!map.has(key))map.set(key,[]);
     map.get(key).push(op);
   }
   for(const [gno,g] of original.entries()){
     const mine=work.filter(o=>o.g===gno),units=g.units;
     const insertions=new Map();
     for(const op of mine){
       if(!setOK(op.w,op.r))throw Error("重量、回数、時間を確認してください。");
       if(op.before){
         edits.set(`${op.before.i}:${op.before.j}`,op);
         continue;
       }
       const list=phase(g,op.k),next=list[op.j],last=list.at(-1);
       const pos=next?units.indexOf(next):last?units.indexOf(last)+1:op.k==="u"?0:units.length;
       put(insertions,pos,op);
       if(next){
         put(at,`${next.i}:${next.j}`,op);
       }else if(last&&!last.extra.length){
         put(at,`${last.i}:${last.j+1}`,op);
       }else{
         const end=last||(!list.length&&op.k===""?units.at(-1):null);
         if(end){
           put(extra,(end.extra.at(-1)||end).i+1,{...op,n:""});
         }else{
           const row=raw[g.first],header=row.s.length===0;
           put(extra,g.first+(header?1:0),{...op,n:header?"":g.name});
         }
       }
     }
     const result=[];
     for(let j=0;j<=units.length;j++){
       for(const p of insertions.get(j)||[])result.push([p.k,p.w,p.r,[]]);
       if(j===units.length)break;
       const s=units[j],z=edits.get(`${s.i}:${s.j}`)||s;
       result.push([s.k,z.w,z.r,s.extra.map(e=>[e.w,e.r])]);
     }
     expected.push([g.name,result]);
   }
   const to=[],fix={},check=[],counts=new Map();
   for(const line of base.st){
     const i=ntRowOf(line);counts.set(i,(counts.get(i)||0)+1);
   }
   const emit=p=>{fix[check.length]=p;check.push(p)};
   for(let i=0;i<=raw.length;i++){
     for(const p of extra.get(i)||[])emit({n:p.n,k:p.k,s:[[p.w,p.r]],c:0});
     if(i===raw.length)break;
     to[i]=check.length;
     const r=raw[i],s=[];
     let changed=false;
     for(let j=0;j<=(r?.s.length||0);j++){
       const key=`${i}:${j}`,p=edits.get(key);
       for(const add of at.get(key)||[]){s.push([add.w,add.r]);changed=true}
       if(p){s.push([p.w,p.r]);changed=true}
       else if(r?.s[j])s.push(r.s[j]);
     }
     if(!changed){
       if(Object.hasOwn(base.fix,i))fix[check.length]=deep(base.fix[i]);
       check.push(r);
     }else{
       for(let q=0;q<s.length;q+=20)emit({c:q?0:counts.get(i)||0,n:q?"":r.n||"",k:r.k||"",s:s.slice(q,q+20)});
     }
   }
   if(check.length>NTMAX||Object.keys(base.fix).some(i=>+i>=raw.length))throw Error("ノートは120行までです。追加する組を減らしてください。");
   const actual=groups(check).map(g=>[g.name,g.units.map(s=>[s.k,s.w,s.r,s.extra.map(e=>[e.w,e.r])])]);
   if(!eq(expected,actual))throw Error("順番やドロップの所属を保てません。追加する場所を確認してください。");
   const st=base.st.map(line=>{
     const i=ntRowOf(line),j=to[i];
     if(!Number.isInteger(j))throw Error("元の筆跡の場所を特定できません。");
     if(i===j)return line;
     const next=line.map(([x,y])=>[x,y+(j-i)*NTROW]);
     if(ntRowOf(next)!==j)throw Error("筆跡の位置を保てません。");
     return next;
   });
   const page={...base,st,fix};
   const normalized=ntClean(page);
   if(normalized.st.length!==base.st.length||Object.keys(fix).some(i=>!eq(normalized.fix[i]?.s,fix[i].s)))throw Error("この値はノートに保存できません。");
   return {page,added:check.length-raw.length};
 }

 function open(){
   if(!ntP||location.hash!=="#note"||!$("ntInk")||document.querySelector("dialog[open]"))return;
   if(ntPad.length||ntS){ntSay("書きかけの行を確定してから照合してください。");return}
   if(nt37Unclear()){ntSay("先に「筆跡を確認」で未確定の行を確認してください。");$("n41Dock")?.scrollIntoView({block:"center"});return}
   if(nt37Unwritten.has(ntD)){ntSay("ノートを再保存してから照合してください。");return}
   const day=ntD,base=deep(ntP),original=ntP,raw=deep(ntRow),seq=ntSeq35,backup=nt32Backup;
   let gs,frozen,history;
   try{gs=groups(raw);frozen=localStorage.getItem(LK);history=logs()}catch(e){ntSay(e.message||groupError);return}
   if(!gs.length){ntSay("先に今回の種目名を１つ書くか、種目ボタンで選びます。セットは空欄でも照合できます。");return}
   const refs=gs.map(g=>nt37Past(g.name,history));
   if(!refs.some(a=>a.length)){ntSay("選択日より前の履歴に同じ名前の種目があると、前回と照合できます。");return}
   const dlg=document.createElement("dialog");
   dlg.id="n47";dlg.setAttribute("aria-labelledby","n47Title");
   dlg.innerHTML=`<style>${css47}</style>
      <div class="head47"><span id="n47Title">前回とセット照合</span>${button("close","閉じる","small47")}</div>
      <div id="n47Body"></div><div id="n47Footer"><div class="notice47" id="n47Msg" role="status"></div><div id="n47Buttons"></div></div>`;
   const q=k=>dlg.querySelector("#n47"+k),body=q("Body");
   const assigned=gs.map(()=>({session:0,phase:"",smart:true})),drafts=new Map();
   let gi=gs.findIndex((g,i)=>refs[i].length&&g.name===ntCur());
   if(gi<0)gi=refs.findIndex(a=>a.length);
   let scope="all",table=[],focus=null,view="",busy=false,written=null,at=0,step=2.5,pager=0;
   const group=()=>gs[gi],name=()=>group().name,state=()=>assigned[gi],kind=()=>state().phase,past=()=>refs[gi][state().session];
   const key=p=>p.b?`e:${p.b.i}:${p.b.j}`:`a:${gi}:${kind()}:${p.i}`;
   const staged=()=>[...drafts.values()].sort((a,b)=>a.g-b.g||Number(b.k==="u")-Number(a.k==="u")||a.j-b.j||a.i-b.i);
   const notice=t=>{q("Msg").textContent=t};
   function show(v,title,html,actions,y=0){
     view=v;q("Title").textContent=title;body.innerHTML=html;
     q("Buttons").innerHTML=actions;notice("");body.scrollTop=y;dlg.scrollTop=0;
   }
   const inPage=()=>ntD===day&&ntSeq35===seq&&location.hash==="#note"&&dlg.isConnected;
   function fresh(page){
     if(!inPage()||ntPad.length||ntS||nt37Unwritten.has(day)||localStorage.getItem(LK)!==frozen||
       (page===base&&ntP!==original)||!eq(ntP,page))throw Error("ノートか履歴に変更がありました。反映せず最新の内容から確認し直してください。");
   }
   function adopt(next,list){
     ntList=list;ntP=next;ntT=Date.now();ntAsk=false;ntSlow=false;
     ntAll();ntDraw();
   }
   function close(){
     window.removeEventListener("hashchange",close);
     if(dlg.open)dlg.close();dlg.remove();
   }
   function entered(){
     return view==="edit"&&focus&&(q("W").value!==String(focus.initial.w)||q("R").value!==String(focus.initial.r));
   }
   function exit(){
     if(!busy&&(!(drafts.size||entered())||written||confirm("入力途中の数値と仮置きを破棄して閉じますか？ ノートはまだ変わっていません。")))close();
   }
   const plan=p=>drafts.get(key(p));
   const info=p=>{
     if(!p)return '<b>—</b>';
     return `<b>${safe(text(p,name()))}</b>${p.special?`<small>${safe(p.special)}・参照のみ</small>`:""}${p.extra?.length?`<small>ドロップ ${p.extra.length}組</small>`:""}`;
   };
   function pair(p,z=plan(p)){
     const old=p.a,actual=p.b;
     return `<div class="stack47"><div><small>${old?"比較先 "+(p.i+1):"対応する組なし"}</small>${info(old)}</div>
       <span>›</span><div><small>${z?z.before?"修正案":"追加案":actual?"今回 "+(p.j+1):"今回の空欄"}</small>${info(z||actual)}</div></div>`;
   }
   const place=(p,k=kind())=>p.b?`${p.b.i+1}行目・${p.b.j+1}組目`:`${phaseName(k)} ${p.j+1}組目の位置`;
   const available=p=>!!p.b||!!p.a&&!p.a.special;
   const gaps=p=>!p.b&&p.a&&!p.a.special;
   function label(p,z=plan(p)){
     if(z)return badge(z.before?"修正案":"追加案","mark47");
     if(p.a?.special)return badge("特殊セット","gray47");
     if(!p.b)return badge("今回に空欄","amber47");
     if(!p.a)return badge("今回のみ","gray47");
     return badge(changes(p.a,p.b,name()),same(p)?"gray47":"");
   }

   const choose=(id,label,options,pos)=>`<label>${label}<select id="n47${id}">${options.map((v,i)=>`<option value="${i}" ${pos===i?"selected":""}>${safe(v)}</option>`).join("")}</select></label>`;
   function counts(){
     const p=source(past(),kind()),now=phase(group(),kind());
     const smart=state().smart&&p.length*now.length<=40000;
     table=align(p,now,smart);
     const matched=table.filter(paired),blanks=table.filter(gaps),exact=matched.filter(same),only=table.filter(t=>t.b&&!t.a);
     const special=table.filter(t=>t.a?.special),different=matched.length-exact.length;
     const a=matched.reduce((s,t)=>s+t.a.r,0),b=matched.reduce((s,t)=>s+t.b.r,0),u=unitOf(name());
     const qty=matched.filter(t=>t.a.w===t.b.w),fixed=qty.reduce((s,t)=>s+t.b.r-t.a.r,0);
     const legend=smart?"重量と回数の近い組を、順番を保ちながら並べた候補です。":"同じ区分の先頭から１組ずつ比べます。";
     return `<div class="hero47"><small>${safe(name())}　${phaseName(kind())} ／ ${past()?isoOf(past().d)+" → ":""}${isoOf(day)}</small>
       <strong>${now.length}組 記入　${past()?"比較先 "+p.length+"組":"比較先なし"}</strong>
       ${past()?`<div class="meter47"><i style="width:${p.length?100*matched.length/p.length:0}%"></i></div>
       ${row([["同じ数値",exact.length],["数値に差",different],["今回に空欄",blanks.length]].map(([l,n])=>`<div><small>${l}</small><strong>${n}組</strong></div>`).join(""),"tri47")}
       ${only.length||special.length?`<small>今回のみ ${only.length}組 ・ 比較外 ${special.length}組</small>`:''}`:"<small>この種目の過去の記録がありません。</small>"}</div>
       ${past()?`<details><summary>比べ方と${u==="秒"?"秒数":"回数"}の差を見る</summary><small>${legend}空欄は書き忘れの判定ではありません。補助・ドロップ付きの履歴は参照のみ。ドロップの追加分は集計に含めません。</small>
         ${matched.length?`<p>対応した ${matched.length}組　${a}${u} → ${b}${u}（${delta(b-a)}${u}）</p>`:""}
         ${qty.length?`<p>うち同じ重量で対応した ${qty.length}組の差　${delta(fixed)}${u}</p>`:""}
         <small>ノートにある値で集計。仮置きは含みません。比較先は選択日より前の同名種目、直近８件までです。</small></details>`:""}
       ${past()?row(button("smart","重さで合わせる","",pressed(smart)+" "+disabled(p.length*now.length>40000))+button("order","順番で合わせる","",pressed(!smart))):""}`;
   }
   function visible(){
     return table.map((p,i)=>({p,i})).filter(({p})=>scope==="all"||(scope==="gap"?gaps(p):scope==="picked"?!!plan(p):!same(p)&&available(p)));
   }
   function showRows(y=0,reset=false){
     const cards=visible();
     if(reset)pager=0;
     const max=10,n=Math.ceil(cards.length/max);
     pager=Math.max(0,Math.min(pager,n-1));
     const html=cards.slice(pager*max,(pager+1)*max).map(({p,i})=>{
       const z=plan(p);
       const action=z?"案を見直す":!p.b?"ここに記入":p.a?"比べて直す":"今回を直す";
       const before=z&&p.b?`<small>修正前　${safe(text(p.b,name()))}</small>`:"";
       return `<section class="box47 ${z?"draft47":""}" data-pair47="${i}">
          <div class="bar47"><small>${place(p)}</small>${label(p)}</div>${pair(p,z)}
          ${before}
          ${available(p)?button("edit:"+i,action,"wide47 "+(gaps(p)&&!z?"mint47":"small47")):"<small>補助やドロップ付きは写さず、実績だけ確認できます。</small>"}
       </section>`;
     }).join("");
     q("Rows").innerHTML=(html||`<div class="note47">${scope==="gap"?"記入できる空欄はありません。":scope==="picked"?"仮置きはありません。":scope==="changed"?"今回の差や記入候補はありません。":"この区分のセットはありません。"}</div>`)+
       (n>1?row(button("older","‹ 前の10組","",disabled(!pager))+`<span style="align-self:center;text-align:center">${pager+1} ／ ${n}</span>`+button("newer","次の10組 ›","",disabled(pager+1>=n)),"tri47"):"");
     q("Filter").querySelectorAll('button').forEach(b=>b.setAttribute("aria-pressed",b.dataset.n47==="view:"+scope));
     body.scrollTop=y;
   }
   function overview(y=0,reset=false){
     const list=refs[gi],current=state(),p=past();
     const heading=choose("Name","照合する種目",gs.map((g,i)=>g.name+(refs[i].length?"":"（過去なし）")),gi)+
       (p?choose("Session","比較先　"+(day-p.d)+"日前",list.map((a,i)=>`${isoOf(a.d)}　${a.title||"筋トレ"}（${a.sets.length}組）`),current.session):"");
     const phaseLinks=row(["","u"].map(k=>button("phase:"+(k||"work"),`${phaseName(k)}　${phase(group(),k).length}組`,"",pressed(k===kind()))).join(""));
     const summary=counts(),open=table.filter(p=>gaps(p)&&!plan(p));
     const different=table.filter(p=>!same(p)&&available(p)&&!plan(p));
     const opts=[["all","全部"],["changed","差・空き"],["gap","空欄"],["picked","案のみ"]];
     const tools=`<div id="n47Filter">${row(opts.map(([k,l])=>button("view:"+k,l,"small47")).join(""),"four47")}</div>`;
     show("list","前回とセット照合",heading+phaseLinks+summary+tools+'<div id="n47Rows"></div>',
       row(button("next",open.length?"空欄へ　"+open.length:"違いへ　"+different.length,"",disabled(!different.length))+button("review",drafts.size?`仮置き ${drafts.size}件を確認`:"案を選んで確認","main47",disabled(!drafts.size)),"foot47"));
     showRows(y,reset);
   }
   function switchTo(type,v){
     const s=state();
     const changeAll=type==="session";
     if(type==="session"&&s.session===+v||type==="smart"&&s.smart===v)return;
     if(type==="session"||type==="smart"){
       const affected=staged().filter(z=>z.g===gi);
       if(affected.length&&!confirm("比較先や並べ方を変えると、この種目の仮置きだけ消えます。変更しますか？"))return overview(body.scrollTop);
       affected.forEach(o=>drafts.delete(o.key));
     }
     if(type==="exercise")gi=+v;
     else if(changeAll)s.session=+v;
     else s[type]=v;
     scope="all";overview(0,true);
   }

   function edit(i,fromList=true){
     const p=table[i];if(!p||!available(p))return;
     if(fromList)at=body.scrollTop;
     const draft=plan(p),src=draft||p.b||p.a,prev=p.a&&!p.a.special?p.a:null;
     const before=p.b;
     const prevList=refs[gi].map((r,j)=>({a:source(r,kind())[p.i],day:r.d,title:r.title,j})).filter(t=>t.a&&!t.a.special&&t.j!==state().session);
     const trail=p.a&&prevList.length?`<details><summary>ほかの日の同じ順番　${p.i+1}組目</summary>
       <small>${phaseName(kind())}の先頭から同じ番号。重量と順番を確認して使えます。</small>
       ${prevList.map((z,j)=>`<div class="row47"><div><small>${isoOf(z.day)} ${safe(z.title)}</small><p>${safe(text(z.a,name()))}</p></div>${button("olderSet:"+j,"入力","small47")}</div>`).join("")}</details>`:"";
     const rawStroke=before&&ntOf(before.i);
     const image=rawStroke?.length?`<details class="sample47"><summary>元の筆跡　${place(p)}</summary>${ntMini(rawStroke)}<small>行全体を表示しています。複数の組があるときは左から${before.j+1}組目を確認します。</small></details>`:"";
     const dropRow=(what,a)=>a?.extra?.length?`<small>${what}のドロップ　${a.extra.map(z=>safe(text(z,name()))).join("、")}</small>`:"";
     const other=phase(group(),kind())[p.j-1];
     const drops=dropRow("比較先",p.a)+dropRow("今回",before);
     const choices=prev?row(button("borrow:W","重量だけ")+button("borrow:R",unitOf(name())==="秒"?"秒だけ":"回数だけ")+button("borrow:both","両方"),"tri47"):"";
     const input=(k,t,val)=>`<label>${t}<input inputmode="${k==="W"?"decimal":"numeric"}" id="n47${k}" type="text" maxlength="${k==="W"?6:3}" value="${val}" autocomplete="off"></label>`;
     focus={p,i,draft,prev,before,other,prevList,initial:src,origin:draft?.origin||(before?"今回の値":"比較先の値")};
     const action=before?"修正":"追加";
     const around=!before?`<div class="note47">${other?`前　${safe(text(other,name()))}<br>`:""}<b>${place(p)}に入れます</b>${phase(group(),kind())[p.j]?`<br>次　${safe(text(phase(group(),kind())[p.j],name()))}`:""}<p>実際に行った場合だけ記入してください。</p></div>`:"";
     show("edit",before?"照合して１組を修正":"空欄に１組を記入",`<div class="bar47"><b>${safe(name())}</b>${badge(phaseName(kind()))}</div>
       <small>${past()?isoOf(past().d)+" と ":""}${isoOf(day)} ／ ${place(p)}</small>
       ${pair(p,null)}${drops}${around}${image}
       ${prev?`<small>比較先の数値を取り込む</small>${choices}`:p.a?"<small>特殊セットは参照のみ。今回の数字を手で直せます。</small>":""}
       ${row(input("W","重量（kg）",src.w)+input("R",unitOf(name())==="秒"?"時間（秒）":"回数（回）",src.r))}
       ${row(button("weight:-1","−"+step)+button("weight:1","＋"+step)+button("reps:-1","−1")+button("reps:1","＋1"),"four47")}
       <div id="n47Live" aria-live="polite"></div>
       ${unitOf(name())==="秒"?row([-10,-5,5,10].map(s=>button("reps:"+s,delta(s)+"秒")).join(""),"four47"):""}
       ${row(button("reset",before?"今回の値に戻す":"比較先に戻す")+(other?button("neighbor","直前の組を入力"):button("body","自重にする"))) }
       <details><summary>重量の刻み　<span id="n47Step">${step}</span>kg</summary>
       ${row([.5,1.25,2.5,5].map(s=>button("step:"+s,s+"kg","",pressed(step===s))).join(""),"four47")}${other?button("body","自重にする","wide47 small47"):""}</details>
       ${trail}${draft?button("forget","この案を取り消す","wide47"):""}`,
       row(button("back","‹　戻る")+button("stage",action+"を仮置き","main47"),"foot47")+button("advance","仮置きして次の違いへ","wide47 small47"));
     live();
   }
   function form(){
     const a=q("W").value.normalize("NFKC").trim(),b=q("R").value.normalize("NFKC").trim();
     if(!/^\d{1,3}(?:\.\d{1,2})?$/.test(a)||!/^\d{1,3}$/.test(b)||!setOK(+a,+b))return null;
     return {w:+a,r:+b};
   }
   function live(){
     const nw=form(),{p,prev,before,origin}=focus;
     const dirty=nw&&(!before||nw.w!==before.w||nw.r!==before.r);
     const status=!nw?`<div class="warn47">重量は0〜600kg（小数２桁まで）、回数・秒は1〜999の整数で入力してください。</div>`:
       `<div class="hero47"><small>${safe(origin)}　／　ノート未反映</small><strong>${text(nw,name())}</strong>
        ${prev?`<small>比較先との差　${changes(prev,nw,name())}</small>`:""}
        ${before&&dirty?`<div><small>今回の元の値から　${changes(before,nw,name())}</small></div>`:""}</div>`;
     q("Live").innerHTML=status;
     for(const id of ["stage","advance"])dlg.querySelector(`[data-n47="${id}"]`).disabled=!dirty;
   }
   function fill(z,k="both",origin="手入力"){
     if(!z)return;
     if(k!=="R")q("W").value=z.w;
     if(k!=="W")q("R").value=z.r;
     focus.origin=origin;notice("");live();
   }
   function bump(a,v){
     const weight=a==="weight",field=q(weight?"W":"R");
     const s=field.value.normalize("NFKC").trim();
     if(!(weight?/^\d{1,3}(?:\.\d{1,2})?$/:/^\d{1,3}$/).test(s))return notice("数字を確認してから増減してください。");
     const value=round(+s+v*(weight?step:1));
     if(weight?value<0||value>600:value<1||value>999)return notice("これ以上は変更できません。");
     field.value=value;focus.origin="増減で調整";notice("");live();
   }
   function stage(next){
     const {p,before,origin,i}=focus,z=form();
     if(!z||before&&before.w===z.w&&before.r===z.r)return;
     drafts.set(key(p),{...z,g:gi,k:kind(),n:name(),before,origin,key:key(p),j:p.j,i:p.i,
       reference:p.a?past().d:null,pair:p.a,place:place(p)});
     if(next)return nextReview(i+1);
     overview(at);
   }
   function nextReview(start=0){
     const order=table.map((p,i)=>i).filter(i=>available(table[i])&&!same(table[i])&&!plan(table[i]));
     const missing=order.filter(i=>gaps(table[i])),preferred=missing.length?missing:order;
     const idx=preferred.find(i=>i>=start)??preferred[0];
     if(idx===undefined){
       if(drafts.size)return review();
       return overview(at);
     }
     edit(idx,view==="list");
   }
   function review(){
     const entries=staged();
     if(!entries.length)return overview(at);
     const inserted=entries.filter(o=>!o.before).length;
     const rawReview=entries.map((o,i)=>{
       const old=o.before?text(o.before,o.n):"追加";
       return `<div class="box47"><div class="bar47"><b>${safe(o.n)}</b>${badge(phaseName(o.k))}</div><small>${o.place}</small>
         <p>${safe(old)}　›　<b>${safe(text(o,o.n))}</b></p>
         ${o.pair?`<small>比較先 ${isoOf(o.reference)}　${safe(text(o.pair,o.n))}</small>`:""}
         ${row(button("revisit:"+i,"直す","small47")+button("remove:"+i,"案から外す","small47"))}</div>`;
     }).join("");
     let err="",added=0;
     try{fresh(base);added=rebuild(base,raw,gs,entries).added}catch(e){err=e.message}
     show("review","ノート反映前の確認",`<div class="hero47"><small>${isoOf(day)} ・ ${new Set(entries.map(o=>o.g)).size}種目</small>
       <strong>修正 ${entries.length-inserted}組　追加 ${inserted}組</strong>
       <small>元の筆跡を保持${added?" ／ "+added+"行追加":""}。履歴にはまだ入りません。</small></div>
       ${err?`<div class="warn47">${safe(err)}</div>`:""}${rawReview}
       <p>同じ位置への追加は比較先の順番です。ドロップの追加分は元の親セットに残ります。</p>`,
       row(button("list","‹　照合へ")+button("apply","ノートだけに反映","main47",disabled(err)),"foot47"));
   }

   async function persist(undo=false){
     if(busy||!inPage()||!!written!==undo)return;
     if(undo&&!confirm("今回の照合でノートに反映した分だけ、まとめて元に戻しますか？"))return;
     busy=true;dlg.setAttribute("aria-busy","true");
     try{
       fresh(written||base);
       const next=undo?base:rebuild(base,raw,gs,staged()).page;
       const list=await nt32Write("sort",day,written||base,next,backup,()=>fresh(written||base));
       if(!inPage())return;
       adopt(next,list);
       if(undo){ntSay("照合前のノートに戻しました。トレ履歴は変更していません。");close();return}
       written=deep(next);
       ntSay("照合した内容をノートに反映しました。履歴への反映は記録ボタンから確認できます。");
       show("done","ノートに反映しました",`<div class="hero47"><small>${isoOf(day)}</small><strong>${drafts.size}組の変更を反映</strong></div>
         <p>トレ履歴はまだ変更していません。履歴にも残すにはノートの記録ボタンから内容を確認してください。</p>
         <div class="note47"><small>この画面を閉じるまでは、直前の照合だけを取り消せます。</small>${button("undo","照合前に戻す","wide47")}</div>`,
         button("close","ノートを見る","wide47 main47"));
     }catch(e){notice(e.message||"保存に失敗しました。ノートを確認してください。")}
     finally{busy=false;dlg.removeAttribute("aria-busy")}
   }
   dlg.addEventListener("change",e=>{
     if(busy||!inPage())return;
     if(e.target.id==="n47Name")switchTo("exercise",e.target.value);
     if(e.target.id==="n47Session")switchTo("session",e.target.value);
   });
   dlg.addEventListener("input",e=>{
     if(!busy&&view==="edit"&&["n47W","n47R"].includes(e.target.id)){notice("");focus.origin="手入力";live()}
   });
   dlg.onclick=e=>{
     const t=e.target.closest("[data-n47]");if(!t||t.disabled||busy||!dlg.contains(t))return;
     const [a,v]=t.dataset.n47.split(":"),i=+v;
     if(a==="close")return exit();
     if(!inPage())return close();
     try{
       if(a==="phase")switchTo("phase",v==="u"?"u":"");
       else if(a==="smart"||a==="order")switchTo("smart",a==="smart");
       else if(a==="view"){scope=v;showRows(body.scrollTop,true)}
       else if(a==="older"||a==="newer"){
         pager+=a==="older"?-1:1;showRows();q("Filter").scrollIntoView({block:"start"});
       }
       else if(a==="next")nextReview();
       else if(a==="edit")edit(i);
       else if(a==="back"||a==="list"){
         if(entered()&&!confirm("入力中の変更を取り消して照合に戻りますか？"))return;
         overview(at);
       }
       else if(a==="review")review();
       else if(a==="weight"||a==="reps")bump(a,i);
       else if(a==="step"){
         step=i;q("Step").textContent=step;
         dlg.querySelectorAll('[data-n47^="step:"]').forEach(b=>b.setAttribute('aria-pressed',b===t));
         for(const j of [-1,1])dlg.querySelector(`[data-n47="weight:${j}"]`).textContent=delta(j*step);
       }
       else if(a==="borrow")fill(focus.prev,v,"比較先から");
       else if(a==="neighbor")fill(focus.other,"both","直前の同じ区分");
       else if(a==="olderSet"){
         const entry=focus.prevList[i];fill(entry.a,"both",isoOf(entry.day)+"の実績");
       }
       else if(a==="body")fill({w:0},"W","自重");
       else if(a==="reset")fill(focus.before||focus.prev,"both",focus.before?"今回の値":"比較先の値");
       else if(a==="stage"||a==="advance")stage(a==="advance");
       else if(a==="forget"){drafts.delete(key(focus.p));overview(at)}
       else if(a==="remove"){drafts.delete(staged()[i].key);review()}
       else if(a==="revisit"){
         const op=staged()[i];gi=op.g;state().phase=op.k;scope="all";counts();
         edit(table.findIndex(p=>key(p)===op.key),false);
       }
       else if(a==="apply")persist();
       else if(a==="undo")persist(true);
     }catch(e){notice(e.message||"照合内容を確認してください。")}
   };
   dlg.oncancel=e=>{e.preventDefault();exit()};
   dlg.onclose=close;window.addEventListener("hashchange",close);
   try{document.body.append(dlg);overview();dlg.showModal()}
   catch(e){close();ntSay("照合できません。種目とセットの内容を確認してください。")}
 }
 return Object.freeze({dock,open});
})();

// ノートのセットをまとめて見直し、確認後のみ履歴へ反映。
const nt44=(()=>{

  const deep=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const h=v=>esc(String(v??"")),label=(w,r,n)=>`${w?w+"kg × ":"自重 "}${r}${unitOf(n)}`;
  const b=(k,t,c="",extra="")=>`<button data-n44="${k}" type="button" class="${c}" ${extra}>${t}</button>`;
  const row=(html,c="pair")=>`<div class="${c}">${html}</div>`;
  const badge=(s,c="")=>`<span class="pill ${c}">${s}</span>`;
  const compact=text=>String(text).normalize("NFKC").trim();
  const sig=log=>log?JSON.stringify(log.x.map(([n,s])=>[n,s])):"";
  const sum=(xs,k)=>xs.reduce((a,[,ss])=>a+ss.reduce((t,s)=>t+(k==="d"?(kindOf(s[2])==="d"?s[2][1].length:0):Number((s[2]==="u")===k)),0),0);
  const heading=(n,s)=>`${h(n)}　${s.length}組`;
  const disabled=v=>v?"disabled":"";
  function organize(source){
    const groups=new Map(),units=[];
    let name="";
    for(let i=0;i<source.length;i++){
      const row=source[i];
      if(!row||row.skip)continue;
      if(row.n)name=row.n;
      if(!name)continue;
      if(!groups.has(name))groups.set(name,[]);
      const sets=groups.get(name);
      row.s.forEach(([w,r],j)=>{
        const id=units.length,part={id,i,j,w,r,n:name,k:row.k||"",parent:id};
        units.push(part);
        if(row.k==="d"){
          const top=sets.at(-1);
          if(!top||top.k==="u")throw Error("ドロップがつながっていません。");
          part.parent=top.id;top.extra.push(id);
        }else{part.extra=[];sets.push(part)}
      });
    }
    return units;
  }
  function sections(units){
    const groups=new Map();
    for(const p of units)if(p.k!=="d"){
      if(!groups.has(p.n))groups.set(p.n,[]);
      groups.get(p.n).push(p);
    }
    return [...groups].map(([n,sets])=>({n,sets}));
  }
  // Recreate the history projection and ensure a drop never silently moves to a different parent.
  function project(units){
    const map=new Map();
    for(const p of units){
      if(!map.has(p.n))map.set(p.n,[]);
      const list=map.get(p.n);
      if(p.k==="d"){
        const parent=list.at(-1),unit=units[p.parent];
        if(!parent||parent.id!==p.parent||(unit.k==="u"||tech66.decode(unit.k))||unit.n!==p.n)throw Error("ドロップの親が変わるため移動できません。");
        if(!parent.data[2])parent.data[2]=["d",[]];
        if(parent.data[2][1].length>=5)throw Error("ドロップは本番１組につき５回までです。");
        parent.data[2][1].push([p.w,p.r]);
      }else list.push({id:p.id,data:tech66.set(p.w,p.r,p.k)});
    }
    return [...map].map(([n,sets])=>[n,sets.map(s=>s.data)]);
  }
  // Only split a line if its sets now have different owners or types. Each stroke moves once.
  function rebuild(base,rows,original,units){
    const index=new Map(),to=[],fix={},counts=new Map(),check=[];
    for(const st of base.st){
      const i=ntRowOf(st);counts.set(i,(counts.get(i)||0)+1);
    }
    for(const p of units){
      if(!index.has(p.i))index.set(p.i,[]);
      index.get(p.i).push(p);
    }
    let cursor=0,actual="";
    for(let i=0;i<rows.length;i++){
      const src=rows[i],items=index.get(i)||[];
      to[i]=cursor;
      if(!items.length){
        check.push(src);
        if(Object.hasOwn(base.fix,i))fix[cursor]=deep(base.fix[i]);
        if(src?.n&&!src.skip)actual=src.n;
        cursor++;continue;
      }
      const untouched=items.every(p=>eq(p,original[p.id]));
      const owner=src.n||actual;
      if(untouched&&owner===items[0].n){
        check.push(src);
        if(Object.hasOwn(base.fix,i))fix[cursor]=deep(base.fix[i]);
        actual=owner;cursor++;continue;
      }
      let last=null;
      for(const p of items){
        if(!last||actual!==p.n||last.k!==p.k){
          const first=!last;
          last={c:first?counts.get(i)||0:0,n:(first&&src.n||actual!==p.n)?p.n:"",k:p.k,s:[]};
          fix[cursor++]=last;actual=p.n;check.push(last);
        }
        last.s.push([p.w,p.r]);
      }
    }
    if(cursor>NTMAX||Object.keys(base.fix).some(i=>+i>=rows.length))throw Error("行を分けると120行を超えます。選ぶ範囲を減らしてください。");
    const st=base.st.map(line=>{
      const i=ntRowOf(line),j=to[i];
      if(!Number.isInteger(j))throw Error("筆跡の元の行を特定できません。");
      const next=line.map(([x,y])=>[x,y+(j-i)*NTROW]);
      if(ntRowOf(next)!==j)throw Error("筆跡の位置を保てないため中止しました。");
      return next;
    });
    if(!eq(project(organize(check)),project(units)))throw Error("種目の所属が変わるため反映できません。");
    return {page:{...base,fix,st},count:cursor-rows.length};
  }
  function present(){
    try{
      const raw=localStorage.getItem(LK),records=raw==null?[]:JSON.parse(raw);
      if(!Array.isArray(records))throw Error();
      const clean=records.map(cleanLog);
      if(clean.some(l=>!l)||new Set(clean.map(l=>l.id)).size!==clean.length)throw Error();
      return {raw,records,clean};
    }catch{throw Error("履歴を読み取れません。元の履歴を保護するため反映を中止しました。")}
  }

  const css=`#n44{margin:auto;padding:0;width:min(530px,calc(100vw - 10px));height:min(94dvh,910px);max-height:96dvh;max-width:none;border:none;border-radius:21px;background:#f3f7f5;color:#183c40;line-height:1.5;font-size:14px;color-scheme:light;overflow:hidden;box-shadow:0 16px 60px #031d3680}
#n44[open]{display:flex;flex-direction:column}#n44::backdrop{background:#051c27b3}
#n44 *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}#n44 [hidden]{display:none!important}
#n44 :is(input,button,select){font:inherit;line-height:1.35;margin:0;padding:9px 10px;min-height:44px;max-width:100%;background:white;border:1px solid #bbd1cb;color:#0c534b;border-radius:12px}
#n44 :is(input,select){width:100%;font-size:16px;color:#133739}
#n44 button{font-weight:720;cursor:pointer;touch-action:manipulation}
#n44 button:disabled{opacity:.5;cursor:default}#n44 button:active{transform:scale(.99)}
#n44 :is(input,button,select):focus-visible{outline:3px solid #61a48e;outline-offset:1px}
#n44 .strong{color:white;background:#006957;border-color:#006957}
#n44 .danger{color:#993d23;border-color:#d2ab90}
#n44 button.soft{background:#e1f0ea;border-color:#e1f0ea}
#n44 button.small{font-size:13px;min-height:38px;padding:7px 9px}
#n44 .wide{display:block;width:100%;margin:7px 0}
#n44 .btnline,#n44 .pair,#n44 .n44line,#n44 footer{display:flex;align-items:center;gap:7px}
#n44 .n44line{justify-content:space-between}#n44 .btnline{flex-wrap:wrap}#n44 .pair>*{flex:1}
#n44 header{background:#103b42;padding:11px 15px;color:white}
#n44 header button{color:#fff;background:#ffffff11;border-color:#ffffff4d;font-size:13px}
#n44 header b{font-size:18px;display:block;line-height:1.36}
#n44 header small{color:#a1e8cf;letter-spacing:.04em;line-height:1.6;font-size:12px}
#n44Body{overflow:auto;overscroll-behavior:contain;padding:12px;flex:1;scrollbar-width:thin;font-variant-numeric:tabular-nums}
#n44 footer{margin:0;background:white;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #d0dfdb}
#n44 footer button:last-child{flex:1;min-height:48px}
#n44 #n44Msg{color:#673e0e;background:#fff0c6;line-height:1.45;padding:10px 14px}
#n44 #n44Msg:empty,#n44 footer:empty{display:none}
#n44 :is(h3,p){color:#193f41;line-height:1.55;margin:4px 0 7px}
#n44 h3{font-size:17px;font-weight:760}#n44 h3.tight{margin:0}
#n44 p{font-size:13px;color:#405e5b}
#n44 p:last-child{margin-bottom:0}
#n44 small{display:block;color:#52726c;font-size:12px;line-height:1.58}
#n44 :is(.box,.summary,.problem,details){background:white;border:1px solid #d8e5df;padding:12px;border-radius:16px;margin:0 0 9px}
#n44 details{padding:10px 12px}
#n44 summary{cursor:pointer;font-weight:740;min-height:32px;line-height:1.55;padding:4px 0}
#n44 details[open] summary{margin-bottom:6px}
#n44 .problem{background:#fff3d8;color:#6e4318;border-color:#f4dfb0}
#n44 .problem p,#n44 .problem small{color:#684619}
#n44 .summary{background:linear-gradient(150deg,#10484f,#116252);color:white;border:0}
#n44 .summary :is(p,small){color:#d6efe9}
#n44 .summary .eyebrow{color:#a3e8da}
#n44 .summary strong{font-weight:750;font-size:18px;display:block;margin:1px 0 6px}
#n44 .meter{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));text-align:center;gap:6px}
#n44 .meter div{font-size:12px;padding:6px 0;border-radius:10px;background:#ffffff14;color:#e2f8ef}
#n44 .meter b{display:block;color:#f9ffe7;font-size:22px}
#n44 .meter div:first-child b{color:#ffdb83}
#n44 .eyebrow{font-size:12px;letter-spacing:.03em;color:#1d745d;font-weight:760;display:block}
#n44 .pill{display:inline-block;border-radius:7px;padding:4px 8px;background:#e3f3eb;color:#0b6153;font-size:12px;font-weight:720;line-height:1.5;margin:2px 2px 2px 0}
#n44 .pill.pending{color:#775121;background:#fff1ce}#n44 .pill.drop{color:#5756a1;background:#efedff}
#n44 .pill.dim{color:#45635f;background:#eff2f1}#n44 .pill.deleted{color:#843a29;background:#ffe9e0}
#n44 .setlist{display:flex;flex-wrap:wrap;gap:4px;margin:7px 0;align-items:flex-start}
#n44 .setlist span{font-weight:690;padding:6px 8px;border-radius:9px;background:#eff4f2;color:#124d47;font-size:14px}
#n44 .setlist span.u{background:#fff3d8;color:#704d15}
#n44 .setlist span.d{background:#eeebff;color:#4d467f}
#n44 .setlist b{font-size:11px;display:block}
#n44 .setlist small{font-size:12px;color:inherit}
#n44 details.inner{border-radius:10px;padding:6px 9px;margin-top:7px;background:#f9fbfa}
#n44 .details44{display:block;line-height:1.6;margin-top:6px;font-size:13px}
#n44 .line{border-top:1px solid #dce8e2;padding:9px 0}
#n44 label{display:block;font-size:13px;font-weight:740;margin:8px 0;line-height:1.65}
#n44 .ack{display:flex;align-items:center;cursor:pointer;gap:9px;padding:5px 0}
#n44 .ack input{width:22px;min-height:22px;height:22px;flex:0 0 22px;accent-color:#126f5a}
#n44 .matrix{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:9px 0}
#n44 .matrix button{text-align:left;position:relative}
#n44 .matrix button[aria-pressed=true]{background:#e2f4eb;color:#08483e;border:2px solid #168469;padding:8px 9px}
#n44 .matrix button[aria-pressed=true] small{color:#116253}
#n44 .matrix button small{font-size:12px}
#n44 .matrix button b{font-size:16px}
#n44 .matrix button em{font-style:normal;font-size:12px;font-weight:750;position:absolute;right:6px;top:6px}
#n44 .matrix .mini{grid-column:1/-1}
#n44 .editbox{background:#e8f4ee;border:1px solid #cee5db;padding:10px 12px;margin:9px 0;border-radius:14px}
#n44 .editbox label:first-child{margin-top:0}
#n44 .eq{color:#0e6755;font-weight:730}
#n44 .change{display:grid;grid-template-columns:minmax(0,1fr) 16px minmax(0,1fr);align-items:center;gap:6px;font-size:13px}
#n44 .change b{color:#14675a}
#n44 .setbtn{flex-shrink:0}
#n44 .sticky{position:sticky;top:-12px;background:#f3f7f5f7;z-index:1;padding:7px 0}
#n44 .sample44{display:block;border:1px solid #dce8e2;border-radius:12px;padding:8px;margin-bottom:7px;background:#fbfdfa}
#n44 .sample44 svg{display:block;max-width:100%;width:100%;height:57px}
#n44 .sample44 path{fill:none;stroke:#183440;stroke-width:7;stroke-linecap:round;stroke-linejoin:round}
#n44 .matrix button[aria-pressed=true] small:first-child:before{content:"✓ ";font-weight:bold}
#n44 .stamp{display:grid;place-items:center;height:55px;width:55px;background:#dff8c4;color:#0d5642;font-size:29px;border-radius:50%;margin:6px auto 8px}
@media(max-width:350px){#n44Body{padding-inline:9px}#n44 :is(.box,.summary,.problem){padding:10px}#n44 :is(button,footer button){font-size:13px;padding:8px 7px}#n44 footer{padding-inline:8px}#n44 header{padding-inline:11px}#n44 .setlist span{font-size:13px}#n44 .matrix button b{font-size:14px}#n44 .matrix button[aria-pressed=true]{padding:7px 6px}}`;
  function open(){

    if(!ntP||ntPad.length||ntS||location.hash!=="#note"||$("n44"))return;
    const day=ntD,seq=ntSeq35,backup=nt32Backup;
    if(day>today()||!within(day,18000,40000))return ntSay("記録する日付を確認してください。");
    const dlg=document.createElement("dialog");
    dlg.id="n44";dlg.setAttribute("aria-labelledby","n44Title");
    dlg.innerHTML=`<style>${css}</style><header class="n44line"><div><small>${day===today()?"今日　":""}${isoOf(day)}　／　手書きノート</small><b id="n44Title"></b></div>${b("exit","閉じる")}</header><div id="n44Body"></div><div id="n44Msg" role="status"></div><footer id="n44Footer"></footer>`;
    const q=k=>dlg.querySelector("#n44"+k),body=q("Body"),footer=q("Footer");
    const say=t=>{q("Msg").textContent=t};
    const show=(page,title,html,buttons,top=0)=>{
      view=page;q("Title").textContent=title;body.innerHTML=html;footer.innerHTML=buttons;body.scrollTop=top;say("");
    };
    const current=()=>ntD===day&&location.hash==="#note"&&ntSeq35===seq&&dlg.isConnected;
    const fresh=()=>current()&&ntP===page&&eq(ntP,base)&&!ntPad.length&&!ntS;
    const dirty=()=>original.some((p,i)=>!eq(p,units[i]));
    const edits=()=>units.filter(p=>!eq(p,original[p.id]));
    let page,base,rows,original,units,history,before,old,xs,same=[],taken,alerts=[],gone=[],changed=[],sameDay=[],stats;
    let view="",busy=false,detached=false,receipt=null,noteUndo=null,scroll=0,action="";
    let selected=new Set(),setName="",used=[],redo=[],focus=-1;
    const recordName=()=>old?old.n:nameFor(xs.map(e=>e[0])).replace(/トレ$/,"の日").replace("自分のメニュー","手書きのトレ");
    const sameSession=(a,b)=>a.length===b.length&&a.every(([n,s])=>b.some(([nn,ss])=>n===nn&&eq(s,ss)));
    const oldId=()=>old?.id||"";
    function refresh(){
      page=ntP;base=deep(page);rows=deep(ntRow.slice(0,ntMany()));xs=ntItems().xs;
      original=organize(rows);units=deep(original);used=[];redo=[];selected.clear();focus=-1;
      if(!sameSession(project(original),xs))throw Error("種目とセットの対応を確認してください。");
      history=present();
      const linked=base.id&&history.clean.find(l=>l.id===base.id);
      if(linked&&(linked.d!==day||linked.k!=="g"))throw Error("以前の記録の日付や種類が変わりました。履歴を確認してください。");
      old=linked||null;
      before=old?.x||[];taken=!!old&&sig(old)===JSON.stringify(xs);
      gone=before.filter(([n])=>!xs.some(([m])=>m===n));
      changed=xs.filter(([n,s])=>!before.some(([m,t])=>m===n&&eq(s,t)));
      sameDay=history.clean.filter(l=>l.d===day&&l.id!==oldId()&&l.k==="g");
      same=sameDay.filter(l=>sameSession(xs,l.x));
      alerts=[];
      if(base.id&&!old)alerts.push("元の履歴が見つかりません。削除した記録を戻さず、この内容で新しい１件を作ります。");
      if(old&&sig(old)!==base.sig&&!taken)alerts.push("前回の反映後に履歴が変更されました。ノートの内容で上書きすると履歴側だけの変更は消えます。");
      if(before.length!==new Set(before.map(([n])=>n)).size)alerts.push("履歴では同じ種目が分かれています。反映すると１種目にまとまり、上限回数は先頭の値になります。");
      if(gone.length)alerts.push(gone.length+"種目がこの記録から外れます。");
      const extras=items=>items.flatMap(([n,s])=>s.flatMap((a,i)=>["f","p"].includes(kindOf(a[2]))?[[n,i,a[2]]]:[]));
      if(extras(before).length&&!eq(extras(before),extras(xs)))alerts.push("以前の補助やレストポーズの内容が変わります。回数と秒数をご確認ください。");
      if(same.length)alerts.push("同日に同じ種目とセットの別記録があります。反映すると同じ内容が２件以上になります。");
      const seen=rows.filter(r=>r&&!r.skip&&r.n);
      const empty=seen.filter(r=>!xs.some(([n])=>n===r.n));
      const onlyWarm=xs.filter(([,s])=>s.every(v=>v[2]==="u"));
      const skip=rows.filter(r=>r?.skip).length;
      stats={seen,empty,onlyWarm,skip};
      if(!sum(xs,false))alerts.push("全セットがアップです。本番セットはありません。");
    }
    function badgeTitle(n,s){
      const prev=before.find(a=>a[0]===n);
      if(!old)return "";
      if(!prev)return badge("追加");
      return eq(prev[1],s)?badge("変更なし","dim"):badge("更新","pending");
    }
    function setsView(n,ss,limit=ss.length,offset=0){
      const items=ss.slice(0,limit).map(([w,x,t],i)=>{
        const kind=kindOf(t),add=kind==="d"?t[1].map(([a,r])=>`<small>↳ ${h(label(a,r,n))}</small>`).join(""):kind==="f"?`<small>補助 ${t[1]}回</small>`:kind==="p"?`<small>${t[1]}秒後 ${t[2]}回</small>`:"";
        return `<span class="${kind}">${kind?`<b>${i+offset+1} ・ ${kind==="u"?"アップ":kind==="d"?"本番＋ドロップ":kind==="p"?"レストポーズ":"本番＋補助"}</b>`:""}${h(label(w,x,n))}${add}</span>`;
      });
      return `<div class="setlist">${items.join("")}</div>`;
    }
    function metrics(){
      return `<div class="meter"><div><b>${sum(xs,false)}</b>本番</div><div><b>${sum(xs,true)}</b>アップ</div><div><b>${sum(xs,"d")}</b>ドロップ</div></div>`;
    }
    function details(n,sets,past){
      const main=sets.filter(s=>s[2]!=="u");
      const total=main.reduce((s,p)=>s+p[1],0);
      return `<small>本番 ${main.length}組　計 ${total}${h(unitOf(n))}（追加分を除く）</small>
        ${past&&!eq(sets,past)?`<details class="inner"><summary>変更前の${past.length}組を確認</summary>${setsView(n,past)}</details>`:""}`;
    }


    function overview(remember=false){
      const all=xs.length;
      const cards=xs.map(([n,sets],i)=>{
        const count=stats.seen.filter(p=>p.n===n).length,prev=before.find(a=>a[0]===n)?.[1];
        return `<section class="box" data-order44="${i}"><div class="n44line"><div><div>${badgeTitle(n,sets)}${count>1?badge(`同名 ${count}か所を合算`,"dim"):""}</div><h3 class="tight">${h(n)}</h3></div>
          ${b("edit:"+i,"選んで直す","small setbtn")}</div>
          ${setsView(n,sets,6)}
          ${sets.length>6?`<details class="inner"><summary>残り${sets.length-6}組</summary>${setsView(n,sets.slice(6),sets.length,6)}</details>`:""}
          ${details(n,sets,prev)}</section>`;
      }).join("");
      const stamp=taken?"履歴と一致":old?"１件を書き直す":"新しい１件";
      const overview=`<div class="summary"><span class="eyebrow">${all}種目 ／ ${stamp}</span>
        <strong>${h(recordName())}</strong>${metrics()}
        ${old?`<small>元の記録名・メモ・時間は維持します。</small>`:""}</div>`;
      const status=[
        stats.skip?`読まない行 ${stats.skip}件`:"",
        stats.empty.length?"セットなし "+[...new Set(stats.empty.map(r=>h(r.n)))].join("・"):"",
        stats.onlyWarm.length?"アップだけ "+stats.onlyWarm.map(([n])=>h(n)).join("・"):""
      ].filter(Boolean);
      const duplicate=sameDay.length?`<details class="${same.length?"problem":""}"${same.length&&!taken?" open":""}><summary>同日のほかの筋トレ ${sameDay.length}件</summary>
        <small>他の記録は変更しません。二重の記録にならないか確認してください。</small>
        ${sameDay.map(l=>`<details class="inner"><summary>${same.includes(l)?badge("同じ内容","pending"):""}${h(l.n)}</summary>
          ${l.x.map(([n,s])=>`<div class="line"><b>${h(n)}</b>${setsView(n,s)}</div>`).join("")}</details>`).join("")}</details>`:"";
      const prior=old&&!taken?`<details><summary>変更前の履歴をすべて見る</summary>${before.map(([n,s,hi])=>`<div class="line"><b>${h(n)}</b>${hi?badge("上限 "+hi+"回","dim"):""}${setsView(n,s)}</div>`).join("")}</details>`:"";
      const excluded=gone.map(([n,s])=>`<div class="problem">${badge("履歴から外れる","deleted")}<h3>${h(n)}</h3>${setsView(n,s)}</div>`).join("");
      const stale=old&&draft()?.ed===old.id;
      const conflict=stale?`<div class="problem"><b>トレ画面でこの記録を編集中です。</b><p>そちらの編集を終えてから開き直してください。下書きは残っています。</p></div>`:
        !taken&&alerts.length?`<div class="problem"><b>反映前に確認</b>${alerts.map(a=>`<p>${a}</p>`).join("")}</div>`:"";
      const summary=old&&!taken?`<p>${changed.length}種目を追加・変更 ／ ${gone.length}種目が外れます。${!changed.length&&!gone.length?"並び順だけが変わります。":""}</p>`:"";
      const restore=noteUndo?`<div class="box"><small>この画面で直前に行ったノート修正だけを戻せます。履歴は変わりません。</small>${b("undoPage","直前のノート修正を戻す","wide small")}</div>`:"";
      const ack=!taken&&!stale&&alerts.length?`<label class="ack problem"><input type="checkbox" id="n44Ack">注意点と反映内容を確認しました</label>`:"";
      const label=taken?(base.sig!==sig(old)?"ノートとの対応を修復":"確認を終える"):old?"履歴を更新":"履歴に１件追加";
      show("overview",taken?"反映内容を確認":"記録前の確認",
        overview+restore+conflict+prior+duplicate+(status.length?`<details><summary>記録の内訳・含まない行</summary>${status.map(s=>`<p>${s}</p>`).join("")}</details>`:"")+summary+excluded+cards+ack,
        b("exit","ノートへ")+b(taken&&base.sig===sig(old)?"exit":"save",label,"strong",disabled(stale||ack)),remember?scroll:0);
    }


    const kindName=p=>p.k==="d"?"ドロップ":p.k==="u"?"アップ":tech66.label(p.k)||"本番";
    const desc=p=>`${p.n} ／ ${kindName(p)}　${label(p.w,p.r,p.n)}`;
    const sel=()=>[...selected].map(id=>units[id]).filter(p=>p&&p.n===setName);
    const rowsFor=()=>units.filter(p=>p.n===setName);
    function pickGroup(name){
      setName=name;action="";selected.clear();focus=-1;editor();
    }
    function editor(top=0){
      const names=sections(units).map(g=>g.n);
      if(!names.includes(setName))setName=names[0];
      const u=unitOf(setName);
      const options=[
        ["w","重量を指定（kg）"],["dw","重量を増減（kg）"],
        ["r","回数・時間を指定（"+u+"）"],["dr","回数・時間を増減（"+u+"）"],
        ...(u==="回"?[["swap","重量と回数を入れ替える"]]:[]),
        ["up","アップに変更"],["normal","本番に変更"],["rename","別の種目へ移す"]
      ];
      if(!options.some(([k])=>k===action))action="w";
      const count=edits().length;
      const tools=row(b("all","本番","soft small")+b("warm","アップ","soft small")+b("drops","ドロップ","soft small")+b("same","同じ重さ","soft small")+b("reset","解除","small"),"btnline");
      const switcher=`<label>直す種目<select id="n44Name">${names.map((n,i)=>`<option value="${i}"${setName===n?" selected":""}>${h(n)}</option>`).join("")}</select></label>`;
      const tile=rowsFor().map((p,i)=>{
        const changed=!eq(p,original[p.id]);
        return b("pick:"+p.id,`<small>${p.i+1}行 ${p.j+1}組・${kindName(p)}</small><b>${h(label(p.w,p.r,p.n))}</b>
          ${p.extra?.length?`<small>＋ドロップ ${p.extra.length}回</small>`:""}${p.k==="d"?`<small>↳ ${units[p.parent].i+1}行 ${units[p.parent].j+1}組に付属</small>`:""}
          ${changed?badge("変更中"):""}`,"",`aria-pressed="${selected.has(p.id)}" aria-label="${i+1}個目 ${h(desc(p))}"`);
      }).join("");
      const select=`<div class="editbox" id="n44Config"><label>② 選んだ分を直す<select id="n44Action">${options.map(([k,t])=>`<option value="${k}"${k===action?" selected":""}>${h(t)}</option>`).join("")}</select></label>
        <div id="n44Input"></div><div id="n44Proposal"></div>
        ${b("stage","変更を仮置き","strong wide","disabled")}</div>`;
      show("edit","まとめて直す",
        `<div class="n44line">${b("undo","１つ戻す","small",disabled(!used.length))}${b("redo","やり直す","small",disabled(!redo.length))}<small>${count}件 変更中</small></div>
        ${switcher}<div class="sticky"><div class="n44line"><b>① セットを選ぶ</b><span class="eyebrow" id="n44Count"></span></div>${tools}</div>
        <div class="matrix">${tile}</div>
        <small>上のボタンでまとめて選び直せます。「同じ重さ」は直前に選んだ１件と種類・重量が一致するものです。</small>
        ${select}<small>仮置きしてから別の種目も続けて直せます。まだノートと履歴は変更しません。</small>`,
        b("cancelEdit","戻る")+b("next",count?`変更 ${count}件を確認`:"② 変更欄へ","strong"),top);
      config();
    }
    function config(){
      const u=unitOf(setName),unit=action.endsWith("w")?"kg":u;
      const choices=sections(units).map(g=>g.n).filter(n=>n!==setName&&unitOf(n)===u);
      const delta=action==="dw"||action==="dr";
      const input=action==="rename"?`<label>移動先の種目名<input type="text" id="n44V" maxlength="60" autocomplete="off" placeholder="同じ単位の種目へ"></label>
        ${choices.length?`<select id="n44Dest" aria-label="同じ単位の種目を選ぶ"><option value="">ノートから選ぶ</option>`+choices.map(n=>`<option value="${h(n)}">${h(n)}</option>`).join("")+"</select>":""}
        <small>元の行の順番で統合します。親のセットを選ぶとドロップも一緒に移ります。</small>`:
        ["up","normal","swap"].includes(action)?`<p>${action==="swap"?"例　3kg × 100回 → 100kg × 3回。元の重さが正の整数のときだけ使えます。":"ドロップの親は本番のままにします。"}</p>`:
        `<label>${delta?"増減する量":"変更後の値"}（${unit}）<input id="n44V" inputmode="${unit==="kg"?"decimal":"numeric"}" maxlength="10" placeholder="${delta?"増減を入力":"数値を入力"}" autocomplete="off"></label>
        ${delta?row(b("minus","減らす","",`aria-pressed="false"`)+b("plus","増やす","",`aria-pressed="true"`)):""}
        ${row((unit==="kg"?(delta?[1,1.25,2.5,5,10]:[0,20,40,60,80,100]):delta?[1,2,5,10]:u==="回"?[1,3,5,8,10,12]:[15,30,45,60]).map(v=>b("value:"+v,String(v),"small")).join(""),"btnline")}`;
      q("Input").innerHTML=input;proposal();
    }
    const decrease=()=>dlg.querySelector('[data-n44="minus"]')?.getAttribute("aria-pressed")==="true";
    function proposed(){
      const selectedNow=sel();
      if(!selectedNow.length)throw Error("先にセットを選んでください。");
      const s=action==="rename"?q("V").value.trim():compact(q("V")?.value||"");
      let value;
      if(["w","dw","r","dr"].includes(action)){
        if(!s)return null;
        if(!(action.endsWith("w")?/^\d{1,3}(?:\.\d{1,2})?$/:/^\d{1,3}$/).test(s))throw Error(action.endsWith("w")?"重さは0〜999.99kgです。":"回数・時間は１〜999の整数です。");
        value=+s*(decrease()?-1:1);
      }
      if(action==="rename"){
        if(!s)return null;
        if(s.length>60||s.startsWith("=")||unitOf(s)!==unitOf(setName))throw Error("移動先は同じ単位で60文字以内の種目にしてください。");
      }
      const map=new Map();
      function put(p,v){if(!eq(p,v))map.set(p.id,{id:p.id,from:p,to:v})}
      for(const p of selectedNow){
        const v={...p};
        switch(action){
          case "w":v.w=value;break;
          case "dw":v.w=Math.round((p.w+value)*100)/100;break;
          case "r":v.r=value;break;
          case "dr":v.r+=value;break;
          case "swap":v.w=p.r;v.r=p.w;break;
          case "up":case "normal":
            if(p.k==="d"||action==="up"&&p.extra.length)throw Error("ドロップやその親を外して選び直してください。");
            v.k=action==="up"?"u":"";break;
          case "rename":
            if(p.k==="d"&&!selected.has(p.parent))throw Error("ドロップだけ移せません。親の本番セットを選んでください。");
            v.n=s;
            for(const i of p.extra||[])put(units[i],{...units[i],n:s});
            break;
        }
        if(!Number.isFinite(v.w)||v.w<0||v.w>999.99||!Number.isInteger(v.r)||v.r<1||v.r>999)throw Error("変更後の重量は0〜999.99kg、回数・時間は１〜999の整数です。全件とも未変更です。");
        put(p,v);
      }
      if(!map.size)throw Error("変更前と同じです。");
      const next=units.map(p=>map.get(p.id)?.to||p);
      project(next);
      return [...map.values()].sort((a,b)=>a.id-b.id);
    }
    function changeLine(from,to){
      const txt=(p,o)=>`${p.n!==o.n?h(p.n)+"<br>":""}${p.k!==o.k?kindName(p)+" ":""}${h(label(p.w,p.r,p.n))}`;
      return `<div class="line"><small>${from.i+1}行目・${from.j+1}組目　${h(from.n)} ${kindName(from)}</small>${row(`<span>${txt(from,to)}</span><span>→</span><b>${txt(to,from)}</b>`,"change")}</div>`;
    }
    function proposal(){
      const btn=dlg.querySelector('[data-n44="stage"]');btn.disabled=true;btn.textContent="変更を仮置き";
      const n=sel().length;q("Count").textContent=n+"件選択";
      const next=dlg.querySelector('[data-n44="next"]'),count=edits().length;
      next.textContent=n||!count?"② 変更欄へ":`変更 ${count}件を確認`;
      next.disabled=!n&&!count;
      q("Proposal").innerHTML="";
      if(!n)return;
      try{
        const list=proposed();
        if(!list)return;
        btn.disabled=false;btn.textContent=list.length+"件の変更を仮置き";
        q("Proposal").innerHTML=list.slice(0,4).map(m=>changeLine(m.from,m.to)).join("")+
          (list.length>4?`<details><summary>残り${list.length-4}件</summary>${list.slice(4).map(m=>changeLine(m.from,m.to)).join("")}</details>`:"");
      }catch(e){q("Proposal").textContent=e.message}
    }
    function mark(){
      body.querySelectorAll('.matrix [data-n44]').forEach(z=>z.setAttribute("aria-pressed",selected.has(+z.dataset.n44.split(":")[1])));
      say("");proposal();
    }
    function stage(){
      const list=proposed();if(!list)return;
      for(const x of list)units[x.id]=x.to;
      used.push(list);if(used.length>30)used.shift();redo=[];
      selected.clear();focus=-1;editor();
      say("仮置きしました。ほかの種目も直すか、変更を確認してください。");
    }
    function reverse(forward){
      const stack=forward?redo:used;
      const list=stack.pop();if(!list)return;
      for(const x of list)units[x.id]=forward?x.to:x.from;
      (forward?used:redo).push(list);focus=-1;selected.clear();editor();
    }

    function proof(){
      let i=-1;
      return edits().map(p=>{
        const pieces=[];
        if(i!==p.i){
          i=p.i;
          const st=ntOf(i);
          if(st.length)pieces.push(`<div class="sample44"><small>${i+1}行目の筆跡を照合</small>${ntMini(st)}</div>`);
        }
        pieces.push(changeLine(original[p.id],p));
        return pieces.join("");
      }).join("");
    }
    function preview(){
      if(!dirty())return;
      project(units);
      const {count}=rebuild(base,rows,original,units);
      show("preview","ノートの修正を確認",
        `<section class="summary"><span class="eyebrow">履歴はまだ変わりません</span><strong>${edits().length}件を修正</strong>
        <p>同じ日のノートだけに反映します。${count?`${count}行を追加し、分かれた行の筆跡は最初の行に残します。`:"筆跡と行の位置を保ちます。"}</p></section>
        <div class="box">${proof()}</div>`,
        b("back","戻る")+b("write","ノートだけ修正","strong"));
    }


    const changedMessage="確認中にノートか履歴が変わりました。閉じてから開き直してください。";
    function requireFresh(){
      if(!fresh()||localStorage.getItem(LK)!==history.raw)throw Error(changedMessage);
    }
    function adopt(next,list){
      if(!current())return;
      ntP=next;ntList=list;ntAsk=false;ntT=Date.now();ntSlow=false;
      ntAll();ntDraw();
    }
    async function writeEdits(){
      if(view!=="preview"||!dirty())return;
      requireFresh();
      const {page:next}=rebuild(base,rows,original,units);
      const count=edits().length;
      const list=await nt32Write("sort",day,base,next,backup);
      if(!current())return;
      noteUndo=base;adopt(next,list);refresh();overview();
      ntSay(`${count}件をノートに反映しました。履歴は変わっていません。`);
      say("ノートに反映しました。履歴に入れる前に内容を確認してください。");
    }

    async function undoEdits(){
      if(!noteUndo||view!=="overview")return;
      if(!confirm("前のノート修正を１回戻しますか？ 履歴は変わりません。"))return;
      requireFresh();
      const next=noteUndo;
      const list=await nt32Write("sort",day,base,next,backup);
      if(!current())return;
      noteUndo=null;adopt(next,list);refresh();overview();ntSay("ノートの修正を１つ戻しました。");
      say("ノートの修正を１つ戻しました。履歴は変わっていません。");
    }
    // The page is in IndexedDB; logs are in localStorage. Recheck both on the final
    // write, abort on a failed history write and restore our exact value if IDB aborts.
    async function transfer(target,next,desired){
      if(!await ntSaving||nt37Unwritten.has(day))throw Error("書きかけのノートを端末に再保存してからやり直してください。");
      const db=await openDb(),key="note:"+day;
      requireFresh();
      const expected=history.raw,encoded=JSON.stringify(desired);
      return new Promise((resolve,reject)=>{
        const tx=db.transaction("kv","readwrite"),kv=tx.objectStore("kv");
        const source=kv.get(key),days=kv.get("notes");
        let list,issue="ノートを保存できませんでした。空き容量を確認してください。",attempted=false;
        const stop=msg=>{issue=msg;tx.abort()};
        tx.oncomplete=()=>resolve({list,encoded});
        tx.onabort=()=>{
          if(attempted){
            try{
              const live=localStorage.getItem(LK);
              if(live===encoded&&live!==expected){
                if(expected==null)localStorage.removeItem(LK);else localStorage.setItem(LK,expected);
              }else if(live!==expected)issue="別の変更があります。履歴とノートの内容を確認してください。";
            }catch{issue="履歴の状態が未確認です。もう一度反映せず、先に履歴を確認してください。"}
          }
          reject(Error(issue));
        };
        days.onsuccess=()=>{
          try{
            requireFresh();
            if(!eq(ntClean(source.result),ntClean(base)))return stop(changedMessage);
            if(!Array.isArray(days.result)||!days.result.includes(day))return stop("保存済みの日付を確認できません。ノートを開き直してください。");
            list=days.result;
            const put=kv.put(next,key);
            put.onsuccess=()=>{
              try{
                requireFresh();
                if(draft()?.ed===target)return stop("この記録をトレ画面で編集中です。先にそちらを確認してください。");
                if(expected!==encoded){
                  attempted=true;
                  if(!keep(LK,desired))return stop(NOSAVE);
                }
                if(localStorage.getItem(LK)!==encoded)stop(changedMessage);
              }catch(e){stop(e.message||NOSAVE)}
            };
          }catch(e){stop(e.message||changedMessage)}
        };
      });
    }
    async function commit(){
      if(view!=="overview"||dirty()||!xs.length)return;
      requireFresh();
      if(!taken&&alerts.length&&!q("Ack")?.checked)throw Error("注意点を確認してください。");
      if(!eq(ntItems().xs,xs)||nt32Groups().error||day>today())throw Error(changedMessage);
      const id=oldId()||newId(),l=cleanLog({id,d:day,k:"g",n:recordName(),
        x:xs.map(([n,sets])=>[n,sets,before.find(x=>x[0]===n)?.[2]??0]),m:old?.m||"",t:old?.t||0});
      if(!l||sig(l)!==JSON.stringify(xs)||(!old&&history.clean.some(z=>z.id===id)))throw Error("セットを正しく記録できません。数値と種目名を確認してください。");
      const next={...base,id,sig:JSON.stringify(xs)},data=deep(history.records);
      if(!old){
        data.push(l);data.sort((a,b)=>a.d-b.d||(a.id<b.id?-1:a.id>b.id?1:0));
      }else if(!taken){
        const i=data.findIndex(x=>x.id===id);
        if(i===-1)throw Error(changedMessage);
        // Keep the original label, note, duration and other non-set metadata.
        data[i]={...data[i],x:l.x};
      }
      const previous={page:base,records:history.records,id};
      const {list,encoded}=await transfer(id,next,data);
      if(!current())return;
      adopt(next,list);
      const title=taken?"対応を修復しました":old?"履歴を更新しました":"履歴に追加しました";
      ntSay(`${dstr(day)}の${title}。`);
      page=ntP;base=deep(page);
      history={...history,raw:encoded};
      receipt=previous;noteUndo=null;
      show("receipt","反映内容",
        `<div class="summary" style="text-align:center"><span class="stamp">✓</span><strong>${title}</strong><p>${isoOf(day)} ・ ${h(l.n)}</p>${metrics()}</div>
         <div class="box"><b>${xs.length}種目</b>${xs.map(([n,s])=>`<div class="line">${heading(n,s)}${setsView(n,s)}</div>`).join("")}</div>
         <div class="box"><b>反映を取り消したいとき</b><p>この画面を閉じるまで、直前の反映だけを取り消せます。ノートのセットと筆跡は残ります。ほかの画面で記録が変わると取り消せません。</p>
         </div>`,
        b("revert","反映を取り消す","danger")+b("day","この日の記録","strong"));
    }
    async function revert(){
      if(view!=="receipt"||!receipt)return;
      if(!confirm("直前に反映した履歴を元に戻しますか？ ノートの入力は残ります。"))return;
      const {page:next,records,id}=receipt;
      const {list}=await transfer(id,next,records);
      if(!current())return;
      receipt=null;adopt(next,list);refresh();overview();
      ntSay("反映を取り消しました。ノートの入力は残っています。");
      say("直前の反映だけを取り消しました。");
    }


    function close(){
      if(detached)return;
      detached=true;window.removeEventListener("hashchange",close);
      dlg.close();dlg.remove();
    }
    const discard=()=>!dirty()||confirm("仮置きした変更を取り消しますか？ ノートと履歴は変わりません。");
    function exit(){if(!busy&&discard())close()}
    async function execute(fn){
      if(busy)return;
      busy=true;dlg.setAttribute("aria-busy","true");say("端末に保存しています…");
      try{await fn()}
      catch(e){say(e.message||"保存できませんでした。画面を閉じて確認してください。")}
      finally{busy=false;dlg.removeAttribute("aria-busy")}
    }
    function input(e){
      if(busy)return;
      const t=e.target;
      if(t===q("Ack")){
        const save=dlg.querySelector('[data-n44="save"]');
        if(save)save.disabled=!t.checked;
      }
      if(t===q("Name"))pickGroup(sections(units)[+t.value].n);
      if(t===q("Action")){action=t.value;config()}
      if(t===q("Dest")){q("V").value=t.value;proposal()}
      if(t===q("V"))proposal();
    }
    dlg.onchange=e=>{if(e.target.tagName==="SELECT"||e.target===q("Ack"))input(e)};
    dlg.oninput=e=>{if(e.target===q("V"))input(e)};
    dlg.onclick=e=>{
      const target=e.target.closest("button[data-n44]");if(busy||!target||target.disabled)return;
      const [k,arg]=target.dataset.n44.split(":"),i=+arg;
      say("");
      try{
        if(k==="exit")return exit();
        if(k==="edit"){scroll=body.scrollTop;return pickGroup(xs[i][0])}
        if(k==="pick"){
          if(selected.has(i)){selected.delete(i);focus=[...selected].at(-1)??-1}
          else{selected.add(i);focus=i}
          return mark();
        }
        if(["all","warm","drops","reset","same"].includes(k)){
          const p=units[focus];
          if(k==="same"&&!p)return say("基準にするセットを１件選んでください。");
          const list=rowsFor().filter(z=>k==="same"?p.k===z.k&&p.w===z.w:k==="all"?!z.k:k==="warm"?z.k==="u":k==="drops"?z.k==="d":false);
          selected=new Set(list.map(z=>z.id));focus=list.at(-1)?.id??-1;
          mark();if(!list.length&&k!=="reset")say("この種目には該当するセットがありません。");return;
        }
        if(k==="minus"||k==="plus"){
          for(const key of ["minus","plus"])dlg.querySelector(`[data-n44="${key}"]`).setAttribute("aria-pressed",k===key);
          return proposal();
        }
        if(k==="value"){q("V").value=arg;return proposal()}
        if(k==="stage")return stage();
        if(k==="undo"||k==="redo")return reverse(k==="redo");
        if(k==="next"){
          if(sel().length){q("Config").scrollIntoView({block:"nearest"});return}
          return preview();
        }
        if(k==="cancelEdit"){
          if(!discard())return;
          units=deep(original);used=[];redo=[];selected.clear();return overview(true);
        }
        if(k==="back")return editor();
        if(k==="write")return execute(writeEdits);
        if(k==="undoPage")return execute(undoEdits);
        if(k==="save")return execute(commit);
        if(k==="revert")return execute(revert);
        if(k==="day"){
          close();const button=document.querySelector("#ntSum [data-tools=day32]");
          if(button)button.click();else location.hash="#past";
        }
      }catch(e){say(e.message||"選択した内容を確認してください。")}
    };
    dlg.oncancel=e=>{e.preventDefault();exit()};
    dlg.onclose=close;window.addEventListener("hashchange",close);
    try{
      document.body.append(dlg);refresh();overview();dlg.showModal();
    }catch(e){close();ntSay(e.message||"ノートを開き直してください。")}

  }
  return Object.freeze({open});
})();

// 段階セット。プレビューと手直しはこの画面内で行い、日付・元ページを照合してから末尾に追記する。
window.nt55=(()=>{
 const cap=20,clone=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const norm=v=>v.normalize('NFKC').trim().replace(/[→⇒➜、,]/g,'/').replace(/[×＊✕✖*]/g,'x').toLowerCase();
 const kg=v=>/^\d{1,3}(?:\.\d{1,2})?$/.test(v)&&+v<=600?Math.round(+v*100):null;
 const reps=v=>/^\d{1,3}$/.test(v)&&+v>0?+v:null;
 const validName=n=>!!n&&n.length<=60&&!n.startsWith('=')&&unitOf(n)==='回';
 const kinds={'':'本番',u:'アップ',d:'ドロップ'};
 const weight=w=>w?w+'kg':'自重';
 const label=a=>weight(a.w)+' × '+a.x+'回';
 const b=(op,text,style='',attrs='')=>`<button type="button" class="${style}" data-s55="${op}" ${attrs}>${text}</button>`;
 const disabled=v=>v?'disabled':'';
 const toggle=(op,text,value)=>b(op,text,'','aria-pressed="'+value+'"');
 const num=(id,v,l,max=6)=>`<input id="s55${id}" inputmode="${max===3?'numeric':'decimal'}" value="${esc(String(v))}" maxlength="${max}" autocomplete="off" aria-label="${l}">`;
 const toSegments=text=>norm(text).split('/').map(z=>z.trim());
 function tokens(text){
  const parts=toSegments(text);
  if(parts.length>cap)throw Error('一度に20段までです。');
  return parts.map((v,i)=>{
   const m=v.replace(/\s*(kg|回|x)\s*/g,'$1').match(/^(?:(\d{1,3}(?:\.\d{1,2})?)(?:kg)?x)?(\d{1,3})(?:回)?$/);
   if(!m||!reps(m[2])||m[1]&&kg(m[1])===null)throw Error(!v&&i===parts.length-1?'次の回数を入力してください。':(i+1)+'段目を確認してください。例　100×3 → 2 → 1');
   return {w:m[1]?kg(m[1]):null,x:+m[2]};
  });
 }
 function check(rows){
  let p=null,count=0;
  for(const [i,a] of rows.entries()){
   if(a.k==='d'){
    if(!p||p.k==='u')return (i+1)+'段目のドロップの前に本番を置いてください。';
    if(a.w>=p.w)return (i+1)+'段目のドロップは直前より軽くしてください。通常セットにも変更できます。';
    if(++count>5)return '本番１組へのドロップは５段までです。';
   }else count=0;
   p=a;
  }
  return '';
 }
 function generate(f){
  const parsed=tokens(f.r);
  let w=kg(norm(f.w));
  const step=kg(norm(f.step));
  const inline=parsed.some(a=>a.w!==null);
  if(f.dir!=='flat'&&parsed.slice(1).some(a=>a.w!==null))throw Error('２段目以降にも重量を書いたときは「一定」を選んでください。');
  if(f.dir!=='flat'&&(!step||step<=0))throw Error('刻みを0.01〜600kgで入力してください。');
  if(inline&&parsed[0].w!==null&&f.w.trim()&&w!==parsed[0].w)throw Error('最初の重量と１段目の重量が違います。どちらかを消すか、同じ値にしてください。');
  const rows=parsed.map((a,i)=>{
   if(a.w!==null)w=a.w;
   if(w===null)throw Error('最初の重量を0〜600kg、小数第２位までで入力してください。自重は0です。');
   const shift=f.dir==='peak'?Math.min(i,parsed.length-i-1):f.dir==='up'?i:f.dir==='down'?-i:0;
   const current=w+shift*step;
   if(current<0||current>60000)throw Error((i+1)+'段目が0〜600kgを外れます。最初の重量か刻みを調整してください。');
   return {w:current/100,x:a.x,k:f.kind==='d'&&!i?'':f.kind};
  });
  if(f.kind==='d'&&rows.length<2)throw Error('ドロップの回数をもう１段足してください。');
  const err=check(rows);if(err)throw Error(err);
  return rows;
 }
 function open(){
  if(location.hash!=='#note'||!ntP||!$('n49Pick')||$('nt55panel'))return;
  if(ntS||ntPad.length)return ntSay('書きかけの行を先に確認してください。');
  if(nt37Unclear()||nt32Groups().error)return ntSay('曖昧な行やドロップを先に確認してください。');
  if(ntMany()>=NTMAX)return ntSay('この日のノートは120行までです。');
  const day=ntD,seq=ntSeq35,original=clone(ntP),backup=nt32Backup,rowsBefore=ntMany(),prevName=ntCur();
  const initial={w:$('n49W').value,r:$('n49R').value,warm:$('n49Warm').checked};
  const pending=!!nt49?.pending(),keys=!$('n49Numbers').hidden;
  if(pending&&!validName(prevName))return ntSay('段階セットは「回」の種目用です。未追加の数字を先に確認してください。');
  const prior=nt37Pool(prevName).filter(a=>a.k!=='d').at(-1);
  const f={w:pending?initial.w:prior?String(prior.w):'',r:pending?initial.r:'',step:'2.5',name:validName(prevName)?prevName:'',dir:'flat',kind:pending&&initial.warm?'u':''};
  let manualWeight=pending;
  function typedWeight(){
   if(manualWeight)return;
   const match=toSegments(f.r)[0]?.match(/^(\d{1,3}(?:\.\d{1,2})?)\s*(?:kg\s*)?x/);
   if(match&&kg(match[1])!==null){f.w=match[1];q('W').value=f.w}
  }
  const origin=clone(f);
  const d=document.createElement('dialog');d.id='nt55panel';d.setAttribute('aria-labelledby','s55Title');
  d.innerHTML=`<header><div><small>${isoOf(day)}　／　手書きノート</small><h2 id="s55Title">段階セット</h2></div>${b('close','閉じる')}</header><div id="s55Body"></div><div id="s55Msg" role="status"></div><footer></footer>`;
  document.body.appendChild(d);
  const q=k=>d.querySelector('#s55'+k),body=q('Body'),foot=d.querySelector('footer');
  const say=t=>q('Msg').textContent=t;
  let view='',batch=null,built=null,draft=[],history=[],next=null,busy=false,active=-1;
  const current=()=>location.hash==='#note'&&ntD===day&&seq===ntSeq35&&d.open&&!ntS&&!ntPad.length;
  const stable=()=>current()&&same(initial,{w:$('n49W').value,r:$('n49R').value,warm:$('n49Warm').checked});
  const close=()=>{if(d.open)d.close()};
  const edits=()=>!!history.length;
  const unfinished=()=>!same(origin,f)||edits();
  function exit(){
   if(busy)return;
   if(view==='edit')return editBack();
   if(view==='saved'||!unfinished()||confirm('今回の段階セットの下書きを破棄しますか？ 元のノートと数字は残ります。'))close();
  }
  function page(step,title,html,controls,y=0){
   view=step;q('Title').textContent=title;body.innerHTML=html;foot.innerHTML=controls;say('');body.scrollTop=y;
   d.querySelector('header [data-s55=close]').textContent=step==='edit'?'戻る':'閉じる';
  }
  const names=[...new Set([prevName,...nt31Group().map(g=>g.name),...nt31Names()])].filter(validName);
  const sameLabel=(s,v)=>s.w===v.w&&s.x===v.x&&(s.k||'')===v.k;
  function bars(list,edit=false){
   if(!list.length)return '';
   const max=Math.max(1,...list.map(s=>s.w));
   return `<div class="bars55">${list.map((s,i)=>{
    const inside=`<small>${i+1}</small><span><b>${label(s)}</b><i style="width:${Math.max(2,s.w*100/max)}%"></i></span><em>${kinds[s.k]}${edit?' ›':''}</em>`;
    return edit?b('edit-'+i,inside,'line55 k'+s.k):'<div class="line55 k'+s.k+'">'+inside+'</div>';
   }).join('')}</div>`;
  }
  const tip=list=>{
   const warm=list.filter(s=>s.k==='u').length,drop=list.filter(s=>s.k==='d').length;
   return ['本番 '+(list.length-warm-drop)+'組',warm?'アップ '+warm+'組':'',drop?'追加ドロップ '+drop+'段':''].filter(Boolean).join('　');
  };
  function examples(){
   const cur=nt37Pool(f.name).filter(a=>a.k!=='d'&&a.w<=600).at(-1);
   const p=nt37Past(f.name).find(r=>r.sets.some(s=>nt37Can(s)&&!s[2]));
   const best=p?.sets.find(s=>nt37Can(s)&&!s[2]);
   return [cur&&[cur.w,'直前 '+weight(cur.w)],best&&[best[0],isoOf(p.d).slice(5).replace('-','/')+' 本番 '+weight(best[0])]];
  }
  function build(y=0){
   const refs=examples();
   const dirs=[['flat','一定'],['up','上げる'],['down','下げる'],['peak','山型']];
   page('build','段階セット',
    `<div class="select55"><select id="s55Name" aria-label="種目"${pending?' disabled':''}><option value="">回数で記録する種目を選択</option>${names.map(n=>'<option'+(f.name===n?' selected':'')+'>'+esc(n)+'</option>').join('')}</select></div>
    ${pending?'<small>未追加の数字を引き継ぎました。取り込むまでは元の欄に残ります。</small>':''}
    <section><div class="first55"><label>最初の重量（kg）${num('W',f.w,'最初の重量')}</label><label>回数を順に<input id="s55R" value="${esc(f.r)}" inputmode="text" maxlength="260" placeholder="3/2/1" autocomplete="off"></label></div>
     ${refs.some(Boolean)?'<div class="ref55">'+refs.map((x,i)=>x?b('ref-'+i,x[1],'soft55'):'').join('')+'</div>':''}
     <div class="pad55">${[1,2,3,4,5,6,8,10,12,15].map(n=>b('rep-'+n,n+'','',`aria-label="${n}回を追加"`)).join('')}</div>
     <div class="row55">${b('repeat','同じ回数')+b('less','１回減らす')+b('pop','末尾を消す')}</div>
     <small>数字をタップすると１段追加。100kg×3→2→1 などの文字入力もできます。</small>
    </section>
    <section><div class="heading55"><b>重量の変化</b>${b('drops',f.kind==='d'?'ドロップ ✓':'ドロップ','drop55','aria-pressed="'+(f.kind==='d')+'"')}</div>
    <div class="row55">${dirs.map(([key,t])=>toggle('dir-'+key,t,f.dir===key)).join('')}</div>
    ${f.dir!=='flat'?`<div class="step55"><label>刻み（kg）${num('Step',f.step,'重量の刻み')}</label>${[2.5,5,10].map(s=>b('step-'+s,s+'')).join('')}</div>`:''}
    ${f.kind==='d'?'<small>先頭は本番。以降は同じ１組のドロップとして最大５段。</small>':'<label class="warm55"><input type="checkbox" id="s55Warm"'+(f.kind==='u'?' checked':'')+'>アップとして入力</label>'}
    ${f.dir==='peak'?'<small>山型は中央で折り返します。偶数では最も重い重量が２段続きます。</small>':''}
    </section><div id="s55Preview"></div>
    <details><summary>入力例と記録の違い</summary><p>重量を固定して100kg×3→2→1を入れるなら、重量100、回数3/2/1。「下げる」は別々の組を作ります。「ドロップ」は本番１組に軽い段を付けます。</p>
    <p>100×3→90×5→5 のように重さも書く場合は「一定」。重さのない段は直前を引き継ぎます。実際に行った内容だけを残してください。</p></details>`,
    b('review','確認・１段ずつ修正','go55','disabled'),y);
   q('Name').onchange=e=>{
    if((f.r||edits())&&!confirm('今の内容を選んだ種目に使いますか？')){e.target.value=f.name;return}
    f.name=e.target.value;
    if(!manualWeight&&!f.r)f.w='';
    build(body.scrollTop);
   };
   if(q('Warm'))q('Warm').onchange=e=>{f.kind=e.target.checked?'u':'';preview()};
   for(const k of ['W','R','Step']){
    const n=q(k);if(n)n.oninput=()=>{f[k.toLowerCase()]=n.value;if(k==='W')manualWeight=true;if(k==='R')typedWeight();preview()};
   }
   preview();
  }
  function preview(){
   const target=q('Preview'),go=foot.querySelector('button');
   go.disabled=true;batch=null;target.innerHTML='';
   try{
    if(!validName(f.name))throw Error('先に種目を選んでください。');
    if(!f.r.trim())throw Error('回数をタップして段を作ります。');
    const list=generate(f);
    const shown=edits()&&same(list,built)?draft:list;
    const peak=Math.max(...shown.map(a=>a.w)),first=shown[0],last=shown.at(-1);
    const path=first.w===last.w&&peak>first.w?weight(first.w)+' → '+weight(peak)+' → '+weight(last.w):label(first)+(shown.length>1?' → '+label(last):'');
    target.innerHTML=(shown===draft?'<small>１段ずつ修正した内容を表示中です。</small>':'')+bars(shown);
    q('Msg').innerHTML='<b>'+tip(shown)+'</b><small>'+path+'</small>';
    batch=list;go.disabled=false;
   }catch(e){say(e.message)}
  }
  function press(k,v){
   if(k==='ref'||k==='step'){
    const field=k==='ref'?'W':'Step';if(k==='ref')manualWeight=true;
    f[field.toLowerCase()]=String(k==='ref'?examples()[+v][0]:v);q(field).value=f[field.toLowerCase()];preview();return;
   }
   if(k==='dir'||k==='drops'){
    if(k==='drops'){
     if(f.kind==='d')f.kind='';
     else{f.kind='d';f.dir=toSegments(f.r).slice(1).some(z=>z.includes('x'))?'flat':'down'}
    }else{
     f.dir=v;
     if(f.kind==='d'&&v!=='down'&&v!=='flat')f.kind='';
    }
    build(body.scrollTop);return;
   }
   const parts=toSegments(f.r);
   if(k==='pop'){parts.pop()}
   else{
    if(!parts.at(-1))parts.pop();
    if(parts.length>=cap)return say('20段までです。');
    if(k==='rep')parts.push(v);
    else{
     const m=parts.at(-1)?.match(/(?:^|x)\s*(\d{1,3})\s*(?:回)?$/);
     if(!m||!+m[1])return say('先に１つ回数を入れてください。');
     if(k==='less'&&+m[1]===1)return say('回数は１回以上です。');
     parts.push(String(+m[1]-(k==='less'?1:0)));
    }
   }
   f.r=parts.join('/');q('R').value=f.r;q('R').scrollLeft=q('R').scrollWidth;preview();
  }
  function pack(){
   if(!draft.length||draft.length>cap||!validName(f.name))throw Error('種目と段数を確認してください。');
   const why=check(draft);if(why)throw Error(why);
   const extra=[];
   for(const a of draft){
    const previous=extra.at(-1);
    if(previous&&a.k===previous.k)previous.s.push([a.w,a.x]);
    else extra.push({n:!extra.length&&f.name!==prevName?f.name:'',c:0,k:a.k,skip:0,s:[[a.w,a.x]]});
   }
   if(rowsBefore+extra.length>NTMAX)throw Error('ノートの空きは'+(NTMAX-rowsBefore)+'行です。この内容には'+extra.length+'行必要です。');
   const page=clone(original);
   extra.forEach((r,j)=>{page.fix[rowsBefore+j]=r});
   return page;
  }
  function duplicate(){
   const data=nt37Pool(f.name).slice(-draft.length);
   return draft.length===data.length&&draft.every((s,j)=>sameLabel(data[j],s));
  }
  function review(y=0){
   const dupe=duplicate(),qty=nt37Pool(f.name).length;
   next=null;let error='';
   try{next=pack()}catch(e){error=e.message}
   const total=draft.reduce((n,s)=>n+s.x,0);
   page('review','ノートに入れる前に',
    `<div class="intro55"><small>${isoOf(day)}　／　末尾に追加</small><b>${esc(f.name)}</b><p>${tip(draft)}　・　計${total}回</p></div>
    <div class="heading55"><span>直す段をタップ</span>${b('undo','１つ戻す','soft55',disabled(!history.length))}</div>
    ${bars(draft,true)}
    ${dupe?'<label class="warn55"><input id="s55Ack" type="checkbox">この種目の末尾と同じ内容です。もう一度追加します。</label>':''}
    <p>この種目の現在の入力は${qty}段。${draft.length}段追加します。筆跡・他の行はそのまま残ります。</p>`,
    b('back','条件に戻る')+b('write','ノートに追加','go55',disabled(error||dupe)),y);
   if(q('Ack'))q('Ack').onchange=e=>{foot.querySelector('[data-s55=write]').disabled=!!error||!e.target.checked};
   say(error||'ここではトレ履歴は変わりません。');
  }
  let editKind='',editY=0;
  function edit(i){
   active=i;editY=body.scrollTop;
   const row=draft[i];editKind=row.k;
   page('edit',(i+1)+'段目を修正',
    `<h3>${esc(f.name)}</h3>
     <section><div class="first55"><label>重量（kg）${num('Ew',row.w,'変更後の重量')}</label><label>回数${num('Ex',row.x,'変更後の回数',3)}</label>
     <div class="row55">${b('wminus','−'+editStep())+b('wplus','＋'+editStep())}</div><div class="row55">${b('xminus','−1')+b('xplus','＋1')}</div></div>
     <div class="row55" id="s55Kinds">${Object.entries(kinds).map(([k,t])=>toggle('kind-'+k,t,row.k===k)).join('')}</div>
     <div id="s55EditTip"></div></section>
     <div class="row55">${b('clone','修正してもう１段','',disabled(draft.length>=cap))+b('remove','この段を削除','danger55',disabled(draft.length===1))}</div>
     <small>変更するのはこの段だけです。前後の段は自動で変わりません。</small>`,
     b('cancel','やめる')+b('apply','この段を直す','go55'));
   q('Ew').oninput=q('Ex').oninput=editPreview;editPreview();
  }
  const editStep=()=>f.dir==='flat'?2.5:kg(norm(f.step))/100;
  function editValues(){
   const w=kg(norm(q('Ew').value)),x=reps(norm(q('Ex').value));
   return w===null||x===null?null:{w:w/100,x,k:editKind};
  }
  function editBack(){
   if(same(editValues(),draft[active])||confirm('この段の修正を破棄しますか？'))review(editY);
  }
  function editPreview(){
   const row=editValues();
   q('EditTip').textContent=row?label(draft[active])+' → '+label(row):'重量は0〜600kg、回数は1〜999の整数で入力してください。';
   say('');
  }
  function amend(k){
   const row=editValues(),list=clone(draft);
   if(k==='remove'){
    if(list.length<=1)return;
    if(!confirm((active+1)+'段目だけを下書きから削除しますか？'))return;
    list.splice(active,1);
   }else{
    if(!row)return say('重量と回数を確認してください。');
    list[active]=row;
    if(k==='clone'){
     if(list.length>=cap)return;
     list.splice(active+1,0,clone(row));
    }
   }
   const why=check(list);
   if(why)return say(why);
   if(!same(list,draft)){history.push(draft);if(history.length>40)history.shift();draft=list}
   review(editY);
  }
  function resetNote(p,list){
   ntList=list;ntP=p;ntT=Date.now();ntAsk=false;ntSlow=false;ntAll();ntDraw();
   if(keys)$('n49Keys')?.click();
  }
  let written=null;
  async function write(undo=false){
   if(busy||!current())return;
   if(!undo&&(!next||duplicate()&&!q('Ack')?.checked))return;
   if(undo&&!confirm('今回追加した段階セットだけをノートから戻しますか？'))return;
   busy=true;
   try{
    const before=undo?written:original,after=undo?clone(original):pack();
    const guard=()=>{
     if(!current()||!undo&&(!stable()||!same(next,after))||undo&&nt49?.pending())throw Error('入力やページが変わりました。ノートを開き直してください。');
    };
    const list=await nt32Write('sort',day,before,after,backup,guard);
    if(!current())return;
    resetNote(after,list);
    if(undo){
     if(pending){
      $('n49W').value=initial.w;$('n49R').value=initial.r;$('n49Warm').checked=initial.warm;
      $('n49R').dispatchEvent(new Event('input',{bubbles:true}));
     }
     written=null;review();say('追加を取り消しました。内容を直してから入れ直せます。');return;
    }
    written=clone(ntP);
    page('saved','ノートに追加しました',
      `<div class="intro55"><small>${isoOf(day)}　／　手書きノートに保存</small><b>${esc(f.name)}</b><p>${tip(draft)}</p></div>
      ${bars(draft)}
      <p>トレ履歴への反映は次の確認画面で決めます。このまま同じ日付の記録を続けることもできます。</p>
      ${b('restore','今回の追加を取り消す','wide55')}`,
      b('continue','入力を続ける')+b('log','履歴への反映を確認','go55'));
    ntSay('段階セットをノートに追加しました。トレ履歴はまだ変更していません。');
   }catch(e){say(e.message||'ノートを保存できませんでした。')}
   finally{busy=false}
  }
  d.onclick=e=>{
   const t=e.target.closest('[data-s55]');if(busy||!t||t.disabled)return;
   const [k,v]=t.dataset.s55.split('-');
   if(k==='close')return exit();
   if(k==='review'){
    if(!batch)return;
    if(!same(built,batch)){
     if(edits()&&!confirm('１段ごとの修正を破棄して、新しい条件で作り直しますか？'))return;
     built=clone(batch);draft=clone(batch);history=[];
    }
    return review();
   }
   if(k==='back')return build();
   if(k==='edit')return edit(+v);
   if(k==='cancel')return editBack();
   if(k==='kind'){
    editKind=v;
    q('Kinds').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===t)));
    editPreview();return;
   }
   if(['wplus','wminus','xplus','xminus'].includes(k)){
    const weight=k[0]==='w',field=q(weight?'Ew':'Ex');
    const val=weight?kg(norm(field.value)):reps(norm(field.value));
    if(val===null)return say('先に数字を確認してください。');
    const n=val+(k.includes('plus')?1:-1)*(weight?Math.round(editStep()*100):1);
    if(weight?n<0||n>60000:n<1||n>999)return say('入力範囲の端です。');
    field.value=String(weight?n/100:n);editPreview();return;
   }
   if(k==='apply'||k==='clone'||k==='remove')return amend(k);
   if(k==='undo'&&history.length){draft=history.pop();return review(body.scrollTop)}
   if(k==='write')return write();
   if(k==='restore')return write(true);
   if(k==='continue'){close();$('n49Pick')?.scrollIntoView({block:'center'});return}
   if(k==='log'){close();ntSave();return}
   if(view==='build')press(k,v);
  };
  d.oncancel=e=>{e.preventDefault();if(!busy&&view==='review')build();else exit()};
  d.onclose=()=>{window.removeEventListener('hashchange',close);d.remove()};
  window.addEventListener('hashchange',close);build();d.showModal();
 }
 return Object.freeze({open});
})();

// セット表。書いた原本の行とセット番号を固定し、同日の数値だけを差し替える。
window.nt58=(()=>{
 const cp=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const shape=rows=>rows.map(r=>r?[r.n||'',r.k||'',r.s,!!r.skip,!!r.bad,!!r.soft&&!r.ok]:null);
 const str=x=>String(x).normalize('NFKC').trim();
 const read=(v,col)=>col===0?(/^\d{1,3}(?:\.\d{1,2})?$/.test(str(v))&&+str(v)<=600?+str(v):null):
   (/^\d{1,3}$/.test(str(v))&&+str(v)>0?+str(v):null);
 const label=(a,n)=>(a[0]?a[0]+'kg':'自重')+' × '+a[1]+unitOf(n);
 const kind=k=>k==='d'?'ドロップ':k==='u'?'アップ':tech66.label(k)||'本番';
 const button=(k,n,cls='',attrs='')=>`<button type="button" data-c58="${k}" class="${cls}" ${attrs}>${n}</button>`;
 const dis=x=>x?'disabled':'';
 const opt=(k,t)=>`<option value="${k}">${esc(t)}</option>`;
 const value=p=>p.v.map(read);
 const bad=p=>value(p).includes(null);
 const diff=p=>!eq(p.a,value(p));
 const code=p=>`#${p.no} ・ ${kind(p.k)}`;
 const tip='重量は0〜600kgで小数2桁まで。回数・秒数は1〜999の整数です。';
 function open(){
  if(location.hash!=='#note')return;
  if(!ntP||!$('n49Pick')){
   const clear=()=>document.removeEventListener('note47ready',open);
   window.addEventListener('hashchange',clear,{once:true});document.addEventListener('note47ready',open,{once:true});return;
  }
  if(document.querySelector('dialog[open]')||$('nt58panel'))return;
  if(ntS||ntPad.length)return ntSay('書きかけの行を先に確認してください。');
  if(nt49?.pending())return ntSay('未追加の数字があります。追加または取り消してから表を開いてください。');
  const day=ntD,seq=ntSeq35,base=cp(ntP),source=cp(ntRow),backup=nt32Backup,keys=!$('n49Numbers').hidden;
  const dlg=document.createElement('dialog');
  dlg.id='nt58panel';dlg.setAttribute('aria-labelledby','c58Title');
  dlg.innerHTML=`<header><div><small>${isoOf(day)}　手書きノート</small><h2 id="c58Title"></h2></div>${button('close','閉じる')}</header><div id="c58Body"></div><div id="c58Msg" role="status"></div><footer></footer>`;
  document.body.append(dlg);
  const q=k=>dlg.querySelector('#c58'+k),body=q('Body'),foot=dlg.querySelector('footer');
  let view='',busy=false,active=0,opened=-1,lastTop=0,batch=null,used=[],redo=[],written=null,cursor=null;
  const all=[],groups=[],ink=new Map(),byName=new Map();
  base.st.forEach(s=>{const i=ntRowOf(s);if(!ink.has(i))ink.set(i,[]);ink.get(i).push(s)});
  const warn=t=>{q('Msg').textContent=t};
  const current=()=>location.hash==='#note'&&ntD===day&&seq===ntSeq35&&dlg.open&&!ntS&&!ntPad.length&&!nt49?.pending();
  const screen=(k,h,html,actions,top=0)=>{
   view=k;q('Title').textContent=h;body.innerHTML=html;foot.innerHTML=actions;warn('');body.scrollTop=top;
  };
  const leave=()=>{if(dlg.open)dlg.close()};
  const restoreFocus=()=>{window.removeEventListener('hashchange',leave);dlg.remove()};
  const exit=()=>{if(!busy&&(view==='done'||!all.some(diff)&&!q('Text')?.value.trim()||confirm('セット表の未反映の入力を破棄して閉じますか？')))leave()};
  dlg.onclose=restoreFocus;dlg.oncancel=e=>{e.preventDefault();exit()};
  window.addEventListener('hashchange',leave);
  const activeGroup=()=>groups[active];
  const unit=()=>unitOf(activeGroup().name);
  const pending=()=>all.filter(diff);
  const trace=p=>ink.get(p.i)?.length?`<div class="sample58">${ntMini(ink.get(p.i))}</div>`:'';
  function collect(){
   for(const group of nt31Group()){
    if(!group.sets.length)continue;
    if(!byName.has(group.name)){
     const ref={name:group.name,id:groups.length,rows:[]};groups.push(ref);byName.set(group.name,ref);
    }
    const g=byName.get(group.name);
    for(const {i,j,w,x,k} of group.sets){
     const p={i,j,k,g:g.id,id:all.length,no:g.rows.length+1,n:g.name,a:[w,x],v:[String(w),String(x)]};
     g.rows.push(p);all.push(p);
    }
   }
  }
  // 同日の同種目・同区分で、正の値同士の比がちょうど10倍または100倍のときだけ提示。
  function mixed(g){
   const seen=new Map(),out=[];
   for(const p of g.rows){
    value(p).forEach((n,col)=>{
     if(!n)return;
     const id=p.k+':'+col;
     if(!seen.has(id))seen.set(id,new Map());
     const m=seen.get(id),a=Math.round(n*100);
     if(!m.has(a))m.set(a,[]);
     m.get(a).push(p);
    });
   }
   for(const [key,m] of seen)for(const [v,xs] of m)for(const ratio of [10,100]){
    const ys=m.get(v*ratio);if(!ys)continue;
    const col=+key.split(':')[1];
    out.push({col,k:xs[0].k,u:col?unitOf(g.name):'kg',a:v/100,b:v*ratio/100,xs,ys});
   }
   return out;
  }
  const at=(p,col)=>q('v'+p.id+'x'+col);
  function keep(changes){
   if(!changes.length)return;
   used.push(changes);if(used.length>60)used.shift();redo=[];
  }
  function patch(entries){
   const changes=[];
   for(const [p,v] of entries){
    if(eq(p.v,v))continue;
    changes.push([p.id,p.v.slice(),v.slice()]);p.v=v.slice();
   }
   keep(changes);
  }
  function replay(back){
   const op=(back?used:redo).pop();if(!op)return;
   for(const [i,a,b] of op)all[i].v=(back?a:b).slice();
   (back?redo:used).push(op);table(body.scrollTop);
  }
  function update(g,rows){
   const suggestions=mixed(g),hot=new Set(suggestions.flatMap(m=>[...m.xs,...m.ys].map(p=>p.id)));
   const issue=all.find(bad),count=pending().length;
   for(const p of rows){
    const box=q('row'+p.id),z=value(p);
    box.classList.toggle('hot58',hot.has(p.id));
    box.classList.toggle('dirty58',diff(p));
    z.forEach((v,c)=>{
     const input=at(p,c);
     input.setAttribute('aria-invalid',String(v===null));input.classList.toggle('touched58',v!==p.a[c]);
    });
    const detail=q('detail'+p.id);
    const status=bad(p)?'数値を確認':diff(p)?'元　'+label(p.a,p.n):hot.has(p.id)?'桁差あり':ink.has(p.i)?'筆跡あり':'';
    if(detail.textContent!==status)detail.textContent=status;
    detail.hidden=!status;
   }
   q('Mix').textContent='桁差 '+suggestions.length;q('Mix').disabled=!suggestions.length;
   q('Back').disabled=!used.length;q('Forward').disabled=!redo.length;
   q('Check').textContent=issue?'入力欄を確認':count?'変更 '+count+'件を確認':'変更なし';
   q('Check').disabled=!count;
   q('Meta').textContent=issue?issue.n+' #'+issue.no+' の入力を確認':count?'全種目で '+count+'件を仮置き':'数値を直接タップして修正';
   q('Meta').classList.toggle('bad58',!!issue);
   if(q('Names'))groups.forEach((x,i)=>{
    const n=x.rows.filter(diff).length;
    const title=x.name+' ・ '+x.rows.length+'組'+(n?'　変更'+n:'');
    if(q('Names').options[i].text!==title)q('Names').options[i].text=title;
   });
  }
  function table(top=0){
   const g=activeGroup(),u=unit(),rows=g.rows;
   const selector=groups.length===1?`<b>${esc(g.name)} ・ ${rows.length}組</b>`:`<select id="c58Names" aria-label="種目を切り替え">${groups.map(x=>opt(x.id,x.name)).join('')}</select>`;
   const input=(p,c)=>`<input id="c58v${p.id}x${c}" data-cell58="${p.id}x${c}" aria-label="${p.no}セット目の${c?u==='回'?'回数':u:'重量 kg'}" inputmode="${c?'numeric':'decimal'}" enterkeyhint="next" autocomplete="off" value="${esc(p.v[c])}">`;
   const list=rows.map((p,j)=>{
    const prev=rows[j-1],isOpen=p.id===opened;
    return `<div class="tr58" id="c58row${p.id}">
      ${button('peek:'+p.id,`<b>#${p.no}</b><small>${kind(p.k)}</small>`,'peek58','aria-expanded="'+isOpen+'" aria-label="'+code(p)+' 元の行と筆跡"')}
      ${input(p,0)}${input(p,1)}<small class="status58" id="c58detail${p.id}"></small>
      ${isOpen?`<div class="under58"><small>ノート${p.i+1}行目 ・ ${p.j+1}組目　${label(p.a,p.n)}</small>${trace(p)}
       <div>${button('reset:'+p.id,'この組を戻す')}${prev?button('prev:'+p.id,'前の組の重量'):''}</div></div>`:''}</div>`;
   }).join('');
   screen('table','セット表で見直す',`<div class="tools58">${selector}
     <div class="actions58">${button('series','列入力','', 'id="c58Series"')}${button('mix','桁差','', 'id="c58Mix"')}${button('undo','戻す','','id="c58Back"')}${button('redo','進む','','id="c58Forward"')}</div>
     <div class="head58"><span>組・筆跡</span><span>重量 kg</span><span>${esc(u==='回'?'回数':u)}</span></div></div>
     <div id="c58Rows">${list}</div><small class="sub58">左の番号で元の行と筆跡を確認。自重は0kg。桁差は同じ種目・区分に10倍か100倍の値がある目印です。</small>`,
     `<small id="c58Meta"></small>${button('check','変更を確認','main58','id="c58Check"')}`);
   if(q('Names')){
    q('Names').value=String(active);
    q('Names').onchange=e=>{active=+e.target.value;opened=-1;table()};
   }
   update(g,rows);body.scrollTop=top;
  }
  const applyBatch=()=>{
   if(!batch?.length)return;
   patch(batch);batch=null;table(lastTop);warn('表に仮置きしました。まだノートには保存していません。');
  };
  function previewBatch(items,msg=''){
   const changes=items.filter(([p,v])=>!eq(value(p),v.map(read)));
   batch=msg?null:changes;
   q('Apply').disabled=!batch?.length;
   q('Apply').textContent=batch?.length?batch.length+'件を表に反映':'表に反映';
   q('Sample').innerHTML=msg?`<p>${esc(msg)}</p>`:!changes.length?'変更はありません。':changes.map(([p,v])=>
    `<div class="sampleLine58"><b>${code(p)}</b><span>${bad(p)?'入力途中':label(value(p),p.n)} → <strong>${label(v.map(read),p.n)}</strong></span></div>`).join('');
  }
  const subfooter=()=>button('return','表に戻る')+button('apply','表に反映','main58','id="c58Apply" disabled');
  function series(){
   const g=activeGroup(),rows=g.rows;
   screen('series','列に続けて入力',`<b>${esc(g.name)}</b>
    <div class="pair58"><label>入力する列<select id="c58Col">${opt(1,unit()==='回'?'回数':unit())+opt(0,'重量 kg')+opt(2,'両方')}</select></label>
    <label>始める組<select id="c58Start">${rows.map((p,i)=>opt(i,code(p))).join('')}</select></label></div>
    <p id="c58Example"></p>
    <textarea id="c58Text" aria-label="列に入れる数値" rows="3" autocomplete="off" spellcheck="false"></textarea>
    <div class="actions58">${button('insert:/','区切る /')}${button('insert:-','飛ばす −')}${button('original','今の値')}</div>
    <small class="sub58">「-」はその組を残して次へ。改行や表の2列の貼り付けにも対応。組数は変えません。</small>
    <div id="c58Sample" aria-live="polite"></div>`,subfooter());
   const text=q('Text');
   q('Start').value=String(Math.max(0,rows.findIndex(p=>p.id===opened)));
   const preview=()=>{
    const c=+q('Col').value,begin=+q('Start').value;
    const example=c===0?'100 / 97.5 / 95':c===1?'8 / 7 / 6':'100×8 / 95×7 / 90×6';
    text.placeholder=example;q('Example').textContent='例　'+example;
    const line=str(text.value).replace(/[→⇒、,]/g,'/').replace(/\r\n?|\n/g,'/').replace(/[✕×*]/g,'x').replace(/[－−]/g,'-');
    const parts=line.split('/').map(s=>s.trim());
    if(!line)return previewBatch([],'開始位置から順番に、変更する値を入力してください。');
    if(parts.length>rows.length-begin)return previewBatch([],'開始位置から残り'+(rows.length-begin)+'組です。件数を減らしてください。');
    const items=[];
    for(const [index,s] of parts.entries()){
     if(s==='-')continue;
     const p=rows[begin+index],v=p.v.slice();
     if(c===2){
      const cells=s.split(/\s*(?:x|X|\t)\s*/);
      if(cells.length!==2)return previewBatch([],'#'+p.no+' は重量×回数・秒数の順に入力してください。');
      v[0]=cells[0];v[1]=cells[1];
     }else v[c]=s;
     const nums=v.map(read);
     if(nums.includes(null))return previewBatch([],'#'+p.no+' の数値を確認してください。'+tip);
     items.push([p,nums.map(String)]);
    }
    previewBatch(items);
   };
   q('Col').onchange=q('Start').onchange=preview;text.oninput=preview;
   body.querySelector('[data-c58="original"]').onclick=()=>{
    if(text.value.trim()&&!confirm('列の入力を現在の表の値に置き換えますか？'))return;
    const c=+q('Col').value;
    text.value=rows.slice(+q('Start').value).map(p=>c===2?p.v.join('×'):p.v[c]).join(' / ');preview();
   };
   preview();
  }
  function mix(){
   const g=activeGroup(),options=mixed(g);if(!options.length)return;
   screen('mix','桁の違いを確認',`<b>${esc(g.name)}</b>
     <label>同じ区分で桁が違う値<select id="c58Pair">${options.map((m,i)=>opt(i,kind(m.k)+' ・ '+m.a+m.u+' と '+m.b+m.u)).join('')}</select></label>
     <div id="c58Choice"></div><div id="c58Sample" aria-live="polite"></div>`,subfooter());
   function choose(reverse=false){
    const m=options[+q('Pair').value],target=reverse?m.a:m.b,from=reverse?m.ys:m.xs,others=reverse?m.xs:m.ys;
    const seen=new Set();
    q('Choice').innerHTML=`<div class="compare58"><strong>${reverse?m.b:m.a}${m.u} → ${target}${m.u}</strong>${button('switch','逆向きに')}</div>
     <small>${target}${m.u}の組　${others.map(p=>'#'+p.no).join(' ・ ')}<br>意図どおりなら変更は不要です。直す組だけ選びます。</small>
     ${from.map(p=>{
       const sample=seen.has(p.i)?'':trace(p);seen.add(p.i);
       return `<label class="check58"><input type="checkbox" value="${p.id}"><span>${code(p)}<b>${label(value(p),p.n)}</b><small>ノート${p.i+1}行目 ・ ${p.j+1}組目</small></span>${sample}</label>`;
      }).join('')}`;
    q('Choice').querySelector('button').onclick=()=>choose(!reverse);
    q('Choice').onchange=()=>{
     const picked=[...q('Choice').querySelectorAll('input:checked')];
     previewBatch(picked.map(el=>{
      const p=all[+el.value],v=p.v.slice();v[m.col]=String(target);return [p,v];
     }),picked.length?'':'直す組を選んでください。');
    };
    previewBatch([],'');
   }
   q('Pair').onchange=()=>choose();choose();
  }

  function review(){
   const issue=all.find(bad);
   if(issue){
    active=issue.g;opened=-1;table();
    at(issue,value(issue).indexOf(null)).focus();warn(tip);return;
   }
   const changes=pending();if(!changes.length)return;
   const html=groups.map(g=>{
    const changed=g.rows.filter(diff);if(!changed.length)return '';
    const before=g.rows.reduce((a,p)=>a+p.a[1],0),after=g.rows.reduce((a,p)=>a+value(p)[1],0);
    const seen=new Set();
    return `<section class="part58"><b>${esc(g.name)}　${changed.length}組</b>
     <small>アップとドロップを含む合計　${before} → ${after}${esc(unitOf(g.name))}</small>
     ${changed.map(p=>{
      const sample=seen.has(p.i)?'':trace(p);seen.add(p.i);
      return button('locate:'+p.id,`<span><small>${code(p)} ・ ${p.i+1}行目</small>${label(p.a,p.n)} → <b>${label(value(p),p.n)}</b></span>${sample}`,'proof58');
     }).join('')}</section>`;
   }).join('');
   screen('review','変更前後を確認',`<div class="lead58"><b>${changes.length}組の数値を修正</b><small>行と筆跡を保ち、この日のノートだけを更新します。トレ履歴は変わりません。</small></div>${html}
    <small class="sub58">組をタップすると元の表で調整できます。</small>`,
    button('return','表に戻る')+button('save','ノートに反映','main58'));
  }
  function build(){
   if(all.some(bad)||!pending().length)throw Error('表の内容を確認してください。');
   const next=cp(base);
   for(const p of pending()){
    const r=source[p.i];
    if(!r||!eq(p.a,r.s[p.j]))throw Error('対応する行を確認してください。');
    if(!Object.hasOwn(next.fix,p.i)){
     next.fix[p.i]={c:ink.get(p.i)?.length||0,n:r.n||'',k:r.k||'',s:cp(r.s),skip:0};
    }
    next.fix[p.i].s[p.j]=value(p);
   }
   for(const p of all)if(!eq(next.fix[p.i]?.s[p.j]??p.a,value(p)))throw Error('表と元の行の対応を確認してください。');
   return next;
  }
  async function write(undo){
   if(busy||(!undo&&view!=='review')||(undo&&(view!=='done'||!written)))return;
   if(undo&&!confirm('今回のセット表で直した分だけ元に戻しますか？ トレ履歴は変わりません。'))return;
   busy=true;dlg.setAttribute('aria-busy','true');warn('端末に保存中…');
   try{
    const before=undo?written:base,next=undo?cp(base):build();
    const guard=()=>{
     if(!current()||!eq(ntP,before)||!eq(nt32Backup,backup)||!undo&&(!eq(shape(source),shape(ntRow))||!eq(next,build())))throw Error('ノートか入力中の内容が変わりました。もう一度開き直してください。');
    };
    guard();
    const revision=await nt32Write('sort',day,before,next,backup,guard);
    if(!current())return;
    ntList=revision;ntP=next;ntT=Date.now();ntAsk=false;ntSlow=false;ntAll();ntDraw();
    if(keys)$('n49Keys')?.click();
    if(undo){
     written=null;
     ntSay('表の修正を取り消しました。トレ履歴は変わっていません。');
     review();warn('元のノートに戻しました。修正案は再確認できます。');return;
    }
    written=cp(next);
    const msg='ノートの'+pending().length+'組を更新しました。トレ履歴はまだ変わっていません。';
    ntSay(msg);
    screen('done','ノートに反映しました',
     `<div class="lead58"><b>${pending().length}組を修正</b><small>${isoOf(day)} ・ この端末のノートに保存</small></div>
      ${groups.filter(g=>g.rows.some(diff)).map(g=>`<div class="part58"><b>${esc(g.name)}</b>${g.rows.filter(diff).map(p=>`<div class="sampleLine58"><span>${code(p)}</span><b>${label(value(p),p.n)}</b></div>`).join('')}</div>`).join('')}
      <p>トレ履歴はまだ変わっていません。履歴にも反映する場合は次の画面で確認します。</p>
      ${button('restore','今回の修正を取り消す','wide58')}`,button('close','ノートへ')+button('log','履歴への反映を確認','main58'));
   }catch(e){warn(e.message||'ノートに保存できませんでした。空き容量を確認してください。')}
   finally{busy=false;dlg.removeAttribute('aria-busy')}
  }
  function locate(p){
   active=p.g;opened=p.id;table();q('row'+p.id)?.scrollIntoView({block:'center'});
  }
  const cell=e=>e.target.closest('[data-cell58]');
  body.addEventListener('focusin',e=>{const el=cell(e);cursor=null;if(el)el.select()});
  body.addEventListener('input',e=>{
   const el=cell(e);if(!el||busy||view!=='table')return;
   const [id,c]=el.dataset.cell58.split('x').map(Number),p=all[id],a=p.v.slice();
   if(a[c]===el.value)return;
   p.v[c]=el.value;
   if(cursor===el&&used.length){
    const last=used.at(-1)[0];last[2]=p.v.slice();
    if(eq(last[1],last[2])){used.pop();cursor=null}
   }else{keep([[id,a,p.v.slice()]]);cursor=el}
   warn('');const g=activeGroup();update(g,g.rows);
  });
  body.addEventListener('keydown',e=>{
   if(e.key!=='Enter'||e.isComposing)return;
   const el=cell(e);if(!el)return;
   e.preventDefault();
   const [id,c]=el.dataset.cell58.split('x').map(Number),p=all[id],g=activeGroup();
   if(read(p.v[c],c)===null)return warn(tip);
   const after=g.rows[p.no];
   if(after){const target=at(after,c);target.focus();target.scrollIntoView({block:'nearest'})}else el.blur();
  });
  dlg.onclick=e=>{
   const hit=e.target.closest('[data-c58]');if(!hit||hit.disabled||busy)return;
   const [k,id]=hit.dataset.c58.split(':'),p=all[+id];
   if(k==='close')return exit();
   if(k==='log'&&view==='done'&&current()){leave();ntSave();return}
   if(k==='fix'){leave();nt41.open(false);return}
   if(k==='new'){leave();$('n49Pick')?.click();return}
   if(k==='restore')return write(true);
   if(k==='save')return write(false);
   if(k==='return'){
    if(view==='series'&&q('Text').value.trim()&&!confirm('列の入力を破棄して表に戻りますか？'))return;
    return table(lastTop);
   }
   if(k==='locate')return locate(p);
   if(k==='insert'){
    const t=q('Text'),a=t.selectionStart,z=t.selectionEnd;
    const prefix=id==='-'&&a&&t.value.slice(0,a).trim().at(-1)!=='/'?'/':'';
    t.setRangeText(prefix+id,a,z,'end');t.focus();t.oninput();return;
   }
   if(k==='apply')return applyBatch();
   if(view!=='table')return;
   if(k==='undo'||k==='redo')return replay(k==='undo');
   if(k==='peek'){
    opened=opened===p.id?-1:p.id;table(body.scrollTop);
    if(opened>=0)q('row'+p.id).scrollIntoView({block:'nearest'});return;
   }
   if(k==='reset'||k==='prev'){
    const v=p.a.map(String);
    if(k==='prev'){
     const before=activeGroup().rows[p.no-2],weight=before&&value(before)[0];
     if(weight==null)return warn('前の組の重量を確認してください。');
     v[0]=String(weight);v[1]=p.v[1];
    }
    patch([[p,v]]);table(body.scrollTop);return;
   }
   lastTop=body.scrollTop;
   if(k==='mix')return mix();
   if(k==='series')return series();
   if(k==='check')return review();
  };
  const problem=nt32Groups().error;
  if(problem||nt37Unclear()){
   screen('problem','先に行を確認',`<p>${esc(problem||'種目か筆跡を確認してください。')}</p>曖昧な行を確認してから表を開いてください。`,button('close','戻る')+button('fix','筆跡を確認','main58'));
  }else{
   collect();
   if(all.length)table();
   else screen('empty','セット表で見直す',
    '<div class="lead58"><b>この日のセットはまだありません</b><small>種目を選び、手書きか数字でセットを記入してください。</small></div><p>書き終えたら「セット表」で複数の重量や回数をまとめて確認できます。</p>',
    button('close','戻る')+button('new','種目を選ぶ','main58'));
  }
  dlg.showModal();
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-n58-open]'))open()});
 return Object.freeze({open});
})();

// 罫線で続け書き。候補・筆跡をこの画面内に置き、手動確認後にだけ同じ日付の末尾へ追記。
window.nt61=(()=>{
 const cp=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const modes=['本番','アップ','ドロップ'],keys=['','u','d'];
 const field=()=>({s:[],opts:[],t:'',manual:false}),blank=()=>({k:0,cols:[field(),field()]});
 const empty=c=>!c.s.length&&!c.t;
 const populated=r=>!r.cols.every(empty);
 const button=(k,t,c='',props='')=>`<button type="button" class="${c}" data-p61="${k}" ${props}>${t}</button>`;
 const dis=x=>x?'disabled':'';
 const value=(text,j)=>{
  const t=String(text).normalize('NFKC').trim();
  return j===0?/^\d{1,3}(?:\.\d{1,2})?$/.test(t)&&+t<=600?+t:null:/^\d{1,3}$/.test(t)&&+t>0?+t:null;
 };
 const weight=x=>x===0?'自重':x+'kg';
 const validName=n=>typeof n==='string'&&n.length<=60&&n.trim()&&!n.startsWith('=');
 // 罫線は日ごとに未追加の一枚。信頼できる数値候補だけを再表示。
 function saved(day){
   try{
     const raw=ntMode73.read('mp-rule73:'+day);
     if(!raw||raw.length>6000000)return;
     const obj=JSON.parse(raw),{rows,cell}=obj;
     if(obj.day!==day||obj.name!==''&&!validName(obj.name)||!Array.isArray(rows)||!rows.length||rows.length>10||typeof obj.carry!=='boolean')return;
     for(const r of rows){
       if(![0,1,2].includes(r?.k)||!Array.isArray(r.cols)||r.cols.length!==2)return;
       for(const [j,f] of r.cols.entries()){
         if(!ntMode73.ink(f?.s,700)||typeof f.t!=='string'||f.t!==''&&value(f.t,j)===null)return;
         f.opts=Array.isArray(f.opts)?f.opts.filter(s=>typeof s==='string'&&value(s,j)!==null).map(s=>String(value(s,j))).slice(0,3):[];
         f.manual=f.manual===true;
       }
     }
     if(cell&&(!Number.isInteger(cell.i)||cell.i<0||cell.i>=rows.length||![0,1].includes(cell.j)||typeof cell.draft!=='string'||cell.draft.length>9))return;
     if(rows.some(populated)||cell)return obj;
   }catch{}
 }
 const coords=(e,c)=>{
   const r=c.getBoundingClientRect(),clamp=v=>Math.min(1,Math.max(0,v));
  return [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)];
 };
 // 消しゴムは、触れた場所と線分との距離を画面上のpxで比較して1画ずつ消す。
 function nearest(c,st,[x,y]){
  const w=c.clientWidth,h=c.clientHeight;
  let best=14,at=-1;
  st.forEach((s,i)=>s.forEach(([a,b],j)=>{
   const [u,v]=s[j+1]||s[j],dx=(u-a)*w,dy=(v-b)*h,m=(x-a)*w,n=(y-b)*h;
   const t=Math.min(1,Math.max(0,(dx*m+dy*n)/(dx*dx+dy*dy||1))),d=Math.hypot(m-dx*t,n-dy*t);
   if(d<=best){best=d;at=i}
  }));
  return at;
 }
 function read(c,f,col){
  const samples=f.s.map(s=>s.map(([x,y])=>[x*c.clientWidth,y*c.clientHeight]));
  try{f.opts=inkNumberOptions(samples,!col).filter(z=>value(z,col)!==null).slice(0,3)}
  catch{f.opts=[]}
  f.t=f.opts[0]||'';f.manual=false;
 }
 function draw(c,f,active){
  const rect=c.getBoundingClientRect(),scale=Math.min(3,devicePixelRatio||1);
  if(!rect.width||!rect.height)return;
  const w=Math.round(rect.width*scale),h=Math.round(rect.height*scale);
  if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;
  const ctx=c.getContext('2d');if(!ctx)return;
  ctx.clearRect(0,0,w,h);ctx.strokeStyle='#143c37';ctx.lineWidth=scale*3.05;ctx.lineCap='round';ctx.lineJoin='round';
  for(const line of active?[...f.s,active]:f.s){
   if(!line.length)continue;
   ctx.beginPath();ctx.moveTo(line[0][0]*w,line[0][1]*h);
   if(line.length===1)ctx.lineTo(line[0][0]*w+.01,line[0][1]*h);
   else for(let i=1;i<line.length;i++)ctx.lineTo(line[i][0]*w,line[i][1]*h);
   ctx.stroke();
  }
 }
 function open(){
  if(location.hash!=='#note')return;
  if(!ntP||!$('n49Pick')){
   const clear=()=>document.removeEventListener('note47ready',open);
   window.addEventListener('hashchange',clear,{once:true});document.addEventListener('note47ready',open,{once:true});return;
  }
  if(document.querySelector('dialog[open]')||$('nt61panel'))return;
  if(ntS||ntPad.length)return ntSay('書きかけの行を先に確認してください。');
  if(nt49?.pending())return ntSay('未追加の数字を追加するか取り消してから罫線を開いてください。');
  const day=ntD,seq=ntSeq35,base=cp(ntP),backup=nt32Backup,first=ntMany(),originalName=ntCur();
   const rule73=ntMode73.slot('mp-rule73:'+day);
   let parked=saved(day),last73=parked?null:'',resuming=false;
   const names=[...new Set([originalName,...nt31Names(),parked?.day===day?parked.name:''].filter(validName))];
  const numberMode=!$('n49Numbers').hidden;
  const room=Math.min(10,NTMAX-first);
  let name=validName(originalName)?originalName:'',rows=Array.from({length:Math.min(4,room)},blank),carry=true;
  let stage='',stroke=null,writeLock=false,penTime=-Infinity,erase=false,selected=null,offset=0;
  let undo=[],redo=[],proof=null,added=null;
  const d=document.createElement('dialog');d.id='nt61panel';d.setAttribute('aria-labelledby','p61Title');
  d.innerHTML=`<header><div><small>${isoOf(day)}　手書きノート</small><h2 id="p61Title"></h2></div>${button('exit','閉じる')}</header><div id="p61Body"></div><div id="p61Msg" role="status"></div><footer></footer>`;
  document.body.append(d);
  const q=k=>d.querySelector('#p61'+k),body=q('Body'),foot=d.querySelector('footer');
  const act=k=>d.querySelector('[data-p61="'+k+'"]');
  const warn=t=>q('Msg').textContent=t;
  const current=()=>d.open&&location.hash==='#note'&&seq===ntSeq35&&ntD===day&&!ntPad.length&&!ntS&&!nt49?.pending();
  const close=()=>{if(d.open)d.close()};
  const dirty=()=>stage!=='done'&&(rows.some(populated)||stage==='cell'&&q('Typed').value!==selected.text);
   const state73=document.createElement('small');
   state73.setAttribute('role','status');q('Title').after(state73);
   function save73(data){
    const text=data?JSON.stringify(data):'';
    let state=rule73.current()?rule73.volatile()?0:1:-1;
    if(state>=0&&(last73!==text||!state)){
     state=rule73.save(data);if(state>=0){last73=text;if(typeof ntDraft73!=='undefined')ntDraft73.links?.()}
    }
    state73.textContent=state<0?'別画面で下書きが変わりました。開き直してください。':!state?'端末に保存できません。再読み込みで消える場合があります。':data?'下書きを端末に保存 ・ 未追加':'';
    return state;
   }
   function cache73(){
    if(resuming||writeLock||stroke||!['sheet','cell','review'].includes(stage))return;
    const cell=stage==='cell'&&q('Typed').value!==selected.text?{i:selected.i,j:selected.j,draft:q('Typed').value}:null;
    return save73(dirty()?{day,name,carry,rows,cell}:null);
   }
   const finishInk73=()=>{
    if(!stroke)return;
    const {c,line}=stroke;stroke=null;
    const [i,j]=c.dataset.pad61.split(':').map(Number);
    if(line.length>1){
     const f={s:[...rows[i].cols[j].s,line]};read(c,f,j);change(i,j,f);
    }
    render();status();
   };
   const route=()=>{finishInk73();close()};
   const hiding73=()=>{if(document.hidden)finishInk73()};
   const exit=()=>{
    if(writeLock||stroke)return;
    if(!dirty()||cache73()>0||confirm('端末に保存できていません。この罫線を閉じますか？'))close();
   };
  const paint=(k,title,text,actions,y=0)=>{
   stage=k;q('Title').textContent=title;body.innerHTML=text;foot.innerHTML=actions;body.scrollTop=y;warn('');
  };
  const unit=()=>name?unitOf(name):'回';
  const label=(j)=>j?unit()==='回'?'回数':unit()+'数':'重量';
  const pair=r=>weight(r.w)+' × '+r.n+unit();
  const canvas=(i,j)=>q('Pad'+i+'x'+j);
  const render=()=>{
   if(!d.open||stage!=='sheet')return;
   rows.forEach((r,i)=>r.cols.forEach((f,j)=>draw(canvas(i,j),f,stroke?.c===canvas(i,j)?stroke.line:null)));
  };
  const change=(i,j,f)=>{
   const out=rows[i].cols[j];if(same(f,out))return;
   changeRow(i,{...rows[i],cols:rows[i].cols.map((a,k)=>k===j?f:a)});
  };
  function changeRow(i,r){
   if(same(r,rows[i]))return;
   undo.push({i,prev:rows[i],next:r});if(undo.length>60)undo.shift();
   rows[i]=r;redo=[];
  }
  function replay(back){
   const z=(back?undo:redo).pop();if(!z)return;
   rows[z.i]=back?z.prev:z.next;(back?redo:undo).push(z);
   update();q('Line'+z.i).scrollIntoView({block:'nearest'});
  }
  function resolve(){
   let anchor=null,hasParent=false,drops=0;
   return rows.map((r,i)=>{
    const [w,n]=r.cols;
    if(!populated(r))return {i,empty:true};
    const via=carry&&empty(w)&&anchor!=null?anchor:null;
    const a=via?via.w:value(w.t,0),b=value(n.t,1);
    let issue='';
    if(a===null)issue=w.s.length?'重量を修正':'重量を入力';
    else if(b===null)issue=label(1)+(n.s.length?'を修正':'を入力');
    if(r.k===2){
     if(!hasParent)issue=issue||'前に本番が必要';
     if(++drops>5)issue=issue||'ドロップは5組まで';
    }else{hasParent=r.k===0;drops=0}
    if(a===null||b===null)anchor=null;
    else if(!via)anchor={w:a,i};
    return {i,w:a,n:b,via,k:r.k,issue};
   });
  }
  const ready=()=>resolve().filter(z=>!z.empty);
  function status(){
   const seq=resolve(),items=seq.filter(p=>!p.empty),missing=items.find(p=>p.issue);
   seq.forEach((p,i)=>{
    const r=rows[i],kind=act('kind:'+i),line=q('Line'+i);
    kind.innerHTML=`<b>${i+1}</b><span>${modes[r.k]}</span>`;
    kind.setAttribute('aria-label',`${i+1}行目 ${modes[r.k]} ・ 区分を切り替え`);
    line.classList.toggle('issue61',!!p.issue);line.dataset.kind=r.k;
    r.cols.forEach((f,j)=>{
     const b=act('fix:'+i+':'+j),v=j?p.n:p.w;
     const inherited=!j&&!!p.via;
     b.classList.toggle('carry61',inherited);b.classList.toggle('value61',v!=null);
     const caption=v!=null?(j?v+unit():weight(v)):f.s.length?'要修正':p.empty?label(j):'空欄';
     b.textContent=(inherited?'↑ '+(p.via.i+1)+'行目 ':f.manual?'訂正 ':'')+caption+' ›';
     b.setAttribute('aria-label',`${i+1}行目 ${label(j)} ${caption}を修正`);
    });
   });
   act('undo').disabled=!undo.length;
   act('redo').disabled=!redo.length;
   act('erase').setAttribute('aria-pressed',String(erase));d.classList.toggle('erase61',erase);
   act('erase').textContent=erase?'消しゴム中':'消しゴム';
   act('review').disabled=!!stroke||!name||!items.length||!!missing;
   act('review').textContent=items.length?items.length+'組を確認':'内容を確認';
   q('Note').textContent=!name?'種目を選択':missing?`${missing.i+1}行目　${missing.issue}`:items.length?items.filter(p=>p.via).length+'組 重量を引継ぎ':'数字だけ記入';
   q('Note').classList.toggle('wrong61',!!missing);cache73();
  }
  function update(){render();status();warn('')}
  function sheet(y=0){
   const cols=(i,j)=>`<div class="col61"><canvas id="p61Pad${i}x${j}" data-pad61="${i}:${j}" aria-label="${i+1}行目の${label(j)}を手書き"></canvas>${button('fix:'+i+':'+j,'修正')}</div>`;
   paint('sheet','罫線で続け書き',
    `<div class="tools61">
    <select id="p61Name" aria-label="書く種目"><option value="">種目を選んでください</option>${names.map((n,i)=>`<option value="${i}" ${n===name?'selected':''}>${esc(n)}</option>`).join('')}</select>
    <div class="bar61">${button('undo','戻す')}${button('redo','進む')}${button('erase','消しゴム')}</div>
    <div class="heading61"><span>組</span><span>重量 kg</span><span>${esc(label(1))}</span></div></div>
    <div class="paper61">${rows.map((r,i)=>`<div class="row61" id="p61Line${i}">${button('kind:'+i,'','flag61')}${cols(i,0)}${cols(i,1)}</div>`).join('')}</div>
    ${rows.length<room?button('add','＋ もう1行','add61'):''}
    <p>×は書かず、左右に数字を書きます。読み取り結果を押すと修正できます。左端で本番・アップ・ドロップを切り替えます。</p>
    <small>罫線は1回10行まで。未入力の行は飛ばします。指で動かすときは左端の余白を使えます。</small>`,
    `<label class="toggle61"><input id="p61Carry" type="checkbox" ${carry?'checked':''}>重さが空欄なら上と同じ</label>
    <div class="foot61"><small id="p61Note"></small>${button('review','内容を確認','go61')}</div>`,y);
   q('Name').onchange=e=>{
    const n=e.target.value===''?'':names[+e.target.value];
    if(name&&n!==name&&rows.some(populated)&&!confirm('書いた数字を保ったまま種目を変えますか？ 回数と時間の単位を確認してください。')){e.target.value=String(names.indexOf(name));return}
    name=n;sheet(body.scrollTop);
   };
   q('Carry').onchange=e=>{carry=e.target.checked;status()};
   body.querySelectorAll('canvas').forEach(c=>{
    const [i,j]=c.dataset.pad61.split(':').map(Number);
    c.oncontextmenu=e=>e.preventDefault();
    c.onpointerdown=e=>{
     if(e.button>0&&e.button!==5||writeLock||!e.isPrimary)return;
     if(e.pointerType==='pen'&&stroke?.touch){
      stroke=null;render();status();
     }
     if(stroke)return;
     if(e.pointerType==='pen')penTime=performance.now();
     if(e.pointerType==='touch'&&performance.now()-penTime<1400)return;
     e.preventDefault();
     const f=rows[i].cols[j],pt=coords(e,c);
     if(erase||e.button===5){
      const k=nearest(c,f.s,pt);
      if(k<0)return warn('消したい線に直接触れてください。');
      const edited={s:f.s.filter((_,x)=>k!==x)};read(c,edited,j);change(i,j,edited);update();return;
     }
     if(f.s.length>=18)return warn('1マス18画までです。線を消すか、下の数字を押して直してください。');
     try{c.setPointerCapture(e.pointerId)}catch{}
     stroke={c,id:e.pointerId,line:[pt],touch:e.pointerType==='touch'};act('review').disabled=true;warn('');draw(c,f,stroke.line);
    };
    c.onpointermove=e=>{
     if(stroke?.id!==e.pointerId||stroke.c!==c)return;
     const line=stroke.line;
     for(const ev of [ ...(e.getCoalescedEvents?.()||[]),e]){
      const pt=coords(ev,c),old=line.at(-1);
      if(line.length<700&&Math.hypot(old[0]-pt[0],old[1]-pt[1])>.002)line.push(pt);
     }
     draw(c,rows[i].cols[j],line);
    };
    c.onpointerup=e=>{
     if(stroke?.id!==e.pointerId||stroke.c!==c)return;
     c.onpointermove(e);
     const f={s:[...rows[i].cols[j].s,stroke.line]};stroke=null;
     read(c,f,j);change(i,j,f);draw(c,f);status();
    };
    c.onpointercancel=c.onlostpointercapture=e=>{
     if(stroke?.id===e.pointerId&&stroke.c===c)finishInk73()
    };
   });
   update();body.scrollTop=y;
  }

  function inkOf(i){
   return rows[i].cols.flatMap((f,j)=>f.s.map(line=>ntThin(line,.0015).map(([x,y])=>[
    Math.round((j?552+376*x:35+430*x)*10)/10,Math.round((16+154*y)*10)/10
   ])));
  }
  function fix(i,j){
   const f=rows[i].cols[j],z=resolve()[i],prior=ready().filter(p=>p.i<i).at(-1);
   const pre=f.t||(j===0&&z.via?String(z.w):'');
   const st=inkOf(i),opts=f.opts;
   selected={i,j,text:pre};
   paint('cell',(i+1)+'行目の'+label(j)+'を修正',
    `<div class="intro61"><b>${esc(name||'種目は未選択')} ・ ${modes[rows[i].k]}</b>
    ${st.length?`<div class="ink61">${ntMini(st)}</div>`:''}
    <small>${f.s.length?'手書きの線は数字を直した後もノートに残ります。':!j&&z.via?'上の重量を引き継いでいます。数字を指定すると、この行からその重量に変わります。':'このマスに数字で入力できます。'}</small></div>
    ${opts.length?`<p>読み取り候補</p><div class="bar61">${opts.map((s,k)=>button('opt:'+k,s,'',`aria-pressed="${s===pre}"`)).join('')}</div>`:''}
    <label>${j?'回数・時間（'+esc(unit())+'）':'重量（kg）'}<input id="p61Typed" maxlength="9" inputmode="${j?'numeric':'decimal'}" autocomplete="off" value="${esc(pre)}"></label>
    <div class="bar61">${!j?button('zero','自重 0kg'):''}${prior&&(!j?prior.w:prior.n)!=null?button('previous','前の組と同じ'):''}</div>
    <div id="p61Effect"></div>
    <p>${j?'1〜999の整数':'0〜600kg、小数2桁まで'}。このマスを空にすると筆跡も消えます。</p>
    ${button('clear','このマスを空にする','add61',dis(empty(f)))}`,
    button('back','戻る')+button('set','この数字に直す','go61'));
   const show=()=>{
    const x=value(q('Typed').value,j);
    q('Effect').textContent=x===null?'入力を確認してください。':'修正後　'+(j?x+unit():weight(x));
    act('set').disabled=x===null;
    opts.forEach((s,k)=>act('opt:'+k).setAttribute('aria-pressed',String(+s===x)));cache73();
   };
   q('Typed').oninput=show;
   body.querySelectorAll('[data-p61^="opt:"],[data-p61="zero"],[data-p61="previous"]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.p61;
    q('Typed').value=k==='zero'?'0':k==='previous'?(j?prior.n:prior.w):opts[+k.split(':')[1]];
    show();
   });
   show();
  }
  function commitCell(clear=false){
   const {i,j}=selected,f=rows[i].cols[j];
   if(clear){
    if(!confirm('このマスの筆跡と数値だけを消しますか？'))return;
    change(i,j,field());
   }else{
    const n=value(q('Typed').value,j);if(n===null)return;
    change(i,j,{...f,t:String(n),manual:true});
   }
   sheet(offset);
  }
  const duplicate=data=>{
   const prior=nt37Pool(name).slice(-data.length);
   return prior.length===data.length&&prior.every((p,j)=>p.w===data[j].w&&p.x===data[j].n&&(p.k||'')===keys[data[j].k]);
  };
  function pack(){
   const data=ready();if(!validName(name)||!data.length||data.some(r=>r.issue)||first+data.length>NTMAX)throw Error('種目・数値と空き行を確認してください。');
   const page=cp(base);
   data.forEach((r,j)=>{
    const st=inkOf(r.i),i=first+j;
    if(page.fix[i])throw Error('書き込み先の行を確認してください。');
    page.st.push(...st.map(line=>line.map(([x,y])=>[x,y+i*NTROW])));
    page.fix[i]={n:j||name===originalName?'':name,c:st.length,s:[[r.w,r.n]],k:keys[r.k],skip:0};
   });
   if(page.st.length>3000)throw Error('この日の筆跡は3,000画までです。追加する線を減らしてください。');
   return page;
  }
  function review(){
   const data=ready();
   if(!data.length||data.some(r=>r.issue)||!validName(name))return;
   const count=data.filter(r=>r.via).length,dupe=duplicate(data);
   let problem='';
   proof=null;
   try{proof=pack()}catch(e){problem=e.message}
   const list=data.map(r=>{
    const st=inkOf(r.i);
    const via=r.via?'・重さは'+(r.via.i+1)+'行目から':'';
    return button('locate:'+r.i,`<span><small>${r.i+1}行目 ・ ${modes[r.k]}${via}</small><b>${esc(pair(r))}</b></span>${st.length?`<div class="ink61">${ntMini(st)}</div>`:'<small>数字入力</small>'}`,'line61');
   }).join('');
   paint('review','筆跡と数字を確認',
    `<div class="intro61"><b>${esc(name)}　${data.length}組</b><small>${isoOf(day)}の末尾に追加 ・ 重量を引き継いだ組 ${count}件</small></div>
     ${list}<small>行を押すと書いた場所に戻ります。空行は除きます。</small>
     <label class="ack61"><input type="checkbox" id="p61Ack"><span>種目・重量・${esc(label(1))}・区分を確認しました。${dupe?'同じ種目の末尾と同じ内容をもう一度追加します。':''}</span></label>
     <small>トレ履歴は次の画面で確認するまで変わりません。</small>`,
     button('back','書き直す')+button('write','ノートに追加','go61','disabled'));
   q('Ack').onchange=e=>{act('write').disabled=!!problem||!e.target.checked};
   if(problem)warn(problem);
  }
  async function write(restore=false){
   if(writeLock||stroke||!current())return;
   if(restore){
    if(stage!=='done'||!added||!confirm('この罫線から追加した組だけを元に戻しますか？ トレ履歴は変わりません。'))return;
   }else if(stage!=='review'||!proof||!q('Ack')?.checked)return;
   if(!rule73.current())return warn('別の画面で下書きが変わりました。開き直して確認してください。');
   writeLock=true;d.setAttribute('aria-busy','true');
   if(q('Ack'))q('Ack').disabled=true;
   try{
    const original=restore?added:base,next=cp(restore?base:proof);
    const guard=()=>{
     if(!rule73.current()||!current()||!same(ntP,original)||!same(nt32Backup,backup)||!restore&&(!q('Ack')?.checked||!same(pack(),proof)))throw Error('ノートや記入内容が変わりました。開き直して確認してください。');
    };
    guard();
    const revision=await nt32Write('sort',day,original,next,backup,guard);
    if(!restore)save73(null);
    if(!current())return;
    ntList=revision;ntP=next;ntT=Date.now();ntAsk=false;ntSlow=false;ntAll();ntDraw();
    if(numberMode)$('n49Keys')?.click();
    if(restore){
     added=null;review();warn('追加を取り消しました。筆跡を残したまま修正できます。');ntSay('追加を取り消しました。');return;
    }
    added=cp(ntP);
    const n=ready().length;
    paint('done','ノートに追加しました',
     `<div class="intro61"><b>${esc(name)}　${n}組</b><small>${isoOf(day)}の手書きノートに保存</small></div>
     <p>トレ履歴はまだ変わっていません。履歴に反映する場合は次の画面で内容を確認してください。</p>
     ${button('again','別の罫線に続けて書く','add61',dis(ntMany()>=NTMAX))}
     ${button('restore','今回の追加を取り消す','add61')}`,
     button('exit','ノートへ')+button('log','履歴への反映を確認','go61'));
    ntSay('罫線から'+n+'組を追加しました。トレ履歴はまだ変更していません。');
   }catch(e){warn(e.message||'ノートに保存できませんでした。')}
   finally{if(q('Ack'))q('Ack').disabled=false;writeLock=false;d.removeAttribute('aria-busy');if(restore&&current())cache73()}
  }
  function goBack(){
   if(writeLock||stroke)return;
   if(stage==='cell'){
    if(selected.text!==q('Typed').value&&!confirm('数字の修正を反映せずに戻りますか？'))return;
    sheet(offset);return;
   }
   if(stage==='review'){sheet(offset);return}
   exit();
  }
  d.onclick=e=>{
   const b=e.target.closest('[data-p61]');if(!b||b.disabled||stroke||writeLock||!d.open)return;
   const [k,a,bn]=b.dataset.p61.split(':'),i=+a;
   if(k==='exit')return exit();
   if(k==='back')return goBack();
   if(k==='problem'){close();nt41.open(false);return}
   if(stage==='parked'&&parked?.day===day){
    if(k==='fromDraft'&&parked.rows.filter(populated).length<=room){
     if(!rule73.current())return warn('別の画面で下書きが変わりました。開き直してください。');
     const copy=parked;parked=null;resuming=true;
     name=copy.name;carry=copy.carry;
     rows=copy.rows.length>room?copy.rows.filter((r,i)=>populated(r)||i===copy.cell?.i):copy.rows;
     sheet();
     if(copy.cell){
      const {i,j,draft}=copy.cell;fix(rows.indexOf(copy.rows[i]),j);q('Typed').value=draft;q('Typed').oninput();
     }
     resuming=false;cache73();return;
    }
    if(k==='startBlank'&&confirm('この日の罫線に残った未追加分を捨て、新しく書き始めますか？')){
     if(save73(null)<0)return warn('別の画面で下書きが変わりました。開き直してください。');
     parked=null;sheet();
    }
    return;
   }
   if(stage==='done'){
    if(k==='log'&&current()){close();ntSave()}
    if(k==='restore')return write(true);
    if(k==='again'&&current()){
     d.addEventListener('close',open,{once:true});close();
    }
    return;
   }
   if(stage==='cell'){
    if(k==='set'||k==='clear')commitCell(k==='clear');
    return;
   }
   if(stage==='review'){
    if(k==='write')return write();
    if(k==='locate'){sheet(offset);q('Line'+i).scrollIntoView({block:'center'})}
    return;
   }
   if(stage!=='sheet')return;
   if(k==='erase'){erase=!erase;status();warn(erase?'触れた線を1画ずつ消します。書くときは消しゴムを解除してください。':'')}
   if(k==='undo'||k==='redo')return replay(k==='undo');
   if(k==='kind'){changeRow(i,{...rows[i],k:(rows[i].k+1)%3});status()}
   if(k==='add'&&rows.length<room){rows.push(blank());sheet(body.scrollTop);q('Line'+(rows.length-1)).scrollIntoView({block:'nearest'})}
   if(k==='review'){offset=body.scrollTop;review()}
   if(k==='fix'){offset=body.scrollTop;fix(i,+bn)}
  };
  d.oncancel=e=>{e.preventDefault();goBack()};
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(render):null;
  window.addEventListener('pagehide',finishInk73);
  document.addEventListener('visibilitychange',hiding73);
  d.onclose=()=>{
   window.removeEventListener('pagehide',finishInk73);document.removeEventListener('visibilitychange',hiding73);
   observer?.disconnect();window.removeEventListener('resize',render);window.removeEventListener('hashchange',route);d.remove();
  };
  window.addEventListener('hashchange',route);window.addEventListener('resize',render);observer?.observe(body);
  if(!room){
   paint('full','罫線で続け書き','この日のノートは120行までです。日付や入力済みの行を確認してください。',button('exit','閉じる'));
  }else if(nt37Unclear()||nt32Groups().error){
   paint('problem','先に行を確認','ノートに曖昧な行があります。先に筆跡と種目を確認してください。',button('exit','戻る')+button('problem','筆跡を確認','go61'));
  }else if(parked?.day===day){
   const count=parked.rows.filter(populated).length+(parked.cell&&!populated(parked.rows[parked.cell.i])?1:0);
   paint('parked','書きかけの罫線があります',
    `<div class="intro61"><b>${esc(parked.name||'種目未選択')} ・ ${count}行</b><small>${isoOf(day)}　未追加の入力</small></div><p>画面を移動する前の記入です。読み取り結果を確認してからノートに追加できます。</p><small>${rule73.volatile()?'端末に保存できていません。再読み込みで消える場合があります。':'この端末に日付ごとに下書きを残します。トレ履歴は変わりません。'}</small>`,
    button('startBlank','新しく書く')+button('fromDraft','続きを開く','go61',dis(count>room)));
   if(count>room)warn('この日の空き行が足りません。ノートの内容を確認してください。');
  }else sheet();
  d.showModal();render();
 }
 return Object.freeze({open,saved});
})();

// 日付をまたいでノートと履歴を照合する。保存済みの確認行だけを読み、認識や反映を勝手に実行しない。
window.nt64=(()=>{
 const link=()=>'<button id="n64Open" title="ノート一覧・反映状況" type="button" aria-haspopup="dialog"><span><b>ノート一覧</b><small>種目・日付で探す</small></span><span id="n64Status"></span><span aria-hidden="true">›</span></button>';
 const normal=t=>kata(String(t).normalize('NFKC').toLowerCase().replace(/kg|㎏/g,'').replace(/[×＊*ｘ]/g,'x').replace(/\s+/g,''));
 const tags=['すべて','未反映','要確認','反映済み'],colors=['blank','new','warn','done'];
 const btn=(k,l,i='',c='')=>`<button type="button" class="${c}" data-n64="${k}" data-day64="${i}">${l}</button>`;
 const go=(k,l,i='')=>btn(k,l,i,'primary35');
 const fmt=(w,r,n)=>(w?w+'kg':'自重')+' × '+r+unitOf(n);
 const sig=l=>JSON.stringify(l.x.map(([n,s])=>[n,s]));
 const stamp=p=>JSON.stringify([p.id,p.sig,p.fix,p.st.length]);
 const clean=raw=>{
   if(!raw||!Array.isArray(raw.st)||!raw.fix||typeof raw.fix!=='object'||Array.isArray(raw.fix)||raw.st.length>3000)return;
   const p=ntClean(raw);
   if(p.st.length!==raw.st.length||p.id!==(raw.id||'')||Object.keys(raw.fix).length!==Object.keys(p.fix).length)return;
   for(const [i,f] of Object.entries(p.fix)){
    const z=raw.fix[i];
    if(+i>=NTMAX||!Array.isArray(z.s)||z.s.length!==f.s.length||z.n&&z.n!==f.n||z.k&&z.k!==f.k||!Number.isInteger(f.c)||f.c<0)return;
   }
   return p;
 };
 // ほかの日のペン線は表示のために再認識しない。修正データがない行は「要確認」。
 function archived(p){
   const counts=Array(NTMAX).fill(0),rows=[];
   for(const s of p.st){
    if(!s.length||s.length>1500)return;
    const i=ntRowOf(s);
    if(!Number.isInteger(i)||i>=NTMAX)return;
    counts[i]++;
   }
   counts.forEach((n,i)=>{
    const f=p.fix[i];
    if(f&&f.c===n)rows[i]={...f,ok:1};
    else if(n||f)rows[i]={bad:1,s:[]};
   });
   return rows;
 }
 function history(){
   const by=new Map(),days=new Map();
   for(const l of logs()){
    by.set(l.id,l);
    if(l.k!=='g')continue;
    if(!days.has(l.d))days.set(l.d,[]);
    days.get(l.d).push(l);
   }
   return {by,days};
 }
 function inspect(d,p,rows,h){
   const raw=rows.filter(Boolean),active=raw.filter(r=>!r.skip),uncertain=active.filter(r=>r.bad||r.soft&&!r.ok);
   const names=[...new Set(active.filter(r=>!r.bad&&r.n).map(r=>r.n))];
   const groups=nt32Groups(rows),xs=groups.error?[]:ntItems(rows).xs;
   const entries=h.days.get(d)||[],old=p.id&&h.by.get(p.id),linked=old&&old.k==='g'&&old.d===d;
   const now=JSON.stringify(xs),prev=linked?sig(old):'',other=entries.filter(l=>l.id!==p.id);
   const duplicate=xs.length&&other.some(l=>l.x.length===xs.length&&xs.every(([n,s])=>l.x.some(([name,sets])=>n===name&&JSON.stringify(sets)===JSON.stringify(s))));
   const counts=[0,0,0];
   const keys=[],pairs=new Set();
   for(const [n,sets] of xs){
    for(const [w,v,k] of sets){
     const add=(w,r,kind)=>{counts[kind]++;pairs.add(w+'x'+r);keys.push((w?'':'自重 ')+w+'x'+r+' '+unitOf(n)+' '+['本番','アップ','ドロップ'][kind])};
     add(w,v,k==='u'?1:0);
     if(tech66.tag(k))keys.push(tech66.tag(k));
     if(Array.isArray(k)&&k[0]==='d')for(const [a,b] of k[1])add(a,b,2);
    }
   }
   const total=counts[0]+counts[1],unwritten=nt37Unwritten.has(d);
   const drafted=!!nt37GetDraft(d);
   const empty=names.filter(n=>!xs.some(([v])=>v===n));
   let state=1,text='未反映',why='セットを確認し、最後に「履歴に１件追加」を押します。',action='check',cta='反映前の確認へ';
   if(groups.error){
    state=2;action='ink';cta='筆跡を確認';text=uncertain.length?'読取確認 '+uncertain.length+'行':'行を要確認';
    why=groups.error+' 未確認のセット数と重量は集計していません。';
   }else if(!xs.length){
    state=raw.length||drafted?1:0;
    text=names.length?'種目のみ':drafted?'下書きあり':raw.length?'対象行なし':'記入前';
    why=names.length?'種目を選んだら、重量と回数を入れます。':'まず種目を選び、手書きか数字でセットを追加しましょう。';
    action=names.length?'keys':'pick';cta=names.length?'数字で続ける':'種目を選ぶ';
   }else if(old&&!linked){
    state=2;text='履歴の日付違い';why='対応する記録の日付か種類が変わりました。先に履歴をご確認ください。';action='plain';cta='ノートを開く';
   }else if(p.id&&!linked){
    state=2;text='元の履歴なし';why='前に反映した記録が見つかりません。再度反映すると新しい1件になります。';
   }else if(linked&&now===prev){
    if(prev===p.sig){
     state=3;text='反映済み';why='この日のノートの種目とセットが、対応する履歴と一致しています。';cta='反映内容を見る';
    }else{state=2;text='対応を要確認';why='内容は一致しています。確認画面から対応を修復できます。'}
   }else if(linked&&prev!==p.sig){
    state=2;text=now===p.sig?'履歴に変更あり':'両方に変更あり';
    why='前回の反映後に履歴のセットが変わっています。履歴側の変更が消えないよう差を見比べてください。';cta='変更点を確認';
   }else if(linked){
    text='変更未反映';why='前回の反映後にノートのセットを変更しています。履歴との差を確認できます。';cta='更新前の確認へ';
   }
   if(state===3&&empty.length){
    state=1;text='セット未入力あり';why='入力済みのセットは反映済みです。種目名だけの行には、まだセットがありません。';action='plain';cta='ノートで続きを書く';
   }
   if(duplicate&&state!==2){
    state=2;text='同じ内容あり';why='この日に同じ種目・セットの別の履歴があります。二重に記録しないよう確認してください。';
   }
   if(unwritten){
    state=2;text='端末に未保存';why='この画面だけに変更があります。ノートで再保存してください。';action='retry';cta='再保存の画面へ';
   }
   return {d,state,text,why,action,cta,names,counts,pairs,total,xs,omitted:raw.length-active.length,
     empty:groups.error?[]:empty,entries:entries.length,extra:other.length,duplicate:!!duplicate,drafted,broken:!!groups.error,
     current:stamp(p),search:normal([isoOf(d),dstr(d),...names,...keys].join('|'))};
 }
 function hint(dirty){
   const box=$('n64Status');
   if(!box)return;
   box.textContent=dirty?'入力中 ・ 未追加':box.dataset.label||'';
   box.dataset.state=dirty?'new':box.dataset.saved||'blank';
 }
 function refresh(){
   const box=$('n64Status');
   if(!box||!ntP||!ntD)return;
   try{
    const x=inspect(ntD,ntP,ntRow,history());
    box.dataset.label=x.text+(x.total?' ・ '+x.total+'組':'');
    box.dataset.saved=colors[x.state];
   }catch{box.dataset.label='要確認';box.dataset.saved='warn'}
   hint(!!nt49?.pending());
 }
 const block=()=>{
  if(ntS||ntPad.length){ntSay('書きかけの行を先に確認してください。');return true}
  if(nt49?.pending()){
   const t='入力中の数字はまだノートにありません。追加するか「未追加の数字を戻す」を押してください。';
   ntSay(t);if($('n49Caption'))$('n49Caption').textContent=t;
   $('n49Numbers')?.scrollIntoView({block:'center'});return true;
  }
  return false;
 };
 function open(){
   if(location.hash!=='#note')return;
   if(!ntP||!$('n64Open')){
    const clear=()=>document.removeEventListener('note47ready',open);
    window.addEventListener('hashchange',clear,{once:true});document.addEventListener('note47ready',open,{once:true});return;
   }
   if(document.querySelector('dialog[open]')||block()||$('nt64'))return;
   const pane=localPane35('nt64','ノート一覧・反映状況');if(!pane)return;
   const {root,el,close,q}=pane,initial=ntD,seq=ntSeq35;
   const foot=document.createElement('footer');el.append(foot);
   const at=k=>q('n64'+k),alive=()=>el.open&&initial===ntD&&seq===ntSeq35&&location.hash==='#note';
   const screen=(name,html,buttons)=>{
    el.querySelector('.head35 b').textContent=name;root.innerHTML=html;root.scrollTop=0;
    foot.innerHTML='<div role="alert" class="notice35"></div>'+buttons;
   };
   const warn=t=>foot.querySelector('[role=alert]').textContent=t;
   let days=[],values=new Map(),term='',filter=0,month='',reverse=false,scroll=0,loading=false,full=false,version=0,waiting=false,held=null;
   const matches=x=>{
    const words=term.normalize('NFKC').trim().toLowerCase().replace(/(\d)\s*kg/g,'$1').replace(/\s*[x×*]\s*/g,'x').split(/\s+/);
    return words.every(w=>{
     const pair=w.match(/^(自重|\d+(?:\.\d+)?)x(\d+)(?:回|秒)?$/);
     if(pair)return x.pairs?.has((pair[1]==='自重'?0:Number(pair[1]))+'x'+Number(pair[2]));
     return x.search.includes(normal(w));
    });
   };
   const tag=x=>`<b class="state64 ${colors[x.state]}64">${esc(x.text)}</b>`;
   const date=d=>isoOf(d)+(today()===d?' ・ 今日':d===initial?' ・ 選択日':'');
   const bad=d=>({d,state:2,text:'読込確認',why:'ページを正しく読み取れません。上書きを避けるため、この一覧からは開けません。',invalid:true,names:[],search:normal(isoOf(d))});
   function note(d,p,h){
    if(d===ntD)return inspect(d,ntP,ntRow,h);
    const page=clean(p);
    if(!page)return bad(d);
    const rows=archived(page);
    return rows?inspect(d,page,rows,h):bad(d);
   }
   function overview(){
    held=null;
    screen('ノート一覧・反映状況',
     `<div class="query64"><input type="search" id="n64Query" aria-label="ノートを検索" placeholder="種目名・100×3・日付" maxlength="64" value="${esc(term)}">
      <select id="n64Month" aria-label="月で絞り込む"><option value="">全期間</option>
       ${[...new Set(days.map(d=>isoOf(d).slice(0,7)))].map(v=>`<option value="${v}" ${month===v?'selected':''}>${v.replace('-','年')}月</option>`).join('')}</select></div>
      <div class="filters64" id="n64Filters"></div>
      <div class="summary64"><small id="n64Info" aria-live="polite"></small>${btn('sort',reverse?'古い順 ⇅':'新しい順 ⇅')}</div>
      <div id="n64Cards"></div>
      <small class="sub64">手書きノートのある日と選択日を表示します。トレ画面だけの記録は「履歴」で確認できます。</small>`,
     btn('clear','条件を解除')+go('day','選択日の内容',initial));
    at('Query').oninput=e=>{term=e.target.value;render()};
    at('Month').onchange=e=>{month=e.target.value;scroll=0;scan()};
   }
   function render(){
    if(!alive()||!at('Cards'))return;
    const found=days.filter(d=>values.has(d)&&(!month||isoOf(d).startsWith(month))).map(d=>values.get(d));
    const visible=found.filter(matches);
    const groups=[visible,...[1,2,3].map(k=>visible.filter(x=>x.state===k))],list=groups[filter].slice();
    if(reverse)list.reverse();
    at('Filters').innerHTML=tags.map((n,i)=>`<button type="button" data-n64="filter" data-day64="${i}" aria-pressed="${filter===i}">${n}<b>${groups[i].length}</b></button>`).join('');
    at('Info').textContent=loading?'端末内を照合中…':list.length+'日を表示'+(!full?' ・ 読込済み '+found.length+'日':'');
    at('Cards').innerHTML=list.map(x=>{
     const names=x.names.slice(0,3).join('、')+(x.names.length>3?' ほか'+(x.names.length-3)+'種目':'');
     const nums=x.total?('本番 '+x.counts[0]+(x.counts[1]?'　アップ '+x.counts[1]:'')+(x.counts[2]?'　ドロップ '+x.counts[2]:'')):'';
     return btn('day',`<span><span class="line64"><b>${date(x.d)}</b>${tag(x)}</span>
     ${names?`<strong>${esc(names)}</strong>`:''}<small>${esc(nums||x.why)}${x.drafted?' ・ 拡大入力に下書き':''}</small></span><span>›</span>`,x.d,'card64'+(x.d===initial?' here64':''));
    }).join('')+(list.length||loading?'':'<p>当てはまるページがありません。</p>')+
      (full||loading?'':btn('next','さらに24日分を読む','','more64'));
   }
   async function scan(){
    const batch=++version;
    const remaining=days.filter(d=>!values.has(d)&&(!month||isoOf(d).startsWith(month)));
    if(reverse)remaining.reverse();
    loading=true;full=remaining.length<=24;render();
    const h=history(),items=remaining.slice(0,24);
    for(let i=0;i<items.length;i+=4){
     const records=await Promise.all(items.slice(i,i+4).map(async d=>{
      try{return note(d,nt37Unwritten.get(d)||await idbGet('note:'+d),h)}catch{return bad(d)}
     }));
     if(batch!==version||!alive())return;
     records.forEach(x=>values.set(x.d,x));
    }
    loading=false;render();
   }
   async function init(){
    screen('ノート一覧・反映状況','<p>ノートとトレ履歴を確認中…</p>','');
    await ntSaving;if(!alive())return;
    let saved=[],failed=false;
    try{saved=await ntDays()}catch{failed=true}
    if(!alive())return;
    days=[...new Set([...saved,...ntList,...nt37Unwritten.keys(),initial])].filter(d=>Number.isInteger(d)&&d>=18000&&d<=today()).sort((a,b)=>b-a);
    values.set(initial,note(initial,null,history()));
    overview();await scan();
    if(failed&&alive())warn('日付の一部が読み取れません。端末の保存状態を確認してください。');
   }

   function detail(x){
    if(!x)return;
    scroll=root.scrollTop;held=x;
    const set=(v,n,label)=>`<span class="rep64"><small>${label}</small>${esc(fmt(v[0],v[1],n))}</span>`;
    const groups=(x.xs||[]).map(([n,ss])=>{
     let main=0,warm=0;
     return `<section><h3>${esc(n)}</h3><div class="series64">${ss.map(v=>{
      const suffix=v[2]==='u'?'アップ '+(++warm):'本番 '+(++main);
      return set(v,n,suffix+tech66.tag(v[2]))+(Array.isArray(v[2])&&v[2][0]==='d'?v[2][1].map((r,j)=>set(r,n,'↳ '+main+'のドロップ '+(j+1))).join(''):'');
     }).join('')}</div></section>`;
    }).join('');
    const links=x.invalid?'':[
     x.action!=='plain'?btn('plain','この日を開く'):'',
     x.total?btn('table','セット表で直す'):'',
     x.total?btn('ink','筆跡を確認'):'',
     x.drafted?btn('draft','拡大入力の下書き'):'',
     x.entries?btn('story','この日の記録・ストーリー'):''
    ].join('');
    screen('この日のノート',`<div class="hero35">
      <div class="line64"><strong>${isoOf(x.d)}</strong>${tag(x)}</div>
      ${x.total?`<div class="fig64">${['本番','アップ','ドロップ'].map((v,i)=>`<div><small>${v}</small><b>${x.counts[i]}</b></div>`).join('')}</div>`:''}
      <p>${esc(x.why)}</p>
     </div>
     ${x.extra?`<p class="tip64">この日に別のトレ履歴が${x.extra}件あります。${x.duplicate?'同じ内容を含みます。':'ノートとの対応は記録ごとに照合します。'}</p>`:''}
     ${groups||(!x.invalid?`<div class="intro64">${x.names.length?'<b>'+x.names.map(esc).join('、')+'</b>':''}
      ${!x.broken?'<ol><li>種目を選ぶ</li><li>重量 × 回数を書き、ノートで確認</li><li>「履歴に保存」から内容を確認し、履歴に追加</li></ol><small>数字で入力する場合は「追加」を押してノートに移します。</small>':''}</div>`:'')}
     ${x.empty?.length&&x.total?`<small>種目名だけの行は履歴に含みません ・ ${x.empty.map(esc).join('、')}</small>`:''}
     ${x.omitted?`<small>「読まない行」を${x.omitted}行除外しています。</small>`:''}
     ${links?'<div class="links64">'+links+'</div>':''}
     <small>日付を開いても履歴は変わりません。履歴への追加や更新は確認画面で行います。</small>`,
     btn('list','一覧へ')+(x.invalid?'':go(x.action,x.cta)));
   }
   async function follow(k){
    if(waiting||!alive()||!held||held.invalid||block())return;
    waiting=true;
    const x=held;
    const stale=()=>{waiting=false;warn('ノートか履歴が変わりました。上書きを防ぐため、この日のノートを開き直してください。')};
    try{
     await ntSaving;
     const value=nt37Unwritten.get(x.d)||await idbGet('note:'+x.d);
     if(!alive()||held!==x)return;
     if(x.d===initial&&!(k==='retry'&&nt37Unwritten.has(x.d))){
      const disk=value?clean(value):ntBlank();
      if(!disk||((value||ntMany())&&JSON.stringify(disk)!==JSON.stringify(ntClean(ntP))))return stale();
     }
     const live=note(x.d,value,history());
     if(live.invalid||live.current!==x.current||live.text!==x.text||live.extra!==x.extra||live.duplicate!==x.duplicate)return stale();
    }catch{return stale()}
    if(x.d!==initial&&nt37Unwritten.has(initial))return stale();
    el.addEventListener('close',async()=>{
     if(location.hash!=='#note'||seq!==ntSeq35||ntD!==initial||block())return;
     if(x.d!==initial){
      await ntOpen(x.d);
      if(location.hash!=='#note'||ntD!==x.d||seq+1!==ntSeq35)return;
      if(stamp(ntP)!==x.current){ntSay('ノートの内容が変わりました。開いたページを確認してください。');return}
     }
     refresh();
     $('n64Open')?.scrollIntoView({block:'start'});
     if(k==='check')ntSave();
     if(k==='table')window.nt58.open();
     if(k==='ink')nt41.open(false);
     if(k==='pick')$('n49Pick')?.click();
     if(k==='keys'){$('n49Keys')?.click();$('n49W')?.focus()}
     if(k==='draft')ntWide();
     if(k==='story'){
      const b=document.createElement('button');b.type='button';b.dataset.tools='day32';b.dataset.d32=String(x.d);b.hidden=true;document.body.append(b);b.click();b.remove();
     }
     if(k==='retry')$('n37Retry')?.scrollIntoView({block:'center'});
    },{once:true});
    close();
   }
   el.addEventListener('click',e=>{
    const b=e.target.closest('[data-n64]');if(!b||!alive()||waiting)return;
    const k=b.dataset.n64,i=+b.dataset.day64;
    if(held){
     if(k==='list'){overview();render();root.scrollTop=scroll}
     else follow(k);
     return;
    }
    if(k==='day')detail(values.get(i));
    if(k==='next'&&!loading)scan();
    if(k==='sort'){reverse=!reverse;b.textContent=reverse?'古い順 ⇅':'新しい順 ⇅';if(full)render();else scan()}
    if(k==='filter'&&tags[i]){filter=i;render()}
    if(k==='clear'){filter=0;reverse=false;month='';term='';overview();scan()}
   });
   init().catch(()=>{if(alive())warn('読み込みに失敗しました。記録は変更していません。')});
 }
 return Object.freeze({open,link,hint,refresh,archiveForStory(raw){
  const p=clean(raw);if(!p)return null;
  const rows=archived(p);return rows?{p,rows}:null;
 }});
})();


// 前日の履歴を計画として眺め、選んだ実施分だけノートに追記する。履歴の変更は既存の ntSave に任せる。
window.nt71=(()=>{
 'use strict';
 const clone=x=>JSON.parse(JSON.stringify(x));
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const stamp=d=>isoOf(d).replaceAll('-','/');
 const text=x=>String(x).normalize('NFKC').trim();
 const weight=x=>/^\d{1,3}(?:\.\d{1,2})?$/.test(text(x))&&+text(x)<=600?+text(x):null;
 const count=x=>/^\d{1,3}$/.test(text(x))&&+text(x)>0?+text(x):null;
 const btn=(key,name,cls='',more='')=>'<button type="button" data-j71="'+key+'" class="'+cls+'" '+more+'>'+name+'</button>';
 const usable=(d,l)=>l.k==='g'&&l.d<d&&l.d<=today();
 const parts=(d,source)=>source.filter(l=>l.k==='g'&&l.d===d).flatMap(l=>l.x.map(e=>[e[0],e[1]]));
 const phrase=(w,x,u)=>(w?w+'kg × ':u==='回'?'自重 × ':'')+x+u;
 function open(from,exercise){
  if(location.hash!=='#note'||!ntP||!$('ntBox')||document.querySelector('dialog[open]'))return;
  const day=ntD,seq=ntSeq35,original=clone(ntP),backup=clone(nt32Backup),first=ntMany();
  const keys=$('n49Keys')?.getAttribute('aria-pressed')==='true';
  const dlg=document.createElement('dialog');dlg.id='journal71';dlg.setAttribute('aria-labelledby','j71title');
  const q=id=>dlg.querySelector('#j71'+id);
  const source=logs().filter(l=>usable(day,l)),current=ntCur();
  const dates=[...new Set(source.map(l=>l.d))].sort((a,b)=>b-a);
  const lastWith=current?source.reduce((d,l)=>l.d>d&&l.x.some(([n])=>n===current)?l.d:d,0):0;
  let picked=dates.includes(from)?from:lastWith||dates[0];
  let groups=[],rows=[],sourceRows,stage='choose',saved=null,busy=false,dirty=false,preview=null,reviewY=0;
  dlg.innerHTML='<header><div><small>'+stamp(day)+' の手書きノートへ</small><h2 id="j71title">前回からまとめ入力</h2></div>'+
   btn('exit','閉じる')+'</header><div id="j71body"></div><footer><div id="j71msg" role="status" aria-live="polite"></div><div id="j71actions"></div></footer>';
  document.body.appendChild(dlg);
  const body=q('body'),actions=q('actions'),message=t=>q('msg').textContent=t;
  const stable=()=>dlg.isConnected&&location.hash==='#note'&&ntP&&ntD===day&&ntSeq35===seq&&!!$('ntBox');
  function issue(){
   if(!stable()||!same(original,ntP))return 'ノートが変更されました。開き直して内容を確認してください。';
   if(nt49?.pending())return 'まだ追加していない数字があります。先に追加するか戻してください。';
   if(ntPad.length||ntS||nt37Unclear()||nt32Groups().error)return '書きかけや未確認の行があります。先に内容を確認してください。';
   if(nt37Unwritten.has(day))return '未保存のノートを先に再保存してください。';
   if(first>=NTMAX)return 'この日のノートは行数の上限です。';
   if(!dates.length)return '選択日より前の筋トレ履歴がまだありません。今回は種目を選んで書きましょう。';
   return '';
  }
  const warning=issue();
  const exit=()=>dlg.close();
  const discard=()=>!dirty||confirm('選択と変更を取り消しますか？ ノートにはまだ追加していません。');
  const chosen=()=>rows.filter(r=>r.on);
  const valid=r=>weight(r.w)!==null&&count(r.x)!==null;
  const changed=r=>weight(r.w)!==r.old[0]||count(r.x)!==r.old[1];
  const action=(label,buttons,t='')=>{
   q('title').textContent=label;actions.innerHTML=buttons;message(t);body.scrollTop=0;
  };
  function loadDate(){
   sourceRows=parts(picked,source);
   const map=new Map();
   for(const [name,sets] of sourceRows){
    if(!map.has(name))map.set(name,[]);
    for(const s of sets)map.get(name).push(s);
   }
   const prefer=exercise||current;
   groups=[...map].map(([name,sets])=>({name,u:unitOf(name),sets,existing:nt37Pool(name).length}));
   if(prefer)groups.sort((a,b)=>Number(b.name===prefer)-Number(a.name===prefer));
   rows=[];
   for(const [i,g] of groups.entries()){
    g.step=2.5;g.invalid=0;g.idx=i;g.items=[];
    g.sets.forEach((s,j)=>{
     if(!g.name.trim()||g.name.startsWith('=')||weight(s[0])===null||count(s[1])===null){g.invalid++;return}
     const r={no:j+1,i:rows.length,on:false,w:String(s[0]),x:String(s[1]),old:s,k:s[2]==='u'?'u':'',g};
     g.items.push(r);rows.push(r);
    });
   }
   dirty=false;draw();
  }
  function entry(r){
   const {g,i,no,old}=r,id='j71r'+i;
   const desc=esc(g.name+' '+no+'組目');
   const line=r.k?'アップ':Array.isArray(old[2])?nt37Type(old)+'あり ・ 本番のみ':'';
   return '<div class="j71row" data-j71-row="'+i+'"><label><input type="checkbox" data-j71-toggle aria-label="'+desc+'を選ぶ"><span>'+no+'</span></label>'+
    '<button type="button" class="j71old" data-j71="same" aria-label="'+desc+'を前回と同じ値で選ぶ"><b>'+esc(phrase(old[0],old[1],g.u))+'</b>'+(line?'<small>'+line+'</small>':'')+'</button>'+
    '<input type="text" id="'+id+'w" inputmode="decimal" autocomplete="off" maxlength="7" aria-label="'+desc+'の重量 kg" value="'+esc(r.w)+'" data-j71-val="w">'+
    '<div class="j71counter">'+btn('minus','−','','aria-label="'+desc+'を1'+esc(g.u)+'減らす"')+'<input type="text" id="'+id+'x" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="'+desc+'の'+esc(g.u)+'" value="'+esc(r.x)+'" data-j71-val="x">'+btn('plus','＋','','aria-label="'+desc+'を1'+esc(g.u)+'増やす"')+'</div></div>';
  }
  function summary(g){
   const n=g.items.filter(r=>r.on).length;
   q('all'+g.idx).textContent=n===g.items.length?'選択を外す':'全組を選ぶ';
   q('n'+g.idx).textContent=n+' / '+g.items.length+'組'+(g.existing?' ・ 記入済み '+g.existing+'組':'');
   for(const b of q('bulk'+g.idx).querySelectorAll('button'))b.disabled=!n;
  }
  function refresh(r,write=false){
   const row=body.querySelector('[data-j71-row="'+r.i+'"]');
   row.classList.toggle('selected',r.on);
   row.querySelector('[data-j71-toggle]').checked=r.on;
   for(const input of row.querySelectorAll('[data-j71-val]')){
    const k=input.dataset.j71Val,c=k==='w'?weight:count;
    if(write)input.value=r[k];
    input.setAttribute('aria-invalid',String(r.on&&c(r[k])===null));
    input.classList.toggle('changed',r.on&&c(r[k])!==r.old[k==='w'?0:1]);
   }
  }
  function totals(){
   const xs=chosen(),n=new Set(xs.map(r=>r.g)).size,bad=xs.find(r=>!valid(r));
   q('review').disabled=!n||!!bad;
   q('review').textContent=n?n+'種目・'+xs.length+'組を確認':'選んだ組を確認';
   q('none').disabled=!n;
   message(bad?bad.g.name+' '+bad.no+'組目。重量は0〜600kg、小数2桁まで。数量は1〜999の整数です。':n?
    '変更 '+xs.filter(changed).length+'組　・　ノートにはまだ追加していません。':'実施した組だけ選んでください。');
  }
  function draw(){
   stage='choose';preview=null;
   const pos=dates.indexOf(picked);
   const names=new Map();
   for(const l of source)if(!names.has(l.d))names.set(l.d,l.x[0]?.[0]||l.n);
   const dateOpt=dates.map((d,i)=>'<option value="'+d+'"'+(d===picked?' selected':'')+'>'+(i===0?'直近 ':'')+stamp(d)+(d===picked?'':'　'+esc(names.get(d)))+'</option>').join('');
   body.innerHTML='<div class="j71dates">'+btn('older','‹','', 'aria-label="前の練習日" '+(pos===dates.length-1?'disabled':''))+
    '<select id="j71date" aria-label="参照する練習日">'+dateOpt+'</select>'+btn('newer','›','','aria-label="次の練習日" '+(!pos?'disabled':''))+'</div>'+
    '<p class="j71guide">前回と同じ組は左の数字をタップ。右で数字を変えるとその組を選択します。自重は0kgです。</p>'+
    groups.map(g=>'<section data-j71-group="'+g.idx+'"><div class="j71group"><div><h3>'+esc(g.name)+'</h3><small id="j71n'+g.idx+'"></small></div>'+btn('all','全組を選ぶ','','id="j71all'+g.idx+'" '+(!g.items.length?'disabled':''))+'</div>'+
     (g.invalid?'<p>転記できない値が'+g.invalid+'組あります。手入力で確認してください。</p>':'')+
     '<div class="j71cols"><span>組</span><span>前回</span><span>今回 kg</span><span>'+esc(g.u)+'</span></div>'+g.items.map(entry).join('')+
     '<details id="j71bulk'+g.idx+'"><summary>選択した組の重さをまとめて変更</summary><div class="j71step">'+btn('lighter','−')+
     '<select data-j71-step aria-label="重量の変更幅">'+[0.25,0.5,1,1.25,2,2.5,5,10].map(w=>'<option value="'+w+'"'+(w===g.step?' selected':'')+'>'+w+' kg</option>').join('')+'</select>'+btn('heavier','＋')+'</div></details></section>').join('');
   action('前回からまとめ入力',btn('none','全解除','','id="j71none"')+btn('review','確認','j71go','id="j71review"'));
   rows.forEach(r=>refresh(r));groups.forEach(summary);totals();
  }
  function switchDate(d){
   if(!dates.includes(d)||d===picked||!discard()){q('date').value=String(picked);return}
   picked=d;loadDate();
  }
  function toggle(list,on){
   for(const r of list){r.on=on;refresh(r)}
   for(const g of new Set(list.map(r=>r.g)))summary(g);
   dirty=true;totals();
  }
  function addWeight(g,dir){
   const selected=g.items.filter(r=>r.on);
   const updated=selected.map(r=>weight(r.w)===null?null:(Math.round(+text(r.w)*100)+dir*g.step*100)/100);
   if(updated.some(w=>w===null||w<0||w>600))return message('一部の重量が0〜600kgを外れるため、変更しませんでした。');
   selected.forEach((r,i)=>{r.w=String(updated[i]);refresh(r,true)});
   dirty=true;totals();
  }
  function pack(){
   const xs=chosen();if(!xs.length||!xs.every(valid))throw Error('選択した組を確認してください。');
   const page=clone(original);let pos=first,last=ntCur(),line;
   for(const r of xs){
    if(!line||r.g.name!==last||r.k!==line.k||line.s.length>=20){
     if(pos>=NTMAX)throw Error('この日のノートの空き行が足りません。選択する組数を減らしてください。');
     line=page.fix[pos++]={c:0,n:last===r.g.name?'':r.g.name,k:r.k,s:[],skip:0};
    }
    line.s.push([weight(r.w),count(r.x)]);last=r.g.name;
   }
   return page;
  }
  function review(){
   const warn=issue();if(warn)return message(warn);
   try{preview=pack()}catch(e){return message(e.message)}
   const xs=chosen(),list=[...new Set(xs.map(r=>r.g))],overlap=list.filter(g=>g.existing);
   stage='review';reviewY=body.scrollTop;
   body.innerHTML='<p class="j71guide">'+stamp(picked)+' から '+stamp(day)+' の末尾へ。'+list.length+'種目・'+xs.length+'組</p>'+
    list.map(g=>'<section><h3>'+esc(g.name)+'</h3>'+g.items.filter(r=>r.on).map(r=>
      '<div class="j71line"><span>'+r.no+'組目'+(r.k?' アップ':Array.isArray(r.old[2])?' 本番のみ':'')+'</span><b>'+
      (changed(r)?'<small>'+esc(phrase(r.old[0],r.old[1],g.u))+' → </small>':'')+esc(phrase(weight(r.w),count(r.x),g.u))+'</b></div>').join('')+'</section>').join('')+
    (xs.some(r=>Array.isArray(r.old[2]))?'<p>補助回数、ドロップの追加分、休憩後の追加分は含みません。必要な分はノートで追加してください。</p>':'')+
    (overlap.length?'<label class="j71warn"><input type="checkbox" id="j71ack"><span>'+overlap.map(g=>esc(g.name)+' '+g.existing+'組').join('、')+'は記入済みです。同じ種目に追加します。</span></label>':'');
   action('追加前の確認',btn('back','修正する')+btn('write','ノートに追加','j71go','id="j71write"'+(overlap.length?' disabled':'')),'トレ履歴への保存は別に確認できます。');
  }
  function done(){
   stage='saved';dirty=false;
   body.innerHTML='<section><h3>'+stamp(day)+' のノートに追加済み</h3><p>'+chosen().length+'組を追加しました。トレ履歴はまだ変わっていません。</p>'+btn('undo','今回の追加だけ取り消す')+'</section>';
   action('追加しました',btn('continue','記入を続ける')+btn('history','履歴への反映を確認','j71go'));
  }
  async function write(undo=false){
   if(busy||!stable()||(!undo&&(!preview||(q('ack')&&!q('ack').checked))))return;
   if(undo&&!confirm('今回まとめて追加した組だけを取り消しますか？'))return;
   busy=true;
   try{
    const before=undo?saved:original,after=undo?clone(original):preview;
    const guard=()=>{
     if(!stable()||!dlg.open||nt49?.pending()||ntPad.length||ntS)throw Error('入力と日付を確認してください。');
     if(!undo){
      if(!same(sourceRows,parts(picked,logs())))throw Error('参照した日の履歴が変わりました。開き直してください。');
      if(!same(pack(),after)||issue())throw Error('ノートが変わりました。開き直してください。');
     }
    };
    const list=await nt32Write('sort',day,before,after,backup,guard);
    if(!stable())return;
    ntList=list;ntP=clone(after);ntT=Date.now();ntAsk=false;ntSlow=false;ntAll();ntDraw();
    if(keys)$('n49Keys')?.click();
    if(undo){saved=null;dirty=true;draw();message('追加を取り消しました。必要な組だけ選び直せます。');ntSay('今回の追加を取り消しました。');return}
    saved=clone(ntP);done();ntSay('ノートに追加しました。履歴に反映する前に内容を確認してください。');
   }catch(e){message(e.message||'ノートに保存できませんでした。')}
   finally{busy=false}
  }
  body.oninput=e=>{
   const input=e.target,k=input.dataset.j71Val;if(!k||busy||stage!=='choose')return;
   const r=rows[+input.closest('[data-j71-row]').dataset.j71Row];
   r[k]=input.value;toggle([r],true);
  };
  body.onchange=e=>{
   const el=e.target;if(busy)return;
   if(el.id==='j71ack'){q('write').disabled=!el.checked;return}
   if(el.hasAttribute('data-j71-val')){
    const r=rows[+el.closest('[data-j71-row]').dataset.j71Row],k=el.dataset.j71Val;
    const value=k==='w'?weight(r.w):count(r.x);
    if(value!==null)r[k]=el.value=String(value);
   }
   if(stage!=='choose')return;
   if(el.id==='j71date')switchDate(+el.value);
   if(el.hasAttribute('data-j71-step'))groups[+el.closest('[data-j71-group]').dataset.j71Group].step=+el.value;
   if(el.hasAttribute('data-j71-toggle'))toggle([rows[+el.closest('[data-j71-row]').dataset.j71Row]],el.checked);
  };
  dlg.onclick=e=>{
   const hit=e.target.closest('[data-j71]');if(!hit||busy||hit.disabled)return;
   const k=hit.dataset.j71;
   if(k==='exit'){if(discard())exit();return}
   if(stage==='saved'){
    if(k==='undo')return write(true);
    if(k==='continue'||k==='history'){exit();if(k==='history')ntSave();else $('n49Pick')?.scrollIntoView({block:'center'})}
    return;
   }
   if(stage==='review'){
    if(k==='back'){draw();body.scrollTop=reviewY;return}
    if(k==='write')write();return;
   }
   if(k==='review')return review();
   if(k==='none')return toggle(chosen(),false);
   if(k==='older'||k==='newer')return switchDate(dates[dates.indexOf(picked)+(k==='older'?1:-1)]);
   const g=groups[+hit.closest('[data-j71-group]')?.dataset.j71Group];if(!g)return;
   if(k==='all')return toggle(g.items,g.items.some(r=>!r.on));
   if(k==='lighter'||k==='heavier')return addWeight(g,k==='lighter'?-1:1);
   const r=rows[+hit.closest('[data-j71-row]').dataset.j71Row];
   if(k==='same'){r.w=String(r.old[0]);r.x=String(r.old[1]);refresh(r,true);toggle([r],true);return}
   const v=count(r.x);if(!v||!count(v+(k==='minus'?-1:1)))return message('数量は1〜999の整数で入力してください。');
   r.x=String(v+(k==='minus'?-1:1));refresh(r,true);toggle([r],true);
  };
  dlg.oncancel=e=>{e.preventDefault();if(!busy&&discard())exit()};
  dlg.onclose=()=>{window.removeEventListener('hashchange',exit);dlg.remove()};
  window.addEventListener('hashchange',exit);
  if(warning){body.textContent=warning;dlg.querySelector('footer').hidden=true}
  else loadDate();
  dlg.showModal();
 }
 return Object.freeze({open});
})();
