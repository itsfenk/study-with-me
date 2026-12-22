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
// 2) Illustrated Isometric Vector Trees (preserved from v9.4)
function treeIso(t,x,y,h){
 const shift=(base,amt=12)=>((base+((h%360)-180)/180*amt)+360)%360;
 const sh=`<ellipse cx="${x.toFixed(1)}" cy="${(y+1).toFixed(1)}" rx="${t=='l'?12:t=='p'?10:8}" ry="${t=='l'?5:3.8}" fill="#00000038"/>`;
 const C=(a,b,r,f)=>`<circle cx="${(x+a).toFixed(1)}" cy="${(y+b).toFixed(1)}" r="${r}" fill="${f}"/>`;
 if(t=='b'){ // Berry Bush (15-24m)
  const hu=shift(86,10),d1=`hsl(${hu} 46% 28%)`,d2=`hsl(${hu} 54% 40%)`,d3=`hsl(${hu} 64% 52%)`;
  return sh+C(-5,-4,5.2,d1)+C(5,-4,5.0,d1)+C(0,-7.5,6.2,d2)+C(-1.8,-9.2,3.4,d3)+C(3,-6,1.2,'#fb7185')+C(-3.5,-5.5,1.1,'#fbbf24')+C(0.5,-9.5,1.1,'#fb7185');
 }
 if(t=='r'){ // Round Meadow Tree (25-44m)
  const hu=shift(98,14),d1=`hsl(${hu} 44% 27%)`,d2=`hsl(${hu} 52% 39%)`,d3=`hsl(${hu} 60% 52%)`;
  return sh+`<path d="M${x-1.6} ${y}L${x-1.1} ${y-12}L${x+1.1} ${y-12}L${x+1.6} ${y}Z" fill="#704a30"/>`
   +`<path d="M${x} ${y-9}L${x-3.5} ${y-14}" stroke="#704a30" stroke-width="1.3" stroke-linecap="round"/>`
   +`<path d="M${x} ${y-10}L${x+3.5} ${y-14}" stroke="#704a30" stroke-width="1.3" stroke-linecap="round"/>`
   +C(-5.5,-16,6.3,d1)+C(5.5,-16,6.3,d1)+C(0,-19,8.2,d2)+C(-2.4,-22.2,4.4,d3)+C(3.2,-20.2,3.1,d3);
 }
 if(t=='c'){ // Tall Cypress (45-59m)
  const hu=shift(112,12),d1=`hsl(${hu} 42% 24%)`,d2=`hsl(${hu} 48% 36%)`,d3=`hsl(${hu} 56% 49%)`;
  return sh+`<rect x="${x-1.4}" y="${y-7}" width="2.8" height="8" rx="1" fill="#5c3b24"/>`
   +`<path d="M${x} ${y-34} C${x-4.5} ${y-24},${x-6.8} ${y-14},${x-5} ${y-6.5} Q${x} ${y-4},${x+5} ${y-6.5} C${x+6.8} ${y-14},${x+4.5} ${y-24},${x} ${y-34}Z" fill="${d1}"/>`
   +`<path d="M${x-0.5} ${y-32} C${x-3.6} ${y-22},${x-4.8} ${y-14},${x-3.4} ${y-7.5} Q${x} ${y-6},${x+2.6} ${y-8.5} C${x+3.2} ${y-16},${x+2} ${y-24},${x-0.5} ${y-32}Z" fill="${d2}"/>`
   +`<path d="M${x-1.2} ${y-28} C${x-2.8} ${y-20},${x-3} ${y-14},${x-1.8} ${y-10.5} Q${x} ${y-11},${x+0.4} ${y-16} Z" fill="${d3}" opacity=".85"/>`;
 }
 if(t=='p'){ // Layered Pine (60-89m or every 3rd session)
  const hu=shift(140,12),d1=`hsl(${hu} 46% 23%)`,d2=`hsl(${hu} 50% 34%)`,d3=`hsl(${hu} 56% 47%)`;
  return sh+`<rect x="${x-1.8}" y="${y-6}" width="3.6" height="7" rx="1" fill="#5e3a23"/>`
   +`<path d="M${x} ${y-16}L${x-11.5} ${y-5.5}Q${x-7} ${y-3.5},${x-4} ${y-5.5}Q${x} ${y-2.5},${x+4} ${y-5.5}Q${x+7} ${y-3.5},${x+11.5} ${y-5.5}Z" fill="${d1}"/>`
   +`<path d="M${x} ${y-23}L${x-9.2} ${y-12.5}Q${x-5.2} ${y-10.5},${x} ${y-12.5}Q${x+5.2} ${y-10.5},${x+9.2} ${y-12.5}Z" fill="${d2}"/>`
   +`<path d="M${x} ${y-30}L${x-6.8} ${y-19.5}Q${x-3} ${y-18},${x} ${y-19.5}Q${x+3} ${y-18},${x+6.8} ${y-19.5}Z" fill="${d2}"/>`
   +`<path d="M${x} ${y-36}L${x-4.2} ${y-26}Q${x} ${y-24.5},${x+4.2} ${y-26}Z" fill="${d3}"/>`;
 }
 if(t=='l'){ // Grand Oak (90+m or 6th/12th session)
  const hu=shift(92,16),d1=`hsl(${hu} 42% 24%)`,d2=`hsl(${hu} 50% 37%)`,d3=`hsl(${hu} 58% 50%)`;
  return sh+`<path d="M${x-3} ${y}Q${x-1.8} ${y-8},${x-2} ${y-15}L${x+2} ${y-15}Q${x+1.8} ${y-8},${x+3} ${y}Z" fill="#6b442a"/>`
   +`<path d="M${x-0.5} ${y-10}L${x-6.5} ${y-17}" stroke="#6b442a" stroke-width="2" stroke-linecap="round"/>`
   +`<path d="M${x+0.5} ${y-11}L${x+6.5} ${y-17}" stroke="#6b442a" stroke-width="2" stroke-linecap="round"/>`
   +C(-8.5,-19,7.8,d1)+C(8.5,-19,7.8,d1)+C(0,-17.5,8.6,d1)
   +C(-5.5,-24,7.4,d2)+C(5.5,-24,7.4,d2)+C(0,-27,8.8,d2)
   +C(-2.5,-29.5,5,d3)+C(3.5,-27,3.8,d3)
   +C(-7,-22,1.5,'#fde047')+C(6.5,-23,1.5,'#f9a8d4')+C(0.5,-32,1.6,'#fde047');
 }
 return sh+`<path d="M${x} ${y}L${x} ${y-14}M${x} ${y-8}L${x-6} ${y-14}M${x} ${y-10}L${x+5} ${y-16}" stroke="#8a7355" stroke-width="2" fill="none" stroke-linecap="round"/>`+C(-6,-14,1.6,'#a88a5a')+C(5,-16,1.6,'#a88a5a');
}

