'use strict';
{
// ---------- constants ----------
const TIERS=[
 {n:'Driftwood',p:10,d:'The first thing everyone says.'},
 {n:'Red herring',p:15,d:'Feels clever. Plenty of people feel clever the same way.'},
 {n:'Shoal',p:30,d:'Solid, but you have company.'},
 {n:'Rare catch',p:60,d:'Few divers bring this one up.'},
 {n:'Deep find',p:85,d:'Almost nobody gets this far down.'},
 {n:'Abyssal one',p:100,d:'The rarest answer on the board.'}];
const EMO=['🟫','🟥','🟦','🟧','🟪','⬛'];
const PACKS={
 geography:['Geography','Lap the planet',40075,'km travelled'],
 words:['Words & language','Write a novel',80000,'words written'],
 movies:['At the movies','Sell out the premiere',12000,'tickets sold'],
 sports:['Sports','Fill the stadium',55000,'fans seated'],
 music:['Music','Earn a diamond record',10000000,'records sold'],
 philippines:['Pilipinas','Visit every island',7641,'islands visited'],
 nature:['Nature','Stock the field guide',5000,'species logged'],
 science:['Science','Power the lab',9000,'kilowatts'],
 culture:['Pop & culture','Fill the museum',3000,'exhibits hung'],
 everyday:['Everyday life','Pack the pantry',2400,'jars shelved']};
const BUDDIES=[['None',0],['Seahorse',3],['Turtle',7],['Octopus',14],['Manta ray',30],['Narwhal',60],['Golden krill',100]];
const EPOCH=new Date(2026,9,1), LEN=7, READ=1800;
const $=s=>document.querySelector(s), ui=$('#ui');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('en-US');
const cap=s=>s.replace(/^./,c=>c.toUpperCase());
const title=s=>/[A-Z]/.test(s)?s:s.split(' ').map((w,i)=>i&&/^(ii|iii|iv|vi|viii)$/.test(w)?w.toUpperCase():i&&/^(of|the|and|in|on|a|an|to|de|la|with|for|at)$/.test(w)?w:cap(w)).join(' ');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- storage ----------
const KEY='trench-v1';
const fresh=()=>({daily:{},streak:0,best:0,last:'',tiers:[0,0,0,0,0,0],dives:0,pts:0,qs:0,top:0,finds:[],packs:{},seen:{},learned:{},run:null,rating:1000,buddy:0,set:{sound:true,time:25,names:'',bots:3,lives:2,max:3,turn:8,life:600,topic:'all',len:'7'}});
let S=fresh();
const merge=o=>{const f=fresh();const out=Object.assign(f,o);out.set=Object.assign(fresh().set,o.set);return out};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.daily)S=merge(o)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

// ---------- random ----------
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuf=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];

// ---------- answers ----------
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/['’ʻ]/g,'').replace(/[^a-z0-9+#]+/g,' ').trim();
const slim=s=>s.replace(/^(the|a|an|mt|mount) /,'').replace(/\bsaint\b/g,'st').replace(/ /g,'');
const sing=s=>s.replace(/ies$/,'y').replace(/(ch|sh|x|ss|o)es$/,'$1').replace(/([^s])s$/,'$1');
const all=BANK.map((_,i)=>i);
let W1=null,W2=null;
const boards={};
function board(i){
 if(boards[i])return boards[i];
 const q=BANK[i],b={list:[],map:new Map(),loose:new Map(),word:!!q.r};
 const put=(n,t,alias)=>{const id=b.list.length;b.list.push({n,t});for(const a of [n,...alias]){const k=norm(a);if(!b.map.has(k))b.map.set(k,id)}};
 if(q.r){
  W1=W1||WORDS.split(' ');W2=W2||WORDS2.split(' ');
  const re=q.r==='PAL'?null:new RegExp(q.r),ok=w=>re?re.test(w):w===[...w].reverse().join('');
  const m=W1.filter(ok),n=m.length,k=Math.min(3,Math.max(1,Math.round(n*.03)));
  const c=[Math.max(2,Math.round(n*.05)),0,Math.max(4,Math.round(n*.22)),Math.max(6,Math.round(n*.58)),n-k,n];
  m.forEach((w,j)=>put(w,j<c[0]?0:j<c[2]?2:j<c[3]?3:j<c[4]?4:5,[]));
  W2.filter(ok).forEach(w=>put(w,4,[]));b.ranked=n;
 }else{
  q.a.forEach((g,t)=>g&&g.split(',').forEach(e=>{const [n,...al]=e.split('=');put(n,t,al)}));
  for(const [k,id] of b.map)for(const v of [slim(k),sing(slim(k))])if(!b.loose.has(v))b.loose.set(v,id);
  b.ranked=b.list.length;
 }
 return boards[i]=b;
}
function dist(a,b,max){
 if(Math.abs(a.length-b.length)>max)return 9;
 let p2=[],p=[...Array(b.length+1).keys()];
 for(let i=1;i<=a.length;i++){const c=[i];let lo=i;
  for(let j=1;j<=b.length;j++){const x=a[i-1]===b[j-1]?0:1;c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+x);
   if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],p2[j-2]+1);lo=Math.min(lo,c[j])}
  if(lo>max)return 9;p2=p;p=c}
 return p[b.length];
}
// returns {n,t,id,own} or null
function check(i,text){
 const b=board(i),k=norm(text);if(!k)return null;
 let id=b.map.get(k);
 if(id===undefined&&!b.word){
  const s=slim(k);id=b.loose.get(s);if(id===undefined)id=b.loose.get(sing(s));
  if(id===undefined&&s.length>=5){
   const max=s.length>=9?2:1;let best=max+1,hit,tie=false;
   for(const [v,x] of b.loose){const d=dist(s,v,max);if(d<best){best=d;hit=x;tie=false}else if(d===best&&d<=max&&x!==hit)tie=true}
   if(best<=max&&!tie)id=hit;
  }
 }
 if(id!==undefined)return{...b.list[id],id};
 if((S.learned[BANK[i].p]||[]).includes(k))return{n:text.trim(),t:2,id:'x'+k,own:true};
 return null;
}
const examples=(i,t,n)=>{const b=board(i);return shuf(b.list.slice(0,b.ranked).filter(e=>e.t===t),rng(i*31+t)).slice(0,n).map(e=>title(e.n))};

// ---------- question order ----------
const dayNo=d=>Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-EPOCH)/864e5);
const dayDate=n=>new Date(EPOCH.getFullYear(),EPOCH.getMonth(),EPOCH.getDate()+n);
const today=()=>dayNo(new Date());
const nice=(n,o)=>dayDate(n).toLocaleDateString(undefined,o||{weekday:'long',day:'numeric',month:'long'});
function spread(r){ // every pack spaced evenly, so one dive mixes subjects
 const g={};all.forEach(i=>(g[BANK[i].k]=g[BANK[i].k]||[]).push(i));
 const out=[];for(const k in g)shuf(g[k],r).forEach((i,j)=>out.push([(j+r())/g[k].length,i]));
 return out.sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
}
function daily(n){const per=Math.floor(BANK.length/LEN),c=Math.floor(n/per),o=spread(rng(7919+c*104729));return shuf(o.slice((n-c*per)*LEN,(n-c*per)*LEN+LEN),rng(n+5))}
const seeded=code=>{let h=2166136261;for(const c of code)h=Math.imul(h^c.charCodeAt(0),16777619);return spread(rng(h)).filter((_,i)=>i%5===0).slice(0,LEN)};
function nextUnlimited(topic,not){
 const p=all.filter(i=>(topic==='all'||BANK[i].k===topic)&&!not.includes(i)),pool=p.length?p:all.filter(i=>topic==='all'||BANK[i].k===topic);
 const lo=Math.min(...pool.map(i=>S.seen[BANK[i].p]||0));return pick(pool.filter(i=>(S.seen[BANK[i].p]||0)===lo));
}

