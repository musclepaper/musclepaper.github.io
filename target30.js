// 8 × 1km. Fixed station times, variable running pace. The existing hyPlan does
// the opposite. No edits to the race stopwatch, the log or its membership rules.
function target30(body){
  const dv=hyDv(hyGet()),key='mp-hyrox-target30-'+dv;
  const sum=xs=>xs.reduce((a,b)=>a+b,0);
  const split=(x,k)=>x.s.filter(e=>e[0]===k).sort((a,b)=>a[1]-b[1]);
  const complete=x=>x.dv===dv&&x.d<=today()&&hyFull(x)&&['s','r'].every(k=>{
    const a=split(x,k);return a.length===8&&a.every((e,i)=>e[1]===i);
  });
  const runs=hyLogs().filter(complete).sort((a,b)=>b.d-a.d||b.id.localeCompare(a.id));
  const dt=x=>isoOf(x.d).replaceAll('-','/')+'　'+(x.k==='r'?'大会':'通し練習')+' '+hyC(x.t);
  const estimate={goal:5400,move:360,stations:HYS.map(x=>x.ex)};
  const bounds=(v,n)=>Number.isInteger(v)&&v>=n&&v<=36000;
  const valid=x=>x&&bounds(x.goal,1)&&bounds(x.move,0)&&Array.isArray(x.stations)&&x.stations.length===8&&x.stations.every(t=>bounds(t,1))&&x.goal>x.move+sum(x.stations);
  let saved=load(key,null);
  if(!valid(saved))saved=null;
  const button=(id,title,main=false)=>'<button type="button" id="tg'+id+'" class="btn'+(main?' main':'')+'">'+title+'</button>';
  const input=(id,label,ph)=>'<label>'+label+'<input type="text" inputmode="numeric" autocomplete="off" maxlength="9" enterkeyhint="next" placeholder="'+ph+'" id="tg'+id+'"></label>';
  const read=el=>{
    const raw=el.value.normalize('NFKC').trim();
    if(!raw)return NaN;
    return /^\d{1,2}$/.test(raw)?+raw:hyRead(raw);
  };
  // Show exact average to 1/8 s where necessary, and integer checkpoint seconds.
  const speed=total=>{
    const m=Math.floor(total/60),s=total-60*m;
    return m+':'+(s<10?'0':'')+String(s);
  };
  const delta=t=>(t>0?'+':'')+Math.round(t*10)/10+'秒';
  const styles=`<style>
  #tg30{font-variant-numeric:tabular-nums;line-height:1.55;padding-bottom:10px}
  #tg30 small,#tg30 .tgHint{font-size:13px;color:#48615e;line-height:1.55}
  #tg30 .tgPair{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  #tg30 .tgPair>*{min-width:0}
  #tg30 label{font-size:13px;line-height:1.5;margin:5px 0;color:#294a46}
  #tg30 label input,#tg30 label select{height:46px;margin-top:5px;font-variant-numeric:tabular-nums;font-weight:650}
  #tg30 [aria-invalid=true]{border:2px solid #b74420}
  #tg30 .tgBand{background:#104740;border-radius:16px;color:white;padding:14px;margin:12px 0}
  #tg30 .tgBand small{color:#e5f7f3}
  #tg30 .tgBand strong{display:block;font-size:clamp(28px,7vw,36px);letter-spacing:-.03em}
  #tg30 .tgLine{display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap}
  #tg30 details{border:1px solid #c8d9d2;padding:10px 12px;border-radius:14px;margin:12px 0;background:white}
  #tg30 summary{font-size:15px;line-height:1.6;font-weight:650;cursor:pointer}
  #tg30 table{font:14px/1.5 system-ui;font-variant-numeric:tabular-nums;width:100%;border-collapse:collapse;background:white}
  #tg30 td,#tg30 th{text-align:right;line-height:1.4;padding:9px 2px;border-bottom:1px solid #d0dfd9}
  #tg30 th:first-child{text-align:left;width:42%;font-weight:500}
  #tg30 td:last-child{color:#105246;font-weight:700}
  #tg30 th{font-size:12px}
  #tg30 tr:last-child td,#tg30 tr:last-child th{background:#e0f0e8}
  #tg30 .tgWarn{background:#fff2dc;color:#713d0a;padding:12px;border-radius:12px}
  #tg30 .tgMoved{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:#e5f3ec;padding:10px;border-radius:12px}
  #tg30 .tgMoved b{display:block;font-size:16px}
  #tg30 .tgSlices{height:9px;border-radius:5px;overflow:hidden;display:flex;margin-top:10px}
  #tg30 .tgSlices i{background:#70e1cd}
  #tg30 .tgSlices i+i{background:#ffca6b}
  #tg30 .tgSlices i+i+i{background:#d1dbfb}
  </style>`;
  body.innerHTML=styles+`<div id="tg30"><h2>HYROX｜必要ペースの逆算</h2>
  <p class="tgHint">8種目と移動を先に決めて、ラン8本に使える時間を計算。${hyDvName(dv)}の試算です。<a href="#hyrox" class="link">部門を変える</a></p>
  <label>配分のベース<select id="tgBase">
  <option value="sample">仮の配分例（実績ではありません）</option>
  <option value="blank">すべて手入力</option>
  <option value="saved"${saved?'':' disabled'}>保存した試算</option>
  ${runs.map((x,i)=>'<option value="'+i+'">'+dt(x)+'</option>').join('')}</select></label>
  <p id="tgOrigin" class="tgHint"></p>
  <div class="tgPair">${input('Goal','目標タイム','1:30:00')}${input('Move','移動の合計','6:00')}</div>
  <small>分:秒 または 時:分:秒。数字だけなら 530 → 5:30、13000 → 1:30:00。秒単位で入力。</small>
  <details id="tgWorks"><summary id="tgSummary">8種目を調整</summary><div class="tgPair">${HYS.map((s,i)=>input('S'+i,(i+1)+' '+s.n,'分:秒')).join('')}</div>
  <p class="tgHint">1種目を8秒縮めれば、平均ランを1kmあたり1秒ゆるめても同じゴールになります。</p></details>
  <div id="tgNow" aria-live="polite"></div>
  <div id="tgOut"></div>
  <details id="tgAdjust"><summary>途中の通過実績から再計算</summary>
    <label>どの種目が終わった？<select id="tgPassed">${HYS.slice(0,7).map((x,i)=>'<option value="'+i+'">'+(i+1)+' '+x.n+'</option>').join('')}</select></label>
    ${input('Actual','スタートからの経過時間','例 13:20')}
    <div id="tgRemainder" aria-live="polite"></div>
    <p class="tgHint">途中の入力は保存しません。安全な場所で立ち止まって操作してください。</p>
  </details>
  <div class="tgPair">${button('Save','端末に保存',true)}${button('Copy','配分をコピー')}</div>
  <div id="tgStatus" role="status" class="tgHint"></div>
  <details><summary>計算方法・使うときの注意</summary><p>目標から8種目と移動合計を引き、残りを8kmで割ります。移動の仮配分は種目に入る8回と戻る7回に均等。通過はスタートからの累計で、種目終了時は次の移動を含みません。会場や計時地点により誤差があります。</p>
  <p>等ペースと移動の配分はアプリの仮定です。体力や安全性、達成可否は判定しません。保存は部門ごとに1案。既存の完走実績や会員向けのレース計画は変更しません。</p>
  <a href="#hytime" class="link">大会の結果を入力</a>　<a href="#hyplan" class="link">会員の配分計画</a></details></div>`;
  const $t=id=>body.querySelector('#tg'+id);
  const source=$t('Base'),inputs=[$t('Goal'),$t('Move'),...HYS.map((_,i)=>$t('S'+i))];
  let actual=null,calc=null,label='',copied='';
  function adjust(){
    const box=$t('Remainder'),z=$t('Actual');
    if(!calc||!z.value.trim()){box.textContent='';return}
    const k=+$t('Passed').value+1,A=read(z);
    if(!bounds(A,1)){box.textContent='経過時間を確認してください。';return}
    const {goal,move,stations,rows}=calc;
    const gap=A-rows[k-1].end;
    const remain=goal-A-sum(stations.slice(k))-move*(16-2*k)/15;
    const pace=remain/(8-k);
    box.innerHTML='<div class="stCard">予定より '+(gap?hyC(Math.abs(gap))+(gap>0?' 遅れ':' 先行'):'ずれなし')+'<br>'+
      (remain<=0?'残り種目と移動だけで目標時間に達します。':pace<120?'残りは1km 2分未満の計算です。無理に追わず目標を見直してください。':'残り'+(8-k)+'km　<b>約 '+hyC(pace)+' / km</b>')+'</div>';
  }
  function update(){
    $t('Status').textContent='';
    let invalid=-1;
    const [goal,move,...stations]=inputs.map((el,i)=>{
      const n=read(el),bad=!bounds(n,i===1?0:1);
      el.setAttribute('aria-invalid',String(bad));
      if(bad&&invalid===-1)invalid=i;
      return n;
    });
    $t('Summary').textContent='8種目を調整　'+(stations.every(x=>bounds(x,1))?'合計 '+hyC(sum(stations)):'未入力・要確認');
    const total=goal-move-sum(stations);
    const error=invalid>=0?['目標タイム','移動の合計',...HYS.map(x=>x.n)][invalid]+'の入力を確認してください。':total<=0?'目標から種目と移動を引くと、ランに使える時間が残りません。':total<960?'必要なペースが1km 2分未満です。時間の桁や目標を見直してください。':'';
    $t('Save').disabled=$t('Copy').disabled=!!error;
    $t('Adjust').hidden=!!error;
    if(error){calc=null;$t('Now').innerHTML='<p class="tgWarn">'+esc(error)+'</p>';$t('Out').innerHTML='';adjust();return}
    const pace=total/8;
    const rows=stations.map((seconds,i)=>{
      const endRun=pace*(i+1)+sum(stations.slice(0,i))+move*2*i/15;
      return {run:Math.round(endRun),end:Math.round(endRun+seconds+move/15)};
    });
    calc={goal,move,stations,rows};
    const previous=actual?sum(split(actual,'r').map(x=>x[2]))/8:null;
    $t('Now').innerHTML=`<div class="tgBand"><small>必要なラン平均・1km</small><strong>${speed(pace)}</strong>
    <div class="tgLine"><small>400m 約${hyC(pace*.4)}</small><small>ゴール ${hyC(goal)}</small></div>
    <div class="tgSlices" aria-hidden="true">${[total,sum(stations),move].map(x=>'<i style="flex:'+x+'"></i>').join('')}</div></div>
    <div class="tgMoved">${['ラン','種目','移動'].map((k,i)=>'<div><small>'+k+'</small><b>'+hyC([total,sum(stations),move][i])+'</b></div>').join('')}</div>
    ${actual?'<p class="tgHint">読込記録のラン平均 '+hyC(previous)+' / km。今回の必要ペースとの差 '+delta(pace-previous)+' / km（−は短縮）。</p>':''}`;
    $t('Out').innerHTML='<h3>スタートからの通過目安</h3><table><thead><tr><th scope="col">種目</th><th scope="col">ラン終了</th><th scope="col">種目終了</th></tr></thead><tbody>'+
      rows.map((r,i)=>'<tr><th scope="row">'+(i+1)+' '+HYS[i].n+'</th><td>'+hyC(r.run)+'</td><td>'+hyC(r.end)+'</td></tr>').join('')+'</tbody></table><p class="tgHint">ランは等ペース、移動は15区間に均等配分。通過は秒単位に丸めています。</p>';
    copied=['HYROX '+hyDvName(dv)+' 配分試算（'+label+'）','目標 '+hyC(goal)+' ／ ラン平均 '+speed(pace)+' / km ／ 移動計 '+hyC(move),...rows.map((r,i)=>(i+1)+' '+HYS[i].n+' '+hyC(stations[i])+'｜ラン終了 '+hyC(r.run)+'｜種目終了 '+hyC(r.end)),'通過は累計、移動を15区間に仮配分。'].join('\n');
    adjust();
  }
  function fill(){
    const value=source.value;
    actual=/^\d+$/.test(value)?runs[+value]:null;
    let data=value==='sample'?estimate:value==='saved'?saved:null;
    let msg='';
    if(actual){
      const x=split(actual,'x'),move=sum(x.map(z=>z[2]));
      data={goal:Math.round(actual.t),move:x.length?Math.round(move):null,stations:split(actual,'s').map(v=>Math.round(v[2]))};
      label='実績を基に試算';
      msg='選択した完走記録を秒単位に丸めました。';
      if(!x.length)msg+='移動が別計時されていません。移動込みの区間なら0:00、別枠なら合計を入力してください。';
      else if(Math.abs(sum(actual.s.map(v=>v[2]))-actual.t)>2)msg+='区間合計と完走タイムに差があります。ペナルティなども確認してください。';
    }else if(value==='sample'){
      label='仮の配分例';msg='すべて仮の値です。実績や推奨タイムではありません。';
    }else if(value==='saved'){
      label='保存した試算';msg='端末に保存した試算です。完走実績ではありません。';
    }else{label='手入力';msg='すべての欄を入力してください。移動なしは 0:00。'}
    if(!runs.length)msg+=' 同部門で8本・8種目すべての記録があると読み込めます。';
    $t('Origin').textContent=msg;
    const raw=data?[data.goal,data.move,...data.stations]:[];
    inputs.forEach((el,i)=>el.value=raw[i]==null?'':hyC(raw[i]));
    $t('Actual').value='';$t('Works').open=!data;
    update();
  }
  source.onchange=fill;
  inputs.forEach(el=>el.oninput=update);
  $t('Actual').oninput=$t('Passed').onchange=adjust;
  $t('Save').onclick=()=>{
    if(!calc)return;
    const data={goal:calc.goal,move:calc.move,stations:calc.stations};
    if(saved&&!confirm('この部門の前の試算を置き換えますか？'))return;
    if(!keep(key,data)){$t('Status').textContent=NOSAVE;return}
    saved=data;source.querySelector('[value=saved]').disabled=false;
    $t('Status').textContent='この部門の試算を端末に保存しました。';
  };
  $t('Copy').onclick=()=>{if(calc)copyText(copied,$t('Copy'))};
  source.value=saved?'saved':runs.length?'0':'sample';fill();
}
