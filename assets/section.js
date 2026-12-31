/* 断面イラストを網目状に分けて動かす共通部品（口・肺・姿勢の図で使う）。
   座標は元の絵（1448×1086 など）のピクセル。view は画面に出す範囲 [x,y,幅,高さ]。 */
window.Section=(()=>{
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), ss=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
/* [位置,値] の表を、間をなめらかにつないで読む */
const tab=(t,x)=>{if(x<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(x<=t[i][0]){const[a,p]=t[i-1],[b,q]=t[i];return lerp(p,q,(x-a)/(b-a));}return t[t.length-1][1];};
const curve=p=>{let d=`M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;d+=`C${[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6].map(v=>v.toFixed(1)).join(' ')} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;}return d;};
const NS='http://www.w3.org/2000/svg', el=(p,n,a={})=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e;};

/* 絵：stage の中の img と canvas を使う。frame は img がおおう範囲（元の絵の座標） */
function mesh({stage,img,canvas,still,view,frame,warp,nx=116,ny=92,rows}){
  if(rows)ny=rows.length-1;   // rows：横の区切り線を自分で決めるとき（元の絵の y）
  const m={ok:false,started:false}; let gl=null,buf,pos,rest,count;
  const fail=()=>{gl=null;m.ok=false;canvas.hidden=true;};
  img.style.left=(frame[0]-view[0])/view[2]*100+'%';img.style.top=(frame[1]-view[1])/view[3]*100+'%';
  img.style.width=frame[2]/view[2]*100+'%';img.style.height=frame[3]/view[3]*100+'%';
  function init(){
    try{
      gl=canvas.getContext('webgl',{alpha:false,antialias:true}); if(!gl)return fail();
      const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;}, pr=gl.createProgram();
      gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;attribute vec2 u;varying vec2 v;void main(){v=u;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}'));
      gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}'));
      gl.linkProgram(pr);gl.useProgram(pr);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
      for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      gl.clearColor(.992,.98,.957,1);
      rest=[];const uv=[],ix=[];
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const y=rows?rows[j]:frame[1]+frame[3]*j/ny;uv.push(i/nx,(y-frame[1])/frame[3]);rest.push([frame[0]+frame[2]*i/nx,y]);}
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,b,a+1,a+1,b,b+1);}
      pos=new Float32Array(rest.length*2);count=ix.length;
      const at=(n,b)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);const l=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);};
      const ub=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ub);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(uv),gl.STATIC_DRAW);at('u',ub);
      buf=gl.createBuffer();at('p',buf);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
      canvas.hidden=false;m.ok=true;m.size();
    }catch(e){fail();}
  }
  m.size=()=>{if(!gl)return;const r=stage.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width)return;
    canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);gl.viewport(0,0,canvas.width,canvas.height);m.dirty=true;};
  m.warp=(x,y)=>m.started&&!m.ok?[x,y]:warp(x,y);   // 絵を動かせない環境では、重ねる図も動かさない
  m.draw=()=>{m.dirty=false;if(!gl)return;
    for(let i=0;i<rest.length;i++){const q=warp(rest[i][0],rest[i][1]);pos[i*2]=(q[0]-view[0])/view[2];pos[i*2+1]=(q[1]-view[1])/view[3];}
    gl.clear(gl.COLOR_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail();m.dirty=true;});
  canvas.addEventListener('webglcontextrestored',()=>{init();m.dirty=true;});
  new ResizeObserver(m.size).observe(stage);
  /* 絵の読みこみに失敗したら、間をあけて読み直す（混んだ回線への備え） */
  const src=img.getAttribute('src');let tries=0;
  const retry=()=>{if(tries<4)setTimeout(()=>{img.src=src+'?r='+tries;},400*2**tries++);
    else if(still){still.textContent='絵を読みこめなかったよ。電波のよいところで、ページを開き直してみてね。';still.hidden=false;}};
  img.addEventListener('error',retry);
  const ready=()=>{init();m.started=true;m.dirty=true;if(!m.ok&&still)still.hidden=false;};
  if(img.complete&&img.naturalWidth)ready();else{img.addEventListener('load',ready,{once:true});if(img.complete)retry();}
  m.dirty=true;return m;
}