// ---------- sound ----------
let ac;
const beep=(f,d=.12,type='sine',v=.12,to)=>{if(!S.set.sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}};
const chime=t=>[0,1,2,3,4,5].slice(0,t+1).forEach((_,i)=>setTimeout(()=>beep(330*Math.pow(1.2,i),.22,'triangle',.14),i*75));

// ---------- drawings ----------
const eye=(x,y,r=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x+1}" cy="${y}" r="${r*.55}" fill="#07303a"/>`;
const ART=[
 `<path d="M8 34q18-10 40-6t42-6q6 8-2 14-22 8-44 5T12 46q-8-4-4-12z" fill="#b07a42"/><path d="M20 38q20-4 34-1M58 32q12 0 22-4" stroke="#7a4d20" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M52 28q-2-12 8-16 2 10-2 15z" fill="#4fa06a"/>`,
 `<path d="M70 32l20-14q-4 14 0 28z" fill="#b92a18"/><path d="M8 32q26-26 66 0-40 26-66 0z" fill="#e8452f"/><path d="M34 19q12-10 20-2" fill="#b92a18"/><path d="M36 24q8 8 0 17M48 24q6 8 0 16" stroke="#ff9c8a" stroke-width="3" fill="none"/>${eye(20,29,4)}`,
 [[14,16],[46,10],[30,32],[64,28],[14,48],[50,48]].map(([x,y])=>`<path d="M${x+18} ${y}l9-6v12z" fill="#0b7f8c"/><ellipse cx="${x+9}" cy="${y}" rx="11" ry="6" fill="#27b3bf"/>${eye(x+3,y-1,2)}`).join(''),
 `<path d="M24 30L10 6l20 14L38 2l8 16L62 4l-2 18 20-8-14 18 14 16-20-6 2 16-16-12-8 14-6-15-20 13z" fill="#ffb20f"/><path d="M12 34q22-22 50-2l22-12q-4 14 0 26L62 36Q34 56 12 34z" fill="#c8551b"/><path d="M32 23v22M44 23v22M56 27v13" stroke="#fff1d6" stroke-width="4"/>${eye(21,31,4)}`,
 `<path d="M40 14Q40 0 22 4" stroke="#d9c7ff" stroke-width="3" fill="none"/><circle cx="18" cy="7" r="7" fill="#fff3a6"/><path d="M74 34l18-12v26z" fill="#4a2a86"/><path d="M12 38q8-26 38-24 28 4 30 20-2 22-34 24Q18 58 12 38z" fill="#6a3fb5"/><path d="M12 38q16 4 30 0-6 16-22 14-6-4-8-14z" fill="#1a0b33"/><path d="M15 39l4 7 4-6 4 7 4-7 4 6 3-7" fill="#fff"/>${eye(36,27,5)}`,
 `<circle cx="48" cy="32" r="30" fill="#ffd9d2"/><path d="M76 20q-16-14-36-4-24 12-20 34 14 2 16-8 12 6 20-4 14 2 20-18z" fill="#ff6a55"/><path d="M36 22q8 8 4 20M46 17q9 9 6 22M56 15q9 8 7 19" stroke="#c8321f" stroke-width="3" fill="none"/><path d="M78 20Q92 10 94 2M78 22q14-2 18-8" stroke="#c8321f" stroke-width="2.5" fill="none"/><path d="M40 44l-4 10M50 42l-2 11M60 38l2 11M22 50L8 58l4-14z" stroke="#c8321f" stroke-width="3" fill="#ff6a55"/>${eye(70,21,4)}`];
const art=t=>`<svg viewBox="0 0 100 64" aria-hidden="true">${ART[t]}</svg>`;
const PUFF=`<svg viewBox="0 0 200 180" aria-hidden="true"><g fill="#c97a0a">${[...Array(18)].map((_,i)=>`<path d="M93 26l7-22 7 22z" transform="rotate(${i*20} 100 92)"/>`).join('')}</g><path d="M164 92l34-24v48z" fill="#c97a0a"/><circle cx="100" cy="92" r="68" fill="#ffb20f"/><path d="M36 112a68 68 0 0 0 128 0q-64 26-128 0z" fill="#fff3d9"/><circle cx="72" cy="78" r="14" fill="#fff"/><circle cx="126" cy="78" r="14" fill="#fff"/><circle cx="75" cy="80" r="7" fill="#07303a"/><circle cx="123" cy="80" r="7" fill="#07303a"/><ellipse cx="99" cy="110" rx="11" ry="9" fill="#a33413"/></svg>`;

