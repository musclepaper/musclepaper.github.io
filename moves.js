// 種目ずかん（#moves）・種目を選ぶ画面・種目ごとのページ。絵は figure.js

// ===== 種目の一覧 =====
// [部位（2つまで）, 名前, 絵, 道具, 大きい種目b 小さい種目s 体幹c 止まるp, よそでの呼び名]
const LIB = [
  ["chest", "ベンチプレス", "bench", "bb", "b"], ["chest", "インクラインベンチプレス", "incbench", "bb", "b"], ["chest", "ダンベルベンチプレス", "dbbench", "db", "b"], ["chest", "インクラインダンベルプレス", "incdb", "db", "b"],
  ["chest", "ダンベルフライ", "fly", "db", "s"], ["chest", "インクラインダンベルフライ", "incfly", "db", "s"], ["chest", "チェストプレス", "chestpress", "mc", "b"], ["chest", "ペックフライ", "pecfly", "mc", "s", "ペックデック・バタフライ"], ["chest", "ケーブルフライ", "cablefly", "cb", "s", "ケーブルクロスオーバー"],
  ["chest arms", "ディップス", "dips", "bw", "b"], ["chest", "腕立て伏せ", "pushup", "bw", "b", "プッシュアップ"], ["chest arms", "手幅のせまい腕立て伏せ", "pushnarrow", "bw", "b", "ナロープッシュアップ"], ["chest", "足を台にのせた腕立て伏せ", "pushfeet", "bw", "b", "デクラインプッシュアップ"], ["chest", "ひざつき腕立て伏せ", "pushknee", "bw", "b"],
  ["back", "ラットプルダウン", "pulldown", "mc", "b"], ["back", "懸垂", "pullup", "bw", "b", "チンニング"], ["back", "シーテッドロウ", "seatrow", "cb", "b", "ケーブルロウ"], ["back", "ワンハンドロウ", "onerow", "db", "b", "ダンベルロウ"], ["back", "ベントオーバーロウ", "bentrow", "bb", "b"], ["back", "チェストサポートロウ", "chestrow", "db", "b"], ["back", "Tバーロウ", "tbar", "bb", "b"],
  ["back legs", "デッドリフト", "deadlift", "bb", "b"], ["back", "ストレートアームプルダウン", "armpull", "cb", "s"], ["back", "バックエクステンション", "backext", "bw", "s"], ["back", "シュラッグ", "shrug", "db", "s"], ["back", "リュックを持ってロウ", "sackrow", "hm", "b"], ["back", "懸垂（できなければ足をつけて）", "pullup", "hm", "b"], ["back", "チューブを上から引く", "bandpull", "hm", "s"],
  ["shoulder", "サイドレイズ", "sideraise", "db", "s"], ["shoulder", "ダンベルショルダープレス", "dbpress", "db", "b"], ["shoulder", "バーベルショルダープレス", "bbpress", "bb", "b", "ミリタリープレス"], ["shoulder", "ショルダープレス（マシン）", "pressmachine", "mc", "b"], ["shoulder", "アーノルドプレス", "arnold", "db", "b"], ["shoulder", "ケーブルサイドレイズ", "cableside", "cb", "s"], ["shoulder", "リアレイズ", "rearraise", "db", "s", "リアデルト"], ["shoulder", "フロントレイズ", "frontraise", "db", "s"], ["shoulder", "フェイスプル", "facepull", "cb", "s"], ["shoulder", "アップライトロウ", "upright", "bb", "s"],
  ["shoulder", "ペットボトルやダンベルでサイドレイズ", "sideraise", "hm", "s"], ["shoulder", "腰を高く上げた腕立て伏せ", "pike", "bw", "b", "パイクプッシュアップ"], ["shoulder", "チューブを顔の前へ引く", "bandface", "hm", "s"], ["shoulder", "チューブで肩の外回し", "rotator", "hm", "s"],
  ["legs glutes", "スクワット", "squat", "bb", "b", "バーベルスクワット"], ["legs", "フロントスクワット", "frontsquat", "bb", "b"], ["legs glutes", "レッグプレス", "legpress", "mc", "b"], ["legs", "ハックスクワット", "hack", "mc", "b"], ["legs glutes", "ルーマニアンデッドリフト", "rdl", "bb", "b"], ["legs", "レッグエクステンション", "legext", "mc", "s"], ["legs", "座って行うレッグカール", "seatcurl", "mc", "s", "シーテッドレッグカール"], ["legs", "寝て行うレッグカール", "liecurl", "mc", "s", "ライイングレッグカール"], ["legs glutes", "ランジ", "lunge", "db", "b", "ダンベルランジ"], ["legs", "立って行うカーフレイズ", "calfraise", "mc", "s", "スタンディングカーフレイズ"], ["legs", "座って行うカーフレイズ", "seatcalf", "mc", "s"],
  ["legs glutes", "深めのスクワット", "airsquat", "bw", "b", "自重スクワット"], ["legs glutes", "片足を後ろに置いたスクワット", "splitback", "bw", "b", "自重ブルガリアンスクワット"], ["legs", "スクワットジャンプ", "jumpsquat", "bw", "b"], ["legs glutes", "あお向けで片足ヒップリフト", "bridge1", "bw", "s"], ["legs", "立って行うかかと上げ", "calfraise", "bw", "s", "自重カーフレイズ"],
  ["glutes", "ヒップスラスト", "hipthrust", "bb", "b"], ["glutes legs", "ブルガリアンスクワット", "bulgarian", "db", "b", "ダンベルブルガリアンスクワット"], ["glutes", "ヒップアブダクション", "abduct", "mc", "s"], ["glutes", "ケーブルキックバック", "kickback", "cb", "s"], ["glutes", "ヒップリフト", "bridge", "bw", "s", "グルートブリッジ"], ["glutes", "片足ヒップリフト", "bridge1", "bw", "b"], ["glutes", "横向きに寝て足上げ", "sidelie", "bw", "s"],
  ["arms", "アームカール", "curl", "db", "s", "ダンベルカール"], ["arms", "バーベルカール", "bbcurl", "bb", "s"], ["arms", "ハンマーカール", "hammer", "db", "s"], ["arms", "インクラインカール", "inccurl", "db", "s"], ["arms", "プリーチャーカール", "preacher", "bb", "s"], ["arms", "ケーブルカール", "cablecurl", "cb", "s"], ["arms", "リバースカール", "revcurl", "bb", "s"],
  ["arms", "トライセプスプレスダウン", "pressdown", "cb", "s"], ["arms", "頭の上でトライセプスエクステンション", "overhead", "db", "s", "フレンチプレス"], ["arms", "ライイングトライセプスエクステンション", "skull", "bb", "s", "スカルクラッシャー"], ["arms chest", "ナローベンチプレス", "benchnarrow", "bb", "b"], ["arms", "リュックでアームカール", "sackcurl", "hm", "s"], ["arms", "リュックを頭の上で上げ下ろし", "sackover", "hm", "s"],
  ["abs", "クランチ", "crunch", "bw", "c"], ["abs", "ケーブルクランチ", "cablecrunch", "cb", "c"], ["abs", "ハンギングレッグレイズ", "hangraise", "bw", "c"], ["abs", "あお向けで足上げ", "legraise", "bw", "c", "レッグレイズ"], ["abs", "プランク", "plank", "bw", "p"], ["abs", "サイドプランク", "sideplank", "bw", "p"], ["abs", "腹筋ローラー", "wheel", "hm", "c", "アブローラー"], ["abs", "ロシアンツイスト", "twist", "db", "c"], ["abs", "バイシクルクランチ", "bicycle", "bw", "c"], ["abs", "アブドミナルクランチ", "abmachine", "mc", "c", "アブドミナルクランチマシン"],
  ["chest", "デクラインベンチプレス", "decbench", "bb", "b"], ["chest", "インクラインチェストプレス", "inclinemc", "mc", "b", "上部をねらうマシン"], ["chest", "スミスマシンベンチプレス", "smithbench", "mc", "b"], ["chest", "ケーブルフライ（下から上へ）", "cableup", "cb", "s", "ローケーブルフライ"], ["chest", "ケーブルフライ（上から下へ）", "cabledown", "cb", "s", "ハイケーブルフライ"], ["chest back", "ダンベルプルオーバー", "pullover", "db", "s"],
  ["back", "ナローグリップのラットプルダウン", "pullnarrow", "mc", "b"], ["back", "アシスト懸垂", "assistpull", "mc", "b", "アシストチンニング"], ["back", "ロウマシン", "machinerow", "mc", "b", "シーテッドロウマシン"], ["back", "インバーテッドロウ", "invrow", "bw", "b", "斜め懸垂"], ["back legs", "ラックプル", "rackpull", "bb", "b", "ハーフデッドリフト"], ["back", "うつぶせで背中を反らす", "superman", "bw", "s", "スーパーマン"], ["back arms", "逆手の懸垂", "chinup", "bw", "b", "チンアップ"],
  ["shoulder", "ケーブルリアレイズ", "rearcable", "cb", "s"], ["shoulder", "リアデルトフライ（マシン）", "reardeltmc", "mc", "s", "リバースペックフライ"], ["shoulder", "サイドレイズ（マシン）", "sidemc", "mc", "s"], ["shoulder", "スミスマシンショルダープレス", "smithpress", "mc", "b"],
  ["legs glutes", "バーベルブルガリアンスクワット", "bulgarianbb", "bb", "b"], ["legs glutes", "ダンベルゴブレットスクワット", "goblet", "db", "b", "ゴブレットスクワット"], ["legs glutes", "ケトルベルゴブレットスクワット", "gobletkb", "kb", "b"], ["legs glutes", "ワイドスクワット", "sumosquat", "bb", "b", "相撲スクワット"], ["legs back", "相撲デッドリフト", "sumodl", "bb", "b", "スモウデッドリフト"], ["legs glutes", "スミスマシンスクワット", "smithsquat", "mc", "b"], ["legs", "インナーサイマシン", "adduct", "mc", "s", "ヒップアダクション"], ["legs glutes", "自重ランジ", "lungebw", "bw", "b"], ["legs glutes", "バーベルランジ", "lungebb", "bb", "b"], ["legs glutes", "ステップアップ", "stepup", "db", "b", "台の上り下り"], ["legs glutes", "ダンベルルーマニアンデッドリフト", "rdldb", "db", "b"], ["legs glutes", "片足ルーマニアンデッドリフト", "rdl1", "db", "b"], ["legs", "ノルディックハムストリングカール", "nordic", "bw", "s", "ノルディックハム"], ["legs", "ウォールシット", "wallsit", "bw", "p", "空気いす"],
  ["glutes", "ヒップスラスト（マシン）", "hipthrustmc", "mc", "b"], ["glutes", "ケーブルプルスルー", "pullthrough", "cb", "s"], ["glutes", "キックバック（マシン）", "kickmc", "mc", "s", "グルートキックバック"], ["glutes", "ケーブルヒップアブダクション", "abductstand", "cb", "s"],
  ["arms", "コンセントレーションカール", "concurl", "db", "s"], ["arms", "アームカール（マシン）", "curlmc", "mc", "s"], ["arms", "リストカール", "wristcurl", "bb", "s"], ["arms", "ダンベルキックバック", "trikick", "db", "s", "トライセプスキックバック"], ["arms", "ケーブルオーバーヘッドエクステンション", "cableover", "cb", "s"], ["arms chest", "ディップス（マシン）", "dipmc", "mc", "b", "トライセプスマシン"],
  ["abs", "Vアップ", "vup", "bw", "c", "V字腹筋"], ["abs", "ハンギングニーレイズ", "hangknee", "bw", "c"], ["abs", "トゥートゥーバー", "t2b", "bw", "c", "つま先をバーへ"], ["abs", "レッグレイズマシン", "captain", "mc", "c", "ひじ掛けで足上げ"], ["abs", "デクラインクランチ", "deccrunch", "bw", "c"], ["abs", "荷重デクラインクランチ", "deccrunchw", "bb", "c", "プレートを持つ"], ["abs", "デクラインリバースクランチ", "decrev", "bw", "c"], ["abs", "リバースクランチ", "revcrunch", "bw", "c"], ["abs", "アブドミナルヒップレイズ", "hipraise", "bw", "c", "腰を持ち上げる腹筋"], ["abs", "ダンベルサイドベント", "sidebend", "db", "c", "サイドベンド"], ["abs", "ケーブルサイドベント", "cablebend", "cb", "c"], ["abs", "45度サイドベント", "side45", "bw", "c", "45度サイドベンド"], ["abs", "ケーブルウッドチョップ", "woodchop", "cb", "c"], ["abs", "デッドバグ", "deadbug", "bw", "c"], ["abs", "マウンテンクライマー", "climber", "bw", "c"],
  ["whole", "クリーン&ジャーク", "cj", "bb", "b"], ["whole", "スナッチ", "snatch", "bb", "b"], ["whole", "パワークリーン", "clean", "bb", "b"], ["whole", "ダンベルスナッチ", "dbsnatch", "db", "b"], ["whole", "スラスター", "thruster", "bb", "b"], ["whole", "ケトルベルスイング", "kbswing", "kb", "b", "ケトルベル"], ["whole", "バーピー", "burpee", "bw", "b"], ["whole", "ボックスジャンプ", "boxjump", "bw", "b"], ["whole", "ジャンピングジャック", "jack", "bw", "b"], ["whole", "バトルロープ", "ropes", "hm", "m"], ["whole", "インチワーム", "inchworm", "bw", "b"], ["whole", "ファーマーズウォーク", "farmer", "db", "p", "持って歩く"],
  ["cardio", "トレッドミル", "treadmill", "mc", "m", "ランニングマシン"], ["cardio", "エアロバイク", "bike", "mc", "m"], ["cardio", "クロストレーナー", "elliptical", "mc", "m"], ["cardio", "ステップミル", "stepmill", "mc", "m", "階段マシン"], ["cardio", "アサルトバイク", "airbike", "mc", "m", "エアバイク"], ["cardio", "ローイングマシン", "rower", "mc", "m", "ボートこぎ"], ["cardio", "縄跳び", "jumprope", "hm", "m"], ["cardio", "ウォーキング", "walk", "bw", "m"], ["cardio", "ランニング", "run", "bw", "m"], ["cardio", "HIIT", "burpee", "bw", "m", "HIITタイマーの記録"],
].map(([p, n, f, q, ty, sub]) => ({ p: p.split(" "), n, f, q, ty, sub: sub || "" }));
const LIB_OF = new Map(LIB.map(x => [x.n, x]));
// 前の版や計画で使っていた名前・よく打たれる名前
const SAME = { ダンベルランジ: "ランジ", ダンベルブルガリアンスクワット: "ブルガリアンスクワット", スタンディングカーフレイズ: "立って行うカーフレイズ", アブドミナルクランチマシン: "アブドミナルクランチ", サイドベンド: "ダンベルサイドベント", ゴブレットスクワット: "ダンベルゴブレットスクワット", ショルダープレス: "ダンベルショルダープレス", レッグカール: "座って行うレッグカール", カーフレイズ: "立って行うカーフレイズ", かかと上げ: "立って行うかかと上げ", ダンベルプレス: "ダンベルベンチプレス", ダンベルカール: "アームカール", バーベルスクワット: "スクワット", チンニング: "懸垂", ダンベルロウ: "ワンハンドロウ", ケーブルロウ: "シーテッドロウ", レッグレイズ: "あお向けで足上げ", 腕立て: "腕立て伏せ", プッシュアップ: "腕立て伏せ", ナロープッシュアップ: "手幅のせまい腕立て伏せ", "腕立て伏せ（きつければひざつき）": "腕立て伏せ", "懸垂（できなければチューブを引く）": "懸垂" };
const moveOf = n => LIB_OF.get(n) || LIB_OF.get(SAME[n]) || null;
const GEAR = { bb: "バーベル", db: "ダンベル", kb: "ケトルベル", mc: "マシン", cb: "ケーブル", bw: "自重", hm: "家の道具" };
const GEARSET = [["", "ぜんぶ"], ["bb", "バーベル"], ["db", "ダンベル"], ["kb", "ケトルベル"], ["mc", "マシン"], ["cb", "ケーブル"], ["home", "家でできる"]];

