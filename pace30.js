// 水泳レースのラップ比較。計算は整数の百分の一秒で行い、表示時だけ丸める。
// 入力したレースはモーダルの外へ保存しない。コピーは利用者が押した時だけ。
function pace30(body){
 const $p=id=>body.querySelector('#p30'+id);
 const time=t=>{
   const ticks=Math.round(t),m=Math.floor(ticks/6000),s=((ticks%6000)/100).toFixed(2);
   return m?m+':'+s.padStart(5,'0'):s;
 };
 const diff=t=>{const x=Math.round(t);return (x>0?'+':x<0?'−':'')+(Math.abs(x)/100).toFixed(2)+'秒'};
 const parse=value=>{
   const m=value.normalize('NFKC').trim().replace(/(\d+)分(\d{1,2})/,(_,m,s)=>m+':'+s.padStart(2,'0')).replace(/秒$/,'').match(/^(?:(\d{1,3}):([0-5]\d)|(\d{1,5}))(?:\.(\d{1,2}))?$/);
   if(!m)return NaN;
   return (+m[1]||0)*6000+Number(m[2]||m[3])*100+Number((m[4]||'').padEnd(2,'0'));
 };
 function race(k){
   const text=$p(k).value.normalize('NFKC').trim();
   if(!text)return null;
   const values=text.split(/[\s,、;\/]+/).filter(Boolean);
   if(values.length<2||values.length>120)throw Error(k+' は2〜120区間で入力してください。');
   const cumulative=$p(k+'Mode').value==='total';
   let total=0;
   const laps=values.map((value,i)=>{
     const t=parse(value),lap=cumulative?t-total:t;
     if(!Number.isFinite(t)||t===0)throw Error(k+' の'+(i+1)+'番目を確認してください。29.6 または 1:01.20 のように入力します。');
     if(lap<=0)throw Error(k+' の'+(i+1)+'番目の累積タイムが前の値以下です。「区間」への切り替えも確認してください。');
     total+=lap;
     return {lap,total};
   });
   const n=laps.length,times=laps.map(x=>x.lap),avg=total/n,sd=Math.sqrt(times.reduce((sum,x)=>sum+(x-avg)**2,0)/n);
   const half=Math.floor(n/2),first=laps[half-1].total,last=total-laps[n-half-1].total;
   return {k,laps,n,total,avg,sd,half,first,last,min:Math.min(...times),max:Math.max(...times)};
 }
 const field=k=>`<div class="p30field">
 <div class="p30top"><label for="p30${k}">レース ${k}</label>
 <select id="p30${k}Mode" aria-label="レース${k}の入力形式"><option value="lap">区間ごと</option><option value="total">累積タイム</option></select></div>
 <textarea id="p30${k}" rows="2" maxlength="1700" autocomplete="off" spellcheck="false" placeholder="29.6 31.6 32.4 32.2"></textarea>
 </div>`;
 body.innerHTML=`<style>
 #p30root{font-variant-numeric:tabular-nums;color:#152e34}
 #p30root :is(input,select,textarea){box-sizing:border-box;min-height:44px;line-height:1.35}
 #p30root select{padding:7px;font-size:15px}
 #p30root .p30two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 #p30root .p30top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:5px}
 #p30root .p30top select{width:auto;max-width:60%}
 #p30root label{margin:5px 0;font-weight:700}
 #p30root .p30field{margin-top:8px}
 #p30root small{display:block;line-height:1.55;color:#465c61;font-size:13px}
 #p30root summary{cursor:pointer;font-weight:700;padding:11px 0}
 #p30root .p30box{margin:12px 0;padding:14px;background:#123f45;color:#f4fffc;border-radius:16px}
 #p30root .p30box b{display:block;font-size:26px;color:#adf4d6}
 #p30root .p30box small{color:#cee9e9}
 #p30root .p30row{border-bottom:1px solid #c9deda;padding:10px 0}
 #p30root .p30line{font-size:14px;display:flex;justify-content:space-between;gap:6px;align-items:center}
 #p30root .p30axis{height:9px;background:#e6edec;border-radius:6px;overflow:hidden;margin:4px 0}
 #p30root .p30axis i{display:block;height:100%;background:#127568}
 #p30root .p30axis i.alt{background:#6352af}
 #p30root .p30bad{color:#a33110}
 #p30root .p30copy{margin:12px 0;width:100%}
 #p30root [hidden]{display:none!important}
 </style>
 <section id="p30root"><h2>レースのラップ分析</h2>
 <button type="button" class="btn" id="race59Start">スタート・ターン分析　壁前5mと後15m ›</button>
 <small>同じ距離ごとのタイムを、空白・改行・カンマで区切って貼り付けます。秒・分:秒・1分4.28秒の形式で、百分の一秒まで。休憩は含めません。</small>
 <div class="p30two"><label>区間の距離<select id="p30Dist"><option value="25">25m</option><option value="50" selected>50m</option><option value="100">100m</option></select></label>
 <label>目標総タイム<input id="p30Goal" type="text" placeholder="任意" maxlength="10" autocomplete="off"></label></div>
 ${field('A')}
 <details id="p30Compare"><summary>別のレース B と比較</summary>
 <small>同じ泳法・距離・プール長・スタート方法で比較。入力した B は、閉じても比較に使います。</small>
 ${field('B')}<button class="chip" type="button" id="p30ResetB">B だけ消す</button></details>
 <div id="p30Message" role="status"></div><div id="p30Output"></div>
 <button type="button" id="p30Copy" class="btn p30copy" hidden>比較結果をコピー</button>
 <textarea hidden readonly id="p30Fallback" aria-label="コピー用の結果" rows="5"></textarea>
 <small>入力内容はこの画面内だけで計算します。ほかの画面に移ると消えます。</small>
 <details><summary>飛び込みとペース配分の見方</summary>
 <p>最初の区間にはスタートの影響があります。飛び込みからの区間と、壁を蹴って始める区間を分けて考えましょう。最初が速いだけでオーバーペースとは決められません。</p>
 <p>23研究をまとめたレビューでは、短・中距離で速度の維持、長距離でラップの安定と終盤の加速がポイントになりました。泳法、種目、選手によって適した配分は変わります。目標の均等割りは比較の基準です。</p>
 <a class="link" href="https://pubmed.ncbi.nlm.nih.gov/29560605/" target="_blank" rel="noopener noreferrer">McGibbon ほか（2018）を読む ↗</a></details>
 <a href="#swimtime" class="btn">種目のタイムを記録</a></section>`;
// 計時メモを再利用する場合は区間合計・距離の両方を照合する。
 const saved=(typeof swAll==="function"?swAll():[]).flatMap(x=>{
   const m=x.m.match(/^(25|50|100)mごと：(.+)$/); if(!m)return [];
   const vals=m[2].split(/\s*\/\s*/).map(parse);
   return vals.length>=2&&vals.length*(+m[1])===x.e[1]&&vals.every(v=>v>0)&&vals.reduce((a,b)=>a+b,0)===Math.round(x.t*100)?[{x,u:+m[1],vals}]:[];
 }).sort((a,b)=>b.x.d-a.x.d);
 const tools=document.createElement("details");tools.className="sw34";tools.id="p30Tools";
 tools.innerHTML='<summary>計時記録から読込・区間変換・入れ替え</summary><label>この端末の計時記録<select id="p30Saved"><option value="">'+(saved.length?'選んでください':'読めるラップなし')+'</option>'+saved.map(({x,u},i)=>'<option value="'+i+'">'+new Date(x.d*864e5).toISOString().slice(0,10)+' '+swName(x.e)+' '+swT(x.t)+' ／ '+u+'mごと</option>').join("")+'</select></label><small>記録した時計のうち距離と合計が一致するものだけ表示。両レースの区間距離は共通です。</small><div class="btns">'+["A","B"].map(k=>'<button class="chip" type="button" data-p34="load'+k+'">'+k+' に読込</button>').join("")+'</div><div class="btns">'+["A","B"].map(k=>'<button class="chip" type="button" data-p34="convert'+k+'">'+k+' 累積 ⇄ 区間</button>').join("")+'<button class="chip" type="button" data-p34="swap">A ⇄ B の交換</button><button class="chip" type="button" data-p34="group">2区間ずつまとめる</button><button class="chip" type="button" data-p34="undo" disabled>操作を戻す</button></div><p id="p30Action" role="status"></p><a class="link" href="#swimlab">計時を開く</a>';
 $p("A").closest(".p30field").after(tools);
 const snapshot=()=>["A","AMode","B","BMode","Dist","Goal"].map(k=>$p(k).value);
 let undo=null;
 function modify(op) {
   const snap=snapshot(),k=op.slice(-1),d=+$p("Dist").value;
   const write=(letter,vals,mode="lap")=>{
     $p(letter).value=vals.map(time).join(" ");$p(letter+"Mode").value=mode;
   };
   if(op==="undo"){
     if(!undo)return;
     ["A","AMode","B","BMode","Dist","Goal"].forEach((id,i)=>$p(id).value=undo[i]);
     undo=null;
   }else{
     if(op==="swap"){
       if(!snap[0].trim()&&!snap[2].trim())throw Error("先にタイムを入力してください。");
       $p("A").value=snap[2];$p("AMode").value=snap[3];$p("B").value=snap[0];$p("BMode").value=snap[1];
     }else if(op==="group"){
       const xs=[race("A"),race("B")].filter(Boolean);
       if(!xs.length||d===100||xs.some(x=>x.n<4||x.n%2))throw Error("25m・50mの4区間以上で、区間数が偶数の場合に使えます。");
       xs.forEach(x=>write(x.k,x.laps.filter((_,i)=>i%2===0).map((v,i)=>v.lap+x.laps[2*i+1].lap)));
       $p("Dist").value=d*2;
     }else if(op.startsWith("convert")){
       const x=race(k);if(!x)throw Error(k+" にタイムを入力してください。");
       const mode=$p(k+"Mode").value==="total"?"lap":"total";
       write(k,x.laps.map(v=>v[mode]),mode);
     }else if(op.startsWith("load")){
       const choice=$p("Saved").value,s=choice!==""&&saved[+choice];
       if(!s)throw Error("記録を選んでください。");
       if($p(k==="A"?"B":"A").value.trim()&&s.u!==d)throw Error("もう一方の区間距離が異なります。先に距離をそろえてください。");
       write(k,s.vals);$p("Dist").value=s.u;
     }else return;
     undo=snap;
   }
   if($p("B").value)$p("Compare").open=true;
   $p("Action").textContent=op==="undo"?"直前の入力に戻しました。":"反映しました。入力値と距離を確認してください。";
   tools.querySelector("[data-p34=undo]").disabled=!undo;
   render();
 }
 tools.onclick=e=>{
   const op=e.target.closest("[data-p34]")?.dataset.p34;if(!op)return;
   try{modify(op)}catch(err){$p("Action").textContent=err.message}
 };
 $p("root").addEventListener("input",e=>{
   if(e.target.id==="p30Saved")return;
   undo=null;tools.querySelector("[data-p34=undo]").disabled=true;$p("Action").textContent="";
 });
 function details34(x,b,d,goal,line){
   const n=x.n,avg=x.avg,dist=n*d;
   const metrics=[["100m換算",time(avg*100/d)],["平均速度",(dist*100/x.total).toFixed(2)+" m/s"]];
   const note=[];
   if(n>=3){
     const v=x.laps.slice(1).map(z=>z.lap),a=(x.total-x.laps[0].lap)/(n-1);
     const cv=Math.sqrt(v.reduce((sum,t)=>sum+(t-a)**2,0)/v.length)/a*100;
     metrics.push(["最初を除いた変動係数",cv.toFixed(2)+"%"],["最後 − 中盤平均",diff(x.laps[n-1].lap-(x.total-x.laps[0].lap-x.laps[n-1].lap)/(n-2))]);
     note.push("変動係数は第2区間以降の標準偏差÷平均。中盤は最初と最後を除いた区間です。");
   }
   const deltas=x.laps.slice(1).map((t,i)=>t.lap-x.laps[i].lap);
   const biggest=Math.max(...deltas),idx=deltas.indexOf(biggest)+1;
   if(biggest>0)note.push("前の区間より最も時間が増えたのは "+idx*d+"〜"+(idx+1)*d+"m（"+diff(biggest)+"）。");
   if(goal){
     let count=0;
     const gap=x.laps.reduce((sum,v,i)=>{
       const planned=Math.round(goal*(i+1)/n)-Math.round(goal*i/n);
       if(v.lap<=planned)count++;
       return sum+Math.max(v.lap-planned,0);
     },0);
     metrics.push(["目標の均等割以内",count+"/"+n+"区間"],["遅れた区間の合計",time(gap)]);
     note.push("均等割の端数は通過ごとに丸めています。遅れの合計は速い区間と相殺する前の値です。");
   }
   if(b){
     const points=x.laps.map((v,i)=>v.total-b.laps[i].total),best=Math.min(...points),worst=Math.max(...points);
     note.push("累積差の最小 "+diff(best)+"（"+(points.indexOf(best)+1)*d+"m）／ 最大 "+diff(worst)+"（"+(points.indexOf(worst)+1)*d+"m）。");
     const sign=points.map((v,i)=>({v,i})).filter(({v})=>v!==0);
     const flip=sign.filter((o,i)=>i&&o.v*sign[i-1].v<0);
     note.push(flip.length?"先行が入れ替わった通過点 "+flip.map(o=>(o.i+1)*d+"m").join("・")+"。":"先行の入れ替わりはありません。");
   }
   line("Aの詳細");metrics.forEach(([k,v])=>line(k+" "+v));note.forEach(line);
   return '<details class="sw34" id="p30Deep"><summary>ペースの内訳・中盤とラストを見る</summary><div class="sw34bars">'+metrics.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join("")+'</div>'+note.map(v=>'<p>'+v+'</p>').join("")+'<small>すべてAの記録から計算。均等配分は比較の目安です。泳法・スタート・プール長の違いに注意しましょう。</small></details>';
 }

 let report='';
 function render(){
   const target=$p('Goal').value.trim(),dist=Number($p('Dist').value),msg=$p('Message'),out=$p('Output');
   out.innerHTML='';msg.textContent='';msg.className='';report='';$p('Copy').hidden=true;$p('Fallback').hidden=true;
   let a,b,goal=0;
   try{
     if(target){goal=parse(target);if(!goal||!Number.isFinite(goal))throw Error('目標総タイムを確認してください。例　2:03.50')}
     a=race('A');b=race('B');
     if(!a){msg.textContent='レース A のタイムを2区間以上入力してください。';return}
     if(b&&a.n!==b.n)throw Error('A は'+a.n+'区間、B は'+b.n+'区間です。比較には同じ数のタイムが必要です。');
   }catch(e){msg.className='p30bad';msg.textContent=e.message;return}
   const both=[a,b].filter(Boolean),n=a.n,length=n*dist,max=Math.max(...both.map(x=>x.max));
   const line=s=>{report+=s+'\n';return s};
   line('水泳ラップ　'+length+'m ／ '+dist+'mごと');
   const top=both.map(x=>{
     line(x.k+'　'+time(x.total)+(goal?'　目標差 '+diff(x.total-goal):''));
     return '<div>'+x.k+'　合計<b>'+time(x.total)+'</b>'+(goal?'<small>目標差 '+diff(x.total-goal)+'</small>':'')+'</div>';
   }).join('');
   const head=(b?line('A − B　'+diff(a.total-b.total)):'')+(goal?line('　目標 '+time(goal)+' ／ 均等なら各 '+time(goal/n)):'');
   const halves=both.map(x=>{
     const summary=line(x.k+'　'+(n%2?'前後各'+x.half+'区間':'前半・後半')+'　'+time(x.first)+' ／ '+time(x.last));
     const change=line('後ろ − 前　'+diff(x.last-x.first));
     const stats=line('平均 '+time(x.avg)+' ／ 標準偏差 '+(x.sd/100).toFixed(2)+'秒');
     const range=line('最速 '+time(x.min)+' ／ 最遅 '+time(x.max));
     return '<div class="stCard"><b>'+summary+'</b><br>'+change+'<small>'+stats+'<br>'+range+'</small></div>';
   }).join('');
   const note=n%2?'奇数区間のため中央の1区間は前後の比較から除外。':'';
   if(note)line(note);
   const extra=[];
   if(b){
     const gaps=a.laps.map((x,i)=>x.lap-b.laps[i].lap),idx=gaps.reduce((j,x,i)=>Math.abs(x)>Math.abs(gaps[j])?i:j,0);
     extra.push(line(!gaps[idx]?'A と B の各区間はすべて同タイムです。':'区間差が最大なのは '+idx*dist+'〜'+(idx+1)*dist+'m。A − B は '+diff(gaps[idx])+'。'));
   }
   if(n>=3){
     const first=a.laps[0].lap,after=(a.total-first)/(n-1);
     extra.push(line('A の最初の区間と残りの平均との差は '+diff(first-after)+'。飛び込みの影響も確認しましょう。'));
   }
   const describe='差は＋が遅く、−が速い。';line(describe);
   const rows=a.laps.map((v,i)=>{
     const span=(i+1)*dist+'m',p=b?.laps[i],comparison=p?'区間差 '+diff(v.lap-p.lap)+' ／ 累積差 '+diff(v.total-p.total):'',versus=goal?'A の目標通過との差 '+diff(v.total-goal*(i+1)/n):'';
     line(span);
     const bars=both.map(x=>{
       const l=x.laps[i],text=x.k+'　'+time(l.lap),caption='通過 '+time(l.total);
       line(text+'　'+caption);
       return '<div class="p30line"><span>'+text+'</span><small>'+caption+'</small></div><div class="p30axis" aria-hidden="true"><i class="'+(x.k==='B'?'alt':'')+'" style="width:'+(100*l.lap/max).toFixed(2)+'%"></i></div>';
     }).join('');
     if(comparison)line(comparison);if(versus)line(versus);
     return '<div class="p30row"><b>'+span+'</b>'+bars+'<small>'+comparison+(comparison&&versus?'<br>':'')+versus+'</small></div>';
   }).join('');
   const deep=details34(a,b,dist,goal,line);
   out.innerHTML='<div class="p30box">'+length+'m ／ '+dist+'mごと<div class="p30two">'+top+'</div>'+head+'</div><small>'+describe+' '+note+'</small>'+deep+halves+'<small>標準偏差は全区間のタイムの散らばりです。小さいほど均等です。</small>'+extra.map(t=>'<p>'+t+'</p>').join('')+'<h3>区間ごとのタイム</h3><small>棒の長さは所要時間。'+(b?'差は A − B。':'')+'通過はスタートからの累積です。</small>'+rows;
   $p('Copy').hidden=false;$p('Copy').textContent='結果をコピー';
 }
 for(const k of ['A','B']){
   $p(k).oninput=render;
   $p(k+'Mode').onchange=()=>{$p(k).placeholder=$p(k+'Mode').value==='total'?'29.6 1:01.2 1:33.6 2:05.8':'29.6 31.6 32.4 32.2';render()};
 }
 $p('Dist').onchange=render;$p('Goal').oninput=render;
 $p('ResetB').onclick=()=>{$p('B').value='';render()};
 $p('Copy').onclick=async()=>{
   const requested=report,btn=$p('Copy'),fallback=$p('Fallback');
   if(!requested)return;
   try{await navigator.clipboard.writeText(requested);if(requested===report)btn.textContent='コピーしました'}
   catch{if(requested!==report)return;fallback.value=requested;fallback.hidden=false;fallback.focus();fallback.select();btn.textContent='下の結果を選択してコピーしてください'}
 };
 render();
}
// レースを各長の15m地点と壁前5mで区切る。記録と動画はこの画面だけ。
window.race59=(()=>{
 const parse=v=>{
   const m=String(v).normalize('NFKC').trim().replace(/秒$/,'').match(/^(?:(\d{1,3}):([0-5]\d)|(\d{1,5}))(?:\.(\d{1,2}))?$/);
   return m?(+m[1]||0)*6000+Number(m[2]||m[3])*100+Number((m[4]||'').padEnd(2,'0')):NaN;
 };
 const sec=t=>(t/100).toFixed(2);
 const time=t=>t>=6000?Math.floor(t/6000)+':'+sec(t%6000).padStart(5,'0'):sec(t);
 const delta=t=>(t>0?'+':t<0?'−':'±')+sec(Math.abs(t));
 const tone=t=>t>0?'late59':t<0?'early59':'';
 function open(){
  let url='',video;
  function unload(){
    if(!url)return;
    video.pause();video.removeAttribute('src');video.load();URL.revokeObjectURL(url);url='';
  }
  const pane=localPane35('race59','スタート・ターン分析','',unload);
  if(!pane)return;
  const {root,el,close}=pane,q=id=>pane.q('r59'+id);
  let pool=50,dist=100,marks=[],active=0,values=[[],[]],cursor=0,zero=0,example=false;
  const name=i=>i?'B':'A';
  const filled=i=>values[i].some(s=>s.trim());
  const any=()=>filled(0)||filled(1);
  const discard=()=>!(any()||q('Text').value.trim())||confirm('入力は保存されません。分析を閉じますか？');
  el.querySelector('[data-close35]').onclick=()=>{if(discard())close()};
  el.oncancel=e=>{if(!discard())e.preventDefault()};
  root.innerHTML=`
  <section id="r59Entry">
    <div class="lead59"><small>RACE LAB　/　通過タイムから分析</small><strong>壁の前と後で、何秒変わった？</strong>
    <p>スタートからの経過を入力。1本で局面別の内訳、2本で同じ場所の差を比較。</p>
    <button type="button" id="r59Demo">架空の2本で試す ›</button></div>
    <div class="row35"><label>プール<select id="r59Pool"><option value="25">25m</option><option value="50" selected>50m</option></select></label>
    <label>泳ぐ距離<select id="r59Dist">${[50,100,200,400].map(n=>'<option value="'+n+'" '+(n===100?'selected':'')+'>'+n+'m</option>').join('')}</select></label></div>
    <div class="row35"><button id="r59A"></button><button id="r59B"></button></div>
    <small id="r59Guide"></small>
    <details id="r59Clip"><summary>動画を見ながら時刻を取る</summary>
      <small>映像はこの画面だけ。消音で開きます。スタートで一時停止 → 0秒に設定 → 各地点で止めて登録。計時の基準をそろえてください。</small>
      <label for="r59File">端末の動画を選択</label><input id="r59File" type="file" accept="video/*">
      <small id="r59VideoError" role="status"></small>
      <div id="r59Tools" hidden>
        <video id="r59Movie" muted playsinline controls preload="auto" disablepictureinpicture disableremoteplayback controlslist="nodownload noremoteplayback"></video>
        <small>映像を前後に調整（秒）。精度は動画に依存します。</small>
        <div class="seek59">${[-10,-1,1,10].map(n=>'<button data-nudge59="'+n+'">'+(n>0?'+':'−')+sec(Math.abs(n))+'</button>').join('')}</div>
        <div class="row35"><button id="r59Origin">ここを0秒に</button><select id="r59Rate" aria-label="再生速度"><option value="1">等速</option><option value="0.5">0.5倍速</option><option value="0.25">0.25倍速</option></select></div>
        <small id="r59Elapsed"></small><select id="r59Pick" aria-label="登録地点"></select>
        <button id="r59Mark" class="primary35 full35">この瞬間を登録</button>
        <small id="r59MarkNote" role="status"></small><button id="r59Remove" class="full35">動画だけ外す</button>
      </div>
    </details>
    <details id="r59Bulk"><summary>通過タイムをまとめて入力</summary>
      <small id="r59Order"></small>
      <textarea rows="3" id="r59Text" aria-label="通過タイム一覧" placeholder="空白・改行・カンマ区切り"></textarea>
      <button class="full35" id="r59Apply">選択中の1本に反映</button>
      <div class="notice35" role="alert" id="r59PasteError"></div>
    </details>
    <div id="r59Rows"></div>
    <div class="row35"><button id="r59Switch"></button><button id="r59Clear">1本消去</button></div>
    <button class="full35" id="r59Solo" hidden></button>
    <small>時刻は手計測の目安。公式ラップや自動判定ではありません。入力と動画は送信せず、画面を閉じると消えます。</small>
    <div class="go59"><div id="r59Error" class="notice35" role="alert"></div><button id="r59Run" class="primary35 full35"></button></div>
  </section><section id="r59Result" hidden></section>`;
  function build(){
    marks=[];
    for(let d=0;d<dist;d+=pool){
      marks.push({m:d+15,label:d?'ターン後15m':'スタート15m',key:d?1:0},
       {m:d+pool-5,label:d+pool===dist?'残り5m':'壁まで5m',key:2},
       {m:d+pool,label:d+pool===dist?'フィニッシュ':'壁に到達',key:d+pool===dist?4:3});
    }
    values=values.map(a=>marks.map((_,i)=>a[i]||''));
    q('Pool').value=pool;q('Dist').value=dist;
  }
  const location=i=>marks[i].m+'m　'+marks[i].label;
  function check(arr){
    let prev=0;
    for(let i=0;i<marks.length;i++){
     const t=parse(arr[i]);
     if(!Number.isFinite(t)||t<=prev)return {i,msg:location(i)+' は'+(!Number.isFinite(t)?'秒または 分:秒 で入力してください。':'前より後の通過時刻にしてください。')};
     prev=t;
    }
  }
  function status(){
    const both=filled(0)&&filled(1);
    q('Run').textContent=both?'A と B を比較する':name(filled(1)?1:filled(0)?0:active)+' の内訳を見る';
    q('Solo').hidden=!both;
    q('Solo').textContent=name(active)+' だけ分析（もう1本の入力は残す）';
    q('Guide').textContent=(example?'架空例 ・ ':'')+'通過を秒または分:秒で入力（例 61.2、1:01.20）。各長の15m・壁前5m・壁の順です。';
    [0,1].forEach(i=>{
      const btn=q(name(i));btn.setAttribute('aria-pressed',String(i===active));
      btn.textContent=name(i)+'　'+values[i].filter(s=>s.trim()).length+' / '+marks.length+'地点';
    });
    q('Clear').disabled=!filled(active);
    q('Clear').textContent=name(active)+' を消去';
    q('Switch').textContent=name(1-active)+(filled(1-active)?' に切替':' を追加');
    q('Error').textContent='';
  }
  function choose(i){cursor=i;q('Pick').value=String(i);q('Mark').textContent=name(active)+' の '+marks[i].m+'m に登録'}
  function form(keepDraft=false){
    q('Result').hidden=true;q('Entry').hidden=false;
    if(!keepDraft){q('Bulk').open=false;q('Text').value='';q('PasteError').textContent=''}
    q('Order').textContent=name(active)+' の全'+marks.length+'地点を順に入力　'+marks.map(p=>p.m).join(' → ')+'m';
    q('Rows').innerHTML=marks.map((p,i)=>(i%3===0?'<h3>第'+(i/3+1)+'長　'+(i/3*pool)+'〜'+((i/3+1)*pool)+'m</h3>':'')+
     '<label class="input59"><span><b>'+p.m+'m</b>'+p.label+'</span><input id="r59v'+i+'" aria-label="'+name(active)+' '+location(i)+'" inputmode="decimal" placeholder="秒" maxlength="12" enterkeyhint="next"></label>').join('');
    values[active].forEach((s,i)=>{
      const input=q('v'+i);input.value=s;
      input.oninput=()=>{values[active][i]=input.value;input.removeAttribute('aria-invalid');status()};
      input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();(q('v'+(i+1))||q('Run')).focus()}};
    });
    q('Pick').innerHTML=marks.map((p,i)=>'<option value="'+i+'">'+location(i)+'</option>').join('');
    choose(Math.max(0,values[active].findIndex(x=>!x.trim())));
    q('MarkNote').textContent='';status();
  }
  function top(){el.scrollTop=0}
  function resetClip(){
    unload();q('Tools').hidden=true;q('File').value='';q('VideoError').textContent='';q('MarkNote').textContent='';
    zero=0;
  }
  const switchTo=i=>{
    if(i===active)return true;
    if((url||q('Text').value.trim())&&!confirm('未反映の一括入力と動画を外して切り替えますか？'))return false;
    resetClip();active=i;form();top();return true;
  };
  q('A').onclick=()=>switchTo(0);q('B').onclick=()=>switchTo(1);q('Switch').onclick=()=>switchTo(1-active);
  q('Pool').onchange=q('Dist').onchange=()=>{
    if((any()||q('Text').value.trim())&&!confirm('距離の変更でA・Bの入力を消しますか？')){q('Pool').value=pool;q('Dist').value=dist;return}
    pool=+q('Pool').value;dist=+q('Dist').value;values=[[],[]];example=false;
    build();form();
  };
  q('Clear').onclick=()=>{
    if(confirm(name(active)+' の全地点を消しますか？')){
     values[active].fill('');if(!any())example=false;form(true);
    }
  };
  q('Apply').onclick=()=>{
    const a=q('Text').value.normalize('NFKC').trim().split(/[\s、,;／/]+/).filter(Boolean);
    const err=a.length===marks.length?check(a):{msg:'必要な時刻は'+marks.length+'個です。入力は'+a.length+'個です。'};
    if(err){q('PasteError').textContent=err.msg;return}
    if(filled(active)&&!confirm(name(active)+' を置き換えますか？'))return;
    values[active]=a.map(v=>time(parse(v)));form();
  };
  video=q('Movie');
  const stamp=()=>Math.round(video.currentTime*100);
  function clock(){
    const t=stamp()-zero;
    q('Elapsed').textContent='基点 '+time(zero)+'　経過 '+(t<0?'開始前':time(t)+'秒');
  }
  q('Remove').onclick=resetClip;
  q('File').onchange=()=>{
    const f=q('File').files[0];if(!f)return;
    if(f.type&&!f.type.startsWith('video/')){q('File').value='';q('VideoError').textContent='動画ファイルを選択してください。';return}
    resetClip();url=URL.createObjectURL(f);video.src=url;video.muted=true;
    q('VideoError').textContent='読み込み中…';
  };
  video.onloadedmetadata=()=>{
    if(!url)return;
    video.playbackRate=+q('Rate').value;q('Tools').hidden=false;q('VideoError').textContent=filled(active)?'入力済みの時刻があります。同じ基点の映像か確認してください。':'';clock();
  };
  video.onerror=()=>{if(url){resetClip();q('VideoError').textContent='この動画は再生できません。別の動画か手入力をお試しください。'}};
  video.ontimeupdate=video.onseeked=clock;
  q('Clip').ontoggle=()=>{if(!q('Clip').open)video.pause()};
  q('Rate').onchange=()=>video.playbackRate=+q('Rate').value;
  q('Origin').onclick=()=>{
    video.pause();
    if(video.seeking||video.readyState<2){q('MarkNote').textContent='映像の移動が終わってから設定してください。';return}
    if(filled(active)&&!confirm('基点を変更すると、この1本の時刻を消します。よろしいですか？'))return;
    zero=stamp();values[active].fill('');if(!any())example=false;form(true);clock();q('VideoError').textContent='';
  };
  root.querySelectorAll('[data-nudge59]').forEach(btn=>btn.onclick=()=>{
    video.pause();const next=stamp()+Number(btn.dataset.nudge59);
    video.currentTime=Math.min(Math.max(next,0)/100,video.duration||Infinity);
  });
  q('Pick').onchange=()=>choose(+q('Pick').value);
  q('Mark').onclick=()=>{
    video.pause();const tick=stamp()-zero,a=values[active],i=cursor;
    if(video.seeking||video.readyState<2){q('MarkNote').textContent='映像の移動が終わってから登録してください。';return}
    if(tick<=0||a.some((v,k)=>v.trim()&&((k<i&&parse(v)>=tick)||(k>i&&parse(v)<=tick)))){
      q('MarkNote').textContent='基点と前後の通過時刻を確認してください。';return;
    }
    if(a[i].trim()&&!confirm(location(i)+' の時刻を置き換えますか？'))return;
    q('v'+i).value=a[i]=time(tick);q('v'+i).removeAttribute('aria-invalid');status();
    q('MarkNote').textContent=marks[i].m+'m　'+time(tick)+' を登録しました。';
    let next=a.findIndex((v,k)=>k>i&&!v.trim());
    if(next===-1)next=a.findIndex(v=>!v.trim());
    if(next!==-1)choose(next);else q('MarkNote').textContent+=' 全地点を入力済みです。';
  };

  function result(solo=false){
   if(q('Text').value.trim()){
    q('Bulk').open=true;q('PasteError').textContent='一覧を反映するか、未反映の入力を空にしてください。';
    q('Text').focus();return;
   }
   const ids=solo?[active]:[0,1].filter(filled);
   if(!ids.length)ids.push(active);
   for(const k of ids){
     const err=check(values[k]);
     if(err){
      if(!switchTo(k))return;
      q('Error').textContent=name(k)+' '+err.msg;
      const input=q('v'+err.i);input.setAttribute('aria-invalid','true');input.focus();input.scrollIntoView({block:'center'});
      return;
     }
   }
   video.pause();q('Entry').hidden=true;q('Result').hidden=false;
   const races=ids.map(i=>values[i].map(parse)),pair=ids.length===2;
   const times=(start,end)=>races.map(a=>a[end]-(a[start]||0));
   const gap=t=>t[0]-t[1],last=marks.length-1;
   const total=times(-1,last),big=name(ids[0]);
   const zone=['スタート15m','ターン後15m','中間泳','壁前5m','フィニッシュ5m'];
   const pieces=marks.map((p,i)=>times(i-1,i));
   const grouped=zone.map((_,k)=>races.map((_,r)=>pieces.reduce((s,v,i)=>s+(marks[i].key===k?v[r]:0),0)));
   const turns=marks.flatMap((p,i)=>p.key===3?[{m:p.m,t:times(i-1,i+1),i}]:[]);
   const lengths=marks.flatMap((p,i)=>i%3===2?[{m:p.m,t:times(i-3,i)}]:[]);
   const head=(a,b)=>'<div class="col59 head59"><b>'+a+'</b><span>'+big+'</span>'+(pair?'<span>B</span><span>A−B</span>':'<span>'+b+'</span>')+'</div>';
   const row=(a,t,alt='')=>'<div class="col59"><b>'+a+'</b><span>'+time(t[0])+'</span>'+(pair?'<span>'+time(t[1])+'</span><span class="'+tone(gap(t))+'">'+delta(gap(t))+'</span>':'<span>'+alt+'</span>')+'</div>';
   const edit='<button data-edit59 class="full35">← 入力を見直す</button>';
   let html='<div class="lead59"><small>'+(example?'架空例 ・ ':'')+pool+'mプール　/　'+dist+'m　'+(pair?'2本の比較':big+' の内訳')+'</small><strong>'+big+'　'+time(total[0])+'</strong>';
   if(pair){
    const d=gap(total);
    html+='<p>B　'+time(total[1])+'　｜　'+(d?'A が '+sec(Math.abs(d))+'秒'+(d>0?'遅い':'速い'):'同タイム')+'</p>';
   }else html+='<p>各局面の合計と、全体に占める時間の割合です。</p>';
   html+='</div>';
   const biggest=(data,method)=>data.reduce((a,b)=>method(a)>=method(b)?a:b);
   const changes=grouped.flatMap((t,k)=>t[0]?[{k,t}]:[]);
   if(pair){
     const loss=biggest(changes,x=>gap(x.t)),gain=biggest(changes,x=>-gap(x.t));
     html+='<small>差は A − B（秒）。＋ は A が遅く、− は A が速い局面です。計測条件の違いも含まれます。</small><div class="pair59">';
     for(const x of [loss,gain]){
       if(x===loss&&x===gain&&gap(x.t)===0)break;
       const d=gap(x.t);if((x===loss&&d<=0)||(x===gain&&d>=0))continue;
       html+='<div><small>'+(d>0?'最も遅れた合計':'最も縮めた合計')+'</small><b>'+zone[x.k]+'</b><strong class="'+tone(d)+'">'+delta(d)+'秒</strong></div>';
     }
     html+='</div>';
   }
   html+='<article><h3>局面ごとの合計</h3>'+head('区分','割合');
   const scale=Math.max(1,...changes.map(x=>Math.abs(gap(x.t))));
   changes.forEach(({t,k})=>{
    const n=marks.filter(p=>p.key===k).length,d=gap(t);
    html+=row(zone[k]+(n>1?'<small>'+n+'区間</small>':''),t,(100*t[0]/total[0]).toFixed(1)+'%');
    html+=pair?'<div class="diff59"><i style="left:'+(d<0?50+50*d/scale:50)+'%;width:'+(50*Math.abs(d)/scale)+'%"></i></div>':'<div class="single59"><i style="width:'+100*t[0]/total[0]+'%"></i></div>';
   });
   html+='<small>中間泳は各長の15m地点から壁前5mまで。各長 '+(pool-20)+'m。フィニッシュは最後の5mのみ。</small></article>';
   if(turns.length){
    html+='<article><h3>ターン　壁前5m → 後15m</h3><small>上の「壁前」と「ターン後」を足した20m。総時間には重ねて足していません。</small>'+head('壁の位置','初回差');
    turns.forEach(({m,t},i)=>html+=row(m+'m',t,i?delta(t[0]-turns[0].t[0]):'基準'));
    if(turns.length>1){
      const fast=biggest(turns,x=>-x.t[0]),slow=biggest(turns,x=>x.t[0]);
      html+='<p>'+big+' の最短 '+fast.m+'mの壁　'+time(fast.t[0])+'秒<br>最短と最長の差　'+sec(slow.t[0]-fast.t[0])+'秒</p>';
    }
    html+='</article>';
   }
   html+='<article><h3>長ごとの所要時間</h3>'+head('到達点','前の長と');
   lengths.forEach(({m,t},i)=>html+=row(m+'m',t,i?delta(t[0]-lengths[i-1].t[0]):'―'));
   html+='<small>最初の長だけスタートを含みます。</small></article>';
   if(pair){
     const points=marks.map((p,i)=>({m:p.m,t:times(-1,i)}));
     const spike=biggest(points,x=>Math.abs(gap(x.t)));
     html+='<article><h3>通過したときの差</h3><small>スタートからの累積。'+(gap(spike.t)?'最も差が開いた地点は '+spike.m+'m（'+delta(gap(spike.t))+'秒）。':'全地点で同タイム。')+'</small>'+head('通過点','');
     points.forEach(({m,t})=>html+=row(m+'m',t));
     html+='</article>';
   }
   html+='<details><summary>全'+marks.length+'区間を詳しく見る</summary>'+head('範囲（m）','通過時刻');
   marks.forEach((p,i)=>html+=row((i?marks[i-1].m:0)+'〜'+p.m+'<small>'+zone[p.key]+'</small>',pieces[i],time(races[0][i])));
   html+='</details><small>手入力・手動計測による内訳です。動画の精度や撮影位置で時刻にずれが生じます。閉じると消えます。</small>'+edit;
   q('Result').classList.toggle('pairMode59',pair);
   q('Result').innerHTML='<div class="back59">'+edit+'</div>'+html;
   q('Result').querySelectorAll('[data-edit59]').forEach(btn=>btn.onclick=()=>{q('Result').hidden=true;q('Entry').hidden=false;top()});
   top();
  }
  q('Demo').onclick=()=>{
    if((any()||q('Text').value.trim()||url)&&!confirm('入力と動画を外し、架空例に入れ替えますか？'))return;
    resetClip();pool=50;dist=100;active=0;example=true;
    values=[['6.50','23.10','26.00','34.60','52.60','55.70'],['6.70','23.30','26.10','34.10','52.40','55.60']];
    build();form();result();
  };
  q('Run').onclick=()=>result();
  q('Solo').onclick=()=>result(true);
  build();form();
 }
 document.addEventListener('click',e=>{if(e.target.closest?.('#race59Start'))open()});
 return {open};
})();
