/* repair a day you forgot to log */
(()=>{const g=document.querySelector('section[data-n="Progress"]'),r=el('div',g);r.className='row sr-miss-row';el('b',r,'Missed time? Add it:');
 const d=el('input',r),m=el('input',r),b=el('button',r,'Add');d.type='date';d.max=day();m.type='number';m.min=1;m.max=600;m.placeholder='minutes';m.style.width='100px';d.setAttribute('aria-label','Date studied');m.setAttribute('aria-label','Minutes studied');
 b.onclick=()=>{const v=Math.min(600,Math.floor(+m.value));if(!d.value||d.value>day()||!(v>0))return alert('Pick a date up to today and minutes.');S.log[d.value]=(S.log[d.value]||0)+v;save();stats();d.value=m.value='';b.textContent='Added';setTimeout(()=>b.textContent='Add',1500)};
 el('small',g,'Streak shield: you can miss one day in any seven without losing your streak.')})();

/* studying away from the laptop: mark when you leave, confirm the minutes when you're back */
(()=>{const host=[...document.querySelector('section[data-n="Progress"]').querySelectorAll('b')].find(b=>b.textContent.startsWith('Missed')).parentNode,r=el('div',host),isAr=()=>S.uiLang==='ar',L=(a,e)=>isAr()?a:e;r.className='row sr-away-row';r.style.width='100%';
 const txt=el('b',r),m=el('input',r),go=el('button',r),no=el('button',r);
 m.type='number';m.min=1;m.max=600;m.style.width='90px';go.type=no.type='button';
 let back=false;
 const paint=(msg)=>{const out=!!S.away;m.hidden=!back;no.hidden=!out;no.textContent=L('إلغاء','Cancel');r.dir=isAr()?'rtl':'ltr';host.querySelector('input[type=number]').placeholder=L('دقايق','minutes');m.setAttribute('aria-label',L('دقايق المذاكرة بره','Minutes studied away'));
  txt.textContent=msg||(back?L('ذاكرت كام دقيقة؟','Minutes studied?'):out?L('بره من الساعة ','Away since ')+new Date(S.away).toLocaleTimeString(L('ar-EG','en'),{hour:'numeric',minute:'2-digit'}):L('رايح تذاكر بره؟','Studying away?'));
  go.textContent=back?L('ضيف الوقت','Add time'):out?L('رجعت','I am back'):L('أنا خارج','Heading out')};
 go.onclick=()=>{
  if(!S.away){if(typeof run!=='undefined'&&run&&!brk)return paint(L('وقّف التايمر الأول عشان الوقت ميتحسبش مرتين','Pause the timer first so time is not counted twice'));S.away=Date.now();save();return paint()}
  if(!back){back=true;m.value=Math.max(1,Math.min(600,Math.round((Date.now()-S.away)/60000)));return paint()}
  const v=Math.min(600,Math.floor(+m.value));if(!(v>0))return;
  const d=new Date(S.away).toLocaleDateString('en-CA'),s=S.cur||'General';
  S.log[d]=(S.log[d]||0)+v;S.sub=S.sub||{};S.sub[s]=(S.sub[s]||0)+v;
  S.sessions=(S.sessions||[]).slice(-1500);S.sessions.push({t:Date.now(),d,m:v,s,w:0});
  delete S.away;back=false;save();stats();paint(L('اتضافت '+v+' دقيقة','Added '+v+' min'))};
 no.onclick=()=>{delete S.away;back=false;save();paint()};
 paint();new MutationObserver(()=>paint()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})})();
