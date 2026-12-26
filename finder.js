// 機能さがし（ぜんぶの一番上・ホームの検索・相談）、最近使った画面、動くもちマッチョ、時計やヘルスケアのファイルの読み込み（#health）

// ===== 機能の一覧：[名前, 行き先, ひとこと, さがす言葉, 分け方] =====
const FEATS = [
  ["自動メニュー（筋トレ）", "auto", "記録から今日の部位を決める", "自動 メニュー 今日 部位 おまかせ", "筋トレ"], ["トレを始める・記録", "log", "重さと回数を残す", "記録 ノート 始める 重さ 回数 タイマー", "筋トレ"], ["手書きノート", "note", "指で書くと、読み取って記録に入れる", "手書き ノート メモ 書く 文字 読み取り 記録 ペン", "筋トレ"], ["過去の記録・カレンダー", "past", "前回の重さと伸び", "履歴 カレンダー グラフ 前回 伸び", "記録"], ["マイセット", "myset", "自分の組み合わせを残す", "セット 自分 作る 曜日 予定 ルーティン", "筋トレ"], ["部位と時間で作る", "menu", "胸・60分のように選ぶだけ", "おまかせ 部位別 メニュー 胸 背中 脚 時間 分割", "筋トレ"], ["目的・競技で選ぶ", "aims", "お尻・逆三角・年代・競技", "目的 競技 ダイエット お尻 女性 高齢 初心者 家", "筋トレ"], ["種目のやり方（動く絵）", "moves", "種目ずかん", "種目 フォーム やり方 図鑑 マシン", "筋トレ"], ["BIG3の計画", "big3", "目標の重さから逆算", "ベンチ スクワット デッドリフト 1rm パワー 目標", "筋トレ"], ["4週間の計画", "coach", "質問に答えて作る", "計画 プログラム コーチ", "筋トレ"], ["HIITタイマー", "hiit", "全力と休みを音で知らせる", "タバタ タイマー インターバル 有酸素", "計算・道具"],
  ["陸上・野球・サッカーなどの筋トレ", "aims", "競技ごとに鍛える所とメニュー", "陸上 短距離 長距離 マラソン サッカー 野球 ラグビー バスケ バレー テニス ハンドボール 競技者 アスリート 部活", "筋トレ"], ["選手・トレーナーの言葉", "words", "だれが、どう鍛えていると話したか", "選手 トレーナー 大谷 ジャッジ 山澤 横川 三笘 レブロン ピーティー ライルズ 有名人 名言", "筋トレ"],
  ["今日の水泳（自動）", "swimtoday", "記録から今日の練習を決める", "自動 メニュー 今日 水泳 スイム 記録", "水泳"], ["水泳の練習メニュー（50案）", "swim", "目的と時間で決まる", "メニュー 練習 サークル 50案 ライブラリ", "水泳"], ["水泳メニューを自分で作る", "swimmake", "距離・本数・IM・SKPS・サークル", "作成 自分 作る 組む 入力 メニュー w-up アップ メイン ドリル キック プル im fr ba br fly skps hard easy ハイポ テンポ 共有 送る 合計", "水泳"], ["タイムと自己ベスト", "swimtime", "伸びのグラフとポイント", "記録 ベスト タイム グラフ fina ポイント", "水泳"], ["水泳のストップウォッチ", "swimlab", "ラップ・テンポ音・SWOLF", "はかる ラップ ストップウォッチ テンポ swolf スイムノート 計測", "水泳"], ["チーム計時", "swimlab", "何人もまとめて計る", "コース レーン 人数 まとめて 計時 チーム", "水泳"], ["目標のラップ", "swimrace", "50mごとの通過タイム", "ラップ 通過 目標 レース ペース", "水泳"], ["泳ぎのコツ", "swimtip", "泳ぎ方・ターン・道具", "フォーム コツ ターン 飛び込み 道具 スタート", "水泳"], ["泳ぎの悩み", "swimfix", "沈む・苦しい・進まない", "悩み 沈む 息つぎ 苦しい 肩 進まない 初心者", "水泳"], ["水泳大会の日の予定", "swimmeet", "時間割と持ち物", "大会 レース 持ち物 アップ 時間割 試合", "水泳"],
  ["水泳の名簿・出欠", "swimteam", "ベスト・出席・コース別ラップ", "水泳 計時 ラップ コース別 一斉計時 レーン 同時スタート 名簿 選手 出欠 出席 チーム 管理 ベスト表 プロフィール コーチ", "水泳"], ["レッスン計画", "swimlesson", "流れと声かけまで出る", "レッスン 指導 教える 子ども 大人 コーチ 計画", "水泳"], ["コース分け", "swimlanes", "速い順に分けて間隔を出す", "コース レーン 分ける 出発 間隔 人数", "水泳"],
  ["HYROXとは", "hyrox", "部門・重さ・流れ", "ハイロックス 大会 ルール 重さ", "HYROX"], ["HYROXの8種目", "hyst", "やり方・コツ・反則", "スキーエルゴ そり スレッド バーピー ローイング ファーマーズ サンドバッグ ウォールボール やり方", "HYROX"], ["HYROXの今日の練習", "hytrain", "自動でメニュー", "練習 メニュー 自動 ハイロックス", "HYROX"], ["HYROXのタイムを計る", "hytime", "区間ごとに残す", "計時 タイマー シミュレーション 記録 振り返り", "HYROX"], ["HYROXのタイムの計画", "hyplan", "通過タイムと弱点", "レース シミュレーション 目標 予想 ペース", "HYROX"],
  ["食事の記録・献立", "food", "カロリーとPFC", "食事 カロリー pfc たんぱく質 献立 ご飯 食べた 過去の食事 前の食事 再利用 商品 ラベル 栄養表示 換算 ヨーグルト", "食事・体"], ["1日の食事の目標", "eatgoal", "カロリーとPFCを決める", "目標 カロリー ダイエット 増量 減量", "食事・体"], ["栄養表示を読む", "label", "写真や表示から入れる", "写真 栄養 表示 成分 バーコード", "食事・体"], ["体重・体脂肪・血圧", "body", "グラフで見る", "体重 体脂肪 血圧 グラフ 週ごと 週比較 採寸", "食事・体"], ["ボディメイク大会の準備", "prep", "日程から逆算", "大会 減量 コンテスト 絞り ピーク", "食事・体"], ["時計・ヘルスケアから入れる", "health", "Apple Watch・Garminなどのファイル", "apple watch アップルウォッチ ヘルスケア health garmin ガーミン fitbit google fit 連携 時計 スマートウォッチ", "記録"],
  ["1RM・ベンチの計算", "calc-rm", "回数から最大の重さを出す", "1rm max マックス 換算 ベンチ 計算", "計算・道具"], ["体重の何倍？（BIG3）", "calc-ratio", "体重とくらべた強さ", "体重比 倍 ベンチ スクワット 強さ レベル", "計算・道具"], ["水泳のくわしいカロリー", "calc-swimkcal", "泳ぎ・距離・性別・体格から", "水泳 カロリー 消費 計算", "計算・道具"], ["計算ツールの一覧", "calc", "栄養・睡眠・心拍など", "計算 カフェイン クレアチン プロテイン 睡眠 心拍 水分 プレート", "計算・道具"],
  ["今年のまとめ", "year", "1年分を1枚の画像に", "年間 今年 まとめ 振り返り 1年 合計 画像 ストーリー シェア", "記録"], ["鍛えた筋肉の絵・自己ベスト", "past", "どこを何セットやったか", "筋肉 マップ 絵 部位 自己ベスト pr 何日前 画像", "記録"], ["マイセットをリンクで送る", "myset", "友だちにメニューを渡す", "共有 シェア 送る リンク 友だち 生徒", "筋トレ"], ["リレーの組み合わせ", "relay", "いちばん速い4人を選ぶ", "リレー メドレー フリー 組み合わせ メンバー オーダー 名簿", "水泳"],
  ["目標とバッジ", "badge", "週の目標と、集めた記録", "バッジ 目標 週 続ける 連続 実績 達成 メダル モチベーション 合計", "記録"], ["体のサイズと写真", "shape", "ウエストや腕、前と後の写真", "サイズ ウエスト 胸囲 腕 太もも 写真 ビフォー アフター 比較 くらべる 測る", "食事・体"], ["水分の記録", "food", "コップ1杯ずつ押すだけ", "水 水分 飲んだ 水分補給", "食事・体"], ["過去の記録を直す・前の日を書く", "past", "日付も中身も直せる", "編集 直す 修正 昨日 きのう 日付 書き忘れ 間違えた", "記録"], ["種目のメモ（シートの高さ）", "log", "次も同じ設定で始められる", "メモ シート 高さ マシン 設定 椅子", "筋トレ"], ["似た種目に変える", "log", "台が空いていないとき", "代わり 代替 変える 混んでる 空いてない 入れかえ", "筋トレ"],
  ["近くのジム・プール", "visit", "会員でなくても1回だけ入れる所", "ビジター ドロップイン ゴールドジム パワーハウス フィットプレイス ライフフィット エニタイム 帰省 旅行 出張 近く 地図 マップ 市民プール 値段 料金 都度 場所 ジム プール", "計算・道具"],
  ["もちマッチョに相談", "ask", "研究をもとに答える", "相談 質問 聞く チャット", "もちマッチョ"], ["会員トーク", "talkroom", "会員どうしで話す", "トーク 掲示板 会員 コミュニティ", "もちマッチョ"], ["研究のテーマとコース", "theme", "話題ごとにまとめ読み", "テーマ コース 論文 研究 マップ", "研究を読む"], ["今週の新着", "week", "増えた研究", "新着 更新 最新", "研究を読む"], ["用語辞典", "dict", "むずかしい言葉", "用語 辞書 意味 とは", "研究を読む"], ["毎日の豆知識", "mame", "もちマッチョが話す", "豆知識 雑学 健康", "研究を読む"], ["クイズと診断", "play", "結果を予想する", "クイズ 診断 遊び", "研究を読む"], ["保存した研究", "saved", "最近見たものも", "保存 お気に入り 履歴", "研究を読む"],
  ["筋肉の絵を画像にする", "past", "鍛えた所をストーリーに", "画像 シェア ストーリー インスタ 筋肉 絵 人体図", "記録", "sum"], ["伸びている種目・止まっている種目", "past", "「伸び」のタブで見る", "停滞 伸び悩み 伸びない 更新 成長 プラトー", "記録", "grow"], ["前の記録をさがす", "past", "「カレンダー」のタブで種目の名前から", "検索 探す 履歴 種目 前回", "記録", "cal"], ["見た目と近道", "look", "明るさ・文字・ホームの近道", "ダークモード 暗い 明るい 黒 色 テーマ 文字 大きい サイズ 近道 ショートカット ホーム 並べ替え カスタマイズ 設定", "設定"], ["記録の引き継ぎ", "move", "新しいスマホへ移す", "引き継ぎ バックアップ 機種変更 移行 コード 保存", "記録"],
];
const FEAT_H = new Map(FEATS.map(f => [f[1], f]).reverse());
const kata = s => low(s).replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96)).replace(/[\s・（）()「」]/g, "");
function featFind(q, max = 8) {
  const ws = String(q).split(/[\s　、。？?！!]+/).map(w => kata(w.replace(/(って|は|が|を|の)?(どこ(に|で|から)?(ある|あります|いけば|見れる)?|何|なに|やり方|使い方|したい|ですか|知りたい|見たい).*$/, ""))).filter(w => w.length >= 2 || /^[a-z0-9]{2,}$/.test(w)); if (!ws.length) return [];
  return FEATS.map((f, i) => { const n = kata(f[0]), d = kata(f[2] + f[4]), ks = f[3].split(" ").map(kata); let s = 0; for (const w of ws) { const v = n === w ? 9 : n.includes(w) ? 6 : ks.some(k => k === w) ? 5 : ks.some(k => k.length >= 2 && (k.includes(w) || w.includes(k))) ? 3 : d.includes(w) ? 2 : 0; if (!v) return null; s += v; } return [s, i, f]; }).filter(Boolean).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, max).map(x => x[2]);
}
// 6つめがあれば、「記録」のどのタブをひらくか
const featLink = f => `<a href="#${f[1]}"${f[5] ? ` data-ty="past:${f[5]}"` : ""}><b>${f[0]}</b><small><em>${f[4]}</em>　${f[2]}</small></a>`;

