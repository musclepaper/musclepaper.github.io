// 筋トレの通常記録用。補助時計は同じタブでだけ復元する。記録データには書き込まない。
const rest41=(()=>{
 const prefKey='mp-gym-rest41',tabKey=prefKey+'-tab';
 const base={main:-1,warm:-1,change:-1,cue:0,ticks:false,sound:2,buzz:true,manual:90};
 const rules={manual:'手動',main:'セット間',warm:'アップ後',change:'次の種目へ'};
 const def=[[-1,'種目の設定'],[0,'開始しない'],...[15,30,45,60,75,90,120,150,180,210,240,300].map(n=>[n,n+'秒'])];
 const safe=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
 function clean(p){
  const cfg={...base};
  if(p&&typeof p==='object'){
   for(const k of ['main','warm','change'])if(def.some(([v])=>p[k]===v))cfg[k]=p[k];
   if([0,5,10,15,20,30].includes(p.cue))cfg.cue=p.cue;
   if(safe(p.sound,0,3))cfg.sound=p.sound;
   if(safe(p.manual,5,1800))cfg.manual=p.manual;
   for(const k of ['buzz','ticks'])if(typeof p[k]==='boolean')cfg[k]=p[k];
  }
  return cfg;
 }
 const readCfg=()=>{try{return clean(JSON.parse(localStorage.getItem(prefKey)))}catch{return {...base}}};
 const id=k=>document.getElementById(k);
 const pad=n=>String(n).padStart(2,'0');
 const fmt=n=>Math.floor(n/60)+':'+pad(n%60);
 const hm=t=>new Date(t).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const btn=(k,l,c='',more='')=>`<button class="${c}" type="button" data-r41="${k}" ${more}>${l}</button>`;
 const bar=id('timer');
 bar.innerHTML=btn('open','<b id="tleft"></b><small id="r41Peek"></small>','r41read','aria-label="休憩タイマーを大きく表示"')+btn('hold','一時停止','r41pause')+
  '<button class="btn" type="button" data-tplus="1">＋30秒</button><button class="btn" type="button" data-tstop="1">終了</button><i></i>';
 let cfg=readCfg(),a=null,recent=[],hide=0,box=null,prev=0,last=0,ctx=null,muteReason='',temp=false,noPref=false,resumed=false,resetting=false;
 function prune(){
  const now=Date.now();
  recent=recent.filter(x=>x.at>=now-86400000&&x.at<=now).slice(-40);
 }
 function cache(){
  prune();
  try{sessionStorage.setItem(tabKey,JSON.stringify({a,recent}));temp=false}catch{temp=true;try{sessionStorage.removeItem(tabKey)}catch{}}
 }
 function configure(k,v){
  cfg=clean({...cfg,[k]:v});
  try{localStorage.setItem(prefKey,JSON.stringify(cfg));noPref=false}catch{noPref=true}
  warnings();
 }
 const validRef=x=>x&&Object.hasOwn(rules,x.rule)&&typeof x.label==='string'&&x.label.length<=100&&safe(x.total,1,18000000);
 function restore(){
  try{
   const u=JSON.parse(sessionStorage.getItem(tabKey));
   const now=Date.now(),x=u?.a;
   if(Array.isArray(u?.recent))recent=u.recent.filter(z=>validRef(z)&&safe(z.at,now-86400000,now)&&safe(z.used,0,18000000)&&['完了','途中','次の組'].includes(z.why)).slice(-40);
   if(!validRef(x)||!safe(x.start,now-21600000,now)||!safe(x.held,0,1800000)||!safe(x.until,0,now+1800000)||!safe(x.goal,5,1800)||!safe(x.stops,0,9999)||!safe(x.owner,0,Number.MAX_SAFE_INTEGER)||typeof x.token!=='string')return;
   if(x.owner&&(draft()?.at!==x.owner||gxPast(draft())))return;
   if(!x.held&&x.until<=now){
    recent.push({at:x.until,used:x.total,total:x.total,why:'完了',rule:x.rule,label:x.label});recent=recent.slice(-40);return;
   }
   if(x.total<(x.held||x.until-now))return;
   a=x;resumed=true;
  }catch{}
 }
 function left(now=Date.now()){return a?Math.max(0,a.held||a.until-now):0}
 const sec=()=>Math.ceil(left()/1000);
 function warnings(){
  if(!box?.open)return;
  id('r41Warning').textContent=[noPref?'設定はこの画面でのみ有効です。':'',temp?'このタブでの復元は使えません。':'',cfg.sound&&(resumed||muteReason||ctx&&ctx.state!=='running')?(muteReason||'音を使うには「合図を試す」を押してください。'):'',cfg.buzz&&!navigator.vibrate?'このブラウザでは振動が使えません。':''].filter(Boolean).join(' ');
 }
 // 呼び出しは利用者のボタン操作に限る。音声・ファイルは取得しない。
 function arm(){
  resumed=false;muteReason='';
  if(cfg.sound)try{
   if(!ctx||ctx.state==='closed')ctx=new (window.AudioContext||window.webkitAudioContext)();
   if(ctx.state!=='running')Promise.resolve(ctx.resume()).then(warnings,()=>{muteReason='音を再生できません。画面の表示を使ってください。';warnings()});
  }catch{muteReason='音を再生できません。画面の表示を使ってください。'}
  warnings();
 }
 function signal(kind){
  if(document.hidden)return;
  if(cfg.sound&&ctx?.state==='running')try{
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
   const duration=kind==='end'?.36:kind==='cue'?.18:.085;
   o.frequency.value=kind==='end'?880:kind==='cue'?660:440;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime([0,.035,.1,.18][cfg.sound],t+.012);
   g.gain.linearRampToValueAtTime(0,t+duration);
   o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+duration);
  }catch{muteReason='音を出せません。画面の表示を使ってください。';warnings()}
  if(cfg.buzz&&kind!=='tick'&&navigator.vibrate)try{navigator.vibrate(kind==='end'?[150,90,150]:70)}catch{}
 }
 function clearLoop(){clearInterval(tInt);tInt=0;tEnd=0;clearTimeout(hide);hide=0}
 function begin(){
  clearLoop();prev=sec();tEnd=a.held?0:a.until;
  if(!a.held)tInt=setInterval(tick,160);
  bar.hidden=false;cache();refresh();paint();
 }
 function notify(before,now,until){
  if(now>=before)return;
  if(now===0){if(Date.now()-until<1300)signal('end');return}
  if(now===cfg.cue)signal('cue');else if(now<=3&&cfg.ticks)signal('tick');
 }
 function challenge(on){
  if(!on)return '';
  if(a)return '通常の休憩タイマーが動作中です。そちらの終了後に使えます。';
  if(!cfg.sound&&!cfg.buzz)return '現在は表示だけの設定です。休憩タイマーの「音・振動と予告」で変更できます。';
  arm();
  if(muteReason&&(!cfg.buzz||!navigator.vibrate))return muteReason;
  return '';
 }
 function tick(){
  if(!a||a.held)return;
  const now=Date.now(),s=sec();
  if(!s){
   notify(prev,s,a.until);
   finish('完了');return;
  }
  notify(prev,s,a.until);
  prev=s;paint();
 }
 function finish(why='途中',forget=false){
  clearLoop();resumed=false;
  if(a){
   const used=Math.max(0,a.total-left());
   if(!forget&&used>=500){
    recent.push({at:why==='完了'?a.until:Date.now(),used:why==='完了'?a.total:used,total:a.total,rule:a.rule,label:a.label,why});
    recent=recent.slice(-40);
   }
   last=a.goal;
  }
  a=null;cache();
  if(why==='完了'){
   bar.hidden=false;bar.dataset.phase='end';id('tleft').textContent='休憩終了';id('r41Peek').textContent='履歴を見る ›';
   bar.querySelector('i').style.width='0%';bar.querySelector('.r41pause').hidden=true;
   hide=setTimeout(()=>{if(!a)bar.hidden=true},6000);
  }else bar.hidden=true;
  refresh();
  if(box?.open)notice(why==='完了'?'時間になりました。':'休憩を終了しました。');
 }
 function start(seconds,meta={}){
  if(!safe(seconds,1,1800))return;
  if(a)finish('次の組');else clearLoop();
  const t=Date.now();
  a={rule:'manual',label:'',owner:0,token:'',...meta,goal:seconds,start:t,until:t+seconds*1000,held:0,total:seconds*1000,stops:0};
  arm();begin();notice('');
 }
 function after(d,i,j,pos){
  if(!d||gxPast(d)||!d.x[i]?.s[j]?.[2]||failed)return;
  const e=d.x[i];
  if(!pos||!d.x[pos[0]]?.s[pos[1]]||d.x[pos[0]].s[pos[1]][2])return finish('次の組');
  const [n,m]=pos,rule=n!==i?'change':kindOf(e.s[j][3])==='u'?'warm':'main';
  const seconds=cfg[rule]===-1?Math.round(e.rest*60):cfg[rule];
  if(!safe(seconds,1,1800))return finish('次の組');
  start(seconds,{rule,label:(d.x[n].n+'　'+(m+1)+'組目').slice(0,100),owner:d.at,token:i+':'+j,nextToken:n+':'+m});
 }
 // セット整理では表示先と取り消し元だけを追従させ、経過・残り時間は触らない。
 function relink44(d,index,prior){
  if(!a||!a.owner||a.owner!==d.at)return null;
  const saved={start:a.start,token:a.token,nextToken:a.nextToken,label:a.label};
  if(prior){
   if(prior.start!==a.start)return null;
   a.token=prior.token;a.nextToken=prior.nextToken;a.label=prior.label;
  }else{
   const ref=index.get(a.token), follow=index.get(a.nextToken);
   a.token=ref&&ref.done?ref.i+':'+ref.j:'';
   const pos=follow&&!follow.done?[follow.i,follow.j]:openSet(d,ref?.i||0);
   a.nextToken=pos?pos.join(':'):'';
   a.label=pos?(d.x[pos[0]].n+'　'+(pos[1]+1)+'組目').slice(0,100):'';
  }
  cache();paint();return saved;
 }
 function undo(d,i,j){
  if(a&&a.owner===d.at&&a.token===i+':'+j)finish('途中',true);
 }
 function change(delta){
  if(!a){if(delta>0&&!bar.hidden)start(delta);return}
  const now=Date.now(),ms=left(now);if(ms<=0){tick();return}
  const n=Math.min(1800000,ms+delta*1000);
  if(n<=0)return finish();
  if(n===ms||a.total+n-ms>18000000)return notice('これ以上延長できません。');
  a.total+=n-ms;
  if(a.held)a.held=n;else a.until=now+n;
  arm();begin();notice('この休憩だけ変更しました。');
 }
 function hold(){
  if(!a)return;
  const t=Date.now();
  if(a.held){a.until=t+a.held;a.held=0}
  else{if(t>=a.until)return tick();a.held=a.until-t;a.until=0;a.stops++}
  arm();begin();notice(a.held?'一時停止しています。':'再開しました。');
 }
 function peek(){
  return a?(a.held?'停止中 ':'休憩 ')+fmt(sec()):'';
 }
 function paint(){
  if(!a)return;
  const n=sec(),ratio=Math.min(100,100*left()/a.total);
  const phase=a.held?'hold':n<=3?'soon':cfg.cue&&n<=cfg.cue?'cue':'on';
  bar.dataset.phase=phase;
  const pause=bar.querySelector('.r41pause');
  pause.hidden=false;pause.textContent=a.held?'再開':'一時停止';
  pause.setAttribute('aria-label',a.held?'休憩を再開':'休憩を一時停止');
  id('tleft').textContent=peek();bar.querySelector('i').style.width=ratio+'%';
  id('r41Peek').textContent=a.label?'次 '+a.label:'大きく表示 ›';
  if(box?.open){
   const hero=id('r41Hero');hero.dataset.phase=phase;
   id('r41Number').textContent=fmt(n);
   id('r41Track').style.width=ratio+'%';
   id('r41When').textContent=a.held?'一時停止':phase==='soon'?'まもなく終了':phase==='cue'?'終了が近づいています':hm(a.until)+' まで';
   id('r41How').textContent='計時 '+fmt(Math.max(0,Math.floor((a.total-left())/1000)))+' ／ 設定 '+fmt(Math.ceil(a.total/1000));
  }
 }
 function history(){
  if(!box?.open)return;
  prune();const rows=recent.slice().reverse();
  const total=Math.round(rows.reduce((v,x)=>v+x.used,0)/1000);
  id('r41Count').textContent='このタブの履歴　'+rows.length+'回';
  id('r41Stats').innerHTML=rows.length?`<b>計時 ${fmt(total)}　完了 ${rows.filter(z=>z.why==='完了').length}回</b><p>直近24時間の最大40件。停止中の時間を除きます。実際に休んだ長さとは異なる場合があります。</p><ol>${rows.map(x=>`<li><span>${hm(x.at)}　${rules[x.rule]}<small>${x.why}${x.label?'　次 '+esc(x.label):''}</small></span><strong>${fmt(Math.round(x.used/1000))}<small>設定 ${fmt(Math.round(x.total/1000))}</small></strong></li>`).join('')}</ol>${btn('clear','履歴を消す')}`:'<p>まだ履歴がありません。</p>';
  resetting=false;
 }
 function notice(t){if(box?.open)id('r41Note').textContent=t}
 function refresh(){
  if(!box?.open)return;
  id('r41Run').hidden=!a;id('r41Setup').hidden=!!a;
  if(a){
   id('r41Type').textContent=rules[a.rule];id('r41Next').textContent=a.label?'次は '+a.label:'手動で開始した休憩';
   box.querySelector('[data-r41="hold"]').textContent=a.held?'再開':'一時停止';
  }else{
   const again=box.querySelector('[data-r41="again"]');
   again.hidden=!last;again.textContent='もう一度 '+fmt(last);
  }
  history();warnings();paint();
 }
 function select(k,t,opts){
  return `<label>${t}<select data-config41="${k}">${opts.map(([n,x])=>`<option value="${n}"${cfg[k]===n?' selected':''}>${x}</option>`).join('')}</select></label>`;
 }
 function open(){
  if(box?.open)return;
  const check=(k,t)=>`<label>${t}<input type="checkbox" data-config41="${k}" ${cfg[k]?'checked':''}></label>`;
  box=document.createElement('dialog');box.id='r41';box.setAttribute('aria-label','休憩タイマー');
  box.innerHTML=`<header><h2>休憩タイマー</h2>${btn('close','閉じる','','autofocus')}</header>
  <section>
   <div id="r41Run">
    <div id="r41Hero" role="timer">
     <div><span id="r41Type"></span><span id="r41When"></span></div>
     <strong id="r41Number"></strong><div class="r41Rail"><i id="r41Track"></i></div>
     <p id="r41How"></p><b id="r41Next"></b>
    </div>
    <div class="r41Trip">${btn('minus','−15秒')}${btn('hold','一時停止','r41go')}${btn('plus','＋15秒')}</div>
    ${btn('stop','休憩を終える','r41wide')}
   </div>
   <div id="r41Setup">
    <div class="r41Grid">${[30,45,60,90,120,150,180,240].map(n=>btn('preset',fmt(n),'','data-sec41="'+n+'" aria-pressed="'+(n===cfg.manual)+'"')).join('')}</div>
    <label>秒数を指定<input id="r41Manual" inputmode="numeric" value="${cfg.manual}" maxlength="4" aria-label="休憩秒数 5〜1800秒"></label>
    ${btn('start','開始する','r41go r41wide')}${btn('again','もう一度','r41wide')}
   </div>
   ${btn('plates47','次セットのプレート準備　›','r41wide')}
   <div role="status" id="r41Note"></div>
   <details id="r41Sounds"><summary>音・振動と予告</summary>
    ${select('sound','電子音',[[0,'鳴らさない'],[1,'小'],[2,'中'],[3,'大']])}
    ${check('buzz','振動を使う')}
    ${select('cue','予告',[0,5,10,15,20,30].map(n=>[n,n?n+'秒前':'なし']))}
    ${check('ticks','最後の3秒を電子音で刻む')}
    <div class="r41Pair">${btn('test','合図を試す')}${btn('mute','表示だけに')}</div>
    <p>予告は残り時間が指定秒数になった時、終了は0秒で合図します。音と振動は端末や消音設定により使えない場合があります。</p>
   </details>
   <details id="r41Rules"><summary>「できた」の後の休憩</summary>
    <p>筋トレの通常記録と「次の1組」で使います。次が別の種目なら「種目変更」を優先します。最後の組の後には始まりません。</p>
    ${select('main','通常の組',def)}${select('warm','アップ後',def)}${select('change','種目変更',def)}
    <p>「種目の設定」は終えた種目に設定された秒数です。変更は次の組から。「前回に挑戦」とHIITの休憩秒数は変わりません。</p>
    ${btn('inherit','すべて種目の設定に戻す','r41wide')}
   </details>
   <details id="r41History"><summary id="r41Count">このタブの履歴</summary><div id="r41Stats"></div></details>
   <p id="r41Warning"></p><p>閉じても時計は進みます。合図にはこのタブを画面に表示してください。再読み込み後は「合図を試す」で音を再開できます。</p>
  </section>`;
  document.body.append(box);
  const own=box;own.onclose=()=>{own.remove();if(box===own)box=null};
  own.onchange=e=>{
   const t=e.target,k=t.dataset.config41;if(!k)return;
   configure(k,t.type==='checkbox'?t.checked:+t.value);
   if(k==='sound'&&cfg.sound)arm();notice('設定を変更しました。');
  };
  own.oninput=e=>{if(e.target.id==='r41Manual')mark()};
  own.showModal();refresh();
 }
 function mark(){
  const n=Number(id('r41Manual').value.normalize('NFKC'));
  box.querySelectorAll('[data-sec41]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sec41===n));
  id('r41Manual').removeAttribute('aria-invalid');
 }
 function set(k,v){
  const f=box.querySelector('[data-config41="'+k+'"]');
  if(f.type==='checkbox')f.checked=v;else f.value=v;
  configure(k,v);
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-r41]');if(!b)return;
  const k=b.dataset.r41;
  if(k==='open')return open();
  if(k==='plates47')return plates47();
  if(k==='hold')return hold();
  if(!box?.open||!box.contains(b))return;
  switch(k){
   case 'close':box.close();break;
   case 'preset':id('r41Manual').value=b.dataset.sec41;mark();break;
   case 'start':{
    const f=id('r41Manual'),v=f.value.normalize('NFKC').trim();
    if(!/^\d+$/.test(v)||!safe(+v,5,1800)){f.setAttribute('aria-invalid','true');f.focus();return notice('5〜1800秒の整数を入力してください。')}
    configure('manual',+v);start(+v);box.querySelector('section').scrollTop=0;break;
   }
   case 'again':if(!a&&last)start(last);break;
   case 'minus':change(-15);break;
   case 'plus':change(15);break;
   case 'stop':finish();break;
   case 'test':
    arm();if(!cfg.sound&&!cfg.buzz)return notice('表示だけの設定です。');
    if(ctx?.state==='suspended'&&cfg.sound){const current=box;Promise.resolve().then(()=>ctx.resume()).then(()=>{if(current?.open)signal('end')},warnings)}
    else signal('end');
    notice('終了の合図を試します。');break;
   case 'mute':set('sound',0);set('buzz',false);notice('音と振動を止めました。');break;
   case 'inherit':for(const k of ['main','warm','change'])set(k,-1);notice('次から種目ごとの休憩を使います。');break;
   case 'clear':if(!resetting){resetting=true;b.textContent='このタブの履歴を消す。よろしいですか？';break}
    recent=[];history();cache();notice('タイマーの履歴を消しました。');break;
  }
 });
 window.addEventListener('hashchange',()=>{if(box?.open)box.close()});
 window.addEventListener('storage',e=>{if(e.key===prefKey&&!box?.open)cfg=readCfg()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&a&&!a.held){prev=sec();tick()}});

 // 装着順を含めたプレート準備。端末の器具設定と、このタブでの作業状態だけを保持。
 const plates47=(()=>{
  const W=[25,20,15,10,5,2.5,1.25,1,.5,.25],Q=W.map(x=>Math.round(x*4));
  const gearKey="mp-rack-47",boardKey="mp-rack-47-session",example={bar:2000,clips:0,stock:[0,4,1,1,1,1,1,0,0,0],cap:10};
  const clone=v=>JSON.parse(JSON.stringify(v)),range=(v,x,y)=>Number.isInteger(v)&&v>=x&&v<=y;
  const kg=n=>String(n/100),sum=xx=>xx.reduce((a,b)=>a+b,0),base=g=>g.bar+g.clips*2;
  const weight=(g,s)=>base(g)+50*sum(s.map(i=>Q[i]));
  const count=s=>{const out=Q.map(()=>0);for(const i of s)out[i]++;return out};
  const goodGear=g=>g&&range(g.bar,100,6000)&&range(g.clips,0,1000)&&range(g.cap,1,12)&&Array.isArray(g.stock)&&g.stock.length===Q.length&&g.stock.every(n=>range(n,0,20));
  const goodStack=(g,s)=>Array.isArray(s)&&s.length<=g.cap&&s.every(i=>range(i,0,Q.length-1))&&count(s).every((n,i)=>n<=g.stock[i]);
  const common=(x,y)=>{let k=0;while(k<x.length&&k<y.length&&x[k]===y[k])k++;return k};
  function legacy(){
   const v=load("mp-rack-34",null);
   if(!v)return null;
   const g={bar:Math.round(v.bar*100),clips:Math.round(v.clips*100),stock:v.stock,cap:10};
   return goodGear(g)&&(+v.bar===g.bar/100)&&(+v.clips===g.clips/100)?g:null;
  }
  const stored=()=>{const g=load(gearKey,null);return goodGear(g)?g:null};
  function validBoard(s){
   return s&&s.v===1&&goodGear(s.g)&&goodStack(s.g,s.init)&&Array.isArray(s.dest)&&range(s.dest.length,1,8)&&s.dest.every(n=>range(n,100,99900))&&
    typeof s.bare==="boolean"&&typeof s.light==="boolean"&&range(s.index,0,s.dest.length+Number(s.bare))&&range(s.step,0,24)&&
    typeof s.name==="string"&&s.name.length<=100&&Number.isSafeInteger(s.owner)&&Number.isSafeInteger(s.date);
  }
  function tab(){
   try{
    const raw=sessionStorage.getItem(boardKey),saved=raw===null?null:JSON.parse(raw);
    return {raw,s:saved,bad:raw!==null&&!validBoard(saved)};
   }catch{return {bad:true}}
  }
  // 重量は総重量が0.01kg単位、プレートは片側0.25kg単位。丸めず到達可能な組合せだけ扱う。
  function reachable(g){
   let states=new Map([[0,0]]);
   Q.forEach((w,i)=>{
    const next=new Map(states);
    for(const [total,slots] of states){
     const hi=Math.min(g.stock[i],g.cap-slots);
     for(let j=1;j<=hi;j++){
      const t=total+w*j;
      if((next.get(t)??Infinity)>slots+j)next.set(t,slots+j);
     }
    }
    states=next;
   });
   return [...states.keys()].map(t=>base(g)+50*t).sort((a,b)=>a-b);
  }
  // 重い順で合法な全候補を列挙。持ち物にない径や上限を超える枚数は入れない。
  function stacks(g,total){
   const target=(total-base(g))/50, out=[],track=[];
   if(!Number.isInteger(target)||target<0)return out;
   function visit(i,left,n){
    if(!left){out.push(track.slice());return}
    if(!n||i===Q.length||Q[i]*n<left)return;
    const prev=track.length;
    for(let j=Math.min(g.stock[i],n,Math.floor(left/Q[i]));j>=0;j--){
     for(let m=0;m<j;m++)track.push(i);
     visit(i+1,left-Q[i]*j,n-j);track.length=prev;
    }
   }
   visit(0,target,g.cap);return out;
  }
  // 内側から一致する枚数を k とすると入れ替えは |前| + |次| − 2k。
  // 各共通部分の最安値を持ち、全組合せの総当たりを避ける。枚数優先では評価順を逆転する。
  function solve(init,candidates,light){
   const better=(a,b)=>!b||(light?
    a.plates<b.plates||a.plates===b.plates&&a.cost<b.cost:
    a.cost<b.cost||a.cost===b.cost&&a.plates<b.plates);
   let paths=[{x:init,cost:0,plates:0,path:[]}];
   for(const options of candidates){
    const best=new Map();
    for(const prev of paths){
     let key="";
     const value={cost:prev.cost+prev.x.length,plates:prev.plates,path:prev.path};
     for(let i=0;i<=prev.x.length;i++){
      if(better(value,best.get(key)))best.set(key,value);
      if(i<prev.x.length)key+=prev.x[i];
     }
    }
    paths=options.map(x=>{
     let result,key="";
     for(let i=0;i<=x.length;i++){
      const p=best.get(key);
      if(!p)break;
      const current={x,cost:p.cost+x.length-2*i,plates:p.plates+x.length,path:p.path};
      if(better(current,result))result=current;
      if(i<x.length)key+=x[i];
     }
     result.path=[...result.path,x];return result;
    });
   }
   return paths.reduce((m,o)=>better(o,m)?o:m,null);
  }
  const changeSet=(x,y)=>{
   const k=common(x,y),keep=x.slice(0,k),take=x.slice(k).reverse(),put=y.slice(k);
   return {keep,take,put,ops:[...take.map(i=>[-1,i]),...put.map(i=>[1,i])]};
  };
  function itinerary(s){
   const available=reachable(s.g),bad=s.dest.findIndex(x=>!available.includes(x));
   if(bad!==-1)return {bad,low:available.filter(n=>n<s.dest[bad]).at(-1),high:available.find(n=>n>s.dest[bad]),available};
   const memo=new Map(),points=s.dest.map(n=>{
    if(!memo.has(n))memo.set(n,stacks(s.g,n));return memo.get(n);
   });
   if(s.bare)points.push([[]]);
   const easy=solve(s.init,points,false),compact=solve(s.init,points,true);
   const path=(s.light?compact:easy).path;
   return {easy,compact,path,steps:path.map((v,i)=>changeSet(i?path[i-1]:s.init,v)),available};
  }
  function stackNow(s,r){
   const x=(s.index?r.path[s.index-1]:s.init).slice();
   for(const [dir,slot] of (r.steps[s.index]?.ops||[]).slice(0,s.step)){
    if(dir<0)x.pop();else x.push(slot);
   }
   return x;
  }
  function num47(raw){
   const v=String(raw??"").normalize("NFKC").trim();
   if(!/^\d{1,3}(?:\.\d\d?)?$/.test(v))return -1;
   return Math.round(Number(v)*100);
  }
  function parseTargets(raw){
   const chunks=raw.normalize("NFKC").trim().replace(/\s*([×xX*])\s*/g,"×").split(/[\s、,→\/]+/).filter(Boolean);
   const values=[];
   for(const t of chunks){
    const p=t.split("×"),n=num47(p[0]);
    if(!range(n,100,99900)||p.length>2||p.length===2&&!/^[1-8]$/.test(p[1]))return null;
    for(let i=0;i<Number(p[1]||1);i++)values.push(n);
    if(values.length>8)return null;
   }
   return values.length?values:null;
  }
  const button=(op,t,n="",c="",attrs="")=>`<button type="button" data-p47="${op}" data-v47="${n}" class="${c}" ${attrs}>${t}</button>`;
  const primary=(op,t)=>button(op,t,"","go47");
  const field=(name,t,value,max=6,extra="")=>`<label>${t}<input data-field47="${name}" maxlength="${max}" inputmode="decimal" autocomplete="off" value="${esc(String(value))}" ${extra}></label>`;
  const card=x=>`<div class="card47">${x}</div>`,hero=x=>`<div class="hero47">${x}</div>`;
  const chips=(xx,accent="")=>xx.length?`<div class="chips47">${xx.map(i=>`<span class="${accent}">${W[i]}</span>`).join("")}</div>`:"<small>なし</small>";
  const pill=(n,t)=>`<small>${t}</small><strong>${kg(n)} kg</strong>`;
  function barView(xx,mark=xx.length){
   const colors=["#af424b","#28679a","#a76c09","#207463","#56616e","#7b5189","#4a657c","#546a39","#99432d","#46549b"];
   return `<div class="bar47" aria-label="内側から ${xx.map(i=>W[i]).join("、")||"プレートなし"}"><i></i>
    ${xx.map((i,j)=>`<span style="background:${colors[i]};height:${95-i*5}%" class="${j>=mark?"new47":""}">${W[i]}</span>`).join("")}<u></u></div>
    <div class="line47"><small>内側</small><small>片側 ・ kg</small><small>外側</small></div>`;
  }
  function context(){
   const d=draft();
   if(!d||gxPast(d)||!d.x.length)return null;
   const next=a&&a.owner===d.at&&typeof a.nextToken==="string"&&a.nextToken.includes(":")?a.nextToken.split(":").map(Number):at;
   const fallback=openSet(d),p=next&&d.x[next[0]]?.s[next[1]]&&!d.x[next[0]].s[next[1]][2]?next:fallback;
   const ix=p?.[0]??0,e=d.x[ix],done=e.s.filter(s=>s[2]&&num47(s[0])>0).at(-1);
   const token=a&&a.owner===d.at&&a.token?a.token.split(":").map(Number):[];
   const before=token[0]===ix&&e.s[token[1]]?.[2]?e.s[token[1]]:done;
   const l=lastOf(e.n,gxOld(d,logs()));
   const refs=[];
   if(unitOf(e.n)==="回")e.s.forEach((s,j)=>{
    if(s[2])return;
    const n=num47(s[0]),prev=sameSet(l,j,kindOf(s[3]),e);
    const w=n>0?n:!String(s[0]??"").trim()&&prev?.[0]?num47(prev[0]):0;
    if(w>0)refs.push({j,w,source:n>0?"入力":"前回"});
   });
   if(p)refs.sort((x,y)=>(x.j===p[1]?-1:y.j===p[1]?1:x.j-y.j));
   return {owner:d.at||0,name:e.n,number:p?p[1]+1:0,refs:refs.slice(0,8),prior:unitOf(e.n)==="回"&&before?num47(before[0]):0};
  }



  function openRack(){
   if(id("plates47"))return;
   const d=document.createElement("dialog");d.id="plates47";d.setAttribute("aria-labelledby","p47name");
   d.innerHTML=`<style>${css}</style><div class="head47"><b id="p47name"></b>${button("exit","閉じる")}</div>
    <div id="p47rest"><b></b>${button("extend","＋15秒")}</div>
    <section></section><div id="p47message" role="status"></div><div class="foot47"></div>`;
   document.body.append(d);
   const q=s=>d.querySelector(s),f=k=>q('[data-field47="'+k+'"]'),body=q("section"),foot=q(".foot47"),tell=t=>q("#p47message").textContent=t;
   const ctx=context(),saved=stored(),prev=legacy(),snap=tab();
   let g=clone(saved||prev||example),init=[],targets="",bare=false,light=false,mode="",session=null,route=null,dirty=false,gearFrom=saved?"準備用に保存した設定":prev?"プレート計算の保存値":"在庫は入力例です";
   let oldGear="",broken=false,sourceNotice="";
   try{oldGear=localStorage.getItem(gearKey)}catch{oldGear=null}
   function show(next,t,html,end){
    mode=next;tell("");q("#p47name").textContent=t;body.innerHTML=html;foot.innerHTML=end||"";body.scrollTop=0;
   }
   function watch(){
    const rest=q("#p47rest"),status=peek();
    rest.hidden=!status;if(status)rest.querySelector("b").textContent=status;
   }
   const interval=setInterval(watch,400);watch();
   const leave=()=>d.close();
   function safeExit(){
    if(dirty&&!confirm("未確定のプレート入力を閉じますか？ 進行中の手順は前の保存時点まで残ります。"))return;
    leave();
   }
   d.addEventListener("close",()=>{clearInterval(interval);window.removeEventListener("hashchange",leave);d.remove()},{once:true});
   d.addEventListener("cancel",e=>{e.preventDefault();safeExit()});
   window.addEventListener("hashchange",leave);
   function write(next){
    try{
     if(broken||sessionStorage.getItem(boardKey)!==snap.raw){
      broken=true;tell("別の画面で手順が変わったため上書きしません。閉じて開き直してください。");return false;
     }
     if(next&&!validBoard(next))throw Error();
     const raw=next?JSON.stringify(next):null;
     if(raw)sessionStorage.setItem(boardKey,raw);else sessionStorage.removeItem(boardKey);
     snap.raw=raw;snap.s=next;snap.bad=false;dirty=false;return true;
    }catch{tell("このタブに保存できません。手順の進み具合は変わっていません。");return false}
   }
   function showSetup(){
    const refs=ctx?.refs||[];
    const source=ctx?`<div class="line47"><b>${esc(ctx.name)}</b>${ctx.number?`<small>次は${ctx.number}組目</small>`:""}</div>
      ${refs.length?`<small>目標に追加　バー合計の数字だけを選択</small><div class="wrap47">
       ${refs.map((r,i)=>button("ref",`${r.j+1}組　${kg(r.w)} kg <small>${r.source}</small>`,i,"tiny47")).join("")}</div>
       ${refs.length>1?button("refs","候補を順にまとめて追加","","plain47"):""}`:""}`:"";
    show("setup","次セットのプレート準備",
     `${source?card(source):""}
     ${card(`<h3>1　次の総重量</h3>
       <label>バーとカラー込み・8セットまで（kg）
       <input id="p47targets" autocomplete="off" maxlength="110" placeholder="例　60 80×2 70" value="${esc(targets)}"></label>
       <small>空白で区切り、×はセット数です。</small>
       <div class="wrap47">${button("subtract","−2.5","","tiny47")}${button("repeat","同じ重量","","tiny47")}${button("add","＋2.5","","tiny47")}${button("popGoal","末尾を外す","","tiny47")}</div>
       <label class="check47"><input type="checkbox" id="p47bare" ${bare?"checked":""}>最後にプレートを外す手順も含める</label>`)}
     ${card(`<h3>2　今ついている片側の並び</h3>
       <div id="p47rack"></div>
       <p>左右同じ配列で、内側から1枚ずつ追加。何もついていなければこのまま。</p>
       <div id="p47keys" class="wrap47"></div>
       <div class="wrap47">${button("pop","外側を1枚戻す","","tiny47")}${button("empty","空にする","","tiny47")}</div>
       ${ctx?.prior>0?button("fromLast","直近の完了 "+kg(ctx.prior)+"kg の配列例","","plain47"):""}
       <small id="p47guess"></small>`)}
      <div id="p47gear"></div>
      <p>プレートを扱う前に実物の在庫・左右の並び・器具の制限を確認してください。トレ記録は書き換えません。</p>`,mainAction("preview","手順を比較する"));
    rack();gearLabel();
   }
   function mainAction(op,t){return primary(op,t)}
   function gearLabel(){
    q("#p47gear").innerHTML=card(`<div class="line47"><b>バー ${kg(g.bar)}kg ・ カラー片側 ${kg(g.clips)}kg</b>${button("gear","変更","","tiny47")}</div>
      <small>${gearFrom} ・ 上限 片側${g.cap}枚</small>
      <p>${g.stock.map((n,i)=>n?W[i]+"kg × "+n:"").filter(Boolean).join("　")||"プレートなし"}</p>`);
   }
   function rack(){
    q("#p47rack").innerHTML=`<div class="line47"><b>合計 ${kg(weight(g,init))} kg</b><small>片側 ${init.length} / ${g.cap}枚</small></div>${barView(init)}`;
    const used=count(init);
    q("#p47keys").innerHTML=g.stock.map((n,i)=>n?button("plate",`${W[i]} <small>残${n-used[i]}</small>`,i,"tiny47",used[i]>=n||init.length>=g.cap?"disabled":""):"").join("");
    q("#p47guess").textContent=sourceNotice;
    q('[data-p47="pop"]').disabled=q('[data-p47="empty"]').disabled=!init.length;
   }
   function collect(){
    targets=q("#p47targets").value.trim();bare=q("#p47bare").checked;
   }
   function insert(n){
    collect();
    const old=targets?parseTargets(targets):[];
    if(!old)return tell("入力した重量の区切りと数値を確認してください。");
    const next=old.concat(n);
    if(next.length>8)return tell("1度に扱えるのは8セットまでです。");
    if(next.some(t=>!range(t,100,99900)))return tell("総重量は1〜999kgで入力してください。");
    setTargets(next);
   }
   function setTargets(a){
    targets=a.map(kg).join("  ");q("#p47targets").value=targets;dirty=true;
   }
   function settings(o=g){
    show("gear","器具と片側の在庫",card(
     `<div class="grid47">${field("bar","バー（kg）",kg(o.bar))}${field("clips","カラー片側（kg）",kg(o.clips))}</div>
      ${field("cap","片側の枚数上限（1〜12枚）",o.cap,2)}
      <small>枚数の上限は計算用です。厚みや器具の耐荷重は判定できません。</small>`)+
     card(`<h3>手元の総枚数 ・ 片側</h3><p>今ついている分も含め、左右で同じ枚数を用意できる分だけ入れてください。</p>
      <div class="grid47">${W.map((w,i)=>field("s"+i,w+" kg の枚数",o.stock[i],2)).join("")}</div>
      <div class="wrap47">${button("zeros","在庫を0に","","tiny47")}${button("preset","例に戻す","","tiny47")}${prev?button("legacy","計算ツールの在庫を読込","","tiny47"):""}</div>`)+
     `<label class="check47"><input type="checkbox" id="p47store">準備用の設定としてこの端末に保存</label>
     <p>既存の計算ツールの設定には影響しません。</p>`,button("backGear","戻る")+primary("applyGear","今回に適用"));
   }
   function applyGear(){
    const read=k=>f(k).value.trim().normalize("NFKC");
    const int=(k,empty=-1)=>read(k)===""?empty:/^\d+$/.test(read(k))?Number(read(k)):-1;
    const v={bar:num47(read("bar")),clips:num47(read("clips")),cap:int("cap"),stock:W.map((_,i)=>int("s"+i,0))};
    if(!goodGear(v))return tell("バー1〜60kg、カラー片側0〜10kg、上限1〜12枚、在庫は各0〜20枚。重量は小数第2位までです。");
    if(!goodStack(v,init)&&!confirm("現在の並びが新しい在庫に収まりません。並びを空にして適用しますか？"))return;
    const save=q("#p47store").checked;
    if(save){
     try{
      if(localStorage.getItem(gearKey)!==oldGear)return tell("ほかの画面で器具設定が変更されました。開き直してください。");
      if(oldGear!==null&&!stored())return tell("保存済みの器具設定を確認できません。チェックを外すと今回だけ使えます。");
      if(!keep(gearKey,v))throw Error();oldGear=JSON.stringify(v);
     }catch{return tell("器具を保存できません。チェックを外すと今回だけ使えます。")}
    }
    if(!goodStack(v,init))init=[];
    g=v;dirty=true;sourceNotice="";gearFrom=save?"準備用に保存済み":"今回の設定";
    showSetup();tell("設定しました。現在の並びを確認してください。");
   }
   function preview(){
    collect();
    const dest=parseTargets(targets);
    if(!dest){q("#p47targets").focus();return tell("総重量を1〜8件、1〜999kg・小数第2位までで入力してください。")}
    session={v:1,owner:ctx?.owner||0,date:today(),name:ctx?.name||"",g:clone(g),init:init.slice(),dest,bare,light,index:0,step:0};
    route=itinerary(session);
    if(route.bad!==undefined){
     const {bad,low,high}=route;
     show("error","組めない重量があります",
      hero(`<small>${bad+1}セット目</small><h2>${kg(dest[bad])} kg</h2><p>この器具と片側${g.cap}枚以内では、ぴったり組めません。</p>`)+
      card(`<h3>この1セットだけを変更</h3><p>目標はまだ置き換えていません。重い候補には自動で切り替えません。</p>
      ${[low,high].map((n,i)=>n?button("replace",`${kg(n)} kg　${kg(Math.abs(n-dest[bad]))}kg${i?"上":"下"}`,n,"wide47"):"").join("")}`),
      button("setup","重量を直す")+primary("gear","器具を確認"));return;
    }
    compare();
   }



   const part=(i,s)=>i===s.dest.length?"片付け":(i+1)+"セット目";
   const countText=n=>n+"回";
   function compare(){
    const {easy,compact}=route,less=compact.cost-easy.cost;
    const modeCard=(r,t,flag)=>button("choose",`<b>${t}</b><strong>${countText(r.cost)}</strong><small>延べ ${r.plates}枚</small>`,flag,"select47",`aria-pressed="${+session.light===flag}"`);
    show("compare","付け替えを比較",hero(`<small>全 ${session.dest.length} セット${session.bare?" ・ 片付け込み":""}</small>
      <h2>${less?`付け替え ${less}回減`:"付け替え回数は同じ"}</h2>
      <p>各セットで枚数を抑える場合と比較。左右1枚ずつを外すか足すたびに1回と数えます。</p>`)+
      `<div class="grid47">${modeCard(easy,"付け替え優先",0)}${modeCard(compact,"枚数優先",1)}</div>
      <small>延べ枚数は片側に装着する各セットの枚数の合計です。カラーは数えません。</small>
      ${card(`<h3>開始時　${kg(weight(session.g,session.init))}kg</h3>${barView(session.init)}`)}
      ${route.path.map((x,i)=>{
       const v=route.steps[i];
       return card(`<div class="line47"><b>${part(i,session)}　${kg(weight(session.g,x))} kg</b><small>付け替え ${v.ops.length}回</small></div>
        ${chips(x)}<small>内側から ・ 残す${v.keep.length}枚　外す${v.take.length}枚　足す${v.put.length}枚</small>`)
      }).join("")}
      <p>目標は内側から重い順。現在の並びから、残せる内側を考慮して全セットの付け替えを比較しています。実際の所要時間や安全性を判定するものではありません。</p>`,
      button("setup","変更")+primary("begin","この手順を開始"));
   }
   function currentState(){
    const s=session,r=route;
    const x=stackNow(s,r),n=weight(s.g,x),j=s.index,step=r.steps[j],end=j===r.path.length;
    const progress=`<div class="progress47">${r.path.map((v,i)=>`<span class="${i<j?"finished47":i===j?"active47":""}">${i===s.dest.length?"片付け":kg(weight(s.g,v))}</span>`).join("")}</div>`;
    const changes=ctx?.owner!==s.owner&&!(s.owner===0&&!ctx)||s.date!==today();
    const dateLine=`<small>${esc(s.name||"手動の手順")}　${isoOf(s.date)}</small>`;
    const stale=changes?'<p class="alert47">別の練習または別日の手順です。実際のバーと照合してください。</p>':"";
    const reset=`<div class="wrap47">${button("replan","今の並びから組み直す","","plain47")}${button("clear","手順を消す","","plain47")}</div>`;
    if(end){
     show("running","プレート準備",hero(`<small>手順をすべて確認</small><h2>最後の状態　${kg(n)} kg</h2>${barView(x)}`)+dateLine+stale+
      `<p>プレートの準備だけを確認しました。実績の記録は、実際に行ってからトレ画面で入力してください。</p>${progress}${reset}`,
      button("rewind","1つ戻す")+primary("exit","閉じる"));return;
    }
    const op=step.ops[s.step],target=r.path[j],goal=weight(s.g,target),active=!!op;
    const next=op?weight(s.g,op[0]<0?x.slice(0,-1):[...x,op[1]]):goal;
    const progressN=allDone(r,j)+s.step,allN=(s.light?r.compact:r.easy).cost;
    const focus=active?`<div class="focus47 ${op[0]<0?"take47":"put47"}">
       <small>${progressN+1} / ${allN} 操作　片側につき1枚</small>
       <h2>${W[op[1]]} kg を${op[0]<0?"外す":"足す"}</h2>
       <b>左右とも終えると　${kg(next)} kg</b></div>`:
      `<div class="focus47"><h2>${step.ops.length?"目標の並びです":"付け替えなし"}</h2>
       <b>${target.length?"左右の重量・並び・固定を確認":"プレートなし ・ 実物を確認"}</b></div>`;
    const remain=step.ops.slice(s.step);
    const orderList=remain.length?card(`<h3>このセットの残り ・ 片側</h3>
       ${remain.some(([v])=>v<0)?`<small>外側から外す</small>${chips(remain.filter(([v])=>v<0).map(o=>o[1]),"red47")}`:""}
       ${remain.some(([v])=>v>0)?`<small>内側から足す</small>${chips(remain.filter(([v])=>v>0).map(o=>o[1]),"green47")}`:""}
       <small>最初から残す内側　${step.keep.length}枚</small>`):"";
    const extra=`<details><summary>この先のセット・器具を確認</summary>
      <p>バー ${kg(s.g.bar)}kg ・ カラー片側 ${kg(s.g.clips)}kg ・ 片側上限 ${s.g.cap}枚</p>
      ${r.path.slice(j).map((items,z)=>`<b>${part(z+j,s)}　${kg(weight(s.g,items))}kg</b>${chips(items)}`).join("")}</details>`;
    const doneLabel=j===s.dest.length?"片付けを確認":j+1===r.path.length?"この並びを確認":"確認して次へ";
    show("running","次セットの準備",dateLine+stale+progress+
      hero(`<div class="line47"><small>${part(j,s)} ／ 目標</small><b>${kg(goal)} kg</b></div>
       ${focus}<div class="line47"><b>現在 ${kg(n)} kg</b><small>左右合計 ・ 留め具込み</small></div>${barView(x)}`)+
       `<p>左右の組み合わせを合わせ、実物と照合してから進めます。目標の重さはバーとカラー込みです。</p>`+orderList+extra+reset,
       button("rewind","1つ戻す","","",j||s.step?"":"disabled")+primary("advance",active?"左右とも確認した":doneLabel));
   }
   const allDone=(r,j)=>sum(r.steps.slice(0,j).map(v=>v.ops.length));
   function advance(back){
    const next=clone(session);
    if(back){
     if(next.step)next.step--;
     else if(next.index){next.index--;next.step=route.steps[next.index].ops.length}
     else return;
    }else{
     const stage=route.steps[next.index];
     if(!stage)return;
     if(next.step<stage.ops.length)next.step++;
     else{next.index++;next.step=0}
    }
    if(write(next)){session=next;currentState();if(back)tell("画面を1つ戻しました。実際の並びも確認してください。")}
   }
   function resume(){
    session=clone(snap.s);route=itinerary(session);
    if(!route.path||session.step>(route.steps[session.index]?.ops.length??0))return invalid();
    g=clone(session.g);gearFrom="進行中の設定";bare=session.bare;light=session.light;
    currentState();
   }
   function invalid(){
    show("invalid","次セットの準備",card("保存した手順を確認できません。現在のデータは上書きしていません。"),button("exit","閉じる")+button("clear","この手順を消す"));
   }
   function fromLast(){
    const n=ctx.prior;
    const all=stacks(g,n);
    if(!all.length)return tell("その重量を今の在庫では再現できません。実際の並びを入力してください。");
    if(init.length&&!confirm("現在の並びを直近の重量の配列例に置き換えますか？"))return;
    init=all.reduce((a,b)=>a.length<=b.length?a:b);
    dirty=true;sourceNotice="配列は例です。必ず実際の内側からの順番と照合してください。";rack();
   }
   let last=-Infinity;
   d.oninput=()=>{dirty=true;tell("")};
   d.onclick=e=>{
    const b=e.target.closest("[data-p47]");
    if(!b||b.disabled)return;
    const cmd=b.dataset.p47,k=Number(b.dataset.v47);
    if(cmd==="exit"){safeExit();return}
    if(cmd==="extend"){if(peek())change(15);watch();return}
    tell("");
    if(cmd==="clear"){
     if(!confirm("このタブのプレート手順を消しますか？ 器具の設定とトレ記録は残ります。"))return;
     if(write(null)){init=[];targets="";bare=light=false;session=route=null;sourceNotice="";showSetup()}return;
    }
    if(cmd==="gear"){if(mode==="setup")collect();settings();return}
    if(cmd==="setup"||cmd==="backGear"){showSetup();return}
    if(mode==="gear"){
     if(cmd==="applyGear")applyGear();
     if(cmd==="zeros"){W.forEach((_,i)=>f("s"+i).value=0);dirty=true}
     if(cmd==="preset"||cmd==="legacy"){settings(cmd==="legacy"?prev:example);dirty=true}
     return;
    }
    if(mode==="setup"){
     collect();
     if(cmd==="ref")insert(ctx.refs[k].w);
     if(cmd==="refs")insert(ctx.refs.map(v=>v.w));
     if(["subtract","repeat","add","popGoal"].includes(cmd)){
      const old=parseTargets(targets);
      if(!old)return tell("最初の重量を先に入力してください。");
      if(cmd==="popGoal")setTargets(old.slice(0,-1));
      else insert(old.at(-1)+(cmd==="subtract"?-250:cmd==="add"?250:0));
     }
     if(["plate","pop","empty"].includes(cmd)){
      if(cmd==="plate"&&goodStack(g,[...init,k]))init.push(k);
      if(cmd==="pop")init.pop();
      if(cmd==="empty"){if(init.length>1&&!confirm("入力した並びを空に戻しますか？"))return;init=[]}
      dirty=true;sourceNotice="";rack();
     }
     if(cmd==="fromLast")fromLast();
     if(cmd==="preview")preview();
     return;
    }
    if(cmd==="replace"&&mode==="error"){
     session.dest[route.bad]=k;targets=session.dest.map(kg).join(" ");dirty=true;showSetup();preview();return;
    }
    if(mode==="compare"){
     if(cmd==="choose"){session.light=light=!!k;route=itinerary(session);compare()}
     if(cmd==="begin"){
      if(snap.s&&!confirm("以前の手順をこの手順に置き換えますか？ トレ記録は変わりません。"))return;
      if(write(session))currentState();
     }
     return;
    }
    if(mode==="running"){
     if(cmd==="advance"||cmd==="rewind"){
      const clock=performance.now();
      if(cmd==="advance"&&clock-last<300)return tell("連続タップは無視しました。並びをご確認ください。");
      last=cmd==="advance"?clock:-Infinity;advance(cmd==="rewind");
     }
     if(cmd==="replan"){
      init=stackNow(session,route);targets=session.dest.slice(session.index).map(kg).join(" ");
      sourceNotice="前の手順で確認した並びです。実物と照合してください。";showSetup();
     }
    }
   };
   if(snap.bad)invalid();
   else if(snap.s)resume();
   else showSetup();
   d.showModal();
  }



  const css=`
  #plates47{position:fixed;inset:0;width:min(100%,530px);max-width:100%;height:min(96dvh,940px);max-height:100dvh;margin:auto;padding:0;overflow:hidden;overscroll-behavior:contain;background:#f4f7f4;color:#1c3636;border:0;border-radius:18px;box-sizing:border-box;font:15px/1.48 system-ui;font-variant-numeric:tabular-nums}
  #plates47[open]{display:flex;flex-direction:column}
  #plates47::backdrop{background:#0b221fc7}
  #plates47 *{box-sizing:border-box;overflow-wrap:anywhere;min-width:0}
  #plates47 [hidden]{display:none!important}
  #plates47 section{overflow:auto;flex:1;min-height:0;padding:12px;overscroll-behavior:contain}
  #plates47 .head47,#plates47 .line47,#plates47 .foot47,#p47rest{display:flex;justify-content:space-between;align-items:center;gap:8px}
  #plates47 .head47,#plates47 .foot47{flex:none;background:#fff;padding:9px 12px;font-size:17px}
  #plates47 .head47{border-bottom:1px solid #d1e1dc}
  #plates47 .foot47{padding-bottom:max(env(safe-area-inset-bottom),10px);border-top:1px solid #d1e1dc}
  #plates47 :is(button,input){font:700 14px/1.4 system-ui;min-height:43px;max-width:100%;padding:8px 11px;color:#153f3d;background:#fff;border:1px solid #c2d6ce;border-radius:11px;margin:0}
  #plates47 button{cursor:pointer;touch-action:manipulation}
  #plates47 button:disabled{opacity:.44;cursor:default}
  #plates47 input{display:block;width:100%;font-size:16px;min-height:45px;padding:9px;margin-top:4px;font-weight:600}
  #plates47 label{display:block;font-size:13px;font-weight:700;margin:5px 0}
  #plates47 label.check47{display:flex;align-items:center;gap:8px;margin:9px 0 0}
  #plates47 label.check47 input{margin:0;width:19px;height:19px;min-height:19px;flex:none;accent-color:#007459}
  #plates47 :focus-visible{outline:2px solid #27b18d;outline-offset:2px}
  #plates47 .go47{flex:1;background:#076352;color:white;border:0;font-size:16px;min-height:49px}
  #plates47 .tiny47{font-size:13px;padding:6px 9px;min-height:39px}
  #plates47 .plain47{background:transparent;border:0;color:#146751;padding:5px;font-size:13px}
  #plates47 .wide47{display:block;width:100%;margin-top:9px}
  #plates47 #p47message,#plates47 .alert47{padding:8px 12px;color:#773715;background:#fff0d4;font-size:13px;font-weight:650}
  #plates47 #p47message{flex:none;max-height:22%;overflow:auto}
  #plates47 #p47message:empty{display:none}
  #plates47 #p47rest{flex:none;padding:4px 14px;background:#ecf7dc;color:#215332}
  #plates47 #p47rest button{padding:6px 12px;min-height:36px}
  #plates47 :is(p,small){color:#536c68;font-size:13px;line-height:1.5}
  #plates47 p{margin:8px 0}
  #plates47 h2,#plates47 h3{font-size:17px;line-height:1.4;margin:0 0 6px;color:inherit}
  #plates47 h2{font-size:24px}
  #plates47 .card47,#plates47 .hero47,#plates47 details{background:white;border:1px solid #d5e3dc;border-radius:16px;margin:0 0 10px;padding:12px}
  #plates47 .hero47{background:linear-gradient(125deg,#10383d,#075c53);color:white;padding:15px;border:0}
  #plates47 .hero47 :is(p,small){color:#d0efe6}
  #plates47 .hero47>.line47 b{font-size:19px}
  #plates47 summary{font-weight:bold;cursor:pointer}
  #plates47 details b{display:block;margin-top:9px}
  #plates47 .grid47{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:7px 0}
  #plates47 .select47{text-align:left}
  #plates47 .select47[aria-pressed=true]{background:#daf2e5;color:#095d44;border:2px solid #1e7664}
  #plates47 .select47 strong{display:block;font-size:21px}
  #plates47 .wrap47,#plates47 .chips47,#plates47 .progress47{display:flex;align-items:center;flex-wrap:wrap;margin:7px 0;gap:5px}
  #plates47 .wrap47 button{flex:auto}
  #plates47 .chips47 span,#plates47 .progress47 span{display:inline-block;background:#e8f0ed;border-radius:8px;padding:6px 9px;font-size:14px;font-weight:750}
  #plates47 .chips47 span.red47{background:#ffebdf;color:#8b4023}
  #plates47 .chips47 span.green47,#plates47 .progress47 .finished47{background:#def1e6;color:#1c6252}
  #plates47 .progress47 span{flex:1;text-align:center;padding:6px;font-size:13px}
  #plates47 .progress47 .active47{background:#134843;color:white;box-shadow:0 0 0 2px #a1d4c0}
  #plates47 .focus47{border-radius:13px;margin:11px 0;padding:13px;background:#ddf2e1;color:#193832}
  #plates47 .focus47.take47{background:#ffdfc1;color:#5e3215}
  #plates47 .focus47.put47{background:#dbffa1;color:#16371c}
  #plates47 .focus47 small{color:inherit}
  #plates47 .focus47 h2{font-size:clamp(25px,8vw,35px);margin:3px 0 6px}
  #plates47 .bar47{height:83px;display:flex;align-items:center;gap:2px;background:linear-gradient(transparent 43%,#a9b9b9 43%,#becdcd 57%,transparent 57%);overflow:hidden;margin-top:6px}
  #plates47 .bar47 i{width:6px;height:35px;background:#93a7a6;border-radius:3px}
  #plates47 .bar47 span{display:grid;place-items:center;border-radius:5px;border:1px solid #fff7;flex:0 1 32px;writing-mode:vertical-rl;color:white;font-size:14px;font-weight:800;white-space:nowrap}
  #plates47 .bar47 u{width:10%;min-width:12px}
  #plates47 #p47rack{margin-top:9px}
  @media(max-width:350px){
   #plates47{height:100dvh;border-radius:0}
   #plates47 section{padding:9px}
   #plates47 .hero47,#plates47 .card47{padding:10px}
   #plates47 .head47{font-size:15px}
   #plates47 .tiny47{font-size:12px;padding:6px 8px}
   #plates47 .bar47 span{font-size:12px}
  }`;
  const host=id("logBox");
  function insertEntry(){
   const anchor=host?.querySelector('[data-r41="open"].r41entry');
   if(!anchor||host.querySelector('[data-r41="plates47"]'))return;
   anchor.insertAdjacentHTML("afterend",'<button type="button" data-r41="plates47" style="display:flex;align-items:center;justify-content:space-between;width:100%;min-height:42px;padding:7px 10px;background:#eef6f2;color:#125b4b;border:1px solid #d4e8dc;border-radius:12px;font-size:14px;font-weight:750;margin:6px 0 9px;cursor:pointer">次セットのプレート準備<span aria-hidden="true">›</span></button>');
  }
  if(host){insertEntry();new MutationObserver(insertEntry).observe(host,{childList:true})}
  return openRack;
 })();


 restore();cache();if(a)begin();
 return {open,after,undo,relink44,change,hold,peek,start,finish,tick,challenge,notify,plates47};
})();
