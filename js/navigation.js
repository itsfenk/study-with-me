const IC={Timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',Tasks:'<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',Review:'<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/>',Sounds:'<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2"/>',Scenes:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/>',Progress:'<path d="M12 21v-7M12 14c-4 0-6-3-6-6 3 0 6 2 6 6zM12 14c4 0 6-3 6-6-3 0-6 2-6 6zM8 21h8"/>',Leaderboard:'<path d="M7 20V10M12 20V4M17 20v-7M4 20h16"/>',Settings:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'};
const ico=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const SUB={Tasks:'What to finish, and what to park',Review:'Spaced repetition: recall, then check',Sounds:'Mix your own focus atmosphere',Scenes:'Pick or download a view',Progress:'Your forest, one session at a time',Leaderboard:'You and your friends',Settings:'Make it yours'};
/* settings page: the loose controls move here */
const st=sec('Settings'),card=(t,...n)=>{const c=el('div',st);c.className='card';el('h3',c,t);n.forEach(x=>x&&c.append(x));return c};
const find=(q,t)=>[...gp.querySelectorAll(q)].find(x=>x.textContent.startsWith(t));
card('Appearance',thb);card('Timer',au,$('#goal').parentNode,eb);card('Notifications',nl);
card('Streak',find('b','Missed').parentNode,find('small','Streak'));card('Backup',$('#exp').parentNode);
card('Shortcuts',Object.assign(find('p','Keys'),{textContent:'Space start or pause · X full focus · Z hide extras · F full screen · Esc back'}));
/* header, popover menu, mini timer */
const ph=el('div');ph.id='ph';$('#side').prepend(ph);
const pop=el('div',document.body);pop.id='pop';pop.hidden=true;
function closePageBase(){document.body.classList.remove('menu');pop.hidden=true;pop.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('cur',!i))}
function openPage(...a){return runHooks('openPage',openPageBase,...a)}
function closePage(...a){return runHooks('closePage',closePageBase,...a)}
function openPageBase(n){if(n=='Timer')return closePage();document.body.classList.add('menu');pop.hidden=true;
 document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.dataset.n==n));pop.querySelectorAll('button').forEach(b=>b.classList.toggle('cur',b.dataset.n==n));
 ph.innerHTML=ico(n)+'<div><h2></h2><small></small></div><button>‹ Timer</button>';ph.querySelector('h2').textContent=n;ph.querySelector('small').textContent=SUB[n];ph.querySelector('button').onclick=closePage;
 $('#side').scrollTop=0;if(n=='Leaderboard')rank();if(n=='Progress')gardenR()}
Object.keys(IC).forEach((n,i)=>{const b=el('button',pop);b.dataset.n=n;b.style.animationDelay=i*28+'ms';b.innerHTML=ico(n)+'<span></span>';b.lastChild.textContent=n;b.onclick=()=>openPage(n);if(!i)b.classList.add('cur')});
$('#menu').innerHTML=ico('Settings').replace(IC.Settings,'<path d="M4 7h16M4 12h16M4 17h16"/>')+'<span>Menu</span>';
$('#menu').onclick=e=>{e.stopPropagation();const r=$('#menu').getBoundingClientRect();if(document.documentElement.dir==='rtl'){pop.style.left='auto';pop.style.right=(innerWidth-r.right)+'px'}else{pop.style.right='auto';pop.style.left=r.left+'px'}pop.style.top=r.bottom+8+'px';pop.hidden=!pop.hidden};
document.addEventListener('click',e=>{if(!pop.contains(e.target))pop.hidden=true});
addEventListener('keydown',e=>{if(e.code=='Escape'){if(!pop.hidden)pop.hidden=true;else closePage()}});
const chip=$('#chip');chip.onclick=closePage;new MutationObserver(()=>chip.textContent=$('#time').textContent).observe($('#time'),{childList:true});chip.textContent=$('#time').textContent;
document.querySelectorAll('#scenes button').forEach((b,i)=>b.style.background=`linear-gradient(160deg,${SC[i][1]},${SC[i][2]})`);
/* home polish: greeting, minute ticks, today bar */
const hello=el('div');hello.id='hello';$('#intent').before(hello);const hr=new Date().getHours();hello.textContent=(hr<12?'Good morning':hr<18?'Good afternoon':'Good evening')+(S.online?', '+S.online.name:'');
dial.querySelector('svg').insertAdjacentHTML('afterbegin','<circle cx="50" cy="50" r="43" stroke="#ffffff30" stroke-width="2.4" stroke-dasharray=".3 1.37" pathLength="100"/>');
const td=el('div');td.id='today';$('#tip').after(td);const tp=el('progress',td);tp.max=100;const tt=el('span',td);td.prepend(tt);
after('stats',()=>{const m=S.log[day()]||0;tt.textContent=`Today ${m} of ${S.goal} min`;tp.max=S.goal;tp.value=m});stats();
