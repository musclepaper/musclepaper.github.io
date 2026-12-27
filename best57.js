// 保存した同条件の実測値だけで、更新のあった日を集める。
const best57=(()=>{
 const sports={gym:'筋トレ',swim:'水泳',hyrox:'HYROX'},en={gym:'LIFT',swim:'SWIM',hyrox:'HYROX'};
 const date=d=>isoOf(d).replaceAll('-','.');
 const round=(v,n)=>Number(v.toFixed(n));
 const stamp=(v,n)=>{
  const a=10**n,t=Math.round(v*a),m=Math.floor(t/(60*a)),s=(t%(60*a)/a).toFixed(n);
  return (m>=60?Math.floor(m/60)+':'+String(m%60).padStart(2,'0'):m)+':'+s.padStart(3+n,'0');
 };
 const value=(x,v=x.now)=>x.unit==='秒'?stamp(v,x.prec):String(v)+x.unit;
 const gain=x=>(x.down?'−':'+')+(x.down?x.diff.toFixed(x.prec):x.diff)+x.unit;
 function events(groups){
  const all=[];
  for(const {sport,key,name,cond,prec,unit,down,points} of groups){
   if(!Object.hasOwn(sports,sport)||points.length<2)continue;
   let [d,v]=points[0],index=0,count=0,latest;
   for(let i=1;i<points.length;i++){
    const [day,now]=points[i],diff=round(down?v-now:now-v,prec);
    if(!(diff>0))continue;
    if(latest)latest.top=false;
    latest={sport,key,name,cond,prec,unit,down,day,now,prior:v,from:d,span:day-d,visits:i-index,diff,count:++count,top:true};
    all.push(latest);v=now;d=day;index=i;
   }
  }
  return all.sort((a,b)=>b.day-a.day||a.key.localeCompare(b.key));
 }
 function demo(){
  const n=today();
  return [
   {sport:'gym',key:'g',name:'ベンチプレス',cond:'100kg ・ 最多回数',prec:0,unit:'回',down:false,points:[[n-56,3],[n-40,4],[n-23,4],[n-13,6],[n-7,5],[n-3,6],[n,8]]},
   {sport:'swim',key:'s',name:'100m クロール',cond:'25mプール ・ 最短タイム',prec:2,unit:'秒',down:true,points:[[n-29,62.93],[n-24,63.22],[n-1,61.48]]},
   {sport:'hyrox',key:'h',name:'HYROX 練習',cond:'8 × 1km ・ 移動区間なし',prec:1,unit:'秒',down:true,points:[[n-45,4500.5],[n-14,4506.7],[n-2,4422.2]]}
  ];
 }
 const palettes=[['#132633','#fffcef','#ccfa61','#94bac4','#233d4b'],['#fff7e6','#32214b','#b43311','#68527f','#eee3d1'],['#241843','#fff4ed','#ffac88','#cbc5f0','#3b2f5f']];
 const clamp=x=>Math.min(1,Math.max(0,x));
 function paint(canvas,x,opt,idx,n,t=1){
  const c=canvas.getContext('2d'),[bg,fg,accent,muted,panel]=palettes[opt.color],w=canvas.width/720;
  const ease=v=>1-(1-clamp(v))**3,run=ease((t-.13)/.49);
  c.setTransform(w,0,0,w,0,0);
  const box=(x,y,a,b,col,r=0)=>{c.beginPath();c.fillStyle=col;c.roundRect(x,y,a,b,r);c.fill()};
  const text=(s,x,y,z,max,col=fg,weight=800,alignment='left',slant=false)=>{
   s=String(s).replace(/[\r\n\t]/g,' ');
   c.textAlign=alignment;c.textBaseline='alphabetic';c.fillStyle=col;
   function font(){c.font=(slant?'italic ':'')+weight+' '+z+'px Arial,"Yu Gothic",sans-serif'}
   font();const width=c.measureText(s).width;
   if(width>max){z=Math.max(19,Math.floor(z*max/width));font()}
   if(c.measureText(s).width>max){let a=Array.from(s).slice(0,64);while(a.length&&c.measureText(a.join('')+'…').width>max)a.pop();s=a.join('')+'…'}
   c.fillText(s,x,y,max);
  };
  box(0,0,720,1280,bg);
  // Finish-line pattern, numbered tickets and an animated medal. No photo needed.
  c.save();c.translate(490,245);c.rotate(-.23);
  for(let i=-2;i<9;i++)box(52*i,-418,19,860,panel);
  c.restore();
  box(0,0,720,12,accent);
  text('MUSCLE  /  PAPER',50,110,23,286,fg,900);
  text(opt.demo?'SAMPLE  /  架空の例':en[x.sport]+'   /   '+(idx+1)+' OF '+n,666,110,21,320,accent,800,'right');
  text('PERSONAL',42,218,90,610,fg,950,'left',true);
  text('BEST',42,361,136,390,accent,950,'left',true);
  c.save();c.translate(568,342);c.rotate(-.21+.21*run);const size=.8+.2*ease(t*3);c.scale(size,size);
  c.beginPath();
  for(let j=0;j<48;j++){const r=j%2?89:99,a=j*Math.PI/24;c.lineTo(r*Math.cos(a),r*Math.sin(a))}
  c.closePath();c.fillStyle=accent;c.fill();
  c.strokeStyle=bg;c.lineWidth=2.5;c.beginPath();c.arc(0,0,76,0,2*Math.PI);c.stroke();
  text('PB',0,-18,24,103,bg,850,'center');text('×'+x.count,0,34,57,127,bg,900,'center');c.restore();
  box(0,446,720,834,bg);
  text(opt.names?x.name:sports[x.sport],50,501,48,614);
  const condition=opt.names?x.cond:x.unit==='秒'?'タイム':x.unit==='回'?'同じ重さでの回数':x.unit==='kg'?'同じ回数での重量':'1日の合計距離';
  text(condition,52,555,29,612,muted,650);
  // Never invent intermediate results while revealing the new mark.
  c.save();const k=ease((t-.08)/.28);c.globalAlpha=k;
  text(value(x),43,721+28*(1-k),127,614,fg,950,'left',true);c.restore();
  box(50,765,620,159,panel,26);
  text('それまでのベスト',78,820,21,254,muted);
  text(value(x,x.prior),76,882,45,251);
  c.save();c.globalAlpha=run;text('更新幅',364,820,21,226,muted);
  text(gain(x),360,882,46,277,accent,900);c.restore();
  box(54,989,610,5,panel,2);box(54,989,610*run,5,accent,2);
  const tick=(a,f)=>{c.fillStyle=f;c.beginPath();c.arc(a,991,10,0,2*Math.PI);c.fill()};
  tick(54,muted);tick(54+610*run,accent);
  text(x.span+'日ぶりの更新',50,1062,36,390,fg,800);
  text('記録日 '+x.visits+'日目',668,1061,24,224,muted,650,'right');
  text(opt.dates?date(x.from)+'    →    '+date(x.day):'前のベストの翌日から、同じ条件で集計',52,1113,23,615,muted,580);
  for(let i=0;i<12;i++)for(let j=0;j<2;j++)if((i+j)%2===0)box(52+13*i,1172+13*j,13,13,accent);
  text(opt.demo?'SAMPLE   /   実績ではありません':'MUSCLEPAPER.GITHUB.IO',667,1194,19,420,muted,750,'right');
 }
 function open(body,dispose,parentBack){
  const root=document.createElement('section');root.id='best57';
  root.innerHTML=`<div class="b57top"><h2>自己ベスト手帳</h2>${parentBack?'<button type="button" id="b57back">編集に戻る</button>':''}</div>
   <div id="b57entry">
    <div class="b57pair"><select id="b57sport" aria-label="競技"><option value="">全競技</option><option value="gym">筋トレ</option><option value="swim">水泳</option><option value="hyrox">HYROX</option></select>
    <select id="b57span" aria-label="更新した期間"><option value="all">全期間</option><option value="7">直近7日</option><option value="30">直近30日</option><option value="365">直近365日</option></select></div>
    <div id="b57numbers"></div>
    <details id="b57filter"><summary>条件・種目を絞る</summary><input id="b57find" aria-label="種目や重量" type="search" placeholder="ベンチ、100kg、25m など" maxlength="50" autocomplete="off">
     <label><input type="checkbox" id="b57only"> 現在もベストの項目だけ</label></details>
    <div class="b57top"><small>更新を選択 ・ 3件まで</small><button type="button" id="b57sample">例で試す</button></div>
    <div id="b57rows"></div><button id="b57more" type="button">もっと見る</button>
    <details><summary>何を自己ベストに数える？</summary><p>このブラウザの保存記録だけを対象に、前日までの最高と比較。同じ条件は1日1件で、初記録、同点、未来の日は除きます。期間は更新日の絞り込みです。</p>
    <p>筋トレは通常セットのみ。同重量の回数と同回数の重量は別々です。水泳は泳法・距離・プール長別の最速と1日合計距離。HYROXは区間のそろった1km×8本で、大会・練習、部門、移動の記録数をそろえます。</p>
    <p>前のベストの翌日から更新日までの日数と、その間に同条件で記録した日数を示します。初めてその値に達した日が基準です。記録の編集で変わります。</p></details>
    <div id="b57dock"><button type="button" id="b57clear">解除</button><button type="button" class="strong57" id="b57next">記録証へ</button></div></div>
   <div id="b57art" hidden><fieldset id="b57lock">
    <div class="b57top"><button type="button" id="b57return">‹ 選び直す</button><select aria-label="配色" id="b57theme"><option value="0">深海</option><option value="1">クリーム</option><option value="2">夕暮れ</option></select></div>
    <div id="b57order"></div>
    <div class="b57checks"><label><input type="checkbox" id="b57names"> 種目名・条件</label><label><input type="checkbox" id="b57dates"> 日付</label></div>
    <button type="button" id="b57zoom" aria-label="記録証を拡大、縮小"><canvas width="720" height="1280" id="b57canvas"></canvas></button>
    <div class="b57pair"><button type="button" id="b57png">この画像を保存</button><button type="button" id="b57make" class="strong57">動画を作る</button></div>
    <small id="b57caption"></small></fieldset>
    <div id="b57job" hidden><progress id="b57progress" max="1"></progress><button id="b57stop" type="button">中止</button></div>
    <div id="b57ready" hidden><video id="b57player" controls playsinline muted></video><a class="strong57" id="b57download">動画を保存</a></div>
    <small>9:16・音声なし。PB × は同じ条件での更新回数。数値と表示内容を確認してから保存してください。自動投稿はしません。</small></div>
    <p id="b57msg" role="status"></p>`;
  body.append(root);
  const q=id=>root.querySelector('#b57'+id),msg=t=>q('msg').textContent=t,canvas=q('canvas');
  let source=[],picks=[],demoMode=false,limit=8,index=0,busy=null,src='',dead=false;
  const read=()=>events(demoMode?demo():rise53.collect());
  const up=()=>{body.closest('dialog').scrollTop=0};
  const options=()=>({demo:demoMode,names:q('names').checked,dates:q('dates').checked,color:+q('theme').value});
  const clean=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
  function list(){
   const span=q('span').value,word=clean(q('find').value),type=q('sport').value;
   const idOf=new Map(source.map((x,i)=>[x,i]));
   const hits=source.filter(x=>(!type||x.sport===type)&&(span==='all'||x.day>today()-Number(span))&&(!q('only').checked||x.top)&&(!word||clean(x.name+x.cond).includes(word)));
   const days=new Set(hits.map(x=>x.day)).size;
   q('numbers').innerHTML=`<b>${demoMode?'架空の例':'更新した日'}<strong>${days} 日</strong></b><b>更新した項目<strong>${hits.length} 件</strong></b>`;
   q('sample').textContent=demoMode?'自分の記録に戻る':'例で試す';
   q('rows').innerHTML=hits.slice(0,limit).map(x=>{
    const i=idOf.get(x),p=picks.indexOf(x);
    return `<button type="button" data-pb57="${i}" aria-pressed="${p>=0}">
     <span><small>${date(x.day)}　${sports[x.sport]}　${x.count}回目の更新</small><b>${esc(x.name)}</b><small>${esc(x.cond)}</small></span>
     <i>${p<0?'+':p+1}</i><strong>${value(x,x.prior)} → ${value(x)}</strong><em>${gain(x)}</em>
     <small>${x.span}日ぶり ・ 同条件の記録 ${x.visits}日目</small></button>`;
   }).join('')||'<p>'+(source.length?'この条件での更新はありません。絞り込みを変えてください。':'比較できる更新がまだありません。別の日に同じ条件で記録を伸ばすとここに残ります。')+'</p>';
   q('more').hidden=hits.length<=limit;
   q('next').disabled=q('clear').disabled=!picks.length;
   q('next').textContent='記録証へ　'+picks.length+' / 3';
  }
  function drop(){
   if(src){q('player').pause();q('player').removeAttribute('src');q('player').load();q('download').removeAttribute('href');URL.revokeObjectURL(src);src=''}
   q('ready').hidden=true;
  }
  function fresh(){
   const next=read();
   if(picks.every(x=>next.some(y=>y.day===x.day&&y.key===x.key&&JSON.stringify(x)===JSON.stringify(y))))return true;
   drop();source=next;picks=[];q('entry').hidden=false;q('art').hidden=true;list();up();
   msg('元の記録が変わりました。選び直してください。');return false;
  }
  function show(){
   drop();msg('');
   q('order').innerHTML=picks.map((x,i)=>`<div><button type="button" data-view57="${i}" aria-pressed="${index===i}">${i+1}　${esc(q('names').checked?x.name:sports[x.sport])}　${value(x)}</button>${i?'<button type="button" data-up57="'+i+'" aria-label="'+(i+1)+'件目を前へ">↑</button>':''}</div>`).join('');
   paint(canvas,picks[index],options(),index,picks.length);
   q('caption').textContent=(demoMode?'架空の例 ／ ':'')+'選択中の1枚をPNGで保存。動画は全'+picks.length+'件を順に表示します。';
   q('make').textContent='動画を作る '+picks.length*4+'秒';
  }
  function cancel(){if(busy)busy.stop=true}
  function visibility(){if(document.hidden){cancel();q('player').pause()}}
  async function make(){
   if(busy||!picks.length||!fresh())return;
   drop();
   const {FPS,avc,recorder}=movie32.codec53,opts=options(),job=busy={stop:false},unit=4*FPS,frames=unit*picks.length;
   const check=()=>{if(dead||!root.isConnected||job.stop||document.hidden)throw Error('stop')};
   q('job').hidden=false;q('lock').disabled=true;if(parentBack)q('back').disabled=true;
   q('progress').value=0;msg('端末内で作成中です。画面を開いたままにしてください。');
   const pause=ms=>new Promise(r=>setTimeout(r,ms));
   try{
    let blob;
    for(let pass=0;pass<2;pass++){
     let enc;
     try{
      paint(canvas,picks[0],opts,0,picks.length,0);
      if(!pass)try{enc=await avc(canvas)}catch{}
      check();if(!enc)enc=recorder(canvas);
      if(!enc)throw Error('unsupported');
      const start=performance.now();
      for(let i=0;i<frames;i++){
       if(enc.real){
        const delay=start+i*1000/FPS-performance.now();
        if(delay>0)await pause(delay);
        i=Math.max(i,Math.min(frames-1,Math.floor((performance.now()-start)*FPS/1000)));
       }else if(i%4===0)await pause(0);
       check();
       const j=Math.floor(i/unit);
       paint(canvas,picks[j],opts,j,picks.length,(i%unit)/(unit-1));
       q('progress').value=(i+1)/frames;await enc.add(i);
      }
      check();blob=await enc.finish(frames);check();
      if(!blob||blob.size<800)throw Error('empty');
      break;
     }catch(e){check();if(pass||enc?.real||!enc)throw e}
     finally{try{enc?.close()}catch{}}
    }
    if(!fresh())return;
    src=URL.createObjectURL(blob);const ext=blob.type.startsWith('video/mp4')?'mp4':'webm';
    q('player').src=q('download').href=src;q('download').download='best.'+ext;
    q('download').textContent=ext.toUpperCase()+'で保存';q('ready').hidden=false;msg('再生してから保存できます。');
    q('ready').scrollIntoView({block:'nearest'});
   }catch(e){if(!dead)msg(job.stop?'作成を中止しました。':'この端末で動画にできませんでした。画像の保存をお試しください。')}
   finally{
    busy=null;
    if(!dead){q('job').hidden=true;q('lock').disabled=false;if(parentBack)q('back').disabled=false;
     if(picks[index])paint(canvas,picks[index],options(),index,picks.length)}
   }
  }
  const reset=()=>{limit=8;list()};
  q('sport').onchange=q('span').onchange=q('only').onchange=q('find').oninput=reset;
  q('sample').onclick=()=>{
   demoMode=!demoMode;source=read();picks=[];q('sport').value=q('find').value='';q('span').value='all';q('only').checked=false;q('names').checked=q('dates').checked=false;
   reset();msg('');up();
  };
  q('rows').onclick=e=>{
   const b=e.target.closest('[data-pb57]');if(!b)return;
   const r=source[+b.dataset.pb57],i=picks.indexOf(r);
   if(i>=0)picks.splice(i,1);
   else if(picks.length===3){msg('選べるのは3件までです。一つ外してください。');return}
   else picks.push(r);
   list();msg('');root.querySelector('[data-pb57="'+b.dataset.pb57+'"]')?.focus({preventScroll:true});
  };
  q('more').onclick=()=>{limit+=12;list()};
  q('clear').onclick=()=>{picks=[];list();msg('')};
  q('next').onclick=()=>{
   if(!picks.length||!fresh())return;
   q('entry').hidden=true;q('art').hidden=false;index=0;show();up();
  };
  q('return').onclick=()=>{drop();q('entry').hidden=false;q('art').hidden=true;list();msg('');up()};
  q('order').onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.up57){const i=+b.dataset.up57;[picks[i-1],picks[i]]=[picks[i],picks[i-1]];index=i-1}
   else index=+b.dataset.view57;
   show();
  };
  q('names').onchange=q('dates').onchange=q('theme').onchange=show;
  q('zoom').onclick=()=>canvas.classList.toggle('big57');
  q('png').onclick=()=>{
   if(!picks.length||!fresh()||busy)return;
   const out=document.createElement('canvas'),a=document.createElement('a');out.width=1080;out.height=1920;
   paint(out,picks[index],options(),index,picks.length);
   a.href=out.toDataURL('image/png');a.download='best-'+(index+1)+'.png';a.click();out.width=out.height=1;
   msg('画像の保存を開始しました。');
  };
  q('make').onclick=make;q('stop').onclick=cancel;
  q('download').onclick=e=>{if(!fresh())e.preventDefault()};
  document.addEventListener('visibilitychange',visibility);
  dispose(()=>{dead=true;cancel();drop();document.removeEventListener('visibilitychange',visibility);root.remove();canvas.width=canvas.height=1});
  if(parentBack)q('back').onclick=parentBack;
  source=read();list();
 }
 function mount(body){
  const base=body.querySelector('#s31'),header=base.querySelector('h2'),btn=document.createElement('button');
  btn.id='ssBest57';btn.type='button';btn.textContent='自己ベスト手帳 ›';
  header.append(btn);
  let dispose=()=>{};
  btn.onclick=()=>{
   if(base.querySelector('#mmBusy:not([hidden])')||base.hidden)return;
   const dialog=body.closest('dialog'),scroll=dialog.scrollTop;
   base.querySelector('#mmPlayer')?.pause();base.hidden=true;
   open(body,fn=>{dispose=fn},()=>{dispose();dispose=()=>{};base.hidden=false;dialog.scrollTop=scroll;btn.focus({preventScroll:true})});
   dialog.scrollTop=0;
  };
  return ()=>dispose();
 }
 return {open,mount,events,paint};
})();
