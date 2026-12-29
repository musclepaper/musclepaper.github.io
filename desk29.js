// 競技別のホーム。履歴の集計は既存の保存形式を使用する。
const desk29=(()=>{
 const titles={gym:'筋トレ',swim:'水泳',hyrox:'HYROX'};
 const paths={
  note:'M4 20l1-5L17 3l4 4L9 19zM13 7l4 4M4 4h5M4 8h2M14 20h7',
  share68:'M5 11H3v10h18V11h-2M12 16V3M7 8l5-5 5 5',
  film:'M9 3H4v5m16 0V3h-5M4 16v5h5m6 0h5v-5M9 8l7 4-7 4z',
  map:'M19 10c0 5-7 12-7 12s-7-7-7-12a7 7 0 1 1 14 0M15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  timer:'M9 2h6m-3 0v3m7 1 2-2M12 9v5l3 1M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  listen58:'M3 14v-3a9 9 0 0 1 18 0v3M3 12h4v9H5a2 2 0 0 1-2-2zM21 12h-4v9h2a2 2 0 0 0 2-2z',
  relay56:'M4 21V4m0 0c5-5 10 5 16 0v10c-6 5-11-5-16 0',
  calc69:'M5 2h14v20H5zM8 6h8M8 10h1m3 0h1m3 0h.2M8 14h1m3 0h1m3 0h.2M8 18h1m3 0h1m3 0h.2',
  group:'M2 20v-2a6 6 0 0 1 12 0v2m-2-14a4 4 0 1 1-8 0 4 4 0 1 1 8 0m4-3a4 4 0 0 1 0 7m1 3q5 1 5 7',
  lab:'M9 3h6m-5 0v6L4 19q-1 2 2 2h12q3 0 2-2l-6-10V3M7 14h10',
  graph:'M3 3v18h18M6 15l5-5 4 3 6-8',
  book:'M12 5Q6 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 1v15'
 };
 const ico=k=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
 const action=(k,t,c='')=>k[0]==='#'?`<a class="${c}" href="${k}">${t}</a>`:`<button type="button" class="${c}" data-tools="${k}">${t}</button>`;
 const modes=k=>`<div class="rModes" role="group" aria-label="今日の競技">${Object.keys(titles).map(x=>`<button type="button" aria-pressed="${x===k}" data-sport29="${x}">${modeSvg(x)}${titles[x]}</button>`).join('')}</div>`;
 const quick=(items,count)=>{
  const links=items.map(([id,t,i])=>action(id,ico(i)+'<span>'+t+'</span>'));
  if(!bar56.has('day32'))links.push('<button type="button" data-tools="day32" aria-label="今日の記録と履歴'+(count?'、今日'+count+'件':'')+'">'+ico('book')+'<span>履歴</span></button>');
  if(personal30.show72('share')&&!bar56.has('story'))links.push('<button type="button" data-tools="story" data-m32="1">'+ico('share68')+'<span>ストーリー</span></button>');
  if(!links.length)return '';
  return '<div class="rQuick q68" style="--links68:'+links.length+'" role="group" aria-label="よく使う機能">'+links.join('')+'</div>';
 };
 let chosen='';
 const descriptor={
  gym:['今日の筋トレ','目的・器具・時間を選んで始めよう。','guide','メニューを組む','#log','記録を始める'],
  swim:['今日の水泳','持ちタイムから練習ペースを計算。','pool','ペースを決める','#swimtoday','泳ぎを記録'],
  hyrox:['今日のHYROX','種目の前後で走りがどう変わる？','race','ランを比較する','#hytime','計時する']
 };
 function home(o,pick,days,repeat){
  const layout=deck36.layout(),k=chosen||o.k,[title,sub,go,label,log,logLabel]=descriptor[k];
  const {w,p,note,d}=o;
  const active=(o.busy&&k===o.k)||(!chosen&&(o.plan!=='free'||note.f===1||note.f===4||note.min||w.active.has(d)||/休み|休養|サイクル/.test(pick.t)||pick.x||pick.b.some(x=>/data-y|data-b3/.test(x))));
  const last=(k==='gym'?o.xs.filter(l=>l.k==='g'):k==='swim'?o.xs.filter(l=>l.k==='s'):o.hs).filter(l=>l.d<=d).sort((a,b)=>b.d-a.d)[0];
  const sameDay=last?(k==='hyrox'?o.hs:o.xs.filter(x=>x.k===(k==='gym'?'g':'s'))).filter(x=>x.d===last.d):[];
  const dayValue=k==='gym'?sameDay.reduce((n,l)=>n+l.x.reduce((s,x)=>s+real(x[1]).length,0),0)+'セット':
   k==='swim'?sameDay.reduce((s,l)=>s+l.dist,0)+'m':sameDay.length>1?sameDay.length+'件':last?swT(last.t):'';
  const dayText=last?dstr(last.d)+'　'+dayValue:'';
  const fact=last?'直近 '+dayText:'';
  // 完了後も次の記録を開けるようにする。レポートは今週の欄に固定。
  const finished=active&&!o.busy&&w.active.has(d)&&o.plan!=='rest'&&note.f!==4&&pick.b[0]?.includes('data-dc="report"');
  const initialP=finished?action(log,k==='hyrox'?'計時を始める':'続けて記録'):active?pick.b.find(Boolean)||action(log,logLabel):action(go,label);
  const initialS=active?(o.plan==='rest'||note.f===4||o.busy?action('trial','前回と比べる'):action(go,label)):action(log,logLabel);
  const [primary,secondary]=personal30.lead(k,active,initialP,initialS);
  const flag=track29.current(k),next=k==='gym'?personal30.goal():null;
  const pair=primary+secondary,has=id=>pair.includes('data-tools="'+id+'"')||pair.includes('href="'+id+'"');
  const items=personal30.shortcut(k,['#swimteam','rest','week','stage'].filter(id=>has(id)||(id==='stage'&&stage31.chosen())));
  const used=id=>has(id)||items.some(x=>x[0]===id);
  const shortcuts=items.filter(([id])=>typeof bar56==='undefined'||!bar56.has(id));
  const todayLogs=o.xs.filter(x=>x.d===d).length+o.hs.filter(x=>x.d===d).length;
  const actions68=quick(shortcuts,todayLogs);
  const repeatBtn=repeat&&k==='gym'?repeat:pair.includes('data-dc="quick')||o.busy?'':'<button data-dc="quick:'+k+'" class="dcBtn">時短メニュー</button>';
  const weekly='<button class="dcBtn" data-dc="check">'+(['今日の調子','軽めに','いつも通り','好調','休みたい'][note.f]||'今日の調子')+'</button>'+repeatBtn+(used('week72')?'':'<button class="dcBtn" data-tools="week72">7日一覧</button>');
  const compare=used('trial')?'':'<button class="rFocus" data-tools="trial"><span>'+ico('graph')+'</span><span><b>'+(flag?esc(flag.title):'前回と比べる　／　'+titles[k])+'</b><small>'+(flag?'取り組みを確認する':next?'保存した次の目標を確認':k==='gym'?'同じ重さで何回できた？':k==='swim'?'同じ泳法と距離でのタイム差':'同じ部門でのタイム差')+'</small></span>›</button>';
  // Preserve the dedicated rest, coach, active workout and custom layouts.
  const intro65=personal30.show72('result')&&typeof split65!=='undefined'&&!active&&!o.busy&&layout!=='focus'&&primary===initialP&&secondary===initialS&&personal30.advice(k,fact||sub)===(fact||sub);
  const insight=intro65?split65.home(k,true):'';
  const insights=!personal30.show72('read')?'':(!insight?split65.home(k,false):'')+compare+(personal30.paper()||match29.recommend(k,o.xs,d));
  // A real result takes precedence over an example. Never displace today's plan or a running session.
  const recent=intro65&&!insight&&last&&last.d<d&&last.d>=18000;
  const hint=recent?'<button type="button" class="prev68" data-d67-go="'+last.d+'">前回 '+esc(dayText)+'　›</button>'
                   :'<p>'+(active?pick.s||fact:esc(personal30.advice(k,fact||sub)))+'</p>';
  const headline=insight||'<h2>'+(active?pick.t:title)+'</h2>'+hint;
  const before='<div class="rDesk" data-layout="'+layout+'" data-sport="'+k+'">'+modes(k)+
    (o.busy&&k!==o.k?'<div class="rResume">'+titles[o.k]+'が途中です　'+pick.b.find(Boolean)+'</div>':'');
  const tools48=club35.hero(k),bar48=tools48.indexOf('<div class="bar35">'),show48=bar48<0||layout==='wide'||tools48.includes('data-club35="course"')||tools48.includes('data-club35="progress"');
  const calc69=k==='gym'?'<a class="calcTop69" href="#calc" aria-label="計算ツール一覧'+(mpUnlocked()?'':'（会員）')+'">'+ico('calc69')+'計算</a>':'';
  const lead='<div class="rLead" data-d67-card="'+k+'" data-d67-base="'+d+'"><div class="rKicker">'+day67.head(d,o.busy&&k===o.k)+calc69+'<button type="button" class="pPrefs" data-tools="settings" aria-label="ホームを編集">編集</button></div>'+
    headline+'<div class="rPair">'+pair+'</div>'+
    (k==='hyrox'&&!active?'<button class="hx31guide" data-tools="first">初めての方へ　8種目の流れを見る ›</button>':'')+(show48?tools48:tools48.slice(0,bar48))+'</div>'+
    (layout==='focus'&&actions68?'<details class="mini36"><summary>よく使う機能</summary>'+actions68+'</details>':actions68);
  const training68=show48?'':'<div class="inside48 t68">'+tools48.slice(bar48)+'</div>';
  const regular60=before+home47.wrap(k,lead,o.busy||o.plan==='rest'||note.f===4)+fresh34.strip(k)+
    '<div class="dc rWeek">'+studioRace()+(stage31.chosen()?stage31.pill():'')+'<div class="book71"><button type="button" class="go71" data-tools="records71" data-sport71="'+k+'">マイ記録表 ›</button>'+deck36.fold('week',layout,w.n,p.target,k)+
    '<div class="dcTop"><button data-dc="report">今週のレポート　›</button><button data-dc="plan">曜日・目標</button></div>'+(p.compact?'':days)+
    '<div class="dcNav">'+weekly+'</div><details class="extras72"><summary>練習予定と週ごとの比較</summary>'+personal30.rhythm(k,o)+(typeof agenda45==='undefined'?'':agenda45.home())+(used('week')?'':'<button class="long36" data-tools="week" type="button">直近7日と前の7日を比較　›</button>')+'<button class="long36" data-club35="calendar" type="button">4週間のカレンダーと前期比　›</button></details></details></div>'+
    '</div>'+
    (insights?deck36.fold('read',layout,w.n,p.target,k)+training68+insights+'</details>':'')+'</div>';
  return steps60.home(regular60,o.busy||o.plan==='rest'||note.f===4);
 }
 function strip(k){
  const a=k==='gym'?[['guide','相談して組む'],['trial','前回と比べる'],['motion','フォーム']]:k==='swim'?[['pool','ペース・出発'],['splits','ラップ比較'],['trial','前回と比べる']]:[['race','ラン分析'],['target','目標ペース'],['trial','前回と比べる']];
  return '<div class="rStrip" data-sport="'+k+'">'+a.map(([v,t])=>action(v,t)).join('')+'</div>';
 }
 function current(){return (view==='home'&&(chosen||dayCoach.model().k))||modeNow()}
 document.addEventListener('click',e=>{
  const k=e.target.closest('[data-sport29]')?.dataset.sport29;
  if(!Object.hasOwn(titles,k))return;
  chosen=k;setMode(k);drawToday();document.querySelector('[data-sport29='+k+']')?.focus({preventScroll:true});
 });
 window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#p-'))chosen='';if(view==='home'&&!location.hash.startsWith('#p-'))drawToday()});
 return {show47:k=>{if(Object.hasOwn(titles,k))chosen=k;drawToday()},reset:()=>{chosen=""},home,strip,current,modes,action,titles,ico};
})();

