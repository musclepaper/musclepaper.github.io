/* Local 2-D tracking of one high-contrast feature, not pose recognition. */
function form29(body,onDispose){
  const drills=[
    ['ベンチプレス','真横から撮り、腕を伸ばした位置でプレートの中心付近の目印を選びます。','下ろす','押す',1],
    ['スクワット','真横から全身を撮り、立位でバー端の模様か腰の目印を選びます。','下がる','立つ',1],
    ['サイドレイズ','正面から撮り、腕を下ろした位置で片方のダンベルの目印を選びます。','上げる','下ろす',-1],
    ['HYROX・スクワット動作','真横から撮り、立位で腰の目印を選びます。競技の有効判定には使えません。','下がる','立つ',1],
    ['水泳・進路','真上から横向きに進む場面を撮り、帽子の目印を選びます。水中動作・泳速は判定できません。','','',0]
  ];
  body.innerHTML=`<style>
   #f29{line-height:1.55;font-size:14px}
   #f29 .f29small{font-size:13px;color:#47615e}
   #f29 .f29badge{display:inline-block;border-radius:6px;color:#126355;background:#ddf4eb;font-size:12px;font-weight:700;padding:4px 8px}
   #f29 .f29panel{margin:12px 0;background:#eaf4ef;border-radius:16px;padding:12px}
   #f29 button{min-height:44px;font:inherit;font-weight:700;cursor:pointer;border:0;background:#e4eee9;color:#154e47;border-radius:12px;padding:8px 10px}
   #f29 button:disabled{opacity:.45;cursor:default}
   #f29 .f29primary{background:#11534b;color:#fff;width:100%}
   #f29 [hidden]{display:none!important}
   #f29 input[type=range]{margin:0;padding:0;border:none;accent-color:#11534b;background:transparent;height:38px}
   #f29 .f29row{display:flex;align-items:center;justify-content:space-between;gap:7px;margin:8px 0}
   #f29 .f29row button{flex:1}
   #f29canvas{display:block;width:auto;height:auto;max-height:44dvh;max-width:100%;cursor:crosshair;border-radius:10px;margin:auto;touch-action:manipulation}
   #f29 .f29strip{border-radius:12px;background:#113e3b;color:white;text-align:center;display:grid;grid-template-columns:repeat(3,1fr);padding:12px 2px;gap:2px;font-size:12px}
   #f29 .f29strip b{display:block;font-size:18px;font-variant-numeric:tabular-nums;color:#fcdf8c}
   #f29 .f29round{border-bottom:1px solid #cadcd5;padding:8px 0}
   #f29summary{padding-top:8px;scroll-margin-top:76px}
   #f29summary canvas{display:block;width:100%;height:auto}
   #f29progress{width:100%;accent-color:#11534b}

   #f29 #f29file{background:white;padding:6px 5px;font-size:13px;margin:3px 0;border:1px solid #bfd3ce}
   #f29file::file-selector-button{font:inherit;font-weight:700;color:white;background:#11534b;border:none;border-radius:8px;padding:10px}
   #f29 #f29picture{margin:10px 0}
   #f29 .f30step{display:flex;align-items:center;gap:7px;margin:12px 0 7px;font-weight:700}
   #f29 .f30step span{display:grid;place-items:center;min-width:23px;height:23px;font-size:12px;color:#fff;background:#15584f;border-radius:100%}
   #f29 #f29target{color:#174a43;border-bottom:3px solid #efbb45}
   #f29 details{background:#ebf3ef;color:#183c37;border-radius:12px;padding:11px 12px;margin:10px 0}
   #f29 details ol{padding-left:20px;margin:10px 0 0}
   #f29 li+li{margin-top:6px}
   #f29 .f30compare{border:1px solid #dfeae6;border-radius:12px;padding:10px;margin:10px 0}
   #f29 .f30legend,#f29 .f30bar{display:flex;gap:6px;align-items:center;justify-content:space-between;margin:8px 0;font-size:13px;font-variant-numeric:tabular-nums}
   #f29 .f30bar>div{display:flex;flex:1;border-radius:4px;overflow:hidden;background:#edf3f0}
   #f29 .f30bar b{min-width:46px;text-align:right}
   #f29 .f30bar i{height:12px;background:#087164}
   #f29 .f30bar i+i{background:#b6681d}
   #f29 .f30legend>span:first-child{color:#09645a}
   #f29 .f30legend>span:nth-child(2){color:#8e480e}
   #f29 .f30legend{font-weight:bold}
   #f29 .f30compare small{display:block;font-size:12px;color:#47615e}
   #f29 .f29round button{width:100%;margin-top:6px}
   #f29 #f29saved{padding:12px;background:#fff2bc;border-radius:12px}
   #f29 .f31result{background:#e9f3f1;color:#163937;padding:12px;border-radius:14px;margin:6px 0 12px}
   #f29 .f31result h3{font-size:17px;margin:5px 0}
   #f29 .f31result small{display:block;color:#405e61;font-size:12px}
   #f29 .f31result button{width:100%;background:white;border:1px solid #c2dcce;margin-bottom:6px}
   #f29 #f29hint{font-size:14px;background:#fef0bd;color:#4a370f;padding:8px;border-radius:10px}
   #f29 #f29choices:empty{display:none}
   #f29 #f29choices button{background:#133c42;color:#fff}
   #f29 #f29assist,#f29 #f29fix{width:100%;margin-bottom:6px}
   #f29 #f29fix{background:#144f47;color:#fff}
   #f29 .f32metric{margin:12px 0;padding:12px;border-radius:14px;border:1px solid #cfdfdb;background:#fff}
   #f29 .f32metric .f29row{flex-wrap:wrap}
   #f29 .f32metric button{font-size:13px;padding:8px 4px;line-height:1.45}
   #f29 .f32metric button[aria-pressed="true"]{background:#104e47;color:#fff}
   #f29 .f32scale{position:relative;height:20px;margin:10px 0 0;background:repeating-linear-gradient(to right,#d3e0dc 0 1px,transparent 1px 10%),#edf4f1;border-right:1px solid #d3e0dc}
   #f29 .f32scale i{position:absolute;height:100%;background:#087263}
   #f29 .f32scale em{position:absolute;top:-3px;height:26px;width:1px;background:#063c36}
   #f29 .f32labels,#f29 .f32split{display:flex;justify-content:space-between;font-size:12px;color:#355955;gap:8px}
   #f29 .f32labels{margin:5px 0 8px}
   #f29 .f32split{margin:8px 0;font-size:14px}
   #f29 .f32story{margin-top:10px;padding:12px;background:#fff4d7;border-radius:12px}
   #f29 .f32story p{margin:5px 0 0;color:#4a422b;font-size:12px}
   #f29 .f34pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
   #f29 #f29replay canvas{max-width:100%;height:auto;display:block;border-radius:10px;margin:5px auto}
   #f29 .f34pair button{width:100%;font-size:13px}
   #f29 .f34flex{display:flex;flex-wrap:wrap;gap:4px 10px}
   #f29 .f34flex label{display:flex;align-items:center;gap:4px;min-height:40px;cursor:pointer}
   #f29 .f34flex input[type=checkbox]{width:19px;height:19px;margin:0;accent-color:#11534b}
   #f29 [data-film=speed]{width:32%;margin:0}
   #f29 #f29time{font-variant-numeric:tabular-nums}
   #f29 .f35hero,#f29 .f35compare{background:linear-gradient(150deg,#102e36,#164d4c);color:#effffb;border-radius:18px;padding:13px;margin:10px 0 14px}
   #f29 .f35hero h3,#f29 .f35compare h3{font-size:20px;color:#f6fff9;line-height:1.35;margin:6px 0}
   #f29 .f35hero small,#f29 .f35compare small{font-size:12px;color:#afe6d5}
   #f29 .f35hero p,#f29 .f35compare p,#f29 .f35hero label,#f29 .f35compare label{margin:7px 0;font-size:13px;color:#dbede6}
   #f29 .f35hero select,#f29 .f35compare select{background:#fff;color:#164541;margin:4px 0;width:100%;font-size:16px}
   #f29 .f35hero button{width:100%;padding:10px 3px;background:#caff94;color:#103c34}
   #f29 .f35hero #f29picture{cursor:pointer;margin:7px 0 2px}
   #f29 .f35hero #f29practice35{color:#ffdc70;text-align:center;display:block;margin:4px 0 10px}
   #f29 .f35frames,#f29 .f35read{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px 0}
   #f29 .f35frames button{background:#0c272c;color:#ffda63;padding:0;border-radius:12px;overflow:hidden}
   #f29 .f35frames button+button{color:#6ef1ca}
   #f29 .f35frames button b{display:block;font-size:13px;margin:5px 0 7px}
   #f29 .f35opts{display:flex;gap:4px;flex-wrap:wrap}
   #f29 .f35opts button{padding:7px 6px;font-size:13px;flex:1 1 auto;color:#dff9f2;background:#ffffff13}
   #f29 .f35opts button[aria-pressed=true]{background:#d5ffa4;color:#143e35}
   #f29 .f35read b{font-size:17px;border-radius:10px;padding:6px;background:#ffffff10;color:#efffd9;text-align:center}
   #f29 .f35compare input[type=range]{accent-color:#d6ff9f;display:block;width:100%}
   #f29 .f35compare{scroll-margin:64px}
   #f29 .f35compare label{display:block}
   #f29 .f35quick{display:flex;gap:6px;align-items:center}
   #f29 .f35quick button{flex:1;font-size:14px!important}
   #f29 #f29prep39 label,#f29 #f29exact39{display:flex;align-items:center;gap:7px;min-height:42px}
   #f29 #f29prep39 input,#f29 #f29exact39 input{flex:0 0 20px;width:20px;height:20px;accent-color:#0d6955}
   #f29 #f29prep39 p{margin:6px 0}
   #f29 #f29prep39 summary{font-weight:750}
   #f29 #f29lens39{background:#12363c;border-radius:14px;color:#ebfcfa;padding:9px}
   #f29 #f29lens39 canvas{width:107px;height:107px;max-width:100%;object-fit:contain;border-radius:9px}
   #f29 .f39dpad{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:center;gap:3px}
   #f29 .f39dpad button{padding:3px;min-width:0;min-height:43px;font-size:18px}
   #f29 #f29confirm39{width:100%;background:#d9ff99;margin-top:8px}
   #f29 #f29pair39{font-variant-numeric:tabular-nums}
   #f29 #f29match{padding:12px;scroll-margin-top:65px}
   #f29 #f29match h3{margin:2px 0 7px;font-size:18px}
   #f29 #f29match details{background:#ffffff11;color:#e6fcf9;border-radius:12px;margin:7px 0;padding:8px 10px}
   #f29 #f29match summary{font-weight:700;cursor:pointer;min-height:36px;line-height:1.45;padding:7px 0;font-size:14px}
   #f29 #f29match button{font-size:14px;min-width:0;line-height:1.35;padding:7px 5px;touch-action:manipulation}
   #f29 #f29match select{min-width:0;max-width:100%;min-height:43px;padding:6px;font-size:15px;margin:0}
   #f29 #f29match .f35frames button{padding:0;position:relative;align-self:start}
   #f29 #f29match .f35frames button[disabled]{opacity:1}
   #f29 #f29match .f35frames{margin:6px 0;gap:5px}
   #f29 #f29match .f35frames canvas{width:100%;display:block}
   #f29 #f29match .f35frames b{line-height:1.4;margin:4px 0;font-size:12px}
   #f29 #f29match .f39current{display:flex;align-items:center;justify-content:space-between;font-size:13px;gap:4px;color:#def9ef}
   #f29 #f29match .f39current b{font-size:14px;color:#ffdf77}
   #f29 #f29match .f39steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:4px 0}
   #f29 #f29match .f39steps button{font-size:13px;padding:5px 2px}
   #f29 #f29match .f39play{display:grid;grid-template-columns:minmax(0,1fr) 74px 54px;gap:5px;margin:7px 0}
   #f29 #f29match .f39play button:first-child,#f29 #f29match button[aria-pressed=true]{background:#d4ff97;color:#123a31}
   #f29 #f29match .f39play button{font-size:14px;min-height:47px}
   #f29 #f29match .f39two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:6px 0}
   #f29 #f29match .f39two label{margin:0}
   #f29 #f29match .f39note{border-left:3px solid #d6f986;padding:0 0 0 8px;color:#f2fffd;font-size:14px;line-height:1.55}
   #f29 #f29match .f39warn{display:block;color:#ffe391}
   #f29 #f29match .f39wide{width:100%;margin:4px 0}
   #f29 #f29match .f39blend canvas{border-radius:11px;max-height:40dvh;object-fit:contain}
   #f29 #f29match .f39blend .f39current{margin:4px 0}
   #f29 #f29match .f39blend .f39current span:last-child{color:#8effd6}
   #f29 #f29match .f39blend .f39current span:first-child{color:#ffda63}
   #f29 #f29match .f39guide{font-size:13px;color:#a8ffe6;padding:4px 0}
   #f29 #f29match .f39adjust{display:grid;grid-template-columns:1fr 50px 50px;gap:6px;align-items:center;margin:5px 0}
   #f29 #f29match .f39adjust button{font-size:16px}
   #f29 #f29match .f35read b{font-size:15px}
   #f29 #f29match .f39bottom{display:block;color:#cfe4dc;line-height:1.6}
   #f29 #f29match .f39steps button[data-mt35="half"]{font-size:13px}
   #f29 #f29match .f39play button[data-mt35="loop"]{font-size:12px}
   #f29 #f29match .f35opts button{flex:1 1 auto}
   #f29 #f29match input[type=range]{height:31px}
   #f29 #f29match .f39solo button{width:100%;margin:5px 0}
   #f29 #f29match [data-mt35="scrub"]{touch-action:pan-y}
   #f29 .f39prepText{background:#d4f2ee;display:block;padding:8px 10px;border-radius:10px;font-size:13px;color:#135649}
   #f29 .f39guide p,#f29 .f39guide li{font-size:13px}
   #f29 #f29prep39 label span{color:#184237;font-weight:650}
   #f29 #f29keep39{margin:8px 0;padding:11px;background:#fff2ce;color:#4f3f15;border-radius:13px}
   #f29 #f29keep39 button{width:100%;margin:4px 0}
   #f29 #f29keep39 .f29primary{color:white}
   @media(max-width:355px){#f29 #f29match{padding-inline:9px}#f29 #f29match .f39play button{font-size:13px}}
   #f29 .f35hero #f29target{color:#ffdf76}
   #f29 #f29lens39>.f29row{display:grid;grid-template-columns:minmax(0,1fr) 135px;gap:7px}
   #f29 #f29lens39 .f39dpad button{width:100%;padding:0}
   #f29 #f29lens39 canvas{justify-self:center}
   #f29 #f29lens39 small{display:block;color:#e7fffa;line-height:1.6}
   #f29 #f29check39 small{line-height:1.5}
   #f29 #f29match .f35frames button{align-self:stretch}
   #f29 #f29match .f35frames button b{white-space:normal}
   #f29 #f29match .f39edit button{width:100%}
   #f29 #f29aim39{margin-top:4px}
   #f29 .f43{--ink:#133e43;--accent:#16695b;--soft:#e2f1eb;color:var(--ink);font-size:14px;line-height:1.48;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
   #f29 .f43 *{box-sizing:border-box;min-width:0}
   #f29 .f43 :is(button,select){cursor:pointer;line-height:1.35;font-size:14px;border-radius:11px;font-weight:700;margin:0;padding:7px 6px;min-height:42px;max-width:100%}
   #f29 .f43 button{background:var(--soft);color:#10584d}
   #f29 .f43 :is(button:focus-visible,select:focus-visible,input:focus-visible){outline:3px solid #d68f35;outline-offset:2px}
   #f29 .f43 select{display:block;width:100%;background:#fff;color:#103e42;border:1px solid #bbcfc8;margin:5px 0;font-size:16px}
   #f29 .f43 .wide43{width:100%;margin-top:6px}
   #f29 .f43 .dark43,#f29 .f43 button[aria-pressed=true]{background:#0e5e55;color:#fff}
   #f29 .f43 summary{font-weight:700;cursor:pointer;color:#144b44}
   #f29 .f43 :is(p,label,small){font-size:13px;line-height:1.55;color:#446460;margin:6px 0}
   #f29 .f43 small{display:block;font-size:12px}
   #f29 .f43 .eyebrow43{letter-spacing:.08em;font-size:11px;color:#186955;font-weight:850;display:block}
   #f29 .f43 h3{font-size:18px;line-height:1.45;color:#103b40;margin:3px 0 6px}
   #f29 .f43 .hint43{border-radius:12px;padding:10px;background:#fff3cf;color:#593c19;font-size:13px;margin:7px 0}
   #f29 .f43 .hint43:empty{display:none}
   #f29 .f43 .flex43{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
   #f29 .f43 :is(.two43,.three43,.five43){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:6px 0}
   #f29 .f43 .three43{grid-template-columns:repeat(3,minmax(0,1fr))}
   #f29 .f43 .five43{grid-template-columns:repeat(5,minmax(0,1fr));gap:3px}
   #f29 .f43 :is(.five43,.three43) button{padding-inline:2px;font-size:13px}
   #f29 .f43 :is(input[type=range],output){width:100%;display:block}
   #f29 .f43 output{font-size:14px;font-weight:750}
   #f29 .f43 details{scroll-margin-top:68px;margin:7px 0;background:#eff6f2;border:1px solid #d3e5dd;padding:9px 10px}
   #f29 .f43 details[open] summary{margin-bottom:7px}
   #f29 .f43 .watch43{position:relative;background:#102d37;border-radius:13px;overflow:hidden;margin:8px 0;color:#e9fffe;display:grid;justify-items:center}
   #f29 .f43 .watch43 canvas{width:auto;height:auto;max-width:100%;max-height:34dvh;touch-action:manipulation;border-radius:0}
   #f29 .f43 .watch43 canvas[data-pick=true]{cursor:crosshair;box-shadow:inset 0 0 0 2px #ffda61}
   #f29 .f43 .foot43{display:flex;justify-content:space-between;align-items:center;font-size:12px;width:100%;gap:4px;padding:6px 9px;background:#0c2630}
   #f29 .f43 .watch43 .foot43 b{color:#ffdb79}
   #f29 .f43 .line43{padding:8px 0;border-top:1px solid #c9dfd5;color:#14534b}
   #f29 .f43 .line43 button{font-size:13px;background:white}
   #f29 .f43 .line43 strong{font-size:15px}
   #f29 .f43 .focus43{background:#e5f5ec;padding:11px;border-radius:12px;margin:7px 0}
   #f29 .f43 .focus43 strong{display:block;color:#095a4c;font-size:17px;line-height:1.38}
   #f29 .f43 .focus43 p:last-child{margin-bottom:0}
   #f29 .f43 .meter43{position:relative;display:block;height:7px;overflow:hidden;background:#d9e9e6;border-radius:9px;margin:3px 0}
   #f29 .f43 .meter43 i{display:block;background:#097766;height:100%;border-radius:9px}
   #f29 .f43 .meter43 i.a43{background:#b5721d}
   #f29 .f43 .time43{display:grid;grid-template-columns:minmax(0,.87fr) repeat(2,minmax(0,1fr));align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #dcebe5;font-size:13px}
   #f29 .f43 .time43.sw43{grid-template-columns:1fr 2fr}
   #f29 .f43 .time43 button{font-size:12px;padding-inline:1px;min-height:40px}
   #f29 .f43 .mini43{background:#103a43;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;border-radius:14px;padding:8px;color:#dcf6ed}
   #f29 .f43 .mini43 button{border:1px solid transparent;padding:3px;background:#184851;color:#ddf7ef;font-size:12px}
   #f29 .f43 .mini43 button[aria-pressed=true]{border-color:#ffce68;color:#ffdc80;background:#215954}
   #f29 .f43 .mini43 canvas{width:100%;height:auto;max-height:100px;object-fit:contain}
   #f29 .f43 .mini43 button b{font-size:12px;display:block;margin:2px 0}
   #f29 .f43 .anchor43{background:#fff2d5;color:#634112}
   #f29 .f43 .border43{padding:9px;border:1px dashed #92b5a9;border-radius:13px}
   #f29 .f43 .tab43{background:#e7f0ec;padding:3px;border-radius:13px}
   #f29 .f43 .tab43 button{background:transparent;line-height:1.3;border-radius:10px}
   #f29 .f43 .tab43 button[aria-pressed=true]{background:white;color:#0b5854;box-shadow:0 2px 7px #0c4a4024}
   #f29 .f43 .cap43{display:flex;align-items:center;justify-content:space-between;gap:8px}
   #f29 .f43 .cap43 button{font-size:12px;flex-shrink:0}
   #f29 .f43 .phase43{border-top:1px solid #dce9e5;padding:8px 0;margin-top:8px}
   #f29 .f43 .phase43 button{width:100%;display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:13px;line-height:1.45;margin:4px 0}
   #f29 .f43 .phase43 button span{white-space:nowrap}
   #f29 #f29study43{scroll-margin-top:64px;margin:0 0 10px}
   #f29 #f29study43 [data-s43=entry]{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:12px;background:linear-gradient(135deg,#fff4c9,#ffe6b6);text-align:left;color:#51361a;border-radius:15px}
   #f29 #f29study43 [data-s43=entry] span{display:block;font-size:16px}
   #f29 #f29study43 [data-s43=entry] small{color:#704f22;font-weight:520;margin:2px 0}
   #f29 #f29study43 [data-s43=entry] i{flex-shrink:0;display:grid;place-items:center;background:#143c43;width:33px;height:33px;border-radius:50%;color:#fff1cc;font-style:normal;font-size:20px}
   #f29 #f29study43 [data-s43=work]{border:1px solid #cadaD4;background:#fff;border-radius:18px;padding:11px;box-shadow:0 3px 8px #0c332909}
   #f29 #f29return43{margin-top:5px}
   #f29 #f29saved43{margin:8px 0;padding:10px;border-radius:15px;background:#e3f6ef}
   #f29 #f29saved43 button{background:#fff;color:#09604f}
   #f29 #f29saved43 button:first-child{background:#106458;color:white}
   @media(max-width:360px){#f29 #f29study43 [data-s43=work]{padding:8px}#f29 .f43 .three43 button{font-size:12px}#f29 .f43 .five43 button{font-size:12px}#f29 .f43 .time43{font-size:12px;gap:4px}}
  </style><div id="f29">
    <div class="f29row"><b>動画の動きを比べる</b><span class="f29badge">端末内・送信なし</span></div>
    <aside id="f29saved43" class="f43" hidden></aside>
    <div class="f35hero"><small>① 種目を選ぶ　② 動画で目印をタップ</small>
      <select id="f29kind" aria-label="練習の種類">${drills.map(d=>'<option>'+d[0]+'</option>').join('')}</select>
      <label class="focus49">見たい動き<select id="f29aim39" aria-label="見比べる箇所"></select></label>
      <h3 id="f29goal35" hidden></h3>
      <p class="how49"><b id="f29position"></b>で固定。<br>追う目印は <b id="f29target"></b>。</p><div id="f29picture"></div>
      <small id="f29practice35" role="status"></small><p id="f29prepare71"></p>
      <div class="f35quick"><button type="button" id="f29demo">見本を見る</button><button type="button" id="f29choose35">動画を選ぶ</button></div>

    </div>
    <button type="button" id="f62Start"><span><b>2本を同期して見る</b><small>別々の動画でも同じ局面で止める</small></span><span>›</span></button>
    <section id="pair62" hidden aria-label="2本を同期して見る"></section>
    <button type="button" id="f29tempo53"><span><b>4コマでテンポ比較</b><small>追跡なしで、2回の時間差を見つける</small></span><span>›</span></button>
    <section id="f29tempoPanel53" hidden aria-label="4コマでテンポ比較"></section>
    <details class="config49"><summary>比較の設定と撮影のコツ</summary><label id="f29compare35">時間のそろえ方<select id="f29purpose35"><option value="phase">同じ局面での位置</option><option value="elapsed">同じ秒数での進み具合</option></select></label>
    <p id="f29why35"></p><p id="f29tip"></p></details>
    <details id="f29prep39"><summary>撮影前の確認　<span id="f29done39"></span></summary>
      <div id="f29prep43" class="f43"></div>
      <p class="f39prepText" id="f29what39"></p><div id="f29check39"></div>
      <small>チェックは撮り方の目安。点を追って見比べる機能で、姿勢の自動採点はしません。</small><ol>
      <li>施設と映る人の許可を取り、他の人が映らない場所で撮影。スマホを通路や器具の動く範囲に置かないでください。</li>
      <li>横向き・通常速度で固定し、追う点が画面内に収まる距離で試し撮り。体が小さすぎるときは、撮った動画を先に切り取ります。</li>
      <li>動き始めの少し前から、2〜3回分を目安に撮ります。暗い場所や逆光、ズーム、カメラで追いかける撮り方は避けます。</li>
    </ol></details>

    <div id="f29keep39" hidden><b id="f29kept39"></b>
     <p>同じ高さ・向きから撮った、同じ種目の動画を選びます。Bでも同じ場所の目印を選択してください。Aは現在の画面のメモリ内のみです。</p>
     <button type="button" id="f29other39" class="f29primary">比較する動画 B を選ぶ</button>
     <button type="button" id="f29drop39">比較用の映像 A を消す</button></div>
    <div hidden id="f29saved"><p id="f29info"></p><button type="button" id="f29forget">平均時間の基準を消す</button></div>
    <input hidden id="f29file" type="file" accept="video/*" aria-label="端末の動画を選ぶ">

    <p class="f29small">映像の1点から動きと時間を比べます。水泳は帽子の進路のみ。姿勢の自動採点はしません。</p>
    <p id="f29status" role="status"></p>
    <section hidden id="f29stage">
      <div class="f30step"><span id="f29number">3</span><b id="f29task">開始時刻を選び、目印をタップ</b></div>
      <div class="f29row"><b id="f29phase"></b><output id="f29time"></output></div>
      <label id="f29exact39"><input type="checkbox" id="f29precision39">拡大して目印を決める</label>
      <div id="f29lens39" hidden>
       <div class="f29row">
         <canvas id="f29closeup39" width="100" height="100" aria-label="選択中の目印の拡大"></canvas>
         <div class="f39dpad"><i></i><button type="button" data-n39="0:-1" aria-label="上に移動">↑</button><i></i>
          <button type="button" data-n39="-1:0" aria-label="左に移動">←</button><i></i><button type="button" data-n39="1:0" aria-label="右に移動">→</button>
          <i></i><button type="button" data-n39="0:1" aria-label="下に移動">↓</button><i></i></div>
       </div>
       <small>模様の境目に合わせます。近くの特徴に自動で寄せるため、選んだ点と少しずれることがあります。</small>
       <button type="button" id="f29confirm39">この場所で追う</button></div>
      <canvas id="f29canvas" aria-label="追跡したい目印をタップ"></canvas>
      <input type="range" id="f29seek" min="0" max="0" value="0" step="1" aria-label="動画の時刻">
      <div class="f29row"><button type="button" id="f29prev">−0.1秒</button><button type="button" id="f29next">＋0.1秒</button></div>
      <div class="f29row" id="f29step"><button type="button" id="f29minus">−1秒</button><button type="button" id="f29plus">＋1秒</button><button type="button" id="f29begin">先頭へ</button></div>
      <label id="f29cap">ここから追う長さ<select id="f29limit"><option value="100">最長10秒</option><option value="50">最長5秒</option><option value="20">最長2秒</option></select></label>
      <button class="f29primary" hidden type="button" id="f29return43">比較に戻る</button>
      <div hidden id="f29replay"></div>
      <button type="button" hidden id="f29back">点の修正をやめて戻る</button>
      <p id="f29hint" role="status"></p>
      <div id="f29choices" class="f29row"></div>
      <button type="button" id="f29assist">どこを押す？ 動く目印の候補を見る</button>
      <button type="button" hidden id="f29fix">点を直す</button>
      <button type="button" id="f29run" class="f29primary" disabled>ここから自動追跡</button>
      <progress hidden id="f29progress"></progress>
      <div id="f29summary"></div>
      <div class="f29row"><button type="button" id="f29again">位置を選び直す</button><button type="button" id="f29clear">動画を閉じる</button></div>
    </section>
    <p class="f29small">映像はアプリに保存しません。明るさの変化・体の回転・手ぶれ・重なりで追跡がずれることがあります。</p>
    <button type="button" data-tools="manual">写真・動画で角度を手動比較する</button>
  </div>`;
  const el=k=>body.querySelector('#f29'+k), kind=el('kind'), file=el('file'), stage=el('stage'), canvas=el('canvas'), ctx=canvas.getContext('2d'),
        status=el('status'), run=el('run'), hint=el('hint'), seek=el('seek'), progress=el('progress'), summary=el('summary');
  const tmp=document.createElement('canvas'), view=tmp.getContext('2d',{willReadFrequently:true}), pad=8;
  let sourceFile=null,guide=null;
  let video,url,isDemo=false,mode='pick',token=0,tick=0,last=0,ref,trail=[],pending=null,disposed=false;
  const seconds=t=>(t/10).toFixed(1)+'秒', clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const control=(name,fn)=>{el(name).onclick=fn};
  // 二つの動画を手で区切る。追跡中の時計・動画・比較結果から独立させる。
  let leavePair62=null;
  const start62=body.querySelector('#f62Start');
  start62.onclick=()=>{
    if(disposed||mode==='run'||leaveTempo53||leavePair62)return;
    review34?.pause();twin39?.pause();
    const host=body.querySelector('#pair62'),wrap=host.parentElement;
    const index=kind.selectedIndex,drill=drills[index],water=index===4;
    const startVideo=sourceFile&&!stage.hidden&&!isDemo?sourceFile:null;
    const names=water?['通過 1','通過 2','通過 3']:['開始','切り返し','終了'];
    const parts=water?['前の区間','後の区間']:[drill[2],drill[3]];
    const hint=water?['帽子が最初の線を通過','帽子が中間の線を通過','帽子が最後の線を通過']:[
      ['バーが下がり始める','バーが最も低い位置','押し終わる'],
      ['腰が下がり始める','腰が最も低い位置','立ち終わる'],
      ['腕が上がり始める','重りが最も高い位置','腕を下ろし終わる'],
      ['腰が下がり始める','腰が最も低い位置','立ち終わる']
    ][index];
    const advice=water?'同じ方向に泳ぎ、同じ3か所を通過する場面を使います。帽子とロープの間を見比べます。泳速や水中の動きは測れません。':idea39()[2];
    const aim=water?'帽子':shots[index][2],btn=(id,t,c='')=>`<button type="button" data-f62="${id}" class="${c}">${t}</button>`;
    const q=k=>host.querySelector('#p62'+k),button=k=>host.querySelector('[data-f62="'+k+'"]');
    const tab=i=>i?'B':'A',sec=n=>(n/1000).toFixed(2)+'秒',top=()=>host.scrollIntoView({block:'start'});
    const show=text=>q('Message').textContent=text;
    const slot=()=>({v:null,u:'',ready:false,duration:0,x:[],undo:null,cancel:null});
    const all=[slot(),slot()],axes=['同じ局面','開始を一致',water?'中間を一致':'切り返しを一致'];
    let alive=true,target=0,editIndex=0,axis=0,stage62='edit',timer=0,playing=false,p=0,shown=-1,serial=0;
    let points=[[],[]],grid=false,reverse=false,pendingPoint=false,frame=0;
    const live=()=>alive&&!disposed&&host.isConnected;
    const complete=r=>!!r.ready&&r.x.length===3;
    const setActive=(node,on)=>node.setAttribute('aria-pressed',String(on));
    const noTimers=()=>{clearTimeout(timer);playing=false;if(q('Auto'))q('Auto').textContent='連続で見る'};
    function cancel(){
      noTimers();serial++;cancelAnimationFrame(frame);
      for(const r of all){r.cancel?.();r.v?.pause()}
    }
    function release(r){
      r.cancel?.();clearTimeout(r.loadTimer);
      if(r.v){
        const v=r.v;r.v=null;
        v.onloadedmetadata=v.onloadeddata=v.onerror=v.ontimeupdate=v.onplay=v.onpause=v.onseeking=v.onseeked=null;
        v.pause();v.removeAttribute('src');v.load();v.remove();
      }
      if(r.u)URL.revokeObjectURL(r.u);
      Object.assign(r,slot());
    }
    function exit(){
      alive=false;cancel();for(const r of all)release(r);
      document.removeEventListener('visibilitychange',cover);
      window.removeEventListener('pagehide',exit);
      leavePair62=null;wrap.classList.remove('sync62');host.classList.remove('veil62');
      host.hidden=true;host.replaceChildren();host.onclick=host.onchange=host.oninput=null;
      if(!disposed){start62.focus({preventScroll:true});start62.scrollIntoView({block:'center'})}
    }
    function cover(){
      if(!document.hidden||!alive)return;
      noTimers();for(const r of all)r.v?.pause();
      if(all.some(r=>r.v)){host.classList.add('veil62');top()}
    }
    function emptyPath(){
      points=[[],[]];pendingPoint=false;
    }
    wrap.classList.add('sync62');host.hidden=false;
    host.innerHTML=`<div class="head62"><div><small>${drill[0]}　・　手動</small><strong>2本を同期して見る</strong></div>${btn('exit','戻る')}</div>
     <div id="p62Cover">${btn('reveal','映像を再表示','primary62')+btn('exit','閉じて消す')}</div>
     <div id="p62Editor">
      <div class="tabs62">${[0,1].map(i=>btn('slot'+i,'動画 '+tab(i))).join('')}</div>
      <div id="p62Prep">
       <div class="guide62"><b>同じ動きを2本、3つの印で比較</b>
        <p>${shots[index][0]}・${shots[index][1]}からスマホを固定。両方とも同じ高さと距離、通常の撮影速度で、${aim}を画面に入れます。</p>
        <p>${water?advice:'各動画で開始、切り返し、終了を指定。速さが違っても、途中の同じ局面を2画面で確認できます。'}</p>
       </div>
       <small>許可のある場所で、ほかの人が映らないように撮影してください。各200MB・3分以内。映像は端末内だけで扱い、閉じると印も消えます。</small>
      </div>
      <input type="file" id="p62File" accept="video/*" hidden>
      <div id="p62Load">${btn('pick','動画 A を選ぶ','primary62')}${startVideo?btn('use','開いていた動画を A に使う','wide62'):''}</div>
      <div id="p62Single" hidden>
       <div id="p62Window"></div>
       <div class="head62"><b id="p62Clock"></b><select id="p62Speed" aria-label="再生速度"><option value="1">1倍</option><option value="0.5">0.5倍</option><option value="0.25">0.25倍</option></select></div>
       <input id="p62Seek" type="range" min="0" max="1" step="10" aria-label="動画の位置">
       <div class="three62">${btn('left','−0.05秒')+btn('play','再生')+btn('right','＋0.05秒')}</div>
       <div class="three62 marks62">${names.map((n,i)=>btn('mark'+i,n)).join('')}</div>
       <small id="p62Hint"></small>${btn('go','B を選ぶ','primary62')}${btn('set','印を付ける','primary62')}
       <div class="tabs62">${btn('undo','印を戻す')+btn('replace','動画を替える')}</div>
      </div>
     </div>
     <div id="p62Compare" hidden>
      <div class="three62">${axes.map((a,i)=>btn('axis'+i,a)).join('')}</div>
      <div class="duo62">${[0,1].map(i=>`<div><b id="p62Label${i}">${tab(i)}</b><canvas width="360" height="460" id="p62Frame${i}" aria-label="動画 ${tab(i)}"></canvas><small id="p62At${i}"></small></div>`).join('')}</div>
      <div id="p62Status"></div>
      <input type="range" id="p62Sync" min="0" max="1000" step="1" value="0" aria-label="比較する位置">
      <div class="five62">${[names[0],'前半½',names[1],'後半½',names[2]].map((s,j)=>btn('seek'+j,s)).join('')}</div>
      <div class="three62">${btn('prev','‹ 1目盛')}<button type="button" data-f62="auto" id="p62Auto">連続で見る</button>${btn('next','1目盛 ›')}</div>
      <small id="p62Explain"></small>
      <div class="tabs62">${btn('grid','補助線')+btn('flip','B を左右反転')}</div>
      <div id="p62Times"></div>
      <details id="p62Path"><summary>5場面の目印を手で結ぶ</summary>
       <p>各場面で A と B の ${aim} を順にタップ。画面内の同じ点が見える場面を使います。自動追跡はしません。</p>
       ${btn('trace','目印を置く','wide62')}<div id="p62Dots"></div>
       <div class="tabs62">${btn('last','直前の点を戻す')+btn('clear','点を消す')}</div>
      </details>
      <div class="guide62"><b>ここを見比べる</b><p>${advice}</p><small>撮影の角度や距離で見え方が変わります。スロー撮影や編集済みの映像では秒数は動画上の時間です。姿勢の採点や診断はしません。</small></div>
      <div class="tabs62">${btn('edit0','A の印を直す')+btn('edit1','B の印を直す')}</div>
     </div>
     <div id="p62Message" role="status"></div>`;
    leavePair62=exit;document.addEventListener('visibilitychange',cover);window.addEventListener('pagehide',exit);
    function editor(i){
      cancel();target=i;stage62='edit';show('');
      q('Editor').hidden=false;q('Compare').hidden=true;
      for(let a=0;a<2;a++){
        const r=all[a];if(r.v)r.v.hidden=i!==a;
        setActive(button('slot'+a),a===i);
        button('slot'+a).textContent='動画 '+tab(a)+(r.x.length?'　'+r.x.length+'/3':'');
      }
      const r=all[i];
      button('slot1').disabled=!complete(all[0])&&!all[1].v;
      button('pick').textContent='動画 '+tab(i)+' を選ぶ';
      if(button('use'))button('use').hidden=!!i;
      q('Load').hidden=!!r.v;q('Prep').hidden=!!r.v;
      q('Single').hidden=!r.ready;
      editIndex=Math.min(2,r.x.length);
      button('go').hidden=!complete(r);
      button('set').className=complete(r)?'wide62':'primary62';
      button('go').textContent=all.every(complete)?'2本を見比べる':tab(1-i)+' に進む';
      if(r.ready){r.v.playbackRate=+q('Speed').value;syncEditor()}
      top();
    }
    function fail(r,t){
      cancel();release(r);emptyPath();editor(all.indexOf(r));show(t);
    }
    function load(f){
      if(!f||!live())return;
      if(f.size<=0||f.size>200*1024*1024||!/^video\/(mp4|webm|quicktime|x-m4v)$/i.test(f.type)){show('200MB以内のMP4、MOV、WebMを選んでください。');return}
      const r=all[target];
      if(r.x.length&&!confirm('この動画の3つの印と比較の目印を消し、新しい動画に替えますか？'))return;
      cancel();release(r);emptyPath();
      const v=document.createElement('video');v.muted=v.defaultMuted=true;v.playsInline=true;
      v.disableRemotePlayback=v.disablePictureInPicture=true;v.preload='auto';r.v=v;
      q('Window').append(v);editor(target);show('動画を開いています…');
      const liveVideo=()=>live()&&r.v===v;
      v.onerror=()=>{if(liveVideo())fail(r,'この動画は再生できません。短い別の動画を選んでください。')};
      v.onloadedmetadata=()=>{
        if(!liveVideo())return;
        if(!Number.isFinite(v.duration)||v.duration<.12||v.duration>180||!v.videoWidth||!v.videoHeight){fail(r,'長さが確認できる3分以内の動画を選びます。');return}
        r.duration=Math.floor((v.duration-.001)*100)*10;
      };
      v.onloadeddata=()=>{
        if(!liveVideo()||r.ready||!r.duration)return;
        clearTimeout(r.loadTimer);r.ready=true;
        if(stage62==='edit'&&all[target]===r)editor(target);
      };
      v.onseeking=v.onseeked=v.onpause=v.ontimeupdate=()=>{if(liveVideo()&&all[target]===r)syncEditor()};
      v.onplay=()=>{
        if(liveVideo()&&stage62==='edit'&&all[target]===r)syncEditor();
        else v.pause();
      };
      r.loadTimer=setTimeout(()=>{if(liveVideo()&&!r.ready)fail(r,'読み込みが進みません。短い動画で試してください。')},12000);
      try{r.u=URL.createObjectURL(f);v.src=r.u;v.load()}catch{fail(r,'動画を開けません。')}
    }
    const at=r=>clamp(Math.round(r.v.currentTime*100)*10,0,r.duration);
    const range=r=>[editIndex?r.x[editIndex-1]+50:0,r.x[editIndex+1]!=null?r.x[editIndex+1]-50:r.duration];
    function syncEditor(){
      const r=all[target],v=r.v;
      if(!live()||stage62!=='edit'||!r.ready)return;
      const t=at(r),[lo,hi]=range(r);
      q('Clock').textContent=sec(t)+' / '+sec(r.duration);
      q('Seek').max=r.duration;q('Seek').value=t;
      button('play').textContent=v.paused?'再生':'停止';
      button('undo').disabled=!r.undo;
      const out=t<lo||t>hi;
      button('set').disabled=v.seeking||v.readyState<2||out;
      q('Hint').textContent=out?'前後の印から0.05秒以上離します。'+sec(lo)+'〜'+sec(hi):hint[editIndex];
      button('set').textContent=names[editIndex]+(r.x[editIndex]!=null?'を更新':'に決定');
      names.forEach((name,i)=>{
        const z=button('mark'+i);z.disabled=i>r.x.length;setActive(z,i===editIndex);
        z.innerHTML=name+'<small>'+(r.x[i]!=null?sec(r.x[i]):'—')+'</small>';
      });
    }
    function seek(t){
      const r=all[target];if(!r.ready)return;
      r.v.pause();r.v.currentTime=clamp(t,0,r.duration)/1000;syncEditor();
    }
    function confirmMark(){
      const r=all[target];r.v.pause();syncEditor();
      if(button('set').disabled)return;
      const t=at(r);
      if(t!==r.x[editIndex]){
        if(points[0].length&&!confirm('時刻を変更すると、比較中の目印は消えます。続けますか？'))return;
        r.undo=r.x.slice();r.x[editIndex]=t;emptyPath();
      }
      editor(target);
      if(complete(r)){button('go').scrollIntoView({block:'nearest'});show('3か所を指定しました。時刻を押すと調整できます。')}
    }
    const span=(r,j)=>r.x[j+1]-r.x[j],duration=r=>r.x[2]-r.x[0];
    function table(){
      const a=all[0],b=all[1];
      const rows=[parts[0],parts[1],'全体'].map((n,i)=>{
        const x=i===2?duration(a):span(a,i),y=i===2?duration(b):span(b,i);
        return `<div><b>${n}</b><span>${sec(x)}</span><span>${sec(y)}</span><b>${y===x?'同じ':(y>x?'＋':'−')+sec(Math.abs(y-x))}</b></div>`;
      });
      const delta=[span(b,0)-span(a,0),span(b,1)-span(a,1)];
      const max=Math.abs(delta[0])>=Math.abs(delta[1])?0:1;
      const insight=delta[max]===0?'指定した2区間の時間は同じです。':
        Math.abs(delta[0])===Math.abs(delta[1])?'どちらの区間も時間差は '+sec(Math.abs(delta[0]))+'。':
        '差が大きいのは「'+parts[max]+'」。B が '+sec(Math.abs(delta[max]))+(delta[max]>0?'長め':'短め')+'です。';
      q('Times').innerHTML='<b>'+insight+'</b><div><b>区間</b><b>A</b><b>B</b><b>B − A</b></div>'+rows.join('')+'<small>手で選んだ時刻の差です。印の付け方や元動画のフレーム間隔で変わります。</small>';
    }
    function spanAxis(){
      if(axis===0)return [0,1000];
      return axis===1?[0,Math.max(...all.map(duration))]:
       [-Math.max(...all.map(r=>span(r,0))),Math.max(...all.map(r=>span(r,1)))];
    }
    // 時間で合わせるときは元の印に正確に止まれるようミリ秒を使う。
    const coordinate=t=>spanAxis()[0]+t;
    const limit62=()=>Number(q('Sync').max),stride62=()=>Math.max(1,Math.round(limit62()/40));
    function request(r,t){
      if(axis===0){
        const j=t<=500?0:1;
        return r.x[j]+span(r,j)*(t-500*j)/500;
      }
      return r.x[axis-1]+coordinate(t);
    }
    function writeAxis(){
      const [a,b]=spanAxis(),pos=t=>t-a;
      q('Sync').max=b-a;
      const cuts=axis===0?[0,250,500,750,1000]:axis===1?
        [0,...all.map(r=>pos(span(r,0))),pos(Math.min(...all.map(duration))),b-a]:
        [0,pos(-Math.min(...all.map(r=>span(r,0)))),pos(0),pos(Math.min(...all.map(r=>span(r,1)))),b-a];
      const mark=water?'中間':'折返し';
      const labels=axis===0?[names[0],'前半½',mark,'後半½',names[2]]:axis===1?
       ['開始','A '+mark,'B '+mark,'先に終了','最後']:['最初','両方開始',mark,'先に終了','最後'];
      cuts.forEach((v,i)=>{const z=button('seek'+i);z.textContent=labels[i];z.dataset.to=v});
      axes.forEach((v,i)=>setActive(button('axis'+i),axis===i));
      q('Explain').textContent=axis===0?'前半と後半を別々に伸縮し、各区間の同じ割合で表示。連続表示はコマ送りで実時間とは異なります。':
        (axis===1?'開始':names[1])+'を0秒にそろえます。範囲外は端で止まります。連続表示はコマ送りです。';
    }
    // 両方のシークが終わってから対で描く。途中で操作された位置は表示しない。
    function frameAt(r,ms){
      const v=r.v,t=ms/1000;
      if(!v.seeking&&v.readyState>=2&&Math.abs(v.currentTime-t)<.0005)return Promise.resolve(true);
      return new Promise(resolve=>{
        const done=ok=>{
          clearTimeout(timeout);
          v.removeEventListener('seeked',land);v.removeEventListener('canplay',land);v.removeEventListener('error',bad);
          r.cancel=null;resolve(ok);
        };
        const land=()=>{if(!v.seeking&&v.readyState>=2&&Math.abs(v.currentTime-t)<.08)done(true)};
        const bad=()=>done(false),timeout=setTimeout(bad,5500);r.cancel=bad;
        v.addEventListener('seeked',land);v.addEventListener('canplay',land);v.addEventListener('error',bad);
        try{v.currentTime=t;land()}catch{bad()}
      });
    }
    const rects=[];
    function draw(i){
      const r=all[i],v=r.v,c=q('Frame'+i),g=c.getContext('2d'),flip=i===1&&reverse;
      const z=Math.min(c.width/v.videoWidth,c.height/v.videoHeight),w=v.videoWidth*z,h=v.videoHeight*z;
      const x=(c.width-w)/2,y=(c.height-h)/2;
      rects[i]={x,y,w,h};
      g.fillStyle='#132f35';g.fillRect(0,0,c.width,c.height);
      g.save();
      if(flip){g.translate(c.width,0);g.scale(-1,1)}
      g.drawImage(v,x,y,w,h);g.restore();
      if(grid){
        g.strokeStyle='rgba(255,255,255,.66)';g.lineWidth=1.7;g.beginPath();
        for(let j=1;j<=4;j++){
          g.moveTo(x+w*j/5,y);g.lineTo(x+w*j/5,y+h);g.moveTo(x,y+h*j/5);g.lineTo(x+w,y+h*j/5);
        }
        g.stroke();
      }
      if(axis!==0||!points[i].length)return;
      const coords=points[i].map(pt=>[x+(flip?1-pt.x:pt.x)*w,y+pt.y*h]);
      g.beginPath();for(const [u,v] of coords)g.lineTo(u,v);
      g.strokeStyle='#16332c';g.lineWidth=9;g.stroke();
      g.strokeStyle=i?'#ffe588':'#70ffcd';g.lineWidth=5;g.stroke();
      coords.forEach(([u,v],j)=>{
        g.beginPath();g.arc(u,v,p===j*250?12:7,0,Math.PI*2);
        g.strokeStyle='#113132';g.lineWidth=3;g.fillStyle=i?'#ffe588':'#70ffcd';g.fill();g.stroke();
      });
    }
    function traceStatus(){
      const count=points[0].length+points[1].length;
      button('last').disabled=button('clear').disabled=!count;
      button('trace').disabled=pendingPoint;
      button('trace').textContent=count===10?'点を重ねて見る':count?'目印の続きを置く':'目印を置く';
      q('Dots').textContent=count===10?'5組の目印を線で結びました。線はタップ位置を結んだ目安です。':count?'目印 '+count+' / 10。局面を合わせた表示にだけ重ねます。':'';
      if(pendingPoint){
        q('Status').textContent=(Math.floor(count/2)+1)+' / 5　'+tab(count%2)+' の '+aim+' をタップ';
      }
      for(let i=0;i<2;i++)q('Frame'+i).classList.toggle('pick62',pendingPoint&&count%2===i);
    }
    async function sync(t,auto=false){
      if(stage62!=='pair'||!live())return;
      if(!auto)noTimers();
      const requestId=++serial;
      all.forEach(r=>r.cancel?.());
      p=clamp(Math.round(t),0,limit62());q('Sync').value=p;
      shown=-1;
      const asked=all.map(r=>request(r,p)),times=all.map((r,i)=>Math.round(clamp(asked[i],r.x[0],r.x[2])));
      q('Status').textContent='映像を合わせています…';
      const ok=await Promise.all(all.map((r,i)=>frameAt(r,times[i])));
      if(!live()||requestId!==serial||stage62!=='pair')return;
      if(!ok.every(Boolean)){noTimers();q('Status').textContent='同じ位置を読み込めません。少し動かして選び直してください。';return}
      try{
        for(let i=0;i<2;i++)draw(i);
      }catch{noTimers();q('Status').textContent='描画に失敗しました。短い動画でお試しください。';return}
      shown=p;
      for(let i=0;i<2;i++){
        q('Label'+i).textContent=tab(i)+'　'+sec(times[i])+(i&&reverse?'　反転':'');
        const r=all[i];
        q('At'+i).textContent=asked[i]<r.x[0]?'開始で停止':asked[i]>r.x[2]?'終了で停止':'開始から '+sec(times[i]-r.x[0]);
      }
      const stamp=coordinate(p);
      const title=axis===0?(p===500?names[1]:p===0?names[0]:p===1000?names[2]:parts[p<500?0:1]+'　'+Math.round((p%500)/5)+'%'):
        (axis===1?'開始':names[1])+'から '+(stamp<0?'−':'＋')+sec(Math.abs(stamp));
      q('Status').textContent=title;
      for(let j=0;j<5;j++)setActive(button('seek'+j),+button('seek'+j).dataset.to===p);
      traceStatus();
      if(playing&&auto){
        if(p===limit62())noTimers();
        else timer=setTimeout(()=>sync(p+stride62(),true),120);
      }
    }
    function compare(){
      if(!all.every(complete))return;
      cancel();stage62='pair';pendingPoint=false;
      q('Editor').hidden=true;q('Compare').hidden=false;show('');
      button('grid').setAttribute('aria-pressed',String(grid));setActive(button('flip'),reverse);
      const landscape=all.every(r=>r.v.videoWidth>r.v.videoHeight);
      for(let j=0;j<2;j++)q('Frame'+j).height=landscape?265:504;
      table();writeAxis();sync(+button('seek2').dataset.to);top();
    }
    function trace(){
      axis=0;writeAxis();
      const count=points[0].length+points[1].length;
      pendingPoint=count<10;sync(pendingPoint?Math.floor(count/2)*250:500);
      host.scrollIntoView({block:'start'});
    }
    for(let i=0;i<2;i++){
      const canvas=q('Frame'+i);
      canvas.onclick=e=>{
        if(!pendingPoint||shown!==p||document.hidden||i!==(points[0].length+points[1].length)%2)return;
        const r=rects[i],dom=canvas.getBoundingClientRect();
        let x=((e.clientX-dom.left)*canvas.width/dom.width-r.x)/r.w;
        const y=((e.clientY-dom.top)*canvas.height/dom.height-r.y)/r.h;
        if(x<0||x>1||y<0||y>1){q('Status').textContent=tab(i)+' の余白を避けてタップしてください。';return}
        if(i===1&&reverse)x=1-x;
        points[i].push({x,y});trace();
      };
    }
    host.onclick=ev=>{
      const hit=ev.target.closest('[data-f62]');if(!hit||hit.disabled||!live())return;
      const op=hit.dataset.f62,j=Number(op.slice(-1)),r=all[target],v=r.v;
      if(op==='exit'){if(!all.some(r=>r.x.length)||confirm('2本の比較と印を消して戻りますか？ 元の動画と1点追跡は変更しません。'))exit();return}
      if(op==='reveal'){if(!document.hidden)host.classList.remove('veil62');return}
      if(op.startsWith('slot')||op.startsWith('edit'))return editor(j);
      if(op==='pick'||op==='replace'){v?.pause();q('File').click();return}
      if(op==='use'){load(startVideo);return}
      if(op==='go')return all.every(complete)?compare():editor(1-target);
      if(stage62==='edit'){
        if(!r.ready)return;
        if(op==='play'){
          if(!v.paused)v.pause();else v.play().catch(()=>{if(live()&&r.v===v)show('再生できない場合はスライダーをご利用ください。')});
        }
        if(op==='left'||op==='right')seek(at(r)+(op==='left'?-50:50));
        if(op.startsWith('mark')){editIndex=j;seek(r.x[j]??at(r))}
        if(op==='set')confirmMark();
        if(op==='undo'&&r.undo){
          if(points[0].length&&!confirm('比較の目印も消して印を戻しますか？'))return;
          r.x=r.undo;r.undo=null;emptyPath();editor(target);
        }
        return;
      }
      if(op==='trace')return trace();
      if(op==='last'){
        const list=points[0].length>points[1].length?points[0]:points[1];list.pop();return trace();
      }
      if(op==='clear'){emptyPath();return sync(p)}
      pendingPoint=false;
      if(op==='auto'){
        if(playing)return noTimers();
        playing=true;q('Auto').textContent='停止';sync(p===limit62()?0:p,true);return;
      }
      if(op.startsWith('axis')){axis=j;writeAxis();return sync(+button('seek2').dataset.to)}
      if(op.startsWith('seek'))return sync(+hit.dataset.to);
      if(op==='next'||op==='prev')return sync(p+(op==='next'?1:-1)*stride62());
      if(op==='grid'){grid=!grid;setActive(hit,grid)}
      if(op==='flip'){reverse=!reverse;setActive(hit,reverse)}
      sync(p);
    };
    host.oninput=e=>{
      if(e.target===q('Seek'))seek(+e.target.value);
      if(e.target===q('Sync')){pendingPoint=false;sync(+e.target.value)}
    };
    host.onchange=e=>{
      if(e.target===q('File')){const f=e.target.files[0];e.target.value='';if(f)load(f)}
      if(e.target===q('Speed')&&all[target].v)all[target].v.playbackRate=+e.target.value;
    };
    editor(0);
  };
  // 追跡を使わない時間比較。0.1秒の整数で区切り、開いている間だけコマを保持。
  let leaveTempo53=null;
  control("tempo53",()=>{
    if(disposed||mode==="run"||leaveTempo53||leavePair62)return;
    if(loadingFrame){review34?.pause();twin39?.pause();if(loadingFrame)return}
    review34?.pause();twin39?.pause();
    const host=el("tempoPanel53"),wrap=host.parentElement;
    const k=kind.selectedIndex,water=k===4,drill=drills[k],prior=sourceFile&&!stage.hidden?sourceFile:null;
    const labels=water?["1本目","2本目","3本目","4本目"]:["開始","到着","離れる","終了"];
    const names=water?["1 → 2","2 → 3","3 → 4"]:[drill[2],"折り返し",drill[3]];
    const cues=water?["帽子が最初の線に重なる","同じ場所を基準に2本目を通過","同様に3本目を通過","最後の線を通過"]:[
      ["バーが下がり始める","バーが最も低い所に着く","バーが上がり始める","押し終わる"],
      ["下がり始める","最も低い所に着く","立ち上がり始める","立ち終わる"],
      ["手が上がり始める","重りが最も高い所に着く","重りが下がり始める","下ろし終わる"],
      ["腰が下がり始める","一番低い所に着く","腰が上がり始める","立ち終わる"]
    ][k];
    const sample=water?[[3,11,20,30],[39,46,54,65]]:[[3,13,17,25],[32,41,51,63]];
    const button=(action,txt,cls="",attr="")=>`<button type="button" data-t53="${action}" class="${cls}" ${attr}>${txt}</button>`;
    const node=id=>host.querySelector("#t53"+id),ctrl=key=>host.querySelector('[data-t53="'+key+'"]');
    const showTop=()=>host.scrollIntoView({block:"start"});
    const s=t=>(t/10).toFixed(1),tag=i=>i?"B":"A",empty=()=>[null,null,null,null],full=a=>a.every(Boolean);
    let marks=[empty(),empty()],backup=null,set=0,at=0,now=0,min=0,max=68,busy=false,playing=false,timer=0;
    let m=null,u=null,pendingSeek=null,source="",active=true,ready=false;
    let refLine=50,axis=water?"x":"y",guideOn=false,phase=1,edge=1;
    const release=()=>{
      pause();clearTimeout(pendingSeek);pendingSeek=null;busy=ready=false;
      if(m){m.onloadeddata=m.onseeked=m.onerror=null;m.pause();m.removeAttribute("src");m.load();m.remove();m=null}
      if(u){URL.revokeObjectURL(u);u=null}
      marks=[empty(),empty()];backup=null;
    };
    const visibility=()=>{if(document.hidden){pause();if(ready&&!node("Editor").hidden)sync()}};
    const exit=()=>{
      active=false;release();document.removeEventListener("visibilitychange",visibility);
      wrap.classList.remove("tempoMode53");host.hidden=true;host.replaceChildren();host.onclick=null;host.oninput=null;host.onchange=null;
      leaveTempo53=null;
      if(!disposed){const target=el("tempoLink53")||el("tempo53");target.focus({preventScroll:true});target.scrollIntoView({block:"center"})}
    };
    leaveTempo53=exit;document.addEventListener("visibilitychange",visibility);
    host.hidden=false;wrap.classList.add("tempoMode53");
    host.innerHTML=`
      <div class="top53"><div><small>${drill[0]}</small><b>4コマでテンポ比較</b></div>${button("exit","戻る")}</div>
      <section id="t53Start">
        <article class="lead53"><b>${water?"同じ区間を泳いだ2本を比べる":"最初と最後、どこで時間が変わった？"}</b>
         <p>${water?"固定カメラの映像で、2回とも帽子が同じ4か所を通る時刻を選びます。":"1本の動画から2回分。動き始め、折り返しの前後、動き終わりを選びます。途中で目印が隠れても、4場面が見えれば比較できます。"}</p>
         <div class="road53">${labels.map((l,i)=>`<span>${i+1}　${l}</span>`).join("")}</div></article>
        ${prior?button("reuse","開いている動画を使う","go53"):""}
        ${button("pick",prior?"別の動画を選ぶ":"動画を選ぶ",prior?"wide53":"go53")}
        ${button("demo","図形の見本で結果を見る","wide53")}
        <small>通常速度の動画を選択。端末内だけで処理し、戻るとこの比較は消えます。元の追跡結果には影響しません。</small>
        <input type="file" accept="video/*" id="t53File" hidden aria-label="テンポ比較の動画">
      </section>
      <p id="t53Info" role="status"></p>
      <section id="t53Editor" hidden>
        <div id="t53Tabs" class="row53"></div>
        <p id="t53Step"></p>
        <div class="film53"><canvas id="t53Frame" aria-label="選んだ時刻のコマ"></canvas><span id="t53Clock"></span></div>
        <input id="t53Seek" type="range" min="0" value="0" step="1" aria-label="動画の時刻">
        <div class="row53 nudges53">${button("prevSec","−1秒")}${button("prev","−0.1")}${button("play","▶ 送る")}${button("next","＋0.1")}${button("nextSec","＋1秒")}</div>
        ${button("mark","決定","go53")}
        <small id="t53Tip" role="status"></small>
        ${button("match","Aと同じ区間時間へ","wide53","hidden")}
        <div class="row53" id="t53Marks"></div>
        <div id="t53After"></div>
      </section>
      <section id="t53Result" hidden></section>
      <div hidden id="t53Footer">
        <details><summary>操作と数字の見方</summary>
         <p>「送る」で0.1秒ずつゆっくり進みます。見たいコマで止め、＋0.1と−0.1で調整します。処理に時間がかかる端末では表示時刻を基準にします。</p>
         <p>${water?"同じ方向で4本の目印を通る2本を選びます。画面の間隔は実距離とは異なり、泳速や水中の動きは測れません。":"「到着」から「離れる」までには方向転換も含みます。止まった時間の自動測定ではありません。2つを同じ時刻にすると間は0.0秒です。"}</p>
         <p>Bの2つ目の印から、直前の印を基準にAと同じ区間時間の場面へ移動できます。映像を見ながら時刻を調整して決定します。</p>
         <p>時刻は0.1秒刻みの概算です。コマの選び方でも差が出ます。フォームの正誤や競技の有効判定には使えません。</p></details>
        ${button("restart","動画の選択に戻る","wide53")}
      </div>`;
    const frame=node("Frame"),sx=frame.getContext("2d",{alpha:false}),seek53=node("Seek");
    function pause(){
      playing=false;clearTimeout(timer);const b=ctrl("play");if(b)b.textContent="▶ 送る";
    }
    function readyAt(t){
      clearTimeout(pendingSeek);if(m)m.onseeked=null;busy=false;now=t;seek53.value=t;
      node("Clock").textContent=s(t)+" 秒";if(!node("Editor").hidden)node("Info").textContent=source+" ／ 0.1秒刻み ・ 音声なし";sync();
      if(playing){
        if(t===max||document.hidden){pause();sync()}
        else timer=setTimeout(()=>jump(now+1,true),200);
      }
    }
    function jump(t,auto=false){
      if(!auto)pause();
      if(!ready||!active)return;
      t=clamp(t,min,max);
      busy=true;sync();seek53.value=t;
      if(!m){paintDemo(t);readyAt(t);return}
      const player=m;
      const display=()=>{
        if(player!==m||player.seeking||Math.abs(player.currentTime-t/10)>.06)return;
        try{sx.drawImage(player,0,0,frame.width,frame.height);readyAt(t)}
        catch{fail53()}
      };
      player.onseeked=display;
      clearTimeout(pendingSeek);
      pendingSeek=setTimeout(fail53,12000);
      if(!player.seeking&&Math.abs(player.currentTime-t/10)<.005)display();
      else try{player.currentTime=t/10}catch{fail53()}
    }
    function paintDemo(t){
      const a=sample[t<sample[1][0]?0:1];
      const ratio=j=>clamp((t-a[j])/(a[j+1]-a[j]),0,1);
      const f=water?(ratio(0)+ratio(1)+ratio(2))/3:ratio(0)-ratio(2);
      const second=a===sample[1],x=water?54+252*f:180+(second?18*f:0),y=water?99+(second?10*f:0):k===2?157-106*f:45+106*f;
      sx.fillStyle="#0f3740";sx.fillRect(0,0,360,200);sx.fillStyle="#24515a";
      for(let i=0;i<360;i+=18)sx.fillRect(i,0,1,200);
      for(let i=0;i<200;i+=18)sx.fillRect(0,i,360,1);
      sx.fillStyle="#7fd1be";
      if(water){for(let i=0;i<4;i++)sx.fillRect(53+84*i,10,2,180)}
      else sx.fillRect(91,y-3,178,6);
      for(const [r,c] of [[25,"#082832"],[20,"#79b4ba"],[15,"#162e3e"],[7,"#ffdb83"]]){
        sx.fillStyle=c;sx.beginPath();sx.arc(x,y,r,0,7);sx.fill();
      }
    }
    function shot(t){
      const c=document.createElement("canvas");c.width=frame.width;c.height=frame.height;c.getContext("2d").drawImage(frame,0,0);
      return {t,c};
    }
    function start53(f){
      release();marks=[empty(),empty()];now=set=at=0;phase=edge=1;guideOn=false;refLine=50;axis=water?"x":"y";
      node("Start").hidden=true;node("Footer").hidden=false;
      if(!f){
        source="図形の見本";min=0;max=68;frame.width=360;frame.height=200;ready=true;
        marks=sample.map(a=>a.map(t=>{paintDemo(t);return shot(t)}));
        report53();return;
      }
      source="この動画";node("Info").textContent="読み込み中…";
      const v=m=document.createElement("video");v.muted=v.playsInline=true;v.preload="auto";v.hidden=true;
      v.setAttribute("aria-hidden","true");host.append(v);
      v.onerror=()=>{if(v===m)fail53()};
      v.onloadeddata=()=>{
        if(v!==m||ready)return;
        if(!isFinite(v.duration)||v.duration<.6||!v.videoWidth||!v.videoHeight)return fail53();
        const scale=360/Math.max(v.videoWidth,v.videoHeight);
        frame.width=Math.round(v.videoWidth*scale);frame.height=Math.round(v.videoHeight*scale);
        if(Math.min(frame.width,frame.height)<60)return fail53();
        // Some MP4s begin at a positive media timestamp; do not time an inaccessible opening frame.
        min=Math.max(0,Math.ceil(10*Math.max(v.currentTime,v.seekable.length?v.seekable.start(0):0)-.001));
        max=Math.floor(v.duration*10-.01);if(max-min<(water?3:2))return fail53();
        clearTimeout(pendingSeek);ready=true;editor(0,0,min);
      };
      pendingSeek=setTimeout(fail53,15000);
      try{u=URL.createObjectURL(f);v.src=u;v.load()}catch{fail53()}
    }
    function reset53(){
      release();node("Start").hidden=false;node("Editor").hidden=node("Result").hidden=node("Footer").hidden=true;
      node("Result").replaceChildren();node("File").value="";node("Info").textContent="";frame.width=frame.height=1;showTop();
    }
    function fail53(){
      if(!active)return;
      if(ready&&m&&marks.some(a=>a.some(Boolean))){
        pause();clearTimeout(pendingSeek);m.onseeked=null;busy=true;sync();
        node("Info").textContent="コマを開けません。別の時刻を試してください。決めた印は残っています。";return
      }
      reset53();node("Info").textContent="そのコマを開けません。通常速度の短いMP4動画などを試してください。";
    }
    function conflict(){
      const rows=marks[set],prev=rows[at-1],next=rows[at+1];
      if(busy)return "コマを読み込み中…";
      if(set&&now<marks[0][3].t)return "Aが終わってからの場面を選びます。";
      if(!set&&marks[1][0]&&now>marks[1][0].t)return "Bの開始を越えています。";
      if(prev&&(now<prev.t||now===prev.t&&(at!==2||water)))return labels[at-1]+"より後ろに進めてください。";
      if(next&&(now>next.t||now===next.t&&(at!==1||water)))return labels[at+1]+"より前に戻してください。";
      if(!next&&max-now<([water?3:2,water?2:1,1,0][at]))return "残りが短いので、少し前を選びます。";
      return "";
    }
    function sameTempo(){
      if(set!==1||!at)return null;
      // Anchor the current phase at the previous B mark, not the start of the repetition.
      return marks[1][at-1].t+marks[0][at].t-marks[0][at-1].t;
    }
    function sync(){
      const err=conflict(),btn=ctrl("mark");
      btn.textContent=playing?"ここで止める":tag(set)+" ・ "+labels[at]+(marks[set][at]?" を変更":" を決める");
      btn.disabled=!playing&&!!err;
      node("Tip").textContent=playing?"止めてから0.1秒ずつ調整できます。":err||(!water&&at===2?"間を取らなければ「到着」と同じ時刻にできます。":"時刻を動かし、決めた場面を押すと修正できます。");
      const target=sameTempo(),match=ctrl("match");
      match.hidden=target==null;
      if(target!=null){
        const next=marks[1][at+1],outside=target>max||next&&(target>next.t||target===next.t&&(water||at!==1));
        match.textContent=outside?"Aと同じ長さでは次の印か末尾を越えます":"Aの「"+names[at-1]+"」と同じ長さへ　"+seconds(target);
        match.disabled=!!outside||playing||busy||target===now;
        if(!playing&&!err)node("Tip").textContent="Aと比べて「"+names[at-1]+"」 "+delta(now-target)+"。映像を見て印を決めてください。";
      }
      ctrl("prev").disabled=ctrl("prevSec").disabled=now<=min;
      ctrl("next").disabled=ctrl("nextSec").disabled=now>=max;
      ctrl("play").disabled=!playing&&(busy||now===max);
    }
    function renderMarks(){
      node("Info").textContent=source+" ／ 0.1秒刻み ・ 音声なし";
      node("Tabs").innerHTML=[0,1].map(i=>button("tab"+i,tag(i)+"　"+marks[i].filter(Boolean).length+" / 4","","aria-pressed=\""+(set===i)+"\""+(i&&!full(marks[0])?" disabled":""))).join("");
      node("Step").textContent=(at+1)+"　"+cues[at];
      node("Marks").innerHTML=marks[set].map((a,j)=>button("slot"+j,labels[j]+"<strong>"+(a?s(a.t):"—")+"</strong>","","aria-pressed=\""+(at===j)+"\""+(!a&&at!==j?" disabled":""))).join("");
      node("After").innerHTML=(full(marks[0])?button("show",full(marks[1])?"A・Bの比較に戻る":"Aの時間を見る","wide53"):"")+
        (backup?button("undo","直前の印を戻す","wide53"):"");
    }
    function editor(i,j,t){
      pause();set=i;at=j;node("Editor").hidden=false;node("Result").hidden=true;
      seek53.min=min;seek53.max=max;renderMarks();jump(t);showTop();
    }
    function resume(i){
      const j=Math.max(0,marks[i].findIndex(z=>!z));
      editor(i,j,marks[i][j]?.t??marks[i][j-1]?.t??(i?marks[0][3].t:0));
    }
    function accept(){
      if(playing){pause();sync();return}
      if(!ready||conflict())return;
      backup={marks:marks.map(a=>a.slice()),set,at,now};
      marks[set][at]=shot(now);
      if(full(marks[set])){report53();return}
      at=marks[set].findIndex(z=>!z);
      const dest=marks[set][at-1]?.t??now;
      renderMarks();if(dest!==now)jump(dest);else sync();
    }
    function undo53(){
      if(!backup)return;
      const b=backup;backup=null;marks=b.marks;
      editor(b.set,b.at,b.marks[b.set][b.at]?.t??b.now);
    }
    const times=a=>[a[1].t-a[0].t,a[2].t-a[1].t,a[3].t-a[2].t,a[3].t-a[0].t];
    const palette=["#197c6e","#e5ac39","#47689f"];
    function report53(){
      pause();node("Editor").hidden=true;node("Result").hidden=false;
      const hasB=full(marks[1]),a=times(marks[0]),b=hasB?times(marks[1]):null;
      const rows=hasB?[a,b]:[a],peak=Math.max(...rows.map(r=>r[3])),gap=hasB?marks[1][0].t-marks[0][3].t:null;
      const dif=hasB?a.map((x,j)=>b[j]-x):[];
      const largest=hasB?Math.max(...dif.slice(0,3).map(Math.abs)):0;
      const winners=names.map((_,j)=>j).filter(j=>Math.abs(dif[j])===largest);
      phase=largest?winners[0]:1;edge=phase;
      const sorted=largest?winners.map(j=>names[j]).join("・"):"";
      const moreRoom=hasB||max-marks[0][3].t>=(water?3:2);
      const insight=!hasB?"Aの所要時間　"+seconds(a[3]):!largest?"3区間の表示時間は同じです":winners.length>1?"同じ大きさの差　"+sorted:"「"+sorted+"」が"+seconds(largest)+(dif[phase]>0?"長い":"短い");
      const table=rows.map((r,i)=>`<div class="bar53"><b>${tag(i)}</b><div>${names.map((n,j)=>`<i style="background:${palette[j]};width:${100*r[j]/peak}%"></i>`).join("")}</div><b>${seconds(r[3])}</b></div>`).join("");
      const col=hasB?["区間","A","B","差"]:["区間","A",""];
      const head=col.map(t=>"<span>"+t+"</span>").join("");
      const details=names.map((n,j)=>button("phase"+j,`<b><i style="background:${palette[j]}"></i>${n}</b><b>${s(a[j])}</b>${hasB?`<b>${s(b[j])}</b><b>${delta(dif[j]).slice(0,-1)}</b>`:"<span>›</span>"}`,"cols53",'aria-pressed="'+(phase===j)+'"')).join("");
      const explanation=water?"同じ4点を通る時刻を手で選んだ結果です。実距離や泳速は測定していません。":"折り返しは「到着」から「離れる」まで。静止時間とは限りません。";
      node("Info").textContent=source+(hasB?" ／ Aに対するBの差":" ／ 4コマを指定");
      node("Result").innerHTML=`
        <div class="hero53"><small>${hasB?(largest?"差が大きいところ":"AとBの比較"):"1回分の内訳"}</small><strong>${insight}</strong>
        ${hasB?"<span>全体 "+delta(dif[3])+"　／　Aの終了からBまで "+seconds(gap)+"</span>":""}</div>
        ${table}
        <div class="stats53 ${hasB?"":"single53"}"><div class="cols53">${head}</div>${details}</div>
        <small>単位は秒。行を押すと下でコマを確認できます。${explanation}</small>
        ${hasB?"":!moreRoom?"<p>Bを選べる長さが残っていません。Aの時間だけ確認するか、前の動きをAにしてください。</p>":button("addB",marks[1][0]?"Bの続きを選ぶ":"Bの4コマを選ぶ","go53")}
        <article id="t53Pair"></article>
        <details id="t53Aim"><summary>自分の目標時間と比べる</summary><p>目標を秒で入力します。比べたい区間だけでも使えます。</p>
          <div class="target53">${names.map((n,j)=>`<label>${n}<input aria-label="${n}の目標秒数" id="t53Goal${j}" inputmode="decimal" maxlength="5" placeholder="秒"></label>`).join("")}</div>
          <div id="t53Score" role="status"></div></details>
        <div class="row53">${button("editA","Aを直す")}${hasB?button("editB","Bを直す"):""}</div>
        ${backup?button("undo","直前の印を戻す","wide53"):""}
        ${source==="図形の見本"?button("practice","見本の印を消して練習する","wide53"):""}`;
      goals.forEach((g,j)=>node('Goal'+j).value=g);pair();score();showTop();
    }
    const goals=["","",""];
    function score(){
      const selected=goals.map(g=>g.trim().normalize("NFKC"));
      const valid=(x,j)=>/^\d{1,3}(?:\.\d)?$/.test(x)&&(+x>0||!water&&j===1);
      const out=node("Score");out.replaceChildren();
      if(!selected.some(Boolean))return;
      if(!selected.every((g,j)=>!g||valid(g,j))){
        out.textContent="0.1〜999.9秒を半角または全角で入力。"+(water?"":"折り返しは0秒も指定できます。");return
      }
      const tickGoals=selected.map(x=>Math.round(Number(x)*10));
      const cols=marks.filter(full).map(times);
      [...names,"合計"].forEach((name,j)=>{
        if(j<3?!selected[j]:!selected.every(Boolean))return;
        const target=j<3?tickGoals[j]:tickGoals.reduce((a,b)=>a+b,0);
        const p=document.createElement("p");p.textContent=name+"　"+cols.map((r,i)=>tag(i)+" "+delta(r[j]-target)).join(" ／ ");out.append(p);
      });
    }
    function pair(){
      const n=node("Pair"),slots=marks.filter(full);
      const cue=water?"同じ固定物に帽子が重なるコマか、背景も含めて確認します。":phase===1?
        ["バーと胸の位置関係","バーの端と足元の位置関係","重りと肩の位置関係","腰の目印と床の位置関係"][k]+"を、到着と離れる場面で見比べます。":
        "同じ目印を使い、"+cues[edge]+"場面を選べているか確認します。";
      n.innerHTML=`<div class="row53">${[phase,phase+1].map(j=>button("edge"+j,labels[j],"",'aria-pressed="'+(edge===j)+'"')).join("")}</div>
        <div class="row53 pics53">${slots.map((a,i)=>button("frame"+i,`<canvas id="t53Img${i}" aria-label="${tag(i)}の${labels[edge]}"></canvas><span>${tag(i)}　${seconds(a[edge].t)} ›</span>`)).join("")}</div>
        <small>${cue} コマを押すと時刻を直せます。</small>
        <details id="t53Guide" ${guideOn?"open":""}><summary>同じ位置に補助線を引く</summary>
          <div class="row53">${button("lineY","横線","","aria-pressed=\""+(axis==="y")+"\"")}${button("lineX","縦線","","aria-pressed=\""+(axis==="x")+"\"")}</div>
          <input type="range" min="1" max="99" id="t53Line" value="${refLine}" aria-label="補助線の位置"><small>画面内の同じ位置に線を引きます。カメラの移動やズームは補正しません。</small>
        </details>`;
      node("Guide").ontoggle=event=>{if(event.target===node("Guide")){guideOn=event.target.open;paintPair()}};
      paintPair();
    }
    function paintPair(){
      marks.filter(full).forEach((a,i)=>{
        const c=node("Img"+i),original=a[edge].c;
        c.width=original.width;c.height=original.height;
        const brush=c.getContext("2d");brush.drawImage(original,0,0);
        if(guideOn){
          const x=refLine*c.width/100,y=refLine*c.height/100;
          brush.fillStyle="#ffcb42";
          if(axis==="x")brush.fillRect(x-1.5,0,3,c.height);else brush.fillRect(0,y-1.5,c.width,3);
        }
      });
    }
    const abandon=()=>!m||!marks.some(a=>a.some(Boolean))||confirm("このテンポ比較の印を消して戻りますか？ 元の動画は変更しません。");
    host.onclick=ev=>{
      const b=ev.target.closest("[data-t53]");if(!b||b.disabled||!active)return;
      const op=b.dataset.t53,j=Number(op.slice(-1));
      if(op==="exit"){if(abandon())exit();return}
      if(op==="restart"){if(abandon())reset53();return}
      if(op==="pick"){node("File").click();return}
      if(op==="demo"||op==="reuse"){
        goals.fill("");start53(op==="demo"?null:prior);return
      }
      if(!ready)return;
      if(op==="play"){
        if(playing){pause();sync();return}
        if(now>=max||busy)return;
        playing=true;ctrl("play").textContent="Ⅱ 停止";jump(now+1,true);return
      }
      if(op==="prevSec"||op==="nextSec"||op==="prev"||op==="next"){
        jump((busy?+seek53.value:now)+(op.startsWith("prev")?-1:1)*(op.endsWith("Sec")?10:1));return
      }
      if(op==="match"){const t=sameTempo();if(t!=null)jump(t);return}
      if(op==="mark"){accept();return}
      if(op==="undo"){undo53();return}
      if(op==="practice"){marks=[empty(),empty()];backup=null;editor(0,0,0);return}
      if(op==="show"){report53();return}
      if(op==="editA"||op==="editB"||op==="addB"){resume(op==="editA"?0:1);return}
      if(op.startsWith("tab")){resume(j);return}
      if(op.startsWith("slot")){editor(set,j,marks[set][j]?.t??now);return}
      if(op.startsWith("frame")){editor(j,edge,marks[j][edge].t);return}
      if(op.startsWith("phase")){
        phase=j;edge=j;names.forEach((_,i)=>ctrl("phase"+i).setAttribute("aria-pressed",j===i));pair();
        node("Pair").scrollIntoView({block:"nearest"});return
      }
      if(op.startsWith("edge")){edge=j;pair();return}
      if(op==="lineX"||op==="lineY"){axis=op==="lineX"?"x":"y";pair()}
    };
    host.oninput=ev=>{
      const e=ev.target;
      if(e===seek53){jump(+e.value);return}
      if(e.id==="t53Line"){refLine=+e.value;paintPair();return}
      if(e.id.startsWith("t53Goal")){goals[Number(e.id.slice(-1))]=e.value;score()}
    };
    host.onchange=ev=>{
      if(ev.target!==node("File"))return;
      const f=ev.target.files[0];if(f){goals.fill("");start53(f)}
    };
    showTop();
  });
  const shots=[
    ['真横','台より少し上','プレートの中心','プレートが一番高い位置から。ラックの支柱と重ならない側で、足・お尻・台も入れます。',114,46],
    ['真横','腰の高さ','バーの端','立ったところから。頭の上と足元に余白を残し、しゃがんでもプレートが柱に隠れない位置を選びます。',154,49],
    ['正面','胸の高さ','片方の重り','両腕を下ろしたところから。腕を広げても両手が切れない距離で、片側を追います。',218,97],
    ['真横','腰の高さ','腰のロゴ','立ったところから。投げたボールは追わず、腰の模様を横から撮ります。競技の有効判定はできません。',149,92],
    ['真上','許可された撮影位置','帽子','レーンを画面の横と平行に。固定して、帽子が見える短い区間を切り取ります。上から安全に撮れないときは手動比較へ。',211,83]
  ];
  let baseline=null,loadingFrame=false,suggestions=[];
// 比較用の小さなコマを1枚のキャンバスにまとめる。最大101コマ・約10MiB。
  const atlas35=document.createElement("canvas");
  let atlasW=0,atlasH=0;
  function flush35(){atlas35.width=atlas35.height=1;atlasW=atlasH=0;}
  function capture35(){
    try{
      if(trail.length===1){
        const scale=150/Math.max(tmp.width,tmp.height);
        atlasW=Math.round(tmp.width*scale);atlasH=Math.round(tmp.height*scale);
        atlas35.width=10*atlasW;atlas35.height=11*atlasH;
      }
      const j=trail.length-1;
      if(atlasW&&j>=0&&j<=100)atlas35.getContext("2d",{alpha:false}).drawImage(tmp,j%10*atlasW,Math.floor(j/10)*atlasH,atlasW,atlasH);
    }catch{flush35();}
  }
  const ideas39=[
    [["バーの折り返し","台と胸の位置が見える側を選ぶ。","一番低い場面で、胸に対するバーの位置を見比べます。",50],["お尻と台","プレートとお尻が重ならない真横から。","押し始めに、お尻と台の間に隙間ができるか目で確認。点はバーだけを追います。",60],["戻りの位置","ラックと足元の両方が画面に入る距離から。","腕を伸ばしたときのバーとラックの位置関係を比べます。",100]],
    [["しゃがみの切り返し","左右どちらかに固定し、かかとまで入れる。","腰の高さと、バー端と足の位置関係を見比べます。",50],["立ち上がり","頭と足先が切れないように余白をとる。","立ち始めの胸と腰の動き出しを見比べます。",60],["スタートの姿勢","立った状態の全身とバーを一緒に撮る。","バーの真下にある床の位置と足元を確認。",0]],
    [["重りの高さ","両手を広げてもダンベルが見切れない距離から。","重りが一番高い場面で肩と肘の位置を比較。",50],["体の傾き","頭と骨盤を正面から同時に入れる。","上げ始めの顔と腰の位置関係を見比べます。",25],["下ろすテンポ","腕を戻すまで手元を隠さない。","下ろす途中で、肩に対する手の高さを確認。",75]],
    [["腰の折り返し","腰のロゴと床が一緒に入る距離から。","腰が低い位置で、足元との位置関係を見比べます。",50],["立ち上がり","ボールで腰が隠れない真横を選ぶ。","立ち上がるときの肩と腰の動きを比較。競技の有効判定はできません。",70]],
    [["帽子の進路","レーンロープを横に入れ、カメラを固定。","帽子と同じロープの間隔を目で比べます。水中の姿勢は映りません。",50],["左右の目安","レーン両側のロープが見える範囲を撮る。","横線をロープに合わせ、帽子の通る位置を見比べます。",50]]
  ];
  let focus39=0,lens39=null,kept39=null,twin39=null;
  const idea39=()=>ideas39[kind.selectedIndex][focus39]||ideas39[kind.selectedIndex][0];
  function guide39(){
    focus39=0;
    const k=kind.selectedIndex,shot=shots[k],marks=ideas39[k];
    el("aim39").innerHTML=marks.map(([n],i)=>`<option value="${i}">${n}</option>`).join("");
    const update=()=>{
      focus39=+el("aim39").value;
      const [n,how,what]=idea39();
      el("goal35").textContent=n;el("why35").textContent=how;
      el("what39").textContent=what;
      const todo=[`${shot[0]}・${shot[1]}でスマホを固定`,stat35[k][1],`${shot[2]}が途中で隠れない`];
      const block=el("check39");
      block.innerHTML=todo.map(t=>`<label><input type="checkbox"><span>${t}</span></label>`).join("");
      const progress=()=>{el("done39").textContent=block.querySelectorAll("input:checked").length+" / 3"};
      block.onchange=progress;progress();twin39?.aim();prep43();goal43?.();
    };
    el("aim39").onchange=update;update();
  }
  function resetLens39(){
    lens39=null;el("lens39").hidden=true;
    el("closeup39").width=1;
  }
  function magnify39(x,y){
    const img=el("closeup39"),z=img.getContext("2d");
    const px=clamp(x,pad,tmp.width-pad-1),py=clamp(y,pad,tmp.height-pad-1);
    lens39={x:px,y:py};el("lens39").hidden=false;
    img.width=img.height=200;
    z.fillStyle="#112b2b";z.fillRect(0,0,200,200);
    z.drawImage(tmp,100-4*px,100-4*py,tmp.width*4,tmp.height*4);
    z.strokeStyle="#ffdb6e";z.lineWidth=3;z.beginPath();z.arc(100,100,14,0,7);z.stroke();
    z.beginPath();for(const n of [-1,1]){z.moveTo(100,100+20*n);z.lineTo(100,100+42*n);z.moveTo(100+20*n,100);z.lineTo(100+42*n,100)}z.stroke();
    overlay();
    ctx.save();ctx.beginPath();ctx.arc(px,py,11,0,Math.PI*2);ctx.strokeStyle="#112222";ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle="#ffe368";ctx.lineWidth=2;ctx.stroke();ctx.restore();
  }
  function choose39(x,y){
    if(el("precision39").checked){
      if(!loadingFrame&&!disposed&&(mode==="pick"||mode==="fix")){
        magnify39(x,y);el("lens39").scrollIntoView({block:"nearest"});
      }
    }else pick(x,y);
  }
  function release39(){
    if(kept39)kept39.image.width=kept39.image.height=1;
    kept39=null;el("keep39").hidden=true;
  }
  function keep39(range,approx){
    if(isDemo||disposed||!sourceFile||mode!=="review"||!atlasW||!range)return;
    const start=range[0],end=range[2],first=trail[0].t,frames=trail.slice(start-first,end-first+1).map(p=>({...p}));
    if(frames.length<3||frames.length>101)return;
    const img=document.createElement("canvas");
    try{
      img.width=atlasW*10;img.height=atlasH*Math.ceil(frames.length/10);
      const z=img.getContext("2d");
      frames.forEach((_,j)=>{
        const i=j+start-first;
        z.drawImage(atlas35,i%10*atlasW,Math.floor(i/10)*atlasH,atlasW,atlasH,j%10*atlasW,Math.floor(j/10)*atlasH,atlasW,atlasH);
      });
    }catch{
      img.width=img.height=1;el("match").querySelector('[data-mt35="alert"]').textContent="端末に比較用の映像を作れませんでした。";return;
    }
    release39();
    kept39={image:img,w:atlasW,h:atlasH,W:tmp.width,H:tmp.height,k:kind.selectedIndex,frames,part:[...range],start,approx};
    el("kept39").textContent=`比較用 A　${drills[kept39.k][0]} ・ 縮小映像 ${seconds(end-start)}`;
    el("keep39").hidden=false;unload();el("keep39").scrollIntoView({block:"center"});
  }
  function review35(cycles,stopped){
    if(!atlasW||!trail.length)return;
    const k=kind.selectedIndex,d=drills[k],water=k===4,first=trail[0].t,last=trail.at(-1).t;
    const current={image:atlas35,w:atlasW,h:atlasH,W:tmp.width,H:tmp.height,frames:trail,start:first};
    const other=!isDemo&&kept39?.k===k?kept39:null;
    const simple=[first,Math.floor((first+last)/2),last];
    const source=[other||current,current];
    const reps=cycles.length?cycles:[simple];
    const initial=other?[other.part,reps[0]]:[reps[0],reps.at(-1)];
    const timed=water||!cycles.length||!!other?.approx;
    let pair=initial.map(z=>z.slice()),stereo=!!other||reps.length>1;
    let method=stereo?el("purpose35").value:"edges",zoom=false,style="side",marks=true,guideAxis="",job=0;
    const startPercent=idea39()[3],point=(n,t)=>source[n].frames[t-source[n].start];
    const panel=document.createElement("div");panel.className="f35compare";panel.id="f29match";
    const btn=(key,text,c="",attr="")=>`<button type="button" data-mt35="${key}" class="${c}" ${attr}>${text}</button>`;
    const row=(html,c="f35opts")=>`<div class="${c}">${html}</div>`;
    const sel=(key,title,options,v)=>`<select aria-label="${title}" data-mt35="${key}">${options.map(([a,text])=>`<option value="${a}" ${String(a)===String(v)?"selected":""}>${text}</option>`).join("")}</select>`;
    const slot=(id,name)=>`<button type="button" data-mt35="${id}" aria-label="${name}のコマを映像で開く"><canvas aria-hidden="true"></canvas><b></b></button>`;
    const opts=reps.map(([s,p,e],n)=>[n,cycles.length?`${n+1}回目`:"全区間"]);
    const choices=other?[[-1,"前の動画"]]:opts;
    const both=btn("phase",timed?"区間の割合":"同じ局面")+btn("elapsed","同じ秒数");
    const trim=(j,title)=>`<div class="f39adjust"><span data-mt35="tag${j}">${title}</span>${btn("less"+j,"−","",`aria-label="${title}を0.1秒前に"`)}${btn("more"+j,"＋","",`aria-label="${title}を0.1秒後に"`)}</div>`;
    const title=other?"2本の動画を比べる":water?"帽子とロープを確認":stereo?"2回を並べて再生":cycles.length?"出発と戻りを比べる":"追えた範囲を確認";
    panel.innerHTML=`<div id="f29pair39">
     <small>${isDemo?"図形の見本":other?"A 縮小映像 ／ B 今回":"選んだ動画"} ・ ${d[0]}</small><h3>${title}</h3>
     <div class="f39two" data-mt35="pickers" ${!stereo||reps.length===1?"hidden":""}>
      <label>金色 A　${sel("A","比べる A",choices,other?-1:0)}</label><label>緑色 B　${sel("B","比べる B",opts,other?0:reps.length-1)}</label>
     </div>
     <div class="f35frames" data-mt35="side">${slot("L","金色 A")}${slot("R","緑色 B")}</div>
     <div class="f39blend" data-mt35="blend" hidden><canvas data-mt35="mix" aria-label="2つの場面を重ねて比較" width="540" height="390"></canvas>
      <div class="f39current"><span data-mt35="label0"></span><span data-mt35="label1"></span></div>
      <label><span data-mt35="weight"></span><input data-mt35="opacity" type="range" min="0" max="100" value="50"></label></div>
     <div data-mt35="sync">
      <div class="f39current"><b data-mt35="point"></b><small>0.1秒刻み</small></div>
      <input data-mt35="scrub" type="range" min="0" max="100" value="${startPercent}" step="1" aria-label="比較する時点">
      ${row(btn("begin","開始")+btn("half",timed?"中間":"折り返し")+btn("finish",timed?"最後":"戻り"),"f39steps")}
      ${row(btn("play","▶ 同時再生")+sel("speed","進む速さ",[[.25,"¼速"],[.5,"½速"],[1,"等速"]],.5)+btn("loop","反復"),"f39play")}
      ${row(both)}
     </div>
     <div data-mt35="single" class="f39solo">${row(btn("edges","始めと終わり")+btn("far","縦に最遠"))}
       ${btn("split","2区間に分けて同期再生","",last-first<4?"disabled":"")}</div>
     <p class="f39note" data-mt35="look"></p>
     ${row(btn("over","重ねる")+btn("zoom","拡大")+btn("hide","点を隠す"))}
     <small data-mt35="alert" role="status" class="f39warn"></small>
     <div data-mt35="read" class="f35read"></div>
     <small data-mt35="note" class="f39bottom"></small>
     <details data-mt35="edit"><summary>${water?"区間を微調整":"区間と折り返しを微調整"}</summary>
       ${sel("which","調整する区間",[[0,"金色 A"],[1,"緑色 B"]],1)}
       ${trim(0,"開始")}${water?"":trim(1,"折り返し")}${trim(2,"終了")}
       <small>±0.1秒ずつ。時刻は比較用で、元の解析・ストーリーには反映しません。</small>
       ${btn("restore","区間の調整をリセット","f39wide")}</details>
     <details><summary>見たい場所・基準線</summary>
      ${sel("goal","見たい場所",ideas39[k].map(([name],j)=>[j,name]),focus39)}
      ${row(btn("hline","横線")+btn("vline","縦線")+btn("none","線なし"))}
      <label data-mt35="levelBox" hidden>基準線の位置<input data-mt35="level" type="range" min="0" max="100" step="1" value="50"></label>
      <small>線は画面に固定。台やラックなどを目安にします。拡大すると各コマの中心が動くため、線と重ね表示は通常の大きさで使います。</small></details>
     <small class="f39bottom" data-mt35="tips"></small>
     ${isDemo?btn("real","同じ種目で自分の動画を選ぶ","f39wide"):
       `<details><summary>別の動画と並べる</summary><small>${stereo?"緑色 B の区間":"今回の区間"}だけを縮小し、比較用の A としてこの画面に残します。元動画は閉じます。端末のファイルや履歴には保存しません。フォーム画面を閉じるか種目を変えると消えます。</small>
         ${btn("keep",other?"B を新しい A にして次へ":"今回を A に残して次へ","f39wide",last-first<2?"disabled":"")}</details>`}
     ${!other&&cycles.length>2?`<label>並べる組み合わせ${sel("pair","並べる組み合わせ",[[0,"最初と最後"],[1,"最短と最長の往復"]],0)}</label>`:""}
    </div>`;
    summary.prepend(panel);
    const q=s=>panel.querySelector(`[data-mt35="${s}"]`),on=(s,v)=>{if(q(s))q(s).setAttribute("aria-pressed",String(v))};
    const colors=["#ffda63","#6ef1ca"],names=["A","B"],pictures=[q("L").querySelector("canvas"),q("R").querySelector("canvas")];
    let looping=false,split=false,live=true,lastTimes=[first,last];
    const isHere=()=>live&&!disposed&&mode==="review"&&panel.isConnected;
    const warn=t=>q("alert").textContent=t;
    const fits=(v,n)=>v[0]>=source[n].start&&v[2]<=source[n].frames.at(-1).t&&v[0]<v[1]&&v[1]<v[2];
    function stop(){
      clearInterval(job);job=0;
      q("play").textContent="▶ 同時再生";on("play",false);
    }
    function dispose(){
      if(!live)return;
      stop();live=false;
      for(const img of [...pictures,q("mix")])img.width=img.height=1;
    }
    function drawOne(pic,n,t,blend=false){
      const v=source[n],p=point(n,t),j=t-v.start;
      const w=blend?540:300,h=blend?390:Math.min(460,Math.max(216,Math.round(300*v.h/v.w)));
      if(pic.width!==w||pic.height!==h){pic.width=w;pic.height=h}
      const z=pic.getContext("2d"),scale=Math.min(w/v.w,h/v.h)*(zoom?2:1),W=v.w*scale,H=v.h*scale;
      const place=(s,r,pos)=>zoom?clamp(s/2-r*pos,Math.min(0,s-r),Math.max(0,s-r)):(s-r)/2;
      const x=place(w,W,p.x/v.W),y=place(h,H,p.y/v.H),cx=x+W*p.x/v.W,cy=y+H*p.y/v.H;
      z.save();
      if(!(n&&blend)){z.fillStyle="#071c24";z.fillRect(0,0,w,h)}
      if(blend&&n===1)z.globalAlpha=+q("opacity").value/100;
      z.drawImage(v.image,j%10*v.w,Math.floor(j/10)*v.h,v.w,v.h,x,y,W,H);
      z.restore();
      return ()=>{
        if(!marks)return;
        z.save();z.strokeStyle=colors[n];z.lineWidth=2;
        if(!blend){z.setLineDash([7,6]);z.beginPath();z.moveTo(cx,0);z.lineTo(cx,h);z.moveTo(0,cy);z.lineTo(w,cy);z.stroke();z.setLineDash([])}
        z.lineWidth=4;z.beginPath();z.arc(cx,cy,blend?15+n*7:13,0,Math.PI*2);z.stroke();
        z.restore();
      };
    }
    function line(pic){
      if(!guideAxis)return;
      const z=pic.getContext("2d"),f=+q("level").value/100,w=pic.width,h=pic.height,vertical=guideAxis==="vline";
      z.save();z.beginPath();z.moveTo(vertical?w*f:0,vertical?0:h*f);z.lineTo(vertical?w*f:w,vertical?h:h*f);
      z.lineWidth=5;z.strokeStyle="#071a2299";z.stroke();z.lineWidth=2;z.strokeStyle="#fff";z.stroke();z.restore();
    }
    const duration=c=>c[2]-c[0],span39=()=>Math.min(...pair.map(duration));
    function framesAt(value){
      if(!stereo){
        if(method==="far"){
          const far=trail.reduce((a,b)=>Math.abs(b.y-trail[0].y)>Math.abs(a.y-trail[0].y)?b:a);
          return [first,far.t];
        }
        return cycles.length?[pair[0][0],pair[0][2]]:[first,last];
      }
      return pair.map(c=>Math.round(method==="elapsed"?c[0]+span39()*value/100:water?c[0]+duration(c)*value/100:value<=50?c[0]+(c[1]-c[0])*value/50:c[1]+(c[2]-c[1])*(value-50)/50));
    }
    function drawFrames(){
      if(!isHere())return;
      const value=+q("scrub").value,mix=style==="mix";
      q("side").hidden=mix;q("blend").hidden=!mix;
      const ts=framesAt(value);lastTimes=ts;
      const points=ts.map((t,n)=>point(n,t));
      const dots=ts.map((t,n)=>{
        const l=names[n]+"　"+seconds(t)+(points[n].uncertain?" ？":points[n].manual?" ※":"");
        pictures[n].parentElement.querySelector("b").textContent=l;q("label"+n).textContent=l;
        return drawOne(mix?q("mix"):pictures[n],n,t,mix);
      });
      if(mix)line(q("mix"));else pictures.forEach(line);
      dots.forEach(fn=>fn());
      q("weight").textContent="B の濃さ "+q("opacity").value+"%";
      const name=timed?"区間":value===50?"折り返し":value===0?"開始":value===100?"戻り":value<50?d[2]:d[3];
      q("point").textContent=method==="elapsed"?"開始から "+seconds(Math.round(value*span39()/100)):name+"　"+value+"%";
      const p=points[0],r=points[1];
      if(other){
        q("read").innerHTML=points.map((p,n)=>`<b>${names[n]}　${seconds(ts[n]-pair[n][0])}</b>`).join("");
      }else{
        const dx=(r.x-p.x)*100/tmp.width,dy=(r.y-p.y)*100/tmp.height;
        q("read").innerHTML=`<b>${dx===0?"横":dx>0?"右へ":"左へ"} ${compact(Math.abs(dx))}%</b><b>${dy===0?"縦":dy>0?"下へ":"上へ"} ${compact(Math.abs(dy))}%</b>`;
      }
    }
    function refresh(){
      if(!isHere())return;
      q("sync").hidden=!stereo;q("single").hidden=stereo;q("edit").hidden=!stereo;
      q("look").textContent=idea39()[2];
      q("goal").value=String(focus39);
      q("levelBox").hidden=!guideAxis;
      q("over").textContent=style==="mix"?"並べる":"重ねる";q("hide").textContent=marks?"点を隠す":"点を表示";
      q("zoom").textContent=zoom?"等倍":"拡大";
      for(const key of ["phase","elapsed","edges","far"])on(key,method===key);
      for(const key of ["hline","vline","none"])on(key,(guideAxis||"none")===key);
      on("loop",looping);on("over",style==="mix");on("zoom",zoom);on("hide",!marks);
      const which=+q("which").value;
      pair[which].forEach((t,j)=>{if(q("tag"+j))q("tag"+j).textContent=(water?["開始","","終了"]:["開始","折返し","終了"])[j]+" "+seconds(t)});
      const [a,b]=pair;
      const metric=water?`区間 A ${seconds(duration(a))} ／ B ${seconds(duration(b))}。`:timed?"自動で往復を特定できない区間は仮の中間点です。":`A → B　${d[2]} ${delta(b[1]-b[0]-a[1]+a[0])} ／ ${d[3]} ${delta(b[2]-b[1]-a[2]+a[1])}。`;
      const diff=other?"数字は各開始からの経過秒。画角と撮影速度の違いに注意。別動画の位置差は算出しません。":"横は画面の幅、縦は高さに対する A → B の差です。";
      const risk=source.some((v,n)=>v.frames.some(p=>p.uncertain&&p.t>=pair[n][0]&&p.t<=pair[n][2]));
      let note=stopped?"途中で停止したため、追えた範囲だけを表示。":"";
      if(risk)note+="？ は模様の一致が弱いコマです。先に目印の位置を確認。";
      if(!other&&stereo&&a[0]===b[0]&&a[2]===b[2])note+="同じ区間を選択中です。";
      if(other&&Math.abs(source[0].W/source[0].H-current.W/current.H)>.06)note+="動画の縦横比が違います。重ね表示は参考用です。";
      if(split)note+=water?"追えた区間の前半と後半です。":"手動の2区間です。折り返しは仮の中間点。";
      if(zoom)note+="拡大は目印付近に追従。";
      if(isDemo)note+="見本は図形です。人物の動きは判定しません。";
      q("note").textContent=(stereo?metric:"")+diff;
      q("tips").textContent=(other?"B の画像":"画像")+"を押すと元の場面へ。"+(stereo?(method==="elapsed"?"短い方の終わりまで、同じ経過時間で比較。":timed?"各区間の中間点をそろえて再生。":"両方の折り返しを50%に合わせます。再生速度は目安。"):"")+ " 軌跡は1点のみ。フォームの良否は判定できません。";
      if(other){q("L").disabled=true;q("L").setAttribute("aria-label","比較用 A の縮小映像")}
      warn(note);drawFrames();
    }
    function play(){
      if(job){stop();return}
      if(!isHere()||!stereo)return;
      review34?.pause();
      const rate=+q("speed").value;
      const begin=+q("scrub").value>=100?0:+q("scrub").value;
      const interval=100*Math.max(1,method==="elapsed"?span39():Math.max(...pair.map(duration)))/rate;
      const start=performance.now();q("scrub").value=begin;
      q("play").textContent="一時停止";on("play",true);drawFrames();
      job=setInterval(()=>{
        if(!isHere()||document.hidden){stop();return}
        let v=begin+(performance.now()-start)*100/interval;
        if(v>=100){if(looping)v=v%100;else{stop();v=100}}
        const rounded=Math.round(v);
        if(+q("scrub").value!==rounded){q("scrub").value=rounded;drawFrames()}
      },40);
    }
    function fromSelectors(){
      const a=+q("A").value,b=+q("B").value;
      pair=[other?other.part.slice():reps[a].slice(),reps[b].slice()];
      split=false;stereo=!!other||reps.length>1;method=stereo?"phase":"edges";q("scrub").value=idea39()[3];refresh();
    }
    function edit(jumpIndex,amount){
      const n=+q("which").value,c=pair[n].slice();
      c[jumpIndex]+=amount;
      if(water)c[1]=Math.floor((c[0]+c[2])/2);
      if(!fits(c,n))return warn("区間の外や順序が逆になる時刻には動かせません。");
      pair[n]=c;method="phase";q("scrub").value=jumpIndex*50;refresh();
    }
    panel.onclick=e=>{
      const button=e.target.closest("button[data-mt35]");if(!button||!isHere())return;
      const key=button.dataset.mt35;
      if(key==="play")return play();
      if(key==="loop"){looping=!looping;on("loop",looping);return}
      stop();
      if(key==="L"||key==="R"){
        if(key==="L"&&other)return;
        browse(lastTimes[key==="L"?0:1]);canvas.scrollIntoView({block:"center"});return;
      }
      if(key==="split"){
        const mid=Math.floor((first+last)/2);
        pair=[[first,Math.floor((first+mid)/2),mid],[mid,Math.floor((mid+last)/2),last]];
        stereo=split=true;method="phase";q("scrub").value=50;
      }else if(key==="over"){style=style==="mix"?"side":"mix";zoom=false}
      else if(key==="zoom"){zoom=!zoom;style="side";guideAxis=""}
      else if(key==="hide")marks=!marks;
      else if(["phase","elapsed","far","edges"].includes(key))method=key;
      else if(["begin","half","finish"].includes(key)){
        if(key==="half"||key==="finish")method="phase";
        q("scrub").value=key==="begin"?0:key==="half"?50:100;
      }
      else if(["vline","hline","none"].includes(key)){guideAxis=key==="none"?"":key;zoom=false}
      else if(key==="real"){file.click();return}
      else if(key==="restore")return fromSelectors();
      else if(key==="keep")return keep39(pair[1],!cycles.length||split);
      else if(/^(less|more)[012]$/.test(key))return edit(+key.at(-1),key.startsWith("more")?1:-1);
      refresh();
    };
    function input(event){
      if(!isHere())return;stop();
      const key=event.target.dataset.mt35;
      if(key==="scrub"||key==="opacity"||key==="level"){drawFrames();return}
      if(key==="pair"){
        const ordered=reps.map((r,n)=>[duration(r),n]).sort((a,b)=>a[0]-b[0]);
        q("A").value=+q("pair").value?ordered[0][1]:0;
        q("B").value=+q("pair").value?ordered.at(-1)[1]:reps.length-1;
        return fromSelectors();
      }
      if(key==="A"||key==="B")return fromSelectors();
      if(key==="goal"){
        el("aim39").value=q("goal").value;el("aim39").onchange();return;
      }
      refresh();
    }
    panel.oninput=input;
    panel.onchange=e=>{if(e.target.tagName==="SELECT")input(e)};
    twin39={pause:stop,dispose,stopped,aim(){stop();if(stereo){method="phase";q("scrub").value=idea39()[3]}refresh()}};
    refresh();
  }
  const stat35=[
    ["胸の近くで止まる位置","プレートが一番高いところから、胸のそばを通って戻るまで。"],
    ["しゃがみの折り返し","立ったまま始めて、戻るまで横から足先を画面に入れます。"],
    ["腕を上げたときの高さ","腕を下げて開始。追う側の肩と手が一緒に映るように。"],
    ["腰が一番低い位置","立ったところから、腰が下がって戻るところまで。"],
    ["レーンの中の進路","帽子が映り続け、ロープが横に水平に見える区間を使います。"]
  ];
  function coach35(){
    const k=kind.selectedIndex,water=k===4;

    el("practice35").textContent=water?"帽子の役の点をタップ":"図の黄色い目印をタップして練習";
    el("compare35").hidden=water;
    const box=el("picture");
    box.onclick=e=>{
      if(!stage.hidden||video)return;
      const b=box.querySelector("svg").getBoundingClientRect();
      const x=328*(e.clientX-b.left)/b.width,y=176*(e.clientY-b.top)/b.height;
      if(Math.hypot(x-shots[k][4],y-shots[k][5])<=33)el("demo").click();
      else el("practice35").textContent=shots[k][2]+"の黄色の輪をタップ。動画でも同じ場所を選びます。";
    };
    el("demo").textContent=water?"進路の見本":"見本で試す";
  }
  function demoPoint35(t){
    const k=kind.selectedIndex,u=t<=20?t:t<=28?20+(t-20)*10/8:30+(t-28)*10/12;
    const f=(1-Math.cos(u*Math.PI/10))/2;
    if(k===4)return [38+t*6,102+15*Math.sin(t*.13)];
    if(k===2)return [112+92*f,160-108*f];
    if(k===1||k===3)return [156-22*f+(t>20?6*f:0),42+(t>20?106:119)*f];
    return [160+(t<=20?8:18)*Math.sin(u*Math.PI/10)+(t>20?10*f:0),41+(t>20?114:122)*f];
  }
  function teach(){
    coach35();guide39();
    const k=kind.selectedIndex,[angle,level,mark,tip,x,y]=shots[k];
    el('prepare71').textContent=k===4?'帽子が見える区間を通常速度で撮り、進路を比べます。':'通常速度で2回分。'+['腕を伸ばした','立っている','腕を下ろした','立っている'][k]+'所から撮ると、往復の時間と軌跡を比べられます。';
    const ink='#b7e3da',lime='#68ceaf',skin='#f8c699',metal='#739898',gold='#ffd653',navy='#112f36';
    const line=(p,w,c)=>`<path d="${p}" stroke="${c}" fill="none" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const dot=(cx,cy,r,c)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`;
    const shoe=(x,y)=>line('M'+x+' '+y+'l12 0',6,ink);
    const plate=(x,y)=>dot(x,y,20,metal)+dot(x,y,17,navy)+dot(x,y,10,metal);
    const dumb=(x,y)=>line('M'+(x-12)+' '+y+'h24',5,metal)+line('M'+(x-10)+' '+(y-7)+'v14m20 0v-14',8,ink);
    let art='';
    if(k!==4)art+=line('M26 161H302',2,metal);
    if(k===0){
      art+=line('M72 110V157M186 110V157',6,metal)+line('M62 110H197',11,ink);
      art+=line('M171 97L217 92L224 154',12,'#ad8567')+line('M162 97L214 91',17,metal)+shoe(224,157);
      art+=line('M165 96L210 93L204 156',14,skin)+line('M155 94L194 94',19,metal)+shoe(204,157);
      art+=line('M88 95H123',12,skin)+dot(82,92,12,skin)+line('M109 90Q129 83 159 95',22,lime);
      art+=line('M114 88L114 46',11,skin)+plate(114,46);
    }else if(k===1||k===3){
      art+=line('M148 92L159 123L161 154',12,'#ad8567')+shoe(161,157);
      art+=line('M149 90L148 122L145 154',13,skin)+shoe(145,157);
      art+=line('M155 42L148 87',21,lime)+line('M148 87L148 106',20,metal)+line('M158 43L161 30',9,skin)+dot(162,27,11,skin);
      art+=k===1?line('M153 51L135 68L151 45',9,skin)+plate(154,49):
        line('M155 52L185 70L201 51',9,skin)+dot(198,42,18,ink)+line('M180 42Q198 38 209 56',3,metal);
    }else if(k===2){
      art+=line('M151 88L143 154M177 88L183 154',13,skin)+shoe(135,157)+shoe(183,157);
      art+=line('M151 87L147 107M177 87L180 107M150 88H177',19,metal);
      art+=line('M164 41V78',33,lime)+line('M164 36V28',9,skin)+dot(164,22,11,skin);
      art+=line('M142 42L129 72L110 97M186 42L199 72L218 97',10,skin)+line('M142 42H186',12,lime)+dumb(110,97)+dumb(218,97);
    }else{
      art+=line('M22 39H304M22 127H304',4,ink)+line('M25 83H285',2,'#367279');
      art+=line('M134 78L75 73M134 88L70 96',11,skin)+line('M123 83H153',23,metal)+line('M151 83H191',27,lime);
      art+=line('M189 74L227 60L271 66M190 93L152 112L115 101',9,skin)+dot(211,83,13,ink);
      art+=line('M202 149H245L238 143M245 149L238 155',3,metal);
    }
    const anchor=k===0?165:k===1?210:k===2?235:k===3?201:231;
    el('picture').innerHTML=`<svg role="img" aria-label="${angle}からの構図例。黄色い丸は${mark}" viewBox="0 0 328 176" width="100%" style="display:block">
      <rect width="328" height="176" rx="14" fill="${navy}"/>
      <path d="M8 23V9H22M305 9H320V23M320 151V167H305M22 167H8V151" stroke="${metal}" stroke-width="2" fill="none"/>
      <text x="20" y="29" font-size="14" font-weight="bold" fill="#dcf7ed">${angle}</text>
      ${art}
      ${line('M'+x+' '+y+' L'+anchor+' '+(k===2?60:y),1.6,gold)}
      ${dot(x,y,6,gold)}<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="${gold}" stroke-width="2"/>
      <text x="${anchor+4}" y="${k===2?56:y+4}" font-size="13" font-weight="bold" fill="${gold}">ここを追う</text>
    </svg>`;
    el('position').textContent=angle+' ／ '+level;
    el('target').textContent=mark;
    el('tip').textContent=tip;
  }
  function delta(value){return (value>0?'＋':value<0?'−':'±')+seconds(Math.abs(value))}
  function bars(cycles){
    if(!cycles.length)return '';
    const d=drills[kind.selectedIndex],max=Math.max(...cycles.map(([s,,e])=>e-s));
    const first=cycles[0],last=cycles.at(-1);
    const compare=cycles.length>1?'<p>最終回は1回目より、'+d[2]+' '+delta(last[1]-last[0]-first[1]+first[0])+' ／ '+d[3]+' '+delta(last[2]-last[1]-first[2]+first[1])+'</p>':'';
    return '<div class="f30compare"><div class="f30legend"><span>● '+d[2]+'</span><span>● '+d[3]+'</span><span>合計</span></div>'+
      cycles.map(([s,p,e],i)=>`<div class="f30bar"><span>${i+1}回</span><div><i style="width:${(p-s)/max*100}%"></i><i style="width:${(e-p)/max*100}%"></i></div><b>${seconds(e-s)}</b></div>`).join('')+
      compare+'<small>開始を早く選ぶと待ち時間を含みます。時間の差だけで良し悪しは判断できません。</small></div>';
  }
  function reference(){
    const same=baseline&&baseline.k===kind.selectedIndex;
    el('saved').hidden=!same;
    el('info').textContent=same?'平均時間の基準　'+drills[baseline.k][0]+' ／ '+baseline.count+'回分。次の動画か別の区間で比較できます。':'';
  }
  function compareRuns(cycles){
    const k=kind.selectedIndex;
    if(!cycles.length||isDemo)return;
    const avg=(fn)=>cycles.reduce((s,c)=>s+fn(c),0)/cycles.length;
    const record={k,count:cycles.length,first:avg(([s,p])=>p-s),second:avg(([,p,e])=>e-p)};
    const section=document.createElement('div');section.className='f29panel';summary.append(section);
    const same=baseline&&baseline.k===k;
    const row=(label,a,b)=>'<p>'+label+' ／ '+seconds(a)+' → '+seconds(b)+'（'+delta(b-a)+'）</p>';
    section.innerHTML=(same?'<b>1回の平均時間　前の基準 → 今回</b>'+row(drills[k][2],baseline.first,record.first)+row(drills[k][3],baseline.second,record.second):'<b>平均時間だけで比較する</b>')+
      '<p class="f29small">同じ種目・負荷で、映像の速度もそろえてください。基準は1件。回数と時間だけをこの画面を閉じるまで保持します。</p><button type="button">'+(same?'今回の平均時間に入れ替える':'今回の平均時間を基準にする')+'</button>';
    section.querySelector('button').onclick=()=>{
      baseline=record;reference();unload();
      el('saved').scrollIntoView({block:'center'});
    };
  }
// A/B のコマは2枚まで。動画の保存や通信は行わない。
  let review34=null;
  function closeReview34(){
    cleanup43?.();cleanup43=null;
    twin39?.dispose();twin39=null;review34?.dispose();review34=null;
    el("replay").hidden=true;el("replay").innerHTML="";
  }
  function makeReview34(cycles) {
    closeReview34();
    const pane=el("replay"),first=trail[0].t,end=trail.at(-1).t,W=tmp.width,H=tmp.height;
    const frames=[null,null],d=drills[kind.selectedIndex];
    let left=first,right=end,timer=0,playing=false,serial=0,framesOn=false;
    const atTime=t=>trail[t-first],q=k=>pane.querySelector(`[data-film="${k}"]`);
    const key=(k,text,main=false)=>`<button data-film="${k}" type="button"${main?' class="f29primary"':""}>${text}</button>`;
    const row=html=>`<div class="f29row">${html}</div>`, opt=(k,t)=>`<label><input data-film="${k}" type="checkbox">${t}</label>`;
    const warning=trail.filter(p=>p.uncertain||p.manual);
    const option=(value,text)=>`<option value="${value}">${text}</option>`;
    pane.hidden=false;
    pane.innerHTML=row(key("play","▶ 追跡を再生",true)+`<select data-film="speed" aria-label="確認速度">${option(1,"1倍")}${option(.5,"0.5倍")}${option(.25,"0.25倍")}</select>`)+
      `<details><summary>区間・繰り返し・見え方</summary>
      <div class="f34flex">${opt("loop","繰り返し")}${opt("reverse","逆再生")}${opt("grid","方眼")}${opt("hide","軌跡なし")}${opt("past","今までの線")}${opt("zoom","点を拡大")}</div>
      <p class="f29small">再生速度は目安です。処理が遅い端末では時間表示を基準にしてください。</p>
      <b data-film="range"></b>
      ${row(key("start","ここから")+key("end","ここまで")+key("reset","全体へ"))}
      ${cycles.length?`<label>往復を選んで再生範囲にする<select data-film="cycle">${option(-1,"追跡全体")}${cycles.map(([s,,e],i)=>option(i,`${i+1}回目　${seconds(s)}〜${seconds(e)}`)).join("")}</select></label>
      ${row(key("first",d[2]+"だけ")+key("second",d[3]+"だけ"))}`:""}
      <p data-film="errors" role="status"></p>
      ${warning.length?`<label>手直し・要確認のコマ<select data-film="review">${option(-1,"選択して移動")}${warning.map(p=>option(p.t,seconds(p.t)+" "+(p.manual?"手直し":"要確認"))).join("")}</select></label>`:""}
      <p data-film="offset" class="f29small"></p>
      <canvas hidden width="160" height="160" data-film="zoomed" aria-label="追跡点の周囲を拡大"></canvas></details>
      <details><summary>2つの場面を並べる・重ねる</summary>
      <p class="f29small">時刻を動かし、同じ目印の位置を比較。A・Bはこの画面だけの一時表示です。</p>
      ${row(key("a","今のコマをA")+key("b","今のコマをB"))}
      <div class="f34pair">${[0,1].map(i=>`<div><canvas hidden data-film="img${i}"></canvas>${key("go"+i,(i?"B":"A")+" 未選択")}</div>`).join("")}</div>
      <p data-film="difference"></p>
      <div data-film="blendBox" hidden><label>Bの濃さ<input type="range" min="0" max="100" value="50" data-film="alpha"></label><canvas data-film="blend"></canvas></div>
      ${key("erase","コマを消す")}</details>`;
    q("speed").value="0.5";
    function pause(){
      if(playing&&loadingFrame){cancel();loadingFrame=false;canvas.style.pointerEvents=""}
      serial++;clearTimeout(timer);playing=false;
      if(q("play"))q("play").textContent="▶ 追跡を再生";
    }
    const active=()=>!disposed&&mode==="review"&&review34?.pause===pause;
    async function play(){
      twin39?.pause();if(playing){pause();return;}
      if(!active()||loadingFrame)return;
      const run=++serial;
      const dir=q("reverse").checked?-1:1,beg=dir===1?left:right,finish=dir===1?right:left;
      playing=true;q("play").textContent="Ⅱ 一時停止";
      let next=tick<left||tick>right||tick===finish?beg:tick+dir;
      async function advance(){
        if(!active()||serial!==run)return;
        const started=performance.now();
        await browse(next,false,true);
        if(!active()||serial!==run)return;
        if(next===finish&&!q("loop").checked)return pause();
        next=next===finish?beg:next+dir;
        // Even on slow decoders leave the displayed frame visible before the next seek.
        const frameMs=100/+q("speed").value;
        timer=setTimeout(advance,Math.max(frameMs/2,frameMs-(performance.now()-started)));
      }
      advance();
    }
    const jump=t=>{if(active())browse(t);};
    function setRange(a,b){
      pause();
      if(a>=b){q("errors").textContent="終わりは開始より後に設定してください。";return false;}
      q("errors").textContent="";left=a;right=b;
      q("range").textContent=`${seconds(a)}〜${seconds(b)}（${seconds(b-a)}）`;
      return true;
    }
    function selectCycle(k,half=0){
      const c=cycles[k];
      const a=c?(half===2?c[1]:c[0]):first,b=c?(half===1?c[1]:c[2]):end;
      setRange(a,b);jump(a);
    }
    q("play").onclick=play;q("reverse").onchange=pause;
    q("start").onclick=()=>{if(setRange(tick,right)&&q("cycle"))q("cycle").value="-1"};
    q("end").onclick=()=>{if(setRange(left,tick)&&q("cycle"))q("cycle").value="-1"};
    q("reset").onclick=()=>{setRange(first,end);if(q("cycle"))q("cycle").value="-1";jump(first)};
    if(cycles.length){
      q("cycle").onchange=()=>selectCycle(+q("cycle").value);
      for(const [k,half] of [["first",1],["second",2]])q(k).onclick=()=>{
        if(+q("cycle").value<0)q("cycle").value=String(Math.max(0,cycles.findIndex(c=>c[0]<=tick&&c[2]>=tick)));
        selectCycle(+q("cycle").value,half);
      };
    }
    if(q("review"))q("review").onchange=()=>{if(+q("review").value>=0)jump(+q("review").value)};
    const textDiff=(n,size)=>`${n<0?"−":n>0?"＋":"±"}${compact(Math.abs(n)*100/size)}%`;
    function paint(){
      if(!active())return;
      const p=atTime(tick);
      if(!p)return;
      const origin=atTime(first);
      q("offset").textContent=`開始から　横 ${textDiff(p.x-origin.x,W)} ／ 縦 ${textDiff(p.y-origin.y,H)}（右・下が＋、画面比）`;
      if(q("grid").checked){
        ctx.save();ctx.strokeStyle="rgba(255,255,255,.55)";ctx.lineWidth=1;
        ctx.beginPath();for(let i=1;i<5;i++){
          ctx.moveTo(W*i/5,0);ctx.lineTo(W*i/5,H);ctx.moveTo(0,H*i/5);ctx.lineTo(W,H*i/5);
        }ctx.stroke();ctx.restore();
      }
      const zoom=q("zoomed");zoom.hidden=!q("zoom").checked;
      if(!zoom.hidden){
        const z=zoom.getContext("2d");z.fillStyle="#122d33";z.fillRect(0,0,160,160);
        z.drawImage(tmp,80-p.x*3,80-p.y*3,W*3,H*3);
        z.beginPath();z.arc(80,80,18,0,7);z.lineWidth=2;z.strokeStyle="#ffdc65";z.stroke();
      }
    }
    for(const k of ["zoom","hide","grid","past"])q(k).onchange=()=>{if(active())overlay()};
    const mark=(context,p,color)=>{
      context.beginPath();context.arc(p.x,p.y,8,0,7);context.strokeStyle=color;context.lineWidth=2;context.stroke();
    };
    function compare(){
      q("blendBox").hidden=!frames[0]||!frames[1];
      if(q("blendBox").hidden)return;
      const [a,b]=frames;
      q("difference").textContent=`AからB　時刻差 ${delta(b.t-a.t)} ／ 横 ${textDiff(b.x-a.x,W)} ／ 縦 ${textDiff(b.y-a.y,H)}。画面比。右と下が＋です。`;
      const out=q("blend");out.width=W;out.height=H;const z=out.getContext("2d");
      z.drawImage(q("img0"),0,0);z.globalAlpha=+q("alpha").value/100;z.drawImage(q("img1"),0,0);
    }
    q("alpha").oninput=compare;
    function pin(i){
      if(!active()||loadingFrame)return;
      pause();
      const pic=q("img"+i),p=frames[i]=atTime(tick);
      pic.hidden=false;pic.width=W;pic.height=H;
      const z=pic.getContext("2d");z.drawImage(tmp,0,0);mark(z,p,i?"#75f3d3":"#ffcd5d");
      q("go"+i).textContent=(i?"B ":"A ")+seconds(p.t);q("go"+i).disabled=false;
      compare();
    }
    for(const i of [0,1]){q(i?"b":"a").onclick=()=>pin(i);q("go"+i).onclick=()=>{if(frames[i])jump(frames[i].t)};}
    function erase(){
      for(const i of [0,1]){
        frames[i]=null;const pic=q("img"+i);pic.hidden=true;pic.width=pic.height=1;
        q("go"+i).textContent=(i?"B":"A")+" 未選択";q("go"+i).disabled=true;
      }
      q("blendBox").hidden=true;q("blend").width=1;q("difference").textContent="";
    }
    q("erase").onclick=erase;
    review34={pause,paint,hide:()=>q("hide").checked,past:()=>q("past").checked,
      dispose(){pause();erase();q("zoomed").width=1;}};
    setRange(first,end);erase();paint();
    if(cycles.length>=2)compare34(cycles,d,atTime,jump);
  }
  // 開始→折り返し→戻りを、各区間の同じ進み具合で対比する。
  function compare34(cycles,d,point,jump){
    const panel=document.createElement("details");
    const options=cycles.map((_,i)=>`<option value="${i}">${i+1}回目</option>`).join("");
    panel.innerHTML=`<summary>2回を選んで軌跡とテンポを比較</summary>
      <div class="f34pair">${["A","B"].map(k=>`<label>${k}<select data-f29pair="${k}">${options}</select></label>`).join("")}</div>
      <p class="f29small">金色がA、緑色がB。固定した画角で、開始から折り返し、戻りの同じ局面を見比べます。</p>
      <div data-f29pair="dur"></div>
      <canvas width="320" height="204" data-f29pair="paths" aria-label="2回の移動経路"></canvas>
      <label>局面（0 開始・50 折り返し・100 戻り）<input data-f29pair="v" type="range" min="0" max="100" step="1" value="50"></label>
      <p data-f29pair="compare"></p>
      <div class="f29row"><button type="button" data-f29pair="a"></button><button type="button" data-f29pair="b"></button></div>`;
    summary.querySelector(".f31result").after(panel);
    const q=k=>panel.querySelector(`[data-f29pair="${k}"]`),out=q("paths"),z=out.getContext("2d");
    q("B").value=String(cycles.length-1);
    const scale=Math.min(298/tmp.width,182/tmp.height),x=p=>160+(p.x-tmp.width/2)*scale,y=p=>102+(p.y-tmp.height/2)*scale;
    function drawChart(){
      const ai=+q("A").value,bi=+q("B").value,one=cycles[ai],two=cycles[bi],v=+q("v").value;
      const phase=(c,i)=>c[i+1]-c[i],sum=c=>c[2]-c[0];
      q("dur").textContent=ai===bi?"同じ回を選択中です。":`${ai+1}回目 → ${bi+1}回目　合計 ${seconds(sum(one))} → ${seconds(sum(two))}。${d[2]} ${delta(phase(two,0)-phase(one,0))}、${d[3]} ${delta(phase(two,1)-phase(one,1))}。`;
      z.fillStyle="#15353c";z.fillRect(0,0,out.width,out.height);
      const pos=[one,two].map((c,i)=>{
        const p=point(Math.round(v<=50?c[0]+phase(c,0)*v/50:c[1]+phase(c,1)*(v-50)/50));
        const color=i?"#6ae7c7":"#ffcf5c";
        z.strokeStyle=color;z.lineWidth=2;z.beginPath();for(let t=c[0];t<=c[2];t++){const e=point(t);z.lineTo(x(e),y(e))}z.stroke();
        z.beginPath();z.arc(x(p),y(p),i?5:8,0,7);z.stroke();
        const b=q(i?"b":"a");b.textContent=(i?"B ":"A ")+seconds(p.t)+"へ";
        b.onclick=()=>{jump(p.t);canvas.scrollIntoView({block:"center"})};
        return p;
      });
      q("compare").textContent=`局面 ${v}%　画面上の2点の差は横幅の${compact(Math.abs(pos[0].x-pos[1].x)*100/tmp.width)}%、高さの${compact(Math.abs(pos[0].y-pos[1].y)*100/tmp.height)}%。時刻は0.1秒単位の概算です。`;
    }
    panel.oninput=drawChart;drawChart();
  }
  function cancel(){
    ++token;
    if(pending)pending();
  }
  function unload(){
    resetLens39();flush35();closeReview34();cancel();sourceFile=null;guide=null;
    if(video){video.pause();video.removeAttribute('src');video.load();video.remove();video=null}
    if(url){URL.revokeObjectURL(url);url=null}
    loadingFrame=false;suggestions=[];el('choices').innerHTML='';stage.hidden=true;file.value='';trail=[];ref=null;summary.innerHTML='';status.textContent='';
    canvas.width=tmp.width=1;
  }
  const watchPage34=()=>{if(document.hidden){review34?.pause();twin39?.pause()}};
  document.addEventListener("visibilitychange",watchPage34);
  onDispose(()=>{document.removeEventListener("visibilitychange",watchPage34);disposed=true;leavePair62?.();leaveTempo53?.();baseline=null;release39();unload()});
  function fail(e){unload();status.textContent=e.message||'読み込めませんでした。短いMP4動画をお試しください。'}
  function waitFor(v,event,action){
    return new Promise((ok,bad)=>{
      const timer=setTimeout(error,12000);
      function off(){
        clearTimeout(timer);v.removeEventListener(event,done);v.removeEventListener('error',error);pending=null;
      }
      function done(){off();ok()}
      function error(){off();bad(new Error('動画を開けません。短いMP4動画か手動比較をお試しください。'))}
      pending=()=>{off();bad(new Error('中断'))};
      v.addEventListener(event,done);v.addEventListener('error',error);
      try{action()}catch(e){error()}
    })
  }
  function demo(t){
    const [x,y]=demoPoint35(t);
    view.fillStyle='#15353c';view.fillRect(0,0,320,204);
    view.fillStyle='#26474b';for(let i=20;i<320;i+=20)view.fillRect(i,0,1,204);
    for(let i=20;i<205;i+=20)view.fillRect(0,i,320,1);
    if(kind.selectedIndex===4){
      view.fillStyle="#619596";view.fillRect(0,25,320,6);view.fillRect(0,177,320,6);
    }else{view.fillStyle="#9ab2af";view.fillRect(x-60,y-4,120,8);}
    for(const [r,c] of [[26,'#052224'],[22,'#598985'],[14,'#123335'],[6,'#ffda7c']]){
      view.beginPath();view.arc(x,y,r,0,7);view.fillStyle=c;view.fill();
    }
  }
  async function draw(t,id){
    if(isDemo){demo(t);await new Promise(ok=>setTimeout(ok,6))}
    else{
      if(video.seeking||Math.abs(video.currentTime-t/10)>.005)
        await waitFor(video,'seeked',()=>{video.currentTime=t/10});
      if(id!==token)return false;
      view.drawImage(video,0,0,tmp.width,tmp.height);
    }
    if(id!==token)return false;
    tick=t;seek.value=t;el('time').textContent=seconds(t);
    return true;
  }
  function overlay(){
    ctx.drawImage(tmp,0,0);
    if(suggestions.length){
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 14px system-ui';
      suggestions.forEach(({x,y},i)=>{
        ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.fillStyle='#ffdb54';ctx.fill();
        ctx.strokeStyle='#173333';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#173333';ctx.fillText(i+1,x,y);
      })
    }
    if(!trail.length)return;
    if(guide&&mode==='review'){
      const {axis,lo,hi}=guide;
      ctx.save();ctx.strokeStyle='#ffd854';ctx.lineWidth=1.5;ctx.setLineDash([5,4]);
      for(const p of [lo,hi]){
        ctx.beginPath();
        if(axis==='x'){ctx.moveTo(p.x,0);ctx.lineTo(p.x,tmp.height)}
        else{ctx.moveTo(0,p.y);ctx.lineTo(tmp.width,p.y)}
        ctx.stroke();
      }
      ctx.restore();
    }
    const current=trail.find(p=>p.t===tick);
    ctx.beginPath();
    if(mode!=="review"||!review34?.hide())for(const p of trail){if(mode==="review"&&review34?.past()&&p.t>tick)break;ctx.lineTo(p.x,p.y)}
    ctx.strokeStyle='#002622';ctx.lineWidth=5;ctx.stroke();
    ctx.strokeStyle='#69ead0';ctx.lineWidth=2.5;ctx.stroke();
    if(current){
      ctx.beginPath();ctx.arc(current.x,current.y,pad+1,0,7);
      ctx.strokeStyle='#1d231e';ctx.lineWidth=4;ctx.stroke();
      ctx.strokeStyle='#ffd55c';ctx.lineWidth=2;ctx.stroke();
    }
    review34?.paint();
  }
  function state(next){
    resetLens39();summary.hidden=false;mode=next;if(mode!=='review')guide=null;
    el('exact39').hidden=mode!=='pick';
    const busy=mode==='run',review=mode==='review';
    el('tempo53').disabled=busy;start62.disabled=busy;
    if(!review)closeReview34();
    el("step").hidden=busy;el("cap").hidden=busy||review;el("back").hidden=true;
    if(review&&review34)el("replay").hidden=false;
    if(review&&el("study43"))el("study43").hidden=false;
    seek.disabled=el('prev').disabled=el('next').disabled=el('again').disabled=busy;
    progress.hidden=!busy;
    run.hidden=!busy;run.disabled=!busy;run.textContent='中止する';
    el('assist').hidden=mode!=='pick';el('assist').disabled=false;
    el('fix').hidden=!review;
    el('phase').textContent=(isDemo?'見本 ／ ':'')+(review?'軌跡を確認':busy?'解析中':'開始位置');
    el('number').textContent=review?'4':'3';
    el('task').textContent=review?'黄色い輪と軌跡を確認':busy?'目印を追っています':'目印をタップして追跡開始';
    seek.min=review?trail[0].t:0;seek.max=review?trail.at(-1).t:last;seek.value=tick;
    hint.textContent=busy?'0.1秒ごとに最長'+seconds(+el('limit').value)+'まで追います。画面を開いたままお待ちください。':review?'スライダーで黄色の輪が目印についてきたか確認。途中で外れたときは、ずれ始めた場面で「点を直す」を選びます。':'開始時刻を選び、画像上の'+(isDemo?'黄色い点':shots[kind.selectedIndex][2])+'を1回タップ。近くのはっきりした模様を探して自動で追います。';
  }
  function select(){
    flush35();cancel();loadingFrame=false;suggestions=[];el('choices').innerHTML='';trail=[];ref=null;summary.innerHTML='';state('pick');
    status.textContent='';overlay();
  }
  async function browse(t,reset=false,player=false){
    twin39?.pause();if(!player)review34?.pause();
    if((mode==='run'||mode==='fix')&&!reset)return;
    if(reset||mode==='pick')select();
    cancel();const id=token;
    try{
      loadingFrame=true;canvas.style.pointerEvents='none';
      if(await draw(clamp(t,+seek.min,+seek.max),id))overlay();
    }catch(e){if(id===token)fail(e)}
    finally{if(id===token){loadingFrame=false;canvas.style.pointerEvents=''}}
  }
  async function open(f){
    unload();sourceFile=f||null;isDemo=!f;tick=0;el("limit").value="100";
    const id=token;
    try{
      let w=320,h=204;last=40;
      if(f){
        status.textContent='動画を準備しています…';
        const v=video=document.createElement('video');v.preload='auto';v.muted=v.playsInline=true;
        v.style.cssText='position:absolute;width:1px;height:1px;opacity:0;pointer-events:none';
        v.setAttribute('aria-hidden','true');body.append(v);
        await waitFor(v,'loadeddata',()=>{v.src=url=URL.createObjectURL(f);v.load()});
        if(id!==token)return;
        if(!Number.isFinite(v.duration)||v.duration<.6||!v.videoWidth||!v.videoHeight)throw new Error('長さの確認できる1秒以上の動画を選んでください。');
        const scale=360/Math.max(v.videoWidth,v.videoHeight);
        w=Math.round(v.videoWidth*scale);h=Math.round(v.videoHeight*scale);last=Math.floor(v.duration*10-.01);
        if(Math.min(w,h)<70)throw new Error('縦横比が大きすぎます。動画を切り取ってください。');
      }
      canvas.width=tmp.width=w;canvas.height=tmp.height=h;
      if(!await draw(0,id))return;
      stage.hidden=false;canvas.style.pointerEvents='';select();
      status.textContent=isDemo?"図形の見本・実写の判定ではありません。":"動画 "+seconds(last)+"付近まで。下のボタンで移動できます。";

      stage.scrollIntoView({block:'center'});
      if(isDemo)pick(...demoPoint35(0));
    }catch(e){if(id===token)fail(e)}
  }
  // Compare the selected patch in chroma and luminance, with a bounded
  // short-term reference to tolerate mild rotations and lighting changes.
  function pixels(){return view.getImageData(0,0,tmp.width,tmp.height).data}
  function pattern(x,y,rgb=pixels()){
    const w=tmp.width;
    if(x<pad||x>=w-pad||y<pad||y>=tmp.height-pad)return null;
    const pos=(y*w+x)*4,offset=[],a=[],mean=[0,0,0];
    let gx=0,gy=0,xy=0;
    for(let j=-pad;j<=pad;j+=2)for(let i=-pad;i<=pad;i+=2){
      const d=(j*w+i)*4;offset.push(d);
      for(let c=0;c<3;c++){
        const k=pos+d+c,v=rgb[k];a.push(v);mean[c]+=v;
        if(i>-pad&&j>-pad){
          const u=v-rgb[k-8],v2=v-rgb[k-8*w];
          gx+=u*u;gy+=v2*v2;xy+=u*v2;
        }
      }
    }
    const contrast=a.reduce((s,v,i)=>s+Math.abs(v-mean[i%3]/offset.length),0)/a.length;
    const detail=Math.sqrt(Math.max(0,gx+gy-Math.hypot(gx-gy,2*xy))/a.length);
    if(contrast<10||detail<3)return null;
    return {a,offset,recent:a.slice(),quality:Math.min(contrast*1.5,detail),limit:Math.min(44,contrast*.82)};
  }
  function nearPatch(x,y,rgb){
    const here=pattern(x,y,rgb);
    if(here&&here.quality>=10)return {x,y,feature:here};
    let best;
    for(let j=-12;j<=12;j+=3)for(let i=-12;i<=12;i+=3){
      const dist=Math.hypot(i,j);
      if(dist>12)continue;
      const feature=pattern(x+i,y+j,rgb);
      if(!feature)continue;
      const score=feature.quality/(1+dist*.15);
      if(!best||score>best.score)best={x:x+i,y:y+j,feature,score};
    }
    return best;
  }
  async function suggest(){
    if(mode!=='pick'||loadingFrame)return;
    if(last-tick<5){hint.textContent='動画の最後です。動き始めの時刻を選んでください。';return}
    const id=token,start=tick,source=pixels(),w=tmp.width,h=tmp.height;
    el('assist').disabled=true;loadingFrame=true;
    hint.textContent='動きのある部分を探しています…';
    try{
      if(!await draw(start+4,id))return;
      const target=pixels(),list=[];
      if(!await draw(start,id))return;
      for(let y=10;y<h-pad;y+=6)for(let x=10;x<w-pad;x+=6){
        const p=(y*w+x)*4;
        let diff=0;
        for(let j=-4;j<=4;j+=4)for(let i=-4;i<=4;i+=4){
          const d=p+(j*w+i)*4;
          for(let k=0;k<3;k++)diff+=Math.abs(source[d+k]-target[d+k]);
        }
        if(diff<27*14)continue;
        const pat=pattern(x,y,source);
        if(pat)list.push({x,y,rank:pat.quality*Math.min(80,diff/27)});
      }
      suggestions=[];
      for(const p of list.sort((a,b)=>b.rank-a.rank)){
        if(suggestions.every(o=>Math.hypot(o.x-p.x,o.y-p.y)>32))suggestions.push(p);
        if(suggestions.length===4)break;
      }
      overlay();
      hint.textContent=suggestions.length?'動きそうな候補です。器具や体の目印と合う番号を選ぶか、画像を直接タップしてください。':'動きが小さいようです。動く直前まで進めるか、目印を直接タップしてください。';
      el('choices').innerHTML=suggestions.map((p,i)=>'<button type="button" data-f31="'+i+'">'+(i+1)+'</button>').join('');
      el('choices').querySelectorAll('button').forEach(b=>b.onclick=()=>{const p=suggestions[+b.dataset.f31];if(p)choose39(p.x,p.y)});
    }catch(e){if(id===token)fail(e)}
    finally{if(id===token){loadingFrame=false;el('assist').disabled=false}}
  }
  function track(prev){
    const rgb=pixels(),w=tmp.width,h=tmp.height,{a,recent,offset,limit}=ref;
    const old=trail.at(-2),vx=old&&!prev.manual?prev.x-old.x:0,vy=old&&!prev.manual?prev.y-old.y:0;
    const wantX=prev.x+Math.round(vx*.76),wantY=prev.y+Math.round(vy*.76);
    let best={cost:Infinity};const tests=[];
    function test(x,y,coarse){
      if(x<pad||x>=w-pad||y<pad||y>=h-pad)return;
      const idx=4*(w*y+x);
      let shift=0;
      for(let i=0;i<offset.length;i+=5){
        const k=idx+offset[i],p=3*i;
        shift+=rgb[k]+rgb[k+1]+rgb[k+2]-a[p]-a[p+1]-a[p+2];
      }
      shift=clamp(shift/51,-38,38);
      let anchor=0,adaptive=0,n=0;
      for(let i=0;i<offset.length;i++){
        const k=idx+offset[i];
        for(let c=0;c<3;c++){
          const v=rgb[k+c]-shift;
          anchor+=Math.abs(v-a[n]);adaptive+=Math.abs(v-recent[n++]);
        }
      }
      anchor/=n;adaptive/=n;
      const loss=.58*anchor+.42*adaptive, dist=Math.hypot(x-wantX,y-wantY);
      const cost=loss+Math.min(4,dist*.08);
      if(cost<best.cost)best={x,y,cost,loss,anchor,shift};
      if(coarse)tests.push({x,y,loss,cost});
    }
    // Search a small area around the predicted point; widen if the first
    // attempt fails. A second look near the last point covers reversals.
    for(let j=-24;j<=24;j+=2)for(let i=-24;i<=24;i+=2)test(wantX+i,wantY+j,true);
    if(best.cost>limit*.65||Math.hypot(vx,vy)>20){
      for(let j=-48;j<=48;j+=3)for(let i=-48;i<=48;i+=3)test(prev.x+i,prev.y+j,true);
    }
    const b=best;
    if(!Number.isFinite(b.cost))return null;
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)test(b.x+i,b.y+j,false);
    if(best.loss>limit||best.anchor>limit*1.17||!pattern(best.x,best.y,rgb))return null;
    const ambiguous=tests.some(p=>p.loss<best.loss+2.5&&(p.x-best.x)**2+(p.y-best.y)**2>100);
    if(ambiguous)return null;
    if(best.loss<limit*.68){
      const pos=4*(best.y*w+best.x);
      for(let n=0;n<a.length;n++){
        const v=rgb[pos+offset[Math.floor(n/3)]+n%3]-best.shift;
        recent[n]=.78*recent[n]+.22*v;
      }
    }
    return {x:best.x,y:best.y,t:tick,uncertain:best.loss>limit*.78};
  }
  function assessment(cycles,stopped){
    const k=kind.selectedIndex,d=drills[k],first=trail[0],end=trail.at(-1);
    const dx=p=>100*(p.x-first.x)/tmp.width,dy=p=>100*(p.y-first.y)/tmp.height;
    const byT=t=>trail.find(p=>p.t===t),pos=v=>Math.abs(v)<.5?'左右のずれがほぼありません':(v<0?'左へ':'右へ')+'画面幅の'+Math.abs(v).toFixed(1)+'%移動しました';
    const warnings=trail.filter(p=>p.uncertain),edits=trail.filter(p=>p.manual).length;
    const check=(t,label)=>'<button type="button" data-f29turn="'+t+'">'+label+' ／ '+seconds(t)+'</button>';
    const warning=warnings.length?'<p>模様の一致が弱い場面が'+warnings.length+'コマあります。まず黄色の輪の位置を確認してください。</p>'+check(warnings[0].t,'要確認の場面'):'';
    const status=stopped?'追跡が途中で停止':warnings.length?'追跡を要確認':'指定区間を追跡';
    let headline,detail,action,jumps='';
    if(stopped){
      headline='似た模様を区別できなくなりました';
      detail=seconds(end.t)+'までは追跡できました。そこで目印が隠れた、画面を外れた、または急に動いた可能性があります。';
      action='「点を直す」で動きを見ながら同じ目印を指定してください。隠れている場合は、映り続ける別の模様で最初から追い直してください。';
    }else if(k===4){
      const peak=trail.reduce((a,b)=>Math.abs(dy(a))>Math.abs(dy(b))?a:b);
      headline=Math.abs(dx(end))<6?'横方向の移動が小さい区間です':'帽子の進路を確認';
      detail='開始から終了まで、'+pos(dx(end))+'。開始位置から上下に最も離れたのは画面の高さの'+Math.abs(dy(peak)).toFixed(1)+'%です。';
      action='レーンロープと帽子の間隔を開始・最大のずれで比較。カメラが動く場面は除いてください。水中の姿勢や泳速は測れません。';
      jumps=check(first.t,'開始')+check(peak.t,'上下のずれ最大');
    }else if(!cycles.length){
      const span=Math.max(...trail.map(p=>Math.abs(dy(p))));
      headline=span<6?'追った点の上下移動が小さいです':'開始位置に戻る往復を確認できません';
      detail='開始点からの縦の移動は最大で画面の高さの'+span.toFixed(1)+'%です。';
      action=(span<6?'背景や固定された器具を追っていないか確認し、'+shots[k][2]+'を選び直してください。':'動き始める直前の'+['腕を伸ばした位置','立位','腕を下ろした位置','立位'][k]+'から、元の位置に戻るまでが映るように選び直してください。');
      jumps=check(first.t,'開始')+check(end.t,'最後');
    }else{
      const firstRep=cycles[0],lastRep=cycles.at(-1),phase=k===2?1:2;
      const elapsed=c=>c[phase]-c[phase-1];
      const diff=elapsed(lastRep)-elapsed(firstRep);
      const firstTurn=byT(firstRep[1]),lastTurn=byT(lastRep[1]);
      headline=cycles.length===1?d[phase+1]+'動作は'+seconds(elapsed(firstRep)):
        '最後の「'+d[phase+1]+'」は'+(diff===0?'初回と同じ時間':('初回より'+seconds(Math.abs(diff))+(diff>0?'長め':'短め')));
      detail=cycles.length===1?'次は2回分撮ると時間の変化も見られます。':
        '1回目 '+seconds(elapsed(firstRep))+' → 最終回 '+seconds(elapsed(lastRep))+'。';
      detail+='開始点と最後の折り返しを比べると、'+pos(dx(lastTurn))+'。';
      action=[
        '一番下でバーと胸の位置関係を見比べ、押し始めにお尻が台から離れていないか映像で確認します。バーの横移動だけで失敗とは判定できません。',
        '一番下のバーの位置と足の位置を見比べます。次の撮影も同じ高さ・同じ側から。深さの判定はできません。',
        '一番高い場面で手の高さと肩の位置、体の傾きを見比べます。片方の軌跡だけで左右差は判定できません。',
        '腰が下がりきった場面と立つ時間を見比べます。球の高さや競技の有効判定は含みません。'
      ][k];
      jumps=check(firstTurn.t,'初回の折返し')+(cycles.length>1?check(lastTurn.t,'最終の折返し'):check(lastRep[2],'戻った点'));
    }
    return '<div class="f31result"><small>'+(isDemo?'図形の見本 ／ ':'')+status+' ／ '+trail.length+'コマ'+(edits?'・手直し'+edits+'点':'')+'</small>'+warning+
      '<h3>'+headline+'</h3><p>'+detail+'</p><b>次に確認すること</b><p>'+action+'</p>'+jumps+'<small>画面内の1点での概算です。痛みやけが、フォームの正誤は判定できません。</small></div>';
  }
  function pick(x,y){
    if(!['pick','fix'].includes(mode)||disposed||stage.hidden||loadingFrame)return;
    if(last-tick<5&&mode==='pick'){hint.textContent='最後まで0.5秒未満です。開始位置を前に戻してください。';return}
    if(x<pad||x>=tmp.width-pad||y<pad||y>=tmp.height-pad){hint.textContent='画面の端から少し離れた点を選んでください。';return}
    const nearby=nearPatch(x,y,pixels());
    if(!nearby){retry71('この付近は色が均一です。目印の縁か、明暗の違うロゴをタップしてください。');return}
    const manual=mode==='fix';
    ref=nearby.feature;
    if(manual)trail=trail.filter(p=>p.t<tick);
    else trail=[];
    trail.push({x:nearby.x,y:nearby.y,t:tick,manual});capture35();
    summary.innerHTML='';suggestions=[];el('choices').innerHTML='';
    overlay();analyze();
  }
  // The span is the range of one tracked point, not a bilateral comparison.
  function span(axis,points=trail){
    const w=axis==='x'?tmp.width:tmp.height;
    const lo=points.reduce((a,b)=>a[axis]<=b[axis]?a:b),hi=points.reduce((a,b)=>a[axis]>=b[axis]?a:b);
    const diff=hi[axis]-lo[axis];
    return {axis,lo,hi,left:100*lo[axis]/w,right:100*hi[axis]/w,value:100*diff/w};
  }
  const compact=n=>Number(n.toFixed(1)).toString();
  // 追跡済みの縮小コマだけを使い、幅の両端を並べる。動画の再読込は不要。
  function edgeFrames71(box,axis,lo,hi){
    if(!atlasW||!atlasH)return;
    const left=axis==='x';
    const buttons=box.querySelectorAll('[data-f32edge]');
    if(buttons.length!==2)return;
    const frames=[];
    try{
      for(const p of [lo,hi]){
        const i=trail.indexOf(p);
        if(i<0||i>100)return;
        const c=document.createElement('canvas'),g=c.getContext('2d');
        c.width=tmp.width;c.height=tmp.height;c.setAttribute('aria-hidden','true');
        g.drawImage(atlas35,i%10*atlasW,Math.floor(i/10)*atlasH,atlasW,atlasH,0,0,c.width,c.height);
        // 比較する両方のコマに同じ補助線。横幅は縦の線、縦幅は横の線。
        g.beginPath();
        for(const q of [lo,hi]){
          if(left){g.moveTo(q.x,0);g.lineTo(q.x,c.height)}
          else{g.moveTo(0,q.y);g.lineTo(c.width,q.y)}
        }
        g.setLineDash([7,5]);g.lineWidth=4;g.strokeStyle='#102326';g.stroke();
        g.lineWidth=2;g.strokeStyle='#e2ffff';g.stroke();g.setLineDash([]);
        g.beginPath();g.arc(p.x,p.y,11,0,Math.PI*2);
        g.lineWidth=7;g.strokeStyle='#102326';g.stroke();
        g.lineWidth=4;g.strokeStyle='#ffda56';g.stroke();
        frames.push(c);
      }
    }catch{return}
    buttons.forEach((b,i)=>b.prepend(frames[i]));
    const row=buttons[0].parentElement;
    row.classList.add('frames71');
    const note=document.createElement('small');
    note.textContent=(lo===hi?'この方向の移動は検出されず、同じコマです。':'黄色の輪が追跡点。点線は両端の位置です。')+
      (lo.uncertain||hi.uncertain?'目印との一致が弱いコマを含みます。':'')+'タップで拡大。';
    row.after(note);
  }
  function meter71(meter,head){
    const panel=document.createElement('details'),extent=el('extent');
    panel.id='f29see71';
    panel.innerHTML='<summary>映像で見る　追った点の移動幅</summary>';
    panel.append(extent);head.before(panel);
    // 同じ選択肢を2か所に出さず、結果の数値そのものを切替ボタンにする。
    const group=extent.querySelector('.f29row');
    const axes=['','y','x'],buttons=[];
    function sync(){
      buttons.forEach(b=>b.setAttribute('aria-expanded',panel.open&&b.getAttribute('aria-pressed')==='true'));
    }
    [...meter.children].forEach((cell,i)=>{
      if(!axes[i])return;
      const b=group.querySelector('[data-f32axis="'+axes[i]+'"]'),show=b.onclick;
      b.setAttribute('aria-controls',panel.id);
      b.replaceChildren(...cell.childNodes);cell.replaceWith(b);buttons.push(b);
      b.onclick=()=>{
        const open=panel.open&&b.getAttribute('aria-pressed')==='true';
        panel.open=!open;
        if(!open)show();
        sync();
      };
    });
    group.remove();panel.ontoggle=sync;sync();
  }
  function retry71(msg){
    hint.textContent=msg;
    if(mode==='pick'&&sourceFile&&!stage.hidden){
      const b=document.createElement('button');
      b.type='button';b.textContent='同じ動画を4コマで手動比較';
      b.onclick=()=>el('tempo53').click();
      hint.append(b);
    }
    hint.scrollIntoView({block:'nearest'});
  }
  function showExtent(cycles){
    const box=el('extent'),choices=box.querySelectorAll('[data-f32axis]');
    function drawAxis(axis){
      const x=axis==='x',measure=span(axis),{lo,hi,value,left,right}=measure;
      const [dimension,side,near,far]=x?['横幅','左右','左','右']:['高さ','上下','上','下'];
      const record=cycles.map(([from,,to])=>span(axis,trail.filter(p=>p.t>=from&&p.t<=to)));
      const sports=[
        '真横から撮った場合は、バーが頭側・足側へ動いた範囲です。両腕の力の差は測れません。',
        '真横から撮った場合は、バーや腰が前後に動いた範囲です。足位置と一緒に見比べてください。',
        '正面から片手を追うと、腕を広げた分も含みます。反対の腕との差は測れません。',
        '真横から追った腰の前後の動きです。投げたボールの到達点は含みません。',
        '横向きのレーンでは帽子が進んだ範囲です。泳いだ距離やフォームの点数ではありません。'
      ];
      const description=x?sports[kind.selectedIndex]:
        (kind.selectedIndex===4?'レーンを横に撮ったとき、帽子がレーンを横切る向きに動いた範囲です。':
        '追った点が一番高いときと低いときの差です。関節の角度は測れません。');
      const jump=(p,side)=>'<button type="button" data-f32edge="'+p.t+'">一番'+side+'の場面<br>'+seconds(p.t)+'</button>';
      const split=record.length<2?'':'<details><summary>1回ごとの'+side+'の幅を見る</summary>'+
        record.map((m,i)=>'<div class="f32split"><span>'+(i+1)+'回目</span><b>'+compact(m.value)+'%</b></div>').join('')+
        '<p class="f29small">各往復の中だけで計算します。セット全体の幅には、次の動きまでの位置の変化も含みます。</p></details>';
      choices.forEach(b=>b.setAttribute('aria-pressed',b.dataset.f32axis===axis));
      el('reading').innerHTML='<p>映像の'+dimension+'を100マスに分けると、目印の一番'+near+'から一番'+far+'までが <b>約'+compact(value)+'マス分</b>。これが'+side+'幅 '+compact(value)+'% です。</p>'+
        '<div class="f32scale" aria-hidden="true"><i style="left:'+left+'%;width:'+value+'%"></i><em style="left:'+left+'%"></em><em style="left:'+right+'%"></em></div>'+
        '<div class="f32labels"><span>'+near+'端 0%</span><span>1区切り10%</span><span>'+far+'端 100%</span></div>'+
        '<div class="f29row">'+jump(lo,near)+jump(hi,far)+'</div><p>'+description+'</p>'+split+
        '<p class="f29small">映像内の割合です。小さいほど良いわけではありません。撮影距離・手ぶれ・追跡誤差で変わるので、同じ画角で比較してください。</p>';
      edgeFrames71(el('reading'),axis,lo,hi);
      el('reading').querySelectorAll('[data-f32edge]').forEach(b=>b.onclick=async()=>{
        if(mode!=='review'||disposed)return;
        guide=measure;
        await browse(+b.dataset.f32edge);
        if(disposed||mode!=='review'||guide!==measure)return;
        hint.textContent='黄色の輪が追った点、点線が'+side+'の範囲です。動きが小さいと線は重なります。';
        canvas.scrollIntoView({block:'center'});
      });
    }
    choices.forEach(b=>b.onclick=()=>drawAxis(b.dataset.f32axis));
    drawAxis('x');
  }
  function story(cycles,across,vertical){
    if(isDemo||!sourceFile||typeof window.motionStory32!=='function')return;
    const k=kind.selectedIndex;
    const area=document.createElement('div');area.className='f32story';
    area.innerHTML='<button id="f29story" type="button" class="f29primary">軌跡つきの縦動画を作る</button>'+
      '<p>元の映像と追跡結果でストーリーを作ります。映り込みと軌跡を確認してください。自動投稿はありません。</p><p role="status"></p>';
    summary.querySelector('.f31result').after(area);
    const button=area.querySelector('button'),note=area.querySelector('[role=status]');
    button.onclick=async()=>{
      if(disposed||mode!=='review'||!sourceFile||isDemo||button.disabled)return;
      review34?.pause();
      twin39?.pause();
      const points=trail.map(p=>({t:p.t/10,x:p.x/tmp.width,y:p.y/tmp.height}));
      const caption=(cycles.length?cycles.length+'往復 ｜ ':'')+'画面比　左右'+across+'・上下'+vertical;
      button.disabled=true;note.textContent='';
      try{
        await window.motionStory32({file:sourceFile,label:drills[k][0],points,caption});
      }catch(e){
        if(!disposed&&e?.name!=='AbortError')note.textContent='動画の作成を開けませんでした。もう一度お試しください。';
      }finally{if(!disposed)button.disabled=false}
    };
  }

  // 次回の目印は選択肢の番号だけ。映像、ファイル名、測定結果は記録しない。
  const key43="mp-form43-next";
  let cleanup43=null,goal43=null;
  const frameTips43=[
    ["同じ支柱や台の角","プレートが一番上にあるコマと、一番下のコマで支柱の位置が変わらないか確認します。","バーが同じ高さに来たとき、押す軌道と下ろす軌道は台のどちら側を通る？"],
    ["ラックの脚と床の境目","立ったところでも下がったところでも、足元とバーの端が同時に見えるか確認します。","バーが同じ高さに来たとき、床のどの位置の上を通る？"],
    ["背後の壁の模様","両手を広げたときに重りが切れないよう、試し撮りで両端の余白を確認します。","同じ高さのダンベルを見たとき、手と体の横の間隔は同じ？"],
    ["床の目地","ボールや腕で腰のロゴが隠れないか、横から試し撮りで確認します。","腰の高さが同じとき、足元に対するロゴの位置はどう変わる？"],
    ["動かないプールサイドの印","ロープの離れた２点と帽子が映る範囲を選びます。波で揺れるロープは固定の目印にできません。","帽子とロープの間隔は、進んだ位置によってどう変わる？"]
  ];
  function previous43(){
    let p;
    try{p=JSON.parse(localStorage.getItem(key43)||"null")}catch{return null}
    return p&&[p.k,p.g,p.r].every(Number.isInteger)&&ideas39[p.k]?.[p.g]&&p.r>=15&&p.r<=85&&p.r%5===0?p:null;
  }
  function prep43(){
    const k=kind.selectedIndex,[anchor,how,why]=frameTips43[k],tag=k===4?"ロープと進路":"同じ高さ";
    const block=el("prep43");
    block.innerHTML=`<div class="focus43"><span class="eyebrow43">${tag}で比べるための撮り方</span>
      <b>${why}</b><p>${how}</p>
      <p>背景の「${anchor}」も入れましょう。背景が動く場合は、追跡した点の差にカメラの動きが混ざります。</p>
      <small>追跡後、結果の先頭にある黄色の「${k===4?"ロープと進路を見比べる":"同じ高さで見比べる"}」から開けます。</small>
      <button class="wide43" type="button" data-try43>見本で試す</button></div>`;
    block.querySelector("[data-try43]").onclick=()=>{
      if(!stage.hidden&&mode!=="review"&&mode!=="pick")return;
      if(!stage.hidden&&!isDemo&&!confirm("選択中の動画を閉じて、図形の見本に切り替えますか？"))return;
      openStudyDemo43=true;el("demo").click();
    };
    const p=previous43(),r=el("saved43");
    r.hidden=!p;r.innerHTML="";
    if(!p)return;
    r.innerHTML=`<span class="eyebrow43">次の練習で見るところ</span><b>${drills[p.k][0]} ／ ${ideas39[p.k][p.g][0]}</b>
      <p>${shots[p.k][0]}・${shots[p.k][1]}から、${shots[p.k][2]}を追う。${p.k===4?"進路":"往復の高さ"} ${p.r}% を確認。</p>
      <div class="two43"><button type="button" data-aim43>この設定に</button><button type="button" data-del43>忘れる</button></div><small role="status"></small>`;
    const msg=r.querySelector("[role=status]");
    r.querySelector("[data-aim43]").onclick=()=>{
      if(!stage.hidden&&kind.selectedIndex!==p.k){msg.textContent="選択中の動画を閉じてから種目を切り替えてください。";return}
      if(kind.selectedIndex!==p.k){kind.selectedIndex=p.k;kind.onchange()}
      el("aim39").value=String(p.g);el("aim39").onchange();
      el("saved43").querySelector("[role=status]").textContent=`設定しました。次の追跡結果で ${p.r}% を表示します。`;
    };
    r.querySelector("[data-del43]").onclick=()=>{
      try{localStorage.removeItem(key43);prep43()}
      catch{msg.textContent="保存設定を確認してください。"}
    };
  }
  let openStudyDemo43=false;

  function study43(cycles,stopped){

    if(!atlasW||!atlasH||trail.length<5){openStudyDemo43=false;return}
    const k=kind.selectedIndex,d=drills[k],water=k===4,source=trail,W=tmp.width,H=tmp.height;
    const s=source[0].t,e=source.at(-1).t,point=t=>source[t-s];
    const title=water?"ロープと進路を見比べる":"同じ高さで見比べる";
    const sub=water?"横の移動を４等分して振り返る":"往きと戻りで目印の通り道を比べる";
    const root=document.createElement("section");root.id="f29study43";root.className="f43";
    const node=n=>root.querySelector(`[data-s43="${n}"]`);
    const btn=(key,text,css="",arg="",attrs="")=>`<button type="button" data-s43="${key}" class="${css}" data-v43="${arg}" ${attrs}>${text}</button>`;
    const row=(html,cls="two43")=>`<div class="${cls}">${html}</div>`;
    const warn=message=>`<div class="hint43" role="status">${message}</div>`;
    const saved=previous43();
    const suggest=()=>{
      if(water)return [s,Math.round((s+e)/2),e];
      if(cycles.length)return cycles[0].slice();
      let t=s+2;
      for(let i=s+3;i<=e-2;i++)if(point(i).y*d[4]>point(t).y*d[4])t=i;
      return [s,t,e];
    };
    let opened=false,tab=0,rep=cycles.length?0:-1,range=suggest(),manual=false;
    let r=saved?.k===k&&saved.g===focus39?saved.r:50;
    let face=0,withLines=true,ref=[],picking=false,check=0,at=s;
    let data,alive=true,reps43=null;
    const valid=()=>alive&&root.isConnected&&mode==="review"&&!disposed&&source===trail;
    const pause=()=>{review34?.pause();twin39?.pause()};
    const note=()=>stopped?"追跡は途中まで。映っている範囲だけで確認します。":"";
    const info=()=>data.error||data.reasons?.length?data.error||data.reasons.join(" ／ ")+"。数値は表示せず、目印と区間を確認してください。":"";
    const showDiff=value=>{
      if(value==null)return "—";
      const x=compact(Math.abs(value));
      if(x==="0")return "ほぼ同じ";
      return (water?(value>0?"遠く ":"近く "):(value>0?"右へ ":"左へ "))+x+"%";
    };
    const sec=t=>t==null?"—":t>0&&t<.5?"0.1秒未満":seconds(Math.round(t));
    const labelRep=()=>manual?"手動区間":water?"進路全体":rep<0?"仮の区間":`${rep+1}回目`;
    const type=()=>isDemo?"図形の見本":"この動画";
    const lesson=()=>`${r}% ／ ${r<=35?water?"前半":"出発側":r>=65?water?"後半":"折り返し側":"中ほど"}`;
    const chosen=()=>!data.error&&data.at(r);
    const text=(name,value)=>{node(name).textContent=value};
    const pressed=(name,value)=>root.querySelectorAll(`[data-s43="${name}"]`).forEach(b=>b.setAttribute("aria-pressed",+b.dataset.v43===value));
    const options=(arr,v)=>arr.map((t,i)=>`<option value="${i}" ${i===v?"selected":""}>${t}</option>`).join("");
    const calc=()=>{
      data=formPass43(source,range,d[4],W,H,ref);
      if(!water&&!cycles.length&&!manual&&!data.error)data={error:"往復を自動で特定できません。区間の３コマを指定すると、往きと戻りを比べられます。"};
    };
    root.innerHTML=`<button data-s43="entry" type="button" aria-expanded="false" aria-controls="f29lab43"><span>${title}<small>${sub}</small></span><i>›</i></button>
      <div data-s43="work" id="f29lab43" hidden>
      <div class="cap43"><div><span class="eyebrow43">${type()} ／ ${d[0]}</span><h3>${title}</h3></div>${btn("close","閉じる")}</div>
      <div data-s43="picker"></div>
      ${row(["通り道","時間配分","次の練習"].map((t,i)=>btn("tab",t,"",i)).join(""),"three43 tab43")}
      <div data-s43="content"></div>
      <div data-s43="range"></div>
      <small>${isDemo?"図形の見本です。":""}${note()}画面内の１点の観察用です。正誤や競技の有効判定はできません。</small></div>`;
    summary.prepend(root);
    const top=()=>root.scrollIntoView({block:"start"});
    const clearImages=()=>root.querySelectorAll("canvas").forEach(c=>{c.width=c.height=1});
    function toggle(openedNow){
      pause();opened=openedNow;
      node("entry").hidden=opened;node("entry").setAttribute("aria-expanded",opened);
      node("work").hidden=!opened;
      el("return43").hidden=true;
      if(opened)refresh();else{
        clearImages();
        for(const section of ["picker","content","range"])node(section).innerHTML="";
      }
      top();
    }
    function jump(t){
      if(!valid())return;
      pause();guide=null;
      browse(t);
      el("return43").hidden=false;
      canvas.scrollIntoView({block:"center"});
    }
    el("return43").onclick=()=>{if(valid()){pause();el("return43").hidden=true;top()}};
    goal43=()=>{if(opened&&valid()&&tab===2)showNext()};
    cleanup43=()=>{
      goal43=null;
      alive=false;clearImages();el("return43").hidden=true;el("return43").onclick=null;
      root.onclick=root.oninput=root.onchange=null;
    };


    function refresh(){
      if(!valid()||!opened)return;
      pause();clearImages();calc();pressed("tab",tab);
      const name=`${labelRep()}　${seconds(range[0])}～${seconds(range[2])}`;
      const choices=cycles.map(([x,,y],i)=>`${i+1}回目　${seconds(x)}～${seconds(y)}`);
      if(manual)choices.push(name);
      node("picker").innerHTML=`<div class="cap43">${cycles.length>1||manual&&cycles.length?
        `<select data-s43="rep" aria-label="確認する往復">${options(choices,manual?cycles.length:rep)}</select>`:`<b>${name}</b>`}
        ${btn("trim","区間指定")}</div>`;
      if(tab===2)showNext();
      else if(data.error)node("content").innerHTML=warn(info());
      else if(tab===1)showTiming();
      else showPath();
      adjust();
    }
    function showPath(){
      const p=chosen();
      const line=water?`<div class="flex43">
        ${btn("setRope",picking?"指定をやめる":ref.length===2?"線を引き直す":"ロープに線を引く",picking?"anchor43":"dark43")}
        ${ref.length?btn("clearRope","消す"):""}${isDemo?btn("sampleRope","見本の線を使う"):""}</div>
        <p data-s43="ropeNote" role="status"></p>`:"";
      node("content").innerHTML=`<div class="flex43"><span class="eyebrow43" data-s43="lesson"></span></div>
        ${line}
        <div class="watch43"><canvas width="640" data-s43="view" aria-label="移動の軌跡と確認中の場面"></canvas>
        <div class="foot43"><b data-s43="stamp"></b><span data-s43="legend"></span></div></div>
        <div class="five43">${[20,35,50,65,80].map(i=>btn("percent",i+"%","",i)).join("")}</div>
        <input type="range" min="15" max="85" step="5" value="${r}" aria-label="${water?"横の移動":"往復の高さ"}の割合" data-s43="slider">
        ${water?"":row([d[2],d[3]].map((t,i)=>btn("face",t,"",i)).join(""))}
        <div data-s43="numbers" aria-live="polite"></div>
        <div data-s43="repairInfo"></div>
        ${row(btn("jump","元のコマへ","dark43")+btn("lines","線を隠す"))}
        ${!water&&cycles.length>1?`<details data-s43="all"><summary>この高さで全${cycles.length}回を比べる</summary><div data-s43="allRows"></div></details>`:""}
        <div data-s43="strip"></div>
        <details><summary>この数字の読み方</summary>
          <p>${water?"開始から終了までの画面上の横移動を100%として、帽子がその横位置を通るときのロープの線との間隔を見ます。線と点の最短距離を映像の高さで割り、開始時との差を表示します。":"往きと戻りに共通する縦の範囲で、出発側が0%、折り返しが100%。同じ高さを通過するときに、戻りの点が往きより画面の右・左にどれだけ移るか、映像の幅に対する割合で表します。"}</p>
          <p>映像は0.1秒刻み。点の間を直線で結び、通過位置を推定します。表示するのは一番近いコマなので線上に目印がない場合があります。位置の変化は実際の距離ではありません。</p>
          <p>${water?"撮影したままの画角で、動かない直線を選びます。手ぶれや遠近感、ロープの揺れが結果に影響します。水中の動きや泳速は分かりません。":"カメラの動きや角度、追跡のずれも含みます。小さいほど良いとは限りません。"}数値が出ても、目印が外れていないか確かめてください。</p>
        </details>`;
      if(water)ropeHint();
      if(!p)return;
      preview();strip();
      if(node("all"))node("all").ontoggle=()=>{if(valid()&&node("all")?.open)allRows()};
    }
    function ropeHint(message=""){
      if(!water||!node("ropeNote"))return;
      node("view").dataset.pick=String(picking);
      text("ropeNote",message||(picking?(ref.length?"２点目。同じロープ上の、横に離れた位置をタップ。":"黄色い点が帽子です。画像上の水平に近いロープの１点目をタップ。"):data.line?"点線は手動の基準線。波やカメラの動きも確認。":"ロープの離れた２点を指定すると、間隔の変化を表示します。"));
    }
    function preview(){
      const hit=chosen();if(!hit)return;
      const f=face&&!water?hit.b:hit.a;
      if(!f)return;
      pressed("face",face);pressed("percent",r);pressed("gate",r);
      if(node("slider"))node("slider").value=r;
      text("lesson",(water?"横の移動 ":"往復の高さ ")+lesson());
      text("legend",withLines?(water?"黄　帽子 ／ 点線　基準":"黄　"+d[2]+" ／ 緑　"+d[3]):"映像のみ");
      text("stamp",(water?"帽子":d[face+2])+"　"+seconds(f.frame.t)+(f.frame.uncertain?" ？":f.frame.manual?" ※":""));
      text("jump",seconds(f.frame.t)+" の映像");
      text("lines",withLines?"線を隠す":"線を戻す");
      if(!water)root.querySelectorAll('[data-s43="face"]').forEach((b,i)=>b.textContent=d[i+2]+" "+seconds((i?hit.b:hit.a).frame.t));
      const desc=water?"開始時と比べた線との間隔":"往きから見た戻りの位置";
      const value=hit.value;
      const explain=water?"画面の高さに対する割合。間隔の変化を推定し、一番近いコマを表示。":"画面の幅に対する割合。点線での位置を推定し、一番近いコマを表示。";
      const warning=info()||(!hit.eligible?"この位置を複数回通るため、通過位置の推定を控えています。区間を絞ってください。":"");
      const m=water?hit.a:hit.b,amount=water?m.t-range[0]:m.t-hit.a.t;
      const title=water?"ここまで":"この高さから折り返して戻るまで";
      node("numbers").innerHTML=warning?warn(warning):`<div class="focus43">
        ${value==null?"":`<span class="eyebrow43">${desc}</span><strong>${showDiff(value)}</strong><small>${explain}</small>`}
        <p>${title}　<b>${sec(amount)}</b></p></div>`;
      const weak=data.seq.find(p=>p.uncertain);
      node("repairInfo").innerHTML=weak?btn("repair",seconds(weak.t)+" の目印を確かめる","wide43 anchor43"):"";
      if(node("all")?.open)allRows();
      frame(node("view"),f.frame,hit,"path");
    }

    // 同じカメラ内の絶対座標を保ち、往復ごとの高さの違いを混ぜない。
    function allRows(){
      if(!valid()||water||!node("all")?.open)return;
      const hit=chosen();
      if(!hit?.eligible){node("allRows").innerHTML=warn("いまの往復で通過位置が確認できる高さを選んでください。");return}
      if(!reps43)reps43=cycles.map(c=>formPass43(source,c,d[4],W,H));
      const y=hit.a.y;
      const rows=reps43.map((repData,i)=>{
        const name=`<b>${i+1}回目</b>`;
        if(repData.error||repData.reasons.length)return `<p>${name}　区間・目印を要確認</p>`;
        const percent=100*(y*repData.dir-repData.floor)/repData.dist;
        if(percent<15-1e-6||percent>85+1e-6)return `<p>${name}　共通の比較範囲外</p>`;
        const m=repData.at(percent);
        if(!m.eligible)return `<p>${name}　通過位置を要確認</p>`;
        return `<div class="line43"><div class="cap43">${name}<strong>${showDiff(m.value)}</strong><b>${sec(m.b.t-m.a.t)}</b></div>
          ${row(btn("scene",d[2]+" "+seconds(m.a.frame.t),"",m.a.frame.t)+btn("scene",d[3]+" "+seconds(m.b.frame.t),"",m.b.frame.t))}</div>`;
      });
      node("allRows").innerHTML=`<p>今の点線を、画面の上から ${compact(y*100/H)}% に固定。各回で戻りの横位置が往きからどれだけ変わったか、戻るまで何秒かを見ます。</p>
        <small>各回の縦の移動の15〜85%に入る線だけ比較。背景が動いていたら数字は参考にできません。時刻を押すとその場面へ。</small>`+rows.join("");
    }
    function strip(){
      const a=data.gates.slice(1,-1);
      node("strip").innerHTML=`<div class="phase43"><b>${water?"３か所の通過点":"３つの高さを見比べる"}</b></div>`+
        row(a.map(g=>btn("gate",`<canvas aria-hidden="true"></canvas><b>${g.r}%</b>${water&&!data.line?seconds(g.a.frame.t):showDiff(g.value)}`,"",g.r)).join(""),"mini43")+
        `<small>${water?"横の移動":"出発側からの高さ"}の25・50・75%。タップで上の映像を切り替えます。${!water?"画像は往きのコマです。":""}</small>`;
      const cells=[...root.querySelectorAll('[data-s43="gate"]')];
      a.forEach((g,i)=>frame(cells[i].querySelector("canvas"),g.a.frame,g,"mini"));
      pressed("gate",r);
    }
    function adjust(){
      const ids=water?[0,2]:[0,1,2];
      at=clamp(at,s,e);
      node("range").innerHTML=`<details data-s43="edit"${tab!==2&&data.error?" open":""}>
        <summary>${water?"進路の区間を切り出す":"自分で１往復を指定する"}</summary>
        <small>${water?"一方向に進んだ最初と最後":"１往復の最初・折り返し・戻った瞬間"}を下の映像で選びます。ここの比較だけに反映します。</small>
        <div class="watch43"><canvas data-s43="cue" aria-label="開始や折り返しを選ぶ"></canvas><div class="foot43"><b data-s43="cueText"></b><span>黄色の輪が追跡した点</span></div></div>
        <input type="range" min="${s}" max="${e}" step="1" value="${at}" aria-label="区間を指定するコマ" data-s43="choose">
        ${row(btn("step","−0.1秒","",-1)+btn("step","＋0.1秒","",1))}
        ${row(ids.map(i=>btn("set","ここを"+["開始","折返し","終了"][i],"",i)).join(""),water?"two43":"three43")}
        ${warn("")}<p data-s43="result" role="status"></p>
        ${row(btn("apply","指定を反映","dark43")+btn("restore","元に戻す"))}</details>`;
      draft=range.slice();
      paintCue();
    }
    let draft;
    function paintCue(){
      text("cueText",seconds(at)+(point(at).uncertain?" 要確認":""));
      node("choose").value=at;
      node("range").querySelectorAll('[data-s43="set"]').forEach(b=>{
        const i=+b.dataset.v43;
        b.innerHTML=["開始","折返し","終了"][i]+"<br>"+seconds(draft[i]);
        b.setAttribute("aria-pressed",at===draft[i]);
      });
      text("result","コマを動かし、上の時刻をタップして置き換えます。");
      frame(node("cue"),point(at),null,"cue");
    }


    // Reuse the bounded in-memory contact sheet, never seek the original while scrubbing here.
    function frame(c,p,hit,part){
      const mini=part==="mini",cue=part==="cue",scale=(mini?200:640)/Math.max(W,H);
      const w=Math.round(W*scale),h=Math.round(H*scale),j=p.t-s;
      if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;
      const z=c.getContext("2d");if(!z||!atlasW||!atlasH)return;
      z.drawImage(atlas35,j%10*atlasW,Math.floor(j/10)*atlasH,atlasW,atlasH,0,0,w,h);
      const gold="#ffdb57",mint="#78ffcf",white="#f6fffc",ink="#0b212f";
      const unit=Math.min(.018* Math.max(w,h),.045*Math.min(w,h));
      function path(a,col,thick=1,dash=false){
        if(a.length<2)return;
        z.save();z.lineJoin=z.lineCap="round";
        z.beginPath();
        for(const [i,q] of a.entries())z[i?"lineTo":"moveTo"](w*q.x/W,h*q.y/H);
        z.lineWidth=unit*thick*.55;z.strokeStyle="#041d2f95";z.stroke();
        if(dash)z.setLineDash([unit,unit]);
        z.lineWidth=unit*thick*.30;z.strokeStyle=col;z.stroke();z.restore();
      }
      function mark(a,col,r=1,solid=false){
        if(!a)return;
        const x=w*a.x/W,y=h*a.y/H;
        z.beginPath();z.arc(x,y,unit*r,0,Math.PI*2);
        z.lineWidth=unit*.52;z.strokeStyle=ink;z.stroke();
        z.lineWidth=unit*.28;z.strokeStyle=col;z.stroke();
        if(solid){z.fillStyle=col;z.fill()}
      }
      if(cue){mark(p,gold,1.25);return}
      if(!withLines&&!mini)return;
      if(water){
        path(data.seq,gold,.75);
        if(!picking&&data.line){
          const {slope,base,distance}=data.line;
          path([{x:0,y:base},{x:W,y:W*slope+base}],white,1,true);
          const a=hit.a,len=distance(a)/Math.hypot(1,slope);
          path([a,{x:a.x+len*slope,y:a.y-len}],mint,1.3);
        }
        ref.forEach(v=>mark(v,white,.88));
        mark(hit.a,gold,.57,true);
        if(!mini)mark(p,white,1.35);
      }else{
        const [a,b]=data.legs;
        // Subtle full trace. Crossing estimates have solid centers; the chosen source frame has a ring.
        path(a,gold,.85);path(b,mint,.85,true);
        path([{x:0,y:hit.a.y},{x:W,y:hit.a.y}],white,.7,true);
        path([hit.a,hit.b],white,.7);
        mark(hit.a,gold,.61,true);mark(hit.b,mint,.50,true);
        if(!mini)mark(p,face?mint:gold,1.35);
      }
    }
    function pickRope(event){
      if(!water||!picking)return;
      const box=node("view").getBoundingClientRect();
      if(!box.width||!box.height)return;
      const p={x:clamp((event.clientX-box.left)*W/box.width,0,W),y:clamp((event.clientY-box.top)*H/box.height,0,H)};
      if(ref.length){
        const dx=Math.abs(p.x-ref[0].x),dy=Math.abs(p.y-ref[0].y);
        if(dx<W*.2)return ropeHint("１点目から画面幅の２割以上、横に離れた場所をタップ。");
        if(dy>dx*.55)return ropeHint("傾きが大きいので、横向きに写る同じロープ上を選び直してください。");
      }
      ref.push(p);
      if(ref.length===2){picking=false;calc();showPath();return}
      preview();ropeHint();
    }


    function showTiming(){
      const t=water?"横に進んだ範囲":"往復で共通の高さ";
      const sub=water?"泳いだ距離ではなく、画面上の横移動です。":"0%は出発側、100%は折り返し。戻りの列は下から上へ読みます。";
      const mode=water?"time43 sw43":"time43";
      const names=water?["区間","通過時間"]:["高さ",d[2],d[3]];
      const max=Math.max(.5,...data.zones.flatMap(z=>[z.a||0,z.b||0]));
      const value=(v,style)=>v==null?"—":`<b>${sec(v)}<span class="meter43"><i class="${style}" style="width:${clamp(v/max*100,0,100)}%"></i></span></b>`;
      const middle=[.15,.35,.65,.85];
      const rows=data.zones.map((zone,i)=>`<div class="${mode}">${btn("zone",`${i*25}–${i*25+25}%`,"",Math.round(middle[i]*100))}${value(zone.a,"a43")}${water?"":value(zone.b,"")}</div>`).join("");
      const rejected=info();
      const near=water||data.near==null?"":`<div class="focus43"><span class="eyebrow43">折り返し側の 10% にいた時間</span><strong>約 ${sec(data.near)}</strong>
        <small>90%を通って戻るまで。方向転換や移動も含むので、静止した秒数ではありません。</small></div>`;
      const validZones=data.zones.filter(z=>z.a!=null&&(water||z.b!=null));
      const summaryTime=validZones.length===4?`<p>この範囲の合計　${water?"":d[2]+" "}${sec(validZones.reduce((a,z)=>a+z.a,0))}${water?"":` ／ ${d[3]} ${sec(validZones.reduce((a,z)=>a+z.b,0))}`}</p>`:"";
      node("content").innerHTML=`<h3>${t}を４等分</h3><p>${sub}</p>
        ${rejected?warn(rejected):`<div class="${mode}">${names.map(n=>`<b>${n}</b>`).join("")}</div>${rows}${summaryTime}
        <small>棒は同じ表の一番長い区間を基準にしています。左の割合を押すと、その区間の映像へ。</small>${near}`}
        <details><summary>何を比べられる？</summary><p>0.1秒ごとの追跡位置の間を直線で補い、４つの区間を通るのにかかった時間を推定しています。表示は丸めるため合計とずれることがあります。</p>
          <p>${water?"カメラが動いていないか先に確認してください。折り返しのある場合は片道だけを選びます。":"出発と終わりの高さが違うときは重なる部分だけを扱います。動き始めの待ち時間などが混ざることがあります。"}「—」は通過が一つに決まらないなどで計算を控えた区間です。</p></details>
        ${btn("tab","線と映像を確認する","wide43",0)}`;
    }


    function showNext(){
      const priority=info()||note();
      const guides=[
        ["まだ見ていない",frameTips43[k][2]],
        ["目印は同じ点を追っていた",idea39()[2]],
        ["目印が外れた・隠れた",`${shots[k][2]}が隠れる少し前に戻り、同じ模様を「点を直す」で指定。見えないときは撮り直します。`],
        ["背景も動いていた",`次回は${frameTips43[k][0]}が動かないように固定し、カメラで追わずに撮影します。`],
        ["区切りが合っていなかった",water?"ターンを含まない片道の開始と終了を指定します。":"「区間指定」で動き始め・折り返し・戻りを１コマずつ選んでみましょう。"]
      ];
      const near=chosen(),time=near?near.a.frame.t:range[0];
      const compareTimes=!water&&near?`${seconds(time)} と ${seconds(near.b.frame.t)}`:`${seconds(time)}`;
      node("content").innerHTML=`<div class="focus43"><span class="eyebrow43">自分で確かめる ／ ${labelRep()}</span>
        <b>${compareTimes}</b><p>${frameTips43[k][2]}</p></div>
        ${priority?warn(priority):""}
        <label>映像を見て、どうでしたか？<select data-s43="status">${options(guides.map(x=>x[0]),check)}</select></label>
        <p>${guides[check][1]}</p>
        ${check===4?btn("trim","区間を選ぶ","wide43"):check===2?btn("repair","元の映像で点を確かめる","wide43"):btn("tab","通り道を見る","wide43",0)}
        <div class="phase43"></div><span class="eyebrow43">次の１本で見るところ</span>
        <label><select aria-label="次の練習で見たい箇所" data-s43="goal">${options(ideas39[k].map(z=>z[0]),focus39)}</select></label>
        <div class="border43"><b>${shots[k][0]}・${shots[k][1]}で撮影</b>
        <p>${idea39()[1]} ${shots[k][2]}を追い、${water?"横移動":"高さ"}の ${r}% 付近を確認。</p>
        <b>${idea39()[2]}</b></div>
        ${btn("save","次の練習にこの設定を残す","wide43 dark43")}
        <small>この端末に１件だけ。種目・見たい箇所・割合のみ保存します。${isDemo?"見本の結果は残りません。":""}映像・観察の回答・計測値は保存しません。</small>
        <p data-s43="message" role="status"></p>`;
    }
    function saveNext(){
      const value={k,g:focus39,r};
      try{
        const old=localStorage.getItem(key43);
        if(old&&old!==JSON.stringify(value)&&!confirm("前の確認設定を置き換えますか？"))return;
        localStorage.setItem(key43,JSON.stringify(value));
        prep43();text("message","保存しました。次回はフォーム画面の一番上から確認できます。");
      }catch{text("message","保存できません。端末の空きと保存設定をご確認ください。")}
    }


    function editRange(){
      const edit=node("edit");edit.open=true;
      edit.scrollIntoView({block:"nearest"});
    }
    function seekPart(time){
      at=clamp(time,s,e);paintCue();
    }
    root.oninput=event=>{
      if(!valid())return;
      const b=event.target;
      if(b===node("slider")){r=+b.value;preview()}
      if(b===node("choose"))seekPart(+b.value);
    };
    root.onchange=event=>{
      if(!valid())return;
      const b=event.target;
      if(b===node("rep")&&+b.value<cycles.length){
        rep=+b.value;range=cycles[rep].slice();at=range[0];manual=false;check=0;refresh();
      }
      if(b===node("status")){check=+b.value;showNext()}
      if(b===node("goal")){
        el("aim39").value=b.value;el("aim39").onchange();
      }
    };
    root.onclick=event=>{
      const b=event.target.closest("[data-s43]");
      if(!b||!valid())return;
      const key=b.dataset.s43,v=+b.dataset.v43;
      if(key==="view"){pickRope(event);return}
      if(b.tagName!=="BUTTON")return;
      pause();
      switch(key){
        case "entry":toggle(true);break;
        case "close":toggle(false);break;
        case "tab":tab=v;refresh();top();break;
        case "percent":case "gate":
          r=v;preview();if(key==="gate")top();break;
        case "zone":r=v;tab=0;refresh();top();break;
        case "face":face=v;preview();break;
        case "lines":
          if(picking)return ropeHint("線の指定を終えるか、先に「指定をやめる」を押してください。");
          withLines=!withLines;preview();break;
        case "scene":jump(v);break;
        case "jump":{
          const hit=chosen();
          if(hit)jump((water||!face?hit.a:hit.b).frame.t);
          break;
        }
        case "repair":{
          const h=chosen();
          jump(source.find(p=>p.uncertain&&p.t>=range[0]&&p.t<=range[2])?.t??h?.a.frame.t??range[0]);break;
        }
        case "sampleRope":
          if(!water||!isDemo)return;
          ref=[{x:10,y:28},{x:W-10,y:28}];picking=false;withLines=true;calc();showPath();break;
        case "setRope":case "clearRope":
          if(!water)return;
          picking=key==="setRope"&&!picking;ref=[];withLines=true;calc();showPath();break;
        case "trim":editRange();break;
        case "step":seekPart(at+v);break;
        case "set":
          draft[v]=at;paintCue();text("result",["開始","折り返し","終了"][v]+"を "+seconds(at)+" に設定。指定を反映すると比較が変わります。");break;
        case "apply":{
          const proposed=formPass43(source,draft,d[4],W,H,ref);
          if(proposed.error){text("result",proposed.error);return}
          range=draft.slice();rep=-1;manual=true;check=0;tab=0;refresh();top();break;
        }
        case "restore":
          rep=cycles.length?0:-1;range=suggest();at=s;manual=false;tab=0;check=0;refresh();top();break;
        case "save":saveNext();break;
      }
    };
    if(isDemo&&openStudyDemo43)toggle(true);
    openStudyDemo43=false;

  }
  // Compare user-selected marks against a cached frame, without changing the trace.
  function checkMarks49(host){
    const points=trail.slice(),end=points.length-1,w=tmp.width,h=tmp.height;
    const pickName=isDemo?'黄色い点':shots[kind.selectedIndex][2];
    let at=0;
    const center=Math.floor(end/2),weak=points.findIndex((p,i)=>i>0&&i<end&&p.uncertain);
    const samples=[0,weak>0?weak:center,end],user=new Map();
    host.innerHTML=`<div class="inspect49">
      <b>同じ目印を3か所でタップ</b>
      <p>各コマの「${pickName}」を押すと、追跡点を重ねます。途中で外れたときは、その場面に戻せます。</p>
      <div class="steps49">${samples.map((j,i)=>`<button type="button" data-at49="${j}">${['開始',weak>0?'要確認':'途中','最後'][i]}<span></span></button>`).join('')}</div>
      <div class="frame49"><canvas width="${w}" height="${h}" role="button" tabindex="0" aria-label="縮小映像。目印をタップ、または決定キーで中央から矢印で移動"></canvas></div>
      <div class="step49"><button type="button" data-c49="prev" aria-label="0.1秒前">−0.1秒</button><strong data-c49="clock"></strong><button type="button" data-c49="next" aria-label="0.1秒後">＋0.1秒</button></div>
      <input type="range" aria-label="確認するコマ" min="0" max="${end}" step="1" value="0">
      <div role="status" class="out49"></div>
      <details class="adjust49" hidden><summary>手で選んだ点を微調整</summary>
       <div class="step49">${['左','上','下','右'].map((label,i)=>`<button type="button" aria-label="${label}に少し移動" data-adjust49="${i}">${'←↑↓→'[i]}</button>`).join('')}</div>
       <small>確認用の位置だけを動かします。追跡結果は変わりません。</small>
      </details>
      <button type="button" data-c49="go" class="f29primary"></button>
      <div class="step49"><button type="button" data-c49="undo">この点を消す</button><button type="button" data-c49="view">映像で確認</button></div>
      <details><summary>数値の意味と限界</summary>手で選んだ位置から追跡点までの差です。左右は映像の幅、上下は高さを100%とし、小数第1位まで示します。縮小やタップ、模様への自動調整による誤差が含まれます。3点が近くても全区間の精度やフォームの良し悪しは判断できません。確認点はこの結果を閉じると消えます。</details>
    </div>`;
    const get=k=>host.querySelector('[data-c49="'+k+'"]'),cv=host.querySelector('canvas'),g=cv.getContext('2d'),slider=host.querySelector('input');
    const fresh=()=>!disposed&&mode==='review'&&!host.hidden&&summary.contains(host)&&points[0]===trail[0];
    const find=()=>samples.find(i=>!user.has(i));
    const latest=()=>[...user.keys()].reduce((best,i)=>distance(i)>distance(best)?i:best,null);
    const distance=i=>i==null?-1:Math.hypot(points[i].x-user.get(i).x,points[i].y-user.get(i).y);
    function paint(){
      const p=points[at],q=user.get(at),unchecked=find(),worst=latest();
      for(const btn of host.querySelectorAll('[data-at49]')){
        const j=Number(btn.dataset.at49);
        btn.setAttribute('aria-pressed',j===at);
        btn.querySelector('span').textContent=(user.has(j)?'✓ ':'')+seconds(points[j].t);
      }
      slider.value=at;slider.setAttribute('aria-valuetext',seconds(p.t));
      get('clock').textContent=seconds(p.t);
      get('prev').disabled=!at;get('next').disabled=at===end;get('undo').disabled=!q;
      g.drawImage(atlas35,at%10*atlasW,Math.floor(at/10)*atlasH,atlasW,atlasH,0,0,w,h);
      const out=host.querySelector('.out49');
      const adjust=host.querySelector('.adjust49');
      adjust.hidden=!q;
      if(!q)adjust.open=false;
      const part=(v,size,a,b)=>{const x=(Math.abs(v)*100/size).toFixed(1);return (x==='0.0'?'':v<0?a:b)+x+'%'};
      if(q){
        g.lineWidth=4;g.strokeStyle='#031c27';g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();
        g.lineWidth=2;g.strokeStyle='#fff';g.stroke();
        g.beginPath();g.arc(p.x,p.y,9,0,Math.PI*2);g.strokeStyle='#132525';g.lineWidth=5;g.stroke();g.strokeStyle='#ffd956';g.lineWidth=2.6;g.stroke();
        g.beginPath();g.moveTo(q.x-6,q.y);g.lineTo(q.x+6,q.y);g.moveTo(q.x,q.y-6);g.lineTo(q.x,q.y+6);g.strokeStyle='#05282e';g.lineWidth=5;g.stroke();g.strokeStyle='#68ffeb';g.lineWidth=2.4;g.stroke();
        out.innerHTML='<b>＋ 手で選択　→　○ 追跡点</b>左右 '+part(p.x-q.x,w,'左','右')+'　上下 '+part(p.y-q.y,h,'上','下');
      }else out.textContent='映像の「'+pickName+'」をタップ。'+(p.uncertain?'このコマは目印の一致が弱めです。':'');
      if(unchecked==null){
        const hit=points[worst];
        out.innerHTML+=' <small>確認した'+user.size+'コマで距離が最大の場面は '+seconds(hit.t)+'。前後も見てください。</small>';
      }
      get('go').textContent=unchecked!=null?(unchecked===at?'映像で目印を選択':'未確認の '+seconds(points[unchecked].t)+' へ'):
        worst!==at?'最大の差を見る　'+seconds(points[worst].t):'この付近で点を直す';
      get('go').disabled=unchecked===at;
    }
    function set(i){if(fresh()){at=clamp(i,0,end);paint()}}
    slider.oninput=()=>set(+slider.value);
    function adjust(i){
      if(!fresh())return;
      const q=user.get(at)||{x:w/2,y:h/2},[dx,dy]=[[-1,0],[0,-1],[0,1],[1,0],[0,0]][i];
      user.set(at,{x:clamp(q.x+dx,0,w-1),y:clamp(q.y+dy,0,h-1)});
      paint();
    }
    cv.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      const i=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Enter',' '].indexOf(e.key);
      if(i!==-1){e.preventDefault();adjust(Math.min(i,4))}
    };
    cv.onclick=e=>{
      if(!fresh())return;
      const rect=cv.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      user.set(at,{x:clamp((e.clientX-rect.left)*w/rect.width,0,w-1),y:clamp((e.clientY-rect.top)*h/rect.height,0,h-1)});
      paint();
    };
    async function show(fix){
      if(!fresh())return;
      const t=points[at].t;
      // Correction must begin before the last frame.
      const stop=Math.min(last,points[0].t+Number(el('limit').value));
      const pos=fix?Math.min(t,stop-1):t;
      await browse(pos);
      if(!fresh()||loadingFrame||tick!==pos)return;
      if(fix){
        el('fix').click();
        if(mode==='fix'&&t!==pos)hint.textContent='最終点のため0.1秒前に戻しました。同じ目印を選ぶと、ここから先を測り直します。';
      }
      canvas.scrollIntoView({block:'center'});
    }
    host.onclick=e=>{
      if(!fresh())return;
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.at49!=null)return set(+b.dataset.at49);
      if(b.dataset.adjust49!=null)return adjust(+b.dataset.adjust49);
      switch(b.dataset.c49){
        case 'prev':return set(at-1);
        case 'next':return set(at+1);
        case 'undo':user.delete(at);return paint();
        case 'view':return show(false);
        case 'go':{
          const next=find()??latest();if(next!==at)return set(next);
          if(find()==null)return show(true);
          break;
        }
      }
    };
    paint();
  }
  function result49(study){
    const nav=document.createElement('div'),main=document.createElement('section'),compare=document.createElement('section'),audit=document.createElement('section');
    nav.className='steps49';nav.setAttribute('role','group');nav.setAttribute('aria-label','結果の切り替え');
    const head=summary.querySelector('.f31result'),meter=summary.querySelector('.f29strip');
    const extra=document.createElement('details');extra.innerHTML='<summary>動作時間と移動幅の内訳</summary>';
    const controls=[['結果',main],['点を確認',audit],['比較',compare]];
    const keep=[head,meter,el('extent')];
    for(const child of [...summary.children]){
      if(keep.includes(child))continue;
      if(child.id==='f29study43'||child.id==='f29match'||child.tagName==='DETAILS')compare.append(child);
      else if(child.matches('.f29panel,.f32story'))main.append(child);
      else extra.append(child);
    }
    main.prepend(meter,head);main.append(extra);
    meter71(meter,head);
    summary.prepend(nav,main,audit,compare);
    function choose(i,scroll=true){
      review34?.pause();twin39?.pause();
      controls.forEach(([title,box],j)=>{box.hidden=i!==j;nav.children[j].setAttribute('aria-pressed',i===j)});
      if(scroll)summary.scrollIntoView({block:'start'});
    }
    controls.forEach(([title,box],i)=>{
      const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=()=>choose(i);
      box.id='f29part49'+i;b.setAttribute('aria-controls',box.id);nav.append(b);
    });
    if(atlasW&&atlasH&&trail.length>=5)checkMarks49(audit);
    else nav.children[1].hidden=true;
    if(!compare.childElementCount)nav.children[2].hidden=true;
    choose(study&&el('study43')?2:0,false);
  }


  function report(stopped){
    const dir=drills[kind.selectedIndex][4],a=trail[0],z=trail.at(-1),ys=trail.map(p=>p.y);
    const across=compact(span('x').value)+'%',vertical=compact(span('y').value)+'%';
    const cycles=[],amp=Math.max(...ys.map(y=>(y-a.y)*dir));
    let start=a,peak=a;
    if(dir&&amp>=Math.max(12,tmp.height*.06)){
      const height=p=>(p.y-a.y)*dir;
      for(let i=1;i<trail.length;i++){
        const p=trail[i];
        if(height(p)>height(peak))peak=p;
        if(height(p)<=amp*.12&&height(peak)>=amp*.62){
          let back=p;
          while(i+1<trail.length&&height(trail[i+1])<=amp*.17){
            const next=trail[++i];
            if(height(next)<height(back))back=next;
          }
          if(back.t-start.t>=4)cycles.push([start.t,peak.t,back.t]);
          peak=back;start=back;
        }
      }
    }
    const items=[['追跡時間',seconds(z.t-a.t)],['上下幅',vertical],['左右幅',across]];
    let label=dir?(cycles.length?'往復の候補　'+cycles.length+'回':'明瞭な上下の往復なし'):'帽子の進路を確認';
    summary.innerHTML=assessment(cycles,stopped)+'<div class="f29strip">'+items.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div><div id="f29extent" class="f32metric"><b>画面に占める移動幅の割合</b><div class="f29row"><button data-f32axis="x" type="button">左右幅 '+across+'</button><button data-f32axis="y" type="button">上下幅 '+vertical+'</button></div><div id="f29reading"></div></div><b>'+label+'</b>'+bars(cycles)+
      cycles.map(([from,turn,to],i)=>'<div class="f29round">'+(i+1)+'回目　'+drills[kind.selectedIndex][2]+' '+seconds(turn-from)+' ／ '+drills[kind.selectedIndex][3]+' '+seconds(to-turn)+'<br><button type="button" data-f29turn="'+turn+'">'+seconds(turn)+' の折返しを見る</button></div>').join('')+
      '<p>'+(dir?'画面上の縦の動きを基準に、開始位置付近に戻った往復を数えます。計測は概算です。左右のずれや切り返しの違いを見比べましょう。':'上下の移動にはカメラの傾きも影響します。画面内の進路を振り返りましょう。')+'</p>';
    showExtent(cycles);makeReview34(cycles);review35(cycles,stopped);
    const preferCompare=isDemo?openStudyDemo43:!!kept39;
    study43(cycles,stopped);
    if(!stopped){story(cycles,across,vertical);compareRuns(cycles)}
    summary.querySelector('.f31result').insertAdjacentHTML('beforeend','<button type="button" id="f29watch">映像で見直す</button>');
    el("watch").onclick=()=>{if(mode==="review"){browse(trail[0].t);canvas.scrollIntoView({block:"center"})}};
    if(stopped)summary.querySelector('.f31result').insertAdjacentHTML('beforeend','<button type="button" id="f29repair">止まった場面で点を直す</button>');
    if(stopped)el('repair').onclick=async()=>{await browse(trail.at(-1).t);if(mode==='review'&&!disposed)el('fix').click()};
    const tempoLink=document.createElement("button");tempoLink.type="button";tempoLink.id="f29tempoLink53";
    tempoLink.textContent=isDemo?"4コマでテンポ比較を試す":"この動画を手で区切って比較";
    tempoLink.onclick=()=>el("tempo53").click();
    summary.querySelector(".f31result").append(tempoLink);
    result49(preferCompare);
    summary.querySelectorAll('[data-f29turn]').forEach(b=>b.onclick=()=>{browse(+b.dataset.f29turn);canvas.scrollIntoView({block:'center'})});
  }
  async function analyze(){
    if(mode==='run'){const from=trail[0].t;browse(from,true);return}
    if(!ref||!trail.length)return;
    const id=token,from=tick,end=Math.min(last,trail[0].t+Number(el("limit").value));
    if(end-from<5&&trail.length===1){hint.textContent='もう少し前から始めてください。';return}
    state('run');progress.max=end-from;progress.value=0;
    try{
      let stopped=false;
      for(let t=from+1;t<=end;t++){
        if(!await draw(t,id))return;
        const p=track(trail.at(-1));
        if(!p){stopped=true;break}
        trail.push(p);capture35();overlay();progress.value=t-from;
      }
      if(stopped&&!await draw(trail.at(-1).t,id))return;
      if(trail.length<5){await browse(trail[0].t,true);if(disposed)return;retry71('追跡できませんでした。'+shots[kind.selectedIndex][2]+'が隠れない所まで進め、縁や模様の境目を選び直してください。');return}
      state('review');overlay();report(stopped);
      summary.scrollIntoView({block:'start'});
    }catch(e){if(id===token)fail(e)}
  }
  canvas.onclick=e=>{
    if(!['pick','fix'].includes(mode)||disposed||stage.hidden)return;
    const r=canvas.getBoundingClientRect(),x=Math.round((e.clientX-r.left)*tmp.width/r.width),y=Math.round((e.clientY-r.top)*tmp.height/r.height);
    choose39(x,y);
  };
  control("other39",()=>file.click());
  control("drop39",()=>{
    const previous=twin39?.stopped;
    if(mode==="fix"){state("review");overlay()}
    release39();
    if(!stage.hidden&&mode==="review"&&twin39)report(previous);
  });
  el("precision39").onchange=()=>{
    resetLens39();overlay();
    hint.textContent=el("precision39").checked?"目印をタップして、拡大された部分を矢印で調整できます。":"画像の目印をタップすると自動で追います。";
  };
  el("lens39").onclick=event=>{
    const b=event.target.closest("[data-n39]");if(!b||!lens39)return;
    const [dx,dy]=b.dataset.n39.split(":").map(Number);
    magnify39(lens39.x+dx,lens39.y+dy);
  };
  control("confirm39",()=>{if(lens39)pick(lens39.x,lens39.y)});
  control('assist',()=>{resetLens39();suggest()});
  control('fix',()=>{
    if(loadingFrame||mode!=='review')return;
    if(tick>=Math.min(last,trail[0].t+Number(el("limit").value))){hint.textContent='最後より前の時刻を選んでください。';return}
    review34?.pause();summary.hidden=true;el("back").hidden=false;el("step").hidden=true;el("replay").hidden=true;
    twin39?.pause();el("return43").hidden=true;el('exact39').hidden=false;mode='fix';guide=null;overlay();el('fix').hidden=true;el('task').textContent='同じ目印をもう一度タップ';
    hint.textContent='ここから先を測り直します。元と同じ目印を選んでください。';
    if(el("study43"))el("study43").hidden=true;
    seek.disabled=el('prev').disabled=el('next').disabled=true;
    canvas.scrollIntoView({block:'center'});
  });
  kind.onchange=()=>{release39();teach();reference();if(isDemo)unload();else if(!stage.hidden)browse(trail[0]?.t??tick,true)};
  control('forget',()=>{baseline=null;reference();if(mode==='review'&&!stage.hidden)summary.querySelector('.f29panel')?.remove()});
  if(typeof desk29!=='undefined'){
    const sport=desk29.current();
    kind.selectedIndex=sport==='swim'?4:sport==='hyrox'?3:0;
  }
  kind.onchange();
  file.onchange=()=>{const f=file.files[0];if(f)open(f)};
  el("purpose35").onchange=()=>{const target=el("match")?.querySelector('[data-mt35="'+el("purpose35").value+'"]');if(target&&mode==="review"){el("part492")?.hidden&&summary.querySelector("[aria-controls=f29part492]")?.click();target.click();target.scrollIntoView({block:"center"})}};
  control('demo',()=>{reference();open(null)});
  control('choose35',()=>file.click());
  control('clear',()=>{release39();unload()});control('run',analyze);control('again',()=>browse(trail[0]?.t??tick,true));
  control("minus",()=>browse(tick-10));control("plus",()=>browse(tick+10));control("begin",()=>browse(+seek.min));
  control("back",()=>{if(mode==="fix"){state("review");overlay();}});
  control('prev',()=>browse(tick-1));control('next',()=>browse(tick+1));seek.oninput=()=>browse(+seek.value);
}

