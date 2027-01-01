(()=>{
 /* "What should I study now?": one suggestion, in order: due review, exam plan, lagging subject goal, first task */
 const L=(ar,en)=>S.uiLang==='ar'?ar:en;
 const HOSTS=['#clock','#deckInfo','#cozy-home','#luxe-home','#glass-home','#hud-home'];
 const cards=[];let skip=0,last='';
 const res=n=>window.srResolveSubject?window.srResolveSubject(n):n;
 function suggestions(){
  const today=day(),out=[];
  (S.revs||[]).filter(r=>r&&r.due<=today).sort((a,b)=>a.due.localeCompare(b.due)).forEach(r=>out.push({
   why:L('مراجعة مستحقة','Review due'),title:r.n,subject:r.s,doneText:L('افتكرتها','Recalled'),
   done:()=>{r.k=(r.k||0)+1;if(r.k>4){S.revs.splice(S.revs.indexOf(r),1);S.revMastered=(S.revMastered||0)+1}else r.due=day([1,3,7,14,30][r.k])}}));
  const plan=[];(S.plans||[]).forEach(p=>(p.items||[]).forEach(i=>{if(i&&!i.done&&i.d&&i.d<=today)plan.push({p,i})}));
  plan.sort((a,b)=>a.i.d.localeCompare(b.i.d)).forEach(({p,i})=>out.push({
   why:(i.d<today?L('متأخر من خطة ','Overdue in '):L('النهارده في خطة ','Today in '))+p.name,title:i.n,subject:p.name,doneText:L('خلصته','Done'),
   done:()=>{i.done=true;S.exams=S.plans.map(x=>({name:x.name,date:x.date,items:x.items||[]}));const f=S.plans.find(x=>(x.items||[]).some(y=>!y.done))||S.plans[0];S.plan={name:f.name,date:f.date,items:f.items}}}));
  const week=new Set([0,1,2,3,4,5,6].map(n=>day(-n)));
  Object.entries(S.subGoals||{}).map(([name,h])=>{
   const got=(S.sessions||[]).reduce((a,x)=>a+(x&&week.has(x.d)&&res(x.s)===res(name)?+x.m||0:0),0)/60;
   return {name,h:+h,left:+h-got};
  }).filter(g=>g.h>0&&g.left>0.05).sort((a,b)=>b.left/b.h-a.left/a.h).forEach(g=>out.push({
   why:L('متأخرة عن هدف الأسبوع','Behind this week’s goal'),title:g.name,subject:g.name,
   note:L(`فاضل ${g.left.toFixed(1)} س من ${g.h}`,`${g.left.toFixed(1)} of ${g.h} h left`)}));
  (S.tasks||[]).filter(t=>t&&!t.d).forEach(t=>out.push({why:L('من قايمة مهامك','From your tasks'),title:t.n,doneText:L('خلصتها','Done'),done:()=>{t.d=true}}));
  return out;
 }
 function start(x){
  if(run&&!brk)return;
  if(x.subject){const n=res(x.subject);S.cur=n;const ri=document.querySelector('input[list="subs"]');if(ri)ri.value=n;window.srSelectSubject&&window.srSelectSubject(n);window.dispatchEvent(new CustomEvent('sr-subject-change',{detail:n}))}
  if(brk)setup(false);
  const i=$('#intent');i.value=x.title;i.dispatchEvent(new Event('input',{bubbles:true}));S.intent=x.title;
  if(document.body.classList.contains('menu'))closePage();
  if(!run)toggle();
  render(true);
 }
 function render(force){
  const list=suggestions(),x=list.length?list[skip%list.length]:null,busy=run&&!brk;
  const key=JSON.stringify([S.uiLang,busy,list.length,x&&[x.why,x.title,x.note,x.subject]]);
  if(!force&&key===last)return;last=key;
  cards.forEach(c=>{
   c.hidden=busy;c.dir=S.uiLang==='ar'?'rtl':'ltr';c.textContent='';
   el('div',c,L('هتذاكر إيه دلوقتي؟','What should you study now?')).className='nu-head';
   if(!x){el('p',c,L('مفيش حاجة مستحقة. ضيف مهمة، أو هدف أسبوعي لمادة، وأنا أقترحلك.','Nothing is due. Add a task or a weekly goal and a suggestion will show here.')).className='nu-why';return}
   const bt=el('b',c,'');bt.className='nu-title';const bdi=el('bdi',bt,x.title);bdi.dir='auto';
   el('p',c,[x.why,x.note,x.subject&&x.subject!==x.title?x.subject:''].filter(Boolean).join('، ')).className='nu-why';
   const row=el('div',c);row.className='nu-acts';
   const go=el('button',row,L('ابدأ','Start'));go.type='button';go.className='nu-go';go.onclick=()=>start(x);
   if(x.done){const d=el('button',row,x.doneText);d.type='button';d.onclick=()=>{x.done();skip=0;save();lists();stats();window.srPaintEP&&window.srPaintEP();render(true)}}
   if(list.length>1){const o=el('button',row,L('غيرها','Another'));o.type='button';o.onclick=()=>{skip=(skip+1)%list.length;render(true)}}
  });
 }
 function mount(){
  let added=false;
  HOSTS.forEach(q=>{
   const at=$(q);if(!at||at.dataset.nextUp)return;at.dataset.nextUp='1';
   const c=el('div');c.className='next-up'+(q==='#clock'?' nu-zen':'');
   const before=q==='#deckInfo'?$('#deckToday'):at.firstChild;
   if(q==='#clock')at.append(c);else at.insertBefore(c,before&&before.parentNode===at?before:at.firstChild);
   cards.push(c);added=true;
  });
  if(added)render(true);
 }
 window.srMountNext=mount;
 for(const n of ['save','stats','lists','draw'])after(n,()=>render());
 new MutationObserver(()=>render()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 mount();
})();