// 3) True 3D Isometric Voxel (Pixel) Trees — zero deps, crisp painter's algorithm
function hslShade(h,s,l){return`hsl(${Math.round(h)} ${Math.round(s)}% ${Math.max(6,Math.min(92,Math.round(l)))}%)`}
function buildVoxelTree(t,x,y,h){
 const vox=[];
 const add=(u,v,z,r)=>vox.push([u,v,z,r]);
 const box=(u0,u1,v0,v1,z0,z1,fn)=>{
  for(let u=u0;u<=u1;u++)for(let v=v0;v<=v1;v++)for(let z=z0;z<=z1;z++){
   const r=fn?fn(u,v,z):'m';if(r)add(u,v,z,r);
  }
 };
 const sz=t==='l'?2.15:t==='p'?2.1:t==='c'?2.05:t==='r'?2.15:t==='b'?2.35:2.1;
 const dx=sz,dy=sz*0.5,vh=sz*0.92;
 const shift=(base,amt=12)=>((base+(((h%360)-180)/180)*amt)+360)%360;
 let p;
 if(t==='b'){ // Berry Bush (15-24m)
  const hu=shift(88,10);
  p={d:[hu,46,28],m:[hu,54,40],l:[hu,66,54],t:[26,38,30],a1:[350,82,62],a2:[44,94,60]};
  box(-2,2,-2,2,0,0,(u,v)=>Math.abs(u)+Math.abs(v)<=3?'d':null);
  box(-2,2,-2,2,1,1,(u,v)=>{const d=Math.abs(u)+Math.abs(v);return d<=3?(u===-2&&v===2||u===2&&v===-1?'a1':'m'):null});
  box(-1,1,-1,1,2,2,(u,v)=>Math.abs(u)+Math.abs(v)<=2?(u===0&&v===1?'a2':u+v<0?'l':'m'):null);
  add(0,0,3,'l');add(-1,0,3,'l');add(1,2,0,'a1');add(2,0,1,'a2');
 }else if(t==='r'){ // Round Meadow Tree (25-44m)
  const hu=shift(96,14);
  p={d:[hu,44,27],m:[hu,52,39],l:[hu,64,53],t:[26,42,30],a1:[52,90,68],a2:[340,80,72]};
  for(let z=0;z<4;z++)add(0,0,z,'t');
  box(-2,2,-2,2,4,5,(u,v,z)=>{const d=u*u+v*v;return d<=5?(z===4?'d':d<=2?'l':'m'):null});
  box(-2,2,-2,2,6,7,(u,v,z)=>{const d=u*u+v*v;return d<=4?(z===7?'l':u+v<=0?'l':'m'):null});
  box(-1,1,-1,1,8,8,(u,v)=>Math.abs(u)+Math.abs(v)<=1?'l':null);
 }else if(t==='c'){ // Tall Cypress (45-59m)
  const hu=shift(112,12);
  p={d:[hu,42,24],m:[hu,50,36],l:[hu,60,49],t:[25,38,26],a1:[100,50,55],a2:[100,50,55]};
  for(let z=0;z<3;z++)add(0,0,z,'t');
  box(-1,1,-1,1,3,5,(u,v,z)=>Math.abs(u)+Math.abs(v)<=2?(z===3?'d':u+v<0?'l':'m'):null);
  box(-1,1,-1,1,6,8,(u,v,z)=>Math.abs(u)+Math.abs(v)<=1?(u+v<0?'l':'m'):null);
  add(0,0,9,'m');add(0,0,10,'m');add(0,0,11,'l');add(0,0,12,'l');
 }else if(t==='p'){ // Layered Pine (60-89m or every 3rd session)
  const hu=shift(142,12);
  p={d:[hu,46,23],m:[hu,52,33],l:[hu,58,46],t:[24,40,25],a1:[150,55,58],a2:[150,55,58]};
  for(let z=0;z<3;z++)add(0,0,z,'t');
  box(-3,3,-3,3,2,2,(u,v)=>Math.abs(u)+Math.abs(v)<=4?'d':null);
  box(-2,2,-2,2,3,4,(u,v,z)=>Math.abs(u)+Math.abs(v)<=3?(z===3?'d':'m'):null);
  box(-2,2,-2,2,5,5,(u,v)=>Math.abs(u)+Math.abs(v)<=2?'m':null);
  box(-1,1,-1,1,6,7,(u,v,z)=>Math.abs(u)+Math.abs(v)<=2?(z===6?'m':'l'):null);
  box(-1,1,-1,1,8,8,(u,v)=>Math.abs(u)+Math.abs(v)<=1?'l':null);
  add(0,0,9,'l');add(0,0,10,'l');
 }else if(t==='l'){ // Grand Oak (90+m or 6th/12th session)
  const hu=shift(92,16);
  p={d:[hu,42,24],m:[hu,52,36],l:[hu,64,51],t:[25,42,28],a1:[46,96,64],a2:[336,88,76]};
  add(0,0,0,'t');add(1,0,0,'t');add(0,1,0,'t');add(-1,0,0,'t');
  for(let z=1;z<=4;z++)add(0,0,z,'t');
  add(-1,0,4,'t');add(1,0,4,'t');add(0,-1,4,'t');add(-2,0,5,'t');add(2,1,5,'t');
  box(-3,3,-3,3,5,6,(u,v,z)=>{const d=Math.sqrt(u*u+v*v);if(d>3.35)return null;if(z===5&&d>2.1)return 'd';return(u+v<-2)?'l':(z===5?'d':'m')});
  box(-3,3,-3,3,7,8,(u,v,z)=>{const d=Math.sqrt(u*u+v*v);if(d>2.95)return null;if(z===8&&((u===2&&v===0)||(u===-1&&v===2)))return 'a2';if(z===7&&u===0&&v===2)return 'a1';return(z===8||u+v<=-2)?'l':'m'});
  box(-2,2,-2,2,9,9,(u,v)=>Math.abs(u)+Math.abs(v)<=3?'l':null);
  add(0,0,10,'l');add(-1,0,10,'a1');add(0,-1,10,'l');
 }else{ // Withered
  p={d:[32,22,42],m:[32,24,48],l:[34,26,56],t:[28,24,38],a1:[35,28,58],a2:[35,28,58]};
  for(let z=0;z<6;z++)add(0,0,z,'t');
  add(-1,0,3,'t');add(-2,0,4,'t');add(1,0,4,'t');add(2,0,5,'t');add(0,-1,4,'t');add(0,-2,5,'t');
 }
 const occ=new Set(vox.map(([u,v,z])=>`${u},${v},${z}`));
 const vis=vox.filter(([u,v,z])=>!(occ.has(`${u+1},${v},${z}`)&&occ.has(`${u},${v+1},${z}`)&&occ.has(`${u},${v},${z+1}`)));
 vis.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1])||a[2]-b[2]||a[0]-b[0]);
 const shR=t==='l'?12.5:t==='p'?10.5:t==='c'?7.5:9.2;
 let out=`<ellipse cx="${x.toFixed(1)}" cy="${(y+1.2).toFixed(1)}" rx="${shR}" ry="${(shR*0.46).toFixed(1)}" fill="#0000003d"/>`;
 const pal=r=>{const c=r==='t'?p.t:r==='d'?p.d:r==='m'?p.m:r==='l'?p.l:r==='a1'?p.a1:p.a2;return[hslShade(c[0],c[1],c[2]+11),hslShade(c[0],c[1],c[2]-7),hslShade(c[0],c[1],c[2]-20)]};
 const f=n=>n.toFixed(1);
 for(const[u,v,z,r]of vis){
  const cx=x+(u-v)*dx,cy=y+(u+v)*dy-z*vh,[topC,leftC,rightC]=pal(r),yt=cy-vh;
  out+=`<polygon points="${f(cx)},${f(yt-dy)} ${f(cx+dx)},${f(yt)} ${f(cx)},${f(yt+dy)} ${f(cx-dx)},${f(yt)}" fill="${topC}" stroke="${topC}" stroke-width="0.3" stroke-linejoin="round"/>`
   +`<polygon points="${f(cx-dx)},${f(yt)} ${f(cx)},${f(yt+dy)} ${f(cx)},${f(cy+dy)} ${f(cx-dx)},${f(cy)}" fill="${leftC}" stroke="${leftC}" stroke-width="0.3" stroke-linejoin="round"/>`
   +`<polygon points="${f(cx)},${f(yt+dy)} ${f(cx+dx)},${f(yt)} ${f(cx+dx)},${f(cy)} ${f(cx)},${f(cy+dy)}" fill="${rightC}" stroke="${rightC}" stroke-width="0.3" stroke-linejoin="round"/>`;
 }
 return out;
}


