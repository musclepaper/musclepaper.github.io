// Public summaries only. Never use an unspecified or network voice.
const listen58=(()=>{
 const key='mp-listen58';
 const paper=id=>{const p=BY_ID.get(id);return p&&!p.sub&&p.id&&p.title&&p.sum?p:null};
 function unique(rows){
  const seen=new Set(),out=[];
  for(const ref of rows){
   const p=paper(ref?.id);if(!p)continue;
   const d=String(p.doi||'').trim().toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\//,'');
   const id=d?'doi:'+d:'id:'+p.id;
   if(!seen.has(id)){out.push(p);seen.add(id)}
  }
  return out;
 }
 function split(text){
  // Keep decimal numbers together. Long passages can be restarted from a punctuation mark.
  const out=[];
  for(const line of String(text).trim().split(/(?<=[。！？!?])|\r?\n/u)){
   let s=line.trim();
   while(Array.from(s).length>96){
    const arr=Array.from(s),head=arr.slice(0,96).join(''),at=Math.max(head.lastIndexOf('、'),head.lastIndexOf('，'),head.lastIndexOf(' '));
    const cut=at>=38?at+1:head.length;
    out.push(s.slice(0,cut));s=s.slice(cut);
   }
   if(s)out.push(s);
  }
  return out;
 }
 const parts=(p,withTitle)=>[...(withTitle?split(p.title):[]),...split(p.sum)];
 const voiceOK=v=>v?.localService===true&&/^ja(?:[-_]|$)/i.test(v.lang||'');
 const read=()=>{
  try{
   const raw=localStorage.getItem(key),d=raw==null?null:JSON.parse(raw);
   if(raw!=null&&(!d||!Array.isArray(d.ids)||!d.ids.length||d.ids.length>10||
     !d.ids.every(id=>typeof id==='string'&&id.length<=128)||new Set(d.ids).size!==d.ids.length||
     typeof d.title!=='boolean'||!Number.isSafeInteger(d.index)||d.index<0||d.index>=d.ids.length||
     !Number.isSafeInteger(d.at)||d.at<0||d.at>999))return null;
   return {raw,d};
  }catch{return null}
 };
 let source='',seed='';
 function start(el){source=el.dataset.from58||'';seed=el.dataset.paper58||''}
 function open(body,dispose){
  const root=document.createElement('section');root.id='listen58';body.append(root);
  const one=paper(seed),results=unique(homeHits),shelf=unique(shelf42.next58()),saved=unique([...FAV].reverse().map(paper)),all=unique(NEWEST);
  const pools={...(one?{one:[one]}:{}),results,shelf,saved,all};
  const labels={one:'開いた研究',results:'いまの検索結果',shelf:'あとで読む',saved:'しおり',all:'新しい順'};
  const defaultSource=one?'one':Object.hasOwn(pools,source)?source:shelf.length?'shelf':saved.length?'saved':'all';
  const choices=a=>a.map(([k,t])=>'<option value="'+esc(String(k))+'">'+esc(t)+'</option>').join('');
  root.innerHTML=`<div class="l58head"><h2>研究を聴く</h2><button type="button" id="l58resume" hidden>続きから</button></div>
  <div class="l58select"><select id="l58source" aria-label="どこから聴くか">${choices(Object.keys(pools).map(k=>[k,labels[k]+'　'+pools[k].length+'本']))}</select>
  <select id="l58count" aria-label="一度に聴く本数"><option value="1">1本</option><option value="3" selected>3本</option><option value="5">5本</option><option value="10">10本</option></select></div>
  <details id="l58panel"><summary id="l58caption">聴く順を選ぶ</summary>
   <div class="l58select"><input type="search" aria-label="テーマや言葉" id="l58query" maxlength="60" autocomplete="off" placeholder="例　筋力・水泳">
    <button type="button" id="l58clear">解除</button></div>
   <select aria-label="研究の分野" id="l58cat"><option value="">全分野</option>${choices([...new Set(all.map(p=>p.cat).filter(Boolean))].map(c=>[c,c]))}</select>
   <div id="l58items"></div>
   <div class="l58row"><button type="button" id="l58before">‹ 前の組</button><button type="button" id="l58after">次の組 ›</button></div>
  </details>
  <p id="l58notice" role="status"></p>
  <div id="l58main">
   <div class="l58paper">
    <div class="l58head"><strong id="l58badge"></strong><span id="l58pos"></span></div>
    <h3 id="l58title"></h3><progress id="l58progress" max="1" value="0" aria-label="読み上げの位置"></progress>
    <div id="l58section" aria-live="off"></div>
   </div>
   <div class="l58play"><button type="button" id="l58prev">‹ 前へ</button><button type="button" id="l58play">▶ 聴く</button><button type="button" id="l58next">次へ ›</button></div>
   <div class="l58row"><button type="button" id="l58repeat">この部分を再生</button><button type="button" id="l58skip">次の研究へ</button></div>
   <div id="l58line"><span id="l58state" role="status"></span><button type="button" id="l58save">位置を保存</button></div>
   <details id="l58controls"><summary id="l58settings">声と速さ</summary>
    <label>端末内の日本語音声<select id="l58voice"></select></label><label><input id="l58silent" type="checkbox"> 無音で文章を自動送り</label>
    <div class="l58row"><label>読む速さ<select id="l58rate">${choices([.75,1,1.15,1.3,1.5].map(n=>[n,n+'倍']))}</select></label>
    <label>研究の間隔<select id="l58gap"><option value="0.6">短め</option><option value="2">2秒</option><option value="5">5秒</option></select></label></div>
    <label><input type="checkbox" checked id="l58withTitle"> タイトルも読む</label>
    <label><input type="checkbox" id="l58once"> この研究で止める</label>
    <label><input type="checkbox" id="l58large"> 文字を大きく</label>
    <button type="button" id="l58reload">使える声を再確認</button>
   </details>
   <details id="l58detail"><summary>要約の全文と出典</summary><div id="l58full"></div><p id="l58ref"></p><div id="l58actions"></div></details>
  </div>
  <small>公開された投稿の要約のみ。会員限定投稿は除外し、同じDOIは最初の1本にまとめます。自動で読了にはしません。読み間違いもあるため、数字は画面でも確認してください。</small>
  <small>読み上げには端末内の日本語音声が必要です。無音では文の長さに合わせて自動送りができます。画面を離れると停止します。「位置を保存」はこのブラウザに1組だけ残します。</small>
  <button type="button" id="l58forget" hidden>保存した位置を消す</button>`;
  const q=k=>root.querySelector('#l58'+k),note=t=>q('notice').textContent=t;
  const state=s=>q('state').textContent=s,button=(a,s,i)=>'<button type="button" data-l58="'+a+'" data-i="'+i+'">'+s+'</button>';
  let records=[],page=[],offset=0,index=0,at=0,active=false,live=null,timer=0,limit=0,epoch=0,dead=false,done=false;
  let snapshot=read(),voices=[],api=null,resumed=false,userSilent=false,silentNow=false;
  const modeLabel=()=>q('silent').checked?'自動送り':'聴く';
  const playText=()=>active?'Ⅱ 一時停止':(done?'再び':'▶')+' '+modeLabel();
  const refreshLabels=()=>{
   q('play').textContent=playText();
   q('repeat').textContent=q('silent').checked?'最初の文へ':'この部分を再生';
   q('settings').textContent=(q('silent').checked?'声・自動送り':'声と速さ')+'　'+q('rate').value+'倍'+(q('once').checked?' ／ 1本ずつ':'');
  };
  try{api=window.speechSynthesis}catch{}
  q('source').value=defaultSource;q('rate').value='1';
  const tracks=()=>page[index]?parts(page[index],q('withTitle').checked):[];
  function voiceList(){
   try{return api&&typeof window.SpeechSynthesisUtterance==='function'?Array.from(api.getVoices()).filter(voiceOK):[]}catch{return []}
  }
  const voiceId=v=>JSON.stringify([v.voiceURI,v.name,v.lang]);
  function refresh(){
   const prev=voices[+q('voice').value];
   voices=voiceList();
   const n=voices.findIndex(v=>prev&&voiceId(v)===voiceId(prev));
   q('voice').innerHTML=voices.length?choices(voices.map((v,i)=>[i,v.name||'日本語 '+(i+1)])):'<option>端末内の声なし</option>';
   if(n>=0)q('voice').selectedIndex=n;
   q('voice').disabled=q('silent').disabled=!voices.length;
   if(!active)q('silent').checked=userSilent||!voices.length;
   refreshLabels();
   if(active&&!silentNow&&n<0){stop();q('silent').checked=!voices.length;refreshLabels();note('音声の一覧が変わりました。もう一度声を選んでください。')}
   if(!active)state(!voices.length?'日本語音声なし。無音で読めます。':q('silent').checked?'無音で読めます。':'「聴く」を押すと音が出ます。');
  }
  function stop(text=''){
   epoch++;clearTimeout(timer);clearTimeout(limit);active=false;
   const own=live;live=null;
   if(own){
    own.onend=own.onstart=own.onerror=null;
    try{api.cancel()}catch{}
   }
   if(dead)return;
   refreshLabels();
   if(text)state(text);
  }
  function flags(){
   q('resume').hidden=q('forget').hidden=!snapshot?.d;
   q('save').disabled=!snapshot;
   if(!snapshot)note('保存位置を読み込めませんでした。保存データは変更していません。');
  }
  function showLine(){
   const p=page[index],xs=tracks();if(!p||!xs.length)return;
   q('badge').textContent=(index+1)+' / '+page.length+'　'+p.cat;
   q('pos').textContent='区切り '+(at+1)+' / '+xs.length;
   q('title').textContent=p.title;
   const isTitle=q('withTitle').checked&&at<split(p.title).length;
   q('title').hidden=isTitle;
   q('section').textContent=xs[at];q('section').classList.toggle('heading58',isTitle);
   q('progress').max=xs.length;q('progress').value=done?xs.length:at+1;
   q('prev').disabled=!index&&!at;q('next').disabled=at===xs.length-1&&index===page.length-1;
   q('skip').disabled=index===page.length-1;
   refreshLabels();
   q('full').innerHTML=xs.map((s,i)=>'<button type="button" data-l58="part" data-i="'+i+'" aria-pressed="'+(i===at)+'">'+esc(s)+'</button>').join('');
   q('ref').textContent=[p.date,p.design,p.ref,p.doi?'DOI '+p.doi:''].filter(Boolean).join(' ／ ');
   q('actions').innerHTML='<button type="button" data-tools="learn38" data-seed38="'+esc(p.id)+'">見比べる・実践メモへ</button>';
   for(const b of q('items').querySelectorAll('[data-l58="go"]'))b.setAttribute('aria-pressed',String(+b.dataset.i===index));
  }
  function paint(){
   const more=records.length>offset+Number(q('count').value);
   q('main').hidden=!page.length;
   q('caption').textContent=resumed?'保存した順番　'+page.length+'本':!page.length?'分野やキーワードを変える':
    '聴く順を選ぶ　'+(1+offset)+'〜'+(offset+page.length)+' / '+records.length+'本';
   q('items').innerHTML=page.map((p,i)=>'<div>'+button('go',(i+1)+'　'+esc(p.title),i)+(i?button('up','↑',i):'')+'</div>').join('');
   q('items').querySelectorAll('[data-l58="up"]').forEach(b=>b.setAttribute('aria-label',(+b.dataset.i+1)+'本目を前へ'));
   q('before').disabled=resumed||offset===0;q('after').disabled=resumed||!more;
   q('count').disabled=q('source').value==='one'||resumed;
   if(!page.length)note('聴ける公開要約がありません。リストや条件を変えてください。');
   else showLine();
  }
  function pick(start=0){
   q('source').querySelector('[value=resume]')?.remove();
   stop('');done=false;resumed=false;index=at=0;offset=start;
   const words=norm(q('query').value.trim()).split(/\s+/).filter(Boolean),cat=q('cat').value;
   records=pools[q('source').value].filter(p=>(!cat||cat===p.cat)&&words.every(w=>norm([p.title,p.cat,p.sum,p.tags].join(' ')).includes(w)));
   page=records.slice(offset,offset+Number(q('count').value));note('');paint();refresh();flags();
  }
  function go(i,j,play){
   stop('停止中');index=i;at=j;done=false;note('');showLine();
   if(play){active=true;speak()}
   else if(!voices.length)state('日本語音声なし。無音で読めます。');
  }
  function speak(){
   if(dead||!active||!root.isConnected||!body.closest('dialog')?.open||document.hidden){stop('停止中');return}
   const expected=voices[+q('voice').value],v=expected&&voiceList().find(x=>voiceId(x)===voiceId(expected));
   if(!silentNow&&!voiceOK(v)){stop();refresh();note('端末内の日本語音声を確認できないため停止しました。');return}
   if(!silentNow&&(api.speaking||api.pending||api.paused)){stop('ほかの読み上げが終わってから再生してください。');return}
   const xs=tracks(),id=++epoch;
   function finish(error){
    if(dead||id!==epoch)return;
    epoch++;live=null;clearTimeout(limit);
    if(error){stop('再生できませんでした。音声を選び直してください。');return}
    const next=at===xs.length-1;
    if(next&&(q('once').checked||index===page.length-1)){
     done=index===page.length-1;
     stop(done?'最後まで再生しました。':'1本ごとに停止中。次の研究を選べます。');showLine();return;
    }
    const token=epoch;
    timer=setTimeout(()=>{
     if(dead||token!==epoch||!active)return;
     if(next){index++;at=0}else at++;
     showLine();speak();
    },next?+q('gap').value*1000:190);
   }
   if(silentNow){
    state('無音で自動送り中');showLine();
    timer=setTimeout(()=>finish(false),Math.max(2400,(850+Array.from(xs[at]).length*190)/Number(q('rate').value)));return;
   }
   try{
    const u=new SpeechSynthesisUtterance(xs[at]);u.lang=v.lang;u.voice=v;u.rate=Number(q('rate').value);
    if(!voiceOK(u.voice))throw Error();
    u.onend=()=>finish(false);u.onerror=()=>finish(true);
    live=u;state('再生中');showLine();
    limit=setTimeout(()=>{if(id===epoch&&!dead)stop('再生が止まりました。端末の音声を確認してください。')},65000);
    api.speak(u);
   }catch{stop('音声を開始できませんでした。')}
  }
  function persist(d){
   if(!snapshot||read()?.raw!==snapshot.raw){note('保存位置が別の画面で変わりました。開き直してください。');return}
   try{
    if(d)localStorage.setItem(key,JSON.stringify(d));else localStorage.removeItem(key);
    const r=read();if(!r||r.raw!==(d?JSON.stringify(d):null))throw Error();
    snapshot=r;flags();note(d?'この組と再生位置を保存しました。':'保存位置を消しました。');
   }catch{note('変更できません。空き容量や保存設定を確認してください。')}
  }
  q('resume').onclick=()=>{
   const d=snapshot?.d;
   if(!d||read()?.raw!==snapshot.raw){note('保存位置を開き直してください。');return}
   const list=d.ids.map(paper);
   if(list.some(x=>!x)||d.at>=parts(list[d.index],d.title).length){note('保存した要約か区切りが変わっています。もう一度選んでください。');return}
   stop();done=false;resumed=true;index=d.index;at=d.at;page=list;
   q('source').querySelector('[value=resume]')?.remove();q('source').selectedIndex=-1;q('source').add(new Option('保存した順','resume',false,true));
   q('source').lastElementChild.disabled=true;q('withTitle').checked=d.title;
   q('panel').open=false;q('query').value=q('cat').value='';
   paint();refresh();note('保存した区切りに戻りました。');
  };
  q('save').onclick=()=>{
   const d={ids:page.map(p=>p.id),index,at,title:q('withTitle').checked};
   if(snapshot?.d&&!confirm('保存済みの位置を、今の組と区切りに変更しますか？'))return;
   persist(d);
  };
  q('forget').onclick=()=>{if(confirm('この端末の再生位置だけを消しますか？'))persist(null)};
  const reset=()=>{if(q('source').value==='resume')q('source').value='all';pick()};
  q('query').oninput=q('count').onchange=q('cat').onchange=reset;
  q('source').onchange=()=>{q('query').value=q('cat').value='';reset()};
  q('clear').onclick=()=>{q('query').value=q('cat').value='';reset()};
  q('before').onclick=()=>pick(Math.max(0,offset-Number(q('count').value)));
  q('after').onclick=()=>pick(offset+Number(q('count').value));
  q('withTitle').onchange=()=>go(index,0,false);
  q('large').onchange=()=>root.classList.toggle('large58',q('large').checked);
  q('voice').onchange=q('rate').onchange=()=>{stop('次の再生から反映します。');showLine()};
  q('once').onchange=()=>{if(active)stop('停止の条件を変更しました。');showLine()};
  q('silent').onchange=()=>{stop();userSilent=q('silent').checked;refreshLabels();state(userSilent?'無音で読めます。':'「聴く」を押すと音が出ます。')};
  q('reload').onclick=()=>{stop();note('');refresh()};
  root.addEventListener('click',e=>{
   const b=e.target.closest('[data-l58]');if(!b)return;
   const i=+b.dataset.i;
   if(b.dataset.l58==='part'){go(index,i,false);q('play').focus({preventScroll:false});return}
   if(b.dataset.l58==='up'){
    const here=page[index];
    [page[i-1],page[i]]=[page[i],page[i-1]];index=page.indexOf(here);
    stop('順番を変更しました。');done=false;paint();return;
   }
   go(i,0,false);q('panel').open=false;
  });
  q('play').onclick=()=>{
   if(active){stop('一時停止中。同じ区切りから再開します。');return}
   if(done){index=at=0;done=false}
   note('');silentNow=q('silent').checked;active=true;speak();
  };
  q('repeat').onclick=()=>{silentNow=q('silent').checked;go(index,silentNow?0:at,silentNow?active:true)};
  q('skip').onclick=()=>go(index+1,0,active);
  q('prev').onclick=()=>at?go(index,at-1,active):go(index-1,parts(page[index-1],q('withTitle').checked).length-1,active);
  q('next').onclick=()=>at+1<tracks().length?go(index,at+1,active):go(index+1,0,active);
  function pause(){if(document.hidden&&active)stop('画面を離れたため停止しました。')}
  const leave=()=>stop('停止中');
  const dialog=body.closest('dialog');
  document.addEventListener('visibilitychange',pause);
  window.addEventListener('pagehide',leave);
  dialog.addEventListener('cancel',leave);
  api?.addEventListener?.('voiceschanged',refresh);
  dispose(()=>{
   dead=true;stop();api?.removeEventListener?.('voiceschanged',refresh);
   document.removeEventListener('visibilitychange',pause);window.removeEventListener('pagehide',leave);
   dialog.removeEventListener('cancel',leave);
  });
  pick();
 }
 return {open,start,unique,parts};
})();
