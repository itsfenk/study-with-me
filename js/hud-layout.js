/* ============================================================
   Study Room v12.19 — HUD STANDALONE Layout (body[data-ui="hud"])
   Tactical monospace command center with Mode Toggle, live
   Contribution Heatmap (filling the timer panel void), and
   Play Credit Bank + Upcoming Tasks (filling telemetry void).
   ============================================================ */
(()=>{
 if(typeof $==='undefined'||typeof el==='undefined')return;
 const body=document.body;
 const isAr=()=>S.uiLang==='ar';
 const L=(ar,en)=>isAr()?ar:en;

 const NAV_AR={
  Timer:'الرئيسية',Tasks:'المهام',Review:'المراجعة',Rest:'الراحة',
  Scenes:'الثيمات',Progress:'التقدم',Leaderboard:'الترتيب',
  Trophies:'الشارات',Settings:'الإعدادات'
 };
 const avSrc=()=>typeof window.srAvatarSrc==='function'?window.srAvatarSrc(S.avatar):'assets/avatars/is_m1.webp';
 const getCurSub=()=>{
  const inp=document.querySelector('input[list="subs"]');
  const v=(inp&&inp.value||'').trim();
  if(v)return v;
  if(typeof S.cur==='string'&&S.cur.trim())return S.cur.trim();
  if(typeof S.sub==='string'&&S.sub.trim())return S.sub.trim();
  return 'General';
 };
 const fmtHrs=m=>{const h=m/60;return h>=10?Math.round(h)+'h':h.toFixed(1)+'h'};

 const shell=el('div',body);shell.id='hud-shell';

 // Top command bar
 const bar=el('header',shell);bar.className='hd-bar';
 const brand=el('button',bar);brand.type='button';brand.className='hd-brand';
 brand.innerHTML='<img src="icon.svg" alt="SR"><span>STUDY_HUD</span>';
 brand.onclick=()=>hdNav('Timer');

 const nav=el('nav',bar);nav.className='hd-nav';
 const available=['Timer',...[...document.querySelectorAll('#side section')].map(s=>s.dataset.n).filter(Boolean)];
 const order=['Timer','Tasks','Rest','Scenes','Progress','Leaderboard','Trophies','Settings'].filter(n=>available.includes(n)); /* Review archived */
 const navBtns={};
 order.forEach((n,i)=>{
  const b=el('button',nav,`0${i+1} ${n}`);b.type='button';
  b.onclick=()=>hdNav(n);
  navBtns[n]={b,i};
 });

 const acts=el('div',bar);acts.className='hd-acts';
 const modeBtn=el('button',acts);modeBtn.type='button';modeBtn.className='hd-btn-ico';
 const syncMode=()=>{
  const isL=document.documentElement.dataset.mode==='light';
  modeBtn.innerHTML=isL
   ?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2"/></svg>'
   :'<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
 };
 modeBtn.onclick=()=>{
  const next=document.documentElement.dataset.mode==='light'?'dark':'light';
  S.mode=next;save();document.documentElement.dataset.mode=next;
  document.querySelectorAll('.opt-pills button[data-v="dark"],.opt-pills button[data-v="light"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===next));
  syncMode();
 };
 const avTop=el('button',acts);avTop.type='button';avTop.className='hd-av';
 const avTopImg=el('img',avTop);avTopImg.alt='Avatar';
 avTop.onclick=()=>{if(typeof window.srOpenAvatarPicker==='function')window.srOpenAvatarPicker()};

 // Main area
 const mainCol=el('div',shell);mainCol.className='hd-main';
 const home=el('div',mainCol);home.id='hud-home';

 // Timer panel (pL)
 const pL=el('section',home);pL.className='hd-panel';
 const pLTop=el('div',pL);pLTop.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;';
 const tag=el('div',pLTop,'// STATUS: STANDBY');tag.className='hd-tag';
 if(window.srModes&&typeof window.srModes.createModePill==='function'){
  pLTop.appendChild(window.srModes.createModePill());
 }
 const clk=el('div',pL,'25:00');clk.className='hd-clock';
 const intent=el('input',pL);intent.type='text';intent.className='hd-intent';
 intent.oninput=()=>{const real=$('#intent');if(real){real.value=intent.value;S.intent=intent.value;save()}};
 const ctrls=el('div',pL);ctrls.className='hd-controls';
 const bGo=el('button',ctrls,'START');bGo.type='button';bGo.className='hd-cta';
 bGo.onclick=()=>{const g=$('#go');if(g)g.click();setTimeout(syncLive,40)};
 const bSkip=el('button',ctrls,'END_PHASE');bSkip.type='button';bSkip.className='hd-btn';
 bSkip.onclick=()=>{const sk=$('#skip');if(sk)sk.click();setTimeout(syncLive,40)};
 const bRst=el('button',ctrls,'RESET');bRst.type='button';bRst.className='hd-btn';
 bRst.onclick=()=>{const rs=$('#reset');if(rs)rs.click();setTimeout(syncLive,40)};

 const progRow=el('div',pL);progRow.style.marginTop='4px';
 const pLbl=el('small',progRow,'DAILY_PROGRESS');pLbl.className='hd-tag';
 const pTrack=el('div',progRow);pTrack.className='hd-bar-track';pTrack.style.marginTop='6px';
 const pFill=el('i',pTrack);

 // Contribution Heatmap fills the lower empty space in the HUD Timer panel!
 const hmHost=el('div',pL);hmHost.id='hud-heatmap-host';hmHost.style.marginTop='auto';
 if(window.srModes&&typeof window.srModes.mountHeatmap==='function'){
  window.srModes.mountHeatmap(hmHost,'year','all');
 }

 // Telemetry panel (pR)
 const pR=el('section',home);pR.className='hd-panel';
 el('div',pR,'// TELEMETRY').className='hd-tag';
 const tel=el('div',pR);tel.className='hd-telemetry';
 const s1=el('div',tel);s1.className='hd-stat';el('small',s1,'TODAY');const s1v=el('b',s1,'0m');
 const s2=el('div',tel);s2.className='hd-stat';el('small',s2,'STREAK');const s2v=el('b',s2,'0d');
 const s3=el('div',tel);s3.className='hd-stat';el('small',s3,'TOTAL');const s3v=el('b',s3,'0h');
 const s4=el('div',tel);s4.className='hd-stat';el('small',s4,'SUBJECT');const s4btn=el('button',s4,'General ▾');s4btn.type='button';
 s4btn.onclick=()=>{if(typeof window.srOpenSubjectPicker==='function')window.srOpenSubjectPicker()};

 const avBox=el('button',pR);avBox.type='button';avBox.className='hd-av-box';avBox.style.textAlign='start';
 const avImg=el('img',avBox);avImg.alt='Operator';
 const avTxt=el('div',avBox);const avName=el('b',avTxt,'OPERATOR');const avSub=el('small',avTxt,'Click to switch avatar');
 avBox.onclick=()=>{if(typeof window.srOpenAvatarPicker==='function')window.srOpenAvatarPicker()};

 // Extra telemetry cards filling the lower empty space in the HUD left/telemetry panel!
 const extraWrap=el('div',pR);extraWrap.className='sr-hud-side-extra';
 const bankCard=el('div',extraWrap);bankCard.className='sr-hud-mini-card';
 const tasksCard=el('div',extraWrap);tasksCard.className='sr-hud-mini-card';

 const syncExtras=()=>{
  // Play credit bank summary
  bankCard.textContent='';
  const bh=el('div',bankCard);bh.className='sr-hud-mini-row';
  el('span',bh,L('🎮 رصيد اللعب','🎮 PLAY_CREDIT')).style.cssText='font-weight:700;color:var(--hd-accent);font-size:10.5px;';
  const openRest=el('button',bh,L('إدارة ↗','Manage ↗'));openRest.type='button';
  openRest.style.cssText='border:none;background:transparent;color:var(--hd-mute);font-size:10.5px;cursor:pointer;padding:0;';
  openRest.onclick=()=>hdNav('Rest');
  if(window.srModes){
   const bk=window.srModes.calcBank();
   const r1=el('div',bankCard);r1.className='sr-hud-mini-row';
   el('small',r1,L(`مكتسب: ${bk.earned} د · مستخدم: ${bk.used} د`,`Earned: ${bk.earned}m · Used: ${bk.used}m`));
   el('b',r1,`${bk.left>=0?'+':''}${bk.left}m`);
   const barEl=el('div',bankCard);barEl.className='sr-bank-bar';barEl.style.height='6px';
   el('i',barEl).style.width=(bk.earned>0?Math.min(100,Math.round(Math.max(0,bk.used)/bk.earned*100)):0)+'%';
   const r2=el('div',bankCard);r2.className='sr-hud-mini-row';
   el('small',r2,L(`دين: ${fmtHrs(window.srModes.totalCatMin('deen'))} · هوايات: ${fmtHrs(window.srModes.totalCatMin('hobby'))}`,`Deen: ${fmtHrs(window.srModes.totalCatMin('deen'))} · Hobby: ${fmtHrs(window.srModes.totalCatMin('hobby'))}`));
  }

  // Top 3 upcoming tasks
  tasksCard.textContent='';
  const th=el('div',tasksCard);th.className='sr-hud-mini-row';
  el('span',th,L('المهام القادمة','NEXT_UP // TASKS')).style.cssText='font-weight:700;color:var(--hd-accent);font-size:10.5px;';
  const openT=el('button',th,L('الكل ↗','All ↗'));openT.type='button';
  openT.style.cssText='border:none;background:transparent;color:var(--hd-mute);font-size:10.5px;cursor:pointer;padding:0;';
  openT.onclick=()=>hdNav('Tasks');
  const openTasks=(Array.isArray(S.tasks)?S.tasks:[]).filter(t=>t&&!t.d).slice(0,4);
  if(!openTasks.length){
   const empty=el('div',tasksCard);empty.className='sr-hud-mini-row';
   el('small',empty,L('مفيش مهام مفتوحة دلوقتي ✨','No pending tasks right now ✨'));
  }else{
   openTasks.forEach(t=>{
    const row=el('div',tasksCard);row.className='sr-hud-mini-row';
    el('span',row,'▸ '+(t.n||'Task')).style.cssText='overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
   });
  }
 };

 // Sub-page host
 const pageHost=el('div',mainCol);pageHost.id='hud-page-host';
 const sideEl=$('#side');
 let active=false,curPage='Timer',tickIv=null;

 const mountSide=()=>{
  if(!sideEl||sideEl.parentNode===pageHost)return;
  pageHost.appendChild(sideEl);
 };
 const restoreSide=()=>restoreSidePanel(pageHost);
 const setNav=n=>{
  curPage=n||'Timer';
  Object.entries(navBtns).forEach(([k,{b,i}])=>{
   b.classList.toggle('cur',k===curPage);
   b.textContent=isAr()?`0${i+1} ${NAV_AR[k]||k}`:`0${i+1} ${k}`;
  });
  shell.classList.toggle('hd-page-open',curPage!=='Timer');
  if(curPage==='Timer')renderAll();
 };
 function hdNav(n){
  if(n==='Timer'){if(typeof closePage==='function')closePage();body.classList.remove('menu');setNav('Timer')}
  else{if(typeof openPage==='function')openPage(n);setNav(n)}
 }

 const syncLive=()=>{
  if(!active)return;
  clk.textContent=($('#time')?.textContent||'25:00').trim()||'25:00';
  const running=typeof run!=='undefined'&&run;
  const onBrk=typeof brk!=='undefined'&&brk;
  tag.textContent=onBrk?L('// الحالة: استراحة','// STATUS: BREAK'):(running?L('// الحالة: تركيز نشط','// STATUS: ACTIVE'):L('// الحالة: جاهز','// STATUS: STANDBY'));
  bGo.textContent=$('#go')?.textContent?.trim()||(running?L('إيقاف','PAUSE'):L('ابدأ','START'));
  bSkip.textContent=L('إنهاء','END_PHASE');
  bRst.textContent=L('إعادة','RESET');
  intent.placeholder=L('> اكتب هدف الجلسة...','> set session objective...');
  const real=$('#intent');
  if(real&&document.activeElement!==intent)intent.value=real.value||S.intent||'';
  const todayMin=Math.round(+(S.log&&S.log[day()])||0);
  const goal=Math.max(10,+S.goal||120);
  const pct=Math.min(100,Math.round(todayMin/goal*100));
  pLbl.textContent=L(`هدف اليوم // ${todayMin}/${goal} د (${pct}%)`,`DAILY_GOAL // ${todayMin}/${goal}m (${pct}%)`);
  pFill.style.width=pct+'%';
  s1v.textContent=`${todayMin}m`;
  s2v.textContent=`${typeof streak==='function'?streak(S.log):0}d`;
  const totalMin=(S.sub&&typeof S.sub==='object')?Object.values(S.sub).reduce((a,v)=>a+(+v||0),0):0;
  s3v.textContent=fmtHrs(totalMin);
  s4btn.textContent=`${getCurSub()} ▾`;
 };

 const syncAv=()=>{
  const src=avSrc();avTopImg.src=src;avImg.src=src;
  avName.textContent=(S.online&&S.online.name)||L('المستخدم','OPERATOR');
  avSub.textContent=L('اضغط لتغيير الشخصية','Click to change avatar');
 };
 const renderAll=()=>{
  try{syncMode()}catch(e){}
  try{syncAv()}catch(e){}
  try{syncLive()}catch(e){}
  try{syncExtras()}catch(e){}
  try{if(window.srModes)window.srModes.refreshAllHeatmaps()}catch(e){}
 };
 const activate=()=>{
  if(active)return;active=true;mountSide();
  const openSec=document.querySelector('#side section.on');
  setNav(body.classList.contains('menu')&&openSec?openSec.dataset.n:'Timer');
  renderAll();tickIv=setInterval(syncLive,500);
 };
 const deactivate=()=>{
  if(!active)return;active=false;
  if(tickIv){clearInterval(tickIv);tickIv=null}
  restoreSide();
 };
 const checkMode=()=>{if(body.dataset.ui==='hud')activate();else deactivate()};

 new MutationObserver(checkMode).observe(body,{attributes:true,attributeFilter:['data-ui']});
 new MutationObserver(()=>{if(active)renderAll()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-mode','data-theme']});
 after('openPage',n=>{if(active)setNav(n)});
 after('closePage',()=>{if(active)setNav('Timer')});
 after('stats',()=>{if(active){syncLive();syncExtras()}});
 after('lists',()=>{if(active)syncExtras()});
 after('draw',()=>{if(active)syncLive()});
 window.addEventListener('sr-avatar-change',()=>{if(active)syncAv()});
 window.addEventListener('sr-subject-change',()=>{if(active)syncLive()});
 window.addEventListener('sr-mode-change',()=>{if(active)syncExtras()});
 document.addEventListener('click',e=>{
  if(active&&e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(renderAll,60);
 });
 checkMode();
})();
