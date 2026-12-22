/* subjects, garden, exam countdown, auto-start, notifications */
const subj=el('input');subj.placeholder='Subject (Math, Biology…)';subj.setAttribute('aria-label','Subject');subj.setAttribute('list','subs');subj.value=S.cur||'';subj.dir='auto';subj.style.cssText='width:100%;margin:8px 0';
$('#intent').after(subj);const dl=el('datalist',document.body);dl.id='subs';
const subList=()=>{dl.textContent='';Object.keys(S.sub||{}).forEach(k=>el('option',dl).value=k)};subList();
subj.onchange=()=>{S.cur=subj.value.trim()||'General';save();subList()};
const ex=el('div',$('#phase').parentNode);$('#phase').after(ex);ex.style.cssText='color:var(--mute);font-size:14px';
const g=document.querySelector('section[data-n="Progress"]'),box=el('div',g);box.id='extra';
const au=el('label',g);au.append(Object.assign(el('input'),{type:'checkbox',checked:!!S.auto,onchange:e=>{S.auto=e.target.checked;save()}}),' Start the next phase automatically');
const eb=el('div',g);eb.className='row sr-exam-row';const en=el('input',eb),ed=el('input',eb),es=el('button',eb,'Set exam');en.placeholder='Exam name';en.dataset.i18nPh='examName';ed.type='date';ed.min=day();ed.value=S.exam?.d||'';en.value=S.exam?.n||'';
es.onclick=()=>{S.exam=ed.value?{n:en.value||'Exam',d:ed.value}:null;save();more()};
function more(){const t=S.trees||{},all=Object.values(t).reduce((a,b)=>a+b,0),wk=[0,1,2,3,4,5,6].reduce((a,i)=>a+(t[day(-i)]||0),0);
 box.textContent='';
 const rows=Object.entries(S.sub||{}).sort((a,b)=>b[1]-a[1]).slice(0,6);if(rows.length){el('b',box,'Time by subject');rows.forEach(([k,v])=>el('div',box,k+': '+(v/60).toFixed(1)+' h'))}
 const d=S.exam&&Math.ceil((new Date(S.exam.d+'T00:00')-new Date())/864e5);ex.textContent=S.exam&&d>=0?`${S.exam.n}: ${d} day${d==1?'':'s'} left`:''}
after('stats',()=>more());more();
after('end',()=>{if(S.auto&&!run)toggle()});
after('chime',()=>{try{if(S.notif&&Notification.permission=='granted')new Notification(brk?'Break is over. Back to focus.':'Focus session done. Take a break.')}catch(e){}});

$('#tasks').onclick=e=>{if(e.target.tagName=='SPAN'&&!e.target.classList.contains('done')){$('#intent').value=e.target.textContent;snap()}};
