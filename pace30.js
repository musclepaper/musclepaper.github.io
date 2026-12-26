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
