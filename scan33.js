// Read one result at a time. Only confirmed numbers go into the ordinary measurement form.
window.scan33=(()=>{
 const labels={w:'体重',f:'体脂肪率',m:'骨格筋量',a:'体水分量',Date:'測定日'};
 const units={w:'kg',f:'%',m:'kg',a:'L',Date:''}, keys=Object.keys(labels);
 const specs={
  w:/^(?:体重|(?:body\s*)?weight\b)/i,
  f:/^(?:体脂肪率|percent(?:age)?\s*(?:of\s*)?body\s*fat\b|body\s*fat\s*(?:percentage\b|%)|pbf\b)/i,
  m:/^(?:骨格筋量|skeletal\s*muscle\s*mass\b|smm\b)/i,
  a:/^(?:体水分量|体水分(?!率|比)|total\s*body\s*water\b|tbw\b)/i
 };
 // タブ区切りの表で項目と値を分離しない。次の明示ラベルに達した時だけ区切る。
 function pasted(text){
  const marker=/(?:[\t|｜;；,，、]|\s{2,})\s*(?=(?:体重|体脂肪率|骨格筋量|体水分量|測定日|検査日|体脂肪量|筋肉量|Weight\b|Body\s*Weight\b|PBF\b|SMM\b|TBW\b|Test\s*Date\b))/ig;
  const lines=text.normalize('NFKC').split(/[\r\n;；]+/).flatMap(s=>s.split(marker)).map(x=>x.trim().replace(/\t/g,' ')).filter(Boolean);
  const out=[];
  for(let i=0;i<lines.length;i++){
   const label=lines[i];
   if(/^(?:体重|体脂肪率|骨格筋量|体水分量|Weight|SMM|PBF|TBW)(?:\s*\(\s*(?:kg|%|L)\s*\))?\s*:?$/i.test(label)&&/^\d{1,3}(?:[.,]\d{1,2})?\s*(?:kg|%|L)$/i.test(lines[i+1]||'')){
    out.push(label+' '+lines[++i]);
   }else out.push(label);
  }
  return out;
 }
 const normalize=s=>s.normalize('NFKC').replace(/[‐—‑−–]/g,'-').replace(/[。．]/g,'.')
  .replace(/(\d)\s*[.,]\s*(?=\d)/g,'$1.').replace(/([一-龠])\s+(?=[一-龠])/g,'$1').trim();
 function row(s){
  // Do not coerce muscle mass to SMM, fat mass to PBF, or use goal values.
  s=normalize(s).replace(/^[\s:•□●■|┃▶*◆◯・]+/,'');
  for(const [k,pattern] of Object.entries(specs)){
   const m=s.match(pattern);if(!m)continue;
   const tail=s.slice(m[0].length).replace(/^\s*[:=]/,'').trim();
   const head=tail.replace(/\s*\(\s*\d{1,3}(?:\.\d{1,2})?\s*[-~〜～ヾゞゝv]\s*\d{1,3}(?:\.\d{1,2})?\s*\)\s*$/i,'');
   const part=head;
   // Exactly one number. Multiple tick marks, dates, reference ranges and older measurements stay blank.
   const v=part.match(/^\s*(?:\(?\s*(kg|k9|%|l|し|ℓ|リットル|キロ)\s*\)?)?\s*[:=|▪━■─―▰]*\s*(\d{1,3}(?:\.\d{1,2})?)\s*(kg|k9|%|l|し|ℓ|リットル|キロ)?\s*$/i);
   if(!v)return {k};
   const u=[v[1],v[3]].filter(Boolean).map(s=>s.toLowerCase().replace(/^(?:キロ|k9)$/,'kg').replace(/^(?:し|ℓ|リットル)$/,'l'));
   if(u.some(x=>x!==units[k].toLowerCase()))return {k};
   const n=+v[2];
   if(!n||n>=(k==='f'?100:k==='w'?400:200)||/^0\d/.test(v[2]))return {k};
   return {k,value:String(n)};
  }
 }
 function parse(parts){
  const cand=new Map(keys.map(k=>[k,new Map()])),seen=new Set();
  for(const p of parts){
   const line=normalize(typeof p==='string'?p:p.text||'');
   const put=(k,val)=>{
    seen.add(k);if(!val)return;
    const bag=cand.get(k);if(!bag.has(val))bag.set(val,{value:val,box:p.bbox});
   };
   const dt=line.match(/^(?:in\s*body(?:\s*\d{2,4}[a-z]?)?\s*)?(?:測定日(?:時)?|検査日(?:時)?|測定年月日|test\s*date(?:\s*\/\s*time)?)\s*[:=]?\s*(20\d\d)[.\/年-]\s*(\d{1,2})[.\/月-]\s*(\d{1,2})(?!\d)/i);
   if(dt){
    const iso=dt[1]+'-'+dt[2].padStart(2,'0')+'-'+dt[3].padStart(2,'0'),num=Date.parse(iso+'T00:00:00Z')/864e5;
    if(Number.isInteger(num)&&num<=today()&&isoOf(num)===iso&&!/20\d\d[.\/年-]/.test(line.slice(dt[0].length)))put('Date',iso);
    else seen.add('Date');
   }
   const z=row(line);if(z)put(z.k,z.value);
  }
  const hits={},issues=[];
  for(const k of seen){
   const set=cand.get(k);
   if(set.size===1)hits[k]=[...set.values()][0];else issues.push(labels[k]);
  }
  if(hits.w){
   for(const k of ['m','a'])if(+hits[k]?.value>+hits.w.value){delete hits[k];issues.push(labels[k])}
   if(hits.m&&hits.f&&+hits.m.value>+hits.w.value*(1-hits.f.value/100)+.2){delete hits.m;issues.push(labels.m)}
  }
  return {hits,issues};
 }
 const dataLines=data=>{
  const rows=data.blocks?.flatMap(b=>(b.paragraphs||[]).flatMap(p=>p.lines||[]))||[];
  return rows.length?rows:(data.text||'').split(/\n/);
 };
 function picture(img,crop){
  const [l,t,r,b]=crop||[0,0,1,1],w=img.naturalWidth,h=img.naturalHeight,c=document.createElement('canvas');
  const W=w*(r-l),H=h*(b-t),scale=Math.min(Math.max(W,H)>=1000?1:1.8,2050/Math.max(W,H),Math.sqrt(2750000/(W*H)));
  c.width=Math.max(1,Math.round(W*scale));c.height=Math.max(1,Math.round(H*scale));
  const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
  x.imageSmoothingQuality='high';x.drawImage(img,l*w,t*h,W,H,0,0,c.width,c.height);
  return c;
 }
 function enhance(c){
  // Normalize uneven lighting against a local average without retaining the document.
  const x=c.getContext('2d'),w=c.width,h=c.height,im=x.getImageData(0,0,w,h),px=im.data;
  const integral=new Uint32Array((w+1)*(h+1)),grey=new Uint8Array(w*h),stride=w+1;
  for(let y=0;y<h;y++){
   let sum=0;
   for(let a=0;a<w;a++){
    const i=y*w+a,j=i*4;
    sum+=grey[i]=(px[j]*77+px[j+1]*150+px[j+2]*29)>>8;
    integral[(y+1)*stride+a+1]=integral[y*stride+a+1]+sum;
   }
  }
  const rad=Math.max(12,Math.round(Math.max(w,h)/36));
  for(let y=0;y<h;y++){
   const u=Math.max(0,y-rad),v=Math.min(h,y+rad+1);
   for(let a=0;a<w;a++){
    const l=Math.max(0,a-rad),r=Math.min(w,a+rad+1),i=y*w+a;
    const mean=(integral[v*stride+r]-integral[u*stride+r]-integral[v*stride+l]+integral[u*stride+l])/((r-l)*(v-u));
    px[i*4]=px[i*4+1]=px[i*4+2]=255+(grey[i]-mean+8)*2.7;
   }
  }
  x.putImageData(im,0,0);
 }
 const jobs=new WeakMap();
 function stop(body){
  const j=jobs.get(body);if(!j)return;
  jobs.delete(body);j.disposed=true;j.seq++;
  j.slot.replaceChildren();
 }
 function init(body,img=null,src=''){
  stop(body);
  const slot=body.querySelector('#scan33');if(!slot)return;
  const j={slot,seq:0,disposed:false};
  jobs.set(body,j);
  slot.innerHTML=`<div id="s33read" hidden>
   <div class="s33head"><b id="s33msg" role="status"></b><button type="button" id="s33cancel" class="link" hidden>中止</button></div>
   <progress id="s33bar" hidden max="100"></progress>
   <div id="s33result"></div>
   <div id="s33options" hidden><button type="button" class="chip" id="s33crop">範囲を絞って読む</button><button type="button" class="chip" id="s33retry">写真全体を再読取</button></div>
   <div id="s33select" hidden><small>読みたい項目名と数値を一緒に囲みます。左上と右下を順にタップしてください。</small>
    <canvas id="s33canvas" aria-label="読み取り範囲を選ぶ"></canvas><div id="s33selmsg" role="status"></div>
    <button type="button" class="btn" id="s33run">この範囲を読む</button><button type="button" class="link" id="s33back">範囲選択を閉じる</button></div>
   </div>
   <details id="s33paste"><summary>測定結果の文字を貼り付ける</summary><small>端末で読み取った項目と数値を1行ずつ貼り付けます。氏名やIDは除いてください。</small>
   <textarea id="s33text" rows="4" maxlength="4500" autocomplete="off" spellcheck="false" aria-label="測定結果の文字" placeholder="体重 72.4 kg&#10;体脂肪率 19.5 %"></textarea>
   <button type="button" class="btn" id="s33parse">文字から候補を探す</button>
   <button type="button" class="link" id="s34Clear">貼り付けた文字と候補を消す</button></details>`;
  const q=id=>slot.querySelector('#s33'+id),input=k=>body.querySelector('#bc32'+k);
  const active=()=>!j.disposed&&slot.isConnected&&(!img||img.getAttribute('src')===src);
  const allowed=()=>{if(!active())return false;if(mpUnlocked())return true;stop(body);body.innerHTML=mpOffer('body');return false};
  const message=t=>q('msg').textContent=t;
  const busy=b=>{q('bar').hidden=q('cancel').hidden=!b;q('options').hidden=b||!img||!img.naturalWidth;q('select').hidden=true;q('read').hidden=false};
  function offer(parsed,c){
   if(!allowed())return;
   busy(false);
   const box=q('result'),hits=parsed.hits,fields=keys.filter(k=>hits[k]);
   box.replaceChildren();
   const n=fields.filter(k=>k!=='Date').length;
   const missing=['w','f'].filter(k=>!hits[k]&&!input(k).value);
   if(missing.length){
    const p=document.createElement('small');p.textContent='保存に必要な未入力項目　'+missing.map(k=>labels[k]).join('・');box.append(p);
    for(const k of missing){const btn=document.createElement('button');btn.type='button';btn.className='chip';btn.textContent=labels[k]+'を手入力';btn.dataset.jump34=k;btn.onclick=()=>{if(allowed())input(k).focus()};box.append(btn)}
   }
   message(n?'測定値の候補　'+n+' / 4 項目':'測定値を特定できませんでした');
   if(n){
    const tip=document.createElement('small');tip.textContent='用紙の今回の値と比べてください。合わない項目はチェックを外し、下の欄で直せます。';box.append(tip);
    for(const k of fields){
     const {value,box:rect}=hits[k],old=input(k).value;
     const rec=document.createElement('label');rec.className='s33pick';
     const conflict=!!old&&old!==value&&(k!=='Date'||input('Date').defaultValue!==isoOf(today())||input('Date').value!==input('Date').defaultValue);
     rec.innerHTML=`<span><input type="checkbox" id="s33take${k}" ${conflict?'':'checked'}> ${labels[k]}</span><strong>${value} ${units[k]}</strong>`;
     if(old&&old!==value){const a=document.createElement('small');a.textContent='入力済み　'+old+(conflict?'（置き換える場合のみ選択）':'');rec.append(a)}
     if(rect&&c&&k!=='Date'){
      const strip=document.createElement('canvas'),sx=Math.max(0,rect.x0-7),sy=Math.max(0,rect.y0-6),w=Math.min(c.width-sx,rect.x1-sx+7),h=Math.min(c.height-sy,rect.y1-sy+6);
      if(w>1&&h>1){strip.width=w;strip.height=h;strip.getContext('2d').drawImage(c,sx,sy,w,h,0,0,w,h);strip.setAttribute('aria-label','写真の該当箇所');rec.append(strip)}
     }
     box.append(rec);
    }
    const status=document.createElement('small');status.setAttribute('role','status');box.append(status);
    const originals=Object.fromEntries(fields.map(k=>[k,input(k).value]));
    const clear=document.createElement('button');clear.type='button';clear.className='link';clear.id='s34Empty';clear.textContent='空欄だけ選ぶ';
    clear.onclick=()=>{for(const k of fields)q('take'+k).checked=!input(k).value;status.textContent='記入済みと日付は保護します。'};box.append(clear);
    const set=document.createElement('button');set.type='button';set.className='btn main';set.id='s33apply';set.textContent='確認した値を入力';box.append(set);
    set.onclick=()=>{
     if(!allowed())return;
     let used=0,skipped=0;const applied=[];
     for(const k of fields)if(q('take'+k).checked){
      const el=input(k);if(el.value!==originals[k]){skipped++;continue}
      applied.push([k,el.value,hits[k].value]);el.value=hits[k].value;
      el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));used++;
     }
     if(!used){status.textContent=skipped?'候補を出した後に変更された入力は保護しました。':'入力する項目にチェックしてください。';return}
     box.replaceChildren();message('反映しました。まだ保存していません。');
     const p=document.createElement('small');p.textContent=(skipped?'その後の手入力を優先しました。':'')+'今回の測定日　'+input('Date').value+'。下の値と測定条件を確認し「保存する」を押してください。';box.append(p);
     const undo=document.createElement('button');undo.type='button';undo.id='s34Undo';undo.className='chip';undo.textContent='読み取り反映を取り消す';
     undo.onclick=()=>{
      if(!allowed())return;
      let skipped=0;
      for(const [k,before,after] of applied){
       if(input(k).value!==after){skipped++;continue}
       input(k).value=before;
       input(k).dispatchEvent(new Event('change',{bubbles:true}));
      }
      box.replaceChildren();message('反映を取り消しました。'+(skipped?'後から修正した項目は残しています。':''));
     };box.append(undo);
     q('text').value='';q('paste').open=false;slot.scrollIntoView({block:'start'});
    };
   }else{
    const hint=document.createElement('small');hint.textContent='項目名と今回の数値が横に並ぶ範囲に絞るか、下の欄へ入力してください。グラフの目盛り・過去の値が並ぶ行は除外します。';box.append(hint);
   }
   if(parsed.issues.length){const warn=document.createElement('small');warn.textContent='要確認　'+parsed.issues.join('・')+' は単位や値を特定できず、候補から外しました。';box.append(warn)}
  }

  const cancel=()=>{j.seq++;busy(false);message('読み取りを中止しました。');q('result').replaceChildren()};
  q('cancel').onclick=cancel;
  slot.querySelector('#s34Clear').onclick=()=>{
    if(!allowed())return;
    j.seq++;busy(false);q('text').value='';q('result').replaceChildren();message('貼り付けた文字と候補を消しました。手入力は残っています。');
  };
  q('parse').onclick=()=>{
   if(!allowed())return;
   if(!q('text').value.trim()){q('text').focus();return}
   j.seq++;offer(parse(pasted(q('text').value)),null);
   q('paste').open=false;slot.scrollIntoView({block:'start'});
  };
  async function run(crop=null){
   if(!img||!allowed())return;
   const ticket=++j.seq;
   const current=()=>ticket===j.seq&&active();
   busy(true);q('result').replaceChildren();q('bar').removeAttribute('value');
   message('写真を準備中… 初回は読取用のファイルを約6MB取得します。');
   try{
    if(!img.complete||!img.naturalWidth)await img.decode();
    if(!current()||!allowed())return;
    const c=picture(img,crop);
    let pass=1;
    const found=await ocrTask33(async w=>{
     if(!current())return;
     async function scan(image,mode){
      const res=await w.recognize(image,{tessedit_pageseg_mode:String(mode)},{text:true,blocks:true});
      return dataLines(res.data);
     }
     const lines=await scan(c,6),initial=parse(lines);
     if(!current())return;
     if(initial.hits.w&&initial.hits.f&&initial.hits.a&&initial.hits.m&&!initial.issues.length)return initial;
     pass=2;message('表を読み直しています…');
     const c2=picture(img,crop);enhance(c2);
     const more=await scan(c2,4);c2.width=1;c2.height=1;
     return parse([...lines,...more]);
    },t=>{if(current()){
     const p=t.match(/(\d+)%/);if(p)q('bar').value=+p[1];
     message((pass===1?'':'表を再確認中　')+t);
    }},current);
    if(current()&&found)offer(found,c);
    c.width=1;c.height=1;
   }catch(e){
    if(current()){
     busy(false);
     message('読取の準備ができませんでした。通信できる場所で再度試すか、文字の貼り付け・手入力をご利用ください。');
    }
   }
  }
  q('retry').onclick=()=>run();
  q('crop').onclick=()=>{
   if(!allowed()||!img?.naturalWidth)return;
   q('select').hidden=false;
   const c=q('canvas'),x=c.getContext('2d'),ratio=Math.min(1,1160/Math.max(img.naturalHeight,img.naturalWidth));
   c.width=Math.round(img.naturalWidth*ratio)||1;c.height=Math.round(img.naturalHeight*ratio)||1;
   let a=null,area=null;
   function paint(){
    x.drawImage(img,0,0,c.width,c.height);
    x.strokeStyle='#f9341a';x.lineWidth=Math.max(3,c.width/120);
    if(area){
     const [l,t,r,b]=area;
     x.fillStyle='rgba(5,20,40,.38)';x.beginPath();x.rect(0,0,c.width,c.height);x.rect(l*c.width,t*c.height,(r-l)*c.width,(b-t)*c.height);x.fill('evenodd');
     x.strokeRect(l*c.width,t*c.height,(r-l)*c.width,(b-t)*c.height);
    }else if(a){x.beginPath();x.arc(a[0]*c.width,a[1]*c.height,10,0,Math.PI*2);x.stroke()}
    q('run').disabled=!area;
    q('selmsg').textContent=area?'囲んだ部分を読みます。タップで選び直せます。':a?'反対の角をタップ':'左上をタップ';
   }
   c.onclick=e=>{
    const b=c.getBoundingClientRect(),u=(e.clientX-b.left)/b.width,v=(e.clientY-b.top)/b.height;
    if(!a||area){a=[u,v];area=null}
    else if(Math.abs(u-a[0])>.06&&Math.abs(v-a[1])>.015)area=[Math.min(u,a[0]),Math.min(v,a[1]),Math.max(u,a[0]),Math.max(v,a[1])];
    else a=[u,v];
    paint();
   };
   paint();
   q('run').onclick=()=>{if(area){run(area);slot.scrollIntoView({block:'start'})}};
   q('back').onclick=()=>{q('select').hidden=true;c.width=1;c.height=1};
   q('select').scrollIntoView({block:'center'});
  };
  if(img)run();
 }
 return {start:init,stop,parse};
})();
