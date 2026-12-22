const $=s=>document.querySelector(s),el=(t,p,x)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;p&&p.append(e);return e};
let S={tasks:[],park:[],revs:[],log:{},goal:120,tech:0,cf:40,cb:8,scene:0};
try{const j=JSON.parse(localStorage.studyroom||'{}');for(const k of ['__proto__','constructor','prototype'])delete j[k];Object.assign(S,j)}catch(e){}
/* v9.11: normalize loaded/imported state so a corrupt backup can never break boot */
function normalizeState(){try{
 const arr=(k,ok)=>{if(!Array.isArray(S[k]))S[k]=[];else S[k]=S[k].filter(ok)};
 arr('tasks',x=>x&&typeof x==='object');arr('park',x=>typeof x==='string'||typeof x==='number');
 arr('revs',x=>x&&typeof x==='object');arr('sessions',x=>x&&typeof x==='object');
 arr('resources',x=>x&&typeof x==='object');arr('breakLinks',x=>x&&typeof x==='object');
 arr('rewards',x=>typeof x==='string');
 if(S.sessions.length>1500)S.sessions=S.sessions.slice(-1500);
 const obj=k=>{if(!S[k]||typeof S[k]!='object'||Array.isArray(S[k]))S[k]={};for(const d in S[k])if(typeof S[k][d]=='object')delete S[k][d]};
 obj('log');obj('sub');obj('subGoals');obj('trees');
 const num=(k,d,lo,hi)=>{if(typeof S[k]!='number'||!(S[k]>=lo&&S[k]<=hi))S[k]=d};
 num('goal',120,1,2000);num('tech',0,0,5);
 if(typeof S.name!='string'||!S.name)S.name='Me';
 if(S.uiLang!=='ar'&&S.uiLang!=='en')S.uiLang='en';
 if(typeof S.cur!='string'||!S.cur)S.cur='General';
 if(!S.keys||typeof S.keys!='object'||Array.isArray(S.keys))S.keys={};
 const opt=(k,lo,hi,d)=>{if(S[k]!==undefined&&!(+S[k]>=lo&&+S[k]<=hi))S[k]=d};
 opt('cf',1,600,40);opt('cb',1,120,8);opt('cl',1,600,45);opt('cn',2,10,4);
}catch(e){}}
normalizeState();
let saveWarned=false;
const writeState=()=>{try{localStorage.studyroom=JSON.stringify(S)}catch(e){
 /* v9.11: storage full — drop non-critical caches, retry once, then warn exactly once */
 try{localStorage.removeItem('sr_timer')}catch(_){}
 try{localStorage.removeItem('sr_profiles')}catch(_){}
 try{localStorage.studyroom=JSON.stringify(S);return}catch(e2){
  console.error('Study Room: could not persist state',e2);
  if(!saveWarned){saveWarned=true;alert(S.uiLang==='ar'?'تحذير: مساحة التخزين ممتلئة، فتعذّر حفظ تقدمك. صدّر نسخة احتياطية من الإعدادات ثم أعد تحميل الصفحة.':'Warning: local storage is full, so your progress could not be saved. Export a backup from Settings, then reload the page.')}
 }
}};
function save(){return runHooks('save',writeState)}
function setup(...a){return runHooks('setup',setupBase,...a)}
function draw(...a){return runHooks('draw',drawBase,...a)}
function chime(...a){return runHooks('chime',chimeBase,...a)}
function stats(...a){return runHooks('stats',statsBase,...a)}
function lists(...a){return runHooks('lists',listsBase,...a)}
function end(...a){return runHooks('end',endBase,...a)}
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')};

