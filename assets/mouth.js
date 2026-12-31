/* 口の中の空間：断面イラスト（mouth-section.webp）を網目状に分けて、舌・軟口蓋・のどだけを動かす。
   座標は元の絵（1448×1086）のピクセル。画面に出すのは X0,Y0 から W×H の範囲。
   息の向きは「肺 → のど → 口 → 楽器」。 */
(()=>{
const $=id=>document.getElementById(id), stage=$('mouthStage'); if(!stage)return;
const X0=90,Y0=60,W=1160,H=966, {lerp,clamp,ss,tab,curve,el,mesh,parts,calm}=Section;

/* 元の絵での、上あごの下面・舌の上面・舌の付け根の高さ */
const PAL=[[470,440],[490,428],[520,405],[560,372],[600,346],[650,332],[700,328],[760,331],[800,340],[850,360],[880,362],[920,350],[960,365],[1000,410]];
/* ここより上は動かさない（リードの下の面 → 上あご） */
const FIX=[[470,494],[490,485],[500,480],[510,475],[522,471],[530,398],[560,372],[600,346]];
const fixed=x=>x<600?tab(FIX,x):tab(PAL,x);
const TOP=[[470,552],[482,545],[500,528],[520,514],[560,496],[620,488],[660,472],[700,458],[750,452],[800,455],[830,468],[850,485],[868,515],[890,470],[1000,470]];
const ROOT=[[470,600],[520,604],[570,650],[620,690],[855,690],[880,560],[895,535],[1000,535]];
/* 舌の動き（＋が上） */
const NARROW=[[490,0],[500,10],[520,30],[545,72],[580,100],[640,112],[700,104],[760,84],[820,58],[870,28],[930,0]];
const WIDE=[[490,0],[540,-15],[620,-38],[700,-52],[780,-55],[840,-40],[870,-20],[905,0]];
const TU=[[490,0],[498,52],[510,52],[522,46],[545,30],[580,14],[630,0]];
const KU=[[640,0],[700,30],[760,82],[800,112],[820,113],[840,116],[860,108],[880,68],[900,28],[930,0]];

const pose={n:0,w:0,tu:0,ku:0};
const lift=x=>{let d=pose.n*tab(NARROW,x)+pose.w*tab(WIDE,x);d+=pose.tu*(tab(TU,x)-d*ss(640,560,x));
  const k=tab(KU,x);if(pose.ku)d=Math.max(d,lerp(d,k,pose.ku*ss(640,780,x)));return Math.min(d,tab(TOP,x)-fixed(x)-2);};
function bend(x,y){
  let dy=0,dx=0;
  if(x>470&&x<1000){
    const p=fixed(x),s=tab(TOP,x),r=tab(ROOT,x),t=p-62,up=pose.w*16*ss(760,860,x)*(1-ss(930,995,x)),d=lift(x);
    if(y>t&&y<r)dy=y<p?-up*(y-t)/(p-t):y<s?lerp(-up,-d,(y-p)/(s-p)):-d*(r-y)/(r-s);
  }
  if(pose.w&&y>440&&y<700){   // のどの奥を広げる
    const v=pose.w*ss(440,540,y)*(1-ss(610,700,y));
    dx=v*tab([[640,0],[873,-28],[908,-24],[975,12],[1005,12],[1060,0]],x);
  }
  return [x+dx,y+dy];
}
const gap=x=>tab(TOP,x)-lift(x)-tab(PAL,x);

const svg=$('mouthOver'), view=[X0,Y0,W,H];
const art=mesh({stage,img:$('mouthImg'),canvas:$('mouthCanvas'),still:$('mouthStill'),view,frame:view,warp:bend,nx:116,ny:96}), warp=art.warp;

/* ---- 重ねる図（空間の色・息・部位名） ---- */
svg.setAttribute('viewBox',view.join(' '));
const room=el(svg,'path',{class:'mRoom'}), stream=el(svg,'path',{class:'mStream'}), arrows=[...Array(11)].map(()=>el(svg,'path',{class:'mArrow',d:'M-20 -18 L18 0 L-20 18 L-9 0 Z'}));
const ROOM=[];
for(let x=492;x<=1000;x+=14)ROOM.push([x,tab(PAL,x)+1]);
ROOM.push([1002,440],[998,500],[988,560],[970,620],[945,680],[930,740],[922,765],[870,765],[866,730],[876,660],[903,590],[907,548],[898,543],[886,590],[864,640],[874,580]);
for(let x=868;x>=484;x-=14)ROOM.push([x,tab(TOP,x)]);
ROOM.push([489,484],[517,466],[512,452],[490,444]);
const FLOW=[[912,1040],[905,930],[898,820],[900,740],[930,660],[950,570],[942,480],[905,425],[850,415],[790,398],[720,392],[650,402],[590,424],[545,447],[505,456],[430,482],[330,528],[225,578]];
const PARTS=[
  ['くちびると歯',[415,425],[222,378],'クラリネットの例だよ。上の歯はマウスピースに当て、下くちびるは下の歯に少しかぶせてリードを支える。すきまがあると、息がもれるよ。'],
  ['硬口蓋（こうこうがい）',[620,285],[262,115],'上あごの前がわ、骨のあるかたい部分。舌の先で上あごをなぞると、かたい所が分かるよ。'],
  ['軟口蓋（なんこうがい）',[955,318],[1130,190],'上あごの奥の、やわらかい部分。吹くときは上がって、鼻への通り道をふさぐ。ここがゆるむと、息が鼻へもれるよ。'],
  ['口の中の空間',[790,395],[1112,320],'舌と上あごの間のすきま。舌の高さで、広さと息の速さが変わるよ。「口の中の広さ」のスライダーで動かしてみよう。'],
  ['舌',[690,590],[480,868],'前のほうが上がると、息の通り道がせまくなって息が速くなる。下がると、広くなる。舌先は音の出だし（タンギング）でも使うよ。'],
  ['のどの奥（咽頭）',[965,555],[1130,455],'口と気管をつなぐ通り道。あくびのはじめのように、力をぬいて広く保とう。'],
  ['喉頭蓋（こうとうがい）',[893,585],[1130,590],'気管のふた。息をするときや吹くときは立って開いていて、食べものを飲みこむときに閉じるよ。'],
  ['声帯',[935,785],[1130,725],'息を出すときは、左右に開いて息を通す。重い物を持つように力むと閉じて、息がつまるよ。'],
  ['気管',[905,945],[1130,860],'肺からの息が上がってくる管。ここから口まで、息の道をまっすぐ太く通すイメージで。']];
const names=parts({svg,labels:$('mouthLabels'),chips:$('mouthParts'),info:$('mouthInfo'),view,list:PARTS,first:'番号のついた部位をえらぶと、吹くときの役わりが出るよ。'});
/* 空間の広さ：口（すきまの面積）＋のどの奥。奥ゆきは考えない、断面の面積の比 */
function area(){const q=ROOM.map(p=>warp(...p));let a=0;q.forEach((p,i)=>{const r=q[(i+1)%q.length];a+=p[0]*r[1]-r[0]*p[1];});return Math.abs(a/2);}
const A0=area();
function overlay(){
  room.setAttribute('d','M'+ROOM.map(p=>warp(...p).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z');
  stream.setAttribute('d',curve(FLOW.map(p=>warp(...p))));len=stream.getTotalLength();
  names.place(warp);
  $('mouthRatio').textContent='×'+(area()/A0).toFixed(1);
}
let len=1,run=[...arrows.keys()].map(i=>i/arrows.length);
function placeArrows(dt){
  const closed=pose.tu>.9||pose.ku>.9;
  svg.classList.toggle('closed',closed);
  run=run.map((t,i)=>{
    const a=stream.getPointAtLength(t*len),b=stream.getPointAtLength(Math.min(len,t*len+6)),inMouth=a.x>530&&a.x<860&&a.y<560;
    const g=inMouth?gap(a.x):110,sp=clamp(105/g,.75,2.6),k=inMouth?clamp(g/62,.6,1):.95;
    arrows[i].setAttribute('transform',`translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${(Math.atan2(b.y-a.y,b.x-a.x)*57.3).toFixed(1)}) scale(${k.toFixed(2)})`);
    arrows[i].style.opacity=Math.min(1,t*12,(1-t)*9);
    return closed||calm?t:(t+dt*.00013*sp)%1;
  });
}

/* ---- 操作 ---- */
const open=$('open'), goal={n:0,w:0};
let tongue='',t0=0,last=0;
function setOpen(){
  const v=+open.value;goal.n=v<4?(4-v)/4:0;goal.w=v>4?(v-4)/6:0;
  $('vOpen').textContent=v<=2?'せまい':v<=6?'ふつう':'広い';
  document.querySelectorAll('#mouthPresets .chip').forEach(c=>c.classList.toggle('on',+c.dataset.open===v));
  if(!tongue)$('mouthSay').textContent=v<=2?'舌が上がって、息が速くなる（高い音で使う形）':v<=6?'力をぬいた、ふだんの形':'舌の奥が下がって、のどまで広い（低い音で使う形）';
}
open.addEventListener('input',setOpen);
document.querySelectorAll('#mouthPresets .chip').forEach(c=>c.addEventListener('click',()=>{open.value=c.dataset.open;fill(open);setOpen();}));
document.querySelectorAll('#mouthTongue .chip').forEach(c=>c.addEventListener('click',()=>{
  tongue=tongue===c.dataset.t?'':c.dataset.t;t0=performance.now();
  document.querySelectorAll('#mouthTongue .chip').forEach(x=>{const on=x.dataset.t===tongue;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);});
  setOpen();
}));
$('mouthAir').addEventListener('change',e=>svg.classList.toggle('noair',!e.target.checked));
function frame(now){
  requestAnimationFrame(frame);
  if(mode!=='mouth'){last=now;return;}
  const dt=Math.min(60,now-last);last=now;
  const k=calm?1:1-Math.exp(-dt/140);let mv=art.dirty;
  for(const a of['n','w']){const v=pose[a]+(goal[a]-pose[a])*k;if(Math.abs(v-pose[a])>.0004){pose[a]=v;mv=true;}else if(pose[a]!==goal[a]){pose[a]=goal[a];mv=true;}}
  let tu=0,ku=0;
  if(tongue){
    const c=((now-t0)%2000)/2000, hit=calm?1:ss(0,.1,c)*(1-ss(.42,.5,c));   // ふれて止める → はなす
    tongue==='tu'?tu=hit:ku=hit;
    $('mouthSay').textContent=hit>.9?(tongue==='tu'?'舌先がリードにふれて、息が止まる':'舌の奥が上あごにふれて、息が止まる'):(tongue==='tu'?'はなすと「トゥ」と音が出る':'はなすと「クゥ」と音が出る');
  }
  if(tu!==pose.tu||ku!==pose.ku){pose.tu=tu;pose.ku=ku;mv=true;}
  if(mv){art.draw();overlay();}
  placeArrows(dt);
}
setOpen();requestAnimationFrame(frame);
})();
