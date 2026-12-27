// 利用者が選んだ道具だけの、競技別のホーム。記録・会員判定は既存の画面を通す。
const home47=(()=>{
 const key='mp-home-47',sports=['gym','swim','hyrox'];
 const entries=[
  ['記録・予定',[
   ['#note','手書きノート','note','筆跡 前回 照合'],['quick44','まとめて入力','note','メモ 食事 セット まとめ入力'],
   ['day32','今日の記録','book','履歴 カレンダー'],['agenda45','練習予定表','book','計画 週間'],['archive37','履歴を探す','book','日付'],
   ['#visit','ジム・プール','map','検索 近く 施設 探す 訪問手帳'],['effort','きつさ記録','note','練習時間'],['rest','睡眠と調子','timer','回復 休養']]],
  ['筋トレ',[
   ['#log','筋トレ記録','note','プレート 休憩 セット'],['guide','メニュー相談','lab','筋トレ 作成'],['#moves','種目ずかん','book','やり方 マシン'],
   ['#calc-rm','1RM計算','graph','最大 重量 計算ツール'],['#myset','マイセット','book','トレーニング'],['lift','次の重量','graph','筋トレ'],
   ['motion','フォーム動画','film','分析 比較 動作 追跡'],['load','部位別の負荷','graph','筋トレ']]],
  ['水泳',[
   ['#swimtoday','泳ぎを記録','note','距離'],['#swimtime','持ちタイム','timer','自己ベスト'],['pool','練習ペース','timer','泳ぐ 泳者'],
   ['#swimmake','自作メニュー','note','練習 組む 作る コーチ'],['#swimteam','名簿・反復計時','group','選手 レポート 出欠 コーチ'],
   ['#swimlab','チーム計時','timer','コース 同時 スタート コーチ'],['c35-launch-pulse','水泳の合図','timer','音 テンポ'],
   ['c35-launch-random','ランダム合図','timer','出発 スタート'],['splits','ラップ比較','graph','タイム'],['start','水泳の陸トレ','book','スタート 飛び込み']]],
  ['HYROX',[
   ['#hytime','HYROX計時','timer','ペア 交代 はかる'],['#hyst','8種目のやり方','book','動作 説明'],['first','競技の流れ','book','初めて'],
   ['race','ラン分析','graph','走り 走力'],['target','目標ペース','timer','タイム'],['split','区間比較','graph','タイム']]],
  ['食事・大会',[
   ['#food','食事記録','note','栄養 食べた'],['#label','栄養表示','book','ラベル 取り分け'],['#body','体の記録','graph','測定 体重'],
   ['composition','体組成の記録','graph','インボディ InBody'],['stage','ボディメイク大会','map','日程 ボディビル フィジーク'],['c35-launch-pose','ポージング','group','音声 掛け声'],
   ['c35-launch-judge','抜き打ち審査','group','ポーズ 音声']]],
  ['研究・共有',[
   ['#ask','もちマッチョ','lab','相談 モチマッチョ'],['bench46','自分の記録で比較','graph','前後'],['shelf42','研究の本棚','book','論文 読む'],['learn38','研究を比べる','lab','論文'],
   ['rhythm43','生活と練習','graph','睡眠 食事'],['story','ストーリー','film','画像 動画'],['clip','マイハイライト','film','動画 3場面 ストーリー'],['digest','練習まとめ','film','週間 ストーリー']]]
 ];
 const items=new Map(entries.flatMap(([g,x])=>x.map(([id,t,i,w])=>[id,{t,i,g,w}])));
 const choices={
  gym:[['ジムで記録','#log','#note','motion','day32','clip'],['ノート中心','#note','#moves','archive37','bench46','quick44'],['筋トレを始める','guide','#visit','#moves','#log','#ask']],
  swim:[['泳ぐ日','#swimtoday','pool','#swimtime','splits','day32'],['コーチの日','#swimteam','#swimlab','c35-launch-pulse','c35-launch-random','splits'],['泳ぎを見直す','motion','pool','splits','start','bench46']],
  hyrox:[['計って振り返る','#hytime','race','target','split','clip'],['初めての練習','first','#hyst','target','#hytime','#visit'],['記録を比べる','bench46','archive37','target','race','agenda45']]
 };
 const shared=[['体づくり','#food','rest','agenda45','effort','rhythm43'],['研究を試す','shelf42','learn38','bench46','agenda45','day32'],['記録を残す','clip','story','digest','archive37','day32'],['大会に向けて','stage','composition','c35-launch-pose','c35-launch-judge','#food']];
 const make=([name,...tiles])=>({name,tiles,style:'hero'});
 const initial=k=>({slot:0,enabled:false,pages:choices[k].slice(0,2).map(make)});
 const valid=p=>p&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=16&&Array.isArray(p.tiles)&&p.tiles.length>=1&&p.tiles.length<=6&&new Set(p.tiles).size===p.tiles.length&&p.tiles.every(id=>items.has(id))&&['hero','even','list'].includes(p.style);
 const good=x=>x&&typeof x.enabled==='boolean'&&[0,1].includes(x.slot)&&Array.isArray(x.pages)&&x.pages.length===2&&x.pages.every(valid);
 function read(){
  try{
   const raw=localStorage.getItem(key),obj=raw===null?{}:JSON.parse(raw);
   if(!obj||Array.isArray(obj)||typeof obj!=='object'||Object.keys(obj).some(k=>!sports.includes(k)||!good(obj[k])))return null;
   return {obj,raw};
  }catch{return null}
 }
 const save=(base,obj)=>{
  try{
   if(!base||base.raw!==localStorage.getItem(key))return '別の画面で配置が変わりました。閉じてから開き直してください。';
   if(!Object.values(obj).every(good))return '配置を確認してください。';
   const value=JSON.stringify(obj);
   localStorage.setItem(key,value);
   if(localStorage.getItem(key)===value)return '';
  }catch{}
  return '配置を保存できません。ブラウザの保存設定と空き容量を確認してください。';
 };
 const name=id=>items.get(id).t;
 const flag=id=>path39.member(id)?'<small>会員</small>':'';
 const label=id=>desk29.ico(items.get(id).i)+'<span>'+esc(name(id))+flag(id)+'</span>';
 const link=id=>{
  const special=id==='clip'?'data-reel46="1"':id==='digest'?'data-digest43="1"':'';
  return id.startsWith('#')?`<a href="${id}">${label(id)}</a>`:`<button type="button" data-tools="${special?'story':id}" ${special}>${label(id)}</button>`;
 };
 const tabs=(p,attr)=>`<div class="h47tabs" role="group" aria-label="表示する配置">${p.pages.map((a,i)=>`<button type="button" ${attr}="${i}" aria-pressed="${i===p.slot}">${esc(a.name)}</button>`).join('')}</div>`;
 function card(k,p){
  const page=p.pages[p.slot];
  return `<section class="h47" data-k47="${k}" data-entry47="${esc(JSON.stringify(p))}" aria-label="マイホーム">
   <div class="h47head"><b>${dstr(today())}　${desk29.titles[k]}</b><button type="button" data-tools="home47">配置を編集</button></div>
   ${tabs(p,'data-switch47')}
   <div class="h47grid h47${page.style}">${page.tiles.map(link).join('')}</div>
   <div class="h47msg" role="status"></div></section>`;
 }
 function wrap(k,original,priority){
  const p=read()?.obj[k];if(!p?.enabled)return original;
  const c=card(k,p);
  if(priority)return original+c;
  return c+'<details class="h47orig"><summary>いつものホームも見る</summary>'+original+'</details>';
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-switch47]');if(!b||b.getAttribute('aria-pressed')==='true')return;
  const root=b.closest('.h47'),k=root.dataset.k47,base=read(),p=base?.obj[k],slot=+b.dataset.switch47;
  if(!p?.enabled||root.dataset.entry47!==JSON.stringify(p)){
   root.querySelector('.h47msg').textContent='他の画面で配置が変わりました。ホームを開き直してください。';return
  }
  p.slot=slot;const err=save(base,base.obj);
  if(err){root.querySelector('.h47msg').textContent=err;return}
  root.outerHTML=card(k,p);
  document.querySelector('.h47 [data-switch47="'+slot+'"]')?.focus({preventScroll:true});
 });
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
 const btn=(k,t,v='',on=null,off=false)=>`<button type="button" data-h47="${k}" data-v="${esc(String(v))}" ${on===null?'':'aria-pressed="'+on+'"'} ${off?'disabled':''}>${t}</button>`;
 function open(body){
  const base=read();
  if(!base){body.innerHTML='<h2>マイホーム</h2><p>保存した配置を読み取れません。上書きせず、通常のホームを表示します。</p>';return}
  const draft=Object.fromEntries(sports.map(k=>[k,base.obj[k]?JSON.parse(JSON.stringify(base.obj[k])):initial(k)]));
  const history=[],touched=new Set();
  const firstLayout=()=>!active().enabled&&!base.obj[k]&&!touched.has(k)&&JSON.stringify(active())===JSON.stringify(initial(k));
  let k=desk29.current(),target=-1,change=-1,filter='',term='',closed=false;
  if(!sports.includes(k))k='gym';
  const active=()=>draft[k],page=()=>active().pages[active().slot];
  const el=id=>body.querySelector('#'+id);
  function capture(){
   const last=JSON.stringify(draft);
   if(history.at(-1)?.value!==last)history.push({k,value:last,touched:[...touched]});
   if(history.length>30)history.shift();
  }
  function message(t){el('status47').textContent=t}
  function paint(html){
   body.innerHTML=`<section id="home47" data-sport="${k}">${html}<div id="status47" role="status"></div></section>`;
   $('stDialog').scrollTop=0;
  }
  function picker(){

   paint(`<div class="h47head"><h2>${target===-1?'道具を追加':'道具を変更'}</h2>${btn('cancel','戻る')}</div>
    <input type="search" id="filter47" placeholder="例　タイム、メモ、ジム" aria-label="道具を検索" value="${esc(term)}" maxlength="60">
    <div class="h47tags">${['',...entries.map(([g])=>g)].map(g=>btn('filter',g||'すべて',g,filter===g)).join('')}</div>
    <div id="hits47"></div>`);
   el('filter47').oninput=e=>{term=e.target.value;hits()};
   hits();
  }
  function hits(){
   const a=page().tiles,words=norm(term.trim()).split(/\s+/);
   const list=[...items].filter(([id,y])=>(!filter||filter===y.g)&&words.every(w=>norm(y.g+' '+y.w+' '+y.t+(path39.member(id)?' 会員':'')).includes(w)));
   el('hits47').innerHTML=list.length?list.map(([id,y])=>{
    const pos=a.indexOf(id);
    return btn('pick',label(id)+'<em>'+(pos===target&&pos!==-1?'選択中':pos===-1?(target===-1?'追加':'変更'):target===-1?'配置済み':(pos+1)+'と交換')+'</em>',id,null,pos!==-1&&(target===-1||pos===target))
   }).join(''):'<p>一致する道具がありません。</p>'+btn('clear','絞り込みを解除');
  }

  function edit(info=''){
   change=-1;
   const p=active(),a=page();
   paint(`<div class="h47head"><h2>マイホーム</h2>${btn('undo','1つ戻す','',null,!history.length)}</div>
    <div class="h47tabs sport">${sports.map(x=>btn('sport',desk29.titles[x],x,k===x)).join('')}</div>
    <p>この競技で使うボタンを1〜6個選べます。配置は2つ。ホームで切り替えられます。</p>
    ${tabs(p,'data-edit47')}
    <section class="h47preview"><div class="h47grid h47${a.style}">${a.tiles.map((id,i)=>btn('tile',label(id),i,false)).join('')}</div>
    <div class="h47row">${a.tiles.length<6?btn('add','＋ 道具を追加'):''}${btn('preset','見本から選ぶ')}</div></section>
    <div id="h47ctrl"><small>ボタンをタップして、移動・変更・削除。</small></div>
    <div class="h47tags styles">${[['hero','先頭を大きく'],['even','2列'],['list','1列']].map(([v,t])=>btn('style',t,v,a.style===v)).join('')}</div>
    <label>この配置の名前<input type="text" maxlength="16" id="name47" value="${esc(a.name)}"></label>
    <div class="h47row">${btn('copy','もう一方に複製')+btn('default','この競技を初期化')}</div>
    <details><summary>配置と記録の扱い</summary><p>このブラウザだけに保存します。記録と会員設定は変わりません。通常のホームは折りたたんで残し、進行中の練習と休養の案内は優先します。元に戻すときは「通常表示」にして保存します。</p><p>「保存」で変更した全競技に反映します。画面を閉じるまでの編集は、一つずつ戻せます。</p></details>
    <div class="h47bar"><div class="h47row">${btn('toggle','通常表示','0',!p.enabled&&!firstLayout())+btn('toggle','マイホーム','1',p.enabled||firstLayout())}</div>
    ${btn('save',p.enabled?'配置を保存':(firstLayout()?'この配置を使う':'通常表示で保存'))}</div>`);
   el('name47').onfocus=()=>capture();
   el('name47').oninput=e=>{
    a.name=e.target.value;active().enabled=true;
    body.querySelectorAll('[data-h47="toggle"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==='1'));body.querySelector('[data-h47="save"]').textContent='配置を保存';
    el('home47').querySelector('[data-edit47="'+p.slot+'"]').textContent=a.name.trim()||'名前未設定';
   };
   message(info);
  }
  function controls(i){
   const a=page(),n=a.tiles.length;change=i;
   body.querySelectorAll('[data-h47="tile"]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===i));
   el('h47ctrl').innerHTML=`<b>${i+1}　${esc(name(a.tiles[i]))}</b>
    <div class="h47row">${btn('move','前へ',-1,null,i<1)+btn('move','後へ',1,null,i>=n-1)+btn('replace','変更')+btn('remove','外す','',null,n===1)}</div>
    <small>別のボタンを押すと位置を交換します。</small>`;
   el('h47ctrl').scrollIntoView({block:'nearest'});
  }
  function confirm(action,text,yes){

   paint('<h2>'+text+'</h2><p>保存するまでホームの表示は変わりません。</p><div class="h47row">'+btn('cancel','戻る')+btn(action,yes)+'</div>');
  }
  function templates(){

   paint(`<div class="h47head"><h2>見本から選ぶ</h2>${btn('cancel','戻る')}</div><p>いま編集している1面だけ置き換えます。</p>
    <div id="h47samples">${[...choices[k],...shared].map(([title,...ids],i)=>btn('sample','<b>'+title+'</b><small>'+ids.map(t=>name(t)+(path39.member(t)?'（会員）':'')).join(' ・ ')+'</small>',i)).join('')}</div>`);
  }
  function apply(){
   const out={...base.obj};
   for(const id of sports){
    if(!draft[id].pages.every(a=>a.name.trim())){k=id;draft[id].slot=draft[id].pages.findIndex(a=>!a.name.trim());edit();message('配置の名前を入れてください。');el('name47').focus();return}
    const x=draft[id],names=x.pages.map(a=>a.name.trim());
    if(names[0]===names[1]){k=id;edit();message('2つの配置に違う名前を付けてください。');el('name47').focus();return}
    if(JSON.stringify(x)!==JSON.stringify(base.obj[id]||initial(id)))out[id]={...x,pages:x.pages.map(a=>({...a,name:a.name.trim()}))};
   }
   const err=save(base,out);
   if(err){message(err);el('status47').scrollIntoView({block:'center'});return}
   closed=true;
   $('stDialog').close();
   const reveal=()=>{
    $('q').value='';$('q').dispatchEvent(new Event('input',{bubbles:true}));
    desk29.show47(k);
    document.querySelector('.rModes')?.scrollIntoView({block:'nearest'});
   };
   if(viewIsHome47())reveal();
   else{window.addEventListener('hashchange',()=>requestAnimationFrame(()=>{if(viewIsHome47())reveal()}),{once:true});location.hash='home'}
  }
  function viewIsHome47(){return view==='home'}
  body.onclick=e=>{
   if(closed)return;
   const tab=e.target.closest('[data-edit47]'),p=active(),a=page();
   if(tab){
    const slot=+tab.dataset.edit47;
    if(p.slot!==slot||!p.enabled){capture();p.slot=slot;p.enabled=true;edit()}return
   }
   const b=e.target.closest('[data-h47]');if(!b||b.disabled)return;
   const op=b.dataset.h47,v=b.dataset.v,i=Number(v),ids=a.tiles;
   if(op==='cancel'){edit();return}
   if(op==='save'){if(!p.enabled&&firstLayout())p.enabled=true;apply();return}
   if(op==='undo'){
    const last=history.pop();if(last){Object.assign(draft,JSON.parse(last.value));touched.clear();last.touched.forEach(t=>touched.add(t));k=last.k;edit('1つ戻しました。')}return
   }
   if(op==='sport'){k=v;edit();return}
   if(op==='tile'){
    if(i===change){edit();return}
    if(change===-1){controls(i);return}
    capture();[ids[i],ids[change]]=[ids[change],ids[i]];p.enabled=true;edit('位置を交換しました。');return
   }
   if(op==='move'){capture();const j=change+i;[ids[j],ids[change]]=[ids[change],ids[j]];p.enabled=true;edit();controls(j);return}
   if(op==='remove'){capture();ids.splice(change,1);p.enabled=true;edit('ボタンだけを外しました。');return}
   if(op==='add'||op==='replace'){target=op==='add'?-1:change;filter='';term='';picker();return}
   if(op==='filter'||op==='clear'){filter=op==='clear'?'':v;if(op==='clear')term='';picker();return}
   if(op==='pick'){
    capture();const j=ids.indexOf(v);
    if(target<0)ids.push(v);
    else if(j===-1)ids[target]=v;
    else [ids[j],ids[target]]=[ids[target],ids[j]];
    p.enabled=true;edit('配置を変更しました。');return
   }
   if(op==='preset'){templates();return}
   if(op==='sample'){
    capture();const n=make([...choices[k],...shared][i]);
    const other=p.pages[1-p.slot];
    if(n.name===other.name&&n.tiles.join()===other.tiles.join()&&n.style===other.style){p.slot=1-p.slot;p.enabled=true;edit('同じ見本があるので、そちらに切り替えました。');return}
    if(n.name===other.name)n.name+=' 2';
    p.pages[p.slot]=n;p.enabled=true;edit('見本を読み込みました。');return
   }
   if(op==='copy'){confirm('duplicate','「'+esc(p.pages[1-p.slot].name)+'」を置き換えますか？','複製する');return}
   if(op==='duplicate'){
    capture();p.slot=1-p.slot;p.pages[p.slot]={...a,tiles:[...ids],name:[...a.name.trim()].slice(0,6).join('')+' 複製'};
    if(p.pages[p.slot].name===a.name)p.pages[p.slot].name+='2';
    p.enabled=true;edit('複製した配置を編集中です。');return
   }
   if(op==='default'){confirm('reset',desk29.titles[k]+'の2つの配置を初期化しますか？','初期化');return}
   if(op==='reset'){capture();touched.add(k);draft[k]=initial(k);edit('この競技を通常表示に戻します。');return}
   if(op==='style'){capture();a.style=v;p.enabled=true;edit();return}
   if(op==='toggle'){capture();touched.add(k);p.enabled=!!i;edit()}
  };
  edit();
 }
 return {open,wrap};
})();
