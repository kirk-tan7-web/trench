'use strict';
// Study mode: timed quizzes from a pack. Missed questions come back later in the same dive and again on later days.
// A pack is {id,n:name,q:[question]}. Packs stay on this device. Nothing here goes online.
{
const X=TRENCH.X,{A,page,head,opts,esc,fmt,norm,dist,shuf,fx,burst,beep,chime,move,crank,drop,stop,copy,save,live,calm,DEEP}=X;
const $=s=>document.querySelector(s),St=()=>TRENCH.S.study,today=()=>TRENCH.dayNo(new Date()),rnd=Math.random;
const GAP=[0,1,3,7,16],TIMES=[['45','45 seconds'],['90','90 seconds'],['150','2½ minutes'],['0','No timer']];
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
const MATH={id:'math',n:'Math drills',drill:true};
const packOf=id=>id==='math'?MATH:id.startsWith('r:')?(r=>r&&{...(r.p==='math'?MATH:r.p),id})(TRENCH.S.league.rounds[id.slice(2)]):St().packs[id];
const ids=p=>p.drill?Object.keys(DRILLS):p.q.map(q=>hash(q.q));
const boxes=p=>St().box[p.id]=St().box[p.id]||{};
const topics={};const topicOf=(p,id)=>p.drill?topics[id]=topics[id]||DRILLS[id]().k:(p.q.find(q=>hash(q.q)===id)||{}).k||'General';
const mastery=p=>{const b=boxes(p),L=ids(p);return L.length?L.reduce((a,i)=>a+Math.min(4,b[i]?b[i].b:0),0)/(L.length*4):0};
// one question, ready to show: choices are mixed and drills get new numbers
const deal=(p,id)=>{const q=p.drill?DRILLS[id]():p.q.find(x=>hash(x.q)===id),o={...q,id};if(q.c){const a=q.a||0,right=q.c[a];o.c=q.c.length===2?[...q.c].sort().reverse():shuf(q.c,rnd);o.a=o.c.indexOf(right)}return o};

// ---------- packs in and out ----------
const text=(v,n)=>typeof v==='string'?v.replace(/\r/g,'').trim().slice(0,n):typeof v==='number'?String(v):'';
function clean(o){                              // keep only what a pack may hold
 if(!o||typeof o!=='object'||!Array.isArray(o.q))return null;const seen=new Set(),q=[];
 for(const x of o.q.slice(0,200)){if(!x||typeof x!=='object')continue;const e={q:text(x.q,700),w:text(x.w,900),k:text(x.k,50)||'General'};if(text(x.f,300))e.f=text(x.f,300);if(e.f&&Array.isArray(x.v)){const v=x.v.slice(0,10).map(s=>text(s,90)).filter(Boolean);if(v.length)e.v=v}if(!e.q||seen.has(e.q))continue;
  if(Array.isArray(x.c)){e.c=x.c.slice(0,6).map(c=>text(c,240));e.a=Number.isInteger(x.a)?x.a:0;if(e.c.length<2||e.c.some(c=>!c)||new Set(e.c).size<e.c.length||!e.c[e.a])continue}
  else if(typeof x.n==='number'&&isFinite(x.n)){e.n=x.n;e.tol=typeof x.tol==='number'&&x.tol>=0?x.tol:Math.max(.01,Math.abs(x.n)*.002)}
  else if(Array.isArray(x.s)){e.s=x.s.slice(0,12).map(s=>text(s,90)).filter(s=>norm(s));if(!e.s.length)continue}else continue;
  seen.add(e.q);q.push(e)}
 if(!q.length)return null;const id=text(o.id,24).replace(/[^\w-]/g,'');return{id:id&&id!=='math'&&!(id in {})?id:'p'+hash(q[0].q+q.length),n:text(o.n,60)||'Study pack',q}
}
// stops as soon as the result is bigger than any real pack, so a tiny code can't unfold into something that hangs the phone
const MAX=1.5e6;
const pipe=async(b,s)=>{const r=new Blob([b]).stream().pipeThrough(s).getReader(),L=[];let n=0;for(;;){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>MAX){r.cancel().catch(()=>{});throw Error('too big')}L.push(value)}const o=new Uint8Array(n);let i=0;for(const x of L){o.set(x,i);i+=x.length}return o};
const b64=u=>{let s='';u.forEach(c=>s+=String.fromCharCode(c));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function encode(p){const j=new TextEncoder().encode(JSON.stringify({id:p.id,n:p.n,q:p.q}));try{return'TRENCHPACK1:'+b64(await pipe(j,new CompressionStream('deflate-raw')))}catch(e){return'TRENCHPACK0:'+b64(j)}}
async function decode(t){if(String(t).length>4e6)return null;const m=String(t).replace(/\s+/g,'').match(/TRENCHPACK([01]):([\w+/=-]+)/);if(!m)return null;try{let u=un64(m[2]);if(m[1]==='1')u=await pipe(u,new DecompressionStream('deflate-raw'));return u.length>MAX?null:clean(JSON.parse(new TextDecoder().decode(u)))}catch(e){return null}}
// a pasted pack: a code, or the JSON an AI chat wrote, with or without text around it
async function read(t){t=String(t);if(t.length>4e6)return null;if(/TRENCHPACK[01]:/.test(t))return decode(t);
 const tries=[t,t.replace(/[“”]/g,'"').replace(/\u00a0/g,' ')];for(const x of tries)for(const [a,b] of [['{','}'],['[',']']]){const i=x.indexOf(a),j=x.lastIndexOf(b);if(i<0||j<i)continue;try{const o=JSON.parse(x.slice(i,j+1).replace(/,(\s*[}\]])/g,'$1')),p=clean(Array.isArray(o)?{q:o}:o);if(p)return p}catch(e){}}
 return null}
