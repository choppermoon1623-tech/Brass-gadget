/* 口の中の空間：断面イラスト（mouth-section.webp）を網目状に分けて、舌・軟口蓋・のどだけを動かす。
   座標は元の絵（1448×1086）のピクセル。画面に出すのは X0,Y0 から W×H の範囲。
   息の向きは「肺 → のど → 口 → 楽器」。 */
(()=>{
const $=id=>document.getElementById(id), stage=$('mouthStage'); if(!stage)return;
const X0=90,Y0=60,W=1160,H=966, calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), ss=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
const tab=(t,x)=>{if(x<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(x<=t[i][0]){const[a,p]=t[i-1],[b,q]=t[i];return lerp(p,q,(x-a)/(b-a));}return t[t.length-1][1];};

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

let gl=null,started=false;
const pose={n:0,w:0,tu:0,ku:0};
const lift=x=>{let d=pose.n*tab(NARROW,x)+pose.w*tab(WIDE,x);d+=pose.tu*(tab(TU,x)-d*ss(640,560,x));
  const k=tab(KU,x);if(pose.ku)d=Math.max(d,lerp(d,k,pose.ku*ss(640,780,x)));return Math.min(d,tab(TOP,x)-fixed(x)-2);};
function warp(x,y){
  if(!gl&&started)return [x,y];   // 絵を動かせない環境では、重ねる図も動かさない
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

/* ---- 絵（WebGLの網目）。使えないときは、動かない絵のまま ---- */
const cv=$('mouthCanvas'), img=$('mouthImg'), NX=116,NY=96;
let buf,rest,pos;
function initGL(){
  try{
    gl=cv.getContext('webgl',{alpha:false,antialias:true}); if(!gl)return;
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;};
    const pr=gl.createProgram();
    gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;attribute vec2 u;varying vec2 v;void main(){v=u;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}'));
    gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}'));
    gl.linkProgram(pr);gl.useProgram(pr);
    const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
    for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    rest=[];const uv=[],ix=[];
    for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){uv.push(i/NX,j/NY);rest.push([X0+W*i/NX,Y0+H*j/NY]);}
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,b,a+1,a+1,b,b+1);}
    pos=new Float32Array(rest.length*2);
    const at=(n,b)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);const l=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);};
    const ub=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ub);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(uv),gl.STATIC_DRAW);at('u',ub);
    buf=gl.createBuffer();at('p',buf);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
    gl.count=ix.length;cv.hidden=false;
    
    size();
  }catch(e){gl=null;cv.hidden=true;}
}
function size(){
  if(!gl)return;const r=stage.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width)return;
  cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);gl.viewport(0,0,cv.width,cv.height);dirty=true;
}
function draw(){
  if(!gl)return;
  rest.forEach(([x,y],i)=>{const q=warp(x,y);pos[i*2]=(q[0]-X0)/W;pos[i*2+1]=(q[1]-Y0)/H;});
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);
  gl.drawElements(gl.TRIANGLES,gl.count,gl.UNSIGNED_SHORT,0);
}

