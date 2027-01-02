/* v12.3: Durable timer persistence + Sleep/Away telemetry tracking.
   Never wipes active sessions after 6h or technique switch, and logs active/away/gap windows. */
let credited=0,last=Date.now();
const TEL_MAX=240;
const telCutoff=()=>Date.now()-14*86400000;
function srLogTelemetry(kind,tStart,tEnd,subj){
 const t0=Math.round(+tStart||0),t1=Math.round(+tEnd||0);
 if(!t0||t1<=t0)return;
 S.telemetry=Array.isArray(S.telemetry)?S.telemetry:[];
 const d=new Date(t0).toLocaleDateString('en-CA');
 const s=subj||S.cur||'General';
 const lastE=S.telemetry[S.telemetry.length-1];
 if(lastE&&lastE.k===kind&&lastE.s===s&&lastE.d===d&&t0-lastE.e<120000){
  lastE.e=Math.max(lastE.e,t1);
 }else{
  S.telemetry.push({t:t0,e:t1,d,k:kind,s});
 }
 const cut=telCutoff();
 if(S.telemetry.length>TEL_MAX||S.telemetry[0]?.t<cut){
  S.telemetry=S.telemetry.filter(x=>x&&x.e>=cut).slice(-TEL_MAX);
 }
}
window.srLogTelemetry=srLogTelemetry;

before('setup',()=>{credited=0});
const snap=()=>put('sr_timer',{brk,run,used,t0,len,rounds,credited,seen:Date.now(),tech:S.tech,intent:$('#intent').value});
function creditElapsed(){
 if(!run)return;
 const activeM=(S.activeMode&&S.activeMode!=='study')?S.activeMode:(brk?'play':'study');
 const e=elapsed(),m=Math.floor(Math.min(e,flow()?7200:len)/60);
 if(m>credited){
  const diff=m-credited;
  credited=m;
  const now=Date.now();
  if(activeM==='study'&&!brk){
   const subKey=typeof window.srResolveSubject==='function'?window.srResolveSubject(S.cur||'General'):(S.cur||'General');
   S.log[day()]=(S.log[day()]||0)+diff;
   S.sub=S.sub||{};
   S.sub[subKey]=(S.sub[subKey]||0)+diff;
   srLogTelemetry('active',now-diff*60000,now,subKey);
  }else{
   const actName=(S.activeActs&&S.activeActs[activeM])||(activeM==='deen'?'قرآن / ورد':activeM==='hobby'?'قراءة':'ألعاب');
   if(typeof window.srLogActivity==='function'){
    window.srLogActivity(activeM,actName,diff);
   }else{
    S.activities=S.activities||{play:{},deen:{},hobby:{}};
    S.activities[activeM]=S.activities[activeM]||{};
    S.activities[activeM][actName]=(+S.activities[activeM][actName]||0)+diff;
    S.actLog=S.actLog||{};
    if(!S.actLog[day()])S.actLog[day()]={play:0,deen:0,hobby:0};
    S.actLog[day()][activeM]=(+S.actLog[day()][activeM]||0)+diff;
   }
   srLogTelemetry(activeM,now-diff*60000,now,actName);
  }
  save();stats();
 }
}
function checkSleepGap(prevSeen){
 const now=Date.now();
 if(prevSeen&&now-prevSeen>90000){
  srLogTelemetry(S.away?'away':'gap',prevSeen,now,S.cur||'General');
  save();
  if(typeof window.srRenderTimeline==='function')window.srRenderTimeline();
 }
 last=now;
}
function tickTimer(){
 if(!run)return;
 creditElapsed();
 if(!brk&&flow()&&elapsed()>=7200)end();
 else if(!flow()&&elapsed()>=len)end();
 else tick();
 snap();
}
setInterval(()=>{
 const prev=last;
 checkSleepGap(prev);
 tickTimer();
},1000);
function srFlushState(){
 try{if(run)creditElapsed();}catch(e){}
 try{snap();}catch(e){}
 try{if(typeof save==='function')save();}catch(e){}
 try{
  if(S.online&&navigator.sendBeacon){
   navigator.sendBeacon('/api/board',new Blob([JSON.stringify({...S.online,log:S.log})],{type:'application/json'}));
  }
 }catch(e){}
}
addEventListener('pagehide',srFlushState);
addEventListener('beforeunload',srFlushState);
document.addEventListener('freeze',srFlushState);
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){
  const st=J('sr_timer',null);
  checkSleepGap(st?.seen||last);
  if(run)tickTimer();
 }else{
  srFlushState();
 }
});
document.addEventListener('resume',()=>{
 const st=J('sr_timer',null);
 checkSleepGap(st?.seen||last);
 if(run)tickTimer();
});
(()=>{
 const st=J('sr_timer',null);
 if(!st)return;
 const now=Date.now();
 if(st.seen&&now-st.seen>90000){
  srLogTelemetry(S.away?'away':'gap',st.seen,now,S.cur||'General');
 }
 if(st.run||st.used>0||st.credited>0){
  brk=!!st.brk;
  rounds=Number.isFinite(+st.rounds)?+st.rounds:rounds;
  credited=Number.isFinite(+st.credited)?+st.credited:0;
  len=Number.isFinite(+st.len)&&+st.len>0?+st.len:len;
  $('#intent').value=st.intent||'';
  used=Number.isFinite(+st.used)?+st.used:0;
  if(st.run&&st.t0){t0=st.t0;run=true;tickTimer()}else draw();
 }
})();
navigator.storage?.persist?.();

/* sync merges your saved days back, and shows who is studying right now */
sync();
