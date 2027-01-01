(()=>{
 /* Appearance -> Layout version selector: Modern vs v1 (Classic) */
 const apCard=[...st.querySelectorAll('.card')].find(c=>c.querySelector('h3')?.textContent=='Appearance');
 if(apCard){
  const lbl=el('p',apCard,'Layout');lbl.style.marginTop='10px';
  const uiRow=el('div',apCard);uiRow.className='opt-pills';
  const applyUI=()=>{
   if(S.ui==='paper')S.ui='deck';if(S.ui==='academy')S.ui='v3'; /* Paper was replaced by Deck */
   const mode=(S.ui==='v1'||S.ui==='v3'||S.ui==='deck'||S.ui==='cozy'||S.ui==='luxe'||S.ui==='glass'||S.ui==='hud')?S.ui:'modern';
   document.body.dataset.ui=mode;
   uiRow.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===mode));
   const mSpan=$('#menu span');if(mSpan)mSpan.textContent='Menu';
   if(mode==='v1'){
    pop.hidden=true;
    // ensure one section is active when opening the classic drawer
    const ss=[...document.querySelectorAll('#side section')],bs=[...document.querySelectorAll('#tabs button')];
    const idx=Math.max(0,ss.findIndex(s=>s.classList.contains('on')));
    ss.forEach((s,j)=>s.classList.toggle('on',j===idx));
    bs.forEach((b,j)=>b.classList.toggle('on',j===idx));
   }
  };
  [['modern','Modern'],['v1','v1 (Classic)'],['v3','v3 (Studio)'],['deck','Deck'],['cozy','Cozy Hub'],['luxe','Luxe'],['glass','Glass'],['hud','HUD']].forEach(([v,l])=>{
   const b=el('button',uiRow,l);b.dataset.v=v;
   b.onclick=()=>{S.ui=v;save();applyUI()};
  });
  applyUI();
 }

 /* Ensure classic #tabs buttons switch ALL sections (including Settings & Progress & Leaderboard) */
 const tabsEl=$('#tabs');
 if(tabsEl){
  tabsEl.addEventListener('click',e=>{
   const btn=e.target.closest('button');if(!btn)return;
   const bs=[...tabsEl.querySelectorAll('button')],ss=[...document.querySelectorAll('#side section')];
   const i=bs.indexOf(btn);if(i<0)return;
   ss.forEach((s,j)=>s.classList.toggle('on',j===i));
   bs.forEach((b,j)=>b.classList.toggle('on',j===i));
   if(ss[i]?.dataset.n==='Leaderboard')rank();
   if(ss[i]?.dataset.n==='Progress')setTimeout(gardenR,0);
  });
 }

 /* Menu button: direct drawer toggle in v1, popover menu in Modern */
 const prevMenuClick=$('#menu').onclick;
 $('#menu').onclick=e=>{
  if(document.body.dataset.ui==='v1'){
   e.stopPropagation();pop.hidden=true;
   document.body.classList.toggle('menu');$('#menu').blur();
   if(document.body.classList.contains('menu')){
    const cur=document.querySelector('#side section.on');
    if(cur?.dataset.n==='Leaderboard')rank();
    if(cur?.dataset.n==='Progress')setTimeout(gardenR,0);
   }
   return;
  }
  prevMenuClick&&prevMenuClick(e);
 };

 /* In v1, keep Escape closing the classic drawer cleanly */
 addEventListener('keydown',e=>{
  if(e.code==='Escape'&&document.body.dataset.ui==='v1'&&document.body.classList.contains('menu'))closePage();
 });
})();
