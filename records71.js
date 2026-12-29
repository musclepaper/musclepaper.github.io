// 保存した実測の索引。集計は表示中だけ使用し、記録・下書きには書き込まない。
const records71=(()=>{
 'use strict';
 const sports={gym:'筋トレ',swim:'水泳',hyrox:'HYROX'};
 const en={gym:'STRENGTH',swim:'SWIMMING',hyrox:'HYROX'};
 const inks={gym:'#d5ff61',swim:'#58e0fb',hyrox:'#ffb372'};
 const date=d=>isoOf(d).replaceAll('-','.');
 const md=d=>date(d).slice(5).replace('.','/');
 const pad=n=>String(n).padStart(2,'0');
 // time is an integer number of 1/100s (swim) or 1/10s (HYROX).
 function time(n,sw){
  const q=sw?100:10,s=Math.floor(n/q),m=Math.floor(s/60);
  return (m>=60?Math.floor(m/60)+':'+pad(m%60):m)+':'+pad(s%60)+'.'+(sw?pad(n%q):n%q);
 }
 const value=(n,k,mode)=>k==='gym'?n+(mode?'kg':'回'):time(n,k==='swim');
 const gap=(x,k,mode)=>k==='gym'?+(x.toFixed(3))+(mode?'kg':'回'):(x/(k==='swim'?100:10)).toFixed(k==='swim'?2:1)+'秒';
 const amount=w=>w===0?'0kg':w+'kg';
 function safeLogs(){
  try{
   const data=JSON.parse(localStorage.getItem(LK)||'[]');
   if(!Array.isArray(data))return [];
   const seen=new Set(),dup=new Set();
   for(const x of data){if(seen.has(x?.id))dup.add(x?.id);seen.add(x?.id)}
   return data.filter(x=>x&&/^[a-z0-9]{6,20}$/.test(x.id)&&typeof x.id==='string'&&!dup.has(x.id)&&x.n&&Number.isInteger(x.d)&&x.d>=18000);
  }catch{return []}
 }
 function normal(entry,fn){
  if(!Array.isArray(entry.x))return;
  for(const row of entry.x){
   if(!Array.isArray(row))continue;
   const [name,ss]=row;
   if(typeof name!=='string'||!name.trim()||name.length>60||unitOf(name)!=='回'||!Array.isArray(ss))continue;
   for(const s of ss){
    if(!Array.isArray(s))continue;
    const [w,r,t]=s;
    if((t!=null&&t!==''&&t!==0)||!Number.isFinite(w)||w<0||w>=1000||!Number.isInteger(r)||r<1||r>=1000)continue;
    fn(name,w,r);
   }
  }
 }
 function build(k='gym',period=0,mode=0,sample=false,offset=0){
  const now=today()-offset,after=period?now-period+1:18000;
  const groups=new Map(),inside=d=>d>=after&&d<=now;
  function group(id,title,desc){
   if(!groups.has(id))groups.set(id,{id,title,desc,days:new Set(),buckets:new Map(),last:0,runs:[]});
   return groups.get(id);
  }
  function point(g,key,label,d,x){
   if(!g.buckets.has(key))g.buckets.set(key,{key,label,dates:new Map()});
   const map=g.buckets.get(key).dates,old=map.get(d);
   if(old===undefined||(k==='gym'?x>old:x<old))map.set(d,x);
   g.last=Math.max(g.last,d);g.days.add(d);
  }
  if(k==='hyrox'){
   // hy53 validates station order, solo division, distance and timing type.
   const rows=sample?examples(k,now):window.hy53.pool();
   for(const a of rows){
    if(!inside(a.day)||a.extra!==0||!a.cells.length||!Number.isSafeInteger(a.total)||!a.cells.every(c=>Number.isSafeInteger(c.base)&&c.base>0))continue;
    const g=group(a.route,(a.race?'大会':'練習')+' '+a.m+'m × '+a.n+'本',hyDvName(a.dv)+'・'+(a.sep?'移動を別計時':'移動の別計時なし'));
    if(g.runs.length&&g.runs[0].cells.length!==a.cells.length)continue;
    g.runs.push(a);
    for(const c of a.cells)point(g,c.j,c.name,a.day,c.base);
   }
  }else{
   for(const l of (sample?examples(k,now):safeLogs())){
    if(!inside(l.d))continue;
    if(k==='gym'&&l.k==='g')normal(l,(name,w,r)=>{
     if(mode&&w===0)return;
     point(group(name,name,mode?'回数別 ・ 最も重い重量':'重量別 ・ 最も多い回数'),mode?r:w,mode?r+'回':amount(w),l.d,mode?w:r);
    });
    if(k==='swim'&&l.k==='s')for(const [s,d,p,t] of swTm(l)){
     const g=group(s+'/'+p,SWST[s]+' ・ '+p+'mプール','距離別 ・ 最短タイム');
     point(g,d,d+'m',l.d,Math.round(t*100));
    }
   }
  }
  return [...groups.values()].map(g=>{
   const rows=[...g.buckets.values()].map(b=>{
    const points=[...b.dates].sort((a,b)=>b[0]-a[0]);
    const top=points.reduce((a,r)=>(k==='gym'?r[1]>a[1]:r[1]<a[1])?r:a);
    const latest=points[0],delta=Math.abs(top[1]-latest[1]);
    return {label:b.label,key:b.key,points,top,latest,delta};
   }).sort((a,b)=>k==='gym'&&!mode?b.key-a.key:a.key-b.key);
   const base={id:g.id,title:g.title,desc:g.desc,last:g.last,count:g.days.size,rows};
   if(k!=='hyrox')return base;
   const fastest=g.runs.reduce((a,b)=>b.total<a.total?b:a);
   const composite=rows.reduce((n,r)=>n+r.top[1],0);
   for(const r of rows)r.cut=fastest.cells[r.key].base-r.top[1];
   const byGain=rows.slice().sort((a,b)=>b.cut-a.cut);
   return {...base,fastest,composite,byGain,size:g.runs.length};
  }).sort((a,b)=>b.last-a.last||b.count-a.count||a.title.localeCompare(b.title,'ja'));
 }
 function examples(k,n){
  if(k==='gym')return [0,3,7,12,14].map((a,i)=>({d:n-a,k:'g',x:[
   ['ベンチプレス',[[100,[3,2,4,2,1][i]],[95,[5,6,4,4,3][i]],[90,8-i],[85,9-i],[80,10-i]]],
   ['ラットプルダウン',[[70,6+i],[65,8],[60,10]]]
  ]}));
  if(k==='swim')return [1,5,8,13].map((a,i)=>({d:n-a,k:'s',tm:[['fr',50,25,30.3+i],['fr',100,25,[65.87,65.11,66.23,67.4][i]],['fr',200,25,141.21+i],['br',100,50,84.2+i]]}));
  return [0,4,12].map((d,i)=>{
   const cells=[['ラン 1',1158-i*13],[HYS[0].n,2784+i*42],['ラン 2',1331-i*47],[HYS[1].n,1549+i*43]].map(([name,base],j)=>({name,base,j}));
   return {route:'demo',race:false,dv:'sm0',m:400,n:2,sep:false,cells,day:n-d,extra:0,total:cells.reduce((n,c)=>n+c.base,0)};
  });
 }
 // Weight-specific feedback for a live set. This never changes a weight or a result.
 function inSet(d){
  const w=$('fv0'),el=$('logBox')?.querySelector('.focus .fcard .fpic');
  if(!w||!el||!at||gxPast(d))return;
  const ex=d.x[at[0]],name=ex?.n;
  if(!name||unitOf(name)!=='回'||ex.s[at[1]]?.[3])return;
  const cache=new Map(),day=today();
  for(const l of safeLogs()){
   if(l.k!=='g'||l.d>day)continue;
   normal(l,(term,load,r)=>{
    if(term!==name)return;
    const a=cache.get(load);
    if(!a)cache.set(load,{last:l.d,r,best:r});
    else{
     a.best=Math.max(a.best,r);
     if(l.d>a.last){a.last=l.d;a.r=r}
     else if(l.d===a.last)a.r=Math.max(a.r,r);
    }
   });
  }
  if(!cache.size)return;
  const button=document.createElement('button');
  button.type='button';button.className='bench71';button.dataset.tools='records71';button.dataset.ex71=name;
  el.after(button);
  const sync=()=>{
   const raw=w.value.normalize('NFKC').trim(),load=Number(raw),a=raw&&cache.get(load);
   button.dataset.kg71=a?String(load):'';
   button.textContent=a?amount(load)+'　直近 '+md(a.last)+'  '+a.r+'回　最高 '+a.best+'回　›':'重量ごとの実測ベストを見る　›';
  };
  sync();w.addEventListener('input',sync);w.addEventListener('change',sync);
  w.closest('.stepper')?.addEventListener('click',()=>queueMicrotask(sync));
 }
 function chart(r,k){
  const xs=r.points.slice(0,12).reverse();
  if(xs.length<2)return '';
  const pts=xs.map(a=>a[1]),lo=Math.min(...pts),hi=Math.max(...pts);
  const p=pts.map((x,i)=>[8+i*284/(pts.length-1),hi===lo?30:52-44*(k==='gym'?x-lo:hi-x)/(hi-lo)]);
  const path=p.map(([x,y])=>x.toFixed(1)+','+y.toFixed(1)).join(' ');
  return '<svg viewBox="0 0 300 62" aria-hidden="true" class="rcSpark"><polygon points="8,60 '+path+' 292,60" fill="currentColor" opacity=".08"/><polyline points="'+path+'" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>'+
   p.map(([x,y],j)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(pts[j]===r.top[1]?4.5:3)+'" fill="currentColor"/>').join('')+'</svg>'+
   '<div class="rcDates"><span>'+md(xs[0][0])+'</span><span>直近'+xs.length+'日分 ・ 上ほど好記録</span><span>'+md(xs.at(-1)[0])+'</span></div>';
 }
 function explain(k,mode){
  switch(k){
   case 'gym':return '種目名が同じ、回数で記録した通常セットのみ。アップ・補助・ドロップ・休憩後の追加は対象外です。'+(mode?'ちょうどその回数で記録した最高重量です。0kgは除きます。':'同じ記録重量での最多回数です。0kgも記録通りに表示します。')+' 推定値ではありません。';
   case 'swim':return '同じ泳法・距離・プール長のタイムを集計します。25mプールと50mプールは別々です。100m換算はその距離で泳いだ平均ペースです。';
   default:return '個人の標準設定で、全区間の計測値と合計が一致した記録が対象です。大会か練習か、部門、ランの距離・本数、移動の計り方で分けます。各区間の最短を足した合計は、別々の回を組み合わせた参考値です。達成記録や予測タイムには入りません。';
  }
 }
 const sportsUrl={gym:'#log',swim:'#swimtime',hyrox:'#hytime'};
 const entry={gym:'筋トレを記録',swim:'水泳のタイムを記録',hyrox:'HYROXを計時'};
 function open(body,dispose,view){
  body.innerHTML='<section id="records71" aria-label="マイ記録表"></section>';
  const root=body.firstElementChild;
  const btn=(key,title,on,extra='')=>'<button type="button" data-r71="'+key+'" '+extra+(on==null?'':' aria-pressed="'+on+'"')+'>'+title+'</button>';
  let k=Object.hasOwn(sports,view.sport)?view.sport:'gym',mode=view.mode||0,period=view.period||0,sample=!!view.sample,sort=view.sort||0;
  let groups=[],g,look=view.id,selected=view.row,openKey=view.expand,limit=10,page=0,shown=8,url='',gen=0;
  const block=sel=>root.querySelector(sel);
  const fmt=n=>value(n,k,mode);
  const delta=x=>gap(x,k,mode);
  const range=()=>period?'直近'+period+'日':'全期間';
  const rows=()=>sort&&k==='hyrox'?g.byGain:g.rows;
  const resetImage=()=>{gen++;if(url){URL.revokeObjectURL(url);url=''}};
  dispose(resetImage);
  function load(){
   resetImage();
   groups=build(k,period,mode,sample);
   g=groups.find(a=>a.id===look)||groups[0];
   look=g?.id;
   if(!g||!g.rows.some(r=>r.key===selected)){selected=g?.rows[0].key;openKey=null}
   page=0;shown=8;
   limit=g?Math.max(10,rows().findIndex(r=>r.key===selected)+1):10;
  }
  function remember(){
   Object.assign(view,{sport:k,mode,period,id:look,row:selected,expand:openKey,sort,sample});
  }
  function hero(){
   const r=rows().find(a=>a.key===selected)||rows()[0];
   const ref=sample?'見本 ・ ':'';
   if(k==='hyrox'){
    const diff=g.fastest.total-g.composite;
    const lead=g.byGain[0];
    return '<div class="rcHero"><small>'+ref+g.size+'件 ・ '+esc(g.desc)+'</small><div class="rcPair"><div>実測ベスト<b>'+fmt(g.fastest.total)+'</b></div>'+
     (g.size>1?'<div>区間最速の合計<b>'+fmt(g.composite)+'</b></div>':'')+'</div><span>'+
     (g.size<2?'同じ条件が2件そろうと区間最速の合計が出ます。':'参考値との開き '+delta(diff)+(lead.cut?' ・ 最大は'+esc(lead.label)+'の'+delta(lead.cut):''))+'</span></div>';
   }
   const diff=r.delta===0?(r.points.length>1?'直近もベスト':'計測1日'):'ベストと'+delta(r.delta)+'の差';
   const metric=k==='swim'?'100m換算 '+fmt(Math.round(r.top[1]*100/r.key)):'直近 '+fmt(r.latest[1]);
   return '<div class="rcHero"><small>'+ref+esc(g.title)+' ・ '+r.label+'</small><strong>'+fmt(r.top[1])+'</strong><div class="rcTag">ベスト　'+date(r.top[0])+'</div><span>'+metric+'　'+diff+'</span></div>';
  }
  function list(){
   const items=rows();
   const head=k==='gym'?(mode?'回数':'重量'):k==='swim'?'距離':'区間';
   return '<div class="rcHeader"><b>'+head+'</b><span>実測ベスト</span><span>'+(k==='hyrox'?'最速時との差':'直近の記録')+'</span><i></i></div>'+
    items.slice(0,limit).map((r,i)=>{
     const expanded=openKey===r.key;
     return '<button class="rcRow" type="button" data-r71="open:'+i+'" aria-expanded="'+expanded+'"><b>'+esc(r.label)+'</b>'+
       '<span>'+fmt(r.top[1])+'<small>'+md(r.top[0])+'</small></span><span>'+
       (k==='hyrox'?(r.cut?'−'+delta(r.cut):'同じ')+'<small>全体ベスト比</small>':fmt(r.latest[1])+'<small>'+md(r.latest[0])+'</small>')+
       '</span><i aria-hidden="true">'+(expanded?'−':'+')+'</i></button>'+
       (expanded?timeline(r):'');
    }).join('')+(items.length>limit?btn('more','残り'+(items.length-limit)+'件を表示'):'');
  }
  function timeline(r){
   const info=k==='hyrox'?'最も速かった1回の中のこの区間は '+fmt(r.top[1]+r.cut)+'。'+(r.cut?' 別の回では'+delta(r.cut)+'短縮。':''):
    k==='swim'?'100mあたりの平均ペース '+fmt(Math.round(r.top[1]*100/r.key)):'同じ'+(mode?'回数':'重さ')+'で記録した各日の最高値';
   return '<div class="rcHistory"><p>'+info+'</p>'+chart(r,k)+
    (!sample&&r.points.length>=2?btn('trend','この推移を画像にする'):'')+
    r.points.slice(0,shown).map(([d,x])=>'<div class="rcLine">'+(sample?'<span>'+date(d)+'</span>':'<button data-tools="day32" data-prefer37="'+k+'" data-d32="'+d+'" type="button">'+date(d)+' ›</button>')+
      '<b>'+fmt(x)+'</b><span>'+(r.top[1]===x?'ベスト':delta(Math.abs(x-r.top[1]))+'差')+'</span></div>').join('')+
    (shown<r.points.length?btn('older','さらに前の記録'):'')+'</div>';
  }
  function periods(){
   if(!period||sample)return '';
   const before=build(k,period,mode,false,period).find(x=>x.id===g.id);
   const map=new Map((before?.rows||[]).map(r=>[r.key,r]));
   const matched=g.rows.filter(r=>map.has(r.key));
   if(!matched.length)return '<p class="rcHelp">その前の'+period+'日間に同じ条件の記録がないため、期間比較は表示できません。</p>';
   const first=today()-period+1;
   const span=d=>date(d)+' 〜 '+date(d+period-1);
   const compare=(label,x,y)=>{
    const diff=y-x,better=k==='gym'?diff>0:diff<0;
    return '<div class="rcPeriodLine"><b>'+esc(label)+'</b><span>'+fmt(x)+'</span><span>'+fmt(y)+'</span><b'+(better?' class="up71"':'')+'>'+
     (diff===0?'同じ':(diff>0?'＋':'−')+delta(Math.abs(diff)))+'</b></div>';
   };
   const up=matched.filter(r=>(r.top[1]-map.get(r.key).top[1])*(k==='gym'?1:-1)>0).length;
   return '<details class="rcPeriod"'+(view.compare?' open':'')+'><summary>前の'+period+'日と比較　'+matched.length+'項目中'+up+'項目で向上</summary>'+
    '<p>前期　'+span(first-period)+'<br>直近　'+span(first)+'</p>'+
    '<div class="rcPeriodLine"><b>'+(k==='gym'?(mode?'回数':'重量'):k==='swim'?'距離':'区間')+'</b><span>前期</span><span>直近</span><b>差</b></div>'+
    (k==='hyrox'?compare('全体',before.fastest.total,g.fastest.total):'')+
    matched.map(r=>compare(r.label,map.get(r.key).top[1],r.top[1])).join('')+
    '<p>両方の期間にある同じ条件のベストを比較。'+(k==='gym'?'＋が向上です。':'時間は短いほど速く、−が向上です。')+
    (k==='hyrox'?' 全体のタイムは各期間の実測最速で、項目数には含めません。':'')+'</p></details>';
  }
  function draw(focus){
   resetImage();remember();
   const filter='<div class="rcTabs" role="group" aria-label="競技">'+Object.keys(sports).map(x=>btn(x,sports[x],x===k)).join('')+'</div>';
   const top='<div class="rcTitle"><h2>マイ記録表</h2><select id="r71Period" aria-label="対象期間">'+[0,28,90,365].map(n=>'<option value="'+n+'"'+(n===period?' selected':'')+'>'+(n?'直近'+n+'日':'全期間')+'</option>').join('')+'</select></div>';
   const sampleBar=sample?'<div class="rcSample"><b>架空の見本</b>'+btn('real','自分の記録に戻る')+'</div>':'';
   const modes=k==='gym'?'<div class="rcModes">'+btn('weight','重量別',!mode)+btn('reps','回数別',!!mode)+'</div>':k==='hyrox'&&g?.size>1?'<div class="rcModes">'+btn('order','競技順',!sort)+btn('gain','差が大きい順',!!sort)+'</div>':'';
   let main='';
   if(!g){
    const hint={gym:'重さと回数を入れた通常セット',swim:'泳法・距離・プール長とタイム',hyrox:'個人・標準設定で全区間と合計が一致したタイム'}[k];
    main='<div class="rcEmpty"><h3>集計できる記録がありません</h3><p>'+hint+'を保存すると、一覧にまとまります。</p>'+
     (period?btn('all','全期間を表示'):'')+'<a href="'+sportsUrl[k]+'">'+entry[k]+' ›</a>'+btn('sample','見本を試す')+'</div>';
   }else{
    const sel='<div class="rcPick"><select id="r71Pick" aria-label="種目・条件">'+groups.map((a,i)=>'<option value="'+i+'"'+(a===g?' selected':'')+'>'+esc(a.title)+(k==='hyrox'?' ・ '+esc(a.desc):'')+'（'+a.count+'日）</option>').join('')+'</select></div>';
    main=sel+hero()+periods()+'<p class="rcHelp">'+(k==='hyrox'?'区間の合計は参考値です。':'')+'行を押すと日ごとの記録が開きます。</p>'+
     '<div class="rcList">'+list()+'</div>'+(sample?'':'<div class="rcAction">'+btn('image','縦長の画像を作る')+btn('reset','記録を再読込')+'</div><div id="r71Image" aria-live="polite"></div>');
   }
   root.innerHTML=top+filter+sampleBar+modes+main+'<details><summary>集計の条件と記録の扱い</summary><p>'+explain(k,mode)+'</p><p>端末に保存した実測だけを対象に、1日ごとに最高値を表示します。同記録の日は新しい方の日付を表示。期間を選ぶと、直前の同じ日数とも比較できます。下書きや未来の日は除外します。機種や環境が違うと単純比較できません。</p></details>'+
    (!sample&&g?'<div class="rcRelated"><button type="button" data-tools="best57">更新した日を探す ›</button><button type="button" data-tools="split65">前回と比較 ›</button></div>':'');
   const comp=block('.rcPeriod');
   if(comp)comp.ontoggle=()=>{if(comp.isConnected)view.compare=comp.open};
   if(focus)block(focus)?.focus({preventScroll:true});
  }
  root.onchange=e=>{
   if(e.target.id==='r71Pick'){look=groups[+e.target.value]?.id;selected=undefined}
   else if(e.target.id==='r71Period')period=+e.target.value;else return;
   openKey=null;load();draw('#'+e.target.id);
  };
  root.onclick=e=>{
   const b=e.target.closest('[data-r71]');if(!b)return;
   const [a,idx]=b.dataset.r71.split(':');
   if(['image','prev','next','trend'].includes(a)){
    page=a==='image'||a==='trend'?0:page+(a==='next'?1:-1);preview(a==='trend');return;
   }
   if(a==='hide'){resetImage();const src=block('#r71Image').dataset.from;block('#r71Image').replaceChildren();block('[data-r71='+src+']')?.focus();return}
   if(Object.hasOwn(sports,a)){
    k=a;mode=sort=0;look=selected=undefined;
   }else if(a==='weight'||a==='reps'){mode=+(a==='reps');selected=undefined}
   else if(a==='order'||a==='gain'){sort=+(a==='gain');selected=undefined}
   else if(a==='all')period=0;
   else if(a==='sample'||a==='real'){sample=a==='sample';look=selected=undefined}
   else if(a==='more'||a==='older'||a==='open'){
    let focus='[data-r71="'+b.dataset.r71+'"]';
    if(a==='more'){focus='[data-r71="open:'+limit+'"]';limit=rows().length}
    else if(a==='older'){focus='[data-r71="open:'+rows().findIndex(r=>r.key===openKey)+'"]';shown+=12}
    else{
     selected=rows()[+idx].key;
     openKey=selected===openKey?null:selected;shown=8;
    }
    draw(focus);
    const el=block(focus),dlg=root.closest('dialog'),rect=el?.getBoundingClientRect();
    if(rect&&(rect.top<dlg.getBoundingClientRect().top+48||rect.bottom>dlg.getBoundingClientRect().bottom-96))el.scrollIntoView({block:'center'});
    return;
   }else if(a!=='reset')return;
   openKey=null;load();draw('[data-r71="'+a+'"]');
  };
  load();draw();
  // A snapshot is only built after an explicit press. Use a temporary URL, never post.
  function preview(trend){
   if(sample||!g)return;
   const out=block('#r71Image'),all=rows(),count=trend?1:Math.ceil(all.length/7);
   out.dataset.from=trend?'trend':'image';
   page=Math.max(0,Math.min(count-1,page));
   resetImage();const check=gen;
   const data=all.slice(page*7,page*7+7);
   out.innerHTML='<div class="rcPreview"><canvas width="1080" height="1920" aria-label="画像プレビュー"></canvas><div class="rcFile"></div></div>';
   const c=block('canvas'),file=block('.rcFile');
   const ctx=c.getContext('2d'),ink='#082a2b',deep='#062224',white='#f8fffa',muted='#a9c6bd',ac=inks[k];
   const box=(x,y,w,h,color,r=0)=>{ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()};
   const type=(s,x,y,z,color,max,weight=700,align='left')=>{
    ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='alphabetic';
    s=String(s).replace(/[\r\n\t]/g,' ');
    ctx.font=weight+' '+z+'px Arial,"Yu Gothic",sans-serif';
    if(ctx.measureText(s).width>max){
     z=Math.max(27,Math.floor(z*max/ctx.measureText(s).width));ctx.font=weight+' '+z+'px Arial,"Yu Gothic",sans-serif';
     if(ctx.measureText(s).width>max){
      let a=Array.from(s);while(a.length&&ctx.measureText(a.join('')+'…').width>max)a.pop();s=a.join('')+'…';
     }
    }
    ctx.fillText(s,x,y,max);
   };
   box(0,0,1080,1920,deep);
   box(0,0,1080,632,ink);
   ctx.save();ctx.beginPath();ctx.rect(0,0,1080,632);ctx.clip();
   ctx.strokeStyle=ac;ctx.globalAlpha=.19;ctx.lineWidth=3;
   for(let i=0;i<14;i++){
    ctx.beginPath();
    if(k==='gym'){ctx.moveTo(560+i*50,712);ctx.lineTo(1010+i*50,-10)}
    else if(k==='swim'){const y=100+i*40;ctx.moveTo(522,y);ctx.bezierCurveTo(720,y-184,870,y+131,1180,y-130)}
    else ctx.ellipse(1080,180,144+i*27,158+i*35,-.32,0,2*Math.PI);
    ctx.stroke();
   }
   ctx.restore();
   type(trend?'MY PROGRESS':'MY RECORDS',66,128,39,ac,580,850);
   type(en[k],1014,128,36,white,370,760,'right');
   box(66,166,948,2,'#547370');
   type(g.title,66,267,73,white,948,820);
   type(range()+'   /   '+g.desc,66,336,33,muted,942,600);
   const item=all.find(r=>r.key===selected)||all[0];
   if(trend){
    const a=item.points.slice(0,12).map(p=>p[1]).reverse();
    const low=Math.min(...a),high=Math.max(...a);
    const peak=k==='gym'?high:low;
    const change=a[a.length-1]-a[0],up=k==='gym'?change>0:change<0;
    type(item.label+'   /   直近'+a.length+'日分のベスト',66,437,40,ac,938);
    type(fmt(peak),62,564,116,ac,930,840);
    type('最初',68,748,36,muted,370);
    type('直近',1012,748,36,muted,370,700,'right');
    type(fmt(a[0]),68,842,72,white,385);
    type(fmt(a.at(-1)),1012,842,72,white,385,700,'right');
    type('→',540,825,48,muted,100,600,'center');
    const points=a.map((v,i)=>[98+(884*i)/(a.length-1),low===high?1130:1300-(k==='gym'?v-low:high-v)*340/(high-low)]);
    for(let i=0;i<=4;i++)box(70,960+85*i,940,2,'#275051');
    ctx.save();ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);
    ctx.lineJoin='round';ctx.strokeStyle=ac;ctx.lineWidth=9;ctx.stroke();
    ctx.lineTo(982,1340);ctx.lineTo(98,1340);ctx.closePath();
    const grad=ctx.createLinearGradient(0,930,0,1340);grad.addColorStop(0,ac+'4d');grad.addColorStop(1,ac+'00');ctx.fillStyle=grad;ctx.fill();
    points.forEach(([x,y],i)=>{
     const best=a[i]===peak;
     ctx.beginPath();ctx.arc(x,y,best?18:12,0,Math.PI*2);ctx.fillStyle=best?ac:ink;ctx.fill();ctx.lineWidth=6;ctx.strokeStyle=best?white:ac;ctx.stroke();
    });
    ctx.restore();
    type('最初からの変化',70,1480,37,muted,364);
    type(change===0?'同じ記録':(change>0?'＋':'−')+delta(Math.abs(change)),1012,1490,66,up?ac:white,545,800,'right');
    type('記録した日ごとのベスト  /  右ほど新しく、上ほど好記録',70,1600,30,muted,922,520);
   }else{
    type(k==='hyrox'?'実測ベスト':item.label+'  ベスト',66,437,40,ac,938);
    type(k==='hyrox'?fmt(g.fastest.total):fmt(item.top[1]),62,564,116,ac,930,840);
    const x=k==='gym'?(mode?'回数':'重量'):k==='swim'?'距離':'区間';
    type(x,72,729,33,muted,310);type('実測ベスト',647,729,33,muted,295,700,'right');
    type(k==='hyrox'?'全体ベスト比':'直近',1008,729,33,muted,295,700,'right');
    data.forEach((r,j)=>{
     const y=756+j*114;
     box(65,y,950,2,'#365754');
     type(r.label,72,y+74,46,white,338);
     type(fmt(r.top[1]),647,y+74,49,ac,254,800,'right');
     type(k==='hyrox'?(r.cut?'−'+delta(r.cut):'同じ'):fmt(r.latest[1]),1008,y+74,44,white,316,700,'right');
    });
    const foot=k==='hyrox'?'各区間の最速を、全体ベスト時の同区間と比較':k==='swim'?'同じ泳法・距離・プール長で集計':'通常セットのみ ・ 推定重量は含みません';
    type(foot,70,1600,30,muted,922,520);
   }
   box(66,1660,948,2,'#547370');
   type('マッスル論文データベース',70,1744,35,white,715,720);
   type(trend?'TREND':(page+1)+'  /  '+count,1008,1744,36,ac,218,700,'right');
   file.innerHTML=(count>1?'<div class="rcPager">'+btn('prev','‹ 前',null,page?'':'disabled')+'<b>'+(page+1)+' / '+count+'</b>'+btn('next','次 ›',null,page+1===count?'disabled':'')+'</div>':'')+
     '<small>種目名と実測値を確認してから保存してください。日付・個人メモ・写真は含みません。</small><div class="rcAction">'+btn('hide','閉じる')+'<span role="status">作成中…</span></div>';
   function done(blob){
    if(check!==gen||!file.isConnected)return;
    const stat=file.querySelector('[role=status]');
    if(!blob){stat.textContent='作成できませんでした';return}
    url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download=(trend?'my-progress-':'my-records-')+k+'-'+(page+1)+'.png';a.textContent='画像を保存';
    stat.replaceWith(a);
   }
   try{c.toBlob(done,'image/png')}catch{done(null)}
   out.scrollIntoView({block:'center'});
  }
 }
 return {open,inSet,build};
})();
