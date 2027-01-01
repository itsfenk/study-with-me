/* Study Room v12.32 — Unified 20 Faceless Avatars + Real Leaderboard Member Sync + Monogram Fallback */
(()=>{
 const isAr=()=>S.uiLang==='ar';
 const L=(ar,en)=>isAr()?ar:en;

 const AVATARS=[
  {id:'is_m1',g:'m',src:'assets/avatars/is_m1.webp',en:'Emerald Scholar',ar:'طالب العلم (زمردي)'},
  {id:'is_m2',g:'m',src:'assets/avatars/is_m2.webp',en:'Quill & Scroll',ar:'الكاتب والمخطوطة'},
  {id:'is_m3',g:'m',src:'assets/avatars/is_m3.webp',en:'Astrolabe Sage',ar:'عالم الفلك والإسطرلاب'},
  {id:'is_m4',g:'m',src:'assets/avatars/is_m4.webp',en:'Lantern Reader',ar:'قارئ المخطوطات'},
  {id:'is_f1',g:'f',src:'assets/avatars/is_f1.webp',en:'Teal Scholar',ar:'طالبة العلم (تركواز)'},
  {id:'is_f2',g:'f',src:'assets/avatars/is_f2.webp',en:'Pastel Scribe',ar:'القلم والمخطوطة'},
  {id:'is_f3',g:'f',src:'assets/avatars/is_f3.webp',en:'Brass Lantern',ar:'حاملة الفانوس'},
  {id:'is_f4',g:'f',src:'assets/avatars/is_f4.webp',en:'Emerald Reader',ar:'قارئة الزمرد'},
  {id:'m1',g:'m',src:'assets/avatars/m1.webp',en:'Amber Hood',ar:'العباءة الكهرمانية'},
  {id:'m2',g:'m',src:'assets/avatars/m2.webp',en:'Copper Glasses',ar:'النظارة النحاسية'},
  {id:'m3',g:'m',src:'assets/avatars/m3.webp',en:'Emerald Cloak',ar:'العباءة الزمردية'},
  {id:'m4',g:'m',src:'assets/avatars/m4.webp',en:'Sapphire Knit',ar:'السترة الزرقاء'},
  {id:'f1',g:'f',src:'assets/avatars/f1.webp',en:'Terracotta Hijab',ar:'الحجاب الطيني'},
  {id:'f2',g:'f',src:'assets/avatars/f2.webp',en:'Espresso Cape',ar:'الوشاح الداكن'},
  {id:'f3',g:'f',src:'assets/avatars/f3.webp',en:'Sakura Rose',ar:'ساكورا الوردية'},
  {id:'f4',g:'f',src:'assets/avatars/f4.webp',en:'Ocean Teal',ar:'أوشِن التركواز'},
  {id:'s1',g:'m',src:'assets/avatars/s1.webp',en:'Lofi Vector',ar:'لوفي فيكتور'},
  {id:'s2',g:'m',src:'assets/avatars/s2.webp',en:'Cyber Visor',ar:'سايبر فايزر'},
  {id:'s3',g:'f',src:'assets/avatars/s3.webp',en:'Botanical Riso',ar:'نباتي بسيط'},
  {id:'s4',g:'f',src:'assets/avatars/s4.webp',en:'Crescent Ink',ar:'حبر الهلال'}
 ];

 const PAL=['#d98a55','#52c7be','#8cc657','#e89cb0','#9fa8ff','#38bdf8','#f59e0b','#c084fc'];
 const hashCol=s=>{let h=0;const str=String(s||'?');for(let i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))>>>0;return PAL[h%PAL.length]};
 const initialOf=s=>{const t=String(s||'?').trim();return t?t[0].toUpperCase():'?'};

 window.SR_AVATARS=AVATARS;
 window.srAvatarSrc=id=>{
  const f=AVATARS.find(a=>a.id===id)||AVATARS[0];
  return f.src;
 };
 window.srCurAvatar=()=>AVATARS.find(a=>a.id===S.avatar)||AVATARS[0];
 window.srMakeAvatarNode=(avId,name,cls)=>{
  if(avId&&AVATARS.some(a=>a.id===avId)){
   const im=document.createElement('img');
   im.className=cls||'sr-lb-av';
   im.src=window.srAvatarSrc(avId);
   im.alt=name||'';
   return im;
  }
  const sp=document.createElement('span');
  sp.className=(cls||'sr-lb-av')+' sr-av-mono';
  sp.textContent=initialOf(name);
  sp.style.cssText='display:inline-flex;align-items:center;justify-content:center;border-radius:50%;font-weight:700;color:#0d1117;background:'+hashCol(name)+';flex-shrink:0;';
  return sp;
 };

 // Persisted cache of real Leaderboard members
 const LS_KEY='sr_board_members_v1';
 let cachedMembers=[];
 try{cachedMembers=JSON.parse(localStorage.getItem(LS_KEY)||'[]')||[]}catch{cachedMembers=[]}
 const avatarCache=new Map();
 cachedMembers.forEach(m=>{if(m&&m.name&&m.avatar)avatarCache.set(String(m.name).trim().toLowerCase(),m.avatar)});
 window.srGetBoardMembers=()=>Array.isArray(cachedMembers)?cachedMembers.slice():[];

 // Build Picker Dialog once
 let dlg=null,grid=null,titleEl=null,tabsWrap=null,filter='all';
 const renderGrid=()=>{
  if(!grid)return;
  titleEl.textContent=L('اختر شخصيتك','Choose your avatar');
  tabsWrap.textContent='';
  [['all',L(`الكل (${AVATARS.length})`,`All (${AVATARS.length})`)],['m',L('شباب','Guys')],['f',L('بنات','Girls')]].forEach(([k,lbl])=>{
   const b=el('button',tabsWrap,lbl);b.type='button';b.className='sr-av-tab'+(filter===k?' on':'');
   b.onclick=()=>{filter=k;renderGrid()};
  });
  grid.textContent='';
  const curId=window.srCurAvatar().id;
  AVATARS.filter(a=>filter==='all'||a.g===filter).forEach(a=>{
   const card=el('button',grid);card.type='button';card.className='sr-av-card'+(a.id===curId?' on':'');
   const im=el('img',card);im.src=a.src;im.alt=a.en;im.loading='lazy';
   el('span',card,isAr()?a.ar:a.en);
   card.onclick=()=>{
    S.avatar=a.id;
    save();
    window.dispatchEvent(new CustomEvent('sr-avatar-change',{detail:a.id}));
    if(dlg&&dlg.open)dlg.close();
    decorateLeaderboard();
   };
  });
 };

 const ensureDialog=()=>{
  if(dlg)return;
  dlg=document.createElement('dialog');
  dlg.className='sr-av-modal';
  const head=el('div',dlg);head.className='sr-av-head';
  titleEl=el('h3',head,'');
  const close=el('button',head,'×');close.type='button';close.className='sr-av-close';
  close.onclick=()=>dlg.close();
  tabsWrap=el('div',dlg);tabsWrap.className='sr-av-tabs';
  grid=el('div',dlg);grid.className='sr-av-grid';
  dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
  document.body.appendChild(dlg);
 };

 window.srOpenAvatarPicker=()=>{
  ensureDialog();
  renderGrid();
  if(!dlg.open)dlg.showModal();
 };

 // Intercept /api/board responses to update friend avatars & Cozy rail
 const origFetch=window.fetch;
 window.fetch=async function(...args){
  const res=await origFetch.apply(this,args);
  try{
   const url=typeof args[0]==='string'?args[0]:(args[0]&&args[0].url||'');
   if(url.includes('/api/board')||url.includes('/board')){
    res.clone().json().then(data=>{
     if(!data||typeof data!=='object')return;
     const collected=[];
     const grab=arr=>{
      if(!Array.isArray(arr))return;
      arr.forEach(m=>{
       if(!m||!m.name)return;
       const nm=String(m.name).trim();
       if(m.avatar)avatarCache.set(nm.toLowerCase(),m.avatar);
       collected.push({name:nm,avatar:m.avatar||avatarCache.get(nm.toLowerCase())||null,live:!!m.live,mins:+m.mins||0});
      });
     };
     grab(data.members);grab(data.list);grab(data.rows);grab(data.board);
     if(data.group)grab(data.group.members);
     if(data.tour)grab(data.tour.members);
     if(collected.length){
      const uniq=new Map();
      collected.forEach(m=>{const k=m.name.toLowerCase();if(!uniq.has(k)||(!uniq.get(k).avatar&&m.avatar))uniq.set(k,m)});
      cachedMembers=[...uniq.values()].slice(0,12);
      try{localStorage.setItem(LS_KEY,JSON.stringify(cachedMembers))}catch{}
      window.dispatchEvent(new CustomEvent('sr-board-update',{detail:cachedMembers}));
     }
     setTimeout(decorateLeaderboard,50);
    }).catch(()=>{});
   }
  }catch(e){}
  return res;
 };

 const decorateLeaderboard=()=>{
  const boardEl=document.querySelector('section[data-n="Leaderboard"]');
  if(!boardEl)return;
  const myName=(S.online&&S.online.name?S.online.name:'Me').trim().toLowerCase();
  const findAv=rawName=>{
   const clean=String(rawName||'').replace(/[🥇🥈🥉]/g,'').trim().toLowerCase();
   if(!clean||clean==='me'||clean==='أنا'||clean===myName)return window.srCurAvatar().id;
   return avatarCache.get(clean)||null;
  };
  boardEl.querySelectorAll('.lb-pod').forEach(pod=>{
   pod.querySelectorAll('.sr-lb-av').forEach(n=>n.remove());
   const nmEl=pod.querySelector('b, .lb-name, div:nth-child(2)');
   if(!nmEl)return;
   const nmTxt=nmEl.textContent.trim();
   const node=window.srMakeAvatarNode(findAv(nmTxt),nmTxt,'sr-lb-av');
   const medal=pod.querySelector('.lb-medal, span:first-child');
   if(medal&&medal.nextSibling)pod.insertBefore(node,medal.nextSibling);
   else pod.prepend(node);
  });
  boardEl.querySelectorAll('#board li, .lb-row, .grp-row').forEach(row=>{
   row.querySelectorAll('.sr-lb-av').forEach(n=>n.remove());
   const nameNode=row.querySelector('.nm, b, span');
   if(!nameNode)return;
   const nmTxt=(nameNode.textContent||'').trim();
   const node=window.srMakeAvatarNode(findAv(nmTxt),nmTxt,'sr-lb-av sm');
   nameNode.prepend(node);
  });
 };

 after('rank',()=>setTimeout(decorateLeaderboard,60));
 after('openPage',n=>{if(n==='Leaderboard')setTimeout(decorateLeaderboard,80)});
 window.addEventListener('sr-avatar-change',decorateLeaderboard);
})();

