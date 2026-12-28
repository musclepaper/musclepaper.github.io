// 手書きノートの種目選び。ログの名前をキーにしたまま別名で探せるようにする。
// 追加分は記録用。別種目の図や動きは割り当てない。
window.choose66=(()=>{
 const variants=[
  ['ラットフレクサーマシン（ワイド）','mc','bl','ラットフレクサーワイド ワイドラットフレクサー'],
  ['ラットフレクサーマシン（ナロー）','mc','bl','ラットフレクサーナロー ナローラットフレクサー'],
  ['ラットフレクサーマシン（逆手ナロー）','mc','bl','ラットフレクサー逆手ナロー ラットフレクサーナロー逆手 ラットフレクサーマシンナロー逆手 逆手ナローラットフレクサー'],
  ['ラットプルダウン（ワイドグリップ）','mc','bl','ワイドラットプルダウン ラットプルワイド ワイドグリップラットプルダウン'],
  ['ラットプルダウン（逆手ナロー）','mc','bl','逆手ナローラットプルダウン ラットプルナロー逆手 ラットプルダウンナロー逆手 ラットプル逆手ナロー'],
  ['ラットプルダウン（逆手）','mc','bl','逆手ラットプルダウン ラットプル逆手 リバースグリップラットプルダウン'],
  ['ラットプルダウン（Vグリップ）','mc','bl','ラットプルVグリップ Vグリップラットプルダウン ラットプルVバー Vバーラットプルダウン ラットプルダウンVバー'],
  ['ラットプルダウン（パラレルグリップ）','mc','bl','ラットプルパラレル パラレルラットプルダウン ラットプルダウンニュートラルグリップ'],
  ['ラットプルダウン（MAGグリップ）','mc','bl','マググリップラットプルダウン ラットプルマググリップ ラットプルダウンマググリップ'],
  ['ラットプルダウン（ロープ）','cb','bl','ロープラットプルダウン ラットプルロープ'],
  ['ワンハンドラットプルダウン','cb','bl','片手ラットプルダウン ラットプルダウン片手 ラットプル片手'],
  ['ローローマシン','mc','bm','ローロウマシン ローロー ローロウ ローローイング ローローイングマシン ローロウイングマシン マシンローロー'],
  ['ハイローマシン','mc','bm','ハイロウマシン ハイロー ハイロウ ハイローイング ハイローイングマシン マシンハイロー'],
  ['シーテッドロウ（Vグリップ）','cb','bm','ケーブルロウVグリップ シーテッドローVグリップ ケーブルローVグリップ シーテッドローイングVグリップ'],
  ['シーテッドロウ（ワイド）','cb','bm','ケーブルロウワイド シーテッドローワイド ケーブルローワイド シーテッドローイングワイド'],
  ['シーテッドロウ（逆手）','cb','bm','ケーブルロウ逆手 シーテッドロー逆手 ケーブルロー逆手 シーテッドローイング逆手'],
  ['片手ケーブルロウ','cb','bm','ワンハンドケーブルロウ ワンハンドケーブルロー 片手ケーブルロー 片手ケーブルローイング'],
  ['ベントオーバーロウ（逆手）','bb','bm','逆手ベントオーバーロウ ベントオーバーロー逆手 ベントオーバーローイング逆手'],
  ['ケーブルプルオーバー','cb','bl','ケーブルプルオーバ ケーブルプルオーヴァー']
 ];
 // 器具や持ち方を区別して記録するための種目。部位・絞り込み用の区分以外に、既存図や手順を継承しない。
 const additions={
  chest:[
   ['ポーズベンチプレス','bb','cm','止めベンチ ポーズベンチ'],
   ['フロアプレス','bb','cm','バーベルフロアプレス'],
   ['ダンベルフロアプレス','db','cm'],
   ['スミスマシンインクラインベンチプレス','mc','cu','スミスインクラインプレス スミスインクラインベンチプレス'],
   ['スミスマシンデクラインベンチプレス','mc','cl','スミスデクラインベンチプレス'],
   ['ダンベルスクイーズプレス','db','cm','スクイーズプレス'],
   ['デクラインダンベルプレス','db','cl','デクラインダンベルベンチプレス'],
   ['片手チェストプレス（マシン）','mc','cm','ワンハンドチェストプレス'],
   ['ケーブルチェストプレス','cb','cm'],
   ['片手ケーブルフライ','cb','cm','ワンハンドケーブルフライ'],
   ['デクラインダンベルフライ','db','cl']
  ],
  back:[
   ['ペンドレイロウ','bb','bm','ペンドレイロー ペンドレイローイング ペンドレーロウ'],
   ['ランドマインロウ（片手）','bb','bm','ワンハンドランドマインロウ 片手ランドマインロー'],
   ['片手ローローマシン','mc','bm','ローローマシン片手 ワンハンドローロー'],
   ['片手ハイローマシン','mc','bm','ハイローマシン片手 ワンハンドハイロー'],
   ['シールロウ','bb','bm','シールロー シールローイング'],
   ['ラットプルダウン（MAGワイド）','mc','bl','マググリップワイドラットプルダウン ラットプルマグワイド'],
   ['ラットプルダウン（MAGナロー）','mc','bl','マググリップナローラットプルダウン ラットプルマグナロー'],
   ['プルオーバー（マシン）','mc','bl','マシンプルオーバー プルオーバーマシン']
  ],
  shoulder:[
   ['ランドマインプレス（片手）','bb','sf','片手ランドマインプレス ワンハンドランドマインプレス'],
   ['ダンベルショルダープレス（立位）','db','sf','スタンディングダンベルプレス'],
   ['Zプレス','bb','sf','ゼットプレス'],
   ['インクラインサイドレイズ','db','ss'],
   ['サイドレイズ（座位）','db','ss','シーテッドサイドレイズ'],
   ['片手ケーブルサイドレイズ','cb','ss','ワンハンドケーブルサイドレイズ'],
   ['ケーブルフロントレイズ','cb','sf'],
   ['インクラインリアレイズ','db','sr'],
   ['ケーブルアップライトロウ','cb','ss','ケーブルアップライトロー']
  ],
  legs:[
   ['ポーズスクワット','bb','lq','止めスクワット'],
   ['ボックススクワット','bb','lq'],
   ['ゼルチャースクワット','bb','lq','ザーチャースクワット'],
   ['ベルトスクワット','mc','lq','ベルトスクワットマシン'],
   ['ペンデュラムスクワット','mc','lq','ペンデュラムスクワットマシン'],
   ['Vスクワット','mc','lq','ブイスクワット'],
   ['45度レッグプレス','mc','lq','45°レッグプレス 斜めレッグプレス'],
   ['片脚レッグプレス','mc','lq','片足レッグプレス シングルレッグプレス'],
   ['片脚レッグエクステンション','mc','lq','片足レッグエクステンション'],
   ['スタンディングレッグカール','mc','lh','立って行うレッグカール'],
   ['スティッフレッグデッドリフト','bb','lh','スティフレッグデッドリフト'],
   ['レッグプレスカーフレイズ','mc','lc','カーフプレス']
  ],
  glutes:[
   ['スミスマシンヒップスラスト','mc','gx','スミスヒップスラスト'],
   ['片脚ヒップスラスト（ダンベル）','db','gx','ダンベル片足ヒップスラスト'],
   ['バーベルグルートブリッジ','bb','gx','バーベルヒップリフト'],
   ['スミスマシンブルガリアンスクワット','mc','gx','スミスブルガリアンスクワット'],
   ['ダンベルリバースランジ','db','gx','ダンベルバックランジ'],
   ['バーベルリバースランジ','bb','gx','バーベルバックランジ'],
   ['ヒップアブダクション（立位マシン）','mc','gm','スタンディングヒップアブダクション']
  ],
  arms:[
   ['EZバーカール','bb','ab','イージーバーカール'],
   ['ドラッグカール','bb','ab'],
   ['スパイダーカール','db','ab'],
   ['ゾットマンカール','db','ab','ゾットマン'],
   ['クロスボディハンマーカール','db','ab'],
   ['プリーチャーカール（ダンベル）','db','ab','ダンベルプリーチャーカール'],
   ['プリーチャーカール（マシン）','mc','ab','マシンプリーチャーカール'],
   ['ベイジアンカール','cb','ab','ベイジアンケーブルカール'],
   ['ロープハンマーカール','cb','ab','ケーブルハンマーカール'],
   ['トライセプスプレスダウン（ロープ）','cb','at','ローププレスダウン'],
   ['トライセプスプレスダウン（Vバー）','cb','at','Vバープレスダウン'],
   ['片手ケーブルプレスダウン','cb','at','ワンハンドプレスダウン'],
   ['ライイングエクステンション（ダンベル）','db','at','ダンベルスカルクラッシャー'],
   ['JMプレス','bb','at','ジェイエムプレス'],
   ['リバースリストカール','bb','af','リストエクステンション']
  ],
  abs:[
   ['ケーブルクランチ（立位）','cb','xu','スタンディングケーブルクランチ'],
   ['パロフプレス','cb','xd','パロープレス ケーブルパロフプレス'],
   ['トーソローテーション（マシン）','mc','xo','トルソーローテーション ロータリートルソー'],
   ['ランドマインツイスト','bb','xo'],
   ['ケーブルリバースクランチ','cb','xl'],
   ['ドラゴンフラッグ','bw','xd']
  ],
  whole:[
   ['ハングパワークリーン','bb','','ハングクリーンパワー'],
   ['ハングパワースナッチ','bb',''],
   ['ダンベルスラスター','db',''],
   ['ケトルベルクリーン','kb',''],
   ['ケトルベルスナッチ','kb',''],
   ['ターキッシュゲットアップ','kb','','トルコ式ゲットアップ']
  ]
 };
 const alternate=[
  ['ラックプル','ハーフデッドリフト ハーフデッド ハーフデットリフト ハーフデット ハーフデッドリフ ハーフデットリフ ハーフデドリフト ハーフデッドリフトラックプル トップサイドデッドリフト ラックデッドリフト'],
  ['ナローグリップのラットプルダウン','ラットプルダウンナロー ラットプルナロー ラットプルダウンナローグリップ ナローラットプルダウン ナローグリップラットプルダウン'],
  ['シーテッドロウ','シーテッドロー シーテッドローイング ケーブルローイング ケーブルロー ロープーリー'],
  ['ロウマシン','ローマシン シーテッドローイングマシン シーテッドローマシン マシンローイング マシンロウ ローイングマシン筋トレ'],
  ['ワンハンドロウ','ワンハンドロー ワンハンドローイング ダンベルロー ダンベルローイング'],
  ['ベントオーバーロウ','ベントオーバーロー ベントオーバーローイング バーベルローイング バーベルロウ'],
  ['Tバーロウ','Tバーロー Tバーローイング'],
  ['チェストサポートロウ','チェストサポートロー チェストサポートローイング']
 ];
 const norm=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g,s=>String.fromCharCode(s.charCodeAt(0)+96))
   .replace(/[\s・／/_（()）【】「」:.,\-]+/g,'').replace(/ラットフレックサー?|ラットフレクサ(?!ー)|ラットフレックス/g,'ラットフレクサー')
   .replace(/アンダーグリップ|リバースグリップ/g,'逆手').replace(/magグリップ/g,'マググリップ').replace(/ブイグリップ|ヴィーグリップ/g,'vグリップ');
 const byKey=new Map(),list=new Map(),newMoves=new Map(),names=[];
 function register(n,alias){
  if(!list.has(n))list.set(n,new Set());
  [n,...String(alias||'').split(/[・ ]/)].filter(Boolean).forEach(a=>{
   const k=norm(a);if(!k)return;
   list.get(n).add(k);
   if(k===norm(n)||!byKey.has(k))byKey.set(k,n);
  });
 }
 for(const e of LIB)register(e.n,e.sub);
 for(const [a,n] of Object.entries(SAME))if(LIB_OF.has(n))register(n,a);
 for(const [n,a] of alternate)register(n,a);
 for(const [p,items] of Object.entries({...additions,back:[...variants,...additions.back]}))for(const [n,q,group,a] of items){
  if(LIB_OF.has(n)||newMoves.has(n))continue;
  names.push(n);newMoves.set(n,{q,group,p});register(n,a);
 }
 const key=n=>byKey.get(norm(n))||n;
 const part=n=>newMoves.get(key(n))?.p||LIB_OF.get(key(n))?.p[0]||'';
 const badge=n=>newMoves.has(n)?partName(newMoves.get(n).p)+'・'+GEAR[newMoves.get(n).q]+'（記録用）':'';
 const extra=(p,q,sub)=>{
  const mine=ownMoves();
  return names.filter(n=>{
   const e=newMoves.get(n);
   if(p!==e.p)return false;
   if(mine[n]?.[3]&&(!q&&!sub||mine[n][3]!==p))return false;
   return (!q||q===e.q||q==='home'&&e.q==='bw')&&(!sub||sub===e.group);
  });
 };
 const label=n=>key(n)==='ラックプル'&&n!=='ハーフデッドリフト'?'ハーフデッドリフト（'+n+'）':n;
 const family=n=>/ラックプル|デッドリフト/.test(n)?'dead':/フレクサー/.test(n)?'flex':/ラットプル/.test(n)?'lat':/ロウ|ロー(?:マシン|イング)|^ローロー/.test(n)?'row':'other';
 function groups(n){
  const e=LIB_OF.get(n);
  if(e)return e.p;
  const own=ownMoves()[n]?.[3];
  if(key(n)==='ラックプル')return [...new Set(['back','legs',own].filter(Boolean))];
  if(own)return [own];
  const id=key(n);
  return LIB_OF.get(id)?.p||[newMoves.get(id)?.p||partOf(n)];
 }
 // 部位を開いた時は動作→器具、最後に自重。直近・頻度・今回のタブは記録の順を優先。
 const headings={
  chest:[['ベンチ・フロアプレス',/ベンチ|フロアプレス|インクラインダンベルプレス|デクラインダンベルプレス/],['プレス',/プレス/],['フライ',/フライ/],['ディップス・ほか',/.*/]],
  back:[['デッドリフト系',/ラックプル|デッドリフト/],['ラットプル',/ラットプル/],['ラットフレクサー',/フレクサー/],['ロウ・ローイング',/ロウ|ローマシン/],['プルオーバー・ほか',/プルオーバー|ストレートアーム/],['懸垂・ほか',/.*/]],
  shoulder:[['肩のプレス',/プレス/],['サイドレイズ',/サイドレイズ/],['フロントレイズ',/フロントレイズ/],['リア・フェイスプル',/リア|フェイスプル/],['ロウ・ほか',/.*/]],
  legs:[['スクワット',/スクワット/],['レッグプレス・エクステンション',/レッグプレス(?!カーフ)|レッグエクステンション/],['デッドリフト系',/ラックプル|デッドリフト/],['レッグカール',/カール/],['ランジ・ステップ',/ランジ|ステップ/],['カーフ・ほか',/.*/]],
  glutes:[['ヒップスラスト・ブリッジ',/スラスト|ブリッジ|ヒップリフト/],['キックバック・アブダクション',/キックバック|アブダクション/],['スクワット・プレス',/スクワット|プレス/],['ランジ・ステップ',/ランジ|ステップ/],['デッドリフト・ほか',/.*/]],
  arms:[['カール',/^(?!.*リスト).*カール/],['プレスダウン・伸ばす動き',/エクステンション|プレスダウン|キックバック/],['プレス・ほか',/プレス|ディップス/],['手首・ほか',/.*/]],
  abs:[['クランチ',/クランチ/],['サイド・回旋',/サイド|ツイスト|チョップ|ローテーション/],['レッグレイズ・ほか',/.*/]],
  whole:[['クリーン・スナッチ',/クリーン|スナッチ/],['スラスター・ほか',/.*/]],
  cardio:[['マシン',/ミル|バイク|マシン|トレーナー/],['ほか',/.*/]]
 };
 const priority=Object.keys(headings),gears=['bb','db','mc','cb','kb','hm','bw'];
 const serial=new Map([...LIB.map(x=>x.n),...names].map((n,i)=>[n,i]));
 function rank(r,tab){
  const p=headings[tab]?tab:r.p[0];
  const body=r.gear==='bw'||(!r.gear&&/^自重/.test(r.n));
  const family=headings[p]?.findIndex(a=>a[1].test(r.id))??0;
  const num=serial.get(r.id)??900;
  const zone=body?'自重':headings[p]?.[family]?.[0]||'自分の種目';
  const caption=tab==='all'?((p?partName(p):'その他')+'　'+zone):zone;
  const gear=r.gear?gears.indexOf(r.gear):9;
  const fixed=r.id==='ラックプル'?1:r.id==='デッドリフト'?0:num+2;
  return {key:(body?1e8:0)+(priority.includes(p)?priority.indexOf(p):10)*1e6+(body?0:family)*1e5+gear*1e4+fixed,caption};
 }
 function arrange(rows,tab){
  return rows.map(r=>({...r,...rank(r,tab)})).sort((a,b)=>a.key-b.key);
 }
 const order=(ns,tab)=>arrange([...new Set(ns)].map(n=>({n,p:[tab],id:key(n),gear:gearFor(key(n))})),tab).map(r=>r.n);
 const gearFor=id=>(LIB_OF.get(id)||newMoves.get(id))?.q||'';
 // 登録名に対応する既存の動きだけを使う。別の器具・グリップ、任意の名前、HIITタイマーには紐付けない。
 function example(n){
  const e=LIB_OF.get(n)||(key(n)==='ラックプル'?LIB_OF.get('ラックプル'):
   ['ダンベルプレス','ダンベルカール','ダンベルロウ','ケーブルロウ','チンニング','プッシュアップ','腕立て','バーベルスクワット','ダンベルランジ','ダンベルブルガリアンスクワット'].includes(n)?moveOf(n):null);
  if(!e||e.n==='HIIT'||!FIG[e.f]||!HOW[e.f]||/できなければ|ペットボトル/.test(n))return null;
  return e;
 }
 // 索引だけに別表記を足す。名前・回数単位・過去の記録は書き換えない。
 function row(n){
  const id=key(n),p=groups(n),f=family(id),meta=LIB_OF.get(id)||newMoves.get(id);
  const words=[...(list.get(id)||[]),norm(n),...p.map(partName),GEAR[meta?.q]];
  if(f==='row')words.push('ローイング','ロウイング');
  if(f==='flex')words.push('ラットフレックス','ラットフレクサー');
  if(f==='flex'||f==='lat'||(f==='row'&&meta?.q==='cb'&&p.includes('back'))){
   if(/グリップ|ロープ|逆手|ナロー|ワイド/.test(id))words.push('グリップ');
   if(f==='lat'&&id!=='ラットプルダウン')words.push('アタッチメント','ラットプルアタッチメント','ラットプルダウンアタッチメント','ラットプルグリップ','ラットプルダウングリップ');
   if(f==='row'&&newMoves.has(id))words.push('アタッチメント');
  }
  if(/逆手/.test(id))words.push('アンダー','リバース');
  if(/Vグリップ/.test(id))words.push('Vバー','Vハンドル');
  if(/プルダウン/.test(id))words.push('プルダウン');
  const aliases=[...new Set(words.filter(Boolean).map(norm))];
  return {n,id,p,f,aliases,gear:meta?.q||'',demo:example(n)};
 }
 function match(rows,q){
  const terms=q.normalize('NFKC').trim().split(/[\s、・,/()]+/).map(norm).filter(Boolean),whole=norm(q);
  if(!terms.length)return rows;
  const ranked=[];
  for(const r of rows){
   const exact=r.aliases.includes(whole);
   if(!exact&&!terms.every(t=>r.aliases.some(a=>a.includes(t))))continue;
   const score=norm(r.n)===whole?0:exact?1:r.aliases.some(a=>a.startsWith(whole))?2:3;
   ranked.push({r,score});
  }
  return ranked.sort((a,b)=>a.score-b.score).map(x=>x.r);
 }
 const search=(catalog,q)=>match([...new Set(catalog)].map(row),q).map(r=>r.n);
 const goodName=n=>n&&n.length<=60&&norm(n)&&!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069<>]/.test(n)&&!n.startsWith('=')&&!Object.hasOwn(Object.prototype,n)&&!Object.hasOwn(NTSHORT,n);
 function open(current,select,wide=false){
  if(!ntP||location.hash!=='#note'||$('n49Dialog'))return;
  const day=ntD,page=ntP,here=new Map(),past=new Map(),profile=ownMoves();
  for(const g of nt31Group()){
   const all=here.get(g.name)||[];
   here.delete(g.name);
   here.set(g.name,[...all,...g.sets]);
  }
  for(const l of logs()){
   if(l.k!=='g'||l.d>Math.min(day,today()))continue;
   for(const [n,sets] of l.x){
    if(!n||!sets?.length)continue;
    if(!past.has(n))past.set(n,{d:-Infinity,days:new Set()});
    const x=past.get(n);
    x.days.add(l.d);
    if(l.d>=x.d){x.d=l.d;x.last=sets.at(-1)}
   }
  }
  const recent=[...past.keys()].reverse().sort((a,b)=>past.get(b).d-past.get(a).d);
  const hereNames=[...here.keys()].reverse();
  const established=[...new Set([...hereNames,...recent,...Object.keys(profile)])];
  const seen=new Set(established.map(key));
  const catalog=established.slice();
  for(const n of ['ベンチプレス','ダンベルプレス','スクワット','ラットプルダウン','デッドリフト','サイドレイズ','ダンベルショルダープレス','アームカール','レッグプレス','リアレイズ',...LIB.map(e=>e.n),...names]){
   if(seen.has(key(n)))continue;
   catalog.push(n);seen.add(key(n));
  }
  const all=catalog.map(row),byName=new Map(all.map(r=>[r.n,r]));
  const byDay=recent.map(n=>byName.get(n));
  const often=byDay.slice().sort((a,b)=>past.get(b.n).days.size-past.get(a.n).days.size);
  const parts=VPARTS().filter(([p])=>p!=='used');
  const title=k=>k==='abs'?'腹':k==='whole'?'全身':partName(k);
  const dlg=document.createElement('dialog');
  dlg.id='n49Dialog';dlg.className='choose66';dlg.setAttribute('aria-label','種目を選ぶ');
  const b=(k,v,l)=>'<button type="button" data-c66'+k+'="'+esc(v)+'">'+esc(l)+'</button>';
  const filter=(p,l)=>b('part',p,l);
  let tab='all',sub='',busy=false,base,onlyDemo=false;
  try{base=localStorage.getItem(SK)}catch{}
  dlg.innerHTML=`<header><b>種目を選ぶ</b><button type="button" id="n49Close">閉じる</button></header>
   <section class="c66browse">
    <input type="search" id="n49Query" placeholder="種目・別名を検索　例 ラットプル V" aria-label="種目を検索" autocomplete="off" enterkeyhint="search">
    <div id="c66Tabs" role="group" aria-label="記録から選ぶ">${filter('all','すべて')}${filter('recent','直近')}${filter('often','よく使う')}${filter('here','今回')}</div>
    <div id="c66Parts" role="group" aria-label="部位から選ぶ">${parts.map(([k])=>filter(k,title(k))).join('')}<button type="button" id="c67Only" aria-pressed="false" aria-label="動きが見られる種目だけを表示">図あり</button></div>
    <div id="c66Back" role="group" aria-label="背中の種目で絞り込む" hidden>${[['dead','デッド'],['lat','ラットプル'],['flex','フレクサー'],['row','ロウ'],['other','ほか']].map(([k,l])=>b('sub',k,l)).join('')}</div>
    <div id="c66Meta"><small role="status" id="c66Total"></small><select id="c67Gear" aria-label="器具から選ぶ"></select><button type="button" id="c66Clear">リセット</button></div>
   </section>
   <div id="n49List" aria-label="種目の候補"></div>
   <button type="button" id="c66Add">＋ 自分の種目を登録</button>
   <section id="c67Preview" aria-label="動きの確認" hidden></section>
   <section id="c66Custom" hidden>
    <button type="button" id="c66Return">‹ 一覧に戻る</button>
    <h3>自分の種目を登録</h3>
    <label>種目名<input type="text" id="c66Name" placeholder="例　片手マシンロウ" autocomplete="off" maxlength="60"></label>
    <label>部位<select id="c66Group"><option value="">部位を選ぶ</option>${parts.filter(([p])=>p!=='cardio').map(([p])=>'<option value="'+p+'">'+esc(partName(p))+'</option>').join('')}</select></label>
    <p>「kg × 回」で記録する種目です。自重は 0kg。登録先はこの端末の種目一覧です。セットや履歴はまだ追加しません。</p>
    <div id="c66Dup"></div><button type="button" id="c66Save">登録して選ぶ</button>
   </section>
   <div id="c66Warn" role="alert" hidden></div>`;
  document.body.append(dlg);
  const q=k=>dlg.querySelector('#'+k),box=q('n49List'),field=q('n49Query'),custom=q('c66Custom'),gear=q('c67Gear'),panel=q('c67Preview');
  function warn(t=''){q('c66Warn').textContent=t;q('c66Warn').hidden=!t}
  function cell({n,id,p,gear,demo}){
   const sets=here.get(n),x=past.get(n),unit=unitOf(n);
   const latest=sets?.at(-1);
   let detail=[p[0]?title(p[0]):'',GEAR[gear],unit].filter(Boolean).join('・');
   if(id==='ラックプル')detail='記録名　'+n+' ・ '+unit;
   if(!demo&&newMoves.has(id))detail+='　記録用';
   const line=latest&&tab!=='recent'&&tab!=='often'?'今回 '+sets.length+'セット　'+nt37Pair([latest.w,latest.x],unit):
    x?dstr(x.d).split('（')[0]+'　'+nt37Pair(x.last,unit):'';
   const tag=n===current?'選択中':tab==='often'&&x?x.days.size+'日':profile[n]?.[3]?'登録済み':'';
   return `<div class="c67Row"><button type="button" data-n49pick="${esc(n)}"${n===current?' aria-current="true"':''}><span><b>${esc(label(n))}</b>
    <small>${esc(detail)}${line?'<br>'+esc(line):''}</small></span><span class="c66Mark">${tag?'<em>'+esc(tag)+'</em>':''} ›</span></button>${demo?'<button type="button" data-c67demo="'+esc(n)+'" aria-label="'+esc(label(n))+'の動きを見る"><i aria-hidden="true">▶</i> 動き</button>':''}</div>`;
  }
  function draw(){
   warn();
   const query=field.value.trim();
   let rows=tab==='recent'?byDay:tab==='often'?often:tab==='here'?hereNames.map(n=>byName.get(n)):tab==='all'?all:all.filter(r=>r.p.includes(tab));
   if(tab==='back'&&sub)rows=rows.filter(r=>r.f===sub);
   if(onlyDemo)rows=rows.filter(r=>r.demo);
   const prev=gear.value,ids=gears.filter(k=>rows.some(r=>r.gear===k));
   gear.innerHTML='<option value="">器具すべて</option>'+ids.map(k=>'<option value="'+k+'">'+esc(GEAR[k])+'</option>').join('');
   gear.value=ids.includes(prev)?prev:'';
   gear.hidden=ids.length===0;
   if(gear.value)rows=rows.filter(r=>r.gear===gear.value);
   if(tab==='all'||headings[tab])rows=arrange(rows,tab);
   rows=match(rows,query);
   for(const el of dlg.querySelectorAll('[data-c66part]'))el.setAttribute('aria-pressed',String(el.dataset.c66part===tab));
   for(const el of dlg.querySelectorAll('[data-c66sub]'))el.setAttribute('aria-pressed',String(el.dataset.c66sub===sub));
   q('c66Back').hidden=tab!=='back';
   q('c67Only').setAttribute('aria-pressed',String(onlyDemo));
   const desc=tab==='recent'?'新しい順':tab==='often'?'実施日数順':tab==='here'?'今回のノート':tab==='all'?'すべて':title(tab);
   q('c66Total').textContent=desc+'　'+rows.length+'種目';
   q('c66Clear').hidden=!query&&tab==='all'&&!onlyDemo&&!gear.value;
   const elsewhere=(tab!=='all'||onlyDemo||gear.value)&&query&&match(all,query).length;
   const captions=!query&&!sub&&rows.length>3;
   box.innerHTML=rows.map((r,i)=>(captions&&r.caption&&rows[i-1]?.caption!==r.caption?'<h3 class="c67Label">'+esc(r.caption)+'</h3>':'')+cell(r)).join('')||
    '<p class="c66Empty">'+(query||onlyDemo||gear.value?'この条件に合う種目はありません。':tab==='here'?'ノートで種目を選ぶと、ここから戻れます。':'トレ履歴に反映した種目がここに並びます。')+'</p>'+
    (elsewhere?b('find','1','全種目から検索'):'')+(query||onlyDemo||gear.value?b('reset','1',tab==='all'?'全種目を表示':'この一覧の絞り込みを解除'):tab!=='all'?filter('all','すべての種目を見る'):'');
   box.scrollTop=0;
  }
  function toggle(form){
   warn();
   custom.hidden=!form;
   for(const e of [dlg.querySelector('.c66browse'),box,q('c66Add')])e.hidden=form;
   if(form){
    q('c66Name').value=field.value.trim().slice(0,60);
    q('c66Group').value=parts.some(([p])=>p===tab&&p!=='cardio')?tab:'';
    check();
   }else draw();
  }
  function check(){
   warn();
   const n=q('c66Name').value.trim(),p=q('c66Group').value;
   const isShort=Object.hasOwn(NTSHORT,n)&&!NTSHORT[n].startsWith('=');
   const target=key(isShort?NTSHORT[n]:n);
   const duplicate=norm(n)&&all.find(r=>norm(n)===norm(r.n)||norm(target)===norm(r.id));
   q('c66Dup').innerHTML=duplicate?'<small>同じ名前・別名で登録済みです。</small>'+b('use',duplicate.n,label(duplicate.n)+' を選ぶ'):
    n&&!goodName(n)?'<small>記号や予約語を避け、別の名前にしてください。</small>':'';
   q('c66Save').disabled=!!duplicate||!goodName(n)||!p;
   return {n,p};
  }
  function saveNew(n,p){
   try{
    if(base===undefined)throw Error();
    if(localStorage.getItem(SK)!==base){warn('ほかの画面で種目が変更されました。閉じて選び直してください。');return false}
    const raw=base===null?{}:JSON.parse(base);
    if(!raw||typeof raw!=='object'||Array.isArray(raw)||('p' in raw&&(!raw.p||typeof raw.p!=='object'||Array.isArray(raw.p))))throw Error();
    if(Object.keys(raw.p||{}).length>=200){warn('種目設定の上限（200件）です。既存の種目を選んでください。');return false}
    const next={...raw,p:{...raw.p,[n]:[3,12,2,p]}};
    if(Object.hasOwn(raw.p||{},n)||cleanSets(next).p[n]?.[3]!==p||!keep(SK,next))throw Error();
    OWN=null;
    return true;
   }catch{warn('端末に登録できませんでした。元の記録と空き容量をご確認ください。');return false}
  }
  function choose(n,save){
   if(busy||!dlg.open)return;
   if(location.hash!=='#note'||!ntP||ntD!==day||ntP!==page){warn('ノートが変わりました。閉じて選び直してください。');return}
   if(!wide&&n!==current&&ntMany()>=NTMAX){
    const i=ntMany()-1,l=ntRow[i];
    if(!(l?.n&&!l.s.length&&!ntOf(i).length)){warn('ノートがいっぱいです。空き行を作ってください。');return}
   }
   busy=true;
   try{if(select(n,save))dlg.close()}finally{busy=false}
  }
  let stopPreview=null;
  function preview(n,source){
   const r=byName.get(n),e=r?.demo;
   if(!e||stopPreview||!custom.hidden||!dlg.open)return;
   const scroll=box.scrollTop,top=dlg.scrollTop;
   const before=[dlg.querySelector('.c66browse'),box,q('c66Add')];
   for(const el of before)el.hidden=true;
   const heading=dlg.querySelector('header b');
   heading.textContent='動きの確認';
   panel.hidden=false;
   panel.innerHTML=`<button type="button" id="c67Return">‹ 候補に戻る</button>
    <h2>${esc(label(n))}</h2>
    <p class="c67Caption">${esc(e.p.map(title).join('・'))}　${esc(GEAR[e.q])}　${esc(unitOf(n))}で記録</p>
    <div class="c67Stage">${fig(e.f,true,esc(n)+'の動き')}<span>横になぞると回転</span></div>
    <div class="c67Controls"><button type="button" id="c67Play"></button><button type="button" id="c67Slow" aria-pressed="false">ゆっくり</button><button type="button" id="c67Angle">角度を戻す</button></div>
    <ol>${HOW[e.f].split('|').map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>
    <button type="button" id="c67Choose">この種目を選ぶ</button>`;
   dlg.scrollTop=0;
   const canvas=panel.querySelector('canvas'),play=q('c67Play'),slow=q('c67Slow');
   // 共通の描画と回転処理を使用し、この画面だけ再生・停止・速度を独立させる。
   canvas.dataset.eye='67';
   let frame=0,last=0,elapsed=0,speed=1,running=!calm.matches,closed=false;
   function repaint(){
    if(!closed&&canvas.isConnected)paint(canvas,e.f,beat(elapsed,FIG[e.f]),canvas.dataset.yaw===undefined?undefined:Number(canvas.dataset.yaw));
   }
   function tick(now){
    frame=0;
    if(!running||closed||!canvas.isConnected||document.hidden||!dlg.open)return;
    if(!last||now-last>=33){
     if(last)elapsed+=Math.min(80,now-last)*speed;
     last=now;repaint();
    }
    frame=requestAnimationFrame(tick);
   }
   function refresh(){
    if(frame)cancelAnimationFrame(frame);
    frame=last=0;
    play.textContent=running?'一時停止':'再生';
    repaint();
    if(running&&!closed&&!document.hidden)frame=requestAnimationFrame(tick);
   }
   function rotate(){if(!running&&canvas.dataset.turn)repaint()}
   play.onclick=()=>{running=!running;refresh()};
   slow.onclick=()=>{speed=speed===1?.5:1;slow.setAttribute('aria-pressed',String(speed!==1))};
   q('c67Angle').onclick=()=>{delete canvas.dataset.yaw;delete canvas.dataset.turn;repaint()};
   q('c67Choose').onclick=()=>choose(n);
   q('c67Return').onclick=()=>stopPreview?.(true);
   document.addEventListener('visibilitychange',refresh);
   document.addEventListener('pointermove',rotate);
   window.addEventListener('resize',repaint);
   stopPreview=restore=>{
    closed=true;stopPreview=null;
    if(frame)cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange',refresh);
    document.removeEventListener('pointermove',rotate);
    window.removeEventListener('resize',repaint);
    panel.replaceChildren();panel.hidden=true;
    if(restore){
     for(const el of before)el.hidden=false;
     heading.textContent='種目を選ぶ';warn();
     source.focus({preventScroll:true});box.scrollTop=scroll;dlg.scrollTop=top;
    }
   };
   q('c67Return').focus({preventScroll:true});refresh();
  }
  field.oninput=gear.onchange=draw;
  q('c66Name').oninput=q('c66Group').onchange=check;
  dlg.onclick=e=>{
   const el=e.target.closest('button');if(!el)return;
   const d=el.dataset;
   if(el.id==='n49Close')dlg.close();
   else if(el.id==='c66Clear'||d.c66find||d.c66reset){
    if(!d.c66reset)tab='all';
    if(!d.c66find)field.value='';
    sub='';gear.value='';onlyDemo=false;draw();
   }
   else if(el.id==='c67Only'){onlyDemo=!onlyDemo;draw()}
   else if(d.c67demo)preview(d.c67demo,el);
   else if(el.id==='c66Add')toggle(true);
   else if(el.id==='c66Return')toggle(false);
   else if(el.id==='c66Save'){
    const {n,p}=check();
    if(!el.disabled)choose(n,()=>saveNew(n,p));
   }
   else if(d.c66part){tab=tab===d.c66part?'all':d.c66part;sub='';gear.value='';draw()}
   else if(d.c66sub){sub=sub===d.c66sub?'':d.c66sub;gear.value='';draw()}
   else if(d.n49pick||d.c66use)choose(d.n49pick||d.c66use);
  };
  const leave=()=>dlg.close();
  window.addEventListener('hashchange',leave);
  dlg.onclose=()=>{stopPreview?.(false);window.removeEventListener('hashchange',leave);dlg.remove()};
  dlg.oncancel=e=>{if(stopPreview){e.preventDefault();stopPreview(true)}else if(!custom.hidden){e.preventDefault();toggle(false)}};
  draw();dlg.showModal();
 }
 return Object.freeze({open,search,label,part,badge,extra,order,names:Object.freeze(names)});
})();
