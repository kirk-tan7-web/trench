'use strict';
{
// ---------- constants ----------
const TIERS=[
 {n:'Plankton',p:10,d:'The first thing everyone says.'},
 {n:'Too Clever',p:15,d:'Feels clever. Plenty of people feel clever the same way.'},
 {n:'Schooler',p:30,d:'Solid, but you have company.'},
 {n:'Rare',p:60,d:'Few divers bring this one up.'},
 {n:'Deep Cut',p:85,d:'Almost nobody gets this far down.'},
 {n:'One in a Krillion',p:100,d:'The rarest answer on the board.'}];
const EMO=['⬜','🟧','🟦','🟥','🟪','🟨'];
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
const fresh=()=>({daily:{},streak:0,best:0,last:'',tiers:[0,0,0,0,0,0],dives:0,pts:0,qs:0,top:0,finds:[],packs:{},seen:{},learned:{},run:null,rating:1000,buddy:0,study:{packs:{},box:{},run:null,log:[]},focus:{run:null,log:[],found:{}},league:{name:'',rounds:{}},set:{stime:'90',sound:true,time:25,names:'',bots:3,lives:2,max:3,turn:8,life:600,topic:'all',len:'7'}});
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

// ---------- sprites ----------
const DEEP=window.DEEP;
const IMG={};for(const k in SPR){IMG[k]=new Image();IMG[k].src=SPR[k]}
const CLEAR='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const spr=k=>{const s=DEEP&&DEEP.icon(k);return s?`<img class="s3" src="${CLEAR}" alt="" style="background-image:url(${s});--dl:-${(Math.random()*4).toFixed(1)}s">`:`<img src="${SPR[k]}" alt="">`}, art=t=>spr('t'+t);
const rig=$('#rig');document.body.classList.toggle('deep',!!DEEP);
const fx=(el,c)=>{if(!el||calm)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c);el.addEventListener('animationend',e=>{if(e.target===el)el.classList.remove(c)},{once:true})};
const burst=(el,cols,n=22)=>{if(calm||!el)return;for(let i=0;i<n;i++){const b=document.createElement('i'),a=Math.random()*6.3,d=60+Math.random()*150,s=6+Math.floor(Math.random()*3)*4;b.className='boom';b.style.cssText=`width:${s}px;height:${s}px;background:${pick(cols)};--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px;animation:bit ${.5+Math.random()*.5}s cubic-bezier(.1,.7,.4,1) forwards`;el.appendChild(b);setTimeout(()=>b.remove(),1100)}};

