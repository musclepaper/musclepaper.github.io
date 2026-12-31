// Curated shortcuts only. The stored list contains tool ids, never records or searches.
const guide64=(()=>{
 const list=[
  ['week72','共有','履歴の「7日一覧」で練習と食事・水分をまとめて見返せます。記録のある日を押すと詳細へ。','週一覧 7日間 履歴 水分 食事'],
  ['sequence72','筋トレ','最近90日の種目から、日付をまたいで選べます。種目を選ぶと、次に行うことが多かった種目が先頭に。','履歴から組む いつもの順 組み合わせ 手書きノート 種目順'],
  ['records71','共有','筋トレの重量別ベスト、水泳の種目別ベスト、HYROXの最速区間を1つの表で。見本でも試せます。','自己ベスト 記録表 実測 履歴 比較 画像 ハイロックス'],
  ['journal71','筋トレ','手書きノートで前の練習日を選び、今日やるセットの重さや回数だけ変えて入力。','手書き まとめて入力 重量 前回 コピー'],
  ['pool71','水泳','反復タイムでコースを決め、選手ごとの時差でカウント。予告音も付けられます。','コーチ 出発 グループ分け インターバル 反復'],
  ['food71','食事','昨日の朝食と先週の昼食など、日付をまたいで食品を選び、量を調整して追加。','食事 組み合わせ 献立 コピー 再利用 食品'],
  ['lift','筋トレ','「セットの進め方」で残りの重量と回数を予約できます。台が埋まったら「器具待ち」で別の種目へ。','前回 過去の種目 使い回す 履歴 順番 器具待ち マシン待ち 計算'],
  ['pc70','水泳','サークルと最初の出発秒を入れて、次に出る秒針の位置を確認。時差をつけて泳ぐ人にも。','出発秒 サークル 秒針 時差'],
  ['laps70','HYROX','周回ボードの本数を区間計時にセット。周回ごとにタップして、前回のタイムと比較できます。','周回ボード ラン 残り周回 何周 ハイロックス'],
  ['day','共有','7日分から日付を選んでセットや食事を確認。過去の種目を選んで今日のトレにも使えます。','昨日 履歴 スワイプ 水分 練習日'],
  ['note','筋トレ','書きかけの線や数字をこの端末に自動保存。再び開くと続きが書けます。前回・MAXの数字も使えます。','手書き ハーフデッド ラックプル 前回 最高重量 書きかけ 下書き 消えた 復元 自動保存 罫線 拡大'],
  ['story','共有','日付を選ぶと画像・動画・全セットを作れます。写真コラージュや月間まとめは「他の形式」へ。','ストーリー 画像 動画 他の形式'],
  ['db67','筋トレ','片手の重さと回数を、バーベルの1RM・10回と比較。','ベンチプレス ダンベル 換算 何回 スミス'],
  ['eat','食事','会員は栄養成分表示の写真を読み取り、数字を個別に直せます。履歴から一食分を再利用。目標との差は「計算を見る」へ。','カロリー 目標 食事計画 再利用 一食'],
  ['pose67','大会','30秒のポージング練習を試す。撮影済みなら始めと終わりを見比べられます。','掛け声 動画 キープ'],
  ['tech66','筋トレ','セットを選び、補助で上げた回数や休んだ秒数を記録。','ドロップ レストポーズ フォーストレップ 手書き'],
  ['ink66','筋トレ','この日に書いた線と、読み取った候補を比べて直す。','手書き 筆跡 学習'],
  ['sets66','共有','日付を選んで1日分を縦長画像へ。履歴とノートを確認し、量が多い日は複数枚に分けます。','ストーリー ドロップ 補助 1日 全セット まとめて 画像 ノート'],
  ['powder66','食事','メーカー表示を使って粉の量からPFCを計算。','ホエイ ブルーベリー プロテイン'],
  ['pfc66','食事','P・F・Cだけをすぐに記録。表示カロリーも指定できます。','栄養表示 手入力 数字'],
  ['split65','筋トレ','前回と今回で、どのセットや区間に差がついたかを比較。','水泳 HYROX 見本 比較'],
  ['note64','筋トレ','手書きのまま残っている日を見つけ、記録と照らし合わせる。','未反映 書きかけ 筆跡'],
  ['pool64','水泳','途中で順番が入れ替わっても、到着した泳者を選び直す。','追い越し コース 早押し タイム コーチ'],
  ['hx64','HYROX','使える器具を選んで、ジムにない種目は代わりの動きで練習。','代替 ハイロックス そり'],
  ['meal63','食事','食べたものをまとめ、家にある分を引いて買う量を確認。','献立 在庫 買い出し'],
  ['story63','共有','練習した日をカレンダーにして、今月の頑張りを画像に。','ストーリー インスタ 振り返り'],
  ['cross63','研究','2つのキーワードに共通する研究の要約を読む。','論文 検索'],
  ['pose63','大会','比較審査の呼び出しに合わせて、立つ位置を入れ替える。','ポーズ フィジーク ポージング'],
  ['film62','筋トレ','前回と今日の動画で同じ瞬間を指定し、フォームを見比べる。','ベンチプレス スクワット 撮影'],
  ['pass62','筋トレ','ジムやプールの回数券の残りと期限を確認。','施設 利用券'],
  ['call62','水泳','集合時刻と大会の進み具合を一覧で確認。','コーチ 試合'],
  ['rep62','HYROX','有効な回数とやり直した回数を分けて数える。','ハイロックス ノーレップ 判定'],
  ['ink61','筋トレ','手書きで重量と回数を行ごとに続けて入力。','ノート セット 記録'],
  ['cue61','水泳','自分で決めたタイミングで声の合図を流す。','音声 コーチ ペース'],
  ['goal61','研究','今の記録と目標との差をもとに、もちマッチョに相談。','質問'],
  ['tape61','大会','左右のサイズの変化を日付ごとに見直す。','体 ボディメイク 腕'],
  ['photo','共有','写真を2〜3枚選んで、記録と一緒に1枚に。','ストーリー インスタ 画像'],
  ['rank','大会','出場部門ごとに順位を残し、次回の課題を整理。','ボディメイク フィジーク'],
  ['cook','食事','生の重さと調理後の重さから、食べた分を換算。','食べ残し 重量 自炊'],
  ['machine','筋トレ','種目ごとにシートの高さなどの目盛りを控える。','座面 ジム'],
  ['race','水泳','スタートやターンの区間ごとにかかった時間を確認。','タイム ラップ'],
  ['mini','HYROX','練習したい種目だけを選んで計時。','ハイロックス タイマー'],
  ['turn','筋トレ','同じ台を使う人の順番と自分のセットを確認。','ペア 合同トレーニング'],
  ['listen','研究','画面を見ずに端末の音声で要約を聴く。','論文 読み上げ'],
  ['rest','回復','昼寝も含めた睡眠の長さを見直す。','休養 二度寝'],
  ['cost','食事','量や値段が違う食品の単価を比べる。','価格 ヨーグルト たんぱく質'],
  ['best','共有','久しぶりに更新した記録を見つけて記録証に。','自己ベスト PR 動画 ストーリー'],
  ['relay','水泳','持ちタイムから接戦になるようにチームを分ける。','チーム分け 泳順 コーチ'],
  ['run','HYROX','どの種目の後にランが落ちたか見直す。','ランニング 失速 ハイロックス']
 ];
 const ideas=[
  ['筋トレを振り返る','ink61 note64 film62'],
  ['水泳大会のコーチ','relay call62 race'],
  ['HYROXの自主練','hx64 rep62 run'],
  ['食費を見直す','meal63 cost cook'],
  ['研究から練習へ','cross63 listen goal61'],
  ['今月の成果を残す','best photo story63']
 ].map(([name,s])=>({name,ids:s.split(' ')}));
 const key='mp-try64', ids=new Set(list.map(r=>r[0]));
 const valid=x=>Array.isArray(x)&&x.length<=7&&new Set(x).size===x.length&&x.every(k=>ids.has(k));
 const read=()=>{try{return localStorage.getItem(key)}catch{return undefined}};
 const unpack=raw=>{if(raw===null)return [];try{const x=JSON.parse(raw);if(valid(x))return x}catch{}return null};
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
 let plan=null;
 function take(){const p=plan;plan=null;return p}
 function open(body,dispose){
  const rows=new Map(steps60.rows.map(r=>[r[0],r]));
  const topics=['おすすめ','すべて',...new Set(list.map(x=>x[1]))];
  let raw=read(),kept=unpack(raw),saved=false,limit=6;
  const root=document.createElement('div');root.id='guide64';body.appendChild(root);
  root.innerHTML='<div class="g64top"><h2>新機能ガイド</h2><p>「あとで」に選んだ機能を、今日の手順に。</p>'+
   '<div class="g64line"><button type="button" id="g64Saved"></button><button type="button" id="g64Plan" data-tools="steps60">手順にする ›</button></div></div>'+
   '<label class="g64search"><input type="search" id="g64Q" placeholder="例　動画、手書き、コーチ" aria-label="機能や目的で検索" maxlength="64" autocomplete="off"></label>'+
   '<div class="g64line"><select id="g64Kind" aria-label="分野で絞り込む"><optgroup label="分野を選ぶ">'+topics.map((x,n)=>'<option value="'+n+'">'+x+'</option>').join('')+'</optgroup><optgroup label="組み合わせ例">'+ideas.map((p,i)=>'<option value="p'+i+'">'+p.name+'</option>').join('')+'</optgroup></select>'+
   '<label><input type="checkbox" id="g64Free">無料のみ</label></div>'+
   '<div id="g64Info" role="status"></div><button type="button" hidden id="g64Idea" data-tools="steps60">この3つを手順にする ›</button><div id="g64List"></div><button type="button" id="g64More"></button>'+
   '<small>「手順にする」は「あとで」に選んだ全件が対象です。このブラウザに7件まで。手順は次の画面で並べ替え、開始できます。選ぶだけで練習記録が変わることはありません。</small>';
  const savedBtn=$('g64Saved'),q=$('g64Q'),kind=$('g64Kind'),free=$('g64Free'),more=$('g64More'),info=$('g64Info'),results=$('g64List');
  const mark=(id,name,on)=>'<button type="button" data-keep64="'+id+'" aria-label="'+esc(name)+'をあとで試す" aria-pressed="'+on+'"'+(!kept?' disabled':'')+'>'+(on?'✓ 選択中':'＋ あとで')+'</button>';
  const member=id=>rows.get(id)[1].includes('（会員）');
  function card([id,tag,desc]){
   const [,name,to]=rows.get(id),paid=member(id);
   const attr='class="g64go" data-jump60="'+id+'" aria-label="'+esc(name)+'を開く"';
   const action=to.startsWith('#')?'<a href="'+to+'" '+attr+'>開く ›</a>':'<button type="button" data-tools="'+to+'" '+attr+'>開く ›</button>';
   return '<article><small>'+tag+(paid?'　会員限定':'')+'</small><h3>'+esc(name.replace('（会員）',''))+'</h3><p>'+desc+'</p><div class="g64line">'+mark(id,name,!!kept?.includes(id))+action+'</div></article>';
  }
  const idea=()=>kind.value.startsWith('p')?ideas[+kind.value.slice(1)]:null;
  function show(msg=''){
   savedBtn.textContent=(saved?'すべてに戻る':'あとで')+' '+(kept?.length||0)+'/7';
   savedBtn.setAttribute('aria-pressed',String(saved));savedBtn.disabled=!kept;
   $('g64Plan').disabled=!kept?.length;
   const terms=norm(q.value).trim().split(/\s+/).filter(Boolean);
   const active=idea();
   const set=saved||active?(saved?kept||[]:active.ids).map(id=>list.find(x=>x[0]===id)):list;
   for(const option of kind.querySelectorAll('optgroup:last-child option'))option.disabled=saved;
   const quick=!saved&&!terms.length&&kind.value==='0';
   const found=set.filter(([id,tag,desc,words])=>{
    if(+kind.value>=2&&tag!==topics[+kind.value]||free.checked&&member(id))return false;
    const s=norm([tag,rows.get(id)[1],desc,words].join(' '));
    return terms.every(t=>s.includes(t));
   });
   $('g64Idea').hidden=!active||found.length!==active.ids.length||saved;
   const shown=found.slice(0,quick?7:limit);
   info.textContent=!kept?'保存内容を確認できません。上書きせず、機能を開けます。':msg||(saved&&!kept.length?'「あとで」に追加した機能がここに並びます。':!found.length?'条件に合う機能がありません。':(saved?'選んだ順に表示':active?active.name:quick?'最近のおすすめ':'見つかった機能')+'　'+shown.length+' / '+found.length+'件');
   results.innerHTML=shown.map(card).join('')+(!found.length?'<button type="button" id="g64Reset">一覧に戻る</button>':'');
   more.hidden=shown.length===found.length;
   more.textContent=quick?'ほかの機能も見る':('さらに'+Math.min(6,found.length-shown.length)+'件を見る');
  }
  function reset(){q.value='';kind.value=saved?'1':'0';free.checked=false;limit=saved?7:6;show()}
  function changed(){limit=6;if(q.value.trim()&&kind.value==='0')kind.value='1';show()}
  q.oninput=kind.onchange=free.onchange=changed;
  savedBtn.onclick=()=>{saved=!saved;reset()};
  more.onclick=()=>{
   const n=results.children.length;
   if(kind.value==='0')kind.value='1';
   limit=n+6;show();results.children[n]?.querySelector('.g64go')?.focus({preventScroll:true});
   results.children[n]?.scrollIntoView({block:'nearest'});
  };
  $('g64Idea').onclick=e=>{
   const p=idea();
   if(!p||saved||e.currentTarget.hidden){e.stopPropagation();return}
   plan={name:p.name,ids:p.ids.slice()};setTimeout(()=>{plan=null},0);
  };
  $('g64Plan').onclick=e=>{
   if(!kept?.length||read()!==raw){e.stopPropagation();sync();return}
   plan={name:'試したい機能',ids:kept.slice()};setTimeout(()=>{plan=null},0);
  };
  results.onclick=e=>{
   if(e.target.id==='g64Reset'){saved=false;reset();return}
   const btn=e.target.closest('[data-keep64]');if(!btn||!kept)return;
   if(read()!==raw){sync();return}
   const id=btn.dataset.keep64;if(!ids.has(id))return;
   const removing=kept.includes(id),next=removing?kept.filter(k=>k!==id):[...kept,id];
   if(next.length>7){info.textContent='7件までです。選択中の機能を1つ外してください。';btn.scrollIntoView({block:'center'});btn.textContent='7件まで';return}
   const nextRaw=JSON.stringify(next);
   try{localStorage.setItem(key,nextRaw)}catch{info.textContent='保存できません。空き容量やブラウザ設定を確認してください。';btn.textContent='保存できません';return}
   const i=Array.from(results.children).indexOf(btn.closest('article'));
   raw=nextRaw;kept=next;show(removing?'「あとで」から外しました。':'「あとで」に追加しました。');
   (results.querySelector('[data-keep64="'+id+'"]')||results.children[Math.min(i,results.children.length-1)]?.querySelector('button')||savedBtn).focus({preventScroll:true});
  };
  function sync(){raw=read();kept=unpack(raw);if(!kept?.length)saved=false;show('別の画面で変更されたため再読み込みしました。')}
  function changedElsewhere(e){if(e.key===key||e.key===null)sync()}
  addEventListener('storage',changedElsewhere);
  dispose(()=>removeEventListener('storage',changedElsewhere));
  show();
 }
 return {open,take};
})();
