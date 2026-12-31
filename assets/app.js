/* 吹奏楽部サポートアプリ 共通スクリプト
   ・上の帯、道具メニュー、前後ページのリンク
   ・「自分の楽器」を全ページで共有する（保存先 bg_inst。この端末の中だけ） */
(function(){
'use strict';
const GROUPS=[
  {name:'きほんを知る',art:'step1',items:[
    ['breath-guide.html','breath','呼吸と身体ガイド'],
    ['note-names.html','names','ドイツ音名ガイド'],
    ['fingering.html','fingering','運指表']]},
  {name:'楽譜をよむ',art:'step2',items:[
    ['flashcards.html','flash','音符読みカード'],
    ['rhythm-sequencer.html','sequencer','リズムシーケンサー'],
    ['rhythm-trainer.html','rhythm','リズムトレーニング'],
    ['recorder.html','recorder','録音モード']]},
  {name:'音を合わせる',art:'step3',items:[
    ['tuner-metronome.html','tuner','チューナー＆メトロノーム'],
    ['harmony-trainer.html','harmony','ハーモニートレーナー'],
    ['ensemble.html','ensemble','基礎合奏メニュー']]},
  {name:'部活を支える',art:'step4',items:[
    ['advisor.html','advisor','お悩み相談'],
    ['glossary.html','glossary','音楽用語辞典'],
    ['reference-library.html','library','参考音源ライブラリ'],
    ['event-calendar.html','calendar','本番カウントダウン']]}
];
const INSTS=[['fl','フルート'],['ob','オーボエ'],['cl','クラリネット'],['as','アルトサックス'],['ts','テナーサックス'],['bs','バリトンサックス'],
  ['tp','トランペット'],['hr','ホルン'],['tb','トロンボーン'],['eu','ユーフォニアム'],['tu','チューバ'],['cb','コントラバス'],['perc','パーカッション']];
const SAX=['as','ts','bs'];
const store={
  get(k){try{return localStorage.getItem(k);}catch(e){return null;}},
  set(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
};
/* 楽器の共有。ページごとの保存名（kg_inst など）はそのまま残し、開くときにそろえる */
const PAGE_KEYS={kg_inst:v=>v, dn_inst:v=>v==='perc'?null:v, fg_inst:v=>v==='perc'?null:SAX.includes(v)?'sx':v};
const valid=v=>INSTS.some(i=>i[0]===v);
function getInst(){
  let v=store.get('bg_inst');
  if(!valid(v)){v=[store.get('kg_inst'),store.get('dn_inst'),store.get('fg_inst')].map(x=>x==='sx'?'as':x).find(valid)||null;}
  return v;
}
function setInst(v){
  if(!valid(v))return;
  store.set('bg_inst',v);
  for(const k in PAGE_KEYS){const p=PAGE_KEYS[k](v);if(p)store.set(k,p);}
}
if(getInst())setInst(getInst());
const seen={};for(const k in PAGE_KEYS)seen[k]=store.get(k);
document.addEventListener('click',()=>{           // ページの中で楽器を選び直したら、共有のほうも合わせる
  for(const k in PAGE_KEYS){
    const v=store.get(k);
    if(v&&v!==seen[k]){
      const cur=getInst();
      setInst(v==='sx'?(SAX.includes(cur)?cur:'as'):v);
      for(const j in PAGE_KEYS)seen[j]=store.get(j);
      showInst();break;
    }
  }
});
const instName=()=>{const i=INSTS.find(x=>x[0]===getInst());return i?i[1]:'';};
function showInst(){document.querySelectorAll('[data-bg-inst]').forEach(e=>{e.textContent=instName()||'まだ選んでいない';});}
const ic=n=>`<svg class="bg-ic" aria-hidden="true"><use href="#ic-${n}"/></svg>`;
/* 選択肢の多い所は、選んだものだけの表示にたたむ（スマホと、高さの低い画面） */
document.addEventListener('DOMContentLoaded',()=>{
  [['instPick','ほかの楽器',!!getInst()],['keyPick','かえる',true],['cadKeyPick','かえる',true],['lvPick','かえる',true],['patPick','かえる',true]].forEach(([id,label,shut])=>{
    const p=document.getElementById(id);if(!p||!p.querySelector('.chip.on')&&shut||id==='lvPick'&&!document.getElementById('patPick'))return;   // 選択中のものが無い一覧（お手本の呼び出しなど）はたたまない
    if(id==='instPick'&&getInst()==='perc'&&!/打楽器|パーカッション/.test(p.querySelector('.chip.on')?.textContent||'')){
      /* 打楽器の人に、ほかの楽器を「自分の楽器」のように見せない */
      shut=false;const n=document.createElement('p');n.className='percNote';n.textContent='打楽器は、このページの対象外だよ。ほかの楽器を選ぶと、その楽器の内容が見られるよ。';p.before(n);
    }
    const b=document.createElement('button');b.type='button';b.className='instMore';
    const h=p.parentElement.querySelector('h3');
    const set=s=>{p.classList.toggle('instShut',s);b.textContent=s?label:'とじる';b.setAttribute('aria-expanded',!s);if(h)b.setAttribute('aria-label',h.textContent.trim()+'：'+b.textContent);};
    b.addEventListener('click',()=>set(!p.classList.contains('instShut')));
    p.addEventListener('click',e=>{if(e.target.closest('.chip'))set(true);});
    p.after(b);set(shut);
  });
  const lead=document.querySelector('.wrap>header .lead');
  if(lead&&lead.textContent.length>50){
    const b=document.createElement('button');b.type='button';b.className='leadMore';b.textContent='つづきを読む';lead.classList.add('leadShut');
    b.addEventListener('click',()=>{lead.classList.remove('leadShut');b.remove();});lead.after(b);
  }
  if(document.documentElement.scrollHeight>innerHeight*4){
    const b=document.createElement('button');b.type='button';b.className='bg-totop';b.textContent='上へもどる';b.hidden=true;
    b.addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
    let y0=scrollY;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-y0)>6){b.hidden=y<1200||y>y0;y0=y;}},{passive:true});document.body.appendChild(b);
  }
});
/* 名前のない入力欄に、見えている見出しと同じ名前を付ける（読み上げ用） */
document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('input,textarea,select').forEach(el=>{
  if(el.labels&&el.labels.length||el.getAttribute('aria-label')||el.type==='hidden')return;
  const l=el.parentElement.querySelector('label'), own=l&&[...l.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
  const name=own||el.placeholder||{evDate:'日付',slide:'上の音の高さ',bpm:'テンポ'}[el.id];
  if(name)el.setAttribute('aria-label',name);
}));
window.BG={GROUPS,INSTS,getInst,setInst,instName,ic,store};