// ---------- ocean scene, drawn small and scaled up ----------
const cv=$('#sea'),cx=cv.getContext('2d');
let PX=3,W=0,H=0,vw=0,vh=0,pic=null,buf=null,depth=0,goal=0,lift=.62,sky=true,side=false,off=0,show=true,act=null,labels=false;
const FACTS=[[40,'most divers stop here'],[200,'THE TWILIGHT ZONE',1],[332,'deepest scuba dive on record'],[650,'plants gave up long ago'],[1000,'THE MIDNIGHT ZONE',1],[1500,'the only lights here are alive'],[2100,'sperm whales hunt this low'],[2992,'deepest whale dive on record'],[3688,'average depth of the ocean'],[3850,'the Titanic rests about here'],[4050,'THE ABYSS',1],[4700,'near freezing, no sun, ever'],[5400,'about 540 times surface pressure'],[6000,'THE HADAL ZONE',1],[6500,'very little lives below here'],[7000,'the trench floor. perfect dive.']];
const fb=$('#facts');fb.innerHTML=FACTS.map((f,i)=>`<span class="${f[2]?'z':''}">${i%2?f[1]+' --':'-- '+f[1]}</span>`).join('');
const bub=[...Array(24)].map(()=>[Math.random(),Math.random(),1+Math.floor(Math.random()*3),Math.random()]);
const swim=[...Array(22)].map((_,i)=>({x:Math.random(),d:120+i*330+Math.random()*120,v:(.012+Math.random()*.03)*(i%2?1:-1),k:i<5?'f1':i<10?(i%3?'f2':'f1'):i<16?(i%2?'f3':'f2'):(i%2?'f4':'f3')}));
const CL=[[.08,.16,1],[.55,.1,1.3],[.82,.26,.9],[.3,.3,.8]].map(([x,y,s])=>({x,y,s,b:[...Array(9)].map((_,i)=>[i*5,Math.round((1-Math.pow(Math.abs(i-4)/4.6,2))*(7+i*7%5))])}));
const ramp=[[0,[86,196,232]],[.06,[44,146,204]],[.16,[24,98,160]],[.32,[17,62,116]],[.55,[13,36,78]],[.8,[9,20,48]],[1,[5,10,26]]];
const LV=44,cols=[...Array(LV+2)].map((_,i)=>{const f=Math.min(1,i/LV);for(let k=1;k<ramp.length;k++)if(f<=ramp[k][0]){const [a,A]=ramp[k-1],[b,B]=ramp[k],q=(f-a)/(b-a);return A.map((v,j)=>Math.round(v+(B[j]-v)*q))}return ramp.at(-1)[1]});
const u32=([a,b,c])=>(255<<24|c<<16|b<<8|a)>>>0,pal=cols.map(u32),lit=cols.map(c=>u32(c.map(v=>Math.min(255,v+17))));
const skyC=[[74,164,224],[104,184,232],[138,203,240],[172,220,246],[205,234,250],[232,245,252]].map(u32);
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const seenH=()=>window.visualViewport?visualViewport.height:innerHeight;
const vv=()=>document.documentElement.style.setProperty('--vvh',seenH()+'px');
function size(){vw=innerWidth;vh=innerHeight;PX=vw>820?4:3;W=Math.ceil(vw/PX);H=Math.ceil(vh/PX);cv.width=W;cv.height=H;pic=cx.createImageData(W,H);buf=new Uint32Array(pic.data.buffer);cx.imageSmoothingEnabled=false;if(DEEP)DEEP.size(Math.ceil(vw/2),Math.ceil(vh/2));vv()}
addEventListener('resize',size);if(window.visualViewport)visualViewport.addEventListener('resize',vv);size();
const put=(k,x,y,flip,rot=0,sx=1,sy=1,a=1)=>{const m=IMG[k];if(!m.width)return;cx.save();cx.globalAlpha=a;cx.translate(Math.round(x),Math.round(y));if(rot)cx.rotate(rot);cx.scale(flip?-sx:sx,sy);cx.drawImage(m,-Math.round(m.width/2),-Math.round(m.height/2));cx.restore()};
// the 3D scene (scene3d.js): work out where the submarine sits on this screen, then draw
let slow=false,mid=false,drawn=0;
function deepFrame(t,dt){
 if(slow&&t-drawn<.042)return requestAnimationFrame(frame);if(slow)dt=Math.min(.1,t-drawn);drawn=t;
 const seen=seenH(),kb=seen<vh-120,up=!!$('#stage.up'),small=side&&vw<1000,wide=vw>1000;
 const sx=vw*(mid?.5:wide?(sky?.2:.25):small?.8:sky?.36:.36),sy=small?Math.max(96,vh*.11):kb?seen-58:vh*(wide?(sky?.6:mid?lift:.6):sky?lift*.86:lift),px=small?84:wide?(sky?270:210):Math.min(sky?230:170,vw*(sky?.46:.31));
 let mv=[0,0,0,1,1],ap=0;if(act){const p=(performance.now()/1000-act.t)/MOVES[act.n][0];if(p>=1)act=null;else{ap=Math.max(0,p);mv=tween(ap,MOVES[act.n][1]);if(act.n==='loop'||act.n==='punch')mv[2]=act.n==='loop'?0:mv[2]}}
 let puff=null;if(P&&!P.pause){const e=$('#pf');if(e){const b=e.getBoundingClientRect(),k=Math.min(1,P.age/24000);puff={x:b.left+b.width/2,y:b.top+b.height/2,r:Math.min(b.height,vw)*(.2+.2*k),k}}}
 DEEP.frame({flip:small,t,dt,at:depth+off,calm,sx,sy,px,vw,vh,sky,show,mv,act:act&&act.n,ap,buddy:S.buddy,dive:!!fall,tier:fall?fall.tier:0,puff});
 const mpp=2300/vh,top=depth+off-sy*mpp;for(let i=0;i<FACTS.length;i++){const y=(FACTS[i][0]+off-top)/mpp,e=fb.children[i],v=labels&&y>130&&y<vh+20&&(Math.abs(y+10-sy)>70||wide&&i%2>0)&&(vw>=900||!up);e.style.visibility=v?'':'hidden';if(v)e.style.transform=`translateY(${Math.round(y)}px)`}
 requestAnimationFrame(frame);
}
// submarine moves: seconds, then keyframes of [time, dx, dy, rotation, scaleX, scaleY]
const MOVES={
 loop:[1.2,[[0,0,0,0,1,1],[.3,0,-13,-2.4,1.15,1.15],[.6,0,-7,-4.9,1.2,1.2],[1,0,0,-6.283,1,1]]],
 dart:[.85,[[0,0,0,0,1,1],[.28,14,0,.12,1.15,1],[.5,17,0,-.08,1,1],[.78,-4,0,.05,1.08,1],[1,0,0,0,1,1]]],
 jet:[1,[[0,0,0,0,1,1],[.24,0,3,0,1.28,.68],[.52,0,-16,-.12,.8,1.32],[.76,0,-7,.07,1.05,.95],[1,0,0,0,1,1]]],
 punch:[.7,[[0,0,0,0,1,1],[.26,-4,0,-.17,.94,1.05],[.36,9,0,.16,1.14,.92],[.68,3,0,.04,1,1],[1,0,0,0,1,1]]],
 sad:[2.2,[[0,0,0,0,1,1],[.2,0,3,.42,1,1],[.5,0,5,.52,1,1],[.8,0,3,.42,1,1],[1,0,0,0,1,1]]]};
