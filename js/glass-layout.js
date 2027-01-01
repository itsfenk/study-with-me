/* ============================================================
   Study Room v12.17 — Glass STANDALONE Layout (body[data-ui="glass"])
   Floating frosted glass focus card + centered bottom pill dock.
   ============================================================ */
(()=>{
 if(typeof $==='undefined'||typeof el==='undefined')return;
 const body=document.body;
 const isAr=()=>S.uiLang==='ar';
 const L=(ar,en)=>isAr()?ar:en;

 const NAV_AR={
  Timer:'التايمر',Tasks:'المهام',Review:'المراجعة',Rest:'الراحة',
  Scenes:'الخلفيات',Progress:'التقدم',Leaderboard:'الترتيب',
  Trophies:'الشارات',Settings:'الإعدادات'
 };
 const ICONS={
  Timer:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  Tasks:'<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  Review:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  Rest:'<path d="M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v3M10 2v3"/>',
  Scenes:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  Progress:'<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
  Leaderboard:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  Trophies:'<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
  Settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09c-.658.003-1.25.396-1.51 1Z"/>'
 };

 const avSrc=()=>typeof window.srAvatarSrc==='function'?window.srAvatarSrc(S.avatar):'assets/avatars/m2.webp';
 const getCurSub=()=>{
  const inp=document.querySelector('input[list="subs"]');
  const v=(inp&&inp.value||'').trim();
  if(v)return v;
  if(typeof S.cur==='string'&&S.cur.trim())return S.cur.trim();
  if(typeof S.sub==='string'&&S.sub.trim())return S.sub.trim();
  return 'General';
 };

 const shell=el('div',body);shell.id='glass-shell';

 // Top status pill
 const top=el('div',shell);top.className='gl-top gl-glass';
 const brand=el('button',top);brand.type='button';brand.className='gl-brand';
 brand.innerHTML='<img src="icon.svg" alt="Study Room"><span>Study Room</span>';
 brand.onclick=()=>glNav('Timer');
 el('span',top).className='gl-sep';
 const subChip=el('button',top,'');subChip.type='button';subChip.className='gl-chip';subChip.style.cssText='border:none;background:transparent;padding:0;cursor:pointer;';subChip.onclick=()=>{if(typeof window.srOpenSubjectPicker==='function')window.srOpenSubjectPicker()};
 el('span',top).className='gl-sep';
 const stkChip=el('span',top,'');stkChip.className='gl-chip';

 // Home floating card
 const home=el('div',shell);home.id='glass-home';
 const card=el('section',home);card.className='gl-focus-card gl-glass';
 const phase=el('span',card,'');phase.className='gl-phase';
 const clk=el('div',card,'25:00');clk.className='gl-clock';
 const intent=el('input',card);intent.type='text';intent.className='gl-intent';
 intent.oninput=()=>{const real=$('#intent');if(real){real.value=intent.value;S.intent=intent.value;save()}};
 const acts=el('div',card);acts.className='gl-actions';
 const bGo=el('button',acts,'');bGo.type='button';bGo.className='gl-btn-main';
 bGo.onclick=()=>{const g=$('#go');if(g)g.click();setTimeout(syncLive,40)};
 const bSkip=el('button',acts,'');bSkip.type='button';bSkip.className='gl-btn-sec';
 bSkip.onclick=()=>{const sk=$('#skip');if(sk)sk.click();setTimeout(syncLive,40)};
 const bRst=el('button',acts,'');bRst.type='button';bRst.className='gl-btn-sec';
 bRst.onclick=()=>{const rs=$('#reset');if(rs)rs.click();setTimeout(syncLive,40)};

 // Goal pill
 const goalPill=el('div',home);goalPill.className='gl-goal-pill gl-glass';
 const gTrack=el('div',goalPill);gTrack.className='gl-goal-track';
 const gFill=el('div',gTrack);gFill.className='gl-goal-fill';
 const gLbl=el('span',goalPill,'0 / 120m');

 // Sub-page host
 const pageHost=el('div',shell);pageHost.id='glass-page-host';

 // Floating bottom dock
 const dock=el('nav',shell);dock.className='gl-dock gl-glass';
 const available=['Timer',...[...document.querySelectorAll('#side section')].map(s=>s.dataset.n).filter(Boolean)];
 const order=['Timer','Tasks','Review','Rest','Scenes','Progress','Leaderboard','Trophies','Settings'].filter(n=>available.includes(n));
 const navBtns={};
 order.forEach(n=>{
  const b=el('button',dock);b.type='button';b.className='gl-dock-btn';
  b.innerHTML=`<svg viewBox="0 0 24 24">${ICONS[n]||ICONS.Timer}</svg>`;
  b.onclick=()=>glNav(n);
  navBtns[n]=b;
 });
 el('span',dock).className='gl-dock-sep';
 const modeBtn=el('button',dock);modeBtn.type='button';modeBtn.className='gl-dock-btn';
 const syncMode=()=>{
  const isL=document.documentElement.dataset.mode==='light';
  modeBtn.innerHTML=isL
   ?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>'
   :'<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
 };
 modeBtn.onclick=()=>{
  const next=document.documentElement.dataset.mode==='light'?'dark':'light';
  S.mode=next;save();document.documentElement.dataset.mode=next;
  document.querySelectorAll('.opt-pills button[data-v="dark"],.opt-pills button[data-v="light"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===next));
  syncMode();
 };
 const avBtn=el('button',dock);avBtn.type='button';avBtn.className='gl-dock-av';
 const avImg=el('img',avBtn);avImg.alt='Avatar';
 avBtn.onclick=()=>{if(typeof window.srOpenAvatarPicker==='function')window.srOpenAvatarPicker()};

 const sideEl=$('#side');
 let active=false,curPage='Timer',tickIv=null;

 const mountSide=()=>{
  if(!sideEl||sideEl.parentNode===pageHost)return;
  pageHost.appendChild(sideEl);
 };
 const restoreSide=()=>restoreSidePanel(pageHost);
 const setNav=n=>{
  curPage=n||'Timer';
  Object.entries(navBtns).forEach(([k,b])=>{
   b.classList.toggle('cur',k===curPage);
   b.title=isAr()?(NAV_AR[k]||k):k;
  });
  shell.classList.toggle('gl-page-open',curPage!=='Timer');
  if(curPage==='Timer')renderAll();
 };
 function glNav(n){
  if(n==='Timer'){if(typeof closePage==='function')closePage();body.classList.remove('menu');setNav('Timer')}
  else{if(typeof openPage==='function')openPage(n);setNav(n)}
 }

 const syncLive=()=>{
  if(!active)return;
  clk.textContent=($('#time')?.textContent||'25:00').trim()||'25:00';
  const running=typeof run!=='undefined'&&run;
  const onBrk=typeof brk!=='undefined'&&brk;
  phase.textContent=onBrk?L('☕ استراحة','☕ Break'):(running?L('● جاري التركيز','● Focusing'):L('● جاهز','● Ready'));
  subChip.innerHTML=`<b>${escHtml(getCurSub())} ▾</b>`;
  const stk=typeof streak==='function'?streak(S.log):0;
  stkChip.textContent=`🔥 ${stk}${isAr()?' ي':'d'}`;
  bGo.textContent=$('#go')?.textContent?.trim()||(running?L('إيقاف','Pause'):L('ابدأ','Start'));
  bSkip.textContent=L('إنهاء المرحلة','End phase');
  bRst.textContent=L('إعادة','Reset');
  intent.placeholder=L('هتخلّص إيه دلوقتي؟','What will you finish now?');
  const real=$('#intent');
  if(real&&document.activeElement!==intent)intent.value=real.value||S.intent||'';
  const todayMin=Math.round(+(S.log&&S.log[day()])||0);
  const goal=Math.max(10,+S.goal||120);
  gFill.style.width=Math.min(100,Math.round(todayMin/goal*100))+'%';
  gLbl.textContent=`${todayMin} / ${goal}m`;
 };

 const renderAll=()=>{
  try{brand.querySelector('span').textContent=isAr()?'غرفة المذاكرة':'Study Room'}catch(e){}
  try{syncMode()}catch(e){}
  try{avImg.src=avSrc()}catch(e){}
  try{syncLive()}catch(e){}
 };

 const activate=()=>{
  if(active)return;active=true;
  mountSide();
  const openSec=document.querySelector('#side section.on');
  setNav(body.classList.contains('menu')&&openSec?openSec.dataset.n:'Timer');
  renderAll();
  tickIv=setInterval(syncLive,500);
 };
 const deactivate=()=>{
  if(!active)return;active=false;
  if(tickIv){clearInterval(tickIv);tickIv=null}
  restoreSide();
 };
 const checkMode=()=>{if(body.dataset.ui==='glass')activate();else deactivate()};

 new MutationObserver(checkMode).observe(body,{attributes:true,attributeFilter:['data-ui']});
 new MutationObserver(()=>{if(active)renderAll()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-mode','data-theme']});
 after('openPage',n=>{if(active)setNav(n)});
 after('closePage',()=>{if(active)setNav('Timer')});
 after('stats',()=>{if(active)syncLive()});
 after('draw',()=>{if(active)syncLive()});
 window.addEventListener('sr-avatar-change',()=>{if(active)avImg.src=avSrc()});
 document.addEventListener('click',e=>{
  if(active&&e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(renderAll,60);
 });
 window.addEventListener('sr-subject-change',()=>{if(active)syncLive()});
 checkMode();
})();
