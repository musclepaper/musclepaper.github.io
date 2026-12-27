// 公開要約と同じ条件の練習日を組み合わせる。元の練習や要約には書き込まない。
const bench46=(()=>{
 const key='mp-compare46',sports={gym:'筋トレ',swim:'水泳',hyrox:'HYROX'};
 const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
 const button=(k,t,v='',cls='',on=null,off=false)=>`<button type="button" data-b46="${k}" data-arg="${esc(v)}" class="${cls}" ${off?'disabled':''} ${on==null?'':'aria-pressed="'+on+'"'}>${esc(t)}</button>`;
 const tool=(k,t,a='')=>`<button type="button" data-tools="${k}" ${a}>${esc(t)}</button>`;
 const dayLink=d=>tool('day32',isoOf(d),'data-d32="'+d+'"');
 const num=v=>String(Math.round(v*10000)/10000);
 const scale=s=>s==='swim'?100:s==='hyrox'?10:1;
 const median=arr=>{const a=arr.slice().sort((a,b)=>a-b),i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2};
 const show=(x,v)=>{
  if(x.s==='gym')return num(v)+x.unit;
  // タイムは同一表示単位の整数で保持。偶数日の中央値は半単位まで示す。
  const t=v/scale(x.s),m=Math.floor(t/60);
  return m?m+':'+(t-m*60<10?'0':'')+num(t-m*60):num(t)+'秒';
 };
 const compare=x=>{
  const side=k=>{const rows=x.rows.filter(y=>y.g===k),v=rows.map(y=>y.v);
   return v.length?{rows,n:v.length,mid:median(v),min:Math.min(...v),max:Math.max(...v),avg:v.reduce((a,b)=>a+b,0)/v.length}:null};
  const A=side('a'),B=side('b');
  if(!A||!B)return null;
  const delta=B.mid-A.mid,abs=Math.abs(delta);
  const unit=x.s==='gym'?x.unit:'秒';
  return {A,B,delta,diff:delta?(delta>0?'+':'−')+num(abs/scale(x.s))+unit:'同じ値',better:delta?x.s==='gym'?delta>0:delta<0:null};
 };
 const paper=id=>{const p=BY_ID.get(id);return p&&!p.sub&&p.sum?p:null};
 const choices=()=>NEWEST.filter(p=>!p.sub&&p.sum);
 const validDay=d=>Number.isInteger(d)&&d>=18000&&d<=40000;
 const good=x=>x&&typeof x.id==='string'&&/^[a-z0-9-]+$/.test(x.id)&&Object.hasOwn(sports,x.s)&&validDay(x.when)&&
  ['token','label','unit','a','b','note','source'].every(k=>typeof x[k]==='string'&&x[k].length<=800)&&Array.isArray(x.rows)&&x.rows.length<=60&&
  x.rows.every(r=>r&&validDay(r.d)&&Number.isFinite(r.v)&&r.v>0&&['a','b'].includes(r.g))&&new Set(x.rows.map(r=>r.d)).size===x.rows.length&&!!compare(x);
 function read(){
  try{
   const raw=localStorage.getItem(key),xs=raw===null?[]:JSON.parse(raw);
   if(!Array.isArray(xs)||xs.length>60||!xs.every(good)||new Set(xs.map(x=>x.id)).size!==xs.length)return null;
   return {raw,xs};
  }catch{return null}
 }
 function collect(){
  const items=new Map();
  for(const {d,metrics} of replay37.index(today()).rows){
   for(const m of metrics.values()){
    if(!Number.isFinite(m.v)||m.v<=0)continue;
    let group=items.get(m.token);
    if(!group){group={s:m.s,label:m.label,unit:m.unit,token:m.token,days:[]};items.set(m.token,group)}
    group.days.push({d,v:m.v});
   }
  }
  return [...items.values()].sort((a,b)=>Number(b.days.length>=2)-Number(a.days.length>=2)||b.days[0].d-a.days[0].d||b.days.length-a.days.length);
 }
 const demo={
  gym:['ベンチプレス　80kg','回',[6,7,7,6,8,9,8,8]],
  swim:['クロール　50m・25mプール','秒',[3230,3260,3195,3180,3160,3140,3170,3105]],
  hyrox:['練習 ・ フル　見本','秒',[42180,41350,41770,41590,41320,41440,41100,41140]]
 };
 const sample=k=>({s:k,label:demo[k][0],unit:demo[k][1],token:'demo',days:demo[k][2].map((v,i)=>({v,d:today()-23+3*i})).reverse()});
 const sourceId=id=>paper(id)?.id||'';
 const norm46=s=>norm(s.normalize('NFKC')).replace(/\s+/g,'');
 const definition={gym:'同じ種目名・同じ重量の通常セットで、1日ごとの最多回数や最長秒数。アップ・補助・ドロップは除きます。',swim:'同じ泳法・距離・プール長のタイムで、1日ごとの最短記録。距離だけの記録は除きます。',hyrox:'同じ部門のフルの記録で、1日ごとの最短タイム。大会と練習は別々です。'};
 let state;
 function start(seed=''){
  state={page:'choose',source:sourceId(seed),sport:'',term:'',max:8,plan:null,last:null,work:null,filter:'',undo:null,pickQ:'',returnTo:''};
 }
 function open(body){
  if(!state)start();
  const s=state,el=id=>body.querySelector('#'+id),box=body.closest('dialog');
  let data=read(),groups=collect();
  const findGroup=token=>groups.find(x=>x.token===token);
  const home=()=>button('home','最初へ');
  const head=(t,side='')=>`<div class="b46head"><h2>${t}</h2>${side}</div>`;
  const error=msg=>{el('b46err').textContent=msg;el('b46err').scrollIntoView({block:'center'})};
  const sourceTag=(id,mayEdit=false)=>{
   const p=paper(id);
   if(!p)return (id?'<p>この要約は現在表示できません。</p>':'')+(mayEdit?button('papers','＋ 研究を選ぶ（任意）','','b46link'):'');
   return `<div class="b46paper"><details><summary><small>参考にする公開要約</small>${esc(p.title)}</summary><p>${esc(p.sum)}</p>
    <small>${esc(p.design||'')}　${esc(p.ref||'')}</small>${tool('learn38','出典と実践メモへ','data-seed38="'+esc(p.id)+'"')}</details>
    ${mayEdit?'<div class="b46actions">'+button('papers','変更')+button('unlink','外す')+'</div>':''}</div>`;
  };
  const tip=()=>'<small>選んだ日同士の違いです。練習条件や体調なども影響するため、研究の効果や原因は判定できません。</small>';
  const tabs=(action,cur,all=true)=>'<div class="b46tabs">'+Object.entries(all?{all:'すべて',...sports}:sports).map(([k,t])=>button(action,t,k,'',cur===k||!cur&&k==='all')).join('')+'</div>';
  function write(xs){
   try{
    if(!data||localStorage.getItem(key)!==data.raw){error('ほかの画面で保存内容が変わったか、読み取れません。閉じて開き直してください。');return false}
    if(xs.length>60){error('保存は60件までです。不要な比較を整理してから保存してください。');return false}
    if(!xs.every(good))throw Error();
    const raw=JSON.stringify(xs);
    localStorage.setItem(key,raw);data={raw,xs};return true;
   }catch{error('保存できません。入力内容と端末の空き容量を確認してください。');return false}
  }
  function paint(html,info=''){
   body.innerHTML=`<section id="bench46" aria-label="自分の記録で比較"><div id="b46err" role="alert"></div>${info?'<p class="b46msg" role="status">'+esc(info)+'</p>':''}${html}</section>`;
   box.scrollTop=0;
  }
  function choose(){
   s.page='choose';
   paint(head('自分の記録で比較',button('archive','保存分 '+(data?.xs.length||0)))+
    '<p>同じ条件の練習日を2組に分けて、真ん中の値を比べます。</p>'+sourceTag(s.source,true)+
    tabs('sport',s.sport)+'<input type="search" id="b46query" aria-label="記録を絞る" maxlength="70" placeholder="種目・重量・距離で絞る" value="'+esc(s.term)+'"><div id="b46list"></div>'+
    '<div class="b46lite"><b>初めてなら</b><p>架空の8日間で、比べ方を試せます。</p>'+button('demo','見本で試す','','b46wide')+'</div>'+
    '<details><summary>比較できる記録の条件</summary>'+Object.values(definition).map(x=>'<p>'+x+'</p>').join('')+'</details>');
   if(!data)error('以前の比較を読み取れません。上書きは止めています。');
   el('b46query').oninput=e=>{s.term=e.target.value;s.max=8;listing()};listing();
  }
  function listing(){
   const terms=s.term.trim().split(/\s+/g).map(norm46);
   const xs=groups.map((g,i)=>[g,i]).filter(([g])=>(!s.sport||s.sport==='all'||g.s===s.sport)&&terms.every(t=>norm46(g.label+' '+sports[g.s]).includes(t)));
   el('b46list').innerHTML=(xs.length?'<small>'+xs.length+'条件　／　2日分から比較できます</small>':'')+
    xs.slice(0,s.max).map(([g,i])=>`<button type="button" class="b46option" data-b46="pick" data-arg="${i}"><span><small>${sports[g.s]} ／ 最新 ${isoOf(g.days[0].d)}</small><b>${esc(g.label)}</b></span><em>${g.days.length}日 ›</em></button>`).join('')+
    (xs.length>s.max?button('more','さらに表示','','b46wide'):'')+
    (xs.length?'':`<div class="b46empty">${groups.length?'条件に合う記録がありません。':'まだ比較できる記録がありません。'}<div class="b46actions">${s.term?button('reset','絞り込み解除'):tool('day32','記録を確認')+tool('agenda45','練習を予定する')}</div></div>`);
  }
  function paperPicker(){
   paint(head('参考にする研究',button('cancelPaper','戻る'))+'<input type="search" id="b46q" maxlength="60" aria-label="研究を検索" placeholder="タイトル・公開要約を検索" value="'+esc(s.pickQ)+'"><div id="b46papers"></div>');
   function list(){
    const words=s.pickQ.trim().split(/\s+/g).map(norm46);
    const xs=choices().filter(p=>words.every(w=>norm46([p.title,p.tags,p.sum].join(' ')).includes(w)));
    el('b46papers').innerHTML='<p>'+xs.length+'件</p>'+xs.slice(0,s.max).map(p=>`<button type="button" data-b46="attach" data-arg="${esc(p.id)}" class="b46option"><span><small>${esc(p.cat)} ・ ${esc(p.date)}</small><b>${esc(p.title)}</b></span><em>選ぶ</em></button>`).join('')+(xs.length>s.max?button('moreP','さらに表示','','b46wide'):'');
   }
   el('b46q').oninput=e=>{s.pickQ=e.target.value;s.max=8;list()};list();
  }
  function initialize(g,base=null){
   const {s:k,token,label,unit}=g;
   const keep=base&&new Map(base.rows.map(y=>[y.d,y.g]));
   const days=base?g.days.filter(y=>keep.has(y.d)||y.d>Math.max(...keep.keys())):g.days;
   const list=(base?days.slice(0,60):days.slice(0,60)).slice().reverse();
   s.work={s:k,token,label,unit,when:today(),a:base?.a||'変更前',b:base?.b||'変更後',note:base?.note||'',source:base?.source||s.source,
    rows:list.map(y=>({...y,g:keep?.get(y.d)||''}))};
   s.plan={size:g.days.length,offset:0,base,from:base?'archive':'choose'};
   if(!base)split('near');
   edit();
  }
  function split(how,date){
   const {rows}=s.work,n=rows.length,p=Math.min(3,Math.floor(n/2));
   rows.forEach((r,i)=>{
    if(how==='near')r.g=i<n-2*p?'':i<n-p?'a':'b';
    else if(how==='half')r.g=i<Math.floor(n/2)?'a':'b';
    else if(how==='date')r.g=r.d<date?'a':'b';
    else if(how==='flip')r.g=r.g==='a'?'b':r.g==='b'?'a':'';
    else if(how==='alternate')r.g=i%2?'b':'a';
    else if(how==='clear')r.g='';
   });
   s.plan.offset=0;
  }
  const groupName=(x,k)=>k.toUpperCase()+'　'+(x[k].trim()||'条件 '+k.toUpperCase());
  // 観察の切り口を提示するだけ。記入がない日を休養扱いにしない。
  function autoOptions(x){
   if(x.token==='demo')return [];
   const days=x.rows.map(r=>r.d);
   const notes=personal30.diaries();
   const active=new Set([...logs().filter(isWork),...hyLogs(),...personal30.efforts()].map(y=>y.d));
   const rest=d=>notes[d]?.rest40===true;
   const sleep=days.map(d=>personal30.night40(notes[d]).sleep),seen=sleep.filter(Number.isFinite);
   const cut=seen.length?Math.ceil(median(seen)):0;
   const threshold=Math.floor(cut/60)+'時間'+(cut%60?cut%60+'分':'');
   const options=[
    ['week','平日と土日','月〜金','土・日',days.map(d=>wdOf(d)<5?'a':'b'),'祝日は区別しません。'],
    ['rest','前日の過ごし方','前日に休養の印','前日に練習',days.map(d=>rest(d-1)===active.has(d-1)?'':rest(d-1)?'a':'b'),'休養と練習が重なる日と、どちらも記録がない日は外します。'],
    ['sleep','起床日ごとの推定睡眠',threshold+'未満',threshold+'以上',sleep.map(m=>!Number.isFinite(m)?'':m<cut?'a':'b'),cut?'対象日の中央で2組に分けます。'+threshold+'は比較の区切りで、推奨時間ではありません。':'就寝・起床・眠れなかった時間の記録が必要です。']
   ];
   return options.map(([k,label,a,b,g,note])=>({k,label,a,b,g,note,n:g.filter(t=>t==='a').length,m:g.filter(t=>t==='b').length}));
  }
  function presets(x){
   if(x.token==='demo')return '';
   const options=autoOptions(x);
   return `<details class="b46auto"><summary>記録から自動で分ける</summary><small>今の選択と組の名前を入れ替えます。A・Bの両方に記録がある場合に選べます。</small>
    ${options.map(o=>`<div class="b46lite"><b>${o.label}</b><p>${o.n?'A　'+o.a+'　'+o.n+'日':'A　該当なし'}<br>${o.m?'B　'+o.b+'　'+o.m+'日':'B　該当なし'}</p><small>${o.note}</small>
     ${button('auto',o.n&&o.m?'この条件で比較する':'両方の記録が必要です',o.k,'b46wide',null,!o.n||!o.m)}</div>`).join('')}
    </details>`;
  }
  function automatic(k){
   const x=s.work,o=autoOptions(x).find(u=>u.k===k);
   if(!o?.n||!o.m){error('必要な記録が確認できません。日付を選び直してください。');return}
   s.plan.previous={a:x.a,b:x.b,g:x.rows.map(r=>r.g)};
   s.plan.automatic={k,proof:JSON.stringify([o.a,o.b,o.g])};
   x.a=o.a;x.b=o.b;x.rows.forEach((r,i)=>r.g=o.g[i]);s.plan.offset=0;
   result(null,o.label+' ・ 対象外 '+(x.rows.length-o.n-o.m)+'日');
  }
  function resetNames(){
   if(!s.plan.automatic)return;
   s.plan.automatic=null;
   const x=s.work;x.a='条件 A';x.b='条件 B';
   if(el('b46a')){el('b46a').value=x.a;el('b46b').value=x.b}
  }
  function edit(){
   const x=s.work,p=s.plan,mock=x.token==='demo';
   s.page='edit';
   if(!x.rows.length){choose();return}
   paint(head(mock?'見本で試す':'練習日を選ぶ',button('exit','戻る'))+
    (mock?'<small>架空の記録です。保存されません。</small>'+tabs('example',x.s,false):'')+
    '<div class="b46condition"><b>'+esc(x.label)+'</b><small>'+definition[x.s]+'</small></div>'+
    (p.base?'<p>前の比較をもとに、現時点の実績を表示しています。追加の日は「外す」から選び直します。</p>':'')+
    (x.rows.length<2?'<p>比較には同じ条件の記録がもう1日必要です。</p>'+tool('agenda45','次の練習を予定する'):'')+
    `<div class="b46names">${['a','b'].map((k,i)=>`<label>${k.toUpperCase()} の名前<input id="b46${k}" type="text" value="${esc(x[k])}" maxlength="20" placeholder="${i?'変更後':'変更前'}"></label>`).join('')}</div>
    <div class="b46actions">${button('split','直近を半分ずつ','near')+button('split','全体を半分','half')+button('split','交互','alternate')}</div>
    ${presets(x)}
    <details><summary>変更日で分ける・入れ替える</summary>
     <label>この日から B<input type="date" id="b46cut" min="${isoOf(x.rows[0].d)}" max="${isoOf(x.rows.at(-1).d)}" value="${isoOf(x.rows[Math.floor(x.rows.length/2)].d)}"></label>
     <div class="b46actions">${button('cut','日付で分ける')+button('split','AとBを交換','flip')+button('split','全部外す','clear')}</div>
    </details><small>直近は最大3日ずつ。外しても履歴は残ります。${p.size>60?'直近60日分までを表示。':''}</small>
    <div id="b46days"></div><div id="b46foot"></div>`);
   for(const k of ['a','b'])el('b46'+k).oninput=e=>{x[k]=e.target.value};
   rows();
  }
  function rows(){
   const x=s.work,p=s.plan,n=x.rows.length,items=x.rows.slice().reverse().slice(p.offset,p.offset+6);
   el('b46days').innerHTML=items.map(r=>`<div class="b46row"><span><b>${esc(show(x,r.v))}</b><small>${isoOf(r.d).replaceAll('-','.')}</small></span>
    <div role="group" aria-label="${isoOf(r.d)}">${['a','b',''].map(k=>button('mark',k?k.toUpperCase():'外す',r.d+'-'+k,'b46'+(k||'out'),r.g===k)).join('')}</div></div>`).join('')+
    (n>6?`<div class="b46head">${button('new','新しい日','','',null,p.offset<=0)}<small>${p.offset+1}〜${p.offset+items.length} / ${n}</small>${button('old','古い日','','',null,p.offset+6>=n)}</div>`:'');
   const a=x.rows.filter(r=>r.g==='a').length,b=x.rows.filter(r=>r.g==='b').length;
   el('b46foot').innerHTML=button('result',a&&b?'A '+a+'日　B '+b+'日　比較を見る ›':'A と B に1日以上選んでください','','b46go',null,!a||!b);
  }
  function chart(x,c){
   const mx=Math.max(c.A.max,c.B.max),mn=Math.min(c.A.min,c.B.min),low=Math.max(0,mn-(mx-mn||1)*.24);
   const width=296,max=Math.max(0.001,mx-low),xs=x.rows.filter(y=>y.g).sort((a,b)=>a.d-b.d);
   const pos=(n,i)=>[16+i*(width-32)/Math.max(1,xs.length-1),mn===mx?53:85-(n-low)*64/max];
   const path=xs.map((r,i)=>pos(r.v,i).join(',')).join(' ');
   const dots=xs.map((r,i)=>{
    const [cx,cy]=pos(r.v,i),w=xs.length>32?2.45:xs.length>20?3.5:5;
    return r.g==='a'?`<circle cx="${cx}" cy="${cy}" r="${w}" fill="#7ed8ee"/>`:`<rect x="${cx-w}" y="${cy-w}" width="${2*w}" height="${2*w}" rx="1" fill="#ffda5e"/>`;
   }).join('');
   return `<div class="b46box"><b>${esc(x.label)}</b><div class="b46duo">${['a','b'].map((k,i)=>{
    const z=i?c.B:c.A;
    return `<div><span>${i?'■':'●'} ${esc(groupName(x,k))}</span><strong>${esc(show(x,z.mid))}</strong><small>中央値 ・ ${z.n}日</small></div>`
   }).join('')}</div>
    <div class="b46delta"><b>B − A　${esc(c.diff)}</b><span>${!c.delta?'中央値は同じ':x.s==='gym'?(c.delta>0?'Bが多い':'Bが少ない'):(c.delta<0?'Bが短い':'Bが長い')}</span></div>
    <svg viewBox="0 0 296 101" width="100%" aria-hidden="true">
     <path d="M6 21H290 M6 53H290 M6 85H290" fill="none" stroke="#396065" stroke-dasharray="3 5"/>
     <polyline fill="none" stroke="#91aeb5" stroke-width="1.5" points="${path}"/>${dots}</svg>
    <div class="b46head"><small>${isoOf(xs[0].d)}</small><small>記録順</small><small>${isoOf(xs.at(-1).d)}</small></div>
    <small>表示範囲　${esc(show(x,mn))} 〜 ${esc(show(x,mx))}</small></div>`;
  }
  function result(saved=null,info=''){
   const x=saved||s.work,c=compare(x),mock=x.token==='demo';
   if(!c)return edit();
   s.page=saved?'view':'result';s.last=saved;
   const analysis=c.A.n<3||c.B.n<3?'片方が3日未満です。少ない記録の数値として見てください。':c.A.n!==c.B.n?'日数が違います。直近の同じ日数でも比べられます。':'各日で一番よい記録を1つずつ採用。';
   const stats=['a','b'].map(k=>{
    const y=k==='a'?c.A:c.B;
    return `<div class="b46lite"><b>${esc(groupName(x,k))}</b>
     <p>平均 ${esc(show(x,y.avg))}　／　範囲 ${esc(show(x,y.min))} 〜 ${esc(show(x,y.max))}</p>
     ${y.rows.map(r=>`<div class="b46row">${mock?isoOf(r.d):dayLink(r.d)}<b>${esc(show(x,r.v))}</b></div>`).join('')}</div>`;
   }).join('');
   let updates='';
   if(saved){
    const g=findGroup(x.token),live=new Map((g?.days||[]).map(y=>[y.d,y.v]));
    const n=x.rows.filter(y=>live.get(y.d)!==y.v).length,newDays=(g?.days||[]).filter(y=>y.d>Math.max(...x.rows.map(y=>y.d))).length;
    updates='<div class="b46lite"><b>保存時の値　'+isoOf(x.when)+'</b><p>変更・削除 '+n+'日　／　その後の記録 '+newDays+'日</p>'+
     (g?.days.length>1?button('again','今の記録で組み直す','','b46wide'):'')+'</div>';
   }
   paint(head(mock?'見本 ・ 比較結果':saved?'保存した比較':'比較結果',saved?button('archive','一覧へ'):button('back','日を選び直す'))+
    chart(x,c)+(!saved&&s.plan.previous?button('before','自動で分ける前に戻す','','b46wide'):'')+'<p>'+analysis+'</p>'+tip()+
    (!saved&&c.A.n!==c.B.n?button('equal','直近の同じ日数で比べる','','b46wide'):'')+
    '<details><summary>各日の値・平均・範囲</summary><small>'+definition[x.s]+' 中央値は値を並べて中央を選び、偶数のときは中央2日の平均です。</small>'+stats+'</details>'+
    (mock?'<p>見本の結果は保存されません。</p>'+button('home','自分の記録を選ぶ','','b46go'):
     sourceTag(x.source,!saved)+updates+
     (saved?(x.note?'<p class="b46note">'+esc(x.note)+'</p>':'')+button('remove','この比較を削除','','b46link'):
      `<label>気づき・次に試すこと（任意）<textarea rows="2" maxlength="300" id="b46note" placeholder="例　次は休憩時間も揃えてみる">${esc(x.note)}</textarea></label>
      ${button('save','比較をこの端末に保存','','b46go')}<small>選んだ日の数値・条件・メモを保存します。元の記録を消しても、保存した比較には残ります。</small>`)+
     '<div class="b46actions">'+tool('agenda45','練習を予定する')+button('home','別の記録へ')+'</div>'),info);
   if(el('b46note'))el('b46note').oninput=e=>x.note=e.target.value;
  }
  function archive(info=''){
   s.page='archive';
   if(!data){choose();return}
   paint(head('保存した比較',home())+(s.undo?button('undo','直前の削除を戻す','','b46wide'):'')+
    (data.xs.length?'<input id="b46filter" placeholder="名前・条件・メモで探す" type="search" maxlength="80" aria-label="保存分を検索" value="'+esc(s.filter)+'"><div id="b46history"></div>':'<p>比較を保存するとここで開けます。</p>')+
    '<small>同じブラウザに60件まで。端末の引っ越しには含まれません。</small>',info);
   if(!el('b46filter'))return;
   const render=()=>{
    const words=s.filter.trim().split(/\s+/g).map(norm46);
    el('b46history').innerHTML=data.xs.filter(x=>words.every(k=>norm46([x.label,x.a,x.b,x.note,sports[x.s],paper(x.source)?.title||''].join(' ')).includes(k))).map(x=>
     `<button class="b46option" type="button" data-b46="load" data-arg="${esc(x.id)}"><span><small>${isoOf(x.when)}　${sports[x.s]}</small><b>${esc(x.label)}</b><small>${esc(x.a)} ／ ${esc(x.b)}</small></span><em>${esc(compare(x).diff)} ›</em></button>`).join('')||'<p>条件に合う比較がありません。</p>';
   };
   el('b46filter').oninput=e=>{s.filter=e.target.value;render()};render();
  }
  function refresh(){
   if(s.page==='edit')edit();
   else if(s.page==='result')result();
   else if(s.page==='view'&&s.last)result(s.last);
   else if(s.page==='archive')archive();
   else choose();
  }
  body.onclick=e=>{
   const t=e.target.closest('[data-b46]');if(!t||t.disabled)return;
   const k=t.dataset.b46,v=t.dataset.arg,x=s.work,p=s.plan;
   if(k==='home'){s.work=null;s.plan=null;choose()}
   if(k==='exit')p.from==='archive'?archive():choose();
   if(k==='sport'){s.sport=v;s.max=8;choose()}
   if(k==='reset'){s.term='';s.max=8;choose()}
   if(k==='more'){s.max+=8;listing()}
   if(k==='papers'){s.returnTo=s.page;s.max=8;paperPicker()}
   if(k==='moreP'){s.max+=8;paperPicker()}
   if(k==='cancelPaper'||k==='attach'||k==='unlink'){
    if(k!=='unlink')s.page=s.returnTo;
    if(k!=='cancelPaper'){
     const next=k==='unlink'?'':sourceId(v);
     if(s.page==='result')x.source=next;else s.source=next;
    }
    refresh();
   }
   if(k==='pick')initialize(groups[+v]);
   if(k==='demo')initialize(sample(sports[s.sport]?s.sport:'gym'));
   if(k==='example')initialize(sample(v));
   if(k==='back')edit();
   if(k==='split'){resetNames();split(v);rows()}
   if(k==='auto')automatic(v);
   if(k==='before'){
    const prev=p.previous;x.a=prev.a;x.b=prev.b;x.rows.forEach((r,i)=>r.g=prev.g[i]);
    p.previous=null;p.automatic=null;edit();
   }
   if(k==='cut'){
    const d=dayOf(el('b46cut').value);
    if(!validDay(d)||d<=x.rows[0].d||d>x.rows.at(-1).d)return error('A と B に記録が残るよう、最初の記録より後の日付を選んでください。');
    el('b46err').textContent='';resetNames();split('date',d);rows();
   }
   if(k==='mark'){
    const [d,g]=v.split('-');resetNames();x.rows.find(y=>y.d===+d).g=g;rows();
    el('b46days').querySelector('[data-arg="'+v+'"]')?.focus({preventScroll:true});
   }
   if(k==='old'||k==='new'){p.offset+=k==='old'?6:-6;rows();el('b46days').scrollIntoView({block:'nearest'})}
   if(k==='result')result();
   if(k==='equal'){
    const c=compare(x),n=Math.min(c.A.n,c.B.n);
    for(const z of [c.A,c.B])for(const r of z.rows.slice(0,z.n-n))r.g='';
    result(null,'各組の直近'+n+'日を選びました。');
   }
   if(k==='archive')archive();
   if(k==='save'&&x.token!=='demo'){
    if(p.automatic){
     const o=autoOptions(x).find(y=>y.k===p.automatic.k);
     if(!o||JSON.stringify([o.a,o.b,o.g])!==p.automatic.proof)return error('比較に使った条件が変わりました。日を選び直してから、再度自動で分けてください。');
    }
    const live=new Map((collect().find(y=>y.token===x.token)?.days||[]).map(r=>[r.d,r.v]));
    const z={...x,id:uid(),when:today(),rows:x.rows.filter(r=>r.g).map(r=>({...r})),a:x.a.trim()||'条件 A',b:x.b.trim()||'条件 B'};
    if(z.rows.some(r=>live.get(r.d)!==r.v))return error('練習の記録が変わりました。比較を開き直して、最新の記録を選んでください。');
    if(write([z,...(data?.xs||[])])){s.filter='';s.undo=null;result(z,'比較を保存しました。')}
   }
   if(k==='load')result(data.xs.find(z=>z.id===v));
   if(k==='again'){
    const g=findGroup(s.last.token);
    if(!g||g.days.length<2)return;
    initialize(g,s.last);
   }
   if(k==='remove')paint(head('比較を削除',button('cancel','戻る'))+'<p>'+esc(s.last.label)+'</p><p>この比較と付属のメモだけを削除します。練習記録や研究の保存には影響しません。</p>'+button('confirm','この比較を削除','','b46go'));
   if(k==='cancel')result(s.last);
   if(k==='confirm'){
    const prev=data.xs;
    if(write(prev.filter(z=>z.id!==s.last.id))){s.undo=prev;s.last=null;archive('比較を削除しました。')}
   }
   if(k==='undo'&&s.undo&&write(s.undo)){s.undo=null;archive('削除を取り消しました。')}
  };
  refresh();
 }
 return {open,start};
})();
