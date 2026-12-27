// Competition dates checked on 2026-12-27 JST. Dates are provisional. No registration is performed.
const stage31=(()=>{
 const refs={"mg":["マッスルゲート","https://musclegate.jp/news/2027年マッスルゲート-追加開催日程決定のお知らせ-3/"],"zen":["ZeniX","https://zenix-jp.com/info/2517/"],"pro":["ZeniX・Pro / PQ","https://zenix-jp.com/info/2640/"],"jbb":["JBBF","https://www.jbbf.jp/tournaments/?fy=2027"],"apf":["APF","https://apf.fitness/information/23680/"],"ssa":["SSA","https://s-s-a.jp/archives/32525"],"bbj":["ベストボディ・ジャパン","https://ameblo.jp/bbj2012/entry-12985166209.html"]};
 const rows=[
  ["mg",211,"大阪大会","",1],
  ["apf",313,"横浜大会","",1],
  ["mg",320,"沖縄大会","",2],
  ["zen",327,"Spring Star Championship（Natural）","千葉",1],
  ["mg",328,"千葉大会","",1],
  ["apf",328,"神戸大会","",1],
  ["bbj",403,"関東オープン","",1],
  ["mg",404,"博多大会","",1],
  ["mg",410,"栃木大会","",1],
  ["apf",410,"埼玉大会","",1],
  ["bbj",411,"さいたま大会","",1],
  ["ssa",411,"BODY MAKE CUP＆新人類 in SPRING","千葉",1],
  ["mg",418,"愛知春季大会","",1],
  ["bbj",418,"岐阜大会","",1],
  ["ssa",418,"SPRING CUP予選","埼玉",1],
  ["mg",424,"西東京大会","",1],
  ["zen",424,"Osaka Open","大阪",1],
  ["bbj",425,"近畿大会","",1],
  ["apf",425,"東京大会","",1],
  ["apf",508,"千葉大会","",1],
  ["mg",509,"小樽大会","",1],
  ["zen",509,"Golden Blaze Championship","埼玉",1],
  ["mg",516,"埼玉大会","",1],
  ["bbj",516,"千葉大会","",1],
  ["apf",516,"福岡大会","",1],
  ["ssa",516,"TOKYO WEST予選","東京",1],
  ["mg",523,"福島大会","",1],
  ["apf",523,"仙台大会","",1],
  ["zen",523,"Iron Rise Natural Classic（Natural）","東京",1],
  ["mg",529,"浜松大会","",1],
  ["mg",529,"横須賀大会","",1],
  ["bbj",530,"神戸大会","",1],
  ["ssa",530,"関西新人類","大阪",1],
  ["zen",530,"Muscle King Cup（Natural）","兵庫",1],
  ["mg",605,"ウーマンズコンテスト","",1],
  ["ssa",605,"湘南予選","神奈川",1],
  ["mg",606,"四国大会","",1],
  ["bbj",606,"水戸大会","",1],
  ["apf",606,"大阪大会","",1],
  ["zen",606,"Sunrise Classic","神奈川",1],
  ["zen",612,"Mid Japan Open","愛知",1],
  ["mg",613,"久留米大会","",1],
  ["bbj",613,"金沢大会","",1],
  ["ssa",613,"名古屋予選","愛知",1],
  ["apf",619,"宮崎大会","",1],
  ["zen",619,"Seven Star Championship","大阪",1],
  ["bbj",620,"京都大会","",1],
  ["bbj",626,"岡山大会","",1],
  ["apf",626,"神奈川大会","",1],
  ["pro",626,"Tokyo Pro","首都圏",1],
  ["bbj",627,"静岡大会","",1],
  ["ssa",627,"千葉予選","千葉",1],
  ["ssa",627,"PRO NOVICE 01","千葉",1],
  ["apf",703,"沖縄大会","",1],
  ["zen",703,"Uplift Classic","東京",1],
  ["pro",703,"Open PQ","東京",1],
  ["bbj",704,"東日本大会","",1],
  ["ssa",704,"BODY MAKE CUP＆新人類 in SUMMER","埼玉",1],
  ["mg",707,"東京スポルテック大会","",1],
  ["jbb",709,"SPORTEC CUP","東京都",1],
  ["bbj",711,"福岡大会","",1],
  ["ssa",711,"大阪予選","大阪",1],
  ["mg",717,"神奈川大会","",2],
  ["bbj",719,"関東大会","",1],
  ["zen",719,"Golden Star Championship（Natural）","石川",1],
  ["mg",724,"熊本大会","",2],
  ["bbj",724,"仙台大会","",1],
  ["apf",724,"東京大会","",1],
  ["mg",731,"仙台大会","",1],
  ["bbj",731,"甲府大会","",1],
  ["mg",801,"東京ベイ大会","",1],
  ["jbb",801,"オールジャパン フィットネス チャンピオンシップス","岐阜県",1],
  ["bbj",801,"大阪大会","",1],
  ["apf",801,"愛知大会","",1],
  ["bbj",807,"長野大会","",1],
  ["ssa",807,"MASTERS CUP","東京",1],
  ["ssa",807,"東京予選","東京",2],
  ["zen",807,"Beef Sasaki Japan Classic","千葉",1],
  ["bbj",808,"東海大会","",1],
  ["mg",811,"神戸大会","",1],
  ["jbb",811,"ジャパンオープン選手権大会","大阪府",1],
  ["mg",814,"湘南大会","",1],
  ["jbb",814,"全国高校生男子ボディビル選手権大会","東京都",2],
  ["jbb",814,"全国高校生 メンズフィジーク チャンピオンシップス","東京都",2],
  ["jbb",814,"オールジャパン ジュニア フィットネス チャンピオンシップス","東京都",2],
  ["jbb",814,"日本ジュニア男子ボディビル 選手権大会","東京都",2],
  ["jbb",814,"日本ジュニアクラシックフィジーク選手権大会","東京都",2],
  ["apf",814,"静岡大会","",1],
  ["zen",821,"Royal Classic（Natural）","千葉",1],
  ["mg",822,"広島大会","",1],
  ["bbj",822,"宇都宮大会","",1],
  ["mg",828,"山口大会","",1],
  ["zen",828,"Tokai Open","静岡",1],
  ["jbb",829,"日本マスターズ選手権大会","静岡県",1],
  ["bbj",829,"東京大会","",1],
  ["apf",829,"神奈川大会","",1],
  ["ssa",829,"京都予選","京都",1],
  ["bbj",904,"奈良大会","",1],
  ["ssa",904,"茨城予選","茨城",1],
  ["zen",904,"Kansai Natural Classic（Natural）","兵庫",1],
  ["mg",905,"長崎大会","",1],
  ["mg",905,"群馬大会","",1],
  ["jbb",905,"日本クラシックボディビル選手権大会","長野県",1],
  ["jbb",905,"日本クラシックフィジーク選手権大会","長野県",1],
  ["bbj",905,"札幌大会","",1],
  ["apf",905,"東京大会","",1],
  ["ssa",905,"福岡予選","福岡",1],
  ["mg",911,"関東大会","",1],
  ["bbj",911,"新潟大会","",1],
  ["apf",911,"長野大会","",1],
  ["mg",912,"愛知大会","",1],
  ["jbb",912,"日本クラス別選手権大会","宮城県",1],
  ["bbj",912,"名古屋大会","",1],
  ["ssa",912,"東北予選","宮城",1],
  ["zen",912,"Powerhouse Gym Japan Classic","埼玉",1],
  ["bbj",918,"高知龍馬大会","",1],
  ["ssa",918,"東海帝王予選","愛知",1],
  ["zen",918,"Shinshu Natural Classic（Natural）","長野",1],
  ["mg",920,"福岡大会","",1],
  ["bbj",920,"横浜大会","",1],
  ["apf",923,"北海道大会","",1],
  ["mg",925,"札幌大会","",1],
  ["zen",925,"Fukuoka Championship","福岡",1],
  ["bbj",926,"広島大会","",1],
  ["ssa",926,"横浜予選","神奈川",1],
  ["jbb",1002,"JBBF フィットネス ジャパン グランドチャンピオンシップス","東京都",1],
  ["jbb",1002,"日本男子ボディビル選手権大会 / 日本女子フィジーク選手権大会","東京都",1],
  ["zen",1002,"Ryukyu Championship","沖縄",1],
  ["bbj",1003,"那覇大会","",1],
  ["ssa",1003,"四国予選","松山",1],
  ["bbj",1009,"前橋大会","",1],
  ["ssa",1009,"埼玉予選","埼玉",1],
  ["mg",1010,"奈良かしはら大会","",1],
  ["apf",1010,"香川大会","",1],
  ["mg",1011,"茨城大会","",1],
  ["bbj",1011,"愛知大会","",1],
  ["ssa",1011,"札幌予選","札幌",1],
  ["zen",1011,"Central West Championship","兵庫",1],
  ["mg",1016,"京都大会","",1],
  ["apf",1016,"大阪大会","",1],
  ["bbj",1017,"関西大会","",1],
  ["zen",1017,"Titan Classic","埼玉",1],
  ["bbj",1023,"首都圏大会","",1],
  ["apf",1023,"東京 ナイトショー","",1],
  ["ssa",1023,"関西予選","神戸",1],
  ["mg",1030,"静岡大会","",1],
  ["ssa",1030,"静岡予選","静岡",1],
  ["pro",1030,"Japan Pro","東京",1],
  ["apf",1031,"静岡大会","",1],
  ["apf",1106,"埼玉大会","",1],
  ["zen",1106,"Kansai Apex Classic（Natural）","兵庫",1],
  ["ssa",1113,"最終予選","埼玉",1],
  ["ssa",1113,"PRO NOVICE 02","埼玉",1],
  ["zen",1113,"North Iron Spirit（Natural）","福島",1],
  ["zen",1120,"Crown Classic（Natural）","首都圏",1],
  ["mg",1121,"別府大会","",1],
  ["mg",1123,"北陸大会","",1],
  ["ssa",1127,"FINAL","東京",2],
  ["bbj",1128,"日本大会","",1],
  ["apf",1128,"Grand Championships","",1],
  ["pro",1128,"Olympia Amateur Japan","首都圏",1],
  ["pro",1211,"Natural Teppen Classic","千葉",1]
 ];
/* All times are local calendar dates, stored as YYYY-MM-DD. */
const KEY='mp-stage31-calendar-v1';
const checks=['大会要項・出場資格を確認','申込・入金・締切を確認','交通・宿泊を手配','衣装・持ち物を用意','受付時間・当日の流れを確認'];
const iso=d=>new Date(d*864e5).toISOString().slice(0,10);
const day=date=>/^\d{4}-\d\d-\d\d$/.test(date)?Date.parse(date+'T00:00:00Z')/864e5:NaN;
const valid=date=>Number.isFinite(day(date))&&iso(day(date))===date;
const pretty=d=>iso(d).slice(0,4)+'年'+dstr(d);
function distance(d){
 const t=d-today();
 return t>0?'あと'+t+'日':t<0?(-t)+'日前':'本日';
}
const catalog=rows.map(([k,md,name,area,length],id)=>{
 const start=Date.UTC(2027,Math.floor(md/100)-1,md%100)/864e5;
 const dates=Array.from({length},(_,i)=>start+i);
 return {k,id,name,area,start,dates,n:refs[k][0]+' '+name};
});
const organizer=k=>Object.hasOwn(refs,k)?'<a target="_blank" rel="noopener noreferrer" class="link" href="'+esc(refs[k][1])+'">'+esc(refs[k][0])+' 公式日程 ↗</a>':'';
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s・.-]+/g,'');
// 目標大会の準備だけを扱う。体の数値や練習の内容は保存・転記しない。
const states42=['検討中','出場予定','申込済み','保留','出場済み'];
const categories42=['申込・受付','交通・宿泊','衣装・持ち物','本番の流れ','その他'];
const fee42=['エントリー','交通','宿泊','その他'];
const record42=['体重','採寸','ポージング','体組成'];
const examples42=[
 [0,['出場区分と必要書類','申込完了メール','本人確認書類']],
 [1,['往復の経路を保存','宿泊の予約内容','会場までの道順']],
 [2,['ステージ衣装','控室の着替え','持ち物の最終確認']],
 [3,['集合場所を確認','呼び出し順を確認','当日の進行表を保存']]
];
const empty42=()=>({status:0,division:'',venue:'',goal:'',result:'',next:'',money:[null,null,null,null],list:[],habit:null});
const profile42=x=>x.prep42||empty42();
const text42=(v,n)=>typeof v==='string'&&v.length<=n;
const whole42=(v,n)=>Number.isInteger(v)&&v>=0&&v<=n;
const taskOK42=x=>x&&text42(x.t,60)&&x.t.trim()&&whole42(x.k,4)&&(x.before===null||whole42(x.before,365))&&typeof x.ok==='boolean';
const habitOK42=(h,d)=>h===null||h&&valid(h.start)&&h.start>='1900-01-01'&&h.start<=d&&Array.isArray(h.counts)&&h.counts.length===4&&h.counts.every(v=>whole42(v,Math.min(9999,day(d)-day(h.start)+1)))&&h.counts.some(Boolean);
const norm42=t=>t.normalize('NFKC').replace(/\s+/g,'').toLowerCase();
function good42(p,d){
 if(p===undefined)return true;
 return !!(p&&whole42(p.status,4)&&text42(p.division,48)&&text42(p.venue,70)&&text42(p.goal,100)&&text42(p.result,100)&&text42(p.next,120)
  &&Array.isArray(p.money)&&p.money.length===4&&p.money.every(v=>v===null||whole42(v,9999999))
  &&Array.isArray(p.list)&&p.list.length<=30&&p.list.every(taskOK42)&&new Set(p.list.map(a=>norm42(a.t))).size===p.list.length&&habitOK42(p.habit,d));
}
function data42(x,personal=true){
 if(!x.prep42||!good42(x.prep42,x.date))return {};
 const {status,division,venue,goal,result,next,money,list,habit}=x.prep42;
 return {prep42:{status,division,venue,goal,result,next,money:money.slice(),list:list.map(({t,k,before,ok})=>({t,k,before,ok})),habit:personal&&habit?{start:habit.start,counts:habit.counts.slice()}:null}};
}
const schedule42=(x,t)=>t.before==null?null:day(x.date)-t.before;
function totals42(x){
 const base=checks.filter((_,n)=>x.done[n]).length,custom=profile42(x).list;
 const done=base+custom.filter(t=>t.ok).length,total=checks.length+custom.length;
 return {done,total,left:total-done};
}
const next42=x=>checks.find((v,j)=>!x.done[j])||(profile42(x).list.some(t=>!t.ok)?'個別の準備を確認':'');
const cost42=p=>({yen:p.money.reduce((a,b)=>a+(b||0),0),missing:p.money.filter(v=>v===null).length});
const amount42=n=>n.toLocaleString('ja-JP')+'円';
const when42=d=>d<today()?'期限から '+(today()-d)+'日':d===today()?'今日まで':'あと '+(d-today())+'日';
const costText42=p=>{
 const c=cost42(p);return c.missing===4?'未入力':(c.missing?'小計 ':'')+amount42(c.yen);
};
// 当日の会場内の予定だけを候補に紐付ける。個人の場所メモは大会用JSON・ICSに載せない。
const okTime49=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const ok49=rows=>rows===undefined||Array.isArray(rows)&&rows.length<=24&&rows.every(r=>
 r&&okTime49(r.hm)&&text42(r.title,36)&&r.title.trim()&&text42(r.place,48)&&typeof r.ok==='boolean');
const id49=x=>x.date+'|'+x.n;
function local49(x){
 if(!x?.run49?.length||!ok49(x.run49))return {};
 return {run49:x.run49.map(({hm,title,place,ok})=>({hm,title,place,ok})).sort((a,b)=>a.hm.localeCompare(b.hm))};
}
// 持参数と帰りに確認した内訳を分離。既存の申込・準備の達成率には加えない。
const bagsNames52=['手元','バッグ','別袋'];
const ok52=rows=>rows===undefined||Array.isArray(rows)&&rows.length<=50&&rows.every(r=>
 r&&text42(r.t,60)&&r.t.trim()&&whole42(r.k,2)&&whole42(r.n,99)&&r.n>0&&whole42(r.p,r.n)&&whole42(r.r,r.p)&&whole42(r.u,r.p-r.r))&&
 new Set(rows.map(r=>norm42(r.t))).size===rows.length;
function local52(x){
 if(!x?.kit52?.length||!ok52(x.kit52))return {};
 return {kit52:x.kit52.map(({t,k,n,p,r,u})=>({t,k,n,p,r,u}))};
}
// 現実の申込・予約・送金とは独立した、端末内の手入力メモ。従来の概算は読み取りのみ。
const feeDate55=d=>typeof d==='string'&&(d===''||valid(d)&&d>='1900-01-01'&&d<='9998-12-31');
const total55=z=>z.n*z.yen;
const due55=z=>total55(z)-z.paid;
const ok55=p=>p===undefined||!!(p&&(p.cap===null||whole42(p.cap,99999999))&&Array.isArray(p.rows)&&p.rows.length<=40&&p.rows.every(z=>
 z&&text42(z.t,42)&&z.t.trim()&&whole42(z.k,3)&&whole42(z.n,99)&&z.n>0&&whole42(z.yen,99999999)&&whole42(total55(z),99999999)&&
 whole42(z.paid,total55(z))&&feeDate55(z.date))&&new Set(p.rows.map(z=>norm42(z.t))).size===p.rows.length);
function local55(x){
 const p=x?.fund55;
 return p&&ok55(p)?{fund55:{cap:p.cap,rows:p.rows.map(({t,k,n,yen,paid,date})=>({t,k,n,yen,paid,date}))}}:{};
}
// 部門別の手入力。大会単位の自由記述や候補の書き出しには混ぜない。
const states60=['出場予定','結果待ち','順位確定','順位の発表なし','欠場'];
const themes60=['指定なし','ポージング','切り替え','表情・視線','立ち位置','当日の進行','衣装・持ち物','その他'];
const valid60=v=>v===undefined||Array.isArray(v)&&v.length<=12&&v.every(z=>z&&
 text42(z.kind,48)&&!!norm42(z.kind)&&whole42(z.status,4)&&whole42(z.focus,7)&&
 (z.status===2?whole42(z.rank,9999)&&z.rank>0:z.rank===null)&&
 (z.size===null||z.status>0&&z.status<4&&whole42(z.size,9999)&&z.size>0&&(!z.rank||z.rank<=z.size))&&
 text42(z.goal,60)&&text42(z.good,100)&&text42(z.note,120)&&text42(z.next,60))&&
 new Set(v.map(z=>norm42(z.kind))).size===v.length;
