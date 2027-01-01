(()=>{
 /* Only the chosen layout is downloaded and run; others load the first time they are picked. */
 const LAZY=['deck','cozy','luxe','glass','hud'],asked={},body=document.body;
 const load=ui=>{
  if(!LAZY.includes(ui)||asked[ui])return Promise.resolve();
  return asked[ui]=new Promise(done=>{
   const css=document.querySelector('link[data-lazy="'+ui+'"]');
   if(css)css.href=css.dataset.href;
   const s=document.createElement('script');s.src='js/'+ui+'-layout.js';s.async=false;
   s.onload=()=>{try{window.srMountExtras&&window.srMountExtras();window.srMountNext&&window.srMountNext();stats();draw()}catch(e){console.error(e)}done()};
   s.onerror=()=>{delete asked[ui];s.remove();done()};
   body.appendChild(s);
  });
 };
 new MutationObserver(()=>load(body.dataset.ui)).observe(body,{attributes:true,attributeFilter:['data-ui']});
 window.__srLayoutReady=load(body.dataset.ui);
})();
