// 身体組成の測定記録。体重・血圧・食事計画の保存先とは独立。画像は Object URL の一時表示のみ。
const composition32=(()=>{
 const key='mp-composition32-v1';
 const times=['未記入','朝','昼','夕方','夜'],states=['未記入','食事・運動の前','食後','運動後','その他'],sources=['InBody','ほかの機器'];
 const metrics=[['w','体重','kg'],['m','骨格筋量','kg'],['f','体脂肪率','%'],['a','体水分量','L']];
 const valid=x=>x&&Number.isInteger(x.d)&&x.d>=10957&&x.d<=40000&&
    Number.isFinite(x.w)&&x.w>0&&x.w<=600&&Number.isFinite(x.f)&&x.f>0&&x.f<100&&
    [x.m,x.a].every(v=>v===null||(Number.isFinite(v)&&v>0&&v<=x.w))&&
    [[x.time,times],[x.state,states],[x.source,sources]].every(([i,options])=>Number.isInteger(i)&&i>=0&&i<options.length);
 function read(){
   try{
     const raw=localStorage.getItem(key),rows=raw===null?[]:JSON.parse(raw);
     if(!Array.isArray(rows)||!rows.every(valid)||new Set(rows.map(x=>x.d)).size!==rows.length)return null;
     return rows.sort((a,b)=>b.d-a.d);
   }catch{return null}
 }
 const number=x=>Number(x.toFixed(2)).toString(),show=(v,unit)=>v===null?'未記入':number(v)+unit;
 function diff(x,y,key,unit){
   if(!y||x[key]===null||y[key]===null)return '比較なし';
   const d=Number((x[key]-y[key]).toFixed(2));
   return (d>0?'＋':'')+number(d)+(key==='f'?'ポイント':unit);
 }
 function conditions(x){return [sources[x.source],times[x.time],states[x.state]].join(' ・ ')}
 function metricsHtml(x,old){
   return '<div class="bc32grid">'+metrics.map(([k,l,u])=>'<div><small>'+l+'</small><b>'+show(x[k],u)+'</b><small>'+diff(x,old,k,u)+'</small></div>').join('')+'</div>';
 }
 // 測定に関する記録と、今日から見た大会までの日数は別の軸で扱う。
 function between(x,y){
   if(!x||!y)return '';
   const within=l=>l.d>y.d&&l.d<=x.d,all=logs().filter(within),gym=all.filter(l=>l.k==='g'),swim=all.filter(l=>l.k==='s'),races=hyLogs().filter(within);
   const active=[...gym,...swim.filter(isWork),...races],days=new Set(active.map(z=>z.d));
   const sets=gym.reduce((a,l)=>a+l.x.reduce((n,e)=>n+real(e[1]).length,0),0);
   const meters=swim.reduce((sum,l)=>sum+(l.dist||0),0);
   const details=[sets?'筋トレ '+sets+'セット（アップを除く）':'',meters?'水泳 '+yen(meters)+'m':'',races.length?'HYROX '+races.length+'件':''].filter(Boolean);
   const mass=r=>r.w*r.f/100,change=mass(x)-mass(y);
   return '<details class="bc33base"><summary>測定の間の練習と推定体脂肪量</summary>'+
    '<p>'+isoOf(y.d+1)+' ～ '+isoOf(x.d)+'</p>'+
    (days.size?'<p>練習の記録がある日は '+days.size+'日。'+details.join('、')+'。</p>':'<p>この間の練習記録はありません。</p>')+
    '<p>推定体脂肪量　'+mass(y).toFixed(1)+' → '+mass(x).toFixed(1)+' kg（'+(change>0.049999?'＋':'')+(Math.abs(change)<.05?'0.0':change.toFixed(1))+' kg）</p><small>体重 × 体脂肪率 ÷ 100。差は丸める前に計算します。測定日の運動を含みます。練習と増減の因果関係は分かりません。</small>'+
    (days.size?'<button type="button" class="chip" data-tools="day32" data-d32="'+Math.max(...days)+'">期間中の最後の記録を見る</button>':'')+'</details>';
 }
 function coach(rows,event,plan){
   const now=today(),x=rows[0],first=rows.at(-1),previous=rows[1];
   const when=event?dayOf(event.date):plan?.d,days=Number.isInteger(when)?when-now:null;
   const tools=(key,t)=>'<button type="button" class="chip" data-tools="'+key+'">'+t+'</button>';
   const same=(a,b)=>a&&b&&a.source===b.source&&a.time&&a.time===b.time&&a.state&&a.state!==4&&a.state===b.state;
   const compare=(a,b)=>metrics.filter(([k])=>a[k]!==null&&b[k]!==null).map(([k,l,u])=>l+' '+diff(a,b,k,u)).join('、');
   let what='',baseline='',action='',heading='',links='';
   if(!x)what='まずは測定日と体重・体脂肪率を残そう。数値が印刷されていない欄は空欄で大丈夫。';
   else if(x.d>now)what='測定日が未来になっています。履歴の編集で結果用紙の日付を確認してください。';
   else{
     const similar=rows.slice(1).find(a=>same(x,a));
     if(!previous)what='初回の記録です。次もできるだけ同じ機器で、同じ時間帯と食事・運動条件をそろえよう。';
     else if(!x.time||!x.state||x.state===4)what='今回は測定条件が不明です。思い出せたら、履歴の「編集」で時間帯と測定条件を追加できます。';
     else if(!similar)what='今回と同じ条件の履歴がまだありません。次は「'+times[x.time]+'・'+states[x.state]+'」を目安に、同じ機器で比べよう。';
     else{
       const n=now-x.d;
       what=(similar===previous?'前回':isoOf(similar.d))+'と同じ測定条件の記録です。'+compare(x,similar)+'。';
       if(x.m!==null&&similar.m!==null&&x.m<similar.m)what+='骨格筋量の推定値が下がっています。同じ重さでの回数や睡眠も見返そう。';
       else if(x.w<similar.w&&x.f>=similar.f)what+='体重が減っても体脂肪率は下がっていません。食事をさらに減らす前に、次の同条件の記録で傾向を見よう。';
       else if(x.f<similar.f)what+='体脂肪率の推定値が下がっています。練習の調子も保てているか、同じ種目で比べよう。';
       else what+='一度の上下に合わせて食事を変えず、同条件で傾向を見よう。';
       if(n>28)what+='表示中の測定は'+n+'日前。今の状態とは異なる可能性があります。';
     }
     if(previous&&x.m===null)what+='骨格筋量は結果用紙に同じ項目名があるときだけ入力しよう。';
     if(rows.length>=3)baseline='<details class="bc33base"><summary>初回からの変化（'+(x.d-first.d)+'日間）</summary><small>'+isoOf(first.d)+' → '+isoOf(x.d)+' ／ '+rows.length+'回測定</small><p>'+compare(x,first)+'</p><small>'+(same(x,first)?'記入した測定条件が一致しています。':'測定条件に違いか未記入があります。')+'両日に数値がある項目だけを表示します。</small></details>';
   }
   if(days===null){
     heading='今日できること';
     action='大会を目指すなら、まず日程と申込期限を確認。出場予定がなければ、練習や睡眠の記録と一緒に振り返ろう。';
     links=tools('stage','大会を選ぶ')+tools('rest','睡眠・回復');
   }else{
     heading=(event?esc(event.n):'計画の大会')+' ／ '+(days>0?'あと'+days+'日':days===0?'本日':'終了から'+(-days)+'日');
     action=days<0?'体調や睡眠、当日の気づきを振り返ろう。次の大会は、回復の様子を見ながら検討しよう。':
       days===0?'集合時刻、受付場所、競技順を確認しよう。体調が悪いときは参加を見合わせてスタッフに伝えてください。':
       days<=7?'集合時刻、当日の移動、衣装と持ち物を確認しよう。測定値に合わせた急な水分・塩分の調整は避けてください。':
       days<=28?'エントリー状況とカテゴリー、ポージングの規定を確認しよう。食事や練習を調整したいときはコーチや管理栄養士に相談を。':
       '出場条件と申込締切を確認しよう。今のうちに練習記録や睡眠と並べて見られると、コーチに経過を伝えやすくなります。';
     if(event&&days>0){
      const check=stage31.progress();
      if(check){
       const next=check.next?'次は「'+esc(check.next)+'」。':'全項目を確認済みです。主催者からの変更案内も確認しよう。';
       action='準備 '+check.done+' / '+check.total+'。'+next+(days<=7?'急な水分・塩分の調整は避けてください。':days<=28?'カテゴリーとポージング規定も確認しよう。':'今週の練習も振り返ろう。');
      }
     }
     if(event&&plan&&when!==plan.d)action+='選択中の大会と食事計画（'+isoOf(plan.d)+'）の日付が違います。計画は自動変更していません。';
     links=tools('stage','大会・準備リスト')+tools(days<=7?'rest':'week',days<=7?'睡眠・回復':'今週の記録');
   }
   return '<section class="bc33coach"><div><img src="mochi.png" width="36" height="36" alt=""><b>もちマッチョと振り返る</b></div><p>'+what+'</p>'+baseline+between(x,previous)+'<strong>'+heading+'</strong><p>'+action+'</p><div>'+links+'</div></section>';
 }
 function panel(){
   if(!mpUnlocked())return '';
   const rows=read(),x=rows?.[0];
   return '<section class="bc32panel"><div class="bc32row"><b>InBody・体組成</b><button type="button" class="btn" data-tools="composition">'+(x?'写真・履歴':'写真を読む')+'</button></div>'+
    (!rows?'<small>このブラウザでは記録を読み出せません。</small>':!x?'<small>結果用紙の写真や手入力で体組成を残し、前回と比較できます。</small>':
     '<small>'+isoOf(x.d)+' 測定</small><div class="bc32row"><span>体重 <b>'+show(x.w,'kg')+'</b></span><span>骨格筋 <b>'+show(x.m,'kg')+'</b></span><span>体脂肪 <b>'+show(x.f,'%')+'</b></span></div>')+'</section>';
 }
 function stage(P){
   const event=stage31.chosen(),when=event?dayOf(event.date):0,days=when-today();
   return '<div class="bc32stage"><small>フィジーク・ボディビル</small>'+
    '<h2>'+(event?esc(event.n):'出場の準備')+'</h2>'+
    (event?'<p>'+esc(event.date)+'　'+(days===0?'大会当日':days>0?'あと '+days+' 日':'大会から '+(-days)+' 日')+'</p>':'<p>候補を選んで、申込みや持ち物を確認できます。</p>')+
    (P&&event&&P.d!==when?'<p>現在の食事計画は '+isoOf(P.d)+' 用です。大会日を変更しても計画は変わりません。</p>':'')+
    '<div class="bc32pair"><button type="button" class="btn" data-tools="stage">'+(event?'日程・準備リスト':'大会を探す')+'</button><button type="button" data-tools="story" data-s31="contest" class="btn">大会ストーリー</button></div></div>';
 }
 function graph(rows,k){
   const pts=rows.filter(x=>x[k]!==null).reverse(),vs=pts.map(x=>x[k]);
   if(pts.length<2)return '<p>同じ項目を2回以上記録すると、推移が表示されます。</p>';
   const first=pts[0],last=pts.at(-1),min=Math.min(...vs),max=Math.max(...vs),gap=max-min;
   const coords=pts.map(x=>[12+276*(x.d-first.d)/(last.d-first.d),gap?87-74*(x[k]-min)/gap:50]);
   const unit=metrics.find(x=>x[0]===k)[2];
   return '<small>対象'+pts.length+'回　最小 '+show(min,unit)+' ／ 最大 '+show(max,unit)+'</small>'+
     '<svg aria-hidden="true" width="100%" viewBox="0 0 300 100"><path d="M12 13H288M12 50H288M12 87H288" fill="none" stroke="#c4dcd6"/><polyline points="'+coords.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#176965" stroke-width="2.6"/>'+
     coords.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4" stroke="#fff" fill="#104b4b"/>').join('')+'</svg>'+
     '<div class="bc32row"><small>'+isoOf(first.d)+'<br>'+show(first[k],unit)+'</small><small>'+isoOf(last.d)+'<br>'+show(last[k],unit)+'</small></div>'+
     '<small>横軸は日付。縦軸は測定範囲に拡大しています。</small>';
 }

 // このアプリが出力した数値と列名だけを扱う。氏名・元写真・自由記述は入れない。
 const schema='mp-composition-v1';
 const columns=['測定日','体重(kg)','骨格筋量(kg)','体脂肪率(%)','体水分量(L)','測定機器','時間帯','測定条件'];
 const pack=r=>[isoOf(r.d),r.w,r.m??'',r.f,r.a??'',sources[r.source],times[r.time],states[r.state]];
 const strictDate=s=>{const d=typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)?dayOf(s):NaN;return Number.isInteger(d)&&isoOf(d)===s?d:NaN};
 function decode(row){
  if(!Array.isArray(row)||row.length!==columns.length)throw Error('列数が異なります。');
  const n=(v,optional=false)=>{
   if(optional&&v==='')return null;
   return (typeof v==='string'||typeof v==='number')&&/^\d{1,3}(?:\.\d{1,2})?$/.test(String(v))?Number(v):NaN;
  };
  const x={d:strictDate(row[0]),w:n(row[1]),m:n(row[2],true),f:n(row[3]),a:n(row[4],true),source:sources.indexOf(row[5]),time:times.indexOf(row[6]),state:states.indexOf(row[7])};
  if(!valid(x)||x.d>today()||x.m!==null&&x.m>x.w*(1-x.f/100)+.2)throw Error('日付、測定値、単位または測定条件が不正です。');
  return x;
 }
 function transfer(container,rows,locked,commit){
  const q=k=>container.querySelector('#bc34'+k);
  const start=rows.at(-1)?.d,end=rows[0]?.d;
  container.innerHTML=`<summary>記録をファイルに保存・取り込む</summary>
   <small>測定日と数値・測定条件だけを扱います。写真は含みません。ファイルは暗号化されないため、自分だけが開ける場所に保管してください。</small>
   ${rows.length?`<div class="bc32pair"><label>保存開始日<input type="date" id="bc34From" value="${isoOf(start)}"></label><label>終了日<input type="date" id="bc34To" value="${isoOf(end)}"></label></div>
    <div class="bc32pair"><button type="button" class="btn" id="bc34Json">JSONを保存</button><button type="button" class="btn" id="bc34Csv">CSVを保存</button></div><small role="status" id="bc34Export"></small>`:''}
   <label>このアプリで書き出したファイルを選択<input type="file" id="bc34File" accept=".json,.csv,application/json,text/csv"></label><small>UTF-8形式、1MB・2,000件以内。すでにある日の記録は上書きしません。</small>
   <p role="status" id="bc34Status"></p><div id="bc34Preview"></div>`;
  function subset(){
   const a=strictDate(q('From').value),b=strictDate(q('To').value),out=rows.filter(x=>x.d>=a&&x.d<=b);
   const msg=!(a<=b)?'開始日と終了日を確認してください。':out.length>2000?'2,000件以下になるよう期間を絞ってください。':!out.length?'範囲内に記録がありません。':'';
   q('Csv').disabled=q('Json').disabled=!!msg;
   q('Export').textContent=msg||'保存対象は'+out.length+'件です。';
   return msg?[]:out.map(pack);
  }
  function download(csv){
   if(locked())return;
   const data=subset();if(!data.length)return;
   const ext=csv?'csv':'json',text=csv?'\uFEFF'+[columns,...data].map(row=>row.join(',')).join('\r\n')+'\r\n':JSON.stringify({schema,rows:data});
   const url=URL.createObjectURL(new Blob([text],{type:csv?'text/csv;charset=utf-8':'application/json'}));
   const a=document.createElement('a');a.href=url;a.download='composition-'+data.at(-1)[0]+'_'+data[0][0]+'.'+ext;
   try{a.click();q('Export').textContent=data.length+'件の保存を開始しました。ダウンロード先を確認してください。'}finally{setTimeout(()=>URL.revokeObjectURL(url),30000)}
  }
  if(rows.length){q('From').oninput=q('To').oninput=subset;subset();q('Csv').onclick=()=>download(true);q('Json').onclick=()=>download(false)}
  let seq=0;
  q('File').onchange=async e=>{
   const file=e.target.files?.[0],token=++seq;if(!file||locked())return;
   e.target.value='';const box=q('Preview'),out=q('Status');
   box.replaceChildren();out.textContent='確認しています…';
   if(file.size>1024*1024||!/\.(?:json|csv)$/i.test(file.name)){out.textContent='1MB以下のJSONまたはCSVを選んでください。';return}
   try{
    const text=(await file.text()).replace(/^\uFEFF/,'').trim();
    if(!container.isConnected||token!==seq||locked())return;
    let data;
    if(/\.csv$/i.test(file.name)){
     const lines=text.split(/\r\n?|\n/);
     if(lines.shift()!==columns.join(','))throw Error('このアプリで保存したCSVの列名と順番を確認してください。');
     data=lines.map(s=>s.split(','));
    }else{
     const obj=JSON.parse(text);if(obj?.schema!==schema)throw Error('体組成用のJSONではありません。');data=obj.rows;
    }
    if(!Array.isArray(data)||!data.length||data.length>2000)throw Error('1〜2,000件のファイルにしてください。');
    const seen=new Set(),prior=new Map(rows.map(r=>[r.d,r])),fresh=[];
    let same=0,diff=0;
    for(const [i,row] of data.entries()){
     let x;try{x=decode(row)}catch(err){throw Error((i+1)+'件目の'+err.message)}
     if(seen.has(x.d))throw Error(isoOf(x.d)+'がファイル内で重複しています。1日1件にしてください。');
     seen.add(x.d);
     const old=prior.get(x.d);
     if(!old)fresh.push(x);
     else if(JSON.stringify(pack(old))===JSON.stringify(pack(x)))same++;
     else diff++;
    }
    out.textContent='追加候補 '+fresh.length+'件。同じ記録 '+same+'件、内容の異なる記録済みの日 '+diff+'件は除外しました。';
    if(!fresh.length)return;
    box.innerHTML='<p>保存する日を選んでください。</p><button class="chip" type="button" id="bc34Toggle">全選択・解除</button><div id="bc34Picks">'+fresh.map((x,i)=>`<label><input type="checkbox" value="${i}" checked><span>${isoOf(x.d)} ・ ${x.w}kg ・ ${x.f}%<small>骨格筋量 ${show(x.m,'kg')} ・ 体水分量 ${show(x.a,'L')}<br>${conditions(x)}</small></span></label>`).join('')+'</div><button type="button" class="btn main" id="bc34Apply"></button>';
    const fields=[...box.querySelectorAll('input')],selection=()=>fields.filter(b=>b.checked).map(b=>fresh[+b.value]);
    const update=()=>{const n=selection().length;q('Apply').disabled=!n;q('Apply').textContent='選んだ'+n+'件を追加する'};
    box.onchange=update;update();
    q('Toggle').onclick=()=>{const on=fields.some(b=>!b.checked);fields.forEach(b=>b.checked=on);update()};
    q('Apply').onclick=()=>{
     if(locked()||token!==seq)return;
     const take=selection();if(!take.length)return;
     if(JSON.stringify(read())!==JSON.stringify(rows)){out.textContent='記録が更新されました。画面を開き直して取り込んでください。';return}
     commit([...rows,...take],take.length+'件を追加しました。');
    };
   }catch(err){if(token===seq&&container.isConnected)out.textContent=err instanceof SyntaxError?'JSONを読み込めません。元のファイルを確認してください。':err.message}
  };
 }


 const style45=`<style>
#stBody .bc45{color:#143f43;line-height:1.55;font-size:14px;overflow-wrap:anywhere;--bc45dark:#115e58;--bc45lite:#e6f2eb}
#stBody .bc45 [hidden],#stBody .bc45[hidden],#stBody .bc45:empty{display:none!important}
#stBody .bc45 *{box-sizing:border-box;min-width:0}
#stBody .bc45 :is(h3,p){color:#13393c;line-height:1.5;margin:4px 0 6px}
#stBody .bc45 h3{font-size:17px}
#stBody .bc45 p{font-size:13px}
#stBody .bc45 small{line-height:1.5;font-size:12px;color:#466763;margin:4px 0}
#stBody .bc45 :is(button,select){max-width:100%;min-height:43px;cursor:pointer;padding:8px 9px;border-radius:11px;margin:0;border:1px solid #c0d6d0;color:#155248;background:#fff;line-height:1.3;font-size:14px;white-space:normal;font-weight:710;touch-action:manipulation}
#stBody .bc45 select{display:block;width:100%;font-size:16px;margin:5px 0}
#stBody .bc45 :is(button,select):focus-visible{outline:3px solid #589f8d;outline-offset:2px}
#stBody .bc45 button:disabled{opacity:.55;cursor:default}
#stBody .bc45 :is(.active45,button[aria-pressed=true]){background:var(--bc45dark);color:#fff;border-color:var(--bc45dark)}
#stBody .bc45 .mini45{font-size:13px;min-height:40px;padding:6px}
#stBody .bc45 .soft45{background:var(--bc45lite);color:#14524b;border-color:transparent}
#stBody .bc45 .wide45{width:100%;margin:5px 0}
#stBody .bc45 :is(.head45,.line45,.actions45){display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#stBody .bc45 :is(.head45,.line45){justify-content:space-between}
#stBody .bc45 .head45{flex-wrap:nowrap}
#stBody .bc45 :is(.pair45,.tri45,.deck45){display:grid;gap:6px;grid-template-columns:repeat(2,minmax(0,1fr));margin:6px 0}
#stBody .bc45 .tri45{grid-template-columns:repeat(3,minmax(0,1fr))}
#stBody .bc45 .tri45 button{font-size:13px;line-height:1.4;padding:7px 2px}
#stBody .bc45 :is(.card45,.warn45,.box45,.hero45){border:1px solid #d4e3de;border-radius:15px;padding:11px;margin:9px 0;background:#fff}
#stBody .bc45 .card45{background:#f1f7f4;border-color:#d6e6df}
#stBody .bc45 .warn45{background:#fff3d7;color:#653f15;border-color:#f1e0bd}
#stBody .bc45 .warn45 small,#stBody .bc45 .warn45 p{color:#704a1e}
#stBody .bc45 .warn45:empty,#stBody .bc45 .box45:empty{display:none}
#stBody .bc45 .hero45{background:linear-gradient(140deg,#123c43,#10594f);color:#fff;border:none;padding:13px}
#stBody .bc45 .hero45 :is(small,p){color:#c6eee1}
#stBody .bc45 .hero45 strong{font-size:18px;display:block;line-height:1.5;color:#f6fff8}
#stBody .bc45 .tag45{display:inline-block;font-size:12px;font-weight:750;color:#125e4f;background:#dff5e9;line-height:1.4;padding:4px 7px;border-radius:8px;margin:2px 3px 2px 0}
#stBody .bc45 .tag45.dim45{color:#466261;background:#e8efeb}
#stBody .bc45 .tag45.hold45{color:#825119;background:#ffedc2}
#stBody .bc45 .tag45.bad45{color:#8b4025;background:#fae8de}
#stBody .bc45 .name45{font-size:13px;letter-spacing:.03em;color:#185a54;font-weight:730}
#stBody .bc45 .panel45{border:1px solid #d0e3dc;padding:9px 11px;border-radius:14px;background:#f3f8f5;margin:9px 0;scroll-margin:74px}
#stBody .bc45 details>summary{list-style:revert;min-height:36px;cursor:pointer;font-weight:760;padding:6px 0;font-size:14px}
#stBody .bc45 details[open]>summary{margin-bottom:6px}
#stBody .bc45 :is(.log45,.apply45){padding:8px 0;border-top:1px solid #d8e6e0;margin-top:6px;scroll-margin:76px}
#stBody .bc45 .note45{display:block;padding:8px 0;color:#41645f;font-size:13px}
#stBody .bc45 .measure45{display:block;font-weight:760;color:#0a6658;font-size:19px;line-height:1.45}
#stBody .bc45 .deck45>div{border-radius:13px;padding:9px;background:white;border:1px solid #d8e5e0}
#stBody .bc45 .pick45{text-align:left;width:100%;margin:5px 0;display:block;padding:9px 10px;line-height:1.5}
#stBody .bc45 .pick45 strong{font-size:17px}
#stBody .bc45 .pick45 small{font-size:12px;color:#486b64;font-weight:500}
#stBody .bc45 .pick45[aria-pressed=true]{border:2px solid #0e7466;color:#0f4d42;background:#e1f5ea;padding:8px 9px}
#stBody .bc45 .pick45[aria-pressed=true] strong::before{content:"✓　"}
#stBody .bc45 .pick45 canvas{display:block;width:auto;max-width:100%;height:auto;max-height:86px;margin:6px auto 2px;border-radius:5px}
#stBody .bc45 .check45{display:flex;align-items:center;gap:9px;margin:8px 0;padding:5px 0;cursor:pointer}
#stBody .bc45 .check45 input{appearance:auto;flex:0 0 23px;width:23px;height:23px;min-height:23px;accent-color:#0d675a;display:inline;margin:0}
#stBody .bc45 .date45{font-size:12px;display:block;letter-spacing:.03em}
#stBody .bc45 .dot45{color:#137264;font-weight:760}
#stBody .bc45 .line45 strong{font-size:16px;line-height:1.4}
#stBody .bc45 .sheet45{background:#fff;padding:10px;border:1px solid #d3e3db;border-radius:13px;margin:9px 0}
#stBody .bc45 .sheet45 .line45{padding:8px 0;border-bottom:1px solid #dfebe7}
#stBody .bc45 .sheet45 .line45:last-child{border:0}
#stBody .bc45 .sheet45 .line45:first-child{padding-top:2px}
#stBody .bc45 .score45{display:grid;grid-template-columns:minmax(0,1fr) 16px minmax(0,1fr);align-items:center;gap:4px;margin:7px 0}
#stBody .bc45 .score45>div{background:#ebf4f0;color:#133f3b;padding:8px;border-radius:10px;font-size:13px}
#stBody .bc45 .score45 b{display:block;font-size:17px}
#stBody .bc45 .score45 small{font-size:11px;margin:2px 0}
#stBody .bc45 .sheet45 details:last-child{border:0}
#stBody #bc45Review,#stBody #bc45Units,#stBody #bc45Candidates{scroll-margin-top:70px}
@media(max-width:350px){#stBody .bc45 .panel45,#stBody .bc45 .box45,#stBody .bc45 .sheet45{padding-inline:8px}#stBody .bc45 .score45 b{font-size:15px}#stBody .bc45 .score45{gap:2px}#stBody .bc45 .tri45 button{font-size:12px}#stBody .bc45 .measure45{font-size:16px}}
</style>`;

 // 数字と条件だけを残す。比較は同じ機器区分・時間帯・測定条件の組で行う。
 const fields45=[['Date','測定日',''],metrics[0],metrics[2],metrics[1],metrics[3]];
 const labels45=Object.fromEntries(fields45.map(([k,t])=>[k,t]));
 const units45=Object.fromEntries(fields45.map(([k,,u])=>[k,u]));
 const group45=x=>x?.time&&x?.state&&x.state!==4?[x.source,x.time,x.state].join('/'):null;
 const groups45=(rows,end)=>{
   const groups=new Map();
   for(const r of rows){
     if(r.d>end||r.d>today())continue;
     const key=group45(r);
     if(key){if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)}
   }
   return [...groups.values()];
 };
 const button45=(id,t,c='',v='',attrs='')=>`<button type="button" class="${c}" data-c45="${id}" data-v45="${v}" ${attrs}>${t}</button>`;
 const safe45=s=>esc(String(s??''));
 const badge45=(s,c='')=>`<span class="tag45 ${c}">${s}</span>`;
 const grid45=(v,c="pair45")=>`<div class="${c}">${v}</div>`;
 const validDay45=d=>Number.isInteger(d)&&d>=10957&&d<=today();
 const validValue45=(k,v)=>Number.isFinite(v)&&v>0&&v<=(k==='w'?600:k==='f'?99.99:600);
 const sane45=v=>String(v??'').normalize('NFKC').trim();
 const decimal45=s=>/^\d{1,3}(?:\.\d{1,2})?$/.test(s)?+s:NaN;
 const label45=(k,v)=>k==='Date'?v:show(+v,units45[k]);
 const median45=vals=>{
   if(vals.length<2)return null;
   const sorted=[...vals].sort((a,b)=>a-b),m=sorted.length>>1;
   return sorted.length%2?sorted[m]:(sorted[m-1]+sorted[m])/2;
 };


 // Compare like-for-like readings per field. Older values may come from different days.
 function compare45(root,rows,focus,locked,go,create,edit){
   if(!root)return;
   const end=Math.min(focus.d,today()),eligible=rows.filter(r=>r.d<=end);
   const groups=groups45(eligible,end),ref=group45(focus),n=eligible.filter(r=>!group45(r)).length;
   let index=groups.findIndex(g=>group45(g[0])===ref),mode=0;
   if(index<0)index=0;
   const active=()=>root.isConnected&&!locked();
   const panel=document.createElement('details');
   panel.className='panel45';panel.id='bc45ComparePanel';
   root.append(panel);
   const btn=button45,iso=r=>isoOf(r.d);
   function groupName(g){return `${conditions(g[0])}（${g.length}回）`}
   function view(){
     const group=groups[index],selected=group?.[0];
     const top=`<summary>条件をそろえて比較 ${badge45(groups.length+"通り")}</summary>
       <small>${isoOf(end)}まで。機器の区分、時間帯、食事・運動の条件がすべて一致した記録に限ります。機種や場所まで同じとは限りません。</small>`;
     const missing=n?`<details><summary>条件がそろわない記録 ${n}件</summary><small>時間帯・条件が未記入、または「その他」の記録です。覚えている場合だけ編集してください。</small>
        ${eligible.filter(r=>!group45(r)).slice(0,12).map(r=>`<div class="line45 log45"><span>${iso(r)}<small>${conditions(r)}</small></span>${btn("repair","編集","mini45",r.d)}</div>`).join("")}
        ${n>12?"<small>ここでは直近12件。それ以前の記録は下の履歴から編集できます。</small>":""}</details>`:"";
     if(!group){panel.innerHTML=top+'<p>条件のそろう測定はまだありません。</p>'+missing;return}
     panel.innerHTML=top+`<label>比較する条件<select id="bc45Group">${groups.map((g,i)=>`<option value="${i}" ${index===i?"selected":""}>${groupName(g)}</option>`).join("")}</select></label>
       <section class="hero45"><small>この条件の最新　${iso(selected)}</small><strong>${conditions(selected)}</strong>
       <small>条件一致 ${group.length}件 ／ 別の条件 ${eligible.length-group.length-n}件 ／ 未記入など ${n}件</small></section>
       ${grid45(["前の値","３回ずつ","４週間ずつ"].map((s,i)=>btn("mode",s,"",i,`aria-pressed="${i===mode}"`)).join(""),"tri45")}
       <div id="bc45Values"></div>
       ${btn("create","この条件で新しい記録へ","wide45 soft45")}
       <small>機器区分・時間帯・測定条件だけを反映。今回の数値は空欄で開きます。</small>
       ${missing}`;
     values();
   }
   function values(){
     const g=groups[index],last=g[0];
     const period=mode===2;
     const median=mode!==0;
     const info=mode===0?"この条件の最新日と、項目ごとに前の数値がある日を比べます。未記入の日を飛ばすため項目によって前の日付が違います。":
       mode===1?"各項目の記入がある日だけを数え、直近３回とその前の３回の中央値を比較。６回に満たない項目は差を出しません。":
       `${isoOf(end-55)}～${isoOf(end-28)} と ${isoOf(end-27)}～${isoOf(end)}。28日ごとの中央値を比較します。各期間で２回以上の項目だけです。`;
     const cards=metrics.map(([k,l,u])=>{
       const entries=g.filter(r=>r[k]!==null);
       const recent=period?entries.filter(r=>r.d>end-28):median?entries.slice(0,3):last[k]===null?[]:[last];
       const prior=period?entries.filter(r=>r.d<=end-28&&r.d>end-56):median?entries.slice(3,6):entries.filter(r=>r.d<last.d).slice(0,1);
       const val=xs=>median?(xs.length>=(period?2:3)?median45(xs.map(r=>r[k])):null):xs[0]?.[k]??null;
       const a=val(prior),b=val(recent),both=a!==null&&b!==null;
       const date=(xs,old)=>median?(old?"前":"直近")+" "+xs.length+"回":xs.length?iso(xs[0]):old?"前の値なし":"最新に未記入";
       // 入力は小数２桁、偶数件の中央値は３桁になることがある。
       const pretty=v=>Number(v.toFixed(3));
       const format=v=>v===null?"—":pretty(v)+u;
       const delta=both?pretty(b-a):null;
       const deltaText=both?(delta>0?"＋":"")+delta+(k==="f"?"ポイント":u):"";
       const days=both&&!median?last.d-prior[0].d:0;
       const history=(arr,name)=>arr.length?`<small>${name}</small>`+arr.map(r=>`<div class="line45"><span>${iso(r)}</span><b>${show(r[k],u)}</b></div>`).join(""):"";
       const values=history(prior,"前の期間")+history(recent,"直近の期間");
       return `<section class="box45">
         <div class="head45"><b>${l}</b>${both?badge45(deltaText):badge45("比較保留","dim45")}</div>
         <div class="score45"><div><small>${date(prior,true)}</small><b>${format(a)}</b></div>
         <span>→</span><div><small>${date(recent,false)}</small><b>${format(b)}</b></div></div>
         ${days?btn("pair",`${days}日間の２日を開く`,"wide45 mini45",prior[0].d):""}
         ${median&&values?`<details><summary>計算の対象日を確認</summary>${values}</details>`:""}
         ${entries.length<g.length?`<small>この条件で未記入 ${g.length-entries.length}件</small>`:""}
       </section>`;
     }).join("");
     panel.querySelector("#bc45Values").innerHTML=`<p>${info}</p>${cards}${median?"<small>中央値は値を小さい順に並べた中央の値。偶数件は中央２件の平均です。小数第３位まで表示し、差は丸める前に計算します。</small>":""}`;
   }
   panel.onchange=e=>{
     if(e.target.id!=="bc45Group"||!active())return;
     index=+e.target.value;view();
   };
   panel.onclick=e=>{
     const b=e.target.closest("[data-c45]");if(!b||!active())return;
     const a=b.dataset.c45,v=+b.dataset.v45;
     if(a==="mode"){
       mode=v;panel.querySelectorAll('[data-c45="mode"]').forEach(z=>z.setAttribute("aria-pressed",+z.dataset.v45===mode));values();
     }else if(a==="pair")go(groups[index][0].d,v);
     else if(a==="create")create(groups[index][0]);
     else if(a==="repair"){const target=eligible.find(r=>r.d===v);if(target)edit(target)}
   };
   view();
 }

 // 補助候補は行ごとに同じ読取器で検査。氏名など他の文字は保持しない。
 function text45(raw){
   const items=[],bad=[];
   if(!window.scan33?.parse)return {items,bad};
   const marker=/(?:[\t|｜;；,，、]|\s{2,})\s*(?=(?:体重|体脂肪率|骨格筋量|体水分量|測定日|検査日|体脂肪量|筋肉量|Weight\b|Body\s*Weight\b|PBF\b|SMM\b|TBW\b|Test\s*Date\b))/i;
   const parts=raw.slice(0,4500).normalize("NFKC").split(/\r\n?|\n/).flatMap((r,i)=>r.split(marker).map(s=>({s:s.trim(),i:i+1}))).filter(p=>p.s);
   for(let j=0;j<parts.length;j++){
     let {s,i}=parts[j];
     const adjacent=parts[j+1]?.s||"";
     if(/^(?:体重|体脂肪率|骨格筋量|体水分量|Weight|SMM|PBF|TBW)(?:\s*\(\s*(?:kg|%|L)\s*\))?\s*:?$/i.test(s)&&/^\d{1,3}(?:[.,]\d{1,2})?\s*(?:kg|%|L)$/i.test(adjacent)){
       s+=" "+adjacent;j++;
     }
     const p=window.scan33.parse([s]);
     for(const [k,val] of Object.entries(p.hits)){
       if(!labels45[k])continue;
       const unit=k==="Date"||/(?:kg|%|(?:\d|\() *L\b|リットル|キロ)/i.test(s);
       const label=s.match(/^(?:SMM|PBF|TBW|Body\s*Weight|Weight|Test\s*Date|検査日時?|測定日時?|体水分量?|体重|体脂肪率|骨格筋量)/i)?.[0]||labels45[k];
       items.push({k,v:val.value,label:"文字 "+i+"行目・"+label,unit});
     }
     for(const t of p.issues)bad.push(`${i}行目　${t}の${t==="測定日"?"日付":"単位・桁・数字の個数"}を確認`);
     if(/^体脂肪量/.test(s))bad.push(`${i}行目　体脂肪量は体脂肪率に使えません`);
     if(/^筋肉量/.test(s))bad.push(`${i}行目　筋肉量は骨格筋量に使えません`);
   }
   return {items,bad};
 }
 function guard45(body,get,rows,prior,locked,openEdit){
   const form=get('Form'),q=k=>body.querySelector('#bc45'+k),scan=k=>body.querySelector('#s33'+k);
   const board=q("Candidates"),review=q("Review"),setup=q("Setup"),btn=button45;
   let active=true,observer=null,round=0,readUsed=false,mode='',picks=[],notes=[],last=[],fill={},limited=false;
   const selected=new Map(),seen=new WeakSet();
   let legacyBefore=null,legacyUndo=[],jump=null;
   const available=()=>active&&form.isConnected&&get('Form')===form&&!locked();
   const inputs=()=>Object.fromEntries([...fields45.map(([k])=>k),'source','time','state'].map(k=>[k,get(k).value]));
   const move=el=>el?.scrollIntoView({block:'center'});
   function erase(){
     board.hidden=true;board.replaceChildren();jump?.remove();jump=null;legacyBefore=null;legacyUndo=[];
     for(const p of picks)if(p.strip)p.strip.width=p.strip.height=0;
     selected.clear();picks=[];notes=[];last=[];round=0;limited=false;mode="";
   }
   function add(p){
     const {k,v}=p;
     if(k==="Date"?!validDay45(strictDate(v)):!validValue45(k,decimal45(v)))return;
     const found=picks.find(r=>r.k===k&&r.v===v);
     if(found){found.count++;found.unit=found.unit||p.unit;return}
     if(picks.filter(r=>r.k===k).length>=4){limited=true;return}
     const r={k,v,unit:p.unit,label:p.label,count:1};
     if(p.strip?.width&&p.strip?.height){
       const c=document.createElement("canvas"),ratio=Math.min(1,360/p.strip.width,80/p.strip.height);
       c.width=Math.max(1,Math.round(p.strip.width*ratio));c.height=Math.max(1,Math.round(p.strip.height*ratio));
       c.setAttribute("aria-label",labels45[k]+"の読取箇所");
       c.getContext("2d").drawImage(p.strip,0,0,c.width,c.height);r.strip=c;
     }
     picks.push(r);
   }
   function harvest(text){
     if(!available())return;
     const nodes=[...scan("result").querySelectorAll(".s33pick input")].filter(n=>!seen.has(n));
     if(!nodes.length&&!text)return;
     for(const n of nodes)seen.add(n);
     if(text){
       erase();mode="文字";
       const parsed=text45(text);parsed.items.forEach(add);notes=parsed.bad;
     }else{
       if(mode!=="写真")erase();mode="写真";round++;
     }
     for(const n of nodes){
       const k=n.id.slice(7),card=n.closest(".s33pick"),v=card.querySelector("strong")?.textContent.trim().split(/\s+/)[0];
       if(!labels45[k]||!v)continue;
       if(!text)add({k,v,label:`写真 ${round}回目`,unit:false,strip:card.querySelector("canvas")});
       const options=picks.filter(p=>p.k===k);
       if(options.length>1||k==="Date"&&v!==get(k).value||text&&!options.some(p=>p.v===v&&p.unit))n.checked=false;
     }
     selected.clear();confirmed="";
     jump?.remove();
     const multi=fields45.some(([k])=>picks.filter(p=>p.k===k).length>1);
     draw("",multi||!!notes.length||round>1);
     if(!board.hidden&&(multi||notes.length||round>1||picks.some(p=>p.k==="Date"&&get(p.k).value!==p.v))){
       jump=document.createElement("div");jump.className="bc45";
       jump.innerHTML=btn("board",`${multi?"複数候補あり　":""}行ごとに照合する　↓`,"wide45 soft45");
       scan("result").before(jump);
     }
     update();
   }
   function draw(msg="",expand=null){
     const count=picks.length;
     if(!count&&!notes.length){board.hidden=true;return}
     const open=expand??!!board.querySelector("details")?.open;
     board.hidden=false;
     const blocks=fields45.map(([k,t])=>{
       const options=picks.filter(p=>p.k===k);
       if(!options.length)return "";
       const current=sane45(get(k).value);
       const existing=current&&k!=="Date"&&Number.isFinite(decimal45(current))?current+units45[k]:current;
       return `<div class="log45" data-opt45="${k}"><div class="line45"><b>${t}</b>${options.length>1?badge45("候補 "+options.length+"件","hold45"):""}</div>
         <small>入力欄　${existing?safe45(existing):"未記入"}</small>
         ${options.map(p=>{
           const idx=picks.indexOf(p),on=selected.get(k)?.p===p;
           const repeat=p.count>1?` ／ 同じ値 ${p.count}回`:"";
           const unit=p.unit||k==="Date"?"":badge45(mode==="写真"?"単位を照合":"単位を確認","hold45");
           return btn("pick",`<div class="line45"><strong>${label45(k,p.v)}</strong>${unit}</div><small>${safe45(p.label)}${repeat}</small>`, "pick45",idx,`aria-pressed="${on}"`);
         }).join("")}</div>`;
     }).join("");
     const warn=notes.length?`<div class="warn45"><b>候補外の行</b>${notes.slice(0,6).map(s=>`<p>${safe45(s)}</p>`).join("")}${notes.length>6?`ほか ${notes.length-6}行`:""}</div>`:"";
     board.innerHTML=`<details class="panel45" ${open?"open":""}><summary>項目ごとに候補を比べる ${badge45(count+"件")}</summary>
       <small>${mode==="写真"?"同じ写真を範囲を変えて読み直すと、前の候補もここに残ります。":"同じ項目が複数行ある場合も、値を１つずつ選べます。"}用紙の今回の値と単位を確認してください。</small>
       ${warn}${limited?'<p>各項目の先頭４候補まで。必要な行だけでやり直すか、手入力してください。</p>':""}${blocks}
       <div class="apply45">${count?btn("use",`選んだ ${selected.size} 項目を反映`,"wide45 active45","",selected.size?"":"disabled"):""}
       ${last.length?btn("back","直前の候補反映を取り消す","wide45"):""}
       <p role="status">${safe45(msg)}</p>
       ${btn("erase","文字と候補を消す","wide45 mini45")}
       <small>反映だけでは保存されません。候補は画面を閉じると消えます。</small></div></details>`;
     picks.forEach((p,i)=>{if(p.strip)board.querySelector(`[data-v45="${i}"]`)?.append(p.strip)});
   }
   function apply(undo){
     let changed=[],skipped=0;
     const list=undo?last.map(([k,a,b,prev])=>[k,b,a,prev]):[...selected].map(([k,z])=>[k,z.old,z.p.v,fill[k]]);
     for(const [k,a,b,prev] of list){
       if(get(k).value!==a){skipped++;continue}
       if(a===b)continue;
       get(k).value=b;changed.push([k,a,b,prev]);
       if(!undo)fill[k]=b;else if(prev)fill[k]=prev;else delete fill[k];
     }
     selected.clear();
     if(!undo&&changed.length){
       // 古い一括候補は選択状態を解き、入力済みの数値を守る。
       scan("result")?.querySelectorAll(".s33pick input").forEach(n=>n.checked=false);
       if(scan("text"))scan("text").value="";
     }
     if(undo||changed.length){last=undo?[]:changed;confirmed=""}
     readUsed=Object.keys(fill).length>0;
     update();get("Status").textContent="";
     draw(`${changed.length}項目を${undo?"戻しました":"反映しました"}。${skipped?skipped+"項目は後からの変更を残しました。":""}まだ保存していません。`,true);
     move(board.querySelector('.apply45'));
   }
   let fix={},groups=[],dup=null,confirmed="",need=false,signature="",lastDate=null;
   const completeKey=()=>JSON.stringify(inputs());
   function inspect(inputs,earlier,exact){
     const warnings=[],suggestions=[],values={},cards=[];
     fix={};
     for(const [k,l,u] of metrics){
       const raw=sane45(inputs[k]);
       const found=raw.match(/^(\d{1,3}(?:[.,]\d{1,2})?)\s*(kg|%|l)?$/i);
       const v=decimal45(raw);
       const parsed=found?+found[1].replace(",","."):NaN;
       const expected=found&&(!found[2]||found[2].toLowerCase()===u.toLowerCase());
       const prev=exact.find(x=>x[k]!==null),ref=prev||earlier.find(x=>x[k]!==null);
       const good=validValue45(k,v);
       values[k]=good?v:null;
       if(!raw&&prior?.[k]!=null)warnings.push(`${l}の元の値 ${show(prior[k],u)} は空欄に変わります。`);
       if(!raw&&!prior)continue;
       let problem="";
       if(raw&&!good){
         if(expected&&validValue45(k,parsed)){fix[k]=String(parsed);problem=`${l}　単位を外して小数点を確認`;}
         else problem=`${l}　${u} の数値だけを小数２桁までで入力`;
       }
       if(raw&&found&&!expected)problem=`${l} の単位は ${u} です。別の欄の数値でないか確認してください。`;
       if(ref&&expected&&Number.isFinite(v)&&v>0&&(v>=ref[k]*5||v*5<=ref[k])){
         const shifted=v>ref[k]?v/10:v*10;
         if(validValue45(k,shifted)&&Math.abs(shifted-+shifted.toFixed(2))<1e-8&&Math.abs(shifted-ref[k])<=ref[k]*.25){
           problem=`${l}　${isoOf(ref.d)} は ${show(ref[k],u)}。小数点の位置を照合してください。`;
           fix[k]=number(shifted);
         }
         warnings.push(`${l} の桁を確認。${isoOf(ref.d)} の ${show(ref[k],u)} と５倍以上の開きがあります。`);
       }
       if(problem)suggestions.push(`<div class="log45"><p>${safe45(problem)}</p>${fix[k]?btn("correct",`${l}を ${safe45(fix[k])}${u} に直す`,"wide45",k):btn("field",`${l}の欄に戻る`,"mini45",k)}</div>`);
       let source=fill[k]===raw?"読取から":fill[k]?"反映後に修正":"";
       const edited=prior&&(prior[k]!==values[k]||!good&&!!raw);
       const old=edited?`<small>編集前 ${show(prior[k],u)} → </small>`:"";
       cards.push(`<div class="line45"><div><b>${l}</b> ${source?badge45(source,"dim45"):""}<div>${old}<strong>${good?show(v,u):raw?"要確認":"未記入"}</strong></div>
         ${prev&&good?`<small>${isoOf(prev.d)}　${show(prev[k],u)} ／ ${diff(values,prev,k,u)}</small>`:""}</div>
         <div class="actions45">${btn("field","直す","mini45",k,`aria-label="${l}を直す"`)}
           ${edited?btn("restore","編集前に戻す","mini45",k,`aria-label="${l}を編集前に戻す"`):""}</div></div>`);
     }
     if(values.w!==null){
       for(const k of ['m','a'])if(values[k]>values.w)suggestions.push(`<p>${labels45[k]} が体重を超えています。桁と単位を確認してください。</p>`);
       if(values.f!==null&&values.m!==null&&values.m<=values.w&&values.m>values.w*(1-values.f/100)+.2)suggestions.push(`<p>体重・体脂肪率と骨格筋量の組み合わせを用紙で確認してください。</p>`);
     }
     q("Units").innerHTML=suggestions.length?`<div class="warn45"><b>用紙と数字を照合</b>${suggestions.join("")}<small>単位の換算や自動の変更は行いません。</small></div>`:"";
     return {warnings,cards,values};
   }
   function update(){
     if(!active||!form.isConnected)return;
     const x=inputs(),date=strictDate(x.Date),ok=validDay45(date);
     signature=JSON.stringify(x);
     if(signature!==confirmed)confirmed="";
     const earlier=ok?rows.filter(r=>r.d<date&&r.d!==prior?.d):[];
     dup=rows.find(r=>r.d===date&&r.d!==prior?.d);
     const tag=group45({source:+x.source,time:+x.time,state:+x.state});
     const exact=tag?earlier.filter(r=>group45(r)===tag):[];
     groups=groups45(earlier,date);
     if(x.Date!==lastDate){
       lastDate=x.Date;
       setup.innerHTML=groups.length?`<details class="panel45"><summary>使った条件から選ぶ　${groups.length}通り</summary><small>測定日より前の記録から、条件だけを再利用します。</small>
         ${groups.map((g,i)=>btn("group",`<b>${conditions(g[0])}</b><br><small>${isoOf(g[0].d)}までに ${g.length}回</small>`,"pick45",i)).join("")}</details>`:"";
     }
     setup.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",tag===group45(groups[+b.dataset.v45][0])));
     const {warnings,cards,values}=inspect(x,earlier,exact);
     const problems=[];
     if(!ok)problems.push("2000年以降、今日までの測定日を選んでください。");
     if(dup)problems.push(`${x.Date} は記録済み。新しい値では上書きしません。`);
     if(prior&&ok&&date!==prior.d)warnings.push(`${isoOf(prior.d)} の記録を ${x.Date} へ移します。`);
     const dates=picks.filter(p=>p.k==="Date").map(p=>p.v);
     if(dates.length&&!dates.includes(x.Date))warnings.push(`読取候補の日付 ${dates.join(" ／ ")} と異なります。`);
     else if(dates.length>1)warnings.push("日付の候補が複数あります。今回の測定日を確認してください。");
     else if(readUsed&&!dates.length)warnings.push("用紙の日付と、入力欄の測定日を確認してください。");
     const same=readUsed&&ok&&metrics.filter(([k])=>values[k]!==null).length>=3?
       rows.find(r=>r.d!==date&&r.d!==prior?.d&&Math.abs(date-r.d)<=31&&metrics.every(([k])=>values[k]===r[k])):null;
     if(same)warnings.push(`${isoOf(same.d)} と全項目が同じです。同じ用紙を別の日に登録していないか確認してください。`);
     const invalidDate=!ok||dup||dates.length&&!dates.includes(x.Date);
     q("Day").innerHTML=!invalidDate?"":`<div class="warn45">
       ${dup?`<p><b>この日は記録済み</b>　${show(dup.w,"kg")}・${show(dup.f,"%")}</p>${btn("duplicate","保存済みの記録を開く","wide45 mini45")}`:""}
       ${!ok?`<p>${problems[0]}</p>`:""}
       ${dates.length&&!dates.includes(x.Date)?`<p>候補の日付　${dates.join(" ／ ")}</p>${btn("board","今回の測定日を候補から選ぶ","wide45 mini45")}`:""}
     </div>`;
     const latest=earlier[0];
     const overview=!tag?"時間帯と条件を選ぶと、過去の同じ条件と比較できます。「その他」は比較対象外です。":
       exact.length?`同じ条件で前に記録した日　${isoOf(exact[0].d)}（${date-exact[0].d}日前）`:"同じ区分・時間帯・条件の過去記録はありません。";
     const mismatch=latest&&tag&&group45(latest)!==tag?[["source","機器区分"],["time","時間帯"],["state","条件"]].filter(([k])=>+x[k]!==latest[k]).map(([,l])=>l).join("・"):"";
     need=readUsed||warnings.length>0;
     const expanded=problems.length||need||review.querySelector("details")?.open;
     const notes=[...problems,...warnings];
     review.innerHTML=`<details class="panel45" ${expanded?"open":""}><summary>保存前の照合 ${need?badge45("要確認","hold45"):tag?badge45("同条件 "+exact.length+"回"):""}</summary>
       <div class="hero45"><small>今回の測定日</small><strong>${ok?x.Date:"日付を確認"}</strong><p>${conditions(x)}</p></div>
       ${notes.length?`<div class="warn45">${notes.map(s=>`<p>${safe45(s)}</p>`).join("")}
         ${!ok||dup||dates.length||readUsed||prior&&date!==prior.d?btn("field","日付に戻る","mini45","Date"):""} ${dup?btn("duplicate","保存済みの値を編集","mini45"):""}</div>`:""}
       <p>${overview}</p>
       ${mismatch?`<small>直前の ${isoOf(latest.d)} は ${mismatch} が異なるため、差の比較から除外しました。</small>`:""}
       ${cards.length?`<div class="sheet45">${cards.join("")}</div>`:""}
       ${exact.length?'<small>項目ごとに値のある直近の同条件記録を使用。機器の区分が同じでも、機種が違う場合があります。</small>':""}
       ${need?`<label class="check45"><input type="checkbox" id="bc45Check" ${confirmed===signature?"checked":""}><span>測定日・項目・数値と単位を照合しました</span></label>`:""}</details>`;
   }
   function verify(){
     update();
     if(need&&(!confirmed||completeKey()!==confirmed)){
       get("Status").textContent="まだ保存していません。「保存前の照合」で内容を確認してチェックしてください。";
       q("Check")?.focus({preventScroll:true});move(q("Check"));return false;
     }
     return true;
   }
   function act(e){
     const b=e.target.closest("[data-c45]");
     if(!b||!available())return;
     const a=b.dataset.c45,v=b.dataset.v45;
     if(a==="pick"){
       const p=picks[+v];if(!p)return;
       if(selected.get(p.k)?.p===p)selected.delete(p.k);
       else selected.set(p.k,{p,old:get(p.k).value});
       draw();board.querySelector(`[data-v45="${v}"]`)?.focus({preventScroll:true});
     }else if(a==="board"){
       const details=board.querySelector("details");
       if(details){details.open=true;details.scrollIntoView({block:"start"})}
     }else if(a==="restore"&&prior&&Object.hasOwn(prior,v)){
       get(v).value=prior[v]??"";delete fill[v];
       readUsed=Object.keys(fill).length>0;changed();
     }else if(a==="use"||a==="back")apply(a==="back");
     else if(a==="erase")body.querySelector("#s34Clear")?.click();
     else if(a==="field"){const el=get(v);el.focus({preventScroll:true});move(el)}
     else if(a==="correct"&&fix[v]){
       get(v).value=fix[v];changed();move(get(v));
     }else if(a==="group"){
       const row=groups[+v]?.[0];if(!row)return;
       for(const k of ["source","time","state"])get(k).value=row[k];
       setup.querySelector("details").open=false;
       changed();get("Status").textContent="条件のみ反映しました。今回の測定条件と合うか確認してください。";
     }else if(a==="duplicate"&&dup){
       if(confirm("現在の入力・写真・候補を破棄し、保存済みの "+isoOf(dup.d)+" を開きますか？"))openEdit(dup);
     }
   }
   function changed(){
     get("Status").textContent="";
     if(picks.length)draw();
     update();
   }
   function onInput(e){
     if(e.target.id==="bc45Check"){
       if(available())confirmed=e.target.checked&&signature===completeKey()?signature:"";
     }else if(/^bc32(?:Date|w|f|a|m|source|time|state)$/.test(e.target.id)&&available())changed();
   }
   function clear(){
     observer?.disconnect();observer=null;
     if(scan("text"))scan("text").value="";
     erase();
   }
   function stop(){
     active=false;clear();
     form.removeEventListener("click",act);
     form.removeEventListener("input",onInput);
     form.removeEventListener("change",onInput);
   }
   function attach(photo){
     const target=scan("result");
     if(!target){update();return}
     observer?.disconnect();
     scan("parse").addEventListener("click",()=>{
       if(!available())return;
       const text=scan("text").value;
       if(text.trim())harvest(text);
     });
     body.querySelector("#s34Clear").addEventListener("click",()=>{
       if(!available())return;
       erase();update();
     });
     // 既存の一括反映とその取消しでも、実際に値が変わった項目だけ出典を付ける。
     target.addEventListener("click",e=>{
       if(available()&&e.target.id==="s33apply")legacyBefore=inputs();
     },true);
     target.addEventListener("click",e=>{
       if(!available())return;
       if(e.target.id==="s33apply"&&legacyBefore&&body.querySelector("#s34Undo")){
         legacyUndo=[];
         for(const [k] of fields45){
           if(get(k).value===legacyBefore[k])continue;
           legacyUndo.push([k,legacyBefore[k],fill[k]]);
           fill[k]=get(k).value;
         }
         legacyBefore=null;
       }else if(e.target.id==="s34Undo"){
         for(const [k,old,prev] of legacyUndo)if(get(k).value===old){
           if(prev)fill[k]=prev;else delete fill[k];
         }
         legacyUndo=[];
       }else return;
       readUsed=Object.keys(fill).length>0;confirmed="";
       update();
     });
     if(photo){
       observer=new MutationObserver(()=>harvest());
       observer.observe(target,{childList:true});
     }
     update();
   }
   form.addEventListener("click",act);
   form.addEventListener("input",onInput);
   form.addEventListener("change",onInput);
   update();
   return {clear,stop,attach,update,verify};
 }
 function open(body,dispose){
   let assist45=null;
   let url='',metric='w',initial='',editing=null,undo=null,range='12',filter='any';
   const get=k=>body.querySelector('#bc32'+k);
   function clearImage(){
     assist45?.clear();
     window.scan33?.stop(body);
     if(url)URL.revokeObjectURL(url);
     url='';
     if(get('Img')){get('Img').removeAttribute('src');get('Photo').hidden=true;get('File').value='';body.querySelector('#bc33Camera').value=''}
   }
   const release45=()=>{assist45?.stop();assist45=null;clearImage()};
   dispose(release45);
   const locked=()=>{if(mpUnlocked())return false;release45();body.innerHTML=mpOffer('body');return true};
   function render(note='',at=null,ref=null){
     if(locked())return;
     release45();editing=null;
     const rows=read();
     if(!rows){body.innerHTML='<p>記録を読み込めないため、新しいデータによる上書きを止めました。ブラウザの保存設定を確認してください。</p>';return}
     const offset=Math.max(0,rows.findIndex(r=>r.d===at)),shown=rows.slice(offset);
     const x=shown[0],past=shown.slice(1),similar=r=>r.source===x.source&&r.time&&x.time===r.time&&r.state&&r.state!==4&&r.state===x.state;
     const y=past.find(r=>r.d===ref)||past[0],contest=stage31.chosen(),p=prepOf(),target=contest?dayOf(contest.date):p?.d;
     function commit(next,msg,focus=null){
      if(locked())return;
      if(JSON.stringify(read())!==JSON.stringify(rows))return render('別画面からの変更を保護しました。内容を確認してください。');
      if(!keep(key,next))return render('保存できませんでした。');
      undo={before:rows,after:JSON.stringify(read())};
      refresh();render(msg,focus);
     }
     const reference=target&&x?target-x.d:null;
     const label=reference===null?'':(contest?'選択中の大会':'計画の大会')+'（'+isoOf(target)+'）'+(reference===0?'当日の測定':Math.abs(reference)+'日'+(reference>0?'前':'後')+'の測定');
     const caution=y&&(!x.time||!x.state||x.state===4||x.time!==y.time||x.state!==y.state||x.source!==y.source);
     body.innerHTML=`<div class="bc32">
       ${style45}<h2>InBody・体組成</h2>
       <div role="status">${esc(note)}</div>
       ${undo?'<button type="button" class="chip" id="bc34Undo">直前の変更を取り消す</button>':''}
       <button id="bc32New" type="button" class="btn main">＋ 写真・手入力で記録</button>${pose35.links(x?.d)}\n       <details id="bc34Transfer"></details>
       ${!x?coach(rows,contest,p):`
       ${rows.length>1?'<label>比較する測定日<select id="bc32Focus">'+rows.map((r,i)=>'<option value="'+r.d+'"'+(i===offset?' selected':'')+'>'+isoOf(r.d)+(i===0?'（最新）':'')+'</option>').join('')+'</select></label>':'<h3>'+isoOf(x.d)+' の測定</h3>'}
       <small>${conditions(x)}<br>${label}</small>
       ${past.length>1?'<label>差を比べる相手<select id="bc34Base">'+past.map((r,j)=>'<option value="'+r.d+'"'+(r.d===y.d?' selected':'')+'>'+isoOf(r.d)+(j===0?' ・ 前回':'')+(similar(r)?' ・ 同条件':'')+'</option>').join('')+'</select></label>':''}
       <p>${y?isoOf(y.d)+' との差（'+(x.d-y.d)+'日間）':'次回から前回との差を表示します。'}</p>
       ${metricsHtml(x,y)}
       <div class="bc45" id="bc45Compare"></div>
       ${y&&y!==past[0]?'<small>以下の自動振り返りは直前の測定に基づきます。</small>'+between(x,y):''}
       ${caution?'<p class="bc32warn">機器の種類・時間帯・測定条件に違いか未記入があります。表示した差は参考値です。</p>':''}
       ${coach(shown,contest,p)}
       <small>水分や直前の食事で推定値は変わります。短期間の増減だけで筋肉や脂肪の増減は判断できません。</small>
       <label>推移を確認<select id="bc32Metric">${metrics.map(([k,l,u])=>'<option value="'+k+'"'+(k===metric?' selected':'')+'>'+l+'（'+u+'）</option>').join('')}</select></label>
       <div class="bc32pair"><label>表示範囲<select id="bc34Period"><option value="12">直近12回</option><option value="90">90日間</option><option value="365">1年間</option><option value="all">全期間</option></select></label><label>絞り込み<select id="bc34Filter"><option value="any">すべて</option><option value="device">同じ機器区分</option><option value="same">同じ測定条件</option></select></label></div>
       <small>選んだ測定日までの記録を使用します。</small><div id="bc32Graph"></div>
       <h3>履歴・編集（${rows.length}件）</h3>
       ${rows.map((r,i)=>'<details><summary>'+isoOf(r.d)+'　'+show(r.w,'kg')+'　'+show(r.f,'%')+'</summary><small>'+conditions(r)+'</small><p>骨格筋量 '+show(r.m,'kg')+' ／ 体水分量 '+show(r.a,'L')+'</p><div class="bc32pair"><button class="btn" data-bc32edit="'+i+'">編集</button><button class="btn" data-bc32del="'+i+'">削除</button></div></details>').join('')}`}

       <details><summary>測定条件と結果用紙の読み方</summary>
       <p>できるだけ同じ機器・時間帯・食事や運動との間隔で比べましょう。水分を調整して数値を合わせる必要はありません。</p>
       <p>「筋肉量」と「骨格筋量」は別の項目です。結果用紙に該当する欄がない場合は空欄にします。</p>
       <a class="link" href="https://www.inbody.co.jp/notes-of-measurement2/" target="_blank" rel="noopener noreferrer">InBody公式｜測定条件 ↗</a><br>
       <a class="link" href="https://inbody.co.jp/result-sheet-interpretation/" target="_blank" rel="noopener noreferrer">InBody公式｜結果用紙の見方 ↗</a><br>
       <a class="link" href="https://pubmed.ncbi.nlm.nih.gov/38218750/" target="_blank" rel="noopener noreferrer">競技前の栄養・水分操作に関する総説 ↗</a></details>
       <p class="note">診断や減量指示には使えません。入力した測定値はこのブラウザ専用です。日々の体重・血圧、食事目標とは別に記録し、引き継ぎコードには含みません。</p>
       <a class="btn" href="#prep">大会の準備へ</a>
     </div>`;
     get('New').onclick=()=>form(rows,null);
     if(get('Focus'))get('Focus').onchange=e=>render('',+e.target.value);
     transfer(body.querySelector('#bc34Transfer'),rows,locked,commit);
     const el=id=>body.querySelector('#bc34'+id);
     if(el('Base'))el('Base').onchange=e=>render('',x.d,+e.target.value);
     if(el('Undo'))el('Undo').onclick=()=>{
       if(locked()||!undo)return;
       if(undo.after!==JSON.stringify(read())){undo=null;render('別の変更があったため取り消しを止めました。');return}
       if(!keep(key,undo.before))return render('取り消しに失敗しました。');
       undo=null;refresh();render('変更を取り消しました。');
     };
     if(x){
      compare45(body.querySelector('#bc45Compare'),rows,x,locked,(a,b)=>render('',a,b),r=>form(rows,null,r),r=>form(rows,r));
      el('Period').value=range;el('Filter').value=filter;
      const plot=()=>{
       metric=get('Metric').value;range=el('Period').value;filter=el('Filter').value;
       let chosen=shown.filter(r=>r[metric]!==null&&(filter==='any'||(filter==='device'?r.source===x.source:similar(r))));
       if(range==='12')chosen=chosen.slice(0,12);else if(range!=='all')chosen=chosen.filter(r=>r.d>x.d-Number(range));
       get('Graph').innerHTML=filter==='same'&&!similar(x)?'<p>選んだ日に時間帯・測定条件を記入すると、同じ条件で絞り込めます。</p>':graph(chosen,metric);
      };
      get('Metric').onchange=el('Period').onchange=el('Filter').onchange=plot;plot();
     }
     body.querySelectorAll('[data-bc32edit]').forEach(b=>b.onclick=()=>form(rows,rows[+b.dataset.bc32edit]));
     body.querySelectorAll('[data-bc32del]').forEach(b=>b.onclick=()=>{
       if(locked())return;
       const row=rows[+b.dataset.bc32del];
       if(!confirm(isoOf(row.d)+'の体組成記録を削除しますか？ 日々の体重と食事は残ります。'))return;
       if(JSON.stringify(rows)!==JSON.stringify(read()))return render('ほかの画面で変更されました。削除していません。');
       commit(rows.filter(x=>x.d!==row.d),'削除しました。');
     });
     top();
   }
   function top(){const box=body.closest('dialog');if(box)box.scrollTop=0}
   function refresh(){
     const target=document.getElementById('bc32Summary');
     if(target)target.innerHTML=panel();
   }
   function form(rows,prior,setup=null){
     if(locked())return;
     release45();initial=JSON.stringify(rows);editing=prior;
     const f=prior||{d:today(),source:setup?.source??0,state:setup?.state??0,time:setup?.time??0};
     const select=(id,label,opts)=>'<label>'+label+'<select id="bc32'+id+'">'+opts.map((v,i)=>'<option value="'+i+'"'+(f[id]===i?' selected':'')+'>'+v+'</option>').join('')+'</select></label>';
     body.innerHTML=`<div class="bc32">${style45}<h2>${prior?'測定値を編集':'写真・測定値を入力'}</h2>
       <form id="bc32Form" autocomplete="off" novalidate>
       <div class="bc33step">1　結果用紙の確認</div>
       <label>測定日<input id="bc32Date" type="date" min="2000-01-01" max="${isoOf(today())}" value="${isoOf(f.d)}"></label>
       <div class="bc45" id="bc45Day"></div>
       <div class="bc33sources" role="group" aria-label="結果用紙の写真">
        <label>撮影する<input type="file" id="bc33Camera" accept="image/*" capture="environment"></label>
        <label>写真を選ぶ<input type="file" id="bc32File" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"></label>
       </div>
       <small>氏名やIDを隠し、項目名と今回の数値が一緒に写るよう正面から撮ります。写真の読取は端末内。保存・送信しません。</small>
       <div id="bc32Photo" hidden><div class="bc32row"><button class="chip" type="button" id="bc32Zoom">拡大</button><button class="chip" type="button" id="bc32Hide">画像を閉じる</button></div><div class="bc32frame"><img id="bc32Img" alt="選択した測定結果"></div></div>
       <small id="bc32PhotoMsg" role="status"></small>
       <div id="scan33"></div>
       <div class="bc45" id="bc45Candidates" hidden></div>
       <div class="bc33step">2　測定値を確認・修正</div>
       <small>日付と単位を確認し、用紙の今回の値と照合してください。体脂肪率（%）と体脂肪量（kg）は異なります。</small>
       <div class="bc32pair">${[metrics[0],metrics[2],metrics[1],metrics[3]].map(([k,l,u])=>'<label>'+l+'（'+u+'）'+(k==='m'||k==='a'?' 任意':'')+'<input inputmode="decimal" type="text" maxlength="7" id="bc32'+k+'" value="'+(f[k]??'')+'"></label>').join('')}</div>
       <small>骨格筋量が結果用紙にない場合は空欄にしてください。筋肉量とは異なります。</small>
       <div class="bc45" id="bc45Units"></div>
       <div class="bc33step">3　測定条件を残す</div>
       <div class="bc45" id="bc45Setup"></div>
       ${!prior&&rows.length?'<button type="button" id="bc34Last" class="chip">直近の測定条件だけ使う</button>':''}
       ${select('source','測定機器',sources)}
       <div class="bc32pair">${select('time','時間帯',times)}${select('state','測定条件',states)}</div>
       <div class="bc45" id="bc45Review"></div>
       <p id="bc32Status" class="bc32warn" role="status"></p>
       <p class="note">1日1件。このブラウザに数値と測定条件を保存します。共有端末では他の利用者が閲覧できる可能性があります。</p>
       <div class="bc32pair"><button type="button" id="bc32Cancel" class="btn">戻る</button><button type="submit" class="btn main">保存する</button></div>
       </form></div>`;
     const last=body.querySelector('#bc34Last');
     if(last)last.onclick=()=>{
       const d=strictDate(get('Date').value),base=rows.find(r=>r.d<d);
       if(!base){get('Status').textContent='選んだ日より前に記録がありません。';return}
       for(const id of ['source','time','state'])get(id).value=base[id];
       assist45?.update();
       get('Status').textContent=isoOf(base.d)+'の機器・時間帯・条件を反映しました。今回と合うか確認してください。';
     };
     get('Date').onchange=()=>{get('Status').textContent=rows.some(r=>r.d!==prior?.d&&isoOf(r.d)===get('Date').value)?'同じ日の記録があります。履歴から編集してください。':''};
     const fields=()=>JSON.stringify(['Date','w','m','f','a','source','time','state'].map(k=>get(k).value)),start=fields();
     get('Cancel').onclick=()=>{if(start===fields()||confirm('入力中の変更を破棄して戻りますか？'))render('',prior?.d)};
     assist45=guard45(body,get,rows,prior,locked,row=>form(rows,row));
     const hidePhoto=()=>{clearImage();window.scan33?.start(body);assist45?.attach(false)};
     hidePhoto();
     if(setup)get('Status').textContent="測定条件だけ反映しました。数値は今回の結果を入力してください。";
     get('Hide').onclick=hidePhoto;
     get('Zoom').onclick=e=>{e.target.textContent=get('Img').classList.toggle('big')?'縮小':'拡大'};
     body.querySelector('#bc33Camera').onchange=get('File').onchange=e=>{
       const file=e.target.files?.[0];if(!file||locked())return;
       hidePhoto();
       if(file.size>25*1024*1024||!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)){get('PhotoMsg').textContent='25MB以内の写真を選んでください。';return}
       const src=url=URL.createObjectURL(file);
       const img=get('Img');img.classList.remove('big');get('Zoom').textContent='拡大';get('PhotoMsg').textContent='';
       img.onerror=()=>{if(url===src){hidePhoto();get('PhotoMsg').textContent='表示できません。JPEGかPNGで試してください。'}};
       img.src=src;get('Photo').hidden=false;
       window.scan33?.start(body,img,src);assist45?.attach(true);
     };
     get('Form').onsubmit=e=>{
       e.preventDefault();if(locked())return;
       const err=(msg,k)=>{get('Status').textContent=msg;if(k)get(k).focus()};
       const d=dayOf(get('Date').value);
       if(!Number.isInteger(d)||d<10957||d>today()||isoOf(d)!==get('Date').value)return err('2000年以降で今日までの測定日を入れてください。','Date');
       if(rows.some(x=>x.d===d&&x.d!==editing?.d))return err('この日は記録済みです。戻って履歴から編集してください。','Date');
       const x={d,time:+get('time').value,state:+get('state').value,source:+get('source').value};
       for(const [k,l] of metrics){
         const v=get(k).value.normalize('NFKC').trim();
         if(!v&&(k==='m'||k==='a')){x[k]=null;continue}
         if(!/^\d{1,3}(?:\.\d{1,2})?$/.test(v)||+v<=0)return err(l+'を正の数値で入力してください。小数2桁まで対応します。',k);
         x[k]=+v;
       }
       if(!valid(x))return err('単位を確認してください。体重は600kgまで、体脂肪率は100%未満です。骨格筋量・体水分量は体重の値を超えていないか確認してください。');
       if(x.m!==null&&x.m>x.w*(1-x.f/100)+0.2)return err('体脂肪率から計算した除脂肪量より骨格筋量が大きくなっています。筋肉量や別の単位を読み取っていないか、用紙の値と照合してください。','m');
       if(initial!==JSON.stringify(read()))return err('別の画面で変更があったため上書きしません。戻って再確認してください。');
       if(!assist45?.verify(x))return;
       if(!keep(key,[x,...rows.filter(r=>r.d!==editing?.d)]))return err('保存に失敗しました。端末の空き容量やブラウザの設定を確認してください。');
       undo={before:rows,after:JSON.stringify(read())};refresh();render(isoOf(d)+'の測定値を保存しました。',d);
     };
     top();
   }
   render();
 }
 // 選んだ日より後の測定を除き、比較した機器区分・時間帯・条件を明示する。
 function snapshot(d){
  if(!mpUnlocked())return '';
  const rows=read();
  if(!rows)return '<p>体組成の記録を読み込めません。</p>';
  const eligible=rows.filter(r=>r.d<=d),x=eligible[0];
  if(!x)return '<small>選択日までの体組成記録はありません。</small>';
  const y=eligible.slice(1).find(r=>r.time&&r.time===x.time&&r.source===x.source&&r.state&&r.state!==4&&r.state===x.state);
  return '<div class="box35" id="p35MeasuresSummary"><b>'+esc(sources[x.source])+'　'+isoOf(x.d)+'</b>'+
    '<small>'+esc(times[x.time])+' ・ '+esc(states[x.state])+(y?' ／ 同条件の'+isoOf(y.d)+'との差':' ／ 同条件の比較なし')+'</small><div class="tape35">'+
    metrics.slice(0,3).map(([k,l,u])=>'<span>'+l+'<b>'+show(x[k],u)+'</b>'+(y?diff(x,y,k,u):'')+'</span>').join('')+
    '</div><small>測定機器の区分・時間帯・条件が一致した日だけ比較します。</small></div>';
 }
 function periods38(){
  if(!mpUnlocked())return null;
  return read()?.filter(x=>x.d<=today()).map(({d,w,f,m,a,time,state,source})=>({d,w,f,m,a,time,state,source,condition:conditions({source,time,state})}))??null;
 }
 return {open,panel,stage,snapshot,periods38};
})();


