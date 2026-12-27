// イベント名、メモ、写真を取り込まず、実施した日ごとに手元の記録を選ぶ。
const daycard50=(()=>{
 const sport={gym:'筋トレ',swim:'水泳',hyrox:'HYROX'};
 const tags={gym:'LIFT',swim:'SWIM',hyrox:'HYROX'};
 const colors={
  ink:['#0b1d24','#f8fcf6','#bddbcb','#d9fb68','#62e2ed','#ff9875'],
  day:['#faf8ee','#112828','#3a625c','#006b58','#16598a','#b5390b'],
  track:['#27213a','#fef8f4','#d4cde0','#ffad83','#bcd8ff','#f1df64']
 };
 const index=i=>String(i+1).padStart(2,'0');
 const represent=list=>{
  const picked=[],seen=new Set();
  // Start with one highlight per sport. Fill the remaining rows with distinct movements.
  const ranks={gym:[],swim:[],hyrox:[]};
  for(const x of [...list].sort((a,b)=>Number(a.kind==='セット数')-Number(b.kind==='セット数'))){
   const key=JSON.stringify([x.k,x.label,x.kind]);
   if(!seen.has(key)){seen.add(key);ranks[x.k].push(x)}
  }
  for(let n=0;n<5;n++)for(const k of Object.keys(sport)){
   if(picked.length<5&&ranks[k][n])picked.push(ranks[k][n])
  }
  return picked;
 };
 function paint(canvas,items,date,theme,ratio,names,title){
  const W=1080,H=ratio==='feed'?1350:1920;
  canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d'),p=colors[theme],[bg,fg,muted,accent]=p;
  const tone=k=>p[3+Object.keys(sport).indexOf(k)];
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  function write(t,x,y,size,w,c=fg,weight=800,align='left',slant=false){
   t=String(t).replace(/[\r\n\t]/g,' ');
   const font=n=>(slant?'italic ':'')+weight+' '+n+'px Arial,"Yu Gothic",sans-serif';
   ctx.font=font(size);
   let len=ctx.measureText(t).width;
   if(len>w){size=Math.max(25,Math.floor(size*w/len));ctx.font=font(size)}
   if(ctx.measureText(t).width>w){
    const a=Array.from(t);
    while(a.length&&ctx.measureText(a.join('')+'…').width>w)a.pop();
    t=a.join('')+'…';
   }
   ctx.fillStyle=c;ctx.textAlign=align;ctx.fillText(t,x,y,w);
  }
  box(0,0,W,H,bg);
  ctx.save();ctx.translate(939,150);ctx.rotate(-.54);
  for(let i=0;i<8;i++){
   ctx.beginPath();ctx.ellipse(0,0,166+24*i,94+23*i,0,0,Math.PI*2);
   ctx.strokeStyle=p[4];ctx.globalAlpha=.21;ctx.lineWidth=4;ctx.stroke();
  }
  ctx.restore();
  const top=ratio==='feed'?79:188,foot=H-(ratio==='feed'?93:240);
  box(68,top-24,47,22,accent);write('MUSCLE PAPER     /     TRAINING',137,top,27,570,fg);
  if(date)write(date,1010,top,31,270,fg,700,'right');
  write(title||'DAY LOG',55,top+155,142,952,fg,950,'left',!title);
  const counts=Object.keys(sport).filter(k=>items.some(x=>x.k===k));
  let left=68;
  for(const k of counts){
   const n=items.filter(x=>x.k===k).length;
   write(tags[k]+'   /   '+String(n).padStart(2,'0'),left,top+218,33,263,tone(k));
   left+=301;
  }
  const start=top+272,step=(foot-start-69)/items.length;
  items.forEach((r,i)=>{
   const y=start+i*step,mid=y+step/2,ac=tone(r.k);
   box(68,y,942,2,muted);box(68,y,75,7,ac);
   write(index(i),68,mid+17,47,79,ac,800,'left',true);
   const cond=[r.kind,r.sub].filter(Boolean).join('  ·  ');
   if(items.length<=2){
    write(names?r.label:sport[r.k],184,mid-50,53,816,fg,800);
    write(r.value,178,mid+50,94,822,ac,900,'left',true);
    write(tags[r.k]+'   /   '+cond,184,mid+108,33,816,muted,700);
   }else{
    write(names?r.label:sport[r.k],175,mid-1,48,479,fg,800);
    write(tags[r.k]+'   /   '+cond,175,mid+47,28,503,muted,700);
    write(r.value,1010,mid+22,64,329,ac,900,'right',true);
   }
  });
  box(68,foot-69,942,2,muted);
  write('MY PICKS',68,foot,32,250,fg,900);
  for(let i=0;i<items.length;i++)box(294+i*101,foot-24,91,18,tone(items[i].k));
  write(String(items.length).padStart(2,'0')+(items.length===1?' PICK':' PICKS'),1010,foot,31,200,fg,800,'right');
 }
 function mount(body){
  const base=body.querySelector('#s31'),dialog=body.closest('dialog');
  const entry=document.createElement('button'),wrap=document.createElement('div');
  entry.id='ssOne50';entry.type='button';entry.setAttribute('aria-controls','card50');
  entry.innerHTML='1日カード<span>選んで1枚</span>';
  wrap.className='modes50';
  const reel=body.querySelector('#ssReel46'),digest=body.querySelector('#ssDigest43');
  reel.before(wrap);wrap.append(entry,reel,digest);
  const root=document.createElement('section');root.hidden=true;root.id='card50';
  root.innerHTML=`<div class="c50head"><h2>1日カード</h2><button type="button" data-c50="back">編集に戻る</button></div>
   <p class="c50ex">筋トレ・水泳・HYROXから、同じ日の記録を最大5行。元の履歴は変わりません。</p>
   <div data-id50="empty" hidden><h3>カードにできる記録がありません</h3><p>トレーニングを記録した後に開くと、ここから選べます。自由入力や写真の編集は元の画面で使えます。</p><button type="button" data-c50="back">ストーリーに戻る</button></div>
   <div data-id50="main">
   <div class="c50date"><button type="button" data-c50="prev" aria-label="前の記録日">‹</button><select data-id50="dates" aria-label="記録がある日"></select><button type="button" data-c50="next" aria-label="次の記録日">›</button></div>
   <p data-id50="notice" role="status"></p>
   <div class="c50main"><button type="button" data-c50="big" aria-label="画像を拡大"><canvas data-id50="canvas"></canvas><span>タップで拡大</span></button>
    <div class="c50side">
     <button type="button" class="strong50" data-c50="edit">記録を選ぶ</button>
     <select data-id50="ratio" aria-label="画像の比率"><option value="story">9:16 縦長</option><option value="feed">4:5 短め</option></select>
     <select data-id50="theme" aria-label="カードの配色"><option value="ink">深緑</option><option value="day">アイボリー</option><option value="track">夕暮れ</option></select>
     <label><input type="checkbox" data-id50="date">日付</label>
     <label><input type="checkbox" data-id50="names" checked>種目名</label>
    </div>
   </div>
   <div data-id50="editor" hidden>
    <div class="c50head"><b data-id50="count"></b><button type="button" data-c50="done">画像に戻る</button></div>
    <div data-id50="order"></div>
    <div class="c50tools"><button type="button" data-c50="undo">1つ戻す</button><button type="button" data-c50="auto">おすすめ</button><button type="button" data-c50="clear">全て外す</button></div>
    <div class="c50filters" data-id50="filters"></div>
    <div data-id50="pool"></div>
   </div>
   <div data-id50="finish">

    <p data-id50="proof"></p>
    <button type="button" data-c50="save" class="strong50">画像を保存</button>
    <label class="c50title">見出し（任意）<input maxlength="24" data-id50="title" autocomplete="off" placeholder="DAY LOG"></label>
    <small>この端末でPNGを作成します。自動投稿はしません。選択と入力はストーリーを閉じるまでです。</small>
   </div></div>
   <div data-id50="large" hidden><div class="c50head"><b>画像の確認</b><button type="button" data-c50="shrink">戻る</button></div><img alt="長押し保存用のカード"><p>保存できないときは画像を長押ししてください。</p></div>`;
  body.append(root);
  const q=k=>root.querySelector('[data-id50="'+k+'"]'),b=k=>root.querySelector('[data-c50="'+k+'"]');
  const msg=s=>q('notice').textContent=s;
  const top=()=>{if(dialog)dialog.scrollTop=0;root.scrollIntoView({block:'start'})};
  let day,days=[],source=[],picks=[],drafts=new Map(),changes=[],sportKey='',initialScroll=0;
  const signature=a=>JSON.stringify(a.map(r=>[r.key,r.k,r.d,r.label,r.value,r.kind,r.sub]));
  const read=()=>movie32.records46().map(x=>x.k==='swim'&&x.kind.endsWith('プール')&&/^\d+(\.\d+)?$/.test(x.value)?{...x,value:x.value+'秒'}:x);
  function valid(){
   const rows=read().filter(r=>r.d===day);
   if(signature(rows)===signature(source))return true;
   drafts.delete(day);source=[];day=undefined;
   enter('記録が変わったため作り直しました。選んだ内容を確認してください。');return false;
  }
  function setDay(d){
   day=d;source=all.filter(r=>r.d===d);sportKey='';
   const state=drafts.get(day);
   const ok=state?.sig===signature(source);
   picks=ok?state.picks:represent(source);changes=ok?state.changes:[];
   q('title').value=ok?state.title:'';
   q('date').checked=!!(ok&&state.show);q('names').checked=ok?state.names:true;
   q('dates').value=String(d);
   b('prev').disabled=d===days.at(-1);b('next').disabled=d===days[0];
   const note=state&&!ok?'元の記録が変わったため選び直しました。':ok?'この画面で選んだ内容に戻りました。':'記録から選んだ例です。載せる行を確認してください。';
   msg(note);display(!picks.length);
  }
  function remember(){
   if(!source.length||day==null)return;
   drafts.set(day,{sig:signature(source),picks,changes,title:q('title').value,show:q('date').checked,names:q('names').checked});
  }
  function display(edit){
   q('editor').hidden=!edit;q('finish').hidden=edit;
   b('big').parentElement.hidden=edit;
   if(edit)selectRows();else draw();
  }
  const button=(text,action,holder,disabled=false)=>{
   const node=document.createElement('button');
   node.type='button';node.dataset.c50=action;node.textContent=text;node.disabled=disabled;holder.append(node);return node;
  };
  function selectRows(){
   q('count').textContent='並び順　'+picks.length+' / 5';
   b('done').disabled=!picks.length;b('undo').disabled=!changes.length;b('clear').disabled=!picks.length;
   const order=q('order'),pool=q('pool'),filters=q('filters');order.replaceChildren();pool.replaceChildren();filters.replaceChildren();
   picks.forEach((r,i)=>{
    const l=document.createElement('div');
    const caption=document.createElement('div'),name=document.createElement('b'),detail=document.createElement('span');
    name.textContent=index(i)+'　'+r.label;detail.textContent=r.value+' ・ '+r.kind+(r.sub?' ・ '+r.sub:'');
    caption.append(name,detail);l.append(caption);order.append(l);
    for(const [s,a,n,off] of [['↑','up','上へ',!i],['↓','down','下へ',i===picks.length-1],['×','del','外す',false]]){
     button(s,a+i,l,off).setAttribute('aria-label',(i+1)+'行目を'+n)
    }
   });
   const chosen=new Set(picks.map(r=>r.key));
   for(const [k,v] of Object.entries({'':'全部',...sport})){
    if(!source.some(r=>!k||r.k===k))continue;
    button(v,'show'+k,filters).setAttribute('aria-pressed',sportKey===k);
   }
   source.forEach((r,i)=>{
    if(sportKey&&r.k!==sportKey)return;
    const inCard=chosen.has(r.key),row=button('','add'+i,pool,inCard);
    const n=document.createElement('b'),detail=document.createElement('span');
    n.textContent=(inCard?'✓ ':'＋ ')+r.label+'　'+r.value;
    detail.textContent=[sport[r.k],r.kind,r.sub].filter(Boolean).join(' ・ ');
    row.append(n,detail);
   });
  }
  function draw(){
   if(!picks.length)return;
   const date=q('date').checked?isoOf(day).replaceAll('-','.'):'';
   const names=q('names').checked,head=q('title').value.trim();
   paint(q('canvas'),picks,date,q('theme').value,q('ratio').value,names,head);
   q('proof').textContent=picks.length+'行 ・ '+(names?'種目名あり':'種目名なし')+' ・ '+(date?'日付あり':'日付なし')+(head?' ・ 入力した見出しあり':'')+'。画像の文字と数値を確認してください。';
   b('save').textContent='PNGを保存　1080 × '+q('canvas').height;
  }
  let all=[],previousEditorDay=null;
  function enter(text=''){
   const old=day;
   base.querySelector('#mmPlayer')?.pause();
   base.hidden=true;root.hidden=false;q('large').hidden=true;q('large').querySelector('img').removeAttribute('src');
   all=read();days=Array.from(new Set(all.map(r=>r.d))).sort((a,b)=>b-a);
   q('empty').hidden=!!days.length;q('main').hidden=!days.length;
   if(days.length){
    q('dates').replaceChildren(...days.map(d=>new Option((d===today()?'今日　':'')+isoOf(d),String(d))));
    const want=Date.parse(base.querySelector('#ssDate').value+'T00:00:00Z')/86400000;
    const resumed=days.includes(old)&&previousEditorDay===want;
    const d=resumed?old:days.includes(want)?want:days[0];
    previousEditorDay=want;
    setDay(d);
    if(text)msg(text);
    else if(!resumed&&d!==want)msg('指定日に記録がないため、直近の記録日を表示しています。');
   }else{day=undefined;source=[];picks=[];changes=[];drafts.clear()}
   top();
  }
  function change(next){
   changes=[...changes.slice(-19),picks];picks=next;selectRows();msg(picks.length?'':'下から記録を選んでください。');
  }
  entry.onclick=()=>{initialScroll=dialog?.scrollTop||0;enter()};
  q('dates').onchange=()=>{remember();setDay(Number(q('dates').value))};
  q('title').oninput=draw;
  for(const k of ['theme','ratio','date','names'])q(k).onchange=draw;
  root.onclick=e=>{
   const btn=e.target.closest('[data-c50]');if(!btn||btn.disabled)return;
   const a=btn.dataset.c50;
   if(a==='back'){
    remember();root.hidden=true;base.hidden=false;q('large').querySelector('img').removeAttribute('src');
    if(dialog)dialog.scrollTop=initialScroll;
    entry.focus({preventScroll:true});return;
   }
   if(a==='prev'||a==='next'){
    const d=days[days.indexOf(day)+(a==='prev'?1:-1)];if(d!=null){remember();setDay(d)}return;
   }
   if(a==='edit'){display(true);msg('カードに載せる順番です。×で外すと下の候補から追加できます。');top();return}
   if(a==='done'){display(false);msg('選んだ内容を画像に反映しました。');top();return}
   if(a==='undo'){if(changes.length){picks=changes.pop();selectRows();msg('1つ戻しました。')}return}
   if(a==='auto')return change(represent(source));
   if(a==='clear')return change([]);
   if(a.startsWith('show')){sportKey=a.slice(4);selectRows();return}
   const op=/^(del|up|down|add)(\d+)$/.exec(a);
   if(op){
    const i=Number(op[2]),next=picks.slice();
    if(op[1]==='add'){
     if(picks.length>=5){msg('上限は5行です。載せない行を×で外してください。');q('notice').scrollIntoView({block:'center'});return}
     if(!source[i]||next.some(x=>x.key===source[i].key))return;
     next.push(source[i]);
    }else if(op[1]==='del')next.splice(i,1);
    else{
     const j=i+(op[1]==='up'?-1:1);
     if(!next[j])return;
     [next[i],next[j]]=[next[j],next[i]];
    }
    change(next);
    if(op[1]==='add')q('count').scrollIntoView({block:'center'});
    return;
   }
   if(a==='shrink'){q('large').hidden=true;q('large').querySelector('img').removeAttribute('src');q('main').hidden=false;top();return}
   if(!picks.length||!valid())return;
   draw();
   if(a==='big'){
    q('large').hidden=false;q('main').hidden=true;
    const pic=q('large').querySelector('img');pic.src=q('canvas').toDataURL('image/png');top();
   }else if(a==='save'){
    const link=document.createElement('a');link.download='muscle-paper-card.png';link.href=q('canvas').toDataURL('image/png');link.click();
    msg('保存が始まらないときは画像を拡大して長押しできます。');
   }
  };
  return ()=>{q('canvas').width=1;q('canvas').height=1;drafts.clear();root.remove()};
 }
 return {mount};
})();
