/* 楽器の運指データと図（運指表・基礎合奏で共通）
   木管の運指は The Woodwind Fingering Guide（wfg.woodwind.org）の Basic 表と照合ずみ（2026-12-31）。
   m=楽譜の音（MIDI番号）、f=運指、a=替え指。
   t=楽譜の音−実音（半音、オクターブをのぞく）、o=実際はさらに何半音低く鳴るか、lo=スケールの主音を置く一番低い音。 */
const INST_DATA=(function(){
  const H=(id,label)=>({type:'hole',id,label});
  const K=(id,label,side)=>({type:'key',id,label,side:side||1});
  const G={type:'gap'};
  const L3=['L1','L2','L3'], R3=['R1','R2','R3'];
  /* 開放から半音ずつ下げる順の指 */
  const V=['0','2','1','12','23','13','123'];
  const seq=(start,fs,alt={},memo={})=>fs.map((f,i)=>{const m=start+i,o={m,f};
    if(alt[m]){o.a=alt[m][0];o.aLabel=alt[m][1];} if(memo[m])o.memo=memo[m]; return o;});
  const VAL=['123','13','23','12','1','2', '0','123','13','23','12','1','2','0','23','12','1','2','0','12','1','2','0','1','2','0','23','12','1','2','0'];

  /* ---- フルート ---- */
  const flLay=[K('T','親指',-1),K('TB','B♭レバー',-1),H('L1','左1'),H('L2','左2'),H('L3','左3'),K('Gis','G♯'),G,H('R1','右1'),H('R2','右2'),H('R3','右3'),K('Es','E♭'),K('Cis','C♯'),K('C','低C')];
  const FL={
    60:['T',...L3,...R3,'C'],61:['T',...L3,...R3,'Cis'],62:['T',...L3,...R3],63:['T',...L3,...R3,'Es'],
    64:['T',...L3,'R1','R2','Es'],65:['T',...L3,'R1','Es'],66:['T',...L3,'R3','Es'],67:['T',...L3,'Es'],68:['T',...L3,'Gis','Es'],
    69:['T','L1','L2','Es'],70:['T','L1','R1','Es'],71:['T','L1','Es'],72:['L1','Es'],73:['Es'],
    74:['T','L2','L3',...R3],75:['T','L2','L3',...R3,'Es']};
  const fl=[];
  for(let m=60;m<=84;m++){
    const o={m,f:FL[m]||FL[m-12]};
    if(m===60||m===61)o.memo='右小指を足のキーへ。力まず、ゆっくりした息で';
    if(m===74)o.memo='左の人差し指をあける。右小指のE♭キーもはなす';
    if(m===75)o.memo='左の人差し指をあける';
    if(m%12===6){o.a=['T',...L3,'R2','Es'];o.aLabel='ミとのトリル用';}
    if(m%12===10){o.a=['TB','L1','Es'];o.aLabel='親指B♭レバー';}
    fl.push(o);
  }
  /* ---- オーボエ ---- */
  const obLay=[K('Ok','オク1',-1),K('Ok2','オク2',-1),H('L1','左1'),H('L2','左2'),H('L3','左3'),K('Gis','G♯'),G,H('R1','右1'),H('R2','右2'),K('F','Fキー'),H('R3','右3'),K('Cis','C♯'),K('Es','E♭'),K('C','低C')];
  const OB={
    60:[...L3,...R3,'C'],61:[...L3,...R3,'Cis'],62:[...L3,...R3],63:[...L3,...R3,'Es'],64:[...L3,'R1','R2'],
    65:[...L3,'R1','R2','F'],66:[...L3,'R1'],67:[...L3],68:[...L3,'Gis'],69:['L1','L2'],70:['L1','L2','R1'],71:['L1'],72:['L1','R1'],
    73:['L1*','L2','L3',...R3,'Cis'],74:['L1*','L2','L3',...R3],75:['L1*','L2','L3',...R3,'Es']};
  const ob=[];
  for(let m=60;m<=84;m++){
    const o={m,f:m<=75?OB[m]:[...OB[m-12],m<=80?'Ok':'Ok2']};
    if(m>=73&&m<=75)o.memo='左1は半分あける（ハーフホール）';
    if(m===65||m===77){o.a=[...L3,'R1','R3',...(m===77?['Ok']:[])];o.aLabel='フォークF。右3を使う音の前後で';}
    ob.push(o);
  }
  /* ---- クラリネット ---- */
  const clLay=[K('Reg','レジスター',-1),H('T','親指(裏)'),K('sA','Aキー',-1),K('sG','G♯キー',-1),H('L1','左1'),H('L2','左2'),H('L3','左3'),K('Cis','C♯/G♯',-1),K('E','E/B',-1),K('Fis','F♯/C♯',-1),G,K('sEs','サイドE♭'),H('R1','右1'),H('R2','右2'),H('R3','右3'),K('Gis','A♭/E♭'),K('F','F/C')];
  const CL={
    52:['T',...L3,...R3,'E'],53:['T',...L3,...R3,'F'],54:['T',...L3,...R3,'Fis'],55:['T',...L3,...R3],56:['T',...L3,...R3,'Gis'],
    57:['T',...L3,'R1','R2'],58:['T',...L3,'R1'],59:['T',...L3,'R2'],60:['T',...L3],61:['T',...L3,'Cis'],62:['T','L1','L2'],63:['T','L1','L2','sEs'],
    64:['T','L1'],65:['T'],66:['L1'],67:[],68:['sG'],69:['sA'],70:['sA','Reg']};
  const cl=[];
  for(let m=52;m<=84;m++){
    const o={m,f:m<=70?CL[m]:[...CL[m-19],'Reg']};
    if(m===66)o.memo='親指ははなす';
    if(m===67)o.memo='なにも押さない（開放のソ）';
    if(m===63||m===82)o.memo='右手人差し指のつけ根で、横のキー（4つのうち一番下）を押す';
    if(m===71)o.memo='ここから上は「12度下の音の指＋レジスターキー」';
    cl.push(o);
  }
  /* ---- サックス ---- */
  const sxLay=[K('Ok','オク',-1),H('L1','左1'),H('L2','左2'),H('L3','左3'),K('Gis','G♯'),K('Cis','低C♯',-1),G,K('sB','サイドB♭'),H('R1','右1'),H('R2','右2'),H('R3','右3'),K('Es','E♭'),K('C','低C')];
  const SX={
    60:[...L3,...R3,'C'],61:[...L3,...R3,'Cis','C'],62:[...L3,...R3],63:[...L3,...R3,'Es'],64:[...L3,'R1','R2'],65:[...L3,'R1'],66:[...L3,'R2'],
    67:[...L3],68:[...L3,'Gis'],69:['L1','L2'],70:['L1','L2','sB'],71:['L1'],72:['L2'],73:[]};
  const sx=[];
  for(let m=60;m<=84;m++){
    const up=m>73, o={m,f:up?[...SX[m-12],'Ok']:SX[m]};
    if(m===73)o.memo='なにも押さない！';
    if(m%12===10){o.a=['L1','R1',...(up?['Ok']:[])];o.aLabel='「1＋1」。ファの前後で';}
    sx.push(o);
  }
  /* ---- トロンボーン ---- */
  const ps=[7,6,5,4,3,2, 1,7,6,5,4,3,2,1,5,4,3,2,1,4,3,2,1,3,2,1,3,2,3,2,1];
  const tb=ps.map((p,i)=>{const m=40+i,o={m,f:p},alt={53:6,60:6,61:5,62:4,66:5,67:4}[m];
    if(alt){o.a=alt;o.aLabel=alt+'ポジションでも出る';}
    if(m===66||m===67)o.memo='いつもの'+p+'ポジションより少し手前。耳で合わせよう';return o;});
  /* ---- コントラバス ---- */
  const cbn=[];
  [40,45,50,55].forEach((open,str)=>{
    const top=str===3?8:4;
    for(let p=0;p<=top;p++){
      const o={m:open+p,f:p?{str,pos:p,fin:p<3?p:4}:{str,fin:0}};
      if(p===4)o.memo='第1ポジションにうつって4の指';
      if(p>4)o.memo='さらに上のポジション。先生に位置を確かめてね';
      cbn.push(o);
    }
  });
  const A3={69:['3','3番だけ']}, B3={55:['3','3番だけ']}, C3={43:['3','3番だけ']};
  return [
    {id:'fl',name:'フルート',clef:'treble',kind:'wood',layout:flLay,t:0,o:0,lo:62,fam:'wood',notes:fl,
      note:'<b>フルート</b>（楽譜の音＝実音）：黒い丸＝押さえる。右小指のE♭キーは、レ以外のほとんどの音で押すよ。'},
    {id:'ob',name:'オーボエ',clef:'treble',kind:'wood',layout:obLay,t:0,o:0,lo:60,fam:'wood',notes:ob,
      note:'<b>オーボエ</b>（楽譜の音＝実音）：半分黒い丸＝ハーフホール。セミオートの楽器は、オク2のときもオク1を押したままでOK。'},
    {id:'cl',name:'クラリネット',clef:'treble',kind:'wood',layout:clLay,t:2,o:0,lo:52,fam:'wood',notes:cl,
      note:'<b>クラリネット</b>（B♭管）：親指は裏の穴。レジスターキーを足すと「12度上」になるのがクラリネットのひみつ。'},
    {id:'sx',name:'サックス（アルト・テナー・バリトン共通）',clef:'treble',kind:'wood',layout:sxLay,t:9,o:0,lo:60,fam:'wood',notes:sx,
      note:'<b>サックス</b>：運指はアルトもテナーもバリトンも同じ！ オクターブキー（親指）で上のオクターブになるよ。'},
    {id:'tp',name:'トランペット',clef:'treble',kind:'valve',valves:3,t:2,o:0,lo:55,fam:'brass',lip:60,notes:seq(54,VAL,A3),
      note:'<b>トランペット</b>（B♭管）：押すピストンの番号。黒い丸＝押す。'},
    {id:'hr',name:'ホルン（F管）',clef:'treble',kind:'valve',valves:3,t:7,o:0,lo:55,fam:'brass',lip:60,
      notes:seq(54,['2','0','23','12','1','2','0','12','1','2','0','1','2','0','23','12','1','2','0','12','1','2','0','1','2','0','23','12','1','2','0']),
      note:'<b>ホルン</b>（F管の指）：フルダブルのB♭側を使う場合は、先生に確かめてね。'},
    {id:'tb',name:'トロンボーン',clef:'bass',kind:'slide',t:0,o:0,lo:41,fam:'brass',lip:46,notes:tb,
      note:'<b>トロンボーン</b>（ヘ音記号・楽譜の音＝実音）：スライドポジション（1＝一番手前、7＝一番先）。'},
    {id:'eu',name:'ユーフォニアム',clef:'bass',kind:'valve',valves:3,t:0,o:0,lo:41,fam:'brass',lip:46,notes:seq(40,VAL,B3),
      note:'<b>ユーフォニアム</b>（ヘ音記号・楽譜の音＝実音）：3本ピストンの指。4番つきは、1・3の代わりに4を使えるよ。'},
    {id:'tu',name:'チューバ',clef:'bass',kind:'valve',valves:3,t:0,o:0,lo:31,fam:'brass',lip:34,notes:seq(28,VAL,C3),
      note:'<b>チューバ</b>（B♭管・ヘ音記号・楽譜の音＝実音）：3本ピストンの指。4番つきは、1・3の代わりに4を使えるよ。'},
    {id:'cb',name:'コントラバス',clef:'bass',kind:'string',t:0,o:12,lo:40,fam:'low',notes:cbn,
      note:'<b>コントラバス</b>：●＝押さえる場所（中の数字は指番号）、弦の上の○＝開放弦。実際の音は、楽譜より1オクターブ低く鳴るよ。'}
  ];
})();
/* ---- 運指の描画 ---- */
function valveSVG(f,scale,valves){
  const s=scale, n=valves||3;
  const W=(n*52+16)*s, H=96*s;
  let out=`<svg width="${W}" height="${H}" viewBox="0 0 ${W/s} ${H/s}">`;
  for(let i=1;i<=n;i++){
    const cx=34+(i-1)*52, on=f.includes(String(i));
    out+=`<circle cx="${cx}" cy="34" r="20" fill="${on?'#123540':'none'}" stroke="#123540" stroke-width="2.5"/>`;
    out+=`<text x="${cx}" y="41" text-anchor="middle" font-size="19" font-weight="700" font-family="var(--en)" fill="${on?'#fff':'#5a7174'}">${i}</text>`;
  }
  out+=`<text x="${(n*52+16)/2}" y="82" text-anchor="middle" font-size="15" font-weight="900" fill="#123540" font-family="var(--jp)">${f==='0'?'0（開放）':f.split('').join('・')}</text>`;
  return out+'</svg>';
}
function slideSVG(pos,scale){
  const s=scale;
  let out=`<svg width="${300*s}" height="${100*s}" viewBox="0 0 300 100">`;
  out+=`<text x="26" y="52" text-anchor="middle" font-size="40" font-weight="700" font-family="var(--en)" fill="#123540">${pos}</text>`;
  out+=`<line x1="60" y1="34" x2="270" y2="34" stroke="#c9d6da" stroke-width="7" stroke-linecap="round"/>`;
  out+=`<line x1="60" y1="54" x2="270" y2="54" stroke="#c9d6da" stroke-width="7" stroke-linecap="round"/>`;
  const ext=64+(pos-1)*32;
  out+=`<line x1="60" y1="34" x2="${ext}" y2="34" stroke="#123540" stroke-width="9" stroke-linecap="round"/>`;
  out+=`<line x1="60" y1="54" x2="${ext}" y2="54" stroke="#123540" stroke-width="9" stroke-linecap="round"/>`;
  out+=`<line x1="${ext}" y1="26" x2="${ext}" y2="62" stroke="#8f5f0e" stroke-width="5" stroke-linecap="round"/>`;
  for(let p=1;p<=7;p++){const x=64+(p-1)*32;
    out+=`<text x="${x}" y="80" text-anchor="middle" font-size="13" font-weight="700" font-family="var(--en)" fill="${p===pos?'#8f5f0e':'#5a7174'}">${p}</text>`;}
  out+=`<text x="150" y="16" text-anchor="middle" font-size="13" font-weight="700" fill="#4c6167" font-family="var(--jp)">スライドポジション</text>`;
  return out+'</svg>';
}
function woodSVG(inst,press,scale){
  const rows=inst.layout, s=scale;
  let y=16, items=[];
  rows.forEach(r=>{
    if(r.type==='gap'){y+=14;return;}
    items.push({...r,y:y+13});
    y+=r.type==='hole'?32:26;
  });
  const H=y+8, W=200;
  let out=`<svg width="${W*s}" height="${H*s}" viewBox="0 0 ${W} ${H}">`;
  const cx=96;
  items.forEach(it=>{
    const on=press.includes(it.id);
    if(it.type==='hole'){
      const half=press.includes(it.id+'*');
      const isOn=on||half;
      out+=`<circle cx="${cx}" cy="${it.y}" r="12.5" fill="${isOn?'#123540':'#fff'}" stroke="#123540" stroke-width="2.2"/>`;
      if(half)out+=`<path d="M${cx} ${it.y-12.5} A12.5 12.5 0 0 0 ${cx} ${it.y+12.5} Z" fill="#fff" stroke="#123540" stroke-width="1.5"/>`;
    }else{
      const kw=Math.max(38,it.label.length*11+12), kx=cx+(it.side||1)*(21+kw/2);
      out+=`<rect x="${kx-kw/2}" y="${it.y-10}" width="${kw}" height="20" rx="9" fill="${on?'#8f5f0e':'#fff'}" stroke="${on?'#8a5f16':'#5a7174'}" stroke-width="1.8"/>`;
      out+=`<text x="${kx}" y="${it.y+4}" text-anchor="middle" font-size="13" font-weight="700" fill="${on?'#fff':'#4c6167'}" font-family="var(--jp)">${it.label}</text>`;
    }
    if(it.type==='hole'&&it.label)out+=`<text x="${cx-24}" y="${it.y+4}" text-anchor="end" font-size="13" font-weight="700" fill="#5a7174" font-family="var(--jp)">${it.label}</text>`;
  });
  return out+'</svg>';
}
function stringSVG(fing,scale){
  const s=scale, W=170, H=210;
  const names=['E','A','D','G'];
  let out=`<svg width="${W*s}" height="${H*s}" viewBox="0 0 ${W} ${H}">`;
  out+=`<rect x="28" y="30" width="114" height="170" rx="8" fill="#2b2018"/>`;
  out+=`<rect x="24" y="24" width="122" height="9" rx="3" fill="#c9b28a"/>`;
  names.forEach((nm,i)=>{
    const x=44+i*28;
    out+=`<line x1="${x}" y1="30" x2="${x}" y2="200" stroke="#d8d3c5" stroke-width="${3-i*0.4}"/>`;
    out+=`<text x="${x}" y="16" text-anchor="middle" font-size="14" font-weight="700" font-family="var(--en)" fill="${fing.str===i?'#8f5f0e':'#4c6167'}">${nm}</text>`;
  });
  const x=44+fing.str*28;
  if(fing.fin===0){
    out+=`<circle cx="${x}" cy="9" r="5" fill="none" stroke="#8f5f0e" stroke-width="2.4"/>`;
  }else{
    const y=44+fing.pos*18;
    out+=`<circle cx="${x}" cy="${y}" r="11" fill="#8f5f0e"/>`;
    out+=`<text x="${x}" y="${y+5}" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" font-family="var(--en)">${fing.fin}</text>`;
  }
  return out+'</svg>';
}
function fingSVG(inst,fing,scale){
  if(inst.kind==='valve')return valveSVG(fing,scale,inst.valves);
  if(inst.kind==='slide')return slideSVG(fing,scale);
  if(inst.kind==='wood')return woodSVG(inst,fing,scale);
  if(inst.kind==='string')return stringSVG(fing,scale);
  return '';
}