// ステージ練習は公式の審査進行ではなく、自分で組む練習用タイマー。写真はDOMだけで扱う。
const pose35=(()=>{
 const key='mp-pose35-v1',journalKey='mp-stage-check35-v1',routineKey='mp-stage-routine35-v1';
 const presets=[['前後の切替',['フロント','バック','フロント']],['四方向',['正面','右側','背面','左側']],['登場から退場',['登場','立ち位置へ','ポーズ A','ポーズ B','あいさつ','退場']]];

 // 端末内の日本語音声だけを許可。既定音声やリモート音声には切り替えない。
 const voiceKey='mp-pose-voice36',judgeKey='mp-pose-judge36';
 const books=[
   ['メンズフィジーク',['フロントポーズ','バックポーズ'],'mens-physique'],
   ['ボディビル',['フロントダブルバイセップス','フロントラットスプレッド','サイドチェスト','バックダブルバイセップス','バックラットスプレッド','サイドトライセップス','アブドミナル アンド サイ','モストマスキュラー'],'bodybuilding'],
   ['クラシックフィジーク',['フロントバイセプス','サイドチェスト','バックダブルバイセップス','アブドミナル アンド サイ','好きなクラシックポーズ'],'classic-physique']
 ];
 const sampleWords=['フロントポーズ','バックポーズ','ナチュラル','スイッチ','モストマスキュラー',...new Set(books.flatMap(x=>x[1]).filter(x=>!['フロントポーズ','バックポーズ','モストマスキュラー'].includes(x)))];
 const callName=n=>new Map([['フロント','フロントポーズ'],['正面','フロントポーズ'],['バック','バックポーズ'],['背面','バックポーズ'],['右側','右サイド'],['左側','左サイド']]).get(n)||n;
 function voiceSettings(isJudge){
  const a=load(voiceKey,null)||{};
  return {on:typeof a.on==='boolean'?a.on:isJudge,beep:a.beep===true,volume:within(a.volume,10,100)?Number(a.volume):85,
    rate:within(a.rate,.7,1.4)?Number(a.rate):1,uri:typeof a.uri==='string'?a.uri:'',style:a.style==='short'?'short':'mc'};
 }
 // 音声合成キューは他の読み上げと共有。自分が再生中のときだけ cancel する。
 function narrator(opts,status){
  const api=window.speechSynthesis;
  let ctx=null,current=null,pending=0,live=true,quiet=false,seq=0;
  function voices(){
   try{return typeof window.SpeechSynthesisUtterance==='function'?Array.from(api?.getVoices?.()||[]).filter(v=>v.localService===true&&/^ja(?:[-_]|$)/i.test(v.lang)):[]}catch{return []}
  }
  const selected=()=>{const vs=voices();return opts.uri?vs.find(v=>v.voiceURI===opts.uri):vs[0]};
  const cancel=()=>{
   ++seq;clearTimeout(pending);
   if(current){current.onend=current.onerror=current.onstart=null;current=null;try{api.cancel()}catch{}}
  };
  function enable(){
   if(!live||opts.screen45&&!opts.beep)return;
   try{
    if(!ctx||ctx.state==='closed')ctx=new (window.AudioContext||window.webkitAudioContext)();
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   }catch{}
  }
  function signal(){
   if(!ctx||quiet||!live||document.hidden)return false;
   try{
    if(ctx.state==='closed')return false;
    const osc=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime;
    osc.frequency.value=880;osc.connect(g);g.connect(ctx.destination);
    g.gain.setValueAtTime(.07*opts.volume/100,now);g.gain.exponentialRampToValueAtTime(.0001,now+.16);
    osc.start(now);osc.stop(now+.18);return ctx.state==='running'||ctx.state==='suspended';
   }catch{return false}
  }
  function say(text,preview=false,onSpan=null,echo=false){
   if(echo&&(current||api?.speaking||api?.pending||api?.paused||!selected()))return;
   cancel();if(!live||quiet||document.hidden)return;
   const id=seq,speak=preview||opts.on,beep=!echo&&opts.beep&&signal();
   const fallback=reason=>{if(!echo&&live&&!quiet&&id===seq)status(reason+(beep||!opts.screen45&&signal()?'　画面と合図音で進めます。':'　画面で進めます。'))};
   if(!text||!speak){if(!text&&!beep&&opts.on&&!selected())fallback('端末内の日本語音声がありません。');else status(opts.beep?(beep?'画面と合図音':'音が使えないため画面だけで進めます。'):'画面のみ');return}
   const voice=selected();
   if(!voice||voice.localService!==true){fallback('端末内の日本語音声がありません。');return}
   if(api.speaking||api.pending||api.paused){fallback('ほかの読み上げが実行中です。');return}
   const safe=String(text).replace(/[<>\u0000-\u001f]/g,' ').trim().slice(0,80);
   try{
    const u=new SpeechSynthesisUtterance(safe);
    u.lang=voice.lang;u.voice=voice;u.rate=opts.rate;u.volume=opts.volume/100;
    if(!u.voice||u.voice.localService!==true||!/^ja(?:[-_]|$)/i.test(u.voice.lang)){fallback('端末内音声を選択できません。');return}
    current=u;
    let began=null;
    u.onstart=()=>{if(current!==u)return;began=performance.now();clearTimeout(pending);status('端末の音声　'+safe)};
    u.onend=()=>{
     if(current!==u)return;
     clearTimeout(pending);current=null;
     if(preview)status('試聴が終了しました。');
     if(began!==null&&onSpan)onSpan((performance.now()-began)/1000);
    };
    u.onerror=()=>{if(current!==u)return;clearTimeout(pending);current=null;fallback('読み上げが使えません。')};
    pending=setTimeout(()=>{if(current===u&&seq===id){fallback('読み上げの開始に時間がかかっています。');cancel()}},1700);
    status('掛け声　'+safe);api.speak(u);
   }catch{fallback('読み上げを開始できません。');cancel()}
  }
  function hush(){
   cancel();
   if(ctx&&ctx.state!=='closed'){try{ctx.close().catch(()=>{})}catch{}}
   ctx=null;
  }
  return {voices,selected,enable,say,hush,cancel,
   ready57:()=>live&&!quiet&&!current&&!api?.speaking&&!api?.pending&&!api?.paused&&!!selected(),
   setQuiet(v){quiet=v;if(v)hush();else enable()},
   dispose(){live=false;hush()}
  };
 }
 // 個人のコール表。元の音声・標準審査設定は共有し、保存先を分ける。
 const cueKey41='mp-stage-calls41-v1';
 const blank41=name=>({name,voice:'',memo:'',gapWord:'',lead:0,hold:0});
 const cue41=(s,name)=>s.cues41?.find(x=>x.name===name)||blank41(name);
 const short41=(x,max)=>typeof x==='string'&&x.length<=max&&!/[<>\u0000-\u001f]/.test(x);
 // 通常練習の読み方と補助合図。審査用コール、練習履歴、中断記録とは別にする。
 const key57='mp-pose-words57-v1';
 const raw57=()=>{try{return localStorage.getItem(key57)}catch{return false}};
 const blank57=name=>({name,word:'',tip:'',when:0,sec:3,end:0});
 const valid57=a=>Array.isArray(a)&&a.length<=48&&a.every(z=>z&&short41(z.name,24)&&z.name.trim()===z.name&&z.name&&short41(z.word,24)&&short41(z.tip,16)&&
   Number.isInteger(z.when)&&within(z.when,0,2)&&Number.isInteger(z.sec)&&within(z.sec,2,58)&&Number.isInteger(z.end)&&within(z.end,0,2))&&new Set(a.map(z=>z.name)).size===a.length;
 const read57=raw=>{
  if(raw===null)return [];
  try{const xs=JSON.parse(raw);return valid57(xs)?xs.map(({name,word,tip,when,sec,end})=>({name,word,tip,when,sec,end})):null}catch{return null}
 };
 const named57=(a,n)=>a.find(z=>z.name===n)||blank57(n);
 const speak57=(a,n)=>named57(a,n).word||callName(n);
 // 予定・試聴と本番のタイマーで時刻の基準をそろえる。短い区間に読み上げを詰め込まない。
 function schedule57(a,n,hold,next,rest=false){
  const z=named57(a,n),events=[],reasons=[];
  const first=speak57(a,n);
  if(z.tip){
   const at=z.when===1?z.sec:z.when===2?hold-z.sec:hold/2;
   if(at>=2&&hold-at>=2)events.push({at,text:z.tip,kind:'途中'});
   else reasons.push('途中の合図はキープの前後に2秒ずつ取れないため省略。');
  }
  if(z.end){
   const at=hold-3,text=z.end===1?'あと3秒':!next?'まもなく終了':rest?'次は休憩':'次は、'+speak57(a,next);
   if(at<2)reasons.push('キープ5秒未満のため予告を省略。');
   else if(events.some(e=>Math.abs(e.at-at)<2.5))reasons.push('予告と途中の合図が近いため、途中の合図を優先。');
   else events.push({at,text,kind:'予告'});
  }
  return {first,events:events.sort((a,b)=>a.at-b.at),reasons};
 }
 const validCues41=s=>
   ['listen41','coach41'].every(k=>s[k]===undefined||typeof s[k]==='boolean')&&
   (s.cues41===undefined||Array.isArray(s.cues41)&&s.cues41.length<=s.list.length&&
    s.cues41.every(x=>x&&s.list.includes(x.name)&&short41(x.voice,24)&&short41(x.memo,22)&&short41(x.gapWord,14)&&
     Number.isInteger(x.lead)&&(x.lead===0||within(x.lead,3,8))&&Number.isInteger(x.hold)&&(x.hold===0||within(x.hold,3,30)))&&
    new Set(s.cues41.map(x=>x.name)).size===s.cues41.length);
 const hasCue41=x=>!!(x.voice||x.memo||x.gapWord||x.lead||x.hold);
 const audible41=(s,name)=>cue41(s,name).voice||callName(name);
 const validHold41=(s,x)=>{
   const hold=cue41(s,x.name).hold;
   return Number.isInteger(x.sec)&&(hold?x.sec===hold:within(x.sec,s.low,s.high));
 };
 function shelves41(){
   try{
    const raw=localStorage.getItem(cueKey41),xs=raw==null?[]:JSON.parse(raw);
    if(Array.isArray(xs)&&xs.length<=6&&new Set(xs.map(x=>x.name)).size===xs.length&&xs.every(x=>x&&short41(x.name,22)&&x.name.trim()&&configOK(x.plan)&&length36(x.plan,x.plan.high)<=1200))return xs;
   }catch{}
   return null;
 }
 const num41=(c,k)=>Number.isInteger(c[k])&&within(c[k],0,999)?c[k]:0;
 const retakes41=c=>num41(c,'repeat41')+num41(c,'redo41')+num41(c,'reveal41');
 const trouble41=(r,n)=>r.tags[r.config.list.indexOf(n)]>1||r.calls.some(c=>c.name===n&&c.result!=='pending'&&(c.result!=='done'||retakes41(c)>0));
 function report41(r){
   const seen=r.calls.filter(c=>c.result!=='pending');
   const total=k=>seen.reduce((sum,c)=>sum+num41(c,k),0);
   const entries=seen.map((c,i)=>{
    if(!retakes41(c))return '';
    const notes=[['repeat41','聞き直し'],['redo41','やり直し'],['reveal41','文字を確認']].map(([k,t])=>num41(c,k)?t+' '+num41(c,k)+'回':'').filter(Boolean).join(' ／ ');
    return '<p><b>'+(i+1)+'　'+esc(c.name)+'</b><small>'+notes+'</small></p>';
   }).join('');
   const extra=seen.some(c=>retakes41(c))?'<details class="p41events"><summary>聞き直し '+total('repeat41')+' ・ やり直し '+total('redo41')+' ・ 文字確認 '+total('reveal41')+'</summary>'+entries+'<small>操作した回数です。タイムや評価への加点・減点はありません。</small></details>':'';
   return extra;
 }
 const configOK=x=>x&&goodSequence(x.list)&&validCues41(x)&&new Set(x.list).size===x.list.length&&
  [['low',3,30],['high',3,30],['prep',3,20],['gap',2,10],['lead',3,8],['rounds',1,4],['rest',0,60],['kind',0,4],['cue',0,2]]
    .every(([k,a,b])=>Number.isInteger(x[k])&&within(x[k],a,b))&&x.low<=x.high&&
  ['shuffle','variable','blind'].every(k=>typeof x[k]==='boolean');
 const callsFor=config=>{
   const out=[];
   for(let round=0;round<config.rounds;round++){
    const a=config.list.slice();
    if(config.shuffle){
     for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
     if(a.length>1&&a[0]===out.at(-1)?.name)[a[0],a[1]]=[a[1],a[0]];
    }
    for(const name of a){
     const width=config.high-config.low+1;
     let sec=config.variable?config.low+Math.floor(Math.random()*width):config.low;
     if(config.variable&&width>1&&sec===out.at(-1)?.sec)sec=config.low+(sec-config.low+1)%width;
     out.push({name,sec:cue41(config,name).hold||sec,round});
    }
   }
   return out;
 };
 const length36=(s,n)=>s.prep+s.rounds*s.list.reduce((t,name)=>{
    const x=cue41(s,name);return t+(x.hold||n)+(x.lead||s.lead);
  },0)+(s.list.length*s.rounds-1)*s.gap+s.rest*(s.rounds-1);
 const ratings=['未評価','安定した','構えが遅れた','キープが課題','切替が課題','もう一度'];
 const hints=['','同じ条件で再現できるか試す','構える時間を長めにして位置を確認','短いキープで形を確かめてから通す','切替を長めにして向きを確認','次の練習でこの動作を繰り返す'];
 const validReview=r=>r&&configOK(r.config)&&Array.isArray(r.calls)&&r.calls.length===r.config.list.length*r.config.rounds&&
  r.calls.every((x,i)=>x&&r.config.list.includes(x.name)&&x.round===Math.floor(i/r.config.list.length)&&validHold41(r.config,x)&&['pending','done','skip','part'].includes(x.result))&&
  Array.isArray(r.tags)&&r.tags.length===r.config.list.length&&r.tags.every(t=>Number.isInteger(t)&&ratings[t]);
 const reviewFor=s=>validReview(s?.judge36)?s.judge36:null;
 const report36=r=>{
   const seen=r.calls.filter(x=>x.result!=='pending');
   const done=seen.filter(x=>x.result==='done');
   return `<b>キープ計 ${time(done.reduce((n,x)=>n+x.sec,0))}</b>
    <small>完了 ${done.length}　スキップ ${seen.filter(x=>x.result==='skip').length}　途中 ${seen.filter(x=>x.result==='part').length}　未出題 ${r.calls.length-seen.length}</small>
    <details class="j36Report"><summary>出題順と保持時間を見る</summary><small>秒数は設定値です。完了した保持時間だけを合計します。</small>${seen.map((x,i)=>`<div><span>${i+1}　${esc(x.name)}</span><b>${x.sec}秒 ・ ${{done:'完了',skip:'スキップ',part:'途中'}[x.result]}</b></div>`).join('')}
     ${r.tags.some(t=>t>0)?'<p>自己評価</p>'+r.tags.map((v,i)=>v?'<small>'+esc(r.config.list[i])+'　'+ratings[v]+'</small>':'').join(''):''}</details>${report41(r)}`;
 };


 const metrics=[['waist','ウエスト'],['chest','胸囲'],['thigh','太もも']];
 const when=['未指定','朝','昼','夕方','夜'],feelings=['未選択','練習を見直す','いつも通り','手応えあり'];
 const dayLabel=(d)=>isoOf(d);
 const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 const minDay=10957;
 const validDay=d=>Number.isInteger(d)&&d>=minDay&&d<=today();
 const goodSequence=a=>Array.isArray(a)&&a.length>0&&a.length<=12&&a.every(s=>typeof s==='string'&&s.trim()&&s.length<=24);
 const validSession=x=>x&&validDay(x.d)&&typeof x.id==='string'&&/^[a-z0-9]{5,20}$/.test(x.id)&&Number.isInteger(x.elapsed)&&x.elapsed>=0&&Number.isInteger(x.count)&&x.count>=0&&Array.isArray(x.weak)&&(!x.weak.length||goodSequence(x.weak))&&typeof x.note==='string';
 const validCheck=x=>x&&validDay(x.d)&&Number.isInteger(x.when)&&when[x.when]&&Number.isInteger(x.feel)&&feelings[x.feel]&&typeof x.note==='string'&&metrics.every(([k])=>x[k]===null||Number.isFinite(x[k])&&x[k]>0&&x[k]<=300);
 function read(storage){
  try{
   const raw=localStorage.getItem(storage),rows=raw===null?[]:JSON.parse(raw),session=storage===key;
   if(!Array.isArray(rows)||!rows.every(session?validSession:validCheck)||new Set(rows.map(x=>session?x.id:x.d)).size!==rows.length)return null;
   return rows.sort((a,b)=>b.d-a.d);
  }catch{return null}
 }
 // 1回のコールに対する本人の印。無印は「安定」と区別。音声や写真は保持しない。
 const signs45=[[1,'構え'],[2,'キープ'],[4,'切替'],[8,'聞き取り'],[16,'安定']];
 const entered45=c=>c&&c.result!=='pending';
 const pair45=(calls,i)=>i>0&&entered45(calls[i])&&calls[i-1].result==='done'&&calls[i].round===calls[i-1].round&&calls[i].name!==calls[i-1].name;
 const raw45=c=>entered45(c)&&Number.isInteger(c.mark45)&&c.mark45>=0&&c.mark45<=16?c.mark45:0;
 const flag45=(calls,i)=>raw45(calls[i])&(pair45(calls,i)?31:27);
 const labels45=f=>signs45.filter(([bit])=>f&bit).map(([,s])=>s).join('・')||'印なし';
 const names45=(calls,i,show=true)=>[...(pair45(calls,i)?[i-1]:[]),i].map(j=>show?calls[j].name:'動作'+(j+1)).join(' → ');
 const state45=c=>({done:'完了',skip:'スキップ',part:'途中',pending:'未出題'})[c.result]||'';
 const toggle45=(calls,i,bit)=>{
  if(!entered45(calls[i])||bit===4&&!pair45(calls,i)||!signs45.some(([b])=>bit===b))return;
  const old=flag45(calls,i);
  const val=bit===16?(old===16?0:16):(old&15)^bit;
  if(val)calls[i].mark45=val;else delete calls[i].mark45;
 };
 const tally45=calls=>{
  const seen=calls.filter(entered45),flags=calls.map((c,i)=>flag45(calls,i));
  const counts=signs45.map(([bit])=>flags.filter(f=>f&bit).length);
  const marked=flags.filter(f=>f&15).length,stable=counts[4];
  return {n:seen.length,marked,stable,empty:seen.length-marked-stable,counts};
 };
 const grade45=(calls,n,tag)=>{
  const matches=calls.map((x,i)=>x.name===n&&entered45(x)?flag45(calls,i):null).filter(x=>x!==null);
  const flags=matches.reduce((v,x)=>v|x,0);
  return flags&4?4:flags&1?2:flags&2?3:(flags&8)||tag?5:matches.length&&matches.every(f=>f===16)?1:0;
 };
 const marks45=where=>'<div class="p45marks" id="'+where+'">'+signs45.map(([bit,s])=>'<button type="button" aria-pressed="false" data-mark45="'+bit+'">'+(bit===8?'声':s)+'</button>').join('')+'</div>';
 function drawMarks45(box,calls,i){
  const flag=flag45(calls,i);
  for(const b of box.querySelectorAll('[data-mark45]')){
   const bit=+b.dataset.mark45,off=!entered45(calls[i])||bit===4&&!pair45(calls,i);
   if(b.disabled!==off)b.disabled=off;
   const pressed=String(!!(flag&bit));
   if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
  }
 }
 function savedMarks45(r){
  const t=tally45(r.calls);
  if(!t.marked&&!t.stable)return '';
  return '<details class="p45note"><summary>出題ごとの印　見直し '+t.marked+' ・ 安定 '+t.stable+'</summary>'+
   r.calls.map((c,i)=>{
    const f=flag45(r.calls,i);
    if(!f)return '';
    return '<p><b>'+(i+1)+'．'+esc(f&4?names45(r.calls,i):c.name)+'</b><small>'+state45(c)+' ／ '+labels45(f)+'</small></p>';
   }).join('')+'<small>印なし '+t.empty+'件。印は本人の振り返りです。</small></details>';
 }
 // 過去の切替は実際の出題順から復元する。周回をまたぐ組み合わせ・直前を飛ばした場合は除外。
 function catalog45(history,pair){
  const map=new Map();
  for(const {d,id,judge36:r} of history){
   r.calls.forEach((c,i)=>{
    if(!entered45(c)||pair&&!pair45(r.calls,i))return;
    const names=pair?[r.calls[i-1].name,c.name]:[c.name],token=JSON.stringify(names);
    if(!map.has(token))map.set(token,{names,plan:r.config,events:[],token,holds:pair?[r.calls[i-1].sec,c.sec]:[c.sec]});
    const f=flag45(r.calls,i);
    map.get(token).events.push({id,d,flags:f,sec:c.sec,round:c.round+1,gap:r.config.gap,
     first:pair?r.calls[i-1].sec:0,firstLead:pair?cue41(r.config,r.calls[i-1].name).lead||r.config.lead:0,
     lead:cue41(r.config,c.name).lead||r.config.lead,result:c.result,repeat:num41(c,'repeat41'),redo:num41(c,'redo41')});
   });
  }
  const list=Array.from(map.values());
  for(const z of list){
   const n=k=>z.events.filter(k).length;
   z.marked=n(x=>x.flags&(pair?4:15));
   z.stable=n(x=>x.flags===16);
   z.repeat=n(x=>x.repeat>0||x.redo>0);
   z.done=n(x=>x.result==='done');
   z.empty=n(x=>x.flags===0);
  }
  return list.sort((a,b)=>b.marked-a.marked||b.repeat-a.repeat||b.events.length-a.events.length);
 }
 const style45='' +
 '#pose35 .p45wrap{display:grid;gap:9px;min-width:0;overflow-wrap:anywhere;margin:6px 0 10px;padding:12px;border-radius:15px;background:#edf4f3;color:#123c42}#pose35 .p45wrap *{min-width:0;box-sizing:border-box}#pose35 .p45wrap :is(p,label,small){display:block;color:#2d5156;line-height:1.5;margin:0;font-size:13px}#pose35 .p45wrap p{font-size:14px}#pose35 .p45wrap :is(button,input,select){border:1px solid #b0c9ca;border-radius:10px;width:100%;min-height:42px;font-size:15px;padding:6px 7px;color:#163f41;background:white;margin:0;text-align:left}#pose35 .p45wrap :is(input,select){font-size:16px;margin-top:4px}#pose35 .p45wrap button{font-weight:730;text-align:center;font-size:14px}#pose35 .p45wrap button:disabled{opacity:.5}#pose35 .p45wrap button.go45{background:#08655a;color:white;border-color:#08655a;min-height:48px;font-size:16px}'+
 '#pose35 .p45pair,#pose35 .p45trio{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:end;gap:6px}#pose35 .p45trio{grid-template-columns:repeat(3,minmax(0,1fr))}#pose35 .p45wrap .p45pair:has(>button){align-items:stretch}#pose35 .p45stack{display:grid;gap:8px}#pose35 .p45wrap details,#pose35 .p45note{padding:4px 10px;background:white;border:1px solid #d3e0e0;border-radius:12px;color:#15383d;margin:0}#pose35 .p45wrap summary,#pose35 .p45note summary{padding:8px 0;min-height:36px;cursor:pointer;font-size:14px;font-weight:750}#pose35 .p45note p{margin:5px 0;padding:4px 0;border-top:1px solid #d3dfdf;font-size:14px}#pose35 .p45note small{display:block;color:#395b60;margin:2px 0}'+
 '#pose35 #p45Set,#pose35 #p45After{padding:0;margin:8px 0;border:1px solid #adcac1;border-radius:14px;scroll-margin-top:55px}#pose35 #p45Set>summary,#pose35 #p45After>summary{cursor:pointer;font-size:15px;font-weight:750;padding:11px;line-height:1.4;min-height:44px}#pose35 #p45Set>summary small,#pose35 #p45After>summary small{display:block;padding-left:16px;font-weight:550;line-height:1.45;margin:3px 0 0}#pose35 #p45Set>.p45wrap,#pose35 #p45After>.p45wrap{margin:0}#pose35 :is(.p45wrap,#p45Live)[hidden],#pose35 :is(.p45wrap,#p45Live) [hidden]{display:none!important}'+
 '#pose35 .p45wrap .p45hero{display:grid;gap:6px;background:#103744;color:white;border-radius:14px;padding:12px;font-variant-numeric:tabular-nums}#pose35 .p45hero strong{display:block;color:#b4f9d8;font-size:19px;line-height:1.35}#pose35 .p45hero small{color:#dbf6ef}#pose35 .p45hero .p45trio>div{border-left:1px solid #689297;padding-left:6px}#pose35 .p45hero b{font-size:21px;color:white;display:block}#pose35 .p45wrap .p45msg{font-size:13px;font-weight:650;color:#864811;white-space:pre-line}#pose35 .p45wrap .p45msg:empty{display:none}#pose35 .p45wrap .p45check{display:flex;align-items:center;gap:6px}#pose35 .p45wrap .p45check input{margin:0;min-height:18px;width:19px;flex:none;accent-color:#0c5e4f}'+
 '#pose35 #p45Live{background:#edf5f2;color:#163e3f;border-radius:14px;padding:7px;margin:6px 0}#pose35 #p45Live small{display:block;color:inherit;font-size:12px;font-weight:650;line-height:1.45;margin:0 0 4px;text-align:center}#pose35 .p45marks{display:grid;grid-template-columns:1fr 1.25fr 1fr .85fr 1fr;gap:4px}#pose35 .p45marks button{padding:5px 1px;min-width:0;min-height:44px;line-height:1.3;font-size:13px;color:#174040;background:white;border:1px solid #b3c9c4;font-weight:700;border-radius:9px;margin:0}#pose35 .p45marks button:disabled{opacity:.46}#pose35 .p45marks button[aria-pressed=true]{color:#fff;background:#914223;border-color:#914223}#pose35 .p45marks button[data-mark45="16"][aria-pressed=true]{background:#08655a;border-color:#08655a}'+
 '#pose35 .p45wrap .p45index{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:5px;align-items:end}#pose35 .p45index button{font-size:18px}#pose35 #p45Set .p45wrap details[open]{padding-bottom:12px}#pose35 .p45wrap :is(select,input):focus-visible,#pose35 .p45marks button:focus-visible{outline:3px solid #2673a6}#pose35 .p45wrap .p45line{display:flex;justify-content:space-between;gap:8px;font-size:13px;padding:6px 0;border-top:1px solid #d6e4df}#pose35 .p45line span:last-child{text-align:right}'+
 '@media(max-width:355px){#pose35 .p45wrap{padding:8px;gap:7px}#pose35 .p45wrap button{font-size:13px}#pose35 .p45marks{gap:3px}#pose35 .p45marks button{font-size:12px}#pose35 .p45hero strong{font-size:17px}#pose35 .p45wrap select{font-size:14px}#pose35 .p45wrap .p45trio label{font-size:12px}}';
 const styles=style45+`
 #pose35 #p41Set{margin:9px 0;border:1px solid #50817760;border-radius:15px;padding:1px 12px 4px;background:var(--panel,#fff)}
 #pose35 #p41Set>summary{padding:12px 0 8px;cursor:pointer;color:inherit;line-height:1.3;min-height:47px}
 #pose35 #p41Tag{display:block;margin:3px 0 0 16px;font-size:12px;font-weight:550}
 #pose35 #p41Set label,#pose35 #p41Set summary{font-size:14px}
 #pose35 .p41card{margin:7px 0 10px;padding:12px;border-radius:15px;overflow-wrap:anywhere;background:#eaf3ef;color:#18372f}
 #pose35 .p41card :is(input,select,button){background:#fff;color:#193632;border:1px solid #b7cfc6;font-size:16px}
 #pose35 .p41card :is(small,label){color:#31554d}
 #pose35 .p41card label{display:block;margin:8px 0 4px;min-width:0}
 #pose35 .p41card :is(input,select){margin:4px 0 0;padding:8px 9px;min-height:43px}
 #pose35 .p41card .p41pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
 #pose35 .p41card [data-p41main]{color:white;background:#124541;border-color:#124541}
 #pose35 .p41bar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0 2px}
 #pose35 .p41bar button{min-width:0;font-size:14px;padding:7px 5px}
 #pose35 .p41bar.p41tools{grid-template-columns:repeat(3,minmax(0,1fr))}
 #pose35 .p41pick{display:flex;gap:7px;align-items:center;margin-bottom:8px}
 #pose35 .p41pick select{width:0;min-width:0;flex:1;margin:0;padding:8px 6px}
 #pose35 .p41pick button{font-size:18px;width:40px;padding:5px 2px;min-height:43px;flex:none}
 #pose35 #p41Set .p41card #p41Span{color:#365a50;font-weight:650;margin-bottom:10px}
 #pose35 #p41Set .p41card #p41TestLine{background:#f8fbfa;border-radius:10px;padding:9px;color:#14312e;font-size:13px}
 #pose35 #p41Set input::placeholder{color:#536762;opacity:1}
 #pose35 #p41Set .p41status{display:block;font-weight:650;overflow-wrap:anywhere;margin:7px 0}
 #pose35 #p41Set .p41status:empty{display:none}
 #pose35 #p41Set .p41bad{color:#a12917;background:#ffebe7;padding:7px;border-radius:8px}
 #pose35 #p41Set details>summary,#pose35 .p41events summary{cursor:pointer;min-height:44px;padding:10px 0;font-weight:700}
 #pose35 #p41Set label:has(input[type=checkbox]){display:flex;align-items:center;gap:9px;min-height:43px;line-height:1.4}
 #pose35 .p41list{margin:8px 0 6px;font-size:14px}
 #pose35 .p41list div{border-top:1px solid var(--line);padding:9px 0;overflow-wrap:anywhere}
 #pose35 .p41list small,#pose35 .p41events small{display:block}
 #pose35 .p41events{margin:7px 0 2px;text-align:left;overflow-wrap:anywhere}
 #pose35 .p41events p{margin:8px 0;font-size:14px}
 #pose35 #p41Signal{font-size:clamp(16px,5vw,22px);font-weight:700;margin:6px 0 1px;color:#ffe9a1;overflow-wrap:anywhere}
 #pose35 #p41Signal:empty{display:none}
 #pose35 #p41Show{color:#1b2b23;background:#d6f395;min-width:130px;min-height:38px;display:block;margin:7px auto 0}
 #pose35 #p41Hint{background:#fff8e3;color:#50371c;border-radius:10px;padding:7px 8px;margin:7px 0 0;font-size:13px}
 #pose35 #p41Hint:empty,#pose35 #p41Help:empty,#pose35 #p35Again[hidden],#pose35 #p41Redo[hidden]{display:none!important}
 #pose35 #p41Hint button{margin-top:5px;font-size:14px}
 #pose35 #p41Help{display:block;margin:4px 0 8px;padding:8px;border:1px solid #b8955e;border-radius:10px}
 #pose35 #p41Set #p41Hint,#pose35 #p41Set,#pose35 #p41Set .p41card{scroll-margin-top:66px}
 #pose35 #p41Set #p41TryGap{font-size:14px}
 #pose35 #p41Set #p41ShelfTitle{padding-top:5px}
 #pose35 #p41CueReview{font-size:13px}
 #pose35 #p41Back button:only-child{grid-column:1/-1}
 #pose35 #p41Back[hidden],#pose35 #p41Show[hidden],#pose35 #p41Board[hidden],#pose35 #p41Set [hidden],#pose35 #p41Prev[hidden]{display:none!important}
 #pose35 #p41Back button{font-size:14px;margin:6px 0 0;padding:6px 4px}
 #pose35 #p41Back{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
 #pose35 .p41fix{border:1px solid #76aa99;background:transparent;border-radius:13px;padding:10px;margin:8px 0}
 #pose35 .p41fix button{margin-top:7px}
 #pose35 #p41Stash select{width:100%;max-width:100%}
 #pose35 #p41Order ol{margin:5px 0 5px 22px;padding-left:0}
 #pose35 #p41Order li{font-size:14px;padding:5px 0}
 #pose35 #p41Order small{display:block}
 @media(max-width:350px){#pose35 #p41Set{padding-inline:9px}#pose35 #p41Set .p41card{padding:9px}#pose35 #p41Set button{font-size:13px}#pose35 #p41Set .p41pick button{width:35px;font-size:17px}}
 #pose35 .box35{border:1px solid var(--line,#cfdddb);border-radius:14px;padding:11px;margin:10px 0}
 #pose35 .tiles35{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}
 #pose35 .tiles35>span{padding:8px 5px;background:#ffffff16;border-radius:10px;font-size:12px;text-align:center}
 #pose35 .tiles35 b{display:block;font-size:17px;margin-top:3px}
 #pose35 #pose35Queue>div{display:grid;grid-template-columns:21px minmax(0,1fr) 38px 38px 38px;align-items:center;gap:4px;padding:3px 0}
 #pose35 #pose35Queue button{padding:4px 2px}
 #pose35 .pose35stage{text-align:center;background:#152331;color:white;border-radius:18px;padding:22px 12px 16px;margin:6px 0 12px}
 #pose35 .pose35stage h3{font-size:clamp(27px,8vw,49px);line-height:1.3;font-weight:760;margin:12px 0}
 #pose35 .pose35stage progress{display:block;width:95%;height:12px;accent-color:#cdef6c;margin:12px auto}
 #pose35 .pose35ring{display:grid;place-items:center;border-radius:50%;width:min(55vw,27vh,230px);aspect-ratio:1;margin:16px auto;color:#fff;background:conic-gradient(#cdf17f var(--deg,0%),#ffffff20 0)}
 #pose35 .pose35ring b{width:90%;height:90%;border-radius:50%;display:grid;place-content:center;font:800 min(20vw,10vh,86px)/1 system-ui;background:#152331;font-variant-numeric:tabular-nums}
 #pose35 #p35Step{color:#d5fc85;font-size:15px}
 #pose35 #p35Pause{min-height:58px;font-size:19px}
 #pose35 .checks35{display:flex;flex-wrap:wrap;gap:5px 15px}
 #pose35 .checks35 label{min-height:42px;display:flex;gap:5px;align-items:center}
 #pose35 input[type=checkbox]{width:20px;height:20px}
 #pose35 .tape35{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
 #pose35 .tape35 span{display:grid;gap:3px;border-radius:9px;background:var(--panel);font-size:12px;padding:7px 4px;text-align:center}
 #pose35 .tape35 b{font-size:17px}
 #pose35 #p35Compare{display:grid;grid-template-columns:1fr 1fr;position:relative;border-radius:12px;background:#112126;overflow:hidden;aspect-ratio:1/1.15;margin:8px 0}
 #pose35 #p35Compare img{object-fit:contain;height:100%;width:100%;min-width:0;min-height:0}
 #pose35 #p35Compare.split35 img{position:absolute;inset:0}
 #pose35 #p35Compare.split35 img:last-child{clip-path:inset(0 0 0 var(--edge,50%))}
 #pose35 #p35Compare.split35:after{content:'';position:absolute;inset:0 auto 0 var(--edge,50%);width:2px;background:#fff}
 #pose35 .file35{position:relative;display:flex;justify-content:center;align-items:center;gap:8px;min-height:46px;border:1px solid var(--line);border-radius:10px}
 #pose35 .file35 input{position:absolute;inset:0;opacity:0;cursor:pointer}
 #pose35 .row35>input{flex-grow:2}
 #pose35 .p35dates button{font-size:13px;justify-content:space-between;text-align:left}
 #pose35 .short35{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}
 #pose35 .short35 label{min-width:0}
 #pose35 #p35Measures input{text-align:center}
 #pose35 .p35checkLine{margin:9px 0;padding:7px 0;border-top:1px solid var(--line)}
 #pose35 .p35checkLine b{display:block}
 #pose35 .p35checkLine p{white-space:pre-wrap}
 #pose35 .warn35{font-size:12px;color:var(--sub)}

 #pose35 #p36Tabs{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;align-items:stretch;margin:0 0 10px}
 #pose35 #p36Tabs button{font-size:clamp(12px,3.4vw,15px);padding:7px 1px;min-height:46px}
 #pose35 #p36Tabs #p36Judge[aria-pressed=false]{background:#e8efcf;color:#205033}
 #pose35 .j36Head{background:linear-gradient(120deg,#0f3d3b 0%,#1c2a42 100%);margin-bottom:10px}
 #pose35 .j36Head strong{display:block;font-size:clamp(18px,5.4vw,25px);margin:3px 0 8px;color:#e2ff9b}
 #pose35 .j36Head p{font-weight:750;font-size:18px;margin:2px 0}
 #pose35 #p36Kind{margin-bottom:7px}
 #pose35 #p36Choices{display:grid;gap:2px}
 #pose35 :is(#p36Options,#p36Bank,.j36Audio){padding:3px 0}
 #pose35 :is(#p36Options,#p36Bank,.j36Audio) summary{padding:11px 0;min-height:44px;font-size:14px}
 #pose35 #p36Begin{min-height:53px;font-size:17px;margin:5px 0 10px}
 #pose35 .j36Audio input[type=range]{padding:0;accent-color:#087266}
 #pose35 .j36Audio output{font-weight:750}
 #pose35 .j36Audio #p36Status{margin:6px 0;font-weight:700}
 #pose35 #p36Ref a{display:inline-block;min-height:40px;padding:7px 0}
 #pose35 .j36Live h3{font-size:clamp(23px,7.5vw,36px);text-wrap:balance}
 #pose35 .j36Live{padding:14px 8px;margin-bottom:8px}
 #pose35 .j36Live .pose35ring{width:min(51vw,23dvh,212px);margin:8px auto}
 #pose35 .j36Live .j36Conceal b{font-size:clamp(15px,5.5vw,25px);color:#d8fa90}
 #pose35 .j36Live progress{margin:7px auto}
 #pose35 #p36Scores label{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:6px;align-items:center;padding:5px 0}
 #pose35 #p36Scores select{font-size:15px;padding:5px}
 #pose35 .j36Report{margin-top:10px;padding-bottom:0}
 #pose35 .j36Report>div{display:flex;align-items:center;font-size:13px;padding:6px 0;gap:7px;border-bottom:1px solid var(--line);justify-content:space-between}
 #pose35 .j36Report>div b{flex:none}
 @media(max-height:710px){#pose35 .j36Live .pose35ring{width:min(36vw,18dvh)}#pose35 .j36Live .pose35ring b{font-size:clamp(17px,7vh,50px)}#pose35 .j36Live .j36Conceal b{font-size:15px}#pose35 .j36Live h3{margin:3px;font-size:21px}#pose35 #p35Pause{min-height:45px;font-size:17px}#pose35 .j36Live{padding-block:6px}}



 `;
 // 通常練習と区間練習の工程。保存時の位置・再開時の残り時間・開始前の見積もりに同じ表を使う。
 const pausedKey54='mp-pose-paused54-v1';
 const integer54=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 function plan54(x){
  if(!x||!goodSequence(x.list)||!integer54(x.hold,3,60)||!integer54(x.gap,0,30)||!integer54(x.prep,3,30)||!integer54(x.rounds,1,6))return null;
  const s={list:x.list.slice(),hold:x.hold,gap:x.gap,prep:x.prep,rounds:x.rounds};
  if(x.clip54!==undefined){
   const c=x.clip54;
   if(!c||!integer54(c.size,1,12)||!integer54(c.from,0,c.size-1)||!integer54(c.to,0,c.size-1)||!integer54(c.rest,0,60)||
      ((c.to-c.from+c.size)%c.size)+1!==s.list.length)return null;
   s.clip54={from:c.from,to:c.to,size:c.size,rest:c.rest};
  }
  return s;
 }
 function schedule54(s){
  const a=[{kind:'prep',sec:s.prep,i:0,caption:'開始まで'}];
  for(let i=0;i<s.rounds*s.list.length;i++){
   const between=!!s.clip54&&i%s.list.length===0;
   const sec=between?s.clip54.rest:s.gap;
   if(i&&sec)a.push({kind:between?'rest':'gap',sec,i,caption:between?'次の周まで':'次の姿勢へ'});
   a.push({kind:'hold',sec:s.hold,i,caption:'キープ'});
  }
  return a;
 }
 const duration54=(steps,start=0)=>steps.slice(start).reduce((n,x)=>n+x.sec,0);
 const title54=s=>s.clip54?(s.clip54.from===s.clip54.to?'動作 '+(s.clip54.from+1)+' だけ':(s.clip54.from+1)+' → '+(s.clip54.to+1)+(s.clip54.from>s.clip54.to?'（先頭へ）':'')):'全体';
 const details54=s=>s.list.join(' → ')+'　／　'+s.rounds+'周 ・ 各'+s.hold+'秒'+(s.list.length>1?' ・ 切替'+s.gap+'秒':'')+(s.clip54&&s.rounds>1?' ・ 周の間'+s.clip54.rest+'秒':'');
 function raw54(){try{return localStorage.getItem(pausedKey54)}catch{return false}}
 function resume54(raw){
  try{
   const x=JSON.parse(raw),s=plan54(x?.s);
   if(!s||x.v!==1||typeof x.id!=='string'||!/^[a-z0-9]{5,20}$/.test(x.id)||!validDay(x.d)||
      !['quiet','far','mirror'].every(k=>typeof x[k]==='boolean'))return;
   const steps=schedule54(s);
   if(!integer54(x.step,0,steps.length-1))return;
   const p=steps[x.step];
   if(!Number.isFinite(x.clock)||x.clock<0||x.clock>=p.sec||!Array.isArray(x.done)||x.done.length>p.i||
      !x.done.every((n,i)=>integer54(n,0,p.i-1)&&(!i||n>x.done[i-1]))||
      !Number.isFinite(x.elapsed)||x.elapsed+1e-5<x.clock+s.hold*x.done.length||x.elapsed>604800)return;
   return {id:x.id,d:x.d,s,step:x.step,clock:x.clock,elapsed:x.elapsed,done:x.done.slice(),far:x.far,mirror:x.mirror,quiet:x.quiet};
  }catch{return}
 }
 function erase54(raw){
  if(!raw||raw!==raw54())return false;
  try{localStorage.removeItem(pausedKey54);return raw54()===null}catch{return false}
 }
 const stale54='別の画面で中断データが変わりました。一度閉じてから確認してください。';
 const link=(type,d)=>`<button type="button" class="btn" style="flex:1;min-width:0;min-height:46px;font-size:14px;white-space:normal;padding:6px 9px" data-pose35="${type}" ${d?'data-date35="'+d+'"':''}>${type==='pose'?'ポージング練習':'体のチェックイン'}${!mpUnlocked()?'（会員）':''}</button>`;
 const links=(d,reverse=false)=>'<div style="display:flex;gap:6px;margin:9px 0;flex-wrap:wrap">'+(reverse?link('pose')+link('check',d):link('check',d)+link('pose'))+'</div>';
 const select=(id,label,items,current)=>`<label>${label}<select id="${id}">${items.map((v,i)=>`<option value="${i}"${i===current?' selected':''}>${v}</option>`).join('')}</select></label>`;
 const btn=(id,label,cls='')=>`<button type="button" id="${id}" class="${cls}">${label}</button>`;
 function open(tab='pose',at=today(),practice38=null){
  if(!validDay(at))at=today();
  let release=()=>{},working=false;
  const pane=localPane35('pose35','ステージノート',styles,()=>release());
  if(!pane)return;
  const {root,q,el,close}=pane;
  const guard=()=>{
   if(mpUnlocked())return true;
   release();release=()=>{};working=false;
   root.innerHTML='<p>ステージノートでは、ポージングの進行と体の記録を確認できます。</p>'+mpOffer('prep');return false;
  };
  const ask=()=>!working||confirm('途中の練習・未保存の入力を破棄しますか？');
  el.querySelector('[data-close35]').onclick=()=>{if(ask())close()};
  el.oncancel=e=>{if(!ask())e.preventDefault()};
  function loadTab(mode,date=today()){
   if(!guard())return;
   release();release=()=>{};working=false;
   root.innerHTML=`<div id="p36Tabs" role="group" aria-label="ステージノート">${btn('p35Practice','ポーズ練習')}${btn('p36Judge','抜き打ち審査')}${btn('p35Body','体の記録')}</div><div id="p35Main"></div>`;
   for(const [id,value] of [['p35Practice','pose'],['p36Judge','judge'],['p35Body','check']]){
    q(id).setAttribute('aria-pressed',String(mode===value));
    q(id).onclick=()=>{if(value!==mode&&ask())loadTab(value)};
   }
   el.scrollTop=0;
   if(mode==='check')journal(date);
   else if(mode==='stage63')stage63();
   else{
    if(mode==='judge')judge();else practice();
    q('p35Main').insertAdjacentHTML(mode==='pose'?'beforeend':'afterbegin',btn('p63Start','比較審査の入れ替え練習　›','full35'));
    q('p63Start').onclick=()=>{if(ask())loadTab('stage63')};
   }
  }
  // 比較審査の番号と位置は練習中だけ保持する。大会の公式進行や動作の認識は行わない。
  function stage63(){
   const get=k=>q('p63'+k),text=(k,s)=>{const x=get(k);if(x&&x.textContent!==s)x.textContent=s};
   const on=(k,fn)=>get(k).onclick=()=>{if(guard())fn()};
   const num=(k,n,v,min,max)=>'<label>'+n+'<input id="p63'+k+'" type="number" min="'+min+'" max="'+max+'" value="'+v+'" step="1" inputmode="numeric"></label>';
   const tick=(k,label)=>'<label class="box63"><input type="checkbox" id="p63'+k+'">'+label+'</label>';
   const row=(...items)=>'<div class="row35">'+items.join('')+'</div>';
   const decks=[['正面と背面',['正面','背面']],...books,['四方向',['正面','右側','背面','左側']]];
   const mode=k=>get(k).value;
   const checked=k=>get(k).checked;
   const error=s=>{throw Error(s)};
   const readNum=k=>{
    const field=get(k);
    if(!field.validity.valid||!Number.isInteger(field.valueAsNumber))
     error(field.parentNode.firstChild.textContent+'は'+field.min+'〜'+field.max+'の整数です。');
    return field.valueAsNumber;
   };
   const parse=s=>{
    const parts=s.normalize('NFKC').trim().split(/[\s、,・]+/);
    if(parts.some(x=>!/^\d{1,3}$/.test(x)||+x<1))error('番号には1〜999の整数を使ってください。');
    return parts.map(Number);
   };
   function config(){
    const line=parse(mode('Line'));
    if(line.length<3||line.length>7)error('並びに3〜7人の番号を入れてください。');
    if(new Set(line).size!==line.length)error('並びに同じ番号が2つあります。');
    const me=readNum('Mine'),type=mode('Mode');
    if(!line.includes(me))error('自分の番号を並びにも入れてください。');
    const manual=[];
    if(type==='manual'){
     mode('Orders').split(/\r?\n/).forEach((s,i)=>{
      if(!s.trim())return;
      const pair=parse(s);
      if(pair.length!==2||pair[0]===pair[1]||pair.some(n=>!line.includes(n)))
       error((i+1)+'行目　並びにある別々の番号を2つ入れてください。');
      manual.push(pair);
     });
     if(!manual.length||manual.length>8)error('手動の入れ替えは1〜8行です。');
    }
    const c={line,me,type,manual,poses:decks[+mode('Book')][1],rounds:readNum('Rounds'),count:manual.length||readNum('Moves'),
      prep:readNum('Prep'),listen:readNum('Listen'),check:readNum('Check'),hold:readNum('Hold'),free:readNum('Free'),rest:readNum('Rest')};
    c.total=c.rounds*(c.prep+c.count*(c.listen+c.check+c.hold)+c.free+4)+(c.rounds-1)*c.rest;
    return c;
   }
   const side=d=>d===0?'そのまま':d<0?'左へ':'右へ';
   const dest=a=>a.diff===0?'そのまま':(a.diff<0?'左に':'右に')+Math.abs(a.diff)+'枠';
   const order=a=>a.a+'番と'+a.b+'番、入れ替え';
   function design(c){
    const list=[];
    const choose=a=>a[Math.floor(Math.random()*a.length)];
    let previous='',mine=Math.random()<.5;
    for(let round=1;round<=c.rounds;round++){
     const line=[...c.line];
     for(let j=0;j<c.count;j++){
      let pair=c.manual[j];
      if(!pair){
       const target=c.type==='mine'||c.type==='mix'&&mine;
       const pool=[];
       for(const a of line)for(const b of line)if(a<b&&((a===c.me||b===c.me)===target))pool.push([a,b]);
       const candidates=pool.filter(p=>p.join('.')!==previous);
       pair=choose(candidates.length?candidates:pool);
       previous=pair.join('.');mine=!mine;
       if(Math.random()<.5)pair=[...pair].reverse();
      }
      const [a,b]=pair,before=[...line],left=line.indexOf(a),right=line.indexOf(b);
      [line[left],line[right]]=[line[right],line[left]];
      const from=before.indexOf(c.me),to=line.indexOf(c.me);
      list.push({before,after:[...line],a,b,round,j,from,to,diff:to-from,pose:c.poses[list.length%c.poses.length]});
     }
    }
    return list;
   }
   function lineup(list,me,pair=null){
    return '<div class="numbers63" aria-label="自分から見た左から右の番号">'+list.map(n=>'<span class="'+(n===me?'mine63 ':'')+(pair&&(pair.a===n||pair.b===n)?'swap63':'')+'">'+n+'</span>').join('')+'</div>';
   }
   const opts={...voiceSettings(false),on:false,screen45:true,beep:false};
   let voice,voices=[],cfg,original=[],calls=[],phases=[],page='setup',index=0,paused=false,stopped=false,interval=0;
   let stopAt=0,remaining=0,lastTick=0,review=false,quietReason='',dirty=false;
   q('p35Main').innerHTML=`
    <div id="p63">
    <section id="p63Setup">
     <div class="head63"><small>STAGE PRACTICE　/　比較審査</small>
      <strong>呼ばれた番号を聞き分ける</strong>
      <p>自分の位置を選んで、入れ替え後の並びを確認。比較ポーズから最後のフリーまで通せます。</p></div>
     <label>最初の並び　<span>自分から見て左 → 右</span>
      <input id="p63Line" maxlength="50" value="12 18 25 37 42" autocomplete="off" spellcheck="false"></label>
     <div id="p63Map"></div>
     <small>番号のタップで自分を選べます。3〜7人、実名不要。</small>
     ${row(num('Mine','自分の番号',25,1,999),num('Rounds','周数',1,1,4))}
     ${row('<label>入れ替え<select id="p63Mode"><option value="mix">自分＋他の人</option><option value="mine">毎回自分</option><option value="others">他の人だけ</option><option value="manual">手動で指定</option></select></label>',num('Moves','1周の回数',4,1,8))}
     <label id="p63Manual" hidden>1行ずつ、入れ替える番号を2つ
      <textarea id="p63Orders" rows="3" maxlength="180" autocomplete="off">12 25
18 37
25 42</textarea></label>
     <label>比較ポーズ<select id="p63Book">${decks.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('')}</select></label>
     <small id="p63PoseHint"></small>
     <details id="p63Timing"><summary>指示と確認の時間・フリーポーズ</summary>
      ${row(num('Prep','入場・整列（秒）',5,3,45),num('Listen','入れ替え（秒）',8,3,45))}
      ${row(num('Check','答え合わせ（秒）',4,2,30),num('Hold','比較ポーズ（秒）',6,3,60))}
      ${row(num('Free','フリー（秒）',15,0,90),num('Rest','周の間（秒）',10,0,180))}
      <small>フリーは0秒で省略。各周の最後に4秒のあいさつと退場を入れ、次の周は最初の並びに戻ります。</small>
     </details>
     <div id="p63Voice">
      ${tick('Talk','端末内の日本語で番号と指示を読む')}
      <div id="p63Sound" hidden>
       <label>音声<select id="p63Speaker"></select></label>
       ${row('<label>速さ<select id="p63Rate"><option value="0.8">ゆっくり</option><option value="1" selected>標準</option><option value="1.2">速め</option></select></label>',num('Volume','音量（%）',65,10,100))}
       ${tick('Ear','番号の指示は声だけで聞く')}
       ${row(btn('p63Try','番号を試聴'),btn('p63Stop','試聴を停止'))}
      </div>
      <small id="p63AudioNote" role="status"></small>
     </div>
     <div class="foot63"><div id="p63Plan" role="status"></div>${btn('p63Go','無音で練習を始める','primary35 full35')}</div>
     <small>練習用の架空の進行です。公式ルールは各大会で確認してください。周囲の安全を確認し、移動せず画面だけでも試せます。録音・撮影・自動保存はありません。</small>
    </section>
    <section id="p63Live" hidden>
     <div class="stage63"><div class="top63"><span id="p63Round"></span><span id="p63Progress"></span></div>
      <div id="p63Rail"><i></i></div>
      <div class="center63"><small id="p63Type"></small><strong id="p63Call" aria-live="polite"></strong><b id="p63Clock"></b></div>
      <small id="p63Where"></small><div id="p63Spots"></div>
      <small id="p63Position"></small>
     </div>
     <div id="p63Decision">
      <b id="p63Ask"></b>
      <div class="row35">${[-1,0,1].map(n=>'<button data-side63="'+n+'">'+side(n)+'</button>').join('')}</div>
     </div>
     <div id="p63Answer"></div>
     <div id="p63Halted" role="status"></div>
     ${row(btn('p63Pause','一時停止','primary35'),btn('p63Weak','☆ 復習へ'))}
     ${row(btn('p63Replay','聞き直す'),btn('p63Mute','音声を切る'))}
     <small id="p63VoiceStatus"></small>
     ${row(btn('p63End','ここで終了'))}
    </section>
    <section id="p63Recap" hidden>
     <div class="head63"><small>REVIEW　/　番号の聞き分け</small><strong id="p63Score"></strong><p id="p63Summary"></p></div>
     <div id="p63Split"></div>
     <small>方向の一致はタップした回答だけで集計。動作やポーズの採点はしていません。復習は聞き直し・間違い・星を初めに選びます。</small>
     <label>復習する指示をまとめて選ぶ<select id="p63Select">
      <option value="">1件ずつ下で選択</option><option value="wrong">方向を間違えた指示</option>
      <option value="heard">聞き直した指示</option><option value="star">星を付けた指示</option>
      <option value="missed">未回答の指示</option><option value="own">自分の入れ替え</option>
      <option value="stay">他の人の入れ替え</option><option value="all">確認した全件</option>
     </select></label>
     <div id="p63Cards"></div>
     <div class="foot63">
      ${btn('p63Retry','選んだ並びを復習','full35 primary35')}
      ${row(btn('p63Repeat','通しを再生'),btn('p63Edit','設定に戻る'))}
     </div>
    </section>
    </div>`;
   get('Setup').querySelector('.row35').after(get('Voice'));

   const phase=()=>phases[index],call=()=>calls[phase().pos];
   const lineText=()=>phase().type==='switch'&&opts.on&&checked('Ear')?'番号を聞いてください':phase().line;
   function displayAudio(){
    get('Mute').hidden=!opts.on;
    get('Replay').hidden=!opts.on;
    get('Replay').disabled=paused||!['switch','hold'].includes(phase().type);
    text('VoiceStatus',quietReason||(opts.on?'端末内の声で進行。聞き直しは復習に残ります。':'無音で進行しています。'));
    text('Call',lineText());
   }
   function status(t){
    if(stopped)return;
    if(t.includes('画面で進めます')){
     opts.on=false;quietReason=t;
     get('Talk').checked=false;get('Sound').hidden=true;
     if(page==='live')displayAudio();
     else {text('AudioNote',t);plan()}
    }else if(page==='setup')text('AudioNote',t);
   }
   voice=narrator(opts,status);
   function plan(){
    if(stopped||page!=='setup')return;
    const manual=mode('Mode')==='manual';
    get('Manual').hidden=!manual;get('Moves').parentNode.hidden=manual;
    get('Map').replaceChildren();
    text('PoseHint','入れ替え後に1つずつ。'+decks[+mode('Book')][1].join(' → '));
    text('Go',opts.on?'音声で練習を始める':'無音で練習を始める');
    try{
     const numbers=parse(mode('Line'));
     if(numbers.length>=3&&numbers.length<=7&&new Set(numbers).size===numbers.length)
      numbers.forEach((n,i)=>{
       const b=document.createElement('button');b.type='button';b.dataset.mine63=n;b.textContent=n;
       b.setAttribute('aria-pressed',String(n===+mode('Mine')));b.setAttribute('aria-label','左から'+(i+1)+'番目、番号'+n+'を自分にする');
       get('Map').appendChild(b);
      });
     const c=config();
     if(opts.on)readNum('Volume');
     text('Plan',c.line.length+'人　'+c.count+'回 × '+c.rounds+'周　予定 '+time(c.total));
     get('Plan').className='';get('Go').disabled=false;
    }catch(e){get('Go').disabled=true;get('Plan').className='warn63';text('Plan',e.message)}
   }
   function setVoices(){
    if(stopped||page!=='setup')return;
    const prev=opts.uri;
    voices=voice.voices();get('Speaker').replaceChildren();
    voices.forEach((v,i)=>get('Speaker').add(new Option(v.name,String(i))));
    if(voices.length)get('Speaker').value=String(Math.max(0,voices.findIndex(v=>v.voiceURI===prev)));
    opts.on=checked('Talk')&&!!voices.length;opts.uri=voices[+mode('Speaker')]?.voiceURI||'';
    get('Sound').hidden=!opts.on;
    text('AudioNote',!voices.length?'端末内の日本語音声がないため、無音で使えます。':opts.on?'試聴と開始で音が出ます。声だけで練習する前に試聴してください。':'初期設定は無音です。必要な場合だけオンにします。');
    plan();
   }
   function audioSetup(){
    opts.rate=+mode('Rate');opts.volume=readNum('Volume');
    opts.uri=voices[+mode('Speaker')]?.voiceURI||'';
    opts.on=checked('Talk')&&!!voices.length;
   }
   function show(next){
    page=next;
    for(const k of ['Setup','Live','Recap'])get(k).hidden=next!==k.toLowerCase();
    q('p36Tabs').hidden=page==='live';
    el.scrollTop=0;
   }
   function phasesFor(items,solo){
    const steps=[];
    function add(pos,type,seconds,title,line,spoken=line){
     if(seconds)steps.push({pos,type,title,line,spoken,ms:seconds*1000});
    }
    items.forEach((c,i)=>{
     if(solo||c.j===0){
      if(i&&!solo)add(i-1,'rest',cfg.rest,'周の間','ひと休み','次の周まで休憩です');
      const start='左から'+(c.from+1)+'番目';
      add(i,'enter',cfg.prep,solo?'入れ替え前に戻る':'入場・整列',start,'整列。'+cfg.me+'番は'+start);
     }
     add(i,'switch',cfg.listen,'入れ替え',order(c));
     add(i,'answer',cfg.check,'位置の確認',dest(c),dest(c)+'。左から'+(c.to+1)+'番目');
     add(i,'hold',cfg.hold,'比較ポーズ',c.pose,callName(c.pose));
     if(!solo&&c.j===cfg.count-1){
      add(i,'free',cfg.free,'自由演技','フリーポーズ');
      add(i,'exit',4,'あいさつ・退場','一礼して退場');
     }
    });
    return steps;
   }
   function renderButtons(){
    const c=call(),p=phase();
    const active=p.type==='switch';
    get('Decision').hidden=!active;
    if(active){
     text('Ask',c.given===null?'自分はどちらへ？（回答は任意）':'回答　'+side(c.given)+'　／　時間内は変更可');
     get('Decision').querySelectorAll('button').forEach(b=>{
      b.setAttribute('aria-pressed',String(c.given===+b.dataset.side63));b.disabled=paused;
     });
    }
    get('Weak').disabled=!['switch','answer','hold'].includes(p.type);
    get('Weak').setAttribute('aria-pressed',String(c.star));text('Weak',c.star?'★ 復習に追加済み':'☆ 復習へ');
    text('Pause',paused?'再開':'一時停止');
    displayAudio();
   }
   function paint(){
    const left=Math.max(0,Math.ceil(remaining/1000));
    text('Clock',left+'秒');
    get('Rail').firstElementChild.style.width=Math.min(100,Math.max(0,(1-remaining/phase().ms)*100))+'%';
   }
   const crossed=c=>c.given!==null&&Math.sign(c.diff)!==c.given;
   function enter(i,now){
    voice.hush();
    if(!guard())return;
    if(i>=phases.length){finish(false);return}
    index=i;
    const c=call(),p=phase(),before=p.type==='enter'||p.type==='switch';
    remaining=p.ms;stopAt=now+p.ms;
    if(p.type==='switch')c.seen=true;
    get('Live').dataset.phase=p.type;
    text('Round',review?'位置を復習':c.round+' / '+cfg.rounds+'周');
    text('Progress',(p.pos+1)+' / '+calls.length+'件');
    text('Type',p.title);text('Call',lineText());
    get('Call').classList.toggle('long63',p.line.length>8);
    text('Where',before?'指示の前　／　自分から見て左 → 右':'入れ替え後　／　自分から見て左 → 右');
    get('Spots').innerHTML=lineup(before?c.before:c.after,cfg.me,!before&&p.type==='answer'?c:null);
    text('Position','自分 '+cfg.me+'番　・　左から'+((before?c.from:c.to)+1)+'番目');
    get('Answer').hidden=p.type!=='answer';
    get('Answer').classList.toggle('wrong63',crossed(c));
    if(p.type==='answer'){
     text('Answer',(c.given===null?'回答なし':crossed(c)?'回答は「'+side(c.given)+'」':'回答と一致')+'　／　'+(c.from+1)+'番目 → '+(c.to+1)+'番目');
     const adjacent=document.createElement('small');
     adjacent.textContent='左隣 '+(c.to?c.after[c.to-1]+'番':'なし')+'　・　右隣 '+(c.to===c.after.length-1?'なし':c.after[c.to+1]+'番');
     get('Answer').appendChild(adjacent);
    }
    renderButtons();paint();
    if(opts.on&&!paused)voice.say(p.spoken);
   }
   function pause(reason='一時停止中'){
    voice.hush();
    if(page!=='live'||paused||stopped)return;
    clearInterval(interval);paused=true;
    text('Halted',reason);renderButtons();
   }
   function advance63(){
    if(stopped||paused||!el.open||page!=='live')return;
    if(!guard())return;
    const now=performance.now();
    if(document.hidden||now-lastTick>1500){pause('画面を離れたか、更新に時間がかかったため停止しました。');return}
    remaining=Math.max(0,stopAt-now);lastTick=now;
    if(remaining<=0)enter(index+1,stopAt);else paint();
   }
   function clock(){
    clearInterval(interval);paused=false;lastTick=performance.now();stopAt=lastTick+remaining;
    text('Halted','');renderButtons();interval=setInterval(advance63,100);
   }
   function run(source,solo=false){
    if(document.hidden||stopped||!source.length)return;
    voice.hush();working=true;review=solo;
    calls=source.map(c=>({...c,given:null,seen:false,star:false,heard:[],picked:false}));
    phases=phasesFor(calls,solo);paused=false;quietReason='';
    show('live');enter(0,performance.now());
    if(!stopped)clock();
   }
   function refreshSelection(){
    const n=calls.filter(c=>c.picked).length;
    text('Retry',n?'選んだ'+n+'件を直前の並びから復習':'復習したい入れ替えを選択');
    get('Retry').disabled=!n;
   }
   function finish(early){
    clearInterval(interval);voice.hush();show('recap');
    const done=calls.filter(c=>c.seen),answers=done.filter(c=>c.given!==null),wrong=answers.filter(crossed).length;
    const heard=done.reduce((n,c)=>n+c.heard.length,0);
    text('Score',answers.length?'方向の一致　'+(answers.length-wrong)+' / '+answers.length+'件':'入れ替え　'+done.length+'件を確認');
    text('Summary',(early?'途中終了 ・ ':'')+'回答なし '+(done.length-answers.length)+'件　聞き直し '+heard+'回　星 '+done.filter(c=>c.star).length+'件');
    get('Split').innerHTML=[true,false].map(own=>{
     const group=answers.filter(c=>!!c.diff===own);
     return '<div><small>'+(own?'自分の入れ替え':'他の人の入れ替え')+'</small><b>'+(group.length?group.filter(c=>!crossed(c)).length+' / '+group.length+' 一致':'回答なし')+'</b></div>';
    }).join('');
    get('Select').value='';get('Select').disabled=!done.length;
    const box=get('Cards');box.replaceChildren();
    done.forEach((c,i)=>{
     c.picked=!!c.heard.length||c.star||crossed(c);
     const b=document.createElement('button');b.type='button';b.dataset.card63=i;
     const label=c.given===null?'回答なし':crossed(c)?'回答「'+side(c.given)+'」':'回答と一致';
     const play=['入れ替え','比較ポーズ'].map(k=>[k,c.heard.filter(a=>a===k).length]).filter(([,n])=>n).map(([k,n])=>k+'を'+n+'回聞き直し');
     b.innerHTML='<span><b>'+(i+1)+'　'+order(c)+'</b><small>'+label+'　／　'+dest(c)+' ・ '+(c.from+1)+'→'+(c.to+1)+'番目</small>'+
      '<small>'+c.pose+(c.star?' ・ ★':'')+(play.length?' ／ '+play.join('、'):'')+'</small></span><i></i>';
     const card=()=>{b.setAttribute('aria-pressed',String(c.picked));b.lastElementChild.textContent=c.picked?'✓':'＋';refreshSelection()};
     b.onclick=()=>{if(guard()){get('Select').value='';c.picked=!c.picked;card()}};card();box.append(b);
    });
    get('Select').onchange=()=>{
     if(!guard()||!mode('Select'))return;
     done.forEach((c,i)=>{
      c.picked=!!({wrong:crossed(c),heard:c.heard.length,star:c.star,missed:c.given===null,own:c.diff,stay:!c.diff,all:true})[mode('Select')];
      const b=box.children[i];b.setAttribute('aria-pressed',String(c.picked));b.lastElementChild.textContent=c.picked?'✓':'＋';
     });
     refreshSelection();
    };
    refreshSelection();
   }
   get('Map').onclick=e=>{
    const b=e.target.closest('[data-mine63]');if(!b||!guard())return;
    get('Mine').value=b.dataset.mine63;dirty=true;working=true;voice.hush();plan();
   };
   get('Setup').oninput=e=>{
    if(!guard())return;
    voice.hush();
    if(e.target.id==='p63Talk'){setVoices();return}
    if(e.target.id==='p63Speaker')opts.uri=voices[+mode('Speaker')]?.voiceURI||'';
    if(e.target.id==='p63Line'||e.target.id==='p63Orders'){dirty=true;working=true}
    plan();
   };
   on('Try',()=>{
    try{
     audioSetup();
     if(!opts.on)return;
     const id=readNum('Mine');voice.say(id+'番と'+(id===12?18:12)+'番、入れ替え',true);
    }catch(e){text('AudioNote',e.message)}
   });
   on('Stop',()=>{voice.hush();text('AudioNote','試聴を止めました。')});
   on('Go',()=>{
    try{
     cfg=config();if(checked('Talk')&&voices.length)audioSetup();else opts.on=false;
     original=design(cfg);run(original);
    }catch(e){text('Plan',e.message)}
   });
   get('Decision').onclick=e=>{
    const b=e.target.closest('[data-side63]');
    if(!b||page!=='live'||paused||!guard()||phase().type!=='switch')return;
    call().given=+b.dataset.side63;renderButtons();
   };
   on('Pause',()=>{
    if(!paused){pause();return}
    if(document.hidden)return;
    clock();if(opts.on&&remaining>=1200)voice.say(phase().spoken);
   });
   on('Weak',()=>{call().star=!call().star;renderButtons()});
   on('Mute',()=>{
    voice.hush();opts.on=false;get('Talk').checked=false;get('Sound').hidden=true;
    quietReason='音声を切りました。画面で進めます。';displayAudio();
   });
   on('Replay',()=>{
    if(paused||!opts.on||!['switch','hold'].includes(phase().type))return;
    call().heard.push(phase().title);remaining=phase().ms;stopAt=performance.now()+remaining;
    voice.say(phase().spoken);paint();
    if(opts.on)text('VoiceStatus','聞き直し '+call().heard.length+'回。今の指示を最初から再生しています。');
   });
   on('End',()=>finish(true));
   on('Retry',()=>run(calls.filter(c=>c.picked),true));
   on('Repeat',()=>run(original));
   on('Edit',()=>{show('setup');working=dirty;setVoices()});
   const leave=()=>pause('画面を離れたため一時停止しました。');
   const hidden=()=>{if(document.hidden)leave();else if(!stopped)guard()};
   const closeBtn=el.querySelector('[data-close35]');
   window.addEventListener('pagehide',leave);window.addEventListener('blur',leave);window.addEventListener('hashchange',leave);
   document.addEventListener('visibilitychange',hidden);closeBtn.addEventListener('click',leave,true);el.addEventListener('cancel',leave,true);
   window.speechSynthesis?.addEventListener?.('voiceschanged',setVoices);
   release=()=>{
    if(stopped)return;
    stopped=true;clearInterval(interval);voice.dispose();
    window.removeEventListener('pagehide',leave);window.removeEventListener('blur',leave);window.removeEventListener('hashchange',leave);
    document.removeEventListener('visibilitychange',hidden);closeBtn.removeEventListener('click',leave,true);el.removeEventListener('cancel',leave,true);
    window.speechSynthesis?.removeEventListener?.('voiceschanged',setVoices);
    if(q('p36Tabs'))q('p36Tabs').hidden=false;
   };
   setVoices();
  }
  const msg=text=>{if(q('p35Msg'))q('p35Msg').textContent=text};
  function countdown(){
   const target=stage31.chosen(),plan=prepOf(),d=target?dayOf(target.date):plan?.d;
   if(!Number.isInteger(d))return '自分のペースで繰り返す';
   const delta=d-today();
   return esc(target?.n||'大会')+' ・ '+(delta<0?'大会から'+(-delta)+'日':delta?'あと'+delta+'日':'本日');
  }
  // 設定はこの練習の間だけ。鏡越しでもボタンは直接操作できる向きのまま。
  function options50(judge){
   const main=q('p35Main'),audio=q('p36Audio'),start=q(judge?'p36Begin':'p35Start');
   if(!judge){
    const week=main.querySelector('.hero35');
    q('p35Edit').insertAdjacentHTML('afterend','<details id="p50Week"><summary>この7日間の練習</summary></details>');
    q('p50Week').append(week);
    const preset=main.querySelector('[data-routine35]')?.parentElement;
    if(preset)q('p35Outline').after(preset);
   }else{
    // 抜き打ちはカテゴリーと予定時間から。復習と細かな調整は開始ボタンの下。
    main.querySelector('.j36Head').after(q('p36Kind').closest('label'));
    q('p36Kind').closest('label').after(audio);
   }
   audio.insertAdjacentHTML('beforebegin',`<section id="p50Mode">
    <div class="p50pair" role="group" aria-label="画面との距離">
     <button id="p50Near" type="button" aria-pressed="true">標準</button>
     <button id="p50Far" type="button" aria-pressed="false">離れて練習</button>
    </div>
    <div id="p50Set" hidden>
     <div id="p50Preview" aria-label="文字の見え方の例"><small>表示例 ・ キープ</small><b>フロント</b><strong>3</strong></div>
     <div id="p50Lead"><b id="p50Left"></b><button type="button" id="p50Less" aria-label="開始前の準備を5秒短くする">−5秒</button><button type="button" id="p50More" aria-label="開始前の準備を5秒長くする">＋5秒</button></div>
     <label><input type="checkbox" id="p50Mirror">鏡越しに見る（表示を左右反転）</label>
     <label id="p50Read"><input type="checkbox" id="p50Echo">ポーズ名をもう一度読み上げる</label>
     <small id="p50Hint"></small>
    </div>
   </section>`);
   audio.after(q('p35Msg'),start);
   if(!judge){
    const weak=q('p35Weak')?.closest('.box35');
    if(weak)q('p35Edit').after(weak);
    if(q('p45Jump'))q('p35Edit').after(q('p45Jump'));
   }
   const prep=q(judge?'p36prep':'p35Prep'),cap=judge?20:30;
   const seconds50=()=>Number(prep.value.normalize('NFKC').trim());
   function wait50(){
    const seconds=seconds50(),valid=Number.isInteger(seconds)&&seconds>=3&&seconds<=cap;
    q('p50Left').textContent=valid?'開始まで '+seconds+'秒':'準備を確認';
    q('p50Less').disabled=!valid||seconds<=3;q('p50More').disabled=!valid||seconds>=cap;
    if(valid){
     q('p50Less').textContent=seconds>3?'−'+Math.min(5,seconds-3)+'秒':'最短';
     q('p50More').textContent=seconds<cap?'＋'+Math.min(5,cap-seconds)+'秒':'最長';
     q('p50Less').setAttribute('aria-label',seconds>3?'準備を'+Math.min(5,seconds-3)+'秒短くする':'最短の準備時間');
     q('p50More').setAttribute('aria-label',seconds<cap?'準備を'+Math.min(5,cap-seconds)+'秒長くする':'最長の準備時間');
    }
   }
   function adjust50(by){
    if(!guard())return;
    const n=seconds50();
    if(!Number.isInteger(n)||n<3||n>cap)return;
    prep.value=Math.min(cap,Math.max(3,n+by));prep.dispatchEvent(new Event('input',{bubbles:true}));
   }
   q('p50Less').onclick=()=>adjust50(-5);q('p50More').onclick=()=>adjust50(5);
   q('p50Left').refresh50=wait50;prep.addEventListener('input',wait50);
   function view(far){
    wait50();
    q('p50Set').hidden=!far;
    q('p50Near').setAttribute('aria-pressed',String(!far));
    q('p50Far').setAttribute('aria-pressed',String(far));
    q('p50Preview').classList.toggle('mirror50',q('p50Mirror').checked);
    const local=q('p36Voice').checked&&audio.local50?.();
    q('p50Echo').disabled=!local;
    if(!local)q('p50Echo').checked=false;
    q('p50Hint').textContent=local?'復唱は4秒以上の'+(judge?'構え':'キープ')+'で、音声が収まるときに1回。'+(judge?'切り替え復習は別設定です。':'今回限りの設定です。'):audio.local50?.()?'復唱を使うには、下の「掛け声・試聴」で日本語の掛け声をオンにしてください。':'この端末で使える日本語音声がないため、復唱は使えません。';
   }
   q('p50Near').onclick=()=>view(false);q('p50Far').onclick=()=>view(true);
   q('p50Mirror').onchange=()=>view(true);
   const help=()=>view(!q('p50Set').hidden);
   audio.status50=help;
   view(false);
  }
  function voicePlan57(audio,preview,get){
   const frame=q('p36Audio');
   frame.insertAdjacentHTML('afterend',`<details id="p57Set"><summary>自分の掛け声・タイミング<small id="p57Brief"></small></summary>
    <div class="tools57">
     <div class="note57"><small id="p57Audio"></small>${btn('p57Voice','日本語の掛け声をオン')}</div>
     <label>動作名で選ぶ<select id="p57Name"></select></label>
     <div id="p57Form">
      <label>読み方（空欄なら標準）<input id="p57Word" autocomplete="off" maxlength="24"></label>
      <label>途中の合図（任意・16文字まで）<input id="p57Tip" autocomplete="off" maxlength="16" placeholder="例　目線を前へ"></label>
      <div id="p57Timing" class="two57"><label>合図の位置<select id="p57When"><option value="0">キープの半分</option><option value="1">開始から</option><option value="2">終了まで残り</option></select></label>
      <label>秒数（2〜58）<input id="p57Sec" inputmode="numeric" maxlength="2"></label></div>
      <label>残り3秒の予告<select id="p57End"><option value="0">なし</option><option value="1">あと3秒</option><option value="2">次の動作・休憩・終了</option></select></label>
     </div>
     <div id="p57Example"></div>
     <div class="two57">${btn('p57Trial','今回だけ使う')}${btn('p57Save','端末に保存','primary35')}</div>
     <div id="p57Msg" role="status"></div>
     <details id="p57Listen"><summary>読み方を聞き比べる</summary>
      <small>端末内の日本語音声で1つずつ試します。試聴は掛け声がオフでも鳴ります。</small>
      <div class="two57">${btn('p57Orig','標準の読み方')}${btn('p57Own','自分の読み方')}${btn('p57Mid','途中の合図')}${btn('p57Last','終了前の予告')}</div>
      <small id="p57Heard" role="status"></small><div id="p57Times"></div>${btn('p57Stop','試聴を止める')}
     </details>
     <details id="p57Options"><summary>使い方・変更を戻す</summary>
      <label class="check57"><input type="checkbox" id="p57Off">今回は標準の掛け声だけを使う</label>
      ${btn('p57Default','この動作を標準に戻す')}${btn('p57Undo','適用前の編集を取り消す')}
      <small>同名の動作には同じ設定を使います。通常・区間練習と途中再開で有効です。繰り返しの復唱と重なるときは補助合図を優先します。</small>
      <small>「今回だけ」はこの練習を離れるまで。保存するのは最大48動作の文字とタイミングのみ。声の録音はしません。個人情報は入力しないでください。</small>
     </details>
    </div></details>`);
   const f=k=>q('p57'+k),panel=f('Set');
   let base=raw57(),saved=read57(base),applied=saved||[],draft=applied.slice(),name='',chosen='',dirty=false,stamps={},signature='';
   const current=()=>named57(draft,name),names=()=>get()?.list||[];
   const note=(s,bad=false)=>{f('Msg').textContent=s;f('Msg').classList.toggle('error57',bad)};
   const use=()=>!f('Off').checked;
   function stop(){
    preview.stop();f('Heard').textContent='';
   }
   function invalidate(){stop();stamps={};f('Times').textContent=''}
   function audioState(){
    if(!f('Audio'))return;
    const local=!!preview.local();
    f('Audio').textContent=!local?'端末内の日本語音声なし。補助合図は画面で確認できます。':audio.on?'日本語オン ・ '+audio.rate.toFixed(2)+'倍。速度は上の「掛け声・試聴」で調整できます。':'練習は文字表示のみ。試聴で声を確かめられます。';
    f('Voice').hidden=audio.on||!local;
    for(const k of ['Orig','Own','Mid','Last'])f(k).disabled=!local||!chosen[k];
   }
   function render(){
    const z=current(),s=get(),same=s?.list.filter(v=>v===name).length||0;
    const hold=s?.hold||10,pos=s?.list.indexOf(name)??-1;
    const next=pos>=0?s.list[pos+1]||(s.rounds>1?s.list[0]:''):'';
    const one=schedule57(draft,name,hold,next);
    const count=new Set(names().filter(n=>applied.some(x=>x.name===n))).size;
    f('Brief').textContent=!use()?'標準のみ':dirty?'未適用の編集があります':count?count+'動作に設定 ・ '+(audio.on?'掛け声オン':'画面で確認'):'動作ごとの読み方・途中のひと声';
    f('Timing').hidden=!z.tip;f('Sec').disabled=!z.when;
    if(!z.tip)f('When').value='0';
    const ok=name&&short41(name,24)&&valid57(draft);
    f('Save').disabled=!ok||!saved;f('Trial').disabled=!ok;
    f('Undo').disabled=!dirty;f('Default').disabled=!name;
    f('Form').hidden=!name;
    const t=hold+'秒キープ ・ '+(same>1?'最初の登場で表示':pos>=0?'通常練習の例':'単独での例');
    const line=(at,string)=>'<div><b>'+at+'秒</b><span>'+esc(string)+'</span></div>';
    f('Example').innerHTML=!name?'<small>練習の順番と秒数を確認してください。</small>':!ok?'<small>文字に山括弧は使えません。秒数は2〜58の整数、最大48動作です。</small>':
      '<small>'+t+'</small>'+line(0,one.first)+one.events.map(e=>line(e.at,e.text)).join('')+one.reasons.map(r=>'<small>'+r+'</small>').join('');
    chosen=ok?{Orig:callName(name),Own:z.word,Mid:z.tip,Last:one.events.find(e=>e.kind==='予告')?.text}:{};
    audioState();
   }
   function fill(){
    invalidate();const z=current();f('Word').placeholder=callName(name);
    f('Word').value=z.word;f('Tip').value=z.tip;f('When').value=z.when;f('End').value=z.end;f('Sec').value=Number.isInteger(z.sec)?z.sec:'';
    render();
   }
   function update(keepName=true){
    const a=names(),all=[...new Set([...a,...draft.map(z=>z.name),...applied.map(z=>z.name)])];
    name=keepName&&all.includes(name)?name:all[0]||'';
    const sig=JSON.stringify([a,all,get()?.hold,get()?.rounds]);
    if(signature!==sig){
     signature=sig;f('Name').replaceChildren(...all.map((s,i)=>new Option((a.includes(s)?(a.indexOf(s)+1)+'　':'リスト外　')+s,s)));
     f('Name').value=name;fill();
    }else render();
   }
   function change(){
    if(!name)return;
    invalidate();
    const z={name,word:f('Word').value.trim(),tip:f('Tip').value.trim(),when:+f('When').value,end:+f('End').value,sec:3};
    if(z.tip&&z.when){const t=f('Sec').value.normalize('NFKC').trim();z.sec=/^\d{1,2}$/.test(t)?+t:NaN}
    if(!z.tip)z.when=0;
    draft=draft.filter(x=>x.name!==name);
    if(z.word||z.tip||z.end)draft.push(z);
    dirty=working=true;note('動作を切り替えて編集できます。使う前に適用か保存を押してください。');
    render();
   }
   function apply(store){
    if(!guard()||!valid57(draft))return;
    stop();
    if(store){
     if(!saved||raw57()!==base)return note('ほかの画面での変更を確認してください。上書きしません。',true);
     if(!keep(key57,draft))return note(NOSAVE,true);
     base=raw57();saved=read57(base);
    }
    applied=draft.slice();dirty=working=false;f('Off').checked=false;
    update();note(store?'端末に保存しました。音声のオン・オフは別設定です。':'今回の練習に適用しました。保存済みの設定は変わりません。');
   }
   function listen(k){
    if(!guard()||!chosen[k]||document.hidden||!el.open||!preview.local())return;
    const text=chosen[k];
    stop();f('Heard').textContent='試聴　'+text;
    preview.play(text,span=>{
     if(!el.open||!f('Times')||!mpUnlocked()||!Number.isFinite(span)||span<0)return;
     stamps[k]=span;
     const labels={Orig:'標準',Own:'自分',Mid:'途中',Last:'予告'};
     f('Heard').textContent='試聴済み　'+text;
     f('Times').textContent=Object.keys(stamps).map(key=>labels[key]+' '+stamps[key].toFixed(1)+'秒').join(' ／ ');
     if(stamps.Orig!=null&&stamps.Own!=null){
      const delta=stamps.Own-stamps.Orig;
      f('Times').textContent+='　標準との差 '+(delta>0?'＋':'')+delta.toFixed(1)+'秒';
     }
    });
   }
   f('Form').oninput=change;
   f('Name').onchange=()=>{name=f('Name').value;fill()};
   f('Trial').onclick=()=>apply(false);f('Save').onclick=()=>apply(true);
   f('Stop').onclick=stop;
   for(const k of ['Orig','Own','Mid','Last'])f(k).onclick=()=>listen(k);
   f('Default').onclick=()=>{if(!guard())return;draft=draft.filter(x=>x.name!==name);dirty=working=true;fill();note('選択した動作を標準に戻しました。適用または保存で確定します。')};
   f('Undo').onclick=()=>{draft=applied.slice();dirty=working=false;signature='';update();note('適用済みの状態に戻しました。')};
   f('Voice').onclick=()=>{
    if(!guard()||!preview.local())return;
    const input=q('p36Voice');input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}));
    render();
   };
   f('Off').onchange=()=>{stop();render()};
   panel.ontoggle=()=>{if(!panel.open)stop();else update()};
   f('Listen').ontoggle=()=>{if(!f('Listen').open)stop()};
   if(!saved)note('保存済みの文字を読み取れません。今回は端末への保存を止めました。',true);
   preview.check=()=>{if(f('Form'))render()};
   preview.reset=()=>{if(f('Form'))invalidate()};
   frame.live57=()=>{
    if(dirty){panel.open=true;note('掛け声を適用・保存するか、使い方から編集を取り消してください。',true);top();return null}
    return use()?applied:[];
   };
   const top=()=>panel.scrollIntoView({block:'start'});
   return update;
  }
  function practice(){
   const sessions=read(key);
   if(!sessions){q('p35Main').textContent='練習の保存データを確認できないため、書き込みを止めました。';return}
   const recent=sessions.filter(s=>s.d>=today()-6),prior=sessions[0],days=new Set(recent.map(x=>x.d)).size,stored=load(routineKey,null);
   const goal=stage31.progress();
   const initial={list:presets[0][1],hold:10,gap:4,prep:5,rounds:2};
   const config=stored&&goodSequence(stored.list)?stored:initial;
   const picked38=goodSequence(practice38);
   let list=picked38?practice38.slice():config.list.slice();practice38=null;
   const field=(id,l,value)=>`<label>${l}<input id="p35${id}" inputmode="numeric" maxlength="2" value="${Number.isInteger(value)?value:''}"></label>`;
   q('p35Main').innerHTML=`<div class="hero35"><small>${countdown()}</small><strong>7日間のステージ練習</strong><div class="tiles35"><span>練習日<b>${days}日</b></span><span>通した数<b>${recent.reduce((n,x)=>n+x.count,0)}回</b></span><span>練習時間<b>${time(recent.reduce((n,x)=>n+x.elapsed,0))}</b></span></div>${goal?`<small>準備 ${goal.done} / ${goal.total}　${esc(goal.next||'確認済み')}</small>`:''}</div>
   ${picked38?'<div class="box35">比較画面で選んだ課題を並べました。練習の開始前に順番・秒数を確認してください。保存済みの流れは変更していません。</div>':''}
   ${prior?.weak.length?`<div class="box35"><b>前回もう一度やりたかったポーズ</b><p>${esc(prior.weak.join(' ・ '))}</p>${btn('p35Weak','このポーズだけ練習')}</div>`:''}
   <div class="row35">${presets.map(([n],i)=>`<button type="button" data-routine35="${i}">${n}</button>`).join('')}</div>
   <div id="p35Outline" class="box35"></div>
   <p class="notice35" id="p35Msg" role="status"></p>
   <div id="p36Audio"></div>
   ${btn('p35Start','画面の合図で練習を始める','primary35 full35')}
   <details id="p35Edit"><summary>順番・秒数・周回を変える</summary>
   <div class="short35">${field('Hold','1ポーズ（3〜60秒）',config.hold)}${field('Gap','切替（0〜30秒）',config.gap)}${field('Prep','準備（3〜30秒）',config.prep)}${field('Rounds','周回数（1〜6）',config.rounds)}</div>
   <small>動作名は24文字以内、最大12個。矢印で並べ替え。</small>
   <div id="pose35Queue"></div><div class="row35">${btn('p35Add','動作を追加')}${btn('p35Remember','この流れを保存')}</div></details>

   <small class="sub35">公式の審査手順とは異なる練習例です。大会の要項に合わせて順番と秒数を設定できます。撮影・録音は行いません。画面を離れると一時停止します。</small>
   ${sessions.length?`<details><summary>練習履歴 ・ ${sessions.length}件</summary><div id="p35Past"></div>${btn('p35More','続きを表示')}</details>`:''}`;
   if(sessions.some(reviewFor)){
    q('p35Outline').insertAdjacentHTML('beforebegin',btn('p45Jump','審査の印から切り替え復習へ','full35'));
    q('p45Jump').onclick=()=>{
     if(!guard()||!ask())return;
     loadTab('judge');
     if(q('p45Set')){q('p45Set').open=true;q('p45Set').scrollIntoView({block:'start'})}
    };
   }
   function viewMore(n=8){
    const clipLine=(x,i)=>{
     const c=plan54(x.clip54);return c?.clip54?'<small>区間リピート '+esc(title54(c))+' ／ '+esc(details54(c))+'</small><button type="button" data-replay54="'+i+'">この区間を再練習</button>':''
    };
    q('p35Past').innerHTML=sessions.slice(0,n).map((x,i)=>`<div class="p35checkLine"><b>${isoOf(x.d)}　${x.count}ポーズ・${time(x.elapsed)}</b><small>${x.weak.length?'もう一度　'+esc(x.weak.join('・')):''}</small><p>${esc(x.note)}</p>${clipLine(x,i)}${reviewFor(x)?report36(x.judge36)+savedMarks45(x.judge36):''}<button type="button" data-erase35="${i}">この練習を削除</button></div>`).join('');
    q('p35More').hidden=sessions.length<=n;q('p35More').onclick=()=>viewMore(n+8);
   }
   if(sessions.length){
    viewMore();q('p35Past').onclick=e=>{
     const r=e.target.closest('[data-replay54]');
     if(r){
      if(!guard())return;
      const s=plan54(sessions[+r.dataset.replay54]?.clip54);
      if(s?.clip54&&confirm('この区間を準備'+s.prep+'秒から開始しますか？\n'+details54(s)))run(s,audio,null,null,base54);
      return
     }
     const b=e.target.closest('[data-erase35]');if(!b||!guard())return;
     const x=sessions[+b.dataset.erase35],old=read(key);
     if(!old||JSON.stringify(old.find(y=>y.id===x.id))!==JSON.stringify(x)){msg('履歴が変更されています。');return}
     if(!confirm(isoOf(x.d)+'の練習1件を削除しますか？'))return;
     if(keep(key,old.filter(y=>y.id!==x.id)))loadTab('pose');else msg(NOSAVE);
    };
   }
   function get(){
    const ns=['Hold','Gap','Prep','Rounds'].map(id=>q('p35'+id).value.normalize('NFKC').trim());
    if(ns.some(x=>!/^\d{1,2}$/.test(x)))return;
    const [hold,gap,prep,rounds]=ns.map(Number);
    if(!goodSequence(list)||!within(hold,3,60)||!within(gap,0,30)||!within(prep,3,30)||!within(rounds,1,6))return;
    return {list:list.map(s=>s.trim()),hold,gap,prep,rounds};
   }
   function outline(){
    preview54();refresh57();
    const s=get();q('p35Start').disabled=!s;q('p35Remember').disabled=!s;
    msg(s?'':'動作名と各項目の範囲を確認してください。');
    const n=s?list.length*s.rounds:0;
    q('p35Outline').innerHTML=`<b>${s?time(s.prep+s.hold*n+s.gap*(n-1))+'　'+list.length+'動作 × '+s.rounds+'周':'編集中'}</b><small>${esc(list.join(' → '))}</small>${s?'<small class="sub35">準備 '+s.prep+'秒　キープ '+s.hold+'秒　切替 '+s.gap+'秒</small>':''}`;
   }
   function paint(){
    q('pose35Queue').innerHTML=list.map((n,i)=>`<div><b>${i+1}</b><input maxlength="24" aria-label="動作${i+1}" data-poseinput35="${i}" value="${esc(n)}">${[-1,1,0].map((by,k)=>`<button type="button" data-move35="${i}:${by}" aria-label="${i+1}番を${['上へ','下へ','削除'][k]}"${by?i+by<0||i+by>=list.length?' disabled':'':list.length===1?' disabled':''}>${['↑','↓','×'][k]}</button>`).join('')}</div>`).join('');
    q('p35Add').disabled=list.length>=12;
    root.querySelectorAll('[data-routine35]').forEach(b=>b.setAttribute('aria-pressed',String(JSON.stringify(presets[+b.dataset.routine35][1])===JSON.stringify(list))));
    outline();
   }
   root.querySelectorAll('[data-routine35]').forEach(b=>b.onclick=()=>{list=presets[+b.dataset.routine35][1].slice();paint()});
   if(q('p35Weak'))q('p35Weak').onclick=()=>{list=prior.weak.slice();paint()};
   q('p35Edit').oninput=e=>{const i=e.target.dataset.poseinput35;if(i!==undefined)list[+i]=e.target.value;outline()};
   q('pose35Queue').onclick=e=>{
    const b=e.target.closest('[data-move35]');if(!b)return;
    const [i,by]=b.dataset.move35.split(':').map(Number);
    if(by)[list[i],list[i+by]]=[list[i+by],list[i]];else list.splice(i,1);
    paint();
   };
   q('p35Add').onclick=()=>{if(list.length<12){list.push('');paint();q('pose35Queue').querySelector('div:last-child input').focus()}};
   q('p35Remember').onclick=()=>{const s=get();if(guard()&&s)msg(keep(routineKey,s)?'この端末に保存しました。':NOSAVE)};
   const preview57={},audio=voiceSetup(false,preview57);
   options50(false);
   const refresh57=voicePlan57(audio,preview57,get);
   let base54=raw54();const saved54=resume54(base54);
   const already54=saved54&&sessions.some(x=>x.id===saved54.id);
   const section54=`<details id="p54Set">
    <summary>区間リピート・途中再開<small id="p54Hint"></small></summary>
    <div class="tools54">
     <div id="p54Saved" hidden></div>
     <p>苦手なつなぎだけ反復。元の順番・秒数は変わりません。</p>
     <div class="pair54"><label>最初の動作<select id="p54First"></select></label><label>最後の動作<select id="p54Last"></select></label></div>
     <div class="pair54">${btn('p54Solo','最初の1つだけ')}${btn('p54Duo','次へのつなぎ')}</div>
     <div id="p54Preview" role="status"></div>
     <div class="pair54">
      <label>繰り返し（周）<select id="p54Rounds">${[1,2,3,4,5,6].map(v=>'<option'+(v===3?' selected':'')+'>'+v+'</option>').join('')}</select></label>
      <label>周の間の休憩（秒）<input id="p54Rest" inputmode="numeric" maxlength="2" value="10"></label>
      <label>キープ（秒）<input id="p54Hold" inputmode="numeric" maxlength="2"></label>
      <label>動作の切替（秒）<input id="p54Gap" inputmode="numeric" maxlength="2"></label>
     </div>
     <small id="p54Explain"></small>
     ${btn('p54Begin','この区間だけ開始','primary35 full35')}
     <small>画面の距離と掛け声は通常練習と共通です。練習中は一時停止から中断位置をこの端末に残せます。</small>
    </div></details>`;
   q('p35Start').insertAdjacentHTML('afterend',section54);
   const f54=id=>q('p54'+id);
   if(base54!==null){
    const box=f54('Saved');box.hidden=false;
    if(saved54&&!already54){
     const {s,step,clock,done,far,mirror,quiet}=saved54,steps=schedule54(s),p=steps[step];
     box.innerHTML=`<small>${isoOf(saved54.d)} の中断 ・ ${title54(s)}</small>
      <b>${esc(s.list[p.i%s.list.length])}　${p.caption} 残り${Math.ceil(p.sec-clock)}秒</b>
      <p>${Math.floor(p.i/s.list.length)+1} / ${s.rounds}周　完了 ${done.length} ・ スキップ ${p.i-done.length}　残り ${time(Math.ceil(duration54(steps,step)-clock))}</p>
      <progress max="${s.rounds*s.list.length}" value="${done.length}" aria-label="完了した動作"></progress>
      <small>${esc(details54(s))}</small>
      <small>${far?mirror?'離れて練習・鏡表示':'離れて練習':'標準表示'} ／ ${quiet?'消音のまま':'現在の掛け声設定'}。開くだけでは進みません。</small>
      ${btn('p54Open','続きから開く（停止中）','full35')}
      <small>再開前と続きは、最後に保存した日の練習1件として記録します。</small>`;
     const section=document.createElement('details'),holder=document.createElement('div');
     section.id='p54New';section.innerHTML='<summary>別の区間で練習する</summary>';
     while(box.nextSibling)holder.append(box.nextSibling);
     section.append(holder);box.after(section);
     f54('Open').onclick=()=>{
      if(!guard())return;
      if(base54!==raw54()||read(key)?.some(x=>x.id===saved54.id)!==false){msg(stale54);return}
      run(s,{...audio},null,saved54,base54);
     };
    }else box.textContent=base54===false?'この端末の保存先を開けません。':already54?'すでに練習履歴に保存済みです。':'この中断データは読み取れません。上書きはしません。';
    if(base54){
     box.insertAdjacentHTML('beforeend',btn('p54Clear','中断データだけ消す','full35'));
     f54('Clear').onclick=()=>{
      if(!guard()||!confirm('この端末の中断データ1件だけを削除しますか？ 練習履歴は残ります。'))return;
      if(erase54(base54)){box.remove();if(f54('New'))f54('New').open=true;f54('Hint').textContent='中断データを消しました。';base54=null}
      else box.insertAdjacentHTML('beforeend','<p>削除できません。開き直して確認してください。</p>');
     };
    }
   }
   let names54='',linked54=true;
   const entered54=id=>{
    const t=f54(id).value.normalize('NFKC').trim();return /^\d{1,2}$/.test(t)?Number(t):NaN
   };
   function preview54(){
    const src=get(),first=f54('First'),end=f54('Last'),signature=JSON.stringify(list);
    if(names54!==signature){
     const oldFirst=first.selectedIndex,oldEnd=end.selectedIndex;
     for(const box of [first,end])box.replaceChildren(...list.map((n,i)=>new Option((i+1)+'　'+(n.trim()||'未入力'),String(i))));
     first.selectedIndex=Math.min(list.length-1,Math.max(0,oldFirst));end.selectedIndex=Math.min(list.length-1,oldEnd<0?1:oldEnd);
     names54=signature;
    }
    if(src&&linked54){f54('Hold').value=src.hold;f54('Gap').value=src.gap}
    const from=first.selectedIndex,to=end.selectedIndex,size=list.length,rounds=entered54('Rounds');
    const part=from<=to?list.slice(from,to+1):list.slice(from).concat(list.slice(0,to+1));
    f54('Rest').disabled=rounds===1;f54('Gap').disabled=part.length===1;f54('Duo').disabled=size<2;
    const s=src&&plan54({list:part.map(x=>x.trim()),prep:src.prep,hold:entered54('Hold'),rounds,
     gap:part.length===1?0:entered54('Gap'),clip54:{from,to,size,rest:rounds===1?0:entered54('Rest')}});
    f54('Begin').disabled=!s;
    f54('Hint').textContent=base54!==null?(saved54&&!already54?'中断あり　続きから開く':'中断データを確認'):'苦手なところだけ選んで練習';
    f54('Preview').innerHTML=s?`<span>${title54(s)}　・　準備 ${s.prep}秒</span><b>${esc(s.list.join(' → '))}</b>
     <strong>${time(duration54(schedule54(s)))}　<small>${s.list.length}動作 × ${rounds}周</small></strong>`:'秒数と動作名を確認してください。';
    f54('Explain').textContent=src?'キープ3〜60秒、切替0〜30秒、休憩0〜60秒。周の境目では切替の代わりに休憩を入れます。':'通常練習の設定を確認してください。';
    return s;
   }
   f54('Set').oninput=e=>{
    if(e.target===f54('Hold')||e.target===f54('Gap'))linked54=false;
    preview54();
   };
   f54('Set').onchange=preview54;
   f54('Solo').onclick=()=>{f54('Last').selectedIndex=f54('First').selectedIndex;preview54()};
   f54('Duo').onclick=()=>{f54('Last').selectedIndex=(f54('First').selectedIndex+1)%list.length;preview54()};
   f54('Begin').onclick=()=>{if(!guard())return;const s=preview54();if(s)run(s,audio,null,null,base54)};
   q('p35Start').onclick=()=>{const s=get();if(guard()&&s)run(s,audio,null,null,base54)};
   q('p35Start').insertAdjacentHTML('afterend',btn('p59Film','ポージング動画見比べ　›','full35'));
   q('p59Film').onclick=()=>film59(get());
   const intro=document.createElement('section');intro.id='p67Intro';
   intro.innerHTML=`<b>鏡の前で、合図に合わせてポーズ</b>
    <p>スマホを置いて、表示された姿勢を保ちます。切替の合図で次の姿勢へ。撮影も動画の準備も不要です。</p>
    <div><button type="button" id="p67Try">30秒の練習をセット</button></div>
    <small>準備5秒 → 正面10秒 → 切替5秒 → 背面10秒</small>`;
   const outlineBox=q('p35Outline'),presetsRow=q('p35Main').querySelector('[data-routine35]')?.parentElement;
   q('p35Main').prepend(intro);
   const categories=document.createElement('details');
   categories.id='p67Presets';categories.innerHTML='<summary>部門・動きから練習を選ぶ</summary><small>動きの例です。秒数や順番は下で調整できます。</small><div id="p67Class"></div>';
   if(presetsRow)categories.append(presetsRow);
   intro.after(categories,outlineBox);
   const choose67=(next,quick=false)=>{
    if(!guard())return;
    if(changed67&&!confirm('編集中の流れを入れ替えますか？ 保存してある流れは残ります。'))return;
    list=[...next];changed67=false;
    if(quick){
     q('p35Prep').value='5';q('p35Hold').value='10';q('p35Gap').value='5';q('p35Rounds').value='1';
     q('p35Prep').dispatchEvent(new Event('input',{bubbles:true}));
    }
    changed67=false;categories.open=false;paint();
    q('p35Start').textContent='この流れで練習を始める';
    outlineBox.scrollIntoView({block:'nearest'});
   };
   let changed67=false;
   q('p35Edit').addEventListener('input',()=>{changed67=true;q('p35Start').textContent='この流れで練習を始める'});
   q('p35Edit').addEventListener('click',e=>{if(e.target.closest('button:not(#p35Remember)')){changed67=true;q('p35Start').textContent='この流れで練習を始める'}});
   q('p67Try').onclick=()=>choose67(books[0][1],true);
   books.forEach(([title,moves],i)=>{
    const b=document.createElement('button');b.type='button';b.dataset.class67=i;
    b.textContent=title+' ・ '+moves.length+'動作';b.onclick=()=>choose67(moves);
    q('p67Class').append(b);
   });
   root.querySelectorAll('[data-routine35]').forEach(b=>b.onclick=()=>choose67(presets[+b.dataset.routine35][1]));
   q('p35Start').before(q('p35Msg'));
   q('p35Remember').addEventListener('click',()=>{if(q('p35Msg')?.textContent.includes('保存しました'))changed67=false});
   q('p59Film').textContent='撮った動画でポーズを見比べる　›';
   q('p59Film').insertAdjacentHTML('beforebegin','<div class="p67alt"><b>撮影済みの動画があるとき</b><small>姿勢を保ち始めた瞬間と、終わる直前を並べて見直します。</small></div>');
   q('p36AudioTitle').textContent='掛け声と合図音を設定・試聴';
   if(q('p35Weak'))q('p35Weak').addEventListener('click',()=>{q('p35Start').textContent='この流れで練習を始める'});
   paint();
  }

  // ポージング動画はこの画面にいる間だけ。静止画の書き出し・通信・自動保存はしない。
  function film59(config){
   if(!el.open||q('p59Room')||!guard())return;
   const old=release,main=q('p35Main'),tabs=q('p36Tabs'),scroll=el.scrollTop;
   q('p36Stop')?.click();
   const room=document.createElement('div');room.id='p59Room';
   main.after(room);main.hidden=tabs.hidden=true;el.scrollTop=0;
   const hold=config?.hold||10,names=[...new Set(config?.list||[])];
   const f=id=>room.querySelector('#p59'+id),b=(k,t,style='')=>btn('p59'+k,t,style);
   const select59=(k,label,a,val)=>`<label>${label}<select id="p59${k}">${a.map(([id,t])=>`<option value="${id}" ${val===id?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
   const pad=t=>t.toFixed(2)+'秒';
   room.innerHTML=`<div class="bar59"><b>ポージング動画見比べ</b>${b('Back','練習へ戻る')}</div>
    <div id="p59Info">
     <div class="lead59"><strong>キープ中に肩や肘が下がっていないか見比べる</strong><p>2つの場面を自分で選びます。自動採点やフォーム解析は行いません。</p>
      <p>① 正面から全身が映り、同じポーズを数秒保っている動画を選びます。</p>
      <p>② 再生位置を動かし、姿勢が決まったら A、崩す直前を B に指定。「A と B を見比べる」を押します。</p></div>
     <p>許可のある場所で、自分だけが映った動画を使ってください。ここでの選択・比較は端末内。動画や静止画は送信・保存しません。</p>
    </div>
    <input id="p59File" type="file" accept="video/mp4,video/webm,video/quicktime,video/x-m4v" hidden>
    <div id="p59Load">${b('Pick','自分のポージング動画を選ぶ','go59')}<small>端末で再生できる動画・最大300MB、10分まで。音声は再生しません。</small></div>
    <div id="p59Edit" hidden>
     <div id="p59Screen"></div>
     <input type="range" id="p59Time" min="0" max="1" step="0.01" value="0" aria-label="動画の位置">
     <div class="bar59"><b id="p59Clock"></b>${b('Jump','A から '+hold+'秒後へ')}</div>
     <div class="play59">${b('Less','−0.1秒')+b('Play','再生')+b('More','＋0.1秒')}<select id="p59Speed" aria-label="再生速度"><option value="1">1倍</option><option value="0.5">0.5倍</option><option value="0.25">0.25倍</option></select></div>
     <div class="two59">${b('A','A にする')+b('B','B にする')}</div>
     <div class="two59" id="p59Marks"></div>
     ${b('Compare','A と B を見比べる','go59')}
     <small id="p59Hint"></small>
     <div class="two59">${b('Swap','A を残し別動画へ')+b('Reset','動画を閉じる')}</div>
    </div>
    <div id="p59Look" hidden>
     <div id="p59Heading"></div>
     <canvas id="p59Board" width="720" height="520" aria-label="AとBの比較図"></canvas>
     <div id="p59Modes">${['並べる','境界','重ねる','A','B'].map((x,i)=>b('Mode'+i,x)).join('')}</div>
     <label id="p59Slider"><span></span><input type="range" id="p59Blend" min="0" max="100" value="50"></label>
     <div class="two59">${b('Grid','補助線')+b('Point','同じ点を比べる')}</div>
     <div id="p59Measure" hidden><p id="p59Prompt"></p><div class="two59">${b('Redo','点を打ち直す')+b('Clear','点を消す')}</div></div>
     <div id="p59Advice">
     ${select59('Focus','次に見るところ',[['0','足の位置・向き'],['1','両肩の位置'],['2','腕・肘の高さ'],['3','目線や顔の向き'],['4','キープの終わり']],'0')}
     <p id="p59Note"></p></div>
     ${b('Again','場面を選び直す','wide59')}
     <small>比較は画面上の見え方だけです。カメラの角度や距離、画角が違うと結果も変わります。姿勢の自動採点はしません。</small>
    </div>
    <div id="p59Choice" hidden>
      ${select59('Pose','動画で確認したポーズ',names.map((n,i)=>[i,n]),0)}
      ${b('Solo','このポーズを区間練習にセット','wide59')}
    </div>
    <div id="p59Alert" role="status"></div>
    <div id="p59Cover" hidden>${b('Reveal','映像を再表示','go59')+b('Drop','映像を消して戻る','wide59')}</div>`;
   const board=f('Board'),ctx=board.getContext('2d'),alert=t=>f('Alert').textContent=t;
   let video=null,url='',serial=0,ready=false,frameId=0,gone=false,hide=false;
   let shots=[null,null],points=[],mode=0,grid=false,picking=false,blend=50,cut=50,areas=[],switching=false;
   const active=()=>!gone&&room.isConnected&&el.open&&guard();
   const pause=()=>{video?.pause();cancelAnimationFrame(frameId);f('Play').textContent='再生'};
   const wipe=c=>{if(c){c.width=1;c.height=1}};
   function dropVideo(){
    ready=false;pause();
    if(video){
     const source=video;video=null;
     source.removeAttribute('src');source.load();source.remove();
    }
    if(url)URL.revokeObjectURL(url);url='';
    f('File').value='';
   }
   function reset(keepA=false){
    dropVideo();points=[];picking=false;areas=[];wipe(board);
    for(let i=keepA?1:0;i<2;i++){wipe(shots[i]?.c);shots[i]=null}
    f('Marks').replaceChildren();f('Load').hidden=false;f('Info').hidden=keepA;
    f('Edit').hidden=f('Look').hidden=f('Choice').hidden=true;alert('');
    f('Pick').textContent=keepA?'B 用の動画を選ぶ':'自分のポージング動画を選ぶ';
    if(keepA)alert('A は保持しています。B 用の動画を選んでください。');
   }
   const beforeClose=()=>{
    if(gone)return;
    reset();gone=true;room.remove();tabs.hidden=main.hidden=false;
    document.removeEventListener('visibilitychange',cover);window.removeEventListener('pagehide',leave);
    window.removeEventListener('hashchange',leave);room.classList.remove('private59');
   };
   release=()=>{beforeClose();old()};
   function leave(){
    if(gone)return;
    beforeClose();release=old;el.scrollTop=scroll;
   }
   function cover(){
    if(!document.hidden||gone||hide||!video&&!shots[0])return;
    pause();hide=true;
    room.classList.add('private59');
    f('Cover').hidden=false;el.scrollTop=0;
   }
   document.addEventListener('visibilitychange',cover);
   window.addEventListener('pagehide',leave);window.addEventListener('hashchange',leave);
   f('Reveal').onclick=()=>{
    if(!active()||document.hidden)return;
    hide=false;f('Cover').hidden=true;room.classList.remove('private59');
   };
   f('Drop').onclick=f('Back').onclick=leave;
   function markState(){
    const a=shots[0],t=a?.time+hold;
    f('Jump').hidden=!a||a.id!==serial;
    f('Jump').disabled=!ready||!video||t>=video.duration;
    f('Swap').disabled=!a;f('Compare').disabled=!shots.every(Boolean);
    for(let i=0;i<2;i++){
     const name=i?'B':'A';
     f(name).disabled=!ready||video.seeking||video.readyState<2||(!a&&i===1);
     f(name).textContent=name+(shots[i]?' を更新':i?' 終わりを指定':' 始めを指定');
    }
    f('Hint').textContent=!a?'① 姿勢が決まった瞬間で「A 始めを指定」を押します。':!shots[1]?'② 姿勢を崩す直前まで進め、「B 終わりを指定」を押します。'+(a.id===serial&&f('Jump').disabled?'残り時間が短いため手動で選択してください。':''):'③「A と B を見比べる」を押します。小さい画像で元の時刻に戻れます。';
   }
   function refresh(){
    if(!ready||!video)return;
    f('Clock').textContent=pad(video.currentTime)+' / '+pad(video.duration);
    f('Time').value=video.currentTime;
    const title=video.paused?'再生':'停止';
    if(f('Play').textContent!==title)f('Play').textContent=title;
    if(video.paused||video.seeking||f('A').disabled)markState();
   }
   let tick59=0;
   function progress(now=0){
    if(!video||video.paused||gone)return;
    if(!mpUnlocked()){guard();return}
    if(!now||now-tick59>=60){tick59=now;refresh()}
    frameId=requestAnimationFrame(progress);
   }
   function seek(t){
    if(!active()||!ready||hide)return;
    pause();video.currentTime=Math.max(0,Math.min(t,Math.max(0,video.duration-.001)));refresh();
   }
   function choose(keep){
    if(!active())return;
    pause();switching=keep;f('File').click();
   }
   f('Pick').onclick=()=>choose(!!shots[0]);
   f('Swap').onclick=()=>choose(true);
   f('Reset').onclick=()=>{reset();el.scrollTop=0};
   f('File').onchange=()=>{
    const file=f('File').files?.[0];f('File').value='';
    if(!file||!active())return;
    if(!file.size||file.size>300*1024*1024||!/^(?:video\/(?:mp4|webm|quicktime|x-m4v))$/i.test(file.type)){
     alert('300MB以内のMP4、WebM、MOV動画を選んでください。');return;
    }
    reset(switching);serial++;
    const current=document.createElement('video');video=current;
    current.muted=true;current.defaultMuted=true;current.playsInline=true;current.preload='auto';
    current.disablePictureInPicture=true;current.disableRemotePlayback=true;
    const live=()=>current===video&&!gone;
    const fail=t=>{if(live()){reset(!!shots[0]);alert(t+(shots[0]?' A は残っています。':''))}};
    current.onerror=()=>fail('動画を開けませんでした。別の動画を選んでください。');
    current.onloadedmetadata=()=>{
     if(!live())return;
     if(!Number.isFinite(current.duration)||current.duration<=0||current.duration>600||!current.videoWidth||!current.videoHeight)return fail('長さが確認できる10分以内の動画を選んでください。');
     f('Time').max=current.duration;
    };
    current.onloadeddata=()=>{
     if(!live()||!active())return;
     ready=true;current.playbackRate=+f('Speed').value;
     f('Load').hidden=f('Info').hidden=true;
     f('Edit').hidden=false;alert('');marks();refresh();el.scrollTop=0;
    };
    current.onseeking=current.onseeked=current.oncanplay=current.onpause=current.onended=()=>{if(live())refresh()};
    current.onplay=()=>{if(live()){cancelAnimationFrame(frameId);progress()}};
    f('Screen').append(current);alert('動画を開いています…');
    try{url=URL.createObjectURL(file);current.src=url;current.load()}catch{fail('動画を読み込めませんでした。')}
   };
   f('Play').onclick=()=>{
    if(!active()||!ready||hide)return;
    if(video.paused){
     const now=video;now.play().catch(e=>{if(video===now&&e.name!=='AbortError')alert('再生できません。シークバーで場面を選んでください。')});
    }else pause();
   };
   f('Speed').onchange=()=>{if(ready)video.playbackRate=+f('Speed').value};
   f('Time').oninput=e=>seek(+e.target.value);
   f('Less').onclick=()=>seek(video.currentTime-.1);f('More').onclick=()=>seek(video.currentTime+.1);
   f('Jump').onclick=()=>seek(shots[0].time+hold);
   function marks(){
    const row=f('Marks');row.replaceChildren();
    shots.forEach((s,i)=>{
     if(!s)return;
     const t=document.createElement('button');t.type='button';t.dataset.seek59=i;
     t.append(s.c,document.createTextNode((i?'B':'A')+' '+pad(s.time)+(s.id!==serial?' 別動画':'')));
     t.disabled=s.id!==serial;t.onclick=()=>seek(s.time);row.append(t);
    });
   }
   function capture(i){
    if(!active()||hide||!ready||video.seeking||video.readyState<2)return;
    pause();
    if(i===0&&shots[0]&&shots[0].id!==serial&&!confirm('前の動画の A を消し、今の動画で置き換えますか？'))return;
    const c=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(video.videoWidth,video.videoHeight));
    c.width=Math.max(1,Math.round(video.videoWidth*scale));c.height=Math.max(1,Math.round(video.videoHeight*scale));
    try{c.getContext('2d').drawImage(video,0,0,c.width,c.height)}catch{wipe(c);alert('静止画を取得できません。別の場面で試してください。');return}
    wipe(shots[i]?.c);
    shots[i]={time:video.currentTime,id:serial,c};points=[];picking=false;
    marks();refresh();alert('');
   }
   f('A').onclick=()=>capture(0);f('B').onclick=()=>capture(1);
   function draw(){
    if(gone||!shots.every(Boolean))return;
    const a=shots[0].c,b=shots[1].c,ratio=a.height/a.width,duo=mode===0;
    const w=800,gap=8,slot=duo?(w-gap)/2:w;
    board.width=w;board.height=Math.round(Math.min(810,Math.max(280,slot*ratio)));
    const h=board.height;
    ctx.fillStyle='#122b31';ctx.fillRect(0,0,w,h);areas=[];
    function image(c,i,off){
     const s=Math.min(slot/c.width,h/c.height),dx=c.width*s,dy=c.height*s,x=off+(slot-dx)/2,y=(h-dy)/2;
     areas[i]={x,y,w:dx,h:dy};
     ctx.drawImage(c,x,y,dx,dy);
    }
    if(mode!==4)image(a,0,0);
    if(mode!==3){
     ctx.save();
     if(mode===1){ctx.beginPath();ctx.rect(w*cut/100,0,w,h);ctx.clip()}
     if(mode===2)ctx.globalAlpha=blend/100;
     image(b,1,duo?slot+gap:0);ctx.restore();
    }
    if(mode===1){ctx.fillStyle='white';ctx.fillRect(w*cut/100-2,0,4,h)}
    function line(x,y,u,v){
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
     ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,.34)';ctx.stroke();
     ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.stroke();
    }
    areas.forEach((r,i)=>{
     if(grid&&(duo||i===0||mode===4)){
      for(let t=1;t<6;t++){
       line(r.x,r.y+r.h*t/6,r.x+r.w,r.y+r.h*t/6);
       line(r.x+r.w*t/6,r.y,r.x+r.w*t/6,r.y+r.h);
      }
     }
     if(duo||mode===3||mode===4||mode===1){
      const x=i&&(duo||mode===1)?w-70:10;
      ctx.fillStyle=i?'#ffda80':'#82f0be';ctx.fillRect(x,10,60,52);
      ctx.fillStyle='#123b38';ctx.font='bold 35px sans-serif';ctx.fillText(i?'B':'A',x+17,49);
     }
     const p=points[i];
     if(!p)return;
     const x=r.x+p.x*r.w,y=r.y+p.y*r.h;
     line(r.x,y,r.x+r.w,y);line(x,r.y,x,r.y+r.h);
     ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.fillStyle=i?'#ffda80':'#82f0be';ctx.fill();
     ctx.lineWidth=4;ctx.strokeStyle='#122b31';ctx.stroke();
    });
    for(let i=0;i<5;i++)f('Mode'+i).setAttribute('aria-pressed',String(mode===i));
    f('Grid').setAttribute('aria-pressed',String(grid));f('Point').setAttribute('aria-pressed',String(picking));
    f('Slider').hidden=mode!==1&&mode!==2;
    f('Blend').value=mode===1?cut:blend;
    f('Slider').querySelector('span').textContent=mode===1?'左 A ／ 右 B ・ 境界 '+cut+'%':'B の濃さ '+blend+'%';
    f('Measure').hidden=!picking&&!points.length;
    f('Redo').hidden=points.length===0;
    f('Prompt').textContent=points.length<2?(points.length?'次に B':'A')+' で、比べたい同じ目印をタップ。':summary();
   }
   function summary(){
    const [a,b]=points;
    const diff=(n,title,up,down)=>{
     const v=Math.round(Math.abs(n)*1000)/10;
     return v===0?title+'の差 0%':(n>0?up:down)+'へ'+title+'の'+v+'%';
    };
    return 'A → B　'+diff(b.x-a.x,'画面幅','右','左')+' ／ '+diff(b.y-a.y,'高さ','下','上')+'。選んだ点の映像内の位置差です。実際の距離ではありません。';
   }
   function set(m){mode=m;draw()}
   for(let i=0;i<5;i++)f('Mode'+i).onclick=()=>{if(!active())return;if(picking){picking=false;points=[]}set(i)};
   f('Blend').oninput=e=>{if(mode===1)cut=+e.target.value;else blend=+e.target.value;draw()};
   f('Grid').onclick=()=>{grid=!grid;draw()};
   f('Point').onclick=f('Redo').onclick=()=>{
    if(!active())return;
    picking=true;points=[];set(3);el.scrollTop=0;
   };
   f('Clear').onclick=()=>{picking=false;points=[];set(0)};
   board.onclick=e=>{
    if(!picking||!active()||hide)return;
    const r=areas[points.length],bounds=board.getBoundingClientRect();
    const x=((e.clientX-bounds.left)*board.width/bounds.width-r.x)/r.w,y=((e.clientY-bounds.top)*board.height/bounds.height-r.y)/r.h;
    if(!within(x,0,1)||!within(y,0,1)){f('Prompt').textContent='余白を避け、映像内をタップしてください。';return}
    points.push({x,y});
    if(points.length===2){picking=false;set(0)}else set(4);
   };
   f('Focus').onchange=()=>{
    f('Note').textContent=[
      'つま先とかかとの見える位置を順に確認。床の同じ線を基準にしてみましょう。',
      '両肩を結ぶラインや、耳と肩の間の見え方に違いはありますか？',
      '肘や手首に点を置いて、構えた直後と終わりの高さを比べてみましょう。',
      '顔を向けた方向や、目線の高さを同じ目印と見比べてみましょう。',
      '切り替える直前の0.1秒前に戻り、どの部分が先に動くかを見てみましょう。'
    ][+f('Focus').value];
   };
   f('Compare').onclick=()=>{
    if(!active()||!shots.every(Boolean)||hide)return;
    pause();
    const [a,b]=shots;
    const diff=a.id===b.id?'間隔 '+pad(Math.abs(a.time-b.time))+(b.time<a.time?'（B が先）':''):'別動画 ・ 撮り方の違いに注意';
    const aspect=Math.abs(a.c.width/a.c.height/(b.c.width/b.c.height)-1)>.02;
    f('Heading').innerHTML='A '+pad(a.time)+'　／　B '+pad(b.time)+'<small>'+diff+(aspect?' ・ 縦横比が異なります':'')+'</small>';
    f('Edit').hidden=true;f('Look').hidden=false;f('Choice').hidden=!names.length;
    f('Focus').onchange();alert('');el.scrollTop=0;set(0);
   };
   f('Again').onclick=()=>{
    if(!active())return;
    f('Edit').hidden=false;f('Look').hidden=f('Choice').hidden=true;
    picking=false;if(points.length===1)points=[];el.scrollTop=0;
   };
   f('Solo').onclick=()=>{
    const i=config?.list.indexOf(names[+f('Pose').value]);
    if(!active()||!Number.isInteger(i)||i<0||!confirm('映像と比較結果を閉じ、この動作だけを区間練習に設定しますか？ まだ再生は始まりません。'))return;
    leave();
    q('p54Set').open=true;if(q('p54New'))q('p54New').open=true;
    q('p54First').selectedIndex=i;q('p54Solo').click();
    q('p54Set').scrollIntoView({block:'start'});
   };
  }
  function voiceSetup(isJudge,custom=null){
   const opts=voiceSettings(isJudge),host=q('p36Audio');
   host.innerHTML=`<details class="j36Audio"><summary id="p36AudioTitle">掛け声・試聴</summary>
    <div class="checks35"><label><input type="checkbox" id="p36Voice" ${opts.on?'checked':''}>日本語の掛け声</label><label><input type="checkbox" id="p35Sound" ${opts.beep?'checked':''}>合図音</label></div>
    <label>端末内の日本語音声<select id="p36Speaker"></select></label>
    <div class="short35"><label>速度　<output id="p36Speed"></output><input type="range" min=".7" max="1.4" step=".05" id="p36Rate" value="${opts.rate}"></label>
    <label>音量　<output id="p36Loud"></output><input type="range" min="10" max="100" step="5" id="p36Volume" value="${opts.volume}"></label></div>
    <label>掛け声の長さ<select id="p36Style"><option value="mc">進行の声も入れる</option><option value="short">ポーズ名と切替だけ</option></select></label>
    <label>試聴する言葉<select id="p36Sample">${sampleWords.map(w=>'<option>'+w+'</option>').join('')}</select></label>
    <div class="row35">${btn('p36Test','試聴')}${btn('p36Stop','停止')}${btn('p36Keep','音声設定を保存')}</div>
    <small id="p36Status" role="status"></small>
    <small class="sub35">端末内の日本語音声のみ。見つからない場合、掛け声は画面と合図音で代用します。無音にする場合は両方オフ。設定の保存は通常練習と共通です。</small></details>`;
   let personal=false;
   const api=window.speechSynthesis,info=t=>{
    if(host.isConnected&&q('p36Status'))q('p36Status').textContent=t;
    if(personal&&host.isConnected&&q('p57Heard'))q('p57Heard').textContent=t;
    if(personal&&host.isConnected&&q('p41AudioNote'))q('p41AudioNote').textContent=t;
   };
   const voice=narrator(opts,info);
   host.local50=()=>!!voice.selected();
   if(custom){
    custom.play=(text,measure)=>{personal=true;voice.enable();voice.say(text,true,measure)};
    custom.local=()=>!!voice.selected();
    custom.stop=()=>{if(personal){voice.hush();info('');personal=false}};
   }
   const update=()=>{
    const speech=opts.on?(voice.selected()?'日本語':'音声なし・合図音'):opts.beep?'合図音':'画面のみ';
    q('p36AudioTitle').textContent='掛け声・試聴　'+speech;
    q('p36Speed').textContent=opts.rate.toFixed(2)+'倍';
    q('p36Loud').textContent=opts.volume+'%';
    if(custom?.check)custom.check();host.status50?.();
   };
   function list(){
    if(!host.isConnected)return;
    const a=voice.voices(),selected=voice.selected();
    q('p36Speaker').innerHTML='<option value="">'+(a.length?'端末内から自動選択':'日本語音声が見つかりません')+'</option>'+
      a.map(v=>'<option value="'+esc(v.voiceURI)+'">'+esc(v.name)+'</option>').join('')+
      (opts.uri&&!selected?'<option value="'+esc(opts.uri)+'">保存した音声は利用できません</option>':'');
    q('p36Speaker').value=opts.uri;
    update();
   }
   q('p36Style').value=opts.style;
   function change(){
    if(custom?.reset)custom.reset();
    voice.hush();opts.on=q('p36Voice').checked;opts.beep=q('p35Sound').checked;
    opts.rate=+q('p36Rate').value;opts.volume=+q('p36Volume').value;
    opts.uri=q('p36Speaker').value;opts.style=q('p36Style').value;update();info('');
   }
   host.oninput=change;host.onchange=change;
   q('p36Test').onclick=()=>{if(!guard())return;custom?.stop();voice.enable();voice.say(q('p36Sample').value,true)};
   q('p36Stop').onclick=()=>{voice.hush();info('試聴を停止しました。')};
   q('p36Keep').onclick=()=>{if(guard())info(keep(voiceKey,opts)?'この端末に保存しました。':NOSAVE)};
   const inactive=()=>{if(document.hidden)voice.hush()},stop=()=>voice.hush();
   host.firstElementChild.ontoggle=e=>{if(!e.target.open&&!personal)voice.hush()};
   document.addEventListener('visibilitychange',inactive);window.addEventListener('pagehide',stop);
   window.addEventListener('blur',stop);
   api?.addEventListener?.('voiceschanged',list);list();
   release=()=>{
    document.removeEventListener('visibilitychange',inactive);window.removeEventListener('pagehide',stop);
    window.removeEventListener('blur',stop);api?.removeEventListener?.('voiceschanged',list);voice.dispose();
   };
   return opts;
  }
  function judge(){
   const sessions=read(key);
   if(!sessions){q('p35Main').textContent='履歴を読み込めません。';return}
   const recent=sessions.map(reviewFor).filter(Boolean).slice(0,3),last=recent[0],weak=[];
   recent.forEach(r=>r.tags.forEach((v,i)=>{const n=r.config.list[i];if(v>1&&!weak.includes(n)&&weak.length<12)weak.push(n)}));
   const mine=load(routineKey,null)?.list,custom=goodSequence(mine)?[...new Set(mine)]:[];
   const lists=[...books,['通常の保存メニュー',custom],['直近の課題',weak]];
   const old=load(judgeKey,null),s=configOK(old)?old:{kind:0,list:books[0][1],low:5,high:10,lead:4,gap:3,rest:10,rounds:2,prep:5,cue:2,shuffle:true,variable:true,blind:true};
   if(s.kind>2||s.list.some(n=>!books[s.kind][1].includes(n))){s.kind=0;s.list=books[0][1]}
   const field=(id,n,min,max)=>`<label>${n}<input type="number" inputmode="numeric" min="${min}" max="${max}" id="p36${id}" value="${s[id]}"></label>`;
   const tick=(k,n)=>`<label><input type="checkbox" id="p36${k}" ${s[k]?'checked':''}>${n}</label>`;
   q('p35Main').innerHTML=`<div class="hero35 j36Head"><small>${countdown()}</small><strong>抜き打ち審査リハーサル</strong><p id="p36Brief"></p><small id="p36Plan"></small></div>
    <details id="p45Set"><summary id="p45Open">切り替え復習<small>2つのポーズを選ぶ・出題ごとの印を見直す</small></summary><div id="p45Panel" class="p45wrap"></div></details>
    <label>練習するカテゴリー<select id="p36Kind">${lists.map(([l,a],i)=>a.length?'<option value="'+i+'">'+l+'</option>':'').join('')}</select></label>
    <details id="p36Bank"><summary id="p36BankTitle">出題するポーズ</summary><div class="checks35" id="p36Choices"></div></details>
    <details id="p41Set">
     <summary>自分用のコール表 <small id="p41Tag"></small></summary>
     <div id="p41Board" class="p41card">
      <small id="p41Span"></small>
      <div class="p41pick">${btn('p41Left','‹')}<select aria-label="調整するポーズ" id="p41Pose"></select>${btn('p41Right','›')}</div>
      <label>読み上げる呼び名<input id="p41Voice" autocomplete="off" maxlength="24"></label>
      <div class="p41pair">
        <label>構え（秒）<input id="p41Lead" type="number" min="3" max="8" inputmode="numeric"></label>
        <label>キープ（秒）<input id="p41Hold" type="number" min="3" max="30" inputmode="numeric"></label>
      </div>
      <small>空欄は共通設定。構えは3〜8秒、キープは3〜30秒。</small>
      <label>自分への一言<input id="p41Memo" maxlength="22" autocomplete="off" placeholder="例　目線を正面に"></label>
      <details id="p41Extra"><summary>直前の合図・出題順・初期化</summary>
       <label>このポーズに入る前の合図<input id="p41GapWord" maxlength="14" autocomplete="off" placeholder="例　ゆっくり右を向いて"></label>
       ${btn('p41TryGap','この合図を試す','full35')}
       <small>最初の出題では流れません。切替の秒数に収まる短い言葉にしてください。</small>
       <div class="p41bar">${btn('p41Up','順番を前へ')}${btn('p41Down','順番を後へ')}</div>
       <small>順番を動かすと抽選をオフにします。</small>
       ${btn('p41Reset','このポーズだけ共通設定に戻す','full35')}
      </details>
      <div id="p41TestLine"></div>
      <div class="p41bar p41tools"><button id="p41Hear" type="button" data-p41main>声を試す</button>${btn('p41ListenHint','一言を試す')}${btn('p41Hush','停止')}</div>
      <small id="p41AudioNote" class="p41status" role="status"></small>
      <div id="p41Hint" role="status"></div>
     </div>
     <label><input id="p41Listen" type="checkbox">声を先に聞いてポーズを当てる</label>
     <small>構えの間だけ名前を伏せ、キープ時に答えを表示します。音声が使えない場合は文字で進みます。</small>
     <label><input id="p41Coach" type="checkbox">キープで「自分への一言」も読む</label>
     <small id="p41Help"></small>
     <small id="p41Errors" class="p41status p41bad" role="status"></small>
     <details id="p41Order"><summary>出題表と練習時間</summary><div id="p41OrderBody"></div></details>
     <details id="p41Library"><summary id="p41ShelfTitle">名前を付けて保存・呼び出す</summary>
       <small>この端末に最大6件。ポーズ・順番・秒数・一言を保存します。声の種類や音量は共通の「掛け声・試聴」で設定します。</small>
       <label>練習名<input id="p41Title" autocomplete="off" maxlength="22" placeholder="例　本番前の通し"></label>
       ${btn('p41Save','今のコール表を保存','full35')}
       <div id="p41Stash"></div>
       <small class="p41status" id="p41Note" role="status"></small>
     </details>
    </details>
    <div id="p36Audio"></div>
    <details id="p36Options"><summary>出題・秒数・休憩を変える</summary>
     <div class="checks35">${tick('shuffle','順番を抽選する')}${tick('variable','保持秒数を変える')}${tick('blind','出題まで伏せる')}</div>
     <div class="short35">${field('low','保持（3〜30秒）',3,30)}${field('high','最長保持（秒）',3,30)}
      ${field('lead','構え（3〜8秒）',3,8)}${field('gap','切替（2〜10秒）',2,10)}
      ${field('rounds','周回数（1〜4）',1,4)}${field('rest','周回休憩（0〜60秒）',0,60)}
      ${field('prep','準備（3〜20秒）',3,20)}${select('p36Cue','切替の掛け声',['ナチュラル','スイッチ','交互に呼ぶ'],s.cue)}</div>
     <small>抽選では各周に全ポーズを1回ずつ出します。2種なら最初を抽選して交互に。長い掛け声が切れる場合は、構えを長くしてください。「出題まで伏せる」を外すと次の動作と残秒が見えます。</small>
     ${btn('p36Save','標準の審査設定として保存','full35')}</details>
    <p class="notice35" role="status" id="p35Msg"></p>
    ${btn('p36Begin','リハーサル開始','primary35 full35')}
    <small class="sub35">アプリ独自の練習例です。順番・時間・切替の掛け声は大会の公式進行と異なります。周囲に十分なスペースを確保し、つらければ中止してください。</small>
    <div id="p36Ref"></div><div id="p41Study"></div>
    ${last?`<div class="box35"><b>前回の審査練習</b>${report36(last)}${weak.length?'<small>直近3回までの課題　'+esc(weak.join('、'))+'</small>'+btn('p36Focused','課題だけを練習','full35'):''}${btn('p41Restore','前回の設定から調整','full35')}${btn('p36Replay','前回と同じ出題順・秒数で開始','full35')}</div>`:''}`;
   const at41=id=>q('p41'+id);
   const editorVoice={};
   const audio=voiceSetup(true,editorVoice),by=id=>q('p36'+id);
   options50(true);
   let active41='',order41=[],name41='',snapshot41='',saved41=shelves41(),dirty41=false;
   let cues41=new Map();
   const changed41=(personal=false)=>{
    dirty41=true;
    if(personal)working=true;
    at41('Note').textContent='';
   };
   const status41=t=>at41('Note').textContent=t;
   const stop41=()=>{
    editorVoice.stop?.();at41('AudioNote').textContent='';at41('Hint').textContent='';
   };
   editorVoice.reset=stop41;
   editorVoice.check=()=>{
    if(!at41('Help'))return;
    const need=at41('Listen').checked||at41('Coach').checked;
    at41('Help').textContent=!need?'':!audio.on?'音声がオフです。「掛け声・試聴」で日本語の掛け声をオンにしてください。':!editorVoice.local?.()?'端末内の日本語音声が見つかりません。文字で進みます。':'';
   };
   const ids41=[['Voice','voice'],['Memo','memo'],['GapWord','gapWord'],['Lead','lead'],['Hold','hold']];
   const setFields41=(n,r)=>{
    active41=n;
    const x=cues41.get(n)||blank41(n);
    for(const [id,k] of ids41)at41(id).value=Number.isNaN(x[k])?'':x[k]||'';
    at41('Voice').placeholder=callName(n);
    at41('Pose').value=String(r.list.indexOf(n));
   };
   const duration41=(r,x)=>x.hold?x.hold+'秒':r.low+(r.high===r.low?'':'〜'+r.high)+'秒';
   function paint41(r,ok){
    const card=at41('Board'),list=r.list;card.hidden=!list.length;
    editorVoice.check();
    if(snapshot41!==JSON.stringify(list)){
     snapshot41=JSON.stringify(list);
     at41('Pose').innerHTML=list.map((n,j)=>'<option value="'+j+'">'+esc(n)+'</option>').join('');
     if(list.length)setFields41(list.includes(active41)?active41:list[0],r);
    }
    const count=r.cues41?.length||0;
    at41('Tag').textContent=[name41,count?'個別設定 '+count+'種':'呼び名・構え・キープ',r.listen41?'声を先に':'',r.coach41?'一言あり':''].filter(Boolean).join(' ／ ');
    at41('Save').disabled=!ok||!saved41;
    by('blind').disabled=!!r.listen41;
    const invalid=(r.cues41||[]).find(x=>!validCues41({...r,cues41:[x]}));
    at41('Errors').textContent=invalid?invalid.name+'の秒数・文字を確認してください。構え3〜8秒、キープ3〜30秒。記号 < > は使えません。':!ok?'時間・出題内容を確認してください。':'';
    if(!list.length){at41('OrderBody').textContent='ポーズを選んでください。';return}
    const i=list.indexOf(active41),x=cue41(r,active41);
    at41('Span').textContent=(i+1)+' / '+list.length+'　'+(r.shuffle?'順番は抽選':'順番固定');
    at41('Left').disabled=at41('Up').disabled=i<=0;
    at41('Right').disabled=at41('Down').disabled=i>=list.length-1;
    at41('Lead').placeholder=Number.isInteger(r.lead)?'共通 '+r.lead:'共通';
    at41('Hold').placeholder=Number.isInteger(r.low)&&Number.isInteger(r.high)?duration41(r,blank41(active41)):'共通';
    at41('Reset').disabled=!cues41.has(active41);
    at41('Hear').disabled=!!invalid;
    at41('ListenHint').disabled=!x.memo||!!invalid;
    at41('TryGap').disabled=!x.gapWord||!!invalid;
    at41('TestLine').textContent=ok?'構え '+(x.lead||r.lead)+'秒　→　キープ '+duration41(r,x):'設定を確認中';
    const label=ok?time(length36(r,r.low))+(length36(r,r.low)!==length36(r,r.high)?'〜'+time(length36(r,r.high)):''):'編集中';
    at41('OrderBody').innerHTML='<b>'+label+' ／ '+r.rounds+'周</b><small>'+(r.shuffle?'順番は各周で抽選します。':'表示の順番で出題します。')+'</small><ol>'+list.map(n=>{
     const c=cue41(r,n);
     return '<li><b>'+esc(n)+'</b>'+(c.voice?'<small>声　'+esc(c.voice)+'</small>':'')+(ok?'<small>構え '+(c.lead||r.lead)+'秒 ・ 保持 '+duration41(r,c)+'</small>':'')+(c.gapWord?'<small>直前　'+esc(c.gapWord)+'</small>':'')+(c.memo?'<small>一言　'+esc(c.memo)+'</small>':'')+'</li>';
    }).join('')+'</ol>';
   }
   function select41(i){
    const r=config();if(!r.list[i])return;
    stop41();setFields41(r.list[i],r);refresh();
   }
   function move41(delta){
    const a=config().list,i=a.indexOf(active41),j=i+delta;
    if(!a[j])return;
    [a[i],a[j]]=[a[j],a[i]];
    order41=a;
    by('shuffle').checked=false;changed41(true);refresh();
   }
   at41('Left').setAttribute('aria-label','前のポーズを調整');
   at41('Right').setAttribute('aria-label','次のポーズを調整');
   at41('Left').onclick=()=>select41(config().list.indexOf(active41)-1);
   at41('Right').onclick=()=>select41(config().list.indexOf(active41)+1);
   at41('Pose').onchange=()=>select41(+at41('Pose').value);
   at41('Up').onclick=()=>move41(-1);
   at41('Down').onclick=()=>move41(1);
   for(const [id,k] of ids41)at41(id).oninput=()=>{
    if(!active41)return;
    stop41();changed41(true);
    const x=cues41.get(active41)||blank41(active41),field=at41(id);
    x[k]=field.type==='number'?(field.validity.badInput?NaN:field.value===''?0:field.valueAsNumber===0?NaN:field.valueAsNumber):field.value.trim();
    if(hasCue41(x)||!Number.isFinite(x.lead)||!Number.isFinite(x.hold))cues41.set(active41,x);
    else cues41.delete(active41);
    refresh();
   };
   at41('Reset').onclick=()=>{
    if(!confirm(active41+'の個別設定をリセットしますか？ 保存済みの表は変わりません。'))return;
    stop41();changed41(true);cues41.delete(active41);setFields41(active41,config());refresh();
   };
   function preview41(kind){
    if(!guard())return;
    stop41();
    const r=config(),name=active41,c=cue41(r,name);
    const text=kind==='lead'?audible41(r,name):kind==='memo'?c.memo:c.gapWord;
    if(!text)return;
    editorVoice.play(text,seconds=>{
     if(!at41('Hint')||name!==active41||!Number.isFinite(seconds)||seconds<=0)return;
     const plan=config(),cue=cue41(plan,name);
     const span=kind==='lead'?cue.lead||plan.lead:kind==='memo'?cue.hold||plan.low:plan.gap;
     const target=Math.ceil(seconds+.35),hint=at41('Hint');
     const label=kind==='lead'?'構え':kind==='memo'?'最短キープ':'切替';
     hint.textContent='読み上げ 約'+seconds.toFixed(1)+'秒';
     if(!Number.isInteger(span))return;
     hint.textContent+=' ／ '+label+' '+span+'秒。';
     if(target<=span){hint.textContent+=' 試聴では時間内です。';return}
     if(kind!=='lead'||target>8){hint.textContent+=' 途中で切れる場合は短い言葉に変えてください。';return}
     hint.textContent+=' 余裕を持たせますか？';
     const change=document.createElement('button');change.type='button';change.className='full35';
     change.id='p41Extend';change.textContent='この構えを '+target+'秒にする';
     change.onclick=()=>{
      if(!guard()||name!==active41)return;
      at41('Lead').value=target;at41('Lead').oninput();
      at41('AudioNote').textContent='このポーズの構えを '+target+'秒に変更しました。';
     };
     hint.append(change);
    });
   }
   at41('Hear').onclick=()=>preview41('lead');
   at41('ListenHint').onclick=()=>preview41('memo');
   at41('TryGap').onclick=()=>preview41('gap');
   at41('Hush').onclick=stop41;
   at41('Listen').onchange=()=>{if(at41('Listen').checked)by('blind').checked=true;changed41(true);refresh()};
   at41('Coach').onchange=()=>{changed41(true);refresh()};
   at41('Set').ontoggle=()=>{if(!at41('Set')?.open)editorVoice.stop?.()};
   function use41(p,label='',focus=''){
    stop41();
    cues41=new Map((p.cues41||[]).map(x=>[x.name,{...x}]));
    order41=p.list.slice();active41=focus||order41[0];snapshot41='';
    name41=label;at41('Title').value=label;
    if(p.kind>=3){
     const original=lists[p.kind];
     if(!original[1].length)by('Kind').add(new Option(original[0],String(p.kind)));
     original[1]=[...new Set([...original[1],...p.list])];
    }
    by('Kind').value=String(p.kind);
    for(const id of ['low','high','lead','gap','rounds','rest','prep'])by(id).value=p[id];
    for(const id of ['shuffle','variable','blind'])by(id).checked=p[id];
    by('Cue').value=p.cue;at41('Listen').checked=!!p.listen41;at41('Coach').checked=!!p.coach41;
    if(p.listen41)by('blind').checked=true;
    bank(true,p);dirty41=false;working=false;
   }
   const safe41=()=>!dirty41||confirm('編集中の出題設定を置き換えますか？ 保存済みのコール表は変わりません。');
   function library41(selected=0){
    const area=at41('Stash');
    if(!saved41){area.textContent='保存済みの表が読み込めないため上書きを止めました。';return}
    if(!saved41.length){area.textContent='';return}
    area.innerHTML='<label>保存済み '+saved41.length+' / 6件<select id="p41Pick">'+saved41.map(({name},i)=>'<option value="'+i+'">'+esc(name)+'</option>').join('')+'</select></label><small id="p41Brief"></small><div class="p41bar">'+btn('p41Load','呼び出す')+btn('p41Delete','削除')+'</div>';
    at41('Pick').value=selected;
    const current=()=>saved41[+at41('Pick').value];
    const detail=()=>{
     const {plan}=current();
     at41('Brief').textContent=plan.list.length+'種 × '+plan.rounds+'周 ／ 最長 '+time(length36(plan,plan.high))+' ／ '+plan.list.join('・');
    };
    at41('Pick').onchange=detail;detail();
    at41('Load').onclick=()=>{
     if(!guard()||!safe41())return;
     const {plan,name}=current();
     use41(plan,name);at41('Library').open=false;at41('Set').scrollIntoView({block:'start'});
     msg('「'+name+'」を呼び出しました。');
    };
    at41('Delete').onclick=()=>{
     if(!guard()||!confirm('「'+current().name+'」のコール表だけを消しますか？ 練習履歴は残ります。'))return;
     const next=saved41.filter(x=>x!==current());
     if(!store41(next))return;
     if(name41&&!saved41.some(x=>x.name===name41)){name41='';at41('Title').value='';refresh()}
     status41('保存した表を消しました。');
    };
   }
   function store41(xs){
    if(!saved41||JSON.stringify(shelves41())!==JSON.stringify(saved41)){status41('保存内容が変わりました。開き直して確認してください。');return false}
    if(!keep(cueKey41,xs)){status41(NOSAVE);return false}
    saved41=xs;library41();return true;
   }
   at41('Save').onclick=()=>{
    const plan=config(),name=at41('Title').value.trim();
    if(!guard()||!saved41||!configOK(plan)||length36(plan,plan.high)>1200)return;
    if(!name||!short41(name,22)){status41('練習名は22文字以内で入力してください。< > は使えません。');return}
    const older=saved41.filter(x=>x.name!==name);
    if(older.length>=6){status41('保存は6件までです。既存の名前で上書きするか、不要な表を削除してください。');return}
    if(older.length!==saved41.length&&!confirm('「'+name+'」の保存内容を上書きしますか？'))return;
    if(store41([{name,plan},...older])){
     name41=name;dirty41=false;working=false;refresh();status41('この端末に「'+name+'」を保存しました。');
    }
   };
   library41();
   by('Kind').value=s.kind;
   function bank(useSaved=false,from=s){
    const kind=+by('Kind').value,[name,pool,url]=lists[kind];
    by('Choices').innerHTML=pool.map((n,i)=>`<label><input type="checkbox" value="${i}" ${!useSaved||from.list.includes(n)?'checked':''}>${esc(n)}</label>`).join('');
    by('Ref').innerHTML=!url?'':`<small>${kind===2?'クラシックの自由選択ではマスキュラーを除きます。':kind===0?'一般の前後2ポーズの練習例です。':''}<a class="link" target="_blank" rel="noopener noreferrer" href="https://fwj.jp/competition/${url}/">FWJの${name}区分を確認 ↗</a></small>`;
    refresh();
   }
   function config(){
    const kind=+by('Kind').value;
    const r={kind,cue:+by('Cue').value,list:[...by('Choices').querySelectorAll('input:checked')].map(b=>lists[kind][1][+b.value])};
    for(const id of ['shuffle','variable','blind'])r[id]=by(id).checked;
    for(const id of ['low','high','lead','gap','rounds','rest','prep'])r[id]=by(id).valueAsNumber;
    if(!r.variable)r.high=r.low;
    r.list=order41.filter(n=>r.list.includes(n)).concat(r.list.filter(n=>!order41.includes(n)));
    const entries=r.list.filter(n=>cues41.has(n)).map(n=>({...cues41.get(n)}));
    if(entries.length)r.cues41=entries;
    if(at41('Listen').checked){r.listen41=true;r.blind=true}
    if(at41('Coach').checked)r.coach41=true;
    return r;
   }
   function refresh(){
    const r=config(),ok=configOK(r)&&length36(r,r.high)<=1200;
    if(q('p50Left'))q('p50Left').refresh50?.();
    by('high').disabled=!r.variable;
    paint41(r,ok);
    by('Brief').textContent=ok?time(length36(r,r.low))+(length36(r,r.low)===length36(r,r.high)?'':' 〜 '+time(length36(r,r.high)))+'　'+r.list.length+'種 × '+r.rounds+'周':'設定を確認してください';
    by('Plan').textContent=ok?(r.cues41?.some(x=>x.hold)?'個別キープ ・ ':'保持 '+r.low+(r.low===r.high?'':'〜'+r.high)+'秒 ・ ')+(r.shuffle?'順番ランダム':'選択順')+' ・ '+(r.blind?'先読みなし':'予告あり'):'';
    by('BankTitle').textContent='出題するポーズ　'+r.list.length+' / '+lists[r.kind][1].length;
    by('Begin').disabled=by('Save').disabled=!ok;
    by('Save').hidden=r.kind>2;
    msg(ok?'':!r.list.length?'ポーズを1つ以上選んでください。':r.high<r.low?'最長保持は最初の秒数以上にしてください。':configOK(r)?'1回の練習は最長20分です。周回や秒数を減らしてください。':'各欄の範囲で整数を入力してください。');
   }
   by('Choices').onchange=()=>{stop41();changed41();refresh()};
   by('Options').oninput=by('Options').onchange=()=>{changed41();refresh()};
   by('Kind').onchange=()=>{stop41();order41=[];name41='';at41('Title').value='';changed41();bank()};
   by('Save').onclick=()=>{
    if(!guard()||!configOK(config()))return;
    if(!keep(judgeKey,config())){msg(NOSAVE);return}
    dirty41=false;working=false;msg('この端末に保存しました。');
   };
   const start=(r,replay)=>{
    if(!guard()||!configOK(r)||length36(r,r.high)>1200)return;
    const calls=replay?replay.calls.map(({name,sec,round})=>({name,sec,round})):callsFor(r);
    run(r,audio,calls);
   };
   if(by('Focused'))by('Focused').onclick=()=>{by('Kind').value='4';by('Kind').onchange();by('Bank').open=true;el.scrollTop=0};
   if(by('Replay'))by('Replay').onclick=()=>{
    if(!working||safe41())start(last.config,last);
   };
   if(at41('Restore'))at41('Restore').onclick=()=>{
    if(!guard()||!safe41())return;
    use41(last.config);at41('Set').open=true;at41('Library').open=false;
    at41('Set').scrollIntoView({block:'start'});msg('前回の設定を出しました。順番や秒数は開始時に再抽選します。');
   };
   by('Begin').onclick=()=>start(config());
   use41(s);
   function recent41(){
    const group=sessions.map(reviewFor).filter(Boolean).slice(0,5);
    if(!group.length)return;
    const stats=new Map();
    group.forEach(r=>r.calls.forEach(c=>{
     if(c.result==='pending')return;
     if(!stats.has(c.name))stats.set(c.name,{name:c.name,n:0,done:0,redo:0,repeat:0,reveal:0,latest:r});
     const x=stats.get(c.name);x.n++;x.done+=Number(c.result==='done');
     x.redo+=num41(c,'redo41');x.repeat+=num41(c,'repeat41');x.reveal+=num41(c,'reveal41');
    }));
    const sorted=[...stats.values()].sort((a,b)=>(b.repeat+b.redo+b.reveal+b.n-b.done)-(a.repeat+a.redo+a.reveal+a.n-a.done));
    const retry=last.config.list.filter(n=>trouble41(last,n));
    const target=at41('Study');
    target.innerHTML=(retry.length?`<div class="p41fix"><b>もう一度確認したいコール</b><small>前回の印・中断・聞き直し・やり直し・文字確認から選びました。</small><p>${retry.map(esc).join('、')}</p>
      ${btn('p41Fix','その動作だけ調整する','full35')}</div>`:'')+
      `<details class="p41events"><summary>直近${group.length}回のコール別振り返り</summary>
      <small>出題された動作を集計。同じポーズ名はまとめます。コール名を選ぶと、そのポーズの直近の設定だけを取り出して調整できます。</small><div class="p41list">${sorted.map(({name,n,done,redo,repeat,reveal},j)=>`<div><button type="button" class="full35" data-p41pick="${j}">${esc(name)}</button><small>完了 ${done} / ${n}　聞き直し ${repeat}回<br>やり直し ${redo}回　文字確認 ${reveal}回</small></div>`).join('')}</div></details>`;
    function rehearse(r,list){
     if(!guard()||!safe41())return;
     const p={...r.config,list:list.slice(),cues41:(r.config.cues41||[]).filter(x=>list.includes(x.name)).map(x=>({...x})),rounds:1,shuffle:false};
     use41(p);changed41();
     at41('Set').open=true;at41('Library').open=false;
     at41('Set').scrollIntoView({block:'start'});
     msg('1周・順番固定で取り出しました。元の設定や履歴は変わりません。');
    }
    if(retry.length)at41('Fix').onclick=()=>rehearse(last,retry);
    target.querySelectorAll('[data-p41pick]').forEach(b=>b.onclick=()=>{const x=sorted[+b.dataset.p41pick];rehearse(x.latest,[x.name])});
   }
   function connect45(){
    const get=n=>q('p45'+n),wrap=get('Panel'),area=get('Set');
    const groups=sessions.filter(s=>reviewFor(s));
    const select45=(id,label,values)=>'<label>'+label+'<select id="p45'+id+'">'+values.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></label>';
    const sec=(id,label,min,max,v)=>'<label>'+label+'<input type="number" id="p45'+id+'" inputmode="numeric" step="1" min="'+min+'" max="'+max+'" value="'+v+'"></label>';
    const two=(a,b)=>'<div class="p45pair">'+a+b+'</div>';
    const total=(v,t)=>'<div><small>'+t+'</small><b>'+v+'</b></div>';
    const list=(n,values)=>get(n).replaceChildren(...values.map((t,i)=>new Option(t,String(i))));
    const options=groups.length?[['last','前回'],['five','直近5回'],['month','30日間'],['plan','今のコール表']]:[['plan','今のコール表']];
    let choices=[],choice=null,names=[],started=false,trial=null,tick=0,base=null;
    wrap.innerHTML=two(select45('Period','対象',options),select45('Type','練習したいこと',[['pair','切り替え'],['solo','1つの動作']]))+
     '<div class="p45stack" id="p45FromLog">'+
      select45('Filter','絞り込み',[['all','全て ・ 見直しの多い順'],['mark','課題に印あり'],['voice','声・聞き直し・やり直し'],['ok','安定の印あり']])+
      '<label id="p45PickLabel">練習する動作<select id="p45Pick"></select></label></div>'+
     '<div id="p45FromPlan" class="p45stack"><label>最初の動作<select id="p45A"></select></label><label id="p45To">次の動作<select id="p45B"></select></label></div>'+
     '<div id="p45None" class="p45stack" hidden><p id="p45Reason"></p>'+btn('p45UseCurrent','今のコール表から選ぶ')+'</div>'+
     '<div id="p45Work" class="p45stack">'+
      '<div class="p45hero" id="p45Hero"></div>'+
      '<details id="p45Trend"><summary>今回と前回の印・内訳</summary>'+
       '<label class="p45check"><input type="checkbox" id="p45Match">最初に表示した条件と同じ秒数だけ</label>'+
       '<div id="p45Past"></div></details>'+
      '<div class="p45pair" id="p45Tools">'+btn('p45Flip','逆向きも練習')+btn('p45One','後の動作に集中')+'</div>'+
      '<div class="p45trio">'+sec('Gap','切替 秒',2,10,3)+sec('Lead','構え 秒',3,8,4)+sec('Loops','周回',1,4,2)+'</div>'+
      '<details id="p45Fine"><summary>キープと休憩・掛け声の調整</summary><div class="p45stack">'+
       two(sec('First','最初の保持 秒',3,30,5),sec('Second','次の保持 秒',3,30,5))+
       two(sec('Wait','準備 秒',3,20,5),sec('Rest','周の間の休み 秒',0,60,10))+
       select45('Word','次の動作の直前',[['saved','コール表の合図'],['switch','スイッチ'],['custom','短い言葉を入れる']])+
       '<label id="p45Prompt">切替で読む短い言葉<input type="text" maxlength="14" id="p45WordText" autocomplete="off"></label>'+
       btn('p45Original','この動作の秒数に戻す')+'</div></details>'+
      select45('Mode','練習時の音',[['mute','画面だけ'],['voice','呼び名と切替'],['listen','声を先に聞いて構える'],['guide','進行・保存した一言も読む']])+
      '<small id="p45Text"></small>'+
      '<div class="p45hero" id="p45Schedule"></div>'+
      '<div id="p45Error" class="p45msg" role="status"></div>'+
      btn('p45Start','復習を開始','go45')+
      two(btn('p45Sample','順番に声を試す'),btn('p45Stop','試聴を停止'))+
      '<div id="p45Preview" class="p45msg" role="status"></div>'+
      '<small>試聴は音が出ます。端末内の日本語音声だけを使います。声の種類・音量・速さは下の「掛け声・試聴」で設定できます。録音しません。</small>'+
      btn('p45Send','この順番でコール表を編集')+
      '<small>コール表に移すのは順番・秒数・合図と一言です。音のオン・オフは通常の設定に戻ります。保存済みの設定は書き換えません。</small></div>';
    const fromNow=()=>get('Period').value==='plan';
    const pair=()=>get('Type').value==='pair';
    const available=()=>{
     if(get('Period').value==='month')return groups.filter(s=>s.d>=today()-29);
     return groups.slice(0,get('Period').value==='five'?5:1);
    };
    function stop(message=''){
     clearTimeout(tick);tick=0;
     if(trial){trial.dispose();trial=null}
     if(get('Preview'))get('Preview').textContent=message;
     if(get('Stop'))get('Stop').disabled=true;
    }
    const audioOpts=()=>({...audio,beep:false,on:get('Mode').value!=='mute',style:get('Mode').value==='guide'?'mc':'short',screen45:true});
    function play(){
     if(!guard()||document.hidden)return;
     stop();const r=prepare();if(!r)return;
     stop41();
     const pieces=[];
     r.list.forEach((name,i)=>{
      const u=cue41(r,name);
      if(i)pieces.push([u.gapWord||(r.cue===0||r.cue===2&&i%2?'ナチュラル':'スイッチ'),r.gap,'切替']);
      pieces.push([audible41(r,name),u.lead||r.lead,'構え']);
      if(r.coach41&&u.memo)pieces.push([u.memo,u.hold||r.low,'一言']);
     });
     let index=0;const spans=[];
     const speaker=trial=narrator({...audioOpts(),on:true},status=>{
      if(trial===speaker)get('Preview').textContent=status;
     });
     if(!speaker.selected()){stop('端末内の日本語音声がありません。画面だけで練習できます。');return}
     get('Stop').disabled=false;
     function next(){
      if(!el.open||!el.isConnected||!guard()||document.hidden||!area.open||trial!==speaker){stop();return}
      if(index>=pieces.length){stop(spans.join('\n')+'\n再生時間はこの端末での目安です。');return}
      const [word,slot,label]=pieces[index++];
      speaker.say(word,true,seconds=>{
       if(trial!==speaker)return;
       spans.push(label+'　'+seconds.toFixed(1)+'秒 ／ 枠'+slot+'秒'+(seconds>slot?'　長いため途中で切れる場合あり':''));
       tick=setTimeout(next,250);
      });
     }
     next();
    }
    const showNone=text=>{
     get('None').hidden=false;get('Work').hidden=true;get('Reason').textContent=text;
     get('UseCurrent').hidden=fromNow();choice=null;
    };
    function find(){
     if(!guard())return;
     stop();const now=fromNow();
     get('FromLog').hidden=now;get('FromPlan').hidden=!now;get('To').hidden=!pair();
     if(now){
      base=config();
      if(!configOK(base)||pair()&&base.list.length<2){
       get('FromPlan').hidden=true;showNone(pair()?'下の出題欄から2つ以上のポーズを選び、秒数を確認してください。':'下の出題内容と秒数を確認してください。');return;
      }
      list('A',base.list);list('B',base.list);get('B').value='1';
      choose();return;
     }
     const filter=get('Filter').value;
     choices=catalog45(available(),pair()).filter(x=>filter==='all'||filter==='mark'&&x.marked||
       filter==='ok'&&x.stable||filter==='voice'&&(x.repeat||x.events.some(e=>e.flags&8)));
     list('Pick',choices.map(x=>x.names.join(' → ')+'　印 '+x.marked+' / '+x.events.length));
     get('PickLabel').hidden=!choices.length;
     if(!choices.length){
      showNone('この条件に合う記録はありません。切替は同じ周で直前の動作を完了したときだけ数えます。');return;
     }
     choose();
    }
    function choose(){
     if(!guard())return;
     stop();
     if(fromNow()){
      const a=+get('A').value,b=+get('B').value;
      if(pair()&&a===b){showNone('異なるポーズを選んでください。');return}
      names=pair()?[base.list[a],base.list[b]]:[base.list[a]];
      choice={names,plan:base,events:[],holds:names.map(n=>cue41(base,n).hold||base.low)};
     }else{
      choice=choices[+get('Pick').value];
      if(!choice)return;
      names=choice.names.slice();
     }
     display();
    }
    function compare(){
     if(!choice?.events.length)return;
     const x=choice.events[0];
     const exact=get('Match').checked;
     const events=choice.events.filter(e=>!exact||e.sec===x.sec&&e.lead===x.lead&&(!pair()||e.gap===x.gap&&e.first===x.first&&e.firstLead===x.firstLead));
     const ids=[...new Set(events.map(v=>v.id))].slice(0,2);
     const summary=ids.map((id,j)=>{
      const rows=events.filter(e=>e.id===id);
      return '<p><b>'+(j?'その前':'直近')+' '+isoOf(rows[0].d)+'</b>　'+rows.length+'回 ／ '+(pair()?'切替に印 ':'課題 ')+rows.filter(v=>v.flags&(pair()?4:15)).length+'</p>';
     }).join('');
     get('Past').innerHTML=summary+
      (ids.length===1?'<small>この条件では比較できる以前の記録がありません。</small>':'')+
      events.slice(0,12).map(e=>'<div class="p45line"><span>'+isoOf(e.d)+' ・ '+e.round+'周<br>'+state45(e)+'</span><span>'+labels45(e.flags)+'<br>'+(pair()?'切替 '+e.gap+'・':'')+'構え '+e.lead+'・保持 '+e.sec+'秒</span></div>').join('')+
       '<small>'+events.length+'件中、最大12件を表示。秒数を絞ると、上の集計は残して内訳だけを切り替えます。安定は後の動作への印です。</small>';
    }
    get('Match').onchange=()=>{if(guard())compare()};
    function display(){
     const x=choice,events=x.events;
     get('Work').hidden=false;get('None').hidden=true;
     get('Tools').hidden=!pair();
     get('Hero').innerHTML='<small>'+(events.length?'出題 '+events.length+'回 ／ 完了 '+x.done+'回':'今の設定から組む練習')+'</small>'+
      '<strong>'+names.map(esc).join(' → ')+'</strong>'+
      (events.length?'<div class="p45trio">'+total(x.marked,pair()?'切替に印':'見直し')+total(x.stable,'安定')+total(x.empty,'印なし')+'</div>':'')+
      (events.length?'<small>本人の印を集計。印なしは評価に含めません。</small>':'');
     get('Trend').hidden=!events.length;
     get('Match').checked=false;
     compare();
     resetSeconds();
    }
    function resetSeconds(){
     if(!choice)return;
     const x=choice.plan,c=cue41(x,names.at(-1));
     for(const [k,v] of [['Gap',x.gap],['Lead',c.lead||x.lead],['First',choice.holds[0]],['Second',choice.holds.at(-1)],['Loops',2],['Wait',x.prep],['Rest',x.rest]])get(k).value=v;
     get('Word').value=choice.reverse?'switch':'saved';get('WordText').value=c.gapWord||'';
     get('Second').parentElement.hidden=!pair();
     describe();
    }
    function prepare(){
     if(!choice||!names.length)return null;
     const r=choice.plan,lead=get('Lead').valueAsNumber,gap=get('Gap').valueAsNumber;
     const hold=get('First').valueAsNumber,last=get('Second').valueAsNumber,listen=get('Mode').value==='listen';
     const rounds=get('Loops').valueAsNumber,rest=get('Rest').valueAsNumber,prep=get('Wait').valueAsNumber;
     const word=listen?'switch':get('Word').value;
     const custom=get('WordText').value.trim();
     if(word==='custom'&&(!custom||!short41(custom,14)))return null;
     const p={...r,list:names.slice(),shuffle:false,variable:false,low:hold,high:hold,lead,gap,rounds,rest,prep,blind:listen,
      listen41:listen,coach41:get('Mode').value==='guide',cue:word==='saved'?r.cue:1};
     p.cues41=names.map((name,i)=>{
      const old=cue41(r,name);
      return {...old,name,lead:i===names.length-1?lead:old.lead||r.lead,hold:i?last:hold,
       gapWord:word==='switch'?'':word==='custom'&&i===names.length-1?custom:old.gapWord};
     });
     return configOK(p)&&length36(p,p.high)<=1200?p:null;
    }
    function describe(){
     stop();const r=prepare(),listen=get('Mode').value==='listen';
     get('Word').parentElement.hidden=listen;
     get('Prompt').hidden=listen||get('Word').value!=='custom';
     get('Error').textContent=r?(get('Mode').value!=='mute'&&!editorVoice.local()?'端末内の日本語音声がないため画面だけで進みます。':''):'切替2〜10秒・構え3〜8秒・保持3〜30秒・1〜4周・準備3〜20秒・休み0〜60秒です。自分の合図は14文字以内で入力してください。';
     for(const k of ['Start','Sample','Send'])get(k).disabled=!r;
     get('Schedule').hidden=!r;
     get('Text').textContent=listen?'構えの間は名前を隠し、直前の合図を「スイッチ」にします。端末内音声がないときは文字で進みます。':
      get('Mode').value==='guide'?'保存した一言の内容を確認してから開始してください。':'秒数はこの復習だけの設定です。';
     if(r)get('Schedule').innerHTML='<small>予定時間 ・ '+r.list.length+'動作 × '+r.rounds+'周</small><strong>'+time(length36(r,r.low))+'</strong>'+
       r.cues41.map(x=>'<small>'+esc(x.name)+'　構え '+x.lead+'秒 → 保持 '+x.hold+'秒</small>').join('')+
       '<small>切替 '+r.gap+'秒 ・ 周回休憩 '+r.rest+'秒</small>';
    }
    function runNow(save){
     if(!guard()||document.hidden)return;
     stop();const r=prepare();if(!r)return;
     if(fromNow()&&JSON.stringify(base)!==JSON.stringify(config())){find();get('Error').textContent='コール表が変わりました。組み合わせをもう一度確認してください。';return}
     if(!safe41())return;
     if(!save){run(r,audioOpts(),callsFor(r));return}
     use41(r);changed41();area.open=false;at41('Set').open=true;at41('Library').open=false;
     at41('Set').scrollIntoView({block:'start'});msg('復習の組み合わせを編集できます。保存するまでは元のコール表に影響しません。');
    }
    get('Start').onclick=()=>runNow(false);
    get('Send').onclick=()=>runNow(true);
    get('Sample').onclick=play;get('Stop').onclick=()=>stop('試聴を停止しました。');
    get('UseCurrent').onclick=()=>{get('Period').value='plan';find()};
    get('Original').onclick=()=>{if(guard())resetSeconds()};
    get('Flip').onclick=()=>{
     if(!guard()||names.length!==2)return;
     const [a,b]=names;
     if(fromNow()){get('A').value=base.list.indexOf(b);get('B').value=base.list.indexOf(a);choose();return}
     const other=catalog45(available(),true).find(x=>x.names[0]===b&&x.names[1]===a);
     if(other){
      get('Filter').value='all';find();
      get('Pick').value=choices.findIndex(x=>x.token===other.token);choose();
     }else{
      names=[b,a];choice={names,holds:choice.holds.slice().reverse(),plan:choice.plan,events:[],reverse:true};
      const old=choices.findIndex(x=>x.reverse);
      if(old>=0){choices.splice(old,1);get('Pick').remove(old)}
      get('Pick').add(new Option(names.join(' → ')+'　逆向きの練習案',String(choices.length)));
      get('Pick').value=String(choices.length);choices.push(choice);display();
      get('Hero').insertAdjacentHTML('beforeend','<small>逆向きの履歴はありません。元の2動作を反対順にし、合図を「スイッチ」にしました。</small>');
     }
    };
    get('One').onclick=()=>{
     if(!guard())return;
     const last=names.at(-1);get('Type').value='solo';get('Filter').value='all';find();
     if(fromNow()){get('A').value=base.list.indexOf(last);choose()}
     else{const i=choices.findIndex(x=>x.names[0]===last);if(i>=0){get('Pick').value=i;choose()}}
    };
    wrap.oninput=e=>{if(e.target.tagName==='INPUT'&&e.target!==get('Match')&&guard())describe()};
    wrap.onchange=e=>{
     if(!guard()||e.target.tagName!=='SELECT')return;
     const key=e.target.id.slice(3);
     if(['Period','Type','Filter'].includes(key))find();
     else if(['Pick','A','B'].includes(key))choose();else describe();
    };
    area.ontoggle=()=>{
     if(!area.open){stop();return}
     if(!started){started=true;find()}
     else if(fromNow()&&JSON.stringify(base)!==JSON.stringify(config()))find();
    };
    const leave=()=>stop();
    const hide=()=>{if(document.hidden)leave()};
    const other=e=>{if(trial&&!area.contains(e.target))leave()};
    root.addEventListener('click',other,true);
    root.addEventListener('input',other,true);
    document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',leave);window.addEventListener('blur',leave);
    const oldRelease=release;
    release=()=>{
     stop();root.removeEventListener('click',other,true);root.removeEventListener('input',other,true);
     document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',leave);window.removeEventListener('blur',leave);
     oldRelease();
    };
   }
   recent41();
   connect45();
  }



  function edit45(calls,r,tags,advice){
   const qs=k=>q('p45'+k),seen=calls.map((_,i)=>i).filter(i=>entered45(calls[i]));
   if(!seen.length){q('p36Scores').onchange=advice;advice();return}
   const touched=new Set(),items=seen.map(i=>calls[i]);
   const marked=seen.find(i=>flag45(calls,i)&15);
   let at=marked===undefined?0:seen.indexOf(marked);
   q('p35Main').querySelector('.hero35').insertAdjacentHTML('afterend',
    '<details id="p45After"><summary>動作ごとの印を確認・修正<small id="p45Brief"></small></summary><div class="p45wrap">'+
    '<div class="p45index"><button type="button" id="p45Earlier" aria-label="前の動作">‹</button><select id="p45Which" aria-label="振り返る動作"></select><button type="button" id="p45Later" aria-label="次の動作">›</button></div>'+
    '<div id="p45Inspect" class="p45hero"></div>'+marks45('p45Edit')+
    '<small>押し直すと解除。声は聞き取りの課題。「安定」は他の印と同時に選べません。切替は同じ周で直前の動作を完了した場合に選べます。</small>'+
    '<div id="p45Breakdown"></div>'+
    '<label class="p45check"><input id="p45WithNames" type="checkbox">コピーにポーズ名を含める</label>'+
    btn('p45Report','振り返りをコピー')+'<small>メモ・呼び名・日付はコピーに入りません。名前を外すと出題番号で表示します。</small></div></details>');
   function update(){
    const i=seen[at],c=calls[i],f=flag45(calls,i),t=tally45(calls);
    qs('Brief').textContent='見直し '+t.marked+'件 ・ 安定 '+t.stable+'件 ・ 印なし '+t.empty+'件';
    qs('Which').replaceChildren(...seen.map((j,n)=>new Option((j+1)+'．'+calls[j].name+(flag45(calls,j)?' ✓':''),String(n))));
    qs('Which').value=String(at);qs('Earlier').disabled=at===0;qs('Later').disabled=at===seen.length-1;
    qs('Inspect').innerHTML='<small>'+(c.round+1)+'周目 ／ '+state45(c)+' ・ 保持設定 '+c.sec+'秒</small><strong>'+esc(names45(calls,i))+'</strong><small>'+labels45(f)+'</small>';
    drawMarks45(qs('Edit'),calls,i);
    qs('Breakdown').innerHTML=Array.from({length:r.config.rounds},(_,n)=>{
     const group=seen.filter(j=>calls[j].round===n);
     if(!group.length)return '';
     const missed=group.filter(j=>flag45(calls,j)&15).length;
     return '<div class="p45line"><b>'+(n+1)+'周目</b><span>完了 '+group.filter(j=>calls[j].result==='done').length+' / '+group.length+' ・ 見直し '+missed+'</span></div>';
    }).join('')+'<small>'+signs45.map(([,s],k)=>s+' '+t.counts[k]).join(' ／ ')+'</small>';
   }
   q('p36Scores').onchange=e=>{touched.add(e.target.id);advice()};
   qs('Earlier').onclick=()=>{if(guard()&&at>0){at--;update()}};
   qs('Later').onclick=()=>{if(guard()&&at<seen.length-1){at++;update()}};
   qs('Which').onchange=()=>{if(guard()){at=+qs('Which').value;update()}};
   qs('Edit').onclick=e=>{
    const b=e.target.closest('[data-mark45]');if(!b||b.disabled||!guard())return;
    const j=seen[at],n=calls[j].name;
    toggle45(calls,j,+b.dataset.mark45);
    const target=q('p36Tag'+r.config.list.indexOf(n));
    if(target&&!touched.has(target.id))target.value=String(grade45(calls,n,tags.has(n)));
    update();advice();
   };
   qs('Report').onclick=()=>{
    if(!guard())return;
    const show=qs('WithNames').checked;
    const held=items.filter(x=>x.result==='done').reduce((v,c)=>v+c.sec,0);
    const lines=['審査練習 ・ 出題 '+seen.length+'件 ／ 完了分の保持設定 '+time(held),qs('Brief').textContent];
    seen.forEach(i=>{
     const c=calls[i],f=flag45(calls,i);
     const title=f&4?names45(calls,i,show):show?c.name:'動作'+(i+1);
     lines.push((c.round+1)+'周 ・ '+title+' ／ '+c.sec+'秒設定 ／ '+state45(c)+' ／ '+labels45(f)+(retakes41(c)?' ／ 再確認操作 '+retakes41(c)+'回':''));
    });
    copyText(lines.join('\n'),qs('Report'));
   };
   const save=q('p35SaveRun');
   if(calls.some(c=>c.result==='done')){
    save.insertAdjacentHTML('afterend',btn('p45StudyNow','保存して復習を準備','full35'));
    qs('StudyNow').onclick=()=>{
     if(!guard())return;
     save.click();
     if(qs('Set')&&!save.isConnected){
      if(!calls.some((c,i)=>flag45(calls,i)&4)&&(!calls.some((c,i)=>pair45(calls,i))||tally45(calls).marked))qs('Type').value='solo';
      qs('Set').open=true;
      qs('Set').scrollIntoView({block:'start'});
     }
    };
   }
   update();advice();
  }
  function run(s,opts,exam=null,resumed54=null,base54=null){
   if(!el.open||!el.isConnected||document.hidden||!guard())return;
   const words57=exam?[]:q('p36Audio')?.live57?.();
   if(!exam&&!words57)return;
   release();release=()=>{};
   const setupFar=!!q('p50Set')&&!q('p50Set').hidden;
   let far=resumed54?.far??setupFar,mirror=resumed54?.mirror??(far&&q('p50Mirror').checked);
   const echo=setupFar&&q('p50Echo').checked&&!q('p50Echo').disabled&&opts.on&&!opts.screen45;
   let replay=null;
   const judging=!!exam,total=s.list.length*s.rounds,steps=[],tags=new Set();
   const calls=exam?exam.map(c=>({...c,result:'pending'})):Array.from({length:total},(_,i)=>({name:s.list[i%s.list.length],round:Math.floor(i/s.list.length),sec:s.hold,result:'pending'}));
   const add=(kind,sec,i,phrase,caption)=>{if(sec>0)steps.push({kind,sec,i,phrase,caption})};
   const mc=opts.style==='mc';
   if(!judging){
    for(const a of schedule54(s)){
     const next=calls[a.i+1];
     const rest=!!s.clip54?.rest&&next&&next.round!==calls[a.i].round;
     const line=a.kind==='hold'?schedule57(words57,calls[a.i].name,a.sec,next?.name,rest):null;
     const phrase=a.kind==='prep'?mc?'準備してください':'':a.kind==='rest'?mc?'休憩です':'':a.kind==='gap'?'スイッチ':line.first;
     add(a.kind,a.sec,a.i,phrase,a.caption);
     if(line?.events.length)steps.at(-1).extras57=line.events;
    }
    if(resumed54){
     const current=steps[resumed54.step].i;
     calls.forEach((c,j)=>{if(j<current)c.result=resumed54.done.includes(j)?'done':'skip'});
    }
   }else{
   add('prep',s.prep,0,mc?'準備してください':'','開始まで');
   calls.forEach(({name,round,sec},i)=>{
    if(judging&&i>0&&round!==calls[i-1].round)add('rest',s.rest,i,mc?'休憩です':'','周回休憩');
    const personal=cue41(s,name);
    const cue=personal.gapWord||(judging&&(s.cue===0||s.cue===2&&i%2)?'ナチュラル':'スイッチ');
    if(i)add('gap',s.gap,i,cue,judging?cue:'次の姿勢へ');
    if(judging)add('call',personal.lead||s.lead,i,audible41(s,name),'構えてください');
    add('hold',sec,i,judging?(s.coach41&&personal.memo?personal.memo:mc?'キープ':''):callName(name),'キープ');
   });
   }
   working=true;
   const area=q('p35Main');
   area.innerHTML=`<div class="pose35stage j36Live"><small id="p35Round"></small><h3 id="p35Name" aria-live="polite"></h3><div id="p35Step"></div>${judging?'<div id="p41Signal"></div><button type="button" id="p41Show" hidden>文字で確かめる</button>':''}<div class="pose35ring" id="p35Ring"><b id="p35Seconds"></b></div><progress id="p35Meter" aria-label="進行状況" max="${steps.length}" value="0"></progress><span id="p35Next"></span></div>
   ${judging?'<div id="p45Live"><small id="p45Whose"></small>'+marks45('p45Tap')+'</div>':''}
   ${btn('p35Pause','一時停止','primary35 full35')}
   <div class="row35">${btn('p35Again','やり直す')}${btn('p35Skip','次へ')}${btn('p35End','ここで終了')}</div>
   ${judging?'<div class="row35">'+btn('p36Mark','課題に印をつける')+btn('p36Clock',s.blind?'残秒を表示':'残秒を隠す')+'</div>':''}
   <div class="row35">${btn('p36Mute',opts.on||opts.beep?'ミュート':'合図音をオン')}${btn('p36Repeat','合図をもう一度')}</div>
   ${judging?'<div id="p41Back">'+btn('p41Prev','前のコールへ')+btn('p41Redo','構えからやり直す')+'</div>':''}
   <small id="p35Info" class="sub35"></small><small id="p36Live" class="sub35"></small>`;
   el.scrollTop=0;
   const stage=area.querySelector('.j36Live');
   stage.insertAdjacentHTML('afterend',`<div id="p50Tools" class="p50pair"><button type="button" id="p50NearNow"></button><button type="button" id="p50MirrorNow">鏡表示</button></div>`);
   stage.insertAdjacentHTML('beforeend','<div id="p50Warn" hidden></div>');
   function display50(){
    el.classList.toggle('far50',far);
    q('p36Tabs').hidden=far;
    stage.classList.toggle('mirror50',far&&mirror);
    q('p50NearNow').textContent=far?'標準に戻す':'離れて練習';
    q('p50MirrorNow').hidden=!far;
    q('p50MirrorNow').setAttribute('aria-pressed',String(!!mirror));
    q('p50MirrorNow').textContent=mirror?'鏡表示をやめる':'鏡表示';
    if(!far)replay=null;
    if(far)stage.after(q('p35Pause'),q('p50Tools'));
    else if(judging)q('p45Live').after(q('p35Pause'),q('p50Tools'));
    else stage.after(q('p35Pause'),q('p50Tools'));
    el.scrollTop=0;
   }
   q('p50NearNow').onclick=()=>{if(guard()){far=!far;display50();draw()}};
   q('p50MirrorNow').onclick=()=>{if(guard()&&far){mirror=!mirror;display50()}};
   display50();
   let paused=false,i=0,elapsed=0,clock=0,finished=0,last=performance.now(),ended=false,quiet=!opts.on&&!opts.beep,hideSec=!!s.blind,reason='';
   const write=(id,t)=>{const node=q(id);if(node&&node.textContent!==t)node.textContent=t};
   let revealed41=-1,failed41=-1;
   const during41=()=>judging&&s.listen41&&steps[i]?.kind==='call';
   const voice=narrator(opts,t=>{
    if(ended)return;
    const secret=during41();
    const reading=t.startsWith('掛け声　')||t.startsWith('端末の音声　');
    if(secret&&!reading)failed41=i;
    const maskedPrompt=judging&&s.listen41&&steps[i]?.kind==='gap';
    write('p36Live',secret&&reading?'ポーズの呼び名を再生中':maskedPrompt&&reading?'切り替えの合図':t);
    if(secret&&!reading&&el.open)draw();
   });
   const hiddenName41=()=>during41()&&revealed41!==i&&failed41!==i&&!quiet&&opts.on;
   const bump41=(c,k)=>{c[k]=Math.min(999,num41(c,k)+1)};
   const id54=resumed54?.id||(!judging&&newId());
   let waiting54=0;
   if(!judging){
    q('p35Pause').insertAdjacentHTML('afterend',`<div hidden id="p54Pause" class="tools54">
      <b id="p54Current"></b>
      <div class="pair54"><label>位置に戻る時間<select id="p54Delay"><option value="3">3秒</option><option value="5" selected>5秒</option><option value="10">10秒</option></select></label>
       ${btn('p54Countdown','待って再開')}</div>
      ${btn('p54Store','中断を保存して戻る','full35')}
      <small id="p54Status" role="status">この端末に1件だけ保存。練習履歴や通常の設定には反映されません。</small>
    </div>`);
    const note54=t=>write('p54Status',t);
    q('p54Store').onclick=()=>{
     if(!paused||ended||!guard())return;
     const data={v:1,s:plan54(s),step:i,clock,elapsed,id:id54,d:today(),far,mirror:!!mirror,quiet,
      done:calls.flatMap((x,j)=>x.result==='done'?[j]:[])};
     const old=raw54(),other=resume54(old),logs=read(key);
     if(old===false||!logs||!resume54(JSON.stringify(data)))return note54('保存先と設定を確認してください。');
     if(old!==base54||logs.some(x=>x.id===id54))return note54(stale54);
     if(old&&!other)return note54('以前の中断データを読み取れないため上書きしません。');
     if(other&&other.id!==id54&&!confirm(isoOf(other.d)+'の中断データを今回の練習に置き換えますか？'))return;
     if(!guard())return;
     if(raw54()!==base54)return note54(stale54);
     if(!keep(pausedKey54,data))return note54(NOSAVE);
     working=false;loadTab('pose');if(q('p54Set')){q('p54Set').open=true;q('p54Set').scrollIntoView({block:'start'})}
    };
    q('p54Countdown').onclick=()=>{
     if(!paused||ended||document.hidden||!guard())return;
     const sec=+q('p54Delay').value;if(![3,5,10].includes(sec))return;
     paused=false;waiting54=sec;last=performance.now();replay=null;
     q('p35Pause').textContent='一時停止';
     if(!quiet){voice.enable();voice.say(opts.style==='mc'?'再開の準備です':'')}
     el.scrollTop=0;draw();
    };
   }
   if(resumed54){
    paused=true;i=resumed54.step;elapsed=resumed54.elapsed;clock=resumed54.clock;finished=resumed54.done.length;
    quiet=quiet||resumed54.quiet;reason='中断した位置 ・ 停止中';q('p35Pause').textContent='再開';
    if(quiet&&(opts.on||opts.beep))q('p36Mute').textContent='音を戻す';
   }
   if(!paused&&!quiet)voice.enable();
   function announce(){
    if(ended||paused||waiting54||quiet||!el.open||document.hidden||!guard())return;
    const a=steps[i];
    replay=null;
    const twice=echo&&far&&!a.extras57&&a.sec>=4&&a.kind===(judging?'call':'hold')&&a.phrase;
    if(a.phrase)voice.say(a.phrase,false,twice?(span)=>{
      // 1回目が実際に終わってから、同じ区間に収まる場合だけ復唱。
      if(!ended&&!paused&&a===steps[i]&&Number.isFinite(span)){
       replay={a,at:Math.max(clock+.45,a.sec*.42),need:Math.max(1.45,span+.35)};
      }
    }:null);
    else if(opts.beep||!voice.selected())voice.say('');
    else {voice.cancel();write('p36Live','')}
   }
   // 声と文字は本体の時計だけで運ぶ。省略した合図は後から再生しない。
   let prompt57=null,shown57=0,screen57=0;
   const visible57=()=>prompt57&&prompt57.step===i&&!paused&&!waiting54&&clock>=prompt57.at&&clock-prompt57.at<2.35;
   function signal57(previous){
    const a=steps[i];
    if(!a.extras57||paused||waiting54||ended||document.hidden||!el.open||!mpUnlocked())return;
    for(const x of a.extras57){
     if(previous>=x.at||clock<x.at)continue;
     prompt57={...x,step:i};shown57++;replay=null;
     if(!quiet&&opts.on&&a.sec-clock>=1.5&&clock-x.at<.75&&voice.ready57()){
      voice.say(x.text,false,null,true);
     }else{
      screen57++;
      write('p36Live','画面の合図　'+x.text);
     }
    }
   }
   function draw(){
    const a=steps[i],c=calls[a.i],asking=a.kind==='call'||a.kind==='hold';
    if(asking&&c.result==='pending')c.result='part';
    const blind=judging&&s.blind&&!asking,hidden=hideSec&&a.kind==='hold';
    write('p35Round',(c.round+1)+' / '+s.rounds+' 周　・　'+(a.i+1)+' / '+total+' 動作');
    write('p35Name',hiddenName41()?'声を聞いて構える':blind?({prep:'スタンバイ',rest:'休憩',gap:s.listen41&&opts.on&&!quiet&&voice.selected()?'切り替え':a.caption})[a.kind]:c.name);
    const flash57=visible57();
    write('p35Step',paused?reason||'一時停止中':flash57?prompt57.text:blind&&a.kind==='gap'?'次のコールまで':a.caption);
    if(!judging){
     q('p35Step').classList.toggle('signal57',!!flash57);
     write('p36Repeat',flash57?'今の合図をもう一度':'合図をもう一度');
    }
    q('p35Ring').classList.toggle('j36Conceal',hidden);
    write('p35Seconds',hidden?'合図まで':String(Math.max(1,Math.ceil(a.sec-clock))));
    q('p35Ring').style.setProperty('--deg',hidden?'100%':Math.min(100,clock/a.sec*100)+'%');
    q('p35Meter').value=i+(hidden?0:clock/a.sec);
    write('p35Next',judging&&s.blind?'次の動作は合図で発表':a.i+1<total?'次は '+calls[a.i+1].name:'最後のポーズ');
    write('p35Info','通した数 '+finished+' ・ 経過 '+time(elapsed));
    if(!judging){
     if(s.clip54){
      const next=steps[i+1];
      if(a.kind==='hold'&&next?.kind==='rest')write('p35Next','次は休憩 '+next.sec+'秒 ・ '+calls[next.i].name+'へ');
      if(a.kind==='rest')write('p35Next','休憩後は '+c.name);
      if(a.kind==='hold'&&next?.kind==='hold'&&next.i%s.list.length===0)write('p35Next','次の周は '+calls[next.i].name);
     }
     q('p54Pause').hidden=!paused;
     q('p35Skip').disabled=q('p35Again').disabled=waiting54>0;
     if(paused){
      write('p54Current',a.caption+'　残り'+Math.ceil(a.sec-clock)+'秒 ・ 全体の残り '+time(Math.ceil(duration54(steps,i)-clock)));
     }
     if(waiting54>0){
      write('p35Step','再開まで');write('p35Seconds',String(Math.ceil(waiting54)));
      write('p35Next',a.caption+'　残り'+Math.ceil(a.sec-clock)+'秒から');
      stage.dataset.state50='prep';stage.classList.remove('soon50');q('p50Warn').hidden=true;
      q('p35Ring').style.setProperty('--deg',100*(1-waiting54/Number(q('p54Delay').value))+'%');
      q('p36Repeat').disabled=true;return;
     }
    }
    if(judging){
     const marked=tags.has(c.name);
     const j=asking?a.i:a.i-1,f=flag45(calls,j);
     drawMarks45(q('p45Tap'),calls,j);
     write('p45Whose',j<0?'出題中にタップで印。声は聞き取りの課題':(j+1)+'動作目'+(asking?'':'（直前）')+' ・ '+(f?labels45(f):'課題や安定した動作に印'));
     write('p41Signal',a.kind==='hold'?cue41(s,c.name).memo:'');
     q('p41Show').hidden=!hiddenName41();
     q('p41Prev').disabled=a.i===0;
     q('p41Redo').disabled=!asking;
     q('p41Back').hidden=!asking&&a.i===0;
     q('p35Again').hidden=a.kind==='call';
     write('p35Again',a.kind==='hold'?'キープをやり直す':'やり直す');
     q('p36Mark').disabled=!asking;
     q('p36Mark').setAttribute('aria-pressed',String(asking&&marked));
     write('p36Mark',asking&&marked?'✓ 課題に追加済み':'課題に印をつける');
     write('p35Skip',asking?'この動作を飛ばす':'次へ');
    }
    // 秒数を伏せた出題では色や予告でも残り時間を示さない。
    const soon=far&&!paused&&!hidden&&a.sec-clock<=3;
    const state=paused?'paused':a.kind;
    if(stage.dataset.state50!==state)stage.dataset.state50=state;
    stage.classList.toggle('soon50',soon);
    q('p50Warn').hidden=!soon;
    if(soon)write('p50Warn',a.kind==='hold'?(i===steps.length-1?'まもなく終了':s.clip54&&steps[i+1]?.kind==='rest'?'まもなく休憩':'まもなく切替'):a.kind==='call'?'まもなくキープ':a.kind==='rest'?'まもなく切替':'まもなく開始');
    q('p36Repeat').disabled=paused||quiet;
   }
   function finish(){
    if(ended)return;
    ended=true;release();release=()=>{};
    if(!guard())return;
    const unique=[...new Set(s.list)],duration=Math.floor(elapsed+1e-6),review=judging?{config:s,calls,tags:s.list.map(n=>grade45(calls,n,tags.has(n)))}:null;
    const assessment=judging?`<div class="box35">${report36({...review,tags:[]})}</div><h3>もう一度練習したい動作は？</h3>
     <small>出題ごとの印をポーズ別にまとめました。自分で選び直した評価が優先されます。</small>
     <div id="p36Scores">${s.list.map((name,j)=>calls.some(x=>x.name===name&&x.result!=='pending')?select('p36Tag'+j,esc(name),ratings,review.tags[j]):'').join('')}</div>
     <div class="box35" id="p36Advice"></div>`:
     `<h3>次回もう一度やりたい動作</h3><div class="checks35">${unique.map((name,j)=>`<label><input type="checkbox" value="${j}">${esc(name)}</label>`).join('')}</div>`;
    area.innerHTML=`<div class="hero35"><small>${judging?'審査リハーサル':s.clip54?'区間リピート':'ポージング'}の振り返り</small><strong>${finished} / ${total} 完了　${time(duration)}</strong><small>経過時間は準備・切替を含み、停止中と再開待ちを除きます。</small></div>${assessment}
    <label>意識すること<textarea id="p35Feedback" rows="2" maxlength="160" placeholder="例　背面に向くときの足位置"></textarea></label><p class="notice35" role="status" id="p35Msg"></p>
    ${btn('p35SaveRun','練習を残す','primary35 full35')}${btn('p35Discard','保存せず戻る','full35')}`;
    if(judging){
     const advice=()=>{
      review.tags=s.list.map((_,j)=>+(q('p36Tag'+j)?.value||0));
      q('p36Advice').innerHTML=review.tags.map((v,j)=>v>1?'<p><b>'+esc(s.list[j])+'</b><br>'+hints[v]+'</p>':'').join('')||'<small>課題を選ぶと次回の練習案が出ます。</small>';
     };
     edit45(calls,review,tags,advice);
    }
    if(!judging&&shown57)area.querySelector('.hero35').insertAdjacentHTML('beforeend','<small>補助合図の表示 '+shown57+'回 ・ うち画面だけの予定 '+screen57+'回（この練習画面の分）</small>');
    q('p35SaveRun').disabled=!finished;
    if(!finished)msg('1動作以上キープすると記録できます。');
    if(resumed54)q('p35Discard').textContent='保存せず戻る（元の中断は残す）';
    q('p35Discard').onclick=()=>loadTab(judging?'judge':'pose');
    q('p35SaveRun').onclick=()=>{
     if(!guard())return;
     const old=read(key),weak=judging?s.list.filter((_,j)=>review.tags[j]>1):[...area.querySelectorAll('input:checked')].map(x=>unique[+x.value]);
     if(resumed54&&(base54!==raw54()||old?.some(x=>x.id===id54))){msg(stale54);return}
     const row={id:judging?newId():id54,d:today(),note:q('p35Feedback').value.trim(),count:finished,elapsed:duration,weak};
     if(review)row.judge36=review;
     if(!judging&&s.clip54)row.clip54=plan54(s);
     if(!old||!validSession(row)||review&&!validReview(review)||!keep(key,[row,...old])){msg(NOSAVE);return}
     const cleared=!resumed54||erase54(base54);
     working=false;loadTab(judging?'judge':'pose');msg(cleared?'練習を記録しました。':'練習は記録済みです。中断データを確認してください。');
    };
    el.scrollTop=0;
   }
   function tick(){
    if(ended)return;
    if(!el.open||!el.isConnected){release();return}
    if(!guard()||paused)return;
    const now=performance.now(),dt=(now-last)/1000;last=now;
    if(dt>2||document.hidden){pause('画面を離れたため停止');return}
    let moving54=dt;
    if(waiting54>0){
     const wait=Math.min(dt,waiting54);waiting54-=wait;moving54-=wait;
     if(waiting54>0){draw();return}
     if(clock+moving54<steps[i].sec)announce();
    }
    const before57=clock;
    elapsed+=moving54;clock+=moving54;
    let moved=false;
    while(clock>=steps[i].sec){
     const a=steps[i];if(a.kind==='hold'){finished++;calls[a.i].result='done'}
     clock-=a.sec;
     if(++i>=steps.length){elapsed-=clock;finish();return}
     moved=true;
    }
    if(moved){if(!guard())return;prompt57=null;announce()}
    if(!judging)signal57(moved?-1:before57);
    if(replay&&clock>=replay.at){
     const {a,need}=replay;replay=null;
     if(a===steps[i]&&far&&!quiet&&a.sec-clock>=need&&voice.selected()&&guard())voice.say(a.phrase,false,null,true);
     if(ended)return;
    }
    draw();
   }
   function pause(why=''){
    if(ended)return;
    waiting54=0;prompt57=null;replay=null;paused=true;reason=why;voice.hush();write('p36Live','');q('p35Pause').textContent='再開';draw();
   }
   const hidden=()=>{if(document.hidden)pause('画面を離れたため停止')},leave=()=>pause('画面を離れたため停止');
   const interval=setInterval(tick,100);
   release=()=>{
    ended=true;replay=null;clearInterval(interval);el.classList.remove('far50');
    if(q('p36Tabs'))q('p36Tabs').hidden=false;
    document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',leave);
    window.removeEventListener('blur',leave);window.removeEventListener('hashchange',leave);
    voice.dispose();
   };
   document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',leave);
   window.addEventListener('blur',leave);window.addEventListener('hashchange',leave);
   q('p35Pause').onclick=()=>{
    if(ended||!guard())return;
    if(!paused){tick();if(!ended)pause()}
    else if(guard()&&!document.hidden){paused=false;last=performance.now();q('p35Pause').textContent='一時停止';if(!quiet)voice.enable();announce();draw()}
   };
   q('p35Skip').onclick=()=>{
    if(!guard())return;
    const a=steps[i];prompt57=null;voice.cancel();
    if(a.kind==='hold'||a.kind==='call'){
     calls[a.i].result='skip';
     do{i++}while(i<steps.length&&steps[i].i===a.i);
    }else i++;
    if(i>=steps.length)return finish();
    clock=0;last=performance.now();announce();draw();
   };
   q('p35Again').onclick=()=>{if(!guard())return;
    prompt57=null;
    if(judging&&['hold','call'].includes(steps[i].kind))bump41(calls[steps[i].i],'redo41');
    clock=0;last=performance.now();announce();draw()};
   q('p36Mute').onclick=()=>{
    if(!guard())return;
    replay=null;quiet=!quiet;if(!opts.on&&!opts.beep)opts.beep=true;voice.setQuiet(quiet);
    write('p36Mute',quiet?'音を戻す':'ミュート');write('p36Live',quiet?'消音中':'');announce();draw();
   };
   q('p36Repeat').onclick=()=>{if(!paused&&!quiet&&guard()){
    const a=steps[i],c=calls[a.i];
    if(judging&&['call','hold'].includes(a.kind)&&opts.on&&voice.selected())bump41(c,'repeat41');
    replay=null;voice.say(visible57()?prompt57.text:a.kind==='hold'?(judging?audible41(s,c.name):a.phrase):a.phrase||a.caption);
   }};
   if(judging){
    q('p45Tap').onclick=e=>{
     const b=e.target.closest('[data-mark45]');if(!b||ended||b.disabled||!guard())return;
     const a=steps[i],j=['call','hold'].includes(a.kind)?a.i:a.i-1;
     toggle45(calls,j,+b.dataset.mark45);draw();
    };
    function back41(previous){
     if(ended||!guard())return;
     const target=steps[i].i-(previous?1:0);
     const pos=steps.findIndex(x=>x.kind==='call'&&x.i===target);
     if(pos<0||pos>i)return;
     voice.cancel();revealed41=failed41=-1;
     for(let j=target;j<=steps[i].i;j++)calls[j].result='pending';
     bump41(calls[target],'redo41');
     finished=calls.filter(x=>x.result==='done').length;
     i=pos;clock=0;last=performance.now();write('p36Live','');announce();draw();
    }
    q('p41Prev').onclick=()=>back41(true);
    q('p41Redo').onclick=()=>back41(false);
    q('p41Show').onclick=()=>{
     if(!guard()||!hiddenName41())return;
     revealed41=i;bump41(calls[steps[i].i],'reveal41');draw();
    };
    q('p36Mark').onclick=()=>{if(!guard())return;const n=calls[steps[i].i].name;if(tags.has(n))tags.delete(n);else tags.add(n);draw()};
    q('p36Clock').onclick=()=>{if(!guard())return;hideSec=!hideSec;write('p36Clock',hideSec?'残秒を表示':'残秒を隠す');draw()};
   }
   q('p35End').onclick=finish;draw();announce();
  }


  function journal(d){
   const store=read(journalKey),sessions=read(key);
   if(!store||!sessions){q('p35Main').textContent='既存の記録を読み込めないため、書き込みを止めました。';return}
   const prior=store.find(x=>x.d===d),before=store.filter(x=>x.d<d);
   const old=prior||{d,when:0,feel:0,note:''};
   const week=dayCoach.summary(logs(),hyLogs(),d-6,d);
   const poses=sessions.filter(x=>x.d<=d&&x.d>=d-6);
   const rest=load('mp-day-30',{})||{},sleep=[];
   for(let n=d-6;n<=d;n++){const s=rest[n]?.span;if(Number.isFinite(s)&&s>0&&s<=1200)sleep.push(s)}
   const sc=sleep.length?Math.round(sleep.reduce((a,b)=>a+b)/sleep.length):null;
   const next=sessions.filter(x=>x.d<=d)[0];
   const measurements=composition32.snapshot(d);
   const area=q('p35Main');
   area.innerHTML=`<div class="row35"><label>チェックインの日<input id="p35Date" type="date" value="${dayLabel(d)}" min="2000-01-01" max="${isoOf(today())}"></label></div>
    <div class="hero35"><small>${dstr(d)}までの7日間</small>
    <div class="tiles35"><span>練習日<b>${week.n}日</b></span><span>ポージング<b>${poses.length}回</b></span><span>平均就床<b>${sc?time(sc):'—'}</b></span></div>
    <small>${sleep.length?'就床から起床まで '+sleep.length+'日分の平均（時:分）。睡眠時間とは異なります。':'就床・起床の記録はありません。'}</small>
    ${next?.weak.length?'<small>前回の課題　'+esc(next.weak.join(' ・ '))+'</small>':''}</div>
    ${measurements}
    <details id="p35Photos"><summary>手元の写真2枚を見比べる</summary>
    <small>同じ向き・距離・明るさの写真を選択してください。この画面だけで表示し、写真の保存や送信はしません。</small>
    <div class="row35">${['A　前回','B　今回'].map((l,i)=>`<label class="file35">${l}<input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" id="p35Pic${i}"></label>`).join('')}</div>
    <small id="p35FileNote" role="status"></small>
    <div id="p35Compare" hidden><img alt="前回の写真" id="p35Img0"><img alt="今回の写真" id="p35Img1"></div>
    <div class="row35">${btn('p35Split','重ねて比較')}${btn('p35Erase','写真を閉じる')}</div>
    <input type="range" min="0" max="100" value="50" aria-label="写真の境界" hidden id="p35Edge"></details>
    <h3>メジャーで測った周囲径</h3>
    <small>cm単位。測った場所や左右はメモに。InBodyや体重の記録は変更しません。</small>
    <div class="tape35" id="p35Measures">${metrics.map(([k,l])=>`<label>${l}<input inputmode="decimal" value="${old[k]??''}" id="p35${k}" placeholder="—" maxlength="6"></label>`).join('')}</div>
    <div class="short35">${select('p35When','時間帯',when,old.when)}${select('p35Feel','ポーズの手応え',feelings,old.feel)}</div>
    <div class="box35" id="p35Delta"></div>
    <label>次の練習に残すメモ<textarea rows="2" maxlength="180" placeholder="例　ウエストはへそ位置、次は背面を確認" id="p35Note">${esc(old.note)}</textarea></label>
    <p id="p35Msg" role="status" class="notice35"></p>
    ${btn('p35Save',prior?'この日を更新する':'チェックインを保存','primary35 full35')}
    ${prior?btn('p35Delete','この日のチェックインだけ削除','full35'):''}
    <small class="sub35">このブラウザにのみ保存します。これらの数値から体調や減量の要否は判定しません。引き継ぎコードには含まれません。</small>
    ${store.length?'<details class="p35dates"><summary>過去のチェックイン ・ '+store.length+'日</summary><div id="p35History"></div>'+btn('p35More','続きを表示')+'</details>':''}`;
   const pics=['',''],pair=q('p35Compare'),split=q('p35Split'),edge=q('p35Edge'),note=q('p35FileNote');
   const revoke=i=>{if(pics[i])URL.revokeObjectURL(pics[i]);pics[i]=''};
   const reset=()=>{pair.classList.remove('split35');edge.hidden=true;edge.value='50';pair.style.setProperty('--edge','50%');split.textContent='重ねて比較'};
   const clear=()=>{
    for(const i of [0,1]){revoke(i);const img=q('p35Img'+i);if(img)img.removeAttribute('src')}
    reset();pair.hidden=true;split.disabled=true;note.textContent='';
   };
   release=()=>{revoke(0);revoke(1)};
   split.disabled=true;
   for(const i of [0,1])q('p35Pic'+i).onchange=e=>{
    const file=e.target.files?.[0];e.target.value='';
    if(!guard()||!file)return;
    if(file.size>15*1024*1024||!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)){note.textContent='15MB以内の写真を選んでください。';return}
    reset();revoke(i);const src=pics[i]=URL.createObjectURL(file),image=q('p35Img'+i);
    const update=()=>{pair.hidden=!pics.some(Boolean);split.disabled=!pics.every(Boolean)};
    image.onload=()=>{if(src===pics[i]){note.textContent=pics.every(Boolean)?'左が前回、右が今回です。':'もう1枚を選んでください。';update()}};
    image.onerror=()=>{if(src===pics[i]){revoke(i);note.textContent='表示できません。JPEGまたはPNGでお試しください。';update()}};
    image.src=src;
   };
   split.onclick=()=>{if(pair.classList.contains('split35'))return reset();pair.classList.add('split35');edge.hidden=false;split.textContent='横に並べる'};
   edge.oninput=()=>pair.style.setProperty('--edge',edge.value+'%');
   q('p35Erase').onclick=clear;
   q('p35Photos').ontoggle=e=>{if(!e.target.open)clear()};
   const dates=(n=10)=>{
    q('p35History').innerHTML=store.slice(0,n).map(row=>`<button type="button" class="full35" data-jump35="${row.d}"><span>${isoOf(row.d)} ・ ${when[row.when]}<small>${metrics.filter(([k])=>row[k]!==null).map(([k,l])=>l+' '+row[k]).join(' ・ ')||feelings[row.feel]}</small></span>›</button>`).join('');
    q('p35More').hidden=n>=store.length;q('p35More').onclick=()=>dates(n+10);
   };
   function go(date){
    if(validDay(date)&&ask())loadTab('check',date);else q('p35Date').value=isoOf(d);
   }
   if(store.length){
    dates();q('p35History').onclick=e=>{const b=e.target.closest('[data-jump35]');if(b)go(+b.dataset.jump35)};
   }
   q('p35Date').onchange=e=>go(dayOf(e.target.value));
   const entry=()=>{
    const row={d,when:+q('p35When').value,feel:+q('p35Feel').value,note:q('p35Note').value.trim().slice(0,180)};
    for(const [k] of metrics){
     const s=q('p35'+k).value.normalize('NFKC').trim();
     row[k]=s===''?null:/^\d{1,3}(?:\.\d{1,2})?$/.test(s)?Number(s):NaN;
    }
    return row;
   };
   const original=JSON.stringify(entry());
   function delta(){
    const row=entry(),match=row.when?before.find(x=>x.when===row.when):null;
    working=JSON.stringify(row)!==original;
    const base=match||before[0];
    if(!base){q('p35Delta').textContent='次回から、前の記録と比較できます。';return}
    const title=(match?'同じ時間帯の記録':'直前の記録（時間帯が異なるか未指定）')+' ・ '+dayLabel(base.d);
    const pairs=metrics.map(([k,l])=>{
     const v=row[k],r=base[k],diff=Number((v-r).toFixed(2));
     return `<span>${l}<b>${r===null||!Number.isFinite(v)||v<=0||v>300?'—':(diff>0?'+':'')+diff}</b>前 ${r??'—'}</span>`;
    }).join('');
    q('p35Delta').innerHTML=`<small>${title}</small><div class="tape35">${pairs}</div><small>前の記録との差（cm）。前回の手応え　${feelings[base.feel]}</small>${base.note?'<p>'+esc(base.note)+'</p>':''}`;
   }
   for(const id of ['p35Note','p35When','p35Feel',...metrics.map(([k])=>'p35'+k)])q(id).oninput=delta;
   delta();
   function save(remove=false){
    if(!guard())return;
    const row=entry(),latest=read(journalKey);
    if(!latest||JSON.stringify(latest.find(x=>x.d===d))!==JSON.stringify(prior)){msg('別の画面でこの日が変わりました。開き直してください。');return}
    if(!remove){
     if(!validCheck(row)){msg('周囲径は0より大きく300cm以下、小数2桁までで入力してください。');return}
     if(!row.note&&!row.feel&&!metrics.some(([k])=>row[k]!==null)){msg('周囲径、手応え、メモのどれかを記入してください。');return}
     if(prior&&metrics.some(([k])=>prior[k]!==null&&row[k]===null)&&!confirm('空欄にした周囲径を削除して保存しますか？'))return;
    }else if(!confirm(isoOf(d)+'のチェックインを削除しますか？ 写真や他の記録には影響しません。'))return;
    const rows=latest.filter(x=>x.d!==d);if(!remove)rows.unshift(row);
    if(!keep(journalKey,rows)){msg(NOSAVE);return}
    working=false;loadTab('check',d);msg(remove?'この日のチェックインを削除しました。':'保存しました。');q('p35Msg').scrollIntoView({block:'center'});
   }
   q('p35Save').onclick=()=>save();
   if(prior)q('p35Delete').onclick=()=>save(true);
  }
  loadTab(tab,at);
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-pose35]');if(b)open(b.dataset.pose35,+b.dataset.date35);
 });
 // 記録の共有は表示用の数値と選択した課題名だけ。メモや画像は参照しない。
 function periods38(){
  if(!mpUnlocked())return null;
  const runs=read(key),checks=read(journalKey);
  return {
   sessions:runs?.map(({d,elapsed,weak})=>({d,elapsed,weak:[...weak]}))??null,
   tape:checks?.map(({d,when,waist,chest,thigh})=>({d,when,time:when?["","朝","昼","夕方","夜"][when]:"",waist,chest,thigh}))??null
  };
 }
 return {open,links,periods38};
})();
