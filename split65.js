// Compare matched work. Reps and hundredths of a second are separate integer domains.
const split65=(()=>{
 const sports={
  gym:{title:'筋トレ',name:'ベンチプレス 100kg',labels:['1セット','2セット','3セット'],prev:[9,6,4],now:[9,7,6],hint:'同じ種目・重さの本番セットを順に入力',cue:'次もセット間の休憩をそろえて比べる',paper:'DhSXSMUJseb'},
  swim:{title:'水泳',name:'100m自由形・50mごと',labels:['前半','後半'],prev:[3250,3750],now:[3350,3550],hint:'同じ距離・泳法の区間タイムを順に入力',cue:'次も同じ距離で前半と後半の差を確認する',paper:'DgUWbmgh8XT'},
  hyrox:{title:'HYROX',name:'ラン・種目・移動の合計',labels:['ラン','種目','移動'],prev:[245000,192000,32000],now:[238500,195000,33500],hint:'同じ練習の区間タイムを同じ順に入力',cue:'移動も含め、同じ区切り方で計る'}
 };
 const has=k=>Object.hasOwn(sports,k),sum=a=>a.reduce((p,v)=>p+v,0),pair=k=>source65.pairs(k);
 const number=n=>String(n/100);
 function value(k,v){
  if(k==='gym')return v+'回';
  if(v<6000)return number(v)+'秒';
  return Math.floor(v/6000)+':'+String(Math.floor(v/100)%60).padStart(2,'0')+(v%100?'.'+String(v%100).padStart(2,'0'):'');
 }
 const delta=(k,d)=>!d?'同じ':k==='gym'?(d>0?'＋':'−')+Math.abs(d)+'回':number(Math.abs(d))+'秒'+(d>0?'短縮':'増');
 const change=(k,a,b)=>k==='gym'?b-a:a-b;
 const fmt=(k,a)=>a.map(v=>value(k,v).replace(/[回秒]/g,'')).join(' / ');
 const arr=(k,x)=>Array.isArray(x)&&x.length>=1&&x.length<=12&&x.every(v=>Number.isSafeInteger(v)&&v>0&&v<=(k==='gym'?9999:8640000));
 const digits=s=>s.normalize('NFKC').trim();
 function parse(k,raw){
  const s=digits(raw);
  if(!s||s.length>200)throw Error('1〜12個の数字を入れてください。');
  const prefix=k==='gym'?s.match(/^(\d{1,3}(?:\.\d{1,2})?)\s*(?:kg|キロ)?\s*[×xX*]\s*/i):null;
  if(prefix&&+prefix[1]===0)throw Error('重さは0より大きい数にしてください。');
  const a=s.slice(prefix?prefix[0].length:0).replace(/\s*([/、,・])\s*/g,'/').split(/[/\s]+/);
  if(a.length>12||/[/、,・]\s*[/、,・]/.test(s))throw Error('数字の抜けや区切りを確認してください。比較は12個までです。');
  const nums=a.map(text=>{
   if(k==='gym')return /^\d{1,4}回?$/.test(text)?parseInt(text,10):NaN;
   const m=text.match(/^(?:(\d{1,4}):)?(\d{1,5})(?:\.(\d{1,2}))?秒?$/);
   if(!m||m[1]&&(!/^\d{2}$/.test(m[2])||+m[2]>=60))return NaN;
   return (Number(m[1]||0)*60+Number(m[2]))*100+Number((m[3]||'').padEnd(2,'0'));
  });
  if(!arr(k,nums))throw Error(k==='gym'?'1〜9999回を整数で入力。例　9 / 7 / 6':'0より長いタイムを秒か分:秒で、小数は2桁まで。例　32.50 / 1:03.27');
  return {nums,w:prefix?+prefix[1]:null};
 }
 function gap(x){
  const {k,prev:a,now:b,labels}=x,ds=a.map((v,i)=>change(k,v,b[i]));
  const d=sum(ds),first=ds[0],rest=d-first;
  const gain=Math.max(...ds),loss=Math.min(...ds);
  const pick=ds.indexOf(gain>0?gain:loss);
  const top=labels[pick],where=labels.length===2?labels[1]:'2セット目以降';
  let title='合計 '+delta(k,d),line=value(k,sum(a))+' → '+value(k,sum(b));
  if(a.length===1){title=(k==='gym'?'回数':'タイム')+'は'+delta(k,d)}
  else if(!gain&&!loss){title='すべて同じ'+(k==='gym'?'回数':'タイム')}
  else if(k==='gym'&&!first&&rest){title=where+'で'+delta(k,rest);line='1セット目はどちらも'+value(k,a[0])}
  else if(!d){title='合計は同じ。'+top+'で'+delta(k,ds[pick]);line='全体では '+value(k,sum(a))}
  else if(k==='swim'&&labels.length===2&&rest>0&&first<0){title=where+'で'+delta(k,rest);line=labels[0]+'は'+delta(k,first)+'、合計は'+delta(k,d)}
  else if(gain>0&&loss<0)line=top+'で'+delta(k,gain)+'、'+labels[ds.indexOf(loss)]+'で'+delta(k,loss);
  else line=ds.every(n=>n===ds[0])?'すべての'+(k==='gym'?'セット':'区間')+'で'+delta(k,ds[0]):top+'で'+delta(k,ds[pick]);
  let cue=sports[k].cue;
  if(a.length>1){
   const i=loss<0?ds.indexOf(loss):pick;
   if(k==='gym'){
    cue=!first&&rest?'同じ重量と休憩で、2セット目以降の計'+sum(b.slice(1))+'回をもう一度比べる':'休憩をそろえて、'+labels[i]+'の'+b[i]+'回と比べる';
   }else if(k==='swim')cue='同じ距離で、'+labels[i]+'の'+value(k,b[i])+'と比べる';
   else cue='同じ順番と計り方で、'+labels[i]+'の'+value(k,b[i])+'と比べる';
  }else if(k==='gym')cue='同じ重さと休憩で、今回の'+b[0]+'回と比べる';
  else if(k==='swim')cue='スタート方法をそろえて、今回の'+value(k,b[0])+'と比べる';
  return {title,line,d,ds,cue};
 }
 // A single comparison baseline per sport. Writes are explicit and never touch the training diary.
 const key=k=>'mp-next-split65-'+k;
 const textOk=(s,n)=>typeof s==='string'&&s.length<=n&&s.trim().length>0;
 function read(k){
  try{
   const raw=localStorage.getItem(key(k));if(raw===null)return {raw,x:null};
   const x=JSON.parse(raw);
   if(x?.v===1&&x.k===k&&arr(k,x.now)&&textOk(x.name,96)&&textOk(x.cue,90)&&Number.isInteger(x.day)&&x.day>=18000&&x.day<=50000&&Array.isArray(x.labels)&&x.labels.length===x.now.length&&x.labels.every(s=>textOk(s,40)))return {raw,x};
  }catch{}
  return null;
 }
 function write(k,old,x){
  if(!old)throw Error('保存内容を確認できないため変更できません。');
  try{
   if(localStorage.getItem(key(k))!==old.raw)throw new Error('changed');
   if(x)localStorage.setItem(key(k),JSON.stringify(x));else localStorage.removeItem(key(k));
  }catch(e){throw Error(e.message==='changed'?'別の画面で変更されています。いったん閉じて開き直してください。':'保存できません。ブラウザの空き容量や設定を確認してください。')}
 }
 const demo=k=>({k,demo:true,...sports[k]});
 // Small paired columns are always scaled from zero, in the same units.
 function spark(x){
  const {prev:a,now:b}=x,n=a.length,max=Math.max(...a,...b),w=110/n,r=Math.min(13,w*.34);
  return '<svg class="d65spark" viewBox="0 0 110 62" aria-hidden="true"><path d="M0 60H110M0 31H110M0 2H110" stroke="currentColor" opacity=".16" stroke-dasharray="2 3"/>'+a.map((v,i)=>[v,b[i]].map((u,j)=>{
   const h=Math.max(1,u/max*56);
   return '<rect x="'+(i*w+w/2+(j?0.8:-r-0.8))+'" y="'+(60-h)+'" width="'+r+'" height="'+h+'" rx="'+Math.min(r*.25,3)+'" fill="'+(j?'currentColor':'#91aaa9')+'"/>';
  }).join('')).join('')+'</svg>';
 }
 function home(k,show){
  const attr='type="button" data-tools="split65" data-sport65="'+k+'"';
  if(!show)return '<button class="d65link" '+attr+'>セット・区間の差を見る <b>›</b></button>';
  const pin=read(k)?.x;
  if(pin)return '<button class="d65peek" '+attr+' data-tab65="input"><span class="d65cap">次に試すこと　／　'+esc(pin.name)+'</span><strong>'+esc(pin.cue)+'</strong><span class="d65sub">前回　'+esc(fmt(k,pin.now))+(k==='gym'?' 回':'')+'</span><span class="d65act">今回の数字を入れる　›</span></button>';
  const q=pair(k)[0],x=q?{k,...q}:demo(k),t=gap(x);
  return '<button class="d65peek" '+attr+' data-tab65="'+(q?'history':'input')+'"><span class="d65cap">'+(q?'前回比':'見本')+'　／　'+esc(x.name)+'</span><span class="d65signal"><span><strong>'+esc(t.title)+'</strong><span class="d65sub">'+esc(t.line)+'</span></span>'+spark(x)+'</span><span class="d65act">'+(q?'どこで差がついた？':'自分の数字で比べる')+'　›</span></button>';
 }
 let start=null;
 function seed(b){
  const k=b.dataset.sport65;
  start={k:has(k)?k:desk29.current(),tab:b.dataset.tab65||''};
 }
 function open(body,dispose){
  const root=document.createElement('section');root.id='split65';body.appendChild(root);
  let k=has(start?.k)?start.k:'gym',saved=read(k),items=pair(k);
  let tab=start?.tab||(saved?.x?'input':items.length?'history':'demo'),idx=0,x=null,dirty=false,lastField='b',pending=false;
  start=null;
  const options={input:'数字を入力',history:'アプリの記録',demo:'見本'};
  const btn=(a,v,cls='')=>'<button type="button" data-d65="'+a+'" class="'+cls+'">'+v+'</button>';
  const unit=()=>k==='gym'?'回':'秒';
  const info=(s='')=>{const m=$('d65Info');if(m)m.textContent=s};
  function paint(fresh=false){
   x=null;dirty=false;pending=false;root.dataset.k=k;
   root.innerHTML='<div class="d65row"><h2>どこで差がついた？</h2><select id="d65Sport" aria-label="競技">'+Object.entries(sports).map(([i,p])=>'<option value="'+i+'" '+(k===i?'selected':'')+'>'+p.title+'</option>').join('')+'</select></div>'+
    '<div class="d65tabs">'+Object.entries(options).map(([id,t])=>'<button type="button" data-d65="'+id+'" aria-pressed="'+(tab===id)+'">'+t+'</button>').join('')+'</div>'+
    '<div id="d65Work"></div><div id="d65Info" role="status"></div><div id="d65Result"></div>';
   const w=$('d65Work');
   $('d65Sport').onchange=e=>{
    if(!canLeave()){e.target.value=k;return}
    k=e.target.value;items=pair(k);idx=0;saved=read(k);
    if(tab==='history'&&!items.length)tab='input';
    paint();
   };
   if(tab==='history'){
    if(!items.length)w.innerHTML='<p>同じ条件で記録した2日分がまだありません。覚えている数字でも試せます。</p>'+btn('input','前回と今回を入力','main65');
    else{
     w.innerHTML='<label>比較する記録<select id="d65Pair">'+items.map((v,i)=>'<option value="'+i+'" '+(idx===i?'selected':'')+'>'+esc(v.name)+'</option>').join('')+'</select></label>';
     $('d65Pair').onchange=e=>{if(!canLeave()){e.target.value=idx;return}idx=Number(e.target.value);paint()};
     result({k,...items[idx]});
    }
   }else if(tab==='demo')result(demo(k));
   else form(w,fresh?null:saved?.x);
   $('stDialog').scrollTop=0;body.scrollTop=0;
  }
  function canLeave(){return !(dirty||pending)||confirm('保存していない比較の入力を閉じますか？ 練習の記録はそのままです。')}
  function form(w,base){
   const model=sports[k],a=base?fmt(k,base.now):'',label=k==='gym'?'種目と重量':'種目と条件';
   const p=base?.name||'';
   w.innerHTML=(base?'<div class="d65memo"><b>'+esc(base.cue)+'</b><small>保存した基準　'+dstr(base.day)+' ・ '+esc(base.labels.join(' / '))+'</small><div class="d65row">'+btn('fresh','別の比較')+btn('clear','基準を消す')+'</div></div>':'')+
    '<p>'+model.hint+'。数字は空白か「/」で区切ります。</p>'+
    '<form id="d65Form" autocomplete="off"><label>'+label+'<input id="d65Name" maxlength="96" placeholder="例　'+model.name+'" value="'+esc(p)+'"></label>'+
    ['a','b'].map((id,i)=>'<label for="d65'+id+'">'+(i?'今回':'前回')+'（'+unit()+'）</label><input type="text" inputmode="decimal" enterkeyhint="'+(i?'done':'next')+'" maxlength="200" id="d65'+id+'" placeholder="'+fmt(k,model[i?'now':'prev'])+'" value="'+(i?'':a)+'">').join('')+
    '<div class="d65row d65keys">'+btn('sep',k==='gym'?'＋ 次のセット':'＋ 次の区間')+btn('same','前回をコピー')+'</div>'+
    (k==='gym'?'<small>同じ重さでの回数だけを入力。100×9/6/4 の形も両方の欄で使えます。</small>':'<small>区間ごとの秒数か分:秒を入力。累積タイムは使わず、1分10秒なら70と入力できます。</small>')+
    '<button class="main65" type="submit">差を見る　›</button></form>'+
    (base?'':btn('single','今回だけ入力して次の基準にする','quiet65'))+
    '<small>練習履歴には追加しません。入力した数字は端末で計算します。</small>';
   const f=$('d65Form');lastField=base?'b':'a';
   f.oninput=()=>{dirty=true;info();x=null;pending=false;$('d65Result').replaceChildren()};
   f.onfocusin=e=>{if(e.target.id==='d65a'||e.target.id==='d65b')lastField=e.target.id.at(-1)};
   f.onsubmit=e=>{e.preventDefault();run(false)};
   w.querySelector('[data-d65=single]')?.addEventListener('click',()=>run(true));
   function run(single){
    try{
     const name=$('d65Name').value.trim(),aText=$('d65a').value.trim(),bText=$('d65b').value.trim();
     if(single&&aText)throw Error('前回の欄を空にするか、「差を見る」を押してください。');
     if(!single&&!aText)throw Error('前回の数字を入力してください。');
     if(!bText)throw Error('今回の数字を入力してください。');
     const now=parse(k,bText),prev=single?now:parse(k,aText);
     if(prev.nums.length!==now.nums.length)throw Error('前回と今回で数字の数が違います。比較する範囲をそろえてください。');
     if(prev.w!==now.w)throw Error('同じ重さで比べます。両方に同じ重量を書くか、両方とも回数だけにしてください。');
     const kg=now.w,weights=[...digits(name).matchAll(/(\d+(?:\.\d+)?)\s*(?:kg|キロ)/gi)];
     if(kg&&weights.some(m=>Number(m[1])!==kg))throw Error('種目欄の重量と入力した重量が違います。');
     const n=(name||model.title)+(kg&&!weights.length?' '+kg+'kg':'');
     if(n.length>96)throw Error('種目と重量を合わせて96文字までにしてください。');
     const labels=base&&base.name===name&&base.now.length===now.nums.length?base.labels:now.nums.map((v,i)=>k==='gym'?(i+1)+'セット':(i+1)+'区間');
     const data={k,prev:prev.nums,now:now.nums,name:n,labels};
     info();
     if(single){x=data;$('d65Result').replaceChildren();editCue()}
     else{result(data);w.hidden=true}
     if(single)$('d65Result').scrollIntoView({block:'start'});else{$('stDialog').scrollTop=0;body.scrollTop=0}
    }catch(err){info(err.message);$('d65Info').scrollIntoView({block:'nearest'})}
   }
  }
  function article(){
   const m=sports[k],p=m.paper&&BY_ID.get(m.paper);
   if(!p||p.sub||!p.sum)return k==='hyrox'?'<a class="d65ref" href="#hyrox">競技の解説と研究例を見る ›</a>':'';
   return '<details class="d65study"><summary>関連する研究　'+esc(p.title)+'</summary><p>'+esc(p.sum)+'</p><small>この比較だけで差の原因は判断できません。条件や対象者も確認してください。</small><button type="button" data-tools="learn38" data-seed38="'+esc(p.id)+'">出典と実践メモ　›</button></details>';
  }
  function result(r){
   x=r;pending=false;
   const g=gap(x),{prev:a,now:b,labels}=r,peak=Math.max(...a,...b);
   const time=k!=='gym',day=r.da!=null?isoOf(r.da)+' → '+isoOf(r.db):'';
   const cells=(u,v,i)=>{
    const d=g.ds[i];
    const bar=(z,kind)=>'<span class="d65bar"><i class="'+kind+'" style="width:'+(z/peak*100).toFixed(2)+'%"></i><span>'+value(k,z)+'</span></span>';
    return '<div class="d65line"><b>'+esc(labels[i])+'</b><span>'+bar(u,'earlier')+bar(v,'newer')+'</span><strong data-sign="'+Math.sign(d)+'">'+delta(k,d)+'</strong></div>';
   };
   const view=$('d65Result');
   view.innerHTML='<div class="d65resultTop"><small>'+(r.demo?'見本　／　':'')+esc(r.name)+'</small><h3>'+esc(g.title)+'</h3><p>'+esc(g.line)+'</p>'+
    '<div class="d65sum"><span>前回'+(a.length>1?'合計':'')+'<b>'+value(k,sum(a))+'</b></span><span>今回'+(a.length>1?'合計':'')+'<b>'+value(k,sum(b))+'</b></span><span>差<b>'+delta(k,g.d)+'</b></span></div></div>'+
    (day?'<p>'+day+'<small>'+esc(r.condition)+'</small></p>':'')+
    '<div class="d65legend"><span>前回</span><span>今回</span>'+(time?'短いほど速い':'本番セットの回数')+'</div>'+
    a.map((v,i)=>cells(v,b[i],i)).join('')+
    (time&&a.length>1?'<small>合計は入力した区間の和です。</small>':'')+
    '<div class="d65row d65actions">'+(r.demo?btn('input','自分で試す','main65'):btn('pin','次回に残す','main65'))+btn('share','画像にする')+'</div><div id="d65Next"></div>'+
    '<div class="d65advice"><b>次に確かめること</b><p>'+esc(g.cue)+'。</p>'+article()+'</div>'+
    (tab==='history'?'<button type="button" class="quiet65" data-tools="day32" data-d32="'+r.db+'">今回の記録を確認　›</button>':'')+
    (tab==='input'?btn('back','数字を直す','quiet65'):'');
  }
  function editCue(){
   if(!x||x.demo)return;
   const div=$('d65Next')||$('d65Result');
   pending=true;
   if(!saved){pending=false;div.textContent='保存先を確認できません。元の内容は上書きしません。';return}
   const cue=$('d65Next')?gap(x).cue:sports[k].cue;
   div.innerHTML='<div class="d65memo"><label>次回へのメモ<input id="d65Cue" value="'+esc(cue)+'" maxlength="90"></label>'+
    '<p>'+esc(x.name)+'<br>'+esc(fmt(k,x.now))+'（'+unit()+'）</p>'+
    '<small>今回の数字とメモをこのブラウザに保存します。競技ごとに1件。次回はホームから開けます。'+(saved.x?'今の基準「'+esc(saved.x.name)+'」を置き換えます。':'')+'</small><div id="d65Msg" role="status"></div>'+
    '<div class="d65row">'+btn('cancel','やめる')+btn('save',saved.x?'置き換える':'保存する','main65')+'</div></div>';
   div.scrollIntoView({block:'nearest'});
  }
  function persist(){
   const m=$('d65Msg'),v=$('d65Cue')?.value.trim();
   if(!m||!x||x.demo)return;
   if(!v){m.textContent='次に試すことを1つ書いてください。';return}
   const obj={v:1,k,day:x.db??today(),name:x.name,labels:x.labels,now:x.now,cue:v};
   if(!arr(k,obj.now)||!textOk(obj.name,96)||!textOk(v,90)||obj.labels.some(l=>!textOk(l,40))){m.textContent='数値と種目名を確認してください。';return}
   try{write(k,saved,obj)}catch(e){m.textContent=e.message;return}
   saved=read(k);dirty=pending=false;
   const div=$('d65Next')||$('d65Result');
   div.innerHTML='<div class="d65memo" role="status"><b>次回の基準を保存しました</b><p>'+esc(v)+'</p><small>練習履歴は変更していません。</small>'+btn('input','保存した基準を確認')+'</div>';
   if(view==='home')drawToday();
   div.scrollIntoView({block:'nearest'});
  }
  root.onclick=e=>{
   const b=e.target.closest('[data-d65]');if(!b||!root.contains(b))return;
   const id=b.dataset.d65;
   if(Object.hasOwn(options,id)){
    if(id===tab&&b.closest('.d65tabs')){if(tab==='input'){$('d65Work').hidden=false;$('d65b').focus()}return}
    if(!canLeave())return;
    tab=id;paint();return;
   }
   if(id==='share'&&x){share65.open(x);return}
   if(id==='pin'){if($('d65Cue'))$('d65Cue').focus();else editCue();return}
   if(id==='cancel'){pending=false;($('d65Next')||$('d65Result')).replaceChildren();return}
   if(id==='save'){persist();return}
   if(id==='fresh'&&canLeave()){paint(true);return}
   if(id==='clear'){
    if(!canLeave()||!confirm('この競技の比較用の基準とメモを消しますか？ 練習履歴は残ります。'))return;
    try{write(k,saved,null);saved=read(k);paint();if(view==='home')drawToday()}catch(e){info(e.message)}
    return;
   }
   if(id==='back'){$('d65Work').hidden=false;$('d65b').focus();return}
   if(id==='sep'||id==='same'){
    const field=$('d65'+(id==='same'?'b':lastField));
    if(id==='sep'){
     if(field.value.trim()&&!field.value.match(/[/、,・]\s*$/)&&field.value.length<=197)field.value=field.value.trim()+' / ';
    }else{
     if(!$('d65a').value.trim()){info('先に前回の数字を入力してください。');return}
     if(field.value.trim()&&!confirm('今回の数字を前回と同じにしますか？'))return;
     field.value=$('d65a').value;
    }
    field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();field.setSelectionRange(field.value.length,field.value.length);
   }
  };
  const box=$('stDialog');
  const guard=e=>{
   const trigger=e.target.closest?.('[data-tools],a[href]');
   if(e.type==='click'&&(!trigger||!box.contains(trigger)))return;
   if(!canLeave()){e.preventDefault();e.stopImmediatePropagation()}
  };
  box.addEventListener('cancel',guard);box.addEventListener('click',guard,true);
  dispose(()=>{box.removeEventListener('cancel',guard);box.removeEventListener('click',guard,true)});
  paint();
 }
 // Public try links carry only a sport, never a log, label, or comparison memo.
 document.addEventListener('DOMContentLoaded',()=>{
  const match=/^\?compare=(gym|swim|hyrox)$/.exec(location.search);
  if(!match||location.hash&&location.hash!=='#home')return;
  requestAnimationFrame(()=>{
   if(view!=='home'||document.querySelector('dialog[open]'))return;
   const trigger=document.createElement('button');
   trigger.type='button';trigger.hidden=true;trigger.dataset.tools='split65';
   trigger.dataset.sport65=match[1];trigger.dataset.tab65='demo';
   document.body.appendChild(trigger);
   try{trigger.click()}finally{trigger.remove()}
   if($('split65'))try{history.replaceState(history.state,'',location.pathname+location.hash)}catch{}
  });
 },{once:true});
 return {seed,open,home};
})();
