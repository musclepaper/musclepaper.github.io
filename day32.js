// A read-only view of completed logs. Drafts, running clocks and scheduled sessions
// never enter this view. Personal records use the same comparisons as Stories.
const day32=(()=>{
 const names={gym:'筋トレ',swim:'水泳',hyrox:'HYROX'};
 const min=18000,max=40000;
 const ok=d=>Number.isInteger(d)&&d>=min&&d<=max;
 const format=d=>isoOf(d).slice(0,4)+'年'+dstr(d).replace('/','月').replace('（','日（');
 const start=d=>d-new Date(d*864e5).getUTCDate()+1;
 const shift=(d,m)=>{const t=new Date(d*864e5);return Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+m,1)/864e5};
 const clock=t=>{const v=Math.round(t*10);return hyC(Math.floor(v/10))+(v%10?'.'+v%10:'')};
 const act=(key,text,disabled=false)=>`<button type="button" data-day32="${key}"${disabled?' disabled':''}>${esc(text)}</button>`;
 const css=`<style>
 #day32{font-size:14px;line-height:1.5;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;color:#123735}
 #day32 button{min-width:0;white-space:normal;font:inherit;font-weight:650;border:0;min-height:42px;background:#e7f0ed;border-radius:11px;padding:8px;color:#164844;cursor:pointer;touch-action:manipulation}
 #day32 button:disabled{opacity:.46;cursor:default}
 #day32 .d32row{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:9px 0}
 #day32 .d32row button{flex:1;font-size:13px}
 #day32 .d32row strong{flex:2;text-align:center}
 #day32 .d32row button[data-m32],#day32 .d32row button[data-day32=copy]{background:#13574f;color:white}
 #day32 .d32muted{font-size:12px;color:#536b69;margin:6px 0}
 #day32 .d32title{font-size:19px;line-height:1.35;margin-top:10px;font-weight:750}
 #day32 details{border:1px solid #cfdfd9;border-radius:14px;margin:10px 0;padding:6px 10px;background:#fff}
 #day32 summary{cursor:pointer;padding:8px 0;font-weight:bold;min-height:40px}
 #day32 .d32grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px 2px;text-align:center;font-size:13px}
 #day32 .d32grid button{position:relative;padding:4px 0 9px;min-height:38px;border-radius:8px;background:#f5f7f6;color:#345551}
 #day32 .d32grid button[data-logged]{font-weight:750;color:#05473d;background:#ddf0eb}
 #day32 .d32grid button[data-work]:after{content:"";position:absolute;bottom:4px;left:calc(50% - 2px);width:5px;height:5px;border-radius:50%;background:currentColor}
 #day32 .d32grid button[aria-pressed=true]{color:#fff;background:#134e46}
 #day32 .d32grid button[aria-current=date]{box-shadow:inset 0 0 0 2px #d09a2d}
 #day32 .d32best{background:#fff4ca;border:0}
 #day32 .d32entry{padding:8px 0;border-top:1px solid #dae5e0}
 #day32 .d32entry:first-child{border:0}
 #day32 .d32entry p{white-space:pre-line;margin:4px 0}
 #day32 .d32sets{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 10px}
 #day32 .d32sets span{background:#eaf2ef;border-radius:8px;padding:5px 7px;color:#15423c;font-size:13px;font-weight:650;max-width:100%}
 #day32 .d32sets .d32warm{background:#f1f3f3;color:#536b69;font-weight:400}
 #day32 .d32note{white-space:pre-wrap;color:#425d58}
 #day32 .d32entry details{font-size:13px;background:#f6faf8;border:0}
 #day32 .d32entry summary{font-weight:500}
 #day32 [data-copytext]{width:100%;min-height:120px}
 </style>`;
 // 直近7日をひとまとまりに前後に移動。計測だけの日も、記録は残す。
 const dayStamp=d=>isoOf(d).slice(5).replace('-','/');
 function line72(date,all,hy,meals,drink,only='all'){
  const gs=all.filter(l=>l.d===date&&l.k==='g'),ss=all.filter(l=>l.d===date&&l.k==='s'),hs=hy.filter(l=>l.d===date);
  const fs=meals.filter(l=>l[1]===date),water=drink.find(l=>l[0]===date)?.[1];
  const moves=gs.flatMap(l=>l.x),names=[...new Set(moves.map(x=>x[0]))];
  const sets=moves.reduce((n,m)=>n+real(m[1]).length,0);
  const distance=ss.reduce((n,l)=>n+(l.dist||0),0);
  const bits=[];
  if(only!=='food'){
   if(gs.length)bits.push('<b>筋トレ</b> '+(sets?sets+'セット':'アップのみ')+'<small>'+names.slice(0,2).map(esc).join('・')+(names.length>2?' ほか'+(names.length-2)+'種目':'')+'</small>');
   if(ss.length)bits.push('<b>水泳</b> '+(distance?distance.toLocaleString('ja-JP')+'m':ss.length+'件'));
   if(hs.length)bits.push('<b>HYROX</b> '+(hs.length===1?clock(hs[0].t):hs.length+'件'));
  }
  if(only!=='work'&&(fs.length||water!=null)){
   const label=only==='food'?[(fs.length?'<b>食事</b> '+r1(sumOf(fs)[0])+' kcal':''),(water!=null?'<b>水分</b> '+water+' ml':'')].filter(Boolean).join('　'):
    '<b>'+[fs.length?'食事':'',water!=null?'水分':''].filter(Boolean).join('・')+'</b>';
   bits.push(label);
  }
  const dow='日月火水木金土'[new Date(date*864e5).getUTCDay()];
  const stamp=date===today()?'今日':date===today()-1?'昨日':isoOf(date).slice(0,4)!==isoOf(today()).slice(0,4)?isoOf(date).slice(0,4)+'年':dow;
  const html='<button type="button" class="w72line" data-day32="go:'+date+'"'+(bits.length?'':' disabled')+'><span>'+dayStamp(date)+'<small>'+stamp+'</small></span>'+
   '<span>'+(bits.map(s=>'<span class="w72stat">'+s+'</span>').join('')||'記録なし')+'</span><i>'+(bits.length?'›':'')+'</i></button>';
  return {html,sets,distance,rounds:hs.length,filled:!!bits.length};
 }
 function week72(body,memo,visit){
  const now=today(),end=Math.max(min+6,Math.min(now,memo.end72||now)),start=end-6;
  const all=logs().filter(l=>l.d>=start&&l.d<=end),hy=hyLogs().filter(l=>l.d>=start&&l.d<=end);
  const foods72=foods().filter(l=>l[1]>=start&&l[1]<=end),drinks=gxWater().filter(l=>l[0]>=start&&l[0]<=end);
  const only=memo.only72||'all';
  const list=Array.from({length:7},(_,i)=>line72(end-i,all,hy,foods72,drinks,only));
  const sum=key=>list.reduce((a,b)=>a+b[key],0);
  const filter=(key,label)=>'<button type="button" data-scope72="'+key+'" aria-pressed="'+(key===only)+'">'+label+'</button>';
  const monthSpan=isoOf(start).slice(0,4)+'/'+dayStamp(start)+' 〜 '+(isoOf(start).slice(0,4)===isoOf(end).slice(0,4)?'':isoOf(end).slice(0,4)+'/')+dayStamp(end);
  const training=[sum('sets')?sum('sets')+'セット':'',sum('distance')?sum('distance').toLocaleString('ja-JP')+'m':'',sum('rounds')?'HYROX '+sum('rounds')+'件':''].filter(Boolean);
  body.innerHTML=css+'<div id="day32" class="w72"><div class="d37head"><h2 class="d32title">7日間の一覧</h2>'+act('day','日別に戻る')+'</div>'+
   '<div class="w72hero"><small>'+monthSpan+'</small><strong>'+list.filter(a=>a.filled).length+'日分の記録</strong>'+
   (only!=='food'&&training.length?'<span>'+training.join('　')+'</span>':'')+'</div>'+
   '<div class="d32row">'+act('earlier','‹ 前の7日',start<=min)+act('now','直近7日',end===now)+act('later','次の7日 ›',end>=now)+'</div>'+
   '<div class="w72filter" role="group" aria-label="表示する記録">'+filter('all','すべて')+filter('work','練習')+filter('food','食事・水分')+'</div>'+
   list.map(r=>r.html).join('')+'<p class="d32muted">記録を押すと、その日の詳細へ。'+(only==='food'?'食事は記録分の合計です。':'セット数はアップを除きます。')+'</p></div>';
  const panel=body.querySelector('#day32');
  panel.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   const [action,arg]=(b.dataset.day32||'').split(':');
   if(action==='go'||action==='day'){
    memo.week72=false;memo.food72=action==='go'&&only==='food';visit(action==='go'?+arg:Math.max(start,Math.min(end,memo.day72||end)));return;
   }
   if(b.dataset.scope72)memo.only72=b.dataset.scope72;
   else memo.end72=Math.max(min+6,Math.min(now,action==='now'?now:end+(action==='earlier'?-7:7)));
   week72(body,memo,visit);
  };
  body.closest('dialog').scrollTop=0;
 }

 function open(body,day,memo={}){
  memo.lines??={};
  let selected=ok(memo.day72)?memo.day72:ok(day)?day:today(),month=start(selected),calendar=false;
  const q=sel=>body.querySelector(sel);
  let copy='';
  function draw(){
   if(memo.week72){week72(body,memo,visit);return}
   const d=selected,now=today(),all=logs(),hy=hyLogs(),gym=all.filter(l=>l.k==='g'&&l.d===d),
     swim=all.filter(l=>l.k==='s'&&l.d===d),race=hy.filter(l=>l.d===d);
   const marked=new Set([...all,...hy].map(l=>l.d)),days=[...marked].sort((a,b)=>a-b);
   const work=new Set([...all.filter(isWork),...hy].map(l=>l.d));
   const before=days.filter(x=>x<d).at(-1),after=days.find(x=>x>d);
   const monthEnd=shift(month,1),inMonth=x=>x>=month&&x<monthEnd;
   const calDays=days.filter(inMonth),workCount=calDays.filter(x=>work.has(x)).length;
   const monthLabel=isoOf(month).slice(0,7).replace('-','年')+'月';
   const grid=[];
   for(let i=0;i<new Date(month*864e5).getUTCDay();i++)grid.push('<span></span>');
   for(let i=month;i<monthEnd;i++){
    const log=marked.has(i),active=work.has(i);
    grid.push(`<button type="button" data-day32="go:${i}" aria-label="${format(i)}${active?' 運動あり':log?' 記録あり':''}" aria-pressed="${i===d}"${now===i?' aria-current="date"':''}${log?' data-logged':''}${active?' data-work':''}${ok(i)?'':' disabled'}>${i-month+1}</button>`);
   }
   // Rolling week ending today. Browsing older weeks keeps all seven days in place.
   const last=Math.max(min+6,Math.min(max,now+Math.ceil((d-now)/7)*7));
   const meals=foods().filter(x=>x[1]>=last-6&&x[1]<=last),drink=gxWater().filter(x=>x[0]>=last-6&&x[0]<=last);
   const fed=new Set([...meals.map(x=>x[1]),...drink.map(x=>x[0])]);
   const strip='<div class="d70week" role="group" aria-label="7日間の記録">'+Array.from({length:7},(_,i)=>{
    const n=last-6+i,dt=new Date(n*864e5),note=marked.has(n),fedDay=fed.has(n);
    const dow=n===now?'今日':n===now-1?'昨日':'日月火水木金土'[dt.getUTCDay()];
    return '<button type="button" data-day32="go:'+n+'" aria-pressed="'+(n===d)+'" aria-label="'+esc(format(n))+(note?' 練習あり':'')+(fedDay?' 食事か水分あり':'')+'"><small>'+dow+'</small><b>'+dt.getUTCDate()+'</b><i>'+(note?'<i class="d70lift"></i>':'')+(fedDay?'<i class="d70meal"></i>':'')+'</i></button>';
   }).join('')+'</div><div class="d70key">'+(days.some(n=>n>=last-6&&n<=last)?'<span><i class="d70lift"></i> 練習</span>':'')+(fed.size?'<span><i class="d70meal"></i> 食事・水分</span>':'')+'<span>左右に払って日付移動</span></div>';
   const dayFoods=meals.filter(x=>x[1]===d),water=drink.find(x=>x[0]===d)?.[1];
   const [kcal,p,f,c]=sumOf(dayFoods).map(r1);
   const foodPanel=!fed.has(d)?'':'<details class="d70food"'+(memo.food72?' open':'')+'><summary>食事・水分の記録</summary>'+
    (dayFoods.length?'<b>'+kcal+' kcal</b><p>たんぱく質 '+p+'g　脂質 '+f+'g　炭水化物 '+c+'g</p>'+
      SLOT.map((name,j)=>{const xs=dayFoods.filter(x=>x[2]===j&&x[3]!==DAYSUM);return xs.length?'<div><b>'+name+'</b><span>'+xs.map(x=>esc(x[3])).join('、')+'</span><b>'+r1(sumOf(xs)[0])+' kcal</b></div>':''}).join(''):'')+
    (water!=null?'<p>水分 '+water+' ml</p>':'')+'<small>記録した分の合計です。練習のコピーやストーリーには入りません。</small></details>';
   const notes=[format(d)+' の記録'],records=[],sections=[];
   const entry=(title,html,memo)=>{
    const extra=memo?'<details><summary>メモを見る</summary><p class="d32note">'+esc(memo)+'</p></details>':'';
    return '<div class="d32entry"><b>'+esc(title)+'</b>'+html+extra+'</div>';
   };
   const section=(k,items,subtitle,render)=>{
    if(!items.length)return;
    const result=d<=now?story31.results(k,d):{lines:[]};
    for(const item of result.lines)if(item.best)records.push([names[k],item.label,item.value,item.sub].filter(Boolean).join('　'));
    const link=video=>`<button type="button" data-tools="story" data-s31="${k}" data-d32="${d}"${video?' data-m32="1"':''}>${video?'動画':'画像'}を作る</button>`;
    notes.push('',names[k]+'　'+subtitle);
    const card=items.map(render).join('');
    const lines=result.lines,options=lines.map((x,i)=>`<option value="${i}" data-signature="${esc(JSON.stringify(x))}">${esc((x.best?'★ ':'')+x.label+'　'+x.value+(x.sub?'　'+x.sub:''))}</option>`).join('');
    const share=lines.length?`<div class="d37make" data-share37="${k}"><label for="d37-${k}">ストーリーにする記録</label><select id="d37-${k}" class="d37story">${options}</select>
     <div class="d32row">${link(false)}${link(true)}</div><small class="d32muted">同日・同競技の集計。メモは画像に入りません。</small></div>`:'';
    const selected=Object.hasOwn(names,memo.sport)&&({gym,swim,hyrox:race})[memo.sport].length?memo.sport===k:!sections.length;
    const again=k==='gym'&&d<=now&&!draft()?'<button type="button" class="d70again" data-again68="'+d+'">種目を選んで今日のトレに使う　›</button>':'';
    const sharePanel=share?'<details class="d70story"><summary>ストーリーを作る　画像・動画</summary>'+share+'</details>':'';
    sections.push(`<details data-group37="${k}"${selected?' open':''}><summary>${names[k]}　${esc(subtitle)}</summary>${card}${again}${sharePanel}</details>`);
   };
   const sets=gym.reduce((s,l)=>s+l.x.reduce((n,[,a])=>n+real(a).length,0),0);
   section('gym',gym,sets+'セット（アップ除く）',l=>{
    const title=l.n+(l.t>0?'　'+l.t+'分':'');notes.push(title);
    const html=l.x.map(([name,ss])=>{
     notes.push('・'+name+'　'+setText(ss,name));
     return '<p>'+esc(name)+'</p><div class="d32sets">'+ss.map((s,i)=>'<span class="'+(kindOf(s[2])==='u'?'d32warm':'')+'" aria-label="'+(i+1)+'セット目">'+esc(setText([s],name))+'</span>').join('')+'</div>';
    }).join('');
    return entry(title,html,l.m);
   });
   const dist=swim.reduce((n,l)=>n+(l.dist||0),0);
   section('swim',swim,(dist>0?dist+'m ／ ':'')+swim.length+'件',l=>{
    const title=[l.dist?l.dist+'m':'',l.t?l.t+'分':''].filter(Boolean).join(' ／ ')||(l.sf?'泳ぎの効率':'水泳記録');
    const rows=(l.tm||[]).map(t=>swName(t)+'　'+swT(t[3]));
    if(l.sf){const [s,c,n,t]=l.sf;rows.push(c+'m '+SWST[s]+'　'+n+'回 ／ '+swT(t)+'　SWOLF '+ +(n+t).toFixed(1))}
    notes.push(title,...rows);
    if(l.best)rows.push('記録欄　'+l.best);
    return entry(title,rows.map(v=>'<p>'+esc(v)+'</p>').join(''),l.m);
   });
   section('hyrox',race,race.length+'件',l=>{
    const title=(l.k==='r'?'大会':'練習')+' ／ '+clock(l.t);
    const dv=hyDvName(l.dv)+(l.h===2?' ／ 練習用に量などを調整':'');
    const rows=l.s.map(s=>hyLab(s,l.m)+'　'+clock(s[2]));
    notes.push(title,dv,...rows);
    const split=rows.length?'<details><summary>区間タイム '+rows.length+'件</summary>'+rows.map(s=>'<p>'+esc(s)+'</p>').join('')+'</details>':'';
    const replay=window.hy37&&d<=now?`<button type="button" data-hlink37="${esc(l.id)}">この練習を振り返る　›</button>`:'';
    return entry(title,'<p>'+esc(dv)+'</p>'+split+hy72.report(l)+replay,l.n);
   });
   if(records.length)notes.push('','自己ベスト更新',...records);
   copy=notes.join('\n');
   const pb=records.length?'<details class="d32best"><summary>自己ベスト更新　'+records.length+'件</summary>'+records.map(v=>'<p>'+esc(v)+'</p>').join('')+'</details>':'';
   const rule='前日までと比較。筋トレは同重量の通常セット回数、水泳は同じ泳法・距離・プール長、HYROXは同部門のフルを練習・大会別に判定。初記録や同点は除きます。';
   const shortList=d===now&&!sections.length?days.filter(n=>n<now&&ok(n)).slice(-3).reverse():[];
   const recent72=shortList.length?'<section class="w72recent"><b>最近の練習</b>'+shortList.map(n=>line72(n,all,hy,[],[],'work').html).join('')+'</section>':'';
   body.innerHTML=css+`<div id="day32">
    <div class="d37head"><div class="d32title">${d===now?'今日':d===now-1?'昨日':'選択日'}の記録</div>
     <div class="w72links">${d<=now?act('week','7日一覧'):''}<button type="button" class="r37archive" data-tools="archive37" data-d32="${d}">検索・比較</button></div></div>
    <div class="d32row d70head">${act('prev','‹ 前日',d<=min)}<strong>${isoOf(d).replaceAll('-','.')}（${'日月火水木金土'[new Date(d*864e5).getUTCDay()]}）</strong>${d===now?'':act('next','翌日 ›',d>=max)}</div>
    ${strip}
    <div class="d70nav">${before&&!shortList.length&&before<d-1?act('go:'+before,'‹ 前の記録'):''}${now!==d?act('today','今日に戻る'):''}${after&&after>d+1?act('go:'+after,'次の記録 ›'):''}</div>
    ${pb}${sections.join('')||(!recent72&&!foodPanel?'<p class="d70empty">この日の練習記録はありません。</p>':'')}
    ${foodPanel}${recent72}
    <details id="day32cal"${calendar?' open':''}><summary>履歴カレンダー　${monthLabel}</summary>
     <div class="d32row">${act('mo:-1','前月',month<=min)}<strong>運動 ${workCount}日</strong>${act('mo:1','翌月',monthEnd>max)}</div>
     <div class="d32grid">${[...'日月火水木金土'].map(s=>'<span>'+s+'</span>').join('')}${grid.join('')}</div>
     <p class="d32muted">● 運動日 ／ 色つきは保存日。タイム・泳ぎの効率だけの日も記録に含みます。</p>
     <div class="d32row"><button type="button" data-year55="${ymOf(month)[0]}">${ymOf(month)[0]}年の足あと ・ 月別比較 ›</button></div>
     <input type="date" aria-label="日付へ移動" min="${isoOf(min)}" max="${isoOf(max)}" id="day32date" value="${isoOf(d)}">
    </details>
    ${typeof learn38==='undefined'?'':learn38.onDay(d)}
    <details class="d70other"><summary>週間予定・自己ベスト${sections.length?'・コピー':''}</summary>
     <div class="d32row"><button type="button" data-tools="agenda45" data-d32="${d}">この週の予定と実績</button><button type="button" data-tools="best57">自己ベスト手帳</button></div>
    ${sections.length?'<details><summary>'+(records.length?'自己ベストの条件':'自己ベスト更新なし・条件を見る')+'</summary><p>'+rule+'</p></details><div class="d32row">'+act('copy','この日をコピー')+'</div><p class="d32muted">メモ・水泳の自由記入欄はコピーに含めません。</p><div id="day32copy" role="status"></div>':''}
     <p class="d32muted">練習は保存済みの記録のみ。予定と下書きは含みません。</p>
    </details>
   </div>`;
   for(const list of body.querySelectorAll('.d37story')){
    const k=list.closest('[data-share37]').dataset.share37;
    const match=[...list.options].find(x=>x.dataset.signature===memo.lines[k]);
    if(match)list.value=match.value;
    list.onchange=()=>{memo.lines[k]=list.selectedOptions[0]?.dataset.signature;memo.sport=k};
   }
   memo.food72=false;
   day67.bind(q('#day32'),{get:()=>d,set:visit,visible:()=>!q('#day32cal').open&&d<=today()});
   q('#day32date').onchange=e=>{const n=dayOf(e.target.value);if(ok(n))visit(n)};
   q('#day32').onclick=async e=>{
    if(e.target.closest('[data-again68]')){body.closest('dialog')?.close();return}
    const h=e.target.closest('[data-hlink37]');
    if(h&&window.hy37){body.closest('dialog')?.close();window.hy37.open(h.dataset.hlink37);return}
    const b=e.target.closest('[data-share37]');if(b)memo.sport=b.dataset.share37;
    const btn=e.target.closest('[data-day32]');if(!btn)return;
    const [cmd,val]=btn.dataset.day32.split(':');
    if(cmd==='copy'){
     const text=copy,out=q('#day32copy');
     try{await navigator.clipboard.writeText(text);out.textContent='コピーしました。'}
     catch{out.innerHTML='<textarea data-copytext aria-label="自分用の記録" readonly></textarea>';const el=out.firstElementChild;el.value=text;el.focus();el.select()}
     return;
    }
    if(cmd==='week'){memo.week72=true;memo.end72=Math.min(now,last);memo.day72=d;draw();return}
    if(cmd==='mo'){month=shift(month,+val);calendar=true;draw();return}
    visit(cmd==='today'?today():cmd==='last'?days.at(-1):cmd==='go'?+val:d+(cmd==='prev'?-1:1));
   };
  }
  function visit(d){if(!ok(d))return;memo.day72=selected=d;month=start(d);calendar=false;memo.lines={};draw();body.closest('dialog').scrollTop=0}
  draw();
 }
 return {open};
})();
