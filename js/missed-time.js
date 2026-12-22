/* repair a day you forgot to log */
(()=>{const g=document.querySelector('section[data-n="Progress"]'),r=el('div',g);r.className='row';el('b',r,'Missed time? Add it:');
 const d=el('input',r),m=el('input',r),b=el('button',r,'Add');d.type='date';d.max=day();m.type='number';m.min=1;m.max=600;m.placeholder='minutes';m.style.width='100px';d.setAttribute('aria-label','Date studied');m.setAttribute('aria-label','Minutes studied');
 b.onclick=()=>{const v=Math.min(600,Math.floor(+m.value));if(!d.value||d.value>day()||!(v>0))return alert('Pick a date up to today and minutes.');S.log[d.value]=(S.log[d.value]||0)+v;save();stats();d.value=m.value='';b.textContent='Added';setTimeout(()=>b.textContent='Add',1500)};
 el('small',g,'Streak shield: you can miss one day in any seven without losing your streak.')})();