// Recent training terms are matched against the on-device library; no user data leaves the browser.
const match29=(()=>{
 const cache=new Map();
 function recommend(k,xs,d){
  const recent=xs.filter(l=>l.d>d-30&&l.d<=d).sort((a,b)=>b.d-a.d);
  const recentGym=recent.filter(l=>l.k==='g').slice(0,3).flatMap(l=>l.x.map(e=>e[0]));
  const gym=recentGym.map(n=>['ベンチプレス','スクワット','デッドリフト','サイドレイズ','ラットプルダウン','腕立て伏せ','懸垂','レッグプレス','ショルダープレス','アームカール'].find(w=>n.includes(w))||'').filter(Boolean);
  const swim=recent.filter(l=>l.k==='s').flatMap(l=>(l.tm||[]).map(e=>SWST[e[0]])).filter(Boolean);
  const terms=[...new Set((k==='gym'?gym:k==='swim'?swim:[]).slice(0,4))];
  const fallback={gym:['筋トレ','筋力','筋肥大'],swim:['水泳','泳ぎ','クロール'],hyrox:['ランニング','持久力','インターバル','筋トレと有酸素']}[k];
  const id=[d,k,...terms].join('/');
  let ordered=cache.get(id);
  if(!ordered){
   ordered=PAPERS.filter(p=>!p.sub&&p.sum).map(p=>{
    const text=p.title+' '+p.sum;
    const hit=terms.find(t=>text.includes(t)),other=fallback.find(t=>text.includes(t));
    const category=p.cat===(k==='gym'?'筋トレ':k==='swim'?'水泳':'持久力');
    const score=(hit?(p.title.includes(hit)?16:10):0)+(other?4:0)+(category?3:0);
    return {p,score,hit,other};
   }).filter(a=>a.score).sort((a,b)=>b.score-a.score||String(b.p.date).localeCompare(String(a.p.date)));
   if(cache.size>30)cache.clear();
   cache.set(id,ordered);
  }
  if(!ordered.length)return '';
  const pool=ordered.slice(0,5).filter(z=>!!z.hit===!!ordered[0].hit);
  const {p,hit,other}=pool[d%pool.length];
  return `<div class="rRead"><small>${hit?'最近の記録から ・ '+esc(hit):'競技に関連する研究 ・ '+esc(other||desk29.titles[k])}</small><h3><button data-open="${esc(p.id)}">${esc(p.title)}<span aria-hidden="true"> ›</span></button></h3><p>${esc(p.sum)}</p><details><summary>この研究を選んだ理由</summary>直近30日の筋トレ種目や泳法と、競技に関係する言葉を端末内で照合しています。HYROXはランニングなどの関連分野も含みます。あなたへの効果を保証するものではありません。</details></div>`;
 }
 function nutrition(){
  const day=today(), w=gxWater(),f=foods(),a=dayCoach.model();
  const r=Array.from({length:14},(_,i)=>{
   const d=day-i,x=f.filter(y=>y[1]===d),sum=sumOf(x);
   return {d,k:sum[0],p:sum[1],on:dayCoach.summary(a.xs,a.hs,d,d).n>0,water:w.find(y=>y[0]===d)?.[1],count:x.length};
  });
  const v=r.filter(x=>x.count);
  function group(on){
   const xs=v.filter(x=>x.on===on),n=xs.length;
   return '<div class="stCard"><b>'+(on?'練習記録あり':'練習記録なし')+'</b><br>'+n+'日分　'+(n?Math.round(xs.reduce((s,x)=>s+x.k,0)/n)+' kcal ／ たんぱく質 '+Math.round(xs.reduce((s,x)=>s+x.p,0)/n)+' g':'集計なし')+'</div>';
  }
  const days=r.map(x=>`<tr><th scope="row">${dstr(x.d).split('（')[0]}${x.on?' ●':''}</th><td>${x.count?Math.round(x.k):'—'}</td><td>${x.count?Math.round(x.p):'—'}</td><td>${x.water??'—'}</td></tr>`).join('');
  return `<h2>食事と練習の14日間</h2><p>食事を入れた日だけの1日平均。入力途中の日も含まれます。練習記録がない日にも運動をした可能性があります。</p>${group(true)}${group(false)}
   <p>● は練習記録あり、— は未記録。Pはたんぱく質。</p>
   <table class="rNutrition"><thead><tr><th>日付</th><th>kcal</th><th>P (g)</th><th>飲水 (ml)</th></tr></thead><tbody>${days}</tbody></table>
   <p>記録漏れや練習時間でも変わるため、必要な摂取量の指示は行いません。</p><div class="stGrid"><a class="btn main" href="#food">食事を記録</a><button class="btn" data-tools="fuel">体重と見る</button></div>`;
 }
 return {recommend,nutrition};
})();
