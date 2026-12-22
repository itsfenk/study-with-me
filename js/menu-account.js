$('#menu').onclick=()=>{document.body.classList.toggle('menu');$('#menu').blur()};
const dial=el('div');dial.id='dial';$('#time').before(dial);
dial.innerHTML='<svg viewBox="0 0 100 100" fill="none" stroke-width="1.6"><circle cx="50" cy="50" r="48" stroke="#ffffff26"/><circle id="ring" cx="50" cy="50" r="48" style="stroke:var(--lamp)" stroke-linecap="round" pathLength="100" stroke-dasharray="100"/></svg>';dial.append($('#time'));
new MutationObserver(()=>$('#ring').style.strokeDashoffset=100-100*(flow()?elapsed()%3600/3600:Math.min(1,elapsed()/len))).observe($('#time'),{childList:true});

/* flame: additive light particles */
const cx=$('#flame canvas').getContext('2d');let P=[];
function burn(){const n=streak(S.log),lit=!!S.log[day()],k=Math.min(1.15,.7+n*.025);
 cx.clearRect(0,0,220,280);cx.globalCompositeOperation='lighter';
 const glow=(x,y,r,c,a)=>{const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`hsla(${c},${a})`);g.addColorStop(1,`hsla(${c},0)`);cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()};
 glow(110,190,105,lit?'30,100%,55%':'220,10%,60%',lit?.3+Math.random()*.04:.15);
 if(lit)for(let i=0;i<3;i++)P.push({x:(Math.random()-.5)*56*k,y:0,a:1,s:(20+Math.random()*14)*k,v:1.6+Math.random()*1.8*k,d:.018+Math.random()*.014});
 for(const p of P){p.y+=p.v;p.x*=.965;p.x+=Math.sin(p.y/18+Date.now()/220)*.5;p.a-=p.d;if(p.a>0)glow(110+p.x,225-p.y,p.s*(.3+p.a*.7),`${8+p.a*38},100%,${48+p.a*14}%`,p.a*.5)}
 P=P.filter(p=>p.a>0);
 if(lit)glow(110,214,30*k,'52,100%,85%',.8);else glow(110,215,34,'20,60%,45%',.55);
 const _fb=$('#flame b');if(_fb){const _ar=S.uiLang==='ar';const _tx=_ar?(n===1?'يوم واحد':n===2?'يومان':n>10?n+' يومًا':n+' أيام'):(n===1?'1 day':n+' days');if(_fb.textContent!==_tx)_fb.textContent=_tx;_fb.dir=_ar?'rtl':'ltr'}setTimeout(()=>requestAnimationFrame(burn),/menu|focus/.test(document.body.className)?400:33)}
burn();

/* online account and leaderboard */
let rows=[],note='',rankImpl=async()=>{};
function rank(){return runHooks('rank',()=>rankImpl())}
async function api(body){const r=await fetch('/api/board',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),j=await r.json().catch(()=>({error:'السيرفر مش لاقي فولدر api. اتأكد إنك رفعته على Vercel.'}));if(!r.ok||j.error)throw Error(j.error);return j}
let lastSync=0;
async function sync(){if(!S.online)return;const now=Date.now();if(now-lastSync<20000)return;lastSync=now;try{const j=await api({...S.online,log:S.log,live:run&&!brk});for(const d in j.log)S.log[d]=Math.max(S.log[d]||0,j.log[d]);save();statsBase();note=''}catch(e){note=e.message}}
after('stats',()=>sync());
$('#ok').onclick=async()=>{const btn=$('#ok');if(btn.disabled)return;const v=$('#nm').value.trim()||'',[name,token]=($('#nm').value.includes('#')?$('#nm').value:v).split('#');
 if(!token&&(name.length<2||name.length>20))return $('#err').textContent='Name: 2 to 20 characters.';
 btn.disabled=true;try{const j=await api({name:name.trim(),token,log:token?{}:S.log,pull:!!token});if(j.state){Object.assign(S,j.state);S._lastPull=j.stateAt}S.online={name:j.name,token:j.token};S.name=j.name;for(const d in j.log)S.log[d]=Math.max(S.log[d]||0,j.log[d]);save();$('#join').close();if(j.state)return location.reload();stats();rank()}catch(e){$('#err').textContent=e.message}finally{btn.disabled=false}};
$('#nm').removeAttribute('maxlength');
$('#later').onclick=()=>$('#join').close();
if(location.protocol.startsWith('http')){navigator.serviceWorker?.register('/sw.js')}
$('#nm').dir='auto';$('#intent').dir='auto';$('#nm').onkeydown=e=>{if(e.key=='Enter')$('#ok').click()};
sync();

/* a real photo on first visit */
setTimeout(async()=>{if(!db||S.wall!==undefined)return;try{const r=await(await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url|size&iiurlwidth=1920&gsrsearch='+encodeURIComponent('filetype:bitmap mountain lake incategory:"Featured pictures on Wikimedia Commons"'))).json();
 const x=Object.values(r.query.pages).map(p=>p.imageinfo[0]).find(i=>i.width>i.height),b=await(await fetch(x.thumburl)).blob(),a=store().add(new File([b],'Mountain lake',{type:b.type}));a.onsuccess=()=>{S.wall=a.result;save();show();media()}}catch(e){}},1500);