// a shared pack never replaces a different one of yours that has the same id
const adopt=p=>{const o=St().packs[p.id];return o&&JSON.stringify(o.q)!==JSON.stringify(p.q)?{...p,id:'p'+hash(JSON.stringify(p.q))}:p};
const add=p=>{const old=St().packs[p.id];St().packs[p.id]=p;if(!save()){old?St().packs[p.id]=old:delete St().packs[p.id];save();live('This device is out of space for packs.');return false}if(window.TRENCH_MAKER)TRENCH_MAKER.saved(p)};
const site=()=>/claude|^$/.test(location.hostname)?window.TRENCH_SITE||'':location.origin+location.pathname;

// ---------- screens ----------
function study(){
 const r=St().run,L=[MATH,...Object.values(St().packs)];
 page(`<div class="col">${head('Study','Miss one and it comes back a few questions later, then again on another day.')}
 ${r?`<div class="card"><div class="bar"><div><h3>Paused</h3><span class="soft">${esc(r.name)}, question ${r.i+1} of ${r.list.length}</span></div><button class="go" data-a="sresume">Resume</button></div></div>`:''}
 ${L.map(p=>{const b=boxes(p),I=ids(p),due=I.filter(i=>b[i]&&b[i].d<=today()).length,k=mastery(p);return`<button class="pack" data-a="spack" data-v="${esc(p.id)}"><span class="bar"><b class="num">${esc(p.n)}</b><span class="soft">${due?`${due} to review`:p.drill?'Endless':`${I.length} question${I.length>1?'s':''}`}</span></span><span class="soft">Learned to ${fmt(k*7000)} of 7,000 m</span><span class="meter"><i style="width:${k*100}%"></i></span></button>`}).join('')}
 <div id="mk"></div>
 <form class="card" id="im" style="display:grid;gap:10px"><h3>Add a pack</h3><label for="pc" class="soft">Paste a pack code from a friend, or the reply from your AI chat. It is saved on this device and works offline.</label><textarea id="pc" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><button>Add pack</button><div class="msg" id="pm" role="status"></div></form>
 <div class="card"><div class="opt"><label for="st">Time for each question</label><select id="st" data-s="stime">${opts(TIMES,TRENCH.S.set.stime)}</select></div></div>${window.TOOLS?TOOLS.switches():''}</div>`,{sub:false,depth:700+Math.min(4500,mastery(MATH)*4500)});
 $('#im').onsubmit=async e=>{e.preventDefault();const p=await read($('#pc').value),m=$('#pm');if(!m)return;if(!p){m.className='msg bad';m.textContent='I can’t read that. Copy the whole code or the whole reply and try again.';return}const n=adopt(p);add(n);pack(n.id)};
 const mk=$('#mk');mk.className='card';mk.innerHTML=`<button class="go big" data-a="${window.TRENCH_MAKER?'make':'create'}">Make a pack</button><p class="soft" style="margin-top:12px">${window.TRENCH_MAKER?'From Canvas lessons, slides, photos or notes.':'From your slides with any AI chat, or by hand.'}</p>`;if(window.TRENCH_MAKER)mk.after($('#im'));
}
function byTopic(p){const b=boxes(p),T={};for(const i of ids(p)){const k=topicOf(p,i),t=T[k]=T[k]||{k,m:0,n:0,a:0,o:0};t.n++;if(b[i]){t.m+=Math.min(4,b[i].b);t.a+=b[i].n;t.o+=b[i].o}}return Object.values(T).map(t=>({...t,m:t.m/(t.n*4),r:t.a?t.o/t.a:null})).sort((x,y)=>(x.r??2)-(y.r??2))}
function pack(id){
 const p=packOf(id);if(!p)return study();const T=byTopic(p),b=boxes(p),weak=ids(p).filter(i=>b[i]&&b[i].o<b[i].n&&b[i].b<3),ex=St().log.filter(l=>l.p===id&&l.m==='exam').slice(-1)[0];
 page(`<div class="col"><div class="on"><button class="ghost" data-a="study">‹ Study</button><h2>${esc(p.n)}</h2><p class="soft" style="margin-top:6px">${p.drill?'New numbers every time, with worked answers.':`${p.q.length} question${p.q.length>1?'s':''}.`} ${ex?`Last mock exam: ${ex.s}%.`:''}</p></div>
 <div class="card" style="display:grid;gap:12px"><button class="go big" data-a="sgo" data-v="${esc(id)}" data-m="practice">Practice</button><p class="soft">Ten questions. The answer and the reason show after each one.</p>
 <div class="row"><button data-a="sgo" data-v="${esc(id)}" data-m="exam">Mock exam</button><button data-a="sgo" data-v="${esc(id)}" data-m="weak" ${weak.length?'':'disabled'}>Weak spots${weak.length?` (${weak.length})`:''}</button></div><p class="soft">A mock exam is up to 20 questions, with no feedback until the end.</p></div>
 <div class="card"><h3 style="margin-bottom:6px">Topics, weakest first</h3>${T.map(t=>`<div class="tp"><span>${esc(t.k)}</span><b style="text-align:right">${t.r===null?'new':Math.round(t.r*100)+'%'}</b><span class="meter"><i style="width:${t.m*100}%"></i></span></div>`).join('')}<p class="soft" style="margin-top:6px">The percent is first tries you got right. The bar fills as answers stick over days.</p></div>
 ${p.drill?'':`<div class="card" style="display:grid;gap:10px"><h3>Share or move this pack</h3><div class="row"><button data-a="scode" data-v="${esc(id)}">Copy pack code</button>${site()?`<button data-a="slink" data-v="${esc(id)}">Copy link</button>`:''}</div><p class="soft">Paste the code under Study on the other device. If the pack came from class material, keep it between classmates.</p><button data-a="sedit" data-v="${esc(id)}">Edit questions</button><button class="quiet" data-a="sdel" data-v="${esc(id)}">Delete pack</button></div>`}</div>`,{depth:Math.round(mastery(p)*7000),lift:.26,side:true});
}