// Pixel-grid helper for crisp 2D RPG & Cozy pixel art trees (tiny, super fast, zero deps)
function pxGrid(rows,pal,x,y,px,ox,oy){
 let s='';
 const f=n=>n.toFixed(1);
 for(let r=0;r<rows.length;r++){
  const row=rows[r];
  let c=0;
  while(c<row.length){
   const ch=row[c];
   if(ch==='.'){c++;continue;}
   let end=c+1;
   while(end<row.length&&row[end]===ch)end++;
   const col=pal[ch];
   if(col)s+=`<rect x="${f(x+(c-ox)*px)}" y="${f(y+(r-oy)*px)}" width="${f((end-c)*px+0.42)}" height="${f(px+0.42)}" fill="${col}"/>`;
   c=end;
  }
 }
 return s;
}

// 4) RPG / Fantasy Pixel Art Trees (inspired by image_34f762.png: gnarled trunks + vibrant fantasy hues)
function buildRpgTree(t,x,y){
 const sh=`<ellipse cx="${x.toFixed(1)}" cy="${(y+1.2).toFixed(1)}" rx="${t==='l'?12:9.5}" ry="4.4" fill="#00000042"/>`;
 const bark={K:'#3b2010',B:'#6b3f1f',T:'#9e6333',H:'#c98a4a'};
 if(t==='b'){ // Emerald Sapling
  return sh+pxGrid([
   '.....LL.....',
   '...LLGGL....',
   '..LGGGGGD...',
   '.LGGGGGDD...',
   '..DGGDGD....',
   '...DDTD.....',
   '.....BT.....',
   '.....BT.....',
   '....KTB.....',
   '....KBTB....',
   '...KKBBKK...',
  ],{...bark,L:'#a3e635',G:'#4ade80',D:'#15803d'},x,y,1.8,5.5,10.5);
 }
 if(t==='r'){ // Golden Olive / Willow
  return sh+pxGrid([
   '....LL..LL....',
   '..LLGGLGGGL...',
   '.LGGGGGGGGGD..',
   '.LGGGDGGGGGDD.',
   '..DGGDDGGGGD..',
   '...DDTTDDGD...',
   '....KBTB..D...',
   '.....BTK......',
   '.....BTK......',
   '....KBTB......',
   '...KKBTHK.....',
   '..KKBTTBKK....',
  ],{...bark,L:'#fde047',G:'#84cc16',D:'#3f6212'},x,y,1.85,6.5,11.5);
 }
 if(t==='c'){ // Autumn Maple (fiery orange & crimson)
  return sh+pxGrid([
   '....LL..LL....',
   '..LLGGLLGGL...',
   '.LGGGGGGGGGD..',
   '.LGGLGGGGGGDD.',
   '.DGGGGDGGGGDD.',
   '..DDGGDDGGDD..',
   '...DDDDDDDD...',
   '.....BTTK.....',
   '.....BTK......',
   '.....BTK......',
   '....KBTBK.....',
   '...KKBTTKK....',
  ],{...bark,L:'#fde047',G:'#f97316',D:'#b91c1c'},x,y,1.85,6.5,11.5);
 }
 if(t==='p'){ // Mystic Blue / Crystal Frost
  return sh+pxGrid([
   '.....LL.LL....',
   '...LLGGLLGGL..',
   '..LGGGGGGGGDD.',
   '.LGGGLGGGGGDD.',
   '.DGGGGDGGGGDD.',
   '..DDGDDGGDDD..',
   '...DDBTD.DD...',
   '....KBTB......',
   '.....BTK......',
   '.....BTK......',
   '....KBTBK.....',
   '...KKBTTKK....',
   '..KKBTHBKK....',
  ],{...bark,L:'#a5f3fc',G:'#0ea5e9',D:'#1d4ed8'},x,y,1.9,6.5,12.5);
 }
 if(t==='l'){ // Hero Sakura / Lavender Blossom Spirit
  return sh+pxGrid([
   '.....LL..LL..LL...',
   '...LLGGLLFFLGGGL..',
   '..LGGGGFFFFGGGGDD.',
   '.LGGFFGGGGGGFFGGD.',
   '.DGGGGGGFFGGGGGGD.',
   '..DGGFFGGGGFFGGDD.',
   '..DDDGGGDGGGGDDD..',
   '....DDBTTTDD.DD...',
   '.....KBTB.B.......',
   '......BTK.........',
   '.....KBTB.........',
   '.....KBTB.........',
   '....KBTHBK........',
   '...KKBTTBKK.......',
  ],{...bark,L:'#bef264',G:'#65a30d',D:'#365314',F:'#e879f9'},x,y,1.9,8.5,13.5);
 }
 // Withered gnarled snag
 return sh+pxGrid([
  '.K......K..',
  '..K.K..K...',
  '...KB.KB...',
  '....KBK....',
  '....KBT....',
  '....KBT....',
  '...KBTBK...',
  '..KKBTBKK..',
 ],{K:'#291c12',B:'#57402e',T:'#7c5d43'},x,y,1.8,5,7.5);
}

