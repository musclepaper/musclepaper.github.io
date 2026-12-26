// 練習室。手順はこの端末のガイドのみ。進み具合と実際の練習記録を分ける。
const club35=(()=>{
 const glyph={
  gym:'M3 7v10m3-13v16m12-16v16m3-13v10M2 12h20',
  swim:'M2 16q2 3 5 0t5 0 5 0 5 0M2 21q2 3 5 0t5 0 5 0 5 0M4 13l7-6 4 5M11 7l-4-4-4 2M20 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  hyrox:'M3 8h14m-5-5 5 5-5 5m9 3H7m5 5-5-5 5-5',
  form:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M6 14l4-4 3 3 5-5',
  meal:'M2 12h20Q20 21 12 21T2 12M5 9c1-2 4-4 7-1m-2-3c3-2 7 0 9 4M16 5l5-3',
  pose:'M4 20h16M2 7l4 4h12l4-4M9 11l-2 7m8-7 2 7M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  check:'M5 4h14v17H5zM9 2h6v4H9zM8 13l3 3 5-6',
  pulse:'M2 12h4l3-9 5 18 3-9h5',
  random:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
  judge:'M6 3h12v5c0 10-12 10-12 0zm0 2H2v2q0 5 5 5m11-7h4v2q0 5-5 5m-5 4v5m-5 0h10',
  ink:'M3 18l1-5L15 2l5 5L9 18zM12 5l5 5M4 21h17',
  progress:'M3 20h18M6 16v-6m6 6V4m6 12v-3',
  room:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  road:'M3 5h3m4 0h11M3 12h3m4 0h11M3 19h3m4 0h11'
 };
 const icon=(k,size=22)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${glyph[k]||glyph.room}"/></svg>`;
 const modes={
  pulse:['水泳の合図','一定の間隔で鳴らす','#aff1f2','PULSE'],
  random:['ランダム合図','タイミングを変える','#d8ecff','START'],
  judge:['審査リハーサル','会員 ・ 抜き打ち','#eed6ff','JUDGE'],
  gym:['前回に挑戦','種目ごとに比べる','#ffe893','LIFT'],
  swim:['ペースクロック','次の出発まで計時','#a2ebf7','SWIM'],
  hyrox:['切り替え練習','走りと種目の交代','#ffc590','HYROX'],
  form:['フォーム比較','映像を見比べる','#d3cff9','VIDEO'],
  ink:['作戦ノート','図と文字を自由に','#b9e9dc','DRAW'],
  meal:['次の一食','食品を組み合わせる','#ffdbce','FOOD'],
  pose:['ポージング','会員 ・ 掛け声つき','#ecdbff','STAGE'],
  check:['大会前の確認','会員 ・ 体と準備','#cbdfed','CHECK']
 };
 const topics={...Object.fromEntries(Object.entries(modes).map(([k,[n]])=>[k,n])),note:'手書き記録',log:'筋トレ記録',swlog:'泳ぎを記録',race:'HYROX計時',next:'次の一言',rest:'睡眠と調子',team:'名簿・出欠',paper:'研究を読む',story:'ストーリーを作る',prep:'大会を選ぶ',history:'今日の記録',guide:'メニューを組む',poolplan:'水泳メニュー作成',video:'角度を比べる'};
 const courses={
  gym:['筋トレの日',['gym','form','meal','next']],
  swim:['泳ぐ日',['ink','swim','swlog','next']],
  coach:['コーチの日',['ink','poolplan','team','swim']],
  hyrox:['HYROXの日',['hyrox','race','meal','next']],
  stage:['大会の準備',['prep','check','pose','ink']],
  off:['回復の日',['rest','meal','paper','next']],
  call:['審査の練習',['pose','judge','check','story']],
  tempo:['水泳の合図',['random','pulse','swlog','story']],
  short:['記録だけ',['note','history','story']]
 };
 const boxKey='mp-club35',favKey='mp-route35';
 const valid=k=>Object.hasOwn(topics,k);
 const filtered=a=>Array.isArray(a)?[...new Set(a.filter(k=>typeof k==='string'&&valid(k)))].slice(0,8):[];
 function plan(){
  const p=load(boxKey,{}),order=filtered(p?.order);
  if(!order.length||!Number.isInteger(p.d)||p.d<18000||p.d>today())return null;
  return {d:p.d,order,done:filtered(p.done).filter(k=>order.includes(k))};
 }
 const active=p=>p?.order.find(k=>!p.done.includes(k));
 const action=(k,t,c='')=>`<button type="button" class="${c}" data-club35="${k}">${t}</button>`;
 const line=k=>`<svg aria-hidden="true" viewBox="0 0 140 108" class="sport35" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">${k==='gym'?
  '<g transform="rotate(-28 70 54)"><path d="M6 54h128" stroke-width="10"/><path d="M18 39v30m104-30v30" stroke-width="10"/><path d="M31 29v50m78-50v50" stroke-width="13"/><path d="M47 20v68m46-68v68" stroke-width="14"/></g>':
  k==='swim'?'<g stroke-width="8"><path d="M24 62l34-26 24 22M58 36 39 20l-19 8"/><circle cx="92" cy="37" r="10"/><path d="M10 72q14 12 28 0t28 0 28 0 28 0M10 92q14 12 28 0t28 0 28 0 28 0"/></g>':
  '<path stroke-width="12" d="M20 82h77l19-14M32 81l-12-58M55 80 43 23M58 65h36m-40-15h36"/><path stroke-width="5" d="M76 12h50m-30 12h24m-44 0h10"/>'} </svg>`;
 function hero(k){
  const p=plan(),on=p&&p.d===today(),n=on?active(p):null;
  const alt=n?topics[n]:on?'本日の振り返り':modes[k][0];
  return line(k)+`<div class="bar35">${action('room',icon('room',18)+'練習室') }${action(n?'course':on?'progress':'launch-'+k,'<b>'+(on&&n?(p.done.length+1)+' / '+p.order.length+'　':'')+esc(alt)+'</b><span aria-hidden="true">›</span>')}</div>`;
 }
 const art=k=>`<span class="sym35" style="--t35:${modes[k][2]}">${icon(k,26)}</span>`;
 const jump=k=>{
  const b=document.createElement('button');b.type='button';b.hidden=true;b.dataset.tools=k;document.body.append(b);b.click();b.remove();
 };
 function launch(k){
  if(!valid(k))return;
  $('stDialog')?.close();
  const hash={note:'#note',log:'#log',swlog:'#swimtoday',race:'#hytime',team:'#swimteam',poolplan:'#swimmake'}[k];
  if(hash){location.hash=hash;return}
  const tool={form:'motion',next:'next34',rest:'rest',paper:'topics',history:'day32',story:'story',guide:'guide',prep:'stage',video:'manual'}[k];
  if(tool)return jump(tool);
  const api={pulse:()=>window.swim36.open('pulse'),random:()=>window.swim36.open('random'),judge:()=>pose35.open('judge'),gym:()=>window.lift35(),swim:()=>window.swim35.open(),hyrox:()=>window.hyrox35.open(),meal:()=>meal35.open(),pose:()=>pose35.open(),check:()=>pose35.open('check'),ink:()=>ink35.open(today(),desk29.current()==='swim'?3:desk29.current()==='hyrox'?4:0)};
  api[k]?.();
 }
 const coach=(h,t)=>`<div class="hint35"><img src="mochi.png" alt="もちマッチョ"><div><strong>${esc(h)}</strong><p>${esc(t)}</p></div></div>`;
 const dialog=(title,back=true)=>{
  $('stDialog')?.close();$('club35')?.close();
  const d=document.createElement('dialog');d.id='club35';d.setAttribute('aria-label',title);
  d.innerHTML=`<header>${back?action('room','‹ 練習室'):'<span aria-hidden="true">'+icon('room',18)+'</span>'}<b>${title}</b>${action('close','閉じる')}</header><div class="inside35"></div>`;
  document.body.append(d);d.showModal();
  d.onclose=()=>d.remove();const body=d.querySelector('.inside35');
  return {d,body,find:s=>body.querySelector(s)};
 };
 function room(){
  const {body}=dialog('練習室',false),p=plan(),k=desk29.current(),s=active(p);
  const next=p&&p.d===today()?(s?'次は '+topics[s]:'ひと通り完了'):p?'前のコースを再利用':'使う道具を順番に';
  const card=id=>action('launch-'+id,art(id)+'<strong>'+modes[id][0]+(id==='check'?'（会員）':'')+'</strong><small>'+modes[id][1]+'</small>');
  body.innerHTML=`<div class="two35">${action('course',icon('road')+'<b>今日のコース</b><small>'+esc(next)+'</small>','route35')}${action('progress',icon('progress')+'<b>7日間の記録</b><small>振り返りと画像</small>','review35')}</div>
  <button type="button" class="cal36" data-club35="calendar">${icon('progress',18)} 4週間のカレンダーと前期比 <span>›</span></button>
  <p class="label35">音で練習する</p><div class="launch35 calls36">${['pulse','random','pose','judge'].map(card).join('')}</div>
  <p class="label35">競技の練習・準備</p><div class="launch35 compact36">${[k,...['gym','swim','hyrox'].filter(v=>v!==k),'form','ink','meal','check'].map(card).join('')}</div>
  <div class="two35 foot35">${action('launch-note','手書き記録')}${action('tools','すべての機能')}</div>`;
 }
 const message=(root,s)=>{const out=root.querySelector('[role=status]');if(out)out.textContent=s};
 function course(){
  const {body,d,find}=dialog('今日のコース');
  const sport=desk29.current(),now=today();
  const stored=plan();let current=stored,editing=!current,undo=null,copy=filtered(load(favKey,[]));
  const model=dayCoach.model(),rest=model.note.f===4||model.plan==='rest';
  const recommended=rest?'off':Object.hasOwn(courses,sport)?sport:'gym';
  let items=current?.order.slice()||copy.slice();
  if(!items.length)items=courses[recommended][1].slice();
  let selected=current||copy.length?'':recommended,dirty=false,lastStatus='',seen=JSON.stringify(stored);
  function allow(){return !dirty||confirm('コースの編集を保存せず閉じますか？')}
  d.addEventListener('click',e=>{if(e.target.closest('header button')&&!allow())e.stopPropagation()},true);
  d.oncancel=e=>{if(!allow())e.preventDefault()};
  function save(v,desc,prev=current){
   if(now!==today()||JSON.stringify(plan())!==seen){message(body,'日付か保存内容が変わりました。いったん閉じて開き直してください。');return}
   if(!keep(boxKey,v||{})){message(body,'保存できません。空き容量をご確認ください。');return}
   undo=prev;current=v;editing=!v;dirty=false;seen=JSON.stringify(v);lastStatus=desc;
   if(view==='home')drawToday();
   show();
  }
  function show(){
   const status=`<div class="status35" role="status">${esc(lastStatus)}${undo&&!editing?action('undo','戻す'):''}</div>`;
   if(!editing){
    const p=current,n=active(p),old=p.d!==now;
    body.innerHTML=`<div class="step35"><small>${dstr(p.d)}　手順のチェック</small><strong>${p.done.length} <i>/ ${p.order.length}</i></strong><progress value="${p.done.length}" max="${p.order.length}"></progress></div>
    ${status}${old?action('reuse','今日もこの順番で始める','major35'):n?action('launch-'+n,'次へ　'+topics[n]+'　›','major35'):action('progress','7日間を振り返る','major35')}
    <div class="tasks35">${p.order.map((k,i)=>`<div>${action('tick-'+k,`<span>${p.done.includes(k)?'✓':i+1}</span>${topics[k]}`,p.done.includes(k)?'checked35':'')}${action('launch-'+k,'開く')}</div>`).join('')}</div>
    <small>終えた項目は左をタップ。手順のチェックは練習日数に入りません。各記録は開いた先で保存します。</small>
    <div class="two35 foot35">${action('edit','順番・道具を編集')}${action('remove','コースを外す')}</div>`;
    for(const el of body.querySelectorAll('[data-club35^="tick-"]')){el.setAttribute('aria-pressed',el.classList.contains('checked35'));if(old)el.disabled=true}
    return;
   }
   const opts=Object.keys(courses);
   body.innerHTML=coach(selected==='mine'?'いつもの順番でいこう':selected?courses[selected][0]+'の準備をしよう':copy.length?'保存した順番を使えるよ':'自分で使う道具を選んでね','よく使う道具をひとまとめに。ホームから進み具合を確認できます。')+
    `<div class="picks35">${opts.map(k=>action('preset-'+k,courses[k][0],selected===k?'picked35':'')).join('')}${copy.length?action('preset-mine','★ いつもの順番',selected==='mine'?'picked35':''):''}</div>
    ${status}<strong>使う順番　${items.length} / 8</strong>
    <div class="tasks35 order35">${items.map((k,i)=>`<div><b>${i+1}　${topics[k]}</b>${action('up-'+i,'↑')+action('down-'+i,'↓')+action('del-'+i,'×')}</div>`).join('')}</div>
    <details id="more35"><summary>道具を追加する</summary><div class="picks35">${Object.entries(topics).filter(([k])=>!items.includes(k)).map(([k,t])=>action('add-'+k,'＋ '+t)).join('')}</div></details>
    ${action('apply',current?.d===now?'チェックを引き継いで保存':'今日のホームに置く','major35')}
    <div class="two35 foot35">${action('fav','★ 順番を保存')}${copy.length?action('unfav','保存した順番を消す'):''}${current?action('cancel','編集をやめる'):''}</div>
    <small>1日1コース。「順番を保存」で別の日にも再利用できます。会員機能を使うには連携が必要です。</small>`;
   for(const el of body.querySelectorAll('.order35 button')){
    const [a,j]=el.dataset.club35.split('-');el.setAttribute('aria-label',topics[items[j]]+{up:'を上へ',down:'を下へ',del:'を外す'}[a]);
    el.disabled=(a==='up'&&j==='0')||(a==='down'&&+j===items.length-1);
   }
   for(const el of body.querySelectorAll('[data-club35^="add-"]'))el.disabled=items.length===8;
   find('[data-club35=apply]').disabled=find('[data-club35=fav]').disabled=!items.length;
  }
  body.onclick=e=>{
   const v=e.target.closest('[data-club35]')?.dataset.club35;if(!v)return;
   const [a,z]=v.split('-'),j=+z;lastStatus='';
   if(a==='tick'&&current?.d===now&&current.order.includes(z)){
    const old=current.done.includes(z);
    return save({...current,done:old?current.done.filter(k=>k!==z):[...current.done,z]},old?'チェックを外しました。':'「'+topics[z]+'」をチェック。');
   }
   if(a==='undo'&&undo)return save(undo,'元に戻しました。',null);
   if(a==='reuse')return save({...current,d:now,done:[]},'今日のコースにしました。');
   if(a==='remove'){
    if(confirm('コースを外しますか？ 保存済みの練習記録は残ります。'))save(null,'コースを外しました。',null);
    return;
   }
   if(a==='edit'){editing=true;items=current.order.slice();selected=''}
   else if(a==='cancel'){editing=false;dirty=false}
   else if(a==='apply'&&items.length)return save({d:now,order:items.slice(),done:current?.d===now?current.done.filter(k=>items.includes(k)):[]},'ホームに設定しました。');
   else if(a==='fav'||a==='unfav'){
    if(a==='unfav'&&!confirm('いつもの順番を削除しますか？ 今日の手順は残ります。'))return;
    const pick=a==='fav'?items.slice():[];
    if(!keep(favKey,pick))return message(body,'保存できませんでした。');
    copy=pick;lastStatus=copy.length?'次回から「いつもの順番」で呼び出せます。':'保存した順番を消しました。';
   }else if(['preset','up','down','del','add'].includes(a)){
    dirty=true;selected='';
    if(a==='preset'){selected=z;items=(z==='mine'?copy:courses[z][1]).slice()}
    else if(a==='add'&&items.length<8&&valid(z)&&!items.includes(z))items.push(z);
    else if(a==='del')items.splice(j,1);
    else if(a==='up'||a==='down'){const i=j+(a==='up'?-1:1);if(items[i])[items[i],items[j]]=[items[j],items[i]]}
   }else return;
   show();if(a==='add')find('#more35').open=true;
  };
  show();
 }

 const sports=['gym','swim','hyrox'];
 const names=['筋トレ','水泳','HYROX'];
 function read(end,entries=logs(),races=hyLogs()){
  const days=Array.from({length:7},(_,i)=>({d:end-6+i,seen:[false,false,false],v:[0,0,0]}));
  for(const a of entries){
   const x=days[a.d-end+6];if(!x||!isWork(a))continue;
   if(a.k==='g'){x.seen[0]=true;x.v[0]+=a.x.reduce((n,[,sets])=>n+real(sets).length,0)}
   if(a.k==='s'){x.seen[1]=true;x.v[1]+=Number(a.dist)||0}
  }
  for(const a of races){
   const x=days[a.d-end+6];if(!x)continue;
   x.seen[2]=true;x.v[2]+=a.t;
  }
  const trained=days.filter(x=>x.seen.some(Boolean));
  return {days,trained,n:trained.length,counts:sports.map((_,i)=>days.filter(x=>x.seen[i]).length),value:sports.map((_,i)=>days.reduce((n,x)=>n+x.v[i],0))};
 }
 const amt=(i,x)=>!x?'—':i===2?hyC(Math.round(x)):x.toLocaleString('ja-JP')+(i?' m':' セット');
 const span=end=>isoOf(end-6).replaceAll('-','.')+'  —  '+isoOf(end).replaceAll('-','.');
 function poster(canvas,w,light,tag){
  const ctx=canvas.getContext('2d'),ink=light?'#10272d':'#f5f7ef',bg=light?'#f9f8ef':'#102128',sub=light?'#37505a':'#b7c5c9',
   pop=light?'#0b6855':'#fcdc48',panel=light?'#e7ece7':'#203841',colors=light?['#a65b06','#126499','#b04b32']:['#ffdd61','#91e6fa','#ffad81'];
  const block=(x,y,width,height,color,r=0)=>{
   ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,width,height,r);else ctx.rect(x,y,width,height);
   ctx.fillStyle=color;ctx.fill();
  };
  const txt=(s,x,y,h,c=ink,weight=700,a='left',max=930)=>{
   ctx.font=weight+' '+h+'px system-ui,sans-serif';ctx.fillStyle=c;ctx.textAlign=a;ctx.fillText(s,x,y,max);
  };
  ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1920);
  for(let i=0;i<5;i++){ctx.lineWidth=18;ctx.strokeStyle=panel;ctx.beginPath();ctx.arc(1030,164,192+i*41,0,Math.PI*2);ctx.stroke()}
  txt('MUSCLE PAPER',78,197,38,pop,900);
  txt('TRAINING WEEK',72,310,92,ink,950);
  txt(span(w.days[6].d),80,385,40,sub,620);
  txt(w.n.toString(),65,770,390,pop,950);
  txt('/ 7',360,759,131,ink,800);txt('練習した日',992,752,44,sub,700,'right');
  const dayname='日月火水木金土';
  for(const [i,day] of w.days.entries()){
   const x=80+i*134;block(x,848,111,173,panel,26);
   txt(dayname[new Date(day.d*864e5).getUTCDay()],x+55,909,34,ink,700,'center');
   day.seen.forEach((v,j)=>block(x+16+j*29,950,22,29,v?colors[j]:bg,11));
  }
  for(let i=0;i<3;i++){
   const y=1094+i*161;
   block(80,y,920,139,panel,25);
   block(106,y+36,14,67,colors[i],7);
   txt(names[i],150,y+87,49,ink,790);
   txt(w.counts[i]+'日',405,y+86,36,sub,630);
   txt(amt(i,w.value[i]),958,y+91,54,ink,850,'right',415);
  }
  txt(tag||'積み重ねた、私の7日間。',78,1672,52,ink,850);
  txt('musclepaper.github.io',80,1755,33,pop,700);
 }
 function progress(){
  const {body,find}=dialog('7日間の記録');let end=today(),light=false,tag='';
  function show(){
   const w=read(end),prev=read(end-7),gap=w.n-prev.n;
   const main=names.filter((_,i)=>w.counts[i]===Math.max(...w.counts)&&w.counts[i]>0);
   const text=w.n?main.join('・')+'の記録が多い週だね。'+(gap>0?'前の7日間より記録日が'+gap+'日増えたよ。':gap<0?'前の7日間より記録日が'+(-gap)+'日少なかったよ。':'前の7日間と同じ日数だよ。')+'振り返りたい日を下から選んでね。':'この7日間は練習の記録が見つからないよ。スタートした日から一緒に振り返ろう。';
   body.innerHTML=`<div class="range35">${action('prev','‹')}<label>${span(end)}<input aria-label="集計の最終日" type="date" min="2019-05-01" max="${isoOf(today())}" value="${isoOf(end)}"></label>${action('next','›')}</div>
   <div class="stats35"><strong>${w.n}<small> / 7 日</small></strong>${action('this','今日まで')}<div>${sports.map((k,i)=>`<div><small>${names[i]}　${w.counts[i]}日</small><b>${amt(i,w.value[i])}</b></div>`).join('')}</div></div>
   ${coach('もちマッチョと振り返る',text)}
   <div class="tasks35">${[...w.trained].reverse().map(x=>`<button type="button" data-tools="day32" data-d32="${x.d}">${dstr(x.d)}　${names.filter((n,i)=>x.seen[i]).join('・')}　›</button>`).join('')}</div>
   <small>同日複数は1日。アップを除くセット数、水泳距離、HYROXの合計時間。水泳タイムだけの入力や手順のチェックは含みません。— は量の記録なし。</small>
   ${w.n?'':'<div class="two35">'+action('launch-log','筋トレを記録')+action('launch-swlog','水泳を記録')+'</div>'}
   <details id="week35art"><summary>7日間をストーリーにする</summary><canvas width="1080" height="1920"></canvas>
    <input maxlength="32" type="text" value="${esc(tag)}" aria-label="ストーリーに入れる一言" placeholder="画像に一言添える（任意）">
    <div class="two35">${action('change',light?'夜の配色':'昼の配色')}${action('pic','画像を保存')}</div>
    <small>日付・競技別の集計とここに入れた一言だけが画像に入ります。自動投稿はしません。</small><p role="status"></p>
   </details><div class="two35 foot35">${action('calendar','4週間の記録')}${action('launch-next','次の一言')}</div><div class="foot35">${action('course','今日のコース')}</div>`;
   const canvas=find('canvas'),draw=()=>poster(canvas,w,light,tag);
   const input=find('input[type=date]');
   input.onchange=()=>{const x=dayOf(input.value);if(Number.isInteger(x)&&x>=18023&&x<=today()){end=x;show()}else input.value=isoOf(end)};
   find('[data-club35=prev]').disabled=end-7<18023;
   find('[data-club35=next]').disabled=end>=today();
   find('[data-club35=prev]').setAttribute('aria-label','前の7日間');find('[data-club35=next]').setAttribute('aria-label','次の7日間');
   find('details').ontoggle=()=>{if(find('details').open)draw()};
   find('input[type=text]').oninput=e=>{tag=e.target.value;draw()};
   body.onclick=e=>{
    const a=e.target.closest('[data-club35]')?.dataset.club35;
    if(['next','prev','this'].includes(a)){
     end=a==='this'?today():Math.min(end+(a==='next'?7:-7),today());tag='';return show();
    }
    if(a==='change'){light=!light;draw();find('[data-club35=change]').textContent=light?'夜の配色':'昼の配色'}
    if(a==='pic'){
     draw();
     const date=isoOf(end);
     canvas.toBlob(blob=>{
      if(!blob)return message(body,'作成できませんでした。');
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='week-'+date+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),45000);
      message(body,'保存画面が出ないときは画像を長押ししてください。');
     });
    }
   };
  }
  show();
 }
 const tools=[
  ['room','練習室','新機能 新しい 今日の機能 体験'],
  ['course','今日のコース','今日の手順 もちマッチョ ルーティン'],
  ['progress','7日間の記録','週間 週 ストーリー 集計 画像 ハイライト'],
  ['launch-gym','前回に挑戦','筋トレ 前回 挑戦 ベンチ 記録'],
  ['launch-swim','ペースクロック','水泳 出発 スイム サークル 時計 練習を再生'],
  ['launch-hyrox','切り替え練習','ハイロックス HYROX ペア トランジション'],
  ['launch-ink','作戦ノート','自由 手書き 図 スケッチ 罫線 方眼 プール'],
  ['launch-meal','次の一食','食事 食べる 食品 組み合わせ'],
  ['launch-pose','ポージング','大会 ポーズ 会員'],
  ['launch-check','大会前の確認','体 大会 チェックイン 会員'],
  ['launch-pulse','水泳の合図音','一定間隔 定期的 ビープ テンポ'],
  ['launch-random','水泳のランダム合図','水泳 タイミング 反応'],
  ['launch-judge','抜き打ち審査リハーサル','ポージング 音声 大会 会員'],
  ['calendar','4週間のカレンダー','28日間 記録 ストーリー 集計 前期比']
 ];
 const extra=tools.map(([k,t,q])=>['c35-'+k,t,q]);
 function open(k){
  const prev=$('club35');
  if(prev){prev.close();prev.remove()}
  if(k==='room')room();
  if(k==='course')course();
  if(k==='progress')progress();
  if(k==='calendar')deck36.calendar(dialog,read,amt);
  if(k==='tools')jump('hub');
  if(k.startsWith('launch-'))launch(k.slice(7));
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-club35],[data-tools^="c35-"]');
  if(b){
   const k=b.dataset.club35||b.dataset.tools.slice(4);
   if(k.startsWith('launch-')||['room','course','progress','calendar','tools','close'].includes(k))open(k);
  }else if(e.target.closest('#club35 [data-tools]'))$('club35')?.close();
 });
 function help(q){
  const k=/抜き打ち|審査リハ|ランダム.*ポーズ|ポーズ.*ランダム/.test(q)?'launch-judge':/ランダム.*(合図|出発|スタート|水泳)|水泳.*ランダム/.test(q)?'launch-random':/(泳|スイム|プール).*(ピー|合図|ビープ|テンポ)|定期.*合図/.test(q)?'launch-pulse':/(4週|４週|28日).*(集計|カレンダー|記録|画像)|練習カレンダー/.test(q)?'calendar':/ペースクロック|練習を再生/.test(q)?'launch-swim':/作戦ノート|図を描/.test(q)?'launch-ink':/今日のコース|練習の手順/.test(q)?'course':/ポージング/.test(q)?'launch-pose':/次の一食/.test(q)?'launch-meal':/練習室|どんな新機能/.test(q)?'room':/今週.*(画像|ストーリー)|週間.*(画像|ストーリー)/.test(q)?'progress':'';
  if(!k)return '';
  return '<h3>'+tools.find(x=>x[0]===k)[1]+'</h3><p>'+({
   course:'今日やる順に道具を並べて、ホームに最初の一つを置こう。終えたら順にチェックできます。',
   room:'筋トレ・水泳・HYROXの練習から、食事や大会の準備までここから選べます。',
   progress:'7日間で記録した日と練習量を振り返って、縦長の画像を作れます。',
   'launch-meal':'いつもの食品を組み合わせ、1日分に足したときの変化を見てみよう。',
   'launch-ink':'プールやセット表を選んで、線や矢印で作戦を残せるよ。',
   'launch-pose':'会員は自分のポーズを並べて端末の声で掛け声を聞けます。先に音を試してね。',
   'launch-judge':'会員向けのポージング練習。順番を知らずに掛け声に合わせる練習ができます。大会の進行は主催者の案内も確認してね。',
   'launch-pulse':'間隔を決めて、端末で合図音を試してから始めよう。画面を開いたまま使ってね。',
   'launch-random':'合図までの時間に幅を持たせて練習しよう。周りの安全を確かめてね。',
   calendar:'競技を選ぶと前の28日間との差が分かります。カレンダーの日付から記録に戻れます。',
   'launch-swim':'練習内容を入れて、次の出発までを大きな時計で確認しよう。'
  })[k]+'</p>'+action(k,'開く','btn main');
 }
 return {hero,extra,help,open};
})();