/* timer */
const T=[['Pomodoro 25/5',25,5,15,'One task per block. A long break follows every 4th.'],['Deep work 50/10',50,10,20,'For problem sets and writing. Put your phone in another room.'],['52/17',52,17,17,'Long focus, then a real break away from the screen.'],['90-minute block',90,20,20,'For one demanding project or a mock exam.'],['Flowtime',0,0,0,'Counts up. Stop when focus fades; your break is one fifth of that time.'],['Custom',0,0,0,'Set your own lengths.']];
let brk=false,run=false,used=0,t0=0,len=0,rounds=0;
const flow=()=>S.tech==4&&!brk, mins=()=>S.tech==5?[S.cf,S.cb,S.cl||S.cb*3]:T[S.tech].slice(1,4);
const elapsed=()=>used+(run?(Date.now()-t0)/1000:0);
function setupBase(b,secs){brk=b;run=false;used=0;len=secs??mins()[b?1:0]*60;draw()}
function drawBase(){const s=Math.max(0,Math.round(flow()?elapsed():len-elapsed())),t=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
 $('#time').textContent=t;document.title=t+(brk?(S.uiLang==='ar'?' استراحة':' break'):(S.uiLang==='ar'?' تركيز':' focus'));$('#go').textContent=run?'Pause':'Start';
 $('#phase').textContent=brk?'Break: stand up, drink water, then say aloud what you just learned.':'Focus, round '+(rounds+1);
 $('#custom').style.display=S.tech==5?'flex':'none';$('#tip').textContent=T[S.tech][4]}
function toggle(){ac();if(run){used=elapsed();run=false}else{t0=Date.now();run=true}draw()}
function endBase(){const e=elapsed();chime();
 if(brk)return setup(false);
 if(e>=60){rounds++;const m=Math.round((flow()?e:Math.min(e,len))/60),ab=!flow()&&e<len*.8;S.sessions=(S.sessions||[]).slice(-1500);S.sessions.push({t:Date.now(),d:day(),m,s:S.cur||'General',w:ab?1:0});if(!ab&&m>=15){S.trees=S.trees||{};S.trees[day()]=(S.trees[day()]||0)+1}save()}
 setup(true,S.tech==4?Math.max(60,Math.round(e/5)):mins()[rounds&&rounds%(S.tech==5&&S.cn||4)==0?2:1]*60)}
setInterval(()=>{if(run){if(typeof creditElapsed=='function')creditElapsed();if(!flow()&&elapsed()>=len)end();else draw()}},250);

/* sound */
let A,noise;
function ac(){if(!A){A=new (window.AudioContext||window.webkitAudioContext)();noise=A.createBuffer(1,A.sampleRate*4,A.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}A.resume();return A}
function tone(f,f2,dur,vol,out,when=0){const o=A.createOscillator(),g=A.createGain(),t=A.currentTime+when;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(out);o.start(t);o.stop(t+dur)}
function chimeBase(){ac();[523,659,784].forEach((f,i)=>tone(f,f,1,.25,A.destination,i*.25))}
function hiss(type,freq,vol,out){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;s.loop=true;f.type=type;f.frequency.value=freq;g.gain.value=vol;s.connect(f).connect(g).connect(out);s.start();return{s,g}}
const SND={
 Birds:o=>{hiss('lowpass',500,.05,o);return setInterval(()=>{if(Math.random()<.5){const f=2200+Math.random()*2200;for(let i=0;i<2+Math.random()*4;i++)tone(f,f*(.7+Math.random()*.7),.09,.12,o,i*.13)}},700)},
 Rain:o=>{hiss('highpass',1000,.18,o);hiss('lowpass',700,.3,o)},
 Waves:o=>{const n=hiss('lowpass',600,.35,o),l=A.createOscillator(),g=A.createGain();l.frequency.value=.1;g.gain.value=.3;l.connect(g).connect(n.g.gain);l.start()},
 Fireplace:o=>{hiss('lowpass',250,.6,o);return setInterval(()=>{if(Math.random()<.4)tone(900+Math.random()*2500,200,.03,.15,o)},90)},
 'Brown noise':o=>{hiss('lowpass',200,1.2,o)},
 'White noise':o=>{hiss('lowpass',8000,.12,o)}};
for(const [name,make] of Object.entries(SND)){const r=el('div',$('#sounds'));r.className='row';const b=el('button',r,name),v=el('input',r);v.type='range';v.max=1;v.step=.05;v.value=.6;let g,timer;
 b.onclick=()=>{ac();if(g){g.disconnect();clearInterval(timer);g=null}else{g=A.createGain();g.gain.value=v.value;g.connect(A.destination);timer=make(g)}b.classList.toggle('on',!!g)};
 v.oninput=()=>{if(g)g.gain.value=v.value}}

/* scenes, painted on canvas so they need no downloads */
const SC=[['Dusk hills','#232c5c','#e8907a','#ffd9a0','#141a33'],['Night sky','#050a1f','#27386b','#f4efe6','#0a1022'],['Forest morning','#8fb8b0','#e9e3b8','#fff6d0','#183a32'],['Sea sunset','#3b2d63','#f2a65a','#ffe2a8','#1d3154'],['Snow peaks','#5d7fa8','#cfdcec','#ffffff','#33486b']];
function paint(){const c=$('#bg'),x=c.getContext('2d'),w=c.width=innerWidth,h=c.height=innerHeight,[n,a,b,sun,land]=SC[S.scene]||SC[0],g=x.createLinearGradient(0,0,0,h);
 g.addColorStop(0,a);g.addColorStop(.8,b);x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle=sun;
 if(S.scene==1)for(let i=0;i<180;i++)x.fillRect(i*137.5%w,i*i*7.3%(h*.7),1.5,1.5);
 x.beginPath();x.arc(w*.68,h*.36,h*.07,0,7);x.fill();x.fillStyle=land;
 for(let k=0;k<3;k++){x.globalAlpha=.45+k*.27;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w+8;i+=8){const q=i/w*6+k*2,y=S.scene==3?Math.sin(q*9)*4:S.scene==4?Math.abs(Math.sin(q*1.7))*-h*.18+h*.08:Math.sin(q)*h*.05+Math.sin(q*2.7)*h*.02;x.lineTo(i,h*(.68+k*.1)+y)}x.lineTo(w,h);x.fill()}x.globalAlpha=1}
