(()=>{
 /* Mistake notebook: re-solve each mistake after 1, 3 and 7 days; 3 correct in a row = mastered */
 const sec=document.querySelector('section[data-n="Review"]');if(!sec)return;
 const GAP=[1,3,7],L=(a,e)=>S.uiLang==='ar'?a:e;
 const card=el('div');card.className='card';card.id='mkCard';
 const title=el('h3'),hint=el('small'),form=el('form'),stats=el('p'),list=el('div');
 const sub=el('input'),q=el('textarea'),a=el('textarea'),add=el('button');
 q.required=a.required=true;q.rows=a.rows=2;
 form.append(sub,q,a,add);card.append(title,hint,form,stats,list);sec.append(card);
 let open=null,sig='';
 const btn=(text,fn)=>{const b=el('button');b.type='button';b.textContent=text;b.onclick=fn;return b};
 function paint(){
  const all=S.mistakes||[],due=all.filter(m=>m.box<3&&m.due<=day()),done=all.filter(m=>m.box>=3).length;
  const key=JSON.stringify([S.uiLang,day(),open,all]);if(key===sig)return;sig=key;
  card.dir=S.uiLang==='ar'?'rtl':'ltr';
  title.textContent=L('دفتر الغلطات','Mistake notebook');
  hint.textContent=L('سجّل السؤال اللي غلطت فيه، وهيرجعلك تحلّه تاني.','Log a question you missed and solve it again later.');
  sub.placeholder=L('المادة','Subject');q.placeholder=L('السؤال','Question');a.placeholder=L('الإجابة الصح وليه غلطت','Right answer and why you missed it');
  add.textContent=L('إضافة','Add');
  stats.textContent=L(`مستني الحل: ${due.length} · اتقفلت: ${done} · الكل: ${all.length}`,`Due: ${due.length} · Mastered: ${done} · Total: ${all.length}`);
  list.textContent='';
  due.forEach(m=>{
   const row=el('div');row.className='mk-row';
   const head=el('b');head.textContent=(m.s?m.s+' — ':'')+m.q;head.dir='auto';row.append(head);
   if(open===m.id){
    const ans=el('p');ans.textContent=m.a;ans.dir='auto';
    const grade=ok=>{m.box=ok?m.box+1:0;m.due=day(ok?GAP[Math.min(m.box,2)]:1);open=null;save();paint()};
    row.append(ans,btn(L('حلّيتها صح','Got it'),()=>grade(true)),btn(L('لسه','Not yet'),()=>grade(false)));
   }else row.append(btn(L('حلّها وبعدين اكشف الإجابة','Solve, then reveal'),()=>{open=m.id;paint()}));
   row.append(btn(L('حذف','Delete'),e=>{
    const b=e.currentTarget;
    if(!b.dataset.sure){b.dataset.sure=1;b.textContent=L('متأكد؟','Sure?');return}
    S.mistakes=S.mistakes.filter(x=>x!==m);save();paint();
   }));
   list.append(row);
  });
 }
 form.onsubmit=e=>{
  e.preventDefault();
  if(!q.value.trim()||!a.value.trim())return;
  (S.mistakes=S.mistakes||[]).push({id:Date.now(),s:sub.value.trim(),q:q.value.trim(),a:a.value.trim(),box:0,due:day(1)});
  q.value=a.value='';save();paint();
 };
 after('save',paint);paint();
})();
