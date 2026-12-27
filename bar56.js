// Replace the three inner navigation slots only after an explicit save.
// Keep the original links in the DOM: drawMode updates the sport link on every switch.
const bar56=(()=>{
 const nav=document.querySelector('nav.tabs>div'),base=Array.from(nav.children);
 const key='mp-tabs56',defaults=['sport','food','ask'];
 const sets=[
  ['よく使う',[
   ['sport','トレ','競技に合わせて変わる','',1],['food','食事・体','食事と体の記録','',2],['ask','相談','もちマッチョに聞く','',3],
   ['#note','ノート','手書きノート','note'],['#visit','施設','ジム・プールを探す','map'],['day32','今日','今日の記録・履歴','book'],
   ['story','シェア','ストーリーを作る','film'],['motion','動画','フォーム動画','film']]],
  ['記録',[
   ['quick44','入力','まとめて入力','note'],['agenda45','予定','練習予定表','book'],['archive37','履歴','練習の履歴を探す','book'],
   ['best57','ベスト','自己ベスト手帳','graph'],['#year','年間','年間の足あと','graph'],['bench46','比較','自分の記録で比較','graph'],['rest','睡眠','睡眠と調子','timer'],
   ['effort','強度','きつさを記録','note'],['stage','大会','ボディメイク大会','map']]],
  ['筋トレ',[
   ['#moves','種目','種目ずかん','book'],['guide','計画','メニューの相談','lab'],['lift','重量','次の重量','graph'],
   ['load','負荷','部位別の負荷','graph'],['#calc-rm','1RM','最大重量の計算','graph'],['#calc-plates','交換','プレートの計算','graph'],['#myset','セット','マイセット','book']]],
  ['水泳',[
   ['#swimtime','タイム','持ちタイム','timer'],['#swimlab','計時','チーム計時','timer'],['#swimteam','名簿','名簿・反復計時','group'],
   ['#relay','リレー','リレーを組む','relay56'],['pool','ペース','練習ペース','timer'],['#swimmake','自作','水泳メニュー作成','note'],
   ['splits','ラップ','ラップ比較','graph'],['c35-launch-pulse','合図','水泳の合図','timer']]],
  ['HYROX',[
   ['#hytime','計時','HYROX計時・ペア','timer'],['#hyst','種目','HYROXの8種目','book'],['race','ラン','ラン分析','graph'],
   ['target','目標','目標ペース','timer'],['split','比較','区間の比較','graph']]],
  ['研究',[
   ['listen58','聴く','研究を聴く','listen58'],['shelf42','本棚','研究の本棚','book'],['learn38','研究','研究を比べる','lab'],['rhythm43','生活','生活と練習','timer'],
   ['#saved','保存','保存した論文','book'],['#theme','テーマ','テーマから読む','lab']]]
 ];
 const recipes=[['筋トレ','sport','#note','motion'],['泳ぐ人','sport','pool','#swimtime'],['コーチ','#swimteam','#swimlab','#relay'],['HYROX','#hyst','#hytime','race'],['記録と共有','quick44','day32','story'],['食事と大会','food','rest','stage'],['研究','shelf42','learn38','ask']];
 const items=new Map(sets.flatMap(([group,rows])=>rows.map(([k,t,name,icon,at])=>[k,{k,t,name,icon,at,group}])));
 const valid=slots=>Array.isArray(slots)&&slots.length===3&&new Set(slots).size===3&&slots.every(k=>items.has(k));
 const isSame=(a,b)=>a.join('|')===b.join('|');
 function read(){
  try{
   const raw=localStorage.getItem(key),slots=raw===null?defaults:JSON.parse(raw);
   if(valid(slots))return {raw,slots};
  }catch{}
  return null;
 }
 let chosen=defaults;
 function mark(){
  // On a customised bar, a direct link takes priority over the sport or More tab.
  if(isSame(chosen,defaults))return;
  const links=Array.from(nav.children).filter(n=>!n.hidden);
  const direct=links.find(a=>a.getAttribute('href')==='#'+baseHash);
  const target=direct||links.find(a=>a.dataset.tab===tabOf(view))||base[4];
  for(const a of nav.children){
   if(a===target)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
 }
 function draw(slots){
  chosen=[...slots];
  for(const a of nav.querySelectorAll('[data-fast56]'))a.remove();
  for(let i=1;i<=3;i++)base[i].hidden=true;
  for(const k of chosen){
   const {name,t,at,icon}=items.get(k);
   if(at){base[at].hidden=false;nav.insertBefore(base[at],base[4]);continue}
   const link=k[0]==='#',b=document.createElement(link?'a':'button');
   if(link)b.href=k;
   else{b.type='button';b.dataset.tools=k}
   b.dataset.fast56=k;
   b.setAttribute('aria-label',name+(path39.member(k)?'（会員）':''));
   b.innerHTML=desk29.ico(icon)+esc(t);
   nav.insertBefore(b,base[4]);
  }
  for(const a of base){
   if(!a.hidden&&a.dataset.tab===tabOf(view))a.setAttribute('aria-current','page');
   else a.removeAttribute('aria-current');
  }
  mark();
 }
 const current=read();
 if(current&&!isSame(current.slots,defaults))draw(current.slots);
 const label=k=>items.get(k).name;
 const card=k=>{
  const {at,icon,t}=items.get(k);
  return at?base[at].innerHTML:desk29.ico(icon)+esc(t);
 };
 function open(){
  if(document.querySelector('dialog[open]'))return;
  const original=read(),src=original?.slots||defaults,history=[];
  let slots=[...src],pos=1,g=0;
  const dlg=document.createElement('dialog');
  dlg.id='bar56';dlg.setAttribute('aria-labelledby','b56title');
  dlg.innerHTML=`<header><h2 id="b56title">下メニューの編集</h2><button type="button" data-b56="cancel">閉じる</button></header>
   <div id="b56preview" role="group" aria-label="中央の3枠から変更する場所を選択"></div>
   <div class="b56switch"><button type="button" data-b56="before" aria-label="左と交換">← 左へ</button><b id="b56item"></b><button type="button" data-b56="after" aria-label="右と交換">右へ →</button></div>
   <div id="b56main">
    <details id="b56presets"><summary>目的から3枠をまとめて選ぶ</summary>
    <div>${recipes.map(([s,...ks],i)=>`<button type="button" data-b56="recipe" data-i="${i}">${s}<small>${ks.map(k=>items.get(k).t).join(' ／ ')}</small></button>`).join('')}</div></details>
    <label for="b56q">選んだ枠に入れる機能</label>
    <div class="b56find"><input id="b56q" type="search" autocomplete="off" placeholder="手書き、ジム、計時など" maxlength="40"><button type="button" data-b56="clear" hidden>消す</button></div>
    <div id="b56categories" role="group" aria-label="機能の種類">${sets.map(([x],i)=>`<button type="button" data-b56="filter" data-i="${i}">${x}</button>`).join('')}</div>
    <div id="b56list"></div>
    <p>「トレ」は今の競技に合わせて変わります。外した機能は「ぜんぶ」から開けます。配置はこのブラウザに保存します。</p>
   </div><div id="b56status" role="status"></div>
   <footer><button type="button" data-b56="reset">初期配置</button><button type="button" data-b56="undo">戻す</button><button type="button" data-b56="apply">保存する</button></footer>`;
  const find=s=>dlg.querySelector(s),act=s=>find('[data-b56="'+s+'"]'),q=find('#b56q'),status=find('#b56status');
  const clean=s=>s.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).toLowerCase().replace(/\s+/g,'');
  function list(){
   const args=clean(q.value);
   act('clear').hidden=!q.value;
   find('#b56categories').hidden=!!args;
   for(const node of dlg.querySelectorAll('[data-b56=filter]'))node.setAttribute('aria-pressed',String(+node.dataset.i===g));
   const matches=[...items.values()].filter(x=>args?clean(x.t+x.name+x.group+path39.tags(x.k)+(x.k==="#note"?"てがきのおと":x.k==="#visit"?"じむぷうる施設検索":"")).includes(args):x.group===sets[g][0]);
   find('#b56list').innerHTML=matches.map(({name,k,icon,at})=>{
    const i=slots.indexOf(k),badge=i===pos?'選択中':i<0?'':(i+1)+'と交換';
    return `<button type="button" data-b56="set" data-k="${k}" aria-pressed="${i===pos}">${at?base[at].firstElementChild.outerHTML:desk29.ico(icon)}<span>${esc(name)}${path39.member(k)?' <small>会員</small>':''}</span>${badge?'<em>'+badge+'</em>':''}</button>`;
   }).join('')||'<p>候補にありません。別の言葉を試すか、「ぜんぶ」から機能を探してください。</p>';
  }
  function paint(note=''){
   find('#b56preview').innerHTML=`<span>${base[0].innerHTML}</span>${slots.map((k,i)=>`<button type="button" data-b56="slot" data-i="${i}" aria-label="枠${i+1}　${esc(label(k))}" aria-pressed="${i===pos}">${card(k)}</button>`).join('')}<span>${base[4].innerHTML}</span>`;
   find('#b56item').textContent=(pos+1)+'　'+label(slots[pos]);
   act('before').disabled=pos===0;act('after').disabled=pos===2;
   act('undo').disabled=!history.length;act('reset').disabled=isSame(slots,defaults);
   act('apply').disabled=!original||isSame(slots,src);
   status.textContent=original?note:'保存設定を読み込めません。現在の配置は変更しません。';
   list();
  }
  function save(){
   if(!original||!valid(slots)||isSame(slots,src))return;
   if(original.raw!==read()?.raw){
    status.textContent='別の画面で変更されました。閉じてから開き直してください。';return;
   }
   try{
    localStorage.setItem(key,JSON.stringify(slots));
    if(!isSame(read()?.slots||[],slots))throw Error();
   }catch{status.textContent='保存できません。空き容量や保存設定をご確認ください。';return}
   dlg.close();draw(slots);if(view==='home')drawToday();
  }
  q.addEventListener('input',()=>{list();if(original)status.textContent=''});
  dlg.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   const {b56:t,k}=b.dataset,i=+b.dataset.i;
   if(t==='cancel'){dlg.close();return}
   if(t==='apply'){save();return}
   if(t==='clear'){q.value='';list();q.focus();return}
   if(t==='filter'){g=i;list();find('#b56categories').scrollIntoView({block:'nearest'});return}
   if(t==='slot'){pos=i;paint();find('[data-b56=slot][data-i="'+i+'"]').focus({preventScroll:true});return}
   if(t==='undo'&&history.length){
    ({slots,pos}=history.pop());paint('一つ前に戻しました。');return;
   }
   const prev={slots:[...slots],pos};
   if(t==='recipe'){slots=recipes[i].slice(1);find('#b56presets').open=false}
   else if(t==='reset'){slots=[...defaults]}
   else if(t==='before'||t==='after'){
    const j=pos+(t==='before'?-1:1);
    if(j<0||j>2)return;
    [slots[pos],slots[j]]=[slots[j],slots[pos]];pos=j;
   }else if(t==='set'&&items.has(k)){
    const j=slots.indexOf(k);
    if(j>=0)slots[j]=slots[pos];
    slots[pos]=k;
   }else return;
   if(!isSame(slots,prev.slots)){history.push(prev);if(history.length>30)history.shift()}
   paint(isSame(src,slots)?'元の配置です。':'下の「保存する」で反映されます。');
   if(t==='set'){q.blur();find('[data-b56=slot][data-i="'+pos+'"]').focus({preventScroll:true})}
  });
  const leave=()=>dlg.close();
  window.addEventListener('hashchange',leave);
  dlg.addEventListener('close',()=>{
   window.removeEventListener('hashchange',leave);dlg.remove();
   const now=read();if(now&&!isSame(now.slots,chosen)){draw(now.slots);if(view==='home')drawToday()}
  },{once:true});
  document.body.append(dlg);paint();dlg.showModal();
 }
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-edit56]'))open();
  const a=e.target.closest('a[data-fast56]');
  if(a&&a.hash===location.hash)scrollTo(0,0);
 });
 window.addEventListener('storage',e=>{
  if(e.key&&e.key!==key||document.querySelector('#bar56[open]'))return;
  const next=read();if(next&&!isSame(chosen,next.slots)){draw(next.slots);if(view==='home')drawToday()}
 });
 return {mark,open,has:k=>chosen.includes(k)};
})();
