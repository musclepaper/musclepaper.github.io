const independentPlaces=[
 {id:'otaruB1',n:'B-ONE GYM',a:'北海道小樽市住吉町13-1',k:'gym',x:141.009903,y:43.187618,w:'https://www.jbbf.jp/about-jbbf/federations/hokkaido/'},
 {id:'otaruTakku',n:"Takku’s Gym 小樽店",a:'北海道小樽市入船1-3-1',k:'gym',x:141.005173,y:43.189175,w:'https://www.personal-gym-takku.com/facility/takku-gym-visiter',fee:'ビジター案内あり・公式で予約条件を確認'}
];
const placeName=s=>s.normalize('NFKC').toLowerCase().replace(/[\s・'’ー−-]/g,'').replace(/ビワン|b1/g,'bone').replace(/ジム/g,'gym');
const placesExtra=at=>independentPlaces.map(p=>({...p,km:vsKm(at,p)})).filter(p=>p.km<=VS.r);
function placeMatch(q){
 const k=placeName(q);
 if(/^(?:北海道)?(?:小樽市?)?bone(?:gym)?(?:小樽市?)?$/.test(k))return independentPlaces[0];
 return [...independentPlaces,...vsAll()].find(p=>placeName(p.n)===k);
}
function parseNotebook(text,base){
 const lines=[],warn=msg=>{throw Error(msg)};
 let cur=base,lastWeight=null;
 for(let raw of text.normalize('NFKC').replace(/(\d)[ \t]*(?:キロ|kgs?)[ \t]*(?=\d+[ \t]*回)/gi,'$1×').replace(/(\d)[ \t]*(?:キロ|kgs?)[ \t]*/gi,'$1').replace(/かける|掛ける|[xX✕＊*✖]/g,'×').replace(/\s*×\s*/g,'×').replace(/(\d)\s*回/g,'$1').split(/[\n、,;／/]+/)){
  raw=raw.trim();if(!raw)continue;
  if(/^\d+$/.test(raw)&&lastWeight!=null)raw=lastWeight+'×'+raw;
  let m=raw.match(/^(.*?)(\d+(?:\.\d+)?×\d+(?:×\d+)?(?:\s+\d+(?:\.\d+)?×\d+(?:×\d+)?)*)$/);
  if(!m){if(/[\d×<>]/.test(raw)||raw.length>60)warn('読み取れない行：'+raw);cur=raw;lastWeight=null;continue}
  if(m[1].trim())cur=m[1].trim();
  if(!cur||cur.length>60||/[<>×]/.test(cur))warn('先に種目名を入れてください');
  const n=Object.hasOwn(NTSHORT,cur)?NTSHORT[cur]:cur;
  const sets=[];
  for(const token of m[2].split(/\s+/)){
    const [w,r,q=1]=token.split('×').map(Number);
    lastWeight=w;
    if(w>600||r<1||r>999||q<1||q>20||sets.length+q>20)warn('数字を確認してください。1行20セットまでです。');
    for(let i=0;i<q;i++)sets.push([w,r]);
  }
  const prev=lines.at(-1);
  if(prev&&prev.n===n&&prev.s.length+sets.length<=20)prev.s.push(...sets);
  else lines.push({n,s:sets,k:''});
 }
 if(!lines.length)warn('例　ベンチプレス100×3');
 return lines;
}
function studioRace(){
 const v=load('mp-st-meet',{})||{},days=Date.parse(v.date+'T00:00:00Z')/86400000-today();
 return days>=0?'<button class="chip" data-tools="meet">'+esc(String(v.n||'大会'))+'　'+(days?'あと'+days+'日':'本日')+'</button>':'';
}
function guideTopic(raw){
 const q=String(raw).normalize('NFKC').replace(/\s/g,'');
 if(/痛|しびれ|痺れ|けが|怪我|手術|めまい|病気|妊娠|水抜|脱水|治療/.test(q))return '';
 if(/ハイロックス|hyrox/i.test(q)&&/逆算|目標タイム|通過目標/.test(q))return 'target';
 if(/泳|クロール|平泳ぎ|バタフライ|プール/.test(q)&&/ラップ|スプリット|前半|後半|失速/.test(q))return 'splits';
 if(/睡眠|就寝|起床/.test(q)&&/記録|メモ|入力|つけたい/.test(q))return 'rest';
 if(/きつさ|RPE/i.test(q)&&/記録|負荷|入力|計算/.test(q))return 'effort';
 if(/選手|アスリート|プロ/.test(q)&&/練習例|メニュー|トレーニング例/.test(q))return 'athletes';
 if(/サプリ|回復|栄養/.test(q)&&/論文一覧|分野別|テーマ別/.test(q))return 'topics';
 if(/フォーム(を)?(分析|解析|確認|チェック)|動作解析|バーの軌道/.test(q))return 'motion';
 if(/泳|クロール|平泳ぎ|バタフライ|プール/.test(q)&&/ペース|出発|サークル|コース分け|CSS|タイムから/i.test(q))return 'pool';
 if(/ハイロックス|HYROX/i.test(q)&&/ラン|種目後|失速|ペース/.test(q))return 'race';
 if(/伸び悩|停滞|伸びない|伸びてない|同じ重量で比較/.test(q))return 'trial';
 if(/(尻|ケツ|けつ|おしり|ヒップ|臀).*(上が|あが|浮|うく|離れ|上る)/.test(q))return 'hip';
 if(/(胸|ベンチ|腕|肩).*(効か|きかな|入ら|効い|ばかり|ばっか|感じな)/.test(q))return 'chest';
 if(/増量|体重.*(増や|増え|上げ)|太ってから/.test(q)&&/筋トレ|筋肉|必要|先に|初心|なぜ|なんで|した方|すべき|から|どうして/.test(q))return 'bulk';
 if(!/泳|水泳|ハイロックス|食事|走|マラソン|HYROX/i.test(q)&&/メニュー.*(組|作|考|相談|決め|おねがい|お願い)|相談.*メニュー|(?:筋トレ|胸|脚|背中|肩|腕|体幹|上半身|下半身|ジム|ダンベル|自重).*メニュー/.test(q))return 'plan';
 return '';
}
function guideAnswer(k,q=''){
 const direct={
 target:['HYROXの目標ペース','目標の総時間と各種目の予定から、ランのペースを逆算できます。'],
 splits:['ラップを比べる','25m、50m、100m単位で、前半と後半や2本の差を見られます。'],
 rest:['睡眠と調子','就床と起床を入れ、今日の練習の希望を記録できます。'],
 effort:['練習のきつさ','練習時間と主観的なきつさを残し、自分の先週と比較できます。'],
 athletes:['選手の練習例','取材当時の事例と、一般的な種目の手順を分けて読めます。'],
 topics:['テーマ別に読む','アプリにある研究を分野とキーワードで絞り込めます。'],
 motion:['動画で1点を追跡','撮影位置と目印を確認し、軌道と動きにかかった時間を比較します。関節角度は手動で測れます。'],
 pool:['水泳のペース・一斉出発','自分のタイムから練習ペースを出したり、コーチ用の出発時計を使えます。'],
 race:['種目後のラン分析','区間記録で前半と後半を比較するか、同じ距離を種目の前後に走って測ります。'],
 trial:['同条件の記録を見てみよう','重量やプール長が変わると単純比較できません。同じ条件の履歴を見て、次に試すことを1つ選びましょう。']};
 if(Object.hasOwn(direct,k))return '<p>'+direct[k][1]+'</p><button class="btn main" data-tools="'+k+'">'+direct[k][0]+'</button>';
 const a={
 chest:['胸に効かないとき','胸の感覚だけでは効果を判断できません。まず軽い負荷で、肩が前に出ていないか、下ろしたときに前腕が正面からほぼ垂直かを確認。手幅を極端に広げず、次のセットでは一つだけ変えて比べましょう。','Df6IWuNBQVO'],
 hip:['ベンチでお尻が浮くとき','足の位置と負荷を別々に試しましょう。まず安全バーを調整し、軽い負荷で足裏を安定させ、お尻と背中上部を台につけます。押すときに腰が浮くならそこで終了。横から足と台が映るよう撮り、浮き始めを確認しましょう。',''],
 bulk:['先に増量する必要はある？','筋トレは体重を増やす前から始められます。増量は筋肉をつくるエネルギーを確保するための選択肢です。食事が足りているなら、まず今の食事と練習を記録し、数週間の体重と回数の変化を見ましょう。','DgwB-CgIVrh'],
 plan:['今日の筋トレを組もう','目的・使える道具・練習時間を選ぶと、種目とセット数を提案します。','']
 }[k];
 if(!a)return '';
 const p=PAPERS.find(x=>x.id===a[2]);
 const goal=/ベンチ|胸/.test(q)?1:/脚|足トレ|下半身/.test(q)?3:/背中|背筋/.test(q)?4:/肩/.test(q)?5:/腕/.test(q)?6:/尻|ヒップ/.test(q)?7:/体幹/.test(q)?8:/上半身/.test(q)?9:0;
 const gear=/器具なし|自重/.test(q)?0:/ダンベル/.test(q)?1:/マシン/.test(q)?3:/ジム|ベンチ/.test(q)?2:0;
 const minutes=/1時間半|1時間30分/.test(q)?90:Number(q.match(/(?:^|[^\d])(10|15|30|45|60|75|90)分/)?.[1])||(/1時間半|1時間30分/.test(q)?90:/1時間/.test(q)?60:15);
 const time=[15,30,45,60,75,90,10].indexOf(minutes);
 if(k==='plan')k='pref'+goal+gear+time;
 return '<h3>'+a[0]+'</h3><p>'+a[1]+'</p>'+(p?'<details><summary>研究を読む　'+esc(p.title)+'</summary><p>'+esc(p.sum)+'</p>'+esc(p.ref)+'</details>':'')+'<div class="btns"><button class="btn main" data-tools="guide" data-focus="'+k+'">相談してメニューを組む</button>'+(k==='hip'||k==='chest'?'<button class="btn" data-tools="motion">フォーム比較</button>':'')+'</div>';
}

const studio=(()=>{
 let storySport='',storyId='',storyDay,storyVideo=false,diaryDay;
 window.motionStory32=clip=>{if(clip?.file&&clip.points?.length)open('tracked',false,clip)};
 let liftName="",focusTopic="";
 function review(body){
  const hist=new Map();
  for(const l of logs().filter(l=>l.k==='g'&&l.d<=today()).sort((a,b)=>b.d-a.d)){
   for(const [n,s] of l.x){
    const rows=real(s).filter(x=>x[1]>0);if(!rows.length)continue;
    if(!hist.has(n))hist.set(n,new Map());
    const m=hist.get(n);m.set(l.d,[...(m.get(l.d)||[]),...rows]);
   }
  }
  if(!hist.size)return '<h2>種目ごとの比較</h2><p>筋トレを記録すると、前回や約4週間前の同じ種目と比べられます。</p>'+btn('guide','今日のメニューを組む');
  const names=[...hist.keys()];
  body.innerHTML='<h2>種目ごとの比較</h2><select aria-label="種目" id="gcMove">'+names.map(n=>'<option>'+esc(n)+'</option>').join('')+'</select><div id="gcCompare"></div>';
  function show(){
   const n=names[$('gcMove').selectedIndex],days=[...hist.get(n)],d=days[0][0];
   const [w,r]=days[0][1].slice().sort((a,b)=>b[0]-a[0]||b[1]-a[1])[0];
   function row(label,item){
    if(!item)return '<p>'+label+'　記録なし</p>';
    const [date,sets]=item,same=sets.filter(x=>x[0]===w),best=Math.max(...same.map(x=>x[1]));
    return '<p>'+label+' '+dstr(date)+'<br><b>'+(same.length?w+'kg × '+best+'回'+(date===d?'':'（今回との差 '+(r-best>0?'+':'')+(r-best)+'回）'):'同じ重量なし')+'</b> ／ 全'+sets.length+'セット</p>';
   }
   const old=days.filter(x=>d-x[0]>=21&&d-x[0]<=35).sort((a,b)=>Math.abs(d-a[0]-28)-Math.abs(d-b[0]-28))[0];
   const term=n.includes('ベンチ')?'ベンチプレス':n.includes('スクワット')?'スクワット':n;
   let ps=PAPERS.filter(x=>x.cat==='筋トレ'&&x.title.includes(term)).slice(0,2);
   const direct=ps.length;
   if(!direct)ps=PAPERS.filter(x=>x.cat==='筋トレ'&&/限界|セット数/.test(x.title)).slice(0,2);
   $('gcCompare').innerHTML='<div class="stCard">'+row('最新',days[0])+row('前回',days[1])+row('約4週前',old)+'</div><p>最新日の最高重量で各日の最多回数を比較。通常セットのみ。休憩やフォームが違えば単純比較はできません。</p>'+btn('lift','次回の重量・回数')+btn('motion','フォーム比較')+'<h3>'+(direct?'種目に関連する研究':'筋トレ全般の参考研究')+'</h3>'+ps.map(p=>'<details class="stCard"><summary>'+esc(p.title)+'</summary><p>'+esc(p.sum)+'</p>'+esc(p.ref)+(p.doi&&/^10\./.test(p.doi)?ext('https://doi.org/'+p.doi,'原著'):'')+'</details>').join('');
  }
  body.onchange=show;show();
 }

 const btn=(k,t,on=false)=>`<button type="button" class="btn${on?' main':''}" data-tools="${k}">${t}</button>`;
 const go=(h,t)=>`<a class="btn" href="#${h}">${t}</a>`;
 const ext=(u,t)=>`<a class="link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t} ↗</a>`;
 const fmt=x=>Math.round(x*10)/10;
 let book71={};
 let hubMemo=null,archiveState={},diaryState={},storyChoice='';
 const groups=[
 ['筋トレ',[['guide','相談してメニュー作成','筋トレ 初心者 目的 器具'],['#note','手書きノート','メモ 手書 数字'],['#log','トレ記録'],['#moves','種目ずかん','フォーム やり方'],['lift','次の重量・回数'],['load','部位別の負荷','筋肉 回復'],['review','種目ごとの比較'],['voice','音声ガイド','読み上げ コーチ カウント']]],
 ['水泳',[['#swimtime','タイム・自己ベスト','持ちタイム 水泳 水泳記録'],['#swimmake','自作メニュー','プール用チェック表 持ち越し 練習の続き 進捗 キック メイン プル コーチ 組む アップ 自分で作る'],['pool','練習ペース','泳ぐ人 持ちタイム CSS 120分'],['splits','ラップ比較','スプリット 前半 後半 失速 ペース 分析'],['waves','一斉出発時計','コーチ 何人 チーム'],['#swimlab','チーム計時','コーチ タイマー'],['#swimteam','名簿・出欠・一斉計時','コーチ 複数人 レーン コース別 ラップ 同時スタート 中間タイム 計測 水泳'],['rank','選手ランキング','コーチ 順位'],['#swimtoday','水泳の記録'],['start','水泳の陸トレ','飛び込み ジャンプ']]],
 ['HYROX　ハイロックス',[['first','初めてのHYROX','流れ 順番 初心者 とは'],['target','目標ペース逆算','通過 タイム 予測'],['race','種目後のラン','失速 分析'],['split','区間比較','弱点 分析'],['#hytime','HYROX計時','タイマー'],['#hyrox','HYROXの器具と部門','練習の道具 そり 代替種目'],['#hyst','8種目のやり方']]],
 ['記録・分析・研究',[['sequence72','履歴から組む','筋トレ いつもの順 よく行う順 組み合わせ 前にやった種目 間が空いた順'],['week72','7日間の一覧','日別 食事 水分 練習 週ごと 週一覧 7日一覧'],['records71','マイ記録表','筋トレ 重量別 回数別 水泳 プール長別 HYROX 区間最速 実測ベスト'],['split65','どこで差がついた？','セットを比べる 区間を比べる 後半の伸び 比較カード 前回と今回 セット比較 区間比較 過去の記録がない'],['guide64','新機能ガイド','最近の更新 新しくできること 更新履歴 追加機能 新しい機能 前回の更新 何が変わった あとで試す'],['cross63','研究の交差検索','論文の交差検索 掛け合わせ 2つのテーマ テーマの重なり 公開要約 キーワードの組み合わせ 共通の研究 研究を横断'],['steps60','今日の手順','今日の手順 練習の流れ 順に開く 何から始める ルーティン ホームをシンプルに'],['listen58','研究を聴く','公開要約 音声 研究を聞く 要約を聴く 耳で読む 連続再生 聞き流し 読み上げ 研究ラジオ 読み上げ速度'],['best57','自己ベスト手帳','自己ベスト手帳 ベスト更新 何日ぶり 記録証 更新動画 ベスト動画 自己ベスト履歴 PB 動画'],['home47','マイホーム','配置 編集 大きなボタン よく使う ホームを整理 競技ごと 画面をすっきり ホームを自分用'],['next34','もちマッチョと次の一言','振り返り 課題'],['bench46','自分の記録で比較','自分の記録 前後比較 同じ重さ 条件 変えた日 試した日 研究を試す 自分で比較 中央値 AとB'],['agenda45','練習の予定と実績','練習予定 予定表 練習カレンダー 日程 週ごとに写す 予定を入れる 時間割 来週 先週'],['quick44','一行で下書き','まとめ入力 一行入力 セット入力 一括 食品 日付で開く 一行で記録 質問前'],['archive37','練習履歴を探す・2日比較','練習日 過去 記録 日付 種目検索 条件 成長 ビフォーアフター 2日間 比較画像 グラフ ストーリー'],['day32','今日の記録・履歴','今日のメニュー 保存 カレンダー 実績 記録を見る'],['composition','体組成・InBody','インボディ インボディー 体脂肪率 骨格筋量 体組成計 写真 測定 OCR 自動読取 会員'],['story','ストーリー画像・動画','切り取り 写り込み マスク トリミング 動画 大会 カウントダウン MP4 Instagram 画像 投稿 インスタ 写真 共有 自己ベスト PR PB'],['trial','前回と比べる','記録と研究 比較 停滞 4週間 論文 目標'],['motion','フォーム動画','動作解析 動画 写真 角度 動画比較 同期再生 重ね表示 撮影 ベンチ 追跡 バー スクワット 撮影 サイドレイズ'],['manual','角度を比較','フォーム 写真 関節'],['week','週まとめ','振り返り レポート'],['effort','練習のきつさ','RPE 体調 負荷'],['#past','過去の記録'],['athletes','選手の練習例','プロ アスリート 実例 種目'],['shelf42','あとで読む','論文の本棚 読書リスト 読みかけ 復習カード 後で読む'],['learn38','研究を見比べる','論文比較 研究比較 研究を比較 論文を比較 論文を見比べる 読み比べる 要約 実践メモ 研究メモ 研究ノート 気づき メモ 次の練習 復習 参考文献 保存した研究'],['topics','テーマ別に読む','論文 回復 睡眠 健康 栄養 サプリ カフェイン']]],
 ['食事・体・睡眠',[['#body','体の記録','体重 血圧 体脂肪 週ごと 週比較 採寸'],['stage','ボディメイク大会','マッスルゲート ゼニックス ZeniX IFBB APF JBBF フィジーク ボディビル ベストボディ 大会 日程 準備 当日 段取り 締切'],['#prep','体づくり計画','大会 減量'],['#label','食べた分を分けて記録','栄養表示から分ける 個包装 容器込み 食べ残し 食べた分 会員'],['#food','食事の記録','カロリー 前の食事 過去の食事 再利用 ラベル 栄養表示 商品 量 換算 ヨーグルト'],['rest','睡眠と調子','休養 眠り 休息 回復'],['rhythm43','生活の週間表','食事と睡眠 生活表 週間表 先週との比較 記録漏れ 栄養と睡眠 曜日別 練習と食事'],['nutrition','食事と練習の14日間'],['fuel','食事・体重・練習'],['water','水分ノート'],['meet','任意の予定までの日数']]],
 ['探す・相談・設定',[['#app','更新とオフライン','圏外'],['#visit','ジム・プール検索','事務 地図 店舗 場所'],['settings','自分用に設定','ホーム 個人化 おすすめ'],['#ask','アプリ内相談','質問'],['line','LINEの下書き','公式LINE ライン 相談'],['#talkroom','会員トーク','チャット 簡易'],['member','会員の特典','課金 サブスク インスタ'],['#look','配色・ホーム編集','色'],['level','もちマッチョ育成','ミッション もちまっちゃ'],['#badge','実績バッジ']]],
 ['計算ツール',CALCS.map(c=>['#calc-'+c.key,c.key==='rm'?'1RMを計算':c.name,c.name+' '+c.desc+' '+c.g+' 会員'])]
 ];
 [5,3,3,0,1,2,3,4,4,4,1,1,4,3].forEach((g,i)=>groups[g][1].push(club35.extra[i]));
 function hub(body){fresh34.hub(body,groups,hubMemo,desk29.current())}
 let cleanup=()=>{},stack=[],trySport='',restDate43;
 function open(k,back=false,clip=null){
  if(k==='tracked'&&!clip)k='motion';
  if(!back&&stack.at(-1)==='tracked')stack.pop();
  const dispose=fn=>{cleanup=fn};
  const pages={week72:b=>day32.open(b,diaryDay,diaryState),sequence72:sequence72.open,records71:b=>records71.open(b,dispose,book71),split65:b=>split65.open(b,dispose),guide64:b=>guide64.open(b,dispose),cross63:cross63.open,steps60:b=>steps60.open(b,dispose,guide64.take()),listen58:b=>listen58.open(b,dispose),best57:b=>best57.open(b,dispose),home47:home47.open,bench46:b=>bench46.open(b),agenda45:b=>agenda45.open(b,dispose),quick44:b=>quick44.open(b),rhythm43:b=>rhythm43.open(b),shelf42:shelf42.open,learn38:learn38.open,next34:b=>fresh34.open(b,trySport),day32:b=>day32.open(b,diaryDay,diaryState),archive37:b=>replay37.open(b,archiveState),composition:b=>composition32.open(b,dispose),tracked:b=>story31.open(b,dispose,'motion','',undefined,true,clip),story:b=>story31.open(b,dispose,storySport,storyId,storyDay,storyVideo,null,storyChoice),first:coach31.first,stage:stage31.open,target:target30,settings:personal30.settings,rest:b=>personal30.rest(b,restDate43),effort:personal30.effort,topics:personal30.topics,athletes:personal30.athletes,splits:pace30,waves:b=>{swim29(b,dispose);b.querySelector('#s29team')?.click()},guide:b=>gym29(b,focusTopic,dispose),review,hub,sets,my,catalog,member,line,rank,split,lift,voice,load:loadView,start,level,meet,fuel,water,manual:motion,motion:b=>form29(b,dispose),pool:b=>swim29(b,dispose),race:b=>race29(b,dispose),nutrition:match29.nutrition,trial:track29.trial,week:track29.week};
  if(!Object.hasOwn(pages,k))return;
  const previous=$('stDialog');
  if(!previous?.open||k==='hub'&&!back)hubMemo=null;
  else if($('stSearch'))hubMemo={cat:$('stBody').dataset.category,q:$('stSearch').value,on:[...previous.querySelectorAll('.pSection')].map((e,i)=>e.open?i:-1).filter(i=>i>=0),scroll:previous.scrollTop};
  if($('next34')&&$('stBody').dataset.trySport)trySport=$('stBody').dataset.trySport;
  cleanup();cleanup=()=>{};
  let box=$('stDialog');
  if(box&&!box.open){box.onclose=null;box.remove();box=null}
  if(!box){
   stack=[];box=document.createElement('dialog');box.id='stDialog';box.setAttribute('aria-label','道具を探す');
   box.innerHTML='<header></header><div id="stBody"></div>';
   document.body.append(box);box.onclose=()=>{cleanup();cleanup=()=>{};box.remove()};box.showModal();
  }
  if(!back&&stack.at(-1)!==k)stack.push(k);
  if(stack.length>20)stack.shift();
  box.querySelector('header').innerHTML=(stack.length>1?btn('back','‹ 戻る'):'')+(k!=='hub'?btn('hub','道具を探す'):'<b>道具を探す</b>')+btn('close','閉じる');
  const body=document.createElement('div');body.id='stBody';$('stBody').replaceWith(body);
  box.scrollTop=0;
  const content=pages[k](body);if(typeof content==='string')body.innerHTML=content;
  box.querySelector('header button')?.focus({preventScroll:true});
 }
 function close(){ $('stDialog')?.close() }
 window.addEventListener('hashchange',close);
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-tools]');
  if(!b){if(e.target.closest('#stDialog a[href^="#"]'))close();return}
  const k=b.dataset.tools;liftName=k==='lift'?$('gcMove')?.value:'';
  focusTopic=b.dataset.focus||'';
  if(k==='story'){
   storyChoice=b.closest('[data-share37]')?.querySelector('select')?.selectedOptions[0]?.dataset.signature||'';
   storySport=b.dataset.s31||'';storyId=b.dataset.s31id||'';storyDay=b.hasAttribute('data-d32')?Number(b.dataset.d32):undefined;storyVideo=b.dataset.m32==='1';if(b.closest('#day32'))diaryDay=storyDay}
  if(k==='next34')trySport=b.dataset.trySport||'';
  if(k==='bench46')bench46.start(b.dataset.paper46||'');
  if(k==='agenda45'){
   agenda45.start(Number(b.dataset.d32));
   if(b.closest('#day32'))diaryDay=Number(b.dataset.d32);
  }
  if(k==='split65')split65.seed(b);
  if(k==='quick44')quick44.start(b);
  if(k==='rhythm43')rhythm43.start(Number(b.dataset.end43));
  if(k==='rest')restDate43=Number(b.dataset.day43);
  if(k==='listen58'){listen58.start(b);if(sheet.open)closeSheet()}
  if(k==='shelf42'){
   if(sheet.open)closeSheet();
   if(!b.closest('#stDialog'))shelf42.start(b.dataset.book42);
  }
  if(k==='learn38'){
   if(sheet.open)closeSheet();
   if(b.closest('#day32'))diaryDay=Number(b.dataset.d32);
   learn38.start(b.dataset.seed38||'');
  }
  if(k==='records71'){
   const t=b.dataset.sport71;
   book71={sport:t||desk29.current(),mode:b.dataset.reps71?1:0,id:b.dataset.ex71,row:b.dataset.kg71?Number(b.dataset.kg71):undefined,expand:b.dataset.kg71?Number(b.dataset.kg71):null};
  }
  if(k==='day32'||k==='week72'){
   diaryDay=b.hasAttribute('data-d32')?Number(b.dataset.d32):today();
   diaryState={sport:b.dataset.prefer37||'',week72:k==='week72',lines:{}};
  }
  if(k==='archive37'){
   const initial=Number(b.dataset.d32);
   archiveState={initial};
   if(b.closest('#day32')&&Number.isInteger(initial))diaryDay=initial;
  }
  if(k==='close')return close();if(k==='back'){stack.pop();return open(stack.at(-1)||'hub',true)}
  if(k==='maps'){
    const q=$('vsQ')?.value.trim()||'';
    window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q+' ジム フィットネス'),'_blank','noopener,noreferrer');return;
  }
  open(k);
  if(k==='story'&&b.dataset.card50==='1')$('ssOne50')?.click();
  if(k==='story'&&b.dataset.reel46==='1')$('ssReel46')?.click();
  if(k==='story'&&b.dataset.digest43==='1')$('ssDigest43')?.click();
 });
 function catalog(body){
  const all=[...independentPlaces,...vsAll()];
  body.innerHTML='<h2>全国の収録店</h2><p>'+all.length+'件を端末内で検索。全店舗の一覧ではありません。地名検索では周辺の地図情報も追加します。</p><input id="stQ" aria-label="店舗名" placeholder="市区町村・店名で検索"><div id="stResults"></div>';
  const input=$('stQ'); input.value=$('vsQ')?.value||'';
  const render=()=>{
   const parts=input.value.trim().split(/\s+/).map(placeName).filter(Boolean);
   if(!parts.length){$('stResults').innerHTML='<p>地名と施設名をスペースで区切ると、両方に合う施設を探せます。</p>';return}
   const hits=all.filter(p=>parts.every(q=>placeName(p.n+' '+p.a).includes(q)));
   $('stResults').innerHTML='<p>'+hits.length+'件（先頭50件）</p>'+hits.slice(0,50).map(p=>`<button class="stRow" data-place="${esc(p.id)}">${esc(p.n)}<small>${esc(p.a||'周辺を地図で表示')}</small></button>`).join('')+ext('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(input.value+' ジム'),'Googleマップでも検索');
  };
  input.oninput=render;render();
  body.onclick=e=>{const id=e.target.closest('[data-place]')?.dataset.place;if(!id||VS.busy)return;const p=all.find(p=>p.id===id);if(!p)return;close();VS.q=p.n;vsFind({...p,n:p.n+' 付近'})};
 }
 function sets(body){
  if(!ntP||location.hash!=='#note')return go('note','ノートへ');
  const date=ntD;
  body.innerHTML=`<h2>${dstr(date)}のセット入力</h2><p>音声入力やキーボードにも対応。同じ重さは回数だけを / でつなげます。</p><div class="btns">${nt31Names().slice(0,6).map(n=>'<button class="chip" data-addname="'+esc(n)+'">'+esc(n)+'</button>').join('')}</div><textarea id="stText" rows="5" placeholder="ベンチプレス100×3/2/1、90×3/1&#10;ダンベルプレス50×1/3/4"></textarea><div class="btns"><button class="chip" id="stX">×</button><button class="chip" id="stNew">改行</button></div><div id="stCheck" role="status"></div><button class="btn main" id="stAdd" disabled>この日のノートに追加</button><p>確認後に「記録に入れる」を押すとトレ履歴にも反映されます。</p>`;
  const input=$('stText'),save=$('stAdd');let a=[];
  input.maxLength=1800;
  function preview(){
    try{a=parseNotebook(input.value,ntCur());save.disabled=false;$('stCheck').textContent=a.map(x=>x.n+'　'+ntSets(x,x.n)).join('\n')}
    catch(e){save.disabled=true;$('stCheck').textContent=e.message}
  }
  function insert(s){input.setRangeText(s,input.selectionStart,input.selectionEnd,'end');input.focus();preview()}
  input.oninput=preview;body.querySelectorAll('[data-addname]').forEach(b=>b.onclick=()=>insert((input.value?'\n':'')+b.dataset.addname));
  $('stX').onclick=()=>insert('×');$('stNew').onclick=()=>insert('\n');
  save.onclick=()=>{preview();if(save.disabled||date!==ntD)return;if(ntPad.length){$('stCheck').textContent='先に手書きの候補を確定してください。入力はコピーしてから閉じてください。';return}
    if(ntMany()+a.length>NTMAX){$('stCheck').textContent='ページがいっぱいです';return}
    for(const r of a){const i=ntMany();ntP.fix[i]={...r,c:0};ntRead(i)}
    ntDone();close();ntSay('追加しました。内容を確認し、記録に入れてください。');
  };
 }
 function my(body){
  if(!mpUnlocked())return mpOffer('myset');
  if(!ntP||location.hash!=='#note')return go('myset','マイセットを開く');
  if(ntPad.length||ntRow.some(r=>r&&!r.skip&&(r.bad||r.soft&&!r.ok)))return '<p>先に手書きの候補を確認してください。</p>';
  const {xs,lost}=ntItems(),a=mySets();
  if(lost)return '<p>種目のない数字があります。先に修正してください。</p>';
  body.innerHTML='<h2>ノートからマイセットへ</h2><p>種目、セット数、先頭セットの回数を登録します。実績の重量とドロップ設定は含めません。</p>'+xs.map(([n,s])=>'<p>'+esc(n)+'　'+s.length+'セット</p>').join('')+'<input id="stName" maxlength="30" placeholder="マイセット名"><button id="stSave" class="btn main">新規セットとして保存</button><p id="stMsg"></p>'+go('myset','マイセットへ');
  $('stSave').onclick=()=>{
    const n=$('stName').value.trim(),current=mySets();
    if(!mpUnlocked()||!n||current.s.some(x=>x.n===n)||!xs.length||xs.length>20||xs.some(x=>x[1].length>10||x[1][0][1]>100)||current.s.length>=30){$('stMsg').textContent='重複しない名前と1〜20種目、各10セット以内・100回以内を確認してください。保存上限は30件です。';return}
    current.s.push({id:newId(),n,x:xs.map(([name,s])=>[name,s.length,s[0][1],restOf(name),''])});
    if(putSets(current)){$('stSave').disabled=true;$('stMsg').textContent='保存しました'}else $('stMsg').textContent=NOSAVE;
  };
 }
 function member(){
  return '<h2>月額330円でできること</h2><p>Instagramのサブスク限定投稿・質問募集・交流に加え、今月の合言葉でアプリの会員ツールを利用できます。</p><div class="stCard">筋トレ・水泳・HYROXの各50案、食事目標、計算ツール、会員トーク。栄養表示からの量の換算や、大会に向けた体の週比較も使えます。通常のトレ記録・ジム検索・手書きノート・研究の読み比べは無料です。</div>'+trialNote()+'<div class="btns">'+go('talkroom','会員トーク')+go('more','合言葉の入力へ')+'</div>'+ext('https://www.instagram.com/muscle.paper/','Instagramで加入条件を見る')+'<p>「マッスル研究室」とアプリのトークは別です。加入だけで自動ログインはしません。支払い前にInstagramの表示金額をご確認ください。</p>';
 }
 function line(body){
  const drafts=[['新着','新着'],['筋トレ','ベンチプレスで胸に効かせるために、どこを見直せばいいですか？'],['水泳','クロールで後半に失速します。練習の考え方を知りたいです。'],['HYROX','種目後にランのペースが落ちます。練習のポイントを教えてください。'],['栄養','普段の食事でたんぱく質をとる方法を知りたいです。'],['大会','大会前に水分を極端に減らすリスクと、安全に相談できる窓口を知りたいです。']];
  body.innerHTML='<h2>公式LINE用の下書き</h2><p>マッスル論文チャンネルの公式LINEに送る文章を準備できます。名前や記録は自動で追加しません。</p><div class="stGrid">'+drafts.map(([n],i)=>'<button class="btn" data-lineq="'+i+'">'+n+'</button>').join('')+'</div><label>① 内容を確認・編集<textarea id="stLine" rows="4" placeholder="上の質問例を選ぶか、ここに入力"></textarea></label><button class="btn main" id="stCopy" disabled>② 下書きをコピー</button><p>③ '+ext(MP_LINE_URL,'公式LINEを開く')+' → 貼り付けて自分で送信</p><p>コピーだけでは送信されません。閉じると下書きは消えます。返信内容や個別の対応は保証できません。</p><div class="stGrid">'+go('ask','アプリ内で相談')+go('talkroom','会員トーク')+'</div>';
  const field=$('stLine');let last='';
  field.oninput=()=>{$('stCopy').disabled=!field.value.trim()};
  body.querySelectorAll('[data-lineq]').forEach(b=>b.onclick=()=>{
   if(field.value.trim()&&field.value!==last&&!confirm('書きかけの文章を質問例に変更しますか？'))return;
   last=field.value=drafts[+b.dataset.lineq][1];field.oninput();
  });
  $('stCopy').onclick=()=>copyText(field.value,$('stCopy'));
 }
 function rank(body){
  const T=teamGet(),groups=new Map();
  for(const x of T.m)for(const [k,e] of tmBest(x)) {
   if(!groups.has(k))groups.set(k,[]);
   groups.get(k).push([x.n,e[4],e[0],x.gr]);
  }
  const keys=[...groups.keys()];
  body.innerHTML='<h2>水泳・チーム順位</h2><p>名簿の自己ベストを泳法・距離・プール長別に比較。この画面から外部へ送信しません。</p>'+go('swimteam','名簿・計時へ');
  if(!keys.length){body.insertAdjacentHTML('beforeend','<p>計時を保存すると表示されます。</p>');return}
  const teams=['',...new Set(T.m.map(x=>x.gr).filter(Boolean))];
  body.insertAdjacentHTML('beforeend','<select id="stEvent" aria-label="種目">'+keys.map((k,i)=>{const [s,d,c]=k.split('-');return '<option value="'+i+'">'+swName([s,+d,+c])+'</option>'}).join('')+'</select><select id="stTeam" aria-label="班">'+teams.map((x,i)=>'<option value="'+i+'">'+esc(x||'全員')+'</option>').join('')+'</select><div id="stRank"></div>');
  function paint(){
   const g=teams[+$('stTeam').value],list=groups.get(keys[+$('stEvent').value]).filter(x=>!g||g===x[3]).sort((a,b)=>a[1]-b[1]);
   $('stRank').innerHTML=list.map(([n,t,d],i)=>'<div class="stCard">'+(1+list.findIndex(x=>x[1]===t))+'位　'+esc(n)+'　<b>'+swT(t)+'</b><br>'+dstr(d)+' ／ 首位との差 '+(t-list[0][1]).toFixed(2)+'秒</div>').join('')||'該当記録なし';
  }
  $('stEvent').onchange=$('stTeam').onchange=paint;paint();
 }
 function split(){
  const a=hyLogs().filter(hyFull).sort((a,b)=>a.d-b.d),l=a.at(-1);
  let head='<h2>HYROX・改善の余地</h2>'+btn('target','目標ペースを逆算')+go('hytime','計時と記録')+go('hyst','種目を確認');
  if(!l)return head+'<p>フルの計時記録を保存してください。同じ部門の過去ベストとの区間差を表示します。</p>';
  const prev=a.slice(0,-1).filter(x=>x.dv===l.dv&&x.k===l.k);
  const rows=l.s.filter(x=>x[0]==='s').map(([,k,t])=>{
   const old=prev.flatMap(x=>x.s.filter(v=>v[0]==='s'&&v[1]===k).map(v=>v[2]));
   return [HYS[k].n,t,old.length?t-Math.min(...old):null];
  }).sort((a,b)=>prev.length?(b[2]||0)-(a[2]||0):b[1]-a[1]);
  return head+'<p>'+dstr(l.d)+'・'+hyDvName(l.dv)+'。'+(prev.length?'過去の同部門・同区分ベストから遅れた順です。プラスが遅れ。':'初回は所要時間順です。種目の長さが違うため、苦手とは限りません。')+'</p>'+rows.map(([n,t,d])=>'<div class="stCard">'+n+'　'+hyC(t)+(d===null?'':' ／ '+(d>0?'+':'')+d.toFixed(1)+'秒')+'</div>').join('');
 }
 function lift(body){
  const last=new Map();
  for(const l of logs().filter(l=>l.k==='g'&&l.d<=today()))for(const [n,s] of l.x){
   const xs=real(s).filter(([w,r])=>w>0&&r>0&&r<=30);
   if(xs.length)last.set(n,{xs,d:l.d});
  }
  const rows=[...last.entries()].sort((a,b)=>b[1].d-a[1].d);
  if(!rows.length)return '<h2>次回の重量と回数</h2><p>重さと回数のある通常セットを保存すると候補が出ます。</p>'+go('log','記録する');
  body.innerHTML='<h2>次回の重量と回数</h2><select id="stLift" aria-label="種目">'+rows.map(([n],i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('')+'</select><label>最後の余力<select id="stEff"><option>不明・余裕なし</option><option>フォームを維持してあと2回以上</option><option>痛み・違和感あり</option></select></label><label>器具の最小刻み（kg）<select id="stStep"><option>2.5</option><option>1</option><option>0.5</option><option>5</option></select></label><div id="stNext"></div>'+go('log','筋トレ記録へ');
  const paint=()=>{
   const {xs,d}=rows[+$('stLift').value][1],w=Math.max(...xs.map(x=>x[0])),reps=xs.filter(x=>x[0]===w).map(x=>x[1]),r=Math.min(...reps),e=$('stEff').selectedIndex,step=+$('stStep').value;
   const next=e===2?'中止して、症状が続く場合は専門家に相談してください。':e===0?'増量は保留。次回も無理なく扱える範囲で。':r>=10&&step<=w*.05?fmt(w+step)+'kg × '+Math.max(1,r-2)+'回を候補に。':r<15?w+'kg × '+(r+1)+'回を候補に。':'重量は据え置き、動作の安定を確認。';
   $('stNext').innerHTML='<div class="stCard">'+dstr(d)+'の最高重量 '+w+'kg ／ '+reps.join('・')+'回</div><b>'+next+'</b><p>最高重量の最少回数と余力による簡易案。10回以上で刻みが5%以内のときだけ増量候補を出します。限界まで追い込む必要はありません。</p>';
  };
  if(liftName&&$('stLift'))$('stLift').selectedIndex=Math.max(0,rows.findIndex(x=>x[0]===liftName));body.onchange=paint;paint();
 }
 function voice(body){
  body.innerHTML='<h2>音声トレーニング</h2><p>端末の日本語音声で回数と休憩を読み上げます。マイク不要。画面は開いたままにしてください。</p>'+[['回数',10,30],['1回の秒数',4,20],['セット',3,10],['休憩秒',60,600]].map(([l,n,max],i)=>'<label>'+l+'<input type="number" min="1" max="'+max+'" value="'+n+'" id="vox'+i+'"></label>').join('')+'<h3 id="stCue">待機中</h3><div class="btns"><button class="btn main" id="stPlay">開始</button><button class="btn" id="stOff">停止</button></div>';
  let id=0,live=false;
  const synth=window.speechSynthesis;
  function say(text){
    $('stCue').textContent=text;
    const v=synth?.getVoices().find(v=>v.localService&&v.lang.startsWith('ja'));
    if(!v)return;
    const a=new SpeechSynthesisUtterance(text);a.voice=v;a.lang='ja-JP';synth.cancel();synth.speak(a);live=true;
  }
  function stop(){clearTimeout(id);if(live)synth?.cancel();live=false}
  cleanup=stop;
  synth?.getVoices();
  $('stPlay').onclick=()=>{
    const fields=[0,1,2,3].map(i=>$('vox'+i));
    if(fields.some(x=>!x.value||!x.reportValidity()))return;
    stop();const [n,sec,sets,rest]=fields.map(x=>+x.value);
    let j=1,r=0;
    const tick=()=>{
      if(document.hidden){stop();$('stCue').textContent='画面が閉じたため停止';return}
      if(r===n){if(j===sets){say('終了');return}j++;r=0;say('休憩 '+rest+'秒');id=setTimeout(tick,rest*1000);return}
      r++;say(r===1?j+'セット目、1':String(r));id=setTimeout(tick,sec*1000);
    };
    if(!synth?.getVoices().some(x=>x.localService&&x.lang.startsWith('ja')))body.querySelector('p').textContent='端末内の日本語音声がないため、表示のみです。';
    say('準備');id=setTimeout(tick,3000);
  };
  $('stOff').onclick=()=>{stop();$('stCue').textContent='停止中'};
 }
 function loadView(){
  const m=new Map(),d=today();
  for(const l of logs())if(l.k==='g'&&l.d>d-7&&l.d<=d)for(const [n,s] of l.x){
   const k=partOf(n),a=m.get(k)||{n:0,d:0};a.n+=real(s).length;a.d=Math.max(a.d,l.d);m.set(k,a);
  }
  const rows=[...m].sort((a,b)=>b[1].n-a[1].n),max=Math.max(1,...rows.map(x=>x[1].n));
  return '<h2>直近7日の部位別負荷</h2><p>主な部位に通常セットを集計。最後に鍛えた日を表示します。筋肉の回復度を測定するものではありません。</p>'+rows.map(([k,a])=>'<div class="stCard"><b>'+esc(PARTS[k]?.n||'その他')+'</b>　'+a.n+'セット ・ '+(d-a.d)+'日前<progress max="'+max+'" value="'+a.n+'"></progress></div>').join('')+go('past','記録へ');
 }
 function level(){
  const d=today(),days=new Set([...logs().filter(isWork),...hyLogs()].map(x=>x.d).filter(v=>v<=d)),n=days.size,month=isoOf(d).slice(0,7),m=[...days].filter(x=>isoOf(x).startsWith(month)).length;
  return `<h2>もちマッチョ育成</h2>${btn('next34','次の練習で試すこと')}<div class="stCard" style="text-align:center"><img src="mochi.png" style="border-radius:50%;width:${Math.min(135,70+Math.floor(n/5)*5)}px" alt="もちマッチョ"><h3>Lv.${1+Math.floor(n/5)}　${n<5?'見習い':n<25?'相棒':n<75?'コーチ':'研究所長'}</h3>次のレベルまであと${5-n%5}日<progress value="${n%5}" max="5"></progress></div><p>練習日5日ごとにレベルアップ。過去の記録も反映し、休んでも減りません。</p>${coach31.growth()}<h3>今月のミッション</h3>${[1,4,8,12].map(v=>'<p>'+(m>=v?'🏅 達成':'○')+'　'+v+'日練習　'+m+' / '+v+'</p>').join('')}${go('badge','実績を見る')}`;
 }
 function meet(body){
  const saved=load('mp-st-meet',{})||{},d=today();
  body.innerHTML='<h2>予定のカウントダウン</h2>'+btn('stage','ボディメイク大会の日程を探す')+'<label>大会名<input id="stRace" maxlength="60"></label><label>日付<input type="date" id="stDate"></label><button class="btn" id="stUpdate">この端末に保存</button><div id="stMeet"></div>'+go('swimmeet','水泳の当日予定')+go('hyplan','HYROXの目標');
  $('stRace').value=saved.n||'';$('stDate').value=saved.date||'';
  const update=()=>{const diff=Date.parse($('stDate').value+'T00:00:00Z')/86400000-d;$('stMeet').textContent=Number.isFinite(diff)?(diff>0?'あと '+diff+'日':diff===0?'大会当日！':'大会から'+(-diff)+'日'):'日付を選んでください'};
  $('stDate').onchange=update;update();
  $('stUpdate').onclick=()=>{if(keep('mp-st-meet',{n:$('stRace').value,date:$('stDate').value})){$('stUpdate').textContent='保存しました';drawToday()}};
 }
 function fuel(){
  const d=today(),f=foods(),b=bodies(),xs=logs(),h=hyLogs(),rows=[];
  for(let i=0;i<7;i++){
   const day=d-i,items=f.filter(x=>x[1]===day),s=sumOf(items),kg=b.find(x=>x[0]===day)?.[1],a=dayCoach.summary(xs,h,day,day);
   rows.push('<div class="stCard"><b>'+dstr(day)+'</b>　'+(kg?kg+'kg':'体重未記録')+'<br>'+(items?items.length?Math.round(s[0])+' kcal ／ P '+fmt(s[1])+'g':'食事未記録':'')+'<br>'+[a.sets+'セット',a.dist+'m',a.minutes+'分 HYROX'].join('・')+'</div>');
  }
  return '<h2>食事・体重・練習</h2><p>直近7日間の記録です。食事は記録した分のみ。変化の原因を断定するものではありません。</p>'+go('food','食事へ')+go('label','栄養表示を撮る')+rows.join('');
 }
 function water(){
  const d=today(),w=gxWater();
  return '<h2>水分ノート</h2><p>飲んだ量を食事画面で記録できます。未記録とゼロは区別しています。</p>'+go('food','飲水を記録')+Array.from({length:7},(_,i)=>{const v=w.find(a=>a[0]===d-i);return '<p>'+dstr(d-i)+'　'+(v?v[1]+' ml':'未記録')+'</p>'}).join('')+'<div class="stCard">大会前の急な水分制限や大量の水分摂取は避けてください。体重だけから飲む量は決められません。大会前の調整はスポーツ医・管理栄養士に相談してください。</div>'+ext('https://pubmed.ncbi.nlm.nih.gov/35016044/','運動に伴う低ナトリウム血症のレビュー');
 }
 function start(){
  return '<h2>水泳のスタートを磨く陸トレ</h2><p>研究レビューでは垂直跳びなどの跳躍力とスタート成績に関連が報告されています。飛び込み距離だけでなく、同条件での15m通過を比較しましょう。</p><div class="stCard"><b>動作に慣れた選手向けの例</b><ol><li>軽い準備運動と自重スクワットで動きを確認</li><li>滑らない陸上で、小さく垂直に跳んで静かに着地。3回×2組、各組しっかり休む</li><li>前後に足を開き、両脚で床を押す動きを左右各3回</li></ol></div><p>回数は実践例です。痛みや着地の乱れがあれば中止。入水練習は飛び込み可能な施設で指導者の管理下に限ります。</p>'+ext('https://pubmed.ncbi.nlm.nih.gov/31493205/','競泳スタートと陸トレの系統的レビュー')+'<div>'+btn('motion','横から撮った映像を確認')+go('swimteam','チーム計時へ')+'</div>';
 }
 function motion(body){
  const hints=['ベンチプレス｜真横から肩・肘・手首。台とお尻、足元まで映し、押す直前と直後でお尻の接触も確認','スクワット｜腰の高さで真横から股関節・膝・足首。最下点を比較','サイドレイズ｜正面から腰・肩・肘。左右の高さを比較','水泳｜真上から肩・肘・手首。入水位置を比較。水中の動きは判定できません'];
  body.innerHTML='<h2>フォーム比較</h2><p>写真・動画は端末内で表示し、保存・送信しません。許可のある映像を選び、カメラを固定してください。</p><select id="stKind">'+hints.map(x=>'<option>'+x.split('｜')[0]+'</option>').join('')+'</select><p id="stHint"></p><input id="stFile" type="file" accept="video/*,image/*"><div id="stMedia"></div><p>映像を止め、下の画像で順に3点をタップ。中央の点の平面角を測ります。自動診断ではありません。</p><div id="gcPair"><div hidden id="gcBefore">基準<canvas id="gcRef" style="width:100%"></canvas></div><div>今回<canvas hidden id="stFrame" style="width:100%"></canvas></div></div><button class="chip" id="gcReset">基準を消す</button><div class="stGrid"><button class="btn" id="stPrev">−0.1秒</button><button class="btn" id="stNext">＋0.1秒</button><button class="btn" id="stClear">点を消す</button><button class="btn" id="stRef">基準にする</button></div><p id="stAngle" role="status"></p>';
  let url,m,points=[],ref=null,val=null;
  const c=$('stFrame'),ctx=c.getContext('2d'),out=$('stAngle'),kind=$('stKind');
  const frame=()=>{
    points=[];val=null;out.textContent='';
    if(!m||!(m.videoWidth||m.naturalWidth))return;
    c.width=720;c.height=720*(m.videoHeight||m.naturalHeight)/(m.videoWidth||m.naturalWidth);
    ctx.drawImage(m,0,0,c.width,c.height);c.hidden=false;
  };
  const resetRef=()=>{ref=null;$('gcBefore').hidden=true;$('gcRef').width=0;$('gcPair').style.display='block';out.textContent=''};
  $('gcReset').onclick=resetRef;
  kind.onchange=()=>{resetRef();$('stHint').textContent=hints[kind.selectedIndex];frame()};kind.onchange();
  cleanup=()=>{if(m){m.onpause=m.onseeked=m.onload=m.onloadeddata=m.onerror=null;m.pause?.();m.removeAttribute('src');m.remove()}if(url)URL.revokeObjectURL(url)};
  $('stFile').onchange=e=>{
    const f=e.target.files[0];if(!f)return;cleanup();c.hidden=true;out.textContent='読み込み中';
    const video=f.type.startsWith('video/');
    m=document.createElement(video?'video':'img');m.style.width='100%';m.hidden=!video;
    m.controls=m.muted=m.playsInline=true;
    m.onerror=()=>out.textContent='この形式を開けません。写真でも試せます。';
    m.onloadeddata=m.onseeked=m.onpause=m.onload=frame;
    $('stMedia').append(m);m.src=url=URL.createObjectURL(f);
    for(const [id,step] of [['stPrev',-.1],['stNext',.1]]){
      $(id).disabled=!video;$(id).onclick=()=>{if(!video||!Number.isFinite(m.duration))return;m.pause();m.currentTime=Math.max(0,Math.min(m.duration,m.currentTime+step))};
    }
  };
  $('stClear').onclick=frame;$('stRef').onclick=()=>{if(val!==null){ref=val;const base=$('gcRef');base.width=c.width;base.height=c.height;base.getContext('2d').drawImage(c,0,0);$('gcBefore').hidden=false;$('gcPair').style.display='grid';frame();out.textContent='基準 '+ref+'°'}};
  c.onclick=e=>{
    if(!m||m.paused===false){out.textContent='一時停止してください';return}
    if(points.length===3)frame();
    const b=c.getBoundingClientRect(),x=(e.clientX-b.left)*c.width/b.width,y=(e.clientY-b.top)*c.height/b.height;
    ctx.strokeStyle='#ffba38';ctx.lineWidth=6;ctx.beginPath();if(points.length)ctx.moveTo(...points.at(-1));ctx.lineTo(x,y);ctx.stroke();ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.fillStyle='#00e9df';ctx.fill();ctx.stroke();
    points.push([x,y]);out.textContent=points.length+' / 3';
    if(points.length===3){
      const [a,b,d]=points,dist=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1]),p=dist(a,b),q=dist(d,b);
      if(Math.min(p,q)<5){out.textContent='点が近すぎます。再度3点を指定してください';return}
      val=Math.round(Math.acos(Math.min(1,Math.max(-1,(p*p+q*q-dist(a,d)**2)/(2*p*q))))*180/Math.PI);
      out.textContent=val+'°'+(ref===null?'':'　基準 '+ref+'° との差 '+(val-ref)+'°');
    }
  };
 }
 return {catalog:()=>groups.flatMap(([group,items])=>items.map(([id,n,terms])=>[id,n,terms||'',group]))};
})();