// ---------- ocean scene ----------
const cv=$('#sea'),cx=cv.getContext('2d');let vw=0,vh=0,depth=0,goal=0,maxD=7000,lift=.62,sky=true,side=false,off=0;
const bub=[...Array(26)].map(()=>[Math.random(),Math.random(),1+Math.random()*4,Math.random()]);
const swim=[...Array(16)].map((_,i)=>({x:Math.random(),d:.05+i*.06,v:(.008+Math.random()*.02)*(i%2?1:-1),s:.5+Math.random()*.9}));
const stops=[[0,[52,196,200]],[.12,[15,143,156]],[.35,[8,88,112]],[.62,[7,48,72]],[1,[4,18,30]]];
const tone=f=>{f=Math.max(0,Math.min(1,f));for(let i=1;i<stops.length;i++)if(f<=stops[i][0]){const [a,A]=stops[i-1],[b,B]=stops[i],k=(f-a)/(b-a);return A.map((v,j)=>Math.round(v+(B[j]-v)*k))}return stops.at(-1)[1]};
const rgb=(c,a=1)=>`rgba(${c},${a})`;
function size(){const r=Math.min(2,devicePixelRatio||1);vw=innerWidth;vh=innerHeight;cv.width=vw*r;cv.height=vh*r;cx.setTransform(r,0,0,r,0,0)}
addEventListener('resize',size);size();
const shape=(x,y,s,fn)=>{cx.save();cx.translate(x,y);cx.scale(s,Math.abs(s));fn();cx.restore()};
const blob=(c,...e)=>{cx.fillStyle=c;for(const [x,y,a,b,r=0] of e){cx.beginPath();cx.ellipse(x,y,a,b,r,0,7);cx.fill()}};
const poly=(c,p)=>{cx.fillStyle=c;cx.beginPath();p.forEach(([x,y],i)=>i?cx.lineTo(x,y):cx.moveTo(x,y));cx.closePath();cx.fill()};
function buddy(k,t){
 const w=Math.sin(t*3);
 if(k===1){blob('#ffb20f',[0,0,7,12],[5,-14,8,6]);poly('#ffb20f',[[10,-14],[20,-12],[10,-9]]);blob('#07303a',[7,-15,1.6,1.6]);cx.strokeStyle='#ffb20f';cx.lineWidth=5;cx.beginPath();cx.moveTo(0,10);cx.quadraticCurveTo(2,24,-7,20);cx.stroke()}
 if(k===2){blob('#7cc58a',[17,-2,7,6],[8,10+w*3,10,4,.6],[-10,9-w*3,8,4,-.5]);blob('#3c7d4c',[0,0,16,11]);blob('#5ea26c',[-4,-2,5,4],[6,-2,4,4]);blob('#07303a',[19,-3,1.5,1.5])}
 if(k===3){blob('#ff8fa3',[0,-6,12,13]);cx.strokeStyle='#ff8fa3';cx.lineWidth=4;cx.lineCap='round';for(let i=-2;i<3;i++){cx.beginPath();cx.moveTo(i*4,4);cx.quadraticCurveTo(i*6,14,i*7+w*3,20);cx.stroke()}blob('#07303a',[4,-6,2,2],[-3,-6,2,2])}
 if(k===4){poly('#dff3ff',[[22,0],[0,-20-w*4],[-14,0],[0,20+w*4]]);cx.strokeStyle='#dff3ff';cx.lineWidth=2;cx.beginPath();cx.moveTo(-14,0);cx.lineTo(-34,w*3);cx.stroke()}
 if(k===5){blob('#c9d8e6',[0,0,22,10]);poly('#c9d8e6',[[-18,0],[-32,-9],[-30,9]]);poly('#fff3d9',[[20,-4],[48,-10],[21,0]]);blob('#07303a',[13,-2,1.8,1.8])}
 if(k===6){blob('rgba(255,220,120,.25)',[0,0,26,26]);cx.strokeStyle='#ffcf4a';cx.lineWidth=8;cx.lineCap='round';cx.beginPath();cx.arc(0,6,11,3.4,6.1);cx.stroke();blob('#07303a',[11,0,2,2])}
}
let last=0;
function frame(ms){
 const t=ms/1000,dt=Math.min(.05,t-last);last=t;
 const ease=calm?1:Math.min(1,dt*2.2);depth+=(goal-depth)*ease;off+=((sky?0:1700)-off)*ease;maxD=7000+off;const at=depth+off;
 const span=2300,top=at-span*Math.max(.3,lift)*.9; // metres shown on screen
 const Y=m=>(m-top)/span*vh;
 const g=cx.createLinearGradient(0,0,0,vh);[0,.5,1].forEach(k=>g.addColorStop(k,rgb(tone((top+span*k)/maxD))));
 cx.fillStyle=g;cx.fillRect(0,0,vw,vh);
 const f=at/maxD,sunY=Y(0);
 if(sunY>-vh*.9){const a=Math.max(0,.2*(1-Math.max(0,top)/1600));const rg=cx.createLinearGradient(0,sunY,0,sunY+vh*.95);rg.addColorStop(0,`rgba(230,255,240,${a})`);rg.addColorStop(1,'rgba(230,255,240,0)');cx.fillStyle=rg;for(let i=0;i<5;i++){const x=vw*(.1+i*.22)+Math.sin(t*.3+i)*14;cx.beginPath();cx.moveTo(x,sunY);cx.lineTo(x+vw*.07,sunY);cx.lineTo(x+vw*.02+vw*.16,sunY+vh*.95);cx.lineTo(x-vw*.12,sunY+vh*.95);cx.fill()}}
 if(sunY>0){cx.fillStyle='#ffe9b8';cx.fillRect(0,0,vw,sunY);blob('#ff8a5c',[vw*.78,sunY,Math.min(70,vw*.13),Math.min(70,vw*.13)]);cx.fillStyle=rgb(tone(0));cx.beginPath();cx.moveTo(0,sunY+40);for(let x=0;x<=vw+20;x+=20)cx.lineTo(x,sunY+Math.sin(x*.025+t*1.4)*6);cx.lineTo(vw,sunY+40);cx.fill()}
 for(const s of swim){s.x+=s.v*dt;if(s.x>1.2)s.x=-.2;if(s.x<-.2)s.x=1.2;const y=Y(s.d*maxD);if(y<-60||y>vh+60)continue;const c=rgb(tone(s.d+.22),.75),glow=s.d>.6;
  shape(s.x*vw,y,s.s*(s.v>0?1:-1),()=>{if(s.d<.35){for(let i=0;i<5;i++){const a=(i*37)%60-30,b=(i*23)%34-17;blob(c,[a,b,11,5]);poly(c,[[a-9,b],[a-18,b-6],[a-18,b+6]])}}
   else if(s.d<.6){blob(c,[0,0,46,17]);poly(c,[[-40,0],[-66,-17],[-66,17]]);poly(c,[[-6,-14],[8,-32],[14,-12]])}
   else{blob(c,[0,0,30,20]);poly(c,[[-26,0],[-46,-14],[-46,14]]);if(glow){blob(`rgba(255,240,150,${.55+.35*Math.sin(t*2+s.x*9)})`,[38,-20,5,5]);cx.strokeStyle=c;cx.lineWidth=2;cx.beginPath();cx.moveTo(16,-14);cx.quadraticCurveTo(26,-30,37,-22);cx.stroke()}}})}
 const bed=Y(maxD+260);if(bed<vh){cx.fillStyle='#0b2430';cx.beginPath();cx.moveTo(0,vh);for(let x=0;x<=vw+30;x+=30)cx.lineTo(x,bed+Math.sin(x*.013)*22+Math.sin(x*.05)*7);cx.lineTo(vw,vh);cx.fill()}
 const small=side&&vw<1000,seen=window.visualViewport?visualViewport.height:vh,kb=seen<vh-120;
 const sx=vw*(vw>1000?.84:small?.8:.5),sy=(small?Math.max(74,vh*.1):kb?seen-52:vh*lift)+Math.sin(t*1.3)*5,k=small?.62:Math.min(1.25,Math.max(.8,vw/480));
 if(show){
  if(f>.25){const l=cx.createLinearGradient(sx,0,sx+300*k,0);l.addColorStop(0,`rgba(255,245,190,${Math.min(.4,f*.6)})`);l.addColorStop(1,'rgba(255,245,190,0)');poly(l,[[sx+50*k,sy-4],[sx+320*k,sy-70*k],[sx+320*k,sy+100*k],[sx+50*k,sy+10]])}
  shape(sx-86*k,sy-18*k+Math.sin(t*1.7)*7,k,()=>buddy(S.buddy,t));
  shape(sx,sy,k,()=>{cx.rotate(calm?0:Math.max(-.1,Math.min(.35,(goal-depth)/2500)));
   poly('#a92f1d',[[-46,0],[-66,-17],[-66,17]]);cx.fillStyle='#a92f1d';cx.fillRect(-12,-44,24,20);cx.fillRect(2,-60,5,18);cx.fillRect(2,-60,15,5);
   blob('#e8452f',[0,0,56,29]);cx.save();cx.beginPath();cx.ellipse(0,0,56,29,0,0,7);cx.clip();cx.fillStyle='#fff1e6';cx.fillRect(-60,9,120,30);cx.restore();
   blob('#07303a',[24,-5,14,14],[-6,-5,10,10],[-29,-4,7,7]);blob('#ffe9a8',[24,-5,10,10],[-6,-5,7,7],[-29,-4,4.5,4.5]);blob('#fff',[21,-9,3,3]);
   cx.save();cx.translate(-68,0);cx.scale(1,Math.cos(t*(9+(goal-depth)*.02)));cx.fillStyle='#ffb20f';cx.fillRect(-4,-20,8,40);cx.restore()});
 }
 for(const b of bub){b[1]-=dt*(.03+b[3]*.06)-((goal-depth)*-dt*.0002);if(b[1]<-.05)b[1]=1.05;cx.strokeStyle='rgba(235,255,250,.4)';cx.lineWidth=1.5;const by=b[1]*vh;if(by<sunY+20)continue;cx.beginPath();cx.arc(b[0]*vw+Math.sin(t+b[3]*9)*6,by,b[2],0,7);cx.stroke()}
 requestAnimationFrame(frame);
}
let show=true;

