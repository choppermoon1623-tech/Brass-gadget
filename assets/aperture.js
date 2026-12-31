/* 「息の流れ」：唇のすき間（アパチュア）の断面図と、正面から見た唇。
   絵は aperture-side / aperture-front の -section.webp（1448×1086、座標は絵のピクセル）。 */
(()=>{
const {lerp,clamp,ss,tab,mesh,parts,flow,calm}=Section, $=id=>document.getElementById(id);
const stage=$('apStage'); if(!stage)return;
const VIEW=[100,0,1304,1086], FRAME=[0,0,1448,1086], SLIT=569;
const ap=$('ap'),sp=$('sp'),su=$('su');
let g=30, k=.5, w=.8, t=0;   // すき間の高さ（横の図）／正面の図の縦と横の開き／舌の上がり 0〜1

const ROOF=[[836,530],[860,520],[900,488],[940,460],[1000,434],[1100,420],[1250,424]];   // 上あごの線
/* 横から：下くちびると下あごが下がり、上くちびるが少し上がる。t でタンギングの舌 */
function side(x,y){
  let q=y,own=0;
  if(t&&x>836&&y<800){const top=tab(ROOF,x);if(y>top){own=t*ss(836,884,x)*(1-ss(900,1190,x));const h=612-top,L=(h-4)*own;q=y<612?top+(y-top)*(h-L)/h:y-L*(1-ss(612,800,y));}}
  if(y>SLIT)q+=g*.72*(1-.95*ss(860,1390,x))*(1-own*(1-ss(612,800,y)));
  else if(x<800)q-=g*.28*ss(430,540,y)*(1-ss(710,790,x));
  return [x,q];
}
/* 正面：レモン形のすき間を、まん中から開け閉めする */
const HOLE=[[0,51],[60,49],[100,44],[130,37],[160,27],[190,14],[212,3],[232,0]];
function front(x,y){
  const u=x-727,a=Math.abs(u),d=y-527,b=Math.abs(d),h=tab(HOLE,a);
  const nx=a<215?a*w:a<460?lerp(215*w,460,(a-215)/245):a;
  const ny=b<=h?b*k:b-h*(1-k)*(1-ss(h,430,b));
  return [727+Math.sign(u)*lerp(a,nx,1-ss(200,460,b)),527+Math.sign(d)*ny];
}
/* すき間の1本の線だけを引きのばすように、横の図の網目は 569 の上下で区切る */
const rows=[];for(let i=0;i<=48;i++)rows.push(568.3*i/48);for(let i=0;i<=44;i++)rows.push(569.7+(1086-569.7)*i/44);
const ms=mesh({stage,img:$('apImg'),canvas:$('apCanvas'),still:$('apStill'),view:VIEW,frame:FRAME,warp:side,nx:130,rows});
const mf=mesh({stage:$('apFront'),img:$('apFrontImg'),canvas:$('apFrontCanvas'),view:[207,7,1040,1040],frame:FRAME,warp:front,nx:100,ny:84});

const svg=$('apOver');svg.setAttribute('viewBox',VIEW.join(' '));
const air=flow(svg,[[1340,505],[1200,490],[1060,500],[930,528],[850,558],[790,SLIT],[740,SLIT],[690,SLIT]],6);
/* 息の道と「アパチュア」の印は、開いたすき間のまん中を通す */
const path=(x,y)=>ms.ok||!ms.started?[x,y+g*.22*(1-.9*ss(860,1390,x))]:[x,y], point=(x,y)=>y===SLIT?path(x,y):ms.warp(x,y);
const pt=parts({svg,labels:$('apLabels'),chips:$('apParts'),info:$('apInfo'),view:VIEW,first:'番号のついた部位をえらぶと、息を出すときの役わりが出るよ。',list:[
  ['アパチュア（唇のすき間）',[684,SLIT],[285,462],'息の出口。せまいと細い息、広いと太い息になる。口角を横に引っぱらず、まん中へ軽く集めるイメージでつくるよ。'],
  ['上くちびる',[690,510],[560,432],'金管楽器では、くちびるがふるえて音のもとになる。力を入れすぎると、ふるえが止まってしまうよ。'],
  ['下くちびる',[690,635],[420,722],'クラリネットやサックスでは、下の歯に軽くかぶせて、リードをやわらかく支えるよ。'],
  ['前歯',[812,500],[960,215],'上下の歯は、少しはなしておく。かみしめると、息の道がここでせまくなるよ。'],
  ['舌',[1010,690],[1290,770],'低く、ラクにしておく。タンギングのときだけ、舌先で息をほんの少し区切るよ。'],
  ['あご',[770,905],[440,846],'梅ぼしのようなしわが寄ったら、力が入りすぎのサイン。下へすっとのばすとラクになるよ。']]});

/* 息の粒：速いほど長いすじ、支えがあるほどまっすぐ遠くまで */
const cv=$('apAir'),cx=cv.getContext('2d');let P=[],acc=0,clock=0;
function sizeAir(){const r=stage.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width)return;cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);dirty=true;}
new ResizeObserver(sizeAir).observe(stage);
const mid=()=>SLIT+g*.22, val=()=>({a:+ap.value,v:+sp.value,s:+su.value});
function step(f,stop){   // f：進めるコマ数
  const {a,v,s}=val(),shake=Math.max(0,5-s)/4;clock+=f;
  const gust=1-shake*.45*(1+Math.sin(clock*.11)*Math.sin(clock*.047));   // 支えが弱いと、勢いがゆれる
  if(!stop)acc+=f*(.5+a*.27)*gust;
  while(acc>1){acc--;const o=Math.random()-.5,ang=o*(.05+a*.018+(10-s)*.05)+(Math.random()-.5)*(10-s)*.03,q=(3+v*1.35)*gust*(.88+Math.random()*.24);
    P.push({x:668,y:mid()+o*g*.8,vx:-q*Math.cos(ang),vy:q*Math.sin(ang),d:0,n:0,m:(130+s*38+v*14)*(.75+Math.random()*.5),r:2.2+Math.random()*2.6});}
  P=P.filter(p=>{p.x+=p.vx*f;p.y+=p.vy*f;p.vy+=.0028*(10-s)*f;p.vx*=1-.0016*(11-s)*f;p.d+=Math.abs(p.vx)*f;p.n+=f;return p.d<p.m&&p.x>60&&p.n<110;});
}
function paint(){
  const z=cv.width/VIEW[2],{a,v,s}=val();cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.setTransform(z,0,0,z,-VIEW[0]*z,-VIEW[1]*z);
  const len=130+s*38+v*14,end=668-len,wd=g*.5+len*(.03+a*.009+(10-s)*.022),gr=cx.createLinearGradient(672,0,end,0),y=mid();
  gr.addColorStop(0,'rgba(60,160,190,.34)');gr.addColorStop(1,'rgba(60,160,190,0)');cx.fillStyle=gr;
  cx.beginPath();cx.moveTo(676,y-g*.42);cx.lineTo(end,y-wd);cx.lineTo(end,y+wd+(10-s)*4);cx.lineTo(676,y+g*.42);cx.fill();
  cx.lineCap='round';
  for(const p of P){const o=Math.min(1,p.d/30)*(1-Math.pow(p.d/p.m,2))*(1-ss(60,110,p.n));if(o<=0)continue;cx.strokeStyle=`rgba(22,116,146,${(o*.8).toFixed(2)})`;cx.lineWidth=p.r*2;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*1.7,p.y-p.vy*1.7);cx.stroke();}
}

