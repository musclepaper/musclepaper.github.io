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
  function enable(){
    swBeatStop();active=true;
    try{ctx=new AudioContext();ctx.resume().catch(()=>status('音が使えません。画面で確認してください。'))}catch{status('音が使えません。画面で確認してください。')}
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
    el('undo').onclick=()=>{if(!history.length)return;history.pop();rows.pop();show();if(hybrid)hyDraw();else lanesDraw()};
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
  const draft=load(key,{} )||{};
  const initial=plan?swMake(swCur()).B.map(x=>x.d+' '+x.n+' '+Math.ceil(x.c||x.sec)+' 60 '+x.h+' '+x.w).join('\n'):draft.text||'50 4 60 30 クロール\n100 2 120 0 プル';
  panel.innerHTML='<div class="grid">'+[['people','人数',20],['lanes','コース数',4],['gap','出発の時差（秒）',5],['lead','開始前（秒）',5]].map(([id,label,v])=>'<label>'+label+'<input type="number" id="'+id+'" value="'+(Number.isInteger(draft[id])?draft[id]:v)+'"></label>').join('')+'</div><p>1行に 距離m　本数　出発間隔秒　セット後の休み秒　種目（任意）</p><textarea aria-label="練習内容" id="sets" rows="5"></textarea><p>例　50 4 60 30 クロール<br>50mを4本、60秒ごとに出発。4本目の60秒後からさらに30秒休みます。</p><p id="teams"></p><p>各コースは出発順にタップ。追い越しには対応しません。画面を開いたまま、音量を確認してください。3秒前から予告音、各組の出発時に合図します。</p><button id="save">練習を端末に保存</button><button class="start" id="go">よーい、スタート</button>';
  el('sets').value=initial;
  if(plan)el('sets').value=initial.replace(/ 60 ([^\n]*)$/,' 0 $1');
  let counts=[],events=[],starts=[],gap,total;
  function read(){
    const [people,lanes,g,lead]=['people','lanes','gap','lead'].map(k=>el(k).value===''?NaN:+el(k).value);
    if(![people,lanes,g,lead].every(Number.isInteger)||people<1||people>100||lanes<1||lanes>Math.min(12,people)||g<0||g>60||lead<0||lead>60)throw Error('人数1〜100、コース1〜12（人数以内）、時差と開始前は0〜60秒の整数で入力してください。');
    gap=g;counts=Array.from({length:lanes},(_,i)=>Math.ceil((people-i)/lanes));
    const text=el('sets').value.trim();if(text.length>6000)throw Error("6000文字以内で入力してください");starts=[];events=[];total=0;
    for(const [i,line] of text.normalize('NFKC').split(/\n/).entries()){
      const [d,n,c,r,...name]=line.trim().split(/[\s,×x]+/),nums=[d,n,c,r].map(Number);
      if(![d,n,c,r].every(v=>/^\d+$/.test(v))||!nums.every(Number.isInteger)||d<1||d>10000||n<1||n>100||c<1||c>7200||r<0||r>3600||c<=gap*(counts[0]-1)||starts.length+Number(n)>300)throw Error((i+1)+'行目を確認。出発間隔は最後の組の時差より長く、合計300本以内です。');
      for(let j=1;j<=+n;j++){
        const label=(i+1)+'セット '+d+'m '+j+'/'+n+' '+name.join(' ');
        starts.push({t:total,label});
        for(let k=0;k<(gap?counts[0]:1);k++)events.push({t:total+k*gap,label:label+(gap?'・'+(k+1)+'組':'・全員')});
        total+=+c;
      }
      total+=+r;
    }
    return {people,lanes,gap,lead,text};
  }
  function preview(){try{read();el('teams').textContent=counts.map((n,i)=>(i+1)+'コース '+n+'人').join(' ／ ')+'　合計 '+swClk(total)}catch(e){el('teams').textContent=e.message}}
  panel.oninput=preview;preview();
  el('sets').addEventListener('change',preview);
  el('save').onclick=()=>{try{status(keep(key,read())===false?'保存できませんでした':'保存しました。「はかる」から開けます。')}catch(e){status(e.message)}};
  function lanesDraw(){
    const t=now()-start;
    counts.forEach((n,i)=>{
      const a=rows.filter(x=>x.i===i).length,j=Math.floor(a/n),k=a%n,b=el('lane'+i);
      const disabled=!starts[j]||t<starts[j].t+k*gap;if(b.disabled===disabled&&b.dataset.a===String(a))return;b.dataset.a=a;b.disabled=disabled;
      b.textContent=(i+1)+'コース '+(starts[j]?(j+1)+'本目 '+(k+1)+'番':'完了');
    });
  }
  el('go').onclick=()=>{
    let cfg;try{cfg=read()}catch(e){return status(e.message)}
    panel.oninput=null;
    panel.innerHTML='<div id="info"></div><div id="clock" class="clock"></div><div class="grid" id="lanes">'+counts.map((_,i)=>'<button id="lane'+i+'" data-lane="'+i+'"></button>').join('')+'</div><p>各コースの次の着順を表示。タップで時差を引いて記録します。</p><label><input type="checkbox" style="width:auto" id="skip"> 次の1人を欠測にする</label><div class="grid"><button id="pause">一時停止</button><button id="stop">計時を終了</button></div>';
    status('');enable();start=now()+cfg.lead;
    let pos=0,prev='',lastSignal=-Infinity,paused=null;
    el('pause').onclick=()=>{
      if(paused===null){
        paused=now();el('pause').textContent='再開';
        el('lanes').inert=true;el('undo').disabled=true;
        el('info').textContent='一時停止中（泳いでいる時間も止まります）';
      }else{
        start+=now()-paused;paused=null;el('pause').textContent='一時停止';
        el('lanes').inert=false;el('undo').disabled=!history.length;tick();
      }
    };
    function tick(){
      if(paused!==null)return;
      const t=now()-start;
      while(events[pos]&&events[pos].t<=t){if(t-events[pos].t<.45){tone(true);lastSignal=t}pos++}
      const x=events[pos],left=x?Math.ceil(x.t-t):0;
      if(x&&left<=3&&prev!==pos+':'+left&&t-lastSignal>.45)tone(false);
      prev=pos+':'+left;
      el('info').textContent=x?'次 '+x.label:'全組出発済み';
      el('clock').textContent=x?'あと '+swClk(left):swT(t);
      lanesDraw();
    }
    show();tick();timer=setInterval(tick,100);
    el('lanes').onclick=e=>{
      const i=Number(e.target.dataset.lane);if(!Number.isInteger(i))return;
      const n=counts[i],a=rows.filter(x=>x.i===i).length,j=Math.floor(a/n),k=a%n,t=now()-start;
      if(!starts[j]||t<starts[j].t+k*gap)return;
      const skipped=el("skip").checked;el("skip").checked=false;rows.push({i});history.push(starts[j].label+'｜'+(i+1)+'コース '+(k+1)+'番 '+(skipped?'欠測':swT(t-starts[j].t-k*gap)+'秒'));show();lanesDraw();
    };
    el('stop').onclick=()=>{if(confirm('終了して結果を表示しますか？')){clean();panel.innerHTML='<h3>計時終了</h3>';el('undo').disabled=true}};
  };
 });
})();
