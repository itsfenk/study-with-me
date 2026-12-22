/* themes */
const TH={Amber:'#ffb866',Forest:'#8cc657',Sakura:'#f4a7b9',Ocean:'#5fd4c9',Matcha:'#b7d98b',Midnight:'#9fa8ff'},thb=el('div');thb.id='themes';$('#tabs').before(thb);
function theme(n){if(!TH[n])n='Amber';S.theme=n;document.documentElement.dataset.theme=n;thb.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.title==n));save()}
for(const n in TH){const b=el('button',thb);b.className='theme-card';b.title=n;b.innerHTML='<i></i><span></span>';b.firstChild.style.background=TH[n];b.lastChild.textContent=n;b.onclick=()=>theme(n)}
theme(S.theme);

/* leaderboard dot, notification toggle */
const tabBtn=t=>[...document.querySelectorAll('#tabs button')].find(b=>b.textContent==t),lbDot=()=>tabBtn('Leaderboard')?.classList.toggle('dot',!S.online);
lbDot();
const nl=el('label',document.querySelector('section[data-n="Progress"]'));nl.style.display='block';
nl.append(Object.assign(el('input'),{type:'checkbox',checked:!!S.notif&&window.Notification&&Notification.permission=='granted',onchange:async e=>{if(!e.target.checked){S.notif=false;return save()}
 try{S.notif=await Notification.requestPermission()=='granted'}catch(x){S.notif=false}e.target.checked=S.notif;save()}}),' Desktop notifications');

/* isometric garden */
const gp=document.querySelector('section[data-n="Progress"]'),gd=el('div');gd.id='garden';gp.prepend(gd);$('#bars').style.display='none';
let gv={m:'week',o:0};
const fmt=d=>d.toLocaleDateString('en-CA'),hue=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%60;return 80+h};
function sess(){const A=(S.sessions||[]).slice(),has=new Set(A.map(x=>x.d));for(const d in S.trees||{})if(!has.has(d))for(let i=0;i<S.trees[d];i++)A.push({t:new Date(d+'T12:00').getTime(),d,m:25,s:'General',w:0});return A.sort((a,b)=>a.t-b.t)}
function rng(){const n=new Date();n.setHours(12,0,0,0);let a=new Date(n),b,L;
 if(gv.m=='day'){a.setDate(a.getDate()+gv.o);b=new Date(a);L=a.toLocaleDateString('en',{weekday:'long',month:'short',day:'numeric'})}
 else if(gv.m=='week'){a.setDate(a.getDate()-(a.getDay()+6)%7+gv.o*7);b=new Date(a);b.setDate(b.getDate()+6);L=a.toLocaleDateString('en',{month:'short',day:'numeric'})+' – '+b.toLocaleDateString('en',{month:'short',day:'numeric'})}
 else if(gv.m=='month'){a=new Date(n.getFullYear(),n.getMonth()+gv.o,1,12);b=new Date(n.getFullYear(),n.getMonth()+gv.o+1,0,12);L=a.toLocaleDateString('en',{month:'long',year:'numeric'})}
 else{a=new Date(n.getFullYear()+gv.o,0,1,12);b=new Date(a.getFullYear(),11,31,12);L=String(a.getFullYear())}
 return{a:fmt(a),b:fmt(b),A:a,B:b,L}}
