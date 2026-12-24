'use strict';
// Study tools: a calculator, a whiteboard and the formula for a question. Each has its own switch in Study and Settings.
{
const X=TRENCH.X,{A,esc,norm,beep,calm}=X,$=s=>document.querySelector(s),on=k=>TRENCH.S.set[k]!=='false';
// [formula, what each letter stands for]. The drills name theirs; packs can carry their own, or match one of the topics further down.
const I='interest, in pesos',P='principal, the amount at the start',R='yearly rate, as a decimal (8% is 0.08)',T='time, in years',AA='amount at the end',NN='times it compounds in a year';
const comp=['A = P(1 + r/n)^(nt)',[['A',AA],['P',P],['r',R],['n',NN],['t',T]]],pay=['PMT = P·i ÷ (1 − (1 + i)^−N)',[['PMT','payment each month'],['P','amount borrowed'],['i','monthly rate: yearly rate ÷ 12'],['N','number of payments']]];
const F={
 simple:['I = Prt',[['I',I],['P',P],['r',R],['t',T]]],ordinary:['I = Prt\nt = days ÷ 360',[['I',I],['P',P],['r',R],['t','time as a part of a 360-day year']]],
 maturity:['A = P(1 + rt)',[['A','maturity value'],['P',P],['r',R],['t','time in years: months ÷ 12']]],rate:['r = I ÷ (Pt)',[['r','yearly rate, as a decimal'],['I',I],['P',P],['t',T]]],
 compound:comp,cinterest:['A = P(1 + r/n)^(nt)\nInterest = A − P',comp[1]],present:['P = A ÷ (1 + r/n)^(nt)',[['P','deposit needed today'],['A','amount wanted later'],['r',R],['n',NN],['t',T]]],
 effective:['Y = (1 + r/n)^n − 1',[['Y','effective annual yield, as a decimal'],['r',R],['n',NN]]],payment:pay,loaninterest:['Interest = PMT × N − P',[['PMT','payment each month'],['N','number of payments'],['P','amount borrowed']]],
 average:['ADB = (B₁d₁ + B₂d₂) ÷ D',[['ADB','average daily balance'],['B','each balance'],['d','days at that balance'],['D','days in the cycle']]],card:['Charge = ADB × i',[['ADB','average daily balance'],['i','monthly rate, as a decimal']]],
 mean:['x̄ = Σx ÷ n',[['x̄','mean'],['Σx','all the values added'],['n','how many values']]],median:['Put the values in order.\nn odd: the middle one. n even: average the middle two.',[['n','how many values']]],
 sd:['s = √( Σ(x − x̄)² ÷ (n − 1) )',[['s','sample standard deviation'],['x','each value'],['x̄','mean'],['n','how many values']]],z:['z = (x − μ) ÷ σ',[['z','z-score'],['x','the value'],['μ','mean'],['σ','standard deviation']]],
 normal:['z = (x − μ) ÷ σ',[['z','standard deviations from the mean'],['μ','mean'],['σ','standard deviation']]],weighted:['Grade = Σ(w × x)',[['w','weight of each part, as a decimal'],['x','score in that part']]],
 predict:['ŷ = a + bx',[['ŷ','predicted value'],['a','intercept'],['b','slope'],['x','the given value']]],slope:['b = (nΣxy − ΣxΣy) ÷ (nΣx² − (Σx)²)',[['b','slope'],['n','number of points'],['Σxy','each x times its y, added'],['Σx²','each x squared, added']]],
 residual:['Residual = y − ŷ',[['y','actual value'],['ŷ','predicted value']]],lpmax:['z = ax + by\nTest z at every corner of the region.',[['z','the quantity to maximize'],['a, b','value of each x and each y']]],
 lpset:['ax + by ≤ L',[['a, b','amount each item uses'],['x, y','how many of each item'],['L','the limit']]],degree:['Σdeg = 2E',[['Σdeg','all the degrees added'],['E','number of edges']]],complete:['E = n(n − 1) ÷ 2',[['E','number of edges'],['n','number of vertices']]],
 euler:['Count the vertices with an odd degree.',[['degree','number of edges that meet at a vertex']]],tree:['E = n − 1',[['E','number of edges'],['n','number of vertices']]],
 tobase:['N ÷ b, keep each remainder, read them upward',[['N','the base 10 number'],['b','the new base']]],frombase:['N = Σ d × b^k',[['d','each digit (A is 10, up to F is 15)'],['b','the base'],['k','place, counted from 0 on the right']]],
 union:['n(A ∪ B) = n(A) + n(B) − n(A ∩ B)',[['A ∪ B','in at least one'],['A ∩ B','in both']]],neither:['Neither = U − [n(A) + n(B) − n(A ∩ B)]',[['U','everyone'],['A ∩ B','in both']]],subsets:['2^n',[['n','number of elements']]],
 order:['Parentheses, exponents, × and ÷, then + and −',[]],change:['% change = (new − old) ÷ old × 100',[['old','starting value'],['new','ending value']]]};
// packs without a formula of their own: a match needs the phrase in the question or its topic, and a number to work out
const MATCH=[[/compound(ed|ing)? (interest|annual|semi|quarter|month|dail)|compounded/i,'compound'],[/simple interest/i,'simple'],[/effective (annual )?(yield|rate)/i,'effective'],[/monthly payment|amortiz/i,'payment'],[/z-?score/i,'z'],[/standard deviation/i,'sd'],[/weighted (mean|average|grade)/i,'weighted'],[/\bmedian\b/i,'median'],[/\bmean\b|arithmetic average/i,'mean'],[/percent(age)? (change|increase|decrease)/i,'change'],[/residual/i,'residual'],[/regression|least.squares/i,'predict'],[/complete graph/i,'complete'],[/subsets/i,'subsets'],
 [/break.?even/i,['Q = FC ÷ (P − VC)',[['Q','units to break even'],['FC','fixed costs'],['P','price per unit'],['VC','variable cost per unit']]]],[/\bROI\b|return on investment/i,['ROI = (gain − cost) ÷ cost × 100',[['gain','what came back'],['cost','what was put in']]]],[/gross (profit )?margin/i,['Gross margin = (sales − cost of goods) ÷ sales × 100',[]]],[/markup/i,['Markup = (price − cost) ÷ cost × 100',[]]],
 [/densit/i,['ρ = m ÷ V',[['ρ','density'],['m','mass'],['V','volume']]]],[/kinetic energy/i,['KE = ½mv²',[['m','mass, in kg'],['v','speed, in m/s']]]],[/circumference/i,['C = 2πr',[['r','radius']]]],[/hypotenuse|right triangle/i,['a² + b² = c²',[['a, b','the two shorter sides'],['c','the hypotenuse']]]],[/quadratic/i,['x = (−b ± √(b² − 4ac)) ÷ 2a',[['a, b, c','from ax² + bx + c = 0']]]],[/\bBMI\b|body mass index/i,['BMI = kg ÷ m²',[['kg','weight'],['m','height, in metres']]]],[/heart rate/i,['Maximum heart rate ≈ 220 − age',[]]]];
const formula=(q,drill)=>{if(q.f)return[q.f,(q.v||[]).map(s=>{const m=s.match(/^\s*(.{1,16}?)\s*[:=]\s*(.+)$/);return m?[m[1],m[2]]:['',s]})];if(drill)return F[q.id];if(q.n==null)return null;const t=q.q+' '+q.k,m=MATCH.find(([r])=>r.test(t));return m?typeof m[1]==='string'?F[m[1]]:m[1]:null};
// which tools a question calls for
const digits=q=>(q.q.match(/\d+(\.\d+)?/g)||[]).length;
const MATHY=/graph|logic|\bset\b|\bsets\b|equation|formula|geometr|triangle|proof|algebra|statistic|regression|linear|interest|finance|probab|calcul|solve|compute|vector|base \d|number base|truth table/i;
const wants=q=>{const m=q.n!=null||digits(q)>=2&&MATHY.test(q.k+' '+q.q);return{calc:m,board:m||MATHY.test(q.k+' '+q.q)||!!q.f}};

// ---------- the calculator: reads the sum itself, so nothing typed is ever run as code ----------
function sum(src,deg,ans){
 const s=src.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/,/g,'').replace(/π/g,'p').replace(/√/g,'r');let i=0;
 const ws=()=>{while(s[i]===' ')i++},eat=c=>{ws();if(s.startsWith(c,i)){i+=c.length;return true}return false},D=deg?Math.PI/180:1;
 const add=()=>{let v=mul();for(;;){if(eat('+'))v+=mul();else if(eat('-'))v-=mul();else return v}};
 const mul=()=>{let v=neg();for(;;){if(eat('*'))v*=neg();else if(eat('/'))v/=neg();else{ws();if(i<s.length&&/[\d.(a-z]/.test(s[i]))v*=pow();else return v}}};
 const neg=()=>eat('-')?-neg():eat('+')?neg():pow(),pow=()=>{const b=post();return eat('^')?Math.pow(b,neg()):b};
 const post=()=>{let v=atom();for(;;){if(eat('%'))v/=100;else if(eat('!')){if(v<0||v>170||v%1)return NaN;let f=1;for(let k=2;k<=v;k++)f*=k;v=f}else return v}};
 const atom=()=>{ws();if(eat('(')){const v=add();eat(')');return v}if(eat('ans'))return ans;
  for(const [n,f] of [['sin',x=>Math.sin(x*D)],['cos',x=>Math.cos(x*D)],['tan',x=>Math.tan(x*D)],['log',Math.log10],['ln',Math.log],['r',Math.sqrt]])if(eat(n))return f(atom());
  if(eat('p'))return Math.PI;if(eat('e'))return Math.E;const m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);if(!m)throw 0;i+=m[0].length;return+m[0]};
 const v=add();ws();if(i<s.length)throw 0;return Math.abs(v)<1e-13?0:v}
