(()=>{
 /* Pick white or dark text for whatever accent the current theme / mode / layout uses */
 const probe=document.createElement('i');probe.hidden=true;document.body.appendChild(probe);
 const lum=c=>{const [r,g,b]=c.match(/[\d.]+/g).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
 const sync=()=>{
  probe.style.color='var(--lamp)';
  const L=lum(getComputedStyle(probe).color);
  const on=1.05/(L+.05)>=(L+.05)/(lum('16,20,24')+.05)?'#ffffff':'#101418';
  if(document.body.style.getPropertyValue('--on-lamp')!==on)document.body.style.setProperty('--on-lamp',on);
 };
 const watch=(n,f)=>new MutationObserver(sync).observe(n,{attributes:true,attributeFilter:f});
 watch(document.documentElement,['data-theme','data-mode']);
 watch(document.body,['data-ui','class']);
 sync();
})();
