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
let drawKey='';
const stateKey=()=>[run,brk,rounds,S.tech,len,used,S.uiLang,S.cur,S.cf,S.cb].join('|');
function draw(...a){const r=runHooks('draw',drawBase,...a);drawKey=stateKey();return r}
// every timer tick: only the digits, unless something besides time changed
function tick(){if(stateKey()===drawKey)paintTime();else draw()}
function chime(...a){return runHooks('chime',chimeBase,...a)}
function stats(...a){return runHooks('stats',statsBase,...a)}
function lists(...a){return runHooks('lists',listsBase,...a)}
function end(...a){return runHooks('end',endBase,...a)}
// #side always lives in <main>; layouts only borrow it. Never restore it to "wherever it was",
// because that may be another layout's (now hidden) container.
const restoreSidePanel=host=>{const s=$('#side');if(s&&s.parentNode===host)$('main').append(s)};
const escHtml=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')};

/* timer */
const T=[['Pomodoro 25/5',25,5,15,'One task per block. A long break follows every 4th.'],['Deep work 50/10',50,10,20,'For problem sets and writing. Put your phone in another room.'],['52/17',52,17,17,'Long focus, then a real break away from the screen.'],['90-minute block',90,20,20,'For one demanding project or a mock exam.'],['Flowtime',0,0,0,'Counts up. Stop when focus fades; your break is one fifth of that time.'],['Custom',0,0,0,'Set your own lengths.']];
let brk=false,run=false,used=0,t0=0,len=0,rounds=0;
const flow=()=>S.tech==4&&!brk, mins=()=>S.tech==5?[S.cf,S.cb,S.cl||S.cb*3]:T[S.tech].slice(1,4);
const elapsed=()=>used+(run?(Date.now()-t0)/1000:0);
function setupBase(b,secs){brk=b;run=false;used=0;len=secs??mins()[b?1:0]*60;draw()}
function paintTime(){const s=Math.max(0,Math.round(flow()?elapsed():len-elapsed())),t=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
 if($('#time').dataset.last!==t){$('#time').dataset.last=t;$('#time').textContent=t;}const title=t+(brk?(S.uiLang==='ar'?' استراحة':' break'):(S.uiLang==='ar'?' تركيز':' focus'));if(document.title!==title)document.title=title}
function drawBase(){paintTime();$('#go').textContent=run?'Pause':'Start';
 $('#phase').textContent=brk?'Break: stand up, drink water, then say aloud what you just learned.':'Focus, round '+(rounds+1);
 $('#custom').style.display=S.tech==5?'flex':'none';$('#tip').textContent=T[S.tech][4]}
function toggle(){ac();if(run){used=elapsed();run=false}else{t0=Date.now();run=true}draw()}
function endBase(){const e=elapsed();chime();
 if(brk)return setup(false);
 if(e>=60){rounds++;const m=Math.round((flow()?e:Math.min(e,len))/60),ab=!flow()&&e<len*.8;S.sessions=(S.sessions||[]).slice(-1500);S.sessions.push({t:Date.now(),d:day(),m,s:S.cur||'General',w:ab?1:0});if(!ab&&m>=15){S.trees=S.trees||{};S.trees[day()]=(S.trees[day()]||0)+1}save()}
 setup(true,S.tech==4?Math.max(60,Math.round(e/5)):mins()[rounds&&rounds%(S.tech==5&&S.cn||4)==0?2:1]*60)}
setInterval(()=>{if(run){if(typeof creditElapsed=='function')creditElapsed();if(!flow()&&elapsed()>=len)end();else tick()}},250);