// ---------- making a pack, for anyone ----------
const PROMPT=(n,f)=>`Make a ${n}-question exam practice quiz from the slides, photos or notes I attach or paste here. If I have not given you any material yet, ask me for it first.

Rules:
- Test only what my material teaches. Write original questions with new situations and new numbers. Do not copy its sentences or exercises.
- About half multiple choice, the rest typed numbers or short typed answers. For calculations, work each one out step by step before you write it down.
- Every question stands alone and has one clearly correct answer. Say how to round and what unit to use.
- Wrong choices should be believable mistakes.
- Before you reply, solve every question again from scratch and fix or remove any that do not match.
- Plain text only inside the questions: no Markdown and no LaTeX. Use symbols such as × ÷ ² √ ≤.
${f?`- Focus on: ${f}\n`:''}
Reply with one JSON code block and nothing else, in this shape:
{"n":"short pack name","q":[
{"q":"question","c":["correct choice","wrong","wrong","wrong"],"a":0,"w":"why it is right","k":"topic"},
{"q":"question","n":12.5,"tol":0.05,"w":"the working","k":"topic"},
{"q":"question","s":["accepted answer","other spelling"],"w":"why","k":"topic"}
]}
When a question needs a formula, also add "f":"I = Prt" and "v":["I: interest","P: principal","r: yearly rate as a decimal","t: time in years"]. Give the general formula and what each letter means, never the values or the answer.
Always put the correct choice first; the app shuffles them. "tol" is the accepted difference for number answers. "k" is a topic of one to three words, reused across questions, with three to eight topics overall.`;
function create(){
 page(`<div class="col"><div class="on"><button class="ghost" data-a="study">‹ Study</button><h2>Make a pack</h2></div>
 <div class="card" style="display:grid;gap:11px"><h3>With any AI chat</h3><p>Use Claude, ChatGPT, Gemini or any other one that can read files.</p><div class="opt" style="padding:0"><label for="cn">Questions</label><select id="cn">${opts([['15','15'],['25','25'],['40','40']],'25')}</select></div><label for="cf" class="soft">Focus on (optional)</label><input id="cf" maxlength="200" placeholder="chapters 3 to 5, formulas" autocomplete="off">
 <p><span class="yes">1.</span> Copy the instructions.</p><button class="go" id="cp">Copy instructions</button><p><span class="yes">2.</span> Paste them in your AI chat and attach your slides, photos or notes.</p><p><span class="yes">3.</span> Copy its whole reply and paste it here.</p><textarea id="cr" rows="4" aria-label="The reply from your AI chat" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><button class="go" id="ca">Add pack</button><div class="msg" id="cm" role="status"></div><p class="soft">AI can get answers wrong. If one looks off, fix it with Edit questions.</p></div>
 <div class="card" style="display:grid;gap:10px"><h3>By hand</h3><p class="soft">Works offline. Your draft is kept if you leave.</p><button data-a="sedit" data-v="">${St().draft&&!St().draft.id?`Continue draft (${St().draft.q.length})`:'Write questions'}</button></div></div>`,{sub:false,depth:1600});
 $('#cp').onclick=e=>copy(PROMPT($('#cn').value,$('#cf').value.trim()),e.target);
 $('#ca').onclick=async()=>{const p=await read($('#cr').value),m=$('#cm');if(!m)return;if(!p){m.className='msg bad';m.textContent='I can’t find a quiz in that. Copy the whole reply, from the first { to the last }.';return}add(p);pack(p.id)};
}
const brief=q=>q.c?q.c[q.a]:q.n!=null?String(q.n):q.s.join('; ');
function edit(id,at=-1){
 let d=St().draft;if(id&&(!d||d.id!==id)){const p=St().packs[id];if(!p)return study();d=JSON.parse(JSON.stringify(p))}else if(!id&&(!d||d.id))d={n:'',q:[]};St().draft=d;save();
 const q=d.q[at]||{},o=q.c?q.c.filter((_,i)=>i!==q.a):[];
 page(`<div class="col"><div class="on"><button class="ghost" data-a="${id?'spack':'create'}" data-v="${esc(id||'')}">‹ Back</button><h2>${id?'Edit pack':'New pack'}</h2></div>
 <div class="card" style="display:grid;gap:8px"><label for="en" class="soft">Pack name</label><input id="en" maxlength="60" value="${esc(d.n)}" autocomplete="off"></div>
 <form class="card" id="ef" style="display:grid;gap:8px"><h3>${at<0?`Question ${d.q.length+1}`:`Change question ${at+1}`}</h3><label for="eq" class="soft">Question</label><textarea id="eq" rows="3" maxlength="700">${esc(q.q||'')}</textarea><label for="ea" class="soft">Right answer. For words, separate other accepted spellings with ;</label><input id="ea" maxlength="240" value="${esc(q.q?brief(q):'')}" autocomplete="off" autocapitalize="off"><div class="soft">Wrong choices. Leave empty for a typed answer.</div>${[0,1,2].map(i=>`<input class="ew" aria-label="Wrong choice ${i+1}" maxlength="240" value="${esc(o[i]||'')}" autocomplete="off">`).join('')}<label for="ey" class="soft">Why (optional)</label><textarea id="ey" rows="2" maxlength="900">${esc(q.w||'')}</textarea><label for="ez" class="soft">Formula (optional)</label><input id="ez" maxlength="300" value="${esc(q.f||'')}" autocomplete="off" autocapitalize="off"><label for="et" class="soft">Topic (optional)</label><input id="et" maxlength="50" value="${esc(q.k||(d.q.at(-1)||{}).k||'')}" autocomplete="off"><button class="go">${at<0?'Add question':'Save question'}</button><div class="msg" id="em" role="status"></div></form>
 <button class="go big" id="es" ${d.q.length?'':'disabled'} >Save pack (${d.q.length})</button>
 ${d.q.length?`<div class="card"><h3>Questions</h3><div class="srcs">${d.q.map((x,i)=>`<div><span>${i+1}. ${esc(x.q.slice(0,120))}<br><span class="yes">${esc(brief(x))}</span></span><span style="flex:none"><button class="ghost" data-a="seq" data-v="${i}">Edit</button><button class="ghost" data-a="seqx" data-v="${i}" aria-label="Delete question ${i+1}">✕</button></span></div>`).join('')}</div></div>`:''}</div>`,{sub:false,depth:1600});
 $('#en').oninput=e=>{d.n=e.target.value;save()};
 $('#ef').onsubmit=e=>{e.preventDefault();const v=i=>$(i).value.trim(),bad=t=>{$('#em').className='msg bad';$('#em').textContent=t},a=v('#ea'),w=[...document.querySelectorAll('.ew')].map(x=>x.value.trim()).filter(Boolean);if(!v('#eq')||!a)return bad('Add a question and its answer.');
  const n=number(a),same=q.n!=null&&n===q.n,x=clean({q:[{q:v('#eq'),w:v('#ey'),k:v('#et'),f:v('#ez'),...(v('#ez')===q.f?{v:q.v}:{}),...(w.length?{c:[a,...w],a:0}:n!==null?{n,...(same?{tol:q.tol}:{})}:{s:a.split(';')})}]});if(!x)return bad('Two choices are the same. Make each one different.');if(d.q.some((y,i)=>i!==at&&y.q===x.q[0].q))return bad('That question is already in the pack.');
  if(at<0)d.q.push(x.q[0]);else d.q[at]=x.q[0];save();beep(620,.1,'triangle',.1);edit(id);$('#em').className='msg';$('#em').textContent=at<0?'Added.':'Saved.';$('#eq').focus({preventScroll:true})};
 $('#es').onclick=()=>{const p=clean({...d,id:id||'p'+Date.now().toString(36)});if(!p)return;St().draft=null;add(p);pack(p.id)};
}