const tween=(p,a)=>{for(let i=1;i<a.length;i++)if(p<=a[i][0]){const q=(p-a[i-1][0])/(a[i][0]-a[i-1][0]),e=q*q*(3-2*q);return a[i].slice(1).map((v,j)=>a[i-1][j+1]+(v-a[i-1][j+1])*e)}return a.at(-1).slice(1)};
const move=n=>{if(!calm)act={n,t:performance.now()/1000}};
let last=0,fall=null;
// a dive: seconds taken for each rarity, and the plunge that goes with it
const DUR=[1,1.1,1.3,1.6,1.9,2.3];
const drop=(to,tier)=>{goal=to;fall=calm?null:{from:depth,to,t:performance.now(),d:DUR[tier]*1000,tier}};
function frame(ms){
 const t=ms/1000,dt=Math.min(.05,Math.max(0,t-last));last=t;const ease=calm?1:Math.min(1,dt*2.6);
 if(fall){const p=(performance.now()-fall.t)/fall.d;if(p>=1){depth=fall.to;fall=null}else depth=fall.from+(fall.to-fall.from)*Math.pow(Math.max(0,p),2.1)}else depth+=(goal-depth)*ease;off+=((sky?0:1700)-off)*ease;
 if(DEEP)return deepFrame(t,dt);
 const at=depth+off,span=2300,top=at-span*Math.max(.3,lift)*.9,max=7000+off,mpp=span/H,sun=Math.round(-top/mpp);
 for(let y=0,o=0;y<H;y++){
  const m=top+y*mpp,r=(y&3)*4;
  if(y<sun){const f=Math.max(0,Math.min(4.99,(1-(sun-y)/(H*.42))*5)),k=Math.floor(f),q=f-k;for(let x=0;x<W;x++)buf[o++]=skyC[q>BAY[r+(x&3)]?k+1:k]}
  else{const f=Math.max(0,Math.min(1,m/max))*LV,k=Math.floor(f),q=f-k,ray=m<2600?(1-m/2600)*1.05:0;
   for(let x=0;x<W;x++){const b=BAY[r+(x&3)],up=q>b?1:0;let c=pal[k+up];if(ray>0){const s=(x+y*.42+Math.sin(t*.25)*7)/W*5.2,z=s-Math.floor(s);if(z<.34&&ray*(1-Math.abs(z-.17)*4)>b)c=lit[k+up]}buf[o++]=c}}
 }
 cx.putImageData(pic,0,0);
 if(sun>0){
  const X=Math.round(W*.8),Y=sun-Math.round(H*.24),R=Math.max(9,Math.round(Math.min(W,H)*.075));
  for(const [c,q] of [['#fff2b8',R],['#ffd166',R-2]]){cx.fillStyle=c;for(let i=-q;i<=q;i++){const w=Math.floor(Math.sqrt(q*q-i*i));cx.fillRect(X-w,Y+i,w*2,1)}}
  for(const c of CL){const x=(c.x*W+t*1.6*c.s)%(W+60)-50,y=sun-H*.4+c.y*H*.7;for(const [i,h] of c.b){const a=Math.round(x+i*c.s),w=Math.ceil(5*c.s);cx.fillStyle='#fff';cx.fillRect(a,Math.round(y-h),w,h);cx.fillStyle='#c7dff2';cx.fillRect(a,Math.round(y-2),w,2)}}
  put('boat',W*.84,sun-9+Math.round(Math.sin(t*1.2)),0,Math.sin(t*1.1)*.05);
 }
 if(sun>-4&&sun<H)for(let x=0;x<W;x+=4){const h=Math.round(Math.sin(x*.11+Math.floor(t*5)*.6)*1.4);cx.fillStyle='#d9f6ff';cx.fillRect(x,sun+h,4,1);cx.fillStyle='#7fd6f2';cx.fillRect(x,sun+h+1,4,2)}
 for(const s of swim){s.x+=s.v*dt;if(s.x>1.25)s.x=-.25;if(s.x<-.25)s.x=1.25;const y=(s.d+off*.9-top)/mpp;if(y<sun+12||y<-30||y>H+30)continue;put(s.k,s.x*W,y+Math.sin(t*1.5+s.d)*2,s.v<0,0,1,1,.8)}
 const bed=Math.round((max+300-top)/mpp);
 if(bed<H){for(let x=0;x<W;x+=2){const h=Math.round(Math.sin(x*.045)*6+Math.sin(x*.19)*2);cx.fillStyle='#0c1c38';cx.fillRect(x,bed+h,2,H);cx.fillStyle='#24426e';cx.fillRect(x,bed+h,2,1)}
  cx.fillStyle='#173b4e';for(let i=0;i<9;i++){const x=Math.round(W*(i+.4)/9);for(let k=0;k<14+i*5%11;k++)cx.fillRect(x+Math.round(Math.sin(k*.5+t*1.5+i)*1.6),bed-k*2,2,2)}}
 const staged=!!$('#stage.up'),small=side&&vw<1000,k=small?.62:1,seen=seenH()/PX,kb=seen<H-40;
 const sx=W*(vw>1000?.2:small?.82:sky?.4:.38),sy=(small?Math.max(26,H*.1):kb?seen-19:H*(sky?lift*.84:lift))+Math.round(Math.sin(t*1.6)*2);
 if(show){
  if(at/max>.28&&!small){cx.fillStyle='rgba(255,246,190,.13)';for(let i=0;i<4;i++){cx.beginPath();cx.moveTo(sx+20,sy-2);cx.lineTo(sx+44+i*26,sy-7-i*7);cx.lineTo(sx+44+i*26,sy+11+i*8);cx.lineTo(sx+20,sy+5);cx.fill()}}
  let mv=[0,0,calm?0:Math.max(-.12,Math.min(.35,(goal-depth)/2600)),1,1];
  if(act){const p=(performance.now()/1000-act.t)/MOVES[act.n][0];if(p>=1)act=null;else mv=tween(Math.max(0,p),MOVES[act.n][1])}
  if(S.buddy)put('b'+S.buddy,sx-44*k,sy-6+Math.sin(t*2.1)*3,0,Math.sin(t*2)*.07,k,k);
  put('sub',sx+mv[0],sy+mv[1],0,mv[2],mv[3]*k,mv[4]*k);
 }
 cx.fillStyle='rgba(205,238,255,.6)';
 for(const b of bub){b[1]-=dt*(.05+b[3]*.08);if(b[1]<-.05){b[1]=1.05;b[0]=Math.random()}const y=Math.round(b[1]*H),x=Math.round(b[0]*W+Math.sin(t*2+b[3]*9)*2),s=b[2];if(y<sun+6)continue;if(s===1)cx.fillRect(x,y,1,1);else{cx.fillRect(x+1,y,s,1);cx.fillRect(x+1,y+s+1,s,1);cx.fillRect(x,y+1,1,s);cx.fillRect(x+s+1,y+1,1,s)}}
 for(let i=0;i<FACTS.length;i++){const y=(FACTS[i][0]+off-top)/mpp*PX,e=fb.children[i],v=labels&&y>130&&y<vh+20&&(vw>=900||!staged&&Math.abs(y+10-sy*PX)>66);e.style.visibility=v?'':'hidden';if(v)e.style.transform=`translateY(${Math.round(y)}px)`}
 requestAnimationFrame(frame);
}

// ---------- routing ----------
let G=null,P=null,tick=0;
const stop=()=>{clearInterval(tick);tick=0;$('#edge').className=''};
const letters=s=>[...s].map((c,i)=>`<span style="animation-delay:${-i*.42}s">${c}</span>`).join('');
let cranking=0;
const crank=(el,to,ms=900)=>{const from=+(el.dataset.v||0),t0=performance.now();el.dataset.v=to;cancelAnimationFrame(cranking);let n=-1;
 const go=()=>{if(!el.isConnected)return;const p=calm?1:Math.min(1,(performance.now()-t0)/ms),s=Math.floor(p*9);el.textContent=fmt(Math.round((from+(to-from)*p*p)/10)*10)+'m';if(s!==n&&to!==from){n=s;fx(el,'crank');beep(190-s*9,.03,'square',.03)}if(p<1)cranking=requestAnimationFrame(go)};go()};
