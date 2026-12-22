(()=>{
 const isAr=()=>S.uiLang==='ar';

 /* =========================================================
    1. UPGRADE #modeBtn TO THE ANIMATED SKY PILL TOGGLE
    ========================================================= */
 const mBtn=$('#modeBtn');
 if(mBtn){
  mBtn.innerHTML='<span class="sky-toggle" aria-hidden="true"><span class="sky-sun"></span><span class="sky-cloud c1"></span><span class="sky-cloud c2"></span><span class="sky-star s1"></span><span class="sky-star s2"></span><span class="sky-star s3"></span><span class="sky-star s4"></span></span>';
  const v3Brand=document.querySelector('#v3rail .v3-brand');
  const placeModeBtn=()=>{
   if(document.body.dataset.ui==='v3'&&v3Brand){
    if(mBtn.parentNode!==v3Brand.parentNode)v3Brand.after(mBtn);
   }else{
    if(mBtn.parentNode!==document.body)document.body.append(mBtn);
   }
  };
  placeModeBtn();
  document.addEventListener('click',e=>{
   if(e.target.closest('button[data-v="modern"],button[data-v="v1"],button[data-v="v3"]'))setTimeout(placeModeBtn,20);
  });
 }

 /* Fix RTL #flame days text so it never shows "days 0" */
 const fixFlameText=()=>{
  const fb=$('#flame b');if(!fb)return;
  const n=streak(S.log);
  fb.dir=isAr()?'rtl':'ltr';
  fb.textContent=isAr()?(n===1?'يوم واحد':n===2?'يومان':n>10?n+' يومًا':n+' أيام'):(n===1?'1 day':n+' days');
 };

 /* =========================================================
    2. MERGE NOTIFICATIONS INTO STUDY BUDDY CARD (image_e100a7.png)
    ========================================================= */
 const notifCard=[...st.querySelectorAll('.card')].find(c=>c.dataset.key==='Notifications'||/Notifications|الإشعارات/.test(c.querySelector('h3')?.textContent||''));
 const buddyCard=[...st.querySelectorAll('.card')].find(c=>c.dataset.key==='Study buddy'||/Study buddy|رفيق المذاكرة/.test(c.querySelector('h3')?.textContent||''));
 if(notifCard&&buddyCard){
  const nLbl=notifCard.querySelector('label');
  if(nLbl){
   const bH=buddyCard.querySelector('h3');
   if(bH)bH.after(nLbl);
  }
  notifCard.remove();
 }
 // Also make sure "Buddy language" translates reliably
 const fixBuddyLang=()=>{
  if(!buddyCard)return;
  buddyCard.querySelectorAll('p').forEach(p=>{
   if(/Buddy language|Language|لغة الرفيق/i.test(p.textContent.trim()))p.textContent=isAr()?'لغة الرفيق':'Buddy language';
  });
 };

 /* =========================================================
    3. REBINDABLE KEYBOARD SHORTCUTS CARD
    ========================================================= */
 const DEF_KEYS={toggle:'Space',focus:'KeyX',zen:'KeyZ',full:'KeyF'};
 S.keys=Object.assign({},DEF_KEYS,S.keys||{});
 const keyLabel=code=>code.replace(/^Key/,'').replace(/^Digit/,'').replace('Space','Space');
 const scCard=[...st.querySelectorAll('.card')].find(c=>c.dataset.key==='Shortcuts'||/Shortcuts|الاختصارات/.test(c.querySelector('h3')?.textContent||''));
 let listeningKey=null;
 if(scCard){
  const oldP=scCard.querySelector('p');if(oldP)oldP.remove();
  const grid=el('div',scCard);grid.className='kb-grid';
  const renderKeys=()=>{
   grid.textContent='';
   const names=isAr()
    ?{toggle:'تشغيل / إيقاف',focus:'تركيز كامل',zen:'إخفاء الزيادات',full:'ملء الشاشة'}
    :{toggle:'Start / Pause',focus:'Full focus',zen:'Zen mode',full:'Full screen'};
   Object.entries(names).forEach(([id,label])=>{
    const r=el('div',grid);r.className='kb-row';
    el('span',r,label);
    const k=el('kbd',r,listeningKey===id?'...':keyLabel(S.keys[id]));
    if(listeningKey===id)k.classList.add('wait');
    k.title=isAr()?'اضغط لتغيير الزر':'Click to rebind key';
    k.onclick=()=>{listeningKey=id;renderKeys()};
   });
   const rst=el('button',grid,isAr()?'إعادة الافتراضي':'Reset shortcuts');
   rst.style.cssText='font-size:12px;padding:5px 10px;border-radius:10px;align-self:flex-start;margin-top:4px';
   rst.onclick=()=>{S.keys={...DEF_KEYS};save();listeningKey=null;renderKeys()};
  };
  renderKeys();
  addEventListener('keydown',e=>{
   if(!listeningKey)return;
   e.preventDefault();e.stopPropagation();
   if(e.code==='Escape'){listeningKey=null;renderKeys();return}
   S.keys[listeningKey]=e.code;save();listeningKey=null;renderKeys();
  },true);
  // Hook custom keybinds cleanly
  addEventListener('keydown',e=>{
   if(listeningKey||e.target.matches('input,select,textarea')||document.querySelector('dialog[open]'))return;
   if(e.code===S.keys.toggle&&e.code!=='Space'){e.preventDefault();toggle()}
   if(e.code===S.keys.focus&&e.code!=='KeyX'){e.preventDefault();document.body.classList.contains('focus')?focusOff():focusOn()}
   if(e.code===S.keys.zen&&e.code!=='KeyZ'){e.preventDefault();zen()}
   if(e.code===S.keys.full&&e.code!=='KeyF'){e.preventDefault();full()}
  });
  document.addEventListener('click',e=>{
   if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(renderKeys,40);
  });
 }

 /* =========================================================
    4. END-OF-SESSION CHECK-IN (Done? + 1-5 Focus Rating)
    ========================================================= */
 const sd=$('#sessDlg');
 let sdDone='yes',sdRate=4;
 const syncSD=()=>{
  sd.querySelectorAll('.sd-opts button').forEach(b=>b.classList.toggle('on',b.dataset.d===sdDone));
  sd.querySelectorAll('.sd-stars button').forEach(b=>b.classList.toggle('on',+b.dataset.r<=sdRate));
  $('#sdTitle').textContent=isAr()?'خلصت اللي قلت عليه؟':'Did you finish what you planned?';
  $('#sdRateLbl').textContent=isAr()?'تقييم تركيزك (من 5)':'Focus rating (out of 5)';
  $('#sdSave').textContent=isAr()?'حفظ':'Save';
  const lbls=isAr()?{yes:'آه',part:'جزء',no:'لأ'}:{yes:'Yes',part:'Partly',no:'No'};
  sd.querySelectorAll('.sd-opts button').forEach(b=>b.textContent=lbls[b.dataset.d]);
 };
 sd.querySelectorAll('.sd-opts button').forEach(b=>b.onclick=()=>{sdDone=b.dataset.d;syncSD()});
 sd.querySelectorAll('.sd-stars button').forEach(b=>b.onclick=()=>{sdRate=+b.dataset.r;syncSD()});
 $('#sdSave').onclick=()=>{
  const lastS=S.sessions&&S.sessions[S.sessions.length-1];
  if(lastS){lastS.done=sdDone;lastS.focus=sdRate;save()}
  sd.close();
  if(typeof stats==='function')stats();
 };

 before('end',()=>{
  const wasFocus=!brk&&elapsed()>=60;
  const intentTxt=$('#intent').value.trim();
  const prevLen=S.sessions?S.sessions.length:0;
  return()=>{
  // Increment matched task session count if task matches intent
  if(wasFocus&&intentTxt){
   const tk=(S.tasks||[]).find(t=>t.n===intentTxt&&!t.d);
   if(tk){tk.used=(tk.used||0)+1;save();lists()}
  }
  if(S.featCheckin!==false&&wasFocus&&S.sessions&&S.sessions.length>prevLen){
   sdDone='yes';sdRate=4;syncSD();
   $('#sdSub').textContent=intentTxt||(isAr()?'جلسة بدون عنوان':'Focus session');
   try{sd.showModal()}catch(e){}
  }
  };
 });

 /* =========================================================
    5. TASK SESSION ESTIMATES (est vs used)
    ========================================================= */
 const tf=document.querySelector('#tf');
 let tfEst=null;
 if(tf){
  tfEst=el('input');tfEst.type='number';tfEst.min='1';tfEst.max='20';tfEst.value='1';
  tfEst.style.cssText='width:60px;text-align:center';
  tfEst.title=isAr()?'عدد الجلسات المتوقع':'Estimated sessions';
  const addBtn=tf.querySelector('button');
  tf.insertBefore(tfEst,addBtn);
  tf.onsubmit=e=>{
   e.preventDefault();
   const inp=tf.querySelector('input:not([type=number])');
   if(!inp.value.trim())return;
   S.tasks.push({n:inp.value.trim(),est:Math.max(1,Math.min(20,parseInt(tfEst.value)||1)),used:0});
   inp.value='';tfEst.value='1';save();lists();
  };
 }
 after('lists',()=>{
  const ul=$('#tasks');if(!ul)return;
  [...ul.children].forEach((li,i)=>{
   const t=S.tasks[i];if(!t)return;
   const est=t.est||1,usedN=t.used||0;
   const badge=el('span',null,`${usedN}/${est}`);badge.className='tk-est';
   badge.title=isAr()?'جلسات فعلية / متوقعة':'Actual / estimated sessions';
   const plus=el('button',null,'+1');plus.className='tk-plus';
   plus.title=isAr()?'إضافة جلسة':'Log 1 session';
   plus.onclick=()=>{t.used=(t.used||0)+1;save();lists()};
   const firstBtn=li.querySelector('button');
   li.insertBefore(badge,firstBtn);li.insertBefore(plus,firstBtn);
  });
 });
 lists();

 /* =========================================================
    6. SMART WEEKLY REPORT + EXAM STUDY PLANNER (inside Progress)
    ========================================================= */
 const progSec=document.querySelector('section[data-n="Progress"]');
 const insCard=el('div');insCard.className='card';insCard.id='insightsCard';
 const insH3=el('h3',insCard);const insBody=el('div',insCard);

 const planCard=el('div');planCard.className='card';planCard.id='examPlanCard';
 const planH3=el('h3',planCard);const planBody=el('div',planCard);

 const calWrap=progSec.querySelector('.cal-wrap');
 if(calWrap)calWrap.after(insCard);
 else progSec.append(insCard);
 const _tSec=document.querySelector('section[data-n="Tasks"]');
 if(_tSec)_tSec.append(planCard);else progSec.append(planCard);

 function renderInsights(){
  if(!progSec.classList.contains('on'))return;
  insH3.textContent=isAr()?'تقرير أسبوعي ذكي':'Smart Weekly Report';
  insBody.textContent='';
  const wk=new Set([0,1,2,3,4,5,6].map(i=>day(-i)));
  const ss=(S.sessions||[]).filter(s=>s&&wk.has(s.d));
  if(!ss.length){
   el('p',insBody,isAr()?'كمّل كام جلسة الأسبوع ده عشان يطلعلك تحليلك الذكي.':'Finish a few sessions this week to unlock insights.').className='tl-empty';
   return;
  }
  const byHour=Array(24).fill(0),bySub={};
  let totMin=0,focusSum=0,focusCnt=0;
  ss.forEach(s=>{
   const hr=new Date(s.t||Date.now()).getHours();
   byHour[hr]+=(+s.m||0);
   const k=s.s||'General';bySub[k]=(bySub[k]||0)+(+s.m||0);
   totMin+=(+s.m||0);
   if(s.focus){focusSum+=+s.focus;focusCnt++}
  });
  const bestHr=byHour.indexOf(Math.max(...byHour));
  const avgLen=Math.round(totMin/ss.length);
  const subsAll=Object.keys(S.sub||{});
  subsAll.forEach(k=>{if(bySub[k]===undefined)bySub[k]=0});
  const sortedSubs=Object.entries(bySub).sort((a,b)=>a[1]-b[1]);
  const neglected=sortedSubs.length?sortedSubs[0]:null;

  const g=el('div',insBody);g.className='ins-grid';
  const box=(lbl,val)=>{const b=el('div',g);b.className='ins-box';el('small',b,lbl);el('b',b,val)};
  box(isAr()?'أفضل وقت تركيز':'Peak Focus Hour',`${String(bestHr).padStart(2,'0')}:00 – ${String((bestHr+1)%24).padStart(2,'0')}:00`);
  box(isAr()?'بتفصل بعد حوالي':'Avg Session Length',isAr()?`${avgLen} دقيقة`:`${avgLen} min`);
  if(neglected)box(isAr()?'المادة المهملة':'Most Neglected',`${neglected[0]} (${Math.round(neglected[1])}m)`);
  if(focusCnt)box(isAr()?'متوسط التركيز':'Avg Focus Rating',`${(focusSum/focusCnt).toFixed(1)} / 5 ★`);
 }

 function renderExamPlan(){
  const a=isAr(),T=(x,y)=>a?x:y,btn=(p,x,f)=>{const b=el('button',p,x);b.type='button';b.onclick=f;return b};
  // Unified exam planner lives in subject-goals.js (window.srPaintEP). Never delete S.plan or overwrite the card here!
  if(typeof window.srPaintEP==='function'){window.srPaintEP();return;}
  S.exams=S.exams||[];
  const spread=(E,list)=>{const n=Math.max(1,Math.ceil((new Date(E.date+'T00:00')-new Date())/864e5));list.forEach((it,i)=>it.d=day(Math.floor(i*n/list.length)))};
  const redo=()=>{save();renderExamPlan()};
  planH3.textContent=T('امتحاناتي','My exams');planBody.textContent='';
  [...S.exams].sort((x,y)=>x.date.localeCompare(y.date)).forEach(E=>{
   const d=el('details',planBody),left=Math.ceil((new Date(E.date+'T00:00')-new Date())/864e5),done=E.items.filter(i=>i.done).length;
   d.open=!!E.open;d.ontoggle=()=>{E.open=d.open;save()};
   el('summary',d,`${E.name} · ${left<0?T('عدّى','past'):T('باقي '+left+' يوم',left+' days left')} · ${done}/${E.items.length}`);
   const next=E.items.find(i=>!i.done);
   if(next)btn(d,T('ابدأ: ','Focus: ')+next.n,()=>{$('#intent').value=next.n;snap();closePage()});
   E.items.forEach(it=>{const r=el('label',d);r.className='plan-item'+(it.done?' done':'');const c=el('input',r);c.type='checkbox';c.checked=it.done;c.onchange=()=>{it.done=c.checked;redo()};el('span',r,it.n);el('small',r,it.d)});
   const row=el('div',d);row.className='row';const add=el('input',row);add.className='grow';add.placeholder=T('درس جديد','New topic');
   btn(row,T('ضيف','Add'),()=>{const n=add.value.trim();if(!n)return;E.items.push({n,done:false});spread(E,E.items.filter(i=>!i.done));redo()});
   const dt=el('input',row);dt.type='date';dt.value=E.date;dt.onchange=()=>{if(!dt.value)return;E.date=dt.value;spread(E,E.items.filter(i=>!i.done));redo()};
   btn(row,T('وزّع الباقي من النهارده','Reschedule'),()=>{spread(E,E.items.filter(i=>!i.done));redo()});
   btn(row,T('امسح الامتحان','Delete exam'),e=>{const b=e.target;if(b.dataset.sure){S.exams.splice(S.exams.indexOf(E),1);redo()}else{b.dataset.sure=1;b.textContent=T('متأكد؟ دوس تاني','Click again')}});
  });
  const f=el('div',planBody),r1=el('div',f);r1.className='row';
  const nm=el('input',r1);nm.placeholder=T('اسم الامتحان','Exam name');nm.className='grow';
  const dt=el('input',r1);dt.type='date';dt.min=day();
  const ta=el('textarea',f);ta.className='plan-ta';ta.placeholder=T('الدروس، درس في كل سطر','Topics, one per line');
  btn(f,T('ضيف امتحان','Add exam'),()=>{if(!dt.value){dt.focus();return}
   const E={name:nm.value.trim()||T('امتحان','Exam'),date:dt.value,open:true,items:ta.value.split('\n').map(x=>x.trim()).filter(Boolean).map(n=>({n,done:false}))};
   spread(E,E.items);S.exams.push(E);redo()});
 }
 renderExamPlan();after('openPage',n=>{if(n==='Tasks')renderExamPlan()});

 /* =========================================================
    7. LIVE STUDY ROOMS (Synced shared timer via Vercel Redis polling)
    ========================================================= */
 let activeRoom=S.room||'',roomPoll=null,roomState=null;
 async function roomReq(payload){
  if(payload){
   const r=await fetch('/api/board',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'room',cid:S.cid||(S.cid=Math.random().toString(36).slice(2)+Date.now().toString(36)),name:S.online?.name||S.name||'Guest',studying:run&&!brk,...payload})});
   const j=await r.json();if(!r.ok||j.error)throw Error(j.error);
   if(j.room)skew=j.room.now-Date.now();
   return j;
  }
  return roomReq({code:activeRoom});
 }
 let skew=0,roomTick=null,followed=0;
 const followTimer=()=>{
  const r=roomState;if(!S.followRoom||!r||r.t0===followed)return;
  followed=r.t0;setup(r.brk,r.len);used=r.used;if(r.run){run=true;t0=r.t0-skew}
  credited=Math.floor(elapsed()/60);draw(); // don't credit minutes from before you followed
 };
 function attachRoomBox(){
  if(!board.classList.contains('on'))return;
  if(board.querySelector('.room-box'))return;
  const rb=el('div',board);rb.className='room-box';
  el('h4',rb,isAr()?'غرف مذاكرة لايف (تايمر مشترك)':'Live Study Rooms (Shared Timer)');
  const row=el('div',rb);row.className='row';
  const inp=el('input',row);inp.placeholder=isAr()?'كود الغرفة (مثلاً PHYS1)':'Room code (e.g. PHYS1)';inp.value=activeRoom;inp.className='grow';
  const jBtn=el('button',row,activeRoom?(isAr()?'تحديث':'Refresh'):(isAr()?'دخول / إنشاء':'Join / Create'));
  const tDisp=el('div',rb,'--:--');tDisp.className='room-timer';
  const mems=el('div',rb);mems.className='room-mems';
  const ctrl=el('div',rb);ctrl.className='row';ctrl.style.justifyContent='center';
  const syncTBtn=el('button',ctrl,isAr()?'مزامنة التايمر للغرفة':'Push my timer to room');
  const leaveBtn=el('button',ctrl,isAr()?'مغادرة الغرفة':'Leave');

  const drawRoom=()=>{
   if(!roomState){tDisp.textContent='--:--';mems.textContent='';return}
   const elap=roomState.used+(roomState.run?(Date.now()+skew-roomState.t0)/1000:0);
   const rem=Math.max(0,Math.round(roomState.len-elap));
   tDisp.textContent=String(rem/60|0).padStart(2,'0')+':'+String(rem%60).padStart(2,'0')+(roomState.run?' 🟢':' ⏸');
   mems.textContent='';
   Object.entries(roomState.members||{}).forEach(([nm,v])=>el('span',mems,(v.studying?'🟢 ':'')+nm));
  };
  const poll=async()=>{
   if(!activeRoom)return;
   try{const j=await roomReq();roomState=j.room;followTimer();drawRoom()}catch(e){}
  };
  const startRoom=()=>{clearInterval(roomPoll);clearInterval(roomTick);roomPoll=setInterval(poll,10000);roomTick=setInterval(drawRoom,1000)};
  jBtn.onclick=async()=>{
   const code=inp.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g,'').slice(0,12);
   if(code.length<2)return;
   activeRoom=code;S.room=code;save();
   try{const j=await roomReq({code});roomState=j.room;drawRoom()}catch(e){alert(e.message)}
   startRoom();
  };
  syncTBtn.onclick=async()=>{
   if(!activeRoom)return;
   try{
    const j=await roomReq({code:activeRoom,op:'setTimer',run,brk,len,used:elapsed()});
    roomState=j.room;drawRoom();
   }catch(e){}
  };
  leaveBtn.onclick=async()=>{
   if(activeRoom)try{await roomReq({code:activeRoom,op:'leave'})}catch(e){}
   activeRoom='';S.room='';roomState=null;save();clearInterval(roomPoll);clearInterval(roomTick);drawRoom();
  };
  if(activeRoom){poll();startRoom()}
 }

 /* =========================================================
    8. FULL CLOUD SYNC BUTTON (Tasks, Reviews, Subjects, Exam Plan, Prefs)
    ========================================================= */
 const backupCard=[...st.querySelectorAll('.card')].find(c=>c.dataset.key==='Backup'||/Backup|النسخ الاحتياطي/.test(c.querySelector('h3')?.textContent||''));
 if(backupCard){
  const fBtn=el('button',backupCard,isAr()?'مزامنة كاملة بين أجهزتك الآن':'Full cloud sync now');
  fBtn.style.cssText='margin-top:8px;width:100%;border-color:var(--lamp)';
  fBtn.onclick=async()=>{
   if(!S.online)return alert(isAr()?'سجّل دخولك في الليدر بورد الأول عشان المزامنة تشتغل.':'Join the Leaderboard first to enable cloud sync.');
   fBtn.disabled=true;
   try{
    const payload={tasks:S.tasks,park:S.park,revs:S.revs,sub:S.sub,subGoals:S.subGoals,plan:S.plan,plans:S.plans,exam:S.exam,exams:S.exams,calTiers:S.calTiers,goal:S.goal,tech:S.tech,theme:S.theme,mode:S.mode,ui:S.ui,uiLang:S.uiLang,keys:S.keys,sessions:(S.sessions||[]).slice(-500)};
    const j=await api({...S.online,log:S.log,live:run&&!brk,state:payload});
    for(const d in j.log)S.log[d]=Math.max(S.log[d]||0,j.log[d]);
    save();
    fBtn.textContent=isAr()?'تمت المزامنة بنجاح ✓':'Synced ✓';
   }catch(e){alert(e.message)}
   finally{fBtn.disabled=false;setTimeout(()=>fBtn.textContent=isAr()?'مزامنة كاملة بين أجهزتك الآن':'Full cloud sync now',2000)}
  };
  const pullBtn=el('button',backupCard,isAr()?'استرجاع بياناتي من السحابة':'Restore my data from cloud');
  pullBtn.style.cssText='margin-top:6px;width:100%';
  pullBtn.onclick=async()=>{
   if(!S.online)return alert(isAr()?'سجّل دخولك في الليدر بورد الأول.':'Join the Leaderboard first.');
   try{
    const j=await api({...S.online,log:S.log,pull:true});
    if(j.state){Object.assign(S,j.state);save();location.reload()}
    else alert(isAr()?'مفيش نسخة سحابية محفوظة لسه.':'No cloud backup found yet.');
   }catch(e){alert(e.message)}
  };
 }

 /* Hook everything into existing render cycles */
 after('stats',()=>{fixFlameText();fixBuddyLang();if(progSec.classList.contains('on')){renderInsights();renderExamPlan()}});
 after('openPage',n=>{setTimeout(()=>{fixFlameText();fixBuddyLang();if(n==='Progress'){renderInsights();renderExamPlan()}if(n==='Leaderboard')attachRoomBox()},30)});
 after('rank',()=>{attachRoomBox()});
 document.addEventListener('click',e=>{
  if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(()=>{fixFlameText();fixBuddyLang();if(progSec.classList.contains('on')){renderInsights();renderExamPlan()}},50);
 });
 fixFlameText();fixBuddyLang();
})();
