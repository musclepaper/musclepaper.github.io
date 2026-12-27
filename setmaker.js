// 水泳：自分でメニューを作る（#swimmake）・もらったメニューを見る（#swimset-◯◯）
// 保存名 muscle-paper-swimmenu：{cur: メニュー, a:[{id,d,m}]}。押したときの動きは data-sm
// メニュー：{t:題, c:プール, p:100mの目安秒, n:人数, l:コース数, g:時差秒, b:[{h:区分, r:くり返し, z:後の休み秒, x:[{n,d,s,k,e,m,c:出発の間隔秒(0=決めない),w:メモ}]}]}

Object.assign(R, {
  usr19: ["Nugent F, et al. (2019). Open Access J Sports Med", "10.2147/OAJSM.S180598"], usr20: ["Williamson D, et al. (2020). J Hum Kinet", "10.2478/hukin-2020-0040"], usr23: ["Cuenca-Fernández F, et al. (2023). Res Sports Med", "10.1080/15438627.2021.1929227"], usr24: ["Papadimitriou K. (2024). Sports", "10.3390/sports12080227"],
});

// ===== 言葉の表 =====
const SMK = "muscle-paper-swimmenu";
const SMH = { up: ["W-up", "ウォームアップ"], kick: ["Kick", "キック"], pull: ["Pull", "プル"], drill: ["Drill", "ドリル"], pre: ["Pre-main", "メインの準備"], main: ["Main", "メイン"], sprint: ["Sprint", "スプリント"], down: ["Down", "クールダウン"] };
// 種目：[書き方, 読み, クロールを1としたときの時間の目安]
const SMS = { fr: ["FR", "クロール", 1], ba: ["BA", "背泳ぎ", 1.12], br: ["BR", "平泳ぎ", 1.25], fl: ["FLY", "バタフライ", 1.1], im: ["IM", "個人メドレー", 1.12], ch: ["Choice", "好きな泳ぎ", 1.05], s1: ["S1", "自分の専門種目", 1.1] };
const SMT = { s: ["Swim", "ふつうに泳ぐ", 1], k: ["Kick", "キックだけ", 1.45], p: ["Pull", "手だけ", 1.06], d: ["Drill", "ドリル", 1.35], skps: ["SKPS", "泳ぐ・キック・手だけ・泳ぐ を同じ距離ずつ", 1.15] };
// 強さ：[書き方, 説明, 時間の目安, 休みの目安秒, 分け方]
const SME = { easy: ["Easy", "楽に", 1.3, 20, "lo"], smooth: ["Smooth", "きれいな形で、楽に", 1.22, 20, "lo"], mod: ["Moderate", "ふつう。長く続けられる", 1.14, 15, "mid"], thr: ["Threshold", "ややきつい。続けられるぎりぎり", 1.08, 15, "mid"], hard: ["Hard", "きつい", 1.03, 30, "hi"], fast: ["Fast", "レースに近い速さ", .98, 60, "hi"], max: ["Max", "全力", .94, 120, "hi"] };
const SMM = { "": ["なし", ""], des: ["Descending", "1本ごとに速くする"], bld: ["Build up", "1本の中でだんだん速くする"], neg: ["Negative split", "後半を前半より速く泳ぐ"], even: ["Even pace", "全部を同じタイムでそろえる"], tup: ["Tempo up", "腕を回すテンポを上げる"], dps: ["DPS", "かく回数を減らして、1かきで長く進む"], hypo: ["Hypoxic", "息つぎの回数を決めて減らす。苦しくなる前に吸う"], alt: ["Fast / Easy", "速い1本と楽な1本を交互に"], dive: ["Dive", "飛び込みから"] };
const SMDS = [25, 50, 75, 100, 150, 200, 300, 400, 800], SMNS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20];

// ===== まとめて入れるセット：[key, 名前, ひとこと, 区分, ブロックの中身, もと(論文か空), 説明] =====
// 行：[本数, 距離, 種目, 形, 強さ, 変化, 出発の間隔(0=目安から), メモ]。r=くり返し、z=後の休み
const SMQ = [
  ["up600", "アップ 600m", "軽く体を起こす", "up", [{ r: 1, z: 30, x: [[1, 200, "ch", "s", "easy", "", 0, ""], [4, 50, "ch", "d", "smooth", "", 0, "25m ドリル＋25m スイム"], [4, 50, "fr", "s", "mod", "des", 0, ""]] }], []],
  ["upskps", "SKPS 400m", "泳ぐ・キック・手だけ・泳ぐ", "up", [{ r: 1, z: 30, x: [[1, 400, "fr", "skps", "smooth", "", 0, "100mずつ"]] }], []],
  ["kick8", "キック 8×50", "後半4本を速く", "kick", [{ r: 1, z: 60, x: [[4, 50, "ch", "k", "mod", "", 0, ""], [4, 50, "ch", "k", "hard", "bld", 0, ""]] }], []],
  ["pull4", "プル 4×100", "1かきで長く進む", "pull", [{ r: 1, z: 60, x: [[4, 100, "fr", "p", "mod", "dps", 0, "かく回数を数える"]] }], []],
  ["des100", "10×100 ディセンディング", "だんだん速く", "main", [{ r: 1, z: 120, x: [[5, 100, "fr", "s", "mod", "des", 0, ""], [5, 100, "fr", "s", "thr", "des", 0, ""]] }], []],
  ["ladder", "はしご 100〜400m", "上って下りる", "main", [{ r: 1, z: 120, x: [[1, 100, "fr", "s", "mod", "", 0, ""], [1, 200, "fr", "s", "mod", "", 0, ""], [1, 400, "fr", "s", "thr", "neg", 0, ""], [1, 200, "fr", "s", "thr", "", 0, ""], [1, 100, "fr", "s", "hard", "", 0, ""]] }], []],
  ["imset", "IM 4×(4×50)", "FLY→BA→BR→FR", "main", [{ r: 4, z: 60, x: [[1, 50, "fl", "s", "mod", "", 0, ""], [1, 50, "ba", "s", "mod", "", 0, ""], [1, 50, "br", "s", "mod", "", 0, ""], [1, 50, "fr", "s", "hard", "", 0, ""]] }], []],
  ["fasteasy", "速い・楽を交互 12×50", "速い1本＋楽な1本", "main", [{ r: 6, z: 0, x: [[1, 50, "s1", "s", "fast", "", 0, ""], [1, 50, "ch", "s", "easy", "", 0, ""]] }], []],
  ["broken", "ブロークン200", "50mごとに10秒休む", "main", [{ r: 3, z: 300, x: [[4, 50, "s1", "s", "fast", "even", -10, "1本ごとに10秒だけ休む。合計タイムから休みを引く"]] }], []],
  ["tou", "8×25 全力・2分休み", "速さを上げる", "sprint", [{ r: 1, z: 300, x: [[8, 25, "s1", "s", "max", "", -120, "長く休んで、1本ずつ全力"]] }], ["toub"], "25m×8本では、休みが2分のほうが45秒より、後の50mが2.4%速いと報告されました。"],
  ["long12", "12×25 全力（休みは約4倍）", "短い全力をくり返す", "sprint", [{ r: 1, z: 300, x: [[12, 25, "fr", "s", "max", "", -4, "泳いだ時間の約4倍休む"]] }], ["longl"], "全国レベルの中長距離選手15人の研究で使われたセットです。同じ考え方の10×35m・8×50mのほうが、血中乳酸は高くなりました。"],
  ["long8", "8×50 全力（休みは約4倍）", "きつめの全力", "sprint", [{ r: 1, z: 300, x: [[8, 50, "fr", "s", "max", "", -4, "泳いだ時間の約4倍休む"]] }], ["longl"], "全国レベルの中長距離選手15人の研究で使われた4種類のうち、10×35mと並んで血中乳酸がいちばん高くなったセットです。"],
  ["usr20", "20×25 レースペース", "100mの速さで、35秒休み", "main", [{ r: 1, z: 300, x: [[20, 25, "fr", "s", "fast", "even", -35, "100mベストの速さを守る。守れなくなったら終わる"]] }], ["usr20"], "14人の研究では、だんだんタイムが3.3〜10.8%落ち、とてもきつい練習でした（心拍は平均188拍/分）。"],
  ["usr50", "20×50 レースペース", "200mの速さで、同じ時間だけ休む", "main", [{ r: 1, z: 300, x: [[20, 50, "fr", "s", "fast", "even", -1, "200mのレースの速さ。泳いだ時間と同じだけ休む"]] }], ["usr23"], "全国レベルの14人では、10×100mより乳酸が低く、ジャンプ力の戻りも早いという結果でした。"],
  ["down", "ダウン 300m", "ゆっくり", "down", [{ r: 1, z: 0, x: [[1, 200, "ch", "s", "easy", "", 0, ""], [2, 50, "ba", "s", "easy", "", 0, ""]] }], []],
];
// ===== 1回分のメニュー：[名前, だれ向け, セットのkey…]（組み合わせはこのサイトの例） =====
const SMF = [
  ["基本の持久", "選手・約1時間", ["up600", "kick8", "des100", "down"]],
  ["スプリント", "選手・約1時間", ["up600", "kick8", "tou", "pull4", "down"]],
  ["レースペース", "選手・約1時間", ["up600", "upskps", "usr20", "down"]],
  ["IM・4種目", "選手・約1時間", ["upskps", "kick8", "imset", "fasteasy", "down"]],
  ["長めの持久", "選手・約1時間半", ["up600", "kick8", "pull4", "ladder", "des100", "down"]],
];

