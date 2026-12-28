// 1行に複数のセットをまとめた旧ページにも対応。追加の回数は連続で行った回数とは別に扱う。
window.tech66=(()=>{
 function decode(k){
  if(typeof k!=='string')return null;
  const f=/^f([1-9]\d?)$/.exec(k),p=/^p([1-9]\d{0,2})\+([1-9]\d{0,2})$/.exec(k);
  return f&&+f[1]<=50?['f',+f[1]]:p?['p',+p[1],+p[2]]:null;
 }
 const set=(w,r,k)=>withKind([w,r],k==='u'?'u':decode(k));
 const tag=x=>kindOf(x)==='p'?' ＋'+x[1]+'秒後 '+x[2]+'回':kindOf(x)==='f'?' ＋補助'+x[1]+'回':'';
 const label=(k,fallback='')=>tag(decode(k))||fallback;
 const type=k=>k==='d'?'ドロップ':k==='u'?'アップ':label(k,'本番');
 function mount(active){
  active.insertAdjacentHTML('afterend',`<div id="actions66"><button type="button" id="tech66Open">補助・ドロップ・休憩</button><button type="button" id="ink66Open">筆跡を見る</button><button type="button" id="img66Open">全セット画像</button></div>`);
  $('tech66Open').onclick=()=>open();
  $('ink66Open').onclick=study;
  $('img66Open').onclick=()=>{
   if(wait())return;
   const {xs}=ntItems();
   if(nt37Unclear()||nt32Groups().error)return ntSay('あいまいな行やドロップを確認してください。');
   if(xs.length)allsets66.openNote(xs,ntD);
  };
 }
 function sync(){
  if(!$('actions66'))return;
  const any=ntRow.some(r=>r&&!r.skip&&r.s?.length);
  $('img66Open').hidden=!any;
  $('tech66Open').hidden=!any;
  $('actions66').classList.toggle('empty66',!any);
 }
 function wait(){
  if(location.hash!=='#note'||!ntP||$('panel66'))return true;
  if(ntS||ntPad.length||nt49?.pending()){ntSay('入力中の行や数字を追加するか、取り消してから開いてください。');return true}
  return false;
 }
 function panel(title){
  const d=document.createElement('dialog');
  d.id='panel66';d.setAttribute('aria-labelledby','t66Title');
  d.innerHTML='<header><div><small>'+esc(dstr(ntD))+'　手書きノート</small><h2 id="t66Title">'+title+'</h2></div><button type="button" aria-label="閉じる" class="x">×</button></header><div id="t66Body"></div>';
  document.body.append(d);
  const exit=()=>d.close();
  d.querySelector('.x').onclick=exit;
  window.addEventListener('hashchange',exit);
  d.onclose=()=>{window.removeEventListener('hashchange',exit);d.remove()};
  d.showModal();return d;
 }
 // When a set has its own technique, split just this row. Keep every original stroke exactly once.
 function rebuild(base,rows,t,k){
  const {i,j}=t,src=rows[i];
  const segments=[];
  src.s.forEach((s,a)=>{
   const kind=a===j?k:src.k||'';
   if(!segments.length||segments.at(-1).k!==kind)segments.push({n:segments.length?'':src.n||'',s:[],c:segments.length?0:ntOf(i).length,k:kind});
   segments.at(-1).s.push(s.slice());
  });
  const delta=segments.length-1;
  if(ntMany()+delta>NTMAX)throw Error('行の上限は120行です。複数組の分割ができません。');
  const next={...base,fix:{},st:base.st.map(s=>ntRowOf(s)>i?s.map(([x,y])=>[x,y+delta*NTROW]):s)};
  for(const [n,v] of Object.entries(base.fix))if(+n!==i)next.fix[+n>i?+n+delta:+n]=v;
  segments.forEach((v,a)=>next.fix[i+a]=v);
  rows.splice(i,1,...segments);
  const err=nt32Groups(rows).error;
  if(err)throw Error(err);
  const clean=ntClean(next);
  if(clean.st.length!==base.st.length||segments.some((v,a)=>clean.fix[i+a]?.k!==v.k||clean.fix[i+a]?.s.length!==v.s.length))throw Error('筆跡やセットの対応を確認してください。');
  return next;
 }
 function open(position){
  if(wait())return;
  const day=ntD,seq=ntSeq35,base=JSON.parse(JSON.stringify(ntP)),backup=nt32Backup,source=JSON.stringify(ntRow);
  const options=nt31Group().flatMap(g=>g.sets.map(s=>({...s,n:g.name})));
  const dialog=panel('セットの続き方'),body=$('t66Body');
  const current=()=>day===ntD&&location.hash==='#note'&&ntSeq35===seq&&dialog.open&&source===JSON.stringify(ntRow)&&!ntS&&!ntPad.length;
  if(!options.length||nt37Unclear()){
   body.innerHTML='<p>先に種目を選び、手書きか数字で重さと自力でできた回数を入れてください。あいまいな行は「筆跡を見る」で直せます。</p>';return;
  }
  const fmt=t=>t.n+'　'+(t.w?t.w+'kg × ':'自重 ')+t.x+unitOf(t.n);
  const actions=[['','本番'],['u','アップ'],['d','ドロップ'],['f','フォーストレップ'],['p','レストポーズ']];
  const input=(id,l,v)=>'<label>'+l+'<input id="t66'+id+'" inputmode="numeric" maxlength="3" autocomplete="off" value="'+v+'"></label>';
  body.innerHTML=`<label>変更するセット<select id="t66Row">${options.map((s,i)=>'<option value="'+i+'">'+(i+1)+'. '+esc(fmt(s)+' ・ '+type(s.k))+'</option>').join('')}</select></label><div id="t66Kinds">${actions.map(([v,n])=>'<button type="button" data-tech66="'+v+'">'+n+'</button>').join('')}</div><div id="t66Fields"></div><output id="t66Msg" aria-live="polite"></output><button class="btn main" type="button" id="t66Apply">ノートに反映</button><small>履歴への保存・更新は、ノートで内容を確認してから行えます。</small>`;
  const select=$('t66Row'),btn=$('t66Apply'),fields=$('t66Fields'),msg=$('t66Msg');
  let chosen,mode,busy=false;
  function trial(){
   const i=+select.value;
   if(!chosen||chosen!==options[i])throw Error('もう一度選んでください。');
   const v=(id,max)=>{const s=$('t66'+id).value.normalize('NFKC').trim();if(!/^\d{1,3}$/.test(s)||+s<1||+s>max)throw Error('1〜'+max+'の整数を入力してください。');return +s};
   const k=mode==='p'?'p'+v('Sec',999)+'+'+v('More',999):mode==='f'?'f'+v('More',50):mode;
   if(decode(k)&&unitOf(chosen.n)!=='回')throw Error('回数で記録する種目だけに使えます。');
   if(k==='d'){
    const last=options[i-1];
    if(!last||last.n!==chosen.n||last.k==='u'||decode(last.k))throw Error('同じ種目の本番の次に、軽くした分を別に書いて選びます。');
    if(chosen.w>=last.w)throw Error('ドロップは直前の'+last.w+'kgより軽いセットを選んでください。');
   }
   if(options[i+1]?.k==='d'&&options[i+1].n===chosen.n&&mode!==chosen.k)throw Error('先に後ろのドロップを本番に戻してください。');
   const next=rebuild(base,JSON.parse(source),chosen,k);
   return {next,k};
  }
  function preview(){
   try{
    const {k}=trial();
    btn.disabled=k===chosen.k;
    msg.textContent=fmt(chosen)+'　'+type(k)+(btn.disabled?'（現在の設定）':'');
   }catch(e){btn.disabled=true;msg.textContent=e.message}
  }
  function render(kind){
   mode=kind;
   const old=decode(chosen.k);
   body.querySelectorAll('[data-tech66]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tech66===mode));
   fields.innerHTML=mode==='f'?'<p>書いた回数は自力でできた分です。補助してもらった分だけを追加します。</p>'+input('More','補助ありの回数',old?.[0]==='f'?old[1]:1):
    mode==='p'?'<p>同じ重さで短く休んで続けた分です。追加回数は連続の自己ベストに含めません。</p><div class="pair66">'+input('Sec','休憩（秒）',old?.[0]==='p'?old[1]:5)+input('More','追加回数',old?.[0]==='p'?old[2]:1)+'</div>':
    mode==='d'?'<p>重さを下げて続けた行を、直前の本番とひとまとめにします。最大5段です。</p>':
    mode==='u'?'<p>アップは総重量や自己ベストに含めません。</p>':'<p>単独の本番セットです。補助や休憩の追加分があれば取り外します。</p>';
   preview();
  }
  select.onchange=()=>{chosen=options[+select.value];render(decode(chosen.k)?.[0]||chosen.k||'')};
  select.value=String(position??options.length-1);select.onchange();
  fields.oninput=preview;
  body.querySelectorAll('[data-tech66]').forEach(b=>b.onclick=()=>render(b.dataset.tech66));
  btn.onclick=async()=>{
   if(busy||!current())return;
   try{
    const {next,k}=trial();
    if(k===chosen.k)return;
    busy=true;body.inert=true;
    const results=await nt32Write('sort',day,base,next,backup,()=>{if(!current())throw Error('ノートを開き直してください。')});
    if(day!==ntD||seq!==ntSeq35||location.hash!=='#note')return;
    ntP=next;ntList=results;ntT=Date.now();ntAll();ntLabels();ntStrip();ntPaint();
    dialog.close();ntSay(type(k)+'をノートに反映しました。');
   }catch(e){busy=false;body.inert=false;msg.textContent=e.message||'保存できませんでした。'}
  };
 }
 function study(){
  if(wait())return;
  const dlg=panel('筆跡と読み取り'),body=$('t66Body'),h=ntHand(),page=ntP;
  const cards=[],counts=new Map();
  let cur='';
  ntRow.forEach((r,i)=>{
   if(r&&!r.skip&&r.n)cur=r.n;
   const st=ntOf(i);
   if(st.length)cards.push({i,r,cur,st});
  });
  for(const [k] of h.c)counts.set(k,(counts.get(k)||0)+1);
  const digits=Array.from('0123456789',k=>{
   const last=h.c.filter(([x])=>x===k).at(-1);
   return '<div><b>'+k+'</b>'+(last?ntMini(last[1]):'<span>—</span>')+'<small>'+(counts.get(k)||0)+'例</small></div>';
  });
  const present=r=>!r||r.bad?'読み取れず':r.skip?'対象外':r.soft&&!r.ok?'要確認':r.ok?'確定した内容':'読み取り候補';
  body.innerHTML=`<p>${cards.length?'この日の線が残る '+cards.length+' 行。筆跡をタップすると、今の辞書でもう一度読んで候補を出します。':'この日の筆跡はまだありません。手書きの線が残った行だけ表示します。'}</p>
   <div id="t66Lines"></div><p>この端末で覚えた数字 ・ 最新の形</p><div class="t66Digits">${digits.join('')}</div>
   <small>各数字は最大6例。線と文字が対応した修正は次の読み取りに使います。再読の候補は過去の認識結果や正解率を示すものではありません。</small>
   <button type="button" class="btn" id="t66Teach">0〜9を自分の字で教える</button>`;
  const out=$('t66Lines');
  for(const {i,r,cur,st} of cards.slice().reverse()){
   const card=document.createElement('section');
   card.innerHTML='<small>'+(i+1)+'行目　'+esc(cur)+' ・ '+present(r)+'</small><button class="trace66" type="button" aria-label="'+(i+1)+'行目を読み直す">'+ntMini(st)+'<b>'+esc(r&&!r.bad&&!r.skip?ntText(r,cur):'候補を見る')+'</b></button><div class="pick66"></div><button type="button" class="fix66">この行を直す</button>';
   out.append(card);
   const dest=card.querySelector('.pick66');
   card.querySelector('.trace66').onclick=()=>{
    if(dest.textContent){dest.hidden=!dest.hidden;return}
    dest.textContent='読み取り中…';
    setTimeout(()=>{
     if(page!==ntP||!dlg.open)return;
     try{
      const guesses=inkLine(st,NTINK,ntWords,8,ntWhole);
      const labels=[...new Set((guesses?.xs||[]).map(x=>ntTake({xs:[x]})).filter(r=>!r.bad).map(r=>ntText(r,cur)).filter(Boolean))].slice(0,3);
      dest.textContent=labels.length?'今の候補　'+labels.join(' ／ '):'候補なし。行を直すか、数字の形を教えてください。';
     }catch{dest.textContent='線を分けて、少し間隔を空けて書いてみてください。'}
    },20);
   };
   card.querySelector('.fix66').onclick=()=>{if(page===ntP&&r){dlg.close();ntFix(i)}};
  }
  $('t66Teach').onclick=()=>{dlg.close();ntTeachBox()};
 }
 return {decode,tag,label,set,open,study,sync,mount};
})();
