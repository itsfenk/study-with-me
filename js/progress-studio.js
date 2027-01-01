(()=>{
 /* =========================================================
    0. DEFAULT FEATURE FLAGS (all ON by default, toggleable in Settings -> Features)
    ========================================================= */
 const FEAT_KEYS=['featCal','featTl','featLog','featSubGoals','featLbFilters'];
 FEAT_KEYS.forEach(k=>{if(S[k]===undefined)S[k]=true});
 const featOn=k=>S[k]!==false;

 /* =========================================================
    1. FULL ARABIC / ENGLISH UI DICTIONARY (i18n)
    ========================================================= */
 const I18N={
  en:{
   appName:'Study Room',menu:'Menu',backTimer:'‹ Timer',
   nav:{Timer:'Timer',Rest:'Rest',Tasks:'Tasks',Review:'Review',Sounds:'Sounds',Scenes:'Scenes',Progress:'Progress',Leaderboard:'Leaderboard',Settings:'Settings'},
   sub:{Rest:'Recharge during your break',Tasks:'What to finish, and what to park',Review:'Spaced repetition: recall, then check',Sounds:'Mix your own focus atmosphere',Scenes:'Pick or download a view',Progress:'Your forest, calendar & timeline',Leaderboard:'You and your friends',Settings:'Make it yours'},
   start:'Start',pause:'Pause',endPhase:'End phase',reset:'Reset',fullFocus:'Full focus',
   intentPh:'What will you finish this session?',subjectPh:'Subject (Math, Biology…)',
   phaseFocus:r=>`Focus, round ${r}`,phaseBreak:'Break: stand up, drink water, then say aloud what you just learned.',
   greet:h=>(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(S.online?', '+S.online.name:''),
   todayGoal:(m,g)=>`Today ${m} of ${g} min`,
   cards:{Appearance:'Appearance',Timer:'Timer',Notifications:'Notifications',Streak:'Streak',Backup:'Backup',Shortcuts:'Shortcuts','Look and feel':'Look and feel','Study buddy':'Study buddy',Features:'Features'},
   layout:'Layout',themeMode:'Mode',dark:'Dark',light:'Light',uiLang:'Interface language',
   featCal:'Monthly Calendar',featCalD:'Color-coded days with studied hours & custom gradients',
   featTl:'10-Minute Timeline',featTlD:'YPT-style 24h day grid colored by subject',
   featLog:'Session Log',featLogD:'View and delete individual recorded sessions',
   featSubGoals:'Subject Goals',featSubGoalsD:'Weekly hour targets & progress bars per subject',
   featLbFilters:'Leaderboard Filters',featLbFiltersD:'Filter rankings by Today, 7 days, Month, or All time',
   lbToday:'Today',lb7:'7 days',lbMonth:'Month',lbAll:'All time',
   calTitle:'Monthly Calendar',tlTitle:'10-Minute Timeline',slogTitle:'Session Log',sgoalTitle:'Subject Goals',
   customizeCal:'Customize hour levels & colors',addLevel:'+ Add level',resetDefault:'Reset default',bluePreset:'Blue theme',
   from:'From',hArrow:'h →',total:'Total',
   noSessions:'No sessions recorded for this day yet — start a session and it fills automatically every 10 minutes.',
   oldSessions:m=>`Total for this day: ${m} min (older sessions didn't store timestamps; new sessions will appear here).`,
   noLog:'No recorded sessions yet.',
   completed:'Done',earlyStop:'Early stop',deleteBtn:'Delete',
   sgSubPh:'Subject name',sgHrsPh:'hrs/wk',sgSet:'Save goal',sgNone:'No subject goals yet. Add a weekly target above.',
   thisWeek:'this week',
   bentoProgress:"Today's Progress",bentoTasks:'Active Tasks',bentoStudied:'Studied',bentoStreak:'Streak',bentoDays:'days',bentoSeeAll:'Open all ›',bentoNoTasks:'No pending tasks yet.',
   tasksToday:'Today',tasksPark:'Parking lot',yourSounds:'Your own sounds',
   autoStart:'Start the next phase automatically',dailyGoal:'Daily goal (minutes)',
   deskNotif:'Desktop notifications',fontLbl:'Font',clockLbl:'Clock',fxLbl:'Ambient animations',
   buddyChk:'Check in on me while I focus',buddyEvery:'Every (minutes)',buddyNudge:'Nudge me if I leave this tab',buddyLang:'Buddy language'
  },
  ar:{
   appName:'غرفة المذاكرة',menu:'القائمة',backTimer:'‹ التايمر',
   nav:{Timer:'التايمر',Rest:'الراحة',Tasks:'المهام',Review:'المراجعة',Sounds:'الأصوات',Scenes:'الخلفيات',Progress:'التقدم',Leaderboard:'الترتيب',Settings:'الإعدادات'},
   sub:{Rest:'افصل وارجع أقوى',Tasks:'إيه اللي هتخلّصه، وإيه اللي هتركنه',Review:'التكرار المتباعد: افتكر الأول، وبعدين اتأكد',Sounds:'اعمل جو التركيز اللي يريحك',Scenes:'اختار أو نزّل خلفية',Progress:'الحديقة والتقويم والجدول الزمني',Leaderboard:'أنت وصحابك',Settings:'خصّص التطبيق على مزاجك'},
   start:'ابدأ',pause:'إيقاف',endPhase:'إنهاء المرحلة',reset:'إعادة',fullFocus:'تركيز كامل',
   intentPh:'هتخلّص إيه في الجلسة دي؟',subjectPh:'المادة (رياضة، أحياء…)',
   phaseFocus:r=>`تركيز — جولة ${r}`,phaseBreak:'استراحة: قوم اشرب مية وقول بصوت عالي اللي ذاكرته.',
   greet:h=>(h<12?'صباح الخير':h<18?'مساء النور':'مساء الخير')+(S.online?'، '+S.online.name:''),
   todayGoal:(m,g)=>`النهارده ${m} من ${g} دقيقة`,
   cards:{Appearance:'المظهر',Timer:'المؤقّت',Notifications:'الإشعارات',Streak:'الاستمرارية (Streak)',Backup:'النسخ الاحتياطي',Shortcuts:'الاختصارات','Look and feel':'الشكل والخط','Study buddy':'رفيق المذاكرة',Features:'المميزات'},
   layout:'التصميم',themeMode:'الوضع',dark:'داكن',light:'فاتح',uiLang:'لغة الواجهة',
   featCal:'تقويم الشهر الملوّن',featCalD:'يعرض عدد الساعات على أيام الشهر بتدرّج لوني قابل للتعديل',
   featTl:'الجدول الزمني (كل 10 دقايق)',featTlD:'زي YPT: يلوّن ساعات اليوم الـ 24 بلون كل مادة',
   featLog:'سجل الجلسات',featLogD:'اعرض الجلسات المسجلة واحذف أي جلسة بالغلط',
   featSubGoals:'أهداف لكل مادة',featSubGoalsD:'حدد هدف أسبوعي بالساعات لكل مادة وتابع تقدمك',
   featLbFilters:'فلاتر الليدر بورد',featLbFiltersD:'صفّي الترتيب حسب النهارده أو 7 أيام أو الشهر أو الكل',
   lbToday:'النهارده',lb7:'7 أيام',lbMonth:'الشهر',lbAll:'الكل',
   calTitle:'تقويم الشهر',tlTitle:'الجدول الزمني (10 دقايق)',slogTitle:'سجل الجلسات',sgoalTitle:'أهداف المواد',
   customizeCal:'تعديل مستويات الساعات والألوان',addLevel:'+ إضافة مستوى',resetDefault:'الافتراضي',bluePreset:'ثيم لبني',
   from:'من',hArrow:'س →',total:'الإجمالي',
   noSessions:'مفيش جلسات مسجلة في اليوم ده لسه — ابدأ جلسة وهتتلون هنا كل 10 دقايق أوتوماتيك.',
   oldSessions:m=>`إجمالي اليوم ده ${m} دقيقة (الجلسات القديمة قبل الميزة دي ملهاش وقت بداية محدد).`,
   noLog:'مفيش جلسات مسجلة لسه.',
   completed:'مكتملة',earlyStop:'إيقاف مبكر',deleteBtn:'حذف',
   sgSubPh:'اسم المادة',sgHrsPh:'س/أسبوع',sgSet:'حفظ الهدف',sgNone:'مفيش أهداف للمواد لسه. ضيف هدف أسبوعي فوق.',
   thisWeek:'هذا الأسبوع',
   bentoProgress:'تقدّم النهارده',bentoTasks:'المهام النشطة',bentoStudied:'مذاكرة',bentoStreak:'الاستمرارية',bentoDays:'أيام',bentoSeeAll:'عرض الكل ›',bentoNoTasks:'مفيش مهام لسه.',
   tasksToday:'اليوم',tasksPark:'ركنة التشتيت',yourSounds:'أصواتك الخاصة',
   autoStart:'ابدأ المرحلة اللي بعدها تلقائيًا',dailyGoal:'الهدف اليومي (دقائق)',
   deskNotif:'إشعارات سطح المكتب',fontLbl:'الخط',clockLbl:'شكل الساعة',fxLbl:'الحركات الخفيفة',
   buddyChk:'اطمن عليا وأنا بذاكر',buddyEvery:'كل (دقائق)',buddyNudge:'نبّهني لو سبت التابة',buddyLang:'لغة الرفيق'
  }
 };
 const tr=()=>I18N[S.uiLang==='ar'?'ar':'en'];

 /* =========================================================
    2. SUBJECT COLORS & CUSTOMIZABLE CALENDAR TIERS
    ========================================================= */
 const SUB_PAL=['#ffb866','#5fd4c9','#8cc657','#f4a7b9','#9fa8ff','#facc15','#fb7185','#38bdf8','#a3e635','#c084fc'];
 function subColor(name){
  const s=String(name||'General');
  let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
  return SUB_PAL[h%SUB_PAL.length];
 }
 const DEFAULT_TIERS=[
  {min:0.1,color:'#fef08a'},
  {min:2,color:'#facc15'},
  {min:4,color:'#fb923c'},
  {min:7,color:'#f97316'},
  {min:10,color:'#4ade80'}
 ];
 const getTiers=()=>{
  if(!Array.isArray(S.calTiers)||!S.calTiers.length)return DEFAULT_TIERS.map(t=>({...t}));
  return S.calTiers.slice().sort((a,b)=>(+a.min||0)-(+b.min||0));
 };
 function isLightHex(hex){
  const h=String(hex||'').replace('#','');
  if(h.length!==6)return false;
  const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);
  return (r*299+g*587+b*114)/1000>155;
 }
 function tierColorFor(hours,tiers){
  if(!(hours>0))return null;
  let picked=null;
  for(const t of tiers){if(hours>=(+t.min||0))picked=t}
  return picked?picked.color:(tiers[0]?tiers[0].color:null);
 }
 function fmtHours(mins){
  if(!(mins>0))return '';
  if(mins<60)return Math.round(mins)+'m';
  const h=mins/60;
  return (Number.isInteger(h)?h:h.toFixed(1).replace(/\.0$/,''))+'h';
 }
 function shiftDay(ds,delta){
  const dt=new Date(ds+'T12:00:00');dt.setDate(dt.getDate()+delta);
  return dt.toLocaleDateString('en-CA');
 }

 /* =========================================================
    3. LIGHT / DARK MODE & INTERFACE LANGUAGE SETTINGS
    ========================================================= */
 const applyMode=()=>{
  const m=S.mode==='light'?'light':'dark';
  document.documentElement.dataset.mode=m;
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=m==='light'?'#f1f3f7':'#121a2c';
 };
 applyMode();

 const apCard=[...st.querySelectorAll('.card')].find(c=>c.querySelector('h3')?.textContent=='Appearance');
 if(apCard){
  apCard.dataset.key='Appearance';
  const modeLbl=el('p',apCard,'Mode');modeLbl.dataset.i18n='themeMode';modeLbl.style.marginTop='10px';
  row(apCard,'mode','dark',[['dark','Dark'],['light','Light']],()=>{applyMode();applyLang()});

  const langLbl=el('p',apCard,'Interface language');langLbl.dataset.i18n='uiLang';langLbl.style.marginTop='10px';
  row(apCard,'uiLang','en',[['en','English'],['ar','العربية']],()=>{applyLang()});
 }

 /* =========================================================
    4. SETTINGS -> FEATURES CARD (Toggle Slide Switches)
    ========================================================= */
 const featCard=el('div');featCard.className='card';featCard.dataset.key='Features';
 const featH3=el('h3',featCard,'Features');
 const featBody=el('div',featCard);
 // Insert right after Appearance card
 if(apCard&&apCard.nextSibling)st.insertBefore(featCard,apCard.nextSibling);
 else st.append(featCard);

 function renderFeatToggles(){
  const L=tr();
  featH3.textContent=L.cards.Features;
  /* v9.11: remove only the rows this function owns, so rows added by
     feature-toggles.js survive language switches instead of flickering away */
  featBody.querySelectorAll('[data-ps-feat]').forEach(x=>x.remove());
  [
   ['featCal',L.featCal,L.featCalD],
   ['featTl',L.featTl,L.featTlD],
   ['featLog',L.featLog,L.featLogD],
   ['featSubGoals',L.featSubGoals,L.featSubGoalsD],
   ['featLbFilters',L.featLbFilters,L.featLbFiltersD]
  ].forEach(([key,title,desc])=>{
   const r=el('div',featBody);r.className='sw-row';r.dataset.psFeat='1';
   const meta=el('div',r);meta.className='sw-meta';
   el('b',meta,title);el('small',meta,desc);
   const lbl=el('label',r);lbl.className='sw-tgl';
   const inp=el('input',lbl);inp.type='checkbox';inp.checked=featOn(key);
   el('span',lbl);
   inp.onchange=()=>{
    S[key]=inp.checked;save();
    applyFeatureVisibility();
    if(progSec.classList.contains('on'))renderAllProgress();
    if(board.classList.contains('on'))rank();
   };
  });
 }

 /* =========================================================
    5. PROGRESS MODULES: Calendar, Timeline, Subject Goals, Session Log
    ========================================================= */
 let calOff=0,tlDate=day();
 const progSec=document.querySelector('section[data-n="Progress"]');
 const calCard=el('div');calCard.className='card cal-wrap';
 const calH3=el('h3',calCard);const calBody=el('div',calCard);

 const tlCard=el('div');tlCard.className='card tl-wrap';
 const tlH3=el('h3',tlCard);const tlBody=el('div',tlCard);

 const sgCard=el('div');sgCard.className='card sgoal-wrap';sgCard.id='subGoalsCard';
 const sgH3=el('h3',sgCard);const sgBody=el('div',sgCard);

 const slogCard=el('div');slogCard.className='card slog-wrap';
 const slogH3=el('h3',slogCard);const slogBody=el('div',slogCard);

 const gardenEl=$('#garden');
 if(gardenEl&&gardenEl.parentNode===progSec)gardenEl.after(calCard,tlCard,sgCard,slogCard);
 else progSec.prepend(calCard,tlCard,sgCard,slogCard);

 function applyFeatureVisibility(){
  calCard.hidden=!featOn('featCal');
  tlCard.hidden=!featOn('featTl');
  sgCard.hidden=!featOn('featSubGoals');
  slogCard.hidden=!featOn('featLog');
 }

 function renderCalendar(){
  if(!featOn('featCal')||!progSec.classList.contains('on'))return;
  const L=tr(),tiers=getTiers();
  calH3.textContent=L.calTitle;
  const base=new Date();base.setHours(12,0,0,0);
  const first=new Date(base.getFullYear(),base.getMonth()+calOff,1,12);
  const y=first.getFullYear(),m=first.getMonth();
  const daysInMonth=new Date(y,m+1,0).getDate();
  const startDow=(first.getDay()+6)%7;
  const todayStr=day(),loc=S.uiLang==='ar'?'ar-EG':'en';

  calBody.textContent='';
  const head=el('div',calBody);head.className='cal-head';
  const prev=el('button',head,'‹');prev.onclick=()=>{calOff--;renderCalendar()};
  el('b',head,first.toLocaleDateString(loc,{month:'long',year:'numeric'}));
  const next=el('button',head,'›');next.disabled=calOff>=0;next.onclick=()=>{calOff++;renderCalendar()};

  const dow=el('div',calBody);dow.className='cal-dow';
  const dows=S.uiLang==='ar'?['إث','ثل','أر','خم','جم','سب','أح']:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  dows.forEach(d=>el('span',dow,d));

  const grid=el('div',calBody);grid.className='cal-grid';
  for(let i=0;i<startDow;i++){el('div',grid).className='cal-day pad'}
  let monthTotal=0;
  for(let d=1;d<=daysInMonth;d++){
   const ds=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
   const mins=S.log[ds]||0;monthTotal+=mins;
   const hrs=mins/60,c=tierColorFor(hrs,tiers);
   const cell=el('button',grid);cell.type='button';cell.className='cal-day';
   if(ds===todayStr)cell.classList.add('today');
   if(ds===tlDate)cell.classList.add('sel');
   if(c){cell.style.background=c;cell.style.borderColor='#00000028';cell.classList.add(isLightHex(c)?'light':'darktext')}
   el('span',cell,String(d)).className='cal-num';
   el('span',cell,fmtHours(mins)).className='cal-val';
   cell.title=`${ds}: ${mins} min (${hrs.toFixed(1)}h)`;
   cell.onclick=()=>{tlDate=ds;renderCalendar();renderTimeline()};
  }

  const leg=el('div',calBody);leg.className='cal-leg';
  const totSpan=el('span',leg,`${L.total}: ${(monthTotal/60).toFixed(1)}h`);
  totSpan.style.fontWeight='600';totSpan.style.color='var(--ink)';
  tiers.forEach((t,i)=>{
   const nextMin=tiers[i+1]?+tiers[i+1].min:null;
   const lbl=nextMin!=null?`${t.min}–${nextMin}h`:`${t.min}h+`;
   const sw=el('span',leg);sw.className='swatch';
   el('i',sw).style.background=t.color;sw.append(lbl);
  });

  const det=el('details',calBody);det.className='cal-cfg';
  el('summary',det,L.customizeCal);
  tiers.forEach((t,idx)=>{
   const r=el('div',det);r.className='cal-tier-row';
   el('span',r,L.from);
   const inpH=el('input',r);inpH.type='number';inpH.step='0.5';inpH.min='0.1';inpH.max='24';inpH.value=t.min;
   el('span',r,L.hArrow);
   const inpC=el('input',r);inpC.type='color';inpC.value=t.color;
   inpH.onchange=()=>{const a=getTiers();a[idx].min=Math.max(0.1,Math.min(24,parseFloat(inpH.value)||0.1));S.calTiers=a.sort((x,y)=>x.min-y.min);save();renderCalendar()};
   inpC.oninput=()=>{const a=getTiers();a[idx].color=inpC.value;S.calTiers=a;save();renderCalendar()};
   if(tiers.length>2){
    const del=el('button',r,'✕');
    del.onclick=()=>{const a=getTiers();a.splice(idx,1);S.calTiers=a;save();renderCalendar()};
   }
  });
  const acts=el('div',det);acts.className='cal-cfg-actions';
  el('button',acts,L.addLevel).onclick=()=>{const a=getTiers();a.push({min:Math.min(24,(+a[a.length-1]?.min||0)+2),color:'#38bdf8'});S.calTiers=a.sort((x,y)=>x.min-y.min);save();renderCalendar()};
  el('button',acts,L.resetDefault).onclick=()=>{delete S.calTiers;save();renderCalendar()};
  el('button',acts,L.bluePreset).onclick=()=>{S.calTiers=[{min:0.1,color:'#bae6fd'},{min:2,color:'#7dd3fc'},{min:4,color:'#38bdf8'},{min:7,color:'#0284c7'},{min:10,color:'#4ade80'}];save();renderCalendar()};
 }

 function renderTimeline(){
  if(!featOn('featTl')||!progSec.classList.contains('on'))return;
  const L=tr(),todayStr=day(),loc=S.uiLang==='ar'?'ar-EG':'en';
  tlH3.textContent=L.tlTitle;
  tlBody.textContent='';
  const head=el('div',tlBody);head.className='tl-head';
  el('button',head,'‹').onclick=()=>{tlDate=shiftDay(tlDate,-1);renderTimeline();renderCalendar()};
  const lbl=new Date(tlDate+'T12:00:00').toLocaleDateString(loc,{weekday:'short',month:'short',day:'numeric'});
  el('b',head,tlDate===todayStr?`${L.lbToday} · ${lbl}`:lbl);
  const nxt=el('button',head,'›');nxt.disabled=tlDate>=todayStr;nxt.onclick=()=>{tlDate=shiftDay(tlDate,1);renderTimeline();renderCalendar()};

  const slots=Array(144).fill(null),usedSubs=new Set();
  const dayStart=new Date(tlDate+'T00:00:00').getTime();
  const all=(S.sessions||[]).slice();
  if(tlDate===todayStr&&run&&!brk&&elapsed()>=60)all.push({t:Date.now(),d:todayStr,m:Math.round(elapsed()/60),s:S.cur||'General',live:1});
  for(const x of all){
   if(!x||!x.m||!x.t)continue;
   const endMs=x.t,startMs=endMs-x.m*60000;
   const sIdx=Math.floor((startMs-dayStart)/600000),eIdx=Math.ceil((endMs-dayStart)/600000)-1;
   if(eIdx<0||sIdx>143)continue;
   const sub=x.s||'General';usedSubs.add(sub);
   for(let i=Math.max(0,sIdx);i<=Math.min(143,eIdx);i++)slots[i]={s:sub,c:subColor(sub),live:!!x.live};
  }
  const grid=el('div',tlBody);grid.className='tl-grid';
  for(let h=0;h<24;h++){
   const row=el('div',grid);row.className='tl-row';
   el('span',row,String(h).padStart(2,'0')).className='tl-hr';
   for(let b=0;b<6;b++){
    const slot=slots[h*6+b],cell=el('div',row);cell.className='tl-cell';
    const tFrom=`${String(h).padStart(2,'0')}:${String(b*10).padStart(2,'0')}`;
    const nh=b===5?(h+1)%24:h,nb=b===5?0:(b+1)*10;
    const tTo=`${String(nh).padStart(2,'0')}:${String(nb).padStart(2,'0')}`;
    if(slot){cell.classList.add('filled');cell.style.background=slot.c;cell.title=`${tFrom}–${tTo} · ${slot.s}${slot.live?' (live)':''}`}
    else cell.title=`${tFrom}–${tTo}`;
   }
  }
  if(usedSubs.size){
   const leg=el('div',tlBody);leg.className='tl-leg';
   [...usedSubs].forEach(sub=>{const sp=el('span',leg);el('i',sp).style.background=subColor(sub);sp.append(sub)});
  }else{
   const mins=S.log[tlDate]||0;
   el('p',tlBody,mins>0?L.oldSessions(mins):L.noSessions).className='tl-empty';
  }
 }

 function renderSubjectGoals(){
  if(window.srPaintSG){window.srPaintSG();return}
  if(!featOn('featSubGoals')||!progSec.classList.contains('on'))return;
  const L=tr();sgH3.textContent=L.sgoalTitle;sgBody.textContent='';
  S.subGoals=S.subGoals||{};
  const form=el('form',sgBody);form.className='sg-form';
  const inpS=el('input',form);inpS.type='text';inpS.placeholder=L.sgSubPh;inpS.setAttribute('list','subs');inpS.required=true;
  const inpH=el('input',form);inpH.type='number';inpH.min='0.5';inpH.max='100';inpH.step='0.5';inpH.placeholder=L.sgHrsPh;inpH.required=true;
  el('button',form,L.sgSet);
  form.onsubmit=e=>{
   e.preventDefault();const name=inpS.value.trim();const h=parseFloat(inpH.value);
   if(!name||!(h>0))return;
   S.subGoals[name]=h;save();inpS.value='';inpH.value='';renderSubjectGoals();
  };
  // Compute weekly minutes per subject from S.sessions (last 7 days)
  const weekDays=new Set([0,1,2,3,4,5,6].map(i=>day(-i)));
  const wkMins={};
  for(const s of S.sessions||[]){if(s&&weekDays.has(s.d)){const k=s.s||'General';wkMins[k]=(wkMins[k]||0)+(+s.m||0)}}
  const keys=Object.keys(S.subGoals);
  if(!keys.length){el('p',sgBody,L.sgNone).className='tl-empty';return}
  keys.forEach(name=>{
   const goalH=+S.subGoals[name]||1,doneH=(wkMins[name]||0)/60,pct=Math.min(100,Math.round(doneH/goalH*100)),col=subColor(name);
   const it=el('div',sgBody);it.className='sg-item';
   const top=el('div',it);top.className='sg-top';
   const nm=el('span',top);nm.className='sg-name';el('i',nm).style.background=col;nm.append(name);
   const right=el('span',top);right.style.display='inline-flex';right.style.alignItems='center';right.style.gap='8px';
   el('span',right,`${doneH.toFixed(1)} / ${goalH}h (${pct}%)`);
   const del=el('button',right,'✕');del.className='sg-del';
   del.onclick=()=>{delete S.subGoals[name];save();renderSubjectGoals()};
   const bar=el('div',it);bar.className='sg-bar';const fill=el('i',bar);fill.style.width=pct+'%';fill.style.background=col;
  });
 }

 function renderSessionLog(){
  if(!featOn('featLog')||!progSec.classList.contains('on'))return;
  const L=tr();slogH3.textContent=L.slogTitle;slogBody.textContent='';
  const list=(S.sessions||[]).map((s,idx)=>({s,idx})).reverse().slice(0,80);
  if(!list.length){el('p',slogBody,L.noLog).className='tl-empty';return}
  const wrap=el('div',slogBody);wrap.className='slog-list';
  const loc=S.uiLang==='ar'?'ar-EG':'en';
  list.forEach(({s,idx})=>{
   const r=el('div',wrap);r.className='slog-row';
   el('i',r).className='slog-dot';r.lastChild.style.background=subColor(s.s);
   const main=el('div',r);main.className='slog-main';
   el('b',main,s.s||'General');
   const dt=new Date(s.t||Date.now());
   el('small',main,dt.toLocaleDateString(loc,{month:'short',day:'numeric'})+' · '+dt.toLocaleTimeString(loc,{hour:'2-digit',minute:'2-digit'}));
   el('span',r,`${s.m}m`).className='slog-dur';
   const bd=el('span',r,s.w?L.earlyStop:L.completed);bd.className='slog-badge'+(s.w?' w':'');
   const del=el('button',r,'✕');del.className='slog-del';del.title=L.deleteBtn;
   del.onclick=()=>{
    S.sessions.splice(idx,1);
    if(s.d&&S.log[s.d])S.log[s.d]=Math.max(0,S.log[s.d]-(+s.m||0));
    if(s.s&&S.sub&&S.sub[s.s])S.sub[s.s]=Math.max(0,S.sub[s.s]-(+s.m||0));
    if(!s.w&&(+s.m||0)>=15&&s.d&&S.trees&&S.trees[s.d])S.trees[s.d]=Math.max(0,S.trees[s.d]-1);
    save();stats();renderAllProgress();
   };
  });
 }

 function renderAllProgress(){
  applyFeatureVisibility();
  renderCalendar();renderTimeline();renderSubjectGoals();renderSessionLog();
 }

 /* =========================================================
    6. LEADERBOARD FILTERS (Today / 7 days / Month / All time)
    ========================================================= */
 let lbRange=S.lbRange||'week';
 const sumByRange=(l,rg)=>{
  if(!l)return 0;
  if(rg==='today')return l[day()]||0;
  if(rg==='week')return [0,1,2,3,4,5,6].reduce((a,i)=>a+(l[day(-i)]||0),0);
  if(rg==='month'){const p=day().slice(0,7);return Object.entries(l).reduce((a,[k,v])=>a+(k.startsWith(p)?(+v||0):0),0)}
  return Object.values(l).reduce((a,v)=>a+(+v||0),0);
 };
 const grpReq=async(payload)=>{
  const r=await fetch('/api/board',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({
    action:'group',
    accountToken:S.online?.token,
    name:S.online?.name||S.name||'Guest',
    token:(payload&&payload.code&&(S.groupTokens||{})[payload.code])||S.online?.token||'',
    log:S.log,
    ...payload
   })
  });
  const j=await r.json().catch(()=>({error:S.uiLang==='ar'?'السيرفر غير متاح حاليًا.':'Server unavailable right now.'}));
  if(!r.ok||j.error)throw new Error(j.error||'Error');
  if(j.memberToken&&j.group&&j.group.code){
   S.groupTokens=S.groupTokens||{};
   S.groupTokens[j.group.code]=j.memberToken;
  }
  return j.group;
 };
 rankImpl=async function(){
  const L=tr(),ar=S.uiLang==='ar';
  S.groups=Array.isArray(S.groups)?S.groups:[];
  if(typeof lastSync!=='undefined')lastSync=0;
  let activeGrp=null;
  let grpErr='';
  try{await sync();note=''}catch(e){note='Offline or not connected. '+e.message}
  if(S.groupCode){
   try{
    const r=await fetch('/api/board?group='+encodeURIComponent(S.groupCode));
    const j=await r.json().catch(()=>({}));
    if(r.ok&&j.group){activeGrp=j.group;rows=activeGrp.members||[]}
    else{grpErr=j.error||(ar?'الجروب غير موجود.':'Group not found.');rows=[]}
   }catch(e){rows=[];grpErr=ar?'تعذّر تحميل الجروب حاليًا.':'Could not load group.'}
  }else{
   rows=[{name:S.online?.name||S.name||'Me',log:S.log||{},live:Date.now()}];
  }
  board.textContent='';

  /* Private Group Leaderboard Switcher (Private by default — no global user leak!) */
  const gCard=el('div',board);gCard.className='sr-grp-card';
  const gHead=el('div',gCard);gHead.className='sr-grp-head';
  el('b',gHead,ar?'🔒 ليدر بورد خاص':'🔒 Private Leaderboard');
  if(activeGrp){
   const gMeta=el('div',gHead);gMeta.className='row';gMeta.style.gap='6px';
   const cp=el('button',gMeta,`🔑 ${activeGrp.code}`);cp.type='button';cp.className='sr-grp-code';
   cp.title=ar?'اضغط لنسخ كود الجروب':'Click to copy group code';
   cp.onclick=()=>{navigator.clipboard?.writeText(activeGrp.code).catch(()=>{});cp.textContent=ar?'✓ اتنسخ':'✓ Copied';setTimeout(()=>cp.textContent=`🔑 ${activeGrp.code}`,1200)};
   const lv=el('button',gMeta,ar?'خروج':'Leave');lv.type='button';lv.className='sr-grp-lv';
   lv.onclick=async()=>{
    try{await grpReq({op:'leave',code:activeGrp.code})}catch(e){}
    S.groups=S.groups.filter(x=>x.code!==activeGrp.code);
    S.groupCode=S.groups[0]?.code||'';save();rank();
   };
  }
  if(S.groups.length){
   const pills=el('div',gCard);pills.className='sr-grp-pills';
   const solo=el('button',pills,ar?'أنا فقط':'Only me');solo.type='button';
   solo.className=!S.groupCode?'on':'';
   solo.onclick=()=>{S.groupCode='';save();rank()};
   S.groups.forEach(g=>{
    const b=el('button',pills,g.name||g.code);b.type='button';
    b.className=S.groupCode===g.code?'on':'';
    b.onclick=()=>{S.groupCode=g.code;save();rank()};
   });
  }
  const gForm=el('div',gCard);gForm.className='sr-grp-form';
  const gIn=el('input',gForm);gIn.type='text';gIn.maxLength=20;
  gIn.placeholder=ar?'كود الجروب (للدخول) أو اسم جروب جديد':'Group code (join) or new group name';
  const jBtn=el('button',gForm,ar?'دخول بكود':'Join');jBtn.type='button';
  jBtn.onclick=async()=>{
   const code=gIn.value.trim().toUpperCase();if(code.length<2)return;
   try{
    const g=await grpReq({op:'join',code});
    if(!S.groups.some(x=>x.code===g.code))S.groups.push({code:g.code,name:g.name});
    S.groupCode=g.code;save();rank();
   }catch(e){if(typeof srToast==='function')srToast(e.message);else alert(e.message)}
  };
  const cBtn=el('button',gForm,ar?'+ إنشاء جروب':'+ Create');cBtn.type='button';cBtn.className='sr-grp-new';
  cBtn.onclick=async()=>{
   const title=gIn.value.trim()||(ar?'مجموعتي الخاصة':'My Private Group');
   try{
    const g=await grpReq({op:'create',title});
    S.groups.push({code:g.code,name:g.name});
    S.groupCode=g.code;save();rank();
    if(typeof srToast==='function')srToast(ar?`✅ اتعمل الجروب! الكود: ${g.code}`:`✅ Group created! Code: ${g.code}`);
   }catch(e){if(typeof srToast==='function')srToast(e.message);else alert(e.message)}
  };
  if(grpErr)el('small',gCard,grpErr).className='tour-err';

  if(featOn('featLbFilters')){
   const fb=el('div',board);fb.className='lb-filters';
   [['today',L.lbToday],['week',L.lb7],['month',L.lbMonth],['all',L.lbAll]].forEach(([k,lbl])=>{
    const b=el('button',fb,lbl);b.setAttribute('aria-pressed',lbRange===k);
    b.onclick=()=>{lbRange=k;S.lbRange=k;save();rank()};
   });
  }else{
   lbRange='week';
  }
  const statusMsg=note||(activeGrp?(ar?`عرض أعضاء «${activeGrp.name}» فقط (${(activeGrp.members||[]).length})`:`Showing “${activeGrp.name}” only (${(activeGrp.members||[]).length})`):(ar?'الوضع الخاص: أنت فقط ظاهر هنا. ادخل بكود جروب أو أنشئ جروب لصحابك.':'Private mode: only you are visible. Join or create a group above.'));
  el('p',board,statusMsg).className='lb-note';
  const metric=p=>sumByRange(p.log,lbRange);
  const so=[...rows,...J('sr_friends',[])].sort((a,b)=>metric(b)-metric(a));
  const mx=Math.max(...so.map(metric),1),lv=p=>Date.now()-(p.live||0)<150000;
  const pod=el('div',board);pod.className='lb-podium';
  (so.length>=3?[so[1],so[0],so[2]]:so).forEach(p=>{
   const i=so.indexOf(p),c=el('div',pod);c.className='lb-pod'+(i?'':' first');
   el('span',c,['🥇','🥈','🥉'][i]).className='medal';
   el('div',c,p.name+(p.friend?' 🤝':'')).className='lname';
   el('div',c,metric(p)+' min').className='lmin';
   el('div',c,'🔥 '+streak(p.log)+'d'+(lv(p)?' · 🟢 live':'')).className='lstr';
  });
  const ls=el('div',board);ls.className='lb-list';
  so.slice(3).forEach((p,i)=>{
   const r=el('div',ls);r.className='lb-row';el('b',r,i+4);
   const m=el('div',r),n=el('div',m);el('b',n,p.name+(p.friend?' 🤝':''));if(lv(p))n.append(' 🟢');
   const bw=el('div',m);bw.className='bw';el('i',bw).style.width=Math.round(metric(p)/mx*100)+'%';
   el('span',r,metric(p)+' min · 🔥 '+streak(p.log));
  });
  const r=el('div',board);r.className='row';
  if(S.online)el('button',r,S.uiLang==='ar'?'عرض كود الاسترجاع':'Show recovery code').onclick=()=>prompt('Keep this private. It signs you in on another device.',S.online.name+'#'+S.online.token);
  else el('button',r,S.uiLang==='ar'?'انضم لليدر بورد':'Join leaderboard').onclick=()=>$('#join').showModal();
  el('button',r,S.uiLang==='ar'?'انسخ كود نتيجتي':'Copy my score code').onclick=()=>prompt('Send this code to a friend',btoa(encodeURIComponent(JSON.stringify({name:S.name,log:S.log}))));
  el('button',r,S.uiLang==='ar'?'إضافة كود صديق':'Add a friend’s code').onclick=()=>{try{const f=JSON.parse(decodeURIComponent(atob(prompt('Paste the code').trim())));if(typeof f.name!='string'||!f.log)throw 0;for(const k in f.log)f.log[k]=+f.log[k]||0;f.friend=true;put('sr_friends',[...J('sr_friends',[]).filter(x=>x.name!=f.name),f]);rank()}catch(e){alert('That code is not valid.')}};
  lbDot();
 };

 /* =========================================================
    7. v3 (STUDIO / BENTO) RAIL & SIDE SUMMARY CARDS
    ========================================================= */
 const v3Rail=el('nav',document.body);v3Rail.id='v3rail';
 const brand=el('div',v3Rail);brand.className='v3-brand';el('i',brand);const brandTxt=el('span',brand,'Study Room');
 const v3Btns={};
 Object.keys(IC).forEach((n,i)=>{
  const b=el('button',v3Rail);b.dataset.n=n;b.innerHTML=ico(n)+'<span></span>';b.lastChild.textContent=n;
  b.onclick=()=>{
   openPage(n);
   Object.values(v3Btns).forEach(x=>x.classList.toggle('cur',x===b));
  };
  if(!i)b.classList.add('cur');
  v3Btns[n]=b;
 });
 const v3Mini=el('div',v3Rail);v3Mini.className='v3-mini v3-clock';
 const v3ClockRow=el('div',v3Mini);v3ClockRow.className='v3-clk-row';
 const v3MiniT=el('b',v3ClockRow,'--:--');
 const v3MiniAm=el('span',v3ClockRow,'');v3MiniAm.className='v3-clk-am';
 const v3MiniL=el('small',v3Mini,'');v3MiniL.className='v3-clk-date';
 const toArDigits=str=>String(str).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
 const paintV3Clock=()=>{
  const now=new Date(),ar=S.uiLang==='ar',hijri=S.calMode==='hijri';
  let h=now.getHours();const m=String(now.getMinutes()).padStart(2,'0');
  const ap=h>=12?(ar?'م':'PM'):(ar?'ص':'AM');
  h=h%12||12;
  const tStr=`${String(h).padStart(2,'0')}:${m}`;
  v3MiniT.textContent=ar?toArDigits(tStr):tStr;
  v3MiniAm.textContent=ap;
  v3Mini.title=ar
   ?(hijri?'تقويم هجري — اضغط للتبديل إلى ميلادي':'تقويم ميلادي — اضغط للتبديل إلى هجري')
   :(hijri?'Hijri — click to switch to Gregorian':'Gregorian — click to switch to Hijri');
  try{
   const loc=hijri?(ar?'ar-SA-u-ca-islamic-umalqura':'en-US-u-ca-islamic-umalqura'):(ar?'ar-EG':'en-US');
   v3MiniL.textContent=now.toLocaleDateString(loc,{weekday:'short',day:'numeric',month:'short'});
  }catch{v3MiniL.textContent=now.toISOString().slice(0,10)}
 };
 const toggleCalMode=()=>{S.calMode=S.calMode==='hijri'?'greg':'hijri';save();paintV3Clock();if(typeof srToast==='function')srToast(S.uiLang==='ar'?(S.calMode==='hijri'?'التاريخ: هجري':'التاريخ: ميلادي'):(S.calMode==='hijri'?'Date: Hijri':'Date: Gregorian'))};
 v3Mini.style.cursor='pointer';
 v3Mini.setAttribute('role','button');
 v3Mini.setAttribute('tabindex','0');
 v3Mini.onclick=toggleCalMode;
 v3Mini.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleCalMode()}};
 document.addEventListener('click',e=>{if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(paintV3Clock,40)});
 paintV3Clock();setInterval(paintV3Clock,1000);

 const v3Side=el('aside',$('main'));v3Side.id='v3side';
 const cProg=el('div',v3Side);cProg.className='v3-card';
 const cProgH=el('h4',cProg);
 const cKpis=el('div',cProg);cKpis.className='v3-kpis';
 const k1=el('div',cKpis);k1.className='v3-kpi';const k1v=el('b',k1,'0m');const k1l=el('span',k1,'Studied');
 const k2=el('div',cKpis);k2.className='v3-kpi';const k2v=el('b',k2,'0');const k2l=el('span',k2,'Streak');
 const cBar=el('div',cProg);cBar.className='v3-bar';const cFill=el('i',cBar);

 const cTasks=el('div',v3Side);cTasks.className='v3-card';
 const cTasksH=el('h4',cTasks);
 const cTasksUl=el('ul',cTasks);cTasksUl.className='v3-tasks';

 function renderV3Side(){
  const L=tr(),m=S.log[day()]||0,g=Math.max(1,S.goal||120),pct=Math.min(100,Math.round(m/g*100));
  cProgH.textContent='';el('span',cProgH,L.bentoProgress);
  const pb=el('button',cProgH,L.bentoSeeAll);pb.className='v3-link';pb.onclick=()=>v3Btns.Progress.click();
  k1v.textContent=fmtHours(m)||'0m';k1l.textContent=`${L.bentoStudied} / ${fmtHours(g)}`;
  k2v.textContent='🔥 '+streak(S.log);k2l.textContent=L.bentoStreak;
  cFill.style.width=pct+'%';

  cTasksH.textContent='';el('span',cTasksH,L.bentoTasks);
  const tb=el('button',cTasksH,L.bentoSeeAll);tb.className='v3-link';tb.onclick=()=>v3Btns.Tasks.click();
  cTasksUl.textContent='';
  const items=(S.tasks||[]).slice(0,5);
  if(!items.length){el('li',cTasksUl,L.bentoNoTasks).style.cursor='default';return}
  items.forEach(t=>{
   const li=el('li',cTasksUl);if(t.d)li.classList.add('done');
   el('span',li,t.n);
   li.onclick=()=>{$('#intent').value=t.n;snap()};
  });
 }

 /* =========================================================
    8. APPLY FULL ARABIC / ENGLISH UI TRANSLATION
    ========================================================= */
 function applyLang(){
  const L=tr(),isAr=S.uiLang==='ar';
  document.documentElement.lang=isAr?'ar':'en';
  document.documentElement.dir=isAr?'rtl':'ltr';
  brandTxt.textContent=L.appName;
  const mSp=$('#menu span');if(mSp)mSp.textContent=L.menu;
  // Nav buttons (pop, v3rail, classic tabs)
  pop.querySelectorAll('button').forEach(b=>{const n=b.dataset.n;if(n&&L.nav[n])b.lastChild.textContent=L.nav[n]});
  Object.entries(v3Btns).forEach(([n,b])=>{if(L.nav[n])b.lastChild.textContent=L.nav[n]});
  const tabMap=['Tasks','Review','Rest','Scenes','Progress','Leaderboard','Settings'];
  document.querySelectorAll('#tabs button').forEach((b,i)=>{const k=tabMap[i];if(k&&L.nav[k])b.textContent=L.nav[k]});
  // Home inputs/buttons
  $('#intent').placeholder=L.intentPh;
  const sj=document.querySelector('input[list="subs"]');if(sj)sj.placeholder=L.subjectPh;
  $('#skip').textContent=L.endPhase;$('#reset').textContent=L.reset;
  const fbBtn=[...$('#go').parentNode.querySelectorAll('button')].find(b=>b.textContent==='Full focus'||b.textContent==='تركيز كامل');
  if(fbBtn)fbBtn.textContent=L.fullFocus;
  // Settings cards headers
  st.querySelectorAll('.card').forEach(c=>{
   const h=c.querySelector('h3');if(!h)return;
   const key=c.dataset.key||(c.dataset.key=h.textContent.trim());
   if(L.cards[key])h.textContent=L.cards[key];
  });
  document.querySelectorAll('[data-i18n]').forEach(el=>{const k=el.dataset.i18n;if(L[k])el.textContent=L[k]});
  // Update open page header if menu open
  const openSec=document.querySelector('#side section.on');
  if(openSec&&ph.querySelector('h2')){
   const sn=openSec.dataset.n;
   ph.querySelector('h2').textContent=L.nav[sn]||sn;
   ph.querySelector('small').textContent=L.sub[sn]||'';
   const backBtn=ph.querySelector('button');if(backBtn)backBtn.textContent=L.backTimer;
  }
  // Mode & lang buttons labels inside Appearance
  if(apCard){
   apCard.querySelectorAll('button[data-v="dark"]').forEach(b=>b.textContent=L.dark);
   apCard.querySelectorAll('button[data-v="light"]').forEach(b=>b.textContent=L.light);
   const layP=[...apCard.querySelectorAll('p')].find(p=>p.textContent==='Layout'||p.textContent==='التصميم');
   if(layP)layP.textContent=L.layout;
  }
  renderFeatToggles();
  renderV3Side();
  if(progSec.classList.contains('on'))renderAllProgress();
  if(board.classList.contains('on'))rank();
  draw();
 }

 /* Patch draw() and openPage() and stats() and lists() cleanly */
 after('draw',()=>{
  if(S.uiLang==='ar'){
   const L=tr();
   $('#go').textContent=run?L.pause:L.start;
   $('#phase').textContent=brk?L.phaseBreak:L.phaseFocus(rounds+1);
  }
 });
 after('openPage',n=>{
  Object.entries(v3Btns).forEach(([k,b])=>b.classList.toggle('cur',k===n));
  if(S.uiLang==='ar'&&n!=='Timer'){
   const L=tr();
   if(ph.querySelector('h2'))ph.querySelector('h2').textContent=L.nav[n]||n;
   if(ph.querySelector('small'))ph.querySelector('small').textContent=L.sub[n]||'';
   const bb=ph.querySelector('button');if(bb)bb.textContent=L.backTimer;
  }
  if(n==='Progress')setTimeout(renderAllProgress,0);
 });
 after('closePage',()=>{
  Object.entries(v3Btns).forEach(([k,b])=>b.classList.toggle('cur',k==='Timer'));
 });
 after('stats',()=>{renderV3Side();if(progSec.classList.contains('on'))renderAllProgress()});
 after('lists',()=>{renderV3Side()});
 const _tabsEl=$('#tabs');
 if(_tabsEl)_tabsEl.addEventListener('click',()=>setTimeout(()=>{if(progSec.classList.contains('on'))renderAllProgress()},0));
 const _menuEl=$('#menu');
 if(_menuEl)_menuEl.addEventListener('click',()=>setTimeout(()=>{if(progSec.classList.contains('on'))renderAllProgress()},0));

 applyFeatureVisibility();
 applyLang();
 renderV3Side();
})();
