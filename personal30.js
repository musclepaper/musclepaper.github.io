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
 // 競技別の近道3個は履歴・ストーリーと同じ列に表示。機能一覧は下の「ぜんぶ」。
 const defaults={gym:['#note','motion','#visit'],swim:['#swimlab','#swimteam','motion'],hyrox:['target','#hyst','motion']};
 const pins=[
  ['sequence72','履歴から組む','note'],['week72','7日一覧','book'],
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
  return selected.map(pin);
 }
 const blocks72=[['result','上部に前回の比較を表示'],['share','ストーリーの近道'],['read','練習ツールと研究の欄']];
 const show72=(id,p=profile())=>p?.show72?.[id]!==false;
 function settings(body){
  const current=desk29.current(),p=profile()||{k:current,use:'practice',topic:0,fast:'auto'};
  const all=Object.fromEntries(sports.map(k=>[k,keys(k,p)]));
  let active=current,prior=null;
  const original=JSON.stringify(load(pk,null));
  body.innerHTML='<div id="p33"><div class="head39"><h2>ホームを編集</h2><button type="button" id="role39">使い方で選ぶ</button></div><button type="button" class="open47" data-tools="home47">マイホーム<small>大きいボタンを自分で配置　›</small></button>'+deck36.editor(p)+
    '<details id="options72"><summary>表示する項目を選ぶ</summary>'+blocks72.map(([id,t])=>'<label><input type="checkbox" id="show72'+id+'" '+(show72(id,p)?'checked':'')+'>'+t+'</label>').join('')+
    '<small>通常ホームの3競技に共通です。下メニューやマイホームの配置は変えません。</small></details><p>競技別の近道を3つ選べます。</p>'+
    '<div class="p33tabs" role="group" aria-label="近道を編集する競技">'+sports.map((k,i)=>'<button type="button" data-tab33="'+k+'">'+names[i]+'</button>').join('')+'</div>'+
    '<div id="p33Pins"></div><div class="p33end"><small>履歴・ストーリーは下メニューと重複せず表示</small><button type="button" class="link" id="p33Reset">この競技だけ戻す</button></div>'+
    '<div role="status" id="p33Status"></div><div class="p33main">'+select('meSport','よく使う競技',sports.map((x,i)=>[x,names[i]]),p.k)+select('meUse','使い方',options,p.use)+
    select('meTopic','読みたい論文',topics.map((x,i)=>[i,x]),p.topic)+'</div>'+
    '<div id="mePreview"></div><button type="button" class="btn main" id="meSave">ホームに反映</button><p id="meMsg" role="status"></p>'+
    '<details class="rPaper"><summary>設定のしくみ・初期化</summary><p>このブラウザだけに保存します。記録・会員設定は変更しません。途中の記録や計時、休養や曜日の予定を優先します。ホームのほかのボタンと重なる近道は別の機能で補います。InBodyなどの会員機能には会員連携が必要です。</p>'+
    go('#look','文字・配色・既存の近道')+'<button class="link" type="button" id="meClear">通常ホームの設定を初期化</button></details></div>';
  const get=()=>({show72:Object.fromEntries(blocks72.map(([id])=>[id,$('show72'+id).checked])),layout:$('d36layout').value,k:$('meSport').value,use:$('meUse').value,topic:+$('meTopic').value,fast:all[$('meSport').value][0],pins:all});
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

 // 睡眠の集計は起床日が基準。時刻だけの記録は推定睡眠の母数に含めない。
 const clock40=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v)?+v.slice(0,2)*60+ +v.slice(3):null;
 const mins40=(v,max=1440)=>typeof v==='number'||typeof v==='string'&&/^\d+$/.test(v)?Number.isInteger(+v)&&+v>=0&&+v<=max?+v:null:null;
 function night40(v){
  const b=clock40(v?.bed),w=clock40(v?.wake),a=mins40(v?.a),span=b!==null&&w!==null?(w-b+1440)%1440:0;
  if(!span||span>1200)return {span:null,sleep:null,awake:null};
  return {span,sleep:a!==null&&a<span?span-a:null,awake:a!==null&&a<span?a:null,bed:b>w?b-1440:b,wake:w};
 }
 let draft40=null;
 function rest(body,anchor){
  const feels=[['','未選択'],['usual','普段どおり'],['good','好調'],['light','軽めにしたい'],['rest','休みたい']];
  const tab=(k,l)=>'<button type="button" data-z40="'+k+'">'+l+'</button>';
  const num=(id,l,ph,max=1199)=>'<label>'+l+'<input type="number" inputmode="numeric" id="zz'+id+'" min="0" max="'+max+'" step="1" placeholder="'+ph+'"></label>';
  const check=(id,l)=>'<label class="zcheck"><input id="zz'+id+'" type="checkbox">'+l+'</label>';
  const options=xs=>xs.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('');
  body.innerHTML='<style>'+
   '#stBody #zz40{display:grid;gap:10px;padding-top:12px;font-size:14px;line-height:1.5;font-variant-numeric:tabular-nums;color:#17343c;overflow-wrap:anywhere}#zz40 *{min-width:0;box-sizing:border-box}#zz40 [hidden]{display:none!important}#stBody #zz40 :is(p,h2,h3,label,small){margin:0;line-height:1.46}#zz40 h2{font-size:19px}#zz40 h3{font-size:16px}#zz40 small{display:block;font-size:12.5px;color:#4b626a}'+
   '#zz40 .zstack{display:grid;gap:10px}#zz40 .zrow{display:flex;align-items:center;gap:7px;justify-content:space-between}#zz40 .zgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#zz40 .zbox{background:white;padding:11px;border-radius:14px;border:1px solid #dbe5e6;display:grid;gap:8px}'+
   '#stBody #zz40 :is(input,select,button){border:1px solid #c1d2d6;border-radius:10px;min-height:43px;max-width:100%;background:#fff;color:#193e47;margin:0;font:inherit;padding:7px;line-height:1.35}#stBody #zz40 :is(input,select){font-size:16px;display:block;margin-top:3px;width:100%}#stBody #zz40 button{cursor:pointer;touch-action:manipulation;font-weight:700}#stBody #zz40 button:disabled{opacity:.5;cursor:default}#stBody #zz40 button.main,#stBody #zz40 [aria-pressed=true]{background:#006b62;color:white;border-color:#006b62}'+
   '#stBody #zz40 .zcheck{display:flex;align-items:center;gap:8px;min-height:40px;cursor:pointer}#stBody #zz40 .zcheck input{width:21px;height:21px;min-height:0;flex:none;margin:0;accent-color:#006b62}#stBody #zz40 input:disabled{background:#f2f5f6}#stBody #zz40 .znav{display:grid;grid-template-columns:1fr 1fr 1.4fr;gap:5px}#stBody #zz40 .zdate{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:5px}#stBody #zz40 .zdate input{margin:0}'+
   '#zz40 .zhero{background:#173a51;padding:13px;border-radius:15px;color:#fff;display:grid;gap:6px}#zz40 .zhero b{font-size:22px;color:#c3fbdf;line-height:1.3}#zz40 .zhero small{color:#d0e8ef}#zz40 .zhero strong{color:#fff;font-size:16px}#zz40 .zhero .zgrid>span{display:grid;gap:3px;align-content:start}#zz40 .zmark{display:flex;height:10px;background:#a6bdd2;border-radius:9px;overflow:hidden}#zz40 .zmark i{background:#69dfbc}'+
   '#zz40 #zzMsg,#zz40 .zwarn{color:#784100;font-weight:600}#zz40 #zzMsg:empty{display:none}#zz40 summary{font-weight:bold;min-height:38px;padding:8px 0}#zz40 details[open]>summary{margin-bottom:6px}#zz40 .zsave{position:sticky;bottom:0;background:#fafbf9;z-index:3;padding:5px 0 max(4px,env(safe-area-inset-bottom));display:grid;gap:5px;border-top:1px solid #dbe4e6}#zz40 .zrecord{display:grid;width:100%;text-align:left;gap:3px;border:1px solid #dae6e7;background:white}#zz40 .zrecord small{font-weight:400}#zz40 .zbar{display:block;height:9px;border-radius:6px;background:#e2eaee;overflow:hidden}#zz40 .zbar i{height:100%;display:block;background:#117e74}'+
   '#zz40 .zgraph{display:flex;gap:4px;height:90px;align-items:flex-end;padding:0 0 1px;border-bottom:1px solid #b8cbd0}#zz40 .zgraph span{display:block;flex:1;background:#c7d8e2;border-radius:4px 4px 0 0;position:relative;overflow:hidden}#zz40 .zgraph i{display:block;position:absolute;bottom:0;left:0;width:100%;background:#007f74;border-radius:4px 4px 0 0}#zz40 .zgraph span.miss{background:#aebfc7;height:2px}'+
   '@media(max-width:360px){#stBody #zz40{font-size:13px}#stBody #zz40 .zbox{padding:8px}#stBody #zz40 :is(input,select,button){padding:6px 5px}#zz40 .zhero b{font-size:18px}#zz40 .zhero{padding:10px}#zz40 .zhero strong{font-size:15px}#zz40 .zgrid{gap:5px}}'+
   '</style><div id="zz40">'+
   '<div class="zrow"><h2>睡眠と休養</h2><small>起きた日で記録</small></div>'+
   '<div class="znav">'+tab('entry','記録')+tab('trend','推移')+tab('compare','練習と比較')+'</div>'+
   '<div id="zzInput" class="zstack">'+
    '<div id="zzDraft" class="zbox" hidden></div>'+
    '<div class="zrow"><label for="zzDay"><b>起床日</b> <span id="zzState"></span></label>'+tab('restJump','休養・希望へ')+tab('today','今日')+'</div>'+
    '<div class="zdate">'+tab('prev','前日')+dayInput('zzDay')+tab('next','翌日')+'</div>'+
    '<div id="zzSpanBox58"><button type="button" id="zzSpan58">睡眠の時間割</button><small id="zzNote58"></small><button type="button" id="zzUnlink58" hidden>内訳だけ外す</button></div>'+
    '<div class="zbox"><div class="zgrid"><label>就床<input type="time" id="zzBed"></label><label>起床<input type="time" id="zzWake"></label></div>'+
    '<div class="zgrid">'+tab('last','前の時刻を使う')+tab('now','今起きた')+'</div>'+
    num('Awake','寝つくまでと途中に起きていた合計（分）','不明なら空欄')+
    check('Split','寝つくまでと途中を分けて入力')+
    '<div id="zzParts" class="zgrid" hidden>'+num('Fall','寝つくまで（分）','分')+num('Middle','途中（分）','分')+'</div></div>'+
    '<div id="zzCalc" class="zhero" aria-live="polite"></div>'+
    '<div class="zbox">'+check('Rest','この日は休養した（練習なし）')+'<small id="zzActivity"></small>'+
    '<label>練習の希望<select id="zzFeel">'+options(feels)+'</select></label><small>今日の希望はホームと共通です。休養の実績とは別に残します。</small>'+
    '<details id="zzExtras"><summary>昼寝を記録する</summary>'+num('Nap','この日の昼寝合計（分）','任意',1439)+'<small>上の睡眠時間には足しません。</small></details></div>'+
    '<details><summary>この日の記録を管理</summary><button id="zzDelete" type="button">この日の記録を削除</button><small>ホームの希望と練習記録は残ります。</small></details>'+
    '<div class="zsave"><div id="zzMsg" role="status"></div><div class="zgrid"><button id="zzSave" class="main" type="button">記録する</button>'+tab('reset','入力を戻す')+'</div></div></div>'+
    '<div id="zzReport" class="zstack" hidden><button type="button" data-tools="rhythm43" id="zzRhythm">生活の週間表　食事と重ねる ›</button><div class="znav">'+tab('7','7日')+tab('14','14日')+tab('28','28日')+'</div>'+
    '<div class="zrow">'+tab('older','前へ')+'<b id="zzDates"></b>'+tab('newer','次へ')+'</div><div class="zrow">'+tab('anchor','起床日まで')+tab('recent','直近に戻す')+'</div>'+
    '<div id="zzTrend" class="zstack"><div id="zzStats" class="zstack"></div>'+
    '<label>日ごとの記録<select id="zzFilter">'+options([['all','全ての日'],['sleep','推定睡眠あり'],['bed','時刻のみ'],['rest','休養を記録'],['gap','睡眠時刻なし'],['woke58','中断の時間帯あり'],['nap58','仮眠の時間帯あり']])+'</select></label><div id="zzHistory" class="zstack"></div></div>'+
    '<div id="zzCompare" class="zstack"><label>練習の種類<select id="zzSport">'+options([['all','全競技'],...sports.map((k,i)=>[k,names[i]])])+'</select></label>'+
    '<label>比べる睡眠<select id="zzSide">'+options([['before','練習日の起床分'],['after','練習翌日の起床分']])+'</select></label><div id="zzGroups" class="zstack"></div></div></div>'+
    '<details class="rPaper"><summary>数字の見方</summary><p>就床から起床までの長さと、実際に眠った時間は異なります。起きていた分数が分かる日だけ差を推定睡眠として表示します。0分は入力済み、空欄は不明です。1起床日につき1組の時刻を扱い、日付変更や時差の補正は行いません。必要な睡眠時間や回復度は判定しません。</p>'+source('33144349','アスリートの睡眠に関する専門家の見解')+'</details>'+
    '<div class="stGrid">'+go('effort','練習のきつさ')+go('topics','テーマ別に読む')+'</div>'+journalBox+'</div>';
  $('pCSV').onclick=journal;
  const el=k=>$('zz'+k),control=k=>body.querySelector('[data-z40="'+k+'"]'),say=s=>el('Msg').textContent=s;
  const text=(k,s)=>{el(k).textContent=s};
  const val=k=>el(k).value;
  const fields=['Bed','Wake','Awake','Fall','Middle','Nap','Feel','Split','Rest'];
  const read=()=>({...Object.fromEntries(fields.map(k=>[k,el(k).type==='checkbox'?el(k).checked:val(k)])),timeline58:spans58});
  const duration=m=>Number.isFinite(m)?(m<60?m+'分':hh(m)):'—';
  const count=(xs,k)=>xs.filter(x=>Number.isFinite(x[k]));
  const avg=(xs,k)=>{const a=count(xs,k);return a.length?Math.round(a.reduce((s,x)=>s+x[k],0)/a.length):null};
  const median=(xs,k)=>{const a=count(xs,k).map(x=>x[k]).sort((a,b)=>a-b);return a.length?Math.round((a[(a.length-1)>>1]+a[a.length>>1])/2):null};
  const date=d=>stamp(d).slice(5).replace('-','/');
  const clock=m=>{const x=(m+1440)%1440;return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')};
  const minus=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)?(a===b?'差なし':(a>b?'＋':'−')+Math.abs(a-b)+'分'):'比較なし';
  let selected=validDay(anchor)?anchor:today(),end=selected,n=14,page='entry',limit=7,initial='',version='',home='',dirty=false,manual='';
  function active(){
   const map=new Map();
   const add=(d,k)=>{
    if(!Number.isInteger(d)||d>today())return;
    if(!map.has(d))map.set(d,new Set());
    map.get(d).add(k);
   };
   logs().filter(isWork).forEach(x=>add(x.d,x.k==='g'?'gym':'swim'));
   hyLogs().forEach(x=>add(x.d,'hyrox'));
   efforts().forEach(x=>add(x.d,x.k));
   return map;
  }
  const labels=a=>[...a].map(k=>names[sports.indexOf(k)]).join('・');
  let activity=active();
  // 時間帯は起床日を基準に扱う。時刻を持たない従来の合計は、時間帯が明示された項目だけ置き換える。
  let spans58=null;
  const blank58=()=>({a:[],n:[],noA:false,noN:false});
  const used58=s=>!!s&&(s.a.length||s.n.length||s.noA||s.noN);
  const shape58=s=>s&&typeof s.noA==='boolean'&&typeof s.noN==='boolean'&&['a','n'].every(k=>Array.isArray(s[k])&&s[k].length<=12&&s[k].every(v=>Array.isArray(v)&&v.length===2&&v.every(t=>clock40(t)!==null)))&&!(s.noA&&s.a.length||s.noN&&s.n.length);
  const range58=(start,end)=>({start,end,length:end-start});
  const overlap58=(a,b)=>a.start<b.end&&b.start<a.end;
  const nap58=x=>{const w=clock40(x[1]),b=clock40(x[0]);return range58(b>w?b-1440:b,w)};
  const label58=m=>(m<0?'前日 ':'')+clock(m);
  const sum58=xs=>xs.reduce((s,v)=>s+v.length,0);
  const intersects58=(d,z,naps,data)=>{
   // 前日の起床分の仮眠、翌日分の前日就床も、時刻が入力されている範囲だけ照合。
   const own=naps.slice();if(z.span)own.push(range58(z.bed,z.wake));
   for(const i of [-1,1]){
    const item=data[d+i];if(!item)continue;
    const night=night40(item),x=shape58(item.timeline58)?item.timeline58.n.map(nap58):[];
    if(night.span)x.push(range58(night.bed,night.wake));
    if(x.some(v=>own.some(y=>overlap58(y,range58(v.start+1440*i,v.end+1440*i)))))return date(d+i)+'の就床または仮眠と重なっています。時刻を確認してください。'
   }
   return ''
  };
  function check58(s,d,v,stored=false,days=diaries()){
   if(!shape58(s))return {error:stored?'保存した時間帯を確認できません。内訳を外すまで上書きしません。':'開始と終了をすべて入力してください。'};
   const z=night40(v),sleep=s.a.length>0||s.noA,doNap=s.n.length>0||s.noN;
   if((v.bed||v.wake||sleep)&&!z.span)return {error:'就床・起床を両方入力してください。同じ時刻や20時間を超える範囲は使えません。'};
   const fall=mins40(v.fall40,1199);
   if(sleep&&(fall===null||fall>=z.span))return {error:'寝つくまでの分数を入れてください。すぐ眠った場合は0分です。'};
   const breaks=s.a.map(([a,b])=>{
    const start=z.bed+(clock40(a)-z.bed+1440)%1440;
    return range58(start,start+(clock40(b)-clock40(a)+1440)%1440)
   }).sort((a,b)=>a.start-b.start);
   const naps=s.n.map(nap58).sort((a,b)=>a.start-b.start);
   if([...breaks,...naps].some(x=>!x.length))return {error:'開始と終了が同じ時間帯があります。'};
   if(breaks.some(x=>x.start<z.bed+fall||x.end>z.wake))return {error:'起きていた時間は寝ついた後から起床までの範囲に入れてください。'};
   if(breaks.some((x,i)=>i&&overlap58(x,breaks[i-1])))return {error:'起きていた時間帯が重なっています。'};
   if(naps.some((x,i)=>i&&overlap58(x,naps[i-1])))return {error:'仮眠の時間帯が重なっています。'};
   if(z.span&&naps.some(x=>overlap58(x,range58(z.bed,z.wake))))return {error:'仮眠が就床から起床までの時間帯と重なっています。'};
   const middle=sum58(breaks),nap=sum58(naps);
   if(nap>1439)return {error:'仮眠の合計は1439分までです。'};
   if(sleep&&fall+middle>=z.span)return {error:'起きていた時間の合計が就床時間以上です。'};
   if(stored&&(sleep&&(z.awake!==fall+middle||v.middle40!==middle)||doNap&&v.nap40!==nap))return {error:'合計と時間割が一致しません。時間割を修正するか、内訳を外してください。'};
   const check=intersects58(d,z,naps,days);if(check)return {error:check};
   const blocks=[];
   if(sleep){
    let start=z.bed+fall;
    for(const x of breaks){if(x.start>start)blocks.push(range58(start,x.start));start=x.end}
    if(z.wake>start)blocks.push(range58(start,z.wake))
   }
   return {z,breaks,naps,fall,middle,nap,blocks,sleep,doNap,estimate:sleep?z.span-fall-middle:z.sleep}
  }
  function update58(result,d){
   const s=spans58;
   el('Unlink58').hidden=!s;
   if(!s){
    text('Note58','');text('Span58','睡眠の時間割　中断・仮眠を時刻で入力 ›');
    return ''
   }
   const z=check58(s,d,result,true);
   text('Span58','睡眠の時間割を確認・修正 ›');
   text('Note58',z.error||[z.sleep?'中断 '+s.a.length+'件 ／ 最長の区間 '+duration(Math.max(...z.blocks.map(x=>x.length))):'',z.doNap?'仮眠 '+s.n.length+'件 ／ '+duration(z.nap):''].filter(Boolean).join('　'));
   if(!z.error)result.timeline58=s;
   return z.error||''
  }
  function open58(){
   if(spans58&&!shape58(spans58))return say('時間帯が読み取れません。合計を残すには「内訳だけ外す」を選び、内容を確認してください。');
   if(!validDay(selected)||parseDay('zzDay')!==selected)return say('起床日を確認してください。');
   const dlg=localPane35('sleep58','睡眠の時間割');if(!dlg)return;
   const {el:dialog,root,q,close}=dlg,g=k=>q('z58'+k);
   const d=selected,prior=read(),data=JSON.parse(JSON.stringify(spans58||blank58()));
   let bed=prior.Bed,wake=prior.Wake,fall=prior.Split?prior.Fall:'',pending=false,lastRemoved=null;
   const b=(k,t,c='',off=false)=>'<button type="button" class="'+c+'" data-sleep58="'+k+'" '+(off?'disabled':'')+'>'+t+'</button>';
   const point=(k,l,t)=>'<label>'+l+'<input type="time" id="z58'+k+'" value="'+t+'"></label>';
   const pair=(a,b)=>'<div class="pair58">'+a+b+'</div>';
   const label=k=>k==='a'?'中断':'仮眠',none=k=>k==='a'?'noA':'noN';
   const edited=()=>{pending=true;preview()};
   const quit=()=>!pending||confirm('入力欄に反映していない時間帯を破棄しますか？');
   dialog.querySelector('[data-close35]').onclick=()=>{if(quit())close()};
   dialog.oncancel=e=>{if(!quit())e.preventDefault()};
   function section(k){
    const a=data[k],night=k==='a',l=label(k);
    return '<section class="sleepbox58"><div class="line58"><b>'+l+' '+a.length+'件</b>'+b('add:'+k,'＋ '+l, 'add58',a.length>=12)+'</div>'+
     (night?'<small>起きていた時間を入力します。日付は就床と起床から決まります。</small>':'<small>仮眠は終わった日で記録。上の推定睡眠とは別に集計します。</small>')+
     (night&&(a.length||data.noA)?'<label>寝つくまで（分）<input type="text" inputmode="numeric" id="z58Fall" maxlength="4" value="'+esc(fall)+'" placeholder="すぐ眠った場合は0"></label>':'')+
     a.map(([s,e],i)=>'<div class="band58">'+pair(point(k+i+'s',night?'起きた':'開始',s),point(k+i+'e',night?'寝直した':'終了',e))+'<div class="line58"><small id="z58'+k+i+'length"></small>'+b('del:'+k+':'+i,'外す')+'</div></div>').join('')+
     (!a.length?'<label class="none58"><input type="checkbox" id="z58'+none(k)+'" '+(data[none(k)]?'checked':'')+'>'+l+'なしを記録</label>':'')+'</section>'
   }
   function paint(focus){
    const y=dialog.scrollTop;
    root.innerHTML='<small>起床日 '+stamp(d)+' ・ 時間帯は各12件まで</small>'+
     pair(point('Bed','就床',bed),point('Wake','起床',wake))+
     '<div id="z58Summary" aria-live="polite"></div>'+section('a')+section('n')+
     (lastRemoved?b('undo','外した時間帯を戻す'):'')+
     '<small>各欄を空のまま「なし」も選ばなければ、元の合計を残します。反映後、通常の「記録する」または「更新する」で保存します。</small>'+
     '<div class="dock58"><div id="z58Error" role="status"></div>'+b('apply','入力欄に反映','primary35')+'</div>';
    preview();dialog.scrollTop=y;
    if(focus)g(focus)?.scrollIntoView({block:'center'})
   }
   function pull(){
    bed=g('Bed').value;wake=g('Wake').value;
    if(g('Fall'))fall=g('Fall').value.normalize('NFKC').trim();
    for(const k of ['a','n']){
     if(g(none(k)))data[none(k)]=g(none(k)).checked;
     data[k]=data[k].map((x,i)=>[g(k+i+'s').value,g(k+i+'e').value])
    }
   }
   function preview(){
    const z=check58(data,d,{bed,wake,fall40:fall,a:prior.Awake});
    const line=(a,b)=>'<div class="line58"><span>'+a+'</span><b>'+b+'</b></div>';
    for(const k of ['a','n'])data[k].forEach(([s,e],i)=>{
     const n=(clock40(e)-clock40(s)+1440)%1440;
     g(k+i+'length').textContent=s&&e&&n?duration(n)+(s>e?' ・ 日付またぎ':''):'時刻を確認'
    });
    if(g('Bed').validity.badInput||g('Wake').validity.badInput)z.error='就床と起床の時刻を確認してください。';
    const error=z.error||(!used58(data)&&!spans58&&bed===prior.Bed&&wake===prior.Wake?'中断・仮眠の時間帯か「なし」を選んでください。':'');
    g('Error').textContent=error;
    root.querySelector('[data-sleep58="apply"]').disabled=!!error;
    if(z.error){g('Summary').innerHTML='';return z}
    const nap=z.doNap?z.nap:mins40(prior.Nap,1439);
    const bands=z.blocks.map(x=>'<i style="left:'+((x.start-z.z.bed)*100/z.z.span)+'%;width:'+(x.length*100/z.z.span)+'%"></i>').join('');
    g('Summary').innerHTML='<div class="summary58">'+
     (z.z.span?line((z.z.bed<0?'前日 ':'')+bed+' → '+wake,'就床 '+duration(z.z.span)):'')+
     line('推定睡眠',duration(z.estimate))+line('仮眠の合計',duration(nap))+
     (z.estimate!==null&&nap!==null?line('起床日分の合計',duration(z.estimate+nap)):'')+
     (z.sleep?'<div class="track58" aria-hidden="true">'+bands+'</div><small>緑は睡眠区間 ・ 寝つくまで '+duration(z.fall)+' ／ 中断 '+duration(z.middle)+'</small>':'')+'</div>'+
     (z.sleep?'<details><summary>睡眠の区間　'+z.blocks.length+'回 ・ 最長 '+duration(Math.max(...z.blocks.map(x=>x.length)))+'</summary>'+z.blocks.map(x=>line(label58(x.start)+' → '+label58(x.end),duration(x.length))).join('')+'</details>':'');
    return z
   }
   function apply(){
    pull();const z=preview();
    if(z.error||root.querySelector('[data-sleep58="apply"]').disabled)return;
    if(!body.contains(el('Day'))||selected!==d||parseDay('zzDay')!==d||signature(diaries(),d)!==version||JSON.stringify(prior)!==JSON.stringify(read())){
     g('Error').textContent='記録か入力が別の画面で変わりました。反映せずに止めました。閉じて「再読み込み」を押してください。';
     if(control('reset')){control('reset').disabled=false;control('reset').textContent='再読み込み'}
     return
    }
    const next={...prior,Bed:bed,Wake:wake,timeline58:used58(data)?data:null};
    if(z.sleep)Object.assign(next,{Split:true,Fall:String(z.fall),Middle:String(z.middle),Awake:String(z.fall+z.middle)});
    if(z.doNap)next.Nap=String(z.nap);
    const diff=[['Awake','起きていた合計'],['Nap','昼寝']].filter(([k])=>prior[k]!==''&&prior[k]!==next[k]).map(([k,l])=>l+' '+prior[k]+'分 → '+next[k]+'分');
    if(diff.length&&!confirm(diff.join('\n')+'\n元の合計に足さず、入力欄の数字を置き換えますか？'))return;
    fieldsTo(next);el('Extras').open=!!next.Nap;changed();
    if(dirty)say('時間割を反映しました。まだ保存していません。下の保存ボタンで確定します。');
    pending=false;close();el('Calc').scrollIntoView({block:'center'})
   }
   root.oninput=e=>{
    if(e.target.type==='checkbox')return;
    pull();edited()
   };
   root.onchange=e=>{
    pull();pending=true;
    if(e.target.type==='checkbox')paint(e.target.id==='z58noA'&&data.noA?'Fall':null);
    else preview()
   };
   root.onclick=e=>{
    const cmd=e.target.closest('[data-sleep58]')?.dataset.sleep58;if(!cmd)return;
    pull();const [op,k,i]=cmd.split(':');
    if(op==='apply')return apply();
    if(op==='add'&&data[k].length<12){
     data[none(k)]=false;data[k].push(['','']);pending=true;
     paint(k+(data[k].length-1)+'s')
    }else if(op==='del'){
     lastRemoved={k,i:+i,v:data[k].splice(+i,1)[0]};pending=true;paint()
    }else if(op==='undo'&&lastRemoved){
     const p=lastRemoved;
     if(data[p.k].length>=12){g('Error').textContent='時間帯は各12件までです。';return}
     data[none(p.k)]=false;data[p.k].splice(p.i,0,p.v);lastRemoved=null;pending=true;paint(p.k+p.i+'s')
    }
   };
   paint()
  }
  el('Span58').onclick=open58;
  el('Unlink58').onclick=()=>{
   if(!spans58||!confirm('時間帯の内訳だけ外しますか？ 入力している時刻と合計は残ります。保存するまでは元の記録に戻せます。'))return;
   spans58=null;changed()
  };
  function fieldsTo(v){
   spans58=v.timeline58??null;
   for(const k of fields){
    if(el(k).type==='checkbox')el(k).checked=!!v[k];
    else el(k).value=v[k]??'';
   }
  }
  function calc(){
   const v=read(),bed=v.Bed,wake=v.Wake,b=clock40(bed),w=clock40(wake),raw=(w-b+1440)%1440;
   el('Parts').hidden=!v.Split;el('Awake').disabled=v.Split;
   const split=v.Split&&(v.Fall===''||v.Middle===''||!el('Fall').validity.valid||!el('Middle').validity.valid);
   if(v.Split){el('Awake').value=split?manual:String(+v.Fall+ +v.Middle);v.Awake=val('Awake')}
   else manual=v.Awake;
   const result={bed,wake,a:v.Awake,feel:v.Feel,span:bed&&wake?raw:null};
   if(v.Split&&!split){result.fall40=+v.Fall;result.middle40=+v.Middle}
   if(v.Rest)result.rest40=true;
   if(v.Nap!=='')result.nap40=+v.Nap;
   const d=parseDay('zzDay');
   const err=!validDay(d)||d!==selected?'起床日は今日から365日前まで選べます。':
    el('Bed').validity.badInput||el('Wake').validity.badInput||!!bed!==!!wake?'就床と起床の両方を入力してください。':
    bed&&wake&&(!raw||raw>1200)?'同一時刻や20時間を超える場合は保存できません。':
    split?'内訳は両方を0以上の整数で入力してください。':
    (v.Awake!==''||el('Awake').validity.badInput)&&(!bed||mins40(v.Awake)===null||+v.Awake>=raw)?'起きていた分は就床時間より短い整数にしてください。':
    !el('Nap').validity.valid?'昼寝は0〜1439分の整数で入力してください。':
    v.Rest&&activity.has(selected)?'この日は練習の記録があります。休養のチェックを確認してください。':'';
   const timelineError=update58(result,selected);
   const z=night40(result);
   el('Calc').innerHTML=err?'<strong>'+err+'</strong>':z.span?'<small>'+date(selected-(b>w?1:0))+' '+bed+' → '+date(selected)+' '+wake+(b>w?' ・ 前日就床':' ・ 当日就床')+'</small>'+
    '<div class="zgrid"><span>ベッドにいた時間<strong>'+duration(z.span)+'</strong></span><span>推定睡眠<b>'+duration(z.sleep)+'</b></span></div>'+
    (z.sleep===null?'<small>起きていた分が未入力のため推定しません。</small>':'<div class="zmark"><i style="width:'+(100*z.sleep/z.span)+'%"></i></div><small>'+z.span+'分 − '+z.awake+'分 ＝ '+z.sleep+'分</small>'):
    '<strong>時刻が分からない日も記録できます</strong><small>休養の実績・練習の希望・昼寝だけでも保存できます。</small>';
   return {result,err:err||timelineError||(!bed&&!v.Feel&&!v.Rest&&v.Nap===''?'記録する項目を入力してください。':'')};
  }

  const signature=(data,d)=>JSON.stringify(data[d]??null);
  function show(d){
   control('reset').textContent='入力を戻す';selected=d;activity=active();
   const data=diaries(),v=data[d]||{},z=night40(v);
   version=signature(data,d);home=status();
   el('Day').value=stamp(d);
   const split=mins40(v.fall40)!==null&&mins40(v.middle40)!==null&&+v.fall40+ +v.middle40===z.awake;
   fieldsTo({Bed:v.bed,Wake:v.wake,Awake:v.a,Feel:d===today()?home:v.feel,Rest:v.rest40===true,Nap:mins40(v.nap40,1439),Split:split,Fall:split?v.fall40:'',Middle:split?v.middle40:'',timeline58:v.timeline58});
   manual=val('Awake');el('Extras').open=val('Nap')!=='';
   control('next').disabled=d===today();control('prev').disabled=d===today()-365;control('today').disabled=d===today();
   control('now').disabled=d!==today();
   const prev=Object.keys(data).map(Number).filter(k=>validDay(k)&&k<d&&night40(data[k]).span).sort((a,b)=>b-a)[0];
   control('last').disabled=!prev;control('last').dataset.prior=prev||'';
   control('last').textContent=prev?date(prev)+'を使う':'前の時刻を使う';
   el('Delete').disabled=!data[d];
   text('State',data[d]?'・記録あり':'・未記録');text('Save',data[d]?'更新する':'記録する');
   text('Activity',activity.has(d)?'記録あり　'+labels(activity.get(d)):'練習の記録なし。休養の実績は自分で選びます。');
   say('');calc();initial=JSON.stringify(read());dirty=false;
   control('reset').disabled=true;
   const draft=draft40&&validDay(draft40.d);
   el('Draft').hidden=!draft;
   if(draft)el('Draft').innerHTML='<b>'+date(draft40.d)+' の未保存の入力があります</b><div class="zgrid">'+tab('recover','入力を再開')+tab('discard','破棄する')+'</div>';
  }
  function changed(){
   say('');calc();dirty=initial!==JSON.stringify(read());
   control('reset').disabled=!dirty;
   if(dirty){draft40={d:selected,v:read(),version,home};el('Draft').hidden=true;say('未保存 ・ '+date(selected)+' の入力中')}
   else if(draft40?.d===selected){draft40=null;el('Draft').hidden=true}
  }
  function navigate(d){
   if(!validDay(d)){el('Day').value=stamp(selected);say('今日から365日前まで選べます。');return}
   if(d===selected){el('Day').value=stamp(d);return}
   if(dirty&&!confirm('未保存の入力を破棄して日付を移動しますか？')){el('Day').value=stamp(selected);return}
   if(dirty)draft40=null;
   show(d);
  }
  function save(remove=false){
   activity=active();
   const d=selected,data=diaries(),{result,err}=calc();
   if(!validDay(d)||parseDay('zzDay')!==d){say('起床日を確認してください。');return}
   if(!remove&&err){say(err);return}
   if(!remove&&!spans58&&[d-1,d+1].some(k=>data[k]?.timeline58)){
    const collision=intersects58(d,night40(result),[],data);
    if(collision){say(collision);return}
   }
   if(signature(data,d)!==version||d===today()&&!remove&&home!==status()){
    say('別の画面で更新されています。再読み込みして確認してください。');control('reset').disabled=false;control('reset').textContent='再読み込み';return;
   }
   if(remove&&!confirm('この日の睡眠・休養の記録を削除しますか？ ホームの希望は残ります。'))return;
   try{
    const raw=localStorage.getItem(jk),stored=raw===null?{}:JSON.parse(raw);
    if(!stored||typeof stored!=='object'||Array.isArray(stored)||JSON.stringify(stored)!==JSON.stringify(data))throw Error();
   }catch{say('保存済みの日誌を読み取れません。上書きせずに停止しました。');return}
   if(remove)delete data[d];else{
    const extras={...data[d]};
    for(const k of ['bed','wake','a','feel','span','fall40','middle40','rest40','nap40','timeline58'])delete extras[k];
    data[d]={...extras,...result}
   }
   if(!keep(jk,data)){say(NOSAVE);return}
   const ok=d!==today()||remove||home===result.feel||dayCoach.setFeeling(rates.indexOf(result.feel));
   if(draft40?.d===d)draft40=null;
   show(d);end=Math.max(today()-365+n-1,d);limit=7;drawToday();
   say(!ok?'日誌は保存しましたが、ホームの希望は更新できませんでした。':remove?'この日の記録を削除しました。':date(d)+' の記録をこの端末に保存しました。');
  }
  const getRows=()=>{
   const data=diaries(),hope=status();activity=active();
   return Array.from({length:n*2+1},(_,i)=>{
    const d=end-i,v=data[d]||{},acts=activity.get(d)||new Set();
    const detail=v.timeline58?check58(v.timeline58,d,v,true,data):null;
    return {d,...night40(v),acts,rest:v.rest40===true&&!acts.size,conflict:v.rest40===true&&!!acts.size,
     wish:d===today()?hope:v.feel,nap:mins40(v.nap40,1439),bands:detail&&!detail.error?v.timeline58:null,
     longest58:detail?.sleep?Math.max(...detail.blocks.map(x=>x.length)):null};
   });
  };
  const stat=(a,k,l)=>'<span>'+l+'<b>'+duration(avg(a,k))+'</b><small>'+count(a,k).length+'日分</small></span>';
  const title=x=>x.conflict?'練習と休養が重複':x.rest?'休養を記録':x.acts.size?labels(x.acts):'練習・休養 未入力';
  const jump=(d,t)=>'<button type="button" class="zrecord" data-zz="'+d+'">'+t+'</button>';
  function trends(a,prior){
   const beds=count(a,'span'),sl=count(a,'sleep'),naps=count(a,'nap'),lo=[...sl].sort((x,y)=>x.sleep-y.sleep);
   const high=Math.max(1,...beds.map(x=>x.span));
   const bar=x=>x.span?'<span style="height:'+Math.max(2,100*x.span/high)+'%" title="'+date(x.d)+' 就床 '+duration(x.span)+' ・ 推定 '+duration(x.sleep)+'"><i style="height:'+100*(x.sleep||0)/x.span+'%"></i></span>':'<span class="miss"></span>';
   const wk=a.filter(x=>![0,6].includes(new Date(x.d*86400000).getUTCDay())),we=a.filter(x=>!wk.includes(x));
   const brief=(l,a)=>'<div class="zrow"><span>'+l+'（'+count(a,'sleep').length+'日）</span><b>'+duration(avg(a,'sleep'))+'</b></div>';
   const prev=validDay(end-2*n+1)?'<div class="zgrid"><span><small>前の'+n+'日比　'+minus(avg(a,'span'),avg(prior,'span'))+'<br>前期 '+duration(avg(prior,'span'))+'（'+count(prior,'span').length+'日）</small></span><span><small>前の'+n+'日比　'+minus(avg(a,'sleep'),avg(prior,'sleep'))+'<br>前期 '+duration(avg(prior,'sleep'))+'（'+count(prior,'sleep').length+'日）</small></span></div>':'<small>前の同じ日数を表示できない期間です。</small>';
   const bm=median(a,'bed'),wm=median(a,'wake');
   el('Stats').innerHTML='<div class="zhero"><div class="zgrid">'+stat(a,'span','平均就床時間')+stat(a,'sleep','平均推定睡眠')+'</div>'+prev+'</div>'+
    '<div class="zbox"><div class="zrow"><h3>起床日ごとの長さ</h3><small>'+a.filter(x=>x.rest).length+'日 休養</small></div>'+
    (beds.length?'<small>グラフの上端 '+duration(high)+' ／ 下端 0分</small><div class="zgraph" aria-hidden="true">'+[...a].reverse().map(bar).join('')+'</div><div class="zrow"><small>'+date(a.at(-1).d)+'</small><small>'+date(end)+'</small></div>'+
    '<small>青灰の棒は就床時間、緑はそのうちの推定睡眠。薄い線は時刻なし。未入力を0分として集計しません。</small>':'<p>この期間に就床・起床の記録がありません。</p>')+'</div>'+
    '<details class="zbox"><summary>中央値・時刻・平日と土日</summary><div class="zstack">'+
    (sl.length?'<p>推定睡眠の中央値　<b>'+duration(median(a,'sleep'))+'</b></p><small>最短 '+date(lo[0].d)+'　'+duration(lo[0].sleep)+' ／ 最長 '+date(lo.at(-1).d)+'　'+duration(lo.at(-1).sleep)+'</small>':'<p>起きていた合計を記録すると、推定睡眠を集計します。</p>')+
    (beds.length?'<p>時刻の中央値　'+(bm<0?'前日 ':'当日 ')+clock(bm)+' → '+clock(wm)+'</p><small>起床日0時を基準に、前日就床は負の分数で並べます。</small>':'')+
    brief('平日',wk)+brief('土日',we)+'<small>起きた曜日で集計した平均推定睡眠。祝日は曜日どおりに扱います。</small>'+
    '<p>起きていた合計の平均　'+duration(avg(a,'awake'))+'</p><p>昼寝の平均　'+duration(avg(a,'nap'))+'（'+naps.length+'日）</p></div></details>';
   const nights=a.filter(x=>x.bands&&(x.bands.a.length||x.bands.noA)),siestas=a.filter(x=>x.bands&&(x.bands.n.length||x.bands.noN));
   if(nights.length||siestas.length){
    const complete=a.filter(x=>x.bands&&x.sleep!==null&&x.nap!==null).map(x=>({total:x.sleep+x.nap}));
    const entry=(title,rows,k)=>'<p>'+title+'　<b>'+rows.reduce((n,x)=>n+x.bands[k].length,0)+'件</b> ／ 記入 '+rows.length+'日</p>';
    el('Stats').insertAdjacentHTML('beforeend','<details class="zbox" id="zzSummary58"><summary>睡眠の時間割の集計</summary>'+
     (nights.length?entry('中断',nights,'a')+'<small>各日の最長睡眠区間の平均　'+duration(avg(nights,'longest58'))+'</small>':'')+
     (siestas.length?entry('仮眠',siestas,'n'):'')+
     (complete.length?'<p>推定睡眠と昼寝の合計平均　<b>'+duration(avg(complete,'total'))+'</b>（'+complete.length+'日）</p>':'')+
     '<small>時間割を使った日が対象です。「なし」は記入日に含め、未記入は除きます。合計は推定睡眠と昼寝の両方が分かる起床日だけで集計します。</small></details>')
   }
   const filter=val('Filter'),rows=a.filter(x=>filter==='all'||filter==='sleep'&&x.sleep!==null||filter==='bed'&&x.span&&!x.sleep||filter==='rest'&&x.rest||filter==='gap'&&!x.span||filter==='woke58'&&x.bands?.a.length||filter==='nap58'&&x.bands?.n.length);
   el('History').innerHTML=(rows.length?rows.slice(0,limit).map(x=>{
    const feel=feels.find(f=>f[0]===x.wish&&x.wish)?.[1];
    return jump(x.d,'<span class="zrow"><b>'+dstr(x.d)+'</b><span>'+(x.sleep?'推定 '+duration(x.sleep):x.span?'就床 '+duration(x.span):'時刻なし')+'</span></span>'+
    (x.span?'<small>'+(x.bed<0?'前日 ':'')+clock(x.bed)+' → '+clock(x.wake)+' ・ 起きていた分 '+duration(x.awake)+'</small>':'')+
    '<small>'+title(x)+(feel?' ／ 希望 '+feel:'')+(x.nap!==null?' ／ 昼寝 '+duration(x.nap):'')+'</small>'+
    (x.bands?'<small>時間割　'+[x.bands.a.length||x.bands.noA?'中断 '+x.bands.a.length+'件':'',x.bands.n.length||x.bands.noN?'仮眠 '+x.bands.n.length+'件':''].filter(Boolean).join(' ／ ')+'</small>':''));
   }).join(''):'<small>該当する日はありません。</small>')+
    (rows.length>limit?tab('more','さらに表示（残り'+(rows.length-limit)+'日）'):'');
  }
  function comparison(a){
   const k=val('Sport'),after=val('Side')==='after',has=x=>!x.conflict&&(k==='all'?x.acts.size:x.acts.has(k));
   const rows=a.map((x,i)=>({x,v:a[i-(after?1:0)]})).filter(o=>o.v);
   const train=rows.filter(({x})=>has(x)),rest=rows.filter(({x})=>x.rest);
   const tx=train.map(o=>o.v),rx=rest.map(o=>o.v);
   const high=Math.max(1,avg(tx,'sleep')||0,avg(rx,'sleep')||0);
   const group=(l,xs)=>'<div class="zbox"><div class="zrow"><h3>'+l+'</h3><b>'+xs.length+'日</b></div>'+
    '<div class="zgrid"><span>平均推定睡眠<br><b>'+duration(avg(xs,'sleep'))+'</b><small>'+count(xs,'sleep').length+'日分</small></span><span>平均就床時間<br><b>'+duration(avg(xs,'span'))+'</b><small>'+count(xs,'span').length+'日分</small></span></div>'+
    (count(xs,'sleep').length?'<span class="zbar" aria-hidden="true"><i style="width:'+100*avg(xs,'sleep')/high+'%"></i></span>':'')+'</div>';
   const pairs=a.slice(1).map((x,i)=>({x,y:a[i]})).filter(({x,y})=>has(x)&&x.sleep!==null&&y.sleep!==null);
   const before=avg(pairs.map(p=>p.x),'sleep'),next=avg(pairs.map(p=>p.y),'sleep');
   el('Groups').innerHTML='<small>期間内の'+(after?'練習・休養それぞれの翌日':'練習・休養それぞれの当日')+'に起きた分を比較します。'+(after?'翌日も期間内の組だけが対象です。':'')+'</small>'+
    group(k==='all'?'練習の記録あり':names[sports.indexOf(k)]+'の記録あり',tx)+group('休養を記録',rx)+
    '<div class="zhero"><span>平均推定睡眠　練習日側 − 休養日側</span><b>'+minus(avg(tx,'sleep'),avg(rx,'sleep'))+'</b><small>棒は長い方の平均推定睡眠を基準にしています。両方に記録があるときの差で、因果関係は分かりません。</small></div>'+
    '<details class="zbox"><summary>練習当日と翌日を対にする（'+pairs.length+'組）</summary><div class="zstack">'+
    (pairs.length?'<p>平均推定睡眠　当日 '+duration(before)+' → 翌日 '+duration(next)+'（'+minus(next,before)+'）</p>'+
     pairs.map(({x,y})=>jump(x.d,'<div class="zrow"><b>'+date(x.d)+' → '+date(y.d)+'</b><span>'+minus(y.sleep,x.sleep)+'</span></div><small>'+labels(x.acts)+' ・ '+duration(x.sleep)+' → '+duration(y.sleep)+'</small>')).join(''):'<small>期間内の練習当日とその翌日、両方で推定睡眠があると表示できます。</small>')+'</div></details>'+
    '<small>練習の実績ときつさの記録を照合。同じ日の複数回・複数競技は各集計内で1日です。練習記録なしは休養とみなしません。希望の「休みたい」だけの日も休養には含めません。</small>'+
    (a.some(x=>x.conflict)?'<p class="zwarn">練習と休養が重なる日を除きました。推移の日別記録から確認できます。</p>':'');
  }
  function report(){
   el('Rhythm').dataset.end43=String(end);
   const rows=getRows(),a=rows.slice(0,n);
   text('Dates',date(end-n+1)+' 〜 '+date(end));
   control('newer').disabled=end>=today();control('older').disabled=end-n+1<=today()-365;
   control('recent').disabled=end===today();
   [7,14,28].forEach(k=>control(String(k)).setAttribute('aria-pressed',n===k));
   if(page==='trend')trends(a,rows.slice(n,2*n));else comparison(a);
  }
  function display(p){
   page=p;el('Input').hidden=p!=='entry';el('Report').hidden=p==='entry';
   el('Trend').hidden=p!=='trend';el('Compare').hidden=p!=='compare';
   ['entry','trend','compare'].forEach(k=>control(k).setAttribute('aria-pressed',p===k));
   if(p!=='entry')report();
   const dialog=body.closest('dialog');if(dialog)dialog.scrollTop=0;
  }

  function period(d){
   end=Math.min(today(),Math.max(today()-365+n-1,d));limit=7;report();
  }
  el('Day').onchange=()=>navigate(parseDay('zzDay'));
  el('Input').oninput=e=>{if(e.target!==el('Day'))changed()};
  el('Input').onchange=e=>{if(e.target!==el('Day'))changed()};
  el('Filter').onchange=()=>{limit=7;report()};
  el('Sport').onchange=el('Side').onchange=report;
  el('Save').onclick=()=>save();el('Delete').onclick=()=>save(true);
  body.onclick=e=>{
   const b=e.target.closest('[data-z40],[data-zz]');if(!b||b.disabled)return;
   if(b.dataset.zz){navigate(+b.dataset.zz);display('entry');return}
   const k=b.dataset.z40;
   if(['entry','trend','compare'].includes(k)){display(k);return}
   if(['7','14','28'].includes(k)){n=+k;period(end);return}
   if(k==='older'||k==='newer'||k==='anchor'||k==='recent'){
    period(k==='older'?end-n:k==='newer'?end+n:k==='anchor'?selected:today());return;
   }
   if(k==='more'){limit+=7;report();return}
   if(k==='restJump'){el('Rest').scrollIntoView({block:'center'});el('Rest').focus({preventScroll:true});return}
   if(k==='today'||k==='prev'||k==='next'){navigate(k==='today'?today():selected+(k==='prev'?-1:1));return}
   if(k==='recover'&&draft40){
    const p=draft40;
    if(!validDay(p.d)||signature(diaries(),p.d)!==p.version||p.d===today()&&p.home!==status()){say('保存済みの記録が変わりました。未保存の入力は反映していません。');return}
    show(p.d);fieldsTo(p.v);el('Extras').open=!!p.v.Nap;changed();return;
   }
   if(k==='discard'){draft40=null;el('Draft').hidden=true;return}
   if(k==='reset'){
    if(dirty&&!confirm('未保存の入力を破棄して保存済みの状態に戻しますか？'))return;
    if(draft40?.d===selected)draft40=null;
    show(selected);return;
   }
   if(k==='last'){
    const d=+b.dataset.prior,v=diaries()[d];
    if(!validDay(d)||!night40(v).span)return;
    if((val('Bed')||val('Wake'))&&!confirm('就床と起床の時刻だけを置き換えますか？'))return;
    el('Bed').value=v.bed;el('Wake').value=v.wake;changed();
   }
   if(k==='now'&&selected===today()){
    const t=new Date();el('Wake').value=clock(t.getHours()*60+t.getMinutes());changed();
   }
  };
  show(selected);display('entry');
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
   const z=logs[d],a=mins40(z?.a);
   return z&&Number.isInteger(z.span)&&z.span<=1200&&a!==null&&a<z.span?{d,v,m:z.span-a}:null;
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
  const rows=diaries(),xs=efforts(),data=[['日付','就床','起床','覚醒合計（分）','推定睡眠（分）','競技','練習（分）','きつさ','時間×きつさ','休養（本人の記録）','昼寝（分）','寝つくまで（分）','途中（分）']];
  const ds=[...new Set([...Object.keys(rows).map(Number),...xs.map(x=>x.d)])].filter(d=>Number.isInteger(d)&&d>=0&&d<=today()).sort((a,b)=>a-b);
  const clock=t=>clock40(t)!==null?t:'';
  ds.forEach(d=>{
   const v=rows[d],acts=xs.filter(x=>x.d===d);
   const z=night40(v);
   const extra=v?[v.rest40===true?'休養':'',mins40(v.nap40,1439)??'',mins40(v.fall40)??'',mins40(v.middle40)??'']:['','','',''];
   (acts.length?acts:[null]).forEach((x,i)=>data.push([stamp(d),...(!i&&v?[clock(v.bed),clock(v.wake),z.awake??'',z.sleep??'']:['','','','']),...(x?[names[sports.indexOf(x.k)],Number(x.t),Number(x.r),x.t*x.r]:['','','','']),...(i?['','','','']:extra)]));
  });
  if(!$('pCSVExtra')?.checked)data.forEach(r=>{r.length=9});
  if(data.length===1)return alert('記録がまだありません。');
  const uri=URL.createObjectURL(new Blob(['\ufeff'+data.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=uri;a.download='トレーニングと睡眠-'+stamp(today())+'.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(uri),60000);
 }
 const journalBox='<details class="rPaper"><summary>自分用の控えを保存</summary><p>睡眠の時刻と練習のきつさをCSVで保存できます。端末に残るファイルなので共有に注意してください。通常の引き継ぎコードには含まれません。CSVからの復元機能はありません。</p><label class="zcheck"><input type="checkbox" id="pCSVExtra" style="display:inline-block;width:20px;height:20px;margin:0;vertical-align:middle"> 休養・昼寝・寝つくまでと途中の分数も含める</label><button class="btn" id="pCSV">表をダウンロード</button></details>';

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
 return {show72,diaries,efforts,night40,sleepInsights,lead,advice,settings,shortcut,rhythm,paper,rest,effort,topics:topicsView,athletes,nextUI,status,goal:()=>goals()[0]};
})();