const plain=v=>Number.isFinite(v)?String(+v.toPrecision(12)):'';
const nice=v=>!Number.isFinite(v)?'Can’t work that out':Math.abs(v)>=1e13||v&&Math.abs(v)<1e-7?v.toExponential(6):(+v.toPrecision(12)).toLocaleString('en-US',{maximumFractionDigits:10});
const KEYS=[['(','('],[')',')'],['^','^'],['√','√('],['⌫','del'],['7','7'],['8','8'],['9','9'],['÷','÷'],['C','clr'],['4','4'],['5','5'],['6','6'],['×','×'],['%','%'],['1','1'],['2','2'],['3','3'],['−','−'],['Ans','ans'],['0','0'],['.','.'],['f(x)','fx'],['+','+'],['=','eq']],MORE=[['sin','sin('],['cos','cos('],['tan','tan('],['log','log('],['ln','ln('],['π','π'],['e','e'],['x!','!'],['x²','^2'],['Deg','deg']];
let top='',C={t:'',ans:0,deg:true,done:false,more:false},Bd=null,open={};
const box=(k,title,html)=>{const e=document.createElement('section');e.id='t'+k;e.className='tool '+k;e.setAttribute('aria-label',title);e.innerHTML=`<div class="bar"><h3>${top?esc(top):title}</h3><button class="ic" type="button" data-a="tool" data-v="${k}" aria-label="Close ${title.toLowerCase()}">✕</button></div>${html}`;document.body.append(e);return e};
function calc(){
 const e=box('calc','Calculator',`<div class="cs"><div id="ct" aria-live="off"></div><output id="cv" aria-live="polite"></output></div><div class="keys more hide" id="cm2">${MORE.map(([l,v])=>`<button type="button" data-c="${v}">${l}</button>`).join('')}</div><div class="keys">${KEYS.map(([l,v])=>`<button type="button" data-c="${v}" ${v==='del'?'aria-label="Delete"':''} class="${/^\d|^\.$/.test(v)?'d':v==='eq'?'go':''}">${l}</button>`).join('')}</div>${$('#in')?'<button type="button" class="use" data-c="use">Use this answer</button>':''}`);
 e.onclick=x=>{const b=x.target.closest('[data-c]');if(b)press(b.dataset.c)};show()}
