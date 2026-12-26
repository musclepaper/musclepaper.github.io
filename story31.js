// Stories are composed in memory. The user explicitly saves or shares an image or silent video.
const story31=(()=>{
 const names={gym:'筋トレ',swim:'水泳',hyrox:'HYROX',contest:'大会目標',free:'自由入力'};
 const title={gym:'STRENGTH',swim:'SWIMMING',hyrox:'HYROX',contest:'ROAD TO STAGE',free:'MY DAY'};
 const stamp=d=>isoOf(d).replaceAll('-','.');
 function results(k,d){
  if(k==='contest'){
   const m=stage31.chosen();
   if(!m)return {lines:[],stats:[]};
   const left=Date.parse(m.date+'T00:00:00Z')/86400000-today();
   return {lines:[{label:m.n,value:left===0?'本日':left>0?'あと '+left+' 日':-left+' 日前',sub:m.date.replaceAll('-','.'),best:false}],stats:[]};
  }
  const history=(k==='hyrox'?hyLogs():logs().filter(l=>l.k===(k==='gym'?'g':'s'))).filter(l=>l.d<=d);
  const now=history.filter(l=>l.d===d),past=history.filter(l=>l.d<d);
  const lines=[];
  const add=(label,value,sub='',best=false)=>lines.push({label,value,sub,best});
  let stats=[];
  // Keep daily detail pages separate from automatically selected highlights.
  const pages=[];
  const series=(label,rows)=>{
   const parts=Math.ceil(rows.length/5);
   for(let i=0;i<parts;i++)pages.push({label,value:(i+1)+' / '+parts,sub:'',list:rows.slice(5*i,5*i+5)});
  };
  if(k==='gym'){
   const groups=new Map(),scores=new Map(),byWeight=new Map();
   for(const l of [...past,...now])for(const [n,ss] of l.x)for(const s of ss){
    const [w,r,t]=s;if(kindOf(t)==='u'||!r)continue;
    const id=JSON.stringify([n,w]);
    if(l.d<d){if(!t&&unitOf(n)==='回')scores.set(id,Math.max(r,scores.get(id)||0));continue}
    if(!groups.has(n))groups.set(n,[]);
    groups.get(n).push(s);
    if(!t&&unitOf(n)==='回'&&(!byWeight.has(id)||byWeight.get(id).r<r))byWeight.set(id,{w,r,n});
   }
   for(const [id,{n,w,r}] of byWeight){
    const p=scores.get(id);
    if(p&&r>p&&w>0)add(n,w+'kg × '+r,'同重量の回数ベスト　+'+(r-p)+'回',true);
   }
   const sets=[...groups.values()].reduce((a,v)=>a+v.length,0);
   if(sets)add('ワークセット',sets+(sets===1?' SET':' SETS'),groups.size+'種目');
   groups.forEach((a,n)=>{
    const best=a.slice().sort((u,v)=>v[0]-u[0]||v[1]-u[1])[0];
    if(!lines.some(z=>z.best&&z.label===n&&z.value===best[0]+'kg × '+best[1]))
     add(n,(best[0]?best[0]+'kg × ':'')+best[1]+unitOf(n),a.length+'セット ／ '+(kindOf(best[2])==='f'?'補助あり':kindOf(best[2])==='d'?'ドロップあり':'トップセット'));
   });
   const list=[];
   groups.forEach((sets,n)=>{
    const chunks=[];
    for(const [w,r,t] of sets){
     const key=(w?w+' kg':'自重・重量なし'),val=r+unitOf(n)+(kindOf(t)==='f'?' 補助':kindOf(t)==='d'?' ドロップ':'');
     const last=chunks.at(-1);
     if(last&&last.key===key&&last.values.length<5)last.values.push(val);
     else chunks.push({key,values:[val]});
    }
    chunks.forEach(({key,values})=>list.push([n,key+'   /   '+values.join(' · ')]));
   });
   series('今日のセット一覧',list);
   stats=[[String(groups.size),'種目'],[String(sets),'セット'],[yen(Math.round(now.reduce((s,l)=>s+rvVol(l),0))),'総重量 kg']];
  }else if(k==='swim'){
   const times=new Map(),prev=new Map();
   for(const l of [...past,...now])for(const e of l.tm||[]){
    const key=e.slice(0,3).join(':'),m=l.d===d?times:prev;
    if(e[3]>0&&(!m.has(key)||e[3]<m.get(key)[3]))m.set(key,e);
   }
   for(const [id,[s,dist,p,t]] of times){
    const old=prev.get(id)?.[3],diff=Math.round((old-t)*100);
    add(dist+'m '+SWST[s],swT(t),p+'mプール'+(diff>0?'　−'+(diff/100).toFixed(2)+'秒':''),diff>0);
   }
   series('今日の泳ぎ・各条件の最速',[...times.values()].map(([s,d,p,t])=>[d+' m　'+SWST[s],swT(t)+'   /   '+p+' mプール']));
   const m=now.reduce((s,l)=>s+(l.dist||0),0);
   if(m)add('泳いだ距離',yen(m)+' m','この日の合計');
   stats=[[m?yen(m):'—','距離 m'],[String(times.size),'計時種目'],[String(now.length),'練習記録']];
  }else if(k==='hyrox'){
   for(const l of now){
    const full=hyFull(l),same=full&&now.filter(x=>hyFull(x)&&x.k===l.k&&x.dv===l.dv).sort((a,b)=>a.t-b.t)[0]===l?past.filter(x=>hyFull(x)&&x.k===l.k&&x.dv===l.dv):[];
    const gain=same.length?Math.round((Math.min(...same.map(x=>x.t))-l.t)*10):0;
    add((l.k==='r'?'大会':'練習')+(full?' ／ 8 RUNS':''),hyC(l.t),hyDvName(l.dv)+(gain>0?'　−'+gain/10+'秒':''),gain>0);
   }
   now.forEach((l,i)=>{
    const rows=l.s.filter(a=>a[0]==='s').map(([,j,t])=>[HYS[j]?.n||'種目',hyC(t)]);
    series('種目別タイム '+(now.length>1?'#'+(i+1):''),rows);
   });
   const runs=now.flatMap(x=>x.s).filter(x=>x[0]==='r').length;
   stats=[[String(runs),'ラン区間'],[String(now.flatMap(x=>x.s).filter(x=>x[0]==='s').length),'種目区間'],[String(now.length),'計時記録']];
  }
  lines.sort((a,b)=>Number(b.best)-Number(a.best));
  return {lines:[...lines,...pages],stats};
 }
 function paint(c,o){
  const {k,item,z,date,note,stats,photo,theme}=o;
  const ctx=c.getContext('2d'),W=1080,H=1920;
  const light=theme==='paper',clear=theme==='clear';
  const bg=light?'#f5f2e9':'#101219',ink=light?'#14212c':'#fcfaf3',tone=light?'#385366':'#d3dbe0';
  const edge=light?'#c73a18':{gym:'#d7fe52',swim:'#5deaff',hyrox:'#ff9852',contest:'#ffcc50',free:'#d2a2ff'}[k];
  const font='Arial, "Yu Gothic UI", "Hiragino Sans", sans-serif';
  ctx.clearRect(0,0,W,H);
  const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
  const say=(s,x,y,size,col=ink,max=908,bold=800,align='left',italic=false)=>{
   s=String(s);
   do{ctx.font=(italic?'italic ':'')+bold+' '+size+'px '+font;size-=2}while(ctx.measureText(s).width>max&&size>26);
   if(ctx.measureText(s).width>max){const a=Array.from(s);while(a.length&&ctx.measureText(a.join('')+'…').width>max)a.pop();s=a.join('')+'…'}
   ctx.fillStyle=col;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(s,x,y);
  };
  ctx.save();
  if(!clear){
   rect(0,0,W,H,bg);
   if(photo){
    const w=photo.naturalWidth,h=photo.naturalHeight,f=Math.max(W/w,H/h)*z;
    ctx.drawImage(photo,(W-w*f)/2,(H-h*f)*o.pan,w*f,h*f);
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,light?'#f5f2e9d9':'#060911bc');g.addColorStop(.39,light?'#f5f2e935':'#06091112');g.addColorStop(.60,light?'#f5f2e9da':'#070a11d9');g.addColorStop(1,light?'#f5f2e9fe':'#070a11fe');
    rect(0,0,W,H,g);
   }else if(!item.list){
    const g=ctx.createRadialGradient(780,560,30,750,560,850);
    g.addColorStop(0,edge+(light?'35':'55'));g.addColorStop(1,edge+'00');rect(0,0,W,H,g);
    ctx.save();ctx.translate(510,612);ctx.scale(1,.78);ctx.rotate(-.26);
    for(let i=-4;i<=4;i++){
     ctx.beginPath();
     if(k==='swim'){
      ctx.moveTo(-900,i*62);for(let j=-900;j<900;j+=480)ctx.bezierCurveTo(j+170,i*62-230,j+300,i*62+230,j+480,i*62);
     }else if(k==='gym'){
      ctx.ellipse(i*73,0,180,280,0,0,Math.PI*2);
     }else if(k==='hyrox'){
      ctx.moveTo(i*125-90,-226);ctx.lineTo(i*125+60,0);ctx.lineTo(i*125-90,226);
     }else ctx.arc(105,0,(i+5)*41,0,Math.PI*2);
     ctx.strokeStyle=edge;ctx.globalAlpha=1-Math.abs(i)*.173;ctx.lineWidth=i===0?17:6;ctx.stroke();
    }
    ctx.restore();
   }
  }else{ctx.shadowColor='#000b';ctx.shadowBlur=13;ctx.shadowOffsetY=4}
  rect(83,196,48,12,edge);say('MUSCLE  /  PAPER',151,218,36,ink,480,800);
  if(date)say(date,996,218,36,ink,385,650,'right');
  say(title[k],80,331,88,ink,920,900,'left',true);
  if(item.list){
   if(photo&&!clear)rect(62,365,956,992,bg+'ba');
   say(item.label,88,444,56,edge,708);
   say(item.value,990,444,45,ink,161,700,'right');
   item.list.forEach(([label,v],i)=>{
    const y=486+i*173;
    rect(90,y,900,2,ink+'60');
    say(String(i+1+(parseInt(item.value)-1)*5).padStart(2,'0'),92,y+66,39,edge,84);
    say(label,192,y+66,54,ink,781);
    say(v,192,y+136,46,tone,782,650);
   });
  }else{
  if(o.badge&&item.best){
   rect(86,897,407,73,edge);say('PERSONAL BEST',289,946,39,light?'#fff':'#101219',385,900,'center',true);
  }else say(k==='free'?'MY HIGHLIGHT':k==='contest'?'COMPETITION':'SESSION LOG',87,950,40,edge);
  say(item.label,84,1050,61);
  say(item.value,76,1243,195,ink,926,900,'left',true);
  if(o.showSub)say(item.sub,90,1323,43,tone);
  }
  rect(87,1380,906,3,ink+'70');
  if(stats.length)stats.forEach(([v,n],i)=>{say(n,89+i*309,1461,34,tone,285,650);say(v,86+i*309,1548,73,ink,283,800)});
  if(note)say(note,85,stats.length?1651:1550,49,ink);
  if(o.brand)say('@muscle.paper',88,1747,37,edge,880,700);
  ctx.restore();
 }
 function open(body,dispose,selected,id,day,videoDefault=false,linked=null){
  let k0=names[selected]?selected:desk29.current();
  if(!names[selected]&&!linked){
   const available=k=>results(k,today()).lines.length;
   if(!available(k0))k0=['gym','swim','hyrox','contest'].find(available)||k0;
  }
  const arr=k0==='hyrox'?hyLogs():logs();
  const initial=Number.isInteger(day)?day:arr.find(l=>l.id===id)?.d;
  const field=(i,l,txt,n=26)=>`<label>${l}<input id="${i}" maxlength="${n}" placeholder="${txt}" autocomplete="off"></label>`;
  const toggle=(i,l,on=true)=>`<label><input type="checkbox" id="${i}" ${on?'checked':''}> ${l}</label>`;
  body.innerHTML=`<div id="s31"><h2>ストーリーを作る</h2>
   <div class="stGrid"><select id="ssSport" aria-label="競技">${Object.entries(names).map(([k,t])=>'<option value="'+k+'">'+t+'</option>').join('')}</select><input id="ssDate" aria-label="記録日" type="date" max="${isoOf(today())}"></div>
   <div id="ssRecords"><label for="ssPick" id="ssPickTitle">見せる記録・一覧を選ぶ</label><select id="ssPick" aria-label="大きく見せる記録"></select><div id="ssNone"></div></div>
   <div id="ssFree">${field('ssLabel','見出し','朝のラン、街歩きなど',28)}${field('ssValue','中央の文字','例　5.2 km',18)}</div>
   <div id="ssArt">
   <div class="ssMain"><div class="ssFrame"><canvas width="1080" height="1920" id="ssCanvas" aria-label="保存する画像のプレビュー"></canvas></div>
   <div class="ssOpts"><b>デザイン</b><select id="ssTheme" aria-label="デザイン"><option value="night">ナイト</option><option value="paper">ペーパー</option><option value="clear">透明背景</option></select>
   <label class="btn ssAdd">写真を選ぶ<input type="file" id="ssPhoto" accept="image/jpeg,image/png,image/webp,image/heic"></label><button class="link" id="ssClear" hidden>写真を外す</button>
   ${toggle('ssShowDate','日付',false)}${toggle('ssStats','合計') }${toggle('ssSub','補足') }${toggle('ssBest','自己ベスト') }${toggle('ssBrand','アカウント名',false)}</div></div>
   <div id="ssCrop" hidden><label>拡大<input type="range" id="ssZoom" min="1" max="2" step="0.05" value="1"></label><label>上下位置<input type="range" id="ssPan" min="0" max="1" step="0.01" value=".5"></label></div>
   ${field('ssNote','ひとこと（任意）','例　自己ベスト更新！',32)}
   <small>日付や競技を変えると、選んだ写真・動画・ひとことが消えます。顔・種目名・背景の写り込みに注意。メモ・GPS・元写真の位置情報は自動で加えません。</small>
   <div class="stGrid"><button class="btn main" id="ssSave">PNGを保存</button><button class="btn" id="ssShare">共有を開く</button></div>
   <p id="ssNotice" role="status"></p><details class="rPaper"><summary>Instagramで使うには</summary>保存した画像をInstagramのストーリーズで選択します。透明背景は写真に重ねる用途です。共有先の表示は端末によって異なります。自動投稿しません。<div id="ssHold"></div><button class="btn" id="ssView">長押し保存用に表示</button></details></div>
   <p id="ssRule"></p></div>`;
  const c=$('ssCanvas'),get=s=>$('ss'+s),val=s=>get(s).value,on=s=>get(s).checked;
  let lines=[],stats=[],photo=null,url='',pending=false,dead=false;
  const msg=s=>get('Notice').textContent=s;
  function clearPhoto(){if(url)URL.revokeObjectURL(url);photo=null;url='';pending=false}
  const motion=movie32.mount(body,linked,videoDefault,render);
  dispose(()=>{dead=true;motion.close();clearPhoto();c.width=1;c.height=1});
  function render(){
   if(dead)return;
   const k=linked?'motion':val('Sport'),manual=k==='free',item=manual?{label:val('Label').trim()||'MY DAY',value:val('Value').trim()||'TODAY',sub:''}:lines[+val('Pick')];
   get('Art').hidden=!item;
   if(!item){motion.update(null);return}
   const theme=val('Theme');
   get('Best').parentElement.hidden=!item.best;
   get('Stats').parentElement.hidden=manual||!!linked||k==='contest';get('Sub').parentElement.hidden=manual||!!linked||k==='contest'||!!item.list;
   get('Photo').parentElement.hidden=theme==='clear';
   get('Clear').hidden=!photo;get('Crop').hidden=!photo||theme==='clear';
   get('Hold').replaceChildren();
   get('Share').disabled=get('Save').disabled=get('View').disabled=pending||manual&&!val('Value').trim();
   msg(pending?'写真を準備しています…':manual&&!val('Value').trim()?'中央の文字を入力してください。':'');
   const o={item,k,theme,day:k==='contest'?today():Date.parse(val('Date')+'T00:00:00Z')/86400000,stats:on('Stats')?stats:[],badge:on('Best'),showSub:k==='contest'||on('Sub')&&(!item.best||on('Best')),date:on('ShowDate')?val('Date').replaceAll('-','.'):'',brand:on('Brand'),photo,z:+val('Zoom'),pan:+val('Pan'),note:val('Note')};
   motion.update(o);
   if(!linked&&!c.hidden)paint(c,o);
  }
  function refresh(){
   if(linked){
    get('Sport').parentElement.hidden=get('Records').hidden=get('Free').hidden=get('ShowDate').parentElement.hidden=true;
    get('Rule').textContent='軌跡は指定した1点の推定位置です。動作の良否は判定しません。';
    lines=[{label:linked.label,value:linked.caption||'フォーム確認',sub:'',best:false}];
    get('Pick').innerHTML='<option value="0">動画</option>';render();return;
   }
   const k=val('Sport'),manual=k==='free',d=Date.parse(val('Date')+'T00:00:00Z')/86400000;
   if(k==='contest')get('Date').value=isoOf(today());
   get('Date').hidden=get('ShowDate').parentElement.hidden=k==='contest';
   get('Free').hidden=!manual;get('Records').hidden=manual;
   get('Rule').textContent=k==='contest'?'ホーム目標の大会名・開催日・今日からの日数を使います。体組成や体重は入りません。':manual?'自由入力の内容は実績やベストに加算しません。':'自己ベスト表示は過去の日との比較。'+({gym:'同じ種目・同じ重量の通常セットで回数が伸びた場合。',swim:'泳法・距離・プール長が同じ場合。',hyrox:'同部門・大会か練習の区分が同じフル計時のみ。'})[k]+'初回や同記録には付きません。';
   ({lines,stats}=manual||k!=='contest'&&(!Number.isInteger(d)||d>today())?{lines:[],stats:[]}:results(k,d));
   get('PickTitle').hidden=get('Pick').hidden=k==='contest'||!lines.length;get('Pick').setAttribute('aria-label','大きく見せる記録または一覧');
   get('Pick').innerHTML=lines.map((x,i)=>'<option value="'+i+'">'+(x.best?'★ ':'')+esc(x.label+'　'+x.value+' '+x.sub)+'</option>').join('');
   if(k==='gym'&&videoDefault&&lines[0]?.label==='ワークセット'&&lines[1]&&!lines[1].list)get('Pick').value='1';
   if(k==='contest'){
    get('None').innerHTML=lines.length?'':'<button class="btn" data-tools="stage">大会を選んでホーム目標にする</button>';
    render();return;
   }
   const dates=(k==='hyrox'?hyLogs():logs().filter(l=>l.k===(k==='gym'?'g':'s'))).map(l=>l.d).filter(v=>v<=today()).sort((a,b)=>b-a);
   get('None').innerHTML=lines.length?'':'<p>この日のこの競技で表示できる記録がありません。ほかの日付・競技を選ぶか、自由入力で作れます。</p><div class="stGrid">'+(dates.length?'<button class="btn" id="ssLast">直近 '+stamp(dates[0])+'</button>':'')+'<button class="btn" id="ssManual">自由入力で作る</button></div>';
   if(get('Last'))get('Last').onclick=()=>{get('Date').value=isoOf(dates[0]);changeDay()};
   if(get('Manual'))get('Manual').onclick=()=>{get('Sport').value='free';changeDay()};
   render();
  }
  get('Sport').value=k0;get('Date').value=isoOf(initial??today());
  function changeDay(){motion.reset();clearPhoto();get('Note').value='';get('ShowDate').checked=false;refresh()}
  get('Sport').onchange=get('Date').onchange=changeDay;
  $('s31').oninput=e=>{if(!['ssSport','ssDate','ssPhoto','mmFile','mmPlayer','mmNext'].includes(e.target.id))render()};
  get('Photo').onchange=()=>{
   const f=get('Photo').files[0];if(!f)return;
   get('Photo').value='';if(f.size>25*1024*1024||!/^image\/(png|jpeg|webp|heic)$/i.test(f.type))return msg('25MB以下の写真を選んでください。');
   clearPhoto();pending=true;
   const img=new Image(),u=url=URL.createObjectURL(f);render();
   img.onload=()=>{if(dead||u!==url)return;photo=img;pending=false;get('Zoom').value=1;get('Pan').value=.5;render()};
   img.onerror=()=>{if(dead||u!==url)return;clearPhoto();render();msg('読み込めません。JPEGかPNGで試してください。')};img.src=u;
  };
  get('Clear').onclick=()=>{clearPhoto();render()};
  get('View').onclick=()=>{const img=new Image();img.src=c.toDataURL('image/png');img.alt='長押し保存用';img.style.width='100%';get('Hold').replaceChildren(img)};
  get('Save').onclick=()=>{const a=document.createElement('a');a.download='muscle-paper-story.png';a.href=c.toDataURL('image/png');a.click();msg('保存できない場合は「Instagramで使うには」から長押し保存できます。')};
  get('Share').onclick=async()=>{
   try{
    const bytes=Uint8Array.from(atob(c.toDataURL('image/png').split(',')[1]),c=>c.charCodeAt(0));
    const data={files:[new File([bytes],'muscle-paper-story.png',{type:'image/png'})]};
    if(!navigator.canShare?.(data))return msg('この環境では画像を保存してから共有してください。');
    await navigator.share(data);
   }catch(e){if(!dead&&e.name!=='AbortError')msg('画像を保存してから共有してください。')}
  };
  refresh();
 }
 return {open,results};
})();
