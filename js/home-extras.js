/* Study Room v14.0 — Clean Event-Driven UX Controller
   - Single circular Controls button next to Start across all 8 layouts
   - Unified popover (End phase, Reset, Zen, Fullscreen, Presets, Custom duration)
   - Clickable subject capsule pill -> window.srOpenSubjectPicker()
   - Zero-delay View Transitions circular theme reveal (Cozy, Luxe, Glass, HUD, Modern, v1, v3, Deck)
   - Focus Mode clock sync (Ring / Flip / Minimal)
   - Version badge strictly inside Settings
   - Shortcuts: E = End phase, R = Reset */
(()=>{
 const L=(ar,en)=>S.uiLang==='ar'?ar:en;
 const isAr=()=>S.uiLang==='ar';
 let pop=null;

 const SLIDERS_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2" fill="currentColor"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2" fill="currentColor"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="11" cy="18" r="2" fill="currentColor"/></svg>';
 const send=(id,v)=>{const r=$(id);if(!r)return;r.value=v;r.dispatchEvent(new Event('change'))};
 const trigger=id=>{const n=$(id);if(n)n.click()};

 const openPopover=()=>{
  if(pop)pop.remove();
  pop=document.createElement('dialog');
  pop.className='sr-tech-pop';
  pop.dir=isAr()?'rtl':'ltr';

  const hd=el('div',pop);hd.className='sr-tp-head';
  el('b',hd,L('التحكم وإعدادات التايمر','Timer Controls & Duration'));
  const cl=el('button',hd,'×');cl.type='button';cl.onclick=()=>pop.close();

  const acts=el('div',pop);acts.className='sr-tp-actions';
  const mkAct=(lbl,key,fn)=>{
   const b=el('button',acts);b.type='button';
   el('span',b,lbl);if(key)el('kbd',b,key);
   b.onclick=()=>{pop.close();fn()};
  };
  mkAct(L('إنهاء المرحلة','End phase'),'E',()=>trigger('#skip'));
  mkAct(L('إعادة التايمر','Reset'),'R',()=>trigger('#reset'));
  mkAct(L('وضع التركيز','Zen mode'),'Z',()=>trigger('#zen'));
  mkAct(L('ملء الشاشة','Full screen'),'F',()=>trigger('#full'));

  el('div',pop,L('نظام ووقت التايمر','Technique & Duration')).className='sr-tp-label';
  const real=$('#tech');
  const sel=el('select',pop);sel.className='sr-tp-sel';
  if(real)[...real.options].forEach(o=>{const op=el('option',sel,o.text);op.value=o.value});
  sel.value=real?real.value:String(S.tech||0);

  const presets=el('div',pop);presets.className='sr-tp-presets';
  [[25,5,'25 / 5'],[50,10,'50 / 10'],[90,15,'90 / 15'],[90,20,'90 / 20']].forEach(([f,b,lbl])=>{
   const pb=el('button',presets,lbl);pb.type='button';
   pb.onclick=()=>{send('#tech','5');send('#cf',String(f));send('#cb',String(b));cfIn.value=f;cbIn.value=b;sel.value='5';customRow.hidden=false};
  });

  const customRow=el('div',pop);customRow.className='sr-tp-row';customRow.hidden=+sel.value!==5;
  const fW=el('label',customRow);el('span',fW,L('تركيز (د)','Focus (m)'));const cfIn=el('input',fW);cfIn.type='number';cfIn.min=1;cfIn.value=S.cf||25;
  const bW=el('label',customRow);el('span',bW,L('استراحة (د)','Break (m)'));const cbIn=el('input',bW);cbIn.type='number';cbIn.min=1;cbIn.value=S.cb||5;

  sel.onchange=()=>{send('#tech',sel.value);customRow.hidden=+sel.value!==5};
  cfIn.onchange=()=>send('#cf',cfIn.value);
  cbIn.onchange=()=>send('#cb',cbIn.value);

  const done=el('button',pop,L('تم','Done'));done.type='button';done.className='sr-tp-done';done.onclick=()=>pop.close();
  pop.onclick=e=>{if(e.target===pop)pop.close()};
  document.body.appendChild(pop);
  pop.showModal();
 };
 window.srOpenTimerControls=openPopover;

 const makeMoreBtn=()=>{
  const btn=document.createElement('button');
  btn.type='button';btn.className='sr-more-btn';btn.innerHTML=SLIDERS_SVG;
  btn.title=L('خيارات التايمر والوقت','Timer options & duration');
  btn.setAttribute('aria-label',btn.title);
  btn.onclick=openPopover;
  return btn;
 };
 const SKIP_SVG='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>';
 const RST_SVG='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
 const makeActionCircle=(cls,svg,lbl,sel)=>{
  const btn=document.createElement('button');
  btn.type='button';btn.className='sr-more-btn '+cls;
  btn.innerHTML=svg;btn.title=lbl;btn.setAttribute('aria-label',lbl);
  btn.onclick=()=>trigger(sel);
  return btn;
 };
 const appendQuickCircles=container=>{
  if(!container)return;
  if(!container.querySelector('.sr-skip-btn'))container.appendChild(makeActionCircle('sr-skip-btn',SKIP_SVG,L('إنهاء المرحلة (E)','End phase (E)'),'#skip'));
  if(!container.querySelector('.sr-rst-btn'))container.appendChild(makeActionCircle('sr-rst-btn',RST_SVG,L('إعادة التايمر (R)','Reset timer (R)'),'#reset'));
  if(!container.querySelector('.sr-more-btn:not(.sr-skip-btn):not(.sr-rst-btn)'))container.appendChild(makeMoreBtn());
 };

 const syncFocusClock=()=>{
  if(!document.body.classList.contains('focus'))return;
  const fx=$('#focus');if(!fx)return;
  const m=($('#time')?.textContent||'').trim().match(/(\d\d):(\d\d)/);if(!m)return;
  const mode=S.clock||'ring';
  if(mode==='minimal'||['cozy','luxe','hud'].includes(S.ui)){fx.textContent=`${m[1]}:${m[2]}`;return}
  if(mode==='flip'){
   fx.innerHTML=`<div class="sr-fx-flip"><span class="flip-card sf-card"><span class="sf-half sf-top" data-v="${m[1]}"></span><span class="sf-half sf-bot" data-v="${m[1]}"></span></span><span class="flip-colon">:</span><span class="flip-card sf-card"><span class="sf-half sf-top" data-v="${m[2]}"></span><span class="sf-half sf-bot" data-v="${m[2]}"></span></span></div>`;
   return;
  }
  const rp=document.querySelector('#dial circle:nth-of-type(2)');
  fx.innerHTML=`<div class="sr-fx-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="2.5"/><circle cx="50" cy="50" r="45" fill="none" stroke="var(--lamp,#f59e0b)" stroke-width="2.5" stroke-dasharray="${rp?.getAttribute('stroke-dasharray')||'283'}" stroke-dashoffset="${rp?.getAttribute('stroke-dashoffset')||'0'}" stroke-linecap="round"/></svg><span>${m[1]}:${m[2]}</span></div>`;
 };

 const syncClockSetting=()=>{
  const minimalOnly=['cozy','luxe','hud'].includes(S.ui||document.body.dataset.ui||'modern');
  document.querySelectorAll('#side section[data-n="Settings"] .card p').forEach(p=>{
   if(/^(Clock|شكل الساعة)$/i.test((p.textContent||'').trim())){
    const row=p.nextElementSibling;
    p.style.display=minimalOnly?'none':'';
    if(row&&row.classList.contains('opt-pills'))row.style.display=minimalOnly?'none':'';
   }
  });
 };

 const hideSecondaryButtons=()=>{
  const go=$('#go');
  if(go&&go.parentElement){
   go.parentElement.querySelectorAll('button').forEach(b=>{
    if(b===go||b.classList.contains('sr-more-btn'))return;
    b.classList.add('sr-fullfocus-hidden');b.style.display='none';
   });
  }
 };

 const moveVerBadge=()=>{
  const vb=document.getElementById('sr-ver-badge');
  const stSec=document.querySelector('section[data-n="Settings"]');
  if(vb&&stSec&&vb.parentElement!==stSec)stSec.appendChild(vb);
 };

 const mount=()=>{
  const go=$('#go');
  if(go&&go.parentElement)appendQuickCircles(go.parentElement);
  for(const q of ['.cz-hero-actions','.lx-cta-row','.gl-actions','.hd-controls']){
   const at=$(q);if(!at)continue;appendQuickCircles(at);
  }
  for(const [q,range] of [['#cozy-home','year'],['#luxe-home','year'],['#deckInfo','month'],['#v3side','month']]){
   const at=$(q);if(!at||!window.srModes||at.querySelector(':scope>.sr-home-hm'))continue;
   const host=el('div',at);host.className='sr-home-hm';window.srModes.mountHeatmap(host,range);
  }
  hideSecondaryButtons();
  syncClockSetting();
  moveVerBadge();
  syncFocusClock();
 };

 window.srMountExtras=mount;
 mount();
 after('draw',()=>{syncFocusClock();syncClockSetting();hideSecondaryButtons()});
 after('openPage',()=>{syncClockSetting();moveVerBadge()});

 // Clickable Subject Capsule Pill handler (works across Modern, v1, v3, Deck!)
 document.addEventListener('click',e=>{
  const t=e.target&&e.target.closest?e.target.closest('button,span,div'):null;
  if(!t||!window.srOpenSubjectPicker)return;
  if(t.id==='clock'||t.id==='dial'||t.closest('#side')||t.closest('#v3rail')||t.closest('dialog'))return;
  const txt=(t.textContent||'').trim();
  const cur=(S.cur||'General').trim();
  if(t.classList.contains('sr-subj-chip')||t.classList.contains('sr-cur-pill')||
     (txt.length<=28&&txt.includes(cur)&&/📘|▾/.test(txt)&&t.parentElement&&t.closest('#clock,#deckStage'))){
   e.preventDefault();e.stopPropagation();
   window.srOpenSubjectPicker();
  }
 });

 // Studio (v3) single-active rail fix
 document.addEventListener('click',e=>{
  const rb=e.target&&e.target.closest?e.target.closest('#v3rail button'):null;
  if(!rb)return;
  requestAnimationFrame(()=>document.querySelectorAll('#v3rail button').forEach(b=>{if(b!==rb)b.classList.remove('cur')}));
 });

 // True circular live Theme-Flip reveal (handles ALL 8 layouts incl. Cozy's .cz-icon-pill!)
 window.srPlayInkWave=(x,y,toLight,onSwap)=>{
  if(S.smoothAnim===false){if(typeof onSwap==='function')onSwap();return;}
  const cx=typeof x==='number'?x:window.innerWidth/2;
  const cy=typeof y==='number'?y:window.innerHeight/2;
  const maxR=Math.hypot(Math.max(cx,window.innerWidth-cx),Math.max(cy,window.innerHeight-cy))*1.04;
  if(typeof document.startViewTransition==='function'){
   const vt=document.startViewTransition(()=>{if(typeof onSwap==='function')onSwap()});
   vt.ready.then(()=>{
    document.documentElement.animate(
     {clipPath:[`circle(0px at ${cx}px ${cy}px)`,`circle(${maxR}px at ${cx}px ${cy}px)`]},
     {duration:480,easing:'cubic-bezier(.22,1,.36,1)',pseudoElement:'::view-transition-new(root)'}
    );
   }).catch(()=>{if(typeof onSwap==='function')onSwap()});
   return;
  }
  const old=document.getElementById('sr-ink-wave');if(old)old.remove();
  const w=document.createElement('div');w.id='sr-ink-wave';
  w.style.cssText=`left:${cx}px;top:${cy}px;width:${maxR*2}px;height:${maxR*2}px`;
  document.body.appendChild(w);
  requestAnimationFrame(()=>{w.style.transition='transform 480ms cubic-bezier(.22,1,.36,1)';w.style.transform='translate(-50%,-50%) scale(1)'});
  setTimeout(()=>{if(typeof onSwap==='function')onSwap();w.remove()},480);
 };

 const isModeBtn=b=>{
  if(!b)return false;
  if(b.id==='modeBtn'||b.classList.contains('cz-icon-pill')||b.classList.contains('cz-mode-btn'))return true;
  if(b.matches('.lx-icon-btn,.gl-dock-btn,.hd-btn-ico')){
   if(b.querySelector('svg path[d*="M21 12.79"],svg circle[r="4"],svg circle[r="5"]'))return true;
   const meta=((b.title||'')+' '+(b.getAttribute('aria-label')||'')).toLowerCase();
   if(/light|dark|mode|فاتح|داكن|ليلي|الوضع|نهاري/.test(meta))return true;
  }
  return false;
 };

 document.addEventListener('click',e=>{
  const b=e.target&&e.target.closest?e.target.closest('button'):null;
  if(!b||b.dataset.srInkWave||!isModeBtn(b))return;
  const r=b.getBoundingClientRect();
  const x=e.clientX||(r.left+r.width/2);
  const y=e.clientY||(r.top+r.height/2);
  e.preventDefault();e.stopImmediatePropagation();
  window.srPlayInkWave(x,y,document.documentElement.dataset.mode!=='light',()=>{
   b.dataset.srInkWave='1';b.click();delete b.dataset.srInkWave;
  });
 },true);

 // Keyboard shortcuts: E = End phase, R = Reset
 document.addEventListener('keydown',e=>{
  if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.isContentEditable))return;
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(k==='e'){e.preventDefault();trigger('#skip')}
  else if(k==='r'){e.preventDefault();trigger('#reset')}
 });

 // Recovery code card in Settings
 if(S.online){
  const c=el('div',st);c.className='card';el('h3',c,L('كود الاسترجاع','Recovery code'));
  el('p',c,L('احفظه في مكان آمن. من غيره مش هتعرف تدخل من جهاز تاني.','Keep it somewhere safe. You need it to sign in on another device.'));
  const b=el('button',c,L('انسخ الكود','Copy code'));b.type='button';
  b.onclick=()=>{const code=S.online.name+'#'+S.online.token;navigator.clipboard.writeText(code).then(()=>srToast(L('اتنسخ','Copied')),()=>prompt('',code))};
 }

 // v14.2: Smooth Toggle & Theme Animations switch in Settings
 const applySmoothAnim=()=>{
  const on=S.smoothAnim!==false;
  document.body.classList.toggle('no-smooth-anim',!on);
 };
 applySmoothAnim();
 const stPanel=document.querySelector('section[data-n="Settings"]');
 if(stPanel&&!document.getElementById('sr-smooth-anim-card')){
  const c=el('div',stPanel);c.className='card';c.id='sr-smooth-anim-card';
  const row=el('div',c);row.className='sw-row';row.style.border='0';row.style.padding='2px 0';
  const meta=el('div',row);meta.className='sw-meta';
  el('b',meta,L('حركات وتأثيرات التبديل','Smooth Toggle Animations'));
  el('small',meta,L('تشغيل أو إيقاف أنيميشن الأزرار والمودات وتغيير الوضع','Enable or disable smooth transitions on pills, toggles, tabs & theme switch'));
  const lbl=el('label',row);lbl.className='sw-tgl';
  const inp=document.createElement('input');inp.type='checkbox';inp.checked=S.smoothAnim!==false;
  inp.onchange=e=>{S.smoothAnim=e.target.checked;save();applySmoothAnim()};
  const sp=document.createElement('span');
  lbl.append(inp,sp);
 }

 // v14.5: Heatmap Glass / Transparency controls in Settings
 const applyHmGlass=()=>{
  const on=S.hmGlass!==false;
  const raw=(typeof S.hmAlpha==='number'&&!isNaN(S.hmAlpha))?Math.max(0,Math.min(100,Math.round(S.hmAlpha))):5;
  document.documentElement.style.setProperty('--sr-hm-alpha',(raw/100).toFixed(2));
  document.body.classList.toggle('sr-hm-solid',!on);
  const slRow=document.getElementById('sr-hm-alpha-row');
  if(slRow){slRow.style.opacity=on?'1':'0.45';slRow.style.pointerEvents=on?'auto':'none';}
  const valEl=document.getElementById('sr-hm-alpha-val');
  if(valEl)valEl.textContent=raw+'%';
 };
 applyHmGlass();
 if(stPanel&&!document.getElementById('sr-hm-glass-card')){
  const c=el('div',stPanel);c.className='card';c.id='sr-hm-glass-card';
  const row=el('div',c);row.className='sw-row';row.style.border='0';row.style.padding='2px 0';
  const meta=el('div',row);meta.className='sw-meta';
  el('b',meta,L('شفافية خريطة النشاط اليومي','Heatmap Glass Transparency'));
  el('small',meta,L('شغّل الشفافية وعدّل درجتها، أو اقفلها عشان تبقى كارت عادي زي الباقي','Enable glass transparency and adjust opacity, or turn off for a normal card'));
  const lbl=el('label',row);lbl.className='sw-tgl';
  const inp=document.createElement('input');inp.type='checkbox';inp.checked=S.hmGlass!==false;
  inp.onchange=e=>{S.hmGlass=e.target.checked;save();applyHmGlass()};
  const sp=document.createElement('span');
  lbl.append(inp,sp);

  const slRow=el('div',c);slRow.id='sr-hm-alpha-row';
  slRow.style.cssText='display:flex;align-items:center;gap:12px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line,rgba(255,255,255,0.10));transition:opacity .2s;';
  const slLbl=el('span',slRow,L('درجة التعتيم','Opacity'));
  slLbl.style.cssText='font-size:12px;color:var(--mute);white-space:nowrap;';
  const sl=document.createElement('input');sl.type='range';sl.min='0';sl.max='100';sl.step='1';
  const curA=(typeof S.hmAlpha==='number'&&!isNaN(S.hmAlpha))?Math.max(0,Math.min(100,Math.round(S.hmAlpha))):5;
  sl.value=String(curA);
  sl.style.cssText='flex:1;accent-color:var(--lamp,#f59e0b);cursor:pointer;';
  const val=el('b',slRow,curA+'%');val.id='sr-hm-alpha-val';
  val.style.cssText='font-size:12px;min-width:36px;text-align:center;font-variant-numeric:tabular-nums;';
  sl.oninput=()=>{S.hmAlpha=+sl.value;applyHmGlass();};
  sl.onchange=()=>{S.hmAlpha=+sl.value;save();applyHmGlass();};
  slRow.append(sl,val);
  applyHmGlass();
 }
})();
