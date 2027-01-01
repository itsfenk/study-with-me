/* ambient fireflies and a burst when a session ends */
const fx=$('#fx');fx.setAttribute('aria-hidden','true');for(let i=0;i<14;i++){const f=el('i',fx);f.className='ff';f.style.cssText=`left:${Math.random()*100}%;--dx:${Math.random()*120-60}px;animation-duration:${14+Math.random()*14}s;animation-delay:${-Math.random()*20}s`}
function burst(){for(let i=0;i<28;i++){const p=el('i',fx),a=Math.random()*6.28,d=120+Math.random()*200;p.className='cf';p.style.cssText=`--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d-90}px;--c:${['var(--lamp)','#fff','#ff8f6b','#8cc657'][i%4]}`;setTimeout(()=>p.remove(),1400)}}
after('chime',()=>{if(!brk)burst()});
setInterval(()=>document.body.classList.toggle('running',run&&!brk),500);
/* real mechanical split-flap flip clock (Fliqlo-style 4-layer 3D hinge) */
let pm='',ps='';const tm=$('#time');
function mkFlap(cur,prev){
 const card=document.createElement('span');
 card.className='flip-card sf-card';
 // Accessible single value node so $('#time').textContent stays clean "MM:SS"
 const sr=document.createElement('span');sr.className='sf-val';sr.textContent=cur;card.append(sr);
 const hasFlip=prev&&prev!==cur;
 const oldV=hasFlip?prev:cur;
 // Static halves
 const top=document.createElement('span');top.className='sf-half sf-top';top.dataset.v=cur;
 const bot=document.createElement('span');bot.className='sf-half sf-bot';bot.dataset.v=oldV;
 card.append(top,bot);
 if(hasFlip){
  // Falling upper flap (shows OLD value, folds 0 -> -90deg around bottom hinge)
  const ft=document.createElement('span');ft.className='sf-half sf-ft';ft.dataset.v=oldV;
  // Unfolding lower flap (shows NEW value, unfolds 90 -> 0deg around top hinge)
  const fb=document.createElement('span');fb.className='sf-half sf-fb';fb.dataset.v=cur;
  card.append(ft,fb);
  // Force clean animation start & settle static bottom to new value after fold completes
  card.classList.add('sf-anim');
  let done=false;const fin=()=>{if(done)return;done=true;bot.dataset.v=cur;ft.remove();fb.remove();card.classList.remove('sf-anim')};fb.addEventListener('animationend',fin,{once:true});setTimeout(fin,780);
 }
 return card;
}
function flip(){
 if(document.body.dataset.clock!='flip'){if(tm&&tm.querySelector('.sf-card')){const mm=(tm.textContent||'').match(/(\d\d):(\d\d)/);tm.textContent=mm?`${mm[1]}:${mm[2]}`:(typeof fmt==='function'?fmt(left):'25:00');}return;}
 const t=tm.textContent.trim();
 if(!/^\d\d:\d\d$/.test(t))return;
 const[m,s]=t.split(':');
 const mChanged=m!==pm,sChanged=s!==ps;
 const existing=tm.querySelectorAll('.sf-card');
 if(existing.length===2){
  // Update ONLY the card(s) that actually changed so the other card stays rock-solid
  if(mChanged)existing[0].replaceWith(mkFlap(m,pm));
  if(sChanged)existing[1].replaceWith(mkFlap(s,ps));
 }else{
  tm.textContent='';
  tm.append(mkFlap(m,pm));
  const col=document.createElement('span');col.className='flip-colon';col.textContent=':';tm.append(col);
  tm.append(mkFlap(s,ps));
 }
 pm=m;ps=s;
}
new MutationObserver(()=>{if(!tm.querySelector('.sf-card'))flip()}).observe(tm,{childList:true});
/* settings: look and study buddy */
const row=(c,key,def,opts,after)=>{const r=el('div',c);r.className='opt-pills';const sync=()=>r.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(S[key]??def)==b.dataset.v));
 opts.forEach(([v,l])=>{const b=el('button',r,l);b.dataset.v=v;b.onclick=()=>{S[key]=typeof def=='number'?+v:v;save();sync();after&&after()}});sync()};