// 5) Cozy Top-Down Pixel Art Trees (inspired by image_3517ac.png: plump crowns, flared roots, dark outlines)
function buildCozyTree(t,x,y){
 const sh=`<ellipse cx="${x.toFixed(1)}" cy="${(y+1.4).toFixed(1)}" rx="${t==='w'?8.5:11}" ry="4.8" fill="#00000040"/>`;
 const out={K:'#2b1e14',B:'#734525',T:'#9e6238'};
 if(t==='b'){ // Apple Tree
  return sh+pxGrid([
   '....KKKKKK....',
   '..KKLLLLLLKK..',
   '.KLGGRGGGLGGK.',
   '.KGGGGGGGRGGK.',
   'KLGGRGGGGGGGDK',
   'KGGGGGRGGGGDDK',
   '.KDGGGGGGGRDK.',
   '.KDDGGGGGGDDK.',
   '..KKDDGGDDKK..',
   '....KKBTKK....',
   '...KKBTTBKK...',
  ],{...out,L:'#86efac',G:'#22c55e',D:'#14532d',R:'#ef4444'},x,y,1.85,6.5,10.5);
 }
 if(t==='r'){ // Cozy Round Oak
  return sh+pxGrid([
   '....KKKKKK....',
   '..KKLLLLLLKK..',
   '.KLLGGGGGGLLK.',
   'KLGGGGGGGGGGDK',
   'KGGGGGGGGGGDDK',
   'KDGGGGGGGGGDDK',
   '.KDGGGGGGGDDK.',
   '.KDDGGGGGDDDK.',
   '..KKDDDDDDKK..',
   '....KKBTKK....',
   '...KKBTTBKK...',
  ],{...out,L:'#bef264',G:'#4d7c0f',D:'#365314'},x,y,1.9,6.5,10.5);
 }
 if(t==='c'){ // Tropical Palm / Fern
  return sh+pxGrid([
   '..KK..KK..KK..',
   '.KLGKKLGKKLGK.',
   'KLGGGLGGGLGGGK',
   '.KDGGGGGGGGDK.',
   '..KKDDGGDDKK..',
   'KLGGKKBBKKGGGK',
   '.KDDK.BT.KDDK.',
   '.....KBTK.....',
   '.....KTTK.....',
   '....KBTBKK....',
  ],{...out,L:'#86efac',G:'#16a34a',D:'#14532d'},x,y,1.9,6.5,9.5);
 }
 if(t==='p'){ // Snowy Winter Tree
  return sh+pxGrid([
   '....KKKKKK....',
   '..KKSSSSSSKK..',
   '.KSSWWSSSSWWK.',
   'KSSSGSSWWGSSSK',
   'KGSSGSSSGSSGDK',
   'KGGSSSSGGGSSDK',
   '.KDGGSSGGGDDK.',
   '.KDDGGGGGDDDK.',
   '..KKDDDDDDKK..',
   '....KKBTKK....',
   '...KKBTTBKK...',
  ],{...out,S:'#f8fafc',W:'#bae6fd',G:'#15803d',D:'#14532d'},x,y,1.9,6.5,10.5);
 }
 if(t==='l'){ // Grand Autumn / Red Maple
  return sh+pxGrid([
   '.....KKKKKK.....',
   '...KKLLLLLLKK...',
   '..KLGGLGGGGLLK..',
   '.KGGGGGGGGGGGDK.',
   'KLGGLLGGGGGGGDDK',
   'KGGGGGGGLGGGGDDK',
   'KDGGGGGGGGGGDDDK',
   '.KDGGGGGGGGGDDK.',
   '.KDDGGGGGGGDDDK.',
   '..KKDDDDDDDDKK..',
   '.....KKBTKK.....',
   '....KKBTTBKK....',
  ],{...out,L:'#fde047',G:'#ea580c',D:'#7f1d1d'},x,y,1.95,7.5,11.5);
 }
 // Cute Cut Stump
 return sh+pxGrid([
  '...KKKKKK...',
  '..KTTTTTTK..',
  '.KTWTTTTWTK.',
  '.KBBBBBBBBK.',
  '..KBBTTBBK..',
  '.KKBTTBBKK..',
 ],{K:'#2b1e14',B:'#6b3f1f',T:'#d69e66',W:'#9c6638'},x,y,1.8,5.5,5.5);
}