function treeClassic(t,x,y,h){const c1=`hsl(${h} 45% 32%)`,c2=`hsl(${h} 50% 42%)`,c3=`hsl(${h} 55% 54%)`,sh=`<ellipse cx="${x}" cy="${y}" rx="9" ry="4" fill="#0004"/>`,C=(a,b,r,f)=>`<circle cx="${x+a}" cy="${y+b}" r="${r}" fill="${f}"/>`;
 if(t=='s')return sh+C(-5,-4,5,c1)+C(5,-4,5,c1)+C(0,-9,6,c2)+C(-1,-11,2.5,c3);
 if(t=='p')return sh+`<rect x="${x-1.5}" y="${y-5}" width="3" height="6" fill="#6b4a2f"/>`+[[22,12,8,c1],[16,6,10,c2],[9,1,12,c1]].map(([a,b,w,f])=>`<polygon points="${x},${y-a} ${x-w},${y-b+4} ${x+w},${y-b+4}" fill="${f}"/>`).join('');
 if(t=='l')return sh+`<rect x="${x-2}" y="${y-13}" width="4" height="14" fill="#6b4a2f"/>`+C(-8,-16,7,c2)+C(8,-16,7,c2)+C(0,-22,10,c1)+C(0,-27,6,c3)+[[-6,-24],[5,-20],[0,-30],[8,-26]].map(([a,b])=>C(a,b,1.8,'#f6b8c9')).join('');
 return sh+`<path d="M${x} ${y}L${x} ${y-14}M${x} ${y-8}L${x-6} ${y-14}M${x} ${y-10}L${x+5} ${y-16}" stroke="#8a7355" stroke-width="2" fill="none" stroke-linecap="round"/>`+C(-6,-14,1.6,'#a88a5a')+C(5,-16,1.6,'#a88a5a')}
