// 水泳の「はかる」（#swimlab ストップウォッチ・かく回数・テンポ音）と、公式ポイント・泳いだ合計
// 押したときの動きは data-swx・data-swtap。かく回数の記録はトレ記録に sf:[泳ぎ, プール, 回数, 秒] で残す

Object.assign(R, {
  fass23: ["Fassone M, et al. (2023). Front Sports Act Living", "10.3389/fspor.2023.1268146"], huot: ["Huot-Marchand F, et al. (2005). Sports Biomech", "10.1080/14763140508522854"],
});

// ===== World Aquatics ポイント（公式の基準タイム：短水路 2026-09-01〜2027-08-31、長水路 2026-01-01〜12-31） =====
const SWWA = { until: { 25: Date.UTC(2027, 7, 31) / 864e5, 50: Date.UTC(2026, 11, 31) / 864e5 }, t: {
  25: {
    m: { fr: [19.9, 44.84, 98.61, 212.25, 440.46, 846.88], ba: [22.11, 48.16, 105.12], br: [24.95, 55.28, 119.52], fl: [21.32, 47.68, 106.85], im: [0, 49.28, 108.88, 234.81] },
    f: { fr: [22.83, 49.93, 109.36, 230.25, 474, 908.24], ba: [25.23, 54.02, 117.33], br: [28.37, 62.36, 132.5], fl: [23.72, 52.71, 119.32], im: [0, 55.11, 121.63, 255.48] } },
  50: {
    m: { fr: [20.91, 46.4, 102, 219.96, 452.12, 870.67], ba: [23.55, 51.6, 111.92], br: [25.95, 56.88, 125.48], fl: [22.27, 49.45, 110.34], im: [0, 0, 112.69, 242.5] },
    f: { fr: [23.61, 51.71, 112.23, 234.18, 484.12, 920.48], ba: [26.86, 57.13, 123.14], br: [29.16, 64.13, 137.55], fl: [24.43, 54.6, 121.81], im: [0, 0, 125.7, 263.65] } },
} };
// 1000×(基準÷タイム)の3乗。小数は切り捨て（公式の決まり）
function swPts([s, d, c, t], sx) { const b = ((SWWA.t[c] || {})[sx] || {})[s], v = b && b[[50, 100, 200, 400, 800, 1500].indexOf(d)]; return v ? Math.floor(1000 * (v / t) ** 3 + 1e-9) : 0; }
function swPtsHtml(best) {
  const sx = swGet().sx, xs = [...best.values()].filter(b => swPts(b.e, "m")); if (!xs.length) return "";
  const r = sx ? xs.map(b => [b.e, swPts(b.e, sx)]).sort((a, b) => b[1] - a[1]) : [], mx = Math.max(1, ...r.map(x => x[1])), old = [25, 50].some(c => today() > SWWA.until[c] && r.some(x => x[0][2] === c));
  return `<div class="sec" id="swPt"><h2>得意な種目をくらべる</h2><div class="pickone"><span>どちらの基準で計算する？</span>${swxChips("sx", [["m", "男子"], ["f", "女子"]], sx)}</div>${r.length ? `<div class="res" style="margin-top:10px">${bars(r.slice(0, 8).map(([e, p]) => [`${e[1]}m${SWST[e[0]]}（${e[2]}m）`, p / mx * 100, `${p}点`]))}</div>` : ""}
  <p class="note" style="margin-top:8px">World Aquatics（世界水泳連盟）の公式ポイントです。世界記録がもとの基準タイムと同じなら1000点。ちがう距離や泳ぎでも、点数でくらべられます。基準タイムは2026年版${old ? "です。新しい年の点数とは、少しちがうことがあります" : "です"}。25mの種目は、公式の基準がないので出ません。</p><a class="link" href="https://www.worldaquatics.com/swimming/points" target="_blank" rel="noopener">公式の説明を見る</a></div>`;
}

// ===== 泳いだ合計の距離 =====
const SWGOAL = [[1500, "オリンピックのトライアスロンの泳ぎ"], [3800, "アイアンマンレースの泳ぎ"], [10000, "オリンピックのマラソンスイミング"], [15000, "東京湾アクアライン"], [34000, "ドーバー海峡"], [42195, "フルマラソン"], [63000, "琵琶湖のはしからはし"], [100000, "100km"]];
function swSumHtml() {
  const sum = logs().reduce((a, l) => a + (l.k === "s" && l.dist || 0), 0); if (!sum) return "";
  const n = Math.floor(sum / 1e5) + 1, nx = SWGOAL.find(g => g[0] > sum) || [n * 1e5, `${n * 100}km`], done = SWGOAL.filter(g => g[0] <= sum), km = v => `${+(v / 1000).toFixed(1)}km`;
  return `<div class="sec" id="swSum"><h2>これまで泳いだ合計</h2><div class="kpi"><div><small>合計</small><b>${km(sum)}</b></div><div><small>次の目標まで</small><b>${yen(nx[0] - sum)}m</b></div></div><div class="res" style="margin-top:10px">${bars([[nx[1], sum / nx[0] * 100, `${Math.floor(sum / nx[0] * 100)}%`]])}</div>${done.length ? `<p style="margin-top:10px">${done.map(g => `<span class="swgot">✓ ${g[1]}</span>`).join("")}</p>` : ""}<p class="note">距離は、だいたいの長さです。</p></div>`;
}