function getTreeStyle(){
 const s=S.treeStyle;
 if(s==='classic'||s==='iso'||s==='voxel'||s==='rpg'||s==='cozy')return s;
 return 'voxel';
}
function tree(t,x,y,h){
 const st=getTreeStyle();
 if(st==='classic')return treeClassic(t,x,y,h);
 if(st==='iso')return treeIso(t,x,y,h);
 if(st==='rpg')return buildRpgTree(t,x,y);
 if(st==='cozy')return buildCozyTree(t,x,y);
 return buildVoxelTree(t,x,y,h);
}

// Dynamic grid size per period — grows & zooms out automatically as period or tree count grows!
function gridSizeFor(mode,count){
 const base=mode==='day'?4:mode==='week'?6:mode==='month'?8:12;
 return Math.max(base,Math.ceil(Math.sqrt(Math.max(1,count))));
}

// Collision-free deterministic tile slots for any N×N grid (never overlaps!)
function tileSlots(N){
 const total=N*N,arr=[];
 for(let k=0;k<total;k++)arr.push(k);
 // Deterministic LCG shuffle so trees spread naturally across the island without collisions
 let seed=N*9973+42;
 for(let i=arr.length-1;i>0;i--){
  seed=(seed*1664525+1013904223)>>>0;
  const j=seed%(i+1);
  [arr[i],arr[j]]=[arr[j],arr[i]];
 }
 return arr;
}