/* 部位の名札：図の上の番号と、下のえらぶボタン。parts=[名前,図の位置,名札の位置,説明] */
function parts({svg,labels,chips,info,view,list,first}){
  const leads=el(svg,'g',{class:'mLeads'});let pick=-1;labels.innerHTML='';chips.innerHTML='';
  const ps=list.map((p,i)=>{
    const short=p[0].split('（')[0],o={a:p[1],b:p[2],line:el(leads,'line'),dot:el(leads,'circle',{r:8})};
    o.lab=document.createElement('span');o.lab.className='mLab';o.lab.innerHTML=`<i>${i+1}</i><em>${short}</em>`;
    o.lab.style.left=(p[2][0]-view[0])/view[2]*100+'%';o.lab.style.top=(p[2][1]-view[1])/view[3]*100+'%';labels.appendChild(o.lab);
    o.btn=document.createElement('button');o.btn.type='button';o.btn.className='chip';o.btn.innerHTML=`<i>${i+1}</i>${short}`;
    o.btn.addEventListener('click',()=>{pick=pick===i?-1:i;show();});chips.appendChild(o.btn);return o;
  });
  function show(){
    ps.forEach((o,i)=>{const on=i===pick;[o.lab,o.dot,o.line,o.btn].forEach(e=>e.classList.toggle('on',on));o.btn.setAttribute('aria-pressed',on);});
    info.innerHTML=pick<0?first:`<b>${list[pick][0]}</b>　${list[pick][3]}`;
  }
  show();
  return {place(warp){ps.forEach(o=>{const q=warp(...o.a);o.dot.setAttribute('cx',q[0]);o.dot.setAttribute('cy',q[1]);
    o.line.setAttribute('x1',q[0]);o.line.setAttribute('y1',q[1]);o.line.setAttribute('x2',o.b[0]);o.line.setAttribute('y2',o.b[1]);});},remove(){leads.remove();}};
}

/* 息の流れ：道すじの上を矢印が進む */
function flow(svg,pts,n){
  const g=el(svg,'g',{class:'mFlow'}),path=el(g,'path',{class:'mStream'}),ar=[...Array(n)].map(()=>el(g,'path',{class:'mArrow',d:'M-20 -18 L18 0 L-20 18 L-9 0 Z'}));
  let run=ar.map((_,i)=>(i+.5)/n),len=1;
  return {g,path,set(warp){path.setAttribute('d',curve(pts.map(p=>warp(...p))));len=path.getTotalLength();},
    /* step：進む量。スピードは speed(x,y)、大きさは scale(x,y) で場所ごとに変えられる。back で逆向き */
    move(step,{speed=()=>1,scale=()=>1,back=false}={}){
      run=run.map((t,i)=>{
        const a=path.getPointAtLength(t*len),b=path.getPointAtLength(Math.min(len,t*len+6)),c=t*len+6>len?path.getPointAtLength(len-6):null;
        const an=c?Math.atan2(a.y-c.y,a.x-c.x):Math.atan2(b.y-a.y,b.x-a.x);
        ar[i].setAttribute('transform',`translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${(an*57.3+(back?180:0)).toFixed(1)}) scale(${scale(a.x,a.y).toFixed(2)})`);
        ar[i].style.opacity=clamp(Math.min(t*12,(1-t)*9),0,1);
        return (t+(back?-1:1)*step*speed(a.x,a.y)+1)%1;
      });}};
}
return {lerp,clamp,ss,tab,curve,el,mesh,parts,flow,calm:matchMedia('(prefers-reduced-motion: reduce)').matches};
})();