function local60(x){
 return !x?.score60?.length||!valid60(x.score60)?{}:{score60:x.score60.map(({kind,status,rank,size,goal,good,focus,note,next})=>({kind,status,rank,size,goal,good,focus,note,next}))};
}
function results60(){
 const panel=document.getElementById('result60');
 if(!panel)return false;
 if(panel.hidden)panel.dataset.pending='1';
 const dest=panel.hidden?document.getElementById('r31Add'):panel;
 if(!dest)return false;
 dest.open=true;dest.scrollIntoView({block:'start'});return true;
}
function budget55(){
 const panel=document.getElementById('budget55');
 if(!panel)return false;
 if(panel.hidden)panel.dataset.first55='1';
 const open=panel.hidden?document.getElementById('r31Add'):panel;
 if(!open)return false;
 open.open=true;open.scrollIntoView({block:'start'});return true;
}
function bags52(){
 const panel=document.getElementById('bag52');
 if(!panel)return false;
 const open=panel.hidden?document.getElementById('r31Add'):panel;
 if(panel.hidden)panel.dataset.first52='1';
 if(!open)return false;
 open.open=true;open.scrollIntoView({block:'start'});return true;
}
function first49({items,active}){
 const now=iso(today());
 return items.find(x=>x.date===now)||(active&&items[0])||
  items.filter(x=>x.date>now).sort((a,b)=>a.date.localeCompare(b.date))[0]||items[0];
}
let bring49='';
function hero49(){
 const host=document.getElementById('bodyBox2'),free=host?.querySelector('.prepLead31'),card=free||host?.querySelector('.bc32stage');
 if(!card)return;
 const data=read(),race=first49(data),day0=race&&day(race.date),home=data.active&&data.items[0];
 if(free){
  const main=home||race;
  free.innerHTML=`<small>フィジーク・ボディビル</small><h2>${main?esc(main.n):'出場の準備'}</h2><p>${main?main.date+'　'+distance(day(main.date))+(home?'':' ・ 候補'):'大会を探し、申込や持ち物を確認できます。'}</p><div class="bc32pair"><button type="button" class="btn" data-tools="stage">${race?'日程・準備リスト':'国内大会の日程・追加'}</button></div>`;
 }
 card.classList.add('hero49');
 card.querySelector('[data-board49]')?.remove();
 if(!race)return;
 const c=totals42(race),time=race.run49?.find(t=>!t.ok)?.hm;
 const btn=document.createElement('button');
 btn.className='jump49';btn.type='button';btn.dataset.board49='';btn.dataset.tools='stage';
 const label=race!==home&&(!free||home)?race.n+' ・ '+race.date:'準備 '+c.done+' / '+c.total;
 btn.innerHTML=`<span><b>当日ボード</b><small>${esc(label)}</small></span><strong>${time?'次 '+time:day0===today()?'本日':'進行表'}　›</strong>`;
 btn.addEventListener('click',()=>{bring49=id49(race);setTimeout(()=>{bring49=''},0)});
 card.querySelector('.bc32pair').before(btn);
}
// body.js は大会の切替時に計画入力を残して見出しだけを差し替える。その直後に当日導線を戻す。
document.addEventListener('click',ev=>{
 if(!ev.target.closest?.('[data-stg]'))return;
 queueMicrotask(()=>{if(document.querySelector('#bc32Stage .bc32stage:not(.hero49)'))hero49()});
});
function deck49(){
 const host=document.getElementById('bodyBox2');
 if(!host||host.querySelector('.stageDeck49'))return;
 const prep=host.querySelector('#bc32Stage'),free=host.querySelector('.prepLead31'),shortcuts=host.firstElementChild;
 if(!shortcuts||!shortcuts.classList.contains('sec')||(!prep&&!free))return;
 shortcuts.classList.add('stageDeck49');
 const title=document.createElement('h3');title.textContent='練習と振り返り';shortcuts.prepend(title);
 host.prepend(free||prep);
 hero49();
}
function read(){
 const obj=load(KEY,null)||{};
 const items=Array.isArray(obj.entries)?obj.entries.filter(x=>x&&valid(x.date)&&typeof x.n==='string').map(x=>({
  ...data42(x),...local49(x),...local52(x),...local55(x),...local60(x),n:x.n,date:x.date,agenda:agendaOK(x.agenda)?x.agenda:null,source:Object.hasOwn(refs,x.source)?x.source:'',done:checks.map((_,i)=>!!x.done?.[i]),
  deadline:valid(x.deadline)?x.deadline:'',memo:typeof x.memo==='string'?x.memo.slice(0,200):''
 })):[];
 if(valid(obj.date)){
  const n=String(obj.n||'大会');
  const i=items.findIndex(x=>x.date===obj.date&&x.n===n);
  if(i<0)items.unshift({n,date:obj.date,source:'',done:[]});
  else if(i>0)items.unshift(items.splice(i,1)[0]);
 }
 return {items,active:valid(obj.date)};
}
function chosen(){
 const {active,items}=read();
 if(active&&items[0])return {n:items[0].n,date:items[0].date};
}
const button=(key,text,cls='')=>'<button class="btn '+cls+'" type="button" data-stg="'+key+'">'+esc(text)+'</button>';
function pill(){
 const m=chosen();
 return '<button type="button" class="chip race31pill" data-tools="stage" data-stage31-pill>'+esc(m?m.n+'　'+distance(day(m.date)):'大会を選ぶ')+'</button>';
}
function banner(P){
 const {items}=read(), m=items.find(x=>day(x.date)===P?.d);
 return '<div class="race31banner" data-stg-date="'+(Number.isInteger(P?.d)?P.d:'')+'"><button type="button" class="chip" data-tools="stage">'+esc(m?m.n+'　›':'大会を選ぶ')+'</button></div>';
}
function form(){
 const {items}=read(),current=chosen();
 const option=(date,n)=>'<option value="'+esc(date)+'">'+esc(date+'　'+n)+'</option>';
 let options='<option value="">大会日を選ぶ</option>';
 if(items.length)options+='<optgroup label="保存した大会">'+items.map(x=>option(x.date,x.n)).join('')+'</optgroup>';
 for(let m=1;m<=12;m++){
  const ds=catalog.filter(c=>new Date(c.start*864e5).getUTCMonth()+1===m);
  if(ds.length)options+='<optgroup label="2027年'+m+'月">'+ds.map(c=>c.dates.map(d=>option(iso(d),c.n)).join('')).join('')+'</optgroup>';
 }
 return '<details class="race31form"><summary>大会一覧から日付を入力</summary>'+
   (current?'<p>ホーム　'+esc(current.n)+' / '+esc(current.date)+'</p>':'')+
   '<select aria-label="出場する日">'+options+'</select><button type="button" class="btn" data-stage31-transfer>選んだ日を入力</button>'+
   '<p class="note" role="status">2026年12月27日確認。予定は変わるため公式日程もご確認ください。日付だけを入力し、計画の保存はご自身で行います。</p>'+
   '<button type="button" class="link" data-tools="stage">主催者の公式日程・候補の管理</button></details>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-stage31-transfer]');if(!b)return;
 const wrap=b.closest('.race31form'),out=wrap.querySelector('[role=status]'),date=wrap.querySelector('select').value;
 const dst=b.closest('#prForm')?.querySelector('#prd')||document.getElementById('prd');
 if(!dst||!valid(date)){out.textContent='出場する日を選んでください。';return}
 if((dst.min&&date<dst.min)||(dst.max&&date>dst.max)){out.textContent='計画の対象外の日付です。'+(dst.min?dst.min+' 以降を選択してください。':'');return}
 dst.value=date;dst.dispatchEvent(new Event('input',{bubbles:true}));dst.dispatchEvent(new Event('change',{bubbles:true}));
 out.textContent=date+' を入力しました。内容を確認して計画を保存してください。';
});
function calendar(x){
 const date=x.date.replace(/-/g,''),end=iso(day(x.date)+1).replace(/-/g,'');
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
 const summary=x.n.replace(/\\/g,'\\\\').replace(/[\r\n]+/g,' ').replace(/([,;])/g,'\\$1');
 // RFC 5545 physical lines include the leading space on a continuation line.
 const enc=new TextEncoder(),fold=s=>{
  let len=0,result='';
  for(const ch of s){const size=enc.encode(ch).length;if(len+size>74){result+='\r\n ';len=1}result+=ch;len+=size}
  return result;
 };
 const text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Muscle Paper//Event//JA','BEGIN:VEVENT','UID:'+Date.now()+'-'+date+'@musclepaper.github.io','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+date,'DTEND;VALUE=DATE:'+end,'SUMMARY:'+summary,'END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n');
 const url=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='competition-'+date+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
}
const agendaOK=a=>Array.isArray(a)&&a.length===4&&typeof a[0]==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(a[0])&&a.slice(1).every(v=>Number.isInteger(v)&&v>=0&&v<=1440);
 function agenda38(x,values){
  if(!agendaOK(values))return null;
  const [h,m]=values[0].split(':').map(Number),start=h*60+m;
  const slots=[start-values[1]-values[2]-values[3],start-values[1]-values[2],start-values[1],start];
  return slots.map((time,i)=>{
   const dayDiff=Math.floor(time/1440),minutes=time-dayDiff*1440;
   const hm=[Math.floor(minutes/60),minutes%60].map(z=>String(z).padStart(2,'0')).join(':');
   return {date:iso(day(x.date)+dayDiff),hm,label:['支度開始','出発','会場着','集合'][i]};
  });
 }
 function board38(x,i){
  const v=agendaOK(x.agenda)?x.agenda:['',15,45,30];
  const fields=v.map((z,k)=>`<label>${["集合時刻","到着の余裕（分）","移動（分）","支度（分）"][k]}<input data-time38="${k}" type="${k?'text':'time'}" ${k?'inputmode="numeric" maxlength="4"':''} value="${z}"></label>`).join("");
  return `<details class="ag38" data-ag38="${i}"><summary>出発時刻を逆算 ${v[0]?'・ '+agenda38(x,v)[1].hm+'出発':''}</summary>
   <small>出場日・会場の現地時刻で計算。集合時刻は主催者の案内で確認し、移動などの仮の分数はご自身に合わせてください。</small>
   <div class="ag38fields">${fields}</div><div data-run38 aria-live="polite"></div><div class="r31row">${button("agenda:"+i,"段取りを保存")}${v[0]?button("noagenda:"+i,"段取りを外す"):""}</div>
   <small>「段取りを保存」でこの大会に記録します。登録・通知・カレンダー連携は行いません。</small></details>`;
 }
 function milestones38(state=read()){
  const {items,active}=state,t=today();
  return items.flatMap((x,i)=>{
   if(day(x.date)<t)return [];
   const due=x.deadline&&!x.done[1]?day(x.deadline):null,open=checks.findIndex((_,n)=>!x.done[n]);
   const task=due!==null?1:open;
   if(task<0)return [];
   return [{date:due===null?x.date:x.deadline,entry:x.date,n:x.n,kind:due!==null?'締切':'出場',idx:i,j:task,task:checks[task],active:!!(active&&!i)}];
  }).sort((a,b)=>a.date.localeCompare(b.date)||Number(b.active)-Number(a.active));
 }
 function events38(){
  const {items,active}=read();
  return items.map((x,i)=>({date:x.date,n:x.n,active:active&&!i,done:totals42(x).done,total:totals42(x).total,task:next42(x),deadline:x.done[1]?"":x.deadline||""}));
 }