// ---------- a quiz ----------
let Q=null;
function choose(p,mode,n){
 const b=boxes(p),t=today(),I=shuf(ids(p),rnd);if(mode==='weak')return I.filter(i=>b[i]&&b[i].o<b[i].n&&b[i].b<3).sort((x,y)=>b[x].b-b[y].b).slice(0,n);
 if(mode==='exam'){const o=I.slice(0,n);while(p.drill&&o.length<n)o.push(I[o.length%I.length]);return o}
 const due=I.filter(i=>b[i]&&b[i].d<=t).sort((x,y)=>b[x].b-b[y].b),neu=I.filter(i=>!b[i]),later=I.filter(i=>b[i]&&b[i].d>t).sort((x,y)=>b[x].d-b[y].d);
 return shuf([...due.slice(0,neu.length>2?n-3:n),...neu,...later].slice(0,n),rnd);
}
function go(id,mode){
 const p=packOf(id);if(!p)return study();const L=choose(p,mode,mode==='exam'?20:mode==='check'?5:10);if(!L.length)return pack(id);
 Q={p:id,name:p.n,mode,list:L.map(i=>({...deal(p,i)})),i:0,log:[],run:0,m:0,limit:+TRENCH.S.set.stime};Q.step=Math.floor(7000/L.length);keep();play();
}
// a league round: the same questions, order and numbers for everyone, 60 seconds each, one try
function league(id){const R=TRENCH.S.league.rounds[id],p=packOf('r:'+id),real=Math.random;let list;try{Math.random=X.rng(R.s);const I=shuf(ids(p),Math.random);list=I.slice(0,10).map(i=>{const q=p.drill?DRILLS[i]():p.q.find(x=>hash(x.q)===i),o={...q,id:i};if(q.c){const right=q.c[q.a||0];o.c=shuf(q.c,Math.random);o.a=o.c.indexOf(right)}return o})}finally{Math.random=real}
 Q={p:'r:'+id,name:R.n,mode:'league',list,i:0,log:[],run:0,m:0,limit:60,pts:0};Q.step=Math.floor(7000/list.length);keep();play()}
