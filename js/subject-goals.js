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
  body.textContent='';
  S.subGoals=S.subGoals||{};
  const SUB_PAL=['#ffb866','#5fd4c9','#8cc657','#f4a7b9','#9fa8ff','#facc15','#fb7185','#38bdf8','#a3e635','#c084fc'];
  const sCol=n=>{let h=0;const s=String(n||'General');for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return SUB_PAL[h%SUB_PAL.length]};
  const form=el('form',body);form.className='sg-form';
  const inpS=el('input',form);inpS.type='text';inpS.placeholder=isAr()?'اسم المادة':'Subject name';inpS.setAttribute('list','subs');inpS.required=true;
  const inpH=el('input',form);inpH.type='number';inpH.min='0.5';inpH.max='100';inpH.step='0.5';inpH.placeholder=isAr()?'س/أسبوع':'hrs/wk';inpH.required=true;
  el('button',form,isAr()?'حفظ الهدف':'Save goal');
  form.onsubmit=e=>{e.preventDefault();const n=inpS.value.trim(),h=parseFloat(inpH.value);if(!n||!(h>0))return;S.subGoals[n]=h;save();paintSG()};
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
   const del=el('button',rt,'✕');del.className='sg-del';del.onclick=()=>{delete S.subGoals[name];save();paintSG()};
   const bar=el('div',it);bar.className='sg-bar';const fill=el('i',bar);fill.style.width=pct+'%';fill.style.background=col;
  });
 }
 function paintEP(){
  if(!epEl)return;
  epEl.hidden=!fOn('featPlan');
  if(!fOn('featPlan'))return;
  const h3=epEl.querySelector('h3')||el('h3',epEl);
  const body=epEl.querySelector('div')||el('div',epEl);
  h3.textContent=isAr()?'خطة الامتحان':'Exam Study Planner';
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
    cb.onchange=()=>{it.done=cb.checked;save();paintEP()};
    el('span',r,it.n);
    el('small',r,it.d===todayStr?(isAr()?'النهارده':'Today'):it.d);
   });
   const clr=el('button',body,isAr()?'مسح الخطة / خطة جديدة':'Clear / New plan');
   clr.style.cssText='margin-top:10px;font-size:12px;padding:6px 12px';
   clr.onclick=()=>{delete S.plan;save();paintEP()};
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
   save();paintEP();
  };
 }
 // Paint immediately AND on Tasks open / language switch / stats update
 paintSG();paintEP();
 after('openPage',n=>{if(n==='Tasks'){paintSG();paintEP()}});
 after('stats',()=>{paintSG();paintEP()});
 document.addEventListener('click',e=>{if(e.target.closest('button[data-v="ar"],button[data-v="en"],.sw-tgl input'))setTimeout(()=>{paintSG();paintEP()},60)});
})();
