// 公開要約の読書リスト。しおり・閲覧履歴や比較メモとは独立。
const shelf42=(()=>{
 const key='mp-reading42';
 const blank=()=>({items:[],cursor:'',large:false});
 const valid=d=>d&&Array.isArray(d.items)&&d.items.every(r=>r&&typeof r.id==='string'&&r.id.length<=100&&Number.isSafeInteger(r.done)&&r.done>=0&&r.done<100000&&typeof r.again==='boolean')&&new Set(d.items.map(r=>r.id)).size===d.items.length&&typeof d.cursor==='string'&&typeof d.large==='boolean';
 const available=p=>p&&!p.sub&&p.sum;
 const paper=id=>{const p=BY_ID.get(id);return available(p)?p:null};
 const pool=NEWEST.filter(available);
 const read=()=>{
  try{
   const raw=localStorage.getItem(key),d=raw===null?blank():JSON.parse(raw);
   if(valid(d))return {raw,d};
  }catch{}
  return null;
 };
 const route=()=>({page:'queue',q:'',cat:'',src:'all',limit:6,id:'',editing:'',seed:'',flip:false,deck:null});
 let ui=route();
 function start(seed){
  ui=route();
  if(paper(seed))ui.seed=seed;
 }
 function link(p){
  const xs=(read()?.d.items||[]).filter(r=>paper(r.id)),known=p&&xs.some(r=>r.id===p.id),n=xs.filter(r=>!r.done).length;
  return `<button type="button" class="btn shelf42entry" data-tools="shelf42" ${p?'data-book42="'+esc(p.id)+'"':''}>${p?(known?'読書リストで開く ›':'＋ あとで読む'):('あとで読む'+(n?'　残り'+n+'本':''))}</button>`;
 }
 const button=(k,t,id='',cls='',on)=>`<button type="button" data-rd42="${k}" data-ref42="${esc(id)}" class="${cls}" ${on==null?'':'aria-pressed="'+on+'"'}>${esc(t)}</button>`;
 const label={queue:'読む順',find:'追加',review:'復習'};
 const source={all:'すべて',fav:'しおり',seen:'閲覧履歴'};
 const row=html=>'<div class="rdRow">'+html+'</div>';
 const article=(p,line,text)=>`<section class="rdItem"><small>${esc(line)} ・ ${esc(p.cat)}</small><b>${esc(p.title)}</b>${text}</section>`;
 function open(body){
  let snap=read(),db=snap?.d||blank(),undo=null,hits=[],msg='';
  const list=()=>db.items.filter(x=>paper(x.id));
  const left=()=>list().filter(x=>!x.done);
  const done=()=>list().filter(x=>x.done).reverse().sort((a,b)=>(+b.again- +a.again)||b.done-a.done);
  const entry=id=>db.items.find(r=>r.id===id);
  const cursor=()=>left().find(r=>r.id===db.cursor)||left()[0];
  const target=()=>{
   if(ui.page!=='review')return left();
   if(!ui.id||!ui.deck)return done();
   const map=new Map(done().map(r=>[r.id,r]));
   return ui.deck.map(id=>map.get(id)).filter(Boolean);
  };
  const scroll=()=>$('stDialog').scrollTop=0;
  const info=s=>{msg=s;if($('rd42msg'))$('rd42msg').textContent=s};
  function save(fn,back=true){
   const prev=snap,saveUI={...ui};
   try{
    if(!snap)throw Error();
    if(localStorage.getItem(key)!==snap.raw){
     info('別の画面でリストが変わりました。一度閉じて開き直してください。');return false;
    }
    const fresh=JSON.parse(JSON.stringify(db));
    fn(fresh);
    if(!valid(fresh))throw Error();
    const raw=JSON.stringify(fresh);
    localStorage.setItem(key,raw);
    snap={d:fresh,raw};db=fresh;
    const badge=document.querySelector('#savedBox .shelf42entry');
    if(badge)badge.textContent='あとで読む'+(left().length?'　残り'+left().length+'本':'');
    if(back)undo={db:prev.d,ui:saveUI};
    else undo=null;
    return true;
   }catch{info('保存できません。元のリストは変更していません。ブラウザの空き容量や保存設定を確認してください。');return false}
  }
  function add(ids){
   const ids2=[...new Set(ids.filter(id=>paper(id)&&!entry(id)))];
   if(!ids2.length){info('追加できる新しい要約はありません。');return false}
   if(!save(d=>ids2.forEach(id=>d.items.push({id,done:0,again:false}))))return false;
   info(ids2.length+'本を読む順の最後に追加しました。');
   return true;
  }
  if(ui.seed){
   const id=ui.seed;ui.seed='';
   if(entry(id)){ui.page=entry(id).done?'review':'queue';ui.id=id;ui.flip=true;if(!entry(id).done&&db.cursor!==id)save(d=>{d.cursor=id},false)}
   else add([id]);
  }
  function paint(note='',keep=false){
   const y=$('stDialog').scrollTop;
   if(!ui.id)ui.deck=null;
   else if(entry(ui.id)?.done&&!ui.deck)ui.deck=done().map(r=>r.id);
   if(!entry(ui.id)||!paper(ui.id))ui.id='';
   if(ui.id)ui.page=entry(ui.id).done?'review':'queue';
   const tab=!ui.id?`<div class="rdTabs">${Object.entries(label).map(([k,t])=>button('tab',t+(k==='find'?'':(' '+(k==='queue'?left():done()).length)),k,'',k===ui.page)).join('')}</div>`:'';
   body.innerHTML=`<div id="rd42">
    ${ui.id?'':'<div class="rdTop"><h2>あとで読む</h2><button type="button" data-tools="listen58" data-from58="shelf">本棚を聴く</button></div>'}
    ${tab}<div class="rdStatus"><span id="rd42msg" role="status"></span>${undo?button('undo','元に戻す','','rdLink'):''}</div>
    <div id="rd42main"></div></div>`;
   info(!snap?'読書リストを読み込めません。既存のデータは保護しています。':note);
   if(ui.id)reader();
   else if(ui.page==='find')find();
   else inbox();
   if(keep)$('stDialog').scrollTop=y;else scroll();
  }
  function inbox(){
   const xs=target(),review=ui.page==='review';
   const n=done().filter(x=>today()-x.done>=0&&today()-x.done<7).length;
   const p=paper((review?xs[0]:cursor())?.id);
   const head=!p?`<div class="rdHero"><strong>${review?'読み終えた要約がここに並びます。':n?'読みたい要約をすべて読めました。':'次に読みたい研究を選びましょう。'}</strong>
    <p>${review?'題名を手がかりに、どんな結果だったか思い出してから答え合わせ。':'公開要約を選んで、自分のペースで1本ずつ。しおりを付けた研究からも選べます。'}</p>
    ${!review||!left().length?row(button('tab','要約を探す','find','rdMain')+button('favs','しおりから選ぶ')):button('tab','読む順へ','queue','rdMain')}</div>`:
    `<div class="rdHero"><small>${review?'もう一度を優先 ・ 題名で思い出す':db.cursor===p.id?'前回の続き':'次の1本'}</small>
    <strong>${esc(p.title)}</strong>${row(button('read',review?'復習を始める':'この要約を読む',p.id,'rdMain')+(xs.length>1?button('random','おまかせで1本'):''))}</div>`;
   $('rd42main').innerHTML=head+`<div class="rdTop"><small>${review?'復習リスト':'読む順'}　・　直近7日で読了 ${n}本</small>${review&&xs.length?'<small>もう一度　'+xs.filter(r=>r.again).length+'本</small>':''}</div>`+
    xs.slice(0,ui.limit).map((r,i)=>{
     const p=paper(r.id),active=ui.editing===r.id;
     const buttons=button('read',review?'思い出す':'読む',r.id,'rdSoft')+button('edit',active?'閉じる':review?'整理':'順番・整理',r.id,'rdLink',active);
     const edit=!active?'':row((review?button('reset','読む順に戻す',r.id):
      (i>0?button('top','先頭へ',r.id)+button('up','↑ 1つ',r.id):'')+(i+1<xs.length?button('down','↓ 1つ',r.id)+button('last','最後へ',r.id):''))+button('remove','リストから外す',r.id,'rdLink'));
     return article(p,review?dstr(r.done)+'に読了'+(r.again?' ・ もう一度':''):String(i+1).padStart(2,'0'),row(buttons)+edit);
    }).join('')+(xs.length>ui.limit?button('more','続きを表示','','rdWide'):'');
  }
  function find(){
   $('rd42main').innerHTML=`<p>しおりや閲覧履歴はそのまま。公開要約を追加します。</p>
   ${row(Object.entries(source).map(([k,t])=>button('source',t,k,'rdFilter',k===ui.src)).join(''))}
   <input type="search" id="rd42q" aria-label="公開要約を検索" maxlength="80" value="${esc(ui.q)}" placeholder="題名・要約・著者・DOI">
   <div class="rdTop"><select id="rd42cat" aria-label="分野で絞る">${['',...CAT_ORDER].map(c=>`<option value="${esc(c)}" ${ui.cat===c?'selected':''}>${esc(c||'全分野')}</option>`).join('')}</select>
   ${button('clear','条件解除','','rdLink')}</div>
   <div id="rd42hits"></div>`;
   $('rd42q').oninput=e=>{ui.q=e.target.value;ui.limit=6;search()};
   $('rd42cat').onchange=e=>{ui.cat=e.target.value;ui.limit=6;search()};
   search();
  }
  function search(){
   ensureIndex();
   const source=ui.src==='all'?pool:[...(ui.src==='fav'?FAV:READ)].reverse().map(paper).filter(Boolean);
   const terms=norm(ui.q).trim().split(/\s+/).filter(Boolean);
   const known=new Set(db.items.map(r=>r.id));
   hits=source.filter(p=>(!ui.cat||ui.cat===p.cat)&&terms.every(w=>p._hay.includes(w)));
   const n=hits.filter(p=>!known.has(p.id)).length;
   $('rd42hits').innerHTML=`<div class="rdTop"><small>${hits.length}本</small>${n>1?button('batch','未追加の上から'+Math.min(n,3)+'本を追加','','rdSoft'):''}</div>`+
    hits.slice(0,ui.limit).map(p=>article(p,p.date.replace(/-/g,'/'),row(button('preview','要約',p.id,'rdLink')+
     (known.has(p.id)?button('tab',entry(p.id).done?'復習にあります':'読む順にあります',entry(p.id).done?'review':'queue'):button('add','＋ 追加',p.id,'rdSoft')))+`<p hidden>${esc(p.sum)}</p>`)).join('')+
     (!hits.length?'<p>一致する公開要約はありません。条件を変えてみましょう。</p>':'')+(hits.length>ui.limit?button('more','続きを表示','','rdWide'):'');
  }
  function reader(){
   const p=paper(ui.id),r=entry(ui.id),xs=target(),i=xs.findIndex(x=>x.id===p.id),review=!!r.done;
   const revealed=!review||ui.flip;
   $('rd42main').innerHTML=`<div class="rdTop">${button('list','‹ '+label[ui.page],'','rdLink')}<small>${i+1} / ${xs.length}本</small>${button('font','大きな字','','rdSoft',db.large)}</div>
    <progress max="${xs.length}" value="${i+1}" aria-label="読んでいる位置"></progress>
    <div class="rdRead ${db.large?'rdLarge':''}">
    <small>${esc(p.cat)} ・ ${esc(p.design)}　${esc(STARS[p.ev]||'')}</small>
    <h2>${esc(p.title)}</h2>
    ${revealed?`<p>${esc(p.sum)}</p>`:'<p>どんな結果だったか、思い出してみましょう。</p>'}
    </div>
    ${!revealed?button('reveal','要約で答え合わせ','','rdMain rdWide'):review?
     row(button('again','もう一度','','rdSoft')+button('got','思い出せた','','rdMain')):
     button('finish','読了して'+(xs.length>1?'次へ':'一覧へ'),'','rdMain rdWide')}
    ${xs.length>1?row((i>0?button('prev','‹ 前の1本','','rdLink'):'')+(i+1<xs.length?button('next','次の1本 ›','','rdLink'):'')+(review?'':button('defer','後回し','','rdLink'))):''}
    ${revealed?`<details><summary>出典・読み比べ・実践メモ</summary><p>${esc(p.date)} 公開の投稿要約です。対象や条件、限界は元の論文で確認してください。</p>
    ${p.ref?`<p>${esc(p.ref)}</p>`:''}
    ${p.doi?`<a href="https://doi.org/${esc(encodeURI(p.doi))}" target="_blank" rel="noopener noreferrer">DOI　${esc(p.doi)} ↗</a>`:''}
    <button class="btn rdWide" type="button" data-tools="learn38" data-seed38="${esc(p.id)}">この研究を見比べる・メモする</button></details>`:''}`;
  }
  function show(id){
   if(!entry(id)||!paper(id))return;
   if(!entry(id).done&&db.cursor!==id&&!save(d=>{d.cursor=id},false))return;
   ui.id=id;ui.flip=false;ui.editing='';paint();
  }
  body.onclick=e=>{
   const b=e.target.closest('[data-rd42]');if(!b)return;
   const {rd42:k,ref42:id}=b.dataset;
   const xs=target(),now=ui.id,at=xs.findIndex(x=>x.id===(now||id));
   switch(k){
    case 'tab':case 'favs':
     if(k==='favs'){ui.src='fav';ui.cat='';ui.q=''}
     ui.page=k==='favs'?'find':id;ui.limit=6;ui.editing='';return paint();
    case 'list':ui.id='';ui.limit=Math.max(6,at+1);return paint();
    case 'source':ui.src=id;ui.limit=6;return paint();
    case 'clear':ui.src='all';ui.q='';ui.cat='';ui.limit=6;return paint();
    case 'more':ui.limit+=10;return paint('',true);
    case 'preview':{
     const text=b.closest('section').querySelector('p');text.hidden=!text.hidden;
     b.textContent=text.hidden?'要約':'閉じる';b.setAttribute('aria-expanded',!text.hidden);return;
    }
    case 'batch':case 'add':
     if(add(k==='add'?[id]:hits.filter(p=>!entry(p.id)).slice(0,3).map(p=>p.id))){
      if(k==='batch'){ui.page='queue';ui.limit=6}
      paint(msg,k==='add');
     }
     return;
    case 'edit':ui.editing=ui.editing===id?'':id;return paint('',true);
    case 'read':return show(id);
    case 'random':return show(xs[Math.floor(Math.random()*xs.length)].id);
    case 'prev':case 'next':return show(xs[at+(k==='next'?1:-1)]?.id);
    case 'font':
     if(save(d=>{d.large=!d.large},false))paint();return;
    case 'reveal':ui.flip=true;return paint();
    case 'undo':{
     if(!undo)return;
     const previous=undo;
     if(save(d=>Object.assign(d,previous.db),false)){ui=previous.ui;paint('元に戻しました。')}
     return;
    }
    case 'again':case 'got':{
     // 並びを変えた後も、この回の未確認の要約だけを次に出す。
     const next=xs[at+1]?.id;
     if(save(d=>{d.items.find(x=>x.id===now).again=k==='again'})){
      ui.id=next||'';ui.flip=false;paint(k==='again'?'次の復習で優先します。':'復習しました。');
     }
     return;
    }
    case 'finish':case 'defer':case 'reset':case 'remove':case 'top':case 'up':case 'down':case 'last':{
     if(at<0)return;
     const order=xs.map(r=>r.id),key=order[at],next=order[at+1]||order[0];
     if(!save(d=>{
      const from=d.items.findIndex(r=>r.id===key),r=d.items[from];
      if(k==='finish'){r.done=today();d.cursor=next===key?'':next;return}
      d.items.splice(from,1);
      if(k==='remove'){if(key===d.cursor)d.cursor='';return}
      if(k==='reset'){r.again=false;r.done=0;d.items.push(r);return}
      if(k==='last'||k==='defer')d.items.push(r);
      else if(k==='top')d.items.unshift(r);
      else{
       const n=d.items.findIndex(x=>x.id===order[at+(k==='up'?-1:1)]);
       d.items.splice(n+(k==='down'?1:0),0,r);
      }
      d.cursor=k==='defer'?next:'';
     }))return;
     ui.id=((k==='finish'&&key!==next)||k==='defer')?next:'';
     ui.editing='';
     if(k==='reset')ui.page='queue';
     return paint(({finish:'読了しました。',reset:'読む順の最後に戻しました。',remove:'読書リストから外しました。',defer:'最後に回しました。'})[k]||'読む順を変えました。');
    }
   }
  };
  paint(msg);
 }
 return {start,link,open,next58:()=>(read()?.d.items||[]).filter(r=>!r.done).map(r=>paper(r.id)).filter(Boolean)};
})();
