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
   #f29summary{padding-top:8px;scroll-margin-top:76px}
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
   #f29 .f31result{background:#e9f3f1;color:#163937;padding:12px;border-radius:14px;margin:6px 0 12px}
   #f29 .f31result h3{font-size:17px;margin:5px 0}
   #f29 .f31result small{display:block;color:#405e61;font-size:12px}
   #f29 .f31result button{width:100%;background:white;border:1px solid #c2dcce;margin-bottom:6px}
   #f29 #f29hint{font-size:14px;background:#fef0bd;color:#4a370f;padding:8px;border-radius:10px}
   #f29 #f29choices:empty{display:none}
   #f29 #f29choices button{background:#133c42;color:#fff}
   #f29 #f29assist,#f29 #f29fix{width:100%;margin-bottom:6px}
   #f29 #f29fix{background:#144f47;color:#fff}
   #f29 .f32metric{margin:12px 0;padding:12px;border-radius:14px;border:1px solid #cfdfdb;background:#fff}
   #f29 .f32metric .f29row{flex-wrap:wrap}
   #f29 .f32metric button{font-size:13px;padding:8px 4px;line-height:1.45}
   #f29 .f32metric button[aria-pressed="true"]{background:#104e47;color:#fff}
   #f29 .f32scale{position:relative;height:20px;margin:10px 0 0;background:repeating-linear-gradient(to right,#d3e0dc 0 1px,transparent 1px 10%),#edf4f1;border-right:1px solid #d3e0dc}
   #f29 .f32scale i{position:absolute;height:100%;background:#087263}
   #f29 .f32scale em{position:absolute;top:-3px;height:26px;width:1px;background:#063c36}
   #f29 .f32labels,#f29 .f32split{display:flex;justify-content:space-between;font-size:12px;color:#355955;gap:8px}
   #f29 .f32labels{margin:5px 0 8px}
   #f29 .f32split{margin:8px 0;font-size:14px}
   #f29 .f32story{margin-top:10px;padding:12px;background:#fff4d7;border-radius:12px}
   #f29 .f32story p{margin:5px 0 0;color:#4a422b;font-size:12px}
   #f29 .f34pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
   #f29 #f29replay canvas{max-width:100%;height:auto;display:block;border-radius:10px;margin:5px auto}
   #f29 .f34pair button{width:100%;font-size:13px}
   #f29 .f34flex{display:flex;flex-wrap:wrap;gap:4px 10px}
   #f29 .f34flex label{display:flex;align-items:center;gap:4px;min-height:40px;cursor:pointer}
   #f29 .f34flex input[type=checkbox]{width:19px;height:19px;margin:0;accent-color:#11534b}
   #f29 [data-film=speed]{width:32%;margin:0}
   #f29 #f29time{font-variant-numeric:tabular-nums}
   #f29 .f35hero,#f29 .f35compare{background:linear-gradient(150deg,#102e36,#164d4c);color:#effffb;border-radius:18px;padding:13px;margin:10px 0 14px}
   #f29 .f35hero h3,#f29 .f35compare h3{font-size:20px;color:#f6fff9;line-height:1.35;margin:6px 0}
   #f29 .f35hero small,#f29 .f35compare small{font-size:12px;color:#afe6d5}
   #f29 .f35hero p,#f29 .f35compare p,#f29 .f35hero label,#f29 .f35compare label{margin:7px 0;font-size:13px;color:#dbede6}
   #f29 .f35hero select,#f29 .f35compare select{background:#fff;color:#164541;margin:4px 0;width:100%;font-size:16px}
   #f29 .f35hero button{width:100%;padding:10px 3px;background:#caff94;color:#103c34}
   #f29 .f35hero #f29picture{cursor:pointer;margin:7px 0 2px}
   #f29 .f35hero #f29practice35{color:#ffdc70;text-align:center;display:block;margin:4px 0 10px}
   #f29 .f35frames,#f29 .f35read{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px 0}
   #f29 .f35frames button{background:#0c272c;color:#ffda63;padding:0;border-radius:12px;overflow:hidden}
   #f29 .f35frames button+button{color:#6ef1ca}
   #f29 .f35frames button b{display:block;font-size:13px;margin:5px 0 7px}
   #f29 .f35opts{display:flex;gap:4px;flex-wrap:wrap}
   #f29 .f35opts button{padding:7px 6px;font-size:13px;flex:1 1 auto;color:#dff9f2;background:#ffffff13}
   #f29 .f35opts button[aria-pressed=true]{background:#d5ffa4;color:#143e35}
   #f29 .f35read b{font-size:17px;border-radius:10px;padding:6px;background:#ffffff10;color:#efffd9;text-align:center}
   #f29 .f35compare input[type=range]{accent-color:#d6ff9f;display:block;width:100%}
   #f29 .f35compare{scroll-margin:64px}
   #f29 .f35compare label{display:block}
   #f29 .f35quick{display:flex;gap:6px;align-items:center}
   #f29 .f35quick button{flex:1;font-size:14px!important}
  </style><div id="f29">
    <div class="f29row"><b>動画で軌跡をみる</b><span class="f29badge">端末内・送信なし</span></div>
    <div class="f35hero"><small>① 種目を選択　／　② 目印を覚える</small>
      <select id="f29kind" aria-label="練習の種類">${drills.map(d=>'<option>'+d[0]+'</option>').join('')}</select>
      <h3 id="f29goal35"></h3><p id="f29why35"></p>
      <div id="f29picture"></div>
      <small id="f29practice35" role="status"></small>
      <div class="f35quick"><button type="button" id="f29demo">見本を見る</button><button type="button" id="f29choose35">動画を選ぶ</button></div>
      <p><b id="f29position"></b>でカメラを固定。<br>追う場所は <b id="f29target"></b>。</p>
    </div>
    <label id="f29compare35">見比べたいこと<select id="f29purpose35"><option value="phase">同じ局面での位置</option><option value="elapsed">同じ秒数での進み具合</option></select></label>
    <p id="f29tip"></p>
    <details><summary>初めて撮るときの3つのコツ</summary><ol>
      <li>施設と映る人の許可を取り、他の人が映らない場所で撮影。スマホを通路や器具の動く範囲に置かないでください。</li>
      <li>横向き・通常速度で固定し、追う点が画面内に収まる距離で試し撮り。体が小さすぎるときは、撮った動画を先に切り取ります。</li>
      <li>動き始めの少し前から、2〜3回分を目安に撮ります。暗い場所や逆光、ズーム、カメラで追いかける撮り方は避けます。</li>
    </ol></details>
    <div class="f30step">端末から動画を選択</div>
    <div hidden id="f29saved"><p id="f29info"></p><button type="button" id="f29forget">基準を消す</button></div>
    <input id="f29file" type="file" accept="video/*" aria-label="端末の動画を選ぶ">

    <p class="f29small">動画の目印をタップすると自動で追跡開始。折り返しの位置と動作時間を見比べられます。水泳は帽子の進路のみ。</p>
    <p id="f29status" role="status"></p>
    <section hidden id="f29stage">
      <div class="f30step"><span id="f29number">3</span><b id="f29task">開始時刻を選び、目印をタップ</b></div>
      <div class="f29row"><b id="f29phase"></b><output id="f29time"></output></div>
      <canvas id="f29canvas" aria-label="追跡したい目印をタップ"></canvas>
      <input type="range" id="f29seek" min="0" max="0" value="0" step="1" aria-label="動画の時刻">
      <div class="f29row"><button type="button" id="f29prev">−0.1秒</button><button type="button" id="f29next">＋0.1秒</button></div>
      <div class="f29row" id="f29step"><button type="button" id="f29minus">−1秒</button><button type="button" id="f29plus">＋1秒</button><button type="button" id="f29begin">先頭へ</button></div>
      <label id="f29cap">ここから追う長さ<select id="f29limit"><option value="100">最長10秒</option><option value="50">最長5秒</option><option value="20">最長2秒</option></select></label>
      <div hidden id="f29replay"></div>
      <button type="button" hidden id="f29back">点の修正をやめて戻る</button>
      <p id="f29hint" role="status"></p>
      <div id="f29choices" class="f29row"></div>
      <button type="button" id="f29assist">どこを押す？ 動く目印の候補を見る</button>
      <button type="button" hidden id="f29fix">点を直す</button>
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
  let sourceFile=null,guide=null;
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
  let baseline=null,loadingFrame=false,suggestions=[];
