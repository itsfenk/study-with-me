(()=>{
 const isAr=()=>S.uiLang==='ar';

 /* 0. Extra feature flag defaults (all ON by default, all toggleable in Settings -> Features) */
 ['featInsights','featPlan','featRooms','featCheckin','featTaskEst'].forEach(k=>{if(S[k]===undefined)S[k]=true});
 const fOn=k=>S[k]!==false;

 /* 1. Guarantee sky toggle button is mounted & visible */
 const mBtn=$('#modeBtn');
 if(mBtn){
  if(!mBtn.querySelector('.sky-toggle')){
   mBtn.innerHTML='<span class="sky-toggle" aria-hidden="true"><span class="sky-sun"></span><span class="sky-cloud c1"></span><span class="sky-cloud c2"></span><span class="sky-star s1"></span><span class="sky-star s2"></span><span class="sky-star s3"></span><span class="sky-star s4"></span></span>';
  }
 }

 /* 2. Move Subject Goals & Exam Study Planner from Progress -> Tasks */
 const tasksSec=document.querySelector('section[data-n="Tasks"]');
 const progSec=document.querySelector('section[data-n="Progress"]');
 const sgCard=document.getElementById('subGoalsCard')||(progSec?progSec.querySelector('.sgoal-wrap'):null);
 const planCard=document.getElementById('examPlanCard')||[...document.querySelectorAll('.card')].find(c=>/Exam Study Planner|خطة الامتحان/.test(c.querySelector('h3')?.textContent||'')||c.querySelector('.plan-ta'));
 const insCard=[...(progSec?progSec.querySelectorAll('.card'):[])].find(c=>/Smart Weekly Report|تقرير أسبوعي ذكي/.test(c.querySelector('h3')?.textContent||'')||c.querySelector('.ins-grid'));
 const slogCard=progSec?progSec.querySelector('.slog-wrap'):null;
 const calCard=progSec?progSec.querySelector('.cal-wrap'):null;
 const tlCard=progSec?progSec.querySelector('.tl-wrap'):null;

 if(tasksSec){
  if(sgCard)tasksSec.append(sgCard);
  if(planCard)tasksSec.append(planCard);
 }

 /* Ensure Subject Goals & Exam Planner render when Tasks tab is opened too */
 const triggerTasksRender=()=>{
  if(!tasksSec||!tasksSec.classList.contains('on'))return;
  if(sgCard)sgCard.hidden=!fOn('featSubGoals');
  if(planCard)planCard.hidden=!fOn('featPlan');
  // Re-invoke Progress renderers safely by temporarily toggling visibility check if needed
  if(sgCard&&fOn('featSubGoals'))renderSubjectGoalsInTasks();
  if(planCard&&fOn('featPlan'))renderExamPlanInTasks();
 };

 function renderSubjectGoalsInTasks(){
  if(window.srPaintSG){window.srPaintSG();return}
  const body=sgCard.querySelector('div');if(!body)return;
  const h3=sgCard.querySelector('h3');if(h3)h3.textContent=isAr()?'أهداف المواد':'Subject Goals';
  body.textContent='';
  S.subGoals=S.subGoals||{};
  const SUB_PAL=['#ffb866','#5fd4c9','#8cc657','#f4a7b9','#9fa8ff','#facc15','#fb7185','#38bdf8','#a3e635','#c084fc'];
  const sCol=n=>{let h=0;const s=String(n||'General');for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return SUB_PAL[h%SUB_PAL.length]};
  const form=el('form',body);form.className='sg-form';
  const inpS=el('input',form);inpS.type='text';inpS.placeholder=isAr()?'اسم المادة':'Subject name';inpS.setAttribute('list','subs');inpS.required=true;
  const inpH=el('input',form);inpH.type='number';inpH.min='0.5';inpH.max='100';inpH.step='0.5';inpH.placeholder=isAr()?'س/أسبوع':'hrs/wk';inpH.required=true;
  el('button',form,isAr()?'حفظ الهدف':'Save goal');
  form.onsubmit=e=>{e.preventDefault();const n=inpS.value.trim(),h=parseFloat(inpH.value);if(!n||!(h>0))return;S.subGoals[n]=h;save();renderSubjectGoalsInTasks()};
  const wk=new Set([0,1,2,3,4,5,6].map(i=>day(-i))),wm={};
  for(const s of S.sessions||[]){if(s&&wk.has(s.d)){const k=s.s||'General';wm[k]=(wm[k]||0)+(+s.m||0)}}
  const keys=Object.keys(S.subGoals);
  if(!keys.length){el('p',body,isAr()?'مفيش أهداف للمواد لسه. ضيف هدف أسبوعي فوق.':'No subject goals yet. Add a weekly target above.').className='tl-empty';return}
  keys.forEach(name=>{
   const goalH=+S.subGoals[name]||1,doneH=(wm[name]||0)/60,pct=Math.min(100,Math.round(doneH/goalH*100)),col=sCol(name);
   const it=el('div',body);it.className='sg-item';
   const top=el('div',it);top.className='sg-top';
   const nm=el('span',top);nm.className='sg-name';el('i',nm).style.background=col;nm.append(name);
   const rt=el('span',top);rt.style.cssText='display:inline-flex;align-items:center;gap:8px';
   el('span',rt,`${doneH.toFixed(1)} / ${goalH}h (${pct}%)`);
   const del=el('button',rt,'✕');del.className='sg-del';del.onclick=()=>{delete S.subGoals[name];save();renderSubjectGoalsInTasks()};
   const bar=el('div',it);bar.className='sg-bar';const fill=el('i',bar);fill.style.width=pct+'%';fill.style.background=col;
  });
 }

 function renderExamPlanInTasks(){
  // Delegate to unified multi-exam planner (subject-goals.js) so S.plan / S.exams / S.plans never conflict
  if(typeof window.srPaintEP==='function'){window.srPaintEP();return;}
  const body=planCard.querySelector('div');if(!body)return;
  const h3=planCard.querySelector('h3');if(h3)h3.textContent=isAr()?'خطة الامتحان':'Exam Study Planner';
  body.textContent='';
  const P=S.plan;
  if(P&&P.items&&P.items.length){
   const todayStr=day(),nextItem=P.items.find(x=>!x.done);
   if(nextItem){
    const nb=el('div',body);nb.className='plan-now';
    const lf=el('div',nb);el('small',lf,isAr()?'ذاكر إيه دلوقتي؟':'Study next:');el('b',lf,nextItem.n);
    const go=el('button',nb,isAr()?'ابدأها':'Focus');go.onclick=()=>{$('#intent').value=nextItem.n;snap();closePage()};
   }
   const dl=P.date?Math.max(0,Math.ceil((new Date(P.date+'T00:00')-new Date())/864e5)):0;
   el('small',body,isAr()?`${P.name} · باقي ${dl} يوم`:`${P.name} · ${dl} days left`);
   const ls=el('div',body);ls.className='plan-list';
   P.items.forEach(it=>{
    const r=el('div',ls);r.className='plan-item'+(it.done?' done':'');
    const cb=el('input',r);cb.type='checkbox';cb.checked=!!it.done;
    cb.onchange=()=>{it.done=cb.checked;save();renderExamPlanInTasks()};
    el('span',r,it.n);
    el('small',r,it.d===todayStr?(isAr()?'النهارده':'Today'):it.d);
   });
   const clr=el('button',body,isAr()?'مسح الخطة / خطة جديدة':'Clear / New plan');
   clr.style.cssText='margin-top:10px;font-size:12px;padding:6px 12px';
   clr.onclick=()=>{delete S.plan;save();renderExamPlanInTasks()};
   return;
  }
  const f=el('div',body);
  const r1=el('div',f);r1.className='row';
  const nm=el('input',r1);nm.placeholder=isAr()?'اسم الامتحان':'Exam name';nm.className='grow';
  const dt=el('input',r1);dt.type='date';dt.min=day();
  const ta=el('textarea',f);ta.className='plan-ta';ta.placeholder=isAr()?'اكتب الدروس (درس في كل سطر)…':'List topics (one per line)…';
  const gen=el('button',f,isAr()?'وزّع الدروس على الأيام':'Generate plan');
  gen.onclick=()=>{
   const lines=ta.value.split('\n').map(x=>x.trim()).filter(Boolean);if(!lines.length||!dt.value)return;
   const daysAvail=Math.max(1,Math.ceil((new Date(dt.value+'T00:00')-new Date())/864e5));
   S.plan={name:nm.value.trim()||(isAr()?'امتحان':'Exam'),date:dt.value,items:lines.map((n,i)=>{const d=new Date();d.setDate(d.getDate()+Math.floor(i*daysAvail/lines.length));return{n,d:d.toLocaleDateString('en-CA'),done:false}})};
   save();renderExamPlanInTasks();
  };
 }

 /* 3. Complete ALL 10 feature toggle switches inside Settings -> Features */
 const featCard=[...st.querySelectorAll('.card')].find(c=>c.dataset.key==='Features'||/Features|المميزات/.test(c.querySelector('h3')?.textContent||''));
 function applyAllFeatVis(){
  if(calCard)calCard.hidden=!fOn('featCal');
  if(tlCard)tlCard.hidden=!fOn('featTl');
  if(slogCard)slogCard.hidden=!fOn('featLog');
  if(insCard)insCard.hidden=!fOn('featInsights');
  if(sgCard)sgCard.hidden=!fOn('featSubGoals');
  if(planCard)planCard.hidden=!fOn('featPlan');
  const rb=document.querySelector('.room-box');if(rb)rb.hidden=!fOn('featRooms');
  document.querySelectorAll('.tk-est,.tk-plus').forEach(x=>x.hidden=!fOn('featTaskEst'));
  const tfEstIn=document.querySelector('#tf input[type=number]');if(tfEstIn)tfEstIn.hidden=!fOn('featTaskEst');
 }
 function addMissingFeatToggles(){
  if(!featCard)return;
  const body=featCard.querySelector('div');if(!body)return;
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
    const chk=existing.querySelector('input');if(chk)chk.checked=fOn(key);
    return;
   }
   const r=el('div',body);r.className='sw-row';r.dataset.fkey=key;
   const meta=el('div',r);meta.className='sw-meta';el('b',meta,title);el('small',meta,desc);
   const lbl=el('label',r);lbl.className='sw-tgl';
   const inp=el('input',lbl);inp.type='checkbox';inp.checked=fOn(key);el('span',lbl);
   inp.onchange=()=>{S[key]=inp.checked;save();applyAllFeatVis();triggerTasksRender()};
  });
 }

 /* 4. Enhance Session Log to display end-of-session check-in (done + 1-5 stars) */
 function decorateSessionLog(){
  if(!slogCard||!fOn('featLog'))return;
  const rows=slogCard.querySelectorAll('.slog-row');
  const latest=(S.sessions||[]).slice().reverse().slice(0,80);
  rows.forEach((row,i)=>{
   if(row.querySelector('.slog-ci'))return;
   const s=latest[i];if(!s||(!s.done&&!s.focus))return;
   const main=row.querySelector('.slog-main');if(!main)return;
   const ci=el('div',main);ci.className='slog-ci';
   if(s.done){
    const map=isAr()?{yes:'آه ✓',part:'جزء ◐',no:'لأ ✕'}:{yes:'Done ✓',part:'Partly ◐',no:'No ✕'};
    const sp=el('span',ci,map[s.done]||s.done);sp.className='ci-'+s.done;
   }
   if(s.focus){
    const f=+s.focus||0;
    const st=el('span',ci,'★'.repeat(f)+'☆'.repeat(Math.max(0,5-f)));st.className='ci-stars';
   }
  });
 }

 /* 5. Polish Streak card inside Settings */
 const streakCard=[...st.querySelectorAll('.card')].find(c=>c.dataset.key==='Streak'||/Streak|الاستمرارية/.test(c.querySelector('h3')?.textContent||''));
 let stkHeroVal=null,stkHeroSub=null;
 if(streakCard&&!streakCard.querySelector('.stk-hero')){
  const hero=el('div');hero.className='stk-hero';
  const lf=el('div',hero);
  stkHeroVal=el('b',lf,'🔥 0');
  stkHeroSub=el('small',lf,isAr()?'أيام متتالية · درع حماية ليوم واحد كل 7 أيام':'day streak · 1-day shield every 7 days');
  const h3=streakCard.querySelector('h3');if(h3)h3.after(hero);
  const oldRow=streakCard.querySelector('.row');
  if(oldRow)oldRow.classList.add('stk-row');
 }
 const updateStkHero=()=>{
  if(!stkHeroVal)return;
  const n=streak(S.log);
  stkHeroVal.textContent=isAr()?`🔥 ${n} ${n===1?'يوم':'أيام'}`:`🔥 ${n} day${n===1?'':'s'}`;
  if(stkHeroSub)stkHeroSub.textContent=isAr()?'أيام متتالية · درع حماية ليوم واحد كل 7 أيام':'day streak · 1-day shield every 7 days';
 };

 /* 6. Debounced AUTO cloud sync (ALL 55 state keys + last 500 sessions) + auto-pull once on load */
 const SYNC_KEYS=['tasks', 'park', 'revs', 'sub', 'subGoals', 'plan', 'plans', 'exam', 'exams', 'calTiers', 'goal', 'tech', 'cf', 'cb', 'cl', 'cn', 'theme', 'treeStyle', 'mode', 'ui', 'uiLang', 'keys', 'resources', 'breakLinks', 'rewards', 'wirdUrl', 'wirdDoneDay', 'breakLog', 'trophies', 'tourCode', 'tourUnit', 'tourTokens', 'cur', 'scene', 'intent', 'auto', 'away', 'bi', 'buddy', 'calcDays', 'calcHrs', 'clock', 'featCheckin', 'followRoom', 'font', 'fx', 'lang', 'lastEnergy', 'lbRange', 'notif', 'nudgeTab', 'revMastered', 'room', 'trees', 'calMode', 'groupCode', 'groups', 'groupTokens', 'tours', 'tourArchive', 'telemetry', 'subjects', 'awayUpdated', 'avatar', 'activeMode', 'activities', 'activeActs', 'actLog', 'playCfg', 'featHeatmap'].map(String);
 window.SR_SYNC_KEYS=SYNC_KEYS;
 let autoSyncT=null,pulled=false;
 const pullCloud=async()=>{
  const j=await api({...S.online,log:S.log,pull:true});
  if(j.state&&j.stateAt>(S._lastPull||0)){
   const localAwayTs=+S.awayUpdated||0, cloudAwayTs=+j.state.awayUpdated||0;
   for(const k of SYNC_KEYS){
    if(!(k in j.state)||j.state[k]===undefined)continue;
    if(k==='tourTokens'&&j.state[k]&&typeof j.state[k]==='object'){
     S.tourTokens=Object.assign({},S.tourTokens||{},j.state[k]);
    }else if(k==='away'){
     if(localAwayTs>cloudAwayTs||(S.away&&!j.state.away&&!cloudAwayTs))continue;
     S.away=j.state.away;
    }else if(k==='awayUpdated'){
     S.awayUpdated=Math.max(localAwayTs,cloudAwayTs);
    }else if(k==='telemetry'){
     continue;
    }else{
     S[k]=j.state[k];
    }
   }
   if(Array.isArray(j.state.telemetry)){
    const seenT=new Set((S.telemetry||[]).map(x=>x&&x.t));
    S.telemetry=(S.telemetry||[]).concat(j.state.telemetry.filter(x=>x&&typeof x==='object'&&!seenT.has(x.t))).sort((a,b)=>((a&&a.t)||0)-((b&&b.t)||0)).slice(-240);
   }
   if(Array.isArray(j.state.sessions)){
    /* v9.11: merge by timestamp instead of replace-by-length so history is never dropped */
    const seen=new Set((S.sessions||[]).map(s=>s&&s.t));
    S.sessions=(S.sessions||[]).concat(j.state.sessions.filter(s=>s&&typeof s==='object'&&!seen.has(s.t))).sort((a,b)=>((a&&a.t)||0)-((b&&b.t)||0)).slice(-500);
   }
   S._lastPull=j.stateAt;
  }
  for(const d in j.log)S.log[d]=Math.max(S.log[d]||0,j.log[d]);
  pulled=true;writeState();
 };
 const buildCloudPayload=()=>{
  const out={};
  for(const k of SYNC_KEYS){
   if(S[k]===undefined)continue;
   out[k]=k==='breakLog'?(S.breakLog||[]).slice(0,40):k==='telemetry'?(S.telemetry||[]).slice(-240):S[k];
  }
  out.sessions=(S.sessions||[]).slice(-500);
  return out;
 };
 after('save',()=>{
  if(!S.online)return;
  clearTimeout(autoSyncT);
  autoSyncT=setTimeout(async()=>{
   try{
    if(!pulled)await pullCloud(); // never overwrite the cloud copy before reading it
    const j=await api({...S.online,log:S.log,live:run&&!brk,state:buildCloudPayload()});
    if(j.stateAt)S._lastPull=j.stateAt;
    if(j&&j.log)for(const d in j.log)S.log[d]=Math.max(S.log[d]||0,j.log[d]);
    writeState();
   }catch(e){}
  },8000);
 });

 /* Auto-pull cloud state once on page load if online */
 if(S.online&&navigator.onLine){
  setTimeout(async()=>{
   try{await pullCloud();lists();stats();triggerTasksRender()}catch(e){}
  },1800);
 }

 /* 7. Respect featCheckin on end-of-session check-in */
 const sd=$('#sessDlg');

 /* 8. Live Room: add optional "Follow room timer" checkbox */
 const enhanceRoomBox=()=>{
  const rb=board.querySelector('.room-box');if(!rb||rb.querySelector('.rm-follow')||!fOn('featRooms'))return;
  const lb=el('label',rb);lb.className='rm-follow';lb.style.cssText='display:flex;align-items:center;gap:6px;font-size:12px;color:var(--mute);margin-top:6px';
  const cb=el('input',lb);cb.type='checkbox';cb.checked=!!S.followRoom;
  cb.onchange=()=>{S.followRoom=cb.checked;save()};
  lb.append(isAr()?'مزامنة التايمر الأساسي مع الغرفة':'Sync main timer with room');
 };

 /* Hook everything smoothly */
 after('rank',()=>{enhanceRoomBox()});
 after('openPage',n=>{
  setTimeout(()=>{
   applyAllFeatVis();addMissingFeatToggles();updateStkHero();
   if(n==='Tasks')triggerTasksRender();
   if(n==='Progress')decorateSessionLog();
   if(n==='Leaderboard')enhanceRoomBox();
  },40);
 });
 after('stats',()=>{updateStkHero();if(progSec.classList.contains('on'))decorateSessionLog()});
 const _tabsEl=$('#tabs');
 if(_tabsEl)_tabsEl.addEventListener('click',()=>setTimeout(()=>{applyAllFeatVis();triggerTasksRender();decorateSessionLog()},40));
 document.addEventListener('click',e=>{
  if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(()=>{addMissingFeatToggles();updateStkHero();triggerTasksRender()},60);
 });

 addMissingFeatToggles();
 applyAllFeatVis();
 updateStkHero();
 triggerTasksRender();
})();
