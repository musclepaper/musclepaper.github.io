// 水泳｜ペース試算・反復の分析・コーチ用の一斉出発時計。既存の名簿は読み取りのみ。
function swim29(body,onDispose){
 const el=id=>body.querySelector('#s29'+id),val=id=>Number(el(id).value);
 const sel=(id,title,opts,defaultValue)=>'<label>'+title+'<select id="s29'+id+'">'+opts.map(v=>{
   const [k,t]=Array.isArray(v)?v:[v,v];return '<option value="'+k+'"'+(k===defaultValue?' selected':'')+'>'+t+'</option>';
 }).join('')+'</select></label>';
 const input=(id,title,value,type='text',attrs='')=>'<label>'+title+'<input id="s29'+id+'" value="'+value+'" type="'+type+'" '+attrs+'></label>';
 const action=(id,t)=>'<button type="button" id="s29'+id+'" class="btn">'+t+'</button>';
 const parse=s=>{
   const m=s.normalize('NFKC').trim().match(/^(?:(\d{1,3}):([0-5]\d(?:\.\d{1,2})?)|(\d{1,4}(?:\.\d{1,2})?))$/);
   return !m?NaN:m[3]?+m[3]:60*Number(m[1])+Number(m[2]);
 };
 const sec=t=>swClk(Math.max(0,Math.ceil(t))),fixed=t=>Math.round(t*100)/100;
 const paces=[['fr','クロール'],['br','平泳ぎ'],['ba','背泳ぎ'],['fl','バタフライ']];
 const m=swGet(),roster=teamGet(),present=roster.m.filter(x=>(roster.at[today()]||[]).includes(x.id));
 let ticker,ctx,session=null;
 const stop=()=>{clearInterval(ticker);if(ctx){ctx.close().catch(()=>{});ctx=null}session=null;};
 onDispose(stop);
 body.innerHTML=`<style>
 #s29main{font-variant-numeric:tabular-nums;padding-bottom:20px}
 #s29main .s29two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 #s29main label{min-width:0;margin:6px 0;font-size:13px;font-weight:600}
 #s29main :is(input,select){display:block;box-sizing:border-box;margin-top:4px;min-height:44px}
 #s29main button{width:100%;margin:6px 0}
 #s29main button[aria-pressed=true],#s29run,#s29save{background:#124658;color:white}
 #s29main button:disabled{opacity:.6}
 #s29main .s29ink{padding:14px;border-radius:16px;color:#f1fffc;background:#103e50;margin:10px 0}
 #s29main .s29ink strong{display:block;font-size:26px;color:#9ff3db;line-height:1.4}
 #s29main small{display:block;font-size:13px;color:#415e65;line-height:1.55}
 #s29main .s29err{color:#a33215}
 #s29main summary{padding:12px 0;font-weight:700;cursor:pointer}
 #s29main details{border-bottom:1px solid #cddcd9}
 #s29main .s29track{display:flex;align-items:center;gap:7px;font-size:13px}
 #s29main .s29track i{display:block;background:#137771;height:7px;border-radius:4px}
 #s29main .s29track span{flex:1;background:#e4eceb}
 #s29main footer{margin-top:16px;display:flex;gap:12px;flex-wrap:wrap}
 #s29main [hidden]{display:none!important}
 </style>
 <div id="s29main"><h2>水泳ペースと出発時計</h2>
 <div class="s29two">${action('mine','泳ぐ人')}${action('team','コーチ')}</div>
 <div id="s29settings">
 <div class="s29two">${sel('style','泳ぎ',paces,m.s)}${sel('pool','プール（m）',[25,50],+m.c)}</div>
 <details id="s29css"><summary>200・400mからペースを試算</summary>
 <small>同じ泳ぎ・同じプール長で、時期の近い全力タイムを使います。記録があれば直近の値を表示。条件が違う場合は修正してください。</small>
 <div class="s29two">${input('a','200m','','text','placeholder="3:00"')}${input('b','400m','','text','placeholder="6:20"')}</div>
 <small id="s29dates"></small><p id="s29estimate" role="status"></p>${action('use','試算を目安に使う')}
 <small>CSS（臨界速度）の100m換算秒数 ＝（400m秒 − 200m秒）÷ 2。競技選手32人で再現性を検討した指標です。全員が維持できるペースや練習強度を保証しません。<a class="link" href="https://pubmed.ncbi.nlm.nih.gov/38380294/" target="_blank" rel="noopener noreferrer">研究を読む ↗</a></small></details>
 <div class="s29two">${input('pace','100mの目安',swT(m.p||120),'text','maxlength="10"')}${sel('dist','1本の距離（m）',[50,100,200,400],100)}</div>
 <small>例　1:45 または 105 秒。余裕のあるペースに調整してください。</small>
 <div class="s29two">${sel('rest','最低休憩（秒）',[10,15,20,30,45,60,90],20)}${sel('budget','練習全体（分）',[15,20,30,45,60,75,90,105,120],60)}</div>
 <div class="s29two">${input('reps','本数',6,'number','min="1" max="40" step="1"')}${sel('blocks','セット数',[1,2,3,4,5],1)}</div>
 ${sel('inter','セット間の追加休憩（秒）',[0,30,60,90,120,180],60)}
 <div id="s29coach" hidden>
 <h3>コースごとの出発</h3>
 ${sel('source','参加者',[[0,'番号で割り振る'],[1,'本日の出席者　'+present.length+'人']],0)}
 <div class="s29two">${input('num','人数',20,'number','min="1" max="80"')}${sel('lanes','コース数',[1,2,3,4,5,6,7,8,9,10],4)}</div>
 ${sel('gap','同じコースの出発間隔（秒）',[5,10,15,20],5)}
 <small>コースをまたいで番号順に配置します。速さ・安全・施設のルールに合わせて現場で調整してください。<a href="#swimlanes" class="link">泳力別の組み分けへ</a></small>
 <div id="s29groups"></div></div></div>
 <div id="s29preview" aria-live="polite"></div>
 <div id="s29personal"><details id="s29journal"><summary>実際に泳いだタイムを比較</summary>
 <small>1本ずつ順番に入力。例　1:43 1:45 1:49。1セット分、最大40本。休憩は含めません。</small>
 <textarea rows="3" id="s29splits" aria-label="1本ごとのタイム" maxlength="500" placeholder="1:43 1:45 1:49"></textarea>
 <div id="s29chart"></div>${action('save','この本数を今日の練習に追加')}
 <small>入力した距離とタイムの要約を水泳記録に追加します。大会ベストには反映しません。重複記録にご注意ください。</small>
 <p id="s29saved" role="status"></p></details></div>
 <div id="s29clock" hidden>
 <small>時計はコーチが操作。画面を表示したまま使用し、見張りを優先してください。音は消音設定などにより鳴らない場合があります。画面を離れると停止します。</small>
 ${sel('sound','出発の合図',[[0,'表示のみ'],[1,'表示と電子音']],0)}
 ${action('run','5秒後に一斉出発')}
 <div id="s29live" class="s29ink" hidden></div>
 ${action('end','時計を止める')}<p id="s29notice" role="status"></p></div>
 <footer><a class="link" href="#swimtoday">水泳記録</a><a class="link" href="#swimtime">タイム登録</a><a class="link" href="#swimteam">出欠・一括計時</a></footer></div>`;
 let team=false,config=null,actual=null;
 const splitList=()=>el('splits').value.trim().split(/[\s、,，]+/).filter(Boolean).map(parse);
 const estimate=()=>{
   const a=parse(el('a').value),b=parse(el('b').value),p=(b-a)/2;
   const ok=a>=72&&b>=144&&p>=b/4&&p<=b/4*1.25&&p<=600;
   el('estimate').textContent=ok?'100mあたり '+swT(p)+'（概算）':'両方のタイムと距離順を確認してください。差が大きい場合は試算を控えます。';
   el('use').disabled=!ok;return ok?p:0;
 };
 function history(){
   const xs=swAll().filter(x=>x.d<=today()).sort((a,b)=>b.d-a.d);
   el('dates').textContent=[200,400].map((dist,i)=>{
     const x=xs.find(x=>x.k===[el('style').value,dist,val('pool')].join('-'));
     el(i?'b':'a').value=x?swT(x.t):'';
     return dist+'m '+(x?dstr(x.d):'記録なし');
   }).join(' ／ ');estimate();
 }
 function report(){
   const a=splitList(),n=a.length;
   actual=null;el('save').disabled=true;
   if(!config||!n){el('chart').textContent='';return}
   const {d,target,stroke,pool,reps}=config;
   if(n>reps||a.some(x=>!swTmOk([stroke,d,pool,x]))){el('chart').textContent='タイムの形式と設定本数をご確認ください。';return}
   const best=Math.min(...a),avg=a.reduce((s,x)=>s+x,0)/n;
   const half=Math.floor(n/2),delta=half?fixed(a.slice(-half).reduce((sum,x,i)=>sum+x-a[i],0)/half):0;
   const trend=half?'前後の各'+half+'本を比較し、後半は平均で'+(delta===0?'同じ':Math.abs(delta)+'秒'+(delta>0?'遅い':'速い'))+'。':'';
   const max=Math.max(...a);
   el('chart').innerHTML='<div class="stCard"><b>'+d+'m × '+n+'本　平均 '+swT(avg)+'</b><p>最速 '+swT(best)+' ／ ばらつき幅 '+fixed(max-best)+'秒</p>'+trend+'</div><small>右は目安との差。＋は遅い、−は速い</small>'+a.map((v,i)=>'<div class="s29track">'+(i+1)+'　'+swT(v)+'<span><i style="width:'+100*v/max+'%"></i></span>'+(v>target?'+':'')+fixed(v-target)+'秒</div>').join('');
   actual={dist:n*d,m:SWST[stroke]+'・'+pool+'mプール　'+d+'m×'+n+'本 平均'+swT(avg)+' 最速'+swT(best)+' '+trend};
   el('save').disabled=false;
 }
 el('save').onclick=()=>{
   if(!actual)return;
   if(!saveLogs([...logs(),{...actual,k:'s',id:newId(),n:'水泳',d:today(),t:0,best:''}])){el('saved').textContent=NOSAVE;return}
   markDay();drawToday();el('saved').textContent=actual.dist+'mを保存しました。';el('splits').value='';report();
 };
 function plan(){
   config=null;el('run').disabled=true;el('groups').innerHTML='';
   const stroke=el('style').value,pool=val('pool'),d=val('dist'),p=parse(el('pace').value),target=fixed(p*d/100),reps=val('reps'),blocks=val('blocks'),inter=val('inter');
   const lanes=val('lanes'),gap=val('gap'),registered=!!val('source'),count=registered?present.length:val('num');
   el('num').disabled=registered;
   if(registered)el('num').value=count;
   const error=s=>{el('preview').innerHTML='<p class="s29err">'+s+'</p>';report()};
   if(!(p>=36&&p<=600&&Number.isInteger(reps)&&reps>=1&&reps<=40))return error('100mの目安は36〜600秒、本数は1〜40の整数で入力してください。');
   const waves=team?Math.ceil(count/lanes):1;
   if(team&&(!Number.isInteger(count)||count<1||count>80||waves>10))return error('1〜80人で1コース10人以内にしてください。出席者がいない場合は番号で試せます。');
   const offset=(waves-1)*gap,cycle=swUp(target+val('rest')),total=cycle*reps*blocks+inter*(blocks-1)+offset,left=val('budget')*60-total;
   const dist=d*blocks*reps;
   if(team){
     el('groups').innerHTML='<details><summary>'+count+'人 ／ '+waves+'組の出発順を確認</summary>'+Array.from({length:waves},(_,i)=>{
       const people=Array.from({length:Math.min(lanes,count-i*lanes)},(_,j)=>{const k=i*lanes+j;return (j+1)+'コース　'+(registered?esc(present[k].n):'選手'+(k+1))});
       return '<div class="stCard"><b>'+ (i+1)+'組目　＋'+i*gap+'秒</b><br>'+people.join('<br>')+'</div>';
     }).join('')+'</details>';
   }
   if(offset>=cycle)return error('最後の組が次の出発と重なります。人数か間隔を減らし、コース数を増やしてください。');
   el('preview').innerHTML='<div class="s29ink">'+SWST[stroke]+'　'+pool+'mプール<strong>'+d+'m × '+reps+'本 × '+blocks+'セット</strong>1本 '+swT(target)+' 目安<br>'+sec(cycle)+'ごとに出発 ／ 休憩 約'+fixed(cycle-target)+'秒</div><b>'+dist+'m ／ '+sec(total)+'</b><p>'+(left<0?'<span class="s29err">練習枠を'+sec(-left)+'超過。設定を減らしてください。</span>':'練習枠の残り '+sec(left)+'。準備や整理に使えます。')+'</p><small>最終休憩'+(blocks>1?'とセット間の追加休憩':'')+(offset?'、最後の組の出発差':'')+'を含む試算です。実際の休憩は泳速で変わるため余裕を確保してください。</small>';
   config={stroke,pool,d,target,reps,blocks,inter,cycle,offset,waves,gap,count,lanes};
   el('run').disabled=left<0;report();
 }
 function choose(v){
   team=v;el('mine').setAttribute('aria-pressed',String(!v));el('team').setAttribute('aria-pressed',String(v));
   el('coach').hidden=el('clock').hidden=!v;el('personal').hidden=v;
   plan();
 }
 function freeze(live){
   el('mine').disabled=el('team').disabled=live;
   el('settings').querySelectorAll('input,select,button').forEach(x=>x.disabled=live);
   el('sound').disabled=live;el('end').hidden=el('live').hidden=!live;el('run').hidden=live;
 }
 function finish(msg){
   stop();freeze(false);el('notice').textContent=msg;estimate();plan();
 }
 function tick(){
   if(!session)return;
   if(document.hidden){finish('画面が隠れたため終了しました。');return}
   const t=(performance.now()-session.start)/1000,{entries,lanes,count}=session;
   while(session.idx<entries.length&&entries[session.idx].time<=t){
     const x=entries[session.idx++];
     if(ctx&&t-x.time<0.35){
       const osc=ctx.createOscillator(),g=ctx.createGain();
       osc.frequency.value=x.wave===0?950:700;g.gain.value=.07;
       osc.connect(g);g.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.12);
     }
   }
   const prev=entries[session.idx-1],next=entries[session.idx];
   if(!next&&t-prev.time>1.3){finish('全組の出発が終了しました。最後の泳者の到着を確認してください。');return}
   const hit=prev&&t-prev.time<1.3,e=hit||!next?prev:next;
   el('live').innerHTML=e.block+'セット目 ／ '+e.rep+'本目<strong>'+(hit?'出発！':'あと '+Math.ceil(e.time-t)+' 秒')+'</strong>'+ (e.wave+1)+'組目　'+Math.min(lanes,count-e.wave*lanes)+'人';
 }
 el('run').onclick=()=>{
   if(!team||session||!config||el('run').disabled)return;
   if(val('sound'))try{
     ctx=new (window.AudioContext||window.webkitAudioContext)();
     ctx.resume().catch(()=>{if(session)el('notice').textContent='音声を利用できません。'});
   }catch{ctx=null}
   const {reps,blocks,inter,cycle,waves,gap,count,lanes}=config,entries=[];
   for(let i=0;i<blocks;i++)for(let j=0;j<reps;j++)for(let wave=0;wave<waves;wave++)
     entries.push({time:i*(cycle*reps+inter)+j*cycle+wave*gap,block:i+1,rep:j+1,wave});
   session={start:performance.now()+5000,entries,idx:0,count,lanes};
   el('notice').textContent=val('sound')&&!ctx?'音声を利用できません。':'';
   freeze(true);tick();ticker=setInterval(tick,100);el('live').scrollIntoView({block:'center'});
 };
 el('end').onclick=()=>finish('時計を停止しました。');
 el('mine').onclick=()=>choose(false);el('team').onclick=()=>choose(true);
 el('use').onclick=()=>{const p=estimate();if(p){el('pace').value=swT(p);el('css').open=false;plan()}};
 el('splits').oninput=()=>{el('saved').textContent='';report()};
 el('settings').oninput=e=>{
   if(e.target===el('a')||e.target===el('b')){estimate();el('dates').textContent='手入力した値を使用';return}
   if(e.target===el('style')||e.target===el('pool'))history();
   if(e.target===el('source')&&!val('source')&&!val('num'))el('num').value=20;
   plan();
 };
 history();freeze(false);choose(m.ro==='coach');
}
