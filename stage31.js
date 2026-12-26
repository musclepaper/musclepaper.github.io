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
function read(){
 const obj=load(KEY,null)||{};
 const items=Array.isArray(obj.entries)?obj.entries.filter(x=>x&&valid(x.date)&&typeof x.n==='string').map(x=>({
  n:x.n,date:x.date,agenda:agendaOK(x.agenda)?x.agenda:null,source:Object.hasOwn(refs,x.source)?x.source:'',done:checks.map((_,i)=>!!x.done?.[i]),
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
  return items.map((x,i)=>({date:x.date,n:x.n,active:active&&!i,done:x.done.filter(Boolean).length,total:checks.length,task:checks.find((v,j)=>!x.done[j])||"",deadline:x.done[1]?"":x.deadline||""}));
 }
function open(body){
 let state=read(),limit=10,edit=-1,backup=null;
 const snapshot=()=>{try{return localStorage.getItem(KEY)}catch{return null}};
 let original=snapshot();
 const q=s=>body.querySelector(s),e=(id)=>q('#r31'+id);
 body.innerHTML=`<div id="race31"><h2>ボディメイク大会</h2>${pose35.links(undefined,true)}<p>フィジークやボディビルなど、国内の大会を探せます。大会名と出場日を決めるとホームに表示されます。</p>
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
</style><div id="tasks38" hidden></div>
 <div id="r34Saved" hidden><label>保存した大会<select id="r31Sort"><option value="">保存順</option><option value="date">日付が近い順</option><option value="future">今日以降だけ</option><option value="left">準備が残る大会</option><option value="limit">申込締切が近い順</option></select></label></div>
 <div id="r31Goals"></div>
 <button type="button" class="chip" id="r31Undo" hidden>直前の変更を戻す</button>
 <details class="r34tools"><summary>大会候補のバックアップ・取り込み</summary>
 <small>個人メモ、チェック状況、保存した段取りを含むJSONです。画像・体組成は含みません。暗号化されないため、自分だけが開ける場所に保存してください。</small>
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
 <h3>2027年の大会を探す</h3>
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
 function goals(){
  tasks38();
  const {active,items}=state;
  q('#r34Saved').hidden=!items.length;
  e('Download').disabled=!items.length;e('Undo').hidden=!backup;
  const s=e('Sort').value;
  const display=items.map((x,i)=>({x,i})).filter(({x})=>s==='future'?day(x.date)>=today():s==='left'?checks.some((_,j)=>!x.done[j]):true);
  if(s)display.sort((a,b)=>(s==='limit'?(a.x.deadline||'9999').localeCompare(b.x.deadline||'9999'):0)||a.x.date.localeCompare(b.x.date));
  e('Goals').innerHTML=display.map(({x,i})=>{
   const main=active&&!i;
   return `<article class="${main?'r31main':''}"><div class="r31when">${main?'ホーム目標':'候補'}　${distance(day(x.date))}</div>
    <b>${esc(x.n)}</b><p>${pretty(day(x.date))}</p>${organizer(x.source)}
    ${items.some((v,j)=>i!==j&&v.date===x.date)?'<p class="r34conflict">同じ日に別の候補があります。</p>':''}
    ${x.deadline?'<p class="r34deadline">申込締切 '+x.deadline+' ・ '+(x.done[1]?'確認済み':day(x.deadline)<today()?'期日を過ぎています':distance(day(x.deadline)))+'</p>':''}
    ${x.deadline&&!x.done[1]?button('due38:'+i,'申込締切のカレンダー用 .ics'):''}
    ${board38(x,i)}
    ${x.memo?'<p class="r34memo">'+esc(x.memo)+'</p>':''}
    <div class="r31row">${main?button('unset','候補に戻す'):button('use:'+i,'ホーム目標に','main')}${button('ics:'+i,'カレンダー用 .ics')}</div>
    ${main?'<button type="button" class="btn main" data-tools="story" data-s31="contest" data-m32="1">大会までの日数をストーリーに</button>':''}
    <details><summary>準備チェック ${x.done.filter(Boolean).length} / ${checks.length}・編集</summary>
    ${checks.map((v,j)=>'<label class="r31check"><input type="checkbox" data-stg-check="'+i+':'+j+'" '+(x.done[j]?'checked':'')+'>'+v+'</label>').join('')}
    <div class="r31row">${button('edit:'+i,'名前・日付を編集')}${button('del:'+i,'削除')}</div></details></article>`;
  }).join('')||(items.length?'<p>条件に合う候補はありません。</p>':'<p>候補を保存して、一番目指したい大会をホーム目標にしましょう。</p>');
  for(const node of body.querySelectorAll("[data-ag38]")){
   const x=state.items[+node.dataset.ag38],temp=pending38.get(agKey(x));
   if(temp){node.querySelectorAll("input").forEach((el,k)=>el.value=temp[k]);node.open=true}
   agShow(node);
  }
 }
 function save(next,msg,remember=true){
  if(snapshot()!==original){notice('ほかの画面で大会の変更がありました。開き直してください。');return false}
  if(original!==null){
   try{const obj=JSON.parse(original);if(!obj||!Array.isArray(obj.entries)&&!valid(obj.date)||Array.isArray(obj.entries)&&obj.entries.some(x=>!x||!valid(x.date)||typeof x.n!=='string'||x.agenda!=null&&!agendaOK(x.agenda)))throw Error()}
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
 const pack=x=>({n:x.n,date:x.date,...(agendaOK(x.agenda)?{agenda:x.agenda}:{}),source:x.source||'',memo:x.memo||'',deadline:x.deadline||'',done:checks.map((_,i)=>!!x.done[i])});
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
    if(!x||x.agenda!=null&&!agendaOK(x.agenda)||typeof x.n!=='string'||!x.n.trim()||x.n.length>100||!valid(x.date)||x.date<'1900-01-01'||x.date>'9998-12-31'||typeof x.memo!=='string'||x.memo.length>200||!(x.deadline===''||valid(x.deadline)&&x.deadline<=x.date)||!(x.source===''||Object.hasOwn(refs,x.source))||!Array.isArray(x.done)||x.done.length!==checks.length||x.done.some(v=>typeof v!=='boolean'))throw Error('候補の項目を確認してください。取り込みを中止しました。');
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
    const err=add({n,date,deadline,memo,source:old?.source||'',done:old?.done||[],agenda:old?.agenda||null},false,edit);
    if(err)notice(err);else clear();return;
   }
   if(k==='edit'){
    edit=i;e('Name').value=items[i].n;e('Date').value=items[i].date;e('Due').value=items[i].deadline||'';e('Memo').value=items[i].memo||'';
    e('Add').open=true;q('[data-stg="write"]').textContent='変更を保存';e('Add').scrollIntoView({block:'center'});return;
   }
   if(k==='ics'){calendar(items[i]);return}
   if(edit>=0){notice('編集中の変更を保存するかキャンセルしてください。');e('Add').scrollIntoView({block:'center'});return}
   if(k==='del'){
    if(!b.dataset.sure){b.dataset.sure='1';b.textContent='本当に削除';return}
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
   }
 });
 goals();list();
}
function progress(){
 const {active,items}=read();
 if(!active||!items.length)return null;
 const left=checks.filter((v,i)=>!items[0].done[i]);
 return {total:checks.length,done:checks.length-left.length,next:left[0]||''};
}
return {open,pill,form,banner,chosen,progress,events38};
})();