// 動きの手順（一般的なやり方）。研究にもとづくコツは PARTS のほうにある
const HOW = {
  bench: "台に寝て、肩甲骨を寄せて胸を張る|バーを胸の下のほうへ、ゆっくり下ろす|足で床をふんで、まっすぐ押し上げる", benchnarrow: "手は肩幅くらいの、せまめに置く|ひじを体の近くに保って下ろす|二の腕でひじを伸ばす", incbench: "台を30度くらいに起こす|鎖骨の少し下へ下ろす|真上へ押し上げる", dbbench: "ダンベルを胸の横にかまえる|ひじを少しだけ体に寄せて下ろす|弧をえがくように押し上げる", incdb: "台を30度くらいに起こす|胸の上のほうの横まで下ろす|顔の上へ押し上げる",
  fly: "手のひらを向かい合わせにして上げる|ひじを軽く曲げたまま、横へ大きく開く|胸を寄せるように戻す", incfly: "台を30度くらいに起こす|ひじを軽く曲げたまま、横へ開く|胸の上のほうを寄せるように戻す", chestpress: "持ち手が胸の高さにくるように、いすを合わせる|背中を背もたれにつけたまま押す|重りがぶつかる手前まで、ゆっくり戻す", pecfly: "持ち手が胸の高さにくるように、いすを合わせる|胸の前で両手を近づける|胸が伸びる所まで、ゆっくり開く", cablefly: "足を前後に開いて、少し前に傾く|ひじを軽く曲げたまま、体の前で手を合わせる|胸が伸びる所まで、ゆっくり戻す",
  dips: "バーを押して体を支える|少し前に傾いて、ひじが直角くらいになるまで下がる|バーを下に押して戻る", pushup: "手は肩幅より少し広く置く|頭からかかとまで、まっすぐのまま下がる|床を押して戻る", pushnarrow: "手を胸の下に、せまく置く|ひじを体の近くに保って下がる|床を押して戻る", pushfeet: "足を台やいすにのせる|体をまっすぐにして下がる|床を押して戻る", pushknee: "ひざを床につける|ひざから頭まで、まっすぐのまま下がる|床を押して戻る", pike: "お尻を高く上げて、体を「へ」の字にする|頭のてっぺんを床に近づける|頭の方向に体重をかけたまま押し戻す",
  pulldown: "ももをパッドで固定して座る|胸を張って、バーを胸の上のほうへ引く|腕が伸びる所まで、ゆっくり戻す", pullup: "バーを握って、ぶら下がる|胸をバーに近づけるように引く|腕が伸びる所まで、ゆっくり下りる", seatrow: "ひざを軽く曲げて、背すじを伸ばす|おへそのあたりへ引く|背中が伸びる所まで、ゆっくり戻す", onerow: "片手と片ひざを台につく|ひじを腰のほうへ引く|背中が伸びる所まで下ろす", chestrow: "台を起こして、胸をつける|ひじを後ろへ引いて、肩甲骨を寄せる|腕が伸びる所まで下ろす", bentrow: "お尻を後ろに引いて、上体を倒す|背中を丸めずに、おへそのほうへ引く|ゆっくり下ろす", tbar: "お尻を後ろに引いて、上体を倒す|胸に近づけるように引く|ゆっくり下ろす", sackrow: "リュックに本や水を入れて持つ|上体を倒して、おへそのほうへ引く|ゆっくり下ろす",
  deadlift: "バーをすねの近くに置いて、握る|背中をまっすぐにして、足で床を押す|立ち上がったら、同じ道を通って下ろす", backext: "足首を固定して、骨盤を台のふちに合わせる|背中を丸めずに、上体を下ろす|体が一直線になる所まで上げる", shrug: "ダンベルを体の横に持つ|肩を耳に近づけるように上げる|1秒止めて、ゆっくり下ろす", armpull: "少し前に傾いて、腕を伸ばす|ひじを伸ばしたまま、ももへ向けて引く|腕が上がる所まで、ゆっくり戻す", bandpull: "チューブを高い所にしっかり固定する|ひじを下に引く|腕が上がる所まで、ゆっくり戻す",
  sideraise: "ダンベルを体の横に持つ|ひじを軽く曲げて、肩の高さまで横に上げる|力を抜かずに、ゆっくり下ろす", cableside: "ケーブルを低い所にセットして、遠い側の手で持つ|肩の高さまで横に上げる|ゆっくり下ろす", dbpress: "ダンベルを耳の横にかまえる|頭の上へ押し上げる|耳の高さまで、ゆっくり下ろす", arnold: "手のひらを自分に向けて、顔の前にかまえる|手のひらを外へ回しながら押し上げる|逆に回しながら下ろす", bbpress: "バーを鎖骨の上にかまえる|お腹に力を入れて、頭の上へ押し上げる|鎖骨まで、ゆっくり下ろす", pressmachine: "持ち手が肩の高さにくるように、いすを合わせる|背中をつけたまま押し上げる|ゆっくり戻す", frontraise: "ダンベルをももの前に持つ|肩の高さまで前に上げる|ゆっくり下ろす", rearraise: "お尻を後ろに引いて、上体を倒す|ひじを軽く曲げて、横に開く|ゆっくり下ろす", facepull: "ケーブルを顔の高さにセットする|ひじを開いて、顔のほうへ引く|ゆっくり戻す", bandface: "チューブを顔の高さにしっかり固定する|ひじを開いて、顔のほうへ引く|ゆっくり戻す", upright: "バーをももの前に持つ|ひじから先に上げる（胸の高さまで）|ゆっくり下ろす", rotator: "ひじを体の横につけて、直角に曲げる|ひじを動かさずに、手を外へ開く|ゆっくり戻す",
  squat: "バーを肩の後ろにのせて、足は肩幅くらい|お尻を後ろに引きながらしゃがむ|足の裏全体で床を押して立つ", frontsquat: "バーを肩の前にのせて、ひじを高く保つ|上体を立てたまましゃがむ|足の裏全体で床を押して立つ", airsquat: "足は肩幅くらい、つま先は少し外へ|お尻を後ろに引いて、深くしゃがむ|足の裏全体で床を押して立つ", jumpsquat: "腕を後ろに引いて、軽くしゃがむ|腕をふって、真上にとぶ|ひざを曲げて、やわらかく着地する", legpress: "足を肩幅くらいで板に置く|ひざが胸に近づくまで、ゆっくり下ろす|ひざを伸ばしきる手前まで押す", hack: "背中をパッドにつける|ももが板と平行になるくらいまで下がる|足の裏全体で押して戻る", rdl: "バーを持って立ち、ひざは軽く曲げる|お尻を後ろに引いて、バーをすねにそわせて下ろす|もも裏が伸びたら、お尻を前に戻す", legext: "ひざが台のふちにくるように座る|ひざを伸ばして、上で1秒止める|ゆっくり下ろす", seatcurl: "ひざが台のふちにくるように座る|かかとを、いすの下へ引く|ゆっくり伸ばす", liecurl: "うつぶせで、足首の後ろにパッドを当てる|かかとをお尻に近づける|ゆっくり伸ばす", lunge: "足を前後に大きく開く|後ろのひざが床に近づくまで、真下に下がる|前の足で床を押して戻る", calfraise: "つま先だけを台にのせる|かかとを下げて、ふくらはぎを伸ばす|つま先立ちになるまで上げる", seatcalf: "ひざの上にパッドをのせる|かかとを下げて伸ばす|つま先立ちになるまで上げる",
  hipthrust: "肩甲骨の下を台にのせて、バーを腰の上に置く|お尻をしめて、体が平らになるまで上げる|ゆっくり下ろす", bridge: "あお向けで、ひざを立てる|お尻をしめて、肩からひざまでまっすぐに上げる|ゆっくり下ろす", bridge1: "あお向けで、片足だけひざを立てる|お尻をしめて、腰を上げる|左右同じ回数やる", bulgarian: "後ろの足を台にのせる|前の足に体重をかけて、真下に下がる|前の足で床を押して戻る", splitback: "後ろの足をいすや台にのせる|前の足に体重をかけて、真下に下がる|左右同じ回数やる", abduct: "ひざの外側にパッドを当てて座る|お尻の横を使って、ひざを開く|ゆっくり閉じる", kickback: "足首にケーブルをつけて、体を支える|腰を反らさずに、足を後ろへ上げる|左右同じ回数やる", sidelie: "横向きに寝て、体をまっすぐにする|上の足を、つま先を正面に向けたまま上げる|ゆっくり下ろす。左右同じ回数やる",
  curl: "ダンベルを体の横に持つ|ひじの位置を変えずに曲げる|伸びきる所まで、ゆっくり下ろす", hammer: "手のひらを内側に向けて持つ|ひじの位置を変えずに曲げる|ゆっくり下ろす", bbcurl: "手のひらを前に向けて、肩幅で持つ|ひじの位置を変えずに曲げる|伸びきる所まで、ゆっくり下ろす", revcurl: "手の甲を前に向けて持つ|ひじの位置を変えずに曲げる|ゆっくり下ろす", cablecurl: "ケーブルを低い所にセットする|ひじの位置を変えずに曲げる|ゆっくり戻す", sackcurl: "リュックに本や水を入れて、持ち手を握る|ひじの位置を変えずに曲げる|ゆっくり下ろす", inccurl: "台を45度くらいに起こして、腕を下にたらす|ひじを後ろに残したまま曲げる|伸びきる所まで、ゆっくり下ろす", preacher: "二の腕を台にぴったりつける|反動をつけずに曲げる|伸びきる手前まで、ゆっくり下ろす", pressdown: "ひじを体の横につける|ひじを動かさずに、下へ押す|ひじが直角くらいになるまで戻す", overhead: "両手でダンベルを持って、頭の上に上げる|ひじの位置を変えずに、頭の後ろへ下ろす|ひじを伸ばして戻す", sackover: "リュックを両手で持って、頭の上に上げる|頭の後ろへ、ゆっくり下ろす|ひじを伸ばして戻す", skull: "あお向けで、バーを顔の上に上げる|ひじの位置を変えずに、頭のほうへ下ろす|ひじを伸ばして戻す",
  crunch: "あお向けで、ひざを立てる|おへそを見るように、肩を床から離す|ゆっくり戻す", cablecrunch: "ひざ立ちで、ロープを頭の横に持つ|お腹を丸めて、ひじをひざに近づける|ゆっくり戻す", hangraise: "バーにぶら下がる|お腹を丸めるように、足を前に上げる|ゆらさずに、ゆっくり下ろす", legraise: "あお向けで、手を体の横に置く|腰を床につけたまま、足を上げる|腰が浮かない所まで、ゆっくり下ろす", plank: "ひじを肩の真下につく|頭からかかとまで、まっすぐにする|息を止めずに保つ", sideplank: "横向きで、ひじを肩の真下につく|腰を上げて、体をまっすぐにする|左右同じ時間やる", wheel: "ひざをついて、ローラーを握る|腰を反らさずに、前へ転がす|お腹の力で戻る", twist: "座って、上体を少し後ろに倒す|お腹に力を入れて、左右にひねる|足が浮いてつらいときは、床につける", bicycle: "あお向けで、頭に手をそえる|反対のひじとひざを近づける|足を入れかえながら続ける", abmachine: "パッドや持ち手の位置を合わせて座る|お腹を丸めるように倒す|ゆっくり戻す",
};
// 筋トレの部位のほかに、種目だけにある分け方
const XPARTS = { whole: "全身・パワー", cardio: "有酸素" }, partName = k => PARTS[k] ? PARTS[k].n : XPARTS[k] || "その他";
// 数え方：有酸素は分、止まる種目は秒、ほかは回
const unitOf = n => { const e = moveOf(n); return e && e.ty === "m" ? "分" : e && e.ty === "p" ? "秒" : "回"; };
// 部位の中の細かい場所
const SUBS = { chest: [["cu", "上部"], ["cm", "中部"], ["cl", "下部"]], back: [["bu", "上部"], ["bm", "中部"], ["bl", "広背筋"], ["bd", "下部"]], shoulder: [["sf", "前部"], ["ss", "側部"], ["sr", "後部"]], legs: [["lq", "四頭筋"], ["lh", "ハムストリングス"], ["la", "内転筋"], ["lc", "ふくらはぎ"]], glutes: [["gx", "大臀筋"], ["gm", "中臀筋"]], arms: [["ab", "二頭筋"], ["at", "三頭筋"], ["af", "前腕"]], abs: [["xu", "上部"], ["xl", "下部"], ["xo", "わき腹"], ["xd", "体幹を固める"]] };
const MSUB = { fdelt: "sf", sdelt: "ss", rdelt: "sr", quad: "lq", ham: "lh", add: "la", calf: "lc", glute: "gx", gmed: "gm", biceps: "ab", triceps: "at", forearm: "af", lat: "bl", lower: "bd" };
const FSUB = { cu: "incbench incdb incfly inclinemc cableup pushfeet", cl: "decbench dips dipmc cabledown", bu: "shrug upright", bm: "seatrow chestrow bentrow tbar sackrow machinerow invrow onerow", xu: "crunch cablecrunch abmachine deccrunch deccrunchw vup bicycle", xl: "hangraise hangknee t2b legraise captain decrev revcrunch hipraise vup", xo: "sideplank twist bicycle sidebend cablebend side45 woodchop", xd: "plank sideplank wheel deadbug climber" };
const FSUBS = Object.entries(FSUB).map(([k, v]) => [k, new Set(v.split(" "))]);
const subsOf = e => { const r = FSUBS.filter(x => x[1].has(e.f)).map(x => x[0]); (FIG[e.f].m || []).forEach(m => { if (MSUB[m]) r.push(MSUB[m]); }); if (FIG[e.f].m.includes("chest") && !r.includes("cu") && !r.includes("cl")) r.push("cm"); return r; };
// 筋肉の名前。胸・腹筋は、上部／下部までつける
const musName = (e, m) => { const s = subsOf(e), at = ks => ks.map(k => Object.values(SUBS).flat().find(x => x[0] === k)).filter(x => x && s.includes(x[0])).map(x => x[1]).join("・"), k = m === "chest" && FIG[e.f].m.includes("chest") ? at(["cu", "cm", "cl"]) : m === "abs" && FIG[e.f].m.includes("abs") ? at(["xu", "xl"]) : ""; return MUS[m] + (k ? `の${k}` : ""); };
const tipOf = n => { for (const p of Object.values(PARTS)) for (const x of [...p.gym, ...p.home]) if (x[0] === n && x[2]) return x; return null; };
// 種目名や別名に関係する研究を、最大3本さがす
function movePapers(n, e, skipId) {
  ensureIndex();
  const raw = [n, ...(e && e.sub ? e.sub.split("・") : [])].map(s => s.replace(/（.*?）/g, "").trim()).filter(Boolean);
  const terms = new Set();
  raw.forEach(s => {
    const k = norm(s); if (k.length >= 2) terms.add(k);
    (s.match(/ベンチプレス|インクライン|デクライン|チェストプレス|フライ|ディップス|腕立て伏せ|ラットプルダウン|懸垂|チンニング|ロウ|デッドリフト|シュラッグ|サイドレイズ|ショルダープレス|アーノルドプレス|リアレイズ|フロントレイズ|フェイスプル|スクワット|レッグプレス|レッグエクステンション|レッグカール|カーフレイズ|ランジ|ブルガリアン|ヒップスラスト|ヒップリフト|ヒップアブダクション|カール|トライセプス|プレスダウン|クランチ|レッグレイズ|プランク|腹筋ローラー|クリーン|スナッチ|ケトルベル|バーピー|hiit|ランニング|ウォーキング|縄跳び/gi) || []).forEach(w => terms.add(norm(w)));
  });
  const list = [...terms].filter(w => w.length >= 2); if (!list.length) return [];
  return PAPERS.filter(p => !p.sub && p.id !== skipId).map(p => {
    let s = 0;
    list.forEach(w => { if (p._t.includes(w)) s += w.length >= 5 ? 6 : 4; else if (p._g.includes(w)) s += 3; else if (p._hay.includes(w)) s += 1; });
    return { p, s };
  }).filter(x => x.s >= 4).sort((a, b) => b.s - a.s || b.p.likes - a.p.likes || b.p.no - a.p.no).slice(0, 3).map(x => x.p);
}

