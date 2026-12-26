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
   const pts=rows.filter(x=>x[k]!==null).slice(0,12).reverse(),vs=pts.map(x=>x[k]);
   if(pts.length<2)return '<p>同じ項目を2回以上記録すると、推移が表示されます。</p>';
   const first=pts[0],last=pts.at(-1),min=Math.min(...vs),max=Math.max(...vs),gap=max-min;
   const coords=pts.map(x=>[12+276*(x.d-first.d)/(last.d-first.d),gap?87-74*(x[k]-min)/gap:50]);
   const unit=metrics.find(x=>x[0]===k)[2];
   return '<small>直近'+pts.length+'回　最小 '+show(min,unit)+' ／ 最大 '+show(max,unit)+'</small>'+
     '<svg aria-hidden="true" width="100%" viewBox="0 0 300 100"><path d="M12 13H288M12 50H288M12 87H288" fill="none" stroke="#c4dcd6"/><polyline points="'+coords.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#176965" stroke-width="2.6"/>'+
     coords.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4" stroke="#fff" fill="#104b4b"/>').join('')+'</svg>'+
     '<div class="bc32row"><small>'+isoOf(first.d)+'<br>'+show(first[k],unit)+'</small><small>'+isoOf(last.d)+'<br>'+show(last[k],unit)+'</small></div>'+
     '<small>横軸は日付。縦軸は測定範囲に拡大しています。</small>';
 }
 function open(body,dispose){
   let url='',metric='w',initial='',editing=null;
   const get=k=>body.querySelector('#bc32'+k);
   function clearImage(){
     window.scan33?.stop(body);
     if(url)URL.revokeObjectURL(url);
     url='';
     if(get('Img')){get('Img').removeAttribute('src');get('Photo').hidden=true;get('File').value='';body.querySelector('#bc33Camera').value=''}
   }
   dispose(clearImage);
   const locked=()=>{if(mpUnlocked())return false;clearImage();body.innerHTML=mpOffer('body');return true};
   function render(note='',at=null){
     if(locked())return;
     clearImage();editing=null;
     const rows=read();
     if(!rows){body.innerHTML='<p>記録を読み込めないため、新しいデータによる上書きを止めました。ブラウザの保存設定を確認してください。</p>';return}
     const offset=Math.max(0,rows.findIndex(r=>r.d===at)),shown=rows.slice(offset);
     const [x,y]=shown,contest=stage31.chosen(),p=prepOf(),target=contest?dayOf(contest.date):p?.d;
     const reference=target&&x?target-x.d:null;
     const label=reference===null?'':(contest?'選択中の大会':'計画の大会')+'（'+isoOf(target)+'）'+(reference===0?'当日の測定':Math.abs(reference)+'日'+(reference>0?'前':'後')+'の測定');
     const caution=y&&(!x.time||!x.state||x.state===4||x.time!==y.time||x.state!==y.state||x.source!==y.source);
     body.innerHTML=`<div class="bc32">
       <h2>InBody・体組成</h2>
       <div role="status">${note}</div>
       <button id="bc32New" type="button" class="btn main">＋ 写真・手入力で記録</button>
       ${!x?coach(rows,contest,p):`
       ${rows.length>1?'<label>比較する測定日<select id="bc32Focus">'+rows.map((r,i)=>'<option value="'+r.d+'"'+(i===offset?' selected':'')+'>'+isoOf(r.d)+(i===0?'（最新）':'')+'</option>').join('')+'</select></label>':'<h3>'+isoOf(x.d)+' の測定</h3>'}
       <small>${conditions(x)}<br>${label}</small>
       <p>${y?isoOf(y.d)+' との差（'+(x.d-y.d)+'日間）':'次回から前回との差を表示します。'}</p>
       ${metricsHtml(x,y)}
       ${caution?'<p class="bc32warn">機器の種類・時間帯・測定条件に違いか未記入があります。前回差は参考値です。</p>':''}
       ${coach(shown,contest,p)}
       <small>水分や直前の食事で推定値は変わります。短期間の増減だけで筋肉や脂肪の増減は判断できません。</small>
       <label>全期間の推移を確認<select id="bc32Metric">${metrics.map(([k,l,u])=>'<option value="'+k+'"'+(k===metric?' selected':'')+'>'+l+'（'+u+'）</option>').join('')}</select></label>
       <div id="bc32Graph">${graph(rows,metric)}</div>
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
     if(x)get('Metric').onchange=e=>{metric=e.target.value;get('Graph').innerHTML=graph(rows,metric)};
     body.querySelectorAll('[data-bc32edit]').forEach(b=>b.onclick=()=>form(rows,rows[+b.dataset.bc32edit]));
     body.querySelectorAll('[data-bc32del]').forEach(b=>b.onclick=()=>{
       if(locked())return;
       const row=rows[+b.dataset.bc32del];
       if(!confirm(isoOf(row.d)+'の体組成記録を削除しますか？ 日々の体重と食事は残ります。'))return;
       if(JSON.stringify(rows)!==JSON.stringify(read()))return render('ほかの画面で変更されました。削除していません。');
       if(!keep(key,rows.filter(x=>x.d!==row.d)))return render('削除できませんでした。');
       refresh();render('削除しました。');
     });
     top();
   }
   function top(){const box=body.closest('dialog');if(box)box.scrollTop=0}
   function refresh(){
     const target=document.getElementById('bc32Summary');
     if(target)target.innerHTML=panel();
   }
   function form(rows,prior){
     if(locked())return;
     initial=JSON.stringify(rows);editing=prior;
     const f=prior||{d:today(),source:0,state:0,time:0};
     const select=(id,label,opts)=>'<label>'+label+'<select id="bc32'+id+'">'+opts.map((v,i)=>'<option value="'+i+'"'+(f[id]===i?' selected':'')+'>'+v+'</option>').join('')+'</select></label>';
     body.innerHTML=`<div class="bc32"><h2>${prior?'測定値を編集':'写真・測定値を入力'}</h2>
       <form id="bc32Form" autocomplete="off" novalidate>
       <div class="bc33step">1　結果用紙の確認</div>
       <label>測定日<input id="bc32Date" type="date" min="2000-01-01" max="${isoOf(today())}" value="${isoOf(f.d)}"></label>
       <div class="bc33sources" role="group" aria-label="結果用紙の写真">
        <label>撮影する<input type="file" id="bc33Camera" accept="image/*" capture="environment"></label>
        <label>写真を選ぶ<input type="file" id="bc32File" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"></label>
       </div>
       <small>氏名やIDを隠し、項目名と今回の数値が一緒に写るよう正面から撮ります。写真の読取は端末内。保存・送信しません。</small>
       <div id="bc32Photo" hidden><div class="bc32row"><button class="chip" type="button" id="bc32Zoom">拡大</button><button class="chip" type="button" id="bc32Hide">画像を閉じる</button></div><div class="bc32frame"><img id="bc32Img" alt="選択した測定結果"></div></div>
       <small id="bc32PhotoMsg" role="status"></small>
       <div id="scan33"></div>
       <div class="bc33step">2　測定値を確認・修正</div>
       <small>日付と単位を確認し、用紙の今回の値と照合してください。体脂肪率（%）と体脂肪量（kg）は異なります。</small>
       <div class="bc32pair">${[metrics[0],metrics[2],metrics[1],metrics[3]].map(([k,l,u])=>'<label>'+l+'（'+u+'）'+(k==='m'||k==='a'?' 任意':'')+'<input inputmode="decimal" type="text" maxlength="7" id="bc32'+k+'" value="'+(f[k]??'')+'"></label>').join('')}</div>
       <small>骨格筋量が結果用紙にない場合は空欄にしてください。筋肉量とは異なります。</small>
       <div class="bc33step">3　測定条件を残す</div>
       ${select('source','測定機器',sources)}
       <div class="bc32pair">${select('time','時間帯',times)}${select('state','測定条件',states)}</div>
       <p id="bc32Status" class="bc32warn" role="status"></p>
       <p class="note">1日1件。このブラウザに数値と測定条件を保存します。共有端末では他の利用者が閲覧できる可能性があります。</p>
       <div class="bc32pair"><button type="button" id="bc32Cancel" class="btn">戻る</button><button type="submit" class="btn main">保存する</button></div>
       </form></div>`;
     get('Cancel').onclick=()=>render();
     const hidePhoto=()=>{clearImage();window.scan33?.start(body)};
     hidePhoto();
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
       window.scan33?.start(body,img,src);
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
       if(!keep(key,[x,...rows.filter(r=>r.d!==editing?.d)]))return err('保存に失敗しました。端末の空き容量やブラウザの設定を確認してください。');
       refresh();render(isoOf(d)+'の測定値を保存しました。',d);
     };
     top();
   }
   render();
 }
 return {open,panel,stage};
})();