// ---------- routing ----------
let G=null,P=null,tick=0;
const stop=()=>{clearInterval(tick);tick=0};
const page=(html,o={})=>{stop();P=null;show=o.sub!==false;lift=o.lift||.62;goal=o.depth??0;sky=!!o.sky;side=!!o.side;ui.innerHTML=html;ui.scrollTop=0;const h=ui.querySelector('h1,h2');if(h&&o.focus!==false){h.tabIndex=-1;h.style.outline='none';h.focus({preventScroll:true})}};
const head=(t,s='')=>`<div class="on"><button class="ghost" data-a="home">‹ Surface</button><h2>${t}</h2>${s?`<p class="soft" style="margin-top:6px">${s}</p>`:''}</div>`;
const live=s=>{$('#live').textContent=s};

function home(){
 G=null;const n=today(),d=S.daily[n],r=S.run,st=streak();
 page(`<div class="col wide"><div class="on" style="min-height:min(37vh,330px)"><h1>Trench</h1><p style="font-size:19px;font-weight:600;max-width:22em;color:#07303a">Everyone knows the obvious answer. The rare one takes you deeper.</p></div>
 <div class="card" style="display:grid;gap:12px"><div class="bar"><div><h3>Daily dive</h3><span class="soft">${nice(n)}</span></div><span class="soft" style="text-align:right">${st?`${st}-day streak`:'No streak yet'}</span></div>
 ${d?`<div class="bar"><div class="num" style="font-size:36px">${fmt(d.s*10)} m</div><button data-a="day" data-v="${n}">See results</button></div>`:`<button class="go big" data-a="daily">${r&&r.mode==='daily'&&r.day===n?`Resume at question ${r.i+1}`:'Dive'}</button>`}
 ${r&&!(r.mode==='daily')?`<button class="quiet" data-a="resume">Resume ${esc(r.title)} (question ${r.i+1})</button>`:''}</div>
 <div class="menu">${[['unlimited','Unlimited','Keep diving on any topic'],['party','Puffer party','Pass it on before it pops'],['packs','Themed packs',`${Object.keys(PACKS).length} packs, each with a goal`],['archive','Archive','Every past daily dive'],['challenge','Challenge','Same seven, by code'],['mine','My dives','Stats, finds and buddies']].map(([a,b,c])=>`<button data-a="${a}"><b>${b}</b><span>${c}</span></button>`).join('')}</div>
 <div class="links on"><button class="ghost" data-a="how">How to play</button><button class="ghost" data-a="settings">Settings</button></div></div>`,{lift:.36,focus:false,sky:true});
}
const streak=()=>{const n=today();return S.last!==''&&(S.last===n||S.last===n-1)?S.streak:0};

