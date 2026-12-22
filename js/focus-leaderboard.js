const J=(k,d)=>{try{return JSON.parse(localStorage[k])||d}catch(e){return d}},put=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};
S.name=S.name||'Me';save();

/* full focus: only the countdown */
const F=$('#focus');let idle,lock;
new MutationObserver(()=>F.textContent=$('#time').textContent).observe($('#time'),{childList:true});F.textContent=$('#time').textContent;
async function focusOn(){document.activeElement.blur();document.body.classList.add('focus');try{await document.documentElement.requestFullscreen();lock=await navigator.wakeLock.request('screen')}catch(e){}}
function focusOff(){document.body.classList.remove('focus');lock?.release();if(document.fullscreenElement)document.exitFullscreen()}
const fb=el('button',$('#go').parentNode,'Full focus');fb.onclick=focusOn;
F.onclick=toggle;
addEventListener('keydown',e=>{if(e.code=='Escape')focusOff();if(e.code===(S.keys?.focus||'KeyX')&&!e.target.matches('input,select,textarea')&&!document.querySelector('dialog[open]'))document.body.classList.contains('focus')?focusOff():focusOn()});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)focusOff()});
let mmT=0;onmousemove=()=>{const now=Date.now();if(now-mmT<250)return;mmT=now;document.body.classList.remove('idle');clearTimeout(idle);idle=setTimeout(()=>document.body.classList.add('idle'),2000)};

/* leaderboard */
const sec=name=>{const s=el('section',$('#side'));s.dataset.n=name;el('button',$('#tabs'),name);return s};
const board=sec('Leaderboard');
document.querySelectorAll('#tabs button').forEach((b,i,bs)=>b.onclick=()=>{const ss=document.querySelectorAll('section');ss.forEach((s,j)=>{s.classList.toggle('on',i==j);bs[j].classList.toggle('on',i==j)});if(ss[i]==board)rank()});
const week=l=>[0,1,2,3,4,5,6].reduce((a,i)=>a+(l[day(-i)]||0),0);
const streak=l=>{let k=l[day()]?0:-1,n=0,m=null;for(;k>-400;k--){if(l[day(k)])n++;else if(m===null||m-k>=7)m=k;else break}return n};
function swap(name){const P=J('sr_profiles',{});P[S.name]=S;put('sr_profiles',P);S=P[name]||{tasks:[],park:[],revs:[],log:{},goal:120,tech:0,cf:40,cb:8,scene:0,name};save();location.reload()}