// ===== 自分の設定（セット数・回数・休憩）。マイセットと同じ場所に保存 =====
let OWN = null;
const ownMoves = () => OWN || (OWN = mySets().p);
const repText = hi => hi ? `${hi}回` : "回数は自由";
// 種目を入れるときの初めの数字：自分の設定 → マイセット → 前回 → 目安
function defOf(n) {
  const o = ownMoves()[n]; if (o && o[0]) return [n, o[0], o[1], o[2], ""];
  const m = mySets().s.flatMap(s => s.x).find(x => x[0] === n); if (m) return [...m.slice(0, 4), ""];
  const l = lastOf(n, logs()), e = moveOf(n), ty = e ? e.ty : "b"; return [n, l ? Math.min(10, Math.max(1, real(l.s).length)) : ty === "m" ? 1 : 3, ty === "p" || ty === "m" ? 0 : ty === "b" ? 12 : 15, ty === "b" ? 2.5 : ty === "s" ? 1.5 : 1, ""];
}
const nameFor = ns => { const ks = [...new Set(ns.map(partOf).filter(Boolean))]; return ks.length && ks.length < 4 ? `${ks.map(partName).join("・")}トレ` : "自分のメニュー"; };

// ===== 絵つきの部品 =====
const NOFIG = `<svg class="fig" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4.5 10v4M7 8v8M17 8v8M19.5 10v4M7 12h10"/></svg>`;
const pic = (n, big) => { const e = moveOf(n); return e ? fig(e.f, big, `${esc(n)}の動き`) : NOFIG; };
const picBtn = n => `<button class="mpic" type="button" data-vopen="${esc(n)}" aria-label="${esc(n)}のやり方を見る">${pic(n)}</button>`;
const picRow = ns => `<div class="mrow">${ns.slice(0, 5).map(picBtn).join("")}${ns.length > 5 ? `<span>ほか${ns.length - 5}</span>` : ""}</div>`;

