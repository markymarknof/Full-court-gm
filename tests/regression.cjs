const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),{webcrypto}=require("node:crypto");
const root=path.resolve(__dirname,"..");const load=n=>fs.readFileSync(path.join(root,n),"utf8");
const ctx=vm.createContext({crypto:webcrypto,console,setTimeout,clearTimeout});
for(const file of ["players.js","player-history.js","engine.js","peer-room.js","app.js"])new vm.Script(load(file),{filename:file});
vm.runInContext(load("players.js")+load("player-history.js")+load("engine.js")+load("peer-room.js"),ctx);
const {E,P,newRoom,hostOperation}=vm.runInContext("({E,P,newRoom,hostOperation})",ctx);
assert.equal(P.filter(p=>p[20]==="current").length,311);assert.equal(P.filter(p=>p[20]==="alltime").length,363);
for(const pool of ["current","alltime"]){const data=P.filter(p=>p[20]===pool);assert(data.every(p=>p[2]>=(pool==="current"?75:85)));assert.equal(new Set(data.map(p=>p[0])).size,data.length)}
// Explicit opening passes never sign a player; fifth free pass exhausted, sixth costs $1.
let t=1000,s=E.start("A","B",t,"current");
for(let k=0;k<6;k++){for(let n=0;n<2;n++){const i=s.turn;assert(E.action(s,i,"pass",null,++t));assert(s.t.every(x=>Object.keys(x.roster).length===0))}}
assert(s.t.every(x=>x.passes===0&&x.cash===49&&x.fees===1));
const i=s.turn;assert(!E.action(s,1-i,"bid",{amount:1,slot:E.slots(s,1-i,s.lot)[0]},++t));
assert(!E.action(s,i,"bid",{amount:5,slot:E.slots(s,i,s.lot)[0]},++t));
assert(E.action(s,i,"bid",{amount:1,slot:E.slots(s,i,s.lot)[0]},++t));assert.equal(s.bid,1);
assert(E.action(s,s.turn,"pass",null,++t));assert.equal(Object.values(s.t[i].roster)[0].price,1);
const clock=E.start("A","B",1000,"current");assert(!E.advance(clock,20999));assert(E.advance(clock,21000));assert(clock.t.every(x=>Object.keys(x.roster).length===0));
// Host validates both token and revision, and freezes an interrupted auction.
const r=newRoom(true,"ABCDEFGH");r.name="Host";r.pool="current";r.conn={open:true,close(){}};
const joined=hostOperation(r,1,{op:"join",name:"Guest"});assert(joined.joined);assert.equal(joined.s.t[1].cash,50);
assert.throws(()=>hostOperation(r,1,{op:"join",name:"Intruder"}),/two managers/);
assert.throws(()=>hostOperation(r,1,{op:"poll",token:"bad"}),/Invalid room token/);
const who=r.game.turn,token=who===0?r.hostToken:r.guestToken;
const valid=hostOperation(r,who,{op:"action",token,action:"bid",v:{amount:1,slot:E.slots(r.game,who,r.game.lot)[0]},rev:joined.s.rev,version:joined.version});
assert(!valid.conflict);assert(hostOperation(r,who,{op:"action",token,action:"pass",rev:joined.s.rev,version:joined.version}).conflict);
r.conn=null;assert.throws(()=>hostOperation(r,0,{op:"poll",token:r.hostToken}),/disconnected/);assert(r.paused!==null);
r.conn={open:true,close(){}};assert(hostOperation(r,1,{op:"join",name:"Guest",token:r.guestToken}).joined);assert.equal(r.paused,null);
let complete=0;
for(const pool of ["current","alltime"])for(let k=0;k<250;k++){let now=1000,g=E.start("A","B",now,pool);for(let step=0;g.phase==="auction"&&step<3000;step++){now++;const i=g.turn,t=g.t[i];if(E.canBid(g,i)&&(t.passes===0||Math.random()<.7)){const opts=g.bid===0?[1]:[1,2,5].filter(a=>g.bid+a<=E.cap(t));assert(E.action(g,i,"bid",{amount:opts[Math.floor(Math.random()*opts.length)],slot:E.slots(g,i,g.lot)[0]},now))}else assert(E.action(g,i,"pass",null,now));for(const t of g.t){assert(t.cash>=5-Object.keys(t.roster).length);assert(t.passes>=0&&t.passes<=5);for(const [slot,x] of Object.entries(t.roster)){assert(E.positions(x.id).includes(slot));assert.equal(P[x.id][20],pool)}}}assert.equal(g.phase,"series");while(g.phase==="series"){now++;for(let i=0;i<2;i++)if(g.phase==="series"&&!g.t[i].ready)assert(E.action(g,i,"ready",{off:"Balanced",def:"Man-to-man"},now))}assert(g.games.length>=4&&g.games.length<=7);complete++}
console.log("Passed: pool, pass, bid, timeout, room authorization, revision and reconnect tests; "+complete+" simulated complete drafts and finals.");
