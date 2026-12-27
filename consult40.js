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
    cards.push(`<article><small>${i===0?'直近の相談':(i+1)+'件目'}　</small><b>${esc(q)}</b><p>${esc(snippet.slice(0,92))}${snippet.length>92?'…':''}</p><div>${button('jump','会話を見る',ix)}${button('use','質問を編集',ix)}</div></article>`);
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
 function build(){
  const gym=sport==='gym',m=prefs[sport],qs=gym?MQ.slice(0,3):[SWQ[2],SWQ[1],SWQ[0]];
  if(gym&&+m.min>=60&&m.part!=='full'){
   const extra=[['no','指定しない'],...MQ[0][2].filter(([k])=>k!==m.part&&k!=='full')];
   if(!extra.some(([v])=>v===m.sub))m.sub='no';
   qs.push(['sub','もう1部位',extra]);
  }
  const fields=qs.map(([k,label,opts])=>`<label>${label}<select data-select40="${k}">${opts.map(([v,title])=>`<option value="${v}" ${m[k]===v?'selected':''}>${esc(title)}</option>`).join('')}</select></label>`).join('');
  return `<div class="qModes">${['gym','swim'].map((v,i)=>button('sport',['筋トレ','水泳'][i],v,'aria-pressed="'+(sport===v)+'"')).join('')}</div>
   <div class="qFields">${fields}</div><article><small>質問のプレビュー</small><b id="q40Preview"></b>${button('compose','入力欄に入れる')}</article>
   <p class="note">${gym?'60分以上なら「全身」以外でもう1部位選べます。':''}質問の作成は無料です。${gym?'筋トレの自動メニュー':'水泳のメニュー'}は会員向けです。</p>${mpUnlocked()?'':'<a class="link" data-q40="close" href="#more">相談回数を使わず会員案内を見る</a>'}`;
 }
 function preview(){
  const m=prefs[sport];
  const g={fast:'速くなる',long:'長く泳ぐ',form:'フォーム',easy:'のんびり',taper:'大会前'};
  el('q40Preview').textContent=sport==='gym'?((m.place==='gym'?'ジム':'家')+'で'+PARTS[m.part].n+(subOf(m)?'＋'+PARTS[m.sub].n:'')+'トレ '+m.min+'分'):(SWST[m.s]+' '+m.t+'分 '+g[m.g]+(['long','fast'].includes(m.g)?'練習メニュー':'の練習メニュー'));
 }
 function render(){
  const past=tab==='past',compose=tab==='build';
  box.querySelector('h2').textContent=names[tab];
  const tip=past?'この画面の質問と回答から探せます。次回はこのブラウザの直近40発言まで復元します。':'押すと入力欄に入ります。「聞く」まで相談回数は減りません。';
  el('q40Pane').innerHTML=compose?build():`<p class="note">${tip}</p>
    <div class="qFilter"><input id="q40Filter" type="search" maxlength="80" aria-label="${past?'相談履歴':'質問例'}を検索" placeholder="${past?'質問・回答を検索':'すべての例を検索'}" value="${esc(query)}">${button('reset','解除','','id="q40Reset"')}<small id="q40N" role="status"></small></div>
    ${past?'':`<div id="q40Cats">${topics.map(([label],i)=>button('category',label,i,'aria-pressed="'+(group===i)+'"')).join('')}</div>`}
    <div id="q40List"></div>`;
  if(compose)preview();else results();
  el('q40Pane').scrollTop=0;
 }
 function open(k){
  if(!box){
   box=document.createElement('dialog');box.id='q40Dialog';box.setAttribute('aria-labelledby','q40Title');
   box.innerHTML=`<header><h2 id="q40Title"></h2>${button('close','閉じる','','autofocus')}</header><div id="q40Pane"></div>`;
   document.body.append(box);
   box.addEventListener('input',e=>{if(e.target.id==='q40Filter'){query=e.target.value;results()}});
   box.addEventListener('change',e=>{const k=e.target.dataset.select40;if(k){prefs[sport][k]=e.target.value;
    if(sport==='gym'&&['min','part'].includes(k)){
     render();box.querySelector('[data-select40="'+k+'"]').focus({preventScroll:true});
    }else preview()}});
  }
  tab=k;query='';pending='';
  if(k==='clear'){
   el('q40Title').textContent='最初から話す';
   el('q40Pane').innerHTML='<p>このブラウザの相談履歴を消します。入力中の質問と、保存した練習・食事などの記録は残ります。</p>'+button('clearYes','履歴を消して始める')+button('close','残す');
  }else render();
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
   case 'sport':sport=v;render();box.querySelector('[aria-pressed=true]').focus({preventScroll:true});break;
   case 'compose':fill(el('q40Preview').textContent);break;
   case 'reset':query='';el('q40Filter').value='';results();el('q40Filter').focus();break;
   case 'use':fill(items[+v]?.q);break;
   case 'replace':fill(pending,true);break;
   case 'undo':{const q=prev;prev=null;el('askIn').value=q||'';status();el('askIn').focus();break}
   case 'jump':{
    const row=items[+v];box.close();
    expanded=true;refresh();row.node.scrollIntoView({block:'start'});row.node.tabIndex=-1;row.node.focus({preventScroll:true});break;
   }
  }
 },true);
 function links(node){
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
 return {mount,submitted,status,links,topics,timed,budget};
})();