/* free gallery from Wikimedia Commons: free-text search + 12 curated topics, download once then offline */
function gallery(sectionName,kind,topics){const s=document.querySelector(`section[data-n="${sectionName}"]`);
 const isAr=()=>typeof S!=='undefined'&&S.uiLang==='ar';
 el('p',s,isAr()?'مكتبة صور مجانية — ابحث عن أي صورة في النت (تحتاج إنترنت وقت البحث والتحميل فقط)':'Free image search — search anything online (needs internet only while searching and downloading)');
 const sf=el('form',s);sf.className='sr-lib-search';
 const si=el('input',sf);si.type='text';si.placeholder=isAr()?'ابحث عن أي خلفية (مثال: anime sunset, neon city, ocean...)':'Search any wallpaper (e.g. cozy room, neon city, sunset...)';
 const sb=el('button',sf,isAr()?'بحث':'Search');sb.type='submit';
 const bar=el('div',s);bar.className='row sr-lib-bar';const msg=el('p',s),out=el('div',s);if(kind=='image')out.className='grid sr-lib-grid';

 async function runSearch(q,useFeatured){
  const query=String(q||'').trim();if(!query)return;
  msg.textContent=isAr()?'جاري البحث…':'Searching…';out.textContent='';
  const search=kind=='image'
   ?(useFeatured?`filetype:bitmap ${query} incategory:"Featured pictures on Wikimedia Commons"`:`filetype:bitmap ${query}`)
   :`filetype:audio ${query}`;
  try{
   const r=await(await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=40&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=640&gsrsearch='+encodeURIComponent(search))).json();
   let list=Object.values(r.query?.pages||{}).map(p=>({n:p.title.slice(5),...(p.imageinfo?.[0]||{})})).filter(x=>x.url);
   list=list.filter(x=>kind=='image'?(!x.mime||x.mime.startsWith('image/'))&&!/\.svg$/i.test(x.n)&&x.width>x.height&&x.width>=800:x.duration>20&&x.size<2e7).slice(0,16);
   if(!list.length&&kind=='image'&&useFeatured)return runSearch(query,false);
   msg.textContent=list.length?'':(isAr()?'مفيش نتايج. جرّب كلمة تانية بالإنجليزي.':'Nothing found. Try another search term.');
   for(const x of list){const d=el('div',out);d.className='sr-lib-card';
    const preview=kind=='image'?(x.thumburl||x.url):x.url;
    const dlSrc=kind=='image'?(x.url||x.thumburl):x.url;
    if(kind=='image'){
     const wrap=el('div',d);wrap.className='sr-lib-thumb';
     const im=el('img',wrap);im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';im.alt=x.n;im.src=preview;
     im.onerror=()=>{if(im.dataset.fb!=='1'&&x.url&&im.src!==x.url){im.dataset.fb='1';im.src=x.url}else{d.style.display='none'}};
     const ttl=el('div',d,x.n.replace(/\.[^.]+$/,'').replace(/_/g,' ').slice(0,48));ttl.className='sr-lib-title';
    }else{el('div',d,x.n);const a=el('audio',d);a.controls=true;a.preload='none';a.src=preview}
    const who=(x.extmetadata?.Artist?.value||'').replace(/<[^>]*>/g,'').trim().slice(0,32);
    const c=el('small',d);c.className='sr-lib-meta';const l=el('a',c,(who?who+' · ':'')+(x.extmetadata?.LicenseShortName?.value||'CC'));l.href=x.descriptionurl;l.target='_blank';l.rel='noopener noreferrer';l.style.color='inherit';
    const b=el('button',d,kind=='image'?(isAr()?'تحميل وتطبيق':'Download & Apply'):`Download (${(x.size/1e6).toFixed(1)} MB)`);
    b.onclick=async()=>{if(!db)return;b.textContent=isAr()?'جاري التحميل…':'Downloading…';try{const res=await fetch(dlSrc,{referrerPolicy:'no-referrer'});if(!res.ok)throw 0;const blob=await res.blob();
      const type=kind=='image'?blob.type:(blob.type.startsWith('audio')?blob.type:'audio/ogg');
      const add=store().add(new File([blob],x.n,{type}));add.onsuccess=()=>{b.textContent=isAr()?'✓ اتحفظت':'✓ Saved';if(kind=='image'){S.wall=add.result;save();show()}media()}}catch(e){b.textContent=isAr()?'فشل — جرّب تاني':'Failed, try again'}}}
  }catch(e){msg.textContent=isAr()?'مفيش اتصال — اتأكد من النت وجرّب تاني.':'Could not connect. Check your internet and try again.'}
 }

 sf.onsubmit=e=>{e.preventDefault();runSearch(si.value,false)};
 for(const [label,q,arLabel] of topics)el('button',bar,isAr()&&arLabel?arLabel:label).onclick=()=>{si.value=q;runSearch(q,true)};
}
gallery('Scenes','image',[
 ['Forest','forest','غابة'],
 ['Mountains','mountain lake','جبال'],
 ['Night sky','night sky stars','سماء الليل'],
 ['Sea','sea sunset','بحر'],
 ['Library','library interior','مكتبة'],
 ['City','city night','مدينة'],
 ['Aurora','aurora borealis','شفق قطبي'],
 ['Desert','desert dunes sunset','صحراء'],
 ['Rain','rain window reflection','مطر'],
 ['Sakura','cherry blossom garden','زهر الكرز'],
 ['Lake','calm lake reflection','بحيرة'],
 ['Autumn','autumn forest path','خريف']
]);