// 泳ぎの局面を切り出し、最後に全体泳で再現するための独自例。
// n×距離 泳法 強度 変化（- はなし）形。行のなかで区分に応じて省略可。
{
 const append=(h,rows)=>{
  const kind=({kick:"k",pull:"p",drill:"d"})[h]||"s";
  rows.forEach(([title,cue,pattern,r=1,z=h==="down"?0:h==="sprint"?90:h==="main"?60:30],i)=>{
   const x=pattern.split("/").map((s,j)=>{
    const [rep,stroke="fr",e="smooth",mod="-",k=kind]=s.split(" ");
    const [n,d]=rep.split("x").map(Number);
    return [n,d,stroke,k,e,mod==="-"?"":mod,0,j===0?cue:""];
   });
   SMQ.push(["studio"+h+i,title,cue,h,[{r,z,x}],[]]);
  });
 };
 append("up",[
  ["水慣れから100m","顔を水につけたら息を自然に吐く","2x50 ch easy"],
  ["クロールと背泳ぎ","肩の力を抜いて交互に泳ぐ","1x100 fr easy/1x50 ba easy",2],
  ["4本でリズム作り","最初の2本はゆっくり、次は同じテンポ","2x50 fr easy/2x50 fr smooth even"],
  ["背泳ぎで姿勢確認","目線を安定させ、泳ぎ始めの姿勢を確認","2x50 ba easy/2x50 fr"],
  ["プルから全体泳","腕で水を捉えた感覚を次の100mで試す","2x50 fr easy - p/1x100 fr"],
  ["泳ぎ出しとキック","脚を軽く動かしてから泳ぎに戻す","1x100 ch easy/2x50 fr easy - k/1x100 fr"],
  ["4泳法をほどく","バタフライは無理せず好きな泳ぎに変更可","1x50 fl easy/1x50 ba easy/1x50 br easy/1x50 fr easy"],
  ["キックとプルの往復","脚と腕を分けてから、全体で整える","1x50 ch easy - k/1x50 fr easy - p/1x100 fr easy",2],
  ["短水路の肩慣らし","25mごとに息を整えてから再出発","4x25 ch easy/2x50 fr"],
  ["400mからペースアップ","ゆったり長く泳いだ後、少しずつ上げる","1x400 fr easy/4x50 fr mod des"],
  ["背と平を交互に","泳法を変えて水の抵抗を感じる","1x50 ba easy/1x50 br easy/1x100 fr",2],
  ["専門種目への導入","最後の2本で自分のリズムに合わせる","1x200 ch easy/2x50 s1 smooth - d/2x50 s1"],
  ["ゆったり距離を伸ばす","1本ごとに距離を伸ばし、動きの変化を確認","1x50 ch easy/1x100 fr easy/1x200 fr easy"],
  ["ロングの準備","後半100mで無理なくテンポを整える","2x300 fr smooth/2x100 fr mod bld"]
 ]);
 append("kick",[
  ["脚の基本","膝だけでなく股関節から小さく動かす","4x50 fr easy"],
  ["背面で軸を安定","顔の位置を保ち、脚が沈みすぎないように","4x50 ba"],
  ["平泳ぎの左右差","左右の足が同時に戻るか確認","4x50 br easy"],
  ["25mのテンポ変化","速い足とゆっくりした足を交互に","1x25 fr hard/1x25 fr easy",4],
  ["足から全体泳","キックでつかんだリズムを維持","1x50 fr mod/1x50 fr mod - s",3],
  ["有酸素キック","4本を同じタイムでまとめる","4x100 ch mod even"],
  ["キックの階段","50mごとに少しずつ速く","3x50 fr mod des",3],
  ["背面ローテーション","腕を体側に置き、肩を左右交互に動かす","2x50 ba/2x50 ba smooth - s"],
  ["ドルフィンから泳ぐ","水面で無理なく行い、呼吸を止めない","1x25 fl easy/1x25 fr easy - s",4],
  ["専門種目の足","脚を使った後も全体泳のリズムを維持","2x50 s1 mod/1x100 s1 smooth - s",2],
  ["100mを後半型に","最初を抑えて後半50mを上げる","3x100 fr mod neg"],
  ["背面からうつ伏せ","姿勢を変えても足の幅をそろえる","1x50 ba/1x50 fr",3],
  ["平泳ぎからつなぐ","キック後の伸びを全体泳で再現","1x50 br/1x50 br smooth - s",3],
  ["長めから短く","200mは一定、最後は50mでテンポを戻す","1x200 ch mod even/2x100 fr mod/4x50 fr smooth"]
 ]);
 append("pull",[
  ["軽いキャッチ","水を押す方向を感じて楽に泳ぐ","4x50 fr easy"],
  ["握る・開く","前半は軽く拳を握り、後半で手を開く","4x50 fr"],
  ["手の入りをそろえる","左右の入水位置が中央に寄らないように","3x100 fr smooth even"],
  ["同じかき数で比較","最初と最後の本のストローク数を比べる","6x50 fr mod even"],
  ["背泳ぎのプル","左右の肩の回転をそろえる","4x50 ba easy"],
  ["プルから足を戻す","腕のテンポを崩さず脚も加える","1x100 fr mod/1x100 fr mod - s",3],
  ["ハーフごとに切替","50mずつプルと全体泳を行き来する","1x50 fr/1x50 fr smooth - s",4],
  ["肩を休めて反復","腕の力みに注意し無理のない範囲に","2x100 fr mod/1x50 ch easy - s",2],
  ["ペースの階段","200mでかき数を乱さず後半へ","2x200 fr mod neg"],
  ["回転を高める","後の本ほど少しずつ腕を速く回す","4x50 fr mod des",2],
  ["100・200・100","距離が伸びても一定リズムを守る","1x100 fr/1x200 fr mod/1x100 fr"],
  ["交互のリズム","偶数本は手を軽く動かす","1x50 fr hard/1x50 fr easy",3],
  ["最後の100m","長めのプルの後に泳ぎ全体を整える","1x300 fr mod/1x100 fr smooth - s"],
  ["短いプルで修正","25mで動作を一つ確認し、50mにつなげる","2x25 fr/1x50 fr smooth - s",3]
 ]);
 append("drill",[
  ["拳を開く","拳を軽く握り、全体泳で手のひらの感覚を比較","1x50 fr/1x50 fr smooth - s",2],
  ["片手クロール","右、左の順で片手ずつ、最後は両手を使う","2x25 fr/1x50 fr smooth - s",2],
  ["背泳ぎの片手","右腕と左腕を1本ずつ、次に両腕を使う","2x50 ba/1x100 ba smooth - s"],
  ["肩の回転から背泳ぎ","体側に腕を添えて肩を回し、片手、両手へ","1x50 ba easy - k/2x50 ba/1x50 ba smooth - s"],
  ["サイドキック切替","横向きの姿勢と自然な呼吸を確認しながら左右交替","4x50 fr easy"],
  ["入水幅の確認","手が中心線をまたがない位置を一つずつ確認","2x50 fr/2x50 fr smooth - s"],
  ["一定の目線","呼吸の時だけ体ごと横を向き頭を上げすぎない","2x50 fr/1x100 fr smooth - s"],
  ["平泳ぎのつなぎ","手を前に戻すタイミングとキックの順序を確認","2x50 br/1x50 br smooth - s",2],
  ["平泳ぎの伸び","キック後の姿勢を1本ずつ確認","4x50 br smooth dps"],
  ["スカーリングから全体泳","水面で短く水を捉え、残りは楽に泳ぐ","4x50 fr easy"],
  ["バタフライの片腕","左右の片腕を25mずつ、呼吸を確保","2x25 fl/1x50 ch easy - s",2],
  ["水面でリズム","バタフライのキックのタイミングをゆっくり確認","2x50 fl easy/2x50 fr easy - s"],
  ["ターン後の姿勢","早めに浮上し、壁の後の1かき目をそろえる","4x100 ch smooth"],
  ["指先を水面へ","戻す腕の力を抜き、指を軽く水面に沿わせる","1x50 fr/1x50 fr smooth - s",3],
  ["専門の弱点を1つ","1本目で修正した動きを2本目の泳ぎで確認","1x50 s1/1x50 s1 smooth - s",4],
  ["かき数とタイム","最初の2本で回数を数え、同じタイムで比べる","2x50 fr/2x50 fr mod even s"]
 ]);
 append("pre",[
  ["加速の準備","1本の中で緩やかに速くする","4x50 fr mod bld"],
  ["3本で上げる","3本目で今日のメインのリズムに近づける","3x50 s1 mod des",2],
  ["ゆっくり・速め","奇数本は楽に、偶数本でやや速く","1x50 ch easy/1x50 s1 hard",2],
  ["ターンから加速","壁に入る前の数かきと浮上後をつなぐ","2x100 fr mod bld"],
  ["背泳ぎを整える","頭を動かさずテンポを上げる","2x50 ba/2x50 ba mod tup"],
  ["平泳ぎの切替","前半を抑え、後半へつなぐ","2x100 br mod neg"],
  ["テンポの予行","専門種目でメインの目標タイムを確認","3x100 s1 mod even"],
  ["キックから加速","キックの直後に全体泳へ移る","1x50 fr mod - k/1x50 fr mod bld",2],
  ["プルで水を捉える","腕の感覚を次の2本につなぐ","1x100 fr smooth - p/2x50 fr mod des"],
  ["25mの刺激","短く速めに泳いだら姿勢を整える","1x25 s1 fast/1x25 ch easy",3],
  ["IMの切替","4泳法をレース順に、つなぎを確認","1x200 im mod/1x100 ch easy"],
  ["短い最終確認","ドリルで直した一点を次の1本でも意識","1x50 s1 smooth - d/1x50 s1 mod"],
  ["150mの流れ","前半を抑えて最後の50mで腕の回転を上げる","2x150 fr mod bld"],
  ["出発ごとの再現","最後の2本だけ少しペースを上げる","4x50 fr mod even/2x50 fr hard"]
 ]);
 append("main",[
  ["初めての反復","50mずつ、後半も同じ余裕を残す","4x50 fr smooth even"],
  ["100mをそろえる","ラスト25mのフォームを比べる","6x100 fr mod even"],
  ["200mの安定","各本の前後半を比較する","4x200 fr mod even"],
  ["400mの後半","前半を抑えて、後半200mを少し速く","2x400 fr mod neg"],
  ["短いピラミッド","距離が変わっても速さをそろえる","1x50 fr mod/1x100 fr mod/1x150 fr mod/1x100 fr mod/1x50 fr mod",2],
  ["逆ピラミッド","長い距離から短く、再び長く戻る","1x200 fr mod/1x100 fr thr/2x50 fr hard/1x100 fr thr/1x200 fr mod"],
  ["3段階の巡航","4本ずつ上げて最後までペースを保つ","4x50 fr smooth/4x50 fr mod/4x50 fr thr"],
  ["回復をはさむ100","速い100mから楽な50mへ","1x100 fr hard/1x50 ch easy",4],
  ["背泳ぎの後半","肩の回転を保ち、後半50mを速く","4x100 ba mod neg"],
  ["平泳ぎの均等ペース","かき数を増やしすぎずタイムを再現","6x50 br mod even"],
  ["バタフライを分割","25mずつ丁寧に、次は背泳ぎで戻す","2x25 fl mod/1x50 ba easy",3],
  ["4泳法のつなぎ","種目の切替と最後の自由形を比較","2x200 im mod/4x50 fr mod des"],
  ["逆順4泳法","普段と逆の泳順で姿勢を確かめる","1x50 fr mod/1x50 br mod/1x50 ba mod/1x50 fl mod",2],
  ["専門種目の後半型","100mの前後半を計り、差を確認","5x100 s1 mod neg"],
  ["分割100m","1組2本。1本ごとの泳いだ秒数を合計して比較","2x50 s1 fast even",3,90],
  ["4本目だけ速く","前の3本でフォームを崩さない","3x50 fr mod even/1x50 fr hard",3],
  ["ロングと短い刺激","300mの直後に50mを2本","1x300 fr mod/2x50 fr hard",3],
  ["持久・距離を短く","短くなるほど少し速く泳ぐ","1x400 fr mod/2x200 fr thr/4x100 fr hard"],
  ["800mペース確認","100mごとにタイムを取り前後半を比べる","1x800 fr mod even"],
  ["キックから持久へ","脚の負荷が変わっても全体のテンポを意識","2x50 fr mod - k/2x100 fr mod even",3],
  ["腕から泳ぎに戻す","プル後は全体泳で同じ距離を確認","1x200 fr mod - p/1x200 fr mod",2],
  ["25mで速度を確認","壁から出発。タイムが崩れたら終了","4x25 s1 fast even",3,90],
  ["背と自由形","100mごとに泳法を切り替える","1x100 ba mod/1x100 fr mod",4],
  ["平と自由形","平泳ぎのリズムを戻してから次の組へ","2x50 br mod/1x100 fr smooth",3],
  ["2本ずつの変速","最初と最後で肩の力みを比較","2x50 fr hard/2x50 fr smooth",3],
  ["3本目に集中","セットごとに3本目のタイムを比較","2x100 fr mod/1x100 fr thr",3],
  ["専門からクロール","専門の直後もスピードを維持","1x50 s1 hard/1x50 fr mod",5],
  ["後半で腕を回す","150mの最後の50mだけテンポを上げる","4x150 fr mod tup"],
  ["50mの再現性","2本ずつ回転とタイムの関係を確認","8x50 fr thr even"],
  ["技術を戻す","泳ぎが崩れる前にドリルをはさむ","2x100 fr mod/1x50 fr easy - d/1x50 fr smooth",3],
  ["長水路の専門持久","50mを泳ぐごとに後半の伸びを確認","4x50 s1 mod even/2x100 s1 mod neg/1x200 s1 mod"],
  ["両端を楽に","真ん中の100mを毎回同じ速さで泳ぐ","1x50 ch easy/1x100 fr thr even/1x50 ch easy",4]
 ]);
 append("sprint",[
  ["壁からの加速","水面に出てから最初の数かきで加速","4x25 fr fast"],
  ["専門の速さ確認","1本ごとに十分に休み、フォームを確認","3x50 s1 fast even"],
  ["背泳ぎの切り替え","肩が止まらない範囲で腕の回転を上げる","4x50 ba hard tup"],
  ["平泳ぎのテンポ","動作の順序が崩れたら終了","4x25 br fast"],
  ["短いバタフライ","呼吸を確保し、疲れたら自由形へ変更","2x25 fl fast/1x50 fr easy",2],
  ["後半の加速","最後の15mだけ速く泳ぐ","4x50 fr hard bld"],
  ["フィニッシュ練習","最後の数かきで失速せずタッチする","3x50 s1 hard bld"],
  ["速さと回復","速い1本のあとに2本ゆっくり","1x50 fr fast/2x50 ch easy",3],
  ["最後の1本","少しずつ上げて3本目のタイムを比べる","2x50 fr mod des/1x50 fr fast",2],
  ["壁までの25m","頭を上げずに壁まで泳ぎ切る","3x25 s1 fast/1x25 ch easy",2],
  ["平泳ぎ50の仕上げ","タイミングを合わせたら後半を加速","2x50 br hard neg"],
  ["150mの変速","速い50mの間に回復泳を挟む","1x50 s1 fast/1x50 ch easy/1x50 s1 fast",2],
  ["ダッシュ前のフォーム","ゆっくり確認した動作を速い1本で再現","1x50 fr smooth - d/1x50 fr fast",3],
  ["キックの刺激","最初に脚のリズムを作り、次に泳ぐ","1x50 fr mod - k/1x50 fr fast",2]
 ]);
 append("down",[
  ["ゆったり終了","自然な呼吸で無理なく泳ぐ","2x50 ch easy"],
  ["背泳ぎで戻す","頭の位置を安定させ、肩の力を抜く","2x50 ba easy/1x100 ch easy"],
  ["キックで腕を休める","ゆったり脚を動かし泳ぎへ戻す","1x50 ch easy - k/1x100 ch easy"],
  ["100mのリセット","速さを求めず1本で終える","1x100 fr easy"],
  ["4本の回復泳","泳法を自由に変えて楽に泳ぐ","4x50 ch easy"],
  ["背と自由形を交互に","楽なストロークを最後まで続ける","1x50 ba easy/1x50 fr easy",3],
  ["振り返りドリル","今日のポイントを一つだけ再確認","1x50 s1 easy - d/1x100 ch easy"],
  ["短水路で少しずつ","壁ごとに呼吸の余裕を確認","4x25 ch easy"],
  ["長めに流す","200mごとに全身の力みを確認","2x200 fr easy"],
  ["キックから背泳ぎ","水面でゆっくり姿勢を戻す","1x50 ba easy - k/1x50 ba easy"],
  ["平泳ぎをほぐす","キックは小さな力で楽に","1x50 br easy/1x50 ch easy",2],
  ["全身のリズムを戻す","脚・腕・全体泳とつなぐ","1x50 fr easy - k/1x50 fr easy - p/1x100 fr easy"],
  ["100から50へ","後半ほどさらに力を抜く","2x100 ch easy/2x50 ch easy"],
  ["専門種目で確認","疲れていたら好きな泳ぎに変える","1x50 s1 easy/1x150 ch easy"]
 ]);
}

// ===== 形を確かめる =====
const smInt = (v, a, b, d) => Number.isFinite(+v) && +v >= a && +v <= b ? Math.round(+v) : d, smStr = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").slice(0, n);
const smBlank = () => ({ t: "", c: 25, p: 90, n: 6, l: 1, g: 5, b: [] });
function cleanSm(m) {
  if (!m || typeof m !== "object" || Array.isArray(m)) return null;
  const has = (o, k, d) => Object.hasOwn(o, k) ? k : d;
  return { t: smStr(m.t, 40), c: +m.c === 50 ? 50 : 25, p: smInt(m.p, 50, 240, 90), n: smInt(m.n, 1, 100, 6), l: smInt(m.l, 1, 12, 1), g: smInt(m.g, 0, 30, 5), b: (Array.isArray(m.b) ? m.b : []).slice(0, 30).filter(b => b && Array.isArray(b.x)).map(b => ({ h: has(SMH, b.h, "main"), r: smInt(b.r, 1, 20, 1), z: smInt(b.z, 0, 1800, 0), x: b.x.slice(0, 20).filter(x => x && typeof x === "object").map(x => ({ n: smInt(x.n, 1, 100, 1), d: smInt(x.d, 5, 5000, 50), s: has(SMS, x.s, "fr"), k: has(SMT, x.k, "s"), e: has(SME, x.e, "mod"), m: has(SMM, x.m, ""), c: smInt(x.c, 0, 7200, 0), w: smStr(x.w, 60) })) })) };
}
function smGet() {
  const o = load(SMK, {}), v = o && typeof o === "object" && !Array.isArray(o) ? o : {};
  return { cur: cleanSm(v.cur) || smBlank(), a: (Array.isArray(v.a) ? v.a : []).map(x => x && /^[a-z0-9]{6,20}$/.test(x.id) && Number.isInteger(x.d) && cleanSm(x.m) ? { id: x.id, d: x.d, m: cleanSm(x.m) } : null).filter(Boolean).slice(-80) };
}
const smKeep = S => keep(SMK, S);
function addSm(r) { if (!r || typeof r !== "object" || !Array.isArray(r.a)) return 0; const S = smGet(), ids = new Set(S.a.map(x => x.id)); let n = 0; r.a.forEach(x => { const m = x && cleanSm(x.m); if (m && /^[a-z0-9]{6,20}$/.test(x.id) && Number.isInteger(x.d) && !ids.has(x.id)) { S.a.push({ id: x.id, d: x.d, m }); n++; } }); if (!S.cur.b.length && r.cur && cleanSm(r.cur)) S.cur = cleanSm(r.cur); S.a.sort((a, b) => a.d - b.d); return smKeep(S) ? n : 0; }

// ===== 計算 =====
const smSwim = (x, p) => x.d / 100 * p * SMS[x.s][2] * SMT[x.k][2] * SME[x.e][2];
const smAuto = (x, p, rest) => swUp(smSwim(x, p) + (rest === undefined ? SME[x.e][3] : rest));
// 1本にかかる時間。間隔を決めていない行は、泳ぐ時間＋休みの目安
const smSec = (x, p) => x.c || smAuto(x, p);
const smBlockSec = (b, p) => b.r * b.x.reduce((a, x) => a + x.n * smSec(x, p), 0) + (b.r > 1 ? (b.r - 1) * b.z : 0) + b.z;
const smDist = b => b.r * b.x.reduce((a, x) => a + x.n * x.d, 0);
function smSum(m) {
  const o = { d: 0, t: 0, h: {}, e: { lo: 0, mid: 0, hi: 0 }, s: {} };
  m.b.forEach(b => { const d = smDist(b); o.d += d; o.t += smBlockSec(b, m.p); o.h[b.h] = (o.h[b.h] || 0) + d; b.x.forEach(x => { const q = b.r * x.n * x.d; o.e[SME[x.e][4]] += q; o.s[x.s] = (o.s[x.s] || 0) + q; }); }); return o;
}
// 人数とコースの確認：1コースの最大人数、最後の人の時差、間に合わない行
function smLane(m) {
  const k = Math.ceil(m.n / m.l), late = (k - 1) * m.g, bad = [];
  m.b.forEach((b, i) => b.x.forEach((x, j) => { const s = smSwim(x, m.p), back = x.d > 2 * m.c ? s * 2 * m.c / x.d : 0; if (x.n * b.r > 1 && smSec(x, m.p) <= late) bad.push([i, j, "最後の人が出る前に、先頭の次の出発が来ます"]); else if (back && late >= back - 3) bad.push([i, j, "先頭が戻ってきたとき、まだ出ていない人がいます"]); else if (x.c && s > x.c) bad.push([i, j, "目安の速さだと、泳ぎ終わる前に次の出発が来ます"]); }));
  return { k, late, bad };
}
const smLine = x => `${x.n > 1 ? x.n + "×" : ""}${x.d}m ${SMS[x.s][0]}${x.k === "s" ? "" : " " + SMT[x.k][0]}`, smSub = x => [SME[x.e][0], x.m ? SMM[x.m][0] : "", x.c ? "@" + swClk(x.c) : "", x.w].filter(Boolean).join("・");
const smMin = s => s >= 3600 ? `${Math.floor(Math.round(s / 60) / 60)}時間${Math.round(s / 60) % 60 ? `${Math.round(s / 60) % 60}分` : ""}` : `${Math.max(1, Math.round(s / 60))}分`;
function smText(m) {
  const o = smSum(m); return `${m.t || "水泳メニュー"}　合計${yen(o.d)}m・約${smMin(o.t)}（${m.c}mプール）\n\n${m.b.map(b => `【${SMH[b.h][0]}】${b.r > 1 ? `${b.r}回くり返す　` : ""}${yen(smDist(b))}m\n${b.x.map(x => `${smLine(x)}　${smSub(x)}`).join("\n")}${b.z ? `\n（終わったら${swClk(b.z)}休む）` : ""}`).join("\n\n")}`;
}
// チーム計時（deck.js）へ：距離 本数 出発間隔 セット後の休み 種目
const smDeck = m => ({ people: m.n, lanes: Math.min(m.l, m.n), gap: m.g, lead: 5, text: m.b.flatMap(b => Array.from({ length: b.r }, () => b.x.map((x, i) => `${x.d} ${x.n} ${Math.ceil(smSec(x, m.p))} ${i === b.x.length - 1 ? b.z : 0} ${SMH[b.h][0]} ${SMS[x.s][0]} ${SMT[x.k][0]} ${SME[x.e][0]}`)).flat()).join("\n") });

