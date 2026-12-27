// 地図を見ながら選ぶ。表示と比較の状態はこの画面のメモリにのみ置く。
const near52=(()=>{
 let mode='map',wide=true,first='',second='',target='auto',order='gap',limit=0,openFilter=false;
 const money=x=>x.toLocaleString('ja-JP')+'円';
 const field=p=>VSKIND[p.k][0];
 const dist=d=>d<.01?'10m未満':d<1?Math.round(d*100)*10+'m':d.toFixed(1)+'km';
 const price=(p,favs)=>favs.get(p.id)?.ownYen??p.yen;
 const fee=(p,favs)=>{const n=price(p,favs);return n==null?'料金未確認':(favs.get(p.id)?.ownYen!=null?'入力 ':p.c==='f'?'参考 約':'収録 ')+money(n)};
 const saved=()=>new Map(vsGet().map(p=>[p.id,p]));
 const btn=(act,text,param='',opt='')=>`<button type="button" data-near52="${act}" data-key="${esc(param)}" ${opt}>${text}</button>`;
 const option=(v,text,yes)=>`<option value="${esc(v)}"${yes?' selected':''}>${esc(text)}</option>`;
 const select=(key,title,options)=>`<label>${title}<select data-near52-select="${key}">${options}</select></label>`;
 const types=[['auto','ジムとプール'],['pool','プール'],['gym','ジム'],['pub','体育館など'],['all','種類を問わない']];
 const gym=p=>p.k==='ok'||p.k==='gym';
 function reset(search=false){
  if(mode==='pairmap'||search&&mode==='pair')mode=search?'map':'pair';
  first=second='';wide=true;VS.z=0;openFilter=false;limit=0;target='auto';order='gap';
 }
 function filters(html,n){
  const active=vsLocalActive()||VS.s!=='near';
  return `<details id="nearFilters52"${openFilter?' open':''}><summary><b>${n}件</b><span>${active?'絞り込み中':'料金・名前で絞る'} ・ ${VS.s==='yen'?'安い順':'近い順'}</span></summary>${html}</details>`;
 }
 function pairRows(start,list,favs){
  const match=target==='auto'?(gym(start)?'pool':start.k==='pool'?'gym':'all'):target;
  return list.filter(p=>p.id!==start.id&&(match==='all'||(match==='gym'?gym(p):p.k===match))).map(p=>{
   const d=vsKm(start,p),a=price(start,favs),b=price(p,favs);
   return {p,d,sum:a==null||b==null?null:a+b,both:start.km+d+p.km};
  }).filter(x=>!limit||x.d<=limit).sort((a,b)=>(order==='fee'?(a.sum??Infinity)-(b.sum??Infinity):order==='loop'?a.both-b.both:0)||a.d-b.d||a.p.km-b.p.km);
 }
 function pair(ps,favs){
  const a=ps.find(p=>p.id===first)||ps[0];if(first!==a.id)second='';first=a.id;
  const rows=pairRows(a,VS.list,favs);
  const pos=Math.max(0,rows.findIndex(x=>x.p.id===second)),chosen=rows[pos];second=chosen?.p.id||'';
  const opt=rows.map(({p,d,sum},i)=>option(p.id,dist(d)+'　'+p.n+'　'+(sum==null?'料金未確認':'計 '+money(sum)),pos===i));
  const params=select('start','1か所目　絞り込んだ結果から',ps.map(p=>option(p.id,p.n+(p.a?' ・ '+p.a:''),p.id===first)).join(''));
  const sort=select('order','並び順',[['gap','施設間が近い'],['loop','周回が短い'],['fee','合計が安い']].map(([k,n])=>option(k,n,k===order)).join(''));
  const radius=select('limit','施設の間隔',[0,.5,1,2,3,5].map(n=>option(n,n?dist(n)+'以内':'制限なし',n===limit)).join(''));
  const kinds=select('target','探す種類',types.map(([k,n])=>option(k,n,k===target)).join(''));
  const note='2か所目は周辺の全候補から探します。距離は直線の目安で、道路や所要時間は含みません。';
  let result='';
  if(chosen){
   const {p:b,d,sum,both}=chosen;
   const detail=(p,num)=>`<article><div><b>${num}　${esc(p.n)}</b><small>${field(p)} ・ ${fee(p,favs)}</small></div>${vs42.action(p)}</article>`;
   const total=sum==null?'合計未確認':( [a,b].some(p=>p.c==='f'&&favs.get(p.id)?.ownYen==null)?'約':'')+money(sum);
   result=`<div class="n52turn">${btn('prev','‹','','aria-label="前の組み合わせ"'+(pos?'':' disabled'))}${select('end','2か所目　'+(pos+1)+' / '+rows.length,opt.join(''))}${btn('next','›','','aria-label="次の組み合わせ"'+(pos+1<rows.length?'':' disabled'))}</div>
    <div class="n52pair" aria-live="polite"><div class="n52values"><b><small>施設間</small>${dist(d)}</b><b><small>2か所の都度料金</small>${total}</b></div>
    ${detail(a,'A')}${detail(b,'B')}
    <small>検索地点 → A　${dist(a.km)}　／　B → 検索地点　${dist(b.km)}</small>
    <p>片道の合計 ${dist(a.km+d)} ・ 1周 ${dist(both)}</p>
    <small>${sum==null?'料金が不明な施設を0円にせず、合計は出しません。':'交通費・貸出料などは含みません。'}都度利用の可否・料金は各施設にご確認ください。</small>
    <div class="n52tools">${btn('flip','AとBを入れ替え') }${btn('pairmap','2点を地図で見る')}</div></div>`;
  }else result=`<p role="status">合う2か所目がありません。種類か間隔を変えてください。</p>${btn('any','種類・間隔を自由にする')}`;
  return `<div class="n52panel">${params}<div class="n52opts">${kinds}${radius}${sort}</div>${result}<small>${note}</small></div>`;
 }
 function deck(ps,favs){
  const pos=Math.max(0,ps.findIndex(p=>p.id===VS.sel)),p=ps[pos];
  return `<div class="n52deck">
   <div class="n52turn">${btn('prev','‹','','aria-label="前の施設"'+(pos?'':' disabled'))}
   ${select('pin',(pos+1)+' / '+ps.length+' 件 ・ 重なるピンも選択可',ps.map((v,i)=>option(v.id,(i+1)+'　'+v.n,i===pos)).join(''))}
   ${btn('next','›','','aria-label="次の施設"'+(pos+1<ps.length?'':' disabled'))}</div>
   <div aria-live="polite" class="n52caption">${field(p)} ・ ${dist(p.km)} ・ ${fee(p,favs)}${p.a?'<small>'+esc(p.a)+'</small>':''}</div>
   <div class="n52tools">${btn('show','詳細を見る',p.id)}${btn('asA','ここから2か所目',p.id)}</div></div>`;
 }
 function tabs(ps){
  if(!ps.length)return '';
  const favs=saved(),two=mode==='pairmap';
  const header=`<div id="n52tabs">${[['map','地図'],['list','一覧'],['pair','2か所']].map(([k,n])=>btn(k,n,'','aria-pressed="'+(k===mode||two&&k==='pair')+'"')).join('')}</div>`;
  if(mode==='list')return header;
  if(mode==='pair')return header+pair(ps,favs);
  const pairPoints=two?[first,second].map(id=>VS.list.find(x=>x.id===id)).filter(Boolean):[];
  if(two&&pairPoints.length!==2){mode='pair';return header+pair(ps,favs)}
  const points=two?pairPoints:ps.slice(0,Math.max(VS.seen,ps.findIndex(p=>p.id===VS.sel)+1));
  const map=vsMap(points,two,wide);
  const bar=`<div class="n52mapbar">${btn('fit','全体を表示')}<span>${two?'A・B と検索地点':points.length+'件を配置'} ・ 青丸が起点</span></div>`;
  if(two)return header+map+bar+`<div class="n52panel">${points.map((p,i)=>`<b>${i?'B':'A'}　${esc(p.n)}</b>`).join('')}<span>施設間の直線距離　${dist(vsKm(...points))}</span>${btn('pair','組み合わせに戻る')}</div>`;
  return header+map+bar+deck(ps,favs);
 }
 function redraw(anchor='n52tabs'){
  if($('vsQ'))VS.q=$('vsQ').value.slice(0,40);
  vsDraw();
  const dest=$(anchor)||$('vsRes');if(dest)dest.scrollIntoView({block:'start'});
 }
 function locate(id){
  const rows=vsShown(),i=rows.findIndex(p=>p.id===id);
  if(i<0)return;
  VS.seen=Math.max(i+1,VS.seen);VS.sel=id;mode='map';VS.z=1;wide=false;
  redraw();
 }
 function click(k,v){
  const ps=vsShown();
  if(!ps.length)return;
  if(k==='show'){
   const i=ps.findIndex(p=>p.id===v);if(i<0)return;
   VS.seen=Math.max(i+1,VS.seen);VS.sel=v;
   redraw('vs-'+v);return;
  }
  if(k==='asA'){first=v;second='';target='auto';limit=0;mode='pair'}
  if(k==='map'||k==='list'||k==='pair'||k==='pairmap'){
   if(k==='pair'&&mode==='map'&&VS.sel&&VS.sel!==first){first=VS.sel;second=''}
   mode=k;wide=true;VS.z=0;
  }
  if(k==='fit'){wide=true;VS.z=0}
  if(k==='any'){target='all';limit=0;second=''}
  if(k==='flip'){
   if(!ps.some(p=>p.id===second)){
    if(!confirm('Bは絞り込みの対象外です。絞り込みを解除して入れ替えますか？'))return;
    vsFilterReset();openFilter=false;
   }
   [first,second]=[second,first];target='all';
  }
  if(k==='prev'||k==='next'){
   const change=k==='prev'?-1:1;
   if(mode==='pair'){
    const a=ps.find(p=>p.id===first);if(!a)return;
    const choices=pairRows(a,VS.list,saved());
    second=choices[choices.findIndex(x=>x.p.id===second)+change]?.p.id||second;
   }else{
    const pos=Math.max(0,ps.findIndex(p=>p.id===VS.sel));
    return locate(ps[pos+change]?.id);
   }
  }
  redraw();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('#vsBox [data-near52]');
  if(b&&b.dataset.near52!=='from')click(b.dataset.near52,b.dataset.key);
 });
 document.addEventListener('change',e=>{
  const el=e.target,k=el.dataset?.near52Select;
  if(!k||k==='source')return;
  if(k==='pin')return locate(el.value);
  if(k==='start')first=el.value;
  if(k==='target')target=el.value;
  if(k==='limit')limit=+el.value;
  if(k==='order')order=el.value;
  second=k==='end'?el.value:'';
  redraw();
  $('vsBox')?.querySelector('[data-near52-select="'+k+'"]')?.focus({preventScroll:true});
 });
 function savedPairs(all){
  const data=all.filter(p=>p.id&&Math.abs(p.y)<=90&&Math.abs(p.x)<=180);
  if(data.length<2)return '';
  return `<details id="n52saved"><summary>お気に入り同士の距離・合計料金</summary>
   <div class="n52panel">${select('source','出発する施設',data.map((p,i)=>option(p.id,p.n,i===0)).join(''))}
   <label class="n52only"><input id="n52only" type="checkbox">ジムとプールの組み合わせだけ</label>
   <div role="status" id="n52local"></div>
   <small>保存時の座標による直線距離です。現在地を使わず端末内で計算します。どちらかの料金が不明なら「合計未確認」と表示します。</small></div></details>`;
 }
 function localRows(){
  const panel=$('n52saved');if(!panel?.open)return;
  const source=panel.querySelector('select'), local=$('n52local');
  const db=saved(),a=db.get(source.value),only=$('n52only').checked;
  const valid=p=>p&&p.id&&Math.abs(p.y)<=90&&Math.abs(p.x)<=180;
  if(!valid(a)){local.textContent='お気に入りが変更されました。画面を開き直してください。';return}
  const prices=new Map(vsAll().map(p=>[p.id,p]));
  const charge=p=>price(prices.get(p.id)||p,db);
  const approx=p=>prices.get(p.id)?.c==='f'&&p.ownYen==null;
  const rows=Array.from(db.values()).filter(p=>valid(p)&&p.id!==a.id&&(!only||(gym(a)&&p.k==='pool'||a.k==='pool'&&gym(p)))).map(p=>({p,d:vsKm(a,p)})).sort((a,b)=>a.d-b.d);
  const f=charge(a);
  local.innerHTML=rows.length?`<small>近い順　${rows.length}件 ・ タップで出発施設を変更</small>`+rows.map(({p,d})=>{
   const g=charge(p),total=f==null||g==null?'合計未確認':'合計 '+(approx(a)||approx(p)?'約':'')+money(f+g);
   return btn('from',`<span>${esc(p.n)}<small>${total}</small></span><b>${dist(d)}</b>`,p.id);
  }).join(''):'<p>合う施設がありません。出発する施設か条件を変えてください。</p>';
 }
 document.addEventListener('toggle',e=>{if(e.target.id==='n52saved')localRows()},true);
 document.addEventListener('change',e=>{if(e.target.closest('#n52saved'))localRows()});
 document.addEventListener('click',e=>{
  const b=e.target.closest('#n52local [data-near52=from]');if(!b)return;
  const sel=$('n52saved').querySelector('select');sel.value=b.dataset.key;
  localRows();sel.focus({preventScroll:true});$('n52saved').scrollIntoView({block:'start'});
 });
 document.addEventListener('toggle',e=>{if(e.target.id==='nearFilters52'&&e.target.isConnected)openFilter=e.target.open},true);
 function capture(){
  const f=$('vsFilter');
  const panel=$('n52saved');
  return {text:f?.value,at:VS.at,opened:panel?.open,only:$('n52only')?.checked,source:panel?.querySelector('select')?.value};
 }
 function after(data){
  if(data?.text!=null&&data.at===VS.at&&$('vsFilter')&&openFilter)$('vsFilter').value=data.text;
  if(data?.opened&&$('n52saved')){
   const sel=$('n52saved').querySelector('select');
   if([...sel.options].some(o=>o.value===data.source))sel.value=data.source;
   $('n52only').checked=!!data.only;$('n52saved').open=true;
  }
 }
 let timer;
 window.addEventListener('resize',()=>{
  clearTimeout(timer);
  timer=setTimeout(()=>{
   const map=$('vsRes')?.querySelector('.vsmap');
   if(!map||map.offsetWidth===Number(map.dataset.width52)||document.querySelector('dialog[open]'))return;
   if($('vsQ'))VS.q=$('vsQ').value.slice(0,40);
   vsDraw();
  },210);
 });
 return {tabs,filters,reset,locate,capture,after,savedPairs,
  zoom:()=>{wide=false},changed:()=>{wide=true;VS.z=0;first=second='';if(mode==='pairmap')mode='pair'},
  pair:()=>mode==='pair'||mode==='pairmap'
 };
})();