function island(list,mode){
 const st=getTreeStyle(),isClassic=st==='classic',isVoxel=st==='voxel',isPixel=isVoxel||st==='rpg'||st==='cozy';
 const N=gridSizeFor(mode||'week',list.length);
 const W=44,H=22;
 const topPad=56; // Generous headroom so even the tallest Cypress/Pine/Oak at (0,0) is NEVER clipped!
 const d=isVoxel?20:16;
 const halfW=(N*W)/2+26;
 const totalW=halfW*2;
 const cx0=halfW;
 const P=(i,j)=>[cx0+(i-j)*W/2,topPad+(i+j)*H/2];
 const [Lx,Ly]=P(0,N),[Rx,Ry]=P(N,0),[Bx,By]=P(N,N);
 const totalH=By+d+26;
 const pt=a=>a.map(n=>n.toFixed(1)).join(',');
 const cr=isPixel?' shape-rendering="crispEdges"':'';

 let s=`<svg viewBox="0 0 ${totalW.toFixed(0)} ${totalH.toFixed(0)}" width="100%" style="display:block;overflow:visible" role="img" aria-label="Forest garden"${cr}>`
  +`<ellipse cx="${cx0.toFixed(1)}" cy="${(By+d+2).toFixed(1)}" rx="${(N*W*0.48).toFixed(1)}" ry="${(N*2.7).toFixed(1)}" fill="#0005" class="shd"/><g class="isl">`;
 // Earth cliff faces
 s+=`<polygon points="${pt([Lx,Ly])} ${pt([Bx,By])} ${pt([Bx,By+d])} ${pt([Lx,Ly+d])}" fill="${isVoxel?'#523522':'#5b3d2a'}"/>`;
 s+=`<polygon points="${pt([Bx,By])} ${pt([Rx,Ry])} ${pt([Rx,Ry+d])} ${pt([Bx,By+d])}" fill="${isVoxel?'#6e482f':'#7a5237'}"/>`;
 if(isVoxel){
  s+=`<polygon points="${pt([Lx,Ly+11])} ${pt([Bx,By+11])} ${pt([Bx,By+14])} ${pt([Lx,Ly+14])}" fill="#442b1c"/>`;
  s+=`<polygon points="${pt([Bx,By+11])} ${pt([Rx,Ry+11])} ${pt([Rx,Ry+14])} ${pt([Bx,By+14])}" fill="#5e3d27"/>`;
 }
 // Grass rim
 s+=`<polygon points="${pt([Lx,Ly])} ${pt([Bx,By])} ${pt([Bx,By+5])} ${pt([Lx,Ly+5])}" fill="${isVoxel?'#478a35':'#3f7d34'}"/>`;
 s+=`<polygon points="${pt([Bx,By])} ${pt([Rx,Ry])} ${pt([Rx,Ry+5])} ${pt([Bx,By+5])}" fill="${isVoxel?'#5ba843':'#4f9a41'}"/>`;
 // Checkerboard tiles
 const cA=isVoxel?'#74bc4a':'#79b954',cB=isVoxel?'#65ad40':'#6fae4c';
 for(let i=0;i<N;i++)for(let j=0;j<N;j++)
  s+=`<polygon points="${pt(P(i,j))} ${pt(P(i+1,j))} ${pt(P(i+1,j+1))} ${pt(P(i,j+1))}" fill="${(i+j)%2?cA:cB}" stroke="#00000018" stroke-width=".6"/>`;

 // Place every tree in a unique non-overlapping tile, sorted back-to-front
 const slots=tileSlots(N);
 list.map((x,k)=>{const q=slots[k];return{...x,i:q%N,j:(q/N)|0}})
  .sort((a,b)=>(a.i+a.j)-(b.i+b.j)||a.i-b.i)
  .forEach((x,n)=>{
   const[px,py]=P(x.i+0.5,x.j+0.5);
   const delay=Math.min(n*35,900);
   s+=`<g class="tr" style="animation-delay:${delay}ms"><g class="sw" style="animation-delay:${(n*.37%2.4).toFixed(2)}s">${tree(x.t,px,py,x.h)}</g></g>`;
  });

 // Fireflies scaled to island size
 const ff=[[0.32,0.42,'#ffe999'],[0.68,0.34,'#b7ffaa'],[0.5,0.26,'#ffe999'],[0.74,0.52,'#c7f9ff']]
  .map(([fx,fy,c],i)=>`<circle class="ffs" cx="${(totalW*fx).toFixed(1)}" cy="${(totalH*fy).toFixed(1)}" r="${(N>8?2.8:2).toFixed(1)}" fill="${c}" style="animation-delay:${i*1.1}s"/>`).join('');
 return s+'</g>'+ff+'</svg>';
}

