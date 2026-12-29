// 栄養成分表示の写真。画像はページ内でだけ扱い、実際の保存は既存の食事フォームで行う。
window.read66 = (() => {
  const fields = ['k','p','f','c'];
  const names = {k:'熱量',p:'たんぱく質',f:'脂質',c:'炭水化物'};
  const labels = /エネルギ[ー一―]|熱量|カロリー|たん[ぱばはほ]{1,3}く質|タン[パバハ]ク質|蛋白質|たん白質|脂質|脂資|旨質|[炭灰]水化物|糖質|食物繊維|食塩相当量|ナトリウム|飽和脂肪酸|栄養成分表示|カルシウム|ビタミン|コレステロール/g;
  const keyOf = label => /熱量|エネルギ|カロリー/.test(label)?'k':
    /たん|タン|蛋/.test(label)?'p':/脂質|脂資|旨質/.test(label)?'f':
    /[炭灰]水化物/.test(label)?'c':'';
  function clean(t) {
    return String(t||'').slice(0,12000).normalize('NFKC').replace(/\r\n?/g,'\n')
      .replace(/[ \t\u3000]+/g,' ').replace(/([ぁ-んァ-ンー一-龥]) +(?=[ぁ-んァ-ンー一-龥])/g,'$1')
      .replace(/(\d) *[.・] *(?=\d)/g,'$1.').replace(/k *c *a *[li1]/gi,'kcal')
      .replace(/キロカロリー/g,'kcal').replace(/m *g\b/gi,'mg')
      .replace(/[│┃｜¦]/g,'|').replace(/【/g,'[').replace(/】/g,']')
      .replace(/(?:\.{2,}|・{2,}|…+)/g,' ').replace(/\((?:推定値|目安|概算値)\)/g,' ');
  }
  // 項目から次の項目まで。改行をまたぐのは、値がすぐ次の行にある場合だけ。
  function parse(text) {
    const raw=clean(text), found={}, blocked=new Set(), conflicts=new Set();
    const occurrences=[...raw.matchAll(labels)];
    const refs=raw.match(/(?:あ|当)た?り/g)||[];
    const basis=refs.length===1 ? parseLabel(raw) : null;
    let many=refs.length>1 || /\d+(?:\.\d+)? *(?:kcal|g|mg)[ |/]+[0-9]+(?:\.\d+)? *(?:kcal|g|mg)/i.test(raw);
    for(let i=0;i<occurrences.length;i++){
      const mark=occurrences[i],key=keyOf(mark[0]);
      if(!key)continue;
      const lines=raw.slice(mark.index+mark[0].length,occurrences[i+1]?.index).split('\n',3)
        .map(s=>s.replace(/^[ :=|]+|[ |*※。]+$/g,''));
      let row=lines[0],next=1;
      if(!row||/^[([] *(g|mg|kcal) *[)\]]$/i.test(row))row+=' '+(lines[next++]||'');
      if(/^\d+(?:\.\d+)?$/.test(row.trim())&&/^(?:kcal|g|mg)$/i.test(lines[next]||''))row+=' '+lines[next++];
      // 数値列が複数または範囲表示なら推測しない。単位不明の数字も空欄。
      row=row.trim();
      const second=/^\d+(?:\.\d+)? *(?:kcal|g|mg)?$/i.test(lines[next]||'');
      if(/\d *(?:kcal|mg|g)? *[~〜～\-−–—] *\d/i.test(row)){
        conflicts.add(key);blocked.add(key);continue;
      }
      if((second&&/\d/.test(row))||/\d *(?:kcal|mg|g)? *[|/] *\d/i.test(row)||/\d+ *(?:kcal|mg|g) +\d/i.test(row)||/^[([] *(g|mg|kcal) *[)\]] *\d+(?:\.\d+)? +\d/i.test(row))
        many=true;
      const m=row.match(/^(?:[(\[] *(g|mg|kcal) *[)\]] *[:=|]? *)?(\d{1,4}(?:\.\d{1,3})?) *[|]? *(kcal|mg|g)? *[)]?$/i);
      const head=m?.[1]?.toLowerCase(),unit=m?.[3]?.toLowerCase(),u=unit||head;
      const v=m?Number(m[2])/(u==='mg'?1000:1):NaN;
      if(!m||!u||(unit&&head&&head!==unit)||(key==='k'?u!=='kcal':!['mg','g'].includes(u))
          ||!Number.isFinite(v)||v>=10000||/^0\d/.test(m[2])||(u==='mg'&&!Number.isInteger(+m[2]))){
        blocked.add(key);
      }else if(found[key]!==undefined&&found[key]!==v){
        conflicts.add(key);blocked.add(key);
      }else found[key]=v;
    }
    if(!occurrences.some(x=>keyOf(x[0])==='k')){
      const cal=raw.split('\n').map(t=>t.trim().match(/^(\d{1,4}(?:\.\d{1,2})?) *kcal$/i)).filter(Boolean);
      if(cal.length===1&&!/^0\d/.test(cal[0][1]))found.k=+cal[0][1];
      else if(cal.length>1)blocked.add('k');
    }
    const values={};
    for(const k of fields)if(!many&&!blocked.has(k)&&found[k]!==undefined)values[k]=found[k];
    const total=Object.keys(values).length;
    const ok=basis&&!many&&basis.u&&(!basis.g||basis.g>0&&basis.g<=100000);
    const amount=ok?basis.u+(basis.g&&basis.u!==basis.g+basis.unit?'（'+basis.g+basis.unit+'）':''):'';
    return {raw:String(text||'').slice(0,12000),values,total,amount,many,
      gap:total===4&&!labelOk(values),issue:blocked.size>0,ambiguous:[...conflicts]};
  }
  function combine(a,b) {
    if(a.many||b.many||(a.amount&&b.amount&&a.amount!==b.amount))
      return {...(a.many?a:b),many:true,amount:'',values:{},total:0};
    const best=b.total>a.total||b.total===a.total&&a.gap&&!b.gap?b:a;
    const blocked=new Set([...(a.ambiguous||[]),...(b.ambiguous||[])]);
    const conflicts=new Set([...(a.conflicts||[]),...(b.conflicts||[])]);
    for(const k of fields)if(a.values[k]!=null&&b.values[k]!=null&&a.values[k]!==b.values[k]){
      blocked.add(k);conflicts.add(names[k]);
    }
    // 同一の基準量まで読めた場合だけ、異なる処理で拾えた項目を補う。
    const merge=a.amount&&a.amount===b.amount;
    const values=merge?{...a.values,...b.values}:{...best.values};
    for(const k of blocked)delete values[k];
    const total=Object.keys(values).length;
    return {...best,values,total,merged:best.merged||merge&&total>best.total,conflicts:[...conflicts],ambiguous:[...blocked],
      gap:total===4&&!labelOk(values),issue:total<4&&(a.issue||b.issue||blocked.size>0)};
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
  // 写真全体の明るさだけで白黒を決めない。窓内の照明との差を使い、微小な点を残す。
  function light69(frame,w,h){
    const p=frame.data,n=w*h,hist=new Uint32Array(256);
    for(let i=0;i<p.length;i+=4){
      const v=(p[i]*77+p[i+1]*150+p[i+2]*29)>>8;
      hist[v]++;p[i]=v;
    }
    const quantile=q=>{let s=n*q;for(let i=0;i<256;i++)if((s-=hist[i])<=0)return i;return 255};
    const lo=quantile(.015),mid=quantile(.5),hi=quantile(.985);
    const invert=(hi-mid)>(mid-lo)*1.14+4;
    const gain=Math.min(10,Math.max(3.45,720/Math.max(1,hi-lo)));
    const pitch=w+1,sum=new Uint32Array(pitch*(h+1));
    for(let y=0;y<h;y++){
      let row=0;
      for(let x=0,j=y*pitch,i=4*y*w;x<w;x++,i+=4){
        row+=p[i]=invert?255-p[i]:p[i];
        sum[j+pitch+x+1]=sum[j+x+1]+row;
      }
    }
    const radius=Math.max(12,Math.ceil(Math.max(w,h)/22));
    let count=0;
    for(let y=0;y<h;y++){
      const u=Math.max(0,y-radius),v=Math.min(h,y+radius+1),a=u*pitch,b=v*pitch;
      for(let x=0,i=4*y*w;x<w;x++,i+=4){
        const l=Math.max(0,x-radius),r=Math.min(w,x+radius+1);
        const bg=(sum[b+r]-sum[a+r]-sum[b+l]+sum[a+l])/((v-u)*(r-l));
        const d=bg-p[i];
        p[i]=p[i+1]=p[i+2]=255-Math.max(0,d-2)*gain;
        if(p[i]<140)count++;
      }
    }
    return count;
  }
  // 行ごとの濃さが明瞭に改善する場合のみ水平補正。文字の縦横比は変えない。
  function tilt69(p,w,h,count){
    if(w<200||h<110||count<300||count>w*h*.47)return 0;
    const size=Math.min(28000,count),xs=new Float32Array(size),ys=new Float32Array(size);
    const scale=Math.min(.75,840/w);
    let j=0,t=0;
    for(let i=0;i<p.length;i+=4)if(p[i]<140&&(t+=size)>=count){
      t-=count;
      const x=(i/4)%w;
      xs[j]=(x-w*.5)*scale;ys[j++]=(((i/4)-x)/w+w*.1)*scale+1;
    }
    const slots=new Float32Array(Math.ceil((h+w*.2)*scale)+4);
    function score(a){
      const slope=Math.tan(a*Math.PI/180);
      slots.fill(0);
      for(let i=0;i<j;i++){
        const y=ys[i]-xs[i]*slope,k=Math.floor(y),frac=y-k;
        slots[k]+=1-frac;slots[k+1]+=frac;
      }
      let s=0;
      for(let i=0;i<slots.length;i++)s+=slots[i]*slots[i];
      return s;
    }
    let angle=0,base=score(0),peak=base;
    const test=a=>{const s=score(a);if(s>peak){angle=a;peak=s}};
    for(let i=-18;i<=18;i++)if(i)test(i/2);
    const coarse=angle;
    for(let i=-4;i<=4;i++)if(i)test(coarse+i*.1);
    return Math.abs(angle)>=.3&&Math.abs(angle)<=9&&peak>base*1.035&&peak>1.07*Math.max(score(angle-2),score(angle+2))?angle*Math.PI/180:0;
  }
  // 表の罫線のうち、細くて長い直線部分だけを対象にする。小数点や交差する文字の線を保護。
  function lines69(p,w,h,vertical){
    const len=vertical?h:w,rows=vertical?w:h,step=vertical?4*w:4,inc=vertical?4:4*w;
    const min=Math.max(105,Math.ceil(len*(vertical ? .58 : .40))),max=Math.max(3,Math.ceil(Math.min(w,h)/80));
    if(rows<120||len<180)return;
    const starts=new Int32Array(rows),ends=new Int32Array(rows);
    for(let y=0;y<rows;y++){
      let start=0;
      for(let x=0,i=y*inc;x<=len;x++,i+=step){
        if(x<len&&p[i]<195)continue;
        if(x-start>=min&&x-start>ends[y]-starts[y]){starts[y]=start;ends[y]=x}
        start=x+1;
      }
    }
    for(let y=0;y<rows;){
      if(!ends[y]){y++;continue}
      const first=y;
      while(y<rows&&ends[y])y++;
      if(y-first>max)continue;
      for(let r=first;r<y;r++){
        for(let x=starts[r];x<ends[r];x++){
          const j=x*step,i=r*inc+j;
          if((first>0&&p[(first-1)*inc+j]<155)||(y<rows&&p[y*inc+j]<155))continue;
          p[i]=p[i+1]=p[i+2]=255;
        }
      }
    }
  }
  function enhance69(c){
    const k=Math.min(1,1860/Math.max(c.width,c.height,1),Math.sqrt(2400000/Math.max(1,c.width*c.height)));
    const w=Math.max(1,Math.round(c.width*k)),h=Math.max(1,Math.round(c.height*k));
    const copy=canvas(w,h),g=copy.getContext('2d',{willReadFrequently:true});
    g.fillStyle='#fff';g.fillRect(0,0,w,h);
    if(!c.width||!c.height)return copy;
    g.drawImage(c,0,0,w,h);
    if(w<24||h<24)return copy;
    let out=null;
    try{
      let frame=g.getImageData(0,0,w,h);
      const count=light69(frame,w,h);
      const a=tilt69(frame.data,w,h,count),sin=Math.abs(Math.sin(a)),cos=Math.cos(a);
      g.putImageData(frame,0,0);frame=null;
      const pad=Math.max(16,Math.ceil(Math.max(w,h)*.023));
      const W=Math.ceil(w*cos+h*sin)+2*pad,H=Math.ceil(h*cos+w*sin)+2*pad;
      out=canvas(W,H);
      const ctx=out.getContext('2d',{willReadFrequently:true});
      ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
      ctx.save();ctx.translate(W*.5,H*.5);ctx.rotate(-a);ctx.drawImage(copy,-w*.5,-h*.5);ctx.restore();
      const dest=ctx.getImageData(0,0,W,H);
      lines69(dest.data,W,H,false);lines69(dest.data,W,H,true);
      ctx.putImageData(dest,0,0);
      copy.width=copy.height=1;
      return out;
    }catch{
      if(out)out.width=out.height=1;
      g.drawImage(c,0,0,w,h);
      return copy;
    }
  }
  // Preserve punctuation while correcting a slanted table. Read the original pixels, not a processed thumbnail.
  function level69(c){
    const w=c.width,h=c.height;
    if(w<200||h<110)return c;
    const k=Math.min(1,1000/Math.max(w,h)),small=canvas(Math.round(w*k),Math.round(h*k)),sg=small.getContext('2d',{willReadFrequently:true});
    sg.drawImage(c,0,0,small.width,small.height);
    const frame=sg.getImageData(0,0,small.width,small.height);
    const angle=tilt69(frame.data,small.width,small.height,light69(frame,small.width,small.height));
    small.width=small.height=1;
    if(!angle)return c;
    const d=canvas(w,h),g=d.getContext('2d',{willReadFrequently:true});
    g.fillStyle='#fff';g.fillRect(0,0,w,h);
    const sin=Math.abs(Math.sin(angle)),cos=Math.cos(angle),fit=Math.min(w/(w*cos+h*sin),h/(h*cos+w*sin));
    g.translate(w/2,h/2);g.rotate(-angle);g.scale(fit,fit);g.drawImage(c,-w/2,-h/2);
    c.width=c.height=1;
    return d;
  }
  async function recognize(im,turn,box,report,current){
    return ocrTask33(async w=>{
      const read=async (source,mode)=>parse((await w.recognize(source,{tessedit_pageseg_mode:mode},{text:true})).data.text);
      const complete=v=>v.total===4&&!v.gap&&!v.issue;
      let c,alt;
      try{
        c=render(im,turn,box,1540);
        try{c=level69(c)}catch{}
        contrast(c);
        let a=await read(c,'6');
        if(!current()||a.many||complete(a))return a;
        report('表の線と文字を分けて再確認中…');
        const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
        if(!current())return;
        if(blob){
          alt=await ocrShot(blob);
          if(!current())return;
          const b=await read(alt,'4');
          alt.width=alt.height=1;
          a=combine(a,b);
          if(!current()||a.many||complete(a))return a;
        }
        report('傾きや影を補正し、表の数字を照合中…');
        c.width=c.height=1;
        c=render(im,turn,box,1180);
        try{alt=enhance69(c)}catch{return a}
        if(!current())return;
        return combine(a,await read(alt,'6'));
      }finally{
        if(alt)alt.width=alt.height=1;
        if(c)c.width=c.height=1;
      }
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
      q('show').open=false;q('show').hidden=false;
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
      const vals=v.values;
      const part=(vals.p||0)*4+(vals.c||0)*4+(vals.f||0)*9;
      const flag=v.gap||(vals.k!=null&&part>vals.k+Math.max(25,vals.k*.25));
      // A suspicious label must be checked against the picture. Never infer a missing decimal.
      offer=flag?null:v;
      q('text').value=v.raw;
      q('result').hidden=false;q('apply').hidden=!v.total||flag;q('apply').disabled=false;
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
        '表示を読み取れませんでした。表だけを囲むか、写真を見ながら数字を入れてください。');
      if(flag)message('熱量と栄養素の数字が大きくずれています。写真で桁と小数点を確認し、数字を直してください。');
      if(!v.many){
        const edit=document.createElement('button');edit.className='btn';edit.type='button';edit.id='r69edit';
        edit.textContent=flag?'写真と数字を見比べる':v.total===4?'数字を直す':v.total?'読めなかった数字を補う':'写真を見ながら数字を入力';
        review.append(edit);
        edit.onclick=()=>{
          const panel=document.createElement('div');panel.id='r69digits';
          panel.innerHTML='<div class="r66grid">'+fields.map(k=>'<label>'+names[k]+'（'+(k==='k'?'kcal':'g')+'）<input inputmode="decimal" type="text" autocomplete="off" maxlength="10" id="r69v'+k+'"></label>').join('')+'</div>'+
           '<small>同じ基準量の値を入れます。空欄の項目は下のフォームで確認できます。</small><div role="status"></div>'+
           '<div class="r66actions"><button type="button" class="btn" id="r69done">数字を確認</button><button type="button" id="r69undo" class="link">戻る</button></div>';
          review.replaceChildren(panel);
          const get=k=>panel.querySelector('#r69v'+k);
          const status=panel.querySelector('[role=status]');
          for(const k of fields)get(k).value=vals[k]??'';
          q('apply').hidden=q('show').hidden=true;q('show').open=false;
          offer=null;
          const restore=value=>{q('show').hidden=false;show(value)};
          $('r69undo').onclick=()=>restore(v);
          $('r69done').onclick=()=>{
            const values={};
            for(const k of fields){
              const text=get(k).value.normalize('NFKC').trim();
              if(!text)continue;
              if(!/^(?:0|[1-9]\d{0,3})(?:\.\d{1,3})?$/.test(text)){
                status.textContent=names[k]+'は半角の数字と小数点で確認してください。';get(k).focus();return;
              }
              values[k]=Number(text);
            }
            const total=Object.keys(values).length;
            if(!total){status.textContent='数字を1項目以上入力してください。';return}
            if((total===4&&!labelOk(values))||(values.k!=null&&(values.p||0)*4+(values.f||0)*9+(values.c||0)*4>values.k+Math.max(25,values.k*.25))){
              status.textContent='熱量と栄養素の差が大きいままです。基準量・単位・桁を確認してください。表示通りなら「手で入力」を使えます。';return;
            }
            const result={values,total,amount:v.amount};
            restore({...result,raw:prepared(result)});
          };
          get(fields.find(k=>vals[k]==null)||'k').focus();
        };
      }
      if(v.merged)line('複数の読み取り結果を合わせました。認識した文字は代表の1回分です。');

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
    q('text').oninput=()=>{offer=null;const edit=$('r69edit');if(edit)edit.disabled=true;q('apply').disabled=true;message('文字を変更しました。候補を作り直してください。')};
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
