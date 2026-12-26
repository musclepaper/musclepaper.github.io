// Vertical stories. Everything, including any imported clip, is processed in this tab.
const movie32=(()=>{
 const W=720,H=1280,FPS=24;
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3;
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 // A video-only ISO BMFF file. H.264 Baseline in presentation order, AVC length-prefixed packets.
 function mp4(samples,config){
  const u8=(...a)=>new Uint8Array(a),z=n=>new Uint8Array(n),u16=n=>u8(n>>8,n),u32=n=>u8(n>>>24,n>>>16,n>>>8,n);
  const ascii=s=>new TextEncoder().encode(s);
  const cat=(...args)=>{const a=args.map(x=>typeof x==='string'?ascii(x):x),b=z(a.reduce((s,x)=>s+x.length,0));let i=0;for(const x of a){b.set(x,i);i+=x.length}return b};
  const box=(name,...fields)=>{const a=cat(...fields);return cat(u32(8+a.length),name,a)};
  const full=(n,flags,...a)=>box(n,u32(flags),...a);
  const matrix=cat(u32(65536),z(12),u32(65536),z(12),u32(0x40000000));
  const ftyp=box('ftyp','isom',u32(512),'isomiso2avc1mp41');
  const n=samples.length,sync=samples.flatMap((x,i)=>x.key?[u32(i+1)]:[]);
  if(!config?.length||!n||!samples[0].key||samples.some((p,i)=>i&&p.t<=samples[i-1].t))throw Error('mp4');
  const header=full('mvhd',0,z(8),u32(FPS),u32(n),u32(65536),u16(256),z(10),matrix,z(24),u32(2));
  const track=full('tkhd',7,z(8),u32(1),z(4),u32(n),z(16),matrix,u32(W<<16),u32(H<<16));
  const mdhd=full('mdhd',0,z(8),u32(FPS),u32(n),u16(0x55c4),z(2));
  const hdlr=full('hdlr',0,z(4),'vide',z(12),'Video',z(1));
  const dinf=box('dinf',full('dref',0,u32(1),full('url ',1)));
  const desc=box('avc1',z(6),u16(1),z(16),u16(W),u16(H),u32(72<<16),u32(72<<16),z(4),u16(1),z(32),u16(24),u16(65535),box('avcC',config));
  function meta(offset){
   const stbl=box('stbl',full('stsd',0,u32(1),desc),full('stts',0,u32(1),u32(n),u32(1)),
    full('stss',0,u32(sync.length),...sync),full('stsc',0,u32(1),u32(1),u32(n),u32(1)),full('stsz',0,z(4),u32(n),...samples.map(x=>u32(x.b.length))),full('stco',0,u32(1),u32(offset)));
   const minf=box('minf',full('vmhd',1,z(8)),dinf,stbl);
   return box('moov',header,box('trak',track,box('mdia',mdhd,hdlr,minf)));
  }
  return new Blob([ftyp,meta(ftyp.length+meta(0).length+8),u32(8+samples.reduce((s,p)=>s+p.b.length,0)),'mdat',...samples.map(p=>p.b)],{type:'video/mp4'});
 }
 async function avc(canvas){
  if(!window.VideoEncoder||!window.VideoFrame)return null;
  const cfg={codec:'avc1.42001f',width:W,height:H,bitrate:4500000,framerate:FPS,latencyMode:'realtime',avc:{format:'avc'}};
  if(!(await VideoEncoder.isConfigSupported(cfg)).supported)return null;
  let description,issue;const packets=[];
  const enc=new VideoEncoder({error:e=>{issue=e},output:(chunk,meta)=>{
   if(meta?.decoderConfig?.description)description=new Uint8Array(meta.decoderConfig.description);
   const b=new Uint8Array(chunk.byteLength);chunk.copyTo(b);packets.push({b,t:chunk.timestamp,key:chunk.type==='key'});
  }});
  enc.configure(cfg);
  return {
   async add(i){
    const now=performance.now();
    while(enc.encodeQueueSize>5){if(issue||performance.now()-now>5000)throw Error('encoder');await pause(9)}
    const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});
    try{enc.encode(frame,{keyFrame:i%48===0})}finally{frame.close()}
   },
   async finish(n){
    await enc.flush();if(issue||packets.length!==n)throw Error('encoder');
    return mp4(packets,description);
   },
   close(){if(enc.state!=='closed')enc.close()}
  };
 }
 function recorder(canvas){
  if(!window.MediaRecorder||!canvas.captureStream)return null;
  const mime=['video/mp4;codecs=avc1.42001f','video/mp4','video/webm;codecs=vp8','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));
  if(!mime)return null;
  const stream=canvas.captureStream(FPS),parts=[];
  let rec,bad=false;
  const stop=()=>stream.getTracks().forEach(x=>x.stop());
  try{
   rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4700000});
   rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
   rec.onerror=()=>{bad=true};rec.start();
  }catch(e){stop();throw e}
  return {real:true,add(){if(bad)throw Error('record')},
   finish(){return new Promise((ok,no)=>{
    const timer=setTimeout(()=>no(Error('timeout')),10000);
    rec.onstop=()=>{clearTimeout(timer);if(bad||!parts.length)no(Error('record'));else ok(new Blob(parts,{type:mime.split(';')[0]}))};
    rec.stop();
   })},
   close(){if(rec.state!=='inactive')rec.stop();stop()}
  };
 }
 function athlete(x,p,accent,ink){
  // Side view: fixed joints, rigid upper arm/forearm, bar follows the wrist.
  const line=(a,b,c,w)=>{x.beginPath();x.moveTo(...a);x.lineTo(...b);x.lineCap='round';x.strokeStyle=c;x.lineWidth=w;x.stroke()};
  const dot=(a,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(...a,r,0,2*Math.PI);x.fill()};
  const wave=(.5-.5*Math.cos(Math.PI*4*p)),lift=wave*wave*(3-2*wave);
  const shoulder=[246,486],hand=[235+64*lift,268+156*lift];
  const dx=hand[0]-shoulder[0],dy=hand[1]-shoulder[1],l=Math.hypot(dx,dy),a=(115**2-113**2+l*l)/(2*l),h=Math.sqrt(Math.max(0,115**2-a*a));
  const elbow=[shoulder[0]+(a*dx-h*dy)/l,shoulder[1]+(a*dy+h*dx)/l];
  x.save();x.translate(65,77);x.scale(.82,.82);
  line([83,648],[645,648],'#4b5956',4);
  for(const i of [174,433]){line([i,560],[i,639],'#73837e',14);line([i-23,640],[i+23,640],'#73837e',11)}
  line([123,547],[482,547],'#6e8483',28);
  line([427,505],[552,470],'#758486',44);line([552,470],[523,621],'#72807f',28);
  line([525,627],[567,633],ink,18);
  line([212,498],[172,497],'#ffc9a2',36);dot([164,490],36,'#ffceab');
  x.fillStyle='#30343b';x.beginPath();x.ellipse(152,501,31,37,-.48,0,4.4);x.fill();
  line([228,491],[320,485],accent,76);line([301,488],[422,508],accent,55);
  line([392,499],[461,496],'#546264',61);line([452,496],[564,507],'#536268',49);
  line([568,507],[555,621],'#fac49b',31);line([556,628],[608,636],ink,19);
  line(shoulder,elbow,'#e6a778',42);line(elbow,hand,'#ffd0aa',31);
  dot(hand,22,'#ffd0aa');dot(hand,67,'#182526');dot(hand,62,accent);dot(hand,54,'#243332');dot(hand,31,'#384543');dot(hand,18,'#dfe9df');
  x.restore();
 }
 function draw(canvas,o,progress){
  if(o.reel?.length){
   const segments=[o,...o.reel],pos=Math.min(segments.length-1,Math.floor(progress*segments.length));
   const scene=segments[pos],local=clamp(progress*segments.length-pos);
   draw(canvas,{...o,...scene,reel:null,stats:o.stats.length?scene.stats:[],date:scene.k==='contest'?'':o.date,
    showSub:scene.k==='contest'||o.showSub&&(!scene.item.best||o.badge),part:pos,parts:segments.length},local);
   return;
  }
  if(!o.clip&&(o.theme==="arena"||o.theme==="ticket"))return story31.poster36(canvas,o,progress);
  const x=canvas.getContext('2d',{alpha:false}),p=clamp(progress),a=ease(p*4),v=o.clip;
  const bg=o.theme==='paper'?'#f4f1e7':'#0c1317',ink=o.theme==='paper'?'#112323':'#fffefa',light=o.theme==='paper';
  const ac=light?'#c4451d':o.accent||({contest:'#ffcc50',motion:'#9cf7e5',swim:'#71e3fe',hyrox:'#ff9b5b',gym:'#d6ff54',free:'#d7b6ff'})[o.k]||'#ddff5e';
  const box=(l,t,w,h,c)=>{x.fillStyle=c;x.fillRect(l,t,w,h)};
  const say=(s,l,t,n,col=ink,width=610,weight=800,align='left',italic=false)=>{
   x.fillStyle=col;x.textAlign=align;x.textBaseline='alphabetic';s=String(s||'');
   const font=()=>{x.font=(italic?'italic ':'')+weight+' '+n+'px Arial,"Yu Gothic UI","Hiragino Sans",sans-serif'};
   font();while(n>23&&x.measureText(s).width>width){n-=2;font()}
   const z=Array.from(s);if(x.measureText(s).width>width){while(z.length&&x.measureText(z.join('')+'…').width>width)z.pop();s=z.join('')+'…'}
   x.fillText(s,l,t);
  };
  const arc=(cx,cy,r,start,len,c,b)=>{x.beginPath();x.arc(cx,cy,r,start,start+len);x.strokeStyle=c;x.lineWidth=b;x.stroke()};
  x.save();box(0,0,W,H,bg);
  const g=x.createRadialGradient(420+90*Math.sin(p*6),445,5,390,473,590);g.addColorStop(0,ac+'38');g.addColorStop(1,bg+'00');box(0,0,W,H,g);
  if(o.photo&&!v){story31.layer36(x,o,W,H,p);box(0,0,W,H,bg+'aa')}
  box(55,118,31,6,ac);say('MUSCLE   /   PAPER',103,131,25,ink,354,800);
  if(o.date)say(o.date,666,131,23,ink,206,600,'right');
  const title=({gym:'STRENGTH',hyrox:'HYROX',swim:'SWIMMING',free:'MY DAY',motion:'IN MOTION',contest:'ROAD TO STAGE'})[o.k];
  say(o.head||title,50-(1-a)*285,208,68,ink,610,900,'left',true);
  const item=o.item;
  if(v&&v.readyState>=2){
   const f=Math.min(688/v.videoWidth,602/v.videoHeight),w=v.videoWidth*f,h=v.videoHeight*f,left=(W-w)/2,top=531-h/2;
   box(16,230,688,602,'#0d1216');
   x.drawImage(v,left,top,w,h);
   if(o.trace&&o.points?.length){
    const pts=o.points.filter(b=>b.t<=v.currentTime+.015&&b.t>=v.currentTime-.65);
    const pt=pts.at(-1);
    if(pt&&v.currentTime-pt.t<.17){
     x.save();x.beginPath();x.rect(left,top,w,h);x.clip();
     for(let i=1;i<pts.length;i++){
      x.strokeStyle='#d4ff5c';x.lineWidth=4;x.globalAlpha=i/pts.length;x.beginPath();x.moveTo(left+w*pts[i-1].x,top+h*pts[i-1].y);x.lineTo(left+w*pts[i].x,top+h*pts[i].y);x.stroke();
     }
     x.globalAlpha=1;arc(left+w*pt.x,top+h*pt.y,12,0,7,'#121d22',7);arc(left+w*pt.x,top+h*pt.y,12,0,7,'#dcff65',4);x.restore();
    }
   }
   say(item.label,54,911,49,ink);
   say(item.value,50,1011,88,ac,620,900,'left',true);
   if(o.showSub&&item.sub)say(item.sub,54,1074,31,ink);
  }else if(item.list){
   say(item.label,53,306,47,ac,490);
   say(item.value,668,306,30,ink,125,800,'right');
   item.list.forEach(([label,value],i)=>{
    x.save();const f=ease((p-.065*i)*6);x.globalAlpha=f;x.translate((1-f)*112,0);
    box(55,343+i*132,610,2,ink+'58');say(String(i+1+(parseInt(item.value)-1)*5).padStart(2,'0'),54,405+i*132,28,ac,66);
    say(label,128,405+i*132,40,ink,530);say(value,128,454+i*132,34,ink,534,600);x.restore();
   });
  }else{
   if(o.k==='contest'){
    for(let i=0;i<90;i++){
     const a=i*Math.PI/45-Math.PI/2,r=i%5?202:217;
     x.strokeStyle=i/90<=p?ac:ink+'3f';x.lineWidth=i%5?3:6;x.beginPath();x.moveTo(360+190*Math.cos(a),481+190*Math.sin(a));x.lineTo(360+r*Math.cos(a),481+r*Math.sin(a));x.stroke()
    }
    say(item.value,360,513,106,ink,354,900,'center',true);say('COUNTDOWN',360,572,24,ac,340,800,'center');
   }else if(!o.photo&&o.k==='gym'&&/ベンチ|胸プレス/.test(item.label)){
    athlete(x,p,ac,ink);say('BENCH  /  ILLUSTRATION',360,654,21,ink,530,700,'center');
   }else if(!o.photo){
    x.save();x.beginPath();x.rect(0,237,W,450);x.clip();x.translate(360,464);x.rotate(-.29);
    for(let i=-5;i<=5;i++){
     x.globalAlpha=1-.14*Math.abs(i);x.strokeStyle=ac;x.lineWidth=i===0?12:4;x.beginPath();
     if(o.k==='swim'){
      for(let j=-580;j<=580;j+=3)x.lineTo(j,43*i+61*Math.sin(j/61-p*4*Math.PI+i*.1));
     }else if(o.k==='hyrox'){
      const u=i*100+(2*p%1)*100;x.moveTo(u-60,-189);x.lineTo(u+50,0);x.lineTo(u-60,189);
     }else{x.ellipse(i*52,0,139+29*Math.sin(6.28*p+i*.46),178,p*.75,0,Math.PI*2)}
     x.stroke();
    }
    x.restore();
   }
   const tag=o.k==='contest'?'COMPETITION':item.best&&o.badge?'PERSONAL BEST':o.k==='free'?'HIGHLIGHT':'SESSION LOG';
   x.save();x.globalAlpha=ease(p*7);box(55,719,268,52,ac);say(tag,189,755,25,light?'white':'#142025',244,900,'center',true);
   say(item.label,54,836,46);
   say(o.k==='contest'?item.sub:item.value,47,951,o.k==='contest'?85:116,o.k==='contest'?ac:ink,620,900,'left',true);
   if(o.showSub&&o.k!=='contest'&&item.sub)say(item.sub,54,1011,30,ink);
   x.restore();
  }
  if(!v&&o.stats.length){
   x.globalAlpha=ease((p-.18)*5);
   o.stats.forEach(([q,m],i)=>{say(m,55+i*211,1064,24,ink,198,600);say(q,55+i*211,1124,47,ac,195)});
  }
  x.globalAlpha=ease((p-.26)*5);
  if(o.note)say(o.note,53,1174,32,ink);
  x.globalAlpha=1;
  const parts=o.parts||1,width=(612-10*(parts-1))/parts;
  for(let i=0;i<parts;i++){
   const l=54+(width+10)*i;
   box(l,1202,width,5,ink+'45');box(l,1202,width*(i<(o.part||0)?1:i>(o.part||0)?0:p),5,ac);
  }
  if(o.brand)say('@muscle.paper',666,1244,24,ink,600,800,'right');
  x.restore();
 }

 function mount(body,linked,videoDefault,repaint,clearPhoto){
  const get=id=>body.querySelector('#'+id);
  const header=get('s31'),screen=get('ssCanvas');
  const chooser=document.createElement('div');chooser.className='mo32tabs';
  chooser.innerHTML='<button type="button" id="mmStill">画像</button><button type="button" id="mmVideo">動画</button>';
  header.querySelector('h2').after(chooser);
  screen.insertAdjacentHTML('afterend','<canvas id="mmCanvas" width="720" height="1280" aria-label="動画の見本"></canvas><video id="mmPlayer" playsinline controls muted hidden></video>');
  const section=document.createElement('section');section.id='mm32';
  section.innerHTML=`<label id="mmScrubRow"><span id="mmSpot36"></span><input type="range" min="0" max="100" step="1" value="45" id="mmPoint36" aria-label="作成前の場面を確認"></label><div class="stGrid"><button class="btn" id="mmPlay">動きを見る</button><button class="btn main" id="mmMake">動画を作る</button></div>
   <div id="mmOutput" hidden><div class="stGrid"><a id="mmSave" class="btn main" download>動画を保存</a><button class="btn" id="mmShare">共有を開く</button></div><button class="link" type="button" id="mmAgain">編集に戻る</button></div>
   <div id="mmBusy" hidden><progress id="mmProgress" max="1"></progress><button class="btn" id="mmCancel">中止</button></div>
   <p id="mmStatus" role="status"></p>
   <div id="mmEdit"><details id="mmMix" hidden><summary>＋ ほかの記録もつなぐ</summary>
    <div id="mmShots"></div><div id="mmChoose"><select id="mmNext" aria-label="追加する記録"></select>
    <button type="button" class="btn" id="mmAdd">この場面を追加</button></div>
    <small>最大4場面。先頭の記録や日付を変更すると選び直しになります。写真・タイトル・ひとこと・デザインは全場面共通です。1場面3秒以上になるよう調整します。</small></details><div id="mmFilm"><label class="btn mmFile">自分の動画を重ねる<input id="mmFile" type="file" accept="video/*"></label></div>
   <label id="mmMotionRow">ポスター・チケットの動き<select id="mmMotion"><option value="dynamic">スライド・ズーム</option><option value="soft">文字をふわっと表示</option><option value="still">場面内の動きを止める</option></select></label>
   <label id="mmDuration">動画の長さ<select id="mmSeconds"><option value="6">6秒</option><option value="9">9秒</option><option value="12">12秒</option></select></label>
   <div id="mmTrim" hidden><b id="mmSize"></b><label>開始（秒）<input type="number" id="mmStart" step=".1" min="0" inputmode="decimal"></label><label>長さ（秒・最大12秒）<input type="number" id="mmLen" step=".1" min=".1" max="12" inputmode="decimal"></label>
   <label id="mmTraceRow"><input type="checkbox" id="mmTrace" checked> 追跡した軌跡を重ねる</label>
   <button class="link" id="mmRemove">元動画を外す</button></div>
   <small id="mmHelp"></small><small>縦720×1280・音声なし。端末内で作成します。動画が完成したら再生して内容を確認し、保存してからInstagramで選んでください。外部への自動投稿はありません。</small></div>`;
  const note=get('ssNote').parentElement;
  if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)section.querySelector("#mmMotion").value="still";
  note.before(section);
  const movie=get('mmCanvas'),player=get('mmPlayer');
  let mode=!!videoDefault||!!linked,job=null,dead=false,v=null,source='',fileURL='',data=null,payload=null,ready=true,pending=false,options=null;
  const message=t=>{if(!dead)get('mmStatus').textContent=t};
  const val=s=>+get(s).value;
  const sec=()=>v?Math.min(v.duration-val('mmStart'),val('mmLen')):val('mmSeconds');
  const allowed=()=>ready&&options&&!get('ssSave').disabled&&(!v||Number.isFinite(sec())&&sec()>=.1&&val('mmLen')<=12&&val('mmStart')>=0&&get('mmStart').value!==''&&val('mmStart')+val('mmLen')<=v.duration+.002);
  function dropResult(){
   if(fileURL){URL.revokeObjectURL(fileURL);fileURL=''}
   data=null;player.pause();if(player.hasAttribute('src')){player.removeAttribute('src');player.load()}player.hidden=true;
   get('mmOutput').hidden=true;
   get("mmSave").removeAttribute("href");
  }
  function dropVideo(){
   if(v){v.pause();v.onloadeddata=v.onerror=v.onseeked=null;v.removeAttribute('src');v.load();v=null}
   if(source)URL.revokeObjectURL(source);source='';ready=true;payload=null;
  }
  // Additional scenes require an explicit choice. Never export a whole day automatically.
  let extra=[],catalog=[],first=null;
  const desc=x=>({gym:'筋トレ',swim:'水泳',hyrox:'HYROX',contest:'大会'})[x.k]+' ・ '+x.item.label+' '+x.item.value;
  function scenes(o){
   const panel=get('mmMix');
   for(const entry of get("mmSeconds").options)entry.disabled=false;
   if(!mode||!o||linked||v||o.k==='free'||!Number.isInteger(o.day)){
    panel.hidden=true;panel.open=false;extra=[];catalog=[];first=null;return;
   }
   if(first!==o.item){
    first=o.item;extra=[];catalog=[];panel.open=false;get("mmPoint36").value=45;
    for(const k of ['gym','swim','hyrox','contest']){
     if(k==='contest'&&o.day!==today())continue;
     const {lines,stats}=story31.results(k,o.day);
     for(const item of lines)if(k!==o.k||JSON.stringify(item)!==JSON.stringify(first))catalog.push({item,stats,k});
    }
   }
   panel.hidden=!catalog.length;
   if(!catalog.length)return;
   const available=catalog.filter(z=>!extra.includes(z));
   const select=get('mmNext');
   if(select._count!==extra.length||select._list!==catalog){
    select.replaceChildren(...available.map(x=>new Option(desc(x),String(catalog.indexOf(x)))));
    select._list=catalog;select._count=extra.length;
   }
   get('mmChoose').hidden=!available.length||extra.length>=3;
   const shots=[o,...extra];
   panel.querySelector('summary').textContent=extra.length?'つないだ場面　'+shots.length+' / 4':'＋ ほかの記録もつなぐ';
   get("mmShots").innerHTML=shots.map((z,i)=>`<div><span>${i+1}. ${esc(desc(z))}</span><button type="button" class="link" data-jump36="${i}" aria-label="場面${i+1}を確認">見る</button>${i>1?`<button type="button" class="link" data-earlier36="${i-1}" aria-label="場面${i+1}を前へ">↑</button>`:""}${i?`<button type="button" class="link" data-cut32="${i-1}">外す</button>`:""}</div>`).join("");
   for(const o of get("mmSeconds").options)o.disabled=+o.value<3*shots.length;
   if(val("mmSeconds")<3*shots.length)get("mmSeconds").value=3*shots.length;
  }
  get('mmAdd').onclick=()=>{
   const shot=catalog[val('mmNext')];
   if(!shot||extra.length>=3||extra.includes(shot))return;
   extra.push(shot);
   get("mmPoint36").value=Math.round((extra.length+.56)*100/(extra.length+1));
   if(extra.length>=2&&val('mmSeconds')<3*(extra.length+1))get('mmSeconds').value=3*(extra.length+1);
   repaint();
  };
  const jump36=i=>{get("mmPoint36").value=Math.round((i+.56)*100/(extra.length+1));poster();movie.scrollIntoView({block:"center"})};
  get("mmShots").onclick=e=>{
   const b=e.target.closest("button");if(!b||job||fileURL)return;
   const d=b.dataset;
   if(d.jump36!==undefined)return jump36(+d.jump36);
   if(d.earlier36!==undefined){
    const i=+d.earlier36;[extra[i-1],extra[i]]=[extra[i],extra[i-1]];repaint();jump36(i);
   }else if(d.cut32!==undefined){extra.splice(+d.cut32,1);get("mmNext")._count=-1;get("mmPoint36").value=0;repaint();}
  };
  get("mmPoint36").oninput=()=>{if(!job&&!fileURL)poster()};
  const opt=()=>({...options,motion:get('mmMotion').value,reel:extra,clip:v,points:payload?.points,trace:get('mmTrace').checked});
  function stop(){if(job)job.stop=true;v?.pause()}
  function ui(){
   if(dead)return;
   const running=!!job;
   header.querySelectorAll('select,input,button').forEach(b=>{
    if(b.id==='mmCancel')return;
    if(running){if(!b.disabled)b.dataset.mmLocked='1';b.disabled=true}
    else if(b.dataset.mmLocked){b.disabled=false;delete b.dataset.mmLocked}
   });
   get('mmBusy').hidden=!running;
   const modern=["arena","ticket"].includes(options?.theme);
   get("mmMotionRow").hidden=!modern||!!v;
   get("mmScrubRow").hidden=!!v||running||!!fileURL;
   if(mode&&v){get("ssCustom").hidden=true;get("ssTheme").querySelectorAll("option").forEach(t=>{if(["arena","ticket"].includes(t.value))t.disabled=true})}
   else get("ssTheme").querySelectorAll("option").forEach(t=>{if(["arena","ticket"].includes(t.value))t.disabled=false});
   get('mmPlay').parentElement.hidden=running||!!fileURL;
   get('mmEdit').hidden=running||!!fileURL;
   get('mmStill').hidden=!!linked;
   get('mmStill').setAttribute('aria-pressed',String(!mode));get('mmVideo').setAttribute('aria-pressed',String(mode));
   screen.hidden=mode;movie.hidden=!mode||!!fileURL;player.hidden=!mode||!fileURL;
   section.hidden=!mode;
   if(mode&&note.parentElement!==section)get('mmEdit').before(note);
   else if(!mode&&note.parentElement===section)section.after(note);
   get('ssSave').parentElement.hidden=mode;
   get('ssNotice').hidden=mode;
   get('ssView').closest('details').hidden=mode;
   get('ssTheme').querySelector('[value=clear]').disabled=mode;
   get('mmFilm').hidden=!!extra.length||!!linked||!!v||!!options?.item.list;
   get('mmDuration').hidden=!!v;
   get('mmTraceRow').hidden=!payload;get('mmRemove').hidden=!!linked;
   get('mmTrim').hidden=!v||!ready;
   get('mmMake').disabled=get('mmPlay').disabled=running||!allowed();
   if(mode){
    if(v){get('ssPhoto').parentElement.hidden=true;get('ssCrop').hidden=true;get('ssClear').hidden=true;get('ssStats').parentElement.hidden=true;get('ssBest').parentElement.hidden=true}
    get('mmHelp').textContent=extra.length?'選んだ順に1本の動画にします。映像を重ねるには追加した場面を外してください。':v?'動画に写っている人物・場所もそのまま入ります。許可と写り込みを確認してください。音声・集計表は含みません。':options?.item.list?'選択中の一覧1ページを動画にします。':!modern&&/ベンチ|胸プレス/.test(options?.item.label||'')&&!options?.photo?'ベンチのイラストはイメージです。実際の動き・回数を再現するにはご自身の映像を選んでください。':modern?'場面ごとの文字や写真の動きは下で選べます。':'記録の数字とグラフィックを動かします。';
   }
  }
  function poster(){
   if(!mode||dead||job||!options||!ready||fileURL)return;
   if(v&&allowed()&&Math.abs(v.currentTime-val('mmStart'))>.04){v.currentTime=val('mmStart');return}
   const n=extra.length+1,p=val("mmPoint36")/100;
   get("mmSpot36").textContent="場面 "+Math.min(n,1+Math.floor(p*n))+" / "+n+"　・　"+(p*sec()).toFixed(1)+"秒の見本";
   draw(movie,opt(),p);
  }
  function update(o){
   if(dead||job)return;
   dropResult();
   if(!linked&&v&&(!o||o.item.list||o.k!==options?.k)){dropVideo();repaint();return}
   options=o;
   scenes(o);ui();
   if(!o){movie.getContext("2d").clearRect(0,0,W,H);return}
   if(!ready)message(v?'映像を読み込んでいます…':'この映像を読み込めません。戻って短いMP4で試してください。');
   else if(!allowed())message(get('ssNotice').textContent|| (v?'開始と長さを確認してください。動画の終了位置を超えないようにします。':'入力を確認してください。'));
   else message('');
   poster();
  }
  function inputFile(file,info){
   dropVideo();dropResult();
   if(!file||file.size>500*1024*1024){if(linked)ready=false;message('500MB以下の短い動画に切り出してください。');ui();return}
   if(clearPhoto)clearPhoto();
   if(["arena","ticket"].includes(get("ssTheme").value))get("ssTheme").value="night";
   ready=false;payload=info;get('mmMix').hidden=true;v=document.createElement('video');
   const d=v;d.muted=true;d.playsInline=true;d.preload='auto';
   d.onerror=()=>{if(dead||d!==v)return;dropVideo();if(linked)ready=false;else repaint();ui();message('この端末で読めません。MP4など別の形式でお試しください。')};
   d.onloadeddata=()=>{
    if(dead||d!==v||ready)return;
    if(!Number.isFinite(d.duration)||d.duration<.1||!d.videoWidth)return d.onerror();
    const start=Math.max(0,Math.min(info?.points[0]?.t||0,d.duration-.1)),end=Math.min(d.duration,info?.points.at(-1)?.t||Math.min(6,d.duration));
    get('mmStart').value=+start.toFixed(3);get('mmLen').value=Math.floor(Math.min(12,end-start)*1000)/1000;
    get('mmSize').textContent='元動画 '+d.duration.toFixed(2)+' 秒　／　音声なし';
    ready=true;repaint();
   };
   d.onseeked=poster;
   source=URL.createObjectURL(file);d.src=source;d.load();
   ui();message('映像を読み込んでいます…');
  }
  function alive(j){if(j.stop||dead||job!==j)throw Error('cancel');if(document.hidden)throw Error('background')}
  async function seek(j,t){
   if(!v)return;
   if(Math.abs(v.currentTime-t)<.0001&&!v.seeking&&v.readyState>=2)return;
   v.currentTime=t;
   const then=performance.now();
   while(v.seeking||v.readyState<2){alive(j);if(performance.now()-then>5000)throw Error('seek');await pause(5)}
  }
  async function run(exporting,useRecorder=false){
   if(job||dead||!allowed())return;
   const j=job={stop:false},duration=sec(),n=Math.max(2,Math.round(duration*FPS)),start=v?val('mmStart'):0;
   let encoder,again=false,phase='prep';
   dropResult();ui();get('mmProgress').value=0;
   const holder=body.closest('dialog');
   if(holder&&holder.getBoundingClientRect().top+64>movie.getBoundingClientRect().top){
    holder.scrollTop+=movie.getBoundingClientRect().top-holder.getBoundingClientRect().top-68;
   }
   message(exporting?'動画を作成中。画面を開いたままお待ちください。':'プレビュー中…');
   try{
    await seek(j,start);alive(j);
    draw(movie,opt(),0);
    if(exporting){
     if(!useRecorder)try{encoder=await avc(movie)}catch{}
     alive(j);
     if(!encoder)encoder=recorder(movie);
     if(!encoder)throw Error('unsupported');
    }
    const live=!exporting||encoder.real;
    if(live&&v)await v.play();
    const begin=performance.now();
    for(let i=0;i<n;i++){
     alive(j);
     if(live){
      const wait=begin+i*1000/FPS-performance.now();if(wait>1)await pause(wait);
      i=Math.min(n-1,Math.max(i,Math.floor((performance.now()-begin)*FPS/1000)));
     }else if(v)await seek(j,Math.min(v.duration-.001,start+i/FPS));
     else if(i%4===0)await pause(0);
     alive(j);draw(movie,opt(),i/(n-1));
     get('mmProgress').value=(i+1)/n;
     if(encoder){phase='encode';await encoder.add(i);phase='paint'}
    }
    if(exporting){
     phase='encode';const blob=await encoder.finish(n);alive(j);
     if(blob.size<800)throw Error('short');
     const ext=blob.type.startsWith('video/mp4')?'mp4':'webm';
     data=new File([blob],'muscle-paper-story.'+ext,{type:blob.type});
     fileURL=URL.createObjectURL(blob);player.src=fileURL;player.load();
     const save=get('mmSave');save.href=fileURL;save.download=data.name;save.textContent=ext.toUpperCase()+' 保存';get('mmOutput').hidden=false;
     message('完成　'+(blob.size/1048576).toFixed(1)+' MB。上の動画で確認できます。'+(ext==='webm'?' この環境ではWebMで出力します。共有先が対応しない場合は画像をご利用ください。':''));
    }else message('プレビュー終了。「動画を作る」で保存用に書き出します。');
   }catch(e){
    if(!dead&&!j.stop&&phase==='encode'&&encoder&&!encoder.real&&!useRecorder)again=true;
    else message(j.stop?'作成を中止しました。':e.message==='background'?'画面を閉じたため中止しました。':e.message==='seek'?'読み出せません。別の区間をお試しください。':'この環境で書き出せません。ブラウザの更新か短い映像をお試しください。');
   }finally{
    try{encoder?.close()}catch{}
    v?.pause();job=null;
    if(!dead){ui();if(again)run(true,true)}
   }
  }
  get('mmVideo').onclick=()=>{if(mode)return;mode=true;if(get('ssTheme').value==='clear')get('ssTheme').value='night';repaint()};
  get('mmStill').onclick=()=>{if(!mode||linked)return;mode=false;dropVideo();repaint()};
  get('mmPlay').onclick=()=>run(false);get('mmMake').onclick=()=>run(true);get('mmCancel').onclick=stop;
  get('mmRemove').onclick=()=>{dropVideo();repaint()};
  get('mmFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)inputFile(f,null)};
  get('mmAgain').onclick=()=>{dropResult();repaint()};
  get('mmShare').onclick=async()=>{
   if(!data)return;
   try{if(!navigator.canShare?.({files:[data]}))return message('動画を保存してから共有してください。');await navigator.share({files:[data]})}
   catch(e){if(e.name!=='AbortError')message('この端末では、保存してから共有してください。')}
  };
  if(linked)inputFile(linked.file,linked);
  return {update,reset:()=>{if(!linked)dropVideo()},close:()=>{dead=true;stop();dropVideo();dropResult();movie.width=1;movie.height=1}};
 }
 return {mount,draw};
})();