function tree(t,x,y,h){
 if(S.treeStyle==='classic')return treeClassic(t,x,y,h);
 // Curated species palettes inspired by illustrated isometric trees (rich depth + subtle subject tint)
 const shift=(base,amt=12)=>((base+((h%360)-180)/180*amt)+360)%360;
 const sh=`<ellipse cx="${x}" cy="${y+1}" rx="${t=='l'?12:t=='p'?10:8}" ry="${t=='l'?5:3.8}" fill="#00000038"/>`;
 const C=(a,b,r,f)=>`<circle cx="${(x+a).toFixed(1)}" cy="${(y+b).toFixed(1)}" r="${r}" fill="${f}"/>`;
 if(t=='b'){ // Berry Bush (15-24m): puffy lime-sage shrub with berries
  const hu=shift(86,10),d1=`hsl(${hu} 46% 28%)`,d2=`hsl(${hu} 54% 40%)`,d3=`hsl(${hu} 64% 52%)`;
  return sh+C(-5,-4,5.2,d1)+C(5,-4,5.0,d1)+C(0,-7.5,6.2,d2)+C(-1.8,-9.2,3.4,d3)+C(3,-6,1.2,'#fb7185')+C(-3.5,-5.5,1.1,'#fbbf24')+C(0.5,-9.5,1.1,'#fb7185');
 }
 if(t=='r'){ // Round Meadow Tree (25-44m): full round crown on slender trunk
  const hu=shift(98,14),d1=`hsl(${hu} 44% 27%)`,d2=`hsl(${hu} 52% 39%)`,d3=`hsl(${hu} 60% 52%)`;
  return sh+`<path d="M${x-1.6} ${y}L${x-1.1} ${y-12}L${x+1.1} ${y-12}L${x+1.6} ${y}Z" fill="#704a30"/>`
   +`<path d="M${x} ${y-9}L${x-3.5} ${y-14}" stroke="#704a30" stroke-width="1.3" stroke-linecap="round"/>`
   +`<path d="M${x} ${y-10}L${x+3.5} ${y-14}" stroke="#704a30" stroke-width="1.3" stroke-linecap="round"/>`
   +C(-5.5,-16,6.3,d1)+C(5.5,-16,6.3,d1)+C(0,-19,8.2,d2)+C(-2.4,-22.2,4.4,d3)+C(3.2,-20.2,3.1,d3);
 }
 if(t=='c'){ // Tall Cypress (45-59m): sleek vertical olive-emerald spire
  const hu=shift(112,12),d1=`hsl(${hu} 42% 24%)`,d2=`hsl(${hu} 48% 36%)`,d3=`hsl(${hu} 56% 49%)`;
  return sh+`<rect x="${x-1.4}" y="${y-7}" width="2.8" height="8" rx="1" fill="#5c3b24"/>`
   +`<path d="M${x} ${y-34} C${x-4.5} ${y-24},${x-6.8} ${y-14},${x-5} ${y-6.5} Q${x} ${y-4},${x+5} ${y-6.5} C${x+6.8} ${y-14},${x+4.5} ${y-24},${x} ${y-34}Z" fill="${d1}"/>`
   +`<path d="M${x-0.5} ${y-32} C${x-3.6} ${y-22},${x-4.8} ${y-14},${x-3.4} ${y-7.5} Q${x} ${y-6},${x+2.6} ${y-8.5} C${x+3.2} ${y-16},${x+2} ${y-24},${x-0.5} ${y-32}Z" fill="${d2}"/>`
   +`<path d="M${x-1.2} ${y-28} C${x-2.8} ${y-20},${x-3} ${y-14},${x-1.8} ${y-10.5} Q${x} ${y-11},${x+0.4} ${y-16} Z" fill="${d3}" opacity=".85"/>`;
 }
 if(t=='p'){ // Layered Pine (60-89m or every 3rd session of day): rich evergreen scalloped tiers
  const hu=shift(140,12),d1=`hsl(${hu} 46% 23%)`,d2=`hsl(${hu} 50% 34%)`,d3=`hsl(${hu} 56% 47%)`;
  return sh+`<rect x="${x-1.8}" y="${y-6}" width="3.6" height="7" rx="1" fill="#5e3a23"/>`
   +`<path d="M${x} ${y-16}L${x-11.5} ${y-5.5}Q${x-7} ${y-3.5},${x-4} ${y-5.5}Q${x} ${y-2.5},${x+4} ${y-5.5}Q${x+7} ${y-3.5},${x+11.5} ${y-5.5}Z" fill="${d1}"/>`
   +`<path d="M${x} ${y-23}L${x-9.2} ${y-12.5}Q${x-5.2} ${y-10.5},${x} ${y-12.5}Q${x+5.2} ${y-10.5},${x+9.2} ${y-12.5}Z" fill="${d2}"/>`
   +`<path d="M${x} ${y-30}L${x-6.8} ${y-19.5}Q${x-3} ${y-18},${x} ${y-19.5}Q${x+3} ${y-18},${x+6.8} ${y-19.5}Z" fill="${d2}"/>`
   +`<path d="M${x} ${y-36}L${x-4.2} ${y-26}Q${x} ${y-24.5},${x+4.2} ${y-26}Z" fill="${d3}"/>`;
 }
 if(t=='l'){ // Grand Oak (90+ min or 6th/12th session of day): hero branched trunk + lush crown + blossoms
  const hu=shift(92,16),d1=`hsl(${hu} 42% 24%)`,d2=`hsl(${hu} 50% 37%)`,d3=`hsl(${hu} 58% 50%)`;
  return sh+`<path d="M${x-3} ${y}Q${x-1.8} ${y-8},${x-2} ${y-15}L${x+2} ${y-15}Q${x+1.8} ${y-8},${x+3} ${y}Z" fill="#6b442a"/>`
   +`<path d="M${x-0.5} ${y-10}L${x-6.5} ${y-17}" stroke="#6b442a" stroke-width="2" stroke-linecap="round"/>`
   +`<path d="M${x+0.5} ${y-11}L${x+6.5} ${y-17}" stroke="#6b442a" stroke-width="2" stroke-linecap="round"/>`
   +C(-8.5,-19,7.8,d1)+C(8.5,-19,7.8,d1)+C(0,-17.5,8.6,d1)
   +C(-5.5,-24,7.4,d2)+C(5.5,-24,7.4,d2)+C(0,-27,8.8,d2)
   +C(-2.5,-29.5,5,d3)+C(3.5,-27,3.8,d3)
   +C(-7,-22,1.5,'#fde047')+C(6.5,-23,1.5,'#f9a8d4')+C(0.5,-32,1.6,'#fde047');
 }
 // Withered (abandoned session)
 return sh+`<path d="M${x} ${y}L${x} ${y-14}M${x} ${y-8}L${x-6} ${y-14}M${x} ${y-10}L${x+5} ${y-16}" stroke="#8a7355" stroke-width="2" fill="none" stroke-linecap="round"/>`+C(-6,-14,1.6,'#a88a5a')+C(5,-16,1.6,'#a88a5a');
}
function island(list){const N=6,W=44,H=22,P=(i,j)=>[150+(i-j)*W/2,18+(i+j)*H/2],d=16,[Lx,Ly]=P(0,N),[Rx,Ry]=P(N,0),[Bx,By]=P(N,N),pt=a=>a.join(',');
 let s=`<svg viewBox="0 0 300 196" width="100%" role="img" aria-label="Forest garden"><ellipse cx="150" cy="${By+d-2}" rx="132" ry="15" fill="#0005" class="shd"/><g class="isl">`
 +`<polygon points="${pt([Lx,Ly])} ${pt([Bx,By])} ${pt([Bx,By+d])} ${pt([Lx,Ly+d])}" fill="#5b3d2a"/><polygon points="${pt([Bx,By])} ${pt([Rx,Ry])} ${pt([Rx,Ry+d])} ${pt([Bx,By+d])}" fill="#7a5237"/>`
 +`<polygon points="${pt([Lx,Ly])} ${pt([Bx,By])} ${pt([Bx,By+5])} ${pt([Lx,Ly+5])}" fill="#3f7d34"/><polygon points="${pt([Bx,By])} ${pt([Rx,Ry])} ${pt([Rx,Ry+5])} ${pt([Bx,By+5])}" fill="#4f9a41"/>`;
 for(let i=0;i<N;i++)for(let j=0;j<N;j++)s+=`<polygon points="${pt(P(i,j))} ${pt(P(i+1,j))} ${pt(P(i+1,j+1))} ${pt(P(i,j+1))}" fill="${(i+j)%2?'#79b954':'#6fae4c'}" stroke="#0000001a" stroke-width=".6"/>`;
 list.map((x,k)=>{const q=k*7%36;return{...x,i:q%N,j:q/N|0}}).sort((a,b)=>a.i+a.j-b.i-b.j||a.i-b.i).forEach((x,n)=>{const[px,py]=P(x.i+.5,x.j+.5);s+=`<g class="tr" style="animation-delay:${n*70}ms"><g class="sw" style="animation-delay:${(n*.37%2.4).toFixed(2)}s">${tree(x.t,px,py,x.h)}</g></g>`});
 return s+'</g>'+[[95,90,'#ffe999'],[195,75,'#b7ffaa'],[145,58,'#ffe999'],[220,112,'#c7f9ff']].map(([a,b,c],i)=>`<circle class="ffs" cx="${a}" cy="${b}" r="2" fill="${c}" style="animation-delay:${i*1.1}s"/>`).join('')+'</svg>'}
