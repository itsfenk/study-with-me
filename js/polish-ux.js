(()=>{
 /* UX Polish:
    1. Enhance every input[type="date"] with non-clipped layout, localized preview, and quick-pick chips
    2. Add inline ✏️ Edit button to Tasks so users can rename any task without deleting it
 */
 const isAr=()=>S.uiLang==='ar';
 const fmtDate=val=>{
  if(!/^\d{4}-\d\d-\d\d$/.test(val||''))return '';
  try{
   const d=new Date(val+'T12:00');
   return d.toLocaleDateString(isAr()?'ar-EG':'en-US',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
  }catch{return val}
 };

 function enhanceDates(){
  document.querySelectorAll('input[type="date"]').forEach(inp=>{
   if(inp.dataset.enhanced==='1'){
    // Update localized preview only when text actually changed
    const pr=inp.parentNode?.querySelector('.date-pretty');
    const next=fmtDate(inp.value);
    if(pr&&pr.textContent!==next)pr.textContent=next;
    return;
   }
   inp.dataset.enhanced='1';
   const wrap=document.createElement('span');
   wrap.className='date-enhance';
   inp.parentNode.insertBefore(wrap,inp);
   wrap.append(inp);

   const pretty=el('small',wrap,fmtDate(inp.value));
   pretty.className='date-pretty';

   const isFuture=!!inp.min&&!inp.max;
   const presets=isFuture
    ?[[1,isAr()?'غدًا':'Tomorrow'],[7,isAr()?'+7 أيام':'+7d'],[14,isAr()?'+14 يوم':'+14d'],[30,isAr()?'+30 يوم':'+30d']]
    :[[0,isAr()?'اليوم':'Today'],[-1,isAr()?'أمس':'Yesterday'],[-2,isAr()?'قبل يومين':'2d ago']];

   const chips=el('div',wrap);chips.className='date-chips';
   const syncChips=()=>{
    const next=fmtDate(inp.value);
    if(pretty.textContent!==next)pretty.textContent=next;
    chips.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.d===inp.value));
   };
   presets.forEach(([off,lbl])=>{
    const dStr=day(off);
    const b=el('button',chips,lbl);b.type='button';b.dataset.d=dStr;
    b.onclick=()=>{
     inp.value=dStr;
     inp.dispatchEvent(new Event('input',{bubbles:true}));
     inp.dispatchEvent(new Event('change',{bubbles:true}));
     syncChips();
    };
   });
   inp.addEventListener('input',syncChips);
   inp.addEventListener('change',syncChips);
   syncChips();
  });
 }

 // Add inline ✏️ Edit button to every task in #tasks
 function enhanceTasks(){
  const ul=$('#tasks');if(!ul||!Array.isArray(S.tasks))return;
  [...ul.querySelectorAll('li')].forEach((li,i)=>{
   if(li.querySelector('.task-edit')||!S.tasks[i])return;
   const ed=document.createElement('button');
   ed.type='button';ed.className='task-edit';ed.textContent='✏️';
   ed.title=isAr()?'تعديل المهمة':'Edit task';
   ed.onclick=e=>{
    e.stopPropagation();
    const cur=S.tasks[i];if(!cur)return;
    const nxt=prompt(isAr()?'عدّل اسم المهمة:':'Edit task name:',cur.n);
    if(nxt!==null&&nxt.trim()){cur.n=nxt.trim();save();lists();enhanceTasks()}
   };
   const last=li.querySelector('button:last-of-type');
   if(last)li.insertBefore(ed,last);else li.append(ed);
  });
 }

 // Keep enhanced on load, page open, list redraws, and language switch
 enhanceDates();
 enhanceTasks();
 after('lists',()=>setTimeout(enhanceTasks,10));
 after('openPage',()=>setTimeout(()=>{enhanceDates();enhanceTasks()},30));
 after('stats',()=>setTimeout(enhanceDates,30));
 const side=$('#side');
 let moBusy=false;
 const mo=new MutationObserver(()=>{
  if(moBusy||!side)return;
  if(!side.querySelector('input[type="date"]:not([data-enhanced="1"])'))return;
  moBusy=true;
  try{enhanceDates()}finally{moBusy=false}
 });
 if(side)mo.observe(side,{childList:true,subtree:true});
 document.addEventListener('click',e=>{
  if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(()=>{
   document.querySelectorAll('input[type="date"]').forEach(i=>{
    const p=i.parentNode?.querySelector('.date-pretty');
    if(p)p.textContent=fmtDate(i.value);
   });
  },50);
 });
})();