// ===== 送るための文字（リンク） =====
function smPack(m) {
  const a = [1, m.t, m.c, m.p, m.n, m.l, m.g, m.b.map(b => [b.h, b.r, b.z, b.x.map(x => [x.n, x.d, x.s, x.k, x.e, x.m, x.c, x.w])])], u = new TextEncoder().encode(JSON.stringify(a)); let s = ""; u.forEach(c => { s += String.fromCharCode(c); });
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function smUnpack(s) {
  try { if (s.length > 12000) return null; const b = atob(s.replace(/-/g, "+").replace(/_/g, "/")), a = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0)))); if (!Array.isArray(a) || a[0] !== 1 || !Array.isArray(a[7])) return null; const m = cleanSm({ t: a[1], c: a[2], p: a[3], n: a[4], l: a[5], g: a[6], b: a[7].map(b => ({ h: b[0], r: b[1], z: b[2], x: b[3].map(x => ({ n: x[0], d: x[1], s: x[2], k: x[3], e: x[4], m: x[5], c: x[6], w: x[7] })) })) }); return m && m.b.length ? m : null; } catch (e) { return null; }
}

// ===== 文字で入れる：「4x100 FR @1:30 des」 =====
function smRead(line, p) {
  let t = String(line).normalize("NFKC").toLowerCase().replace(/[×✕*]/g, "x").replace(/、|，/g, " ").trim(); if (!t) return null;
  const x = { n: 1, d: 0, s: "fr", k: "s", e: "mod", m: "", c: 0, w: "" }; let r = 1, h = "";
  let g = t.match(/^(\d+)\s*(?:rounds?|回|セット|x)\s*[(（]?\s*(?=\d+\s*x)/); if (g) { r = smInt(g[1], 1, 20, 1); t = t.slice(g[0].length).replace(/[)）]/g, " "); }
  g = t.match(/(\d+)\s*m?\s*(?:x|を)\s*(\d+)\s*(m(?![a-z])|本)?/) || t.match(/(\d+)\s*m?\s+(\d+)\s*(本)/); if (g) { const a = +g[1], b = +g[2], sw = g[3] === "本" || a >= 25 && b < 25; [x.n, x.d] = sw ? [b, a] : [a, b]; t = t.replace(g[0], " "); } else { g = t.match(/(\d{2,4})\s*m?(?![\d:])/); if (!g) return null; x.d = +g[1]; t = t.replace(g[0], " "); }
  g = t.match(/(?:@|on|サークル)?\s*(\d{1,2})[:'分](\d{2})(?:秒|")?/); if (g) { x.c = +g[1] * 60 + +g[2]; t = t.replace(g[0], " "); } else { g = t.match(/(?:@|on\s|サークル)\s*(\d{2,3})(?:秒|s)?/); if (g) { x.c = +g[1]; t = t.replace(g[0], " "); } }
  const W = [[/背泳ぎ|バック|\bba(ck)?\b|\bbk\b/, "s", "ba"], [/平泳ぎ|ブレ(スト)?|\bbr(east)?\b/, "s", "br"], [/バタフライ|バッタ|フライ|\bfl(y)?\b/, "s", "fl"], [/個人メドレー|個メ|\bim\b/, "s", "im"], [/choice|チョイス|好きな/, "s", "ch"], [/\bs1\b|専門/, "s", "s1"], [/クロール|自由形|\bfr(ee)?\b/, "s", "fr"], [/skps/, "k", "skps"], [/キック|\bkick\b|\bk\b/, "k", "k"], [/プル|\bpull\b|\bp\b/, "k", "p"], [/ドリル|\bdrill\b|\bd\b/, "k", "d"], [/\bswim\b/, "k", "s"], [/easy|イージー|楽/, "e", "easy"], [/smooth/, "e", "smooth"], [/threshold|\bthr\b|\bat\b/, "e", "thr"], [/moderate|\ben-?1\b/, "e", "mod"], [/\ben-?2\b/, "e", "thr"], [/ハード|hard|\ben-?3\b/, "e", "hard"], [/ファースト|fast|レースペース/, "e", "fast"], [/全力|max|sprint|ダッシュ/, "e", "max"], [/\bdes(c|cending)?\b|ディセンディング/, "m", "des"], [/build( ?up)?|ビルド(アップ)?/, "m", "bld"], [/neg(ative)?( ?split)?|ネガティブ/, "m", "neg"], [/\beven\b|イーブン/, "m", "even"], [/tempo ?up|テンポアップ/, "m", "tup"], [/\bdps\b/, "m", "dps"], [/hypo(xic)?|ハイポ/, "m", "hypo"], [/\bdive\b|飛び込み/, "m", "dive"], [/w-?up|アップ/, "h", "up"], [/\bdown\b|ダウン/, "h", "down"], [/\bmain\b|メイン/, "h", "main"]];
  W.forEach(([re, k, v]) => { const q = t.match(re); if (!q) return; if (k === "h") h = v; else x[k] = v; t = t.replace(q[0], " "); });
  x.w = t.replace(/\s+/g, " ").trim().slice(0, 60); if (!(x.d >= 5 && x.d <= 5000 && x.n >= 1 && x.n <= 100)) return null;
  return { r, h: h || { k: "kick", p: "pull", d: "drill" }[x.k] || "", x };
}

// ===== 画面 =====
const SMU = { o: -1, at: -1, ln: -1, sec: "up", x: { n: 4, d: 50, s: "fr", k: "s", e: "mod", m: "", c: 0, w: "" }, msg: "", tab: "set", undo: null };
const smChips = (k, xs, v) => `<div class="btns">${xs.map(([a, l, t]) => `<button class="chip" type="button" data-sm="${k}:${a}" aria-pressed="${String(v) === String(a)}"${t ? ` title="${esc(t)}"` : ""}>${l}</button>`).join("")}</div>`;
const smPick = (k, l, xs, v) => `<div class="pickone"><span>${l}</span>${smChips(k, xs, v)}</div>`;
const smStep = (k, v, l) => `<div class="smstep"><button class="chip" type="button" data-sm="${k}:-1" aria-label="${l}をへらす">−</button><b>${v}</b><button class="chip" type="button" data-sm="${k}:1" aria-label="${l}をふやす">＋</button></div>`;
const smShare = (o, t) => { const all = o.lo + o.mid + o.hi || 1, xs = [["lo", "楽", "#4aa8c9"], ["mid", "持久", "#1c6fb0"], ["hi", "速い", "#d4552f"]]; return `<div class="smbar" role="img" aria-label="${xs.map(([k, l]) => `${l}${Math.round(o[k] / all * 100)}%`).join("、")}">${xs.map(([k, , c]) => o[k] ? `<i style="width:${o[k] / all * 100}%;background:${c}"></i>` : "").join("")}</div><p class="note smkey">${xs.map(([k, l, c]) => `<span><i style="background:${c}"></i>${l} ${Math.round(o[k] / all * 100)}%</span>`).join("")}</p>`; };
// メニューの表。ed=true のときは、押して直せる
function smView(m, ed) {
  const L = smLane(m), bad = new Map(L.bad.map(([i, j, t]) => [i + "." + j, t]));
  return m.b.map((b, i) => `<div class="smb${ed && SMU.at === i ? " on" : ""}"><div class="smh"><b>${SMH[b.h][0]}</b><small>${SMH[b.h][1]}</small><span>${yen(smDist(b))}m・${smMin(smBlockSec(b, m.p))}</span></div>${b.r > 1 ? `<p class="smr">${b.r}回くり返す</p>` : ""}<div class="sml">${b.x.map((x, j) => { const at = `<b>${smLine(x)}</b><span>${esc(smSub(x)) || "　"}</span>${bad.has(i + "." + j) && (ed || x.c) ? `<em>${bad.get(i + "." + j)}</em>` : ""}`; return ed ? `<button type="button" data-sm="line:${i}.${j}" aria-pressed="${SMU.at === i && SMU.ln === j}">${at}</button>` : `<div>${at}</div>`; }).join("")}</div>${b.z ? `<p class="note">終わったら ${swClk(b.z)} 休む</p>` : ""}${ed ? `<div class="btns smact"><button class="chip" type="button" data-sm="add:${i}">＋ 1行</button><button class="chip" type="button" data-sm="o:${i}" aria-expanded="${SMU.o === i}">くり返し・並べかえ</button></div>${SMU.o === i ? `<div class="btns smact"><button class="chip" type="button" data-sm="up:${i}"${i ? "" : " disabled"} aria-label="上へ">↑</button><button class="chip" type="button" data-sm="dn:${i}"${i < m.b.length - 1 ? "" : " disabled"} aria-label="下へ">↓</button><button class="chip" type="button" data-sm="cp:${i}">同じものを増やす</button><button class="chip" type="button" data-sm="rm:${i}">消す</button></div><div class="smtwo"><span>くり返し</span>${smStep("br." + i, b.r + "回", "くり返し")}<span>終わった後の休み</span>${smStep("bz." + i, b.z ? swClk(b.z) : "なし", "休み")}</div>` : ""}` : ""}</div>`).join("");
}
function smHead(m) { const o = smSum(m); return `<div class="kpi"><div><small>合計</small><b>${yen(o.d)}m</b></div><div><small>時間の目安</small><b>${o.d ? smMin(o.t) : "—"}</b></div><div><small>メイン</small><b>${yen((o.h.main || 0) + (o.h.sprint || 0))}m</b></div></div>${o.d ? smShare(o.e) : ""}${o.d ? `<p class="note">${Object.entries(o.s).sort((a, b) => b[1] - a[1]).map(([k, d]) => `${SMS[k][0]} ${yen(d)}m`).join("　")}</p>` : ""}`; }
function smEditor(m) {
  const x = SMU.x, ed = SMU.ln >= 0, au = smAuto(x, m.p), s = Math.round(smSwim(x, m.p));
  return `<div class="play pick5" id="smEd"><h2>${ed ? "この行を直す" : SMU.at >= 0 ? `${SMH[m.b[SMU.at].h][0]} に1行入れる` : "1行ずつ入れる"}</h2>${ed || SMU.at >= 0 ? "" : smPick("sec", "どこに", Object.entries(SMH).map(([k, v]) => [k, v[0], v[1]]), SMU.sec)}
  ${smPick("xd", "距離", [...new Set([...SMDS, x.d])].sort((a, b) => a - b).map(d => [d, d]), x.d)}${smPick("xn", "本数", [...new Set([...SMNS, x.n])].sort((a, b) => a - b).map(n => [n, n]), x.n)}${smPick("xs", "種目", Object.entries(SMS).map(([k, v]) => [k, v[0], v[1]]), x.s)}${smPick("xk", "形", Object.entries(SMT).map(([k, v]) => [k, v[0], v[1]]), x.k)}${smPick("xe", "強さ", Object.entries(SME).map(([k, v]) => [k, v[0], v[1]]), x.e)}${smPick("xm", "変化", Object.entries(SMM).map(([k, v]) => [k, v[0], v[1]]), x.m)}
  <div class="pickone"><span>出発の間隔</span><div class="btns"><button class="chip" type="button" data-sm="xc:0" aria-pressed="${!x.c}">決めない</button><button class="chip" type="button" data-sm="xc:${au}" aria-pressed="${x.c === au}">目安 ${swClk(au)}</button></div>${smStep("xcs", x.c ? swClk(x.c) : "—", "間隔")}</div>
  <p class="note">${SMS[x.s][1]}・${SMT[x.k][1]}・${SME[x.e][1]}${x.m ? `・${SMM[x.m][1]}` : ""}。1本は約${swClk(s)}${x.c ? `、休みは約${Math.max(0, x.c - s)}秒` : ""}の見こみ。</p>${x.m === "hypo" ? WARN("息を止める競争にしない。水の中で気を失う事故につながります。必ず見ている人がいる所で、苦しくなる前に吸う。") : ""}
  <div class="fields"><label for="smW">メモ<input id="smW" maxlength="60" autocomplete="off" value="${esc(x.w)}" placeholder="4本目だけ全力、パドルあり など"></label></div>
  <div class="btns"><button class="btn main" type="button" data-sm="put:1">${ed ? "直した内容にする" : "入れる"}</button>${ed ? `<button class="btn" type="button" data-sm="ldel:1">この行を消す</button>` : ""}${ed || SMU.at >= 0 ? `<button class="btn" type="button" data-sm="off:1">やめる</button>` : ""}</div></div>`;
}
// セットの絞り込みは端末内。元の保存形式・共有リンクと互換性を保つ。
const sm31={h:"up",s:"",max:0,q:"",page:0};
function sm31fits(m,blocks){
 return blocks.every(b=>b.x.every(x=>x.d%m.c===0&&(!(x.s==="im"||x.k==="skps")||x.d%(m.c*4)===0)));
}
function sm31results(m){
 const words=sm31.q.normalize("NFKC").trim().toLowerCase().split(/\s+/);
 const rows=[];
 for(const q of SMQ){
  if(sm31.h&&sm31.h!==q[3])continue;
  const b=smRow(q,m).b,xs=b.flatMap(x=>x.x);
  if(!sm31fits(m,b)||sm31.s&&!xs.some(x=>x.s===sm31.s))continue;
  const o=smSum({...m,b});
  if(sm31.max&&o.d>sm31.max)continue;
  const brief=xs.map(x=>smLine(x)+" "+smSub(x)+" "+SMS[x.s][1]).join(" ");
  const text=(q[1]+" "+q[2]+" "+brief+" "+o.d+"m "+SMH[q[3]].join(" ")).normalize("NFKC").toLowerCase();
  if(!words.every(w=>text.includes(w)))continue;
  rows.push({q,b,o});
 }
 const pageSize=5,maxPage=Math.max(0,Math.ceil(rows.length/pageSize)-1),num=sm31.page=Math.min(sm31.page,maxPage);
 if(!rows.length)return '<p>一致するセットはありません。距離・泳ぎ・プール長の設定を確認してください。</p><button class="chip" data-sm="reset31:1">絞り込みを解除</button>';
 const nav=maxPage?'<div class="s31line"><button class="chip" data-sm="page31:-1" '+(num===0?'disabled':'')+'>前へ</button><span>'+(num+1)+' / '+(maxPage+1)+'</span><button class="chip" data-sm="page31:1" '+(num===maxPage?'disabled':'')+'>次へ</button></div>':'';
 return '<p class="note">'+m.c+'mプール対応　'+rows.length+'件 ／ 距離は反復分を含む</p>'+rows.slice(num*pageSize,(num+1)*pageSize).map(({q,b,o})=>`
 <div class="s31sample">
 <span class="note">${SMH[q[3]][0]} ・ ${yen(o.d)}m ・ 約${smMin(o.t)}${q[5].length?" ・ 研究例":""}</span>
 <div class="s31line"><b>${esc(q[1])}</b><button class="btn" type="button" data-sm="q:${q[0]}">＋ 追加</button></div>
 <small>${esc(q[2])}</small>
 <details><summary>内容と出発間隔</summary>${smView({...m,b},false)}
 <button class="chip" type="button" data-sm="copy31:${q[0]}">このセットだけコピー</button></details>
 </div>`).join("")+nav;
}
function sm31catalog(m){
 const opts=(table,v)=>Object.entries(table).map(([k,x])=>'<option value="'+k+'"'+(v===k?' selected':'')+'>'+x[1]+'</option>').join('');
 return `<div class="play s31catalog"><div class="s31line"><h2>セットを探す</h2><button type="button" class="chip" data-sm="reset31:1">全${SMQ.length}件から</button></div>
 <p class="note">選んだセットを末尾に追加。追加後に行を押して変更できます。</p>
 <div class="s31filters">
 <label>区分<select id="s31category"><option value="">全区分</option>${opts(SMH,sm31.h)}</select></label>
 <label>泳ぎ<select id="s31style"><option value="">すべて</option>${opts(SMS,sm31.s)}</select></label>
 <label>セット全体<select id="s31max"><option value="0">距離制限なし</option>${[100,200,300,400,600,800,1000].map(d=>'<option value="'+d+'"'+(sm31.max===d?' selected':'')+'>'+d+'mまで</option>').join('')}</select></label>
 <label>プール<select id="s31pool">${[25,50].map(d=>'<option value="'+d+'"'+(m.c===d?' selected':'')+'>'+d+'m</option>').join('')}</select></label>
 </div>
 <input type="search" id="s31q" aria-label="セットを検索" autocomplete="off" placeholder="例　姿勢、後半、キック" maxlength="50" value="${esc(sm31.q)}">
 <div id="s31results">${sm31results(m)}</div>
 <details class="term"><summary>組み方の参考・注意点</summary>
 <p>区分ごとの組み合わせ、距離・本数・休みは本アプリの独自例です。「研究例」の内容は下の解説を参照。出発間隔は100mの設定から試算します。実際の速さに合わせて編集してください。</p>
 <p>スプリントには十分な準備と休息を。呼吸は制限せず、フォームが崩れる前に中止。泳力・混雑・施設ルールを指導者と確認してください。</p>
 <p><a class="link" href="https://www.swimming.org/members/michael-gunning-session-plan/" target="_blank" rel="noopener noreferrer">Swim England｜加速・キック・プルを組み合わせた実例 ↗</a></p>
 <p><a class="link" href="https://www.usms.org/fitness-and-training/articles-and-videos/articles/why-swimmers-should-be-doing-drills" target="_blank" rel="noopener noreferrer">U.S. Masters Swimming｜局面練習から全体泳へ ↗</a></p>
 <p><a class="link" href="https://www.usms.org/fitness-and-training/articles-and-videos/articles/the-secret-to-a-powerful-freestyle" target="_blank" rel="noopener noreferrer">U.S. Masters Swimming｜短いスプリントと休息 ↗</a></p></details></div>`;
}
function sm31filter(e){
 const k=({s31q:"q",s31style:"s",s31max:"max",s31category:"h",s31pool:"pool"})[e.target.id];
 if(!k||!mpUnlocked()||!$("s31results"))return;
 const S=smGet();
 if(k==="pool"){S.cur.c=+e.target.value;if(!smKeep(S)){SMU.msg=NOSAVE}sm31.page=0;swDraw();return}
 sm31[k]=k==="max"?+e.target.value:e.target.value;sm31.page=0;
 $("s31results").innerHTML=sm31results(S.cur);
}
document.addEventListener("change",e=>{if(/^s31(style|max|category|pool)$/.test(e.target.id))sm31filter(e)});
document.addEventListener("input",e=>{if(e.target.id==="s31q")sm31filter(e)});
function sm31presets(m){
 return '<div class="play"><h2>1回分から始める</h2><p class="note">現在のプールで使える構成です。作成中の内容があれば入れ替える前に確認します。</p>'+SMF.map(([name,label,keys],i)=>{
  const b=keys.flatMap(k=>smRow(SMQ.find(q=>q[0]===k),m).b);if(!sm31fits(m,b))return '';
  const o=smSum({...m,b});
  return '<div class="s31sample"><div class="s31line"><b>'+esc(name)+'</b><button class="btn" data-sm="f:'+i+'">使う</button></div>'+yen(o.d)+'m ・ 約'+smMin(o.t)+'<small>'+b.map(x=>SMH[x.h][0]).join(" → ")+'</small></div>';
 }).join('')+'<button class="btn" type="button" data-sm="f:auto">自動メニューから取り込む</button></div>';
}
SMF.push(
 ["初めての連続練習","",["studioup0","studiokick0","studiomain0","studiodown2"]],
 ["片腕から背泳ぎへ","",["studioup3","studiokick7","studiodrill2","studiomain8","studiodown1"]],
 ["クロールの効率","",["studioup4","studiopull3","studiodrill5","studiomain1","studiodown4"]],
 ["平泳ぎの後半","",["studioup10","studiokick2","studiodrill7","studiopre5","studiomain9","studiodown10"]],
 ["後半に備える","",["studioup12","studiokick10","studiopull8","studiopre0","studiomain3","studiodown8"]],
 ["フィニッシュ重視","",["studioup11","studiodrill12","studiopre3","studiosprint6","studiodown0"]],
 ["長い持久と短い刺激","",["studioup13","studiokick13","studiopull12","studiomain16","studiomain18","studiodown8"]],
 ["短水路の速さ","",["studioup8","studiokick3","studiodrill1","studiopre9","studiosprint0","studiodown7"]]
);

const sm39Saved = S => S.a.length ? `<div class="sec"><h2>残したメニュー（${S.a.length}）</h2>${S.a.slice().reverse().map(x => { const o = smSum(x.m); return `<details class="term"><summary>${esc(x.m.t || "名前なし")}<small>${dstr(x.d)}・${yen(o.d)}m・${smMin(o.t)}</small></summary>${smView(x.m)}<div class="btns"><button class="btn main" type="button" data-pool39="${x.id}">チェック表で使う</button><button class="btn" type="button" data-sm="open:${x.id}">ひらいて直す</button><button class="link" type="button" data-sm="adel:${x.id}">消す</button></div></details>`; }).join("")}</div>` : "";
function smHtml() {
  const S = smGet(), m = S.cur, msg = SMU.msg; SMU.msg = ""; if (!m.b[SMU.at]) { SMU.at = SMU.ln = -1; } else if (!m.b[SMU.at].x[SMU.ln]) SMU.ln = -1;
  const L = smLane(m), tabs = [["set","セット"],["full","1回分"],["btn","1行ずつ"],["txt","文字で"]], tab = SMU.at >= 0 ? "btn" : SMU.tab;
  const input = tab === "btn" ? smEditor(m) : tab === "set" ? sm31catalog(m) : tab === "full" ? sm31presets(m)
    : `<div class="play"><h2>いつもの書き方で入れる</h2><label class="fields" for="smTxt"><span>1行に1つ。何行でもOK</span><textarea id="smTxt" rows="5" autocomplete="off" spellcheck="false" placeholder="W-up 400 choice easy&#10;8x50 kick @1:10&#10;10x100 FR des @1:40&#10;4x25 max"></textarea></label><button class="btn main" type="button" data-sm="txt:1">入れる</button><p class="note">例：<b>10x100 FR des @1:40</b>＝100mクロールを10本、だんだん速く、1分40秒ごとに出発。日本語でも読めます（50m 8本 キック）。</p></div>`;
  return window.pool39.entry()+`${msg ? `<div class="sec"><div class="why on"><b>${msg}</b>${SMU.undo ? `<button class="link" type="button" data-sm="undo:1">元にもどす</button>` : ""}</div></div>` : ""}
  <style>
#swBox .s31filters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}
#swBox .s31filters label{display:block;min-width:0;font-size:13px;font-weight:600}
#swBox .s31filters select,#swBox #s31q{display:block;background:var(--bg);border:1px solid var(--line);border-radius:10px;color:var(--ink);width:100%;font:16px system-ui;min-height:44px;padding:6px;box-sizing:border-box}
#swBox .s31line{display:flex;align-items:center;gap:6px;justify-content:space-between;margin:4px 0}
#swBox .s31line button{min-height:44px;flex:none;width:auto;padding:8px 12px}
#swBox .s31sample{padding:12px 0;border-bottom:1px solid var(--line)}
#swBox .s31sample small{display:block;color:var(--sub);font-size:14px}
#swBox .s31sample summary{cursor:pointer;padding:10px 0;font-size:14px}
#swBox :is(#smList,#s31results,#s31editor,#s31actions,#s31settings,#smEd){scroll-margin-top:200px}
#swBox .s31notice[hidden]{display:none}#swBox .s31notice{margin-top:10px;display:flex;justify-content:space-between;gap:5px;flex-wrap:wrap}
</style><div class="sec"><div class="fields"><label for="smT">メニューの名前<input id="smT" maxlength="40" autocomplete="off" value="${esc(m.t)}" placeholder="火曜 スプリント"></label></div>${m.b.length?smHead(m):""}
  <div class="btns" style="margin-top:10px"><button type="button" class="btn main" data-sm="jump31:s31editor" ${m.b.length?"":"hidden"}>セットを追加</button><button type="button" class="chip" data-sm="jump31:s31settings">人数・ペース</button>${m.b.length?'<button type="button" class="chip" data-sm="jump31:s31actions">保存・計時</button>':""}</div>
  <button type="button" class="btn" id="sync57Start">泳力別の合流表　2〜4組の同時スタート ›</button>
  ${!sm31fits(m,m.b)?WARN("プール長に合わない距離があります。各行と個人メドレー・SKPSの区切りを確認してください。"):""}</div>
  <div class="sec" id="smList"${m.b.length?"":" hidden"}>${m.b.length ? smView(m, true) : `<p class="note">まだ空です。下のセットを押すと、ここに並びます。</p>`}</div>
  <div class="sec" id="s31editor"><div class="s31notice" ${m.b.length?"":"hidden"}><b>合計 ${yen(smSum(m).d)}m ・ 約${m.b.length?smMin(smSum(m).t):"0分"}</b><button type="button" class="link" data-sm="jump31:smList">一覧へ</button></div>${msg?'<div class="s31notice" role="status">'+msg+(SMU.undo?'<button type="button" class="link" data-sm="undo:1">元に戻す</button>':"")+'</div>':""}${SMU.at >= 0 ? "" : `<div class="smtabs">${smChips("tab", tabs, SMU.tab)}</div>`}${input}</div>
  <div class="sec" id="s31settings"><div class="play"><h2>人数・コース・ペース</h2><div class="smtwo"><span>人数</span>${smStep("n", m.n + "人", "人数")}<span>コース</span>${smStep("l", m.l + "コース", "コース")}<span>前の人との時差</span>${smStep("g", m.g + "秒", "時差")}<span>100mの目安</span>${smStep("p", swClk(m.p), "目安")}</div>${smPick("c", "プール", [[25, "25m"], [50, "50m"]], m.c)}
  <p>1コースに<b>最大${L.k}人</b>。最後の人は、先頭の${L.late}秒後に出ます。</p>${m.b.length ? (L.bad.length ? WARN(`${L.bad.length}か所で、ぶつかるか間に合わないかもしれません。上の表の注意を見て、コースか間隔を変えてください。`) : `<p class="note">この人数でも、出発は間に合う見こみです。</p>`) : ""}</div></div>
  ${m.b.length ? `<div class="sec" id="s31actions"><div class="btns"><button class="btn main" type="button" data-sm="save:1">このメニューを残す</button><button class="btn" type="button" data-sm="send:1">リンクで送る</button><button class="btn" type="button" data-sm="img:1">画像にする</button><button class="btn" type="button" data-sm="copy:1">文字をコピー</button><button class="btn" type="button" data-sm="deck:1">このまま計る</button><button class="btn" type="button" data-sm="log:1">泳いだ記録にする</button><button class="btn" type="button" data-sm="new:1">新しく作る</button></div><p id="swOut" aria-live="polite"></p><p class="note">リンクは、もらった人がログインなしで見られます。名前やメモに、人の本名や連絡先は書かないでください。</p></div>` : ""}
  <div id="sm39Saved">${sm39Saved(S)}</div>
  ${smWords()}`;
}
const smWords = () => `<div class="sec"><h2>研究で使われたセット</h2>${SMQ.filter(q => q[5].length).map(q => `<div class="reason"><b>${q[1]}</b><p>${q[6]}</p>${q[5].map(k => refLink(R[k])).join("")}</div>`).join("")}<div class="reason"><b>レースペース練習（USRPT）は、まだ研究が少ない</b><p>2019年のまとめでは、条件に合う長期の研究が1つもありませんでした。2024年のまとめでも、条件に合ったのは4本だけです。ほかの練習と組み合わせて使ってください。</p>${refLink(R.usr19)}${refLink(R.usr24)}</div></div>
  <div class="sec"><h2>書き方の辞典</h2>${[["種目", SMS], ["形", SMT], ["強さ", SME], ["変化", SMM], ["区分", SMH]].map(([t, o]) => `<details class="term"><summary>${t}</summary><table class="btable"><tbody>${Object.entries(o).filter(([k]) => k).map(([, v]) => `<tr><th scope="row">${v[0]}</th><td>${v[1]}</td></tr>`).join("")}</tbody></table></details>`).join("")}<p class="note" style="margin-top:12px">論文の印がないセット、出発の間隔、時間の見こみ、種目や強さごとの倍率は、組み方の一例で、論文で決まった数字ではありません。${EACH}息を止める練習は一人でしないでください。</p></div>`;

// ===== もらったメニュー =====
let smGot = null;
function openSwimSet(h) {
  smGot = smUnpack(h.slice(8)); const m = smGot;
  openPage(m ? m.t || "水泳メニュー" : "水泳メニュー", m ? `${m.c}mプール・100m ${swClk(m.p)}の人に合わせた時間です。` : "", m ? `<div class="sec">${smHead(m)}</div><div class="sec">${smView(m)}</div><div class="sec"><div class="btns"><button class="btn main" type="button" data-sm="got:save">自分のメニューに入れる</button><button class="btn" type="button" data-sm="got:copy">文字をコピー</button><button class="btn" type="button" data-sm="got:img">画像にする</button></div><p id="swOut" aria-live="polite"></p></div>${smWords()}` : `<div class="sec"><p class="empty">このリンクは、途中で切れているようです。送った人に、もう一度送ってもらってください。</p><a class="btn" href="#swimmake">自分で作る</a></div>`, h, null, ["#swimmake", "メニュー作りへ"]);
}

// ===== 画像 =====
function smImage(m) {
  const W = 1080, F = '"M PLUS 1p", "Hiragino Sans", "Yu Gothic", sans-serif', o = smSum(m), rows = m.b.reduce((a, b) => a + 1 + b.x.length * 1.15 + (b.z || b.r > 1 ? .6 : 0) + .5, 0), H = Math.min(6000, Math.round(330 + rows * 62 + 90)), c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, W, H); x.fillStyle = "#5ccdf0"; x.fillRect(0, 0, W, 250); x.fillStyle = "#14161a"; x.font = `800 60px ${F}`; x.fillText((m.t || "水泳メニュー").slice(0, 16), 60, 110); x.font = `700 40px ${F}`; x.fillText(`合計 ${yen(o.d)}m　約${smMin(o.t)}　${m.c}mプール`, 60, 190); let y = 330;
  const fit = (t, w) => { while (t.length > 1 && x.measureText(t).width > w) t = t.slice(0, -2) + "…"; return t; };
  m.b.forEach(b => {
    x.fillStyle = "#0b6d92"; x.font = `800 40px ${F}`; x.fillText(SMH[b.h][0], 60, y); x.font = `400 30px ${F}`; x.fillStyle = "#5a636b"; x.textAlign = "right"; x.fillText(`${yen(smDist(b))}m`, W - 60, y); x.textAlign = "left"; y += 60;
    b.x.forEach(l => { x.fillStyle = "#14161a"; x.font = `700 40px ${F}`; const t = smLine(l); x.fillText(t, 90, y); const w = x.measureText(t).width; x.fillStyle = "#454c54"; x.font = `400 32px ${F}`; x.fillText(fit(smSub(l), W - 180 - w), 110 + w, y); y += 70; });
    const n = [b.r > 1 ? `${b.r}回くり返す` : "", b.z ? `終わったら${swClk(b.z)}休む` : ""].filter(Boolean).join("　"); if (n) { x.fillStyle = "#b1421f"; x.font = `700 30px ${F}`; x.fillText(n, 90, y - 8); y += 38; } y += 30;
  });
  x.fillStyle = "#5a636b"; x.font = `700 28px ${F}`; x.fillText("マッスル論文データベース　@muscle.paper", 60, H - 40);
  sheet.innerHTML = `<div class="sheet"><header><b>メニューの画像</b><button class="x" type="button" data-close="1" aria-label="閉じる">×</button></header><p>画像を長押し（パソコンは右クリック）すると、保存したり送ったりできます。</p><img class="cardimg" src="${c.toDataURL("image/png")}" alt="${esc(smText(m).slice(0, 400))}" width="${W}" height="${H}"><button class="btn" type="button" data-close="1">閉じる</button></div>`; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
}
async function smSend(m, b) { const url = `${BASE_URL}#swimset-${smPack(m)}`; if (navigator.share) { try { await navigator.share({ title: m.t || "水泳メニュー", url }); return; } catch (e) { if (e.name === "AbortError") return; } } copyText(url, b); }

// ===== 動き =====
const smRow = (q, m) => ({ h: q[3], b: q[4].map(b => ({ h: q[3], r: b.r, z: b.z, x: b.x.map(([n, d, s, k, e, v, c, w]) => { const x = { n, d, s, k, e, m: v, c: 0, w }, t = smSwim(x, m.p); x.c = c === 0 ? smAuto(x, m.p) : c > -10 ? swUp(t * (1 - c)) : swUp(t - c); if (n === 1 && b.r === 1) x.c = 0; return x; }) })) });
function smFromAuto(p) { const M = swMake(swGet()), s = M.m.s, H = /アップ/, K = /キック/, D = /ドリル|フォーム/, Q = /ダウン/; return M.B.map(b => cleanSm({ b: [{ h: H.test(b.h) ? "up" : Q.test(b.h) ? "down" : K.test(b.h) ? "kick" : D.test(b.h) ? "drill" : "main", r: 1, z: 60, x: [{ n: b.n, d: b.d, s: H.test(b.h) || Q.test(b.h) ? "ch" : s, k: K.test(b.h) ? "k" : D.test(b.h) ? "d" : "s", e: H.test(b.h) || Q.test(b.h) ? "easy" : /全力/.test(b.h + b.w) ? "max" : /速/.test(b.h + b.w) ? "fast" : "mod", c: b.c, w: smStr(b.w, 60) }] }] }).b[0]); }
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || !b.dataset.sm) return; const i = b.dataset.sm.indexOf(":"), k = b.dataset.sm.slice(0, i), v = b.dataset.sm.slice(i + 1), S = smGet(), m = S.cur, U = SMU, x = U.x, sure = l => { if (b.dataset.sure) return true; b.dataset.sure = "1"; b.textContent = l; return false; };
  if (k === "got") { if (!smGot) return; if (v === "copy") copyText(smText(smGot), b); else if (v === "img") smImage(smGot); else { S.a.push({ id: newId(), d: today(), m: smGot }); if (!smKeep(S)) { swSay("swOut", NOSAVE); return; } b.disabled = true; $("swOut").innerHTML = `入れました。<a class="link" href="#swimmake">メニュー作りで見る</a>`; } return; }
  if (!mpUnlocked()) return;
  if(k==="jump31"){if($(v))$(v).scrollIntoView({block:"start"});return}
  if(k==="copy31"){const q=SMQ.find(a=>a[0]===v);if(q)copyText(smText({...m,t:q[1],b:smRow(q,m).b}),b);return}
  if(k==="page31"||k==="reset31"){
   if(k==="page31"){sm31.page=Math.max(0,sm31.page+Number(v));$("s31results").innerHTML=sm31results(m);$("s31results").scrollIntoView({block:"start"})}
   else{Object.assign(sm31,{h:"",s:"",q:"",max:0,page:0});swDraw();$("s31editor").scrollIntoView({block:"start"})}
   return;
  }
  if((k==="f"||k==="open")&&m.b.length&&!S.a.some(z=>JSON.stringify(z.m)===JSON.stringify(m))&&!sure("作成中の内容を置き換える"))return;
  const w = $("smW"); if (w) x.w = w.value.trim().slice(0, 60); let to = "";
  const snap = () => { U.undo = JSON.stringify(m); }, edits = ["put", "ldel", "up", "dn", "cp", "rm", "q", "f", "txt", "new", "open"]; if (edits.includes(k)||/^b[rz][.]/.test(k)) snap();
  if (k === "undo") { const o = U.undo && cleanSm(JSON.parse(U.undo)); if (o) S.cur = o; U.undo = null; U.at = U.ln = -1; }
  else if (k === "tab") U.tab = v;
  else if (k === "o") U.o = U.o === +v ? -1 : +v;
  else if (k === "sec") { U.sec = v; const d = { kick: "k", pull: "p", drill: "d" }[v]; x.k = d || "s"; if (v === "up" || v === "down") { x.e = "easy"; x.s = "ch"; } else if (v === "sprint") x.e = "max"; else if (x.e === "easy") { x.e = "mod"; x.s = "fr"; } x.c = 0; }
  else if (/^x[dnskem]$/.test(k)) { const auto = x.c && x.c === smAuto(x, m.p); x[k[1]] = k === "xd" || k === "xn" ? +v : v; if (auto) x.c = smAuto(x, m.p); }
  else if (k === "xc") x.c = +v;
  else if (k === "xcs") x.c = Math.max(5, (x.c || smAuto(x, m.p)) + 5 * v);
  else if (k === "put") {
    if (U.ln >= 0) { m.b[U.at].x[U.ln] = { ...x }; U.msg = "直しました。"; U.at = U.ln = -1; x.w = ""; }
    else { if (U.at >= 0) {if(m.b[U.at].x.length>=20){U.msg="1ブロックは20行までです。";swDraw();return}m.b[U.at].x.push({ ...x });} else { const l = m.b[m.b.length - 1]; if (l && l.h === U.sec && l.r === 1 && l.x.length < 20) l.x.push({ ...x }); else if (m.b.length < 30) m.b.push({ h: U.sec, r: 1, z: 0, x: [{ ...x }] }); else { U.msg = "これ以上は入りません（30個まで）。"; } } U.msg = U.msg || `${smLine(x)} を入れました。続けて入れられます。`; x.w = ""; }
  }
  else if (k === "line") { const [a, c] = v.split(".").map(Number); if (U.at === a && U.ln === c) { U.at = U.ln = -1; x.w = ""; } else { U.at = a; U.ln = c; U.x = { ...m.b[a].x[c] }; to = "smEd"; } }
  else if (k === "ldel") { m.b[U.at].x.splice(U.ln, 1); if (!m.b[U.at].x.length) m.b.splice(U.at, 1); U.at = U.ln = -1; x.w = ""; U.msg = "1行消しました。"; }
  else if (k === "off") { U.at = U.ln = -1; x.w = ""; }
  else if (k === "add") { U.at = +v; U.ln = -1; x.w = ""; to = "smEd"; }
  else if (k === "up" || k === "dn") { const a = +v, c = a + (k === "up" ? -1 : 1); if (m.b[c]) { [m.b[a], m.b[c]] = [m.b[c], m.b[a]]; U.o = c; } U.at = U.ln = -1; }
  else if(k==="cp"){if(m.b.length>=30)U.msg="30ブロックまでです。";else{m.b.splice(+v+1,0,JSON.parse(JSON.stringify(m.b[+v])));U.at=U.ln=-1;U.msg="複製しました。"}}
  else if (k === "rm") { m.b.splice(+v, 1); U.o = -1; U.at = U.ln = -1; U.msg = "消しました。"; }
  else if (k.startsWith("br.")) { const o = m.b[+k.slice(3)]; o.r = Math.min(20, Math.max(1, o.r + +v)); }
  else if (k.startsWith("bz.")) { const o = m.b[+k.slice(3)]; o.z = Math.min(1800, Math.max(0, o.z + 30 * v)); }
  else if (k === "n") m.n = Math.min(100, Math.max(1, m.n + +v)); else if (k === "l") m.l = Math.min(12, Math.max(1, m.l + +v)); else if (k === "g") m.g = Math.min(30, Math.max(0, m.g + 5 * v)); else if (k === "p") m.p = Math.min(240, Math.max(50, m.p + 5 * v)); else if (k === "c") m.c = +v;
  else if (k === "q") { const q = SMQ.find(z => z[0] === v); if (!q) return; const blocks=smRow(q,m).b;if(m.b.length+blocks.length>30)U.msg="30ブロックまでです。";else{m.b.push(...blocks);U.msg=`「${q[1]}」を追加しました。`}to="s31editor"; }
  else if (k === "f") { if (v === "auto") { m.b = smFromAuto(m.p); m.t = m.t || "自動メニュー"; m.c = +swGet().c; m.p = Math.min(240, Math.max(50, swPace(swGet()))); } else { const f = SMF[+v]; m.b = f[2].flatMap(z => smRow(SMQ.find(q => q[0] === z), m).b); m.t = m.t || f[0]; } U.msg = "1回分のメニューに入れかえました。"; to = "smList"; }
  else if (k === "txt") { const ls = $("smTxt").value.split(/\n/).filter(l => l.trim()), no = []; let n = 0; ls.forEach(l => { const r = smRead(l, m.p); if (!r) { no.push(l.trim().slice(0, 30)); return; } const h = r.h || (n ? m.b[m.b.length - 1].h : "main"), last = m.b[m.b.length - 1]; if (r.r === 1 && n && last.h === h && last.r === 1 && last.x.length<20) last.x.push(r.x); else if(m.b.length<30)m.b.push({h,r:r.r,z:0,x:[r.x]});else{no.push(l.trim().slice(0,30));return}n++; }); S.cur = cleanSm(m); U.msg = `${n}行を入れました。${no.length ? `読めなかった行：${no.map(esc).join("／")}` : ""}`; if (!ls.length) U.msg = "メニューを書いてから押してください。"; }
  else if (k === "new") { if (!S.a.some(z => JSON.stringify(z.m) === JSON.stringify(m)) && !sure("残していません。本当に空にする")) return; S.cur = { ...smBlank(), c: m.c, p: m.p, n: m.n, l: m.l, g: m.g }; U.at = U.ln = -1; }
  else if (k === "open") { const o = S.a.find(z => z.id === v); if (!o) return; S.cur = o.m; U.at = U.ln = -1; U.msg = `「${esc(o.m.t || "名前なし")}」をひらきました。`; to = "swBox"; }
  else if (k === "adel") { if (!sure("本当に消す")) return; S.a = S.a.filter(z => z.id !== v); }
  else if (k === "save") { S.a.push({ id: newId(), d: today(), m: JSON.parse(JSON.stringify(m)) }); S.a = S.a.slice(-80); if (!smKeep(S)) { swSay("swOut", NOSAVE); return; } swDraw(); swSay("swOut", "残しました。下の「残したメニュー」で、いつでもひらけます。"); return; }
  else if (k === "send") { smSend(m, b); return; } else if (k === "img") { smImage(m); return; } else if (k === "copy") { copyText(smText(m), b); return; }
  else if (k === "deck") {
    if(!sm31fits(m,m.b)){swSay("swOut","距離をプール長に合わせてください。");return}
    if(smDeck(m).text.length>6000||m.b.reduce((a,z)=>a+z.r*z.x.reduce((n,x)=>n+x.n,0),0)>300){swSay("swOut","計時は300本・6000文字まで。メニューを分けてください。");return}
    if (smLane(m).k > 1 && m.b.some(q => q.x.some(l => smSec(l, m.p) <= smLane(m).late))) { swSay("swOut", "出発の間隔が、最後の人の時差より短い行があります。コースを増やすか、間隔を長くしてください。"); return; } if(!keep("mp-pool-draft-v1",smDeck(m))){swSay("swOut",NOSAVE);return} const z = document.createElement("button"); z.dataset.pool = "custom"; z.hidden = true; document.body.append(z); z.click(); z.remove(); return; }
  else if (k === "log") { const o = smSum(m); b.disabled = true; if (!saveLogs([...logs(), { id: newId(), d: today(), k: "s", n: "水泳", dist: o.d, t: Math.min(600, Math.max(1, Math.round(o.t / 60))), best: "", m: `自分のメニュー：${m.t || "名前なし"}` }])) { b.disabled = false; swSay("swOut", NOSAVE); return; } markDay(); swSay("swOut", `${yen(o.d)}mを記録しました。`); return; }
  else return;
  if (!smKeep(S)) U.msg = NOSAVE; swDraw(); if (to && $(to)) $(to).scrollIntoView({ block: "start" }); else if (k === "put" || k === "q") { const l = $("smList"); if (l && U.msg) { const t = document.querySelector("#swBox .why.on"); if (t) t.classList.add("smtoast"); } }
});
document.addEventListener("input", e => { if (e.target.id === "smT" && mpUnlocked()) { const S = smGet(); S.cur.t = smStr(e.target.value, 40); smKeep(S); } });

