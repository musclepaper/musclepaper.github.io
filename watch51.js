// 自分で選んだ検索条件だけを端末に保存。新着の基準と論文の既読は別に管理する。
const watch51=(()=>{
 const key='mp-research51', max=6, selects=['who','ev','shelf','sort'];
 let raw=null, items=[], blocked=false, back=null, edit=-1, opened=-1, take=5;
 const root=()=>document.getElementById('watch51');
 const ids=()=>PAPERS.map(p=>p.id);
 const fields=s=>({q:s.q.trim(),cat:s.cat,sub:s.sub,who:s.who,ev:s.ev,shelf:s.shelf,sort:s.sort});
 const same=(a,b)=>JSON.stringify(fields(a))===JSON.stringify(fields(b));
 const label=f=>[f.q,f.cat,f.sub?'サブスク限定':'',...selects.map(k=>{
  const sel=$(k),option=Array.from(sel.options).find(o=>o.value===String(f[k]));
  return option?.index>0?option.textContent:'';
 })].filter(Boolean).join(' ・ ')||'研究すべて';
 const valid=f=>f&&typeof f.q==='string'&&f.q.length<=160&&typeof f.sub==='boolean'&&
  (f.cat===''||CATS.includes(f.cat))&&Number.isInteger(f.ev)&&selects.every(k=>
   (k==='ev'||typeof f[k]==='string')&&Array.from($(k).options).some(o=>o.value===String(f[k])));
 const btn=(action,i,name,extra='')=>`<button type="button" data-w51="${action}" data-i="${i}" ${extra}>${name}</button>`;
 const tell=msg=>{$('w51say').textContent=msg};
 function read(){
  try{
   const val=localStorage.getItem(key);
   if(!blocked&&val===raw)return false;
   const rows=val===null?[]:JSON.parse(val);
   if(!Array.isArray(rows)||rows.length>max||!rows.every(r=>valid(r?.f)&&typeof r.title==='string'&&r.title.length<=32&&
    Array.isArray(r.ids)&&r.ids.every(v=>typeof v==='string'||Number.isInteger(v))&&Number.isFinite(r.at)))throw Error();
   items=rows;raw=val;blocked=false;
  }catch{blocked=true;items=[]}
  back=null;edit=opened=-1;
  return true;
 }
 function write(next,note,old=null){
  try{
   if(blocked||localStorage.getItem(key)!==raw){sync();tell('保存内容が変わりました。一覧を確認してください。');return}
   const value=JSON.stringify(next);
   if(next.length)localStorage.setItem(key,value);else localStorage.removeItem(key);
   items=next;raw=next.length?value:null;back=old;edit=opened=-1;
   render();tell(note);
  }catch{tell('端末の空き容量と保存設定を確認してください。変更は保存できませんでした。')}
 }
 function row(r,i){
  const res=findPapers51(r.f).list;
  const base=new Set(r.ids),add=res.filter(x=>!base.has(x.p.id));
  const unread=res.reduce((n,x)=>n+Number(!READ.has(x.p.id)),0);
  const on=same(r.f,state),details=edit===i,show=opened===i;
  const name=esc(label(r.f));
  const when=new Date(r.at).toLocaleDateString('ja-JP');
  const more=add.length>take?btn('more',i,'さらに'+Math.min(5,add.length-take)+'本'):'';
  const titles=add.slice(0,take).map(({p})=>`<button type="button" data-open="${esc(p.id)}">${p.sub?'限定 ・ ':''}${esc(p.title)}</button>`).join('');
  return `<li><div class="w51row">
   ${btn('load',i,`<strong>${esc(r.title)||name}</strong><small>${on?'表示中 ・ ':''}${res.length}本 ・ 未読 ${unread}本</small>`,`aria-label="${name}を開く"`)}
   ${add.length?btn('added',i,'新着 '+add.length+'本',`aria-expanded="${show}"`):''}
   ${btn('menu',i,'•••',`aria-label="${esc(r.title)||name}の編集" aria-expanded="${details}"`)}
  </div>
  ${show&&add.length?`<div class="w51news"><small>${when} の確認後に追加された研究です。既読の印は変わりません。</small>${titles}${more}${btn('ack',i,add.length+'本の新着表示を消す')}</div>`:''}
  ${details?`<div class="w51actions"><small>${name}<br>新着の基準日　${when}</small>${btn('name',i,'名前を変更')}${i?btn('top',i,'先頭へ'):''}${btn('drop',i,'削除')}</div>`:''}</li>`;
 }
 function render(){
  const cur=fields(state),pos=items.findIndex(r=>same(r.f,cur));
  $('w51count').textContent=blocked?'保存を確認':pos>=0?'この条件は保存済み':items.length?items.length+' / '+max+' 件':'条件を保存';
  if(!root().open)return;
  const bad=cur.q.length>160||typeof quick44!=='undefined'&&quick44.kind(cur.q);
  $('w51body').innerHTML=blocked?'<p>この端末の検索条件を読めません。上書きせずに保護しています。</p>':
   `<div class="w51row"><div><small>いまの条件</small><strong>${esc(label(cur))}</strong></div>
   ${pos>=0?'<small>保存済み</small>':bad?'':items.length>=max?'<small>上限の6件です</small>':btn('save',-1,'＋ 保存')}</div>
   ${bad?'<small>研究のキーワードは160文字以内で入力できます。記録の入力は登録できません。</small>':''}
   ${back?btn('undo',-1,'直前の変更を戻す'):''}
   <ul>${items.map(row).join('')}</ul>
   <small>条件はこの端末だけに6件まで。${items.length?'タップで検索。「新着」は保存・確認後にこのアプリに追加された研究です。':'検索語や絞り込み、並び順をまとめて呼び出せます。'}</small>`;
 }
 function sync(){
  if(!root())return;
  read();render();tell('');
 }
 function display(f,expand){
  clearTimeout(timer);
  Object.assign(state,fields(f));reading48=true;previous48=null;
  $('q').value=state.q;
  for(const k of selects)$(k).value=state[k];
  $('filt').open=false;root().open=expand;
  syncFilters();search();path39.home();
  unfold48=true;quickResult48();
  more69(true);
  if(expand)root().querySelector('summary').scrollIntoView({block:'center'});
  else{root().querySelector('summary').focus({preventScroll:true});toTop()}
 }
 function action(e){
  const el=e.target.closest('[data-w51]');
  if(!el)return;
  if(read()){render();tell('ほかの画面で変更がありました。もう一度選んでください。');return}
  if(blocked)return;
  const k=el.dataset.w51,i=+el.dataset.i,r=items[i],next=items.slice();
  if(k==='save'){
   const f=fields(state);
   if(!valid(f)||items.length>=max||items.some(x=>same(x.f,f))||typeof quick44!=='undefined'&&quick44.kind(f.q)){sync();return}
   return write([...items,{f,title:'',ids:ids(),at:Date.now()}],'この端末に保存しました。');
  }
  if(k==='undo'&&back)return write(back,'変更を戻しました。');
  if(!r)return;
  if(k==='load')return display(r.f,false);
  if(k==='drop')return write(items.filter((_,j)=>i!==j),'検索条件を削除しました。',items);
  if(k==='top')return write([r,...items.filter((_,j)=>i!==j)],'先頭へ移しました。',items);
  if(k==='name'){
   const val=prompt('検索の名前を32文字以内で入力。空欄で元に戻ります。',r.title);
   if(val===null)return;
   if(val.trim().length>32)return tell('名前は32文字以内にしてください。');
   next[i]={...r,title:val.trim()};
   return write(next,'名前を更新しました。',items);
  }
  if(k==='ack'){
   next[i]={...r,ids:ids(),at:Date.now()};
   return write(next,'この条件の新着表示を消しました。既読の印はそのままです。',items);
  }
  if(k==='menu'){edit=edit===i?-1:i;opened=-1}
  if(k==='added'){opened=opened===i?-1:i;take=5;edit=-1}
  if(k==='more')take+=5;
  render();
  $('w51body').querySelector(`[data-w51="${k}"][data-i="${i}"]`)?.focus({preventScroll:true});
 }
 document.addEventListener('DOMContentLoaded',()=>{
  const node=root();
  node.addEventListener('toggle',()=>{
   if(!node.open){edit=opened=-1;$('w51body').replaceChildren()}
   sync();
  });
  node.addEventListener('click',action);
  window.addEventListener('storage',e=>{if(e.key===null||e.key===key)sync()});
  sync();
 });
 return {sync,open:()=>display({q:'',cat:'',sub:false,who:'',ev:0,shelf:'',sort:'rel'},true)};
})();