const word=(v,a,b,c)=>v<=3?a:v<=6?b:c;let tongue=false,dirty=true,last=0;
function read(){
  const {a,v,s}=val();$('vAp').textContent=word(a,'せまい','ふつう','広い');$('vSp').textContent=word(v,'ゆっくり','ふつう','速い');$('vSu').textContent=word(s,'弱い','ふつう','強い');
  $('apKind').textContent=a<=3?(v>=7?'細くて速い':v<=3?'細くてゆっくり':'細め'):a>=7?(v>=7?'太くて速い':v<=3?'太くてゆっくり':'太め'):v>=7?'速め':v<=3?'ゆっくり':'ふつう';
  $('apSay').textContent=s<=3?'支えが弱いと、息がゆれて、バラけてすぐ落ちる':tongue?'息は流したまま、舌先でトントンと区切る':a<=3&&v>=7?'すき間をしぼった、細くて速い息。高い音に向いている':a>=7&&v>=7?'太くて速い息。よく鳴るけれど、息がすぐなくなる':a>=7&&v<=4?'すき間にゆとりがある、太くゆったりした息。低い音に向いている':a>=7?'すき間が広いと、息が広がりやすい':a<=3?'すき間がせまいのに息がゆっくりだと、音が細くなりやすい':'まとまった息が、まっすぐ出ている';
  document.querySelectorAll('#breathPresets .chip').forEach(c=>{const on=c.dataset.ap==a&&c.dataset.sp==v&&c.dataset.su==s&&(!!c.dataset.tongue===tongue);c.classList.toggle('on',on);c.setAttribute('aria-pressed',on);});
  dirty=true;
}
[ap,sp,su].forEach(e=>e.addEventListener('input',()=>{tongue=false;read();}));
document.querySelectorAll('#breathPresets .chip').forEach(c=>c.addEventListener('click',()=>{ap.value=c.dataset.ap;sp.value=c.dataset.sp;su.value=c.dataset.su;[ap,sp,su].forEach(fill);tongue=!!c.dataset.tongue;read();}));
function frame(now){
  requestAnimationFrame(frame);
  if(mode!=='breath'){last=now;return;}
  const dt=Math.min(60,now-last),{a,v}=val(),e=calm?1:1-Math.exp(-dt/110);last=now;
  const G=8+a*5.6,K=.1+a*.105,W=.5+a*.06,ph=now%640/640,T=tongue&&!calm?ss(0,.12,ph)*(1-ss(.2,.34,ph)):0;
  let mv=dirty||ms.dirty||mf.dirty;
  if(Math.abs(G-g)>.05||T!==t){g=lerp(g,G,e);k=lerp(k,K,e);w=lerp(w,W,e);t=T;mv=true;}
  if(mv){ms.draw();mf.draw();air.set(path);pt.place(point);}
  if(calm){if(mv){P=[];for(let i=0;i<150;i++)step(1,false);paint();}}
  else{step(dt/16.7,t>.45);paint();}
  air.move(calm?0:dt*.000035*(3+v*1.35),{scale:()=>.85,speed:x=>lerp(1.9,.8,ss(700,1050,x))*(t>.45?.1:1)});dirty=false;
}
read();requestAnimationFrame(frame);
})();