// dropdowns become rows of chips; the select stays behind them and keeps the value
const chips=()=>ui.querySelectorAll('select:not(.was)').forEach(s=>{if(s.options.length>12||[...s.options].some(o=>o.text.length>34))return;const g=document.createElement('div'),l=s.id&&ui.querySelector(`label[for="${s.id}"]`);g.className='seg';g.setAttribute('role','group');if(l)g.setAttribute('aria-label',l.textContent);
 for(const o of s.options){const b=document.createElement('button');b.type='button';b.textContent=o.text;b.setAttribute('aria-pressed',o.selected);b.onclick=()=>{s.value=o.value;g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));beep(520,.05,'triangle',.05);s.dispatchEvent(new Event('change',{bubbles:true}))};g.append(b)}
 s.classList.add('was');s.tabIndex=-1;s.setAttribute('aria-hidden','true');s.after(g)});
const page=(html,o={})=>{stop();P=null;show=o.sub!==false;if(sky&&!o.sky&&DEEP)DEEP.splash();fall=null;lift=o.lift||.62;slow=!!o.slow;mid=!!o.mid;goal=o.depth??0;sky=!!o.sky;side=!!o.side;labels=!!o.labels;ui.innerHTML=html;chips();ui.scrollTop=0;const h=ui.querySelector('h1,h2');if(h&&o.focus!==false){h.tabIndex=-1;h.style.outline='none';h.focus({preventScroll:true})}};
const head=(t,s='')=>`<div class="on"><button class="ghost" data-a="home">‹ Surface</button><h2>${t}</h2>${s?`<p class="soft" style="margin-top:6px">${s}</p>`:''}</div>`;
const live=s=>{$('#live').textContent=s};

function home(){
 G=null;const n=today(),d=S.daily[n],r=S.run,st=streak();
 const M=(a,b,k)=>`<button data-a="${a}">${spr(k)}<span>${b}</span></button>`;
 page(`<div class="col wide home"><div class="hero"><h1 aria-label="Trench">${letters('TRENCH')}</h1><p class="sub">Rare sinks deep</p></div>
 <div><div class="now2"><span>${nice(n)}</span><span>${st?`${st}-day streak`:''}</span></div>${d?`<button class="go big" data-a="day" data-v="${n}">Today: ${fmt(d.s*10)}m</button>`:`<button class="go big" data-a="daily">▼ ${r&&r.mode==='daily'&&r.day===n?`Resume at ${r.i+1}`:'Daily dive'} ▼</button>`}
 ${r&&!(r.mode==='daily')?`<button class="ghost on" data-a="resume" style="width:100%">Resume ${esc(r.title)} (question ${r.i+1})</button>`:''}</div>
 <div class="two">${M('focus','Focus','sub')}${M('study','Study','b3')}</div>
 <div class="crew">${[['league','League','b4'],['unlimited','Unlimited','t2'],['party','Party','puff'],['packs','Packs','t3'],['archive','Archive','b2'],['challenge','Challenge','t4'],['mine','My dives','t5'],['settings','Settings','t0']].map(x=>M(...x)).join('')}</div></div>`,{lift:.44,focus:false,sky:true});
}
const streak=()=>{const n=today();return S.last!==''&&(S.last===n||S.last===n-1)?S.streak:0};

