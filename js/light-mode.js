(()=>{
 /* 1. Quick Dark/Light toggle button visible on home screen (every layout) */
 const mBtn=el('button',document.body);mBtn.id='modeBtn';mBtn.type='button';
 const syncModeBtn=()=>{
  const isLight=document.documentElement.dataset.mode==='light';
  const isAr=S.uiLang==='ar';
  if(!mBtn.querySelector('.sky-toggle')){
   mBtn.innerHTML='<span class="sky-toggle" aria-hidden="true"><span class="sky-sun"></span><span class="sky-cloud c1"></span><span class="sky-cloud c2"></span><span class="sky-star s1"></span><span class="sky-star s2"></span><span class="sky-star s3"></span><span class="sky-star s4"></span></span>';
  }
  mBtn.title=isLight?(isAr?'تفعيل الوضع الداكن':'Switch to Dark Mode'):(isAr?'تفعيل الوضع الفاتح':'Switch to Light Mode');
  mBtn.setAttribute('aria-label',mBtn.title);
  mBtn.setAttribute('aria-pressed',String(isLight));
 };
 mBtn.onclick=()=>{
  const next=document.documentElement.dataset.mode==='light'?'dark':'light';
  S.mode=next;save();
  document.documentElement.dataset.mode=next;
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=next==='light'?'#eef2f6':'#121a2c';
  // sync Appearance mode pills
  document.querySelectorAll('.opt-pills button[data-v="dark"],.opt-pills button[data-v="light"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===next));
  syncModeBtn();
 };
 // Move Appearance Mode + Language rows to the very top of Appearance card so they're unmistakable
 const apCard=[...st.querySelectorAll('.card')].find(c=>c.dataset.key==='Appearance'||c.querySelector('h3')?.textContent==='Appearance'||c.querySelector('h3')?.textContent==='المظهر');
 if(apCard){
  const mP=apCard.querySelector('[data-i18n="themeMode"]');
  const mR=mP?.nextElementSibling;
  const lP=apCard.querySelector('[data-i18n="uiLang"]');
  const lR=lP?.nextElementSibling;
  const h3=apCard.querySelector('h3');
  if(h3&&mP&&mR){h3.after(mP,mR);if(lP&&lR)mR.after(lP,lR)}
  if(mR){
   mR.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>setTimeout(syncModeBtn,0)));
  }
 }

 /* 2. Complete pure Arabic / pure English translation dictionaries */
 const TECH_AR=[
  ['بومودورو 25/5','مهمة واحدة لكل جلسة. استراحة طويلة بعد كل 4 جلسات.'],
  ['تركيز عميق 50/10','للمسائل والكتابة. حط موبايلك في أوضة تانية.'],
  ['52/17','تركيز طويل وبعدين استراحة حقيقية بعيد عن الشاشة.'],
  ['بلوك 90 دقيقة','لمشروع تقيل أو امتحان تجريبي كامل.'],
  ['فلو تايم (عدّ تصاعدي)','بيعدّ لفوق. اوقف لما تركيزك يقل، واستراحتك خُمس الوقت.'],
  ['مخصّص','حدد وقت التركيز والاستراحة بنفسك.']
 ];
 const TECH_EN=T.map(t=>[t[0],t[4]]);
 const SND_AR={Birds:'عصافير',Rain:'مطر',Waves:'أمواج',Fireplace:'نار هادئة','Brown noise':'ضوضاء بنية','White noise':'ضوضاء بيضاء'};
 const SND_EN={Birds:'Birds',Rain:'Rain',Waves:'Waves',Fireplace:'Fireplace','Brown noise':'Brown noise','White noise':'White noise'};
 const SCN_AR=['تلال الغروب','سماء الليل','صباح الغابة','غروب البحر','قمم الثلج'];
 const SCN_EN=SC.map(s=>s[0]);
 const TH_AR={Amber:'كهرماني',Forest:'غابة',Sakura:'ساكورا',Ocean:'محيط',Matcha:'ماتشا',Midnight:'منتصف الليل'};
 const TH_EN={Amber:'Amber',Forest:'Forest',Sakura:'Sakura',Ocean:'Ocean',Matcha:'Matcha',Midnight:'Midnight'};
 const BTN_AR={
  'Add':'إضافة','Park':'ركن','Done':'تم','Undo':'تراجع','Remove':'حذف','Clear':'مسح',
  'Recalled':'افتكرتها','Forgot':'نسيتها','Set exam':'حفظ الامتحان','Export backup':'تصدير نسخة احتياطية',
  'Ring':'دائري','Flip':'قلاب','Minimal':'بسيط','Modern':'حديث (Modern)','v1 (Classic)':'كلاسيكي (v1)','v3 (Studio)':'استوديو (v3)',
  'Day':'يوم','Week':'أسبوع','Month':'شهر','Year':'سنة'
 };
 const BTN_EN=Object.fromEntries(Object.entries(BTN_AR).map(([k,v])=>[v,k]));

 const REV_HELP_AR='<b>إيه هي صفحة المراجعة؟</b> دي طريقة <b>التكرار المتباعد</b> عشان المعلومة تثبت وما تتنسيش. اكتب أي موضوع ذاكرته، والتطبيق يفكّرك تراجعه بعد <b>1 ← 3 ← 7 ← 14 ← 30 يوم</b>. لما يجي الميعاد افتكره من دماغك الأول، وبعدين اضغط <b>افتكرتها</b> أو <b>نسيتها</b>.';
 const REV_HELP_EN='<b>What is Review?</b> This is <b>spaced repetition</b> so ideas stick long-term. Add any topic you studied and it returns after <b>1 → 3 → 7 → 14 → 30 days</b>. Recall it from memory first, then tap <b>Recalled</b> or <b>Forgot</b>.';

 function translateEverywhere(){
  const isAr=S.uiLang==='ar';
  syncModeBtn();

  // Greeting (السلام عليكم / صباح الخير / مساء الخير vs Good morning / afternoon / evening)
  const helloEl=$('#hello');
  if(helloEl){
   const hr=new Date().getHours();
   const nm=S.online?(isAr?'، '+S.online.name:', '+S.online.name):'';
   helloEl.textContent=isAr
    ?(hr<12?'صباح الخير':hr<17?'السلام عليكم':'مساء الخير')+nm
    :(hr<12?'Good morning':hr<18?'Good afternoon':'Good evening')+nm;
  }

  // Techniques dropdown & tip
  const techSel=$('#tech');
  if(techSel){
   [...techSel.options].forEach((opt,i)=>{
    opt.textContent=isAr?TECH_AR[i][0]:TECH_EN[i][0];
   });
   $('#tip').textContent=isAr?TECH_AR[S.tech][1]:TECH_EN[S.tech][1];
  }

  // Custom focus/break labels
  const customRow=$('#custom');
  if(customRow){
   const tx=[...customRow.childNodes].filter(n=>n.nodeType===3);
   if(tx[0])tx[0].textContent=isAr?'التركيز ':'Focus ';
   if(tx[1])tx[1].textContent=isAr?' الاستراحة ':' Break ';
  }

  // Tasks, Parking lot, Review forms & headers
  const tfIn=document.querySelector('#tf input'),pfIn=document.querySelector('#pf input'),rfIn=document.querySelector('#rf input');
  if(tfIn)tfIn.placeholder=isAr?'أضف مهمة…':'Add a task';
  if(pfIn)pfIn.placeholder=isAr?'حاجة في بالك اركنها لبعدين…':'Something on your mind';
  if(rfIn)rfIn.placeholder=isAr?'الموضوع…':'Topic';

  const twoCards=document.querySelectorAll('section[data-n="Tasks"] .two .card h3');
  if(twoCards[0])twoCards[0].textContent=isAr?'اليوم':'Today';
  if(twoCards[1])twoCards[1].textContent=isAr?'ركنة التشتيت':'Parking lot';
  const parkP=document.querySelector('section[data-n="Tasks"] .two .card:nth-child(2) > p');
  if(parkP)parkP.textContent=isAr?'لو جتلك فكرة أو تشتيت اكتبها هنا وكمّل مذاكرتك، وتعامل معاها في الاستراحة.':'Distraction parking lot: write it down, deal with it on your break.';

  // Review help card
  const revHelp=document.querySelector('section[data-n="Review"] .rev-help');
  if(revHelp){revHelp.dir=isAr?'rtl':'ltr';revHelp.innerHTML=isAr?REV_HELP_AR:REV_HELP_EN}

  // Sounds & Scenes
  document.querySelectorAll('#sounds .row button').forEach(b=>{
   const raw=b.dataset.en||(b.dataset.en=b.textContent.trim());
   b.textContent=isAr?(SND_AR[raw]||raw):(SND_EN[raw]||raw);
  });
  const ownSndH=document.querySelector('section[data-n="Sounds"] .card h3');
  if(ownSndH)ownSndH.textContent=isAr?'أصواتك الخاصة':'Your own sounds';
  document.querySelectorAll('#scenes button span').forEach((sp,i)=>{
   if(SCN_AR[i])sp.textContent=isAr?SCN_AR[i]:SCN_EN[i];
  });
  const scnP=document.querySelector('section[data-n="Scenes"] > p');
  if(scnP)scnP.textContent=isAr?'أضف صورك أو فيديوهاتك':'Add your own pictures or videos';

  // Themes labels
  document.querySelectorAll('#themes button').forEach(b=>{
   const key=b.title,sp=b.querySelector('span');
   if(sp&&TH_AR[key])sp.textContent=isAr?TH_AR[key]:TH_EN[key];
  });

  // Settings inner labels & checkboxes
  const setLabel=(selOrEl,arTxt,enTxt)=>{
   if(!selOrEl)return;
   const t=[...selOrEl.childNodes].filter(n=>n.nodeType===3).pop();
   if(t)t.textContent=' '+(isAr?arTxt:enTxt);
  };
  st.querySelectorAll('label').forEach(lb=>{
   const txt=lb.textContent;
   if(/Start the next phase|ابدأ المرحلة/.test(txt))setLabel(lb,'ابدأ المرحلة التالية تلقائيًا','Start the next phase automatically');
   else if(/Desktop notifications|إشعارات سطح المكتب/.test(txt))setLabel(lb,'إشعارات سطح المكتب','Desktop notifications');
   else if(/Ambient animations|الحركات الخفيفة/.test(txt))setLabel(lb,'الحركات الخفيفة','Ambient animations');
   else if(/Check in on me|اطمن عليا/.test(txt))setLabel(lb,'اطمن عليا وأنا بذاكر','Check in on me while I focus');
   else if(/Nudge me if I leave|نبّهني لو سبت/.test(txt))setLabel(lb,'نبّهني لو سبت التابة','Nudge me if I leave this tab');
  });
  st.querySelectorAll('p').forEach(p=>{
   const tx=p.textContent.trim();
   if(tx==='Font'||tx==='الخط')p.textContent=isAr?'الخط':'Font';
   else if(tx==='Clock'||tx==='شكل الساعة')p.textContent=isAr?'شكل الساعة':'Clock';
   else if(tx==='Every (minutes)'||tx==='كل (دقائق)')p.textContent=isAr?'كل (دقائق)':'Every (minutes)';
   else if(tx==='Language'||tx==='لغة الرفيق')p.textContent=isAr?'لغة الرفيق':'Buddy language';
   else if(tx==='Layout'||tx==='التصميم')p.textContent=isAr?'التصميم':'Layout';
   else if(/Space start|Space ابدأ/.test(tx))p.textContent=isAr?'Space ابدأ/إيقاف · X تركيز كامل · Z إخفاء الزيادات · F ملء الشاشة · Esc رجوع':'Space start or pause · X full focus · Z hide extras · F full screen · Esc back';
  });
  const goalRow=$('#goal')?.parentNode;
  if(goalRow){const tx=[...goalRow.childNodes].find(n=>n.nodeType===3);if(tx)tx.textContent=isAr?'الهدف اليومي (دقائق) ':'Daily goal (minutes) '}
  const examName=document.querySelector('input[placeholder="Exam name"],input[placeholder="اسم الامتحان"]');
  if(examName)examName.placeholder=isAr?'اسم الامتحان':'Exam name';
  const streakB=[...st.querySelectorAll('b')].find(b=>/Missed time|فاتك وقت/.test(b.textContent));
  if(streakB)streakB.textContent=isAr?'فاتك وقت؟ ضيفه:':'Missed time? Add it:';
  const streakSmall=[...st.querySelectorAll('small')].find(s=>/Streak shield|درع الاستمرارية/.test(s.textContent));
  if(streakSmall)streakSmall.textContent=isAr?'درع الاستمرارية: تقدر تفوّت يوم واحد كل 7 أيام من غير ما الـ Streak يضيع.':'Streak shield: you can miss one day in any seven without losing your streak.';
  const testBtn=[...st.querySelectorAll('button')].find(b=>/جرّب تذكير|Test check-in/.test(b.textContent));
  if(testBtn)testBtn.textContent=isAr?'جرّب تذكير دلوقتي':'Test check-in now';
  const impRow=$('#imp')?.parentNode;
  if(impRow){const tx=[...impRow.childNodes].find(n=>n.nodeType===3);if(tx)tx.textContent=isAr?' استيراد ':' Import '}

  // Common buttons across pages
  document.querySelectorAll('#side button, #tasks button, #park button, #revs button, .seg button, #clock button').forEach(b=>{
   const t=b.textContent.trim();
   if(isAr&&BTN_AR[t])b.textContent=BTN_AR[t];
   else if(!isAr&&BTN_EN[t])b.textContent=BTN_EN[t];
  });

  // Progress / today / flame / vgoal / v3mini
  const sumEl=$('#sum');
  if(sumEl){const m=S.log[day()]||0,n=streak(S.log);sumEl.textContent=isAr?`النهارده: ${m} من ${S.goal} دقيقة · الاستمرارية: ${n} ${n===1?'يوم':'أيام'}`:`Today: ${m} of ${S.goal} minutes. Streak: ${n} day${n==1?'':'s'}.`}
  const flB=$('#flame b');
  if(flB){const n=streak(S.log);flB.dir=isAr?'rtl':'ltr';flB.textContent=isAr?(n===1?'يوم واحد':n===2?'يومان':n>10?n+' يومًا':n+' أيام'):(n===1?'1 day':n+' days')}
  const vgl=$('#vgl');
  if(vgl){const m=+S.log[day()]||0,g=Math.max(1,+S.goal||120);vgl.innerHTML=isAr?`${m}/${g}<br>دقيقة`:`${m}/${g}<br>min`}
  const v3L=document.querySelector('#v3rail .v3-mini small');
  if(v3L)v3L.textContent=isAr?(brk?'استراحة':'تركيز'):(brk?'Break':'Focus');

  // Garden badges
  document.querySelectorAll('.g-badge').forEach(b=>{
   b.textContent=b.textContent
    .replace(/\bgrown\b/g,isAr?'سليمة':'grown')
    .replace(/\bwithered\b/g,isAr?'دبلانة':'withered')
    .replace(/سليمة/g,isAr?'سليمة':'grown')
    .replace(/دبلانة/g,isAr?'دبلانة':'withered');
  });
  const extraB=document.querySelector('#extra b');
  if(extraB)extraB.textContent=isAr?'الوقت حسب المادة':'Time by subject';
  const ttSpan=document.querySelector('#today span');
  if(ttSpan){const m=S.log[day()]||0;ttSpan.textContent=isAr?`النهارده ${m} من ${S.goal} دقيقة`:`Today ${m} of ${S.goal} min`}

  // Calendar customizer summary text
  const calSum=document.querySelector('.cal-cfg summary');
  if(calSum)calSum.textContent=isAr?'تعديل مستويات الساعات والألوان':'Customize hour levels & colors';
 }

 // Hook into existing functions so switching language / opening tabs / redrawing keeps it 100% pure
 after('draw',()=>{translateEverywhere()});
 after('stats',()=>{translateEverywhere()});
 after('lists',()=>{translateEverywhere()});
 const _prevGardenR=gardenR;
 gardenR=()=>{_prevGardenR();translateEverywhere()};
 after('openPage',n=>{setTimeout(translateEverywhere,0)});
 after('rank',()=>{translateEverywhere()});

 // Re-trigger whenever language pill is clicked
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-v="ar"],button[data-v="en"]');
  if(b)setTimeout(translateEverywhere,30);
 });

 // Also re-translate immediately on load
 syncModeBtn();
 translateEverywhere();
})();
