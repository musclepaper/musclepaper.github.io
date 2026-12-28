// 日別の保存済み筋トレと手書きノートを分け、記録や原稿には書き込まない。
const allsets66=(()=>{
 'use strict';
 const pad=n=>String(n).padStart(2,'0');
 const brief=d=>isoOf(d).replaceAll('-','.');
 const firstDay=18000;
 const isDay=d=>Number.isInteger(d)&&d>=firstDay&&d<=today();
 const read=()=>logs().filter(x=>x.k==='g'&&isDay(x.d));
 const pick=(xs,d)=>xs.filter(x=>x.d===d).map(x=>x.x.map(([n,ss])=>[n,ss]));
 const clean=s=>s.replace(/[\s\u0000-\u001F\u007F-\u009F\u061C\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]+/g,' ').trim();
 const face='Arial,"Yu Gothic","Hiragino Sans",sans-serif';
 const headingFont='800 43px '+face;
 const segment=globalThis.Intl?.Segmenter?new Intl.Segmenter('ja',{granularity:'grapheme'}):null;
 function wrap(g,title){
  g.font=headingFont;
  const out=[],letters=segment?Array.from(segment.segment(title),x=>x.segment):Array.from(title);
  let line='';
  for(const x of letters){
   if(line&&g.measureText(line+x).width>833){out.push(line);line=''}
   line+=x;
  }
  out.push(line);return out;
 }
 // 追加段は親セットと同じページに置く。セット数の合計には親だけを数える。
 function describe(name,[weight,value,t],idx){
  const kind=kindOf(t),unit=unitOf(name);
  const kg=v=>v>0?v+' kg':unit==='分'&&moveOf(name)?.q!=='bw'?'重量なし':'自重';
  const info={i:idx+1,label:'通常',w:kg(weight),r:value+unit,extra:[]};
  if(kind==='u')info.label='アップ';
  if(kind==='f'){
   info.label='補助あり';
   info.extra=[['補助分',kg(weight),t[1]+'回']];
  }
  if(kind==='p'){
   info.label='レストポーズ';
   info.extra=[[t[1]+'秒休憩後',kg(weight),t[2]+'回']];
  }
  if(kind==='d'){
   info.label='ドロップ';
   info.extra=t[1].map(([w,r],i)=>['ドロップ '+(i+1),kg(w),r+unit]);
  }
  return info;
 }
 const rowHeight=96,moreHeight=67,cardGap=20,bodyHeight=1254;
 const size=a=>rowHeight+moreHeight*a.extra.length;
 function split(g,records,reveal){
  const custom=new Map(),pages=[];
  let page,used=0,sets=0,blocks=0,warm=0;
  function next(){
   if(page)page.used=used;
   page={groups:[],n:0};pages.push(page);used=0;
  }
  records.forEach((moves,seq)=>{
   moves.forEach(([raw,list],order)=>{
    const fallback='自作種目 '+pad(custom.get(raw)||custom.size+1);
    if(!moveOf(raw))custom.set(raw,custom.get(raw)||custom.size+1);
    const title=(!custom.has(raw)||reveal?clean(raw):'')||fallback;
    const lines=wrap(g,title),startSize=116+51*(lines.length-1);
    const data=list.map((s,i)=>describe(raw,s,i));
    const whole=startSize+data.reduce((v,a)=>v+size(a),0);
    blocks++;
    // 入る種目を無理にページ間で分断しない。長いものだけセット単位で改ページ。
    if(!page||used+cardGap+Math.min(whole,bodyHeight)>bodyHeight)next();
    let chunk=null;
    data.forEach(a=>{
     if(chunk&&used+size(a)>bodyHeight){next();chunk=null}
     if(!chunk){
      if(startSize+size(a)>bodyHeight)throw Error('set exceeds page');
      if(used)used+=cardGap;
      chunk={seq:seq+1,order:order+1,title,lines,more:a.i>1,items:[],head:startSize};
      page.groups.push(chunk);used+=startSize;
     }
     chunk.items.push(a);used+=size(a);page.n++;sets++;
     if(a.label==='アップ')warm++;
    });
    page.used=used;
   });
  });
  return {pages,custom:custom.size,sets,blocks,warm,entries:records.length};
 }
 function paint(g,plan,pos,date,light,note){
  const p=plan.pages[pos];
  const [bg,ink,soft,card,muted,lime,edge,head]=light?
   ['#f7f5e9','#103c32','#42635a','#ffffff','#ecf4ec','#1f6849','#c6d5c8','#d5eea0']:
   ['#04231e','#fffef6','#b2d2c6','#0f3931','#16433b','#deff46','#33574e','#d7f85c'];
  const text=(s,x,y,px,width,col=ink,align='left',strong=false)=>{
   g.font=(strong?'900 ':'800 ')+px+'px '+(strong?'"Arial Black",':'')+face;
   g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.fillText(String(s),x,y,width);
  };
  const rect=(x,y,w,h,col,r=0)=>{
   g.fillStyle=col;
   if(!r||!g.roundRect){g.fillRect(x,y,w,h);return}
   g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
  };
  const lines=(x,y,w,shade,n)=>{
   g.save();g.translate(x,y);g.transform(1,0,-.38,1,0,0);
   for(let j=0;j<n;j++)rect(j*(w+9),0,w,35,shade,3);
   g.restore();
  };
  const stripes=[lime,light?'#715027':'#ffd17e',light?'#086887':'#87e2fc',light?'#884d73':'#ffb7df'];
  const stamp=pad(pos+1)+' / '+pad(plan.pages.length);
  g.clearRect(0,0,1080,1920);rect(0,0,1080,1920,bg);
  const blend=g.createLinearGradient(1022,35,578,506);
  blend.addColorStop(0,lime+'4d');blend.addColorStop(1,lime+'00');
  rect(0,0,1080,1040,blend);
  g.save();g.beginPath();g.moveTo(763,0);g.lineTo(1080,0);g.lineTo(1080,287);g.lineTo(618,287);g.closePath();g.clip();
  for(let i=0;i<32;i++){
   g.beginPath();g.moveTo(641+i*23,0);g.lineTo(491+i*23,288);g.strokeStyle=ink+'12';g.lineWidth=6;g.stroke();
  }
  g.restore();
  lines(75,108,22,lime,3);
  text(note?'手書きノート・プレビュー':'STRENGTH    /    TRAINING LOG',183,127,note?39:31,637,note?lime:soft,'left',true);
  text('筋トレ　全セット',62,213,76,665,ink);
  rect(747,158,268,94,head,22);
  text(stamp,880,205,51,225,'#092d25','center',true);
  text((note?'読み取り分':plan.entries+'記録')+'   /   計 '+plan.sets+' セット'+(plan.warm?'（アップ '+plan.warm+' 含む）':''),67,298,36,682,soft);
  text(date||'SET BY SET',1013,298,37,254,lime,'right',true);
  const extra=Math.min(90,(bodyHeight-p.used)/(p.n+p.groups.length));
  let y=352;
  for(const block of p.groups){
   const hh=block.head+extra;
   const height=hh+block.items.reduce((a,z)=>a+size(z)+extra,0);
   rect(54,y,972,height,card,27);
   rect(78,y+24+extra*.36,13,block.head-45,head,6);
   const sub=(note?'手書きノート':'記録 '+pad(block.seq))+'    /    種目 '+pad(block.order);
   text(sub,116,y+34+extra*.44,31,620,soft);
   if(block.more)text('前の画像から続き',986,y+34+extra*.44,30,271,lime,'right');
   block.lines.forEach((s,j)=>text(s,115,y+81+j*51+extra*.57,43,856,ink));
   y+=hh;
   for(const a of block.items){
    const part=rowHeight+extra,h=y+part/2,cut=part-8;
    rect(72,y,936,2,edge);
    const color=a.label==='アップ'?soft:a.label==='ドロップ'?stripes[1]:a.label==='補助あり'?stripes[2]:a.label==='通常'?stripes[0]:stripes[3];
    const px=Math.min(60,cut*.57);
    text(pad(a.i),119,h,Math.min(45,px),86,ink,'center',true);
    rect(189,h-29,225,58,muted,13);text(a.label,302,h,34,212,color,'center');
    text(a.w,722,h,px,281,ink,'right',true);
    text('×',767,h,39,52,soft,'center');
    text(a.r,983,h,px,181,lime,'right',true);
    y+=part;
    for(const [type,mass,number] of a.extra){
     rect(114,y,6,moreHeight-9,color,3);
     text(type,170,y+28,34,288,color);
     text(mass,722,y+28,38,257,ink,'right');
     text('×',767,y+28,31,44,soft,'center');
     text(number,983,y+28,38,179,ink,'right');
     y+=moreHeight;
    }
   }
   y+=cardGap;
  }
  const space=1575-y;
  if(space>196){
   // 短い記録では余白を残して、背景だけにプレートの図を描く。
   const h=space*.46,r=Math.min(317,h);
   g.save();g.translate(779,y+space*.49);g.rotate(-.22);
   for(let i=0;i<3;i++){
    g.beginPath();g.ellipse(i*85,0,r*.36,r,0,0,2*Math.PI);g.fillStyle=bg;g.fill();g.lineWidth=12;g.strokeStyle=lime+'52';g.stroke();
    g.beginPath();g.ellipse(i*85,0,r*.245,r*.74,0,0,2*Math.PI);g.strokeStyle=soft+'52';g.lineWidth=6;g.stroke();
   }
   rect(-140, -20,374,43,bg,8);rect(-140,-20,374,43,lime+'41',8);g.restore();
   text('SET',76,y+space*.5-r*.20,Math.min(120,r*.55),410,soft+'4d','left',true);
   text('BY SET',76,y+space*.5+r*.30,Math.min(120,r*.55),484,soft+'4d','left',true);
  }
  rect(62,1641,955,3,edge);
  text('マッスル論文データベース',65,1705,39,737,ink);
  if(note)text('手書きノート・プレビュー',65,1774,35,747,lime);
  text(stamp,1012,1705,36,217,lime,'right',true);
 }
 function open(day){return show(day,null)}
 // ノートの読み取り結果だけを複製し、確定した履歴とは分ける。
 function openNote(xs,day){
  const copy=Array.isArray(xs)?JSON.parse(JSON.stringify(xs)):[];
  return show(day,copy);
 }
 function show(day,noteMoves){
  const note=noteMoves!==null;
  if(document.getElementById('allsets66'))return false;
  const root=document.createElement('dialog');
  root.id='allsets66';root.setAttribute('aria-labelledby','a66Title');
  const $a=s=>root.querySelector('#a66'+s);
  root.innerHTML=`
   <div class="a66Header"><h2 id="a66Title">${note?'手書きノート・プレビュー':'1日の全セット'}</h2>
   <button type="button" autofocus id="a66Close">閉じる</button></div>
   <section id="a66Dates" ${note?'hidden':''}>
    <button type="button" id="a66Older" aria-label="前の筋トレ記録日"><small>前の記録</small></button>
    <input id="a66Date" type="date" min="${isoOf(firstDay)}" max="${isoOf(today())}" aria-label="対象の筋トレ記録日">
    <button type="button" id="a66Newer" aria-label="次の筋トレ記録日"><small>次の記録</small></button>
   </section>
   <div class="d67Ribbon" id="a66Days67" hidden></div>
   <p class="a66Note" ${note?'':'hidden'}>ノートで読み取れた分だけを表示。読み取り違いや抜けをご確認ください。履歴に登録しません。</p>
   <div id="a66Empty" hidden><p id="a66Reason"></p><button type="button" id="a66Latest" hidden></button></div>
   <div id="a66Viewer" hidden>
    <p id="a66Stats"></p>
    <div class="a66Stage">
     <button id="a66Zoom" type="button" aria-pressed="false" aria-label="画像を拡大・縮小"><canvas id="a66Canvas" width="1080" height="1920" role="img" aria-label="縦長ストーリーのプレビュー" aria-describedby="a66Text"></canvas></button>
    </div>
    <div id="a66Pager">
     <button type="button" id="a66Prev" aria-label="前の画像">‹</button>
     <select id="a66Page" aria-label="画像を選択"></select>
     <button type="button" id="a66Next" aria-label="次の画像">›</button>
    </div>
    <div class="a66Options">
     <label id="a66DayOpt"><input type="checkbox" id="a66ShowDate">日付を載せる</label>
     <label id="a66NameOpt"><input type="checkbox" id="a66Names">自作名を載せる</label>
     <label><input type="checkbox" id="a66Light">白背景</label>
    </div>
    <div class="a66Confirm">
     <label><input type="checkbox" id="a66Approve">画像を確認した</label>
     <button type="button" id="a66Save" disabled>PNGを保存</button>
    </div>
    <p class="a66Help" id="a66Privacy"></p>
    <details id="a66Info"><summary>この画像を文字で確認・長押し保存</summary>
     <p>画像はタップで拡大。アップは合計に含みます。補助・ドロップ・休憩後の追加分は元のセットと合わせて1セットです。</p>
     <p id="a66Text"></p>
     <button id="a66View" type="button" disabled>確認後、長押し用の画像を表示</button>
     <div id="a66Hold"></div>
    </details>
   </div>
   <p id="a66Msg" role="status"></p>`;
  const canvas=$a('Canvas'),g=canvas.getContext('2d'),approve=$a('Approve'),save=$a('Save'),view=$a('View');
  const date=$a('Date'),pager=$a('Page'),names=$a('Names'),showDate=$a('ShowDate'),light=$a('Light');
  const zoom=$a('Zoom'),viewer=$a('Viewer'),empty=$a('Empty'),hold=$a('Hold');
  const msg=s=>$a('Msg').textContent=s;
  const leave=()=>root.close();
  const cleanup=()=>{
   window.removeEventListener('hashchange',leave);
   window.removeEventListener('pagehide',leave);
   hold.replaceChildren();canvas.width=canvas.height=0;root.remove();
  };
  root.addEventListener('close',cleanup,{once:true});
  $a('Close').onclick=leave;
  document.body.append(root);
  try{root.showModal()}catch{cleanup();return false}
  window.addEventListener('hashchange',leave);
  window.addEventListener('pagehide',leave);
  let plan,records=[],snapshot='',pos=0,days=[],d=day;
  const days67=note?null:day67.ribbon($a('Days67'),choose,[$a('Stats'),empty,root.querySelector('.a66Header')]);
  function buttons(){
   view.disabled=save.disabled=!approve.checked||!plan;
   if(view.disabled)hold.replaceChildren();
  }
  function clear(){
   approve.checked=false;buttons();msg('');
   hold.replaceChildren();$a('Text').textContent='';
   g?.clearRect(0,0,1080,1920);
  }
  function fail(reason){
   clear();plan=null;viewer.hidden=true;empty.hidden=false;
   $a('Reason').textContent=reason;$a('Latest').hidden=true;
  }
  function render(){
   clear();
   try{
    const page=plan.pages[pos];
    const sub=note?'手書きノート':plan.entries+'記録';
    paint(g,plan,pos,showDate.checked&&isDay(d)?brief(d):'',light.checked,note);
    pager.value=pos;
    $a('Prev').disabled=pos===0;
    $a('Next').disabled=pos===plan.pages.length-1;
    $a('Stats').textContent=sub+' ・ 計'+plan.sets+'セット　／　この画像 '+page.n+'セット';
    $a('Text').textContent=(note?'手書きノート・プレビュー\n':'')+
     page.groups.map(b=>(note?'':'記録 '+b.seq+' ／ ')+'種目 '+b.order+'　'+b.title+(b.more?'（続き）':'')+'\n'+
      b.items.map(a=>pad(a.i)+'　'+a.label+'　'+a.w+' × '+a.r+a.extra.map(([k,w,r])=>'\n　↳ '+k+'　'+w+' × '+r).join('')).join('\n')).join('\n\n');
    $a('Privacy').textContent=(plan.custom?(names.checked?'自作名に個人情報がないか確認を。':'自作名は番号で表示中。'):'')+
     'メモや写真は含みません。1枚ずつ端末に保存。自動投稿なし。';
    $a('NameOpt').hidden=!plan.custom;
    $a('DayOpt').hidden=!isDay(d);
    canvas.setAttribute('aria-label','プレビュー '+(pos+1)+' 枚目、全 '+plan.pages.length+' 枚');
    save.textContent=plan.pages.length>1?(pos+1)+'枚目を保存':'PNGを保存';
    viewer.hidden=false;empty.hidden=true;
   }catch{fail('画像を作れませんでした。元のセットの内容を確認してください。')}
  }
  function build(anchor){
   try{
    plan=split(g,records,names.checked);
    pager.replaceChildren(...plan.pages.map((p,i)=>new Option((i+1)+' / '+plan.pages.length+' 枚',String(i))));
    const found=anchor?plan.pages.findIndex(p=>p.groups.some(b=>b.seq===anchor.seq&&b.order===anchor.order&&b.items.some(a=>a.i===anchor.items[0].i))):0;
    pos=Math.max(0,found);render();
   }catch{fail('この内容を画像にできませんでした。セットを確認してください。')}
  }
  function choose(value){
   plan=null;pos=0;d=value;clear();
   names.checked=showDate.checked=false;
   zoom.setAttribute('aria-pressed','false');$a('Info').open=false;
   if(note)records=noteMoves.length?[noteMoves]:[];
   else{
    const xs=read();
    days=Array.from(new Set(xs.map(x=>x.d))).sort((a,b)=>a-b);
    if(d===undefined)d=days.at(-1)??today();
    const valid=isDay(d);
    days67(d);
    date.value=valid?isoOf(d):'';
    const prev=days.filter(n=>n<d).at(-1),next=days.find(n=>n>d);
    $a('Older').disabled=!valid||prev===undefined;
    $a('Newer').disabled=!valid||next===undefined;
    $a('Older').onclick=()=>choose(prev);
    $a('Newer').onclick=()=>choose(next);
    records=valid?pick(xs,d):[];
    snapshot=JSON.stringify(records);
   }
   if(!g){fail('この端末では画像を作成できません。');return}
   if(!records.length){
    fail(note?'画像にできるセットがありません。ノートの読み取りを確認してください。':
     !isDay(d)?'今日までの日付を指定してください。':days.length?'この日には保存済みの筋トレ記録がありません。':'筋トレ記録を保存すると、ここから全セットを画像にできます。');
    if(!note&&days.length){
     const last=days.at(-1),button=$a('Latest');
     button.textContent=brief(last)+' の最新記録へ';button.hidden=false;
     button.onclick=()=>choose(last);
    }
    return;
   }
   build();
  }
  function go(i){
   if(!plan||!plan.pages[i])return;
   pos=i;render();
   $a('Info').open=false;root.scrollTop=0;
  }
  function output(longPress){
   if(!plan||!approve.checked)return;
   if(!note&&snapshot!==JSON.stringify(pick(read(),d))){
    choose(d);msg('記録の変更を反映しました。もう一度ご確認ください。');return;
   }
   try{
    const uri=canvas.toDataURL('image/png');
    if(!uri.startsWith('data:image/png;'))throw Error();
    if(longPress){
     const img=document.createElement('img');
     img.alt='長押し保存用 '+(pos+1)+' 枚目';img.src=uri;
     hold.replaceChildren(img);img.scrollIntoView({block:'nearest'});
    }else{
     const a=document.createElement('a');
     a.href=uri;a.download=(note?'note-preview-':'all-sets-')+pad(pos+1)+'-of-'+pad(plan.pages.length)+'.png';
     root.append(a);a.click();a.remove();
     msg((pos+1)+'枚目の保存を開始。保存できない場合は長押し用の画像をお試しください。');
    }
   }catch{msg('画像の出力に失敗しました。閉じてから再度お試しください。')}
  }
  zoom.onclick=()=>zoom.setAttribute('aria-pressed',zoom.getAttribute('aria-pressed')!=='true');
  $a('Prev').onclick=()=>go(pos-1);$a('Next').onclick=()=>go(pos+1);pager.onchange=()=>go(+pager.value);
  if(!note)date.oninput=()=>choose(Date.parse(date.value+'T00:00:00Z')/864e5);
  names.onchange=()=>build(plan?.pages[pos]?.groups[0]);showDate.onchange=light.onchange=render;
  approve.onchange=buttons;view.onclick=()=>output(true);save.onclick=()=>output(false);
  choose(day);
  return true;
 }
 return {open,openNote};
})();
