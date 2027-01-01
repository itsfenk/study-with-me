(()=>{
 /* DECK layout: fixed command bar + two-column home + full-page menu overlay.
    Builds once, moves existing nodes into its structure while active, and
    restores the original DOM when another layout is selected. */
 if(typeof $==='undefined'||typeof el==='undefined')return;
 const body=document.body,main=document.querySelector('main');
 const AR={Timer:'التايمر',Tasks:'المهام',Review:'المراجعة',Sounds:'الأصوات',Rest:'الراحة',Scenes:'الخلفيات',Progress:'التقدم',Leaderboard:'الترتيب',Settings:'الإعدادات',Trophies:'الشارات'};
 const isAr=()=>S.uiLang==='ar';
 const L=n=>isAr()?(AR[n]||n):n;

 /* ---- command bar ---- */
 const bar=el('div',body);bar.id='deckBar';
 const brand=el('b',bar,isAr()?'غرفة الدراسة':'Study Room');brand.id='deckBrand';
 const nav=el('nav',bar);nav.id='deckNav';
 const pages=['Timer',...[...document.querySelectorAll('#side section')].map(s=>s.dataset.n).filter(n=>n&&n!=='Review')];
 const navBtns={};
 pages.forEach(n=>{const b=el('button',nav,L(n));b.dataset.deck=n;navBtns[n]=b;b.onclick=()=>openPage(n)});

 /* ---- home shell: stage + info column ---- */
 const home=el('div',main);home.id='deckHome';
 const stage=el('div',home);stage.id='deckStage';stage.className='deck-panel';
 el('p',stage,isAr()?'جلسة التركيز':'Focus session').className='deck-cap';
 const info=el('div',home);info.id='deckInfo';
 el('p',info,isAr()?'اليوم':'Today').className='deck-cap deck-cap-info';
 const todayCard=el('div',info);todayCard.id='deckToday';todayCard.className='deck-panel';
 const stats=el('div',todayCard);stats.id='deckStats';

 /* moved-node bookkeeping for clean restore */
 const moved=[];
 const move=(node,to)=>{if(node&&to){moved.push({node,p:node.parentNode,n:node.nextSibling});to.appendChild(node)}};
 const restore=()=>{while(moved.length){const m=moved.pop();try{m.n&&m.n.parentNode===m.p?m.p.insertBefore(m.node,m.n):m.p.appendChild(m.node)}catch(e){}}};

 const goRow=$('#go')?$('#go').closest('.row'):null;
 const hideBox=document.querySelector('#clock .hide');
 const subjIn=[...document.querySelectorAll('#clock input')].find(i=>i!==$('#intent'));

 const buildStats=()=>{
  const list=(S.sessions||[]).filter(x=>x&&x.d===day());
  const mins=Math.round(+S.log[day()]||0); /* includes manually added time */
  const goal=Math.max(10,+S.goal||120);
  const pct=Math.min(100,Math.round(mins/goal*100));
  stats.innerHTML='';
  const big=el('div',stats);big.className='deck-big';big.textContent=pct+'%';
  el('div',stats,isAr()?'تركيز اليوم: '+mins+' من '+goal+' دقيقة':'Focused today: '+mins+' of '+goal+' min').className='deck-stat';
  el('div',stats,isAr()?'الجلسات المنجزة: '+list.length:(list.length===1?'1 session today':list.length+' sessions today')).className='deck-stat';
  const g=el('div',stats);g.className='deck-gbar';const f=el('i',g);f.style.width=pct+'%';
 };

 const renderNav=()=>{
  brand.textContent=isAr()?'غرفة الدراسة':'Study Room';
  const caps=document.querySelectorAll('.deck-cap');
  if(caps[0])caps[0].textContent=isAr()?'جلسة التركيز':'Focus session';
  if(caps[1])caps[1].textContent=isAr()?'اليوم':'Today';
  pages.forEach(n=>{navBtns[n].textContent=L(n)});
 };

 const syncHead=()=>{
  const cur=document.querySelector('#side section.on');
  const h=$('#deckHead');if(h&&cur)h.textContent=L(cur.dataset.n||'');
  pages.forEach(n=>{navBtns[n]&&navBtns[n].classList.toggle('cur',!!(body.classList.contains('menu')&&cur&&cur.dataset.n===n))});
  // keep the classic #tabs strip in sync with the open section (index-mapped, like v1)
  const ss=[...document.querySelectorAll('#side section')],bs=[...document.querySelectorAll('#tabs button')];
  const idx=ss.indexOf(cur);
  bs.forEach((b,j)=>b.classList.toggle('on',j===idx&&j>-1));
 };

 const activate=()=>{
  if(active)return;active=true;
  move($('#intent'),stage);move(document.querySelector('#clock .sr-subj-chips'),stage);move($('#phase'),stage);move($('#dial'),stage);
  if(goRow)move(goRow,stage);if(hideBox)move(hideBox,stage);
  if(subjIn)move(subjIn,info);
  move($('#flame'),bar);move($('#modeBtn'),bar);
  $('#menu').style.display='none';pop.hidden=true;
  const side=document.querySelector('#side');
  if(!$('#deckHead')){el('p',side,'').id='deckHead'}
  if(!$('#deckClose')){const c=el('button',side,'×');c.id='deckClose';c.setAttribute('aria-label','Close');c.onclick=()=>closePage()}
  buildStats();renderNav();syncHead();
  sObs=new MutationObserver(syncHead);
  document.querySelectorAll('#side section').forEach(s=>sObs.observe(s,{attributes:true,attributeFilter:['class']}));
 };
 const deactivate=()=>{
  if(!active)return;active=false;
  if(sObs){sObs.disconnect();sObs=null}
  restore();
  const h=$('#deckHead'),c=$('#deckClose');h&&h.remove();c&&c.remove();
  $('#menu').style.display='';pop.hidden=true;
 };
 let active=false,sObs=null;

 after('openPage',()=>{if(active){syncHead();buildStats()}});
 after('closePage',()=>{if(active){syncHead();buildStats()}});
 after('stats',()=>{if(active)buildStats()});
 new MutationObserver(()=>{renderNav();if(active){buildStats();syncHead()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

 new MutationObserver(()=>{
  const on=body.dataset.ui==='deck';
  bar.hidden=!on;home.hidden=!on;
  if(on)activate();else deactivate();
 }).observe(body,{attributes:true,attributeFilter:['data-ui']});
 bar.hidden=home.hidden=body.dataset.ui!=='deck';
 if(!bar.hidden)activate();
})();