// ---------- solo dives ----------
function begin(o){
 G=Object.assign({i:0,picks:[],tries:[],sonar:1,limit:25,end:0},o);S.run=G.mode==='challenge'||G.mode==='daily'||G.mode==='pack'||G.mode==='archive'||G.mode==='unlimited'?G:null;save();play();
}
const total=()=>G.picks.reduce((a,p)=>a+p.s,0);
const deep=()=>G.mode==='pack'?Math.min(7000,total()*2.4):G.endless?total()*10%7000:total()*10;
function play(){
 page(`<div class="col" style="position:relative"><div class="hud"><div><small>DEPTH</small><span id="dep" class="num"></span></div><button class="ghost" data-a="quit" aria-label="Leave this dive">✕ Leave</button><div><small>SCORE</small><span id="sc" class="num" style="display:inline-block"></span></div></div>
 <div class="dots" id="dt" role="img"></div>
 <div class="card ask" id="qc"><div class="timer" id="tm"><i></i></div><div class="prompt" id="pr"></div>
 <form class="ans" id="fm"><input id="in" aria-label="Your answer" placeholder="type an answer" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="70"><button class="go" id="dv">Dive</button></form>
 <div class="bar" id="mid"><div class="msg" id="ms"></div><div style="flex:none"><button class="ghost" type="button" data-a="sonar" id="so">Sonar</button><button class="ghost" type="button" data-a="skip" id="sk">Skip</button></div></div></div>
 <div id="stage"></div></div>`,{lift:.8,depth:deep(),focus:false,labels:true});
 $('#dep').dataset.v=total()*10;$('#dep').textContent=fmt(total()*10)+'m';
 $('#fm').onsubmit=e=>{e.preventDefault();G.state==='ask'?answer():G.state==='shown'&&next()};
 ask();
}
function ask(){
 if(!G.endless&&G.i>=G.qs.length)return finish();
 if(G.endless&&G.i>=G.qs.length)G.qs.push(nextUnlimited(G.topic,G.qs));
 const i=G.qs[G.i];G.state='ask';G.tries=G.resumed?G.tries:[];
 S.seen[BANK[i].p]=(S.seen[BANK[i].p]||0)+(G.resumed?0:1);
 if(!G.resumed||!G.end){G.end=Date.now()+READ+G.limit*1000;G.hint='';G.used=false}G.resumed=false;save();
 const dt=$('#dt'),n=G.endless?G.i+1:G.qs.length;dt.setAttribute('aria-label',`Question ${G.i+1}${G.endless?'':' of '+n}`);
 dt.innerHTML=n>30?`Question ${G.i+1}`:[...Array(n)].map((_,x)=>{const k=G.picks[x],v=k&&(k.t<0?'--line':'--t'+k.t);return`<i class="${x===G.i?'cur':''}" ${k?`style="border-color:var(${v});background:var(${v})"`:''}></i>`}).join('');
 $('#sc').textContent=total();$('#stage').className='';$('#stage').innerHTML='';const qc=$('#qc');qc.classList.remove('gone','ask','jolt');void qc.offsetWidth;qc.classList.add('ask');
 $('#pr').textContent=BANK[i].p;live(BANK[i].p);const f=$('#in');f.value='';f.readOnly=false;$('#dv').textContent='Dive';$('#dv').classList.remove('hide');$('#ms').textContent=G.hint||'';$('#ms').className='msg';
 $('#so').classList.toggle('hide',!G.sonar);
 f.focus({preventScroll:true});stop();$('#tm').classList.toggle('hide',!G.limit);
 if(G.limit){let sec=99;const run=()=>{if(G.state!=='ask')return;const left=G.end-Date.now(),k=Math.max(0,Math.min(1,left/(G.limit*1000)));$('#tm').firstChild.style.transform=`scaleX(${k})`;$('#tm').classList.toggle('low',left<6000);$('#edge').className=left<6000?'danger':'';const s=Math.ceil(left/1000);if(s<sec&&s<=5&&s>0)beep(520,.06,'square',.04);sec=s;
   if(left<=0){const t=$('#in').value.trim(),c=t&&check(i,t);c?land(c):land(null)}};tick=setInterval(run,80);run()}
}
function answer(){
 const f=$('#in'),t=f.value.trim();if(!t)return;const i=G.qs[G.i],c=check(i,t);
 if(c)return land(c);
 if(!G.tries.includes(t))G.tries.push(t);save();beep(160,.18,'sawtooth',.06);
 fx($('#qc'),'jolt');move('sad');if(DEEP)DEEP.bad();$('#ms').className='msg bad';$('#ms').textContent=BANK[i].r?(norm(t)&&fits(i,norm(t))?'Not in my dictionary. Try another.':'That doesn’t fit the prompt.'):'No echo on that one. Try again.';live($('#ms').textContent);f.select();
}
const fits=(i,w)=>{const r=BANK[i].r;return r==='PAL'?w===[...w].reverse().join(''):new RegExp(r).test(w)};
function sonar(){
 if(G.state!=='ask'||!G.sonar)return;G.sonar=0;G.used=true;const L=board(G.qs[G.i]).list.filter((e,x)=>e.t===4&&x<board(G.qs[G.i]).ranked),A=L.length?L:board(G.qs[G.i]).list.filter(e=>e.t>=3),e=pick(A);
 G.hint=`Deep Cut: ${e.n.split(' ').map(w=>w[0].toUpperCase()+' _'.repeat(Math.min(12,w.length-1))).join('   ')} (half points)`;$('#ms').className='msg';$('#ms').textContent=G.hint;$('#so').classList.add('hide');beep(900,.7,'sine',.12,600);save();$('#in').focus({preventScroll:true});
}
function land(c){
 stop();const i=G.qs[G.i],T=c?TIERS[c.t]:null,s=c?Math.round(T.p*(G.used?.5:1)):0,typed=$('#in').value.trim();
 const p={q:i,p:BANK[i].p,a:c?(c.own?c.n:title(c.n)):'',t:c?c.t:-1,s,tries:G.tries.slice(0,6),h:G.used?1:0};G.picks.push(p);G.state='shown';
 S.qs++;S.pts+=s;if(c)S.tiers[c.t]++;
 if(c&&c.t===5&&!S.finds.some(x=>x[0]===p.a&&x[1]===p.p))S.finds.unshift([p.a,p.p,Date.now()]);
 G.i++;G.end=0;save();$('#in').readOnly=true;fx($('#crt'),'zap');beep(740,.05,'square',.06);
 $('#qc').classList.add('gone');const st=$('#stage');st.className='up';const h=st.clientHeight,at=h<440?[.1,.21,.32,.68,.77,.87]:[.13,.26,.4,.55,.7,.84],me=G,step=G.i,gold=c&&c.t===5;
 const best=examples(i,5,4).filter(x=>x!==p.a),to=c?at[c.t]*h-22:0;
 st.innerHTML=TIERS.map((X,x)=>`<div class="tl t${x}" style="top:${at[x]*h}px"><span>${X.n}</span></div>`).join('')
 +(c?`<div class="rope" style="height:${to}px"></div><div class="chip t${c.t} ${gold?'gold':''}" style="--to:${to}px"><span>${esc(p.a)}</span></div>`:'')
 +`<div class="land t${c?c.t:'x'}" style="${c&&c.t>=3?'top:0':'bottom:0'}">${c?`<div class="bar" style="gap:16px;justify-content:center">${art(c.t)}<div><h3>${T.n}</h3><div class="pts" style="margin-top:10px">+${s}</div></div></div>${c.own?'<p class="soft">Counted because you taught it to me.</p>':''}`:`<h3>No answer</h3><p class="soft">You hold at ${fmt(total()*10)}m.</p>`}${best.length?`<p style="line-height:1.05"><span class="t5">${gold?'Also':'One in a Krillion'}:</span> ${best.map(esc).join(', ')}</p>`:''}<div class="row" style="width:100%;margin-top:4px">${G.endless?'<button class="quiet" type="button" data-a="stop">Finish</button>':''}<button class="go" type="button" data-a="next">${!G.endless&&G.i>=G.qs.length?'See results':'Next'} ▼</button></div></div>`;
 const reveal=()=>{
  if(G!==me||G.i!==step||!st.isConnected||G.state!=='shown')return;
  st.querySelector('.land').classList.add('show');const sc=$('#sc');sc.textContent=total();if(s)fx(sc,'slam');
  if(!c){move('sad');beep(200,.4,'sine',.1,90);return}
  chime(c.t);move(['sad','dart','dart','jet','punch','loop'][c.t]);
  if(DEEP)DEEP.hit(c.t);if(c.t>=2)fx(rig,c.t>=3?'shake':'jolt');
  if(c.t>=4)burst(st,gold?['#ffd166','#fff2b8','#ff9f43','#fff']:['#b49aff','#4de3ff','#fff'],gold?46:20);
  if(gold){beep(70,.6,'sawtooth',.14,30);setTimeout(()=>fx(rig,'shake'),520)}
 };
 const D=c&&!calm?DUR[c.t]*1000:900;if(c){drop(deep(),c.t);st.style.setProperty('--d',D+'ms');crank($('#dep'),total()*10,D);beep(520,D/1000,'sine',.09,Math.max(60,420-c.t*70));
  const L=[...st.querySelectorAll('.tl')];L.slice(0,c.t+1).forEach((l,x)=>setTimeout(()=>l.classList.add('passed'),calm?0:D*Math.pow(at[x]/at[c.t],.55)));
  setTimeout(reveal,calm?0:D+30)}else reveal();
 live(c?`${T.n}, ${s} points`:'No answer');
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
 page(`<div class="col"><div class="on"><button class="ghost" data-a="${g.back||'home'}">‹ ${g.back==='archive'?'Archive':'Surface'}</button><p style="font-weight:700">${esc(mode)}</p><div class="big-num" id="tot">0m</div><h3>${v}</h3>
 <p class="soft" style="margin-top:6px">${rec.s} of ${n*100} points${n===LEN&&avg?`. Your daily average is ${fmt(avg)}m`:''}${g.vs!=null?`. ${rec.s>g.vs?`You beat their ${fmt(g.vs*10)}m`:rec.s===g.vs?'A dead heat':`They reached ${fmt(g.vs*10)}m`}`:''}</p></div>
 ${g.mode==='pack'?packMeter(g.pack,rec.s,n):''}
 <div class="row"><button class="go" data-a="copy">Copy result</button>${g.mode==='unlimited'?'<button data-a="again">Dive again</button>':g.mode==='daily'?'<button data-a="unlimited">Keep diving</button>':g.mode==='challenge'?'<button data-a="challenge">New challenge</button>':g.mode==='pack'?'<button data-a="packs">All packs</button>':'<button data-a="archive">Pick another day</button>'}</div>
 <div class="card"><h3 style="margin-bottom:4px">Tap a question for the full board</h3>${rec.k.map((k,x)=>`<details class="res" data-x="${x}" style="animation-delay:${x*70}ms"><summary class="${k.t<0?'tx':'t'+k.t}">${k.t<0?'<i></i>':art(k.t)}<b>${k.a?esc(k.a):'No answer'}</b><span class="soft" style="line-height:1.1">${esc(k.p)}</span><span class="pts">${k.s}</span></summary><div class="lst"></div></details>`).join('')}</div></div>`,{depth:Math.min(7000,m/n*7),lift:.3,side:true});crank($('#tot'),m,1100);move(m/n>=600?'loop':m/n>=350?'jet':'sad');
 ui.querySelectorAll('.res').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)fill(d)}));
}
const bankAt=k=>BANK[k.q]&&BANK[k.q].p===k.p?k.q:BANK.findIndex(q=>q.p===k.p);
function fill(d){
 const k=R.rec.k[+d.dataset.x],i=bankAt(k),o=d.querySelector('.lst');if(i<0){o.textContent='This question has since been replaced.';return}
 const b=board(i),L=b.list.slice(0,b.ranked),miss=(k.tries||[]).filter(t=>!check(i,t));
 o.innerHTML=[5,4,3,2,1,0].map(t=>{const m=L.filter(e=>e.t===t);if(!m.length)return'';const s=(b.word?m.slice(0,40):m).map(e=>esc(title(e.n))).join(', ');return`<p style="margin-bottom:10px"><span class="t${t}"><b>${TIERS[t].n} · ${TIERS[t].p}</b></span>${s}${b.word&&m.length>40?` and ${fmt(m.length-40)} more`:''}</p>`}).join('')
 +(miss.length&&!b.word?`<p><b>I turned these down. If one is right, teach me:</b></p><div class="row" style="margin-top:6px">${miss.map(t=>`<button class="quiet" data-a="teach" data-x="${d.dataset.x}" data-v="${esc(t)}">Accept “${esc(t)}”</button>`).join('')}</div>`:'');
}
function teach(x,t){
 const k=R.rec.k[x],L=S.learned[k.p]=S.learned[k.p]||[];if(!L.includes(norm(t)))L.push(norm(t));
 if(k.s<30){const add=30-k.s;k.s=30;k.t=2;k.a=t;R.rec.s+=add;S.pts+=add;S.tiers[2]++;if(R.rec.k.length===LEN)S.top=Math.max(S.top,R.rec.s);if(R.g.mode==='pack'&&S.packs[R.g.pack]){const p=S.packs[R.g.pack];p.s=R.rec.s;p.best=Math.max(p.best,p.s)}}
 save();const y=ui.scrollTop;results(R.rec,R.g);ui.scrollTop=y;
}
function shareText(){
 const {rec,g}=R,m=fmt(rec.s*10);const row=rec.k.map(k=>k.t<0?'⬛':EMO[k.t]).join('').match(/(?:.{1,10})/gu).join('\n');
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
function packs(){page(`<div class="col">${head('Themed packs','Average 70 points a question and you reach the goal.')}${Object.entries(PACKS).map(([k,[n,g,max,u]])=>{const q=packQs(k).length,r=S.run&&S.run.pack===k?S.run:null,p=S.packs[k],s=r?r.picks.reduce((a,x)=>a+x.s,0):p?p.best:0,f=Math.min(1,s/(q*70));return`<button class="pack" data-a="pack" data-v="${k}"><span class="bar"><b class="num" style="font-size:22px">${n.replace('&','&amp;')}</b><span class="soft" style="line-height:1.1">${r?`At ${r.i+1} of ${q}`:p?`Best ${p.best}`:`${q} questions`}</span></span><span class="soft" style="font-weight:500;line-height:1.1">${g}: ${fmt(max*f)} of ${fmt(max)} ${u}</span><span class="meter"><i style="width:${f*100}%"></i></span></button>`}).join('')}</div>`,{sub:false,depth:900})}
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
 <div class="card"><h3>Dive buddies</h3><p class="soft" style="margin:4px 0 10px">Unlocked by your longest daily streak.</p><div class="dex">${BUDDIES.map(([n,d],i)=>`<button data-a="buddy" data-v="${i}" class="${S.buddy===i?'sel':''}" ${t<d?'disabled':''}>${spr(i?'b'+i:'sub')}${n}<br><span class="soft">${t<d?d+' days':S.buddy===i?'Diving with you':'Choose'}</span></button>`).join('')}</div></div>
 <div class="card"><h3>One in a Krillion finds</h3>${S.finds.length?S.finds.slice(0,60).map(f=>`<p style="margin-top:10px"><b>${esc(f[0])}</b><br><span class="soft" style="line-height:1.1">${esc(f[1])}</span></p>`).join(''):'<p class="soft" style="margin-top:6px">None yet. Land a 100-point answer and it is logged here for good.</p>'}</div></div>`,{lift:.24,depth:700,side:true});
}
function how(){page(`<div class="col">${head('How to play')}<div class="card" style="display:grid;gap:12px"><p>You get <b>seven prompts</b> and <b>25 seconds</b> for each. Any correct answer counts, but the rarer it is, the more it scores. Every point takes you ten metres down, so a perfect dive reaches 7,000 m.</p>${TIERS.map((T,i)=>`<div class="tier"><div>${art(i)}</div><div><b class="t${i}">${T.n}</b><div class="soft" style="line-height:1.1">${T.d}</div></div><div class="pts t${i}">${T.p}</div></div>`).join('')}</div>
 <div class="card" style="display:grid;gap:10px"><h3>Good to know</h3><p><b>Wrong answers are free.</b> You can keep trying until the clock runs out. Small typos are fixed for you.</p><p><b>Sonar</b> works once a dive. It outlines a Deep Cut, and that question then pays half.</p><p><b>Turned down unfairly?</b> Open the question on the results page and accept your answer. It scores 30, and I remember it.</p><p><b>Rarity is my estimate.</b> With no server there are no live player counts, so tiers come from how well known each answer is.</p><p><b>Puffer party:</b> answer to pass the fish. Repeats are refused. If it pops on your turn you lose a life, and rare answers fill the bar that earns one back.</p></div></div>`,{sub:false,depth:600})}
function settings(){page(`<div class="col">${head('Settings')}<button class="go" data-a="how">How to play</button><div class="card"><div class="opt"><label for="s1">Sound</label><select id="s1" data-s="sound">${opts([['true','On'],['false','Off']],S.set.sound)}</select></div><div class="opt"><label for="s2">Unlimited and pack timer</label><select id="s2" data-s="time">${opts(TIMES,S.set.time)}</select></div></div>
 <div class="card" style="display:grid;gap:10px"><h3>Move your progress</h3><p class="soft">Each device keeps its own scores. Copy the backup here, then paste it on the other one. Pasting replaces what is there.</p><button data-a="backup">Copy backup</button><label for="bk" class="soft">Paste a backup</label><textarea id="bk" rows="3" autocomplete="off"></textarea><button data-a="restore">Replace this device’s progress</button><div class="msg" id="bm"></div></div>
 <div class="card" style="display:grid;gap:10px"><h3>Start over</h3><button class="quiet" data-a="wipe">Erase all progress</button></div></div>`,{sub:false,depth:1200})}

// ---------- puffer party ----------
const BOTS=['Coral','Finn','Pearl','Gill','Marina','Barnaby','Squid','Dory-Ann','Kelp'];
function party(){const s=S.set;page(`<div class="col">${head('Puffer party','Name something nobody has said yet, then pass the fish. Don’t be holding it when it pops.')}<div class="card" style="display:grid;gap:12px"><div><label for="pn"><b>Players on this device</b></label><p class="soft" style="line-height:1.1">Separate names with commas. Pass the device round.</p><input id="pn" data-s="names" value="${esc(s.names)}" placeholder="You" maxlength="140" autocomplete="off" style="margin-top:6px"></div>
 <div><div class="opt"><label for="p1">Bots</label><select id="p1" data-s="bots">${opts([...Array(10)].map((_,i)=>[i,i]),s.bots)}</select></div><div class="opt"><label for="p2">Starting lives</label><select id="p2" data-s="lives">${opts([1,2,3,4,5].map(x=>[x,x]),s.lives)}</select></div><div class="opt"><label for="p3">Most lives</label><select id="p3" data-s="max">${opts([1,2,3,4,5,6].map(x=>[x,x]),s.max)}</select></div><div class="opt"><label for="p4">Shortest turn</label><select id="p4" data-s="turn">${opts([5,8,12,15].map(x=>[x,x+' seconds']),s.turn)}</select></div><div class="opt"><label for="p5">Points for a life</label><select id="p5" data-s="life">${opts([300,600,900].map(x=>[x,x]),s.life)}</select></div></div>
 <div class="msg bad" id="pm"></div><button class="go big" data-a="pgo">Start</button><p class="soft" style="line-height:1.1">One player against bots is rated. Your rating is ${S.rating}.</p></div></div>`,{sub:false,depth:500})}
function goParty(){
 const s=S.set,names=s.names.split(',').map(x=>x.trim().slice(0,14)).filter(Boolean).slice(0,10);if(!names.length)names.push('You');
 const bots=Math.min(+s.bots,10-names.length);if(names.length+bots<2)return $('#pm').textContent='Add a bot or a second player.';
 const lives=+s.lives,mx=Math.max(lives,+s.max);
 const pl=[...names.map(n=>({n,h:1})),...shuf(BOTS,Math.random).slice(0,bots).map(n=>({n,sk:.35+Math.random()*.6}))].map(p=>({...p,l:lives,x:0}));
 page(`<div class="col"><div class="bar on"><button class="ghost" data-a="party">✕ Leave</button><b id="rd"></b></div><div class="card" id="pc" style="display:grid;gap:10px"><div class="prompt" id="pr"></div><form class="ans" id="fm"><input id="in" aria-label="Your answer" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" maxlength="70"><button class="go" id="dv">Pass</button></form><div class="msg" id="ms"></div></div><div class="puff" id="pf">${spr('puff')}</div><div class="card"><div class="divers" id="ds"></div></div></div>`,{sub:false,depth:1400,focus:false});
 P={pl,mx,life:+s.life,turn:+s.turn*1000,t:Math.floor(Math.random()*pl.length),solo:names.length===1,out:[],asked:[],round:0};
 $('#fm').onsubmit=e=>{e.preventDefault();const p=P.pl[P.t];if(!p.h||P.pause)return;const v=$('#in').value.trim();if(!v)return;const c=check(P.q,v);
  if(!c){beep(160,.15,'sawtooth',.06);say('No echo. Try again.',1);fx($('#pc'),'jolt');$('#in').select();return}
  if(P.used.has(c.id)){beep(160,.15,'sawtooth',.06);say(`${title(c.n)} is taken.`,1);fx($('#pc'),'jolt');$('#in').select();return}hit(p,c)};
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
 const s=.5+Math.min(.42,P.age/30000*.42),j=calm?0:Math.sin(now/45)*Math.min(5,P.age/4500);$('#pf').firstChild.style.transform=`scale(${s}) rotate(${j}deg)`;$('#edge').className=P.age>9000?'danger':'';
 if(P.fuse<=0)return pop();
 const p=P.pl[P.t];if(!p.h&&(P.bot-=dt)<=0){
  const b=board(P.q),w=[4,2,5,1+p.sk*3,p.sk*2,p.sk*.4];let L=b.list.slice(0,b.ranked).map((e,id)=>({...e,id})).filter(e=>!P.used.has(e.id));if(!L.length)return pop();
  const ts=[...new Set(L.map(e=>e.t))];let r=Math.random()*ts.reduce((a,t)=>a+w[t],0),t=ts[0];for(const x of ts){r-=w[x];if(r<=0){t=x;break}}hit(p,pick(L.filter(e=>e.t===t)))}
}
function pop(){
 P.pause=true;const p=P.pl[P.t];p.l--;beep(120,.5,'sawtooth',.2,40);say(`Pop! ${p.n} ${p.l>0?'loses a life':'is out'}.`,1);if(p.l<1)P.out.unshift(P.t);if(DEEP)DEEP.pop();$('#pf').firstChild.style.opacity=0;$('#pf').style.position='relative';burst($('#pf'),['#ffb938','#fff1d0','#c9791a','#ff5252'],50);fx(rig,'shake');$('#edge').className='';draw();$('#in').value='';
 const me=P;setTimeout(()=>{if(P!==me)return;$('#pf').firstChild.style.opacity=1;const alive=P.pl.filter(x=>x.l>0);if(alive.length<2)return partyEnd(alive[0]);step();roundUp()},2200);
}
function partyEnd(w){
 const me=P,order=[me.pl.indexOf(w),...me.out],n=order.length;let note='';
 if(me.solo){const pos=order.indexOf(0),exp=me.pl.slice(1).reduce((a,b)=>a+1/(1+10**((800+b.sk*500-S.rating)/400)),0)/(n-1),got=(n-1-pos)/(n-1),d=Math.round(40*(got-exp));S.rating=Math.max(100,S.rating+d);note=`Rating ${S.rating} (${d>=0?'+':''}${d})`;save()}
 page(`<div class="col"><div class="on"><button class="ghost" data-a="home">‹ Surface</button><h1 style="font-size:clamp(40px,12vw,64px)">${esc(w.n)} ${w.n==='You'?'win':'wins'}</h1><p style="margin-top:6px;font-weight:700">${note}</p></div><div class="card">${order.map((i,x)=>`<div class="opt"><b>${x+1}. ${esc(me.pl[i].n)}</b><span class="soft">${x?'':'Last one floating'}</span></div>`).join('')}</div><div class="row"><button class="go" data-a="pgo">Play again</button><button data-a="party">Change players</button></div></div>`,{sub:false,depth:1400});chime(4);
}