/* sound */
let A,noise;
function ac(){if(!A){A=new (window.AudioContext||window.webkitAudioContext)();noise=A.createBuffer(1,A.sampleRate*4,A.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}A.resume();return A}
function tone(f,f2,dur,vol,out,when=0){const o=A.createOscillator(),g=A.createGain(),t=A.currentTime+when;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(out);o.start(t);o.stop(t+dur)}
function chimeBase(){ac();[523,659,784].forEach((f,i)=>tone(f,f,1,.25,A.destination,i*.25))}
/* scenes, painted on canvas so they need no downloads */
const SC=[
 ['Dusk hills','#232c5c','#e8907a','#ffd9a0','#141a33'],
 ['Night sky','#050a1f','#27386b','#f4efe6','#0a1022'],
 ['Forest morning','#8fb8b0','#e9e3b8','#fff6d0','#183a32'],
 ['Sea sunset','#3b2d63','#f2a65a','#ffe2a8','#1d3154'],
 ['Snow peaks','#5d7fa8','#cfdcec','#ffffff','#33486b'],
 ['Aurora','#071324','#13384a','#a7f3d0','#081a26'],
 ['Desert dusk','#4a2511','#e08a4b','#ffe4a3','#6b3419'],
 ['Rainy city','#101828','#2a3b55','#cbd5e1','#0c1320'],
 ['Sakura twilight','#31244f','#c07ca4','#ffe4f0','#241936'],
 ['Ocean deep','#042038','#0e6b8a','#9ce9f5','#063350']
];
function paint(){const c=$('#bg'),x=c.getContext('2d'),w=c.width=innerWidth,h=c.height=innerHeight,sc=+S.scene||0,[n,a,b,sun,land]=SC[sc]||SC[0],g=x.createLinearGradient(0,0,0,h);
 g.addColorStop(0,a);g.addColorStop(.82,b);x.fillStyle=g;x.fillRect(0,0,w,h);
 if(sc===1||sc===5||sc===8){x.fillStyle='#ffffff';for(let i=0;i<(sc===1?180:110);i++){x.globalAlpha=.3+((i*37)%10)/14;x.fillRect((i*137.5)%w,(i*i*7.3)%(h*.68),sc===1?1.6:1.3,sc===1?1.6:1.3)}x.globalAlpha=1}
 if(sc===5){for(let r=0;r<3;r++){const ag=x.createLinearGradient(0,h*.08,0,h*.55);ag.addColorStop(0,'#2dd4bf00');ag.addColorStop(.45,r===1?'#a78bfa44':'#34d39955');ag.addColorStop(1,'#2dd4bf00');x.fillStyle=ag;x.beginPath();for(let i=0;i<=w+16;i+=16){const yy=h*(.22+r*.07)+Math.sin(i/w*5+r*1.8)*h*.06;if(!i)x.moveTo(i,yy);else x.lineTo(i,yy)}for(let i=w+16;i>=0;i-=16){const yy=h*(.38+r*.08)+Math.sin(i/w*4.5+r*2.2)*h*.05;x.lineTo(i,yy)}x.closePath();x.fill()}}
 if(sc===9){x.fillStyle='#ffffff14';for(let r=0;r<5;r++){const bx=w*(.15+r*.18);x.beginPath();x.moveTo(bx,0);x.lineTo(bx+w*.05,0);x.lineTo(bx+w*.16,h);x.lineTo(bx+w*.02,h);x.closePath();x.fill()}x.fillStyle='#cffafe33';for(let i=0;i<26;i++){x.beginPath();x.arc((i*97.3)%w,(i*61.7)%h,2+(i%5)*1.2,0,7);x.fill()}}
 if(sc!==7&&sc!==9){x.fillStyle=sun;x.beginPath();x.arc(w*(sc===6?.32:.68),h*(sc===6?.52:.34),h*(sc===6?.11:.068),0,7);x.fill()}
 if(sc===7){x.strokeStyle='#cbd5e138';x.lineWidth=1;for(let i=0;i<110;i++){const rx=(i*73.1)%w,ry=(i*41.9)%h;x.beginPath();x.moveTo(rx,ry);x.lineTo(rx-4,ry+18);x.stroke()}}
 if(sc===8){for(let i=0;i<32;i++){x.fillStyle=i%2?'#fbcfe8cc':'#f9a8d4aa';x.beginPath();x.ellipse((i*89.4)%w,(i*53.2)%(h*.85),4,2.2,(i%6)*.5,0,7);x.fill()}}
 if(sc===7){x.fillStyle=land;for(let bx=0;bx<w;bx+=46){const bh=h*(.12+((bx*17)%18)/100);x.fillRect(bx,h-bh-h*.06,40,bh+h*.1);x.fillStyle='#fbbf2444';for(let wy=h-bh;wy<h-h*.08;wy+=14){for(let wx=bx+6;wx<bx+34;wx+=10){if(((wx+wy)*13)%5===0)x.fillRect(wx,wy,4,6)}}x.fillStyle=land}}
 x.fillStyle=land;
 if(sc!==7){for(let k=0;k<3;k++){x.globalAlpha=.42+k*.28;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w+8;i+=8){const q=i/w*6+k*2,y=sc===3||sc===9?Math.sin(q*8+k)*5:sc===4?Math.abs(Math.sin(q*1.7))*-h*.18+h*.08:sc===6?Math.sin(q*1.3+k)*h*.065:Math.sin(q)*h*.05+Math.sin(q*2.7)*h*.02;x.lineTo(i,h*(.68+k*.1)+y)}x.lineTo(w,h);x.fill()}x.globalAlpha=1}}