// 追跡点の通過時刻と画面上の位置。比較で補間するのは数値のみ。
// direction ±1 = 縦の往復、0 = 水平の一方向。時刻の単位は従来どおり 0.1秒。
function formPass43(points,range,direction,w,h,rope=[]){
  const water=direction===0,[s,u,e]=range;
  if(!points.length||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0||s<points[0].t||e>points.at(-1).t||
     e-s<4||!water&&(u-s<2||e-u<2))return {error:"区間が短すぎます。開始から終了まで0.4秒以上、折り返しの前後は各0.2秒以上選んでください。"};
  const seq=points.slice(s-points[0].t,e-points[0].t+1);
  const first=seq[0],last=seq.at(-1),turn=water?last:seq[u-s];
  if(seq.length!==e-s+1||!turn||seq.some((p,i)=>p.t!==s+i||!Number.isFinite(p.x)||!Number.isFinite(p.y)))return {error:"点がつながる区間を選んでください。"};
  const dir=water?Math.sign(last.x-first.x):direction,axis=water?"x":"y";
  const pos=p=>p[axis]*dir;
  const floor=water?pos(first):Math.max(pos(first),pos(last)),end=pos(turn),dist=end-floor;
  const need=Math.max(10,(water?w:h)*.06);
  if(dist<need)return {error:water?"横の移動が小さく、進み具合を分けられません。一方向に進んだ区間を指定してください。":"往きと戻りで重なる高さが足りません。１往復の始まり・折り返し・終わりを指定してください。"};
  const legs=water?[seq]:[seq.slice(0,u-s+1),seq.slice(u-s).reverse()];
  const issues=[];
  if(seq.some(p=>p.uncertain))issues.push("目印の一致が弱いコマあり");
  if(!water&&seq.some(p=>pos(p)>end+Math.max(2,.05*dist)))issues.push("折り返し位置を再確認");
  // 行きと帰りはどちらも浅い位置から折り返し方向に探索する。
  // 大きな逆行や、一度に区間の半分近く飛ぶ点を含む場合は数値を控える。
  for(const leg of legs){
    let max=pos(leg[0]);
    leg.slice(1).forEach((p,i)=>{
      if(pos(p)<max-Math.max(3,dist*.12))issues.push("途中で逆向きに移動");
      if(Math.abs(pos(p)-pos(leg[i]))>dist*.46)issues.push("コマの間隔が粗い");
      max=Math.max(max,pos(p));
    });
  }
  function crossing(leg,r){
    const target=floor+dist*r/100;
    if(r===100)return {...leg.at(-1),frame:leg.at(-1)};
    if(r===0&&pos(leg[0])===target)return {...leg[0],frame:leg[0]};
    let hit;
    for(let i=1;i<leg.length;i++){
      const a=leg[i-1],b=leg[i],x=pos(a),y=pos(b);
      if(hit&&x===target&&y===target)hit.multiple=true;
      if(x>=target||y<target)continue;
      if(hit){hit.multiple=true;continue}
      const f=(target-x)/(y-x);
      hit={x:a.x+f*(b.x-a.x),y:a.y+f*(b.y-a.y),t:a.t+f*(b.t-a.t),frame:f<.5?a:b};
    }
    return hit;
  }
  let line=null;
  if(water&&rope.length===2){
    const [a,b]=rope;
    if(Math.abs(a.x-b.x)>=w*.2&&Math.abs(a.y-b.y)<=Math.abs(a.x-b.x)*.55){
      const slope=(b.y-a.y)/(b.x-a.x),base=a.y-a.x*slope;
      const distance=p=>(p.y-(slope*p.x+base))/Math.hypot(slope,1);
      line={distance,slope,base,from:distance(first)};
      if(seq.some(p=>distance(p)*line.from<0))issues.push("追跡点が基準線を横断");
    }
  }
  const reasons=[...new Set(issues)];
  function at(r){
    const a=crossing(legs[0],r),b=water?null:crossing(legs[1],r);
    const eligible=a&&(water||b)&&!(a.multiple||b?.multiple)&&!reasons.length;
    const value=eligible?(water?(line?(Math.abs(line.distance(a))-Math.abs(line.from))*100/h:null):(b.x-a.x)*100/w):null;
    return {r,a,b,value,eligible:!!eligible};
  }
  const gates=[0,25,50,75,100].map(at),zones=[];
  for(let j=0;j<4;j++){
    const m=gates[j],n=gates[j+1];
    const ok=m.eligible&&n.eligible;
    zones.push({a:ok?n.a.t-m.a.t:null,b:ok&&!water?m.b.t-n.b.t:null});
  }
  const near=water?null:at(90);
  return {at,seq,legs,dist,dir,floor,line,reasons,gates,zones,near:near?.eligible?near.b.t-near.a.t:null};
}
