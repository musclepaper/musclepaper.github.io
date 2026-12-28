// 粉だけのメーカー公表値。水以外の飲料は別途記録。食数からグラムに換算し、既存の putFood で一度だけ丸める。
window.protein66=(()=>{
 const catalog=[
  ['エクスプロージョン','WPC ブルーベリー味',30,[115,21.5,1.5,4.1],'https://store.x-plosion.jp/view/page/ingredients','X-PLOSION XPlosion エクスプロージョンブルーベリー ブルーベリープロテイン'],
  ['ザバス','ホエイプロテイン100 リッチショコラ味',28,[108,19.5,2,3.7],'https://www.meiji.co.jp/sports/savas/products/muscle_sports/whey100/chocolate/','SAVAS ザバスリッチショコラ'],
  ['ザプロ','ガトーショコラ風味',30,[119,21.3,2.1,4.2],'https://prtimes.jp/main/html/rd/p/000000334.000073177.html','THEPROTEIN ザプロガトーショコラ 武内製薬'],
  ['ビーレジェンド','WPC ベリベリベリー風味 900g袋',30,[117.3,20.8,1.6,4.8],'https://store.belegend.jp/item/BLWP05AP1.html','beLEGEND ビーレジェンドベリベリベリー']
 ].map(([brand,taste,g,values,url,alias])=>{
   const n=brand+'（'+taste+'）';
   const item={n,key:norm(n).replace(/\s/g,''),base:norm(brand),por:[['1食',g],['半食',g/2],['2食',g*2]],v:values.map(x=>x*100/g),
     al:[...alias.split(' '),brand+'プロテイン','プロテイン'+brand,'プロテイン',taste,...taste.split(' ')].map(x=>norm(x).replace(/\s/g,'')),powder66:true};
   FOODX.push(item);
   return {brand,taste,g,url,values,item};
 });
 function open(type='powder',suggestion=''){
  if(!$('food48')||$('mac66'))return;
  const d=NU.d||today(),slot=NU.slot<0?slotNow():NU.slot;
  const dlg=document.createElement('dialog'),custom=type==='manual';
  dlg.id='mac66';dlg.setAttribute('aria-labelledby','mc66Title');
  const q=k=>dlg.querySelector('#mc66'+k);
  const input=(id,label,placeholder='',mode='decimal')=>'<label>'+label+'<input id="mc66'+id+'" inputmode="'+mode+'" maxlength="'+(mode==='text'?40:9)+'" autocomplete="off" placeholder="'+placeholder+'"></label>';
  dlg.innerHTML=`<header><div><small>${esc(dstr(d))}　${esc(SLOT[slot])}</small><h2 id="mc66Title">${custom?'PFCを入力':'プロテインを記録'}</h2></div><button type="button" class="x" id="mc66X" aria-label="閉じる">×</button></header>
   <form><div class="content66">${custom?
     input('Name','食品名（任意）','例　プロテイン / 昼食','text')+'<div class="pfc66">'+input('P','P たんぱく質','g')+input('F','F 脂質','g')+input('C','C 炭水化物','g')+'</div>'+input('K','表示カロリー（任意）','kcal')+'<small>食べた分の合計をgで入力。空欄は0gです。カロリーの記載がなければP×4＋F×9＋C×4で計算します。</small>':
     `<div class="brands66">${catalog.map(({brand},i)=>'<button type="button" data-brand66="'+i+'">'+brand+'</button>').join('')}</div>
       <div id="mc66Pack"></div><div class="grams66">${input('G','粉の量（g）','g')}<div>${[.5,1,1.5,2].map(n=>'<button type="button" data-dose66="'+n+'">'+n+'食</button>').join('')}</div></div>
       <small>牛乳などは別に記録。味・容量・リニューアルで成分が違うときは、袋の表示を使ってください。</small>
       <button type="button" id="mc66Own">別の味・手元の数字で入力　›</button>`}
    </div><footer><output id="mc66Out" aria-live="polite"></output><button class="btn main" id="mc66Save" type="submit">この食事に追加</button></footer></form>`;
  document.body.append(dlg);
  const leave=()=>dlg.close();
  q('X').onclick=leave;
  window.addEventListener('hashchange',leave);
  dlg.onclose=()=>{window.removeEventListener('hashchange',leave);dlg.remove()};
  let index=0;
  const val=id=>q(id).value.normalize('NFKC').trim();
  function number(id,limit){
   const s=val(id);
   return !s?0:/^(?:\d+(?:\.\d{1,3})?|\.\d{1,3})$/.test(s)&&+s<=limit?Number(s):NaN;
  }
  function preview(){
   const bad=t=>{q('Out').textContent=t;q('Save').disabled=true;return null};
   let row;
   if(custom){
    const p=number('P',500),f=number('F',500),c=number('C',1000),k=val('K')?number('K',9999):p*4+f*9+c*4;
    if(!Number.isFinite(k+p+f+c))return bad('0以上の数字で入力してください。P・Fは500g、Cは1000gまで。');
    if(!(p+f+c>0))return bad('P・F・Cのどれかを入力してください。');
    row=[val('Name').slice(0,40)||'数字で入れた食事','',[k,p,f,c]];
   }else{
    const g=number('G',500),obj=catalog[index];
    dlg.querySelectorAll('[data-dose66]').forEach(b=>b.setAttribute('aria-pressed',g===+b.dataset.dose66*obj.g));
    if(!(g>=.1&&Math.abs(g*10-Math.round(g*10))<1e-7))return bad('粉の量は0.1〜500g、小数第1位までです。');
    row=[obj.item.n,g+'g',obj.values.map(v=>v*g/obj.g)];
   }
   const [k,p,f,c]=row[2].map(r1);
   if(!meal34.valid([k,p,f,c]))return bad('量とカロリーを確認してください。');
   q('Save').disabled=false;
   q('Out').textContent=(custom&&!val('K')?'概算 ':'')+k+' kcal　P '+p+' / F '+f+' / C '+c+' g';
   return row;
  }
  function select(i){
   index=i;
   const {taste,g,values,url}=catalog[i];
   dlg.querySelectorAll('[data-brand66]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.brand66===i));
   q('Pack').innerHTML='<b>'+esc(taste)+'</b><small>1食 '+g+'g　'+values[0]+'kcal　<a href="'+url+'" target="_blank" rel="noopener noreferrer">メーカー表示 ↗</a></small>';
   q('G').value=g;preview();
  }
  if(custom){q('Name').value=suggestion;preview()}
  else{
   dlg.querySelectorAll('[data-brand66]').forEach(b=>b.onclick=()=>select(+b.dataset.brand66));
   dlg.querySelectorAll('[data-dose66]').forEach(b=>b.onclick=()=>{q('G').value=catalog[index].g*+b.dataset.dose66;preview()});
   q('Own').onclick=()=>{const hint=catalog[index].brand;leave();dlg.remove();open('manual',hint)};
   const byName=catalog.findIndex(({brand,item})=>suggestion&&(suggestion.includes(brand)||item.al.some(a=>a&&norm(suggestion)===a)));
   select(Math.max(0,byName));
  }
  dlg.oninput=preview;
  dlg.querySelector('form').onsubmit=e=>{
   e.preventDefault();if(!dlg.open)return;
   const row=preview();if(!row)return;
   if(!$('food48')||d!==(NU.d||today())||slot!==(NU.slot<0?slotNow():NU.slot)){q('Out').textContent='記録先が変わりました。いったん閉じて確認してください。';return}
   if(!putFood([row])){q('Out').textContent=NOSAVE;return}
   leave();redoBody();
  };
  dlg.showModal();
 }
 const entry=()=>'<div class="entry66"><button type="button" id="pfc66" aria-haspopup="dialog">PFCを入力</button><button type="button" id="powder66" aria-haspopup="dialog">プロテイン</button><a href="#label">表示を撮る'+(mpUnlocked()?'':'<small>会員</small>')+'</a></div>';
 document.addEventListener('click',e=>{
  if(e.target.closest?.('#powder66'))open();
  if(e.target.closest?.('#pfc66,[data-pfc66]'))open('manual');
 });
 return {open,entry};
})();
