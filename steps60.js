// A private, opt-in checklist. Progress is independent of the actual logs and timers.
const steps60=(()=>{
 const key='mp-steps60';
 // Entries are an allowlist. Stored content can never supply a URL or element selector.
 const groups=[
  ['筋トレ',[
   ['place','ジム・プールを探す','#visit'],['plan','相談してメニューを組む','guide'],['moves','種目のやり方','#moves'],['machine','マシン設定','#log','machine'],['lift','筋トレを記録','#log'],['turn','交代トレ','#log','turn'],['note','手書きノート','#note'],['sequence72','履歴から組む','sequence72'],['journal71','前回からまとめ入力','#note','journal71'],['db67','ダンベルとベンチ換算（会員）','#calc-bench'],['pose67','ポージング練習（会員）','c35-launch-pose'],['tech66','補助・ドロップ・休憩','#note','tech66'],['ink66','筆跡を見る','#note','ink66'],['motion','フォームを確認','motion'],['compare','前回と比べる','trial'],['split65','セット・区間の差','split65'],['ink61','罫線入力','#note','ink61'],['note64','ノート一覧・反映状況','#note','note64'],['pass62','回数券手帳','#visit','pass62'],['film62','2本の動画を同期','motion','film62']]],
  ['水泳',[
   ['pace','練習ペース','pool'],['roster','名簿と出欠','#swimteam'],['relay','リレーを組む','#relay'],['pool71','次のサークル表','#swimtoday','pool71'],['pc70','出発秒の早見表','#swimtoday','pc70'],['clock','チーム計時','#swimlab'],['swim','泳いだ距離を記録','#swimtoday'],['time','水泳のタイム','#swimtime'],['lap','ラップ比較','splits'],['race','スタート・ターン分析','splits','race'],['cue61','自作の声かけ練習','#swimtoday','cue61'],['call62','大会の招集ボード','#swimteam','call62'],['pool64','チーム計時と着順訂正','#swimteam','pool64']]],
  ['HYROX',[
   ['hxIntro','競技の流れ','first'],['hxMove','8種目のやり方','#hyst'],['hxGoal','目標ペース','target'],['mini','ジムでミニ練習','#hytime','mini'],['laps70','ランの周回ボード','#hytime','laps70'],['hxTime','区間を計る','#hytime'],['run','種目後のラン分析','race'],['rep62','有効・無効カウンター','#hytime','rep62'],['hx64','道具から練習を探す','#hyrox','hx64']]],
  ['食事・大会',[
   ['cost','商品を比べる','#food','price'],['cook','調理前後の重さ換算','#food','cook'],['eat','食事を記録','#food'],['food71','食事を組み合わせる','#food','food71'],['powder66','プロテインを記録','#food','powder66'],['pfc66','PFCを入力','#food','pfc66'],['rest','睡眠と回復','rest'],['stage','ボディメイク大会','stage'],['rank','部門別の結果','stage','rank'],['tape61','左右の採寸（会員）','#body','tape61'],['meal63','買い物リスト','#food','meal63'],['pose63','比較審査の入れ替え（会員）','c35-launch-pose','pose63']]],
  ['研究・振り返り',[
   ['ask','もちマッチョに相談','#ask'],['shelf','あとで読む','shelf42'],['listen','研究を聴く','listen58'],['read','研究を比べる','learn38'],['day','今日の記録','day32'],['week72','7日間の一覧','week72'],['records71','マイ記録表','records71'],['best','自己ベスト手帳','best57'],['story','ストーリーを作る','story'],['sets66','1日の全セット画像','story','sets66'],['photo','写真コラージュ','story','photo'],['summary','週まとめ','week'],['goal61','目標相談','#ask','goal61'],['cross63','研究の交差検索','cross63'],['story63','月間ストーリー','story','story63'],['guide64','新機能ガイド','guide64']]]
 ];
 const rows=groups.flatMap(x=>x[1]),by=new Map(rows.map(r=>[r[0],r]));
 const samples=[
  ['初めての筋トレ','plan moves lift day'],
  ['いつものジム','machine note lift compare'],
  ['泳ぐ人','pace swim time race'],
  ['水泳コーチ','roster relay clock lap'],
  ['HYROXの練習','hxMove mini run'],
  ['食事と回復','cost cook eat rest'],
  ['大会を振り返る','stage rank photo'],
  ['研究を練習に','ask shelf listen read plan'],
  ['今週の成果','summary best photo']
 ].map(([name,keys])=>({name,ids:keys.split(' ')}));
 const isPlan=p=>p&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=20&&Array.isArray(p.ids)&&p.ids.length>=1&&p.ids.length<=7&&p.ids.every(id=>by.has(id))&&p.ids.length===new Set(p.ids).size;
 const valid=a=>a&&a.v===1&&Array.isArray(a.kept)&&a.kept.length<=6&&a.kept.every(isPlan)&&(a.run===null||(isPlan(a.run)&&Number.isSafeInteger(a.run.day)&&Math.abs(a.run.day)<100000&&typeof a.run.hidden==='boolean'&&typeof a.run.marks==='string'&&/^[+-]*$/.test(a.run.marks)&&a.run.marks.length<=a.run.ids.length));
 const read=()=>{try{return localStorage.getItem(key)}catch{return undefined}};
 const unpack=s=>{if(s===null)return {v:1,kept:[],run:null};try{const a=JSON.parse(s);if(valid(a))return a}catch{}return null};
 const clean=p=>({name:p.name,ids:[...p.ids]});
 const normalize=s=>s.normalize('NFKC').trim().replace(/\s+/g,'').toLowerCase();
 const label=id=>by.get(id)[1];
 const pos=r=>r.marks.length;
 const count=r=>r.marks.split('+').length-1;
 const ended=r=>pos(r)===r.ids.length;
 const meter=r=>'<div class="ticks60" aria-hidden="true">'+r.ids.map((_,i)=>'<i class="'+(r.marks[i]==='+'?'ok':r.marks[i]==='-'?'skip':i===pos(r)?'now':'')+'"></i>').join('')+'</div>';
 const btn=(k,s,arg='',cls='')=>'<button type="button" data-sq60="'+k+'" data-val="'+esc(arg)+'" class="'+cls+'">'+s+'</button>';
 const main=(k,s,arg='')=>btn(k,s,arg,'primary60');
 const row=(...args)=>'<div class="row60">'+args.join('')+'</div>';
 const summary=p=>p.ids.map(id=>'<span>'+esc(label(id))+'</span>').join('');
 const nameOf=r=>ended(r)?'手順を終えました':label(r.ids[pos(r)]);
 const recap=r=>'完了 '+count(r)+'件　見送り '+(pos(r)-count(r))+'件';
 const box=r=>'<section class="focus60"><div><small>'+esc(r.name)+'</small><b>'+(ended(r)?'終了':(pos(r)+1)+' / '+r.ids.length)+'</b></div>'+meter(r)+'<strong>'+nameOf(r)+'</strong><small>'+(ended(r)?recap(r):r.ids[pos(r)+1]?'次は '+label(r.ids[pos(r)+1]):'最後の項目です')+'</small>';
 const moreBtn='<button type="button" data-tools="steps60">今日の手順</button>';
 const marker=r=>[r.day,r.name,r.ids.join('.'),r.marks,String(r.hidden)].join('|');
 function entry(id){
  const [,,target]=by.get(id);
  const c='class="primary60" data-jump60="'+id+'"';
  return target.startsWith('#')?'<a '+c+' href="'+target+'">開く</a>':'<button type="button" '+c+' data-tools="'+target+'">開く</button>';
 }
 function home(content,protect){
  const r=unpack(read())?.run;
  if(!r||r.hidden||r.day!==today()||ended(r))return content;
  const tile='<div id="route60" data-snap60="'+esc(marker(r))+'">'+box(r)+row(entry(r.ids[pos(r)]),btn('finish','完了して次へ'))+'<button type="button" data-tools="steps60">全手順・見送り・やめる　›</button></section><div role="status" id="route60msg"></div></div>';
  if(protect)return content+tile;
  return tile+'<details class="more60"><summary>いつものホーム・ほかの機能</summary>'+content+'</details>';
 }
 const refresh=()=>{if(!location.hash||location.hash==='#home')drawToday()};
 function put(raw,data,fail){
  if(!valid(data)||raw!==read()){fail('別の画面で変更されました。上書きせず、閉じて開き直してください。');return false}
  try{localStorage.setItem(key,JSON.stringify(data));return true}
  catch{fail('このブラウザに保存できません。空き容量や設定を確認してください。');return false}
 }
 function after(id){
  const [,,target,go]=by.get(id);
  if(!go)return;
  const actions={
   tech66:()=>tech66.open(),ink66:()=>tech66.study(),powder66:()=>protein66.open(),pfc66:()=>protein66.open("manual"),sets66:()=>$("s66Start")?.click(),
   journal71:()=>window.nt71.open(),pool71:()=>window.pool71.open(),food71:()=>meal71.open(),
   pc70:()=>swimClock70.open(),laps70:()=>window.hy70?.open(),
   note64:()=>window.nt64?.open(),pool64:()=>window.pool64?.open(),hx64:()=>window.hy64?.open(),
   meal63:()=>window.meal63?.open(),story63:()=>$("s63Start")?.click(),
   pass62:()=>pass62.open(),film62:()=>$("f62Start")?.click(),rep62:()=>window.rep62?.open(),call62:()=>window.call62?.open(),
   ink61:()=>window.nt61?.open(),cue61:()=>window.cue61?.open(),tape61:()=>window.tape61?.open(),goal61:()=>chase61.open(),
   machine:()=>machine59.open(),turn:()=>window.turn58.open(),mini:()=>window.hy59.open(),price:()=>window.meal57.open(),cook:()=>window.meal60.open(),
   race:()=>$('race59Start')?.click(),rank:()=>stage31.results60(),photo:()=>$('story60Start')?.click()
  };
  const run=()=>requestAnimationFrame(()=>{
   if(go==='pose63'){$('p63Start')?.click();return}
   if(target.startsWith('#')){
    if(location.hash===target&&!document.querySelector('dialog[open]'))actions[go]();
   }else if($('stDialog')?.open)actions[go]();
  });
  if((go==='journal71'||go==='ink61'||go==='note64'||go==='tech66'||go==='ink66')&&location.hash!==target){
   const cleanup=()=>{document.removeEventListener('note47ready',ready);removeEventListener('hashchange',leave)};
   const ready=()=>{cleanup();run()};
   const leave=()=>{if(location.hash!==target)cleanup()};
   document.addEventListener('note47ready',ready,{once:true});
   addEventListener('hashchange',leave);
   return;
  }
  if(target.startsWith('#')&&location.hash!==target)addEventListener('hashchange',run,{once:true});else run();
 }
 // Capture first so a tool replacing its own content cannot remove the destination.
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-jump60]');
  if(!b||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(by.has(b.dataset.jump60))after(b.dataset.jump60);
 },true);
 let block=0;
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('#route60 [data-sq60=finish]');if(!b)return;
  const fail=s=>$('route60msg').textContent=s;
  const raw=read(),a=unpack(raw),r=a?.run;
  if(performance.now()<block)return;
  if(!r||r.day!==today()||marker(r)!==$('route60').dataset.snap60){fail('状態が変わりました。全手順から確認してください。');return}
  r.marks+='+';
  if(put(raw,a,fail)){
   block=performance.now()+550;
   if(ended(r))$('route60').querySelector('[data-tools=steps60]').click();
   refresh();
  }
 });
 function open(body,dispose,initial){
  const root=document.createElement('div');root.id='steps60';body.appendChild(root);
  let raw=read(),a=unpack(raw),draft60,group=0,dirty=false,editing=false;
  const had=()=>a?.run&&!ended(a.run);
  const flash=(t,top=false)=>{const m=$('sq60msg');if(m){
   m.textContent=t;
   if(top||m.hasAttribute('data-top')){root.querySelector('h2').after(m);m.dataset.top='1';$('stDialog').scrollTop=0}
   else m.scrollIntoView({block:'nearest'});
  }};
  const el=(title,str,actions='')=>{
   root.innerHTML='<h2>'+title+'</h2>'+str+'<div id="sq60msg" role="status"></div>'+(actions?'<div class="actions60">'+actions+'</div>':'');
   $('stBody').scrollTop=0;$('stDialog').scrollTop=0;
  };
  const markKey='[data-sq60]';
  const commit=(next,then)=>{
   if(put(raw,next,flash)){
    raw=JSON.stringify(next);a=next;
    if(!location.hash||location.hash==='#home')refresh();
    then();
   }
  };
  function choose(){
   editing=false;
   const option=(p,k,i)=>btn(k,'<b>'+esc(p.name)+'</b><small>'+summary(p)+'</small>',i,'option60');
   const own=a.kept.length?'<h3>保存した手順</h3>'+a.kept.map((p,i)=>option(p,'own',i)).join(''):'';
   el('今日の手順','<p>使う機能を先に選ぶと、今日のホームに次の1つを大きく表示します。</p>'+
    (a.run?btn('run','今の手順へ戻る'):'')+own+'<h3>例から始める</h3>'+samples.map((p,i)=>option(p,'sample',i)).join('')+
    '<small>このブラウザだけに保存。練習記録と計時はそれぞれの画面で操作します。</small>',main('new','自分で組む'));
  }
  const moveBtn=(id,i,way)=>'<button type="button" data-sq60="'+(way?'up':'down')+'" aria-label="'+esc(label(id))+'を'+(way?'上':'下')+'へ" data-val="'+i+'" '+((way?i===0:i===draft60.ids.length-1)?'disabled':'')+'>'+(way?'↑':'↓')+'</button>';
  let origin=-1;
  function edit(p,i=-1){
   editing=true;draft60={name:p.name,ids:[...p.ids]};origin=i;group=0;dirty=false;
   el('使う順に並べる','<label>手順の名前<input id="sq60name" type="text" maxlength="20" placeholder="例　背中の日" value="'+esc(p.name)+'"></label><div id="sq60list"></div>'+
    '<details id="sq60add"'+(p.ids.length?'':' open')+'><summary>＋ 機能を選ぶ</summary><label>分野<select id="sq60group">'+groups.map(([g],n)=>'<option value="'+n+'">'+g+'</option>').join('')+'</select></label><div id="sq60choices"></div></details>'+
    '<p>開始後はホームに戻り、「完了して次へ」を押して進みます。日付が変わると自動でホームから外れます。</p>'+
    (origin>=0?btn('delete','保存した手順を削除'):'')+'<small>保存枠は6件。開始だけでも今回の順番は残ります。</small>',
    row(btn('leave','戻る'),btn('save',origin>=0?'上書き保存':'保存'),main('start','この順で開始')));
   $('sq60name').oninput=()=>{dirty=true;draft60.name=$('sq60name').value};
   $('sq60group').onchange=()=>{group=+$('sq60group').value;choices()};
   arrange();
  }
  function arrange(){
   $('sq60list').innerHTML='<h3>選択中　'+draft60.ids.length+' / 7</h3>'+draft60.ids.map((id,i)=>'<div class="item60"><span>'+(i+1)+'</span><b>'+label(id)+'</b>'+moveBtn(id,i,1)+moveBtn(id,i,0)+'<button type="button" aria-label="'+esc(label(id))+'を外す" data-sq60="remove" data-val="'+i+'">×</button></div>').join('');
   choices();
  }
  function choices(){
   $('sq60choices').innerHTML=groups[group][1].map(([id,t])=>'<button type="button" data-sq60="add" data-val="'+id+'" '+(draft60.ids.includes(id)||draft60.ids.length===7?'disabled':'')+'>'+t+(draft60.ids.includes(id)?' ✓':'')+'</button>').join('');
  }
  function start(p){
   if(!isPlan(p)){flash('名前を入れて、使う機能を1〜7個選んでください。');return}
   if(had()&&!confirm('途中の手順を入れ替えますか？ 練習記録には影響しません。'))return;
   const run={...clean(p),marks:'',day:today(),hidden:false};
   commit({...a,run},()=>{editing=false;dirty=false;view();flash('開始しました。ホームからも続けられます。',true)});
  }
  function view(){
   const r=a.run;if(!r){choose();return}
   editing=false;
   const end=ended(r),old=r.day!==today();
   const actions=old||end?row(btn('choose','別の手順'),main('again','同じ順で開始')):row(btn('hide',r.hidden?'ホームに表示':'ホームから隠す'),btn('choose','別の手順'));
   el('今日の手順',box(r)+(old?'<p>前回の手順です。今日も使う場合は、同じ順で開始できます。</p>':end?'':row(entry(r.ids[pos(r)]),btn('finish','完了して次へ')))+
    '</section>'+row(pos(r)&&!old?btn('undo','1つ戻る'):'',!old&&!end?btn('skip','今回は見送る'):'',btn('custom','順番を編集'))+
    '<div class="steps60seq">'+r.ids.map((id,i)=>'<div class="'+(i===pos(r)?'current60':'')+'"><span>'+(i+1)+'</span><b>'+label(id)+'</b><small>'+(r.marks[i]==='+'?'完了':r.marks[i]==='-'?'見送り':i===pos(r)?old?'前回':'いま':'')+'</small></div>').join('')+'</div>'+
    '<p>項目は手動で進めます。練習の実績には加算されません。記録やタイマーは元の画面で保存・終了してください。</p>'+btn('stop','進み具合を消す'),actions);
  }
  if(!a){el('今日の手順','<p>保存内容を読み込めません。上書きせずに止めています。ほかの機能は引き続き使えます。</p>');return}
  function guard(e){
   if(!editing||!dirty)return;
   if(!confirm('保存していない手順の編集をやめますか？')){e.preventDefault();e.stopImmediatePropagation()}
  }
  const boxEl=$('stDialog'),guardNav=e=>{if(e.target.closest('#stDialog header [data-tools]'))guard(e)};
  boxEl.addEventListener('cancel',guard,true);boxEl.addEventListener('click',guardNav,true);
  dispose(()=>{boxEl.removeEventListener('cancel',guard,true);boxEl.removeEventListener('click',guardNav,true)});
  if(isPlan(initial))edit(initial);else view();
  root.onclick=e=>{
   const b=e.target.closest(markKey);if(!b||!root.contains(b))return;
   const k=b.dataset.sq60,v=b.dataset.val,n=+v,r=a.run;
   const yes=()=>!dirty||confirm('未保存の変更を破棄しますか？');
   if(k==='new')edit({name:'',ids:[]});
   else if(k==='sample')edit(samples[n]);
   else if(k==='own')edit(a.kept[n],n);
   else if(k==='custom')edit(r,a.kept.findIndex(p=>normalize(p.name)===normalize(r.name)));
   else if(k==='leave'){if(yes())choose()}
   else if(k==='run')view();
   else if(k==='choose')choose();
   else if(k==='again')start(r);
   else if(k==='stop'){if(confirm('今回の進み具合を消しますか？ 保存した手順や練習記録は残ります。'))commit({...a,run:null},choose)}
   else if(k==='hide')commit({...a,run:{...r,hidden:!r.hidden}},view);
   else if(['undo','finish','skip'].includes(k)){
    if(performance.now()<block)return;
    if(r.day!==today()){view();return}
    if(k==='undo'?!pos(r):ended(r))return;
    const marks=k==='undo'?r.marks.slice(0,-1):r.marks+(k==='finish'?'+':'-');
    commit({...a,run:{...r,marks}},()=>{block=performance.now()+480;view()});
   }else if(['up','down','add','remove'].includes(k)){
    const ids=draft60.ids;
    if(k==='remove')ids.splice(n,1);
    else if(k==='add'){if(ids.length>=7||ids.includes(v)||!by.has(v))return;ids.push(v)}
    else{const j=k==='up'?n-1:n+1;if(!ids[j])return;[ids[n],ids[j]]=[ids[j],ids[n]]}
    dirty=true;arrange();$('sq60msg').textContent='';
   }else if(k==='delete'&&origin>=0){
    if(confirm('保存した手順を1件削除しますか？ 実行中の手順は残ります。'))commit({...a,kept:a.kept.filter((_,i)=>i!==origin)},choose);
   }else if(k==='start'||k==='save'){
    const p=clean(draft60);p.name=p.name.trim();
    if(k==='start'){start(p);return}
    if(!isPlan(p)){flash('名前を入れて、使う機能を1〜7個選んでください。');return}
    if(a.kept.some((x,i)=>i!==origin&&normalize(x.name)===normalize(p.name))){flash('同じ名前の手順があります。別の名前を指定してください。');return}
    if(origin===-1&&a.kept.length>=6){flash('保存は6件までです。保存せずに開始もできます。');return}
    if(origin>=0&&!confirm('「'+a.kept[origin].name+'」を置き換えますか？'))return;
    const kept=a.kept.slice();if(origin<0)kept.push(p);else kept[origin]=p;
    commit({...a,kept},()=>{edit(p,origin<0?kept.length-1:origin);flash('保存しました。「この順で開始」で使えます。',true)});
   }
  };
 }
 addEventListener('storage',e=>{if(e.key===key&&!document.querySelector('dialog[open]'))refresh()});
 return {home,open,moreBtn,rows};
})();
