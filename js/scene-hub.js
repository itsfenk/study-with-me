/* Study Room v12.6 — Keep Mode, Interface language, Font, Clock & Ambient animations in Settings.
   Move ONLY Themes (#themes) + Layout selector into Scenes above Backgrounds & Wallpapers. */
(()=>{
 const isAr=()=>S.uiLang==='ar';
 const scenesSec=document.querySelector('section[data-n="Scenes"]');
 if(!scenesSec||typeof st==='undefined'||!st)return;

 const apCard=[...st.querySelectorAll('.card')]
  .find(c=>c.dataset.key==='Appearance'||/^(Appearance|المظهر)$/i.test(c.querySelector('h3')?.textContent?.trim()||''));
 if(!apCard)return;

 // Locate ONLY Themes grid (#themes) and Layout label + pills row inside Appearance
 const themesEl=document.getElementById('themes');
 const layoutP=[...apCard.querySelectorAll('p')].find(p=>/^(Layout|التصميم)$/i.test(p.textContent.trim()));
 const layoutRow=layoutP&&layoutP.nextElementSibling&&layoutP.nextElementSibling.classList.contains('opt-pills')
  ?layoutP.nextElementSibling
  :null;

 // Build compact Themes & Layouts hub at the top of Scenes
 let hub=scenesSec.querySelector('#sr-scene-hub');
 if(!hub){
  hub=el('div');hub.id='sr-scene-hub';hub.className='sr-scene-hub';
  const head=el('div',hub);head.className='sr-scene-hub-head';
  const h=el('h3',head,'');h.dataset.srHub='title';
  const sm=el('small',head,'');sm.dataset.srHub='sub';
  const body=el('div',hub);body.className='sr-scene-hub-body';
  scenesSec.prepend(hub);

  const wallLbl=el('h3');wallLbl.className='sr-scene-wall-title';wallLbl.dataset.srHub='wallTitle';
  hub.after(wallLbl);
 }

 const hubBody=hub.querySelector('.sr-scene-hub-body');
 if(themesEl&&themesEl.parentElement!==hubBody){
  const thLbl=el('p',hubBody,'');thLbl.className='sr-hub-lbl';thLbl.dataset.srHub='thLbl';
  hubBody.appendChild(themesEl);
 }
 if(layoutP&&layoutP.parentElement!==hubBody){
  layoutP.classList.add('sr-hub-lbl');
  hubBody.appendChild(layoutP);
 }
 if(layoutRow&&layoutRow.parentElement!==hubBody){
  hubBody.appendChild(layoutRow);
 }

 // Put a compact link inside Appearance card (in Settings) pointing to Scenes
 let linkBar=apCard.querySelector('#sr-settings-scene-link');
 if(!linkBar){
  linkBar=el('div',apCard);linkBar.id='sr-settings-scene-link';linkBar.className='sr-settings-scene-link';
  const txt=el('div',linkBar);txt.className='sr-ssl-txt';
  const b=el('b',txt,'');b.dataset.srSsl='title';
  const sm=el('small',txt,'');sm.dataset.srSsl='sub';
  const btn=el('button',linkBar,'');btn.type='button';btn.dataset.srSsl='btn';
  btn.onclick=()=>{if(typeof openPage==='function')openPage('Scenes')};
 }

 const LAYOUT_AR={modern:'حديث (Modern)',v1:'كلاسيكي (v1)',v3:'استوديو (v3)',deck:'لوحة القيادة (Deck)',cozy:'كوزي هاب (Cozy Hub)',luxe:'لوكس (Luxe)',academy:'أكاديمية (Academy)',glass:'زجاجي (Glass)',hud:'HUD'};
 const LAYOUT_EN={modern:'Modern',v1:'v1 (Classic)',v3:'v3 (Studio)',deck:'Deck',cozy:'Cozy Hub',luxe:'Luxe',academy:'Academy',glass:'Glass',hud:'HUD'};

 let wallNote=scenesSec.querySelector('#sr-wall-note');
 if(!wallNote){
  wallNote=el('p');wallNote.id='sr-wall-note';wallNote.className='sr-wall-note';
  hub.after(wallNote);
 }
 const syncHubLang=()=>{
  const ar=isAr();
  const t=hub.querySelector('[data-sr-hub="title"]');
  const s=hub.querySelector('[data-sr-hub="sub"]');
  const th=hub.querySelector('[data-sr-hub="thLbl"]');
  const w=scenesSec.querySelector('[data-sr-hub="wallTitle"]');
  if(t)t.textContent=ar?'الثيمات والتصاميم':'Themes & Layouts';
  if(s)s.textContent=ar?'اختر الألوان، شكل الواجهة (اللي آوت)، والخلفيات':'Choose color theme, layout style & backgrounds';
  if(th)th.textContent=ar?'الألوان (الثيمات)':'Color Themes';
  if(w)w.textContent=ar?'الخلفيات والصور':'Backgrounds & Wallpapers';

  if(layoutP)layoutP.textContent=ar?'التصميم (اللي آوت)':'Layout';
  if(layoutRow){
   layoutRow.querySelectorAll('button[data-v]').forEach(b=>{
    const v=b.dataset.v;
    if(LAYOUT_AR[v])b.textContent=ar?LAYOUT_AR[v]:LAYOUT_EN[v];
   });
  }

  const sb=linkBar.querySelector('[data-sr-ssl="title"]');
  const ss=linkBar.querySelector('[data-sr-ssl="sub"]');
  const sbtn=linkBar.querySelector('[data-sr-ssl="btn"]');
  if(sb)sb.textContent=ar?'الثيمات، اللي آوت والخلفيات':'Themes, Layouts & Wallpapers';
  if(ss)ss.textContent=ar?'موجودين في صفحة الخلفيات (Scenes)':'Moved to Scenes so Settings stays focused';
  if(sbtn)sbtn.textContent=ar?'افتح الخلفيات ←':'Open Scenes →';
  if(wallNote){
   wallNote.textContent=ar
    ?'هذا التصميم يستخدم خلفية كاملة ثابتة بدون صور — بدّل إلى Modern أو v1 أو v3 لتفعيل الخلفيات.'
    :'This layout uses a full-screen solid design without wallpapers — switch to Modern, v1, or v3 to use custom backgrounds.';
  }
 };

 syncHubLang();
 document.addEventListener('click',e=>{
  if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(syncHubLang,60);
 });
 after('openPage',n=>{if(n==='Scenes'||n==='Settings')setTimeout(syncHubLang,40)});
})();