// ----- 最近使った画面 -----
const RCK = "mp-recent-v1", rcGet = () => { const a = load(RCK, []); return (Array.isArray(a) ? a : []).filter(h => FEAT_H.has(h)); };
function rcAdd() { const h = location.hash.slice(1); if (!FEAT_H.has(h)) return; const a = rcGet().filter(x => x !== h); a.unshift(h); keep(RCK, a.slice(0, 8)); }
const toolMatch29=q=>{
 const options=[...club35.extra,['learn38','研究を見比べる','論文比較 研究比較 研究を比較 論文を比較 論文を見比べる 読み比べる 実践メモ 研究ノート 研究メモ 復習 読んだ研究'],['archive37','練習履歴を探す・2日比較','2日間の比較 過去の練習 種目検索 ビフォーアフター'],['next34','もちマッチョと次の一言','次に試す もちまっちょ 次の練習 振り返り'],['day32','今日の記録・履歴','今日のメニュー 保存 カレンダー 実績 記録を見る'],['composition','体組成・InBody','インボディ インボディー 体脂肪率 骨格筋量 体組成計 写真 測定 OCR 自動読取 会員'],['story','ストーリー画像・動画','動画 大会 カウントダウン MP4 ストーリーズ 記録を画像に 画像作成 Instagram 投稿 インスタ 写真 共有 自己ベスト PR PB'],['stage','ボディメイク大会','大会 日程 段取り 締切 当日 フィジーク ボディビル マッスルゲート ゼニックス ZeniX IFBB APF JBBF SSA ゴールドジム ベストボディ'],['first','初めてのHYROX','初心者 順番 ハイロックス'],['target','HYROX目標ペース','逆算 ハイロックス 目標タイム 通過'],['settings','自分用に設定','自分向け 個人化 ホーム'],['rest','睡眠と調子','睡眠 休養 休息 回復'],['effort','練習のきつさ','RPE 主観 負荷'],['splits','水泳ラップ比較','水泳 累積 前半 後半'],['waves','一斉出発時計','水泳 コーチ チーム'],['athletes','選手の練習例','選手 プロ アスリート やり方'],['topics','テーマ別に読む','睡眠 栄養 サプリメント 健康 回復 論文'],['trial','前回と比べる','記録と研究 論文 比較 停滞 伸び'],['motion','動画の軌道解析','フォーム フォーム解析 動作解析 バー 軌道 動画 分析 撮影'],['manual','関節の角度比較','フォーム 写真 角度'],['pool','水泳ペース・一斉出発','コーチ 水泳 ペース CSS 120分 一斉出発'],['race','種目後のラン分析','ハイロックス HYROX 失速'],['guide','筋トレ相談','相談 メニュー 初心者 何する'],['week','週間レポート','週報 まとめ 振り返り'],['voice','音声ガイド','カウント 読み上げ'],['meet','大会までの日数','カウントダウン'],['hub','道具を探す','ラボ 練習ラボ'],['line','LINEの下書き','ライン'],['level','もちマッチョ育成','ミッション もちまっちゃ'],['fuel','食事と体重','体重 カロリー'],['nutrition','食事と練習の14日間','栄養 食事 水分'],['rank','水泳の順位','ランキング']];
 const w=kata(q).trim();if(!w)return '';
 return fresh34.match(q,options).slice(0,3).map(([id,t])=>'<button type="button" class="chip tool" data-tools="'+id+'">'+t+'</button>').join('');
};
function finderDraw() {
  const b = $("finderOut"); if (!b) return; const q = $("finderQ").value.trim(), rc = rcGet().slice(0, 4);
  if (q) { const xs = featFind(q, 10),hits=toolMatch29(q); b.innerHTML = hits+(xs.length ? `<div class="golist g2">${xs.map(featLink).join("")}</div>` : hits?"":`<p class="empty">「${esc(q)}」の機能は見つかりませんでした。</p><div class="btns"><button class="btn" type="button" data-goq="${esc(q)}">研究の中からさがす</button><a class="btn" href="#ask">もちマッチョに聞く</a></div>`); }
  else b.innerHTML = rc.length ? `<p class="note">さっき使ったもの</p><div class="btns">${rc.map(h => `<a class="chip" href="#${h}">${FEAT_H.get(h)[0]}</a>`).join("")}</div>` : "";
}
window.addEventListener("hashchange", () => { rcAdd(); if (location.hash === "#more" && $("finderQ")) { $("finderQ").value = ""; finderDraw(); } });
document.addEventListener("input", e => {
  if (e.target.id === "finderQ") finderDraw();
  else if (e.target.id === "q") clearTimeout(finderDraw.t), finderDraw.t = setTimeout(homeFeat, 160);
});
function homeFeat() { const b = $("homeFeat"); if (!b) return; const q = $("q").value.trim(), xs = q ? featFind(q, 3) : [],hits=toolMatch29(q); b.innerHTML = xs.length||hits ? `<small>アプリの機能</small>${hits}${xs.map(f => `<a class="chip tool" href="#${f[1]}">${f[0]}</a>`).join("")}` : ""; b.hidden = !xs.length&&!hits; }
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-goq]")) setTimeout(homeFeat, 60); });

