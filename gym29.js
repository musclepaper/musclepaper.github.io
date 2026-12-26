/* Today's strength consultation. No automatic progression or recurring plan. */
function gym29(body,focusTopic,onDispose){
  const names=['全身を動かす','胸に効かせたい','お尻を浮かせずベンチ','脚を鍛える','背中を鍛える','肩を鍛える','腕を鍛える','お尻を鍛える','体幹を鍛える','上半身を鍛える'];
  const gears=['自宅・器具なし','ダンベル','ジム','マシン中心'];
  const minutes=[15,30,45,60,75,90,10];
  const bank=[
    ['airsquat lungebw sumosquat','goblet lunge airsquat','legpress squat legext','legpress legext hack'],
    ['pushknee pushup pushnarrow','pushup pushknee pushnarrow','bench chestpress dbbench','chestpress inclinemc pecfly'],
    ['superman deadbug bridge','onerow rearraise shrug','seatrow pulldown machinerow','machinerow pulldown seatrow'],
    ['bridge sidelie splitback','rdldb bridge lunge','seatcurl hipthrustmc rdl','seatcurl hipthrustmc abduct'],
    ['pushknee inchworm pike','sideraise dbpress rearraise','pressmachine sideraise facepull','pressmachine sidemc reardeltmc'],
    ['pushnarrow pushknee pushup','curl hammer trikick','curl pressdown hammer','curlmc pressdown cablecurl'],
    ['deadbug crunch revcrunch','deadbug crunch sidebend','deadbug abmachine cablecrunch','abmachine cablecrunch woodchop'],
    ['sidelie bridge lungebw','bridge rdldb lunge','hipthrustmc abduct legpress','hipthrustmc abduct legpress']
  ];
  const sequence=['0123647','1246053','1260435','0376024','2463105','4256103','5241603','7036241','6730124','2145603'];
  const byFig=new Map();
  for(const e of LIB)if(!byFig.has(e.f))byFig.set(e.f,e);
  const config='mp-gym-consult-v1', saved=load(config,null);
  let prefs=Array.isArray(saved)&&saved.length===4&&saved.every((x,i)=>Number.isInteger(x)&&x>=0&&x<[10,4,7,3][i])?[...saved]:[0,0,1,0];
  if(/^pref[0-9][0-3][0-6]$/.test(focusTopic))prefs.splice(0,3,...focusTopic.slice(4).split('').map(Number));
  else if(focusTopic==='chest'||focusTopic==='hip')prefs.splice(0,2,focusTopic==='hip'?2:1,2);
  const select=(id,name,items,i)=>'<label>'+name+'<select id="'+id+'">'+items.map((x,j)=>'<option'+(i===j?' selected':'')+'>'+x+'</option>').join('')+'</select></label>';
  body.innerHTML=`<style>
  #gc29 .g29grid{display:grid;gap:10px;grid-template-columns:1fr 1fr}
  #gc29 label{margin:6px 0;min-width:0;font-size:13px;color:#36534f;font-weight:650}
  #gc29 select{margin-top:4px;min-height:44px}
  #gc29 .g29item,#gc29 .g29details{padding:12px;border:1px solid #d5e2dc;border-radius:14px;background:white;margin:10px 0}
  #gc29 .g29item b{color:#0f4e47}
  #gc29 .g29item summary,#gc29 .g29details summary{cursor:pointer;font-size:14px;font-weight:650;line-height:2}
  #gc29 .g29hint{font-size:13px;color:#49605d;line-height:1.6;margin:6px 0}
  #gc29 .g29item ol{padding-left:22px;margin:8px 0}
  #gc29 .g29target{padding:14px;background:#104740;color:white;border-radius:14px;margin:12px 0}
  #gc29 .g29target small{display:block;margin-top:4px;color:#e0f5ed}
  #gc29 #gcStart{width:100%;min-height:52px}
  #gc29 .g29set{font-size:18px;font-weight:700;color:#123b35}
  </style><div id="gc29"><h2>今日の筋トレ相談</h2>
  ${select('gcGoal','何を練習する？',names,prefs[0])}
  <div class="g29grid">${select('gcGear','使える道具',gears,prefs[1])}${select('gcTime','使える時間',minutes.map(x=>x+'分'),prefs[2])}</div>
  ${select('gcDose','今日のペース',['初めて・軽め','普段どおり','動作を丁寧に'],prefs[3])}
  <button type="button" class="chip" id="g29remember">この4条件を端末に保存</button>
  <button type="button" class="link" id="g29reset">設定を解除</button>
  <div class="g29hint" id="g29status" role="status"></div>
  <div id="gcResult"></div></div>`;
  const get=id=>body.querySelector('#'+id);
  const status=get('g29status'),res=get('gcResult');
  const read=()=>['gcGoal','gcGear','gcTime','gcDose'].map(id=>get(id).selectedIndex);
  const history=logs().filter(x=>x.k==='g'&&x.d<=today()).sort((a,b)=>a.d-b.d);
  function last(n){
    const row=lastOf(n,history),sets=row?real(row.s).filter(x=>x[1]>0):[];
    if(!sets.length)return '';
    return '<div class="g29hint">前回 '+dstr(row.d)+'　'+sets.slice(0,3).map(([w,r])=>(w?w+'kg × ':'')+r+'回').join('、')+(sets.length>3?' ほか':'')+'</div>';
  }
  let scheme='standard',offset=0;
  const past=history.filter(x=>x.d>today()-14).flatMap(x=>x.x).filter(x=>real(x[1]).length>0);
  const frequency=f=>past.filter(x=>x[0]===byFig.get(f)?.n).length;
  function render(){
    const [g,e,t,p]=read();
    const duration=minutes[t],number=[2,3,4,5,6,7,1][t];
    const pool=sequence[g].split('').map(n=>bank[+n][e].split(' '));
    if(g===1&&e===1)pool[0]=['dbbench','pushup','pushknee'];
    const available=[...new Set(pool.flat())].filter(k=>byFig.has(k));
    const chosen=[];
    for(let i=0;i<number;i++){
      const candidates=pool[i].filter(k=>available.includes(k)&&!chosen.includes(k));
      if(scheme==='change'&&!(g===2&&e===2&&i===0))candidates.sort((a,b)=>frequency(a)-frequency(b));
      if(scheme==='repeat'&&!(g===2&&e===2&&i===0))candidates.sort((a,b)=>frequency(b)-frequency(a));
      const shift=scheme==='other'&&!(g===2&&e===2&&i===0)?offset:0;
      const code=candidates[shift%candidates.length]||available.find(k=>!chosen.includes(k));if(code)chosen.push(code);
    }
    const main=g===2?'ベンチでは足裏を安定させ、お尻と背中上部を台につけます。お尻が浮いたら終了。':g===1?'肩が前に出すぎない範囲で。胸の感覚だけで効果を決めないようにします。':'最初は軽く動いて準備。主な種目から始め、時間が足りなければ最後を省きます。';
    const adjust=g===2&&e!==2?'ベンチの代わりに押す練習。台での練習は「ジム」を選択。':g===1&&e===1?'安定したベンチがなければ腕立て伏せに変更。':e===0&&[4,5,6].includes(g)?'自重では引く動作や腕の単独練習に限りがあります。道具があれば条件を変更。':'';
    const dose=(f,i)=>{
      const s=p===0?(duration>=30&&i<2?2:1):duration<30?2:duration>=45&&i<3?3:2;
      const r=g===2&&i===0?5:p===2?6:p===0?6:8;
      return [s,r,2];
    };
    const info=(f,i)=>{
      const x=byFig.get(f),[s,r,rest]=dose(f,i);
      return '<div class="g29set">'+s+'セット × '+r+'回</div>'+last(x.n)+
       '<details><summary>やり方を見る</summary><ol>'+HOW[f].split('|').map(z=>'<li>'+esc(z)+'</li>').join('')+'</ol>'+
       (x.q==='bb'?'<p>安全バーを設定し、必要に応じて補助を依頼してください。</p>':'')+'</details>';
    };
    const options=i=>available.filter(k=>k===chosen[i]||!chosen.includes(k)).map(k=>'<option value="'+k+'"'+(chosen[i]===k?' selected':'')+'>'+esc(byFig.get(k).n)+'</option>').join('');
    res.innerHTML='<div class="g29target"><strong>'+chosen.length+'種目　計'+sumSets()+'セット</strong><small>持ち時間の目安 '+duration+'分 ／ セット間は約2分</small><small>'+(p===0?'余力を十分に残す軽い練習':p===2?'反動を使わず、動作を毎回揃える':'あと2〜3回できる重さで')+'</small></div>'+
      '<div class="stGrid"><button type="button" id="g30other" class="btn">別の案を見る</button><button type="button" class="btn" id="g30base">基本に戻す</button></div>'+
      (past.length?'<div class="stGrid"><button type="button" id="g30repeat" class="btn">慣れた種目</button><button type="button" class="btn" id="g30change">少ない種目</button></div>':'')+
      '<p class="g29hint" id="g30why" role="status">'+({standard:'基本の組み合わせ',other:'別案 '+offset,repeat:'直近14日に記録した回数が多い種目を優先',change:'直近14日に記録した回数が少ない種目を優先'})[scheme]+'。目的・器具によって同じ種目が残ります。</p>'+
      '<p>'+main+'</p>'+(adjust?'<p>'+adjust+'</p>':'')+
      '<div class="g29hint">種目名を押すと入れ替えできます。左右別の動きは各側の回数です。前回の重量は参考値です。</div>'+
      chosen.map((f,i)=>'<section class="g29item"><label>'+(i+1)+' 種目目<select data-g29="'+i+'">'+options(i)+'</select></label><div id="g29item'+i+'">'+info(f,i)+'</div></section>').join('')+
      '<p class="g29hint">準備運動をしてから開始。軽い日でも時間を使い切る必要はありません。痛みや異常が出たら中止してください。</p>'+
      (draft()?'<div class="stCard">書きかけの記録を保護中です。<br><a class="btn" href="#log">記録を続ける</a></div>':'<button class="btn main" type="button" id="gcStart">この内容で記録を始める</button>')+
      '<div role="status" id="g29msg"></div>'+
      '<details class="g29details"><summary>組み方の根拠と次回の考え方</summary><p>健康な成人の研究をまとめたACSMの見解では、毎回限界まで行うことの一貫した優位性は示されていません。下半身の経験者を対象にした8週間の試験では、回数を増やす方法と負荷を増やす方法の両方で適応がみられました。</p><p>安定してきたら、回数か重さのどちらか一つを少し変えて記録を比較。ここでの配分は今日1回のアプリ独自の例です。種目を変えると狙う部位も変わります。</p><a class="link" href="https://pubmed.ncbi.nlm.nih.gov/41843416/" target="_blank" rel="noopener noreferrer">ACSM 2026 ↗</a>　<a class="link" href="https://pubmed.ncbi.nlm.nih.gov/36199287/" target="_blank" rel="noopener noreferrer">下半身の比較試験 ↗</a></details>'+
      '<div class="stGrid"><button class="btn" type="button" data-tools="trial">前回と比べる</button><a class="btn" href="#myset">会員のマイセット</a></div>';
    function sumSets(){return chosen.reduce((a,f,i)=>a+dose(f,i)[0],0)}
    const cycle=v=>{scheme=v;offset=v==='other'?offset%2+1:0;render()};
    get('g30other').onclick=()=>cycle('other');get('g30base').onclick=()=>cycle('standard');
    if(get('g30repeat')){get('g30repeat').onclick=()=>cycle('repeat');get('g30change').onclick=()=>cycle('change')}
    const fields=res.querySelectorAll('[data-g29]');
    fields.forEach((el,i)=>el.onchange=()=>{
      chosen[i]=el.value;get('g29item'+i).innerHTML=info(el.value,i);
      fields.forEach((z,j)=>{if(i!==j)z.innerHTML=options(j)});
    });
    if(get('gcStart'))get('gcStart').onclick=()=>{
      if(draft()){render();return}
      const items=chosen.map((f,i)=>[byFig.get(f).n,...dose(f,i)]);
      startLog('相談・'+names[g],items);
      if(!draft()){get('g29msg').textContent=NOSAVE;return}
      body.closest('dialog')?.close();
    };
  }
  get('g29remember').onclick=()=>status.textContent=keep(config,read())?'保存しました。次に相談を開くときの初期条件です。':NOSAVE;
  get('g29reset').onclick=()=>status.textContent=keep(config,null)?'保存した条件を解除しました。':NOSAVE;
  for(const id of ['gcGoal','gcGear','gcTime','gcDose'])get(id).onchange=()=>{status.textContent='';render()};
  render();
}