// ===== はかる =====
const swxChips = (k, xs, v) => `<div class="btns">${xs.map(([a, l]) => `<button class="chip" type="button" data-swx="${k}:${a}" aria-pressed="${String(v) === String(a)}">${l}</button>`).join("")}</div>`;
const SWL = { at: "watch", s: "fr", d: 100, c: 25, u: 50, run: null, end: null, msg: "", tap: [], fs: "fr", fc: 25, int: 0, mute: 0 };
const SWLT = [["watch", "ストップウォッチ"], ["count", "かく回数"], ["tempo", "テンポ音"]], SWCYC = s => s === "br" || s === "fl";
const swUnits = () => [25, 50, 100].filter(u => u >= SWL.c && u <= SWL.d && SWL.d % u === 0 && SWL.d / u <= 60);
function swLabHtml() { return swWatch50.view(); }
const swSum = (a,n)=>a.slice(0,n).reduce((x,y)=>x+y,0);
// ひとりの計時。比較用のラップと入力した目標は、今開いている画面のメモリだけで扱う。
const swWatch50=(()=>{
 const L=SWL;
 let plan=null,last=null,finish=null,typed='',key='',open=false;
 const teamOpen={me:false,coach:true};
 const cent=s=>Math.round(s*100);
 const fmt=c=>swT(c/100);
 // 未計測の通過は null。次に計れた区間が、その間を含む実時間を持つ。
 const total=l=>l.reduce((a,b)=>a+(b===null?0:cent(b)),0);
 const split=l=>{let c=0;return l.map(s=>s===null?null:c+=cent(s))};
 const span=(l,k)=>{let j=k;while(j>0&&l[j-1]===null)j--;return k-j+1};
 function top(){
  const opts=document.querySelector('details.swim48');
  if(opts)opts.open=false;
  window.scrollTo({top:0,behavior:'instant'});
 }
 const event=()=>[L.s,L.d,L.c].join('-');
 const id=()=>event()+'-'+L.u;
 const desc=()=>SWST[L.s]+' '+L.d+'m ・ '+L.c+'mプール';
 const paceText=p=>p===null?'比較なし':p.title+' '+fmt(p.times.at(-1));
 const word=n=>n===0?'同タイム':(Math.abs(n)/100).toFixed(2)+'秒'+(n<0?'先行':'遅れ');
 const diff=n=>n===0?'±0.00':(n>0?'+':'−')+(Math.abs(n)/100).toFixed(2);
 const act=(key,label,cls='')=>'<button class="btn '+cls+'" type="button" data-lab50="'+key+'">'+label+'</button>';
 const ctl=(key,label,cls='')=>'<button class="btn '+cls+'" type="button" data-swx="'+key+':1">'+label+'</button>';
 function parse(raw){
  const m=String(raw).normalize('NFKC').trim().match(/^(?:(\d{1,3}):([0-5]\d)|(\d{1,4}))(?:[.](\d{1,2}))?$/);
  if(!m)return 0;
  const c=(m[3]?+m[3]:(+m[1]*60 + +m[2]))*100 + +(m[4]||'').padEnd(2,'0');
  return swTmOk([L.s,L.d,L.c,c/100])?c:0;
 }
 function even(c){
  const n=L.d/L.u;
  return {title:'等分目標',times:Array.from({length:n},(_,i)=>Math.round(c*(i+1)/n))};
 }
 function sync(){
  if(key!==id()){key=id();typed='';plan=null;open=false}
 }
 function update(){
  const raw=typed.trim();
  if(raw){const c=parse(raw);plan=c?even(c):null}
  else if(plan?.title!=='前の実測')plan=null;
  const bad=!!raw&&!plan;
  const o=$('lab50Hint'),b=$('lab50Start'),f=$('lab50Time'),n=$('lab50Label');
  if(o){
   o.textContent=bad?'時間を確認してください。例 1:12.50 または 72.50 秒':
    !plan?'目標なしで計れます。':plan.times.length>1?'最初の'+L.u+'m　'+fmt(plan.times[0])+' ／ ゴール　'+fmt(plan.times.at(-1)):'ゴール　'+fmt(plan.times[0]);
  }
  if(f)f.setAttribute('aria-invalid',String(bad));
  if(n)n.textContent=bad?'目標を修正':plan?paceText(plan):'目標・前の泳ぎと比較';
  if(b)b.disabled=bad;
  return !bad;
 }
 function setup(){
  const ds=swDists(L.s).filter(d=>d>=L.c&&!(L.c===50&&L.s==='im'&&d===100));
  if(!ds.includes(L.d))L.d=ds.includes(100)?100:ds[0];
  const us=swUnits();if(!us.includes(L.u))L.u=us.includes(50)?50:us[0];
  sync();
  const best=swBest(swAll()).get(event());
  const choice=(k,label,opts)=>'<label>'+label+'<select data-lab50field="'+k+'">'+opts.map(([v,txt])=>'<option value="'+v+'"'+(String(L[k])===String(v)?' selected':'')+'>'+txt+'</option>').join('')+'</select></label>';
  const ready=last?.key===key;
  const invalid=!!typed.trim()&&!parse(typed);
  queueMicrotask(()=>{if($('lab50Start'))update()});
  return `<section class="lab50setup">
   <h2>1人を計る</h2>
   ${L.msg?'<p class="lab50saved" role="status">'+L.msg+'</p>':''}
   <div class="lab50pair">${choice('s','泳ぎ',Object.entries(SWST))}${choice('c','プール',[[25,'25m'],[50,'50m']])}
   ${choice('d','距離',ds.map(d=>[d,d+'m']))}${choice('u','ラップ',us.map(u=>[u,u===L.d?'ゴールだけ':u+'mごと']))}</div>
   <details class="lab50goal" ${open||invalid?'open':''}><summary id="lab50Label">目標・前の泳ぎと比較</summary>
    <label>ゴール目標を等分（分:秒 または 秒）
     <input type="text" maxlength="10" inputmode="decimal" autocomplete="off" id="lab50Time" placeholder="1:12.50 または 72.50" value="${esc(typed)}"></label>
    <div class="lab50buttons">${best?act('best','自分のベスト '+swT(best.t)):''}${ready?act('previous','前の実測 '+fmt(last.times.at(-1))):''}${act('clear','比較なし')}</div>
    <p id="lab50Hint" role="status"></p>
    <small>前の実測はこの画面で測った同じ条件のラップです。選手を変える時は比較を解除してください。</small>
   </details>
   <button type="button" class="btn main swtap" id="lab50Start" data-swtap="go" ${invalid?'disabled':''}>スタート<small>${desc()}</small></button>
   <small>${L.u===L.d?'次のタップでゴール。':L.u+'mごとに押します。ゴールまで'+L.d/L.u+'回。'} 音は鳴りません。</small>
  </section>`;
 }
 function launch(){
  if(L.end||L.run||L.at!=='watch')return false;
  sync();
  if(update())return true;
  if($('lab50Time')){$('lab50Time').closest('details').open=true;$('lab50Time').focus()}
  return false;
 }
 function lock(q){q.plan=plan;q.day=today();finish=null;top()}
 function passage(q){
  if(q.laps.length===L.d/L.u){
   finish=q;L.end=q.laps;L.run=null;L.mute=Date.now()+500;
   clearInterval(L.int);hiLock(0);top();
  }
  swDraw();
 }
 function undo(q){
  if(!q)return;
  const j=q.laps.length-1;
  if(j<0)return;
  const n=span(q.laps,j);
  if(n>1){
   q.laps.splice(j-n+1,n-1);
   L.msg='通過の修正を取り消しました。';
  }else q.laps.pop();
 }
 function archive(){
  if(L.end)last=L.end.includes(null)?null:{key:id(),times:split(L.end)};
  if(plan?.title==='前の実測')plan=null;
  finish=null;L.end=null;top();
 }
 function missed(q){
  const l=q.laps,j=l.length;
  if(!j||span(l,j-1)>1)return '';
  const opts=[];
  for(let n=j+1;n<=L.d/L.u&&cent(l[j-1])>=36*L.u*(n-j+1);n++)opts.push('<option value="'+n+'">'+(n*L.u)+'m</option>');
  return opts.length?`<details class="lab50miss"><summary>途中のラップを押し忘れたら</summary>
   <label>直前に押したのは何m地点？<select id="lab50Through">${opts.join('')}</select></label>
   <small>前の通過からまとめて計った時間にします。抜けた通過は「未計測」になります。</small>
   ${act('correct','この位置に直す')}</details>`:'';
 }
 function running(q){
  const l=q.laps,j=l.length,at=j*L.u,goal=at+L.u===L.d,t=total(l);
  const p=q.plan;
  const preview=p?'次の通過目安　'+fmt(p.times[j]):'あと '+(L.d-at)+'m';
  return `<section class="lab50run"><div class="lab50head"><b>${desc()}</b><span>${j} / ${L.d/L.u}</span></div>
  <progress max="${L.d}" value="${at}" aria-label="通過距離"></progress>
  <b class="swbig" id="swNow">${swT(Math.max(0,(Date.now()-q.at)/1000)).slice(0,-1)}</b>
  <p class="lab50next">${preview}</p>
  <button type="button" class="btn main swtap" data-swtap="lap">${goal?'ゴール':at+L.u+'m'}<small>${goal?L.d+'m 到着で押す':'通過で押す'}</small></button>
  <div class="lab50last">${j?'<b>'+at+'m　'+fmt(t)+'</b>　'+(span(l,j-1)>1?span(l,j-1)*L.u+'m計 ':'区間 ')+swT(l.at(-1))+(p?'<p>'+p.title+'より '+word(t-p.times[j-1])+'</p>':''):'最初の通過を待っています'}</div>
  <p id="swLOut" role="status">${L.msg}</p>
  <div class="lab50pair">${j?ctl('undo',span(l,j-1)>1?'修正を戻す':'直前を戻す'):'<span></span>'}${ctl('quit','計時をやめる')}</div>
  ${missed(q)}</section>`;
 }
 function table(l,p){
  const sums=split(l);
  const rows=l.map((lap,i)=>{
   const d=(i+1)*L.u;
   if(lap===null)return '<tr><th scope="row">'+d+'m</th><td>未計測</td><td>—</td>'+(p?'<td>—</td>':'')+'</tr>';
   const qty=span(l,i);
   return `<tr><th scope="row">${d}m</th><td>${qty>1?qty*L.u+'m計<br>':''}${swT(lap)}</td><td>${fmt(sums[i])}</td>${p?'<td>'+diff(sums[i]-p.times[i])+'</td>':''}</tr>`
  }).join('');
  const html=`<table><thead><tr><th>距離</th><th>区間</th><th>通過</th>${p?'<th>差（秒）</th>':''}</tr></thead><tbody>${rows}</tbody></table>${p?'<small>通過の差は、＋が遅れ、−が先行です。</small>':''}`;
  return l.length>5?'<details><summary>全'+l.length+'区間のラップを見る</summary>'+html+'</details>':html;
 }
 let roster=[];
 function teamPanel(coach){
  const T=teamGet(),present=new Set(T.at[finish?.day??today()]||[]);
  if(!T.m.length)return coach?'<small>選手に残すには、先にコーチの名簿が必要です。</small>':'';
  roster=T.m.map(({id,n,gr},i)=>({id,n,gr,pos:i+1})).sort((a,b)=>Number(present.has(b.id))-Number(present.has(a.id)));
  return `<details class="lab50team" ${coach?'open':''}><summary>コーチ用 ・ 名簿に保存</summary>
   <label>計った選手を選択<select id="lab50Athlete"><option value="">選手を選ぶ</option>${roster.map(x=>'<option value="'+x.id+'">'+(present.has(x.id)?'出席　':'')+esc(x.n)+(x.gr?' ・ '+esc(x.gr):'')+'（名簿'+x.pos+'）</option>').join('')}</select></label>
   <p id="lab50For" role="status">ゴールタイムだけを選んだ1人の名簿に残します。</p>
   <button type="button" class="btn main" data-lab50="team" disabled>名簿に保存</button>
  </details>`;
 }
 function results(l){
  const p=finish?.plan,t=total(l),coach=swGet().ro==='coach';
  const h=l.length/2,d=l.length%2||l[h-1]===null?null:t-2*total(l.slice(0,h));
  const half=d===null?'':'<p class="lab50half">'+(d===0?'前後半は同タイム':'後半は前半より '+(Math.abs(d)/100).toFixed(2)+'秒'+(d<0?'速い':'遅い'))+'</p>';
  const tm=teamPanel(coach);
  const mine=ctl('save','自分の記録に保存',coach?'':'main');
  return `<section class="lab50results">
    <div class="lab50head"><b>${desc()}</b>${finish?act('resume','ゴール取消'):''}</div>
    <b class="swbig">${fmt(t)}</b>
    ${p?'<p class="lab50score">'+paceText(p)+'　'+word(t-p.times.at(-1))+'</p>':''}
    ${half}${l.includes(null)?'<small>未計測 '+l.filter(v=>v===null).length+'回。区間を推定せず、通過を押した地点の実測だけを表示します。</small>':''}${table(l,p)}
    <p id="swLOut" role="status"></p>
    <div class="lab50actions">${coach?tm+mine:mine+tm}
    ${l.includes(null)?'':act('next','今回と比べて次を計る')}${ctl('again','保存せず設定に戻る')}</div>
    <small>手動計時です。比較用ラップは一時保管で、再読込すると消えます。</small>
   </section>`;
 }
 function selected(){
  const x=roster.find(y=>y.id===$('lab50Athlete')?.value);
  if(!x)return null;
  const T=teamGet(),a=T.m.filter(y=>y.id===x.id);
  return a.length===1&&x.n===a[0].n&&x.gr===a[0].gr&&T.m[x.pos-1]?.id===x.id?{T,m:a[0],x}:null;
 }
 function saveTeam(){
  const who=selected(),d=finish?.day;
  if(!who||!d)return swSay('swLOut','名簿が変更されています。選手を確認してください。');
  const z=[d,L.s,L.d,L.c,total(L.end)/100],{T,m}=who;
  if(!tmTmOk(z))return swSay('swLOut','この距離に合うタイムか確認してください。');
  if(m.tm.length>=300)return swSay('swLOut','この選手は300件に達しました。過去の記録は消していません。');
  if(m.tm.some(y=>z.every((v,i)=>v===y[i]))&&!confirm('同じ日・種目・タイムの記録があります。もう1本として追加しますか？'))return;
  m.tm.push(z);
  if(!teamKeep(T))return swSay('swLOut',NOSAVE);
  L.msg='名簿の1人に '+swT(z[4])+' を保存しました。';
  archive();plan=null;typed='';open=false;swDraw();
 }
 document.addEventListener('input',e=>{
  if(e.target.id==='lab50Time'){typed=e.target.value;open=true;update()}
 });
 document.addEventListener('change',e=>{
  const el=e.target,k=el.dataset?.lab50field;
  if(k&&!L.run&&!L.end&&['s','u','d','c'].includes(k)){
   if(!Array.from(el.options).some(o=>o.value===el.value))return;
   L[k]=k==='s'?el.value:+el.value;L.msg='';swDraw();return;
  }
  if(el.id==='lab50Athlete'){
   const who=selected(),b=$('swBox').querySelector('[data-lab50="team"]');
   if(!b||!L.end)return;
   b.disabled=!who;b.textContent=who?'この選手に保存':'名簿に保存';
   swSay('lab50For',who?who.m.n+'（名簿'+who.x.pos+'）に '+desc()+' '+fmt(total(L.end))+' を保存します。':'選手を確認してください。');
  }
 });
 document.addEventListener('click',e=>{
  const summary=e.target.closest('#lab50 details>summary');
  if(summary){
   const d=summary.parentNode;
   if(d.classList.contains('lab50group'))teamOpen[swGet().ro]=!d.open;
   if(d.classList.contains('lab50goal'))open=!d.open;
  }
  const k=e.target.closest('[data-lab50]')?.dataset.lab50;
  if(!k||L.at!=='watch')return;
  if(L.run){
   if(k!=='correct')return;
   const q=L.run,l=q.laps,j=l.length,n=Number($('lab50Through')?.value);
   if(!j||!Number.isInteger(n)||n<=j||n>L.d/L.u||span(l,j-1)>1||cent(l[j-1])<36*L.u*(n-j+1))return;
   l.splice(j-1,0,...Array(n-j).fill(null));
   L.msg=n*L.u+'mの通過に修正しました。';
   top();passage(q);return;
  }
  if(!L.end&&['previous','best','clear'].includes(k)){
   const best=swBest(swAll()).get(event());
   if(k==='best'&&!best||k==='previous'&&last?.key!==id())return;
   typed=k==='best'?swT(best.t):'';
   plan=k==='previous'?{title:'前の実測',times:last.times.slice()}:null;
   $('lab50Time').value=typed;open=true;update();return;
  }
  if(!L.end||Date.now()<L.mute)return;
  if(k==='resume'&&finish){
   L.run=finish;finish=null;L.end=null;L.msg='最後のゴールだけを取り消しました。';undo(L.run);top();
   clearInterval(L.int);L.int=setInterval(swTick,50);hiLock(1);swDraw();swTick();
  }else if(k==='next'&&!L.end.includes(null)){
   if(!confirm('今回を履歴に保存せず、次の比較用に使いますか？'))return;
   archive();typed='';plan={title:'前の実測',times:last.times.slice()};open=true;L.msg='';swDraw();
  }else if(k==='team')saveTeam();
 });
 return {launch,lock,passage,undo,archive,day:()=>finish?.day??today(),view(){
  const coach=swGet().ro==='coach';
  const group=`<details class="lab50group" ${teamOpen[coach?'coach':'me']?'open':''}><summary>複数人を計る</summary>
  <div class="lab50pair"><button type="button" data-swim42>反復タイム表<small>何本も計る</small></button><button type="button" data-swim38>コース別ラップ<small>一斉スタート</small></button></div>
  <button type="button" data-pool="custom">チーム計時 ・ 人数とコースを指定</button></details>`;
  return '<div id="lab50" class="sec">'+(L.run?running(L.run):L.end?results(L.end):'<nav aria-label="計測方法">'+swxChips("at",SWLT,L.at)+'</nav>'+(L.at==='watch'?(coach?group+setup():setup()+group):''))+'</div>'+
   (L.run||L.end||L.at==='watch'?'':L.at==='count'?swCountHtml():mpUnlocked()?swTempoHtml():'<div class="sec">'+mpOffer("swim")+'</div>');
 }};
})();
function swTick() { const q = SWL.run, n = $("swNow"); if (!q) { clearInterval(SWL.int); return; } if (n) { const t = (Date.now() - q.at) / 1000, m = Math.floor(t / 60); n.textContent = m ? `${m}:${(Math.floor(t * 10 % 600) / 10).toFixed(1).padStart(4, "0")}` : (Math.floor(t * 10) / 10).toFixed(1); } }
function swTap(k) {
  const L = SWL, now = Date.now(); L.msg = "";
  if (k === "go") { if (!swWatch50.launch()) return; L.run = { at: now, laps: [] }; swWatch50.lock(L.run); clearInterval(L.int); L.int = setInterval(swTick, 50); hiLock(1); swDraw(); return; }
  if (k === "lap") {
    const q = L.run; if (!q) return; const t = Math.round((now - q.at) / 10) / 100, x = Math.round((t - swSum(q.laps, q.laps.length)) * 100) / 100;
    if (x / L.u < .36) { swSay("swLOut", "早すぎるので、数えませんでした。"); return; }
    q.laps.push(x); swWatch50.passage(q); return;
  }
  if (k === "beat") { const a = L.tap, l = a[a.length - 1]; if (l && now - l > 5000) a.length = 0; if (l && now - l < 250) return; a.push(now); if (a.length > 7) a.shift(); const b = $("swBeat"); if (b) b.innerHTML = swBeatHtml(); }
}
// ラップはメモに入れる。長いときは2つずつまとめる
function swLapText(l, u) { if(l.includes(null)){
 const head=u+'mごと・未計測'+l.filter(s=>s===null).length+'回 ／ 実測の通過';
 let str=head,t=0;for(let i=0;i<l.length;i++){
  if(l[i]===null)continue;
  t+=Math.round(l[i]*100);
  const row=' '+(i+1)*u+'m '+swT(t/100);
  if((str+row).length>197)return str+' …';
  str+=row;
 }
 return str;
 }
 let a = l, w = u; while (a.length > 1 && a.length % 2 === 0 && a.map(swT).join(" / ").length > 180) { a = a.filter((_, i) => i % 2 === 0).map((x, i) => x + a[i * 2 + 1]); w *= 2; } return a.length < 2 ? "" : `${w}mごと：${a.map(swT).join(" / ")}`.slice(0, 200); }