// ---------- actions ----------
const A={next(){if(G.state!=='shown')return;next();const f=$('#in');if(f)f.focus({preventScroll:true})},home,unlimited,packs,archive:()=>archive(),challenge,mine,how,settings,party,resume,daily:goDaily,skip:()=>G.state==='ask'&&land(null),sonar,
 quit(){save();home()},stop:finish,ugo:goUnlimited,again:goUnlimited,pgo:goParty,cgo:v=>goChallenge(v),day:v=>day(+v),
 mon(v){let [y,m]=month;m+=+v;const d=new Date(y,m,1);month=[d.getFullYear(),d.getMonth()];archive()},
 pack(k){if(S.run&&S.run.pack===k)return resume();begin({mode:'pack',pack:k,title:PACKS[k][0]+' pack',qs:packQs(k),limit:+S.set.time})},
 buddy(v){S.buddy=+v;save();const y=ui.scrollTop;mine();ui.scrollTop=y},
 copy:(v,b)=>copy(shareText(),b),teach:(v,b)=>teach(+b.dataset.x,v),
 backup:(v,b)=>{const j=new TextEncoder().encode(JSON.stringify(S));let s='';j.forEach(c=>s+=String.fromCharCode(c));copy('TRENCH1:'+btoa(s),b)},
 restore(){const m=$('#bm');try{const t=$('#bk').value.trim();if(!t.startsWith('TRENCH1:'))throw 0;const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(8)),c=>c.charCodeAt(0))));if(!o.daily||!Array.isArray(o.tiers))throw 0;S=merge(o);save();m.className='msg';m.textContent='Progress replaced.'}catch(e){m.className='msg bad';m.textContent='That isn’t a complete Trench backup.'}},
 wipe(v,b){if(b.dataset.sure){S=fresh();save();home()}else{b.dataset.sure=1;b.textContent='Tap again to erase everything'}}};
