(()=>{
 const ALL_FEATS=[
  'featCal','featTl','featLog','featSubGoals','featLbFilters',
  'featInsights','featPlan','featRooms','featCheckin','featTaskEst'
 ];
 const isAr=()=>S.uiLang==='ar';
 const featCard=[...st.querySelectorAll('.card')].find(c=>c.dataset.key==='Features'||/Features|المميزات/.test(c.querySelector('h3')?.textContent||''));
 if(!featCard)return;

 const setAll=val=>{
  ALL_FEATS.forEach(k=>S[k]=val);
  save();
  // Update every toggle switch visually
  featCard.querySelectorAll('.sw-tgl input').forEach(inp=>inp.checked=val);
  // Apply visibility immediately to all feature cards & widgets
  const map={
   featCal:document.querySelector('.cal-wrap'),
   featTl:document.querySelector('.tl-wrap'),
   featLog:document.querySelector('.slog-wrap'),
   featSubGoals:document.getElementById('subGoalsCard'),
   featInsights:document.getElementById('insightsCard'),
   featPlan:document.getElementById('examPlanCard'),
   featRooms:document.querySelector('.room-box')
  };
  Object.entries(map).forEach(([k,node])=>{if(node)node.hidden=!val});
  document.querySelectorAll('.tk-est,.tk-plus').forEach(x=>x.hidden=!val);
  const tfEstIn=document.querySelector('#tf input[type=number]');if(tfEstIn)tfEstIn.hidden=!val;
  if(board.classList.contains('on'))rank();
  if(typeof stats==='function')stats();
 };

 const ensureMasterBtns=()=>{
  let bar=featCard.querySelector('.feat-master');
  if(!bar){bar=el('div',featCard);bar.className='feat-master'}
  bar.textContent='';
  const offBtn=el('button',bar,isAr()?'إيقاف الكل (النسخة العادية)':'Turn off all (Simple mode)');
  offBtn.type='button';offBtn.className='off-all';
  offBtn.onclick=()=>setAll(false);
  const onBtn=el('button',bar,isAr()?'تفعيل الكل':'Turn on all');
  onBtn.type='button';onBtn.className='on-all';
  onBtn.onclick=()=>setAll(true);
 };

 // Ensure all 10 toggles & master buttons stay at the bottom whenever Features renders
 const ensureExtraToggles=()=>{
  const body=featCard.querySelector('div:not(.feat-master)');if(!body)return;
  const extras=[
   ['featInsights',isAr()?'التقرير الأسبوعي الذكي':'Smart Weekly Report',isAr()?'أفضل وقت تركيز، المادة المهملة، ومتوسط الجلسة':'Peak hours, neglected subject & avg duration'],
   ['featPlan',isAr()?'خطة الامتحان':'Exam Study Planner',isAr()?'توزيع الدروس على الأيام وتحديد درس دلوقتي (في المهام)':'Distribute lessons & show what to study next (in Tasks)'],
   ['featRooms',isAr()?'غرف المذاكرة اللايف':'Live Study Rooms',isAr()?'تايمر مشترك مع صحابك جوه الليدر بورد':'Shared timer with friends in Leaderboard'],
   ['featCheckin',isAr()?'سؤال آخر الجلسة':'End-of-session Check-in',isAr()?'يسألك خلّصت ولا لأ وتقييم تركيزك من 5':'Ask if you finished + 1–5 focus rating'],
   ['featTaskEst',isAr()?'تقدير وقت المهمة':'Task Session Estimates',isAr()?'يعرض عدد الجلسات الفعلية / المتوقعة لكل مهمة':'Track actual vs estimated sessions per task']
  ];
  extras.forEach(([key,title,desc])=>{
   const existing=body.querySelector(`[data-fkey="${key}"]`);
   if(existing){
    const b=existing.querySelector('.sw-meta b'),sm=existing.querySelector('.sw-meta small');
    if(b)b.textContent=title;if(sm)sm.textContent=desc;
    const chk=existing.querySelector('input');if(chk)chk.checked=S[key]!==false;
    return;
   }
   const r=el('div',body);r.className='sw-row';r.dataset.fkey=key;
   const meta=el('div',r);meta.className='sw-meta';el('b',meta,title);el('small',meta,desc);
   const lbl=el('label',r);lbl.className='sw-tgl';
   const inp=el('input',lbl);inp.type='checkbox';inp.checked=S[key]!==false;el('span',lbl);
   inp.onchange=()=>{
    S[key]=inp.checked;save();
    const elMap={featInsights:document.getElementById('insightsCard'),featPlan:document.getElementById('examPlanCard'),featRooms:document.querySelector('.room-box')};
    if(elMap[key])elMap[key].hidden=!inp.checked;
    if(key==='featTaskEst'){document.querySelectorAll('.tk-est,.tk-plus').forEach(x=>x.hidden=!inp.checked);const t=document.querySelector('#tf input[type=number]');if(t)t.hidden=!inp.checked}
   };
  });
  ensureMasterBtns();
 };

 ensureExtraToggles();
 document.addEventListener('click',e=>{
  if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(ensureExtraToggles,80);
 });
 after('openPage',n=>{if(n==='Settings')setTimeout(ensureExtraToggles,50)});
})();
