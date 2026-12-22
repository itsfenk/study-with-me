const db=new Map();process.env.UPSTASH_REDIS_REST_URL='http://r';process.env.UPSTASH_REDIS_REST_TOKEN='t';
const H=k=>db.get(k)||(db.set(k,new Map()),db.get(k));
function run([c,k,...a]){switch(c){case'INCR':{const v=(db.get(k)||0)+1;db.set(k,v);return v}case'EXPIRE':return 1;case'GET':return db.get(k)??null;
case'SET':if(a.includes('NX')&&db.has(k))return null;db.set(k,a[0]);return'OK';case'HGET':return H(k).get(a[0])??null;case'HSET':H(k).set(a[0],a[1]);return 1;
case'HSETNX':if(H(k).has(a[0]))return 0;H(k).set(a[0],a[1]);return 1;case'HLEN':return H(k).size;case'HVALS':return[...H(k).values()];case'HGETALL':return[...H(k)].flat();case'HDEL':a.forEach(x=>H(k).delete(x));return 1}throw c}
global.fetch=async(u,o)=>{const b=JSON.parse(o.body);return{json:async()=>u.endsWith('/pipeline')?b.map(x=>({result:run(x)})):{result:run(b)}}};
const h=require('../api/board.js'),assert=require('assert');
const call=async(method,body,query={},ip='1')=>{let s=200,o;const res={setHeader(){},status(x){s=x;return this},json(j){o=j;return this}};await h({method,body,query,headers:{'x-real-ip':ip}},res);return[s,o]};
(async()=>{const d=new Date().toISOString().slice(0,10);
let[s,u]=await call('POST',{name:'Ali',log:{[d]:5000,'2099-01-01':9},state:{goal:60,online:'x'}});assert(s==200&&u.log[d]==960&&!u.log['2099-01-01']&&u.token);
assert.equal((await call('POST',{name:'ali',token:'bad'}))[0],409);
assert.equal((await call('POST',{name:'al\u200bi'}))[0],409);
assert.equal((await call('POST',{name:'Nobody',token:'x'}))[0],404);
let[,p]=await call('POST',{name:'Ali',token:u.token,pull:true});assert.deepEqual(p.state,{goal:60});
assert(!JSON.stringify((await call('GET'))[1]).match(/goal|token|"th"/));
H('sr:users').set('old',JSON.stringify({name:'Old',token:'abc',log:{},state:{goal:9}}));
[s,p]=await call('POST',{name:'Old',token:'abc',pull:true});assert(s==200&&p.state.goal==9&&!H('sr:users').get('old').includes('abc'));
await call('POST',{action:'room',code:'ab1',name:'Ali',cid:'a',op:'setTimer',run:true,len:1500},{},'2');
[s,p]=await call('POST',{action:'room',code:'AB1',name:'Sara',cid:'b'},{},'3');assert(p.room.run&&Object.keys(p.room.members).length==2&&!p.room.ids);
let last;for(let i=0;i<12;i++)last=(await call('POST',{name:'bot'+i},{},'9'))[0];assert.equal(last,429);
for(let i=0;i<241;i++)last=(await call('GET',null,{},'7'))[0];assert.equal(last,429);
let[ts,tr]=await call('POST',{action:'tournament',op:'create',name:'Ali',title:'Siblings',goalMin:2000,durationDays:7},{},'4');
assert(ts==200&&tr.tournament.code.length==6&&tr.tournament.status=='waiting'&&tr.tournament.durationDays==7&&tr.tournament.members[0].mins==0);
const tcode=tr.tournament.code;
let[js,jr]=await call('POST',{action:'tournament',op:'join',code:tcode,name:'Mona',log:{[d]:500}},{},'5');
assert(js==200&&jr.tournament.members.length==2&&jr.tournament.members[0].mins==0&&jr.tournament.members[1].mins==0);
// Unauthorized start / leave must be rejected with 403
assert.equal((await call('POST',{action:'tournament',op:'start',code:tcode,name:'Mona',token:jr.memberToken},{},'5'))[0],403);
assert.equal((await call('POST',{action:'tournament',op:'start',code:tcode,name:'Ali',token:'wrong'},{},'5'))[0],403);
assert.equal((await call('POST',{action:'tournament',op:'leave',code:tcode,name:'Mona',token:'wrong'},{},'5'))[0],403);
// Host with valid token CAN start
let[sts,str]=await call('POST',{action:'tournament',op:'start',code:tcode,name:'Ali',token:tr.hostToken},{},'4');
assert(sts==200&&str.tournament.status=='active'&&str.tournament.endsAt>str.tournament.startedAt&&str.tournament.members[0].mins==0&&!str.tournament.hostTokenHash);
// Private group leaderboard create / join / get / unauthorized kick blocked
let[gcS,gcR]=await call('POST',{action:'group',op:'create',name:'Ali',title:'My Squad',log:{[d]:90}},{},'4');
assert(gcS==200&&gcR.group.code.length==6&&gcR.memberToken&&!gcR.group.hostTokenHash);
const gcode=gcR.group.code;
let[gjS,gjR]=await call('POST',{action:'group',op:'join',code:gcode,name:'Sara',log:{[d]:45}},{},'5');
assert(gjS==200&&gjR.group.members.length==2&&gjR.memberToken);
assert.equal((await call('POST',{action:'group',op:'leave',code:gcode,name:'Sara',token:'fake'},{},'6'))[0],403);
let[ggS,ggR]=await call('GET',null,{group:gcode},'6');
assert(ggS==200&&ggR.group.code==gcode&&ggR.group.members.length==2);
assert(!JSON.stringify(ggR).includes('authHash'));
let[gs,gr]=await call('GET',null,{tour:tcode},'6');
assert(gs==200&&gr.tournament.code==tcode&&gr.tournament.members.length==2);
assert.equal((await call('GET',null,{tour:'XXXXXX'},'6'))[0],404);
console.log('API TESTS PASSED')})().catch(e=>{console.error(e);process.exit(1)});