// ----- 相談での案内（brain.js の think から呼ぶ） -----
const SPQ = [[/短距離|スプリンター|100m走|陸上部/, "sprint", "陸上（短距離）"], [/長距離|マラソン|駅伝|ランナー/, "distance", "陸上（長距離）"], [/サッカー|フットサル/, "soccer", "サッカー"], [/野球|ソフトボール|投手|ピッチャー|球速/, "baseball", "野球"], [/ラグビー|アメフト/, "rugby", "ラグビー"], [/バスケ/, "basket", "バスケ"], [/バレー(?!エ)/, "volley", "バレーボール"], [/テニス|バドミントン/, "tennis", "テニス"], [/ハンドボール/, "handball", "ハンドボール"], [/水泳|競泳|スイマー/, "swim", "水泳"]];
const goBtn = (h, t) => `<div class="btns" style="margin-top:10px"><a class="btn main" href="#${h}">${t}</a></div>`;
function finderAnswer(q) {
  if (/研究|論文/.test(q) && !/どこ/.test(q)) return "";
  if (/ビジター|帰省|(近く|旅行先|出張先|地元).{0,8}(ジム|プール)|市民プール|(ジム|プール).{0,8}(近く|探|さが|どこ)/.test(q)) return `<p>市や区の名前を入れると、会員でなくても1回だけ入れるジムが、値段といっしょに出るよ。プールもさがせるよ。行く前に、店のページも見てね。</p>${goBtn("visit", "近くのジム・プールをさがす")}`;
  if (/apple\s*watch|アップルウォッチ|ヘルスケア|garmin|ガーミン|fitbit|フィットビット|google\s*fit|スマートウォッチ/i.test(q) && /連携|入れ|取り込|読み込|記録|使え|つな|同期/.test(q)) return `<p>時計やヘルスケアから書き出したファイルを選ぶと、水泳の記録と体重を入れられるよ。自動でつながる連携は、ホームページ型のアプリではできないんだ。</p>${goBtn("health", "ファイルから入れる")}`;
  if (/(水泳|スイム|泳|練習|アップ|メイン|セット).{0,12}(自分で|自作|作成|組みたい|打ち込)|skps|自分で.{0,8}(水泳|練習)?メニュー.{0,4}作/i.test(q) && !/筋トレ|胸|背中|脚/.test(q)) return `<p>距離・本数・種目を押していくだけで、アップからダウンまで組めるよ。「10x100 FR @1:40」みたいな書き方でも入るよ。</p>${goBtn("swimmake", "水泳メニューを作る")}`;
  if (/(大谷|ジャッジ|レブロン|ピーティ|ドレセル|ライルズ|三笘|田中碧|横川|山澤|山沢|有名(な)?選手|プロ選手|トップ選手).{0,16}(筋トレ|トレーニング|メニュー|鍛|言)/.test(q)) return `<p>選手やトレーナーが話した鍛え方を、元の記事といっしょにまとめてあるよ。だれの言葉か、いつの話かも見てね。</p>${goBtn("words", "選手・トレーナーの言葉を見る")}`;
  const s = /筋トレ|鍛え|補強|メニュー|ウエイト|陸トレ/.test(q) && SPQ.find(x => x[0].test(q) && (x[1] !== "swim" || /陸トレ|筋トレ|補強|ウエイト/.test(q))); if (s) return `<p>${s[2]}のための筋トレは、鍛える所とメニューを、研究といっしょに用意してあるよ。そのまま記録も始められるよ。</p>${goBtn("aim-" + s[1], `${s[2]}のメニューを見る`)}`;
  if (/どこ(に|で|から|？|\?|$)|見つから|場所がわから|(機能|画面).{0,6}(ある|どこ|教え)/.test(q)) { const xs = featFind(q, 4); if (xs.length) return `<p>これのことかな？押すと、すぐひらくよ。</p><div class="golist g2">${xs.map(featLink).join("")}</div>`; }
  return "";
}

