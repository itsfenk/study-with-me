(()=>{
 const isAr=()=>S.uiLang==='ar';
 const INTERVALS=[1,3,7,14,30];

 /* Guarantee Exam Planner & Subject Goals sit inside Tasks (NOT Progress!) */
 const tasksSec=document.querySelector('section[data-n="Tasks"]');
 const ensureInTasks=()=>{
  if(!tasksSec)return;
  const sg=$('#subGoalsCard'),ep=$('#examPlanCard');
  if(sg&&sg.parentNode!==tasksSec)tasksSec.append(sg);
  if(ep&&ep.parentNode!==tasksSec)tasksSec.append(ep);
 };
 ensureInTasks();

 /* Upgrade Review page with Active Recall stats, hints, stages & filters */
 const revSec=document.querySelector('section[data-n="Review"]');
 const revForm=$('#rf');
 const revUl=$('#revs');
 if(!revSec||!revForm||!revUl)return;

 let revFilter='all';
 const revStats=el('div');revStats.className='rev-stats';
 const revFilters=el('div');revFilters.className='rev-filters';
 revForm.before(revStats);
 revForm.after(revFilters);

 // Optional hint input right inside #rf
 const hintIn=el('input');hintIn.type='text';hintIn.className='rev-hint-in';
 revForm.after(hintIn);

 revForm.onsubmit=e=>{
  e.preventDefault();
  const inp=revForm.querySelector('input');
  const name=inp.value.trim();if(!name)return;
  S.revs.push({n:name,h:hintIn.value.trim(),k:0,due:day(1),s:S.cur||'General'});
  inp.value='';hintIn.value='';save();lists();
 };

 function renderEnhancedReview(){
  const ar=isAr(),today=day();
  hintIn.placeholder=ar?'تلميح أو سؤال للتذكر (اختياري)…':'Optional recall hint / question…';
  const all=S.revs||[];
  const dueList=all.filter(r=>r.due<=today);
  const upList=all.filter(r=>r.due>today);
  const mastered=S.revMastered||0;

  // Stats bar
  revStats.textContent='';
  [
   [dueList.length,ar?'مستحق اليوم':'Due today'],
   [all.length,ar?'قيد المراجعة':'Active topics'],
   [mastered,ar?'متقن (خلّص الـ5)':'Mastered']
  ].forEach(([v,lbl])=>{
   const b=el('div',revStats);b.className='rev-stat';
   el('b',b,String(v));el('small',b,lbl);
  });

  // Filters bar
  revFilters.textContent='';
  [
   ['all',ar?`الكل (${all.length})`:`All (${all.length})`],
   ['due',ar?`مستحق الآن (${dueList.length})`:`Due (${dueList.length})`],
   ['up',ar?`القادم (${upList.length})`:`Upcoming (${upList.length})`]
  ].forEach(([k,lbl])=>{
   const b=el('button',revFilters,lbl);b.type='button';b.setAttribute('aria-pressed',revFilter===k);
   b.onclick=()=>{revFilter=k;renderEnhancedReview()};
  });

  // Render rich cards
  revUl.textContent='';
  const shown=all.map((r,i)=>({r,i})).filter(({r})=>revFilter==='all'||(revFilter==='due'?r.due<=today:r.due>today));
  if(!shown.length){
   el('p',revUl,revFilter==='due'
    ?(ar?'ممتاز! مفيش مراجعات مستحقة دلوقتي.':'All caught up! Nothing due right now.')
    :(ar?'لسه مفيش مواضيع هنا. ضيف أي درس ذاكرته فوق.':'No topics here yet. Add something you studied above.')
   ).className='tl-empty';
   return;
  }
  shown.forEach(({r,i})=>{
   const due=r.due<=today,stage=Math.min(5,(r.k||0)+1),nextDays=INTERVALS[Math.min(4,r.k||0)];
   const li=el('li',revUl);li.className='rev-item';
   const top=el('div',li);top.className='rev-top';
   el('b',top,r.n);
   if(r.s)el('span',top,r.s).className='rev-stage';
   const badges=el('span',top);badges.style.cssText='display:inline-flex;gap:5px;align-items:center';
   if(due)el('span',badges,ar?'مستحق الآن':'Due').className='rev-due-badge';
   el('span',badges,ar?`مرحلة ${stage}/5 (${nextDays}ي)`:`Stage ${stage}/5 (${nextDays}d)`).className='rev-stage';

   let hintEl=null;
   if(r.h){
    hintEl=el('div',li,r.h);hintEl.className='rev-hint-box';hintEl.hidden=true;
   }
   if(!due)el('small',li,ar?`المراجعة الجاية: ${r.due}`:`Next review: ${r.due}`);

   const acts=el('div',li);acts.className='rev-acts';
   if(r.h){
    const hb=el('button',acts,ar?'إظهار التلميح':'Show hint');
    hb.onclick=()=>{hintEl.hidden=!hintEl.hidden;hb.textContent=hintEl.hidden?(ar?'إظهار التلميح':'Show hint'):(ar?'إخفاء التلميح':'Hide hint')};
   }
   if(due){
    const ok=el('button',acts,ar?'افتكرتها ✓':'Recalled ✓');ok.className='rev-ok';
    ok.onclick=()=>{
     r.k=(r.k||0)+1;
     if(r.k>4){S.revs.splice(i,1);S.revMastered=(S.revMastered||0)+1}
     else r.due=day(INTERVALS[r.k]);
     save();lists();
    };
    const no=el('button',acts,ar?'نسيتها ↺':'Forgot ↺');no.className='rev-no';
    no.onclick=()=>{r.k=0;r.due=day(1);save();lists()};
   }
   const del=el('button',acts,ar?'حذف':'Remove');
   del.style.marginInlineStart='auto';
   del.onclick=()=>{S.revs.splice(i,1);save();lists()};
  });
 }

 after('lists',()=>{renderEnhancedReview()});
 after('openPage',n=>{ensureInTasks();if(n==='Review')renderEnhancedReview()});
 document.addEventListener('click',e=>{
  if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(renderEnhancedReview,60);
 });
 renderEnhancedReview();
})();
