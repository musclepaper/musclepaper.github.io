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
 // 元映像の (0..1, 0..1) を共通座標にする。映像、隠す範囲、フォーム軌跡が同時に動く。
 const blank39=()=>({style:'card',fit:'all',tone:'original',zoom:1,panX:.5,panY:.5,turn:0,flip:false,rate:1,masks:[]});
 const style39={card:'記録カード',full:'全面シネマ',press:'フォトジャーナル'};
 const tones39={original:'そのまま',mono:'モノクロ',warm:'夕景',ice:'クール'};
 const rect39=s=>s==='full'?[0,0,720,1280]:s==='press'?[38,231,644,695]:[16,230,688,602];
 const fmt39=t=>Number.isFinite(t)?+t.toFixed(3):0;
 function geometry39(v,c){
  const [,,w,h]=rect39(c.style),portrait=c.turn%2,sw=portrait?v.videoHeight:v.videoWidth,sh=portrait?v.videoWidth:v.videoHeight;
  const k=(c.fit==='all'?Math.min(w/sw,h/sh):Math.max(w/sw,h/sh))*c.zoom;
  const width=sw*k,height=sh*k,left=(w-width)*(width>w?c.panX:.5),top=(h-height)*(height>h?c.panY:.5);
  function point(u,t){
   const [rx,ry]=[[u,t],[1-t,u],[1-u,1-t],[t,1-u]][c.turn];
   return [left+(c.flip?1-rx:rx)*width,top+ry*height];
  }
  function inverse(x,y){
   let u=(x-left)/width,t=(y-top)/height;
   if(c.flip)u=1-u;
   return [[u,t],[t,1-u],[1-u,1-t],[1-t,u]][c.turn];
  }
  function bounds(m){
   const [x,y]=point(m.x,m.y),[r,b]=point(m.x+m.w,m.y+m.h);
   return [Math.min(x,r),Math.min(y,b),Math.abs(x-r),Math.abs(y-b)];
  }
  return {w,h,width,height,left,top,point,inverse,bounds};
 }
 function frame39(x,v,c,trace,points,selected=-1){
  const g=geometry39(v,c),{w,h,left,top,width,height,point,bounds}=g;
  x.save();x.beginPath();x.rect(0,0,w,h);x.clip();
  x.fillStyle='#0d1216';x.fillRect(0,0,w,h);
  const [a,b]=point(0,0),[r,s]=point(1,0),[u,t]=point(0,1);
  x.save();x.transform(r-a,s-b,u-a,t-b,a,b);
  if(c.tone==='mono'&&'filter' in x)x.filter='grayscale(1)';
  x.drawImage(v,0,0,1,1);
  x.restore();
  x.beginPath();x.rect(left,top,width,height);x.clip();
  if(c.tone==='mono'&&!('filter' in x)){
   x.save();x.globalCompositeOperation='saturation';x.fillStyle='#888';x.fillRect(0,0,w,h);x.restore();
  }
  if(c.tone==='ice'||c.tone==='warm'){
   const shade=x.createLinearGradient(0,0,w,h);
   shade.addColorStop(0,c.tone==='ice'?'#5cd7ff28':'#ffcf6730');shade.addColorStop(1,c.tone==='ice'?'#06247149':'#6b142441');
   x.fillStyle=shade;x.fillRect(0,0,w,h);
  }
  if(trace&&points?.length){
   const pts=points.filter(b=>b.t<=v.currentTime+.015&&b.t>=v.currentTime-.65);
   const pt=pts.at(-1);
   if(pt&&v.currentTime-pt.t<.17){
    x.save();
    for(let i=1;i<pts.length;i++){
     x.strokeStyle='#d4ff5c';x.lineWidth=4;x.globalAlpha=i/pts.length;
     x.beginPath();x.moveTo(...point(pts[i-1].x,pts[i-1].y));x.lineTo(...point(pts[i].x,pts[i].y));x.stroke();
    }
    x.globalAlpha=1;
    const p=point(pt.x,pt.y);
    for(const [col,size] of [['#121d22',7],['#dcff65',4]]){
     x.strokeStyle=col;x.lineWidth=size;x.beginPath();x.arc(...p,12,0,2*Math.PI);x.stroke();
    }
    x.restore();
   }
  }
  // 端の隙間を防ぐため覆う範囲を外側へ丸める。選択線は編集用キャンバスにだけ描く。
  for(const [i,m] of c.masks.entries()){
   const [l,y,mw,mh]=bounds(m);
   x.fillStyle='#111a23';x.fillRect(Math.floor(l)-1,Math.floor(y)-1,Math.ceil(mw)+3,Math.ceil(mh)+3);
   if(selected===i){x.strokeStyle='#d9ff6e';x.lineWidth=4;x.strokeRect(l,y,mw,mh)}
  }
  x.restore();
 }


 function draw(canvas,o,progress){
  if(o.digest43)return story31.digest43(canvas,o,progress);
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
  const crop=o.edit39||blank39(),full=!!v&&crop.style==='full',press=!!v&&crop.style==='press';
  if(v&&v.readyState>=2){
   const [l,t,w,h]=rect39(crop.style);
   x.save();x.translate(l,t);frame39(x,v,crop,o.trace,o.points);x.restore();
   if(full){
    const fade=x.createLinearGradient(0,0,0,H),color=light?'#f4f1e7':'#031117';
    for(const [p,k] of [[0,'f2'],[.22,'22'],[.49,'00'],[.72,'9c'],[.90,'fc'],[1,'ff']])fade.addColorStop(p,color+k);
    box(0,0,W,H,fade);
    box(54,151,92+146*a,4,ac);
   }else if(press){
    x.strokeStyle=ac;x.lineWidth=2;x.strokeRect(l-5,t-5,w+10,h+10);
    for(let i=0;i<4;i++)box(i%2?675:27,i<2?219:886,16,50,ac);
   }
  }
  box(55,118,31,6,ac);say('MUSCLE   /   PAPER',103,131,25,ink,354,800);
  if(o.date)say(o.date,666,131,23,ink,206,600,'right');
  const title=({gym:'STRENGTH',hyrox:'HYROX',swim:'SWIMMING',free:'MY DAY',motion:'IN MOTION',contest:'ROAD TO STAGE'})[o.k];
  say(o.head||title,50-(o.cover39?0:1-a)*(v?12:285),full?200:208,full?36:68,ink,610,900,'left',!full);
  const item=o.item;
  if(v&&v.readyState>=2){
   if(press||full){
    const y=full?929:978;
    x.save();x.globalAlpha=o.cover39?1:.8+.2*ease(p*6);x.translate(0,(o.cover39?0:1-ease(p*5))*14);
    if(full){box(54,y-70,11,72,ac);say(item.label,83,y-15,52,ink,582)}
    else say(item.label,53,y,37,ink,596);
    say(item.value,49,y+94,full?103:87,ac,620,900,'left',true);
    if(o.showSub&&item.sub)say(item.sub,54,y+143,30,ink);
    x.restore();
   }else{
    say(item.label,54,911,49,ink);
    say(item.value,50,1011,88,ac,620,900,'left',true);
    if(o.showSub&&item.sub)say(item.sub,54,1074,31,ink);
   }
   if(crop.rate!==1){
    const y=press?280:full?272:282;
    box(54,y-38,142,48,'#101721ef');say(crop.rate+'×',125,y-4,28,'#fff',126,800,'center');
   }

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
  x.globalAlpha=o.cover39?1:ease((p-.26)*5);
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
   <label id="mmMotionRow">文字や写真の動き<select id="mmMotion"><option value="dynamic">スライド・ズーム</option><option value="soft">ふわっと表示</option><option value="still">場面内の動きを止める</option></select></label>
   <label id="mmDuration">動画の長さ<select id="mmSeconds"><option value="6">6秒</option><option value="9">9秒</option><option value="12">12秒</option></select></label>
   <div id="mmTrim" hidden><button type="button" class="btn main" id="m39Open" style="width:100%;min-height:50px;margin:7px 0">切り取り・写り込みを編集</button><button type="button" class="btn" style="width:100%;margin-bottom:7px;min-height:44px" id="m39Shot">選択中の場面を表紙PNGに保存</button><b id="m39Summary" style="display:block;font-size:14px"></b><small id="mmSize"></small><label>元動画の開始（秒）<input type="number" id="mmStart" step=".1" min="0" inputmode="decimal"></label><label>元動画の長さ（秒・最大12秒）<input type="number" id="mmLen" step=".1" min=".1" max="12" inputmode="decimal"></label>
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
  const sec=()=>v?Math.min(v.duration-val('mmStart'),val('mmLen'))/clip39.rate:val('mmSeconds');
  const allowed=()=>ready&&options&&!get('ssSave').disabled&&(!v||Number.isFinite(sec())&&sec()>=.1&&sec()<=12&&val('mmLen')>=.1&&val('mmLen')<=12&&val('mmStart')>=first39&&get('mmStart').value!==''&&val('mmStart')+val('mmLen')<=v.duration+.002);
  // Some MP4s report seekable.start(0) === 0 but their first frame starts later.
  // Remember the decoder's initial presentation time to avoid a seeked loop.
  let clip39=blank39(),editor39=null,first39=0,lastPoster39=null;
  const frameAt39=t=>Math.max(first39,Math.min(v.duration-.001,t));
  const summary39=()=>{
   if(!v||!ready)return;
   get('m39Summary').textContent=style39[clip39.style]+' ・ '+clip39.rate+'倍 ・ 隠し '+clip39.masks.length+'か所';
  };
  function edit39(){
   if(!v||!ready||dead||job||editor39||fileURL)return;
   const video=v,sourceDuration=video.duration;
   const max=Math.floor(sourceDuration*1000)/1000;
   const clone=o=>JSON.parse(JSON.stringify(o)),lo=(v,a,b)=>Math.max(a,Math.min(v,b));
   const base=()=>({from:lo(val('mmStart'),first39,max-.1),length:lo(val('mmLen'),.1,12),...clone(clip39)});
   let e=base(),at=e.from,active=-1,tab='Trim',drag=null,last='',old=[],newer=[],closed=false,playing=false,timer=0;
   const orig=JSON.stringify(e),end=()=>fmt39(e.from+e.length);
   // 開いていた位置から配置や隠す範囲を調整し直す。
   const initial=e.from+Math.min(e.length-.001,e.length*val('mmPoint36')/100);
   const panel=document.createElement('dialog');panel.id='m39';panel.setAttribute('aria-label','動画の切り取りと写り込みを編集');
   const g=k=>panel.querySelector('#m39'+k);
   const b=(id,t)=>'<button type="button" id="m39'+id+'">'+t+'</button>';
   const options=map=>Object.entries(map).map(([k,t])=>'<option value="'+k+'">'+t+'</option>').join('');
   const slide=(id,title,a=0,z=100,step=1)=>'<label>'+title+' <output id="m39V'+id+'"></output><input type="range" id="m39'+id+'" min="'+a+'" max="'+z+'" step="'+step+'"></label>';
   panel.innerHTML=`<style>
    #m39{margin:auto;padding:0;max-width:100vw;width:min(530px,100vw);height:min(96dvh,950px);max-height:100dvh;background:#fafafa;color:#182929;border-radius:21px;border:0;overflow:hidden;font:15px/1.45 system-ui;overscroll-behavior:contain;color-scheme:light}
    #m39[open]{display:flex;flex-direction:column}
    #m39::backdrop{background:#06101cce}
    #m39 *{box-sizing:border-box}
    #m39 [hidden]{display:none!important}
    #m39 :is(button,select,input){font:600 14px/1.38 system-ui;background:#fff;color:#124541;border:1px solid #ccdad6;min-height:42px;border-radius:11px;min-width:0;padding:5px 7px;cursor:pointer;touch-action:manipulation}
    #m39 :is(input,select){font-size:16px;width:100%;display:block;margin-top:2px}
    #m39 button:disabled{opacity:.43}
    #m39 button[aria-pressed=true],#m39 #m39Apply{background:#125650;color:white;border-color:#125650}
    #m39 .m39row,#m39 .m39bar{display:flex;align-items:center;gap:6px;margin:6px 0}
    #m39 .m39row>*{flex:1;min-width:0}
    #m39 .m39bar{margin:0;padding:7px 12px;justify-content:space-between}
    #m39 .m39bar button{font-size:13px}
    #m39 .m39bar b{flex:1}
    #m39 .m39well{position:relative;display:flex;flex-direction:column;align-items:center;background:#0d141e;color:#fff;padding:6px 9px 0}
    #m39 #m39Canvas{display:block;max-width:100%;width:min(100%,calc(var(--aspect) * 29dvh));height:auto;border-radius:5px;touch-action:none;user-select:none}
    #m39 #m39Canvas.m39big{width:min(100%,calc(var(--aspect) * 53dvh))}
    #m39 .m39well .m39row{width:100%;margin:4px 0}
    #m39 .m39well button{flex:none;color:#fff;border-color:#41505b;background:#243342;min-height:36px;font-size:13px}
    #m39 #m39Run{background:#dafe8f;border-color:#dafe8f;color:#132625}
    #m39 #m39Read{font-size:13px;font-weight:650;flex:1;text-align:center;font-variant-numeric:tabular-nums}
    #m39 input[type=range]{padding:0;appearance:auto;accent-color:#197269;min-height:31px;margin:0;cursor:ew-resize;border:0;background:transparent}
    #m39 #m39Seek{accent-color:#c8ff86}
    #m39 .m39rail{position:relative;width:100%;margin-top:2px}
    #m39 #m39Bounds{position:absolute;height:3px;top:0;left:0;background:#ddf88b;pointer-events:none}
    #m39 .m39tabs{margin:0;padding:7px 12px 2px}
    #m39 .m39tabs button{font-size:13px;padding:4px;min-height:41px}
    #m39 .m39page{padding:3px 12px 14px;overflow-y:auto;overscroll-behavior:contain;flex:1 1 auto;min-height:0}
    #m39 .m39page>div>label{display:block;margin:8px 0}
    #m39 .m39foot{margin:0;border-top:1px solid #ccdad6;padding:7px 12px max(9px,env(safe-area-inset-bottom))}
    #m39 .m39foot button{min-height:46px}
    #m39 .m39foot button:first-child{flex:.58}
    #m39 label,#m39 small,#m39 .m39caption{display:block;font-size:13px;color:#395957}
    #m39 .m39caption{margin:7px 0;padding:8px 10px;background:#e4f2ed;border-radius:10px}
    #m39 #m39Status{padding:0 12px 5px;color:#744314;background:#fdf8e4;line-height:1.5}
    #m39 #m39Status:empty{display:none}
    #m39 .m39compact button{font-size:13px;padding:4px}
    #m39 .m39row :is(#m39Undo,#m39Redo){flex:none}
    #m39 #m39Masks{flex-wrap:wrap}
    #m39 #m39Masks button{min-width:44px}
    #m39 #m39Help{color:#ddff95;font-size:12px;padding:2px 0 5px}
    #m39 .m39row label{min-width:0}
    @media(max-width:520px){#m39{height:100dvh;border-radius:0}#m39 .m39bar{padding-top:max(5px,env(safe-area-inset-top))}}
    @media(max-width:355px){#m39 .m39row button{font-size:12px;padding:5px}#m39 .m39bar b{font-size:14px}#m39 .m39tabs{padding-inline:8px}#m39 .m39tabs button{font-size:12px}}
    @media(max-height:760px){#m39 #m39Canvas.m39big{width:min(100%,calc(var(--aspect) * 36dvh))}}
    @media(max-height:620px){#m39[open]{display:block;overflow:auto}#m39 .m39page{overflow:visible}}
    </style>
    <div class="m39bar"><b>動画の編集</b>${b('Undo','戻す')}${b('Redo','やり直す')}${b('Big','拡大')}</div>
    <div class="m39well">
     <canvas id="m39Canvas" aria-label="編集する映像。写り込みタブで隠す場所を指定"></canvas>
     <div id="m39Help"></div>
     <div class="m39row">${b('Run','区間再生')}<span id="m39Read"></span>${b('Back','−0.1秒')}${b('Next','＋0.1秒')}</div>
     <div class="m39rail"><div id="m39Bounds"></div><input type="range" id="m39Seek" min="0" max="${max}" step="0.001" aria-label="元動画で位置を選ぶ"></div>
    </div>
    <div class="m39row m39tabs">${b('Trim','時間')}${b('Look','見せ方')}${b('Place','位置')}${b('Cover','写り込み')}</div>
    <div class="m39page">
     <div id="m39TrimTab">
      <div class="m39row">${b('In','ここから')}${b('Out','ここまで')}</div>
      <div class="m39row"><label>開始（秒）<input id="m39A" inputmode="decimal" type="number" min="0" step=".001"></label><label>終了（秒）<input id="m39B" inputmode="decimal" type="number" min=".1" step=".001"></label></div>
      <div class="m39row m39compact">${b('First','最初を見る')}${b('Mid','中間を見る')}${b('Last','最後を見る')}</div>
      <label>再生速度<select id="m39Speed">${options({'.5':'0.5倍 ・ スロー','1':'1倍','1.5':'1.5倍','2':'2倍'})}</select></label>
      <small>黄緑の帯が書き出す区間です。元の区間・完成動画ともに最長12秒。音声は入りません。</small>
     </div>
     <div id="m39LookTab" hidden>
      <label>映像の枠<select id="m39Style">${options(style39)}</select></label>
      <label>色の仕上げ<select id="m39Tone">${options(tones39)}</select></label>
      <div class="m39row m39compact">${b('Keep','この見せ方を保存')}${b('Load','前の見せ方を使う')}</div>
      <small>保存するのは枠と色だけです。映像・隠す範囲は残しません。文字を含む完成イメージは反映後に確認できます。</small>
     </div>
     <div id="m39PlaceTab" hidden>
      <div class="m39row">${b('All','映像全体')}${b('Fill','枠を埋める')}</div>
      <div class="m39row">${b('Turn','90°回転')}${b('Flip','左右反転')}${b('Reset','配置を戻す')}</div>
      ${slide('Zoom','拡大',100,350,5)}${slide('PanX','左右')}${slide('PanY','上下')}
      <small>枠からはみ出した方向を動かせます。配置を変えても、隠す範囲は元の映像に固定されます。</small>
     </div>
     <div id="m39CoverTab" hidden>
      <div class="m39caption">映像を指でなぞると、全区間を隠す四角ができます。動く人は自動追跡しません。</div>
      <div class="m39row m39compact">${b('New','四角を追加')}${b('Band','上部を覆う')}${b('Delete','選択を削除')}</div>
      <div class="m39row" id="m39Masks"></div>
      <div id="m39BoundsEdit">${slide('Width','幅',2,100)}${slide('Height','高さ',2,100)}${slide('Left','左右位置')}${slide('Top','上下位置')}</div>
      <small>最大4か所。枠は位置選択の目印で、動画には入りません。鏡や窓、画面端も区間再生で確認してください。</small>
     </div>
    </div>
    <small role="status" id="m39Status"></small>
    <div class="m39row m39foot">${b('Cancel','やめる')}${b('Apply','反映')}</div>`;
   document.body.append(panel);panel.showModal();

   const canvas=g('Canvas'),ctx=canvas.getContext('2d',{alpha:false}),page=panel.querySelector('.m39page');
   const status=t=>g('Status').textContent=t,mark=(id,on)=>g(id).setAttribute('aria-pressed',String(on));
   const valid=()=>e.length>=.1&&e.length<=12&&e.from>=first39&&end()<=max&&e.length/e.rate<=12&&e.length/e.rate>=.1;
   const prefsKey='mp-story-look39',savedLook=()=>{const s=load(prefsKey,null);return s&&typeof s.style==='string'&&typeof s.tone==='string'&&Object.hasOwn(style39,s.style)&&Object.hasOwn(tones39,s.tone)?s:null};
   function drawAt(){
    if(closed||dead||v!==video||v.seeking||v.readyState<2)return;
    const [,,w,h]=rect39(e.style);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;canvas.style.setProperty('--aspect',w/h)}
    frame39(ctx,v,e,get('mmTrace').checked,payload?.points,tab==='Cover'&&!playing?active:-1);
   }
   function read(){
    g('Read').textContent=at.toFixed(2)+' / '+max.toFixed(2)+'秒';g('Seek').value=at;
   }
   function halt(){
    playing=false;cancelAnimationFrame(timer);video.pause();g('Run').textContent='区間再生';
   }
   function go(t){
    halt();lastPoster39=null;at=lo(fmt39(t),first39,Math.max(first39,max-.001));read();
    if(Math.abs(at-video.currentTime)<.0005&&!video.seeking)drawAt();
    else video.currentTime=at;
   }
   function changed(id=''){
    if(!id||id!==last){old.push(clone(e));if(old.length>30)old.shift()}
    newer=[];last=id;status('');
   }
   function render(){
    if(closed)return;
    const limit=valid(),m=e.masks[active],geometry=geometry39(video,e);
    g('A').value=e.from;g('B').value=end();
    g('Speed').value=e.rate===.5?'.5':String(e.rate);
    g('Style').value=e.style;g('Tone').value=e.tone;
    g('Undo').disabled=!old.length;g('Redo').disabled=!newer.length;
    g('Apply').disabled=g('Run').disabled=!limit;
    g('Apply').textContent=limit?'反映　'+(e.length/e.rate).toFixed(2)+'秒 ・ '+e.masks.length+'枠':'区間を確認';
    if(!limit)status(e.from<first39?'この映像は '+first39+' 秒から始まります。':'開始・終了を確認してください。元の区間と完成動画はどちらも0.1〜12秒です。');
    g('Bounds').style.left=100*clamp(e.from/max)+'%';g('Bounds').style.width=100*clamp(Math.min(max-e.from,e.length)/max)+'%';
    for(const id of ['Trim','Look','Place','Cover']){mark(id,tab===id);g(id+'Tab').hidden=tab!==id}
    g('Help').textContent=tab==='Cover'?'ドラッグで範囲指定 ・ 四角をつかんで移動':tab==='Place'?'映像をドラッグして位置を調整':'';
    mark('All',e.fit==='all');mark('Fill',e.fit==='cover');mark('Flip',e.flip);
    const covered=e.masks.some(mask=>{
     const [x,y,w,h]=geometry.bounds(mask);
     const span=(v,size,max)=>Math.max(0,Math.min(v+size,max)-Math.max(0,v));
     return span(x,w,geometry.w)*span(y,h,geometry.h)>geometry.w*geometry.h*.55;
    });
    if(covered)g('Help').textContent='隠す枠が画面の半分以上を覆っています。構図を確認してください。';
    g('Load').disabled=!savedLook();
    function assign(id,v){const n=Math.round(v*100);g(id).value=n;g('V'+id).textContent=n+'%'}
    assign('Zoom',e.zoom);assign('PanX',e.panX);assign('PanY',e.panY);
    g('PanX').disabled=geometry.width<=geometry.w+.001;
    g('PanY').disabled=geometry.height<=geometry.h+.001;
    g('Masks').innerHTML=e.masks.map((_,i)=>'<button type="button" data-mask39="'+i+'" aria-pressed="'+(i===active)+'">枠 '+(i+1)+'</button>').join('');
    g('Delete').disabled=!m;g('BoundsEdit').hidden=!m;
    g('New').disabled=g('Band').disabled=e.masks.length>=4;
    if(m){
     const [l,t,w,h]=geometry.bounds(m),ww=w/geometry.width,hh=h/geometry.height;
     assign('Width',ww);assign('Height',hh);
     assign('Left',(l-geometry.left)/Math.max(.00001,geometry.width-w));
     assign('Top',(t-geometry.top)/Math.max(.00001,geometry.height-h));
     g('Left').disabled=ww>.99999;g('Top').disabled=hh>.99999;
    }
    read();drawAt();
   }
   function command(id,fn){
    g(id).onclick=()=>{if(drag)return;halt();changed();fn();render()};
   }
   const toggle=()=>{if(drag)return;halt();status('');last=''};
   ['Trim','Look','Place','Cover'].forEach(id=>g(id).onclick=()=>{toggle();tab=id;page.scrollTop=0;render()});
   g('Big').onclick=()=>{g('Big').textContent=canvas.classList.toggle('m39big')?'縮小':'拡大'};
   g('Undo').onclick=()=>{if(!old.length||drag)return;toggle();newer.push(e);e=old.pop();active=e.masks.length-1;render()};
   g('Redo').onclick=()=>{if(!newer.length||drag)return;toggle();old.push(e);e=newer.pop();active=e.masks.length-1;render()};
   g('Seek').oninput=()=>go(+g('Seek').value);
   for(const [k,fn] of [['First',()=>e.from],['Mid',()=>e.from+e.length/2],['Last',()=>end()-.001],['Back',()=>at-.1],['Next',()=>at+.1]])g(k).onclick=()=>go(fn());
   function setSide(side,value){
    const t=fmt39(value);toggle();
    if(!Number.isFinite(value)||t<0||t>max||side==='A'&&t>max-.1||side==='B'&&t<.1){render();return status('指定した秒数が動画の範囲外です。')}
    changed();
    const cap=Math.min(12,12*e.rate),min=Math.max(.1,.1*e.rate);
    if(side==='A'){
     const stop=end();e.from=t;e.length=fmt39(Math.min(max-t,stop>t?Math.min(cap,stop-t):cap));
    }else{
     const start=t>e.from?Math.max(e.from,t-cap):Math.max(0,t-cap);
     e.from=fmt39(start);e.length=fmt39(t-e.from);
    }
    if(e.length<min){e=old.pop();render();status('この速度では区間が短すぎます。');return}
    go(side==='A'?e.from:end()-.001);render();
    const previous=old.at(-1);
    if(side==='A'&&previous&&end()!==fmt39(previous.from+previous.length))status('範囲に合わせて終了を'+end()+'秒に動かしました。');
    else if(side==='B'&&previous&&e.from!==previous.from)status('範囲に合わせて開始を'+e.from+'秒に動かしました。');
   }
   g('In').onclick=()=>setSide('A',at);g('Out').onclick=()=>setSide('B',at>=max-.001?max:at);
   for(const k of ['A','B'])g(k).onchange=()=>setSide(k,g(k).valueAsNumber);
   g('Speed').onchange=()=>{halt();changed();e.rate=+g('Speed').value;render()};
   g('Style').onchange=()=>{halt();changed();e.style=g('Style').value;render()};
   g('Tone').onchange=()=>{halt();changed();e.tone=g('Tone').value;render()};
   g('Keep').onclick=()=>{
    const ok=keep(prefsKey,{style:e.style,tone:e.tone});g('Load').disabled=!savedLook();
    status(ok?'枠と色だけをこの端末に残しました。':'設定を保存できません。');
   };
   command('Load',()=>{const p=savedLook();if(p){e.style=p.style;e.tone=p.tone}});
   const center=()=>{e.zoom=1;e.panX=e.panY=.5};
   command('All',()=>{center();e.fit='all'});command('Fill',()=>{center();e.fit='cover'});
   command('Flip',()=>{e.flip=!e.flip});command('Turn',()=>{e.turn=(e.turn+1)%4});
   command('Reset',()=>{center();e.fit='all';e.flip=false;e.turn=0});
   function fromRect(a,b){
    const l=clamp(Math.min(a[0],b[0])),r=clamp(Math.max(a[0],b[0])),t=clamp(Math.min(a[1],b[1])),bottom=clamp(Math.max(a[1],b[1]));
    return {x:l,y:t,w:r-l,h:bottom-t};
   }
   function setRect(x,y,w,h){
    const a=geometry39(video,e);
    e.masks[active]=fromRect(a.inverse(x,y),a.inverse(x+w,y+h));
   }
   for(const id of ['Zoom','PanX','PanY','Width','Height','Left','Top']){
    g(id).oninput=()=>{
     if(drag)return;halt();changed(id);
     if(['Zoom','PanX','PanY'].includes(id))e[id[0].toLowerCase()+id.slice(1)]=+g(id).value/100;
     else if(e.masks[active]){
      const a=geometry39(video,e),[l,t,w,h]=a.bounds(e.masks[active]),val=+g(id).value/100;
      const width=id==='Width'?a.width*val:w,height=id==='Height'?a.height*val:h;
      const left=id==='Left'?a.left+(a.width-width)*val:lo(l+(w-width)/2,a.left,a.left+a.width-width);
      const top=id==='Top'?a.top+(a.height-height)*val:lo(t+(h-height)/2,a.top,a.top+a.height-height);
      setRect(left,top,width,height);
     }
     render();
    };
    g(id).onchange=()=>{last=''};
   }
   command('New',()=>{const a=geometry39(video,e);active=e.masks.length;setRect(a.w*.32,a.h*.38,a.w*.36,a.h*.24)});
   command('Band',()=>{
    const a=geometry39(video,e),x=Math.max(0,a.left),y=Math.max(0,a.top);active=e.masks.length;
    setRect(x,y,Math.min(a.w,a.width),Math.min(a.h,a.height)*.25);
   });
   command('Delete',()=>{if(active>=0)e.masks.splice(active,1);active=e.masks.length-1});
   g('Masks').onclick=ev=>{const b=ev.target.closest('[data-mask39]');if(b){toggle();active=+b.dataset.mask39;render()}};
   function xy(ev){
    const r=canvas.getBoundingClientRect();
    return [(ev.clientX-r.left)*canvas.width/r.width,(ev.clientY-r.top)*canvas.height/r.height];
   }
   canvas.onpointerdown=ev=>{
    if(drag||!['Place','Cover'].includes(tab)||ev.button>0)return;
    ev.preventDefault();halt();
    const [x,y]=xy(ev),a=geometry39(video,e),[u,t]=a.inverse(x,y);
    if(tab==='Cover'&&(u<0||t<0||u>1||t>1))return status('映像の中を選んでください。');
    const hit=e.masks.map((m,i)=>m.x<=u&&m.x+m.w>=u&&m.y<=t&&m.y+m.h>=t?i:-1).filter(i=>i>=0);
    if(tab==='Cover'&&!hit.length&&e.masks.length>=4)return status('最大4か所です。現在の枠を移動または削除できます。');
    canvas.setPointerCapture(ev.pointerId);drag={id:ev.pointerId,x,y,a,u,t,copy:clone(e),prior:active};status('');
    if(tab==='Cover'){
     active=hit.includes(active)?active:hit.at(-1)??e.masks.length;
     if(!hit.length)setRect(x-a.w*.1,y-a.h*.08,a.w*.2,a.h*.16);
    }
    drawAt();
   };
   canvas.onpointermove=ev=>{
    if(!drag||ev.pointerId!==drag.id)return;
    const {x,y,a,u,t,copy}=drag,[r,b]=xy(ev),[toX,toY]=a.inverse(r,b);
    if(tab==='Place'){
     if(a.width>a.w)e.panX=clamp(copy.panX-(r-x)/(a.width-a.w));
     if(a.height>a.h)e.panY=clamp(copy.panY-(b-y)/(a.height-a.h));
    }else{
     const m=copy.masks[active];
     if(m)e.masks[active]={...m,x:lo(m.x+toX-u,0,1-m.w),y:lo(m.y+toY-t,0,1-m.h)};
     else{
      const rect=fromRect([u,t],[toX,toY]);
      if(rect.w>.004&&rect.h>.004)e.masks[active]=rect;
     }
    }
    drawAt();
   };
   function finishDrag(ev,cancel=false){
    if(!drag||ev.pointerId!==drag.id)return;
    if(cancel){e=drag.copy;active=drag.prior}
    else if(JSON.stringify(e)!==JSON.stringify(drag.copy)){
     old.push(drag.copy);if(old.length>30)old.shift();newer=[];last='';
    }
    drag=null;render();
   }
   canvas.onpointerup=ev=>{canvas.onpointermove(ev);finishDrag(ev)};
   canvas.onpointercancel=canvas.onlostpointercapture=ev=>finishDrag(ev,true);
   g('Run').onclick=async()=>{
    if(playing){halt();drawAt();return}
    if(!valid()||drag)return;
    go(e.from);playing=true;video.playbackRate=e.rate;g('Run').textContent='停止';
    const loop=()=>{
     if(closed||!playing)return;
     if(video.ended||video.currentTime>=end()||document.hidden){go(end()-.001);return}
     at=video.currentTime;read();drawAt();timer=requestAnimationFrame(loop);
    };
    try{await video.play();if(playing&&!closed)loop()}catch{if(playing){halt();status('再生できません。位置のバーで確認してください。')}}
   };
   function leave(commit){
    if(closed)return;
    closed=true;halt();editor39=null;drag=null;
    document.removeEventListener('visibilitychange',hidden);
    if(panel.open)panel.close();panel.remove();canvas.width=1;canvas.height=1;
    if(dead||video!==v)return;
    video.playbackRate=1;
    if(commit){
     const {from,length,...applied}=e;
     clip39=applied;get('mmStart').value=from;get('mmLen').value=length;
     get('mmPoint36').value=Math.round(clamp((at-from)/length)*100);
     repaint();movie.scrollIntoView({block:'center'});
    }else poster();
   }
   const hidden=()=>{if(document.hidden)halt()};
   document.addEventListener('visibilitychange',hidden);
   editor39={drop:()=>leave(false),drawAt};
   g('Apply').onclick=()=>{if(valid()&&!drag)leave(true)};
   g('Cancel').onclick=()=>{if(JSON.stringify(e)===orig||confirm('今回の編集を反映せずに戻りますか？'))leave(false)};
   panel.oncancel=ev=>{ev.preventDefault();g('Cancel').click()};
   panel.onclose=()=>leave(false);
   render();go(initial);
  }

  get('m39Open').onclick=edit39;
  get('m39Shot').onclick=()=>{
   if(!v||!mode||!allowed()||job||fileURL||dead||editor39)return;
   const p=val('mmPoint36')/100,len=val('mmLen'),start=val('mmStart');
   const target=frameAt39(start+Math.min(len-.001,len*p));
   if(v.seeking||v.readyState<2||Math.abs(v.currentTime-target)>.002){
    poster();message('映像を読み込んでいます。場面が切り替わってから押してください。');return;
   }
   const card=document.createElement('canvas');card.width=W;card.height=H;
   try{
    draw(card,{...opt(),cover39:true},p);
    const link=document.createElement('a');link.href=card.toDataURL('image/png');link.download='muscle-paper-cover.png';link.click();
    message('表紙の保存を開始しました。選択中の文字・隠す範囲を含む縦画像です。');
   }catch{message('画像を作れませんでした。別の場面でお試しください。')}
   finally{card.width=1;card.height=1}
  };
  function dropResult(){
   if(fileURL){URL.revokeObjectURL(fileURL);fileURL=''}
   data=null;player.pause();if(player.hasAttribute('src')){player.removeAttribute('src');player.load()}player.hidden=true;
   get('mmOutput').hidden=true;
   get("mmSave").removeAttribute("href");
  }
  function dropVideo(){
   editor39?.drop();clip39=blank39();
   get('mmPoint36').value='45';
   if(v){v.pause();v.onloadeddata=v.onerror=v.onseeked=null;v.removeAttribute('src');v.load();v=null}
   if(source)URL.revokeObjectURL(source);source='';ready=true;payload=null;
  }
  // Additional scenes require an explicit choice. Never export a whole day automatically.
  let extra=[],catalog=[],first=null;
  const desc=x=>({gym:'筋トレ',swim:'水泳',hyrox:'HYROX',contest:'大会'})[x.k]+' ・ '+x.item.label+' '+x.item.value;
  function scenes(o){
   const panel=get('mmMix');
   for(const entry of get("mmSeconds").options)entry.disabled=false;
   if(!mode||!o||linked||v||o.digest43||o.k==='free'||!Number.isInteger(o.day)){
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
  const opt=()=>({...options,motion:get('mmMotion').value,reel:extra,clip:v,points:payload?.points,trace:get('mmTrace').checked,edit39:clip39});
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
   const modern=!!options?.digest43||["arena","ticket"].includes(options?.theme);
   if(get('ssDigest43'))get('ssDigest43').hidden=!!v;
   get("mmMotionRow").hidden=!modern||!!v;
   get("mmScrubRow").hidden=running||!!fileURL||!ready;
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
   get('mmFilm').hidden=!!extra.length||!!linked||!!v||!!options?.item.list||!!options?.digest43;
   get('mmDuration').hidden=!!v;
   get('mmTraceRow').hidden=!payload;get('mmRemove').hidden=!!linked;
   get('mmTrim').hidden=!v||!ready;summary39();
   get('m39Shot').disabled=get('mmMake').disabled=get('mmPlay').disabled=running||!allowed();
   if(mode){
    if(v){get('ssPhoto').parentElement.hidden=true;get('ssCrop').hidden=true;get('ssClear').hidden=true;get('ssStats').parentElement.hidden=true;get('ssBest').parentElement.hidden=true}
    get('mmHelp').textContent=extra.length?'選んだ順に1本の動画にします。映像を重ねるには追加した場面を外してください。':v?'区間全体の写り込みを確認してください。隠す枠は固定で、人物を追いかけません。映像は無音です。':options?.item.list?'選択中の一覧1ページを動画にします。':!modern&&/ベンチ|胸プレス/.test(options?.item.label||'')&&!options?.photo?'ベンチのイラストはイメージです。実際の動き・回数を再現するにはご自身の映像を選んでください。':modern?'場面ごとの文字や写真の動きは下で選べます。':'記録の数字とグラフィックを動かします。';
   }
  }
  function poster(){
   if(!mode||dead||job||!options||!ready||fileURL)return;
   if(editor39){editor39.drawAt();return}
   const n=extra.length+1,p=val("mmPoint36")/100;
   if(v){
    const start=val('mmStart'),len=val('mmLen'),target=frameAt39(start+Math.min(len-.001,len*p));
    get("mmSpot36").textContent='元動画 '+target.toFixed(2)+' 秒 ・ 完成 '+(allowed()?sec().toFixed(2)+' 秒':'区間を確認');
    if(!Number.isFinite(target))return;
    if(Math.abs(v.currentTime-target)>.0015){
     if(lastPoster39!==target){lastPoster39=target;v.currentTime=target}
     else if(!v.seeking)message('その時刻が読み取れません。少し前後に動かしてください。');
     return;
    }
    lastPoster39=null;
    if(v.seeking||v.readyState<2)return;
   }else get("mmSpot36").textContent="場面 "+Math.min(n,1+Math.floor(p*n))+" / "+n+"　・　"+(p*sec()).toFixed(1)+"秒の見本";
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
   else if(!allowed())message(get('ssNotice').textContent|| (v?'開始・長さ・速度を確認してください。元の区間と完成動画は0.1〜12秒です。':'入力を確認してください。'));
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
    first39=Math.max(0,Math.ceil((d.currentTime-1e-7)*1000)/1000);
    if(!Number.isFinite(first39)||d.duration-first39<.0999)return d.onerror();
    lastPoster39=null;
    get('mmStart').min=first39;
    const start=Math.max(first39,Math.min(info?.points?.[0]?.t||0,d.duration-.1));
    const end=Math.min(d.duration,Math.max(start+.1,info?.points?.at(-1)?.t||Math.min(start+6,d.duration)));
    get('mmPoint36').value=0;
    get('mmStart').value=+start.toFixed(3);get('mmLen').value=Math.max(.1,Math.floor(Math.min(12,end-start)*1000+.00001)/1000);
    get('mmSize').textContent='元動画 '+d.duration.toFixed(2)+' 秒　／　音声なし'+(first39?'　先頭 '+first39+' 秒':'');
    ready=true;repaint();
   };
   d.onseeked=poster;
   source=URL.createObjectURL(file);d.src=source;d.load();
   ui();message('映像を読み込んでいます…');
  }
  function alive(j){if(j.stop||dead||job!==j)throw Error('cancel');if(document.hidden)throw Error('background')}
  async function seek(j,t){
   if(!v)return;
   lastPoster39=null;t=frameAt39(t);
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
    if(live&&v){v.playbackRate=clip39.rate;await v.play()}
    const begin=performance.now();
    for(let i=0;i<n;i++){
     alive(j);
     if(live){
      const wait=begin+i*1000/FPS-performance.now();if(wait>1)await pause(wait);
      i=Math.min(n-1,Math.max(i,Math.floor((performance.now()-begin)*FPS/1000)));
     }else if(v)await seek(j,Math.min(v.duration-.001,start+i/FPS*clip39.rate));
     else if(i%4===0)await pause(0);
     alive(j);
     // タイマーの遅延で終点を越えた映像を描き足さない。
     if(!v||v.currentTime<start+duration*clip39.rate)draw(movie,opt(),i/(n-1));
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
    v?.pause();if(v)v.playbackRate=1;job=null;
    if(!dead){ui();if(again)run(true,true);else if(!fileURL)poster()}
   }
  }
  get('mmVideo').onclick=()=>{if(mode)return;mode=true;if(get('ssTheme').value==='clear')get('ssTheme').value='night';repaint()};
  get('mmStill').onclick=()=>{if(!mode||linked)return;
   if(v&&(clip39.masks.length||clip39.style!=='card'||clip39.turn||clip39.flip||clip39.zoom!==1)&&!confirm('画像に切り替えると元動画と編集を外します。切り替えますか？'))return;
   mode=false;dropVideo();repaint()};
  get('mmPlay').onclick=()=>run(false);get('mmMake').onclick=()=>run(true);get('mmCancel').onclick=stop;
  get('mmRemove').onclick=()=>{if(v&&clip39.masks.length&&!confirm('元動画と写り込みの編集を外しますか？'))return;dropVideo();repaint()};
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
 // 期間の自動集計と分け、選手が明示的に選んだ記録だけで短い映像を組む。
 const sport46={gym:'筋トレ',swim:'水泳',hyrox:'HYROX'};
 const badge46={gym:'STRENGTH',swim:'SWIM',hyrox:'HYROX'};
 const inks46={
  track:['#0c1017','#fbfbef','#d2ff54','#62e7f6','#ff9567'],
  coast:['#f6f1e2','#172332','#f5c14f','#86d8dc','#fc8e64'],
  night:['#1e1741','#f8f6ff','#b9a0ff','#76eec6','#ff9ac7']
 };
 const stamp46=d=>isoOf(d).replaceAll('-','.');
 const index46=i=>String(i+1).padStart(2,'0');
 function records46(){
  const src=[];
  function put(k,l,ref,label,value,kind,sub='',relation=null){
   if(!Number.isInteger(l.d)||l.d>today())return;
   const key=JSON.stringify([k,l.id,l.d,ref]);
   src.push({key,k,d:l.d,label,value,kind,sub,relation});
  }
  for(const l of logs()){
   if(l.k==='g'){
    const rows=[];
    l.x.forEach(([name,sets],i)=>{
     let n=0;
     sets.forEach(([w,r,t],j)=>{
      if(kindOf(t)==='u'||!(r>0))return;
      const tag=kindOf(t)==='f'?'補助あり':kindOf(t)==='d'?'ドロップ':'';
      const relation=!t&&w>0&&unitOf(name)==='回'?[JSON.stringify([name,w]),r]:null;
      rows.push([i+'-'+j,name,(w?w+'kg × ':'')+r+unitOf(name),tag||'ワークセット',++n+'セット目',relation]);
     });
    });
    if(rows.length)put('gym',l,'work','ワークセット',rows.length+' SET'+(rows.length>1?'S':''),'セット数');
    for(const row of rows)put('gym',l,...row);
   }else if(l.k==='s'){
    if(l.dist>0)put('swim',l,'distance','泳いだ距離',yen(l.dist)+' m','練習距離');
    (l.tm||[]).forEach(([stroke,d,pool,t],i)=>{
     const relation=SWST[stroke]&&d>0&&pool>0?[JSON.stringify([stroke,d,pool]),Math.round(100*t)]:null;
     if(t>0)put('swim',l,i,d+'m '+(SWST[stroke]||'水泳'),swT(t),pool+'mプール','計時 '+(i+1),relation);
    });
   }
  }
  for(const l of hyLogs()){
   const standard=!l.team40&&hyFull(l)&&l.s.filter(e=>e[0]==='s').length===8;
   const relation=standard?[JSON.stringify([l.k,l.dv]),Math.round(l.t*10)]:null;
   if(l.t>0)put('hyrox',l,'total',l.k==='r'?'大会タイム':'練習タイム',replay37.clock(l.t),'全体','',relation);
   let run=0;
   l.s.forEach(([type,i,t],j)=>{
    if(type==='r')run++;
    if(t>0&&(type==='r'||type==='s'))put('hyrox',l,j,type==='r'?'RUN '+run:HYS[i]?.n||'種目',replay37.clock(t),type==='r'?'ラン区間':'種目区間','区間 '+(j+1));
   });
  }
  return src.sort((a,b)=>b.d-a.d);
 }
 const rule46={gym:'同じ種目・重量の通常セットの回数',swim:'同じ泳法・距離・プール長のタイム',hyrox:'同部門・大会か練習の区分が同じフル計時'};
 const like46=(a,b)=>a?.relation&&a.k===b.k&&a.relation[0]===b.relation?.[0];
 function gap46(a,b){
  const d=b.relation[1]-a.relation[1];
  if(!d)return '最初の場面と同じ';
  const size=a.k==='gym'?Math.abs(d)+'回':a.k==='swim'?(Math.abs(d)/100).toFixed(2)+'秒':(Math.abs(d)/10).toFixed(1)+'秒';
  return '最初から '+(d<0?'−':'+')+size;
 }
 function timeline46(s,time){
  let at=0;
  for(let i=0;i<s.shots.length;i++){
   const end=at+s.shots[i].seconds;
   if(time<end||(!s.end&&i===s.shots.length-1))return {i,start:at,local:clamp((time-at)/(end-at))};
   at=end;
  }
  return {i:s.shots.length,start:at,local:clamp((time-at)/2)};
 }
 // 画像と動画の最終ページを同じ座標系で描く。全表示値は出力直前に絞り込んだものだけ。
 function frame46(c,s,sec=null){
  const x=c.getContext('2d',{alpha:false}),[bg,fg,...colors]=inks46[s.paint],dark='#111722';
  const n=s.shots.length,pos=sec==null?null:timeline46(s,sec),page=!pos||pos.i===n;
  const phase=pos&&s.motion!=='cut'?pos.local:0;
  const accent=a=>colors[['gym','swim','hyrox'].indexOf(a.k)];
  const font='Arial, "Yu Gothic UI", "Hiragino Sans", sans-serif';
  function say(str,left,base,size,max,color=fg,bold=800,italic=false,align='left'){
   x.textAlign=align;x.textBaseline='alphabetic';x.fillStyle=color;
   x.font=(italic?'italic ':'')+bold+' '+size+'px '+font;
   const used=Math.min(x.measureText(str).width,max);
   x.fillText(str,left,base,max);return used;
  }
  function box(l,t,w,h,color){x.fillStyle=color;x.fillRect(l,t,w,h)}
  function slash(l,t,w,h,color,gap=0){
   x.fillStyle=color;x.beginPath();x.moveTo(l+gap,t);x.lineTo(l+w+gap,t);x.lineTo(l+w,t+h);x.lineTo(l,t+h);x.closePath();x.fill();
  }
  function art(a,l,t,w,h,crop=0,p=0){
   x.save();x.beginPath();x.moveTo(l+crop,t);x.lineTo(l+w,t);x.lineTo(l+w,t+h);x.lineTo(l,t+h);x.closePath();x.clip();
   const pic=a.picture,W=pic?pic.width:1080,H=pic?pic.height:780;
   const scale=Math.max(w/W,h/H)*(1+p*.05);
   x.translate(l+(w-W*scale)*(pic?a.cx:.5),t+(h-H*scale)*(pic?a.cy:.5));x.scale(scale,scale);
   if(pic)x.drawImage(pic,0,0);else story31.graphic36(x,a.k,accent(a),p);
   x.restore();
  }
  x.save();x.setTransform(c.width/1080,0,0,c.width/1080,0,0);
  const feed=c.width*5===c.height*4;
  if(feed){
   box(0,0,1080,1350,bg);
   for(let i=0;i<3;i++)box(0,450*i,17,450,accent(s.shots[i%n]));
   for(let i=0;i<73;i++)box(1037,26+i*18,i%4?8:20,2,fg+'75');
   x.translate(88,-103);x.scale(.837,.837);
  }
  box(0,0,1080,1920,bg);
  const tint=accent(s.shots[page?0:pos.i]);
  const haze=x.createRadialGradient(930,120,20,930,120,1020);
  haze.addColorStop(0,tint+'2f');haze.addColorStop(1,tint+'00');box(0,0,1080,1180,haze);
  for(let i=0;i<3;i++)slash(67+i*24,192,15,37,accent(s.shots[i%n]),14);
  say('PERSONAL   /   SERIES',165,223,32,510);
  say(page?'COLLECTION  '+index46(n-1):index46(pos.i)+'   /   '+index46(n-1),1010,223,32,310,fg,700,false,'right');
  box(70,252,940,2,fg+'70');
  if(page){
   say(s.title,61,388,121,937,fg,900,true);
   const h=(1156-20*(n-1))/n;
   s.shots.forEach((a,i)=>{
    const top=447+i*(h+20),col=accent(a),single=n===1;
    const r=pos&&s.motion==='wipe'?1-ease(phase*4-i*.23):0;
    x.save();x.translate(0,45*r);x.globalAlpha=1-r*.6;
    box(70,top,940,h,col);
    const base=single?top+680:top;
    if(single)art(a,70,top,940,650,0,phase);
    else art(a,619,top,391,h,Math.min(h*.24,106),phase);
    if(!single)slash(630,top,9,h,dark,Math.min(h*.24,106));
    const size=single?847:510,dy=n===2?72:0;
    box(106,base+37+dy,73,47,dark);
    say(index46(i),142,base+73+dy,34,61,col,900,false,'center');
    say(badge46[a.k],199,base+74+dy,37,251,dark,900,true);
    if(a.date)say(a.date,626,base+73+dy,25,172,dark,700,false,'right');
    say(a.name,109,base+151+dy,50,size,dark,800);
    say(a.metric,102,base+257+dy,98,size,dark,900,true);
    say(a.caption,109,base+328+dy,36,size,dark,700);
    if(n===2)for(let j=0;j<22;j++)slash(108+j*20,base+470,7,31,dark+'59',11);
    x.restore();
   });
  }else{
   const {i}=pos,a=s.shots[i],col=accent(a);
   const reveal=s.motion==='wipe'?1-ease(phase*4):0;
   x.save();x.translate(0,30*reveal);
   say(s.title,68,352,86,922,fg,900,true);
   art(a,70,414,940,664,0,phase);
   slash(70,1012,365,85,col,40);say(badge46[a.k],105,1072,46,282,dark,900,true);
   if(a.date)say(a.date,1004,1156,36,300,fg,700,false,'right');
   say(a.name,72,1256,75,930,fg,800);
   say(a.metric,58,1454,177,937,s.paint==='coast'?fg:col,900,true);
   say(a.caption,72,1553,51,932,fg,700);
   x.restore();
   if(reveal)slash(70,413,940*reveal,666,col,0);
  }
  const steps=n+(s.end?1:0),bar=(940-13*(steps-1))/steps;
  if(pos&&!s.stillFrame){
   for(let i=0;i<steps;i++){
    const l=70+i*(bar+13),color=i===n?fg:accent(s.shots[i]);
    box(l,1650,bar,10,fg+'45');
    if(i<=pos.i)box(l,1650,bar*(i===pos.i&&s.motion!=='cut'?phase:1),10,color);
   }
   if(s.motion==='soft'&&pos.i>0&&phase<.15){x.globalAlpha=1-ease(phase/.15);box(0,0,1080,1920,bg)}
  }else{
   box(70,1650,940,2,fg+'66');
   for(let i=0;i<33;i++)box(72+29*i,1654,2,i%4?7:16,fg+'88');
  }
  x.restore();
 }
 const styles46=`<style>
#stDialog #ssReel46{display:flex;width:100%;align-items:center;justify-content:space-between;background:#172435;color:white;border:1px solid #172435;border-radius:12px;padding:10px 11px;gap:3px;margin:7px 0;min-height:46px;font-weight:750;font-size:14px}
#stDialog #ssReel46 span{color:#d2ff54;font-size:12px;white-space:nowrap}
#stDialog #s31[hidden],#stDialog #hl46[hidden],#stDialog #hl46 [hidden]{display:none!important}
#stDialog #hl46{--ink:#15283a;--mint:#d2ff54;color:var(--ink);background:#f1f5f4;border-radius:17px;padding:10px;font-size:14px;line-height:1.48;min-width:0;overflow-wrap:anywhere}
#stDialog #hl46 *{box-sizing:border-box;min-width:0}
#stDialog #hl46 :is(button,a,.add46){cursor:pointer;text-decoration:none;background:#e1eae9;color:#163a43;display:flex;justify-content:center;align-items:center;padding:7px;border:0;border-radius:10px;min-height:43px;font-size:13px;font-weight:740;line-height:1.4;gap:5px;text-align:center;margin:0}
#stDialog #hl46 :is(button,a):disabled{opacity:.48;cursor:default}
#stDialog #hl46 :is(button,input,a,select):focus-visible,#stDialog #hl46 .add46:focus-within{outline:3px solid #1893af;outline-offset:1px}
#stDialog #hl46 .line46{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;margin:8px 0;align-items:stretch}
#stDialog #hl46 .head46{display:flex;gap:6px;align-items:center;justify-content:space-between;margin-bottom:7px}
#stDialog #hl46 .head46 b{font-size:16px;letter-spacing:-.035em}
#stDialog #hl46 .head46 button{min-height:40px;padding:5px 10px}
#stDialog #hl46 .card46{background:white;padding:10px;border-radius:13px;margin-top:8px}
#stDialog #hl46 small{color:#47666b;display:block;line-height:1.55;font-size:12px;margin:4px 0}
#stDialog #hl46 :is(select,input:not([type=checkbox])){min-width:0;width:100%;height:44px;margin:4px 0;padding:6px;border:1px solid #c9d6da;border-radius:9px;background:white;color:var(--ink);font-size:16px}
#stDialog #hl46 :is(#hlSeek,#hlX,#hlY){height:27px;padding:0;accent-color:#146c5e}
#stDialog #hl46 label{display:block;font-size:13px;font-weight:650;margin:0}
#stDialog #hl46 .tick46{display:flex;align-items:center;gap:8px;min-height:40px;font-weight:580}
#stDialog #hl46 .tick46 input{width:18px;height:18px;min-height:18px;margin:0;accent-color:#146c5e}
#stDialog #hl46 :is(.primary46,button[aria-pressed=true],a.primary46){background:#142939;color:#f5fbfc}
#stDialog #hl46 .action46{background:#146352;color:white}
#stDialog #hl46 .spread46{display:grid;grid-template-columns:minmax(0,1fr) minmax(84px,30%);gap:7px}
#stDialog #hl46 .spread46.big46{grid-template-columns:1fr}
#stDialog #hl46 .icon46{display:grid;gap:5px;align-content:start}
#stDialog #hl46 .big46 .icon46{grid-template-columns:repeat(3,1fr)}
#stDialog #hl46 :is(.img46,video){display:block;width:100%;max-width:min(100%,35dvh);margin:auto;border-radius:9px;overflow:hidden;position:relative;align-self:center}
#stDialog #hl46 .big46 .img46{max-width:39dvh}
#stDialog #hl46 canvas{display:block;width:100%;height:auto}
#stDialog #hl46 .guide46:after{content:"";display:block;position:absolute;inset:9% 5% 13%;border:1px dashed white;box-shadow:0 0 0 200px #06132190,0 0 0 1px #15273455;pointer-events:none}
#stDialog #hl46 .scene46{padding:7px 3px;text-align:center;display:block;line-height:1.3;border:1px solid #d7e3e1;background:white}
#stDialog #hl46 .scene46 b{display:block;font-weight:800;font-size:11px;letter-spacing:.02em}
#stDialog #hl46 .scene46 span{display:block;margin-top:5px;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stDialog #hl46 .scene46[aria-pressed=true] b{color:var(--mint)}
#stDialog #hl46 #hlList{max-height:42dvh;overflow:auto;overscroll-behavior:contain;display:grid;gap:6px;margin-top:6px}
#stDialog #hl46 #hlList button{display:block;text-align:left;width:100%;background:#f0f6f4;padding:10px}
#stDialog #hl46 #hlList button b{display:block;font-size:17px;font-variant-numeric:tabular-nums;color:#11584e}
#stDialog #hl46 #hlList button span{display:block;float:right;font-size:13px;font-weight:800;padding:3px 6px;border-radius:6px;background:#d6e9e2}
#stDialog #hl46 details summary{font-weight:740;cursor:pointer;line-height:1.55;min-height:28px;padding:4px}
#stDialog #hl46 .add46{position:relative;overflow:hidden}
#stDialog #hl46 #hlPhoto{opacity:0;position:absolute;inset:0;cursor:pointer}
#stDialog #hl46{scroll-margin-top:72px}
#stDialog #hl46 #hlStatus{font-size:13px;color:#105848;font-weight:700;margin:4px 0}
#stDialog #hl46.play46 #hlPreview{max-width:30dvh}
#stDialog #hl46 #hlMake{flex-direction:column;gap:0}
#stDialog #hl46 #hlMatch{display:flex;flex-direction:column;gap:0;margin:5px 0;width:100%;padding:8px}
#stDialog #hl46 #hlMatch span{font-size:11px;font-weight:500}
#stDialog #hl46 progress{width:100%;accent-color:#23765c}
#stDialog #hl46 #hlProof{font-weight:630}
#stDialog #hl46 .under46{background:none;color:#345860;font-size:12px;text-decoration:underline;min-height:38px}
#stDialog #hl46 #hlDates{grid-template-columns:42px minmax(0,1fr) 42px;align-items:center}
#stDialog #hl46 #hlPicker h3{margin:2px 0 4px;font-size:15px}
</style>`;
 function moments46(body,initial){
  const base=body.querySelector('#s31'),dialog=body.closest('dialog');
  const add=(id,text,more='')=>'<button type="button" id="hl'+id+'" '+more+'>'+text+'</button>';
  const opts=a=>a.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('');
  const check=(id,text)=>'<label class="tick46"><input type="checkbox" id="hl'+id+'">'+text+'</label>';
  const line=(...items)=>'<div class="line46">'+items.join('')+'</div>';
  body.querySelector('#ssDigest43').insertAdjacentHTML('beforebegin',styles46+'<button type="button" id="ssReel46" aria-controls="hl46">ハイライト<span>1〜3場面</span></button>');
  const root=document.createElement('div');root.id='hl46';root.hidden=true;
  root.innerHTML=`<div class="head46"><b>マイハイライト</b>${add('Back','‹ 戻る')}</div>
   <div id="hlWork">
   <div id="hlTimeline" class="line46" aria-label="場面の順番"></div>
   <div class="line46" id="hlRestore" hidden>${add('Undo','削除を取り消す')}</div>
   <div id="hlPicker" class="card46" hidden>
    <div class="head46"><b id="hlWhich"></b>${add('CancelPick','キャンセル')}</div>
    <small>日付も競技も自由に組み合わせ。練習メモは入りません。</small>
    ${add('Match','','hidden aria-pressed="false"')}
    <div class="line46" id="hlSports">${Object.entries(sport46).map(([k,name])=>add(k,name,'data-hsport="'+k+'"')).join('')}</div>
    <div class="line46" id="hlDates">${add('Prev','‹','aria-label="前の記録日"')}<select id="hlDay" aria-label="練習日"></select>${add('Next','›','aria-label="次の記録日"')}</div>
    <div id="hlList"></div><small id="hlEmpty"></small>
   </div>
   <div id="hlStage" hidden>
    <div class="spread46" id="hlView">
     <div class="img46" id="hlPreview"><canvas id="hlArt" width="720" height="1280" aria-label="ハイライトのプレビュー"></canvas></div>
     <div id="hlQuick" class="icon46">${add('Cover','全場面')}${add('Focus','この場面')}${add('Expand','拡大')}${add('PNG','画像保存')}${add('Play','再生')}${add('Make','動画作成','class="action46"')}</div>
    </div>
    <div id="hlSeekBox"><input id="hlSeek" type="range" min="0" max="1000" step="1" aria-label="動画を時間で確認"><small id="hlSpot"></small></div>
    <small id="hlProof"></small>
   </div>
   <div id="hlStatus" role="status"></div>
   <div class="card46" id="hlEditing" hidden>
    <div class="head46"><b id="hlEditingTitle"></b>${add('Swap','記録を変更')}</div>
    <small id="hlSource"></small>
    ${line(add('Earlier','‹ 前へ'),add('Later','後へ ›'),add('Cut','外す'))}
    <label>この場面の一言<input id="hlCaption" type="text" maxlength="16" autocomplete="off" placeholder="任意・16文字まで"></label>
    <div class="line46">${[2,3,4].map(n=>add('Span'+n,n+'秒','data-hseconds="'+n+'"')).join('')}</div>
    <div class="line46"><label class="add46">写真を選ぶ<input id="hlPhoto" type="file" accept="image/jpeg,image/png,image/webp,image/heic"></label>${add('Remove','写真を外す')}</div>
    <div id="hlCrop" hidden><label>左右位置<input type="range" id="hlX" min="0" max="100"></label><label>上下位置<input type="range" id="hlY" min="0" max="100"></label><small>一覧と動画で切り取り範囲が違います。顔や背景を両方で確認してください。</small></div>
    ${line(add('Order','日付順に並べる'),add('AllTime','全場面を同じ秒数に'))}
   </div>
   <div id="hlSetup" hidden>
    <div class="card46" id="hlGrowth" hidden>${check('Delta','最初の場面からの差をのせる')}<small id="hlHow"></small></div>
    <details id="hlDesign" class="card46"><summary>タイトル・色・動き</summary>
     <label>タイトル<input id="hlTitle" maxlength="16" autocomplete="off" placeholder="HIGHLIGHTS"></label>
     <label>配色<select id="hlPaint">${opts([['track','ブラック × ネオン'],['coast','生成り × サンセット'],['night','すみれ × ミント']])}</select></label>
     <label>切り替え方<select id="hlMotion">${opts([['wipe','色を流す'],['soft','柔らかく現れる'],['cut','静止画を切り替える']])}</select></label>
     <label>画像の比率<select id="hlRatio">${opts([['story','ストーリー 9:16'],['feed','投稿用 4:5']])}</select></label>
     ${check('End','最後に全場面を2秒表示')}${check('Guide','余白ガイドを表示（保存対象外）')}
    </details>
    <details id="hlSafety" class="card46"><summary>写るものを確認・隠す</summary>
     ${check('Date','記録の日付を入れる')}${check('Names','筋トレの種目名を入れる')}${check('Private','競技だけで作る')}
     <small>「競技だけ」は記録の数値、名称、写真、入力した文字、日付を全場面で隠します。編集中の内容は手元に残ります。</small>
     <div id="hlCheck"></div>
    </details>
    <small>画像は縦1080×1920または1080×1350。動画は縦720×1280の無音です。元の記録は変わりません。作成内容はストーリー画面を閉じるまで端末内で保持します。</small>
    ${line(add('Reset','選択と入力をすべて消す','class="under46"'))}
   </div></div>
   <div id="hlBusy" hidden><progress id="hlProgress" max="1"></progress>${line(add('Stop','中止'))}</div>
   <div id="hlOutput" hidden><video id="hlFilm" muted controls playsinline></video>${line('<a id="hlSave" class="primary46" download>動画を保存</a>',add('Again','編集に戻る'))}</div>
   `;
  body.append(root);
  const q=id=>root.querySelector('#hl'+id),checked=id=>q(id).checked;
  const entry=body.querySelector('#ssReel46'),canvas=q('Art'),film=q('Film');
  const msg=t=>{if(!dead)q('Status').textContent=t};
  const reduce=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let sport='gym',day,source=[],items=[],photos=0,dead=false,active=0,at=null,mode='page',picker=-1,undo=null,progress=null,output='',prevScroll=0,match=false;
  function defaults(){
   q('Title').value='';q('Motion').value=reduce()?'cut':'wipe';q('Paint').value='track';q('Ratio').value='story';
   for(const k of ['Private','Guide','Date','Names','Delta'])q(k).checked=false;
   q('End').checked=true;
   q('View').classList.remove('big46');q('Expand').textContent='拡大';
   q('Design').open=q('Safety').open=false;
  }
  defaults();
  const stay=()=>root.scrollIntoView({block:'start'});
  const fmt=r=>r.label+'　'+r.value+'　'+(r.sub?r.sub+' ／ ':'')+r.kind;
  const comparable=()=>items.length>1&&items.every(({r},i)=>like46(items[0].r,r)&&(!i||r.d>items[i-1].r.d));
  function readings(){
   const priv=checked('Private');
   const deltas=checked('Delta')&&comparable();
   const shots=items.map((t,i)=>{
    const {r}=t,gym=r.k==='gym',modifier=gym&&['補助あり','ドロップ'].includes(r.kind)?'・'+r.kind:'';
    const name=gym&&!checked('Names')?r.kind:r.label+modifier;
    const details=priv?'':gym&&name===r.kind?r.sub:r.kind===r.label?'':r.kind;
    return {k:r.k,name:priv?sport46[r.k]:name,metric:priv?badge46[r.k]:r.value,caption:priv?'':deltas?(i?gap46(items[0].r,r):'基準の記録'):t.caption.trim()||(modifier?r.sub:details),
     picture:priv?null:t.image,date:!priv&&checked('Date')?stamp46(r.d):'',seconds:t.seconds,cx:t.cx,cy:t.cy};
   });
   const end=checked('End')&&shots.length>1;
   return {shots,title:priv?'HIGHLIGHTS':q('Title').value.trim()||'HIGHLIGHTS',paint:q('Paint').value,motion:q('Motion').value,end,
    total:shots.reduce((sum,a)=>sum+a.seconds,0)+(end?2:0)};
  }
  function draw(){
   if(dead||progress||!items.length)return;
   const s=readings();
   if(mode==='focus')at=items.slice(0,active).reduce((v,x)=>v+x.seconds,0)+items[active].seconds*.68;
   else if(mode==='page')at=null;
   else at=clamp(at/s.total)*s.total;
   const a=at==null?null:timeline46(s,at),end=a?.i===items.length;
   const feed=q('Ratio').value==='feed'&&mode!=='time';
   if(canvas.height!==(feed?900:1280))canvas.height=feed?900:1280;
   frame46(canvas,{...s,stillFrame:mode!=='time'},at);
   q('Cover').setAttribute('aria-pressed',String(!a||end));q('Focus').setAttribute('aria-pressed',String(a&&active===a.i||false));
   q('Preview').classList.toggle('guide46',checked('Guide')&&!feed);
   q('Seek').value=Math.round(1000*(at??(s.end?s.total-1:0))/s.total);
   q('Spot').textContent=(!a?'全場面の画像':(end?'最後の一覧':'場面 '+(a.i+1))+(mode==='time'?' ・ '+at.toFixed(1)+'秒':''))+(feed?' ・ 4:5':'')+'　／　動画 '+s.total+'秒'+(mode==='time'?'（画像保存は'+(q('Ratio').value==='feed'?'4:5':'9:16')+'の完成図）':'');
   q('Make').innerHTML='動画を作る<span>'+s.total+'秒</span>';
   q('PNG').textContent=a&&!end?'場面を保存':'一覧を保存';
   q('Proof').textContent=checked('Private')?'競技名だけで作成中。日付や記録、写真、入力した文章は隠れます。':
    '保存内容　記録の数値'+(s.shots.some(x=>x.date)?'・日付':'')+(checked('Names')&&s.shots.some(x=>x.k==='gym')?'・種目名':'')+
    (s.shots.some(x=>x.picture)?'・写真':'')+(q('Title').value.trim()||(!checked('Delta')&&items.some(x=>x.caption.trim()))?'・入力した文字':'')+(checked('Delta')?'・差':'');
   q('Check').replaceChildren(...s.shots.map((a,i)=>{
    const line=document.createElement('small');
    line.textContent=index46(i)+'　'+[a.date,a.name,a.metric,a.caption,a.picture?'写真あり':''].filter(Boolean).join(' ／ ');return line;
   }));
   q('End').disabled=items.length===1;
   q('End').parentElement.hidden=items.length===1;
   for(const key of ['Date','Names','Title','Caption','Photo'])q(key).disabled=checked('Private');
   q('Crop').hidden=!items[active].image||checked('Private');
   q('Remove').disabled=!items[active].image;
   q('Names').parentElement.hidden=!items.some(a=>a.r.k==='gym');
   q('Growth').hidden=checked('Private')||!comparable();
   q('How').textContent=(rule46[items[0].r.k]||'')+'を比較。オンにすると一言に代わって選んだ記録同士の差を表示します。ベストの判定はしません。';
   q('Caption').disabled=checked('Private')||checked('Delta');
   q('Source').hidden=q('Caption').parentElement.hidden=q('Title').parentElement.hidden=checked('Private');
   q('Photo').parentElement.parentElement.hidden=checked('Private');
  }
  function timeline(){
   q('Timeline').innerHTML=items.map(({r,seconds},i)=>'<button type="button" class="scene46" data-hscene="'+i+'" aria-pressed="'+(i===active&&picker<0)+'"><b>'+index46(i)+'　'+seconds+' 秒</b><span>'+sport46[r.k]+'</span></button>').join('')+
    (items.length<3&&picker<0?add('Add','＋ 場面'):'');
   q('Timeline').hidden=!items.length;
   q('Restore').hidden=!undo;
  }
  function pick(){
   const first=items[0]?.r;
   const likewise=first?.relation&&picker>0?source.filter(x=>like46(first,x)&&x.d!==first.d&&!items.some(t=>t.r.d===x.d)):[];
   q('Match').hidden=!likewise.length;
   if(!likewise.length)match=false;
   q('Match').setAttribute('aria-pressed',String(match));
   q('Match').innerHTML=match?'同じ条件の絞り込みを解除':'最初の場面と同じ条件を探す<span>'+(rule46[first?.k]||'')+'</span>';
   q('Sports').hidden=match;
   const rows=match?likewise:source.filter(x=>x.k===sport),days=[...new Set(rows.map(x=>x.d))];
   if(!days.includes(day))day=days[0];
   const current=rows.filter(r=>r.d===day),j=days.indexOf(day);
   q('Which').textContent='場面 '+(picker+1)+(picker===items.length?' を選ぶ':' を変更');
   q('CancelPick').hidden=!items.length;
   for(const btn of q('Sports').children){
    btn.setAttribute('aria-pressed',String(btn.dataset.hsport===sport));
   }
   q('Dates').hidden=!days.length;
   q('Prev').disabled=j<0||j===days.length-1;q('Next').disabled=j<=0;
   q('Day').replaceChildren(...days.map(d=>new Option(stamp46(d),d,false,d===day)));
   const counts=new Map();
   q('List').replaceChildren(...current.map((r,i)=>{
    const b=document.createElement('button');b.type='button';
    const selected=items.findIndex(x=>x.r.key===r.key&&JSON.stringify(x.r)===JSON.stringify(r));
    b.disabled=selected>=0;
    const txt=document.createElement('div'),sub=document.createElement('small'),v=document.createElement('b'),badge=document.createElement('span');
    badge.textContent=b.disabled?'場面 '+(selected+1):'＋ 選択';
    const ident=JSON.stringify([r.label,r.kind,r.value,r.sub]),n=(counts.get(ident)||0)+1;counts.set(ident,n);
    txt.textContent=r.label;
    sub.textContent=[r.kind,r.sub,n>1?'同じ記録 '+n+'件目':''].filter(Boolean).join(' ・ ');
    v.textContent=r.value;
    b.append(badge,txt,v,sub);b.dataset.hrecord=i;
    b.onclick=()=>{
     if(b.disabled||picker<0||picker>items.length||picker>=3||items.some((t,p)=>p!==picker&&t.r.key===r.key))return;
     const last=items[picker];
     if(last&&(last.caption||last.image)&&!confirm('この場面の写真と一言も外して、記録を変更しますか？'))return;
     items[picker]={r,caption:'',seconds:last?.seconds||3,image:null,cx:.5,cy:.5};active=picker;undo=null;
     editor('focus',true);
    };
    return b;
   }));
   q('List').scrollTop=0;
   q('Empty').textContent=!days.length?'この競技に選べる記録がありません。先に練習を記録するか、別の競技を選んでください。':
    current.every(r=>items.some(x=>x.r.key===r.key))?'この日の記録は選択済みです。日付か競技を変えてください。':'筋トレはアップを除きます。タイムや距離は選んだ記録の値です。';
  }
  function openPick(i){
   if(progress||photos)return;
   picker=i;match=false;timeline();
   if(items[i]){sport=items[i].r.k;day=items[i].r.d}
   q('Picker').hidden=false;
   for(const k of ['Stage','Editing','Setup'])q(k).hidden=true;
   msg('');pick();stay();
  }
  function editor(next='focus',up=false){
   if(!items.length)return openPick(0);
   picker=-1;mode=next;msg('');
   if(!comparable())q('Delta').checked=false;
   q('Picker').hidden=true;
   for(const k of ['Stage','Editing','Setup'])q(k).hidden=false;
   active=Math.min(active,items.length-1);
   const t=items[active];
   timeline();
   q('EditingTitle').textContent='場面 '+index46(active)+'　'+sport46[t.r.k];
   q('Source').textContent='元の記録　'+stamp46(t.r.d)+' ／ '+fmt(t.r);
   q('Caption').value=t.caption;
   q('X').value=100*t.cx;q('Y').value=100*t.cy;
   q('Earlier').disabled=active===0;
   q('Later').disabled=active===items.length-1;
   q('Order').parentElement.hidden=items.length<2;
   for(const btn of root.querySelectorAll('[data-hseconds]'))btn.setAttribute('aria-pressed',String(+btn.dataset.hseconds===t.seconds));
   draw();
   if(up)stay();
  }
  q('Timeline').onclick=e=>{
   const b=e.target.closest('button');if(!b||progress||photos)return;
   if(b.id==='hlAdd')return openPick(items.length);
   active=+b.dataset.hscene;editor('focus');
  };
  q('Sports').onclick=e=>{
   const k=e.target.closest('button')?.dataset.hsport;
   if(k){sport=k;pick()}
  };
  q('Day').onchange=()=>{day=+q('Day').value;pick()};
  q('Match').onclick=()=>{match=!match;pick()};
  const changeDate=n=>{q('Day').selectedIndex+=n;q('Day').onchange()};
  q('Prev').onclick=()=>changeDate(1);q('Next').onclick=()=>changeDate(-1);
  q('CancelPick').onclick=()=>editor(mode,true);
  q('Swap').onclick=()=>openPick(active);
  function move(delta){
   if(photos)return;
   const i=active+delta;if(i<0||i>=items.length)return;
   [items[i],items[active]]=[items[active],items[i]];
   active=i;editor('page',true);
  }
  q('Earlier').onclick=()=>move(-1);q('Later').onclick=()=>move(1);
  q('Order').onclick=()=>{
   const a=items[active];items.sort((a,b)=>a.r.d-b.r.d);active=items.indexOf(a);editor('page',true);
  };
  q('Cut').onclick=()=>{
   if(photos)return;
   undo={i:active,t:items.splice(active,1)[0]};editor('page',true);
  };
  q('Undo').onclick=()=>{
   if(!undo||items.length>=3||photos)return;
   active=Math.min(undo.i,items.length);
   items.splice(active,0,undo.t);undo=null;editor('page',true);
  };
  q('Caption').oninput=()=>{items[active].caption=q('Caption').value;mode='focus';draw()};
  for(const b of root.querySelectorAll('[data-hseconds]'))b.onclick=()=>{items[active].seconds=+b.dataset.hseconds;editor()};
  q('AllTime').onclick=()=>{for(const t of items)t.seconds=items[active].seconds;editor('page',true)};
  q('Title').oninput=draw;
  q('Ratio').onchange=()=>{if(mode==='time')mode='page';msg('動画は縦9:16です。余白ガイドは縦9:16の見本で表示します。');draw()};
  for(const key of ['Paint','Motion','Guide','End','Date','Names','Private','Delta'])q(key).onchange=()=>{msg('');draw()};
  q('Cover').onclick=()=>{mode='page';draw()};
  q('Focus').onclick=()=>{mode='focus';draw()};
  q('Expand').onclick=()=>{q('Expand').textContent=q('View').classList.toggle('big46')?'縮小':'拡大';q('View').scrollIntoView({block:'center'})};
  q('Seek').oninput=()=>{
   const s=readings();mode='time';at=+q('Seek').value/1000*s.total;
   const {i}=timeline46(s,at);
   if(i!==active&&i<items.length){active=i;editor(mode)}else draw();
  };
  for(const p of ['X','Y'])q(p).oninput=()=>{
   items[active][p==='X'?'cx':'cy']=+q(p).value/100;draw();
  };
  q('Photo').onchange=()=>{
   const file=q('Photo').files?.[0];q('Photo').value='';
   if(!file||progress||photos||checked('Private'))return;
   if(file.size>25*1024*1024||!/^image\/(png|jpeg|webp|heic)$/i.test(file.type))return msg('25MB以下の写真を選んでください。');
   const t=items[active],img=new Image(),url=URL.createObjectURL(file);
   const seq=++photos;
   const finish=err=>{
    URL.revokeObjectURL(url);
    if(dead||seq!==photos)return;
    photos=0;msg(err);
    if(!err&&picker<0)editor('focus');
   };
   msg('写真を準備しています…');
   img.onerror=()=>finish('読み込めません。JPEGかPNGでお試しください。');
   img.onload=()=>{
    if(dead||seq!==photos||!items.includes(t))return finish('');
    const W=img.naturalWidth,H=img.naturalHeight;
    if(!W||!H||W*H>52000000)return finish('写真が大きいため、縮小後にお試しください。');
    try{
     const pic=document.createElement('canvas'),scale=Math.min(1,1440/Math.max(W,H));
     pic.width=Math.max(1,Math.round(W*scale));pic.height=Math.max(1,Math.round(H*scale));
     pic.getContext('2d').drawImage(img,0,0,pic.width,pic.height);
     t.image=pic;t.cx=t.cy=.5;finish('');
    }catch{finish('この画像は使えません。別の写真を選んでください。')}
   };img.src=url;
  };
  q('Remove').onclick=()=>{if(!photos){items[active].image=null;editor()}};
  function current(){
   source=records46();
   const now=new Map(source.map(r=>[r.key,JSON.stringify(r)]));
   return items.every(t=>JSON.stringify(t.r)===now.get(t.r.key));
  }
  q('PNG').onclick=()=>{
   if(progress||photos||!items.length)return;
   if(!current())return msg('元の記録が変わりました。選び直してください。');
   const c=document.createElement('canvas');c.width=1080;c.height=q('Ratio').value==='feed'?1350:1920;
   try{
    const s=readings(),pos=at==null?null:timeline46(s,at);
    const solo=pos&&pos.i<items.length;
    const time=solo?pos.start+s.shots[pos.i].seconds*.68:null;
    frame46(c,{...s,stillFrame:true},time);
    const a=document.createElement('a');a.download='highlights'+(solo?'-'+index46(pos.i):'')+'.png';
    a.href=c.toDataURL('image/png');a.click();
    msg(solo?'この場面を文字が出そろった状態で保存します。':'全場面を1枚の画像として保存します。');
   }catch{msg('画像を作れませんでした。写真を減らしてお試しください。')}
   finally{c.width=c.height=1}
  };
  function clearVideo(){
   film.pause();if(film.hasAttribute('src')){film.removeAttribute('src');film.load()}
   if(output)URL.revokeObjectURL(output);output='';
   q('Save').removeAttribute('href');q('Output').hidden=true;q('Work').hidden=false;
  }
  const stop=()=>{if(progress)progress.stop=true};
  const suspend=()=>{if(document.hidden){stop();film.pause()}};
  async function play(make){
   if(progress||dead||photos||!items.length||root.hidden)return;
   if(!current())return msg('元の記録が変わりました。選び直してください。');
   const s=readings(),count=s.total*FPS;
   const run=progress={stop:false};
   const alive=()=>{if(run.stop||dead||document.hidden||!root.isConnected)throw Error('stop')};
   clearVideo();
   if(canvas.height!==1280)canvas.height=1280;
   q('Preview').classList.toggle('guide46',checked('Guide'));
   q('Busy').hidden=false;q('Progress').value=0;root.classList.add('play46');
   q('Busy').after(q('Status'));
   q('Back').disabled=true;
   for(const k of ['Timeline','Restore','Quick','Editing','Setup','SeekBox'])q(k).hidden=true;
   const expanded=q('View').classList.contains('big46');
   q('View').classList.add('big46');
   msg(make?'端末内で動画を作成中です。画面を開いたままお待ちください。':'再生中');
   stay();
   try{
    let blob=null;
    for(let pass=0;pass<2;pass++){
     let encoder=null;
     try{
      alive();frame46(canvas,s,0);
      if(make){
       if(!pass)try{encoder=await avc(canvas)}catch{}
       alive();if(!encoder)encoder=recorder(canvas);
       if(!encoder)throw Error('unsupported');
      }
      const live=!make||encoder.real,begin=performance.now();
      for(let i=0;i<count;i++){
       alive();
       if(live){
        const ms=begin+i*1000/FPS-performance.now();if(ms>1)await pause(ms);
        i=Math.min(count-1,Math.max(i,Math.floor((performance.now()-begin)*FPS/1000)));
       }else if(i%4===0)await pause(0);
       alive();frame46(canvas,s,i/FPS);q('Progress').value=(i+1)/count;
       if(encoder)await encoder.add(i);
      }
      if(make){
       blob=await encoder.finish(count);alive();
       if(!blob||blob.size<800)throw Error('empty');
      }
      break;
     }catch(e){
      alive();if(!encoder||encoder.real||pass)throw e;
      msg('別の形式で動画を作成しています。');
     }finally{try{encoder?.close()}catch{}}
    }
    alive();
    if(make){
     if(!current())throw Error('changed');
     const format=blob.type.startsWith('video/mp4')?'mp4':'webm';
     output=URL.createObjectURL(blob);film.src=output;film.load();
     q('Save').href=output;q('Save').download='highlights.'+format;
     q('Save').textContent=format.toUpperCase()+' 保存';
     q('Output').hidden=false;q('Work').hidden=true;
     msg('完成　'+s.total+'秒 ／ '+(blob.size/1048576).toFixed(1)+' MB。内容を確認して保存してください。');
    }else msg('再生終了。保存するときは動画の秒数が付いたボタンを押してください。');
   }catch(e){
    clearVideo();
    msg(e.message==='stop'||run.stop?'中止しました。':e.message==='changed'?'元の記録が変わりました。選び直してください。':'動画を作れませんでした。画像で保存するか、場面を減らしてお試しください。');
   }finally{
    progress=null;
    if(!dead){
     q('Busy').hidden=true;root.classList.remove('play46');
     if(output)q('Output').after(q('Status'));else q('Stage').after(q('Status'));
     q('Back').disabled=false;
     for(const k of ['Timeline','Quick','Editing','Setup','SeekBox'])q(k).hidden=false;
     q('View').classList.toggle('big46',expanded);timeline();draw();stay();
    }
   }
  }
  q('Play').onclick=()=>play(false);q('Make').onclick=()=>play(true);q('Stop').onclick=stop;
  q('Save').onclick=e=>{
   if(!output||!current()){
    e.preventDefault();clearVideo();q('Stage').after(q('Status'));
    msg('元の記録が変わりました。場面を選び直して作成してください。');
   }
  };
  q('Again').onclick=()=>{clearVideo();q('Stage').after(q('Status'));msg('');draw();stay()};
  function reset(){
   clearVideo();items=[];undo=null;active=0;mode='page';at=null;
   defaults();
   canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
   q('Caption').value='';q('Source').textContent=q('Check').textContent='';
   source=records46();openPick(0);
  }
  q('Reset').onclick=()=>{
   if(!progress&&!photos&&confirm('ハイライトの写真、入力と選択を消します。元の記録は残ります。よろしいですか？'))reset();
  };
  q('Back').onclick=()=>{
   if(progress||photos)return;
   film.pause();root.hidden=true;base.hidden=false;
   if(dialog)dialog.scrollTop=prevScroll;
   entry.focus({preventScroll:true});
  };
  entry.onclick=()=>{
   if(progress||dead)return;
   prevScroll=dialog?.scrollTop||0;
   base.querySelector('#mmPlayer')?.pause();base.hidden=true;root.hidden=false;
   source=records46();
   if(items.length&&!current()){
    reset();msg('元の記録に変更があったため、場面を選び直してください。');return;
   }
   if(!items.length){
    const origin=initial();
    sport=source.some(r=>r.k===origin.sport)?origin.sport:source[0]?.k||'gym';
    day=origin.day;openPick(0);
   }
   stay();
  };
  document.addEventListener('visibilitychange',suspend);
  return {close(){
   dead=true;stop();clearVideo();items=[];source=[];undo=null;
   document.removeEventListener('visibilitychange',suspend);canvas.width=canvas.height=1;
  }};
 }
 return {mount,draw,moments46,records46,codec53:{avc,recorder,FPS}};
})();
