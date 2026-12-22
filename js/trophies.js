(()=>{
 /* Trophies / Achievements v2 — Duolingo Personal Records + Forest + Habitica + Secret badges */
 const isAr=()=>S.uiLang==='ar';
 let trFilter='all'; // 'all' | 'easy' | 'medium' | 'hard' | 'secret' | 'unlocked'

 const SHAPES={
  circle:(fill,stroke)=>`<svg class="shape" viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="${fill}" stroke="${stroke}" stroke-width="3"/><circle cx="32" cy="32" r="22" fill="none" stroke="${stroke}" stroke-width="1.2" opacity=".55"/></svg>`,
  shield:(fill,stroke)=>`<svg class="shape" viewBox="0 0 64 64"><path d="M32 5 L55 14 V31 C55 45 44 55 32 60 C20 55 9 45 9 31 V14 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/><path d="M32 11 L49 18 V31 C49 42 40 49 32 53 C24 49 15 42 15 31 V18 Z" fill="none" stroke="${stroke}" stroke-width="1.1" opacity=".5"/></svg>`,
  hex:(fill,stroke)=>`<svg class="shape" viewBox="0 0 64 64"><polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/><polygon points="32,11 50,21 50,43 32,53 14,43 14,21" fill="none" stroke="${stroke}" stroke-width="1.1" opacity=".5"/></svg>`,
  diamond:(fill,stroke)=>`<svg class="shape" viewBox="0 0 64 64"><polygon points="32,4 60,32 32,60 4,32" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/><polygon points="32,12 52,32 32,52 12,32" fill="none" stroke="${stroke}" stroke-width="1.1" opacity=".5"/></svg>`,
  star:(fill,stroke)=>`<svg class="shape" viewBox="0 0 64 64"><polygon points="32,4 40,22 60,24 45,37 49,57 32,47 15,57 19,37 4,24 24,22" fill="${fill}" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round"/></svg>`,
  crown:(fill,stroke)=>`<svg class="shape" viewBox="0 0 64 64"><path d="M8 46 L12 18 L24 30 L32 12 L40 30 L52 18 L56 46 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.8" stroke-linejoin="round"/><rect x="10" y="48" width="44" height="8" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/></svg>`
 };
 const TIER_COLORS={
  easy:['rgba(205,127,50,.28)','#e8a86b'],
  medium:['rgba(148,163,184,.30)','#cbd5e1'],
  hard:['rgba(250,204,21,.28)','#facc15'],
  secret:['rgba(168,85,247,.30)','#d8b4fe']
 };
 const TIER_XP={easy:10,medium:25,hard:60,secret:45};

 function getMetrics(){
  const sessions=Array.isArray(S.sessions)?S.sessions:[];
  const log=S.log||{};
  const totalMin=Object.values(log).reduce((s,v)=>s+(+v||0),0);
  const maxDayMin=Math.max(0,...Object.values(log).map(v=>+v||0));
  const curStreak=typeof streak==='function'?streak(log):0;
  const tasksDone=(S.tasks||[]).filter(t=>t&&t.d).length;
  const revsCount=(S.revs||[]).length;
  const parkCount=(S.park||[]).length;
  const subGoalsCount=Object.keys(S.subGoals||{}).length;
  const subjects=new Set(sessions.map(s=>String(s.s||'').trim()).filter(Boolean)).size;
  const maxSessMin=Math.max(0,...sessions.map(s=>+s.m||0));
  const fiveStarCount=sessions.filter(s=>+s.focus===5).length;
  const cleanSessions=sessions.filter(s=>!s.w).length;
  const last5Clean=sessions.length>=5&&sessions.slice(-5).every(s=>!s.w)?1:0;
  const last10Clean=sessions.length>=10&&sessions.slice(-10).every(s=>!s.w)?1:0;
  const earlyBird=sessions.some(s=>s.t&&new Date(s.t).getHours()<9)?1:0;
  const nightOwl=sessions.some(s=>s.t&&new Date(s.t).getHours()>=22)?1:0;
  const midnight=sessions.some(s=>s.t&&new Date(s.t).getHours()>=0&&new Date(s.t).getHours()<4)?1:0;
  const goalDays=Object.values(log).filter(v=>(+v||0)>=(+S.goal||120)).length;
  const trees=Object.values(S.trees||{}).reduce((s,v)=>s+(+v||0),0);
  const hasPlan=S.plan&&Array.isArray(S.plan.items)&&S.plan.items.length>0?1:0;
  const planDone=hasPlan&&S.plan.items.every(i=>i.done)?1:0;
  const joinedTour=S.tourCode?1:0;
  const joinedBoard=S.online?1:0;

  // Sessions per day max
  const perDay={};
  sessions.forEach(s=>{if(s.d)perDay[s.d]=(perDay[s.d]||0)+1});
  const maxSessDay=Math.max(0,...Object.values(perDay));

  // Best rolling 7-day minutes + weekend warrior (Fri & Sat both active) + comeback after 3+ day gap
  let bestWeek=0,comeback=0,weekendWarrior=0;
  const keys=Object.keys(log).filter(d=>(+log[d]||0)>0).sort();
  for(let i=0;i<keys.length;i++){
   const t=new Date(keys[i]+'T12:00').getTime();
   if(i>0){
    const prev=new Date(keys[i-1]+'T12:00').getTime();
    if((t-prev)/864e5>=4)comeback=1;
   }
   let sum=0;
   for(const d of keys){
    const dt=new Date(d+'T12:00').getTime();
    if(dt>=t-6*864e5&&dt<=t)sum+=(+log[d]||0);
   }
   if(sum>bestWeek)bestWeek=sum;
   // Check Fri(5) + Sat(6) in the same weekend
   const dow=new Date(keys[i]+'T12:00').getDay();
   if(dow===5){
    const sat=new Date(t+864e5).toLocaleDateString('en-CA');
    if((+log[sat]||0)>0)weekendWarrior=1;
   }
  }
  return{
   sessions:sessions.length,cleanSessions,last5Clean,last10Clean,totalMin,maxDayMin,curStreak,
   tasksDone,revsCount,parkCount,subGoalsCount,subjects,maxSessMin,fiveStarCount,
   earlyBird,nightOwl,midnight,goalDays,trees,hasPlan,planDone,
   joinedTour,joinedBoard,maxSessDay,bestWeek,comeback,weekendWarrior
  };
 }

 const DEFS=[
  // EASY (10 — Bronze, including instant Day-1 wins like Duolingo)
  {id:'first_sess',tier:'easy',shape:'circle',ico:'🎯',ar:'أول خطوة',en:'First Step',da:'كمّل أول جلسة مذاكرة',de:'Complete your first session',target:1,val:m=>m.sessions},
  {id:'hour_one',tier:'easy',shape:'circle',ico:'⏱️',ar:'أول ساعة',en:'Hour Zero',da:'اجمع 60 دقيقة مذاكرة',de:'Reach 60 total minutes',target:60,val:m=>m.totalMin},
  {id:'streak_3',tier:'easy',shape:'shield',ico:'🔥',ar:'شرارة 3 أيام',en:'3-Day Spark',da:'ذاكر 3 أيام ورا بعض',de:'Keep a 3-day streak',target:3,val:m=>m.curStreak},
  {id:'early_bird',tier:'easy',shape:'star',ico:'🌅',ar:'طائر الفجر',en:'Early Bird',da:'كمّل جلسة قبل الساعة 9 الصبح',de:'Finish a session before 9 AM',target:1,val:m=>m.earlyBird},
  {id:'night_owl',tier:'easy',shape:'hex',ico:'🦉',ar:'بومة الليل',en:'Night Owl',da:'كمّل جلسة بعد الساعة 10 بالليل',de:'Finish a session after 10 PM',target:1,val:m=>m.nightOwl},
  {id:'tasks_5',tier:'easy',shape:'shield',ico:'✅',ar:'قاهر المهام',en:'Task Starter',da:'علّم على 5 مهام كمخلّصة',de:'Complete 5 tasks',target:5,val:m=>m.tasksDone},
  {id:'first_rev',tier:'easy',shape:'diamond',ico:'🧠',ar:'ذاكرة حديدية',en:'First Recall',da:'أضف أول موضوع في المراجعة',de:'Add your first review topic',target:1,val:m=>m.revsCount},
  {id:'park_idea',tier:'easy',shape:'circle',ico:'🅿️',ar:'دماغ صافية',en:'Clear Mind',da:'اركن أول تشتيت في ركنة التشتيت',de:'Park your first distraction',target:1,val:m=>m.parkCount},
  {id:'sub_goal_1',tier:'easy',shape:'shield',ico:'🎯',ar:'صاحب هدف',en:'Goal Setter',da:'حدّد هدف أسبوعي لأول مادة',de:'Set a weekly goal for a subject',target:1,val:m=>m.subGoalsCount},
  {id:'join_board',tier:'easy',shape:'star',ico:'🌐',ar:'في الساحة',en:'In the Arena',da:'ادخل الليدر بورد الأونلاين',de:'Join the online leaderboard',target:1,val:m=>m.joinedBoard},

  {id:'osm_friendly',tier:'easy',shape:'circle',ico:'⚽',ar:'مباراة ودّية',en:'Friendly Match',da:'ذاكر 20 دقيقة أو أكتر في يوم واحد',de:'Study 20+ minutes in one day',target:20,val:m=>m.maxDayMin},
  {id:'osm_preseason',tier:'easy',shape:'shield',ico:'⛺',ar:'معسكر الإعداد',en:'Training Camp',da:'اجمع 100 دقيقة مذاكرة إجمالاً',de:'Reach 100 total minutes',target:100,val:m=>m.totalMin},
  // MEDIUM (11 — Silver)
  {id:'streak_7',tier:'medium',shape:'shield',ico:'⚔️',ar:'محارب الأسبوع',en:'Week Warrior',da:'حافظ على Streak لمدة 7 أيام',de:'Keep a 7-day streak',target:7,val:m=>m.curStreak},
  {id:'sess_10',tier:'medium',shape:'hex',ico:'⚡',ar:'إيقاع ثابت',en:'Focus 10',da:'كمّل 10 جلسات مذاكرة',de:'Complete 10 sessions',target:10,val:m=>m.sessions},
  {id:'hours_10',tier:'medium',shape:'diamond',ico:'💎',ar:'نادي الـ 10 ساعات',en:'10-Hour Club',da:'اجمع 600 دقيقة (10 ساعات)',de:'Reach 600 total minutes',target:600,val:m=>m.totalMin},
  {id:'deep_90',tier:'medium',shape:'hex',ico:'🌊',ar:'غوص عميق',en:'Deep Diver',da:'خلّص جلسة واحدة 90 دقيقة أو أكتر',de:'Finish a 90+ minute session',target:90,val:m=>m.maxSessMin},
  {id:'subjects_3',tier:'medium',shape:'star',ico:'📚',ar:'متعدد المواد',en:'Multi-Subject',da:'ذاكر 3 مواد مختلفة',de:'Study 3 different subjects',target:3,val:m=>m.subjects},
  {id:'focus_5',tier:'medium',shape:'star',ico:'⭐',ar:'تركيز ليزر',en:'Sharp Mind',da:'قيّم جلسة 5 من 5 في التركيز',de:'Rate a session 5/5 focus',target:1,val:m=>m.fiveStarCount},
  {id:'goal_5',tier:'medium',shape:'circle',ico:'🎖️',ar:'بطل اليوم',en:'Daily Hero',da:'حقّق هدفك اليومي 5 أيام',de:'Hit your daily goal 5 days',target:5,val:m=>m.goalDays},
  {id:'weekend',tier:'medium',shape:'shield',ico:'🗓️',ar:'محارب الويك إند',en:'Weekend Warrior',da:'ذاكر الجمعة والسبت ورا بعض',de:'Study both Friday & Saturday',target:1,val:m=>m.weekendWarrior},
  {id:'plan_maker',tier:'medium',shape:'diamond',ico:'🗺️',ar:'المخطّط',en:'Strategist',da:'اعمل خطة امتحان متكاملة',de:'Create an exam study plan',target:1,val:m=>m.hasPlan},
  {id:'tour_player',tier:'medium',shape:'crown',ico:'🏁',ar:'متسابق',en:'Competitor',da:'ادخل أو أنشئ مسابقة (Tournament)',de:'Join or create a tournament',target:1,val:m=>m.joinedTour},
  {id:'trees_5',tier:'medium',shape:'circle',ico:'🌲',ar:'حارس الغابة',en:'Forest Keeper',da:'ازرع 5 أشجار بالتركيز الكامل',de:'Grow 5 focus trees',target:5,val:m=>m.trees},

  {id:'osm_cleansheet',tier:'medium',shape:'shield',ico:'🧤',ar:'شباك نظيفة',en:'Clean Sheet',da:'5 جلسات ورا بعض من غير ما تقطع ولا واحدة',de:'5 straight sessions without quitting',target:1,val:m=>m.last5Clean},
  {id:'osm_scout',tier:'medium',shape:'diamond',ico:'🕵️',ar:'كشّاف النجوم',en:'Talent Scout',da:'أضف 10 مواضيع في المراجعة (Spaced Repetition)',de:'Add 10 review topics',target:10,val:m=>m.revsCount},
  {id:'osm_scorer',tier:'medium',shape:'star',ico:'🥅',ar:'هدّاف الموسم',en:'Top Scorer',da:'خلّص 25 مهمة في قائمة المهام',de:'Complete 25 tasks',target:25,val:m=>m.tasksDone},
  {id:'osm_tactic',tier:'medium',shape:'hex',ico:'📋',ar:'عبقري التكتيك',en:'Tactical Master',da:'اجمع بين 3+ مواد وموضوع مراجعة واحد',de:'Study 3+ subjects & add a review topic',target:1,val:m=>(m.subjects>=3&&m.revsCount>=1)?1:0},
  // HARD (9 — Gold & Legendary)
  {id:'streak_30',tier:'hard',shape:'crown',ico:'👑',ar:'إرادة من حديد',en:'Iron Will',da:'حافظ على Streak لمدة 30 يوم',de:'Keep a 30-day streak',target:30,val:m=>m.curStreak},
  {id:'streak_100',tier:'hard',shape:'crown',ico:'⚜️',ar:'أسطورة المئوية',en:'Centurion 100',da:'حافظ على Streak لمدة 100 يوم',de:'Keep a 100-day streak',target:100,val:m=>m.curStreak},
  {id:'day_300',tier:'hard',shape:'diamond',ico:'🚀',ar:'ماراثون اليوم',en:'Marathoner',da:'ذاكر 5 ساعات (300 دقيقة) في يوم واحد',de:'Study 300 minutes in one day',target:300,val:m=>m.maxDayMin},
  {id:'day_480',tier:'hard',shape:'diamond',ico:'🌋',ar:'يوم العمل الكامل',en:'Full Shift',da:'ذاكر 8 ساعات (480 دقيقة) في يوم واحد',de:'Study 480 minutes in one day',target:480,val:m=>m.maxDayMin},
  {id:'hours_100',tier:'hard',shape:'crown',ico:'🏆',ar:'نادي الـ 100 ساعة',en:'Century Club',da:'اجمع 6000 دقيقة (100 ساعة)',de:'Reach 6000 total minutes',target:6000,val:m=>m.totalMin},
  {id:'sess_50',tier:'hard',shape:'hex',ico:'🐉',ar:'أسطورة الجلسات',en:'Grandmaster',da:'كمّل 50 جلسة مذاكرة',de:'Complete 50 sessions',target:50,val:m=>m.sessions},
  {id:'perfect_10',tier:'hard',shape:'star',ico:'🌠',ar:'تركيز مثالي',en:'Perfectionist',da:'10 جلسات بتقييم تركيز 5/5',de:'10 sessions rated 5/5 focus',target:10,val:m=>m.fiveStarCount},
  {id:'week_2000',tier:'hard',shape:'crown',ico:'🔱',ar:'وحش المسابقات',en:'Unstoppable',da:'2000 دقيقة في أسبوع واحد',de:'Study 2000 minutes in 7 days',target:2000,val:m=>m.bestWeek},
  {id:'plan_done',tier:'hard',shape:'shield',ico:'🎓',ar:'قفل الخطة',en:'Exam Ready',da:'كمّل كل دروس خطة الامتحان 100%',de:'Finish 100% of an exam plan',target:1,val:m=>m.planDone},

  {id:'osm_winnerscup',tier:'hard',shape:'crown',ico:'🏅',ar:'كأس الأبطال',en:'Winners Cup',da:'اجمع 3000 دقيقة (50 ساعة) مذاكرة',de:'Reach 3000 total minutes (50 hrs)',target:3000,val:m=>m.totalMin},
  {id:'osm_legend',tier:'hard',shape:'crown',ico:'🏟️',ar:'المدرب الأسطوري',en:'Club Legend',da:'اجمع 9000 دقيقة (150 ساعة) مذاكرة',de:'Reach 9000 total minutes (150 hrs)',target:9000,val:m=>m.totalMin},
  // SECRET / HIDDEN (6 — Purple Mystery until unlocked!)
  {id:'sec_midnight',tier:'secret',shape:'diamond',ico:'🌙',ar:'فارس منتصف الليل',en:'Midnight Scholar',da:'كمّل جلسة بين 12 و4 الفجر',de:'Finish a session between 12–4 AM',target:1,val:m=>m.midnight},
  {id:'sec_hattrick',tier:'secret',shape:'star',ico:'🎩',ar:'هاتريك اليوم',en:'Daily Hat-Trick',da:'كمّل 3 جلسات في يوم واحد',de:'Finish 3 sessions in one day',target:3,val:m=>m.maxSessDay},
  {id:'sec_beast',tier:'secret',shape:'crown',ico:'🦁',ar:'وضع الوحش',en:'Beast Mode',da:'كمّل 5 جلسات في يوم واحد',de:'Finish 5 sessions in one day',target:5,val:m=>m.maxSessDay},
  {id:'sec_comeback',tier:'secret',shape:'shield',ico:'🦅',ar:'العودة الأسطورية',en:'Comeback Kid',da:'ارجع للمذاكرة بعد انقطاع 3+ أيام',de:'Return after 3+ missed days',target:1,val:m=>m.comeback},
  {id:'sec_clean10',tier:'secret',shape:'hex',ico:'🍃',ar:'بلا استسلام',en:'Zero Quit',da:'10 جلسات ورا بعض بدون ما تقطع واحدة',de:'10 straight sessions without quitting',target:1,val:m=>m.last10Clean},
  {id:'sec_grove',tier:'secret',shape:'circle',ico:'🌳',ar:'بستاني التركيز',en:'Master Gardener',da:'ازرع 20 شجرة تركيز في حديقتك',de:'Grow 20 trees in your garden',target:20,val:m=>m.trees}
 ];

 const lvlTitle=xp=>isAr()
  ?(xp>=800?'خالد المذاكرة':xp>=500?'أسطورة المذاكرة':xp>=300?'متفوق':xp>=120?'مجتهد':xp>=40?'مبتدئ نشيط':'بداية الطريق')
  :(xp>=800?'Immortal':xp>=500?'Study Legend':xp>=300?'Master':xp>=120?'Scholar':xp>=40?'Rising Star':'Beginner');

 let toastEl=null,toastT=null;
 function showToast(def){
  if(!toastEl){toastEl=el('div',document.body);toastEl.id='trToast';toastEl.setAttribute('role','status');toastEl.setAttribute('aria-live','polite')}
  toastEl.dir=isAr()?'rtl':'ltr';
  toastEl.textContent=`${def.ico} ${isAr()?'مبروك! فتحت شارة: ':'Unlocked trophy: '}${isAr()?def.ar:def.en} (+${TIER_XP[def.tier]} XP)`;
  toastEl.classList.add('show');
  clearTimeout(toastT);
  toastT=setTimeout(()=>toastEl.classList.remove('show'),3800);
 }

 function checkNewUnlocks(){
  const m=getMetrics();
  S.trophies=Array.isArray(S.trophies)?S.trophies:[];
  const had=new Set(S.trophies);
  let fresh=null;
  for(const d of DEFS){
   if(d.val(m)>=d.target&&!had.has(d.id)){
    S.trophies.push(d.id);had.add(d.id);fresh=d;
   }
  }
  if(fresh){save();showToast(fresh)}
 }

 const side=$('#side');
 const sec=document.createElement('section');
 sec.dataset.n='Trophies';
 if(side)side.append(sec);

 function addNavButtons(){
  const trophySvg='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4M6 4h12v6a6 6 0 0 1-12 0V4zM12 16v4M8 20h8"/></svg>';
  const pop=$('#pop');
  if(pop&&!pop.querySelector('button[data-n="Trophies"]')){
   const b=el('button',pop);b.dataset.n='Trophies';
   b.innerHTML=trophySvg+'<span></span>';
   b.lastChild.textContent=isAr()?'الشارات':'Trophies';
   b.onclick=()=>openPage('Trophies');
   const setBtn=pop.querySelector('button[data-n="Settings"]');
   if(setBtn)pop.insertBefore(b,setBtn);
  }
  const v3=$('#v3rail');
  if(v3&&!v3.querySelector('button[data-n="Trophies"]')){
   const b=el('button',v3);b.dataset.n='Trophies';
   b.innerHTML=trophySvg+'<span></span>';
   b.lastChild.textContent=isAr()?'الشارات':'Trophies';
   b.onclick=()=>openPage('Trophies');
   const setBtn=v3.querySelector('button[data-n="Settings"]');
   if(setBtn)v3.insertBefore(b,setBtn);
  }
  const tabs=$('#tabs');
  if(tabs&&![...tabs.querySelectorAll('button')].some(b=>b.dataset.n==='Trophies')){
   const b=el('button',tabs,isAr()?'الشارات':'Trophies');
   b.dataset.n='Trophies';
   b.onclick=()=>openPage('Trophies');
  }
 }

 function syncNavLabels(){
  document.querySelectorAll('#pop button[data-n="Trophies"] span, #v3rail button[data-n="Trophies"] span, #tabs button[data-n="Trophies"]').forEach(el_=>{
   el_.textContent=isAr()?'الشارات':'Trophies';
  });
 }

 function renderTrophies(){
  if(!sec)return;
  sec.dir=isAr()?'rtl':'ltr';
  sec.textContent='';
  const m=getMetrics();
  const rows=DEFS.map(d=>{
   const v=Math.min(d.target,Math.max(0,d.val(m)));
   const done=v>=d.target;
   return{...d,v,done,pct:Math.min(100,Math.round(v/d.target*100))};
  });
  const unlocked=rows.filter(r=>r.done);
  const xp=unlocked.reduce((s,r)=>s+TIER_XP[r.tier],0);
  const totalXp=DEFS.reduce((s,d)=>s+TIER_XP[d.tier],0);

  // Header summary
  const head=el('div',sec);head.className='tr-head';
  const sum=el('div',head);sum.className='tr-summary';
  el('b',sum,isAr()?`🏆 الشارات والإنجازات (${unlocked.length} / ${rows.length})`:`🏆 Trophies (${unlocked.length} / ${rows.length})`);
  el('small',sum,isAr()?`مجموع النقاط: ${xp} / ${totalXp} XP`:`Total XP: ${xp} / ${totalXp} XP`);
  const bar=el('div',sum);bar.className='tr-overall';
  const fill=el('i',bar);fill.style.width=`${Math.round(xp/totalXp*100)}%`;
  el('span',head,lvlTitle(xp)).className='tr-lvl';

  // Personal Records strip (Duolingo-style)
  const recs=el('div',sec);recs.className='tr-records';
  [
   [isAr()?'أعلى يوم':'Best day',isAr()?`${m.maxDayMin} د`:`${m.maxDayMin}m`],
   [isAr()?'أطول جلسة':'Longest session',isAr()?`${m.maxSessMin} د`:`${m.maxSessMin}m`],
   [isAr()?'أفضل أسبوع':'Best week',isAr()?`${m.bestWeek} د`:`${m.bestWeek}m`],
   [isAr()?'أشجارك':'Focus trees',`🌲 ${m.trees}`]
  ].forEach(([lbl,val])=>{
   const box=el('div',recs);box.className='tr-rec';
   el('small',box,lbl);el('b',box,val);
  });

  // Filter pills
  const flt=el('div',sec);flt.className='tr-filters';
  [
   ['all',isAr()?'الكل':'All'],
   ['easy',isAr()?'سهل 🥉':'Easy 🥉'],
   ['medium',isAr()?'متوسط 🥈':'Medium 🥈'],
   ['hard',isAr()?'صعب 🥇':'Hard 🥇'],
   ['secret',isAr()?'سرية 🔮':'Secret 🔮'],
   ['unlocked',isAr()?'المفتوحة ✓':'Unlocked ✓']
  ].forEach(([k,lbl])=>{
   const b=el('button',flt,lbl);b.type='button';
   b.className=trFilter===k?'on':'';
   b.onclick=()=>{trFilter=k;renderTrophies()};
  });

  const tierList=['easy','medium','hard','secret'].includes(trFilter)?[trFilter]:['easy','medium','hard','secret'];
  const tierNames={
   easy:isAr()?'سهل — شارات برونزية':'Easy — Bronze Badges',
   medium:isAr()?'متوسط — شارات فضية':'Medium — Silver Badges',
   hard:isAr()?'صعب — شارات ذهبية وأسطورية':'Hard — Gold & Legendary Badges',
   secret:isAr()?'شارات سرية — تفتحها بالمفاجأة!':'Secret Badges — Hidden Until Earned!'
  };

  for(const tier of tierList){
   const items=rows.filter(r=>r.tier===tier&&(trFilter!=='unlocked'||r.done));
   if(!items.length)continue;
   const grp=el('div',sec);grp.className='tr-group';
   const gh=el('div',grp);gh.className='tr-group-h';
   el('span',gh,tierNames[tier]);
   const pill=el('span',gh,`${items.filter(i=>i.done).length}/${items.length}`);
   pill.className=`tr-tier-pill ${tier}`;

   const grid=el('div',grp);grid.className='tr-grid';
   items.forEach(r=>{
    const card=el('div',grid);
    card.className=`tr-card ${r.tier} ${r.done?'unlocked':'locked'}`;
    const isHidden=r.tier==='secret'&&!r.done;
    const bg=el('div',card);bg.className='tr-badge';
    const [fc,sc]=TIER_COLORS[r.tier];
    bg.innerHTML=SHAPES[r.shape](fc,sc)+`<span class="ico">${isHidden?'❓':r.ico}</span>`;
    el('b',card,isHidden?(isAr()?'شارة سرية':'Secret Trophy'):(isAr()?r.ar:r.en));
    el('p',card,isHidden?(isAr()?'كمّل التحدي المخفي عشان تعرف هي إيه!':'Complete a hidden challenge to reveal this!'):(isAr()?r.da:r.de));
    const pb=el('div',card);pb.className='tr-pbar';
    const pf=el('i',pb);pf.style.width=`${isHidden?0:r.pct}%`;
    const ft=el('div',card);ft.className='tr-foot';
    el('span',ft,isHidden?'???':`${r.v} / ${r.target}`);
    const xpEl=el('span',ft,r.done?`✓ +${TIER_XP[r.tier]} XP`:`+${TIER_XP[r.tier]} XP`);
    xpEl.className='tr-xp';
   });
  }
 }

 addNavButtons();
 syncNavLabels();
 renderTrophies();

 after('openPage',n=>{
  const isTr=n==='Trophies';
  // Match each layout's exact native active class:
  // Modern (#pop) & Studio (#v3rail) use .cur ONLY; Classic (#tabs) uses .on ONLY
  document.querySelectorAll('#pop button[data-n="Trophies"], #v3rail button[data-n="Trophies"]').forEach(b=>{
   b.classList.toggle('cur',isTr);
   b.classList.remove('on','act');
  });
  document.querySelectorAll('#tabs button[data-n="Trophies"]').forEach(b=>{
   b.classList.toggle('on',isTr);
   b.classList.remove('cur','act');
  });
  if(isTr){
   document.querySelectorAll('#side > section').forEach(s=>s.classList.toggle('on',s===sec));
   document.querySelectorAll('#pop button, #v3rail button').forEach(b=>{
    if(b.dataset.n&&b.dataset.n!=='Trophies')b.classList.remove('cur','on','act');
   });
   document.querySelectorAll('#tabs button').forEach(b=>{
    if(b.dataset.n!=='Trophies')b.classList.remove('on','cur','act');
   });
   const h=document.querySelector('#ph h2');
   if(h)h.textContent=isAr()?'الشارات':'Trophies';
   checkNewUnlocks();
   renderTrophies();
  }else{
   sec.classList.remove('on');
  }
 });
 after('stats',()=>{checkNewUnlocks();if(sec.classList.contains('on'))renderTrophies()});
 after('end',()=>{setTimeout(()=>{checkNewUnlocks();if(sec.classList.contains('on'))renderTrophies()},200)});
 document.addEventListener('click',e=>{
  if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(()=>{syncNavLabels();if(sec.classList.contains('on'))renderTrophies()},40);
 });
})();
