// 渡された二列だけで比較画像を作る。ラベルと記録の原文は描画しない。
const share65=(()=>{
 'use strict';
 const types={
  gym:['筋トレ','STRENGTH','セット','回'],
  swim:['水泳','SWIMMING','区間','秒'],
  hyrox:['HYROX','HYROX','区間','秒']
 };
 const pad=n=>String(n).padStart(2,'0');
 const clock=v=>{
  const h=Math.floor(v/360000),m=Math.floor(v/6000)%60,s=Math.floor(v/100)%60;
  return (h?h+':'+pad(m):m)+':'+pad(s)+'.'+pad(v%100);
 };
 const seconds=v=>Math.floor(v/100)+'.'+pad(v%100);
 const sign=v=>v<0?'−':v>0?'+':'';
 const sum=a=>a.reduce((n,v)=>n+v,0);
 function parse(x){
  if(!x||typeof x.k!=='string'||!Object.hasOwn(types,x.k)||typeof x.demo!=='boolean')return null;
  const k=x.k,timed=k!=='gym',n=x.prev?.length;
  if(!Number.isInteger(n)||n<1||n>12||x.labels!=null&&(!Array.isArray(x.labels)||x.labels.length!==n))return null;
  if(![x.prev,x.now].every(a=>Array.isArray(a)&&a.length===n&&Array.from(a).every(v=>Number.isSafeInteger(v)&&v>0)))return null;
  const prev=x.prev.slice(),now=x.now.slice(),a=sum(prev),b=sum(now);
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b))return null;
  const [sport,en,what,unit]=types[k],values=timed?clock:String;
  const change=v=>sign(v)+(timed?seconds(Math.abs(v)):String(Math.abs(v)));
  const diff=b-a,delta=now.map((v,i)=>v-prev[i]);
  const summary=sport+' '+n+what+'の合計　前回 '+values(a)+(timed?'':'回')+' → 今回 '+values(b)+(timed?'':'回')+'　差 '+change(diff)+unit;
  return {k,n,prev,now,a,b,diff,delta,timed,sport,en,what,unit,values,change,summary,demo:x.demo};
 }
 function palette(s,light){
  const pop={gym:'#e7ff48',swim:'#56defc',hyrox:'#ffa053'}[s.k];
  if(light)return {bg:'#fffcef',panel:'#f4f2e5',ink:'#092e27',soft:'#41625a',high:'#023c31',base:'#c1d0c8',accent:pop,bar:{gym:'#18724e',swim:'#057b97',hyrox:'#d45421'}[s.k]};
  return {bg:'#052822',panel:'#0c372e',ink:'#fffff6',soft:'#b2d0c6',high:pop,base:'#356055',accent:pop,bar:pop};
 }
 function helpers(g){
  function rect(x,y,w,h,fill,r=0){
   g.fillStyle=fill;
   if(!r||!g.roundRect){g.fillRect(x,y,w,h);return}
   g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));g.fill();
  }
  const oval=(x,y,a,b,c,sw=0)=>{
   g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);
   if(sw){g.strokeStyle=c;g.lineWidth=sw;g.stroke()}else{g.fillStyle=c;g.fill()}
  };
  const line=(x,y,u,v,c,sw=2)=>{
   g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=sw;g.strokeStyle=c;g.stroke();
  };
  const grad=(x,y,u,v,...cols)=>{
   const z=g.createLinearGradient(x,y,u,v);
   cols.forEach((c,i)=>z.addColorStop(i/(cols.length-1),c));return z;
  };
  const text=(str,x,y,size,w,col,align='left',heavy=false,italic=false)=>{
   g.font=(italic?'italic ':'')+(heavy?'900 ':'700 ')+size+'px '+(heavy?'"Arial Black",':'')+'Arial,"Yu Gothic","Hiragino Sans",sans-serif';
   g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(String(str),x,y,w);
  };
  return {rect,oval,line,grad,text};
 }
 // 種目ごとに図形で描いたモチーフ。画像、フォント、プロフィールを取得しない。
 function emblem(g,s,p,art){
  const {rect,oval,line,grad}=art,C=p.accent,dark='#072821',shade='#116052',light='#fbffef';
  g.save();g.translate(846,306);g.lineCap='round';
  for(let j=0;j<4;j++)oval(53,-29,141+j*43,141+j*43,p.ink+'14',2);
  for(let j=0;j<12;j++)for(let i=0;i<5;i++)oval(-138+i*18,-185+j*18,2.5,2.5,p.ink+'35');
  if(s.k==='gym'){
   g.rotate(-.52);g.scale(.91,.91);
   const metal=grad(0,-29,0,29,shade,light,'#95c7ba',shade,dark);
   const plate=(x,h,w,front)=>{
    const r=h*.39;
    const stone=grad(0,-h,0,h,C,'#739d37','#31562a','#83b137');
    oval(x-w,0,r,h,dark);rect(x-w,-h,w,h*2,stone);oval(x-w,0,r,h,stone);
    oval(x,0,r,h,front?C:'#bad739');oval(x,0,r-7,h-9,shade,3);
    oval(x,0,r*.69,h*.72,'#cde834');oval(x,0,r*.55,h*.60,C);
    oval(x,0,r*.33,h*.35,dark);
    if(front)oval(x,0,r*.29,h*.31,shade,5);
   };
   rect(-247,-24,491,48,metal);oval(-247,0,10,24,shade);oval(-247,0,6,18,dark);
   plate(-156,115,36,false);plate(-110,138,43,true);
   rect(-110,-24,236,48,metal);
   for(let j=0;j<24;j++)line(-49+j*4,14,-36+j*4,-14,'#32605590',2);
   plate(146,138,45,false);plate(190,115,35,true);
   rect(190,-24,54,48,metal);oval(244,0,12,24,'#d3ece5');oval(244,0,7,17,shade);
  }else if(s.k==='swim'){
   g.rotate(-.26);
   for(let i=0;i<3;i++){
    g.beginPath();g.moveTo(-207,108+i*23);
    for(let j=0;j<3;j++){
     const x=-207+j*148;g.bezierCurveTo(x+72,37+i*23,x+68,182+i*23,x+148,108+i*23);
    }
    g.strokeStyle=i?C+'8f':C;g.lineWidth=11;g.stroke();
   }
   oval(3,-62,169,98,C,18);oval(3,-56,170,87,shade,9);
   rect(-57,-19,112,21,C,7);
   for(const sign of [-1,1]){
    g.save();g.translate(sign*100,0);g.rotate(sign*.20);
    oval(0,12,89,69,dark);oval(0,11,88,67,'#19869a');
    oval(0,0,88,67,C);oval(0,0,75,55,dark);
    oval(0,0,69,49,grad(-52,-33,36,46,'#2477ab','#0b3b45','#2acfe3'));
    g.beginPath();g.moveTo(-48,-18);g.quadraticCurveTo(-17,-43,23,-27);g.lineWidth=9;g.strokeStyle=light;g.stroke();
    g.restore();
   }
  }else{
   g.rotate(.36);
   rect(-19,-198,38,83,dark);rect(-41,-208,82,43,C,9);
   for(let i=-2;i<3;i++)line(i*13,-198,i*13,-178,dark,5);
   g.save();g.rotate(.76);rect(-22,-177,44,57,C,6);g.restore();
   oval(0,14,157,157,dark);oval(0,5,157,157,'#bf5724');oval(0,-5,157,157,C);oval(0,-5,134,134,dark);
   g.translate(0,-5);
   for(let i=0;i<60;i++){line(0,-121,0,i%5?-115:-102,i%5?shade:light,i%5?3:6);g.rotate(Math.PI/30)}
   g.beginPath();g.arc(0,0,91,-Math.PI/2,.12);g.lineWidth=8;g.strokeStyle=C;g.stroke();
   line(0,0,87,12,C,9);line(0,-9,0,-64,light,7);oval(0,0,15,15,C);oval(0,0,6,6,dark);
  }
  g.restore();
 }
 function poster(c,s,light,detail,name){
  const g=c.getContext('2d'),p=palette(s,light),art=helpers(g);
  const {rect,line,text,grad,oval}=art,{bg,ink,soft,base,high,bar,accent}=p;
  const printTime=v=>s.values(v)+(s.timed?'':'回');
  const nameHeight=name?(Array.from(name).length>23?109:65):0;
  rect(0,0,1080,1920,bg);
  rect(0,0,1080,1920,grad(989,48,618,645,bar+'48',bar+'1b',bar+'00'));
  g.save();
  g.beginPath();g.moveTo(510,0);g.lineTo(1080,0);g.lineTo(1080,502);g.lineTo(785,502);g.closePath();
  g.clip();
  for(let i=-4;i<50;i++)line(490+i*23,0,130+i*23,565,bar+'14',4);
  g.restore();
  emblem(g,s,p,art);
  g.save();g.translate(72,147);g.transform(1,0,-.4,1,0,0);
  for(let i=0;i<3;i++)rect(31*i,-19,22,37,high,4);
  g.restore();
  text(s.k==='hyrox'?'HYROX':s.sport+'  /  '+s.en,182,148,40,394,ink,'left',true);
  if(s.demo){rect(65,194,171,68,accent,12);text('見 本',150,230,41,131,'#082d24','center',true)}
  else text('PREV   /   NOW',67,234,33,469,soft,'left',true,true);
  const amount=s.change(s.diff);
  text(amount,57,365,202,488,high,'left',true);
  const w=Math.min(g.measureText(amount).width,488);
  text(s.unit,75+w,407,62,70,high);
  text(s.n+s.what+'の合計差   /   今回 − 前回',69,488,34,573,ink);
  rect(61,555,958,175,p.panel,32);
  text('前回',104,602,33,340,soft);
  text('今回',618,602,33,340,soft);
  text(printTime(s.a),101,670,72,348,ink,'left',true);
  text(printTime(s.b),615,670,72,364,high,'left',true);
  line(482,646,564,646,bar,8);line(538,622,564,646,bar,8);line(538,670,564,646,bar,8);
  if(name){
   const raw=Array.from(name),lines=raw.length>23?[raw.slice(0,23),raw.slice(23)]:[raw];
   lines.forEach((chars,i)=>text(chars.join(''),70,773+i*44,37,932,ink));
  }
  const top=790+nameHeight;
  line(64,top-17,1016,top-17,base);
  const count=detail?s.n:1;
  const series=detail&&count>1;
  text(series?s.what+'ごとの比較':s.timed?'合計タイム':'総回数',67,top+38,41,487,ink);
  text(series?(s.timed?'タイム  /  差は秒':'回数  /  単位は回'):'合計の比較',1013,top+40,31,450,soft,'right');
  const bottom=1552,plot=top+86;
  const long=(prev,now,y,size,index)=>{
   const bound=Math.max(prev,now);
   const dx=index?168:72,usable=1005-dx;
   if(index)text(pad(index),71,y+size*.5,47,77,soft,'left',true);
   const py=size*.5;
   for(let j=0;j<2;j++){
    const v=j?now:prev;
    text(j?'今回':'前回',dx,y+py*(j+.28),39,118,soft);
    text(printTime(v),1004,y+py*(j+.28),Math.min(py*.45,119),usable-151,j?high:ink,'right',true);
    const width=v/bound*usable,thick=Math.min(45,py*.173);
    rect(dx,y+py*(j+.64),usable,thick,base+'78',8);
    rect(dx,y+py*(j+.64),width,thick,j?bar:soft,8);
   }
  };
  if(!series){
   long(s.a,s.b,plot,(bottom-plot),0);
  }else if(count===2){
   const dh=(bottom-plot)/2;
   for(let i=0;i<2;i++){
    if(i)line(64,plot+dh,1016,plot+dh,base);
    long(s.prev[i],s.now[i],plot+i*dh,dh,i+1);
   }
  }else{
   const zero=663,left=528,right=798,mid=plot+25;
   text('No.',75,mid,30,80,soft);
   text('前回',297,mid,33,160,soft,'right');
   text('今回',497,mid,33,160,soft,'right');
   text('−',left,mid,32,57,soft);text('0',zero,mid,29,57,soft,'center');text('+',right,mid,32,57,soft,'right');
   text('差',1002,mid,33,170,soft,'right');
   const origin=plot+57,step=(bottom-origin)/count;
   const max=Math.max(1,...s.delta.map(Math.abs)),px=Math.min(s.timed?43:59,step*.79);
   rect(left,origin,right-left,step*count,p.panel,16);
   line(zero,origin,zero,bottom,soft+'ba',3);
   for(let i=0;i<count;i++){
    const z=origin+i*step,y=z+step*.5,v=s.delta[i];
    const len=Math.abs(v)/max*(right-zero-8),hh=Math.min(50,step*.45);
    if(i)line(69,z,1011,z,base+'86');
    text(pad(i+1),76,y,Math.min(41,step*.69),66,soft,'left',true);
    text(s.values(s.prev[i]),297,y,px,150,ink,'right',true);
    text(s.values(s.now[i]),497,y,px,177,high,'right',true);
    if(v)rect(v<0?zero-len:zero,y-hh*.5,len,hh,v<0?ink:bar,Math.min(6,hh*.08));
    else oval(zero,y,hh*.28,hh*.28,ink);
    text(s.change(v),1003,y,px,184,v<0?ink:v>0?high:soft,'right',true);
   }
  }
  text(series&&count>=3?(s.timed?'左へ短縮 ／ 右へ延長　中央の点は同じタイム':'左へ減少 ／ 右へ増加　中央の点は同じ回数'):series?'各'+s.what+'内の大きい値を基準に表示':'棒の長さは合計に比例',67,1612,33,941,soft);
  line(65,1675,1015,1675,base);
  text('マッスル論文データベース',65,1731,39,745,ink);
  if(s.demo)text('見本',1008,1730,42,180,high,'right',true);
  else for(let i=0;i<3;i++)rect(888+i*44,1718,31,22,high,3);
 }
 function open(x){
  if(document.getElementById('share65'))return false;
  const s=parse(x);
  if(!s)return false;
  // 項目名は明示的に選ばれた場合だけ取得。渡されたラベル、日時、利用者の設定は使わない。
  const readName=()=>{
   if(typeof x.name!=='string')return '';
   const chars=Array.from(x.name.slice(0,160).replace(/[\u0000-\u001F\u007F-\u009F\u061c\u200B-\u200F\u202A-\u202E\u2066-\u2069\ufeff]/g,' ').replace(/\s+/g,' ').trim());
   return chars.length>46?chars.slice(0,45).join('')+'…':chars.join('');
  };
  const d=document.createElement('dialog');
  d.id='share65';d.setAttribute('aria-labelledby','s65Title');
  d.innerHTML=`
   <header><div><small>PNG　/　9:16　/　端末内</small><h2 id="s65Title">比較をストーリーに</h2></div><button type="button" id="s65Close">閉じる</button></header>
   <div class="in65">
    <button type="button" id="s65Zoom" aria-label="画像を大きく見る" aria-pressed="false"><canvas id="s65Canvas" width="1080" height="1920"></canvas></button>
    <div class="settings65">
     <p id="s65Totals"></p>
     <div class="themes65" role="group" aria-label="画像の配色">
      <button type="button" id="s65Dark" aria-pressed="true">深緑</button><button type="button" id="s65Light" aria-pressed="false">アイボリー</button>
     </div>
     <label ${s.n===1?'hidden':''}><input id="s65Detail" type="checkbox" checked>各${s.what}の数字も入れる</label>
     <label><input id="s65Name" type="checkbox">種目名・条件も入れる</label>
     <div id="s65Line" hidden></div>
     <small id="s65Info">画像を押すと拡大できます。${s.timed?'各タイムは分:秒.百分の一秒で表示し、1時間以上は先頭に時間も付きます。':''}</small>
     <div class="actions65">
      <button type="button" id="s65Save">PNGを保存</button>
      <button type="button" id="s65View" aria-expanded="false">長押し用に表示</button>
     </div>
     <small id="s65Status" role="status"></small>
     <div id="s65Long"></div>
    </div>
   </div>`;
  const q=k=>d.querySelector('#s65'+k),c=q('Canvas');
  const short=(s.demo?'見本　':'')+s.summary;
  q('Totals').textContent=short;
  let light=false,ready=false,large=false;
  function clear(){
   q('Long').replaceChildren();q('View').setAttribute('aria-expanded','false');q('View').textContent='長押し用に表示';
  }
  function update(){
   ready=false;clear();
   const name=q('Name').checked?readName():'';
   q('Line').hidden=!q('Name').checked;
   q('Line').textContent=name?'画像に入る文字　'+name+'　／　個人情報がないか確認してください。':q('Name').checked?'追加できる文字がありません。':'';
   q('Dark').setAttribute('aria-pressed',String(!light));
   q('Light').setAttribute('aria-pressed',String(light));
   c.setAttribute('aria-label',short+(name?'　'+name:''));
   q('Status').textContent=s.demo?'見本と表示して保存します。自動投稿しません。':'送信や投稿は行いません。保存前に内容をご確認ください。';
   try{poster(c,s,light,q('Detail').checked,name);ready=true}
   catch{c.width=1080;q('Status').textContent='画像を作れません。画面を閉じてもう一度お試しください。'}
   q('Save').disabled=q('View').disabled=!ready;
  }
  function output(download){
   if(!d.open||!ready)return;
   if(!download&&q('Long').firstChild){clear();return}
   try{
    const src=c.toDataURL('image/png');
    if(!src.startsWith('data:image/png'))throw Error();
    if(download){
     const a=document.createElement('a');a.download=s.demo?'training-comparison-sample.png':'training-comparison.png';a.href=src;a.click();
     q('Status').textContent='保存できないときは「長押し用に表示」をお試しください。';
    }else{
     const img=document.createElement('img');img.alt='比較画像を長押しで保存';img.width=1080;img.height=1920;img.src=src;
     q('Long').replaceChildren(img);q('View').setAttribute('aria-expanded','true');q('View').textContent='長押し用を閉じる';
     q('Status').textContent='下の画像を長押しして保存してください。';img.scrollIntoView({block:'center'});
    }
   }catch{q('Status').textContent='書き出しに失敗しました。空き容量や端末の保存設定を確認してください。'}
  }
  function close(){
   if(d.open)d.close();
   window.removeEventListener('hashchange',close);window.removeEventListener('pagehide',close);
   document.removeEventListener('visibilitychange',privacy);
   ready=false;c.width=c.height=1;d.replaceChildren();d.remove();x=null;
  }
  function privacy(){
   if(document.hidden&&d.open&&q('Name').checked){q('Name').checked=false;update()}
  }
  q('Dark').onclick=()=>{light=false;update()};
  q('Light').onclick=()=>{light=true;update()};
  q('Detail').onchange=q('Name').onchange=update;
  q('Zoom').onclick=()=>{
   large=!large;d.classList.toggle('large65',large);
   q('Zoom').setAttribute('aria-pressed',String(large));
   q('Zoom').setAttribute('aria-label',large?'画像を元の大きさに戻す':'画像を大きく見る');d.scrollTop=0;
  };
  q('Save').onclick=()=>output(true);q('View').onclick=()=>output(false);
  q('Close').onclick=close;
  d.oncancel=e=>{e.preventDefault();close()};
  d.onclose=()=>{if(d.isConnected)close()};
  window.addEventListener('hashchange',close);
  window.addEventListener('pagehide',close);
  document.addEventListener('visibilitychange',privacy);
  document.body.append(d);update();d.showModal();return ready;
 }
 return {open};
})();
