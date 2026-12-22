(()=>{
 const isAr=()=>S.uiLang==='ar';
 const fOn=k=>S[k]!==false;
 const tasksSec=document.querySelector('section[data-n="Tasks"]');
 const sgEl=document.getElementById('subGoalsCard');
 const epEl=document.getElementById('examPlanCard');
 if(tasksSec){
  if(sgEl&&sgEl.parentNode!==tasksSec)tasksSec.append(sgEl);
  if(epEl&&epEl.parentNode!==tasksSec)tasksSec.append(epEl);
 }
 function paintSG(){
  if(!sgEl)return;
  sgEl.hidden=!fOn('featSubGoals');
  if(!fOn('featSubGoals'))return;
  const h3=sgEl.querySelector('h3')||el('h3',sgEl);
  const body=sgEl.querySelector('div')||el('div',sgEl);
  h3.textContent=isAr()?'أهداف المواد':'Subject Goals';
  if(body.querySelector('.sg-edit-row'))return; /* don't wipe an open edit */
  body.textContent='';
  S.subGoals=S.subGoals||{};
  const SUB_PAL=['#ffb866','#5fd4c9','#8cc657','#f4a7b9','#9fa8ff','#facc15','#fb7185','#38bdf8','#a3e635','#c084fc'];
  const sCol=n=>{let h=0;const s=String(n||'General');for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return SUB_PAL[h%SUB_PAL.length]};
  const form=el('form',body);form.className='sg-form';
  const inpS=el('input',form);inpS.type='text';inpS.placeholder=isAr()?'اسم المادة':'Subject name';inpS.setAttribute('list','subs');inpS.required=true;
  const inpH=el('input',form);inpH.type='number';inpH.min='0.5';inpH.max='100';inpH.step='0.5';inpH.placeholder=isAr()?'س/أسبوع':'hrs/wk';inpH.required=true;
  el('button',form,isAr()?'حفظ الهدف':'Save goal');
  form.onsubmit=e=>{e.preventDefault();body.querySelector('.sg-edit-row')?.remove();const n=inpS.value.trim(),h=parseFloat(inpH.value);if(!n||!(h>0))return;S.subGoals[n]=h;save();paintSG()};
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
   el('span',rt,`${doneH.toFixed(1)} / ${goalH}h (${pct}%)`).dir='ltr';
   const ed=el('button',rt,'✏️');ed.type='button';ed.className='sg-edit';ed.title=isAr()?'تعديل المادة أو الوقت':'Edit subject or hours';
   ed.onclick=()=>{
    if(it.querySelector('.sg-edit-row'))return;
    const er=el('div',it);er.className='sg-edit-row';
    const en=el('input',er);en.type='text';en.value=name;en.style.cssText='flex:1;min-width:100px';
    const eh=el('input',er);eh.type='number';eh.min='0.5';eh.max='100';eh.step='0.5';eh.value=goalH;eh.style.width='76px';
    const sv=el('button',er,isAr()?'حفظ ✓':'Save ✓');sv.type='button';
    sv.onclick=()=>{
     const nn=en.value.trim(),nh=parseFloat(eh.value);
     if(!nn||!(nh>0))return;
     if(nn!==name){ /* carry studied hours over to the new name */
      delete S.subGoals[name];
      (S.sessions||[]).forEach(x=>{if(x&&x.s===name)x.s=nn});
      if(S.sub&&S.sub[name]){S.sub[nn]=(+S.sub[nn]||0)+S.sub[name];delete S.sub[name]}
      if(S.cur===name)S.cur=nn;
     }
     S.subGoals[nn]=nh;er.remove();save();paintSG();
    };
    const cn=el('button',er,isAr()?'إلغاء':'Cancel');cn.type='button';
    cn.onclick=()=>er.remove();
   };
   const del=el('button',rt,'✕');del.className='sg-del';del.onclick=()=>{body.querySelector('.sg-edit-row')?.remove();delete S.subGoals[name];save();paintSG()};
   const bar=el('div',it);bar.className='sg-bar';const fill=el('i',bar);fill.style.width=pct+'%';fill.style.background=col;
  });
 }
 function paintEP(){
  if(!epEl)return;
  epEl.hidden=!fOn('featPlan');
  if(!fOn('featPlan'))return;
  const h3=epEl.querySelector('h3')||el('h3',epEl);
  const body=epEl.querySelector('div')||el('div',epEl);
  h3.textContent=isAr()?'خطط الامتحانات':'Exam Study Plans';
  body.textContent='';
  body.dir=isAr()?'rtl':'ltr';

  // Auto-recover & merge ALL exams from S.plans, S.exams, and legacy S.plan / S.exam (never lose user data!)
  if(!Array.isArray(S.plans))S.plans=[];
  const mergeOne=cand=>{
   if(!cand||(!cand.name&&!(cand.items&&cand.items.length)))return;
   const nm=(cand.name||'').trim()||(isAr()?'امتحان':'Exam');
   const dt=cand.date||'';
   const its=Array.isArray(cand.items)?cand.items:[];
   const ex=S.plans.find(p=>(p.name||'').trim()===nm&&(p.date||'')===dt);
   if(ex){
    ex.items=ex.items||[];
    its.forEach(it=>{if(it&&it.n&&!ex.items.some(x=>x.n===it.n))ex.items.push({...it})});
   }else{
    S.plans.push({id:cand.id||Date.now()+Math.floor(Math.random()*9999),name:nm,date:dt,items:its.map(x=>({...x}))});
   }
  };
  let recovered=false;
  const beforeLen=S.plans.length;
  if(Array.isArray(S.exams))S.exams.forEach(mergeOne);
  if(S.plan&&S.plan.items&&S.plan.items.length)mergeOne(S.plan);
  if(S.exam&&S.exam.n)mergeOne({name:S.exam.n,date:S.exam.d||'',items:[]});
  if(S.plans.length>beforeLen)recovered=true;
  const syncLegacy=()=>{
   const first=S.plans.find(p=>p.items&&p.items.some(i=>!i.done))||S.plans[0];
   if(first)S.plan={name:first.name,date:first.date,items:first.items};else delete S.plan;
   S.exams=S.plans.map(p=>({name:p.name,date:p.date,items:p.items||[]}));
  };
  if(recovered){syncLegacy();save();}
  const todayStr=day();

  if(S.plans.length){
   const wrap=el('div',body);wrap.className='ep-list';
   S.plans.forEach((P,pi)=>{
    const card=el('div',wrap);card.className='ep-card';
    const hd=el('div',card);hd.className='ep-head';
    const dl=P.date?Math.max(0,Math.ceil((new Date(P.date+'T00:00')-new Date())/864e5)):0;
    const total=(P.items||[]).length,doneCnt=(P.items||[]).filter(x=>x.done).length;
    const pct=total?Math.round(doneCnt/total*100):0;
    el('b',hd,`${P.name} · ${isAr()?`باقي ${dl} يوم`:`${dl}d left`} (${doneCnt}/${total})`);
    const del=el('button',hd,isAr()?'حذف':'Delete');del.type='button';
    del.style.cssText='font-size:11.5px;padding:4px 9px';
    del.onclick=()=>{S.plans.splice(pi,1);syncLegacy();save();paintEP()};

    const bar=el('div',card);bar.className='ep-bar';
    el('i',bar).style.width=pct+'%';

    const nextItem=(P.items||[]).find(x=>!x.done);
    if(nextItem){
     const nb=el('div',card);nb.className='plan-now';
     const lf=el('div',nb);el('small',lf,isAr()?'ذاكر إيه دلوقتي؟':'Study next:');el('b',lf,nextItem.n);
     const go=el('button',nb,isAr()?'ابدأها':'Focus');go.onclick=()=>{$('#intent').value=nextItem.n;snap();closePage()};
    }
    const ls=el('div',card);ls.className='plan-list';
    (P.items||[]).forEach(it=>{
     const r=el('div',ls);r.className='plan-item'+(it.done?' done':'');
     const cb=el('input',r);cb.type='checkbox';cb.checked=!!it.done;
     cb.onchange=()=>{it.done=cb.checked;syncLegacy();save();paintEP()};
     el('span',r,it.n);
     el('small',r,it.d===todayStr?(isAr()?'النهارده':'Today'):it.d);
    });
    const addT=el('form',card);addT.className='row';addT.style.cssText='margin-top:8px;gap:6px';
    const ti=el('input',addT);ti.className='grow';ti.placeholder=isAr()?'ضيف درس جديد للامتحان…':'Add topic to exam…';
    const tb=el('button',addT,isAr()?'+ إضافة':'+ Add');tb.type='submit';tb.style.cssText='padding:4px 10px;font-size:11.5px';
    addT.onsubmit=e=>{
     e.preventDefault();const n=ti.value.trim();if(!n)return;
     P.items=P.items||[];P.items.push({n,d:todayStr,done:false});
     syncLegacy();save();paintEP();
    };
   });
  }

  // Always show "Add another exam" box
  const addBox=el('div',body);addBox.className='ep-add-box';
  el('small',addBox,isAr()?'+ إضافة امتحان جديد:':'+ Add a new exam:').style.cssText='display:block;margin-bottom:6px;color:var(--mute);font-weight:600';
  const r1=el('div',addBox);r1.className='row';
  const nm=el('input',r1);nm.placeholder=isAr()?'اسم الامتحان (مثال: فيزياء)':'Exam name (e.g. Physics)';nm.className='grow';
  const dt=el('input',r1);dt.type='date';dt.min=day();
  const ta=el('textarea',addBox);ta.className='plan-ta';ta.placeholder=isAr()?'اكتب الدروس (درس في كل سطر)…':'List topics (one per line)…';
  const gen=el('button',addBox,isAr()?'إضافة الخطة وتوزيع الدروس':'Add exam & generate plan');
  gen.onclick=()=>{
   const lines=ta.value.split('\n').map(x=>x.trim()).filter(Boolean);if(!lines.length||!dt.value)return;
   const daysAvail=Math.max(1,Math.ceil((new Date(dt.value+'T00:00')-new Date())/864e5));
   const np={id:Date.now(),name:nm.value.trim()||(isAr()?'امتحان':'Exam'),date:dt.value,items:lines.map((n,i)=>{const d=new Date();d.setDate(d.getDate()+Math.floor(i*daysAvail/lines.length));return{n,d:d.toLocaleDateString('en-CA'),done:false}})};
   S.plans.push(np);syncLegacy();save();paintEP();
  };
 }
 window.srPaintEP=paintEP;
 window.srPaintSG=paintSG;
 // Paint immediately AND on Tasks open / language switch / stats update
 paintSG();paintEP();
 after('openPage',n=>{if(n==='Tasks'){paintSG();paintEP()}});
 after('stats',()=>{
  const tSec=document.querySelector('section[data-n="Tasks"]');
  if(!tSec||!tSec.classList.contains('on'))return;
  if(!sgEl?.contains(document.activeElement))paintSG();
  if(!epEl?.contains(document.activeElement))paintEP();
 });
 document.addEventListener('click',e=>{if(e.target.closest('button[data-v="ar"],button[data-v="en"],.sw-tgl input'))setTimeout(()=>{paintSG();paintEP()},60)});
})();