// ----- かく回数 -----
const swSfOk = e => Array.isArray(e) && Object.hasOwn(SWCNT, e[0]) && [25, 50].includes(e[1]) && Number.isInteger(e[2]) && within(e[2], 4, 200) && Number.isFinite(e[3]) && e[3] / e[1] >= .36 && e[3] / e[1] <= 8;
const SWCNT = { fr: "片手で1回と数える", ba: "片手で1回と数える", br: "1かき1けりで1回と数える", fl: "両手の1かきで1回と数える" };
const swSf = l => swSfOk(l.sf) ? l.sf.slice(0, 4) : null, swBeatSec = () => { const a = SWL.tap; return a.length < 3 ? 0 : (a[a.length - 1] - a[0]) / (a.length - 1) / 1000; };
function swBeatHtml() { const c = swBeatSec(), n = SWL.tap.length, two = !SWCYC(SWL.fs); return c ? `<div class="kpi"><div><small>1分のかき数</small><b>${Math.round(60 / c * (two ? 2 : 1))}回</b></div><div><small>1かきの時間</small><b>${(two ? c / 2 : c).toFixed(2)}秒</b></div></div>` : `<p class="note">${n ? `あと${3 - n}回押すと出ます。` : "3回押すと、かく速さが出ます。"}</p>`; }
function swCountHtml() {
  const L = SWL, two = !SWCYC(L.fs), h = logs().filter(l => l.sf && l.sf[0] === L.fs && l.sf[1] === L.fc).sort((a, b) => a.d - b.d), day = new Map(); h.forEach(l => day.set(l.d, Math.min(l.sf[2] + l.sf[3], day.get(l.d) || 1e9))); const pts = [...day], z = h.length && h[h.length - 1].sf;
  const r = z ? `<div class="sec" id="swCnt"><h2>${L.fc}m${SWST[L.fs]}</h2><div class="kpi"><div><small>1かきで進む</small><b>${(z[1] / z[2]).toFixed(2)}m</b></div><div><small>1かきの時間</small><b>${(z[3] / z[2]).toFixed(2)}秒</b></div><div><small>SWOLF</small><b>${+(z[2] + z[3]).toFixed(1)}</b></div></div><p style="margin-top:10px">SWOLFは「秒＋かいた回数」です。同じ泳ぎ・同じプールなら、小さいほど少ない力で速く進めた目安になります。</p>${pts.length > 1 ? lineChart({ id: "swolf", t: "SWOLF（下へ行くほどよい）", unit: "", dec: 1, ser: [{ n: "SWOLF", c: 1, pts }], from: pts[0][0], to: pts[pts.length - 1][0] }) : `<p class="note">2日分たまると、グラフになります。</p>`}
  <details class="term"><summary>残した回数<small>${h.length}件</small></summary>${h.slice().reverse().map(l => `<div class="nurow"><div class="nuname"><b>${l.sf[2]}回・${swT(l.sf[3])}秒</b><small>${dstr(l.d)}　SWOLF ${+(l.sf[2] + l.sf[3]).toFixed(1)}</small></div><button class="link" type="button" data-swdel="${l.id}">消す</button></div>`).join("")}</details></div>` : "";
  return `<div class="sec"><div class="play"><div class="pickone"><span>泳ぎ</span>${swxChips("fs", Object.entries(SWST).filter(x => x[0] !== "im"), L.fs)}</div><div class="pickone"><span>プール</span>${swxChips("fc", [[25, "25m"], [50, "50m"]], L.fc)}</div><h2>はしからはしまで、何回かいた？</h2><form id="swCForm" class="fields two"><label>かいた回数<input id="swCn" inputmode="numeric" autocomplete="off" maxlength="3" placeholder="18"></label><label>タイム（秒）<input id="swCs" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="20.5"></label><button class="btn main" type="submit" style="grid-column:1/-1">残す</button></form><p class="note">${SWCNT[L.fs]}。</p><p id="swCOut" aria-live="polite">${L.msg}</p></div></div>${r}
  <div class="sec"><div class="play"><h2>泳いでいる人のかく速さ</h2><p>${two ? "右手が水に入るたびに押します。" : "手が前にそろうたびに押します。"}</p><button class="btn main swtap" type="button" data-swtap="beat">かくたびに押す</button><div id="swBeat">${swBeatHtml()}</div><button class="link" type="button" data-swx="totempo:1">この速さをテンポ音にする</button></div></div>
  <div class="sec"><div class="reason"><b>かく回数は、少なければよいわけではない</b><p>トップ選手17人の200mクロールでは、2年でタイムが縮んだとき、平均ではかくテンポが上がり、1かきの距離は変わっていませんでした。回数だけでなく、タイムもいっしょに見ます。</p></div>${refBox([R.huot, R.craig])}<p class="note" style="margin-top:10px">壁をけって進んだ分も入るので、1かきの距離は実際より長めに出ます。SWOLFの「何点なら上手」という決まりは、論文で決まった数字ではありません。身長などでも変わるので、ほかの人ではなく前の自分とくらべてください。${EACH}</p></div>`;
}

