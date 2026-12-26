// 同じ条件の実測だけを比較。履歴の再集計で修正・削除にも追従する。
const track29=(()=>{
 const key='mp-try-one-v1', titles={gym:'筋トレ',swim:'水泳',hyrox:'HYROX'};
 const get=()=>load(key,{})||{};
 function current(k){
  const p=get()[k];
  return p&&typeof p.title==='string'&&typeof p.id==='string'&&Number.isInteger(p.start)&&Number.isFinite(p.base)?p:null;
 }
 const tools={gym:['guide','筋トレを組む','#log','記録する'],swim:['pool','ペースを計算','#swimtime','タイムを記録'],hyrox:['race','ラン分析','#hytime','計時する']};
 const refs={
  gym:['重量と回数、どちらを伸ばす？','下半身を鍛える8週間の比較では、重量を増やす方法と回数を増やす方法の両方で適応が見られました。上半身への適用は練習上の仮説です。','36199287','Plotkin ほか · 2022'],
  swim:['自分のタイムを基準にする','200mと400mから推定するクリティカルスピードには測定のばらつきがあります。泳法やプール長、スタートの条件を揃えて比較しましょう。','38380294','水泳のペース研究'],
  hyrox:['種目だけでなく走りも見る','模擬レースの生理応答やパフォーマンスを調べた研究です。得意・不得意は個人ごとに異なり、結果だけで練習効果は決まりません。','40230601','HYROXの模擬レース研究']
 };
 const ideas={
  gym:['同じ重量で、余裕がある日に1回増やせるか','セット間の休憩を揃える','下ろすリズムを一定にする'],
  swim:['最初の25mを抑え、後半の泳ぎを保つ','ターン後の姿勢を揃える','同じスタート方法で計る'],
  hyrox:['最初のランを抑えて後半と比べる','種目から走り出すまでの動きを揃える','ウォールボールの区切り方を決めておく']
 };
 function collect(k){
  const m=new Map(),d=today();
  function add(id,title,day,value,term){
   if(day>d||!(value>0)||!Number.isFinite(value))return;
   if(!m.has(id))m.set(id,{id,title,term,dates:new Map()});
   const a=m.get(id).dates,prev=a.get(day);
   a.set(day,prev==null?value:(k==='gym'?Math.max:Math.min)(prev,value));
  }
  if(k==='gym'){
   for(const l of logs())if(l.k==='g')for(const [n,ss] of l.x)for(const s of ss){
    if(unitOf(n)!=='回'||kindOf(s[2])==='u')continue;
    add(JSON.stringify([n,s[0]]),n+' ｜ '+(s[0]?s[0]+'kg':'重量指定なし'),l.d,s[1],n);
   }
  }else if(k==='swim'){
   for(const x of swAll())add(x.k,swName(x.e),x.d,x.t,SWST[x.e[0]]);
  }else{
   for(const x of hyLogs().filter(hyFull)){
    const id=x.k+x.dv,title=hyDvName(x.dv)+'・'+(x.k==='r'?'大会':'練習');
    add(id,title+' ／ 合計',x.d,x.t,'HYROX');
    for(const [kind,i,t] of x.s)if(kind==='s'&&HYS[i])add(id+'s'+i,title+' ／ '+HYS[i].n,x.d,t,HYS[i].n);
   }
  }
  return [...m.values()].map(x=>({...x,rows:[...x.dates].sort((a,b)=>b[0]-a[0])})).sort((a,b)=>b.rows[0][0]-a.rows[0][0]||b.rows.length-a.rows.length);
 }
 function science(k,term){
  const [label,msg,id,who]=refs[k];
  const cat=titles[k],needle=term?.includes('ベンチ')?'ベンチプレス':term;
  const hits=needle?PAPERS.filter(p=>!p.sub&&p.cat===cat&&(p.title.includes(needle)||p.sum?.includes(needle))).slice(0,2):[];
  return `<h3>研究から考える</h3><details class="rPaper"><summary>${label}</summary><p>${msg}</p><a target="_blank" rel="noopener noreferrer" href="https://pubmed.ncbi.nlm.nih.gov/${id}/">${who} ↗</a></details>`+
   hits.map(p=>`<details class="rPaper"><summary>${esc(p.title)}</summary><p>${esc(p.sum)}</p><small>${esc(p.design)}　${esc(p.ref)}</small>${p.doi&&/^10\./.test(p.doi)?` <a href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener noreferrer">原著 ↗</a>`:''}</details>`).join('');
 }
 const fmt=(k,v)=>k==='gym'?v+'回':swT(v);
 const delta=(k,v,b)=>{const n=Math.round((v-b)*100)/100;return n===0?'同じ':k==='gym'?(n>0?'+':'')+n+'回':Math.abs(n)+'秒'+(n<0?'短縮':'長くなった')};
 function graph(k,x){
  const rows=x.rows.slice(0,8).reverse(),vs=rows.map(y=>y[1]),lo=Math.min(...vs),hi=Math.max(...vs);
  const points=vs.map((v,i)=>[rows.length===1?147:12+i*270/(rows.length-1),hi===lo?44:12+64*(hi-v)/(hi-lo)]);
  const [date,value]=rows.at(-1),pre=rows.at(-2),old=x.rows.filter(y=>date-y[0]>=21&&date-y[0]<=35).sort((a,b)=>Math.abs(date-a[0]-28)-Math.abs(date-b[0]-28))[0];
  const flat=vs.length>=3&&vs.slice(-3).every(n=>n===value);
  return `<div class="rPlot"><small>${dstr(date)}　日別ベスト</small><div><b>${fmt(k,value)}</b>　${pre?'前回比 '+delta(k,value,pre[1]):'最初の記録'}</div>${pre?'<small>前回 '+dstr(pre[0])+'　'+fmt(k,pre[1])+'</small>':''}
    ${rows.length>1?`<details class="pTrend"><summary>グラフを開く</summary><svg viewBox="0 0 294 88" aria-hidden="true"><path d="M10 12H285M10 44H285M10 76H285" stroke="#ffffff33"/><polyline fill="none" stroke="#ffda56" stroke-width="3" points="${points.join(' ')}"/>${points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#fff"/>`).join('')}</svg>
     <small>${dstr(rows[0][0])} → ${dstr(date)}　${rows.length}日分・${k==='gym'?'上が多い':'下が速い'}</small></details>`:''}
   </div>${old?'<p>約4週前 '+dstr(old[0])+'　'+fmt(k,old[1])+' → '+delta(k,value,old[1])+'</p>':''}
    ${flat?'<p class="stCard">直近3回の記録日の値は同じです。疲労や測り方でも変わるので、停滞と決めつけず、条件を1つだけ変えてみましょう。</p>':''}
   <details class="rPaper"><summary>測定条件と履歴</summary><p>${k==='gym'?'同じ種目名・重量でウォームアップを除く最多回数。自重や補助の違いは判別できません。':k==='swim'?'同じ泳法・距離・プール長の最短タイム。手動計時や飛び込みの違いに注意。':'フル計時のみ。部門・大会と練習を分けた最短時間。会場の移動距離やチームメンバーは異なる場合があります。'} 横幅は記録日ごとに等間隔です。</p>${x.rows.slice(0,30).map(([d,v])=>dstr(d)+'　'+fmt(k,v)).join('<br>')}</details>`;
 }
 function trial(body){
  let k=desk29.current();
  const action=desk29.action;
  function paint(){
   const [a,b,c,d]=tools[k],arr=collect(k),saved=current(k),idx=arr.findIndex(x=>x.id===saved?.id);
   body.innerHTML='<h2>前回と比べる</h2>'+desk29.modes(k).replaceAll('data-sport29','data-trackmode')+
    (saved?`<div class="stCard"><b>試していること</b><p>${esc(saved.title)}<br>${esc(saved.cue)}</p><div id="trStatus"></div><button class="chip" id="trEnd">取り組みを終了</button></div>`:'')+
    (arr.length?'<label>比べる条件<select id="trSel">'+arr.map((x,i)=>'<option value="'+i+'">'+esc(x.title)+'</option>').join('')+'</select></label>':'<p>まず'+({gym:'重量と回数',swim:'泳法・距離別のタイム',hyrox:'フルの区間タイム'})[k]+'を記録しましょう。次から同じ条件の変化を表示します。</p>')+
    '<div id="trBody"></div><div class="stGrid">'+action(a,b,'btn main')+action(c,d,'btn')+'</div>'+(k==='gym'?action('review','種目ごとの比較','link'):'')+'<div id="trRef"></div>';
   body.querySelectorAll('[data-trackmode]').forEach(el=>el.onclick=()=>{k=el.dataset.trackmode;paint()});
   function update(v){const old=get();const a=typeof old==='object'&&!Array.isArray(old)?{...old}:{};if(v)a[k]=v;else delete a[k];if(!keep(key,a)){alert(NOSAVE);return}drawToday();paint()}
   if(saved){
    const all=arr[idx]?.rows||[],after=all.filter(x=>x[0]>saved.start&&x[0]<=saved.start+28);
    const end=today()>=saved.start+28;
    $('trStatus').innerHTML='基準 '+dstr(saved.baselineDate||saved.start)+'　'+fmt(k,saved.base)+'<br>'+ (after.length?'期間内の最新 '+dstr(after[0][0])+'　'+delta(k,after[0][1],saved.base):'開始翌日からの同条件の記録なし')+'<p>'+(end?'4週間が経ちました。次の課題を選べます。':dstr(saved.start+28)+'まであと'+(28-today()+saved.start)+'日')+'</p>';
    $('trEnd').onclick=()=>{if(confirm('この取り組みを終了しますか？ 練習記録は残ります。'))update(null)};
   }
   if(!arr.length){$('trRef').innerHTML=science(k);return}
   const sel=$('trSel');sel.selectedIndex=Math.max(0,idx>=0?idx:k==='gym'?arr.findIndex(x=>x.id===personal30.goal()?.id):0);
   sel.onchange=()=>{
    const x=arr[sel.selectedIndex], [date,base]=x.rows[0];
    $('trBody').innerHTML=graph(k,x)+'<div id="pNext"></div>'+(!saved||saved.id!==x.id?`<details class="rPaper"><summary>4週間の取り組みを設定する</summary><p>アプリ独自の提案です。参考記録は${dstr(date)}の値。練習効果の因果関係は判断できません。</p>
     <select aria-label="試すこと" id="trIdea">${ideas[k].map(s=>'<option>'+s+'</option>').join('')}</select>
     <input id="trCustom" maxlength="70" placeholder="または自分で入力" aria-label="自分で決める課題">
     <button class="btn main" id="trStart">この端末で追跡を始める</button></details>`:'');
    personal30.nextUI($('pNext'),k,x);
    $('trRef').innerHTML='<details class="rPaper"><summary>関連する研究と出典</summary>'+science(k,x.term)+'</details>'+personal30.sleepInsights(k,x);
    if($('trStart'))$('trStart').onclick=()=>{
     if(saved&&!confirm('この競技で取り組む内容を入れ替えますか？'))return;
     update({title:x.title,id:x.id,base,start:today(),baselineDate:date,cue:$('trCustom').value.trim()||$('trIdea').value});
    };
   };sel.onchange();
  }
  paint();
 }
 function week(body){
  const o=dayCoach.model(),bins=Array.from({length:4},(_,i)=>dayCoach.summary(o.xs,o.hs,o.d-27+i*7,o.d-21+i*7));
  const fields=[['n','練習日','日'],['sets','筋トレ','セット'],['dist','水泳','m'],['minutes','HYROX','分']];
  const action=desk29.action;
  const highlight=Object.keys(titles).map(k=>{
   const best=collect(k).filter(x=>x.rows.length>1&&x.rows[0][0]>=o.d-6).sort((a,b)=>b.rows[0][0]-a.rows[0][0])[0];
   if(!best)return '';
   const [[d,value],[prev,base]]=best.rows;
   return '<div class="stCard"><b>'+esc(best.title)+'</b><p>'+dstr(prev)+'　'+fmt(k,base)+' → '+dstr(d)+'　'+fmt(k,value)+'</p>前回比 '+delta(k,value,base)+'</div>';
  }).join('');
  body.innerHTML='<h2>直近7日のレポート</h2><p>'+dstr(o.d-6)+' 〜 '+dstr(o.d)+'　過去4週間を7日ずつ比較</p>'+
    fields.map(([k,t,u])=>{
      const ns=bins.map(b=>b[k]),peak=Math.max(1,...ns),dif=ns[3]-ns[2];
      return `<div class="rMetric"><div>${t}<br><strong>${ns[3].toLocaleString('ja-JP')}</strong> ${u}<br><small>前の7日比 ${dif>0?'+':''}${dif}${u}</small></div><div>${ns.map((v,i)=>`<span>${v}<i style="height:${2+42*v/peak}px"></i>${i===3?'今回':(3-i)+'週前'}</span>`).join('')}</div></div>`;
    }).join('')+
    '<p>左から古い順。未記録は集計上0です。競技間の負荷は単純比較できません。</p>'+(highlight?'<h3>同条件で比べた直近の記録</h3>'+highlight:'')+'<h3>次の練習へ</h3>'+
    Object.keys(titles).map(k=>{const p=current(k);return p?'<p>'+titles[k]+'　'+esc(p.cue)+'</p>':''}).join('')+
    '<div class="stGrid">'+action('trial','前回と比べる','btn main')+action('story','ストーリー画像','btn')+action('nutrition','食事と練習','btn')+action('effort','練習のきつさ','btn')+action('rest','睡眠と調子','btn')+action('load','部位別セット','btn')+action('level','今月の達成度','btn')+'</div><button type="button" class="btn" data-dc="report" id="trCalendar">月曜始まりの週報・画像保存</button>';
  $('trCalendar').onclick=()=>$('stDialog').close();
 }
 return {current,collect,trial,week};
})();
