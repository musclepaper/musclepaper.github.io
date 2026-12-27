// 「相談」>「履歴」。表示中の会話に実際にある公開要約へのリンクだけを集約。
// 履歴を二重に保存しない。件数の単位は論文の信頼度ではなく、リンクを含む回答。
const read54=(()=>{
 const doi=p=>String(p.doi||'').trim().toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\//,'');
 const groupId=p=>doi(p)?'d:'+doi(p):'p:'+p.id;
 const eligible=p=>p&&!p.sub&&p.sum&&p.title;
 function links(answer){
  if(!answer||answer.querySelector('.dots'))return [];
  const list=new Set();
  for(const b of answer.querySelectorAll('button[data-open]')){
   const p=BY_ID.get(b.dataset.open);
   if(eligible(p))list.add(p);
  }
  return [...list];
 }
 function index(rows){
  const groups=new Map(),qs=[];
  for(let i=rows.length-1;i>=0;--i){
   const row=rows[i],ps=links(row.answer);
   if(!ps.length)continue;
   const q={...row,n:qs.length,count:0};qs.push(q);
   for(const p of ps){
    const id=groupId(p);
    if(!groups.has(id))groups.set(id,{p,ps:[],qs:[],id:groups.size});
    const g=groups.get(id);
    if(!g.ps.includes(p))g.ps.push(p);
    if(g.qs.at(-1)!==q){g.qs.push(q);q.count++}
   }
  }
  return {qs,all:[...groups.values()]};
 }
 const option=(k,v)=>'<option value="'+esc(String(k))+'">'+esc(v)+'</option>';
 const clean=x=>norm(String(x)).replace(/\s/g,'');
 const cut=(s,n)=>s.length<=n?s:s.slice(0,n)+'…';
 function mount(target,rows,show,edit,fromNode){
  const {qs,all}=index(rows);
  const base=document.createElement('section');base.id='read54';
  const pick=id=>base.querySelector('#rd54'+id);
  target.replaceChildren(base);target.scrollTop=0;
  const back='<button type="button" data-q40="open" data-v="past">‹ 相談履歴</button>';
  if(!all.length){
   base.innerHTML=back+'<h3>まだ研究へのリンクがありません</h3><p>もちマッチョの回答に公開要約へのリンクがあると、ここで読み返せます。操作案内など、研究のリンクがない回答もあります。</p><button type="button" data-q40="open" data-v="examples">質問例を見る</button>';
   return;
  }
  const cats=[...new Set(all.flatMap(g=>g.ps.map(p=>p.cat)))];
  base.innerHTML=`<div class="rd54head">${back}<span>${qs.length}件の回答 ・ ${all.length}本</span></div>
   <div class="rd54bar"><input id="rd54Query" type="search" placeholder="質問や研究のキーワード" aria-label="質問や研究のキーワード" maxlength="80"><button type="button" data-r54="reset">解除</button></div>
   <div class="rd54bar"><select id="rd54Mode" aria-label="表示する研究"><option value="all">すべての研究</option><option value="new">解説を未閲覧</option><option value="fav">保存済み</option><option value="multi">複数の回答</option><option value="doi">DOIあり</option><option value="picks">選んだ研究</option></select>
    <select id="rd54Cat" aria-label="分野"><option value="">全分野</option>${cats.map(c=>option(c,c)).join('')}</select></div>
   <details id="rd54Extra"><summary>質問を指定・並べ替え</summary>
    <select id="rd54Q" aria-label="相談を指定"><option value="">リンクがある相談すべて</option>${qs.map(q=>option(q.n,(q.n+1)+'　'+cut(q.q,48)+'（'+q.count+'本）')).join('')}</select>
    <select id="rd54Sort" aria-label="並べ替え"><option value="">最近の相談順</option><option value="links">回答での登場回数順</option><option value="day">新しい投稿順</option></select>
    <small>今の相談履歴から公開要約のリンクだけを拾います。DOIが同じ投稿は1本にまとめます。回数は研究の質や信頼度を示しません。次回の復元は直近40発言までです。</small>
   </details>
   <button id="rd54Back" hidden type="button" data-r54="back">‹ 前の絞り込みに戻る</button>
   <div id="rd54Active" hidden></div>
   <div id="rd54Picked" hidden></div>
   <div class="rd54head"><b id="rd54Count" role="status"></b><button type="button" id="rd54Toggle" data-r54="view">1本ずつ読む</button></div>
   <div id="rd54List"></div>
   <p id="rd54Feedback" role="status"></p>`;
  let selected=[],shown=[],single=false,pos=0,limit=6,prior=null;
  const controls=['Query','Q','Mode','Sort','Cat'];
  const reset=()=>{for(const k of controls)pick(k).value=k==='Mode'?'all':''};
  const button=(a,t,n='',more='')=>`<button type="button" data-r54="${a}" data-i="${n}" ${more}>${esc(t)}</button>`;
  const has=(g,set)=>g.ps.some(p=>set.has(p.id));
  const setMsg=x=>pick('Feedback').textContent=x;
  const book=g=>g.p;
  function getList(){
   const words=pick('Query').value.trim().split(/\s+/).map(clean);
   const mode=pick('Mode').value,question=pick('Q').value,cat=pick('Cat').value,sort=pick('Sort').value;
   const filtered=all.filter(g=>{
    if(question!==''&&!g.qs.some(q=>q.n===+question))return false;
    if(cat&&!g.ps.some(p=>p.cat===cat))return false;
    if((mode==='new'&&has(g,READ))||(mode==='fav'&&!has(g,FAV))||(mode==='multi'&&g.qs.length<2)||(mode==='doi'&&!doi(g.p))||(mode==='picks'&&!selected.includes(g)))return false;
    const text=clean([...g.ps.map(p=>[p.title,p.cat,p.design,p.sum,p.ref,p.doi,p.tags].join(' ')),...g.qs.filter(q=>!question||q.n===+question).map(q=>q.q)].join('\n'));
    return words.every(w=>text.includes(w));
   });
   if(sort==='links')filtered.sort((a,b)=>b.qs.length-a.qs.length);
   if(sort==='day')filtered.sort((a,b)=>b.p.date.localeCompare(a.p.date));
   return filtered;
  }
  function start(g){
   const p=g.p,saved=FAV.has(p.id);
   return `<article class="rd54card" data-card54="${g.id}">
    <div class="rd54head"><small>${esc(p.cat)}　${has(g,READ)?'解説を閲覧済み':'解説は未閲覧'}</small><small>回答 ${g.qs.length}件</small></div>
    <h3>${esc(p.title)}</h3><small>${esc(p.design||'解説')} ・ ${esc(p.date)} 投稿</small>
    <details class="rd54Summary" ${single?'open':''}><summary>要約と出典</summary><p>${esc(p.sum)}</p>
     ${p.ref?'<small>'+esc(p.ref)+'</small>':''}${doi(p)?'<small>DOI　'+esc(doi(p))+'</small>':''}
     ${g.ps.length>1?'<small>同じDOIの投稿が'+g.ps.length+'件。保存ボタンは先頭の投稿用です。ほかの投稿は解説から保存できます。</small>':''}
     <div class="rd54links">${g.ps.map((a,i)=>`<button type="button" data-open="${esc(a.id)}">${esc(i?cut(a.title,36):'解説を開く')} ›</button>`).join('')}</div></details>
    <details class="rd54Origins"><summary>どの質問で出た？　${g.qs.length}件</summary>
     ${g.qs.map(q=>`<div class="rd54quest"><p>${esc(q.q)}</p>${q.count>1&&pick('Q').value!==String(q.n)?button('only','この回答の研究 '+q.count+'本だけ見る',q.n):''}<div class="rd54bar">${button('show','回答へ',q.n)}${button('edit','質問を編集',q.n)}</div></div>`).join('')}
    </details>
    <div class="rd54bar">${button('save',saved?'保存済み':'保存する',g.id,'aria-pressed="'+saved+'"')}
     ${button('pick',selected.includes(g)?'選択中 ✓':'比較に選ぶ',g.id,'aria-pressed="'+selected.includes(g)+'"')}</div>
    </article>`;
  }
  function tray(){
   const box=pick('Picked');box.hidden=!selected.length;
   if(!selected.length){box.replaceChildren();return}
   const seed=selected.length===2?'pair40:'+selected.map(g=>g.p.id).join(','):selected[0].p.id;
   box.innerHTML=selected.map((g,i)=>`<div class="rd54head"><b>${i+1}　${esc(cut(g.p.title,34))}</b>${button('pick','外す',g.id,'aria-label="'+(i+1)+'本目を外す"')}</div>`).join('')+
     `<button type="button" class="rd54compare" data-tools="learn38" data-seed38="${esc(seed)}">${selected.length===2?'選んだ2本を比較する':'実践メモを作る'} ›</button>`;
  }
  function render(reset=false){
   if(reset){pos=0;limit=6}
   setMsg('');shown=getList();pos=Math.max(0,Math.min(pos,shown.length-1));
   const total=shown.length,q=pick('Q').value;
   pick('Back').hidden=!prior;
   pick('Active').hidden=q==='';
   pick('Active').textContent=q===''?'':'質問 '+(+q+1)+'　'+qs[+q].q;
   pick('Count').textContent=(single&&total?(pos+1)+' / ':'')+total+'本';
   pick('Toggle').disabled=!total;
   pick('Toggle').textContent=single?'一覧に戻る':'1本ずつ読む';
   tray();
   pick('List').innerHTML=!total?'<p>該当する研究がありません。</p>'+button('reset','絞り込みを解除'):
    single?`<div class="rd54bar">${button('prev','‹ 前の研究','',pos?'':'disabled')}${button('next','次の研究 ›','',pos+1<total?'':'disabled')}</div>${start(shown[pos])}`:
    shown.slice(0,limit).map(start).join('')+(total>limit?button('more','あと'+(total-limit)+'本 ・ 続きを表示'):'');
  }
  function locate(node){if(node)node.scrollIntoView({block:'nearest'})}
  const bring=()=>pick('Count').scrollIntoView({block:'start'});
  function detailState(){
   const old=base.querySelectorAll('article details[open]');
   return [...old].map(d=>[d.closest('article').dataset.card54,d.className]);
  }
  function refresh(){
   if(!base.isConnected)return;
   const ds=detailState(),y=target.scrollTop;
   render();restore(ds,y);
  }
  function restore(ds,y){
   for(const [id,key] of ds){
    const d=base.querySelector('[data-card54="'+id+'"] .'+key);if(d)d.open=true;
   }
   target.scrollTop=y;
  }
  base.addEventListener('input',e=>{if(e.target===pick('Query'))render(true)});
  base.addEventListener('change',e=>{if(e.target.matches('select'))render(true)});
  base.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-open')){
    sheet.addEventListener('close',refresh,{once:true});return;
   }
   if(b.dataset.tools==='learn38'){
    requestAnimationFrame(()=>$('stDialog')?.addEventListener('close',refresh,{once:true}));return;
   }
   const act=b.dataset.r54;if(!act)return;
   const i=Number(b.dataset.i),g=all[i],q=qs[i];
   switch(act){
    case 'show':case 'edit':
     if(!q?.node.isConnected||!q.answer?.isConnected){setMsg('履歴が変わりました。いったん閉じて開き直してください。');locate(pick('Feedback'));return}
     if(act==='edit')edit(q.q);else show(q);
     return;
    case 'save':{
     const a=book(g),before=FAV.has(a.id);
     pull(FAV,'muscle-paper-fav');
     if(FAV.has(a.id)!==before){refresh();setMsg('別の画面の保存状態に合わせました。');locate(pick('Feedback'));return}
     toggleFav(a.id);refresh();
     if(FAV.has(a.id)===before){setMsg('保存状態を変更できませんでした。');locate(pick('Feedback'))}
     return;
    }
    case 'pick':
     if(selected.includes(g))selected=selected.filter(x=>x!==g);
     else if(selected.length<2)selected.push(g);
     else{pick('Picked').scrollIntoView({block:'center'});pick('Picked').querySelector('button').focus({preventScroll:true});return}
     const picked=selected.includes(g),top=b.getBoundingClientRect().top;
     refresh();
     const active=base.querySelector('[data-card54="'+g.id+'"] [data-r54="pick"]');
     if(selected.length===2&&picked)locate(pick('Picked'));
     else if(active&&!b.closest('#rd54Picked')){
      target.scrollTop+=active.getBoundingClientRect().top-top;
      active.focus({preventScroll:true});
     }
     return;
    case 'only':
     prior={values:controls.map(k=>pick(k).value),single,pos,limit,ds:detailState(),y:target.scrollTop};
     reset();pick('Q').value=String(i);single=false;render(true);target.scrollTop=0;return;
    case 'back':{
     if(!prior)return;
     const old=prior;prior=null;
     controls.forEach((k,j)=>pick(k).value=old.values[j]);
     single=old.single;pos=old.pos;limit=old.limit;render();
     restore(old.ds,old.y);return;
    }
    case 'reset':
     prior=null;reset();
     render(true);target.scrollTop=0;return;
    case 'view':single=!single;if(!single)limit=Math.max(limit,pos+1);break;
    case 'prev':pos--;break;
    case 'next':pos++;break;
    case 'more':limit+=6;refresh();return;
   }
   render();bring();
  });
  const initial=qs.find(q=>q.node===fromNode);
  if(initial)pick('Q').value=initial.n;
  render();
 }
 return {index,mount,count:answer=>new Set(links(answer).map(groupId)).size};
})();