// ----- テンポ音：先の音まで予約しておくので、ずれにくい -----
const SWP = { on: 0, int: 0, next: 0, q: [] };
const swTpKeep = v => { const m = swGet(); m.tp = Math.round(Math.max(.4, Math.min(3, v)) * 100) / 100; swKeep(m); return m.tp; };
function swTempoHtml() {
  const t = swGet().tp; return `<div class="sec"><div class="play swrun"><h2>音に合わせてかく</h2><b class="swbig" id="swTp">${t.toFixed(2)}秒</b><p id="swTpN">1分に${Math.round(60 / t)}回</p><div class="btns">${[[-.05, "−0.05"], [-.01, "−0.01"], [.01, "＋0.01"], [.05, "＋0.05"]].map(([v, l]) => `<button class="btn" type="button" data-swx="tp:${v}" aria-label="${l}秒">${l}</button>`).join("")}</div><button class="btn main swtap" type="button" data-swx="play:1">${SWP.on ? "音を止める" : "音を鳴らす"}</button><p id="swLOut" aria-live="polite">${SWL.msg}</p></div>
  <p class="note" style="margin-top:12px">クロールと背泳ぎは、手が水に入るたびに1回。平泳ぎとバタフライは、1かきに1回鳴ると考えて合わせます。数字が小さいほど速いテンポです。</p></div>
  <div class="sec"><h2>使い方</h2><div class="reason"><b>まず、いつもの速さを測る</b><p>「かく回数」で測った「1かきの時間」から始めて、0.01〜0.05秒ずつ変えます。</p></div><div class="reason"><b>速くしすぎると、1かきが短くなる</b><p>若い競泳選手13人の50mクロールでは、いつものテンポより5%速い音に合わせると、1かきで進む距離が短くなりました。</p></div>${refBox([R.fass23])}<div class="reason"><b>スマホは、ぬらさない・落とさない</b><p>プールサイドに置いて鳴らします。水の中では聞こえにくいです。プールの決まりを守り、まわりの人の迷惑にならない音にしてください。画面を消すと、止まることがあります。</p></div><p class="note" style="margin-top:12px">変える幅の0.01〜0.05秒は、論文で決まった数字ではありません。${EACH}</p></div>`;
}
function swBeatOn() {
  if (!SWP.on || !beep) return; const t = swGet().tp, now = beep.currentTime; if (SWP.next <= now) SWP.next = now + .05; SWP.q = SWP.q.filter(x => x[1] > now - 4);
  while (SWP.next < now + 1.6) { try { const o = beep.createOscillator(), g = beep.createGain(); g.gain.value = .25; o.frequency.value = 1320; o.connect(g); g.connect(beep.destination); o.start(SWP.next); o.stop(SWP.next + .06); SWP.q.push([o, SWP.next]); } catch (e) { return; } SWP.next += t; }
}
const swBeatCut = () => { const now = beep ? beep.currentTime : 0, last = SWP.q.filter(x => x[1] <= now).pop(); SWP.q.forEach(([o, at]) => { if (at > now) try { o.stop(0); o.disconnect(); } catch (e) {} }); SWP.q = last ? [last] : []; return last ? last[1] : 0; };
function swBeatStop() { if (!SWP.on) return; SWP.on = 0; clearInterval(SWP.int); swBeatCut(); hiLock(0); }