// ===== 動くもちマッチョ：48コマ（8×6）の絵を回す。指で横に動かすと回り、押すと話す =====
const M3 = { n: 48, f: 0, v: 0, to: 0, last: 0, raf: 0, drag: null, i: 0, calm: matchMedia("(prefers-reduced-motion: reduce)") };
const m3Html = `<button class="mochi3d" type="button" data-m3="1" aria-label="もちマッチョ。押すと豆知識を話します"><i></i></button>`;
function m3Paint() { const k = ((Math.round(M3.f) % M3.n) + M3.n) % M3.n, p = `${k % 8 / 7 * 100}% ${Math.floor(k / 8) / 5 * 100}%`; document.querySelectorAll(".mochi3d i").forEach(i => { if (i.offsetWidth) i.style.backgroundPosition = p; }); }
function m3Go(t) {
  const dt = Math.min(60, t - M3.last || 16); M3.last = t; const on = !document.hidden && [...document.querySelectorAll(".mochi3d")].some(b => b.offsetWidth && b.getBoundingClientRect().bottom > 0); if (!on) { M3.raf = 0; return; }
  if (!M3.drag) { if (M3.to) { const left = M3.to - M3.f, s = Math.max(.12, Math.min(1.4, left / 9)) * dt / 16; if (left <= s) { M3.f = 0; M3.to = 0; M3.wait = t + 5200; } else M3.f += s; m3Paint(); } else if (Math.abs(M3.v) > .02) { M3.f += M3.v * dt / 16; M3.v *= .95; m3Paint(); M3.wait = t + 1600; } else if (!M3.calm.matches && t > (M3.wait || 0)) { M3.f = ((M3.f % M3.n) + M3.n) % M3.n; M3.to = M3.f > 1 ? M3.n : M3.n; } }
  M3.raf = requestAnimationFrame(m3Go);
}
const m3Wake = () => { if (!M3.raf) { M3.last = 0; M3.raf = requestAnimationFrame(m3Go); } };
function m3Say(b) {
  const o = b.closest(".hero, .top").querySelector(".m3say"); if (!o) return; const m = mameOf(today() + M3.i++); o.hidden = false; o.innerHTML = `<b>${m[2]}</b><span>${m[3]}</span><a class="link" href="#mame">くわしく</a>`;
}
document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest(".mochi3d"); if (!b) return; M3.drag = { x: e.clientX, f: M3.f, t: e.timeStamp, m: 0, lx: e.clientX }; M3.to = 0; M3.v = 0; try { b.setPointerCapture(e.pointerId); } catch (x) {} m3Wake(); });
document.addEventListener("pointermove", e => { const d = M3.drag; if (!d) return; const dx = e.clientX - d.x; d.m = Math.max(d.m, Math.abs(dx)); M3.v = -(e.clientX - d.lx) * .28; d.lx = e.clientX; M3.f = d.f - dx * .28; m3Paint(); });
const m3Up = () => { const d = M3.drag; if (!d) return; M3.drag = null; M3.moved = d.m > 8; m3Wake(); };
document.addEventListener("pointerup", m3Up); document.addEventListener("pointercancel", m3Up);
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest(".mochi3d"); if (!b) return; if (M3.moved && e.detail) { M3.moved = false; return; } M3.f = ((M3.f % M3.n) + M3.n) % M3.n; if (!M3.calm.matches) M3.to = M3.n * 2; m3Say(b); m3Wake(); });
document.addEventListener("visibilitychange", m3Wake); window.addEventListener("hashchange", () => setTimeout(m3Wake, 80)); window.addEventListener("scroll", m3Wake, { passive: true });
document.querySelectorAll("[data-mochi3d]").forEach(x => { x.outerHTML = m3Html; }); m3Wake();
// 絵が取れなかったときは、いつもの写真にする
{ const i = new Image(); i.onerror = () => document.documentElement.classList.add("m3off"); i.src = "mochi-spin.webp"; }

