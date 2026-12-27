// Count articles using their public fields. A match is a mention, not a causal claim.
const cross63=(()=>{
 const storeKey='mp-cross63-v1',h=esc,clean=s=>norm(String(s??'')).replace(/\s+/g,'');
 const examples=[
  ['水泳 × 筋トレ','水泳 / クロール / 競泳','筋トレ / 筋力 / 筋肉'],
  ['筋肥大 × 回数','筋肥大','反復 / 回数 / レップ'],
  ['睡眠 × パフォーマンス','睡眠 / 寝不足','パフォーマンス / 筋力 / 記録'],
  ['栄養 × タイミング','たんぱく質 / プロテイン','タイミング / 食後 / 運動後'],
  ['ラン × 疲労','ランニング / 長距離 / 持久力','疲労 / 回復']
 ];
 const words=s=>[...new Set(s.normalize('NFKC').split(/[\/、,]/).map(clean).filter(Boolean))];
 const token=p=>String(p.doi||'').trim().toLowerCase().replace(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)/,'');
 const article=p=>!!p&&!p.sub&&!!p.title&&!!p.id&&!!p.sum;
 const row=p=>({p,fields:[p.title,p.sum,p.tags].map(clean),doi:token(p)});
 const scope=['タイトル','要約','タグ'];
 const pool=NEWEST.filter(article).map(row);
 const hit=(x,keys,titleOnly)=>x.fields.reduce((f,t,i)=>f|((!titleOnly||!i)&&keys.some(w=>t.includes(w))?1<<i:0),0);
 function sentence(x,a,b,titleOnly){
  const texts=[x.p.title,...(titleOnly?[]:String(x.p.sum).split(/[。！？!?\n]/))];
  return texts.find(t=>{const line=clean(t);return a.some(k=>line.includes(k))&&b.some(k=>line.includes(k))})||'';
 }
 const kind=p=>p.gk||'その他・未分類';
 function match(rows,q){
  const a=words(q.a),b=words(q.b),out={a:[],b:[],both:[]};
  for(const x of rows){
   if(q.group==='fav'&&!FAV.has(x.p.id)||q.group==='new'&&READ.has(x.p.id))continue;
   const left=hit(x,a,q.title),right=hit(x,b,q.title);
   if(!left&&!right)continue;
   out[left&&right?'both':left?'a':'b'].push({...x,left,right,line:left&&right?sentence(x,a,b,q.title):''});
  }
  return out;
 }
 function related(rows,q){
  const used=new Set(words(q.a).concat(words(q.b))),map=new Map();
  for(const {p} of rows){
   const seen=new Set();
   for(const s of String(p.tags||'').split(/\s+/)){
    const k=clean(s);
    if(k.length<2||k.length>16||used.has(k)||seen.has(k)||/[,、/／]/.test(s))continue;
    seen.add(k);if(!map.has(k))map.set(k,{s,n:0});map.get(k).n++;
   }
  }
  return [...map.values()].sort((x,y)=>y.n-x.n).slice(0,6);
 }
 function read(){
  const raw=localStorage.getItem(storeKey),list=raw===null?[]:JSON.parse(raw);
  if(!Array.isArray(list)||list.length>6||!list.every(r=>r&&[r.a,r.b].every(x=>typeof x==='string'&&x.length<=60&&words(x).length>0)&&typeof r.title==='boolean'&&['all','fav','new'].includes(r.group)))throw Error();
  return {raw,list};
 }
 const button=(k,label,n='',cls='',attr='')=>`<button type="button" class="${cls}" data-x63="${k}" data-i="${h(n)}" ${attr}>${h(label)}</button>`;
 const choice=(v,t)=>'<option value="'+v+'">'+h(t)+'</option>';
 const present=(id,r)=>scope.filter((_,i)=>r[id]&(1<<i)).join('・');
 const label={a:'Aのみ',both:'両方',b:'Bのみ'};
 const initial=()=>({a:examples[0][1],b:examples[0][2],group:'all',title:false});
 let view=null;
 function open(el){
  const f=id=>el.querySelector('#x63'+id);
  const s=view||{q:initial(),tab:'both',more:6,chosen:[],order:'close',design:'',near:false};view=s;
  s.chosen=s.chosen.filter(id=>article(BY_ID.get(id)));
  let pinned=[],stamp,enabled=true,sets,others,show=[];
  try{const data=read();pinned=data.list;stamp=data.raw}catch{enabled=false}
  el.innerHTML=`<div id="cross63">
   <div class="x63Head"><small>公開要約　${pool.length}記事</small><h2>研究の交差検索</h2><p>2つのテーマが同じ記事に出てくるか調べます。</p></div>
   <form id="x63Form">
    <label class="x63Field"><b>A</b><input id="x63A" aria-label="テーマA" maxlength="60" autocomplete="off" required></label>
    <label class="x63Field x63B"><b>B</b><input id="x63B" aria-label="テーマB" maxlength="60" autocomplete="off" required></label>
    <small>同じ欄に「 / 」で並べると、いずれかに一致。各欄60文字まで。</small>
    <div class="x63Pair"><select id="x63Group" aria-label="記事の範囲">${choice('all','公開要約すべて')+choice('fav','保存した記事')+choice('new','未読の記事')}</select><select id="x63Title" aria-label="探す場所">${choice('0','題・要約・タグ')+choice('1','タイトルだけ')}</select></div>
    <div class="x63Actions">${button('swap','AとBを交換')}<button class="go63" type="submit">重なりを見る</button></div>
   </form>
   <details id="x63Presets"><summary>例から選ぶ・検索条件を保存</summary><div class="x63Wrap">${examples.map(([t],i)=>button('example',t,i)).join('')}</div><div id="x63Pins"></div></details>
   <div id="x63Info" role="status"></div>
   <div id="x63Chart"></div>
   <div id="x63Compare"></div>
   <div id="x63Findings"></div><div id="x63Rows"></div>
  </div>`;
  const note=t=>{f('Info').textContent=t};
  const entered=()=>({a:f('A').value.trim(),b:f('B').value.trim(),group:f('Group').value,title:f('Title').value==='1'});
  function pins(){
   f('Pins').innerHTML=!enabled?'<p>端末の保存内容が読めないため上書きを停止しました。</p>':
    '<div class="x63Actions">'+button('save','入力した条件を保存')+'<small>'+pinned.length+' / 6件</small></div>'+
    pinned.map((q,i)=>'<div class="x63Actions">'+button('get',q.a+' × '+q.b,i,'recall63')+button('drop','外す',i)+'</div>').join('');
  }
  function save(next,msg){
   if(!enabled||next.length>6){note('6件までです。使わない条件を外してください。');return}
   try{
    if(stamp!==localStorage.getItem(storeKey)){note('別画面で変更されました。開き直してください。');return}
    const v=JSON.stringify(next);localStorage.setItem(storeKey,v);stamp=v;pinned=next;pins();note(msg);
   }catch{note('保存できませんでした。この端末の空き容量と設定を確認してください。')}
  }
  function choose(q,reset=true){
   if(!words(q.a).length||!words(q.b).length){note('AとBに1つずつ言葉を入れてください。');return}
   s.q=q;f('A').value=q.a;f('B').value=q.b;f('Title').value=q.title?'1':'0';f('Group').value=q.group;
   if(reset){s.tab='both';s.more=6;s.design='';s.near=false;f('Presets').open=false}
   note('');sets=match(pool,q);chart();
  }
  function chart(){
   const q=s.q,counts=Object.keys(label).map(k=>sets[k].length);
   const same=words(q.a).some(w=>words(q.b).includes(w));
   others=related(sets.a.concat(sets.both),q);
   f('Chart').innerHTML=`<div class="x63Legend"><b>A　${h(q.a)}</b><b>B　${h(q.b)}</b></div>
    <div class="x63Counts">${Object.keys(label).map((k,i)=>'<button type="button" data-x63="tab" data-i="'+k+'" aria-pressed="'+(s.tab===k)+'">'+label[k]+'<strong>'+counts[i]+'</strong>記事</button>').join('')}</div>
    <small>${same?'AとBに共通の言葉があります。':''}一致は記載があるという意味です。効果の有無や研究の質は件数から判断できません。</small>
    ${!q.title&&others.length?'<details id="x63Related" '+(!counts[1]?'open':'')+'><summary>Aの記事でよく付くタグからBを選ぶ</summary><div class="x63Wrap">'+others.map(({s:t,n},i)=>button('tag',t+' '+n+'件',i)).join('')+'</div></details>':''}`;
   findings();
  }
  function compare(){
   f('Compare').innerHTML=s.chosen.length?'<div class="x63Chosen"><b>読み比べる記事　'+s.chosen.length+' / 2</b>'+
    s.chosen.map(id=>'<div class="x63Actions"><span>'+h(BY_ID.get(id).title)+'</span>'+button('remove','外す',id)+'</div>').join('')+
    (s.chosen.length===2?'<button type="button" class="go63" data-tools="learn38" data-seed38="pair40:'+h(s.chosen.join(','))+'">2本を見比べる・実践メモへ</button>':'<small>別の検索に移っても、選択はこのタブで保持します。</small>')+'</div>':'';
  }
  function findings(){
   const total=sets[s.tab],near=total.filter(x=>x.line),arr=s.tab==='both'&&s.near?near:total,kinds=new Map();
   for(const r of arr){const k=kind(r.p);kinds.set(k,(kinds.get(k)||0)+1)}
   if(!kinds.has(s.design))s.design='';
   show=arr.filter(r=>!s.design||kind(r.p)===s.design);
   if(s.order==='old')show.reverse();
   else if(s.order==='close')show.sort((a,b)=>Number(!!b.line)-Number(!!a.line)||((b.left&1)+(b.right&1))-((a.left&1)+(a.right&1)));
   else if(s.order==='head')show.sort((a,b)=>((b.left&1)+(b.right&1))-((a.left&1)+(a.right&1)));
   const refs=show.map(x=>x.doi).filter(Boolean),n=new Set(refs).size;
   f('Findings').innerHTML=`${s.tab==='both'&&total.length&&!s.q.title?'<label class="x63Only"><input type="checkbox" id="x63Only" '+(s.near?'checked':'')+'>題か要約の同じ文で一致　'+near.length+'件</label>':''}<div class="x63Summary"><b>${label[s.tab]}　${show.length}記事</b><small>DOIの種類 ${n} ・ DOI表記なし ${show.length-refs.length}記事</small></div>
    ${arr.length?'<div class="x63Pair"><select id="x63Design" aria-label="研究デザイン">'+choice('','すべての研究形式')+[...kinds].sort((a,b)=>b[1]-a[1]).map(([k,n])=>choice(h(k),k+'（'+n+'）')).join('')+'</select><select id="x63Order" aria-label="並べ方">'+choice('close','同じ文を優先')+choice('date','掲載が新しい順')+choice('old','掲載が古い順')+choice('head','題の一致を優先')+'</select></div>':''}`;
   if(arr.length){f('Design').value=s.design;f('Order').value=s.order}
   compare();cards();
  }
  function cards(){
   const dates=new Map();
   for(const x of show)if(x.doi)dates.set(x.doi,(dates.get(x.doi)||0)+1);
   f('Rows').innerHTML=!show.length?'<p class="x63Empty">この条件では見つかりません。ほかの欄を開くか、言葉や記事の範囲を変えてください。</p>':
    show.slice(0,s.more).map(({p,doi,...r})=>{
     const picked=s.chosen.includes(p.id),desc=[r.left?'A　'+present('left',r):'',r.right?'B　'+present('right',r):''].filter(Boolean);
     return `<article><small>${h(p.cat)} ・ ${h(p.date)} ・ ${h(p.design||'形式不明')}</small>
      <h3>${h(p.title)}</h3><div class="x63Hits">${desc.map(x=>'<span>'+x+'</span>').join('')}</div>
      ${dates.get(doi)>1?'<small>この一覧に同じDOIの別記事あり</small>':''}
      ${r.line&&clean(r.line)!==clean(p.title)?'<p class="x63Quote">'+h(String(r.line).trim())+'</p>':''}
      <details><summary>要約・出典を見る</summary><p>${h(p.sum)}</p><small>${h(p.ref||'')+' '+h(p.doi||'')}</small>
       <a href="#${h(slugOf(p))}">記事を開く ›</a></details>
      <button type="button" data-x63="pick" data-i="${h(p.id)}" aria-pressed="${picked}">${picked?'選択を外す':'比較に選ぶ'}</button></article>`;
    }).join('')+(show.length>s.more?button('more','続きを見る　残り'+(show.length-s.more)+'記事','','more63'):'');
  }
  function select(id){
   if(s.chosen.includes(id))s.chosen=s.chosen.filter(v=>v!==id);
   else{
    if(s.chosen.length>=2){note('2記事までです。選んだ記事を1つ外してください。');f('Info').scrollIntoView({block:'center'});return}
    const doi=token(BY_ID.get(id));
    if(doi&&s.chosen.some(v=>token(BY_ID.get(v))===doi)){note('同じDOIです。別の出典を選んでください。');f('Info').scrollIntoView({block:'center'});return}
    s.chosen.push(id);
   }
   note('');compare();
   for(const b of el.querySelectorAll('[data-x63=pick]')){
    const on=s.chosen.includes(b.dataset.i);b.setAttribute('aria-pressed',String(on));b.textContent=on?'選択を外す':'比較に選ぶ';
   }
   if(s.chosen.length===2)f('Compare').scrollIntoView({block:'center'});
  }
  f('Form').onsubmit=e=>{e.preventDefault();choose(entered())};
  f('Form').oninput=()=>note('「重なりを見る」で検索結果を更新します。');
  el.addEventListener('change',e=>{
   if(e.target.id==='x63Only'){s.near=e.target.checked;s.design='';s.more=6;findings();return}
   if(!['x63Design','x63Order'].includes(e.target.id))return;
   s.design=f('Design').value;s.order=f('Order').value;s.more=6;findings();
  });
  el.addEventListener('click',e=>{
   const b=e.target.closest('[data-x63]');if(!b)return;
   const k=b.dataset.x63,i=b.dataset.i;
   if(k==='tab'){s.tab=i;s.more=6;s.design='';s.near=false;chart();return}
   if(k==='more'){const first=s.more;s.more+=6;cards();f('Rows').querySelectorAll('article')[first]?.scrollIntoView({block:'start'});return}
   if(k==='pick'||k==='remove'){select(i);return}
   if(k==='swap'){const q=entered();choose({...q,a:q.b,b:q.a});return}
   if(k==='example'){choose({...initial(),a:examples[i][1],b:examples[i][2]});return}
   if(k==='tag'){choose({...s.q,b:others[i].s});return}
   if(k==='save'){
    const q=entered();
    if(!words(q.a).length||!words(q.b).length){note('言葉を2つ入れてください。');return}
    save([q,...pinned.filter(p=>JSON.stringify(p)!==JSON.stringify(q))],'検索条件をこの端末に保存しました。');
   }
   if(k==='get')choose(pinned[i]);
   if(k==='drop')save(pinned.filter((_,j)=>j!==+i),'検索条件を外しました。');
  });
  pins();choose(s.q,false);
 }
 return {open,match,words,token,row};
})();
