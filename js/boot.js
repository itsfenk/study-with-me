(function(){
 try{
  var s=JSON.parse(localStorage.studyroom||'{}');
  var d=document.documentElement;
  d.dataset.theme=s.theme||'Amber';
  var m=s.mode==='light'?'light':'dark';
  d.dataset.mode=m;
  var ar=s.uiLang==='ar';
  d.lang=ar?'ar':'en';
  d.dir=ar?'rtl':'ltr';
  d.classList.add('sr-booting');
  var bg=m==='light'?'#f3f5fa':'#121a2c';
  d.style.backgroundColor=bg;
  var mc=document.querySelector('meta[name="theme-color"]');if(mc)mc.content=bg;
  var cs=document.querySelector('meta[name="color-scheme"]');if(cs)cs.content=m;
  var show=function(){d.classList.remove('sr-booting')};addEventListener('load',show);setTimeout(show,8000);
 }catch(e){}
})();