/* ---- 重ねる図（空間の色・息・部位名） ---- */
const svg=$('mouthOver'), NS='http://www.w3.org/2000/svg';
svg.setAttribute('viewBox',`${X0} ${Y0} ${W} ${H}`);
const el=(n,a,p=svg)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e;};
const room=el('path',{class:'mRoom'}), stream=el('path',{class:'mStream'}), arrows=[...Array(11)].map(()=>el('path',{class:'mArrow',d:'M-20 -18 L18 0 L-20 18 L-9 0 Z'})), leads=el('g',{class:'mLeads'});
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
const labs=$('mouthLabels'), chips=$('mouthParts'), info=$('mouthInfo');
let pick=-1;
PARTS.forEach((p,i)=>{
  p.line=el('line',{},leads);p.dot=el('circle',{r:8},leads);
  const s=document.createElement('span');s.className='mLab';s.innerHTML=`<i>${i+1}</i><em>${p[0].split('（')[0]}</em>`;
  s.style.left=(p[2][0]-X0)/W*100+'%';s.style.top=(p[2][1]-Y0)/H*100+'%';labs.appendChild(s);p.lab=s;
  const b=document.createElement('button');b.type='button';b.className='chip';b.innerHTML=`<i>${i+1}</i>${p[0].split('（')[0]}`;b.setAttribute('aria-pressed','false');
  b.addEventListener('click',()=>{pick=pick===i?-1:i;show();});chips.appendChild(b);p.btn=b;
});
function show(){
  PARTS.forEach((p,i)=>{const on=i===pick;p.lab.classList.toggle('on',on);p.dot.classList.toggle('on',on);p.line.classList.toggle('on',on);p.btn.classList.toggle('on',on);p.btn.setAttribute('aria-pressed',on);});
  info.innerHTML=pick<0?'番号のついた部位をえらぶと、吹くときの役わりが出るよ。':`<b>${PARTS[pick][0]}</b>　${PARTS[pick][3]}`;
}
const curve=pts=>{let d=`M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for(let i=0;i<pts.length-1;i++){const a=pts[i-1]||pts[i],b=pts[i],c=pts[i+1],e=pts[i+2]||c;d+=`C${[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6].map(v=>v.toFixed(1)).join(' ')} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;}return d;};
/* 空間の広さ：口（すきまの面積）＋のどの奥。奥ゆきは考えない、断面の面積の比 */
function area(){const q=ROOM.map(p=>warp(...p));let a=0;q.forEach((p,i)=>{const r=q[(i+1)%q.length];a+=p[0]*r[1]-r[0]*p[1];});return Math.abs(a/2);}
const A0=area();
function overlay(){
  room.setAttribute('d','M'+ROOM.map(p=>warp(...p).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z');
  stream.setAttribute('d',curve(FLOW.map(p=>warp(...p))));len=stream.getTotalLength();
  PARTS.forEach(p=>{const q=warp(...p[1]);p.dot.setAttribute('cx',q[0]);p.dot.setAttribute('cy',q[1]);p.line.setAttribute('x1',q[0]);p.line.setAttribute('y1',q[1]);p.line.setAttribute('x2',p[2][0]);p.line.setAttribute('y2',p[2][1]);});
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
let tongue='',t0=0,dirty=true,last=0,view='2d';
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
document.querySelectorAll('#mouthView button').forEach(b=>b.addEventListener('click',()=>{
  view=b.dataset.v;document.querySelectorAll('#mouthView button').forEach(x=>x.classList.toggle('on',x===b));stage.classList.toggle('is3d',view==='3d');dirty=true;
}));
function frame(now){
  requestAnimationFrame(frame);
  if(mode!=='mouth'||view!=='2d'){last=now;return;}
  const dt=Math.min(60,now-last);last=now;
  const k=calm?1:1-Math.exp(-dt/140);let mv=dirty;
  for(const a of['n','w']){const v=pose[a]+(goal[a]-pose[a])*k;if(Math.abs(v-pose[a])>.0004){pose[a]=v;mv=true;}else if(pose[a]!==goal[a]){pose[a]=goal[a];mv=true;}}
  let tu=0,ku=0;
  if(tongue){
    const c=((now-t0)%2000)/2000, hit=calm?1:ss(0,.1,c)*(1-ss(.42,.5,c));   // ふれて止める → はなす
    tongue==='tu'?tu=hit:ku=hit;
    $('mouthSay').textContent=hit>.9?(tongue==='tu'?'舌先がリードにふれて、息が止まる':'舌の奥が上あごにふれて、息が止まる'):(tongue==='tu'?'はなすと「トゥ」と音が出る':'はなすと「クゥ」と音が出る');
  }
  if(tu!==pose.tu||ku!==pose.ku){pose.tu=tu;pose.ku=ku;mv=true;}
  if(mv){draw();overlay();dirty=false;}
  placeArrows(dt);
}
new ResizeObserver(size).observe(stage);
/* 端末の都合で描画が切れても、もどったら作り直す */
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;cv.hidden=true;dirty=true;});
cv.addEventListener('webglcontextrestored',()=>{initGL();dirty=true;});
const ready=()=>{initGL();started=true;dirty=true;if(!gl)$('mouthStill').hidden=false;};
img.complete&&img.naturalWidth?ready():img.addEventListener('load',ready);
show();setOpen();requestAnimationFrame(frame);
})();
