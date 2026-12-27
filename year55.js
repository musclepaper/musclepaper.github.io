// 年の足あと。端末にある運動記録だけを読み、同じ日に2競技あっても運動日は1日。
const year55=(()=>{
 const day=(y,m,d=1)=>Date.UTC(y,m,d)/86400000;
 const names={a:'全競技',g:'筋トレ',s:'水泳',h:'HYROX'};
 const clip=(y,m,d)=>Math.min(day(y,m,d),day(y,m+1)-1);
 const good=x=>Number.isFinite(+x)&&+x>0?+x:0;
 const n=x=>(Math.round(x*100)/100).toLocaleString('ja-JP');
 const time=s=>{
  if(!s)return '0秒';
  const h=Math.floor(s/3600),m=Math.floor(s/60)%60,r=Math.round((s%60)*10)/10;
  return (h?h+'時間':'')+(m?m+'分':'')+(r?r+'秒':'');
 };
 function gather(){
  const last=today(),xs=logs().filter(l=>isWork(l)&&l.d<=last).map(l=>({
   d:l.d,k:l.k,t:Math.round(600*good(l.t)),sets:rvSets(l),dist:good(l.dist),weight:good(rvVol(l))
  }));
  for(const l of hyLogs())if(l.d<=last)xs.push({d:l.d,k:'h',t:Math.round(10*l.t),sets:0,dist:0,weight:0});
  return xs.sort((a,b)=>a.d-b.d);
 }
 function sum(rows,start,end,k){
  const days=new Map(),c={count:0,secs:0,sets:0,dist:0,weight:0,g:0,s:0,h:0,timed:0,days,start,end};
  for(const r of rows){
   if(r.d<start||r.d>end||k!=='a'&&r.k!==k)continue;
   const z=days.get(r.d)||{count:0,sports:new Set(),g:0,s:0,h:0,sets:0,dist:0,t:0};
   z.sports.add(r.k);z[r.k]++;z.count++;z.sets+=r.sets;z.dist+=r.dist;z.t+=r.t;days.set(r.d,z);
   c[r.k]++;c.count++;c.secs+=r.t;c.sets+=r.sets;c.dist+=r.dist;c.weight+=r.weight;if(r.t>0)c.timed++;
  }
  c.secs/=10;c.size=days.size;c.mixed=[...days.values()].filter(v=>v.sports.size>1).length;
  return c;
 }
 function compare(rows,y,k,now=today()){
  const [cy,cm]=ymOf(now),date=new Date(now*86400000).getUTCDate();
  const range=(yr,m)=>{
   const through=y===cy?(m<0?cm:m):m<0?11:m;
   const start=day(yr,m<0?0:m),future=y>cy||y===cy&&m>cm;
   const end=future?start-1:y===cy&&through===cm?clip(yr,cm,date):day(yr,through+1)-1;
   return sum(rows,start,end,k);
  };
  const pair=m=>({now:range(y,m),prev:range(y-1,m)});
  return {y,k,...pair(-1),months:Array.from({length:12},(_,i)=>pair(i))};
 }
 const metric=(key,r)=>key==='size'?r.size+'日':key==='secs'?time(r.secs):key==='sets'?n(r.sets)+'組':key==='weight'?n(r.weight)+'kg':key==='dist'?n(r.dist)+'m':n(r[key])+'回';
 function poster(canvas,m,exact,light){
  const c=canvas.getContext('2d'),{y,k,now,months}=m;
  const [bg,fg,sub,quiet,ink,pop]=light?['#fbf2de','#173938','#426660','#e1d9c5','#09796b','#bb4530']:['#081e24','#ffffff','#b5d1cd','#27434a','#5cddc5','#e1fc66'];
  const text=(s,x,y,size,color=fg,w=700,width=908,align='left')=>{
   c.fillStyle=color;c.font=w+' '+size+'px "Arial","Hiragino Sans","Meiryo",sans-serif';c.textAlign=align;c.fillText(s,x,y,width);
  };
  const box=(x,y,w,h,b,r=9)=>{
   c.fillStyle=b;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill();
  };
  c.fillStyle=bg;c.fillRect(0,0,1080,1920);
  c.save();c.strokeStyle=ink;c.lineWidth=3;c.globalAlpha=.16;
  for(let i=0;i<12;i++){c.beginPath();c.ellipse(1010,88,167+i*23,289+i*23,.53,0,Math.PI*2);c.stroke()}
  c.restore();
  text('MUSCLE   /   PAPER',80,175,31,ink,900);
  text(String(y),1010,175,47,fg,900,300,'right');
  text(names[k]+'　年間の足あと',76,283,54);
  text(now.size+'日',66,483,185,pop,900,516);
  text('運動した日',675,403,32,sub);
  text(n(now.count)+'回の記録',675,471,44,fg,800,332);
  text(exact?'1マスが1日分。左から日付順':'1マスが運動1日分。日付は非表示',80,579,29,sub);
  for(let i=0;i<12;i++){
   const y0=639+i*65,r=months[i].now,skip=r.end<r.start;
   text(String(i+1).padStart(2,'0'),82,y0+22,28,skip?quiet:sub);
   const len=day(y,i+1)-day(y,i);
   for(let j=0;j<len;j++){
    const hit=exact?r.days.has(r.start+j):j<r.size;
    if(skip||exact&&r.start+j>r.end)continue;
    box(163+j*24.2,y0,18,24,hit?pop:quiet,5);
   }
   text(skip?'—':r.size+'日',1000,y0+21,29,skip?quiet:fg,700,82,'right');
  }
  box(80,1447,920,2,quiet);
  const keys={a:['g','s','h'],g:['sets','weight','count'],s:['dist','count','secs'],h:['count','secs']}[k];
  const labels={g:'筋トレ',s:'水泳',h:'HYROX',sets:'セット',weight:'総負荷',dist:'水泳距離',count:'記録数',secs:'記録した時間'};
  keys.forEach((id,i)=>{
   const step=920/keys.length,x=80+i*step;
   text(labels[id],x,1520,28,sub);
   text(metric(id,now),x,1586,49,fg,900,step-25);
  });
  text('記録集計  /  '+isoOf(now.end).replaceAll('-','.')+' まで',80,1728,25,sub);
  text('MUSCLEPAPER.GITHUB.IO',1000,1728,23,ink,800,439,'right');
 }
 const button=(id,s,disabled=false)=>`<button type="button" data-y55="${id}" ${disabled?'disabled':''}>${s}</button>`;
 const period=r=>[r.start,r.end].map(d=>isoOf(d).slice(5).replace('-','/')).join('〜');
 function table(p,k){
  const a=p.now,b=p.prev;
  const rows=[['size','運動日'],['count','記録数'],...({a:[['g','筋トレ'],['s','水泳'],['h','HYROX']],g:[['sets','セット'],['weight','総負荷']],s:[['dist','距離']],h:[]})[k],['secs','時間']];
  return `<div class="y55table"><table><thead><tr><th>${period(a)}</th><th>${ymOf(a.start)[0]}年</th><th>前年</th><th>差</th></tr></thead><tbody>
   ${rows.map(([key,label])=>{
    const diff=+(a[key]-b[key]).toFixed(2),both=a.size&&b.size;
    const show=r=>r.size&&(key!=='secs'||r.timed)?metric(key,r):'—';
    const comparable=both&&(key!=='secs'||a.timed===a.count&&b.timed===b.count);
    return `<tr><th scope="row">${label}</th><td>${show(a)}</td><td>${show(b)}</td><td>${comparable?(diff===0?'±0':(diff>0?'＋':'−')+metric(key,{[key]:Math.abs(diff)})):'—'}</td></tr>`;
   }).join('')}</tbody></table></div>
   <small class="sub35">${period(a)===period(b)?'前年も同じ期間です。':'前年は'+period(b)+'です。'}記録のない期間は「—」。時間は入力分だけで、未入力があると差は出しません。</small>`;
 }
 function open(initial=rvY,month=-1){
  let stale=false;
  const pane=localPane35('year55','年間の足あと','',()=>window.removeEventListener('storage',changed));
  if(!pane)return;
  const {el,root,q}=pane;
  const cy=ymOf(today())[0];
  let y=Math.min(cy,initial||cy),k='a',mo=month,rows=gather(),data,exact=false,light=false,page='main',off=0;
  function changed(e){
   if(e.key&&e.key!==LK&&e.key!==HYLK)return;
   stale=true;
   if(q('y55Stale'))q('y55Stale').hidden=false;
  }
  window.addEventListener('storage',changed);
  const years=()=>[...new Set([cy,y,...rows.map(r=>ymOf(r.d)[0])])].sort((a,b)=>b-a);
  const pickers=()=>`<div class="y55bar"><select id="y55Year" aria-label="集計する年">${years().map(a=>`<option value="${a}" ${y===a?'selected':''}>${a}年</option>`).join('')}</select>
    <select id="y55Sport" aria-label="競技で絞る">${Object.entries(names).map(([key,name])=>`<option value="${key}" ${key===k?'selected':''}>${name}</option>`).join('')}</select></div>`;
  function weekdays(r){
   const freq=Array(7).fill(0),possible=Array(7).fill(0);
   for(let i=r.start;i<=r.end;i++){
    const w=(i+4)%7;
    possible[w]++;
    if(r.days.has(i))freq[w]++;
   }
   return [...'日月火水木金土'].map((label,w)=>{
    const ratio=possible[w]?freq[w]*100/possible[w]:0;
    return `<div class="y55wk"><span>${label}</span><div><i style="width:${ratio}%"></i></div><b>${freq[w]} / ${possible[w]}日</b></div>`;
   }).join('')+'<small class="sub35">集計期間中の各曜日について、運動日数と、その曜日の総日数を表示します。</small>';
  }
  function showYear(){
   const {now:a,prev:b,months}=data;
   const ranking=months.map((m,i)=>[i+1,m.now.size]).filter(v=>v[1]>0).sort((x,z)=>z[1]-x[1]);
   const lead=ranking[0]?.[1],tied=ranking.filter(v=>v[1]===lead).map(v=>v[0]+'月');
   const days=k==='a'?'うち複数競技 '+a.mixed+'日':k==='g'?n(a.sets)+'セット':k==='s'?n(a.dist)+'m':time(a.secs);
   return pickers()+`<div class="hero35">
    <small>${period(a)} の運動日　／　${a.count}回の記録</small>
    <div class="y55head"><strong>${a.size}日</strong><em>${days}</em></div>
    <small>${!a.size?'この期間の記録はありません。':!b.size?'前年同時期の記録なし':'前年同時期 '+b.size+'日　'+(a.size===b.size?'±0':(a.size>b.size?'＋':'−')+Math.abs(a.size-b.size))+'日'}　・　${ranking.length}か月に記録</small></div>
   <div class="y55head"><b>月を選んで記録を見る</b><small>単位　日</small></div>
   <div class="y55grid">${months.map(({now:r},i)=>{
    const future=r.start>r.end;
    let tiles='';
    const offset=(r.start+4)%7;
    for(let j=0;j<42;j++){
     const d=r.start+j-offset;
     tiles+='<i class="'+(d<r.start||d>r.end?'off':r.days.has(d)?'hit':'')+'"></i>';
    }
    return button('month'+i,`<span>${i+1}月 <b>${future?'—':r.size+'日'}</b></span><span class="y55tiles" aria-hidden="true">${tiles}</span>`,future);
   }).join('')}</div>
   <small class="sub35">緑は運動日。左から日曜〜土曜です。${lead?'最多は'+tied.join('・')+'の'+lead+'日です。':''}</small>
   <div class="y55actions">${button('image','年間画像を作る',!a.size)}</div>
   <details><summary>前年同時期と比べる</summary>${table(data,k)}</details>
   <details id="y55Week"><summary>何曜日によく運動した？</summary>${weekdays(a)}</details>
   <details><summary>どう数えている？</summary><small>このブラウザの保存済みの運動を集計します。1日に複数の記録があっても日数は1日。未来の日付、水泳のタイムや効率だけの記録、左右別セットの別記録は含みません。ウォームアップをセット・総負荷から除きます。HYROXは1記録を1回とし、チーム計時も含みます。空欄から実際に休んだかは分かりません。</small></details>`;
  }
  function showMonth(){
   const p=data.months[mo],a=p.now;
   return `<div class="y55head">${button('back','‹ 年間へ')}<b>${y}年${mo+1}月 ・ ${names[k]}</b></div>
    <div class="y55bar">${button('prev','‹ 前の月',!mo)}${button('next','次の月 ›',mo===11||data.months[mo+1].now.start>today())}</div>
    ${table(p,k)}
    <h3>運動した日　${a.size}日</h3>
    <div class="y55days">${[...a.days].reverse().map(([d,z])=>{
     const sub=[z.g?'筋トレ '+z.sets+'組':'',z.s?'水泳 '+(z.dist?n(z.dist)+'m':z.s+'回'):'',z.h?'HYROX '+z.h+'回':''].filter(Boolean);
     return `<button type="button" data-tools="day32" data-d32="${d}"><b>${dstr(d)}</b><span>${sub.join('　')}<small class="sub35">${z.count}回の記録${z.t?' ・ '+time(z.t/10):''}</small></span>›</button>`;
    }).join('')||'<small>この月の運動記録はありません。</small>'}</div>
    <small class="sub35">日付を押すと、その日のほかの記録も読めます。</small>`;
  }
  function paint(){
   poster(q('y55Canvas'),data,exact,light);
  }
  function showImage(){
   return `<div class="y55head">${button('back','‹ 年間へ')}<b>${y}年 ・ ${names[k]}</b></div>
    <div class="y55bar">${button('exact',exact?'日付を隠す':'日付順に並べる')}${button('light',light?'深緑にする':'生成りにする')}</div>
    <small class="sub35">${exact?'日ごとの運動パターンを含みます。':'日付を隠し、日数の分だけ左詰めで表示します。'}氏名・メモなし。自動投稿しません。</small>
    <div id="y55Poster"><canvas id="y55Canvas" width="1080" height="1920" aria-label="${y}年に${data.now.size}日運動"></canvas></div>
    <div class="y55actions">${button('save','画像を保存')}</div><small id="y55Msg" role="status">縦長PNG ・ 1080 × 1920</small>`;
  }
  function draw(top=0){
   data=compare(rows,y,k);
   root.innerHTML='<button type="button" id="y55Stale" data-y55="refresh" '+(stale?'':'hidden')+'>記録が変わりました。再集計する</button>'+(page==='main'?showYear():page==='month'?showMonth():showImage());
   if(page==='image')paint();
   el.scrollTop=top;
  }
  root.addEventListener('change',e=>{
   if(e.target.id==='y55Year')y=+e.target.value;
   else if(e.target.id==='y55Sport')k=e.target.value;
   else return;
   draw();q(e.target.id)?.focus({preventScroll:true});
  });
  root.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.tools==='day32'){
    const prev=$('stDialog');
    if(prev?.open){e.stopPropagation();prev.close();requestAnimationFrame(()=>{if(el.open)b.click()});return}
    return;
   }
   const v=b.dataset.y55;if(!v)return;
   if(v==='back'){page='main';draw(off);return}
   if(v.startsWith('month')){off=el.scrollTop;mo=+v.slice(5);page='month'}
   if(v==='next')mo++;
   if(v==='prev')mo--;
   if(v==='image'){page='image';off=el.scrollTop;exact=false}
   if(v==='light')light=!light;
   if(v==='exact')exact=!exact;
   if(v==='refresh'){rows=gather();stale=false;page='main'}
   if(v==='save'){
    if(stale||data.now.end!==Math.min(today(),day(y+1,0)-1)||JSON.stringify(gather())!==JSON.stringify(rows)){
     rows=gather();stale=false;page='main';draw();q('y55Stale').textContent='記録を更新しました。内容を確認してください。';q('y55Stale').hidden=false;return;
    }
    try{
     const a=document.createElement('a');a.download='musclepaper-'+y+'-'+k+'.png';a.href=q('y55Canvas').toDataURL('image/png');a.click();
     q('y55Msg').textContent='画像の保存を開始しました。';
    }catch{q('y55Msg').textContent='保存できませんでした。端末の空き容量をご確認ください。'}
    return;
   }
   draw();
  });
  if(mo>=0&&mo<12&&day(y,mo)<=today())page='month';
  draw();
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('[data-year55]');if(!a)return;
  open(+a.dataset.year55||rvY||ymOf(today())[0]);
 });
 return {open,compare,gather,poster};
})();