SC.forEach((s,i)=>el('button',$('#scenes'),s[0]).onclick=()=>{S.scene=i;S.wall=null;document.querySelectorAll('.sr-wall-card.act').forEach(c=>c.classList.remove('act'));document.querySelectorAll('.sr-wall-ck').forEach(c=>c.remove());save();show()});

/* your files, kept in IndexedDB */
let db,url,mediaUrls=[];
const store=()=>db.transaction('f','readwrite').objectStore('f');
const all=()=>new Promise(r=>{if(!db)return r([]);const out=[],q=store().openCursor();q.onsuccess=()=>{const c=q.result;if(!c)return r(out);out.push({id:c.key,f:c.value});c.continue()}});
async function show(){const f=(await all()).find(o=>o.id==S.wall),v=$('#bgv'),c=$('#bg');if(url)URL.revokeObjectURL(url);url=null;v.hidden=true;v.pause();v.removeAttribute('src');v.load();paint();document.body.classList.remove('has-wall');document.body.style.background='transparent';document.body.style.backgroundImage='';c.hidden=false;
 if(!f)return;url=URL.createObjectURL(f.f);c.hidden=true;document.body.classList.add('has-wall');
 if(f.f.type.startsWith('video')){v.src=url;v.hidden=false}else document.body.style.background=`url(${url}) center/cover fixed`}
async function media(){mediaUrls.forEach(u=>URL.revokeObjectURL(u));mediaUrls=[];const files=await all(),wBox=$('#walls'),mBox=$('#mine');if(wBox)wBox.textContent='';if(mBox)mBox.textContent='';
 const isAr=()=>S.uiLang==='ar';
 for(const {id,f} of files){const audio=f.type.startsWith('audio'),vid=f.type.startsWith('video');
  if(audio){if(!mBox)continue;const li=el('div',mBox);li.className='row';el('span',li,f.name);const a=el('audio',li);a.controls=a.loop=true;const u=URL.createObjectURL(f);mediaUrls.push(u);a.src=u;
   el('button',li,isAr()?'حذف':'Remove').onclick=()=>{store().delete(id).onsuccess=()=>{media();show()}};continue}
  if(!wBox)continue;
  const u=URL.createObjectURL(f);mediaUrls.push(u);
  const li=el('li',wBox);li.className='sr-wall-card'+(S.wall==id?' act':'');
  const th=el('div',li);th.className='sr-wall-thumb';th.title=f.name;
  th.onclick=()=>{S.wall=id;save();show();wBox.querySelectorAll('.sr-wall-card').forEach(c=>c.classList.remove('act'));li.classList.add('act');wBox.querySelectorAll('.sr-wall-ck').forEach(c=>c.remove());el('span',th,'✓').className='sr-wall-ck'};
  if(vid){const v=el('video',th);v.src=u;v.muted=true;v.playsInline=true;v.preload='metadata';v.onmouseenter=()=>{try{v.play()}catch{}};v.onmouseleave=()=>{try{v.pause();v.currentTime=0}catch{}};const bd=el('span',th,'▶ VIDEO');bd.className='sr-wall-badge'}
  else{const im=el('img',th);im.src=u;im.alt=f.name;im.loading='lazy';im.decoding='async'}
  if(S.wall==id){const ck=el('span',th,'✓');ck.className='sr-wall-ck'}
  const ft=el('div',li);ft.className='sr-wall-foot';
  const rm=el('button',ft);rm.type='button';rm.className='sr-wall-del';
  rm.title=isAr()?'حذف':'Remove';rm.setAttribute('aria-label',isAr()?'حذف':'Remove');
  rm.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';
  rm.onclick=e=>{e.stopPropagation();store().delete(id).onsuccess=()=>{if(S.wall==id){S.wall=null;save()}media();show()}}}}
