/* ============================================================
   Study Room v12.5 — Cozy Hub STANDALONE Layout (body[data-ui="cozy"])
   Builds its own clean 3-column shell (Left Icon Rail | Hub / Native #side | Right Avatar Rail).
   Moves the real #side element ONLY while data-ui="cozy", and cleanly restores it on switch.
   Zero interference with Modern, v1 (Classic), v3 (Studio), or Deck.
   ============================================================ */
(()=>{
 if(typeof $==='undefined'||typeof el==='undefined')return;
 const body=document.body;
 const isAr=()=>S.uiLang==='ar';
 const L=(ar,en)=>isAr()?ar:en;

 const AVATARS=[
  {id:'m1',src:'assets/avatars/m1.webp',label:'Scholar I',arLabel:'باحث ١'},
  {id:'m2',src:'assets/avatars/m2.webp',label:'Scholar II',arLabel:'باحث ٢'},
  {id:'f1',src:'assets/avatars/f1.webp',label:'Scholar III',arLabel:'باحثة ١'},
  {id:'f2',src:'assets/avatars/f2.webp',label:'Scholar IV',arLabel:'باحثة ٢'}
 ];
 const NAV_AR={
  Timer:'الرئيسية',Tasks:'المهام',Review:'المراجعة',Sounds:'الأصوات',
  Rest:'الراحة',Scenes:'الخلفيات',Progress:'التقدم',Leaderboard:'الترتيب',
  Trophies:'الشارات',Settings:'الإعدادات'
 };
 const ICONS={
  Timer:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  Tasks:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  Review:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  Sounds:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  Rest:'<path d="M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v3M10 2v3M14 2v3"/>',
  Scenes:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  Progress:'<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
  Leaderboard:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  Trophies:'<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
  Settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09c-.658.003-1.25.396-1.51 1Z"/>'
 };

 const curAvatar=()=>{
  if(typeof window.srCurAvatar==='function')return window.srCurAvatar();
  const found=AVATARS.find(a=>a.id===S.avatar);
  return found||AVATARS[1];
 };

 /* ---- Build #cozy-shell DOM once ---- */
 const shell=el('div',body);shell.id='cozy-shell';

 // 1. Left Icon Rail
 const rail=el('aside',shell);rail.className='cz-rail';
 const brand=el('button',rail);brand.className='cz-brand';brand.type='button';brand.title='Study Room';brand.innerHTML='<img src="icon.svg" alt="Study Room">';
 brand.onclick=()=>cozyNav('Timer');

 const navList=el('nav',rail);navList.className='cz-nav-list';
 const available=['Timer',...[...document.querySelectorAll('#side section')].map(s=>s.dataset.n).filter(Boolean)];
 const navOrder=['Timer','Tasks','Sounds','Rest','Scenes','Progress','Leaderboard','Trophies','Settings']
  .filter(n=>available.includes(n));
 const navBtns={};
 navOrder.forEach(n=>{
  const b=el('button',navList);b.type='button';b.className='cz-nav-btn';b.dataset.czPage=n;
  b.innerHTML=`<svg viewBox="0 0 24 24">${ICONS[n]||ICONS.Tasks}</svg>`;
  b.onclick=()=>cozyNav(n);
  navBtns[n]=b;
 });

 const addBtn=el('button',rail);addBtn.type='button';addBtn.className='cz-add-btn';addBtn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
 addBtn.onclick=()=>{
  cozyNav('Tasks');
  setTimeout(()=>{const inp=document.querySelector('#tf input');if(inp)inp.focus()},120);
 };

 // 2. Center Main Workspace
 const mainCol=el('div',shell);mainCol.className='cz-main';

 // Top bar
 const topBar=el('header',mainCol);topBar.className='cz-top';
 const greet=el('div',topBar);greet.className='cz-greet';
 const searchWrap=el('div',topBar);searchWrap.className='cz-search';
 searchWrap.innerHTML='<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
 const searchIn=el('input',searchWrap);searchIn.type='search';
 searchIn.onkeydown=e=>{
  if(e.key==='Enter'){
   const q=searchIn.value.trim();if(!q)return;
   cozyNav('Tasks');
   setTimeout(()=>{const tf=document.querySelector('#tf input');if(tf){tf.value=q;tf.focus()}},120);
  }
 };
 const topActs=el('div',topBar);topActs.className='cz-top-acts';
 const modePill=el('button',topActs);modePill.type='button';modePill.className='cz-icon-pill';
 modePill.onclick=()=>{
  const next=document.documentElement.dataset.mode==='light'?'dark':'light';
  S.mode=next;save();document.documentElement.dataset.mode=next;
  document.querySelectorAll('.opt-pills button[data-v="dark"],.opt-pills button[data-v="light"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===next));
  syncModeIco();
 };
 const syncModeIco=()=>{
  const isL=document.documentElement.dataset.mode==='light';
  modePill.innerHTML=isL
   ?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>'
   :'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
 };
 const scenesPill=el('button',topActs);scenesPill.type='button';scenesPill.className='cz-icon-pill';scenesPill.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".9"/><circle cx="17.5" cy="10.5" r=".9"/><circle cx="8.5" cy="7.5" r=".9"/><circle cx="6.5" cy="12.5" r=".9"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.12-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.55C21.97 6.01 17.46 2 12 2z"/></svg>';
 scenesPill.onclick=()=>cozyNav('Scenes');

 // Home Bento (#cozy-home)
 const home=el('div',mainCol);home.id='cozy-home';

 // Row 1 Left: Hero Timer Card
 const hero=el('section',home);hero.className='cz-hero';
 const heroL=el('div',hero);heroL.className='cz-hero-left';
 const badges=el('div',heroL);badges.className='cz-hero-badges';
 const bPhase=el('span',badges,'');bPhase.className='cz-badge';
 const bSub=el('span',badges,'');bSub.className='cz-badge mute';bSub.style.cursor='pointer';bSub.title=isAr()?'اضغط لتغيير المادة':'Click to change subject';bSub.onclick=e=>{e.stopPropagation();if(typeof window.srOpenSubjectPicker==='function')window.srOpenSubjectPicker();};
 const bStreak=el('span',badges,'');bStreak.className='cz-badge mute';
 const heroClk=el('div',heroL,'25:00');heroClk.className='cz-hero-clock';
 const heroIntent=el('input',heroL);heroIntent.type='text';heroIntent.className='cz-hero-intent';
 heroIntent.oninput=()=>{const real=$('#intent');if(real){real.value=heroIntent.value;S.intent=heroIntent.value;save()}};
 const heroActs=el('div',heroL);heroActs.className='cz-hero-actions';
 const btnGo=el('button',heroActs,'');btnGo.type='button';btnGo.className='cz-btn-primary';
 btnGo.onclick=()=>{const g=$('#go');if(g)g.click();setTimeout(syncLive,40)};
 const btnSkip=el('button',heroActs,'');btnSkip.type='button';btnSkip.className='cz-btn-ghost';
 btnSkip.onclick=()=>{const sk=$('#skip');if(sk)sk.click();setTimeout(syncLive,40)};
 const btnRst=el('button',heroActs,'');btnRst.type='button';btnRst.className='cz-btn-ghost';
 btnRst.onclick=()=>{const rs=$('#reset');if(rs)rs.click();setTimeout(syncLive,40)};

 const heroArt=el('div',hero);heroArt.className='cz-hero-art';
 const heroImg=el('img',heroArt);heroImg.alt='Scholar avatar';
 heroImg.onclick=()=>{
  if(typeof window.srOpenAvatarPicker==='function')window.srOpenAvatarPicker();
 };

 // Row 1 Right: Subjects Stack
 const subCol=el('div',home);subCol.className='cz-subjects-col';

 // Row 2 Left: Camps & Tournaments + Current Session bar
 const botLeft=el('div',home);botLeft.className='cz-bottom-left';
 const campSec=el('div',botLeft);
 const campHead=el('div',campSec);campHead.className='cz-sec-head';
 const campTitle=el('h3',campHead,'');
 const campSee=el('button',campHead,'');campSee.type='button';campSee.onclick=()=>cozyNav('Leaderboard');
 const campsGrid=el('div',campSec);campsGrid.className='cz-camps-grid';

 const sessSec=el('div',botLeft);
 const sessHead=el('div',sessSec);sessHead.className='cz-sec-head';
 const sessTitle=el('h3',sessHead,'');
 const sessBar=el('div',sessSec);sessBar.className='cz-session-bar';
 const sessIco=el('div',sessBar,'📘');sessIco.className='cz-sess-ico';
 const sessMid=el('div',sessBar);sessMid.className='cz-sess-mid';
 const sessRow=el('div',sessMid);sessRow.className='cz-sess-row';
 const sessName=el('b',sessRow,'General');
 const sessMeta=el('span',sessRow,'0m / 25m');
 const pTrack=el('div',sessMid);pTrack.className='cz-prog-track';
 const pFill=el('div',pTrack);pFill.className='cz-prog-fill';
 const sessActs=el('div',sessBar);sessActs.className='cz-sess-acts';
 const sessRst=el('button',sessActs,'↺');sessRst.type='button';sessRst.className='cz-round-btn';
 sessRst.onclick=()=>{const rs=$('#reset');if(rs)rs.click();setTimeout(syncLive,40)};
 const sessPlay=el('button',sessActs,'▶');sessPlay.type='button';sessPlay.className='cz-round-btn play';
 sessPlay.onclick=()=>{const g=$('#go');if(g)g.click();setTimeout(syncLive,40)};

 // Row 2 Right: Statistics Donut Card
 const statsCard=el('div',home);statsCard.className='cz-stats-card';
 const stHead=el('div',statsCard);stHead.className='cz-sec-head';
 const stTitle=el('h3',stHead,'');
 const stSee=el('button',stHead,'→');stSee.type='button';stSee.onclick=()=>cozyNav('Progress');
 const donutWrap=el('div',statsCard);donutWrap.className='cz-donut-wrap';
 const donutSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 donutSvg.setAttribute('viewBox','0 0 120 120');donutWrap.appendChild(donutSvg);
 const donutCenter=el('div',donutWrap);donutCenter.className='cz-donut-center';
 const dSub=el('small',donutCenter,'');const dVal=el('b',donutCenter,'0h');
 const stBadges=el('div',statsCard);stBadges.className='cz-stat-badges';

 // Page Host (#side gets mounted here while cozy is active)
 const pageHost=el('div',mainCol);pageHost.id='cozy-page-host';
 const pageBar=el('div',pageHost);pageBar.className='cz-page-bar';
 const backBtn=el('button',pageBar,'');backBtn.type='button';backBtn.className='cz-back-btn';
 backBtn.onclick=()=>cozyNav('Timer');
 const pageTitle=el('div',pageBar,'');pageTitle.className='cz-page-title';

 // 3. Right Static Avatar Rail
 const avRail=el('aside',shell);avRail.className='cz-av-rail';
 const avLbl=el('span',avRail,'');avLbl.className='cz-av-label';
 const avBtns={};
 AVATARS.forEach((a,idx)=>{
  const b=el('button',avRail);b.type='button';b.className='cz-av-btn';b.dataset.av=a.id;
  b.innerHTML=`<img src="${a.src}" alt="${a.label}">`+(idx<2?'<span class="cz-av-dot" aria-hidden="true"></span>':'');
  b.onclick=()=>{S.avatar=a.id;save();syncAvatars()};
  avBtns[a.id]=b;
 });
 el('div',avRail).className='cz-av-divider';
 const frBtn=el('button',avRail);frBtn.type='button';frBtn.className='cz-av-friends-btn';frBtn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
 frBtn.onclick=()=>cozyNav('Leaderboard');

 /* ---- Move/Restore real #side cleanly ---- */
 const sideEl=$('#side');
 let active=false,currentPage='Timer';

 const mountSide=()=>{
  if(!sideEl||sideEl.parentNode===pageHost)return;
  pageHost.appendChild(sideEl);
 };
 const restoreSide=()=>restoreSidePanel(pageHost);

 const setActiveNav=n=>{
  currentPage=n||'Timer';
  Object.entries(navBtns).forEach(([k,b])=>b.classList.toggle('cur',k===currentPage));
  const isHome=currentPage==='Timer';
  shell.classList.toggle('cz-page-open',!isHome);
  pageTitle.textContent=isAr()?(NAV_AR[currentPage]||currentPage):currentPage;
  backBtn.textContent=L('← الرئيسية','← Hub Home');
  if(isHome)renderAll();
 };

 function cozyNav(n){
  if(n==='Timer'){
   if(typeof closePage==='function')closePage();
   body.classList.remove('menu');
   setActiveNav('Timer');
  }else{
   if(typeof openPage==='function')openPage(n);
   setActiveNav(n);
  }
 }

 /* ---- Live Data Helpers ---- */
 const getCurSub=()=>{
  const inp=document.querySelector('input[list="subs"]');
  const fromIn=(inp&&inp.value||'').trim();
  if(fromIn)return fromIn;
  if(typeof S.cur==='string'&&S.cur.trim())return S.cur.trim();
  if(typeof S.sub==='string'&&S.sub.trim())return S.sub.trim();
  return 'General';
 };
 const setCurSub=name=>{
  const nm=(name||'General').trim()||'General';
  S.cur=nm;
  const inp=document.querySelector('input[list="subs"]');
  if(inp)inp.value=nm;
  save();
 };
 const getSubjectMins=()=>{
  const map={};
  if(S.sub&&typeof S.sub==='object'&&!Array.isArray(S.sub)){
   Object.entries(S.sub).forEach(([k,v])=>{
    const m=+v||0;
    if(k&&m>=0)map[k]=m;
   });
  }
  if(!Object.keys(map).length){
   (S.sessions||[]).forEach(s=>{
    if(!s)return;
    const raw=(typeof s.s==='string'?s.s:'General');
    const nm=raw.trim()||'General';
    map[nm]=(map[nm]||0)+(+s.m||0);
   });
  }
  return map;
 };
 const fmtHrs=m=>{
  const h=m/60;
  return h>=10?Math.round(h)+'h':h.toFixed(1)+'h';
 };
 const renderFriendRail=()=>{
  const members=(window.srGetBoardMembers?window.srGetBoardMembers():[]);
  const myName=(S.online&&S.online.name?S.online.name:L('أنت','You')).trim();
  const list=[{name:myName,avatar:S.avatar,live:typeof run!=='undefined'&&run,isMe:true}];
  members.forEach(m=>{
   if(!m||!m.name)return;
   if(m.name.trim().toLowerCase()===myName.toLowerCase())return;
   if(list.length<5)list.push(m);
  });
  avRail.querySelectorAll('.cz-av-btn').forEach(b=>b.remove());
  const divEl=avRail.querySelector('.cz-av-divider');
  list.forEach(m=>{
   const b=document.createElement('button');b.type='button';b.className='cz-av-btn'+(m.isMe?' active':'');
   b.title=m.isMe?`${m.name} — ${L('اضغط لتغيير الشخصية','Click to switch avatar')}`:`${m.name}`;
   const node=window.srMakeAvatarNode?window.srMakeAvatarNode(m.isMe?S.avatar:m.avatar,m.name,'cz-av-face'):document.createElement('span');
   if(node.tagName==='SPAN')node.style.cssText+='width:100%;height:100%;font-size:15px;';
   else node.style.cssText='width:100%;height:100%;object-fit:cover;object-position:top center;display:block;';
   b.appendChild(node);
   if(m.live||m.isMe){const dot=document.createElement('span');dot.className='cz-av-dot';b.appendChild(dot)}
   b.onclick=()=>{if(m.isMe&&window.srOpenAvatarPicker)window.srOpenAvatarPicker();else cozyNav('Leaderboard')};
   if(divEl)avRail.insertBefore(b,divEl);else avRail.appendChild(b);
  });
 };
 const syncAvatars=()=>{
  heroImg.src=window.srAvatarSrc?window.srAvatarSrc(S.avatar):'assets/avatars/is_m1.webp';
  heroImg.title=L('اضغط لتغيير الشخصية','Click to switch avatar');
  renderFriendRail();
 };
 window.addEventListener('sr-board-update',()=>{if(active)renderFriendRail()});

 const renderSubjects=()=>{
  const minsMap=getSubjectMins();
  const known=Array.isArray(S.subjects)&&S.subjects.length?S.subjects:[];
  const extraKeys=Object.keys(minsMap).filter(k=>!known.some(x=>x.name.toLowerCase()===k.toLowerCase()));
  const list=known.concat(extraKeys.map(k=>({name:k,icon:'📘',color:'#d98a55'})));
  if(!list.length)list.push({name:'General',icon:'📘',color:'#d98a55'});
  const curSub=getCurSub();
  subCol.textContent='';
  list.slice(0,3).forEach(sub=>{
   const card=el('button',subCol);card.type='button';card.className='cz-sub-card';
   if(sub.name.toLowerCase()===curSub.toLowerCase())card.classList.add('active');
   const ico=el('div',card,sub.icon||'📘');ico.className='cz-sub-ico';
   const meta=el('div',card);meta.className='cz-sub-meta';
   el('b',meta,sub.name);
   el('small',meta,fmtHrs(minsMap[sub.name]||0));
   el('span',card,isAr()?'‹':'›').className='cz-sub-chev';
   card.onclick=()=>{setCurSub(sub.name);syncLive();renderSubjects()};
  });
  while(subCol.children.length<3){
   const add=el('button',subCol);add.type='button';add.className='cz-sub-card';
   const ico=el('div',add,'+');ico.className='cz-sub-ico';
   const meta=el('div',add);meta.className='cz-sub-meta';
   el('b',meta,L('إضافة مادة','Add subject'));
   el('small',meta,L('افتح قسم المواد','Open Subjects'));
   el('span',add,isAr()?'‹':'›').className='cz-sub-chev';
   add.onclick=()=>cozyNav('Progress');
  }
 };

 const renderCamps=()=>{
  campsGrid.textContent='';
  const tours=Array.isArray(S.tours)&&S.tours.length?S.tours:(S.tourCode?[{code:S.tourCode,name:L('معسكر نشط','Active Camp')}]:[]);
  if(tours.length){
   const t=tours[0];
   const c1=el('button',campsGrid);c1.type='button';c1.className='cz-camp-card';
   const top1=el('div',c1);top1.className='cz-camp-top';
   el('span',top1,'⛺').style.fontSize='22px';
   el('span',top1,'▶').className='cz-camp-play';
   const b1=el('div',c1);
   el('b',b1,t.name||L('معسكر الامتحانات','Exam Camp'));
   el('small',b1,t.goalMin===0?L('معسكر مفتوح','Open camp'):L('متابعة الترتيب والتقدم','Track rank & progress'));
   c1.onclick=()=>cozyNav('Leaderboard');
  }else{
   const c1=el('button',campsGrid);c1.type='button';c1.className='cz-camp-card';
   const top1=el('div',c1);top1.className='cz-camp-top';
   el('span',top1,'⛺').style.fontSize='22px';
   el('span',top1,'▶').className='cz-camp-play';
   const b1=el('div',c1);
   el('b',b1,L('معسكر الامتحانات','Exam Camp'));
   el('small',b1,L('أنشئ معسكر بدون هدف محدد','Start an open camp'));
   c1.onclick=()=>cozyNav('Leaderboard');
  }
  const c2=el('button',campsGrid);c2.type='button';c2.className='cz-camp-card';
  const top2=el('div',c2);top2.className='cz-camp-top';
  el('span',top2,'🏆').style.fontSize='22px';
  el('span',top2,'▶').className='cz-camp-play';
  const b2=el('div',c2);
  el('b',b2,L('سباق جديد','New Race'));
  el('small',b2,L('تحدّى صحابك في المذاكرة','Challenge friends'));
  c2.onclick=()=>cozyNav('Leaderboard');
 };

 const renderStats=()=>{
  const minsMap=getSubjectMins();
  const entries=Object.entries(minsMap).sort((a,b)=>b[1]-a[1]);
  const total=entries.reduce((a,[,m])=>a+m,0);
  dVal.textContent=fmtHrs(total);
  dSub.textContent=L('الإجمالي','Total');

  const acc=getComputedStyle(document.body).getPropertyValue('--cz-accent').trim()||'#d98a55';
  const acc2=getComputedStyle(document.body).getPropertyValue('--cz-accent-2').trim()||'#8c5a3c';
  const colors=[acc,acc2,'#c9b29b'];
  const r=46,c=2*Math.PI*r;
  donutSvg.innerHTML=`<circle cx="60" cy="60" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="14"/>`;
  let offset=0;
  const top3=entries.slice(0,3);
  if(total>0){
   top3.forEach(([,m],i)=>{
    const frac=m/total;
    const len=Math.max(4,frac*c);
    const seg=document.createElementNS('http://www.w3.org/2000/svg','circle');
    seg.setAttribute('cx','60');seg.setAttribute('cy','60');seg.setAttribute('r',String(r));
    seg.setAttribute('fill','none');seg.setAttribute('stroke',colors[i]||'#a67b5b');
    seg.setAttribute('stroke-width','14');
    seg.setAttribute('stroke-dasharray',`${len} ${c}`);
    seg.setAttribute('stroke-dashoffset',String(-offset));
    donutSvg.appendChild(seg);
    offset+=len;
   });
  }
  stBadges.textContent='';
  const subList=Array.isArray(S.subjects)?S.subjects:[];
  const display=top3.length?top3:[['General',total]];
  display.forEach(([nm,m])=>{
   const found=subList.find(x=>x.name.toLowerCase()===nm.toLowerCase());
   const w=el('div',stBadges);w.className='cz-stat-b';
   el('i',w,found?.icon||'📘');
   el('span',w,fmtHrs(m));
  });
 };

 const syncLive=()=>{
  if(!active)return;
  const tEl=$('#time'),gEl=$('#go');
  const txt=(tEl?.textContent||'25:00').trim()||'25:00';
  heroClk.textContent=txt;
  const running=typeof run!=='undefined'&&run;
  const onBrk=typeof brk!=='undefined'&&brk;
  bPhase.textContent=onBrk?L('☕ استراحة','☕ Break'):(running?L('● جاري التركيز','● Focusing'):L('● جاهز للتركيز','● Ready'));
  const curSub=getCurSub();
  bSub.textContent=curSub;
  const stk=typeof streak==='function'?streak(S.log):0;
  bStreak.textContent=`🔥 ${stk} ${isAr()?'ي':'d'}`;

  const goLbl=gEl?.textContent?.trim()||(running?L('إيقاف','Pause'):L('ابدأ','Start'));
  btnGo.textContent=(running?'⏸ ':'▶ ')+goLbl;
  btnSkip.textContent=L('إنهاء المرحلة','End phase');
  btnRst.textContent=L('إعادة','Reset');
  sessPlay.textContent=running?'⏸':'▶';

  const realIntent=$('#intent');
  if(realIntent&&document.activeElement!==heroIntent)heroIntent.value=realIntent.value||S.intent||'';

  const subObj=(Array.isArray(S.subjects)?S.subjects:[]).find(x=>x.name.toLowerCase()===curSub.toLowerCase());
  sessIco.textContent=subObj?.icon||'📘';
  sessName.textContent=curSub;
  const elapMin=typeof elapsed==='function'?Math.floor(elapsed()/60):0;
  const targetMin=(typeof len==='number'&&len>0?Math.round(len/60):25);
  sessMeta.textContent=`${elapMin}m / ${targetMin}m`;
  pFill.style.width=Math.min(100,Math.round(elapMin/targetMin*100))+'%';
 };

 const renderLabels=()=>{
  const hr=new Date().getHours();
  const nm=(S.online&&S.online.name)||L('صديقي','Scholar');
  const g=isAr()?(hr<12?'صباح الخير':hr<17?'السلام عليكم':'مساء الخير'):(hr<12?'Good morning':hr<18?'Good afternoon':'Good evening');
  greet.innerHTML=`${g}, <b>${escHtml(nm)}</b>`;
  searchIn.placeholder=L('ابحث في المهام أو المواد…','Search tasks or subjects…');
  heroIntent.placeholder=L('هتخلّص إيه في الجلسة دي؟','What will you finish this session?');
  campTitle.textContent=L('المعسكرات والمسابقات','Camps & Tournaments');
  campSee.textContent=L('عرض الكل ‹','See all ›');
  sessTitle.textContent=L('الجلسة الحالية','Current Session');
  stTitle.textContent=L('الإحصائيات','Statistics');
  avLbl.textContent=L('الأفاتار','Avatar');
  frBtn.title=L('الأصدقاء والترتيب','Friends & Leaderboard');
  addBtn.title=L('مهمة سريعة','Quick add task');
  Object.entries(navBtns).forEach(([n,b])=>{
   b.title=isAr()?(NAV_AR[n]||n):n;
   b.setAttribute('aria-label',b.title);
  });
  syncModeIco();
  scenesPill.title=L('الخلفيات والمظهر','Scenes & Appearance');
 };

 const renderAll=()=>{
  try{renderLabels()}catch(e){}
  try{syncAvatars()}catch(e){}
  try{renderSubjects()}catch(e){}
  try{renderCamps()}catch(e){}
  try{renderStats()}catch(e){}
  try{syncLive()}catch(e){}
 };

 /* ---- Activate / Deactivate cleanly ---- */
 let tickIv=null;
 const activate=()=>{
  if(active)return;
  active=true;
  mountSide();
  const openSec=document.querySelector('#side section.on');
  setActiveNav(body.classList.contains('menu')&&openSec?openSec.dataset.n:'Timer');
  renderAll();
  tickIv=setInterval(syncLive,500);
 };
 const deactivate=()=>{
  if(!active)return;
  active=false;
  if(tickIv){clearInterval(tickIv);tickIv=null}
  restoreSide();
 };

 const checkMode=()=>{
  const on=body.dataset.ui==='cozy';
  if(on)activate();else deactivate();
 };
 new MutationObserver(checkMode).observe(body,{attributes:true,attributeFilter:['data-ui']});
 new MutationObserver(()=>{if(active)renderAll()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-mode','data-theme']});

 after('openPage',n=>{if(active)setActiveNav(n)});
 after('closePage',()=>{if(active)setActiveNav('Timer')});
 after('stats',()=>{if(active){renderSubjects();renderStats();syncLive()}});
 after('draw',()=>{if(active)syncLive()});
 document.addEventListener('click',e=>{
  if(active&&e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(renderAll,60);
 });

 window.addEventListener('sr-avatar-change',()=>{if(active)syncAvatars()});
 checkMode();
})();
