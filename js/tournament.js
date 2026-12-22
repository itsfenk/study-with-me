(()=>{
 /* Tournament (مسابقة / بطولة) inside Leaderboard — normal leaderboard time stays untouched */
 const isAr=()=>S.uiLang==='ar';
 let activeCode=S.tourCode||'';
 let viewUnit=S.tourUnit||'min'; // 'min' | 'hr' | 'day'
 let tourMode='join'; // 'join' | 'create'
 let tourData=null;
 let tourErr='';
 let tourBusy=false;

 const fmtNum=v=>{
  if(v>=100)return String(Math.round(v*10)/10);
  if(v>=10)return String(Math.round(v*10)/10);
  return String(Math.round(v*100)/100);
 };
 const toUnit=(mins,u=viewUnit)=>{
  const m=Math.max(0,+mins||0);
  if(u==='hr')return fmtNum(m/60);
  if(u==='day')return fmtNum(m/1440);
  return String(Math.round(m));
 };
 const unitLabel=(u=viewUnit)=>isAr()?(u==='hr'?'ساعة':u==='day'?'يوم':'دقيقة'):(u==='hr'?'hr':u==='day'?'day':'min');
 const convText=mins=>{
  const m=Math.max(0,Math.round(+mins||0));
  const h=(m/60).toFixed(m%60===0?0:1);
  const d=(m/1440).toFixed(m%1440===0?0:2);
  return isAr()?`${m} دقيقة = <b>${h}</b> ساعة = <b>${d}</b> يوم`:`${m} min = <b>${h}</b> hrs = <b>${d}</b> days`;
 };

 async function tourReq(payload){
  const r=await fetch('/api/board',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({
    action:'tournament',
    name:S.online?.name||S.name||'Guest',
    log:S.log,
    ...payload
   })
  });
  const j=await r.json().catch(()=>({error:isAr()?'السيرفر غير متاح محليًا. ارفع التطبيق على Vercel لتشغيل المسابقات الأونلاين.':'Server unavailable locally. Deploy to Vercel for live tournaments.'}));
  if(!r.ok||j.error)throw new Error(j.error||'Error');
  return j.tournament;
 }

 function ensureBox(){
  if(typeof board==='undefined'||!board)return null;
  let box=board.querySelector('.tour-box');
  if(!box){
   box=el('div',board);
   box.className='tour-box';
  }
  return box;
 }

 function renderTour(){
  const box=ensureBox();
  if(!box)return;
  box.dir=isAr()?'rtl':'ltr';
  box.textContent='';

  const head=el('div',box);head.className='tour-head';
  el('h3',head,isAr()?'🏆 المسابقة (Tournament)':'🏆 Tournament');

  if(activeCode&&tourData){
   const right=el('div',head);right.className='row';right.style.gap='6px';
   const cp=el('button',right,`🔑 ${tourData.code}`);
   cp.type='button';cp.className='tour-code-pill';
   cp.title=isAr()?'اضغط لنسخ كود المسابقة':'Click to copy tournament code';
   cp.onclick=()=>{
    navigator.clipboard?.writeText(tourData.code).catch(()=>{});
    cp.textContent=isAr()?'✓ اتنسخ':'✓ Copied';
    setTimeout(()=>{cp.textContent=`🔑 ${tourData.code}`},1200);
   };
   const rf=el('button',right,isAr()?'تحديث':'Refresh');rf.type='button';
   rf.onclick=()=>loadTour(activeCode);
   const lv=el('button',right,isAr()?'مغادرة':'Leave');lv.type='button';
   lv.onclick=async()=>{
    try{await tourReq({op:'leave',code:activeCode})}catch(e){}
    activeCode='';S.tourCode='';tourData=null;tourErr='';save();renderTour();
   };

   // Tournament summary + conversion
   const info=el('div',box);info.className='tour-conv';
   info.innerHTML=`<b>${tourData.name}</b> · ${isAr()?'الهدف':'Goal'}: ${convText(tourData.goalMin)} · ${tourData.allTime?(isAr()?'كل الوقت':'All time'):((isAr()?'بداية من ':'From ')+tourData.startDate)}`;

   // Display unit switcher (min / hr / day)
   const uRow=el('div',box);uRow.className='tour-units';
   [['min',isAr()?'دقائق':'Minutes'],['hr',isAr()?'ساعات':'Hours'],['day',isAr()?'أيام':'Days']].forEach(([u,lbl])=>{
    const b=el('button',uRow,lbl);b.type='button';
    b.className=viewUnit===u?'on':'';
    b.onclick=()=>{viewUnit=u;S.tourUnit=u;save();renderTour()};
   });

   // Standings list
   const list=el('div',box);list.className='tour-list';
   const mems=tourData.members||[];
   if(!mems.length){
    el('small',list,isAr()?'لسه مفيش مشاركين.':'No participants yet.');
   }else{
    mems.forEach((m,i)=>{
     const item=el('div',list);item.className='tour-item'+(m.done?' win':'');
     const top=el('div',item);top.className='tour-item-top';
     const medal=i===0?'🥇':i===1?'🥈':i===2?'🥉':`#${i+1}`;
     const nm=el('span',top,`${medal} ${m.name}${m.live?' 🟢':''}${m.done?' 🏆':''}`);
     nm.className='tour-name';
     el('span',top,`${toUnit(m.mins)} / ${toUnit(tourData.goalMin)} ${unitLabel()}`);
     const bar=el('div',item);bar.className='tour-bar';
     const fill=el('i',bar);fill.style.width=`${Math.min(100,m.pct||0)}%`;
     const meta=el('div',item);meta.className='tour-meta';
     const rem=Math.max(0,tourData.goalMin-m.mins);
     el('span',meta,m.done?(isAr()?'وصل للهدف!':'Goal reached!'):(isAr()?`باقي ${toUnit(rem)} ${unitLabel()}`:`${toUnit(rem)} ${unitLabel()} left`));
     el('span',meta,`${m.pct||0}%`);
    });
   }
   el('small',box,isAr()?'وقتك في الليدر بورد العام محسوب عادي من غير أي تغيير.':'Your regular leaderboard time stays counted normally.');
   if(tourErr){const er=el('p',box,tourErr);er.className='tour-err'}
   return;
  }

  // Not in a tournament: show Join (code) / Create tabs
  const tabs=el('div',box);tabs.className='tour-tabs';
  const tJoin=el('button',tabs,isAr()?'دخول بكود المسابقة':'Join with code');tJoin.type='button';
  tJoin.className=tourMode==='join'?'on':'';
  tJoin.onclick=()=>{tourMode='join';tourErr='';renderTour()};
  const tCreate=el('button',tabs,isAr()?'إنشاء مسابقة جديدة':'Create tournament');tCreate.type='button';
  tCreate.className=tourMode==='create'?'on':'';
  tCreate.onclick=()=>{tourMode='create';tourErr='';renderTour()};

  if(tourMode==='join'){
   const row=el('div',box);row.className='tour-row';
   const cin=el('input',row);cin.className='grow';
   cin.placeholder=isAr()?'اكتب كود المسابقة (مثال: TR7K2M)':'Enter tournament code (e.g. TR7K2M)';
   cin.maxLength=12;cin.value=activeCode;
   cin.style.textTransform='uppercase';
   const jBtn=el('button',row,tourBusy?(isAr()?'جاري الدخول...':'Joining...'):(isAr()?'دخول':'Join'));
   jBtn.type='button';jBtn.disabled=tourBusy;
   jBtn.onclick=async()=>{
    const code=cin.value.trim().toUpperCase();
    if(code.length<2){tourErr=isAr()?'اكتب كود مسابقة صحيح.':'Enter a valid code.';renderTour();return}
    tourBusy=true;tourErr='';renderTour();
    try{
     tourData=await tourReq({op:'join',code});
     activeCode=tourData.code;S.tourCode=activeCode;save();
    }catch(e){tourErr=e.message}
    tourBusy=false;renderTour();
   };
   const hint=el('small',box,isAr()?'وقتك في الليدر بورد العام بيفضل محسوب عادي، ودي خانة منفصلة لسباق المسابقة.':'Your regular leaderboard time is unaffected; this box tracks the tournament race separately.');
   hint.style.display='block';hint.style.color='var(--mute)';
  }else{
   const r1=el('div',box);r1.className='tour-row';
   const nin=el('input',r1);nin.className='grow';
   nin.placeholder=isAr()?'اسم المسابقة (مثال: تحدي الإخوة)':'Tournament name (e.g. Sibling Race)';
   nin.maxLength=20;

   const r2=el('div',box);r2.className='tour-row';
   const gin=el('input',r2);gin.type='number';gin.min='1';gin.value='2000';gin.style.width='110px';
   const usel=el('select',r2);
   [['min',isAr()?'دقيقة':'Minutes'],['hr',isAr()?'ساعة':'Hours'],['day',isAr()?'يوم':'Days']].forEach(([v,lbl])=>{
    const o=el('option',usel,lbl);o.value=v;
   });
   const conv=el('div',box);conv.className='tour-conv';
   const getGoalMin=()=>{
    const val=Math.max(0.1,+gin.value||0);
    return Math.round(usel.value==='hr'?val*60:usel.value==='day'?val*1440:val);
   };
   const updConv=()=>{conv.innerHTML=convText(getGoalMin())};
   gin.oninput=updConv;usel.onchange=updConv;updConv();

   const chkLbl=el('label',box);chkLbl.className='tour-chk';
   const chk=el('input',chkLbl);chk.type='checkbox';chk.checked=true;
   el('span',chkLbl,isAr()?'احسب من النهارده فقط (بداية عادلة للكل)':'Count from today only (fair start for everyone)');

   const cBtn=el('button',box,tourBusy?(isAr()?'جاري الإنشاء...':'Creating...'):(isAr()?'إنشاء المسابقة وتوليد الكود':'Create tournament & get code'));
   cBtn.type='button';cBtn.disabled=tourBusy;cBtn.style.width='100%';
   cBtn.onclick=async()=>{
    const goalMin=Math.max(10,getGoalMin());
    tourBusy=true;tourErr='';renderTour();
    try{
     tourData=await tourReq({
      op:'create',
      title:nin.value.trim()||(isAr()?'مسابقة المذاكرة':'Study Tournament'),
      goalMin,
      startDate:day(),
      allTime:!chk.checked
     });
     activeCode=tourData.code;S.tourCode=activeCode;save();
    }catch(e){tourErr=e.message}
    tourBusy=false;renderTour();
   };
  }

  if(tourErr){const er=el('p',box,tourErr);er.className='tour-err'}
 }

 async function loadTour(code){
  if(!code)return renderTour();
  try{
   const r=await fetch('/api/board?tour='+encodeURIComponent(code));
   const j=await r.json().catch(()=>({}));
   if(r.ok&&j.tournament){tourData=j.tournament;tourErr=''}
   else if(r.status===404){tourErr=j.error||(isAr()?'المسابقة مش موجودة.':'Tournament not found.');tourData=null}
  }catch(e){
   tourErr=isAr()?'مش قادر أوصل للسيرفر حاليًا (جرّب بعد الرفع على Vercel).':'Cannot reach server right now (works after deploying to Vercel).';
  }
  renderTour();
 }

 after('rank',()=>{
  renderTour();
  if(activeCode&&!tourData)loadTour(activeCode);
 });
 // Keep unit/language synced when user switches UI language
 document.addEventListener('click',e=>{
  if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(renderTour,40);
 });
})();
