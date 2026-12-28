// 端末内の検索や未送信の相談文から、確認用の入力欄へ移す。保存処理は各入力画面に任せる。
const quick44=(()=>{
 const clean=s=>String(s||'').normalize('NFKC').trim();
 const labels={gym:'セット',food:'食事',day:'日付'};
 const danger=/痛|しびれ|痺れ|発熱|血圧|息苦|病院|薬|妊娠|ケガ|けが|吐き|めまい|脱水|水抜き|苦しい|胸が|消えたい|死にたい/;
 const dayWord=/^(今日|本日|昨日|きのう|一昨日|おととい|\d{1,3}日前|\d{4}[年/.-]\d{1,2}[月/.-]\d{1,2}日?|\d{1,2}[月/]\d{1,2}日?)の?(?:(?:トレ(?:ーニング)?|筋トレ|練習|水泳|HYROX)の?)?(?:記録|履歴|結果|トレ|練習)(?:を|が|は)?(?:見たい|見る|開く|開いて|どこ|を表示)?[?。!]*$/i;
 function dayQuery(q){
  const m=clean(q).replace(/\s+/g,'').match(dayWord);if(!m)return null;
  const t=today(),w=m[1];
  if(['今日','本日'].includes(w))return t;
  if(['きのう','昨日'].includes(w))return t-1;
  if(['おととい','一昨日'].includes(w))return t-2;
  if(w.endsWith('日前'))return t-parseInt(w,10);
  const parts=w.match(/\d+/g).map(Number),short=parts.length===2;
  const y=short?Number(isoOf(t).slice(0,4)):parts.shift(),[mo,dd]=parts;
  const date=year=>String(year)+'-'+String(mo).padStart(2,'0')+'-'+String(dd).padStart(2,'0');
  const year=short&&date(y)>isoOf(t)?y-1:y,d=dayOf(date(year));
  return Number.isInteger(d)&&isoOf(d)===date(year)&&d>=18000&&d<=t?d:NaN;
 }
 // 先頭の日付と時間帯だけを解釈。文章中の数字は変更しない。
 function parts(raw){
  let q=clean(raw),d=today(),slot=null;
  const m=q.match(/^(今日|本日|昨日|きのう|一昨日|おととい|\d{1,3}日前|\d{4}[年/.-]\d{1,2}[月/.-]\d{1,2}日?|\d{1,2}[月/]\d{1,2}日?)(?:の|[\s、,：:]+|(?=[一-龠ァ-ヶ]))/);
  if(m){d=dayQuery(m[1]+'の記録');q=q.slice(m[0].length).trim()}
  const when=q.match(/^(朝ごはん|昼ごはん|夜ごはん|朝食|昼食|夕食|夜食|間食|おやつ|朝|昼|夜)(?:の|[\s、,:：]+)(.+)$/s);
  if(when&&!/×|(?:kg|キロ)\s*\d/i.test(when[2])){
   slot=/^朝/.test(when[1])?0:/^昼/.test(when[1])?1:/^(おやつ|間食)/.test(when[1])?3:2;
   q=when[2].trim();
  }
  return {d,q,slot};
 }
 function kind(raw){
  if(String(raw||'').length>200)return '';
  if(dayQuery(raw)!==null)return 'day';
  const {q}=parts(raw);
  if(!q||q.length>200||danger.test(q)||/^(?:明日|来週|明後日)/.test(q))return '';

  if(/[?？]|(?:大丈夫|太る|痩せ|まずい|どう|いつ|なに|ですか|たい|なぜ|教えて|ですか|すべき|問題|目安|正しい|何回|何キロ|計算|換算|効果|比較|強い|挑戦|目標|予定|論文|検索|研究|推定|どこ|カロリー|消費|ベスト)|1rm/i.test(q))return '';
  if(/\d\s*(?:kg|キロ)?\s*(?:[x×*✕✖]|かける|掛ける)\s*\d|\d\s*(?:kg|キロ)\s*(?:を\s*)?\d+\s*回/i.test(q)&&/[一-龠ぁ-んァ-ヶa-z]/i.test(q.replace(/kg|キロ|回|かける|掛ける|x/gi,'')))return 'gym';
  if(/\d\s*(?:g|グラム|個|杯|本|枚|ml|缶|切れ|膳|丁|袋|人前|玉)(?:[、,\s+と。]|$|食べ|飲)/i.test(q)&&!/\d\s*(?:m|秒|分|セット)\s*[×x]/i.test(q)){
   const head=splitFood(q).split(/[、,+]/)[0].trim();
   const f=foodParse(head);
   if(f.q.length>0&&f.q.length<60&&foodFind(f.q).length)return 'food';
  }
  return '';
 }
 const rules=[
  [/一行で下書き|一行入力|まとめて下書き|下書き入力|1行で記録|1行入力/,['quick44']],
  [/手書き.*(?:重複|保存前|二重|反映内容)|ノート.*書き直|手書きノート$/,['#note']],
  [/セット整理|セット.*(?:別の種目|修正|まとめて変更)|トレ.*保存前/,['#log']],
  [/水泳.*(?:組み直|退水|時間に合わせ)|退水時刻|スイム.*組み直/,['#swimmake']],
  [/(?:ジム|じむ|事務|プール|ぷーる|施設).*(?:探し|探す|探せ|さがし|さがす|検索|どこ|見つか|見つけ|付近|周辺)|(?:近く|周辺|旅先|出張先|近所|どこで|探せる).*(?:ジム|じむ|ぷーる|プール)|^(?:ジム|じむ|事務|プール|ぷーる)$/,['#visit']],
  [/^(?:昨日の|今日の)?(?:トレ|筋トレ)(?:を|の)?(?:記録したい|記録する|記録をつけたい|始める)$/,['#log']],
  [/^(?:明日|今日|次回|次)の(?:筋トレの?)?メニュー(?:を|が)?(?:組|作|決め|考え)|相談して(?:練習|メニュー)|メニューを(?:組んで|考えて|作って)/,['guide']],
  [/^(?:昨日|今日)?(?:の)?(?:食事|ごはん|ご飯|夕食|朝食|昼食)(?:の|を)?(?:つける|入力|入れたい|記録したい|書きたい)/,['#food']],
  [/^(?:トレ|練習|筋トレ|水泳|ハイロックス|hyrox)?(?:の)?(?:記録|履歴).*(?:見たい|見る|どこ|探す)|保存した.*どこ/,['day32','archive37']],
  [/(?:どこ|見つから|迷子).*(?:手書|手がき|ノート)|^メモ帳$/,['#note']],
  [/^(?:何|なに)から(?:始める|始めたら|始めれば|はじめ)|^迷ったら何から/,['steps60','hub']],
  [/^(?:何|どこ|なに)(?:が|に|から|で)?(?:できる|始める|ある|使う|探す|迷う|どこ)|^迷った/,['hub']]
 ];
 function intent(q){
  const k=clean(q).toLowerCase().replace(/\s+/g,'').replace(/[?。!]+$/,'');
  if(!k||danger.test(k))return [];
  if(/(?:ダンベル|だんべる|スミス).*(?:計算|換算|何回|何キロ|1rm|レップ|ベンチ)|(?:ベンチ|換算|1rm).*(?:ダンベル|スミス)|^(?:ダンベル|ベンチ換算|ダンベルプレス)$/i.test(k))return ['#calc-bench'];
  if(/(?:1rm|推定最大重量|最大挙上|マックス重量)/i.test(k))return ['#calc-rm'];
  if(dayWord.test(k)||kind(q))return ['quick44'];
  if(/水泳|スイム|hyrox|ハイロックス/.test(k)&&/メニューを(?:組んで|考えて|作って)/.test(k)&&!/筋トレ/.test(k))return [];
  return rules.find(([r])=>r.test(k))?.[1]||[];
 }
 const button=(k,t,id='',cls='',on)=>`<button type="button" data-fast44="${k}" data-value="${esc(id)}" class="${cls}" ${on==null?'':'aria-pressed="'+on+'"'}>${esc(t)}</button>`;
 function entry(q,src){
  const k=kind(q),d=k==='day'?dayQuery(q):null;
  const title=k==='gym'?'セットを確認して下書き':k==='food'?'食事を確認して下書き':Number.isInteger(d)?isoOf(d)+' の記録を開く':'記録の日付を確認';
  const target=Number.isInteger(d)?'data-tools="day32" data-d32="'+d+'"':'data-tools="quick44" data-from44="'+src+'"';
  return `<button type="button" class="quick44entry" ${target}><span>${title}</span><small>${src==='askIn'?'相談回数を使わない':k==='day'?'練習履歴':'未保存'} ›</small></button>`;
 }
 const paths={'#calc-rm':'最大重量を計算','#visit':'ジム・プール検索','#note':'手書きノート','#log':'トレ記録','#food':'食事を記録','#swimmake':'自作メニュー（会員）',guide:'相談してメニュー作成',day32:'今日の記録',hub:'機能一覧',quick44:'一行で下書き'};
 let composing=false;
 function ask(){
  const f=$('askForm'),input=$('askIn');if(!f||!input)return;
  let panel=$('quick44hint');
  if(!panel){
   panel=document.createElement('div');panel.id='quick44hint';panel.hidden=true;
   f.insertAdjacentElement('beforebegin',panel);
   input.addEventListener('compositionstart',()=>{composing=true;panel.hidden=true});
   input.addEventListener('compositionend',()=>{composing=false;ask()});
  }
  const q=input.value.trim(),k=!composing&&kind(q);
  const id=k||composing||q.length<2||q.length>120?'':intent(q)[0];
  const html=k?entry(q,'askIn'):Object.hasOwn(paths,id)?
   `<${id[0]==='#'?'a href="'+id+'"':'button type="button" data-tools="'+id+'"'} class="quick44entry"><span>${paths[id]}</span><small>相談回数を使わない ›</small></${id[0]==='#'?'a':'button'}>`:'';
  panel.hidden=!html;
  if(panel.innerHTML!==html)panel.innerHTML=html;
 }
 const example={gym:['ベンチプレス100×3/2/1、90×3/1','スクワット60kg 8回、80×5×2'],food:['白米200g、卵2個','牛乳200ml、バナナ1本']};
 let state;
 function start(b){
  const seed=$(b.dataset.from44||'')?.value||'',k=kind(seed)||'gym',parsed=parts(seed);
  state={k,d:k==='day'?dayQuery(seed):parsed.d,lines:{gym:'',food:''},undo:{},slot:parsed.slot??slotNow()};
  if(k!=='day')state.lines[k]=parsed.q;
 }
 function gymText(raw){
  const q=clean(raw).replace(/([0-9])\s*(?:キロ|kg)\s*(?:を\s*)?(?=\d+\s*回)/gi,'$1×')
   .replace(/(\d)\s*回\s*(?:を\s*)?(\d+)\s*セット/g,'$1回×$2').replace(/([×x*]\s*\d+)\s*セット/g,'$1').replace(/(\d)(?:回)?(?:やった|しました|やりました)[。!]?$/,'$1')
   .replace(/(\d)(?:回)?[、,\s]+(?!(?:kg|キロ|回|かける|掛ける|x)(?:\s*\d|\s*×|$))(?=[ァ-ヶ一-龠a-zA-Z])/gi,'$1\n').replace(/[。!]+$/,'');
  if(!q||/[<>]|\d+\.\d*\.|\d+\s*[×x*]\s*\d+\.|[-−]\s*\d|[?？]|痛|(?:今日|昨日|明日|一昨日)の?/.test(q))throw Error('日付は上で選び、種目名・重量・回数だけを入れてください。');
  if(/[,、/×*x]\s*$/i.test(q)||!/[\d回]$/.test(q))throw Error('最後の種目の重量と回数を確認してください。');
  const xs=parseNotebook(q,'');
  for(const x of xs)if(!x.n.trim()||/^\d+$|\d\s*(?:キロ|kg)|[!?？]/i.test(x.n)||x.s.some(([w,r])=>!Number.isFinite(w)||!Number.isInteger(r)))throw Error('種目名とセットの区切りを確認してください。');
  return {q,xs};
 }
 function splitFood(raw){
  return clean(raw).replace(/(\d(?:g|グラム|個|杯|本|枚|ml|缶|切れ|膳|丁|袋|人前|玉))(?:と|\s+)(?=[一-龠ぁ-んァ-ヶ])/gi,'$1、').replace(/[\n；;]+/g,'、');
 }
 function foodText(raw){
  const q=splitFood(raw);
  if(!q||/[<>?]|[-−]\s*\d|\d+\.\d*\.|(?:今日|昨日|一昨日|明日)の?/.test(q))throw Error('日付は上で選び、食品名と量だけを入れてください。');
  const hits=foodHits(q),xs=hits.many||[hits.one];
  if(/[、,+]$/.test(q)||!xs.length||xs.some(x=>!x?.fs?.length))throw Error('見つからない食品があります。食品名と量を「、」で区切ってください。');
  return {q,xs:xs.map(x=>{
   if(x.a.n==null&&x.a.g==null)throw Error('食品ごとに量を入れてください。例　白米200g、卵2個');
   if(x.a.u&&!/^(個|杯|本|枚|缶|切れ|膳|丁|袋|人前|玉|つ|半丁|大盛|小盛)$/.test(x.a.u))throw Error('分量の単位を確認してください。例　200g、2個');
   const f=x.fs[0],g=gramsOf(f,x.a);
   if(!Number.isFinite(g)||g<=0)throw Error('分量は0より大きい数字にしてください。');
   return [f.n,amtText(f,g)];
  })};
 }
 function open(body){
  if(!state)start({dataset:{}});
  const s=state,dialog=body.closest('dialog');
  const validDay=()=>Number.isInteger(s.d)&&s.d>=18000&&s.d<=today();
  const field=()=>$('fastText44');
  let ready=null;
  function draw(){
   const k=s.k,day=k==='day';
   body.innerHTML=`<section id="quick44">
    <h2>一行で下書き</h2><div class="quick44tabs">${Object.entries(labels).map(([v,t])=>button('tab',t,v,'',v===k)).join('')}</div>
    <div class="quick44time"><input aria-label="記録日" id="fastDate44" type="date" value="${validDay()?isoOf(s.d):''}" min="${isoOf(18000)}" max="${isoOf(today())}">
    ${button('y','昨日')}${button('t','今日')}</div>
    ${day?'<p>その日に保存した練習を開きます。未来の日付は選べません。</p>':`
    ${k==='food'?`<div class="quick44slots">${SLOT.map((l,j)=>button('slot',l,j,'',s.slot===j)).join('')}</div>`:''}
    <label for="fastText44">${k==='gym'?'種目名と 重量 × 回数':'食品名と量'}</label>
    <textarea id="fastText44" rows="3" maxlength="200" placeholder="${example[k][0]}"></textarea>
    <div class="quick44row">${(k==='gym'?button('insert','×','×')+button('insert','/','/'):button('insert','g','g')+button('insert','個','個'))+button('insert','、','、')+button('insert','改行','nl')}
    ${button('erase','消す','','text')}${s.undo[k]!=null?button('undo','元に戻す','','text'):''}</div>
    <small>${k==='gym'?'同じ重さは 100×3/2/1。種目が変わったら改行。':'食品ごとに「、」か改行で区切ります。'}</small>`}
    <div id="fastPreview44"></div>
    <div role="status" id="fastMsg44"></div>
    <button type="button" class="go44" data-fast44="go" disabled>${day?'この日の練習記録を開く':k==='gym'?'手書きノートの入力欄へ':'食事の入力欄へ'}</button>
    ${day?'':`<small>この操作では保存されません。次の画面で内容を確認してください。</small>
    <details ${s.lines[k]?'':'open'}><summary>入力例を使う</summary>${example[k].map((x,i)=>button('example',x,i,'ex44')).join('')}</details>`}
    </section>`;
   if(!day){
    field().value=s.lines[k];
    field().oninput=()=>{s.lines[k]=field().value;preview()};
   }
   $('fastDate44').onchange=e=>{s.d=dayOf(e.target.value);preview()};
   preview();dialog.scrollTop=0;
  }
  function preview(){
   const k=s.k,area=$('fastPreview44'),msg=$('fastMsg44'),go=body.querySelector('.go44');
   ready=null;go.disabled=true;area.innerHTML='';msg.textContent='';
   if(!validDay()){msg.textContent='日付を確認して選び直してください。';return}
   if(k==='day'){
    go.disabled=false;go.dataset.tools='day32';go.dataset.d32=s.d;
    area.innerHTML=`<b>${esc(dstr(s.d))}の記録</b>`;return;
   }
   if(!s.lines[k].trim())return;
   try{
    const data=k==='gym'?gymText(s.lines[k]):foodText(s.lines[k]);
    if(data.q.length>200)throw Error('200文字以内に分けてください。');
    const items=data.xs;
    const total=k==='gym'?items.reduce((n,x)=>n+x.s.length,0):items.length;
    const head=k==='gym'?total+'セット ・ '+items.reduce((n,x)=>n+x.s.reduce((m,y)=>m+y[1],0),0)+'回':total+'品 ・ 先頭の候補';
    area.innerHTML=`<b>${dstr(s.d)}　${head}</b>${items.map(x=>{
     const [name,summary]=k==='gym'?[x.n,x.s.map(([w,r])=>w+'×'+r).join('  ' )]:x;
     return `<div><strong>${esc(name)}</strong><span>${esc(summary)}</span></div>`;
    }).join('')}`;
    if(k==='food'&&(NU.q||NU.item||NU.open>=0)){
     msg.innerHTML='食事の入力が残っています。先に確認してください。 <a href="#food">食事を開く</a>';return;
    }
    if(k==='gym'&&(ntPad.length||ntS||$('n31Edit'))){msg.textContent='手書きノートで編集中の行を先に確認してください。';return}
    go.disabled=false;ready=data.q;
   }catch(e){msg.textContent=e.message}
  }
  function handoff(){
   preview();if(!ready||!validDay())return;
   const text=ready,d=s.d,food=s.k==='food',hash=food?'#food':'#note';
   const move=async()=>{
    if(location.hash!==hash||document.querySelector('dialog[open]'))return;
    if(food){
     if(NU.q||NU.item||NU.open>=0)return;
     NU.d=d===today()?0:d;NU.slot=s.slot;NU.msg='';NU.last=[];NU.save=-1;NU.q=text;NU.limit34=6;
     redoBody(1);
     $('nuIn')?.scrollIntoView({block:'center'});return;
    }
    if(ntPad.length||ntS||$('n31Edit'))return;
    if(!$('ntBox'))return;
    if(!ntP||ntD!==d||!$('ntBox').querySelector('[data-tools="sets"]'))await ntOpen(d);
    if(location.hash!==hash||ntD!==d||!ntP||ntPad.length||ntS||document.querySelector('dialog[open]'))return;
    const enter=$('ntBox')?.querySelector('[data-tools="sets"]');
    if(!enter){ntSay('入力欄が開けません。手書きノートのセット入力を確認してください。');return}
    enter.click();
    const input=$('stText');
    if(input&&!input.value){input.value=text;input.dispatchEvent(new Event('input',{bubbles:true}));$('stCheck')?.scrollIntoView({block:'center'})}
   };
   dialog.close();
   if(location.hash===hash)requestAnimationFrame(move);
   else{
    window.addEventListener('hashchange',()=>requestAnimationFrame(move),{once:true});
    location.hash=hash.slice(1);
   }
  }
  body.onclick=e=>{
   const b=e.target.closest('[data-fast44]');if(!b||b.disabled)return;
   const {fast44:k,value:v}=b.dataset;
   if(k==='go'){if(s.k!=='day')handoff();return}
   if(k==='tab')s.k=v;
   if(k==='slot')s.slot=+v;
   if(k==='t'||k==='y')s.d=today()-(k==='y'?1:0);
   if(k==='insert'){
    const input=field(),next=v==='nl'?'\n':v;
    if(input.value.length-(input.selectionEnd-input.selectionStart)+next.length>200)return;
    input.setRangeText(next,input.selectionStart,input.selectionEnd,'end');input.oninput();input.focus();return;
   }
   if(k==='undo'){s.lines[s.k]=s.undo[s.k];delete s.undo[s.k]}
   if(k==='erase'||k==='example'){
    s.undo[s.k]=s.lines[s.k];s.lines[s.k]=k==='erase'?'':example[s.k][+v];
   }
   draw();
  };
  draw();
 }
 return {kind,intent,entry,ask,start,open};
})();
