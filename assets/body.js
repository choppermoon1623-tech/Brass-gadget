/* 「肺と呼吸筋」「姿勢と通り道」の断面図。絵は lungs-front / lungs-side / posture の -section.webp。
   座標は元の絵（1448×1086）のピクセル。 */
(()=>{
const {lerp,clamp,ss,tab,el,mesh,parts,flow,calm}=Section, $=id=>document.getElementById(id), FRAME=[0,0,1448,1086];

/* ================= 肺と呼吸筋 ================= */
(()=>{
const stage=$('lungStage'); if(!stage)return;
let a=0;   // 吸った量 0〜1
/* 前から：中心 x=723。横隔膜の上面 DOME は中心からの距離で決まる */
const DOME=[[0,528],[90,536],[160,552],[220,590],[262,635],[292,690]], WIDE=[[90,0],[200,9],[400,24],[600,34],[760,32],[900,22],[1086,8]];
function front(x,y){
  const u=Math.abs(x-723),t=tab(DOME,u),d=a*(12+78*(1-ss(0,292,u)))*(u<292?1:1-ss(292,360,u));
  const dy=y<150?0:y<t?d*(y-150)/(t-150):y<t+115?d:d*Math.max(0,(1080-y)/(1080-t-115));
  const r=u<330?u/330:1-ss(330,560,u);
  return [x+Math.sign(x-723)*a*tab(WIDE,y)*r,y+dy];
}
/* 横から：左がお腹、右が背中 */
const DOME2=[[430,585],[460,540],[510,500],[560,484],[610,492],[660,517],[710,556],[760,605],[810,652],[826,670]], DOWN=[[436,0],[500,52],[560,78],[660,84],[740,66],[800,34],[832,0]];
const BELLY=[[120,0],[300,16],[500,26],[620,32],[760,42],[900,30],[1060,4]], BACK=[[120,0],[300,8],[560,16],[720,14],[900,4],[1086,0]];
function side(x,y){
  const t=tab(DOME2,x),d=a*tab(DOWN,x),dy=y<150?0:y<t?d*(y-150)/(t-150):y<t+14?d:d*Math.max(0,(985-y)/(985-t-14));
  const f=x<490?ss(230,400,x):1-clamp((x-490)/330,0,1), b=x>860?ss(860,960,x)*(1-ss(1050,1250,x)):0;
  return [x-a*tab(BELLY,y)*f+a*tab(BACK,y)*b,y+dy];
}
const V={
 front:{view:[71,0,1304,1086],warp:front,flows:[[[723,20],[723,150],[723,290]],[[712,308],[660,350],[600,410],[530,470]],[[734,308],[790,350],[850,410],[925,480]]],
  arrows:[[723,760,90],[392,520,180],[1054,520,0],[416,745,180],[1030,745,0]],
  parts:[
   ['気管',[735,110],[1190,70],'鼻や口から吸った息の通り道。胸のまん中で左右に分かれて、肺へ入るよ。'],
   ['肺',[930,330],[1262,300],'スポンジのような、やわらかいふくろ。肺そのものに筋肉はなく、まわりが広がると、つられてふくらむよ。'],
   ['ろっ間筋',[410,432],[190,400],'ろっ骨とろっ骨の間の筋肉。吸うとき、ろっ骨を持ち上げて、胸を横と前に広げるよ。'],
   ['横隔膜（おうかくまく）',[620,610],[190,610],'肺の下にある、ドーム形の筋肉の膜。縮むと下がって平らになり、肺に息が入る。吐くときは、ゆるんで上へもどるよ。'],
   ['わき腹の筋肉（腹斜筋・腹横筋）',[505,900],[222,785],'お腹をぐるっと囲む筋肉。吐くときに働いて、横隔膜がもどる速さを調節する。これが「お腹の支え」だよ。']]},
 side:{view:[63,0,1304,1086],warp:side,flows:[[[712,20],[712,110],[712,205]],[[700,225],[670,300],[610,400]],[[726,225],[755,320],[778,430],[782,530]]],
  arrows:[[620,560,90],[398,330,180],[385,740,180],[1060,590,0]],
  parts:[
   ['肺',[640,390],[205,250],'背中側は、お腹側より低い所まで肺がある。だから、背中が広がるように吸うと、たくさん入るよ。'],
   ['横隔膜（おうかくまく）',[700,548],[205,480],'吸うと下がって、お腹の中のものを下へおす。だから、お腹が前にふくらむ。お腹に空気が入るわけではないよ。'],
   ['お腹の筋肉（腹直筋など）',[458,810],[205,790],'吸うときはゆるんで、前へふくらむ。吐くときは、じわっと働いて息を支えるよ。'],
   ['背骨',[915,310],[1230,200],'体のまん中の柱。ろっ骨は、背骨とつながって動くよ。'],
   ['背中の筋肉',[985,560],[1230,470],'背すじを支える筋肉。背中や腰のまわりも、息を吸うとふくらむ。いすに座って前かがみで吸うと、感じやすいよ。']]}};
const svg=$('lungOver'),say=$('lungSay'),phase=$('lungPhase');
let cur='front',auto=!calm,t0=0,last=0,fl=[],ar=[],pt=null,up=true,air=true;
for(const k in V){const v=V[k],f=$('lung-'+k);v.box=f;v.m=mesh({stage,img:f.querySelector('img'),canvas:f.querySelector('canvas'),still:$('lungStill'),view:v.view,frame:FRAME,warp:v.warp});}
function pickView(k){
  cur=k;for(const n in V)V[n].box.hidden=n!==k;const v=V[k];v.m.dirty=true;
  svg.innerHTML='';svg.setAttribute('viewBox',v.view.join(' '));
  fl=v.flows.map(p=>flow(svg,p,2));
  ar=v.arrows.map(p=>el(svg,'path',{class:'bArrow',d:'M-34 -15 L6 -15 L6 -34 L42 0 L6 34 L6 15 L-34 15 Z'}));
  pt=parts({svg,labels:$('lungLabels'),chips:$('lungParts'),info:$('lungInfo'),view:v.view,list:v.parts,first:'番号のついた部位をえらぶと、息を吸うとき・吐くときの役わりが出るよ。'});
  document.querySelectorAll('#lungView button').forEach(b=>b.classList.toggle('on',b.dataset.v===k));
}
document.querySelectorAll('#lungView button').forEach(b=>b.addEventListener('click',()=>pickView(b.dataset.v)));
const inh=$('inh');
function setAuto(on){auto=on;t0=performance.now()-(a*1800);document.querySelectorAll('#lungToggle button').forEach(b=>b.classList.toggle('on',(b.dataset.auto==='1')===on));$('lungManual').classList.toggle('off',on);inh.disabled=on;if(!on){inh.value=Math.round(a*10);fill(inh);word();}}
const word=()=>$('vInh').textContent=inh.value<=3?'浅い':inh.value<=7?'ふつう':'深い';
document.querySelectorAll('#lungToggle button').forEach(b=>b.addEventListener('click',()=>setAuto(b.dataset.auto==='1')));
inh.addEventListener('input',word);
function frame(now){
  requestAnimationFrame(frame);
  if(mode!=='lungs'){last=now;return;}
  const dt=Math.min(60,now-last),v=V[cur],a0=a;last=now;let moving=true;
  if(auto){const c=(now-t0)%8600;   // すばやく吸って（1.8秒）、ゆっくり吐く（6秒）
    if(c<1800){a=ss(0,1800,c);up=true;}else if(c<2200){a=1;moving=false;}else if(c<8200){a=1-(c-2200)/6000;up=false;}else{a=0;moving=false;}
  }else{const g=inh.value/10;a=calm?g:a+(g-a)*(1-Math.exp(-dt/160));if(Math.abs(g-a)<.002)a=g;moving=Math.abs(a-a0)>.0006;if(moving)up=a>a0;}
  if(a!==a0||v.m.dirty){v.m.draw();fl.forEach(f=>f.set(v.m.warp));pt.place(v.m.warp);
    ar.forEach((e,i)=>{const p=v.arrows[i],q=v.m.warp(p[0],p[1]);e.setAttribute('transform',`translate(${q[0].toFixed(1)} ${q[1].toFixed(1)}) rotate(${p[2]+(up?0:180)})`);});}
  const still=!moving&&!calm;
  fl.forEach(f=>{f.move(moving&&!calm?dt*(up?.0011:.0003):0,{back:!up,scale:()=>.8});f.g.style.opacity=still?.25:1;});
  ar.forEach(e=>{e.style.opacity=still?.25:.95;e.classList.toggle('out',!up);});
  const st=still?(a>.5?'ためずに、すぐ吐きはじめる':'吐ききる前に、次の息'):up?'横隔膜が下がり、まわりが360°ふくらむ':'お腹まわりの筋肉で支えながら、ゆっくりもどす';
  const nm=still?(a>.5?'吸えた':'吐いた'):up?'吸う':'吐く';
  if(phase.textContent!==nm)phase.textContent=nm;if(!auto&&still){if(say.textContent!=='スライダーを動かすと、吸う・吐くの動きが見られるよ')say.textContent='スライダーを動かすと、吸う・吐くの動きが見られるよ';}else if(say.textContent!==st)say.textContent=st;
  $('lungFill').style.width=(18+a*82).toFixed(1)+'%';
}
$('lungAir').addEventListener('change',e=>svg.classList.toggle('noair',!e.target.checked));
pickView('front');if(calm)a=.6;setAuto(auto);requestAnimationFrame(frame);
})();

/* ================= 姿勢と通り道 ================= */
(()=>{
const stage=$('postStage'); if(!stage)return;
const VIEW=[44,-34,1304,1086], pos=$('pos'), svg=$('postOver');
let s=0,u=0;   // s：猫背 0〜1 ／ u：あご上げ 0〜1
/* 背骨の線（上から下へ）。この線に沿って上半身を曲げる */
const SP=[[-400,800],[330,800],[400,802],[500,832],[600,876],[700,902],[800,910],[950,886],[1086,862]];
/* 高さごとの傾き（度、＋が前かがみ） */
const LEAN=[[330,12],[400,23],[480,36],[560,34],[680,26],[820,16],[960,7],[1086,0]], CHIN=[[330,-24],[400,-13],[490,-4],[600,-2],[800,0]];
const level=(x,y)=>x<800?y+.5*(1-ss(500,860,y))*(x-800):y;   // あご・楽器は頭といっしょに動く
let C=[];const TOP=-520,STEP=6;
const ang=h=>(s*tab(LEAN,h)+u*tab(CHIN,h))*Math.PI/180;
function bones(){   // 腰から上へ、背骨を積み上げる
  C=[];let x=tab(SP,1086),y=1086,h=1086;C.push([x,y]);
  while(h>TOP){const t=ang(h-STEP/2),dx=tab(SP,h-STEP)-tab(SP,h),dy=-STEP,c=Math.cos(t),n=Math.sin(t);x+=dx*c+dy*n;y+=-dx*n+dy*c;h-=STEP;C.push([x,y]);}
}
/* のど〜気管の管。猫背では、まげたうえで細くする */
const TUBE=[[380,728],[450,722],[520,734],[600,757],[680,757]];
function warp(x,y){
  if(s&&y>400&&y<690){const d=x-tab(TUBE,y),k=.6*s*ss(400,470,y)*(1-ss(600,690,y)),w=26;if(Math.abs(d)<110)x-=Math.sign(d)*k*(Math.abs(d)<w?Math.abs(d):w*(110-Math.abs(d))/(110-w));}
  const h=clamp(level(x,y),TOP+STEP,1086),i=(1086-h)/STEP,j=Math.min(C.length-2,Math.floor(i)),f=i-j,cx=lerp(C[j][0],C[j+1][0],f),cy=lerp(C[j][1],C[j+1][1],f);
  const t=ang(h),c=Math.cos(t),n=Math.sin(t),dx=x-tab(SP,h),dy=y-h;
  return [cx+dx*c+dy*n,cy-dx*n+dy*c];
}
bones();
const m=mesh({stage,img:$('postImg'),canvas:$('postCanvas'),still:$('postStill'),view:VIEW,frame:FRAME,warp,nx:130,ny:100});
svg.setAttribute('viewBox',VIEW.join(' '));
const spine=el(svg,'path',{class:'pSpine'}), air=flow(svg,[[745,850],[765,770],[757,690],[756,610],[735,520],[722,450],[732,390],[722,335],[665,320],[605,335],[560,360],[490,388],[400,428]],9);
const pt=parts({svg,labels:$('postLabels'),chips:$('postParts'),info:$('postInfo'),view:VIEW,first:'番号のついた部位をえらぶと、姿勢とのつながりが出るよ。',list:[
  ['頭',[860,60],[1180,90],'大人だと5キロ前後ある、重い部分。背骨の真上にのせると、首や肩の力をぬいて支えられるよ。'],
  ['あご',[565,440],[190,700],'上げすぎても、引きすぎても、のどに力が入りやすい。床と平行くらいが目安。楽器のほうを、口の高さへ持ってこよう。'],
  ['首の骨（頸椎）',[812,430],[1180,250],'頭と背骨をつなぐ7つの骨。スマホを見るときのように前へたおれると、まわりの筋肉がつかれるよ。'],
  ['のど',[728,455],[1180,410],'頭が前に出ると、ここで息の道が折れやすい。首のうしろを長く保つと、広くあくよ。'],
  ['肺',[640,830],[190,818],'背中が丸まると、胸がつぶれて、広がる場所がせまくなる。胸をそらす必要はなくて、「ちぢめない」がコツ。'],
  ['背骨',[915,800],[1210,640],'もともと、ゆるいS字にカーブしている。ピンと固めずに、上へのびるイメージで。']]});
function read(){const v=+pos.value;return {s:v>2?(v-2)/8:0,u:v<2?(2-v)/2:0,v};}
function word(){
  const {v}=read();$('vPos').textContent=v<1?'あご上げすぎ':v<=3?'まっすぐ':v<=5?'やや前かがみ':'猫背';
  document.querySelectorAll('#posturePresets .chip').forEach(c=>c.classList.toggle('on',+c.dataset.pos===v));
  $('postSay').textContent=v<1?'息は通るけれど、のどや首の前がつっぱって力が入る':v<=3?'頭が背骨の上にのって、息の道が太く通る':v<=5?'少し前かがみ。のどが折れはじめているよ':'のどで息の道が折れて細くなり、胸もつぶれている';
  const g=v<1?['△','のどに力'] :v<=3?['◎','よく通る']:v<=5?['○','少しせまい']:['✕','通りにくい'];$('postGrade').textContent=g[0];$('postGradeT').textContent=g[1];
}
pos.addEventListener('input',word);
document.querySelectorAll('#posturePresets .chip').forEach(c=>c.addEventListener('click',()=>{pos.value=c.dataset.pos;fill(pos);word();}));
$('postAir').addEventListener('change',e=>svg.classList.toggle('noair',!e.target.checked));
let last=0;
function frame(now){
  requestAnimationFrame(frame);
  if(mode!=='posture'){last=now;return;}
  const dt=Math.min(60,now-last),g=read(),k=calm?1:1-Math.exp(-dt/170);last=now;let mv=m.dirty;
  const go=(p,q)=>{const r=Math.abs(q-p)<.001?q:p+(q-p)*k;if(r!==p)mv=true;return r;};
  s=go(s,g.s);u=go(u,g.u);
  if(mv){bones();m.draw();air.set(m.warp);pt.place(m.warp);
    spine.setAttribute('d',Section.curve([[806,350],[812,440],[845,530],[888,620],[910,720],[912,820],[896,930],[872,1040]].map(p=>m.warp(...p))));
    const bad=clamp(s*1.5,0,1);air.path.style.strokeWidth=lerp(26,9,bad);svg.style.setProperty('--air',bad<.5?`color-mix(in srgb,#f0c063 ${Math.round(bad*200)}%,#8fd6f2)`:`color-mix(in srgb,#e0572f ${Math.round(bad*200-100)}%,#f0c063)`);svg.classList.toggle('bad',s>.4);spine.classList.toggle('bad',s>.4||u>.55);}
  air.move(calm?0:dt*.00012*lerp(1.25,.35,s),{scale:()=>lerp(.95,.6,s)});
}
word();requestAnimationFrame(frame);
})();
})();
