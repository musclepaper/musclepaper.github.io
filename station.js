// Side view, positions at the beginning, middle and end of each station.
function stationArt(i){
 const teal='#087976',navy='#142d43',orange='#ed622b';
 const seq=(a,b,c=b)=>([1,2,5,6].includes(i)?[a,b,c,c,c]:[a,b,c,b,a]).join(';');
 const move=(attr,a,b,c)=>'<animate attributeName="'+attr+'" dur="3.6s" repeatCount="indefinite" values="'+seq(a,b,c)+'"/>';
 const line=(a,b,w=5,color=navy)=>'<path d="M'+a+' L'+b+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" fill="none"/>';
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const group=(a,b,c,art)=>'<g transform="translate('+a+')"><animateTransform attributeName="transform" type="translate" dur="3.6s" repeatCount="indefinite" values="'+seq(a,b,c)+'"/>'+art+'</g>';
 const sled=line('0 0','60 0',8)+line('25 -6','44 -6',14,orange)+line('5 0','5 -91')+line('55 0','55 -91');
 // shoulder, pelvis, elbow, grip, front knee/ankle, rear knee/ankle
 const poses=[
 [[122,59,119,109,149,46,169,25,134,141,121,176,117,141,103,176],[136,75,114,111,159,82,170,103,137,139,121,176,119,140,103,176],[148,94,107,117,137,122,111,138,138,143,121,176,121,144,103,176]],
 [[97,92,60,122,125,89,153,87,92,132,73,176,41,151,21,176],[120,92,83,122,148,89,176,87,80,154,48,169,111,136,92,176],[143,92,106,122,171,89,199,87,137,135,120,176,88,151,66,176]],
 [[109,81,85,122,137,89,160,103,113,144,113,176,86,151,62,176],[81,72,78,121,108,92,133,106,108,143,113,176,84,150,62,176],[57,75,79,120,70,103,99,109,110,143,113,176,85,151,62,176]],
 [[122,158,74,162,96,160,121,177,40,165,9,176,43,166,14,176],[130,98,95,130,105,120,77,123,132,141,111,176,122,141,103,176],[201,52,186,98,225,37,250,26,211,122,191,151,202,127,180,153],[249,96,215,130,277,100,299,116,248,141,236,176,238,142,224,176]],
 [[176,78,147,125,199,85,224,90,191,94,205,146,187,96,200,146],[147,72,129,125,175,78,202,83,168,112,205,146,166,116,200,146],[85,75,105,125,74,101,108,98,155,136,205,146,154,140,200,146]],
 [[98,67,98,112,96,94,91,122,123,138,135,176,81,146,65,176],[138,67,138,112,136,94,131,122,136,145,109,158,146,142,143,176],[178,67,178,112,176,94,171,122,161,146,145,176,203,138,215,176]],
 [[134,60,132,107,158,77,154,54,155,137,177,176,117,142,94,176],[137,85,135,133,161,102,157,79,177,133,177,176,137,171,94,176],[176,60,174,107,200,77,196,54,175,142,177,176,151,139,129,166]],
 [[174,90,151,135,196,103,206,75,195,138,181,176,183,139,168,176],[179,65,176,112,203,57,216,37,187,144,181,176,174,144,168,176],[179,65,176,112,203,57,216,37,187,144,181,176,174,144,168,176]]
 ][i];
 const at=(p,k)=>p[k]+' '+p[k+1];
 function bone(a,b,w,c){
   const ds=poses.map(p=>'M'+at(p,a)+' L'+at(p,b));
   return '<path d="'+ds[0]+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"><animate attributeName="d" dur="3.6s" repeatCount="indefinite" values="'+(i===3?[...ds,ds[3]]:seq(...ds).split(';')).join(';')+'"/></path>';
 }
 const cord=(x,y,idx=6)=>{
   const ds=poses.map(p=>'M'+at(p,idx)+' L'+x+' '+y);
   return '<path d="'+ds[0]+'" stroke="#53697c" stroke-width="3">'+move('d',...ds)+'</path>';
 };
 const rig=[
 line('226 175','226 15',8)+line('210 15','229 15')+circle(221,149,19,navy)+cord(210,15),
 group('148 174','171 174','194 174',sled),
 group('239 174','212 174','178 174',sled)+'<path stroke="'+orange+'" stroke-width="4" d="M160 103L239 172">'+move('d','M160 103L239 172','M133 106L212 172','M99 109L178 172')+'</path>',
 line('98 185','240 185',3,orange)+line('227 180','240 185',3,orange),
 line('59 153','260 153',6)+line('63 153','63 177')+line('198 143','210 157')+circle(253,122,33,navy)+circle(253,122,21,teal)+cord(249,106)+group('147 135','129 135','105 135',line('-14 0','14 0',8)),
 '', '',line('274 16','274 176',6)+line('271 15','271 44',10,orange)
 ][i];
 const head=poses.map(p=>p[0]+(i===3&&p===poses[0]?16:4)+' '+(p[1]-(i===3&&p===poses[0]?5:18)));
 const face=circle(0,0,13,navy)+circle(8,-1,2,'white');
 const skull=i===3?'<g transform="translate('+head[0]+')"><animateTransform attributeName="transform" type="translate" dur="3.6s" repeatCount="indefinite" values="'+head.concat(head[3]).join(';')+'"/>'+face+'</g>':group(...head,face);
 const bell=line('-7 0','7 0',5)+line('-7 0','-9 13',4)+line('7 0','9 13',4)+circle(0,20,13,orange);
 const gear=i===5?group('91 122','131 122','171 122',bell+'<g transform="translate(23 -4)">'+line('-14 -40','0 0',8,navy)+bell+'</g>'):i===6?group('134 54','137 79','176 54',line('-24 4','16 4',15,orange)):i===7?group('208 72','223 34','258 27',circle(0,0,12,orange)):'';
 const captions=['高く構える → 体を折り、両手を引き下ろす','そりの支柱を押し、小さく前進','ロープをつかみ、腰を後ろに引く','胸を床へ → 足を戻す → 両足で前へ跳ぶ','脚で押す → 上体を起こす → 腕で引く','左右に重りを持ち、姿勢を保って歩く','肩にバッグを担ぎ、踏み込んで立つ','しゃがむ → 立ち上がって的に投げる'];
 return `<div><svg class="stationArt" role="img" aria-label="${HYS[i].n}の模式図" viewBox="0 0 320 198" style="display:block;width:100%;background:#e8f3f3;border-radius:18px">${line('14 181','306 181',3,'#abc3c9')+rig+bone(2,12,12,'#688290')+bone(12,14,10,'#688290')+bone(2,8,14,navy)+bone(8,10,11,navy)+bone(0,2,25,teal)+skull+bone(0,4,10,navy)+bone(4,6,9,navy)+gear}</svg><p>${captions[i]}</p><button class="chip" type="button" data-station-motion>一時停止</button><small>　動作の模式図</small></div>`;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-station-motion]');if(!b)return;
 const svg=b.parentElement.querySelector('svg');
 if(svg.animationsPaused()){svg.unpauseAnimations();b.textContent='一時停止'}else{svg.pauseAnimations();b.textContent='再生'}
});