// プールサイド用チェック表。時間で完了にはせず、本人が確認した本数だけを水泳記録にする。
window.pool39=(()=>{
 const KEY='mp-pool-session-39';
 const label=()=>{try{if(sessionStorage.getItem(KEY))return '途中のチェック表を再開'}catch{}return 'プール用チェック表を開く'};
 const entry=()=>'<div class="sec"><button type="button" class="btn main" id="p39Entry" data-pool39 style="width:100%;white-space:normal">'+label()+'</button><p class="note" style="margin-top:6px">自作中・保存済みのメニューを、本数で進める。途中から再開もできます。</p></div>';
 const css='<style>'+
 '#pool39{--dark:#113447;--active:#006c63;box-sizing:border-box;color-scheme:light;max-width:100%;width:min(100%,540px);max-height:96vh;max-height:96dvh;margin:auto;border:none;border-radius:20px;background:#eff5f8;color:var(--dark);padding:0;overflow-y:auto;overscroll-behavior:contain;line-height:1.45;font-size:15px;text-align:left;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}#pool39::backdrop{background:#001d32b8}'+
 '#pool39 *{box-sizing:border-box;min-width:0}#pool39 [hidden]{display:none!important}#pool39 .p39wrap{display:grid;gap:10px;padding:12px}#pool39 :is(h2,h3,p,small){margin:0;font-size:inherit;line-height:1.45;color:inherit}#pool39 h2{font-size:19px}#pool39 h3{font-size:16px}#pool39 p{font-size:14px}#pool39 small{display:block;font-size:13px;color:#486177}'+
 '#pool39 :is(button,select,input){color:inherit;background:#fff;border:1px solid #b6c8d2;padding:7px 10px;margin:0;font:inherit;border-radius:12px;min-height:44px;max-width:100%}#pool39 :is(select,input){display:block;font-size:16px;width:100%}#pool39 label{display:grid;gap:3px;color:inherit;font-size:14px;min-height:42px;margin:0}#pool39 button{font-weight:700;cursor:pointer;line-height:1.4;touch-action:manipulation;white-space:normal}#pool39 button:disabled{opacity:.5;cursor:default}'+
 '#pool39 .panel{display:grid;gap:8px;background:#fff;border:1px solid #dbe6ea;border-radius:16px;padding:12px}#pool39 .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}#pool39 .line{display:flex;align-items:center;justify-content:space-between;gap:7px}#pool39 .line button{flex-shrink:0}#pool39 .pill{border-radius:8px;font-size:13px;font-weight:700;background:#e0f5ed;color:#075e50;padding:4px 9px;white-space:nowrap}#pool39 .main{font-size:17px;background:var(--active);color:white;border:0;min-height:52px;width:100%}#pool39 .dock{display:grid;gap:7px;position:sticky;bottom:0;background:#eff5f8;padding:4px 0 max(4px,env(safe-area-inset-bottom))}'+
 '#pool39 .hero{background:#0b334b;color:#fff;border-radius:17px;padding:14px;display:grid;gap:7px}#pool39 .hero small{color:#c5deea}#pool39 .hero strong{font-size:25px;line-height:1.2;color:#bcffe5;letter-spacing:-.3px}#pool39 .hero .line{align-items:baseline}#pool39 .p39progress{height:10px;overflow:hidden;border-radius:12px;background:#496577;width:100%}#pool39 .p39progress i{display:block;background:#6feac2;height:100%;border-radius:8px}'+
 '#pool39 .task b{font-size:28px;letter-spacing:-.5px;line-height:1.28}#pool39 .task strong{font-size:18px;color:var(--active)}#pool39 .task p{font-size:15px}#pool39 .task i{font-style:normal}#pool39 .task .track{display:flex;gap:5px;margin:3px 0 2px}#pool39 .task .track i{flex:1;height:12px;border-radius:6px;background:#dce7eb}#pool39 .task .track i.on{background:#088c79}#pool39 .task .track i.next{border:2px solid #008374;background:#c8f5ea}#pool39 .rest{background:#fff0cc;color:#66390a;border-radius:12px;padding:8px;font-weight:bold}#pool39 .rest strong{font-size:23px}'+
 '#pool39 .check{display:grid;grid-template-columns:24px 1fr auto;align-items:center;cursor:pointer;gap:6px;border-top:1px solid #dbe6ea;min-height:46px;padding-top:5px}#pool39 .check input{width:21px;height:21px;min-height:0;accent-color:var(--active)}#pool39 .jump{width:100%;font-weight:normal;text-align:left}#pool39 .jump.chosen{border-color:#007966;background:#edfdf7}#pool39 .jump.done{background:#ebf1f5}#pool39 .jump.later{background:#fff3dc}#pool39 summary{cursor:pointer;font-weight:700;padding:6px 0}#pool39 [role=status]{color:#743900;font-weight:600;font-size:14px}#pool39 [role=status]:empty{display:none}'+
 '@media(max-width:360px),(max-height:690px){#pool39 .p39wrap{gap:7px;padding:8px}#pool39 button{padding:6px;font-size:14px}#pool39 .panel,#pool39 .hero{padding:10px;gap:6px}#pool39 .task b{font-size:24px}#pool39 .hero strong{font-size:22px}#pool39 h2{font-size:17px}}'+
 '</style>';
 const btn=(k,t,cl='',off=false)=>'<button type="button" data-p39="'+k+'" class="'+cl+'"'+(off?' disabled':'')+'>'+t+'</button>';
 const field=(k,label,v,min,max)=>'<label>'+label+'<input id="p39'+k+'" type="number" inputmode="numeric" step="1" min="'+min+'" max="'+max+'" value="'+v+'"></label>';
 const total=a=>a.reduce((x,y)=>x+y,0);
 const name=r=>SMH[r.h][1]+(r.loops>1?' '+r.j+'/'+r.loops:'');
 const unit=(m,x)=>m.c*(x.s==='im'||x.k==='skps'?4:1);
 const lineName=r=>SMS[r.x.s][1]+(r.x.k==='s'?'':'・'+SMT[r.x.k][0]);
 const done=r=>r.ds.length===r.q;
 const dist=r=>total(r.ds.slice(0,r.q)),left=r=>total(r.ds.slice(r.q));
 const valid=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const newRows=m=>{
  const rows=[];
  m.b.forEach((b,i)=>{
   for(let j=1;j<=b.r;j++)b.x.forEach((x,k)=>{
    rows.push({h:b.h,i,j,loops:b.r,x,rest:k===b.x.length-1?b.z:0,ds:Array(x.n).fill(x.d),q:0,later:false});
   });
  });
  return rows;
 };
 function check(m){
  if(!m||!m.b.length||!smSum(m).d)return '自作メニューに練習を追加するか、保存済みメニューを選んでください。';
  if(!sm31fits(m,m.b))return 'プール長に合わせて距離を確認してください。個人メドレーとSKPSはプール長の4倍単位です。';
  if(smSum(m).d>50000||total(m.b.map(b=>b.x.length*b.r))>300)return '50,000m・繰り返し込み300行以内になるよう、使うブロックを絞ってください。';
  return '';
 }
 function summary(q){
  const rows=q.rows,sum=f=>total(rows.map(f)),meters=sum(dist),todo=sum(left),hold=sum(r=>r.later?left(r):0);
  const secs=sum(r=>r.later||done(r)?0:total(r.ds.slice(r.q).map(d=>smSec({...r.x,d},q.m.p)))+r.rest);
  return {meters,todo,all:meters+todo,hold,secs,n:sum(r=>r.q),rem:sum(r=>r.ds.length-r.q),pct:Math.floor(100*meters/(meters+todo))};
 }
 function restore(){
  try{
   const a=JSON.parse(sessionStorage.getItem(KEY)),m=cleanSm(a?.m);
   if(!a||check(m)||!valid(a.day,18000,today())||!/^[a-z0-9]{6,20}$/.test(a.id)||!/^[a-z0-9]{6,20}$/.test(a.leftId))return null;
   const rows=newRows(m);
   if(!Array.isArray(a.rows)||a.rows.length!==rows.length||!valid(a.pos,0,rows.length-1))return null;
   for(const [i,r] of rows.entries()){
    const v=a.rows[i],u=unit(m,r.x);
    if(!v||!Array.isArray(v.ds)||!valid(v.ds.length,1,100)||!valid(v.q,0,v.ds.length)||!v.ds.every(d=>valid(d,u,5000)&&d%u===0))return null;
    r.ds=v.ds;r.q=v.q;r.later=!!v.later&&!done(r);
   }
   const q={m,rows,id:a.id,leftId:a.leftId,day:a.day,pos:a.pos,min:smStr(a.min||'',5),memo:smStr(a.memo||'',96),saved:false,carried:false};
   if(summary(q).all>50000||logs().some(x=>x.id===q.id)||smGet().a.some(x=>x.id===q.leftId))return null;
   return q;
  }catch{return null}
 }
 const compact=q=>q.rows.map(r=>({ds:r.ds.slice(),q:r.q,later:r.later}));
 const keyOk=()=>typeof mpUnlocked==='function'&&mpUnlocked();
 function open(id=''){
  if(!keyOk()||document.getElementById('pool39'))return;
  const dlg=document.createElement('dialog');dlg.id='pool39';dlg.setAttribute('aria-label','プール用チェック表');
  dlg.innerHTML=css+'<div class="p39wrap"></div>';document.body.append(dlg);
  const el=k=>dlg.querySelector('#p39'+k),box=dlg.querySelector('.p39wrap');
  const show=h=>{box.innerHTML=h;dlg.scrollTop=0};
  const say=s=>{if(el('Msg'))el('Msg').textContent=s};
  const top=t=>'<div class="line"><h2>'+t+'</h2>'+btn('close','閉じる')+'</div>';
  const status='<div id="p39Msg" role="status"></div>';
  let q=restore(),stage='',menu=null,include=[],undo=[],gap=0,restTimer=0,until=0,warning='',navDirty=false;
  const locked=()=>q.saved||q.carried;
  const sources=smGet(),menus=[{m:sources.cur,id:'now'},...sources.a.slice().reverse()];
  let pick=menus.find(x=>x.id===id)||menus.find(x=>smSum(x.m).d>0)||menus[0];
  function stash(){
   if(!q||locked())return;
   try{
    sessionStorage.setItem(KEY,JSON.stringify({...q,rows:compact(q)}));warning='';
   }catch{warning='このタブに一時保存できません。画面を閉じる前に集計してください。'}
  }
  function forget(){try{sessionStorage.removeItem(KEY)}catch{}}
  function choose(){
   stage='choose';
   menu=cleanSm(pick.m);include=menu.b.map(b=>!!b.x.length);
   show(top('プール用チェック表')+
    '<div class="panel"><label>練習を選ぶ<select id="p39Source">'+menus.map(s=>'<option value="'+s.id+'"'+(pick===s?' selected':'')+'>'+(s.id==='now'?'自作中':dstr(s.d))+' ・ '+esc(s.m.t||'名前なし')+' （'+yen(smSum(s.m).d)+'m）</option>').join('')+'</select></label>'+
    '<small>練習用のコピーを使います。自作中・保存済みのメニューには書き込みません。</small></div>'+
    '<div id="p39Total"></div>'+
    (menu.b.length?'<div class="panel"><div class="line"><h3>今日泳ぐところ</h3><div>'+btn('all','全て')+' '+btn('main','メイン', '',!menu.b.some(b=>b.h==='main'))+'</div></div>'+
      menu.b.map((b,i)=>'<label class="check"><input type="checkbox" data-p39block="'+i+'"'+(b.x.length?' checked':' disabled')+'><span><b>'+SMH[b.h][1]+(b.r>1?' × '+b.r:'')+'</b><small>'+b.x.map(x=>esc(smLine(x))).join(' ／ ')+'</small></span><b>'+yen(smDist(b))+'m</b></label>').join('')+'</div>':'')+
    '<div class="dock">'+status+btn('begin','チェック表を使う','main')+'<small>進み具合はこのタブだけに一時保存。水のかからない場所で、止まって操作してください。</small></div>');
   preview();
  }
  const picked=()=>({...menu,b:menu.b.filter((_,i)=>include[i])});
  function preview(){
   const m=picked(),o=smSum(m),bad=check(m);
   el('Total').innerHTML='<div class="hero"><div class="line"><strong>'+yen(o.d)+' m</strong><b>'+m.c+'mプール</b></div><small>'+m.b.length+'ブロック ・ '+total(m.b.map(b=>b.r*total(b.x.map(x=>x.n))))+'本 ・ 予定 '+swClk(o.t)+'（分:秒）</small></div>';
   say(!m.b.length&&menu.b.length?'今日泳ぐところを選択してください。':bad);
   dlg.querySelector('[data-p39="begin"]').disabled=!!bad;
  }
  function begin(){
   const m=picked(),bad=check(m);if(bad){say(bad);return}
   q={m,rows:newRows(m),id:newId(),leftId:newId(),day:today(),pos:0,min:'',memo:'',saved:false,carried:false};
   undo=[];gap=0;stash();live();
  }
  function progress(){
   const s=summary(q);
   return '<div class="hero"><div class="line"><strong>'+yen(s.meters)+' m</strong><span>／ '+yen(s.all)+'m　'+s.pct+'%</span></div><div class="p39progress" role="progressbar" aria-label="距離" aria-valuenow="'+s.pct+'"><i style="width:'+s.pct+'%"></i></div><div class="line"><b>残り '+yen(s.todo)+'m ・ '+s.rem+'本</b><small>'+(s.hold?'保留 '+yen(s.hold)+'m':'済 '+s.n+'本')+'</small></div><small>残りの予定 '+swClk(s.secs)+'（分:秒・休み込み'+(s.hold?'・保留を除く':'')+'）</small></div>';
  }

  const nextIndex=()=>{
   for(let j=1;j<=q.rows.length;j++){
    const i=(j+q.pos)%q.rows.length,r=q.rows[i];
    if(!r.later&&!done(r))return i;
   }
   return -1;
  };
  function stop(){clearInterval(restTimer);restTimer=0;until=0}
  function rest(seconds){
   stop();until=performance.now()+seconds*1000;
   el('Rest').hidden=false;el('RestBtn').hidden=true;
   function tick(){
    if(document.hidden||stage!=='live'||!keyOk()){stop();return}
    const left=Math.ceil((until-performance.now())/1000);
    el('RestTime').textContent=left>0?swClk(left):'終了';
    if(left<=0)stop();
   }
   restTimer=setInterval(tick,180);tick();
  }
  function live(){
   stop();stage='live';
   const r=q.rows[q.pos],d=r.ds[r.q],x=r.x,n=r.ds.length,j=nextIndex(),next=q.rows[j];
   if(done(r)||r.later){if(j<0)return review();q.pos=j;live();return}
   const mode=x.m==='hypo'?'呼吸を制限しない':x.m==='alt'?r.q%2?'楽に泳ぐ番':'速い1本の番':SMM[x.m][1];
   const extra=[SME[x.e][1],mode].filter(Boolean).join(' ・ ');
   const buttons=[15,30,60];if(gap&&!buttons.includes(gap))buttons.unshift(gap);
   const dots=n<=20?'<div class="track" aria-hidden="true">'+r.ds.map((_,i)=>'<i class="'+(i<r.q?'on':i===r.q?'next':'')+'"></i>').join('')+'</div>':'';
   show(top('泳いだらタップ')+progress()+
    '<div class="panel task"><div class="line"><span class="pill">'+name(r)+'</span><strong>'+(r.q+1)+' / '+n+'本目</strong></div>'+
    '<b>'+d+'m　'+lineName(r)+'</b>'+dots+
    '<p>'+esc(extra)+'</p>'+(x.w?'<p>'+esc(x.w)+'</p>':'')+
    '<small>'+q.m.c+'m × '+d/q.m.c+'回 ・ 出発目安 '+swClk(smSec({...x,d},q.m.p))+(r.rest?' ・ 行の後 '+swClk(r.rest)+'休み':'')+'</small>'+
    '<small>'+(j<0||j===q.pos?'次の行なし':('次の行　'+name(next)+' ・ '+(next.ds.length-next.q)+'本 '+left(next)+'m '+lineName(next)))+'</small></div>'+
    '<div id="p39RestBtn">'+(gap?'<small>前の行の休憩目安　'+swClk(gap)+'</small>':'')+'<div class="line"><small>休憩</small>'+buttons.map(s=>btn('rest'+s,s>99?swClk(s):s+'秒')).join('')+'</div></div>'+
    '<div class="line rest" id="p39Rest" hidden><span>休憩 <strong id="p39RestTime"></strong></span>'+btn('extend','＋10秒')+btn('off','止める')+'</div>'+
    '<div class="grid">'+btn('list','行を選ぶ・保留')+btn('edit','本数・距離を直す')+'</div>'+
    '<div class="dock">'+status+btn('one','＋1本　'+d+'m 泳いだ','main')+'<div class="grid">'+btn('undo','取り消す','',!undo.length)+btn('fill','この行を完了','',n-r.q<=1)+btn('hold','あとで泳ぐ')+btn('review','ここまでを集計')+'</div></div>');
   say(warning);
  }
  function remember(){
   undo.push({rows:compact(q),pos:q.pos});if(undo.length>20)undo.shift();
  }
  function commit(){
   const r=q.rows[q.pos],i=nextIndex();
   gap=done(r)&&i>=0?r.rest:0;
   if((done(r)||r.later)&&i>=0)q.pos=i;
   stash();
   if(i<0)review();else live();
  }
  function reverse(){
   const prev=undo.pop();if(!prev)return;gap=0;
   q.rows.forEach((r,i)=>Object.assign(r,prev.rows[i]));q.pos=prev.pos;
   stash();live();
  }
  function list(){
   stop();stage='list';
   show(top('泳ぐ行を選ぶ')+progress()+'<small>保留や完了した行も選び直せます。元の順番は変わりません。</small>'+
    q.rows.map((r,i)=>btn('go'+i,'<div class="line"><b>'+(i+1)+'　'+name(r)+'</b><span class="pill">'+(done(r)?'完了':r.later?'保留':i===q.pos?'現在':'残り '+left(r)+'m')+'</span></div><small>'+lineName(r)+' ・ '+r.q+'/'+r.ds.length+'本済 ・ '+dist(r)+'m</small>','jump'+(done(r)?' done':r.later?' later':q.pos===i?' chosen':''))).join('')+
    '<div class="dock"><div class="grid">'+btn('back','練習へ')+btn('review','集計へ')+'</div></div>');
  }
  function edit(){
   stop();stage='edit';
   const r=q.rows[q.pos],u=unit(q.m,r.x),d=r.ds[r.q]||r.ds.at(-1);
   show(top('この行を直す')+'<div class="panel"><h3>'+name(r)+' ・ '+lineName(r)+'</h3><p>泳いだ分　'+r.q+'本・'+dist(r)+'m</p>'+
    '<small>完了分の距離は変えず、これから泳ぐ本数と距離を変更します。</small><div class="grid">'+field('Remain','あと何本',r.ds.length-r.q,r.q?0:1,100-r.q)+field('Distance','1本の距離（m）',d,u,5000)+'</div>'+
    '<small>距離は'+u+'m単位。完了分を含めて100本まで。</small><div id="p39Calc"></div>'+btn('adjust','残りを変更','main')+'</div>'+
    (r.q?'<div class="panel"><h3>数え間違いを直す</h3>'+field('Done','泳いだ本数に戻す',r.q,0,r.q)+'<small>戻した分は、同じ距離で未完了になります。</small>'+btn('revert','本数を戻す')+'</div>':'')+
    (!done(r)?'<div class="panel"><h3>今の1本だけ距離が違ったら</h3>'+field('Actual','実際に泳いだ距離（m）',d,u,5000)+btn('actual','この距離で1本完了')+'</div>':'')+
    '<div class="dock">'+status+btn('back','変更せず戻る')+'</div>');
   calc();
  }
  function calc(){
   const r=q.rows[q.pos],a=el('Remain').valueAsNumber,d=el('Distance').valueAsNumber,u=unit(q.m,r.x);
   const bad=!valid(a,r.q?0:1,100-r.q)||a&&(!valid(d,u,5000)||d%u);
   const sum=summary(q).all-left(r)+(a?a*d:0);
   el('Calc').textContent=bad?'本数と距離を確認してください。':sum>50000?'全体が50,000mを超えます。':'変更後　この行 '+yen(dist(r)+(a?a*d:0))+'m ・ 全体 '+yen(sum)+'m';
   const b=dlg.querySelector('[data-p39="adjust"]');b.disabled=!!bad||sum>50000;return !b.disabled;
  }
  function adjust(k){
   const r=q.rows[q.pos],u=unit(q.m,r.x);
   if(k==='adjust'){
    if(!calc())return;
    const a=el('Remain').valueAsNumber,d=el('Distance').valueAsNumber;
    remember();r.ds=r.ds.slice(0,r.q).concat(Array(a).fill(d));
   }else if(k==='revert'){
    const n=el('Done').valueAsNumber;
    if(!valid(n,0,r.q)){say('0〜'+r.q+'本の範囲で入力してください。');return}
    remember();r.q=n;
   }else{
    const d=el('Actual').valueAsNumber;
    if(!valid(d,u,5000)||d%u||summary(q).all-r.ds[r.q]+d>50000){say(u+'m単位で、合計50,000m以内にしてください。');return}
    remember();r.ds[r.q++]=d;
   }
   r.later=false;commit();
  }
  const title=()=>q.m.t||'自作メニュー';
  function resume(){
   stage='resume';show(top('途中のチェック表')+progress()+'<div class="panel"><h3>'+esc(title())+'</h3><small>'+dstr(q.day)+' ・ '+q.m.c+'mプール</small>'+
    btn('back','続きから再開','main')+btn('review','ここまでを集計')+btn('clear','破棄して新しい練習へ')+'</div><small>このタブだけに一時保存しています。タブを閉じる前に、泳いだ分を記録してください。</small>');
  }
  function leftMenu(){
   const blocks=[];
   for(const r of q.rows){
    if(done(r))continue;
    const last=blocks.at(-1);
    if(!last||last.i!==r.i||last.j!==r.j)blocks.push({i:r.i,j:r.j,h:r.h,r:1,z:q.m.b[r.i].z,x:[]});
    const ds=r.ds.slice(r.q);
    for(const d of ds){
     const xs=blocks.at(-1).x,prev=xs.at(-1);
     if(prev&&prev.ref===r&&prev.d===d)prev.n++;
     else xs.push({...r.x,ref:r,d,n:1});
    }
   }
   if(blocks.length>30||blocks.some(b=>b.x.length>20))return null;
   return cleanSm({...q.m,t:'残り・'+title(),b:blocks});
  }
  function carry(){
   const m=leftMenu(),S=smGet();
   if(!m||check(m)||q.carried||smSum(m).d!==summary(q).todo){say('残りをそのまま保存できません。内訳をコピーしてください。');return}
   if(S.a.length>=80){say('保存は80件までです。元のメニューは消していません。');return}
   if(S.a.some(x=>x.id===q.leftId)){say('この練習の残りは保存済みです。');return}
   S.a.push({id:q.leftId,d:today(),m});
   if(!smKeep(S)){say(NOSAVE);return}
   q.carried=true;navDirty=true;forget();review('未実施の '+yen(smSum(m).d)+'mを別メニューに保存しました。');
  }

  function review(message=''){
   stop();stage='review';
   const s=summary(q),plan=smSum(q.m).d,bins={};
   q.rows.forEach(r=>{bins[r.h]=(bins[r.h]||0)+dist(r)});
   show(top('練習の振り返り')+progress()+
    '<div class="panel"><div class="line"><h3>'+esc(title())+'</h3><span class="pill">'+dstr(q.day)+'</span></div>'+
    '<p>開始時 '+yen(plan)+'m'+(s.all!==plan?' → 変更後 '+yen(s.all)+'m':'')+' ・ 泳いだのは '+s.n+'本</p>'+
    Object.entries(bins).filter(([,d])=>d).map(([h,d])=>'<div class="line"><small>'+SMH[h][1]+'</small><b>'+yen(d)+'m</b></div>').join('')+
    '<details><summary>行ごとの実績</summary>'+q.rows.map(r=>'<div style="padding:6px 0"><b>'+name(r)+' ・ '+lineName(r)+'</b><small>'+r.q+'/'+r.ds.length+'本 ・ '+dist(r)+'m済'+(r.later?' ・ 保留中':'')+'</small></div>').join('')+'</details>'+
    btn('copy','完了・残りの内訳をコピー')+'</div>'+
    (!locked()?'<div class="grid">'+btn('list','見直す・続ける')+btn('undo','取り消す','',!undo.length)+'</div>':'')+
    (q.saved?'<div class="panel"><b>水泳の記録に '+yen(s.meters)+'m 保存済み</b></div>':s.meters?
    '<div class="panel">'+field('Minutes','練習した時間（分・任意）',esc(q.min),1,600)+'<label>今日のメモ（任意）<input type="text" id="p39Memo" maxlength="96" value="'+esc(q.memo)+'" placeholder="次回に覚えておきたいこと"></label><small>時間は実際の分数を入力。空欄なら時間は記録しません。</small>'+btn('save',yen(s.meters)+'m を水泳に記録','main')+'</div>':'<small>泳いだ本数が0本のため、記録は作りません。</small>')+
    (s.todo?'<div class="panel">'+(q.carried?'<b>残りを別メニューに保存済み</b>':btn('carry','残り '+yen(s.todo)+'m を別メニューに保存')+'<small>保留分も含みます。元の自作・保存済みの練習は変えません。</small>')+'</div>':'')+
    (locked()?'':'<small>記録または残りメニューを保存すると、ここでの本数変更は終了します。保存前ならこのタブ内で再開できます。</small>')+
    (locked()?'':btn('clear','このチェック表を破棄'))+'<div class="dock">'+status+'</div>');
   say(message||warning);
  }
  function save(){
   const s=summary(q),a=logs(),min=el('Minutes');
   if(!s.meters||q.saved)return;
   if(min.validity.badInput||min.value&&!valid(min.valueAsNumber,1,600)){say('練習時間は1〜600分の整数、または空欄にしてください。');return}
   if(a.some(x=>x.id===q.id)){say('この練習は保存済みです。');return}
   const memo=('チェック表　'+title()+'　'+s.n+'本・'+s.meters+' / '+s.all+'m　'+q.memo.trim()).trim();
   const l={id:q.id,d:q.day,k:'s',n:'水泳',dist:s.meters,t:+min.value||0,best:'',m:memo};
   if(!saveLogs([...a,l])){say(NOSAVE);return}
   q.saved=true;forget();markDay();review('泳いだ距離を記録しました。');
  }
  function copy(b){
   const s=summary(q);
   const rows=q.rows.map(r=>name(r)+' '+lineName(r)+'　'+r.q+'/'+r.ds.length+'本　済 '+dist(r)+'m　残り '+left(r)+'m'+(r.later?'（保留）':''));
   copyText([title()+'　'+dstr(q.day),'完了 '+s.meters+'m ／ 残り '+s.todo+'m',...rows].join('\n'),b);
  }
  function close(force=false){
   if(!force&&q&&!q.saved&&(warning||q.carried&&summary(q).meters)&&!confirm('未保存の泳いだ距離が消えます。閉じますか？'))return;
   stop();dlg.close();cleanup();
  }
  function cleanup(){
   if(stage==='closed')return;
   stage='closed';stop();document.removeEventListener('visibilitychange',hidden);
   window.removeEventListener('hashchange',leave);window.removeEventListener('pagehide',leave);window.removeEventListener('focus',visible);
   dlg.remove();
   document.dispatchEvent(new Event('pool39closed'));
   if(swAt==='swimmake'&&location.hash==='#swimmake'){
    if(!keyOk()){swDraw();return}
    if(navDirty&&$('sm39Saved'))$('sm39Saved').innerHTML=sm39Saved(smGet());
    if($('p39Entry'))$('p39Entry').textContent=label();
   }
  }
  function leave(){close(true)}
  function visible(){if(!keyOk())close(true)}
  function hidden(){
   if(document.hidden){if(restTimer){stop();if(stage==='live'){live();say('画面が隠れたため休憩時計を止めました。')}}}
   else visible();
  }
  document.addEventListener('visibilitychange',hidden);window.addEventListener('hashchange',leave);
  window.addEventListener('pagehide',leave);window.addEventListener('focus',visible);
  dlg.addEventListener('close',cleanup);dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
  dlg.addEventListener('change',e=>{
   if(!keyOk()){leave();return}
   const f=e.target;
   if(stage==='choose'&&f===el('Source')){pick=menus.find(x=>x.id===f.value);choose()}
   else if(stage==='choose'&&f.hasAttribute('data-p39block')){include[+f.dataset.p39block]=f.checked;preview()}
  });
  dlg.addEventListener('input',e=>{
   if(!keyOk()){leave();return}
   if(stage==='edit')calc();
   if(stage==='review'&&!q.saved){if(e.target===el('Minutes'))q.min=e.target.value;if(e.target===el('Memo'))q.memo=e.target.value;stash()}
  });
  dlg.addEventListener('click',e=>{
   const b=e.target.closest('[data-p39]');if(!b||b.disabled)return;
   if(!keyOk()){leave();return}
   const k=b.dataset.p39;
   if(k==='close'){close();return}
   if(stage==='choose'){
    if(k==='begin'){begin();return}
    if(k==='all'||k==='main'){
     dlg.querySelectorAll('[data-p39block]').forEach((x,i)=>{include[i]=x.checked=!x.disabled&&(k==='all'||menu.b[i].h==='main')});preview();
    }
    return;
   }
   if(k==='clear'){
    if(!confirm('このチェック表と未保存の実績を破棄しますか？ 元のメニューは残ります。'))return;
    forget();q=null;undo=[];warning='';choose();return;
   }
   if(k==='review'){review();return}
   if(stage==='review'){
    if(k==='save'){save();return}
    if(k==='carry'&&!q.carried){carry();return}
    if(k==='copy'){copy(b);return}
   }
   if(locked())return;
   if(k==='undo'){reverse();return}
   if(k==='list'){list();return}
   if(k==='back'){live();return}
   if(stage==='list'&&/^go\d+$/.test(k)){
    const index=+k.slice(2),r=q.rows[index];if(!r)return;
    if(r.later){remember();r.later=false}
    gap=0;q.pos=index;stash();if(done(r))edit();else live();return;
   }
   if(stage==='edit'&&['actual','adjust','revert'].includes(k)){adjust(k);return}
   if(stage!=='live')return;
   if(k==='edit'){edit();return}
   if(/^rest\d+$/.test(k)){rest(+k.slice(4));return}
   if(k==='extend'){rest(Math.ceil(Math.max(0,until-performance.now())/1000)+10);return}
   if(k==='off'){live();return}
   const r=q.rows[q.pos];
   if(k==='one'||k==='fill'||k==='hold'){
    if(k==='fill'&&!confirm('この行の残り '+(r.ds.length-r.q)+'本（'+left(r)+'m）をすべて完了にしますか？'))return;
    remember();
    if(k==='hold')r.later=true;
    else if(k==='one')r.q++;else r.q=r.ds.length;
    commit();
   }
  });
  if(q)resume();else choose();
  dlg.showModal();
 }
 document.addEventListener('click',e=>{const b=e.target.closest('[data-pool39]');if(b)open(b.dataset.pool39)});
 function pending(){
  if(!keyOk())return null;
  const q=restore();if(!q)return null;
  const {meters,todo}=summary(q);return {meters,todo};
 }
 return {entry,open,pending};
})();

