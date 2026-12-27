// Fetch in the background. Only refresh a particular tab when its current work is safe.
const update33 = (()=>{
 const $=s=>document.querySelector(s), now=()=>Date.now();
 const worker=navigator.serviceWorker, observed=new WeakSet(), edited=new WeakSet();
 const read=(k,fallback='')=>{try{return localStorage.getItem(k)||fallback}catch{return fallback}};
 const store=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
 const current='59', stamp='mp-last-look34', installed='mp-current34';
 const when=t=>t?new Date(t).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'未確認';
 const text=(el,s)=>{if(el&&el.textContent!==s)el.textContent=s};
 const due=()=>!!(stale||reg?.waiting&&worker?.controller);
 const applying=()=>reg?.installing&&reg.installing.state!=='redundant';
 const atApp=()=>location.hash==='#app';
 let controller=worker?.controller,reg,bar,connectJob,pending=null,checking=false,stale=false,pressing=false;
 let idle=now(),deadline=0,tick=0,timer,attempted=0,checked=Number(read(stamp)),error='',progress='',retry=0,fails=0;
 let pausing=0,io='',inventory,issue='',done=false;
 function holding(){
  if(typeof view==='undefined'||view==='log')return 'トレ記録画面を閉じると更新できます。';
  if($('dialog[open],[aria-modal=true]:not([hidden])')||document.fullscreenElement||document.pictureInPictureElement)return '開いている画面を閉じてから更新します。';
  if(typeof SWL!=='undefined'&&SWL.run||$('#timer:not([hidden]),#s29live:not([hidden])')||typeof tInt!=='undefined'&&tInt||
     typeof HI!=='undefined'&&HI.run||typeof CWT!=='undefined'&&CWT.run||typeof hyRun==='function'&&hyRun())return '計時が終わってから更新します。';
  if(typeof draft==='function'&&draft()||typeof ntPad!=='undefined'&&ntPad.length)return '下書きを保存してから更新します。';
  if(Array.from(document.querySelectorAll('video,audio')).some(v=>!v.paused&&!v.ended))return '再生中です。停止すると更新できます。';
  if(io)return 'オフラインの準備が終わるまでお待ちください。';
  return '';
 }
 function dirty(){
  if(typeof swim52!=='undefined'&&swim52.pending())return true;
  if($('#watch51[open]')||$('#q')?.value||typeof state!=='undefined'&&state.q)return true;
  return Array.from(document.querySelectorAll('input,textarea,select,[contenteditable]')).some(el=>{
   if(!edited.has(el))return false;
   if(el.matches('input[type=radio],input[type=checkbox]'))return el.checked!==el.defaultChecked;
   if(el.matches('select'))return Array.from(el.options).some(o=>o.selected!==o.defaultSelected);
   if(el.isContentEditable)return true;
   return el.value!==el.defaultValue;
  });
 }
 function safe(){
  if(pressing||document.hidden||!document.hasFocus()||now()-idle<4000||now()<pausing)return false;
  if(!atApp()&&(view!=='home'||!['','#home'].includes(location.hash)))return false;
  if(document.activeElement?.matches('input,textarea,select,[contenteditable]')||getSelection()?.toString())return false;
  return !holding()&&!dirty();
 }
 function touch(){
  idle=now();deadline=0;
  if(pending)pending.cancelled=true;
 }
 function message(){
  if(!worker)return 'このブラウザでは自動更新を利用できません。通信できる環境で開き直してください。';
  if(pending)return '新版を開いています…';
  if(due()){
   if(error&&now()<pausing)return error;
   if(holding())return holding();
   if(dirty())return '入力中の内容を保護しています。保存してから更新してください。';
   return deadline?Math.max(1,Math.ceil((deadline-now())/1000))+'秒後に自動更新します':'新版の準備ができました。';
  }
  if(!navigator.onLine)return 'オフラインです。接続が戻ると自動で再確認します。';
  if(applying())return progress||'新しいファイルを準備中です…';
  if(checking||connectJob)return '確認中です…';
  if(error)return error;
  return checked?'更新の確認が完了しました。':'更新を準備しています。';
 }
 // Use the normal screens, so their membership and in-progress checks still apply.
 document.addEventListener('click',ev=>{
  const b=ev.target.closest?.('#up59 .chip');
  if(!b||ev.metaKey||ev.ctrlKey||ev.altKey||ev.shiftKey)return;
  const hash=b.getAttribute('href');
  if(hash){
   addEventListener('hashchange',()=>requestAnimationFrame(()=>{
    if(location.hash!==hash||document.querySelector('dialog[open]'))return;
    if(hash==='#log')machine59.open();
    if(hash==='#hytime')window.hy59.open();
   }),{once:true});
  }else requestAnimationFrame(()=>document.getElementById(b.dataset.tools==='splits'?'race59Start':'p59Film')?.click());
 },true);
 function panel(){
  return `<section class="sec play up33" aria-labelledby="up33title">
   <div class="up34top"><h2 id="up33title">アプリの更新</h2><span>版 ${current}</span></div>
   <p id="up33status" role="status">${message()}</p>
   <small id="up33time"></small>
   <div class="up33row"><button class="btn main" type="button" data-up33-check>更新を確認</button>
    <span id="up33actions" hidden><button class="btn main" type="button" data-newver="go">今すぐ更新</button></span></div>
   <small>新版はホームかこの画面で手が止まると、5秒の予告後に開きます。保存した記録は残ります。</small>
   <details class="up34detail"><summary>今回の変更を見る</summary>
    <p>座面やラックの設定を台ごとに記録。水泳のスタート・ターン分析、HYROXのミニ練習、会員向けのポージング動画見比べを追加しました。</p>
    <div class="up33row" id="up59">
     <a href="#log" class="chip">マシン設定</a><button type="button" class="chip" data-tools="splits">ターン分析</button>
     <a href="#hytime" class="chip">HYROXミニ練習</a><button type="button" class="chip" data-tools="c35-launch-pose">ポーズ動画（会員）</button>
    </div>
   </details>
   <details class="up34detail" id="up34local"><summary>圏外で使う準備</summary>
    <p id="up34files" role="status"></p><small id="up34reader"></small>
    <div class="up33row"><button type="button" class="btn" data-off34="info">保存状態を確認</button>
     <button type="button" class="btn" data-off34="repair" hidden>不足分を取得</button>
     <button type="button" class="btn" data-off34="reader">写真読取を準備（約6MB）</button></div>
    <small>アプリ本体と写真を読む部品の保存を確認します。写真・測定値は送りません。外部リンクには通信が必要です。</small>
    <small id="up34version"></small></details>
   </section>`;
 }
 function paint(){
  if(!atApp()||!$('#up33title'))return;
  text($('#up33status'),message());
  text($('#up33time'),'最終確認　'+when(checked));
  const button=$('[data-up33-check]');
  button.disabled=!worker||!!connectJob||checking||!!pending||!!applying();
  button.hidden=due();
  text(button,error?'もう一度確認':'更新を確認');
  $('#up33actions').hidden=!due();
  $('#up33actions [data-newver=go]').disabled=!!holding()||!!pending;
  const x=inventory,ok=!!worker?.controller;
  text($('#up34files'),io?(io==='reader'?'読取部品を取得中…':io==='repair'?'不足分を取得中…':'確認中…'):
   issue||(!ok?'アプリの準備が終わると確認できます。':x?
    (x.fixed?'復元 '+x.fixed+'件。':'')+'本体 '+(x.total-x.missing)+' / '+x.total+'件'+(x.missing?'。不足があります。':'　準備完了'):'保存状態を確認してください。'));
  text($('#up34reader'),x?'写真読取 '+x.ocr+' / 4件'+(x.ocr===4?'　準備完了':''):'');
  text($('#up34version'),x?'オフライン版　'+x.id:'');
  for(const el of document.querySelectorAll('[data-off34]'))el.disabled=!ok||!!io||el.dataset.off34!=='info'&&!navigator.onLine;
  $('[data-off34=reader]').hidden=x?.ocr===4;
  $('[data-off34=repair]').hidden=!x?.missing;
 }
 async function offline(action){
  if(io||!worker?.controller)return;
  io=action;issue='';paint();
  const channel=new MessageChannel();
  let timeout;
  try{
   const data=await new Promise((ok,no)=>{
    timeout=setTimeout(no,action==='info'?8000:120000);
    channel.port1.onmessage=e=>ok(e.data);
    worker.controller.postMessage({type:'offline34',action},[channel.port2]);
   });
   if(data.error)throw Error();
   inventory=data;
  }catch{issue='確認を完了できません。接続と空き容量を確認し「保存状態を確認」を押してください。'}
  finally{channel.port1.close();clearTimeout(timeout);io='';touch();render()}
 }
 function pause(reason){
  pending=null;deadline=0;pausing=now()+30000;error=reason+' 30秒後に自動で再試行します。';
 }
 function render(){
  if(!bar)return;
  const t=now(),wait=due();
  if(!wait&&!pending){clearInterval(timer);timer=0;deadline=0}
  else if(!timer)timer=setInterval(render,1000);
  if(pending&&t-pending.at>15000)pause('切り替えを確認できません。');
  if(!wait||pending||!safe())deadline=0;
  else{
   if(!deadline||t-tick>2400)deadline=t+5000;
   if(t>=deadline){deadline=0;apply(true);return}
  }
  tick=t;
  bar.hidden=!wait||document.hidden||atApp()||!!holding()||view!=='home'||dirty();
  if(!bar.hidden){
   const b=bar.querySelector('button');b.disabled=!!pending;
   text(bar.querySelector('b'),message());
  }
  text($('.up33entry'),wait?'更新あり':applying()?'更新を準備中':!navigator.onLine?'オフライン':done?'更新済み':'更新を確認');
  paint();
 }
 function reload(){
  try{sessionStorage.setItem('mp-refresh34','1')}catch{}
  location.reload();
 }
 function apply(automatic){
  if(pending||!due()||document.hidden||holding()||automatic&&!safe())return;
  if(!automatic&&dirty()&&!confirm('入力した内容が失われる場合があります。記録を保存済みで、今すぐ更新しますか？'))return;
  if(stale){reload();return}
  if(!reg?.waiting)return;
  error='';pending={at:now(),automatic,cancelled:false};
  try{reg.waiting.postMessage('go')}catch{pause('切り替えに失敗しました。')}
  render();
 }
 function changed(){
  const had=controller;
  controller=worker.controller;inventory=null;
  if(!had||!controller){render();return}
  const job=pending;
  pending=null;stale=true;
  if(job&&!job.cancelled&&!document.hidden&&!holding()&&now()-job.at<=15000&&(!job.automatic||safe()))reload();
  else{touch();render()}
 }
 function retryLater(){
  clearTimeout(retry);
  retry=setTimeout(()=>{if(!document.hidden)check()},Math.min(900000,30000*2**Math.min(fails++,5)));
 }
 function watch(w){
  if(!w||observed.has(w))return;
  observed.add(w);
  w.addEventListener('statechange',()=>{
   if(w.state==='redundant'&&!reg?.waiting){if(!error)error='新版の準備ができません。今の版を保ち、自動で再確認します。';retryLater()}
   if(w.state==='installed'){progress='';error='';fails=0;clearTimeout(retry)}
   setTimeout(render,0);
  });
 }
 async function check(manual=false,gap=0){
  if(!worker||checking||pending||document.hidden||(!manual&&attempted&&now()-attempted<gap))return;
  if(!navigator.onLine){render();return}
  if(!reg){await connect();return}
  if(applying())return;
  attempted=now();checking=true;error='';progress='';render();
  let limit;
  try{
   await Promise.race([reg.update(),new Promise((_,no)=>{limit=setTimeout(no,35000)})]);
   checked=now();store(stamp,String(checked));watch(reg.installing);
   if(!applying()){fails=0;clearTimeout(retry)}
  }catch{error='接続を確認してください。自動で再試行します。';retryLater()}
  finally{clearTimeout(limit);checking=false;render()}
 }
 function bind(r){
  reg=r;
  if(typeof swReg!=='undefined')swReg=r;
  watch(reg.installing);
  reg.addEventListener('updatefound',()=>{watch(reg.installing);render()});
  render();check();
 }
 async function connect(){
  if(!worker)return;
  if(reg)return reg;
  if(connectJob)return connectJob;
  connectJob=worker.register('sw.js',{updateViaCache:'none'});render();
  try{
   const r=await connectJob;error='';bind(r);return r;
  }catch{error='更新の準備ができません。接続が戻ると再試行します。';retryLater()}
  finally{connectJob=null;render()}
 }
 function start(el){
  bar=el;
  try{done=sessionStorage.getItem('mp-refresh34')==='1';sessionStorage.removeItem('mp-refresh34')}catch{}
  const prior=read(installed);if(prior&&prior!==current)done=true;
  store(installed,current);
  if(done)setTimeout(()=>{done=false;render()},20000);
  $('#moreMine')?.insertAdjacentHTML('afterbegin','<a href="#app"><b>更新とオフライン</b><small>保存状態の確認</small></a>');
  $('#v-home .hero p')?.insertAdjacentHTML('beforeend','<a class="up33entry" href="#app">更新を確認</a>');
  document.addEventListener('click',e=>{
   if(e.target.closest('[data-up33-check]'))check(true);
   const btn=e.target.closest('[data-off34]');if(btn)offline(btn.dataset.off34);
  });
  document.addEventListener('toggle',e=>{if(e.target.id==='up34local'&&e.target.open)offline('info')},true);
  addEventListener('hashchange',()=>setTimeout(render,0));
  if(!worker)return;
  worker.addEventListener('controllerchange',changed);
  worker.addEventListener('message',e=>{
   const m=e.data;
   if(m?.type!=='release34'||!reg||e.source!==reg.installing)return;
   if(m.stage==='saving')progress='本体を準備中　'+m.count+' / '+m.total+'件';
   if(m.stage==='space')error='保存容量が足りません。サイトデータを消さず、端末に空き容量を確保してください。';
   render();
  });
  for(const kind of ['input','change','keydown','click','wheel','scroll','pointerdown','pointerup','pointercancel','focusin','blur','pagehide','hashchange']){
   addEventListener(kind,e=>{
    if(kind==='blur'&&e.target!==window)return;
    if(kind==='input'||kind==='change')edited.add(e.target);
    if(kind==='pointerdown')pressing=true;
    if(['pointerup','pointercancel','blur','pagehide'].includes(kind))pressing=false;
    const counting=deadline;touch();if(counting)setTimeout(render,0);
   },{capture:true,passive:true});
  }
  const resume=()=>{touch();render();if(!document.hidden)check(false,60000)};
  document.addEventListener('visibilitychange',resume);
  addEventListener('focus',resume);
  addEventListener('pageshow',resume);
  addEventListener('online',()=>check());addEventListener('offline',render);
  setInterval(()=>check(false,10*60000),60000);
  render();
 }
 function act(what){if(what==='go')apply(false)}
 return {start,connect,bind,act,render,panel};
})();
