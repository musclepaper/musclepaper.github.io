// On-device preferences and a daily check-in. Nothing here is posted to an account.
const personal30=(()=>{
 const pk='mp-personal-30',jk='mp-day-30',lk='mp-load-30',sports=['gym','swim','hyrox'],names=['筋トレ','水泳','HYROX'];
 const profile=()=>{const p=load(pk,null);return p&&sports.includes(p.k)&&['practice','record','analyze','coach'].includes(p.use)?p:null};
 const diaries=()=>{const d=load(jk,{});return d&&typeof d==='object'&&!Array.isArray(d)?d:{}};
 const efforts=()=>{const a=load(lk,[]);return Array.isArray(a)?a.filter(x=>x&&typeof x.id==='string'&&sports.includes(x.k)&&Number.isInteger(x.d)&&Number.isInteger(x.t)&&Number.isInteger(x.r)&&within(x.t,1,600)&&within(x.r,0,10)):[]};
 const rates=['','light','usual','good','rest'];
 const status=()=>rates[dayCoach.model().note.f||0];
 const stamp=d=>new Date(d*86400000).toISOString().slice(0,10);
 const dayInput=id=>`<input id="${id}" type="date" min="${stamp(today()-365)}" max="${stamp(today())}" value="${stamp(today())}">`;
 const parseDay=id=>Date.parse($(id).value+'T00:00:00Z')/86400000;
 const validDay=d=>Number.isInteger(d)&&d>=today()-365&&d<=today();
 const select=(id,label,items,value)=>`<label for="${id}">${label}</label><select id="${id}">${items.map(([v,t])=>`<option value="${v}"${v===value?' selected':''}>${t}</option>`).join('')}</select>`;
 const go=(key,t,cls='btn')=>desk29.action(key,t,cls);
 const tools={gym:['guide','メニューを組む','#log'],swim:['pool','ペースを決める','#swimtoday'],hyrox:['race','ランを比較する','#hytime']};
 const topics=['競技に合わせる','回復・睡眠','サプリ','栄養','健康'];
 const options=[['practice','練習を決めたい'],['record','すぐ記録したい'],['analyze','結果を分析したい'],['coach','水泳のコーチとして使う']];
 // 3個の近道を競技別に固定し、記録・ストーリー・一覧は常に別の位置に残す。
 const defaults={gym:['#note','motion','#visit'],swim:['#swimlab','#swimteam','motion'],hyrox:['target','#hyst','motion']};
 const pins=[
  ['#note','手書きノート','note'],['archive37','履歴を探す','book'],['c35-launch-pulse','水泳の合図','timer'],['c35-launch-random','ランダム合図','timer'],['c35-launch-pose','ポージング','group'],['c35-launch-judge','審査の練習','group'],['c35-calendar','4週間の記録','graph'],['c35-course','今日のコース','book'],['c35-launch-ink','作戦ノート','note'],['c35-launch-meal','次の一食','book'],['motion','フォーム','film'],['#visit','ジム検索','map'],['#moves','種目ずかん','book'],['lift','次の重量','graph'],['load','部位別負荷','graph'],['review','種目比較','graph'],['sets','まとめ入力','note'],['my','マイセット','book'],
  ['#swimlab','チーム計時','timer'],['#swimteam','名簿・出欠','group'],['#swimmake','自作メニュー','note'],['splits','水泳ラップ','graph'],['start','水泳の陸トレ','book'],['rank','水泳順位','group'],
  ['target','目標ペース','timer'],['#hyst','全8種目','book'],['split','区間比較','graph'],
  ['stage','大会日程','map'],['rest','睡眠・調子','timer'],['effort','きつさ記録','note'],['athletes','選手の練習例','group'],['topics','分野別論文','lab'],['learn38','研究比較','book'],['week','週まとめ','graph'],['line','LINE下書き','note'],['#food','食事記録','note'],['water','水分ノート','note'],['composition','InBody','graph'],['nutrition','食事と練習','graph'],['#ask','相談する','group']
 ];
 const pin=id=>pins.find(x=>x[0]===id);
 function keys(k,p=profile()){
  const custom=p?.pins?.[k],items=defaults[k].slice();
  if(Array.isArray(custom))return [...new Set([...custom.filter(pin),...items])].slice(0,3);
  if(pin(p?.fast)&&!items.includes(p.fast))items[2]=p.fast;

  return items;
 }
 function shortcut(k,omit=[]){
  const selected=[...new Set([...keys(k),...defaults[k],'#visit','splits','target','review'])].filter(id=>!omit.includes(id)).slice(0,3);
  return [...selected.map(pin),['hub','機能一覧','lab']];
 }
 function settings(body){
  const current=desk29.current(),p=profile()||{k:current,use:'practice',topic:0,fast:'auto'};
  const all=Object.fromEntries(sports.map(k=>[k,keys(k,p)]));
  let active=current,prior=null;
  const original=JSON.stringify(load(pk,null));
  body.innerHTML='<div id="p33"><div class="head39"><h2>ホームを編集</h2><button type="button" id="role39">使い方で選ぶ</button></div>'+deck36.editor(p)+'<p>競技ごとに、よく使う機能を左から3つ並べられます。</p>'+
    '<div class="p33tabs" role="group" aria-label="近道を編集する競技">'+sports.map((k,i)=>'<button type="button" data-tab33="'+k+'">'+names[i]+'</button>').join('')+'</div>'+
    '<div id="p33Pins"></div><div class="p33end"><small>4番目は「機能一覧」に固定</small><button type="button" class="link" id="p33Reset">この競技だけ戻す</button></div>'+
    '<div role="status" id="p33Status"></div><div class="p33main">'+select('meSport','よく使う競技',sports.map((x,i)=>[x,names[i]]),p.k)+select('meUse','使い方',options,p.use)+
    select('meTopic','読みたい論文',topics.map((x,i)=>[i,x]),p.topic)+'</div>'+
    '<div id="mePreview"></div><button type="button" class="btn main" id="meSave">ホームに反映</button><p id="meMsg" role="status"></p>'+
    '<details class="rPaper"><summary>設定のしくみ・初期化</summary><p>このブラウザだけに保存します。記録・会員設定は変更しません。途中の記録や計時、休養や曜日の予定を優先します。ホームのほかのボタンと重なる近道は別の機能で補います。InBodyなどの会員機能には会員連携が必要です。</p>'+
    go('#look','文字・配色・既存の近道')+'<button class="link" type="button" id="meClear">ホームの個人設定をすべて初期化</button></details></div>';
  const get=()=>({layout:$('d36layout').value,k:$('meSport').value,use:$('meUse').value,topic:+$('meTopic').value,fast:all[$('meSport').value][0],pins:all});
  function preview(){
   const a=get();
   $('mePreview').textContent='最初の操作　'+(a.use==='coach'?'コース別の出発時計':a.use==='analyze'?'前回と比べる':a.use==='record'?a.k==='hyrox'?'計時する':'記録を始める':tools[a.k][1]);
  }
  function render(message=''){
   body.querySelectorAll('[data-tab33]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab33===active)));
   const ordered=all[active],priority=defaults[active],choices=[...priority.map(pin),...pins.filter(x=>!priority.includes(x[0]))];
   $('p33Pins').innerHTML=ordered.map((id,i)=>{
    const arrows=[-1,1].map(d=>'<button type="button" data-shift33="'+i+':'+d+'" aria-label="'+pin(id)[1]+'を'+(d<0?'左':'右')+'へ移動"'+(ordered[i+d]?'':' disabled')+'>'+(d<0?'←':'→')+'</button>').join('');
    return '<div class="p33pin"><b>'+(i+1)+'</b><select id="'+(i===0?'meFast':'meFast'+(i+1))+'" data-pin33="'+i+'" aria-label="'+(i+1)+'番目の近道">'+choices.map(([v,label])=>'<option value="'+v+'"'+(v===id?' selected':'')+'>'+label+(path39.member(v)?'（会員）':'')+'</option>').join('')+'</select>'+arrows+'</div>';
   }).join('');
   $('p33Status').textContent=message;
  }
  $('p33Pins').onchange=e=>{
   if(!e.target.matches('[data-pin33]'))return;
   const i=+e.target.dataset.pin33,a=all[active],v=e.target.value,j=a.indexOf(v);
   if(j>=0)a[j]=a[i];
   a[i]=v;
   render(j>=0?'同じ機能があったので位置を入れ替えました。':'');
   $('p33Pins').querySelectorAll('select')[i].focus({preventScroll:true});
  };
  $('p33Pins').onclick=e=>{
   const b=e.target.closest('[data-shift33]');if(!b)return;
   const [i,d]=b.dataset.shift33.split(':').map(Number),a=all[active];
   [a[i],a[i+d]]=[a[i+d],a[i]];
   render(pin(a[i+d])[1]+'を'+(i+d+1)+'番目に移動しました。');
   $('p33Pins').querySelectorAll('select')[i+d].focus({preventScroll:true});
  };
  const edit=k=>{active=k;render()};
  body.querySelectorAll('[data-tab33]').forEach(b=>b.onclick=()=>edit(b.dataset.tab33));
  $('p33Reset').onclick=()=>{all[active]=defaults[active].slice();render('標準の3つに戻しました。')};
  $('meSport').onchange=()=>{if($('meSport').value!=='swim'&&$('meUse').value==='coach')$('meUse').value='practice';edit($('meSport').value);preview()};
  $('meUse').onchange=()=>{if($('meUse').value==='coach'){$('meSport').value='swim';edit('swim')}preview()};
  deck36.bindEditor();render();preview();
  const presetView=document.createElement('div');
  presetView.id='rolePicker39';presetView.hidden=true;body.append(presetView);
  const layouts=[
   ['筋トレを記録','gym','record','normal',['#note','lift','motion'],'重量と回数をすぐ入力'],
   ['筋トレを分析','gym','analyze','wide',['load','review','archive37'],'部位別の負荷や前回差を確認'],
   ['自分で泳ぐ','swim','record','normal',['splits','c35-launch-pulse','#swimmake'],'ラップ・テンポ・自作メニュー'],
   ['水泳を教える','swim','coach','normal',['#swimlab','c35-launch-random','rank'],'出欠と出発にすぐアクセス'],
   ['HYROXの練習','hyrox','record','normal',['target','split','#hyst'],'ランと種目の配分を確認'],
   ['大会を目指す','gym','practice','normal',['stage','#food','c35-launch-pose'],'日程・食事・ポージング']
  ];
  const cancel=()=>{
   presetView.hidden=true;$('p33').hidden=false;body.closest('dialog').scrollTop=0;
   $('role39').focus({preventScroll:true});
  };
  const preset=index=>{
   const [name,sport,use,layout,keys,desc]=layouts[index];
   presetView.innerHTML=`<div class="head39"><h2>使い方で選ぶ</h2><button type="button" id="cancel39">戻る</button></div>
    <div class="grid39">${layouts.map(([label],i)=>`<button type="button" data-role39="${i}" aria-pressed="${i===index}">${label}</button>`).join('')}</div>
    <div class="panel39" data-kind="${sport}"><small>配置例　／　${names[sports.indexOf(sport)]}</small><strong>${desc}</strong><div>${keys.map(k=>`<span>${desk29.ico(pin(k)[2])}${esc(pin(k)[1])}${path39.member(k)?'<em>会員</em>':''}</span>`).join('')}</div></div>
    <p>よく使う競技と使い方、表示量、選んだ競技の近道3つを変更します。ほかの競技の近道と読みたい論文はそのままです。</p>
    <button type="button" id="use39" class="btn main">この配置をもとに編集</button>
    <p>「ホームに反映」を押すまで保存されません。練習中や休養日はその予定が優先されます。</p>`;
   $('cancel39').onclick=cancel;
   presetView.querySelectorAll('[data-role39]').forEach(el=>el.onclick=()=>{preset(+el.dataset.role39);presetView.querySelector('[aria-pressed=true]').focus({preventScroll:true})});
   $('use39').onclick=()=>{
    const {k,use:u,layout:l}=get();
    prior={k,u,l,active,sport,pins:all[sport].slice()};
    $('meSport').value=sport;$('meUse').value=use;$('d36layout').value=layout;$('d36layout').onchange();
    active=sport;all[sport]=keys.slice();render(name+'の配置を選びました。');preview();cancel();
    $('undoRole39').hidden=false;
   };
  };
  const undo=document.createElement('button');undo.id='undoRole39';undo.type='button';undo.hidden=true;undo.textContent='配置を選ぶ前に戻す';
  $('p33Status').after(undo);
  undo.onclick=()=>{
   if(!prior)return;
   $('meSport').value=prior.k;$('meUse').value=prior.u;$('d36layout').value=prior.l;$('d36layout').onchange();
   active=prior.active;all[prior.sport]=prior.pins;render('選ぶ前に戻しました。');preview();prior=null;undo.hidden=true;
  };
  $('role39').onclick=()=>{
   const {k,use}=get();
   const best=layouts.findIndex(r=>r[1]===k&&r[2]===use);
   $('p33').hidden=true;presetView.hidden=false;preset(best>=0?best:layouts.findIndex(r=>r[1]===k));
   body.closest('dialog').scrollTop=0;presetView.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
  function apply(p){
   if(original!==JSON.stringify(load(pk,null))){$('meMsg').textContent='別の画面で設定が変わりました。閉じてから開き直してください。';$('meMsg').scrollIntoView({block:'nearest'});return}
   if(!keep(pk,p)){$('meMsg').textContent=NOSAVE;return}
   if(p)setMode(p.k);
   desk29.reset();drawToday();body.closest('dialog').close();
   if(view!=='home')location.hash='home';else scrollTo(0,0);
  }
  $('meSave').onclick=()=>apply(get());$('meClear').onclick=()=>apply(null);
 }
 // 表示日を含む連続56日間。競技別、同日複数回は1日として集計する。
 function rhythm(k,o){
  const {xs,hs,d}=o;
  const list=k==='hyrox'?hs:xs.filter(l=>l.k===(k==='gym'?'g':'s')&&isWork(l));
  const days=[...new Set(list.filter(l=>l.d>=d-55&&l.d<=d).map(l=>l.d))].sort((a,b)=>a-b);
  if(days.length<2)return '';
  const bins=Array(7).fill(0),labels=Array.from('月火水木金土日');
  days.forEach(day=>bins[day-monOf(day)]++);
  const gaps=days.slice(1).map((v,i)=>v-days[i]).sort((x,y)=>x-y);
  const gap=(gaps[Math.floor((gaps.length-1)/2)]+gaps[Math.floor(gaps.length/2)])/2;
  const peak=Math.max(...bins),hot=labels.filter((_,i)=>bins[i]===peak);
  const note=peak>=2&&hot.length<3?hot.join('・')+'曜に'+(hot.length>1?'各':'')+peak+'日':'記録の間隔 '+gap+'日';
  return '<details class="p33rhythm" data-rhythm33="'+k+'"><summary>'+names[sports.indexOf(k)]+'は8週間で'+days.length+'日 <small>'+note+'</small></summary><div class="p33bars">'+bins.map((n,i)=>'<div><span>'+n+'</span><i style="height:'+(n*4)+'px"></i><span>'+labels[i]+'</span></div>').join('')+'</div><p>'+dstr(d-55)+'〜'+dstr(d)+'。練習の記録日は中央値で'+gap+'日間隔。直近は'+(days.at(-1)===d?'今日':(d-days.at(-1))+'日前')+'。同じ日の複数回は1日で集計します。</p></details>';
 }
 function lead(k,active,primary,secondary){
  const p=profile(),feel=status();
  if(!active&&feel==='rest')return [go('rest','今日の調子を見る',''),go('week','週まとめ','')];
  if(!active&&feel==='light')return [`<button data-dc="quick:${k}:10">軽めに10分</button>`,go('rest','調子を変更','')];
  if(active||!p||p.k!==k)return [primary,secondary];
  if(p.use==='record')return [secondary,primary];
  if(p.use==='analyze')return [go('trial','前回と比べる',''),secondary];
  if(p.use==='coach')return [go('waves','一斉出発',''),go('#swimteam','名簿・出欠','')];
  return [primary,secondary];
 }
 function advice(k,fact){
  if(status()==='rest')return '今日は休養を選択中。記録だけでも大丈夫です。';
  if(status()==='light')return '今日は軽めを選択中。短い練習も選べます。';
  if(profile()?.use==='coach'&&k==='swim')return '人数とコースを設定し、出発順を確認。';
  const xs=efforts().filter(x=>x.k===k&&x.d<=today()).sort((a,b)=>b.d-a.d);
  return fact+(xs.length&&xs[0].d>=today()-3?' ／ '+dstr(xs[0].d)+' きつさ '+xs[0].r+'/10':'');
 }
 function paper(){
  const cat=topics[profile()?.topic];if(!cat||cat===topics[0])return '';
  const hits=PAPERS.filter(p=>p.cat===cat&&!p.sub&&p.sum);if(!hits.length)return '';
  const p=hits[today()%hits.length];
  return `<div class="rRead"><small>選んだ分野 ・ ${cat}</small><h3><button data-open="${esc(p.id)}">${esc(p.title)} ›</button></h3><p>${esc(p.sum)}</p>${go('topics','この分野をもっと読む','link')}</div>`;
 }
 const source=(id,t)=>`<a class="link" href="https://pubmed.ncbi.nlm.nih.gov/${id}/" target="_blank" rel="noopener noreferrer">${t} ↗</a>`;
 const hh=m=>Math.floor(m/60)+'時間'+(m%60?m%60+'分':'');
 function rest(body){
  const feels=[['','未選択'],['usual','普段どおり'],['good','好調'],['light','軽めにしたい'],['rest','休みたい']];
  body.innerHTML=`<h2>睡眠と今日の調子</h2><p>起きた日で記録します。今日の希望はホームの候補に反映されます。</p><label>起床日${dayInput('zzDay')}</label>
   <div class="stGrid"><label>就床<input type="time" id="zzBed"></label><label>起床<input type="time" id="zzWake"></label></div>
   <label>寝つくまで・途中で起きていた合計（分）<input id="zzAwake" type="number" inputmode="numeric" min="0" max="960" placeholder="分からなければ空欄"></label>
   <p id="zzCalc" role="status"></p>${select('zzFeel','練習はどうする？',feels,'')}
   <div class="stGrid"><button id="zzSave" class="btn main">記録する</button><button id="zzDelete" class="btn">この日を消す</button></div>
   <p id="zzMsg" role="status"></p><div id="zzHistory"></div>
   <details class="rPaper"><summary>数字の見方</summary><p>就床から起床までの時間は睡眠時間とは異なります。起きていた時間を入力した場合のみ、差を睡眠の目安として表示。日をまたぐ場合は前夜の就床として計算します。必要な睡眠には個人差があり、この数字では回復度を判定できません。</p>${source('33144349','アスリートの睡眠に関する専門家の見解')}</details>
   <div class="stGrid">${go('effort','練習のきつさ')}${go('topics','テーマ別に読む')}</div>${journalBox}`;
  $('pCSV').onclick=journal;
  const day=()=>parseDay('zzDay');
  const time=v=>{const [h,m]=v.split(':');return +h*60+ +m};
  function calc(){
   const bed=$('zzBed').value,wake=$('zzWake').value,a=$('zzAwake').value,feel=$('zzFeel').value,span=(time(wake)-time(bed)+1440)%1440;
   const valid=!!(bed&&wake&&span>0&&span<=1200&&Number.isInteger(+a)&&+a>=0&&+a<span&&!$('zzAwake').validity.badInput);
   const msg=valid?'就床 '+hh(span)+(a!==''?' ／ 推定睡眠 '+hh(span-Number(a)):''):bed||wake||a?'時刻と起きていた分数を確認してください':'希望だけでも記録できます。';
   $('zzCalc').textContent=msg;
   return valid||!bed&&!wake&&!a&&feel?{bed,wake,a,feel,span:valid?span:null}:null;
  }
  function show(){
   const store=diaries(),v=store[day()]||{};
   for(const [field,val] of Object.entries({zzBed:v.bed,zzWake:v.wake,zzAwake:v.a,zzFeel:day()===today()?status():v.feel}))$(field).value=val||'';
   $('zzDelete').disabled=!store[day()];calc();
   const rows=Array.from({length:14},(_,i)=>[today()-i,store[today()-i]]).filter(a=>a[1]);
   const spans=rows.filter(([d,x])=>d>today()-7&&Number.isFinite(x.span)).map(x=>x[1].span);
   $('zzHistory').innerHTML='<h3>最近14日</h3>'+(spans.length?'<p>直近7日で記録した'+spans.length+'日の平均就床時間　'+hh(Math.round(spans.reduce((a,b)=>a+b)/spans.length))+'</p>':'')+rows.map(([d,x])=>`<button class="pDay" data-zz="${d}"><span>${dstr(d)}</span><span>${x.span?hh(+x.span):'—'}</span><small>${feels.find(f=>f[0]===(d===today()?status():x.feel))?.[1]||''}</small></button>`).join('');
  }
  $('zzDay').onchange=()=>{$('zzMsg').textContent='';show()};body.oninput=calc;
  body.onclick=e=>{const d=e.target.closest('[data-zz]')?.dataset.zz;if(d){$('zzDay').value=stamp(+d);$('zzDay').onchange();body.closest('dialog').scrollTop=0}};
  function save(v){
   if(!validDay(day())||!v&&v!==false){$('zzMsg').textContent='日付、希望、時刻をご確認ください。';return}
   const m=diaries();if(v)m[day()]=v;else delete m[day()];
   if(day()===today()&&v&&!dayCoach.setFeeling(rates.indexOf(v.feel)))return;
   if(!keep(jk,m)){$('zzMsg').textContent=NOSAVE;return}
   show();drawToday();$('zzMsg').textContent=v?'この端末に保存しました。':'削除しました。';
  }
  $('zzSave').onclick=()=>save(calc());$('zzDelete').onclick=()=>{if(confirm('この日の睡眠記録を削除しますか？ ホームの調子設定は残ります。'))save(false)};show();
 }
 function effort(body){
  const k=desk29.current();
  body.innerHTML=`<h2>練習のきつさ</h2><p>練習後に、全体のきつさと休憩を含む時間を入力。1日に複数回残せます。トレ履歴と別のメモです。</p><label>練習日${dayInput('peDay')}</label>${select('peSport','競技',sports.map((x,i)=>[x,names[i]]),k)}
   <div class="stGrid"><label>練習時間（分）<input id="peMin" inputmode="numeric" type="number" min="1" max="600" placeholder="例 60"></label><div>${select('peR','きつさ（0〜10）',[['','選ぶ'],...Array.from({length:11},(_,i)=>[i,i+' '+({0:'安静',2:'楽',5:'きつい',7:'かなり',10:'最大'}[i]||'')])],'')}</div></div>
   <div id="peValue" class="stCard" aria-live="polite"></div><button class="btn main" id="peSave">1回分を追加</button><span id="peMsg" role="status"></span><div id="peHistory"></div>
   <details class="rPaper"><summary>計算方法と限界</summary><p>時間（分）× 主観的なきつさを、個人内の負荷の目安にします。単位は任意です。体調・競技で感覚は異なり、けがの予測や他人との順位には使えません。</p>${source('11708692','Foster ほかの練習負荷の研究')}</details>${go('rest','睡眠と調子')}${journalBox}`;
  $('pCSV').onclick=journal;
  let edit='',limit=30;
  function calc(){
   const t=+$('peMin').value,r=$('peR').value,d=parseDay('peDay'),ok=validDay(d)&&Number.isInteger(t)&&within(t,1,600)&&r!=='';
   $('peSave').disabled=!ok;$('peValue').textContent=ok?t+'分 × '+r+' ＝ '+t*+r+'（負荷の目安）':'分数ときつさから負荷を計算します';
   return ok?{id:edit||newId(),k:$('peSport').value,t,r:+r,d}:null;
  }
  function show(){
   const entries=efforts().sort((a,b)=>b.d-a.d),k=$('peSport').value;
   function span(n){
    const xs=entries.filter(x=>x.k===k&&x.d<=today()-n&&x.d>today()-n-7);
    return xs.length?xs.reduce((a,x)=>a+x.t*x.r,0)+'（'+xs.length+'回）':'未記録';
   }
   $('peHistory').innerHTML='<h3>'+names[sports.indexOf(k)]+'の合計</h3><p>直近7日 '+span(0)+' ／ 前の7日 '+span(7)+'</p><h3>全競技の履歴</h3>'+entries.slice(0,limit).map(x=>`<div class="pDay"><span>${dstr(x.d)} ${names[sports.indexOf(x.k)]}<br>${x.t}分 × ${x.r} ＝ ${x.t*x.r}</span><button class="link" data-peedit="${esc(x.id)}">編集</button><button class="link" data-pedel="${esc(x.id)}">削除</button></div>`).join('')+(entries.length>limit?'<button class="btn" id="peMore">次の30件も表示</button>':'');
  }
  function reset(){edit='';$('peMin').value='';$('peR').value='';$('peSave').textContent='1回分を追加';show();calc();drawToday()}
  body.oninput=()=>{$('peMsg').textContent='';calc()};$('peSport').onchange=show;
  body.onclick=e=>{
   if(e.target.id==='peMore'){limit+=30;show();return}
   const id=e.target.dataset.peedit,del=e.target.dataset.pedel;
   if(del&&confirm('この負荷メモだけ削除しますか？')){if(keep(lk,efforts().filter(x=>x.id!==del)))reset();else alert(NOSAVE)}
   if(!id)return;const x=efforts().find(x=>x.id===id);if(!x)return;
   edit=id;$('peDay').value=stamp(x.d);$('peMin').value=x.t;$('peR').value=x.r;$('peSport').value=x.k;$('peSave').textContent='編集を保存';$('peMsg').textContent='';calc();show();body.closest('dialog').scrollTop=0;
  };
  $('peSave').onclick=()=>{const v=calc();if(!v)return;if(!keep(lk,[...efforts().filter(x=>x.id!==edit),v]))return alert(NOSAVE);reset();$('peMsg').textContent=' 保存しました';};
  show();calc();
 }

 function topicsView(body){
  const cats=CAT_ORDER.filter(c=>c!=='その他'),cat=topics[profile()?.topic||1];
  body.innerHTML='<h2>テーマ別に読む</h2>'+select('pCat','分野',cats.map(c=>[c,c]),cat)+
   '<input id="pWord" type="search" placeholder="例　カフェイン、昼寝、回復" aria-label="分野内で探す"><div id="pResults"></div>';
  function paint(limit=10){
   const c=$('pCat').value,q=placeName($('pWord').value);
   const hits=PAPERS.filter(p=>p.cat===c&&!p.sub&&p.sum&&placeName(p.title+p.sum).includes(q));
   $('pResults').innerHTML=(c==='回復・睡眠'?go('rest','睡眠と調子を記録'):c==='サプリ'?'<p>競技者は成分の混入や禁止物質に注意。研究紹介は個人への摂取指示ではありません。 '+source('29540367','IOCの見解')+'</p>':'')+
    '<p>'+hits.length+'件の要約</p>'+hits.slice(0,limit).map(p=>`<details class="rPaper"><summary>${esc(p.title)}</summary><p>${esc(p.sum)}</p><div class="btns"><button class="link" data-open="${esc(p.id)}">解説を開く ›</button><button class="link" data-tools="learn38" data-seed38="${esc(p.id)}">見比べる</button></div></details>`).join('')+
    (hits.length>limit?'<button class="btn" id="pMore">続きの10件</button>':'');
   if($('pMore'))$('pMore').onclick=()=>paint(limit+10);
  }
  $('pCat').onchange=()=>{$('pWord').value='';paint()};$('pWord').oninput=()=>paint();paint();
 }
 function athletes(body){
  const xs=logs().filter(x=>x.d<=today()).sort((a,b)=>a.d-b.d);
  const cats=[...new Set(WORDS_.map(x=>x[0]))];
  const initial=desk29.current()==='swim'?'水泳':'';
  body.innerHTML='<h2>選手の練習例</h2><p>取材当時の内容を紹介します。種目を開くと、一般的な手順と自分の前回記録を確認できます。</p>'+
   select('pSport','分野',[['','すべて'],...cats.map(c=>[c,c])],initial)+
   '<input type="search" id="pWho" placeholder="選手名・種目名" aria-label="選手・練習を絞り込む"><div id="pAth"></div>'+go('#words','記事の出典と一覧');
  function moves(n){
   const f=LIB_OF.get(n)?.f,how=HOW[f],last=lastOf(n,xs);
   return '<details class="rPaper"><summary>'+esc(n)+'</summary>'+(how?'<b>一般的なやり方</b><ol>'+how.split('|').map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>':'')+
    (last?'<p>前回 '+dstr(last.d)+'　'+esc(setText(last.s,n))+'</p>':'<p>自分の記録はまだありません。</p>')+
    go('#moves','種目ずかん')+'</details>';
  }
  function paint(){
   const q=placeName($('pWho').value),c=$('pSport').value;
   const hits=WORDS_.filter(x=>(!c||x[0]===c)&&placeName(x.slice(0,7).flat().join(' ')).includes(q));
   $('pAth').innerHTML='<p>'+hits.length+'人</p>'+hits.map(([cat,n,who,when,from,ts,mv,src,u])=>`<details class="rPaper"><summary>${esc(n)}<br><small>${esc(who)}</small></summary>
    <p>${esc(when)}　${esc(from)}</p>${ts.map(t=>'<p>'+esc(t)+'</p>').join('')}
    <a href="${esc(u)}" target="_blank" rel="noopener noreferrer" class="link">${esc(src)} ↗</a>
    ${mv.length?'<p>関連する種目（本人のフォームを再現したものではありません）</p>'+mv.map(moves).join(''):''}</details>`).join('');
  }
  $('pWho').oninput=paint;$('pSport').onchange=paint;paint();
 }
 const goalKey='mp-next30';
 const goals=()=>{const v=load(goalKey,[]);return Array.isArray(v)?v.filter(x=>x&&typeof x.id==='string'&&Number.isInteger(x.r)&&x.r>0&&Number.isInteger(x.d)):[]};
 function sleepInsights(k,x){
  const logs=diaries();
  const a=x.rows.filter(([d])=>d>today()-84).map(([d,v])=>{
   const z=logs[d];
   return z&&Number.isFinite(z.span)&&z.a!==''&&Number.isInteger(+z.a)&&+z.a>=0&&+z.a<z.span?{d,v,m:z.span-Number(z.a)}:null;
  }).filter(Boolean);
  const m=a.map(row=>row.m).sort((p,q)=>p-q);
  const middle=Math.floor(m.length/2),median=m.length%2?m[middle]:(m[middle-1]+m[middle])/2;
  const group=(label,rows)=>{
   const mean=rows.reduce((s,z)=>s+z.v,0)/rows.length;
   return '<div class="stCard"><b>'+label+'</b>　'+rows.length+'日<br>平均 '+(k==='gym'?mean.toFixed(1)+'回':swT(mean))+'</div>';
  };
  const less=a.filter(r=>r.m<median),more=a.filter(r=>r.m>=median);
  return '<details class="rPaper"><summary>睡眠と比べる'+(a.length?' · '+a.length+'日':'')+'</summary>'+
   '<p>過去12週間で、起きた日の推定睡眠と同じ日のベストが両方ある日を使います。起きていた合計分数も入力してください。</p>'+
   (less.length>=3&&more.length>=3?
    '<p>あなたの推定睡眠の中央値 '+hh(Math.floor(median))+(median%1?'30秒':'')+'</p>'+group('中央値より短い日',less)+group('中央値以上の日',more):
    '<p>中央値より短い日と、それ以上の日がそれぞれ3日以上で平均を表示。現在 '+less.length+'日と'+more.length+'日です。</p>')+
    '<p>本人の入力に基づく集計です。調子や練習量、記録時期も違うため、睡眠の効果や必要な時間を判定することはできません。</p>'+
    go('rest','睡眠を記録する')+'</details>';
 }
 function journal(){
  const rows=diaries(),xs=efforts(),data=[['日付','就床','起床','覚醒合計（分）','推定睡眠（分）','競技','練習（分）','きつさ','時間×きつさ']];
  const ds=[...new Set([...Object.keys(rows).map(Number),...xs.map(x=>x.d)])].filter(d=>Number.isInteger(d)&&d>=0&&d<=today()).sort((a,b)=>a-b);
  const clock=t=>/^\d\d:\d\d$/.test(t)?t:'';
  ds.forEach(d=>{
   const v=rows[d],acts=xs.filter(x=>x.d===d);
   const awake=v&&Number.isInteger(+v.a)&&v.a!==''?Number(v.a):'';
   (acts.length?acts:[null]).forEach((x,i)=>data.push([stamp(d),...(!i&&v?[clock(v.bed),clock(v.wake),awake,awake!==''&&Number.isFinite(v.span)?v.span-awake:'']:['','','','']),...(x?[names[sports.indexOf(x.k)],Number(x.t),Number(x.r),x.t*x.r]:['','','',''])]));
  });
  if(data.length===1)return alert('記録がまだありません。');
  const uri=URL.createObjectURL(new Blob(['\ufeff'+data.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=uri;a.download='トレーニングと睡眠-'+stamp(today())+'.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(uri),60000);
 }
 const journalBox='<details class="rPaper"><summary>自分用の控えを保存</summary><p>睡眠の時刻と練習のきつさをCSVで保存できます。端末に残るファイルなので共有に注意してください。通常の引き継ぎコードには含まれません。CSVからの復元機能はありません。</p><button class="btn" id="pCSV">表をダウンロード</button></details>';

 function nextUI(host,k,x){
  if(k!=='gym'){
   host.innerHTML=k==='swim'?go('splits','区間ごとに比べる'):go('split','種目別に比べる');
   return;
  }
  const [n,w]=JSON.parse(x.id),[d,r]=x.rows[0],old=goals().find(a=>a.id===x.id);
  const mark=t=>esc(n)+'　'+(w?w+'kg × ':'')+t+'回';
  const loop=()=>nextUI(host,k,x);
  function change(v){
   const others=goals().filter(a=>a.id!==x.id);
   if(!keep(goalKey,v?[v,...others]:others))return alert(NOSAVE);
   loop();drawToday();
  }
  const feel=status(),easy=dayCoach.model().plan==='rest'||feel==='light'||feel==='rest'||[1,4].includes(dayCoach.model().note.f);
  const pending=old&&d<=old.d;
  host.innerHTML=(old?`<div class="stCard"><small>${dstr(old.d)}に決めた目標</small><h3>${mark(old.r)}</h3>
    ${pending?'翌日以降の記録と比べます。':'最新の記録　'+(r===old.r?'目標と同じ':r>old.r?'目標より'+(r-old.r)+'回多い':'目標まであと'+(old.r-r)+'回')}
    <div class="stGrid">${draft()?go('#log','記録に戻る'):pending&&!easy?'<button class="btn main" id="pnLog">この種目を記録</button>':''}
    <button class="link" id="pnDrop">目標だけ消す</button></div></div>`:'')+
    `<details class="rPaper"><summary>${pending?'目標を見直す':'次の練習を決める'}</summary>
    <p>${dstr(d)}のベスト　${mark(r)}</p>${select('pnFeel','そのセットの余裕は？',[['','選んでください'],['steady','フォームを保ち、あと2回以上できた'],['hard','余裕が少ない・不明'],['pain','痛み・違和感がある']],'')}
    <div role="status" id="pnOut"></div><small>目標は同じ条件を想定した目安。限界まで行う必要はありません。</small></details>`;
  if(old)$('pnDrop').onclick=()=>change(null);
  if($('pnLog'))$('pnLog').onclick=()=>{
   if(draft()){alert('作成中の記録があります。記録画面から再開できます。');return}
   if(dayCoach.model().busy)return alert('進行中の計時を先に終了してください。');
   host.closest('dialog').close();
   startLog('目標 '+(w?w+'kg × ':'')+old.r+'回',[[n,1,old.r,restOf(n),['n']]]);
  };
  $('pnFeel').onchange=()=>{
   const f=$('pnFeel').value,el=$('pnOut'),plus=!easy&&f==='steady'&&r<15&&d>=today()-21;
   if(!f||f==='pain'||easy){
    el.textContent=!f?'':f==='pain'?'痛みのある動作は中止し、続く場合は医療者に相談しましょう。':'軽め・休みの希望を優先し、今日は目標を増やしません。';return;
   }
   const v=plus?r+1:r;
   el.innerHTML='<p>'+(plus?'同じ重量で、余裕があれば1回だけ増やす案':'まずは同じ条件を目安にする案')+'</p><b>'+mark(v)+'</b><p>その日の調子に応じて減らしてください。直近21日以内・15回未満のときだけ増やす案を表示します。これはアプリ独自のルールです。</p><button id="pnSave" class="btn main">次の目標に保存</button>';
   $('pnSave').onclick=()=>change({id:x.id,d:today(),r:v});
  };
 }
 return {sleepInsights,lead,advice,settings,shortcut,rhythm,paper,rest,effort,topics:topicsView,athletes,nextUI,status,goal:()=>goals()[0]};
})();