const show=()=>{const t=$('#ct'),v=$('#cv');if(!t)return;t.textContent=C.t||'0';t.scrollLeft=1e5;let r='';if(C.t)try{r=nice(sum(C.t,C.deg,C.ans))}catch(e){}v.textContent=r;$('#cm2').classList.toggle('hide',!C.more);const d=$('[data-c=deg]');if(d)d.textContent=C.deg?'Deg':'Rad'};
function press(k){beep(k==='eq'?560:440,.04,'triangle',.04);
 if(k==='clr')C.t='';else if(k==='del')C.t=C.t.replace(/(sin\(|cos\(|tan\(|log\(|ln\(|√\(|ans|.)$/,'');else if(k==='fx')C.more=!C.more;else if(k==='deg')C.deg=!C.deg;
 else if(k==='eq'||k==='use'){let v;try{v=sum(C.t,C.deg,C.ans)}catch(e){v=NaN}if(Number.isFinite(v)){C.ans=v;if(k==='use'){const f=$('#in');if(f){f.value=plain(v);close('calc');X.fx(f,'jolt');return}}C.t=plain(v).replace('-','−');C.done=true;return show()}if(k==='eq'&&C.t){$('#cv').textContent='Check the sum';return}}
 else if(C.t.length<120)C.t=(C.done&&/^[\d.π(√a-z]/.test(k)?'':C.t)+k;if(k!=='fx'&&k!=='deg')C.done=false;show()}

// ---------- the whiteboard ----------
const INK=[['#ffffff','White'],['#ffd166','Yellow'],['#6fe3d0','Green'],['#ff9c8c','Red']];
function board(){
 if(!Bd)Bd={s:[],ink:0,rub:false};const e=box('board','Whiteboard',`<canvas id="wb" aria-label="Drawing area"></canvas><div class="pens">${INK.map(([c,n],i)=>`<button type="button" class="ic" data-w="${i}" aria-label="${n} pen" style="--p:${c}"><i></i></button>`).join('')}<button type="button" data-w="rub">Erase</button><button type="button" data-w="undo">Undo</button><button type="button" data-w="clear">Clear</button></div>`);
 const c=$('#wb'),g=c.getContext('2d'),k=Math.min(2,devicePixelRatio||1);let cur=null,id=null,w=0;
 const line=(s,from=1)=>{g.globalCompositeOperation=s.c<0?'destination-out':'source-over';g.strokeStyle=g.fillStyle=s.c<0?'#000':INK[s.c][0];g.lineCap=g.lineJoin='round';const p=s.p;if(p.length===1){g.beginPath();g.arc(p[0][0]*w,p[0][1]*w,s.c<0?13:1.6,0,7);g.fill();return}for(let i=Math.max(1,from);i<p.length;i++){g.lineWidth=s.c<0?26:1.7+2.4*p[i][2];g.beginPath();g.moveTo(p[i-1][0]*w,p[i-1][1]*w);g.lineTo(p[i][0]*w,p[i][1]*w);g.stroke()}};
 const all=()=>{const r=c.getBoundingClientRect();if(!r.width)return;w=r.width;c.width=r.width*k;c.height=r.height*k;g.setTransform(k,0,0,k,0,0);Bd.s.forEach(s=>line(s))};
 const mark=()=>e.querySelectorAll('[data-w]').forEach(b=>{const v=b.dataset.w;if(/\d|rub/.test(v))b.setAttribute('aria-pressed',v==='rub'?Bd.rub:!Bd.rub&&+v===Bd.ink)});
 const at=x=>{const r=c.getBoundingClientRect();return[(x.clientX-r.left)/w,(x.clientY-r.top)/w,x.pointerType==='pen'&&x.pressure?x.pressure:.5]};
 c.onpointerdown=x=>{if(id!==null&&x.pointerType!=='pen')return;x.preventDefault();id=x.pointerId;try{c.setPointerCapture(id)}catch(e){}cur={c:Bd.rub?-1:Bd.ink,p:[at(x)]};Bd.s.push(cur);line(cur)};
 c.onpointermove=x=>{if(x.pointerId!==id||!cur)return;const n=cur.p.length;const L=x.getCoalescedEvents?x.getCoalescedEvents():[];for(const y of L.length?L:[x])cur.p.push(at(y));line(cur,n)};
 c.onpointerup=c.onpointercancel=x=>{if(x.pointerId===id){id=null;cur=null}};
 e.onclick=x=>{const b=x.target.closest('[data-w]');if(!b)return;const v=b.dataset.w;if(v==='undo'){Bd.s.pop();all()}else if(v==='clear'){Bd.s=[];all()}else if(v==='rub')Bd.rub=!Bd.rub;else{Bd.ink=+v;Bd.rub=false}mark()};
 new ResizeObserver(all).observe(c);mark()}

const close=k=>{const e=$('#t'+k);if(e)e.remove();delete open[k];mark();};
const mark=()=>document.querySelectorAll('.tb2 [data-a=tool]').forEach(b=>b.setAttribute('aria-pressed',!!open[b.dataset.v]));
A.tool=k=>{if(open[k])return close(k);if(innerWidth<1000)Object.keys(open).forEach(close);if(document.activeElement)document.activeElement.blur();open[k]=1;(k==='calc'?calc:board)();mark();if(!calm)$('#t'+k).classList.add('in')};
addEventListener('keydown',e=>{if(e.key==='Escape'){Object.keys(open).forEach(close);return}
 if(!open.calc||e.metaKey||e.ctrlKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;const k={'*':'×','/':'÷','-':'−',Enter:'eq','=':'eq',Backspace:'del'}[e.key]||(/^[\d.()+^%!]$/.test(e.key)?e.key:'');if(k&&!(e.key==='Enter'&&e.target.tagName==='BUTTON')){e.preventDefault();press(k)}});
const SW=[['formulas','Formulas and variables'],['calc','Calculator'],['board','Whiteboard']];
window.TOOLS={formula,wants,sum,
 // closes everything when a question ends; the board and the sum start clean on the next one
 close(){Object.keys(open).forEach(close);Bd=null;C.t='';C.done=false},
 row(q,drill){const w=wants(q),f=on('formulas')&&formula(q,drill);top=f&&f[0].length<34?f[0].split('\n')[0]:'';const L=[['calc','Calculator'],['board','Whiteboard']].filter(([k])=>on(k)&&w[k]);
  return(f?`<div class="fml"><b>${esc(f[0])}</b>${f[1].length?`<dl>${f[1].map(([a,b])=>`<div>${a?`<dt>${esc(a)}</dt>`:''}<dd>${esc(b)}</dd></div>`).join('')}</dl>`:''}</div>`:'')+(L.length?`<div class="tb2">${L.map(([k,n])=>`<button type="button" data-a="tool" data-v="${k}" aria-pressed="false">${X.ico(k)}${n}</button>`).join('')}</div>`:'')},
 switches:()=>`<div class="card"><h3>Study tools</h3><p class="soft" style="margin:4px 0 12px">They appear only when a question needs them.</p>${SW.map(([k,n])=>`<div class="opt"><label for="sw-${k}">${n}</label><select id="sw-${k}" data-s="${k}">${X.opts([['true','On'],['false','Off']],on(k))}</select></div>`).join('')}</div>`};
}