// ===== 種目をならべる（ずかんと、選ぶ画面で共通） =====
const MV = { part: "", gear: "", sub: "", sel: null, done: null };
const usedMoves = () => { const c = new Map(); logs().slice(-40).forEach(l => (l.x || []).forEach(e => c.set(e[0], (c.get(e[0]) || 0) + 1))); mySets().s.forEach(s => s.x.forEach(e => c.set(e[0], (c.get(e[0]) || 0) + .5))); return [...c].sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 24); };
const VPARTS = () => [["used", "よく使う"], ...Object.entries(PARTS).filter(([k]) => k !== "full").map(([k, p]) => [k, p.n]), ["whole", "全身"], ["cardio", "有酸素"]];
function moveNames() {
  if (MV.part === "used") return usedMoves();
  const ok = e => !MV.gear || (MV.gear === "home" ? e.q === "bw" || e.q === "hm" : e.q === MV.gear), mine = Object.keys(ownMoves()).filter(n => ownMoves()[n][3] === MV.part && !LIB_OF.has(n));
  const names=[...(MV.gear || MV.sub ? [] : mine), ...LIB.filter(e => e.p.includes(MV.part) && ok(e) && (!MV.sub || subsOf(e).includes(MV.sub)) && (MV.gear === "home" || e.q !== "hm" || yPlace() === "home" || !MV.gear)).sort((a, b) => a.p.indexOf(MV.part) - b.p.indexOf(MV.part)).map(e => e.n), ...(window.choose66?.extra(MV.part,MV.gear,MV.sub)||[])];
  return window.choose66?.order ? window.choose66.order(names,MV.part) : names;
}
function moveList() {
  const used = usedMoves(); if (!MV.part || (MV.part === "used" && !used.length)) MV.part = used.length && MV.sel ? "used" : "chest"; const ns = moveNames(), pick = !!MV.sel;
  return `<div class="vtabs" role="group" aria-label="部位">${VPARTS().filter(x => x[0] !== "used" || used.length).map(([k, l]) => `<button type="button" data-vpart="${k}" aria-pressed="${MV.part === k}">${l}</button>`).join("")}</div>
  ${SUBS[MV.part] ? `<div class="scroll vgear vsubs" role="group" aria-label="細かい場所">${[["", "ぜんぶ"], ...SUBS[MV.part]].map(([k, l]) => `<button class="chip" type="button" data-vsub="${k}" aria-pressed="${MV.sub === k}">${l}</button>`).join("")}</div>${MV.sub && /^[cx]/.test(MV.sub) ? `<p class="note" style="margin-top:6px">おもにねらう場所の目安です。完全に分けて鍛えることはできません。</p>` : ""}` : ""}
  ${MV.part === "used" || MV.part === "cardio" ? "" : `<div class="scroll vgear vtool" role="group" aria-label="道具">${GEARSET.map(([k, l]) => `<button class="chip" type="button" data-vgear="${k}" aria-pressed="${MV.gear === k}">${l}</button>`).join("")}</div>`}
  ${ns.length ? `<div class="vgrid">${ns.map(n => { const e = moveOf(n), on = pick ? MV.sel.indexOf(n) : -1; return `<div class="vcard${on >= 0 ? " on" : ""}"><button class="cover" type="button" ${pick ? `data-vpick="${esc(n)}" aria-pressed="${on >= 0}"` : `data-vopen="${esc(n)}"`}>${pic(n)}<b>${esc(window.choose66?.label(n)||n)}</b></button><small>${e ? `${GEAR[e.q]}${n==="ラックプル"?"・記録名 ラックプル":e.sub ? `・${e.sub}` : ""}` : window.choose66?.badge(n)||"自分で作った種目"}</small>${on >= 0 ? `<i aria-hidden="true">${on + 1}</i>` : ""}${pick ? `<button class="link vmore" type="button" data-vopen="${esc(n)}" aria-label="${esc(n)}の${e?"やり方":"記録"}">${e?"やり方":"記録"}</button>` : ""}</div>`; }).join("")}</div>` : `<p class="empty">この道具の種目は、まだありません。「ぜんぶ」を押すか、別の場所を選んでください。</p>`}
  ${pick && MV.part !== "used" ? `<details class="term vown"><summary>ここにない種目を作る</summary><form class="bodyform" id="vForm"><label for="vName">${partName(MV.part)}の種目の名前<input id="vName" maxlength="40" autocomplete="off"></label><button class="btn" type="submit">作る</button></form></details>` : ""}`;
}
const movesHtml = () => { MV.sel = null; return `<div class="sec"><p class="note" style="margin-bottom:10px">絵を押すと、やり方・自分の記録・設定が出ます。赤い所が、おもに使う筋肉です。</p>${moveList()}</div>`; };
// 選ぶ画面：done(選んだ名前) を最後に呼ぶ
function pickMoves(done, part) { MV.sel = []; MV.done = done; MV.sub = ""; if (part) MV.part = part; else if (usedMoves().length) MV.part = "used"; MV.gear = part && yPlace() === "home" ? "home" : ""; drawPicker(); if (!$("picker").open) $("picker").showModal(); $("vBody").scrollTop = 0; }
function drawPicker() {
  const n = MV.sel.length, y = $("vBody") ? $("vBody").scrollTop : 0, gx = (document.querySelector("#picker .vtool") || {}).scrollLeft || 0;
  $("picker").innerHTML = `<div class="vwrap"><header><b>種目をえらぶ</b><button class="x" type="button" data-vclose="picker" aria-label="閉じる">×</button></header><div class="vbody" id="vBody">${moveList()}</div><footer>${n ? `<p>${MV.sel.map(esc).join("・")}</p>` : `<p>やりたい種目の絵を押してください（いくつでも）</p>`}<button class="btn main" type="button" data-vdone="1"${n ? "" : " disabled"}>${n ? `この${n}種目に決める` : "種目に決める"}</button></footer></div>`;
  $("vBody").scrollTop = y; const t = document.querySelector("#picker .vtool"); if (t) t.scrollLeft = gx; figs();
}

