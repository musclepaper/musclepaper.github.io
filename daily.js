// Daily dashboard. No new network requests or account identifiers.
const dayCoach=(()=>{
 const key='muscle-paper-weekdesk';
 const actions={gym:['筋トレ','log'],swim:['水泳','swimtoday'],hyrox:['HYROX','hyrox'],rest:['休養',''],free:['未定','']};
 const prefs=()=>{
  const p=load(key,{})||{};
  return {goals:p.goals&&typeof p.goals==='object'?p.goals:{},target:Number.isInteger(p.target)&&p.target>0&&p.target<=7?p.target:3,
    plan:Array.from({length:7},(_,i)=>Object.hasOwn(actions,p.plan?.[i])?p.plan[i]:'free'),
    notes:p.notes&&typeof p.notes==='object'&&!Array.isArray(p.notes)?p.notes:{},
    watch:typeof p.watch==='string'?p.watch:'',compact:!!p.compact};
 };
 const write=p=>{if(!keep(key,p)){alert('保存できませんでした。端末の空き容量をご確認ください。');return false}return true};
 const feel=['未選択','軽めに','いつも通り','好調','休みたい'];
 const num=n=>Math.round(n).toLocaleString('ja-JP');
 const button=(id,text,c='')=>`<button type="button" class="dcBtn ${c}" data-dc="${id}">${text}</button>`;
 const link=(h,t,c='')=>`<a class="dcBtn ${c}" href="#${h}">${t}</a>`;
 const summary=(xs,hs,from,end)=>{
   const span=l=>l.d>=from&&l.d<=end;
   const list=xs.filter(l=>span(l)&&isWork(l)),gym=list.filter(l=>l.k==='g'),swim=list.filter(l=>l.k==='s'),hy=hs.filter(span);
   const sum=(a,fn)=>a.reduce((s,l)=>s+fn(l),0);
   const active=new Set([...list,...hy].map(l=>l.d));
   return {active,n:active.size,gym,swim,hy,sets:sum(gym,rvSets),kg:Math.round(sum(gym,rvVol)),dist:sum(swim,l=>l.dist),minutes:Math.round(sum(hy,l=>l.t)/60)};
 };
 function model(xs=logs()){
  const d=today(),mon=monOf(d),p=prefs(),hs=hyLogs(),w=summary(xs,hs,mon,d),a=d-mon,note=p.notes[d]||{},plan=p.plan[a],run=hyRun(),busy=!!draft()||!!run;
  const k=draft()?'gym':run?'hyrox':actions[plan]?.[1]?plan:modeNow();
  return {xs,hs,d,mon,p,w,a,note,plan,k,busy};
 }
 function days(o){
  return '<div class="dcDays">'+Array.from('月火水木金土日',(l,i)=>{
   const date=o.mon+i,done=o.w.active.has(date),s=o.p.plan[i],planned=s!=='free',isToday=date===o.d;
   return `<button type="button" class="${done?'done ':''}${isToday?'now':''}" data-dc="day:${i}" aria-label="${dstr(date)} ${actions[s][0]} ${done?'記録あり':''}"><small>${l}</small><b>${done?'✓':planned?({gym:'筋',swim:'泳',hyrox:'H',rest:'休'})[s]:new Date(date*86400000).getUTCDate()}</b></button>`;
  }).join('')+'</div>';
 }
 function guidance(o,n){
  if(o.busy)return n;
  const {k,plan,note,w,d,xs}=o;
  if((note.f===4||plan==='rest')&&!w.active.has(d))return {t:'今日は休養の日',s:'予定はいつでも変更できます。今日は記録の振り返りだけでもOK。',b:[button('report','振り返る','primary')]};
  if(w.active.has(d))return {t:'今日の練習を記録しました',s:w.n>=o.p.target?'今週の目標達成！　次は先週との変化を見てみよう。':'今週の目標まであと'+(o.p.target-w.n)+'日。休みの日も予定に入れられます。',b:[button('report','成果を見る','primary')]};
  if(note.f===1)return {t:'今日は軽めに',s:'時間や本数を減らすか、休みに切り替えましょう。',b:[button('quick:'+k+':'+(note.min||10),'短い案を見る','primary')]};
  if(note.min||actions[plan][1]){
    const last=(k==='gym'?xs.filter(l=>l.k==='g'):k==='swim'?swSwims(xs):o.hs).filter(l=>l.d<d).at(-1);
    return {t:'今日は'+actions[k][0]+(note.min?'・'+note.min+'分':''),s:(last?'前回は'+dstr(last.d)+'。':'')+(note.min?'持ち時間に合わせて組みます。':'予定に合わせて練習を始めよう。'),b:[note.min?button('quick','内容を見る','primary'):link(actions[k][1],'始める','primary')]};
  }
  return n;
 }
 function home(xs,k,n){
  const o=model(xs),{w,p,d,mon,a,note,plan}=o;
  if(k!==o.k)n=o.k==='hyrox'?hyNowState():o.k==='swim'?swNowState(xs):nowState(xs);
  const pick=guidance(o,n),last=xs.filter(l=>l.k==='g'&&l.d<=d).at(-1);
  const repeat=last&&!o.busy&&o.k==='gym'&&last.d<d&&plan!=='rest'&&note.f!==4?button('repeat','前回を使う'):'';
  return `<div class="dc">${studioRace()}<div class="dcTop"><button data-dc="report" type="button">今週の練習　<strong>${w.n}</strong> / ${p.target}日　›</button>${button('plan','曜日・目標')}</div>
  ${p.compact?'':days(o)}
  <div class="dcLead"><div><strong>${pick.t}</strong><p>${pick.s||''}</p></div>${pick.b.find(Boolean)||link(actions[o.k][1],'開く','primary')}</div>
  <div class="dcNav">${button('check',note.f?feel[note.f]:'今日の調子')}${repeat||button('quick','時短メニュー')}${button('insight','伸びを見る')}</div></div>`;
 }
 const entries=(o,d)=>[...o.xs.filter(l=>l.d===d).map(l=>l.k==='g'?esc(l.n)+'・'+rvSets(l)+'セット':'水泳 '+num(l.dist)+'m'+(l.tm?.length?'・タイム'+l.tm.length+'件':'')),...o.hs.filter(l=>l.d===d).map(l=>'HYROX '+swT(l.t))];
 const fields=(o,i)=>`<label>${'月火水木金土日'[i]}曜<select name="d${i}">${Object.entries(actions).map(([k,[t]])=>`<option value="${k}" ${o.p.plan[i]===k?'selected':''}>${t}</option>`).join('')}</select></label>`;
 const opts=(n,list)=>list.map(([k,t])=>`<option value="${k}" ${+k===+n?'selected':''}>${t}</option>`).join('');
 const form=(id,body)=>`<form data-dcform="${id}">${body}<button class="dcBtn primary">保存する</button></form>`;
 function planView(o){
  return '<h2>毎週の予定</h2><p>目標は3競技の合計。同じ日に複数の記録があっても1日です。既存のマイセットや大会計画は変えません。</p>'+form('plan',`<label>週の目標<select name="target">${opts(o.p.target,Array.from({length:7},(_,i)=>[i+1,i+1+'日']))}</select></label><div class="dcGrid">${o.p.plan.map((_,i)=>fields(o,i)).join('')}</div><label><input type="checkbox" name="compact" ${o.p.compact?'checked':''}> ホームの曜日列を隠す</label>`);
 }
 function check(o){
  return '<h2>今日の調子</h2><p>今日だけの設定です。体調のメモは画像に含めません。</p>'+form('check',`<label>気分・体力<select name="f">${opts(o.note.f||0,feel.map((t,i)=>[i,t]))}</select></label><label>使える時間<select name="min">${opts(o.note.min||0,[0,10,15,20,30].map(t=>[t,t?t+'分':'指定なし']))}</select></label><label>ひとこと<input name="memo" type="text" maxlength="90" placeholder="例　昨日は脚が重かった" value="${esc(String(o.note.memo||''))}"></label>`);
 }
 function dayView(o,i){
  const d=o.mon+i,n=o.p.notes[d]||{},f=foods().filter(x=>x[1]===d),s=sumOf(f),xs=entries(o,d);
  return `<h2>${dstr(d)}</h2>${xs.map(x=>'<p class="dcBox">'+x+'</p>').join('')||'<p>練習の記録はまだありません。</p>'}
  ${n.f?'<p>調子　'+feel[n.f]+'</p>':''}${n.memo?'<p>'+esc(String(n.memo))+'</p>':''}
  ${f.length?'<p>食事 '+num(s[0])+' kcal ／ たんぱく質 '+num(s[1])+' g</p>':''}
  ${form('day',fields(o,i))}${d===o.d?button('check','今日の調子'):''}${button('report','今週をまとめて見る')}`;
 }
 function report(o){
  const w=o.w,prev=summary(o.xs,o.hs,o.mon-7,o.d-7),past=Array.from({length:4},(_,i)=>summary(o.xs,o.hs,o.mon-(3-i)*7,Math.min(o.d,o.mon-(3-i)*7+6)));
  const metric=(label,k,u)=>`<div class="dcMetric"><span>${label}</span><b>${num(w[k])}${u}</b><small>先週 ${num(prev[k])}${u}</small></div>`;

  return `<h2>今週のふり返り</h2><p>${dstr(o.mon)} 〜 ${dstr(o.d)}　目標 ${w.n} / ${o.p.target}日</p>${days(o)}<div class="dcGrid">${metric('筋トレ','sets','セット')+metric('総重量','kg','kg')+metric('水泳','dist','m')+metric('HYROX','minutes','分')}</div>
  <p>先週は同じ曜日まで。記録がない日は0で集計します。</p><h3>4週間の練習日数</h3>${past.map((a,i)=>`<div class="dcBar"><small>${i===3?'今週':dstr(o.mon-(3-i)*7).split('（')[0]+'〜'}</small><progress value="${a.n}" max="7"></progress><b>${a.n}日</b></div>`).join('')}
  <div class="dcActions">${button('card','画像にする','primary')}${button('insight','種目別に見る')}${button('plan','目標を変更')}</div>`;
 }
 function lifts(o){
  const map=new Map();
  for(const l of o.xs)if(l.k==='g'&&l.d<=o.d)for(const [name,sets] of l.x){
   const valid=real(sets).filter(([w,r])=>w>=0&&r>0);if(!valid.length)continue;
   if(!map.has(name))map.set(name,new Map());
   const by=map.get(name);
   for(const [w,r] of valid){const b=by.get(l.d);if(!b||w>b.w||w===b.w&&r>b.r)by.set(l.d,{d:l.d,w,r})}
  }
  return [...map].map(([n,a])=>[n,[...a.values()].sort((x,y)=>x.d-y.d)]).sort((a,b)=>b[1].at(-1).d-a[1].at(-1).d);
 }
 function insight(o,pick){
  const list=lifts(o),i=Number.isInteger(pick)&&list[pick]?pick:Math.max(0,list.findIndex(([n])=>n===o.p.watch));
  const bests=list.filter(([,a])=>a.length>1&&a.at(-1).d>=o.mon&&a.slice(0,-1).every(x=>x.w<a.at(-1).w||x.w===a.at(-1).w&&x.r<a.at(-1).r));
  const swim=swAll().filter(x=>x.d<=o.d).sort((x,y)=>x.d-y.d),last=swim.at(-1),older=last&&swim.slice(0,-1).filter(x=>x.k===last.k).at(-1);
  const hy=o.hs.filter(x=>x.d<=o.d&&hyFull(x)),race=hy.at(-1),before=race&&hy.slice(0,-1).filter(x=>x.dv===race.dv).at(-1);
  let body='<h2>伸びを見る</h2>';
  if(list.length){
   const [name,all]=list[i]||list[0],top=all.at(-1),prev=all.at(-2),a=all.slice(-6),weighted=a.some(x=>x.w>0),max=Math.max(...a.map(x=>weighted?x.w:x.r),1);
   const label=x=>x.w?numWeight(x.w)+'kg × '+x.r+'回':x.r+'回';
   const goal=o.p.goals['lift:'+name];
   const achieved=goal&&all.some(x=>x.w>=goal.w&&x.r>=goal.r);
   const goalLine=goal?`<div class="dcBox"><b>目標　${Number(goal.w)}kg × ${Number(goal.r)}回</b><p>${achieved?'達成した記録があります！':top.w<goal.w?'直近の重量との差 '+numWeight(goal.w-top.w)+'kg':'直近の重量であと'+Math.max(0,goal.r-top.r)+'回'}</p><button type="button" class="dcBtn" data-dc="removegoal:${i}">目標を外す</button></div>`:'';
   body+=`<p>今週の直近記録で自己ベスト　${bests.length}種目</p><select aria-label="比較する種目" id="dcLift">${opts(i,list.map(([n],j)=>[j,esc(n)]))}</select>
   <div class="dcBox"><b>${esc(name)}　${label(top)}</b><p>${prev?'前回 '+label(prev)+' → '+(top.w!==prev.w?'重量 '+signed(top.w-prev.w)+'kg':'同じ重量で '+signed(top.r-prev.r)+'回'):'次の記録から比較できます。'}</p></div>
   ${a.map(x=>`<div class="dcBar"><small>${dstr(x.d).split('（')[0]}</small><progress value="${weighted?x.w:x.r}" max="${max}"></progress><small>${label(x)}</small></div>`).join('')}
   <p>各日の最も重いセットを比較。同じ重量なら回数を優先。棒は重量（全て0kgなら回数）です。</p>${button('watch:'+i,o.p.watch===name?'固定を解除':'この種目を先頭に固定')}
   ${goalLine}<details><summary style="padding:14px 0;cursor:pointer">この種目の目標を設定</summary>${form('goal',`<input type="hidden" name="lift" value="${i}"><div class="dcGrid"><label>重量（kg）<input type="number" name="w" min="0" max="1000" step="0.01" required value="${Number(goal?.w??top.w)}"></label><label>回数<input type="number" name="r" min="1" max="999" required value="${Number(goal?.r??top.r)}"></label></div>`)}</details>`;
  } else body+='<p>筋トレの記録を残すと重量と回数を比較できます。</p>';
  body+='<h3>水泳</h3><p>'+(last?esc(swName(last.e))+'　'+swT(last.t)+(older?' ／ 前回比 '+signed(last.t-older.t)+'秒':''):'同じ泳法・距離・プール長で比較します。')+'</p><h3>HYROX</h3><p>'+(race?swT(race.t)+(before?' ／ 前回比 '+signed(race.t-before.t)+'秒':''):'同じ部門のフル計測を比較します。')+'</p><div class="dcActions">'+link('past','筋トレ記録')+link('swimtime','水泳タイム')+link('hytime','HYROX計時')+'</div>';
  return body;
 }
 const numWeight=x=>String(Math.round(x*100)/100),signed=x=>(x>0?'+':'')+numWeight(x);
 function quick(o,s=o.k,t=o.note.min||15){
  const light=o.note.f===1,rest=o.note.f===4||o.plan==='rest';

  const parts=splitTime(t);
  const names=gymNames(o,t);
  const focus=s==='gym'?names.map(esc).join('・')+'。各'+(light?1:t<=15?2:3)+'セットまで、余力を残す。':s==='swim'?'プールの長さに合わせて'+swGet().c+'mずつ、楽に泳ぐ。壁についたら呼吸を整えてから次へ。':'ウォーキングと、短い距離のファーマーズキャリーを交互に。器具がなければ歩くだけでもOK。';
  return `<h2>すきま時間で練習</h2><div class="dcActions">${['gym','swim','hyrox'].map(k=>button('quick:'+k+':'+t,actions[k][0],s===k?'primary':'')).join('')}</div><div class="dcActions">${[10,15,20,30].map(x=>button('quick:'+s+':'+x,x+'分',x===t?'primary':'')).join('')}</div>
  ${rest?'<p>今日は休みを選んでいます。次回の参考にどうぞ。</p>':''}
  <p class="dcBox">準備　${parts[0]}分<br>ゆっくり体を動かす</p><p class="dcBox">メイン　${parts[1]}分<br>${focus}</p><p class="dcBox">整理　${parts[2]}分<br>楽な動きに戻して終了</p><p>休みを含む時間の目安。無理にこなさず、痛みや違和感があれば中止してください。</p>
  ${!rest?button('timer:'+s+':'+t,'3段階タイマーを開始','primary'):''}
  ${!rest&&s==='gym'&&!draft()?button('begin:'+t,'種目を記録画面にセット'):link(actions[s][1],s==='gym'?'トレを開く':'記録画面へ')}`;
 }
 const splitTime=t=>[Math.ceil(t*.2),t-Math.ceil(t*.2)-Math.ceil(t*.15),Math.ceil(t*.15)];
 let tickId=0,sound=null;
 function stopClock(){
  clearInterval(tickId);tickId=0;
  if(sound)sound.close().catch(()=>{});sound=null;
 }
 function clock(s,t){
  if(!Object.hasOwn(MODES,s)||![10,15,20,30].includes(t)||tickId)return;
  const sections=splitTime(t),names=['準備','メイン','整理'],text=Array.from($('dcBody').querySelectorAll('.dcBox'),p=>p.innerText.split('\n').pop());
  let start=performance.now(),paused=null,stage=-1,muted=false;
  try{sound=new AudioContext();sound.resume().catch(()=>{})}catch{}
  function beep(n){
   if(!sound||muted||sound.state!=='running')return;
   const osc=sound.createOscillator(),vol=sound.createGain();
   osc.frequency.value=n===3?1040:700;vol.gain.value=.11;
   osc.connect(vol);vol.connect(sound.destination);osc.start();osc.stop(sound.currentTime+.24);
  }
  $('dcBody').innerHTML=`<h2>${actions[s][0]}・${t}分</h2><div class="dcBox"><h3 id="dcStage" aria-live="polite"></h3><b id="dcClock" style="font:700 46px monospace"></b><progress id="dcElapsed" value="0" max="${60*t}"></progress><p id="dcHint"></p></div><div class="dcActions"><button type="button" id="dcPause" class="dcBtn primary">一時停止</button><button type="button" id="dcMute" class="dcBtn">音を切る</button></div><p>画面を開いたまま使ってください。閉じると計時は終了します。練習の実績は自動で保存しません。</p><div id="dcAfter"></div>`;
  function tick(){
   if(!$('dcClock')){stopClock();return}
   const elapsed=Math.max(0,(performance.now()-start)/1000),end=[sections[0]*60,(sections[0]+sections[1])*60,t*60];
   const i=end.filter(b=>b<=elapsed).length;
   const remain=Math.max(0,Math.ceil((end[i]||0)-elapsed));
   if(i!==stage){
     if(stage>=0)beep(i);
     stage=i;$('dcStage').textContent=names[i]||'終了！';
     $('dcHint').textContent=text[i]||'おつかれさま！練習を記録しておきましょう。';
   }
   $('dcElapsed').value=Math.min(t*60,elapsed);
   $('dcClock').textContent=Math.floor(remain/60)+':'+String(remain%60).padStart(2,'0');
   if(i===3){
    clearInterval(tickId);tickId=0;
    $('dcPause').hidden=true;$('dcMute').hidden=true;
    $('dcAfter').innerHTML=s==='gym'&&!draft()?button('begin:'+t,'記録を入力','primary'):link(actions[s][1],'記録画面へ','primary');
   }
  }
  $('dcPause').onclick=()=>{
   if(paused===null)paused=performance.now();
   else {start+=performance.now()-paused;paused=null}
   $('dcPause').textContent=paused===null?'一時停止':'再開';
  };
  $('dcMute').onclick=()=>{muted=!muted;$('dcMute').textContent=muted?'音を出す':'音を切る'};
  if(!sound)$('dcMute').hidden=true;
  tickId=setInterval(()=>{if(paused===null)tick()},200);tick();
 }
 function gymNames(o,t){
  const last=o.xs.filter(l=>l.k==='g'&&l.d<o.d).at(-1),a=last?.x.filter(x=>real(x[1]).length).slice(0,t<=15?2:3).map(x=>x[0]);
  return a?.length?a:['スクワット','壁腕立て伏せ'];
 }
 function render(dest,idx){
  const [page,arg,minutes]=dest.split(':'),o=model();
  let dialog=$('dcDialog');
  if(!dialog){
    dialog=document.createElement('dialog');dialog.id='dcDialog';dialog.className='dc';dialog.setAttribute('aria-label','トレーニングノート');
    document.body.append(dialog);dialog.addEventListener('close',()=>{stopClock();dialog.remove()});
    dialog.innerHTML=button('exit','閉じる','dcClose')+'<div id="dcBody"></div>';dialog.showModal();
    dialog.addEventListener('click',e=>{if(e.target.closest('a[href]'))dialog.close()});
  }
  $('dcBody').innerHTML=page==='report'?report(o):page==='plan'?planView(o):page==='day'?dayView(o,+arg):page==='insight'?insight(o,idx??(arg===undefined?undefined:+arg)):page==='quick'?quick(o,arg,Number(minutes)||undefined):page==='repeat'?repeatView(o):check(o);
  dialog.scrollTop=0;
 }
 function repeatView(o){
  const last=o.xs.filter(l=>l.k==='g'&&l.d<o.d).at(-1);
  return !last||draft()?'<p>進行中の記録を優先してください。</p>':`<h2>前回の内容を使う</h2><p>${dstr(last.d)}　${esc(last.n)}</p>${last.x.map(([n,sets])=>'<p class="dcBox">'+esc(n)+'　'+sets.length+'セット</p>').join('')}<p>種目とセット数を引き継ぎます。実績は新しく入力してください。</p>${button('reuse:'+last.id,'この内容で始める','primary')}`;
 }
 function redraw(){if(!$('v-home').hidden)drawToday()}
 document.addEventListener('change',e=>{if(e.target.id==='dcLift')render('insight',+e.target.value)});
 document.addEventListener('submit',e=>{
  const kind=e.target.dataset.dcform;if(!kind)return;
  e.preventDefault();const data=new FormData(e.target),p=prefs(),d=today();
  if(kind==='goal'){
   const i=+data.get('lift'),n=lifts(model())[i]?.[0];if(!n)return;
   p.goals['lift:'+n]={w:+data.get('w'),r:+data.get('r')};
   if(write(p))render('insight',i);return;
  }
  if(kind==='plan'){p.target=+data.get('target');p.compact=data.has('compact')}
  if(kind==='check'){
    p.notes[d]={f:+data.get('f'),min:+data.get('min'),memo:String(data.get('memo')||'').trim().slice(0,90)};
    for(const k in p.notes)if(+k<d-89)delete p.notes[k];
  }
  p.plan=p.plan.map((v,i)=>data.get('d'+i)||v);
  if(write(p)){$('dcDialog').close();redraw()}
 });
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-dc]');if(!b)return;
   e.preventDefault();
   const dest=b.dataset.dc,[a,v]=dest.split(':'),dialog=$('dcDialog');
   if(a==='exit')return dialog?.close();
   if(a==='timer')return clock(v,+dest.split(':')[2]);
   if(a==='removegoal'){
    const o=model(),n=lifts(o)[+v]?.[0];delete o.p.goals['lift:'+n];if(write(o.p))render('insight',+v);return;
   }
   if(a==='watch'){const o=model(),n=lifts(o)[+v]?.[0];if(n){o.p.watch=o.p.watch===n?'':n;if(write(o.p))render('insight')}return}
   if(a==='reuse'||a==='begin'){
    const o=model();if(draft()){dialog?.close();location.hash='log';return}
    if(a==='reuse'){
      const l=o.xs.find(l=>l.id===v&&l.k==='g');if(!l)return;
      dialog?.close();startLog(l.n,l.x.map(x=>[x[0],x[1].length,x[2],restOf(x[0]),x[1].map(z=>kindOf(z[2]))]));
    }else{
      dialog?.close();startLog(v+'分のトレ',gymNames(o,+v).map(n=>[n,o.note.f===1?1:+v<=15?2:3,0,restOf(n)]));
    }
    return;
   }
   if(a==='card'){
    const {w,mon,d,p}=model();dialog?.close();
    rvCard({name:'今週の練習',head:dstr(mon)+' 〜 '+dstr(d),big:'今週は '+w.n+'日 練習',kpis:[[w.sets+'','セット'],[num(w.dist)+'m','水泳'],[w.minutes+'分','HYROX']],rows:[['週の目標',p.target+'日'],['筋トレの総重量',num(w.kg)+'kg'],['練習した曜日',Array.from('月火水木金土日').filter((_,i)=>w.active.has(mon+i)).join('・')||'未記録']]});return;
   }
   render(dest);
 });
 window.addEventListener('hashchange',()=>$('dcDialog')?.close());
 window.addEventListener('pageshow',redraw);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)redraw()});
 function answer(q){
  const z=q.normalize('NFKC').replace(/\s/g,'');
  if(/今週.{0,10}(何回|何日|何セット|何メートル|何m|まとめ|振り返|ふり返|練習量|トレ量|どれくらい)/i.test(z)&&!/すべき|したら|すれば|おすすめ|した方|がいい|理想|目安|頻度/.test(z)){
   const {w,p}=model();
   return `<p>この端末で月曜から今日までに練習したのは <b>${w.n}日</b>。週の目標は${p.target}日です。</p><p>筋トレ ${w.sets}セット・水泳 ${num(w.dist)}m・HYROX ${w.minutes}分</p>${button('report','先週と比較する')}`;
  }
  if(/(前回|自分|私|僕|記録).*(伸び|成長|比べ|比較|強くな|速くな)|自己ベスト.*(見せ|表示|達成)/.test(z)){
   const rows=lifts(model()),i=rows.findIndex(([n])=>z.includes(n)||n==='ベンチプレス'&&z.includes('ベンチ'));
   if(i>=0&&!/水泳|クロール|泳ぎ/.test(z)){
    const [n,a]=rows[i],last=a.at(-1),prev=a.at(-2);
    return `<p>${esc(n)}の直近は${last.w}kg × ${last.r}回。${prev?'前回は'+prev.w+'kg × '+prev.r+'回。':'次回から比較できます。'}各日の最も重いセットで比べています。</p>${button('insight','記録を見る')}`;
   }
   return '<p>記録した重量・回数、同条件の水泳タイム、HYROXのフル計測を比べられます。</p>'+button('insight','記録を比べる');
  }
  const t=z.match(/(?:^|[^0-9])(10|15|20|30)分/);
  if(t&&/時短|しかない|しか時間|すきま|隙間|短い練習/.test(z)){
   const k=/泳|クロール/.test(z)?'swim':/ハイロックス|hyrox/i.test(z)?'hyrox':/筋トレ/.test(z)?'gym':modeNow();
   return '<p>'+actions[k][0]+'を準備・メイン・整理に分けて、休憩込みで組みます。</p>'+button('quick:'+k+':'+t[1],t[1]+'分の案を見る');
  }
  return '';
 }
 return {home,model,summary,answer};
})();
