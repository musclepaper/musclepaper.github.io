// 手書き記録と同じ日付で開く作戦ノート。筆跡は履歴の重量・回数には変換しない。
const ink35=(()=>{
 const daysKey='ink35-index',key=d=>'ink35:'+d;
 const colors=['#152e37','#d34534','#1264cd','#00816c','#ffcb36'];
 const labels=['墨','朱','青','緑','黄'];
 const sheets=['方眼','罫線','セット表','プール','HYROX','無地'];
 const blank=(sheet=0)=>({name:'',memo:'',sheet,lines:[],rev:0});
 const clean=p=>p&&Number.isInteger(p.rev)&&typeof p.name==='string'&&typeof p.memo==='string'&&sheets[p.sheet]&&Array.isArray(p.lines)?p:blank();
 const delay=()=>Number(load('ink35-slow','3900'));
 const button=(k,t,a='')=>`<button type="button" data-ink35="${k}" ${a}>${t}</button>`;
 const entry=d=>`<div class="ink35entry">${button('open','<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 18Q3 6 10 16T21 10M5 12l2-5 6-5 3 3-6 6z"/></svg>作戦ノート')}${button('archive','過去のページ')}<select title="一行を読み取るまでの時間" aria-label="手書きの行を確定するタイミング" id="ink35delay">${[[3900,'ゆっくり'],[0,'速め'],[6500,'じっくり'],[-1,'選んで確定']].map(([k,v])=>`<option value="${k}"${delay()===k?' selected':''}>${v}</option>`).join('')}</select></div><div id="ink35last"></div>`;
 function last(){
  const out=$('ink35last');if(!out)return;
  const n=ntCur(),prev=n&&logs().filter(l=>l.k==='g'&&l.d<ntD&&l.x.some(([m])=>n===m)).sort((a,b)=>b.d-a.d)[0];
  if(!prev){out.textContent='';return}
  const ss=prev.x.find(x=>x[0]===n)[1],sets=ss.filter(s=>s[2]!=='u'&&(typeof s[2]!=='object')&&Number.isFinite(s[0])&&s[1]>0);
  out.innerHTML=`<details><summary>前回　${dstr(prev.d)}　${esc(n)}</summary><p>${esc(setText(ss,n))}</p>${sets.length?'<small>実施したセットをタップで追記</small><div>'+sets.map(([w,r],i)=>button('repeat'+i,(w?w+'×':'自重 ')+r+esc(unitOf(n)))).join('')+'</div>':''}</details>`;
  out.onclick=e=>{
   const b=e.target.closest('[data-ink35]');if(!b||!b.dataset.ink35.startsWith('repeat'))return;
   if(ntS||ntPad.length||ntCur()!==n)return ntSay('書いている行を先に確定してください。');
   const v=sets[Number(b.dataset.ink35.slice(6))];if(v)ntAdd({n:'',k:'',s:[v.slice(0,2)]});
  };
 }
 // A page and its date/title index are one transaction. Reject stale editors.
 async function write(d,item,base){
  const db=await openDb();
  return new Promise((ok,no)=>{
   const t=db.transaction('kv','readwrite'),kv=t.objectStore('kv'),page=kv.get(key(d)),idx=kv.get(daysKey);
   let error='',rev=0;
   t.oncomplete=()=>ok(rev);t.onabort=()=>no(Error(error||'保存できません。端末の空き容量をご確認ください。'));
   idx.onsuccess=()=>{
    const current=clean(page.result).rev;
    if(current!==base){error='別画面の変更を保護しました。今の内容は画像で保存してから開き直してください。';t.abort();return}
    const rows=(Array.isArray(idx.result)?idx.result:[]).filter(x=>x.d!==d);
    if(item){
     rev=Math.max(Date.now(),current+1);kv.put({...item,rev},key(d));
     rows.push({d,name:item.name,sheet:item.sheet,words:item.memo,count:item.lines.length});
    }else kv.delete(key(d));
    kv.put(rows.sort((a,b)=>b.d-a.d),daysKey);
   };
  });
 }
 const W=900,H=950;
 function paper(c,i){
  c.fillStyle='#fffcf5';c.fillRect(0,0,W,H);c.lineWidth=2;c.strokeStyle='#d8e3e4';c.fillStyle='#617782';c.font='600 27px system-ui';
  const rule=(x,y,a,b)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()};
  if(i===0||i===1)for(let y=0;y<H;y+=i?88:45){rule(0,y,W,y);if(!i)rule(y,0,y,H)}
  if(i===2){
   for(let y=85;y<H;y+=108)rule(0,y,W,y);
   [330,485,628,767].forEach(x=>rule(x,0,x,H));
   ['種目','kg','回 / 秒','余力','休憩'].forEach((t,i)=>c.fillText(t,[22,374,510,665,796][i],55));
  }
  if(i===3){
   c.fillStyle='#dbf0f5';c.fillRect(54,90,792,775);
   c.fillStyle='#25596a';c.fillText('スタート',55,58);c.fillText('ターン',758,58);
   for(let j=0;j<6;j++){
    const y=90+j*155;c.strokeStyle='#4b8d9b';c.lineWidth=5;rule(54,y,846,y);
    if(j===5)break;
    c.fillText(String(j+1),17,y+87);
    c.strokeStyle='#aecdd7';c.lineWidth=8;
    rule(106,y+77,794,y+77);[106,794].forEach(x=>rule(x,y+46,x,y+109));
   }
  }
  if(i===4){
   const st=['SkiErg','Sled Push','Sled Pull','Burpee Broad Jump','Row','Farmers Carry','Sandbag Lunges','Wall Balls'];
   c.fillText('RUN',118,55);c.fillText('種目',327,55);c.fillText('メモ',704,55);
   st.forEach((x,j)=>{const y=84+105*j;rule(22,y,878,y);c.fillText(String(j+1),35,y+61);c.fillText(x,328,y+61)});
   rule(302,20,302,925);rule(74,20,74,925);
  }
 }
 function mark(ctx,line){
  const {p,color,w,tool}=line,a=p[0],z=p.at(-1);
  ctx.save();ctx.lineWidth=w;ctx.strokeStyle=ctx.fillStyle=colors[color];ctx.lineCap=ctx.lineJoin='round';
  if(tool==='hi')ctx.globalAlpha=.39;
  ctx.beginPath();ctx.moveTo(...a);
  if(tool==='arrow'){
   const t=Math.atan2(z[1]-a[1],z[0]-a[0]),len=Math.min(Math.hypot(z[0]-a[0],z[1]-a[1])*.38,24+w);
   ctx.lineTo(...z);
   for(const s of [-.55,.55]){ctx.moveTo(...z);ctx.lineTo(z[0]-len*Math.cos(t+s),z[1]-len*Math.sin(t+s))}
  }else if(tool==='ring'){
   ctx.beginPath();ctx.ellipse((a[0]+z[0])/2,(a[1]+z[1])/2,Math.abs(z[0]-a[0])/2,Math.abs(z[1]-a[1])/2,0,0,Math.PI*2);
  }else if(p.length===1){
   ctx.arc(...a,w*.5,0,Math.PI*2);ctx.fill();ctx.restore();return;
  }else{
   for(let i=1;i<p.length-1;i++){const b=p[i],d=p[i+1];ctx.quadraticCurveTo(...b,(b[0]+d[0])/2,(b[1]+d[1])/2)}
   ctx.lineTo(...z);
  }
  ctx.stroke();ctx.restore();
 }
 function dialog(title){
  const b=document.createElement('dialog');b.className='ink35';b.setAttribute('aria-label',title);
  document.body.append(b);b.showModal();b.addEventListener('close',()=>b.remove(),{once:true});return b;
 }
 let pageQueue=Promise.resolve();
 async function open(d=today(),template=0){
  if(document.querySelector('dialog.ink35[open]')||!Number.isInteger(d)||d<18000||d>today())return;
  const box=dialog('作戦ノート'),qs=s=>box.querySelector(s);
  box.innerHTML='<p>作戦ノートを開いています…</p>';
  let data;
  try{await pageQueue;data=await idbGet(key(d))}catch{box.innerHTML='端末のノートを開けません。'+button('exit','閉じる');qs('button').onclick=()=>box.close();return}
  if(!box.open)return;
  let p=data?clean(data):blank(template),rev=p.rev,mode='pen',weight=7,color=0,stroke,who,pen=-1e5;
  let dirty=false,blocked=false,tick=0,undone=[],past=[],writing=Promise.resolve(),n=0;
  box.innerHTML=`<header>${button('exit','‹ 閉じる')}<strong>作戦ノート</strong>${button('png','画像を保存')}</header>
  <div class="ink35date"><b>${dstr(d)}</b><span id="ink35status" role="status"></span></div>
  <input id="ink35title" aria-label="ページ名" maxlength="44" placeholder="ページ名　例　最後のターン" value="${esc(p.name)}">
  <div class="ink35row"><select id="ink35sheet" aria-label="用紙">${sheets.map((t,i)=>`<option value="${i}">${t}</option>`).join('')}</select>
  ${button('back','戻す')}${button('forward','やり直す')}${button('wipe','全消し')}</div>
  <div class="ink35row">${[['pen','ペン'],['hi','蛍光'],['arrow','矢印'],['ring','囲む'],['erase','消す']].map(([k,v])=>button(k,v,'data-pen35')).join('')}</div>
  <canvas id="ink35paper" width="900" height="950" aria-label="自由に書ける紙。手書きのまま端末に保存します"></canvas>
  <div class="ink35row dots">${labels.map((t,i)=>button('c'+i,'<i style="background:'+colors[i]+'"></i>','aria-label="'+t+'" data-dot35')).join('')}<select id="ink35size" aria-label="ペンの太さ"><option value="4">細</option><option value="7" selected>中</option><option value="14">太</option></select></div>
  <textarea id="ink35memo" rows="2" maxlength="450" aria-label="作戦メモ" placeholder="言葉でも残そう。あとから検索できます。">${esc(p.memo)}</textarea>
  <small>1日1ページ。筆跡のまま保存。重量や回数は「手書きノート」で記録できます。</small>
  <div class="ink35row">${button('previous','前の作戦を複写')}${button('archive','過去のページ')}${button('delete','削除')}</div>`;
  const can=qs('canvas'),ctx=can.getContext('2d'),memo=qs('textarea'),title=qs('input'),sheet=qs('#ink35sheet'),stat=s=>qs('#ink35status').textContent=s;
  const base=document.createElement('canvas');base.width=W;base.height=H;
  const under=base.getContext('2d');
  const bg=()=>{paper(under,p.sheet);p.lines.forEach(x=>mark(under,x));ctx.drawImage(base,0,0)};
  const update=()=>{
   sheet.value=p.sheet;
   box.querySelectorAll('[data-pen35]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ink35===mode));
   box.querySelectorAll('[data-dot35]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.ink35.slice(1))===color));
   qs('[data-ink35=back]').disabled=!past.length;qs('[data-ink35=forward]').disabled=!undone.length;
   qs('[data-ink35=delete]').disabled=!rev&&!dirty;
   bg();
  };
  function flush(){
   clearTimeout(tick);
   if(!dirty||blocked)return writing;
   const id=++n,next={...p};dirty=false;stat('保存中…');
   writing=pageQueue=pageQueue.then(async()=>{
    if(blocked)return false;
    try{rev=await write(d,next,rev);if(n===id&&!dirty){stat('端末に保存済み');qs('[data-ink35=delete]').disabled=false}return true}
    catch(err){blocked=true;stat(err.message);return false}
   });
   return writing;
  }
  function schedule(){dirty=true;clearTimeout(tick);if(blocked)return;stat('編集中');tick=setTimeout(flush,245)}
  function change(lines,form=p.sheet){
   past.push([p.lines,p.sheet]);if(past.length>48)past.shift();undone=[];
   p={...p,lines,sheet:form};schedule();update();
  }
  const pos=e=>{const r=can.getBoundingClientRect();return [Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*W),Math.round(Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))*H)]};
  function removeAt(pt){
   const tmp=document.createElement('canvas');tmp.width=tmp.height=55;const c=tmp.getContext('2d',{willReadFrequently:true});
   c.translate(27-pt[0],27-pt[1]);
   for(let i=p.lines.length-1;i>=0;i--){
    mark(c,p.lines[i]);
    if(c.getImageData(0,0,55,55).data.some((x,j)=>j%4===3&&x)){change(p.lines.filter((_,j)=>i!==j));break}
   }
  }
  can.onpointerdown=e=>{
   if(e.button>0||stroke||e.pointerType==='touch'&&performance.now()-pen<1300)return;
   if(e.pointerType==='pen')pen=performance.now();
   e.preventDefault();const a=pos(e);
   if(mode==='erase')return removeAt(a);
   if(p.lines.length>=640){stat('このページは640画までです。不要な線を消してください。');return}
   stroke={tool:mode,w:mode==='hi'?weight*5:weight,color,p:[a]};who=e.pointerId;
   try{can.setPointerCapture(who)}catch{}
   mark(ctx,stroke);
  };
  can.onpointermove=e=>{
   if(!stroke||e.pointerId!==who)return;
   if(e.pointerType==='pen')pen=performance.now();
   let list=e.getCoalescedEvents?.();if(!list?.length)list=[e];
   const s=stroke.p;
   for(const ev of list){
    const a=pos(ev),z=s.at(-1);
    if(Math.hypot(z[0]-a[0],z[1]-a[1])>=1&&s.length<2400){
     if(['ring','arrow'].includes(stroke.tool))s[1]=a;else s.push(a);
    }
   }
   ctx.drawImage(base,0,0);mark(ctx,stroke);
  };
  can.onpointerup=e=>{
   if(!stroke||who!==e.pointerId)return;
   can.onpointermove(e);const s=stroke;stroke=null;
   if(s.p.length>1||!['ring','arrow'].includes(s.tool))change([...p.lines,s]);else bg();
  };
  can.onpointercancel=can.onlostpointercapture=e=>{if(stroke&&who===e.pointerId){stroke=null;bg()}};
  function image(){
   const c=document.createElement('canvas');c.width=W;c.height=H+225;
   const g=c.getContext('2d');g.fillStyle='#172b34';g.fillRect(0,0,W,c.height);g.fillStyle='#ffda43';g.font='bold 28px system-ui';g.fillText(isoOf(d)+'    /    '+sheets[p.sheet],34,48);
   g.fillStyle='#ffffff';g.font='bold 40px system-ui';g.fillText(p.name||'作戦ノート',34,108,830);g.drawImage(base,0,145);
   g.fillStyle='#ffffff';g.font='bold 25px system-ui';g.fillText('MUSCLE PAPER     /     作戦ノート',34,c.height-29);
   c.toBlob(blob=>{
    if(!blob){stat('画像を作成できませんでした。');return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='note-'+isoOf(d)+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    if(!blocked)stat('画像は日付・ページ名と筆跡のみです。');
   });
  }
  async function close(){
   if(stroke)return false;
   await flush();if(blocked&&!confirm('未保存の変更があります。画像で残しましたか？ 破棄して閉じますか？'))return false;
   box.close();return true;
  }
  sheet.onchange=()=>change(p.lines,+sheet.value);
  qs('#ink35size').onchange=e=>weight=+e.target.value;
  title.oninput=memo.oninput=()=>{p.name=title.value;p.memo=memo.value;schedule()};
  box.oncancel=e=>{e.preventDefault();close()};
  const hide=()=>{if(document.hidden)flush()};
  addEventListener('pagehide',flush);document.addEventListener('visibilitychange',hide);
  box.addEventListener('close',()=>{flush();removeEventListener('pagehide',flush);document.removeEventListener('visibilitychange',hide)});
  box.onclick=async e=>{
   const b=e.target.closest('[data-ink35]');if(!b||stroke)return;
   const a=b.dataset.ink35;
   if(a==='exit')return close();
   if(a==='png')return image();
   if(a==='archive'){if(await close())archive();return}
   if(a==='delete'){
    if(!confirm('この日の作戦ノートだけを削除しますか？ 手書き記録やトレ履歴は残ります。'))return;
    await flush();if(blocked)return;
    try{await write(d,null,rev);box.close()}catch(err){stat(err.message)}return;
   }
   if(a==='previous'){
    try{
     const list=await idbGet(daysKey),prev=list?.find(x=>x.d<d);
     if(!prev)return stat('前の作戦ノートはありません。');
     const old=clean(await idbGet(key(prev.d)));
     if(old.rev&&(!p.lines.length||confirm('今の筆跡を前のページで置き換えますか？'))){change(old.lines,old.sheet)}
    }catch{stat('以前のページを開けませんでした。')}return;
   }
   if(b.hasAttribute('data-pen35'))mode=a;
   if(b.hasAttribute('data-dot35')){color=+a.slice(1);if(mode==='erase')mode='pen'}
   if(a==='wipe'&&p.lines.length&&confirm('このページの筆跡をすべて消しますか？'))return change([]);
   if(a==='back'||a==='forward'){
    const [from,to]=a==='back'?[past,undone]:[undone,past];
    if(!from.length)return;
    to.push([p.lines,p.sheet]);[p.lines,p.sheet]=from.pop();schedule();
   }
   update();
  };
  stat(rev?'端末に保存済み':'筆跡を自動保存');update();
 }

 async function archive(){
  const box=dialog('過去のページ');
  box.innerHTML=`<header>${button('exit','‹ 閉じる')}<b>過去のページ</b>${button('now','今日の作戦')}</header>
   <input type="search" aria-label="ページを検索" placeholder="種目名・ページ名・メモ・日付">
   <div class="ink35row">${button('all','すべて')}${button('set','手書き記録')}${button('picture','作戦ノート')}</div>
   <p role="status">この端末の記録を確認中…</p><div id="ink35results"></div>`;
  const q=box.querySelector('input'),status=box.querySelector('p'),list=box.querySelector('#ink35results');
  let all=[],filter='all',max=12,seq=0;
  const cache=new Map(),norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/\s/g,'');
  async function draw(){
   const id=++seq,show=[],w=norm(q.value);
   for(const b of box.querySelectorAll('.ink35row button'))b.setAttribute('aria-pressed',b.dataset.ink35===filter);
   for(const x of all){
    if(!box.open||id!==seq)return;
    if(filter!=='all'&&x.k!==filter)continue;
    if(x.k==='set'&&!cache.has(x.d)){
     try{
      const item=ntClean(await idbGet('note:'+x.d));
      const rows=Object.values(item.fix).filter(r=>!r.skip);
      const names=[...new Set(rows.map(r=>r.n).filter(Boolean))];
      cache.set(x.d,{name:names.join('・')||'手書きのページ',words:rows.flatMap(r=>r.s.map(a=>a.join('×'))).join('　')||'筆跡を開く'});
     }catch{cache.set(x.d,{name:'手書きのページ',words:''})}
    }
    const detail=x.k==='set'?cache.get(x.d):x;
    if(norm(isoOf(x.d)+dstr(x.d)+detail.name+detail.words).includes(w))show.push({...x,...detail});
    if(show.length>max)break;
   }
   if(id!==seq||!box.open)return;
   status.textContent=show.length?'新しい順に表示　'+Math.min(show.length,max)+'件':'該当するページはありません。';
   list.innerHTML=show.slice(0,max).map(x=>button(x.k+':'+x.d,`<small>${isoOf(x.d)}　${x.k==='picture'?'作戦 ・ '+sheets[x.sheet]:'手書き記録'}</small><b>${esc(x.name||'作戦ノート')}</b><span>${esc(x.words)}</span>`)).join('')+(show.length>max?button('more','さらに12件'):'');
  }
  q.oninput=()=>{max=12;draw()};
  box.onclick=async e=>{
   const a=e.target.closest('button')?.dataset.ink35;if(!a)return;
   if(a==='exit')return box.close();
   if(['all','set','picture'].includes(a)){filter=a;max=12;return draw()}
   if(a==='more'){max+=12;return draw()}
   const [k,d]=a.split(':');box.close();
   if(k==='now'||k==='picture')return open(Number(d)||today());
   if(k==='set'&&location.hash==='#note'){ntNow();if(!ntPad.length)await ntOpen(+d)}
  };
  try{
   await Promise.all([pageQueue,ntSaving]);
   const pics=await idbGet(daysKey);
   all=[...(Array.isArray(pics)?pics:[]).map(x=>({...x,k:'picture'})),...(await ntDays()).map(d=>({d,k:'set'}))].sort((a,b)=>b.d-a.d);
   draw();
  }catch{status.textContent='この端末では履歴を取得できません。'}
 }
 document.addEventListener('click',e=>{
  const k=e.target.closest('.ink35entry button')?.dataset.ink35;
  if(!k||!ntP)return;
  if(ntS||ntPad.length)return ntSay('書きかけの行を確定してから開いてください。');
  if(k==='open')open(ntD);if(k==='archive')archive();
 });
 document.addEventListener('change',e=>{
  if(e.target.id!=='ink35delay')return;
  if(keep('ink35-slow',e.target.value)){
   clearTimeout(ntWait);if(ntPad.length&&!ntS)ntSoon();
   ntSay(delay()===-1?'入力欄では候補を選んで確定。移動時はノートに退避します。':delay()===0?'書き終えて約2秒で確定します。':'書き終えて約'+Math.round(delay()/1000)+'秒で確定します。');
  }
 });
 return {open,delay,entry,last};
})();
