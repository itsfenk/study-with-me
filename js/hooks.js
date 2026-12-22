// Lets feature files extend core functions without redefining them.
// before(): runs ahead of the function, and may return a callback to run after it.
// after(): runs once the function (and its promise, if any) has finished.
const HOOKS={};
const before=(name,fn)=>(HOOKS[name]=HOOKS[name]||[]).push(fn);
const after=(name,fn)=>before(name,(...args)=>()=>fn(...args));
function safely(fn,...args){try{return fn(...args)}catch(e){console.error(e)}}
function runHooks(name,base,...args){
 const list=HOOKS[name]||[],done=[];
 for(let i=list.length;i--;)done.unshift(safely(list[i],...args));
 const finish=()=>done.forEach(f=>typeof f==='function'&&safely(f));
 const result=base(...args);
 if(result&&typeof result.then==='function')return result.then(v=>{finish();return v});
 finish();return result;
}
