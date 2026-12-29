// 4週間の記録をこの端末で集計する。
const deck36=(()=>{
 const layouts={normal:['すっきり','近道とストーリーはすぐ使えます。今週の予定と分析はタップして開きます。'],focus:['練習に集中','練習を大きく表示。近道とストーリーも1行にまとめます。'],wide:['詳しく見る','今週の曜日、目標、前回との比較や研究も最初から表示します。']};
 const safe=v=>Object.hasOwn(layouts,v)?v:'normal';
 const layout=()=>safe(load('mp-personal-30',null)?.layout);
 const editor=p=>`<div class="pref36"><label for="d36layout">表示する情報量</label><select id="d36layout">${Object.entries(layouts).map(([k,[v]])=>`<option value="${k}"${safe(p.layout)===k?' selected':''}>${v}</option>`).join('')}</select><small aria-live="polite"></small></div>`;
 const bindEditor=()=>{
  const select=$('d36layout');
  select.onchange=()=>select.nextElementSibling.textContent=layouts[safe(select.value)][1];
  select.onchange();
 };
 const folds=new Map();
 function fold(id,l,n,target,k){
  const key=[today(),k,l,id,matchMedia('(min-width:760px)').matches].join('/'),week=id==='week';
  const label=week?`今週の練習 <b>${n}<span> / ${target}日</span></b><i aria-hidden="true"><em style="width:${Math.min(100,n*100/target)}%"></em></i>`:l==='wide'?'比較と関連する研究':'練習室・比較・関連する研究';
  return `<details class="fold36" data-fold36="${key}" ${(folds.get(key)??(l==='wide'||l==='normal'&&week&&matchMedia('(min-width:760px)').matches))?'open':''}><summary>${label}</summary>`;
 }
 document.addEventListener('toggle',e=>{
  const key=e.target.dataset?.fold36;
  if(key&&e.target.isConnected)folds.set(key,e.target.open);
 },true);


 const names=['筋トレ','水泳','HYROX'],hue=['#ffd650','#79e0eb','#ff9f7e'];
 const wk=d=>'日月火水木金土'[new Date(d*864e5).getUTCDay()];
 const short=d=>isoOf(d).slice(5).replace('-','/');
 const full=d=>isoOf(d).replaceAll('-','.');
 const delta=v=>v===0?'±0':v>0?'+'+v:'−'+Math.abs(v);
 const options=[-1,0,1,2],all=i=>i<0?'全競技':names[i];
 function summary(read,end,k,source,races){
  const weeks=Array.from({length:4},(_,i)=>read(end-7*(3-i),source,races));
  const days=weeks.flatMap(w=>w.days.map(x=>({...x,seen:x.seen.map((v,i)=>v&&(k===-1||k===i))})));
  const hits=days.filter(x=>x.seen.some(Boolean)),n=hits.length;
  const byDay=Array.from({length:7},(_,i)=>hits.filter(x=>wk(x.d)==='日月火水木金土'[i]).length);
  const peak=n?Array.from('日月火水木金土').filter((_,i)=>byDay[i]===Math.max(...byDay)).join('・'):'';
  const values=names.map((_,i)=>hits.reduce((a,x)=>a+(x.seen[i]?x.v[i]:0),0));
  const counts=names.map((_,i)=>hits.filter(x=>x.seen[i]).length);
  return {days,n,values,counts,peak,start:end-27,end,weeks:weeks.map(w=>k===-1?w.n:w.counts[k]),k};
 }
 function calendar(dialog,read,amt){
  const {body,d,find}=dialog('4週間の記録');
  let end=today(),k=-1,pick=0,art=false,dates=false,quantity=true,say='',theme=false;
  const min=18023+27,now=today(),btn=(id,t)=>`<button type="button" data-map36="${id}">${t}</button>`;
  function render(){
   const source=logs(),races=hyLogs(),make=x=>summary(read,x,k,source,races),w=make(end),prior=make(end-28);
   const borders=w.days.map(x=>x.d);
   const amount=i=>w.values[i]?amt(i,w.values[i]):'—';
   const volume=i=>{
    const change=w.values[i]-prior.values[i];
    return !w.values[i]||!prior.values[i]?'比較なし':change===0?'前期と同じ':(change>0?'+':'−')+amt(i,Math.abs(change));
   };
   const heading=i=>`<button type="button" data-filter36="${i}" aria-pressed="${k===i}">${all(i)}</button>`;
   const allowed=names.map((_,i)=>i).filter(i=>k<0||i===k);
   const last=[...w.days].reverse().find(x=>x.seen.some(Boolean));
   if(!borders.includes(pick))pick=last?.d||end;
   const status=w.n?(w.peak.length===13?'どの曜日も同じ日数です。':`記録が多い曜日　${w.peak}${w.peak.length===1?'曜':''}`):'この期間の記録はありません。';
   const dayInfo=x=>allowed.filter(i=>x.seen[i]).map(i=>names[i]+' '+amt(i,x.v[i])).join('・')||'記録なし';
   const cells=w.days.map(x=>`<button type="button" data-day36="${x.d}" aria-label="${short(x.d)} ${dayInfo(x)}" class="${x.seen.some(Boolean)?'hit36':''}" ${x.d===now?'aria-current="date"':''}><b>${new Date(x.d*864e5).getUTCDate()===1?short(x.d):+isoOf(x.d).slice(-2)}</b><span>${x.seen.map((v,i)=>v?`<i style="background:${hue[i]}"></i>`:'').join('')}</span></button>`).join('');
   body.innerHTML=`<div class="range35">${btn('prev','‹')}<label>${full(w.start)} — ${full(w.end)}<input type="date" min="${isoOf(min)}" max="${isoOf(now)}" value="${isoOf(end)}" aria-label="28日間の最終日"></label>${btn('next','›')}</div>
    <div class="select36" role="group" aria-label="カレンダーの競技">${options.map(heading).join('')}</div>
    <section class="sum36"><div><b>${w.n}<small> / 28 日</small></b>${btn('now','今日まで')}</div><div>前の28日間と比べて　<strong>${delta(w.n-prior.n)} 日</strong></div>
    <div class="tot36">${allowed.map(i=>`<div><small><i style="background:${hue[i]}"></i>${names[i]} ${w.counts[i]}日</small><b>${amount(i)}</b></div>`).join('')}</div></section>
    <div class="matrix36">${w.days.slice(0,7).map(x=>`<small>${wk(x.d)}</small>`).join('')}${cells}</div>
    <div id="selection36" aria-live="polite"></div>
    <details class="trend36"><summary>7日ごとの変化と練習量</summary>
     <p>${status}</p>
     ${w.weeks.map((n,i)=>`<div class="spark36"><small>${short(w.start+i*7)} 〜</small><progress value="${n}" max="7"></progress><b>${n}日</b></div>`).join('')}
     <table><caption>前の28日間と比較</caption><thead><tr><th>競技</th><th>前期</th><th>今回</th><th>差</th></tr></thead><tbody>${allowed.map(i=>`<tr><th>${names[i]}</th><td>${amt(i,prior.values[i])}</td><td>${amount(i)}</td><td>${volume(i)}</td></tr>`).join('')}</tbody></table>
     <small>前期　${full(prior.start)} 〜 ${full(prior.end)}<br>同じ日の記録はまとめて1日。アップを除くセット数、泳いだ距離、HYROXの合計時間を表示します。水泳のタイムだけの入力と、コースの手順は対象外。量がない場合は「—」で、差も計算しません。</small>
    </details>
    <details id="art36" ${art?'open':''}><summary>28日間のストーリーを作る</summary>
      <canvas width="1080" height="1920" aria-label="28日間の記録の画像プレビュー"></canvas>
      <div class="two35"><label><input type="checkbox" id="dates36" ${dates?'checked':''}>日付を表示</label><label><input type="checkbox" id="quantity36" ${quantity?'checked':''}>練習量を表示</label></div>
      <input type="text" maxlength="28" aria-label="画像への一言" value="${esc(say)}" placeholder="画像に入れる一言（任意）">
      <div class="two35">${btn('color',theme?'夜の配色':'昼の配色')}${btn('save','画像を保存')}</div>
      <small>選んだ競技の集計・記録日の並びと一言だけが入ります。日付を隠すと、初日からの通し番号を表示します。自動投稿はしません。</small><p role="status"></p>
    </details>
    <div class="two35 foot35"><button type="button" data-club35="progress">7日間の記録</button><button type="button" data-club35="course">今日のコース</button></div>`;
   const get=id=>find('[data-map36="'+id+'"]');
   get('prev').disabled=end-28<min;get('next').disabled=end>=now;
   get('prev').setAttribute('aria-label','前の28日間');get('next').setAttribute('aria-label','次の28日間');
   function select(){
    const x=w.days[pick-w.start];
    body.querySelectorAll('[data-day36]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.day36===pick)));
    find('#selection36').innerHTML=`<button type="button" data-tools="day32" data-d32="${pick}" data-prefer37="${['gym','swim','hyrox'][k]||''}"><span><small>${short(pick)}（${wk(pick)}）</small>${dayInfo(x)}</span><b>履歴 ›</b></button>`;
   }
   select();
   const target=find('#art36'),canvas=find('canvas');
   let generation=0;
   const draw=()=>{
    generation++;
    find('[role=status]').replaceChildren();
    makePoster(canvas,w,say,dates,quantity,theme,amt);
   };
   target.ontoggle=()=>{art=target.open;if(art)draw()};
   if(art)draw();
   find('input[type=date]').onchange=e=>{
    const stamp=dayOf(e.target.value);
    if(Number.isInteger(stamp)&&stamp>=min&&stamp<=now){end=stamp;pick=0;say='';render()}else e.target.value=isoOf(end);
   };
   find('#dates36').onchange=e=>{dates=e.target.checked;draw()};
   find('#quantity36').onchange=e=>{quantity=e.target.checked;draw()};
   find('input[type=text]').oninput=e=>{say=e.target.value;draw()};
   body.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    const {map36:a,filter36,day36}=b.dataset;
    if(day36){pick=Number(day36);select();return}
    if(filter36!=null){k=Number(filter36);pick=0;render();find('[data-filter36="'+k+'"]').focus({preventScroll:true});return}
    if(['prev','next','now'].includes(a)){end=a==='now'?now:Math.min(now,end+(a==='prev'?-28:28));pick=0;say='';render();return}
    if(a==='color'){theme=!theme;draw();b.textContent=theme?'夜の配色':'昼の配色'}
    if(a==='save'){
     draw();const version=generation;b.disabled=true;
     canvas.toBlob(blob=>{
      if(!d.open||!b.isConnected)return;
      b.disabled=false;
      if(version!==generation)return;
      const out=find('[role=status]');
      if(!blob){out.textContent='画像を作れませんでした。';return}
      const a=document.createElement('a');a.download='my-28-days.png';a.href=URL.createObjectURL(blob);
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),45000);
      out.textContent='保存できないときは下の画像を長押ししてください。';
      const p=new Image();p.alt='保存用の画像';p.src=canvas.toDataURL();out.append(p);
     });
    }
   };
  }
  render();
 }

 function makePoster(canvas,w,tag,dates,quantity,light,amt){
  const ctx=canvas.getContext('2d'),ink=light?'#192d29':'#f6f7ed',bg=light?'#f6f7ed':'#101f21',panel=light?'#e3e9e2':'#203335',pop=light?'#15614d':'#cefa59',dim=light?'#40584a':'#bfd1cd';
  const colors=light?['#ab5f00','#0877a1','#ae4625']:hue;
  function box(x,y,a,b,c,r=0){
   ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,a,b,r);else ctx.rect(x,y,a,b);
   ctx.fillStyle=c;ctx.fill();
  }
  function text(s,x,y,size,color=ink,weight=780,align='left',max=920){
   ctx.font=weight+' '+size+'px system-ui,sans-serif';ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(s,x,y,max);
  }
  box(0,0,1080,1920,bg);
  ctx.save();ctx.translate(770,-44);ctx.rotate(.43);
  for(let i=0;i<5;i++)box(80+i*92,-250,52,708-i*9,i===4?pop:panel,25);
  ctx.restore();
  text('MUSCLE PAPER      /      04 WEEKS',73,174,33,pop,850);
  text(all(w.k)+'の記録',70,285,68);
  if(dates)text(full(w.start)+'   —   '+full(w.end),73,351,37,dim);
  const glyph=String(w.n);
  text(glyph,57,696,385,pop,950);
  text('/ 28',glyph.length===1?332:580,685,113,ink,870);
  text('練習した日',1005,681,41,dim,720,'right',165);
  for(let i=0;i<28;i++){
   const day=w.days[i],x=73+i%7*135,y=786+Math.floor(i/7)*134;
   const used=day.seen.map((on,j)=>on?colors[j]:null).filter(Boolean);
   box(x,y,120,118,panel,22);
   text(dates?short(day.d):String(i+1).padStart(2,'0'),x+60,y+53,dates?30:36,used.length?ink:dim,700,'center',108);
   used.forEach((c,j)=>box(x+16+j*(93/used.length),y+75,93/used.length-5,19,c,9));
  }
  const list=options.slice(1).filter(i=>w.k===-1||w.k===i);
  list.forEach((i,j)=>{
   const y=1404+j*82;
   box(78,y-35,24,33,colors[i],7);
   text(names[i],132,y,44);text(w.counts[i]+' 日',quantity?411:1005,y,41,dim,750,quantity?'left':'right');
   if(quantity)text(amt(i,w.values[i]),1005,y,45,ink,830,'right',416);
  });
  if(w.k!==-1)w.weeks.forEach((n,i)=>{
   box(77+i*236,1540-n*11,212,12+n*11,n?colors[w.k]:panel,6);
   text((i+1)+'週目   '+n+'日',78+i*236,1600,31,dim);
  });
  text(tag||'私のペースで、一歩ずつ。',72,1711,51,ink,800);
  text('musclepaper.github.io',76,1787,32,pop,730);
 }
 return {layout,editor,bindEditor,fold,calendar};
})();
