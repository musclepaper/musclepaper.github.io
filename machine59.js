// Machine markings are personal reminders, separate from workout data.
const machine59=(()=>{
 const key='mp-machine59', cap=120;
 const types=[
  ['マシン','座面','背もたれ','開始位置','パッド'],
  ['ラック','フック','セーフティ','ベンチ位置','傾斜'],
  ['ケーブル','左の高さ','右の高さ','アタッチメント','立つ位置'],
  ['ベンチ','背面の角度','座面の角度','足の位置','目印'],
  ['その他','位置 A','位置 B','グリップ','目印']
 ];
 const glyphs=[
  'M10 6h6l3 15m-6-3h18v4H13zM23 22v11M14 34h17M33 6v12M29 6h8',
  'M8 34V6h24v28M5 34h7m16 0h7M9 16h22M6 13v6m28-6v6M8 26h9m6 0h9',
  'M7 35V5h26v30M13 6v23M27 6v23M10 26h6v6h-6zM24 22h6v6h-6z',
  'M5 24h11L30 7l3 3-15 18H5zM10 28v6m-5 0h10M26 19v15m-5 0h10',
  'M7 8h26v25H7zM12 14h15M12 20h7m-7 6h11'
 ];
 const icon=k=>'<svg viewBox="0 0 40 40" aria-hidden="true" width="42" height="42" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[k]+'"/></svg>';
 const text=(v,max)=>typeof v==='string'&&v.length<=max;
 const trim=v=>String(v||'').normalize('NFKC').trim();
 const norm=v=>trim(v).toLowerCase().replace(/\s+/g,'');
 const valid=r=>r&&Number.isInteger(r.t)&&r.t>=0&&r.t<types.length&&text(r.name,60)&&norm(r.name)&&text(r.place,28)&&text(r.unit,28)&&text(r.memo,120)&&Array.isArray(r.v)&&r.v.length===4&&r.v.every(x=>text(x,22))&&Number.isInteger(r.d)&&Math.abs(r.d)<100000&&typeof r.pin==='boolean';
 const parse=raw=>{
  if(raw===null)return [];
  try{const a=JSON.parse(raw);if(Array.isArray(a)&&a.length<=cap&&a.every(valid))return a}catch{}
  return null;
 };
 const read=()=>{try{return localStorage.getItem(key)}catch{return undefined}};
 const same=(a,b)=>['name','place','unit'].every(n=>norm(a[n])===norm(b[n]));
 const hint=r=>r.v.map((x,i)=>x?types[r.t][i+1]+' '+x:'').filter(Boolean).slice(0,2).join('　')||r.memo;
 const locationOf=r=>[r.place,r.unit].filter(Boolean).join(' ・ ')||types[r.t][0];
 const active=()=>{const d=draft();return d?.x?.[Array.isArray(at)?at[0]:0]?.n||''};
 const button=(act,title,extra='')=>'<button type="button" data-m59="'+act+'" '+extra+'>'+title+'</button>';
 function mount(){
  const bar=$('logBox')?.querySelector('.pair48');if(!bar||bar.querySelector('[data-machine59]'))return;
  const entry=document.createElement('button');
  entry.type='button';entry.dataset.machine59='';entry.onclick=open;
  entry.innerHTML='<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 5h4m4 0h10M1 15h10m4 0h4"/><circle cx="7" cy="5" r="2.5"/><circle cx="13" cy="15" r="2.5"/></svg>マシン設定';
  bar.after(entry);bar.classList.add('tools59');label();
 }
 function label(){
  const e=$('logBox')?.querySelector('[data-machine59]');if(!e)return;
  const name=active(),rows=(parse(read())||[]).filter(x=>norm(x.name)===norm(name));
  let sub=e.querySelector('small');if(!sub){sub=document.createElement('small');e.appendChild(sub)}
  const first=rows.find(x=>x.pin)||rows[0];
  sub.textContent=first?(rows.length>1?name+'　'+rows.length+'台':locationOf(first)+'　'+hint(first)):'座面・ラックの番号を残す';
 }
 function open(){
  if($('machine59')||location.hash!=='#log'||LT!=='log')return;
  const dlg=document.createElement('dialog');dlg.id='machine59';dlg.setAttribute('aria-labelledby','m59head');
  dlg.innerHTML='<header><h2 id="m59head"></h2>'+button('close','閉じる')+'</header><div id="m59body"></div><p id="m59msg" role="status"></p><footer></footer>';
  document.body.append(dlg);
  const body=$('m59body'),foot=dlg.querySelector('footer'),msg=s=>$('m59msg').textContent=s;
  const q=k=>$('m59'+k);
  const d=draft(),start=active(),todayNames=d?.x.map(e=>e.n).filter(Boolean)||[];
  const options=(array,v)=>array.map(([id,label])=>'<option value="'+esc(id)+'" '+(id===v?'selected':'')+'>'+esc(label)+'</option>').join('');
  let raw=read(),list=parse(raw),search='',place='',only=false,current=null,stage='',initial='',src=null,undo=null,done=new Set();
  const index=r=>list.indexOf(r);
  const last=(list||[]).filter(r=>norm(r.name)===norm(start));
  if(last.length)search=start;
  function render(mode,title,html,actions=''){
   stage=mode;msg('');q('head').textContent=title;body.innerHTML=html;foot.innerHTML=actions;body.scrollTop=0;
  }
  const primary=(a,s)=>button(a,s,'class="main59"');
  const fields=(r)=>r.v.map((x,i)=>[types[r.t][i+1],x]).filter(([,v])=>v);
  const describe=r=>fields(r).map(([n,v])=>n+' '+v).join('、')||r.memo;
  const titleOf=r=>esc(locationOf(r))+'　'+esc(r.name);
  const attrs=i=>'data-i="'+i+'"';
  function browse(){
   if(!list){render('error','マシン設定','<p>このブラウザの設定を読み込めません。既存の内容は上書きしません。</p>');return}
   if(!list.length && !undo){
    render('empty','マシン設定','<div class="m59hero">'+icon(0)+'<h3>座面、何番だった？</h3><p>自分が使った目盛りをジムや台ごとに残せます。種目名だけでも探せます。</p></div><p>ジム名は「いつもの」「出先」など自分用の呼び名で十分です。このブラウザにだけ保存します。</p>',primary('new','最初の1台を登録'));return;
   }
   const places=[...new Set(list.map(x=>x.place).filter(Boolean))];if(!places.includes(place))place='';
   render('list','マシン設定','<div class="m59row"><input id="m59query" type="search" placeholder="種目・台番号・メモを検索" aria-label="設定を検索" maxlength="60" value="'+esc(search)+'">'+button('clear','解除')+'</div>'+
    '<div class="m59row"><select id="m59place" aria-label="ジム">'+options([['','すべてのジム'],...places.map(x=>[x,x])],place)+'</select>'+(todayNames.length?button('today','練習中の種目','aria-pressed="'+only+'"'):'')+'</div><p id="m59number"></p><div id="m59cards"></div>',
    (undo?button('undo','1つ戻す'):'')+primary('new','＋ 設定を登録'));
   q('query').oninput=()=>{search=q('query').value;cards()};
   q('place').onchange=()=>{place=q('place').value;cards()};cards();
  }
  function cards(){
   const terms=trim(search).toLowerCase().split(/\s+/);
   const rows=list.filter(r=>(!only||todayNames.some(x=>norm(x)===norm(r.name)))&&(!place||r.place===place)&&terms.every(w=>norm([r.name,r.unit,r.place,r.memo,types[r.t][0],describe(r)].join(' ')).includes(w))).sort((a,b)=>Number(b.pin)-Number(a.pin));
   q('number').textContent=rows.length+' / '+list.length+'台　このブラウザに保存';
   q('cards').innerHTML=rows.map(r=>button('show','<span>'+icon(r.t)+'</span><span><small>'+(r.pin?'★ ':'')+esc(locationOf(r))+'</small><b>'+esc(r.name)+'</b><small>'+esc(hint(r))+'</small></span>›',attrs(index(r)))).join('')||'<p>該当する設定がありません。'+button('clear','すべて表示')+'</p>';
  }
  function show(r,retain=false){
   current=r;
   if(!retain)done=new Set();
   const items=fields(r);
   render('card','マシン設定','<div class="m59hero">'+icon(r.t)+'<small>'+esc(locationOf(r))+'</small><h3>'+esc(r.name)+'</h3><small>'+esc(dstr(r.d))+' に記録　'+esc(types[r.t][0])+'</small></div>'+
    (items.length?'<div class="m59row"><b id="m59done"></b>'+button('uncheck','確認をリセット')+'</div>'+items.map(([k,v],i)=>button('check','<span>'+k+'</span><strong>'+esc(v)+'</strong><i></i>',attrs(i))).join(''):'')+
    (r.memo?'<p class="m59memo">'+esc(r.memo)+'</p>':'')+
    '<small>自分のメモです。使う台と目盛りを実物で確認してください。チェックはこの画面だけです。</small>'+
    '<div class="m59row">'+button('pin',r.pin?'★ 固定を解除':'☆ 先頭に固定')+button('copy','別の台に複製')+'</div><details><summary>登録内容を整理</summary>'+button('remove','この1台を削除')+'</details>',
    button('list','一覧')+(undo?button('undo','1つ戻す'):'')+primary('edit','設定を編集'));
   check();
  }
  function check(){
   const all=body.querySelectorAll('[data-m59=check]');if(!all.length)return;
   q('done').textContent='確認　'+done.size+' / '+all.length;
   all.forEach((e,i)=>{const yes=done.has(i);e.setAttribute('aria-pressed',String(yes));e.querySelector('i').textContent=yes?'✓':'○'});
  }
  const input=(k,n,v,len,ph='',other='')=>'<label>'+n+'<input autocomplete="off" maxlength="'+len+'" id="m59'+k+'" value="'+esc(v)+'" placeholder="'+esc(ph)+'" '+other+'></label>';
  const data=()=>({name:q('name').value.trim(),place:q('gym').value.trim(),unit:q('unit').value.trim(),t:+q('kind').value,v:[0,1,2,3].map(i=>q('v'+i).value.trim()),memo:q('memo').value.trim(),pin:!!src?.pin});
  function edit(r,copy=false){
   if(!r&&list.length>=cap||copy&&list.length>=cap){msg('登録は120台までです。使わない台を整理できます。');return}
   src=copy?null:r;
   const names=[...new Set([...todayNames,...logs().filter(x=>x.k==='g').slice(-10).reverse().flatMap(x=>x.x.map(e=>e[0])),...list.map(x=>x.name),'チェストプレス','ラットプルダウン','ベンチプレス','スクワット','レッグプレス','ケーブルフライ'].filter(x=>text(x,60)&&x.trim()))];
   const obj=r||{name:start,place,unit:'',memo:'',v:['','','',''],t:/ベンチプレス|スクワット/.test(start)?1:0};
   const gyms=[...new Set(list.map(x=>x.place).filter(Boolean))];
   render('edit',copy?'別の台に複製':src?'設定を編集':'設定を登録',
    input('name','種目名',obj.name,60,'例　チェストプレス','list="m59names"')+'<datalist id="m59names">'+options(names.map(n=>[n,n]),'')+'</datalist>'+
    '<div class="m59row">'+input('gym','ジムの呼び名',obj.place,28,'例　いつもの','list="m59gyms"')+input('unit','台番号・目印',copy?'':obj.unit,28,'例　窓側 2号')+'</div><datalist id="m59gyms">'+options(gyms.map(n=>[n,n]),'')+'</datalist>'+
    '<label>器具の種類<select id="m59kind">'+options(types.map((s,i)=>[i,s[0]]),obj.t)+'</select></label><div id="m59values"></div>'+
    '<div id="m59delta" hidden></div><label>メモ<textarea id="m59memo" rows="2" maxlength="120" placeholder="グリップや目盛りの見方など">'+esc(obj.memo)+'</textarea></label><small>表示どおりの番号や角度を記入。設定とメモはこのブラウザのみで、通常の履歴には含みません。</small>',
    button('cancel','戻る')+primary('save','この台を保存'));
   const cache={},draw=()=>{const k=+q('kind').value;q('values').innerHTML=types[k].slice(1).map((n,i)=>input('v'+i,n,cache[k]?.[i]||'',22,'未設定')).join('')};
   let t=obj.t;cache[t]=obj.v;draw();
   q('kind').onchange=()=>{cache[t]=data().v;t=+q('kind').value;draw();msg('選んだ種類の欄だけを保存します。');delta()};
   initial=JSON.stringify(data());body.oninput=()=>{if(stage==='edit'&&src)delta()};
  }
  function write(next){
   if(read()!==raw){msg('別の画面で設定が変わりました。上書きせず閉じて、開き直してください。');return false}
   try{const s=JSON.stringify(next);localStorage.setItem(key,s);undo=list;list=next;raw=s;label();return true}
   catch{msg('保存できませんでした。空き容量やブラウザの設定を確認してください。');return false}
  }
  function delta(){
   const area=q('delta');if(!area||!src)return;
   const val=data();
   const changed=val.t===src.t?src.v.map((x,i)=>x===val.v[i]?'':types[val.t][i+1]+' '+(x||'未設定')+' → '+(val.v[i]||'未設定')).filter(Boolean):[types[src.t][0]+' → '+types[val.t][0]];
   area.hidden=!changed.length;area.textContent='変更点　'+changed.join('　');
  }
  function save(){
   const r={...data(),d:today()};
   if(!norm(r.name)){msg('種目名を入れてください。');q('name').focus();return}
   if(!valid(r)||!r.v.some(Boolean)&&!r.memo){msg('目盛りかメモを1つ以上入れてください。');return}
   if(list.some(x=>x!==src&&same(x,r))){msg('同じ種目・ジム・台が登録済みです。台番号などで区別してください。');return}
   if(src&&src.t!==r.t&&src.v.some(Boolean)&&!confirm('以前の種類の目盛りを、表示中の内容に置き換えますか？'))return;
   if(write([r,...list.filter(x=>x!==src)])){show(r);msg('このブラウザに保存しました。')}
  }
  const ok=()=>stage!=='edit'||initial===JSON.stringify(data())||confirm('入力中の変更を破棄しますか？');
  const leave=()=>{window.removeEventListener('hashchange',leave);dlg.close();dlg.remove()};
  dlg.oncancel=e=>{e.preventDefault();if(ok())leave()};
  dlg.onclick=e=>{
   const b=e.target.closest('[data-m59]');if(!b||!dlg.contains(b))return;
   const i=+b.dataset.i;
   switch(b.dataset.m59){
    case 'close':if(ok())leave();break;
    case 'new':current=null;edit(null);break;
    case 'edit':edit(current);break;
    case 'copy':edit(current,true);break;
    case 'show':show(list[i]);break;
    case 'cancel':if(ok())current?show(current,true):browse();break;
    case 'save':save();break;
    case 'list':browse();break;
    case 'clear':search='';place='';only=false;browse();break;
    case 'today':only=!only;search='';browse();break;
    case 'check':if(done.has(i))done.delete(i);else done.add(i);check();break;
    case 'uncheck':done.clear();check();break;
    case 'pin':{const r={...current,pin:!current.pin};if(write(list.map(x=>x===current?r:x)))show(r,true);break}
    case 'remove':if(confirm('「'+current.name+'」のこの1台を削除しますか？')&&write(list.filter(x=>x!==current))){search='';browse();msg('削除しました。閉じる前なら取り消せます。')};break;
    case 'undo':if(undo&&write(undo)){undo=null;search='';only=false;place='';browse();msg('直前の変更を取り消しました。')}break;
   }
  };
  window.addEventListener('hashchange',leave);
  if(last.length===1)show(last[0]);else browse();
  dlg.showModal();
 }
 return {mount,open};
})();
