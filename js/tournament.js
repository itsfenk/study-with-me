(()=>{
 /* Tournament (مسابقة / بطولة) — Multi-tournament + Edit + Extend + Rematch + Archive */
 const isAr=()=>S.uiLang==='ar';
 let activeCode=S.tourCode||'';
 let viewUnit=S.tourUnit||'min';
 let tourMode='join'; // 'join' | 'create'
 let panel=''; // '' | 'edit' | 'extend' | 'rematch'
 let tourData=null;
 let tourErr='';
 let tourBusy=false;

 const ensureLists=()=>{
  if(!Array.isArray(S.tours))S.tours=[];
  if(!Array.isArray(S.tourArchive))S.tourArchive=[];
  if(activeCode&&!S.tours.some(t=>t.code===activeCode)&&tourData){
   S.tours.unshift({code:activeCode,name:tourData.name||activeCode});
  }
 };
 const rememberTour=(t)=>{
  if(!t||!t.code)return;
  ensureLists();
  const idx=S.tours.findIndex(x=>x.code===t.code);
  const entry={code:t.code,name:t.name||t.code};
  if(idx>=0)S.tours[idx]=entry;else S.tours.unshift(entry);
  S.tours=S.tours.slice(0,15);
 };
 const archiveFinished=(t)=>{
  if(!t||t.status!=='finished')return;
  ensureLists();
  const key=`${t.code}:${t.startedAt||0}:${t.endsAt||0}`;
  if(S.tourArchive.some(a=>a.key===key))return;
  const mems=(t.members||[]).map(m=>({name:m.name,mins:Math.round(+m.mins||0),pct:+m.pct||0,winner:!!m.winner}));
  S.tourArchive.unshift({
   key,code:t.code,name:t.name,goalMin:t.goalMin,durationDays:t.durationDays||0,
   startedAt:t.startedAt||0,endsAt:t.endsAt||Date.now(),
   winner:mems[0]?{name:mems[0].name,mins:mems[0].mins}:null,
   members:mems
  });
  S.tourArchive=S.tourArchive.slice(0,30);
  save();
 };

 const fmtNum=v=>v>=100?String(Math.round(v*10)/10):v>=10?String(Math.round(v*10)/10):String(Math.round(v*100)/100);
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
 const fmtLeft=endsAt=>{
  const ms=Math.max(0,endsAt-Date.now());
  const d=Math.floor(ms/86400000);
  const h=Math.floor((ms%86400000)/3600000);
  const m=Math.floor((ms%3600000)/60000);
  if(d>0)return isAr()?`باقي ${d} يوم و${h} ساعة`:`${d}d ${h}h left`;
  if(h>0)return isAr()?`باقي ${h} ساعة و${m} دقيقة`:`${h}h ${m}m left`;
  return isAr()?`باقي ${m} دقيقة`:`${m}m left`;
 };
 const fmtDate=ts=>{
  if(!ts)return '';
  try{return new Date(ts).toLocaleDateString(isAr()?'ar-EG':'en-US',{day:'numeric',month:'short',year:'numeric'})}
  catch{return ''}
 };

 async function tourReq(payload){
  const r=await fetch('/api/board',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({
    action:'tournament',
    name:S.online?.name||S.name||'Guest',
    token:(payload&&payload.code&&(S.tourTokens||{})[payload.code])||S.online?.token||'',
    log:S.log,
    today:day(),
    ...payload
   })
  });
  const j=await r.json().catch(()=>({error:isAr()?'السيرفر غير متاح محليًا.':'Server unavailable locally.'}));
  if(!r.ok||j.error)throw new Error(j.error||'Error');
  if((j.hostToken||j.memberToken)&&j.tournament&&j.tournament.code){
   S.tourTokens=S.tourTokens||{};
   S.tourTokens[j.tournament.code]=j.hostToken||j.memberToken;
   save();
  }
  if(j.tournament){rememberTour(j.tournament);archiveFinished(j.tournament);}
  return j.tournament;
 }

 function ensureBox(){
  if(typeof board==='undefined'||!board)return null;
  let box=board.querySelector('.tour-box');
  if(!box){box=el('div',board);box.className='tour-box';}
  return box;
 }

 function renderArchive(box){
  ensureLists();
  if(!S.tourArchive.length)return;
  const det=el('details',box);det.className='tour-archive';
  const sum=el('summary',det,isAr()?`📜 سجل المسابقات المنتهية (${S.tourArchive.length})`:`📜 Finished Tournaments Archive (${S.tourArchive.length})`);
  const list=el('div',det);list.className='tour-arch-list';
  S.tourArchive.forEach((a,idx)=>{
   const c=el('div',list);c.className='tour-arch-item';
   const top=el('div',c);top.className='tour-arch-top';
   el('b',top,a.name||a.code);
   el('small',top,`${fmtDate(a.endsAt)}${a.code?` · ${a.code}`:''}`);
   const sub=el('div',c);sub.className='tour-arch-meta';
   const winTxt=a.winner&&a.winner.mins>0
    ?(isAr()?`🏆 البطل: ${a.winner.name} (${toUnit(a.winner.mins)} ${unitLabel()})`:`🏆 Winner: ${a.winner.name} (${toUnit(a.winner.mins)} ${unitLabel()})`)
    :(isAr()?'بدون نقاط مسجلة':'No points recorded');
   el('span',sub,winTxt);
   const gTxt=isAr()?`الهدف: ${toUnit(a.goalMin)} ${unitLabel()}`:`Goal: ${toUnit(a.goalMin)} ${unitLabel()}`;
   el('span',sub,gTxt);
   if((a.members||[]).length>1){
    const row=el('div',c);row.className='tour-arch-mems';
    a.members.forEach((m,i)=>{
     el('span',row,`${i===0?'🥇':i===1?'🥈':i===2?'🥉':`#${i+1}`} ${m.name}: ${toUnit(m.mins)} ${unitLabel()}`);
    });
   }
  });
 }

 function renderPills(box){
  ensureLists();
  if(!S.tours.length&&!activeCode)return;
  const bar=el('div',box);bar.className='tour-pills';
  S.tours.forEach(t=>{
   const b=el('button',bar,t.name||t.code);b.type='button';
   b.className=(activeCode===t.code&&tourData)?'on':'';
   b.onclick=()=>{
    activeCode=t.code;S.tourCode=activeCode;panel='';tourErr='';save();
    loadTour(activeCode);
   };
  });
  const nw=el('button',bar,isAr()?'+ مسابقة جديدة':'+ New');nw.type='button';nw.className='tour-pill-new';
  nw.onclick=()=>{activeCode='';tourData=null;panel='';tourMode='create';tourErr='';renderTour()};
  const jn=el('button',bar,isAr()?'دخول بكود':'Join code');jn.type='button';jn.className='tour-pill-new';
  jn.onclick=()=>{activeCode='';tourData=null;panel='';tourMode='join';tourErr='';renderTour()};
 }

 function renderHostPanel(box){
  if(!panel||!tourData)return;
  const card=el('div',box);card.className='tour-panel';
  if(panel==='edit'){
   el('b',card,isAr()?'✏️ تعديل بيانات المسابقة':'✏️ Edit Tournament');
   const r1=el('div',card);r1.className='tour-row';
   const nin=el('input',r1);nin.className='grow';nin.maxLength=20;nin.value=tourData.name||'';
   nin.placeholder=isAr()?'اسم المسابقة':'Tournament name';
   const r2=el('div',card);r2.className='tour-row';
   const gin=el('input',r2);gin.type='number';gin.min='10';gin.value=String(tourData.goalMin||2000);gin.style.width='110px';
   el('small',r2,isAr()?'دقيقة':'min').style.color='var(--mute)';
   const din=el('input',r2);din.type='number';din.min='0';din.max='365';din.value=String(tourData.durationDays||0);din.style.width='82px';
   el('small',r2,isAr()?'يوم (0 = مفتوحة)':'days (0 = open)').style.color='var(--mute)';
   const acts=el('div',card);acts.className='tour-row';
   const sv=el('button',acts,tourBusy?'...':(isAr()?'حفظ التعديل':'Save'));sv.type='button';sv.className='tour-btn-pri';sv.disabled=tourBusy;
   sv.onclick=async()=>{
    tourBusy=true;tourErr='';renderTour();
    try{tourData=await tourReq({op:'edit',code:activeCode,title:nin.value.trim(),goalMin:+gin.value,durationDays:+din.value});panel=''}
    catch(e){tourErr=e.message}
    tourBusy=false;renderTour();
   };
   const cn=el('button',acts,isAr()?'إلغاء':'Cancel');cn.type='button';cn.onclick=()=>{panel='';renderTour()};
  }else if(panel==='extend'){
   el('b',card,isAr()?'⏩ استكمال المسابقة بزيادة (بنفس الأشخاص والنقاط)':'⏩ Extend Tournament (keep scores & members)');
   const r1=el('div',card);r1.className='tour-row';
   el('small',r1,isAr()?'+ زيادة الهدف:':'+ Add goal:').style.color='var(--mute)';
   const ag=el('input',r1);ag.type='number';ag.min='0';ag.value='1000';ag.style.width='100px';
   const au=el('select',r1);
   [['min',isAr()?'دقيقة':'min'],['hr',isAr()?'ساعة':'hr'],['day',isAr()?'يوم':'day']].forEach(([v,l])=>{const o=el('option',au,l);o.value=v});
   const r2=el('div',card);r2.className='tour-row';
   el('small',r2,isAr()?'+ زيادة المدة (أيام):':'+ Extra days:').style.color='var(--mute)';
   const ad=el('input',r2);ad.type='number';ad.min='0';ad.max='365';ad.value='7';ad.style.width='82px';
   const acts=el('div',card);acts.className='tour-row';
   const go=el('button',acts,tourBusy?'...':(isAr()?'استكمال الآن':'Extend Now'));go.type='button';go.className='tour-btn-pri';go.disabled=tourBusy;
   go.onclick=async()=>{
    const val=Math.max(0,+ag.value||0);
    const addGoalMin=Math.round(au.value==='hr'?val*60:au.value==='day'?val*1440:val);
    tourBusy=true;tourErr='';renderTour();
    try{tourData=await tourReq({op:'extend',code:activeCode,addGoalMin,addDays:+ad.value||0});panel=''}
    catch(e){tourErr=e.message}
    tourBusy=false;renderTour();
   };
   const cn=el('button',acts,isAr()?'إلغاء':'Cancel');cn.type='button';cn.onclick=()=>{panel='';renderTour()};
  }else if(panel==='rematch'){
   el('b',card,isAr()?'🔁 مسابقة جديدة بنفس الأشخاص (القديمة هتتحفظ في السجل)':'🔁 Rematch with same members (archives current one)');
   const r1=el('div',card);r1.className='tour-row';
   const nin=el('input',r1);nin.className='grow';nin.maxLength=20;nin.value=((tourData.name||'').replace(/\s*#\d+$/,'')+' #2').slice(0,20);
   const r2=el('div',card);r2.className='tour-row';
   el('small',r2,isAr()?'الهدف:':'Goal:').style.color='var(--mute)';
   const gin=el('input',r2);gin.type='number';gin.min='10';gin.value=String(tourData.goalMin||2000);gin.style.width='100px';
   el('small',r2,isAr()?'دقيقة · المدة:':'min · Days:').style.color='var(--mute)';
   const din=el('input',r2);din.type='number';din.min='0';din.max='365';din.value=String(tourData.durationDays||7);din.style.width='74px';
   const acts=el('div',card);acts.className='tour-row';
   const go=el('button',acts,tourBusy?'...':(isAr()?'ابدأ المسابقة الجديدة من 0':'Start Rematch from 0'));go.type='button';go.className='tour-btn-pri';go.disabled=tourBusy;
   go.onclick=async()=>{
    archiveFinished(tourData);
    tourBusy=true;tourErr='';renderTour();
    try{
     const next=await tourReq({op:'rematch',code:activeCode,title:nin.value.trim(),goalMin:+gin.value,durationDays:+din.value,startNow:true});
     tourData=next;activeCode=next.code;S.tourCode=activeCode;panel='';save();
     if(typeof srToast==='function')srToast(isAr()?`🎉 بدأت المسابقة الجديدة! الكود: ${next.code}`:`🎉 Rematch started! Code: ${next.code}`);
    }catch(e){tourErr=e.message}
    tourBusy=false;renderTour();
   };
   const cn=el('button',acts,isAr()?'إلغاء':'Cancel');cn.type='button';cn.onclick=()=>{panel='';renderTour()};
  }
 }

 function renderTour(){
  const box=ensureBox();
  if(!box)return;
  box.dir=isAr()?'rtl':'ltr';
  box.textContent='';
  ensureLists();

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
    S.tours=S.tours.filter(x=>x.code!==activeCode);
    activeCode=S.tours[0]?.code||'';S.tourCode=activeCode;tourData=null;panel='';tourErr='';save();
    if(activeCode)loadTour(activeCode);else renderTour();
   };

   renderPills(box);

   const status=tourData.status||'active';
   const banner=el('div',box);banner.className=`tour-status ${status}`;
   if(status==='waiting'){
    banner.textContent=isAr()
     ?'⏳ في انتظار البداية — ابعت الكود لإخواتك/صحابك، ولما الكل يدخل اضغط «ابدأ المسابقة» وهيبدأ العد من الصفر!'
     :'⏳ Lobby open — share the code, then press "Start Tournament" when everyone joins. Everyone starts at 0!';
   }else if(status==='finished'){
    archiveFinished(tourData);
    const top=tourData.members?.[0];
    banner.textContent=isAr()
     ?`🏁 انتهت المسابقة!${top&&top.mins>0?` البطل: ${top.name} 🏆 (${toUnit(top.mins)} ${unitLabel()})`:''}`
     :`🏁 Tournament finished!${top&&top.mins>0?` Winner: ${top.name} 🏆 (${toUnit(top.mins)} ${unitLabel()})`:''}`;
   }else{
    banner.textContent=tourData.endsAt
     ?(isAr()?`🟢 شغّالة الآن · ${fmtLeft(tourData.endsAt)}`:`🟢 Live · ${fmtLeft(tourData.endsAt)}`)
     :(isAr()?'🟢 شغّالة الآن · سباق مفتوح لحد ما حد يوصل للهدف':'🟢 Live · Open race until someone hits the goal');
   }

   // Action bar: Edit / Extend / Rematch (host-authenticated on server)
   const acts=el('div',box);acts.className='tour-actions';
   const bEd=el('button',acts,isAr()?'✏️ تعديل':'✏️ Edit');bEd.type='button';
   bEd.className=panel==='edit'?'on':'';bEd.onclick=()=>{panel=panel==='edit'?'':'edit';renderTour()};
   const bEx=el('button',acts,isAr()?'⏩ استكمال بزيادة':'⏩ Extend');bEx.type='button';
   bEx.className=panel==='extend'?'on':'';bEx.onclick=()=>{panel=panel==='extend'?'':'extend';renderTour()};
   const bRm=el('button',acts,isAr()?'🔁 جديدة بنفس الأشخاص':'🔁 Rematch');bRm.type='button';
   bRm.className=panel==='rematch'?'on':'';bRm.onclick=()=>{panel=panel==='rematch'?'':'rematch';renderTour()};

   renderHostPanel(box);

   if(status==='waiting'){
    const startBtn=el('button',box,tourBusy?(isAr()?'جاري البدء...':'Starting...'):(isAr()?'🚀 ابدأ المسابقة الآن (العد من 0)':'🚀 Start Tournament Now (from 0)'));
    startBtn.type='button';startBtn.className='tour-start-btn';startBtn.disabled=tourBusy;
    startBtn.onclick=async()=>{
     tourBusy=true;tourErr='';renderTour();
     try{tourData=await tourReq({op:'start',code:activeCode})}catch(e){tourErr=e.message}
     tourBusy=false;renderTour();
    };
   }

   const info=el('div',box);info.className='tour-conv';
   const durTxt=tourData.durationDays>0
    ?(isAr()?`المدة: ${tourData.durationDays} يوم`:`Duration: ${tourData.durationDays} days`)
    :(isAr()?'بدون حد زمني':'No time limit');
   el('b',info,tourData.name);
   info.append(' · '+(isAr()?'الهدف':'Goal')+': ');
   info.insertAdjacentHTML('beforeend',convText(tourData.goalMin));
   info.append(' · '+durTxt);

   const uRow=el('div',box);uRow.className='tour-units';
   [['min',isAr()?'دقائق':'Minutes'],['hr',isAr()?'ساعات':'Hours'],['day',isAr()?'أيام':'Days']].forEach(([u,lbl])=>{
    const b=el('button',uRow,lbl);b.type='button';
    b.className=viewUnit===u?'on':'';
    b.onclick=()=>{viewUnit=u;S.tourUnit=u;save();renderTour()};
   });

   const list=el('div',box);list.className='tour-list';
   const mems=tourData.members||[];
   if(!mems.length){
    el('small',list,isAr()?'لسه مفيش مشاركين.':'No participants yet.');
   }else{
    mems.forEach((m,i)=>{
     const isWin=m.done||m.winner;
     const item=el('div',list);item.className='tour-item'+(isWin?' win':'');
     const top=el('div',item);top.className='tour-item-top';
     const medal=status==='waiting'?'👤':i===0?'🥇':i===1?'🥈':i===2?'🥉':`#${i+1}`;
     const nm=el('span',top,`${medal} ${m.name}${m.live?' 🟢':''}${isWin?' 🏆':''}`);
     nm.className='tour-name';
     el('span',top,`${toUnit(m.mins)} / ${toUnit(tourData.goalMin)} ${unitLabel()}`);
     const bar=el('div',item);bar.className='tour-bar';
     const fill=el('i',bar);fill.style.width=`${Math.min(100,m.pct||0)}%`;
     const meta=el('div',item);meta.className='tour-meta';
     const rem=Math.max(0,tourData.goalMin-m.mins);
     el('span',meta,
      status==='waiting'
       ?(isAr()?'جاهز · هيبدأ من 0':'Ready · starts at 0')
       :isWin
        ?(isAr()?(m.winner&&!m.done?'أعلى نتيجة 🏆':'وصل للهدف 🏆'):(m.winner&&!m.done?'Highest score 🏆':'Goal reached 🏆'))
        :(isAr()?`باقي ${toUnit(rem)} ${unitLabel()}`:`${toUnit(rem)} ${unitLabel()} left`)
     );
     el('span',meta,`${m.pct||0}%`);
    });
   }
   el('small',box,isAr()?'وقتك في الليدر بورد الخاص محسوب عادي من غير أي تغيير.':'Your leaderboard time stays counted normally.');
   if(tourErr){const er=el('p',box,tourErr);er.className='tour-err'}
   renderArchive(box);
   return;
  }

  // Not currently viewing an active tournament
  renderPills(box);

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
   cin.maxLength=12;cin.value=activeCode;cin.style.textTransform='uppercase';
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
   const hint=el('small',box,isAr()?'تقدر تدخل في أكتر من مسابقة وتبدّل بينهم في أي وقت.':'You can join multiple tournaments and switch anytime.');
   hint.style.display='block';hint.style.color='var(--mute)';
  }else{
   const r1=el('div',box);r1.className='tour-row';
   const nin=el('input',r1);nin.className='grow';
   nin.placeholder=isAr()?'اسم المسابقة (مثال: تحدي الإخوة)':'Tournament name (e.g. Sibling Race)';
   nin.maxLength=20;

   const r2=el('div',box);r2.className='tour-row';
   const gin=el('input',r2);gin.type='number';gin.min='1';gin.value='2000';gin.style.width='110px';
   const usel=el('select',r2);
   [['min',isAr()?'دقيقة':'Minutes'],['hr',isAr()?'ساعة':'Hours'],['day',isAr()?'يوم':'Days']].forEach(([v,lbl])=>{const o=el('option',usel,lbl);o.value=v});
   const conv=el('div',box);conv.className='tour-conv';
   const getGoalMin=()=>{const val=Math.max(0.1,+gin.value||0);return Math.round(usel.value==='hr'?val*60:usel.value==='day'?val*1440:val)};
   const updConv=()=>{conv.innerHTML=convText(getGoalMin())};
   gin.oninput=updConv;usel.onchange=updConv;updConv();

   const r3=el('div',box);r3.className='tour-row';
   el('small',r3,isAr()?'مدة المسابقة:':'Duration:').style.color='var(--mute)';
   const dsel=el('select',r3);
   [['0',isAr()?'مفتوحة لحد ما حد يوصل للهدف':'Open until goal is hit'],['3',isAr()?'3 أيام':'3 days'],['7',isAr()?'7 أيام (أسبوع)':'7 days (1 week)'],['14',isAr()?'14 يوم (أسبوعين)':'14 days (2 weeks)'],['30',isAr()?'30 يوم (شهر)':'30 days (1 month)'],['custom',isAr()?'مخصّص (حدد الأيام)':'Custom (days)']].forEach(([v,lbl])=>{const o=el('option',dsel,lbl);o.value=v});
   dsel.value='7';
   const dCustom=el('input',r3);dCustom.type='number';dCustom.min='1';dCustom.max='365';dCustom.value='8';dCustom.style.cssText='width:78px;display:none';
   const dUnit=el('small',r3,isAr()?'يوم':'days');dUnit.style.cssText='color:var(--mute);display:none';
   dsel.onchange=()=>{const show=dsel.value==='custom';dCustom.style.display=show?'inline-block':'none';dUnit.style.display=show?'inline':'none'};
   const cBtn=el('button',box,tourBusy?(isAr()?'جاري الإنشاء...':'Creating...'):(isAr()?'إنشاء المسابقة وتوليد الكود':'Create tournament & get code'));
   cBtn.type='button';cBtn.disabled=tourBusy;cBtn.style.width='100%';
   cBtn.onclick=async()=>{
    const goalMin=Math.max(10,getGoalMin());
    tourBusy=true;tourErr='';renderTour();
    try{
     tourData=await tourReq({op:'create',title:nin.value.trim()||(isAr()?'مسابقة المذاكرة':'Study Tournament'),goalMin,durationDays:dsel.value==='custom'?Math.max(1,Math.min(365,Math.round(+dCustom.value||1))):(+dsel.value||0)});
     activeCode=tourData.code;S.tourCode=activeCode;save();
    }catch(e){tourErr=e.message}
    tourBusy=false;renderTour();
   };
  }
  if(tourErr){const er=el('p',box,tourErr);er.className='tour-err'}
  renderArchive(box);
 }

 async function loadTour(code){
  if(!code)return renderTour();
  try{
   const r=await fetch('/api/board?tour='+encodeURIComponent(code));
   const j=await r.json().catch(()=>({}));
   if(r.ok&&j.tournament){tourData=j.tournament;rememberTour(tourData);archiveFinished(tourData);tourErr=''}
   else if(r.status===404){tourErr=j.error||(isAr()?'المسابقة مش موجودة.':'Tournament not found.');tourData=null}
  }catch(e){
   tourErr=isAr()?'مش قادر أوصل للسيرفر حاليًا.':'Cannot reach server right now.';
  }
  renderTour();
 }

 after('rank',()=>{
  if(!activeCode&&S.tourCode)activeCode=S.tourCode;
  renderTour();
  if(activeCode&&!tourData)loadTour(activeCode);
 });
 document.addEventListener('click',e=>{
  if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(renderTour,40);
 });
})();
