// 相談は「聞く」でだけ確定する。質問例・閲覧は記録や残り回数を変更しない。
const consult40=(()=>{
 const topics=[
  ['はじめて','初級 初心者 運動 筋トレ フォーム ベンチプレス けつ おしり 胸',['ベンチで胸に効かない','ベンチでお尻が浮く','筋トレ前に増量は必要？','スクワットのフォーム','筋肉痛がないと効いてない？','最初にやる種目の順番は？']],
  ['筋トレ','トレーニング ジム ベンチ 筋肉',['伸び悩んでいる','ハイバーとローバーどっち？','週に何回やればいい？','筋トレの休憩は何分？','全身法と分割法はどっち？','胸トレ 45分','今日の筋トレを組み替えたい']],
  ['水泳','スイム 泳ぐ プール コーチ 競泳',['100mを速くしたい','水泳のペース','水泳の前半と後半のラップ','水泳のコース別に同時スタート','水泳の自作メニュー','プールで本数を数えたい','クロールで2時間、速くなる練習メニュー']],
  ['HYROX','ハイロックス ハイロクス ラン',['HYROXって何するの？','HYROXの失速','HYROXの目標タイムから逆算','HYROXの交代練習','HYROXの今日の練習']],
  ['食事・休養','ご飯 栄養 カロリー タンパク質 睡眠 やすみ 休み',['1日の食事を決めて','あと何を食べればいい？','プロテインは30分以内？','体重60kgでカフェインは何mg？','よく眠れない','睡眠と練習日を比べたい','食事の量を変えてコピーしたい']],
  ['大会・記録','ボディメイク 振り返り 記録 写真 手書きノート 動画 アプリ 使い方',['今日なにやる？','今週のふりかえり','ボディビルの大会日程','体組成の写真を読み取りたい','手書きノートの並べ替え','フォーム動画を重ねて比べたい','ストーリーの写り込みを隠したい','人気の研究は？']]
 ];
 const el=id=>document.getElementById(id);
 const names={examples:'質問例',build:'条件で組む',past:'履歴を探す'};
 const norm=t=>String(t).normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s、？?。]/g,'');
 const matches=(q,x)=>q.trim().split(/\s+/).every(w=>norm(x).includes(norm(w)));
 const button=(k,t,val='',extra='')=>`<button type="button" data-q40="${k}" data-v="${esc(String(val))}" ${extra}>${esc(t)}</button>`;
 let tab='examples',group=0,query='',box,prev=null,expanded=false,items=[],pending='',sport='gym',dest,source;
 let prefs={gym:{part:'chest',min:'45',place:'gym'},swim:{s:'fr',g:'fast',t:'90'}};
 function pairs(){
  const rows=[];
  for(const d of el('askLog').children){
   if(d.classList.contains('me'))rows.push({q:d.textContent,node:d});
   else if(rows.length&&!rows.at(-1).answer)rows.at(-1).answer=d;
  }
  return rows;
 }
 function refresh(){
  const rows=pairs(),log=el('askLog'),before=el('q40Older');
  if(!before)return;
  const count=Math.max(0,rows.length-2);
  before.hidden=!count;
  before.textContent=expanded?'最新2件に戻る':'前の相談を表示（'+count+'件）';
  before.setAttribute('aria-expanded',String(expanded));
  const showFrom=rows[count]?.node;
  let hide=!!count&&!expanded;
  for(const d of log.children){
   if(d===showFrom)hide=false;
   d.hidden=hide;
  }
  sync48(rows);
 }
 function results(){
  const past=tab==='past',records=past?pairs().reverse():[];
  items=[];
  const target=el('q40List');
  const cards=[];
  if(past){
   records.forEach(({q,node,answer},i)=>{
    const snippet=answer&&!answer.querySelector('.dots')?answer.textContent.trim():'';
    if(!matches(query,q+' '+snippet))return;
    const ix=items.push({q,node})-1;
    const count=read54.count(answer);
    cards.push(`<article><section class="rd54row"><small>${i===0?'直近の相談':(i+1)+'件目'}　</small>${count?button('readRow','研究 '+count+'本 ›',ix):''}</section><b>${esc(q)}</b><p>${esc(snippet.slice(0,92))}${snippet.length>92?'…':''}</p><div>${button('jump','会話を見る',ix)}${button('use','質問を編集',ix)}</div></article>`);
   });
  }else topics.forEach(([label,kw,rows],j)=>{
   if(!query.trim()&&group!==j)return;
   const list=rows.filter(q=>matches(query,q+' '+label+' '+kw));
   if(!list.length)return;
   if(query.trim())cards.push(`<h3>${label}</h3>`);
   list.forEach(q=>cards.push(button('use',q,items.push({q})-1)));
  });
  const blank=past&&!records.length?'まだ相談はありません。質問例から始められます。':'見つかりません。言葉を短くしてみてください。';
  target.innerHTML=cards.join('')||`<p>${blank}</p>`;
  el('q40N').textContent=items.length+'件';
  el('q40Reset').hidden=!query;
  const cats=el('q40Cats');if(cats)cats.hidden=!!query.trim();
 }
 // 条件の試算は相談の送信・回答履歴から分離する。確定時だけ既存の設定と画面を使う。
 const sports51=['gym','swim','hyrox'], labels51={gym:'筋トレ',swim:'水泳',hyrox:'HYROX'};
 let cap51=null,clock51=null,dirty51=false,danger51=false,source51=null;
 const form51=s=>s==='gym'?MQ:s==='swim'?SWQ:HYQ;
 const times51=s=>form51(s)[1][2].map(([v])=>+v);
 const timeKey51=s=>s==='gym'?'min':'t';
 const current51=()=>+prefs[sport][timeKey51(sport)];
 const pretty51=s=>Math.floor(s/60)+'分'+(s%60?s%60+'秒':'');
 const two51=x=>String(x).padStart(2,'0');
 const clockText51=v=>(v>=1440?'翌日 ':'')+two51(Math.floor(v/60)%24)+':'+two51(v%60);
 const now51=()=>{const t=new Date();return t.getHours()*60+t.getMinutes()};
 const human51=(s,key,v)=>form51(s).find(row=>row[0]===key)?.[2].find(pair=>pair[0]===v)?.[1]||'';
 const safe51=q=>!SOS.test(q)&&!NOPE.test(q)&&!/痛|イタい|いたい|ケガ|けが|怪我|術後|手術|妊|出血|失神|めまい|薬|病|息切|しびれ|痺れ|苦し|吐き|違和感|体調|疲れ|疲労|不安|つらい|動悸|発熱|血圧|脱水|水抜|絶食|治療|減量|持病|障害/.test(q);
 function sourceText51(){
  const field=el('askIn').value.trim(),row=pairs().at(-1);
  return {q:field||row?.q||'',typing:!!field,wait:!field&&row?.answer?.querySelector('.dots')};
 }
 function blocked51(){
  const {q}=sourceText51(),n=q.normalize('NFKC').replace(/\s+/g,'');
  return !safe51(n)||typeof mochiNormalize==='function'&&!safe51(mochiNormalize(n));
 }
 function import51(){
  const {q:raw,typing,wait}=sourceText51();
  if(!raw||wait||raw.length>160||blocked51())return null;
  const q=raw.normalize('NFKC').replace(/\s/g,'');
  if(!/トレ|メニュー|練習|鍛え|泳ぎたい/.test(q)||/休憩|食事|ラップ|計時|予約|分割|レスト|インターバル|計算|組み直|記録|目標タイム|分後|\d分\d+秒|から\d|〜|~|[-.]\d+分|\d{4,}分|[-]\d+時間|\d+時\d+分|\d分の[一二三四五六七八九十]|しない|避け|以外|なしで|除い|ません/.test(q))return null;
  if((q.match(/\d+分/g)||[]).length>1||(q.match(/[\d一二]時間/g)||[]).length>1)return null;
  const pool=/泳|スイム|クロール|バタフライ|プール/.test(q),hy=/hyrox|ハイロックス/i.test(q);
  if((pool&&hy)||((pool||hy)&&/筋トレ/.test(q)))return null;
  const s=hy?'hyrox':pool?'swim':'gym',mins=minutesOf(q);
  if(!Number.isInteger(mins)||mins<1||mins>360||/個人メドレー|\d+分[半弱]|時間半\d/.test(q))return null;
  const f={};
  if(s==='gym'){
   const parts=[...new Set(q.split(/[+・&と、]/).map(partIn).filter(Boolean))];
   if(parts.length===0||parts.length>2||parts.length>1&&(parts.includes('full')||mins<60))return null;
   f.part=parts[0];f.sub=parts[1]||'no';
   if(placeIn(q))f.place=placeIn(q);
   if(/初心者|はじめて|初めて/.test(q))f.level='new';
   if(/筋力|重さ/.test(q))f.goal='power';
  }else if(s==='swim'){
   const stroke=SWQ[2][2].find(([,n])=>q.includes(n));
   if(stroke)f.s=stroke[0];else if(/自由形/.test(q))f.s='fr';
   const g=/大会前/.test(q)?'taper':/フォーム/.test(q)?'form':/速く/.test(q)?'fast':/長く|持久/.test(q)?'long':/のんびり|楽に/.test(q)?'easy':null;
   if(g)f.g=g;
   const c=q.match(/(25|50)(?:m|メートル)(?:の)?プール/i);if(c)f.c=c[1];
  }else{
   const g=/ラン[+と・]種目/.test(q)?'mix':/ラン/.test(q)?'run':/軽く/.test(q)?'easy':/種目の力/.test(q)?'st':/大会の練習/.test(q)?'sim':/おまかせ/.test(q)?'auto':null;
   if(g)f.g=g;
   if(/家|公園/.test(q))f.w='home';else if(/専用|道具あり/.test(q))f.w='full';else if(/ジム/.test(q))f.w='gym';
  }
  return {s,f,mins,typing};
 }
 function shortcut51(){
  const pin=el('q51Shortcut');if(!pin)return;
  const d=import51();
  pin.hidden=!d;
  if(d)pin.textContent=(d.typing?'入力中':'直近')+'の条件で組む　'+labels51[d.s]+' '+d.mins+'分 ›';
 }
 function init51(){
  if(!prefs.hyrox){
   prefs.gym={...MNEED,sub:'no'};
   prefs.swim={...prefs.swim,l:swGet().l,c:swGet().c};
   const h=hyGet();prefs.hyrox={g:h.g,t:h.t,w:h.w,l:h.l};
  }
  danger51=blocked51();
  source51=import51();
 }
 function settings51(s,m){
  if(s==='gym')return readMenu(menuKey(m));
  const base=s==='swim'?swGet():hyGet();
  if(s==='swim'&&(m.s!==base.s||m.l!==base.l||m.c!==base.c))base.p=0;
  for(const [k,,opts] of form51(s)){
   if(!opts.some(([v])=>v===m[k]))return null;
   base[k]=m[k];
  }
  return base;
 }
 function estimate51(m){
  if(!mpUnlocked())return null;
  const cfg=settings51(sport,m);if(!cfg)return null;
  if(sport==='gym'){
   const M=makeMenu(cfg);
   return {sec:300+M.items.reduce((sum,x)=>sum+x.s*(45+x.rest*60),0),stat:M.items.length+'種目・'+M.sets+'セット',
    rows:M.items.map(x=>[x.n,x.r+' × '+x.s+'組']),detail:'アップ5分、動作は各セット45秒。各セットの後に既存メニューの休憩を含みます。'};
  }
  if(sport==='swim'){
   const M=swMake(cfg);
   return {sec:Math.round(M.B.reduce((sum,b)=>sum+b.sec,0)+Math.max(0,M.B.length-1)*60),stat:yen(M.dist)+'m・'+M.B.length+'区分',
    rows:M.B.map(b=>[b.h,swLine(b)]),detail:'100mの目安 '+swClk(M.P)+'、区分間は1分で計算します。'};
  }
  const M=hyMake(cfg);
  return {sec:Math.round(M.B.reduce((sum,b)=>sum+b.sec,0)),stat:HYGN[M.g]+'・'+M.B.length+'区分',
   rows:M.B.map(b=>[b.h,pretty51(Math.round(b.sec))]),detail:'練習画面と同じ時間の見積もりです。実際の所要時間は走るペースなどで変わります。'};
 }
 function fit51(cap){
  const m=prefs[sport],tk=timeKey51(sport),pair=sport==='gym'&&!!subOf(m);
  return times51(sport).filter(t=>t<=cap&&(!pair||t>=60)).map(t=>{
   const d=estimate51({...m,[tk]:String(t)});
   return {t,d};
  }).filter(x=>!x.d||x.d.sec<=cap*60);
 }
 function clockHtml51(){
  if(!clock51){
   const t=now51(),end=t+current51()+10;
   clock51={from:clockText51(t),to:clockText51(end).slice(-5),extra:'10',roll:end>=1440};
  }
  const m=clock51;
  return `<details id="q51Window" ${dirty51?'open':''}><summary>退館時刻から逆算する</summary>
   <div class="q51two"><label>開始<input id="q51From" type="time" value="${esc(m.from)}"></label><label>終了・退館<input id="q51To" type="time" value="${esc(m.to)}"></label></div>
   <div class="q51two">${button('now51','今から')}<label class="q51check"><input id="q51Roll" type="checkbox" ${m.roll?'checked':''}>翌日終了</label></div>
   <label class="q51buffer">着替え・移動などの合計（分）<input type="text" inputmode="numeric" id="q51Extra" maxlength="3" value="${esc(m.extra)}"></label>
   <div id="q51Calc" role="status"></div><div id="q51Skip" hidden>${button('discard51','変更を取り消す')}</div>
  </details>`;
 }
 function calculate51(){
  const tm=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v)?+v.slice(0,2)*60 + +v.slice(3):NaN;
  const c=clock51,from=tm(c.from),to=tm(c.to)+(c.roll?1440:0),extra=c.extra.normalize('NFKC').trim(),len=to-from;
  if(!Number.isInteger(len))return {error:'開始と終了の時刻を指定してください。'};
  if(len<=0||len>=1440)return {error:'終了時刻を確認してください。日をまたぐ場合だけ「翌日終了」を選びます。'};
  if(!/^\d{1,3}$/.test(extra)||+extra>=len)return {error:'着替えなどは0〜'+(len-1)+'分で入力してください。'};
  return {from,to,total:len,extra:+extra,mins:len-(+extra)};
 }
 function clockUpdate51(){
  const node=el('q51Calc');if(!node)return;
  clock51={from:el('q51From').value,to:el('q51To').value,roll:el('q51Roll').checked,extra:el('q51Extra').value};
  const skip=el('q51Skip');skip.hidden=!dirty51;
  const card=el('q51Card');if(card)card.hidden=dirty51;
  const question=el('q40Pane').querySelector('.q51compose');if(question)question.hidden=dirty51;
  const r=calculate51();
  if(r.error){node.textContent=r.error;return}
  const choices=fit51(r.mins);
  node.innerHTML='<b>使える時間 '+r.mins+'分</b><small>滞在 '+r.total+'分 − 準備・移動 '+r.extra+'分</small>'+
  (choices.length?button('fit51',choices.at(-1).t+'分枠を反映','','class="q51tone"'):'<p>この条件に収まる枠がありません。'+(sport==='gym'&&subOf(prefs.gym)?'2部位の枠は60分からです。':'')+'</p>');
 }
 function switch51(newCap){
  cap51=newCap;dirty51=false;
  const fit=fit51(newCap.mins).at(-1);
  if(fit)prefs[sport][timeKey51(sport)]=String(fit.t);
  render();
 }
 function use51(){
  const d=import51();
  if(!d)return;
  sport=d.s;
  const m=prefs[sport];
  Object.assign(m,d.f);
  m[timeKey51(sport)]=String(times51(sport).filter(t=>t<=d.mins).at(-1)||times51(sport)[0]);
  switch51({mins:d.mins,source:d.typing?'入力中':'直近の相談'});
 }
 function build(){
  if(danger51)return '<div id="q51Guard"><b>今の相談内容を先に確認してください。</b><p>この内容から練習メニューの条件は作成しません。別の相談の場合は、入力欄に目的と時間を書いてください。</p>'+button('close','相談に戻る')+'</div>';
  const m=prefs[sport],gym=sport==='gym',sw=sport==='swim',qs=form51(sport);
  const field=([k,title,opts])=>`<label>${esc(title)}<select data-select40="${k}">${opts.map(([v,n])=>`<option value="${v}" ${m[k]===v?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
  const main=gym?qs.slice(0,3):sw?[qs[2],qs[1],qs[0],qs[4]]:[qs[0],qs[1],qs[2]];
  if(gym&&+m.min>=60&&m.part!=='full'){
   const extra=[['no','指定しない'],...MQ[0][2].filter(([k])=>k!==m.part&&k!=='full')];
   if(!extra.some(([v])=>v===m.sub))m.sub='no';
   main.push(['sub','もう1部位',extra]);
  }
  const extra=gym?qs.slice(3):[qs[3]];
  const restored=source51&&!cap51&&!dirty51?button('import51',(source51.typing?'入力中':'直近')+'の条件を使う　'+labels51[source51.s]+' '+source51.mins+'分','','class="q51import"'):'';
  return `<section id="q51Menu">
   <div class="qModes">${sports51.map(s=>button('sport',labels51[s],s,'aria-pressed="'+(sport===s)+'"')).join('')}</div>
   ${restored}
   <div class="q51two q51main">${main.map(field).join('')}</div>
   <details id="q51More"><summary id="q51Cond">詳しい条件</summary><div class="q51two">${extra.map(field).join('')}</div>
    ${button('restore51','メニュー画面の設定を使う')}</details>
   ${clockHtml51()}
   <div id="q51Card"></div>
   <section class="q51compose"><small>相談する場合の質問文</small><b id="q40Preview"></b>${button('compose','入力欄に入れる')}</section>
   <small>質問文には基本条件を入れます。「聞く」までは相談回数を使いません。${gym?'2部位を選べるのは60分以上です。':''}</small>
   <p id="q51Error" role="status"></p>
  </section>`;
 }
 function preview(){
  if(tab!=='build'||!el('q51Menu'))return;
  const m=prefs[sport],gym=sport==='gym',sw=sport==='swim',g={fast:'速くなる',long:'長く泳ぐ',form:'フォーム',easy:'のんびり',taper:'大会前'};
  const full=mpUnlocked(),n=current51(),est=estimate51(m),seconds=est?est.sec:n*60;
  el('q40Preview').textContent=gym?((m.place==='gym'?'ジム':'家')+'で'+PARTS[m.part].n+(subOf(m)?'＋'+PARTS[m.sub].n:'')+'トレ '+m.min+'分'):
   sw?(SWST[m.s]+' '+m.t+'分 '+g[m.g]+(['long','fast'].includes(m.g)?'練習メニュー':'の練習メニュー')):
   ('HYROX '+m.t+'分 '+human51(sport,'g',m.g)+(m.g==='sim'?'メニュー':'の練習メニュー'));
  el('q51Cond').textContent=(gym?[human51(sport,'level',m.level),human51(sport,'goal',m.goal)]:[human51(sport,'l',m.l)]).join('・')+'　変更';
  const cap=cap51,too=cap&&(n>cap.mins||seconds>cap.mins*60);
  const room=cap?cap.mins*60-seconds:0;
  const status=cap?`<div id="q51Allowance" ${too?'class="late"':''}><b>${cap.source?cap.source+' '+cap.mins+'分':'練習に使える '+cap.mins+'分'}</b>
    <span>${too?'時間内に収まらない枠です':(full?'見込みの余り ':'枠の余り ')+pretty51(room)}</span>
    ${cap.to!==undefined?'<small>'+clockText51(cap.from)+' 開始　'+clockText51(cap.to)+' 退館<br>準備など '+cap.extra+'分込み・終了目安 '+clockText51(cap.from+Math.ceil(seconds/60)+cap.extra)+'</small>':''}
    ${cap.source?'<small>文から拾えた条件だけを反映。部位や泳ぎなどを確認してください。</small>':''}
    ${button('reset51','時間の上限を外す')}</div>`:'';
  const list=fit51(cap?.mins??Infinity);
  const alternatives=cap||full?list.map(({t,d})=>button('size51',t+'分枠'+(d?'　'+d.stat+' ／ '+pretty51(d.sec):''),t,'aria-pressed="'+(n===t)+'"')).join(''):'';
  const choice=alternatives?`<details id="q51Picks" ${too?'open':''}><summary>${cap?'収まる時間枠':'ほかの時間枠'}を比べる（${list.length}）</summary>${alternatives}</details>`:
    cap?'<p>条件に合う枠がありません。時間や部位を確認してください。</p>':'';
  const summary=est?`<div class="q51summary"><small>${n}分枠の見込み</small><strong>${pretty51(est.sec)}</strong><b>${esc(est.stat)}</b></div>
   <details><summary>練習の内訳を見る</summary>
    ${est.rows.map(([title,body])=>'<div class="q51row"><b>'+esc(title)+'</b><span>'+esc(body)+'</span></div>').join('')}
    <small>${esc(est.detail)}</small></details>`:'';
  const action=full?`${button('launch51',labels51[sport]+'のメニューを開く','','class="q51tone"'+(too||!est?' disabled':''))}
    <small>開くとこの条件をメニュー設定に反映します。相談の送信や記録の開始はしません。</small>`:
    '<p>時間の計算は無料です。自動メニューは<a data-q40="close" href="#more">会員向け</a>です。</p>';
  el('q51Card').innerHTML=status+summary+choice+action;
  el('q40Pane').querySelector('[data-q40="compose"]').disabled=!!too;
  el('q51Error').textContent='';
  clockUpdate51();
 }
 function restore51(){
  const v=sport==='gym'?readMenu(menuKey({...MNEED,...load('muscle-paper-menu',{})}))||MNEED:sport==='swim'?swGet():hyGet();
  for(const [k] of form51(sport))prefs[sport][k]=v[k];
  if(sport==='gym')prefs.gym.sub=subOf(v)||'no';
  render();
 }
 function launch51(){
  if(dirty51)return;
  if(!box?.open||!el('q51Menu')||!el('q51Card')||!mpUnlocked()||blocked51()){box?.close();return}
  const m=prefs[sport],cfg=settings51(sport,m),est=estimate51(m);
  if(!cfg||!est||(cap51&&(current51()>cap51.mins||est.sec>cap51.mins*60))){preview();return}
  const fail=msg=>{const o=el('q51Error');o.textContent=msg;o.scrollIntoView({block:'nearest'})};
  let hash;
  if(sport==='gym'){
   hash='menu-'+menuKey(cfg);
  }else if(sport==='swim'){
   if(typeof SWL!=='undefined'&&(SWL.run||SWL.end))return fail('水泳の計時か結果の確認を先に終えてください。');
   if(!swKeep(cfg))return fail('設定を保存できませんでした。もう一度確認してください。');
   hash='swim';
  }else{
   if(hyRun()||HYT.end||HYT.add)return fail('HYROXの計時か記録の確認を先に終えてください。');
   if(!hyKeep(cfg))return fail('設定を保存できませんでした。もう一度確認してください。');
   hyAlt=0;hash='hytrain';
  }
  box.close();location.hash=hash;
 }
 function change51(k,value){
  const m=prefs[sport];
  m[k]=value;
  if(sport==='gym'&&['min','part'].includes(k)){
   if(+m.min<60||m.part==='full'||m.sub===m.part)m.sub='no';
   render();box.querySelector('[data-select40="'+k+'"]').focus({preventScroll:true});
  }else preview();
 }
 function render(fromNode){
  if(tab==='read54'){
   el('q40Title').textContent='相談の研究';
   read54.mount(el('q40Pane'),pairs(),row=>{
    box.close();expanded=true;refresh();
    row.node.scrollIntoView({block:'start'});row.node.tabIndex=-1;row.node.focus({preventScroll:true});
   },q=>fill(q),fromNode);
   return;
  }
  const past=tab==='past',compose=tab==='build';
  box.querySelector('h2').textContent=names[tab];
  const tip=past?'この画面の質問と回答から探せます。次回はこのブラウザの直近40発言まで復元します。':'押すと入力欄に入ります。「聞く」まで相談回数は減りません。';
  el('q40Pane').innerHTML=compose?build():`<p class="note">${tip}</p>
    ${past?'<button id="rd54Open" type="button" data-q40="open" data-v="read54"><b>相談の研究</b><small>回答から読む・比較 ›</small></button>':''}
    <div class="qFilter"><input id="q40Filter" type="search" maxlength="80" aria-label="${past?'相談履歴':'質問例'}を検索" placeholder="${past?'質問・回答を検索':'すべての例を検索'}" value="${esc(query)}">${button('reset','解除','','id="q40Reset"')}<small id="q40N" role="status"></small></div>
    ${past?'':`<div id="q40Cats">${topics.map(([label],i)=>button('category',label,i,'aria-pressed="'+(group===i)+'"')).join('')}</div>`}
    <div id="q40List"></div>`;
  if(compose)preview();else results();
  el('q40Pane').scrollTop=0;
 }
 function open(k,fromNode){
  if(!box){
   box=document.createElement('dialog');box.id='q40Dialog';box.setAttribute('aria-labelledby','q40Title');
   box.innerHTML=`<header><h2 id="q40Title"></h2>${button('close','閉じる','','autofocus')}</header><div id="q40Pane"></div>`;
   document.body.append(box);
   box.addEventListener('close',()=>{if(!box.open&&tab==='read54')el('q40Pane').replaceChildren()});
   box.addEventListener('input',e=>{if(e.target.id==='q40Filter'){query=e.target.value;results()}});
   box.addEventListener('change',e=>{const k=e.target.dataset.select40;if(k)change51(k,e.target.value)});
   box.addEventListener('input',e=>{if(e.target.closest('#q51Window')){dirty51=true;clockUpdate51()}});
  }
  tab=k;query='';pending='';
  if(k==='build'){init51();if(cap51?.source)cap51=null}
  if(k==='clear'){
   el('q40Title').textContent='最初から話す';
   el('q40Pane').innerHTML='<p>このブラウザの相談履歴を消します。入力中の質問と、保存した練習・食事などの記録は残ります。</p>'+button('clearYes','履歴を消して始める')+button('close','残す');
  }else render(fromNode);
  if(!box.open)box.showModal();
 }
 function fill(q,approved=false){
  const field=el('askIn');
  if(!q)return;
  if(!approved&&field.value.trim()&&field.value!==q){
   if(!box?.open)open('examples');
   pending=q;
   el('q40Title').textContent='入力中の質問があります';
   el('q40Pane').innerHTML=`<p>次の質問に入れ替えますか？</p><article><b>${esc(q)}</b></article>${button('replace','入れ替える')}${button('close','元の文を残す')}`;
   return;
  }
  if(box?.open)box.close();
  prev=field.value&&field.value!==q?field.value:null;
  field.value=q;status();field.focus();field.setSelectionRange(q.length,q.length);
 }
 function status(){
  shortcut51();
  if(typeof quick44!=='undefined')quick44.ask();
  const v=el('askIn').value,notice=el('q40Status');
  if(!notice)return;
  notice.innerHTML=(prev!==null?button('undo','入れ替えを戻す'):'')+(v.length>200?'200文字までに短くしてください。':v.length>=150?v.length+' / 200':'');
  notice.hidden=!notice.textContent;
 }
 // 新しい操作は履歴の外に置く。askLog の中身だけが保存と復元の対象。
 const icons48={
  examples:'M4 4h16v12H9l-5 4z M8 8h8M8 12h5',
  build:'M3 6h5m4 0h9M3 17h10m4 0h4M12 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  past:'M3 11a9 9 0 1 1 2 7M3 6v5h5M12 7v5l3 2'
 };
 const icon48=k=>'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons48[k]+'"/></svg>';
 function arrange48(){
  const view=el('v-ask'),body=view.querySelector(':scope > .in'),bar=body.querySelector('.askbar'),log=el('askLog');
  view.classList.add('clean48');
  const title=view.querySelector('.askhead'),intro=view.querySelector('.top p:not(.m3say)');
  if(intro){
   const text=document.createElement('div');text.className='q48Title';
   text.append(title.querySelector('h1'),intro);title.append(text);
   intro.textContent=PAPERS.length+'本の研究と記録を使うルール式の相談';
  }
  body.prepend(bar);
  bar.after(el('askSugs'));
  el('askSugs').insertAdjacentHTML('afterend',button('shortcut51','','','id="q51Shortcut" hidden'));
  el('askIn').placeholder='例　胸トレを45分で組みたい';
  const quota=el('mpQuota');bar.append(quota);
  const field=el('askIn');
  const clear=view.querySelector('[data-mc="clear"]');
  if(clear){clear.removeAttribute('data-mc');clear.dataset.q40='clear';clear.textContent='履歴を消して最初から話す'}
  const jump=view.querySelector('.jump');
  const other=document.createElement('details');
  other.id='q48More';
  other.innerHTML='<summary>LINE・練習計画・その他</summary>';
  jump.insertAdjacentHTML('afterbegin','<button type="button" class="btn" data-tools="line">公式LINEの下書き</button>');
  jump.insertAdjacentHTML('beforeend','<button type="button" class="btn" data-tools="guide">相談してメニューを組む</button><button type="button" class="btn" data-tools="level">もちマッチョの成長</button>');
  if(clear)jump.append(clear);
  other.append(jump);body.append(other);
  const trail=document.createElement('div');
  trail.id='q48Trail';
  trail.innerHTML='<h2>最近の相談</h2>'+button('latest','最新へ');
  el('q40Older').before(trail);
  log.insertAdjacentHTML('beforebegin','<div id="q48Prompt"><h2>こんなことも聞けます</h2><small>選んで編集できます</small></div>');
  log.insertAdjacentHTML('afterend',button('input48','入力欄に戻る','','id="q48Continue" hidden'));
  const cont=el('q48Continue');
  const showReturn=flag=>{cont.classList.toggle('away48',flag)};
  if('IntersectionObserver' in window){
   new IntersectionObserver(([e])=>showReturn(!e.isIntersecting&&e.boundingClientRect.bottom<=0),{rootMargin:'0px'}).observe(field);
  }else showReturn(true);
 }
 function sync48(rows){
  const list=el('askLog'),head=list.firstElementChild,has=!!rows.length;
  el('v-ask').classList.toggle('q48Has',has);
  el('q48Trail').hidden=el('q48Continue').hidden=!has;
  el('q48Trail').querySelector('button').textContent=rows.length===1?'質問を編集':'最新へ';
  const hello=head&&!head.classList.contains('me')&&head.textContent.includes('こんにちは、もちマッチョ');
  el('q48Prompt').hidden=has||!hello||!head.querySelector('[data-ask]');
  if(hello){
   head.classList.add('q48Hello');
   head.hidden=has;
   // 一部の旧履歴にはあいさつだけが残っている。
   if(!has&&!head.querySelector('[data-ask]'))head.classList.remove('q48Hello');
  }
  const past=el('askSugs').querySelector('[data-v="past"] span');
  if(past)past.textContent=has?'履歴 '+rows.length:'履歴';
 }
 function mount(){
  const bar=el('askSugs');
  bar.innerHTML=['examples','build','past'].map(k=>'<button type="button" data-q40="open" data-v="'+k+'">'+icon48(k)+'<span>'+(k==='past'?'履歴':names[k])+'</span></button>').join('');
  bar.insertAdjacentHTML('beforeend','<button type="button" id="q61Open" aria-haspopup="dialog"><svg aria-hidden="true" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg><span>目標相談</span></button>');
  el('q61Open').onclick=()=>chase61.open();
  if(!el('q40Older')){
   el('askLog').insertAdjacentHTML('beforebegin',button('older','','','id="q40Older" hidden'));
   el('askForm').insertAdjacentHTML('afterend','<div id="q40Status" role="status" hidden></div>');
   el('askIn').addEventListener('input',()=>{prev=null;status()});
   arrange48();
  }
  expanded=false;refresh();status();
 }
 function submitted(){
  prev=null;status();expanded=false;refresh();
 }
 document.addEventListener('click',e=>{
  const suggestion=e.target.closest('#askLog [data-ask]');
  if(suggestion){e.preventDefault();e.stopImmediatePropagation();fill(suggestion.dataset.ask);return}
  const b=e.target.closest('[data-q40]');if(!b)return;
  const k=b.dataset.q40,v=b.dataset.v;
  switch(k){
   case 'open':open(v);break;
   case 'input48':{
    const field=el('askIn');field.focus({preventScroll:true});
    el('askForm').scrollIntoView({block:'center'});break;
   }
   case 'latest':{
    const rows=pairs(),last=rows.at(-1)?.node;
    if(rows.length===1){fill(rows[0].q);break}
    if(last){last.scrollIntoView({block:'start'});last.tabIndex=-1;last.focus({preventScroll:true})}
    break;
   }
   case 'clear':open('clear');break;
   case 'clearYes':
    if(el('askLog').querySelector('.dots')){el('q40Pane').textContent='回答が終わってからもう一度お試しください。';break}
    if(!keep(MC_CHAT_KEY,[])){el('q40Pane').textContent='履歴を消せませんでした。保存設定を確認してください。';break}
    box.close();el('q48More').open=false;mochiClearChat();break;
   case 'older':expanded=!expanded;refresh();break;
   case 'close':box.close();break;
   case 'category':group=+v;render();el('q40Cats').children[group].focus({preventScroll:true});break;
   case 'sport':if(sports51.includes(v)){
     sport=v;if(cap51?.source)cap51=null;
     render();box.querySelector('.qModes [aria-pressed=true]')?.focus({preventScroll:true});
    }break;
   case 'shortcut51':open('build');if(!danger51)use51();break;
   case 'import51':use51();break;
   case 'now51':el('q51From').value=clockText51(now51());dirty51=true;clockUpdate51();break;
   case 'discard51':clock51=cap51?.to!==undefined?{from:clockText51(cap51.from),to:clockText51(cap51.to).slice(-5),roll:cap51.to>=1440,extra:String(cap51.extra)}:null;dirty51=false;render();break;
   case 'fit51':{
    const cap=calculate51();if(!cap.error&&fit51(cap.mins).length)switch51(cap);break;
   }
   case 'reset51':cap51=null;dirty51=false;render();break;
   case 'size51':if(fit51(cap51?.mins??Infinity).some(x=>x.t===+v))change51(timeKey51(sport),v);break;
   case 'restore51':restore51();break;
   case 'launch51':launch51();break;
   case 'compose':fill(el('q40Preview').textContent);break;
   case 'reset':query='';el('q40Filter').value='';results();el('q40Filter').focus();break;
   case 'use':fill(items[+v]?.q);break;
   case 'replace':fill(pending,true);break;
   case 'undo':{const q=prev;prev=null;el('askIn').value=q||'';status();el('askIn').focus();break}
   case 'readRow':open('read54',items[+v]?.node);break;
   case 'jump':{
    const row=items[+v];box.close();
    expanded=true;refresh();row.node.scrollIntoView({block:'start'});row.node.tabIndex=-1;row.node.focus({preventScroll:true});break;
   }
  }
 },true);
 function links(node){
  shortcut51();
  const p=[];
  for(const b of node.querySelectorAll('[data-open]')){
   const item=BY_ID.get(b.dataset.open);
   if(!item?.sum||item.sub||p.some(a=>a.id===item.id||item.doi&&a.doi===item.doi))continue;
   p.push(item);if(p.length===2)break;
  }
  if(!p.length||node.querySelector('[data-seed38]'))return;
  const seed=p.length===1?p[0].id:'pair40:'+p.map(a=>a.id).join(',');
  node.insertAdjacentHTML('beforeend',`<button type="button" class="btn q40Papers" data-tools="learn38" data-seed38="${esc(seed)}">${p.length===1?'この研究で実践メモを作る':'回答の研究を2本見比べる'}</button>`);
 }
 // 時間と競技を指定した依頼だけを先に処理。手動作成や症状などは従来の案内へ。
 function timed(raw){
  const goal61=chase61.reply(raw);if(goal61)return goal61;
  const q=String(raw).normalize('NFKC').replace(/\s+/g,'');
  if(/痛|つらい|辛い|苦し|きつい|しびれ|痺れ|けが|怪我|手術|めまい|病|薬|妊|水抜|脱水|治療|障害|動悸|吐き気|自作|自分で|キック|プル|本数|チェック表|コーチ|部活|競技会|疲|不安|研究|論文|食事|栄養|減量|消費|カロリー|サプリ|hyrox|ハイロックス|睡眠|休憩|インターバル|レスト|タイマー|ラップ|ペース|セット間|計時|計算|フォーム解析|記録|振り返|心拍|血圧|\d+[mメ]|kg|キロ/i.test(q))return '';
  if(!/(?:\d+(?:[.]\d+)?|一|二)時間|\d+分/.test(q))return '';
  const minutes=minutesOf(q);
  const pool=/クロール|自由形|平泳ぎ|背泳ぎ|バタフライ|スイム|水泳/.test(q)&&/練習|メニュー|泳ぎたい/.test(q)&&!/陸トレ|筋トレ|個人メドレー/.test(q);
  const lift=!/泳|スイム|クロール|バタフライ/.test(q)&&partIn(q)&&/トレ|メニュー/.test(q);
  if(!pool&&!lift)return '';
  if(!Number.isFinite(minutes)||minutes<=0||/\d{4,}分|[.-]\d+分|-\d+時間/.test(q))return '<p>練習時間を「45分」や「1時間半」のように指定してください。</p>';
  if(!pool){
   const parts=q.split(/[+・&と]/);
   const pair=parts.length===2&&parts.map(partIn);
   if(pair&&pair.every(Boolean)&&pair[0]!==pair[1]&&!pair.includes('full')){
    if(minutes<60)return '<p>2部位で組めるのは60分以上の枠です。「条件で組む」で1部位か全身を選ぶこともできます。</p>';
    return menuAnswer(q,pair);
   }
   return menuAnswer(q);
  }
  const m=swGet(),t=toMin(minutes,SWQ[1][2]);
  const s=Object.keys(SWST).find(k=>k!=='im'&&q.includes(SWST[k]))||(/自由形/.test(q)?'fr':m.s);
  const g=/大会前/.test(q)?'taper':/速く|スプリント/.test(q)?'fast':/持久|長く/.test(q)?'long':/フォーム/.test(q)?'form':/楽に|のんびり/.test(q)?'easy':m.g;
  return `<p><b>${SWST[s]}・${t}分・${SWQ[0][2].find(x=>x[0]===g)[1]}</b></p><p>${+t!==minutes?'指定の'+minutes+'分に近い'+t+'分枠です。':''}この条件をメニューに反映します。泳力やプールの長さはメニューで確認してください。</p><button type="button" class="btn main" data-pool-query="${s}:${t}:${g}">この条件で開く${mpUnlocked()?'':'（会員）'}</button>`;
 }
 // makeMenu と同じ仮定で、セットごとの時間と休憩を分けて表示。
 function budget(M){
  const clock=v=>{const n=Math.round(v*60);return Math.floor(n/60)+'分'+(n%60?n%60+'秒':'')};
  let work=0,rest=0;
  const rows=M.items.map(x=>{
   const a=x.s*.75,b=x.s*x.rest;
   work+=a;rest+=b;
   return `<tr><th scope="row">${esc(x.n)}<small>${x.s}セット</small></th><td>${clock(a)}</td><td>${clock(b)}</td></tr>`;
  }).join('');
  const diff=+M.m.min-5-work-rest;
  return `<details class="q40Time"><summary>${M.m.min}分枠の時間配分を見る</summary>
   <p>アップ5分 ＋ 運動${clock(work)} ＋ 休憩${clock(rest)}</p>
   <div class="q40Meter" aria-hidden="true"><i style="flex:5"></i><i style="flex:${work}"></i><i style="flex:${rest}"></i><i style="flex:${Math.max(0,diff)}"></i></div>
   <b>計 ${clock(5+work+rest)}　${diff>=0?'残り ':'超過 '}${clock(Math.abs(diff))}</b>
   <table><thead><tr><th>種目</th><th>運動</th><th>休憩計</th></tr></thead><tbody>${rows}</tbody></table>
   <small>予定の目安です。各セットの動作は一律45秒、最後のセット後も休憩を数えます。器具の準備や混雑による待ち時間は含みません。</small></details>`;
 }
 return {mount,fill,submitted,status,links,topics,timed,budget,reading:()=>open('read54')};
})();