document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest("[data-swtap]"); if (b && e.button === 0) swTap(b.dataset.swtap); });
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  // キーボードや読み上げから押したとき（指で押した分は pointerdown で数えずみ）
  if (D.swtap) { if (e.detail === 0) swTap(D.swtap); return; }
  if (!D.swx || Date.now() < SWL.mute) return;
  const [k, v] = D.swx.split(":"), L = SWL; L.msg = "";
  if (k === "sx") { const m = swGet(); m.sx = v; swKeep(m); }
  else if (k === "at") { L.at = v; swBeatStop(); }
  else if (k === "s" || k === "fs") { L[k] = v; if (k === "fs") L.tap = []; }
  else if (["c", "d", "u", "fc"].includes(k)) L[k] = +v;
  else if (k === "undo") swWatch50.undo(L.run);
  else if (k === "quit") { if (!D.sure) { D.sure = "1"; b.textContent = "本当にやめる"; return; } L.run = null; clearInterval(L.int); hiLock(0); }
  else if (k === "again") { if(!L.end || !confirm("保存せずに設定へ戻りますか？"))return; swWatch50.archive(); }
  else if (k === "save") {
    if (!L.end) return; const t = Math.round(swSum(L.end, L.end.length) * 100) / 100, x = [L.s, L.d, L.c, t]; if (!swTmOk(x)) { swSay("swLOut", "この距離のタイムとしては合わないので、残せません。"); return; }
    if(swGet().ro==='coach'&&!confirm('このタイムを自分の記録に残しますか？ 名簿には反映されません。'))return;
    const old = swBest(swAll()).get(x.slice(0, 3).join("-")); if (!saveLogs([...logs(), { id: newId(), d: swWatch50.day(), k: "s", n: "水泳", dist: 0, t: 0, best: `${swName(x)} ${swT(t)}`, m: swLapText(L.end, L.u), tm: [x] }])) { swSay("swLOut", NOSAVE); return; }
    markDay(); swWatch50.archive(); swSel = x.slice(0, 3).join("-"); L.msg = `${old && t < old.t ? `<b>自己ベスト！ ${(old.t - t).toFixed(2)}秒更新しました。</b>` : "残しました。"}<a class="link" href="#swimtime">伸びを見る</a>`;
  }
  else if (k === "totempo") { const c = swBeatSec(); if (!c) { swSay("swCOut", ""); $("swBeat").innerHTML = `<p>先に、かくたびに3回以上押してください。</p>`; return; } if (mpUnlocked()) swTpKeep(SWCYC(L.fs) ? c : c / 2); L.at = "tempo"; }
  else if (k === "tp") { const t = swTpKeep(swGet().tp + +v); $("swTp").textContent = `${t.toFixed(2)}秒`; $("swTpN").textContent = `1分に${Math.round(60 / t)}回`; if (SWP.on) { const l = swBeatCut(); SWP.next = l ? l + t : 0; swBeatOn(); } return; }
  else if (k === "play") {
    if (SWP.on) swBeatStop();
    else { try { beep = beep || new (window.AudioContext || window.webkitAudioContext)(); beep.resume(); } catch (z) { beep = null; } if (!beep) { swSay("swLOut", "この端末では、音を鳴らせませんでした。"); return; } SWP.on = 1; SWP.next = 0; SWP.q = []; swBeatOn(); clearInterval(SWP.int); SWP.int = setInterval(swBeatOn, 200); hiLock(1); }
    b.textContent = SWP.on ? "音を止める" : "音を鳴らす"; return;
  }
  swDraw();
});
document.addEventListener("submit", e => {
  if (e.target.id !== "swCForm") return; e.preventDefault(); const L = SWL, f = i => $(i).value.normalize("NFKC").trim(), n = f("swCn"), s = f("swCs"), x = [L.fs, L.fc, /^\d+$/.test(n) ? +n : NaN, /^\d+(\.\d{1,2})?$/.test(s) ? +s : NaN];
  if (!(x[2] > 0 && x[3] > 0)) { swSay("swCOut", "回数とタイムを入れてください（例：18回、20.5秒）。"); return; }
  if (!swSfOk(x)) { swSay("swCOut", `${L.fc}mの回数とタイムとしては、合わないようです。確かめてください。`); return; }
  if (!saveLogs([...logs(), { id: newId(), d: today(), k: "s", n: "水泳", dist: 0, t: 0, best: `${L.fc}m${SWST[L.fs]} ${x[2]}回・${swT(x[3])}秒（SWOLF ${+(x[2] + x[3]).toFixed(1)}）`, m: "", sf: x }])) { swSay("swCOut", NOSAVE); return; }
  markDay(); L.msg = "残しました。"; swDraw(); L.msg = "";
});
window.addEventListener("hashchange", () => { if (location.hash !== "#swimlab") { swBeatStop(); SWL.msg = ""; } });
function lab50Visible(){
 if(location.hash!=="#swimlab"||document.hidden){
  if(SWL.run){clearInterval(SWL.int);hiLock(0)}
  if(SWP.on){swBeatStop();const b=document.querySelector('[data-swx="play:1"]');if(b)b.textContent="音を鳴らす"}
  return;
 }
 if(SWL.run){clearInterval(SWL.int);SWL.int=setInterval(swTick,50);swTick();hiLock(1)}
}
window.addEventListener("hashchange",lab50Visible);
document.addEventListener("visibilitychange",lab50Visible);
