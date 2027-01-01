(function(){
 var done=false;
 function reveal(){
  if(done)return;done=true;
  try{if(typeof translateEverywhere==='function')translateEverywhere()}catch(e){}
  try{if(!S.wall&&typeof paint==='function')paint()}catch(e){}
  document.documentElement.classList.remove('sr-booting');
 }
 var p=(window.__srWallReady&&typeof window.__srWallReady.then==='function')?window.__srWallReady:Promise.resolve();
 Promise.all([p,window.__srLayoutReady]).then(function(){requestAnimationFrame(reveal)},function(){requestAnimationFrame(reveal)});
 setTimeout(reveal,2000);
})();
