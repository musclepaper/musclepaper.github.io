// Private visit-pass notebook. Independent from purchase, billing and attendance records.
const pass62=(()=>{
 const key='mp-visit-pass62',max=40,$=id=>document.getElementById(id),h=esc;
 const natural=(v,hi)=>Number.isSafeInteger(v)&&v>=0&&v<=hi;
 const date=d=>Number.isInteger(d)&&d>=10957&&d<=47481;
 const dateText=d=>isoOf(d).replaceAll('-','/');
 const money=n=>n.toLocaleString('ja-JP')+'円';
 const used=p=>p.prior+p.log.reduce((s,l)=>s+l.n,0),left=p=>p.total-used(p);
 const state=(p,d)=>!left(p)?'完了':p.until!==null&&p.until<d?'期限切れ':p.start>d?'利用前':'利用中';
 const active=(p,d)=>state(p,d)==='利用中';
 function valid(p){
  return !!p&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=60&&typeof p.type==='string'&&p.type.length<=24&&date(p.start)&&(p.until===null||date(p.until)&&p.until>=p.start)
   &&[p.paid,p.single].every(n=>n===null||natural(n,9999999))&&natural(p.total,500)&&p.total>0&&natural(p.prior,p.total)&&Array.isArray(p.log)&&p.log.length<=p.total
   &&p.log.every(l=>l&&natural(l.n,p.total)&&l.n>0&&date(l.d)&&l.d>=p.start&&(p.until===null||l.d<=p.until))&&used(p)<=p.total;
 }
 function read(){
  const raw=localStorage.getItem(key),list=raw===null?[]:JSON.parse(raw);
  if(!Array.isArray(list)||list.length>max||!list.every(valid))throw Error('invalid pass list');
  return {list,raw};
 }
 function cost(p){
  if(p.paid===null)return '';
  const avg=count=>money(Math.round(p.paid/count));
  let msg='使い切ると1回 約'+avg(p.total);
  if(used(p))msg+=' ・ 現在の実質単価 約'+avg(used(p));
  if(p.single!==null){
   const threshold=p.single===0?Infinity:Math.ceil(p.paid/p.single);
   msg+='<br>都度 '+money(p.single)+' と比較　'+(!p.paid?'券の代金は0円':threshold>p.total?'使い切っても都度が割安':used(p)>=threshold?'すでに都度の合計以下':'あと'+(threshold-used(p))+'回で都度の合計以下');
  }
  return msg;
 }
 function schedule(p,days,from,changes=new Map()){
  const begin=Math.max(from,p.start),need=left(p),week=new Set(days.filter(n=>natural(n,6)));
  if(!need||!week.size&&!changes.size)return null;
  const dates=[];
  // Even a plan with just one weekday needs at most 7 dates per remaining visit, plus skipped days.
  const last=p.until??(week.size?begin+7*(need+changes.size):Math.max(begin,...changes.keys()));
  for(let day=begin;day<=last&&dates.length<need;day++){
   if(changes.get(day)??week.has((day+4)%7))dates.push(day);
  }
  return {count:dates.length,short:need-dates.length,next:dates[0]??null,last:dates.at(-1)??null,finish:dates.length===need?dates.at(-1):null,dates};
 }
 const status=(p,d)=>{
  const t=state(p,d);
  if(t==='完了')return '使い切り';
  if(t==='期限切れ')return '期限切れ ・ 残り'+left(p)+'回';
  if(t==='利用前')return dateText(p.start)+' から';
  return p.until===null?'期限なし':p.until===d?'今日まで':p.until===d+1?'明日まで':'あと'+(p.until-d)+'日';
 };
 const btn=(a,label,i='',cls='',attrs='')=>'<button type="button" class="'+cls+'" data-p62="'+a+'" data-i="'+i+'" '+attrs+'>'+label+'</button>';
 const field=(id,label,val='',type='text',attr='')=>'<label>'+label+'<input id="p62'+id+'" type="'+type+'" value="'+h(val??'')+'" '+attr+'></label>';
 const num=(k,title,v)=>field(k,title,v,'text','inputmode="numeric" maxlength="9"');
 function open(){
  if(location.hash!=='#visit'||$('pass62')||document.querySelector('dialog[open]'))return;
  let raw,list,id=-1,dirty=false,mode='home',offset=0,choices=new Map(),undo=null,templates=[],busy=false;
  const d=document.createElement('dialog');d.id='pass62';d.setAttribute('aria-labelledby','p62Title');
  document.body.append(d);
  const error=t=>{const el=$('p62Error');el.textContent=t;el.hidden=false;el.scrollIntoView({block:'nearest'})};
  const leave=()=>{if(d.open)d.close()};
  const stop=()=>{if(!dirty||confirm('入力中の回数券を保存せず閉じますか？'))leave()};
  d.oncancel=e=>{e.preventDefault();stop()};
  addEventListener('hashchange',leave);
  d.onclose=()=>{removeEventListener('hashchange',leave);d.remove()};
  function render(title,body,footer='',sub='ジム・プール'){
   d.innerHTML=`<header><div><small>${sub}</small><h2 id="p62Title">${title}</h2></div>${btn('close','閉じる')}</header><div id="p62Main">${body}<p id="p62Error" role="alert" hidden></p></div>${footer?'<footer>'+footer+'</footer>':''}`;
   $('p62Main').scrollTop=0;dirty=false;
  }
  function write(next){
   try{
    if(localStorage.getItem(key)!==raw){error('別の画面で変更がありました。閉じてから開き直してください。');return false}
    if(next.length>max||!next.every(valid)){error('日付、回数、記入済みの利用日を確認してください。');return false}
    const updated=JSON.stringify(next);localStorage.setItem(key,updated);raw=updated;list=next;dirty=false;return true;
   }catch{error('保存できませんでした。端末の保存設定と空き容量を確認してください。');return false}
  }
  const card=(p,i,day)=>{
   const n=left(p),on=active(p,day),soon=on&&p.until!==null&&p.until-day<=7;
   return `<article class="${soon?'soon':''}">
     <small>${h(p.type||'回数券')}<b>${status(p,day)}</b></small>
     <h3>${h(p.name)}</h3>
     <div class="p62Balance"><span>残り <b>${n}</b> / ${p.total}回</span><span>${p.until!==null?'期限 '+dateText(p.until):'期限なし'}</span></div>
     <meter min="0" max="${p.total}" value="${n}" aria-label="残り${n}回"></meter>
     <div class="p62Row">${btn('detail','明細・利用日',i)}${on?btn('use','今日 1回使った',i,'accent'):''}</div>
    </article>`;
  };
  function home(msg=''){
   mode='home';id=-1;
   const day=today(),rows=list.map((p,i)=>({p,i})),byEnd=(a,b)=>(a.p.until??Infinity)-(b.p.until??Infinity)||a.i-b.i;
   const now=rows.filter(x=>active(x.p,day)).sort(byEnd),future=rows.filter(x=>state(x.p,day)==='利用前').sort((a,b)=>a.p.start-b.p.start);
   const old=rows.filter(x=>['完了','期限切れ'].includes(state(x.p,day))).reverse();
   const cards=arr=>arr.map(({p,i})=>card(p,i,day)).join('');
   const note=msg?'<div class="p62Banner" role="status">'+h(msg)+(undo?btn('undo','取り消す'):'')+'</div>':'';
   const intro=!rows.length?'<div class="p62Hello"><small>回数券手帳</small><h3>次に使う券を、期限順に。</h3><p>施設名・回数・期限を入れると、今日使える券から並びます。使いかけでも登録できます。</p></div>':'';
   render('回数券手帳',intro+note+
    (now.length?'<p class="p62Label">今日使える券　'+now.length+'冊 ・ 期限が近い順</p>'+cards(now):rows.length?'<p>今日使える券はありません。</p>':'')+
    (future.length?'<p class="p62Label">これから使える券</p>'+cards(future):'')+
    (old.length?'<details id="p62Old"><summary>使い切り・期限切れ（'+old.length+'）</summary>'+cards(old)+'</details>':'')+
    '<p class="p62Hint">この端末だけのメモです。券の購入、施設への連絡や自動消化はありません。期限は入力日を含みます。</p>',
    btn('new','＋ 回数券を登録','','accent',list.length>=max?'disabled':'')+(list.length>=max?'<small>上限40冊です</small>':''));
  }
  function edit(i){
   id=i;mode='edit';undo=null;
   const p=list[i]||{name:'',type:'',start:today(),until:null,prior:0,total:'',paid:null,single:null,log:[]};
   const options=i>=0?'':templates.length?'<label>候補や保存した施設から選ぶ<select id="p62From"><option value="">手入力</option>'+templates.map((v,i)=>'<option value="'+i+'">'+h(v.n)+(v.ticket!=null?' ・ 都度 '+money(v.ticket):'')+'</option>').join('')+'</select></label>':'';
   render(i<0?'回数券を登録':'回数券を訂正',options+field('Name','施設名',p.name,'text','maxlength="60" placeholder="ジムやプールの名前"')+
    field('Type','券の名前（任意）',p.type,'text','maxlength="24" placeholder="例　平日プール券"')+
    '<div class="p62Row">'+num('Total','合計回数（1〜500）',p.total)+num('Prior','登録前の使用回数',p.prior)+'</div>'+
    (p.log.length?'<small>登録後に記録した'+(used(p)-p.prior)+'回は別に集計します。</small>':'')+
    field('Start','利用開始日',isoOf(p.start),'date')+field('Until','最終利用日（空欄なら期限なし）',p.until===null?'':isoOf(p.until),'date')+
    '<details id="p62Costs" '+(p.single!==null||p.paid!==null?'open':'')+'><summary>都度料金と比べる（任意）</summary><div class="p62Row">'+num('Paid','1冊の金額（円）',p.paid)+num('Single','都度1回（円）',p.single)+'</div><small>利用料だけで比較します。料金はご自身でご確認ください。</small></details><div id="p62Preview" aria-live="polite"></div>',
    btn('back','戻る')+btn('save','保存','','accent'));
   preview();
  }
  const val=id=>$('p62'+id).value.trim();
  function integer(k,optional=false){
   const v=val(k).normalize('NFKC');return !v&&optional?null:/^\d+$/.test(v)?Number(v):NaN;
  }
  function when(k){
   const v=val(k),n=dayOf(v);return date(n)&&isoOf(n)===v?n:NaN;
  }
  function parse(){
   const p={name:val('Name'),type:val('Type'),total:integer('Total'),prior:integer('Prior'),start:when('Start'),until:val('Until')?when('Until'):null,paid:integer('Paid',true),single:integer('Single',true),log:list[id]?.log||[]};
   if(!p.name)return '施設名を入れてください。';
   if(!natural(p.total,500)||!p.total||!natural(p.prior,p.total)||used(p)>p.total)return '合計は1〜500回です。使用回数が合計を超えていないか確認してください。';
   if(!date(p.start)||p.until!==null&&(!date(p.until)||p.until<p.start)||$('p62Until').validity.badInput)return '日付を確認してください。最終利用日は開始日以降です。';
   if(p.start>today()&&used(p)>0)return '開始前の券には使用回数を付けられません。';
   if(![p.paid,p.single].every(v=>v===null||natural(v,9999999)))return '金額は0〜9,999,999の整数か空欄にしてください。';
   if(!valid(p))return '記録済みの利用日を含む日付にしてください。';
   return p;
  }
  function preview(){
   const p=parse();$('p62Preview').innerHTML=typeof p==='string'?'':'<b>残り '+left(p)+'回</b> ・ '+status(p,today())+'<br>'+cost(p);
  }
  function detail(i,msg=''){
   id=i;mode='detail';undo=null;offset=0;choices.clear();
   const p=list[i],day=today(),days=['日','月','火','水','木','金','土'];
   const end=Math.min(day,p.until??day);
   const dates=p.log.map((l,j)=>({...l,j})).sort((a,b)=>b.d-a.d||b.j-a.j);
   const plan=active(p,day)||state(p,day)==='利用前';
   render('明細・利用日',`<h3>${h(p.name)}</h3><small>${h(p.type)}　${dateText(p.start)} 〜 ${p.until===null?'期限なし':dateText(p.until)}</small>
    <div class="p62Banner"><b>残り ${left(p)} / ${p.total}回</b>　${status(p,day)}</div>
    ${msg?'<p role="status">'+h(msg)+'</p>':''}
    ${left(p)&&p.start<=end?'<div class="p62Row">'+field('Day','利用日',isoOf(end),'date','min="'+isoOf(p.start)+'" max="'+isoOf(end)+'"')+num('N','使った回数',1)+'</div>'+btn('add','この利用を記録',i,'accent'):''}
    ${plan?'<details id="p62Plan"><summary>通える曜日で使い切りを試算</summary><div id="p62Week">'+days.map((v,n)=>btn('day',v,n,'','aria-pressed="false"')).join('')+'</div><p id="p62Result" aria-live="polite">曜日か日付を選んでください。</p><div id="p62Calendar"></div><small>この画面だけの試算です。1日1回で、記録済みの今日は除きます。休館日や他の券は自動で反映しません。</small></details>':''}
    ${p.paid!==null?'<p class="p62Hint">1冊 '+money(p.paid)+'<br>'+cost(p)+'</p>':''}
    <h4>記録済み　${used(p)}回</h4>登録する前　${p.prior}回
    ${dates.map(l=>'<div class="p62Line">'+dateText(l.d)+'　'+l.n+'回'+btn('remove','利用を戻す',l.j)+'</div>').join('')}
    <div class="p62Line">${btn('edit','券を訂正',i)}${btn('drop','券を削除',i,'warn')}</div>`,btn('back','一覧へ'));
   if($('p62Calendar'))planner();
  }
  function planner(){
   const p=list[id],w=Array.from(d.querySelectorAll('#p62Week [aria-pressed=true]'),x=>+x.dataset.i);
   const day=today(),from=Math.max(day+(p.log.some(l=>l.d===day)?1:0),p.start),end=p.until??from+364;
   const s=schedule(p,w,from,choices),at=from+offset;
   const label=d=>['日','月','火','水','木','金','土'][(d+4)%7];
   const calendar=$('p62Calendar');
   const text=!s?'曜日か日付を選んでください。':(s.next!==null?'次は '+dateText(s.next)+'　':'')+(s.short?(p.until!==null?'期限までに使えるのは':'選んだ日は')+s.count+'回。残り'+s.short+'回分は別の日が必要です。':dateText(s.finish)+' に使い切る見込みです。');
   $('p62Result').textContent=text+(s&&s.short&&p.paid!==null&&s.count+used(p)>0?' 試算単価 約'+money(Math.round(p.paid/(s.count+used(p))))+'。':'');
   if(from>end){calendar.textContent='これから予定を追加できる日はありません。';return}
   const rows=[];
   for(let n=at;n<=Math.min(at+13,end);n++){
    const normal=w.includes((n+4)%7),on=choices.get(n)??normal,changed=choices.has(n),ignored=on&&s?.finish&&n>s.finish;
    const t=(on?ignored?'予備':'候補':'休み')+(changed?' ・ 変更':'');
    rows.push(btn('date','<span>'+label(n)+'</span><b>'+isoOf(n).slice(8)+'</b><i>'+(changed?(on?'＋':'−'):on?(ignored?'・':'✓'):'')+'</i>',n,changed?'changed':ignored?'beyond':'','aria-label="'+dateText(n)+' '+t+'" aria-pressed="'+on+'"'));
   }
   calendar.innerHTML='<div class="p62Shift">'+btn('prev','‹','','','aria-label="前の2週間" '+(!offset?'disabled':''))+'<b>'+dateText(at).slice(5)+' 〜 '+dateText(Math.min(end,at+13)).slice(5)+'</b>'+btn('next','›','','','aria-label="次の2週間" '+(at+14>end?'disabled':''))+'</div>'+
    '<div class="p62Cells">'+rows.join('')+'</div><small>日付を押して追加・除外。＋と−は個別変更、・は使い切った後の候補です。'+(p.until===null?'日付の変更は先の365日分です。':'')+'</small>'+
    (choices.size?btn('clear','日付変更 '+choices.size+'件をリセット'):'');
  }
  function add(i,n,day){
   const p=list[i],next=list.slice();
   if(!date(day)||!active(p,day)||day>today()||!natural(n,left(p))||n<1){error('利用できる日付と残り回数を確認してください。');return}
   if(p.log.some(l=>l.d===day)&&!confirm('その日はすでに記録があります。さらに'+n+'回分を追加しますか？'))return;
   next[i]={...p,log:p.log.concat({d:day,n})};
   const before=list;
   if(!write(next))return;
   if(mode==='home'){undo=before;home(p.name+'　1回使用 ・ 残り'+left(next[i])+'回')}
   else detail(i,n+'回の利用を記録しました。');
  }
  d.oninput=e=>{if(mode==='edit'){dirty=true;preview()}else if(mode==='detail'&&e.target.matches('input'))dirty=true};
  d.onchange=e=>{
   if(e.target.id!=='p62From'||!e.target.value)return;
   const row=templates[+e.target.value];$('p62Name').value=row.n.slice(0,60);$('p62Single').value=row.ticket??'';
   $('p62Costs').open=row.ticket!=null;dirty=true;preview();
  };
  d.onclick=e=>{
   const b=e.target.closest('[data-p62]');if(!b||busy&&b.dataset.p62==='use')return;
   const a=b.dataset.p62,i=+b.dataset.i;
   if(a==='close'){stop();return}
   if(dirty&&['new','edit','back','remove','drop'].includes(a)&&!confirm('未保存の入力を破棄しますか？'))return;
   if(a==='back'){if(mode==='edit'&&id>=0)detail(id);else home();return}
   if(a==='new'){edit(-1);return}
   if(a==='edit'||a==='detail'){a==='edit'?edit(i):detail(i);return}
   if(['day','prev','next','clear','date'].includes(a)){
    if(a==='day'){
     const selected=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(selected));
     for(const [n,flag] of choices)if((n+4)%7===i&&flag===selected)choices.delete(n);
    }
    if(a==='date'){
     const normal=d.querySelector('[data-p62=day][data-i="'+((i+4)%7)+'"]').getAttribute('aria-pressed')==='true';
     const next=b.getAttribute('aria-pressed')!=='true';
     if(next===normal)choices.delete(i);else choices.set(i,next);
    }
    if(a==='prev')offset=Math.max(0,offset-14);
    if(a==='next')offset+=14;
    if(a==='clear')choices.clear();
    planner();if(a==='date')d.querySelector('[data-p62=date][data-i="'+i+'"]')?.focus({preventScroll:true});return;
   }
   if(a==='save'){
    const p=parse();if(typeof p==='string'){error(p);return}
    if(id===-1&&list.some(x=>x.name===p.name&&x.type===p.type&&x.start===p.start&&x.until===p.until)&&!confirm('同じ施設・券名・期間があります。別の券として登録しますか？'))return;
    const next=list.slice();if(id>=0)next[id]=p;else next.push(p);
    if(write(next))home('保存しました。');return;
   }
   if(a==='undo'){if(undo&&write(undo)){undo=null;home('利用を取り消しました。')}return}
   if(a==='use'){busy=true;setTimeout(()=>busy=false,420);add(i,1,today());return}
   if(a==='add'){add(i,integer('N'),when('Day'));return}
   if(a==='remove'){
    const p=list[id],v=p.log[i];if(!confirm(dateText(v.d)+'の'+v.n+'回分を戻しますか？'))return;
    const next=list.slice();next[id]={...p,log:p.log.filter((_,j)=>j!==i)};
    if(write(next))detail(id,'利用を戻しました。');return;
   }
   if(a==='drop'&&confirm('この券と紐づく利用履歴を削除しますか？')&&write(list.filter((_,j)=>j!==i)))home('券を削除しました。');
  };
  try{
   const s=read();raw=s.raw;list=s.list;
   templates=vs42.sources().concat(vsGet().map(v=>({n:v.n,ticket:v.ownYen??null}))).filter(t=>t.n);
   home();
  }catch{render('回数券手帳','<p>手帳を読み込めないため、上書きを停止しました。サイトデータは消さずに保存設定を確認してください。</p>')}
  d.showModal();
 }
 document.addEventListener('click',e=>{if(e.target.closest?.('#p62Open'))open()});
 return {open,valid,used,left,state,cost,schedule};
})();
