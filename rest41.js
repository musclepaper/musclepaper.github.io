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
 restore();cache();if(a)begin();
 return {open,after,undo,relink44,change,hold,peek,start,finish,tick,challenge,notify};
})();
