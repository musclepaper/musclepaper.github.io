// Rule-based local help. Called from the regular question flow after safety checks.
const coach31=(()=>{
 const go=(k,t,c='btn')=>desk29.action(k,t,c);
 function reply(raw){
  const q=String(raw).normalize('NFKC').replace(/\s+/g,'');
  if(/痛|しびれ|痺れ|けが|怪我|手術|めまい|病気|妊娠|水抜|脱水|治療|つらい|苦し|障害|動悸|吐き気/.test(q))return '';
  const answer=(h,msg,buttons)=>'<h3>'+h+'</h3><p>'+msg+'</p><div class="btns">'+buttons.map(([k,v],i)=>go(k,v,i?'btn':'btn main')).join('')+'</div>';
  const swim=/水泳|泳|キック|プル|クロール|スイム|バタフライ|プール/.test(q);
  const race=/HYROX|ハイロックス|ハイロクス/i.test(q);
  const k=swim?'swim':race?'hyrox':/筋トレ|スクワット|ベンチ|ダンベル|ジム/.test(q)?'gym':modeNow();
  if(/(ストーリ|インスタ|Instagram|画像).*(作|投稿|保存|シェア|共有|載せ|記録)|記録.*(ストーリ|インスタ|画像|シェア)/i.test(q))return answer('今日の記録を1枚に','日付と見せたい数字を選んで、縦長の画像にできます。公開前に写り込みと中身を確認してください。',[['story','画像を作る']]);
  if(!swim&&!race&&/マッスルゲート|ゼニックス|ボディビル|フィジーク|APF|ZeniX|JBBF|ボディメイク|IFBB|ゴールドジム|大会カレンダー/i.test(q)&&/大会|日程|開催|出たい|探す|何日|いつ|カレンダー/.test(q)){
   const m=stage31.chosen();
   return answer('ボディメイク大会の準備',m?'選択中は '+esc(m.n)+'（'+esc(m.date)+'）。準備チェックと主催者の日程を確認してください。':'国内の日程を検索し、出場日を選んでホームに表示できます。掲載がない大会は日付を手入力できます。',[['stage','日程を探す'],['#prep','体づくり計画']]);
  }
  if(/動画|撮影|自動追跡|フォーム/.test(q)&&/どう|使い方|どこ|何が|なにが|角度|わから|分から|見失|うまく|できない/.test(q))return answer('フォーム動画の見方','種目を選び、撮影図に合わせてカメラを固定。映像で追いたい目印を1回押します。軌道と反復の時間差を見て、同じ位置・リズムで動けているかを確認します。追跡がずれたら、その部分を指定し直してください。フォームの良否は自動で確定できません。',[['motion','撮り方と見本を見る'],['manual','角度を手で測る']]);
  if(race&&/とは|初心者|初めて|わから|分から|何する|何を|教えて|はじめ|順番|どんな/.test(q))return answer('HYROXの流れ','1 kmのランの後に1種目。これを8回繰り返します。まずは順番と各ステーションの役割を見てみましょう。',[['first','8種目を順に見る'],['#hyst','種目のやり方']]);
  if(swim&&/自作|組みた|作りた|プル.*練習|キック.*練習|メニュー|アップ.*例|メイン.*例/.test(q)){
   const m=q.match(/(\d{2,4})[mｍメ]/i);
   return answer('自分で組む水泳メニュー',(m?'目標 '+m[1]+'m。':'')+'まずウォームアップ、キックかプル、メイン、ダウンの順に選び、合計距離を見ながら本数を調整します。コーチの計時にも渡せます。',[['#swimmake','水泳の自作メニュー'],['pool','ペースを決める']]);
  }
  if(/手書|ノート|連続セット/.test(q)&&/やり方|使|書|入力|記録|どこ|セット/.test(q))return answer('同じ重さで続けて入力','「大きく手書き」で種目と重量を選び、次から回数を入れます。キーボードなら「ベンチプレス100×3/2/1、90×3/1」も使えます。最後に「記録に入れる」で履歴を確認してください。',[['#note','手書きノート']]);
  if(/もち(マッチョ|まっちょ|まっちゃ)|育成|レベル上げ/.test(q)&&/成長|育|レベル|ミッション/.test(q))return answer('もちマッチョと成長', '練習を記録した日数でレベルが上がります。休んだ日もレベルはそのままです。',[['level','成長を見る']]);
  if(/(最近|前回|昨日|記録|自分|先週).*(比べ|振り返|成長|変化|次は|次に|改善)|次の練習は|自己ベスト.*(更新|出た|出せた)/.test(q)){
   const all=track29.collect(k),needle=k==='gym'?all.find(x=>q.includes(x.term)||x.term.includes('ベンチプレス')&&q.includes('ベンチ'))?.term:null;
   const xs=needle?all.filter(x=>x.term===needle):all;
   const x=xs.find(x=>x.rows.length>=2)||xs[0],format=v=>k==='gym'?v+'回':swT(v);
   let s='同じ条件で2日以上記録すると、前回からの変化が分かります。';
   if(x){const [[d,v],p]=x.rows;s=esc(x.title)+'　'+(p?dstr(p[0])+' '+format(p[1])+' → ':'')+dstr(d)+' '+format(v)+'。'+(p?'日ごとのベストです。測り方や体調も一緒に見直しましょう。':'次回も同じ条件で測りましょう。')}
   return answer(desk29.titles[k]+'の振り返り',s,[['trial','前回と比べる'],[k==='swim'?'splits':k==='hyrox'?'target':'guide',k==='swim'?'ラップ分析':k==='hyrox'?'目標ペース':'次の練習']]);
  }
  return '';
 }
 function first(body){
  const why=['ハンドルを引き下ろす動作を繰り返す','重りを載せたそりを押す','ロープを使ってそりを引く','バーピーと前方ジャンプをつなぐ','ローイングマシンで距離を進める','両手で重りを持って歩く','袋状の重りを担いでランジで進む','しゃがんでからボールを的へ投げる'];
  let i=0;
  body.innerHTML='<h2>初めてのHYROX</h2><p>1 km 走る → 1種目。これを8回。ランは合計8 kmです。先に流れをつかんでみましょう。</p><div class="hx31" id="hxSteps"></div><div id="hxPart" class="hxCard" aria-live="polite"></div><div class="stGrid"><button id="hxPrev" class="btn">前へ</button><button id="hxNext" class="btn main">次の種目へ</button></div><p>距離や重さ、動作の判定は出場する部門と最新のルールを確認してください。初回から全種目を通す必要はありません。</p><div class="stGrid">'+go('#hyst','各種目のやり方')+go('target','目標ペースを試算')+'</div><a class="link" target="_blank" rel="noopener noreferrer" href="https://hyrox.com/the-fitness-race/">HYROX公式の競技説明 ↗</a>';
  function show(){
   $('hxSteps').innerHTML=why.map((s,j)=>'<button type="button" data-hxstep="'+j+'" aria-label="'+(j+1)+' '+HYS[j].n+'" aria-pressed="'+(i===j)+'">'+(j+1)+'</button>').join('');
   $('hxPart').innerHTML='<small>RUN '+(i+1)+' ／ 8　・　ラン累計 '+(i+1)+' km</small><h3>1 km ラン → '+HYS[i].n+'</h3><p>'+why[i]+'</p><b>'+(i===7?'フィニッシュ！':'次は再び1 kmのラン')+'</b>';
   $('hxPrev').disabled=i===0;$('hxNext').textContent=i===7?'最初に戻る':'次の種目へ';
  }
  $('hxPrev').onclick=()=>{if(i>0)i--;show()};
  $('hxNext').onclick=()=>{i=(i+1)%8;show()};
  $('hxSteps').onclick=e=>{if(e.target.dataset.hxstep!=null){i=+e.target.dataset.hxstep;show()}};show();
 }
 function growth(){
  const t=today(),a=logs().filter(x=>x.d<=t&&isWork(x)),b=hyLogs().filter(x=>x.d<=t);
  const entries=[a.filter(x=>x.k==='g'),a.filter(x=>x.k==='s'),b];
  const tasks=[['gym','#log','筋トレを記録'],['swim','#swimtoday','水泳を記録'],['hyrox','#hytime','HYROXを計時']];
  return '<h3>競技ごとの成長</h3>'+entries.map((xs,i)=>{
   const [k,key,l]=tasks[i],n=new Set(xs.map(x=>x.d)).size,p=track29.collect(k).find(x=>x.rows.length>1);
   return '<details class="rPaper"><summary>'+desk29.titles[k]+'　Lv.'+(1+Math.floor(n/5))+'　'+n+'日</summary><p>次のレベルまで '+(5-n%5)+' 日。'+(p?esc(p.title)+'を前回と比較できます。':'同じ種目を記録して変化を見ましょう。')+'</p><div class="stGrid">'+go(key,l)+'<button class="btn" data-tools="story" data-s31="'+k+'">画像を作る</button></div></details>';
  }).join('');
 }
 return {reply,first,growth};
})();
