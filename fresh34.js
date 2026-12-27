// 端末内で使う道具箱と、次の練習に持ち越す一言。
const fresh34=(()=>{
 const clean=s=>kata(String(s).normalize('NFKC')).replace(/[ー・\-_.\/]+/g,'');
 const extra={
  '#calc-rm':'最大挙上重量 ワンレップ ワンアールエム マックス max RIR 限界回数 100キロ 何回 余力 1レップ ベンチプレス',
  '#note':'手がき てがき 手書きノート 文字認識 ペン 書き込み 並べ替え 一括削除',
  motion:'解析 追いかける 自動追跡 フォーム分析 動き バー 軌道 撮り方',
  '#visit':'近く ジム検索 施設 gym pool 近所 出張 ビジター じむ プール検索',
  story:'動画 ストーリーズ シェア 動画作成 リール 今日やったこと',
  day32:'保存した記録 どこ 今日やったこと 履歴 カレンダー',
  'c35-launch-pulse':'定期的 ビープ音 リズム ピー テンポ 秒 スイム 水泳 タイマー ストローク',
  'c35-launch-random':'抜き打ち 合図 スタート 反応 ランダム 出発 水泳',
  'c35-launch-judge':'音声 かけ声 掛け声 ポージング ボディビル フィジーク 会員 バックポーズ',
  'c35-calendar':'4週 四週間 月間 月まとめ 28日 習慣 振り返り 28日間 活動 ヒートマップ',
  '#swimtime':'持ちタイム PB 何秒 100m', '#swimmake':'メニュー作成 練習作成 スイム',
  '#swimlab':'ストップウォッチ レーン チーム 複数人',
  '#food':'食べたもの 食事 写真 ごはん PFC 献立 カロリー 食事記録',
  '#body':'血圧 体脂肪率 体重 からだ 身体','#app':'アプリの更新 自動更新 アップデート 更新 新しい オフライン 圏外 読取準備 バージョン 使い方',
  stage:'大会 ボディメイク カウントダウン',composition:'Inbody 読み取り スキャン 体組成 体脂肪率',
  rest:'睡眠 眠い 疲れ 回復 休み',next34:'もちまっちょ もちまっちゃ マチマチ 次の練習 振り返り 作戦 メモ 試す コツ 課題'
 };
 const words=s=>String(s).normalize('NFKC').replace(/(?:って|は|の)?どこ.*$|(?:を|が)?(?:したい|見たい|したいです|使いたい)[?？]?$/,'').split(/[\s、。,?？!！]+/).map(clean).filter(Boolean);
 function match(q,list){
  const intent=path39.intent(q),ws=words(q);
  const rank=([id,name,tags,kind])=>{
   const n=clean(name),keys=String((tags||'')+' '+(extra[id]||'')+' '+path39.tags(id)).split(' ').filter(Boolean).map(clean);
   if(intent.includes(id))return 800-intent.indexOf(id);
   if(!ws.length&&q.trim())return -1;
   let score=0;
   for(const w of ws){
    const s=n===w?10:n.includes(w)?7:keys.includes(w)?6:keys.some(k=>k.includes(w))?4:clean(kind||'').includes(w)?1:0;
    if(!s)return -1;
    score+=s;
   }
   return score;
  };
  return list.map(x=>[x,rank(x)]).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
 }
 function hub(body,groups,memo,sport){
  const recent='mp-used30', pinned='mp-star34',hide='mp-hideRecent34';
  const byId=new Map(groups.flatMap(([l,a])=>a.map(([k,n,t])=>[k,[k,n,t,l]])));
  const all=Array.from(byId.values()),keys=k=>Array.from(new Set(listOf(k).filter(i=>byId.has(i))));
  const focus={gym:['guide','#note','#calc-rm','motion'],swim:['pool','splits','#swimmake','#swimlab'],hyrox:['race','target','#hytime','#hyst']}[sport]||[];
  const chips=['1RM','手書き','プール','写真','動画','大会','睡眠','更新'];
  let cat=Number(memo?.cat??-1),editing=false;
  const find=s=>body.querySelector(s);
  body.classList.add('hub34');body.dataset.category=cat;
  body.innerHTML=`<div class="find34"><input type="search" id="stSearch" aria-label="道具を探す" placeholder="道具を探す　例　1RM" maxlength="80"><button type="button" data-box34="clear">消す</button></div>
   <div class="tabs34" role="group" aria-label="分類で絞る">${['すべて','筋トレ','水泳','HYROX','記録','体・食事','設定ほか','計算'].map((n,i)=>`<button type="button" data-cat34="${i-1}">${n}</button>`).join('')}</div>
   <div class="boxbar34"><small id="counts34" aria-live="polite"></small><button type="button" data-box34="edit">固定を編集</button></div><div id="stList"></div>
   <div class="boxbar34"><button type="button" data-box34="privacy"></button><button type="button" data-box34="forget">履歴を消す</button></div><small>道具箱で開いた順だけを管理します。トレ記録は消えません。</small>
   <div class="stGrid"><button type="button" class="btn" data-tools="settings">ホーム編集</button><a href="#more" class="btn">すべての機能</a></div>`;
  const q=find('#stSearch'),list=find('#stList');
  function render(){
   const pins=keys(pinned),privateMode=load(hide,false);
   const rows=cat>=0?all.filter(x=>x[3]===groups[cat][0]):all;
   const filtered=words(q.value).length>0||cat>=0;
   const hits=match(q.value,rows);
   const grid=xs=>'<div class="stGrid">'+xs.map(([k,n,,kind])=>{
    const on=pins.includes(k);
    if(editing)return `<button type="button" class="btn" aria-pressed="${on}" data-star34="${esc(k)}"${!on&&pins.length>=4?' disabled':''}>${on?'★ ':'☆ '}${esc(n)}</button>`;
    const sub=path39.member(k)?'<small>会員ツール</small>':filtered&&!editing&&cat<0?'<small>'+esc(kind.split('　')[0])+'</small>':'';
    return k[0]==='#'?`<a class="btn" href="${esc(k)}">${esc(n)}${sub}</a>`:`<button type="button" class="btn" data-tools="${esc(k)}">${esc(n)}${sub}</button>`;
   }).join('')+'</div>';
   const part=(title,ids)=>ids.length?'<h3>'+title+'</h3>'+grid(ids.map(k=>byId.get(k))):'';
   const recentIds=privateMode?[]:keys(recent).filter(k=>!pins.includes(k)).slice(0,4);
   const front=focus.filter(k=>byId.has(k)&&!pins.includes(k)&&!recentIds.includes(k));
   find('#counts34').textContent=editing?'★ '+pins.length+' / 4　タップで着脱':filtered?hits.length+'件':desk29.titles[sport]+'で利用中';
   find('[data-box34=edit]').textContent=editing?'編集完了':'固定を編集';
   find('[data-box34=privacy]').textContent=privateMode?'履歴を再開':'履歴を止める';
   find('[data-box34=forget]').disabled=!keys(recent).length;
   find('[data-box34=clear]').disabled=!filtered&&!q.value;
   body.querySelectorAll('[data-cat34]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.cat34)===cat));
   if(filtered){
    list.innerHTML=hits.length?grid(hits):'<p>条件に合う道具はありません。分類を外して探せます。</p><div class="tabs34">'+chips.map(x=>'<button type="button" data-hint34="'+x+'">'+x+'</button>').join('')+'</div>';
   }else{
    const on=Array.from(list.querySelectorAll('.pSection')).map(x=>x.open);
    list.innerHTML=part('固定した道具',pins)+(!editing?part('最近開いた道具',recentIds)+part(desk29.titles[sport]+'のおすすめ',front):'<p>分類を開くか検索して、先頭に置く道具を選んでください。</p>')+
     groups.map(([l,xs],i)=>'<details class="rPaper pSection"'+(on[i]?' open':'')+'><summary>'+l+'　'+xs.length+'</summary>'+grid(xs)+'</details>').join('');
   }
  }
  body.addEventListener('click',e=>{
   const b=e.target.closest('a,button');if(!b)return;
   const {cat34,box34,star34,hint34}=b.dataset,k=b.dataset.tools||b.getAttribute('href');
   if(byId.has(k)){if(!load(hide,false))keep(recent,[k,...keys(recent).filter(x=>x!==k)].slice(0,6));return}
   if(cat34!=null){cat=Number(cat34);body.dataset.category=cat}
   else if(star34){const a=keys(pinned);keep(pinned,(a.includes(star34)?a.filter(x=>x!==star34):[...a,star34]).slice(0,4))}
   else if(hint34||box34==='clear'){q.value=hint34||'';cat=-1;body.dataset.category=cat}
   else if(box34==='edit')editing=!editing;
   else if(box34==='privacy')keep(hide,!load(hide,false));
   else if(box34==='forget'){if(confirm('道具箱で開いた履歴だけを消しますか？'))keep(recent,[])}
   else return;
   render();
   if(star34)Array.from(list.querySelectorAll('[data-star34]')).find(x=>x.dataset.star34===star34)?.focus({preventScroll:true});
  });
  q.oninput=render;
  q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!editing&&words(q.value).length){e.preventDefault();const a=list.querySelectorAll('.btn');if(a.length===1)a[0].click()}};
  if(memo)q.value=memo.q;
  render();
  if(memo){
   list.querySelectorAll('.pSection').forEach((e,i)=>e.open=memo.on.includes(i));
   requestAnimationFrame(()=>{if(body.isConnected)body.closest('dialog').scrollTop=memo.scroll});
  }
 }

 const prompts={
  gym:['最初と最後のセットで、同じ位置にバーを下ろせた？','前回と同じ重さで何回できた？','休憩をそろえて回数の変化を見る'],
  swim:['前半と後半、同じ距離のタイム差は？','最後の25mのストローク数を比べる','ターン後の最初の一かきを振り返る'],
  hyrox:['最初と最後のランでペースを比べる','種目から走りに戻る時間を記録する','そりの後の1kmを振り返る']
 };
 const sportNames={gym:'筋トレ',swim:'水泳',hyrox:'HYROX'},results=['合った','もう一度','合わなかった'];
 const safeKey=k=>Object.hasOwn(sportNames,k)?k:'gym',key=k=>'mp-try34-'+safeKey(k);
 const valid=x=>x&&typeof x.what==='string'&&x.what.length<=90&&Number.isInteger(x.d);
 function read(k){
  const data=load(key(k),{});
  return {note:valid(data.note)?data.note:null,
   hist:Array.isArray(data.hist)?data.hist.filter(x=>valid(x)&&Number.isInteger(x.end)&&results.includes(x.result)&&typeof x.why==='string').slice(0,60):[]};
 }
 function summary(k,d=today()){
  const field=k==='hyrox'?hyLogs().filter(x=>x.d<=d):logs().filter(x=>x.d<=d&&x.k===(k==='gym'?'g':'s')&&isWork(x));
  const rows=new Map(),unit={gym:'セット',swim:'m',hyrox:'秒'}[k];
  for(const l of field){
   const n=k==='gym'?l.x.reduce((s,[,ss])=>s+real(ss).length,0):k==='swim'?l.dist||0:l.t;
   rows.set(l.d,(rows.get(l.d)||0)+n);
  }
  const count=days=>Array.from(rows).filter(([a])=>a>d-days&&a<=d-days+7);
  const now=count(7),last=count(14),sum=a=>a.reduce((x,[,y])=>x+y,0);
  const days=Array.from(rows.keys()).sort((a,b)=>b-a);
  const value=x=>k==='hyrox'?hyC(Math.round(x)):x.toLocaleString('ja-JP')+unit;
  const latest=days[0];
  const line=latest==null?'まだ練習の記録がないよ。まず一つだけ、見ておくことを決めよう。':
   '前回の記録は'+dstr(latest)+'、'+(rows.get(latest)?value(rows.get(latest)):'量の記載なし')+'。直近7日で'+now.length+'日、ひとつ前の7日で'+last.length+'日記録したよ。';
  return {latest,line,days,rows,now,last,total:a=>a.length?(sum(a)?value(sum(a)):'量なし'):'記録なし',value};
 }
 const date=d=>isoOf(d).replaceAll('-','/');
 const call=(name,label,cls='')=>`<button type="button" class="btn ${cls}" data-try34="${name}">${esc(label)}</button>`;
 function strip(k){
  const note=read(k).note;
  return note?`<button type="button" data-tools="next34" class="carry34"><img src="mochi.png" width="32" height="32" alt=""><span>${note.d<today()?'前に決めたこと':'次に試すこと'}<b>${esc(note.what)}</b></span>›</button>`:'';
 }
 function open(body,sport){
  let k=safeKey(sport||desk29.current()),edit=false,filtered=false,undo=null;
  const get=id=>body.querySelector('#'+id),segment=()=>localStorage.getItem(key(k));
  let initial='';
  function show(msg=''){
   let state=read(k);
   try{initial=segment()}catch{initial=null}
   const {note,hist}=state,s=summary(k),other=k==='gym'?'guide':k==='hyrox'?'target':'splits';
   const showHistory=hist.map((x,i)=>[x,i]).filter(([x])=>!filtered||x.result===results[0]);
   const c=hist.filter(x=>x.result===results[0]).length;
   const fact=s.latest!=null?`<details><summary>この2週間の内訳</summary>
    <p>${k==='gym'?'アップを除くセット数':k==='swim'?'入力した距離の合計（タイムだけの記録は除外）':'レースと練習の合計時間'}。同じ日に複数回あっても1日で集計します。</p>${[s.now,s.last].map((a,i)=>`<div class="sum34"><b>${i?'その前':'直近'}の7日間</b><strong>${s.total(a)}</strong></div>`).join('')}
    <div class="tabs34">${s.days.filter(d=>d>today()-14).map(d=>`<button type="button" data-tools="day32" data-d32="${d}">${dstr(d)} ${s.rows.get(d)?s.value(s.rows.get(d)):''}</button>`).join('')}</div></details>`:'';
   body.innerHTML=`<section id="next34"><div class="tabs34">${Object.entries(sportNames).map(([id,t])=>`<button type="button" data-kind34="${id}" aria-pressed="${id===k}">${t}</button>`).join('')}</div>
   <div class="hello34"><img src="mochi.png" alt="もちマッチョ"><div><b>次の${sportNames[k]}で試すこと</b><p>${s.line}</p></div></div>${fact}
   <div role="status" id="msg34">${esc(msg)}${undo?call('undo','元に戻す'):''}</div>
   ${!note||edit?`<h3>一つだけ、覚えておこう</h3><div class="ideas34">${prompts[k].map((x,i)=>call('hint'+i,x)).join('')}</div>
   <label>自分の言葉に直せます<input maxlength="90" id="what34" value="${esc(note?.what||'')}" placeholder="次に確かめたいこと"></label>
   ${call('set','ホームに残す','main')}${note?call('cancel','編集をやめる'):''}`:
   `<article><small>${date(note.d)}に決めたこと</small><h3>${esc(note.what)}</h3>
   <p>${s.latest>note.d?dstr(s.latest)+'の練習ではどうだった？':'試せたら感触を残そう。同じ日に振り返っても大丈夫。'}</p>
   <input id="why34" aria-label="結果のメモ" maxlength="120" placeholder="気づいたこと（任意）">
   <div class="tabs34">${results.map((x,i)=>call('result'+i,x)).join('')}</div>
   <div class="boxbar34">${call('edit','書き直す')}${call('remove','取り消す')}</div></article>`}
   <p>この端末だけに保存します。振り返りは競技ごとに新しい60件まで。</p>
   ${hist.length?`<details id="hist34"><summary>振り返り　${hist.length}件 ・ 合った ${c}件</summary>${call('filter',filtered?'すべて見る':'合ったものだけ')}
    ${showHistory.map(([x,i])=>`<article><small>${date(x.end)}　${x.result}</small><b>${esc(x.what)}</b><p>${esc(x.why)}</p><div class="boxbar34">${call('again'+i,'また試す')}${call('delete'+i,'削除')}</div></article>`).join('')||'<p>「合った」の記録はありません。</p>'}</details>`:''}
    <div class="stGrid"><button class="btn" data-tools="${other}">${k==='gym'?'メニューを組む':k==='swim'?'ラップを比べる':'目標ペース'}</button><button class="btn" data-tools="level">もちマッチョ育成</button></div>
    </section>`;
   const status=t=>get('msg34').textContent=t;
   const changes=()=>get('why34')?.value.trim()||get('what34')&&get('what34').value!==(note?.what||'');
   function save(next,text,revert=true){
    let current;
    try{current=segment()}catch{status('端末の保存設定を確認してください。');return}
    if(current!==initial){status('別の画面で更新されました。入力を控えてから、開き直してください。');return}
    if(!keep(key(k),next)){status('保存できませんでした。メモはそのままです。');return}
    undo=revert?state:null;edit=false;filtered=false;show(text);
    if(view==='home')drawToday();
   }
   body.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    const x=b.dataset.try34,m=b.dataset.kind34,i=Number(x?.match(/\d+/)?.[0]);
    if(m){
     if(m===k||changes()&&!confirm('入力途中のメモを破棄して切り替えますか？'))return;
     k=safeKey(m);body.dataset.trySport=k;undo=null;edit=filtered=false;return show();
    }
    if(!x)return;
    if(x.startsWith('hint')){get('what34').value=prompts[k][i];return}
    if(x==='set'){
     const what=get('what34').value.trim();
     if(!what){status('一言入力するか、上の候補を選んでください。');get('what34').focus();return}
     return save({hist,note:{what,d:today()}},'ホームに残しました。');
    }
    if(x==='undo'&&undo){if(changes()&&!confirm('入力を破棄して元に戻しますか？'))return;return save(undo,'元に戻しました。',false)}
    if(['cancel','edit','filter'].includes(x)){
     if(x==='filter'){
      const field=get('why34')||get('what34'),v=field.value;filtered=!filtered;show();get(field.id).value=v;get('hist34').open=true;return;
     }
     if(changes()&&!confirm('入力中の内容を破棄しますか？'))return;
     edit=x==='edit';show();return;
    }
    if(x==='remove'&&confirm('ホームからこの一言を取り消しますか？'))return save({hist,note:null},'一言を取り消しました。');
    if(x.startsWith('result')&&note){
     const row={...note,why:get('why34').value.trim(),end:today(),result:results[i]};
     return save({note:i===1?{...note,d:today()}:null,hist:[row,...hist].slice(0,60)},i===1?'振り返りを残し、同じ課題を続けます。':'振り返りを保存しました。');
    }
    if(x.startsWith('again')&&hist[i]&&(!(note||changes())||confirm('今の一言を置き換えますか？')))return save({hist,note:{what:hist[i].what,d:today()}},'もう一度ホームに残しました。');
    if(x.startsWith('delete')&&hist[i]&&(!edit||!changes()||confirm('書き直し中の内容を破棄しますか？'))&&confirm('この振り返りを削除しますか？')){
     const field=get('why34')||get('what34'),v=field.value;
     save({note,hist:hist.filter((_,j)=>i!==j)},'削除しました。');
     const kept=get('what34')||get('why34');if(kept?.id===field.id)kept.value=v;
    }
   };
  }
  show();
 }
 function answer(q,k,reply){
  k=safeKey(k);
  const withSport=(...a)=>reply(...a).replace('data-tools="next34"','data-tools="next34" data-try-sport="'+safeKey(k)+'"');
  if(/次に試す|次の課題|次の一言|前に決めた|何を試す/.test(q)){
   const {note,hist}=read(k);
   return withSport('次の'+sportNames[k],note?'覚えているのは「'+esc(note.what)+'」。試せたら、合ったかどうかを残そう。':hist.length?'前に試したことは「'+esc(hist[0].what)+'」。結果は「'+hist[0].result+'」だったよ。':'気になることを一つだけ決めよう。例えば「'+prompts[k][0]+'」',[['next34','試すことを開く']]);
  }
  if(/(この|ここ|直近|過去|最近の?)?(7日|一週間|1週間|2週間|二週間).*(何日|練習|トレ|記録|まとめ|回数|頻度)/.test(q)){
   const s=summary(k);
   return withSport(sportNames[k]+'の練習日',s.line,[['next34','内訳と次の課題'],['week','4週間を比べる']]);
  }
  if(/更新したい|アプリの更新|自動更新|圏外|オフライン/.test(q))return reply('更新と圏外の準備','オンラインで一度開き、「圏外で使う準備」から保存状況を確認できます。写真を読み取る部品は別に準備できます。',[['#app','更新画面へ']]);
  return '';
 }
 return {hub,open,strip,answer,match};
})();
