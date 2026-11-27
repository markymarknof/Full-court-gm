// Lightweight public matchmaking via PeerJS rendezvous. No database or Vercel.
// A temporary peer ID per pool elects one waiting manager. A separate random
// private room is created only after a second manager requests a match.
let mm=null,mmSeq=0;
const MM_PREFIX="fcgm-match-v1-";
const MM_TIMEOUT=120000;
function mmActive(q){return mm===q&&q.id===mmSeq}
function mmClose(q){clearTimeout(q.timer);clearTimeout(q.retry);clearTimeout(q.offerTimer);clearTimeout(q.cycleTimer);try{q.link?.close()}catch{}try{q.peer?.destroy()}catch{}q.link=null;q.peer=null}
function stopMatchmaking(){mmSeq++;const q=mm;mm=null;if(q)mmClose(q)}
function mmStatus(q,msg){if(!mmActive(q))return;status=msg;render()}
function mmFail(q,msg){if(!mmActive(q))return;stopMatchmaking();closePeerRoom();mode="";display="menu";status=msg;render()}
function matchView(){app.innerHTML=panel('<div class="label gold">ONLINE MATCHMAKING</div><div class="search-ring" aria-hidden="true"></div><h1 style="text-align:center">Finding an opponent</h1><p class="pooltag">'+(chosenPool==="alltime"?"ALL-TIME LEGENDS · 85+":"CURRENT NBA · 75+")+'</p><p role="status" aria-live="polite">'+esc(status)+'</p><p class="smallnote">Keep this page open. You will enter the auction automatically when another manager selects the same player pool. Search expires after two minutes.</p>'+button("CANCEL SEARCH","home","","wide"))}
function startMatchmaking(){stopMatchmaking();closePeerRoom();sessionEpoch++;clearTimeout(pollTimer);s=null;room="";roomToken="";version=-1;onlineError=false;busy=false;mode="search";display="match";status="Connecting to matchmaking…";render();if(typeof Peer==="undefined"){display="menu";mode="";status="Matchmaking service unavailable. Try again or play CPU.";render();return}
const q={id:mmSeq,pool:chosenPool,started:Date.now(),peer:null,link:null,offering:false,timer:null,retry:null,offerTimer:null,cycleTimer:null};mm=q;q.timer=setTimeout(()=>mmFail(q,"No opponent found in two minutes. Try again or play CPU."),MM_TIMEOUT);mmClaim(q)}
function mmRetry(q,msg){if(!mmActive(q))return;clearTimeout(q.retry);clearTimeout(q.offerTimer);clearTimeout(q.cycleTimer);const oldPeer=q.peer,oldLink=q.link;q.peer=null;q.link=null;q.offering=false;try{oldLink?.close()}catch{}try{oldPeer?.destroy()}catch{}closePeerRoom();mmStatus(q,msg||"Still searching for an opponent…");q.retry=setTimeout(()=>mmClaim(q),1200+Math.random()*1800)}
function mmClaim(q){if(!mmActive(q))return;const p=new Peer(MM_PREFIX+q.pool);q.peer=p;let opened=false;const valid=()=>mmActive(q)&&q.peer===p;
q.cycleTimer=setTimeout(()=>{if(valid()&&!opened)mmRetry(q,"Reconnecting to matchmaking…")},12000);
p.on("open",()=>{if(!valid())return;opened=true;clearTimeout(q.cycleTimer);mmStatus(q,"You're in the queue. Waiting for another manager…")});
p.on("connection",c=>{if(!valid()){c.close();return}mmOffer(q,c)});
p.on("error",e=>{if(!valid())return;clearTimeout(q.cycleTimer);if(!opened&&e.type==="unavailable-id"){q.peer=null;try{p.destroy()}catch{}mmSeek(q)}else mmRetry(q,"Reconnecting to matchmaking…")});
p.on("disconnected",()=>{if(valid())mmRetry(q,"Reconnecting to matchmaking…")})}
function mmSeek(q){if(!mmActive(q))return;const p=new Peer();q.peer=p;let c=null,finished=false;const valid=()=>mmActive(q)&&q.peer===p&&!finished;
q.cycleTimer=setTimeout(()=>{if(valid()){finished=true;mmRetry(q,"Still searching for an opponent…")}},22000);
p.on("open",()=>{if(!valid())return;c=p.connect(MM_PREFIX+q.pool,{reliable:true,serialization:"json"});q.link=c;c.on("open",()=>{if(valid()){mmStatus(q,"Another manager found. Connecting…");c.send({type:"seek",pool:q.pool})}});c.on("data",async m=>{if(!valid()||!m)return;if(m.type==="busy"){finished=true;mmRetry(q,"Another match is forming. Still searching…");return}if(m.type!=="offer"||m.pool!==q.pool||!/^[A-Z2-9]{8}$/.test(m.room))return;finished=true;clearTimeout(q.cycleTimer);mmStatus(q,"Opponent found! Joining the auction…");try{const d=await peerRequest({op:"join",room:m.room,name:myName,pool:q.pool});if(!mmActive(q))return;if(d.s?.pool!==q.pool)throw Error("Wrong player pool");try{c.send({type:"joined"})}catch{}mmEnter(q,d,false)}catch(e){if(mmActive(q))mmRetry(q,"Connection failed. Searching again…")}});c.on("close",()=>{if(valid()){finished=true;mmRetry(q)}});c.on("error",()=>{if(valid()){finished=true;mmRetry(q)}})});
p.on("error",()=>{if(valid()){finished=true;mmRetry(q)}});p.on("disconnected",()=>{if(valid()){finished=true;mmRetry(q)}})}
function mmOffer(q,c){if(!mmActive(q)){c.close();return}let accepted=false;const timeout=setTimeout(()=>{if(!accepted)try{c.close()}catch{}},8000);
c.on("data",async m=>{if(!mmActive(q)||!m)return;if(accepted){return}if(m.type!=="seek"||m.pool!==q.pool)return;accepted=true;clearTimeout(timeout);if(q.offering){try{c.send({type:"busy"})}catch{}setTimeout(()=>{try{c.close()}catch{}},300);return}
q.offering=true;q.link=c;mmStatus(q,"Opponent found! Creating the auction…");
try{const d=await peerRequest({op:"create",name:myName,pool:q.pool});if(!mmActive(q))return;if(!c.open)throw Error("Opponent left");c.send({type:"offer",room:d.room,pool:q.pool});const check=()=>{if(!mmActive(q))return;if(peerRoom?.game){const joined=snapshot(peerRoom,0);mmEnter(q,joined,true);return}if(Date.now()-q.offerStarted>35000){mmRetry(q,"Opponent couldn't connect. Searching again…");return}q.offerTimer=setTimeout(check,350)};q.offerStarted=Date.now();check()}catch(e){if(mmActive(q))mmRetry(q,"Connection failed. Searching again…")}});
c.on("close",()=>{clearTimeout(timeout)});c.on("error",()=>{clearTimeout(timeout)})}
function mmEnter(q,d,host){if(!mmActive(q))return;stopMatchmaking();sessionEpoch++;mode=host?"host":"guest";me=d.me;room=d.room;roomToken=d.token;version=-1;display="lobby";status="Opponent found";apply(d);render();pollSoon(150)}