// 比較用の小さなコマを1枚のキャンバスにまとめる。最大101コマ・約10MiB。
  const atlas35=document.createElement("canvas");
  let atlasW=0,atlasH=0;
  function flush35(){atlas35.width=atlas35.height=1;atlasW=atlasH=0;}
  function capture35(){
    try{
      if(trail.length===1){
        const scale=150/Math.max(tmp.width,tmp.height);
        atlasW=Math.round(tmp.width*scale);atlasH=Math.round(tmp.height*scale);
        atlas35.width=10*atlasW;atlas35.height=11*atlasH;
      }
      const j=trail.length-1;
      if(atlasW&&j>=0&&j<=100)atlas35.getContext("2d",{alpha:false}).drawImage(tmp,j%10*atlasW,Math.floor(j/10)*atlasH,atlasW,atlasH);
    }catch{flush35();}
  }
  function review35(cycles,stopped){
    if(!atlasW||!trail.length)return;
    const k=kind.selectedIndex,water=k===4,first=trail[0].t,last=trail.at(-1).t,multi=cycles.length>=2;
    const sort=cycles.slice().sort((a,b)=>(a[2]-a[0])-(b[2]-b[0]));
    const panel=document.createElement("div");panel.className="f35compare";panel.id="f29match";
    const title=water?"帽子とレーンの位置関係":multi?"最初と最後を並べる":cycles.length?"出発と戻りを比べる":"追えた範囲を確認";
    const chips=(key,text)=>`<button type="button" data-mt35="${key}">${text}</button>`;
    const cols=[["L","金"],["R","緑"]].map(([side,color])=>`<button type="button" data-mt35="${side}" aria-label="${color}のコマを映像で開く"><canvas aria-hidden="true"></canvas><b></b></button>`).join("");
    panel.innerHTML=`<small>${isDemo?"図形の見本":"選んだ動画"} ／ ${drills[k][0]}</small><h3>${title}</h3>
      <div class="f35frames">${cols}</div>
      <div class="f35opts">${multi?chips("phase","同じ局面")+chips("elapsed","同じ秒数"):chips("edges","始めと終わり")+chips("far","離れた位置")}${chips("zoom","拡大")}</div>
      ${multi?`<label><span data-mt35="point"></span><input data-mt35="scrub" type="range" min="0" max="100" value="50" step="1" aria-label="比較する時点"></label>`:""}
      ${cycles.length>2?`<label>並べる回<select data-mt35="pair"><option value="0">最初と最後</option><option value="1">最短と最長の往復</option></select></label>`:""}
      <div class="f35read" data-mt35="read"></div>
      <p data-mt35="note"></p><small>コマを押すと元の場面へ。画面上の1点の比較で、良否の判定はできません。</small>`;
    summary.prepend(panel);
    const find=s=>panel.querySelector(`[data-mt35="${s}"]`),mark=k=>find(k).setAttribute("aria-pressed",true);
    let method=multi?el("purpose35").value:"edges",zoom=false;
    function display(which,t,label,color){
      const p=trail[t-first],j=t-first,button=find(which),picture=button.querySelector("canvas");
      const z=picture.getContext("2d");
      picture.width=300;picture.height=270;
      const scale=Math.min(300/atlasW,270/atlasH)*(zoom?2:1),w=scale*atlasW,h=scale*atlasH;
      const x=zoom?clamp(150-w*p.x/tmp.width,Math.min(0,300-w),Math.max(0,300-w)):(300-w)/2;
      const y=zoom?clamp(135-h*p.y/tmp.height,Math.min(0,270-h),Math.max(0,270-h)):(270-h)/2;
      const cx=x+p.x*w/tmp.width,cy=y+p.y*h/tmp.height;
      z.fillStyle="#0a242b";z.fillRect(0,0,300,270);
      z.drawImage(atlas35,j%10*atlasW,Math.floor(j/10)*atlasH,atlasW,atlasH,x,y,w,h);
      z.lineWidth=2;z.strokeStyle=color;z.setLineDash([8,6]);z.beginPath();z.moveTo(cx,0);z.lineTo(cx,270);z.moveTo(0,cy);z.lineTo(300,cy);z.stroke();
      z.setLineDash([]);z.lineWidth=4;z.beginPath();z.arc(cx,cy,13,0,Math.PI*2);z.stroke();
      button.querySelector("b").textContent=label+"　"+seconds(t);
      button.onclick=()=>{if(mode!=="review"||disposed)return;browse(t);canvas.scrollIntoView({block:"center"})};
      return p;
    }
    function update(){
      const sortPair=find("pair")?.value==="1";
      const a=sortPair?sort[0]:cycles[0],b=sortPair?sort.at(-1):cycles.at(-1);
      const height=n=>compact(Math.abs(n)*100/tmp.height),width=n=>compact(Math.abs(n)*100/tmp.width);
      let t=first,u=last,l="開始",r="終了",explanation="";
      if(multi){
        const value=+find("scrub").value,len=c=>c[2]-c[0],relative=c=>Math.round(value<=50?c[0]+(c[1]-c[0])*value/50:c[1]+(c[2]-c[1])*(value-50)/50);
        const amount=Math.round(Math.min(len(a),len(b))*value/100);
        t=method==="phase"?relative(a):a[0]+amount;u=method==="phase"?relative(b):b[0]+amount;
        l=cycles.indexOf(a)+1+"回目";r=cycles.indexOf(b)+1+"回目";
        const phase=drills[k][2],back=drills[k][3];
        find("point").textContent=method==="phase"?`局面 ${value}%　${value===50?"折り返し":value===0?"開始":value===100?"戻り":value<50?phase:back}`:`各回の開始から${seconds(amount)}`;
        const dif=[b[1]-b[0]-a[1]+a[0],b[2]-b[1]-a[2]+a[1]],i=Math.abs(dif[0])>Math.abs(dif[1])?0:1;
        explanation=`${l} → ${r}　${phase} ${delta(dif[0])} ／ ${back} ${delta(dif[1])}。`+
          (method==="phase"?`「同じ秒数」に切り替え、${i?back:phase}動作が同じ時刻にどこまで進んだか確認。`:"回ごとに動作の速さが違うと、同じ秒数でも途中の位置が変わります。");
      }else if(method==="far"){
        const start=trail[0];
        const far=trail.reduce((a,b)=>Math.abs(b.y-start.y)>Math.abs(a.y-start.y)?b:a);
        u=far.t;r="縦に最遠";
      }else if(a){t=a[0];u=a[2];l="開始";r="戻り";}
      const p=display("L",t,l,"#ffda63"),q=display("R",u,r,"#6ef1ca");
      const warning=stopped||trail.some(v=>v.uncertain);
      find("read").innerHTML=`<b>${q.x===p.x?"横":q.x>p.x?"右へ":"左へ"} ${width(q.x-p.x)}%</b><b>${q.y===p.y?"縦":q.y>p.y?"下へ":"上へ"} ${height(q.y-p.y)}%</b>`;
      const tip=["胸とプレートの位置関係を見比べます。","腰の位置と足元を同じ画角で確認。","肩と重りの高さを見比べます。","腰の目印と両足の位置を確認。","上下の差は画面高に対する割合です。ロープとの距離を比べてください。"][k];
      find("note").textContent=(warning?"追跡に要確認の部分があります。まず点の位置を確認してください。":explanation+tip)+(zoom?" 拡大時は中心が動きます。差は元動画で計算。":"");
      for(const b of panel.querySelectorAll(".f35opts button"))b.setAttribute("aria-pressed",false);
      mark(method);find("zoom").setAttribute("aria-pressed",zoom);
    }
    for(const k of ["phase","elapsed","edges","far","zoom"])if(find(k))find(k).onclick=()=>{
      if(mode!=="review")return;
      if(k==="zoom")zoom=!zoom;else method=k;update();
    };
    panel.oninput=()=>{if(mode==="review")update()};update();
  }
