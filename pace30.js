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
   const m=value.normalize('NFKC').trim().match(/^(?:(\d{1,3}):([0-5]\d)|(\d{1,5}))(?:\.(\d{1,2}))?$/);
   if(!m)return NaN;
   return (+m[1]||0)*6000+Number(m[2]||m[3])*100+Number((m[4]||'').padEnd(2,'0'));
 };
 function race(k){
   const text=$p(k).value.normalize('NFKC').trim();
   if(!text)return null;
   const values=text.split(/[\s,、;]+/).filter(Boolean);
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
 <small>同じ距離ごとのタイムを、空白・改行・カンマで区切って貼り付けます。秒または分:秒で、百分の一秒まで。休憩は含めません。</small>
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
   out.innerHTML='<div class="p30box">'+length+'m ／ '+dist+'mごと<div class="p30two">'+top+'</div>'+head+'</div><small>'+describe+' '+note+'</small>'+halves+'<small>標準偏差は全区間のタイムの散らばりです。小さいほど均等です。</small>'+extra.map(t=>'<p>'+t+'</p>').join('')+'<h3>区間ごとのタイム</h3><small>棒の長さは所要時間。'+(b?'差は A − B。':'')+'通過はスタートからの累積です。</small>'+rows;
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