for(const i of ['#wf'])$(i).onchange=e=>{if(!db)return alert('This browser is blocking file storage. Try Chrome, Edge or Firefox outside private mode.');for(const f of e.target.files)store().add(f).onsuccess=media;e.target.value=''};
window.__srWallReady=new Promise(res=>{try{if(S.wall){document.body.classList.add('has-wall');const _c=$('#bg');if(_c)_c.hidden=true;}const q=indexedDB.open('studyroom',1);q.onupgradeneeded=()=>q.result.createObjectStore('f',{autoIncrement:true});q.onerror=()=>res();q.onsuccess=()=>{db=q.result;media();Promise.resolve(show()).then(res,res)}}catch(e){res()}});

/* lists and stats */
function item(ul,text,done,acts){const root=$(ul);if(!root)return;const li=el('li',root),s=el('span',li,text);s.className='grow'+(done?' done':'');for(const [n,fn] of acts)el('button',li,n).onclick=()=>{fn();save();lists()}}
function listsBase(){for(const u of ['#tasks','#park','#revs']){const n=$(u);if(n)n.textContent=''}
 S.tasks.forEach((t,i)=>item('#tasks',t.n,t.d,[[t.d?'Undo':'Done',()=>t.d=!t.d],['Remove',()=>S.tasks.splice(i,1)]]));
 S.park.forEach((t,i)=>item('#park',t,false,[['Clear',()=>S.park.splice(i,1)]]));
 if($('#revs'))(S.revs||[]).forEach((r,i)=>{const due=r.due<=day();item('#revs',r.n+(due?' (due now)':' (due '+r.due+')'),false,[...(due?[['Recalled',()=>{r.k++;if(r.k>4)S.revs.splice(i,1);else r.due=day([1,3,7,14,30][r.k])}],['Forgot',()=>{r.k=0;r.due=day(1)}]]:[]),['Remove',()=>S.revs.splice(i,1)]])})}
for(const [f,add] of [['#tf',n=>S.tasks.push({n})],['#pf',n=>S.park.push(n)],['#rf',n=>S.revs.push({n,k:0,due:day(1)})]]){const fm=$(f);if(fm)fm.onsubmit=e=>{e.preventDefault();const i=e.target.querySelector('input');add(i.value);i.value='';save();lists()}};
function statsBase(){const m=S.log[day()]||0;let k=m?0:-1,n=0;while(S.log[day(k)]){n++;k--}
 $('#sum').textContent=`Today: ${m} of ${S.goal} minutes. Streak: ${n} day${n==1?'':'s'}.`;$('#goalbar').max=S.goal;$('#goalbar').value=m;
 const v=[...Array(7)].map((_,i)=>S.log[day(i-6)]||0),top=Math.max(...v,1);$('#bars').textContent='';
 v.forEach((x,i)=>{const d=el('div',$('#bars'));el('i',d).style.height=x/top*70+'px';el('span',d,new Date(day(i-6)+'T12:00').toLocaleDateString('en',{weekday:'short'}))})}

