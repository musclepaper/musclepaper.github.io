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
 function panel(){
   if(!mpUnlocked())return '';
   const rows=read(),x=rows?.[0];
   return '<section class="bc32panel"><div class="bc32row"><b>InBody・体組成</b><button type="button" class="btn" data-tools="composition">'+(x?'記録・推移':'測定値を入力')+'</button></div>'+
    (!rows?'<small>このブラウザでは記録を読み出せません。</small>':!x?'<small>結果用紙を見ながら、体重・骨格筋量・体脂肪率を残せます。</small>':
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
     if(url)URL.revokeObjectURL(url);
     url='';
     if(get('Img')){get('Img').removeAttribute('src');get('Photo').hidden=true;get('File').value=''}
   }
   dispose(clearImage);
   const locked=()=>{if(mpUnlocked())return false;clearImage();body.innerHTML=mpOffer('body');return true};
   function render(note=''){
     if(locked())return;
     clearImage();editing=null;
     const rows=read();
     if(!rows){body.innerHTML='<p>記録を読み込めないため、新しいデータによる上書きを止めました。ブラウザの保存設定を確認してください。</p>';return}
     const [x,y]=rows,contest=stage31.chosen(),p=prepOf(),target=contest?dayOf(contest.date):p?.d;
     const reference=target&&x?target-x.d:null;
     const label=reference===null?'':(contest?'選択中の大会':'計画の大会')+'（'+isoOf(target)+'）'+(reference===0?'当日の測定':Math.abs(reference)+'日'+(reference>0?'前':'後')+'の測定');
     const caution=y&&(!x.time||!x.state||x.time!==y.time||x.state!==y.state||x.source!==y.source);
     body.innerHTML=`<div class="bc32">
       <h2>InBody・体組成</h2>
       <div role="status">${note}</div>
       <button id="bc32New" type="button" class="btn main">＋ 測定値を入力</button>
       ${!x?'<div class="stCard">体重と体脂肪率から記録できます。結果用紙の写真を開き、見ながら入力することもできます。</div>':`
       <h3>${isoOf(x.d)} の測定</h3>
       <small>${conditions(x)}<br>${label}</small>
       <p>${y?isoOf(y.d)+' との差（'+(x.d-y.d)+'日間）':'次回から前回との差を表示します。'}</p>
       ${metricsHtml(x,y)}
       ${caution?'<p class="bc32warn">機器の種類・時間帯・測定条件に違いか未記入があります。前回差は参考値です。</p>':''}
       <p>体水分や食事の影響で推定値は変動します。短期間の増減だけで筋肉や脂肪の増減は判断できません。</p>
       <label>推移を確認<select id="bc32Metric">${metrics.map(([k,l,u])=>'<option value="'+k+'"'+(k===metric?' selected':'')+'>'+l+'（'+u+'）</option>').join('')}</select></label>
       <div id="bc32Graph">${graph(rows,metric)}</div>
       <h3>履歴・編集（${rows.length}件）</h3>
       ${rows.map((r,i)=>'<details><summary>'+isoOf(r.d)+'　'+show(r.w,'kg')+'　'+show(r.f,'%')+'</summary><small>'+conditions(r)+'</small><p>骨格筋量 '+show(r.m,'kg')+' ／ 体水分量 '+show(r.a,'L')+'</p><div class="bc32pair"><button class="btn" data-bc32edit="'+i+'">編集</button><button class="btn" data-bc32del="'+i+'">削除</button></div></details>').join('')}`}

       <details><summary>測定条件と結果用紙の読み方</summary>
       <p>できるだけ同じ機器・時間帯・食事や運動との間隔で比べましょう。水分を調整して数値を合わせる必要はありません。</p>
       <p>「筋肉量」と「骨格筋量」は別の項目です。結果用紙に該当する欄がない場合は空欄にします。</p>
       <a class="link" href="https://www.inbody.co.jp/notes-of-measurement2/" target="_blank" rel="noopener noreferrer">InBody公式｜測定条件 ↗</a><br>
       <a class="link" href="https://inbody.co.jp/result-sheet-interpretation/" target="_blank" rel="noopener noreferrer">InBody公式｜結果用紙の見方 ↗</a></details>
       <p class="note">診断や減量指示には使えません。入力した測定値はこのブラウザ専用です。日々の体重・血圧、食事目標とは別に記録し、引き継ぎコードには含みません。</p>
       <a class="btn" href="#prep">大会の準備へ</a>
     </div>`;
     get('New').onclick=()=>form(rows,null);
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
     body.innerHTML=`<div class="bc32"><h2>${prior?'測定値を編集':'測定値を入力'}</h2>
       <form id="bc32Form" autocomplete="off" novalidate>
       <label>測定日<input id="bc32Date" type="date" min="2000-01-01" max="${isoOf(today())}" value="${isoOf(f.d)}"></label>
       <label>結果用紙の画像を一時表示（任意）<input type="file" id="bc32File" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"></label>
       <small>自動読取は行いません。写真は端末内で表示し、アプリに保存・送信しません。</small>
       <div id="bc32Photo" hidden><div class="bc32row"><button class="chip" type="button" id="bc32Zoom">拡大</button><button class="chip" type="button" id="bc32Hide">画像を閉じる</button></div><div class="bc32frame"><img id="bc32Img" alt="選択した測定結果"></div></div>
       <small id="bc32PhotoMsg" role="status"></small>
       <div class="bc32pair">${[metrics[0],metrics[2],metrics[1],metrics[3]].map(([k,l,u])=>'<label>'+l+'（'+u+'）'+(k==='m'||k==='a'?' 任意':'')+'<input inputmode="decimal" type="text" maxlength="7" id="bc32'+k+'" value="'+(f[k]??'')+'"></label>').join('')}</div>
       <small>骨格筋量が結果用紙にない場合は空欄にしてください。筋肉量とは異なります。</small>
       ${select('source','測定機器',sources)}
       <div class="bc32pair">${select('time','時間帯',times)}${select('state','測定条件',states)}</div>
       <p id="bc32Status" class="bc32warn" role="status"></p>
       <p class="note">1日1件。このブラウザに数値と測定条件を保存します。共有端末では他の利用者が閲覧できる可能性があります。</p>
       <div class="bc32pair"><button type="button" id="bc32Cancel" class="btn">戻る</button><button type="submit" class="btn main">保存する</button></div>
       </form></div>`;
     get('Cancel').onclick=()=>render();
     get('Hide').onclick=clearImage;
     get('Zoom').onclick=e=>{e.target.textContent=get('Img').classList.toggle('big')?'縮小':'拡大'};
     get('File').onchange=e=>{
       const file=e.target.files?.[0];if(!file)return;
       clearImage();
       if(file.size>25*1024*1024||!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)){get('PhotoMsg').textContent='25MB以内の写真を選んでください。';return}
       const src=url=URL.createObjectURL(file);
       const img=get('Img');img.classList.remove('big');get('Zoom').textContent='拡大';get('PhotoMsg').textContent='';
       img.onerror=()=>{if(url===src){clearImage();get('PhotoMsg').textContent='表示できません。JPEGかPNGで試してください。'}};
       img.src=src;get('Photo').hidden=false;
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
       if(initial!==JSON.stringify(read()))return err('別の画面で変更があったため上書きしません。戻って再確認してください。');
       if(!keep(key,[x,...rows.filter(r=>r.d!==editing?.d)]))return err('保存に失敗しました。端末の空き容量やブラウザの設定を確認してください。');
       refresh();render(isoOf(d)+'の測定値を保存しました。');
     };
     top();
   }
   render();
 }
 return {open,panel,stage};
})();