function pickSpecies(x,dayIdx){
 if(x.w)return'w';
 if(getTreeStyle()==='classic')return x.m>=50?'l':x.m>=25?'p':'s';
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
 // Show ALL qualifying trees in the selected period (grid auto-expands & zooms out!)
 const list=ss.filter(x=>x.w||x.m>=15).map(x=>{
  if(!x.w)dayCount[x.d]=(dayCount[x.d]||0)+1;
  return{t:pickSpecies(x,x.w?0:dayCount[x.d]),h:hue(x.s||'')};
 });
 const gWrap=el('div',gd);gWrap.style.cssText='overflow:visible;padding-top:6px';
 gWrap.innerHTML=island(list,gv.m);

 // Grid size indicator badge
 const N=gridSizeFor(gv.m,list.length);
 const isAr=S.uiLang==='ar';
 const curStyle=getTreeStyle();
 const cap=el('div',gd);cap.style.cssText='text-align:center;font-size:11px;color:var(--mute);margin:2px 0 4px';
 cap.textContent=isAr?`الأرض: ${N}×${N} (${list.length} / ${N*N} شجرة)`:`Field: ${N}×${N} (${list.length} / ${N*N} trees)`;

 // 3 selectable themes side-by-side: 3D Pixel | Isometric | Classic
 const stRow=el('div',gd);stRow.className='row';stRow.style.cssText='justify-content:center;gap:6px;flex-wrap:wrap;margin:4px 0 6px';
 [
  ['voxel',isAr?'🧊 3D Pixel':'🧊 3D Pixel'],
  ['rpg',isAr?'✨ RPG فانتازي':'✨ RPG Fantasy'],
  ['cozy',isAr?'🎮 Cozy بيكسل':'🎮 Cozy Pixel'],
  ['iso',isAr?'🌲 متنوّع (Iso)':'🌲 Isometric'],
  ['classic',isAr?'🌳 كلاسيكي':'🌳 Classic']
 ].forEach(([v,lbl])=>{
  const b=el('button',stRow,lbl);b.type='button';b.style.cssText='padding:4px 11px;border-radius:99px;font-size:11.5px';
  b.className=curStyle===v?'on':'';
  b.onclick=()=>{S.treeStyle=v;save();gardenR()};
 });

 const lg=el('div',gd);lg.style.cssText='display:flex;gap:8px;flex-wrap:wrap;justify-content:center;font-size:11px;color:var(--mute);margin:2px 0 8px';
 lg.textContent=curStyle==='classic'
  ?(isAr?'شجيرة 15–24د · صنوبر 25–49د · كبيرة 50+د':'Bush 15–24m · Pine 25–49m · Large 50+m')
  :curStyle==='rpg'
  ?(isAr?'🌱 زمرد 15–24د · 🌳 ذهبية 25–44د · 🍁 خريف 45–59د · 💠 زرقاء سحرية 60–89د (أو كل 3) · 🌸 زهرة أسطورية 90+د (أو 6 و12)':'🌱 Emerald 15–24m · 🌳 Willow 25–44m · 🍁 Autumn 45–59m · 💠 Mystic Blue 60–89m (or 3rd) · 🌸 Blossom 90+m (or 6th/12th)')
  :curStyle==='cozy'
  ?(isAr?'🍎 تفاح 15–24د · 🌳 بلوط 25–44د · 🌴 نخيل 45–59د · ❄️ ثلجية 60–89د (أو كل 3) · 🍁 خريف حمراء 90+د (أو 6 و12)':'🍎 Apple 15–24m · 🌳 Oak 25–44m · 🌴 Palm 45–59m · ❄️ Snowy 60–89m (or 3rd) · 🍁 Red Maple 90+m (or 6th/12th)')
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
