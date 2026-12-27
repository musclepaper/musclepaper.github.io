// Rule-based local help. Called from the regular question flow after safety checks.
const coach31=(()=>{
 const go=(k,t,c='btn')=>desk29.action(k,t,c);
 // 同じ条件の全履歴から判定する。初回を自己ベストにせず、同日複数回は一日分。
 function highlight(k,term=''){
  const candidates=track29.collect(k).filter(x=>x.rows[0]?.[0]===today()&&(!term||x.term.includes(term)));
  let result=null;
  for(const x of candidates){
   const value=x.rows[0][1],past=x.rows.slice(1);
   const prev=past.reduce((best,r)=>!best||(k==='gym'?r[1]>best[1]:r[1]<best[1])?r:best,null);
   const change=prev?Math.round((k==='gym'?value-prev[1]:prev[1]-value)*100)/100:null;
   const grade=!prev?0:change>0?3:change===0?2:1;
   if(result&&result.grade>=grade)continue;
   const label=esc(x.title),v=k==='gym'?value+'回':swT(value);
   const detail=grade===3?(k==='gym'?'同じ重量で過去最高より'+change+'回多くできました。':'同条件の自己ベストを'+change+'秒短縮。'):grade===2?'同条件の自己ベストと同じです。':grade===1?'前回は'+(k==='gym'?past[0][1]+'回':swT(past[0][1]))+'。':'同じ条件の記録の初日です。';
   result={grade,text:label+'　'+v+'。'+detail};
  }
  return result;
 }
 function daily(hint='',term=''){
  const d=today(),list=logs().filter(v=>v.d===d&&isWork(v)),hs=hyLogs().filter(v=>v.d===d);
  const tools=[['gym','筋トレ','セット間の休憩と余力'],['swim','水泳','スタート方法とターン'],['hyrox','HYROX','種目後のランへの切り替え']];
  const picks=[];
  for(const [k,label,next] of tools){
   if(hint&&k!==hint)continue;
   const hot=highlight(k,term);
   const xs=list.filter(x=>x.k===(k==='gym'?'g':'s'));
   const count=k==='gym'?xs.reduce((a,x)=>a+x.x.reduce((b,e)=>b+real(e[1]).length,0),0):k==='swim'?xs.reduce((a,x)=>a+(x.dist||0),0):hs.length;
   if(hot)picks.push({...hot,k,next});
   else if(!term&&(count||k!=='hyrox'&&xs.length))picks.push({grade:0,k,next,text:label+'を記録しました。'+(count?['アップを除いて'+count+'セット。',yen(count)+'m。',count+'件。'][['gym','swim','hyrox'].indexOf(k)]:'')});
  }
  return picks.sort((a,b)=>b.grade-a.grade)[0];
 }
 const nextIdea=x=>'次に振り返るポイントは、'+x.next+'。今日は記録を残したら、休養も大切に。';
 function reply(raw){
  const q=String(raw).normalize('NFKC').replace(/\s+/g,'');
  if(/痛|しびれ|痺れ|けが|怪我|手術|めまい|病気|妊娠|水抜|脱水|治療|つらい|苦し|障害|動悸|吐き気/.test(q))return '';
  const answer=(h,msg,buttons)=>'<h3>'+h+'</h3><p>'+msg+'</p><div class="btns">'+buttons.map(([k,v],i)=>go(k,v,i?'btn':'btn main')).join('')+'</div>';
  if(/自分の記録で比較|自分の記録を比較|練習の前後比較|研究を試す|条件別の比較|条件を変えた日|自分で比較|練習の中央値/.test(q))
   return answer('自分の記録で比較','同じ条件の記録を選び、練習日をAとBに分けて比べます。気になる公開要約も一緒に保存できます。結果から原因や効果は判定できません。',[['bench46','自分の記録で比較']]);
  if(/マイハイライト|ハイライト動画|ベスト3場面|3場面|ハイライトを作/.test(q))
   return answer('練習のマイハイライト','ストーリーで「マイハイライト」を開き、残したい場面を最大3つ選びます。保存前に一言と順番を見直してください。',[['story','ストーリー']]);
  if(/ペア交代|交代テスト|交代のロス|交代ロス|交代回数|交代を比べ|交代.*a[/／]?b/i.test(q))
   return answer('ペア交代を比べる','HYROXの計時で「ペア交代 A/Bテスト」を開くと、交代の回数を変えた練習を比べられます。',[['#hytime','HYROXの計時']]);
  if(/食べた分|個包装|容器込み|栄養表示から分|分けて記録/.test(q))
   return answer('食べた分を分けて記録','会員向けの栄養表示から、商品の表示単位と実際に食べた量を確認して記録できます。',[['#label','栄養表示を開く']]);
  if(/練習の?予定|予定表|予定と実績|週ごとに写す|週の予定|練習カレンダー(?!動画)/.test(q))
   return answer('練習の予定と実績','週の中で日付を選び、予定を追加します。保存済みの筋トレ・水泳・HYROXと休養の印を同じ週で見られます。',[['agenda45','練習の予定と実績']]);
  if(/訪問手帳|訪問の準備|ジム.*混雑|プール.*混雑/.test(q))
   return answer('ジム・プールの訪問手帳','施設の検索画面から「訪問手帳」を開いて、行く日の準備や実際に使えた設備を確認できます。',[['#visit','訪問手帳を探す']]);
  if(/切り替え復習|ポー(?:ズ|ジング).*(?:復習|苦手|切り替え|振り返り)/.test(q))
   return answer('ポーズの切り替えを練習','会員向けの審査コールから苦手な箇所を選んで練習できます。',[['c35-launch-judge','審査コール']]);
  if(/測定条件|条件をそろえて比較|項目ごとに候補|保存前の照合|(?:インボディ|inbody|体組成).*(?:比較|読[み取]|照合|違い)/i.test(q))
   return answer('体組成の測定結果を確認','会員向けの体組成から測定結果を確認できます。候補が複数ある項目は、元の数値と単位を照らし合わせてから保存してください。',[['composition','体組成を開く']]);
  const swim=/水泳|泳|キック|プル|クロール|スイム|バタフライ|プール/.test(q);
  const race=/HYROX|ハイロックス|ハイロクス/i.test(q);
  const k=swim?'swim':race?'hyrox':/筋トレ|スクワット|ベンチ|ダンベル|ジム/.test(q)?'gym':modeNow();
  if(!swim&&!race&&/(?:休憩|セット間|レスト).*(?:タイマー|時間を計|タイミング|自動開始|予告|合図|音を|振動|カウント)|筋トレ.*(?:タイマー|休み時間を計)/.test(q))
   return '<h3>休憩タイマー</h3><p>「できた」の後の秒数を通常、アップ後、種目変更で分けられます。音を使うときは「音・振動と予告」で合図を試し、画面を開いたままにしてください。</p><button type="button" data-r41="open" class="btn main">休憩タイマーを開く</button>';
  if(/作り置き|つくりおき|料理.*(?:等分|取り分け|何人前)|レシピ.*(?:栄養|カロリー|分け)/.test(q))
   return answer('料理を取り分けて記録','食事で「作り置き」を開き、材料と出来上がりの量を入れます。食べた分を確かめてから記録してください。',[['#food','食事の記録']]);
  if(/手書き|ノート|筆跡/.test(q)&&/読み間違|誤読|読取|読み取|書き直|訂正|前回|筆跡/.test(q))
   return answer('ノートに書いた数字を確認する','「筆跡を確認」で数字を直し、「前回から書く」で以前の内容を使えます。トレ記録に残すときは反映前に内容を見直しましょう。',[['#note','手書きノート']]);
  if(/(?:ポーズ|ポージング|審査).*(?:コール表|掛け声|読み方|聞き直|呼び出し)/.test(q))
   return answer('ポーズの呼び出しを練習する','会員向けの抜き打ち審査から「自分用のコール表」を開きます。時間や掛け声を調整して練習できます。',[['c35-launch-judge','抜き打ち審査']]);
  if(race&&/交代|ペア|分担|リレー|チーム|2人|3人|4人/.test(q))return answer('仲間と交代して練習','「交代練習・トランジション」で人数を選びます。担当する距離や回数を決め、交代ごとに進めてください。',[['#hytime','交代練習を探す']]);
  if(/一行で下書き|一行入力|まとめて下書き/.test(q))return answer('一行で下書き','ベンチプレス100×3/2/1、白米200gなど、一度にひとつの種類を入力。内容を確認して、ノートや食事の入力欄に移せます。',[['quick44','一行で下書き']])
  if(/手書き.*(?:重複|保存前|二重|反映内容)/.test(q))return answer('手書きノートの確認','ノートで「記録に入れる」を押して、すでにある記録とセット内容を見直します。',[['#note','手書きノート']])
  if(/セット整理|セット.*(?:まとめて修正|別の種目に移動)/.test(q))return answer('セットの整理','トレ記録を始めたら「セット整理・保存前の確認」から、セットの移動や修正ができます。',[['#log','トレ記録']])
  if(/水泳.*(?:組み直|退水|時間に合わせ)/.test(q))return answer('水泳のメニューを組み直す','会員向けの「自作」から、時間に収まる案を確認できます。',[['#swimmake','自作メニュー']])
  if(/生活の?週間表|生活表|食事.*睡眠|睡眠.*食事|食事.*曜日別|記録漏れ/.test(q))return answer('生活の週間表','食事と睡眠と練習を日ごとに確認できます。先週と比べるときは、同じ曜日に両方の記録があるかをチェックしてね。',[['rhythm43','生活の週間表']])
  if(/次回の?検証ノート|(?:hyrox|ハイロックス).*(?:振り返り|検証)/i.test(q))return answer('HYROXの振り返り','記録欄の「次回の検証ノート」で、次に見る区間と試すことを決められます。',[['#hytime','HYROXの記録へ']])
  if(/同じ高さ|折り返し.*比較|ロープと進路/.test(q))return answer('フォームを見返す','動きを追跡したら、折り返しの前後を確認できます。まずは見本で試せます。',[['motion','フォーム動画']])
  if(/練習まとめ|まとめ動画/.test(q))return answer('練習をストーリーに','ストーリーの「練習まとめ」で期間と競技を選び、残したい記録を確認できます。',[['story','ストーリーを作る']])
  if(/睡眠|就寝|起床|寝た時間/.test(q)&&/練習日|振り返|前夜|比べ|比較|週ごと|傾向|何時間寝/.test(q))return answer('睡眠を見比べる','起きた日を選んで、寝た時刻と起きた時刻を記録します。傾向を見るときは、記録した日数も確認してね。',[['rest','睡眠と調子']]);
  if(/組み替え|組みかえ|メニューを入れ替/.test(q)&&/筋トレ|ジム|種目|マイセット|今日のメニュー/.test(q))return '<h3>今日だけ組み替え</h3><p>会員向けです。時間や使える道具に合わせて、今日の練習内容を調整できます。</p><button type="button" class="btn main" data-fit40="today">今日だけ組み替え</button>';
  if(/(?:泳|プール|自作|メニュー).*(?:チェック表|本数を数え|何本目|持ち越|残りの本数)/.test(q))return answer('プールで本数を数える','水泳の会員向け「自作」で、プール用チェック表を開きます。泳いだ分を自分で進めると、残りの本数や距離を確認できます。',[['#swimmake','水泳の自作メニュー']]);
  if(/(?:フォーム|動作|動画|映像).*(?:同期再生|重ねて比|重ね表示|2本を比較|同じ局面)/.test(q))return answer('同じ動作を見比べる','フォーム動画で比較する動作を選び、同じ局面を再生します。撮る方向や距離が違うと、見かけの位置も変わります。',[['motion','フォーム動画']]);
  if(/(?:ストーリー|動画|映像).*(?:マスク|隠す|隠し|切り取|トリミング|写り込み)/.test(q))return answer('ストーリーに入れる動画を整える','ストーリーの動画で自分の映像を選び、必要な範囲を切り取ります。写り込みを覆ったら、共有前に書き出した映像を最初から最後まで確認しましょう。',[['story','ストーリーを作る']]);
  if(/(?:機能|アプリ|何が|どこに).*(?:見つから|探し方|何がある|迷う|多すぎ|わからな|分からな)|(?:やりたいこと|目的)から探/.test(q))return answer('やりたいことから開く','「ぜんぶ」で目的を選びます。よく使う道具は星を押すと「いつもの」に4つまで固定できます。',[['#more','ぜんぶのメニュー'],['settings','ホームを編集']]);
  if(/(?:水泳|コース|レーン|泳者|選手).*(?:同時スタート|ラップ計時|一斉計時|複数人|同時に計)|(?:一斉計時|同時スタート|コース別の?ラップ)/.test(q))return answer('同時に泳ぐ人を計る','水泳の名簿で「コース別にラップを計る」を開きます。各コース1人で同時に出発し、通過したコースをタップしてください。',[['#swimteam','名簿・一斉計時']]);
  if(/食事.*(?:コピー|アレンジ)|(?:過去|前|昨日|きのう).*(?:食事|朝食|夕食|昼食).*(?:再利用|コピー|調整|量|もう一度)|(?:食品|栄養|商品).*(?:ラベル|表示).*(?:記録|換算|入力|計算)/.test(q))return answer('食事の量を変えて記録','食事の時間帯を選んで「前の食事をアレンジ」から量を調整できます。会員は「表示から換算」で商品の栄養表示を使えます。',[['#food','食事の記録']]);
  if(/(?:体重|体脂肪|採寸|体組成|インボディ|ポーズ).*(?:週ごと|週比較|先週|前の週|先月)|(?:先週|週ごと).*(?:体重|採寸|体脂肪)/.test(q))return answer('大会に向けた体の変化','会員用の「体」から「週ごとに比べる」を選びます。比較したい日付を指定し、測定条件も合わせて確認してください。',[['#body','体の記録']]);
  if(/(?:ボディメイク|フィジーク|ボディビル|大会).*(?:段取り|当日の予定|締切|集合時間)/.test(q)&&!swim&&!race)return answer('大会当日の段取り','ボディメイク大会で、出場する予定を選んで当日の時間を整理できます。',[['stage','ボディメイク大会']]);
  if(/あとで読む|後で読む|本棚|読書リスト|読みかけ|復習カード/.test(q))return answer('あとで読む','公開要約を選んで、読みたい順に並べてみよう。途中で閉じても続きから読めます。読んだ後は「復習」で題名から内容を思い出せます。',[['shelf42','あとで読む'],['#saved','保存した研究']])
  if(/(?:研究|論文).*(?:比[べ較]|読み比|違い|メモ|ノート|復習|振り返|ふり返|実践|生か|活か)|(?:保存した|読んだ|見た|復習|読み比べたい).*(?:研究|論文)/.test(q))return answer('研究の読み比べ','気になる研究を選んで「関連」からもう1本。どんな人を調べて、何を比べたかに注目しよう。1本だけでも次の練習で見たいことをメモできます。',[['learn38','研究を見比べる'],['#saved','保存した研究']]);
  if(/履歴.*(探|検索|比較)|記録.*(2日|２日|二日|検索)|(?:2日|２日|二日).*(比較|比べ|記録)|ビフォーアフター.*記録/.test(q))return answer('練習した日を2つ選ぶ','競技や種目名で絞って、「比較」を2日分押してみよう。同じ重量や同じプール条件などがあると、2日間の変化を画像にできます。',[['archive37','練習履歴を探す']]);
  const helper=club35.help(q);if(helper)return helper;
  const personal=fresh34.answer(q,k,answer);if(personal)return personal;
  if(/左右(幅|の幅)|上下(幅|の幅)|画面比/.test(q))return answer('軌跡の幅を読む','左右幅は追った点の左端から右端までを、動画の横幅に対する割合で示します。上下幅は動画の高さが基準。体の左右差や実際の移動距離は分かりません。同じ角度と距離で撮った場面を見比べましょう。',[['motion','フォーム動画']]);
  if(/インボディ|InBody|体組成|骨格筋量/i.test(q)&&(/記録|入力|登録|結果|写真|変化|見方|どこ|測定|撮影|カメラ|読[み取]|自動|推移|比べ|使い方/.test(q)||/^(?:インボディ|InBody)$/i.test(q)))return answer('体組成の測定記録','「体」か「ボディメイク大会」の会員用画面から入力できます。写真を選ぶと端末内で数字を読み取ります。候補を用紙と比べて「確認した値を入力」→「保存する」。測定機器と時間帯をそろえ、前回差のほか測定条件も確認してください。',[['composition','測定値・推移'],['#body','体の記録']]);
  if(/ノート|手書/.test(q)&&/並べ|順番|順序|入れ替|並び|移動|並替/.test(q))return answer('種目・セットの並べ替え','日付を選び、書きかけを確定して「並べ替え」を押します。順序を直してノートに保存した後、トレ記録も変えるなら内容を確認してから記録を書き直してください。',[['#note','手書きノート'],['day32','日別記録']]);
  if(/(ストーリ|インスタ|Instagram).*(動画|ムービー|リール)|(動画|ムービー).*(ストーリ|インスタ|Instagram)/i.test(q))return answer('練習をストーリーにする','「動画」で競技・日付・記録を選び、「動画を作る」からMP4（端末によりWebM）で保存。「ほかの記録もつなぐ」で最大4場面に。1場面なら自分の動画も重ねられます。非対応時は画像を選んでください。自動投稿はしません。',[['story','ストーリーを作る'],['day32','日別記録']]);
  if(/(記録|履歴|ログ).*(どこ|探し|開き|見つか|見たい|場所|表示)|(どこ|いつ).*(記録|履歴|ログ)/.test(q)&&!/食事|栄養|体重|体調|血圧|睡眠/.test(q))return answer('日付から記録を見る','日別記録で練習した日を選びます。手書きの内容はノートで「記録に入れる」を押すとトレ履歴にも反映されます。',[['day32','日別記録'],['#note','手書きノート']]);
  if(/(今日|きょう|本日).*(成長|頑張|記録(?!したい|する|して)|どうだった|結果|褒め|ほめ|振り返|ベスト)|自己ベスト|自己新|もち(マッチョ|まっちょ).*(応援|褒め|ほめ)/.test(q)&&!/食事|カロリー|体重|血圧|体調|睡眠|組んで|作って|メニュー/.test(q)){
   const gym=/筋トレ|ベンチ|スクワット|ダンベル|デッドリフト/.test(q),which=swim?'swim':race?'hyrox':gym?'gym':'';
   const term=gym&&!swim&&!race?['ベンチ','スクワット','デッドリフト'].find(x=>q.includes(x))||'':'';
   const x=daily(which,term);
   if(x)return answer(x.grade===3?'今日の自己ベスト':'今日の振り返り',x.text+nextIdea(x),[['day32','今日の記録'],['level','成長を見る']]);
   return answer('今日の記録を確認しよう','今日の該当する記録はまだ見つかりません。過去の記録からも同じ条件で比べられます。休んでもレベルは下がりません。',[['day32','日別記録'],['trial','前回と比べる']]);
  }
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
  const x=daily(),days=new Set([...a,...b].map(v=>v.d)),up=days.has(t)&&days.size%5===0;
  const message=x?x.text+' '+nextIdea(x):'練習を休んでもレベルはそのまま。前回の記録を振り返ったり、調子をメモしておこう。';
  return '<div class="stCard"><b>'+(up?'今日、レベルアップ！':x?.grade===3?'今日の自己ベスト':'もちマッチョからひとこと')+'</b><p>'+message+'</p><div class="stGrid">'+go('day32','日別記録')+go(x?'trial':'rest',x?'同条件で比べる':'睡眠・回復')+'</div></div><h3>競技ごとの成長</h3>'+entries.map((xs,i)=>{
   const [k,key,l]=tasks[i],n=new Set(xs.map(x=>x.d)).size,p=track29.collect(k).find(x=>x.rows.length>1);
   return '<details class="rPaper"><summary>'+desk29.titles[k]+'　Lv.'+(1+Math.floor(n/5))+'　'+n+'日</summary><p>次のレベルまで '+(5-n%5)+' 日。'+(p?esc(p.title)+'を前回と比較できます。':'同じ種目を記録して変化を見ましょう。')+'</p><div class="stGrid">'+go(key,l)+'<button class="btn" data-tools="story" data-s31="'+k+'">ストーリー</button></div></details>';
  }).join('');
 }
 return {reply,first,growth};
})();