SC.forEach((s,i)=>el('button',$('#scenes'),s[0]).onclick=()=>{S.scene=i;S.wall=null;save();show()});

/* your files, kept in IndexedDB */
let db,url,mediaUrls=[];
const store=()=>db.transaction('f','readwrite').objectStore('f');
const all=()=>new Promise(r=>{if(!db)return r([]);const out=[],q=store().openCursor();q.onsuccess=()=>{const c=q.result;if(!c)return r(out);out.push({id:c.key,f:c.value});c.continue()}});
async function show(){const f=(await all()).find(o=>o.id==S.wall),v=$('#bgv'),c=$('#bg');if(url)URL.revokeObjectURL(url);url=null;v.hidden=true;v.pause();v.removeAttribute('src');v.load();paint();document.body.classList.remove('has-wall');document.body.style.background='var(--bg)';c.hidden=false;
 if(!f)return;url=URL.createObjectURL(f.f);c.hidden=true;document.body.classList.add('has-wall');
 if(f.f.type.startsWith('video')){v.src=url;v.hidden=false}else document.body.style.background=`url(${url}) center/cover fixed`}
async function media(){mediaUrls.forEach(u=>URL.revokeObjectURL(u));mediaUrls=[];const files=await all();$('#walls').textContent='';$('#mine').textContent='';
 for(const {id,f} of files){const audio=f.type.startsWith('audio'),li=el(audio?'div':'li',$(audio?'#mine':'#walls'));li.className='row';
  if(audio){el('span',li,f.name);const a=el('audio',li);a.controls=a.loop=true;const u=URL.createObjectURL(f);mediaUrls.push(u);a.src=u}else{const b=el('button',li,f.name);b.className='grow';b.onclick=()=>{S.wall=id;save();show()}}
  el('button',li,'Remove').onclick=()=>{store().delete(id).onsuccess=()=>{media();show()}}}}
for(const i of ['#af','#wf'])$(i).onchange=e=>{if(!db)return alert('This browser is blocking file storage. Try Chrome, Edge or Firefox outside private mode.');for(const f of e.target.files)store().add(f).onsuccess=media;e.target.value=''};
window.__srWallReady=new Promise(res=>{try{if(S.wall){document.body.classList.add('has-wall');const _c=$('#bg');if(_c)_c.hidden=true;}const q=indexedDB.open('studyroom',1);q.onupgradeneeded=()=>q.result.createObjectStore('f',{autoIncrement:true});q.onerror=()=>res();q.onsuccess=()=>{db=q.result;media();Promise.resolve(show()).then(res,res)}}catch(e){res()}});

