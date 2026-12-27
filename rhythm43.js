// 食事、起床日の睡眠、飲水、練習の記録を読み取り専用で重ねる。
const rhythm43=(()=>{
 const sports={gym:'筋トレ',swim:'水泳',hyrox:'HYROX'};
 const labels={k:'エネルギー',p:'たんぱく質',f:'脂質',c:'炭水化物',sleep:'推定睡眠',water:'飲水',work:'練習時間',load:'時間 × きつさ'};
 const units={k:'kcal',p:'g',f:'g',c:'g',sleep:'分',water:'ml',work:'分',load:''};
 const nutrient=['k','p','f','c'];
 const metrics=Object.keys(labels);
 const short={k:'kcal',p:'P g',f:'F g',c:'C g',sleep:'睡眠',water:'飲水 ml',work:'練習 分',load:'負荷'};
 const week='日月火水木金土',dw=d=>new Date(d*86400000).getUTCDay();
 const date=d=>isoOf(d).slice(5).replace('-','/')+' '+week[dw(d)];
 const fmt=(v,k,compact=false)=>{
  if(!Number.isFinite(v))return '—';
  if(k==='sleep'){const m=Math.round(v);return compact?Math.floor(m/60)+':'+String(m%60).padStart(2,'0'):Math.floor(m/60)+'時間'+(m%60?m%60+'分':'')}
  const n='pfc'.includes(k)?r1(v):Math.round(v);
  return n+(compact?'':units[k]);
 };
 const mean=(xs,k)=>xs.length?xs.reduce((total,x)=>total+x[k],0)/xs.length:null;
 const delta=(first,last,k)=>{
  if(first==null||last==null)return '—';
  // 表示単位に届かない差と同値を区別し、増減を対称に丸める。
  const f='pfc'.includes(k)?10:1,diff=last-first,abs=Math.abs(diff);
  if(abs<1e-9)return '±0';
  const n=Math.round(abs*f+1e-9)/f;
  return n?(diff>0?'+':'−')+n+units[k]:(1/f)+units[k]+'未満の'+(diff>0?'増加':'減少');
 };
 const span=(end,n)=>date(end-n+1)+' 〜 '+date(end);
 function model(end){
  const notes=personal30.diaries(),data=new Map();
  for(let d=end;d>end-28;d--){
   const v=notes[d]||{},z=personal30.night40(v);
   data.set(d,{d,food:[],sports:new Set(),off:v.rest40===true,sleep:z.sleep,span:z.span,awake:z.awake,water:null,work:null,load:null});
  }
  for(const x of foods())data.get(x[1])?.food.push(x);
  for(const [d,ml] of gxWater())if(data.has(d)&&Number.isFinite(ml)&&ml>=0)data.get(d).water=ml;
  for(const x of logs())if(isWork(x))data.get(x.d)?.sports.add(x.k==='g'?'gym':'swim');
  for(const x of hyLogs())data.get(x.d)?.sports.add('hyrox');
  for(const x of personal30.efforts()){
   const r=data.get(x.d);if(!r)continue;
   r.sports.add(x.k);r.work=(r.work||0)+x.t;r.load=(r.load||0)+x.t*x.r;
  }
  for(const r of data.values()){
   const sum=r.food.length?sumOf(r.food):[null,null,null,null];
   nutrient.forEach((k,i)=>r[k]=sum[i]);
   r.type=r.sports.size?(r.off?'conflict':'practice'):r.off?'off':'none';
  }
  return [...data.values()];
 }
 const button=(k,t,id='',cls='',on,disabled=false)=>`<button type="button" data-w43="${k}" data-id="${esc(id)}" class="${cls}" ${on==null?'':'aria-pressed="'+on+'"'} ${disabled?'disabled':''}>${esc(t)}</button>`;
 const options=(obj,value)=>Object.entries(obj).map(([k,l])=>`<option value="${k}"${k===value?' selected':''}>${l}</option>`).join('');
 const select=(key,label,choices,value)=>`<select aria-label="${label}" data-opt43="${key}">${options(choices,value)}</select>`;
 const grouped=items=>'<div class="w43wrap">'+items+'</div>';
 const type=r=>r.type==='conflict'?'要確認':r.type==='none'?'未記録':r.type==='off'?'休養':[...r.sports].map(k=>sports[k]).join('・');
 const order={week:'7日間',vs:'比較',four:'曜日別'};
 const init=d=>({end:d,tab:'week',selected:null,field:'k',sport:'all',filter:'all',mode:'pair',matched:false,weekday:dw(d),skip:new Set()});
 let s;
 function start(d){
  const t=today();
  s=init(Number.isInteger(d)&&d>=18000&&d<=t?d:t);
 }
 function open(body){
  if(!s)start();
  const now=today(),min=18000;
  let rows;
  const eligible=r=>!s.skip.has(r.d);
  const hasSport=r=>s.sport==='all'||r.sports.has(s.sport);
  const counts=(list,k)=>list.filter(r=>r[k]!==null).length;
  const averages=(xs,k)=>{
   const take=xs.filter(r=>r[k]!==null);
   return `<span><small>${labels[k]} ・ ${take.length}日</small><b>${fmt(mean(take,k),k)}</b></span>`;
  };
  function paint(keep=false){
   const dialog=body.closest('dialog'),pos=dialog.scrollTop;
   s.end=Math.max(min,Math.min(now,s.end));rows=model(s.end);
   const selected=rows.find(r=>r.d===s.selected);
   body.innerHTML=`<div id="rhythm43">
   <div class="w43title"><h2>生活の週間表</h2>${s.end===now?'':button('today','今日まで','','plain')}</div>
   ${selected?detail(selected):`<div class="w43dates">${button('prev','‹ 前週','','',null,s.end<=min)}
    <input type="date" aria-label="最終日" id="w43end" value="${isoOf(s.end)}" max="${isoOf(now)}" min="${isoOf(min)}">
    ${button('next','翌週 ›','','',null,s.end>=now)}</div>
   <div class="w43tabs">${Object.entries(order).map(([k,t])=>button('tab',t+(k==='four'&&!mpUnlocked()?'・会員':''),k,'',k===s.tab)).join('')}</div>
   ${s.skip.size?grouped('<small>平均から除外中　'+s.skip.size+'日</small>'+button('reset','除外解除','','plain')):''}
   ${s.tab==='week'?weekly():s.tab==='vs'?compare():four()}`}
   <details class="w43help"><summary>数字の見方・記録の扱い</summary>
    <p>— は記録なし。食事と飲水は入力分の合計です。入力途中の日も含み、記録のない日は平均に含めません。食事のPはたんぱく質、Fは脂質、Cは炭水化物です。</p>
    <p>睡眠は起床日の記録です。就床から起床までの時間から、起きていた分を引きます。昼寝は含めません。起きていた分が空欄なら推定しません。</p>
    <p>練習日は筋トレ・水泳・HYROXと「練習のきつさ」の記録から判定。時間と負荷は「練習のきつさ」に入力した分だけを使い、負荷は分数ときつさの積を合計します。休養日は自分で休養にチェックした日です。</p>
    <p>同じ日の食事と睡眠は時間の前後が異なります。差は記録上の傾向です。原因や必要量は判定できません。差は丸める前の平均で計算します。</p>
    <p>集計からの除外は今回の画面内で有効です。元の記録は変わりません。</p>
   </details></div>`;
   dialog.scrollTop=keep?pos:0;
  }
  const dayRow=r=>`<button type="button" data-w43="day" data-id="${r.d}" class="w43day">
  <span>${date(r.d)}<small class="${r.type}">${s.skip.has(r.d)?'除外中':type(r)}</small></span>
  <b>${fmt(r[s.field],s.field,true)}</b><b>${fmt(r.sleep,'sleep',true)}</b><b>${fmt(r.water,'water',true)}</b></button>`;
  function weekly(){
   const xs=rows.slice(0,7),ys=xs.filter(r=>s.filter==='all'||r.type===s.filter||
      s.filter==='gaps'&&(r.sleep===null||r.k===null||r.water===null));
   const primary=['k','p','f','c','work','load'].includes(s.field)?s.field:'k';
   s.field=primary;
   const opts=Object.fromEntries(metrics.filter(k=>!['sleep','water'].includes(k)).map(k=>[k,labels[k]]));
   const ok=xs.filter(eligible);
   return `<section class="w43dark"><small>${span(s.end,7)} ／ 記録日の平均</small>
    <div class="w43two">${averages(ok,primary)}${averages(ok,'sleep')}</div>
    <div class="w43summary">練習 ${xs.filter(r=>r.type==='practice').length}日　休養 ${xs.filter(r=>r.type==='off').length}日　飲水入力 ${counts(xs,'water')}日</div></section>
    <div class="w43tools">${select('field','数値の列',opts,primary)}${select('filter','表示する日',{all:'全ての日',practice:'練習日',off:'休養日',gaps:'記録に空欄',conflict:'要確認'},s.filter)}</div>
    <small>日付を押すと内訳と入力先が開きます。</small>
    <div class="w43head"><span>日付</span><span>${short[primary]}</span><span>睡眠</span><span>飲水 ml</span></div>
    ${ys.map(dayRow).join('')||'<p>該当する日はありません。</p>'}
    ${xs.some(r=>r.type==='conflict')?'<p>要確認は休養と練習の両方がある日です。日付から見直せます。</p>':''}
    <small>平均は7日間のうち除外日と空欄を除いて計算します。</small>`;
  }
  function detail(r){
   const d=r.d,sums=r.food.some(x=>x[3]===DAYSUM);
   const cells=metrics.map(k=>`<span><small>${labels[k]}</small><b>${fmt(r[k],k)}</b></span>`).join('');
   const rows2=SLOT.map((slot,i)=>{
    const items=r.food.filter(x=>x[2]===i&&x[3]!==DAYSUM);
    if(!items.length)return '';
    const [k,p]=sumOf(items);
    return `<details><summary>${slot}　${fmt(k,'k')} ／ P ${fmt(p,'p')}</summary>
    ${items.map(x=>`<p>${esc(x[3])} ${esc(x[4])}<br><small>${fmt(x[5],'k')} ／ P ${fmt(x[6],'p')}</small></p>`).join('')}</details>`;
   }).join('');
   return `<div class="w43title">${button('list','‹ '+order[s.tab],'','plain')}<b>${isoOf(d)}（${week[dw(d)]}）</b></div>
    <div class="w43dark"><small>練習記録</small><strong>${type(r)}</strong>
    ${r.type==='conflict'?'<p>練習と休養が重複しています。練習日・休養日の比較から外しました。</p>':''}</div>
    <div class="w43grid">${cells}</div>
    ${r.span!==null?'<small>就床から起床まで '+fmt(r.span,'sleep')+' ／ 起きていた時間 '+(r.awake===null?'未入力':r.awake+'分')+'</small>':''}
    ${sums?'<p>引き継いだ日計は時間帯別の内訳に含めていません。</p>':''}${rows2}
    ${button('skip',eligible(r)?'入力途中なので集計から外す':'集計に戻す',d,'full',!eligible(r))}
    <div class="w43actions">
    ${button('food','食事・飲水を開く',d)}
    ${d>=now-365?`<button type="button" data-tools="rest" data-day43="${d}">睡眠・休養を開く</button>`:''}
    <button type="button" data-tools="day32" data-d32="${d}">練習の記録を開く</button></div>`;
  }
  const insight=(a,b,k,t,u)=>{
   const v=mean(a,k),w=mean(b,k),scale=Math.max(v||0,w||0,1);
   const line=(l,y,n)=>`<div class="w43bar"><small>${l} ${n}日</small><span><i style="width:${100*(y||0)/scale}%"></i></span><b>${fmt(y,k)}</b></div>`;
   return `<section class="w43card"><div class="w43title"><b>${labels[k]}</b><strong>${delta(w,v,k)}</strong></div>
    ${line(t,v,a.length)}${line(u,w,b.length)}</section>`;
  };
  const compareSelector=()=>select('metric','内訳を表示する指標',labels,s.metric||'k');
  const spot=()=>select('sport','練習の競技',{all:'全競技',...sports},s.sport);
  const chooseDay=(r,k)=>button('day',date(r.d)+'　'+fmt(r[k],k),r.d,'mini');
  function compare(){
   const pair=s.mode==='pair',key=s.metric||'k',a=[],b=[];
   const eligiblePair=(x,y)=>eligible(x)&&eligible(y)&&(!s.matched||
    x.type===y.type&&((x.type==='practice'&&x.sports.size===y.sports.size&&[...x.sports].every(k=>y.sports.has(k)))||x.type==='off'));
   for(let i=0;i<7;i++)if(eligiblePair(rows[i],rows[i+7])){a.push(rows[i]);b.push(rows[i+7])}
   const groups=k=>{
    if(pair){
     const use=a.map((x,j)=>x[k]!=null&&b[j][k]!=null);
     return [a.filter((_,i)=>use[i]),b.filter((_,i)=>use[i])];
    }
    const xs=rows.slice(0,14).filter(r=>eligible(r)&&r[k]!=null);
    return [xs.filter(r=>r.type==='practice'&&hasSport(r)),xs.filter(r=>r.type==='off')];
   };
   const [x,y]=groups(key);
   const titles=pair?['直近','前期']:['練習','休養'];
   const list=pair?x.map((r,i)=>`<div class="w43pair">${chooseDay(r,key)}${chooseDay(y[i],key)}</div>`).join(''):
    [x,y].map((rs,i)=>`<h3>${titles[i]} ${rs.length}日</h3>${grouped(rs.map(r=>chooseDay(r,key)).join(''))}`).join('');
   const count=pair?x.length+'組の同じ曜日':'練習'+x.length+'日 ・ 休養'+y.length+'日';
   return `<div class="w43tools">${select('mode','比較方法',{pair:'前の7日間と',kind:'練習日と休養日'},s.mode)}
    ${pair?select('matched','曜日の組み合わせ',{'0':'同じ曜日','1':'活動も同じ'},s.matched?'1':'0'):spot()}</div>
    <small>${pair?'直近 '+span(s.end,7)+'<br>前期 '+span(s.end-7,7):span(s.end,14)+'　14日間'}</small>
    <p>${pair?'同じ曜日の両方に値がある組だけで、直近 − 前期の平均差を計算。'+(s.matched?'競技の組み合わせが同じ日同士、または休養日同士に限定します。':''):'種目を含む練習日 − 休養日の平均差。記録のない日・練習と休養が重なる日は除きます。'}</p>
    ${compareSelector()}
    ${insight(x,y,key,...titles)}
    ${!x.length||!y.length?'<p>比較できる記録が揃っていません。「7日間」から空欄を確認できます。</p>':''}
    <details><summary>計算に使った日　${count}</summary>${list}</details>
    <details><summary>他の指標も比べる</summary>${metrics.filter(k=>k!==key).map(k=>insight(...groups(k),k,...titles)).join('')}</details>
    <small>項目ごとに記録日数が異なります。棒は各項目の大きい方を基準に表示します。</small>`;
  }
  function four(){
   if(!mpUnlocked())return `<div class="w43card"><b>曜日ごとの4週間を比べる</b><p>曜日ごとに4日分を並べ、食事や睡眠をどの日に記録できたか確認できます。</p>${button('tab','無料の7日間に戻る','week','full')}</div>`+mpOffer('food');
   const key=s.metric||'k';
   const groups=Array.from({length:7},(_,i)=>(i+1)%7).map(w=>{
    const all=rows.filter(r=>dw(r.d)===w);
    const active=all.filter(r=>eligible(r)&&hasSport(r)&&r[key]!==null);
    return {w,all,active,value:mean(active,key)};
   });
   const max=Math.max(1,...groups.map(g=>g.value||0));
   const chosen=groups.find(g=>g.w===s.weekday);
   return `<div class="w43tools">${compareSelector()}${spot()}</div>
   <small>${span(s.end,28)} ／ 曜日ごとの平均</small>
   <div class="w43grid4">${groups.map(({w,value,active})=>`<button type="button" data-w43="dow" data-id="${w}" aria-pressed="${w===s.weekday}"><b>${week[w]}</b><small>${active.length}/4</small>
    <span><i style="width:${100*(value||0)/max}%"></i></span><b>${fmt(value,key)}</b></button>`).join('')}</div>
   <p>${s.sport==='all'?'全ての日を対象に':'選んだ競技の練習日から'}、値がある日のみ集計します。曜日を押すと日付ごとの値を確認できます。</p>
   <b>${week[chosen.w]}曜の4日間</b>
   ${chosen.all.map(r=>`<button type="button" class="w43pair" data-w43="day" data-id="${r.d}"><span>${date(r.d)}　${type(r)}</span><b>${!eligible(r)?'除外中':!hasSport(r)?'条件外':fmt(r[key],key)}</b></button>`).join('')}`;
  }
  body.onchange=e=>{
   const opt=e.target.dataset.opt43;
   if(opt){s[opt]=opt==='matched'?e.target.value==='1':e.target.value;paint(true)}
   if(e.target.id==='w43end'){
    const d=dayOf(e.target.value);
    if(Number.isInteger(d)&&d<=now&&d>=min)s.end=d;
    else {e.target.value=isoOf(s.end);return}
    paint();
   }
  };
  body.onclick=e=>{
   const b=e.target.closest('[data-w43]');if(!b||b.disabled)return;
   const {w43:op,id}=b.dataset,v=+id;
   switch(op){
    case 'today':s.end=now;s.selected=null;break;
    case 'prev':s.end-=7;break;
    case 'next':s.end+=7;break;
    case 'tab':s.tab=id;break;
    case 'day':s.selected=v;break;
    case 'list':s.selected=null;break;
    case 'dow':s.weekday=v;break;
    case 'reset':s.skip.clear();break;
    case 'skip':
     if(s.skip.has(v))s.skip.delete(v);else s.skip.add(v);
     return paint(true);
    case 'food':{
     if(!rows.some(r=>r.d===v))return;
     if(location.hash==='#food'&&(NU.d||today())===v){$('stDialog').close();return}
     if((NU.d||today())!==v&&(NU.q||NU.item||NU.open>=0)){
      b.textContent='入力中の食事を先に確認してください';return;
     }
     if((NU.d||today())!==v){NU.d=v===today()?0:v;NU.slot=-1;NU.msg='';NU.save=-1;NU.last=[]}
     $('stDialog').close();
     if(location.hash==='#food')redoBody(1);
     else location.hash='food';
     return;
    }
   }
   paint();
  };
  paint();
 }
 return {open,start};
})();