function pickSpecies(x,dayIdx){
 if(x.w)return'w';
 if(S.treeStyle==='classic')return x.m>=50?'l':x.m>=25?'p':'s';
 // Milestone bonus for high-volume days (e.g. 12 sessions/day!): 6th & 12th = Grand Oak, every 3rd = Pine
 if(dayIdx>0&&dayIdx%6===0)return'l';
 if(x.m>=90)return'l';
 if(dayIdx>0&&dayIdx%3===0)return'p';
 if(x.m>=60)return'p';
 if(x.m>=45)return'c';
 if(x.m>=25)return'r';
 return'b';
}
function gardenR(){if(!gp.classList.contains('on'))return;const r=rng();gd.textContent='';
 const seg=el('div',gd);seg.className='row seg';['day','week','month','year'].forEach(m=>{const b=el('button',seg,m[0].toUpperCase()+m.slice(1));b.className=gv.m==m?'on':'';b.onclick=()=>{gv={m,o:0};gardenR()}});
 const nv=el('div',gd);nv.className='row nav';const pb=el('button',nv,'‹'),lb=el('b',nv,r.L),nx=el('button',nv,'›');pb.onclick=()=>{gv.o--;gardenR()};nx.disabled=gv.o>=0;nx.onclick=()=>{gv.o++;gardenR()};pb.setAttribute('aria-label','Previous');nx.setAttribute('aria-label','Next');
 const ss=sess().filter(x=>x.d>=r.a&&x.d<=r.b);
 const dayCount={};
 const list=ss.filter(x=>x.w||x.m>=15).slice(-36).map(x=>{
  if(!x.w)dayCount[x.d]=(dayCount[x.d]||0)+1;
  return{t:pickSpecies(x,x.w?0:dayCount[x.d]),h:hue(x.s||'')};
 });
 el('div',gd).innerHTML=island(list);
 // Compact species legend
 const stRow=el('div',gd);stRow.className='row';stRow.style.cssText='justify-content:center;gap:6px;margin:4px 0 6px';
 [['iso',S.uiLang==='ar'?'🌲 جديد (متنوّع)':'🌲 New (Isometric)'],['classic',S.uiLang==='ar'?'🌳 كلاسيكي':'🌳 Classic']].forEach(([v,lbl])=>{
  const b=el('button',stRow,lbl);b.type='button';b.style.cssText='padding:4px 10px;border-radius:99px;font-size:11.5px';
  b.className=(S.treeStyle||'iso')===v?'on':'';
  b.onclick=()=>{S.treeStyle=v;save();gardenR()};
 });
 const lg=el('div',gd);lg.style.cssText='display:flex;gap:8px;flex-wrap:wrap;justify-content:center;font-size:11px;color:var(--mute);margin:2px 0 8px';
 const isAr=S.uiLang==='ar';
 lg.textContent=S.treeStyle==='classic'
  ?(isAr?'شجيرة 15–24د · صنوبر 25–49د · كبيرة 50+د':'Bush 15–24m · Pine 25–49m · Large 50+m')
  :(isAr
   ?'🫐 شجيرة 15–24د · 🌳 مدورة 25–44د · 🌲 سرو 45–59د · 🌲 صنوبر 60–89د (أو كل 3 جلسات) · 👑 بلوط 90+د (أو الجلسة 6 و12)'
   :'🫐 Bush 15–24m · 🌳 Round 25–44m · 🌲 Cypress 45–59m · 🌲 Pine 60–89m (or 3rd) · 👑 Oak 90+m (or 6th/12th)');
 let tot=0;for(const k in S.log)if(k>=r.a&&k<=r.b)tot+=S.log[k];
 const gr=ss.filter(x=>!x.w&&x.m>=15).length,wit=ss.filter(x=>x.w).length,bar=el('div',gd);bar.className='g-stats';el('b',bar,tot+' min');const bg=el('span',bar);for(const[n,l,c]of[[gr,'grown','var(--lamp)'],[wit,'withered','#b99c6b']]){const x=el('span',bg,n+' '+l);x.className='g-badge';x.style.setProperty('--c',c)}
 let v=[],lab=[];
 if(gv.m=='day'){v=Array(24).fill(0);ss.forEach(x=>v[new Date(x.t).getHours()]+=x.m);lab=v.map((_,i)=>i%6?'':i)}
 else if(gv.m=='year'){v=[...Array(12)].map((_,i)=>{const p=r.a.slice(0,5)+String(i+1).padStart(2,'0');return Object.entries(S.log).filter(([k])=>k.startsWith(p)).reduce((a,[,m])=>a+m,0)});lab='JFMAMJJASOND'.split('')}
 else for(const d=new Date(r.A);d<=r.B;d.setDate(d.getDate()+1)){v.push(S.log[fmt(d)]||0);lab.push(gv.m=='week'?d.toLocaleDateString('en',{weekday:'short'}):d.getDate()%5==1?d.getDate():'')}
 const top=Math.max(...v,1),c=el('div',gd);c.id='gc';v.forEach((x,i)=>{const w=el('div',c);const q=el('i',w);q.style.height=x/top*100+'%';q.style.setProperty('--i',Math.min(i,20));w.title=x+' min'});
 const l=el('div',gd);l.id='gl';lab.forEach(x=>el('span',l,x))}
after('stats',()=>gardenR());
tabBtn('Progress').addEventListener('click',()=>setTimeout(gardenR,0));
