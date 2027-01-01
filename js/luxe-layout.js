/* ============================================================
   Study Room v12.12 — Luxe STANDALONE Layout (body[data-ui="luxe"])
   Editorial Obsidian & Champagne Gold shell with top navigation bar,
   monumental serif timer stage, and 3-column executive strip.
   ============================================================ */
(()=>{
 if(typeof $==='undefined'||typeof el==='undefined')return;
 const body=document.body;
 const isAr=()=>S.uiLang==='ar';
 const L=(ar,en)=>isAr()?ar:en;

 const AVATARS=[
  {id:'m1',src:'assets/avatars/m1.webp'},
  {id:'m2',src:'assets/avatars/m2.webp'},
  {id:'f1',src:'assets/avatars/f1.webp'},
  {id:'f2',src:'assets/avatars/f2.webp'}
 ];
 const NAV_AR={
  Timer:'الرئيسية',Tasks:'المهام',Review:'المراجعة',Sounds:'الأصوات',
  Rest:'الراحة',Scenes:'الخلفيات',Progress:'التقدم',Leaderboard:'الترتيب',
  Trophies:'الشارات',Settings:'الإعدادات'
 };

 const curAvatar=()=>typeof window.srCurAvatar==='function'?window.srCurAvatar():(AVATARS.find(a=>a.id===S.avatar)||AVATARS[1]);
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
 const getSubMap=()=>{
  const map={};
  if(S.sub&&typeof S.sub==='object'&&!Array.isArray(S.sub)){
   Object.entries(S.sub).forEach(([k,v])=>{if(k)map[k]=+v||0});
  }
  if(!Object.keys(map).length){
   (S.sessions||[]).forEach(s=>{
    if(!s)return;
    const nm=(typeof s.s==='string'?s.s:'General').trim()||'General';
    map[nm]=(map[nm]||0)+(+s.m||0);
   });
  }
  return map;
 };
 const fmtHrs=m=>{const h=m/60;return h>=10?Math.round(h)+'h':h.toFixed(1)+'h'};

 /* ---- Build #luxe-shell DOM once ---- */
 const shell=el('div',body);shell.id='luxe-shell';

 // Top editorial nav bar
 const bar=el('header',shell);bar.className='lx-bar';
 const brand=el('button',bar);brand.type='button';brand.className='lx-brand';
 brand.innerHTML='<img src="icon.svg" alt="Study Room"><span>Study Room</span>';
 brand.onclick=()=>luxeNav('Timer');

 const nav=el('nav',bar);nav.className='lx-nav';
 const available=['Timer',...[...document.querySelectorAll('#side section')].map(s=>s.dataset.n).filter(Boolean)];
 const navOrder=['Timer','Tasks','Rest','Scenes','Progress','Leaderboard','Trophies','Settings']
  .filter(n=>available.includes(n));
 const navBtns={};
 navOrder.forEach(n=>{
  const b=el('button',nav,n);b.type='button';b.onclick=()=>luxeNav(n);navBtns[n]=b;
 });

 const acts=el('div',bar);acts.className='lx-acts';
 const modeBtn=el('button',acts);modeBtn.type='button';modeBtn.className='lx-icon-btn';
 const syncModeIco=()=>{
  const isL=document.documentElement.dataset.mode==='light';
  modeBtn.innerHTML=isL
   ?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>'
   :'<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
 };
 modeBtn.onclick=()=>{
  const next=document.documentElement.dataset.mode==='light'?'dark':'light';
  S.mode=next;save();document.documentElement.dataset.mode=next;
  document.querySelectorAll('.opt-pills button[data-v="dark"],.opt-pills button[data-v="light"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===next));
  syncModeIco();
 };
 const scnBtn=el('button',acts);scnBtn.type='button';scnBtn.className='lx-icon-btn';
 scnBtn.innerHTML='<svg viewBox="0 0 24 24"><circle cx="13.5" cy="6.5" r=".9"/><circle cx="17.5" cy="10.5" r=".9"/><circle cx="8.5" cy="7.5" r=".9"/><circle cx="6.5" cy="12.5" r=".9"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.12-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.55C21.97 6.01 17.46 2 12 2z"/></svg>';
 scnBtn.onclick=()=>luxeNav('Scenes');
 const avBtn=el('button',acts);avBtn.type='button';avBtn.className='lx-av-btn';
 const avMini=el('img',avBtn);avMini.alt='Avatar';
 const cycleAvatar=()=>{
  if(typeof window.srOpenAvatarPicker==='function')window.srOpenAvatarPicker();
 };
 avBtn.onclick=cycleAvatar;

 // Main container
 const mainCol=el('div',shell);mainCol.className='lx-main';

 // Home editorial stage
 const home=el('div',mainCol);home.id='luxe-home';
 const stage=el('section',home);stage.className='lx-stage';
 const sL=el('div',stage);sL.className='lx-stage-left';
 const kicker=el('div',sL);kicker.className='lx-kicker';
 const clk=el('div',sL,'25:00');clk.className='lx-clock';
 el('div',sL).className='lx-hairline';
 const intent=el('input',sL);intent.type='text';intent.className='lx-intent';
 intent.oninput=()=>{const real=$('#intent');if(real){real.value=intent.value;S.intent=intent.value;save()}};
 const ctaRow=el('div',sL);ctaRow.className='lx-cta-row';
 const bGo=el('button',ctaRow,'');bGo.type='button';bGo.className='lx-btn-gold';
 bGo.onclick=()=>{const g=$('#go');if(g)g.click();setTimeout(syncLive,40)};
 const bSkip=el('button',ctaRow,'');bSkip.type='button';bSkip.className='lx-btn-line';
 bSkip.onclick=()=>{const sk=$('#skip');if(sk)sk.click();setTimeout(syncLive,40)};
 const bRst=el('button',ctaRow,'');bRst.type='button';bRst.className='lx-btn-line';
 bRst.onclick=()=>{const rs=$('#reset');if(rs)rs.click();setTimeout(syncLive,40)};

 // Middle column: Live Up-Next Tasks preview (fills center void gracefully)
 const mid=el('div',stage);mid.className='lx-mid-tasks';
 const midH=el('div',mid);midH.className='lx-box-head';
 const midLbl=el('small',midH,'');const midLnk=el('button',midH,'');midLnk.type='button';midLnk.onclick=()=>luxeNav('Tasks');
 const midUl=el('div',mid);midUl.className='lx-task-list';
 const port=el('div',stage);port.className='lx-portrait';
 const heroImg=el('img',port);heroImg.alt='Scholar';heroImg.onclick=cycleAvatar;

 // 3-column executive strip
 const strip=el('div',home);strip.className='lx-strip';

 // Box 1: Daily Goal
 const b1=el('div',strip);b1.className='lx-box';
 const b1h=el('div',b1);b1h.className='lx-box-head';
 const b1lbl=el('small',b1h,'');const b1lnk=el('button',b1h,'');b1lnk.type='button';b1lnk.onclick=()=>luxeNav('Progress');
 const b1val=el('div',b1,'0 / 120m');b1val.className='lx-big-num';
 const b1bar=el('div',b1);b1bar.className='lx-bar-track';const b1fill=el('div',b1bar);b1fill.className='lx-bar-fill';
 const b1note=el('div',b1,'');b1note.className='lx-sub-note';

 // Box 2: Subjects Portfolio
 const b2=el('div',strip);b2.className='lx-box';
 const b2h=el('div',b2);b2h.className='lx-box-head';
 const b2lbl=el('small',b2h,'');
 const b2acts=el('div',b2h);b2acts.style.cssText='display:inline-flex;align-items:center;gap:8px;';
 const b2add=el('button',b2acts,'+');b2add.type='button';b2add.className='lx-add-sub-btn';
 b2add.onclick=()=>{if(typeof window.srOpenSubjectPicker==='function')window.srOpenSubjectPicker();else luxeNav('Progress')};
 const b2lnk=el('button',b2acts,'');b2lnk.type='button';b2lnk.onclick=()=>luxeNav('Progress');
 const subList=el('div',b2);subList.className='lx-sub-pills';

 // Box 3: Camps & Total Hours
 const b3=el('div',strip);b3.className='lx-box';
 const b3h=el('div',b3);b3h.className='lx-box-head';
 const b3lbl=el('small',b3h,'');const b3lnk=el('button',b3h,'');b3lnk.type='button';b3lnk.onclick=()=>luxeNav('Leaderboard');
 const b3val=el('div',b3,'');b3val.className='lx-big-num';
 const b3note=el('div',b3,'');b3note.className='lx-sub-note';

 // Sub-page host
 const pageHost=el('div',mainCol);pageHost.id='luxe-page-host';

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
   b.textContent=isAr()?(NAV_AR[k]||k):(k==='Timer'?'Home':k);
  });
  shell.classList.toggle('lx-page-open',curPage!=='Timer');
  if(curPage==='Timer')renderAll();
 };
 function luxeNav(n){
  if(n==='Timer'){if(typeof closePage==='function')closePage();body.classList.remove('menu');setNav('Timer')}
  else{if(typeof openPage==='function')openPage(n);setNav(n)}
 }

 const syncAvatar=()=>{
  const a=curAvatar();
  avMini.src=a.src;heroImg.src=a.src;
  const tip=L('اضغط لتغيير الشخصية','Click to switch avatar');
  avBtn.title=tip;heroImg.title=tip;
 };

 const renderStrip=()=>{
  const todayMin=Math.round(+(S.log&&S.log[day()])||0);
  const goal=Math.max(10,+S.goal||120);
  const pct=Math.min(100,Math.round(todayMin/goal*100));
  const stk=typeof streak==='function'?streak(S.log):0;
  b1lbl.textContent=L('هدف اليوم','DAILY GOAL');
  b1lnk.textContent=L('التقدم','Progress');
  b1val.innerHTML=`<span dir="ltr" style="unicode-bidi:isolate">${todayMin} / ${goal}</span> <small style="font-size:.55em;opacity:.72">${isAr()?'د':'m'}</small>`;
  b1fill.style.width=pct+'%';
  b1note.textContent=L(`🔥 استمرارية ${stk} يوم · ${pct}% من الهدف`,`🔥 ${stk}-day streak · ${pct}% achieved`);

  const map=getSubMap();
  const curSub=getCurSub();
  const known=Array.isArray(S.subjects)&&S.subjects.length?S.subjects:[];
  const extra=Object.keys(map).filter(k=>!known.some(x=>x.name.toLowerCase()===k.toLowerCase()));
  const allSubs=known.concat(extra.map(k=>({name:k,icon:'📘'})));
  if(!allSubs.length)allSubs.push({name:'General',icon:'📘'});
  b2lbl.textContent=L('المواد','SUBJECTS');
  b2add.textContent=L('+ إضافة','+ Add');b2lnk.textContent=L('إدارة','Manage');
  subList.textContent='';
  allSubs.slice(0,3).forEach(sub=>{
   const row=el('button',subList);row.type='button';row.className='lx-sub-row';
   if(sub.name.toLowerCase()===curSub.toLowerCase())row.classList.add('active');
   el('b',row,`${sub.icon||'📘'} ${sub.name}`);
   el('span',row,fmtHrs(map[sub.name]||0));
   row.onclick=()=>{setCurSub(sub.name);syncLive();renderStrip()};
  });

  const tours=Array.isArray(S.tours)&&S.tours.length?S.tours:(S.tourCode?[{name:L('معسكر نشط','Active Camp')}]:[]);
  const totalHrs=fmtHrs(Object.values(map).reduce((a,v)=>a+(+v||0),0));
  b3lbl.textContent=L('المعسكرات والإجمالي','CAMPS & TOTAL');
  b3lnk.textContent=L('عرض الكل','Open');
  b3val.textContent=tours.length?(tours[0].name||L('معسكر نشط','Active Camp')):totalHrs;
  b3note.textContent=tours.length
   ?L(`إجمالي المذاكرة: ${totalHrs} · اضغط لفتح المعسكر`,`Total logged: ${totalHrs} · tap to view camp`)
   :L('إجمالي الساعات المسجلة · ابدأ معسكر جديد','Total hours logged · start a new camp');
 };

 const syncLive=()=>{
  if(!active)return;
  const tEl=$('#time'),gEl=$('#go');
  clk.textContent=(tEl?.textContent||'25:00').trim()||'25:00';
  const running=typeof run!=='undefined'&&run;
  const onBrk=typeof brk!=='undefined'&&brk;
  const phTxt=onBrk?L('استراحة','Break'):(running?L('جاري التركيز','Focusing'):L('جاهز','Ready'));
  const subTxt=getCurSub();
  const stk=typeof streak==='function'?streak(S.log):0;
  kicker.innerHTML=`<span>${phTxt}</span><span class="sep">·</span><span class="lx-kicker-sub" title="${L('تغيير أو إضافة مادة','Switch or add subject')}">${escHtml(subTxt)} ▾</span><span class="sep">·</span><span class="mut">🔥 ${stk}${isAr()?'ي':'d'}</span>`;
  const kSub=kicker.querySelector('.lx-kicker-sub');if(kSub)kSub.onclick=()=>{if(typeof window.srOpenSubjectPicker==='function')window.srOpenSubjectPicker()};
  bGo.textContent=gEl?.textContent?.trim()||(running?L('إيقاف','Pause'):L('ابدأ','Start'));
  bSkip.textContent=L('إنهاء المرحلة','End phase');
  bRst.textContent=L('إعادة','Reset');
  intent.placeholder=L('ما الذي ستنهيه في هذه الجلسة؟','What will you finish this session?');
  const real=$('#intent');
  if(real&&document.activeElement!==intent)intent.value=real.value||S.intent||'';
 };

 
 const renderMidTasks=()=>{
  midLbl.textContent=L('المهام القادمة','UP NEXT');
  midLnk.textContent=L('الكل','All tasks');
  midUl.textContent='';
  const list=(Array.isArray(S.tasks)?S.tasks:[]).filter(t=>t&&!t.d).slice(0,4);
  if(!list.length){
   const empty=el('button',midUl);empty.type='button';empty.className='lx-task-empty';
   empty.textContent=L('+ أضف أول مهمة لك','+ Add your first task');
   empty.onclick=()=>luxeNav('Tasks');
   return;
  }
  list.forEach(t=>{
   const row=el('button',midUl);row.type='button';row.className='lx-task-item';
   el('span',row,'○').className='lx-tk-dot';
   el('span',row,t.n||'Task').className='lx-tk-txt';
   row.onclick=()=>luxeNav('Tasks');
  });
 };

 const renderAll=()=>{
  try{brand.querySelector('span').textContent=isAr()?'غرفة المذاكرة':'Study Room'}catch(e){}
  try{syncModeIco()}catch(e){}
  try{syncAvatar()}catch(e){}
  try{renderStrip()}catch(e){}
  try{renderMidTasks()}catch(e){}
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
 const checkMode=()=>{if(body.dataset.ui==='luxe')activate();else deactivate()};

 new MutationObserver(checkMode).observe(body,{attributes:true,attributeFilter:['data-ui']});
 new MutationObserver(()=>{if(active)renderAll()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-mode','data-theme']});
 after('openPage',n=>{if(active)setNav(n)});
 after('closePage',()=>{if(active)setNav('Timer')});
 after('stats',()=>{if(active){renderStrip();syncLive()}});
 after('draw',()=>{if(active)syncLive()});
 document.addEventListener('click',e=>{
  if(active&&e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(renderAll,60);
 });
 window.addEventListener('sr-avatar-change',()=>{if(active)syncAvatar()});
 checkMode();
})();
