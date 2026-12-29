// ノートで書く前に見る、同一種目の実績。選択日以前のうち前日まで、端末に保存した履歴だけを使用。
window.ref67=(()=>{
 const primary=s=>s[2]!=='u'&&s[1]>0;
 const stamp=(day,full=false)=>isoOf(day).slice(full?0:5).replaceAll('-','/');
 const fmt=(s,u)=>s?(s[0]?s[0]+'kg × ':u==='回'?'自重 × ':'')+s[1]+u:'—';
 function collect(n,d,src){
  const dates=new Map();
  for(const l of src){
   if(l.k!=='g'||l.d>=d||l.d>today())continue;
   for(const [name,sets] of l.x){
    if(name!==n||!sets.length)continue;
    if(!dates.has(l.d))dates.set(l.d,[]);
    dates.get(l.d).push(...sets);
   }
  }
  const days=[...dates].sort((a,b)=>b[0]-a[0]).map(([date,sets])=>({date,sets,work:sets.filter(primary)})).filter(day=>day.work.length);
  const unit=unitOf(n);
  let best=null,most=null;
  for(const item of days){
   for(const s of item.work){
    if(!best||s[0]>best.s[0]||s[0]===best.s[0]&&s[1]>best.s[1])best={date:item.date,s};
    if(!most||s[1]>most.s[1]||s[1]===most.s[1]&&s[0]>most.s[0])most={date:item.date,s};
   }
  }
  return {days,best,most,unit};
 }
 function other(v,n){
  const k=kindOf(v[2]);
  if(k==='u')return 'アップ';
  if(k==='f')return '補助でさらに '+v[2][1]+'回';
  if(k==='p')return v[2][1]+'秒後にさらに '+v[2][2]+'回';
  if(k==='d')return 'ドロップ　'+v[2][1].map(s=>fmt(s,unitOf(n))).join(' → ');
  return '';
 }
 function show(n,d,data,fill){
  if($('past67')||!data.days.length||ntD!==d||ntCur()!==n)return;
  const {days,best,most,unit}=data;
  const seq=ntSeq35,writing=ntPad.length||ntS||nt37Unclear();
  const canUse=s=>fill&&!writing&&nt37Can(s.slice(0,2))&&/^\d{1,3}(?:\.\d{1,2})?$/.test(String(s[0]));
  const dlg=document.createElement('dialog');dlg.id='past67';dlg.setAttribute('aria-labelledby','past67title');
  const metric=(v,head)=>'<div><small>'+head+'</small><strong>'+esc(fmt(v.s,unit))+'</strong><span>'+stamp(v.date,true)+'</span></div>';
  const byWeight=best.s[0]>0;
  dlg.innerHTML=`<header><div><small>トレ履歴　${days.length}日分</small><h2 id="past67title">${esc(n)}</h2></div><button class="x" aria-label="閉じる" type="button">×</button></header>
   <div class="tops67">${metric(best,byWeight?'MAX重量':'最多'+(unit==='回'?'回数':'時間'))}${byWeight?metric(most,unit==='回'?'最多回数':'最長時間'):''}</div>
   <div class="prev67"><button type="button" id="p67Older">‹ 前へ</button><select aria-label="前の記録を選択" id="p67Dates">${days.map(({date},i)=>'<option value="'+i+'">'+(i?'':'前回　')+stamp(date,true)+'</option>').join('')}</select><button id="p67Later" type="button">次へ ›</button></div>
   <button type="button" id="p71Use">この日からまとめ入力　›</button>
   <small id="p68Hint" role="status">${writing?'書きかけの行を確認後にセットを使えます。':'1セットをタップして数字欄で調整できます。'}</small>
   <div id="p67List" aria-live="polite"></div>
   <small class="p67Rule">${stamp(d,true)} より前の同じ種目を日ごとにまとめています。MAXは実際に記録した本番の値です。アップ・補助分・休憩後の追加分・ドロップの各段・履歴に未反映のノートは含みません。</small>`;
  document.body.append(dlg);
  const sel=$('p67Dates'),older=$('p67Older'),later=$('p67Later');
  function draw(i){
   sel.value=String(i);older.disabled=i===days.length-1;later.disabled=i===0;
   const rows=days[i];let no=0;
   $('p67List').innerHTML='<div class="p67line"><b>'+rows.work.length+'セット</b><button type="button" id="p67Jump">'+(i?'前回に戻る':'MAXの日を見る')+'</button></div>'+
    rows.sets.map((s,j)=>{
     const note=other(s,n),record=best.s===s,can=canUse(s);
     const open=can?'<button type="button" data-use68="'+j+'"':'<div';
     const action=can?(Array.isArray(s[2])?'本番のみ':'入力へ')+' ›':'参照のみ';
     return open+' class="p67set'+(record?' top67':'')+'"><span>'+(primary(s)?++no:'—')+'</span><span class="p68Value"><b>'+esc(fmt(s,unit))+'</b>'+(record?' <strong>MAX</strong>':'')+(note?'<small>'+esc(note)+'</small>':'')+'</span><i>'+action+'</i>'+(can?'</button>':'</div>');
    }).join('');
   $('p67List').onclick=e=>{
    const hit=e.target.closest('[data-use68]');
    if(!hit||!dlg.open)return;
    const s=rows.sets[+hit.dataset.use68];
    if(seq!==ntSeq35||!canUse(s))return;
    const result=fill(n,rows.date,s);
    if(result===true)exit();
    else if(result)$('p68Hint').textContent=result;
   };
   const go=$('p67Jump'),at=days.findIndex(x=>x.date===best.date);
   go.hidden=!i&&!at;go.onclick=()=>draw(i?0:at);
  }
  sel.onchange=()=>draw(+sel.value);older.onclick=()=>draw(+sel.value+1);later.onclick=()=>draw(+sel.value-1);
  $('p71Use').onclick=()=>{
   if(!dlg.open||seq!==ntSeq35)return;
   const date=days[+sel.value].date;
   dlg.close();window.nt71.open(date,n);
  };
  const exit=()=>dlg.close();
  dlg.querySelector('.x').onclick=exit;dlg.onclose=()=>{window.removeEventListener('hashchange',exit);dlg.remove()};
  window.addEventListener('hashchange',exit);draw(0);dlg.showModal();
 }
 function mount(pick,fill){
  const b=document.createElement('button');b.id='n67Ref';b.type='button';b.hidden=true;
  pick.parentElement.after(b);
  let name,day,model;
  function refresh(n,force=false){
   if(!force&&name===n&&day===ntD)return;
   name=n;day=ntD;b.hidden=!n;
   if(!n)return;
   model=collect(n,day,logs());
   const {days,best,unit}=model;
   if(!days.length){
    b.className='none67';b.textContent='前日までの本番履歴なし　・　ノート一覧へ ›';
    b.setAttribute('aria-label',b.textContent);return;
   }
   const last=days[0],single=last.work.every(s=>s[0]===last.work[0][0]);
   const summary=single&&last.work.length>1?
     (last.work[0][0]?last.work[0][0]+'kg × ':'')+last.work.slice(0,3).map(s=>s[1]).join(' / ')+unit+(last.work.length>3?'…':''):
     fmt(last.work[0],unit)+(last.work.length>1?' ほか':'');
   const hdr=best.s[0]?'MAX重量':unit==='回'?'最多回数':'最長時間';
   b.className='';
   b.innerHTML='<span><small>前回 '+stamp(last.date)+' ・ '+last.work.length+'組</small><b>'+esc(summary)+'</b></span><span><small>'+hdr+' '+stamp(best.date)+'</small><b>'+esc(fmt(best.s,unit))+'</b></span><i aria-hidden="true">›</i>';
   b.setAttribute('aria-label','過去のセットを表示して入力　'+b.innerText);
  }
  b.onclick=()=>{
   refresh(ntCur(),true);
   if(!model?.days.length){$('n64Open')?.click();return}
   show(name,day,model,fill);
  };
  return refresh;
 }
 return Object.freeze({mount,collect});
})();
