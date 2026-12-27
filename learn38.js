// 公開済みの要約に、自分の観察メモと記録日のリンクだけを付ける。
const learn38=(()=>{
 const key='mp-research38', tabKey=key+'-pending';
 const available=p=>p&&!p.sub&&p.sum;
 const by=id=>{const p=BY_ID.get(id);return available(p)?p:null};
 const pool=NEWEST.filter(available);
 const doi=p=>String(p.doi||'').trim().toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi.org\//,'');
 const same=(p,q)=>p.id===q.id||!!doi(p)&&doi(p)===doi(q);
 const tabs={all:'すべて',favorites:'保存',read:'最近見た',near:'関連'};
 const act=(k,text,val='',c='',on)=>`<button type="button" class="${c}" data-l38="${k}" data-id="${esc(val)}"${on==null?'':' aria-pressed="'+on+'"'}>${esc(text)}</button>`;
 const validDay=d=>Number.isInteger(d)&&d>=18000&&d<=45000;
 const idOK=k=>typeof k==='string'&&/^[a-z0-9-]{4,48}$/.test(k);
 const valid=n=>n&&idOK(n.id)&&Array.isArray(n.p)&&n.p.length>=1&&n.p.length<=2&&n.p.every(q=>typeof q==='string'&&q.length<=80)&&
  ['idea','look','result'].every(k=>typeof n[k]==='string'&&n[k].length<=300)&&validDay(n.day)&&validDay(n.due)&&(!n.done||validDay(n.done))&&(n.log==null||validDay(n.log));
 function records(){
  try{
   const raw=localStorage.getItem(key), xs=raw===null?[]:JSON.parse(raw);
   return Array.isArray(xs)&&xs.every(valid)&&new Set(xs.map(n=>n.id)).size===xs.length?xs:null;
  }catch{return null}
 }
 const stamp=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
 const fresh=(p=[])=>({id:stamp(),p,idea:'',look:'',result:'',day:today(),due:today()+7,log:null,done:0});
 const str=JSON.stringify;
 let pending=null;
 try{
  const u=JSON.parse(sessionStorage.getItem(tabKey));
  if(valid(u?.n)&&(!u.base||valid(u.base)&&u.base.id===u.n.id))pending=u;
 }catch{}
 function stash(u){
  pending=u;
  try{if(u)sessionStorage.setItem(tabKey,str(u));else sessionStorage.removeItem(tabKey);return true}catch{return false}
 }
 const labels={find:'探す',pair:'読む',notes:'実践メモ'};
 const init=()=>({page:'find',p:[],src:'all',cat:'',q:'',limit:6,filter:'open',word:'',nmax:8});
 let s=init();
 function start(id){
  if(!id)return;
  s=init();
  if(by(id)){s.p=[id];s.page='pair'}
  if(id.startsWith('pair40:')){
   const [a,b]=id.slice(7).split(',').map(by);
   if(a&&b&&!same(a,b)){s.p=[a.id,b.id];s.page='pair'}
   else if(a||b){s.p=[(a||b).id];s.page='pair'}
  }
  if(id==='favorites')s.src='favorites';
  if(id==='notes')s.page='notes';
  if(id.startsWith('day-')&&validDay(+id.slice(4))){
   s.day=+id.slice(4);s.page='notes';
   if(!(records()||[]).some(n=>n.log===s.day&&!n.done))s.filter='done';
  }
 }
 const dates=()=>{
  const days=new Map();
  for(const [tag,arr] of [['筋トレ',logs().filter(x=>x.k==='g')],['水泳',logs().filter(x=>x.k==='s')],['HYROX',hyLogs()]])for(const {d} of arr){
   if(!validDay(d)||d>today())continue;
   if(!days.has(d))days.set(d,new Set());
   days.get(d).add(tag);
  }
  return [...days].sort(([a],[b])=>b-a).map(([d,ks])=>[d,[...ks].join('・')]);
 };
 function open(body){
  const $=id=>body.querySelector('#l38'+id);
  const selected=()=>s.p.map(by).filter(Boolean);
  const stampDay=d=>isoOf(d).replaceAll('-','/');
  const dueLabel=n=>n.done?'完了　'+stampDay(n.done):n.due<=today()?'振り返りどき　'+stampDay(n.due):'次回　'+stampDay(n.due);
  const head=p=>`<small>${esc(p.cat)}　投稿 ${esc(p.date.replaceAll('-','/'))}</small>`;
  const btnPaper=p=>`<button type="button" data-fav="${esc(p.id)}" data-txt="1" aria-pressed="${FAV.has(p.id)}">${favText(p.id)}</button>`;
  const goDay=d=>`<button type="button" data-tools="day32" data-d32="${d}">${stampDay(d)} の記録を見る ›</button>`;
  const issue=msg=>{const z=$('info');z.textContent=msg;z.scrollIntoView({block:'nearest'})};
  function render(page=s.page,msg='',stay=false){
   s.page=page;
   const count=(records()||[]).filter(n=>!n.done&&n.due<=today()).length;
   body.innerHTML=`<div id="l38"><div class="l38title"><h2>研究を見比べる</h2>${page==='find'?'<button type="button" id="x63Jump" data-tools="cross63">交差検索</button>':'<small>公開要約</small>'}</div>
   <div class="l38row l38nav" role="group" aria-label="研究の使い方">${Object.entries(labels).map(([k,l])=>act('page',l+(k==='notes'&&count?' '+count:k==='pair'&&s.p.length?' '+s.p.length:''),k,'',page===k||page==='edit'&&k==='notes')).join('')}</div>
   <div id="l38info" role="status">${esc(msg)}</div>
   ${pending&&page!=='edit'?'<div class="l38resume">書きかけのメモ'+act('resume','続きを書く')+'</div>':''}
   <div id="l38main"></div></div>`;
   ({find,notes,pair,edit})[page]();
   if(!stay)body.closest('dialog').scrollTop=0;
  }
  function find(){
   const [p]=selected();
   if(!p&&s.src==='near')s.src='all';
   $('main').innerHTML=`${p?`<div class="l38banner"><small>${s.p.length===2?'2本目を入れ替える':'もう1本を選ぶ'}</small><strong>${esc(p.title)}</strong><div>${act('page','読む','pair','text')}${act('reset','選択を解除','','text')}</div></div>`:'<p>気になる1本から、関連する研究に進めます。</p>'}
    <div class="l38row l38filter">${Object.entries(tabs).filter(([k])=>p||k!=='near').map(([k,l])=>act('src',l,k,'',k===s.src)).join('')}</div>
    <input type="search" id="l38q" placeholder="題名・ことば・著者・DOI" aria-label="要約を検索" maxlength="100" value="${esc(s.q)}">
    <div class="l38title"><select aria-label="研究分野" id="l38cat">${['',...CAT_ORDER].map(c=>`<option value="${esc(c)}" ${s.cat===c?'selected':''}>${esc(c||'全分野')}</option>`).join('')}</select>
    <small id="l38num" aria-live="polite"></small></div><div id="l38list"></div>`;
   $('q').oninput=()=>{s.q=$('q').value;s.limit=6;matches()};
   $('cat').onchange=()=>{s.cat=$('cat').value;s.limit=6;matches()};
   matches();
  }
  function matches(){
   const [a]=selected();
   const terms=norm(s.q).trim().split(/\s+/);
   const src=s.src==='near'?related(a,PAPERS.length).filter(available):s.src==='all'?pool:[...(s.src==='favorites'?FAV:READ)].reverse().map(by).filter(Boolean);
   const hits=src.filter(p=>(!a||!same(a,p))&&(!s.cat||s.cat===p.cat)&&terms.every(q=>!q||(p._hay||norm([p.title,p.sum,p.tags,p.ref,p.cat,p.design,p.doi].join(' '))).includes(q)));
   $('num').textContent=hits.length+'本'+(s.src==='near'?' ・ 共通テーマ順':'');
   $('list').innerHTML=hits.slice(0,s.limit).map(p=>`<article>${head(p)}<h3>${esc(p.title)}</h3><details><summary>${esc(p.design||'研究の概要')}</summary><p>${esc(p.sum)}</p></details><div class="l38row">${act('pick',a?'この2本を比べる':'この研究を読む',p.id,'go')}${btnPaper(p)}</div></article>`).join('')+
    (hits.length>s.limit?act('more','さらに8本','','full'):'')+(hits.length?'':`<p>${s.src==='favorites'?'保存した公開要約で条件に合うものはありません。':s.src==='near'?'共通のテーマで見つかりませんでした。分野やことばからも探せます。':'条件に合う公開要約がありません。'}</p>${act('clear','すべての公開要約から探す')}`);
  }
  function pair(){
   const xs=selected(),[a,b]=xs;
   if(!a){$('main').innerHTML='<p>探す画面で、気になる研究を選びましょう。</p>'+act('page','研究を探す','find','go');return}
   const topics=p=>[...new Set(p._keys||[])].filter(k=>themes().by.has(k));
   if(b)themes();
   const share=b?topics(a).filter(q=>topics(b).includes(q)).slice(0,4):[];
   $('main').innerHTML=`<div class="l38row">${b?act('swap','上下を交換')+act('single','1本目だけに'):act('near','関連からもう1本','','go')}${act('write','実践メモを書く')}</div>
   ${b?`<div class="l38hint">${share.length?'共通のテーマ　'+share.map(k=>esc(themes().by.get(k)?.label||k)).join(' ・ '):'テーマが異なる2本です。'}<br>対象者・期間・比べた条件を確認しましょう。</div>`:''}
   <div class="l38papers">${xs.map((p,i)=>`<article><div class="l38title"><b class="l38num">${i?'B':'A'}</b>${head(p)}</div><h3>${esc(p.title)}</h3>
    <b class="l38method">${esc(p.design||'方法は参考文献で確認')}</b><p>${esc(p.sum)}</p>
    <details><summary>出典・研究方法の見方</summary><p>${esc(GLOSS.find(g=>g.k===p.gk)?.d||'対象や測定条件は元の文献で確認してください。')}</p><p>${esc(p.ref||'文献の記載なし')}</p>${p.doi?`<p>DOI　${esc(p.doi)}</p>`:''}
    <div class="l38row"><button type="button" data-open="${esc(p.id)}">解説を開く</button>${btnPaper(p)}</div></details></article>`).join('')}</div>
   <small>${b?'同じ研究が複数回紹介される場合があります。':''}個人への効果や因果関係は、この画面から判定できません。</small>
   <div class="l38row">${act('write','実践メモを書く','','go')}${act('near',b?'2本目を変更':'見比べる')}</div>
   <button type="button" class="full" data-tools="bench46" data-paper46="${esc(a.id)}">${b?'1本目を参考に、':''}自分の記録で比較　›</button>
   ${act('reset','別の研究から始める','','text')}`;
  }
  const title=id=>by(id)?.title||'現在は非掲載の要約';
  const detail=n=>[n.idea,n.look,n.result].filter(Boolean);
  function notes(){
   const rows=records()?.filter(n=>!s.day||n.log===s.day);
   if(!rows){$('main').innerHTML='<p>端末のメモを読めません。元の内容を保護するため書き込みを停止しました。</p>';return}
   const total=rows.filter(n=>!n.done).length;
   $('main').innerHTML=`${s.day?`<div class="l38resume">${stampDay(s.day)} の記録分${act('anyDay','全期間へ')}</div>`:''}<div class="l38row">${act('filter','続けている '+total,'open','',s.filter==='open')}${act('filter','完了 '+(rows.length-total),'done','',s.filter==='done')}</div>
   ${rows.length?`<input id="l38word" type="search" placeholder="メモ・題名で絞る" aria-label="メモ・題名で絞る" value="${esc(s.word)}" maxlength="100">`:''}
   <div id="l38rows"></div><small>このブラウザだけに保存します。引き継ぎコードには含まれません。</small>`;
   if($('word'))$('word').oninput=()=>{s.word=$('word').value;s.nmax=8;listNotes()};
   listNotes();
  }
  function listNotes(){
   const done=s.filter==='done',terms=norm(s.word).trim().split(/\s+/);
   const hits=(records()||[]).filter(n=>(!s.day||n.log===s.day)&&!!n.done===done&&terms.every(t=>norm([...n.p.map(title),...detail(n)].join(' ')).includes(t)))
    .sort((a,b)=>done?b.done-a.done:a.due-b.due);
   $('rows').innerHTML=hits.slice(0,s.nmax).map(n=>`<article>
    <small class="${!n.done&&n.due<=today()?'l38due':''}">${esc(dueLabel(n))}</small>
    <h3>${esc(n.look||n.idea||n.result)}</h3><p class="l38note">${esc(n.p.map(title).join(' ／ '))}</p>
    ${n.idea&&n.look?'<p>気づき　'+esc(n.idea)+'</p>':''}${n.result&&(n.look||n.idea)?'<p>振り返り　'+esc(n.result)+'</p>':''}
    ${n.log?goDay(n.log):''}
    <div class="l38row">${act('revise',done?'メモを編集':'振り返る',n.id,'go')}${n.p.some(by)?act('again','研究を再読',n.id):''}</div>
    </article>`).join('')+(hits.length>s.nmax?act('nmore','さらに8件','','full'):'')+
    (hits.length?'':s.word?'<p>該当するメモはありません。</p>':`<p>${done?'振り返りが終わったメモが並びます。':'研究を読んで「実践メモを書く」を選ぶと、ここで続きを振り返れます。'}</p>${act('page',s.p.length?'選んだ研究を見る':'研究を探す',s.p.length?'pair':'find','go')}`);
  }
  function begin(n=null){
   if(pending){
    if(n?.id===pending.n.id||!n&&str(s.p)===str(pending.n.p))return render('edit');
    return issue('書きかけのメモがあります。「続きを書く」から保存か破棄を選んでください。');
   }
   stash({n:n?{...n}:fresh([...s.p]),base:n});render('edit');
  }
  function edit(){
   if(!pending)return render('notes');
   const {n,base}=pending,ds=dates(),days=ds.map(([d])=>d);
   const example=by(n.p[0])?.cat;
   const prompt=example==='水泳'?'前半と後半のタイムを比べる':example==='回復・睡眠'?'睡眠時間と翌朝の感覚を記録する':example==='筋トレ'?'同じ重さでの回数を記録する':'練習前後の感覚を記録する';
   const field=(k,t,ex)=>`<label>${t}<textarea data-field38="${k}" maxlength="300" rows="2" placeholder="${ex}">${esc(n[k])}</textarea></label>`;
   $('main').innerHTML=`<div class="l38hint">${n.p.map(id=>esc(title(id))).join('<br>')}</div>
    ${field('look','次に確かめたいこと','例　'+prompt)}
    ${act('hint','例文を使う',prompt,'text')}
    <details ${n.idea?'open':''}><summary>研究から気づいたこと</summary>${field('idea','自分との違いや疑問','誰が、何と何を比べた？')}</details>
    <label>振り返る日<input type="date" id="l38due" required value="${isoOf(n.due)}" min="${isoOf(18000)}" max="${isoOf(45000)}"></label>
    <div class="l38row">${[0,1,3,7].map((d,i)=>act('when',['今日','明日','3日後','1週間後'][i],d)).join('')}</div>
    <details ${base||n.result||n.log?'open':''}><summary>練習記録と振り返り</summary>
     <label>記録日をひも付ける<select id="l38day"><option value="">選ばない</option>${n.log&&!days.includes(n.log)?`<option value="${n.log}" selected>${stampDay(n.log)}　記録なし</option>`:''}${ds.map(([d,k])=>`<option value="${d}" ${n.log===d?'selected':''}>${stampDay(d)}　${k}</option>`).join('')}</select></label>
     <small>${days.length?'当日の筋トレ・水泳・HYROXの記録に戻れます。':'練習を記録すると、ここで日付を選べます。'}</small>
     ${field('result','やってみた結果','どうだった？ 次は何を見る？')}</details>
    <small>どれか1欄に入力。この端末内だけで保存します。</small>
    <div class="l38row">${act('save',n.done?'再開して保存':'メモを保存','','go')}${act('finish',n.done?'完了のまま保存':'完了にする')}</div>
    <div id="l38alert" role="alert"></div>
    <details><summary>取り消し${base?'・削除':''}</summary><p>編集中の内容を破棄します。${base?'保存済みの内容に戻ります。':''}</p>${act('discard','編集を破棄')}
     ${base?'<details><summary>保存したメモも削除</summary><p>この1件を削除します。練習記録や保存した研究には影響しません。</p>'+act('delete','このメモを削除する','','danger')+'</details>':''}</details>`;
   const cache=()=>{$('alert').textContent='';if(!stash(pending))$('alert').textContent='再読み込み前にメモを保存してください。下書きを一時保存できません。'};
   body.querySelectorAll('[data-field38]').forEach(x=>x.oninput=()=>{n[x.dataset.field38]=x.value;cache()});
   $('day').onchange=()=>{n.log=Number($('day').value)||null;cache()};
   $('due').onchange=()=>{if($('due').validity.valid){n.due=$('due').valueAsNumber/864e5;cache()}};
  }
  function commit(action){
   const {base,n}=pending,items=records(),z=$('alert');
   const warn=(msg,way=false)=>{z.innerHTML=esc(msg)+(way?act('copy','別のメモとして保存'):'');z.scrollIntoView({block:'nearest'})};
   if(!items)return warn('保存済みメモを読み取れません。元の内容を保護しました。');
   const drop=action==='delete',copy=action==='copy';
   const old=items.find(m=>m.id===n.id)||null;
   if(!copy&&str(old)!==str(base))return warn('別の画面で変更されています。上書きしませんでした。',!drop);
   const next=items.filter(m=>copy||m.id!==n.id);
   if(!drop){
    if(!detail(n).join('').trim())return warn('確かめたいこと、気づき、結果のどれかを入力してください。');
    const due=$('due').valueAsNumber/864e5;
    if(!validDay(due))return warn('振り返る日を選んでください。');
    const item={...n,due,id:copy?stamp():n.id,done:action==='finish'?(n.done||today()):0};
    if(!valid(item))return warn('入力を確認してください。各欄は300文字までです。');
    next.unshift(item);
   }
   try{localStorage.setItem(key,str(next))}catch{return warn('端末に保存できませんでした。編集内容を残しています。空き容量を確認して再度保存してください。')}
   stash(null);if(n.log!==s.day)s.day=null;if(view==='saved')drawSaved();s.word='';s.filter=action==='finish'?'done':'open';s.nmax=8;
   render('notes',drop?'メモを1件削除しました。':action==='finish'?'振り返りを完了しました。':'この端末に保存しました。');
  }
  body.onclick=e=>{
   const b=e.target.closest('[data-l38]');if(!b)return;
   const {l38:k,id}=b.dataset;
   switch(k){
    case 'page':if(id==='notes'&&s.page!=='notes')s.day=null;return render(id);
    case 'reset':s=init();return render();
    case 'near':s.src='near';s.q=s.cat='';s.limit=6;return render('find');
    case 'src':case 'clear':s.src=id||'all';s.q=s.cat='';s.limit=6;return render('find');
    case 'more':s.limit+=8;return matches();
    case 'pick':if(!by(id))return;s.p=[...s.p.slice(0,1),id];return render('pair');
    case 'swap':s.p.reverse();return render();
    case 'single':s.p=s.p.slice(0,1);return render();
    case 'write':return begin();
    case 'resume':return render('edit');
    case 'discard':stash(null);return render('notes','編集を取り消しました。');
    case 'revise':case 'again':{
     const n=records()?.find(m=>m.id===id);
     if(!n)return render('notes','メモが変更されました。');
     if(k==='revise')return begin(n);
     s.p=n.p.filter(by);return render('pair');
    }
    case 'anyDay':s.day=null;s.word='';s.nmax=8;return render('notes');
    case 'filter':s.filter=id;s.word='';s.nmax=8;return render('notes');
    case 'nmore':s.nmax+=8;return listNotes();
    case 'hint':{
     const a=body.querySelector('[data-field38="look"]');
     if(!a.value.trim()){a.value=id;a.oninput()}
     a.focus();return;
    }
    case 'when':$('due').value=isoOf(today()+Number(id));$('due').onchange();return;
    case 'save':case 'finish':case 'delete':case 'copy':return commit(k);
   }
  };
  render();
 }
 function portal(){
  const count=(records()||[]).filter(n=>!n.done&&n.due<=today()).length;
  return '<button class="btn main" data-tools="learn38" data-seed38="favorites">研究を見比べる</button>'+(count?'<button class="btn" data-tools="learn38" data-seed38="notes">振り返り '+count+'件</button>':'');
 }
 function onDay(d){
  const count=(records()||[]).filter(n=>n.log===d).length;
  return count?`<div class="d32row"><button type="button" data-tools="learn38" data-seed38="day-${d}" data-d32="${d}">この日の実践メモ　${count}件 ›</button></div>`:'';
 }
 return {start,open,portal,onDay};
})();
