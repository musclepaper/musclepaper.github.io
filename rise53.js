// 同じ条件の記録を日ごとに集める。作成した映像や設定はこのタブの中だけで扱う。
const rise53=(()=>{
 const sports={gym:'筋トレ',swim:'水泳',hyrox:'HYROX',free:'手入力'};
 const themes=[
  ['深緑','#071e20','#144342','#edfff1','#caff58','#9ec8bc'],
  ['夜空','#101538','#372067','#f6f3ff','#5cecff','#b6b8f5'],
  ['砂色','#fbf3df','#ffddc0','#352828','#c63f25','#7e5548']
 ];
 const clock=(v,n=2)=>{
  const scale=10**n,a=Math.round(v*scale),m=Math.floor(a/(60*scale)),s=(a%(60*scale)/scale).toFixed(n);
  return (m>=60?Math.floor(m/60)+':'+String(m%60).padStart(2,'0'):m)+':'+s.padStart(3+n,'0');
 };
 const num=x=>String(+Number(x).toFixed(3));
 const fmt=(s,v)=>s.unit==='秒'?clock(v,s.prec):num(v)+s.unit;
 const diff=(s,v)=>Math.abs(v)<.00001?'±0'+s.unit:(v>0?'+':'−')+num(Math.abs(v))+s.unit;
 function collect(includeFirst=false){
  const groups=new Map(),date=today();
  function point(sport,ref,name,cond,unit,prec,d,v,add=false){
   if(!Number.isInteger(d)||d>date||!Number.isFinite(v)||v<=0)return;
   const key=JSON.stringify([sport,...ref]);
   let s=groups.get(key);
   if(!s){s={sport,key,name,cond,unit,prec,down:unit==='秒',points:new Map()};groups.set(key,s)}
   const last=s.points.get(d);
   s.points.set(d,last===undefined?v:add?last+v:s.down?Math.min(last,v):Math.max(last,v));
  }
  for(const l of logs()){
   if(l.k==='g'){
    for(const [name,sets] of l.x){
     if(unitOf(name)!=='回')continue;
     for(const [w,r,t] of sets){
      if(t||!Number.isInteger(r)||r<1||!Number.isFinite(w)||w<0)continue;
      point('gym',['reps',name,w],name,(w?num(w)+'kg':'記録重量 0kg')+' ・ 最多回数','回',0,l.d,r);
      if(w>0)point('gym',['load',name,r],name,r+'回 ・ 最大重量','kg',3,l.d,w);
     }
    }
   }else if(l.k==='s'){
    point('swim',['distance'],'スイム','1日の合計距離','m',0,l.d,l.dist,true);
    for(const [stroke,d,pool,t] of l.tm||[]){
     if(!SWST[stroke]||!(d>0&&pool>0&&t>0))continue;
     point('swim',['time',stroke,d,pool],d+'m '+SWST[stroke],pool+'mプール ・ 最短タイム','秒',2,l.d,Math.round(t*100)/100);
    }
   }
  }
  for(const l of window.hy53.pool()){
   if(l.n!==8||l.m!==1000)continue;
   const x=l.cells.filter(c=>c.k==='x').length;
   point('hyrox',[l.race,l.dv,x],'HYROX '+(l.race?'大会':'練習'),hyDvName(l.dv)+' ・ 移動区間'+x+'件','秒',1,l.day,l.total/10);
  }
  return [...groups.values()].filter(s=>s.points.size>1||includeFirst===true).map(s=>({...s,points:[...s.points].sort((a,b)=>a[0]-b[0])})).sort((a,b)=>b.points.at(-1)[0]-a.points.at(-1)[0]||b.points.length-a.points.length);
 }
 function manual(text,unit,name){
  const parts=text.normalize('NFKC').trim().split(/[、,\s/]+/).filter(Boolean);
  if(parts.length<2||parts.length>24)throw Error('2〜24個を空白・改行・読点で区切ってください。');
  const vs=parts.map((val,i)=>{
   const bad=()=>{throw Error((i+1)+'個目の数値を確認してください。'+(unit==='秒'?'秒数か分:秒で入力します。':unit==='回'?'回数は整数です。':'小数は3桁までです。'))};
   let n;
   if(unit==='秒'&&/^\d{1,3}:[0-5]?\d(?:\.\d{1,2})?$/.test(val)){
    const [a,b]=val.split(':');n=Math.round((+a*60+Number(b))*100)/100;
   }else{
    if(!(unit==='秒'?/^\d+(?:\.\d{1,2})?$/:unit==='回'?/^\d+$/:/^\d+(?:\.\d{1,3})?$/).test(val))bad();
    n=Number(val);
   }
   if(!(n>0&&n<=99999))bad();
   return [i,n];
  });
  return {sport:'free',key:'manual',name:name.trim()||'マイ記録',cond:unit==='秒'?'タイム ・ 短いほど上':'記録の推移',unit,prec:unit==='秒'?2:3,down:unit==='秒',points:vs};
 }
 const label=(s,i)=>s.date&&s.sport!=='free'?isoOf(s.points[i][0]).replaceAll('-','.'):'No. '+String(i+1).padStart(2,'0');
 function best(s,i=s.points.length-1){
  let j=0;
  for(let k=1;k<=i;k++)if(s.down?s.points[k][1]<s.points[j][1]:s.points[k][1]>s.points[j][1])j=k;
  return j;
 }
 function paint(c,s,t=1){
  const x=c.getContext('2d'),[theme,bg,tint,ink,ac,sub]=themes[s.theme],pts=s.points,N=pts.length;
  const mix=Math.min(1,Math.max(0,(t-.07)/.71)),p=mix*(N-1);
  const idx=Math.min(N-1,Math.floor(p+.00001)),record=best(s,idx),v=pts[idx][1],first=pts[0][1],delta=v-first;
  const vals=pts.map(r=>r[1]),hi=Math.max(...vals),lo=Math.min(...vals);
  const xy=(i)=>[63+594*i/(N-1),hi===lo?762:886-245*(s.down?hi-vals[i]:vals[i]-lo)/(hi-lo)];
  const dot=(a,b,r,col)=>{x.fillStyle=col;x.beginPath();x.arc(a,b,r,0,Math.PI*2);x.fill()};
  const line=(a,b,u,w,col,width=1)=>{x.strokeStyle=col;x.lineWidth=width;x.beginPath();x.moveTo(a,b);x.lineTo(u,w);x.stroke()};
  function text(value,a,b,size,max,col=ink,bold=700,align='left',italic=false){
   x.fillStyle=col;x.textAlign=align;
   x.font=(italic?'italic ':'')+bold+' '+size+'px "Arial","Hiragino Sans","Meiryo",sans-serif';
   x.fillText(String(value),a,b,max);
  }
  x.save();x.scale(c.width/720,c.height/1280);
  const gradient=x.createLinearGradient(0,0,670,1100);gradient.addColorStop(0,tint);gradient.addColorStop(.62,bg);
  x.fillStyle=gradient;x.fillRect(0,0,720,1280);
  x.lineCap='round';x.lineJoin='round';
  x.save();x.globalAlpha=.09;
  for(let i=0;i<12;i++){
   x.strokeStyle=ac;x.lineWidth=2;x.beginPath();x.ellipse(700,-40,174+13*i,420+7*i,.55+t*.11,0,Math.PI*2);x.stroke();
  }
  x.restore();
  text('MUSCLE   /   PAPER',56,141,20,300,ac,900,'left',true);
  text('PROGRESS   '+String(idx+1).padStart(2,'0')+' / '+String(N).padStart(2,'0'),660,141,18,294,sub,650,'right');
  for(let i=0;i<N;i++){
   const step=600/N;
   line(59+i*step,169,58+(i+1)*step-4,169,i<=idx?ac:tint,6);
  }
  text(s.hide?'マイ記録':s.name,54,268,57,605,ink,900);
  text(s.hide?'トレーニングの推移':s.cond,56,317,29,606,sub,650);
  const today=fmt(s,v),size=s.unit==='秒'?117:140;
  text(today,43,481,size,608,ac,900,'left',true);
  text(label(s,idx),58,545,28,238,ink,800);
  text(idx?'初回から  '+diff(s,delta):'スタート',662,545,27,350,ink,800,'right');
  x.save();
  x.globalAlpha=.24;x.setLineDash([3,9]);
  for(let i=0;i<5;i++)line(62,641+i*61.25,657,641+i*61.25,sub,2);
  for(let i=0;i<N;i++)line(xy(i)[0],611,xy(i)[0],911,sub,1);
  x.restore();
  const [ax,ay]=xy(idx),[bx,by]=xy(Math.min(idx+1,N-1)),mix2=p-idx;
  const dx=ax+(bx-ax)*mix2,dy=ay+(by-ay)*mix2;
  const fill=x.createLinearGradient(0,605,0,920);fill.addColorStop(0,ac+'66');fill.addColorStop(1,ac+'00');
  function path(){
   x.beginPath();x.moveTo(...xy(0));
   for(let i=1;i<=idx;i++)x.lineTo(...xy(i));
   x.lineTo(dx,dy);
  }
  path();x.lineTo(dx,923);x.lineTo(63,923);x.closePath();x.fillStyle=fill;x.fill();
  path();x.lineWidth=7;x.strokeStyle=ac;x.stroke();
  for(let i=0;i<=idx;i++)dot(...xy(i),5,ink);
  const [px,py]=xy(record);
  dot(px,py,11,ink);dot(px,py,6,bg);
  dot(dx,dy,23+5*Math.sin(t*25),ac+'44');dot(dx,dy,12,bg);dot(dx,dy,8,ac);
  if(idx>0&&mix===1)text('BEST',Math.max(95,Math.min(625,px)),py-29,20,90,ink,850,'center',true);
  text('START',61,950,19,175,sub,700);
  text(s.down?'短いタイムが上  ↑':'記録順  →',658,950,20,370,sub,650,'right');
  line(59,988,659,988,sub,1);
  text('初回',57,1036,23,118,sub);
  text('期間ベスト',364,1036,23,284,sub);
  text(fmt(s,first),54,1099,46,280,ink,900);
  text(fmt(s,pts[record][1]),362,1099,46,290,ac,900);
  text(s.sport==='free'?'手入力  /  MANUAL':sports[s.sport]+'   /   '+N+'記録日',57,1157,19,348,sub);
  text('MUSCLEPAPER.GITHUB.IO',662,1157,17,275,sub,700,'right');x.restore();
 }
 function mount(body){
  const base=body.querySelector('#s31'),wrap=base.querySelector('.modes50'),dialog=body.closest('dialog');
  const entry=document.createElement('button');entry.id='ssRise53';entry.type='button';
  entry.setAttribute('aria-controls','rise53');entry.innerHTML='成長リプレイ<span>推移を動画に</span>';wrap.append(entry);
  const root=document.createElement('section');root.id='rise53';root.hidden=true;
  root.innerHTML=`<div class="r53head"><h2>成長リプレイ</h2><button type="button" id="r53Back">編集に戻る</button></div>
  <fieldset id="r53Setup"><div class="r53opts"><select id="r53Sport" aria-label="競技">${Object.entries(sports).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')}</select>
  <select id="r53Theme" aria-label="配色">${themes.map(([v],i)=>'<option value="'+i+'">'+v+'</option>').join('')}</select></div>
  <div id="r53Log">
   <select id="r53Series" aria-label="同じ条件で比較"></select>
   <small id="r53Hint"></small>
   <div id="r53None" hidden>同じ条件で2日分以上の記録が必要です。<button id="r53Manual" type="button">手入力を使う</button></div>
   <details id="r53Span"><summary id="r53Days"></summary>
    <div class="r53opts" id="r53Quick"><button type="button" id="r53Pair">直近2日分</button><button type="button" id="r53Tail">直近24日分</button></div>
    <div class="r53opts"><label>開始日<select id="r53From"></select></label><label>終了日<select id="r53To"></select></label></div>
    <small>最大24日分。選んだ範囲が長いときは反対の端を調整します。</small>
   </details>
  </div>
  <div id="r53Custom" hidden>
   <div class="r53opts"><input id="r53Name" maxlength="24" placeholder="種目名（任意）" aria-label="種目名" autocomplete="off"><select id="r53Unit" aria-label="数値の単位"><option>回</option><option>kg</option><option>m</option><option>秒</option></select></div>
   <label>前の記録から順に入力<textarea id="r53Text" rows="2" maxlength="300" placeholder="例　4 5 5 7 6 8" autocomplete="off"></textarea></label>
   <small>空白で区切って2〜24個。タイムは秒または分:秒。入力値は履歴に保存しません。</small>
  </div></fieldset>
  <div id="r53Art" hidden><div class="r53duo">
   <button type="button" id="r53Big" aria-label="画像を大きく見る"><canvas id="r53Canvas" width="720" height="1280"></canvas></button>
   <fieldset id="r53Buttons">
    <p id="r53Change"></p>
    <select aria-label="動画の長さ" id="r53Length"><option value="4">4秒</option><option selected value="7">7秒</option><option value="10">10秒</option></select>
    <button type="button" id="r53Play">▶ 試しに再生</button>
    <button type="button" id="r53Make">動画を作る</button>
    <button type="button" id="r53Image">画像を保存</button>
   </fieldset>
   </div>
   <div id="r53Info"><label><input type="checkbox" id="r53Hide">種目・条件を隠す</label><label id="r53DateLabel"><input type="checkbox" id="r53Date">日付を表示</label></div>
   <details id="r53Inspect"><summary>数値を確認</summary><ol id="r53Rows"></ol><small>横軸は記録の順番です。縦軸は選んだ期間の最小値から最大値までを使います。</small></details>
  </div>
  <div id="r53Working" hidden><progress id="r53Progress" max="1"></progress><button type="button" id="r53Stop">中止</button></div>
  <div id="r53Message" role="status"></div>
  <div id="r53Done" hidden><video id="r53Player" controls playsinline muted></video><a id="r53Download" download></a></div>
  <small>縦長・音声なし。画像は1080 × 1920、動画は720 × 1280。名前や記録を確認してから保存してください。自動投稿しません。</small>`;
  base.after(root);
  const q=id=>root.querySelector('#r53'+id),canvas=q('Canvas');
  const {avc,recorder,FPS}=movie32.codec53;
  const msg=text=>q('Message').textContent=text;
  let oldScroll=0,groups=[],group=null,active=null,src='',dead=false,work=null,left=0,right=0,category='';
  function drop(){
   q('Done').hidden=true;
   if(!src)return;
   q('Player').pause();q('Player').removeAttribute('src');q('Player').load();q('Download').removeAttribute('href');
   URL.revokeObjectURL(src);src='';
  }
  function refresh(){
   if(work)return;
   drop();msg('');active=null;
   const custom=q('Sport').value==='free';
   q('DateLabel').hidden=custom;
   try{
    if(custom)active=manual(q('Text').value,q('Unit').value,q('Name').value);
    else if(group)active={...group,points:group.points.slice(left,right+1)};
   }catch(e){msg(e.message)}
   q('Art').hidden=!active;
   if(!active){canvas.getContext('2d').clearRect(0,0,720,1280);q('Rows').replaceChildren();return}
   const a=active;
   a.theme=+q('Theme').value;a.hide=q('Hide').checked;a.date=q('Date').checked;
   const b=best(a),change=a.points.at(-1)[1]-a.points[0][1];
   q('Change').innerHTML=`<small>初回 → 最後</small><strong>${diff(a,change)}</strong><small>期間ベスト　${fmt(a,a.points[b][1])}</small>`;
   q('Rows').innerHTML=a.points.map(([d,v],i)=>`<li><span>${custom?'入力 '+(i+1):isoOf(d)}</span><b>${fmt(a,v)}${i===b?' ★':''}</b></li>`).join('');
   paint(canvas,a);
  }
  function range(which){
   const n=group.points.length;
   if(which==='from'){left=+q('From').value;right=Math.min(left+23,Math.max(left+1,right))}
   else if(which==='to'){right=+q('To').value;left=Math.max(0,right-23,Math.min(left,right-1))}
   else{left=Math.max(0,n-(which==='pair'?2:which==='tail'?24:8));right=n-1}
   q('Quick').hidden=n<=2;
   q('Tail').textContent=n<=24?'すべての日':'直近24日分';
   q('From').value=left;q('To').value=right;
   q('Days').textContent=isoOf(group.points[left][0])+' 〜 '+isoOf(group.points[right][0])+'　'+(right-left+1)+'日分';
   refresh();
  }
  function series(){
   group=groups.find(g=>g.key===q('Series').value);
   if(!group){refresh();return}
   const stamps=group.points.map(([d])=>isoOf(d));
   q('From').replaceChildren(...stamps.slice(0,-1).map((d,i)=>new Option(d,i)));
   q('To').replaceChildren(...stamps.slice(1).map((d,i)=>new Option(d,i+1)));
   range();
  }
  function choose(){
   const k=category=q('Sport').value,list=groups.filter(g=>g.sport===k);
   q('Custom').hidden=k!=='free';q('Log').hidden=k==='free';
   q('Hint').textContent=({gym:'通常セットの日別ベスト。重量か回数をそろえて比較します。',swim:'泳法・距離・プール長が同じ日の最速、または1日の合計距離です。',hyrox:'同部門・同じ大会／練習区分・移動区間数が同じ個人のフル計時です。'})[k]||'';
   q('Series').hidden=q('Span').hidden=!list.length;q('None').hidden=!!list.length;
   q('Series').replaceChildren(...list.map(g=>new Option(g.name+'　'+g.cond+'（'+g.points.length+'日）',g.key)));
   series();
  }
  function open(){
   if(dead||work||base.querySelector('#mmBusy:not([hidden])'))return;
   oldScroll=dialog?.scrollTop||0;
   base.querySelector('#mmPlayer')?.pause();base.hidden=true;root.hidden=false;
   groups=collect();
   const initial=category||base.querySelector('#ssSport')?.value;
   q('Sport').value=(category==='free'||groups.some(s=>s.sport===initial))?initial:(groups[0]?.sport||'free');
   choose();if(dialog)dialog.scrollTop=0;
  }
  function valid(){
   if(!active||dead)return false;
   if(active.sport==='free')return true;
   if(JSON.stringify(collect().find(g=>g.key===group.key)?.points)===JSON.stringify(group.points))return true;
   active=null;drop();q('Art').hidden=true;
   groups=collect();choose();msg('元の記録が変わりました。表示された条件と数値を確認し直してください。');return false;
  }
  function cancel(){if(work)work.stop=true}
  function visibility(){if(document.hidden){cancel();q('Player').pause()}}
  function lock(v){
   q('Buttons').disabled=q('Setup').disabled=q('Hide').disabled=q('Date').disabled=q('Big').disabled=q('Back').disabled=v;
   q('Working').hidden=!v;
  }
  async function run(make){
   if(work||!valid())return;
   drop();
   const task=work={stop:false},snap=active,total=Number(q('Length').value),frames=total*FPS;
   const check=()=>{if(dead||work!==task||task.stop||document.hidden||!root.isConnected)throw Error('stop')};
   const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
   lock(true);msg(make?'端末内で動画を作成中です。':'プレビュー再生中');q('Progress').value=0;
   try{
    let blob;
    for(let pass=0;pass<2;pass++){
     let enc;
     try{
      check();paint(canvas,snap,0);
      if(make){
       if(!pass)try{enc=await avc(canvas)}catch{}
       check();if(!enc)enc=recorder(canvas);
       if(!enc)throw Error('unsupported');
      }
      const live=!make||enc.real,begin=performance.now();
      for(let i=0;i<frames;i++){
       check();
       if(live){
        const wait=begin+i*1000/FPS-performance.now();if(wait>1)await pause(wait);
        i=Math.min(frames-1,Math.max(i,Math.floor((performance.now()-begin)*FPS/1000)));
       }else if(i%4===0)await pause(0);
       check();paint(canvas,snap,i/(frames-1));q('Progress').value=(i+1)/frames;
       if(enc)await enc.add(i);
      }
      if(enc){
       blob=await enc.finish(frames);check();
       if(!blob||blob.size<800)throw Error('empty');
      }
      break;
     }catch(e){
      check();if(!enc||enc.real||pass)throw e;
     }finally{try{enc?.close()}catch{}}
    }
    check();work=null;
    if(!valid())return;
    if(make){
     const format=blob.type.startsWith('video/mp4')?'mp4':'webm';
     src=URL.createObjectURL(blob);q('Player').src=q('Download').href=src;
     q('Download').download='progress.'+format;q('Download').textContent=format.toUpperCase()+'を保存';
     q('Done').hidden=false;msg(total+'秒の動画ができました。再生して確認できます。');
     q('Done').scrollIntoView({block:'nearest'});
    }else msg('再生しました。保存するには「動画を作る」を押してください。');
   }catch(e){
    if(!dead)msg(task.stop?'中止しました。':'動画を作成できませんでした。この端末では画像保存をお試しください。');
   }finally{
    work=null;if(!dead){lock(false);if(active)paint(canvas,active)}
   }
  }
  function back(){
   if(work)return;
   drop();root.hidden=true;base.hidden=false;
   if(dialog)dialog.scrollTop=oldScroll;entry.focus({preventScroll:true});
  }
  q('Sport').onchange=choose;q('Theme').onchange=q('Hide').onchange=q('Date').onchange=q('Length').onchange=refresh;
  q('Unit').onchange=refresh;q('Text').oninput=q('Name').oninput=refresh;
  q('From').onchange=()=>range('from');q('To').onchange=()=>range('to');
  q('Pair').onclick=()=>range('pair');q('Tail').onclick=()=>range('tail');
  q('Series').onchange=series;q('Manual').onclick=()=>{q('Sport').value='free';choose();q('Text').focus()};
  q('Back').onclick=back;q('Stop').onclick=cancel;
  q('Play').onclick=()=>run(false);q('Make').onclick=()=>run(true);
  q('Image').onclick=()=>{
   if(!valid()||work)return;
   const out=document.createElement('canvas'),a=document.createElement('a');
   out.width=1080;out.height=1920;paint(out,active);
   a.href=out.toDataURL('image/png');a.download='progress.png';a.click();out.width=out.height=1;
   msg('画像の保存を開始しました。');
  };
  q('Big').onclick=()=>root.classList.toggle('large53');
  q('Download').onclick=e=>{if(!valid())e.preventDefault()};
  entry.onclick=open;
  document.addEventListener('visibilitychange',visibility);
  return ()=>{dead=true;cancel();drop();document.removeEventListener('visibilitychange',visibility);root.remove();canvas.width=canvas.height=1};
 }
 return {mount,collect,manual,paint};
})();