const keep=()=>{St().run=Q;save()};
function play(){
 page(`<div class="col"><div class="hud"><div><small>Depth</small><span id="dep" class="num"></span></div><button class="ghost" data-a="squit">✕ Pause</button><div><small>${Q.mode==='exam'?'Exam':Q.mode==='league'?'Round':'Streak'}</small><span id="sc" class="num" style="display:inline-block"></span></div></div><div class="dots" id="dt" role="img"></div><div id="bd"></div></div>`,{lift:.86,depth:Q.m,focus:false,labels:false});
 $('#dep').dataset.v=Q.m;$('#dep').innerHTML=X.mtr(Q.m);ask();
}
function ask(){
 stop();if(Q.i>=Q.list.length)return finish();const q=Q.list[Q.i],n=Q.list.length;Q.state='ask';if(!Q.end&&Q.limit)Q.end=Date.now()+Q.limit*1000+600;keep();
 $('#dt').setAttribute('aria-label',`Question ${Q.i+1} of ${n}`);$('#dt').innerHTML=Q.list.map((_,x)=>{const l=Q.log[x],v=l?(/exam|league/.test(Q.mode)?'--t2':l.ok?'--ac':'--no'):0;return`<i class="${x===Q.i?'cur':''}" ${v?`style="background:var(${v})"`:''}></i>`}).join('');
 $('#sc').textContent=/exam|league/.test(Q.mode)?`${Q.i+1}/${n}`:Q.run;
 $('#bd').innerHTML=`<div class="card ask" id="qc"><div class="timer ${Q.limit?'':'hide'}" id="tm"><i></i></div><div class="soft">${esc(q.k)}${q.again?'. Second look':''}</div><div class="sq" id="pr">${esc(q.q)}</div>${window.TOOLS?TOOLS.row(q,(packOf(Q.p)||{}).drill):''}
 ${q.c?`<div class="ch">${q.c.map((c,x)=>`<button type="button" data-a="spick" data-v="${x}" style="animation-delay:${.12+x*.07}s"><i>${'ABCDEF'[x]}</i><span>${esc(c)}</span></button>`).join('')}</div>`:`<form class="ans" id="fm"><input id="in" aria-label="Your answer" placeholder="${q.n!=null?'number':'type an answer'}" ${q.n!=null?'inputmode="text"':''} autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="90"><button class="go">Dive</button></form>`}
 <div class="bar"><div class="msg" id="ms"></div><button class="ghost" type="button" data-a="sskip">I don’t know</button></div></div>`;
 X.ui.scrollTop=0;live(q.q);const f=$('#in');if(f){f.focus({preventScroll:true});$('#fm').onsubmit=e=>{e.preventDefault();typed()}}else{const h=$('#pr');h.tabIndex=-1;h.style.outline='none';h.focus({preventScroll:true})}
 if(Q.limit){let s0=99;X.setTick(()=>{if(!Q||Q.state!=='ask')return;const left=Q.end-Date.now(),e=$('#tm');if(!e)return;e.firstChild.style.transform=`scaleX(${Math.max(0,Math.min(1,left/(Q.limit*1000)))})`;e.classList.toggle('low',left<9000);$('#edge').className=left<9000?'danger':'';const s=Math.ceil(left/1000);if(s<s0&&s<=5&&s>0)beep(520,.06,'square',.04);s0=s;if(left<=0){const v=$('#in')?$('#in').value.trim():'';v&&right(q,v)!==null?mark(right(q,v),v):mark(false,'',true)}})}
}
const number=v=>{v=v.replace(/[₱$,%\s]|php/gi,'').replace(/[−–]/g,'-');const f=v.match(/^(-?[\d.]+)\/([\d.]+)$/);const x=f?f[1]/f[2]:/^[-+]?(\d+\.?\d*|\.\d+)$/.test(v)?+v:NaN;return isFinite(x)?x:null};
function right(q,v){                             // true, false, or null when it cannot be read
 if(q.n!=null){const x=number(v);return x===null?null:Math.abs(x-q.n)<=q.tol+1e-9}
 const k=norm(v);if(!k)return null;return q.s.some(s=>{const a=norm(s);if(a===k||a.replace(/ /g,'')===k.replace(/ /g,''))return true;return a.length>=6&&!/\d/.test(a)&&dist(a,k,a.length>10?2:1)<=(a.length>10?2:1)})}
