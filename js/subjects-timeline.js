/* v12.3 Step 1 (isolated):
   1. First-Class Subjects (cards, icons, colors, aliases, Arabic/English merge tool, quick-pick chips)
   2. 24-hour Sleep / Away Telemetry Timeline in Progress
   Does NOT modify Settings, Scenes, or any existing layout. */
(()=>{
 const isAr=()=>typeof S!=='undefined'&&S.uiLang==='ar';
 const L=(a,e)=>isAr()?a:e;
 const PALETTE=['#f59e0b','#14b8a6','#60a5fa','#a78bfa','#f472b6','#34d399','#fb7185','#facc15'];
 const ICONS=['📘','🧮','⚛️','📊','💻','🧠','🇬🇧','📝','🧪','🎯'];

 const normKey=s=>String(s||'').trim().toLowerCase().replace(/[\u064B-\u0652]/g,'').replace(/\s+/g,' ');
 function ensureSubjects(){
  S.subjects=Array.isArray(S.subjects)?S.subjects:[];
  S.sub=S.sub||{};
  Object.keys(S.sub).forEach((k,idx)=>{
   if(!k)return;
   const nk=normKey(k);
   if(!S.subjects.some(sub=>normKey(sub.name)===nk||(sub.aliases||[]).some(a=>normKey(a)===nk))){
    S.subjects.push({
     id:'sub_'+Math.random().toString(36).slice(2,9),
     name:k,aliases:[],
     color:PALETTE[(S.subjects.length+idx)%PALETTE.length],
     icon:ICONS[(S.subjects.length+idx)%ICONS.length]
    });
   }
  });
  if(!S.subjects.length){
   S.subjects.push({id:'sub_general',name:'General',aliases:['عام','عامة'],color:'#f59e0b',icon:'📘'});
  }
 }
 function resolveSubject(raw){
  ensureSubjects();
  const q=String(raw||'').trim();
  if(!q)return S.subjects[0]?.name||'General';
  const nk=normKey(q);
  const hit=S.subjects.find(sub=>normKey(sub.name)===nk||(sub.aliases||[]).some(a=>normKey(a)===nk));
  return hit?hit.name:q;
 }
 window.srResolveSubject=resolveSubject;

 function syncSubjectDatalist(){
  const dl=document.getElementById('subs');
  if(!dl)return;
  ensureSubjects();
  dl.textContent='';
  S.subjects.forEach(sub=>{el('option',dl).value=sub.name});
 }

 const subjInput=document.querySelector('input[aria-label="Subject"]');
 window.srSelectSubject=name=>{S.cur=name;if(subjInput)subjInput.value=name;save();renderSubjectChips();renderSubjectsCard();window.dispatchEvent(new Event('sr-subject-change'));stats()};
 if(subjInput){
  subjInput.onchange=()=>{
   const resolved=resolveSubject(subjInput.value);
   subjInput.value=resolved;
   S.cur=resolved;
   ensureSubjects();
   save();syncSubjectDatalist();renderSubjectChips();renderSubjectsCard();
  };
 }

 let chipsWrap=null;
 function renderSubjectChips(){
  if(!subjInput)return;
  if(!chipsWrap){
   chipsWrap=document.createElement('div');
   chipsWrap.className='sr-subj-chips';
   subjInput.after(chipsWrap);
  }
  ensureSubjects();
  chipsWrap.textContent='';
  const mode=S.activeMode||'study';
  if(mode!=='study'){
   const defs=(window.srModeActs&&window.srModeActs[mode])||[];
   S.activities=S.activities||{play:{},deen:{},hobby:{}};
   S.activities[mode]=S.activities[mode]||{};
   S.activeActs=S.activeActs||{play:'ألعاب',deen:'قرآن / ورد',hobby:'قراءة'};
   const seen=new Set();
   const list=[];
   defs.forEach(d=>{seen.add(d.id);list.push({name:d.id,lbl:isAr()?d.ar:d.en,ico:d.ico})});
   Object.keys(S.activities[mode]).forEach(k=>{if(k&&!seen.has(k)){seen.add(k);list.push({name:k,lbl:k,ico:mode==='deen'?'🕌':mode==='hobby'?'✨':'🎮'})}});
   const curAct=S.activeActs[mode]||(list[0]?.name||'');
   if(!S.activeActs[mode]&&curAct)S.activeActs[mode]=curAct;
   list.slice(0,8).forEach(item=>{
    const b=el('button',chipsWrap,`${item.ico} ${item.lbl}`);
    b.type='button';
    b.className=item.name===curAct?'on':'';
    b.onclick=()=>{
     S.activeActs[mode]=item.name;
     save();renderSubjectChips();
     if(typeof window.srRenderModeProgress==='function')window.srRenderModeProgress();
    };
   });
   return;
  }
  const curNorm=normKey(S.cur||'General');
  S.subjects.slice(0,8).forEach(sub=>{
   const b=el('button',chipsWrap,`${sub.icon||'📘'} ${sub.name}`);
   b.type='button';
   b.style.setProperty('--sc',sub.color||'#f59e0b');
   b.className=normKey(sub.name)===curNorm?'on':'';
   b.onclick=()=>{
    S.cur=sub.name;subjInput.value=sub.name;
    save();renderSubjectChips();renderSubjectsCard();
   };
  });
 }
 window.addEventListener('sr-mode-change',()=>{renderSubjectChips()});

 const progSec=document.querySelector('section[data-n="Progress"]');
 let subjWrap=null, subjPanel='';
 function mergeSubjects(fromName,toName){
  if(!fromName||!toName||fromName===toName)return;
  ensureSubjects();
  const srcObj=S.subjects.find(x=>x.name===fromName);
  const dstObj=S.subjects.find(x=>x.name===toName);
  if(!dstObj)return;
  const moved=+(S.sub[fromName]||0);
  if(moved>0){S.sub[toName]=(+(S.sub[toName]||0))+moved;delete S.sub[fromName]}
  const aliases=new Set([...(dstObj.aliases||[]),fromName,...(srcObj?.aliases||[])].filter(a=>a&&normKey(a)!==normKey(toName)));
  dstObj.aliases=[...aliases];
  if(Array.isArray(S.sessions))S.sessions.forEach(s=>{if(s&&s.s===fromName)s.s=toName});
  if(Array.isArray(S.telemetry))S.telemetry.forEach(t=>{if(t&&t.s===fromName)t.s=toName});
  (S.revs||[]).forEach(r=>{if(r&&r.s===fromName)r.s=toName});
  if(S.subGoals&&S.subGoals[fromName]){S.subGoals[toName]=(+S.subGoals[toName]||0)+(+S.subGoals[fromName]);delete S.subGoals[fromName]}
  if(S.cur===fromName){S.cur=toName;if(subjInput)subjInput.value=toName}
  S.subjects=S.subjects.filter(x=>x.name!==fromName);
  save();stats();
  syncSubjectDatalist();renderSubjectChips();renderSubjectsCard();renderTimeline();
  if(typeof srToast==='function')srToast(L(`✅ تم دمج «${fromName}» داخل «${toName}»`,`✅ Merged "${fromName}" into "${toName}"`));
 }

 function renderSubjectsCard(){
  if(!progSec)return;
  ensureSubjects();
  if(!subjWrap){
   subjWrap=document.createElement('div');
   subjWrap.className='sr-subj-wrap';
   const extra=document.getElementById('extra');
   if(extra)extra.replaceWith(subjWrap);
   else progSec.append(subjWrap);
  }
  subjWrap.dir=isAr()?'rtl':'ltr';
  subjWrap.textContent='';

  const head=el('div',subjWrap);head.className='sr-subj-head';
  el('b',head,L(`📚 المواد الدراسية (${S.subjects.length})`,`📚 Subjects (${S.subjects.length})`));
  const acts=el('div',head);acts.className='sr-subj-actions';
  const bAdd=el('button',acts,L('+ مادة جديدة','+ New'));bAdd.type='button';
  bAdd.onclick=()=>{subjPanel=subjPanel==='add'?'':'add';renderSubjectsCard()};
  if(S.subjects.length>1){
   const bMrg=el('button',acts,L('🔀 دمج مادتين','🔀 Merge'));bMrg.type='button';
   bMrg.onclick=()=>{subjPanel=subjPanel==='merge'?'':'merge';renderSubjectsCard()};
  }

  if(subjPanel==='add'){
   const f=el('div',subjWrap);f.className='sr-subj-form';
   el('b',f,L('إضافة مادة جديدة','Add new subject'));
   const r1=el('div',f);r1.className='row';
   const nm=el('input',r1);nm.className='grow';nm.placeholder=L('اسم المادة (مثال: Physics)','Subject name (e.g. Physics)');
   const al=el('input',r1);al.className='grow';al.placeholder=L('أسماء بديلة بفاصلة (فيزياء, فيزيا)','Aliases (comma separated)');
   let pickIcon=ICONS[0],pickColor=PALETTE[0];
   const r2=el('div',f);r2.className='row';
   const icSel=el('select',r2);ICONS.forEach(ic=>{const o=el('option',icSel,ic);o.value=ic});icSel.onchange=()=>{pickIcon=icSel.value};
   const sw=el('div',r2);sw.className='sr-subj-swatches';
   PALETTE.forEach((col,i)=>{
    const sBtn=el('button',sw);sBtn.type='button';sBtn.style.background=col;sBtn.className=i===0?'on':'';
    sBtn.onclick=()=>{pickColor=col;sw.querySelectorAll('button').forEach(x=>x.classList.remove('on'));sBtn.classList.add('on')};
   });
   const r3=el('div',f);r3.className='row';
   const sv=el('button',r3,L('حفظ المادة','Save'));sv.type='button';
   sv.onclick=()=>{
    const name=nm.value.trim();if(!name)return;
    const aliases=al.value.split(',').map(x=>x.trim()).filter(Boolean);
    if(S.subjects.some(x=>normKey(x.name)===normKey(name))){
     if(typeof srToast==='function')srToast(L('المادة موجودة بالفعل','Subject already exists'));
     return;
    }
    S.subjects.push({id:'sub_'+Date.now().toString(36),name,aliases,color:pickColor,icon:pickIcon});
    S.sub[name]=S.sub[name]||0;
    subjPanel='';save();syncSubjectDatalist();renderSubjectChips();renderSubjectsCard();
   };
   const cn=el('button',r3,L('إلغاء','Cancel'));cn.type='button';cn.onclick=()=>{subjPanel='';renderSubjectsCard()};
  }else if(subjPanel==='merge'){
   const f=el('div',subjWrap);f.className='sr-subj-form';
   el('b',f,L('🔀 دمج مادتين (مثلاً عربي + إنجليزي بدون ضياع أي دقيقة)','🔀 Merge two subjects (keeps every minute)'));
   const r1=el('div',f);r1.className='row';
   const fromSel=el('select',r1),toSel=el('select',r1);
   S.subjects.forEach((s,i)=>{
    const o1=el('option',fromSel,`${s.icon||'📘'} ${s.name}`);o1.value=s.name;
    const o2=el('option',toSel,`${s.icon||'📘'} ${s.name}`);o2.value=s.name;
    if(i===1)toSel.value=s.name;
   });
   el('small',r1,'→').style.color='var(--mute)';
   const go=el('button',r1,L('دمج الآن','Merge Now'));go.type='button';
   go.onclick=()=>{mergeSubjects(fromSel.value,toSel.value);subjPanel='';renderSubjectsCard()};
   const cn=el('button',r1,L('إلغاء','Cancel'));cn.type='button';cn.onclick=()=>{subjPanel='';renderSubjectsCard()};
  }

  const totalMins=S.subjects.reduce((acc,s)=>acc+(+(S.sub[s.name]||0)),0);
  const sessCounts={};
  (S.sessions||[]).forEach(x=>{if(x&&x.s){const k=resolveSubject(x.s);sessCounts[k]=(sessCounts[k]||0)+1}});
  const curNorm=normKey(S.cur||'General');
  const grid=el('div',subjWrap);grid.className='sr-subj-grid';
  [...S.subjects].sort((a,b)=>(+(S.sub[b.name]||0))-(+(S.sub[a.name]||0))).forEach(sub=>{
   const mins=+(S.sub[sub.name]||0);
   const hrs=(mins/60).toFixed(mins>=600?0:1);
   const pct=totalMins>0?Math.round(mins/totalMins*100):0;
   const cnt=sessCounts[sub.name]||0;
   const c=el('div',grid);c.className='sr-subj-card'+(normKey(sub.name)===curNorm?' cur':'');
   c.style.setProperty('--sc',sub.color||'#f59e0b');
   const top=el('div',c);top.className='sr-subj-top';
   el('span',top,`${sub.icon||'📘'} ${sub.name}`).className='sr-subj-name';
   el('div',c,L(`${hrs} س`,`${hrs} h`)).className='sr-subj-hrs';
   const bar=el('div',c);bar.className='sr-subj-bar';
   el('i',bar).style.width=`${pct}%`;
   const meta=el('div',c);meta.className='sr-subj-meta';
   el('span',meta,L(`${cnt} جلسة`,`${cnt} sess`));
   el('span',meta,`${pct}%`);
   if((sub.aliases||[]).length){
    const alTxt=el('small',c,`${L('مرتبط بـ:','Aliases:')} ${sub.aliases.slice(0,3).join(', ')}`);
    alTxt.style.cssText='font-size:10.5px;color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
   }
   // weekly goal and due reviews live on the subject's own card
   const week=new Set([0,1,2,3,4,5,6].map(i=>day(-i)));
   const wkH=(S.sessions||[]).reduce((a,x)=>a+(x&&week.has(x.d)&&resolveSubject(x.s)===sub.name?+x.m||0:0),0)/60;
   const goalH=+(S.subGoals||{})[sub.name]||0;
   const due=(S.revs||[]).filter(r=>r.s&&resolveSubject(r.s)===sub.name&&r.due<=day()).length;
   const info=el('div',c);info.className='sr-subj-meta';
   el('span',info,goalH?L(`الأسبوع ${wkH.toFixed(1)} من ${goalH} س`,`Week ${wkH.toFixed(1)} of ${goalH} h`):L('من غير هدف','No goal'));
   el('span',info,L(`مراجعات مستحقة: ${due}`,`Due reviews: ${due}`));
   const gl=el('label',c);gl.className='sr-subj-meta';
   el('span',gl,L('هدف أسبوعي (ساعات)','Weekly goal (hours)'));
   const gi=el('input',gl);gi.type='number';gi.min='0';gi.max='100';gi.step='0.5';gi.value=goalH||'';gi.style.cssText='width:64px;padding:3px 6px';
   gi.onchange=()=>{const h=parseFloat(gi.value);S.subGoals=S.subGoals||{};if(h>0)S.subGoals[sub.name]=h;else delete S.subGoals[sub.name];save();renderSubjectsCard()};
   const btns=el('div',c);btns.className='sr-subj-btns';
   const act=el('button',btns,normKey(sub.name)===curNorm?L('✓ نشطة','✓ Active'):L('اختيار','Select'));
   act.type='button';
   act.onclick=()=>{S.cur=sub.name;if(subjInput)subjInput.value=sub.name;save();renderSubjectChips();renderSubjectsCard()};
  });
 }

 let tlCard=null, tlDate=day();
 function renderTimeline(){
  if(!progSec)return;
  if(!tlCard){
   tlCard=document.createElement('div');
   tlCard.className='sr-tl-card';tlCard.id='sr-timeline-card';
   if(subjWrap)subjWrap.before(tlCard);else progSec.append(tlCard);
  }
  tlCard.dir=isAr()?'rtl':'ltr';
  tlCard.textContent='';
  const head=el('div',tlCard);head.className='sr-tl-head';
  el('b',head,L('🕒 التايم لاين اليومي (تركيز / بالخارج / نوم التابة)','🕒 Daily Timeline (Focus / Away / Sleep gaps)'));
  const dIn=el('input',head);dIn.type='date';dIn.max=day();dIn.value=tlDate;
  dIn.onchange=()=>{if(dIn.value){tlDate=dIn.value;renderTimeline()}};

  const dayStart=new Date(tlDate+'T00:00:00').getTime(),dayEnd=dayStart+86400000;
  const segs=(S.telemetry||[]).filter(x=>x&&x.e>dayStart&&x.t<dayEnd);
  const track=el('div',tlCard);track.className='sr-tl-track';
  const tip=el('div',tlCard,segs.length?L('مرّر على أي شريط عشان تشوف الوقت والتفاصيل.','Hover any segment to inspect window & details.'):L('لسه مفيش نشاط مسجّل في اليوم ده — هيبدأ يتسجّل تلقائي مع التايمر أو وضع الخروج.','No windows recorded for this day yet — tracks automatically with timer & away mode.'));
  tip.className='sr-tl-tip';

  let totActive=0,totAway=0,totGap=0;
  segs.forEach(s=>{
   const a=Math.max(dayStart,s.t),b=Math.min(dayEnd,s.e);
   const durM=Math.max(1,Math.round((b-a)/60000));
   if(s.k==='active')totActive+=durM;else if(s.k==='away')totAway+=durM;else totGap+=durM;
   const seg=el('div',track);seg.className=`sr-tl-seg ${s.k}`;
   seg.style.left=(((a-dayStart)/86400000)*100).toFixed(2)+'%';
   seg.style.width=Math.max(0.45,((b-a)/86400000)*100).toFixed(2)+'%';
   const fmtT=ts=>new Date(ts).toLocaleTimeString(isAr()?'ar-EG':'en',{hour:'numeric',minute:'2-digit'});
   const label=s.k==='active'?L('تركيز','Focus'):s.k==='away'?L('مذاكرة بالخارج','Away study'):L('نوم / قفل التابة','Sleep / closed');
   const txt=`${label} · ${fmtT(a)} – ${fmtT(b)} (${durM} ${L('د','m')})${s.s&&s.k!=='gap'?' · '+s.s:''}`;
   seg.title=txt;seg.onmouseenter=()=>{tip.textContent=txt};
  });

  const axis=el('div',tlCard);axis.className='sr-tl-axis';
  ['00:00','06:00','12:00','18:00','24:00'].forEach(t=>el('span',axis,t));
  const leg=el('div',tlCard);leg.className='sr-tl-legend';
  const addL=(cls,lbl,m)=>{const sp=el('span',leg);el('i',sp).className=`sr-tl-dot ${cls}`;sp.append(`${lbl}: ${m>=60?(m/60).toFixed(1)+L(' س',' h'):m+L(' د',' m')}`)};
  addL('active',L('تركيز','Focus'),totActive);
  addL('away',L('بالخارج','Away'),totAway);
  addL('gap',L('نوم/فصل','Sleep/gap'),totGap);
 }
 window.srRenderTimeline=renderTimeline;

 ensureSubjects();syncSubjectDatalist();renderSubjectChips();renderTimeline();renderSubjectsCard();
 after('stats',()=>{renderTimeline();renderSubjectsCard();renderSubjectChips()});
 after('openPage',p=>{if(p==='Progress'){renderTimeline();renderSubjectsCard()}});
 document.addEventListener('click',e=>{
  if(e.target.closest('button[data-v="ar"],button[data-v="en"]'))setTimeout(()=>{renderSubjectChips();renderTimeline();renderSubjectsCard()},50);
 });
})();
