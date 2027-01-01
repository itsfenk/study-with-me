/* repair a day you forgot to log */
(()=>{const g=document.querySelector('section[data-n="Progress"]'),r=el('div',g);r.className='row sr-miss-row';el('b',r,'Missed time? Add it:');
 const d=el('input',r),m=el('input',r),b=el('button',r,'Add');d.type='date';d.max=day();m.type='number';m.min=1;m.max=1440;m.placeholder='minutes';m.style.width='100px';d.setAttribute('aria-label','Date studied');m.setAttribute('aria-label','Minutes studied');
 b.onclick=()=>{const v=Math.min(1440,Math.floor(+m.value));if(!d.value||d.value>day()||!(v>0))return alert('Pick a date up to today and minutes.');const subKey=typeof window.srResolveSubject==='function'?window.srResolveSubject(S.cur||'General'):(S.cur||'General');S.log[d.value]=(S.log[d.value]||0)+v;S.sub=S.sub||{};S.sub[subKey]=(S.sub[subKey]||0)+v;save();stats();d.value=m.value='';b.textContent='Added';setTimeout(()=>b.textContent='Add',1500)};
 el('small',g,'Streak shield: you can miss one day in any seven without losing your streak.')})();

/* studying away from the laptop: durable across sleep/close, visible pill on every view, logs to timeline */
(()=>{
 const host=[...document.querySelector('section[data-n="Progress"]').querySelectorAll('b')].find(b=>b.textContent.startsWith('Missed')).parentNode;
 const r=el('div',host),isAr=()=>S.uiLang==='ar',L=(a,e)=>isAr()?a:e;
 r.className='row sr-away-row';r.style.width='100%';
 const txt=el('b',r),m=el('input',r),go=el('button',r),no=el('button',r);
 m.type='number';m.min=1;m.max=1440;m.style.width='90px';go.type=no.type='button';
 let back=false;

 let pill=document.getElementById('sr-away-pill');
 if(!pill){
  pill=document.createElement('button');
  pill.id='sr-away-pill';pill.type='button';pill.hidden=true;
  pill.onclick=()=>{
   if(typeof openPage==='function')openPage('Progress');
   setTimeout(()=>r.scrollIntoView({behavior:'smooth',block:'center'}),80);
  };
  document.body.append(pill);
 }
 const fmtDur=ms=>{
  const mins=Math.max(0,Math.floor(ms/60000));
  const h=Math.floor(mins/60),mm=mins%60;
  return h>0?L(`${h}س ${mm}د`,`${h}h ${mm}m`):L(`${mm}د`,`${mm}m`);
 };
 const updatePill=()=>{
  if(!S.away){pill.hidden=true;return}
  pill.hidden=false;
  pill.dir=isAr()?'rtl':'ltr';
  pill.textContent=L(`🚶‍♂️ بره منذ ${fmtDur(Date.now()-S.away)} — اضغط عند العودة`,`🚶‍♂️ Away ${fmtDur(Date.now()-S.away)} — tap to finish`);
 };
 setInterval(updatePill,15000);

 const paint=(msg)=>{
  const out=!!S.away;
  m.hidden=!back;no.hidden=!out;no.textContent=L('إلغاء','Cancel');
  r.dir=isAr()?'rtl':'ltr';
  host.querySelector('input[type=number]').placeholder=L('دقايق','minutes');
  m.setAttribute('aria-label',L('دقايق المذاكرة بره','Minutes studied away'));
  txt.textContent=msg||(back
   ?L('ذاكرت كام دقيقة؟','Minutes studied?')
   :out
    ?L(`بره من الساعة ${new Date(S.away).toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'})} (${fmtDur(Date.now()-S.away)})`,`Away since ${new Date(S.away).toLocaleTimeString('en',{hour:'numeric',minute:'2-digit'})} (${fmtDur(Date.now()-S.away)})`)
    :L('رايح تذاكر بره؟','Studying away?'));
  go.textContent=back?L('ضيف الوقت','Add time'):out?L('رجعت','I am back'):L('أنا خارج','Heading out');
  updatePill();
 };
 window.srPaintAway=paint;

 go.onclick=()=>{
  if(!S.away){
   if(typeof run!=='undefined'&&run&&!brk)return paint(L('وقّف التايمر الأول عشان الوقت ميتحسبش مرتين','Pause the timer first so time is not counted twice'));
   S.away=Date.now();S.awayUpdated=Date.now();save();
   if(typeof srToast==='function')srToast(L('🚶‍♂️ بدأ وضع المذاكرة بره — وقتك هيفضل محسوب حتى لو قفلت الجهاز','🚶‍♂️ Away mode started — keeps counting even if you close or sleep'));
   return paint();
  }
  if(!back){
   back=true;
   m.value=Math.max(1,Math.min(1440,Math.round((Date.now()-S.away)/60000)));
   return paint();
  }
  const v=Math.min(1440,Math.floor(+m.value));if(!(v>0))return;
  const started=S.away,ended=Date.now();
  const d=new Date(started).toLocaleDateString('en-CA');
  const s=typeof window.srResolveSubject==='function'?window.srResolveSubject(S.cur||'General'):(S.cur||'General');
  S.log[d]=(S.log[d]||0)+v;
  S.sub=S.sub||{};S.sub[s]=(S.sub[s]||0)+v;
  S.sessions=(S.sessions||[]).slice(-1500);
  S.sessions.push({t:ended,d,m:v,s,w:0,away:1});
  if(typeof window.srLogTelemetry==='function')window.srLogTelemetry('away',started,ended,s);
  delete S.away;S.awayUpdated=Date.now();back=false;save();stats();
  if(typeof window.srRenderTimeline==='function')window.srRenderTimeline();
  paint(L('اتضافت '+v+' دقيقة','Added '+v+' min'));
 };
 no.onclick=()=>{delete S.away;S.awayUpdated=Date.now();back=false;save();paint()};
 paint();
 new MutationObserver(()=>paint()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