// ---------- solo dives ----------
function begin(o){
 G=Object.assign({i:0,picks:[],tries:[],sonar:1,limit:25,end:0},o);S.run=G.mode==='challenge'||G.mode==='daily'||G.mode==='pack'||G.mode==='archive'||G.mode==='unlimited'?G:null;save();play();
}
const total=()=>G.picks.reduce((a,p)=>a+p.s,0);
const deep=()=>G.mode==='pack'?Math.min(7000,total()*2.4):G.endless?total()*10%7000:total()*10;
function play(){
 page(`<div class="col"><div class="bar on"><button class="ghost" data-a="quit" aria-label="Leave this dive">✕ Leave</button><span id="where" style="font-weight:700"></span><span id="dep" class="num" style="font-size:24px"></span></div>
 <div class="card" style="display:grid;gap:12px"><div class="timer" id="tm"><i></i></div><div class="prompt" id="pr"></div>
 <form class="ans" id="fm"><input id="in" aria-label="Your answer" placeholder="Your answer" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="70"><button class="go" id="dv">Dive</button></form>
 <div class="bar" id="mid"><div class="msg" id="ms"></div><div style="flex:none"><button class="ghost" type="button" data-a="sonar" id="so">Sonar</button><button class="ghost" type="button" data-a="skip" id="sk">Skip</button></div></div>
 <div id="out" class="hide" style="display:grid;gap:12px"></div></div></div>`,{lift:.7,depth:deep(),focus:false});
 $('#fm').onsubmit=e=>{e.preventDefault();G.state==='ask'?answer():G.state==='shown'&&next()};
 ask();
}
function ask(){
 if(!G.endless&&G.i>=G.qs.length)return finish();
 if(G.endless&&G.i>=G.qs.length)G.qs.push(nextUnlimited(G.topic,G.qs));
 const i=G.qs[G.i];G.state='ask';G.tries=G.resumed?G.tries:[];
 S.seen[BANK[i].p]=(S.seen[BANK[i].p]||0)+(G.resumed?0:1);
 if(!G.resumed||!G.end){G.end=Date.now()+READ+G.limit*1000;G.hint='';G.used=false}G.resumed=false;save();
 $('#where').textContent=G.endless?`Question ${G.i+1}`:`${G.i+1} of ${G.qs.length}`;$('#dep').textContent=fmt(total()*10)+' m';
 $('#pr').textContent=BANK[i].p;live(BANK[i].p);const f=$('#in');f.value='';f.readOnly=false;$('#dv').textContent='Dive';$('#dv').classList.remove('hide');$('#ms').textContent=G.hint||'';$('#ms').className='msg';
 $('#mid').classList.remove('hide');$('#out').classList.add('hide');$('#so').classList.toggle('hide',!G.sonar);
 f.focus({preventScroll:true});stop();$('#tm').classList.toggle('hide',!G.limit);
 if(G.limit){let sec=99;const run=()=>{if(G.state!=='ask')return;const left=G.end-Date.now(),k=Math.max(0,Math.min(1,left/(G.limit*1000)));$('#tm').firstChild.style.transform=`scaleX(${k})`;$('#tm').classList.toggle('low',left<6000);const s=Math.ceil(left/1000);if(s<sec&&s<=5&&s>0)beep(520,.06,'square',.04);sec=s;
   if(left<=0){const t=$('#in').value.trim(),c=t&&check(i,t);c?land(c):land(null)}};tick=setInterval(run,80);run()}
}
function answer(){
 const f=$('#in'),t=f.value.trim();if(!t)return;const i=G.qs[G.i],c=check(i,t);
 if(c)return land(c);
 if(!G.tries.includes(t))G.tries.push(t);save();beep(160,.18,'sawtooth',.06);
 $('#ms').className='msg bad';$('#ms').textContent=BANK[i].r?(norm(t)&&fits(i,norm(t))?'Not in my dictionary. Try another.':'That doesn’t fit the prompt.'):'No echo on that one. Try again.';live($('#ms').textContent);f.select();
}
const fits=(i,w)=>{const r=BANK[i].r;return r==='PAL'?w===[...w].reverse().join(''):new RegExp(r).test(w)};
function sonar(){
 if(G.state!=='ask'||!G.sonar)return;G.sonar=0;G.used=true;const L=board(G.qs[G.i]).list.filter((e,x)=>e.t===4&&x<board(G.qs[G.i]).ranked),A=L.length?L:board(G.qs[G.i]).list.filter(e=>e.t>=3),e=pick(A);
 G.hint=`Deep find: ${e.n.split(' ').map(w=>w[0].toUpperCase()+' _'.repeat(Math.min(12,w.length-1))).join('   ')} (half points)`;$('#ms').className='msg';$('#ms').textContent=G.hint;$('#so').classList.add('hide');beep(900,.7,'sine',.12,600);save();$('#in').focus({preventScroll:true});
}
function land(c){
 stop();const i=G.qs[G.i],T=c?TIERS[c.t]:null,s=c?Math.round(T.p*(G.used?.5:1)):0,typed=$('#in').value.trim();
 const p={q:i,p:BANK[i].p,a:c?(c.own?c.n:title(c.n)):'',t:c?c.t:-1,s,tries:G.tries.slice(0,6),h:G.used?1:0};G.picks.push(p);G.state='shown';
 S.qs++;S.pts+=s;if(c)S.tiers[c.t]++;
 if(c&&c.t===5&&!S.finds.some(x=>x[0]===p.a&&x[1]===p.p))S.finds.unshift([p.a,p.p,Date.now()]);
 G.i++;G.end=0;save();goal=deep();$('#dep').textContent=fmt(total()*10)+' m';
 $('#in').readOnly=true;$('#mid').classList.add('hide');$('#dv').textContent='Next';
 const best=examples(i,5,4),o=$('#out');o.classList.remove('hide');
 o.innerHTML=(c?`<div class="tier"><div>${art(c.t)}</div><div><h3 class="t${c.t}">${TIERS[c.t].n}</h3><b>${esc(p.a)}</b><div class="soft" style="font-size:15px;line-height:1.35">${c.own?'Accepted because you taught it to me.':T.d}</div></div><div class="pts t${c.t}">+${s}</div></div>`
  :`<div><h3>No answer landed</h3><p class="soft">You hold at ${fmt(total()*10)} m.</p></div>`)+`<p style="font-size:15px"><b>Abyssal here:</b> ${best.map(esc).join(', ')}</p>`+(G.endless?'<button class="quiet" type="button" data-a="stop">Surface and see results</button>':'');
 live(c?`${TIERS[c.t].n}, ${s} points`:'No answer');c?chime(c.t):beep(200,.4,'sine',.1,90);
}
function next(){beep(420,.08,'triangle',.08);ask()}
function finish(){
 stop();const g=G,s=total(),done=g.picks.length;S.run=null;
 if(!done){save();return home()}
 const rec={s,k:g.picks.map(p=>({p:p.p,q:p.q,a:p.a,t:p.t,s:p.s,tries:p.tries,h:p.h}))};
 if(g.mode==='daily'){S.daily[g.day]=rec;S.streak=S.last===g.day-1?S.streak+1:1;S.last=g.day;S.best=Math.max(S.best,S.streak)}
 if(g.mode==='archive')S.daily[g.day]=Object.assign(rec,{late:1});
 if(g.mode==='pack')S.packs[g.pack]={s,n:done,best:Math.max(s,(S.packs[g.pack]||{}).best||0)};
 S.dives++;if(done===LEN)S.top=Math.max(S.top,s);save();results(rec,g);
}
const VERD=[[0,'Paddling'],[1500,'Snorkel depth'],[2500,'Proper dive'],[3500,'Twilight zone'],[4500,'Midnight zone'],[5500,'Trench explorer'],[6500,'Nearly the seabed'],[7000,'The very bottom']];
let R=null;
function results(rec,g){
 R={rec,g};const n=rec.k.length,m=rec.s*10,v=VERD.filter(x=>m/n*7>=x[0]).at(-1)[1];
 const mode={daily:`Daily dive, ${g.day!=null?nice(g.day,{day:'numeric',month:'short'}):''}`,archive:`Archive, ${g.day!=null?nice(g.day,{day:'numeric',month:'short',year:'numeric'}):''}`,challenge:`Challenge ${g.code||''}`,pack:PACKS[g.pack]?.[0],unlimited:'Unlimited'}[g.mode];
 const past=Object.values(S.daily),avg=past.length>1?past.reduce((a,x)=>a+x.s,0)/past.length*10:0;
 page(`<div class="col"><div class="on"><button class="ghost" data-a="${g.back||'home'}">‹ ${g.back==='archive'?'Archive':'Surface'}</button><p style="font-weight:700">${esc(mode)}</p><div class="num" style="font-size:clamp(56px,18vw,84px)">${fmt(m)} m</div><h3>${v}</h3>
 <p class="soft" style="margin-top:6px">${rec.s} of ${n*100} points${n===LEN&&avg?`. Your daily average is ${fmt(avg)} m`:''}${g.vs!=null?`. ${rec.s>g.vs?`You beat their ${fmt(g.vs*10)} m`:rec.s===g.vs?'A dead heat':`They reached ${fmt(g.vs*10)} m`}`:''}</p></div>
 ${g.mode==='pack'?packMeter(g.pack,rec.s,n):''}
 <div class="row"><button class="go" data-a="copy">Copy result</button>${g.mode==='unlimited'?'<button data-a="again">Dive again</button>':g.mode==='daily'?'<button data-a="unlimited">Keep diving</button>':g.mode==='challenge'?'<button data-a="challenge">New challenge</button>':g.mode==='pack'?'<button data-a="packs">All packs</button>':'<button data-a="archive">Pick another day</button>'}</div>
 <div class="card"><h3 style="margin-bottom:4px">Tap a question for the full board</h3>${rec.k.map((k,x)=>`<details class="res" data-x="${x}"><summary><b class="${k.t<0?'tx':'t'+k.t}">${k.a?esc(k.a):'No answer'}</b><span class="soft" style="font-size:15px;line-height:1.3">${esc(k.p)}</span><span class="pts ${k.t<0?'tx':'t'+k.t}">${k.s}</span></summary><div class="lst"></div></details>`).join('')}</div></div>`,{depth:Math.min(7000,m/n*7),lift:.3,side:true});
 ui.querySelectorAll('.res').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)fill(d)}));
}
const bankAt=k=>BANK[k.q]&&BANK[k.q].p===k.p?k.q:BANK.findIndex(q=>q.p===k.p);
function fill(d){
 const k=R.rec.k[+d.dataset.x],i=bankAt(k),o=d.querySelector('.lst');if(i<0){o.textContent='This question has since been replaced.';return}
 const b=board(i),L=b.list.slice(0,b.ranked),miss=(k.tries||[]).filter(t=>!check(i,t));
 o.innerHTML=[5,4,3,2,1,0].map(t=>{const m=L.filter(e=>e.t===t);if(!m.length)return'';const s=(b.word?m.slice(0,40):m).map(e=>esc(title(e.n))).join(', ');return`<p style="margin-bottom:10px"><b class="t${t}">${TIERS[t].n}, ${TIERS[t].p}</b>${s}${b.word&&m.length>40?` and ${fmt(m.length-40)} more`:''}</p>`}).join('')
 +(miss.length&&!b.word?`<p><b>I turned these down. If one is right, teach me:</b></p><div class="row" style="margin-top:6px">${miss.map(t=>`<button class="quiet" data-a="teach" data-x="${d.dataset.x}" data-v="${esc(t)}">Accept “${esc(t)}”</button>`).join('')}</div>`:'');
}
function teach(x,t){
 const k=R.rec.k[x],L=S.learned[k.p]=S.learned[k.p]||[];if(!L.includes(norm(t)))L.push(norm(t));
 if(k.s<30){const add=30-k.s;k.s=30;k.t=2;k.a=t;R.rec.s+=add;S.pts+=add;S.tiers[2]++;if(R.rec.k.length===LEN)S.top=Math.max(S.top,R.rec.s);if(R.g.mode==='pack'&&S.packs[R.g.pack]){const p=S.packs[R.g.pack];p.s=R.rec.s;p.best=Math.max(p.best,p.s)}}
 save();const y=ui.scrollTop;results(R.rec,R.g);ui.scrollTop=y;
}
function shareText(){
 const {rec,g}=R,m=fmt(rec.s*10);const row=rec.k.map(k=>k.t<0?'⬜':EMO[k.t]).join('').match(/(?:.{1,10})/gu).join('\n');
 return `Trench ${g.mode==='daily'||g.mode==='archive'?'#'+(g.day+1):g.mode==='challenge'?g.code:g.mode==='pack'?PACKS[g.pack][0]:'unlimited'}\n${m} m deep\n${row}`+(g.mode==='challenge'?`\nBeat me: ${g.code}-${rec.s}`:'');
}
async function copy(txt,btn){try{await navigator.clipboard.writeText(txt);btn.textContent='Copied'}catch(e){const a=document.createElement('textarea');a.value=txt;a.rows=5;a.readOnly=true;btn.after(a);a.select();btn.textContent='Select and copy'}}

