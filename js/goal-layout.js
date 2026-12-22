const vg=()=>{const m=+S.log[day()]||0,g=Math.max(1,+S.goal||120),p=Math.min(100,Math.round(m/g*100));$('#vgf').style.height=p+'%';$('#vgp').textContent=p+'%';$('#vgl').innerHTML=m+'/'+g+'<br>min';const vgw=$('#vgoal');if(vgw)vgw.setAttribute('aria-label',S.uiLang==='ar'?'اليوم: '+m+' من '+g+' دقيقة':'Today: '+m+' of '+g+' minutes')};
after('stats',()=>vg());vg();
/* page layouts */
const ts=document.querySelector('section[data-n=Tasks]'),two=el('div',ts);two.className='two';
for(const [t,xs] of [['Today',['#tf','#tasks']],['Parking lot',['#pf','#park']]]){const c=el('div',two);c.className='card';el('h3',c,t);if(t=='Parking lot'){const p=[...ts.querySelectorAll(':scope > p')][0];p&&c.append(p)}xs.forEach(q=>c.append($(q)))}
(()=>{const sp=document.querySelector('section[data-n=Sounds]'),c=el('div',sp);c.className='card';el('h3',c,'Your own sounds');c.append($('#af'),$('#mine'));document.querySelectorAll('#sounds .row').forEach((r,i)=>r.style.animationDelay=i*50+'ms')})();
/* scene previews drawn from the same painter */
function thumb(i){const c=el('canvas'),x=c.getContext('2d'),w=c.width=240,h=c.height=140,[n,a,b,sun,land]=SC[i],g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(.82,b);x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle=sun;
 if(i==1)for(let k=0;k<45;k++)x.fillRect(k*53%w,k*k*3%(h*.65),1.5,1.5);x.beginPath();x.arc(w*.7,h*.34,13,0,7);x.fill();x.fillStyle=land;
 for(let k=0;k<3;k++){x.globalAlpha=.45+k*.27;x.beginPath();x.moveTo(0,h);for(let q=0;q<=w+6;q+=6){const u=q/w*6+k*2,y=i==3?Math.sin(u*9)*2.5:i==4?Math.abs(Math.sin(u*1.7))*-h*.22+h*.1:Math.sin(u)*h*.07+Math.sin(u*2.7)*h*.02;x.lineTo(q,h*(.66+k*.11)+y)}x.lineTo(w,h);x.fill()}return c.toDataURL()}
const sb=[...document.querySelectorAll('#scenes button')],act=()=>sb.forEach((b,i)=>b.classList.toggle('act',S.scene==i&&!S.wall));
sb.forEach((b,i)=>{const t=b.textContent;b.textContent='';el('span',b,t);b.style.background=`url(${thumb(i)}) center/cover`;b.style.animationDelay=i*50+'ms';b.addEventListener('click',()=>setTimeout(act,30))});act();
/* garden: sway, fireflies, bars that grow */
/* leaderboard podium (names are written as text, never as HTML) */
/* buddy: wellness lines and break tips */
BT.ar.chk.push('قوم اشرب مية، تركيزك محتاج ترطيب.','شيل عينك من على الشاشة 20 ثانية وبص بعيد.','افرد ضهرك وريّح كتافك دقيقة، وكمّل.','لو الأذان دخل، قوم صلّي وارجع بنفس هادية.');
BT.en.chk.push('Drink some water, your focus needs it.','Look away from the screen for 20 seconds.','Roll your shoulders for a minute, then carry on.');
BT.ar.tips=['برافو. بص بعيد عن الشاشة 20 ثانية.','قوم اشرب مية وافرد ضهرك.','استراحة تستاهلها. ابعد عن الشاشة دقيقتين.'];BT.en.tips=['Nice work. Look away from the screen for 20 seconds.','Stand up, drink some water, stretch your back.','You earned this break. Step away for two minutes.'];
before('end',()=>{const f=!brk&&elapsed()>=60;return()=>{if(f)say(pick(L().tips),[],6000)}});
el('button',c2,'جرّب تذكير دلوقتي').onclick=()=>ask(Math.floor(elapsed()/60));