function typed(){if(Q.state!=='ask')return;const v=$('#in').value.trim(),q=Q.list[Q.i];if(!v)return;const r=right(q,v);if(r===null){$('#ms').className='msg bad';$('#ms').textContent='Type a number, such as 1250.50 or -3/4.';fx($('#qc'),'jolt');return}mark(r,v)}
const shown=q=>q.c?q.c[q.a]:q.p?'₱'+q.n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):q.n!=null?q.n.toLocaleString('en-US',{maximumFractionDigits:4}):q.s[0];
function score(q,ok){                            // only the first try in a quiz counts toward learning
 const b=boxes(packOf(Q.p)||{id:Q.p}),o=b[q.id]||{b:0,n:0,o:0};o.n++;if(ok){o.o++;o.b=Math.min(4,o.b+1)}else o.b=0;o.d=today()+GAP[o.b];b[q.id]=o;
}
function mark(ok,ans,late){
 if(Q.state!=='ask')return;stop();const q=Q.list[Q.i],exam=Q.mode==='exam'||Q.mode==='league';if(Q.mode==='league'&&ok)Q.pts+=100+Math.round(50*Math.max(0,Math.min(1,(Q.end-Date.now())/6e4)));Q.state='shown';Q.end=0;
 Q.prev=JSON.stringify((boxes(packOf(Q.p))||{})[q.id]||null);if(!q.again)score(q,ok);
 Q.log.push({ok,a:ans,late,again:!!q.again});Q.run=ok?Q.run+1:0;Q.i++;
 const p=packOf(Q.p);let back=false;
 if(!ok&&!exam&&(q.again||0)<2&&p){const at=Math.min(Q.list.length,Q.i+3),d={...deal(p,q.id),again:(q.again||0)+1};Q.list.splice(at,0,d);back=true}
 const from=Q.m;if(ok&&!q.again)Q.m=Math.min(7000,Q.m+Q.step);else if(ok)Q.m=Math.min(7000,Q.m+Math.round(Q.step*.6));keep();
 fx($('#crt'),'zap');const tier=exam?1:ok?Math.min(5,Q.run):0;
 if(exam){beep(620,.06,'square',.05);if(ok||1){Q.m=Math.min(7000,from+Q.step);drop(Q.m,1);crank($('#dep'),Q.m,900)}keep();return ask()}
 if(ok){drop(Q.m,tier);crank($('#dep'),Q.m,calm?0:X.DUR[tier]*1000);beep(520,X.DUR[tier],'sine',.08,Math.max(60,420-tier*70));setTimeout(()=>{if(DEEP)DEEP.hit(tier);chime(tier);move(['sad','dart','dart','jet','punch','loop'][tier]);if(tier>=2)fx(X.rig,tier>=4?'shake':'jolt')},calm?0:X.DUR[tier]*1000)}
 else{beep(200,.4,'sawtooth',.07,90);move('sad');if(DEEP)DEEP.bad();fx(X.rig,'jolt')}
 $('#sc').textContent=Q.run;if(ok)fx($('#sc'),'slam');
 const say=ok?['','Correct','Two in a row','Three in a row','Four in a row',`${Q.run} in a row`][Math.min(5,Q.run)]:late?'Out of time':ans?'Not quite':'Now you know';
 $('#bd').innerHTML=`<div class="card verdict ${ok?'t'+tier:'no'}" id="vd"><h3>${say}</h3><div class="soft">${esc(q.q.split('\n')[0])}</div>${!ok&&ans?`<div>You said <span class="no">${esc(ans)}</span></div>`:''}<div>${ok?'':'Answer: '}<span class="yes shown">${esc(shown(q))}</span></div>${q.w?`<div class="why">${esc(q.w)}</div>`:''}${back?'<div class="soft">This one comes back soon.</div>':''}
 <div class="row">${!ok&&q.s&&ans?'<button class="quiet" data-a="sfix">Count mine as right</button>':''}<button class="go" id="nx" data-a="snext">${Q.i>=Q.list.length?'See results':'Next'}</button></div></div>`;
 X.ui.scrollTop=0;if(ok&&tier>=4)burst($('#bd'),[5,4,3].map(i=>X.TC[i]).concat('#fff'),26);$('#nx').focus({preventScroll:true});live(`${say}. ${shown(q)}`);
}
function fix(){const l=Q.log.at(-1),q=Q.list[Q.i-1];if(l.ok)return;l.ok=true;if(!q.again){const b=boxes(packOf(Q.p)),o=JSON.parse(Q.prev);if(o)b[q.id]=o;else delete b[q.id];score(q,true)}const j=Q.list.findIndex((x,i)=>i>=Q.i&&x.id===q.id&&x.again);if(j>0)Q.list.splice(j,1);Q.m=Math.min(7000,Q.m+Q.step);Q.run=1;keep();next()}
const next=()=>{if(Q&&Q.state==='shown'){beep(420,.08,'triangle',.08);const d=$('#dep');if(d){ask()}else play()}};
let last=null;
function finish(){
 const g=Q;St().run=null;Q=null;const first=g.log.map((l,x)=>({...l,q:g.list[x]})).filter(l=>!l.again),ok=first.filter(l=>l.ok).length,s=Math.round(ok/first.length*100),T={};if(g.mode==='league')return TRENCH_LEAGUE.done(g.p.slice(2),g.pts,ok,first.filter(l=>!l.ok).map(l=>({q:l.q.q,y:l.a,a:shown(l.q),w:l.q.w})));
 for(const l of first){const t=T[l.q.k]=T[l.q.k]||[0,0];t[1]++;if(l.ok)t[0]++}
 St().log.push({p:g.p,m:g.mode,s,d:today()});St().log=St().log.slice(-200);save();last=g;const miss=first.filter(l=>!l.ok);
 page(`<div class="col"><div class="on"><button class="ghost" data-a="spack" data-v="${esc(g.p)}">‹ ${esc(g.name)}</button><p>${{exam:'Mock exam',weak:'Weak spots',practice:'Practice',check:'Focus check'}[g.mode]}</p><div class="big-num">${s}%</div><h3>${ok} of ${first.length} right first time</h3></div>
 <div class="row"><button class="go" data-a="sgo" data-v="${esc(g.p)}" data-m="${g.mode==='check'?'practice':g.mode}">Go again</button>${miss.length?`<button data-a="sgo" data-v="${esc(g.p)}" data-m="weak">Drill the misses</button>`:'<button data-a="study">All packs</button>'}</div>
 <div class="card"><h3 style="margin-bottom:6px">By topic</h3>${Object.entries(T).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(([k,[a,n]])=>`<div class="tp"><span>${esc(k)}</span><b style="text-align:right">${a}/${n}</b><span class="meter"><i style="width:${a/n*100}%"></i></span></div>`).join('')}</div>
 ${miss.length?`<div class="card"><h3>What you missed</h3>${miss.map((l,x)=>`<div class="res" style="animation-delay:${x*70}ms"><div class="why">${esc(l.q.q)}</div>${l.a?`<div>You said <span class="no">${esc(l.a)}</span></div>`:''}<div>Answer: <span class="yes">${esc(shown(l.q))}</span></div>${l.q.w?`<div class="why soft">${esc(l.q.w)}</div>`:''}</div>`).join('')}</div>`:''}</div>`,{depth:s*70,lift:.3,side:true});
 move(s>=85?'loop':s>=60?'jet':'sad');if(s>=60)chime(s>=85?5:3);if(s>=85&&DEEP)DEEP.hit(5);
}

