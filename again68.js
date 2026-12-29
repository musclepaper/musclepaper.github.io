// Saved results stay read-only. Build a blank workout, never duplicate results.
(()=>{
 'use strict';
 const sessions=(day,id)=>logs().filter(x=>x.k==='g'&&x.d===day&&(!id||x.id===id));
 function open(trigger){
  if(document.querySelector('dialog[open]'))return;
  const day=Number(trigger.dataset.again68),id=trigger.dataset.workout68||'',base=today();
  if(!Number.isInteger(day)||day<18000||day>base)return;
  const source=sessions(day,id),snapshot=JSON.stringify(source);
  const items=source.flatMap(({n,x})=>x.map(([name,sets,high])=>({group:n,name,sets,high})));
  const dlg=document.createElement('dialog');
  dlg.id='again68';dlg.setAttribute('aria-labelledby','again68Title');
  dlg.innerHTML='<header><div><small>'+esc(dstr(day))+' の筋トレ</small><h2 id="again68Title">今日の種目を選ぶ</h2></div><button type="button" data-a68="close" autofocus>閉じる</button></header>'+
   '<div class="body68"><div class="count68"><b id="a68Summary"></b><button type="button" data-a68="all">すべて外す</button></div>'+
   '<div class="list68"></div><p>種目・セット数・アップの区別を引き継ぎます。重さと回数は空欄で、補助・ドロップ・休憩付きの組は通常セットで始めます。</p></div>'+
   '<footer><div role="status"></div><button type="button" data-a68="start"></button></footer>';
  document.body.appendChild(dlg);
  const q=s=>dlg.querySelector(s),list=q('.list68'),start=q('[data-a68=start]'),all=q('[data-a68=all]'),status=q('[role=status]');
  // The DOM is the current order, original array indexes stay stable across moves.
  list.innerHTML=items.map(({name,sets,group},i)=>{
   const hint=sets.find(s=>kindOf(s[2])!=='u')||sets[0],peak=(hint[0]?hint[0]+'kg × ':'')+hint[1]+unitOf(name);
   return '<div class="item68" data-index="'+i+'"><label><input type="checkbox" checked><span><b>'+esc(name)+'</b>'+
    '<small>'+(source.length>1?esc(group)+' ・ ':'')+sets.length+'セット　'+esc(peak)+'</small></span></label>'+
    '<button type="button" data-a68="up" aria-label="'+esc(name)+'を一つ上へ">↑</button>'+
    '<button type="button" data-a68="down" aria-label="'+esc(name)+'を一つ下へ">↓</button></div>';
  }).join('');
  const rows=()=>Array.from(list.children);
  const selected=()=>rows().filter(el=>el.querySelector('input').checked).map(el=>items[+el.dataset.index]);
  const refresh=()=>{
   const work=selected(),count=work.length;
   q('#a68Summary').textContent=count+'種目 ・ '+work.reduce((s,x)=>s+x.sets.length,0)+'セット';
   all.textContent=count===items.length?'すべて外す':'すべて選ぶ';
   all.disabled=!items.length;
   start.textContent=count?count+'種目で記録を始める':'種目を選んでください';
   start.disabled=!count;
   for(const row of rows()){
    row.querySelector('[data-a68=up]').disabled=!row.previousElementSibling;
    row.querySelector('[data-a68=down]').disabled=!row.nextElementSibling;
   }
  };
  function guard(){
   if(today()!==base||!items.length||JSON.stringify(sessions(day,id))!==snapshot)return '日付か履歴が変わりました。履歴を開き直してください。';
   try{
    const raw=localStorage.getItem(DK);
    if((raw!==null&&raw!=='null')||failed)return '入力途中の筋トレがあります。今日の記録を確認してください。';
   }catch{return '保存先を確認できないため開始できません。'}
   return '';
  }
  const block=msg=>{status.textContent=msg;start.disabled=true};
  dlg.addEventListener('close',()=>dlg.remove(),{once:true});
  dlg.addEventListener('change',()=>{refresh();const reason=guard();if(reason)block(reason)});
  dlg.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   const key=b.dataset.a68;
   if(key==='close'){dlg.close();return}
   if(key==='start'){
    const reason=guard();if(reason)return block(reason);
    const work=selected();if(!work.length)return;
    const name=source.length===1&&items.length===work.length?source[0].n:nameFor(work.map(m=>m.name));
    const plan=work.map(m=>[m.name,m.sets.length,m.high,restOf(m.name),m.sets.map(s=>kindOf(s[2])==='u'?'u':'')]);
    if(!startLog(name,plan,'',true,true))return block('下書きに保存できませんでした。ほかの画面と端末の空きを確認してください。');
    dlg.close();return;
   }
   if(key==='all'){
    const on=selected().length!==items.length;
    for(const input of list.querySelectorAll('input'))input.checked=on;
   }else{
    const row=b.closest('.item68');
    if(key==='up'&&row.previousElementSibling)row.previousElementSibling.before(row);
    if(key==='down'&&row.nextElementSibling)row.nextElementSibling.after(row);
   }
   refresh();
   if(b.closest('.item68'))(b.disabled?b.closest('.item68').querySelector('input'):b).focus();
   const reason=guard();if(reason)block(reason);
  });
  refresh();const reason=guard();if(reason)block(reason);
  dlg.showModal();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('button[data-again68]');
  if(b&&!b.disabled)open(b);
 });
})();
