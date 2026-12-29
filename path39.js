// 「ぜんぶ」・ホーム・道具箱で、同じ道具に同じ言葉で到達できるようにする。
const path39=(()=>{
 const starKey='mp-star34',recentKey='mp-used30',privateKey='mp-hideRecent34';
 const words={
  '#ask':'相談の研究 回答の研究 相談から読む 回答の出典 帰る時刻 時間から相談 時間を逆算 質問例 相談履歴 過去の相談 もちマッチョに質問 相談の続き',
  '#myset':'今日だけ組み替え 時間に合わせる 種目の交替 道具がない',
  rest:'睡眠の記録 就寝 起床 前夜 休養 睡眠を比べる 眠りの傾向',
  '#year':'年間の足あと 1年の記録 前年同時期 年間画像 月別比較', '#relay':'接戦リレー 泳順 チーム分け 水泳リレー 均等 対抗戦',
  '#note':'前回のセット 前回の数字 前回セット 段階セット ピラミッド ドロップセット入力 重量を変える セット移動 まとめて移す 並べ替え 手書きの並べ替え 前回から書く 筆跡を確認 読み間違い 手書きメモ 手書ノート てがきのーと 指で書く 重量を書く セット入力 100×3 手書き入力 数字で入力 同じ重量 回数だけ 連続セット',
  '#visit':'地図 施設の地図 2か所 ジムとプール ピンを選ぶ 事務検索 近くのジム 近くのプール ジムを探す プールを探す ビジター利用 旅行先 ドロップイン',
  '#swimmake':'プール用チェック表 スイムチェック 残り距離 練習本数 メニュー作り 水泳の自作 練習メニュー',
  '#swimlab':'水泳の計時 目標タイム ラップ差 水泳の通過差 ゴール取消 ストップウォッチ',
  'c35-launch-pose':'ポージング区間 ポージング再開 区間リピート ポーズのつなぎ ポーズだけ反復 離れて練習 鏡用 反転 ポーズを復唱 読み上げ ポージング練習',
  '#swimteam':'コース別計時 コース別ラップ 同時スタート 複数選手 まとめて計時',
  '#swimtoday':'出発秒 サークル早見表 秒針 時差出発 水泳の道具 泳ぐ人 プールサイド 水泳の続き 計時に戻る 水泳の下書き 水泳を記録 泳いだ距離 スイム記録', '#log':'器具待ち 台待ち 順番待ち マシン待ち 後回し 種目を編集 履歴から始める 過去の種目 前回の種目 前回のメニュー 左右別セット 片手の記録 片脚の記録 左右の重量 左右差 セットの進め方 交互に記録 スーパーセット 重量固定 サーキット入力 筋トレを記録 トレーニング記録 セットを記録 休憩タイマー レスト 休み時間 セット間 タイマー 予告 振動',
  '#food':'一食を再利用 食事の再利用 過去の食事 お弁当 小分け 重さ別 容器別 まとめて記録 食事をまとめて 食品をまとめて 料理 レシピ 作り置き 等分 取り分け つくりおき たんぱく質 タンパク質 栄養成分 表示から換算 食事をコピー 一食 アレンジ 食事の記録',
  '#body':'測定ボード 体の目標 測定予定 採寸の変化 体重とウエスト 複数グラフ 身体測定 サイズ からだの記録 週ごとに比べる 体の推移 体重の推移 体重比較 体の2日比較 血圧の変化', '#hytime':'周回ボード ランの周回 何周 残り周回 HYROX短縮 短縮シミュレーター ロックスゾーン 何秒縮める 区間の配分 ハイロックスのタイム 競技計時 ペア 交代練習 チーム 分担 前回と並走 過去の自分 ひとり練習 区間の配分',
  '#calc':'筋トレ計算 筋トレの計算 計算機 電卓 計算ツール 計算一覧 体重比 週のセット数 限界回数 所要時間',
  '#calc-bench':'ダンベル だんべる ベンチ換算 スミス換算 片手 レップ 回数 10rm',
  '#calc-rm':'ベンチプレス計算 推定1RM 最大重量 最高重量 マックス重量 何キロ',
  '#hyst':'ハイロックスの種目 ハイロックスのやり方',guide:'筋トレの相談 メニューを作る 初心者向け',
  story:'他の形式 ストーリー画像 成長リプレイ 成長動画 伸びを動画 記録の推移動画 ストーリーを作る リール 写り込み マスク 切り取り 切り抜き トリミング 投稿用 動画編集 インスタ 1日カード 一日カード 練習カード 記録を1枚に 3競技まとめ',
  day32:'昨日の記録 一昨日 先週の今日 7日間の記録 今日の履歴 今日のトレーニング 今日のメニュー 保存した記録',archive37:'2日間を比較 履歴検索 練習の履歴',
  motion:'4コマ テンポ比較 切り返し 止めた時間 手動計測 動作時間 1回目と最後 フォームチェック 撮る位置 同期再生 フォームを比べる フォーム解析 重ねて見る 動画比較 動作分析 点を確認 追跡を確認 追跡点 追跡のずれ 目印を確認',
  learn38:'研究比較 論文を比較 読み比べ 論文のメモ 研究メモ 振り返り',
  stage:'遠征予算 参加費 エントリー締切 大会費用 支払期限 宿泊費 大会の持ち物 荷物 忘れ物 パッキング 持ち帰り 回収 連戦 フィジーク大会 ボディメイク大会 ボディビル大会 大会の日程 何日前 当日準備 逆算 当日ボード 招集 進行表 時刻変更 出番 受付',
  settings:'カスタマイズ 並べ替え 配置 ホーム画面 すっきり ホーム編集',
  'c35-launch-judge':'コール表 呼び出し 聞き直し ポーズ練習 音声ポーズ 掛け声 自動コール','c35-launch-ink':'落書き ホワイトボード 図を描く'
 };
 const hints={
  '#note':'手書き・数字で連続入力','#log':'種目を選んでセットを入力','#visit':'現在地や地名で探す','#swimmake':'自作とプール用チェック表',
  '#swimteam':'同時に泳ぐ選手を計時','#swimlab':'通過計時や時間差スタート','#swimtoday':'泳いだ距離や内容を残す',
  '#hytime':'区間計時・前回と並走','#hyst':'8種目の流れとやり方','#food':'前の一食をそのまま調整','#body':'測定・推移・2日比較',
  '#moves':'動きと道具を確認','#calc':'筋トレ・水泳・栄養など全分野','#calc-bench':'片手の重量と回数をベンチに換算','#calc-rm':'重さと回数から推定','#ask':'もちマッチョに聞く',
  guide:'道具・時間・目的を選ぶ',motion:'追跡点を確認・動きを比較',manual:'写真の3点を指定する',story:'記録を1枚に・動画を作る',day32:'日付で開く・ストーリー作成',
  records71:'重量別・泳法別・区間別の実測ベスト',split65:'セットや区間ごとに、前回との差を表示',guide64:'新しい機能を探して、今日の手順にまとめる',cross63:'2つのテーマに共通する公開要約を探す',steps60:'今日使うものを順番に案内',listen58:'端末内の声で公開要約を再生',home47:'よく使う道具だけを大きなボタンに',bench46:'同じ条件で複数日を比べる','#label':'栄養表示から取り分を計算',agenda45:'3競技と休養を同じ週で確認',shelf42:'公開要約を選んで続きから読む',rhythm43:'食事と睡眠を練習に重ねる',quick44:'セット・食事を確認して入力先へ',archive37:'日付や種目で2日を比べる',learn38:'2本を読み比べて実践メモへ',stage:'日程・出発・当日の進行表',
  'c35-launch-pulse':'テンポや秒数を指定','c35-launch-random':'待ち時間を変えてスタート','c35-launch-swim':'練習を時間で進める',
  'c35-launch-judge':'順不同の掛け声で練習','c35-launch-pose':'掛け声とポーズの順番を設定',
  'c35-calendar':'28日間の記録を1枚に',composition:'結果用紙と測定値を比較',next34:'次に試すことを決める',rest:'睡眠時間と体調を記録',
  pool:'目標タイムから組み立てる',waves:'人数と間隔を決める',race:'種目前後の変化を見る',target:'目標タイムから逆算',first:'順番と競技の流れ',effort:'練習の時間ときつさを残す'
 };
 const gates=['#label','#swimmake','#body','composition','c35-launch-judge','c35-launch-pose','c35-launch-check','my','#myset','#eatgoal','#swimlanes','#talkroom','#auto','#prep','#hytrain'];
 const member=id=>id==='#calc'||id.startsWith('#calc-')||gates.includes(id);
 const tags=id=>Object.hasOwn(words,id)?words[id]:'';
 const riseWords=/成長リプレイ|成長動画|伸びを動画|記録の?推移動画|記録.*動画に/;
 const tempoWords=/4コマ|テンポ比較|切り返し|動作時間|止めた時間|手動計測|1回目と最後/;
 const bWords=/測定ボード|体の目標|測定予定|採寸の変化|体重とウエスト|複数グラフ/;
 const hWords=/短縮シミュ|ロックスゾーン|何秒縮める|(?:hyrox|ハイロックス).*短縮/i;
 const consultWords54=/(?:相談|回答)の?(?:研究|出典|論文)|相談から読む|回答から読む/;
 const gymWords54=/左右別|左右差|左右の(?:重量|回数|記録)|片(?:手|脚|足|腕)の?(?:記録|セット|重量)/;
 const mealWords54=/弁当|小分け|容器別/;
 const poseWords54=/区間リピート|ポー(?:ズ|ジング).*(?:区間|反復|つなぎ|再開|中断)/;
 const yearWords55=/年間の?足あと|(?:年間|1年|一年)(?:の)?(?:記録|画像|比較)|月別比較|前年同時期|前年比/;
 const relayWords55=/接戦リレー|リレー.*(?:均等|分け|対抗)|(?:均等|接戦).*リレー|チーム分け|泳順/;
 const noteWords55=/段階セット|ピラミッド|ドロップセット(?:入力|記録)|重量を変える/;
 const stageWords55=/遠征予算|大会(?:の)?(?:予算|費用)|エントリー締切|参加費|支払期限|宿泊費/;
 const edit56=/(?:下(?:の|部の?)?|底部の?)(?:タブ|ボタン|バー|メニュー|ナビ)|タブ(?:編集|配置|入れ替え|を変)|ボトム(?:バー|ナビ)|メニューの並び/;
 const plate56=/プレート(?:の?交換ナビ|の?組み替え|の?枚数|の?丸め|ナビ)|複数セット.*(?:交換|プレート)|手持ち(?:の)?プレート|重量の丸め|バーの内側/;
 const hy56=/ペア(?:の)?持ち時間|(?:hyrox|ハイロックス|ダブルス|ペア).*(?:分担|負担|交代の目安|ペース差)|分担(?:の)?(?:比較|計算)/;
 const visit56=/空き時間|施設を比べる|(?:施設|ジム|プール)(?:の)?(?:比較|の時間比較|の滞在|を比較|の予算|のレンタル|の往復)|最終入館|出張.*何分|滞在できる時間/;
 const editButton56='<button type="button" class="chip tool" data-edit56>下メニューの3枠を編集</button>';
 const food57=/商品(?:を)?(?:比べ|くらべ|比較)|ヨーグルト(?:を)?(?:比|くらべ|の比較|の値段)|食品の?単価|100円あたり|100gの?(?:価格|単価)|商品ラベル|1個あたりの?価格/;
 const swim57=/泳力別|合流表|合同練習|コース別(?:メニュー|サークル|ペース)|チームの合流|同時スタート表/;
 const pose57=/(?:ポーズ|ポージング).*(?:声|読み方|読み上げ|予告|掛け声|かけ声|コールのタイミング)|途中の合図|次のポーズ予告|自分の掛け声|声を聞き比べ|合図のタイミング/;
 const note58=/セット表|列入力|誤読|連続訂正|手書き.*(?:訂正|表で|まとめて直|一括修正)/;
 const gym58=/交代トレ|合同トレ|ペアトレ|台を交代|順番待ち|二人で筋トレ|[2-4]人で1台|筋トレ.*(?:複数人|交代)/;
 const rest58=/睡眠の?時間割|途中で起き|夜中に起き|夜間の?中断|睡眠.*中断|仮眠|二度寝|昼寝/;
 const mach59=/マシン設定|マシンの設定|座面|背もたれ|ラック(?:の高さ|高|番号|設定)|セーフティ|ケーブルの高さ|器具メモ|台番号/;
 const hy59words=/ミニ練習|ジムでミニ|(?:ハイロックス|hyrox).*(?:代用|折り返し|器具|ミニ|ジム練習)|少数種目/;
 const swim59words=/スタート・?ターン分析|ターン分析|壁前[0-9]*m|壁際のタイム|(?:競泳|水泳|泳ぎ).*(?:局面|動画で計測|15m|ターン|フィニッシュ分析)|2泳比較/;
 const pose59words=/ポージング動画|ポーズ比較|キープ比較|ポー(?:ジング|ズ).*(?:動画|見比べ|構え|重ね)/;
 const kitchen60=/調理(?:前|後)|生米|炊飯|ゆで(?:た|る|る前)|茹で(?:た|る|る前)|食べ残し|鍋の残り|焼く前|食べた量|重さ換算/;
 const result60=/ボディメイク大会の?結果|大会の?(?:結果|振り返り|順位)|部門別(?:の?結果|の?順位)?|審査結果|フィジークの?順位|ボディビルの?順位/;
 const photo60=/コラージュ|写真(?:を)?並べ|(?:2|3)枚の?写真|写真(?:を)?(?:2|3)枚|写真と記録|写真の合成/;
 const ink61=/罫線|続け書き|連続手書き|連続で書|まとめて手書き/;
 const goal61=/目標相談|目標まであと|目標の達成|安定度|記録の目標/;
 const tape61=/左右の採寸|上腕周り|右腕|脚周り|ふくらはぎの採寸|腕周り|左右のサイズ/;
 const cue61=/自作の声|合図の台本|声かけ練習|声掛け練習|水泳の掛け声|声の台本/;
 const ticket62=/回数券|残り枚数|利用券|ジムのチケット|プールのチケット|施設の券/;
 const hrep62=/ノーレップ|ノーレプ|有効(?:回数|・?無効)|無効回数|無効カウンター|ウォールボール(?:の)?(?:回数|カウント|計測)|no-?rep/;
 const film62=/2本(?:の動画|を同期)|動画(?:2本|の同期|の2画面)|同期比較|2画面|同じ局面|切り返し(?:を合わせ|の比較)/;
 const board62=/招集|水泳(?:大会)?のタイムテーブル|水泳の集合|大会の進行|競泳の組順|招集ボード/;
 const xwords63=/交差検索|テーマの重なり|2つのテーマ|論文の掛け合わせ|共通の研究|研究を横断|キーワードの組み合わせ/;
 const shop63=/買い物リスト|買い出し|買いものリスト|食材の在庫|まとめ買い|食材の予算/;
 const judge63=/比較審査|入れ替え練習|立ち位置|ポーズ入替|ポージングの入れ替え|入れ替え審査/;
 const month63=/月間ストーリー|練習カレンダー画像|今月の練習まとめ|月の練習画像|カレンダーを画像|月間まとめ画像/;
 const changes64=/新機能|更新履歴|何が変わった|最近の更新|追加機能|新しい機能|新しくできる|アップデート内容|あとで試す|前回の更新/;
 const diary64=/ノート一覧|未反映|反映済み|書きかけ|手書き履歴|手書き.*(?:一覧|種目検索|反映|日別)|ノートの履歴/;
 const lane64=/チーム計時|コースボタン|追い越し|押し間違い|着順訂正|泳者の変更|水泳.*(?:着順|欠測|取り消し)/;
 const equip64=/(?:hyrox|ハイロックス).*(?:器具|道具|設備|代替)|そりがない|ソリがない|代替種目|道具から練習|ジムにない/;
 const type66=/レストポーズ|フォース[トド]|補助回数|ドロップセット|セットの続き方/;
 const writing66=/筆跡を見る|筆跡分析|字を教える|数字を教える|手書きの読み取り/;
 const brand66=/エクスプロージョン|x-?plosion|ザバス|ザプロ|ビーレジェンド|ブルーベリー味|プロテインを記録|プロテインの入力/;
 const macro66=/^pfc$|pfc.*(?:入力|記録|手動)|栄養素を入力|数字だけ|カロリーを入力/;
 const swim70=/出発秒|秒針|(?:サークル|出発|水泳).*早見|何秒に出/;
 const lap70=/周回ボード|残り周回|残り何周|ランの?周回|(?:hyrox|ハイロックス).*(?:周回|何周)|^何周$/;
 const wait70=/器具待ち|台待ち|マシン待ち|順番待ち|後回し|マシンが空かない/;
 const days70=/^(?:一昨日|おととい|昨日|きのう|先週の今日|[1-7]日前)(?:の)?(?:練習|トレーニング|トレ|筋トレ|食事|水分|水泳|hyrox)?(?:の)?(?:記録|履歴|内容|メニュー|セット)?(?:を?見たい)?[?？]?$/;
 const card71=/マイ記録表|実測ベスト|重量別(?:の)?(?:記録|ベスト|回数)|回数別(?:の)?(?:記録|ベスト|重量)|区間最速|プール長別|区間ベスト|ベスト一覧/;
 const note71=/前回からまとめ入力|前回メニュー|前回のセットを再利用|ノート.*まとめ入力/;
 const lane71=/次のサークル|サークル表|サークル組み直し|次の組分け/;
 const mealWords71=/食事を組み合わせ|食事の組み合わせ|食事をまとめて再利用|昨日の食事をコピー|食事のまとめ入力/;
 const remap=[
  [/7日(?:間)?の?一覧|週(?:ごとの?|の)?一覧|週めくり|週別の記録|1週間の一覧/,['week72']],
  [/履歴から組む|いつもの順|間が空いた順|よく行う順|種目の組み合わせ|最近の種目|履歴で組む|筋トレ.*組み合わせ/,['sequence72']],
  [note71,['#note']],[lane71,['#swimtoday']],[mealWords71,['#food']],
  [card71,['records71']],
  [swim70,['#swimtoday']],[lap70,['#hytime']],[wait70,['#log']],[days70,['day32']],
  [type66,['#note']],[writing66,['#note']],[brand66,['#food']],[macro66,['#food']],[/全セット画像|全セットを画像|1日の全セット/,['story']],
  [/どこで差|セットを比べる|区間を比べる|後半の伸び|比較カード|前回と今回|セット比較|セットの差|数字で比べ|過去の記録がない/,['split65']],
  [changes64,['guide64']],[diary64,['#note']],[lane64,['#swimteam']],[equip64,['#hyrox']],
  [xwords63,['cross63']],[shop63,['#food']],[judge63,['c35-launch-pose']],[month63,['story']],
  [ticket62,['#visit']],[hrep62,['#hytime']],[film62,['motion']],[board62,['#swimteam']],
  [ink61,['#note']],[goal61,['#ask']],[tape61,['#body']],[cue61,['#swimtoday']],
  [/今日の?手順|いつもの手順|(?:練習|トレーニング|アプリ)の流れ|順に開く|ルーティン|何から始め|ホームをシンプル|1つずつ案内/,['steps60']],
  [kitchen60,['#food']],[result60,['stage']],[photo60,['story']],
  [mach59,['#log']],[hy59words,['#hytime']],[swim59words,['splits']],[pose59words,['c35-launch-pose']],
  [note58,['#note']],[gym58,['#log']],[rest58,['rest']],
  [/(?:論文|研究|本棚|要約).*(?:音声|聴|聞|読み上げ|ラジオ)|耳で読む|聞き流し|聴き流し|^読み上げ$|要約の?連続再生/,['listen58']],
  [/自己ベスト手帳|ベストの?更新履歴|ベスト履歴|記録証|更新動画|ベスト動画|何日ぶり|ベストの?更新日|^pb$|^自己ベスト$/,['best57']],
  [food57,['#food']],[swim57,['#swimmake']],[pose57,['c35-launch-pose']],
  [plate56,['#calc-plates']],[hy56,['#hytime']],[visit56,['#visit']],
  [yearWords55,['#year']],[relayWords55,['#relay']],[noteWords55,['#note']],[stageWords55,['stage']],
  [consultWords54,['#ask']],[gymWords54,['#log']],[mealWords54,['#food']],[poseWords54,['c35-launch-pose']],
  [riseWords,['story']],[tempoWords,['motion']],[bWords,['#body']],[hWords,['#hytime']],
  [/施設の?地図|地図で探|^地図$|2(?:か|箇|カ)所|ジムとプール|ピンを選ぶ|ジムの地図/,['#visit']],
  [/セット(?:を)?移動|まとめて移す|手書き.*並べ替え|ノート.*移動/,['#note']],
  [/水泳の?道具|プールサイド|^泳ぐ人$|^コーチ$|水泳の?続き|計時に戻る|水泳の?下書き/,['#swimtoday']],
  [/大会.*(?:持ち物|荷物|回収|連戦)|忘れ物|パッキング|持ち帰り|^荷物$/,['stage']],
  [/交互に記録|スーパーセット|重量固定|セットの進め方|サーキット入力/,['#log']],
  [/帰る時刻|時間から相談|時間を逆算/,['#ask']],
  [/(?:食事|食品|食べたもの).*まとめて|^まとめて記録$/,['#food']],
  [/(?:1|一)日カード|練習カード|記録を?1枚|3競技まとめ/,['story']],
  [/前回と並走|過去の自分|(?:hyrox|ハイロックス).*(?:並走|配分|通過差|ひとり練習)/,['#hytime']],
  [/水泳.*(?:通過差|ラップ差|目標タイム|ストップウォッチ)|ゴール取消|1人計時/,['#swimlab']],
  [/離れて練習|鏡用|ポー(?:ズ|ジング).*(?:鏡|反転|復唱|遠く)/,['c35-launch-pose']],
  [/マイホーム|ホームの?配置|ホームを(?:自分用|整理|すっきり|シンプル)|大きなボタン|ホームのボタン|ボタンを大きく|画面がごちゃ|ホームがごちゃ/,['home47']],
  [/追跡点|追跡の?ずれ|追跡を?確認|目印を確認|点を確認/,['motion']],
  [/当日ボード|大会の?当日|進行表|招集|大会の?受付|出番の?時刻/,['stage']],
  [/数字で入力|同じ重量|回数だけ|連続セット/,['#note']],
  [/(?:体重|からだ|体|血圧)(?:の|を)?(?:推移|変化|2日比較|比較)/,['#body']],
  [/前回とセット照合|セット照合|ノート.*(?:照合|前回と比較)|手書き.*照合/,['#note']],
  [/プレート準備|プレート.*(?:交換|付け替|つけか|付替|着脱)|次セットのプレート/,['#log']],
  [/本人用レポート|選手レポート|選手別レポート|反復タイム表|泳者別レポート/,['#swimteam']],
  [/自分の記録で比較|自分の記録を比較|練習の前後比較|研究を試す|条件別の比較|条件を変えた日|自分で比較|練習の中央値/,['bench46']],
  [/マイハイライト|ハイライト動画|ベスト[3３]場面|3場面|ハイライトを作/,['story']],
  [/ペア交代|交代テスト|交代のロス|交代ロス|交代回数|交代を比べ|交代.*a[/／]?b/,['#hytime']],
  [/食べた分|個包装|容器込み|栄養表示から分|分けて記録/,['#label']],
  [/練習の?予定|予定表|予定と実績|練習カレンダー(?!動画)|練習の?時間割|週ごとに写す|週の予定|カレンダー用に保存/,['agenda45']],
  [/訪問手帳|訪問の準備|ジム.*(?:訪問|混雑|行った)|プール.*(?:訪問|混雑|行った)/,['#visit']],
  [/測定条件|条件をそろえて比較|項目ごとに候補|保存前の照合|体組成|インボディ|inbody/,['composition']],
  [/切り替え復習|ポー(?:ズ|ジング).*(?:復習|苦手|切り替え|振り返り)/,['c35-launch-judge']],
  [/生活の?週間表|生活表|記録漏れ|食事.*睡眠|睡眠.*食事|食事.*(?:先週|週間|曜日別)|曜日別の?傾向/,['rhythm43']],
  [/次回の?検証ノート|(?:hyrox|ハイロックス).*(?:振り返り|検証|次回の課題)/,['#hytime']],
  [/同じ高さ|折り返し.*比較|ロープと進路|フォームの?区間/,['motion']],
  [/練習まとめ|まとめ動画|記録の動画|練習カレンダー動画/,['story']],
  [/あとで読む|後で読む|本棚|読書リスト|読みかけ|復習カード|読み終えた/,['shelf42']],
  [/反復タイム|反復計時|反復練習|反復表|水泳.*(?:反復|余り|タイム表)/,['#swimteam']],
  [/候補ノート|(?:ジム|プール|施設).*(?:比較|比べ|会費|再訪|料金|設備)/,['#visit']],
  [/大会.*(?:比べ|比較|予算|準備|持ち物|出費|候補|費用)/,['stage']],
  [/^(?:筋トレの?)?(?:休憩タイマー|休憩の?合図|休み時間|セット間の?休憩|レストタイマー)|筋トレ.*タイマー/,['#log']],
  [/作り置き|つくりおき|取り分け|(?:料理|レシピ).*(?:等分|栄養|分け)/,['#food']],
  [/コール表|ポー(?:ズ|ジング).*(?:読み方|聞き直|呼び出し)/,['c35-launch-judge']],
  [/筆跡|前回から書く|手書き.*読/,['#note']],
  [/質問例|(?:相談|質問).*履歴|過去の相談|相談.*続き/,['#ask']],
  [/今日だけ組|(?:筋トレ|マイセット).*組み[替か]え|道具に合わせ/,['#myset']],
  [/(?:hyrox|ハイロックス).*(?:交代|チーム|ペア|分担)|交代練習|ペア練習/i,['#hytime']],
  [/睡眠.*(?:記録|入力|比べ|練習日|前夜|比較)|寝た時間|起床|就寝|(?:前夜|練習日|練習の後|翌日|比較).*睡眠/,['rest']],
  [/^(?:近くの?|近所の?|旅行先の?)?(?:じむ|ジム|事務|プール)(?:(?:を|が|の)?(?:探|さが|検索|どこ|行きたい)|$)|ビジター|施設検索|ドロップイン/,['#visit']],
  [/手書き|手がき|てがき|手書ノート|指で書|^メモ$|^ノート$|100[×x]3/,['#note']],
  [/チェック表|泳ぐ本数|プール.*残り|水泳.*(?:自作|作りたい|メニューを作)|スイム.*メニュー/,['#swimmake']],
  [/一斉計時|コース別|同時スタート|複数.*計時|選手.*ラップ/,['#swimteam']],
  [/ポー(?:ズ|ジング).*(?:声|音|ランダム)|(?:音声|掛け声).*ポー/,['c35-launch-judge','c35-launch-pose']],
  [/ストーリ|ストーリィ|写り込|トリミング|動画編集|インスタ.*(?:画像|動画|投稿)|リール動画/,['story','day32']],
  [/フォーム(?:が|を|の)?(?:見|解析|分析|確認|比較|撮|動画|チェック)|動作解析|同期再生|動画(?:を|の)?比較|動画.*重ね/,['motion']],
  [/^(?:筋トレの?|トレーニングの?|トレの?|各種|全)?(?:計算(?:機|ツール|一覧|ツール一覧)?|電卓)$/,['#calc']],
  [/推定1rm|ベンチ.*計算|(?:最大|マックス).*重量|何キロ上が|1rm.*計算/,['#calc-rm']],
  [/論文.*(?:比較|メモ|見比|比べ)|研究.*(?:比較|メモ|見比|比べ)|読み比べ|実践メモ/,['learn38']],
  [/食事.*(?:記録|コピー|調整|アレンジ|使い|戻す)|表示から換算|前の食事|栄養(?:成分|表示)|食べたもの/,['#food']],
  [/今日.*(?:記録|やった|履歴)|保存した(?:練習|記録)/,['day32','archive37']],
  [/(?:2|二)日.*比較|練習.*履歴|履歴.*検索/,['archive37']],
  [/ボディメイク大会|(?:大会|フィジーク).*(?:選|日程|逆算|締切|出発)/,['stage']],
  [/ホーム.*(?:編集|変え|設定|整理)|並び.*変更|機能.*多すぎ/,['settings']]
 ];
 function intent(q){
  const key=String(q||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  if(typeof quick44!=='undefined'){
   const fast=quick44.intent(q);
   if(fast.length)return fast;
  }
  if(equip64.test(key)&&hy59words.test(key))return ['#hyrox','#hytime'];
  return remap.find(([r])=>r.test(key))?.[1]||[];
 }
 let index;
 function registry(){
  if(index)return index;
  const hub=studio.catalog(),core=new Set(hub.map(r=>r[0])),all=new Map();
  function put(id,n,t,cat){
   const item=all.get(id);
   if(item)item[2]+=' '+n+' '+(t||'');
   else all.set(id,[id,n,t||'',cat]);
  }
  hub.forEach(a=>put(...a));
  extraTools39.forEach(a=>put(...a));
  for(const [n,h,desc,t,kind,sub] of FEATS)put('#'+h+(h==='past'&&sub?':'+sub:''),n,t+' '+desc,kind);
  index={all,core,rows:[...all.values()]};return index;
 }
 function find(q){
  if(!q.trim()||/^(どこ|何|どこにある|どこですか|どこだ)[?？!！]*$/.test(q.trim()))return [];
  const {rows,all}=registry();
  const a=fresh34.match(q,rows);
  if(a.length&&intent(q).length){
   const ids=typeof quick44==='undefined'?[]:quick44.intent(q);
   return ids.length&&a.some(x=>ids.includes(x[0]))?a.filter(x=>ids.includes(x[0])):a;
  }
  const names=new Set(a.map(x=>x[0]));
  for(const [,hash] of featFind(q,12)){
   const id='#'+hash;
   if(!names.has(id)&&all.has(id)){names.add(id);a.push(all.get(id))}
  }
  return a;
 }
 const tabs={tasks:'目的別',groups:'分野別',mine:'いつもの'};
 const goals=[
  ['記録をつける','手書き・練習・食事','note',['quick44','#note','#log','#swimtoday','#hytime','#food','effort','day32']],
  ['練習を組む','相談・自作・ペース','book',['guide','agenda45','pool','#swimmake','target','c35-course','start']],
  ['計る・計算する','計算一覧・計時・合図','timer',['#calc','#calc-rm','#calc-bench','#swimteam','#swimlab','c35-launch-swim','c35-launch-pulse','c35-launch-random','#hytime']],
  ['ジム・種目を探す','プール・種目ずかん','map',['#visit','#moves','#hyst','first','athletes']],
  ['フォームを見る','動画・角度・ポーズ','film',['motion','manual','#moves','c35-launch-pose','c35-launch-judge']],
  ['食事・体・大会','栄養・体組成・予定','group',['#food','c35-launch-meal','stage','#body','composition','rest','rhythm43','water']],
  ['履歴・ストーリー','記録の比較・共有','graph',['day32','story','archive37','c35-calendar','next34','race','splits']],
  ['研究・相談','論文・もちマッチョ','lab',['shelf42','listen58','cross63','learn38','bench46','topics','#ask','guide','line','#talkroom']]
 ];
 const sports=['gym','swim','hyrox'];
 const specific={
  0:[['#note','#log','quick44','sets','effort','#food','day32'],['#swimtoday','#swimtime','effort','day32'],['#hytime','effort','day32','archive37']],
  1:[['guide','sequence72','agenda45','c35-course','#moves','c35-launch-gym'],['#swimmake','agenda45','pool','start','c35-launch-swim'],['target','agenda45','c35-launch-hyrox','first','#hyst']],
  2:[['#calc','#calc-rm','#calc-bench','#calc-plates','lift','voice','load'],['#swimteam','#swimlab','c35-launch-swim','waves','c35-launch-pulse','c35-launch-random'],['#hytime','target','split','race']],
  3:[['#visit','#moves','athletes','guide'],['#visit','start','athletes','pool'],['#hyst','first','#visit','athletes']],
  6:[['records71','day32','week72','story','archive37','review','next34','c35-calendar'],['records71','day32','week72','story','splits','archive37','rank','c35-calendar'],['records71','day32','week72','story','race','archive37','split','c35-calendar']]
 };
 const preferred=()=>Object.hasOwn(desk29.titles,modeNow())?modeNow():'gym';
 let selected='',goal=-1,sport='',cap=6,queued='',status='';
 const ids=k=>[...new Set(listOf(k))].filter(x=>registry().core.has(x));
 const starIds=()=>ids(starKey).slice(0,4);
 const attrs=id=>id.startsWith('#past:')?'href="#past" data-ty="'+esc(id.slice(1))+'"':id.startsWith('#')?'href="'+esc(id)+'"':'type="button" data-tools="'+esc(id)+'"';
 const element=(id,cls,content)=>{const tag=id[0]==='#'?'a':'button';return `<${tag} class="${cls}" ${attrs(id)}>${content}</${tag}>`};
 const btn=(k,label,v='',on)=>`<button type="button" data-nav39="${k}" data-key="${esc(v)}" ${on===undefined?'':'aria-pressed="'+on+'"'}>${esc(label)}</button>`;
 const chips=xs=>xs.map(([id,t])=>element(id,'chip tool',esc(t))).join('');
 const tools=q=>chips(find(q).filter(([k])=>!k.startsWith('#')).slice(0,3));
 function home(){
  const box=$('homeFeat');if(!box)return;
  if(reading48){box.replaceChildren();box.hidden=true;quickResult48();return}
  const q=$('q').value.trim(),hits=find(q);
  if(edit56.test(q.replace(/\s+/g,''))){
   box.hidden=false;box.innerHTML='<div class="nav39links">'+editButton56+'</div>';quickResult48();return;
  }
  if(/^(?:いつもの検索|検索条件(?:の保存|を保存)?|保存した検索|研究の新着|新着研究)$/.test(q)){
   box.hidden=false;box.innerHTML='<div class="nav39links"><button type="button" class="chip tool">いつもの検索を開く</button></div>';
   box.querySelector('button').onclick=()=>watch51.open();
   quickResult48();return;
  }
  if(typeof quick44!=='undefined'&&quick44.kind(q)){
   box.hidden=false;box.innerHTML=quick44.entry(q,'q');quickResult48();return;
  }
  box.innerHTML=hits.length?`<div class="nav39header"><small>アプリの機能</small><button type="button" class="link" id="paperOnly69">論文だけ</button>${btn('all','ぜんぶで見る ›')}</div><div class="nav39links">${chips(hits.slice(0,3))}</div>`:'';
  box.hidden=!hits.length;quickResult48();
  if($('paperOnly69'))$('paperOnly69').onclick=()=>{state.q=$('q').value;openPapers69(false)};
  deep56(box,q);
 }
 function deep56(box,q){
  const goal=q.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  if(card71.test(goal)){
   const b=box.querySelector('[data-tools="records71"]');
   if(b){
    const t=/水泳|泳法|プール/.test(goal)?'swim':/区間|hyrox|ハイロックス/.test(goal)?'hyrox':/筋トレ|重量|回数/.test(goal)?'gym':'';
    if(t)b.dataset.sport71=t;
    if(goal.includes('回数別'))b.dataset.reps71='1';
   }
  }
  if(days70.test(goal)){
   const b=box.querySelector('[data-tools="day32"]');
   if(b){
    const offset=/^(?:一昨日|おととい)/.test(goal)?2:goal.startsWith('先週')?7:Number(goal.match(/^([1-7])日前/)?.[1]||1);
    const name=(offset===1?'昨日':offset===2?'一昨日':offset+'日前')+'の記録';
    (b.querySelector('b')||b).textContent=name+'を開く';
    if(b.querySelector('small'))b.querySelector('small').textContent='練習・食事・水分';
    b.dataset.d32=today()-offset;
    return;
   }
  }
  for(const [re,id,text,open] of [
   [note71,'#note','手書き ・ 前回からまとめ入力',()=>window.nt71.open()],
   [lane71,'#swimtoday','水泳 ・ 次のサークル表',()=>window.pool71.open()],
   [mealWords71,'#food','食事を組み合わせる',()=>meal71.open()],
   [swim70,'#swimtoday','水泳 ・ 出発秒の早見表',()=>swimClock70.open()],
   [lap70,'#hytime','HYROX ・ ランの周回ボード',()=>window.hy70?.open()],
   [wait70,'#log','筋トレ ・ 記録中に器具待ち',null],
   [type66,'#note','手書き ・ 補助・ドロップ・休憩',()=>tech66.open()],
   [writing66,'#note','手書き ・ 筆跡を見る',()=>tech66.study()],
   [brand66,'#food','食事 ・ プロテインを記録',()=>protein66.open('powder',goal)],
   [macro66,'#food','食事 ・ PFCを入力',()=>protein66.open('manual')],
   [diary64,'#note','手書き ・ ノート一覧と反映状況',()=>window.nt64?.open()],
   [lane64,'#swimteam','水泳 ・ チーム計時と着順訂正',()=>window.pool64?.open()],
   [equip64,'#hyrox','HYROX ・ 道具から練習を探す',()=>window.hy64?.open()],
   [shop63,'#food','食事 ・ 履歴から買い物リスト',()=>window.meal63?.open()],
   [ticket62,'#visit','ジム・プール ・ 回数券手帳',()=>pass62.open()],
   [hrep62,'#hytime','HYROX ・ 有効・無効カウンター',()=>window.rep62?.open()],
   [board62,'#swimteam','水泳 ・ 大会の招集ボード',()=>window.call62?.open()],
   [ink61,'#note','手書き ・ 罫線入力',()=>window.nt61?.open()],
   [goal61,'#ask','相談 ・ 目標までの差を確認',()=>chase61.open()],
   [tape61,'#body','体 ・ 左右の採寸（会員）',()=>window.tape61?.open()],
   [cue61,'#swimtoday','水泳 ・ 自作の声かけ練習',()=>window.cue61?.open()],
   [kitchen60,'#food','食事 ・ 調理前後の重さ換算',()=>window.meal60?.open()],
   [mach59,'#log','マシン設定 ・ 座面やラック番号',()=>machine59.open()],
   [hy59words,'#hytime','HYROX ・ ジムでミニ練習',()=>window.hy59?.open()],
   [note58,'#note','手書きノート ・ セット表で見直す',()=>window.nt58?.open()],
   [gym58,'#log','交代トレ ・ 2〜4人で1台',()=>window.turn58?.open()],
   [food57,'#food','商品くらべ ・ 1個と100gの単価',()=>window.meal57?.open()],
   [swim57,'#swimmake','水泳 ・ 泳力別の合流表（会員）',()=>$('sync57Start')?.click()],
   [plate56,'#calc-plates','プレート交換ナビ（会員）',()=>window.plate56Open?.()],
   [hy56,'#hytime','HYROX ・ ペアの持ち時間',()=>window.hy56?.open()],
   [visit56,'#visit','空き時間で施設を比べる',()=>window.visit56?.open()],
   [yearWords55,'#year','年間の足あと ・ 前年と比べる',()=>$('year55Open')?.click()],
   [relayWords55,'#relay','水泳 ・ 接戦リレー',()=>$('relay55Start')?.click()],
   [noteWords55,'#note','手書きノート ・ 段階セット',()=>window.nt55.open()],
   [consultWords54,'#ask','相談の研究を読み返す',()=>consult40.reading()],
   [gymWords54,'#log','筋トレ ・ 左右別セット',()=>window.side54.open()],
   [mealWords54,'#food','食事 ・ お弁当の小分け',()=>document.querySelector('[data-meal41]')?.click()],
   [hWords,'#hytime','HYROX ・ 短縮シミュレーター',()=>document.querySelector('[data-h53]')?.click()],
   [bWords,'#body','体 ・ 測定ボード（会員）',()=>$('b53Entry')?.click()],
  [/前回とセット照合|セット照合|ノート.*(?:照合|前回と比較)|手書き.*照合/,'#note','手書きノート ・ 前回とセット照合',()=>nt47.open()],
   [/プレート準備|プレート.*(?:交換|付け替|つけか|付替|着脱)|次セットのプレート/,'#log','次セットのプレート準備',()=>rest41.plates47()],
   [/本人用レポート|選手レポート|選手別レポート|反復タイム表|泳者別レポート/,'#swimteam','名簿 → 反復タイム表 → 集計',null]
  ]){
   const a=box.querySelector('a[href="'+id+'"]');if(!a||!re.test(goal))continue;
   if(box.id==='homeFeat')a.textContent=text;
   else if(a.querySelector('b')){
    a.querySelector('b').textContent=text.replace('（会員）','');
    const help={'#ask':'目標までの差を相談','#body':'左右の採寸','#swimtoday':'自作の声かけ練習','#hyrox':'使える器具で種目を選ぶ','#note':diary64.test(goal)?'記録への反映を日別に確認':ink61.test(goal)?'罫線に続けて書く':note58.test(goal)?'重量と回数をまとめて訂正':'手書きノートの入力補助','#swimmake':'組ごとにサークルと休みを確認','#food':brand66.test(goal)?'味と粉の量から計算':macro66.test(goal)?'食品名は省略できます':shop63.test(goal)?'食事履歴から買う量を計算':kitchen60.test(goal)?'調理前後と食べ残しから計算':food57.test(goal)?'金額と内容量をそろえて比較':'作り置きを分けて記録','#calc-plates':'セットごとに外す順・足す順','#swimteam':lane64.test(goal)?'泳者を指定して計時を修正':'大会の集合時刻と進行差を確認','#visit':ticket62.test(goal)?'残り回数と期限を管理':'移動と着替えを引いた時間を比較','#hytime':hrep62.test(goal)?'有効回数と休憩を計測':hy59words.test(goal)?'種目を選んで反復計時':hy56.test(goal)?'2人の実測ペースから分担を計算':'目標タイムまでの差を確認','#log':mach59.test(goal)?'種目や台ごとに目盛りを記録':gym58.test(goal)?'交代順と自分のセットを確認':gymWords54.test(goal)?'片側ごとの重さと回数を記録':'バーに残すプレートを確認'};
    if(re===note71)help[id]='前に行った種目とセットをノートへ';
    if(re===lane71)help[id]='反復タイムから次の出発間隔を計算';
    if(re===mealWords71)help[id]='別々の日から食品を選んで量を調整';
    if(re===swim70)help[id]='時差とサークルから次の出発秒を表示';
    if(re===lap70)help[id]='残り周回と次の種目を表示';
    if(re===wait70)help[id]='複数種目のセット入力で「器具待ち」を選択';
    if(help[id]&&a.querySelector('small'))a.querySelector('small').innerHTML=(member(id)?'<em>会員</em>':'')+help[id];
   }
   if(open)a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    const go=()=>{if(location.hash===id&&!document.querySelector('dialog[open]'))open()};
    if(location.hash===id)go();
    else if(id==='#note'){
     const cleanup=()=>{document.removeEventListener('note47ready',ready);window.removeEventListener('hashchange',leave)};
     const ready=()=>{cleanup();go()};
     const leave=()=>{if(location.hash!=='#note')cleanup()};
     document.addEventListener('note47ready',ready,{once:true});
     window.addEventListener('hashchange',leave);
    }else window.addEventListener('hashchange',()=>requestAnimationFrame(go),{once:true});
   });
   if(id==='#hyrox'&&hy59words.test(goal))continue;
   return;
  }
  for(const [re,tool,title,sub,launch] of [
   [month63,'story','月間ストーリー','練習した日を1枚にまとめる',()=>$('s63Start')?.click()],
   [film62,'motion','フォーム ・ 2本を同期して見る','切り返しを指定して同じ局面を並べる',()=>$('f62Start')?.click()],
   [result60,'stage','ボディメイク大会 ・ 部門別の結果','順位と次回の課題を整理',()=>stage31.results60()],
   [photo60,'story','写真と記録のコラージュ','2〜3枚を選んで1枚の画像へ',()=>$('story60Start')?.click()]
  ]){
   if(!re.test(goal))continue;
   const el=box.querySelector('[data-tools="'+tool+'"]');if(!el)continue;
   (el.querySelector('b')||el).textContent=title;
   if(el.querySelector('small'))el.querySelector('small').textContent=sub;
   el.addEventListener('click',()=>requestAnimationFrame(()=>{if($('stDialog')?.open)launch()}));return;
  }
  for(const [re,tool,title,trigger] of [
   [judge63,'c35-launch-pose','比較審査の入れ替え練習（会員）','p63Start'],
   [swim59words,'splits','水泳 ・ スタート・ターン分析','race59Start'],
   [pose59words,'c35-launch-pose','ポージング動画見比べ（会員）','p59Film']
  ]){
   const el=box.querySelector('[data-tools="'+tool+'"]');
   if(!el||!re.test(goal))continue;
   (el.querySelector('b')||el).textContent=title;
   el.addEventListener('click',()=>requestAnimationFrame(()=>$(trigger)?.click()));return;
  }
  const sleep58=box.querySelector('[data-tools="rest"]');
  if(sleep58&&rest58.test(goal)){
   const title=sleep58.querySelector('b')||sleep58;
   title.textContent='睡眠の時間割 ・ 中断と仮眠';
   sleep58.addEventListener('click',()=>requestAnimationFrame(()=>{if($('stDialog')?.open)$('zzSpan58')?.click()}));return;
  }
  const call57=box.querySelector('[data-tools="c35-launch-pose"]');
  if(call57&&pose57.test(goal)){
   const title=call57.querySelector('b')||call57;
   title.textContent='ポージング ・ 自分の掛け声（会員）';
   call57.addEventListener('click',()=>requestAnimationFrame(()=>{
    const p=$('p57Set');if(p){p.open=true;p.scrollIntoView({block:'start'})}
   }));return;
  }
  if(box.id!=='homeFeat')return;
  for(const [test,tool,label,el] of [[riseWords,'story','成長リプレイを作る','ssRise53'],[tempoWords,'motion','4コマでテンポ比較','f29tempo53']]){
   const b=box.querySelector('[data-tools="'+tool+'"]');
   if(b&&test.test(goal)){
    b.textContent=label;
    b.addEventListener('click',()=>requestAnimationFrame(()=>{if($('stDialog')?.open)$(el)?.click()}));
    return;
   }
  }
  const budget55=box.querySelector('[data-tools="stage"]');
  if(budget55&&stageWords55.test(goal)){
   budget55.textContent='ボディメイク大会 ・ 遠征予算';
   budget55.addEventListener('click',()=>requestAnimationFrame(()=>{if($('stDialog')?.open)stage31.budget55()}));return;
  }
  const pose54=box.querySelector('[data-tools="c35-launch-pose"]');
  if(pose54&&poseWords54.test(goal)){
   pose54.textContent='ポージング ・ 区間と再開（会員）';
   pose54.addEventListener('click',()=>requestAnimationFrame(()=>{
    const p=$('p54Set');if(p){p.open=true;p.scrollIntoView({block:'start'})}
   }));return;
  }
  const water=box.querySelector('a[href="#swimtoday"]'),bag=box.querySelector('[data-tools=stage]');
  if(bag&&/持ち物|荷物|忘れ物|パッキング|持ち帰り|回収|連戦/.test(goal)){
   bag.textContent='ボディメイク大会 ・ 持ち物';
   bag.addEventListener('click',()=>requestAnimationFrame(()=>{if($('stDialog')?.open)stage31.bags52?.()}));return;
  }
  if(water&&/水泳の?道具|プールサイド|^泳ぐ人$|^コーチ$|水泳の?続き|計時に戻る|水泳の?下書き/.test(goal)){
   water.textContent='水泳の道具を開く';
   water.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    const go=()=>{const button=$('pool52Open');if(location.hash==='#swimtoday'&&button?.offsetWidth&&!document.querySelector('dialog[open]'))button.click()};
    window.addEventListener('hashchange',()=>requestAnimationFrame(go),{once:true});
   });
   return;
  }
  const link=box.querySelector('a[href="#hytime"]'),clip=box.querySelector('[data-tools=story]');
  if(clip&&/(?:1|一|１)日カード|練習カード|記録を?[1１]枚|[3３]競技まとめ/.test(goal)){
   clip.textContent='1日カードを作る';clip.dataset.card50='1';return;
  }
  if(clip&&/マイハイライト|ハイライト動画|ベスト3場面|3場面|ハイライトを作/.test(goal)){
   clip.textContent='マイハイライトを作る';clip.dataset.reel46='1';return;
  }
  if(link&&/ペア交代|交代テスト|交代のロス|交代ロス|交代回数|交代を比べ|交代.*a[/／]?b/.test(goal)){
   link.textContent='ペア交代 A/Bテスト';
   link.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const enter=()=>{if(location.hash==='#hytime'&&!document.querySelector('dialog[open]'))window.hy46?.open()};
    if(location.hash==='#hytime')enter();
    else window.addEventListener('hashchange',()=>requestAnimationFrame(enter),{once:true});
   });
   return;
  }
  if(link&&/検証ノート|(?:hyrox|ハイロックス).*(?:検証|次回の課題)/.test(goal)){
   link.textContent='HYROX 次回の検証ノート';
   link.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const visit=()=>{if(location.hash==='#hytime'&&!document.querySelector('dialog[open]'))window.hy43?.open()};
    if(location.hash==='#hytime')visit();
    else window.addEventListener('hashchange',()=>requestAnimationFrame(visit),{once:true});
   });
  }
  if(clip&&/練習まとめ|まとめ動画|記録の動画|練習カレンダー動画/.test(goal)){
   clip.textContent='練習まとめを作る';
   clip.dataset.digest43='1';
  }
 }
 const row=(id,move=false)=>{
  const {all,core}=registry(),item=all.get(id);if(!item)return '';
  const [,n,,cat]=item,pins=starIds(),idx=pins.indexOf(id),on=idx>=0;
  const icon=core.has(id)?`<button class="f39star" type="button" aria-label="${esc(n)}を${on?'固定から外す':'いつものに固定'}" aria-pressed="${on}" data-nav39="star" data-key="${esc(id)}">${on?'★':'☆'}</button>`:'';
  const shift=move?`<button type="button" data-nav39="up" data-key="${esc(id)}" aria-label="${esc(n)}を上に移動" ${idx<=0?'disabled':''}>↑</button>`:'';
  return `<div class="f39row">${element(id,'f39open','<b>'+esc(n)+'</b><small>'+(member(id)?'<em>会員</em>':'')+esc(hints[id]||cat||'道具')+'</small>')}${shift}${icon}</div>`;
 };
 const rows=xs=>xs.map(x=>row(x)).join('');
 function shortcut70(){
  const pins=starIds();
  if(!pins.length)return '';
  return '<div class="pins70" role="group" aria-label="固定した道具">'+pins.map(id=>{
   const name=registry().all.get(id)[1];
   return element(id,'fast70','<span aria-hidden="true">★</span>'+esc(name));
  }).join('')+'</div>';
 }
 function board(){
  if(goal<0)return shortcut70()+`<div class="f39grid">${goals.map(([n,h,i],j)=>`<button type="button" data-nav39="pick" data-key="${j}"><span>${desk29.ico(i)}<b>${n}</b></span><small>${h}</small></button>`).join('')}</div><button type="button" class="new64entry" data-tools="guide64">新機能ガイド<small>今回の変更と使い方　›</small></button>`;
  const [n,,,items]=goals[goal];
  const fast=goal===2&&sport!=='gym'?(sport==='swim'?
   '<a href="#swimtoday" class="sport70" data-jump60="pc70">出発秒の早見表<span>サークル・時差　›</span></a>':
   '<a href="#hytime" class="sport70" data-jump60="laps70">ランの周回ボード<span>残り周回・次の種目　›</span></a>'):'';
  return `<div class="f39bar">${btn('back','‹ 戻る')}<strong>${n}</strong></div>
   ${[0,1,2,3,6].includes(goal)?'<div class="f39sports" role="group" aria-label="優先する競技">'+sports.map(x=>btn('sport',desk29.titles[x],x,x===sport)).join('')+'</div>':''}
   ${fast}<div class="f39results">${rows(specific[goal]?.[sports.indexOf(sport)]||items)}</div>`;
 }
 function mine(){
  const pins=starIds(),hidden=load(privateKey,false);
  const seen=hidden?[]:[...new Set([...ids(recentKey),...rcGet().map(h=>'#'+h)])].filter(k=>registry().all.has(k)&&!pins.includes(k)).slice(0,5);
  const shown=pins.length?pins.map(k=>row(k,true)).join(''):'<p>よく使う道具の ☆ を押すと、ここに4つまで置けます。道具箱の固定と共通です。</p>'+btn('tab','目的で探す','tasks');
  return `<div class="f39bar"><strong>固定した道具　${pins.length} / 4</strong>${element('settings','f39link','ホームを編集')}</div>${shown}
    ${seen.length?'<h3>最近使った機能</h3>'+rows(seen):''}
    <small class="f39privacy">${hidden?'道具箱とこの欄の履歴は非表示です。':'このブラウザで使った道具と開いた画面を表示します。'}</small>
    <div class="f39bar">${btn('privacy',hidden?'履歴表示を再開':'履歴を非表示')+element('hub','f39link','道具箱の設定へ')}</div>`;
 }
 function results(q){
  if(edit56.test(q.replace(/\s+/g,'')))return editButton56+btn('clear','消す');
  if(typeof quick44!=='undefined'&&quick44.kind(q))return quick44.entry(q,'finderQ')+btn('clear','消す');
  const xs=find(q);
  const clear=btn('clear','消す');
  if(!xs.length)return `<div class="f39bar"><b>機能が見つかりません</b>${clear}</div><p>短い言葉に変えるか、目的から選べます。</p>
    <div class="f39picks">${['手書き','ジム','水泳','動画','食事','大会'].map(t=>btn('suggest',t,t)).join('')}</div><button type="button" class="btn" data-goq="${esc(q)}">論文の中から探す</button>`;
  return `<div class="f39bar"><b>機能　${xs.length}件</b>${clear}</div><div class="f39results">${rows(xs.slice(0,cap).map(x=>x[0]))}</div>${cap<xs.length?btn('next','ほかの機能を見る　残り'+(xs.length-cap)+'件'):''}`;
 }
 function menu(reset=true){
  const el=$('finderOut');if(!el)return;
  if(!selected)selected=Object.hasOwn(tabs,load('mp-menu39',''))?load('mp-menu39',''):'tasks';
  if(!sport)sport=preferred();
  if(reset){cap=6;status=''}
  const q=$('finderQ').value.trim();
  const areas=!q&&selected==='groups';
  $('tyFindBox').classList.toggle('focused48',!!q||goal>=0||areas);
  $('v-more').classList.toggle('searching48',!!q);
  $('tyCats').hidden=!areas||location.hash!=='#more';
  const nav=q?'':`<div class="f39tabs" role="group" aria-label="機能の探し方">${Object.entries(tabs).map(([id,n])=>btn('tab',n,id,id===selected&&!q)).join('')}${steps60.moreBtn}</div>`;
  $('tyFindBox').classList.toggle('mine70',!q&&selected==='mine');
  el.innerHTML=nav+'<div id="f39status" role="status">'+esc(status)+'</div>'+(q?results(q):areas?'':selected==='mine'?mine():board());
  if(q)deep56(el,q);
  else if(goal===6)el.querySelectorAll('.f39results [data-tools=records71]').forEach(b=>b.dataset.sport71=sport);
 }
 function arrive(){
  goal=-1;sport=preferred();$('finderQ').value=queued;queued='';menu();
 }
 function pin(k,swap){
  const a=starIds(),at=a.indexOf(k);if(!registry().core.has(k))return;
  const shown=Array.from($('finderOut').querySelectorAll('[data-nav39=star]')).find(e=>e.dataset.key===k);
  if(shown&&shown.getAttribute('aria-pressed')!==String(at!==-1)){status='別の画面で固定が変わりました。内容を更新しました。';return}
  const name=registry().all.get(k)[1];
  if(swap){if(at<1)return;[a[at],a[at-1]]=[a[at-1],a[at]];status=name+'を上に移動しました。'}
  else if(at>=0){a.splice(at,1);status=name+'を固定から外しました。'}
  else if(a.length===4){status='固定は4つまでです。「いつもの」で1つ外してください。';return}
  else{a.push(k);status='「いつもの」に'+name+'を固定しました。目的別の先頭から開けます。'}
  if(!keep(starKey,a))status='保存できません。空き容量を確認してください。';
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-nav39]');if(!b)return;
  const {nav39:k,key:v}=b.dataset;
  const a=$('finderQ');status='';
  if(k==='all'){queued=$('q').value.trim().slice(0,80);location.hash='more';return}
  if(k==='star'||k==='up')pin(v,k==='up');
  else if(k==='pick'){goal=+v;sport=preferred()}
  else if(k==='sport')sport=v;
  else if(k==='back')goal=-1;
  else if(k==='privacy'){if(!keep(privateKey,!load(privateKey,false)))status='表示を変更できませんでした。'}
  else if(k==='next')cap+=8;
  else if(k==='tab'){a.value='';goal=-1;selected=v;if(!keep('mp-menu39',v))status='今回だけ切り替えました。'}
  else if(k==='clear'||k==='suggest'){a.value=v;cap=6}
  else return;
  menu(false);
  const el=$('finderOut');
  const same=Array.from(el.querySelectorAll('[data-nav39]')).find(x=>x.dataset.nav39===k&&x.dataset.key===v);
  if(k==='back'||k==='pick'||k==='tab'){if($('tyFindBox').getBoundingClientRect().top<0)$('tyFindBox').scrollIntoView({block:'start'});(el.querySelector('[data-nav39=back]')||same||el.querySelector('[data-nav39=pick]'))?.focus({preventScroll:true})}
  else if(k==='clear')a.focus();
  else if(k==='up'||k==='star'||k==='privacy'){
   same?.focus({preventScroll:true});
   if($('f39status').getBoundingClientRect().bottom<0)$('f39status').scrollIntoView({block:'center'});
  }else same?.focus({preventScroll:true});
 });
 document.addEventListener('DOMContentLoaded',()=>{
  if(location.hash==='#more')arrive();
  if($('q')?.value)home();
  $('finderQ').addEventListener('keydown',e=>{
   if(e.key!=='Enter'||e.isComposing||!e.target.value.trim())return;
   const xs=$('finderOut').querySelectorAll('.f39open');
   if(xs.length===1){e.preventDefault();xs[0].click()}
   else if(xs.length) e.target.blur();
  });
 });
 window.addEventListener('storage',e=>{
  if(location.hash==='#more'&&[starKey,recentKey,privateKey].includes(e.key))menu(false);
 });
 return {tools,menu,home,arrive,member,tags,intent};
})();