// ---------- menus ----------
const opts=(a,v)=>a.map(([x,l])=>`<option value="${x}"${String(x)===String(v)?' selected':''}>${l}</option>`).join('');
const TIMES=[[25,'25 seconds'],[45,'45 seconds'],[90,'90 seconds'],[0,'No timer']];
function unlimited(){page(`<div class="col">${head('Unlimited','Fresh questions come first. Repeats only return once you have seen the rest.')}<div class="card"><div class="opt"><label for="u1">Topic</label><select id="u1" data-s="topic">${opts([['all','Everything'],...Object.entries(PACKS).map(([k,v])=>[k,v[0].replace('&','&amp;')])],S.set.topic)}</select></div><div class="opt"><label for="u2">Length</label><select id="u2" data-s="len">${opts([['7','7 questions'],['15','15 questions'],['0','Endless']],S.set.len)}</select></div><div class="opt"><label for="u3">Timer</label><select id="u3" data-s="time">${opts(TIMES,S.set.time)}</select></div><button class="go big" data-a="ugo" style="margin-top:10px">Dive</button></div></div>`)}
function goUnlimited(){const n=+S.set.len,q=[];if(n)for(let i=0;i<n;i++)q.push(nextUnlimited(S.set.topic,q));begin({mode:'unlimited',title:'Unlimited',qs:q,endless:!n,topic:S.set.topic,limit:+S.set.time})}
const packQs=k=>shuf(all.filter(i=>BANK[i].k===k),rng(k.length*977+k.charCodeAt(0))).slice(0,30);
const packMeter=(k,s,n)=>{const [,g,max,u]=PACKS[k],f=Math.min(1,s/(packQs(k).length*70));return`<div class="card" style="display:grid;gap:8px"><h3>${g}</h3><div class="meter"><i style="width:${f*100}%"></i></div><p>${fmt(max*f)} of ${fmt(max)} ${u}${f>=1?'. Goal reached!':''}</p></div>`};
function packs(){page(`<div class="col">${head('Themed packs','Average 70 points a question and you reach the goal.')}${Object.entries(PACKS).map(([k,[n,g,max,u]])=>{const q=packQs(k).length,r=S.run&&S.run.pack===k?S.run:null,p=S.packs[k],s=r?r.picks.reduce((a,x)=>a+x.s,0):p?p.best:0,f=Math.min(1,s/(q*70));return`<button class="pack" data-a="pack" data-v="${k}"><span class="bar"><b class="num" style="font-size:22px">${n.replace('&','&amp;')}</b><span class="soft" style="font-size:14px">${r?`At ${r.i+1} of ${q}`:p?`Best ${p.best}`:`${q} questions`}</span></span><span class="soft" style="font-weight:500;font-size:15px">${g}: ${fmt(max*f)} of ${fmt(max)} ${u}</span><span class="meter"><i style="width:${f*100}%"></i></span></button>`}).join('')}</div>`,{sub:false,depth:900})}
let month=null;
function archive(){
 const n=today(),d=dayDate(n);month=month||[d.getFullYear(),d.getMonth()];const [y,m]=month,first=new Date(y,m,1),days=new Date(y,m+1,0).getDate();let c='';
 for(let i=0;i<first.getDay();i++)c+='<i></i>';
 for(let i=1;i<=days;i++){const x=dayNo(new Date(y,m,i)),r=S.daily[x],off=x<0||x>n;c+=`<button data-a="day" data-v="${x}" ${off?'disabled':''} class="${r?'done':''} ${x===n?'now':''}">${i}<small>${r?fmt(r.s*10):'&nbsp;'}</small></button>`}
 page(`<div class="col">${head('Archive','Catch up on any day. Late dives don’t change your streak.')}<div class="card" style="display:grid;gap:12px"><div class="bar"><button class="quiet" data-a="mon" data-v="-1" aria-label="Previous month" ${dayNo(first)<=0?'disabled':''}>‹</button><h3>${first.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h3><button class="quiet" data-a="mon" data-v="1" aria-label="Next month" ${dayNo(new Date(y,m+1,1))>n?'disabled':''}>›</button></div><div class="cal">${['S','M','T','W','T','F','S'].map(x=>`<span>${x}</span>`).join('')}${c}</div></div></div>`,{sub:false,depth:1500});
}
function day(x){const n=today(),r=S.daily[x];if(r)return results(r,{mode:r.late?'archive':'daily',day:x,back:x===n&&!r.late?'home':'archive'});if(x===n)return goDaily();begin({mode:'archive',day:x,title:'the archive',qs:daily(x),limit:25,back:'archive'})}
function goDaily(){const n=today();if(S.daily[n])return day(n);if(S.run&&S.run.mode==='daily'&&S.run.day===n)return resume();begin({mode:'daily',day:n,title:'daily dive',qs:daily(n),limit:25})}
function resume(){G=S.run;if(!G)return home();G.resumed=!!G.end;if(G.mode!=='daily'&&G.end){G.end=Date.now()+READ+G.limit*1000}play()}
const newCode=()=>[...Array(4)].map(()=>pick([...'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'])).join('');
let ch=null;
function challenge(){ch=newCode();page(`<div class="col">${head('Challenge','A code always gives the same seven questions, on any device running this game. No connection needed.')}<div class="card" style="display:grid;gap:12px"><h3>Start one</h3><div class="bar"><div class="num" style="font-size:44px;letter-spacing:.06em">${ch}</div><button class="go" data-a="cgo" data-v="${ch}">Dive</button></div><p class="soft">Afterwards, copy your result to send the code and your score.</p></div><form class="card" id="cf" style="display:grid;gap:12px"><h3>Answer one</h3><label for="cc" class="soft">Code from a friend, such as K7FP-412</label><input id="cc" autocomplete="off" autocapitalize="characters" maxlength="9" placeholder="K7FP-412"><div class="msg bad" id="cm"></div><button>Take the challenge</button></form></div>`);
 $('#cf').onsubmit=e=>{e.preventDefault();const m=$('#cc').value.toUpperCase().trim().match(/^([A-Z0-9]{4})(?:[-\s]+(\d{1,3}))?$/);if(!m||+m[2]>700)return $('#cm').textContent='That code should be four letters or digits, then the score.';goChallenge(m[1],m[2]==null?null:+m[2])}}