/* lists and stats */
function item(ul,text,done,acts){const li=el('li',$(ul)),s=el('span',li,text);s.className='grow'+(done?' done':'');for(const [n,fn] of acts)el('button',li,n).onclick=()=>{fn();save();lists()}}
function listsBase(){for(const u of ['#tasks','#park','#revs'])$(u).textContent='';
 S.tasks.forEach((t,i)=>item('#tasks',t.n,t.d,[[t.d?'Undo':'Done',()=>t.d=!t.d],['Remove',()=>S.tasks.splice(i,1)]]));
 S.park.forEach((t,i)=>item('#park',t,false,[['Clear',()=>S.park.splice(i,1)]]));
 S.revs.forEach((r,i)=>{const due=r.due<=day();item('#revs',r.n+(due?' (due now)':' (due '+r.due+')'),false,[...(due?[['Recalled',()=>{r.k++;if(r.k>4)S.revs.splice(i,1);else r.due=day([1,3,7,14,30][r.k])}],['Forgot',()=>{r.k=0;r.due=day(1)}]]:[]),['Remove',()=>S.revs.splice(i,1)]])})}
for(const [f,add] of [['#tf',n=>S.tasks.push({n})],['#pf',n=>S.park.push(n)],['#rf',n=>S.revs.push({n,k:0,due:day(1)})]])$(f).onsubmit=e=>{e.preventDefault();const i=e.target.querySelector('input');add(i.value);i.value='';save();lists()};
function statsBase(){const m=S.log[day()]||0;let k=m?0:-1,n=0;while(S.log[day(k)]){n++;k--}
 $('#sum').textContent=`Today: ${m} of ${S.goal} minutes. Streak: ${n} day${n==1?'':'s'}.`;$('#goalbar').max=S.goal;$('#goalbar').value=m;
 const v=[...Array(7)].map((_,i)=>S.log[day(i-6)]||0),top=Math.max(...v,1);$('#bars').textContent='';
 v.forEach((x,i)=>{const d=el('div',$('#bars'));el('i',d).style.height=x/top*70+'px';el('span',d,new Date(day(i-6)+'T12:00').toLocaleDateString('en',{weekday:'short'}))})}

/* wiring */
document.querySelectorAll('section').forEach((s,i)=>{const b=el('button',$('#tabs'),s.dataset.n);b.onclick=()=>{document.querySelectorAll('section,#tabs button').forEach(e=>e.classList.remove('on'));s.classList.add('on');b.classList.add('on')};if(!i)b.click()});
T.forEach((t,i)=>el('option',$('#tech'),t[0]).value=i);$('#tech').value=S.tech;
$('#tech').onchange=e=>{S.tech=+e.target.value;save();setup(false)};
for(const k of ['cf','cb','goal']){$('#'+k).value=S[k];$('#'+k).onchange=e=>{S[k]=Math.max(1,+e.target.value||S[k]);save();stats();if(k!='goal')setup(false)}}
$('#go').onclick=toggle;$('#skip').onclick=end;$('#reset').onclick=()=>setup(brk,len);
const zen=()=>document.body.classList.toggle('zen'),full=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
$('#zen').onclick=zen;$('#full').onclick=full;
onkeydown=e=>{if(e.target.matches('input,select,textarea,button')||document.querySelector('dialog[open]'))return;const K=S.keys||{toggle:'Space',focus:'KeyX',zen:'KeyZ',full:'KeyF'};if(e.code===K.toggle){e.preventDefault();toggle()}else if(e.code===K.zen){e.preventDefault();zen()}else if(e.code===K.full){e.preventDefault();full()}};
$('#exp').onclick=()=>{const a=el('a');const u=URL.createObjectURL(new Blob([JSON.stringify({...S,online:undefined})]));a.href=u;a.download='study-room-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
$('#imp').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!j||typeof j!='object'||Array.isArray(j))throw 0;delete j.online;for(const k of ['__proto__','constructor','prototype'])delete j[k];Object.assign(S,j);normalizeState();save();location.reload()}catch(x){alert('That file is not a Study Room backup.')}};
let rz;onresize=()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(paint)};setup(false);lists();stats();paint();