/* wiring */
document.querySelectorAll('section').forEach((s,i)=>{const b=el('button',$('#tabs'),s.dataset.n);b.onclick=()=>{document.querySelectorAll('section,#tabs button').forEach(e=>e.classList.remove('on'));s.classList.add('on');b.classList.add('on')};if(!i)b.click()});
T.forEach((t,i)=>el('option',$('#tech'),t[0]).value=i);$('#tech').value=S.tech;
window.srToast=function(msg){
 let t=document.getElementById('sr-toast');
 if(!t){t=document.createElement('div');t.id='sr-toast';t.style.cssText='position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:999;padding:10px 18px;border-radius:99px;background:var(--panel,#181c26);color:var(--ink,#f7f5f2);border:1px solid var(--lamp,#ffb866);box-shadow:0 8px 28px #0006;font-size:13px;font-weight:600;max-width:90vw;text-align:center;pointer-events:none;transition:opacity .2s';document.body.append(t);}
 t.textContent=msg;t.style.opacity='1';clearTimeout(t._tm);t._tm=setTimeout(()=>{t.style.opacity='0'},3200);
};
const _isAr=()=>S.uiLang==='ar';
const _hasProgress=()=>run||elapsed()>0;
$('#tech').onchange=e=>{
 S.tech=+e.target.value;save();
 if(!_hasProgress())setup(false);
 else srToast(_isAr()?'✓ اتحفظ النظام — هيطبق من الجولة الجاية بدون ما يقطع جلستك الحالية':'✓ Technique saved — applies next round without resetting');
};
for(const k of ['cf','cb','goal']){
 $('#'+k).value=S[k];
 $('#'+k).onchange=e=>{
  S[k]=Math.max(1,+e.target.value||S[k]);save();stats();
  if(k!=='goal'){
   if(!_hasProgress())setup(false);
   else srToast(_isAr()?'✓ اتحفظ الوقت — هيطبق من الجولة الجاية بدون ما يعمل ريسيت':'✓ Duration saved — applies next round without resetting');
  }
 };
}
$('#go').onclick=toggle;
window.srConfirm=function({icon='⏳',title='',msg='',okText='',cancelText=''}={}){
 const ar=_isAr();
 return new Promise(resolve=>{
  const dlg=document.createElement('dialog');
  dlg.className='sr-modal';
  dlg.dir=ar?'rtl':'ltr';
  const ico=document.createElement('div');ico.className='sr-m-ico';ico.textContent=icon;
  const h=document.createElement('h3');h.className='sr-m-title';h.textContent=title||(ar?'تأكيد':'Confirm');
  const p=document.createElement('p');p.className='sr-m-msg';p.textContent=msg;
  const acts=document.createElement('div');acts.className='sr-m-acts';
  const no=document.createElement('button');no.type='button';no.textContent=cancelText||(ar?'تراجع':'Cancel');
  const yes=document.createElement('button');yes.type='button';yes.className='sr-m-ok';yes.textContent=okText||(ar?'تأكيد':'Confirm');
  acts.append(no,yes);dlg.append(ico,h,p,acts);document.body.append(dlg);
  let settled=false;
  const done=v=>{if(settled)return;settled=true;try{dlg.close()}catch{}dlg.remove();resolve(v)};
  no.onclick=()=>done(false);
  yes.onclick=()=>done(true);
  dlg.addEventListener('cancel',e=>{e.preventDefault();done(false)});
  dlg.addEventListener('click',e=>{if(e.target===dlg)done(false)});
  dlg.showModal();
  yes.focus();
 });
};
$('#skip').onclick=async()=>{
 if(!brk&&(run||elapsed()>=60)){
  const ok=await srConfirm({
   icon:'⏹️',
   title:_isAr()?'إنهاء الجولة الحالية؟':'End this round?',
   msg:_isAr()?'أنت وسط جلسة تركيز دلوقتي — متأكد إنك عايز تنهي الجولة؟':'You are in the middle of a focus session — end this phase now?',
   okText:_isAr()?'آه، أنهيها':'End phase',
   cancelText:_isAr()?'كمّل مذاكرة':'Keep going'
  });
  if(!ok)return;
 }
 end();
};
$('#reset').onclick=async()=>{
 if(run||elapsed()>=60){
  const ok=await srConfirm({
   icon:'🔄',
   title:_isAr()?'إعادة التايمر من الأول؟':'Reset the timer?',
   msg:_isAr()?'الوقت اللي فات من الجولة الحالية هيتشال ومش هيتحسب ضمن جلستك.':'Progress in the current round will be cleared.',
   okText:_isAr()?'آه، اعمل ريسيت':'Reset',
   cancelText:_isAr()?'لا، خليها شغالة':'Keep going'
  });
  if(!ok)return;
 }
 setup(brk,len);
};
const zen=()=>document.body.classList.toggle('zen'),full=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
$('#zen').onclick=zen;$('#full').onclick=full;
onkeydown=e=>{if(e.target.matches('input,select,textarea,button')||document.querySelector('dialog[open]'))return;const K=S.keys||{toggle:'Space',focus:'KeyX',zen:'KeyZ',full:'KeyF'};if(e.code===K.toggle){e.preventDefault();toggle()}else if(e.code===K.zen){e.preventDefault();zen()}else if(e.code===K.full){e.preventDefault();full()}};
$('#exp').onclick=()=>{const a=el('a');const u=URL.createObjectURL(new Blob([JSON.stringify({...S,online:undefined})]));a.href=u;a.download='study-room-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
$('#imp').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!j||typeof j!='object'||Array.isArray(j))throw 0;delete j.online;for(const k of ['__proto__','constructor','prototype'])delete j[k];Object.assign(S,j);normalizeState();save();location.reload()}catch(x){alert('That file is not a Study Room backup.')}};
let rz;onresize=()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(paint)};setup(false);lists();stats();paint();
