/* Shared home-screen additions: technique picker, activity heatmap, recovery code card. */
(()=>{
 const L=(ar,en)=>S.uiLang==='ar'?ar:en;
 const pickers=[];
 const sync=()=>pickers.forEach(p=>{
  const real=$('#tech');
  [...real.options].forEach((o,i)=>{const m=p.sel.options[i];if(m.text!==o.text)m.text=o.text});
  p.sel.value=real.value;p.row.hidden=+S.tech!==5;
  p.inputs.forEach(([k,i,s])=>{if(document.activeElement!==i)i.value=S[k];s.textContent=k==='cf'?L('التركيز','Focus'):L('الاستراحة','Break')});
 });
 const send=(id,v)=>{const r=$(id);r.value=v;r.dispatchEvent(new Event('change'));sync()};
 const mount=()=>{
 for(const q of ['.cz-hero-actions','.lx-cta-row','.gl-actions','.hd-controls']){
  const at=$(q);if(!at||at.dataset.srPick)continue;at.dataset.srPick='1';
  const box=el('div');box.className='sr-pick';at.after(box);
  const sel=el('select',box);[...$('#tech').options].forEach(o=>el('option',sel,o.text).value=o.value);
  sel.setAttribute('aria-label','Technique');sel.onchange=()=>send('#tech',sel.value);
  const row=el('div',box);row.className='sr-pick-row';
  const inputs=['cf','cb'].map(k=>{const lb=el('label',row),s=el('span',lb),i=el('input',lb);i.type='number';i.min=1;i.onchange=()=>send('#'+k,i.value);return[k,i,s]});
  pickers.push({sel,row,inputs});
 }
 after('draw',sync);sync();
 // only layouts with a solid home screen; wallpaper layouts keep the heatmap in Progress
 for(const [q,range] of [['#cozy-home','year'],['#luxe-home','year'],['#deckInfo','month'],['#v3side','month']]){
  const at=$(q);if(!at||!window.srModes||at.querySelector(':scope>.sr-home-hm'))continue;
  const host=el('div',at);host.className='sr-home-hm';window.srModes.mountHeatmap(host,range);
 }
 sync();
 };
 window.srMountExtras=mount;mount();
 if(S.online){
  const c=el('div',st);c.className='card';el('h3',c,L('كود الاسترجاع','Recovery code'));
  el('p',c,L('احفظه في مكان آمن. من غيره مش هتعرف تدخل من جهاز تاني.','Keep it somewhere safe. You need it to sign in on another device.'));
  const b=el('button',c,L('انسخ الكود','Copy code'));b.type='button';
  b.onclick=()=>{const code=S.online.name+'#'+S.online.token;navigator.clipboard.writeText(code).then(()=>srToast(L('اتنسخ','Copied')),()=>prompt('',code))};
 }
})();