// 同じ自作メニューを別々のコースで進める。人数・時差・組ごとのペースと合流の予定は画面内だけ。
window.sync57=(()=>{
 const abc='ABCD';
 const btn=(k,t,c='',off=false)=>'<button type="button" data-sync57="'+k+'" class="'+c+'"'+(off?' disabled':'')+'>'+t+'</button>';
 const field=(id,label,v)=>'<label>'+label+'<input id="s57'+id+'" autocomplete="off" type="text" inputmode="numeric" maxlength="5" value="'+esc(String(v))+'"></label>';
 const opt=(v,label,s)=>'<option value="'+v+'" '+(s?'selected':'')+'>'+esc(label)+'</option>';
 const check=(id,label,v)=>'<label class="c57"><input type="checkbox" id="s57'+id+'" '+(v?'checked':'')+'>'+label+'</label>';
 const pair=(a,b)=>'<div class="pair57">'+a+b+'</div>';
 const bar=(a,b)=>'<div class="line57"><span>'+a+'</span><b>'+b+'</b></div>';
 const zero=n=>String(n).padStart(2,'0');
 const duration=t=>(t<0?'−':'')+(Math.abs(t)>=3600?Math.floor(Math.abs(t)/3600)+':'+zero(Math.floor(Math.abs(t)%3600/60)):Math.floor(Math.abs(t)/60))+':'+zero(Math.abs(t)%60);
 const wall=t=>(t>=172800?Math.floor(t/86400)+'日後 ':t>=86400?'翌 ':'')+zero(Math.floor(t%86400/3600))+':'+zero(Math.floor(t%3600/60))+':'+zero(t%60);
 const sample=()=>cleanSm({t:'操作例 ・ 2組の合同練習',p:80,n:8,l:2,g:5,c:25,b:[
  {h:'up',r:1,z:30,x:[{n:4,d:50,s:'fr',k:'s',e:'smooth'}]},
  {h:'main',r:2,z:45,x:[{n:6,d:100,s:'fr',k:'s',e:'mod'},{n:4,d:50,s:'ch',k:'s',e:'easy'}]},
  {h:'down',r:1,z:0,x:[{n:2,d:50,s:'ch',k:'s',e:'easy'}]}
 ]});
 const keepBlock=b=>b.h==='up'||b.h==='down';
 const sync=(m,cfg,adapt)=>{
  let elapsed=0,side=0,changes=0,extensions=0;
  const events=[],stats=cfg.groups.map(g=>({d:0,wait:0,cut:0})),starts=[];
  for(const [i,b] of m.b.entries()){
   if(!b.x.length)continue;
   starts.push({i,from:elapsed,index:events.length});
   for(let rep=0;rep<b.r;rep++)for(const [j,x] of b.x.entries()){
    const window=x.n*smSec(x,m.p);
    const fixed=cfg.locks[i]||!!x.m||!!x.w;
    const groups=cfg.groups.map((g,k)=>{
     const cycle=x.c&&cfg.pad?Math.max(x.c,smAuto(x,g.p)):smSec(x,g.p);
     if(x.c&&cycle>x.c)extensions++;
     let count=x.n;
     if(adapt&&!fixed){
      // 同じ壁で合流。奇数本の長さなら、本数を偶数ずつ減らす。
      const by=x.d/m.c%2?2:1;
      while(count>by&&count*cycle+g.tail>window)count-=by;
     }
     const span=count*cycle+g.tail;
     stats[k].d+=count*x.d;stats[k].cut+=x.n-count;
     return {cycle,count,span,wait:0}
    });
    const roundEnd=j===b.x.length-1,rest=roundEnd?b.z:0;
    const span=Math.max(...groups.map(g=>g.span));
    if(groups.some(g=>g.count!==x.n))changes++;
    groups.forEach((g,k)=>{g.wait=span-g.span;stats[k].wait+=g.wait});
    const endSide=(side+x.d/m.c*x.n)%2;
    events.push({i,j,rep,x,groups,side,endSide,from:elapsed,to:elapsed+span,rest,fixed});
    side=endSide;elapsed+=span+rest;
   }
   starts.at(-1).to=elapsed
  }
  return {elapsed,events,stats,starts,changes,extensions}
 };
 function open(){
  if(!mpUnlocked()){
   if(location.hash!=='#swimmake')location.hash='swimmake';
   return
  }
  if(document.querySelector('dialog[open]'))return;
  const dlg=localPane35('sync57','泳力別の合流表');if(!dlg)return;
  const {root,el,close}=dlg,q=k=>dlg.q('s57'+k);
  const source=smGet(),menus=[{m:source.cur,n:'作成中'},...source.a.slice().reverse().map(x=>({m:x.m,n:'保存 '+(x.d>=18000&&x.d<=40000?isoOf(x.d):'')}))].filter(x=>x.m?.b.some(b=>b.x.length));
  menus.push({m:sample(),n:'架空'});
  let ix=0,m,count=2,gs=[],locks=[],start='',pad=false,adapt=false,config,plan,fixed,short,stage='setup',cursor=0,filter=-1,delay=new Map(),dirty=false;
  const guard=()=>{if(!el.open)return false;if(mpUnlocked())return true;close();return false};
  const recheck=()=>guard();
  window.addEventListener('focus',recheck);window.addEventListener('storage',recheck);document.addEventListener('visibilitychange',recheck);
  el.addEventListener('close',()=>{window.removeEventListener('focus',recheck);window.removeEventListener('storage',recheck);document.removeEventListener('visibilitychange',recheck)},{once:true});
  const discard=()=>!dirty||confirm('合流表の設定と進行を破棄しますか？ 元のメニューは変わりません。');
  el.querySelector('[data-close35]').onclick=()=>{if(discard())close()};
  el.oncancel=e=>{if(!discard())e.preventDefault()};
  const demo=()=>ix===menus.length-1;
  let firstLane=1;
  const lanesFor=i=>{
   const n=firstLane+gs.slice(0,i).reduce((a,g)=>a+g.l,0);
   return n+(gs[i].l>1?'〜'+(n+gs[i].l-1):'')+'コース'
  };
  const say=t=>{const s=q('Error');if(s){s.textContent=t;s.scrollIntoView({block:'nearest'})}};
  const error='<div id="s57Error" class="notice35" role="status"></div>';
  const title=()=>esc(m.t||'無題の練習')+' ・ '+m.c+'m';
  const wallSide=x=>x?'反対側':'開始側';
  function divide(){
   const n=Math.max(count,m.n),l=Math.min(n,Math.max(count,m.l));
   const share=(v,i)=>Math.floor(v/count)+Number(i<v%count);
   gs=Array.from({length:count},(_,i)=>({n:share(n,i),l:share(l,i),g:m.g,p:demo()?80+i*15:m.p}))
  }
  function select(i){
   ix=i;m=menus[i].m;count=2;divide();locks=m.b.map(keepBlock);
   dirty=false;pad=false;adapt=false;delay.clear();cursor=0;filter=-1;setup()
  }
  function setup(){
   stage='setup';
   const orig=smSum(m);
   root.innerHTML='<label>元のメニュー<select id="s57Menu">'+menus.map((a,i)=>opt(i,a.n+' ・ '+(a.m.t||'無題')+' ・ '+smSum(a.m).d+'m',i===ix)).join('')+'</select></label>'+
    '<div class="ink57"><small>'+title()+'</small><b>元の設定　'+m.n+'人 ／ '+m.l+'コース</b><small>1人 '+orig.d+'m ・ '+duration(orig.t)+'（時差なし）</small></div>'+
    (demo()?'<small>操作例は架空の設定です。自作メニューに行を追加すると同じ手順で試せます。</small>':'')+
    pair('<label>別々のコースで<select id="s57Count">'+[2,3,4].map(n=>opt(n,n+'組',count===n)).join('')+'</select></label>','<label>開始時刻（任意）<input type="time" id="s57Time" value="'+start+'"></label>')+
    '<small>組ごとに100mの目安を秒で入力。前の人との時差は1コース内の秒数です。合計100人・12コースまで。</small>'+
    '<div id="s57Groups">'+gs.map((g,i)=>'<section class="box57"><div class="line57"><b>'+abc[i]+'組</b><small id="s57Note'+i+'"></small></div><div class="cols57">'+field('p'+i,'100m秒',g.p)+field('n'+i,'人数',g.n)+field('l'+i,'コース',g.l)+field('g'+i,'時差秒',g.g)+'</div></section>').join('')+'</div>'+
    '<small id="s57Totals"></small><details><summary>使うコースの番号を変更</summary><label>最初の番号<select id="s57First">'+Array.from({length:12},(_,i)=>opt(i+1,(i+1)+'コースから',firstLane===i+1)).join('')+'</select></label><small>連続する番号で割り振ります。12コースまでです。</small></details>'+
    '<label>合流の合わせ方<select id="s57Policy">'+opt('same','全組で元と同じ本数',!adapt)+opt('fit','行の時間に近づくよう本数を減らす',adapt)+'</select></label>'+
    '<details id="s57Locked"><summary>本数を減らさない区分を選ぶ</summary><small>調整案でも変化やメモのある行はそのままです。1本の距離と出発する壁を守ります。</small>'+
    m.b.map((b,i)=>b.x.length?check('lock'+i,(i+1)+'　'+SMH[b.h][1]+'　'+smDist(b)+'m',locks[i]):'').join('')+'</details>'+
    (m.b.some(b=>b.x.some(x=>x.c))?check('Pad','指定サークルは各組の自動計算より短い場合だけ延ばす',pad):'')+
    error+btn('build','合流表を作る','primary35')+
    '<small>元のメニューは上書きしません。設定と進行はこの画面を閉じるまで有効です。タイマーや音は開始しません。</small>';
   totals();el.scrollTop=0
  }
  function readGroups(){
   const read=(i,k)=>q(k+i).value.normalize('NFKC').trim();
   return gs.map((g,i)=>{
    const out={};
    for(const [k,min,max,n] of [['p',50,240,'100mの目安'],['n',1,100,'人数'],['l',1,12,'コース数'],['g',0,30,'時差']]){
     const s=read(i,k),t=k==='p'&&s.match(/^([0-4]):([0-5]\d)$/),v=t?+t[1]*60+(+t[2]):/^\d+$/.test(s)?+s:NaN;
     if(!Number.isInteger(v)||v<min||v>max)throw Error(abc[i]+'組の'+n+'は'+min+'〜'+max+'の整数です。');
     out[k]=v
    }
    if(out.l>out.n)throw Error(abc[i]+'組は人数以下のコース数にしてください。');
    out.tail=(Math.ceil(out.n/out.l)-1)*out.g;
    return out
   })
  }
  function totals(){
   gs.forEach((_,i)=>q('Note'+i).textContent='');
   try{
    let lanes=+q('First').value-1,n=0;
    readGroups().forEach((g,i)=>{
     const from=lanes+1;lanes+=g.l;n+=g.n;
     q('Note'+i).textContent=from+(g.l>1?'〜'+lanes:'')+'コース ／ 最後尾 ＋'+g.tail+'秒'
    });
    const size=lanes-Number(q('First').value)+1;
    q('Totals').textContent=lanes>12?'12コースを超えています。最初の番号を確認してください。':'計 '+n+'人 ・ '+size+'コース'+(n!==m.n||size!==m.l?'（元の設定と異なります）':'')
   }catch(e){q('Totals').textContent=e.message}
  }
  function capture(){
   start=q('Time').value;adapt=q('Policy').value==='fit';pad=!!q('Pad')?.checked;firstLane=+q('First').value;
   locks=m.b.map((b,i)=>!!q('lock'+i)?.checked)
  }
  function build(){
   capture();
   const groups=readGroups();
   if(groups.reduce((s,g)=>s+g.n,0)>100||groups.reduce((s,g)=>s+g.l,firstLane-1)>12)return say('全組で100人・12コース以内にしてください。最初のコース番号も確認してください。');
   const bad=m.b.findIndex(b=>!sm31fits(m,[b]));
   if(bad>=0)return say((bad+1)+'番の区分で'+m.c+'mプールに合わない距離があります。個人メドレー・SKPSの4分割も含めて元のメニューを確認してください。');
   for(const [i,g] of groups.entries()){
    if(g.tail===0&&g.n>g.l)return say(abc[i]+'組は同じコースの複数人に時差を設定してください。');
    const checkMenu={...m,...g,b:m.b.map(b=>({...b,x:b.x.map(x=>pad&&x.c?{...x,c:Math.max(x.c,smAuto(x,g.p))}:x)}))};
    const first=smLane(checkMenu).bad[0];
    if(first)return say(abc[i]+'組 '+(first[0]+1)+'番の区分・'+(first[1]+1)+'行目　'+first[2]+'。人数・コース・時差・指定サークルを見直してください。')
    if(m.b.some(b=>b.x.some(x=>x.d===m.c*2&&g.tail>=smSwim(x,g.p))))return say(abc[i]+'組で先頭が戻るまでに最後尾が出られません。人数・時差を確認してください。')
   }
   config={groups,pad,locks:locks.slice(),time:start?+start.slice(0,2)*3600+(+start.slice(3))*60:null};
   fixed=sync(m,config,false);short=sync(m,config,true);plan=adapt?short:fixed;
   gs=groups;filter=-1;cursor=0;delay.clear();dirty=true;overview()
  }
  const at=t=>config.time===null?'＋'+duration(t):wall(t+config.time);
  const extra=i=>{let sum=0;for(const [k,v] of delay)if(k<=i)sum+=v;return sum};
  const finish=()=>plan.elapsed+extra(Infinity);
  const method=()=>adapt?'本数を調整':'本数を維持';
  function boardText(){
   const header=[(demo()?'操作例　':'')+m.c+'mプール ／ '+method(),gs.map((g,i)=>abc[i]+'組 '+lanesFor(i)+'・'+g.g+'秒差').join('　')];
   let shift=0;
   const body=plan.events.map((r,i)=>{
    shift+=delay.get(i)||0;
    const line=r.groups.map((g,j)=>abc[j]+' '+g.count+'本＠'+duration(g.cycle)).join(' ／ ');
    return at(r.from+shift)+' '+wallSide(r.side)+'　'+SMH[m.b[r.i].h][0]+' '+(r.rep+1)+'周目 '+r.x.d+'m '+SMS[r.x.s][0]+' '+SMT[r.x.k][0]+' '+SME[r.x.e][0]+(r.x.m?' '+SMM[r.x.m][0]:'')+'\n'+line+' ／ 合流 '+at(r.to+shift)+'・後休み '+duration(r.rest)
   });
   return [...header,...body,'終了予定 '+at(finish())].join('\n')
  }
  function overview(){
   stage='overview';
   const time=finish();
   root.innerHTML='<div class="ink57"><small>'+title()+' ・ '+method()+'</small><b>全組の終了　'+at(time)+'</b><small>所要 '+duration(time)+' ／ '+plan.events.length+'行'+(delay.size?' ・ 遅れ '+duration(extra(Infinity)):'')+'</small></div>'+
    pair(btn('step',cursor?'続きの行へ':'1行ずつ見る','primary35'),btn('setup','組の設定へ'))+
    '<section class="box57"><b>本数と時間の比較</b>'+
    bar('全組で本数を維持',duration(fixed.elapsed))+bar('本数を調整',duration(short.elapsed))+
    '<small>'+short.changes+'行で本数が変わります。'+(fixed.elapsed>short.elapsed?duration(fixed.elapsed-short.elapsed)+'短縮。':'所要時間は同じです。')+'遅れは含みません。</small>'+
    btn('switch',adapt?'元の本数の案に切り替える':'本数を調整した案を見る','',!short.changes)+'</section>'+
    '<div class="list57">'+gs.map((g,i)=>{
     const s=plan.stats[i];
     return '<section class="box57"><div class="line57"><b>'+abc[i]+'組　'+s.d.toLocaleString('ja-JP')+'m</b><small>'+(s.cut?'元より'+s.cut+'本減':'元の本数')+'</small></div>'+
      '<small>'+lanesFor(i)+' ・ '+g.n+'人 ・ 100m '+duration(g.p)+'<br>最後尾 ＋'+g.tail+'秒 ／ 合流待ち計 '+duration(s.wait)+'</small></section>'
    }).join('')+'</div>'+
    '<details class="box57"><summary>区分を選んで開く</summary>'+plan.starts.map(s=>btn('jump:'+s.index,at(s.from+extra(s.index))+'　'+(s.i+1)+' '+SMH[m.b[s.i].h][1],'full35')).join('')+'</details>'+
    '<details class="box57" id="s57Board"><summary>掲示用の時刻表を文字で見る</summary><small>元の題名と自由記入メモは含みません。行ごとの補足は別途確認してください。</small><textarea readonly rows="6" id="s57Text" aria-label="掲示用の合流表"></textarea>'+btn('selectText','全文を選択','full35')+'</details>'+
    '<small>各組の距離は1人分。全組の最後尾の最終サークル終了を待ち、各周の後休みも含めます。'+(plan.extensions?'指定間隔を延ばした箇所は計'+plan.extensions+'件です。':'')+'時刻と泳力は目安です。現場で人数や動きを確認してください。</small>'+
    '<details><summary>計算方法と本数の扱い</summary><p>サークルは自作メニューの目安を組ごとの100mタイムで計算します。指定値を延ばす設定のときは指定値と自動値の大きい方を使います。</p><p>本数調整は元の各行の秒数を基準にします。出発の時差も含めて収まるまで減らし、開始・終了の壁をそろえます。変化・メモの行、保護した区分はそのままです。最低1本を残すため元の時間を超える場合があります。</p></details>';
   q('Board').ontoggle=()=>{if(guard()&&q('Board')?.open)q('Text').value=boardText()};
   el.scrollTop=0
  }
  function step(retain=false){
   stage='step';
   const scroll=el.scrollTop,evt=plan.events[cursor],x=evt.x,block=m.b[evt.i],delta=extra(cursor),t=evt.from+delta,join=evt.to+delta,until=join+evt.rest;
   const live=delay.get(cursor)||0;
   const line=evt.groups.map((g,i)=>{
    if(filter!==-1&&filter!==i)return '';
    const side=g.count!==x.n?'元の'+x.n+'本 → '+g.count+'本':g.count+'本';
    const changed=x.c&&x.c!==g.cycle;
    const last=(g.count-1)*g.cycle+t;
    return '<section class="box57" data-team57="'+i+'"><div class="line57"><b>'+abc[i]+'組　'+side+'</b><strong>＠'+duration(g.cycle)+'</strong></div>'+
     '<div class="line57"><small>'+lanesFor(i)+' ・ '+(g.count*x.d)+'m ・ '+(changed?'指定から延長':x.c?'指定':'自動')+'</small><span>合流待ち '+duration(g.wait)+'</span></div>'+
     '<details><summary>組の出発時刻</summary>'+
     bar('1本目の最後尾',at(t+gs[i].tail))+bar('最終本の先頭',at(last))+bar('最終本の最後尾',at(last+gs[i].tail))+bar('最終サークル終了',at(t+g.span))+
     '<small>先頭の出発　'+Array.from({length:g.count},(_,j)=>(j+1)+'本目 '+at(t+g.cycle*j)).join(' ／ ')+'</small></details></section>'
   }).join('');
   const last=cursor+1===plan.events.length;
   const shiftOpen=retain&&q('Adjust')?.open;
   root.innerHTML='<div class="line57">'+btn('overview','一覧へ')+'<b>'+(cursor+1)+' / '+plan.events.length+'行</b>'+
    '<select id="s57Filter" aria-label="表示する組">'+opt(-1,'全組',filter===-1)+gs.map((g,i)=>opt(i,abc[i]+'組だけ',filter===i)).join('')+'</select></div>'+
    '<div class="ink57"><small>'+(evt.i+1)+' '+SMH[block.h][1]+' ・ '+(evt.rep+1)+' / '+block.r+'周 ・ '+wallSide(evt.side)+'から</small>'+
    '<b>'+at(t)+'　'+x.d+'m '+esc(SMS[x.s][0])+'</b><small>'+esc(SMT[x.k][0]+' ／ '+SME[x.e][0]+(x.m?' ／ '+SMM[x.m][0]:'')+(x.w?' ・ '+x.w:''))+'</small></div>'+
    '<div class="join57"><b>'+(last?'全組の終了':'次の一斉出発')+'　'+at(until)+'</b><small>'+wallSide(evt.endSide)+'で合流 '+at(join)+' ・ 後休み '+duration(evt.rest)+'</small></div>'+
    line+
    '<div class="dock57">'+pair(btn('prev','前の行','',cursor===0),btn(last?'first':'next',last?'先頭の行へ':'次の行','primary35'))+'</div>'+
    '<details class="box57" id="s57Adjust" '+(shiftOpen?'open':'')+'><summary>この行からの遅れ　＋'+duration(live)+'</summary>'+
    '<small>以降の時刻をずらします。サークルと本数は変えません。遅れは1行30分まで。</small>'+
    pair(btn('minus','−30秒','',!live),btn('plus','＋30秒','',live>=1800))+btn('zero','この行の遅れを消す','full35',!live)+
    bar('全体の終了予定',at(finish()))+'</details>'+
    '<small>時刻は計画値です。実際に全員が戻ったことを確認してください。音や自動送りはありません。</small>';
   el.scrollTop=retain?scroll:0
  }
  root.oninput=e=>{
   if(!guard()||stage!=='setup'||e.target===q('Menu')||e.target===q('Count'))return;
   dirty=true;totals()
  };
  root.onchange=e=>{
   if(!guard())return;
   const t=e.target;
   if(stage==='step'&&t===q('Filter')){filter=+t.value;step();return}
   if(stage!=='setup')return;
   if(t===q('Menu')){
    if(!discard()){t.value=ix;return}
    select(+t.value)
   }else if(t===q('Count')){
    if(dirty&&!confirm('組の人数とペース・時差を元のメニューから振り分け直しますか？')){t.value=count;return}
    capture();count=+t.value;divide();dirty=true;setup()
   }
  };
  root.onclick=e=>{
   const k=e.target.closest('[data-sync57]')?.dataset.sync57;if(!guard()||!k)return;
   if(stage==='setup'&&k==='build'){try{build()}catch(error){say(error.message)}return}
   if(stage==='overview'){
    if(k==='selectText'){q('Text').value=boardText();q('Text').focus();q('Text').select();return}
    if(k==='setup'){if((cursor||delay.size)&&!confirm('進行位置と遅れを消して設定に戻りますか？'))return;cursor=0;delay.clear();setup()}
    else if(k==='switch'){
     if((cursor||delay.size)&&!confirm('現在位置と遅れを引き継ぎ、別の本数で予定を計算し直しますか？'))return;
     adapt=!adapt;plan=adapt?short:fixed;overview()
    }
    else if(k==='step')step();
    else if(k.startsWith('jump:')){cursor=+k.split(':')[1];step()}
   }else if(stage==='step'){
    if(k==='overview')return overview();
    if(k==='first'){cursor=0;step();return}
    if(k==='prev'||k==='next'){cursor=Math.max(0,Math.min(plan.events.length-1,cursor+(k==='next'?1:-1)));step();return}
    if(['plus','minus','zero'].includes(k)){
     const n=k==='zero'?0:Math.max(0,Math.min(1800,(delay.get(cursor)||0)+(k==='plus'?30:-30)));
     if(n)delay.set(cursor,n);else delay.delete(cursor);
     step(true)
    }
   }
  };
  select(0)
 }
 document.addEventListener('click',e=>{if(e.target.closest('#sync57Start'))open()});
 return {open}
})();
