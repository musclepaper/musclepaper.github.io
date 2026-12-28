// 手書きノートの種目選び。ログの名前をキーにしたまま別名で探せるようにする。
// 追加分は記録用。別種目の図や動きは割り当てない。
window.choose66=(()=>{
 const variants=[
  ['ラットフレクサーマシン（ワイド）','mc','bl','ラットフレクサーワイド ワイドラットフレクサー'],
  ['ラットフレクサーマシン（ナロー）','mc','bl','ラットフレクサーナロー ナローラットフレクサー'],
  ['ラットフレクサーマシン（逆手ナロー）','mc','bl','ラットフレクサー逆手ナロー ラットフレクサーナロー逆手 ラットフレクサーマシンナロー逆手 逆手ナローラットフレクサー'],
  ['ラットプルダウン（ワイドグリップ）','mc','bl','ワイドラットプルダウン ラットプルワイド ワイドグリップラットプルダウン'],
  ['ラットプルダウン（逆手ナロー）','mc','bl','逆手ナローラットプルダウン ラットプルナロー逆手 ラットプルダウンナロー逆手 ラットプル逆手ナロー'],
  ['ラットプルダウン（逆手）','mc','bl','逆手ラットプルダウン ラットプル逆手 リバースグリップラットプルダウン'],
  ['ラットプルダウン（Vグリップ）','mc','bl','ラットプルVグリップ Vグリップラットプルダウン ラットプルVバー Vバーラットプルダウン ラットプルダウンVバー'],
  ['ラットプルダウン（パラレルグリップ）','mc','bl','ラットプルパラレル パラレルラットプルダウン ラットプルダウンニュートラルグリップ'],
  ['ラットプルダウン（MAGグリップ）','mc','bl','マググリップラットプルダウン ラットプルマググリップ ラットプルダウンマググリップ'],
  ['ラットプルダウン（ロープ）','cb','bl','ロープラットプルダウン ラットプルロープ'],
  ['ワンハンドラットプルダウン','cb','bl','片手ラットプルダウン ラットプルダウン片手 ラットプル片手'],
  ['ローローマシン','mc','bm','ローロウマシン ローロー ローロウ ローローイング ローローイングマシン ローロウイングマシン マシンローロー'],
  ['ハイローマシン','mc','bm','ハイロウマシン ハイロー ハイロウ ハイローイング ハイローイングマシン マシンハイロー'],
  ['シーテッドロウ（Vグリップ）','cb','bm','ケーブルロウVグリップ シーテッドローVグリップ ケーブルローVグリップ シーテッドローイングVグリップ'],
  ['シーテッドロウ（ワイド）','cb','bm','ケーブルロウワイド シーテッドローワイド ケーブルローワイド シーテッドローイングワイド'],
  ['シーテッドロウ（逆手）','cb','bm','ケーブルロウ逆手 シーテッドロー逆手 ケーブルロー逆手 シーテッドローイング逆手'],
  ['片手ケーブルロウ','cb','bm','ワンハンドケーブルロウ ワンハンドケーブルロー 片手ケーブルロー 片手ケーブルローイング'],
  ['ベントオーバーロウ（逆手）','bb','bm','逆手ベントオーバーロウ ベントオーバーロー逆手 ベントオーバーローイング逆手'],
  ['ケーブルプルオーバー','cb','bl','ケーブルプルオーバ ケーブルプルオーヴァー']
 ];
 const alternate=[
  ['ラックプル','ハーフデッドリフト ハーフデッド ハーフデットリフト ハーフデット ハーフデッドリフ ハーフデットリフ ハーフデドリフト ハーフデッドリフトラックプル トップサイドデッドリフト ラックデッドリフト'],
  ['ナローグリップのラットプルダウン','ラットプルダウンナロー ラットプルナロー ラットプルダウンナローグリップ ナローラットプルダウン ナローグリップラットプルダウン'],
  ['シーテッドロウ','シーテッドロー シーテッドローイング ケーブルローイング ケーブルロー ロープーリー'],
  ['ロウマシン','ローマシン シーテッドローイングマシン シーテッドローマシン マシンローイング マシンロウ ローイングマシン筋トレ'],
  ['ワンハンドロウ','ワンハンドロー ワンハンドローイング ダンベルロー ダンベルローイング'],
  ['ベントオーバーロウ','ベントオーバーロー ベントオーバーローイング バーベルローイング バーベルロウ'],
  ['Tバーロウ','Tバーロー Tバーローイング'],
  ['チェストサポートロウ','チェストサポートロー チェストサポートローイング']
 ];
 const norm=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g,s=>String.fromCharCode(s.charCodeAt(0)+96))
   .replace(/[\s・／/_（()）【】「」:.,\-]+/g,'').replace(/ラットフレックサー?|ラットフレクサ(?!ー)|ラットフレックス/g,'ラットフレクサー')
   .replace(/アンダーグリップ|リバースグリップ/g,'逆手').replace(/magグリップ/g,'マググリップ').replace(/ブイグリップ|ヴィーグリップ/g,'vグリップ');
 const byKey=new Map(),list=new Map(),newMoves=new Map(),names=[];
 function register(n,alias){
  if(!list.has(n))list.set(n,new Set());
  [n,...String(alias||'').split(/[・ ]/)].filter(Boolean).forEach(a=>{
   const k=norm(a);if(!k)return;
   list.get(n).add(k);
   if(k===norm(n)||!byKey.has(k))byKey.set(k,n);
  });
 }
 for(const e of LIB)register(e.n,e.sub);
 for(const [a,n] of Object.entries(SAME))if(LIB_OF.has(n))register(n,a);
 for(const [n,a] of alternate)register(n,a);
 for(const [n,q,group,a] of variants){
  if(LIB_OF.has(n))continue;
  names.push(n);newMoves.set(n,{q,group});register(n,a);
 }
 const key=n=>byKey.get(norm(n))||n;
 const part=n=>newMoves.has(key(n))||LIB_OF.get(key(n))?.p[0]==='back';
 const badge=n=>newMoves.has(n)?'背中・'+GEAR[newMoves.get(n).q]+'（記録用）':'';
 const extra=(p,q,sub)=>{
  if(p!=='back')return [];
  const mine=ownMoves();
  return names.filter(n=>{
   const e=newMoves.get(n);
   if(mine[n]?.[3]&&(!q&&!sub||mine[n][3]!==p))return false;
   return (!q||q===e.q)&&(!sub||sub===e.group);
  });
 };
 const label=n=>n==='ラックプル'?'ハーフデッドリフト（ラックプル）':n;
 const family=n=>/フレクサー/.test(n)?'flex':/ラットプル/.test(n)?'lat':/ロウ|ロー(?:マシン|イング)|^ローロー/.test(n)?'row':'other';
 function groups(n){
  const e=LIB_OF.get(n);
  if(e)return e.p;
  const own=ownMoves()[n]?.[3];
  if(own)return [own];
  const id=key(n);
  return LIB_OF.get(id)?.p||(newMoves.has(id)?['back']:[partOf(n)]);
 }
 // 索引だけに別表記を足す。名前・回数単位・過去の記録は書き換えない。
 function row(n){
  const id=key(n),p=groups(n),f=family(id),meta=LIB_OF.get(id)||newMoves.get(id);
  const words=[...(list.get(id)||[]),norm(n),...p.map(partName),GEAR[meta?.q]];
  if(f==='row')words.push('ローイング','ロウイング');
  if(f==='flex')words.push('ラットフレックス','ラットフレクサー');
  if(f==='flex'||f==='lat'||(f==='row'&&meta?.q==='cb')){
   if(/グリップ|ロープ|逆手|ナロー|ワイド/.test(id))words.push('グリップ');
   if(f==='lat'&&id!=='ラットプルダウン')words.push('アタッチメント','ラットプルアタッチメント','ラットプルダウンアタッチメント','ラットプルグリップ','ラットプルダウングリップ');
   if(f==='row'&&newMoves.has(id))words.push('アタッチメント');
  }
  if(/逆手/.test(id))words.push('アンダー','リバース');
  if(/Vグリップ/.test(id))words.push('Vバー','Vハンドル');
  if(/プルダウン/.test(id))words.push('プルダウン');
  const aliases=[...new Set(words.filter(Boolean).map(norm))];
  return {n,id,p,f,aliases};
 }
 function match(rows,q){
  const terms=q.normalize('NFKC').trim().split(/[\s、・,/()]+/).map(norm).filter(Boolean),whole=norm(q);
  if(!terms.length)return rows;
  const ranked=[];
  for(const r of rows){
   const exact=r.aliases.includes(whole);
   if(!exact&&!terms.every(t=>r.aliases.some(a=>a.includes(t))))continue;
   const score=norm(r.n)===whole?0:exact?1:r.aliases.some(a=>a.startsWith(whole))?2:3;
   ranked.push({r,score});
  }
  return ranked.sort((a,b)=>a.score-b.score).map(x=>x.r);
 }
 const search=(catalog,q)=>match([...new Set(catalog)].map(row),q).map(r=>r.n);
 const goodName=n=>n&&n.length<=60&&norm(n)&&!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069<>]/.test(n)&&!n.startsWith('=')&&!Object.hasOwn(Object.prototype,n)&&!Object.hasOwn(NTSHORT,n);
 function open(current,select,wide=false){
  if(!ntP||location.hash!=='#note'||$('n49Dialog'))return;
  const day=ntD,page=ntP,here=new Map(),past=new Map(),profile=ownMoves();
  for(const g of nt31Group()){
   const all=here.get(g.name)||[];
   here.delete(g.name);
   here.set(g.name,[...all,...g.sets]);
  }
  for(const l of logs()){
   if(l.k!=='g'||l.d>Math.min(day,today()))continue;
   for(const [n,sets] of l.x){
    if(!n||!sets?.length)continue;
    if(!past.has(n))past.set(n,{d:-Infinity,days:new Set()});
    const x=past.get(n);
    x.days.add(l.d);
    if(l.d>=x.d){x.d=l.d;x.last=sets.at(-1)}
   }
  }
  const recent=[...past.keys()].reverse().sort((a,b)=>past.get(b).d-past.get(a).d);
  const hereNames=[...here.keys()].reverse();
  const established=[...new Set([...hereNames,...recent,...Object.keys(profile)])];
  const seen=new Set(established.map(key));
  const catalog=established.slice();
  for(const n of ['ベンチプレス','ダンベルプレス','スクワット','ラットプルダウン','デッドリフト','サイドレイズ','ダンベルショルダープレス','アームカール','レッグプレス','リアレイズ',...LIB.map(e=>e.n),...names]){
   if(seen.has(key(n)))continue;
   catalog.push(n);seen.add(key(n));
  }
  const all=catalog.map(row),byName=new Map(all.map(r=>[r.n,r]));
  const byDay=recent.map(n=>byName.get(n));
  const often=byDay.slice().sort((a,b)=>past.get(b.n).days.size-past.get(a.n).days.size);
  const parts=VPARTS().filter(([p])=>p!=='used');
  const title=k=>k==='abs'?'腹':k==='whole'?'全身':partName(k);
  const dlg=document.createElement('dialog');
  dlg.id='n49Dialog';dlg.className='choose66';dlg.setAttribute('aria-label','種目を選ぶ');
  const b=(k,v,l)=>'<button type="button" data-c66'+k+'="'+esc(v)+'">'+esc(l)+'</button>';
  const filter=(p,l)=>b('part',p,l);
  let tab='all',sub='',busy=false,base;
  try{base=localStorage.getItem(SK)}catch{}
  dlg.innerHTML=`<header><b>種目を選ぶ</b><button type="button" id="n49Close">閉じる</button></header>
   <section class="c66browse">
    <input type="search" id="n49Query" placeholder="種目・別名を検索　例 ラットプル V" aria-label="種目を検索" autocomplete="off" enterkeyhint="search">
    <div id="c66Tabs" role="group" aria-label="記録から選ぶ">${filter('all','すべて')}${filter('recent','直近')}${filter('often','よく使う')}${filter('here','今回')}</div>
    <div id="c66Parts" role="group" aria-label="部位から選ぶ">${parts.map(([k])=>filter(k,title(k))).join('')}</div>
    <div id="c66Back" role="group" aria-label="背中の種目で絞り込む" hidden>${[['flex','フレクサー'],['lat','ラットプル'],['row','ロウ系'],['other','ほか']].map(([k,l])=>b('sub',k,l)).join('')}</div>
    <div id="c66Meta"><small role="status" id="c66Total"></small><button type="button" id="c66Clear">リセット</button></div>
   </section>
   <div id="n49List" aria-label="種目の候補"></div>
   <button type="button" id="c66Add">＋ 自分の種目を登録</button>
   <section id="c66Custom" hidden>
    <button type="button" id="c66Return">‹ 一覧に戻る</button>
    <h3>自分の種目を登録</h3>
    <label>種目名<input type="text" id="c66Name" placeholder="例　片手マシンロウ" autocomplete="off" maxlength="60"></label>
    <label>部位<select id="c66Group"><option value="">部位を選ぶ</option>${parts.filter(([p])=>p!=='cardio').map(([p])=>'<option value="'+p+'">'+esc(partName(p))+'</option>').join('')}</select></label>
    <p>「kg × 回」で記録する種目です。自重は 0kg。登録先はこの端末の種目一覧です。セットや履歴はまだ追加しません。</p>
    <div id="c66Dup"></div><button type="button" id="c66Save">登録して選ぶ</button>
   </section>
   <div id="c66Warn" role="alert" hidden></div>`;
  document.body.append(dlg);
  const q=k=>dlg.querySelector('#'+k),box=q('n49List'),field=q('n49Query'),custom=q('c66Custom');
  function warn(t=''){q('c66Warn').textContent=t;q('c66Warn').hidden=!t}
  function cell({n,id,p}){
   const sets=here.get(n),x=past.get(n),unit=unitOf(n);
   const latest=sets?.at(-1);
   let detail=p[0]?title(p[0])+' ・ '+unit:unit;
   if(n==='ラックプル')detail='記録名　ラックプル ・ 回';
   if(n==='ローイングマシン')detail='有酸素 ・ 分';
   const line=latest&&tab!=='recent'&&tab!=='often'?'今回 '+sets.length+'セット　'+nt37Pair([latest.w,latest.x],unit):
    x?dstr(x.d).split('（')[0]+'　'+nt37Pair(x.last,unit):'';
   const tag=n===current?'選択中':tab==='often'&&x?x.days.size+'日':profile[n]?.[3]?'登録済み':'';
   return `<button type="button" data-n49pick="${esc(n)}"${n===current?' aria-current="true"':''}><span><b>${esc(label(n))}</b>
    <small>${esc(detail)}${line?'　'+esc(line):''}</small></span><span class="c66Mark">${tag?'<em>'+esc(tag)+'</em>':''} ›</span></button>`;
  }
  function draw(){
   warn();
   const query=field.value.trim();
   let rows=tab==='recent'?byDay:tab==='often'?often:tab==='here'?hereNames.map(n=>byName.get(n)):tab==='all'?all:all.filter(r=>r.p.includes(tab));
   if(tab==='back'&&sub)rows=rows.filter(r=>r.f===sub);
   rows=match(rows,query);
   for(const el of dlg.querySelectorAll('[data-c66part]'))el.setAttribute('aria-pressed',String(el.dataset.c66part===tab));
   for(const el of dlg.querySelectorAll('[data-c66sub]'))el.setAttribute('aria-pressed',String(el.dataset.c66sub===sub));
   q('c66Back').hidden=tab!=='back';
   const desc=tab==='recent'?'新しい順':tab==='often'?'実施日数順':tab==='here'?'今回のノート':tab==='all'?'すべて':title(tab);
   q('c66Total').textContent=desc+'　'+rows.length+'種目';
   q('c66Clear').hidden=!query&&tab==='all';
   const elsewhere=tab!=='all'&&query&&match(all,query).length;
   box.innerHTML=rows.map(cell).join('')||'<p class="c66Empty">'+(query?'この条件に合う種目はありません。':tab==='here'?'ノートで種目を選ぶと、ここから戻れます。':'トレ履歴に反映した種目がここに並びます。')+'</p>'+(tab!=='all'?filter('all',elsewhere?'全部位から検索':'すべての種目を見る'):'');
   box.scrollTop=0;
  }
  function toggle(form){
   warn();
   custom.hidden=!form;
   for(const e of [dlg.querySelector('.c66browse'),box,q('c66Add')])e.hidden=form;
   if(form){
    q('c66Name').value=field.value.trim().slice(0,60);
    q('c66Group').value=parts.some(([p])=>p===tab&&p!=='cardio')?tab:'';
    check();
   }else draw();
  }
  function check(){
   warn();
   const n=q('c66Name').value.trim(),p=q('c66Group').value;
   const isShort=Object.hasOwn(NTSHORT,n)&&!NTSHORT[n].startsWith('=');
   const target=key(isShort?NTSHORT[n]:n);
   const duplicate=norm(n)&&all.find(r=>norm(n)===norm(r.n)||norm(target)===norm(r.id));
   q('c66Dup').innerHTML=duplicate?'<small>同じ名前・別名で登録済みです。</small>'+b('use',duplicate.n,label(duplicate.n)+' を選ぶ'):
    n&&!goodName(n)?'<small>記号や予約語を避け、別の名前にしてください。</small>':'';
   q('c66Save').disabled=!!duplicate||!goodName(n)||!p;
   return {n,p};
  }
  function saveNew(n,p){
   try{
    if(base===undefined)throw Error();
    if(localStorage.getItem(SK)!==base){warn('ほかの画面で種目が変更されました。閉じて選び直してください。');return false}
    const raw=base===null?{}:JSON.parse(base);
    if(!raw||typeof raw!=='object'||Array.isArray(raw)||('p' in raw&&(!raw.p||typeof raw.p!=='object'||Array.isArray(raw.p))))throw Error();
    if(Object.keys(raw.p||{}).length>=200){warn('種目設定の上限（200件）です。既存の種目を選んでください。');return false}
    const next={...raw,p:{...raw.p,[n]:[3,12,2,p]}};
    if(Object.hasOwn(raw.p||{},n)||cleanSets(next).p[n]?.[3]!==p||!keep(SK,next))throw Error();
    OWN=null;
    return true;
   }catch{warn('端末に登録できませんでした。元の記録と空き容量をご確認ください。');return false}
  }
  function choose(n,save){
   if(busy||!dlg.open)return;
   if(location.hash!=='#note'||!ntP||ntD!==day||ntP!==page){warn('ノートが変わりました。閉じて選び直してください。');return}
   if(!wide&&n!==current&&ntMany()>=NTMAX){
    const i=ntMany()-1,l=ntRow[i];
    if(!(l?.n&&!l.s.length&&!ntOf(i).length)){warn('ノートがいっぱいです。空き行を作ってください。');return}
   }
   busy=true;
   try{if(select(n,save))dlg.close()}finally{busy=false}
  }
  field.oninput=draw;
  q('c66Name').oninput=q('c66Group').onchange=check;
  dlg.onclick=e=>{
   const el=e.target.closest('button');if(!el)return;
   const d=el.dataset;
   if(el.id==='n49Close')dlg.close();
   else if(el.id==='c66Clear'){tab='all';sub='';field.value='';draw()}
   else if(el.id==='c66Add')toggle(true);
   else if(el.id==='c66Return')toggle(false);
   else if(el.id==='c66Save'){
    const {n,p}=check();
    if(!el.disabled)choose(n,()=>saveNew(n,p));
   }
   else if(d.c66part){tab=tab===d.c66part?'all':d.c66part;sub='';draw()}
   else if(d.c66sub){sub=sub===d.c66sub?'':d.c66sub;draw()}
   else if(d.n49pick||d.c66use)choose(d.n49pick||d.c66use);
  };
  const leave=()=>dlg.close();
  window.addEventListener('hashchange',leave);
  dlg.onclose=()=>{window.removeEventListener('hashchange',leave);dlg.remove()};
  dlg.oncancel=e=>{if(!custom.hidden){e.preventDefault();toggle(false)}};
  draw();dlg.showModal();
 }
 return Object.freeze({open,search,label,part,badge,extra,names:Object.freeze(names)});
})();
