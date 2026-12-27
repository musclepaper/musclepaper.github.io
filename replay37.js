// 保存済みの練習だけをその場で照合する。端末への追加保存なし。
// 比較は2つの日付の共通条件のみ。タイムは表示単位の整数に揃えてから差を出す。
const replay37=(()=>{
 const labels={gym:'筋トレ',swim:'水泳',hyrox:'HYROX'},inks={gym:'#ffdb55',swim:'#70dedf',hyrox:'#ff9d76'};
 const normalize=v=>String(v).normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g,x=>String.fromCharCode(x.charCodeAt(0)+96)).replace(/[x×*✕]/g,'×').replace(/\s+/g,'');
 function contains(hay,w){
  if(!/^\d+(?:\.\d+)?(?:kg)?×\d+(?:回|秒)?$/.test(w))return hay.includes(w);
  const core=w.replace('kg','').replace(/[回秒]$/,'');
  for(let at=hay.indexOf(core);at!==-1;at=hay.indexOf(core,at+1)){
   if(!/[\d.]/.test(hay[at-1]||'')&&!/\d/.test(hay[at+core.length]||''))return true;
  }
  return false;
 }
 function matches(z,ws){
  if(!ws.length)return true;
  const sub=ws.filter(w=>!z.head.includes(w));
  return !sub.length||z.terms.some(t=>sub.every(w=>contains(t,w)));
 }
 const words=q=>q.trim().split(/[\s　]+/).filter(Boolean).map(normalize);
 const stamp=d=>isoOf(d).replaceAll('-','.');
 const clock=t=>{const v=Math.round(t*10);return hyC(Math.floor(v/10))+(v%10?'.'+v%10:'')};
 const number=n=>Number(n).toLocaleString('ja-JP',{maximumFractionDigits:2});
 const present=(m,v)=>m.s==='gym'?number(v)+m.unit:m.s==='swim'?swT(v/100):clock(v/10);
 function diff(m,v){
  if(!v)return '同じ記録';
  const unit=m.s==='gym'?m.unit:'秒';
  const val=m.s==='gym'?number(Math.abs(v)):m.s==='swim'?(Math.abs(v)/100).toFixed(2):(Math.abs(v)/10).toFixed(1);
  return (v<0?'−':'+')+val+unit;
 }
 function index(max){
  const byDate=new Map();
  function session(d,s){
   if(!byDate.has(d))byDate.set(d,{d,sections:new Map(),metrics:new Map()});
   const row=byDate.get(d);
   if(!row.sections.has(s))row.sections.set(s,{s,amount:0,terms:[],tags:new Set(),count:0});
   const part=row.sections.get(s);
   part.count++;
   function push(key,label,unit,v){
    const token=JSON.stringify([s,...key]),prev=row.metrics.get(token);
    if(!prev||(s==='gym'?v>prev.v:v<prev.v))row.metrics.set(token,{s,label,unit,v,token});
   }
   return {part,push};
  }
  for(const l of logs()){
   if(l.d>max)continue;
   if(l.k==='g'){
    const {part,push}=session(l.d,'gym');
    for(const [n,sets] of l.x){
     part.tags.add(n);
     for(const [w,r,t] of sets){
      const unit=unitOf(n);
      const raw=w?number(w)+'kg':'自重・重量なし';
      part.terms.push(n+' '+raw+' | '+w+'×'+r+unit+' '+setText([[w,r,t]],n));
      if(kindOf(t)==='u')continue;
      part.amount++;
      if(kindOf(t)||!r)continue;
      push([n,w],n+'　'+raw,unit,r);
     }
    }
   }else if(l.k==='s'){
    const {part,push}=session(l.d,'swim');
    if(l.dist>0){part.amount+=l.dist;part.terms.push(l.dist+'m')}
    for(const tm of l.tm||[]){
     const label=swName(tm);part.tags.add(label);part.terms.push(label+' '+swT(tm[3]));
     push(tm.slice(0,3),label,'秒',Math.round(tm[3]*100));
    }
    if(l.sf){part.tags.add('SWOLF');part.terms.push(SWST[l.sf[0]]+' '+l.sf[1]+'m 泳ぎの効率 SWOLF')}
   }
  }
  for(const l of hyLogs()){
   if(l.d>max)continue;
   const {part,push}=session(l.d,'hyrox'),full=hyFull(l);
   const kind=(l.k==='r'?'大会':'練習')+' ・ '+hyDvName(l.dv);
   part.amount+=Math.round(l.t*10);
   part.tags.add(full?'フル '+kind:kind);
   part.terms.push(kind+' '+clock(l.t)+' '+(full?'フル 8RUNS':'区間')+' '+l.s.map(x=>hyLab(x,l.m)).join(' '));
   if(full)push([l.dv,l.k],kind+'　フル','秒',Math.round(l.t*10));
  }
  const rows=[...byDate.values()].sort((a,b)=>b.d-a.d);
  for(const row of rows)for(const z of row.sections.values()){
   z.desc=z.s==='gym'?z.amount+'セット':z.s==='swim'?(z.amount?number(z.amount)+' m':z.count+'件'):clock(z.amount/10);
   z.text=[...z.tags].slice(0,2).join('・');
   z.head=normalize([stamp(row.d),isoOf(row.d),dstr(row.d),labels[z.s],z.s==='hyrox'?'ハイロックス':'',z.desc].join(' | '));
   z.terms=z.terms.map(normalize);
  }
  return {rows,byDate};
 }
 function pair(first,last,sport){
  if(!first||!last||first.d>=last.d)return [];
  const out=[];
  for(const [id,m] of last.metrics){
   const a=first.metrics.get(id);
   if(!a||sport&&sport!==m.s)continue;
   const delta=m.v-a.v;
   out.push({...m,d1:first.d,d2:last.d,prev:a.v,delta,old:present(m,a.v),latest:present(m,m.v),change:diff(m,delta)});
  }
  return out;
 }
 const dateName=x=>isoOf(x).slice(0,4)+'年'+dstr(x);
 const entry=(d,caption,s)=>`<button type="button" data-tools="day32" data-d32="${d}" data-prefer37="${s||''}">${caption}</button>`;
 function open(body,state){
  const now=today(),{rows,byDate}=index(now);
  const q=sel=>body.querySelector(sel);
  let {sport='',query='',span=0,picks=state.initial<now?[state.initial]:[],limit=8,tab='list',metric=''}=state;
  picks=picks.filter(d=>byDate.has(d)).slice(-2);
  if(picks.length!==2)tab='list';
  if(!Object.hasOwn(labels,sport))sport='';
  const save=()=>Object.assign(state,{sport,query,span,picks:[...picks],limit,tab,metric});
  const button=(v,t,cls='')=>`<button type="button" class="${cls}" data-r37="${v}">${t}</button>`;
  const hint='日付の横の「比較」を2日分選んでください。';
  body.innerHTML=`<div id="replay37">
   <div class="r37heading"><h2>練習履歴</h2>${button('reset','条件を消す')}</div>
   <div class="r37switch" role="group" aria-label="記録の競技">${['',...Object.keys(labels)].map(s=>button('sport:'+s,labels[s]||'すべて')).join('')}</div>
   <div id="r37find">
    <div class="r37input"><input id="r37q" type="search" aria-label="記録から検索" maxlength="80" placeholder="例　ベンチ 100×3"><select id="r37span" aria-label="記録の対象期間"><option value="0">全期間</option><option value="7">直近7日</option><option value="28">直近28日</option><option value="90">直近90日</option><option value="365">直近365日</option></select></div>
    <div id="r37tags"></div>
   </div>
   <div id="r37plan"></div>
   <div id="r37out"></div>
   <p class="r37help">この端末に保存した今日までの練習を使用します。メモ・自由記入欄は検索対象外です。</p>
  </div>`;
  const input=q('#r37q'),time=q('#r37span'),plan=q('#r37plan'),out=q('#r37out');
  input.value=query;time.value=String(span);
  let tags=[],hits=[];
  function find(){
   const ws=words(query);
   return rows.flatMap(row=>{
    if(span&&row.d<now-span+1)return [];
    const parts=Object.keys(labels).map(k=>row.sections.get(k)).filter(Boolean).filter(x=>(!sport||sport===x.s)&&matches(x,ws));
    return parts.length?[{d:row.d,parts}]:[];
   });
  }
  function paint(){
   if(picks.length!==2)tab='list';
   save();hits=find();
   const compare=tab==='pair';
   q('#r37find').hidden=compare;
   body.querySelectorAll('[data-r37^="sport:"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r37==='sport:'+sport));
   const tray=picks.map(d=>button('toggle:'+d,esc(stamp(d))+'　×','r37pick')).join('');
   plan.innerHTML=compare?`<div class="r37top">${button('list','‹ 一覧に戻る')}${button('clear','選び直す')}</div>`:`<div class="r37top"><strong aria-live="polite">${hits.length} 日分</strong>${picks.length===2?button('compare','選んだ2日を比べる','r37primary'):picks.length?button('clear','選び直す'):hits.length>=2?button('latest','直近の2日を比べる'):''}</div>
    ${picks.length?'<div class="r37tray">'+tray+'</div>'+(picks.length===2?button('clear','2日とも外す','r37clear'):''):''}
    <p class="r37help">${picks.length===1?'比較するもう1日を選択。日付の × で外せます。':picks.length===2?'2日間を選択中です。別の候補は日付の × で入れ替えられます。':hint}</p>`;
   if(compare){renderPair();return}
   const tagsSeen=new Set();
   for(const row of rows){
    for(const p of row.sections.values()){
     if(sport&&sport!==p.s)continue;
     for(const t of p.tags){if(tagsSeen.size<4)tagsSeen.add(t)}
    }
    if(tagsSeen.size>=4)break;
   }
   tags=[...tagsSeen];
   q('#r37tags').innerHTML=tags.map((t,i)=>button('tag:'+i,esc(t))).join('');
   out.innerHTML=hits.slice(0,limit).map(x=>{
    const picked=picks.includes(x.d);
    const details=x.parts.map(p=>`<span class="r37summary"><b style="--ink37:${inks[p.s]}">${labels[p.s]}</b> ${esc(p.desc)}</span>`).join('');
    const cap=`<strong>${dateName(x.d)}　›</strong><div>${details}</div><small>${esc(x.parts.map(p=>p.text).filter(Boolean).join(' ・ '))}</small>`;
    return `<div class="r37row">${entry(x.d,cap,sport||x.parts[0].s)}<button type="button" aria-label="${stamp(x.d)} を比較" data-r37="toggle:${x.d}" aria-pressed="${picked}"${!picked&&picks.length===2?' disabled':''}>${picked?'✓ 選択':'比較'}</button></div>`;
   }).join('')+(hits.length>limit?button('more','さらに表示（残り'+(hits.length-limit)+'日）','r37more'):'')+
    (hits.length?'':`<div class="r37empty">${rows.length?'条件に合う日がありません。種目名、重さ、プールの長さ、競技名などで探せます。'+button('reset','すべての記録を見る'):'練習を保存すると日付ごとにここに並びます。'+entry(now,'今日の記録へ','')}</div>`);
  }
  function renderPair(){
   const [a,b]=[...picks].sort((a,b)=>a-b);
   const rows2=pair(byDate.get(a),byDate.get(b),sport);
   const when=`<div class="r37dates">${entry(a,stamp(a)+' ›',sport)}<span>${b-a}日後</span>${entry(b,stamp(b)+' ›',sport)}</div>`;
   const rule='同じ条件の1日ベストを比較。筋トレは同じ種目・重量の通常セット、水泳は泳法・距離・プール長、HYROXは同部門・同区分のフルのみ。入力した検索語は日付探しに使い、ここでは両日の共通条件を表示します。';
   if(!rows2.length){
    out.innerHTML=when+`<div class="r37empty">2日に共通する条件がありません。${sport?button('sport:','全競技で見る'):button('list','別の日を探す')}</div><small>${rule}</small>`;
    return;
   }
   const ws=words(query);
   // 回数が変わる前後も同重量の条件を優先する。
   const weighted=ws.map(w=>w.replace(/(?:kg)?×\d+(?:回|秒)?$/,'')).filter(Boolean);
   const scores=rows2.map(r=>weighted.filter(w=>normalize(labels[r.s]+r.label).includes(w)).length);
   const best=scores.indexOf(Math.max(...scores));
   let selected=rows2.findIndex(x=>x.token===metric);
   if(selected<0)selected=Math.max(0,best);
   out.innerHTML=when+`<label class="r37label" for="r37metric">共通の条件　${rows2.length} 件</label>
    <select id="r37metric">${rows2.map((m,i)=>`<option value="${i}">${labels[m.s]} ・ ${esc(m.label)}</option>`).join('')}</select>
    <div id="r37detail"></div><details class="r37guide"><summary>集計の条件</summary>${rule}</details>`;
   const picker=q('#r37metric');picker.value=String(selected);
   function show(){
    const m=rows2[+picker.value],index=+picker.value;
    metric=m.token;save();
    const sequence=rows.slice().reverse().filter(r=>r.d>=a&&r.d<=b&&r.metrics.has(m.token)).map(r=>({d:r.d,v:r.metrics.get(m.token).v}));
    const vals=sequence.map(r=>r.v),lo=Math.min(...vals),hi=Math.max(...vals);
    const points=sequence.map(({d,v})=>{
     const x=8+284*(d-a)/(b-a),rise=hi===lo?0.5:((m.s==='gym'?v-lo:hi-v)/(hi-lo));
     return [x,80-66*rise];
    });
    const change=m.s==='gym'?'その日の最多':'その日の最速';
    const news=m.delta===0?'前と同じ':m.s==='gym'?(m.delta>0?'増加':'減少'):m.delta<0?'短縮':'延長';
    const units=m.s==='gym'?'上ほど多い':'上ほど速い';
    q('#r37detail').innerHTML=`<section class="r37panel" style="--ink37:${inks[m.s]}">
      <small>${change}　／　${esc(m.label)}</small>
      <div class="r37values"><b>${esc(m.old)}</b><span>→</span><b>${esc(m.latest)}</b></div>
      <div class="r37sub"><strong>${m.change}</strong><span>${news}</span></div>
      <svg role="img" aria-label="${sequence.length}日分の推移。${units}" viewBox="0 0 300 92"><path d="M8 14H292 M8 47H292 M8 80H292" stroke="#fff3" stroke-dasharray="3 4"/><polyline fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="3" points="${points.map(p=>p.join(',')).join(' ')}"/>${points.map(([x,y],j)=>`<circle cx="${x}" cy="${y}" r="${j===0||j===points.length-1?5:2.5}" fill="currentColor"/>`).join('')}</svg>
      <small>${sequence.length}日分 ・ ${units} ・ 横軸は経過日数</small></section>
      <div class="r37pager"><button type="button" data-step37="-1" ${index?'':'disabled'}>‹ 前の条件</button><span>${index+1} / ${rows2.length}</span><button type="button" data-step37="1" ${index+1<rows2.length?'':'disabled'}>次の条件 ›</button></div>
      <details id="r37photo"><summary>この変化をストーリー画像に</summary><div class="r37preview"></div></details>
      <details class="r37days"><summary>グラフの記録を確認　${sequence.length} 日</summary>${sequence.map(x=>entry(x.d,stamp(x.d)+'　'+esc(present(m,x.v))+' ›',m.s)).join('')}</details>`;
    q('#r37detail').querySelectorAll('[data-step37]').forEach(b=>b.onclick=()=>{picker.selectedIndex=index+Number(b.dataset.step37);show();picker.focus({preventScroll:true})});
    const panel=q('#r37photo');
    panel.ontoggle=()=>{if(panel.open&&!panel.querySelector('canvas'))poster(panel.querySelector('.r37preview'),m,points)};
   }
   picker.onchange=show;show();
  }
  const update=()=>{query=input.value;span=Number(time.value);limit=8;paint()};
  input.oninput=update;time.onchange=update;
  body.onclick=e=>{
   const b=e.target.closest('[data-r37]');if(!b||b.disabled)return;
   const [k,v]=b.dataset.r37.split(':');
   if(k==='reset'){picks=[];tab='list';metric=sport=input.value='';time.value='0';update();return}
   if(k==='tag'){input.value=tags[+v];update();return}
   if(k==='sport'){sport=v;metric='';limit=8}
   if(k==='more')limit+=12;
   if(k==='latest'){picks=hits.slice(0,2).map(x=>x.d);tab='pair';metric=''}
   if(k==='toggle'){
    if(picks.includes(+v))picks=picks.filter(x=>x!==+v);
    else if(picks.length<2)picks=[...picks,+v];
    if(picks.length===2)tab='pair';
    metric='';
   }
   if(k==='compare')tab='pair';
   if(k==='list')tab='list';
   if(k==='clear'){tab='list';picks=[];metric=''}
   paint();
   if(k==='more')q('#r37out .r37row:nth-child('+(limit-11)+') button')?.focus({preventScroll:true});
   if(tab==='pair'||['reset','list','clear'].includes(k))body.closest('dialog').scrollTop=0;
  };
  paint();
 }

 function poster(target,m,points){
  target.innerHTML=`<canvas width="1080" height="1920" aria-label="2日間の比較画像"></canvas>
   <label><input type="checkbox" id="r37date"> 日付も入れる</label>
   <div class="r37pager"><button type="button" id="r37theme">白背景にする</button><button type="button" class="r37primary" id="r37save">PNGを保存</button></div>
   <small>競技・比較条件・数値・日数とグラフが入ります。公開前に種目名の写り込みを確認してください。</small><div role="status"></div>`;
  const q=s=>target.querySelector(s),canvas=q('canvas'),x=canvas.getContext('2d'),status=q('[role=status]');
  let light=false,generation=0;
  function draw(){
   status.replaceChildren();generation++;
   const fg=light?'#112b2a':'#f6f9f2',bg=light?'#f4f3e8':'#0e2226',ac=light?{gym:'#805400',swim:'#04656b',hyrox:'#a53913'}[m.s]:inks[m.s],panel=light?'#dce4de':'#203a3e';
   function text(s,y,size,color=fg,weight=850,l=74,w=930){
    x.fillStyle=color;x.font=weight+' '+size+'px system-ui,sans-serif';x.fillText(s,l,y,w);
   }
   x.fillStyle=bg;x.fillRect(0,0,1080,1920);
   x.save();x.translate(748,-100);x.rotate(.39);
   for(let i=0;i<6;i++){x.fillStyle=i===2?ac:panel;x.fillRect(112+i*72,0,39,310-i*15)}
   x.restore();
   text('MUSCLE PAPER     /     '+({gym:'LIFT',swim:'SWIM',hyrox:'HYROX'})[m.s],183,37,ac,840,78,640);
   text(m.label,353,68,fg,840,74,910);
   text(q('#r37date').checked?stamp(m.d1):'BEFORE',449,39,ac);
   text(m.old,587,134,fg);
   text(q('#r37date').checked?stamp(m.d2):'AFTER',697,39,ac);
   text(m.latest,904,189,fg,920,65);
   x.fillStyle=panel;x.fillRect(74,988,932,461);
   for(let i=0;i<3;i++){x.fillStyle=light?'#12282120':'#ffffff24';x.fillRect(115,1066+153*i,852,2)}
   const line=points.map(([u,v])=>[115+(u-8)*3,1066+(v-14)*306/66]);
   x.lineWidth=10;x.lineJoin='round';x.strokeStyle=ac;x.beginPath();
   line.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));x.stroke();
   line.forEach(([u,v],i)=>{x.fillStyle=ac;x.beginPath();x.arc(u,v,i===0||i===line.length-1?19:10,0,Math.PI*2);x.fill()});
   text(m.change,1607,120,ac);
   text((m.d2-m.d1)+'日間の変化　／　'+(m.s==='gym'?'最多の比較':'最速の比較')+'　・　'+points.length+'日分',1704,40);
   text('musclepaper.github.io',1793,30,ac,700);
  }
  q('#r37date').onchange=draw;
  q('#r37theme').onclick=e=>{light=!light;draw();e.currentTarget.textContent=light?'黒背景にする':'白背景にする'};
  q('#r37save').onclick=()=>{
   const version=generation;
   canvas.toBlob(blob=>{
    if(!target.isConnected||generation!==version)return;
    if(!blob){status.textContent='画像を作れませんでした。';return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='my-progress.png';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),45000);
    status.textContent='保存画面が開かないときは下の画像を長押ししてください。';
    const image=new Image();image.alt='保存用の比較画像';image.src=canvas.toDataURL();status.append(image);
   });
  };
  draw();
 }
 return {open,clock,index};
})();