// ===== 時計・ヘルスケアのファイル（#health）。ファイルはこの端末の中だけで読み、どこにも送らない =====
const HL = { got: null, msg: "", busy: "" };
const hlAttr = (s, k) => { const m = new RegExp(`\\b${k}="([^"]*)"`).exec(s); return m ? m[1] : ""; }, hlDay = s => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5 : 0; };
const hlMeter = (v, u) => Math.round(+v * ({ km: 1000, yd: .9144, mi: 1609.344, ft: .3048 }[String(u).toLowerCase()] || 1));
const hlId = (p, s) => p + Math.abs(Math.round(Date.parse(String(s).replace(/^(\S+) (\S+) ([+-]\d\d)(\d\d)$/, "$1T$2$3:$4")) / 1000) || 0).toString(36);
function hlWorkout(s) {
  const head = s.slice(0, s.indexOf(">")), st = hlAttr(head, "startDate"), d = hlDay(st); if (!/HKWorkoutActivityTypeSwimming/.test(head) || !d) return null; const u = hlAttr(head, "durationUnit"), t = +hlAttr(head, "duration") * (u === "hr" ? 60 : u === "sec" ? 1 / 60 : 1);
  const stat = k => { const m = new RegExp(`<WorkoutStatistics[^>]*HKQuantityTypeIdentifier${k}"[^>]*>`).exec(s); return m ? m[0] : ""; }, ds = stat("DistanceSwimming"), kc = stat("ActiveEnergyBurned"); let dist = ds ? hlMeter(hlAttr(ds, "sum"), hlAttr(ds, "unit")) : hlMeter(hlAttr(head, "totalDistance"), hlAttr(head, "totalDistanceUnit"));
  if (!within(dist, 1, 100000)) dist = 0; const kcal = Math.round(+(kc ? hlAttr(kc, "sum") : hlAttr(head, "totalEnergyBurned"))) || 0; return t >= 1 ? { id: hlId("hk", st), d, dist, t: Math.min(600, Math.round(t)), kcal } : null;
}
// 大きいXMLを、少しずつ読みながら、水泳と体重だけ拾う
async function hlXml(stream, tell) {
  const rd = stream.pipeThrough(new TextDecoderStream()).getReader(), sw = new Map(), kg = new Map(); let buf = "", n = 0;
  const eat = end => {
    let i = 0; for (;;) {
      const a = buf.indexOf("<Workout ", i), b = buf.indexOf('<Record type="HKQuantityTypeIdentifierBodyMass"', i), p = a < 0 ? b : b < 0 ? a : Math.min(a, b); if (p < 0) { i = Math.max(i, buf.length - 60); break; }
      const gt = buf.indexOf(">", p); if (gt < 0) { i = p; break; }
      if (p === a) { let q = gt; if (buf[gt - 1] !== "/") { q = buf.indexOf("</Workout>", gt); if (q < 0) { i = p; break; } } const w = hlWorkout(buf.slice(p, q + 1)); if (w) sw.set(w.id, w); i = q + 1; }
      else { const s = buf.slice(p, gt), d = hlDay(hlAttr(s, "startDate")), u = hlAttr(s, "unit"), v = +hlAttr(s, "value") * (u === "lb" ? .45359237 : u === "g" ? .001 : 1); if (d && within(v, 20, 300)) kg.set(d, Math.round(v * 10) / 10); i = gt + 1; }
    }
    buf = end ? "" : buf.slice(i);
  };
  for (;;) { const { done, value } = await rd.read(); if (done) break; buf += value; n += value.length; if (buf.length > 1 << 18) { eat(); tell(n); } } eat(true); return { sw: [...sw.values()], kg: [...kg] };
}
async function hlZip(f, tell) {
  const tail = new DataView(await f.slice(Math.max(0, f.size - 66000)).arrayBuffer()); let e = -1; for (let i = tail.byteLength - 22; i >= 0; i--) if (tail.getUint32(i, true) === 0x06054b50) { e = i; break; } if (e < 0) throw Error("zip");
  const off = tail.getUint32(e + 16, true), size = tail.getUint32(e + 12, true); if (off === 0xffffffff) throw Error("big"); const c = new DataView(await f.slice(off, off + size).arrayBuffer()); let best = null;
  for (let p = 0; p + 46 <= c.byteLength && c.getUint32(p, true) === 0x02014b50;) { const nl = c.getUint16(p + 28, true), nm = new TextDecoder().decode(new Uint8Array(c.buffer, p + 46, nl)), o = { m: c.getUint16(p + 10, true), cs: c.getUint32(p + 20, true), us: c.getUint32(p + 24, true), at: c.getUint32(p + 42, true) }; if (/\.xml$/i.test(nm) && !/cda/i.test(nm) && (!best || o.us > best.us)) best = o; p += 46 + nl + c.getUint16(p + 30, true) + c.getUint16(p + 32, true); }
  if (!best || best.cs === 0xffffffff) throw Error(best ? "big" : "zip"); const h = new DataView(await f.slice(best.at, best.at + 30).arrayBuffer()), s = best.at + 30 + h.getUint16(26, true) + h.getUint16(28, true), st = f.slice(s, s + best.cs).stream();
  return hlXml(best.m === 0 ? st : st.pipeThrough(new DecompressionStream("deflate-raw")), tell);
}
function hlTcx(x) {
  const doc = new DOMParser().parseFromString(x, "application/xml"), g = (e, t) => [...e.getElementsByTagNameNS("*", t)], sw = []; if (doc.querySelector("parsererror")) throw Error("tcx");
  g(doc, "Activity").forEach(a => { const st = (g(a, "Id")[0] || {}).textContent || "", dt = new Date(st), laps = g(a, "Lap"); if (isNaN(dt)) return; const sum = t => laps.reduce((n, l) => { const e = [...l.children].find(c => c.localName === t); return n + (e ? +e.textContent || 0 : 0); }, 0), t = sum("TotalTimeSeconds") / 60, sp = a.getAttribute("Sport") || ""; if (t < 1 || /running|biking/i.test(sp)) return; sw.push({ id: hlId("tc", st), d: Math.floor(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()) / 864e5), dist: Math.round(sum("DistanceMeters")), t: Math.min(600, Math.round(t)), kcal: Math.round(sum("Calories")), q: !/swim/i.test(sp) }); }); return { sw, kg: [] };
}
async function hlRead(files) {
  HL.busy = "読んでいます"; HL.msg = ""; HL.got = null; hlDraw(); const all = { sw: [], kg: [] }, tell = n => { const o = $("hlOut"); if (o) o.textContent = `読んでいます（${Math.round(n / 1e6)}MB）`; };
  try { for (const f of files) { const r = /\.zip$/i.test(f.name) ? await hlZip(f, tell) : /\.xml$/i.test(f.name) ? await hlXml(f.stream(), tell) : /\.tcx$/i.test(f.name) && f.size < 6e7 ? hlTcx(await f.text()) : null; if (!r) throw Error("type"); all.sw.push(...r.sw); all.kg.push(...r.kg); } const has = new Set(logs().map(l => l.id)), hb = new Set(bodies().map(b => b[0])); all.old = all.sw.filter(w => has.has(w.id)).length; all.sw = all.sw.filter(w => !has.has(w.id)).sort((a, b) => b.d - a.d); all.kg = all.kg.filter(k => !hb.has(k[0])).sort((a, b) => b[0] - a[0]); HL.got = all; }
  catch (e) { HL.msg = e.message === "type" ? "読めるのは .zip・.xml・.tcx のファイルです。" : e.message === "big" ? "ファイルが大きすぎて読めませんでした。" : "このファイルは読めませんでした。書き出したままのファイルを選んでください。"; } HL.busy = ""; hlDraw();
}
function openHealth() { openPage("時計・ヘルスケアから入れる", "書き出したファイルを選ぶと、水泳の記録と体重を入れられます。", `<div id="hlBox"></div>`, "health", null, ["#more", "ぜんぶのメニューへ"]); hlDraw(); }
function hlDraw() {
  const b = $("hlBox"); if (!b) return; const G = HL.got, same = G ? new Map(logs().filter(l => l.k === "s").map(l => [l.d, l])) : null;
  b.innerHTML = `<div class="sec"><div class="play"><h2>ファイルを選ぶ</h2><input type="file" id="hlFile" hidden multiple accept=".zip,.xml,.tcx,application/zip,text/xml"><button class="btn main" type="button" data-hl="pick"${HL.busy ? " disabled" : ""}>ファイルを選ぶ</button><p id="hlOut" role="status">${HL.busy || HL.msg}</p><p class="note">ファイルは、このスマホの中だけで読みます。どこにも送りません。水泳と体重のほかは、拾いません。</p></div></div>
  ${G ? `<div class="sec"><h2>見つかったもの</h2>${G.sw.length ? `<div class="play"><p><b>水泳 ${G.sw.length}回</b>${G.old ? `（ほかに、もう入っている${G.old}回）` : ""}</p>${G.sw.some(w => w.q) ? WARN("種類が「その他」の運動が入っています。水泳でないものは、チェックを外してください。") : ""}<div class="hllist">${G.sw.slice(0, 200).map((w, i) => `<label><input type="checkbox" data-hlw="${i}"${same.has(w.d) || w.q ? "" : " checked"}> ${dstr(w.d)}　${w.dist ? yen(w.dist) + "m・" : ""}${w.t}分${same.has(w.d) ? "　<small>この日は、もう記録があります</small>" : ""}</label>`).join("")}</div>${G.sw.length > 200 ? `<p class="note">新しい200回分を出しています。入れた後に、もう一度同じファイルを選ぶと続きが出ます。</p>` : ""}<button class="btn main" type="button" data-hl="sw">チェックした水泳を入れる</button></div>` : `<p class="empty">新しい水泳の記録はありませんでした。</p>`}${G.kg.length ? `<div class="play" style="margin-top:12px"><p><b>体重 ${G.kg.length}日分</b>（いちばん新しいのは${dstr(G.kg[0][0])} ${G.kg[0][1]}kg）</p>${mpUnlocked() ? `<button class="btn" type="button" data-hl="kg">体重を入れる</button>` : `<p class="note">体重のグラフは会員の機能です。</p>`}</div>` : ""}</div>` : ""}
  <div class="sec"><h2>ファイルの出し方</h2><details class="term"><summary>iPhone・Apple Watch</summary><ol><li>「ヘルスケア」アプリをひらく</li><li>右上の自分のマークを押す</li><li>いちばん下の「すべてのヘルスケアデータを書き出す」</li><li>「ファイルに保存」して、このページで選ぶ</li></ol><p class="note">記録が多いと、書き出しに数分かかります。</p></details><details class="term"><summary>Garminなど、TCXで出せるもの</summary><p>それぞれのサイトで、1回分の運動をひらき、「TCXで書き出す」を選びます。何回分でも、まとめて選べます。</p></details><details class="term"><summary>自動でつながらないの？</summary><p>iPhoneのヘルスケアとAndroidのヘルスコネクトは、ストアから入れるアプリだけが直接読めるしくみです。このアプリはホームページ型なので、ファイルで受け取ります。Androidのヘルスコネクトの書き出しファイルには、まだ対応していません。</p></details></div>`;
}
document.addEventListener("change", e => { if (e.target.id === "hlFile" && e.target.files.length) hlRead([...e.target.files].slice(0, 100)); });
document.addEventListener("click", e => {
  const b = e.target.closest("button[data-hl]"); if (!b) return; const G = HL.got, k = b.dataset.hl; if (k === "pick") { $("hlFile").click(); return; } if (!G) return;
  if (k === "sw") { const xs = [...document.querySelectorAll("[data-hlw]:checked")].map(i => G.sw[+i.dataset.hlw]); if (!xs.length) { b.textContent = "1つ以上チェックしてください"; return; } const n = addLogs(xs.map(w => ({ id: w.id, d: w.d, k: "s", n: "水泳", dist: w.dist, t: w.t, best: "", m: `時計の記録${w.kcal ? `・約${w.kcal}kcal（時計の数字）` : ""}` }))); HL.msg = n ? `水泳を${n}回分入れました。「水泳」の記録で見られます。` : NOSAVE; if (n) { const ids = new Set(xs.map(w => w.id)); G.sw = G.sw.filter(w => !ids.has(w.id)); } }
  else if (k === "kg" && mpUnlocked()) { const n = addBodies(G.kg); HL.msg = n ? `体重を${n}日分入れました。` : NOSAVE; if (n) G.kg = []; }
  hlDraw(); scrollTo(0, 0);
});
