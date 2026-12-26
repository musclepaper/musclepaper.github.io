const independentPlaces=[
 {id:'otaruB1',n:'B-ONE GYM',a:'北海道小樽市住吉町13-1',k:'gym',x:141.009903,y:43.187618,w:'https://www.jbbf.jp/about-jbbf/federations/hokkaido/'},
 {id:'otaruTakku',n:"Takku’s Gym 小樽店",a:'北海道小樽市入船1-3-1',k:'gym',x:141.005173,y:43.189175,w:'https://www.personal-gym-takku.com/facility/takku-gym-visiter',fee:'ビジター案内あり・公式で予約条件を確認'}
];
const placeName=s=>s.normalize('NFKC').toLowerCase().replace(/[\s・'’ー−-]/g,'').replace(/ビワン|b1/g,'bone').replace(/ジム/g,'gym');
const placesExtra=at=>independentPlaces.map(p=>({...p,km:vsKm(at,p)})).filter(p=>p.km<=VS.r);
function placeMatch(q){
 const k=placeName(q);
 if(/^(?:北海道)?(?:小樽市?)?bone(?:gym)?(?:小樽市?)?$/.test(k))return independentPlaces[0];
 return [...independentPlaces,...vsAll()].find(p=>placeName(p.n)===k);
}
function parseNotebook(text,base){
 const lines=[],warn=msg=>{throw Error(msg)};
 let cur=base;
 for(let raw of text.normalize('NFKC').replace(/(\d)\s*(キロ|kg|kgs)\s*/gi,'$1').replace(/かける|掛ける|[xX✕＊*✖]/g,'×').replace(/\s*×\s*/g,'×').replace(/(\d)\s*回/g,'$1').split(/[\n、,;／/]+/)){
  raw=raw.trim();if(!raw)continue;
  let m=raw.match(/^(.*?)(\d+(?:\.\d+)?×\d+(?:×\d+)?(?:\s+\d+(?:\.\d+)?×\d+(?:×\d+)?)*)$/);
  if(!m){if(/[\d×<>]/.test(raw)||raw.length>60)warn('読み取れない行：'+raw);cur=raw;continue}
  if(m[1].trim())cur=m[1].trim();
  if(!cur||cur.length>60||/[<>×]/.test(cur))warn('先に種目名を入れてください');
  const n=Object.hasOwn(NTSHORT,cur)?NTSHORT[cur]:cur;
  const sets=[];
  for(const token of m[2].split(/\s+/)){
    const [w,r,q=1]=token.split('×').map(Number);
    if(w>600||r<1||r>999||q<1||q>20||sets.length+q>20)warn('数字を確認してください。1行20セットまでです。');
    for(let i=0;i<q;i++)sets.push([w,r]);
  }
  lines.push({n,s:sets,k:''});
 }
 if(!lines.length)warn('例　ベンチプレス100×3');
 return lines;
}
function studioRace(){
 const v=load('mp-st-meet',{})||{},days=Date.parse(v.date+'T00:00:00Z')/86400000-today();
 return days>=0?'<button class="chip" data-tools="meet">'+esc(String(v.n||'大会'))+'　'+(days?'あと'+days+'日':'本日')+'</button>':'';
}
function guideTopic(raw){
 const q=String(raw).normalize('NFKC').replace(/\s/g,'');
 if(/痛|しびれ|痺れ|けが|怪我|手術|めまい|病気|妊娠|水抜|脱水|治療/.test(q))return '';
 if(/(尻|ケツ|けつ|おしり|ヒップ|臀).*(上が|あが|浮|うく|離れ|上る)/.test(q))return 'hip';
 if(/(胸|ベンチ|腕|肩).*(効か|きかな|入ら|効い|ばかり|ばっか|感じな)/.test(q))return 'chest';
 if(/増量|体重.*(増や|増え|上げ)|太ってから/.test(q)&&/筋トレ|筋肉|必要|先に|初心|なぜ|なんで|した方|すべき|から|どうして/.test(q))return 'bulk';
 if(!/泳|水泳|ハイロックス|食事|走|マラソン|HYROX/i.test(q)&&/メニュー.*(組|作|考|相談|決め|おねがい|お願い)|相談.*メニュー/.test(q))return 'plan';
 return '';
}
function guideAnswer(k,q=''){
 const a={
 chest:['胸に効かないとき','胸の感覚だけでは効果を判断できません。まず軽い負荷で、肩が前に出ていないか、下ろしたときに前腕が正面からほぼ垂直かを確認。手幅を極端に広げず、次のセットでは一つだけ変えて比べましょう。','Df6IWuNBQVO'],
 hip:['ベンチでお尻が浮くとき','足の位置と負荷を別々に試しましょう。まず安全バーを調整し、軽い負荷で足裏を安定させ、お尻と背中上部を台につけます。押すときに腰が浮くならそこで終了。横から足と台が映るよう撮り、浮き始めを確認しましょう。',''],
 bulk:['先に増量する必要はある？','筋トレは体重を増やす前から始められます。増量は筋肉をつくるエネルギーを確保するための選択肢です。食事が足りているなら、まず今の食事と練習を記録し、数週間の体重と回数の変化を見ましょう。','DgwB-CgIVrh'],
 plan:['今日の筋トレを組もう','目的・使える道具・練習時間を選ぶと、種目とセット数を提案します。','']
 }[k];
 if(!a)return '';
 const p=PAPERS.find(x=>x.id===a[2]);
 const goal=/ベンチ|胸/.test(q)?1:/脚|足トレ|下半身/.test(q)?3:/背中|背筋/.test(q)?4:0;
 const gear=/器具なし|自重/.test(q)?0:/ダンベル/.test(q)?1:/ジム|ベンチ/.test(q)?2:0;
 const time=/45分/.test(q)?2:/30分/.test(q)?1:0;
 if(k==='plan')k='pref'+goal+gear+time;
 return '<h3>'+a[0]+'</h3><p>'+a[1]+'</p>'+(p?'<details><summary>研究を読む　'+esc(p.title)+'</summary><p>'+esc(p.sum)+'</p>'+esc(p.ref)+'</details>':'')+'<div class="btns"><button class="btn main" data-tools="guide" data-focus="'+k+'">相談してメニューを組む</button>'+(k==='hip'||k==='chest'?'<button class="btn" data-tools="motion">フォーム比較</button>':'')+'</div>';
}

const studio=(()=>{
 let liftName="",focusTopic="";
 function guide(body){
  const options=(id,title,items)=>'<label>'+title+'<select id="'+id+'">'+items.map(x=>'<option>'+x+'</option>').join('')+'</select></label>';
  body.innerHTML='<h2>今日の筋トレ相談</h2><p>初心者向けの基本例。条件を変えると下の案が変わります。</p>'+options('gcGoal','目的',['全身を動かす','胸に効かせたい','お尻を浮かせずベンチ','脚を鍛える','背中を鍛える'])+options('gcGear','道具',['自宅・器具なし','ダンベル','ジム'])+options('gcTime','時間の目安',['15分','30分','45分'])+'<div id="gcResult"></div>';
  const goal=$('gcGoal'),gear=$('gcGear'),time=$('gcTime'),res=$('gcResult');
  goal.selectedIndex=({chest:1,hip:2})[focusTopic]||0;
  if(goal.selectedIndex)gear.selectedIndex=2;
  if(/^pref[0-4][0-2][0-2]$/.test(focusTopic)){
   const [g,e,t]=focusTopic.slice(4).split('').map(Number);goal.selectedIndex=g;gear.selectedIndex=e;time.selectedIndex=t;
  }
  focusTopic='';
  const menus=[
  ['腕立て伏せ','スクワット','バードドッグ','ヒップリフト','壁腕立て伏せ','バックエクステンション','ランジ','プランク'],
  ['ダンベルフロアプレス','ゴブレットスクワット','ワンハンドロー','ダンベルルーマニアンデッドリフト','腕立て伏せ','ダンベルプルオーバー','ランジ','プランク'],
  ['ベンチプレス','レッグプレス','シーテッドロー','レッグカール','チェストプレス','ラットプルダウン','レッグエクステンション','プランク']];
  function render(){
   const g=goal.selectedIndex,e=gear.selectedIndex,t=time.selectedIndex;
   const ids=[[1,0,2,3],[0,2,4,1],[0,2,1,3],[1,3,6,2],[2,5,0,1]][g].slice(0,2+t);
   const items=ids.map(i=>[menus[e][i],t===2?3:2,g===2&&i===0?5:8,2]);
   const note=['最初は動きを覚える日。','押すときに肩が前に出ない範囲で。','台からお尻が離れる前に終了。','反動を使わず足裏を安定させます。','反動で引かず、ゆっくり戻します。'][g];
   res.innerHTML='<div class="stCard"><b>'+esc(goal.value)+'</b><p>'+(g===2&&e!==2?'ベンチ台がないため代替の押す練習です。台での練習はジムを選択。':note)+'</p>'+items.map(([n,s,r],i)=>'<p>'+(i+1)+'　'+n+'<br>　 '+s+'セット × '+r+'回</p>').join('')+'</div><p>軽い準備運動から。あと2〜3回できる負荷で、セット間は約2分休みます。時間が足りなければ最後の種目を省略。痛みがあれば中止してください。バーベルには安全バーや補助者を用意してください。</p>'+(draft()?go('log','書きかけの記録を続ける'):'<button id="gcStart" class="btn main">この内容で記録を始める</button>')+btn('review','前回の記録と論文を見る');
   if($('gcStart'))$('gcStart').onclick=()=>{if(draft()){render();return}close();startLog('相談・'+goal.value,items)};
  }
  body.onchange=render;render();
 }
 function review(body){
  const hist=new Map();
  for(const l of logs().filter(l=>l.k==='g'&&l.d<=today()).sort((a,b)=>b.d-a.d)){
   for(const [n,s] of l.x){
    const rows=real(s).filter(x=>x[1]>0);if(!rows.length)continue;
    if(!hist.has(n))hist.set(n,new Map());
    const m=hist.get(n);m.set(l.d,[...(m.get(l.d)||[]),...rows]);
   }
  }
  if(!hist.size)return '<h2>記録と研究</h2><p>筋トレを記録すると、前回や約4週間前の同じ種目と比べられます。</p>'+btn('guide','今日のメニューを組む');
  const names=[...hist.keys()];
  body.innerHTML='<h2>記録と研究</h2><select aria-label="種目" id="gcMove">'+names.map(n=>'<option>'+esc(n)+'</option>').join('')+'</select><div id="gcCompare"></div>';
  function show(){
   const n=names[$('gcMove').selectedIndex],days=[...hist.get(n)],d=days[0][0];
   const [w,r]=days[0][1].slice().sort((a,b)=>b[0]-a[0]||b[1]-a[1])[0];
   function row(label,item){
    if(!item)return '<p>'+label+'　記録なし</p>';
    const [date,sets]=item,same=sets.filter(x=>x[0]===w),best=Math.max(...same.map(x=>x[1]));
    return '<p>'+label+' '+dstr(date)+'<br><b>'+(same.length?w+'kg × '+best+'回'+(date===d?'':'（今回との差 '+(r-best>0?'+':'')+(r-best)+'回）'):'同じ重量なし')+'</b> ／ 全'+sets.length+'セット</p>';
   }
   const old=days.filter(x=>d-x[0]>=21&&d-x[0]<=35).sort((a,b)=>Math.abs(d-a[0]-28)-Math.abs(d-b[0]-28))[0];
   const term=n.includes('ベンチ')?'ベンチプレス':n.includes('スクワット')?'スクワット':n;
   let ps=PAPERS.filter(x=>x.cat==='筋トレ'&&x.title.includes(term)).slice(0,2);
   const direct=ps.length;
   if(!direct)ps=PAPERS.filter(x=>x.cat==='筋トレ'&&/限界|セット数/.test(x.title)).slice(0,2);
   $('gcCompare').innerHTML='<div class="stCard">'+row('最新',days[0])+row('前回',days[1])+row('約4週前',old)+'</div><p>最新日の最高重量で各日の最多回数を比較。通常セットのみ。休憩やフォームが違えば単純比較はできません。</p>'+btn('lift','次回の重量・回数')+btn('motion','フォーム比較')+'<h3>'+(direct?'種目に関連する研究':'筋トレ全般の参考研究')+'</h3>'+ps.map(p=>'<details class="stCard"><summary>'+esc(p.title)+'</summary><p>'+esc(p.sum)+'</p>'+esc(p.ref)+(p.doi&&/^10\./.test(p.doi)?ext('https://doi.org/'+p.doi,'原著'):'')+'</details>').join('');
  }
  body.onchange=show;show();
 }

 const btn=(k,t,on=false)=>`<button type="button" class="btn${on?' main':''}" data-tools="${k}">${t}</button>`;
 const go=(h,t)=>`<a class="btn" href="#${h}">${t}</a>`;
 const ext=(u,t)=>`<a class="link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t} ↗</a>`;
 const fmt=x=>Math.round(x*10)/10;
 const groups=[
 ['記録する',[['guide','相談して組む'],['review','記録と研究'],['#note','手書きノート'],['#log','筋トレ'],['#food','食事の記録'],['#swimtoday','水泳'],['#hytime','HYROX計時'],['#past','過去の記録']]],
 ['練習を変える',[['#visit','ジム検索'],['motion','フォーム分析'],['lift','次の重量・回数'],['voice','音声ガイド'],['load','部位別の負荷'],['start','水泳の陸トレ'],['rank','選手ランキング'],['split','HYROX分析']]],
 ['続ける・振り返る',[['level','もちマッチョ育成'],['meet','大会までの日数'],['fuel','食事・体重・練習'],['water','水分ノート'],['#badge','実績バッジ'],['#look','ホームを編集']]],
 ['相談・会員',[['line','公式LINE'],['#ask','アプリ内相談'],['#talkroom','会員トーク'],['member','会員の特典']]]
 ];
 function hub(body){
  body.innerHTML='<h2>練習ラボ</h2><input id="stSearch" aria-label="機能を探す" type="search" placeholder="例　動画、コーチ、ジム、体重"><div id="stList"></div>';
  const tags={guide:'初心者 メニュー 作成',review:'論文 4週間 比較',motion:'動作解析 動画 写真 角度 ベンチ スクワット サイドレイズ',level:'ミッション もちまっちゃ',rank:'水泳 コーチ 順位',split:'ハイロックス 弱点',load:'回復 筋肉',line:'ライン',member:'課金 サブスク インスタ',voice:'音声コーチ',start:'飛び込み ジャンプ','#note':'メモ 手書 数字 ノート','#visit':'事務 地図 店舗 ジム'};
  const filter=()=>{
   const q=placeName($('stSearch').value);
   $('stList').innerHTML=groups.map(([l,xs])=>{
    const hits=xs.filter(([k,v])=>placeName(v+' '+(tags[k]||'')+' '+l).includes(q));
    return hits.length?'<h3>'+l+'</h3><div class="stGrid">'+hits.map(([k,v])=>k[0]==='#'?go(k.slice(1),v):btn(k,v)).join('')+'</div>':'';
   }).join('')||'<p>ラボに一致する機能がありません。</p>'+go('more','全機能から探す');
  };
  $('stSearch').oninput=filter;filter();
 }
 let cleanup=()=>{};
 function open(k){
  cleanup();cleanup=()=>{};
  let box=$('stDialog');
  if(!box){
   box=document.createElement('dialog');box.id='stDialog';box.setAttribute('aria-label','練習ラボ');
   box.innerHTML='<header>'+btn('hub','練習ラボ')+btn('close','閉じる')+'</header><div id="stBody"></div>';
   document.body.append(box);box.onclose=()=>{cleanup();box.remove()};box.showModal();
  }
  const body=$('stBody');
  body.onclick=body.oninput=body.onchange=null;box.scrollTop=0;
  const view={guide,review,hub,sets,my,catalog,member,line,rank,split,lift,voice,load:loadView,start,level,meet,fuel,water,motion};
  if(!Object.hasOwn(view,k))return;
  body.innerHTML='';const content=view[k](body);if(typeof content==='string')body.innerHTML=content;
 }
 function close(){ $('stDialog')?.close() }
 window.addEventListener('hashchange',close);
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-tools]');
  if(!b){if(e.target.closest('#stDialog a[href^="#"]'))close();return}
  const k=b.dataset.tools;liftName=k==='lift'?$('gcMove')?.value:'';
  focusTopic=b.dataset.focus||'';
  if(k==='close')return close();
  if(k==='maps'){
    const q=$('vsQ')?.value.trim()||'';
    window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q+' ジム フィットネス'),'_blank','noopener,noreferrer');return;
  }
  open(k);
 });
 function catalog(body){
  const all=[...independentPlaces,...vsAll()];
  body.innerHTML='<h2>全国の収録店</h2><p>'+all.length+'件を端末内で検索。全店舗の一覧ではありません。地名検索では周辺の地図情報も追加します。</p><input id="stQ" aria-label="店舗名" placeholder="B1・小樽・ゴールドジム"><div id="stResults"></div>';
  const input=$('stQ'); input.value=$('vsQ')?.value||'';
  const render=()=>{
   const q=placeName(input.value),hits=all.filter(p=>placeName(p.n+' '+p.a).includes(q)||placeMatchLocal(p,q));
   $('stResults').innerHTML='<p>'+hits.length+'件（先頭50件）</p>'+hits.slice(0,50).map(p=>`<button class="stRow" data-place="${esc(p.id)}">${esc(p.n)}<small>${esc(p.a||'周辺を地図で表示')}</small></button>`).join('')+ext('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(input.value+' ジム'),'Googleマップでも検索');
  };
  function placeMatchLocal(p,q){return p.id==='otaruB1'&&/bone/.test(q)}
  input.oninput=render;render();
  body.onclick=e=>{const id=e.target.closest('[data-place]')?.dataset.place;if(!id||VS.busy)return;const p=all.find(p=>p.id===id);if(!p)return;close();VS.q=p.n;vsFind({...p,n:p.n+' 付近'})};
 }
 function sets(body){
  if(!ntP||location.hash!=='#note')return go('note','ノートへ');
  const date=ntD;
  body.innerHTML=`<h2>${dstr(date)}のセット入力</h2><p>音声入力やキーボードにも対応。種目名は最初だけでOK。</p><div class="btns">${['ベンチプレス','スクワット','ラットプルダウン','リアレイズ'].map(n=>'<button class="chip" data-addname="'+n+'">'+n+'</button>').join('')}</div><textarea id="stText" rows="5" placeholder="ベンチプレス100キロ×3回&#10;スクワット100×3、90×3、60×3、20×1"></textarea><div class="btns"><button class="chip" id="stX">×</button><button class="chip" id="stNew">改行</button></div><div id="stCheck" role="status"></div><button class="btn main" id="stAdd" disabled>この日のノートに追加</button><p>確認後に「記録に入れる」を押すとトレ履歴にも反映されます。</p>`;
  const input=$('stText'),save=$('stAdd');let a=[];
  input.maxLength=1800;
  function preview(){
    try{a=parseNotebook(input.value,ntCur());save.disabled=false;$('stCheck').textContent=a.map(x=>x.n+'　'+ntSets(x,x.n)).join('\n')}
    catch(e){save.disabled=true;$('stCheck').textContent=e.message}
  }
  function insert(s){input.setRangeText(s,input.selectionStart,input.selectionEnd,'end');input.focus();preview()}
  input.oninput=preview;body.querySelectorAll('[data-addname]').forEach(b=>b.onclick=()=>insert((input.value?'\n':'')+b.dataset.addname));
  $('stX').onclick=()=>insert('×');$('stNew').onclick=()=>insert('\n');
  save.onclick=()=>{preview();if(save.disabled||date!==ntD)return;if(ntPad.length){$('stCheck').textContent='先に手書きの候補を確定してください。入力はコピーしてから閉じてください。';return}
    if(ntMany()+a.length>NTMAX){$('stCheck').textContent='ページがいっぱいです';return}
    for(const r of a){const i=ntMany();ntP.fix[i]={...r,c:0};ntRead(i)}
    ntDone();close();ntSay('追加しました。内容を確認し、記録に入れてください。');
  };
 }
 function my(body){
  if(!mpUnlocked())return mpOffer('myset');
  if(!ntP||location.hash!=='#note')return go('myset','マイセットを開く');
  if(ntPad.length||ntRow.some(r=>r&&!r.skip&&(r.bad||r.soft&&!r.ok)))return '<p>先に手書きの候補を確認してください。</p>';
  const {xs,lost}=ntItems(),a=mySets();
  if(lost)return '<p>種目のない数字があります。先に修正してください。</p>';
  body.innerHTML='<h2>ノートからマイセットへ</h2><p>種目、セット数、先頭セットの回数を登録します。実績の重量とドロップ設定は含めません。</p>'+xs.map(([n,s])=>'<p>'+esc(n)+'　'+s.length+'セット</p>').join('')+'<input id="stName" maxlength="30" placeholder="マイセット名"><button id="stSave" class="btn main">新規セットとして保存</button><p id="stMsg"></p>'+go('myset','マイセットへ');
  $('stSave').onclick=()=>{
    const n=$('stName').value.trim(),current=mySets();
    if(!mpUnlocked()||!n||current.s.some(x=>x.n===n)||!xs.length||xs.length>20||xs.some(x=>x[1].length>10||x[1][0][1]>100)||current.s.length>=30){$('stMsg').textContent='重複しない名前と1〜20種目、各10セット以内・100回以内を確認してください。保存上限は30件です。';return}
    current.s.push({id:newId(),n,x:xs.map(([name,s])=>[name,s.length,s[0][1],restOf(name),''])});
    if(putSets(current)){$('stSave').disabled=true;$('stMsg').textContent='保存しました'}else $('stMsg').textContent=NOSAVE;
  };
 }
 function member(){
  return '<h2>月額330円でできること</h2><p>Instagramのサブスク限定投稿・質問募集・交流に加え、今月の合言葉でアプリの会員ツールを利用できます。</p><div class="stCard">筋トレ・水泳・HYROXの各50案、食事目標、計算ツール、会員トーク。通常の記録・ジム検索・ノートは無料です。</div>'+trialNote()+'<div class="btns">'+go('talkroom','会員トーク')+go('more','合言葉の入力へ')+'</div>'+ext('https://www.instagram.com/muscle.paper/','Instagramで加入条件を見る')+'<p>「マッスル研究室」とアプリのトークは別です。加入だけで自動ログインはしません。支払い前にInstagramの表示金額をご確認ください。</p>';
 }
 function line(body){
  body.innerHTML='<h2>公式LINEに相談</h2><p>下書きを選び、コピーしてから公式LINEに貼り付けてください。送信はご自身で行います。個人情報や写真は自動で送りません。</p><div class="stGrid">'+['新着','ベンチプレスを強くしたい','クロールを速くしたい','筋トレの食事'].map(n=>'<button class="btn" data-lineq="'+n+'">'+n+'</button>').join('')+'</div><textarea id="stLine" rows="4">新着</textarea><div class="btns"><button class="btn" id="stCopy">下書きをコピー</button>'+ext(MP_LINE_URL,'公式LINEへ')+'</div>';
  body.querySelectorAll('[data-lineq]').forEach(b=>b.onclick=()=>$('stLine').value=b.dataset.lineq);
  $('stCopy').onclick=()=>copyText($('stLine').value,$('stCopy'));
 }
 function rank(body){
  const T=teamGet(),groups=new Map();
  for(const x of T.m)for(const [k,e] of tmBest(x)) {
   if(!groups.has(k))groups.set(k,[]);
   groups.get(k).push([x.n,e[4],e[0],x.gr]);
  }
  const keys=[...groups.keys()];
  body.innerHTML='<h2>水泳・チーム順位</h2><p>名簿の自己ベストを泳法・距離・プール長別に比較。この画面から外部へ送信しません。</p>'+go('swimteam','名簿・計時へ');
  if(!keys.length){body.insertAdjacentHTML('beforeend','<p>計時を保存すると表示されます。</p>');return}
  const teams=['',...new Set(T.m.map(x=>x.gr).filter(Boolean))];
  body.insertAdjacentHTML('beforeend','<select id="stEvent" aria-label="種目">'+keys.map((k,i)=>{const [s,d,c]=k.split('-');return '<option value="'+i+'">'+swName([s,+d,+c])+'</option>'}).join('')+'</select><select id="stTeam" aria-label="班">'+teams.map((x,i)=>'<option value="'+i+'">'+esc(x||'全員')+'</option>').join('')+'</select><div id="stRank"></div>');
  function paint(){
   const g=teams[+$('stTeam').value],list=groups.get(keys[+$('stEvent').value]).filter(x=>!g||g===x[3]).sort((a,b)=>a[1]-b[1]);
   $('stRank').innerHTML=list.map(([n,t,d],i)=>'<div class="stCard">'+(1+list.findIndex(x=>x[1]===t))+'位　'+esc(n)+'　<b>'+swT(t)+'</b><br>'+dstr(d)+' ／ 首位との差 '+(t-list[0][1]).toFixed(2)+'秒</div>').join('')||'該当記録なし';
  }
  $('stEvent').onchange=$('stTeam').onchange=paint;paint();
 }
 function split(){
  const a=hyLogs().filter(hyFull).sort((a,b)=>a.d-b.d),l=a.at(-1);
  let head='<h2>HYROX・改善の余地</h2>'+go('hytime','計時と記録')+go('hyst','種目を確認');
  if(!l)return head+'<p>フルの計時記録を保存してください。同じ部門の過去ベストとの区間差を表示します。</p>';
  const prev=a.slice(0,-1).filter(x=>x.dv===l.dv);
  const rows=l.s.filter(x=>x[0]==='s').map(([,k,t])=>{
   const old=prev.flatMap(x=>x.s.filter(v=>v[0]==='s'&&v[1]===k).map(v=>v[2]));
   return [HYS[k].n,t,old.length?t-Math.min(...old):null];
  }).sort((a,b)=>prev.length?(b[2]||0)-(a[2]||0):b[1]-a[1]);
  return head+'<p>'+dstr(l.d)+'・'+hyDvName(l.dv)+'。'+(prev.length?'過去の同部門ベストから遅れた順です。プラスが遅れ。':'初回は所要時間順です。種目の長さが違うため、苦手とは限りません。')+'</p>'+rows.map(([n,t,d])=>'<div class="stCard">'+n+'　'+hyC(t)+(d===null?'':' ／ '+(d>0?'+':'')+d.toFixed(1)+'秒')+'</div>').join('');
 }
 function lift(body){
  const last=new Map();
  for(const l of logs().filter(l=>l.k==='g'&&l.d<=today()))for(const [n,s] of l.x){
   const xs=real(s).filter(([w,r])=>w>0&&r>0&&r<=30);
   if(xs.length)last.set(n,{xs,d:l.d});
  }
  const rows=[...last.entries()].sort((a,b)=>b[1].d-a[1].d);
  if(!rows.length)return '<h2>次回の重量と回数</h2><p>重さと回数のある通常セットを保存すると候補が出ます。</p>'+go('log','記録する');
  body.innerHTML='<h2>次回の重量と回数</h2><select id="stLift" aria-label="種目">'+rows.map(([n],i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('')+'</select><label>最後の余力<select id="stEff"><option>不明・余裕なし</option><option>フォームを維持してあと2回以上</option><option>痛み・違和感あり</option></select></label><label>器具の最小刻み（kg）<select id="stStep"><option>2.5</option><option>1</option><option>0.5</option><option>5</option></select></label><div id="stNext"></div>'+go('log','筋トレ記録へ');
  const paint=()=>{
   const {xs,d}=rows[+$('stLift').value][1],w=Math.max(...xs.map(x=>x[0])),reps=xs.filter(x=>x[0]===w).map(x=>x[1]),r=Math.min(...reps),e=$('stEff').selectedIndex,step=+$('stStep').value;
   const next=e===2?'中止して、症状が続く場合は専門家に相談してください。':e===0?'増量は保留。次回も無理なく扱える範囲で。':r>=10&&step<=w*.05?fmt(w+step)+'kg × '+Math.max(1,r-2)+'回を候補に。':r<15?w+'kg × '+(r+1)+'回を候補に。':'重量は据え置き、動作の安定を確認。';
   $('stNext').innerHTML='<div class="stCard">'+dstr(d)+'の最高重量 '+w+'kg ／ '+reps.join('・')+'回</div><b>'+next+'</b><p>最高重量の最少回数と余力による簡易案。10回以上で刻みが5%以内のときだけ増量候補を出します。限界まで追い込む必要はありません。</p>';
  };
  if(liftName&&$('stLift'))$('stLift').selectedIndex=Math.max(0,rows.findIndex(x=>x[0]===liftName));body.onchange=paint;paint();
 }
 function voice(body){
  body.innerHTML='<h2>音声トレーニング</h2><p>端末の日本語音声で回数と休憩を読み上げます。マイク不要。画面は開いたままにしてください。</p>'+[['回数',10,30],['1回の秒数',4,20],['セット',3,10],['休憩秒',60,600]].map(([l,n,max],i)=>'<label>'+l+'<input type="number" min="1" max="'+max+'" value="'+n+'" id="vox'+i+'"></label>').join('')+'<h3 id="stCue">待機中</h3><div class="btns"><button class="btn main" id="stPlay">開始</button><button class="btn" id="stOff">停止</button></div>';
  let id=0,live=false;
  const synth=window.speechSynthesis;
  function say(text){
    $('stCue').textContent=text;
    const v=synth?.getVoices().find(v=>v.localService&&v.lang.startsWith('ja'));
    if(!v)return;
    const a=new SpeechSynthesisUtterance(text);a.voice=v;a.lang='ja-JP';synth.cancel();synth.speak(a);live=true;
  }
  function stop(){clearTimeout(id);if(live)synth?.cancel();live=false}
  cleanup=stop;
  synth?.getVoices();
  $('stPlay').onclick=()=>{
    const fields=[0,1,2,3].map(i=>$('vox'+i));
    if(fields.some(x=>!x.value||!x.reportValidity()))return;
    stop();const [n,sec,sets,rest]=fields.map(x=>+x.value);
    let j=1,r=0;
    const tick=()=>{
      if(document.hidden){stop();$('stCue').textContent='画面が閉じたため停止';return}
      if(r===n){if(j===sets){say('終了');return}j++;r=0;say('休憩 '+rest+'秒');id=setTimeout(tick,rest*1000);return}
      r++;say(r===1?j+'セット目、1':String(r));id=setTimeout(tick,sec*1000);
    };
    if(!synth?.getVoices().some(x=>x.localService&&x.lang.startsWith('ja')))body.querySelector('p').textContent='端末内の日本語音声がないため、表示のみです。';
    say('準備');id=setTimeout(tick,3000);
  };
  $('stOff').onclick=()=>{stop();$('stCue').textContent='停止中'};
 }
 function loadView(){
  const m=new Map(),d=today();
  for(const l of logs())if(l.k==='g'&&l.d>d-7&&l.d<=d)for(const [n,s] of l.x){
   const k=partOf(n),a=m.get(k)||{n:0,d:0};a.n+=real(s).length;a.d=Math.max(a.d,l.d);m.set(k,a);
  }
  const rows=[...m].sort((a,b)=>b[1].n-a[1].n),max=Math.max(1,...rows.map(x=>x[1].n));
  return '<h2>直近7日の部位別負荷</h2><p>主な部位に通常セットを集計。最後に鍛えた日を表示します。筋肉の回復度を測定するものではありません。</p>'+rows.map(([k,a])=>'<div class="stCard"><b>'+esc(PARTS[k]?.n||'その他')+'</b>　'+a.n+'セット ・ '+(d-a.d)+'日前<progress max="'+max+'" value="'+a.n+'"></progress></div>').join('')+go('past','記録へ');
 }
 function level(){
  const d=today(),days=new Set([...logs().filter(isWork),...hyLogs()].map(x=>x.d).filter(v=>v<=d)),n=days.size,month=isoOf(d).slice(0,7),m=[...days].filter(x=>isoOf(x).startsWith(month)).length;
  return `<h2>もちマッチョ育成</h2><div class="stCard" style="text-align:center"><img src="mochi.png" style="border-radius:50%;width:${Math.min(135,70+Math.floor(n/5)*5)}px" alt="もちマッチョ"><h3>Lv.${1+Math.floor(n/5)}　${n<5?'見習い':n<25?'相棒':n<75?'コーチ':'研究所長'}</h3>次のレベルまであと${5-n%5}日<progress value="${n%5}" max="5"></progress></div><p>練習日5日ごとにレベルアップ。過去の記録も反映し、休んでも減りません。</p><h3>今月のミッション</h3>${[1,4,8,12].map(v=>'<p>'+(m>=v?'🏅 達成':'○')+'　'+v+'日練習　'+m+' / '+v+'</p>').join('')}${go('badge','実績を見る')}`;
 }
 function meet(body){
  const saved=load('mp-st-meet',{})||{},d=today();
  body.innerHTML='<h2>大会カウントダウン</h2><label>大会名<input id="stRace" maxlength="60"></label><label>日付<input type="date" id="stDate"></label><button class="btn" id="stUpdate">この端末に保存</button><div id="stMeet"></div>'+go('swimmeet','水泳の当日予定')+go('hyplan','HYROXの目標');
  $('stRace').value=saved.n||'';$('stDate').value=saved.date||'';
  const update=()=>{const diff=Date.parse($('stDate').value+'T00:00:00Z')/86400000-d;$('stMeet').textContent=Number.isFinite(diff)?(diff>0?'あと '+diff+'日':diff===0?'大会当日！':'大会から'+(-diff)+'日'):'日付を選んでください'};
  $('stDate').onchange=update;update();
  $('stUpdate').onclick=()=>{if(keep('mp-st-meet',{n:$('stRace').value,date:$('stDate').value})){$('stUpdate').textContent='保存しました';drawToday()}};
 }
 function fuel(){
  const d=today(),f=foods(),b=bodies(),xs=logs(),h=hyLogs(),rows=[];
  for(let i=0;i<7;i++){
   const day=d-i,items=f.filter(x=>x[1]===day),s=sumOf(items),kg=b.find(x=>x[0]===day)?.[1],a=dayCoach.summary(xs,h,day,day);
   rows.push('<div class="stCard"><b>'+dstr(day)+'</b>　'+(kg?kg+'kg':'体重未記録')+'<br>'+(items?items.length?Math.round(s[0])+' kcal ／ P '+fmt(s[1])+'g':'食事未記録':'')+'<br>'+[a.sets+'セット',a.dist+'m',a.minutes+'分 HYROX'].join('・')+'</div>');
  }
  return '<h2>食事・体重・練習</h2><p>直近7日間の記録です。食事は記録した分のみ。変化の原因を断定するものではありません。</p>'+go('food','食事へ')+go('label','栄養表示を撮る')+rows.join('');
 }
 function water(){
  const d=today(),w=gxWater();
  return '<h2>水分ノート</h2><p>飲んだ量を食事画面で記録できます。未記録とゼロは区別しています。</p>'+go('food','飲水を記録')+Array.from({length:7},(_,i)=>{const v=w.find(a=>a[0]===d-i);return '<p>'+dstr(d-i)+'　'+(v?v[1]+' ml':'未記録')+'</p>'}).join('')+'<div class="stCard">大会前の急な水分制限や大量の水分摂取は避けてください。体重だけから飲む量は決められません。大会前の調整はスポーツ医・管理栄養士に相談してください。</div>'+ext('https://pubmed.ncbi.nlm.nih.gov/35016044/','運動に伴う低ナトリウム血症のレビュー');
 }
 function start(){
  return '<h2>水泳のスタートを磨く陸トレ</h2><p>研究レビューでは垂直跳びなどの跳躍力とスタート成績に関連が報告されています。飛び込み距離だけでなく、同条件での15m通過を比較しましょう。</p><div class="stCard"><b>動作に慣れた選手向けの例</b><ol><li>軽い準備運動と自重スクワットで動きを確認</li><li>滑らない陸上で、小さく垂直に跳んで静かに着地。3回×2組、各組しっかり休む</li><li>前後に足を開き、両脚で床を押す動きを左右各3回</li></ol></div><p>回数は実践例です。痛みや着地の乱れがあれば中止。入水練習は飛び込み可能な施設で指導者の管理下に限ります。</p>'+ext('https://pubmed.ncbi.nlm.nih.gov/31493205/','競泳スタートと陸トレの系統的レビュー')+'<div>'+btn('motion','横から撮った映像を確認')+go('swimteam','チーム計時へ')+'</div>';
 }
 function motion(body){
  const hints=['ベンチプレス｜真横から肩・肘・手首。台とお尻、足元まで映し、押す直前と直後でお尻の接触も確認','スクワット｜腰の高さで真横から股関節・膝・足首。最下点を比較','サイドレイズ｜正面から腰・肩・肘。左右の高さを比較','水泳｜真上から肩・肘・手首。入水位置を比較。水中の動きは判定できません'];
  body.innerHTML='<h2>フォーム比較</h2><p>写真・動画は端末内で表示し、保存・送信しません。許可のある映像を選び、カメラを固定してください。</p><select id="stKind">'+hints.map(x=>'<option>'+x.split('｜')[0]+'</option>').join('')+'</select><p id="stHint"></p><input id="stFile" type="file" accept="video/*,image/*"><div id="stMedia"></div><p>映像を止め、下の画像で順に3点をタップ。中央の点の平面角を測ります。自動診断ではありません。</p><div id="gcPair"><div hidden id="gcBefore">基準<canvas id="gcRef" style="width:100%"></canvas></div><div>今回<canvas hidden id="stFrame" style="width:100%"></canvas></div></div><button class="chip" id="gcReset">基準を消す</button><div class="stGrid"><button class="btn" id="stPrev">−0.1秒</button><button class="btn" id="stNext">＋0.1秒</button><button class="btn" id="stClear">点を消す</button><button class="btn" id="stRef">基準にする</button></div><p id="stAngle" role="status"></p>';
  let url,m,points=[],ref=null,val=null;
  const c=$('stFrame'),ctx=c.getContext('2d'),out=$('stAngle'),kind=$('stKind');
  const frame=()=>{
    points=[];val=null;out.textContent='';
    if(!m||!(m.videoWidth||m.naturalWidth))return;
    c.width=720;c.height=720*(m.videoHeight||m.naturalHeight)/(m.videoWidth||m.naturalWidth);
    ctx.drawImage(m,0,0,c.width,c.height);c.hidden=false;
  };
  const resetRef=()=>{ref=null;$('gcBefore').hidden=true;$('gcRef').width=0;$('gcPair').style.display='block';out.textContent=''};
  $('gcReset').onclick=resetRef;
  kind.onchange=()=>{resetRef();$('stHint').textContent=hints[kind.selectedIndex];frame()};kind.onchange();
  cleanup=()=>{if(m){m.onpause=m.onseeked=m.onload=m.onloadeddata=m.onerror=null;m.pause?.();m.removeAttribute('src');m.remove()}if(url)URL.revokeObjectURL(url)};
  $('stFile').onchange=e=>{
    const f=e.target.files[0];if(!f)return;cleanup();c.hidden=true;out.textContent='読み込み中';
    const video=f.type.startsWith('video/');
    m=document.createElement(video?'video':'img');m.style.width='100%';m.hidden=!video;
    m.controls=m.muted=m.playsInline=true;
    m.onerror=()=>out.textContent='この形式を開けません。写真でも試せます。';
    m.onloadeddata=m.onseeked=m.onpause=m.onload=frame;
    $('stMedia').append(m);m.src=url=URL.createObjectURL(f);
    for(const [id,step] of [['stPrev',-.1],['stNext',.1]]){
      $(id).disabled=!video;$(id).onclick=()=>{if(!video||!Number.isFinite(m.duration))return;m.pause();m.currentTime=Math.max(0,Math.min(m.duration,m.currentTime+step))};
    }
  };
  $('stClear').onclick=frame;$('stRef').onclick=()=>{if(val!==null){ref=val;const base=$('gcRef');base.width=c.width;base.height=c.height;base.getContext('2d').drawImage(c,0,0);$('gcBefore').hidden=false;$('gcPair').style.display='grid';frame();out.textContent='基準 '+ref+'°'}};
  c.onclick=e=>{
    if(!m||m.paused===false){out.textContent='一時停止してください';return}
    if(points.length===3)frame();
    const b=c.getBoundingClientRect(),x=(e.clientX-b.left)*c.width/b.width,y=(e.clientY-b.top)*c.height/b.height;
    ctx.strokeStyle='#ffba38';ctx.lineWidth=6;ctx.beginPath();if(points.length)ctx.moveTo(...points.at(-1));ctx.lineTo(x,y);ctx.stroke();ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.fillStyle='#00e9df';ctx.fill();ctx.stroke();
    points.push([x,y]);out.textContent=points.length+' / 3';
    if(points.length===3){
      const [a,b,d]=points,dist=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1]),p=dist(a,b),q=dist(d,b);
      if(Math.min(p,q)<5){out.textContent='点が近すぎます。再度3点を指定してください';return}
      val=Math.round(Math.acos(Math.min(1,Math.max(-1,(p*p+q*q-dist(a,d)**2)/(2*p*q))))*180/Math.PI);
      out.textContent=val+'°'+(ref===null?'':'　基準 '+ref+'° との差 '+(val-ref)+'°');
    }
  };
 }
})();
