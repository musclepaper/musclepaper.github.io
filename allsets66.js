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
      chunk={idx:blocks,seq:seq+1,order:order+1,title,lines,more:a.i>1,items:[],head:startSize};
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
 // 1セットずつ読める詳細版と同じ明細を使う。番号、追加段、アップを省略しない。
 function compact(g,detail){
  const groups=[];
  for(const page of detail.pages)for(const part of page.groups){
   if(part.more)groups.at(-1).items.push(...part.items);
   else groups.push({...part,items:part.items.slice()});
  }
  function arrange(px){
   const ht=px+11,head=px+21,gap=14,wide=914;
   const pages=[];
   const start=()=>{const p={groups:[],n:0,used:0};pages.push(p);return p};
   let page=start();
   g.font='800 '+px+'px '+face;
   const widths=new Map();
   function badge(s,c){
    if(!widths.has(s))widths.set(s,Math.min(wide,Math.ceil(g.measureText(s).width)+30));
    return {s,c,w:widths.get(s)};
   }
   const label=(w,r)=>w.replace(' kg','')+'×'+r;
   function rows(items){
    const out=[];
    function add(b){
     let r=out.at(-1);
     if(!r||r.w+b.w>wide){r={w:0,chips:[]};out.push(r)}
     r.chips.push(b);r.w+=b.w+9;
    }
    for(const a of items){
     const s=label(a.w,a.r);
     if(a.label==='ドロップ'){
      const words=[s,...a.extra.map(([,w,r])=>' → '+label(w,r))];
      let part=words.shift();
      for(const word of words){
       if(part&&g.measureText(part+word).width>wide-30){add(badge(part,1));part=''}
       part+=word;
      }
      add(badge(part,1));
     }else if(a.label==='補助あり')add(badge(s+' ＋補助'+a.extra[0][2],2));
     else if(a.label==='レストポーズ')add(badge(s+' ＋'+a.extra[0][0]+' '+a.extra[0][2],3));
     else add(badge(a.label==='アップ'?'アップ '+s:s,a.label==='アップ'?4:0));
    }
    return out;
   }
   for(const block of groups){
    const h=head+(block.lines.length-1)*48;
    // 長い種目だけセット単位で次の画像へ。ドロップの途中では切らない。
    let from=0;
    while(from<block.items.length){
     let low=1,high=Math.min(block.items.length-from,Math.ceil(bodyHeight/ht)*10);
     while(low<high){
      const mid=Math.ceil((low+high)/2);
      if(h+rows(block.items.slice(from,from+mid)).length*ht<=bodyHeight)low=mid;
      else high=mid-1;
     }
     const items=block.items.slice(from,from+low),lines=rows(items),height=h+lines.length*ht;
     if(height>bodyHeight)throw Error('set exceeds page');
     if(page.used+gap+height>bodyHeight&&page.used)page=start();
     if(page.used)page.used+=gap;
     page.groups.push({...block,items,more:from>0,rows:lines,h});
     page.n+=items.length;page.used+=height;from+=low;
    }
   }
   return {...detail,pages,px,ht,gap};
  }
  const first=arrange(42);
  if(first.pages.length===1)return first;
  const dense=arrange(34);
  return dense.pages.length<first.pages.length?dense:first;
 }
 function chart(p,plan,y,art){
  const {text,rect,ink,soft,card,muted,lime,stripes}=art;
  const {px,ht,gap}=plan;
  const extra=Math.min(65,(bodyHeight-p.used)/p.groups.length);
  for(const [i,b] of p.groups.entries()){
   const height=b.h+ht*b.rows.length+extra;
   rect(54,y,972,height,card,21);
   const top=y+extra*.35;
   text(pad(b.idx),114,top+30,35,82,lime,'center',true);
   b.lines.forEach((s,j)=>text(s,174,top+30+j*48,px+1,b.more?730:820,ink));
   if(b.more)text('続き',980,top+30,27,66,lime,'right');
   const start=top+b.h-8;
   for(const [n,row] of b.rows.entries()){
    let x=81;
    for(const {s,c,w} of row.chips){
     const a=start+n*ht;
     rect(x,a,w,ht-6,muted,11);
     text(s,x+w/2,a+(ht-6)/2+1,px,w-20,c===4?soft:c?stripes[c]:ink,'center');
     x+=w+9;
    }
   }
   y+=height+(i<p.groups.length-1?gap:0);
  }
  return y;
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
  text(note?(plan.entries>1?'履歴とノート・プレビュー':'手書きノート・プレビュー'):'STRENGTH    /    TRAINING LOG',183,127,note?39:31,637,note?lime:soft,'left',true);
  text('筋トレ　全セット',62,213,76,665,ink);
  rect(747,158,268,94,head,22);
  text(stamp,880,205,51,225,'#092d25','center',true);
  text((note?(plan.entries>1?'まとめて':'読み取り分'):plan.entries+'記録')+'   /   計 '+plan.sets+' セット'+(plan.warm?'（アップ '+plan.warm+' 含む）':''),67,298,36,682,soft);
  text(date||'SET BY SET',1013,298,37,254,lime,'right',true);
  const extra=Math.min(90,(bodyHeight-p.used)/(p.n+p.groups.length));
  let y=352;
  if(plan.px)y=chart(p,plan,y,{text,rect,ink,soft,card,muted,lime,stripes});
  else for(const block of p.groups){
   const hh=block.head+extra;
   const height=hh+block.items.reduce((a,z)=>a+size(z)+extra,0);
   rect(54,y,972,height,card,27);
   rect(78,y+24+extra*.36,13,block.head-45,head,6);
   const sub=(note&&plan.entries===1?'手書きノート':'記録 '+pad(block.seq))+'    /    種目 '+pad(block.order);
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
  if(plan.px)text('重量は kg　／　→ ドロップ',65,1774,32,747,lime);
  else if(note)text(plan.entries>1?'履歴とノート・プレビュー':'手書きノート・プレビュー',65,1774,35,747,lime);
  text(stamp,1012,1705,36,217,lime,'right',true);
 }
 // 読み取り済みの数字だけをその場で参照する。手書き画像、メモ、下書きの筆跡を出力しない。
 const countSets=xs=>xs.reduce((sum,[,sets])=>sum+sets.length,0);
 async function readNote(day){
  if(!isDay(day))return null;
  try{
   await ntSaving;
   if(localStorage.getItem('mp-journal73:'+day))return {error:'ノートに一時保存分があります。手書きノートで復元してから開き直してください。'};
   if(nt37Unwritten.has(day))return {error:'端末に残せていないノートがあります。手書きノートで再保存してください。'};
   const pending=!!localStorage.getItem('mp-pad73:'+day);
   const raw=await idbGet('note:'+day);
   if(!raw)return pending?{pending}:null;
   const base=nt64.archiveForStory(raw);
   if(!base||nt32Groups(base.rows).error)return {error:'ノートに未確認の行があります。手書きノートで確認してから開き直してください。'};
   const xs=ntItems(base.rows).xs;
   if(!xs.length)return pending?{pending}:null;
   return {xs,id:base.p.id,sig:base.p.sig,pending};
  }catch{return {error:'手書きノートを読み込めませんでした。履歴だけを表示します。'}}
 }
 // 対応をIDと保存時の内容で確認できた場合だけ、旧版の代わりにノートを置く。
 function combine(day,source,note){
  const entries=source.filter(x=>x.d===day),saved=pick(entries,day);
  const normal={saved};
  if(!note?.xs?.length||note.error)return {...normal,hint:note?.error};
  const {xs,id,sig}=note;
  const matches=id?entries.map((e,i)=>e.id===id?i:-1).filter(i=>i!==-1):[];
  const hasId=matches.length===1&&source.filter(e=>e.id===id).length===1;
  const k=hasId?matches[0]:-1;
  const same=JSON.stringify(xs);
  const exact=block=>JSON.stringify(block)===same;
  const message='同じセットが含まれるため、履歴とノートを分けて表示します。';
  if(k>=0&&exact(saved[k]))return {...normal,only:[xs],hint:'ノート反映済み。重複して加算しません。'};
  if(!saved.length)return {saved,only:[xs]};
  const separate={saved,only:[xs]};
  if(id&&(k<0||JSON.stringify(saved[k])!==sig))return {...separate,hint:'対応する履歴が変わったため、どちらかを選んでください。'};
  const keys=items=>items.flatMap(([n,sets])=>sets.map(s=>JSON.stringify([n,s])));
  // 既存の履歴とセットが部分一致するときは勝手に足し合わせない。
  if(k<0){
   const known=new Set(saved.flatMap(keys));
   if(keys(xs).some(s=>known.has(s)))return {...separate,hint:message};
  }
  const both=saved.slice();
  if(k<0)both.push(xs);
  else both[k]=xs;
  return {...separate,both,hint:k<0?'「まとめて」で履歴とノートを一緒に載せられます。':'「まとめて」では、対応する履歴を今のノートに差し替えます。'};
 }
 function open(day){return show(day,null)}
 function openNote(xs,day){
  const copy=Array.isArray(xs)?JSON.parse(JSON.stringify(xs)):[];
  const page=ntD===day&&ntP&&JSON.stringify(ntItems().xs)===JSON.stringify(copy)?ntP:null;
  return show(day,{xs:copy,id:page?.id||'',sig:page?.sig||''});
 }
 function show(day,noteBook){
  const direct=!!noteBook;
  if(document.getElementById('allsets66'))return false;
  const root=document.createElement('dialog');
  root.id='allsets66';root.setAttribute('aria-labelledby','a66Title');
  const $a=s=>root.querySelector('#a66'+s);
  root.innerHTML=`
   <div class="a66Header"><h2 id="a66Title">${direct?'手書きノート・プレビュー':'1日の全セット'}</h2>
   <button type="button" autofocus id="a66Close">閉じる</button></div>
   <section id="a66Dates" ${direct?'hidden':''}>
    <button type="button" id="a66Older" aria-label="前の筋トレ記録日"><small>前の記録</small></button>
    <input id="a66Date" type="date" min="${isoOf(firstDay)}" max="${isoOf(today())}" aria-label="対象の筋トレ記録日">
    <button type="button" id="a66Newer" aria-label="次の筋トレ記録日"><small>次の記録</small></button>
   </section>
   <div class="d67Ribbon" id="a66Days67" hidden></div>
   <p class="a66Note" id="a66Origin" hidden></p>
   <div id="a66Empty" hidden><p id="a66Reason"></p><button type="button" id="a66Latest" hidden></button></div>
   <div id="a66Viewer" hidden>
    <div class="a73Bar"><select id="a66Source" aria-label="画像に使う記録" hidden></select>
     <select id="a66Layout" aria-label="セットの並べ方"><option value="compact">全セット一覧</option><option value="detail">1組ずつ詳細</option></select></div>
    <p id="a66Stats" role="status"></p>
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
  const sourceChoice=$a('Source'),layout=$a('Layout'),extraInfo=$a('Origin');
  let plan,records=[],snapshot='',pos=0,days=[],d=day,note=false,request=0,choices={};
  const days67=direct?null:day67.ribbon($a('Days67'),choose,[$a('Stats'),empty,root.querySelector('.a66Header')]);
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
    const sub=note?plan.entries>1?'履歴＋ノート':'手書きノート':plan.entries+'記録';
    paint(g,plan,pos,showDate.checked&&isDay(d)?brief(d):'',light.checked,note);
    pager.value=pos;
    $a('Pager').hidden=plan.pages.length===1;
    $a('Prev').disabled=pos===0;
    $a('Next').disabled=pos===plan.pages.length-1;
    $a('Stats').textContent=sub+' ・ 計'+plan.sets+'セット'+(plan.pages.length===1?'　1枚に収録':'　／　この画像 '+page.n+'セット');
    $a('Text').textContent=(note?sub+'・プレビュー\n':'')+
     page.groups.map(b=>(note&&plan.entries===1?'':'記録 '+b.seq+' ／ ')+'種目 '+b.order+'　'+b.title+(b.more?'（続き）':'')+'\n'+
      b.items.map(a=>pad(a.i)+'　'+a.label+'　'+a.w+' × '+a.r+a.extra.map(([k,w,r])=>'\n　↳ '+k+'　'+w+' × '+r).join('')).join('\n')).join('\n\n');
    $a('Privacy').textContent=(plan.pages.length>1?'全'+plan.pages.length+'枚。矢印で送って各画像を保存。':'')+
     (plan.custom?(names.checked?'自作名に個人情報がないか確認を。':'自作名は番号で表示中。'):'')+
     '写真・メモ・未確定の筆跡や入力中の数字は含みません。自動投稿なし。';
    $a('NameOpt').hidden=!plan.custom;
    $a('DayOpt').hidden=!isDay(d);
    canvas.setAttribute('aria-label','プレビュー '+(pos+1)+' 枚目、全 '+plan.pages.length+' 枚');
    save.textContent=plan.pages.length>1?(pos+1)+'枚目を保存':'PNGを保存';
    viewer.hidden=false;empty.hidden=true;
   }catch{fail('画像を作れませんでした。元のセットの内容を確認してください。')}
  }
  function build(anchor){
   try{
    const detail=split(g,records,names.checked);
    plan=layout.value==='compact'?compact(g,detail):detail;
    pager.replaceChildren(...plan.pages.map((p,i)=>new Option((i+1)+' / '+plan.pages.length+' 枚',String(i))));
    const found=anchor?plan.pages.findIndex(p=>p.groups.some(b=>b.seq===anchor.seq&&b.order===anchor.order&&b.items.some(a=>a.i===anchor.items[0].i))):0;
    pos=Math.max(0,found);render();
   }catch{fail('この内容を画像にできませんでした。セットを確認してください。')}
  }
  function showSource(){
   records=choices[sourceChoice.value];
   names.checked=showDate.checked=false;
   note=!!records?.length&&sourceChoice.value!=='saved';
   const caption=note?'未確定の筆跡は含みません。履歴は変更しません。':'';
   const message=choices.pending&&!note?'書きかけは除いています。手書きノートで行を追加してください。':'';
   extraInfo.textContent=[sourceChoice.value==='both'?'':choices.hint,caption,message].filter(Boolean).join(' ');
   extraInfo.hidden=!extraInfo.textContent;
   $a('Title').textContent=note&&records?.length===1?'手書きノート・プレビュー':'1日の全セット';
   if(!g){fail('この端末では画像を作成できません。');return}
   if(!records?.length){
    fail(direct?'画像にできるセットがありません。ノートの読み取りを確認してください。':
     !isDay(d)?'今日までの日付を指定してください。':'この日に画像にできるセットはありません。手書きは行を追加してから確認できます。');
    if(!direct&&days.length&&days.at(-1)!==d){
     const last=days.at(-1),button=$a('Latest');
     button.textContent=brief(last)+' の最新記録へ';button.hidden=false;
     button.onclick=()=>choose(last);
    }
    return;
   }
   build();
  }
  const stamp=(xs,book)=>JSON.stringify([xs.filter(x=>x.d===d).map(x=>[x.id,x.x.map(([n,s])=>[n,s])]),book]);
  async function choose(value){
   const ticket=++request;
   plan=null;pos=0;d=value;clear();
   zoom.setAttribute('aria-pressed','false');$a('Info').open=false;
   extraInfo.hidden=true;
   fail('この日の記録を確認しています…');
   const pages=direct?[]:await ntDays().catch(()=>[]);
   if(ticket!==request||!root.open)return;
   if(!direct){
    if(d===undefined)d=[...pages,...read().map(x=>x.d)].filter(isDay).sort((a,b)=>b-a)[0]??today();
    days67(d);
    date.value=isDay(d)?isoOf(d):'';
    $a('Older').disabled=$a('Newer').disabled=true;
   }
   const book=direct?noteBook:await readNote(d);
   if(ticket!==request||!root.open)return;
   const xs=read();
   if(!direct){
    days=Array.from(new Set([...pages.filter(isDay),...xs.map(x=>x.d)])).sort((a,b)=>a-b);
    const prev=days.filter(n=>n<d).at(-1),next=days.find(n=>n>d);
    $a('Older').disabled=!isDay(d)||prev===undefined;
    $a('Newer').disabled=!isDay(d)||next===undefined;
    $a('Older').onclick=()=>choose(prev);
    $a('Newer').onclick=()=>choose(next);
   }
   choices=direct&&!book.xs.length?{saved:[]}:combine(d,xs,book);
   choices.pending=book?.pending;
   snapshot=stamp(xs,book);
   const labels={saved:'履歴',only:'ノート',both:'まとめて'};
   const keys=['saved','only','both'].filter(k=>choices[k]?.length);
   if(choices.saved.length===1&&choices.only&&JSON.stringify(choices.saved)===JSON.stringify(choices.only))keys.splice(direct?0:1,1);
   if(choices.both?.length===1){labels.both='今のノート';keys.splice(keys.indexOf('only'),1)}
   sourceChoice.replaceChildren(...keys.map(k=>new Option(labels[k]+' '+choices[k].reduce((a,m)=>a+countSets(m),0)+'組',k)));
   sourceChoice.hidden=keys.length<=1;
   if(direct)sourceChoice.value=keys.includes('only')?'only':keys.at(-1)||'';
   showSource();
  }
  sourceChoice.onchange=showSource;
  layout.onchange=()=>build();
  function go(i){
   if(!plan||!plan.pages[i])return;
   pos=i;render();
   $a('Info').open=false;root.scrollTop=0;
  }
  async function output(longPress){
   if(!plan||!approve.checked)return;
   const ticket=request,shown=plan,page=pos;
   const book=direct?noteBook:await readNote(d);
   if(!root.open||ticket!==request||shown!==plan||page!==pos||!approve.checked)return;
   if(snapshot!==stamp(read(),book)){
    await choose(d);msg('変更を反映しました。対象・内容をもう一度ご確認ください。');return;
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
  if(!direct)date.oninput=()=>choose(Date.parse(date.value+'T00:00:00Z')/864e5);
  names.onchange=()=>build(plan?.pages[pos]?.groups[0]);showDate.onchange=light.onchange=render;
  approve.onchange=buttons;view.onclick=()=>output(true);save.onclick=()=>output(false);
  choose(day);
  return true;
 }
 return {open,openNote,readNote};
})();