const here=(location.pathname.split('/').pop()||'index.html');
const flat=GROUPS.flatMap(g=>g.items.map(i=>({g,href:i[0],icon:i[1],name:i[2]})));
const at=flat.findIndex(x=>x.href===here);

document.addEventListener('DOMContentLoaded',()=>{
  document.body.insertAdjacentHTML('afterbegin',window.BG_ICONS||'');
  const top=document.createElement('div');top.className='bg-top';
  top.innerHTML=`<div class="bg-top-in">
    ${at<0?'':`<a class="bg-home" href="index.html"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>ホーム</a>`}
    <span class="bg-sp"></span>
    <button type="button" class="bg-open" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>道具の一覧</button></div>`;
  document.body.prepend(top);
  const menu=document.createElement('dialog');menu.className='bg-menu';menu.setAttribute('aria-label','道具の一覧');
  menu.innerHTML=`<div class="bg-menu-head"><h2>道具の一覧</h2><button type="button" class="chip bg-close">とじる</button></div>
    <div class="bg-menu-cols">${GROUPS.map(g=>`<section><h3>${g.name}</h3><ul>${g.items.map(i=>
      `<li><a href="${i[0]}"${i[0]===here?' aria-current="page"':''}>${ic(i[1])}${i[2]}</a></li>`).join('')}</ul></section>`).join('')}</div>`;
  document.body.append(menu);
  top.querySelector('.bg-open').addEventListener('click',()=>menu.showModal());
  menu.addEventListener('click',e=>{if(e.target===menu||e.target.closest('.bg-close'))menu.close();});

  if(at>=0){
    const p=flat[at], head=document.querySelector('.wrap>header');
    const eb=head&&head.querySelector('.eyebrow');
    if(eb)eb.innerHTML=ic(p.icon)+`<span>${p.g.name}</span>`;
    if(head)head.insertAdjacentHTML('beforeend',`<img class="bg-art" src="assets/${p.g.art}.jpg" alt="">`);
    const f=document.querySelector('footer');
    if(f){
      const a=flat[(at+flat.length-1)%flat.length], b=flat[(at+1)%flat.length];
      f.insertAdjacentHTML('afterbegin',`<nav class="bg-next" aria-label="前後の道具">
        <a href="${a.href}">${ic(a.icon)}<span><small>前の道具</small>${a.name}</span></a>
        <a href="${b.href}"><span><small>次の道具</small>${b.name}</span>${ic(b.icon)}</a></nav>`);
    }
  }
  showInst();
});
})();
