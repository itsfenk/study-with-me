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

/* free gallery from Wikimedia Commons: download once, then offline */
function gallery(sectionName,kind,topics){const s=document.querySelector(`section[data-n="${sectionName}"]`);
 el('p',s,'Free library (needs internet only while browsing and downloading)');const bar=el('div',s);bar.className='row';const msg=el('p',s),out=el('div',s);if(kind=='image')out.className='grid';
 for(const [label,q] of topics)el('button',bar,label).onclick=async()=>{msg.textContent='Searching…';out.textContent='';
  const search=kind=='image'?`filetype:bitmap ${q} incategory:"Featured pictures on Wikimedia Commons"`:`filetype:audio ${q}`;
  try{const r=await(await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1920&gsrsearch='+encodeURIComponent(search))).json();
   let list=Object.values(r.query?.pages||{}).map(p=>({n:p.title.slice(5),...p.imageinfo[0]}));
   list=list.filter(x=>kind=='image'?x.width>x.height:x.duration>20&&x.size<2e7).slice(0,8);
   msg.textContent=list.length?'':'Nothing found. Try another topic.';
   for(const x of list){const d=el('div',out),src=kind=='image'?x.thumburl:x.url;
    if(kind=='image'){const im=el('img',d);im.loading='lazy';im.decoding='async';im.alt=x.n;im.src=src}else{el('div',d,x.n);const a=el('audio',d);a.controls=true;a.preload='none';a.src=src}
    const who=(x.extmetadata?.Artist?.value||'').replace(/<[^>]*>/g,'').trim().slice(0,40);
    const c=el('small',d),l=el('a',c,who+' · '+(x.extmetadata?.LicenseShortName?.value||'see source'));l.href=x.descriptionurl;l.target='_blank';l.style.color='inherit';
    const b=el('button',d,'Download ('+(kind=='image'?'picture':(x.size/1e6).toFixed(1)+' MB')+')');
    b.onclick=async()=>{if(!db)return;b.textContent='Downloading…';try{const res=await fetch(src);if(!res.ok)throw 0;const blob=await res.blob();
      const type=kind=='image'?blob.type:(blob.type.startsWith('audio')?blob.type:'audio/ogg');
      const add=store().add(new File([blob],x.n,{type}));add.onsuccess=()=>{b.textContent='Saved';if(kind=='image'){S.wall=add.result;save();show()}media()}}catch(e){b.textContent='Failed, try again'}}}
  }catch(e){msg.textContent='Could not connect. Check your internet and try again.'}}}
gallery('Scenes','image',[['Forest','forest'],['Mountains','mountain lake'],['Night sky','night sky stars'],['Sea','sea sunset'],['Library','library interior'],['City','city night']]);
gallery('Sounds','audio',[['Birds','birdsong'],['Rain','rain'],['Sea','ocean waves'],['Fire','fire crackling'],['Stream','stream water'],['Piano','piano nocturne']]);
