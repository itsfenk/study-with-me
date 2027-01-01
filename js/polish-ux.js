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

 // Subtle bottom-right version badge + one-tap update check
 window.SR_VERSION='v13.0.1 · قَبَس';
 (function(){
  const isAr=()=>typeof S!=='undefined'&&S.uiLang==='ar';
  if(document.getElementById('sr-ver-badge'))return;
  const b=document.createElement('button');
  b.id='sr-ver-badge';b.type='button';b.textContent='v13.0.1 · قَبَس';
  b.title=isAr()?'إصدار التطبيق — اضغط للتحقق من التحديثات':'App version — click to check for updates';
  b.onclick=async()=>{
   const msg=(m)=>typeof srToast==='function'?srToast(m):alert(m);
   try{
    if('serviceWorker' in navigator){
     const reg=await navigator.serviceWorker.getRegistration();
     if(reg){
      await reg.update();
      if(reg.waiting){
       reg.waiting.postMessage({type:'SKIP_WAITING'});
       msg(isAr()?'✨ جاري تحديث التطبيق لآخر نسخة...':'✨ Updating to the latest version...');
       setTimeout(()=>location.reload(),600);
       return;
      }
     }
    }
    msg(isAr()?`✓ أنت على آخر نسخة (${window.SR_VERSION})`:`✓ You are on the latest version (${window.SR_VERSION})`);
   }catch(e){
    msg(isAr()?`الإصدار الحالي: ${window.SR_VERSION}`:`Current version: ${window.SR_VERSION}`);
   }
  };
  document.body.append(b);
 })();

 // Seamless 1-click domain migration: study-room-vercel.vercel.app -> zaker-m3aya.vercel.app
 (function(){
  const OLD_HOST='study-room-vercel.vercel.app';
  const NEW_HOST='zaker-m3aya.vercel.app';
  const isAr=()=>typeof S!=='undefined'&&S.uiLang==='ar';
  // 1) Receiving side on zaker-m3aya.vercel.app: auto-read #migrate=... hash (never sent to server!)
  const h=location.hash||'';
  if(h.startsWith('#migrate=')){
   try{
    const raw=decodeURIComponent(h.slice(9));
    const data=JSON.parse(decodeURIComponent(escape(atob(raw))));
    history.replaceState(null,'',location.pathname+location.search);
    if(data&&data.n&&data.t){
     if(typeof S!=='undefined'){
      S.online={name:String(data.n),token:String(data.t)};
      S.name=String(data.n);
      if(data.log&&typeof data.log==='object'){S.log=S.log||{};for(const d in data.log)S.log[d]=Math.max(S.log[d]||0,+data.log[d]||0)}
      if(data.tc)S.tourCode=String(data.tc);
      if(data.tu)S.tourUnit=String(data.tu);
      if(data.tt&&typeof data.tt==='object')S.tourTokens=Object.assign({},S.tourTokens||{},data.tt);
      if(data.cur)S.cur=String(data.cur);
      if(typeof data.sc==='number')S.scene=data.sc;
      if(typeof data.in==='string')S.intent=data.in;
      if(typeof save==='function')save();
      if(typeof srToast==='function')srToast(isAr()?`✅ تم نقل حسابك (${data.n}) بنجاح على الدومين الجديد!`:`✅ Account (${data.n}) moved to the new domain!`);
      if(typeof api==='function'){
       api({name:data.n,token:data.t,log:S.log||{},pull:true}).then(j=>{
        if(j&&j.state){Object.assign(S,j.state);S._lastPull=j.stateAt;if(typeof save==='function')save();location.reload()}
        else if(typeof stats==='function'){stats();if(typeof rank==='function')rank()}
       }).catch(()=>{});
      }
     }
    }
   }catch(e){try{history.replaceState(null,'',location.pathname+location.search)}catch{}}
   return;
  }
  // 2) Sending side on study-room-vercel.vercel.app: show sleek 1-click transfer bar
  if(location.hostname===OLD_HOST&&!sessionStorage.getItem('sr_mig_hide')){
   const bar=document.createElement('div');bar.id='sr-migrate-bar';bar.dir=isAr()?'rtl':'ltr';
   const sp=document.createElement('span');
   sp.textContent=isAr()?'🚀 انتقلنا للدومين الجديد zaker-m3aya.vercel.app':'🚀 We moved to zaker-m3aya.vercel.app';
   const go=document.createElement('button');go.type='button';
   go.textContent=isAr()?'انقل حسابي بضغطة واحدة':'Move my account';
   go.onclick=()=>{
    try{
     const payload=S.online&&S.online.token?{n:S.online.name,t:S.online.token,log:S.log||{},tc:S.tourCode||'',tu:S.tourUnit||'',tt:S.tourTokens||{},cur:S.cur||'',sc:S.scene,in:S.intent||''}:null;
     if(!payload){location.href='https://'+NEW_HOST+'/';return;}
     const b64=btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
     location.href='https://'+NEW_HOST+'/#migrate='+encodeURIComponent(b64);
    }catch{location.href='https://'+NEW_HOST+'/'}
   };
   const x=document.createElement('button');x.type='button';x.className='sr-mig-x';x.textContent='×';
   x.onclick=()=>{sessionStorage.setItem('sr_mig_hide','1');bar.remove()};
   bar.append(sp,go,x);document.body.append(bar);
  }
 })();
