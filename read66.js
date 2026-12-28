// 栄養成分表示の写真。画像はページ内でだけ扱い、実際の保存は既存の食事フォームで行う。
window.read66 = (() => {
  const fields = ['k','p','f','c'];
  const names = {k:'熱量',p:'たんぱく質',f:'脂質',c:'炭水化物'};
  const labels = /エネルギー|熱量|カロリー|たん[ぱばはほ]{1,2}く質|タンパク質|蛋白質|脂質|脂資|炭水化物|糖質|食物繊維|食塩相当量|ナトリウム|飽和脂肪酸|栄養成分表示|カルシウム|ビタミン|コレステロール/g;
  const keyOf = label => /熱量|エネルギー|カロリー/.test(label)?'k':
    /たん|タン|蛋/.test(label)?'p':/脂質|脂資/.test(label)?'f':
    label==='炭水化物'?'c':label==='糖質'?'s':label==='食物繊維'?'b':'';
  function clean(t) {
    return String(t||'').slice(0,12000).normalize('NFKC')
      .replace(/[\t \u3000]+/g,' ').replace(/([ぁ-んァ-ンー一-龥]) +(?=[ぁ-んァ-ンー一-龥])/g,'$1')
      .replace(/(\d) *[.・] *(?=\d)/g,'$1.').replace(/k *c *a *[li1]/gi,'kcal')
      .replace(/([0-9]) *[gｇ](?![a-z])/gi,'$1g').replace(/キロカロリー/g,'kcal').replace(/[│┃｜]/g,'|');
  }
  // 印字ごとに1つだけ値がある場合に限る。別の行の数字を無条件に結び付けない。
  function parse(text) {
    const raw=clean(text), found={}, blocked=new Set();
    const occurrences=[...raw.matchAll(labels)];
    for(let i=0; i<occurrences.length; i++){
      const mark=occurrences[i], key=keyOf(mark[0]);
      if(!key)continue;
      const tail=raw.slice(mark.index+mark[0].length,occurrences[i+1]?.index).replace(/^[ :=|…・]+/,'').trim();
      const row=tail.split(/\r?\n/)[0].trim();
      const m=row.match(/^(?:[(\[](g|mg|kcal)[)\]]\s*)?(\d{1,4}(?:\.\d{1,3})?) *(kcal|mg|g)? *[|)*※。]*$/i);
      const head=m?.[1]?.toLowerCase(),unit=m?.[3]?.toLowerCase(),u=unit||head;
      const v=m?Number(m[2])/(u==='mg'?1000:1):NaN;
      // g が 9 に見える場合があるので、単位の抜けた数字をそのまま転記しない。
      if(!m || !u || (unit && head && head!==unit) || (key==='k' ? u!=='kcal' : !['mg','g'].includes(u))
          || !Number.isFinite(v) || v>=10000 || /^0\d/.test(m[2]) || (u==='mg'&&!Number.isInteger(+m[2]))){
        blocked.add(key);
      }else if(found[key]!==undefined && found[key]!==v)blocked.add(key);
      else found[key]=v;
    }
    if(!occurrences.some(x=>keyOf(x[0])==='k')){
      const cal=raw.split(/\r?\n/).map(t=>t.trim().match(/^(\d{1,4}(?:\.\d{1,2})?) *kcal$/i)).filter(Boolean);
      if(cal.length===1)found.k=+cal[0][1];
      else if(cal.length>1)blocked.add('k');
    }
    const refs=raw.match(/(?:あ|当)た?り/g)||[];
    const basis=refs.length===1 ? parseLabel(raw) : null;
    const many=refs.length>1 || /(?:\d+(?:\.\d+)? *(?:kcal|g|mg)) *(?:[~〜～～\-−|/ ]+ *)?\d+(?:\.\d+)? *(?:kcal|g|mg)/i.test(raw);
    const values={};
    for(const k of fields)if(!many&&!blocked.has(k)&&found[k]!==undefined)values[k]=found[k];
    const total=Object.keys(values).length;
    const ok=basis && !many && basis.u && (!basis.g || basis.g>0&&basis.g<=100000);
    const amount=ok ? basis.u+(basis.g&&basis.u!==basis.g+basis.unit?'（'+basis.g+basis.unit+'）':'') : '';
    return {raw:String(text||'').slice(0,12000),values,total,amount,many,
      gap:total===4&&!labelOk(values), issue:blocked.size>0 };
  }
  function combine(a,b) {
    // 同じ写真の別処理結果で桁・小数点が違ったら推測しない。複数列は範囲選択を優先。
    if(a.many || b.many || (a.amount&&b.amount&&a.amount!==b.amount))
      return {...(a.many?a:b),many:true,amount:'',values:{},total:0};
    const best=b.total>a.total || b.total===a.total&&a.gap&&!b.gap ? b:a;
    const values={...best.values},conflicts=[];
    for(const k of fields)if(a.values[k]!=null&&b.values[k]!=null&&a.values[k]!==b.values[k]){
      delete values[k];conflicts.push(names[k]);
    }
    return {...best, values, conflicts, total:Object.keys(values).length};
  }
  const prepared = (v) => [v.amount?v.amount+'当たり':'',...fields.map(k=>v.values[k]==null?'':
    names[k]+' '+v.values[k]+(k==='k'?'kcal':'g'))].join('\n');
  function canvas(w,h) {
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function render(img,turn,box,limit) {
    const w=turn%2?img.naturalHeight:img.naturalWidth,h=turn%2?img.naturalWidth:img.naturalHeight;
    const k=Math.min(3,limit/Math.max(w*box.w,h*box.h));
    const c=canvas(Math.max(1,Math.round(w*box.w*k)),Math.max(1,Math.round(h*box.h*k)));
    const g=c.getContext('2d',{willReadFrequently:true});
    g.fillStyle='white';g.fillRect(0,0,c.width,c.height);
    g.scale(k,k); g.translate((.5-box.x)*w,(.5-box.y)*h);g.rotate(turn*Math.PI/2);
    g.drawImage(img,-img.naturalWidth/2,-img.naturalHeight/2);
    return c;
  }
  // 枠と文字が接触するラベルでもまず線を消さずに認識。黒地に白字には反転を試す。
  function contrast(c) {
    const g=c.getContext('2d',{willReadFrequently:true});
    const img=g.getImageData(0,0,c.width,c.height),p=img.data;
    let sum=0;
    for(let i=0;i<p.length;i+=4){p[i]=.3*p[i]+.59*p[i+1]+.11*p[i+2];sum+=p[i]}
    const dark=sum < 110 * c.width * c.height;
    for(let i=0;i<p.length;i+=4)p[i+2]=p[i+1]=p[i]=((dark?255-p[i]:p[i])-128)*1.35+128;
    g.putImageData(img,0,0);
  }
  async function recognize(im,turn,box,report,current){
    return ocrTask33(async w=>{
      const c=render(im,turn,box,1540);
      const read=async (source,mode)=>parse((await w.recognize(source,{tessedit_pageseg_mode:mode},{text:true})).data.text);
      try {
        contrast(c);
        const a=await read(c,'6');
        if(!current() || a.many || (a.total===4&&!a.gap&&!a.issue))return a;
        report('細い文字や表の線を補正して再確認中…');
        const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
        if(!blob||!current())return a;
        const alt=await ocrShot(blob);
        try{
          if(!current())return a;
          return combine(a,await read(alt,'4'));
        } finally {alt.width=alt.height=1}
      }finally{c.width=c.height=1}
    },report,current);
  }

  let previous;
  function mount() {
    previous?.();
    const host=$('labPic')?.closest('.play'),form=$('labForm');
    if (!host || !form || !mpUnlocked())return;
    host.id='photo66';
    host.innerHTML=`
      <h2>栄養成分表示を撮る</h2>
      <p>袋や箱の裏の表を、基準量から炭水化物まで大きく写します。料理の見た目や商品名だけからは計算できません。</p>
      <div class="r66actions"><label class="btn main filebtn">撮影・写真を選択<input type="file" id="labPic" accept="image/*"></label>
        <button type="button" class="btn" id="r66manual">手で入力</button></div>
      <small>写真は端末内で処理し、送信・保存しません。初回は文字を読むためのファイルを取得します。</small>
      <div id="r66view" hidden>
        <div id="r66photo"><canvas id="r66img" aria-label="成分表示のプレビュー"></canvas><i id="r66bounds" hidden></i></div>
        <div id="r66tools" class="r66actions">
          <button type="button" class="chip" id="r66crop">範囲を絞る</button>
          <button type="button" class="chip" id="r66turn">右に90°回転</button>
          <button type="button" class="chip" id="r66all" hidden>全体に戻す</button>
          <button type="button" class="chip" id="r66retry">もう一度読む</button>
          <button type="button" class="link" id="r66clear">写真を消す</button>
        </div>
        <div id="r66select" hidden><p>表の左上から右下までなぞります。数字が2列なら、項目名と使う1列だけに絞ります。</p>
          <div class="r66actions"><button type="button" class="btn main" id="r66use" disabled>この範囲を読む</button>
          <button type="button" class="btn" id="r66back">戻る</button></div>
        </div>
      </div>
      <p id="labMsg" role="status"></p>
      <button id="r66stop" type="button" class="btn" hidden>読み取りを中止</button>
      <div id="r66result" hidden>
        <div id="r66review"></div>
        <button type="button" class="btn main" id="r66apply">確認して入力欄へ</button>
        <details id="r66show"><summary>認識した文字を確認・修正</summary>
          <textarea id="r66text" rows="6" maxlength="12000" autocomplete="off" aria-label="認識した文字"></textarea>
          <button type="button" id="r66fix" class="btn">文字から候補を作り直す</button>
        </details>
      </div>
      <details id="r66paste"><summary>手元の文字を貼り付けて入力</summary>
        <label for="labText">1つの基準量にそろえた表示を貼ると、下の数字欄に入ります。保存前に単位と小数点を確認してください。</label>
        <textarea id="labText" rows="4" maxlength="12000" placeholder="1袋（80g）当たり 熱量312kcal たんぱく質5.2g 脂質…" autocomplete="off"></textarea>
      </details>`;
    const ref=document.createElement('details');
    ref.id='r66ref';ref.hidden=true;
    ref.innerHTML='<summary>選んだ写真を見ながら転記</summary><canvas aria-label="転記用の成分表示"></canvas>';
    form.prepend(ref);
    const q=k=>host.querySelector('#r66'+k),msg=$('labMsg'),file=$('labPic');
    const full=()=>({x:0,y:0,w:1,h:1});
    let image=null,turn=0,box=full(),selection=null,offer=null,seq=0,drag=null,alive=true;
    const ready=()=>alive&&host.isConnected&&form===$('labForm')&&mpUnlocked();
    const message=t=>{msg.textContent=t};
    const busy=v=>{
      q('stop').hidden=!v;
      q('retry').hidden=v;
    };
    function empty(){
      offer=null;q('result').hidden=true;q('text').value='';q('review').replaceChildren();
      q('show').open=false;
    }
    function preview(){
      const c=render(image,turn,box,960),p=q('img');
      for(const dest of [p,ref.querySelector('canvas')]){
        dest.width=c.width;dest.height=c.height;
        dest.getContext('2d').drawImage(c,0,0);
      }
      c.width=c.height=1;
      q('view').hidden=false;ref.hidden=false;ref.open=false;q('all').hidden=box.w===1&&box.h===1;
    }
    function select(on){
      drag=null;selection=null;q('bounds').hidden=true;q('use').disabled=true;
      q('select').hidden=!on;q('tools').hidden=on;q('photo').classList.toggle('r66drag',on);
    }
    function clear(){
      seq++;image=null;turn=0;box=full();select(false);busy(false);empty();
      q('view').hidden=ref.hidden=true;file.value='';
      for(const c of [q('img'),ref.querySelector('canvas')])c.width=c.height=1;
      message('');
    }
    function leave(){
      if(!alive)return;
      clear();alive=false;
      window.removeEventListener('hashchange',route);
      window.removeEventListener('pagehide',clear);
      if(previous===leave)previous=null;
    }
    function route(){if(location.hash!=='#label'||!host.isConnected)leave()}
    previous=leave;
    window.addEventListener('hashchange',route);
    window.addEventListener('pagehide',clear);
    function show(v){
      offer=v;
      q('text').value=v.raw;
      q('result').hidden=false;q('apply').hidden=!v.total;q('apply').disabled=false;
      const review=q('review');review.replaceChildren();
      const line=(t,name='')=>{
        const x=document.createElement('p');x.className=name;x.textContent=t;review.append(x);
      };
      if(v.total){
        line('基準量　'+(v.amount||'手入力してください'),'r66basis');
        const grid=document.createElement('div');grid.className='r66grid';
        for(const k of fields){
          const part=document.createElement('div'),strong=document.createElement('strong');
          strong.textContent=v.values[k]==null?'要入力':v.values[k]+(k==='k'?' kcal':' g');
          part.append(names[k],strong);grid.append(part);
        }
        review.append(grid);
        if(v.conflicts?.length)line('読み取りごとに違う値です。'+v.conflicts.join('・')+'は手入力してください。','r66warn');
        if(v.gap)line('熱量とPFCからの計算に差があります。小数点・単位・基準量を確認してください。','r66warn');
        if(v.issue&&v.total<4)line('数値や単位を判別できない項目があります。写真を見て手入力するか、認識文字を修正してください。','r66warn');
        message(v.total+' / 4 項目の候補です。写真と見比べ、数字と単位を確認してください。');
      }else message(v.many?'複数の量や数値が見えます。1列に絞るか、手で入力してください。':
        '表示を読み取れませんでした。表だけに絞るか、反射や曲がりを避けて撮り直せます。');
    }
    async function scan(){
      if(!image||!ready())return;
      const ticket=++seq,ok=()=>ticket===seq&&ready();
      empty();select(false);preview();busy(true);message('写真を準備しています…');
      try{
        const result=await recognize(image,turn,box,t=>{if(ok())message(t)},ok);
        if(ok()&&result)show(result);
      }catch(e){
        if(ok())message(e?.message==='timeout'?'時間がかかったため停止しました。表だけに絞るか、手で入力してください。':
          '文字を読む準備または処理に失敗しました。初回は通信が必要です。再試行、文字の貼り付け、手入力ができます。');
      }finally{if(ticket===seq)busy(false)}
    }
    function manual(){
      if(!ready())return;
      seq++;busy(false);select(false);ref.open=!!image;
      message('手入力に切り替えました。商品名と表示の基準量を確認してください。');
      form.scrollIntoView({block:'start'});
    }
    file.addEventListener('change',async()=>{
      const f=file.files?.[0];file.value='';
      if(!f||!ready())return;
      clear();
      if(!f.size || f.size>25*1024*1024 || (f.type&&!/^image\/(?:png|jpe?g|heic|heif|webp|avif|bmp|gif)$/i.test(f.type))){
        message('25MB以下の画像を選択してください。開けない場合は表示部分のスクリーンショットでも試せます。');return;
      }
      const ticket=seq,img=new Image(),url=URL.createObjectURL(f);
      busy(true);message('写真を開いています…');
      try{
        img.src=url;await img.decode();
        if(ticket!==seq||!ready())return;
        if(!img.naturalWidth||!img.naturalHeight)throw Error();
        image=img;
        await scan();
      }catch{
        if(ticket===seq){busy(false);message('写真を開けません。表示部分をスクリーンショットにして選ぶか、手で入力してください。')}
      }finally{URL.revokeObjectURL(url)}
    });
    q('manual').onclick=manual;
    q('clear').onclick=clear;
    q('stop').onclick=()=>{seq++;busy(false);message('中止しました。数字欄は変更していません。')};
    q('retry').onclick=scan;
    q('turn').onclick=()=>{turn=(turn+1)%4;box=full();scan()};
    q('all').onclick=()=>{box=full();scan()};
    q('crop').onclick=()=>{seq++;busy(false);select(true);q('result').hidden=true;message('')};
    q('back').onclick=()=>{select(false);q('result').hidden=!offer};
    const cursor=e=>{
      const rect=q('img').getBoundingClientRect(),clamp=x=>Math.max(0,Math.min(1,x));
      return {x:clamp((e.clientX-rect.left)/rect.width),y:clamp((e.clientY-rect.top)/rect.height)};
    };
    const img=q('img');
    img.onpointerdown=e=>{
      if(q('select').hidden||!e.isPrimary)return;
      e.preventDefault();img.setPointerCapture(e.pointerId);drag=cursor(e);
      q('bounds').hidden=true;q('use').disabled=true;selection=null;
    };
    const move=e=>{
      if(!drag||!e.isPrimary)return;
      const p=cursor(e);
      const x=Math.min(drag.x,p.x),y=Math.min(drag.y,p.y),w=Math.abs(drag.x-p.x),h=Math.abs(drag.y-p.y);
      const frame=q('bounds');frame.hidden=false;
      Object.assign(frame.style,{left:x*100+'%',top:y*100+'%',width:w*100+'%',height:h*100+'%'});
      q('use').disabled=w<.05||h<.05||w*img.width<25||h*img.height<25;
      selection={x:box.x+box.w*x,y:box.y+box.h*y,w:box.w*w,h:box.h*h};
    };
    img.onpointermove=move;
    img.onpointerup=e=>{move(e);drag=null};
    img.onpointercancel=()=>{drag=null;selection=null;q('use').disabled=true;q('bounds').hidden=true};
    q('use').onclick=()=>{if(selection&&!q('use').disabled){box=selection;scan()}};
    q('text').oninput=()=>{offer=null;q('apply').disabled=true;message('文字を変更しました。候補を作り直してください。')};
    q('fix').onclick=()=>{if(ready()){show(parse(q('text').value));q('show').open=false}};
    q('apply').onclick=()=>{
      if(!ready()||!offer?.total)return;
      const qty=$('la').value.trim(),base=$('lau').value==='g'?$('lg').value.trim():'1';
      if(qty&&qty!==base&&!window.confirm('入力済みの「食べた量」は、新しい表示の1単位に戻ります。続けますか？'))return;
      const n=fillLabel(prepared(offer));
      if(!n){message('この候補は反映できません。手入力で内容を確認してください。');return}
      q('apply').disabled=true;
      const confirm=$('m46Replace');
      message(confirm?'既存の入力があります。下の照合欄で確認してください。':'数字欄へ反映しました。未保存です。名前と食べた量を確認してください。');
      (confirm?$('labRead46'):form).scrollIntoView({block:'start'});
    };
  }
  return {mount};
})();
