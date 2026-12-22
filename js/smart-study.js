(()=>{
 /* Smart Study Module:
    1. Resource Cards inside Tasks (YouTube thumbs, Drive, PDF, Web) — stay saved after task completion
    2. Smart Breaks page replacing Sounds tab (flexible focus/break calculator, interactive companion, break library, optional Daily Wird, personal rewards, break history)
 */
 const isAr=()=>S.uiLang==='ar';
 const safeUrl=u=>{
  const s=String(u||'').trim();
  if(!s)return '';
  if(/^https?:\/\//i.test(s))return s;
  return 'https://'+s;
 };
 const ytId=u=>{
  const m=String(u||'').match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m?m[1]:'';
 };
 const detectType=u=>{
  const s=String(u||'').toLowerCase();
  if(ytId(s))return{kind:'yt',lbl:isAr()?'يوتيوب':'YouTube',ico:'▶️'};
  if(s.includes('drive.google.com')||s.includes('docs.google.com'))return{kind:'drive',lbl:'Google Drive',ico:'📁'};
  if(/\.pdf(\?|#|$)/.test(s))return{kind:'pdf',lbl:'PDF',ico:'📄'};
  return{kind:'web',lbl:isAr()?'مصدر تعليمي':'Resource',ico:'🔗'};
 };

 /* =========================================================
    1. SMART RESOURCE CARDS INSIDE TASKS
    ========================================================= */
 const tasksSec=document.querySelector('section[data-n="Tasks"]');
 const resCard=document.createElement('div');
 resCard.className='card';resCard.id='resCard';
 if(tasksSec)tasksSec.append(resCard);

 function paintResources(){
  if(!resCard)return;
  resCard.dir=isAr()?'rtl':'ltr';
  resCard.textContent='';
  el('h3',resCard,isAr()?'📚 روابط المحاضرات والمصادر (Resources)':'📚 Lecture Links & Resources');
  const p=el('p',resCard,isAr()?'ضيف أي رابط محاضرة (يوتيوب، درايف، PDF، موقع) وهيتعرض ككارت منظم ويفضل محفوظ للمراجعة حتى بعد ما تخلص المهمة.':'Add any lecture link (YouTube, Drive, PDF, website) as a clean card that stays saved even after tasks finish.');
  p.style.cssText='font-size:12.5px;color:var(--mute);margin:0 0 10px';

  const f=el('form',resCard);f.className='res-form';
  const uIn=el('input',f);uIn.placeholder=isAr()?'الصق الرابط هنا (YouTube / Google Drive / PDF / موقع)…':'Paste link (YouTube / Google Drive / PDF / URL)…';uIn.required=true;
  const r2=el('div',f);r2.className='row';
  const tIn=el('input',r2);tIn.className='grow';tIn.placeholder=isAr()?'عنوان المحاضرة (مثال: Calculus Lecture 04)':'Title (e.g. Calculus Lecture 04)';
  const sIn=el('input',r2);sIn.placeholder=isAr()?'المادة (اختياري)':'Subject (optional)';sIn.style.width='135px';
  const nIn=el('input',f);nIn.placeholder=isAr()?'ملاحظة قصيرة أو اسم الدكتور (اختياري)':'Short note or channel (optional)';
  const addB=el('button',f,isAr()?'+ إضافة مصدر':'+ Add Resource');addB.type='submit';

  f.onsubmit=e=>{
   e.preventDefault();
   const url=safeUrl(uIn.value);if(!url)return;
   S.resources=Array.isArray(S.resources)?S.resources:[];
   let title=tIn.value.trim();
   if(!title){
    const d=detectType(url);
    try{title=d.kind==='yt'?(isAr()?'محاضرة يوتيوب':'YouTube Lecture'):new URL(url).hostname.replace(/^www\./,'')}catch{title=url.slice(0,36)}
   }
   S.resources.unshift({id:Date.now(),url,title,sub:sIn.value.trim(),note:nIn.value.trim(),at:day()});
   save();paintResources();
  };

  const list=Array.isArray(S.resources)?S.resources:[];
  if(!list.length){
   const em=el('small',resCard,isAr()?'لسه مفيش روابط محفوظة.':'No saved resources yet.');
   em.style.color='var(--mute)';return;
  }
  const grid=el('div',resCard);grid.className='res-grid';
  list.forEach((it,i)=>{
   const d=detectType(it.url),vid=ytId(it.url);
   const c=el('div',grid);c.className='res-card';
   const th=el('div',c);th.className='res-thumb';
   if(vid){
    const img=el('img',th);
    img.src=`https://img.youtube.com/vi/${vid}/hqdefault.jpg`;
    img.alt=it.title;img.loading='lazy';
    img.onerror=()=>{img.remove();el('span',th,'▶️').className='res-ico-big'};
   }else{
    el('span',th,d.ico).className='res-ico-big';
   }
   el('span',th,d.lbl).className=`res-badge ${d.kind}`;

   const bd=el('div',c);bd.className='res-body';
   el('b',bd,it.title);
   if(it.sub)el('span',bd,it.sub).className='res-sub';
   if(it.note)el('small',bd,it.note);
   const acts=el('div',bd);acts.className='res-acts';
   const a=el('a',acts,isAr()?'فتح المصدر':'Open');a.href=safeUrl(it.url);a.target='_blank';a.rel='noopener noreferrer';
   const del=el('button',acts,isAr()?'حذف':'Remove');del.type='button';
   del.onclick=()=>{S.resources.splice(i,1);save();paintResources()};
  });
 }

 /* =========================================================
    2. SMART BREAKS PAGE (Replaces unused Sounds tab)
    ========================================================= */
 // Mount cleanly into native section[data-n="Rest"] (fallback to Sounds if missing)
 const restSec=document.querySelector('section[data-n="Rest"]')||document.querySelector('section[data-n="Sounds"]');
 const sndSec=restSec;
 const sbWrap=document.createElement('div');
 sbWrap.id='smartBreaksWrap';
 if(restSec){
  restSec.textContent='';
  restSec.append(sbWrap);
 }

 const relabelSoundsToBreaks=()=>{
  const lbl=isAr()?'الراحة':'Breaks';
  document.querySelectorAll('#pop button[data-n="Sounds"] span, #v3rail button[data-n="Sounds"] span, #tabs button[data-n="Sounds"], #tabs button').forEach(x=>{
   const p=x.closest('button');
   if(!p)return;
   if(p.dataset.n==='Sounds'||/^(Sounds|الأصوات|الراحة|Breaks)$/i.test(x.textContent.trim()))x.textContent=lbl;
  });
  // Coffee / break SVG icon swap on pop & v3rail
  const cupSvg='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8zM6 2v3M10 2v3M14 2v3"/></svg>';
  document.querySelectorAll('#pop button[data-n="Rest"] svg, #v3rail button[data-n="Rest"] svg').forEach(sv=>{
   if(!sv.dataset.sb){const par=sv.parentNode;sv.outerHTML=cupSvg;const ns=par&&par.querySelector('svg');if(ns)ns.dataset.sb='1'}
  });
 };

 const DEFAULT_REWARDS_AR=['مشروب تحبه (قهوة / شاي / عصير)','تمشية 5 دقائق بعيد عن الشاشة','فيديو ترفيهي قصير (5–10 د)','تمدد سريع وراحة للعين'];
 const DEFAULT_REWARDS_EN=['Favorite drink (coffee / tea / juice)','5-minute walk away from screen','Short fun video (5–10 min)','Quick stretch & eye rest'];
 const ensureDefaults=()=>{
  if(!Array.isArray(S.rewards))S.rewards=isAr()?[...DEFAULT_REWARDS_AR]:[...DEFAULT_REWARDS_EN];
  if(!Array.isArray(S.breakLinks))S.breakLinks=[];
  if(!Array.isArray(S.breakLog))S.breakLog=[];
  if(S.wirdUrl===undefined)S.wirdUrl='https://rifqa.online/';
 };

 const logBreakAct=label=>{
  S.breakLog=Array.isArray(S.breakLog)?S.breakLog:[];
  S.breakLog.unshift({t:Date.now(),d:day(),lbl:String(label).slice(0,60)});
  if(S.breakLog.length>40)S.breakLog.length=40;
  save();paintBreaks();
 };

 let lastRewardIdx=-1;
 function paintBreaks(){
  if(!sbWrap)return;
  ensureDefaults();
  sbWrap.dir=isAr()?'rtl':'ltr';
  sbWrap.textContent='';

  const todaySess=(S.sessions||[]).filter(s=>s.d===day()).length;
  const todayMin=+(S.log&&S.log[day()])||0;

  // Status banner (activates prominently when on break)
  const ban=el('div',sbWrap);ban.className='sb-banner'+(brk?' on-break':'');
  const bl=el('div',ban);
  el('b',bl,brk
   ?(isAr()?'🟢 وقت الراحة دلوقتي — افصل شوية عشان تكمل بقوة!':'🟢 Break time now — recharge properly!')
   :(isAr()?'⏳ كروت الراحة الذكية (تتفعّل تلقائي في البريك)':'⏳ Smart Breaks (activates during your break)'));
  el('small',bl,isAr()?`النهارده: ${todaySess} جلسات · ${todayMin} دقيقة مذاكرة`:`Today: ${todaySess} sessions · ${todayMin} min studied`);
  const goBrk=el('button',ban,brk?(isAr()?'رجوع للتركيز':'Back to Focus'):(isAr()?'ابدأ راحة الآن':'Start Break'));
  goBrk.type='button';
  goBrk.onclick=async()=>{
   if(!brk){
    if(run||elapsed()>=60){
     const ok=await srConfirm({
      icon:'☕',
      title:isAr()?'تبدأ راحة دلوقتي؟':'Start a break now?',
      msg:isAr()?'أنت وسط جلسة تركيز — متأكد إنك عايز تقطعها وتبدأ الراحة؟':'You are mid-session — switch to a break right now?',
      okText:isAr()?'آه، ابدأ راحة':'Start break',
      cancelText:isAr()?'كمّل مذاكرة':'Keep going'
     });
     if(!ok)return;
    }
    setup(true);
   }
   closePage();
  };

  // Interactive Study Companion + Energy Check-in
  const comp=el('div',sbWrap);comp.className='sb-companion';
  el('h4',comp,isAr()?'🤝 رفيق الراحة التفاعلي':'🤝 Your Study Companion');
  const greet=todaySess===0
   ?(isAr()?'جاهز لبداية هادية؟ مش مهم تجري — الأهم تبدأ وتاخد راحتك بانتظام.':'Ready for a steady start? Consistency beats rushing.')
   :todaySess<3
    ?(isAr()?`عاش! خلصت ${todaySess} جلسة النهارده (${todayMin} دقيقة). الاستمرارية أهم من الضغط على نفسك.`:`Nice work! You finished ${todaySess} session(s) today (${todayMin} min). Steady pacing wins.`)
    :(isAr()?`أداء ممتاز! ${todaySess} جلسات (${todayMin} دقيقة) النهارده — خد راحة حقيقية بعيد عن الشاشة عشان طاقتك تكمل.`:`Awesome! ${todaySess} sessions (${todayMin} min) today — take a real screen-free rest to keep going strong.`);
  el('p',comp,greet);
  const enRow=el('div',comp);enRow.className='sb-energy';
  const curEn=S.lastEnergy||'';
  [
   ['great',isAr()?'ممتاز 💪':'Great 💪'],
   ['ok',isAr()?'كويس 🙂':'Okay 🙂'],
   ['tired',isAr()?'مرهق 😮‍💨':'Tired 😮‍💨']
  ].forEach(([k,lbl])=>{
   const b=el('button',enRow,lbl);b.type='button';
   b.className=curEn===k?'on':'';
   b.onclick=()=>{S.lastEnergy=k;save();paintBreaks()};
  });
  const tipMsg=curEn==='tired'
   ?(isAr()?'لو حاسس بإرهاق، ده طبيعي جدًا! جرّب راحة طويلة 20–30 دقيقة، اشرب مية، واغمض عينك 5 دقايق بعيد عن الموبايل.':'Feeling tired is totally normal. Take a 20–30 min longer break, hydrate, and step away from your phone.')
   :curEn==='great'
    ?(isAr()?'طاقتك عالية! حافظ على الإيقاع ده وما تستعجلش بإلغاء الراحة — البريك هو اللي هيخليك تكمل ساعات أطول بدون ملل.':'High energy! Keep this rhythm and don\'t skip breaks — real recovery unlocks longer focus.')
    :(isAr()?'اختار مستوى طاقتك فوق وهقترح عليك أنسب راحة ومكافأة دلوقتي.':'Pick your energy level above for a tailored break suggestion.');
  el('div',comp,tipMsg).className='sb-comp-tip';

  // Flexible Study Pace Calculator (NOT hardcoded to 100h!)
  const calc=el('div',sbWrap);calc.className='sb-calc';
  el('h4',calc,isAr()?'🧮 حاسبة التحدي المرنة (أي عدد ساعات و أيام)':'🧮 Flexible Goal Calculator');
  const cr=el('div',calc);cr.className='sb-calc-row';
  el('small',cr,isAr()?'الهدف:':'Goal:').style.color='var(--mute)';
  const chIn=el('input',cr);chIn.type='number';chIn.min='1';chIn.max='1000';chIn.value=S.calcHrs||100;
  el('small',cr,isAr()?'ساعة في':'hrs in').style.color='var(--mute)';
  const cdIn=el('input',cr);cdIn.type='number';cdIn.min='1';cdIn.max='365';cdIn.value=S.calcDays||14;
  el('small',cr,isAr()?'يوم':'days').style.color='var(--mute)';
  const cout=el('div',calc);cout.className='sb-calc-out';
  const updCalc=()=>{
   const h=Math.max(1,+chIn.value||1),d=Math.max(1,+cdIn.value||1);
   S.calcHrs=h;S.calcDays=d;
   const perDay=h/d;
   const rec=perDay>8?`45 / 10`:perDay>5?`50 / 10`:`50 / 10`;
   const sessions=Math.ceil((perDay*60)/45);
   cout.innerHTML=isAr()
    ?`المعدل المطلوب: <b>${perDay.toFixed(1)} ساعة/يوم</b> (~${sessions} جلسات × 45 د) · أنسب إيقاع: <b>${rec}</b> + راحة طويلة <b>25–30 د</b> بعد كل 3 جلسات.`
    :`Daily pace: <b>${perDay.toFixed(1)} hrs/day</b> (~${sessions} × 45m sessions) · Best split: <b>${rec}</b> + <b>25–30m</b> long break every 3 rounds.`;
   if(perDay>10){
    cout.innerHTML+=`<span class="sb-warn">${isAr()?'⚠️ '+perDay.toFixed(1)+' ساعة يوميًا مجهد جدًا على التركيز والصحة — الأفضل تزوّد عدد الأيام شوية وتحافظ على النوم والأكل والاستراحة الحقيقية.':'⚠️ '+perDay.toFixed(1)+' hrs/day is very heavy — consider spreading over more days to protect sleep and recovery.'}</span>`;
   }
  };
  chIn.oninput=()=>{updCalc();save()};cdIn.oninput=()=>{updCalc();save()};updCalc();
  const pr=el('div',calc);pr.className='sb-presets';
  [
   [45,10,25,3,isAr()?'تطبيق 45/10 (+25د كل 3 جلسات)':'Apply 45/10 (+25m / 3 rounds)'],
   [50,10,25,3,isAr()?'تطبيق 50/10 (+25د كل 3 جلسات)':'Apply 50/10 (+25m / 3 rounds)'],
   [60,12,30,3,isAr()?'تطبيق 60/12 (+30د كل 3 جلسات)':'Apply 60/12 (+30m / 3 rounds)']
  ].forEach(([fMin,bMin,lMin,nRnd,lbl])=>{
   const b=el('button',pr,lbl);b.type='button';
   b.onclick=()=>{
    S.tech=5;S.cf=fMin;S.cb=bMin;S.cl=lMin;S.cn=nRnd;save();
    if($('#tech'))$('#tech').value=5;
    if($('#cf'))$('#cf').value=fMin;
    if($('#cb'))$('#cb').value=bMin;
    if(!run&&elapsed()===0){setup(false);closePage();}
    else if(typeof srToast==='function'){srToast(isAr()?`✓ اتحفظ (${fMin}/${bMin} + ${lMin}د كل ${nRnd} جلسات) — هيطبق من الجولة الجاية`:`✓ Saved (${fMin}/${bMin} + ${lMin}m every ${nRnd}) — applies next round`);}
   };
  });

  // 4 Chic Break Cards
  const grid=el('div',sbWrap);grid.className='sb-grid';

  // Card 1: Reset Your Mind (default healthy break)
  const c1=el('div',grid);c1.className='sb-card';
  const h1=el('div',c1);h1.className='sb-card-h';
  el('b',h1,isAr()?'🌿 استشفاء سريع':'🌿 Reset Your Mind');
  el('span',h1,isAr()?'افتراضي':'Default').className='sb-tag';
  const l1=el('div',c1);l1.className='sb-mini-list';
  (isAr()?['شرب كوب مية 💧','تمشية قصيرة 🚶','إراحة العين 20 ثانية 👀','تمارين تمدد خفيفة 🧘']:['Drink water 💧','Short walk 🚶','20s eye rest 👀','Light stretch 🧘']).forEach(act=>{
   const it=el('div',l1);it.className='sb-mini-item';
   el('span',it,act);
   const ok=el('button',it,isAr()?'تم ✓':'Done ✓');ok.type='button';
   ok.onclick=()=>logBreakAct(act);
  });

  // Card 2: Listen & Learn (Personal Break Library — optional)
  const c2=el('div',grid);c2.className='sb-card';
  const h2=el('div',c2);h2.className='sb-card-h';
  el('b',h2,isAr()?'🎧 اسمع وتعلّم':'🎧 Listen & Learn');
  el('span',h2,isAr()?'اختياري':'Optional').className='sb-tag';
  const blist=el('div',c2);blist.className='sb-mini-list';
  if(!S.breakLinks.length){
   el('small',blist,isAr()?'ضيف لينك أي بودكاست أو دورة (مثلاً منصة أحمد جاد سمير أو غيرها).':'Add any podcast or course link you enjoy during optional breaks.').style.color='var(--mute)';
  }
  S.breakLinks.forEach((lnk,i)=>{
   const it=el('div',blist);it.className='sb-mini-item';
   const a=el('a',it,lnk.title);a.href=safeUrl(lnk.url);a.target='_blank';a.rel='noopener noreferrer';
   a.onclick=()=>logBreakAct(lnk.title);
   const d=el('button',it,'×');d.type='button';
   d.onclick=()=>{S.breakLinks.splice(i,1);save();paintBreaks()};
  });
  const lf=el('form',c2);lf.className='row';lf.style.cssText='gap:5px;flex-wrap:wrap;margin-top:auto';
  const lti=el('input',lf);lti.placeholder=isAr()?'اسم البودكاست/الدورة':'Name';lti.style.cssText='flex:1;min-width:90px;padding:6px 8px;font-size:12px';
  const lui=el('input',lf);lui.type='url';lui.dir='ltr';lui.placeholder='https://...';lui.style.cssText='flex:1;min-width:110px;padding:6px 8px;font-size:12px;text-align:left';lui.required=true;
  const ladd=el('button',lf,'+');ladd.type='submit';ladd.style.padding='6px 10px';
  lf.onsubmit=e=>{
   e.preventDefault();const url=safeUrl(lui.value);if(!url)return;
   S.breakLinks.push({title:lti.value.trim()||url.replace(/^https?:\/\/(www\.)?/,'').slice(0,28),url});
   save();paintBreaks();
  };

  // Card 3: My Daily Wird (Optional, customizable link — pre-suggested with rifqa.online)
  const c3=el('div',grid);c3.className='sb-card';
  const h3=el('div',c3);h3.className='sb-card-h';
  el('b',h3,isAr()?'📖 وردي اليومي':'📖 My Daily Wird');
  el('span',h3,isAr()?'اختياري':'Optional').className='sb-tag';
  const wi=el('input',c3);wi.value=S.wirdUrl||'';wi.placeholder='https://rifqa.online/';
  wi.type='url';wi.dir='ltr';wi.style.cssText='padding:6px 9px;font-size:12px;border-radius:10px;text-align:left';
  wi.onchange=()=>{S.wirdUrl=wi.value.trim();save();paintBreaks()};
  if(S.wirdUrl){
   const wa=el('a',c3,isAr()?'افتح الورد اليومي ↗':'Open Daily Wird ↗');
   wa.className='sb-open-btn';wa.href=safeUrl(S.wirdUrl);wa.target='_blank';wa.rel='noopener noreferrer';
   wa.onclick=()=>logBreakAct(isAr()?'وردي اليومي':'Daily Wird');
  }
  const wd=el('button',c3,S.wirdDoneDay===day()?(isAr()?'✓ خلصت ورد النهارده':'✓ Done for today'):(isAr()?'علّم إني خلصت الورد':'Mark wird done'));
  wd.type='button';
  wd.onclick=()=>{S.wirdDoneDay=S.wirdDoneDay===day()?'':day();if(S.wirdDoneDay===day())logBreakAct(isAr()?'إتمام الورد اليومي':'Completed Daily Wird');else{save();paintBreaks()}};

  // Card 4: Personal Rewards (editable + non-repeating suggester)
  const c4=el('div',grid);c4.className='sb-card';
  const h4=el('div',c4);h4.className='sb-card-h';
  el('b',h4,isAr()?'🎁 مكافأتك الشخصية':'🎁 Reward Time');
  el('span',h4,isAr()?'مكافآت':'Rewards').className='sb-tag';
  const rSug=el('button',c4,isAr()?'🎲 اقترح مكافأة دلوقتي':'🎲 Suggest a reward');rSug.type='button';
  rSug.onclick=()=>{
   if(!S.rewards.length)return;
   let idx=Math.floor(Math.random()*S.rewards.length);
   if(S.rewards.length>1&&idx===lastRewardIdx)idx=(idx+1)%S.rewards.length;
   lastRewardIdx=idx;
   logBreakAct('🎁 '+S.rewards[idx]);
  };
  const rlist=el('div',c4);rlist.className='sb-mini-list';
  S.rewards.forEach((rw,i)=>{
   const it=el('div',rlist);it.className='sb-mini-item';
   el('span',it,rw);
   const d=el('button',it,'×');d.type='button';
   d.onclick=()=>{S.rewards.splice(i,1);save();paintBreaks()};
  });
  const rf=el('form',c4);rf.className='row';rf.style.cssText='gap:5px;margin-top:auto';
  const rwi=el('input',rf);rwi.placeholder=isAr()?'ضيف مكافأة…':'Add reward…';rwi.style.cssText='flex:1;padding:6px 8px;font-size:12px';rwi.required=true;
  const radd=el('button',rf,'+');radd.type='submit';radd.style.padding='6px 10px';
  rf.onsubmit=e=>{e.preventDefault();S.rewards.push(rwi.value.trim());save();paintBreaks()};

  // Break History (gentle log)
  if(S.breakLog.length){
   const hc=el('div',sbWrap);hc.className='sb-calc';
   el('h4',hc,isAr()?'🕒 سجل الراحة الأخير':'🕒 Recent Break History');
   const hl=el('div',hc);hl.className='sb-hist';
   S.breakLog.slice(0,8).forEach(h=>{
    const r=el('div',hl);r.className='sb-hist-row';
    el('span',r,h.lbl);
    el('span',r,new Date(h.t).toLocaleTimeString(isAr()?'ar-EG':'en',{hour:'2-digit',minute:'2-digit'}));
   });
  }
 }

 const oldSTab=document.querySelector('#tabs button[data-n="Sounds"]');if(oldSTab)oldSTab.hidden=true;
 relabelSoundsToBreaks();
 paintResources();
 paintBreaks();
 after('openPage',n=>{
  relabelSoundsToBreaks();
  if(n==='Tasks')paintResources();
  if(n==='Rest'){
   const h=document.querySelector('#ph h2');
   if(h)h.textContent=isAr()?'الراحة':'Breaks';
   paintBreaks();
  }
 });
 let _lastBrkPhase=typeof brk==='boolean'?brk:false;
 after('draw',()=>{
  const cur=typeof brk==='boolean'?brk:false;
  if(cur===_lastBrkPhase)return;
  _lastBrkPhase=cur;
  if(sndSec&&sndSec.classList.contains('on')&&!sndSec.contains(document.activeElement))paintBreaks();
 });
 document.addEventListener('click',e=>{
  if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(()=>{
   relabelSoundsToBreaks();
   paintResources();
   paintBreaks();
  },50);
 });
})();
