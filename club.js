const clubKey='mp-try24-v1';
function trialLeft(){
 const t=Number(load(clubKey,0)),age=Date.now()-t;
 return t>0&&age>=0?Math.max(0,86400000-age):0;
}
function trialNote(){
 if(mpDailyGate.memberNow())return '';
 if(trialLeft())return '<p>無料体験中・'+new Date(Date.now()+trialLeft()).toLocaleString('ja-JP')+'まで。相談は通常枠です。</p>';
 if(load(clubKey,0))return '<p>無料体験終了。記録はこの端末に残ります。</p>';
 return '<button class="btn main" data-try24>会員ツールを24時間無料で試す</button><p class="note">このブラウザで1回。登録・自動課金なし。相談は通常枠。</p>';
}
const series={
 gym:[
 ['胸と背中','ベンチプレス','シーテッドロウ','フェイスプル'],
 ['脚の基本','スクワット','レッグカール','カーフレイズ'],
 ['引く力','ラットプルダウン','ダンベルロウ','アームカール'],
 ['お尻ともも裏','ヒップスラスト','ルーマニアンデッドリフト','レッグカール'],
 ['押す力','ダンベルプレス','ショルダープレス','トライセプスプレスダウン'],
 ['全身の基本','レッグプレス','チェストプレス','ラットプルダウン'],
 ['片脚と姿勢','ブルガリアンスクワット','ワンハンドロウ','サイドレイズ'],
 ['マシン中心','チェストプレス','シーテッドロウ','レッグエクステンション'],
 ['肩まわり','ショルダープレス','リアレイズ','サイドレイズ'],
 ['ダンベル全身','ゴブレットスクワット','ダンベルプレス','ダンベルロウ']],
 swim:['リズム一定','後半を上げる','前半に集中','左右のバランス','キックから泳ぐ','かき数を整える','壁の後の姿勢','テンポの変化','泳ぎを切り替える','終盤の安定'],
 hyrox:[[0,4],[1,2],[3,6],[5,7],[0,1,2],[3,4,5],[5,6,7],[0,2,4,6],[1,3,5,7],[0,1,2,3,4,5,6,7]]
};
const shapes={
 gym:[['軽く確認',2,8,2],['回数を重視',2,12,2],['標準',3,8,2],['主種目を丁寧に',4,6,3],['ゆっくり戻す',2,10,2]],
 swim:['基本','反復','後半に変化','技術重視','余裕を残す'],
 hyrox:[['歩きで確認',100,1,.125],['短いラン',200,1,.25],['つなぎ重視',300,1,.3],['距離を延ばす',500,1,.5],['反復',200,2,.25]]
};
const clubMenuTitle=(sport,id)=>{
 const a=series[sport][Math.floor(id/5)],f=shapes[sport][id%5];
 return (sport==='swim'?a:sport==='gym'?a[0]:a.map(i=>HYS[i].n).join('・'))+' ／ '+(sport==='swim'?f:f[0]);
};
function menuSwim(m){
 const n=+m.variant||0,group=Math.floor(n/5),form=n%5;
 return {name:clubMenuTitle('swim',n),cue:['最後まで同じリズム','後半だけ少し速く','最初の数かきを丁寧に','左右への傾きをそろえる','最初はキック、次は泳ぐ','1本ずつかき数を比べる','壁をけった後は姿勢を整えてすぐ浮く','1本おきにテンポを変える','好きな泳ぎと交互に','最後まで同じフォーム'][group],group,form};
}
function seriesCard(sport){
 const v=+(sport==='swim'?swGet().variant:load('mp-series-'+sport,0)),id=Number.isInteger(v)&&v>=0&&v<50?v:0;
 const a=series[sport][Math.floor(id/5)],f=shapes[sport][id%5];
 const sets=sport==='gym'?a.slice(1).map((x,j)=>[x,j?Math.min(3,f[1]):f[1],f[2],f[3]]):[];
 const body=sport==='gym'?'<ol>'+sets.map(([n,c,r])=>'<li>'+n+'　'+c+'セット × '+r+'回</li>').join('')+'</ol><p>休み '+f[3]+'分。余力を残せる重さで。始める前に軽い準備運動を。</p><button class="btn" data-lift="'+id+'">記録を開始</button>':sport==='hyrox'?'<p>準備運動の後、各種目の前に'+f[1]+'m'+(id%5?'ラン':'歩く')+'。全体を'+f[2]+'周。重さは軽めから、必要なだけ休憩。</p><ol>'+a.map(i=>'<li>'+HYS[i].n+'　'+Math.max(1,Math.round(HYS[i].q*f[3]))+HYS[i].u+'</li>').join('')+'</ol><a class="link" href="#hyst">動きを確認</a>':'<p>下のメニューと計時に反映されます。</p>';
 return `<div class="play library" data-library="${sport}"><small>練習ライブラリ　${id+1} / 50</small><h2>${clubMenuTitle(sport,id)}</h2><div class="btns"><button class="chip" data-turn="-1">前の案</button><button class="chip" data-turn="1">次の案</button><button class="chip" data-turn="5">狙いを変える</button></div><select aria-label="50案から選択" data-series style="width:100%;min-height:44px;margin:10px 0;font-size:16px">${Array.from({length:50},(_,j)=>'<option value="'+j+'" '+(j===id?'selected':'')+'>'+(j+1)+' '+clubMenuTitle(sport,j)+'</option>').join('')}</select>${body}<button class="link" data-week="${sport}">記録から明日と1週間を組む</button></div>`;
}
function chooseSeries(card,id){
 if(!mpUnlocked()||!Number.isInteger(id)||id<0||id>49)return;
 const sport=card.dataset.library;
 if(sport==='swim'){swKeep({...swGet(),variant:String(id)});swDraw()}
 else {keep('mp-series-'+sport,id);card.outerHTML=seriesCard(sport)}
}
function progressChart(x){
 const groups=new Map();
 for(const e of x.tm){
  const k=e.slice(1,4).join('-');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(e)
 }
 return [...groups.values()].map(g=>{
   const data=g.slice().sort((a,b)=>a[0]-b[0]).slice(-20),[d,s,m,c]=data[0],last=data.at(-1),label=m+'m '+SWST[s]+'・'+c+'mプール';
   if(data.length<2)return '<p>'+label+'　あと1件でグラフを表示</p>';
   const t=data.map(r=>r[4]),lo=Math.min(...t),hi=Math.max(...t),delta=last[4]-t[0];
   const pts=t.map((v,i)=>[12+276*i/(t.length-1),hi===lo?46:12+68*(v-lo)/(hi-lo)]);
   return `<div class="play"><b>${label}</b><p>${dstr(d)} → ${dstr(last[0])}　${t.length}件</p><svg viewBox="0 0 300 94" role="img" aria-label="タイムの推移。上ほど速い" width="100%"><path d="M12 12H288M12 46H288M12 80H288" stroke="#aabcca" opacity=".45"/><polyline fill="none" stroke="#079985" stroke-width="3" points="${pts.map(p=>p.join(',')).join(' ')}"/>${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#079985"/>`).join('')}</svg><p>${swT(t[0])} → ${swT(last[4])}秒　${delta===0?'変化なし':Math.abs(delta).toFixed(2)+'秒'+(delta<0?'短縮':'増加')}</p><small>横軸は記録順・上ほど速い。最速 ${swT(lo)}秒</small></div>`;
 }).join('');
}
function weekPlan(sport){
 const todayN=today(),stored=load('mp-meet-'+sport,null),date=stored?.date||'',goal=stored?.goal||'';
 const xs=sport==='hyrox'?hyLogs():logs().filter(l=>l.k===(sport==='swim'?'s':'g')&&isWork(l));
 const days=new Set(xs.filter(l=>l.d<=todayN&&l.d>todayN-7).map(l=>l.d));
 const recovery=days.has(todayN)&&days.has(todayN-1)||days.size>=5;
 const main=sport==='swim'?+swGet().variant:+load('mp-series-'+sport,0)||0;
 const defaults=sport==='swim'?swGet().rd:sport==='hyrox'?hyGet().rd:0;
 const when=date?Date.parse(date+'T00:00:00Z')/864e5:defaults;
 const valid=when>=todayN;
 const tasks=Array.from({length:7},(_,i)=>{
  const d=todayN+1+i,left=valid?when-d:Infinity;
  const rest=left===0?'大会当日':left<0?'大会後の回復':left===1?'休養・持ち物確認':i===0&&recovery?'連日の負荷を避けて休養':(i+(recovery?1:0))%2?'休養・軽い動き':null;
  const level=goal==='動作の安定'?(sport==='swim'?3:0):goal==='記録更新'?2:1;
  const id=(Math.floor(main/5)*5+(left<=6?(sport==='swim'?4:0):valid?(level+(i%4===2?1:0))%5:(main+i)%5))%50;
  return '<li style="margin:12px 0"><b>'+dstr(d)+'</b> '+(rest||((left<=6?'調整・普段の半分を目安に：':'')+'<button class="link" data-dayplan="'+sport+':'+id+'">'+clubMenuTitle(sport,id)+'</button>'))+'</li>';
 });
 return `<h2>${MODES[sport][0]}・明日から7日間</h2><p>直近7日の練習日数 ${days.size}日。${recovery?'連日または週5日以上のため明日は休養を優先。':'練習と休みを交互に配置。'}大会前6日間は量を減らす案です。</p><form id="weekTarget"><label>大会日<input type="date" required min="${swDate(todayN)}" value="${valid?swDate(when):''}"></label><label>目標<select><option>完走・完泳</option><option ${goal==='記録更新'?'selected':''}>記録更新</option><option ${goal==='動作の安定'?'selected':''}>動作の安定</option></select></label><button class="btn">保存して再計算</button></form><p>${valid?'大会まで'+(when-todayN)+'日':'大会日を入れると調整日を反映します。'}</p><ol>${tasks.join('')}</ol>`;
}
const featureNames={gym:'筋トレ',swim:'水泳',hyrox:'HYROX',food:'食事',body:'体・大会',calc:'計算',ask:'相談',find:'探す',member:'会員ツール'};
function featureHit(){
 const h=location.hash.slice(1),k=/^swim/.test(h)?'swim':/^hy/.test(h)?'hyrox':/^(auto|log|menu|myset|moves|past)/.test(h)?'gym':/^(food|eat|label)/.test(h)?'food':/^(body|prep)/.test(h)?'body':/^calc/.test(h)?'calc':h==='ask'?'ask':h==='find'?'find':'';
 if(!k)return;
 const d=today(),stats=load('mp-use-local-v1',{})||{};
 for(const x of Object.keys(stats))if(+x<d-27||+x>d)delete stats[x];
 const day=stats[d]||{};day[k]=(Number(day[k])||0)+1;
 if(mpUnlocked()&&/^(auto|swim|hytrain|calc|body|prep|eatgoal)$/.test(h))day.member=(day.member||0)+1;
 stats[d]=day;keep('mp-use-local-v1',stats);
}
function usageView(){
 const stats=load('mp-use-local-v1',{})||{},days=Array.from({length:7},(_,i)=>stats[today()-i]||{}),n=days.filter(o=>Object.keys(o).length).length;
 return '<h2>この端末の直近7日</h2><p>対象画面を開いた日　'+n+' / 7日（'+Math.round(n/7*100)+'%）</p><p>機能別の画面表示回数。会員ツールは重複集計です。導入前の履歴は含みません。</p>'+Object.entries(featureNames).map(([k,l])=>'<p>'+l+'　<b>'+days.reduce((s,d)=>s+(Number(d[k])||0),0)+'回</b></p>').join('')+'<p>このブラウザに28日間保存。外部送信なし。</p><button class="btn" data-clearuse>集計だけ消去</button>';
}
function labDialog(sport){
 const box=document.createElement('dialog');box.id='labDialog';document.body.append(box);
 box.innerHTML='<button class="chip" style="float:right" data-labclose>閉じる</button><div id="labView"></div>';
 box.onclose=()=>box.remove();box.querySelector('[data-labclose]').onclick=()=>box.close();
 const paint=()=>{
  const v=box.querySelector('#labView');
  v.innerHTML=sport==='stats'?usageView():sport==='movie'?'<h2>もちマッチョ 360°</h2><video muted loop autoplay playsinline controls width="100%" src="mochi360.mp4"></video>':weekPlan(sport);
  const f=v.querySelector('form');
  if(f)f.onsubmit=e=>{e.preventDefault();if(!mpUnlocked())return box.close();keep('mp-meet-'+sport,{date:f.querySelector('input').value,goal:f.querySelector('select').value});paint()};
 };
 paint();box.showModal();
}
window.addEventListener('hashchange',featureHit);
window.addEventListener('load',()=>{featureHit();const n=document.getElementById('tryEntry');if(n)n.innerHTML=trialNote()});
document.addEventListener('change',e=>{if(e.target.matches('[data-series]'))chooseSeries(e.target.closest('.library'),+e.target.value)});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.turn){const a=b.closest('.library');chooseSeries(a,(+a.querySelector('select').value+50+Number(d.turn))%50)}
 if(d.week&&mpUnlocked())labDialog(d.week);
 if(d.lab)labDialog(d.lab);
 if(d.dayplan&&mpUnlocked()){const [s,v]=d.dayplan.split(':');b.closest('dialog').close();const card=document.querySelector('.library[data-library="'+s+'"]');if(card)chooseSeries(card,+v)}
 if('clearuse' in d&&confirm('この端末の利用集計だけを消去しますか？')){localStorage.removeItem('mp-use-local-v1');document.getElementById('labView').innerHTML=usageView()}
 if('try24' in d&&!load(clubKey,0)&&!mpUnlocked()&&confirm('この端末で24時間の体験を始めますか？自動課金はありません。')){
  if(keep(clubKey,Date.now()))location.reload();
 }
 if(d.lift&&mpUnlocked()){
  if(load(DK,null))return alert('進行中の記録があります。先に保存してください。');
  const id=+d.lift,a=series.gym[Math.floor(id/5)],f=shapes.gym[id%5];
  startLog(clubMenuTitle('gym',id),a.slice(1).map((n,j)=>[n,j?Math.min(f[1],3):f[1],f[2],f[3]]));
 }
 if('lastbench' in d){
  const f=b.closest('form'),l=lastOf('ベンチプレス',logs());
  const set=l&&real(l.s).filter(([w,r])=>w>0&&w<=600&&r>0&&r<=12).at(-1);
  if(!set){b.textContent='前回の対象記録がありません';return}
  f.elements.w.value=set[0];f.elements.r.value=set[1];f.elements.r.dispatchEvent(new Event('input',{bubbles:true}));
  b.textContent=dstr(l.d)+'の最終セットを反映。限界まで行った場合の推定です';
 }
 if(d.rmadj){
  const f=b.closest('form'),[key,n]=d.rmadj.split(':'),field=f.elements[key];
  field.value=Math.max(key==='w'?2.5:1,Math.min(key==='w'?600:12,(Number(field.value)||0)+Number(n)));
  field.dispatchEvent(new Event('input',{bubbles:true}));
 }
});

function trialWatch(){
 const left=trialLeft();
 if(!left)return;
 const notice=document.createElement('div');
 notice.style.cssText='padding:8px;text-align:center;background:#e1f5ef;color:#054b44;font:600 14px sans-serif';
 const tick=()=>{
   const t=trialLeft();
   if(mpDailyGate.memberNow()){notice.remove();return}
   if(!t){
     notice.textContent='無料体験が終了しました。記録は残ります。';
     const modal=document.getElementById('labDialog');if(modal?.querySelector('#weekTarget'))modal.close();
     const entry=document.getElementById('tryEntry');if(entry)entry.innerHTML=trialNote();
     document.querySelectorAll('.library').forEach(c=>c.innerHTML=mpOffer('plan'));
     if(/^#(auto|hytrain|hyplan|swim|swimrace|swimlesson|swimlanes|calc(-.*)?)$/.test(location.hash))location.reload();
     return;
   }
   notice.textContent='無料体験中・残り約'+Math.ceil(t/60000)+'分　自動課金なし';
   setTimeout(tick,Math.min(60000,t+1));
 };
 document.body.prepend(notice);tick();
}
window.addEventListener('load',trialWatch);
