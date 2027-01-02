/* ============================================================
   Study Room v12.19 — Multi-Mode Timer (Study/Play/Deen/Hobby),
   Flexible Play Credit Bank, Revamped Rest Hub & Heatmap.
   ============================================================ */
(()=>{
 if(typeof $==='undefined'||typeof el==='undefined'||typeof S==='undefined')return;
 const isAr=()=>S.uiLang==='ar';
 const L=(ar,en)=>isAr()?ar:en;

 const MODES=[
  {k:'study',ico:'📚',ar:'مذاكرة',en:'Study'},
  {k:'play',ico:'🎮',ar:'لعب / راحة',en:'Play'},
  {k:'deen',ico:'🕌',ar:'دين',en:'Deen'},
  {k:'hobby',ico:'✨',ar:'هواية',en:'Hobby'}
 ];
 const MODE_ACTS={
  deen:[
   {id:'قرآن / ورد',ico:'📖',ar:'قرآن / ورد',en:'Quran'},
   {id:'بودكاست ديني',ico:'🎧',ar:'بودكاست ديني',en:'Podcast'},
   {id:'كتاب ديني',ico:'📕',ar:'كتاب ديني',en:'Islamic Book'},
   {id:'أذكار',ico:'🤲',ar:'أذكار',en:'Adhkar'},
   {id:'صلاة',ico:'🕌',ar:'صلاة',en:'Prayer'}
  ],
  play:[
   {id:'ألعاب',ico:'🎮',ar:'ألعاب',en:'Gaming'},
   {id:'مشاهدة',ico:'📺',ar:'مشاهدة',en:'Watching'},
   {id:'راحة',ico:'☕',ar:'راحة',en:'Break'},
   {id:'مشي / خروج',ico:'🚶',ar:'مشي / خروج',en:'Walk'},
   {id:'تصفح',ico:'📱',ar:'تصفح',en:'Browse'}
  ],
  hobby:[
   {id:'قراءة',ico:'📚',ar:'قراءة',en:'Reading'},
   {id:'كتابة',ico:'✍️',ar:'كتابة',en:'Writing'},
   {id:'رسم / تصميم',ico:'🎨',ar:'رسم / تصميم',en:'Design'},
   {id:'برمجة',ico:'💻',ar:'برمجة',en:'Coding'},
   {id:'فرجة / وثائقي',ico:'🎬',ar:'فرجة / وثائقي',en:'Documentary'}
  ]
 };
 window.srModeActs=MODE_ACTS;
 const ensure=()=>{
  if(!S.activeMode)S.activeMode='study';
  if(!S.activities||typeof S.activities!=='object')S.activities={play:{Gaming:0},deen:{Quran:0},hobby:{Reading:0}};
  ['play','deen','hobby'].forEach(k=>{if(!S.activities[k]||typeof S.activities[k]!=='object')S.activities[k]={}});
  if(!S.activeActs||typeof S.activeActs!=='object')S.activeActs={play:'Gaming',deen:'Quran',hobby:'Reading'};
  if(!S.actLog||typeof S.actLog!=='object')S.actLog={};
  if(!S.playCfg||typeof S.playCfg!=='object')S.playCfg={studyBlock:60,rewardMin:15,difficulty:'normal',strict:false,shareBoard:true,heatColors:'green'};
  if(!S.playCfg.heatV2){S.playCfg.heatColors='theme';S.playCfg.heatV2=1}
  if(S.featHeatmap===undefined)S.featHeatmap=true;
 };
 ensure();document.body.dataset.modeCat=S.activeMode||'study';

 const DIFF_MULT={easy:0.75,normal:1.0,hard:1.25};
 const fmtHrs=m=>{const h=(+m||0)/60;return h>=10?Math.round(h)+'h':h.toFixed(1)+'h'};
 const totalCatMin=cat=>{
  if(cat==='study'){
   return (S.sub&&typeof S.sub==='object')?Object.values(S.sub).reduce((a,v)=>a+(+v||0),0):0;
  }
  const obj=S.activities[cat]||{};
  return Object.values(obj).reduce((a,v)=>a+(+v||0),0);
 };
 const calcBank=()=>{
  ensure();
  const cfg=S.playCfg;
  const studyMin=totalCatMin('study');
  const ratio=(+cfg.rewardMin||15)/Math.max(10,+cfg.studyBlock||60);
  const mult=DIFF_MULT[cfg.difficulty]||1;
  const earned=Math.round(studyMin*ratio*mult);
  const used=Math.round(totalCatMin('play'));
  const left=earned-used;
  return{studyMin,earned,used,left,ratio,mult};
 };

 const logActivity=(cat,name,mins)=>{
  ensure();
  const m=Math.max(1,Math.round(+mins||0));
  const nm=(name||'').trim()||(cat==='play'?'Gaming':cat==='deen'?'Quran':'Reading');
  if(cat==='play'&&S.playCfg.strict&&calcBank().left<=0){
   alert(L('رصيد اللعب خلص! ذاكر شوية كمان عشان تزود رصيدك أو اقفل الوضع الصارم.','No play credit left! Study a bit more or turn off strict mode.'));
   return false;
  }
  S.activities[cat][nm]=(+S.activities[cat][nm]||0)+m;
  S.activeActs[cat]=nm;
  const d=day();
  if(!S.actLog[d])S.actLog[d]={play:0,deen:0,hobby:0};
  S.actLog[d][cat]=(+S.actLog[d][cat]||0)+m;
  save();
  window.dispatchEvent(new CustomEvent('sr-mode-change',{detail:S.activeMode}));
  renderRestHub();
  refreshAllHeatmaps();
  renderModeProgress();
  return true;
 };
 window.srLogActivity=logActivity;

 const renderModeProgress=()=>{
  const prog=document.querySelector('section[data-n="Progress"]');
  if(!prog)return;
  ensure();
  let card=document.getElementById('sr-mode-progress');
  if(!card){
   card=document.createElement('div');
   card.id='sr-mode-progress';
   card.className='card';
   card.style.marginTop='14px';
   prog.appendChild(card);
  }
  card.textContent='';
  el('h3',card,L('إحصائيات الأوضاع (دين · هواية · لعب)','Mode Breakdown (Deen · Hobby · Play)'));
  const grid=el('div',card);
  grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-top:8px;';
  [['deen','🕌',L('دين','Deen')],['hobby','✨',L('هواية','Hobby')],['play','🎮',L('لعب / راحة','Play')]].forEach(([cat,ico,title])=>{
   const box=el('div',grid);
   box.style.cssText='padding:12px;border-radius:12px;background:rgba(127,127,127,0.08);border:1px solid var(--line,rgba(255,255,255,0.10));display:flex;flex-direction:column;gap:6px;';
   const tot=totalCatMin(cat);
   const hd=el('div',box);
   hd.style.cssText='display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:13px;';
   el('span',hd,`${ico} ${title}`);
   el('span',hd,tot>=60?fmtHrs(tot):`${Math.round(tot)}m`).style.color='var(--lamp,#f59e0b)';
   const acts=S.activities[cat]||{};
   const entries=Object.entries(acts).filter(([,v])=>+v>0).sort((a,b)=>b[1]-a[1]);
   if(!entries.length){
    el('small',box,L('لسه مفيش وقت متسجل — اختار الوضع ده وشغّل التايمر','No time logged yet — pick this mode and start timer')).style.color='var(--mute)';
   }else{
    entries.slice(0,6).forEach(([nm,m])=>{
     const r=el('div',box);
     r.style.cssText='display:flex;justify-content:space-between;font-size:12px;color:var(--ink);opacity:0.9;';
     el('span',r,nm);
     el('span',r,m>=60?fmtHrs(m):`${Math.round(m)}m`).style.fontVariantNumeric='tabular-nums';
    });
   }
  });
 };
 window.srRenderModeProgress=renderModeProgress;
 setTimeout(renderModeProgress,200);
 window.addEventListener('sr-mode-change',()=>renderModeProgress());

 const setMode=m=>{
  ensure();
  if(!MODES.some(x=>x.k===m))return;
  S.activeMode=m;document.body.dataset.modeCat=m;
  save();
  window.dispatchEvent(new CustomEvent('sr-mode-change',{detail:m}));
  syncModePills();
 };

 const modePills=[];
 const syncModePills=()=>{
  ensure();
  modePills.forEach(p=>{
   p.querySelectorAll('button').forEach(b=>{
    b.classList.toggle('on',b.dataset.m===S.activeMode);
    const meta=MODES.find(x=>x.k===b.dataset.m);
    if(meta)b.textContent=`${meta.ico} ${isAr()?meta.ar:meta.en}`;
   });
  });
 };
 const createModePill=()=>{
  const wrap=document.createElement('div');
  wrap.className='sr-mode-pill';
  MODES.forEach(m=>{
   const b=el('button',wrap,`${m.ico} ${isAr()?m.ar:m.en}`);
   b.type='button';b.dataset.m=m.k;
   b.onclick=()=>setMode(m.k);
  });
  modePills.push(wrap);
  syncModePills();
  return wrap;
 };

 // Auto-switch between Study & Play when Pomodoro enters/leaves break
 let lastBrk=null;
 setInterval(()=>{
  if(typeof brk==='undefined')return;
  if(lastBrk===null){lastBrk=!!brk;return}
  if(!!brk!==lastBrk){
   lastBrk=!!brk;
   if(brk&&S.activeMode==='study')setMode('play');
   else if(!brk&&S.activeMode==='play')setMode('study');
  }
 },800);

 /* ---- Contribution Heatmap (Week / Month / Year + Mode Filter) ---- */
 const hmInstances=[];
 const getDayVal=(d,cat)=>{
  const st=+(S.log&&S.log[d])||0;
  const al=(S.actLog&&S.actLog[d])||{};
  if(cat==='study')return st;
  if(cat==='play')return +al.play||0;
  if(cat==='deen')return +al.deen||0;
  if(cat==='hobby')return +al.hobby||0;
  return st+(+al.play||0)+(+al.deen||0)+(+al.hobby||0);
 };
 const levelFor=m=>{
  if(!m||m<=0)return 0;
  if(m<30)return 1;
  if(m<60)return 2;
  if(m<120)return 3;
  return 4;
 };

 const renderHeatmapInto=(host,state)=>{
  if(!host)return;
  ensure();
  host.textContent='';
  const card=el('div',host);
  card.className='sr-hm-card'+(S.playCfg.heatColors==='theme'?' pal-theme':'');

  const head=el('div',card);head.className='sr-hm-head';
  el('div',head,L('خريطة النشاط اليومي','Activity Heatmap')).className='sr-hm-title';

  const ctrls=el('div',head);ctrls.className='sr-hm-controls';
  // Timeframe toggle
  const tfSeg=el('div',ctrls);tfSeg.className='sr-hm-seg';
  [['week',L('أسبوع','7d')],['month',L('شهر','30d')],['year',L('سنة','1y')]].forEach(([k,lbl])=>{
   const b=el('button',tfSeg,lbl);b.type='button';b.className=state.range===k?'on':'';
   b.onclick=()=>{state.range=k;renderHeatmapInto(host,state)};
  });
  // Category filter
  const catSeg=el('div',ctrls);catSeg.className='sr-hm-seg';
  [['all',L('الكل','All')],['study',L('مذاكرة','Study')],['play',L('لعب','Play')],['deen',L('دين','Deen')],['hobby',L('هواية','Hobby')]].forEach(([k,lbl])=>{
   const b=el('button',catSeg,lbl);b.type='button';b.className=state.cat===k?'on':'';
   b.onclick=()=>{state.cat=k;renderHeatmapInto(host,state)};
  });
  // Palette toggle (GitHub green vs Theme)
  const pal=el('button',ctrls,S.playCfg.heatColors==='theme'?L('ثيم','Theme'):L('أخضر','Green'));
  pal.type='button';pal.className='sr-hm-pal-btn';
  pal.title=L('تبديل ألوان المربعات','Toggle heatmap colors');
  pal.onclick=()=>{S.playCfg.heatColors=S.playCfg.heatColors==='theme'?'green':'theme';save();refreshAllHeatmaps()};

  const scroll=el('div',card);scroll.className='sr-hm-scroll';
  const grid=el('div',scroll);grid.className='sr-hm-grid'+(state.range==='month'?' month':state.range==='week'?' week':'');

  const count=state.range==='week'?7:(state.range==='month'?30:364);
  let totalMin=0,activeDays=0;
  for(let i=count-1;i>=0;i--){
   const d=day(-i);
   const m=Math.round(getDayVal(d,state.cat));
   totalMin+=m;
   if(m>0)activeDays++;
   const c=el('div',grid);
   c.className='sr-hm-cell';
   c.dataset.lv=String(levelFor(m));
   c.title=`${d}: ${m}m`;
   if(state.range==='month')c.textContent=d.slice(8);
   if(state.range==='week'){
    const dt=new Date(d+'T12:00');
    el('span',c,dt.toLocaleDateString(isAr()?'ar-EG':'en-US',{weekday:'short'}));
    el('b',c,m>0?`${m}m`:'-').style.fontSize='10.5px';
   }
  }

  const foot=el('div',card);foot.className='sr-hm-foot';
  el('span',foot,L(`${activeDays} يوم نشط · الإجمالي ${fmtHrs(totalMin)}`,`${activeDays} active days · Total ${fmtHrs(totalMin)}`));
  const lg=el('div',foot);lg.className='sr-hm-legend';
  el('span',lg,L('أقل','Less')).style.marginInlineEnd='3px';
  [0,1,2,3,4].forEach(lv=>{
   const ic=el('i',lg);
   if(lv===0)ic.style.background='var(--hm-0,rgba(127,127,127,0.2))';
   else ic.style.background=`var(--hm-${lv},${['','#0e4429','#006d32','#26a641','#39d353'][lv]})`;
  });
  el('span',lg,L('أكثر','More')).style.marginInlineStart='3px';
 };

 const mountHeatmap=(host,range='year',cat='all')=>{
  if(!host)return;
  const st={range,cat};
  hmInstances.push({host,st});
  renderHeatmapInto(host,st);
 };
 const refreshAllHeatmaps=()=>{
  hmInstances.forEach(({host,st})=>{
   if(document.body.contains(host))renderHeatmapInto(host,st);
  });
 };

 /* ---- Revamped Rest Hub (Play Credit Bank + Play / Deen / Hobby Cards) ---- */
 let restRoot=null;
 const renderRestHub=()=>{
  const sec=document.querySelector('section[data-n="Rest"]');
  if(!sec)return;
  if(!restRoot){
   restRoot=el('div');restRoot.id='sr-modes-hub';
   sec.prepend(restRoot);
  }
  ensure();
  restRoot.textContent='';
  const bk=calcBank();

  // Play Credit Bank Hero
  const hero=el('div',restRoot);hero.className='sr-bank-hero';
  const top=el('div',hero);top.className='sr-bank-top';
  el('b',top,L('بنك رصيد اللعب والراحة','Play & Rest Credit Bank')).style.fontSize='15px';
  const tgl=createModePill();
  top.appendChild(tgl);

  const nums=el('div',hero);nums.className='sr-bank-nums';
  const mk=(lbl,val)=>{const c=el('div',nums);c.className='sr-bank-stat';el('small',c,lbl);el('b',c,val)};
  mk(L('مكتسب من المذاكرة','Earned'),`${bk.earned}m`);
  mk(L('مستخدم في اللعب','Used'),`${bk.used}m`);
  mk(L('المتبقي الآن','Remaining'),`${bk.left>=0?'+':''}${bk.left}m`);

  const bar=el('div',hero);bar.className='sr-bank-bar';
  const pct=bk.earned>0?Math.min(100,Math.round(Math.max(0,bk.used)/bk.earned*100)):0;
  el('i',bar).style.width=pct+'%';

  const cfgRow=el('div',hero);cfgRow.className='sr-bank-cfg';
  el('span',cfgRow,L('المعادلة:','Ratio:'));
  const sel=el('select',cfgRow);
  [[60,10,L('60 د مذاكرة ← 10 د لعب','60m study → 10m play')],[60,15,L('60 د مذاكرة ← 15 د لعب (عادل)','60m study → 15m play (Fair)')],[90,20,L('90 د مذاكرة ← 20 د لعب','90m study → 20m play')],[90,30,L('90 د مذاكرة ← 30 د لعب','90m study → 30m play')]].forEach(([sb,rw,lbl])=>{
   const o=el('option',sel,lbl);o.value=`${sb}:${rw}`;
   if(S.playCfg.studyBlock===sb&&S.playCfg.rewardMin===rw)o.selected=true;
  });
  sel.onchange=()=>{const [sb,rw]=sel.value.split(':').map(Number);S.playCfg.studyBlock=sb;S.playCfg.rewardMin=rw;save();renderRestHub()};

  const dSel=el('select',cfgRow);
  [['easy',L('سهل (×0.75)','Easy (×0.75)')],['normal',L('عادي (×1.0)','Normal (×1.0)')],['hard',L('صعب (×1.25)','Hard (×1.25)')]].forEach(([k,lbl])=>{
   const o=el('option',dSel,lbl);o.value=k;if(S.playCfg.difficulty===k)o.selected=true;
  });
  dSel.onchange=()=>{S.playCfg.difficulty=dSel.value;save();renderRestHub()};

  const stBtn=el('button',cfgRow,S.playCfg.strict?L('وضع صارم: شغال','Strict: ON'):L('وضع حر: شغال','Free mode: ON'));
  stBtn.type='button';
  stBtn.onclick=()=>{S.playCfg.strict=!S.playCfg.strict;save();renderRestHub()};

  const shBtn=el('button',cfgRow,S.playCfg.shareBoard?L('مشاركة في الترتيب: ظاهر','Board: Public'):L('مشاركة في الترتيب: مخفي','Board: Private'));
  shBtn.type='button';
  shBtn.onclick=()=>{S.playCfg.shareBoard=!S.playCfg.shareBoard;save();renderRestHub()};

  // Category Cards (Play / Deen / Hobby)
  const grid=el('div',restRoot);grid.className='sr-cats-grid';
  [
   {k:'play',t:L('🎮 الألعاب والراحة','🎮 Games & Play'),ph:L('اسم اللعبة (مثال: FIFA)...','Game name (e.g. FIFA)...')},
   {k:'deen',t:L('🕌 الدين والعلم الشرعي','🕌 Deen & Faith'),ph:L('نشاط (قرآن، فقه، درس)...','Activity (Quran, lecture)...')},
   {k:'hobby',t:L('✨ الهوايات والقراءة','✨ Hobbies & Reading'),ph:L('هواية (رواية، رسم)...','Hobby (reading, art)...')}
  ].forEach(c=>{
   const card=el('div',grid);card.className='sr-cat-card';card.dataset.cat=c.k;
   const hd=el('div',card);hd.className='sr-cat-hd';
   el('b',hd,c.t);
   el('span',hd,fmtHrs(totalCatMin(c.k)));

   const form=el('form',card);form.className='sr-act-form';
   const inp=el('input',form);inp.type='text';inp.placeholder=c.ph;
   el('button',form,L('+ أضف','+ Add'));
   form.onsubmit=e=>{
    e.preventDefault();
    const nm=inp.value.trim();if(!nm)return;
    S.activities[c.k][nm]=S.activities[c.k][nm]||0;
    S.activeActs[c.k]=nm;save();inp.value='';renderRestHub();
   };

   const list=el('div',card);list.className='sr-act-list';
   Object.entries(S.activities[c.k]||{}).forEach(([nm,m])=>{
    const row=el('div',list);row.className='sr-act-row';
    el('span',row,nm).className='nm';
    el('span',row,fmtHrs(m)).className='hrs';
    const b15=el('button',row,'+15m');b15.type='button';b15.onclick=()=>logActivity(c.k,nm,15);
    const b30=el('button',row,'+30m');b30.type='button';b30.onclick=()=>logActivity(c.k,nm,30);
    const bUse=el('button',row,L('ابدأ','Use'));bUse.type='button';
    bUse.onclick=()=>{S.activeActs[c.k]=nm;setMode(c.k);save();if(typeof closePage==='function')closePage()};
   });
  });
 };

 // Expose public API
 window.srModes={setMode,createModePill,mountHeatmap,refreshAllHeatmaps,calcBank,logActivity,renderRestHub,totalCatMin};

 // Mount Heatmap in Progress page too
 const progSec=document.querySelector('section[data-n="Progress"]');
 if(progSec){
  const phm=el('div');phm.id='sr-prog-heatmap';phm.style.marginTop='14px';
  progSec.appendChild(phm);
  mountHeatmap(phm,'year','all');
 }

 // Mount Mode Toggle pill on main classic clock header too
 const clkEl=$('#clock');
 if(clkEl){
  const topPill=createModePill();
  topPill.style.marginBottom='10px';
  clkEl.prepend(topPill);
 }

 renderRestHub();
 after('openPage',n=>{
  if(n==='Rest')renderRestHub();
  if(n==='Progress')refreshAllHeatmaps();
 });
 after('stats',()=>{refreshAllHeatmaps();renderRestHub()});
 window.addEventListener('sr-mode-change',syncModePills);
 document.addEventListener('click',e=>{
  if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(()=>{syncModePills();renderRestHub();refreshAllHeatmaps()},80);
 });
})();
