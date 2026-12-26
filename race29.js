/* HYROX: run before/after one station. Store only confirmed tests in the existing log.
   Draft and live timing are held in memory, independent of the race stopwatch. */
const race29 = (() => {
  let draft = null;
  const tag = 'つなぎ測定｜';
  const round = n => Math.round(n * 10) / 10;
  const diff = n => (round(n)>0 ? '+' : '') + round(n) + '秒';
  const span = t => Math.floor(Math.round(t*10)/600)+':'+(Math.round(t*10)%600/10).toFixed(1).padStart(4,'0');
  const sum = xs => xs.reduce((a,b) => a+b,0);
  const section = (record,k) => record.s.filter(x=>x[0]===k).sort((a,b)=>a[1]-b[1]);
  const values = (record,k) => section(record,k).map(x=>x[2]);
  const full = x => hyFull(x) && ['r','s'].every(k=>{
    const a=section(x,k);
    return a.length===8 && a.every((e,i)=>e[1]===i);
  });
  const isTest = x => x.k==='p' && x.h===2 && x.n.startsWith(tag) && x.m>0 &&
    x.s.map(e=>e[0]).join('')==='rxsxr';
  const delta = x => x.s[4][2]-x.s[0][2];
  const date = x => swDate(x.d).replaceAll('-','/');
  const button = (task,text,primary=false) => '<button type="button" class="btn'+(primary?' main':'')+'" data-r29="'+task+'">'+text+'</button>';
  const note = str => '<p class="r29note">'+str+'</p>';
  const stat = (name,x) => '<div><small>'+name+'</small><strong>'+x+'</strong></div>';
  const pair = (a,b) => '<div class="r29pair">'+a+b+'</div>';
  const plot = (xs,labels) => {
    const peak=Math.max(...xs);
    return '<div class="r29plot">'+xs.map((v,i)=>'<div><small>'+labels[i]+'</small><i><b style="width:'+Math.round(100*v/peak)+'%"></b></i><strong>'+span(v)+'</strong></div>').join('')+'</div>';
  };
  const source = '<details class="r29more"><summary>なぜ走りと種目を分ける？</summary><p>基本のレースは1kmのランと1種目を8回。11人の模擬レース研究ではランの所要時間の中央値が51.2分、種目は32.8分でした。少人数の結果で、個人の理想配分は決まりません。下記の研究はこの短い測定法の効果を検証したものではありません。</p><a class="link" href="https://pubmed.ncbi.nlm.nih.gov/40230601/" target="_blank" rel="noopener noreferrer">模擬レース研究（2025）↗</a>　<a class="link" href="https://hyrox.com/wp-content/uploads/2025/06/25_26-Singles-Rulebook_en_R1.pdf#page=4" target="_blank" rel="noopener noreferrer">シングルス公式規則 25/26 ↗</a></details>';
  const style = `<style>
  #r29{padding-bottom:10px;color:#172928;font-variant-numeric:tabular-nums}
  #r29 .r29note,#r29 small{color:#48625d;font-size:13px;line-height:1.55}
  #r29 button{white-space:normal;cursor:pointer}
  #r29 .r29pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
  #r29 .r29pair>div{border-radius:13px;background:#e5f1eb;padding:12px}
  #r29 .r29pair strong{display:block;color:#104942;font-size:clamp(17px,5vw,22px);letter-spacing:-.02em}
  #r29 .r29plot>div{display:grid;grid-template-columns:auto 1fr 62px;gap:10px;align-items:center;padding:3px 0}
  #r29 .r29plot i{height:9px;background:#e1eae6;border-radius:6px}
  #r29 .r29plot b{height:100%;display:block;background:#168174;border-radius:6px}
  #r29 .r29plot strong{font-size:14px;text-align:right}
  #r29 .r29more{background:white;border-radius:14px;border:1px solid #c9d9d5;margin:14px 0;padding:10px 12px}
  #r29 summary{font-weight:700;cursor:pointer;line-height:1.7}
  #r29 .r29chart{display:flex;align-items:center;justify-content:space-between;gap:8px;line-height:1.4;margin:8px 0}
  #r29 .r29chart strong{white-space:nowrap}
  #r29 [data-r29="start"],#r29 [data-r29="lap"],#r29 [data-r29="save"],#r29 [data-r29="drill"]{width:100%;min-height:55px;background:#0b5c52;color:white}
  #r29 [data-r29="lap"]{min-height:104px;font-size:20px}
  #r29 .r29live{text-align:center;background:#103d38;color:#fff;border-radius:18px;margin:14px 0;padding:18px 10px}
  #r29 .r29live strong{display:block;font-size:clamp(36px,11vw,54px);letter-spacing:-.04em}
  #r29 .r29live small{color:#d7efe6}
  #r29 .r29warn{color:#99400e;font-weight:650}
  #r29 .r29live progress{width:85%;accent-color:#fdc65f}
  </style>`;
  function result(x){
    const [a,enter,work,exit,b]=x.s.map(e=>e[2]),gap=b-a;
    return '<h3>'+esc(x.n.slice(tag.length))+'／各'+x.m+'m</h3>'+
      pair(stat('種目後の差',diff(gap)),stat('移動の合計',span(enter+exit)))+
      plot([a,b],['前','後'])+
      '<p>種目 '+span(work)+'　出入り '+span(enter)+' / '+span(exit)+'</p>'+
      note('＋は種目後が遅いという意味です。休憩は含め、ラン・種目・移動をそれぞれ分けて計時します。')+
      '<div class="stCard"><b>次に試すこと</b><br>'+(gap>0?'1本目を少し抑え、同じ負荷で2本目の差と合計タイムを比較。差だけを小さくするために極端に落とす必要はありません。':'同条件でもう一度。ランと合わせて種目の反復数や動作が保てるか確認しましょう。')+'</div>';
  }
  function compare(x,all){
    const prev=all.find(y=>y.id!==x.id&&isTest(y)&&y.dv===x.dv&&y.n===x.n&&y.m===x.m&&y.s[2][1]===x.s[2][1]);
    if(!prev)return note('同じ部門・距離・種目名・器具・設定時間で再測定すると前回との差を表示します。');
    return '<h3>前回との比較</h3>'+note(date(prev)+' ／ '+span(prev.t)+'。重量・反復数・路面までは揃えていません。')+
      pair(stat('後半差の変化',diff(delta(x)-delta(prev))),stat('合計の変化',diff(x.t-prev.t)))+
      note('マイナスは短縮。実測の種目時間は前回比 '+diff(x.s[2][2]-prev.s[2][2])+'。動作量が違う場合は単純比較できません。');
  }
  function analyze(x){
    const r=values(x,'r'),s=values(x,'s'),m=values(x,'x');
    const early=sum(r.slice(0,4))/4,late=sum(r.slice(4))/4;
    const gaps=r.slice(1).map((v,i)=>({i,gap:v-r[i]})).sort((a,b)=>b.gap-a.gap);
    const top=gaps[0], chosen=top.gap>0?top.i:0;
    const other=x.t-sum(r)-sum(s)-sum(m);
    const summary=pair(stat('ラン前半の平均',span(early)),stat('ラン後半の平均',span(late)))+
      '<b>後半は1本あたり '+diff(late-early)+'</b>'+
      plot(r,r.map((_,i)=>'R'+(i+1)))+
      '<div class="stCard">'+(top.gap>0?'<b>'+HYS[top.i].n+'の前後</b><br>ラン'+(top.i+1)+' → '+(top.i+2)+' で '+diff(top.gap)+'。時間が最も伸びた区間です。':'直前より遅いランはありません。種目を選んで走りの安定性を試せます。')+'</div>'+
      note('種目が原因とは限りません。混雑・コース・疲労も影響します。移動を別計時していない場合はランや種目に含まれます。')+
      '<details class="r29more"><summary>時間の内訳と全7区間の差</summary><p>ラン '+span(sum(r))+'　種目 '+span(sum(s))+'<br>移動 '+(m.length?span(sum(m)):'別計時なし')+'</p>'+
      (Math.abs(other)>1?note(other>0?'合計との差 '+span(other)+' は内訳不明です。':'区間の合計がゴールより '+span(-other)+' 長いため、入力を確認してください。'):'')+
      gaps.sort((a,b)=>a.i-b.i).map(z=>'<div class="r29chart"><span>'+HYS[z.i].n+' 後</span><strong>'+diff(z.gap)+'</strong></div>').join('')+
      note('最後のウォールボール後にランはないため、比較は7区間です。')+'</details>';
    return {summary,chosen};
  }
  return function race29(body,onDispose){
    body.innerHTML=style+'<div id="r29"></div>';
    const pane=body.querySelector('#r29');
    let interval=0, selected=0, station=0, meters=200, sec=30, gear='race';
    const $r=id=>pane.querySelector('#'+id);
    const list=()=>hyLogs().filter(x=>x.d<=today()).sort((a,b)=>b.d-a.d||b.id.localeCompare(a.id));
    const stop=()=>{clearInterval(interval);interval=0};
    onDispose(stop);
    function draw(html){
      stop();pane.innerHTML=html;
      const box=pane.closest('dialog');if(box)box.scrollTop=0;
    }
    function dashboard(){
      const all=list(),eligible=all.filter(full),tests=all.filter(isTest);
      if(!eligible[selected])selected=0;
      const current=eligible[selected],view=current?analyze(current):null;
      station=view?.chosen??(tests[0]?.s[2][1]??0);
      draw('<h2>HYROX｜種目後のラン</h2>'+
        (current?'<label>通しの記録<select id="r29race">'+eligible.map((x,i)=>'<option value="'+i+'"'+(i===selected?' selected':'')+'>'+date(x)+'　'+hyC(x.t)+'　'+hyDvName(x.dv)+'</option>').join('')+'</select></label>'+view.summary:
        '<div class="stCard"><b>同じ距離を2回走り、間に1種目。</b><br>どの種目の後でペースが変わるか、短い練習から測れます。</div>')+
        button('drill',HYS[station].n+'の前後を測る',true)+note('種目・距離は次の画面で変更できます。')+
        (tests.length?'<h3>直近のつなぎ測定</h3>'+tests.slice(0,8).map((x,i)=>'<details class="r29more"'+(!current&&i===0?' open':'')+'><summary>'+date(x)+'　'+HYS[x.s[2][1]].n+'　'+diff(delta(x))+'</summary>'+result(x)+compare(x,tests.slice(i+1))+'</details>').join(''):'')+
        (!current?note('大会結果や練習で1km×8本と8種目の区間を保存すると、上に前後半のラン平均と各種目後の変化が出ます。'):'')+
        '<div class="stGrid"><a href="#hytime" class="btn">計時・大会結果</a><button type="button" class="btn" data-tools="split">種目別の比較</button></div>'+source);
      if(current)$r('r29race').onchange=e=>{selected=+e.target.value;dashboard()};
    }
    const options=(key,label,pairs,val)=>'<label>'+label+'<select id="r29'+key+'">'+pairs.map(([v,name])=>'<option value="'+v+'"'+(v===val?' selected':'')+'>'+name+'</option>').join('')+'</select></label>';
    const move=(i,e)=>e==='race'?HYS[i].n:HYS[i][e][0];
    function setup(){
      draw('<h2>つなぎ測定</h2>'+options('station','試す種目',HYS.map((x,i)=>[i,x.n]),station)+
        options('gear','道具',[['race','レース用'],['gym','ジムで代用'],['home','身近な物で代用']],gear)+
        '<div class="stGrid">'+options('distance','ラン1本',[200,400,600].map(x=>[x,x+'m']),meters)+
        options('time','種目の目安',[20,30,45,60].map(x=>[x,x+'秒']),sec)+'</div>'+
        '<div id="r29order" class="stCard" aria-live="polite"></div>'+
        note('アプリ独自の短い練習です。準備運動の後、同じコース・同じ強度で、動作に慣れた軽い負荷から。走行中は画面を見ず、安全な位置で止まって操作するか補助者に任せてください。')+
        button('start','1本目をスタート',true)+'<p role="status" id="r29msg"></p>'+button('home','分析へ戻る'));
      function change(){
        gear=$r('r29gear').value;meters=+$r('r29distance').value;sec=+$r('r29time').value;station=+$r('r29station').value;
        $r('r29order').innerHTML='<b>ラン '+meters+'m → 移動</b><br>'+move(station,gear)+' '+sec+'秒<br><b>移動 → ラン '+meters+'m</b><br>全5区間。終わるたびに1タップ。';
      }
      pane.querySelectorAll('select').forEach(el=>el.onchange=change);change();
    }
    function finish(){
      const x=draft.log;
      draw('<h2>合計 '+span(x.t)+'</h2>'+result(x)+compare(x,list())+
        button('save','HYROXの練習記録に残す',true)+'<p id="r29msg" role="status"></p>'+button('undo','最後の区間をやり直す')+button('drop','破棄'));
    }
    function live(){
      const q=draft,i=q.times.length;
      if(i===5){finish();return}
      const title=['ラン '+q.m+'m','種目へ移動',q.name+' '+q.sec+'秒','ランへ移動','ラン '+q.m+'m'];
      draw('<div class="r29live"><small>区間 '+(i+1)+' / 5</small><br><b>'+title[i]+'</b><strong id="r29clock">0:00.0</strong>'+
        (i===2?'<progress id="r29bar" aria-label="種目の経過" max="'+q.sec+'" value="0"></progress><br>':'')+
        '<span id="r29cue">'+(i===4?'最後のラン':'次は '+title[i+1])+'</span></div>'+
        button('lap',i===4?'ゴール':'完了 → '+title[i+1],true)+
        '<p id="r29msg" role="status"></p>'+note('移動・休憩も含めた実測です。画面を閉じても再度ここを開くと続きますが、再読み込みで消えます。')+
        '<div class="stGrid">'+(i?button('undo','ひとつ戻す'):'')+button('drop','やめる')+'</div>');
      function tick(){
        const t=(Date.now()-q.at)/1000-(q.times.at(-1)||0);
        $r('r29clock').textContent=span(Math.max(0,t));
        if(i===2){$r('r29bar').value=t;if(t>=q.sec)$r('r29cue').textContent='目安に到達。完了をタップ'}
      }
      tick();interval=setInterval(tick,100);
    }
    pane.onclick=e=>{
      const b=e.target.closest('[data-r29]');if(!b)return;
      const action=b.dataset.r29;
      if(action==='drill')return setup();
      if(action==='home')return dashboard();
      if(action==='start'){
        if(hyRun()||HYT.end){$r('r29msg').innerHTML='<a class="link" href="#hytime">進行中の計時・未保存の結果を確認してください</a>';return}
        draft={at:Date.now(),dv:hyDv(hyGet()),m:meters,sec,i:station,times:[],name:move(station,gear),label:HYS[station].n+(gear==='race'?'':'（代用・'+move(station,gear)+'）')};
        return live();
      }
      if(!draft)return;
      const q=draft;
      if(action==='drop'){
        if(!b.dataset.again){b.dataset.again='1';b.textContent='記録せず終了';return}
        draft=null;return dashboard();
      }
      if(action==='undo'){
        q.times.pop();delete q.log;return live();
      }
      if(action==='lap'){
        const t=round((Date.now()-q.at)/1000);
        if(t-(q.times.at(-1)||0)<1){$r('r29msg').textContent='誤タップ防止のため1秒以上あけてください。';return}
        if(t>3600){$r('r29msg').textContent='測定は1時間までです。終了してやり直してください。';return}
        q.times.push(t);
        if(q.times.length===5){
          const s=[['r',0],['x',0],['s',q.i],['x',1],['r',1]].map(([k,i],j)=>[k,i,round(q.times[j]-(q.times[j-1]||0))]);
          q.log=cleanHy({id:newId(),d:today(),k:'p',dv:q.dv,h:2,m:q.m,t,s,n:tag+q.label+' '+q.sec+'秒'});
        }
        return live();
      }
      if(action==='save'&&q.log){
        const xs=hyLogs();
        if(!xs.some(x=>x.id===q.log.id)&&!hySave([...xs,q.log])){$r('r29msg').textContent=NOSAVE;return}
        draft=null;markDay();drawToday();
        draw('<h2>練習記録に残しました</h2>'+result(q.log)+compare(q.log,xs.slice().reverse())+button('home','分析に戻る')+'<a class="btn" href="#hytime">履歴を確認</a>');
      }
    };
    if(draft)live();else dashboard();
  };
})();
