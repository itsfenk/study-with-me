/* time is credited every minute, so closing the laptop never loses it */
let credited=0,last=Date.now();
before('setup',()=>{credited=0});
const snap=()=>put('sr_timer',{brk,run,used,t0,len,rounds,credited,seen:Date.now(),tech:S.tech,intent:$('#intent').value});
function creditElapsed(){if(!run||brk)return;const e=elapsed(),m=Math.floor(Math.min(e,flow()?7200:len)/60);
 if(m>credited){S.log[day()]=(S.log[day()]||0)+m-credited;S.sub=S.sub||{};S.sub[S.cur||'General']=(S.sub[S.cur||'General']||0)+m-credited;credited=m;save();stats()}}
function tickTimer(){if(!run)return;creditElapsed();if(!brk&&flow()&&elapsed()>=7200)end();else if(!flow()&&elapsed()>=len)end();else draw();snap()}
setInterval(()=>{last=Date.now();tickTimer()},1000);
addEventListener('pagehide',()=>{snap();try{if(S.online)navigator.sendBeacon('/api/board',new Blob([JSON.stringify({...S.online,log:S.log})],{type:'application/json'}))}catch(e){}});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&run)tickTimer();else snap()});
(()=>{const st=J('sr_timer',null);if(!st||st.tech!=S.tech||Date.now()-st.seen>216e5)return;
 ({brk,rounds,credited,len}=st);$('#intent').value=st.intent||'';used=st.used;
 if(st.run){t0=st.t0;run=true;tickTimer()}else draw()})();
navigator.storage?.persist?.();

/* sync merges your saved days back, and shows who is studying right now */
sync();
