/* Local 2-D tracking of one high-contrast feature, not pose recognition. */
function form29(body,onDispose){
  const drills=[
    ['ベンチプレス','真横から撮り、腕を伸ばした位置でプレートの中心付近の目印を選びます。','下ろす','押す',1],
    ['スクワット','真横から全身を撮り、立位でバー端の模様か腰の目印を選びます。','下がる','立つ',1],
    ['サイドレイズ','正面から撮り、腕を下ろした位置で片方のダンベルの目印を選びます。','上げる','下ろす',-1],
    ['HYROX・スクワット動作','真横から撮り、立位で腰の目印を選びます。競技の有効判定には使えません。','下がる','立つ',1],
    ['水泳・進路','真上から横向きに進む場面を撮り、帽子の目印を選びます。水中動作・泳速は判定できません。','','',0]
  ];
  body.innerHTML=`<style>
   #f29{line-height:1.55;font-size:14px}
   #f29 .f29small{font-size:13px;color:#47615e}
   #f29 .f29badge{display:inline-block;border-radius:6px;color:#126355;background:#ddf4eb;font-size:12px;font-weight:700;padding:4px 8px}
   #f29 .f29panel{margin:12px 0;background:#eaf4ef;border-radius:16px;padding:12px}
   #f29 button{min-height:44px;font:inherit;font-weight:700;cursor:pointer;border:0;background:#e4eee9;color:#154e47;border-radius:12px;padding:8px 10px}
   #f29 button:disabled{opacity:.45;cursor:default}
   #f29 .f29primary{background:#11534b;color:#fff;width:100%}
   #f29 [hidden]{display:none!important}
   #f29 input[type=range]{margin:0;padding:0;border:none;accent-color:#11534b;background:transparent;height:38px}
   #f29 .f29row{display:flex;align-items:center;justify-content:space-between;gap:7px;margin:8px 0}
   #f29 .f29row button{flex:1}
   #f29canvas{display:block;width:auto;height:auto;max-height:44dvh;max-width:100%;cursor:crosshair;border-radius:10px;margin:auto;touch-action:manipulation}
   #f29 .f29strip{border-radius:12px;background:#113e3b;color:white;text-align:center;display:grid;grid-template-columns:repeat(3,1fr);padding:12px 2px;gap:2px;font-size:12px}
   #f29 .f29strip b{display:block;font-size:18px;font-variant-numeric:tabular-nums;color:#fcdf8c}
   #f29 .f29round{border-bottom:1px solid #cadcd5;padding:8px 0}
   #f29summary{padding-top:8px}
   #f29summary canvas{display:block;width:100%;height:auto}
   #f29progress{width:100%;accent-color:#11534b}
  </style><div id="f29">
    <h2>動画で軌跡をみる</h2>
    <span class="f29badge">端末内で処理・送信なし</span>
    <p>目印を1点タップすると、動画の中で似た模様を追います。骨格の自動検出やフォームの正誤判定は行いません。</p>
    <select id="f29kind" aria-label="練習の種類">${drills.map(d=>'<option>'+d[0]+'</option>').join('')}</select>
    <p id="f29tip"></p>
    <div class="f29panel">カメラは固定。目印は周囲と色が違う小さな柄を選び、撮影許可のある動画を使用してください。
     <label>動画を選ぶ<input id="f29file" type="file" accept="video/*"></label>
     <button type="button" id="f29demo" class="f29primary">見本の図形で試す</button>
    </div>
    <p id="f29status" role="status"></p>
    <section hidden id="f29stage">
      <div class="f29row"><b id="f29phase"></b><output id="f29time"></output></div>
      <canvas id="f29canvas" aria-label="追跡したい目印をタップ"></canvas>
      <input type="range" id="f29seek" min="0" max="0" value="0" step="1" aria-label="動画の時刻">
      <div class="f29row"><button type="button" id="f29prev">−0.1秒</button><button type="button" id="f29next">＋0.1秒</button></div>
      <p id="f29hint" class="f29small"></p>
      <button type="button" id="f29run" class="f29primary" disabled>ここから自動追跡</button>
      <progress hidden id="f29progress"></progress>
      <div id="f29summary"></div>
      <div class="f29row"><button type="button" id="f29again">位置を選び直す</button><button type="button" id="f29clear">動画を閉じる</button></div>
    </section>
    <p class="f29small">映像はアプリに保存しません。明るさの変化・体の回転・手ぶれ・重なりで追跡がずれることがあります。</p>
    <button type="button" data-tools="manual">写真・動画で角度を手動比較する</button>
  </div>`;
  const el=k=>body.querySelector('#f29'+k), kind=el('kind'), file=el('file'), stage=el('stage'), canvas=el('canvas'), ctx=canvas.getContext('2d'),
        status=el('status'), run=el('run'), hint=el('hint'), seek=el('seek'), progress=el('progress'), summary=el('summary');
  const tmp=document.createElement('canvas'), view=tmp.getContext('2d',{willReadFrequently:true}), pad=8;
  let video,url,isDemo=false,mode='pick',token=0,tick=0,last=0,ref,trail=[],pending=null,disposed=false;
  const seconds=t=>(t/10).toFixed(1)+'秒', clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const control=(name,fn)=>{el(name).onclick=fn};
  function cancel(){
    ++token;
    if(pending)pending();
  }
  function unload(){
    cancel();
    if(video){video.pause();video.removeAttribute('src');video.load();video.remove();video=null}
    if(url){URL.revokeObjectURL(url);url=null}
    stage.hidden=true;file.value='';trail=[];ref=null;summary.innerHTML='';status.textContent='';
    canvas.width=tmp.width=1;
  }
  onDispose(()=>{disposed=true;unload()});
  function fail(e){unload();status.textContent=e.message||'読み込めませんでした。短いMP4動画をお試しください。'}
  function waitFor(v,event,action){
    return new Promise((ok,bad)=>{
      const timer=setTimeout(error,12000);
      function off(){
        clearTimeout(timer);v.removeEventListener(event,done);v.removeEventListener('error',error);pending=null;
      }
      function done(){off();ok()}
      function error(){off();bad(new Error('動画を開けません。短いMP4動画か手動比較をお試しください。'))}
      pending=()=>{off();bad(new Error('中断'))};
      v.addEventListener(event,done);v.addEventListener('error',error);
      try{action()}catch(e){error()}
    })
  }
  function demo(t){
    const x=160+8*Math.sin(t*Math.PI/10),y=102-61*Math.cos(t*Math.PI/10);
    view.fillStyle='#15353c';view.fillRect(0,0,320,204);
    view.fillStyle='#26474b';for(let i=20;i<320;i+=20)view.fillRect(i,0,1,204);
    for(let i=20;i<205;i+=20)view.fillRect(0,i,320,1);
    view.fillStyle='#9ab2af';view.fillRect(x-60,y-4,120,8);
    for(const [r,c] of [[26,'#052224'],[22,'#598985'],[14,'#123335'],[6,'#ffda7c']]){
      view.beginPath();view.arc(x,y,r,0,7);view.fillStyle=c;view.fill();
    }
  }
  async function draw(t,id){
    if(isDemo){demo(t);await new Promise(ok=>setTimeout(ok,6))}
    else{
      if(video.seeking||Math.abs(video.currentTime-t/10)>.005)
        await waitFor(video,'seeked',()=>{video.currentTime=t/10});
      if(id!==token)return false;
      view.drawImage(video,0,0,tmp.width,tmp.height);
    }
    if(id!==token)return false;
    tick=t;seek.value=t;el('time').textContent=seconds(t);
    return true;
  }
  function overlay(){
    ctx.drawImage(tmp,0,0);
    if(!trail.length)return;
    const current=trail.find(p=>p.t===tick);
    ctx.beginPath();
    for(const p of trail){ctx.lineTo(p.x,p.y)}
    ctx.strokeStyle='#002622';ctx.lineWidth=5;ctx.stroke();
    ctx.strokeStyle='#69ead0';ctx.lineWidth=2.5;ctx.stroke();
    if(current){
      ctx.beginPath();ctx.arc(current.x,current.y,pad+1,0,7);
      ctx.strokeStyle='#1d231e';ctx.lineWidth=4;ctx.stroke();
      ctx.strokeStyle='#ffd55c';ctx.lineWidth=2;ctx.stroke();
    }
  }
  function state(next){
    mode=next;
    const busy=mode==='run',review=mode==='review';
    seek.disabled=el('prev').disabled=el('next').disabled=el('again').disabled=busy;
    progress.hidden=!busy;
    run.hidden=review;run.disabled=!busy&&!ref;run.textContent=busy?'中止する':'ここから自動追跡';
    el('phase').textContent=(isDemo?'見本 ／ ':'')+(review?'軌跡を確認':busy?'解析中':'開始位置');
    seek.min=review?trail[0].t:0;seek.max=review?trail.at(-1).t:last;seek.value=tick;
    hint.textContent=busy?'この画面を開いたままお待ちください。':review?'スライダーで黄色の輪が目印から外れていないか確認してください。':'スライダーで開始時刻を選び、'+(isDemo?'黄色い点':'映像の目印')+'をタップ。最長10秒間を0.1秒ごとに追います。';
  }
  function select(){
    cancel();trail=[];ref=null;summary.innerHTML='';state('pick');
    status.textContent='';overlay();
  }
  async function browse(t,reset=false){
    if(mode==='run'&&!reset)return;
    if(reset||mode==='pick')select();
    cancel();const id=token;
    try{
      canvas.style.pointerEvents='none';
      if(await draw(clamp(t,+seek.min,+seek.max),id))overlay();
    }catch(e){if(id===token)fail(e)}
    finally{if(id===token)canvas.style.pointerEvents=''}
  }
  async function open(f){
    unload();isDemo=!f;tick=0;
    const id=token;
    try{
      let w=320,h=204;last=40;
      if(f){
        status.textContent='動画を準備しています…';
        const v=video=document.createElement('video');v.preload='auto';v.muted=v.playsInline=v.hidden=true;body.append(v);
        await waitFor(v,'loadeddata',()=>{v.src=url=URL.createObjectURL(f);v.load()});
        if(id!==token)return;
        if(!Number.isFinite(v.duration)||v.duration<.6||!v.videoWidth||!v.videoHeight)throw new Error('長さの確認できる1秒以上の動画を選んでください。');
        const scale=360/Math.max(v.videoWidth,v.videoHeight);
        w=Math.round(v.videoWidth*scale);h=Math.round(v.videoHeight*scale);last=Math.floor(v.duration*10-.01);
        if(Math.min(w,h)<70)throw new Error('縦横比が大きすぎます。動画を切り取ってください。');
      }
      canvas.width=tmp.width=w;canvas.height=tmp.height=h;
      if(!await draw(0,id))return;
      stage.hidden=false;canvas.style.pointerEvents='';select();
      stage.scrollIntoView({block:'center'});
    }catch(e){if(id===token)fail(e)}
  }
  // Compare every candidate with the original RGB patch to reduce drift.
  function pixels(){return view.getImageData(0,0,tmp.width,tmp.height).data}
  function pattern(x,y){
    const rgb=pixels(),idx=4*(y*tmp.width+x),a=[],offset=[];
    const mean=[0,0,0];
    for(let j=-pad;j<=pad;j+=2)for(let i=-pad;i<=pad;i+=2){
      const k=4*(j*tmp.width+i);offset.push(k);
      for(let c=0;c<3;c++){mean[c]+=rgb[idx+k+c];a.push(rgb[idx+k+c])}
    }
    const contrast=a.reduce((s,v,i)=>s+Math.abs(v-mean[i%3]/offset.length),0)/a.length;
    if(contrast<14)return null;
    return {a,offset,limit:Math.min(38,contrast*.78)};
  }
  function track(prev){
    const rgb=pixels(),w=tmp.width,h=tmp.height,{a,offset,limit}=ref;
    let best={loss:Infinity};const tests=[];
    function test(x,y,coarse){
      if(x<pad||x>=w-pad||y<pad||y>=h-pad)return;
      const idx=4*(w*y+x);let err=0,n=0;
      for(const d of offset){
        const i=idx+d;
        err+=Math.abs(rgb[i]-a[n++])+Math.abs(rgb[i+1]-a[n++])+Math.abs(rgb[i+2]-a[n++]);
      }
      const loss=err/a.length;
      if(loss<best.loss)best={x,y,loss};
      if(coarse)tests.push({x,y,loss});
    }
    for(let j=-26;j<=26;j+=2)for(let i=-26;i<=26;i+=2)test(prev.x+i,prev.y+j,true);
    const b=best;
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)test(b.x+i,b.y+j,false);
    if(best.loss>limit||tests.some(p=>p.loss<best.loss+3&&(p.x-best.x)**2+(p.y-best.y)**2>100))return null;
    return {...best,t:tick};
  }
  function report(stopped){
    const dir=drills[kind.selectedIndex][4],a=trail[0],z=trail.at(-1),ys=trail.map(p=>p.y),xs=trail.map(p=>p.x);
    const up=Math.min(...ys),down=Math.max(...ys),range=down-up;
    const pct=(diff,n)=>Math.round(diff/n*100)+'%';
    const cycles=[],amp=Math.max(...ys.map(y=>(y-a.y)*dir));
    let start=a,peak=a;
    if(dir&&amp>=Math.max(12,tmp.height*.06)){
      const height=p=>(p.y-a.y)*dir;
      for(let i=1;i<trail.length;i++){
        const p=trail[i];
        if(height(p)>height(peak))peak=p;
        if(height(p)<=amp*.12&&height(peak)>=amp*.62){
          let back=p;
          while(i+1<trail.length&&height(trail[i+1])<=amp*.17){
            const next=trail[++i];
            if(height(next)<height(back))back=next;
          }
          if(back.t-start.t>=4)cycles.push([start.t,peak.t,back.t]);
          peak=back;start=back;
        }
      }
    }
    const items=[['追跡時間',seconds(z.t-a.t)],['上下幅',pct(range,tmp.height)],['左右幅',pct(Math.max(...xs)-Math.min(...xs),tmp.width)]];
    let label=dir?(cycles.length?'往復の候補　'+cycles.length+'回':'明瞭な上下の往復なし'):'帽子の進路を確認';
    const warn=stopped?'<p><b>途中で追跡を停止しました。</b>似た模様の重なりや目印の変化が考えられます。停止前の結果のみです。</p>':'';
    summary.innerHTML=warn+'<div class="f29strip">'+items.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div><p class="f29small">幅は画面の高さ・横幅に対する移動範囲です。実際の距離は測れません。</p><b>'+label+'</b>'+
      cycles.map(([from,turn,to],i)=>'<div class="f29round">'+(i+1)+'回目　'+drills[kind.selectedIndex][2]+' '+seconds(turn-from)+' ／ '+drills[kind.selectedIndex][3]+' '+seconds(to-turn)+'<br><button type="button" data-f29turn="'+turn+'">'+seconds(turn)+' の折返しを見る</button></div>').join('')+
      '<p>'+(dir?'画面上の縦の動きを基準に、開始位置付近に戻った往復を数えます。計測は概算です。左右のずれや切り返しの違いを見比べましょう。':'上下の移動にはカメラの傾きも影響します。画面内の進路を振り返りましょう。')+'</p>';
    summary.querySelectorAll('[data-f29turn]').forEach(b=>b.onclick=()=>{browse(+b.dataset.f29turn);canvas.scrollIntoView({block:'center'})});
  }
  async function analyze(){
    if(mode==='run'){const from=trail[0].t;browse(from,true);return}
    if(!ref||!trail.length)return;
    const id=token,from=tick,end=Math.min(last,from+100);
    if(end-from<5){hint.textContent='もう少し前から始めてください。';return}
    state('run');progress.max=end-from;progress.value=0;
    try{
      let stopped=false;
      for(let t=from+1;t<=end;t++){
        if(!await draw(t,id))return;
        const p=track(trail.at(-1));
        if(!p){stopped=true;break}
        trail.push(p);overlay();progress.value=t-from;
      }
      if(stopped&&!await draw(trail.at(-1).t,id))return;
      if(trail.length<5){select();hint.textContent='追跡できませんでした。はっきりした別の目印を選んでください。';return}
      state('review');overlay();report(stopped);
      summary.scrollIntoView({block:'center'});
    }catch(e){if(id===token)fail(e)}
  }
  canvas.onclick=e=>{
    if(mode!=='pick'||disposed||stage.hidden)return;
    const r=canvas.getBoundingClientRect(),x=Math.round((e.clientX-r.left)*tmp.width/r.width),y=Math.round((e.clientY-r.top)*tmp.height/r.height);
    select();
    if(x<pad||x>=tmp.width-pad||y<pad||y>=tmp.height-pad){hint.textContent='画面の端から少し離れた点を選んでください。';return}
    ref=pattern(x,y);
    if(!ref){hint.textContent='色の差が小さいので、模様の境目をタップしてください。';return}
    trail=[{x,y,t:tick}];overlay();run.disabled=false;hint.textContent='黄色い輪が追いたい点に合えば、追跡を開始してください。';
  };
  kind.onchange=()=>{el('tip').textContent=drills[kind.selectedIndex][1];if(!stage.hidden)browse(trail[0]?.t??tick,true)};
  if(typeof desk29!=='undefined'){
    const sport=desk29.current();
    kind.selectedIndex=sport==='swim'?4:sport==='hyrox'?3:0;
  }
  kind.onchange();
  file.onchange=()=>{const f=file.files[0];if(f)open(f)};
  control('demo',()=>{kind.selectedIndex=0;el('tip').textContent=drills[0][1];open(null)});
  control('clear',unload);control('run',analyze);control('again',()=>browse(trail[0]?.t??tick,true));
  control('prev',()=>browse(tick-1));control('next',()=>browse(tick+1));seek.oninput=()=>browse(+seek.value);
}