function open(body){
 let state=read(),limit=10,edit=-1,backup=null;
 const snapshot=()=>{try{return localStorage.getItem(KEY)}catch{return null}};
 let original=snapshot();
 const q=s=>body.querySelector(s),e=(id)=>q('#r31'+id);
 body.innerHTML=`<div id="race31"><div class="title49"><h2>ボディメイク大会</h2><button type="button" id="find49">日程を探す　↓</button></div>
<details id="stage49" hidden><summary><span>当日ボード<small id="brief49"></small></span></summary>
<select id="pick49" aria-label="進行表の大会"></select><div id="inside49"></div></details>
<style>
#race31 #tasks38{background:#e9f4ef;border-radius:15px;margin:12px 0;padding:11px 12px;color:#123d3b}
#race31 #tasks38 button{display:flex;gap:6px;align-items:center;justify-content:space-between;width:100%;padding:9px 11px;border:0;color:#153c3a;background:white;border-radius:12px;margin:7px 0;font-size:15px;line-height:1.5;text-align:left}
#race31 #tasks38 small,#race31 .ag38 small{display:block;color:#3e655f;font-size:13px;line-height:1.5}
#race31 .ag38times,#race31 .ag38fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:8px 0}
#race31 .ag38 .ag38fields label{color:#315859;font-size:13px;font-weight:650;min-width:0;display:block}
#race31 .ag38 .ag38fields input{font-size:16px;margin:4px 0;min-width:0;width:100%;max-width:100%;box-sizing:border-box;padding:7px 4px;min-height:42px}
#race31 .ag38times span{background:#ecf5f1;border-radius:12px;padding:8px;color:#153c3b;line-height:1.3;font-size:13px}
#race31 .ag38times strong{display:block;font-size:24px;font-variant-numeric:tabular-nums}
#race31 .ag38times span:nth-child(2){background:#113e3d;color:white}
#race31 .ag38times span:nth-child(2) :is(strong,small){color:#d5fb95}
#race31 .ag38times small{font-size:11px}
#race31 [data-stg^="due38"]{min-height:41px;width:100%;font-size:13px;margin:4px 0}
#race31 [data-run38]{font-size:13px}
#race31 #s42{display:block;margin:10px 0 12px;padding:0;border:1px solid #23544f36;background:var(--panel,#fff);border-radius:16px;scroll-margin-top:75px;overflow-wrap:anywhere}
#race31 #s42[hidden],#race31 #s42 [hidden]{display:none!important}
#race31 #s42 *{box-sizing:border-box}
#race31 #s42>summary{font-weight:750;font-size:16px;background:#123d3d;color:#fff;min-height:48px;padding:13px;border-radius:15px;cursor:pointer}
#race31 #s42[open]>summary{border-radius:15px 15px 0 0}
#race31 #s42>summary small{color:#cdf38d;font-size:13px;margin:3px 0 0;display:block;line-height:1.6}
#race31 #s42body{padding:9px 10px 12px}
#race31 #s42 :is(button,select,input,textarea){font:650 15px/1.4 system-ui;min-width:0;border:1px solid #aec9c3;border-radius:11px;min-height:44px;cursor:pointer;padding:8px;box-sizing:border-box}
#race31 #s42 button{background:#f2f8f6;color:#17483f;white-space:normal;overflow-wrap:anywhere}
#race31 #s42 button:disabled{opacity:.52}
#race31 #s42 :is(input,select,textarea){display:block;width:100%;font-size:16px;background:white;color:#143331;margin:4px 0}
#race31 #s42 :is(input,textarea){font-weight:450;cursor:text}
#race31 #s42 input::placeholder{color:#59736e;opacity:1}
#race31 #s42 input[type=checkbox]{display:inline-block;min-height:20px;width:21px;height:21px;accent-color:#136656;flex:none}
#race31 #s42 .s42main{background:#115347;color:white;border-color:#115347}
#race31 #s42 .s42wide{width:100%;margin:8px 0}
#race31 #s42 .s42tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:7px;gap:4px}
#race31 #s42 .s42tabs button{font-size:14px;min-height:46px;padding:6px 1px}
#race31 #s42 .s42tabs [aria-pressed=true]{background:#163b3d;border-color:#163b3d;color:#edffce}
#race31 #s42 details{padding:8px 0;margin:6px 0;border:0;border-top:1px solid var(--line,#dae2df);background:transparent}
#race31 #s42 details summary{cursor:pointer;font-size:15px;min-height:40px;padding:8px 0}
#race31 #s42 small{font-size:13px;display:block;line-height:1.52}
#race31 #s42 label{font-weight:670;font-size:14px;display:block;margin:8px 0 6px;min-width:0;line-height:1.5}
#race31 #s42 .s42two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
#race31 #s42 .s42two label{margin-block:3px}
#race31 #s42 .s42card{margin:7px 0 9px;background:#f0f6f3;color:#133d38;border-radius:13px;padding:10px 11px;overflow-wrap:anywhere;min-width:0}
#race31 #s42 .s42card strong{display:block;font-size:20px;line-height:1.35;margin:3px 0;color:#0b4438}
#race31 #s42 .s42card small{color:#375954}
#race31 #s42 .s42card[data-home]{background:#e5f2cc}
#race31 #s42 .s42stats{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin:4px 0;font-size:14px;line-height:1.45}
#race31 #s42 progress{display:block;width:100%;height:10px;accent-color:#157060;margin:7px 0}
#race31 #s42 .s42pill{display:inline-block;font-size:12px;font-weight:700;border-radius:8px;padding:3px 6px;background:#fff;color:#17463a}
#race31 #s42 .s42due{font-size:13px;font-weight:750;color:#853517;background:#fff0dc;border-radius:8px;padding:6px;display:inline-block;margin:4px 0}
#race31 #s42 .s42task{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px;align-items:center;border-bottom:1px solid var(--line,#dfe9e5);padding:4px 0}
#race31 #s42 .s42task label{display:flex;gap:8px;align-items:center;margin:4px 0;min-height:43px}
#race31 #s42 .s42task button{font-size:13px;padding:6px}
#race31 #s42 .s42task small{font-weight:500}
#race31 #s42 .s42task input:checked+span{text-decoration:line-through;opacity:.74}
#race31 #s42 .s42line{display:flex;align-items:center;gap:7px}
#race31 #s42 .s42line select{width:0;flex:1}
#race31 #s42 .s42events button{width:100%;text-align:left;font-size:14px;display:block;margin:6px 0}
#race31 #s42 .s42events b{display:block;font-size:15px}
#race31 #s42 .s42status{font-weight:680;font-size:14px;margin:9px 0;padding:7px 9px;border-radius:9px;background:#e2f1e5;color:#113e32;scroll-margin-top:74px}
#race31 #s42 .s42status.bad42{color:#852e13;background:#ffeddf}
#race31 #s42 .s42status:empty{display:none}
#race31 #s42 input[type=date]{appearance:none}
#race31 #s42 .s42form{scroll-margin-top:75px}
#race31 #s42 .s42meter{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#race31 #s42 .s42meter .s42card{margin-block:5px;padding:9px}
#race31 #s42 .s42meter button{font-size:13px;width:100%;padding:7px 2px;background:white}
#race31 #s42 .s42meter b{display:block;line-height:1.4;font-size:15px}
#race31 #s42 .s42meter strong{font-size:16px}
#race31 #s42 .s42meter p{font-size:13px;color:#24423b;margin:5px 0}
#race31 .s42jump{width:100%;min-height:42px;margin:6px 0;font-size:14px}
#race31 #s42 .s42meter select{font-size:15px}
@media(max-width:360px){#race31 #s42body{padding:8px}#race31 #s42 .s42meter .s42card{padding:6px}#race31 #s42 .s42meter :is(p,small){font-size:12px}#race31 #s42 .s42meter strong{font-size:15px}}
</style><details id="bag52" hidden>
 <summary><span>持ち物の往復チェック<small id="bag52Brief"></small></span></summary>
 <div class="bag52wrap">
  <select id="bag52Pick" aria-label="持ち物の大会"></select>
  <div id="bag52View"></div>
  <div id="bag52Msg" role="status"></div>
  <div id="bag52Work"></div>
 </div>
</details><details id="budget55" hidden>
 <summary><span>遠征予算・支払期限<small id="b55Brief"></small></span></summary>
 <div id="b55Panel">
  <div id="b55Home"></div><div id="b55Msg" role="status"></div><div id="b55Work" hidden></div>
 </div>
</details><details id="result60" hidden>
 <summary><span>部門別の結果・振り返り<small id="sc60Brief"></small></span></summary>
 <div id="sc60Panel"><div id="sc60Home"></div><div id="sc60Msg" role="status"></div><div id="sc60Work" hidden></div></div>
</details><details id="s42" hidden><summary><span>大会を比べる・準備を管理<small id="s42brief"></small></span></summary><div id="s42body"></div></details>
<div id="tasks38" hidden></div>
 <div id="r34Saved" hidden><label>保存した大会<select id="r31Sort"><option value="">保存順</option><option value="date">日付が近い順</option><option value="future">今日以降だけ</option><option value="left">準備が残る大会</option><option value="limit">申込締切が近い順</option></select></label></div>
 <div id="r31Goals"></div>
 <button type="button" class="chip" id="r31Undo" hidden>直前の変更を戻す</button>
 <details id="backup49" class="r34tools"><summary>大会候補のバックアップ・取り込み</summary>
 <small>個人メモ・準備・概算費用・結果・段取り・目標日数を含むJSONです。遠征の明細と予算上限、当日ボードの予定、持ち物の往復チェック、部門別の結果・振り返り、画像や体の測定値は含みません。暗号化されないため、自分だけが開ける場所に保存してください。</small>
 <button class="btn" type="button" id="r31Download">候補をファイルに保存</button>
 <label>このアプリの大会用ファイル<input type="file" id="r31File" accept=".json,application/json"></label>
 <div id="r31Import" role="status"></div></details>
 <p role="status" id="r31Out"></p>
 <details id="r31Add"><summary>自分の大会を追加</summary>
  <label>大会名<input id="r31Name" type="text" maxlength="100" placeholder="例　フィジークの地方大会"></label>
  <label>出場する日<input id="r31Date" type="date" min="1900-01-01" max="9998-12-31"></label>
  <label>申込締切（任意）<input type="date" id="r31Due" min="1900-01-01" max="9998-12-31"></label>
  <label>自分用メモ（任意）<textarea id="r31Memo" rows="2" maxlength="200" placeholder="受付時間や会場など"></textarea></label>
  <div class="r31row">${button('write','候補に保存','main')}${button('cancel','キャンセル')}</div>
  <p class="note">日程未確認のゴールドジムクラシックなどは、公式情報を確認してから手入力できます。</p>
 </details>
 <h3 id="search49">2027年の大会を探す</h3>
 <p class="note">2026年12月27日確認。掲載は一部です。日程は変更される場合があります。種目別の出場日は主催者の案内を確認してください。</p>
 <input type="search" id="r31Q" aria-label="大会名・地域" placeholder="大会名・地域・団体名" maxlength="80">
 <div class="r31row"><select id="r31Org" aria-label="団体"><option value="">すべての団体</option>${Object.entries(refs).map(([k,v])=>'<option value="'+k+'">'+esc(v[0])+'</option>').join('')}</select>
 <select id="r31Month" aria-label="月"><option value="">すべての月</option>${Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'月</option>').join('')}</select></div>
 <details class="r34tools"><summary>日付・曜日で絞る</summary>
 <div class="bc32pair"><label>開始日<input id="r31From" type="date"></label><label>終了日<input type="date" id="r31To"></label></div>
 <label>出場できる曜日<select id="r31Week"><option value="">すべて</option><option value="end">土日</option><option value="week">平日（月〜金）</option><option value="sat">土曜</option><option value="sun">日曜</option></select></label>
 </details>
 <div class="r31row"><b role="status" id="r31Count"></b>${button('reset','条件を解除')}</div>
 <div id="r31Cards"></div><p class="note">この端末に予定を保存します。大会へのエントリーや大会準備の計画変更は行いません。</p></div>`;
 const root=q('#race31'),lookup=q('#search49');
 q('#find49').onclick=()=>{lookup.scrollIntoView({block:'start'});e('Q').focus({preventScroll:true})};
 e('Add').after(q('#backup49'));
 const practice49=document.createElement('div');practice49.className='practice49';practice49.innerHTML=pose35.links(undefined,true);
 lookup.before(practice49);
 function notice(s){e('Out').textContent=s}
 function list(){
  const key=e('Org').value,month=+e('Month').value;
  const words=e('Q').value.normalize('NFKC').toLowerCase().trim().split(/\s+/).map(norm);
  const from=e('From').value,to=e('To').value,week=e('Week').value;
  if(from&&to&&from>to){e('Count').textContent='開始日と終了日を確認してください。';e('Cards').replaceChildren();return}
  const fits=d=>{const date=new Date(d*864e5),wd=date.getUTCDay();return (!from||iso(d)>=from)&&(!to||iso(d)<=to)&&(!month||date.getUTCMonth()+1===month)&&(!week||(week==='end'?wd===6||wd===0:week==='week'?wd>=1&&wd<=5:week==='sat'?wd===6:wd===0))};
  const matches=catalog.filter(c=>(!key||c.k===key)&&c.dates.some(fits)&&words.every(w=>norm(c.n+c.area+c.k+({bbj:'BBJ BEST BODY JAPAN',zen:'ゼニックス NPC',pro:'ゼニックス IFBB プロ NPC',ssa:'サマースタイルアワード',mg:'muscle gate',jbb:'日本ボディビルフィットネス連盟'}[c.k]||'')).includes(w)));
  e('Count').textContent=matches.length+' / '+catalog.length+'件';
  e('Cards').innerHTML=matches.slice(0,limit).map(c=>{
   const multi=c.dates.length>1;
   return `<article><div class="r31when">${dstr(c.start)}${multi?' 〜 '+dstr(c.dates.at(-1)):''}　${esc(c.area)}</div><b>${esc(c.name)}</b><div>${organizer(c.k)}</div>
    ${multi?'<label>出場する日<select aria-label="出場する日" id="r31day'+c.id+'"><option value="">選んでください</option>'+c.dates.filter(fits).map(d=>'<option value="'+d+'">'+dstr(d)+'</option>').join('')+'</select></label>':''}
    <div class="r31row">${button('add:'+c.id,'候補に追加')}${button('target:'+c.id,'ホーム目標に','main')}</div>
    <small role="status"></small></article>`;
  }).join('')+(matches.length>limit?button('more','次の10件も表示'):matches.length?'':'<p>該当する大会がありません。条件の解除か手入力をお試しください。</p>');
 }
 const pending38=new Map();
 const agKey=x=>x.n+'|'+x.date;
 function agRead(node){
  const values=[...node.querySelectorAll("[data-time38]")].map((el,k)=>{const v=el.value.normalize("NFKC").trim();return k?/^\d{1,4}$/.test(v)?Number(v):NaN:v});
  return values;
 }
 function agShow(node){
  const x=state.items[+node.dataset.ag38],out=node.querySelector("[data-run38]"),v=agRead(node),list=agenda38(x,v);
  out.innerHTML=list?`<div class="ag38times">${list.map(r=>`<span>${r.label}<strong>${r.hm}</strong><small>${r.date}${r.date===x.date?"":day(x.date)-day(r.date)===1?" ・ 前日":" ・ "+(day(x.date)-day(r.date))+"日前"}</small></span>`).join("")}</div>`:"集合時刻と0〜1440の整数の分数を指定してください。";
  if(pending38.has(agKey(x)))out.insertAdjacentHTML("beforeend","<small>変更をまだ保存していません。</small>"+button("restore38:"+node.dataset.ag38,"入力を元に戻す"));
  node.querySelector('[data-stg^="agenda:"]').disabled=!list;
 }
 function tasks38(){
  const items=milestones38(state);
  const label=v=>v.kind==='締切'&&day(v.date)<today()?'締切経過 ・ 要確認':v.kind+' '+distance(day(v.date));
  const front=q("#tasks38");
  front.hidden=!items.length;
  const line=v=>`<button type="button" data-stg="jump38:${v.idx}:${v.j}"><span><small>${v.date}　${label(v)}</small><b>${esc(v.n)}</b><small>${v.task}</small></span><b>›</b></button>`;
  front.innerHTML=items.length?`<b>次に確認すること</b>${line(items[0])}${items.length===1?"":`<details><summary>ほかの未確認　${items.length-1}大会</summary>${items.slice(1).map(line).join("")}</details>`}`:"";
 }
 body.addEventListener("input",ev=>{
  const node=ev.target.closest("[data-ag38]");
  if(!node)return;
  const x=state.items[+node.dataset.ag38];
  const raw=[...node.querySelectorAll("input")].map(el=>el.value);
  const initial=(agendaOK(x.agenda)?x.agenda:["",15,45,30]).map(String);
  if(raw.every((s,j)=>s===initial[j]))pending38.delete(agKey(x));else pending38.set(agKey(x),raw);
  agShow(node);
 });
 // 候補を日付と名前で参照。既存の並べ替え・ホーム目標の切替後も同じ大会を編集する。
 const desk42=(()=>{
  const panel=q('#s42'),host=q('#s42body'),summary=q('#s42brief'),by=id=>q('#s42'+id);
  const key=x=>x.date+'|'+x.n;
  const labels=['比較','準備','詳細','目標'];
  const btn=(op,text,cls='',extra='')=>'<button type="button" class="'+cls+'" data-s42="'+op+'" '+extra+'>'+esc(text)+'</button>';
  const bits=(options,selected)=>options.map((s,i)=>'<option value="'+i+'"'+(i===selected?' selected':'')+'>'+esc(s)+'</option>').join('');
  let side=['',''],tab=0,dirty=false,changing=-1,filter=0,category=-1,lastState=null;
  const index=n=>state.items.findIndex(x=>key(x)===side[n]);
  const chosen=n=>state.items[index(n)];
  const allowed=()=>typeof mpUnlocked==='function'&&mpUnlocked();
  function message(text,fail=false){
   const out=by('Message');if(!out)return;
   out.textContent=text;out.classList.toggle('bad42',fail);
   if(text&&(fail||out.getBoundingClientRect().top<75))out.scrollIntoView({block:'center'});
  }
  function canLeave(){
   if(!dirty)return true;
   if(!confirm('この準備画面の未保存の入力を破棄しますか？'))return false;
   dirty=false;return true;
  }
  const open42=(i,n=1,force=false)=>{
   if(!force&&!canLeave())return;
   if(state.items[i])side[0]=key(state.items[i]);
   tab=n;changing=-1;filter=0;category=-1;panel.open=true;paint();
   panel.scrollIntoView({block:'start'});
  };
  const choose=(n,skip=-1)=>{
   const items=state.items.map((x,i)=>i===skip?'':`<option value="${i}"${index(n)===i?' selected':''}>${esc(x.n)}　${x.date}${state.active&&!i?'　★':''}</option>`).join('');
   return `<select id="s42Event${n}" aria-label="${n?'比較先':'選択中の大会'}">${items}</select>`;
  };
  function paint(){
   const xs=state.items;panel.hidden=!xs.length;
   if(!xs.length){host.innerHTML='';return}
   if(index(0)<0)side[0]=key(xs[0]);
   if(index(1)<0||side[1]===side[0])side[1]=key(xs.find(x=>key(x)!==side[0])||xs[0]);
   const due=queue(),urgent=due.filter(t=>t.d<=today()+7);
   summary.textContent=xs.length+'大会　'+(urgent.length?'7日以内・期限経過 '+urgent.length+'件':'費用比較・準備・記録目標');
   if(lastState!==state){lastState=state;changing=-1}
   if(lastState===null&&xs.length===1)tab=1;
   const i=index(0),x=xs[i],p=profile42(x);
   host.innerHTML=`<div class="s42tabs">${labels.map((n,j)=>btn('tab:'+j,n,'','aria-pressed="'+(tab===j)+'"')).join('')}</div>
    ${tab===0?'':choose(0)}
    <div id="s42Message" class="s42status" role="status"></div>
    ${[compare,prepare,profile,goalsPanel][tab](x,p,i)}
    <div class="s42stats">${backup?btn('undo','直前の変更を戻す'):''}${btn('jump','大会の詳細へ')}</div>
    ${due.length?`<details id="s42Due"><summary>個別の期限 ・ 全大会${due.length}件</summary>
     <small>保存したすべての大会の未完了項目を期限順に表示します。</small>
     <div class="s42events">${due.map(({i,t,d})=>btn('showDue:'+i,iso(d)+'　'+when42(d)+'\n'+xs[i].n+' ／ '+t.t)).join('')}</div></details>`:''}`;
   if(tab===2)costPreview();
   if(tab===3&&allowed()&&by('Start'))measure(false);
  }
  function queue(){
   const rows=[];
   state.items.forEach((x,i)=>profile42(x).list.forEach(t=>{
    const d=schedule42(x,t);
    if(!t.ok&&d!==null)rows.push({i,t,d});
   }));
   return rows.sort((a,b)=>a.d-b.d||a.i-b.i);
  }
  function summaryCard(x,p,i){
   const z=totals42(x),home=state.active&&i===0;
   return `<div class="s42card"${home?' data-home':''}>
    <span class="s42pill">${home?'★ ホーム':states42[p.status]}</span>
    <b>${esc(x.n)}</b><small>${x.date} ・ ${distance(day(x.date))}</small>
    ${home?'<small>'+states42[p.status]+'</small>':''}
    <p>${esc(p.division||'区分未入力')}<br>${esc(p.venue||'会場未入力')}</p>
    <small>申込締切</small><b>${x.deadline||'未入力'}</b>
    ${x.deadline?'<small>'+(x.done[1]?'確認済み':when42(day(x.deadline)))+'</small>':''}
    <small>概算費用</small><strong>${costText42(p)}</strong>
    <small>準備 ${z.done} / ${z.total}</small><progress value="${z.done}" max="${z.total}"></progress>
    ${p.goal?'<p>目標　'+esc(p.goal)+'</p>':''}
    ${p.result?'<p>結果　'+esc(p.result)+'</p>':''}
    ${btn('prep:'+i,'準備を開く')}
    ${btn('profile:'+i,'区分・費用')}
    ${home?'':btn('use:'+i,'ホーム目標に')}
   </div>`;
  }
  function compare(a,p,i){
   const j=index(1),b=chosen(1);
   if(i===j)return '<small>別の大会を保存すると、出場日と費用・準備を並べられます。</small>'+btn('new','候補を追加','s42wide');
   const other=profile42(b),delta=day(b.date)-day(a.date),d=Math.abs(delta);
   const ca=cost42(p),cb=cost42(other),gap=Math.abs(ca.yen-cb.yen);
   const which=ca.yen<cb.yen?'左':'右';
   const money=(ca.missing||cb.missing)?'空欄を含むため合計と差額は未計算。費用がかからない項目は0円と入力します。':(gap?which+'が '+amount42(gap)+' 低い見積もり':'両方とも同額')+(d?' ／ 2大会の概算 '+amount42(ca.yen+cb.yen):'');
   return `<div class="s42meter"><div>${choose(0)}</div><div>${choose(1,i)}</div></div>
     <div class="s42card"><div class="s42stats"><b>${!d?'出場日が同日':(delta>0?'左':'右')+'が '+d+'日前'}</b>${btn('swap','左右を入替')}</div>
       ${d?'<small>大会間の中日 '+(d-1)+'日</small>':'<span class="s42due">時間・会場の重なりを確認</span>'}
       <small>${money}</small></div>
     <div class="s42meter">${summaryCard(a,p,i)}${summaryCard(b,other,j)}</div>
     <details><summary>概算の内訳を比べる</summary>${fee42.map((t,k)=>`<div class="s42stats"><b>${t}</b><small>${[p,other].map(z=>z.money[k]===null?'—':amount42(z.money[k])).join(' ／ ')}</small></div>`).join('')}
      <small>左 ／ 右の順。入力した見積もりだけを使います。参加登録や決済は行いません。</small></details>`;
  }
  const money42=v=>v===null?'':v;
  const digit42=raw=>raw.normalize('NFKC').trim();
  function number42(raw,max,comma=false){
   const t=digit42(raw);if(!t)return null;
   if(!/^\d+$/.test(t)&&!(comma&&/^\d{1,3}(,\d{3})+$/.test(t)))return NaN;
   const n=Number(t.replace(/,/g,''));return whole42(n,max)?n:NaN;
  }
  function profile(x,p){
   return `<small>この大会だけのメモと概算です。申込・支払いの操作はありません。</small>
    <label>自分の状況<select data-s42field id="s42Status">${bits(states42,p.status)}</select></label>
    <label>クラス・出場区分<input data-s42field id="s42Division" maxlength="48" value="${esc(p.division)}"></label>
    <label>会場・集合場所<input data-s42field id="s42Venue" maxlength="70" value="${esc(p.venue)}"></label>
    <label>今回の目標<textarea data-s42field id="s42Goal" rows="2" maxlength="100" placeholder="例　落ち着いてポーズを切り替える">${esc(p.goal)}</textarea></label>
    <details id="s42Money" open><summary>概算費用（円）</summary>
     <div class="s42two">${fee42.map((name,j)=>`<label>${name}<input data-s42field id="s42Money${j}" inputmode="numeric" maxlength="10" placeholder="未入力" value="${money42(p.money[j])}"></label>`).join('')}</div>
     <div class="s42card" id="s42Estimate" aria-live="polite"></div>
     ${button('finance55:'+index(0),'遠征予算・支払期限を開く','s42jump')}</details>
    <details id="s42ResultBox"${p.result||p.next||day(x.date)<today()?' open':''}><summary>結果と次回へ残すこと</summary>
     <label>結果・手応え<textarea id="s42Result" data-s42field rows="2" maxlength="100">${esc(p.result)}</textarea></label>
     <label>次はこうする<textarea id="s42Next" data-s42field rows="3" maxlength="120">${esc(p.next)}</textarea></label>
    </details>
    <div class="s42two">${btn('reset','変更を破棄')+btn('save','詳細を保存','s42main')}</div>`;
  }
  function costPreview(){
   const money=fee42.map((_,j)=>number42(by('Money'+j).value,9999999,true)),bad=money.findIndex(Number.isNaN);
   by('Estimate').innerHTML=bad>=0?'<span class="s42due">'+fee42[bad]+'は0〜9,999,999円の整数で入力してください。</span>':'<strong>'+costText42({money})+'</strong><small>'+(!money.includes(null)?'4項目を合計':money.filter(x=>x===null).length+'項目は未入力。費用がなければ0円を入力します。')+'</small>';
   q('[data-s42="save"]').disabled=bad>=0;
   return bad<0?money:null;
  }
  function prepare(x,p,i){
   const z=totals42(x),one=changing<0?{t:'',k:0,before:null}:p.list[changing],a=[];
   p.list.forEach((t,j)=>a.push({t,j,d:schedule42(x,t)}));
   a.sort((m,n)=>m.t.ok-n.t.ok||(m.d??Infinity)-(n.d??Infinity)||m.j-n.j);
   const visible=a.filter(v=>(!filter||(filter===1?!v.t.ok:v.t.ok))&&(category<0||category===v.t.k));
   return `<div class="s42card"><div class="s42stats"><b>${states42[p.status]}</b>${x.date}</div>
    ${p.division||p.venue?'<small>'+esc([p.division,p.venue].filter(Boolean).join(' ・ '))+'</small>':''}
    <strong>準備 ${z.done} / ${z.total}</strong><progress value="${z.done}" max="${z.total}"></progress>
    <small>共通5項目 ＋ 個別${p.list.length}件</small>${p.goal?'<p>'+esc(p.goal)+'</p>':''}${p.next?'<small>次回へ　'+esc(p.next)+'</small>':''}</div>
    <details id="s42Base"><summary>共通チェック　${x.done.filter(Boolean).length} / 5</summary>
    ${checks.map((t,j)=>`<div class="s42task"><label><input type="checkbox" data-base42="${j}" ${x.done[j]?'checked':''}><span>${t}</span></label></div>`).join('')}</details>
    <details id="s42Task" class="s42form"${changing>=0?' open':''}><summary>${changing>=0?'準備を編集':'自分の準備を追加'}</summary>
     <label>項目名<input id="s42Text" data-s42field maxlength="60" placeholder="例　控室で使うサンダル" value="${esc(one.t)}"></label>
     <label>分類<select id="s42Group" data-s42field>${bits(categories42,one.k)}</select></label>
     <label>大会の何日前まで（任意）<input id="s42Before" data-s42field inputmode="numeric" placeholder="0 は当日・最大365" value="${one.before??''}"></label><small id="s42Date"></small>
     <div class="s42two">${btn('reset','キャンセル')+btn('task','項目を保存','s42main')}</div>
     ${changing>=0?btn('remove','この項目を削除','s42wide'):''}</details>
    <details><summary>例から追加・他の大会からコピー</summary>
     <small>同名は除き、すべて未完了で追加します。</small>
     ${examples42.map(([k,l])=>btn('example:'+k,categories42[k]+'　＋'+l.length,'s42wide')+'<small>'+l.join('・')+'</small>').join('')}
     ${state.items.length>1?'<label>コピー元'+choose(1,i)+'</label><small>個別項目の期限は出場日に合わせて移動。費用・目標・結果はコピーしません。</small>'+btn('copy','個別の準備をコピー','s42wide'):''}</details>
    ${a.length?`<div class="s42two"><select id="s42Filter" aria-label="完了状態">${bits(['すべて','未完了','完了'],filter)}</select><select id="s42Category" aria-label="分類">${bits(['全分類',...categories42],category+1)}</select></div>
     ${visible.map(({t,j,d})=>`<div class="s42task"><label><input type="checkbox" data-task42="${j}" ${t.ok?'checked':''}><span>${esc(t.t)}<small>${categories42[t.k]}${d===null?'':' ・ '+iso(d)}</small>${d!==null&&!t.ok?'<span class="s42due">'+when42(d)+'</span>':''}</span></label>${btn('edit:'+j,'編集')}</div>`).join('')||'<small>条件に合う項目がありません。</small>'}`:''}`;
  }
  function goalsPanel(x,p){
   if(!allowed())return '<p>大会までの体重・採寸・ポージング・体組成の記録日数を目標と並べる会員機能です。</p>'+mpOffer('prep');
   const h=p.habit||{start:iso(Math.min(day(x.date),today())),counts:[0,0,0,0]};
   return `<b>大会までの記録日数</b><small>同じ日の記録は項目ごとに1日。空欄は目標なし。食事・体づくりの計画は変えません。</small>
   <label>集計開始日<input type="date" id="s42Start" data-s42field value="${h.start}" max="${x.date}" min="1900-01-01"></label>
   <div class="s42two">${record42.map((t,j)=>`<label>${t}（日）<input inputmode="numeric" id="s42Goal${j}" data-s42field placeholder="任意" value="${h.counts[j]||''}"></label>`).join('')}</div>
   <div id="s42Progress"></div>
   <div class="s42two">${btn('reset','変更を破棄')+btn('habit','目標を保存','s42main')}</div>
   ${p.habit?btn('unhabit','目標だけを削除','s42wide'):''}`;
  }
  function measure(){
   if(!allowed()){host.innerHTML=mpOffer('prep');return}
   const x=chosen(0),start=by('Start').value,counts=record42.map((_,j)=>number42(by('Goal'+j).value,9999)??0);
   const h={start,counts},ok=habitOK42(h,x.date),out=by('Progress');
   q('[data-s42="habit"]').disabled=!ok;
   if(!valid(start)||start>x.date||start<'1900-01-01'){out.textContent='大会当日以前の日付を選んでください。';return}
   const a=day(start),end=day(x.date),last=Math.min(today(),end),future=Math.max(0,end-Math.max(today(),a)+1);
   const pose=pose35.periods38(),scans=composition32.periods38();
   const sets=[bodies().map(v=>v[0]),pose?.tape?.filter(t=>[t.waist,t.chest,t.thigh].some(Number.isFinite)).map(t=>t.d),pose?.sessions?.map(t=>t.d),scans?.map(t=>t.d)];
   out.innerHTML='<small>'+start+' 〜 '+x.date+' ／ '+(end-a+1)+'日間</small>'+(!ok?'<small>少なくとも1項目に期間内の日数（最大9,999）を入力してください。</small>':'')+sets.map((days,j)=>{
    if(!days)return '<small>'+record42[j]+'は記録を確認できません。</small>';
    const ds=[...new Set(days.filter(d=>d>=a&&d<=last))].sort((a,b)=>a-b),n=ds.length,m=counts[j],left=m-n;
    return `<div class="s42card"><div class="s42stats"><b>${record42[j]}</b><strong>${n}${m?' / '+m:''}日</strong></div>
    ${m?'<progress value="'+Math.min(n,m)+'" max="'+m+'"></progress><small>'+(left<=0?'達成':end<today()?'未達 '+left+'日':'あと '+left+'日'+(left>future-Number(ds.includes(today()))?' ・ 残り日数を超えています':''))+'</small>':''}
    <small>${ds.length?'直近 '+iso(ds.at(-1)):a>today()?'開始前':'期間内に記録なし'}</small></div>`;
   }).join('');
   return ok?h:null;
  }
  const reject=s=>message(s,true);
  function commit(x,msg){
   if(edit>=0){reject('大会名・日付の編集を先に保存またはキャンセルしてください。');return false}
   const items=state.items.slice();items[index(0)]=x;
   if(!good42(x.prep42,x.date)){reject('入力内容と日付を確認してください。');return false}
   const was=dirty;dirty=false;
   if(!save({...state,items},msg)){dirty=was;reject(e('Out').textContent);return false}
   message(msg);return true;
  }
  const busy=()=>{if(!dirty)return false;reject('入力中の変更を保存またはキャンセルしてください。');return true};
  host.oninput=ev=>{
   if(!ev.target.matches('[data-s42field]'))return;
   dirty=true;message('');
   if(tab===2)costPreview();
   if(tab===3)measure();
   if(tab===1){
    const n=number42(by('Before').value,365);
    by('Date').textContent=n===null?'期限なし':Number.isInteger(n)?'期限 '+iso(day(chosen(0).date)-n):'0〜365の整数で指定してください。';
   }
  };
  host.onchange=ev=>{
   const el=ev.target,v=+el.value,x=chosen(0),p=profile42(x);
   if(el.matches('[data-base42],[data-task42]')){
    const base=el.hasAttribute('data-base42'),j=+(base?el.dataset.base42:el.dataset.task42);
    const next=base?{...x,done:checks.map((_,k)=>k===j?el.checked:!!x.done[k])}:{...x,prep42:{...p,list:p.list.map((t,k)=>k===j?{...t,ok:el.checked}:t)}};
    if(busy()||!commit(next,'準備状況を保存しました。')){el.checked=!el.checked;return}
    if(base)by('Base').open=true;
    const focus=q('['+(base?'data-base42':'data-task42')+'="'+j+'"]');
    focus?.focus({preventScroll:true});
    return;
   }
   if(el===by('Event1')&&tab===1)return;
   if([by('Event0'),by('Event1'),by('Filter'),by('Category')].includes(el)){
    if(!canLeave()){el.value=el===by('Filter')?filter:el===by('Category')?category+1:index(el===by('Event0')?0:1);return}
    if(el===by('Filter'))filter=v;
    else if(el===by('Category'))category=v-1;
    else {side[el===by('Event0')?0:1]=key(state.items[v]);filter=0;category=-1}
    changing=-1;paint();
   }
  };
  host.onclick=ev=>{
   const b=ev.target.closest('[data-s42]');if(!b||b.disabled)return;
   const [op,str]=b.dataset.s42.split(':'),j=+str,x=chosen(0),p=profile42(x),list=p.list.slice();
   const submit=(fields,msg)=>commit({...x,prep42:{...p,...fields}},msg);
   if(op==='tab'){if(j!==tab)open42(index(0),j);return}
   if(op==='reset'){changing=-1;dirty=false;paint();return}
   if(op==='save'){
    const money=costPreview();if(!money)return;
    submit({money,status:+by('Status').value,...Object.fromEntries(['Division','Venue','Goal','Result','Next'].map(k=>[k.toLowerCase(),by(k).value.trim()]))},'この大会の詳細を保存しました。');return;
   }
   if(op==='task'){
    const t=by('Text').value.trim(),before=number42(by('Before').value,365),k=+by('Group').value;
    if(!t||Number.isNaN(before))return reject('項目名を入れ、何日前かを0〜365の整数か空欄にしてください。');
    if(list.some((y,k)=>k!==changing&&norm42(y.t)===norm42(t)))return reject('同じ名前の項目があります。');
    if(changing<0&&list.length>=30)return reject('個別の準備は30件までです。');
    const a={t,k,before,ok:list[changing]?.ok||false};
    if(changing<0)list.push(a);else list[changing]=a;
    filter=0;category=-1;submit({list},'個別の準備を保存しました。');return;
   }
   if(op==='remove'){
    if(changing>=0&&confirm('「'+list[changing].t+'」をこの大会から削除しますか？')){list.splice(changing,1);submit({list},'削除しました。')}return;
   }
   if(op==='habit'||op==='unhabit'){
    if(!allowed()){paint();return}
    if(op==='unhabit'){if(confirm('この大会の記録目標だけを外しますか？ 測定・練習記録は残ります。'))submit({habit:null},'目標を外しました。');return}
    const habit=measure();if(habit)submit({habit},'この大会の記録目標を保存しました。');return;
   }
   if(busy())return;
   if(op==='new'){e('Add').open=true;e('Add').scrollIntoView({block:'center'});return}
   if(op==='jump'){
    const i=index(0);if(!q('[data-stg="desk42:'+i+'"]')){e('Sort').value='';goals()}
    q('[data-stg="desk42:'+i+'"]')?.closest('article')?.scrollIntoView({block:'center'});return;
   }
   if(op==='swap'){side.reverse();paint();return}
   if(op==='use'){
    if(edit>=0)return reject('大会名と日付の編集を終えてください。');
    const items=state.items.slice();items.unshift(items.splice(j,1)[0]);
    if(save({items,active:true},'ホーム目標を更新しました。'))message('ホーム目標を更新しました。体づくりの計画は変更していません。');
    else reject(e('Out').textContent);return;
   }
   if(op==='profile'||op==='prep'||op==='showDue'){open42(j,op==='profile'?2:1);return}
   if(op==='undo'){e('Undo').click();message(e('Out').textContent);return}
   if(op==='edit'){changing=j;paint();by('Task').scrollIntoView({block:'start'});return}
   if(op==='example'||op==='copy'){
    const source=op==='example'?examples42[j][1].map(t=>({t,k:j,before:null})):profile42(state.items[+by('Event1').value]).list;
    const fresh=source.filter(t=>!list.some(x=>norm42(x.t)===norm42(t.t)));
    if(!fresh.length)return reject('追加できる項目がありません。同名の項目やコピー元を確認してください。');
    if(fresh.length+list.length>30)return reject('30件を超えるため追加していません。');
    if(op==='copy'&&!confirm(x.n+' に '+fresh.length+'件を未完了で追加します。重複 '+(source.length-fresh.length)+'件は除外します。'))return;
    filter=0;category=-1;submit({list:list.concat(fresh.map(t=>({...t,ok:false})))},fresh.length+'件を追加しました。');return;
   }
  };
  return {paint,open:open42,busy};
 })();
 // 出発時刻の逆算は既存の段取りを参照するだけ。当日ボードの修正は集合時刻に影響しない。
 const run49=(()=>{
  const box=q('#stage49'),panel=q('#inside49'),pick=q('#pick49'),brief=q('#brief49');
  const cmd=(k,s,c='')=>`<button type="button" data-run49="${k}" class="${c}">${s}</button>`;
  const minute=hm=>Number(hm.slice(0,2))*60+Number(hm.slice(3));
  const showTime=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  const index=()=>state.items.findIndex(x=>id49(x)===current),race=()=>state.items[index()];
  const list=()=>race()?.run49||[],left=()=>list().findIndex(t=>!t.ok);
  const page=target=>target?.scrollIntoView({block:'start'});
  let current=bring49,mode='',which=-1,dirty=false,timer=null,undoRef=null,undoKey='';
  const direct=!!bring49;
  bring49='';
  const message=s=>{q('#say49').textContent=s};
  function tick(){
   const next=left(),out=q('#clock49'),x=race();
   if(!x||!out||next<0||!box.open||!box.isConnected||!box.closest('dialog[open]')){clearInterval(timer);return}
   const now=new Date(),r=list()[next],gap=minute(r.hm)-now.getHours()*60-now.getMinutes();
   const text=day(x.date)!==today()?distance(day(x.date)):gap<0?'予定から '+(-gap)+'分':gap===0?'予定時刻':'あと '+gap+'分';
   if(out.textContent!==text)out.textContent=text;
  }
  function watch(){
   clearInterval(timer);
   if(box.open&&box.isConnected&&q('#clock49')){
    tick();timer=setInterval(tick,10000);
   }
  }
  box.addEventListener('toggle',watch);
  function paint(){
   box.hidden=!state.items.length;
   if(box.hidden){current='';panel.replaceChildren();brief.textContent='';pick.replaceChildren();watch();return}
   if(index()<0)current=id49(first49(state));
   const i=index(),x=race(),a=list(),u=left(),next=a[u],num=a.filter(t=>t.ok).length;
   const itinerary=agenda38(x,x.agenda),p=profile42(x),line=state.items.length===1?x.date+' ・ '+distance(day(x.date)):x.date+' ・ '+x.n;
   brief.textContent=(next?'次 '+next.hm+' ／ ':'')+line;
   pick.innerHTML=state.items.map((item,j)=>`<option value="${j}"${i===j?' selected':''}>${item.date}　${esc(item.n)}</option>`).join('');
   pick.hidden=state.items.length===1;
   const same=t=>a.some(y=>t!==y&&y.hm===t.hm&&!y.ok&&!t.ok);
   const undo=backup&&backup===undoRef&&current===undoKey;
   panel.innerHTML=`
    <div class="runIntro49">${state.items.length===1?'<b>'+esc(x.n)+'</b>':''}${p.division||p.venue?'<span>'+esc([p.division,p.venue].filter(Boolean).join(' ・ '))+'</span>':''}</div>
    ${next?`<div class="next49"><div><span>次の予定</span><b id="clock49"></b></div><strong>${next.hm}</strong><h3>${esc(next.title)}</h3>${next.place?'<p>'+esc(next.place)+'</p>':''}${same(next)?'<p>同時刻の予定も確認してください。</p>':''}
     ${cmd('done:'+u,'この予定を完了')}</div>`:a.length?'<div class="all49">この日の予定はすべて確認済みです。</div>':'<p class="about49">主催者の案内を見て、受付や招集の時刻と場所をメモしましょう。</p>'}
    <p class="about49">自分用の予定です。時刻は端末の現地時刻を基準に表示します。公式の進行・受付と連動せず、通知もありません。</p>
    ${itinerary?`<button type="button" class="route49" data-run49="departure"><span>${itinerary[1].date===x.date?'':itinerary[1].date+' '}${itinerary[1].hm} 出発</span><span>${itinerary[3].hm} 集合　›</span></button>`:''}
    <div class="runPair49">${a.length<24?cmd('new','＋ 予定を追加','solid49'):''}${next?cmd('shift','時刻をずらす'):''}</div>
    <div id="work49"></div><div role="status" id="say49"></div>
    ${a.length?`<div class="head49"><b>進行表　${num} / ${a.length}</b>${undo?cmd('undo','直前の変更を戻す'):''}</div>
      <div class="steps49">${a.map((r,j)=>`<div class="row49 ${r.ok?'met49':j===u?'due49':''}">
       <button type="button" data-run49="done:${j}" aria-label="${esc(r.hm+' '+r.title+(r.ok?'を未完了に':'を完了'))}" aria-pressed="${r.ok}"><span>${r.ok?'✓':''}</span></button>
       <button type="button" data-run49="edit:${j}" aria-label="${esc(r.hm+' '+r.title+'を編集')}"><strong>${r.hm}</strong><span><b>${esc(r.title)}</b>${r.place?'<small>'+esc(r.place)+'</small>':''}${same(r)?'<small>同時刻あり</small>':''}</span><span aria-hidden="true">›</span></button>
      </div>`).join('')}</div><small>左の丸で完了・取消、時刻や予定名で編集できます。</small>`:undo?cmd('undo','直前の変更を戻す'):''}
    <div class="foot49">${itinerary?'':cmd('departure','出発時刻を逆算　›')}${cmd('prep','準備リスト　›')}</div>
    ${cmd('bag','持ち物の往復チェック　›','openKit52')}
    <small>この端末内に大会別で保存。予定の時刻・名前・場所は大会用ファイルに含めません。個人名や連絡先の入力はお控えください。</small>
    ${a.length?cmd('clear','この大会の進行表を消す','clear49'):''}`;
   mode='';which=-1;dirty=false;
   watch();
  }
  const busy=()=>{if(!dirty)return false;message('当日ボードの入力を保存するか、キャンセルしてください。');box.open=true;page(q('#work49'));return true};
  function commit(rows,s,go=false){
   if(edit>=0){message('大会名や日程の編集を終えてから保存してください。');return}
   if(!ok49(rows)){message('予定の時刻・名前・場所を確認してください。');return}
   const idx=index(),x={...race()},items=state.items.slice();
   if(idx<0)return;
   delete x.run49;Object.assign(x,local49({run49:rows}));items[idx]=x;
   const pending=dirty,held=undoRef,key=undoKey;dirty=false;undoRef=state;undoKey=current;
   if(!save({...state,items},s)){dirty=pending;undoRef=held;undoKey=key;message(e('Out').textContent);return}
   message(s);if(go)page(box);
  }
  function editor(j){
   const entry=list()[j]||{hm:'',title:'',place:''};
   mode='entry';which=j;
   q('#work49').innerHTML=`<h3>${j<0?'予定を追加':'予定を編集'}</h3>
    <div class="quick49">${['受付','招集','予選','決勝'].map((s,n)=>cmd('label:'+n,s)).join('')}</div>
    <label>予定名<input type="text" id="title49" maxlength="36" value="${esc(entry.title)}" placeholder="例　予選の招集"></label>
    <label>${race().date} の時刻<input type="time" id="hm49" value="${entry.hm}"></label>
    <label>場所・組など（任意）<input type="text" id="place49" maxlength="48" value="${esc(entry.place)}" placeholder="例　舞台袖・第2組"></label>
    <div class="runPair49">${cmd('cancel','キャンセル')+cmd('write','保存','solid49')}</div>${j<0?'':cmd('delete','この予定を削除','clear49')}`;
  }
  function shift(){
   const a=list();
   mode='shift';
   q('#work49').innerHTML=`<h3>ここからの未完了分を変更</h3><label>変更を始める予定<select id="since49">${a.map((r,j)=>r.ok?'':`<option value="${j}">${r.hm}　${esc(r.title)}</option>`).join('')}</select></label>
    <label>この予定の新しい時刻<input type="time" id="to49" value="${a[left()].hm}"></label>
    <div class="quick49">${[-10,-5,5,10].map(n=>cmd('adjust:'+n,(n>0?'＋':'−')+Math.abs(n)+'分')).join('')}</div>
    <small>完了分、選択前の予定、出発・集合の段取りは固定します。</small>
    <div id="preview49" role="status"></div><div class="runPair49">${cmd('cancel','キャンセル')+cmd('apply','一括で変更','solid49')}</div>`;
   preview();
  }
  function preview(){
   const a=list(),j=+q('#since49').value,t=q('#to49').value,out=q('#preview49'),apply=q('[data-run49="apply"]');
   apply.disabled=true;
   const reject=s=>{out.textContent=s;return null};
   if(!okTime49(t)||!a[j]||a[j].ok)return reject('新しい時刻を指定してください。');
   const diff=minute(t)-minute(a[j].hm),visible=[];
   if(!diff)return reject('新しい時刻を指定すると、変更内容をここで確認できます。');
   const moved=a.map((r,k)=>{
    if(r.ok||k<j)return r;
    const time=minute(r.hm)+diff;
    if(time<0||time>=1440)return null;
    visible.push(`<div>${esc(r.title)}<b>${r.hm} → ${showTime(time)}</b></div>`);
    return {...r,hm:showTime(time)};
   });
   if(moved.includes(null))return reject('日付をまたぐため変更できません。出場日内の時刻を指定してください。');
   if(moved.slice(0,j).some(z=>!z.ok&&z.hm>t))return reject('前の未完了の予定を追い越します。変更の開始位置を見直してください。');
   const clash=moved.some((r,k)=>k>=j&&!r.ok&&moved.some(y=>y!==r&&!y.ok&&y.hm===r.hm));
   if(new Set(moved.map(identity)).size!==moved.length)return reject('同じ時刻・名前・場所の予定が重なります。');
   out.innerHTML=`<strong>${visible.length}件を ${Math.abs(diff)}分${diff>0?'後ろへ':'前へ'}</strong>${clash?'<small>同時刻の予定があります。</small>':''}${visible.join('')}`;
   apply.disabled=false;return moved;
  }
  const identity=z=>JSON.stringify([z.hm,norm42(z.title),norm42(z.place)]);
  pick.onchange=()=>{
   if(busy()){pick.value=index();return}
   const x=state.items[+pick.value];if(x){current=id49(x);paint()}
  };
  panel.oninput=ev=>{
   if(!ev.target.closest('#work49'))return;
   dirty=true;message('');
   if(mode==='shift'&&ev.target.id==='to49')preview();
  };
  panel.onchange=ev=>{
   if(ev.target.id!=='since49')return;
   q('#to49').value=list()[+ev.target.value].hm;dirty=true;message('');preview();
  };
  function show(i){
   if(!state.items[i]||busy())return;
   current=id49(state.items[i]);paint();box.open=true;page(box);
  }
  panel.onclick=ev=>{
   const b=ev.target.closest('[data-run49]');if(!b||b.disabled)return;
   const [op,arg]=b.dataset.run49.split(':'),j=+arg,a=list(),i=index();
   if(i<0)return;
   if(op==='cancel'){paint();return}
   if(op==='label'){
    const name=q('#title49');
    if(name.value.trim()&&name.value.trim()!==b.textContent&&!confirm('予定名を「'+b.textContent+'」に変更しますか？'))return;
    name.value=b.textContent;dirty=true;message('');return;
   }
   if(op==='write'){
    const r={title:q('#title49').value.trim(),place:q('#place49').value.trim(),hm:q('#hm49').value,ok:!!a[which]?.ok};
    if(!r.title||!okTime49(r.hm)){message('予定名と時刻を入力してください。');return}
    if(a.some((z,k)=>k!==which&&identity(z)===identity(r))){message('同じ時刻・名前・場所の予定があります。');return}
    const next=a.slice();next[which<0?a.length:which]=r;
    commit(next,'予定を保存しました。',true);return;
   }
   if(op==='adjust'){
    const to=q('#to49'),n=minute(to.value||a[+q('#since49').value].hm)+j;
    if(n<0||n>1439){message('出場日内で指定してください。');return}
    to.value=showTime(n);dirty=true;message('');preview();return;
   }
   if(op==='apply'){const next=preview();if(next)commit(next,'一括変更を保存しました。',true);return}
   if(op==='delete'){
    if(a[which]&&confirm(a[which].hm+' '+a[which].title+' を削除しますか？'))commit(a.filter((_,k)=>k!==which),'予定を削除しました。',true);
    return;
   }
   if(busy())return;
   if(op==='clear'){
    if(confirm(race().n+' の進行表 '+a.length+'件を消しますか？ 出発の段取りと準備項目は残ります。'))commit([],'この大会の進行表を消しました。',true);
   }else if(op==='undo'){
    if(backup===undoRef&&undoKey===current&&backup&&edit<0&&save(backup,'直前の変更を取り消しました。',false))message('変更を取り消しました。');
    else message(edit>=0?'大会名や日程の編集を先に終えてください。':e('Out').textContent);
   }else if(op==='done'&&a[j]){
    commit(a.map((r,k)=>j===k?{...r,ok:!r.ok}:r),a[j].ok?'未完了に戻しました。':'完了にしました。',j===left());
   }else if(op==='bag')kit52.change(i);
   else if(op==='prep')desk42.open(i);
   else if(op==='departure'){
    if(!q('[data-ag38="'+i+'"]')){e('Sort').value='';goals()}
    const ag=q('[data-ag38="'+i+'"]');if(ag){ag.open=true;page(ag)}
   }else if(['new','edit','shift'].includes(op)){
    message('');if(op==='shift')shift();else editor(op==='new'?-1:j);
    page(q('#work49'));
   }
  };
  return {paint,busy,show,direct};
 })();
 // 会場への持ち出しと、会場を出るときの確認。個人の荷物は大会JSONとICSには含めない。
 const kit52=(()=>{
  const box=q('#bag52'),by=id=>q('#bag52'+id),view=by('View'),work=by('Work'),pick=by('Pick');
  const blank=(t,k=0,n=1)=>({t,k,n,p:0,r:0,u:0});
  const examples=[blank('受付用の書類'),blank('スマホ'),blank('充電器',1),blank('ステージ衣装',1),
   blank('タオル',1,2),blank('着替え',1),blank('室内履き',2),blank('持ち帰り用の袋',2)];
  const button=(op,text,c='',args='')=>'<button type="button" data-bag52="'+op+'" class="'+c+'" '+args+'>'+esc(text)+'</button>';
  const num=(a,k)=>a.reduce((n,z)=>n+z[k],0);
  let ref='',homeward=false,only=false,group=-1,working=false,changing=-1,undoRef=null,undoKey='',pool=[];
  const index=()=>state.items.findIndex(x=>id49(x)===ref);
  const current=()=>state.items[index()];
  const rows=()=>current()?.kit52||[];
  const left=z=>homeward?z.p-z.r-z.u:z.n-z.p;
  const scroll=x=>x.scrollIntoView({block:'start'});
  const tag=b=>'aria-pressed="'+b+'"';
  function message(text,bad=false){
   const msg=by('Msg');msg.textContent=text;msg.classList.toggle('bad52',bad);
   if(bad){box.open=true;msg.scrollIntoView({block:'center'})}
  }
  function busy(){
   if(!working)return false;
   message('持ち物の入力を保存するか、キャンセルしてください。',true);return true;
  }
  function change(i){
   if(!state.items[i]||busy()){pick.value=String(index());return}
   ref=id49(state.items[i]);group=-1;only=false;homeward=false;paint();box.open=true;scroll(box);
  }
  function paint(){
   box.hidden=!state.items.length;
   if(box.hidden){ref='';view.replaceChildren();work.replaceChildren();pick.replaceChildren();return}
   if(working)return;
   view.hidden=false;
   if(box.dataset.first52){delete box.dataset.first52;box.open=true;requestAnimationFrame(()=>{if(box.isConnected&&box.open)scroll(box)})}
   if(!current()){ref=id49(first49(state));group=-1;homeward=false;only=false}
   const x=current(),a=rows(),i=index(),trip=agenda38(x,x.agenda)?.[1];
   const need=num(a,'n'),packed=num(a,'p'),back=num(a,'r'),used=num(a,'u');
   const full=homeward?packed:need,done=homeward?back+used:packed;
   by('Brief').textContent=(need?'持参 '+packed+'/'+need+(packed?' ・ 帰り '+(back+used)+'/'+packed:''):'品名・個数を登録')+'　'+x.n;
   pick.hidden=state.items.length===1;
   pick.innerHTML=state.items.map((v,j)=>({v,j})).sort((m,n)=>m.v.date.localeCompare(n.v.date)).map(({v,j})=>{
    const left=(v.kit52||[]).filter(z=>z.p>z.r+z.u);
    return '<option value="'+j+'"'+(j===i?' selected':'')+'>'+v.date+'　'+esc(v.n)+(left.length?' ・ 帰り未確認 '+left.length+'品':'')+'</option>';
   }).join('');
   const heading=homeward?'帰りの確認':'出発前の確認';
   const mark=homeward?'持ち帰り':'持参';
   const remaining=a.filter(z=>left(z)>0),focus=remaining.filter(z=>group<0||z.k===group).sort((z,w)=>z.k-w.k)[0];
   const nextText=!full?'持参した品を「出発前」で選んでください。':!remaining.length?'全点を確認しました。':focus?'次は '+esc(focus.t)+'　あと'+left(focus)+'点':'この袋は確認済みです。';
   const destination=trip?(trip.date===x.date?'':trip.date.slice(5).replace('-','/')+' ')+trip.hm+' 出発':'出発を逆算';
   const alert=()=>{
    if(homeward||!remaining.length)return '';
    const prior=state.items.filter(v=>v.date<x.date&&v.kit52?.length).sort((a,b)=>b.date.localeCompare(a.date));
    const hints=[];
    for(const z of remaining){
     const n=norm42(z.t),v=prior.find(v=>v.kit52.some(y=>norm42(y.t)===n&&y.p));
     if(!v)continue;
     const y=v.kit52.find(y=>norm42(y.t)===n),rest=y.p-y.r-y.u;
     if(!rest&&!y.u)continue;
     hints.push('<p><b>'+esc(z.t)+'</b>　'+[rest?'帰り未確認 '+rest:'',y.u?'使用済み '+y.u:''].filter(Boolean).join(' ・ ')+'</p><small>'+v.date+' '+esc(v.n)+'</small>');
    }
    return hints.length?'<details class="warn52"><summary>前の大会で同じ名前の品を確認　'+hints.length+'品</summary>'+hints.join('')+'<small>直前に同名の持参記録がある大会を参照。手元の在庫とは異なります。</small></details>':'';
   };
   const list=bagsNames52.map((name,k)=>{
    if(group>=0&&group!==k)return '';
    const all=a.map((z,j)=>({z,j})).filter(t=>t.z.k===k&&(!homeward||t.z.p));
    const shown=all.filter(t=>!only||left(t.z)>0);if(!shown.length)return '';
    return '<div class="section52"><div><b>'+name+'</b><small>残り '+all.reduce((n,t)=>n+left(t.z),0)+'点</small></div>'+
    shown.map(({z,j})=>{
     const count=homeward?z.r+z.u:z.p,total=homeward?z.p:z.n,ok=!left(z);
     const detail=homeward?'持ち帰り '+z.r+' ・ 使用済み '+z.u:'必要 '+z.n+'点'+(z.p&&!ok?' ・ 残り '+left(z)+'点':'');
     return '<div class="line52" data-ready52="'+ok+'">'+
      button('check:'+j,ok?'✓':'','tick52',tag(ok)+' aria-label="'+esc(z.t+(ok?'の'+mark+'を取り消す':'をすべて'+mark))+'"'+(ok&&(homeward?!z.r:z.r+z.u===z.p)?' disabled':''))+
      '<button type="button" class="edit52" data-bag52="edit:'+j+'" aria-label="'+esc(z.t+'の個数や袋を編集')+'"><span><b>'+esc(z.t)+'</b><small>'+detail+'</small></span><strong>'+count+' / '+total+' ›</strong></button></div>';
    }).join('')+'</div>';
   }).join('');
   const warn=homeward&&packed<need?'<small>持参した分だけを表示。持参忘れの確認や変更は「出発前」で行います。</small>':'';
   view.innerHTML=`
    <div class="trip52"><b>${pick.hidden?x.date:distance(day(x.date))}</b>${button('trip',destination+' ›')}</div>
    ${a.length?`<div class="pair52 mode52">${button('out','出発前','',tag(!homeward))}${button('back','帰り','',tag(homeward))}</div>
     <div class="meter52"><div><b>${heading}</b><strong>${done} / ${full}点</strong></div>
      <progress value="${done}" max="${full||1}" aria-label="${heading}"></progress>
      <small>${nextText}</small>
      ${homeward?'<small>持ち帰り '+back+'点 ／ 使用済み '+used+'点</small>':''}</div>
     ${warn}${alert()}
     <div class="filter52"><select id="bag52Group" aria-label="入れる場所">${['すべての荷物',...bagsNames52].map((l,k)=>'<option value="'+(k-1)+'"'+(group===k-1?' selected':'')+'>'+l+'</option>').join('')}</select>${button('only','未確認だけ','',tag(only))}</div>
     <small>○ で全数を${mark}。品名で${homeward?'使用済みを入力。':'個数を調整。'}</small>
     ${list||'<p class="empty52">この条件の品はありません。</p>'}`:
     '<p class="empty52">持って行く物を登録すると、会場を出るときに持ち帰る数も確認できます。</p>'}
    <div class="pair52 action52">${button('new','＋ 品名を追加','main52')}${button('copy','例・別の大会から')}</div>
    ${backup&&backup===undoRef&&undoKey===ref?button('undo','直前の変更を戻す','wide52'):''}
    <small>荷物はこの端末だけに保存します。大会用ファイルには含まず、準備の達成率は別に管理します。</small>`;
   message('');changing=-1;work.replaceChildren();
  }
  function commit(next,text,anchor=''){
   if(edit>=0){message('大会名や日付の編集を先に終えてください。',true);return}
   if(!ok52(next)){message('数量や名前、重複を確認してください。',true);return}
   const i=index();if(i<0)return;
   const items=state.items.slice(),x={...items[i]};delete x.kit52;
   if(next.length)x.kit52=next;
   items[i]=x;
   const busyBefore=working,oldUndo=undoRef,oldKey=undoKey;
   const filters=[homeward,group,only];
   if(next.length>rows().length){homeward=false;only=false;group=-1}
   else if(changing>=0&&group>=0&&next[changing]?.k!==group)group=-1;
   working=false;undoRef=state;undoKey=ref;
   if(!save({...state,items},text)){
    [homeward,group,only]=filters;working=busyBefore;undoRef=oldUndo;undoKey=oldKey;message(e('Out').textContent,true);return;
   }
   message(text);
   if(anchor)q('[data-bag52="'+anchor+'"]')?.focus({preventScroll:true});
   else scroll(box);
  }
  function number(k){
   const s=by(k).value.normalize('NFKC').trim();
   return /^\d{1,2}$/.test(s)?+s:NaN;
  }
  function editor(j){
   changing=j;
   const a=rows(),x=a[j]||blank(''),field=(k,label,v)=>'<label>'+label+'<input id="bag52'+k+'" autocomplete="off" inputmode="numeric" maxlength="2" value="'+v+'"></label>';
   work.innerHTML=`<div class="form52">
    <b>${j>=0?'持ち物を編集':'持ち物を追加'}</b>
    <label>品名<input id="bag52Name" maxlength="60" autocomplete="off" placeholder="例　控室のシャツ" value="${esc(x.t)}"></label>
    <label>入れる場所<select id="bag52Bag">${bagsNames52.map((n,k)=>'<option value="'+k+'"'+(x.k===k?' selected':'')+'>'+n+'</option>').join('')}</select></label>
    <div class="pair52">${field('N','必要な数',x.n)}${field('P','持参する数',x.p)}${field('R','持ち帰り',x.r)}${field('U','使用済み',x.u)}</div>
    <small>使い切った分は「使用済み」に入れます。個人名や連絡先は入力しないでください。</small>
    <p id="bag52Calc" role="status"></p>
    <div class="pair52">${button('cancel','キャンセル')}${button('write','保存','main52')}</div>
    ${j>=0?button('remove','この品を削除','del52'):''}</div>`;
   message('');view.hidden=true;calc();scroll(box);
  }
  function calc(){
   const t=by('Name').value.trim(),k=+by('Bag').value,n=number('N'),p=number('P'),r=number('R'),u=number('U');
   const err=!t?'品名を入力してください。':rows().some((z,i)=>i!==changing&&norm42(z.t)===norm42(t))?'同名の品があります。':!whole42(n,99)||!n?'必要数は1〜99です。':!whole42(p,n)?'持参数は0〜必要数です。':!whole42(r,p)||!whole42(u,p-r)?'持ち帰りと使用済みの合計を持参数以内にしてください。':'';
   by('Calc').textContent=err||'出発前 あと'+(n-p)+'点 ・ 帰り あと'+(p-r-u)+'点';
   q('[data-bag52="write"]').disabled=!!err;return err?null:{t,k,n,p,r,u};
  }
  function copy(){
   const choices=state.items.map((x,j)=>j!==index()&&x.kit52?.length?'<option value="'+j+'">'+x.date+'　'+esc(x.n)+'</option>':'').join('');
   const tasks=profile42(current()).list.some(t=>t.k===2);
   work.innerHTML='<div class="form52"><label>品名の候補<select id="bag52Source"><option value="-1">持ち物の例</option>'+(tasks?'<option value="-2">この大会の準備リスト ・ 衣装と持ち物</option>':'')+choices+'</select></label>'+
    '<small>必要な品だけ選択。別の大会からは品名・場所・必要数を使い、持参数と帰りの記録はゼロから始めます。</small><div id="bag52Candidates"></div><div class="pair52">'+button('cancel','キャンセル')+button('add','選んだ品を追加','main52')+'</div></div>';
   message('');view.hidden=true;suggest();scroll(box);
  }
  function suggest(){
   const n=+by('Source').value;
   const a=n===-1?examples:n===-2?profile42(current()).list.filter(t=>t.k===2).map(t=>blank(t.t,1)):state.items[n]?.kit52||[];
   const seen=new Set(rows().map(t=>norm42(t.t)));
   pool=a.filter(z=>!seen.has(norm42(z.t))).map(z=>blank(z.t,z.k,z.n));
   by('Candidates').innerHTML=(a.length>pool.length?'<small>同名の '+(a.length-pool.length)+'品を除外しました。</small>':'')+pool.map((z,i)=>'<label><input type="checkbox" data-candidate52="'+i+'"><span>'+esc(z.t)+'<small>'+bagsNames52[z.k]+' ・ '+z.n+'点</small></span></label>').join('')+
    (pool.length?button('all','すべて選択','wide52'):'<p>追加できる品がありません。</p>');
   picked();
  }
  function picked(){
   const xs=[...work.querySelectorAll('[data-candidate52]:checked')].map(n=>pool[+n.dataset.candidate52]);
   const all=q('[data-bag52="all"]');if(all)all.textContent=xs.length===pool.length?'選択を解除':'すべて選択';
   const b=q('[data-bag52="add"]'),full=rows().length+xs.length>50;
   b.disabled=!xs.length||full;b.textContent=full?'合計50品まで':xs.length+'品を追加';return xs;
  }
  pick.onchange=()=>change(+pick.value);
  work.oninput=ev=>{if(by('Name')){working=true;calc()}};
  work.onchange=ev=>{
   if(ev.target===by('Source')){
    if(working&&!confirm('選択を解除して候補を切り替えますか？')){ev.target.value=ev.target.dataset.last||'-1';return}
    ev.target.dataset.last=ev.target.value;working=false;suggest();
   }else if(ev.target.hasAttribute('data-candidate52'))working=!!picked().length;
  };
  view.onchange=ev=>{if(ev.target===by('Group')){if(busy()){ev.target.value=group;return}group=+ev.target.value;paint()}};
  box.onclick=ev=>{
   const b=ev.target.closest('[data-bag52]');if(!b||b.disabled)return;
   const [op,arg]=b.dataset.bag52.split(':'),j=+arg,a=rows();
   if(op==='cancel'){working=false;paint();scroll(box);return}
   if(op==='write'){const z=calc();if(!z)return;
    const next=a.slice();if(changing<0)next.push(z);else next[changing]=z;
    commit(next,'持ち物を保存しました。');return}
   if(op==='remove'){
    if(changing>=0&&confirm('「'+a[changing].t+'」をこの大会の持ち物から削除しますか？'))commit(a.filter((_,j)=>j!==changing),'この品を削除しました。');return
   }
   if(op==='all'){
    const els=[...work.querySelectorAll('[data-candidate52]')],on=els.some(x=>!x.checked);
    els.forEach(x=>x.checked=on);b.textContent=on?'選択を解除':'すべて選択';working=!!picked().length;return
   }
   if(op==='add'){
    const xs=picked();if(!xs.length)return;
    commit(a.concat(xs),xs.length+'品を追加しました。');return
   }
   if(busy())return;
   if(op==='new'){if(a.length>=50)message('1大会に50品までです。',true);else editor(-1);return}
   if(op==='edit'){editor(j);return}
   if(op==='copy'){copy();return}
   if(op==='out'||op==='back'){homeward=op==='back';group=-1;only=false;paint();return}
   if(op==='only'){only=!only;paint();return}
   if(op==='undo'){
    if(backup===undoRef&&backup&&ref===undoKey&&edit<0&&save(backup,'持ち物の変更を戻しました。',false))message('直前の変更を戻しました。');
    else message(edit>=0?'大会の編集を先に終えてください。':e('Out').textContent,true);return
   }
   if(op==='trip'){
    const i=index();
    if(!q('[data-ag38="'+i+'"]')){e('Sort').value='';goals()}
    const ag=q('[data-ag38="'+i+'"]');if(ag){ag.open=true;scroll(ag)}return
   }
   if(op==='check'&&a[j]){
    const z={...a[j]},was=left(z)>0;
    if(homeward)z.r=was?z.p-z.u:0;else z.p=was?z.n:z.r+z.u;
    const next=a.slice();next[j]=z;
    commit(next,was?'確認しました。':'確認を戻しました。','check:'+j);
   }
  };
  return {paint,busy,change};
 })();
 // 大会ごとの予算・明細。申込日は既存の締切欄と共通で、明細の支払期限には自動転記しない。
 const fund55=(()=>{
  const panel=q('#budget55'),by=id=>q('#b55'+id),host=by('Home'),work=by('Work');
  const b=(op,t,c='',props='')=>'<button type="button" data-b55="'+op+'" class="'+c+'" '+props+'>'+esc(t)+'</button>';
  const yen=amount42,sum=(a,fn)=>a.reduce((v,z)=>v+fn(z),0),model=x=>x.fund55||{cap:null,rows:[]};
  const pos=()=>state.items.findIndex(v=>id49(v)===ref),current=()=>state.items[pos()];
  const stamp=d=>!d?'未設定':d+'　'+(day(d)<today()?'期限を過ぎています':when42(day(d)));
  const dateInput=(key,name,value,max='9998-12-31')=>'<label>'+name+'<input id="b55'+key+'" type="date" min="1900-01-01" max="'+max+'" value="'+value+'"></label>';
  const input=(key,name,n,len=10)=>'<label>'+name+'<input id="b55'+key+'" inputmode="numeric" maxlength="'+len+'" value="'+(n??'')+'" autocomplete="off"></label>';
  const opts=(a,i)=>a.map((v,j)=>'<option value="'+j+'"'+(i===j?' selected':'')+'>'+v+'</option>').join('');
  const names=['参加費','交通費','宿泊費','その他'],starter=['エントリー料','移動','宿泊','当日の費用'];
  const dateSort=(a,b)=>(a.date||'9999').localeCompare(b.date||'9999');
  const balance=(cap,value)=>cap===null?'予算の上限なし':value>cap?'予算を '+yen(value-cap)+' 超過':'予算まで '+yen(cap-value);
  const top=()=>panel.scrollIntoView({block:'start'});
  let ref='',listMode=false,scoped=0,category=0,range=0,count=12,dirty=false,editing=-1,undo=null,beforeKey='';
  function notify(text,warn=false){
   const out=by('Msg');out.textContent=text;out.classList.toggle('bad55',warn);
   if(warn){panel.open=true;out.scrollIntoView({block:'center'})}
  }
  function busy(){
   if(!dirty)return false;
   notify('遠征費の変更を保存するか、キャンセルしてください。',true);return true;
  }
  function show(i){
   if(busy()||!state.items[i])return;
   ref=id49(state.items[i]);scoped=category=0;listMode=false;panel.open=true;paint();top();
  }
  function deadlines(){
   const rows=[];
   state.items.forEach((x,i)=>{
    if(x.deadline&&!x.done[1])rows.push({date:x.deadline,i,j:-1,t:'申込締切',n:0});
    model(x).rows.forEach((z,j)=>{if(due55(z))rows.push({date:z.date,t:z.t,i,j,n:due55(z)})});
   });
   return rows.sort(dateSort);
  }
  function paint(){
   if(dirty)return;
   panel.hidden=!state.items.length;
   if(panel.hidden){ref='';host.replaceChildren();work.replaceChildren();return}
   if(!current()){ref=id49(first49(state));scoped=category=0}
   const x=current(),{cap,rows}=model(x),left=sum(rows,due55),all=deadlines();
   const urgent=all.filter(z=>z.date&&day(z.date)<=today()+7);
   by('Brief').textContent=urgent.length?'7日先まで・期限経過 '+urgent.length+'件　／　全大会':rows.length?x.n+'　支払残 '+yen(left):'参加費・交通費・宿泊費をメモ';
   if(panel.dataset.first55){delete panel.dataset.first55;panel.open=true;requestAnimationFrame(()=>{if(panel.isConnected&&panel.open)top()})}
   notify('');work.replaceChildren();work.hidden=true;host.hidden=false;
   const tabs=[b('event','大会別','','aria-pressed="'+!listMode+'"'),b('due','全大会の期限','','aria-pressed="'+listMode+'"')];
   host.innerHTML='<div class="pair55 tabs55">'+tabs.join('')+'</div>'+(listMode?timeline(all):summary(x,cap,rows,left))+
    (backup&&backup===undo&&beforeKey===ref?b('undo','直前の変更を戻す'):'')+
    '<small>自分用の手入力メモ。申込・予約・決済・自動確認は行いません。明細と予算上限は大会用ファイルに入りません。</small>';
  }
  function timeline(all){
   const within=all.filter(z=>z.date&&day(z.date)<=today()+7),later=all.filter(z=>z.date&&day(z.date)>today()+7);
   const none=all.filter(z=>!z.date),undated=state.items.filter(x=>!x.deadline&&!x.done[1]);
   const selected=[all,within,later,none][range];
   const line=z=>'<button type="button" class="due55" data-b55="focus:'+z.i+':'+z.j+'"><small class="'+(z.date&&day(z.date)<=today()?'soon55':'')+'">'+
    (z.j<0?'申込':'支払')+'　'+stamp(z.date)+'</small><b>'+esc(z.t)+(z.j<0?'':'　'+yen(z.n))+' ›</b><small>'+esc(state.items[z.i].n)+' ・ 出場 '+state.items[z.i].date+'</small></button>';
   return `<div class="green55"><span>期限経過・今日から7日先までの支払残</span><strong>${yen(sum(within,z=>z.n))}</strong>
    <small>登録分のみ　／　支払 ${within.filter(z=>z.j>=0).length}件 ・ 申込 ${within.filter(z=>z.j<0).length}件</small></div>
    <label>対象<select id="b55Range">${opts(['未確認・支払残すべて','期限経過・7日先まで','8日先以降','支払期限なし'],range)}</select></label>
    <small>${selected.length}件 ・ 支払残 ${yen(sum(selected,z=>z.n))}　／　出場を検討中の大会も含みます。</small>
    ${selected.slice(0,count).map(line).join('')||'<p>この条件で確認する期限はありません。</p>'}
    ${selected.length>count?b('more','次の12件を表示'):''}
    ${undated.length?`<details id="b55NoDate"><summary>申込締切の未入力　${undated.length}大会</summary>${undated.slice(0,count).map(x=>b('focus:'+state.items.indexOf(x)+':-1',x.date+'　'+x.n)).join('')}${undated.length>count?b('more','続きを表示'):''}</details>`:''}
    <small>申込は準備チェックが未確認のものだけ。日付は自分のメモです。締切時刻や変更は主催者などに確認してください。</small>`;
  }
  function summary(x,cap,rows,left){
   const p=profile42(x),total=sum(rows,total55),paid=total-left;
   const select=state.items.map((v,i)=>({v,i})).sort((a,b)=>a.v.date.localeCompare(b.v.date))
    .map(({v,i})=>'<option value="'+i+'"'+(pos()===i?' selected':'')+'>'+v.date+'　'+esc(v.n)+'</option>').join('');
   const available=p.money.some(n=>n!==null);
   const group=fee42.map((name,k)=>{
    const a=rows.filter(z=>z.k===k),v=sum(a,total55),n=p.money[k],diff=v-n;
    return '<div class="group55"><b>'+names[k]+'</b><span>'+(n===null?'—':yen(n))+'</span><span>'+(a.length?yen(v):'—')+'</span></div>'+
     (a.length&&n!==null?'<small>'+names[k]+'　概算より '+(diff?(diff>0?'＋':'−')+yen(Math.abs(diff)):'差なし')+'</small>':'');
   }).join('');
   const filtered=rows.map((z,j)=>({...z,j})).filter(z=>(!category||category===z.k+1)&&[true,due55(z)>0,z.paid>0&&due55(z)>0,!due55(z)][scoped]);
   filtered.sort((a,b)=>(!!due55(b))-(!!due55(a))||dateSort(a,b));
   const line=z=>`<div class="item55"><button type="button" class="line55" data-b55="edit:${z.j}">
     <small>${names[z.k]}　${!total55(z)?'費用なし':!due55(z)?'全額済み':z.paid?'一部済み':'未払い'}</small>
     <b>${esc(z.t)}　${yen(total55(z))} ›</b>
     ${z.n>1?'<small>'+yen(z.yen)+' × '+z.n+'</small>':''}
     ${due55(z)?'<span class="'+(z.date&&day(z.date)<=today()?'soon55':'')+'">残り '+yen(due55(z))+'　期限 '+stamp(z.date)+'</span>':''}</button>
     ${due55(z)?b('settle:'+z.j,'済みにする','settle55','aria-label="'+esc(z.t)+'を全額支払済みとして記録"'):''}</div>`;
   return `<select id="b55Pick" aria-label="費用を確認する大会">${select}</select>
    <div class="green55"><span>${rows.length?'支払残 ・ 明細'+rows.length+'件':'支払明細は未登録'}</span>
     <strong>${rows.length?yen(left):'—'}</strong>
     ${rows.length?'<small>明細計 '+yen(total)+' ／ 支払済 '+yen(paid)+'</small>':''}
     <div class="limit55">${cap===null?'予算の上限なし':!rows?'予算上限 '+yen(cap):balance(cap,total)}</div>
     ${cap>0&&rows.length?'<progress aria-label="予算に対する明細計" max="'+cap+'" value="'+Math.min(total,cap)+'"></progress>':''}</div>
    <button type="button" data-b55="setup" class="line55"><b>予算と申込締切を設定 ›</b>
    <small class="${!x.done[1]&&x.deadline&&day(x.deadline)<=today()?'soon55':''}">申込　${x.done[1]?'確認済み　'+(x.deadline||''):stamp(x.deadline)}</small></button>
    ${b('new','＋ 支払明細を追加','go55')}
    <details id="b55Break"><summary>元の概算と比べる ・ 明細に使う</summary>
      <div class="group55"><b>費目</b><b>概算</b><b>明細計</b></div>${group}
      <small>— は未入力。表示は登録済みの分だけです。概算を書き換えたり二重に合計したりしません。</small>
      ${available?b('import','明細がない費目の概算を使う'):''}${b('profile','元の概算を編集')}</details>
    ${rows.length?`<div class="pair55"><select id="b55Filter" aria-label="支払いの状況">${opts(['すべての状態','支払残あり','一部済み','支払残なし'],scoped)}</select>
      <select id="b55Group" aria-label="明細の費目">${opts(['全費目',...names],category)}</select></div>
      <small>${filtered.length}件　計 ${yen(sum(filtered,total55))} ・ 支払残 ${yen(sum(filtered,due55))}</small>
      ${filtered.map(line).join('')||'<p>この条件に合う明細はありません。</p>'}`:'<small>例　参加費・往路・復路・宿泊費。費用と支払済みの合計を別々に入力します。</small>'}`;
  }
  function submit(fund,note,meta={}){
   if(edit>=0)return notify('大会名・日付の編集を先に保存またはキャンセルしてください。',true);
   if(!ok55(fund))return notify('費目名、金額、明細数を確認してください。',true);
   const i=pos(),items=state.items.slice();if(!items[i])return;
   const x={...items[i],...meta};delete x.fund55;
   if(fund.cap!==null||fund.rows.length)x.fund55=fund;
   items[i]=x;
   const old=undo,oldRef=beforeKey,pending=dirty;dirty=false;undo=state;beforeKey=ref;
   if(!save({...state,items},note)){dirty=pending;undo=old;beforeKey=oldRef;notify(e('Out').textContent,true);return}
   notify(note);top();
  }
  function money(key,max=99999999){
   const t=by(key).value.normalize('NFKC').trim();
   if(!t)return null;
   if(!/^\d+$/.test(t)&&!/^\d{1,3}(,\d{3})+$/.test(t))return NaN;
   const n=Number(t.replace(/,/g,''));return whole42(n,max)?n:NaN;
  }
  function editor(title,html,action){
   const x=current();
   host.hidden=true;work.hidden=false;notify('');
   work.innerHTML='<small>'+esc(x.n)+'　'+x.date+'</small><h3>'+title+'</h3>'+html+
    '<div id="b55Calc" role="status"></div><div class="pair55">'+b('cancel','キャンセル')+
    b(action,'保存する','go55')+'</div><small>記録だけを変更します。実際の申込・支払いは行いません。</small>';
   dirty=true;preview();top();
  }
  function setup(){
   const x=current(),p=model(x);
   editor('予算と申込締切',input('Cap','予算上限（円・空欄で解除）',p.cap)+
    dateInput('Deadline','申込締切（任意）',x.deadline||'',x.date)+
    '<label class="check55"><input type="checkbox" id="b55Checked" '+(x.done[1]?'checked':'')+'>申込・入金・締切を確認した</label>'+
    '<small>大会の申込締切と準備チェックに反映します。個々の支払期限と入金状況は変えません。</small>','apply');
  }
  function editRow(j){
   const x=current(),rows=model(x).rows;
   if(j<0&&rows.length>=40)return notify('1大会40件まで登録できます。',true);
   editing=j;
   const z=rows[j]||{t:'',n:1,k:category?category-1:0,yen:null,paid:0,date:''};
   editor(j<0?'支払明細を追加':'支払明細を編集',
    '<label>費目<select id="b55Cat">'+opts(names,z.k)+'</select></label>'+
    '<label>明細名<input id="b55Title" autocomplete="off" maxlength="42" placeholder="例　往路の交通費" value="'+esc(z.t)+'"></label>'+
    '<div class="pair55">'+input('Yen','単価（円）',z.yen)+input('N','数量・泊数など',z.n,2)+'</div>'+
    '<div class="pair55">'+input('Paid','支払済み計（円）',z.paid)+b('fill','全額を入力')+'</div>'+
    dateInput('Due','支払期限（任意）',z.date)+
    (x.deadline?b('copy','申込締切 '+x.deadline+' を使う'):'')+
    '<small>個人名や決済情報は入力しないでください。</small>','write');
   if(j>=0)work.insertAdjacentHTML('beforeend',b('remove','この明細を削除','danger55'));
  }
  function candidates(){
   const x=current(),p=profile42(x),a=model(x).rows;
   return p.money.map((yen,k)=>yen===null||a.some(z=>z.k===k)?null:{k,t:starter[k],n:1,yen,paid:0,date:''});
  }
  function importRows(){
   const xs=candidates();
   const html=xs.map((z,k)=>!z?'':'<label class="check55"><input type="checkbox" data-from55="'+k+'">'+names[k]+'　'+yen(z.yen)+'</label>').join('');
   editor('概算から明細を選ぶ','<small>明細がある費目と概算が空欄の費目は除外します。支払済みの額は0円、期限は空欄で追加します。</small>'+
    (html||'<p>今は追加できる費目がありません。</p>'),'include');
  }
  function preview(){
   const x=current(),p=model(x),calc=by('Calc');
   if(!calc)return;
   const total=sum(p.rows,total55);
   let err='',next='',value='',op='';
   if(by('Cap')){
    op='apply';const cap=money('Cap'),deadline=by('Deadline').value;
    if(Number.isNaN(cap))err='予算は0〜99,999,999円の整数です。';
    else if(!by('Deadline').validity.valid||!feeDate55(deadline)||deadline>x.date)err='申込締切は大会当日以前の日を指定してください。';
    else{
     value='明細計 '+yen(total)+' ／ '+balance(cap,total);
     next={cap,deadline,checked:by('Checked').checked};
    }
   }else if(by('Cat')){
    op='write';const t=by('Title').value.trim(),n=money('N',99),price=money('Yen'),paid=money('Paid'),date=by('Due').value;
    const all=price*n,ok=Number.isInteger(price)&&n>0&&all<=99999999;
    q('[data-b55="fill"]').disabled=!ok;
    if(!ok)err='単価は0円以上の整数、数量は1〜99、明細計は99,999,999円までです。';
    else if(!Number.isInteger(paid)||paid>all)err='支払済み計は0〜'+yen(all)+'の整数です。';
    else if(!by('Due').validity.valid||!feeDate55(date))err='支払期限の日付を見直してください。';
    else if(!t||t.length>42)err='明細名を42文字以内で入力してください。';
    else if(p.rows.some((v,i)=>i!==editing&&norm42(v.t)===norm42(t)))err='同名の明細があります。往路・復路などで区別してください。';
    else{
     value='明細計 '+yen(all)+' ・ 支払残 '+yen(all-paid)+' ／ '+balance(p.cap,total+all-(editing>=0?total55(p.rows[editing]):0));
     next={k:+by('Cat').value,t,n,yen:price,paid,date};
    }
   }else{
    op='include';const choices=candidates(),a=[...work.querySelectorAll('[data-from55]:checked')].map(c=>choices[+c.dataset.from55]);
    if(!a.length)err='追加する費目を選びます。';
    else if(a.length+p.rows.length>40)err='1大会40件まで登録できます。';
    else{
     const seen=new Set(p.rows.map(z=>norm42(z.t)));
     for(const z of a){const name=z.t;let n=2;while(seen.has(norm42(z.t)))z.t=name+' '+n++;seen.add(norm42(z.t))}
     next=a;value=a.length+'件の明細を追加　'+yen(sum(a,total55));
    }
   }
   calc.textContent=err||value;calc.classList.toggle('bad55',!!err);q('[data-b55="'+op+'"]').disabled=!!err;
   return err?null:next;
  }
  work.oninput=work.onchange=()=>{notify('');preview()};
  host.onchange=ev=>{
   const z=ev.target,i=+z.value;
   if(z===by('Pick')){show(i);return}
   if(z===by('Filter'))scoped=i;
   if(z===by('Group'))category=i;
   if(z===by('Range')){range=i;count=12}
   paint();
  };
  panel.onclick=ev=>{
   const t=ev.target.closest('[data-b55]');if(!t||t.disabled)return;
   const [op,v,u]=t.dataset.b55.split(':'),j=+v,k=+u,x=current(),p=model(x),rows=p.rows.slice();
   if(op==='cancel'){dirty=false;paint();top();return}
   if(op==='copy'){by('Due').value=x.deadline;preview();return}
   if(op==='fill'){by('Paid').value=money('Yen')*money('N');preview();return}
   if(op==='apply'){
    const a=preview();if(!a)return;
    const done=checks.map((_,n)=>n===1?a.checked:!!x.done[n]);
    submit({cap:a.cap,rows},'予算と申込締切を保存しました。',{deadline:a.deadline,done});return
   }
   if(op==='write'||op==='include'||op==='remove'){
    if(op==='remove'){
     if(editing<0||!confirm('「'+rows[editing].t+'」の明細と支払済みの記録を削除しますか？'))return;
     rows.splice(editing,1);
    }else{
     const data=preview();if(!data)return;
     if(op==='include')rows.push(...data);else if(editing<0)rows.push(data);else rows[editing]=data;
    }
    category=scoped=0;submit({...p,rows},op==='remove'?'明細を削除しました。':'明細を保存しました。');return
   }
   if(busy())return;
   if(op==='due'||op==='event'){listMode=op==='due';count=12;paint();top();return}
   if(op==='more'){const open=by('NoDate')?.open;count+=12;paint();if(open&&by('NoDate'))by('NoDate').open=true;return}
   if(op==='focus'){show(j);if(k<0)setup();else editRow(k);return}
   if(op==='profile'){desk42.open(pos(),2);return}
   if(op==='setup'){setup();return}
   if(op==='import'){importRows();return}
   if(op==='new'||op==='edit'){editRow(op==='new'?-1:j);return}
   if(op==='settle'&&rows[j]){
    if(!confirm('「'+rows[j].t+'」の残り '+yen(due55(rows[j]))+' を支払済みとして記録しますか？ 決済は行いません。'))return;
    rows[j]={...rows[j],paid:total55(rows[j])};submit({...p,rows},'支払済みのメモを更新しました。');return
   }
   if(op==='undo'&&backup&&backup===undo&&beforeKey===ref){
    if(edit>=0)return notify('大会の編集を先に終えてください。',true);
    if(!save(backup,'直前の変更を戻しました。',false))notify(e('Out').textContent,true);
   }
  };
  return {busy,show,paint};
 })();
 const scores60=(()=>{
  const panel=q('#result60'),f=id=>q('#sc60'+id),home=f('Home'),work=f('Work'),out=f('Msg');
  const key=x=>x.date+'|'+x.n;
  const index=()=>state.items.findIndex(x=>key(x)===ref);
  const now=()=>state.items[index()];
  const rows=x=>x?.score60||[];
  const b=(k,t,style='')=>`<button type="button" data-sc60="${k}" class="${style}">${esc(t)}</button>`;
  const options=(arr,v)=>arr.map(([j,t])=>`<option value="${j}" ${v===j?'selected':''}>${esc(t)}</option>`).join('');
  const select=(id,title,a,v)=>`<label>${title}<select id="sc60${id}">${options(a,v)}</select></label>`;
  const text=(id,title,val,max,placeholder='')=>`<label>${title}<input id="sc60${id}" maxlength="${max}" value="${esc(val)}" placeholder="${esc(placeholder)}" autocomplete="off"></label>`;
  const area=(id,title,v,max)=>`<label>${title}<textarea id="sc60${id}" rows="2" maxlength="${max}">${esc(v)}</textarea></label>`;
  const num=(id,title,v)=>`<label>${title}<input id="sc60${id}" inputmode="numeric" maxlength="4" placeholder="—" value="${v??''}"></label>`;
  const indexed=a=>a.map((t,i)=>[i,t]);
  const names=(x,i)=>[i,x.date+'　'+x.n];
  const label=z=>z.rank?z.rank+'位':states60[z.status];
  const total=z=>z.size?z.size+'人中':z.rank?'人数未入力':'';
  const card=(x,z,tag)=>`<div class="tile60"><small>${tag}　${x.date}</small><b>${esc(x.n)}</b><strong>${label(z)}</strong><small>${total(z)}</small></div>`;
  const stack=(field,title,a,b)=>a[field]||b[field]?`<section><b>${title}</b><div class="pair60"><p>${esc(a[field]||'—')}</p><p>${esc(b[field]||'—')}</p></div></section>`:'';
  const top=()=>panel.scrollIntoView({block:'start'});
  let ref='',dirty=false,mode='list',pos=-1,past=-1,undo=null,view=0;
  function say(t,bad=false){
   out.textContent=t;out.classList.toggle('error60',bad);
   if(bad){panel.open=true;out.scrollIntoView({block:'center'})}
  }
  function busy(){
   if(!dirty)return false;
   say('部門の入力を保存またはキャンセルしてください。',true);return true;
  }
  function show(i){
   if(!state.items[i]||busy())return;
   ref=key(state.items[i]);mode='list';view=0;panel.open=true;paint();top();
  }
  function all(){
   return state.items.flatMap((x,i)=>rows(x).map((z,j)=>({x,i,z,j}))).sort((a,b)=>b.x.date.localeCompare(a.x.date));
  }
  function paint(){
   if(dirty)return;
   panel.hidden=!state.items.length;
   if(panel.hidden){panel.open=false;ref='';return}
   const a=all(),waiting=a.filter(r=>r.z.status===1);
   const first=state.items.filter(x=>day(x.date)<=today()).sort((a,b)=>b.date.localeCompare(a.date))[0]||first49(state);
   if(!now()){ref=key(first);mode='list'}
   const x=now(),p=profile42(x),r=rows(x);
   f('Brief').textContent=waiting.length?'結果待ち '+waiting.length+'部門 ・ 全大会':a.length?a.length+'部門を記録 ・ 同じ部門の前回と比較':'順位・手応え・次の大会に残すこと';
   if(panel.dataset.pending){delete panel.dataset.pending;panel.open=true;requestAnimationFrame(()=>{if(panel.isConnected&&panel.open)top()})}
   say('');work.hidden=true;work.replaceChildren();home.hidden=false;
   const tabs=`<div class="pair60 tabs60">${b('event','大会別')+b('pending','結果待ち '+waiting.length)}</div>`;
   const tools=`<small>自分で入力した記録です。部門別の内容はこの端末だけに残り、大会候補の書き出しには入りません。</small>${backup&&backup===undo?b('undo','直前の保存を戻す','wide60'):''}`;
   const entry=(z,j)=>{
    const seen=a.filter(v=>v.x.date<x.date&&norm42(v.z.kind)===norm42(z.kind)).length;
    return `<article><small>${z.focus?themes60[z.focus]:'部門 '+(j+1)}</small><b>${esc(z.kind)}</b>
     <div class="value60"><strong>${label(z)}</strong><span>${total(z)}</span></div>
     ${z.goal?'<p>目標　'+esc(z.goal)+'</p>':''}${z.good?'<p>良かった点　'+esc(z.good)+'</p>':''}
     ${z.note?'<details><summary>講評・手応え</summary><p>'+esc(z.note)+'</p></details>':''}
     ${z.next?'<p class="next60">次に　'+esc(z.next)+'</p>':''}
     <div class="pair60">${b('edit:'+j,'記録を直す')+b('compare:'+j,seen?'過去 '+seen+'件と比較':'次回へつなぐ')}</div></article>`;
   };
   home.innerHTML=tabs+(view?
    waiting.map(({x,i,z,j})=>`<article><small>${x.date}　${esc(x.n)}</small><b>${esc(z.kind)}</b>${b('resolve:'+i+':'+j,'結果を入力','wide60')}</article>`).join('')||'<p>結果待ちの部門はありません。</p>':
    select('Event','大会を選ぶ',state.items.map(names),index())+
    (p.result||p.next?`<details><summary>大会全体のメモを読む</summary><p>${esc(p.result)}</p><p>${esc(p.next)}</p></details>`:'')+
    (r.length<12?b('add','＋ 部門を記録','main60'):'<small>12部門まで記録済み</small>')+
    (r.length?r.map(entry).join(''):'<p>複数部門に出たら、一部門ずつ残せます。クラス名をそろえると過去の記録と並べられます。</p>'))+tools;
   home.querySelectorAll('.tabs60 button').forEach((node,i)=>node.setAttribute('aria-pressed',String(view===i)));
  }
  const scrollWork=()=>{work.hidden=false;home.hidden=true;say('');panel.open=true;top()};
  function apply(items,msg){
   if(edit>=0)return say('大会名や出場日の編集を先に終えてください。',true);
   const was=dirty,old=undo;
   dirty=false;undo=state;
   if(!save({...state,items},msg)){dirty=was;undo=old;say(e('Out').textContent,true);return}
   mode='list';say(msg);top();
  }
  function form(j){
   const x=now(),saved=rows(x)[j],p=profile42(x);
   pos=j;mode='edit';
   const future=x.date>iso(today()),z=saved||{kind:!rows(x).length?p.division:'',goal:'',status:future?0:1,rank:null,size:null,focus:0,good:'',note:'',next:''};
   const states=indexed(states60).filter(([id])=>!future||id===0||id===4||id===z.status);
   work.innerHTML=`<b>${esc(x.n)}</b><small>${x.date}　${j>=0?'記録の編集':'部門の追加'}</small>
    ${text('Kind','部門・クラス名',z.kind,48,'例　メンズフィジーク 初出場')}
    <div id="sc60Suggest"></div>
    ${select('Status','結果の状態',states,z.status)}
    <div class="pair60" id="sc60Numbers">${num('Rank','順位',z.rank)+num('Size','人数（任意）',z.size)}</div>
    <small id="sc60Preview"></small>
    ${text('Goal','この部門での目標',z.goal,60)}
    <div id="sc60Review">${area('Good','良かった点',z.good,100)+area('Note','講評・手応え',z.note,120)}</div>
    ${select('Focus','次に見直すところ',indexed(themes60),z.focus)+text('Next','次にやること',z.next,60,'例　正面から横への切り替えを撮る')}
    <small>順位や講評は本人の手入力です。氏名や連絡先などは書き込まないでください。</small>
    ${b('save','この部門を保存','main60')+b('cancel','キャンセル','wide60')+(saved?b('delete','この部門だけ削除','danger60'):'')}`;
   const history=[...new Map(all().filter(v=>v.x.date<x.date&&!rows(x).some(r=>norm42(r.kind)===norm42(v.z.kind))).map(v=>[norm42(v.z.kind),v.z.kind])).values()];
   if(history.length)f('Suggest').innerHTML=select('Prior','過去の部門名から選ぶ',[[-1,'名前だけを使う'],...indexed(history)],-1);
   if(history.length)f('Prior').onchange=()=>{
    const n=history[+f('Prior').value];if(n){f('Kind').value=n;dirty=true;preview()}f('Prior').value='-1';
   };
   scrollWork();preview();
  }
  function preview(){
   const number=k=>{
    const s=f(k).value.normalize('NFKC').trim();
    return !s?null:/^\d{1,4}$/.test(s)&&+s>0?+s:NaN;
   };
   const val=id=>f(id).value.trim();
   const status=+val('Status'),ranked=status===2,active=status>0&&status<4;
   f('Numbers').hidden=!active;f('Rank').parentElement.hidden=!ranked;
   const z={kind:val('Kind'),status,rank:ranked?number('Rank'):null,size:active?number('Size'):null,goal:val('Goal'),good:val('Good'),note:val('Note'),focus:+val('Focus'),next:val('Next')};
   const issue=!norm42(z.kind)?'部門名を入力してください。':
    rows(now()).some((a,k)=>k!==pos&&norm42(a.kind)===norm42(z.kind))?'同じ大会に同名の部門があります。別のクラスなら名前に追加してください。':
    ranked&&!z.rank?'順位は1〜9999位で入力してください。':
    Number.isNaN(z.size)?'人数は1〜9999人で入力してください。':
    z.size&&z.rank>z.size?'順位が人数を超えています。':
    !valid60([z])?'入力内容を確認してください。':'';
   const hint=issue||(z.rank?(z.size?z.size+'人中 ':'')+label(z):z.status===0?'出場後に結果を追加できます。':'順位は記録しません。');
   f('Preview').textContent=hint;
   f('Preview').classList.toggle('error60',!!issue);
   work.querySelector('[data-sc60=save]').disabled=!!issue;
   return issue?null:z;
  }
  function write(drop){
   const x=now(),items=state.items.slice(),next=rows(x).slice(),y={...x};
   if(drop){
    if(pos<0||!next[pos]||!confirm('「'+next[pos].kind+'」の部門記録だけを消しますか？'))return;
    next.splice(pos,1);
   }else{
    const z=preview();if(!z)return;
    const old=next[pos];
    if(old&&(old.rank&&!z.rank||old.size&&!z.size)&&!confirm('この変更で入力済みの順位または人数が空欄になります。保存しますか？'))return;
    if(pos<0)next.push(z);else next[pos]=z;
   }
   if(!valid60(next))return say('部門名と入力件数を確認してください。',true);
   if(next.length)y.score60=next;else delete y.score60;
   items[index()]=y;
   apply(items,drop?'この部門を削除しました。':'部門の記録を保存しました。');
  }
  function compare(j,previous=-1){
   const x=now(),z=rows(x)[j];
   if(!z)return;
   mode='compare';pos=j;
   const matches=all().filter(v=>v.x.date<x.date&&norm42(v.z.kind)===norm42(z.kind));
   const t=matches.find(v=>v.i===previous)||matches[0];past=t?.i??-1;
   let detail='';
   if(t){
    const y=t.x,p=t.z,diff=p.rank&&z.rank?p.rank-z.rank:null;
    const delta=diff===null?'両方の順位が分かると差を表示します。':!diff?'同じ順位でした。':diff>0?'順位は '+diff+' つ上がりました。':'順位は '+(-diff)+' つ下がりました。';
    const note=!p.size||!z.size?'人数不明の記録があります。':p.size!==z.size?'参加人数が異なります。':'参加人数は同じです。';
    detail=select('Past','比較する以前の大会',matches.map(v=>names(v.x,v.i)),past)+
     `<div class="pair60 values60">${card(y,p,'以前')+card(x,z,'今回')}</div>
      <p class="delta60">${delta}<small>${note}審査や出場者の違いは反映していません。</small></p>
      <div class="compare60">${stack('goal','目標',p,z)+stack('good','良かった点',p,z)+stack('note','講評・手応え',p,z)+stack('next','次にやること',p,z)}</div>`;
    if(z.focus&&p.focus===z.focus)detail+='<p class="next60">両方で見直したいところ　'+themes60[z.focus]+'</p>';
    if(matches.length>1)detail+=`<details><summary>同じ部門の履歴を見る</summary>${matches.map(v=>b('prior:'+v.i,v.x.date+'　'+v.x.n+'　'+label(v.z),'wide60')).join('')}</details>`;
   }else detail=card(x,z,'今回')+'<small>同じ部門名で過去の大会を記録すると、目標と結果を並べられます。</small>'+(z.next?'<p class="next60">次に　'+esc(z.next)+'</p>':'');
   work.innerHTML=`<div class="bar60"><b>${esc(z.kind)}</b>${b('back','一覧に戻る')}</div>${detail}
    ${b('pass','次の大会の準備へ','main60')+b('edit:'+j,'記録を直す','wide60')}`;
   if(t)f('Past').onchange=()=>compare(pos,+f('Past').value);
   scrollWork();
  }
  function carry(){
   const x=now(),z=rows(x)[pos],upcoming=state.items.map(names).filter(([i])=>state.items[i].date>x.date&&day(state.items[i].date)>=today()).sort((a,b)=>a[1].localeCompare(b[1]));
   if(!upcoming.length){say('次の出場日を大会候補に追加すると、準備を引き継げます。',true);return}
   mode='carry';
   work.innerHTML=`<b>次の大会の準備へ</b><p>${esc(x.n+' ・ '+z.kind)}</p>
    ${select('Dest','追加先',upcoming,upcoming[0][0])}
    ${text('Task','準備の内容',z.next,60,'準備項目を1つ入力')}
    ${select('Cat','分類',indexed(categories42),z.focus===6?2:3)}
    ${num('Days','出場日の何日前まで（任意）',null)}
    <div id="sc60Due"></div><small>上の1項目だけを未完了の準備に加えます。追加した項目は候補のバックアップに含まれます。元の順位や講評は転記しません。</small>
    ${b('copy','準備に追加','main60')+b('cancel','キャンセル','wide60')}`;
   scrollWork();previewCarry();
  }
  function previewCarry(){
   const i=+f('Dest').value,x=state.items[i],p=profile42(x),t=f('Task').value.trim(),v=f('Days').value.normalize('NFKC').trim();
   const before=!v?null:/^\d{1,3}$/.test(v)?+v:NaN;
   const issue=!norm42(t)||t.length>60?'準備の内容を入力してください。':p.list.length>=30?'この大会の個別準備は30件に達しました。':
    p.list.some(a=>norm42(a.t)===norm42(t))?'同じ準備が追加先にあります。':
    before!==null&&!whole42(before,365)?'期限は0〜365日前か空欄で指定します。':'';
   const due=day(x.date)-before;
   f('Due').textContent=issue||(before===null?'期限を決めずに追加':'期限　'+iso(due)+(due<today()?'　すでに過ぎています':''));
   f('Due').classList.toggle('error60',!!issue);
   work.querySelector('[data-sc60=copy]').disabled=!!issue;
   return issue?null:{i,x,p,item:{t,k:+f('Cat').value,before,ok:false}};
  }
  panel.oninput=ev=>{
   if(!work.contains(ev.target))return;
   if(mode==='edit'){dirty=true;preview()}
   if(mode==='carry'){dirty=true;previewCarry()}
  };
  panel.onchange=ev=>{
   if(ev.target===f('Event')){
    if(busy()){ev.target.value=index();return}
    show(+ev.target.value);return;
   }
   if(work.contains(ev.target)&&['edit','carry'].includes(mode))panel.oninput(ev);
  };
  panel.addEventListener('click',ev=>{
   const node=ev.target.closest('[data-sc60]');if(!node||node.disabled)return;
   const [op,a,c]=node.dataset.sc60.split(':'),i=+a;
   if(op==='save'||op==='delete'){write(op==='delete');return}
   if(op==='copy'){
    const data=previewCarry();if(!data)return;
    const {x,p,item,i}=data,items=state.items.slice(),prep42={...p,list:[...p.list,item]};
    if(!good42(prep42,x.date))return say('準備の内容を確認してください。',true);
    items[i]={...x,prep42};apply(items,x.n+' の準備に追加しました。');return;
   }
   if(op==='cancel'||op==='back'){
    if(dirty&&!confirm('この画面の未保存の入力を破棄しますか？'))return;
    dirty=false;
    if(mode==='carry'){compare(pos,past);return}
    mode='list';paint();top();return;
   }
   if(busy())return;
   if(op==='event'||op==='pending'){view=op==='event'?0:1;paint();top();return}
   if(op==='undo'&&backup&&backup===undo){
    if(save(backup,'変更を戻しました。',false)){say('変更を戻しました。');top()}else say(e('Out').textContent,true);
    return;
   }
   if(op==='resolve'){ref=key(state.items[i]);view=0;form(+c);return}
   if(op==='edit'||op==='add'){form(op==='add'?-1:i);return}
   if(op==='compare'){compare(i);return}
   if(op==='prior'){compare(pos,i);return}
   if(op==='pass')carry();
  });
  return {paint,busy,show};
 })();
 function goals(){
  desk42.paint();kit52.paint();fund55.paint();scores60.paint();
  tasks38();run49.paint();
  const {active,items}=state;
  q('#find49').hidden=!items.length;
  if(items.length){
   lookup.before(practice49,q('#backup49'));
  }else{
   root.append(practice49,q('#backup49'));
  }
  q('#r34Saved').hidden=!items.length;
  e('Download').disabled=!items.length;e('Undo').hidden=!backup;
  const s=e('Sort').value;
  const display=items.map((x,i)=>({x,i})).filter(({x})=>s==='future'?day(x.date)>=today():s==='left'?totals42(x).left>0:true);
  if(s)display.sort((a,b)=>(s==='limit'?(a.x.deadline||'9999').localeCompare(b.x.deadline||'9999'):0)||a.x.date.localeCompare(b.x.date));
  e('Goals').innerHTML=display.map(({x,i})=>{
   const main=active&&!i;
   return `<article class="${main?'r31main':''}"><div class="r31when">${main?'ホーム目標':'候補'}　${distance(day(x.date))}</div>
    <b>${esc(x.n)}</b><p>${pretty(day(x.date))}</p>${organizer(x.source)}
    ${items.some((v,j)=>i!==j&&v.date===x.date)?'<p class="r34conflict">同じ日に別の候補があります。</p>':''}
    ${x.deadline?'<p class="r34deadline">申込締切 '+x.deadline+' ・ '+(x.done[1]?'確認済み':day(x.deadline)<today()?'期日を過ぎています':distance(day(x.deadline)))+'</p>':''}
    ${x.deadline&&!x.done[1]?button('due38:'+i,'申込締切のカレンダー用 .ics'):''}
    ${button('desk42:'+i,'個別の準備・費用　'+totals42(x).done+' / '+totals42(x).total,'s42jump')}
    <div class="pair49">${button('board49:'+i,'当日ボード'+(x.run49?.length?' ・ '+x.run49.length+'件':''))}${board38(x,i)}</div>
    ${x.memo?'<p class="r34memo">'+esc(x.memo)+'</p>':''}
    <div class="r31row">${main?button('unset','候補に戻す'):button('use:'+i,'ホーム目標に','main')}${button('ics:'+i,'カレンダー用 .ics')}</div>
    ${main?'<button type="button" class="btn main" data-tools="story" data-s31="contest" data-m32="1">大会までの日数をストーリーに</button>':''}
    <details><summary>準備チェック ${x.done.filter(Boolean).length} / ${checks.length}・編集</summary>
    ${checks.map((v,j)=>'<label class="r31check"><input type="checkbox" data-stg-check="'+i+':'+j+'" '+(x.done[j]?'checked':'')+'>'+v+'</label>').join('')}
    <div class="r31row">${button('edit:'+i,'名前・日付を編集')}${button('del:'+i,'削除')}</div></details></article>`;
  }).join('')||(items.length?'<p>条件に合う候補はありません。</p>':'<p class="guide49">掲載日程から探すか、出場日を自分で入力して準備を始めましょう。</p>');
  for(const node of body.querySelectorAll("[data-ag38]")){
   const x=state.items[+node.dataset.ag38],temp=pending38.get(agKey(x));
   if(temp){node.querySelectorAll("input").forEach((el,k)=>el.value=temp[k]);node.open=true}
   agShow(node);
  }
 }
 function save(next,msg,remember=true){
  if(scores60.busy()){notice('部門の入力を保存またはキャンセルしてください。');return false}
  if(fund55.busy()){notice('遠征予算の入力を保存またはキャンセルしてください。');return false}
  if(kit52.busy()){notice('持ち物の入力を保存またはキャンセルしてください。');return false}
  if(run49.busy()){notice('当日ボードの編集を先に終えてください。');return false}
  if(desk42.busy()){notice('準備画面の変更を保存またはキャンセルしてください。');return false}
  if(snapshot()!==original){notice('ほかの画面で大会の変更がありました。開き直してください。');return false}
  if(original!==null){
   try{const obj=JSON.parse(original);if(!obj||!Array.isArray(obj.entries)&&!valid(obj.date)||Array.isArray(obj.entries)&&obj.entries.some(x=>!x||!valid(x.date)||typeof x.n!=='string'||!good42(x.prep42,x.date)||!ok49(x.run49)||!ok52(x.kit52)||!ok55(x.fund55)||!valid60(x.score60)||x.agenda!=null&&!agendaOK(x.agenda)))throw Error()}
   catch{notice('既存の大会記録を読めないため、上書きしません。');return false}
  }
  next={...next,items:next.items.map(x=>({...x,done:checks.map((_,i)=>!!x.done?.[i])}))};
  const m=next.active&&next.items[0];
  if(!keep(KEY,{n:m?m.n:'',date:m?m.date:'',entries:next.items})){notice('保存できません。端末の空き容量を確認してください。');return false}
  backup=remember?state:null;original=snapshot();
  state=next;goals();notice(msg);
  document.querySelectorAll('[data-stage31-pill]').forEach(x=>{x.outerHTML=pill()});
  document.querySelectorAll('.race31form').forEach(x=>{
   const holder=document.createElement('div');holder.innerHTML=form();
   const nextForm=holder.firstElementChild;nextForm.open=x.open;
   const previous=x.querySelector('select').selectedOptions[0]?.textContent;
   const match=[...nextForm.querySelectorAll('option')].find(o=>o.textContent===previous);
   if(match)match.selected=true;
   x.replaceWith(nextForm);
  });
  document.querySelectorAll('.race31banner[data-stg-date]').forEach(x=>{x.outerHTML=banner({d:Number(x.dataset.stgDate)})});
  if(typeof drawToday==='function')drawToday();
  if(typeof brief38!=='undefined')brief38.refresh();
  const summary38=document.getElementById('bc32Stage');
  if(summary38&&mpUnlocked())summary38.innerHTML=composition32.stage(prepOf());
  hero49();
  return true;
 }
 function add(item,asMain,index=-1){
  const items=state.items.slice();
  let i=items.findIndex(x=>x.n===item.n&&x.date===item.date);
  if(i>=0&&index!==i&&(!asMain||index!==-1))return '同じ大会と出場日が保存されています。';
  if(index>=0){
   items[index]=item;
  }else if(asMain){
   if(i>=0)item=items.splice(i,1)[0];
   items.unshift(item);
  }else items.push(item);
  if(!save({active:asMain||state.active,items},asMain?'ホーム目標を更新しました。':'保存しました。'))return '保存できませんでした。';
  return '';
 }
 function clear(){
  edit=-1;e('Name').value=e('Date').value=e('Due').value=e('Memo').value='';e('Add').open=false;
  q('[data-stg="write"]').textContent='候補に保存';
 }
 function filters(){limit=10;list()}
 e('Q').oninput=e('Org').onchange=e('Month').onchange=e('From').onchange=e('To').onchange=e('Week').onchange=filters;
 e('Sort').onchange=goals;
 e('Undo').onclick=()=>{
   if(edit>=0)return notice('編集中の変更を保存またはキャンセルしてください。');
   if(backup)save(backup,'変更を取り消しました。',false);
 };

 const schema='mp-stage-backup-v1';
 const pack=x=>({...data42(x),n:x.n,date:x.date,...(agendaOK(x.agenda)?{agenda:x.agenda}:{}),source:x.source||'',memo:x.memo||'',deadline:x.deadline||'',done:checks.map((_,i)=>!!x.done[i])});
 e('Download').onclick=()=>{
  if(!state.items.length)return;
  if(state.items.length>1000){e('Import').textContent='候補の数が上限の1,000件を超えています。';return}
  const blob=new Blob([JSON.stringify({schema,entries:state.items.map(pack),active:!!state.active})],{type:'application/json'});
  if(blob.size>1024*1024){e('Import').textContent='候補の容量が1MBを超えています。';return}
  const a=document.createElement('a');a.download='competition-'+iso(today())+'.json';a.href=URL.createObjectURL(blob);
  try{a.click();e('Import').textContent='候補'+state.items.length+'件の保存を開始しました。'}finally{setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
 };
 let revision=0;
 e('File').onchange=async ev=>{
  const file=ev.target.files?.[0],token=++revision,box=e('Import');
  if(!file)return;
  ev.target.value='';box.textContent='確認しています…';
  if(file.size>1024*1024||!/\.json$/i.test(file.name)){box.textContent='1MB以下のJSONを選択してください。';return}
  try{
   const obj=JSON.parse(await file.text());
   if(!body.isConnected||revision!==token)return;
   if(obj?.schema!==schema||!Array.isArray(obj.entries)||!obj.entries.length||obj.entries.length>1000)throw Error('このアプリの大会用ファイルを選んでください（1〜1,000件）。');
   const id=x=>x.date+'|'+x.n,known=new Set(state.items.map(id)),fresh=[],seen=new Set(),before=original;
   for(const x of obj.entries){
    if(!x||!good42(x.prep42,x.date)||x.agenda!=null&&!agendaOK(x.agenda)||typeof x.n!=='string'||!x.n.trim()||x.n.length>100||!valid(x.date)||x.date<'1900-01-01'||x.date>'9998-12-31'||typeof x.memo!=='string'||x.memo.length>200||!(x.deadline===''||valid(x.deadline)&&x.deadline<=x.date)||!(x.source===''||Object.hasOwn(refs,x.source))||!Array.isArray(x.done)||x.done.length!==checks.length||x.done.some(v=>typeof v!=='boolean'))throw Error('候補の項目を確認してください。取り込みを中止しました。');
    if(!known.has(id(x))&&!seen.has(id(x)))fresh.push(pack(x));seen.add(id(x));
   }
   const title='追加候補 '+fresh.length+'件。重複 '+(obj.entries.length-fresh.length)+'件は除外。既存のホーム目標は変更しません。';
   box.textContent=title;if(!fresh.length)return;
   const possible=!state.active&&obj.active===true&&fresh.some(x=>id(x)===id(obj.entries[0]));
   box.innerHTML=esc(title)+'<ul>'+fresh.map(x=>'<li>'+esc(x.date+' '+x.n)+'</li>').join('')+'</ul>'+
    (possible?'<label><input type="checkbox" id="r34Main"> 元のホーム目標も復元する</label>':'')+
    '<button type="button" class="btn" id="r34Confirm">候補を取り込む</button>';
   q('#r34Confirm').onclick=()=>{
    if(token!==revision||before!==original||edit>=0){box.textContent='画面が変わりました。保存後にファイルを選び直してください。';return}
    const use=q('#r34Main')?.checked,items=state.items.concat(fresh);
    if(use)items.unshift(items.splice(state.items.length,1)[0]);
    if(save({items,active:!!(use||state.active)},'候補を取り込みました。'))box.textContent=fresh.length+'件を追加しました。';
    else box.textContent=e('Out').textContent;
   };
  }catch(err){if(revision===token&&body.isConnected)box.textContent=err instanceof SyntaxError?'JSONを読めません。ファイルを確認してください。':err.message}
 };


 body.addEventListener('change',ev=>{
   if(!ev.target.matches('[data-stg-check]'))return;
   const [i,j]=ev.target.dataset.stgCheck.split(':').map(Number);
   const items=state.items.slice();const done=items[i].done.slice();done[j]=ev.target.checked;
   items[i]={...items[i],done};
   if(save({items,active:state.active},'準備状況を更新しました。')){
    const b=q('[data-stg-check="'+i+':'+j+'"]');if(b){b.closest('details').open=true;b.focus({preventScroll:true})}
   }else ev.target.checked=!ev.target.checked;
 });
 body.addEventListener('click',ev=>{
   const b=ev.target.closest('[data-stg]');if(!b)return;
   const [k,idx]=b.dataset.stg.split(':'),i=+idx,items=state.items.slice();
   if(k==='board49'){run49.show(i);return}
   if(k==='desk42'){desk42.open(i);return}
   if(k==='finance55'){if(!desk42.busy())fund55.show(i);return}
   if(k==="jump38"){
    const n=b.dataset.stg.split(":")[2];
    if(!q('[data-stg-check="'+i+':'+n+'"]')){e("Sort").value="";goals()}
    const node=q('[data-stg-check="'+i+':'+n+'"]');
    if(node){node.closest('details').open=true;node.focus({preventScroll:true});node.scrollIntoView({block:"center"})}
    return;
   }
   if(k==="due38"&&items[i]?.deadline)return calendar({n:'申込締切　'+items[i].n,date:items[i].deadline});
   if(k==="restore38"){
    const node=b.closest("[data-ag38]"),x=items[i],values=agendaOK(x.agenda)?x.agenda:["",15,45,30];
    node.querySelectorAll("input").forEach((el,j)=>el.value=values[j]);
    pending38.delete(agKey(x));agShow(node);return;
   }
   if(k==="agenda"||k==="noagenda"){
    if(edit>=0)return notice("大会名や日程の編集中です。先に保存またはキャンセルしてください。");
    const old=items[i],id=agKey(old),draft=pending38.get(id),node=b.closest("[data-ag38]"),v=agRead(node);
    if(k==="agenda"&&!agendaOK(v))return agShow(node);
    if(k==="noagenda"&&!b.dataset.sure){b.dataset.sure='1';b.textContent='段取りを削除する';return}
    pending38.delete(id);
    items[i]={...old,agenda:k==="agenda"?v:null};
    if(!save({items,active:state.active},k==="agenda"?"段取りを保存しました。":"段取りを外しました。")){
     if(draft)pending38.set(id,draft);
     node.querySelector("[data-run38]").textContent=e("Out").textContent;
    }else{
     const current=q('[data-ag38="'+i+'"]');
     if(current){
      current.open=true;
      const ok=document.createElement('small');ok.textContent=e("Out").textContent;
      current.querySelector("[data-run38]").append(ok);
     }
    }
    return;
   }
   if(k==='reset'){e('Q').value=e('Org').value=e('Month').value=e('From').value=e('To').value=e('Week').value='';filters();return}
   if(k==='more'){limit+=10;list();return}
   if(k==='cancel'){clear();return}
   if(k==='write'){
    const n=e('Name').value.trim(),date=e('Date').value;
    if(!n||!valid(date)||!e('Date').checkValidity()){notice('大会名と正しい出場日を入れてください。');return}
    const deadline=e('Due').value,memo=e('Memo').value.trim();
    if(deadline&&(!valid(deadline)||deadline>date||!e('Due').checkValidity())){notice('申込締切は大会当日以前の日付にしてください。');return}
    const old=edit>=0&&items[edit];
    if(old&&pending38.has(agKey(old))&&(date!==old.date||n!==old.n)){
     notice('段取りが未保存です。大会の編集をキャンセルして段取りを保存するか、変更を戻してください。');return;
    }
    if(old&&!good42(old.prep42,date)){notice('新しい出場日では記録目標の期間が足りません。先に準備画面で記録目標を調整してください。');return}
    if(old?.score60?.some(z=>z.status>0&&z.status<4)&&date!==old.date&&day(date)>today()){notice('結果がある大会を未来の日付に変更できません。部門の記録を確認してください。');return}
    if(old?.run49?.length&&date!==old.date&&!confirm('当日ボードの予定を同じ時刻のまま新しい出場日に移しますか？ 完了状態も残ります。'))return;
    const err=add({...(old?data42(old):{}),...local49(old),...local52(old),...local55(old),...local60(old),n,date,deadline,memo,source:old?.source||'',done:old?.done||[],agenda:old?.agenda||null},false,edit);
    if(err)notice(err);else clear();return;
   }
   if(k==='edit'){
    edit=i;e('Name').value=items[i].n;e('Date').value=items[i].date;e('Due').value=items[i].deadline||'';e('Memo').value=items[i].memo||'';
    e('Add').open=true;q('[data-stg="write"]').textContent='変更を保存';e('Add').scrollIntoView({block:'center'});return;
   }
   if(k==='ics'){calendar(items[i]);return}
   if(edit>=0){notice('編集中の変更を保存するかキャンセルしてください。');e('Add').scrollIntoView({block:'center'});return}
   if(k==='del'){
    if(!b.dataset.sure){b.dataset.sure='1';b.textContent=items[i].score60?.length?'部門別の結果や準備も削除':items[i].fund55?'遠征予算・明細などを含めて削除':items[i].kit52?.length?(items[i].run49?.length?'進行表・荷物も含めて削除':'荷物も含めて削除'):items[i].run49?.length?'進行表も含めて削除':'本当に削除';return}
    items.splice(i,1);save({items,active:state.active&&i!==0},'削除しました。');return;
   }
   if(k==='unset'){save({items,active:false},'候補に戻しました。');return}
   if(k==='use'){items.unshift(items.splice(i,1)[0]);save({items,active:true},'ホーム目標を更新しました。');return}
   if(k==='add'||k==='target'){
    const c=catalog[i],d=c.dates.length===1?c.start:+e('day'+i).value;
    const out=b.closest('article').querySelector('small');
    if(!c.dates.includes(d)){out.textContent='出場する日を選んでください。';return}
    const err=add({n:c.n,date:iso(d),source:c.k,done:[]},k==='target');
    out.textContent=err||(k==='target'?'ホーム目標にしました。':'候補に保存しました。');
    if(state.items.some(x=>x.n===c.n&&x.date===iso(d))){
     const jump=document.createElement('button');
     jump.type='button';jump.className='btn s42jump';jump.dataset.pick42='1';
     jump.textContent=iso(d).slice(5).replace('-','/')+' の準備・費用を開く ›';
     jump.onclick=()=>{
      const j=state.items.findIndex(x=>x.n===c.n&&x.date===iso(d));
      if(j<0){out.textContent='この日の候補が変更されました。日程を確認してください。';return}
      desk42.open(j);
     };
     out.append(jump);
    }
   }
 });
 goals();list();if(run49.direct&&!q('#stage49').hidden)q('#stage49').open=true;
}
function progress(){
 const {active,items}=read();
 if(!active||!items.length)return null;
 const {done,total}=totals42(items[0]);
 return {total,done,next:next42(items[0])};
}
return {open,pill,form,banner,chosen,progress,events38,deck49,bags52,budget55,results60};
})();