const chk=(c,t,key,after)=>{const l=el('label',c);l.append(Object.assign(el('input'),{type:'checkbox',checked:S[key]!==false,onchange:e=>{S[key]=e.target.checked;save();after&&after()}}),' '+t)};
const look=()=>{const mode=S.clock||'ring';document.body.dataset.font=S.font||'Outfit';document.body.dataset.clock=mode;document.body.classList.toggle('nofx',S.fx===false);pm=ps='';if(mode!=='flip'&&tm){const raw=tm.textContent||'';const mm=raw.match(/(\d\d):(\d\d)/);tm.innerHTML='';tm.textContent=mm?`${mm[1]}:${mm[2]}`:(typeof fmt==='function'?fmt(left):'25:00');}if(typeof draw=='function')draw();if(mode=='flip')flip()};
const c1=card('Look and feel');el('p',c1,'Font');row(c1,'font','Outfit',[['Outfit','Outfit'],['Cairo','Cairo'],['Mono','Mono'],['Serif','Serif'],['Thmanyah','ثمانية']],look);
el('p',c1,'Clock');row(c1,'clock','ring',[['ring','Ring'],['flip','Flip'],['minimal','Minimal']],look);chk(c1,'Ambient animations','fx',look);look();
const c2=card('Study buddy');
const bchk=el('label',c2);bchk.append(Object.assign(el('input'),{type:'checkbox',checked:S.buddy===true,onchange:e=>{S.buddy=e.target.checked;save()}}),' Check in on me while I focus');el('p',c2,'Every (minutes)');row(c2,'bi',20,[[10,'10'],[15,'15'],[20,'20'],[30,'30']],()=>nm=null);
chk(c2,'Nudge me if I leave this tab','nudgeTab');
el('p',c2,'Language');row(c2,'lang','ar',[['ar','العربي'],['en','English']]);
[...st.querySelectorAll('.card')].filter(c=>/Backup|Shortcuts/.test(c.textContent.slice(0,9))).forEach(c=>st.append(c));
/* the buddy: talks like someone studying next to you, and keeps your time honest */
const BT={ar:{chk:[m=>`لسه معايا؟ عدّى ${m} دقيقة.`,()=>S.cur&&S.cur!='General'?`لسه في ${S.cur}؟ كمّل، أنا جنبك.`:'لسه ماسك في اللي بتعمله؟ أنا جنبك.','خد نفس، اشرب مية لو عطشان، وكمّل.','مش لازم تفهم كل حاجة دلوقتي. كمّل بس.','الجزء الصعب عدّى. شوية كمان.','أنا بذاكر معاك هنا. إنت كمان، صح؟'],away:['فين رحت؟ الوقت ماشي وإنت بره.','الجلسة لسه شغالة. ارجع لما تخلص اللي بتعمله.'],back:'حمدلله على السلامة. كمّل من حيث وقفت.',pause:'شكلك مشيت من قدام الشاشة، فوقفت العداد عشان وقتك يفضل صادق.',here:'معاك',rest:'هستريح شوية',go:'كمّل'},
 en:{chk:[m=>`Still with me? ${m} minutes in.`,()=>S.cur&&S.cur!='General'?`Still on ${S.cur}? Keep going, I'm right here.`:'Still on it? I’m right here with you.','Deep breath, sip of water, keep going.','You don’t have to get it all today. Just keep going.','The hard part is behind you. A bit more.','I’m studying here too. You are, right?'],away:['Where did you go? The clock is still running.','Your session is still going. Come back when you’re done.'],back:'Welcome back. Pick up where you left off.',pause:'Looks like you stepped away, so I paused the timer to keep your time honest.',here:'I’m here',rest:'Need a break',go:'Resume'}};
const L=()=>BT[S.lang||'ar'],pick=a=>{let x;do x=a[Math.random()*a.length|0];while(x===pick.l&&a.length>1);return pick.l=x};
const bd=$('#buddy');let bt,ct,nm=null,away,awayFlag=false;
const hide=()=>{clearTimeout(bt);clearTimeout(ct);bd.classList.remove('show')};
function say(msg,btns=[],ms=7000){clearTimeout(bt);bd.textContent='';el('span',bd,msg);const r=el('div',bd);r.className='row';btns.forEach(([l,f])=>el('button',r,l).onclick=()=>{hide();f&&f()});bd.classList.add('show');if(ms)bt=setTimeout(hide,ms);
 try{if(document.hidden&&S.notif&&Notification.permission=='granted')new Notification('Study Room',{body:msg})}catch(e){}}
function ask(m){const t=L(),f=pick(t.chk);say(typeof f=='function'?f(m):f,[[t.here],[t.rest,()=>{if(run)toggle()}]],0)}
setInterval(()=>{if(!run||brk||S.buddy!==true)return;const e=elapsed()/60,bi=S.bi||20;if(nm==null)nm=Math.floor(e/bi+1)*bi;if(e>=nm){nm=Math.floor(e/bi+1)*bi;ask(Math.floor(e))}},1000);
before('setup',()=>{nm=null;hide()});
document.addEventListener('visibilitychange',()=>{if(S.nudgeTab===false)return;
 if(document.hidden&&run&&!brk)away=setTimeout(()=>{awayFlag=true;const m=pick(L().away);document.title=m;try{if(S.notif&&Notification.permission=='granted')new Notification('Study Room',{body:m})}catch(e){}},20000);
 else{clearTimeout(away);if(awayFlag){awayFlag=false;draw();if(run&&!brk)say(L().back,[],4000)}}});
/* a plain-language Review page */
const rp=document.querySelector('section[data-n="Review"] > p');if(rp){const h=el('div');h.className='rev-help';h.dir='rtl';h.innerHTML='<b>إيه هي صفحة Review؟</b> دي طريقة <b>التكرار المتباعد</b> عشان المعلومة تثبت وما تتنسيش. اكتب أي حاجة ذاكرتها، والتطبيق يفكّرك تراجعها بعد <b>1 ← 3 ← 7 ← 14 ← 30 يوم</b>. لما يجي الميعاد افتكرها من دماغك الأول من غير ما تفتح الورق، وبعدين اضغط <b>Recalled</b> لو افتكرتها أو <b>Forgot</b> لو نسيتها.';rp.replaceWith(h)}