/* ---- Reusable Quick Subject Picker Modal ---- */
let subDlg=null;
window.srOpenSubjectPicker=()=>{
 if(subDlg)subDlg.remove();
 subDlg=document.createElement('dialog');
 subDlg.className='sr-av-modal';
 const isAr=()=>S.uiLang==='ar';
 const L=(ar,en)=>isAr()?ar:en;
 const hd=el('div',subDlg);hd.className='sr-av-head';
 el('h3',hd,L('اختار أو أضف مادة','Choose or add a subject'));
 const cl=el('button',hd,'×');cl.type='button';cl.className='sr-av-close';
 cl.onclick=()=>subDlg.close();

 const row=el('div',subDlg);row.style.cssText='display:flex;gap:8px;margin-bottom:12px;';
 const inp=el('input',row);inp.type='text';inp.placeholder=L('اسم مادة جديدة...','New subject name...');
 inp.style.cssText='flex:1;padding:9px 12px;border-radius:10px;border:1px solid var(--line);background:rgba(127,127,127,0.10);color:var(--ink);font-size:13px;outline:none;';
 const addBtn=el('button',row,L('+ إضافة','+ Add'));addBtn.type='button';
 addBtn.style.cssText='padding:9px 14px;border-radius:10px;border:none;background:var(--accent,#f2a65a);color:#111;font-weight:700;font-size:12.5px;cursor:pointer;';

 const choose=name=>{
  const nm=(name||'General').trim()||'General';
  S.cur=nm;
  if(S.sub&&typeof S.sub==='object'&&!Array.isArray(S.sub))S.sub[nm]=S.sub[nm]||0;
  if(Array.isArray(S.subjects)&&!S.subjects.some(x=>x&&x.name&&x.name.toLowerCase()===nm.toLowerCase())){
   S.subjects.push({id:'sub_'+Date.now(),name:nm,aliases:[],color:'#52c7be',icon:'📘'});
  }
  const realIn=document.querySelector('input[list="subs"]');
  if(realIn)realIn.value=nm;
  save();
  window.dispatchEvent(new CustomEvent('sr-subject-change',{detail:nm}));
  if(typeof stats==='function')stats();
  if(subDlg.open)subDlg.close();
 };
 addBtn.onclick=()=>{if(inp.value.trim())choose(inp.value)};
 inp.onkeydown=e=>{if(e.key==='Enter'&&inp.value.trim())choose(inp.value)};

 const list=el('div',subDlg);list.style.cssText='display:flex;flex-wrap:wrap;gap:8px;';
 const names=new Set(['General']);
 if(Array.isArray(S.subjects))S.subjects.forEach(x=>{if(x&&x.name)names.add(x.name)});
 if(S.sub&&typeof S.sub==='object')Object.keys(S.sub).forEach(k=>{if(k)names.add(k)});
 const cur=(typeof S.cur==='string'&&S.cur.trim())||'General';
 names.forEach(nm=>{
  const b=el('button',list,nm);b.type='button';
  b.className='sr-av-tab'+(nm.toLowerCase()===cur.toLowerCase()?' on':'');
  b.onclick=()=>choose(nm);
 });
 subDlg.onclick=e=>{if(e.target===subDlg)subDlg.close()};
 document.body.appendChild(subDlg);
 subDlg.showModal();
};