const stat35=[
    ["胸の近くで止まる位置","プレートが一番高いところから、胸のそばを通って戻るまで。"],
    ["しゃがみの折り返し","立ったまま始めて、戻るまで横から足先を画面に入れます。"],
    ["腕を上げたときの高さ","腕を下げて開始。追う側の肩と手が一緒に映るように。"],
    ["腰が一番低い位置","立ったところから、腰が下がって戻るところまで。"],
    ["レーンの中の進路","帽子が映り続け、ロープが横に水平に見える区間を使います。"]
  ];
  function coach35(){
    const k=kind.selectedIndex,water=k===4;
    el('goal35').textContent=stat35[k][0];
    el('why35').textContent=stat35[k][1]+(water?"":" 2回分あると横並びで比較できます。");
    el("practice35").textContent=water?"帽子の役の点をタップ":"図の黄色い目印をタップして練習";
    el("compare35").hidden=water;
    const box=el("picture");
    box.onclick=e=>{
      if(!stage.hidden||video)return;
      const b=box.querySelector("svg").getBoundingClientRect();
      const x=328*(e.clientX-b.left)/b.width,y=176*(e.clientY-b.top)/b.height;
      if(Math.hypot(x-shots[k][4],y-shots[k][5])<=33)el("demo").click();
      else el("practice35").textContent=shots[k][2]+"の黄色の輪をタップ。動画でも同じ場所を選びます。";
    };
    el("demo").textContent=water?"見本で進路を見る":"見本で2回を比べる";
  }
  function demoPoint35(t){
    const k=kind.selectedIndex,u=t<=20?t:t<=28?20+(t-20)*10/8:30+(t-28)*10/12;
    const f=(1-Math.cos(u*Math.PI/10))/2;
    if(k===4)return [38+t*6,102+15*Math.sin(t*.13)];
    if(k===2)return [112+92*f,160-108*f];
    if(k===1||k===3)return [156-22*f+(t>20?6*f:0),42+(t>20?106:119)*f];
    return [160+(t<=20?8:18)*Math.sin(u*Math.PI/10)+(t>20?10*f:0),41+(t>20?114:122)*f];
  }
  function teach(){
    coach35();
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
// A/B のコマは2枚まで。動画の保存や通信は行わない。
  let review34=null;
  function closeReview34(){
    review34?.dispose();review34=null;
    el("replay").hidden=true;el("replay").innerHTML="";
  }
  function makeReview34(cycles) {
    closeReview34();
    const pane=el("replay"),first=trail[0].t,end=trail.at(-1).t,W=tmp.width,H=tmp.height;
    const frames=[null,null],d=drills[kind.selectedIndex];
    let left=first,right=end,timer=0,playing=false,serial=0,framesOn=false;
    const atTime=t=>trail[t-first],q=k=>pane.querySelector(`[data-film="${k}"]`);
    const key=(k,text,main=false)=>`<button data-film="${k}" type="button"${main?' class="f29primary"':""}>${text}</button>`;
    const row=html=>`<div class="f29row">${html}</div>`, opt=(k,t)=>`<label><input data-film="${k}" type="checkbox">${t}</label>`;
    const warning=trail.filter(p=>p.uncertain||p.manual);
    const option=(value,text)=>`<option value="${value}">${text}</option>`;
    pane.hidden=false;
    pane.innerHTML=row(key("play","▶ 追跡を再生",true)+`<select data-film="speed" aria-label="確認速度">${option(1,"1倍")}${option(.5,"0.5倍")}${option(.25,"0.25倍")}</select>`)+
      `<details><summary>区間・繰り返し・見え方</summary>
      <div class="f34flex">${opt("loop","繰り返し")}${opt("reverse","逆再生")}${opt("grid","方眼")}${opt("hide","軌跡なし")}${opt("past","今までの線")}${opt("zoom","点を拡大")}</div>
      <p class="f29small">再生速度は目安です。処理が遅い端末では時間表示を基準にしてください。</p>
      <b data-film="range"></b>
      ${row(key("start","ここから")+key("end","ここまで")+key("reset","全体へ"))}
      ${cycles.length?`<label>往復を選んで再生範囲にする<select data-film="cycle">${option(-1,"追跡全体")}${cycles.map(([s,,e],i)=>option(i,`${i+1}回目　${seconds(s)}〜${seconds(e)}`)).join("")}</select></label>
      ${row(key("first",d[2]+"だけ")+key("second",d[3]+"だけ"))}`:""}
      <p data-film="errors" role="status"></p>
      ${warning.length?`<label>手直し・要確認のコマ<select data-film="review">${option(-1,"選択して移動")}${warning.map(p=>option(p.t,seconds(p.t)+" "+(p.manual?"手直し":"要確認"))).join("")}</select></label>`:""}
      <p data-film="offset" class="f29small"></p>
      <canvas hidden width="160" height="160" data-film="zoomed" aria-label="追跡点の周囲を拡大"></canvas></details>
      <details><summary>2つの場面を並べる・重ねる</summary>
      <p class="f29small">時刻を動かし、同じ目印の位置を比較。A・Bはこの画面だけの一時表示です。</p>
      ${row(key("a","今のコマをA")+key("b","今のコマをB"))}
      <div class="f34pair">${[0,1].map(i=>`<div><canvas hidden data-film="img${i}"></canvas>${key("go"+i,(i?"B":"A")+" 未選択")}</div>`).join("")}</div>
      <p data-film="difference"></p>
      <div data-film="blendBox" hidden><label>Bの濃さ<input type="range" min="0" max="100" value="50" data-film="alpha"></label><canvas data-film="blend"></canvas></div>
      ${key("erase","コマを消す")}</details>`;
    q("speed").value="0.5";
    function pause(){
      serial++;clearTimeout(timer);playing=false;
      if(q("play"))q("play").textContent="▶ 追跡を再生";
    }
    const active=()=>!disposed&&mode==="review"&&review34?.pause===pause;
    async function play(){
      if(playing){pause();return;}
      if(!active()||loadingFrame)return;
      const run=++serial;
      const dir=q("reverse").checked?-1:1,beg=dir===1?left:right,finish=dir===1?right:left;
      playing=true;q("play").textContent="Ⅱ 一時停止";
      let next=tick<left||tick>right||tick===finish?beg:tick+dir;
      async function advance(){
        if(!active()||serial!==run)return;
        const started=performance.now();
        await browse(next,false,true);
        if(!active()||serial!==run)return;
        if(next===finish&&!q("loop").checked)return pause();
        next=next===finish?beg:next+dir;
        timer=setTimeout(advance,Math.max(0,100/+q("speed").value-(performance.now()-started)));
      }
      advance();
    }
    const jump=t=>{if(active())browse(t);};
    function setRange(a,b){
      pause();
      if(a>=b){q("errors").textContent="終わりは開始より後に設定してください。";return false;}
      q("errors").textContent="";left=a;right=b;
      q("range").textContent=`${seconds(a)}〜${seconds(b)}（${seconds(b-a)}）`;
      return true;
    }
    function selectCycle(k,half=0){
      const c=cycles[k];
      const a=c?(half===2?c[1]:c[0]):first,b=c?(half===1?c[1]:c[2]):end;
      setRange(a,b);jump(a);
    }
    q("play").onclick=play;q("reverse").onchange=pause;
    q("start").onclick=()=>{if(setRange(tick,right)&&q("cycle"))q("cycle").value="-1"};
    q("end").onclick=()=>{if(setRange(left,tick)&&q("cycle"))q("cycle").value="-1"};
    q("reset").onclick=()=>{setRange(first,end);if(q("cycle"))q("cycle").value="-1";jump(first)};
    if(cycles.length){
      q("cycle").onchange=()=>selectCycle(+q("cycle").value);
      for(const [k,half] of [["first",1],["second",2]])q(k).onclick=()=>{
        if(+q("cycle").value<0)q("cycle").value=String(Math.max(0,cycles.findIndex(c=>c[0]<=tick&&c[2]>=tick)));
        selectCycle(+q("cycle").value,half);
      };
    }
    if(q("review"))q("review").onchange=()=>{if(+q("review").value>=0)jump(+q("review").value)};
    const textDiff=(n,size)=>`${n<0?"−":n>0?"＋":"±"}${compact(Math.abs(n)*100/size)}%`;
    function paint(){
      if(!active())return;
      const p=atTime(tick);
      if(!p)return;
      const origin=atTime(first);
      q("offset").textContent=`開始から　横 ${textDiff(p.x-origin.x,W)} ／ 縦 ${textDiff(p.y-origin.y,H)}（右・下が＋、画面比）`;
      if(q("grid").checked){
        ctx.save();ctx.strokeStyle="rgba(255,255,255,.55)";ctx.lineWidth=1;
        ctx.beginPath();for(let i=1;i<5;i++){
          ctx.moveTo(W*i/5,0);ctx.lineTo(W*i/5,H);ctx.moveTo(0,H*i/5);ctx.lineTo(W,H*i/5);
        }ctx.stroke();ctx.restore();
      }
      const zoom=q("zoomed");zoom.hidden=!q("zoom").checked;
      if(!zoom.hidden){
        const z=zoom.getContext("2d");z.fillStyle="#122d33";z.fillRect(0,0,160,160);
        z.drawImage(tmp,80-p.x*3,80-p.y*3,W*3,H*3);
        z.beginPath();z.arc(80,80,18,0,7);z.lineWidth=2;z.strokeStyle="#ffdc65";z.stroke();
      }
    }
    for(const k of ["zoom","hide","grid","past"])q(k).onchange=()=>{if(active())overlay()};
    const mark=(context,p,color)=>{
      context.beginPath();context.arc(p.x,p.y,8,0,7);context.strokeStyle=color;context.lineWidth=2;context.stroke();
    };
    function compare(){
      q("blendBox").hidden=!frames[0]||!frames[1];
      if(q("blendBox").hidden)return;
      const [a,b]=frames;
      q("difference").textContent=`AからB　時刻差 ${delta(b.t-a.t)} ／ 横 ${textDiff(b.x-a.x,W)} ／ 縦 ${textDiff(b.y-a.y,H)}。画面比。右と下が＋です。`;
      const out=q("blend");out.width=W;out.height=H;const z=out.getContext("2d");
      z.drawImage(q("img0"),0,0);z.globalAlpha=+q("alpha").value/100;z.drawImage(q("img1"),0,0);
    }
    q("alpha").oninput=compare;
    function pin(i){
      if(!active()||loadingFrame)return;
      pause();
      const pic=q("img"+i),p=frames[i]=atTime(tick);
      pic.hidden=false;pic.width=W;pic.height=H;
      const z=pic.getContext("2d");z.drawImage(tmp,0,0);mark(z,p,i?"#75f3d3":"#ffcd5d");
      q("go"+i).textContent=(i?"B ":"A ")+seconds(p.t);q("go"+i).disabled=false;
      compare();
    }
    for(const i of [0,1]){q(i?"b":"a").onclick=()=>pin(i);q("go"+i).onclick=()=>{if(frames[i])jump(frames[i].t)};}
    function erase(){
      for(const i of [0,1]){
        frames[i]=null;const pic=q("img"+i);pic.hidden=true;pic.width=pic.height=1;
        q("go"+i).textContent=(i?"B":"A")+" 未選択";q("go"+i).disabled=true;
      }
      q("blendBox").hidden=true;q("blend").width=1;q("difference").textContent="";
    }
    q("erase").onclick=erase;
    review34={pause,paint,hide:()=>q("hide").checked,past:()=>q("past").checked,
      dispose(){pause();erase();q("zoomed").width=1;}};
    setRange(first,end);erase();paint();
    if(cycles.length>=2)compare34(cycles,d,atTime,jump);
  }
  // 開始→折り返し→戻りを、各区間の同じ進み具合で対比する。
  function compare34(cycles,d,point,jump){
    const panel=document.createElement("details");
    const options=cycles.map((_,i)=>`<option value="${i}">${i+1}回目</option>`).join("");
    panel.innerHTML=`<summary>2回を選んで軌跡とテンポを比較</summary>
      <div class="f34pair">${["A","B"].map(k=>`<label>${k}<select data-f29pair="${k}">${options}</select></label>`).join("")}</div>
      <p class="f29small">金色がA、緑色がB。固定した画角で、開始から折り返し、戻りの同じ局面を見比べます。</p>
      <div data-f29pair="dur"></div>
      <canvas width="320" height="204" data-f29pair="paths" aria-label="2回の移動経路"></canvas>
      <label>局面（0 開始・50 折り返し・100 戻り）<input data-f29pair="v" type="range" min="0" max="100" step="1" value="50"></label>
      <p data-f29pair="compare"></p>
      <div class="f29row"><button type="button" data-f29pair="a"></button><button type="button" data-f29pair="b"></button></div>`;
    summary.querySelector(".f31result").after(panel);
    const q=k=>panel.querySelector(`[data-f29pair="${k}"]`),out=q("paths"),z=out.getContext("2d");
    q("B").value=String(cycles.length-1);
    const scale=Math.min(298/tmp.width,182/tmp.height),x=p=>160+(p.x-tmp.width/2)*scale,y=p=>102+(p.y-tmp.height/2)*scale;
    function drawChart(){
      const ai=+q("A").value,bi=+q("B").value,one=cycles[ai],two=cycles[bi],v=+q("v").value;
      const phase=(c,i)=>c[i+1]-c[i],sum=c=>c[2]-c[0];
      q("dur").textContent=ai===bi?"同じ回を選択中です。":`${ai+1}回目 → ${bi+1}回目　合計 ${seconds(sum(one))} → ${seconds(sum(two))}。${d[2]} ${delta(phase(two,0)-phase(one,0))}、${d[3]} ${delta(phase(two,1)-phase(one,1))}。`;
      z.fillStyle="#15353c";z.fillRect(0,0,out.width,out.height);
      const pos=[one,two].map((c,i)=>{
        const p=point(Math.round(v<=50?c[0]+phase(c,0)*v/50:c[1]+phase(c,1)*(v-50)/50));
        const color=i?"#6ae7c7":"#ffcf5c";
        z.strokeStyle=color;z.lineWidth=2;z.beginPath();for(let t=c[0];t<=c[2];t++){const e=point(t);z.lineTo(x(e),y(e))}z.stroke();
        z.beginPath();z.arc(x(p),y(p),i?5:8,0,7);z.stroke();
        const b=q(i?"b":"a");b.textContent=(i?"B ":"A ")+seconds(p.t)+"へ";
        b.onclick=()=>{jump(p.t);canvas.scrollIntoView({block:"center"})};
        return p;
      });
      q("compare").textContent=`局面 ${v}%　画面上の2点の差は横幅の${compact(Math.abs(pos[0].x-pos[1].x)*100/tmp.width)}%、高さの${compact(Math.abs(pos[0].y-pos[1].y)*100/tmp.height)}%。時刻は0.1秒単位の概算です。`;
    }
    panel.oninput=drawChart;drawChart();
  }
  function cancel(){
    ++token;
    if(pending)pending();
  }
  function unload(){
    flush35();closeReview34();cancel();sourceFile=null;guide=null;
    if(video){video.pause();video.removeAttribute('src');video.load();video.remove();video=null}
    if(url){URL.revokeObjectURL(url);url=null}
    loadingFrame=false;suggestions=[];el('choices').innerHTML='';stage.hidden=true;file.value='';trail=[];ref=null;summary.innerHTML='';status.textContent='';
    canvas.width=tmp.width=1;
  }
  const watchPage34=()=>{if(document.hidden)review34?.pause()};
  document.addEventListener("visibilitychange",watchPage34);
  onDispose(()=>{document.removeEventListener("visibilitychange",watchPage34);disposed=true;baseline=null;unload()});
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
    const [x,y]=demoPoint35(t);
    view.fillStyle='#15353c';view.fillRect(0,0,320,204);
    view.fillStyle='#26474b';for(let i=20;i<320;i+=20)view.fillRect(i,0,1,204);
    for(let i=20;i<205;i+=20)view.fillRect(0,i,320,1);
    if(kind.selectedIndex===4){
      view.fillStyle="#619596";view.fillRect(0,25,320,6);view.fillRect(0,177,320,6);
    }else{view.fillStyle="#9ab2af";view.fillRect(x-60,y-4,120,8);}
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
    if(suggestions.length){
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 14px system-ui';
      suggestions.forEach(({x,y},i)=>{
        ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.fillStyle='#ffdb54';ctx.fill();
        ctx.strokeStyle='#173333';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#173333';ctx.fillText(i+1,x,y);
      })
    }
    if(!trail.length)return;
    if(guide&&mode==='review'){
      const {axis,lo,hi}=guide;
      ctx.save();ctx.strokeStyle='#ffd854';ctx.lineWidth=1.5;ctx.setLineDash([5,4]);
      for(const p of [lo,hi]){
        ctx.beginPath();
        if(axis==='x'){ctx.moveTo(p.x,0);ctx.lineTo(p.x,tmp.height)}
        else{ctx.moveTo(0,p.y);ctx.lineTo(tmp.width,p.y)}
        ctx.stroke();
      }
      ctx.restore();
    }
    const current=trail.find(p=>p.t===tick);
    ctx.beginPath();
    if(mode!=="review"||!review34?.hide())for(const p of trail){if(mode==="review"&&review34?.past()&&p.t>tick)break;ctx.lineTo(p.x,p.y)}
    ctx.strokeStyle='#002622';ctx.lineWidth=5;ctx.stroke();
    ctx.strokeStyle='#69ead0';ctx.lineWidth=2.5;ctx.stroke();
    if(current){
      ctx.beginPath();ctx.arc(current.x,current.y,pad+1,0,7);
      ctx.strokeStyle='#1d231e';ctx.lineWidth=4;ctx.stroke();
      ctx.strokeStyle='#ffd55c';ctx.lineWidth=2;ctx.stroke();
    }
    review34?.paint();
  }
  function state(next){
    mode=next;if(mode!=='review')guide=null;
    const busy=mode==='run',review=mode==='review';
    if(!review)closeReview34();
    el("step").hidden=busy;el("cap").hidden=busy||review;el("back").hidden=true;
    if(review&&review34)el("replay").hidden=false;
    seek.disabled=el('prev').disabled=el('next').disabled=el('again').disabled=busy;
    progress.hidden=!busy;
    run.hidden=!busy;run.disabled=!busy;run.textContent='中止する';
    el('assist').hidden=mode!=='pick';el('assist').disabled=false;
    el('fix').hidden=!review;
    el('phase').textContent=(isDemo?'見本 ／ ':'')+(review?'軌跡を確認':busy?'解析中':'開始位置');
    el('number').textContent=review?'4':'3';
    el('task').textContent=review?'黄色い輪と軌跡を確認':busy?'目印を追っています':'目印をタップして追跡開始';
    seek.min=review?trail[0].t:0;seek.max=review?trail.at(-1).t:last;seek.value=tick;
    hint.textContent=busy?'0.1秒ごとに最長'+seconds(+el('limit').value)+'まで追います。画面を開いたままお待ちください。':review?'スライダーで黄色の輪が目印についてきたか確認。途中で外れたときは、ずれ始めた場面で「点を直す」を選びます。':'開始時刻を選び、画像上の'+(isDemo?'黄色い点':shots[kind.selectedIndex][2])+'を1回タップ。近くのはっきりした模様を探して自動で追います。';
  }
  function select(){
    flush35();cancel();loadingFrame=false;suggestions=[];el('choices').innerHTML='';trail=[];ref=null;summary.innerHTML='';state('pick');
    status.textContent='';overlay();
  }
  async function browse(t,reset=false,player=false){
    if(!player)review34?.pause();
    if((mode==='run'||mode==='fix')&&!reset)return;
    if(reset||mode==='pick')select();
    cancel();const id=token;
    try{
      loadingFrame=true;canvas.style.pointerEvents='none';
      if(await draw(clamp(t,+seek.min,+seek.max),id))overlay();
    }catch(e){if(id===token)fail(e)}
    finally{if(id===token){loadingFrame=false;canvas.style.pointerEvents=''}}
  }
  async function open(f){
    unload();sourceFile=f||null;isDemo=!f;tick=0;el("limit").value="100";
    const id=token;
    try{
      let w=320,h=204;last=40;
      if(f){
        status.textContent='動画を準備しています…';
        const v=video=document.createElement('video');v.preload='auto';v.muted=v.playsInline=true;
        v.style.cssText='position:absolute;width:1px;height:1px;opacity:0;pointer-events:none';
        v.setAttribute('aria-hidden','true');body.append(v);
        await waitFor(v,'loadeddata',()=>{v.src=url=URL.createObjectURL(f);v.load()});
        if(id!==token)return;
        if(!Number.isFinite(v.duration)||v.duration<.6||!v.videoWidth||!v.videoHeight)throw new Error('長さの確認できる1秒以上の動画を選んでください。');
        const scale=360/Math.max(v.videoWidth,v.videoHeight);
        w=Math.round(v.videoWidth*scale);h=Math.round(v.videoHeight*scale);last=Math.floor(v.duration*10-.01);
        if(Math.min(w,h)<70)throw new Error('縦横比が大きすぎます。動画を切り取ってください。');
      }
      canvas.width=tmp.width=w;canvas.height=tmp.height=h;
      if(!await draw(0,id))return;
      status.textContent=isDemo?"図形の見本・実写の判定ではありません。":"動画 "+seconds(last)+"付近まで。下のボタンで移動できます。";
      stage.hidden=false;canvas.style.pointerEvents='';select();
      stage.scrollIntoView({block:'center'});
      if(isDemo)pick(...demoPoint35(0));
    }catch(e){if(id===token)fail(e)}
  }
  // Compare the selected patch in chroma and luminance, with a bounded
  // short-term reference to tolerate mild rotations and lighting changes.
  function pixels(){return view.getImageData(0,0,tmp.width,tmp.height).data}
  function pattern(x,y,rgb=pixels()){
    const w=tmp.width;
    if(x<pad||x>=w-pad||y<pad||y>=tmp.height-pad)return null;
    const pos=(y*w+x)*4,offset=[],a=[],mean=[0,0,0];
    let gx=0,gy=0,xy=0;
    for(let j=-pad;j<=pad;j+=2)for(let i=-pad;i<=pad;i+=2){
      const d=(j*w+i)*4;offset.push(d);
      for(let c=0;c<3;c++){
        const k=pos+d+c,v=rgb[k];a.push(v);mean[c]+=v;
        if(i>-pad&&j>-pad){
          const u=v-rgb[k-8],v2=v-rgb[k-8*w];
          gx+=u*u;gy+=v2*v2;xy+=u*v2;
        }
      }
    }
    const contrast=a.reduce((s,v,i)=>s+Math.abs(v-mean[i%3]/offset.length),0)/a.length;
    const detail=Math.sqrt(Math.max(0,gx+gy-Math.hypot(gx-gy,2*xy))/a.length);
    if(contrast<10||detail<3)return null;
    return {a,offset,recent:a.slice(),quality:Math.min(contrast*1.5,detail),limit:Math.min(44,contrast*.82)};
  }
  function nearPatch(x,y,rgb){
    const here=pattern(x,y,rgb);
    if(here&&here.quality>=10)return {x,y,feature:here};
    let best;
    for(let j=-12;j<=12;j+=3)for(let i=-12;i<=12;i+=3){
      const dist=Math.hypot(i,j);
      if(dist>12)continue;
      const feature=pattern(x+i,y+j,rgb);
      if(!feature)continue;
      const score=feature.quality/(1+dist*.15);
      if(!best||score>best.score)best={x:x+i,y:y+j,feature,score};
    }
    return best;
  }
  async function suggest(){
    if(mode!=='pick'||loadingFrame)return;
    if(last-tick<5){hint.textContent='動画の最後です。動き始めの時刻を選んでください。';return}
    const id=token,start=tick,source=pixels(),w=tmp.width,h=tmp.height;
    el('assist').disabled=true;loadingFrame=true;
    hint.textContent='動きのある部分を探しています…';
    try{
      if(!await draw(start+4,id))return;
      const target=pixels(),list=[];
      if(!await draw(start,id))return;
      for(let y=10;y<h-pad;y+=6)for(let x=10;x<w-pad;x+=6){
        const p=(y*w+x)*4;
        let diff=0;
        for(let j=-4;j<=4;j+=4)for(let i=-4;i<=4;i+=4){
          const d=p+(j*w+i)*4;
          for(let k=0;k<3;k++)diff+=Math.abs(source[d+k]-target[d+k]);
        }
        if(diff<27*14)continue;
        const pat=pattern(x,y,source);
        if(pat)list.push({x,y,rank:pat.quality*Math.min(80,diff/27)});
      }
      suggestions=[];
      for(const p of list.sort((a,b)=>b.rank-a.rank)){
        if(suggestions.every(o=>Math.hypot(o.x-p.x,o.y-p.y)>32))suggestions.push(p);
        if(suggestions.length===4)break;
      }
      overlay();
      hint.textContent=suggestions.length?'動きそうな候補です。器具や体の目印と合う番号を選ぶか、画像を直接タップしてください。':'動きが小さいようです。動く直前まで進めるか、目印を直接タップしてください。';
      el('choices').innerHTML=suggestions.map((p,i)=>'<button type="button" data-f31="'+i+'">'+(i+1)+'</button>').join('');
      el('choices').querySelectorAll('button').forEach(b=>b.onclick=()=>{const p=suggestions[+b.dataset.f31];if(p)pick(p.x,p.y)});
    }catch(e){if(id===token)fail(e)}
    finally{if(id===token){loadingFrame=false;el('assist').disabled=false}}
  }
  function track(prev){
    const rgb=pixels(),w=tmp.width,h=tmp.height,{a,recent,offset,limit}=ref;
    const old=trail.at(-2),vx=old&&!prev.manual?prev.x-old.x:0,vy=old&&!prev.manual?prev.y-old.y:0;
    const wantX=prev.x+Math.round(vx*.76),wantY=prev.y+Math.round(vy*.76);
    let best={cost:Infinity};const tests=[];
    function test(x,y,coarse){
      if(x<pad||x>=w-pad||y<pad||y>=h-pad)return;
      const idx=4*(w*y+x);
      let shift=0;
      for(let i=0;i<offset.length;i+=5){
        const k=idx+offset[i],p=3*i;
        shift+=rgb[k]+rgb[k+1]+rgb[k+2]-a[p]-a[p+1]-a[p+2];
      }
      shift=clamp(shift/51,-38,38);
      let anchor=0,adaptive=0,n=0;
      for(let i=0;i<offset.length;i++){
        const k=idx+offset[i];
        for(let c=0;c<3;c++){
          const v=rgb[k+c]-shift;
          anchor+=Math.abs(v-a[n]);adaptive+=Math.abs(v-recent[n++]);
        }
      }
      anchor/=n;adaptive/=n;
      const loss=.58*anchor+.42*adaptive, dist=Math.hypot(x-wantX,y-wantY);
      const cost=loss+Math.min(4,dist*.08);
      if(cost<best.cost)best={x,y,cost,loss,anchor,shift};
      if(coarse)tests.push({x,y,loss,cost});
    }
    // Search a small area around the predicted point; widen if the first
    // attempt fails. A second look near the last point covers reversals.
    for(let j=-24;j<=24;j+=2)for(let i=-24;i<=24;i+=2)test(wantX+i,wantY+j,true);
    if(best.cost>limit*.65||Math.hypot(vx,vy)>20){
      for(let j=-48;j<=48;j+=3)for(let i=-48;i<=48;i+=3)test(prev.x+i,prev.y+j,true);
    }
    const b=best;
    if(!Number.isFinite(b.cost))return null;
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)test(b.x+i,b.y+j,false);
    if(best.loss>limit||best.anchor>limit*1.17||!pattern(best.x,best.y,rgb))return null;
    const ambiguous=tests.some(p=>p.loss<best.loss+2.5&&(p.x-best.x)**2+(p.y-best.y)**2>100);
    if(ambiguous)return null;
    if(best.loss<limit*.68){
      const pos=4*(best.y*w+best.x);
      for(let n=0;n<a.length;n++){
        const v=rgb[pos+offset[Math.floor(n/3)]+n%3]-best.shift;
        recent[n]=.78*recent[n]+.22*v;
      }
    }
    return {x:best.x,y:best.y,t:tick,uncertain:best.loss>limit*.78};
  }
  function assessment(cycles,stopped){
    const k=kind.selectedIndex,d=drills[k],first=trail[0],end=trail.at(-1);
    const dx=p=>100*(p.x-first.x)/tmp.width,dy=p=>100*(p.y-first.y)/tmp.height;
    const byT=t=>trail.find(p=>p.t===t),pos=v=>Math.abs(v)<.5?'左右のずれがほぼありません':(v<0?'左へ':'右へ')+'画面幅の'+Math.abs(v).toFixed(1)+'%移動しました';
    const warnings=trail.filter(p=>p.uncertain),edits=trail.filter(p=>p.manual).length;
    const check=(t,label)=>'<button type="button" data-f29turn="'+t+'">'+label+' ／ '+seconds(t)+'</button>';
    const warning=warnings.length?'<p>模様の一致が弱い場面が'+warnings.length+'コマあります。まず黄色の輪の位置を確認してください。</p>'+check(warnings[0].t,'要確認の場面'):'';
    const status=stopped?'追跡が途中で停止':warnings.length?'追跡を要確認':'指定区間を追跡';
    let headline,detail,action,jumps='';
    if(stopped){
      headline='似た模様を区別できなくなりました';
      detail=seconds(end.t)+'までは追跡できました。そこで目印が隠れた、画面を外れた、または急に動いた可能性があります。';
      action='「点を直す」で動きを見ながら同じ目印を指定してください。隠れている場合は、映り続ける別の模様で最初から追い直してください。';
    }else if(k===4){
      const peak=trail.reduce((a,b)=>Math.abs(dy(a))>Math.abs(dy(b))?a:b);
      headline=Math.abs(dx(end))<6?'横方向の移動が小さい区間です':'帽子の進路を確認';
      detail='開始から終了まで、'+pos(dx(end))+'。開始位置から上下に最も離れたのは画面の高さの'+Math.abs(dy(peak)).toFixed(1)+'%です。';
      action='レーンロープと帽子の間隔を開始・最大のずれで比較。カメラが動く場面は除いてください。水中の姿勢や泳速は測れません。';
      jumps=check(first.t,'開始')+check(peak.t,'上下のずれ最大');
    }else if(!cycles.length){
      const span=Math.max(...trail.map(p=>Math.abs(dy(p))));
      headline=span<6?'追った点の上下移動が小さいです':'開始位置に戻る往復を確認できません';
      detail='開始点からの縦の移動は最大で画面の高さの'+span.toFixed(1)+'%です。';
      action=(span<6?'背景や固定された器具を追っていないか確認し、'+shots[k][2]+'を選び直してください。':'動き始める直前の'+['腕を伸ばした位置','立位','腕を下ろした位置','立位'][k]+'から、元の位置に戻るまでが映るように選び直してください。');
      jumps=check(first.t,'開始')+check(end.t,'最後');
    }else{
      const firstRep=cycles[0],lastRep=cycles.at(-1),phase=k===2?1:2;
      const elapsed=c=>c[phase]-c[phase-1];
      const diff=elapsed(lastRep)-elapsed(firstRep);
      const firstTurn=byT(firstRep[1]),lastTurn=byT(lastRep[1]);
      headline=cycles.length===1?d[phase+1]+'動作は'+seconds(elapsed(firstRep)):
        '最後の「'+d[phase+1]+'」は'+(diff===0?'初回と同じ時間':('初回より'+seconds(Math.abs(diff))+(diff>0?'長め':'短め')));
      detail=cycles.length===1?'次は2回分撮ると時間の変化も見られます。':
        '1回目 '+seconds(elapsed(firstRep))+' → 最終回 '+seconds(elapsed(lastRep))+'。';
      detail+='開始点と最後の折り返しを比べると、'+pos(dx(lastTurn))+'。';
      action=[
        '一番下でバーと胸の位置関係を見比べ、押し始めにお尻が台から離れていないか映像で確認します。バーの横移動だけで失敗とは判定できません。',
        '一番下のバーの位置と足の位置を見比べます。次の撮影も同じ高さ・同じ側から。深さの判定はできません。',
        '一番高い場面で手の高さと肩の位置、体の傾きを見比べます。片方の軌跡だけで左右差は判定できません。',
        '腰が下がりきった場面と立つ時間を見比べます。球の高さや競技の有効判定は含みません。'
      ][k];
      jumps=check(firstTurn.t,'初回の折返し')+(cycles.length>1?check(lastTurn.t,'最終の折返し'):check(lastRep[2],'戻った点'));
    }
    return '<div class="f31result"><small>'+(isDemo?'図形の見本 ／ ':'')+status+' ／ '+trail.length+'コマ'+(edits?'・手直し'+edits+'点':'')+'</small>'+warning+
      '<h3>'+headline+'</h3><p>'+detail+'</p><b>次に確認すること</b><p>'+action+'</p>'+jumps+'<small>画面内の1点での概算です。痛みやけが、フォームの正誤は判定できません。</small></div>';
  }
  function pick(x,y){
    if(!['pick','fix'].includes(mode)||disposed||stage.hidden||loadingFrame)return;
    if(last-tick<5&&mode==='pick'){hint.textContent='最後まで0.5秒未満です。開始位置を前に戻してください。';return}
    if(x<pad||x>=tmp.width-pad||y<pad||y>=tmp.height-pad){hint.textContent='画面の端から少し離れた点を選んでください。';return}
    const nearby=nearPatch(x,y,pixels());
    if(!nearby){hint.textContent='この付近は色が均一です。目印の縁か、明暗の違うロゴをタップしてください。';return}
    const manual=mode==='fix';
    ref=nearby.feature;
    if(manual)trail=trail.filter(p=>p.t<tick);
    else trail=[];
    trail.push({x:nearby.x,y:nearby.y,t:tick,manual});capture35();
    summary.innerHTML='';suggestions=[];el('choices').innerHTML='';
    overlay();analyze();
  }
  // The span is the range of one tracked point, not a bilateral comparison.
  function span(axis,points=trail){
    const w=axis==='x'?tmp.width:tmp.height;
    const lo=points.reduce((a,b)=>a[axis]<=b[axis]?a:b),hi=points.reduce((a,b)=>a[axis]>=b[axis]?a:b);
    const diff=hi[axis]-lo[axis];
    return {axis,lo,hi,left:100*lo[axis]/w,right:100*hi[axis]/w,value:100*diff/w};
  }
  const compact=n=>Number(n.toFixed(1)).toString();
  function showExtent(cycles){
    const box=el('extent');
    function drawAxis(axis){
      const x=axis==='x',measure=span(axis),{lo,hi,value,left,right}=measure;
      const [dimension,side,near,far]=x?['横幅','左右','左','右']:['高さ','上下','上','下'];
      const record=cycles.map(([from,,to])=>span(axis,trail.filter(p=>p.t>=from&&p.t<=to)));
      const sports=[
        '真横から撮った場合は、バーが頭側・足側へ動いた範囲です。両腕の力の差は測れません。',
        '真横から撮った場合は、バーや腰が前後に動いた範囲です。足位置と一緒に見比べてください。',
        '正面から片手を追うと、腕を広げた分も含みます。反対の腕との差は測れません。',
        '真横から追った腰の前後の動きです。投げたボールの到達点は含みません。',
        '横向きのレーンでは帽子が進んだ範囲です。泳いだ距離やフォームの点数ではありません。'
      ];
      const description=x?sports[kind.selectedIndex]:
        (kind.selectedIndex===4?'レーンを横に撮ったとき、帽子がレーンを横切る向きに動いた範囲です。':
        '追った点が一番高いときと低いときの差です。関節の角度は測れません。');
      const jump=(p,side)=>'<button type="button" data-f32edge="'+p.t+'">一番'+side+'の場面<br>'+seconds(p.t)+'</button>';
      const split=record.length<2?'':'<details><summary>1回ごとの'+side+'の幅を見る</summary>'+
        record.map((m,i)=>'<div class="f32split"><span>'+(i+1)+'回目</span><b>'+compact(m.value)+'%</b></div>').join('')+
        '<p class="f29small">各往復の中だけで計算します。セット全体の幅には、次の動きまでの位置の変化も含みます。</p></details>';
      box.querySelectorAll('[data-f32axis]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f32axis===axis));
      el('reading').innerHTML='<p>映像の'+dimension+'を100マスに分けると、目印の一番'+near+'から一番'+far+'までが <b>約'+compact(value)+'マス分</b>。これが'+side+'幅 '+compact(value)+'% です。</p>'+
        '<div class="f32scale" aria-hidden="true"><i style="left:'+left+'%;width:'+value+'%"></i><em style="left:'+left+'%"></em><em style="left:'+right+'%"></em></div>'+
        '<div class="f32labels"><span>'+near+'端 0%</span><span>1区切り10%</span><span>'+far+'端 100%</span></div>'+
        '<div class="f29row">'+jump(lo,near)+jump(hi,far)+'</div><p>'+description+'</p>'+split+
        '<p class="f29small">映像内の割合です。小さいほど良いわけではありません。撮影距離・手ぶれ・追跡誤差で変わるので、同じ画角で比較してください。</p>';
      el('reading').querySelectorAll('[data-f32edge]').forEach(b=>b.onclick=async()=>{
        if(mode!=='review'||disposed)return;
        guide=measure;
        await browse(+b.dataset.f32edge);
        if(disposed||mode!=='review'||guide!==measure)return;
        hint.textContent='黄色の輪が追った点、点線が'+side+'の範囲です。動きが小さいと線は重なります。';
        canvas.scrollIntoView({block:'center'});
      });
    }
    box.querySelectorAll('[data-f32axis]').forEach(b=>b.onclick=()=>drawAxis(b.dataset.f32axis));
    drawAxis('x');
  }
  function story(cycles,across,vertical){
    if(isDemo||!sourceFile||typeof window.motionStory32!=='function')return;
    const k=kind.selectedIndex;
    const area=document.createElement('div');area.className='f32story';
    area.innerHTML='<button id="f29story" type="button" class="f29primary">軌跡つきの縦動画を作る</button>'+
      '<p>元の映像と追跡結果でストーリーを作ります。映り込みと軌跡を確認してください。自動投稿はありません。</p><p role="status"></p>';
    summary.querySelector('.f31result').after(area);
    const button=area.querySelector('button'),note=area.querySelector('[role=status]');
    button.onclick=async()=>{
      if(disposed||mode!=='review'||!sourceFile||isDemo||button.disabled)return;
      review34?.pause();
      const points=trail.map(p=>({t:p.t/10,x:p.x/tmp.width,y:p.y/tmp.height}));
      const caption=(cycles.length?cycles.length+'往復 ｜ ':'')+'画面比　左右'+across+'・上下'+vertical;
      button.disabled=true;note.textContent='';
      try{
        await window.motionStory32({file:sourceFile,label:drills[k][0],points,caption});
      }catch(e){
        if(!disposed&&e?.name!=='AbortError')note.textContent='動画の作成を開けませんでした。もう一度お試しください。';
      }finally{if(!disposed)button.disabled=false}
    };
  }
  function report(stopped){
    const dir=drills[kind.selectedIndex][4],a=trail[0],z=trail.at(-1),ys=trail.map(p=>p.y);
    const across=compact(span('x').value)+'%',vertical=compact(span('y').value)+'%';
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
    const items=[['追跡時間',seconds(z.t-a.t)],['上下幅',vertical],['左右幅',across]];
    let label=dir?(cycles.length?'往復の候補　'+cycles.length+'回':'明瞭な上下の往復なし'):'帽子の進路を確認';
    summary.innerHTML=assessment(cycles,stopped)+'<div class="f29strip">'+items.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div><div id="f29extent" class="f32metric"><b>この数字は何を表す？</b><div class="f29row"><button data-f32axis="x" type="button">左右幅 '+across+'</button><button data-f32axis="y" type="button">上下幅 '+vertical+'</button></div><div id="f29reading"></div></div><b>'+label+'</b>'+bars(cycles)+
      cycles.map(([from,turn,to],i)=>'<div class="f29round">'+(i+1)+'回目　'+drills[kind.selectedIndex][2]+' '+seconds(turn-from)+' ／ '+drills[kind.selectedIndex][3]+' '+seconds(to-turn)+'<br><button type="button" data-f29turn="'+turn+'">'+seconds(turn)+' の折返しを見る</button></div>').join('')+
      '<p>'+(dir?'画面上の縦の動きを基準に、開始位置付近に戻った往復を数えます。計測は概算です。左右のずれや切り返しの違いを見比べましょう。':'上下の移動にはカメラの傾きも影響します。画面内の進路を振り返りましょう。')+'</p>';
    showExtent(cycles);makeReview34(cycles);review35(cycles,stopped);
    if(!stopped){story(cycles,across,vertical);compareRuns(cycles)}
    summary.querySelector('.f31result').insertAdjacentHTML('beforeend','<button type="button" id="f29watch">映像で見直す</button>');
    el("watch").onclick=()=>{if(mode==="review"){browse(trail[0].t);canvas.scrollIntoView({block:"center"})}};
    if(stopped)summary.querySelector('.f31result').insertAdjacentHTML('beforeend','<button type="button" id="f29repair">止まった場面で点を直す</button>');
    if(stopped)el('repair').onclick=async()=>{await browse(trail.at(-1).t);if(mode==='review'&&!disposed)el('fix').click()};
    summary.querySelectorAll('[data-f29turn]').forEach(b=>b.onclick=()=>{browse(+b.dataset.f29turn);canvas.scrollIntoView({block:'center'})});
  }
  async function analyze(){
    if(mode==='run'){const from=trail[0].t;browse(from,true);return}
    if(!ref||!trail.length)return;
    const id=token,from=tick,end=Math.min(last,trail[0].t+Number(el("limit").value));
    if(end-from<5&&trail.length===1){hint.textContent='もう少し前から始めてください。';return}
    state('run');progress.max=end-from;progress.value=0;
    try{
      let stopped=false;
      for(let t=from+1;t<=end;t++){
        if(!await draw(t,id))return;
        const p=track(trail.at(-1));
        if(!p){stopped=true;break}
        trail.push(p);capture35();overlay();progress.value=t-from;
      }
      if(stopped&&!await draw(trail.at(-1).t,id))return;
      if(trail.length<5){await browse(trail[0].t,true);if(disposed)return;hint.textContent='追跡できませんでした。はっきりした別の目印を選んでください。';return}
      state('review');overlay();report(stopped);
      summary.scrollIntoView({block:'start'});
    }catch(e){if(id===token)fail(e)}
  }
  canvas.onclick=e=>{
    if(!['pick','fix'].includes(mode)||disposed||stage.hidden)return;
    const r=canvas.getBoundingClientRect(),x=Math.round((e.clientX-r.left)*tmp.width/r.width),y=Math.round((e.clientY-r.top)*tmp.height/r.height);
    pick(x,y);
  };
  control('assist',suggest);
  control('fix',()=>{
    if(loadingFrame||mode!=='review')return;
    if(tick>=Math.min(last,trail[0].t+Number(el("limit").value))){hint.textContent='最後より前の時刻を選んでください。';return}
    review34?.pause();el("back").hidden=false;el("step").hidden=true;el("replay").hidden=true;
    mode='fix';guide=null;overlay();el('fix').hidden=true;el('task').textContent='同じ目印をもう一度タップ';
    hint.textContent='ここから先を測り直します。元と同じ目印を選んでください。';
    seek.disabled=el('prev').disabled=el('next').disabled=true;
    canvas.scrollIntoView({block:'center'});
  });
  kind.onchange=()=>{teach();reference();if(isDemo)unload();else if(!stage.hidden)browse(trail[0]?.t??tick,true)};
  control('forget',()=>{baseline=null;reference();if(mode==='review'&&!stage.hidden)summary.querySelector('.f29panel')?.remove()});
  if(typeof desk29!=='undefined'){
    const sport=desk29.current();
    kind.selectedIndex=sport==='swim'?4:sport==='hyrox'?3:0;
  }
  kind.onchange();
  file.onchange=()=>{const f=file.files[0];if(f)open(f)};
  el("purpose35").onchange=()=>{const target=el("match")?.querySelector('[data-mt35="'+el("purpose35").value+'"]');if(target&&mode==="review"){target.click();target.scrollIntoView({block:"center"})}};
  control('demo',()=>{teach();reference();open(null)});
  control('choose35',()=>file.click());
  control('clear',unload);control('run',analyze);control('again',()=>browse(trail[0]?.t??tick,true));
  control("minus",()=>browse(tick-10));control("plus",()=>browse(tick+10));control("begin",()=>browse(+seek.min));
  control("back",()=>{if(mode==="fix"){state("review");overlay();}});
  control('prev',()=>browse(tick-1));control('next',()=>browse(tick+1));seek.oninput=()=>browse(+seek.value);
}
