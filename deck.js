// 端末内だけで使うチーム計時とハイブリッド練習
(() => {
 const key='mp-pool-draft-v1', results='mp-deck-result-v1';
 document.addEventListener('click', e=>{
  const query=e.target.closest('[data-pool-query]');
  if(query){
    const [s,t,g]=query.dataset.poolQuery.split(':');
    if(mpUnlocked()&&[g,t,s].every((v,i)=>SWQ[i][2].some(x=>x[0]===v))){
      const m=swGet();swKeep({...m,s,t,g,p:m.s===s?m.p:0});
    }
    location.hash='swim';return;
  }
  const b=e.target.closest('[data-hybrid],[data-pool]');
  if(!b || document.getElementById('deck'))return;
  const hybrid=!!b.dataset.hybrid, plan=b.dataset.pool==='plan';
  if(plan&&!mpUnlocked())return;
  const box=document.createElement('dialog');
  box.id='deck';document.body.append(box);
  const el=id=>box.querySelector('#'+id);
  let timer,ctx,lock,active=false,history=[],rows=[],start=0;
  const clean=()=>{clearInterval(timer);lock?.release().catch(()=>{});ctx?.close().catch(()=>{});ctx=null;active=false};
  const exit=()=>{if(active&&!confirm('計時を終了しますか？'))return;clean();box.close();box.remove()};
  box.oncancel=e=>{e.preventDefault();exit()};
  box.innerHTML='<button id="leave" style="float:right">閉じる</button><h2>'+(hybrid?'HYROX 練習':'チーム計時')+'</h2><div id="panel"></div><p id="status" role="status"></p><div id="out"></div>';
  el('leave').onclick=exit;
  box.showModal();
  const panel=el('panel'),status=t=>el('status').textContent=t;
  function enable(sound=true){
    swBeatStop();active=true;
    if(sound)try{ctx=new AudioContext();ctx.resume().catch(()=>status('音が使えません。画面で確認してください。'))}catch{status('音が使えません。画面で確認してください。')}
    navigator.wakeLock?.request('screen').then(x=>{if(active)lock=x;else x.release()}).catch(()=>{});
  }
  function tone(high){
    if(!ctx||ctx.state==='closed')return;
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.frequency.value=high?1040:620;g.gain.value=.14;o.connect(g);g.connect(ctx.destination);
    o.start();o.stop(ctx.currentTime+(high?.36:.13));
  }
  const now=()=>performance.now()/1000;
  const show=()=>{
    const text=history.join('\n');
    el('out').innerHTML='<div class="grid"><button id="undo">1つ戻す</button><button id="copy">結果をコピー</button></div><p id="times" style="white-space:pre-wrap"></p>';
    el('times').textContent=history.slice().reverse().join('\n');
    el('copy').onclick=()=>copyText(text,el('copy'));
    el('undo').disabled=!history.length;
    el('undo').onclick=()=>{if(!history.length)return;history.pop();rows.pop();show();if(hybrid)hyDraw()};
    if(history.length){if(!keep(results+(hybrid?'h':'s'),text))status("保存できません。結果をコピーしてください。")}
    else if(active&&rows.length===0&&last)keep(results+(hybrid?'h':'s'),last);
  };
  const last=load(results+(hybrid?'h':'s'),'');
  if(typeof last==='string'&&last){el('out').innerHTML='<details><summary>前回の計時結果</summary><p style="white-space:pre-wrap"></p></details>';el('out').querySelector('p').textContent=last}
  const stations=['スキーエルゴ','そり押し','そり引き','バーピー幅跳び','ローイング','ファーマーズキャリー','サンドバッグランジ','ウォールボール'];
  let steps=[];
  function hyDraw(){
    const i=rows.length;
    el('next').textContent=steps[i]?'完了 → '+steps[i]:'全区間終了';
    el('next').disabled=!steps[i];
    el('stage').textContent=steps[i]? (i+1)+' / '+steps.length+'　'+steps[i]:'合計 '+swT(rows.at(-1));
    if(!steps[i]){el('clock').textContent=swT(rows.at(-1));active=false;}else active=true;
    if(steps[i])el('next').textContent='この区間を完了';
  }
  if(hybrid){
    panel.innerHTML='<p>1km走と種目を交互に8周。短縮練習なら距離と周回数を変えられます。重量・回数は自分で調整してください。</p><div class="grid"><label>ラン（m）<input id="meters" type="number" value="1000"></label><label>周回数（1〜8）<input id="rounds" type="number" value="8"></label></div><ol>'+stations.map(x=>'<li>'+x+'</li>').join('')+'</ol><button class="start" id="go">区間計時を開始</button>';
    el('go').onclick=()=>{
      const n=+el('rounds').value,m=+el('meters').value;
      if(!Number.isInteger(n)||n<1||n>8||!Number.isInteger(m)||m<1||m>10000)return status('距離は1〜10000m、周回は1〜8の整数です。');
      steps=stations.slice(0,n).flatMap((s,i)=>[(i+1)+'周目 '+m+'m走',s]);
      panel.innerHTML='<h3 id="stage"></h3><div class="clock" id="clock"></div><button class="start" id="next"></button>';
      status('');enable();start=now();hyDraw();show();
      timer=setInterval(()=>{if(rows.length<steps.length)el('clock').textContent=swT(now()-start-(rows.at(-1)||0))},100);
      el('next').onclick=()=>{const t=now()-start,i=rows.length;if(!steps[i]||t-(rows.at(-1)||0)<.4)return;history.push(steps[i]+' '+swT(t-(rows.at(-1)||0))+' ／ 累計 '+swT(t));rows.push(t);tone(true);show();hyDraw()};
    };
    return;
  }
  // 各コースを出発順の枠に分ける。着いた瞬間の通算値は選手を直しても変えない。
  box.classList.add('pool64');
  const draft=load(key,{})||{};
  const initial=plan?swMake(swCur()).B.map(x=>x.d+' '+x.n+' '+Math.ceil(x.c||x.sec)+' 0 '+x.h+' '+x.w).join('\n'):draft.text||'50 4 60 30 クロール\n100 2 120 0 プル';
  panel.innerHTML='<div class="p64lead"><b>何人が、何コースで泳ぐ？</b><small>名前なしで均等に振り分け。到着を押すと出発の時差を引きます。</small></div>'+
   '<div class="grid">'+[['people','人数',20],['lanes','コース数',4],['gap','出発の時差（秒）',5],['lead','開始前（秒）',5]].map(([id,label,v])=>'<label>'+label+'<input id="'+id+'" type="number" inputmode="numeric" value="'+(Number.isInteger(draft[id])?draft[id]:v)+'"></label>').join('')+'</div>'+
   '<label>練習内容<small>距離m　本数　出発間隔秒　セット後の休み秒　種目</small><textarea aria-label="練習内容" id="sets" rows="3"></textarea></label>'+
   '<div id="p64Preview" aria-live="polite"></div><label class="p64check"><input type="checkbox" id="p64Sound" checked>3秒前から予告音、各組の出発で合図</label>'+
   '<button class="start" id="go">よーい、スタート</button><button id="save">練習を端末に保存</button>'+
   '<details><summary>計時の使い方</summary><p>全コースでは出発順に到着を押します。追い越しがあるときはコースを選んで番号ごとに計時。違う番号を押したら、停止中か終了後に着いた時刻を移せます。</p>'+
   '<p>例の「50 4 60 30」は50mを4本、60秒間隔で出発し、4本目の60秒後からさらに30秒休みます。最後の休みも予定に含みます。</p>'+
   '<p>計時中は画面を開いたままにしてください。画面を隠すと自動で止まります。停止中の実時間は含みません。前回の結果は今回の最初の到着・欠測で更新します。</p></details>';
  el('sets').value=initial;
  let counts=[],events=[],starts=[],gap,total;
  function read(){
    const [people,lanes,g,lead]=['people','lanes','gap','lead'].map(k=>el(k).value===''?NaN:+el(k).value);
    if(![people,lanes,g,lead].every(Number.isInteger)||people<1||people>100||lanes<1||lanes>Math.min(12,people)||g<0||g>60||lead<0||lead>60)throw Error('人数1〜100、コース1〜12（人数以内）、時差と開始前は0〜60秒の整数で入力してください。');
    gap=g;counts=Array.from({length:lanes},(_,i)=>Math.ceil((people-i)/lanes));
    const text=el('sets').value.trim();if(text.length>6000)throw Error('6000文字以内で入力してください。');
    starts=[];events=[];total=0;
    let set=0;
    for(const [i,line] of text.normalize('NFKC').split(/\n/).entries()){
      if(!line.trim())continue;
      const m=/^(\d+)[\s,×x]+(\d+)[\s,×x]+(\d+)[\s,×x]+(\d+)(?:[\s,]+(.*))?$/.exec(line.trim());
      if(!m)throw Error((i+1)+'行目は、距離・本数・出発間隔・休みを整数で入れてください。');
      const [d,n,c,r]=m.slice(1,5).map(Number),name=m[5]||'';
      if(d<1||d>10000||n<1||n>100||c<1||c>7200||r>3600||starts.length+n>300)throw Error((i+1)+'行目を確認。距離1〜10000m、本数1〜100本（計300本）、間隔1〜7200秒、休み0〜3600秒です。');
      if(c<=gap*(counts[0]-1))throw Error((i+1)+'行目は最後の組が出るまでに'+gap*(counts[0]-1)+'秒必要です。出発間隔を'+(gap*(counts[0]-1)+1)+'秒以上にしてください。');
      set++;
      for(let j=1;j<=n;j++){
        const label=set+'セット '+d+'m '+j+'/'+n+' '+name;
        starts.push({t:total,label,rep:j,n,d,set,name});
        for(let k=0;k<(gap?counts[0]:1);k++)events.push({t:total+k*gap,label:(gap?(k+1)+'組':'全員')+' ・ '+label});
        total+=c;
      }
      total+=r;
    }
    if(!starts.length)throw Error('練習内容を1行以上入れてください。');
    return {people,lanes,gap,lead,text};
  }
  const groupLabel=(i,n)=>'<span><b>'+ (i+1)+'コース</b>'+n+'人</span>';
  function preview(){
   const p=el('p64Preview');
   try{
    const cfg=read();
    p.className='';p.innerHTML='<div id="teams">'+counts.map((n,i)=>groupLabel(i,n)).join('')+'</div>'+
       '<small>'+cfg.people+'人 × '+starts.length+'本　計'+cfg.people*starts.length+'件 ／ 予定 '+swClk(total)+'<br>最後の組の出発は先頭から '+gap*(counts[0]-1)+'秒後</small>';
    el('go').disabled=el('save').disabled=false;
   }catch(e){p.textContent=e.message;p.className='p64warn';el('go').disabled=el('save').disabled=true}
  }
  panel.oninput=preview;preview();
  el('sets').addEventListener('change',preview);
  el('save').onclick=()=>{try{status(keep(key,read())===false?'保存できませんでした':'保存しました。「はかる」から開けます。')}catch(e){status(e.message)}};
  el('go').onclick=()=>{
    let cfg;
    try{cfg=read()}catch(e){status(e.message);return}
    if((typeof SWL!=='undefined'&&SWL.run)||(typeof CWT!=='undefined'&&CWT.run)||(typeof HI!=='undefined'&&HI.run)||(typeof hyRun==='function'&&hyRun())||document.querySelector('#sc38[open],#swim42[open],#swim35[open],#sw36[open],#cue61[open]')){
      status('ほかの計時や合図を終了してから始めてください。');return;
    }
    const sound=el('p64Sound').checked;
    const options=counts.map((n,i)=>'<option value="'+i+'">'+(i+1)+'コース ・ '+n+'人</option>').join('');
    const runOptions=starts.map((s,i)=>'<option value="'+i+'">'+(i+1)+'本目　'+s.d+'m・'+s.set+'セット</option>').join('');
    const btn=(k,t,c='')=>'<button type="button" id="'+k+'" class="'+c+'">'+t+'</button>';
    const pair=(a,b)=>'<div class="grid">'+a+b+'</div>';
    const select=(k,t,items)=>'<select id="'+k+'" aria-label="'+t+'">'+items+'</select>';
    const all='<option value="-1">全コース</option>';
    let pos=0,prev='',lastSignal=-Infinity,paused=null,ended=false,review=false,focus=-1,round=0,lastTick=0;
    let picked=-1,serial=0,page=0,edits=[],priorWritten=false;
    const marks=new Map(),max=starts.length*cfg.people,slots=[],byLane=counts.map(()=>[]),head=counts.map(()=>0),filled=counts.map(()=>0);
    for(let j=0;j<starts.length;j++)for(let k=0;k<counts[0];k++)for(let i=0;i<counts.length;i++){
     if(k>=counts[i])continue;
     const row={id:slots.length,i,j,k,start:(starts[j].t+k*gap)*100};
     slots.push(row);byLane[i].push(row);
    }
    const spot=(i,j,k)=>byLane[i]?.[j*counts[i]+k];
    const laneSlot=i=>byLane[i][head[i]];
    const time100=t=>swT(Math.max(0,t)/100);
    const elapsed=()=>Math.round(((paused??now())-start)*100);
    const who=s=>(s.i+1)+'コース '+(s.k+1)+'番';
    const label=s=>(s.j+1)+'本目 ・ '+who(s);
    const value=(s,m)=>!m?'未入力':m.raw==null?'欠測':time100(m.raw-s.start);
    const desc=(s,m)=>starts[s.j].label+'｜'+who(s)+' '+value(s,m)+(m.raw==null?'':'秒');
    const lastRows=()=>Array.from(marks.entries()).sort((a,b)=>b[1].seq-a[1].seq);
    const info=(k,t)=>{const a=el(k);if(a&&a.textContent!==t)a.textContent=t};
    function announce(t){info('p64Note',t);info('p64Msg',t)}
    function persist(){
     const sorted=lastRows(),lastMark=sorted[0];
     history=sorted.reverse().map(([id,m])=>desc(slots[id],m));
     if(history.length||priorWritten){
      const result=history.length?history.join('\n'):typeof last==='string'?last:'';
      if(keep(results+'s',result)===false)status('この端末に保存できません。閉じる前に結果をコピーしてください。');
      else priorWritten=true;
     }
     info('p64Last',lastMark?label(slots[lastMark[0]])+'　'+value(slots[lastMark[0]],lastMark[1]):'到着を押すとここに表示します。');
     info('p64Total',marks.size+' / '+max+'件');
     el('undo').disabled=el('p64Undo').disabled=!edits.length;
     el('copy').disabled=!history.length;
     info('p64History','記録一覧 ・ 新しい入力から '+history.length+'件');
     if(el('p64Full').open)info('times',history.slice().reverse().join('\n'));
    }
    function updatePairs(){
     const latest=counts.map(()=>null);
     for(const m of marks.values())m.fast=false;
     for(const [id,m] of lastRows().reverse()){
      if(m.raw==null||m.manual)continue;
      const s=slots[id],prev=latest[s.i];
      if(prev&&Math.abs(m.raw-prev.raw)<35)m.fast=prev.fast=true;
      latest[s.i]=m;
     }
    }
    function assign(id,m){
     const s=slots[id];
     if(m){if(!marks.has(id))filled[s.i]++;marks.set(id,m)}
     else if(marks.delete(id))filled[s.i]--;
     head[s.i]=Math.min(head[s.i],s.j*counts[s.i]+s.k);
     while(laneSlot(s.i)&&marks.has(laneSlot(s.i).id))head[s.i]++;
    }
    function commit(entries){
     edits.push(entries.map(([id])=>[id,marks.get(id)]));
     for(const [id,m] of entries)assign(id,m);
     updatePairs();persist();
    }
    function undo(){
     if(!edits.length)return;
     const before=edits.pop();
     for(const [id,m] of before)assign(id,m);
     updatePairs();persist();announce('1つ戻しました。');
     if(review){picked=-1;drawReview()}else drawLanes();
    }
    panel.oninput=null;box.classList.add('live64');
    panel.innerHTML='<section id="p64Live"><div id="p64Hud"><div class="p64top"><span id="p64Total"></span><b id="clock"></b></div><div id="info"></div></div>'+
     '<div class="p64pick">'+select('p64Focus','全体・選手を選ぶ',all+options)+'<span id="p64Mode">コースを選ぶと<br>番号ごとの計時</span>'+select('p64Round','何本目を計る',runOptions)+'</div>'+
     '<div id="lanes" class="grid"></div><div class="p64bottom"><div id="p64Last"></div>'+btn('undo','1つ戻す')+'</div>'+
     '<div id="p64Note" role="status"></div>'+
     '<label class="p64check"><input type="checkbox" id="skip"> 次に押す1人を欠測にする</label>'+
     pair(btn('pause','一時停止'),btn('p64Review','止めて見直す'))+
     btn('stop','計時を終了')+'<small>表示は出発順。追い越しはコースを選んで番号で計時。停止中の時間は除きます。</small></section>'+
     '<section id="p64Audit" hidden><div class="p64top"><b id="p64Title"></b>'+btn('p64Back','計時画面へ')+'</div>'+
     '<div id="p64Count"></div>'+pair(select('p64Lane','見直すコース',all+options),select('p64Set','見直す本数','<option value="-1">全ての本</option>'+runOptions))+
     pair(select('p64Filter','表示する記録','<option value="risk">要確認</option><option value="empty">未入力</option><option value="absent">欠測</option><option value="fast">連続タップ</option><option value="saved">計測あり</option><option value="all">全件</option>'),btn('p64Undo','1つ戻す'))+
     '<div id="p64Msg" role="status"></div><div id="p64Editor" hidden></div><div id="p64List"></div><div id="p64Page">'+btn('p64Prev','前へ')+'<span id="p64No"></span>'+btn('p64Next','次へ')+'</div>'+
     '<small id="p64Legend">要確認 ＝ 出発後の未入力・欠測・同じコースの0.35秒未満の連打。連打は削除せず残します。タイムは予定出発からの差です。</small></section>';
    el('out').innerHTML='<details id="p64Full"><summary id="p64History">記録一覧</summary><p id="times" style="white-space:pre-wrap"></p></details>'+btn('copy','結果をコピー');
    el('copy').onclick=()=>copyText(history.join('\n'),el('copy'));
    el('p64Full').ontoggle=()=>{if(el('p64Full').open)info('times',history.slice().reverse().join('\n'))};
    el('undo').onclick=el('p64Undo').onclick=undo;
    function rebuild(){
     const count=focus<0?counts.length:counts[focus],root=el('lanes');
     el('p64Round').hidden=focus<0;el('p64Mode').hidden=focus>=0;
     el('p64Round').value=round;
     root.classList.toggle('p64dense',count>=7);root.classList.toggle('p64single',count===1);
     root.innerHTML=Array.from({length:count},(_,i)=>'<button type="button" id="lane'+i+'" data-lane="'+i+'"><b></b><span></span><small></small></button>').join('');
     el('skip').checked=false;box.classList.remove('skip64');drawLanes();
    }
    function drawLanes(){
     const t=elapsed();
     for(const b of el('lanes').children){
      const idx=Number(b.dataset.lane),individual=focus>=0;
      const s=individual?spot(focus,round,idx):laneSlot(idx),m=s&&marks.get(s.id);
      const wait=s?Math.ceil((s.start-t)/100):0,done=!s||!!m;
      const disabled=paused!==null||done||t<=s.start;
      const top=individual?(idx+1)+'番':(idx+1)+'コース';
      const mid=individual?m?value(s,m):'到着':s?(s.j+1)+'本目　'+(s.k+1)+'番':'全員完了';
      const sub=individual?m?'記入済み':wait>0?'出発まで '+swClk(wait):'開始 ＋'+time100(s.start):
        (wait>0?'あと '+swClk(wait)+' ・ ':'')+filled[idx]+'/'+byLane[idx].length+'件';
      const cache=top+'|'+mid+'|'+sub+'|'+disabled;
      if(b.dataset.cache===cache)continue;
      b.dataset.cache=cache;b.disabled=disabled;b.classList.toggle('p64done',done);
      b.children[0].textContent=top;b.children[1].textContent=mid;b.children[2].textContent=sub;
     }
    }
    el('p64Focus').onchange=()=>{
     focus=+el('p64Focus').value;round=focus<0?0:laneSlot(focus)?.j??0;
     rebuild();announce('');
    };
    el('p64Round').onchange=()=>{round=+el('p64Round').value;rebuild();announce('')};
    el('skip').onchange=()=>box.classList.toggle('skip64',el('skip').checked);
    el('lanes').onclick=e=>{
     const b=e.target.closest('[data-lane]');if(!b||!active||paused!==null||review||b.disabled)return;
     const t=elapsed(),idx=+b.dataset.lane;
     const s=focus<0?laneSlot(idx):spot(focus,round,idx);
     if(!s||marks.has(s.id)||t<=s.start)return;
     const skip=el('skip').checked;
     el('skip').checked=false;box.classList.remove('skip64');
     const m={raw:skip?null:t,seq:++serial};commit([[s.id,m]]);
     announce(m.fast?'同じコースで連続タップ。誤りなら「1つ戻す」。':marks.size===max?'全枠に記入済み。終了後も訂正できます。':'');
     drawLanes();
    };

    function displayEditor(){
     const s=slots[picked],p=el('p64Editor');
     p.hidden=!s;
     if(!s){p.replaceChildren();return}
     const m=marks.get(s.id),available=elapsed()>s.start;
     p.innerHTML='<div class="p64top"><b>'+label(s)+'</b>'+btn('p64Dismiss','戻る')+'</div>'+
      '<small>予定出発 ＋'+time100(s.start)+'　'+(m?.raw!=null?'到着 ＋'+time100(m.raw):value(s,m))+'</small>'+
      (available?'<label>泳いだ時間（秒、または分:秒）<input id="p64Time" inputmode="decimal" maxlength="12" placeholder="例 61.24" value="'+(m?.raw!=null?((m.raw-s.start)/100).toFixed(2):'')+'"></label>'+
       pair(btn('p64Write','時間を反映'),btn('p64Miss','欠測にする')):'<small>まだ予定出発に達していません。</small>')+
      (m?'<details id="p64Swap"><summary>押した先を変更・2人を交換</summary>'+
       pair(select('p64ToLane','変更先のコース',options),select('p64ToRound','変更先の本数',runOptions))+
       select('p64ToPerson','変更先の番号','')+'<small id="p64Calc"></small>'+btn('p64Move','変更する')+'</details>'+
       btn('p64Remove','この枠を未入力に戻す'):'')+'<div id="p64Error" role="alert"></div>';
     const fail=t=>info('p64Error',t);
     const finish=(entries,t)=>{commit(entries);picked=-1;drawReview();announce(t)};
     el('p64Dismiss').onclick=()=>{picked=-1;displayEditor()};
     if(available){
      el('p64Write').onclick=()=>{
       const a=el('p64Time').value.normalize('NFKC').trim().match(/^(?:(\d{1,4}):([0-5]\d)|(\d{1,6}))(?:\.(\d{1,2}))?$/);
       if(!a)return fail('泳いだ時間を秒か分:秒で入力してください。小数は2桁までです。');
       const ticks=(+a[1]||0)*6000+Number(a[2]||a[3])*100+Number((a[4]||'').padEnd(2,'0'));
       if(ticks<1||ticks+s.start>elapsed())return fail('0秒より長く、停止までの '+time100(elapsed()-s.start)+' 以内で入力してください。');
       if(m?.raw===s.start+ticks)return fail('時間は同じです。');
       if(m?.raw!=null&&!confirm(label(s)+' の時間を '+time100(ticks)+' に直しますか？'))return;
       finish([[s.id,{raw:ticks+s.start,manual:true,seq:m?.seq??++serial}]],label(s)+' に反映しました。');
      };
      el('p64Miss').disabled=!!m&&m.raw==null;
      el('p64Miss').onclick=()=>{
       if(m&&!confirm(label(s)+' の時間を欠測にしますか？'))return;
       finish([[s.id,{raw:null,seq:m?.seq??++serial}]],label(s)+' を欠測にしました。');
      };
     }
     if(!m)return;
     el('p64Remove').onclick=()=>{
      if(confirm(label(s)+' の入力を取り消しますか？'))finish([[s.id,null]],label(s)+' を未入力に戻しました。');
     };
     const selected=()=>spot(+el('p64ToLane').value,+el('p64ToRound').value,+el('p64ToPerson').value);
     function trial(){
      const dst=selected(),other=dst&&marks.get(dst.id);
      const valid=(x,to)=>!x||x.raw==null?elapsed()>to.start:x.raw>to.start;
      const invalid=!dst||dst.id===s.id?'別の枠を選んでください。':!valid(m,dst)||!valid(other,s)?'出発時刻より前の到着になるため変更できません。':'';
      const message=invalid||label(dst)+' → '+value(dst,m)+' ／ 元の枠 → '+value(s,other);
      el('p64Move').disabled=!!invalid;
      info('p64Calc',message);
      info('p64Move',other?'2人の到着を交換':'この枠へ移す');
      return !invalid;
     }
     function destination(){
      const n=counts[+el('p64ToLane').value];
      el('p64ToPerson').innerHTML=Array.from({length:n},(_,i)=>'<option value="'+i+'">'+(i+1)+'番</option>').join('');
      el('p64ToPerson').value=Math.min(s.k,n-1);trial();
     }
     el('p64ToLane').value=s.i;el('p64ToRound').value=s.j;
     el('p64ToLane').onchange=destination;el('p64ToRound').onchange=el('p64ToPerson').onchange=trial;destination();
     el('p64Move').onclick=()=>{
      if(!trial())return;
      const dst=selected(),other=marks.get(dst.id);
      if(!confirm(el('p64Calc').textContent+'\n到着時刻を保って、出発の時差を引き直しますか？'))return;
      finish([[s.id,other],[dst.id,m]],other?'2人の到着を交換しました。':'到着を移しました。');
     };
    }
    function drawReview(){
     const t=elapsed(),type=el('p64Filter').value,lane=+el('p64Lane').value,run=+el('p64Set').value;
     let empty=0,absent=0,fast=0,future=0;
     const filtered=[];
     for(const s of slots){
      const m=marks.get(s.id),skip=m&&m.raw==null;
      if(!m){if(t>s.start)empty++;else future++}else if(skip)absent++;else if(m.fast)fast++;
      if((lane>=0&&lane!==s.i)||(run>=0&&run!==s.j))continue;
      if(type==='risk'&&(!m?t>s.start:skip||m.fast)||type==='empty'&&!m||type==='fast'&&m?.fast||type==='absent'&&skip||type==='saved'&&m?.raw!=null||type==='all')filtered.push(s);
     }
     info('p64Count','計測 '+(marks.size-absent)+' ／ 未入力 '+empty+' ／ 欠測 '+absent+' ／ 連続 '+fast+'件'+(future?' ／ 未出発 '+future:''));
     info('p64Title',ended?'計時終了 ・ 見直し':'停止中 ・ 見直し');
     el('p64Back').hidden=ended;
     const n=12,limit=Math.max(0,Math.ceil(filtered.length/n)-1);page=Math.min(page,limit);
     const list=filtered.slice(page*n,(page+1)*n);
     el('p64List').innerHTML=list.map(s=>{
      const m=marks.get(s.id);
      const tag=!m?t>s.start?'未入力':'未出発':m.raw==null?'欠測':m.fast?'連続':m.manual?'手入力':'到着';
      return '<button data-slot64="'+s.id+'"><span><b>'+who(s)+'</b><small>'+(s.j+1)+'本目　'+starts[s.j].d+'m</small></span><span class="'+(m?.fast||!m||m.raw==null?'p64tag':'')+'">'+(m?.raw!=null?'<b>'+value(s,m)+'</b>':'')+'<small>'+tag+' ›</small></span></button>';
     }).join('')||'<small>この条件では対象がありません。全件に切り替えると他の枠も確認できます。</small>';
     el('p64Page').hidden=!limit;info('p64No',(page+1)+' / '+(limit+1)+' ページ');
     el('p64Prev').disabled=page===0;el('p64Next').disabled=page===limit;
     displayEditor();
    }
    for(const k of ['p64Filter','p64Lane','p64Set'])el(k).onchange=()=>{page=0;picked=-1;drawReview();announce('')};
    el('p64Prev').onclick=()=>{page=Math.max(0,page-1);picked=-1;drawReview()};
    el('p64Next').onclick=()=>{page++;picked=-1;drawReview()};
    el('p64List').onclick=e=>{
     const b=e.target.closest('[data-slot64]');if(!b)return;
     picked=Number(b.dataset.slot64);displayEditor();el('p64Editor').scrollIntoView({block:'start'});
    };
    function hold(reason){
     if(!active||paused!==null)return;
     paused=now();el('pause').textContent='再開';el('skip').checked=false;box.classList.remove('skip64');
     info('info','停止中 ・ 泳いだ時間も止まります');info('clock',time100(Math.max(0,elapsed())));
     announce(reason);drawLanes();
     try{ctx?.suspend?.().catch(()=>{})}catch{}
    }
    function tick(){
     if(!active||paused!==null)return;
     const n=now(),t=n-start;
     if(document.hidden){hold('画面を離れたため止めました。');return}
     if(n-lastTick>2){
      start+=n-lastTick;hold('画面の更新が遅れたため、直前の時刻で止めました。');return;
     }
     lastTick=n;
     while(events[pos]&&events[pos].t<=t){if(t-events[pos].t<.45){tone(true);lastSignal=t}pos++}
     const x=events[pos],left=x?Math.ceil(x.t-t):0;
     if(x&&left<=3&&prev!==pos+':'+left&&t-lastSignal>.45)tone(false);
     prev=pos+':'+left;
     info('info',x?'次 '+x.label:'全組出発済み ・ 経過時間');
     info('clock',x?'あと '+swClk(left):time100(Math.max(0,elapsed())));
     el('p64Hud').classList.toggle('p64soon',!!x&&left<=3);drawLanes();
    }
    el('pause').onclick=()=>{
     if(paused===null){hold('再開するまでは時間を加算しません。');return}
     if(document.hidden||review||!active)return;
     lastTick=now();start+=lastTick-paused;paused=null;announce('');info('pause','一時停止');
     try{ctx?.resume().catch(()=>{})}catch{}
     tick();
    };
    function audit(end){
     if(end&&!confirm('ここで終了しますか？ 未入力と欠測を分けて確認できます。'))return;
     hold('');review=true;ended=end;
     if(end){clean();detach()}
     el('p64Live').hidden=true;el('p64Audit').hidden=false;el('p64Full').open=false;
     el('p64Lane').value=el('p64Set').value='-1';picked=-1;page=0;
     el('p64Filter').value='risk';drawReview();
     if(!el('p64List').querySelector('button')){el('p64Filter').value='all';drawReview()}
     box.scrollTop=0;
    }
    el('p64Review').onclick=()=>audit(false);
    el('stop').onclick=()=>audit(true);
    el('p64Back').onclick=()=>{
     review=false;el('p64Live').hidden=false;el('p64Audit').hidden=true;
     announce('まだ停止中です。「再開」で続けます。');box.scrollTop=0;drawLanes();
    };
    const leave=()=>hold('画面を離れたため停止しました。時間は進みません。');
    const hidden=()=>{if(document.hidden)leave()};
    function detach(){
     document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',leave);window.removeEventListener('hashchange',leave);
    }
    box.onclose=()=>{detach();clean()};
    document.addEventListener('visibilitychange',hidden);
    window.addEventListener('pagehide',leave);window.addEventListener('hashchange',leave);
    status('');enable(sound);lastTick=now();start=lastTick+cfg.lead;persist();rebuild();tick();timer=setInterval(tick,100);box.scrollTop=0;
  };
 });
 window.pool64={open(){
  if(document.getElementById('deck'))return;
  const b=document.createElement('button');b.type='button';b.dataset.pool='custom';b.hidden=true;document.body.append(b);
  try{b.click()}finally{b.remove()}
 }};
})();