const did=()=>St().draft&&St().draft.id||'';
Object.assign(A,{study,create:()=>create(),sedit:v=>edit(v),seq:v=>{edit(did(),+v);const f=$('#ef');f.scrollIntoView({block:'start'})},seqx:v=>{const d=St().draft,y=X.ui.scrollTop;d.q.splice(+v,1);edit(did());X.ui.scrollTop=y},spack:pack,sgo:(v,b)=>{const m=b.dataset.m;if(m==='weak'&&!choose(packOf(v),'weak',10).length)return pack(v);go(v,m)},
 spick:v=>{if(Q&&Q.state==='ask'){const q=Q.list[Q.i];mark(+v===q.a,q.c[+v])}},sskip:()=>Q&&mark(false,''),snext:next,sfix:fix,squit(){if(Q){if(Q.mode!=='league')Q.end=0;if(Q.state==='shown'&&Q.i>=Q.list.length)return finish();keep()}Q=null;study()},
 sresume(){Q=St().run;if(!Q||!packOf(Q.p)){St().run=null;Q=null;return study()}if(Q.mode!=='league')Q.end=0;play()},
 scode:async(v,b)=>copy(await encode(packOf(v)),b),slink:async(v,b)=>copy(site()+'#pack='+await encode(packOf(v)),b),
 sdel(v,b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to delete';return}if(window.TRENCH_MAKER)TRENCH_MAKER.removed(v);delete St().packs[v];delete St().box[v];if(St().run&&St().run.p===v)St().run=null;if(did()===v)St().draft=null;save();study()}});
addEventListener('keydown',e=>{if(!Q||e.metaKey||e.ctrlKey||e.altKey||Q.state!=='ask'||!Q.list[Q.i]?.c||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;const k='abcdef'.indexOf(e.key.toLowerCase()),n=k>=0?k:+e.key-1;const b=document.querySelector(`[data-a=spick][data-v="${n}"]`);if(b)b.click()});
// a link that carries a pack: show it, and add it only when asked
async function linked(){if(location.hash.startsWith('#round=')){const h=location.hash.slice(7);history.replaceState(null,'',location.pathname+location.search);return TRENCH_LEAGUE.take(h)}if(!location.hash.startsWith('#pack='))return;let p=await decode(location.hash.slice(6));history.replaceState(null,'',location.pathname+location.search);if(!p)return;p=adopt(p);
 page(`<div class="col">${head('Study pack','Someone shared this with you.')}<div class="card" style="display:grid;gap:12px"><h3>${esc(p.n)}</h3><p class="soft">${p.q.length} questions: ${esc([...new Set(p.q.map(q=>q.k))].slice(0,8).join(', '))}</p><button class="go big" id="ap">Add and study</button><p class="soft">It is saved in this browser. For the Home Screen app, use the pack code instead.</p></div></div>`,{depth:900,sub:false});$('#ap').onclick=()=>{add(p);pack(p.id)}}
addEventListener('hashchange',linked);addEventListener('DOMContentLoaded',()=>setTimeout(linked));
TRENCH.study={start:go,league,pipe,b64,un64,hash,site,packOf,mastery,clean,encode,decode,read,PROMPT,add,right,pack,deal,get Q(){return Q},MATH};
}
