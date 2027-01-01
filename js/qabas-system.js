/* ============================================================
   Study Room · Study Room v13.0 — Integrated XP/Ranks Engine & Command Palette
   Connects Study, Deen, Hobby, Tasks & Streak into a live
   7-rank mastery system with instant Ctrl+K / ⌘K launcher.
   ============================================================ */
(()=>{
 if(typeof $==='undefined'||typeof el==='undefined'||typeof S==='undefined')return;
 const isAr=()=>S.uiLang==='ar';
 const L=(ar,en)=>isAr()?ar:en;

 const RANKS=[
  {lv:1,xp:0,ar:'شرارة البداية',en:'Spark'},
  {lv:2,xp:1000,ar:'طالب مثابر',en:'Seeker'},
  {lv:3,xp:3500,ar:'مُجتهد',en:'Scholar'},
  {lv:4,xp:8000,ar:'مُتقِن',en:'Adept'},
  {lv:5,xp:16000,ar:'مُلهِم',en:'Sage'},
  {lv:6,xp:30000,ar:'حكيم',en:'Luminary'},
  {lv:7,xp:55000,ar:'Study Room',en:'Study Room Master'}
 ];

 const calcXP=()=>{
  const studyMin=(S.sub&&typeof S.sub==='object')?Object.values(S.sub).reduce((a,v)=>a+(+v||0),0):0;
  const acts=(S.activities&&typeof S.activities==='object')?S.activities:{};
  const sumObj=o=>o&&typeof o==='object'?Object.values(o).reduce((a,v)=>a+(+v||0),0):0;
  const deenMin=sumObj(acts.deen);
  const hobbyMin=sumObj(acts.hobby);
  const doneTasks=(Array.isArray(S.tasks)?S.tasks:[]).filter(t=>t&&t.d).length;
  const stk=typeof streak==='function'?streak(S.log):0;

  const xpStudy=Math.round(studyMin*10);
  const xpDeen=Math.round(deenMin*8);
  const xpHobby=Math.round(hobbyMin*4);
  const xpTasks=doneTasks*25;
  const xpStreak=stk*50;
  const total=xpStudy+xpDeen+xpHobby+xpTasks+xpStreak;

  let cur=RANKS[0],next=RANKS[1];
  for(let i=0;i<RANKS.length;i++){
   if(total>=RANKS[i].xp){cur=RANKS[i];next=RANKS[i+1]||null}
  }
  const pct=next?Math.min(100,Math.round((total-cur.xp)/(next.xp-cur.xp)*100)):100;
  return{total,cur,next,pct,xpStudy,xpDeen,xpHobby,xpTasks,xpStreak};
 };

 // Floating status pill (bottom-start)
 const pill=el('button',document.body);
 pill.id='qbs-pill';pill.type='button';
 pill.title=L('افتح لوحة أوامر Study Room (Ctrl+K)','Open Study Room Command Palette (Ctrl+K)');
 const renderPill=()=>{
  const d=calcXP();
  pill.innerHTML=`<img src="icon.svg" alt="Study Room"><span>${L(d.cur.ar,d.cur.en)}</span><span class="qbs-lv">Lv.${d.cur.lv}</span><kbd>Ctrl+K</kbd>`;
 };

 // Progress Rank Card
 let rankCard=null;
 const renderRankCard=()=>{
  const sec=document.querySelector('section[data-n="Progress"]');
  if(!sec)return;
  if(!rankCard){rankCard=el('div');rankCard.id='qbs-rank-card';sec.prepend(rankCard)}
  const d=calcXP();
  rankCard.textContent='';
  const top=el('div',rankCard);top.className='qbs-rk-top';
  const ti=el('div',top);ti.className='qbs-rk-title';
  const im=el('img',ti);im.src='icon.svg';im.alt='Study Room';
  const tx=el('div',ti);
  el('b',tx,L(`Study Room · المستوى ${d.cur.lv} — ${d.cur.ar}`,`Study Room · Level ${d.cur.lv} — ${d.cur.en}`));
  el('small',tx,d.next?L(`باقي ${d.next.xp-d.total} XP لـ «${d.next.ar}»`,`${d.next.xp-d.total} XP to ${d.next.en}`):L('وصلت لأعلى رتبة في Study Room!','Max Study Room rank achieved!'));
  el('div',top,`${d.total.toLocaleString()} XP`).className='qbs-rk-xp';

  const bar=el('div',rankCard);bar.className='qbs-rk-bar';
  el('i',bar).style.width=d.pct+'%';

  const grid=el('div',rankCard);grid.className='qbs-rk-grid';
  const chip=(lbl,val)=>{const c=el('div',grid);c.className='qbs-rk-chip';el('small',c,lbl);el('b',c,`+${val}`)};
  chip(L('مذاكرة','Study'),d.xpStudy.toLocaleString());
  chip(L('دين','Deen'),d.xpDeen.toLocaleString());
  chip(L('هوايات','Hobby'),d.xpHobby.toLocaleString());
  chip(L('مهام','Tasks'),d.xpTasks.toLocaleString());
  chip(L('استمرارية','Streak'),d.xpStreak.toLocaleString());
 };

 // Command Palette (Ctrl+K / ⌘K)
 let dlg=null,inp=null,listEl=null,selIdx=0,visible=[];
 const buildCommands=()=>{
  const go=n=>{if(n==='Timer'){if(typeof closePage==='function')closePage();document.body.classList.remove('menu')}else if(typeof openPage==='function')openPage(n)};
  const cmds=[
   {ico:'▶',ar:'تشغيل / إيقاف التايمر',en:'Start / Pause Timer',hint:'Space',run:()=>{const g=$('#go');if(g)g.click()}},
   {ico:'⏭',ar:'إنهاء المرحلة الحالية',en:'End Current Phase',hint:'',run:()=>{const s=$('#skip');if(s)s.click()}},
   {ico:'↺',ar:'إعادة ضبط التايمر',en:'Reset Timer',hint:'',run:()=>{const r=$('#reset');if(r)r.click()}},
   {ico:'📘',ar:'اختيار أو إضافة مادة',en:'Switch or Add Subject',hint:'S',run:()=>window.srOpenSubjectPicker&&window.srOpenSubjectPicker()},
   {ico:'🎭',ar:'تغيير الشخصية (الأفاتار)',en:'Change Avatar',hint:'A',run:()=>window.srOpenAvatarPicker&&window.srOpenAvatarPicker()},
   {ico:'🌗',ar:'تبديل الوضع الليلي / الفاتح',en:'Toggle Dark / Light Mode',hint:'D',run:()=>{
    const nxt=document.documentElement.dataset.mode==='light'?'dark':'light';
    S.mode=nxt;save();document.documentElement.dataset.mode=nxt;
   }},
   {ico:'📚',ar:'وضع المذاكرة',en:'Mode: Study',hint:'',run:()=>window.srModes&&window.srModes.setMode('study')},
   {ico:'🎮',ar:'وضع اللعب والراحة',en:'Mode: Play / Rest',hint:'',run:()=>window.srModes&&window.srModes.setMode('play')},
   {ico:'🕌',ar:'وضع الدين والعبادة',en:'Mode: Deen / Faith',hint:'',run:()=>window.srModes&&window.srModes.setMode('deen')},
   {ico:'✨',ar:'وضع الهواية والقراءة',en:'Mode: Hobby / Reading',hint:'',run:()=>window.srModes&&window.srModes.setMode('hobby')},
   {ico:'🏠',ar:'الانتقال: الرئيسية',en:'Go to: Timer / Home',hint:'',run:()=>go('Timer')},
   {ico:'✅',ar:'الانتقال: المهام',en:'Go to: Tasks',hint:'',run:()=>go('Tasks')},
      {ico:'☕',ar:'الانتقال: الراحة وبنك اللعب',en:'Go to: Rest & Play Bank',hint:'',run:()=>go('Rest')},
   {ico:'🎨',ar:'الانتقال: الثيمات والخلفيات',en:'Go to: Scenes & Layouts',hint:'',run:()=>go('Scenes')},
   {ico:'📊',ar:'الانتقال: التقدم والمستويات',en:'Go to: Progress & Ranks',hint:'',run:()=>go('Progress')},
   {ico:'🏆',ar:'الانتقال: الترتيب (الليدر بورد)',en:'Go to: Leaderboard',hint:'',run:()=>go('Leaderboard')},
   {ico:'⚙️',ar:'الانتقال: الإعدادات',en:'Go to: Settings',hint:'',run:()=>go('Settings')}
  ];
  [['modern','حديث (Modern)'],['v1','كلاسيكي (v1)'],['v3','استوديو (v3)'],['deck','لوحة القيادة (Deck)'],['cozy','كوزي هاب (Cozy)'],['luxe','لوكس (Luxe)'],['glass','زجاجي (Glass)'],['hud','HUD']].forEach(([id,lbl])=>{
   cmds.push({ico:'🧩',ar:`تصميم: ${lbl}`,en:`Layout: ${lbl}`,hint:'UI',run:()=>{S.ui=id;document.body.dataset.ui=id;save()}});
  });
  return cmds;
 };

 const renderList=()=>{
  if(!listEl)return;
  const q=(inp.value||'').trim().toLowerCase();
  const all=buildCommands();
  visible=q?all.filter(c=>`${c.ar} ${c.en}`.toLowerCase().includes(q)):all;
  if(selIdx>=visible.length)selIdx=0;
  listEl.textContent='';
  if(!visible.length){el('div',listEl,L('مفيش نتائج مطابقة','No matching commands')).className='qbs-cmd-empty';return}
  visible.forEach((c,i)=>{
   const b=el('button',listEl);b.type='button';b.className='qbs-cmd-item'+(i===selIdx?' sel':'');
   const l=el('span',b);l.className='l';el('span',l,c.ico);el('span',l,L(c.ar,c.en));
   el('span',b,c.hint||'').className='r';
   b.onclick=()=>{dlg.close();c.run()};
  });
 };

 const openPalette=()=>{
  if(!dlg){
   dlg=document.createElement('dialog');dlg.id='qbs-cmd';
   const top=el('div',dlg);top.className='qbs-cmd-top';
   const im=el('img',top);im.src='icon.svg';im.alt='Study Room';
   inp=el('input',top);inp.type='text';
   const esc=el('kbd',top,'ESC');esc.onclick=()=>dlg.close();
   listEl=el('div',dlg);listEl.className='qbs-cmd-list';
   inp.oninput=()=>{selIdx=0;renderList()};
   inp.onkeydown=e=>{
    if(e.key==='ArrowDown'){e.preventDefault();selIdx=Math.min(visible.length-1,selIdx+1);renderList()}
    else if(e.key==='ArrowUp'){e.preventDefault();selIdx=Math.max(0,selIdx-1);renderList()}
    else if(e.key==='Enter'&&visible[selIdx]){e.preventDefault();const c=visible[selIdx];dlg.close();c.run()}
   };
   dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
   document.body.appendChild(dlg);
  }
  inp.placeholder=L('اكتب أمر، مادة، أو تصميم...','Type a command, subject, or layout...');
  inp.value='';selIdx=0;renderList();
  if(!dlg.open)dlg.showModal();
  setTimeout(()=>inp.focus(),20);
 };

 pill.onclick=openPalette;
 window.qabas={calcXP,openPalette,renderAll:()=>{renderPill();renderRankCard()}};

 // Global keyboard shortcuts (Ctrl+K, S, A, D)
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette();return}
  if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.isContentEditable))return;
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(k==='s'&&window.srOpenSubjectPicker){e.preventDefault();window.srOpenSubjectPicker()}
  else if(k==='a'&&window.srOpenAvatarPicker){e.preventDefault();window.srOpenAvatarPicker()}
  else if(k==='d'){
   const nxt=document.documentElement.dataset.mode==='light'?'dark':'light';
   S.mode=nxt;save();document.documentElement.dataset.mode=nxt;
  }
 });

 
 // Add clean Command Palette row inside Settings (no floating corner pill)
 (()=>{
  const stSec=document.querySelector('section[data-n="Settings"]');
  if(!stSec||document.getElementById('sr-cmd-settings-card'))return;
  const c=el('div',stSec);c.className='card';c.id='sr-cmd-settings-card';
  el('h3',c,L('لوحة الأوامر السريعة','Command Palette'));
  el('p',c,L('ابحث وانتقل لأي صفحة أو غيّر المادة أو التصميم فورًا باستخدام الاختصار Ctrl+K.','Jump to any page, switch subjects, or change layouts fast with Ctrl+K.'));
  const btn=el('button',c,L('فتح لوحة الأوامر (Ctrl+K)','Open Command Palette (Ctrl+K)'));btn.type='button';
  btn.onclick=openPalette;
 })();

 renderPill();renderRankCard();
 after('stats',()=>{renderPill();renderRankCard()});
 after('lists',()=>{renderPill();renderRankCard()});
 after('openPage',n=>{if(n==='Progress')renderRankCard()});
 window.addEventListener('sr-mode-change',()=>{renderPill();renderRankCard()});
 document.addEventListener('click',e=>{
  if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(()=>{renderPill();renderRankCard()},80);
 });
})();