// ===== 種目ごとのページ =====
let vNow = "", vMsg = "";
const picked = o => `<select ${o.at} aria-label="${o.l}">${o.xs.map(([v, l]) => `<option value="${v}"${v === o.v ? " selected" : ""}>${l}</option>`).join("")}</select>`;
const HIS = [0, 5, 6, 8, 10, 12, 15, 20, 30], hiOpts = v => [...new Set([...HIS, v])].sort((a, b) => a - b).map(h => [h, h ? `${h}回` : "決めない"]), restOpts = v => [...new Set([...RESTS, v])].sort((a, b) => a - b).map(r => [r, restText(r)]), setOpts = Array.from({ length: 10 }, (_, i) => [i + 1, `${i + 1}セット`]);
function openMove(n) { vNow = n; vMsg = ""; drawMove(); if (!$("mvBox").open) $("mvBox").showModal(); $("mvBox").scrollTop = 0; }
function drawMove() {
  const n = vNow, e = moveOf(n), t = tipOf(n) || (e && tipOf(e.n)), rel = movePapers(n, e, t && t[3]), xs = logs(), d = draft(), [, st, hi, rest] = defOf(n), pick = MV.sel && $("picker").open, inD = d && d.x.some(x => x.n === n), S = mySets();
  const h = xs.map(l => [l.d, (l.x || []).find(x => x[0] === n)]).filter(x => x[1]), last = h.slice(-3).reverse(), kg = h.some(x => bestOf(x[1][1]) > 0), v = h.slice(-6).map(x => [x[0], kg ? bestOf(x[1][1]) : Math.max(0, ...real(x[1][1]).map(s => s[1]))]), mx = Math.max(1, ...v.map(x => x[1])), best = Math.max(0, ...h.map(x => kg ? bestOf(x[1][1]) : Math.max(0, ...real(x[1][1]).map(s => s[1])))), F = e && FIG[e.f];
  $("mvBox").innerHTML = `<div class="sheet"><header><span>${e ? `${e.p.map(partName).join("・")}　${GEAR[e.q]}` : window.choose66?.badge(n)||"自分で作った種目"}</span><button class="x" type="button" data-vclose="mvBox" aria-label="閉じる">×</button></header>
  <h2 tabindex="-1">${esc(window.choose66?.label(n)||n)}</h2>${e && e.sub ? `<p class="note" style="margin-top:-10px">${n==="ラックプル"?"記録名はラックプルです":e.sub+"とも呼ばれます"}</p>` : ""}
  ${e ? `<div class="vstage">${pic(n, 1)}<small>横になぞると、向きが変わります</small></div><div class="wraps vmus">${F.m.map(m => `<span class="hot">${musName(e, m)}</span>`).join("")}${F.w.map(m => `<span class="warm">${musName(e, m)}</span>`).join("")}</div>
  <div><h3>やり方</h3><ol class="vhow">${HOW[e.f].split("|").map(s => `<li>${s}</li>`).join("")}</ol>${t ? `<div class="why"><b>研究からのコツ</b><span>${esc(t[2])}</span>${BY_ID.get(t[3]) ? `<button class="link" type="button" data-open="${esc(t[3])}">${esc(BY_ID.get(t[3]).title)}</button>` : ""}</div>` : ""}</div>` : ""}
  <div><h3>自分の記録</h3>${h.length ? `<p>自己ベスト　<b>${kg ? `推定1RM ${Math.round(best)}kg` : `${best}${unitOf(n)}`}</b>（${h.length}回やりました）</p>${v.length > 1 ? `<div class="res">${bars(v.map(x => [dstr(x[0]).split("（")[0], x[1] / mx * 100, kg ? `${Math.round(x[1])}kg` : `${x[1]}${unitOf(n)}`]))}</div>` : ""}${last.map(x => `<p class="note">${dstr(x[0])}　${esc(setText(x[1][1], n))}</p>`).join("")}` : `<p class="note">まだ記録はありません。1回やると、ここに重さと伸びが出ます。</p>`}${gxRepHtml(n, xs)}</div>
  <div><h3>自分の設定</h3><div class="yrow y3"><label>セット${picked({ at: 'data-vset="0"', l: "セット数", v: st, xs: setOpts })}</label><label${unitOf(n) === "回" ? "" : " hidden"}>目標の回数${picked({ at: 'data-vset="1"', l: "目標の回数", v: hi, xs: hiOpts(hi) })}</label><label>休憩${picked({ at: 'data-vset="2"', l: "休憩", v: rest, xs: restOpts(rest) })}</label></div><p class="note" style="margin-top:6px">次にこの種目を選んだとき、この数字が入ります。</p>${gxNoteBox(n)}</div>
  ${rel.length ? `<div><h3>この種目に関係する研究</h3><div class="list">${rel.map(p => row(p)).join("")}</div></div>` : ""}
  <p id="vOut" aria-live="polite"${vMsg ? ' class="why on"' : ""}>${vMsg}</p>
  <div class="vfoot">${pick ? `<button class="btn main" type="button" data-vsel="1">${MV.sel.includes(n) ? "選ぶのをやめる" : "この種目を選ぶ"}</button>` : `${inD ? "" : `<button class="btn main" type="button" data-vgo="1">${d ? "いまのトレに入れる" : "この種目で始める"}</button>`}${S.s.length ? S.s.filter(s => !s.x.some(x => x[0] === n)).slice(0, 8).map(s => `<button class="btn" type="button" data-vadd="${esc(s.id)}">「${esc(s.n)}」に入れる</button>`).join("") : ""}`}</div></div>`;
  figs();
}
const closeBoxes = () => ["mvBox", "picker"].forEach(i => { const b = $(i); if (b && b.open) b.close(); });
function addToDraft(ns) { const d = draft(), old = logs(); if (!d) return; ns.map(defOf).forEach(([n, s, hi, rest]) => d.x.push({ n, hi, rest, s: Array.from({ length: s }, () => ["", "", 0, newKind("", lastOf(n, old))]) })); saveDraft(d); at = [d.x.length - ns.length, 0]; if (location.hash === "#log") drawLog(); else location.hash = "log"; }

