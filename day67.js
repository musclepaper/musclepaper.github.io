// 保存日を動かす範囲だけに限定。タブやボタンの動作、縦スクロール、ピンチは奪わない。
const day67=(()=>{
 'use strict';
 const MIN=18000,hooks=new WeakMap();
 const valid=d=>Number.isInteger(d)&&d>=MIN&&d<=today();
 const button=(go,label,aria,disabled=false)=>'<button type="button" data-d67-go="'+go+'" aria-label="'+aria+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
 const yesterday=()=>button('yesterday','‹ 昨日','昨日の記録を見る');
 const toToday=()=>button('today','今日','今日に戻る');
 const title=d=>(new Date(864e5*d).getUTCFullYear()!==new Date(864e5*today()).getUTCFullYear()?isoOf(d).slice(0,4)+'/':'')+dstr(d);
 const brief=d=>d===today()?'今日':d===today()-1?'昨日':d===today()-2?'一昨日':'';
 function head(d,busy=false){
  return yesterday()+'<span class="d67Stamp">'+dstr(d)+(busy?'　進行中':'')+'<small>左右に払って日付移動</small></span>';
 }
 function controls(d){
  const now=today(),ok=valid(d),current=now===d;
  return button('prev',current?'‹ 昨日':'‹ 前日','前日へ',!ok||d<=MIN)+
   '<span class="d67Axis" aria-live="polite">'+(ok?brief(d)||'選択日':'日付を選択')+'<small>左右で移動</small></span>'+
   (ok&&d<now-1?button('yesterday','昨日','昨日へ'):'')+
   (!current?toToday():'')+
   button('next','翌日 ›','翌日へ',!ok||current);
 }
 function delta(d,k){
  if(k==='today')return today();
  if(k==='yesterday')return today()-1;
  if(k==='next'||k==='prev')return d+(k==='prev'?-1:1);
  return +k;
 }
 function ribbon(el,select,zones=[]){
  const state={get:()=>state.d,set:select,visible:()=>!el.hidden&&!el.closest('[hidden]')};
  [el,...zones].forEach(node=>bind(node,state));
  return (d,hidden=false)=>{
   el.hidden=hidden;
   if(state.d===d&&state.day===today())return;
   state.d=d;state.day=today();
   el.innerHTML=controls(d);
  };
 }
 function bind(el,state){
  hooks.set(el,state);
  el.setAttribute('data-d67-zone','');
 }
 function details(d,sport){
  const xs=logs(),hs=hyLogs(),gym=xs.filter(l=>l.k==='g'&&l.d===d),swim=xs.filter(l=>l.k==='s'&&l.d===d),race=hs.filter(l=>l.d===d);
  const num=gym.reduce((a,l)=>a+l.x.reduce((s,m)=>s+real(m[1]).length,0),0);
  const sports=[gym.length&&'gym',swim.length&&'swim',race.length&&'hyrox'].filter(Boolean);
  const key=[...new Set([sport,...sports])].find(k=>sports.includes(k)&&story31.results(k,d).lines.length);
  const prev=[...xs,...hs].reduce((a,l)=>l.d>=MIN&&l.d<d?Math.max(l.d,a):a,0);
  const saved=gym.length+swim.length+race.length;
  const links='<button type="button" data-tools="day32" data-d32="'+d+'">'+(saved?'詳しく見る':'履歴カレンダー')+'</button>'+
   (key?'<button type="button" data-tools="story" data-s31="'+key+'" data-d32="'+d+'">'+({gym:'筋トレ',swim:'水泳',hyrox:'HYROX'})[key]+'を画像に</button>':
    !saved&&prev?button(String(prev),'前の記録','前の記録日へ'):'');
  const again=gym.length&&sport==='gym'&&!draft()?'<button type="button" data-again68="'+d+'">この日の種目を選んで始める　›</button>':'';
  // Include the exercise names, not just a count. Avoid private notes in home previews.
  const exercises=[...new Set(gym.flatMap(l=>l.x.map(m=>m[0])))];
  const first=exercises.slice(0,2).map(esc).join('・')+(exercises.length>2?' ほか'+(exercises.length-2)+'種目':'');
  const dist=swim.reduce((total,s)=>total+(s.dist||0),0);
  const facts=[gym.length?'筋トレ '+gym.length+'件・'+num+'セット（アップ除く）'+(first?'<br>'+first:''):'',swim.length?'水泳 '+swim.length+'件'+(dist?' ・ '+dist+'m':''):'',race.length?'HYROX '+race.length+'件'+(race.length===1?' ・ '+hyC(Math.round(race[0].t)):''):''].filter(Boolean);
  return '<div class="d67Ribbon">'+controls(d)+'</div>'+
   '<div class="d67Facts" aria-live="polite"><b>'+esc(title(d))+'　保存した記録</b><p>'+(facts.join('<br>')||'この日に保存した練習はありません。')+'</p></div>'+
   '<div class="d67Links">'+links+again+'</div>';
 }
 function browse(card,d){
  const old=card.querySelector(':scope > .d67Read');
  const summary=card.closest('.plan48')?.querySelector('summary');
  if(d===today()){
   if(+card.dataset.d67Base!==today()){
    if(card.closest('#today'))drawToday();else drawLog();
    return;
   }
   old?.remove();card.classList.remove('d67Past');delete card.dataset.d67Selected;
   if(summary&&summary.dataset.d67Label){
    summary.querySelector('span').textContent=summary.dataset.d67Label;
    summary.firstChild.data='今日の提案';delete summary.dataset.d67Label;
   }
   return;
  }
  const el=old||document.createElement('div');
  el.className='d67Read';
  el.innerHTML=details(d,card.dataset.d67Card);
  if(!old)card.prepend(el);
  card.classList.add('d67Past');card.dataset.d67Selected=d;
  if(summary){
   const span=summary.querySelector('span');
   if(!old)summary.dataset.d67Label=span.textContent;
   summary.firstChild.data='日別の記録';span.textContent=title(d);
  }
 }
 function navigate(zone,key,focus){
  const state=hooks.get(zone),card=zone.hasAttribute('data-d67-card');
  if(!zone.isConnected||zone.closest('[hidden]')||(!card&&(!state||!state.visible())))return;
  const old=card?Number(zone.dataset.d67Selected||zone.dataset.d67Base):state.get();
  const d=delta(old,key);
  if(!valid(d)||d===old)return;
  if(card)browse(zone,d);else state.set(d);
  if(focus&&zone.isConnected){
   const find=k=>[...zone.querySelectorAll('[data-d67-go="'+k+'"]:not(:disabled)')].find(e=>e.getClientRects().length);
   (find(key)||find('today')||find('prev')||find('yesterday'))?.focus({preventScroll:true});
  }
 }
 const select='[data-d67-zone],[data-d67-card]';
 document.addEventListener('click',e=>{
  const button=e.target.closest?.('[data-d67-go]'),zone=button?.closest(select);
  if(zone&&!button.disabled)navigate(zone,button.dataset.d67Go,e.detail===0);
 });
 const exclude='button,a,input,select,label,textarea,summary,video,audio,canvas,iframe,svg,[contenteditable],[role="button"],[role="slider"],[draggable=true],.scroll,.tscroll,table';
 let drag=null;
 const listen=(k,f)=>document.addEventListener(k,f,{passive:true,capture:true});
 function start(e){
  drag=null;
  if(e.touches.length!==1||e.defaultPrevented||e.target.closest?.(exclude))return;
  const zone=e.target.closest?.(select);
  if(!zone||zone.closest('[hidden]')||document.querySelector('dialog[open]')&&!zone.closest('dialog[open]'))return;
  const p=e.touches[0];
  if(p.clientX<=34||p.clientX>=innerWidth-34||window.visualViewport?.scale>1.05)return;
  for(let n=e.target;n&&n!==zone;n=n.parentElement){
   if(n.scrollWidth>n.clientWidth+3&&/auto|scroll/.test(getComputedStyle(n).overflowX))return;
  }
  const frame=zone.closest('dialog')||document.scrollingElement;
  drag={zone,x:p.clientX,y:p.clientY,t:e.timeStamp,id:p.identifier,frame,scroll:frame.scrollTop};
 }
 function move(e){
  if(!drag)return;
  const p=e.touches[0];
  if(e.touches.length!==1||p.identifier!==drag.id||Math.abs(p.clientY-drag.y)>Math.max(13,Math.abs(p.clientX-drag.x)*.68))drag=null;
 }
 function finish(e){
  const a=drag;drag=null;
  if(!a||e.defaultPrevented||e.touches.length||e.changedTouches.length!==1||e.timeStamp-a.t>780)return;
  const p=e.changedTouches[0],dx=p.clientX-a.x,dy=p.clientY-a.y;
  if(p.identifier!==a.id||Math.abs(a.frame.scrollTop-a.scroll)>6||Math.abs(dx)<52||Math.abs(dx)<Math.abs(dy)*1.8)return;
  navigate(a.zone,dx>0?'prev':'next',false);
 }
 listen('touchstart',start);listen('touchmove',move);listen('touchend',finish);
 listen('touchcancel',()=>{drag=null});
 window.addEventListener('pagehide',()=>{drag=null});
 return {head,bind,ribbon};
})();
