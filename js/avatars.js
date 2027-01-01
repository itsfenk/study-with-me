/* Study Room v12.19 — 20 Faceless Avatars (incl. 8 Islamic Historical) + Picker + Leaderboard Sync */
(()=>{
 const isAr=()=>S.uiLang==='ar';
 const L=(ar,en)=>isAr()?ar:en;

 const AVATARS=[
  // Islamic Historical (Sahaba / Golden Age inspired — completely faceless, 4 styles × guys & girls)
  {id:'is_m1',g:'m',src:'assets/avatars/is_m1.webp',en:'Emerald Scholar',ar:'طالب العلم (زمردي)'},
  {id:'is_m2',g:'m',src:'assets/avatars/is_m2.webp',en:'Quill & Scroll',ar:'الكاتب والمخطوطة'},
  {id:'is_m3',g:'m',src:'assets/avatars/is_m3.webp',en:'Astrolabe Sage',ar:'عالم الفلك والإسطرلاب'},
  {id:'is_m4',g:'m',src:'assets/avatars/is_m4.webp',en:'Lantern Reader',ar:'قارئ المخطوطات'},
  {id:'is_f1',g:'f',src:'assets/avatars/is_f1.webp',en:'Teal Scholar',ar:'طالبة العلم (تركواز)'},
  {id:'is_f2',g:'f',src:'assets/avatars/is_f2.webp',en:'Pastel Scribe',ar:'القلم والمخطوطة'},
  {id:'is_f3',g:'f',src:'assets/avatars/is_f3.webp',en:'Brass Lantern',ar:'حاملة الفانوس'},
  {id:'is_f4',g:'f',src:'assets/avatars/is_f4.webp',en:'Emerald Reader',ar:'قارئة الزمرد'},
  // Classic Scholarly
  {id:'m1',g:'m',src:'assets/avatars/m1.webp',en:'Amber Hood',ar:'العباءة الكهرمانية'},
  {id:'m2',g:'m',src:'assets/avatars/m2.webp',en:'Copper Glasses',ar:'النظارة النحاسية'},
  {id:'m3',g:'m',src:'assets/avatars/m3.webp',en:'Emerald Cloak',ar:'العباءة الزمردية'},
  {id:'m4',g:'m',src:'assets/avatars/m4.webp',en:'Sapphire Knit',ar:'السترة الزرقاء'},
  {id:'f1',g:'f',src:'assets/avatars/f1.webp',en:'Terracotta Hijab',ar:'الحجاب الطيني'},
  {id:'f2',g:'f',src:'assets/avatars/f2.webp',en:'Espresso Cape',ar:'الوشاح الداكن'},
  {id:'f3',g:'f',src:'assets/avatars/f3.webp',en:'Sakura Rose',ar:'ساكورا الوردية'},
  {id:'f4',g:'f',src:'assets/avatars/f4.webp',en:'Ocean Teal',ar:'أوشِن التركواز'},
  // Modern Graphic Styles (merged into Guys / Girls per user preference)
  {id:'s1',g:'m',src:'assets/avatars/s1.webp',en:'Lofi Vector',ar:'لوفي فيكتور'},
  {id:'s2',g:'m',src:'assets/avatars/s2.webp',en:'Cyber Visor',ar:'سايبر فايزر'},
  {id:'s3',g:'f',src:'assets/avatars/s3.webp',en:'Botanical Riso',ar:'نباتي بسيط'},
  {id:'s4',g:'f',src:'assets/avatars/s4.webp',en:'Crescent Ink',ar:'حبر الهلال'}
 ];

 window.SR_AVATARS=AVATARS;
 window.srAvatarSrc=id=>{
  const f=AVATARS.find(a=>a.id===id)||AVATARS[0];
  return f.src;
 };
 window.srCurAvatar=()=>{
  return AVATARS.find(a=>a.id===S.avatar)||AVATARS[0];
 };

 // Build Picker Dialog once — clean All / Guys / Girls tabs only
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
   const im=el('img',card);im.src=a.src;im.alt=a.en;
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

 // Cache friend avatars seen from /api/board responses
 const avatarCache=new Map();
 const origFetch=window.fetch;
 window.fetch=async function(...args){
  const res=await origFetch.apply(this,args);
  try{
   const url=typeof args[0]==='string'?args[0]:(args[0]&&args[0].url||'');
   if(url.includes('/api/board')||url.includes('board')){
    res.clone().json().then(data=>{
     const grab=arr=>{
      if(!Array.isArray(arr))return;
      arr.forEach(m=>{
       if(m&&m.name&&m.avatar)avatarCache.set(String(m.name).trim().toLowerCase(),m.avatar);
      });
     };
     if(data){grab(data.members);grab(data.list);grab(data.rows)}
     setTimeout(decorateLeaderboard,40);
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
   if(pod.querySelector('.sr-lb-av'))pod.querySelector('.sr-lb-av').remove();
   const nmEl=pod.querySelector('b, .lb-name, div:nth-child(2)');
   if(!nmEl)return;
   const avId=findAv(nmEl.textContent);
   if(!avId)return;
   const im=document.createElement('img');
   im.className='sr-lb-av';
   im.src=window.srAvatarSrc(avId);
   im.alt='';
   const medal=pod.querySelector('.lb-medal, span:first-child');
   if(medal&&medal.nextSibling)pod.insertBefore(im,medal.nextSibling);
   else pod.prepend(im);
  });
  boardEl.querySelectorAll('#board li, .lb-row, .grp-row').forEach(row=>{
   if(row.querySelector('.sr-lb-av'))row.querySelector('.sr-lb-av').remove();
   const txt=row.textContent||'';
   const nameNode=row.querySelector('.nm, b, span');
   if(!nameNode)return;
   const avId=findAv(nameNode.textContent||txt.split(/\s+/)[0]);
   if(!avId)return;
   const im=document.createElement('img');
   im.className='sr-lb-av sm';
   im.src=window.srAvatarSrc(avId);
   im.alt='';
   nameNode.prepend(im);
  });
 };

 after('rank',()=>setTimeout(decorateLeaderboard,60));
 after('openPage',n=>{if(n==='Leaderboard')setTimeout(decorateLeaderboard,80)});
 window.addEventListener('sr-avatar-change',decorateLeaderboard);
})();

/* ---- Reusable Quick Subject Picker Modal (switch OR add a subject from ANY layout) ---- */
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