window.addEventListener("hashchange", closeBoxes);
["picker", "mvBox"].forEach(i => $(i).addEventListener("click", e => { if (e.target === $(i)) $(i).close(); }));
$("mvBox").addEventListener("close", () => { $("mvBox").innerHTML = ""; if ($("picker").open) drawPicker(); });
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset, redo = () => MV.sel && $("picker").open ? drawPicker() : drawLog();
  if (D.vopen) openMove(D.vopen);
  else if (D.vclose) $(D.vclose).close();
  else if (D.vsub !== undefined) { MV.sub = D.vsub; redo(); }
  else if (D.vpart) { MV.part = D.vpart; MV.sub = ""; if ($("vBody")) $("vBody").scrollTop = 0; redo(); }
  else if (D.vgear !== undefined) { const x = b.parentElement.scrollLeft; MV.gear = D.vgear; redo(); const g = [...document.querySelectorAll(".vtool")].pop(); if (g) g.scrollLeft = x; }
  else if (D.vpick) { const i = MV.sel.indexOf(D.vpick); i < 0 ? MV.sel.push(D.vpick) : MV.sel.splice(i, 1); drawPicker(); const f = [...document.querySelectorAll("[data-vpick]")].find(x => x.dataset.vpick === D.vpick); if (f) f.focus({ preventScroll: true }); }
  else if (D.vsel) { const i = MV.sel.indexOf(vNow); i < 0 ? MV.sel.push(vNow) : MV.sel.splice(i, 1); $("mvBox").close(); }
  else if (D.vdone) { const s = MV.sel, f = MV.done; if (!s.length) return; $("picker").close(); MV.sel = null; f(s); }
  else if (D.vgo) { const n = vNow; closeBoxes(); draft() ? addToDraft([n]) : startLog(nameFor([n]), [defOf(n)]); }
  else if (D.vadd) { const S = mySets(), s = setBy(S, D.vadd); if (!s) return; s.x.push(defOf(vNow)); vMsg = putSets(S) ? `「${esc(s.n)}」に入れました。` : "保存できませんでした。端末の空きか、プライベートモードを確かめてください。"; drawMove(); if (view === "log" && !draft()) drawLog(); }
  else if (D.open && b.closest("#mvBox")) closeBoxes();
});
document.addEventListener("change", e => {
  const D = e.target.dataset || {}; if (D.vset === undefined) return; const S = mySets(), v = [...document.querySelectorAll("[data-vset]")].map(x => +x.value), o = S.p[vNow]; S.p[vNow] = [...v, o ? o[3] : ""];
  $("vOut").textContent = putSets(S) ? "設定を保存しました。" : "保存できませんでした。端末の空きか、プライベートモードを確かめてください。";
});
document.addEventListener("submit", e => {
  if (e.target.id !== "vForm") return; e.preventDefault(); const n = $("vName").value.trim(); if (!n) return;
  if (!moveOf(n)) { const S = mySets(); S.p[n] = [3, 12, 2, MV.part]; putSets(S); } if (!MV.sel.includes(n)) MV.sel.push(n); drawPicker();
});
