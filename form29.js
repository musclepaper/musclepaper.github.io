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

   #f29 #f29file{background:white;padding:6px 5px;font-size:13px;margin:3px 0;border:1px solid #bfd3ce}
   #f29file::file-selector-button{font:inherit;font-weight:700;color:white;background:#11534b;border:none;border-radius:8px;padding:10px}
   #f29 #f29picture{margin:10px 0}
   #f29 .f30step{display:flex;align-items:center;gap:7px;margin:12px 0 7px;font-weight:700}
   #f29 .f30step span{display:grid;place-items:center;min-width:23px;height:23px;font-size:12px;color:#fff;background:#15584f;border-radius:100%}
   #f29 #f29target{color:#174a43;border-bottom:3px solid #efbb45}
   #f29 details{background:#ebf3ef;color:#183c37;border-radius:12px;padding:11px 12px;margin:10px 0}
   #f29 details ol{padding-left:20px;margin:10px 0 0}
   #f29 li+li{margin-top:6px}
   #f29 .f30compare{border:1px solid #dfeae6;border-radius:12px;padding:10px;margin:10px 0}
   #f29 .f30legend,#f29 .f30bar{display:flex;gap:6px;align-items:center;justify-content:space-between;margin:8px 0;font-size:13px;font-variant-numeric:tabular-nums}
   #f29 .f30bar>div{display:flex;flex:1;border-radius:4px;overflow:hidden;background:#edf3f0}
   #f29 .f30bar b{min-width:46px;text-align:right}
   #f29 .f30bar i{height:12px;background:#087164}
   #f29 .f30bar i+i{background:#b6681d}
   #f29 .f30legend>span:first-child{color:#09645a}
   #f29 .f30legend>span:nth-child(2){color:#8e480e}
   #f29 .f30legend{font-weight:bold}
   #f29 .f30compare small{display:block;font-size:12px;color:#47615e}
   #f29 .f29round button{width:100%;margin-top:6px}
   #f29 #f29saved{padding:12px;background:#fff2bc;border-radius:12px}
  </style><div id="f29">
    <div class="f29row"><b>動画で軌跡をみる</b><span class="f29badge">端末内・送信なし</span></div>
    <div class="f30step"><span>1</span>撮り方を確認</div>
    <select id="f29kind" aria-label="練習の種類">${drills.map(d=>'<option>'+d[0]+'</option>').join('')}</select>
    <div id="f29picture"></div>
    <b id="f29position"></b>でカメラを固定。<br>追う場所は <b id="f29target"></b>。
    <p id="f29tip"></p>
    <details><summary>初めて撮るときの3つのコツ</summary><ol>
      <li>施設と映る人の許可を取り、他の人が映らない場所で撮影。スマホを通路や器具の動く範囲に置かないでください。</li>
      <li>横向き・通常速度で固定し、追う点が画面内に収まる距離で試し撮り。体が小さすぎるときは、撮った動画を先に切り取ります。</li>
      <li>動き始めの少し前から、2〜3回分を目安に撮ります。暗い場所や逆光、ズーム、カメラで追いかける撮り方は避けます。</li>
    </ol></details>
    <div class="f30step"><span>2</span>撮影した動画を選ぶ</div>
    <div hidden id="f29saved"><p id="f29info"></p><button type="button" id="f29forget">基準を消す</button></div>
    <input id="f29file" type="file" accept="video/*" aria-label="端末の動画を選ぶ">
    <div class="f29row"><button type="button" id="f29demo">動画なしで操作を試す</button></div>
    <p class="f29small">1点の模様を0.1秒ごとに最長10秒追います。骨格やフォームの正誤は判定しません。</p>
    <p id="f29status" role="status"></p>
    <section hidden id="f29stage">
      <div class="f30step"><span id="f29number">3</span><b id="f29task">開始時刻を選び、目印をタップ</b></div>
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
  const shots=[
    ['真横','台より少し上','プレートの中心','プレートが一番高い位置から。ラックの支柱と重ならない側で、足・お尻・台も入れます。',114,46],
    ['真横','腰の高さ','バーの端','立ったところから。頭の上と足元に余白を残し、しゃがんでもプレートが柱に隠れない位置を選びます。',154,49],
    ['正面','胸の高さ','片方の重り','両腕を下ろしたところから。腕を広げても両手が切れない距離で、片側を追います。',218,97],
    ['真横','腰の高さ','腰のロゴ','立ったところから。投げたボールは追わず、腰の模様を横から撮ります。競技の有効判定はできません。',149,92],
    ['真上','許可された撮影位置','帽子','レーンを画面の横と平行に。固定して、帽子が見える短い区間を切り取ります。上から安全に撮れないときは手動比較へ。',211,83]
  ];
  let baseline=null;
  function teach(){
    const k=kind.selectedIndex,[angle,level,mark,tip,x,y]=shots[k];
    const ink='#b7e3da',lime='#68ceaf',skin='#f8c699',metal='#739898',gold='#ffd653',navy='#112f36';
    const line=(p,w,c)=>`<path d="${p}" stroke="${c}" fill="none" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const dot=(cx,cy,r,c)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`;
    const shoe=(x,y)=>line('M'+x+' '+y+'l12 0',6,ink);
    const plate=(x,y)=>dot(x,y,20,metal)+dot(x,y,17,navy)+dot(x,y,10,metal);
    const dumb=(x,y)=>line('M'+(x-12)+' '+y+'h24',5,metal)+line('M'+(x-10)+' '+(y-7)+'v14m20 0v-14',8,ink);
    let art='';
    if(k!==4)art+=line('M26 161H302',2,metal);
    if(k===0){
      art+=line('M72 110V157M186 110V157',6,metal)+line('M62 110H197',11,ink);
      art+=line('M171 97L217 92L224 154',12,'#ad8567')+line('M162 97L214 91',17,metal)+shoe(224,157);
      art+=line('M165 96L210 93L204 156',14,skin)+line('M155 94L194 94',19,metal)+shoe(204,157);
      art+=line('M88 95H123',12,skin)+dot(82,92,12,skin)+line('M109 90Q129 83 159 95',22,lime);
      art+=line('M114 88L114 46',11,skin)+plate(114,46);
    }else if(k===1||k===3){
      art+=line('M148 92L159 123L161 154',12,'#ad8567')+shoe(161,157);
      art+=line('M149 90L148 122L145 154',13,skin)+shoe(145,157);
      art+=line('M155 42L148 87',21,lime)+line('M148 87L148 106',20,metal)+line('M158 43L161 30',9,skin)+dot(162,27,11,skin);
      art+=k===1?line('M153 51L135 68L151 45',9,skin)+plate(154,49):
        line('M155 52L185 70L201 51',9,skin)+dot(198,42,18,ink)+line('M180 42Q198 38 209 56',3,metal);
    }else if(k===2){
      art+=line('M151 88L143 154M177 88L183 154',13,skin)+shoe(135,157)+shoe(183,157);
      art+=line('M151 87L147 107M177 87L180 107M150 88H177',19,metal);
      art+=line('M164 41V78',33,lime)+line('M164 36V28',9,skin)+dot(164,22,11,skin);
      art+=line('M142 42L129 72L110 97M186 42L199 72L218 97',10,skin)+line('M142 42H186',12,lime)+dumb(110,97)+dumb(218,97);
    }else{
      art+=line('M22 39H304M22 127H304',4,ink)+line('M25 83H285',2,'#367279');
      art+=line('M134 78L75 73M134 88L70 96',11,skin)+line('M123 83H153',23,metal)+line('M151 83H191',27,lime);
      art+=line('M189 74L227 60L271 66M190 93L152 112L115 101',9,skin)+dot(211,83,13,ink);
      art+=line('M202 149H245L238 143M245 149L238 155',3,metal);
    }
    const anchor=k===0?165:k===1?210:k===2?235:k===3?201:231;
    el('picture').innerHTML=`<svg role="img" aria-label="${angle}からの構図例。黄色い丸は${mark}" viewBox="0 0 328 176" width="100%" style="display:block">
      <rect width="328" height="176" rx="14" fill="${navy}"/>
      <path d="M8 23V9H22M305 9H320V23M320 151V167H305M22 167H8V151" stroke="${metal}" stroke-width="2" fill="none"/>
      <text x="20" y="29" font-size="14" font-weight="bold" fill="#dcf7ed">${angle}</text>
      ${art}
      ${line('M'+x+' '+y+' L'+anchor+' '+(k===2?60:y),1.6,gold)}
      ${dot(x,y,6,gold)}<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="${gold}" stroke-width="2"/>
      <text x="${anchor+4}" y="${k===2?56:y+4}" font-size="13" font-weight="bold" fill="${gold}">ここを追う</text>
    </svg>`;
    el('position').textContent=angle+' ／ '+level;
    el('target').textContent=mark;
    el('tip').textContent=tip;
  }
  function delta(value){return (value>0?'＋':value<0?'−':'±')+seconds(Math.abs(value))}
  function bars(cycles){
    if(!cycles.length)return '';
    const d=drills[kind.selectedIndex],max=Math.max(...cycles.map(([s,,e])=>e-s));
    const first=cycles[0],last=cycles.at(-1);
    const compare=cycles.length>1?'<p>最終回は1回目より、'+d[2]+' '+delta(last[1]-last[0]-first[1]+first[0])+' ／ '+d[3]+' '+delta(last[2]-last[1]-first[2]+first[1])+'</p>':'';
    return '<div class="f30compare"><div class="f30legend"><span>● '+d[2]+'</span><span>● '+d[3]+'</span><span>合計</span></div>'+
      cycles.map(([s,p,e],i)=>`<div class="f30bar"><span>${i+1}回</span><div><i style="width:${(p-s)/max*100}%"></i><i style="width:${(e-p)/max*100}%"></i></div><b>${seconds(e-s)}</b></div>`).join('')+
      compare+'<small>開始を早く選ぶと待ち時間を含みます。時間の差だけで良し悪しは判断できません。</small></div>';
  }
  function reference(){
    const same=baseline&&baseline.k===kind.selectedIndex;
    el('saved').hidden=!same;
    el('info').textContent=same?'基準 A　'+drills[baseline.k][0]+' ／ '+baseline.count+'回分。次の動画か別の区間で比較できます。':'';
  }
  function compareRuns(cycles){
    const k=kind.selectedIndex;
    if(!cycles.length||isDemo)return;
    const avg=(fn)=>cycles.reduce((s,c)=>s+fn(c),0)/cycles.length;
    const record={k,count:cycles.length,first:avg(([s,p])=>p-s),second:avg(([,p,e])=>e-p)};
    const section=document.createElement('div');section.className='f29panel';summary.append(section);
    const same=baseline&&baseline.k===k;
    const row=(label,a,b)=>'<p>'+label+' ／ '+seconds(a)+' → '+seconds(b)+'（'+delta(b-a)+'）</p>';
    section.innerHTML=(same?'<b>1回の平均時間　基準 A → 今回</b>'+row(drills[k][2],baseline.first,record.first)+row(drills[k][3],baseline.second,record.second):'<b>もう1本と比べる</b>')+
      '<p class="f29small">同じ種目・負荷で、映像の速度もそろえてください。基準は1件。回数と時間だけをこの画面を閉じるまで保持します。</p><button type="button">'+(same?'今回を新しい基準にする':'今回を基準 A にする')+'</button>';
    section.querySelector('button').onclick=()=>{
      baseline=record;reference();unload();
      el('saved').scrollIntoView({block:'center'});
    };
  }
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
  onDispose(()=>{disposed=true;baseline=null;unload()});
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
    el('number').textContent=review?'4':'3';
    el('task').textContent=review?'黄色い輪と軌跡を確認':busy?'目印を追っています':'開始時刻を選び、目印をタップ';
    seek.min=review?trail[0].t:0;seek.max=review?trail.at(-1).t:last;seek.value=tick;
    hint.textContent=busy?'この画面を開いたままお待ちください。':review?'スライダーで黄色の輪が目印から外れていないか確認してください。':'スライダーで開始時刻を選び、'+(isDemo?'黄色い点':shots[kind.selectedIndex][2]+'の小さな模様')+'をタップ。背景と色が違い、隠れない部分を選びます。';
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
    summary.innerHTML=warn+'<div class="f29strip">'+items.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div><p class="f29small">幅は画面の高さ・横幅に対する移動範囲です。実際の距離は測れません。</p><b>'+label+'</b>'+bars(cycles)+
      cycles.map(([from,turn,to],i)=>'<div class="f29round">'+(i+1)+'回目　'+drills[kind.selectedIndex][2]+' '+seconds(turn-from)+' ／ '+drills[kind.selectedIndex][3]+' '+seconds(to-turn)+'<br><button type="button" data-f29turn="'+turn+'">'+seconds(turn)+' の折返しを見る</button></div>').join('')+
      '<p>'+(dir?'画面上の縦の動きを基準に、開始位置付近に戻った往復を数えます。計測は概算です。左右のずれや切り返しの違いを見比べましょう。':'上下の移動にはカメラの傾きも影響します。画面内の進路を振り返りましょう。')+'</p>';
    if(!stopped)compareRuns(cycles);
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
    if(!ref){hint.textContent='輪郭がはっきりしません。単色部分を避けて、ロゴや色の境目をタップしてください。';return}
    trail=[{x,y,t:tick}];overlay();run.disabled=false;hint.textContent='黄色い輪が追いたい点に合えば、追跡を開始してください。';
  };
  kind.onchange=()=>{teach();reference();if(isDemo)unload();else if(!stage.hidden)browse(trail[0]?.t??tick,true)};
  control('forget',()=>{baseline=null;reference();if(mode==='review'&&!stage.hidden)summary.querySelector('.f29panel')?.remove()});
  if(typeof desk29!=='undefined'){
    const sport=desk29.current();
    kind.selectedIndex=sport==='swim'?4:sport==='hyrox'?3:0;
  }
  kind.onchange();
  file.onchange=()=>{const f=file.files[0];if(f)open(f)};
  control('demo',()=>{kind.selectedIndex=0;teach();reference();open(null)});
  control('clear',unload);control('run',analyze);control('again',()=>browse(trail[0]?.t??tick,true));
  control('prev',()=>browse(tick-1));control('next',()=>browse(tick+1));seek.oninput=()=>browse(+seek.value);
}
