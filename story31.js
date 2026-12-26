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
     add(n,(best[0]?best[0]+'kg × ':'')+best[1]+unitOf(n),a.length+'セット ／ '+(kindOf(best[2])==='f'?'補助あり':kindOf(best[2])==='d'?'ドロップあり':'トップセット'));
   });
   const list=[];
   groups.forEach((sets,n)=>{
    const chunks=[];
    for(const [w,r,t] of sets){
     const key=(w?w+' kg':'自重・重量なし'),val=r+unitOf(n)+(kindOf(t)==='f'?' 補助':kindOf(t)==='d'?' ドロップ':'');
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
 function open(body,dispose,selected,id,day,videoDefault=false,linked=null,choice=''){
  let k0=names[selected]?selected:desk29.current();
  if(!names[selected]&&!linked){
   const available=k=>results(k,today()).lines.length;
   if(!names[k0]||!available(k0))k0=["gym","swim","hyrox","contest"].find(available)||"free";
  }
  const arr=k0==='hyrox'?hyLogs():logs();
  const initial=Number.isInteger(day)?day:arr.find(l=>l.id===id)?.d;
  const field=(i,l,txt,n=26)=>`<label>${l}<input id="${i}" maxlength="${n}" placeholder="${txt}" autocomplete="off"></label>`;
  const toggle=(i,l,on=true)=>`<label><input type="checkbox" id="${i}" ${on?'checked':''}> ${l}</label>`;
  const palette=[["","競技色"],["#69e8fc","水色"],["#ffad79","オレンジ"],["#d2fe54","ライム"],["#ff9db4","ピンク"],["#ece1b3","サンド"]];
   const editor=`<div class="ssOpts"><select id="ssTheme" aria-label="デザイン">${linked?'':'<option value="arena">ポスター</option><option value="ticket">チケット</option>'}<option value="night">ナイト</option><option value="paper">ペーパー</option><option value="clear">透明背景</option></select>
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
   <div class="stGrid"><select id="ssSport" aria-label="競技">${Object.entries(names).map(([k,t])=>'<option value="'+k+'">'+t+'</option>').join('')}</select><input id="ssDate" aria-label="記録日" type="date" max="${isoOf(today())}"></div>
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
  get("Min").onclick=()=>{for(const key of ["ShowDate","Stats","Sub","Best","Brand"])get(key).checked=false;render()};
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
   const modern=["arena","ticket"].includes(o.theme);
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
   get("Proof").textContent=proof.join(" ・ ");
  }
  const motion=movie32.mount(body,linked,videoDefault,render,clearPhoto);
  dispose(()=>{dead=true;motion.close();clearPhoto();c.width=1;c.height=1});
  function render(){
   if(dead)return;
   const k=linked?'motion':val('Sport'),manual=k==='free',item=manual?{label:val('Label').trim()||'MY DAY',value:val('Value').trim()||'TODAY',sub:''}:lines[get('Pick').selectedIndex];
   get('Art').hidden=!item;
   if(!item){motion.update(null);return}
   const theme=val('Theme');
   get('Best').parentElement.hidden=!item.best;
   get('Stats').parentElement.hidden=manual||!!linked||k==='contest';get('Sub').parentElement.hidden=manual||!!linked||k==='contest'||!!item.list;
   get('Photo').parentElement.hidden=theme==='clear';
   get('Clear').hidden=!photo;get('Crop').hidden=!photo||theme==='clear';
   get('Hold').replaceChildren();
   get('Share').disabled=get('Save').disabled=get('View').disabled=pending||manual&&!val('Value').trim();
   msg(pending?'写真を準備しています…':manual&&!val('Value').trim()?'中央の文字を入力してください。':'');
   const o={item,k,theme,day:k==='contest'?today():Date.parse(val('Date')+'T00:00:00Z')/86400000,stats:on('Stats')?stats:[],badge:on('Best'),showSub:k==='contest'||on('Sub')&&(!item.best||on('Best')),date:on('ShowDate')?val('Date').replaceAll('-','.'):'',brand:on('Brand'),photo,z:+val("Zoom"),pan:+val("Pan"),lr:+val("PanX"),shade:+val("Shade"),turn,fit:val("Fit"),note:val("Note"),head:val("Head").trim(),type:val("Type"),accent,tag:val("Tag")};
   display36(o);
   motion.update(o);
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
   get('Free').hidden=!manual;get('Records').hidden=manual;
   get('Rule').textContent=k==='contest'?'ホーム目標の大会名・開催日・今日からの日数を使います。体組成や体重は入りません。':manual?'自由入力の内容は実績やベストに加算しません。':'自己ベスト表示は過去の日との比較。'+({gym:'同じ種目・同じ重量の通常セットで回数が伸びた場合。',swim:'泳法・距離・プール長が同じ場合。',hyrox:'同部門・大会か練習の区分が同じフル計時のみ。'})[k]+'初回や同記録には付きません。';
   ({lines,stats}=manual||k!=='contest'&&(!Number.isInteger(d)||d>today())?{lines:[],stats:[]}:results(k,d));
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
   get('None').innerHTML=lines.length?'':'<p>この日のこの競技で表示できる記録がありません。ほかの日付・競技を選ぶか、自由入力で作れます。</p><div class="stGrid">'+(dates.length?'<button class="btn" id="ssLast">直近 '+stamp(dates[0])+'</button>':'')+'<button class="btn" id="ssManual">自由入力で作る</button></div>';
   if(get('Last'))get('Last').onclick=()=>{get('Date').value=isoOf(dates[0]);changeDay()};
   if(get('Manual'))get('Manual').onclick=()=>{get('Sport').value='free';changeDay()};
   render();
  }
  get('Sport').value=k0;get('Date').value=isoOf(initial??today());
  function changeDay(){motion.reset();clearPhoto();get('Note').value=get('Head').value=get('Tag').value='';if(customColor){customColor=false;accent=''}get('ShowDate').checked=false;refresh()}
  get('Sport').onchange=get('Date').onchange=changeDay;
  $('s31').oninput=e=>{if(!['ssSport','ssDate','ssPhoto','mmFile','mmPlayer','mmNext','mmPoint36','ssSafe'].includes(e.target.id))render()};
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
 return {open,results,poster36,layer36};
})();