const goChallenge=(code,vs=null)=>begin({mode:'challenge',code,vs,title:'challenge '+code,qs:seeded(code),limit:25});
function mine(){
 const max=Math.max(1,...S.tiers),t=Math.max(S.best,streak()),played=Object.values(S.daily).filter(x=>!x.late).length;
 page(`<div class="col">${head('My dives')}<div class="card"><div class="stats">${[[streak(),'day streak'],[S.best,'longest streak'],[played,'daily dives'],[fmt(S.top*10)+' m','deepest dive'],[S.qs?(S.pts/S.qs).toFixed(0):0,'points a question'],[S.rating,'party rating']].map(([a,b])=>`<div><div class="num">${a}</div><span>${b}</span></div>`).join('')}</div></div>
 <div class="card"><h3 style="margin-bottom:10px">Where your answers land</h3><div class="dist">${TIERS.map((T,i)=>`<span>${T.n}</span><i class="b${i}" style="width:${S.tiers[i]/max*100}%"></i><b>${S.tiers[i]}</b>`).join('')}</div></div>
 <div class="card"><h3>Dive buddies</h3><p class="soft" style="margin:4px 0 10px">Unlocked by your longest daily streak.</p><div class="dex">${BUDDIES.map(([n,d],i)=>`<button data-a="buddy" data-v="${i}" class="${S.buddy===i?'sel':''}" ${t<d?'disabled':''}>${n}<br><span class="soft">${t<d?d+' days':S.buddy===i?'Diving with you':'Choose'}</span></button>`).join('')}</div></div>
 <div class="card"><h3>Abyssal finds</h3>${S.finds.length?S.finds.slice(0,60).map(f=>`<p style="margin-top:10px"><b>${esc(f[0])}</b><br><span class="soft" style="font-size:15px">${esc(f[1])}</span></p>`).join(''):'<p class="soft" style="margin-top:6px">None yet. Land a 100-point answer and it is logged here for good.</p>'}</div></div>`,{lift:.24,depth:700,side:true});
}
function how(){page(`<div class="col">${head('How to play')}<div class="card" style="display:grid;gap:12px"><p>You get <b>seven prompts</b> and <b>25 seconds</b> for each. Any correct answer counts, but the rarer it is, the more it scores. Every point takes you ten metres down, so a perfect dive reaches 7,000 m.</p>${TIERS.map((T,i)=>`<div class="tier"><div>${art(i)}</div><div><b class="t${i}">${T.n}</b><div class="soft" style="font-size:15px;line-height:1.35">${T.d}</div></div><div class="pts t${i}">${T.p}</div></div>`).join('')}</div>
 <div class="card" style="display:grid;gap:10px"><h3>Good to know</h3><p><b>Wrong answers are free.</b> You can keep trying until the clock runs out. Small typos are fixed for you.</p><p><b>Sonar</b> works once a dive. It outlines a Deep find, and that question then pays half.</p><p><b>Turned down unfairly?</b> Open the question on the results page and accept your answer. It scores 30, and I remember it.</p><p><b>Rarity is my estimate.</b> With no server there are no live player counts, so tiers come from how well known each answer is.</p><p><b>Puffer party:</b> answer to pass the fish. Repeats are refused. If it pops on your turn you lose a life, and rare answers fill the bar that earns one back.</p></div></div>`,{sub:false,depth:600})}
function settings(){page(`<div class="col">${head('Settings')}<div class="card"><div class="opt"><label for="s1">Sound</label><select id="s1" data-s="sound">${opts([['true','On'],['false','Off']],S.set.sound)}</select></div><div class="opt"><label for="s2">Unlimited and pack timer</label><select id="s2" data-s="time">${opts(TIMES,S.set.time)}</select></div></div>
 <div class="card" style="display:grid;gap:10px"><h3>Move your progress</h3><p class="soft">Each device keeps its own scores. Copy the backup here, then paste it on the other one. Pasting replaces what is there.</p><button data-a="backup">Copy backup</button><label for="bk" class="soft">Paste a backup</label><textarea id="bk" rows="3" autocomplete="off"></textarea><button data-a="restore">Replace this device’s progress</button><div class="msg" id="bm"></div></div>
 <div class="card" style="display:grid;gap:10px"><h3>Start over</h3><button class="quiet" data-a="wipe">Erase all progress</button></div></div>`,{sub:false,depth:1200})}

// ---------- puffer party ----------
const BOTS=['Coral','Finn','Pearl','Gill','Marina','Barnaby','Squid','Dory-Ann','Kelp'];
function party(){const s=S.set;page(`<div class="col">${head('Puffer party','Name something nobody has said yet, then pass the fish. Don’t be holding it when it pops.')}<div class="card" style="display:grid;gap:12px"><div><label for="pn"><b>Players on this device</b></label><p class="soft" style="font-size:15px">Separate names with commas. Pass the device round.</p><input id="pn" data-s="names" value="${esc(s.names)}" placeholder="You" maxlength="140" autocomplete="off" style="margin-top:6px"></div>
 <div><div class="opt"><label for="p1">Bots</label><select id="p1" data-s="bots">${opts([...Array(10)].map((_,i)=>[i,i]),s.bots)}</select></div><div class="opt"><label for="p2">Starting lives</label><select id="p2" data-s="lives">${opts([1,2,3,4,5].map(x=>[x,x]),s.lives)}</select></div><div class="opt"><label for="p3">Most lives</label><select id="p3" data-s="max">${opts([1,2,3,4,5,6].map(x=>[x,x]),s.max)}</select></div><div class="opt"><label for="p4">Shortest turn</label><select id="p4" data-s="turn">${opts([5,8,12,15].map(x=>[x,x+' seconds']),s.turn)}</select></div><div class="opt"><label for="p5">Points for a life</label><select id="p5" data-s="life">${opts([300,600,900].map(x=>[x,x]),s.life)}</select></div></div>
 <div class="msg bad" id="pm"></div><button class="go big" data-a="pgo">Start</button><p class="soft" style="font-size:15px">One player against bots is rated. Your rating is ${S.rating}.</p></div></div>`,{sub:false,depth:500})}
