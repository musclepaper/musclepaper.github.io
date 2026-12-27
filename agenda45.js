// 保存するのは予定だけ。実績は毎回、各競技の記録から集計する。
const agenda45=(()=>{
 const key='mp-agenda45', names={g:'筋トレ',s:'水泳',h:'HYROX',r:'休養'},sports=Object.keys(names);
 const route={g:'#log',s:'#swimtoday',h:'#hytime'},unit={g:'組',s:'m',h:'件',r:''};
 const cap={g:500,s:50000,h:50,r:0},integer=Number.isInteger;
 const valid=d=>integer(d)&&d>=18000&&d<=40000;
 const day=d=>d-wdOf(d),week=d=>Array.from({length:7},(_,i)=>day(d)+i);
 const date=d=>isoOf(d).slice(5).replace('-','/'),label=d=>date(d)+'（'+'月火水木金土日'[wdOf(d)]+'）';
 const range=d=>date(day(d))+' 〜 '+date(day(d)+6),id=x=>x.d+'-'+x.k;
 const hm=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 const clock=x=>x.a===-1?'':hm(x.a)+(x.m?'–'+(x.a+x.m>=1440?'翌':'')+hm((x.a+x.m)%1440):'');
 const duration=sec=>{const v=Math.round(sec);return (Math.floor(v/60)?Math.floor(v/60)+'分':'')+(v%60?v%60+'秒':v?'':'0分')};
 const parts=x=>[clock(x),x.m?x.m+'分':'',x.v?x.v+unit[x.k]:''].filter(Boolean).join(' ・ ');
 const word=x=>names[x.k]+(x.n?'　'+x.n:'');
 const btn=(key,t,v='',cl='',on,disabled=false)=>`<button type="button" data-a45="${key}" data-arg="${esc(v)}" class="${cl}" ${on==null?'':'aria-pressed="'+on+'"'} ${disabled?'disabled':''}>${esc(t)}</button>`;
 const b=(k,t,v='')=>btn(k,t,v,'a45go');
 const wide=(k,t,v='')=>btn(k,t,v,'a45full');
 const empty=(d,k)=>({d,k,a:-1,m:0,v:0,n:'',skip:false});
 function check(xs){
  if(!Array.isArray(xs)||xs.length>1200||xs.some(x=>!x||!valid(x.d)||!sports.includes(x.k)||!integer(x.m)||x.m<0||x.m>720||
   !integer(x.a)||x.a< -1||x.a>=1440||!integer(x.v)||x.v<0||x.v>cap[x.k]||typeof x.n!=='string'||x.n.length>56||typeof x.skip!=='boolean'||x.k==='r'&&(x.m||x.v||x.a!==-1)))return false;
  return new Set(xs.map(id)).size===xs.length;
 }
 function read(){
  const raw=localStorage.getItem(key),xs=raw===null?[]:JSON.parse(raw);
  if(!check(xs))throw Error('invalid');
  return {raw,xs};
 }
 function conflict(x,y){
  if(x.skip||y.skip)return false;
  if(x.k==='r'||y.k==='r')return x.d===y.d;
  if(x.a<0||y.a<0)return false;
  const p=x.d*1440+x.a,q=y.d*1440+y.a;
  return p<q+Math.max(y.m,1)&&q<p+Math.max(x.m,1);
 }
 // 時間ときつさの別記録や、単独のタイム測定を重複計上しない。
 function actual(start){
  const m=new Map(),end=Math.min(today(),start+6);
  function add(d,k,n,sec){
   if(d<start||d>end)return;
   const key=d+'-'+k,x=m.get(key)||{d,k,v:0,s:0,count:0,missing:0,noDist:false};
   if(k==='s'&&!(n>0))x.noDist=true;
   if(Number.isFinite(n)&&n>0)x.v+=n;
   x.count++;
   if(sec>0&&Number.isFinite(sec))x.s+=sec;else if(k!=='r')x.missing++;
   m.set(key,x);
  }
  for(const l of logs()){
   if(l.d<start||l.d>end||!isWork(l))continue;
   if(l.k==='g')add(l.d,'g',l.x.reduce((s,e)=>s+real(e[1]).length,0),60*l.t);
   if(l.k==='s')add(l.d,'s',l.dist||0,60*l.t);
  }
  for(const l of hyLogs())add(l.d,'h',1,l.t);
  const diary=personal30.diaries();
  for(let d=start;d<=end;d++)if(diary[d]?.rest40===true)add(d,'r',0,null);
  return m;
 }
 const metrics=r=>r.k==='r'?'休養の記録':[r.v||r.k==='g'?r.v+unit[r.k]:'',r.noDist?'距離未入力あり':'',r.s>0?duration(r.s):'',r.missing?'時間未入力'+(r.count>1?r.missing+'件':''):''].filter(Boolean).join(' ・ ');
 const sequence=xs=>xs.slice().sort((x,y)=>x.d-y.d||(x.a<0?1441:x.a)-(y.a<0?1441:y.a)||sports.indexOf(x.k)-sports.indexOf(y.k));
 const inWeek=(xs,d)=>sequence(xs.filter(x=>day(x.d)===day(d)));
 // 任意の端末内ファイル。名前・メモ・実績は含めない。予定時刻は現地時刻。
 function calendar(xs){
  const date8=d=>isoOf(d).replaceAll('-',''),stamp=new Date().toISOString().split('.')[0].replace(/[-:]/g,'')+'Z';
  const list=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Muscle Paper//Practice//JA','CALSCALE:GREGORIAN'];
  const dt=n=>date8(Math.floor(n/1440))+'T'+hm(n%1440).replace(':','')+'00';
  for(const x of sequence(xs)){
   if(x.skip)continue;
   list.push('BEGIN:VEVENT','UID:practice-'+id(x)+'@musclepaper.github.io','DTSTAMP:'+stamp,'SUMMARY:'+names[x.k]);
   if(x.a<0)list.push('DTSTART;VALUE=DATE:'+date8(x.d),'DTEND;VALUE=DATE:'+date8(x.d+1),'TRANSP:TRANSPARENT');
   else{const n=x.d*1440+x.a;list.push('DTSTART:'+dt(n));if(x.m)list.push('DTEND:'+dt(n+x.m))}
   list.push('END:VEVENT');
  }
  return list.concat('END:VCALENDAR','').join('\r\n');
 }
 function home(){
  let xs=[];
  try{xs=read().xs}catch{}
  const now=today(),next=sequence(xs.filter(x=>!x.skip&&x.d>=now))[0];
  const title=next?(next.d===now?'今日':label(next.d))+'の予定　'+names[next.k]+(next.a===-1?'':' '+hm(next.a))+(xs.some(y=>y!==next&&!y.skip&&y.d===next.d)?' ほか':''):'練習の予定と実績';
  return '<button class="long36" data-a45home type="button" data-tools="agenda45" data-d32="'+(next?.d??now)+'">'+esc(title)+'　›</button>';
 }
 let chosen;
 const start=d=>{chosen=valid(d)?d:today()};
 function open(body,dispose){
  if(!valid(chosen))start();
  const box=body.closest('dialog'),q=s=>body.querySelector(s);
  let saved,undo=null,edit=null,mode='week',filter='all',modeCopy='plan',target,source,opts,preview,err='',message='',sourceKey='';
  const readAgain=()=>{try{saved=read()}catch{saved=null}};
  readAgain();
  function warn(text){
   const el=q('#ag45warning');
   if(el){el.textContent=text;el.scrollIntoView({block:'nearest'})}
  }
  function current(){
   try{if(localStorage.getItem(key)===saved.raw)return true}catch{}
   err='別画面で予定が変わったか、保存先を読み取れません。入力を確認してから読み直してください。';warn(err);q('#a45refresh').hidden=false;return false;
  }
  function commit(next,msg,d,back=false){
   if(!saved||!current())return;
   if(!check(next))return warn('同じ日の同じ競技は1つ、予定は全体で1,200件までです。日付や入力も確認してください。');
   try{
    const raw=JSON.stringify(next);
    localStorage.setItem(key,raw);
    undo=back?null:{xs:saved.xs,d:chosen};
    saved={raw,xs:next};
   }catch{return warn('この端末に保存できませんでした。空き容量やブラウザの設定を確認してください。')}
   const hint=document.querySelector('[data-a45home]');
   if(hint)hint.outerHTML=home();
   message=msg;err='';filter='all';mode='week';edit=null;chosen=d;draw();
  }
  function weekData(d){
   const plans=inWeek(saved.xs,d),done=actual(day(d));
   const rows=week(d).map(n=>{
    const entries=plans.filter(x=>x.d===n),hits=[...done.values()].filter(x=>x.d===n);
    const active=entries.filter(x=>!x.skip),more=hits.filter(x=>!active.some(p=>p.k===x.k));
    const pending=active.filter(p=>!done.has(id(p))),count=active.length-pending.length;
    const off=hits.some(x=>x.k==='r')&&hits.length>1||active.some(x=>x.k==='r')&&hits.some(x=>x.k!=='r')||active.some(x=>x.k!=='r')&&hits.some(x=>x.k==='r');
    return {n,entries,hits,pending,more,count,off};
   });
   const active=plans.filter(p=>!p.skip),hits=[...done.values()],count=active.filter(p=>done.has(id(p))).length;
   const late=rows.filter(r=>r.n<today()&&r.pending.length).length;
   return {plans,done,rows,count,active,hits,late};
  }
  const header=(t,extra=btn('cancel','予定表へ'))=>`<div class="a45title"><h2>${t}</h2>${extra}</div>`;
  const details=(text,content)=>`<details><summary>${text}</summary>${content}</details>`;
  const chooseDate=(id,d)=>`<input id="${id}" type="date" aria-label="日付" value="${valid(d)?isoOf(d):''}" min="${isoOf(18000)}" max="${isoOf(40000)}">`;
  const explain=()=>details('集計のしくみ','<p>同じ開始日・同じ競技の記録があれば「記録あり」。中身や目標の達成は問いません。見送りは予定数に含めず、実績は予定外として残します。</p><p>筋トレはアップを除く組数。水泳は単独のタイム・効率測定を除きます。HYROXは練習と大会の件数と時間。休養は休養日の印を参照します。きつさの別記録は合算しません。</p><p>この予定表は同じブラウザに保存します。練習履歴やマイセットの曜日設定は変更しません。</p>');
  function schedule(){
   const now=today(),{done,rows,count,active,hits,late}=weekData(chosen);
   const total=active.reduce((a,x)=>a+x.m,0),missing=active.filter(x=>!x.m&&x.k!=='r').length;
   const recorded=hits.reduce((a,x)=>a+x.s,0),unknown=hits.reduce((a,x)=>a+x.missing,0);
   const at=rows.find(x=>x.n===chosen);
   const counts=`<div class="a45box"><div class="a45title"><b>${range(chosen)}</b>${btn('today','今週へ')}</div>
    <strong>${active.length?'記録あり '+count+' / '+active.length+' 枠':hits.length?'記録がある日　'+rows.filter(x=>x.hits.length).length+'日':'最初の予定を入れよう'}</strong>
    <small>${active.length||hits.length?'予定 '+total+'分'+(missing?' ＋ 未入力'+missing+'枠':'')+'　／　記録 '+(recorded||!unknown?duration(recorded):'')+(unknown?(recorded?' ＋ ':'')+'時間未入力'+unknown+'件':''):'日付を選び、競技や時間を決めます。'}</small>
   </div>`;
   const days=rows.map(r=>{
    const flag=r.off?'確認':r.count?r.pending.length?'一部':'記録':r.more.length?'予定外':r.pending.length?r.n<now?'未記録':'予定':r.entries.length?'見送り':'';
    return `<button data-a45="date" data-arg="${r.n}" aria-label="${label(r.n)} ${flag}" aria-pressed="${r.n===chosen}" class="${r.n===now?'now':''}" ${valid(r.n)?'':'disabled'}><small>${'月火水木金土日'[wdOf(r.n)]}</small><b>${+isoOf(r.n).slice(-2)}</b><em>${flag||'・'}</em></button>`;
   }).join('');
   const moreLink=at.n<=now?`<button type="button" data-tools="day32" data-d32="${at.n}">この日の記録 ›</button>`:'';
   function item(p){
    const hit=done.get(id(p)),matched=hit&&!p.skip;
    const missing=at.n<now&&!p.skip&&!hit;
    const clash=saved.xs.some(o=>o!==p&&conflict(p,o));
    let delta='';
    if(matched&&p.v&&p.k!=='r'&&!hit.noDist){
     const diff=hit.v-p.v;delta='　'+(diff===0?'予定量と同じ':(diff>0?'+':'−')+Math.abs(diff)+unit[p.k]);
    }
    return `<article class="a45item"><div class="a45title"><b>${esc(word(p))}</b><span>${p.skip?'見送り':matched?'記録あり':missing?'記録なし':'予定'}</span></div>
     ${parts(p)?'<div>予定　'+parts(p)+'</div>':''}
     ${matched?'<div class="a45actual">記録　'+metrics(hit)+delta+'</div>':''}
     ${clash?'<small class="a45warn">ほかの予定と重なっています。</small>':''}
     <div class="a45actions">${btn('edit','編集・移動',id(p))}
      ${!p.skip&&at.n===now&&!matched&&route[p.k]?'<a href="'+route[p.k]+'">'+names[p.k]+'を記録 ›</a>':''}
      ${missing?btn('defer','今日以降へ',id(p)):''}
      ${!matched?btn('skip',p.skip?'予定に戻す':'見送る',id(p)):''}
     </div></article>`;
   }
   const unplanned=at.more.map(x=>`<p class="a45plain">予定外　<b>${names[x.k]}</b>　${metrics(x)}</p>`).join('');
   const detail=`<section class="a45detail"><div class="a45title"><b>${label(at.n)}${at.n===now?' 今日':''}</b>${moreLink}</div>
    ${at.off?'<p class="a45warn">練習と休養が重なっています。予定や記録を確認してください。</p>':''}
    ${at.entries.map(item).join('')}${unplanned}
    ${!at.entries.length&&!at.hits.length?'<p>この日の予定はありません。</p>':''}
    ${at.entries.length<4?b('add','＋ 予定を入れる'):''}
   </section>`;
   const stat=sports.map(k=>{
    const ps=active.filter(x=>x.k===k),hs=hits.filter(x=>x.k===k);
    if(!ps.length&&!hs.length)return '';
    const sum=zs=>zs.reduce((t,x)=>t+x.v,0);
    return `<div class="a45stat"><b>${names[k]}</b><span>予定 ${ps.length}日 ・ 記録 ${hs.length}日</span>
     ${k==='r'?'':'<small>量の予定 '+(sum(ps)?sum(ps)+unit[k]:'—')+(ps.some(x=>!x.v)?'（未入力あり）':'')+' ／ 記録 '+(hs.length?sum(hs)+unit[k]:'—')+(k==='s'&&hs.some(x=>x.noDist)?'（距離未入力あり）':'')+'</small>'}</div>`;
   }).join('');
   const weekRows=rows.filter(r=>filter==='late'?r.n<now&&r.pending.length:filter==='extra'?r.more.length:true).map(r=>{
    const summary=r.entries.map(x=>(x.skip?'見送り ':done.has(id(x))?'✓ ':'')+names[x.k]+(x.m?' '+x.m+'分':'')).concat(r.more.map(x=>'＋'+names[x.k]));
    return btn('date',label(r.n)+'　'+(summary.join(' ・ ')||'—'),r.n,'a45row',r.n===chosen,!valid(r.n));
   }).join('');
   if(mode==='summary')return header('1週間の内訳')+counts+stat+
    '<div class="a45buttons">'+[['all','すべて'],['late','過去の未記録'],['extra','予定外']].map(([v,t])=>btn('filter',t,v,'',filter===v)).join('')+'</div>'+
    '<small>✓ 記録あり　＋ 予定外　／　押すとその日へ</small>'+(weekRows||'<p>該当する日がありません。</p>')+explain();
   return header('練習の予定と実績',undo?btn('undo','直前を戻す'):'')+counts+
    `<div class="a45nav">${btn('prev','前週','', '',null,!valid(chosen-7))}${chooseDate('a45date',chosen)}${btn('next','翌週','','',null,!valid(chosen+7))}</div>
     <div class="a45days">${days}</div>${detail}
     ${wide('summary','1週間の内訳'+(late?' ・ 未記録 '+late+'日':'')+'　›')}
     <div class="a45buttons">${btn('copy','週ごとに写す')}${btn('export','カレンダー用に保存','','',null,!active.length)}</div>
     ${explain()}`;
  }
  const getDate=k=>{const s=q('#'+k).value,n=dayOf(s);return valid(n)&&s===isoOf(n)?n:NaN};
  function draftEditor(){
   const {x,was}=edit,rest=x.k==='r';
   return header(was?'予定を直す':'予定を入れる')+
    `<div class="a45buttons">${sports.map(k=>btn('sport',names[k],k,'',x.k===k)).join('')}</div>
     <label>日付　${chooseDate('a45d',x.d)}</label>
     <label>ひとこと（任意）<input type="text" id="a45n" maxlength="56" value="${esc(x.n)}" placeholder="${rest?'休養日のメモ':'例　アップとメイン'}"></label>
     ${rest?'<p>休養日の予定を作ります。実績は休養日の印から読み取ります。</p>':`<div class="a45fields"><label>開始（任意）<input id="a45a" type="time" value="${x.a<0?'':hm(x.a)}"></label>
      <label>時間（分）<input id="a45m" type="number" inputmode="numeric" min="1" max="720" placeholder="任意" value="${x.m||''}"></label></div>
     <div class="a45buttons">${[30,45,60,90,120].map(n=>btn('minutes',n+'分',n)).join('')}</div>
     <label>${({g:'本番セット数（アップを除く）',s:'泳ぐ距離（m）',h:'記録する練習・大会の件数'})[x.k]}<input id="a45v" type="number" inputmode="numeric" min="1" max="${cap[x.k]}" value="${x.v||''}" placeholder="任意"></label>`}
     ${rest||x.skip?'':slots()}
     <div id="a45preview"  aria-live="polite"></div>
     ${was?'<small>日付や競技を変えると予定だけ移動します。履歴には影響しません。</small>':''}
     ${b('save',was?'予定を更新':'予定を保存')}
     ${was?'<div class="a45buttons">'+btn('duplicate','別の日に複製')+btn('remove','予定を削除')+'</div>':''}`;
  }
  function slots(){
   return `<details id="a45times"><summary>空き時間を探す　／　7日間</summary>
    <small>この予定表だけを使います。選択日から7日間のうち、過去・同じ競技の予定・休養・時間未定の日を除きます。前日から日付をまたぐ予定も考慮します。</small>
    <div class="a45fields"><label>練習できる時間<input id="a45early" aria-label="最早開始" type="time" value="07:00"></label>
    <label>終了の上限<input id="a45late" aria-label="最終終了" type="time" value="22:00"></label></div>
    <label>他の予定との間隔（分）<input id="a45gap" type="number" min="0" max="180" inputmode="numeric" value="15"></label>
    <small>同日内で最初と最後の開始候補を表示。ボタンを押すと日付と開始だけが変わります。</small>
    <div id="a45found" aria-live="polite"></div>
   </details>`;
  }
  function suggest(){
   const panel=q('#a45times');
   if(!panel?.open)return;
   const out=q('#a45found'),{x,was}=edit;
   const t=id=>{const s=q(id).value;return s?+s.slice(0,2)*60+ +s.slice(3,5):NaN};
   const gapInput=q('#a45gap'),gap=gapInput.valueAsNumber;
   const a=t('#a45early'),z=t('#a45late');
   if(!valid(x.d)||!integer(x.m)||x.m<1||x.m>720){out.textContent='日付と練習時間を先に入れてください。';return}
   if(!integer(a)||!integer(z)||a>=z||!integer(gap)||!gapInput.validity.valid){
    out.textContent='開始と終了は同じ日で、間隔は0〜180分の整数にしてください。';return;
   }
   const other=saved.xs.filter(y=>y!==was&&!y.skip);
   const taken=other.filter(y=>y.a>=0&&y.m>0).map(y=>{
    const n=y.d*1440+y.a;return [n-gap,n+y.m+gap];
   }).sort((u,v)=>u[0]-v[0]);
   const now=new Date(),rows=[];
   for(let d=x.d;d<x.d+7&&valid(d);d++){
    if(d<today()||other.some(y=>y.d===d&&(y.k==='r'||y.a<0||!y.m))||saved.xs.some(y=>y!==was&&y.d===d&&y.k===x.k))continue;
    const base=d*1440;
    let cursor=base+Math.max(a,d===today()?now.getHours()*60+now.getMinutes()+1:0);
    const end=base+z,free=[];
    for(const [l,r] of taken){
     if(l>=end)break;
     if(r<=cursor)continue;
     if(l-cursor>=x.m)free.push(cursor,l-x.m);
     cursor=Math.max(cursor,r);
    }
    if(end-cursor>=x.m)free.push(cursor,end-x.m);
    if(free.length){
     const starts=[...new Set([free[0],free.at(-1)])];
     rows.push('<div class="a45slot"><b>'+label(d)+'</b>'+starts.map(n=>btn('slot',hm(n-base),n)).join('')+'</div>');
    }
   }
   out.innerHTML=rows.join('')||'<p>今日以降で条件に合う枠がありません。日付や時間帯を変えてください。</p>';
  }
  function update(){
   const {x,was}=edit,t=q('#a45a')?.value;
   x.d=getDate('a45d');x.n=q('#a45n').value;
   x.a=t?+t.slice(0,2)*60 + +t.slice(3,5):-1;
   const number=k=>{const el=q('#a45'+k);return !el?0:!el.validity.valid?NaN:!el.value?0:/^\d+$/.test(el.value)?+el.value:NaN};
   x.m=number('m');x.v=number('v');
   const other=saved.xs.filter(y=>y!==was);
   const bad=!valid(x.d)?'日付を確認してください。':other.some(y=>id(y)===id(x))?'同じ日にこの競技の予定があります。日付を変えるか、予定表から編集してください。':
    !integer(x.m)?'時間は1〜720分の整数、または空欄にしてください。':!integer(x.v)?'量は1〜'+cap[x.k]+'の整数、または空欄にしてください。':!check([x])?'入力を確認してください。':'';
   const clash=other.filter(y=>conflict(y,x));
   const note=clash.length?'重なる予定　'+clash.map(y=>label(y.d)+' '+names[y.k]+' '+clock(y)).join('、'):'';
   q('#a45preview').innerHTML=bad?'<p class="a45warn">'+esc(bad)+'</p>':'<b>'+label(x.d)+'　'+names[x.k]+(x.skip?'（見送り）':'')+'</b><div>'+parts(x)+'</div>'+(note?'<small class="a45warn">'+esc(note)+'</small>':'');
   q('[data-a45=save]').disabled=!!bad;
   if(was)q('[data-a45=duplicate]').disabled=!check([x]);
   suggest();
   return !bad;
  }
  function batch(){
   const pro=modeCopy==='actual';
   const top=header('週ごとに写す')+'<div class="a45buttons">'+btn('from','予定から','plan','',!pro)+btn('from','実績から・会員','actual','',pro)+'</div>';
   if(pro&&!mpUnlocked())return top+'<p>以前の練習量と時間から、同じ曜日に次の予定を作れます。元の予定を写す操作は無料です。</p>'+mpOffer('my');
   return top+'<label>元の週に含まれる日'+chooseDate('a45source',source)+'</label><div class="a45buttons">'+btn('preset','先週から今週へ','prev')+btn('preset','今週から翌週へ','next')+'</div>'+
    '<label>写す先の週に含まれる日'+chooseDate('a45target',target)+'</label>'+
    '<p>同じ曜日に追加します。既存の予定は残し、重なる枠を除きます。</p>'+
    (pro?'<small>同じ日の同じ競技は合算。時間は分単位に四捨五入し、開始時刻とメモは空欄。未入力や範囲外の量・時間も空欄になります。</small>':'<small>見送りは除きます。ひとこと・時刻・予定量は引き継ぎます。</small>')+
    '<div id="a45list"></div>'+b('apply','選んだ予定を追加');
  }
  function sourceRows(){
   return modeCopy==='plan'?inWeek(saved.xs,source).filter(x=>!x.skip):[...actual(day(source)).values()].map(x=>({
    ...empty(x.d,x.k),v:integer(x.v)&&x.v<=cap[x.k]&&!x.noDist?x.v:0,m:x.missing||x.s>43200?0:Math.round(x.s/60)
   }));
  }
  function setupCopy(){
   if(!q('#a45list'))return;
   source=getDate('a45source');target=getDate('a45target');opts=[];preview=[];
   const error=!valid(source)||!valid(target)?'日付を選んでください。':day(source)===day(target)?'別の週を選んでください。':'';
   if(error){q('#a45list').textContent=error;q('[data-a45=apply]').disabled=true;return}
   const xs=sourceRows();sourceKey=JSON.stringify(xs);
   for(const x of sequence(xs)){
    const p={...x,d:x.d+day(target)-day(source)};
    preview.push(p);
    const taken=saved.xs.some(y=>id(y)===id(p)||conflict(y,p));
    opts.push(valid(p.d)&&!taken&&!preview.some((y,i)=>opts[i]&&conflict(y,p)));
   }
   batchList();
  }
  function batchList(){
   const rows=preview.map((p,i)=>{
    const tied=preview.some((y,j)=>opts[j]&&i!==j&&conflict(y,p));
    const reason=!valid(p.d)?'日付の範囲外':saved.xs.some(y=>id(y)===id(p))?'同じ競技の予定あり':saved.xs.some(y=>conflict(y,p))?'予定と重複':tied?'選択中の枠と重複':'';
    return btn('pick',(opts[i]?'✓ ':'')+label(p.d)+'　'+word(p)+'　'+parts(p)+(reason?' ・ '+reason:''),i,'a45row',opts[i],!!reason);
   }).join('');
   q('#a45list').innerHTML='<b>'+range(source)+' → '+range(target)+'</b>'+(rows||'<p>元の週に対象がありません。</p>');
   const k=opts.filter(Boolean).length,save=q('[data-a45=apply]');
   save.disabled=!k;save.textContent=k+'枠を追加';
  }
  function exportPanel(){
   const xs=inWeek(saved.xs,chosen).filter(x=>!x.skip);
   return header('カレンダー用に保存')+'<p>'+range(chosen)+'　'+xs.length+'枠</p><div class="a45detail">'+
    xs.map(x=>'<p>'+label(x.d)+'　'+names[x.k]+'　'+(clock(x)||'終日')+'</p>').join('')+
    '</div><p>日時と競技名だけを .ics ファイルにします。開始なしは終日、開始だけなら終了時刻は未指定。取り込む端末の現地時刻で扱います。</p>'+
    '<small>カレンダーには自動で登録しません。取り込み後の変更は同期されず、再度取り込むと重複する場合があります。共有カレンダーへの追加にご注意ください。</small>'+b('file','この週のファイルを保存');
  }
  function draw(){
   const fail='<p>このブラウザの予定を読み取れません。上書きを止めました。練習履歴には影響しません。</p>';
   const html=!saved?fail:mode==='edit'?draftEditor():mode==='copy'?batch():mode==='export'?exportPanel():mode==='remove'?
    header('削除する予定')+'<p>'+label(edit.was.d)+'　'+esc(word(edit.was))+'</p><p>この1枠だけを削除します。実績は残ります。</p>'+b('removeOK','予定を1件削除')+wide('edit','編集に戻る',id(edit.was)):
    schedule();
   body.innerHTML=`<div id="agenda45"><div role="alert" class="a45warn" id="ag45warning">${esc(err)}</div>
    <div id="a45refresh" ${!err&&saved?'hidden':''}>${wide('refresh','保存済みの予定を読み直す')}</div>
    ${message?'<div role="status"><small>'+esc(message)+'</small></div>':''}${html}</div>`;
   if(mode==='edit'&&saved){
    if(q('#a45times'))q('#a45times').ontoggle=suggest;
    update();
   }
   if(mode==='copy'&&saved)setupCopy();
   box.scrollTop=0;
  }
  function go(n){if(!valid(n))return warn('日付を確認してください。');chosen=n;mode='week';filter='all';edit=null;draw()}
  function freeDay(x,d){
   while(valid(d)&&saved.xs.some(y=>y!==edit?.was&&(id(y)===d+'-'+x.k||conflict(y,{...x,d}))))d++;
   return d;
  }
  body.oninput=e=>{if(mode==='edit'&&e.target.matches('#agenda45 input'))update()};
  body.onchange=e=>{
   if(e.target.id==='a45date'){message='';go(getDate('a45date'))}
   if(mode==='copy'&&e.target.matches('#a45source,#a45target'))setupCopy();
  };
  body.onclick=e=>{
   const a=e.target.closest('[data-a45]');if(!a||a.disabled)return;
   const k=a.dataset.a45,v=a.dataset.arg,item=saved?.xs.find(x=>id(x)===v);
   message='';
   if(k==='refresh'){readAgain();undo=null;err='';return go(chosen)}
   if(!saved)return;
   if(k==='cancel')return go(chosen);
   if(k==='undo'&&undo)return commit(undo.xs,'予定を元に戻しました。',undo.d,true);
   if(k==='date'||k==='today'||k==='next'||k==='prev')return go(k==='date'?+v:k==='today'?today():chosen+(k==='next'?7:-7));
   if(k==='filter'){filter=v;return draw()}
   if(k==='summary'||k==='export'){mode=k;return draw()}
   if(k==='add'||k==='edit'||k==='defer'){
    const kind=sports.find(key=>!saved.xs.some(x=>x.d===chosen&&x.k===key));
    const x=item?{...item}:empty(chosen,kind);
    edit={x,was:item};
    if(k==='defer'){x.d=freeDay(x,today());message='次の空き日を仮選択しました。日付を確認してください。'}
    mode='edit';return draw();
   }
   if(k==='sport'){
    update();const x=edit.x;if(x.k===v)return;
    x.k=v;x.v=0;if(x.k==='r'){x.m=0;x.a=-1}draw();return;
   }
   if(k==='slot'){
    const n=+v;suggest();
    if(![...q('#a45found').querySelectorAll('button')].some(el=>el.dataset.arg===v))return;
    q('#a45d').value=isoOf(Math.floor(n/1440));q('#a45a').value=hm(n%1440);
    q('#a45times').open=false;update();q('#a45preview').scrollIntoView({block:'nearest'});return;
   }
   if(k==='minutes'){q('#a45m').value=v;update();return}
   if(k==='skip'&&item){
    const x={...item,skip:!item.skip};
    return commit(saved.xs.map(y=>y===item?x:y),x.skip?'見送りにしました。':'予定に戻しました。',chosen);
   }
   if(k==='save'&&update())return commit([...saved.xs.filter(x=>x!==edit.was),{...edit.x,n:edit.x.n.trim()}],'予定を保存しました。',edit.x.d);
   if(k==='duplicate'){
    update();edit.was=null;edit.x.skip=false;edit.x.d=freeDay(edit.x,edit.x.d+1);message='複製先を確認してください。元の予定はそのままです。';return draw();
   }
   if(k==='remove'){mode='remove';return draw()}
   if(k==='removeOK')return commit(saved.xs.filter(x=>x!==edit.was),'予定を削除しました。',chosen);
   if(k==='copy'||k==='from'||k==='preset'){
    if(k==='copy'||k==='preset'){
     source=k==='copy'?chosen:v==='prev'?today()-7:today();target=source+7;
     if(k==='copy')modeCopy='plan';
    }else modeCopy=v;
    mode='copy';return draw();
   }
   if(k==='pick'||k==='apply'){
    if(modeCopy==='actual'&&!mpUnlocked())return draw();
    if(k==='pick'){opts[+v]=!opts[+v];return batchList()}
    if(sourceKey!==JSON.stringify(sourceRows())){setupCopy();return warn('実績に変更があります。もう一度選んでください。')}
    const additions=preview.filter((x,i)=>opts[i]);
    if(!additions.length||additions.some(p=>saved.xs.some(y=>id(y)===id(p)||conflict(y,p))||additions.some(y=>y!==p&&conflict(y,p))))return warn('追加する枠を選び直してください。');
    return commit(saved.xs.concat(additions),additions.length+'枠を追加しました。',additions[0].d);
   }
   if(k==='file'&&current()){
    const data=calendar(inWeek(saved.xs,chosen));
    const link=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));
    link.href=url;link.download='practice-'+isoOf(day(chosen))+'.ics';
    body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
   }
  };
  const recheck=()=>{if(mode==='copy'&&modeCopy==='actual'&&!mpUnlocked())draw()};
  window.addEventListener('focus',recheck);
  document.addEventListener('visibilitychange',recheck);
  dispose(()=>{window.removeEventListener('focus',recheck);document.removeEventListener('visibilitychange',recheck)});
  draw();
 }
 return {open,start,home};
})();