ui.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const run=S.run;
 if(['ugo','again','cgo','pack','day'].includes(b.dataset.a)&&run&&run.i>0&&run.mode!=='daily'&&run.pack!==b.dataset.v&&!b.dataset.sure&&!(b.dataset.a==='day'&&S.daily[b.dataset.v])){b.dataset.sure=1;b.insertAdjacentHTML('beforeend','<small style="display:block;font-size:18px">Ends your paused dive. Tap again.</small>');return}
 A[b.dataset.a](b.dataset.v,b)});
const setter=e=>{const k=e.target.dataset.s;if(!k)return;const v=e.target.value;S.set[k]=k==='sound'?v==='true':v;save()};
ui.addEventListener('change',setter);ui.addEventListener('input',setter);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!G&&!P&&ui.querySelector('[data-a=daily],[data-a=day]')&&ui.querySelector('h1'))home()});
window.claude?.hot?.snapshot?.(()=>({}));
if('serviceWorker' in navigator&&isSecureContext&&location.protocol.startsWith('http')&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
home();requestAnimationFrame(frame);
window.TRENCH={check,board,daily,seeded,packQs,dayNo,get S(){return S},get G(){return G},get P(){return P},
 X:{A,ui,rig,page,head,opts,esc,fmt,norm,dist,pick,shuf,fx,burst,beep,chime,move,crank,drop,stop,copy,save,home,live,calm,DEEP,spr,DUR,goTo:v=>{goal=v},rng,today:()=>today(),nice,setTick:f=>{tick=setInterval(f,80);f()}}};
}