function goParty(){
 const s=S.set,names=s.names.split(',').map(x=>x.trim().slice(0,14)).filter(Boolean).slice(0,10);if(!names.length)names.push('You');
 const bots=Math.min(+s.bots,10-names.length);if(names.length+bots<2)return $('#pm').textContent='Add a bot or a second player.';
 const lives=+s.lives,mx=Math.max(lives,+s.max);
 const pl=[...names.map(n=>({n,h:1})),...shuf(BOTS,Math.random).slice(0,bots).map(n=>({n,sk:.35+Math.random()*.6}))].map(p=>({...p,l:lives,x:0}));
 page(`<div class="col"><div class="bar on"><button class="ghost" data-a="party">✕ Leave</button><b id="rd"></b></div><div class="card" style="display:grid;gap:10px"><div class="prompt" id="pr"></div><form class="ans" id="fm"><input id="in" aria-label="Your answer" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" maxlength="70"><button class="go" id="dv">Pass</button></form><div class="msg" id="ms"></div></div><div class="puff" id="pf">${PUFF}</div><div class="card"><div class="divers" id="ds"></div></div></div>`,{sub:false,depth:1400,focus:false});
 P={pl,mx,life:+s.life,turn:+s.turn*1000,t:Math.floor(Math.random()*pl.length),solo:names.length===1,out:[],asked:[],round:0};
 $('#fm').onsubmit=e=>{e.preventDefault();const p=P.pl[P.t];if(!p.h||P.pause)return;const v=$('#in').value.trim();if(!v)return;const c=check(P.q,v);
  if(!c){beep(160,.15,'sawtooth',.06);say('No echo. Try again.',1);$('#in').select();return}
  if(P.used.has(c.id)){beep(160,.15,'sawtooth',.06);say(`${title(c.n)} is taken.`,1);$('#in').select();return}hit(p,c)};
 P.first=P.t;roundUp();
 tick=setInterval(loop,60);
}
const say=(t,bad)=>{const m=$('#ms');m.textContent=t;m.className='msg'+(bad?' bad':'');live(t)};
function roundUp(){
 const big=all.filter(i=>board0(i)>=24&&!P.asked.includes(i));P.q=pick(big.length?big:all.filter(i=>board0(i)>=24));P.asked.push(P.q);P.used=new Set();P.round++;P.fuse=10000+Math.random()*20000;P.age=0;P.pause=false;
 $('#pr').textContent=BANK[P.q].p;$('#rd').textContent=`Round ${P.round}`;turn(1900);
}
const board0=i=>BANK[i].r?99:BANK[i].a.join(',').split(',').length;
function turn(grace=0){
 const p=P.pl[P.t];P.fuse=Math.max(P.fuse,P.turn+grace);P.hot=grace;draw();const f=$('#in');f.placeholder=p.h?(p.n==="You"?"Your answer":`${p.n}, your answer`):`Type ahead while ${p.n} thinks`;$('#dv').disabled=!p.h;
 if(p.h)f.focus({preventScroll:true});else{const slow=Math.random()>p.sk+.32;P.bot=grace+(slow?7000+Math.random()*9000:1300+Math.random()*(6200-p.sk*3000))}
}
function draw(){$('#ds').innerHTML=P.pl.map((p,i)=>`<div class="diver ${i===P.t?'turn':''} ${p.l<1?'out':''}"><b>${esc(p.n)}</b><span class="hearts" aria-label="${p.l} lives">${p.l>0?'♥'.repeat(p.l):'Out'}</span><div class="xp"><i style="width:${Math.min(100,p.x/P.life*100)}%"></i></div></div>`).join('')}
function hit(p,c){
 P.used.add(c.id);const pts=TIERS[c.t].p;p.x+=pts;let up='';if(p.x>=P.life){p.x-=P.life;if(p.l<P.mx){p.l++;up=' Extra life!'}}
 say(`${p.n}: ${c.own?c.n:title(c.n)}, ${TIERS[c.t].n} +${pts}.${up}`);beep(380+pts*4,.14,'triangle',.12);if(p.h)$('#in').value='';step();turn();
}
const step=()=>{do P.t=(P.t+1)%P.pl.length;while(P.pl[P.t].l<1)};
function loop(){
 if(!P||P.pause||document.hidden){if(P)P.at=0;return}const now=performance.now(),dt=Math.min(250,now-(P.at||now));P.at=now;P.fuse-=dt;P.age+=dt;
 const s=.5+Math.min(.42,P.age/30000*.42),j=calm?0:Math.sin(now/45)*Math.min(5,P.age/4500);$('#pf').firstChild.style.transform=`scale(${s}) rotate(${j}deg)`;
 if(P.fuse<=0)return pop();
 const p=P.pl[P.t];if(!p.h&&(P.bot-=dt)<=0){
  const b=board(P.q),w=[4,2,5,1+p.sk*3,p.sk*2,p.sk*.4];let L=b.list.slice(0,b.ranked).map((e,id)=>({...e,id})).filter(e=>!P.used.has(e.id));if(!L.length)return pop();
  const ts=[...new Set(L.map(e=>e.t))];let r=Math.random()*ts.reduce((a,t)=>a+w[t],0),t=ts[0];for(const x of ts){r-=w[x];if(r<=0){t=x;break}}hit(p,pick(L.filter(e=>e.t===t)))}
}
function pop(){
 P.pause=true;const p=P.pl[P.t];p.l--;beep(120,.5,'sawtooth',.2,40);say(`Pop! ${p.n} ${p.l>0?'loses a life':'is out'}.`,1);if(p.l<1)P.out.unshift(P.t);$('#pf').firstChild.style.transform='scale(1.1)';$('#pf').style.opacity=.25;draw();$('#in').value='';
 const me=P;setTimeout(()=>{if(P!==me)return;$('#pf').style.opacity=1;const alive=P.pl.filter(x=>x.l>0);if(alive.length<2)return partyEnd(alive[0]);step();roundUp()},2200);
}
function partyEnd(w){
 const me=P,order=[me.pl.indexOf(w),...me.out],n=order.length;let note='';
 if(me.solo){const pos=order.indexOf(0),exp=me.pl.slice(1).reduce((a,b)=>a+1/(1+10**((800+b.sk*500-S.rating)/400)),0)/(n-1),got=(n-1-pos)/(n-1),d=Math.round(40*(got-exp));S.rating=Math.max(100,S.rating+d);note=`Rating ${S.rating} (${d>=0?'+':''}${d})`;save()}
 page(`<div class="col"><div class="on"><button class="ghost" data-a="home">‹ Surface</button><h1 style="font-size:clamp(40px,12vw,64px)">${esc(w.n)} ${w.n==='You'?'win':'wins'}</h1><p style="margin-top:6px;font-weight:700">${note}</p></div><div class="card">${order.map((i,x)=>`<div class="opt"><b>${x+1}. ${esc(me.pl[i].n)}</b><span class="soft">${x?'':'Last one floating'}</span></div>`).join('')}</div><div class="row"><button class="go" data-a="pgo">Play again</button><button data-a="party">Change players</button></div></div>`,{sub:false,depth:1400});chime(4);
}

// ---------- actions ----------
const A={home,unlimited,packs,archive:()=>archive(),challenge,mine,how,settings,party,resume,daily:goDaily,skip:()=>G.state==='ask'&&land(null),sonar,
 quit(){save();home()},stop:finish,ugo:goUnlimited,again:goUnlimited,pgo:goParty,cgo:v=>goChallenge(v),day:v=>day(+v),
 mon(v){let [y,m]=month;m+=+v;const d=new Date(y,m,1);month=[d.getFullYear(),d.getMonth()];archive()},
 pack(k){if(S.run&&S.run.pack===k)return resume();begin({mode:'pack',pack:k,title:PACKS[k][0]+' pack',qs:packQs(k),limit:+S.set.time})},
 buddy(v){S.buddy=+v;save();const y=ui.scrollTop;mine();ui.scrollTop=y},
 copy:(v,b)=>copy(shareText(),b),teach:(v,b)=>teach(+b.dataset.x,v),
 backup:(v,b)=>{const j=new TextEncoder().encode(JSON.stringify(S));let s='';j.forEach(c=>s+=String.fromCharCode(c));copy('TRENCH1:'+btoa(s),b)},
 restore(){const m=$('#bm');try{const t=$('#bk').value.trim();if(!t.startsWith('TRENCH1:'))throw 0;const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(8)),c=>c.charCodeAt(0))));if(!o.daily||!Array.isArray(o.tiers))throw 0;S=merge(o);save();m.className='msg';m.textContent='Progress replaced.'}catch(e){m.className='msg bad';m.textContent='That isn’t a complete Trench backup.'}},
 wipe(v,b){if(b.dataset.sure){S=fresh();save();home()}else{b.dataset.sure=1;b.textContent='Tap again to erase everything'}}};
ui.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const run=S.run;
 if(['ugo','again','cgo','pack','day'].includes(b.dataset.a)&&run&&run.i>0&&run.mode!=='daily'&&run.pack!==b.dataset.v&&!b.dataset.sure&&!(b.dataset.a==='day'&&S.daily[b.dataset.v])){b.dataset.sure=1;b.insertAdjacentHTML('beforeend','<small style="display:block;font:600 13px Figtree,sans-serif">Ends your paused dive. Tap again.</small>');return}
 A[b.dataset.a](b.dataset.v,b)});
const setter=e=>{const k=e.target.dataset.s;if(!k)return;const v=e.target.value;S.set[k]=k==='sound'?v==='true':v;save()};
ui.addEventListener('change',setter);ui.addEventListener('input',setter);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!G&&!P&&ui.querySelector('[data-a=daily],[data-a=day]')&&ui.querySelector('h1'))home()});
window.claude?.hot?.snapshot?.(()=>({}));
if('serviceWorker' in navigator&&isSecureContext&&location.protocol.startsWith('http')&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
home();requestAnimationFrame(frame);
window.TRENCH={check,board,daily,seeded,packQs,dayNo,get S(){return S},get G(){return G},get P(){return P}};
}
