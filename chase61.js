// Personal goals are local. Only an exact, explicit draft can enter the normal consultation flow.
const chase61=(()=>{
 const storage='mp-chase61',sports={gym:'筋トレ',swim:'水泳',hyrox:'HYROX'},rules=['1日でも達成','直近3日すべて','直近5日のうち3日'];
 const $=id=>document.getElementById(id),day=d=>isoOf(d).slice(5).replace('-','/');
 const demos=()=>[
  ['gym','ベンチプレス','100kg ・ 最多回数','回',0,[6,8,7,8,9,8,9],10],
  ['swim','100m クロール','25mプール ・ 最短タイム','秒',2,[74.5,73,72,71.54,70.25,69.82,70.01],70],
  ['hyrox','HYROX 練習','8 × 1km ・ 移動区間8件','秒',1,[4810,4808,4780,4741,4734.3,4740.1],4740]
 ].map(([sport,name,cond,unit,prec,values,start])=>({sport,name,cond,unit,prec,key:'demo-'+sport,points:values.map((v,i)=>[today()-3*(values.length-i-1),v]),down:unit==='秒',start}));
 const round=(s,v)=>Math.round(v*10**s.prec);
 function parse(s,text){
  const val=String(text).normalize('NFKC').trim(),a=val.split(':');
  if(a.length>(s.down?3:1)||!a.slice(0,-1).every(t=>/^\d{1,4}$/.test(t))||!/^\d{1,7}(\.\d+)?$/.test(a.at(-1))||(a.at(-1).split('.')[1]?.length||0)>s.prec||a.slice(1).some(n=>+n>=60))return null;
  const v=a.reduce((p,n)=>p*60+Number(n),0);
  return v>0&&v<1e7?round(s,v)/10**s.prec:null;
 }
 function fmt(s,v){
  if(!s.down)return (+v.toFixed(s.prec))+s.unit;
  const a=round(s,v),scale=10**s.prec,m=Math.floor(a/(scale*60));
  return (m>=60?Math.floor(m/60)+':'+String(m%60).padStart(2,'0'):m)+':'+(a%(60*scale)/scale).toFixed(s.prec).padStart(3+s.prec,'0');
 }
 function calc(s,v,r){
  const hit=p=>s.down?round(s,p[1])<=round(s,v):round(s,p[1])>=round(s,v);
  const p=s.points,best=p.reduce((b,x)=>round(s,x[1])*(s.down?-1:1)>=round(s,b[1])*(s.down?-1:1)?x:b);
  const window=[p.length,3,5][r],need=r?3:1,recent=p.slice(-window),hits=recent.filter(hit).length;
  const gap=x=>Math.max(0,(round(s,v)-round(s,x[1]))*(s.down?-1:1))/10**s.prec;
  const diff=x=>hit(x)?'到達':('あと'+gap(x)+s.unit+(s.down?'短縮':''));
  const first=p.find(hit),last=p.at(-1),ok=hits>=need&&recent.length===window;
  let add=0,series=recent.map(hit);
  while(series.length<window||series.filter(Boolean).length<need){series.push(true);if(series.length>window)series.shift();add++}
  return {hit,first,best,last,hits,ok,diff,add,status:ok?'達成':recent.length<window?'判定まであと'+(window-recent.length)+'日分':hits+'日到達 ／ '+need+'日必要',
   next:ok?'次回も「'+s.cond+'」と同じ条件で比べよう。':'次から毎回届けば、最短であと'+add+'日分の記録で達成。'};
 }
 function pins(){
  const raw=localStorage.getItem(storage),a=raw===null?[]:JSON.parse(raw);
  if(!Array.isArray(a)||a.length>5||!a.every(e=>e&&typeof e.key==='string'&&!e.key.startsWith('demo-')&&Number.isFinite(e.v)&&e.v>0&&e.v<1e7&&[0,1,2].includes(e.r)))throw Error();
  return {raw,a};
 }
 const drafts=new Map();
 function reply(raw){
  const q=String(raw).trim(),e=drafts.get(q);
  if(!e)return /^【(?:見本・)?目標相談】/.test(q)?'<p>「目標相談」で対象の記録を選び直し、最新の結果を確認できます。</p>':'';
  const s=(e.demo?demos():rise53.collect(true)).find(s=>s.key===e.key);
  if(!s)return '<p>対象の記録が見つかりません。「目標相談」で条件を選び直してください。</p>';
  const c=calc(s,e.v,e.r);
  return '<p><b>'+esc((e.demo?'見本の記録 ・ ':'')+s.name+'　'+fmt(s,e.v)+' '+c.status)+'</b></p><p>'+esc(s.cond+' ／ '+rules[e.r])+'</p><p>直近 '+day(c.last[0])+'　'+fmt(s,c.last[1])+'（'+c.diff(c.last)+'）<br>ベスト '+day(c.best[0])+'　'+fmt(s,c.best[1])+'（'+c.diff(c.best)+'）</p><p>'+esc(c.next)+' 記録した日だけで判定するよ。休んだ日は数えません。</p>';
 }
 function open(){
  if(location.hash!=='#ask'||$('chase61')||document.querySelector('dialog[open]'))return;
  const real=rise53.collect(true),examples=demos(),all=real.concat(examples),dialog=document.createElement('dialog');
  let entries=[],stamp,valid=true;
  try{const p=pins();entries=p.a;stamp=p.raw}catch{valid=false}
  const find=k=>all.find(s=>s.key===k),pin=k=>entries.find(e=>e.key===k);
  let current=find(entries[0]?.key)||all[0];
  dialog.id='chase61';dialog.setAttribute('aria-label','目標相談');
  dialog.innerHTML=`<header><div><small>もちマッチョに聞く</small><h2>目標まで、あとどれくらい？</h2></div><button id="q61Exit">閉じる</button></header>
   <div id="q61Body"><div id="q61Pins"></div>
    <details id="q61Filter"><summary>種目・条件で絞る（${real.length}件）</summary><input id="q61Search" aria-label="記録の絞り込み" type="search" placeholder="例　ベンチ 100kg" maxlength="60"><div id="q61Hits"></div></details>
    <label for="q61Pick">比べる記録</label><select id="q61Pick"></select>
    <div id="q61Hint"></div>
    <div class="q61Row"><label><span id="q61Label"></span><input id="q61Value" autocomplete="off" maxlength="18"></label><label>判定する記録日<select id="q61Rule">${rules.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')}</select></label></div>
    <div id="q61Results" aria-live="polite"></div>
    <div class="q61Row"><button id="q61Keep">この目標を保存</button><button id="q61Draft">質問欄へ</button></div>
    <small role="status" id="q61Status"></small>
    <small>数値の確認と下書きは回数に含みません。「聞く」で通常の相談として履歴に残ります。</small>
    <details><summary>判定の条件・保存先</summary>筋トレは通常セットで同じ重量の最多回数か同じ回数の最大重量。水泳はその日の距離合計か泳法・距離・プール長別の最短時間。HYROXは8×1kmで部門、練習・大会、移動区間数が一致する記録です。同じ日は1日分。未記録の日と未来日は含みません。目標はこの端末に5件まで。元の記録は変更しません。</details>
   </div>`;
  document.body.append(dialog);
  const pick=$('q61Pick'),value=$('q61Value'),rule=$('q61Rule'),save=$('q61Keep'),draft=$('q61Draft'),status=$('q61Status');
  pick.innerHTML=[...Object.keys(sports),'demo'].map(k=>{
   const list=k==='demo'?examples:real.filter(s=>s.sport===k);
   return list.length?'<optgroup label="'+(sports[k]||'見本')+'">'+list.map(s=>'<option value="'+esc(s.key)+'">'+(s.start?'見本 ・ ':'')+esc(s.name+' ／ '+s.cond)+'</option>').join('')+'</optgroup>':'';
  }).join('');
  const filter=$('q61Filter'),search=$('q61Search'),hits=$('q61Hits');
  filter.hidden=real.length<12;
  function narrow(){
   const normal=x=>x.normalize('NFKC').toLowerCase().trim(),words=normal(search.value).split(/\s+/);
   const rows=real.map((s,i)=>[i,sports[s.sport]+' ・ '+s.name+' ／ '+s.cond]).filter(([i,text])=>words.every(w=>normal(text).includes(w)));
   hits.innerHTML=rows.length?rows.slice(0,10).map(([i,text])=>'<button data-goal="'+i+'">'+esc(text)+'</button>').join('')+(rows.length>10?'<small>'+rows.length+'件中、先頭の10件です。条件を追加すると絞れます。</small>':''):'<small>一致する記録がありません。</small>';
  }
  filter.ontoggle=()=>{if(filter.open)narrow()};
  search.oninput=narrow;
  hits.onclick=e=>{const btn=e.target.closest('[data-goal]');if(!btn)return;choose(real[+btn.dataset.goal]);filter.open=false;value.focus();value.select()};
  const leave=()=>dialog.close();
  dialog.addEventListener('close',()=>{removeEventListener('hashchange',leave);dialog.remove()},{once:true});
  addEventListener('hashchange',leave);
  $('q61Exit').onclick=leave;
  const data=()=>({key:current.key,v:parse(current,value.value),r:+rule.value});
  function preview(){
   const s=current,{v,r}=data(),saved=pin(s.key),res=$('q61Results');
   save.hidden=!!s.start;save.disabled=!valid||!v||(!saved&&entries.length===5);
   save.textContent=saved?'目標を更新':'目標を保存';draft.disabled=!v;
   status.textContent=!valid?'保存済みの目標を読み込めないため、書き込みを停止しました。':!s.start&&!saved&&entries.length===5?'保存は5件まで。上の「外す」で空きを作れます。':'';
   if(!v){res.innerHTML='<p>0より大きい'+(s.down?'秒数または分:秒（秒は小数'+s.prec+'桁まで）':s.prec?'重量（小数3桁まで）':'整数')+'を入力してください。</p>';return}
   const c=calc(s,v,r),list=s.points.slice(-7),n=r===2?5:r?3:7;
   res.innerHTML=`<section><small>${s.start?'見本 ・ ':''}目標 ${fmt(s,v)} ${s.down?'以内':'以上'}</small>
    <b>${c.status}</b><div class="q61Dots">${list.map((p,i)=>'<span class="'+(i<list.length-n?'outside ':'')+(c.hit(p)?'hit':'')+'">'+day(p[0])+'<strong>'+(c.hit(p)?'✓':'−')+'</strong></span>').join('')}</div>
    ${[c.last,c.best].map((x,i)=>'<div class="q61Stat"><span>'+(i?'ベスト':'直近')+' '+day(x[0])+'</span><b>'+fmt(s,x[1])+'</b><span>'+c.diff(x)+'</span></div>').join('')}
    <p>${esc(c.next)}</p></section>
    <details><summary>${s.points.length}日分の内訳${c.first?' ・ 初到達 '+isoOf(c.first[0]):''}</summary>${s.points.slice().reverse().map(x=>'<div class="q61Stat"><span>'+isoOf(x[0])+'</span><b>'+fmt(s,x[1])+'</b><span>'+c.diff(x)+'</span></div>').join('')}</details>`;
  }
  function paintPins(){
   $('q61Pins').innerHTML=entries.map((e,i)=>{
    const s=find(e.key);
    return '<div><button data-key="'+i+'" '+(!s?'disabled':'')+'>'+(s?esc(s.name+' ・ '+s.cond+' → '+fmt(s,e.v)):'記録なし')+'</button><button aria-label="保存目標を外す '+(i+1)+'" data-drop="'+i+'">外す</button></div>';
   }).join('');
  }
  function choose(s){
   current=s;pick.value=s.key;
   const target=pin(s.key);
   $('q61Label').textContent='目標（'+(s.down?'分:秒 か 秒':s.unit)+'）';
   $('q61Hint').textContent=(s.start?(real.length?'見本 ・ ':'まだ対象の記録がないため見本を表示 ・ '):sports[s.sport]+' ・ ')+s.cond+'　直近 '+fmt(s,s.points.at(-1)[1]);
   value.inputMode=s.down?'text':s.prec?'decimal':'numeric';
   const v=target?.v??s.start??s.points.at(-1)[1];
   value.value=s.down?fmt(s,v):String(+v.toFixed(s.prec));rule.value=String(target?.r??0);
   preview();
  }
  function update(next,msg){
   try{
    if(!valid||pins().raw!==stamp){status.textContent='別の画面で変更されました。開き直して確認してください。';return}
    const raw=JSON.stringify(next);
    localStorage.setItem(storage,raw);stamp=raw;entries=next;
   }catch{status.textContent='保存できませんでした。端末の空き容量や保存設定を確認してください。';return}
   paintPins();preview();status.textContent=msg;
  }
  $('q61Pins').onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-key'))choose(find(entries[+b.dataset.key].key));
   else update(entries.filter((_,i)=>i!==+b.dataset.drop),'目標を外しました。元の記録は残ります。');
  };
  save.onclick=()=>{const e=data();if(!current.start&&e.v&&(entries.length<5||pin(e.key)))update([e,...entries.filter(x=>x.key!==e.key)],'この端末に目標を保存しました。')};
  draft.onclick=()=>{
   const s=current,e=data();if(!e.v)return;
   const q='【'+(s.start?'見本・':'')+'目標相談】'+s.name+'（'+s.cond+'）で'+fmt(s,e.v)+'を'+rules[e.r]+'。あとどのくらい？';
   drafts.set(q,{...e,demo:!!s.start});if(drafts.size>30)drafts.delete(drafts.keys().next().value);
   leave();consult40.fill(q);
  };
  pick.onchange=()=>choose(find(pick.value));rule.onchange=value.oninput=preview;
  paintPins();choose(current);dialog.showModal();
 }
 return {open,reply,parse,calc};
})();
