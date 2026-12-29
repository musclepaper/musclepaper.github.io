// 端末の練習履歴だけで候補を作る。過去の数値は新しい実績にしない。
const sequence72=(()=>{
 'use strict';
 const days=90,cap=16;
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/\s/g,'');
 const viable=n=>typeof n==='string'&&n.trim()&&n.length<=60&&!/[\x00-\x1f]/.test(n);
 function history(xs,last){
  const moves=new Map(),sessions=[];
  for(const l of xs){
   if(l.k!=='g'||l.d>last||l.d<last-days+1)continue;
   const entries=new Map();
   for(const [n,sets] of l.x){
    if(!viable(n))continue;
    const work=sets.filter(s=>s[2]!=='u'&&Number.isFinite(s[1])&&s[1]>0);
    if(!work.length)continue;
    if(!entries.has(n))entries.set(n,[]);
    entries.get(n).push(...work);
   }
   const names=[...entries.keys()];
   if(!names.length)continue;
   sessions.push({date:l.d,names});
   for(const [name,sets] of entries){
    if(!moves.has(name))moves.set(name,{name,dates:new Set(),date:0});
    const a=moves.get(name);
    a.dates.add(l.d);
    if(l.d>=a.date){a.date=l.d;a.qty=sets.length;a.example=kindOf(sets[0][2])?null:sets[0]}
   }
  }
  return {moves,sessions};
 }
 function paired(h,name,skip){
  const hits=new Map();
  if(!name)return hits;
  for(const s of h.sessions){
   const i=s.names.indexOf(name);if(i<0)continue;
   for(let j=0;j<s.names.length;j++){
    const target=s.names[j];if(target===name||skip.has(target))continue;
    if(!hits.has(target))hits.set(target,{next:0,count:0,last:0});
    const a=hits.get(target);
    a.count++;if(j===i+1)a.next++;a.last=Math.max(a.last,s.date);
   }
  }
  return new Map([...hits].sort(([,a],[,b])=>b.next-a.next||b.count-a.count||b.last-a.last));
 }
 // 候補だけを並べ替える。書きかけのインクと数値は触らない。
 function next(name,taken,d){
  if(!name)return [];
  const h=history(logs(),Math.min(today(),d-1));
  return [...paired(h,name,new Set(taken))].filter(([,a])=>a.next>=2).slice(0,2).map(([n])=>n);
 }
 function open(body){
  const host=document.createElement('section');
  host.id='seq72';body.append(host);
  const get=key=>{try{return localStorage.getItem(key)}catch{return undefined}};
  const src=get(LK),stamp=today();
  const profile=history(logs(),stamp);
  const rows=[...profile.moves.values()].map((a,i)=>{
   const part=partName(partOf(a.name))||'その他';
   return {...a,part,i,q:norm(a.name+' '+part)};
  });
  const parts=[...new Set(rows.map(r=>r.part))];
  const ready=()=>{const d=get(DK);return (d===null||d==='null')&&!draft()&&!failed};
  const err='下書きがあるか保存先を確認できません。上書きせず、先にトレ記録を確認してください。';
  const field=sel=>host.querySelector(sel);
  const route='<a href="#log">トレ記録へ　›</a>';
  const header='<h2>履歴から組む</h2>';
  if(!rows.length||!ready()){
   host.innerHTML=header+'<p>'+(!ready()?err:'直近90日間に筋トレを記録すると、別々の日の種目を組み合わせて使えます。')+'</p>'+route;return;
  }
  const chosen=[];
  let shown=8;
  const btn=(op,title,attr='')=>'<button type="button" data-q72="'+op+'" '+attr+'>'+title+'</button>';
  const blocked=ok=>ok?'':' disabled';
  const range=(a,b)=>Math.max(1,Math.min(a,b));
  const picked=i=>chosen.find(x=>x.i===i);
  const item=n=>esc(n);
  host.innerHTML=header+'<p>過去90日から、やりたい順に選択。別の日の種目も組み合わせられます。</p>'+
   '<div id="sq72Picked"></div><div id="sq72Hint" role="status"></div><div id="sq72Controls">'+
   '<input type="search" aria-label="履歴の種目を検索" placeholder="種目・部位で絞り込み" maxlength="60" autocomplete="off">'+
   '<div><select aria-label="部位"><option value="">全部位</option>'+parts.map(p=>'<option>'+esc(p)+'</option>').join('')+'</select>'+
   '<select aria-label="候補の並び順"><option value="usual">いつもの順</option><option value="freq">よく行う順</option><option value="recent">最近の順</option><option value="gap">間が空いた順</option></select></div></div>'+
   '<div id="sq72Options"></div><details><summary>候補の決め方</summary><p>通常のセットと補助などの親セットを数え、アップは除きます。「いつもの順」は選択前は日数が多い順、選択後は最後の種目のすぐ次に行った回数、同じ練習に入れた回数の順です。記録の順番を使うので、実際の実施順と違うことがあります。</p></details>'+
   '<div id="sq72Dock" hidden></div>';
  const pickedList=field('#sq72Picked'),opts=field('#sq72Options'),dock=field('#sq72Dock'),hint=field('#sq72Hint');
  const filter=field('input'),[part,order]=host.querySelectorAll('select');
  const count=()=>chosen.reduce((n,a)=>n+a.qty,0);
  function status(){
   dock.hidden=!chosen.length;
   dock.innerHTML=chosen.length?btn('check',chosen.length+'種目・'+count()+'セットを確認　›'):'';
  }
  function drawSelected(){
   pickedList.innerHTML=chosen.map(({i,qty},j)=>'<div class="sq72Item"><div class="sq72Title"><b>'+(j+1)+'　'+item(rows[i].name)+'</b>'+btn('remove:'+i,'外す')+'</div>'+
    '<div class="sq72Line">'+btn('minus:'+i,'−','aria-label="セットを減らす"'+blocked(qty>1))+'<span>'+qty+' セット</span>'+btn('plus:'+i,'＋','aria-label="セットを増やす"'+blocked(qty<20))+
    btn('up:'+i,'↑','aria-label="前に移動"'+blocked(j>0))+btn('down:'+i,'↓','aria-label="後ろに移動"'+blocked(j+1<chosen.length))+'</div></div>').join('');
   status();
  }
  function options(){
   const last=rows[chosen.at(-1)?.i],q=norm(filter.value);
   const pairs=order.value==='usual'?paired(profile,last?.name,new Set(chosen.map(x=>rows[x.i].name))):new Map();
   const list=rows.filter(a=>!picked(a.i)&&(!part.value||part.value===a.part)&&(!q||a.q.includes(q))).sort((a,b)=>{
    const x=pairs.get(a.name),y=pairs.get(b.name);
    if(order.value==='gap')return a.date-b.date||b.dates.size-a.dates.size;
    if(order.value==='recent')return b.date-a.date||b.dates.size-a.dates.size;
    return (y?.next||0)-(x?.next||0)||(y?.count||0)-(x?.count||0)||b.dates.size-a.dates.size||b.date-a.date;
   });
   const caption=last&&pairs.size?'「'+esc(last.name)+'」と組んだ種目を優先':'直近90日の記録';
   opts.innerHTML='<div class="sq72Cap">'+caption+'　'+list.length+'種目</div>'+list.slice(0,shown).map(a=>{
    const x=pairs.get(a.name),s=a.example;
    const when=a.date===stamp?'今日':(stamp-a.date)+'日前';
    const val=s?' ・ 1組目 '+(s[0]?s[0]+'kg × ':'')+s[1]+unitOf(a.name):'';
    const info=x?(x.next?'次に実施 '+x.next+'回':'同じ練習 '+x.count+'回'):a.dates.size+'日';
    return btn('add:'+a.i,'<span><b>'+item(a.name)+'</b><small>'+when+' ・ '+a.qty+'セット'+esc(val)+'</small></span><em>'+info+'</em><i>＋</i>','class="sq72Choice"'+blocked(chosen.length<cap));
   }).join('')+(shown<list.length?btn('more','もっと見る'):'')+
   (list.length?'':'<p>'+(rows.length===chosen.length?'全種目を選びました。':'条件に合う記録がありません。'+btn('clear','絞り込みを解除'))+'</p>');
  }
  function reset(){filter.value=part.value='';shown=8;options()}
  filter.oninput=part.onchange=order.onchange=()=>{shown=8;options()};
  function review(){
   field('#sq72Controls').hidden=true;opts.hidden=true;field('details').hidden=true;
   pickedList.innerHTML='<div class="sq72Preview"><strong>今日の下書き　'+count()+'セット</strong>'+
    chosen.map(({i,qty},j)=>'<div><b>'+(j+1)+'　'+item(rows[i].name)+'</b><span>'+qty+'セット</span></div>').join('')+
    '<p>種目とセット数だけを使います。重量と回数は空欄で、まだ履歴には入りません。</p></div>';
   dock.innerHTML=btn('edit','戻って編集')+btn('start','この順で始める');
  }
  host.onclick=e=>{
   const b=e.target.closest('[data-q72]');
   if(!b||!host.contains(b)||b.disabled)return;
   const [op,id]=b.dataset.q72.split(':'),i=Number(id),j=chosen.findIndex(x=>x.i===i);
   hint.textContent='';
   if(op==='more'){shown+=12;options();return}
   if(op==='clear'){reset();return}
   if(op==='check'&&chosen.length){review();pickedList.scrollIntoView({block:'nearest'});return}
   if(op==='start'&&chosen.length){
    if(!ready()||src===undefined||src!==get(LK)||stamp!==today()){
     hint.innerHTML='<p>'+(!ready()?err:'記録または日付が変わりました。いったん閉じて選び直してください。')+'</p>'+route;hint.scrollIntoView({block:'nearest'});return;
    }
    const names=chosen.map(a=>rows[a.i].name);
    const items=chosen.map((a,n)=>[names[n],a.qty,0,restOf(names[n])]);
    b.disabled=true;
    if(startLog(nameFor(names),items,'',true,true)){host.closest('dialog')?.close();return}
    b.disabled=false;hint.textContent='下書きを保存できません。端末の空き容量をご確認ください。';hint.scrollIntoView({block:'nearest'});return;
   }
   if(op==='edit'){field('#sq72Controls').hidden=opts.hidden=field('details').hidden=false}
   else if(op==='add'&&j<0&&rows[i]&&chosen.length<cap){
    const qty=range(20,rows[i].qty);
    chosen.push({i,qty});
    if(rows[i].qty>20)hint.textContent='1種目あたり20セットまでです。';
    if(chosen.length===cap)hint.textContent='一度に選べるのは16種目までです。';
    part.value=filter.value='';shown=8;
   }else if(j<0)return;
   else if(op==='remove')chosen.splice(j,1);
   else if(op==='minus'||op==='plus')chosen[j].qty=range(20,chosen[j].qty+(op==='plus'?1:-1));
   else if(op==='up'&&j>0||op==='down'&&j+1<chosen.length)chosen.splice(j+(op==='up'?-1:1),0,chosen.splice(j,1)[0]);
   drawSelected();options();
   const focus=op==='add'?field('[data-q72="remove:'+i+'"]'):field('[data-q72="'+b.dataset.q72+'"]');
   if(focus){focus.focus({preventScroll:true});focus.closest('.sq72Item').scrollIntoView({block:'nearest'})}
  };
  options();
 }
 return {open,next};
})();
