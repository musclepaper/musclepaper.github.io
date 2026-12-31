// Stories are composed in memory. The user explicitly saves or shares an image or silent video.
const story31=(()=>{
 const names={gym:'筋トレ',swim:'水泳',hyrox:'HYROX',contest:'大会目標',free:'自由入力'};
 const title={gym:'STRENGTH',swim:'SWIMMING',hyrox:'HYROX',contest:'ROAD TO STAGE',free:'MY DAY'};
 const stamp=d=>isoOf(d).replaceAll('-','.');
 function results(k,d){
  if(k==='contest'){
   const m=stage31.chosen();
   if(!m)return {lines:[],stats:[]};
   const left=Date.parse(m.date+'T00:00:00Z')/86400000-today();
   return {lines:[{label:m.n,value:left===0?'本日':left>0?'あと '+left+' 日':-left+' 日前',sub:m.date.replaceAll('-','.'),best:false}],stats:[]};
  }
  const history=(k==='hyrox'?hyLogs():logs().filter(l=>l.k===(k==='gym'?'g':'s'))).filter(l=>l.d<=d);
  const now=history.filter(l=>l.d===d),past=history.filter(l=>l.d<d);
  const lines=[];
  const add=(label,value,sub='',best=false)=>lines.push({label,value,sub,best});
  let stats=[];
  // Keep daily detail pages separate from automatically selected highlights.
  const pages=[];
  const series=(label,rows)=>{
   const parts=Math.ceil(rows.length/5);
   for(let i=0;i<parts;i++)pages.push({label,value:(i+1)+' / '+parts,sub:'',list:rows.slice(5*i,5*i+5)});
  };
  if(k==='gym'){
   const groups=new Map(),scores=new Map(),byWeight=new Map();
   for(const l of [...past,...now])for(const [n,ss] of l.x)for(const s of ss){
    const [w,r,t]=s;if(kindOf(t)==='u'||!r)continue;
    const id=JSON.stringify([n,w]);
    if(l.d<d){if(!t&&unitOf(n)==='回')scores.set(id,Math.max(r,scores.get(id)||0));continue}
    if(!groups.has(n))groups.set(n,[]);
    groups.get(n).push(s);
    if(!t&&unitOf(n)==='回'&&(!byWeight.has(id)||byWeight.get(id).r<r))byWeight.set(id,{w,r,n});
   }
   for(const [id,{n,w,r}] of byWeight){
    const p=scores.get(id);
    if(p&&r>p&&w>0)add(n,w+'kg × '+r,'同重量の回数ベスト　+'+(r-p)+'回',true);
   }
   const sets=[...groups.values()].reduce((a,v)=>a+v.length,0);
   if(sets)add('ワークセット',sets+(sets===1?' SET':' SETS'),groups.size+'種目');
   groups.forEach((a,n)=>{
    const best=a.slice().sort((u,v)=>v[0]-u[0]||v[1]-u[1])[0];
    if(!lines.some(z=>z.best&&z.label===n&&z.value===best[0]+'kg × '+best[1]))
     add(n,(best[0]?best[0]+'kg × ':'')+best[1]+unitOf(n),a.length+'セット ／ '+(kindOf(best[2])==='f'?'補助あり':kindOf(best[2])==='d'?'ドロップあり':kindOf(best[2])==='p'?'レストポーズ':'トップセット'));
   });
   const list=[];
   groups.forEach((sets,n)=>{
    const chunks=[];
    for(const [w,r,t] of sets){
     const key=(w?w+' kg':'自重・重量なし'),val=r+unitOf(n)+(kindOf(t)==='f'?' 補助':kindOf(t)==='d'?' ドロップ':kindOf(t)==='p'?' レストポーズ':'');
     const last=chunks.at(-1);
     if(last&&last.key===key&&last.values.length<5)last.values.push(val);
     else chunks.push({key,values:[val]});
    }
    chunks.forEach(({key,values})=>list.push([n,key+'   /   '+values.join(' · ')]));
   });
   series((d===today()?'今日':'この日')+'のセット一覧',list);
   stats=[[String(groups.size),'種目'],[String(sets),'セット'],[yen(Math.round(now.reduce((s,l)=>s+rvVol(l),0))),'総重量 kg']];
  }else if(k==='swim'){
   const times=new Map(),prev=new Map();
   for(const l of [...past,...now])for(const e of l.tm||[]){
    const key=e.slice(0,3).join(':'),m=l.d===d?times:prev;
    if(e[3]>0&&(!m.has(key)||e[3]<m.get(key)[3]))m.set(key,e);
   }
   for(const [id,[s,dist,p,t]] of times){
    const old=prev.get(id)?.[3],diff=old==null?0:Math.round(old*100)-Math.round(t*100);
    add(dist+'m '+SWST[s],swT(t),p+'mプール'+(diff>0?'　−'+(diff/100).toFixed(2)+'秒':''),diff>0);
   }
   series((d===today()?'今日':'この日')+'の泳ぎ・各条件の最速',[...times.values()].map(([s,d,p,t])=>[d+' m　'+SWST[s],swT(t)+'   /   '+p+' mプール']));
   const m=now.reduce((s,l)=>s+(l.dist||0),0);
   if(m)add('泳いだ距離',yen(m)+' m','この日の合計');
   stats=[[m?yen(m):'—','距離 m'],[String(times.size),'計時種目'],[String(now.length),'練習記録']];
  }else if(k==='hyrox'){
   for(const l of now){
    const full=hyFull(l),same=full&&now.filter(x=>hyFull(x)&&x.k===l.k&&x.dv===l.dv).sort((a,b)=>a.t-b.t)[0]===l?past.filter(x=>hyFull(x)&&x.k===l.k&&x.dv===l.dv):[];
    const gain=same.length?Math.round(Math.min(...same.map(x=>x.t))*10)-Math.round(l.t*10):0;
    add((l.k==='r'?'大会':'練習')+(full?' ／ 8 RUNS':''),replay37.clock(l.t),hyDvName(l.dv)+(gain>0?'　−'+gain/10+'秒':''),gain>0);
   }
   now.forEach((l,i)=>{
    const rows=l.s.filter(a=>a[0]==='s').map(([,j,t])=>[HYS[j]?.n||'種目',replay37.clock(t)]);
    series('種目別タイム '+(now.length>1?'#'+(i+1):''),rows);
   });
   const runs=now.flatMap(x=>x.s).filter(x=>x[0]==='r').length;
   stats=[[String(runs),'ラン区間'],[String(now.flatMap(x=>x.s).filter(x=>x[0]==='s').length),'種目区間'],[String(now.length),'計時記録']];
  }
  lines.sort((a,b)=>Number(b.best)-Number(a.best));
  return {lines:[...lines,...pages],stats};
 }
// 画像と無音動画で、同じ構図・切り抜き・文字位置を使う。
 const accent36={gym:"#d2fe54",swim:"#6ceafa",hyrox:"#ff925a",contest:"#fada81",free:"#ecb8ff"};
 function layer36(x,o,w,h,p=0){
  const a=o.photo;if(!a)return;
  const z=(o.z||1)*(1+(o.motion==="still"||o.motion==="soft"?0:.045*p)),rot=o.turn||0,flip=rot%2;
  const pw=flip?a.naturalHeight:a.naturalWidth,ph=flip?a.naturalWidth:a.naturalHeight;
  const fit=o.fit==="all",f=(fit?Math.min(w/pw,h/ph):Math.max(w/pw,h/ph))*z;
  x.save();x.beginPath();x.rect(0,0,w,h);x.clip();
  x.translate((w-pw*f)*(o.lr??.5)+pw*f/2,(h-ph*f)*(o.pan??.5)+ph*f/2);
  x.rotate(rot*Math.PI/2);
  x.drawImage(a,-a.naturalWidth*f/2,-a.naturalHeight*f/2,a.naturalWidth*f,a.naturalHeight*f);
  x.restore();
  if(o.shade){x.save();x.globalAlpha=o.shade;x.fillStyle="#030b19";x.fillRect(0,0,w,h);x.restore()}
 }
 function graphic36(x,k,ac,p){
  const tau=Math.PI*2,phase=tau*p,iv="#eff7f1",dark="#08121a";
  const grad=(a,b,c,d,...colors)=>{const g=x.createLinearGradient(a,b,c,d);colors.forEach((z,i)=>g.addColorStop(i/(colors.length-1),z));return g};
  const glow=(x0,y0,r,c)=>{const g=x.createRadialGradient(x0,y0,2,x0,y0,r);g.addColorStop(0,c);g.addColorStop(1,dark+"00");return g};
  const rect=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
  const path=(s,c,width=1,fill=false)=>{x.beginPath();s.forEach(([a,b])=>x.lineTo(a,b));if(fill){x.closePath();x.fillStyle=c;x.fill()}else{x.strokeStyle=c;x.lineWidth=width;x.stroke()}};
  const disk=(r,fill,z=0,y=0)=>{x.fillStyle=fill;x.beginPath();x.arc(z,y,r,0,tau);x.fill()};
  const hoop=(r,c,w,start=0,arc=tau)=>{x.lineWidth=w;x.strokeStyle=c;x.beginPath();x.arc(0,0,r,start,start+arc);x.stroke()};
  x.save();
  rect(0,0,1080,780,grad(0,0,1080,780,"#111f2a",dark));
  rect(0,0,1080,780,glow(710,350,900,ac+"7f"));
  if(k==="gym"){
   // スリーブ側から見たプレート。中心軸の厚み・面取り・目盛りを分けて描く。
   x.translate(592,380);x.rotate(-.34);
   for(let i=-8;i<12;i++)path([[i*95,-680],[i*95,800]],"#ffffff10",2);
   x.save();x.scale(.77,1);
   for(let n=2;n>=0;n--){
    x.save();x.translate((n-1)*84+28*p,0);
    disk(348,grad(-100,-360,0,335,"#aab6b9","#1b2d34","#020506","#445863"),-50);
    disk(348,grad(-210,-270,130,280,"#192832","#05090d","#142128"));
    hoop(341,"#65747b",3);hoop(333,n===0?ac:"#27343a",n===0?12:6);
    x.restore();
   }
   x.translate(-84+28*p,0);
   // 奥のプレートの縁を左端に出す。
   disk(346,grad(-315,-245,175,245,"#536469","#13242c","#09131b"));
   hoop(339,ac,12);hoop(323,"#030811",8);hoop(258,"#080c0e",18);hoop(249,"#77888d",3);
   x.save();x.rotate(p*.36);
   for(let i=0;i<60;i++){x.rotate(tau/60);path([[0,300],[0,i%5?311:320]],i%5?"#516064":iv,i%5?2:5)}
   for(let j=0;j<3;j++){
    x.rotate(tau/3);
    hoop(192,"#758489",67,.25,1.3);hoop(190,"#04080a",64,.25,1.3);
    hoop(188,"#12232a",43,.27,1.26);hoop(278,ac,6,1.65,.54);
   }
   x.restore();
   disk(126,grad(-90,-110,90,110,"#6f8585","#0a111b","#516268"));
   hoop(112,"#09131d",12);hoop(91,ac,7);
   disk(77,grad(-60,-80,0,80,"#121a20","#bccbc9","#29323a","#9daeb4"));
   x.restore();
   const fade=grad(0,-46,0,46,"#0e1b28","#89999d","#f1f3ed","#67777d","#0f1b22","#52676d");
   const start=(-84+28*p)*.77;
   rect(-1000,-45,1000+start,90,fade);
   for(let i=0;i<140;i++)rect(start-74-i*6,-44,2,88,"#07131c61");
   rect(start-72,-60,30,120,fade);rect(start-64,-60,4,120,ac);
  }else if(k==="swim"){
   rect(0,0,1080,780,grad(50,0,995,780,"#062142","#146493","#087f93","#063566"));
   x.translate(540,370);x.rotate(-.35);
   for(let i=-12;i<=12;i++){
    x.beginPath();
    for(let j=-860;j<=860;j+=18)x.lineTo(j,i*38+23*Math.sin(j*.021+i*.73+phase)+9*Math.cos(j*.013-i*.41-phase));
    x.lineWidth=i%4?3:7;x.strokeStyle=i%4?"#88edff29":"#d8fbff34";x.stroke();
   }
   for(let i=-1;i<=1;i++){
    const y=i*355-175;
    path([[-820,y+10],[850,y+10]],"#06253aa0",26);path([[-820,y],[850,y]],"#041d34",8);
    for(let j=-34;j<=35;j++){
     const l=j*28-(p*4%1)*28;
     rect(l,y-13,24,26,Math.abs(Math.floor((j-Math.floor(p*4))/6))%2?ac:"#ffffff");
     rect(l,y-12,23,4,"#ffffff9c");rect(l,y+6,24,6,"#05293e5e");
    }
   }
   path([[-820,1],[412,1]],"#032640c5",31);path([[413,-89],[413,91]],"#032640c5",32);
   for(let i=0;i<56;i++){
    const r=3+i%8*2,v=(i*37+p*630)%1110-530,y=Math.sin(i*41)*97;
    x.beginPath();x.arc(v,y,r,0,tau);x.lineWidth=2;x.strokeStyle=iv+"68";x.stroke();
   }
  }else if(k==="hyrox"){
   x.translate(540,402);x.rotate(-.19);
   for(let i=0;i<28;i++)path([[-845,51*i-689],[841,51*i-689]],"#ffffff12",2);
   for(let i=-5;i<=5;i++){
    const u=205*i+(p*2%1)*205;
    path([[u-212,-327],[u+23,0],[u-212,327],[u-85,327],[u+150,0],[u-85,-327]],i%3?ac:iv,0,true);
    path([[u-59,-326],[u+176,0],[u-59,326]],iv,3);
   }
   x.save();x.rotate(.19);rect(-154,-163,308,326,dark);x.fillStyle=iv;x.textAlign="center";x.font="italic 900 274px Arial";x.fillText("H",0,91);
   rect(-154,142,308*Math.max(.15,p),21,ac);x.restore();
  }else if(k==="contest"){
   for(let i=0;i<5;i++){
    const l=80+i*237,dx=Math.sin(phase+i)*115;
    path([[l,0],[l+dx+240,780],[l+dx-205,780]],grad(l,0,l+dx,780,ac+"80",ac+"00"),0,true);
   }
   x.translate(540,375);disk(286,dark+"cc");hoop(291,ac+"9e",2);
   for(let i=0;i<72;i++){x.rotate(tau/72);path([[0,-253],[0,i%6?-240:-212]],i<Math.round(p*72)?ac:iv+"54",4)}
   for(let i=0;i<3;i++){const y=i===1?-100:0;rect(i*105-147,y,90,91-y,grad(0,-95,0,100,ac,"#b07b38"));rect(i*105-147,y,90,5,iv)}
  }else{
   x.translate(540,360);
   disk(245,grad(0,-245,0,300,iv,ac,"#b86b72"),0,-15*Math.sin(phase));
   for(let j=0;j<=18;j++){
    const a=[[-610,470]];
    for(let i=-610;i<=610;i+=22)a.push([i,46+j*17+65*Math.sin(i*.007+j*.2+phase*.3)+26*Math.cos(i*.017-p*2)]);
    path([...a,[610,470]],dark,0,true);path(a,ac+"cc",3);
   }
  }
  x.restore();
 }
 function poster36(c,o,t=null){
  const x=c.getContext("2d"),tile=o.theme==="ticket",{k,item,stats}=o;
  const ac=o.accent||accent36[k]||"#a6ffe3",paper="#fff7e7",ink=tile?"#0d2327":"#f6fbf9",soft=tile?"#446466":"#bad1d2",base="#09161d";
  const p=t===null ? .42 : Math.max(0,Math.min(1,t)),still=t===null||o.motion==="still",pos=still||o.motion==="soft" ? .42 : p;
  const ease=n=>1-(1-Math.max(0,Math.min(1,n)))**3;
  const rect=(l,y,w,h,col,r=0)=>{x.fillStyle=col;if(!r||typeof x.roundRect!=="function")x.fillRect(l,y,w,h);else{x.beginPath();x.roundRect(l,y,w,h,r);x.fill()}};
  const font=o.type==="fixed"?'Consolas, "Courier New"':"Arial";
  function say(str,l,y,sz,w=904,col=ink,align="left",bold=800,italic=false,face=font){
   let s=String(str??"").trim();if(!s)return;
   const set=()=>{x.font=(italic?"italic ":"")+bold+" "+sz+'px '+face+', "Yu Gothic UI", "Hiragino Sans",sans-serif'};
   set();while(x.measureText(s).width>w&&sz>32){sz-=3;set()}
   if(x.measureText(s).width>w){const pieces=Array.from(s);while(pieces.length&&x.measureText(pieces.join("")+"…").width>w)pieces.pop();s=pieces.join("")+"…"}
   x.fillStyle=col;x.textAlign=align;x.textBaseline="alphabetic";x.fillText(s,l,y);
  }
  function reveal(delay,fn){
   x.save();const f=still?1:ease((p-delay)*6.8);
   x.globalAlpha=f;if(o.motion!=="soft")x.translate(0,(1-f)*66);
   fn();x.restore();
  }
  x.save();x.scale(c.width/1080,c.height/1920);
  rect(0,0,1080,1920,tile?ac:base);
  if(tile){
   rect(45,107,990,1675,paper,42);
   for(let j=0;j<2;j++){x.fillStyle=ac;x.beginPath();x.arc(j?1035:45,1412,31,0,2*Math.PI);x.fill()}
  }
  const artTop=item.list?358:337,artHeight=item.list?165:603;
  if(o.photo&&!tile&&!item.list){
   layer36(x,o,1080,1920,still?0:p);
   const g=x.createLinearGradient(0,0,0,1920);
   for(const [a,z] of [[0,"ed"],[.19,"88"],[.37,"00"],[.48,"69"],[.59,"db"],[.84,"f9"],[1,"ff"]])g.addColorStop(a,base+z);
   rect(0,0,1080,1920,g);
  }else{
   x.save();const inset=tile?88:0,w=1080-2*inset;
   x.beginPath();x.rect(inset,artTop,w,artHeight);x.clip();
   x.translate(inset,artTop);
   if(o.photo){rect(0,0,w,artHeight,base);layer36(x,o,w,artHeight,still?0:p)}
   else{x.scale(w/1080,w/1080);x.translate(0,(artHeight*1080/w-780)/2);graphic36(x,k,ac,pos)}
   x.restore();
   if(!tile&&!item.list){
    const g=x.createLinearGradient(0,758,0,940);g.addColorStop(0,base+"00");g.addColorStop(1,base);rect(0,758,1080,182,g);
   }
  }
  const left=89,right=991,tag=({gym:"GYM",swim:"POOL",hyrox:"HYBRID",contest:"STAGE",free:"DAILY"})[k];
  const badge=o.badge&&item.best?"PERSONAL BEST":o.tag||({contest:"COUNTDOWN",free:"MY HIGHLIGHT"})[k]||"SESSION LOG";
  const head=o.head||({gym:"STRENGTH",swim:"SWIM",hyrox:"HYROX",contest:"ROAD TO STAGE",free:"MY DAY"})[k];
  rect(left,174,26,28,tile?ink:ac);rect(left+33,174,8,28,tile?ink:ac);
  say("MUSCLE  /  PAPER",145,201,34,507,ink,"left",800,false,"Arial");
  say(o.date||tag,right,201,34,345,tile?ink:ac,"right",800,false,"Arial");
  reveal(-.06,()=>say(head,81,313,106,909,ink,"left",900,o.type==="speed"));
  if(item.list){
   say(item.label,left,590,56,680);say(item.value,right,590,40,200,tile?ink:ac,"right");
   item.list.forEach(([n,v],j)=>reveal(.045*j,()=>{
    const y=622+j*149;
    rect(left,y,903,2,ink+"37");
    say(String(j+1+(parseInt(item.value)-1)*5).padStart(2,"0"),left,y+58,36,75,tile?ink:ac);
    say(n,181,y+59,47,810);say(v,181,y+114,42,805,soft,"left",600);
   }));
  }else{
   reveal(.025,()=>{
    rect(left,971,405,68,ac,8);say(badge,left+202,1018,34,372,base,"center",900,false,"Arial");
    if(o.tag&&item.best&&o.badge)say(o.tag,right,1016,35,420,soft,"right");
    say(item.label,left,1130,65,900);
   });
   reveal(.071,()=>say(item.value,81,1303,185,910,tile?ink:ac,"left",900,o.type==="speed"));
   if(o.showSub)reveal(.11,()=>say(item.sub,left,1376,45,895,soft));
  }
  const lineY=1412;
  if(tile){for(let n=0;n<900;n+=30)rect(left+n,lineY,16,3,soft+"a6")}
  else rect(left,lineY,900,2,soft+"63");
  if(stats.length)stats.slice(0,3).forEach(([v,n],j)=>reveal(.13+j*.035,()=>{
   const l=left+308*j;
   say(n,l,1480,34,282,soft);say(v,l,1561,70,280);
   if(j<2)rect(l+283,1459,2,99,soft+"52");
  }));
  if(o.note)reveal(.2,()=>say(o.note,left,stats.length?1647:1550,51,902,ink,"left",720));
  const parts=o.parts||1,index=o.part||0;
  say(o.brand?"@muscle.paper":(tile?"TRAINING   /   PASS":"TRAINING   /   LOG"),left,1725,30,530,tile?soft:ac,"left",700,false,"Arial");
  if(parts>1)say(`${index+1}  /  ${parts}`,right,1725,35,260,ink,"right");
  else if(tile){
   for(let j=0,l=694;l<984;j++){const w=[3,5,11,4,2,7,9,3][j%8];rect(l,1689,w,44,ink);l+=w+3+j%3}
  }else for(let j=0;j<22;j++)rect(right-261+j*12,1692,6,34,j<16?ac:ink+"54");
  if(!still&&parts>1){
   const w=(902-(parts-1)*10)/parts;
   for(let j=0;j<parts;j++){const l=89+j*(w+10);rect(l,1750,w,6,ink+"46");rect(l,1750,w*(j<index?1:j===index?p:0),6,ink)}
  }
  x.restore();
 }
 function paint(c,o){
  const height=o.digest43?.ratio==='feed'?1350:1920;
  if(c.height!==height)c.height=height;
  if(o.digest43)return period43.draw(c,o);
  if(o.theme==="arena"||o.theme==="ticket")return poster36(c,o);
  const {k,item,z,date,note,stats,photo,theme}=o;
  const ctx=c.getContext('2d'),W=1080,H=1920;
  const light=theme==='paper',clear=theme==='clear';
  const bg=light?'#f5f2e9':'#101219',ink=light?'#14212c':'#fcfaf3',tone=light?'#385366':'#d3dbe0';
  const edge=light?'#c73a18':o.accent||{gym:'#d7fe52',swim:'#5deaff',hyrox:'#ff9852',contest:'#ffcc50',free:'#d2a2ff'}[k];
  const font='Arial, "Yu Gothic UI", "Hiragino Sans", sans-serif';
  ctx.clearRect(0,0,W,H);
  const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
  const say=(s,x,y,size,col=ink,max=908,bold=800,align='left',italic=false)=>{
   s=String(s);
   do{ctx.font=(italic?'italic ':'')+bold+' '+size+'px '+font;size-=2}while(ctx.measureText(s).width>max&&size>26);
   if(ctx.measureText(s).width>max){const a=Array.from(s);while(a.length&&ctx.measureText(a.join('')+'…').width>max)a.pop();s=a.join('')+'…'}
   ctx.fillStyle=col;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(s,x,y);
  };
  ctx.save();
  if(!clear){
   rect(0,0,W,H,bg);
   if(photo){
    layer36(ctx,o,W,H);
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,light?'#f5f2e9d9':'#060911bc');g.addColorStop(.39,light?'#f5f2e935':'#06091112');g.addColorStop(.60,light?'#f5f2e9da':'#070a11d9');g.addColorStop(1,light?'#f5f2e9fe':'#070a11fe');
    rect(0,0,W,H,g);
   }else if(!item.list){
    const g=ctx.createRadialGradient(780,560,30,750,560,850);
    g.addColorStop(0,edge+(light?'35':'55'));g.addColorStop(1,edge+'00');rect(0,0,W,H,g);
    ctx.save();ctx.translate(510,612);ctx.scale(1,.78);ctx.rotate(-.26);
    for(let i=-4;i<=4;i++){
     ctx.beginPath();
     if(k==='swim'){
      ctx.moveTo(-900,i*62);for(let j=-900;j<900;j+=480)ctx.bezierCurveTo(j+170,i*62-230,j+300,i*62+230,j+480,i*62);
     }else if(k==='gym'){
      ctx.ellipse(i*73,0,180,280,0,0,Math.PI*2);
     }else if(k==='hyrox'){
      ctx.moveTo(i*125-90,-226);ctx.lineTo(i*125+60,0);ctx.lineTo(i*125-90,226);
     }else ctx.arc(105,0,(i+5)*41,0,Math.PI*2);
     ctx.strokeStyle=edge;ctx.globalAlpha=1-Math.abs(i)*.173;ctx.lineWidth=i===0?17:6;ctx.stroke();
    }
    ctx.restore();
   }
  }else{ctx.shadowColor='#000b';ctx.shadowBlur=13;ctx.shadowOffsetY=4}
  rect(83,196,48,12,edge);say('MUSCLE  /  PAPER',151,218,36,ink,480,800);
  if(date)say(date,996,218,36,ink,385,650,'right');
  say(o.head||title[k],80,331,88,ink,920,900,'left',true);
  if(item.list){
   if(photo&&!clear)rect(62,365,956,992,bg+'ba');
   say(item.label,88,444,56,edge,708);
   say(item.value,990,444,45,ink,161,700,'right');
   item.list.forEach(([label,v],i)=>{
    const y=486+i*173;
    rect(90,y,900,2,ink+'60');
    say(String(i+1+(parseInt(item.value)-1)*5).padStart(2,'0'),92,y+66,39,edge,84);
    say(label,192,y+66,54,ink,781);
    say(v,192,y+136,46,tone,782,650);
   });
  }else{
  if(o.badge&&item.best){
   rect(86,897,407,73,edge);say('PERSONAL BEST',289,946,39,light?'#fff':'#101219',385,900,'center',true);
  }else say(k==='free'?'MY HIGHLIGHT':k==='contest'?'COMPETITION':'SESSION LOG',87,950,40,edge);
  say(item.label,84,1050,61);
  say(item.value,76,1243,195,ink,926,900,'left',true);
  if(o.showSub)say(item.sub,90,1323,43,tone);
  }
  rect(87,1380,906,3,ink+'70');
  if(stats.length)stats.forEach(([v,n],i)=>{say(n,89+i*309,1461,34,tone,285,650);say(v,86+i*309,1548,73,ink,283,800)});
  if(note)say(note,85,stats.length?1651:1550,49,ink);
  if(o.brand)say('@muscle.paper',88,1747,37,edge,880,700);
  ctx.restore();
 }
 // 期間まとめ。画面内に数える量だけを持つ。種目名・メモ・大会・個人目標は取り込まない。
 const period43=(()=>{
  const sport=['gym','swim','hyrox'],tag=['GYM','SWIM','HYROX'];
  const fields={
   days:['記録した日','日'],entries:['練習記録','件'],
   sets:['筋トレのワークセット','セット'],meters:['泳いだ距離','m'],splits:['水泳の計時','本'],
   runs:['HYROXのラン','区間'],stations:['HYROXの種目','区間']
  };
  const range=n=>Array.from({length:n},(_,i)=>i);
  const keys=Object.keys(fields);
  const fromISO=s=>Date.parse(s+'T00:00:00Z')/86400000;
  const offset=(day,n)=>{const d=new Date(day*86400000);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+n,1)/86400000};
  const num=v=>v.toLocaleString('ja-JP',{maximumFractionDigits:1});
  function history(){
   const m=new Map();
   const cell=day=>{
    if(!m.has(day))m.set(day,{gym:0,swim:0,hyrox:0,sets:0,meters:0,splits:0,runs:0,stations:0});
    return m.get(day);
   };
   for(const l of logs()){
    if(l.d>today())continue;
    if(l.k==='g'){
     let n=0;
     for(const [,sets] of l.x)for(const [,reps,t] of sets)if(kindOf(t)!=='u'&&reps>0)n++;
     if(n){const h=cell(l.d);h.gym++;h.sets+=n}
    }else if(l.k==='s'){
     const n=(l.tm||[]).filter(x=>x[3]>0).length,meters=+l.dist||0;
     if(n||meters>0){const h=cell(l.d);h.swim++;h.meters+=Math.max(0,meters);h.splits+=n}
    }
   }
   for(const l of hyLogs()){
    if(l.d>today())continue;
    const h=cell(l.d);h.hyrox++;
    for(const [k] of l.s){if(k==='r')h.runs++;if(k==='s')h.stations++}
   }
   return m;
  }
  function group(h,active,end,n,omitted){
   const days=range(n).map(i=>{
    const d=end-n+i+1,x=!omitted.has(d)&&h.get(d),counts=sport.map(k=>active.includes(k)&&x?x[k]:0),entries=counts.reduce((a,b)=>a+b,0);
    return {d,counts,entries,days:+!!entries,sets:counts[0]?x.sets:0,
     meters:counts[1]?x.meters:0,splits:counts[1]?x.splits:0,
     runs:counts[2]?x.runs:0,stations:counts[2]?x.stations:0};
   });
   const sum=k=>days.reduce((s,z)=>s+z[k],0);
   const stats=Object.fromEntries(keys.map(k=>[k,sum(k)]));
   const sports=sport.map((_,i)=>days.filter(z=>z.counts[i]).length);
   return {days,stats,sports};
  }
  function limits(day,mode){
   if(mode==='month'){
    const a=offset(day,0),b=Math.min(today(),offset(day,1)-1);
    return [a,b];
   }
   return [day-Number(mode)+1,day];
  }
  function build(h,active,day,mode,omitted){
   const [a,b]=limits(day,mode),n=b-a+1;
   const now=group(h,active,b,n,omitted),prev=group(h,active,a-1,n,omitted);
   const shown=[],hidden=[];
   for(let d=a-n;d<=b;d++){
    const sports=sport.filter(k=>active.includes(k)&&h.get(d)?.[k]);
    if(!sports.length)continue;
    if(omitted.has(d))hidden.push(d);
    if(d>=a)shown.push({d,sports});
   }
   return {...now,prev:hidden.length?{}:prev.stats,a,b,n,mode,shown,hidden};
  }
  const styles='<style>'+
   '#stDialog #s31 #ssDigest43{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;min-height:44px;padding:9px 13px;background:#e4f1eb;color:#154e45;border:1px solid #b8d8cc;border-radius:13px;margin:0 0 11px;font-size:15px;font-weight:750;line-height:1.4;text-align:left}#stDialog #s31 #ssDigest43 span{font-size:12px;font-weight:600}#stDialog #s31 #ssDigest43[aria-pressed=true]{color:#f2fff7;background:#104b47;border:1px solid transparent;margin-bottom:5px}'+
   '#stDialog #s31 .wrap43{display:grid;gap:8px;min-width:0}#stDialog #s31 .wrap43 *{min-width:0;box-sizing:border-box}#stDialog #s31 .wrap43 :is(select,input,button){font:inherit;height:auto;min-height:41px;border-radius:10px;color:#153c3c;background:#fff;border:1px solid #b8d2ce;padding:6px 8px;margin:0;width:100%;font-size:14px;line-height:1.35}#stDialog #s31 .wrap43 button{font-weight:700;cursor:pointer;touch-action:manipulation}#stDialog #s31 .wrap43 button:disabled{opacity:.4;cursor:default}'+
   '#stDialog #s31 .wrap43 .strip43{display:grid;gap:4px;grid-template-columns:repeat(3,minmax(0,1fr))}#stDialog #s31 .wrap43 .date43{grid-template-columns:42px minmax(0,1fr) 42px}#stDialog #s31 .wrap43 .range43{grid-template-columns:repeat(4,minmax(0,1fr))}#stDialog #s31 .wrap43 .strip43 button{padding-inline:1px;font-size:13px}#stDialog #s31 .wrap43 .date43 button{font-size:19px;line-height:1.1}#stDialog #s31 .wrap43 .date43 input{font-size:16px;text-align:center}'+
   '#stDialog #s31 .wrap43 button[aria-pressed=true]{background:#105448;color:white;border-color:#115343}#stDialog #s31 .wrap43 .strip43.sports43 button[aria-pressed=true]{background:#dbf2e6;color:#0a5742;border-color:#88beae}#stDialog #s31 .wrap43 .sports43 button[aria-pressed=true]:before{content:"✓ ";font-size:12px}#stDialog #s31 .wrap43 .caption43{font-size:12px;line-height:1.45;color:#1a5449}#stDialog #s31 .wrap43 .small43{background:#eef6f3;padding:8px;border-radius:12px}#stDialog #s31 .wrap43 button.quick43{width:auto;min-height:32px;background:none;border:0;text-decoration:underline;font-weight:700;padding:2px 5px;font-size:13px}#stDialog #s31 .wrap43 .range43 button{min-height:37px}'+
   '#stDialog #s31 #ssPaint43,#stDialog #s31 #ssLook43{font-size:14px}#stDialog #s31 #ssCore43{margin:0}#stDialog #s31 #ssCore43 summary{font-weight:750;color:#154e45;font-size:13px;cursor:pointer}#stDialog #s31 #ssCore43 p{font-size:13px;line-height:1.6;white-space:pre-line}#stDialog #s31 .wrap43 .tally43{display:flex;align-items:center;justify-content:space-between;gap:4px}#stDialog #s31 .wrap43 .tally43 select{flex:1;width:auto}#stDialog #s31 .wrap43 .tally43 label{font-weight:650;flex-shrink:0;width:auto;font-size:13px;margin:0}'+
   '#stDialog #s31 .wrap43 .dprev43{display:flex;align-items:center;gap:8px;margin:0;line-height:1.3;font-size:13px;font-weight:650}#stDialog #s31 .wrap43 .dprev43 input{height:18px;width:18px;margin:0;min-height:18px}#stDialog #s31 #ssDigest43:disabled{opacity:.55}#stDialog #s31 #ssDigest43:focus-visible,#stDialog #s31 .wrap43 button:focus-visible{outline:3px solid #2595c3;outline-offset:1px}'+
   '#stDialog #s31 .wrap43 .days43{max-height:245px;overflow:auto;overscroll-behavior:contain;display:grid;gap:5px}#stDialog #s31 .wrap43 .days43 button{display:flex;align-items:center;justify-content:space-between;gap:6px;text-align:left;font-size:12px}#stDialog #s31 .wrap43 .days43 button span{font-size:13px;flex:none}#stDialog #s31 .wrap43 .days43 button[aria-pressed=true]{background:#d7ebdf;color:#113b35;border-color:#aed6c5}'+
   '</style>';
  const button=(id,t,more='')=>'<button type="button" id="ss'+id+'43" '+more+'>'+t+'</button>';
  const html=styles+button('Digest','練習まとめ<span>7日〜1か月</span>','aria-pressed="false" aria-controls="ssWrap43"')+
    '<div class="wrap43" id="ssWrap43" hidden>'+
    '<div class="strip43 range43" role="group" aria-label="集計する期間">'+['7','14','28','month'].map((k,i)=>button('Range'+i,k==='month'?'月ごと':k+'日','data-period43="'+k+'"')).join('')+'</div>'+
    '<div class="strip43 date43">'+button('Back','‹','aria-label="前の期間"')+'<input type="date" id="ssEnd43" aria-label="期間の最終日または対象月の日付" min="2019-01-01" max="'+isoOf(today())+'">'+button('Next','›','aria-label="次の期間"')+'</div>'+
    '<div class="strip43 sports43" role="group" aria-label="まとめる競技">'+sport.map((k,i)=>button('Sport'+i,names[k],'data-sport43="'+k+'"')).join('')+'</div>'+
    '<div class="tally43" id="ssTally43"><label for="ssMetric43">主役</label><select id="ssMetric43"></select></div>'+
    '<div id="ssCaption43" class="caption43" role="status"></div>'+
    '<details id="ssCore43" class="small43"><summary>対象日を選ぶ・内訳・比較</summary>'+
    '<small>日を押すと集計から外せます。元の記録は変わりません。</small><div id="ssDays43" class="days43"></div>'+
    button('AllDays','除外をすべて戻す','class="quick43"')+
    '<p id="ssBreak43"></p><label class="dprev43"><input id="ssPrev43" type="checkbox">直前の同じ日数と比べた差を入れる</label>'+
    '<small>前の期間に同じ項目の記録がなければ差は出しません。記録のない日は休みと判定しません。</small></details>'+
    '<div id="ssEmpty43" hidden><small>この条件の記録がありません。競技や期間を変えてください。</small>'+button('Recent','直近の記録へ','class="quick43"')+button('Now','今日へ','class="quick43"')+'</div></div>';
  const options='<select id="ssLook43" aria-label="まとめの配置" hidden><option value="tiles">タイル</option><option value="chart">推移グラフ</option><option value="compare">前回比較</option><option value="total">合計のみ</option></select>'+
   '<select id="ssPaint43" aria-label="まとめの背景" hidden><option value="deep">深緑</option><option value="ivory">アイボリー</option><option value="indigo">夜の青</option></select>'+
   '<select id="ssRatio43" aria-label="まとめ画像の比率" hidden><option value="story">縦 9:16</option><option value="feed">縦 4:5</option></select>';
  function mount(body,enter,leave,render,initial){
   const get=k=>body.querySelector('#ss'+k+'43'),btn=get('Digest');
   let active=false,h=null,report=null,chosen=[...sport],period='7',last=Math.min(initial||today(),today()),measure='days',preferred='days',latest=null;
   const date=get('End'),minimum=fromISO(date.min),omitted=new Set();
   let sourceDay=last;
   const update=()=>{
    const ok=Number.isInteger(last)&&last>=minimum&&last<=today();
    report=ok?build(h,chosen,last,period,omitted):null;
    const r=report;
    const empty=!r?.stats.entries;
    get('Empty').hidden=!empty;get('Tally').hidden=empty;get('Core').hidden=!r?.shown.length;
    const list=get('Days'),top=list.scrollTop;
    list.innerHTML=(r?.shown||[]).map(({d,sports})=>'<button type="button" data-day43="'+d+'" aria-pressed="'+!omitted.has(d)+'"><span>'+stamp(d).slice(5)+'</span>'+sports.map(k=>names[k]).join('・')+'<span>'+(omitted.has(d)?'除外中':'✓ 含む')+'</span></button>').join('');
    list.scrollTop=top;get('AllDays').hidden=!omitted.size;
    get('Back').disabled=!r||r.a<=minimum;
    get('Next').disabled=!r||r.b>=today();
    for(const b of body.querySelectorAll('[data-period43]'))b.setAttribute('aria-pressed',String(b.dataset.period43===period));
    for(const b of body.querySelectorAll('[data-sport43]'))b.setAttribute('aria-pressed',String(chosen.includes(b.dataset.sport43)));
    latest=null;
    for(const [d,v] of h)if(chosen.some(k=>v[k])&&(latest==null||d>latest))latest=d;
    get('Recent').hidden=latest===null;
    get('Caption').textContent=!ok?'今日までの有効な日付を選んでください。':stamp(r.a)+' 〜 '+stamp(r.b)+'　'+r.stats.days+'日・'+r.stats.entries+'件';
    if(r?.hidden.length)get('Caption').textContent+=' ／ 除外あり・比較はオフ';
    if(empty){get('Break').textContent='';get('Prev').disabled=true;get('Metric').replaceChildren();render();return}
    measure=r.stats[preferred]?preferred:'days';
    get('Metric').replaceChildren(...keys.filter(k=>r.stats[k]).map(k=>new Option(fields[k][0]+'　'+num(r.stats[k])+fields[k][1],k)));
    get('Metric').value=measure;
    get('Prev').disabled=!r.prev[measure];
    get('Look').querySelector('[value=compare]').disabled=!r.prev[measure];
    if(!r.prev[measure]&&get('Look').value==='compare')get('Look').value='total';
    get('Break').textContent=keys.filter(k=>r.stats[k]).map(k=>fields[k][0]+'　'+num(r.stats[k])+fields[k][1]).join('\n')+
      '\n'+(r.hidden.length?'この期間か直前の期間に除外した日があるため比較を止めています。':r.prev[measure]?'前の期間　'+stamp(r.a-r.n)+'〜'+stamp(r.a-1)+' ／ '+num(r.prev[measure])+fields[measure][1]:'前の期間にこの項目はありません。');
    render();
   };
   function go(day){
    last=Math.max(minimum,Math.min(today(),day));
    date.value=isoOf(last);update();
   }
   btn.onclick=()=>{
    if(active){
     if(!leave())return;
     active=false;h=null;report=null;omitted.clear();get('Core').open=false;
    }else{
     if(!enter())return;
     active=true;h=history();
     const selectedDay=fromISO(body.querySelector('#ssDate').value);
     if(Number.isInteger(selectedDay)&&selectedDay>=minimum&&selectedDay<=today()&&selectedDay!==sourceDay){
      sourceDay=last=selectedDay;
     }
    }
    btn.setAttribute('aria-pressed',String(active));
    btn.innerHTML=active?'練習まとめ<span>1件に戻る ×</span>':'練習まとめ<span>7日〜1か月</span>';
    get('Wrap').hidden=get('Look').hidden=get('Paint').hidden=!active;
    get('Prev').checked=false;
    if(active)go(last);else render();
   };
   get('Back').onclick=()=>go(report.a-1);
   get('Next').onclick=()=>go(period==='month'?report.b+1:report.b+report.n);
   get('Now').onclick=()=>go(today());
   get('Recent').onclick=()=>{if(latest!==null)go(latest)};
   get('AllDays').onclick=()=>{omitted.clear();update()};
   get('Wrap').onclick=e=>{
    const k=e.target.closest('button')?.dataset;if(!k)return;
    if(k.day43){
     const day=+k.day43;
     if(omitted.has(day))omitted.delete(day);else omitted.add(day);
     update();
     get('Days').querySelector('[data-day43="'+day+'"]')?.focus({preventScroll:true});
    }
    if(k.period43){period=k.period43;update()}
    if(k.sport43){
     const s=k.sport43;
     if(!chosen.includes(s))chosen.push(s);
     else if(chosen.length>1)chosen=chosen.filter(x=>x!==s);
     else{get('Caption').textContent='1競技以上を選びます。ほかの競技を先に追加してください。';return}
     update();
    }
   };
   date.onchange=()=>{last=fromISO(date.value);update()};
   get('Metric').onchange=()=>{preferred=get('Metric').value;update()};
   function value(){
    if(!active||!report?.stats.entries)return null;
    const m=measure,unit=fields[m][1],stats=report.stats,v=stats[m],prior=report.prev[m];
    const look=get('Look').value;
    get('Prev').parentElement.hidden=look==='compare';
    const change=(look==='compare'||get('Prev').checked)&&prior?(v===prior?'±0':(v>prior?'+':'−')+num(Math.abs(v-prior)))+unit:'';
    return {...report,m,unit,change,metric:fields[m][0],value:num(v),look,palette:get('Paint').value,ratio:get('Ratio').value};
   }
   return {is:()=>active,value,hideExtra:()=>{get('Prev').checked=false;get('Look').value='total'}};
  }
  // 同じ座標で1080×1920の画像と720×1280の無音動画を描く。
  function draw(canvas,o,progress=null){
   const x=canvas.getContext('2d'),r=o.digest43;
   const light=r.palette==='ivory',blue=r.palette==='indigo',minimal=r.look==='total',photo=!!o.photo,compact=canvas.height===1350;
   // 4:5 は上下を詰め、写真を枠に再配置する。文字や日別データは切り落とさない。
   const Y=v=>compact?Math.round((v-120)*.75):v;
   const bg=light?'#f6f1e7':blue?'#131732':'#072725',plate=light?'#fffdf7':blue?'#22294d':'#163c38';
   const fg=light?'#182c31':'#f9fffb',sub=light?'#4d6063':blue?'#c4caea':'#b5d9ce';
   const accent=o.accent||(blue?'#b7a3ff':light?'#ffa773':'#d5fa79'),dark='#122a2e',hero=photo?'#ffffff':fg;
   const tint=light?dark:accent,keys=[accent,'#56deeb','#ffa178'];
   if(keys[0]==='#69e8fc')keys[1]='#bfaaff';
   if(['#ffad79','#ff9db4'].includes(keys[0]))keys[2]='#e3ee7d';
   if(light&&!o.accent)keys[0]='#b7e979';
   const motion=progress===null?'still':o.motion;
   const p=motion==='still'?1:Math.min(1,Math.max(0,progress));
   const ease=f=>1-(1-Math.max(0,Math.min(1,f)))**3;
   const heavy=o.type==='fixed'?'Consolas, "Courier New"':'Arial';
   function text(s,l,y,size,w,col=fg,align='left',bold=800,type='Arial',italic=false){
    if(s==null||!String(s).trim())return;
    s=String(s).trim();
    if(compact)size=Math.round(size*(size>65 ? .76 : .86));
    const font=()=>{x.font=(italic?'italic ':'')+bold+' '+size+'px '+type+', "Yu Gothic UI", "Hiragino Sans", sans-serif'};
    font();if(x.measureText(s).width>w){size=Math.max(26,Math.floor(w*size/x.measureText(s).width));font()}
    x.fillStyle=col;x.textAlign=align;x.textBaseline='alphabetic';x.fillText(s,l,Y(y),w);
    return Math.min(w,x.measureText(s).width);
   }
   function box(l,y,w,h,c,rad=0){
    h=Y(y+h)-Y(y);y=Y(y);
    x.fillStyle=c;if(!rad||!x.roundRect)x.fillRect(l,y,w,h);
    else{x.beginPath();x.roundRect(l,y,w,h,rad);x.fill()}
   }
   function pop(delay,fn){
    x.save();const z=ease((p-delay)*4);x.globalAlpha=z;
    if(motion==='dynamic')x.translate(0,32*(1-z));fn(z);x.restore();
   }
   const ink=photo?accent:tint;
   x.save();x.scale(canvas.width/1080,canvas.width/1080);box(0,0,1080,1920,bg);
   const cut=minimal?1120:757;
   if(photo){
    x.save();layer36(x,o,1080,Y(cut),motion==='dynamic'?p:0);
    const g=x.createLinearGradient(0,0,0,Y(cut));
    g.addColorStop(0,'#061624ad');g.addColorStop(.31,'#041a2268');g.addColorStop(.65,'#062029a9');g.addColorStop(1,'#031f28e0');
    box(0,0,1080,cut,g);x.restore();
   }else{
    const g=x.createRadialGradient(890,Y(cut)*.64,15,890,Y(cut)*.64,620);
    g.addColorStop(0,accent+(light?'aa':'34'));g.addColorStop(1,accent+'00');box(0,0,1080,cut,g);
    x.save();x.beginPath();x.rect(0,0,1080,Y(cut));x.clip();
    x.translate(952,Y(cut)*.75);x.rotate(-.58);
    for(let i=0;i<11;i++){
     const w=112+i*38;
     x.strokeStyle=(light?dark:accent)+(i%3===0?'58':'32');x.lineWidth=i%3===0?5:2;
     x.beginPath();x.arc(0,0,w,0,Math.PI);x.lineTo(-w,-1000);x.moveTo(w,0);x.lineTo(w,-1000);x.stroke();
    }
    x.restore();
   }
   const a=82,b=998;
   for(let i=0;i<3;i++)box(a+i*14,209-i*9,10,17+i*9,ink,3);
   text('MUSCLE  /  PAPER',140,225,32,469,hero);
   const label=o.date?stamp(r.a)+' – '+stamp(r.b):r.n+' DAYS';
   text(label,b,225,35,421,hero,'right',750);
   pop(-.05,()=>{
    const top=minimal?399:351;
    text(o.head||'TRAINING RECAP',a,top,81,900,hero,'left',900,heavy,o.type==='speed');
    box(a,top+47,298,56,accent,27);
    text(o.tag||'MY RECORD',a+149,top+86,30,260,dark,'center',850);
    text(r.metric,404,top+88,43,586,hero,'left',700);
   });
   pop(.015,()=>{
    const y=minimal?818:665,size=minimal?320:216;
    const v=text(r.value,a-8,y,size,655,hero,'left',900,heavy);
    text(r.unit,a+v+22,y-4,r.unit.length===1?104:65,219,hero,'left',800);
   });
   if(minimal){
    box(a,948,916,2,hero+'52');
    text(r.n+' DAYS   /   '+(r.mode==='month'?'MONTHLY LOG':'TRAINING LOG'),a,1025,38,940,hero);
   }else if(r.look==='compare'){
    const values=[r.prev[r.m],r.stats[r.m]],max=Math.max(...values);
    text('直前の'+r.n+'日と比較',a,840,42,605);
    text('PERIOD  /  '+r.n+'D',b,840,36,280,tint,'right');
    values.forEach((v,i)=>pop(.13+.14*i,z=>{
     const top=950+i*242,w=916*v/max;
     const span=i?[r.a,r.b]:[r.a-r.n,r.a-1];
     text(o.date?span.map(stamp).join(' – '):i?'今回':'前回',a,top,41,525,fg);
     text(num(v)+' '+r.unit,b,top,63,368,fg,'right',850,heavy);
     box(a,top+40,916,94,plate,14);
     box(a,top+40,w*(motion==='dynamic'?z:1),94,i?(light?dark:accent):sub,14);
    }));
   }else{
    const chart=r.look==='chart';
    text(chart?r.metric+'（'+r.unit+'）':'記録のある日',a,834,42,575,fg);
    text(chart?'DAILY   /   '+r.n:r.stats.days+' / '+r.n+' 日',b,834,35,345,tint,'right',800);
    if(!chart){
     const count=Math.ceil(r.n/7),gap=10,w=(916-6*gap)/7,h=Math.min(222,(481-gap*(count-1))/count);
     const top=865+(481-(h+gap)*count+gap)/2;
     r.days.forEach((d,i)=>pop(.08+i*.44/r.n,()=>{
      const col=i%7,l=a+col*(w+gap),y=top+Math.floor(i/7)*(h+gap);
      const active=d.entries>0;
      box(l,y,w,h,active?(light?'#193837':'#f1faf5'):plate,15);
      const n=o.date?isoOf(d.d).slice(-2):String(i+1).padStart(2,'0');
      text(n,l+w/2,y+h*.55,Math.min(56,h*.49),w-8,active?(light?'#fafbf6':dark):sub,'center',750,heavy);
      const marks=d.counts.map((v,j)=>v?keys[j]:null).filter(Boolean);
      marks.forEach((c,j)=>{
       const wd=26,dx=l+w/2+((j-(marks.length-1)*.5)*(wd+6))-wd/2;
       box(dx-1,y+h*.72-1,wd+2,14,dark+'4a',7);box(dx,y+h*.72,wd,12,c,6);
      });
     }));
     const ids=r.sports.map((count,j)=>count?j:-1).filter(i=>i>=0);
     ids.forEach((j,i)=>{
      const left=a+i*(916/ids.length);
      box(left,1380,40,19,keys[j],6);
      text(tag[j],left+55,1400,32,205,fg);
     });
    }else{
     const values=r.days.map(z=>z[r.m]),max=Math.max(...values),bw=916/r.n;
     const margin=Math.min(8,bw*.16);
     for(let j=0;j<=4;j++)box(a,876+j*110,916,2,fg+'20');
     values.forEach((v,i)=>{
      const left=a+bw*i+margin,w=bw-2*margin;
      if(!v){box(left,1309,w,7,fg+'5a',3);return}
      pop(.08+i*.44/r.n,z=>{
       const h=Math.max(7,435*v/max)*(motion==='dynamic'?z:1);
       box(left,1316-h,w,h,light?'#315354':accent+(v===max?'ff':'af'),Math.min(11,w/2));
       if(light&&h>13)box(left,1316-h,w,Math.min(16,h),accent,5);
      });
     });
     text(o.date?isoOf(r.a).slice(5).replace('-','/'):'01',a,1380,36,165,sub);
     text('MAX   '+num(max)+' '+r.unit,540,1380,40,550,tint,'center');
     text(o.date?isoOf(r.b).slice(5).replace('-','/'):String(r.n).padStart(2,'0'),b,1380,36,165,sub,'right');
    }
   }
   const bottom=minimal?1188:1440;
   if(o.showStats43){
    const pairs=[['GYM',r.stats.sets+' セット'],['SWIM',r.stats.meters?num(r.stats.meters)+' m':r.stats.splits+' 計時'],['HYROX',r.sports[2]+' 日']].filter((v,i)=>r.sports[i]);
    const w=(916+12)/pairs.length;
    pairs.forEach(([n,v],i)=>pop(.27+i*.04,()=>{
     const left=a+i*w;
     box(left,bottom,w-12,minimal?215:147,plate,19);
     text(n,left+23,bottom+(minimal?65:48),33,w-57,sub);
     text(v,left+23,bottom+(minimal?163:111),minimal?72:52,w-57,fg,'left',800,heavy);
    }));
   }
   if(r.change)text('直前の'+r.n+'日と比較　'+r.change,a,minimal?1514:1650,40,909,tint,'left',750);
   if(o.note)text(o.note,a,minimal?1610:1717,46,918,fg,'left',700);
   box(a,1760,916,2,fg+'46');
   text(o.brand?'@muscle.paper':(o.tag||'TRAINING')+'   /   LOG',a,1817,32,619,sub);
   text(r.mode==='month'?'MONTHLY':r.n+'D  RECAP',b,1817,32,270,sub,'right');
   x.restore();
  }
  return {mount,html,options,draw};
 })();

 function open(body,dispose,selected,id,day,videoDefault=false,linked=null,choice=''){
  let k0=names[selected]?selected:desk29.current();
  if(!names[selected]&&!linked){
   const available=k=>results(k,Number.isInteger(day)?day:today()).lines.length;
   if(!names[k0]||!available(k0))k0=["gym","swim","hyrox","contest"].find(available)||"free";
  }
  const arr=k0==='hyrox'?hyLogs():logs();
  const initial=Number.isInteger(day)?day:arr.find(l=>l.id===id)?.d;
  const field=(i,l,txt,n=26)=>`<label>${l}<input id="${i}" maxlength="${n}" placeholder="${txt}" autocomplete="off"></label>`;
  const toggle=(i,l,on=true)=>`<label><input type="checkbox" id="${i}" ${on?'checked':''}> ${l}</label>`;
  const palette=[["","競技色"],["#69e8fc","水色"],["#ffad79","オレンジ"],["#d2fe54","ライム"],["#ff9db4","ピンク"],["#ece1b3","サンド"]];
   const editor=`<div class="ssOpts"><select id="ssTheme" aria-label="デザイン">${linked?'':'<option value="arena">ポスター</option><option value="ticket">チケット</option>'}<option value="night">ナイト</option><option value="paper">ペーパー</option><option value="clear">透明背景</option></select>
    ${linked?'':period43.options}
    <div class="ssSwatches" aria-label="差し色">${palette.map(([v,l])=>`<button type="button" data-tint36="${v}" style="--tint:${v||"linear-gradient(130deg,#ccff54,#68eafa,#fa985e)"}" aria-label="${l}" title="${l}"></button>`).join("")}</div>
    <label class="btn ssAdd">写真を選ぶ<input type="file" id="ssPhoto" accept="image/jpeg,image/png,image/webp,image/heic"></label><button type="button" id="ssClear" hidden>写真を外す</button>
    <button type="button" id="ssLarge" aria-pressed="false">大きく見る</button>
    <label class="ssLine"><input type="checkbox" id="ssSafe">余白ガイド</label></div>`;
   const custom=`<div id="ssCrop" hidden><small>端末内で合成します。写っている人や場所が特定されないか確認してください。</small>
    <label>表示<select id="ssFit"><option value="cover">枠を埋める</option><option value="all">写真全体</option></select></label>
    <label>拡大<input type="range" id="ssZoom" min="1" max="3" step="0.05" value="1"></label>
    <label>左右位置<input type="range" id="ssPanX" min="0" max="1" step=".01" value=".5"></label>
    <label>上下位置<input type="range" id="ssPan" min="0" max="1" step=".01" value=".5"></label>
    <label>暗くする<input type="range" id="ssShade" min="0" max=".75" step=".05" value="0"></label>
    <div class="stGrid"><button type="button" class="btn" id="ssTurn">90°回転</button><button type="button" class="btn" id="ssOrigin">配置を戻す</button></div>
    <button type="button" class="btn" style="width:100%;margin-top:8px" id="ssExtract">写真を外して色だけ使う</button>
    <small>色だけ使うと写真は消え、読みやすい明るさに補正した差し色が残ります。</small></div>
    <details id="ssDetails" class="ssEdit"><summary>タイトル・書体・見せる情報</summary>
    ${field("ssHead","タイトル（任意）","例　胸の日、朝スイム",26)}
    <div class="stGrid" id="ssCustom"><label>書体<select id="ssType"><option value="speed">斜体</option><option value="plain">太字</option><option value="fixed">等幅</option></select></label>
    <label>ラベル<select id="ssTag"><option value="">自動</option><option>MORNING</option><option>NIGHT</option><option>TEAM DAY</option><option>RECOVERY</option><option>RACE DAY</option></select></label></div>
    <div class="ssSwitch">${toggle('ssShowDate','日付',false)}${toggle('ssStats','合計')}${toggle('ssSub','補足')}${toggle('ssBest','自己ベスト')}${toggle('ssBrand','アカウント名',false)}</div>
    <button type="button" class="btn" id="ssMin">日付・合計などをまとめて隠す</button>
    <small>記録名・大会名・中央の文字・入力した文章は残ります。日付を含む内容も確認してください。</small></details>
    <small class="ssProof" id="ssProof"></small>`;
  body.innerHTML=`<style>#stDialog #s31 .ssMain{grid-template-columns:minmax(0,1fr) minmax(108px,35%);gap:10px}
#stDialog #s31 .ssFrame{position:relative;box-shadow:0 5px 20px #1e344236}
#stDialog #s31 .ssFrame canvas{display:block;width:100%;height:auto}
#stDialog #s31 .ssOpts{display:grid;min-width:0;gap:7px;align-content:start}
#stDialog #s31 .ssOpts select{min-height:44px;margin:0;width:100%;min-width:0}
#stDialog #s31 .ssOpts .ssAdd{display:flex;justify-content:center;width:100%;min-height:44px;font-weight:700;background:#115854;color:white;border:0}
#stDialog #s31 .ssOpts .ssAdd:focus-within{outline:2px solid #187862}
#stDialog #s31 .ssOpts button{min-height:42px;padding:7px;font-size:13px;font-weight:700;line-height:1.35;background:#e0eeeb;color:#174c49;border-radius:10px}
#stDialog #s31 .ssSwatches{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px}
#stDialog #s31 .ssSwatches button{min-height:35px;padding:0;border:2px solid transparent;background:#edf2f2;display:grid;place-items:center;cursor:pointer}
#stDialog #s31 .ssSwatches button:after{content:'';width:21px;height:21px;display:block;border-radius:50%;box-shadow:inset 0 0 0 1px #04161626;background:var(--tint)}
#stDialog #s31 .ssSwatches button[aria-pressed=true]{border-color:#124745;background:white}
#stDialog #s31 .ssFrame.guides:after{content:'上下の点線は保存されません';position:absolute;inset:9% 0 13%;pointer-events:none;border-block:1px dashed white;box-shadow:0 -8em 0 #101c2480,0 8em 0 #101c2480;text-align:center;font-size:10px;color:white;text-shadow:0 1px 3px black;line-height:1.8}
#stDialog #s31 .ssFrame.large{grid-column:1/-1;width:min(100%,36dvh);margin:auto}
#stDialog #s31 .ssFrame.large+.ssOpts{grid-column:1/-1;grid-template-columns:1fr 1fr}
#stDialog #s31 .ssFrame.large+.ssOpts .ssSwatches{grid-template-columns:repeat(6,minmax(0,1fr));grid-column:1/-1}
#stDialog #s31 .ssSwitch{display:grid;grid-template-columns:1fr 1fr;gap:3px 8px}
#stDialog #s31 .ssSwitch label,#stDialog #s31 label.ssLine{display:flex;gap:7px;align-items:center;font-size:14px;min-height:38px;margin:1px 0}
#stDialog #s31 #ssCrop{padding:12px;background:#f1f4ed;border-radius:15px}
#stDialog #s31 #ssCrop label{display:flex;gap:7px;font-size:14px;font-weight:650;align-items:center;margin:7px 0}
#stDialog #s31 #ssCrop input[type=range]{width:68%;margin-left:auto}
#stDialog #s31 #ssCrop button{font-size:14px}
#stDialog #s31 .ssEdit{padding:12px;background:#eaf2f0;border-radius:13px;margin:10px 0}
#stDialog #s31 .ssEdit summary{font-weight:750;color:#113f40;min-height:25px}
#stDialog #s31 .ssEdit small{display:block;margin:5px 0}
#stDialog #s31 .ssOpts .ssLine{line-height:1.4}
#stDialog #s31 .ssProof{margin:5px 0 10px;color:#385652}
#stDialog #s31 h2{display:flex;align-items:center;justify-content:space-between;font-size:19px}
#stDialog #s31 h2 small{font-weight:650;color:#367366;padding:5px 8px;background:#ecf6ec;border-radius:20px}
#stDialog #s31 #mmShots>div{gap:4px}
#stDialog #s31 #mmShots button{min-width:36px}
#stDialog #s31 #mmShots span{flex:1}
#stDialog #s31 #mmScrubRow{padding:5px 0;margin:4px 0;font-size:13px}
#stDialog #s31 .stGrid{grid-template-columns:repeat(2,minmax(0,1fr))}
#stDialog #s31 .stGrid input,#stDialog #s31 .stGrid select{box-sizing:border-box}
#stDialog #s31 #ssPhoto{width:100%;height:100%;box-sizing:border-box}
#stDialog #s31 #ssDate[hidden]{display:none!important}
#stDialog #s31 .stGrid:has(#ssDate[hidden]){grid-template-columns:1fr}
#stDialog #s31 #ssDetails select{font-size:15px}
#stDialog #s31 .ssCropMode{font-size:13px}
#stDialog #s31 [hidden]{display:none!important}</style><div id="s31"><h2>ストーリーを作る<small>9:16 ／ 端末内</small></h2>
   ${linked?'':'<div id="ssQuick68" role="group" aria-label="1日分をまとめる"><button type="button" id="s66Start" aria-label="1日の全セットを画像に" aria-haspopup="dialog">全セット<span id="ssCount68">筋トレ</span></button><button type="button" id="ssMore68" aria-controls="ssOther68" aria-expanded="false">他の形式<span>写真・月間 ▾</span></button></div><button type="button" id="story60Start" aria-label="写真と記録のコラージュ" aria-haspopup="dialog">コラージュ<span>写真と記録</span></button><button type="button" id="s63Start" aria-haspopup="dialog">月間ストーリー<span>カレンダー</span></button>'+period43.html}
   <div class="stGrid"><select id="ssSport" aria-label="競技">${Object.entries(names).map(([k,t])=>'<option value="'+k+'">'+t+'</option>').join('')}</select><input id="ssDate" aria-label="記録日" type="date" max="${isoOf(today())}"><div id="ssDays67" class="d67Ribbon" hidden></div></div>
   <div id="ssRecords"><label for="ssPick" id="ssPickTitle">見せる記録・一覧を選ぶ</label><select id="ssPick" aria-label="大きく見せる記録"></select><div id="ssNone"></div></div>
   <div id="ssFree">${field('ssLabel','見出し','朝のラン、街歩きなど',28)}${field('ssValue','中央の文字','例　5.2 km',18)}</div>
   <div id="ssArt">
   <div class="ssMain"><div class="ssFrame"><canvas width="1080" height="1920" id="ssCanvas" aria-label="保存する画像のプレビュー"></canvas></div>
   ${editor}</div>
   ${custom}
   ${field('ssNote','ひとこと（任意）','例　自己ベスト更新！',32)}
   <small>日付や競技を変えると、写真・動画・タイトル・ひとことが消えます。顔・種目名・背景の写り込みに注意。メモ・GPS・元写真の位置情報は自動で加えません。</small>
   <div class="stGrid"><button class="btn main" id="ssSave">PNGを保存</button><button class="btn" id="ssShare">共有を開く</button></div>
   <p id="ssNotice" role="status"></p><details class="rPaper"><summary>Instagramで使うには</summary>保存した画像をInstagramのストーリーズで選択します。透明背景は写真に重ねる用途です。共有先の表示は端末によって異なります。自動投稿しません。<div id="ssHold"></div><button class="btn" id="ssView">長押し保存用に表示</button></details></div>
   <p id="ssRule"></p></div>`;
  if(!linked)$('story60Start').onclick=()=>{
   const sport=val('Sport'),day=Date.parse(val('Date')+'T00:00:00Z')/864e5;
   const item=lines[get('Pick').selectedIndex];
   open60({sport,day,pick:item&&!item.list?JSON.stringify(item):''});
  };
  if(!linked)$('s66Start').onclick=()=>allsets66.open(Date.parse($('ssDate').value+'T00:00:00Z')/864e5||undefined);
  if(!linked)$('s63Start').onclick=()=>open63(Date.parse($('ssDate').value+'T00:00:00Z')/864e5);
  const c=$('ssCanvas'),get=s=>$('ss'+s),val=s=>get(s).value,on=s=>get(s).checked;
  let lines=[],stats=[],photo=null,url='',pending=false,dead=false;
  const msg=s=>{
   get("Notice").textContent=s;
   if(c.hidden&&$("mmStatus"))$("mmStatus").textContent=s;
  };
  function clearPhoto(){
   if(url)URL.revokeObjectURL(url);
   if(photo){
    c.getContext("2d").clearRect(0,0,c.width,c.height);
    const mv=$("mmCanvas");if(mv)mv.getContext("2d").clearRect(0,0,mv.width,mv.height);
    get("Hold").replaceChildren();
   }
   photo=null;url='';pending=false;resetCrop();
  }
  let turn=0,accent="",customColor=false;
  const frame=c.parentElement;
  function resetCrop(){
   turn=0;get("Zoom").value=1;get("Fit").value="cover";get("Shade").value=0;get("Pan").value=get("PanX").value=.5;
  }
  const swatches=body.querySelectorAll("[data-tint36]");
  for(const b of swatches)b.onclick=()=>{accent=b.dataset.tint36;customColor=false;render()};
  get("Large").onclick=()=>{
   const on=frame.classList.toggle("large");
   get("Large").textContent=on?"元の大きさ":"大きく見る";get("Large").setAttribute("aria-pressed",String(on));
   frame.scrollIntoView({block:"center"});
  };
  get("Safe").onchange=()=>frame.classList.toggle("guides",on("Safe"));
  get("Min").onclick=()=>{for(const key of ["ShowDate","Stats","Sub","Best","Brand"])get(key).checked=false;if(period?.is())period.hideExtra();render()};
  get("Origin").onclick=()=>{resetCrop();render()};
  get("Turn").onclick=()=>{turn=(turn+1)%4;render()};
  get("Extract").onclick=()=>{
   if(!photo||pending)return;
   const grid=document.createElement("canvas");grid.width=grid.height=24;
   const tx=grid.getContext("2d");tx.drawImage(photo,0,0,24,24);
   const px=tx.getImageData(0,0,24,24).data,tot=[0,0,0];let w=0;
   for(let j=0;j<px.length;j+=4){
    const color=[px[j],px[j+1],px[j+2]],swing=Math.max(...color)-Math.min(...color);
    const weight=(1+swing*swing)*px[j+3]/255;
    for(let i=0;i<3;i++)tot[i]+=color[i]*weight;
    w+=weight;
   }
   grid.width=grid.height=1;
   if(!w){msg("透明な写真からは色を選べません。");return;}
   const max=Math.max(...tot)||1;
   accent="#"+tot.map(x=>Math.round(88+167*x/max).toString(16).padStart(2,"0")).join("");
   customColor=true;
   clearPhoto();if(val("Theme")==="paper")get("Theme").value="night";render();
  };
  function display36(o){
   const modern=!!o.digest43||["arena","ticket"].includes(o.theme);
   get("Custom").hidden=!modern;
   get("Tag").parentElement.hidden=!!o.item.list;
   body.querySelector(".ssSwatches").hidden=o.theme==="paper";
   for(const b of swatches)b.setAttribute("aria-pressed",String(b.dataset.tint36===accent));
   const proof=[];
   if(customColor)proof.push("写真から抽出した色 "+accent);
   if(o.k==="contest")proof.push("大会名・開催日あり");else if(o.date)proof.push("日付あり");
   if(o.head)proof.push("入力タイトルあり");
   if(o.brand)proof.push("アカウント名あり");
   if(o.photo&&o.theme!=="clear")proof.push("写真あり");
   if(o.theme==="clear"&&o.photo)proof.push("透明背景中は選択中の写真を隠します");
   if(o.note)proof.push("ひとことあり");
   if(o.digest43){
    if(['tiles','chart'].includes(o.digest43.look))proof.push(o.date?'日ごとの記録あり':'01からの番号は期間の初日から順番です');
    if(o.digest43.change)proof.push('前の期間との差あり');
   }
   get("Proof").textContent=proof.join(" ・ ");
  }
  const motion=movie32.mount(body,linked,videoDefault,render,clearPhoto);
  let singleRule='',singleFields=null;
  const textFields=['Note','Head','Tag'],checks=['Stats','ShowDate','Best','Sub','Brand'];
  function switch43(toRecap){
   if(pending)return false;
   const hasScenes=body.querySelector('[data-cut32]')||!$('mmOutput').hidden;
   if((photo||hasScenes||!toRecap&&textFields.some(k=>val(k)))&&!confirm('切り替えると、この画面で選んだ写真・追加した場面・作成した動画・まとめ用の文章は残りません。切り替えますか？'))return false;
   if(toRecap){
    singleRule=get('Rule').textContent;
    singleFields={texts:textFields.map(val),checks:checks.map(on),accent:customColor?'':accent,type:val('Type'),point:$('mmPoint36').value};
    // 最後の棒が出た時点を見本にして、途中の状態を合計と取り違えないようにする。
    $('mmPoint36').value=82;
    textFields.forEach(k=>get(k).value='');checks.forEach(k=>get(k).checked=k==='Stats');
    get('Type').value='speed';accent='';
   }else{
    textFields.forEach((k,i)=>get(k).value=singleFields.texts[i]);
    checks.forEach((k,i)=>get(k).checked=singleFields.checks[i]);
    get('Type').value=singleFields.type;accent=singleFields.accent;$('mmPoint36').value=singleFields.point;
   }
   clearPhoto();customColor=false;get('Hold').replaceChildren();
   get('Theme').hidden=get('Sport').parentElement.hidden=toRecap;
   get('Free').hidden=toRecap||val('Sport')!=='free';get('Records').hidden=toRecap||val('Sport')==='free';
   get('ShowDate').parentElement.hidden=!toRecap&&val('Sport')==='contest';
   get('Rule').textContent=toRecap?'選んだ競技の記録がある日は重なっても1日です。筋トレはアップを除くセット、水泳は入力距離・計時、HYROXは記録と計時区間を集計します。空欄は記録なし。収録したくない競技は外せます。':singleRule;
   return true;
  }
  const period=linked?null:period43.mount(body,()=>switch43(true),()=>switch43(false),render,initial);
  const moments=linked?null:movie32.moments46(body,()=>({sport:val('Sport'),day:Date.parse(val('Date')+'T00:00:00Z')/86400000}));
  const release50=linked?null:daycard50.mount(body);
  const release53=linked?null:rise53.mount(body);
  const release57=linked?null:best57.mount(body);
  // The existing buttons keep their handlers, including programmatic entries via search.
  if(!linked){
   const quick=get('Quick68'),more=get('More68'),formats=body.querySelector('#s31 .modes50');
   formats.id='ssOther68';formats.setAttribute('role','group');formats.setAttribute('aria-label','他の形式');
   const dayButton=get('One50'),summary=get('Digest43'),best=get('Best57');
   dayButton.innerHTML='1日カード<span>3競技を1枚に</span>';
   best.innerHTML='自己ベスト手帳<span>記録を選ぶ</span>';
   quick.insertBefore(dayButton,more);
   formats.replaceChildren($('story60Start'),get('Reel46'),summary,$('s63Start'),best,get('Rise53'));
   quick.before(get('Sport').parentElement);
   const show=(expanded,digest=false)=>{
    quick.hidden=digest;
    formats.hidden=!expanded&&!digest;
    formats.classList.toggle('digest68',digest);
    more.setAttribute('aria-expanded',String(expanded));
    more.querySelector('span').textContent=expanded?'閉じる ▴':'写真・月間 ▾';
   };
   show(false);
   more.onclick=()=>show(formats.hidden);
   summary.addEventListener('click',()=>{
    if(period.is())show(false,true);
    else if(quick.hidden){show(false);more.focus({preventScroll:true})}
   });
  }
  let activeSport68=k0,activeDate67='',auto67=k0==='free'&&!names[selected],read73=0;
  const days67=linked?null:day67.ribbon(get('Days67'),choose67,[get('Records'),body.querySelector('#s31 h2')]);
  dispose(()=>{dead=true;release57?.();release53?.();release50?.();moments?.close();motion.close();clearPhoto();c.width=1;c.height=1});
  function render(){
   if(dead)return;
   const recap=period?.is(),digest43=recap?period.value():null;
   const k=recap?'recap':linked?'motion':val('Sport'),manual=k==='free',item=recap?(digest43?{label:digest43.metric,value:digest43.value}:null):manual?{label:val('Label').trim()||'MY DAY',value:val('Value').trim()||'TODAY',sub:''}:lines[get('Pick').selectedIndex];
   get('Art').hidden=!item;
   if(!item){motion.update(null);get('Hold').replaceChildren();c.getContext('2d').clearRect(0,0,c.width,c.height);get('Share').disabled=get('Save').disabled=get('View').disabled=true;return}
   const theme=recap?'digest43':val('Theme');
   get('Best').parentElement.hidden=!item.best;
   get('Stats').parentElement.hidden=manual||!!linked||k==='contest';get('Sub').parentElement.hidden=recap||manual||!!linked||k==='contest'||!!item.list;
   get('Photo').parentElement.hidden=theme==='clear';
   get('Clear').hidden=!photo;get('Crop').hidden=!photo||theme==='clear';
   get('Hold').replaceChildren();
   get('Share').disabled=get('Save').disabled=get('View').disabled=pending||manual&&!val('Value').trim();
   msg(pending?'写真を準備しています…':manual&&!val('Value').trim()?'中央の文字を入力してください。':'');
   const o={item,k,theme,day:k==='contest'?today():Date.parse(val('Date')+'T00:00:00Z')/86400000,stats:on('Stats')?stats:[],badge:on('Best'),showSub:k==='contest'||on('Sub')&&(!item.best||on('Best')),date:on('ShowDate')?val('Date').replaceAll('-','.'):'',brand:on('Brand'),photo,z:+val("Zoom"),pan:+val("Pan"),lr:+val("PanX"),shade:+val("Shade"),turn,fit:val("Fit"),note:val("Note"),head:val("Head").trim(),type:val("Type"),accent,tag:val("Tag")};
   if(recap){
    o.stats=[];o.day=digest43.b;o.date=on('ShowDate')?stamp(digest43.b):'';
    o.showStats43=on('Stats');o.digest43=digest43;
   }
   display36(o);
   motion.update(o);
   const feed=!c.hidden&&digest43?.ratio==='feed';
   if(!linked)get('Ratio43').hidden=!recap||c.hidden;
   body.querySelector('#s31 h2 small').textContent=feed?'4:5 ／ 端末内':'9:16 ／ 端末内';
   get('Safe').parentElement.hidden=!!feed;
   frame.classList.toggle('guides',on('Safe')&&!feed);
   if(!linked&&!c.hidden)paint(c,o);
  }
  function refresh(){
   if(linked){
    get('Sport').parentElement.hidden=get('Records').hidden=get('Free').hidden=get('ShowDate').parentElement.hidden=true;
    get('Rule').textContent='軌跡は指定した1点の推定位置です。動作の良否は判定しません。';
    lines=[{label:linked.label,value:linked.caption||'フォーム確認',sub:'',best:false}];
    get('Pick').innerHTML='<option value="0">動画</option>';render();return;
   }
   const k=val('Sport'),manual=k==='free',d=Date.parse(val('Date')+'T00:00:00Z')/86400000;
   if(k==='contest')get('Date').value=isoOf(today());
   get('Date').hidden=get('ShowDate').parentElement.hidden=k==='contest';
   activeSport68=k;activeDate67=val('Date');days67(d,k==='contest');
   const day=Date.parse(activeDate67+'T00:00:00Z')/864e5;
   const count=logs().reduce((n,l)=>l.d===day&&l.k==='g'?n+l.x.reduce((m,x)=>m+x[1].length,0):n,0);
   const counter=get('Count68');
   counter.textContent=count?'履歴 '+count+'組':'筋トレ';
   const token=++read73;
   allsets66.readNote(day).then(book=>{
    if(dead||read73!==token||!book?.xs)return;
    const n=book.xs.reduce((m,x)=>m+x[1].length,0);
    if(!count)counter.textContent='ノート '+n+'組';
    else if(book.sig!==JSON.stringify(book.xs))counter.textContent='履歴・ノート';
   });
   get('Free').hidden=!manual;get('Records').hidden=manual;
   get('Rule').textContent=k==='contest'?'ホーム目標の大会名・開催日・今日からの日数を使います。体組成や体重は入りません。':manual?'自由入力の内容は実績やベストに加算しません。':'自己ベスト表示は過去の日との比較。'+({gym:'同じ種目・同じ重量の通常セットで回数が伸びた場合。',swim:'泳法・距離・プール長が同じ場合。',hyrox:'同部門・大会か練習の区分が同じフル計時のみ。'})[k]+'初回や同記録には付きません。';
   ({lines,stats}=manual||k!=='contest'&&(!Number.isInteger(d)||d>today())?{lines:[],stats:[]}:results(k,d));
   get('PickTitle').textContent=k==='gym'?'ハイライト・本番セット（アップを除く）':'見せる記録・一覧を選ぶ';
   get('PickTitle').hidden=get('Pick').hidden=k==='contest'||!lines.length;get('Pick').setAttribute('aria-label','大きく見せる記録または一覧');
   get('Pick').innerHTML=lines.map((x,i)=>'<option value="'+i+'">'+(x.best?'★ ':'')+esc(x.label+'　'+x.value+' '+x.sub)+'</option>').join('');
   if(k==='gym'&&videoDefault&&lines[0]?.label==='ワークセット'&&lines[1]&&!lines[1].list)get('Pick').value='1';
   if(choice){
    const exact=lines.findIndex(x=>JSON.stringify(x)===choice);
    choice='';
    if(exact<0){
     get('Pick').selectedIndex=-1;
     get('None').innerHTML='<p role="status">元の記録が変わりました。表示する記録を選び直してください。</p>';
     get('Pick').addEventListener('change',()=>{get('None').replaceChildren();render()},{once:true});
     if(lines.length){render();return}
    }else get('Pick').value=String(exact);
   }
   if(k==='contest'){
    get('None').innerHTML=lines.length?'':'<button class="btn" data-tools="stage">大会を選んでホーム目標にする</button>';
    render();return;
   }
   const dates=(k==='hyrox'?hyLogs():logs().filter(l=>l.k===(k==='gym'?'g':'s'))).map(l=>l.d).filter(v=>v<=today()).sort((a,b)=>b-a);
   get('None').innerHTML=lines.length?'':'<p>'+(k==='gym'?'ハイライトに表示できる本番セットがありません。アップや手書きの分は「全セット」で確認できます。':'この日のこの競技で表示できる記録がありません。ほかの日付・競技を選ぶか、自由入力で作れます。')+'</p><div class="stGrid">'+(dates.length?'<button class="btn" id="ssLast">直近 '+stamp(dates[0])+'</button>':'')+'<button class="btn" id="ssManual">自由入力で作る</button></div>';
   if(get('Last'))get('Last').onclick=()=>choose67(dates[0]);
   if(get('Manual'))get('Manual').onclick=()=>chooseSport68('free');
   render();
  }
  get('Sport').value=k0;get('Date').value=isoOf(initial??today());
  function changeDay(){motion.reset();clearPhoto();get('Note').value=get('Head').value=get('Tag').value='';if(customColor){customColor=false;accent=''}get('ShowDate').checked=false;refresh()}
  const edited68=()=>photo||customColor||$('mmDuration').hidden||!$('mmOutput').hidden||body.querySelector('[data-cut32]')||
   textFields.some(k=>val(k))||activeSport68==='free'&&(val('Label')||val('Value'));
  function chooseSport68(next){
   const input=get('Sport');input.value=activeSport68;
   if(linked||dead||pending||input.disabled||period?.is()||!$('mmBusy').hidden||next===activeSport68||!names[next])return;
   if(edited68()&&!confirm('競技を変えると、この画面の写真・動画・場面や入力した文章が消えます。保存済みの記録は変わりません。競技を変えますか？'))return;
   if(activeSport68==='free')get('Label').value=get('Value').value='';
   input.value=next;auto67=false;changeDay();
  }
  function choose67(next){
   // 日付の選択だけで、編集途中の写真や動画・入力した文章を消さない。
   const input=get('Date'),manual=val('Sport')==='free';
   input.value=activeDate67;
   if(linked||dead||pending||input.disabled||input.hidden||period?.is()||!$('mmBusy').hidden||!Number.isInteger(next)||next>today()||next<18000||isoOf(next)===activeDate67)return;
   const dirty=edited68();
   if(dirty&&!confirm('日付を変えると、この画面の写真・動画・場面や入力した文章が消えます。保存済みの記録は変わりません。日付を変えますか？'))return;
   input.value=isoOf(next);
   if(manual){
    if(auto67&&!dirty){
     const available=[desk29.current(),'gym','swim','hyrox'].find(k=>results(k,next).lines.length);
     if(available)get('Sport').value=available;
    }
    get('Label').value=get('Value').value='';
   }
   changeDay();
  }
  get('Sport').onchange=()=>chooseSport68(val('Sport'));
  get('Date').onchange=()=>choose67(Date.parse(val('Date')+'T00:00:00Z')/864e5);
  $('s31').oninput=e=>{if(!['ssSport','ssDate','ssEnd43','ssMetric43','ssPhoto','mmFile','mmPlayer','mmNext','mmPoint36','ssSafe'].includes(e.target.id))render()};
  get('Photo').onchange=()=>{
   const f=get('Photo').files[0];if(!f)return;
   get('Photo').value='';if(f.size>25*1024*1024||!/^image\/(png|jpeg|webp|heic)$/i.test(f.type))return msg('25MB以下の写真を選んでください。');
   clearPhoto();pending=true;
   const img=new Image(),u=url=URL.createObjectURL(f);render();
   img.onload=()=>{if(dead||u!==url)return;if(img.naturalWidth*img.naturalHeight>52000000){clearPhoto();render();msg("写真の解像度が大きいため縮小してからお試しください。");return;}photo=img;pending=false;render()};
   img.onerror=()=>{if(dead||u!==url)return;clearPhoto();render();msg('読み込めません。JPEGかPNGで試してください。')};img.src=u;
  };
  get('Clear').onclick=()=>{clearPhoto();render()};
  get('View').onclick=()=>{const img=new Image();img.src=c.toDataURL('image/png');img.alt='長押し保存用';img.style.width='100%';get('Hold').replaceChildren(img)};
  get('Save').onclick=()=>{const a=document.createElement('a');a.download='muscle-paper-story.png';a.href=c.toDataURL('image/png');a.click();msg('保存できない場合は「Instagramで使うには」から長押し保存できます。')};
  get('Share').onclick=async()=>{
   try{
    const bytes=Uint8Array.from(atob(c.toDataURL('image/png').split(',')[1]),c=>c.charCodeAt(0));
    const data={files:[new File([bytes],'muscle-paper-story.png',{type:'image/png'})]};
    if(!navigator.canShare?.(data))return msg('この環境では画像を保存してから共有してください。');
    await navigator.share(data);
   }catch(e){if(!dead&&e.name!=='AbortError')msg('画像を保存してから共有してください。')}
  };
  refresh();
 }
 // 写真も選択した記録も各枠のメモリ内だけに置く。単日の編集とは独立。
 // 月間ストーリー。端末内の保存済み記録から必要な分類と数字だけを取り出す。
 function open63(day){
  const now=()=>isoOf(today()).slice(0,7),ym=d=>isoOf(d).slice(0,7);
  const cat=['筋トレ','水泳','HYROX'],lab=['GYM','SWIM','HYROX'];
  const monthTitle=m=>m.slice(0,4)+'年'+Number(m.slice(-2))+'月';
  const num=n=>n.toLocaleString('ja-JP',{maximumFractionDigits:2});
  const shift=(m,n)=>{const d=new Date(m+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7)};
  const key=(l,k)=>k+'-'+l.id,selected=new Set([0,1,2]),omit=new Set();
  function read(){
   const out=[],seen=new Set();
   function add(l,k,v){
    if(l.d>today()||seen.has(key(l,k)))return;
    seen.add(key(l,k));
    out.push({key:key(l,k),k,d:l.d,...v});
   }
   for(const l of logs()){
    if(l.k==='g'){
     const items=l.x.map(([n,ss])=>[n,ss.filter(([,r,t])=>r>0&&kindOf(t)!=='u').length]).filter(p=>p[1]);
     if(items.length)add(l,0,{items,sets:items.reduce((s,v)=>s+v[1],0)});
    }else if(l.k==='s'){
     const dist=l.dist>0&&Number.isFinite(l.dist)?l.dist:0,tm=(l.tm||[]).filter(t=>t[3]>0).length;
     if(dist||tm)add(l,1,{dist,tm});
    }
   }
   for(const l of hyLogs())add(l,2,{runs:l.s.filter(x=>x[0]==='r').length,stations:l.s.filter(x=>x[0]==='s').length});
   return out.sort((a,b)=>a.d-b.d||a.k-b.k||a.key.localeCompare(b.key));
  }
  const pane=localPane35('story63','月間ストーリー','',()=>{dead=true;c.width=c.height=1;q('Long').replaceChildren();rows=[];cur=null;omit.clear()});
  if(!pane)return;
  let rows=read(),cur=null,review=false,dead=false,monthly=ym(Number.isInteger(day)&&day>=18000&&day<=today()?day:today());
  const {root}=pane,q=n=>pane.q('s63'+n);
  const btn=(k,t,more='')=>'<button type="button" id="s63'+k+'" '+more+'>'+t+'</button>';
  const check=(k,t)=>'<label class="tick63"><input type="checkbox" id="s63'+k+'">'+t+'</label>';
  const note='アップ・未保存・未来の記録は対象外。筋トレは本番セット、水泳は入力距離または計時、HYROXは保存した計時記録を集計。空白は休養日と判定しません。';
  root.innerHTML=`
   <div id="s63Edit">
    <div class="step63">${btn('Prev','‹','aria-label="前月"')}<select aria-label="記録のある月" id="s63Month"></select>${btn('Next','›','aria-label="翌月"')}</div>
    <div class="sports63" role="group" aria-label="集計する競技">${cat.map((v,i)=>btn('K'+i,v)).join('')}</div>
   </div>
   <div id="s63Blank" hidden><b>この条件では記録がありません</b><small>${note}</small>${btn('Recent','直近の練習月へ')}${btn('Restore','この月の記録を全て集計')}<details id="s63Sample"><summary>日付を隠した画像の見本</summary><small>架空の例です。保存した練習がある月を選ぶと、自分用の画像を作れます。</small><div id="s63Example"></div></details></div>
   <div id="s63Work">
    <div id="s63Stage">
     <canvas width="1080" height="1920" id="s63Canvas" aria-label="保存する月間画像"></canvas>
     <div id="s63Side">
      <label>カレンダー<select id="s63Mode"><option value="stamps">日付を隠す</option><option value="mon">月曜始まり</option><option value="sun">日曜始まり</option></select></label>
      <label>配色<select id="s63Color"><option value="0">深緑</option><option value="1">ミルク</option><option value="2">夜空</option></select></label>
      <label>画像の比率<select id="s63Size"><option value="1920">縦 9:16</option><option value="1350">縦 4:5</option></select></label>
      ${check('Totals','競技別合計')}${check('Mask','競技を隠す')}${btn('Proof','大きく確認','class="primary63"')}
     </div>
    </div>
    <div id="s63Summary" role="status"></div>
    <div id="s63Options">
     <details id="s63Focus"><summary>筋トレの1種目を特集</summary><small>選んだ種目の日数とセット数を追加します。競技全体の合計は変わりません。</small>
      <select id="s63Exercise" aria-label="特集する種目"></select>${check('Name','種目名も画像に入れる')}
      <small id="s63Warning">自作種目の名前に個人名などがないか確認してください。</small>
     </details>
     ${btn('Private','日付や競技を隠して日数だけに')}
    </div>
   </div>
   <details id="s63Details"><summary id="s63Count"></summary><small>記録を押すとこの画像の集計から外せます。同じ日の別の練習は残せます。元の記録は変わりません。</small>
    <div id="s63List"></div>${btn('All','この月の除外を戻す')}<small>${note}</small>
   </details>
   <div id="s63Review" hidden>
    ${check('Approve','この画像の内容で保存する')}
    <div class="actions63">${btn('Save','PNGを保存','class="primary63"')}${btn('View','長押し用に表示')}</div>
    ${btn('Back','編集に戻る')}<div id="s63Long"></div>
   </div>
   <small id="s63Msg" role="status"></small>`;
  const c=q('Canvas');
  const fmt=m=>[m.slice(0,4),m.slice(-2)].join(' / ');
  const rowTitle=r=>r.k===0?r.sets+' セット':r.k===1?[r.dist?num(r.dist)+' m':'',r.tm?r.tm+' 計時':''].filter(Boolean).join(' ・ '):r.runs||r.stations?r.runs+' ラン ・ '+r.stations+' 種目':'計時 1件';
  const subset=()=>rows.filter(r=>ym(r.d)===monthly);
  const option=(v,t)=>new Option(t,String(v));
  function breakdown(list){
   const byDay=new Map(),gym=new Map(),days=[0,0,0];
   let sets=0,dist=0,tm=0,hy=0,missing=0;
   for(const r of list){
    byDay.set(r.d,(byDay.get(r.d)||0)|(1<<r.k));
    if(r.k===0){
     sets+=r.sets;
     for(const [name,n] of r.items){
      const item=gym.get(name)||{name,dates:new Set(),n:0};item.dates.add(r.d);item.n+=n;gym.set(name,item);
     }
    }else if(r.k===1){dist+=r.dist;tm+=r.tm;if(!r.dist)missing++}
    else hy++;
   }
   for(const mask of byDay.values())days.forEach((v,i)=>{if(mask&(1<<i))days[i]++});
   const labels=[sets+' セット',dist?num(dist)+' m':tm+' 計時',hy+' 件'];
   const moves=[...gym.values()].sort((a,b)=>b.n-a.n||a.name.localeCompare(b.name,'ja'));
   return {byDay,days,labels,moves,missing,dist,count:list.length};
  }
  // 匿名の絵柄は競技の組み合わせだけを並べ、日付・曜日・空白の順序も使わない。
  function paint(c,cur,sample=false){
   const ctx=c.getContext('2d');
   const [bg,fg,dim,plate,colors]=[
    ['#092e2b','#f6f9ee','#bfdad2','#174440',['#cefa59','#67dfed','#ff9b68']],
    ['#fff8ea','#203750','#465a73','#ece5d9',['#cbeb49','#6cd9ef','#ffad6d']],
    ['#161738','#fff3e4','#cccaef','#2a2b51',['#ffb1e4','#9ef5f2','#ffd45c']]
   ][+q('Color').value];
   const dark='#112c34',mode=sample?'stamps':q('Mode').value,calendar=mode!=='stamps',total=!sample&&q('Totals').checked;
   const masked=!sample&&q('Mask').checked,n=cur.byDay.size,active=cur.days.flatMap((d,k)=>d?[k]:[]);
   const feature=cur.moves[+q('Exercise').value],named=feature&&q('Name').checked;
   const h=sample?1920:+q('Size').value,tall=h===1920,top=tall?168:62;
   c.height=h;
   const text=(s,x,y,px,w,color=fg,align='left',weight=800,italic=false)=>{
    ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.font=(italic?'italic ':'')+weight+' '+px+'px Arial,"Yu Gothic","Hiragino Sans",sans-serif';
    ctx.fillText(String(s),x,y,w);
   };
   function rect(x,y,w,h,r,fill){
    ctx.fillStyle=fill;ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);
    ctx.fill();
   }
   function disk(x,y,r,col){
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=col;ctx.fill();
   }
   function stroke(x1,y1,x2,y2,col,width=4){
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();
   }
   const glyph=(x,y,s,k,ink)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineCap='round';
    if(k===0){
     stroke(-26,0,26,0,ink,6);
     for(const dir of [-1,1]){
      stroke(dir*23,-15,dir*23,15,ink,7);stroke(dir*32,-8,dir*32,8,ink,6);
     }
    }else if(k===1){
     for(const y of [-8,9]){
      ctx.beginPath();ctx.moveTo(-32,y);ctx.bezierCurveTo(-9,y-24,7,y+23,32,y-2);ctx.strokeStyle=ink;ctx.lineWidth=6;ctx.stroke();
     }
    }else for(let j=-1;j<=1;j++)stroke(19*j-9,17,19*j+9,-17,ink,9);
    ctx.restore();
   };
   rect(0,0,1080,h,0,bg);
   const first=colors[masked?0:active[0]];
   for(let i=0;i<3;i++){
    ctx.save();ctx.translate(69+34*i,top);ctx.transform(1,0,-.4,1,0,0);rect(0,-16,23,33,3,colors[i]);ctx.restore();
   }
   text(sample?'見本　/　SAMPLE':'TRAINING   /   MONTHLY',197,top+2,34,510);
   text(calendar?fmt(monthly):'STAMP LOG',1016,top+2,36,280,dim,'right');
   stroke(64,top+56,1016,top+56,dim+'55',3);
   const hero=top+(tall?218:181);
   text(String(n).padStart(2,'0'),58,hero+12,tall?298:242,tall?351:290,fg,'left',900);
   const left=tall?435:371;
   text(n===1?'DAY':'DAYS',left,hero-18,tall?84:76,340,fg,'left',900,true);
   text(sample?'架空の練習例':'記録した日',left+3,hero+65,40,325,dim);
   const badge=active.length===1?active[0]:-1;
   ctx.save();ctx.translate(898,hero+1);ctx.rotate(-.20);
   const br=tall?108:95;
   for(let j=0;j<22;j++)disk(Math.cos(j*Math.PI/11)*(br-8),Math.sin(j*Math.PI/11)*(br-8),16,first);
   disk(0,0,br-8,first);
   ctx.lineWidth=2;ctx.strokeStyle=dark;ctx.beginPath();ctx.arc(0,0,br-12,0,2*Math.PI);ctx.stroke();
   if(masked){
    text('MY',0,-16,59,133,dark,'center',900,true);text('RECORD',0,35,24,130,dark,'center');
   }else if(badge===-1){
    text('MIX',0,-10,63,134,dark,'center',900,true);text('SPORTS',0,36,23,120,dark,'center');
   }else{
    glyph(0,-16,1.61,badge,dark);text(lab[badge],0,40,26,120,dark,'center');
   }
   ctx.restore();
   // 1日を1枚にして、同日に複数競技があれば切手を色分けする。
   function sticker(cx,cy,w,h,mask,num){
    const picks=masked?(mask?[0]:[]):active.filter(k=>mask&(1<<k)),r=Math.min(w,h)*.23;
    ctx.save();ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(cx-w/2,cy-h/2,w,h,r);
    else ctx.rect(cx-w/2,cy-h/2,w,h);
    ctx.clip();
    if(!picks.length)rect(cx-w/2,cy-h/2,w,h,0,plate);
    for(let i=0;i<picks.length;i++){
     const k=picks[i],width=w/picks.length;
     rect(cx-w/2+i*width,cy-h/2,width+1,h,0,colors[k]);
     if(!calendar){
      const scale=Math.min(width/99,h/70);
      if(masked){
       ctx.lineCap='round';stroke(cx-22*scale,cy,cx-5*scale,cy+16*scale,dark,8*scale);
       stroke(cx-5*scale,cy+16*scale,cx+23*scale,cy-17*scale,dark,8*scale);
      }else glyph(cx-w/2+(i+.5)*width,cy,scale,k,dark);
     }
    }
    if(calendar){
     if(picks.length>1)disk(cx,cy,Math.min(w,h)*.36,bg);
     text(num,cx,cy+2,Math.min(44,h*.44),picks.length>1?Math.min(w,h)*.59:w-12,picks.length===1?dark:picks.length?fg:dim,'center',800);
    }
    ctx.restore();
   }
   const gridTop=top+(tall?385:314),bottom=tall?1657:1280;
   const gridEnd=bottom-(total?191:150)-(feature?122:0);
   const gap=10;
   if(calendar){
    const d0=Date.parse(monthly+'-01T00:00:00Z')/864e5;
    const firstDay=mode==='mon'?1:0,offset=(new Date(d0*864e5).getUTCDay()+7-firstDay)%7;
    const len=Date.parse(shift(monthly,1)+'-01T00:00:00Z')/864e5-d0;
    const lines=Math.ceil((len+offset)/7),w=(952-6*gap)/7,h=Math.min(tall?137:118,(gridEnd-gridTop-66)/lines-gap);
    const oy=gridTop+(gridEnd-gridTop-66-(h+gap)*lines)*.5;
    for(let j=0;j<7;j++)text(['SUN','MON','TUE','WED','THU','FRI','SAT'][(j+firstDay)%7],64+w/2+(w+gap)*j,oy+19,29,w-9,dim,'center',700);
    for(let j=0;j<len;j++){
     const pos=j+offset,x=64+w/2+(pos%7)*(w+gap),y=oy+64+h/2+Math.floor(pos/7)*(h+gap);
     ctx.globalAlpha=d0+j>today()?.43:1;
     sticker(x,y,w,h,cur.byDay.get(d0+j)||0,j+1);ctx.globalAlpha=1;
    }
   }else{
    const masks=Array.from(cur.byDay.values()).sort((a,b)=>a-b);
    const cols=Math.min(7,Math.ceil(Math.sqrt(n*1.26))),lines=Math.ceil(n/cols);
    const w=Math.min((952-gap*(cols-1))/cols,(gridEnd-gridTop-75)/lines*1.32,410);
    const h=Math.min(w*.94,(gridEnd-gridTop-64)/lines-gap);
    stroke(64,gridTop+18,252,gridTop+18,dim+'44',3);
    text('1 STAMP   =   1 DAY',540,gridTop+19,31,500,dim,'center');
    stroke(828,gridTop+18,1016,gridTop+18,dim+'44',3);
    const oy=gridTop+60+(gridEnd-gridTop-65-(h+gap)*lines)*.5;
    for(let j=0;j<n;j++){
     const row=Math.floor(j/cols),rowLen=Math.min(n-row*cols,cols);
     const x=540+((j%cols)-(rowLen-1)*.5)*(w+gap);
     sticker(x,oy+row*(h+gap)+h/2,w,h,masks[j]);
    }
   }
   if(feature){
    const y=gridEnd+8;
    rect(64,y,952,96,22,colors[0]);glyph(117,y+49,.9,0,dark);
    text(named?feature.name:'筋トレの1種目',170,y+50,37,455,dark);
    text(feature.dates.size+' 日 ・ '+feature.n+' セット',980,y+51,35,335,dark,'right');
   }
   if(masked){
    stroke(64,bottom-110,1016,bottom-110,dim+'66',2);
    text('TRAINING   /   DAYS',64,bottom-47,34,545,dim);
    text(n+' 日',1016,bottom-50,45,315,fg,'right');return;
   }
   const width=(952-14*(active.length-1))/active.length;
   active.forEach((k,i)=>{
    const x=64+i*(width+14),y=bottom-(total?155:119);
    rect(x,y,width,total?155:119,21,plate);
    const px=x+width*.5;
    rect(px-36,y+13,72,9,5,colors[k]);
    text(lab[k]+'  '+cur.days[k]+'日',px,y+59,36,width-14,fg,'center');
    if(total)text(cur.labels[k],px,y+114,36,width-25,dim,'center',700);
   });
  }
  let monthData=[],available=[],featured='';
  const top=()=>{pane.el.scrollTop=0;root.scrollTop=0;q(review?'Stage':'Edit').scrollIntoView({block:'nearest'})};
  const approve=()=>{q('Save').disabled=q('View').disabled=!review||!cur?.count||!q('Approve').checked};
  function paintUI(){
   const masked=q('Mask').checked;
   q('Totals').disabled=masked;
   q('Focus').hidden=masked||!cur.moves.length;
   const feature=cur.moves[+q('Exercise').value];
   // 個別名は辞典の既定種目だけ。自作種目や練習名を画像に流し込まない。
   const allowed=feature&&LIB_OF.has(feature.name);
   q('Name').disabled=!allowed;
   if(!allowed)q('Name').checked=false;
   q('Warning').textContent=feature&&!allowed?'自作種目は「筋トレの1種目」として表示します。':'名前は種目ずかんの収録種目に限ります。';
   const lines=[];
   lines.push(q('Mode').value==='stamps'?(masked?'1枚が1日。日付なし。':'1枚が1日。日付を隠し、競技の組み合わせ順に表示。'):'日付と曜日を表示。空白は記録なし。');
   const mix=[...cur.byDay.values()].filter(m=>m&(m-1)).length;
   if(masked)lines.push('競技名・競技の組み合わせは画像に入りません。');
   if(mix&&!masked)lines.push('複数競技の '+mix+' 日は色を分けて1日ずつ集計。');
   if(q('Totals').checked&&cur.missing&&cur.dist)lines.push('泳いだ距離は入力分だけ。計時のみ '+cur.missing+' 件の距離は含みません。');
   lines.push(feature?(q('Name').checked?'種目名あり。':'個別名なし。'):'');
   const summary=masked?'記録した日　'+cur.byDay.size+' 日':'計'+cur.byDay.size+' 日　'+cur.days.flatMap((d,j)=>d?[cat[j]+d+'日'+(q('Totals').checked?'（'+cur.labels[j]+'）':'')]:[]).join('・');
   q('Summary').replaceChildren();
   const b=document.createElement('b');b.textContent=summary;
   q('Summary').append(b,document.createTextNode(lines.join('')));
   c.setAttribute('aria-label',summary);
   q('Private').disabled=q('Mode').value==='stamps'&&masked;
   q('Long').replaceChildren();q('Approve').checked=false;approve();
   q('Msg').textContent=review?'画像のみを保存できます。自動投稿しません。':'この画面で選んだ集計だけを画像にします。写真や練習名・メモは含めません。';
   paint(c,cur);
  }
  function records(){
   const list=q('List'),entries=monthData.filter(r=>selected.has(r.k));
   list.replaceChildren();let prev=0,rank=0;
   for(let i=0;i<entries.length;i++){
    const r=entries[i];
    if(prev!==r.d){
     prev=r.d;const b=document.createElement('b');b.textContent=dstr(r.d);
     list.append(b);
    }
    const a=document.createElement('button');a.type='button';a.dataset.row=r.key;
    a.setAttribute('aria-pressed',String(!omit.has(r.key)));
    rank=i&&entries[i-1].d===r.d&&entries[i-1].k===r.k?rank+1:1;
    const same=rank>1||entries[i+1]?.d===r.d&&entries[i+1].k===r.k;
    const head=r.k===0&&same?' ・ '+(LIB_OF.has(r.items[0][0])?r.items[0][0]:'自作種目')+(r.items.length>1?'ほか':''):'';
    const name=document.createElement('span');name.textContent=cat[r.k]+(same?' #'+rank:'')+'　'+rowTitle(r)+head;
    a.append(name);
    const label=document.createElement('small');
    label.textContent=omit.has(r.key)?'除外中':'含む';
    a.append(label);list.append(a);
    a.onclick=()=>{
     if(omit.has(r.key))omit.delete(r.key);else omit.add(r.key);
     const t=list.scrollTop;rebuild();list.scrollTop=t;
     [...list.querySelectorAll('button')][i]?.focus({preventScroll:true});
    };
   }
   q('Count').textContent='練習を選び直す　'+cur.count+' / '+entries.length+'件';
   q('Details').hidden=review||!entries.length;
   q('All').disabled=!monthData.some(r=>omit.has(r.key));
  }
  function resetFeature(){featured='';q('Name').checked=false}
  function rebuild(){
   available=Array.from(new Set(rows.map(r=>ym(r.d))));
   const list=Array.from(new Set([...available,monthly,now()])).sort().reverse();
   q('Month').replaceChildren(...list.map(m=>option(m,monthTitle(m)+(m===now()?'　今月':''))));
   q('Month').value=monthly;
   q('Prev').disabled=monthly<=ym(18000);
   q('Next').disabled=monthly>=now();
   monthData=subset();q('Sample').open=false;q('Example').replaceChildren();
   for(let i=0;i<cat.length;i++){
    const b=q('K'+i),enabled=selected.has(i);
    b.setAttribute('aria-pressed',String(enabled));
    b.disabled=enabled&&selected.size===1;
   }
   cur=breakdown(monthData.filter(r=>selected.has(r.k)&&!omit.has(r.key)));
   q('Work').hidden=!cur.count;q('Blank').hidden=!!cur.count;
   q('Recent').hidden=!available.length;
   q('Restore').hidden=!monthData.length;
   records();
   if(!cur.count){
    resetFeature();q('Exercise').replaceChildren();q('Summary').replaceChildren();q('Long').replaceChildren();
    c.width=c.width;c.removeAttribute('aria-label');q('Msg').textContent='';
    return;
   }
   const i=cur.moves.findIndex(a=>a.name===featured);
   if(i<0)resetFeature();
   const ex=q('Exercise');
   ex.replaceChildren(option(-1,'特集なし'),...cur.moves.map(({name,n},i)=>option(i,name+' ／ '+n+'セット')));
   ex.value=String(i);
   paintUI();
  }
  function privacy(mask=q('Mask').checked){
   q('Mask').checked=mask;
   q('Totals').checked=false;q('Mode').value='stamps';q('Focus').open=false;resetFeature();
  }
  function selectMonth(m){
   if(m<ym(18000)||m>now())return;
   monthly=m;q('Details').open=false;privacy();rebuild();top();
  }
  function restore(){
   for(const r of monthData)omit.delete(r.key);
   rebuild();
  }
  function all(){for(let j=0;j<cat.length;j++)selected.add(j)}
  const refreshData=()=>{
   const updated=read().filter(r=>ym(r.d)===monthly);
   if(JSON.stringify(monthData)===JSON.stringify(updated))return true;
   rows=read();privacy();setReview(false);rebuild();
   q('Msg').textContent='この月の元の記録が変わりました。内容を確認し直してください。';
   q('Msg').scrollIntoView({block:'nearest'});
   return false;
  };
  function setReview(on){
   review=on;
   for(const id of ['Edit','Side','Options','Details'])q(id).hidden=on;
   q('Review').hidden=!on;q('Stage').classList.toggle('proof63',on);
   paintUI();top();
  }
  function output(save){
   if(dead||!review||!cur?.count||!q('Approve').checked||!refreshData())return;
   try{
    const src=c.toDataURL('image/png');if(!src.startsWith('data:image/png'))throw Error();
    if(save){
     const a=document.createElement('a');a.href=src;a.download='training-month.png';a.click();
     q('Msg').textContent='保存できない場合は「長押し用に表示」をお試しください。';
    }else{
     const img=new Image();img.alt='月間ストーリー 保存用';img.src=src;
     q('Long').replaceChildren(img);img.scrollIntoView({block:'center'});
    }
   }catch{q('Msg').textContent='画像を作れません。もう一度お試しください。'}
  }
  q('Sample').ontoggle=()=>{
   if(dead)return;
   const host=q('Example');
   if(!q('Sample').open||cur?.count){host.replaceChildren();return}
   const sample=document.createElement('canvas');sample.width=1080;sample.style.cssText='width:100%;height:auto;display:block;border-radius:12px';
   sample.setAttribute('aria-label','練習記録のない方向けの見本画像。架空の12日間です。');
   const masks=[1,1,1,1,1,2,2,3,4,4,5,7];
   paint(sample,{byDay:new Map(masks.map((mask,i)=>[i,mask])),days:[1,2,4].map(bit=>masks.filter(m=>m&bit).length),moves:[]},true);
   host.replaceChildren(sample);
  };
  q('Save').onclick=()=>output(true);q('View').onclick=()=>output(false);
  q('Back').onclick=()=>setReview(false);
  q('Proof').onclick=()=>{if(cur?.count&&refreshData())setReview(true)};
  q('Approve').onchange=approve;
  q('Month').onchange=e=>selectMonth(e.target.value);
  q('Prev').onclick=()=>selectMonth(shift(monthly,-1));q('Next').onclick=()=>selectMonth(shift(monthly,1));
  q('Recent').onclick=()=>{all();selectMonth(available.at(-1))};
  q('Restore').onclick=()=>{all();restore()};
  q('All').onclick=restore;
  q('Private').onclick=()=>{privacy(true);rebuild()};
  q('Mask').onchange=()=>{q('Totals').checked=false;resetFeature();rebuild()};
  for(let j=0;j<cat.length;j++)q('K'+j).onclick=()=>{
   if(selected.has(j)){if(selected.size===1)return;selected.delete(j)}else selected.add(j);
   rebuild();
  };
  q('Exercise').onchange=e=>{featured=cur.moves[+e.target.value]?.name||'';q('Name').checked=false;paintUI()};
  for(const id of ['Mode','Color','Size','Totals','Name'])q(id).onchange=paintUI;
  rebuild();
 }
 function open60(source){
  let dead=false,loading='',pendingFrame=null,active=0,grab=null,dirty=false;
  const cleanup=()=>{
   dead=true;
   if(loading)URL.revokeObjectURL(loading);
   for(const f of frames)f.img=null;
   canvas.width=canvas.height=1;
   q('Long').replaceChildren();
  };
  const pane=localPane35('story60','写真と記録のコラージュ','',cleanup);
  if(!pane)return;
  const {root,el,close}=pane,q=n=>pane.q('s60'+n);
  const blank=()=>({img:null,rot:0,z:1,u:.5,v:.5,mono:false,sport:'',day:'',pick:-1,label:false,date:false,caption:'',choices:[]});
  let frames=[blank(),blank(),blank()],rects=[];
  const current=()=>frames[active];
  const count=()=>Number(q('Count').value);
  const visible=()=>frames.slice(0,count());
  const palettes=[
   ['#0e2131','#faf3df','#e2fe75','#153b4b','#35466a','#0d5355'],
   ['#f9f4e9','#122953','#2963df','#325a79','#974337','#305b51'],
   ['#311730','#fff7f1','#ffb69b','#77305c','#90442c','#555485']
  ];
  root.innerHTML=`
   <div class="workspace60">
    <div id="s60Stage"><canvas id="s60Canvas" width="1080" height="1920" aria-label="保存する画像。枠をタップして選択できます"></canvas><i id="s60Outline" aria-hidden="true"></i></div>
    <div id="s60Side">
     <label>枚数<select id="s60Count"><option value="2">2 枠</option><option value="3">3 枠</option></select></label>
     <label>並べ方<select id="s60Layout"><option value="strip">縦に並ぶ</option><option value="pair">左右に並ぶ</option></select></label>
     <label>サイズ<select id="s60Size"><option value="1920">9 : 16</option><option value="1350">4 : 5</option><option value="1080">1 : 1</option></select></label>
     <div id="s60Pal" aria-label="仕上げの色">${palettes.map((p,i)=>'<button data-ink60="'+i+'" style="--sheet60:'+p[0]+';--accent60:'+p[2]+'" aria-label="'+['深海とライム','アイボリーと青','プラムと桃色'][i]+'"></button>').join('')}</div>
     <button id="s60Preview" class="primary35">確認・保存</button>
    </div>
   </div>
   <small id="s60Tip">枠をタップして編集。写真なしでも作れます。記録は選ぶまで入りません。</small>
   <section id="s60Editor">
    <div id="s60Tabs">${[1,2,3].map(n=>'<button data-tab60="'+(n-1)+'">'+n+' 枠目</button>').join('')}</div>
    <div class="row35">
      <label class="pick60">写真を選ぶ<input type="file" id="s60File" accept="image/jpeg,image/png,image/webp,image/heic"></label>
      <button id="s60Record">＋ 記録を選ぶ</button>
    </div>
    <button type="button" id="s60Use68" class="full35" hidden></button>
    <small role="status" id="s60Msg"></small>
    <div id="s60Data" hidden>
      <div class="row35"><label>競技<select id="s60Sport"><option value="">選択する</option><option value="gym">筋トレ</option><option value="swim">水泳</option><option value="hyrox">HYROX</option></select></label>
      <label>記録日<select id="s60Day"></select></label></div>
      <label>載せる記録<select id="s60Pick"></select></label>
      <div id="s60Reveal"><label><input type="checkbox" id="s60Label"> 記録名も表示</label><label><input type="checkbox" id="s60Date"> 日付も表示</label></div>
      <small id="s60DataHint"></small>
      <button id="s60NoData" class="full35">この枠の記録を外す</button>
    </div>
    <details id="s60Crop" hidden><summary>写真の位置・回転・色</summary>
      <small>上の写真をドラッグして位置を変えられます。はみ出す方向だけ動きます。</small>
      ${[['Zoom','拡大','1','3'],['X','左右','0','1'],['Y','上下','0','1']].map(([k,n,a,b])=>'<label>'+n+'<input type="range" id="s60'+k+'" min="'+a+'" max="'+b+'" step=".01"></label>').join('')}
      <div class="row35"><button id="s60Turn">90°回転</button><button id="s60Mono">白黒</button></div>
      <div class="row35"><button id="s60Reset">配置を戻す</button><button id="s60Remove">写真を外す</button></div>
    </details>
    <label class="text60">この枠のひとこと<input type="text" id="s60Caption" maxlength="24" placeholder="任意・24字まで" autocomplete="off"></label>
    <div class="row35"><button id="s60Prev">前へ移す</button><button id="s60Next">後ろへ移す</button></div>
   </section>
   <details id="s60Style"><summary>見出し・余白・番号</summary>
    <label>全体の見出し<input type="text" id="s60Title" maxlength="24" placeholder="IN MOTION" autocomplete="off"></label>
    <label>写真の間隔<input type="range" id="s60Gap" min="0" max="50" step="2" value="18"></label>
    <label><input type="checkbox" id="s60Numbers" checked> 番号を入れる</label>
    <button id="s60Private" class="full35">全枠の記録と入力文を外す</button>
   </details>
   <small>写真は端末内で加工し、画面を閉じると編集内容は消えます。記録の書き換え・自動投稿はありません。</small>
   <div id="s60Review" hidden>
    <button id="s60Back" class="full35">← 編集に戻る</button>
    <h3 id="s60Pixels"></h3>
    <small>写真の顔や場所、入力文や日付を確認してください。選択枠の線・元画像の位置情報・メモは追加しません。</small>
    <div id="s60Proof"></div>
    <label class="check60"><input type="checkbox" id="s60Approve"> この内容で保存する</label>
    <div class="row35"><button id="s60Save" class="primary35">PNGを保存</button><button id="s60View">長押し用に表示</button></div>
    <small id="s60SaveMsg" role="status"></small><div id="s60Long"></div>
   </div>`;
  const canvas=q('Canvas'),ctx=canvas.getContext('2d');
  let ink=0,review=false;
  const label=f=>f.choices[f.pick];
  const readout=f=>{
   const v=label(f);
   return [v&&f.label?v.label:'',v&&f.date?f.day.replaceAll('-','.'):'',v?v.value:'',f.caption.trim()].filter(Boolean);
  };
  const rect=(x,y,w,h,r,color)=>{
   ctx.beginPath();ctx.roundRect(x,y,w,h,Math.max(0,r));if(color){ctx.fillStyle=color;ctx.fill()}
  };
  function letters(s,x,y,sz,w,col,bold=800,right=false){
   ctx.save();ctx.textBaseline='middle';ctx.textAlign=right?'right':'left';
   const font=()=>ctx.font=bold+' '+sz+'px Arial, "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
   font();const width=ctx.measureText(s).width;
   if(width>w){sz=Math.max(22,Math.floor(sz*w/width));font()}
   ctx.fillStyle=col;ctx.fillText(s,x,y,w);ctx.restore();
  }
  function fit(f,r){
   const w=f.rot%2?f.img.height:f.img.width,h=f.rot%2?f.img.width:f.img.height;
   const factor=Math.max(r.w/w,r.h/h)*f.z;
   return {factor,dx:Math.max(0,w*factor-r.w),dy:Math.max(0,h*factor-r.h)};
  }
  function motif(r,i,p){
   const {w,h}=r;
   const g=ctx.createLinearGradient(0,0,w,h);
   g.addColorStop(0,p[3+i]);g.addColorStop(1,'#09192e');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   ctx.save();ctx.translate(w*(i===1?.3:.7),h*.46);ctx.rotate(i===1?.55:-.48);
   for(let j=0;j<42;j++){
    ctx.beginPath();ctx.strokeStyle=j===7||j===29?p[2]:'#f8fbff';ctx.globalAlpha=j===7||j===29?.95:.09+(j%9)*.055;
    ctx.lineWidth=j===7||j===29?6:2;
    const s=32+j*18;
    if(i===0)ctx.ellipse(0,j*4,s,s*.47,0,0,Math.PI*2);
    else if(i===1){ctx.moveTo(-1200,40-s);ctx.bezierCurveTo(-320,240-s,-230,s*.56,1200,150-s*.4)}
    else ctx.roundRect(-s*.45,-s*.45,s*.9,s*.9,s*.2);
    ctx.stroke();
   }
   ctx.restore();
  }
  function drawFrame(r,f,i,p){
   ctx.save();ctx.translate(r.x,r.y);
   const {w,h}=r;rect(0,0,w,h,+q('Gap').value?22:0);ctx.clip();
   if(f.img){
    const {dx,dy,factor}=fit(f,r);
    ctx.fillStyle='#152333';ctx.fillRect(0,0,w,h);ctx.save();
    ctx.translate(w/2+dx*(.5-f.u),h/2+dy*(.5-f.v));ctx.rotate(f.rot*Math.PI/2);ctx.scale(factor,factor);
    if(f.mono)ctx.filter='grayscale(100%)';
    ctx.drawImage(f.img,-f.img.width/2,-f.img.height/2);ctx.restore();
   }else motif(r,i,p);
   const a=label(f),cap=f.caption.trim(),num=q('Numbers').checked;
   const compact=h<336,pad=compact?17:w<540?24:36,width=w-pad*2;
   if(num){
    const bw=compact?74:92,bh=compact?37:51;
    rect(pad,pad,bw,bh,bh/2,p[2]);letters('0'+(i+1),pad+bw*.28,pad+bh*.52,compact?26:32,bw*.5,p[0]);
   }
   if(a||cap){
    const g=ctx.createLinearGradient(0,h*.18,0,h);g.addColorStop(0,'#05121f00');g.addColorStop(1,'#04121af5');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    const sub=a?[f.label?a.label:'',f.date?f.day.replaceAll('-','.'):''].filter(Boolean).join('   /   '):'';
    const size=Math.min(w*.17,h*.21,118),cy=h-(compact?28:w<540?40:52);
    const baseline=cy-(cap?compact?36:46:0)-size*.25;
    if(cap)letters(cap,pad,cy,Math.min(compact?32:45,w*.075),width,'#fcfffe',700);
    if(a){
      if(sub)letters(sub,pad,baseline-size*.65-(compact?13:18),Math.min(compact?30:40,w*.065),width,'#fff',700);
      letters(a.value,pad,baseline,size,width,'#fff',900);
    }
   }
   ctx.restore();
  }
  function outline(){
   const r=rects[active],line=q('Outline');
   line.hidden=review;
   if(!r)return;
   Object.assign(line.style,{left:r.x/10.8+'%',top:r.y/canvas.height*100+'%',width:r.w/10.8+'%',height:r.h/canvas.height*100+'%'});
  }
  function draw(){
   if(dead)return;
   const h=+q('Size').value;
   if(canvas.height!==h)canvas.height=h;
   const p=palettes[ink],n=count(),gap=+q('Gap').value,w=984,y=Math.round(h*.125),rh=h-y-Math.round(h*.105);
   rects=[];
   if(q('Layout').value==='strip'){
    const band=(rh-gap*(n-1))/n;
    for(let i=0;i<n;i++)rects.push({x:48,y:y+i*(band+gap),w,h:band});
   }else{
    const band=n===3?(rh-gap)*.5:rh;
    if(n===3)rects.push({x:48,y,w,h:band});
    for(let i=0;i<2;i++)rects.push({x:48+i*((w+gap)/2),y:y+(n===3?band+gap:0),w:(w-gap)/2,h:band});
   }
   ctx.fillStyle=p[0];ctx.fillRect(0,0,1080,h);
   const titleText=q('Title').value.trim()||'IN MOTION';
   letters(titleText,48,y*.55,Math.min(y*.54,105),786,p[1],900);
   for(let i=0;i<4;i++){
    ctx.fillStyle=i===3?p[2]:p[1];ctx.beginPath();const u=864+i*37;
    ctx.moveTo(u,y*.72);ctx.lineTo(u+30,y*.37);ctx.lineTo(u+52,y*.37);ctx.lineTo(u+22,y*.72);ctx.fill();
   }
   rects.forEach((r,i)=>drawFrame(r,frames[i],i,p));
   const fy=h-(h-y-rh)*.55;
   letters('MOTION   /   SERIES',48,fy,29,446,p[1],750);
   letters('0'+n+'    FRAMES',1032,fy,29,250,p[1],750,true);
   for(let i=0;i<40;i++){ctx.fillStyle=i%6===0?p[2]:p[1];ctx.fillRect(476+i*7,fy-13,i%3===0?4:2,26)}
   outline();
  }
  function changed(){
   dirty=true;q('Approve').checked=false;q('SaveMsg').textContent='';q('Long').replaceChildren();
   draw();
  }

  const recordDays=k=>[...new Set((k==='hyrox'?hyLogs():logs().filter(l=>l.k===(k==='gym'?'g':'s')))
   .map(l=>l.d).filter(n=>Number.isInteger(n)&&n<=today()))].sort((a,b)=>b-a);
  // Re-read the saved day before offering a matching number. Nothing is drawn without explicit selection.
  const hasSource=source&&['gym','swim','hyrox'].includes(source.sport)&&Number.isInteger(source.day)&&source.day<=today();
  const sourceChoices=()=>hasSource?results(source.sport,source.day).lines.filter(a=>!a.list):[];
  const findSource=choices=>choices.findIndex(a=>JSON.stringify(a)===source.pick);
  const offer=()=>{
   const b=q('Use68');b.hidden=true;b.textContent='';
   if(!hasSource||!source.pick||label(current())||!q('Data').hidden)return;
   const choices=sourceChoices(),item=choices[findSource(choices)];
   if(!item)return;
   b.textContent='この枠に追加　'+item.label+'　'+item.value;
   b.hidden=false;
  };
  q('Use68').onclick=()=>{
   const f=current(),choices=sourceChoices(),pick=findSource(choices);
   if(!hasSource||label(f))return;
   if(pick<0){offer();q('Msg').textContent='記録が変わりました。「記録を選ぶ」から選び直してください。';return}
   Object.assign(f,{sport:source.sport,day:isoOf(source.day),choices,pick,date:false,label:false});
   recordUI();offer();changed();q('Msg').textContent='数値を追加しました。記録名・日付は「記録を変更」で指定できます。';
  };
  function recordUI(){
   const f=current(),dates=f.sport?recordDays(f.sport):[];
   q('Sport').value=f.sport;
   q('Day').replaceChildren(new Option(dates.length?'選択する':'記録なし',''));
   dates.forEach(n=>q('Day').add(new Option(isoOf(n),isoOf(n))));
   q('Day').disabled=!dates.length;q('Day').value=f.day;
   q('Pick').replaceChildren(new Option('数値を選ぶ','-1'));
   f.choices.forEach((a,i)=>q('Pick').add(new Option(a.label+'　'+a.value+(f.sport==='swim'&&a.sub?'　'+a.sub:''),String(i))));
   q('Pick').value=String(f.pick);q('Pick').disabled=!f.choices.length;
   q('Label').checked=f.label;q('Date').checked=f.date;
   q('Label').disabled=q('Date').disabled=!label(f);
   q('DataHint').textContent=!f.sport?'競技と日付を選ぶと、この端末の記録を探せます。':
    !dates.length?'この競技の記録はありません。写真やひとことだけでも作れます。':
    !f.day?'日付を選んでください。':!f.choices.length?'この日には載せられる数値がありません。':
    label(f)?'選択中　'+readout(f).join(' ・ '):'記録を選ぶまで画像には載りません。';
   q('Record').textContent=label(f)?'記録を変更':'＋ 記録を選ぶ';
  }
  function controls(){
   const f=current();
   q('Zoom').value=f.z;q('X').value=f.u;q('Y').value=f.v;
   q('Mono').setAttribute('aria-pressed',String(f.mono));
   q('Mono').disabled=!('filter' in ctx);
  }
  function select(i){
   active=i;const f=current();
   root.querySelectorAll('[data-tab60]').forEach((b,k)=>{b.hidden=k>=count();b.setAttribute('aria-pressed',String(i===k))});
   q('Msg').textContent='';q('Data').hidden=true;q('Crop').hidden=!f.img;q('Crop').open=false;
   q('Prev').disabled=i===0;q('Next').disabled=i===count()-1;
   q('Caption').value=f.caption;
   q('Record').textContent=label(f)?'記録を変更':'＋ 記録を選ぶ';
   q('File').parentNode.firstChild.textContent=f.img?'写真を変更':'写真を選ぶ';
   controls();outline();offer();
  }
  function resetImage(f){
   Object.assign(f,{rot:0,z:1,u:.5,v:.5,mono:false});
  }
  function stopLoading(f){
   if(!loading||pendingFrame!==f)return;
   URL.revokeObjectURL(loading);loading='';pendingFrame=null;q('Preview').disabled=false;
  }
  function loadFile(){
   const file=q('File').files[0],f=current();q('File').value='';
   if(!file)return;
   const note=s=>{if(!dead)q('Msg').textContent=s};
   if(!/^image\/(jpeg|png|webp|heic)$/i.test(file.type)||file.size>25*1024*1024){
    note('25MB以下のJPEG、PNG、WebP、対応端末のHEICを選んでください。');return;
   }
   stopLoading(pendingFrame);pendingFrame=f;
   const src=loading=URL.createObjectURL(file),image=new Image();
   q('Preview').disabled=true;
   note('写真を準備しています…');
   function done(){
    URL.revokeObjectURL(src);
    if(dead||loading!==src)return false;
    loading='';pendingFrame=null;q('Preview').disabled=false;return true;
   }
   image.onerror=()=>{if(done())note('読み込めません。JPEGかPNGでお試しください。')};
   image.onload=()=>{
    if(!done()||!frames.includes(f))return;
    const w=image.naturalWidth,h=image.naturalHeight;
    if(!w||!h||w*h>52000000){note('画像が大きいため、解像度を下げてください。');return}
    try{
     const small=document.createElement('canvas'),ratio=Math.min(1,2160/Math.max(w,h));
     small.width=Math.max(1,Math.round(w*ratio));small.height=Math.max(1,Math.round(h*ratio));
     small.getContext('2d').drawImage(image,0,0,small.width,small.height);
     resetImage(f);f.img=small;
     if(current()===f){q('Crop').hidden=false;q('File').parentNode.firstChild.textContent='写真を変更';controls()}
     note((frames.indexOf(f)+1)+'枠目に追加しました。写真をドラッグして調整できます。');changed();
    }catch{note('写真を処理できません。小さいサイズでお試しください。')}
   };
   image.src=src;
  }
  q('File').onchange=loadFile;
  q('Count').onchange=()=>{
   if(count()===2&&(frames[2].img||frames[2].caption||frames[2].sport||pendingFrame===frames[2])){
    if(!confirm('3枠目の写真や入力を外して2枠にしますか？')){q('Count').value='3';return}
    stopLoading(frames[2]);frames[2]=blank();
   }
   q('Layout').options[1].textContent=count()===2?'左右に並ぶ':'上1・下2';
   select(Math.min(active,count()-1));changed();
  };
  for(const id of ['Gap','Numbers','Title','Size','Layout'])q(id).oninput=changed;
  root.querySelectorAll('[data-tab60]').forEach(btn=>btn.onclick=()=>select(+btn.dataset.tab60));
  function palette(){
   root.querySelectorAll('[data-ink60]').forEach(btn=>btn.setAttribute('aria-pressed',String(ink===+btn.dataset.ink60)));
  }
  root.querySelectorAll('[data-ink60]').forEach(btn=>btn.onclick=()=>{ink=+btn.dataset.ink60;palette();changed()});
  function move(d){
   const next=active+d;
   if(next>=count()||next<0)return;
   [frames[active],frames[next]]=[frames[next],frames[active]];select(next);changed();
  }
  q('Prev').onclick=()=>move(-1);q('Next').onclick=()=>move(1);
  q('Record').onclick=()=>{
   const f=current();
   q('Data').hidden=!q('Data').hidden;
   if(!q('Data').hidden){
    if(hasSource&&!f.sport&&recordDays(source.sport).includes(source.day)){
     f.sport=source.sport;f.day=isoOf(source.day);f.choices=sourceChoices();
    }
    recordUI();
   }
   offer();
  };
  const forget=f=>Object.assign(f,{sport:'',day:'',label:false,date:false,pick:-1,choices:[]});
  q('Sport').onchange=()=>{
   const f=current();forget(f);f.sport=q('Sport').value;recordUI();changed();
  };
  q('Day').onchange=()=>{
   const f=current();f.day=q('Day').value;f.label=f.date=false;f.pick=-1;
   f.choices=f.day?results(f.sport,Date.parse(f.day+'T00:00:00Z')/86400000).lines.filter(a=>!a.list):[];
   recordUI();changed();
  };
  q('Pick').onchange=()=>{
   const f=current();f.pick=+q('Pick').value;f.label=f.date=false;
   recordUI();changed();
  };
  q('Label').onchange=q('Date').onchange=()=>{
   const f=current();f.label=q('Label').checked;f.date=q('Date').checked;recordUI();changed();
  };
  q('NoData').onclick=()=>{forget(current());q('Data').hidden=true;recordUI();offer();changed()};
  q('Caption').oninput=()=>{current().caption=q('Caption').value;if(!q('Data').hidden)recordUI();changed()};
  q('Private').onclick=()=>{
   if(!confirm('全枠の記録表示、日付、ひとこと、見出しを外しますか？ 写真と元の記録は残ります。'))return;
   frames.forEach(f=>{forget(f);f.caption=''});q('Title').value='';select(active);changed();
  };
  q('Zoom').oninput=q('X').oninput=q('Y').oninput=()=>{
   Object.assign(current(),{u:+q('X').value,v:+q('Y').value,z:+q('Zoom').value});changed();
  };
  q('Turn').onclick=()=>{
   const f=current();f.rot=(f.rot+1)%4;f.u=f.v=.5;controls();changed();
  };
  q('Mono').onclick=()=>{current().mono=!current().mono;controls();changed()};
  q('Reset').onclick=()=>{resetImage(current());controls();changed()};
  q('Remove').onclick=()=>{
   if(!confirm('この枠から写真だけを外しますか？'))return;
   const f=current();stopLoading(f);resetImage(f);f.img=null;select(active);changed();
  };
  const point=e=>{
   const b=canvas.getBoundingClientRect();
   return {x:(e.clientX-b.left)*1080/b.width,y:(e.clientY-b.top)*canvas.height/b.height};
  };
  canvas.onpointerdown=e=>{
   if(review||!e.isPrimary)return;
   const pos=point(e),i=rects.findIndex(a=>pos.x>=a.x&&pos.x<a.x+a.w&&pos.y>=a.y&&pos.y<a.y+a.h);
   if(i<0)return;
   if(i!==active)select(i);
   const f=current();
   if(!f.img)return;
   canvas.setPointerCapture(e.pointerId);
   grab={id:e.pointerId,pos,f,u:f.u,v:f.v,...fit(f,rects[i])};
  };
  canvas.onpointermove=e=>{
   if(review||!grab||grab.id!==e.pointerId||grab.f!==current())return;
   const {pos,f,u,v,dx,dy}=grab,p=point(e),clamp=n=>Math.max(0,Math.min(1,n));
   if(dx>1)f.u=clamp(u-(p.x-pos.x)/dx);
   if(dy>1)f.v=clamp(v-(p.y-pos.y)/dy);
   controls();changed();
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{grab=null};
  function approve(){
   if(!q('Approve').checked){q('Long').replaceChildren();q('SaveMsg').textContent=''}
   q('Save').disabled=q('View').disabled=!review||!q('Approve').checked||!!loading;
  }
  function setReview(on){
   if(on&&loading)return;
   review=on;grab=null;root.classList.toggle('s60Reviewing',on);
   q('Review').hidden=!on;q('Approve').checked=false;q('Long').replaceChildren();q('SaveMsg').textContent='';
   q('Style').open=false;
   for(const id of ['Editor','Side','Tip','Style'])q(id).hidden=on;
   if(on){
    q('Pixels').textContent='PNG　1080 × '+canvas.height;
    const proof=q('Proof');proof.replaceChildren();
    const add=s=>{const item=document.createElement('div');item.textContent=s;proof.appendChild(item)};
    if(q('Title').value.trim())add('見出し　'+q('Title').value.trim());
    visible().forEach((f,i)=>add((i+1)+'枠目　'+(f.img?'写真':'模様')+' ／ '+(readout(f).join(' ・ ')||'記録と入力文なし')));
   }
   approve();outline();el.scrollTop=0;
  }
  q('Approve').onchange=approve;
  q('Preview').onclick=()=>setReview(true);
  q('Back').onclick=()=>setReview(false);
  function output(save){
   if(dead||loading||!review||!q('Approve').checked)return;
   try{
    const src=canvas.toDataURL('image/png');
    if(!src.startsWith('data:image/png'))throw Error();
    if(save){
     const a=document.createElement('a');a.download='motion-collage.png';a.href=src;a.click();
     q('SaveMsg').textContent='端末に保存できない場合は長押し用の画像をお試しください。';
    }else{
     const img=new Image();img.src=src;img.alt='長押し保存用のコラージュ';q('Long').replaceChildren(img);
     img.scrollIntoView({block:'center'});
    }
   }catch{q('SaveMsg').textContent='画像を作成できません。小さい写真でお試しください。'}
  }
  q('Save').onclick=()=>output(true);q('View').onclick=()=>output(false);
  const discard=()=>!(dirty||loading)||confirm('コラージュの編集内容は消えます。閉じますか？');
  el.querySelector('[data-close35]').onclick=()=>{if(discard())close()};
  el.oncancel=e=>{if(!discard())e.preventDefault()};
  palette();select(0);draw();
 }
 return {open,open60,results,poster36,layer36,graphic36,digest43:period43.draw};
})();
