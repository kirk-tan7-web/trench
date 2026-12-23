'use strict';
// The 3D world: a model of the trench for the home screen, and the open water you dive through.
// Matte graphite shapes, one teal light. game.js calls DEEP.frame() once per frame. DEEP is null without WebGL.
window.DEEP=(()=>{
if(!window.THREE)return null;
const T=THREE,cv=document.getElementById('deep');let R;
try{R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'})}catch(e){return null}
R.setPixelRatio(1);R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const M=4,BED=-(8700/M)-7,TEAL='#32f3e2',BLUE='#67a2fd',AMBER='#ffb662',GOLD='#ffe48a',TIER=['#aab2b8','#ab9dff',BLUE,TEAL,AMBER,GOLD],BG='#131316';
const rnd=(a,b)=>a+Math.random()*(b-a),mix=(a,b,k)=>a+(b-a)*k,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mod=(a,b)=>((a%b)+b)%b;
// a fixed random stream, so the model trench looks the same every time
let sd=11;const fix=(a,b)=>{sd=(sd*16807)%2147483647;return a+sd/2147483647*(b-a)};

// ---------- shapes ----------
const mx=(x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
const rbox=(w,h,d,r=.06)=>{r=Math.min(r,w/2.2,h/2.2,d/2.2);const s=new T.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,curveSegments:1});g.translate(0,0,-d/2+r);return g};
const lathe=(p,n=28)=>{const g=new T.LatheGeometry(p.map(([x,r])=>new T.Vector2(Math.max(r,.001),x)),n);g.rotateZ(-Math.PI/2);return g}; // [x, radius] along the body
const fin=(pts,th=.08)=>{const s=new T.Shape();s.moveTo(...pts[0]);for(let i=1;i<pts.length;i++){const p=pts[i];p.length>2?s.quadraticCurveTo(...p):s.lineTo(...p)}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:th*.4,bevelSize:th*.4,bevelSegments:1,curveSegments:8});g.translate(0,0,-th/2);return g};
const pipe=(pts,r=.05,n=24)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,7);
const ball=new T.SphereGeometry(1,24,16),small=new T.SphereGeometry(1,10,8),half=new T.SphereGeometry(1,24,10,0,6.284,0,1.571),cone=new T.ConeGeometry(1,1,20),tube=new T.CylinderGeometry(1,1,1,20),box=new T.BoxGeometry(1,1,1),torus=(r,t)=>new T.TorusGeometry(r,t,8,36);
// [shape, colour, matrix] pieces become one mesh. A colour that starts with ! glows. Mirrored pieces are turned right side out.
function build(parts){
 const P=[],N=[],C=[],c=new T.Color(),o=new T.BufferGeometry();let cut=0;
 for(const lit of [0,1]){for(const [g,col,m] of parts){if((col[0]==='!')!==!!lit)continue;const n=g.index?g.toNonIndexed():g.clone();if(m)n.applyMatrix4(m);const flip=m&&m.determinant()<0;c.set(lit?col.slice(1):col);const a=n.attributes.position.array,b=n.attributes.normal.array;
  for(let i=0;i<a.length;i+=9)for(const v of flip?[0,6,3]:[0,3,6]){P.push(a[i+v],a[i+v+1],a[i+v+2]);N.push(b[i+v],b[i+v+1],b[i+v+2]);C.push(c.r,c.g,c.b)}}if(!lit)cut=P.length/3}
 o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('color',new T.Float32BufferAttribute(C,3));o.addGroup(0,cut,0);o.addGroup(cut,P.length/3-cut,1);return o}
const matte=(o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.08,...o}),lume=(k=1.5)=>{const m=new T.MeshBasicMaterial({vertexColors:true,fog:false});m.color.setScalar(k);return m};
const BODY=matte(),LIT=lume();
const add=(g,m,p)=>{const o=new T.Mesh(g,m);p.add(o);return o};

// ---------- animals: graphite bodies with their own light ----------
const G1='#8b949b',G2='#6b747b',G3='#4b5359',G4='#30363b',DK='#0b0f11',both=[-1,1];
const eye=(x,y,z,r,c)=>both.flatMap(k=>[[ball,DK,mx(x,y,k*z,r*1.35,r*1.35,r*.7)],[small,'!'+c,mx(x+r*.18,y+r*.1,k*(z+r*.5),r*.62,r*.62,r*.4)]]);
const dots=(n,f,c,r=.06)=>[...Array(n)].flatMap((_,i)=>{const [x,y,z]=f(i/(n-1));return both.map(k=>[small,'!'+c,mx(x,y,k*z,r)])});
const ray=(d,at,sx,sy)=>new T.Matrix4().compose(d.clone().multiplyScalar(at),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),new T.Vector3(sx,sy,sx));
const globe=n=>[...Array(n)].map((_,i)=>{const y=1-(i+.5)/n*2,q=Math.sqrt(Math.max(0,1-y*y)),a=i*2.399;return new T.Vector3(Math.cos(a)*q,y,Math.sin(a)*q)});
const arms=(n,r,y,l,w,col,glow,flare=.5)=>[...Array(n)].flatMap((_,i)=>{const a=i/n*6.283+.39,c=Math.cos(a),s=Math.sin(a),e=r+flare;return[[pipe([[c*r,y,s*r],[c*(r+flare*.3),y-l*.4,s*(r+flare*.3)],[c*e,y-l*.8,s*e],[c*(e+.25),y-l,s*(e+.25)]],w,14),col],[small,'!'+glow,mx(c*(e+.25),y-l,s*(e+.25),w*1.25)]]});
const minnow=(x,y,z,s,c)=>{const m=q=>mx(x,y,z,s).multiply(q);return[[lathe([[-.75,.04],[-.4,.18],[.05,.33],[.45,.27],[.72,.02]],16),G1,m(mx(0,0,0,1,1,.6))],[fin([[-.65,0],[-1.15,.36],[-.98,0],[-1.15,-.36]],.04),G2,m(mx())],...both.map(k=>[box,'!'+c,m(mx(0,.02,.2*k,.62,.035,.02))]),[small,DK,m(mx(.46,.08,0,.06,.06,.18))]]};
const MODEL={
 t0:()=>[[ball,G2,mx(0,0,0,.62)],[torus(.63,.035),'!'+TIER[0],mx(0,0,0,1,1,1,1.2,.4)],[torus(.63,.035),'!'+TIER[0],mx(0,0,0,1,1,1,-.3,1.1)],...globe(18).flatMap(d=>[[cone,G1,ray(d,.98,.07,.9)],[small,'!'+TIER[0],ray(d,1.42,.05,.05)]])],
 t1:()=>[[lathe([[-1.35,.12],[-.8,.5],[-.1,.92],[.6,.86],[1.15,.5],[1.36,.02]]),G2,mx(0,0,0,1,1,.72)],[fin([[-1.2,0],[-2.1,.8],[-1.85,0],[-2.1,-.8]]),G3],[fin([[-.6,.7],[-.2,1.35,.6,.8],[-.6,.7]]),G3],...both.flatMap(k=>[[torus(.3,.05),'!'+TIER[1],mx(.72,.2,k*.6,1,1,1,0,k*.35)],[small,DK,mx(.76,.2,k*.58,.2,.2,.08)],[pipe([[.45,.24,k*.66],[0,.3,k*.72],[-.35,.28,k*.66]],.035,8),'!'+TIER[1]]]),[pipe([[.98,.24,-.38],[1.16,.3,0],[.98,.24,.38]],.035,8),'!'+TIER[1]]],
 t2:()=>[[-.7,.8,0],[.9,.75,-.5],[.15,0,.5],[-1,-.75,.2],[.95,-.75,.1]].flatMap(([x,y,z])=>minnow(x,y,z,.85,TIER[2])),
 t3:()=>[[lathe([[-1.9,.02],[-1.4,.4],[-.5,.72],[.5,.7],[1,.5]]),G2,mx(0,.4,0,1,1,1,0,0,-1.571)],[fin([[0,2.4],[1.15,1.7,.3,1.1],[-.3,1.1],[-1.15,1.7,0,2.4]],.07),G3],[ball,G1,mx(0,-.75,0,.62,.42,.62)],...eye(.1,-.7,.55,.17,TIER[3]),...dots(5,t=>[0,1.6-t*1.7,.5+t*.2],TIER[3],.055),...arms(8,.34,-1,1.7,.075,G2,TIER[3],.35)],
 t4:()=>[[ball,G3,mx(-.1,0,0,1.6,1.25,1.02)],[ball,G4,mx(.85,-.35,0,.85,.62,.86)],[ball,DK,mx(1.02,-.24,0,.74,.4,.8)],...[...Array(7)].flatMap((_,i)=>{const a=(i-3)*.3;return[[cone,'#dfe6ea',mx(.72+Math.cos(a)*.92,-.02,Math.sin(a)*.84,.05,.36,.05,3.142)],[cone,'#dfe6ea',mx(.72+Math.cos(a)*.88,-.52,Math.sin(a)*.8,.05,.32,.05)]]}),[fin([[-1.4,0],[-2.5,.85],[-2.2,0],[-2.5,-.85]]),G4],[fin([[-.9,1],[-.6,1.7,.1,1.15]]),G4],...both.map(k=>[fin([[0,0],[-.9,.35],[-.8,-.35]]),G4,mx(-.3,-.35,k,1,1,1,0,k*.6)]),...eye(.72,.5,.72,.15,TIER[4]),[pipe([[.4,1.1,0],[.7,2,0],[1.5,2.15,0],[1.85,1.6,0]],.045,18),G1],[ball,'!'+TIER[4],mx(1.87,1.45,0,.2)],...dots(5,t=>[-1.2+t*1.3,-.3-t*.25,.9+Math.sin(t*3)*.12],TIER[4],.05)],
 t5:()=>[...[...Array(10)].flatMap((_,i)=>{const a=-.55+i*.3,r=2.1;return[[ball,i%2?G1:G2,mx(Math.cos(a)*r,Math.sin(a)*r-.9,0,.72-i*.052,.62-i*.04,.62-i*.048,0,0,a)],[torus(.6-i*.048,.03),'!'+TIER[5],mx(Math.cos(a+.13)*r,Math.sin(a+.13)*r-.9,0,1,1,1,1.571,0,a)]]}),[ball,G1,mx(1.95,-2.15,0,.85,.66,.6,0,0,-.5)],...eye(2.3,-2.1,.52,.17,TIER[5]),...both.map(k=>[pipe([[2.5,-2.3,k*.2],[3.4,-1.9,k*.5],[4,-.8,k*.8]],.035,14),'!'+TIER[5]]),...[0,1,2,3,4,5].flatMap(i=>both.map(k=>[pipe([[1.55-i*.32,-1.35+i*.42,k*.3],[1-i*.32,-1.75+i*.42,k*.45],[.9-i*.3,-2.15+i*.4,k*.4]],.05,8),G1])),[fin([[-1.6,.75],[-2.7,.9,-2.5,-.2],[-1.75,.2]]),G2]],
 b1:()=>[[pipe([[.1,1.6,0],[-.35,1,0],[-.3,.2,0],[.1,-.5,0],[.15,-1.2,0],[-.25,-1.6,0],[-.5,-1.3,0],[-.3,-1.1,0]],.3,40),G2],[ball,G2,mx(-.18,.35,0,.62,.8,.5)],[ball,G1,mx(.2,1.75,0,.5,.45,.4)],[lathe([[0,.2],[.7,.12],[.85,.16]],16),G1,mx(.45,1.62,0)],...eye(.32,1.85,.33,.13,TEAL),[fin([[-.6,.8],[-1.35,.6,-.7,-.1]],.05),'!'+TEAL],[cone,G1,mx(.05,2.3,0,.18,.4,.14)],...dots(6,t=>[-.02+Math.sin(t*3)*.08,1-t*1.5,.44-t*.16],TEAL,.05)],
 b2:()=>[[half,G3,mx(0,0,0,1.35,.72,1.1)],[ball,G1,mx(0,-.02,0,1.3,.24,1.05)],...[[0,0,.42],[.62,0,.32],[-.62,0,.32],[.3,.52,.3],[-.3,.52,.3],[.3,-.52,.3],[-.3,-.52,.3]].map(([x,z,r])=>{const y=.72*Math.sqrt(Math.max(0,1-(x/1.35)**2-(z/1.1)**2));return[new T.TorusGeometry(r,.028,6,6),'!'+TEAL,mx(x,y+.02,z,1,1,1,1.571+z*.55)]}),[ball,G1,mx(1.65,.12,0,.42,.32,.32)],...eye(1.8,.2,.26,.09,TEAL),...both.flatMap(k=>[[fin([[0,0],[.5,.5],[-.3,1.7],[-.55,.2]],.09),G2,mx(.75,-.05,k*.75,1,1,1,k*1.45)],[fin([[0,0],[.25,.3],[-.5,.8],[-.4,.1]],.07),G2,mx(-1,-.05,k*.6,1,1,1,k*1.45)]])],
 b3:()=>[[ball,G2,mx(-.05,.85,0,1.12,1.22,1.05)],[ball,G2,mx(0,-.1,0,.85,.6,.85)],...both.flatMap(k=>[[ball,DK,mx(.62,.25,k*.58,.26,.3,.26)],[small,'!'+TEAL,mx(.8,.3,k*.66,.13,.16,.13)]]),...arms(8,.6,-.35,1.55,.16,G2,TEAL,.75),...[...Array(7)].map((_,i)=>[small,'!'+TEAL,mx(-.05+Math.cos(i*.9)*.72,1.4+Math.sin(i*2.1)*.35,Math.sin(i*.9)*.72,.055)])],
 b4:()=>[[ball,G2,mx(0,0,0,1.5,.3,.8)],...both.flatMap(k=>[[fin([[1.2,0],[.6,2.6,-.6,2.7],[-.4,1.4,-1.3,.2]],.12),G2,mx(0,0,0,1,1,1,k*1.45)],[pipe([[1.1,.06,k*.35],[.45,.2,k*1.4],[-.35,.34,k*2.35]],.03,16),'!'+TEAL],[fin([[0,0],[.55,.1],[.55,.25],[0,.3]],.06),G1,mx(1.3,-.05,k*.35)]]),[pipe([[-1.3,0,0],[-2.4,.05,0],[-3.6,-.1,0]],.045,14),G1],...eye(1.05,.12,.62,.08,TEAL)],
 b5:()=>[[lathe([[-2.4,.12],[-1.6,.5],[-.4,.9],[.8,.95],[1.6,.7],[1.95,.02]]),G1],[ball,'#b9c2c8',mx(.2,-.28,0,1.6,.66,.78)],[cone,'!'+TEAL,mx(2.85,.3,0,.07,2.1,.07,0,0,-1.45)],[fin([[0,0],[-.9,1],[-.6,0],[-.9,-1]],.12),G2,mx(-2.2,.05,0,1,1,1,1.571)],...both.map(k=>[fin([[0,0],[-.2,.8],[-.6,.75],[-.5,0]],.1),G2,mx(.6,-.55,k*.6,1,1,1,k*2)]),...eye(1.35,.12,.68,.09,TEAL),...dots(6,t=>[1-t*2.6,.3-t*.05,.86-t*.48],TEAL,.06)],
 whale:()=>[[lathe([[-6.4,.18],[-4.4,.65],[-1.6,1.5],[1.6,1.85],[4.2,1.6],[5.5,.9],[5.95,.02]]),G2,mx(0,0,0,1,.95,.9)],[ball,G1,mx(1.8,-.55,0,3.9,1.28,1.45)],[fin([[0,0],[-1.5,2.2],[-1,0],[-1.5,-2.2]],.2),G3,mx(-6,.05,0,1,1,1,1.571)],...both.map(k=>[fin([[0,0],[-.6,2.3],[-1.6,2.2],[-1.1,0]],.18),G3,mx(1.9,-.9,k*1.1,1,1,1,k*2)]),...eye(4.1,-.05,1.33,.15,TEAL),...dots(9,t=>[3.4-t*8,.35-t*.2,1.62-t*1.15],TEAL,.11)],
 jelly:()=>[[half,'#5d7479',mx(0,0,0,1.25,1.05,1.25)],[torus(1.23,.05),'!'+TEAL,mx(0,.02,0,1,1,1,1.571)],[ball,'!#1b8f88',mx(0,.25,0,.5,.42,.5)],...arms(10,.95,0,2.9,.035,'#5d7479',TEAL,.1),...[0,1,2].map(i=>[pipe([[.2*Math.cos(i*2.1),0,.2*Math.sin(i*2.1)],[.35,-.9,.1*i],[-.2,-1.7,.1],[.1,-2.3,0]],.11,14),G1])],
 snail:()=>[[lathe([[-2.6,.03],[-1.6,.25],[-.3,.62],[.7,.78],[1.3,.5],[1.45,.02]]),'#a9b2b8',mx(0,0,0,1,1,.82)],[fin([[-2.2,.1],[-1.2,.75,.2,.75],[.2,.4]],.05),G1],[fin([[-2.2,-.1],[-1.2,-.7,.1,-.7],[.2,-.4]],.05),G1],...both.map(k=>[fin([[0,0],[-.2,.75],[-.9,.6],[-.5,0]],.06),G1,mx(.5,-.25,k*.55,1,1,1,k*1.9)]),...eye(1.02,.16,.46,.09,TEAL),...dots(5,t=>[.5-t*2,.05,.6-t*.3],TEAL,.045)],
 puff:()=>[[ball,G2,mx()],[ball,G1,mx(0,-.12,.03,.96,.9,.98)],...globe(54).flatMap(d=>d.z>.72&&Math.abs(d.y)<.5?[]:[[cone,G3,ray(d,1.1,.07,.34)],[small,'!'+AMBER,ray(d,1.27,.028,.05)]]),...both.flatMap(s=>[[ball,DK,mx(s*.4,.24,.82,.23,.25,.16)],[torus(.235,.028),'!'+AMBER,mx(s*.4,.24,.88,1,1.08,1,-.2,s*.36)],[small,'!'+AMBER,mx(s*.39,.26,.97,.08,.09,.05)],[fin([[0,-.22],[.62,-.35],[.7,0],[.62,.35],[0,.22]],.05),G3,mx(s*.95,0,0,1,1,1,0,s<0?3.142:0)]]),[torus(.12,.05),G3,mx(0,-.14,.99)]],
// ---------- submarine ----------
 sub:()=>[[lathe([[-2.3,.22],[-1.9,.5],[-1.1,.84],[-.1,.99],[1,1],[1.12,.99]],40),'#cfd6da'],[new T.SphereGeometry(1,36,20),'#0d1719',mx(1.05,0,0,1.02,.985,.985)],
  [torus(1,.05),G1,mx(1.12,0,0,1,1,1,0,1.571)],[torus(.965,.026),'!'+TEAL,mx(1.24,0,0,1,1,1,0,1.571)],[torus(.93,.02),'!'+TEAL,mx(-.6,0,0,1,1,1,0,1.571)],
  ...both.map(k=>[pipe([[1.92,.35,k*.38],[1.68,.66,k*.36],[1.3,.86,k*.3]],.03,10),'#7fa5a8']),
  [rbox(1.5,.62,.86,.16),'#aeb7bd',mx(-.2,1.12,0)],[rbox(1.1,.1,.62,.05),G4,mx(-.2,1.46,0)],[tube,G3,mx(-.6,1.75,0,.04,.6,.04)],[small,'!'+TEAL,mx(-.6,2.08,0,.07)],[rbox(.5,.09,.09,.04),G1,mx(-.2,1.6,.3)],
  ...both.flatMap(k=>[[lathe([[-1.75,.02],[-1.6,.2],[-1.2,.3],[1.1,.3],[1.45,.2],[1.6,.02]],20),G3,mx(-.1,-.86,k*.78)],[box,'!'+TEAL,mx(-.1,-.84,k*1.085,2,.035,.02)],[rbox(.3,.5,.12),G3,mx(.6,-.62,k*.72)],[rbox(.3,.5,.12),G3,mx(-.8,-.62,k*.72)],
   ...[-.35,.35].flatMap(x=>[[tube,DK,mx(x,.18,k*.96,.2,.08,.2,1.571)],[torus(.2,.032),'!'+TEAL,mx(x,.18,k*.985)]]),
   [tube,G4,mx(1.35,-.72,k*.5,.15,.3,.15,0,0,1.571)],[tube,'!#fff3d6',mx(1.51,-.72,k*.5,.11,.03,.11,0,0,1.571)],[fin([[0,0],[-.75,.75],[-1.05,.75],[-.85,0]],.08),G2,mx(-1.35,.1,k*.5,1,1,1,k*1.45)]]),
  [fin([[0,0],[-.7,.95],[-1.05,.95],[-.85,0]],.09),G2,mx(-1.25,.6,0)],[fin([[0,0],[-.6,-.7],[-.95,-.7],[-.8,0]],.09),G2,mx(-1.3,-.6,0)],[new T.CylinderGeometry(.62,.56,.42,28,1,true),G4,mx(-2.5,0,0,1,1,1,0,0,1.571)],[torus(.62,.04),G1,mx(-2.7,0,0,1,1,1,0,1.571)]]};
MODEL.b6=MODEL.t5;
const modelG={},model=k=>{if(!modelG[k]){const g=modelG[k]=build(MODEL[k]());g.computeBoundingSphere()}return modelG[k]};
const HULL=matte({roughness:.42,metalness:.15,side:T.DoubleSide});
const makeSub=p=>{const s=new T.Group();add(model('sub'),[HULL,LIT],s);const pr=add(build([...[0,1,2].map(i=>[fin([[0,0],[.16,.25],[.1,.52],[-.12,.5]],.05),G1,mx(0,0,0,1,1,1,i*2.094,.5)]),[ball,G1,mx(0,0,0,.14)]]),BODY,s);pr.position.x=-2.5;p.add(s);return[s,pr]};

// ==================== home: the model trench ====================
const home=new T.Scene();home.background=new T.Color(BG);home.fog=new T.Fog(BG,62,88);
const camH=new T.PerspectiveCamera(16,1,20,140);
home.add(new T.HemisphereLight(0xcfd9e2,0x1d2226,1.25));
const key=new T.DirectionalLight(0xe9f1f7,2.7);key.position.set(3,17,12);key.castShadow=true;key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:2,far:44});key.shadow.bias=-.0006;key.shadow.normalBias=.03;home.add(key);
const rim=new T.DirectionalLight(0x7fb8c4,1.1);rim.position.set(10,6,-9);home.add(rim);
const LEV=[3.4,1.95,.5,-.95,-2.4],EDGE=[-5.4,-3.45,-1.45,.6,2.65,5.4],MID=[-4.45,-2.45,-.42,1.62,4.02],F=5.4,zones=[],L='!'+TEAL;     // terrace heights, and where each one starts. The pit opens towards you.
{
 const base=-3.3,parts=[],S1='#565c62',S2='#4c5258',S3='#43484e',CUT='#32363a';
 LEV.forEach((y,k)=>{const a=EDGE[k],b=EDGE[k+1],h=y-base,w=b-a,c=[S1,S1,S2,S2,S3][k],l=F-a,m=(a+F)/2;
  parts.push([rbox(w,h,l,.06),c,mx((a+b)/2,base+h/2,m)]);if(k<4)parts.push([rbox(l-w,h,w,.06),c,mx((b+F)/2,base+h/2,(a+b)/2)]);
  // lines cut in the paving, then layers in the faces that look at you
  for(let q=a+1.1;q<F-.2;q+=1.3){parts.push([box,CUT,mx((a+b)/2,y+.004,q,w-.2,.012,.022)]);if(k<4&&q>b)parts.push([box,CUT,mx(q,y+.004,(a+b)/2,.022,.012,w-.2)])}
  const low=k<4?LEV[k+1]:base;for(let q=y-.4;q>low+.12;q-=.36)if(k<4)parts.push([box,CUT,mx(b+.002,q,(b+F)/2,.01,.022,F-b)],[box,CUT,mx((b+F)/2,q,b+.002,F-b,.022,.01)]);
  for(let q=y-.4;q>base+.15;q-=.5)parts.push([box,CUT,mx((a+b)/2,q,F+.002,w-.06,.022,.01)],[box,CUT,mx(F+.002,q,(a+b)/2,.01,.022,w-.06)]);
  // pipes down each wall
  if(k<4)for(const q of [b+.5,b+1.9,F-.5])if(q<F)parts.push([tube,'#6b737a',mx(b+.05,(y+low)/2,q,.035,y-low,.035)],[tube,'#6b737a',mx(q+.35,(y+low)/2,b+.05,.035,y-low,.035)])});
 // loose rocks and coral
 const on=(k,a)=>a?[fix(EDGE[k]+.2,EDGE[k+1]-.2),fix(EDGE[k]+.3,F-.2)]:[fix(EDGE[k]+.3,F-.2),fix(EDGE[k]+.2,EDGE[k+1]-.2)];
 for(let i=0;i<54;i++){const k=i%5,[x,z]=on(k,i%2),s=fix(.05,.15);parts.push([small,S2,mx(x,LEV[k]+s*.3,z,s*1.3,s,s*1.1,0,fix(0,3))])}
 for(let i=0;i<26;i++){const k=1+i%4,[x,z]=on(k,i%2),y=LEV[k];for(let j=0;j<4;j++){const a=j*1.6+i;parts.push([pipe([[x,y,z],[x+Math.cos(a)*.08,y+.2,z+Math.sin(a)*.08],[x+Math.cos(a)*.2,y+fix(.3,.5),z+Math.sin(a)*.2]],.022,6),'#7d9092'])}}
 const m=add(build(parts),matte({roughness:.86}),home);m.castShadow=m.receiveShadow=true;m.material=[m.material,LIT];
 const gnd=add(new T.PlaneGeometry(160,160),new T.MeshStandardMaterial({color:'#18191c',roughness:1}),home);gnd.rotation.x=-1.571;gnd.position.y=base;gnd.receiveShadow=true;
 const gl=[];for(let i=-9;i<=9;i++)gl.push([box,'#26292d',mx(i*5.8+1,base+.01,0,.035,.01,120)],[box,'#26292d',mx(0,base+.01,i*5.8+1,120,.01,.035)]);const lines=new T.MeshBasicMaterial({vertexColors:true});add(build(gl),[lines,lines],home);

 // buildings, one set for each zone
 const W1='#5a6167',W2='#474d53',W3='#6c747a',win=(x,y,z,nx,ny,face,skip=0)=>{const o=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const on=(i*7+j*5+skip)%4,u=(i-(nx-1)/2)*.24,v=j*.3;o.push([box,on?L:'#1c2124',face==='z'?mx(x+u,y+v,z,.13,.17,.02):mx(x,y+v,z+u,.02,.17,.13)])}return o};
 const roof=(x,y,z,nx,nz,s=.42)=>{const o=[[tube,W2,mx(x,y+.06,z,.05,.2,.05)],[rbox(nx*s,.03,nz*s,.01),'#23292b',mx(x,y+.19,z)]];for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)o.push([rbox(s*.86,.035,s*.86,.012),L,mx(x+(i-(nx-1)/2)*s,y+.215,z+(j-(nz-1)/2)*s)]);return o};
 const arcs=(x,y,z,r,t,c)=>[0,1,2,3].map(i=>[new T.TorusGeometry(r*1.005,t,6,18,3.142),c,mx(x,y,z,1,1,1,0,i*.785)]);
 const dome=(x,y,z,r)=>[[tube,W2,mx(x,y+.09,z,r*1.12,.18,r*1.12)],[half,'#2a3236',mx(x,y+.18,z,r)],[torus(r*1.02,.03),L,mx(x,y+.2,z,1,1,1,1.571)],...arcs(x,y+.18,z,r,.016,W3),[torus(r*.42,.02),L,mx(x,y+.18+r*.91,z,1,1,1,1.571)]];
 const tank=(x,y,z,r,h)=>[[tube,W1,mx(x,y+h/2,z,r,h,r)],[half,W3,mx(x,y+h,z,r,r*.45,r)],[torus(r*1.02,.024),L,mx(x,y+h*.75,z,1,1,1,1.571)],[torus(r*1.02,.024),L,mx(x,y+h*.35,z,1,1,1,1.571)]];
 const farm=(x,y,z,n)=>[...Array(n)].flatMap((_,i)=>[[rbox(.55,.04,.82,.012),L,mx(x+i*.64,y+.36,z,1,1,1,.35)],[tube,W2,mx(x+i*.64,y+.17,z,.03,.34,.03)]]);
 // a block with windows on the two sides you can see, and lit panels on the roof
 const lab=(x,y,z,w,h,d,r,q=W1)=>[[rbox(w,h,d,.06),q,mx(x,y+h/2,z)],...win(x,y+.32,z+d/2+.005,Math.floor((w-.2)/.24),Math.floor((h-.2)/.3),'z'),...win(x+w/2+.005,y+.32,z,Math.floor((d-.2)/.24),Math.floor((h-.2)/.3),'x',1),...(r?roof(x,y+h,z,r[0],r[1],Math.min(w/r[0],d/r[1])*.96):[])];
 const [y0,y1,y2,y3,y4]=LEV,[c0,c1,c2,c3,c4]=MID;
 const SET=[
  // surface: headquarters, crane and landing pad
  [...lab(c0,y0,c0,1.4,2,1.4,[3,3]),...lab(c0+1.35,y0,c0-.05,1.1,.95,1.1,null,W2),[tube,W2,mx(-2,y0+.04,c0,.66,.08,.66)],[torus(.5,.025),L,mx(-2,y0+.09,c0,1,1,1,1.571)],[box,L,mx(-2,y0+.09,c0,.3,.015,.05)],
   ...[[-.16,-.16],[.16,-.16],[-.16,.16],[.16,.16]].map(([a,b])=>[tube,W3,mx(c0+a,y0+1.4,-2.5+b,.028,2.8,.028)]),...[...Array(7)].map((_,i)=>[rbox(.36,.03,.36,.01),W3,mx(c0,y0+.3+i*.4,-2.5)]),[rbox(2.9,.1,.13,.03),W3,mx(c0+1,y0+2.75,-2.5)],[tube,W2,mx(c0+2.2,y0+1.5,-2.5,.012,2.5,.012)],[small,L,mx(c0,y0+2.95,-2.5,.08)],[small,L,mx(c0+2.2,y0+.25,-2.5,.07)],
   ...dome(c0,y0,-.9,.66),...lab(c0,y0,1.2,1.15,.95,1.8,[2,3]),...tank(c0,y0,3.1,.42,1),...tank(c0,y0,4.2,.42,.75),...lab(.3,y0,c0,1.9,1.15,1.1,[4,2]),...dome(2.35,y0,c0,.62),...farm(3.4,y0,c0,3)],
  // twilight: domes and a light farm
  [...dome(c1,y1,c1,.72),...lab(c1,y1,-.4,1.05,.85,1.6,[2,3]),...tank(c1,y1,1.15,.36,.9),...tank(c1,y1,2.05,.36,.65),...dome(c1,y1,3.7,.62),...lab(-.4,y1,c1,1.6,.8,1.05,[3,2]),...farm(1.2,y1,c1,3),...tank(3.35,y1,c1,.4,1),...dome(4.55,y1,c1,.6)],
  // midnight: the lab and its tanks
  [...lab(c2,y2,c2,1.25,1.35,1.25,[3,3]),...dome(c2,y2,1.35,.6),...lab(c2,y2,3.3,1.05,.8,1.7,[2,3]),...tank(1.15,y2,c2,.4,1.05),...tank(2.1,y2,c2,.4,.75),...lab(3.6,y2,c2,1.6,.85,1.05,[3,2]),...tank(4.95,y2,c2,.3,.6)],
  // abyss: domes and a mast
  [...dome(c3,y3,c3,.7),...lab(c3,y3,3.45,1.05,.75,1.5,[2,3]),...lab(3.4,y3,c3,1.5,.75,1.05,[3,2]),[tube,W3,mx(4.85,y3+1,c3,.035,2,.035)],[small,L,mx(4.85,y3+2.05,c3,.09)],...[0,1,2].map(i=>[torus(.16+i*.07,.014),L,mx(4.85,y3+1.2+i*.24,c3,1,1,1,1.571)]),...tank(c3,y3,4.85,.3,.6)],
  // hadal: the bore at the bottom
  [[tube,W2,mx(c4,y4+.05,c4,1.02,.1,1.02)],[torus(.84,.055),L,mx(c4,y4+.12,c4,1,1,1,1.571)],[torus(.58,.035),L,mx(c4,y4+.12,c4,1,1,1,1.571)],[tube,'!#15716a',mx(c4,y4+.105,c4,.44,.01,.44)],...[0,1,2,3].map(i=>{const c=Math.cos(i*1.571+.785),s=Math.sin(i*1.571+.785);return[pipe([[c4+c*.96,y4,c4+s*.96],[c4+c*.5,y4+.9,c4+s*.5],[c4,y4+1.6,c4]],.04,10),W3]}),[small,L,mx(c4,y4+1.68,c4,.09)]]];
 const LP=[[-3.2,y0+1.5,-3.2],[-1.2,y1+1.2,-1.2],[.8,y2+1.2,.8],[2.7,y3+1.1,2.7],[c4,y4+.9,c4]];
 SET.forEach((p,k)=>{const m=new T.MeshBasicMaterial({vertexColors:true,fog:false}),o=add(build(p),[matte({roughness:.7}),m],home);o.castShadow=o.receiveShadow=true;const l=new T.PointLight(0x32f3e2,0,9,1.5);l.position.set(...LP[k]);home.add(l);zones.push({m,l,v:0})});
 // cables from one terrace to the next
 add(build([[[c0,y0+2.3,c0+.5],[c1,y1+.9,c1]],[[c1,y1+.9,c1],[c2,y2+1.7,c2]],[[c2,y2+1.7,c2],[c3,y3+.85,c3]],[[c3,y3+.85,c3],[c4,y4+1.68,c4]],[[c0,y0+1.3,1.2],[c1,y1+1.1,1.15]],[[c1,y1+.8,3.7],[c2,y2+1.15,3.3]],[[c2,y2+1.15,3.3],[c3,y3+1.1,3.45]],[[2.35,y0+.8,c0],[3.35,y1+1.2,c1]],[[3.35,y1+1.2,c1],[3.6,y2+1.2,c2]],[[3.6,y2+1.2,c2],[4.85,y3+2.05,c3]]].map(([a,b])=>[pipe([a,[(a[0]+b[0])/2,Math.min(a[1],b[1])+Math.abs(a[1]-b[1])*.28,(a[2]+b[2])/2],b],.014,18),'#8b959b'])),[BODY,LIT],home);
}
const [subH,propH]=makeSub(home);subH.scale.setScalar(.5);subH.traverse(o=>{o.castShadow=true});const lampH=new T.PointLight(0xbffcf5,1.6,5,1.6);home.add(lampH);
// the submarine patrols the terrace for a depth in metres: along one arm, round the corner, up the other
const ZD=[0,200,1000,4000,6000,7000],zoneOf=d=>d>=6000?4:d>=4000?3:d>=1000?2:d>=200?1:0;
const spot=(d,u,out)=>{const k=zoneOf(d),q=(d-ZD[k])/(ZD[k+1]-ZD[k]),c=MID[k]+.35,a=Math.abs(u)*[4.6,4.2,3.6,2.2,.4][k];return out.set(u>0?c:c+a,LEV[k]+[2.6,1.9,2,1.75,2.2][k]-q*.3-Math.min(1,a*.4)*[.7,.2,.2,.1,0][k],u>0?c+a:c)};

// ==================== the dive ====================
const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.5,260);scene.fog=new T.Fog(0,20,90);
const hemi=new T.HemisphereLight(0xbfe9ee,0x14181b,1.2),sun=new T.DirectionalLight(0xe6f6f8,2.2);sun.position.set(-7,14,8);scene.add(hemi,sun);
const back=new T.DirectionalLight(0x32f3e2,.6);back.position.set(8,-3,-6);scene.add(back);
const bgM=new T.ShaderMaterial({depthTest:false,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'varying vec2 u;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(0.,1.,u.y)),1.);}'});
const bg=add(new T.PlaneGeometry(2,2),bgM,scene);bg.frustumCulled=false;bg.renderOrder=-10;
const ramp=[[0,'#28585c'],[.03,'#1f4549'],[.08,'#1a3236'],[.2,'#172427'],[.45,'#141a1c'],[.75,'#121416'],[1,'#0e0f11']].map(([d,c])=>[d,new T.Color(c)]);
const tone=(f,out)=>{f=cl(f);for(let i=1;i<ramp.length;i++)if(f<=ramp[i][0])return out.copy(ramp[i-1][1]).lerp(ramp[i][1],(f-ramp[i-1][0])/(ramp[i][0]-ramp[i-1][0]));return out.copy(ramp.at(-1)[1])};
const rigS=new T.Group();scene.add(rigS);const [sub,prop]=makeSub(rigS);
const soft=(vs,fs)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{o:{value:0}},vertexShader:vs,fragmentShader:fs});
// the searchlight swings on its own mount
const head=new T.Group();head.position.set(1.5,-.7,0);sub.add(head);
const lamp=new T.SpotLight(0xe8fffb,0,60,.46,.8,.6);lamp.target.position.set(12,0,0);head.add(lamp,lamp.target);
const beamG=new T.ConeGeometry(3.4,14,40,1,true);beamG.translate(0,-7,0);beamG.rotateZ(1.5708);
const beam=add(beamG,soft('varying float k;varying vec3 n,v;void main(){k=position.x/14.;vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}','varying float k;varying vec3 n,v;uniform float o;void main(){float e=pow(abs(dot(n,v)),1.6);gl_FragColor=vec4(vec3(.62,1.,.95)*o*e*pow(max(0.,1.-k),1.7),1.);}'),head);
// surface seen from below, and light coming through it
const topG=new T.Group();scene.add(topG);
const waterG=new T.PlaneGeometry(200,160,44,34);waterG.rotateX(-1.5708);add(waterG,new T.MeshStandardMaterial({color:'#2b7f82',roughness:.3,transparent:true,opacity:.8,side:T.DoubleSide}),topG);
const rays=[...Array(6)].map((_,i)=>{const o=add(new T.PlaneGeometry(rnd(3,6),46),soft('varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}','varying vec2 u;uniform float o;void main(){float s=sin(u.x*3.1416);gl_FragColor=vec4(vec3(.35,.85,.82)*o*s*s*u.y,1.);}'),scene);o.rotation.z=-.3;o.userData={x:(i-2.5)*5+rnd(-1,1),z:rnd(-16,-6),p:rnd(0,6)};return o});
// cliffs: cut stone blocks, two stacked tiles a side
const TILE=90,stone=new T.MeshStandardMaterial({color:'#5a6066',roughness:.9}),blk=rbox(1,1,1,.045),cc=new T.Color();blk.clearGroups();
const cliff=(n,f)=>[0,1].map(k=>{const o=new T.InstancedMesh(blk,stone,n);for(let i=0;i<n;i++)f(o,i,n);o.frustumCulled=false;o.userData.k=k;scene.add(o);return o});
const walls=[-1,1].flatMap(s=>cliff(58,(o,i,n)=>{const z=rnd(-20,1),w=rnd(5,9);o.setMatrixAt(i,mx(s*(w/2+rnd(0,3.2)-z*.3),i/n*TILE,z,w,rnd(2,7),rnd(3,6)));o.setColorAt(i,cc.setScalar(rnd(.55,1)))}).map(o=>(o.userData.s=s,o)));
const far=cliff(64,(o,i,n)=>{const z=rnd(-50,-28);o.setMatrixAt(i,mx((i%2?1:-1)*(rnd(11,28)+(-z-28)*.22),i/n*TILE,z,rnd(8,16),rnd(4,14),rnd(6,10)));o.setColorAt(i,cc.setScalar(rnd(.4,.8)))});
// stations on the cliffs switch on as you pass them
const stG=[0,1,2].map(v=>{const W='#6c747a',p=[[rbox(9,.6,6,.1),'#50575c',mx(1.5,-.3,0)],[rbox(6,1,3.4,.1),'#3c4247',mx(2.6,-1,0)]];
 const w=(x,y,z,n,m)=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++)p.push([box,(i*3+j*5+v)%4?L:'#1c2124',mx(x+(i-(n-1)/2)*.5,y+j*.62,z,.28,.34,.03)])};
 if(v===0){p.push([rbox(3,2.8,2.4,.1),W,mx(2.6,1.4,-.6)]);w(2.6,.7,.62,5,3);p.push([rbox(1.4,1.2,1.4,.08),'#565d63',mx(-.2,.6,.4)]);w(-.2,.65,1.11,2,1);for(let i=0;i<3;i++)p.push([rbox(.85,.06,1.7,.02),L,mx(1.7+i*.9,3.15,-.6,1,1,1,.25)])}
 if(v===1){for(const [x,r] of [[-.6,1.15],[2.6,1.7]])p.push([half,'#39444a',mx(x,.1,0,r)],[torus(r*1.02,.06),L,mx(x,.12,0,1,1,1,1.571)],[torus(r*.45,.04),L,mx(x,.1+r*.9,0,1,1,1,1.571)],...[0,1,2,3].map(i=>[new T.TorusGeometry(r*1.005,.035,6,18,3.142),W,mx(x,.1,0,1,1,1,0,i*.785)]));p.push([tube,W,mx(4.9,1.9,0,.06,3.8,.06)],[small,L,mx(4.9,3.9,0,.13)])}
 if(v===2){for(const [x,h] of [[-.8,2],[1,2.7],[2.9,2.2]])p.push([tube,W,mx(x,h/2,0,.75,h,.75)],[half,G1,mx(x,h,0,.75,.35,.75)],[torus(.77,.05),L,mx(x,h*.78,0,1,1,1,1.571)],[torus(.77,.05),L,mx(x,h*.35,0,1,1,1,1.571)]);p.push([rbox(1.6,1.1,1.6,.08),'#565d63',mx(4.8,.55,0)]);w(4.8,.6,.81,3,1)}
 return build(p)});
const SP=26,stations=[...Array(6)].map((_,i)=>{const m=new T.MeshBasicMaterial({vertexColors:true}),o=add(stG[i%3],[BODY,m],scene);o.userData={i,m,v:0};return o}),stL=new T.PointLight(0x32f3e2,0,22,1.3);scene.add(stL);
// sea floor
const floor=new T.Group();scene.add(floor);floor.position.y=BED;
{const g=new T.PlaneGeometry(200,120,60,36);g.rotateX(-1.5708);const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);a.setY(i,Math.sin(x*.21)*.6+Math.sin(z*.33+x*.1)*.5+Math.max(0,-z-12)*.16)}g.computeVertexNormals();add(g,new T.MeshStandardMaterial({color:'#4b5359',roughness:1}),floor);
 for(let i=0;i<5;i++){const v=add(stG[i%3],[BODY,lume(1.2)],floor);v.position.set((i-2)*11+2,.9,-12-i%2*7);v.rotation.y=(i-2)*-.2}}
// small fish and big animals
const N=54,school=new T.InstancedMesh(build(minnow(0,0,0,1,TEAL)),[BODY,LIT],N);school.frustumCulled=false;scene.add(school);
const fish=[...Array(N)].map((_,i)=>({g:Math.floor(i/11),x:rnd(-3,3),y:rnd(-2,2),z:rnd(-2,2),p:rnd(0,6)})),pack=[...Array(5)].map((_,i)=>({x:rnd(-14,14),y:i*13,z:-3-i*7,v:(i%2?1:-1)*rnd(1.4,2.6)}));
const beasts=[['whale',150,3200,-24,1.3],['b2',0,2600,-6,1],['b4',200,3000,-12,1.3],['jelly',1200,6200,-7,.4],['jelly',1700,6800,-12,.35],['jelly',2300,7000,-5,.3],['t3',3000,7200,-9,1.1],['t4',4000,8900,-8,.8],['t4',5000,8900,-13,.7]].map(([k,a,b,z,v],i)=>{const o=add(model(k),[BODY,lume(1.1)],scene);o.userData={k,a,b,z,v:v*(i%2?1:-1),p:rnd(0,6),y:0,seen:0};o.position.set(rnd(-12,12),0,z);o.visible=false;return o});
// drifting specks and speed lines
const SN=60,sp=[...Array(SN)].map(()=>[rnd(-1,1),rnd(0,60),rnd(-26,8),rnd(.3,1)]),sA=new Float32Array(SN*6),sG=new T.BufferGeometry();sG.setAttribute('position',new T.BufferAttribute(sA,3));const lines=new T.LineSegments(sG,new T.LineBasicMaterial({color:'#9fd8d4',transparent:true,opacity:0,fog:false}));lines.frustumCulled=false;scene.add(lines);
const BN=110,bubs=new T.InstancedMesh(small,new T.MeshBasicMaterial({color:'#9fc9c8',transparent:true,opacity:.4}),BN);bubs.frustumCulled=false;scene.add(bubs);const bb=[...Array(BN)].map(()=>({x:rnd(-1,1),y:rnd(0,60),z:rnd(-20,7),s:rnd(.018,.06),v:rnd(.2,.9),p:rnd(0,6)}));
const QN=120,bits=new T.InstancedMesh(small,new T.MeshBasicMaterial({fog:false}),QN);bits.material.color.setScalar(1.3);bits.frustumCulled=false;scene.add(bits);const q=[...Array(QN)].map((_,i)=>{bits.setMatrixAt(i,mx(0,9999,0));bits.setColorAt(i,new T.Color('#fff'));return{l:0,p:new T.Vector3(),v:new T.Vector3(),s:0,d:1,g:0}});let qi=0;
const burst=(p,cols,n,sp=9,g=0,s=.3)=>{for(let i=0;i<n;i++){const k=q[qi];bits.setColorAt(qi,new T.Color(cols[i%cols.length]));qi=(qi+1)%QN;k.l=k.d=rnd(.6,1.4);k.p.copy(p);k.v.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(rnd(.4,1)*sp);if(g)k.v.y=Math.abs(k.v.y)*1.6;k.g=g;k.s=rnd(.35,.8)*s*.55}bits.instanceColor.needsUpdate=true};
const rings=[...Array(3)].map(()=>{const o=add(new T.TorusGeometry(1,.022,6,72),new T.MeshBasicMaterial({transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}),scene);o.userData.l=0;return o});let ri=0;
const ring=(col,d=1,at=null,s=11)=>{const o=rings[ri=(ri+1)%3];o.material.color.set(col);Object.assign(o.userData,{l:d,d,at,s})};
const krill=add(model('t5'),[BODY,LIT],scene);krill.visible=false;const kl=new T.PointLight(0xffe48a,0,30,1.2);krill.add(kl);let kt=-1;
const puff=add(model('puff'),[BODY,lume(1.3)],scene);puff.visible=false;
const bud=add(box,[BODY,LIT],scene);bud.visible=false;let budN=0;
const buddy=n=>{if(n===budN||!MODEL['b'+n])return;budN=n;const g=model('b'+n);bud.geometry=g;bud.scale.setScalar(1.05/g.boundingSphere.radius)};

// ==================== still pictures of the models, for the page ====================
const IS=192,icons={},iS=new T.Scene(),iC=new T.OrthographicCamera(-1,1,1,-1,.1,40),iR=new T.WebGLRenderTarget(IS,IS,{samples:4}),iM=new T.Mesh(box,[matte(),lume(1)]);iC.position.set(0,2.2,12);iC.lookAt(0,0,0);iC.updateMatrixWorld();
{const d=new T.DirectionalLight(0xffffff,3.4),r=new T.DirectionalLight(0x8fe9e2,1.6);d.position.set(-4,7,6);r.position.set(6,-2,-4);iS.add(new T.HemisphereLight(0xe3edf2,0x30383c,1.5),d,r,iM)}
const GAM=[...Array(256)].map((_,i)=>{const v=i/255;return Math.round(255*(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055))});
function icon(k){
 if(icons[k]!==undefined)return icons[k];if(!MODEL[k])return icons[k]=null;
 try{const g=model(k),v=new T.Vector3(),P=g.attributes.position,e=[9e9,-9e9,9e9,-9e9],px=new Uint8Array(IS*IS*4),cn=document.createElement('canvas'),x=cn.getContext('2d'),im=x.createImageData(IS,IS);cn.width=cn.height=IS;
  iM.geometry=g;iM.material[0].side=k==='sub'?T.DoubleSide:T.FrontSide;iM.rotation.set({b4:.75,b2:.45}[k]||.12,k==='puff'?-.35:-.55,0);iM.scale.setScalar(1);iM.position.set(0,0,0);iM.updateMatrixWorld();const inv=iC.matrixWorld.clone().invert();
  for(let i=0;i<P.count;i+=2){v.fromBufferAttribute(P,i).applyMatrix4(iM.matrixWorld).applyMatrix4(inv);e[0]=Math.min(e[0],v.x);e[1]=Math.max(e[1],v.x);e[2]=Math.min(e[2],v.y);e[3]=Math.max(e[3],v.y)}
  const s=1.9/Math.max(e[1]-e[0],e[3]-e[2]);iM.scale.setScalar(s);iM.position.copy(v.set(-(e[0]+e[1])/2*s,-(e[2]+e[3])/2*s,0).applyQuaternion(iC.quaternion));
  R.setRenderTarget(iR);R.setClearColor(0,0);R.clear();R.render(iS,iC);R.readRenderTargetPixels(iR,0,0,IS,IS,px);
  for(let y=0;y<IS;y++)for(let X=0;X<IS;X++){const a=((IS-1-y)*IS+X)*4,o=(y*IS+X)*4,A=px[a+3]||1;for(let j=0;j<3;j++)im.data[o+j]=GAM[Math.min(255,Math.round(px[a+j]*255/A))];im.data[o+3]=px[a+3]}
  x.putImageData(im,0,0);icons[k]=cn.toDataURL()}catch(err){icons[k]=null}
 R.setRenderTarget(null);R.setClearColor(0,1);return icons[k]}

// ==================== picture: draw, add a soft glow around lights, then grade ====================
const TY=R.extensions.has('EXT_color_buffer_half_float')||R.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType;
let W=0,H=0;const rt=new T.WebGLRenderTarget(4,4,{samples:4,type:TY}),g1=new T.WebGLRenderTarget(4,4,{type:TY,depthBuffer:false}),g2=g1.clone(),ps=new T.Scene(),pc=new T.OrthographicCamera(-1,1,1,-1,0,1);
const pass=(fs,u)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+fs});
const pick=pass('uniform sampler2D t;uniform vec2 s;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(t,u+d*s).rgb,vec3(2.));}c*=.25;float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.32,.9,m)*(.35+.65*smoothstep(.1,.6,m-n)),1.);}',{t:{value:rt.texture},s:{value:new T.Vector2()}});
const blur=pass('uniform sampler2D t;uniform vec2 s;void main(){vec3 c=texture2D(t,u).rgb*.2;c+=(texture2D(t,u+s*1.4).rgb+texture2D(t,u-s*1.4).rgb)*.2;c+=(texture2D(t,u+s*3.3).rgb+texture2D(t,u-s*3.3).rgb)*.13;c+=(texture2D(t,u+s*5.2).rgb+texture2D(t,u-s*5.2).rgb)*.07;gl_FragColor=vec4(c,1.);}',{t:{value:null},s:{value:new T.Vector2()}});
const last=pass('uniform sampler2D t,g;uniform float k,f;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=texture2D(t,u).rgb+texture2D(g,u).rgb*k;c*=f;c=c/(1.+max(c-vec3(.75),vec3(0.))*.55);vec2 v=u-.5;c*=1.-dot(v,v)*.45;c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/170.,1.);}',{t:{value:rt.texture},g:{value:g1.texture},k:{value:.8},f:{value:1}});
const quad=new T.Mesh(new T.PlaneGeometry(2,2),last);quad.frustumCulled=false;ps.add(quad);
const run=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(ps,pc)};
// sharpness follows what the device can keep up with
let vw=1,vh=1,scale=Math.min(2,window.devicePixelRatio||1),ema=0,cool=0;
function fit(){let k=scale;if(vw*vh*k*k>2.6e6)k=Math.sqrt(2.6e6/(vw*vh));W=Math.max(2,Math.round(vw*k));H=Math.max(2,Math.round(vh*k));R.setSize(W,H,false);rt.setSize(W,H);const w=Math.ceil(W/4),h=Math.ceil(H/4);g1.setSize(w,h);g2.setSize(w,h);pick.uniforms.s.value.set(1/W,1/H)}
function size(w,h){vw=w;vh=h;fit()}
function watch(ms){if(!ms||ms>.4)return;ema=ema?ema+(ms-ema)*.06:ms;cool+=ms;if(cool>1.6&&ema>.03&&scale>.5){scale=Math.max(.5,scale*.75);cool=0;ema=0;fit()}}
function show(s,c){R.setRenderTarget(rt);R.clear();R.render(s,c);run(pick,g1);const w=g1.width,h=g1.height;for(const r of [1,2.1]){blur.uniforms.t.value=g1.texture;blur.uniforms.s.value.set(r/w,0);run(blur,g2);blur.uniforms.t.value=g2.texture;blur.uniforms.s.value.set(0,r/h);run(blur,g1)}R.setRenderTarget(null);run(last,null)}

// ==================== every frame ====================
const ca=new T.Color(),cb=new T.Color(),o3=new T.Object3D(),v3=new T.Vector3(),v4=new T.Vector3(),UP=new T.Vector3(0,1,0);
let vel=0,lastY=null,yaw=-.35,el=.12,fov=45,dive=0,roll=0,was=null,fade=1,shad=0,pins=[],hs=null,hp=new T.Vector3(),hy=.1;
function frame(o){const {dt}=o;if(!o.slow)watch(o.raw);if(was!==!!o.sky){if(was!==null)fade=0;was=!!o.sky;lastY=null;shad=0}fade=Math.min(1,fade+dt*(o.calm?9:1.7));last.uniforms.f.value=fade*fade*(3-2*fade);o.sky?frameHome(o):frameDive(o)}

function frameHome(o){                       // o.box: where the page wants the model; o.best, o.today: metres
 const {t,dt}=o,c=o.calm?0:1,b=o.box,a=.785+c*Math.sin(t*.16)*.075+(1-fade)*.12,e=.6+c*Math.sin(t*.21)*.012;
 const asp=o.vw/o.vh,need=Math.max(16.4/(b.w/o.vw)/asp,13.4/(b.h/o.vh)),d=need/(2*Math.tan(camH.fov*Math.PI/360));
 camH.aspect=asp;camH.near=Math.max(1,d-22);camH.far=d+70;home.fog.near=d+4;home.fog.far=d+34;
 camH.position.set(Math.sin(a)*Math.cos(e)*d,Math.sin(e)*d+.2,Math.cos(a)*Math.cos(e)*d);camH.lookAt(0,.2,0);
 camH.setViewOffset(W,H,Math.round((.5-(b.x+b.w/2)/o.vw)*W),Math.round((.5-(b.y+b.h/2)/o.vh)*H),W,H);camH.updateProjectionMatrix();camH.updateMatrixWorld();
 const top=o.best>0?zoneOf(o.best-1):0;zones.forEach((z,k)=>{const on=k<=top?1:.07;z.v+=(on-z.v)*Math.min(1,dt*(1.2+(4-k)*.35));if(!c)z.v=on;const w=z.v*(1+c*Math.sin(t*1.1+k*1.7)*.05);z.m.color.setScalar(.1+w*.98);z.l.intensity=z.v>.1?w*8:0});
 // the submarine patrols, stops to look, and moves on
 const s=Math.sin(t*.13)+Math.sin(t*.41)*.22;spot(o.today,c*cl(s,-1,1)*.95,v3);if(!hs)hs=v3.clone();hp.copy(hs);hs.lerp(v3,Math.min(1,dt*1.8));hp.subVectors(hs,hp);if(dt&&hp.length()/dt>.06){const w=Math.atan2(-hp.z,hp.x);hy+=(mod(w-hy+3.1416,6.2832)-3.1416)*Math.min(1,dt*1.3)}
 subH.position.copy(hs);subH.position.y+=c*Math.sin(t*1.2)*.08;subH.rotation.set(c*Math.sin(t*.9)*.05,hy+c*Math.sin(t*.7)*.22,c*Math.sin(t*1.2+1)*.05,'YXZ');propH.rotation.x+=dt*(3+cl(hp.length()/(dt||1),0,1)*12);lampH.position.set(1.3,-.1,0).applyEuler(subH.rotation).add(subH.position);
 if(shad<=0){R.shadowMap.needsUpdate=true;shad=.1}shad-=dt;
 const pin=(x,y,z)=>{v3.set(x,y,z).project(camH);return[(v3.x+1)/2*o.vw,(1-v3.y)/2*o.vh]};
 pins=[pin(subH.position.x-.1,subH.position.y+.75,subH.position.z),pin(...[[MID[0],LEV[0]+3,-2.5],[MID[1],LEV[1]+.9,3.7],[MID[2],LEV[2]+1.7,MID[2]],[MID[3],LEV[3]+1.1,3.45],[MID[4],LEV[4]+1.75,MID[4]]][o.pin??top])];
 show(home,camH)}

// ---------- scouting: while you think, the submarine looks for its next find ----------
const sc={x:0,y:0,z:0,vx:0,vy:0,tx:0,ty:0,tz:0,yaw:0,wait:0,mode:'look',tgt:null,ay:0,ap:0,left:0};
function scout(o,dt,ppu,on){
 const c=o.calm?0:1;
 if(!on||!c){sc.tx=sc.ty=sc.tz=0;sc.tgt=null;sc.mode='home';sc.wait=.5}
 else{const r=o.room,X0=(r.l-o.sx)/ppu,X1=(r.r-o.sx)/ppu,Y0=-(r.b-o.sy)/ppu,Y1=-(r.t-o.sy)/ppu;
  sc.wait-=dt;const near=Math.hypot(sc.tx-sc.x,sc.ty-sc.y)<.35;
  if(sc.mode==='go'&&(near||sc.wait<-7)){sc.mode='look';sc.wait=rnd(1.6,3.2);if(sc.tgt&&sc.tgt.visible){sc.tgt.userData.seen=2.6;ring(TEAL,1.3,sc.tgt,sc.tgt.userData.k==='whale'?5:2.6)}}
  else if(sc.mode!=='go'&&sc.wait<=0){                     // choose where next: an animal on screen, or a corner not seen lately
   const L=beasts.filter(b=>b.visible&&b!==sc.tgt&&Math.abs(b.userData.sx)<.95&&Math.abs(b.userData.sy)<.95);sc.tgt=L.length&&Math.random()<.65?L[Math.floor(Math.random()*L.length)]:null;
   if(sc.tgt){const u=sc.tgt.userData,px=(u.sx+1)/2*o.vw,py=(1-u.sy)/2*o.vh;sc.tx=cl(sc.x+((px-o.sx)/ppu-sc.x)*.55,X0,X1);sc.ty=cl(sc.y+(-(py-o.sy)/ppu-sc.y)*.55,Y0,Y1)}
   else{const far=sc.x>(X0+X1)/2;sc.tx=far?rnd(X0,mix(X0,X1,.4)):rnd(mix(X0,X1,.6),X1);sc.ty=rnd(Y0,Y1)}
   sc.tz=rnd(-2.5,1.5);sc.mode='go';sc.wait=0}
  sc.tx=cl(sc.tx,X0,X1);sc.ty=cl(sc.ty,Y0,Y1)}
 // glide, never dart
 const k=on?.55:2.2,cap=on?2.1:14,ax=cl((sc.tx-sc.x)*k,-cap,cap),ay=cl((sc.ty-sc.y)*k,-cap*.7,cap*.7),e=Math.min(1,dt*(on?1.1:4));sc.vx+=(ax-sc.vx)*e;sc.vy+=(ay-sc.vy)*e;sc.x+=sc.vx*dt;sc.y+=sc.vy*dt;sc.z+=(sc.tz-sc.z)*Math.min(1,dt*.5);
 // face the way it moves, or the thing it found
 if(on&&c){let dx=sc.vx;if(sc.mode==='look'&&sc.tgt&&sc.tgt.visible)dx=(sc.tgt.userData.sx+1)/2*o.vw-(o.sx+sc.x*ppu);if(Math.abs(dx)>.35)sc.left=dx<0?1:0}else sc.left=o.flip?1:0;
 const look=sc.mode==='look'&&on&&c,want=sc.left*3.1416+(look?Math.sin(o.t*.55)*.42:on&&c?(sc.left?-.18:.18):0);sc.yaw+=(want-sc.yaw)*Math.min(1,dt*(on?1.5:5));
 // the searchlight sweeps while it looks
 let hz=-.2,hw=0;if(look&&sc.tgt&&sc.tgt.visible){const u=sc.tgt.userData,dx=Math.abs((u.sx+1)/2*o.vw-(o.sx+sc.x*ppu)),dy=-((1-u.sy)/2*o.vh-(o.sy-sc.y*ppu));hz=cl(Math.atan2(dy,dx+60),-1,1);hw=.35}else if(on&&c){hz=-.12+Math.sin(o.t*.62)*.42;hw=Math.sin(o.t*.43)*.5}
 sc.ap+=(hz-sc.ap)*Math.min(1,dt*1.8);sc.ay+=(hw-sc.ay)*Math.min(1,dt*1.8);head.rotation.set(0,sc.ay,sc.ap)}

function frameDive(o){                       // o: t dt at depth calm sx sy px vw vh show mv act ap buddy dive tier flip puff scout room
 const {t,dt}=o,y=-o.at/M;if(lastY===null)lastY=y;const v=dt?(y-lastY)/dt:0;lastY=y;vel+=(v-vel)*Math.min(1,dt*9);if(!isFinite(vel))vel=0;const sp0=Math.min(1,Math.abs(vel)/150),f=o.at/8700;
 dive+=((o.dive?1:0)-dive)*Math.min(1,dt*(o.dive?5:2.6));
 const c=o.calm?0:1,ppu=o.px/4.9;scout(o,dt,ppu,!!(o.scout&&o.room&&!o.dive&&!o.act));
 const tyaw=-.42+c*(Math.sin(t*.2)*.12+dive*(.3+.06*(o.tier||0))),tel=.17+c*(Math.sin(t*.27)*.035+dive*.26-sp0*.06);
 yaw+=(tyaw-yaw)*Math.min(1,dt*3);el+=(tel-el)*Math.min(1,dt*3);fov+=(45+c*sp0*6-fov)*Math.min(1,dt*6);
 const base=.41421,d=4.9*o.vh/(2*base*o.px)*(1+c*dive*.3);cam.fov=fov;cam.aspect=o.vw/o.vh;
 rigS.position.set(Math.cos(yaw)*sc.x+Math.sin(yaw)*sc.z,y+sc.y+c*Math.sin(t*1.3)*.14,-Math.sin(yaw)*sc.x+Math.cos(yaw)*sc.z);
 cam.position.set(Math.sin(yaw)*Math.cos(el)*d,y+Math.sin(el)*d,Math.cos(yaw)*Math.cos(el)*d);cam.up.set(c*Math.sin(t*.4)*.012,1,0);cam.lookAt(0,y,0);
 cam.setViewOffset(W,H,Math.round((.5-o.sx/o.vw)*W),Math.round((.5-o.sy/o.vh)*H),W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const hh=d*base*(1+Math.abs(.5-o.sy/o.vh)*2),hw=d*base*o.vw/o.vh*(1+Math.abs(.5-o.sx/o.vw)*2);
 tone(f-.05,ca);tone(f+.09,cb);bgM.uniforms.a.value.copy(ca);bgM.uniforms.b.value.copy(cb);scene.fog.color.copy(ca).lerp(cb,.5);scene.fog.near=d*.9;scene.fog.far=d*.9+mix(80,58,cl(f*1.3));
 hemi.intensity=mix(1.7,1.2,cl(f*1.6));sun.intensity=mix(2.6,2,cl(f*1.6));
 topG.visible=cam.position.y>-70;
 if(topG.visible){const a=waterG.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);a.setY(i,Math.sin(x*.42+t*1.6)*.28+Math.sin(z*.5+x*.17+t*1.1)*.3)}a.needsUpdate=true}
 const ra=cl(1-o.at/2900);rays.forEach(r=>{const u=r.userData;r.visible=ra>.02;r.material.uniforms.o.value=ra*(.09+.04*Math.sin(t*.5+u.p));r.position.set(u.x+Math.sin(t*.2+u.p)*1.4,y+8,u.z)});
 // submarine
 sub.visible=!!o.show;const m=o.mv;sub.position.set(m[0]*3/ppu,-m[1]*3/ppu,0);
 let rz=-m[2]+c*(cl(vel*.0036,-.6,.5)+cl(sc.vy*.16,-.35,.35)),rx=c*(Math.sin(t*1.1)*.04+cl(Math.abs(sc.vx)*.04,0,.1));
 if(o.act==='loop')rx+=o.ap*6.283;if(o.act==='punch')rx+=(1-Math.pow(1-o.ap,3))*6.283;
 if(o.dive&&(o.tier||0)>=4&&c)roll+=dt*6;else roll+=(Math.round(roll/6.283)*6.283-roll)*Math.min(1,dt*4);
 rigS.rotation.y=sc.yaw;const turn=Math.cos(sc.yaw);
 sub.rotation.set(rx+roll,c*Math.sin(t*.5)*.07,rz);sub.scale.set(m[3],m[4],m[4]);prop.rotation.x+=dt*(5+Math.min(40,Math.abs(vel)*.4)+Math.hypot(sc.vx,sc.vy)*7);
 const dark=cl((f-.08)*3);lamp.intensity=dark*52;beam.material.uniforms.o.value=dark*.34;beam.visible=dark>.02;
 bud.visible=!!(o.show&&o.buddy);buddy(o.buddy);if(bud.visible){v3.set(rigS.position.x+turn*(-4+Math.sin(t*.8)*.4),rigS.position.y+1.3+Math.sin(t*1.9)*.3-vel*.012,rigS.position.z+.8+Math.cos(t*.8));Math.abs(v3.y-bud.position.y)>8?bud.position.copy(v3):bud.position.lerp(v3,Math.min(1,dt*2.2)).setY(mix(bud.position.y,v3.y,sp0>.05?1:Math.min(1,dt*3)));bud.rotation.set(o.buddy===4?.4:.1,sc.yaw-.15+Math.sin(t*1.5)*.2,Math.sin(t*1.9)*.08+c*cl(vel*.003,-.5,.4))}
 // cliffs and stations
 const wi=cl((o.at-900)/900),tile=k=>(2*Math.round((y/TILE-.5-k)/2)+k)*TILE;
 walls.forEach(w=>{const {s,k}=w.userData;w.visible=wi>.01;w.position.set(s*(hw*.98+1+(1-wi)*22),tile(k),0)});far.forEach(w=>{w.visible=wi>.01;w.position.set(0,tile(w.userData.k)-(1-wi)*40,0)});
 let best=null;const n=stations.length*SP;stations.forEach(s=>{const u=s.userData,Y=y+mod(u.i*SP-y+n/2,n)-n/2,side=u.i%2?-1:1;if(Math.abs(Y-(u.y??1e9))>1)u.v=Y>y+4?1:0;u.y=Y;s.visible=wi>.01&&Y>BED+12&&Y<-300;const z=-11-(u.i%3)*4;s.position.set(side*(hw*(.62+(u.i%3)*.1)-z*.12+(1-wi)*22+2),Y,z);s.rotation.y=side>0?0:3.1416;u.v+=((Y>y-17?1:.1)-u.v)*Math.min(1,dt*2.2);u.m.color.setScalar(.1+u.v*1.2);if(s.visible&&(!best||Math.abs(Y-y)<Math.abs(best.userData.y-y)))best=s});
 if(best){stL.position.set(best.position.x-Math.sign(best.position.x)*2,best.position.y+3,best.position.z+3.5);stL.intensity=best.userData.v*26*cl(1.4-Math.abs(best.userData.y-y)/SP*1.6)}else stL.intensity=0;
 floor.visible=y-BED<90;
 pack.forEach(p=>{p.x+=p.v*dt;const X=hw+9;if(Math.abs(p.x)>X)p.x=-Math.sign(p.x)*X;p.Y=y+mod(p.y-y+34,68)-34});
 const fs=o.at<5600;school.visible=fs;if(fs){fish.forEach((k,i)=>{const p=pack[k.g],s=Math.sign(p.v);o3.position.set(p.x+k.x+Math.sin(t*.7+k.p)*.6,Math.min(-1.2,p.Y+k.y+Math.sin(t*1.1+k.p)*.5),p.z+k.z);o3.rotation.set(0,(s>0?0:3.1416)+Math.sin(t*5+k.p)*.28,0);o3.scale.setScalar(.6+(i%3)*.14);o3.updateMatrix();school.setMatrixAt(i,o3.matrix)});school.instanceMatrix.needsUpdate=true}
 for(const b of beasts){const u=b.userData,X=hw+12;b.position.x+=u.v*dt*(u.seen>0?.35:1);const off=Math.abs(b.position.y-y)>hh+14;if(Math.abs(b.position.x)>X||off){const ok=o.at>=u.a&&o.at<=u.b;if(Math.abs(b.position.x)>X)b.position.x=-Math.sign(b.position.x)*X;b.visible=ok;if(vel<-20){u.y=y-hh*1.35-rnd(4,14);b.position.x=rnd(-hw,hw)}else{u.y=y+rnd(-hh*.85,hh*.5);if(off)b.position.x=-Math.sign(u.v)*X}b.position.y=u.y}
  const w=Math.sin(t*1.5+u.p);b.position.y=u.y+w*.4;if(u.k==='jelly'){const s=1+Math.sin(t*2.2+u.p)*.1;b.scale.set(1/s,s,1/s);u.y+=dt*.2}else{b.rotation.y=(u.v>0?0:3.1416)+Math.sin(t*2+u.p)*.1;b.rotation.z=w*.06;if(u.k==='t3')b.rotation.z=(u.v>0?-1:1)*1.2}
  u.seen=Math.max(0,u.seen-dt);const g=1.1+Math.sin(cl(u.seen/2.6)*3.1416)*1.1;b.material[1].color.setScalar(g);v4.copy(b.position).project(cam);u.sx=v4.x;u.sy=v4.y}
 const len=cl(Math.abs(vel)*.03,.02,4.5);lines.visible=sp0>.02;lines.material.opacity=sp0*.07;for(let i=0;i<SN;i++){const s=sp[i],Y=y+mod(s[1]-y,60)-30,X=s[0]*(hw+3),j=i*6;sA[j]=sA[j+3]=X;sA[j+1]=Y;sA[j+4]=Y+len*s[3];sA[j+2]=sA[j+5]=s[2]}sG.attributes.position.needsUpdate=true;
 for(let i=0;i<BN;i++){const b=bb[i];b.y+=b.v*dt;o3.position.set(b.x*(hw+3)+Math.sin(t*.6+b.p)*.5,Math.min(y+mod(b.y-y,60)-30,-.4),b.z);o3.rotation.set(0,0,0);o3.scale.setScalar(b.s*(d/22));o3.updateMatrix();bubs.setMatrixAt(i,o3.matrix)}bubs.instanceMatrix.needsUpdate=true;
 if(c&&sp0>.12&&o.show&&Math.random()<dt*40){v3.set(-2.7,0,0).applyEuler(sub.rotation).applyEuler(rigS.rotation).add(rigS.position);burst(v3,['#bfeeea','#5fb8b2'],2,2.2,0,.2)}
 let any=false;for(let i=0;i<QN;i++){const k=q[i];if(k.l<=0)continue;any=true;k.l-=dt;k.v.y-=k.g*dt;k.v.multiplyScalar(1-dt*1.4);k.p.addScaledVector(k.v,dt);if(k.l<=0){o3.position.set(0,9999,0);o3.scale.setScalar(.001)}else{o3.position.copy(k.p);o3.scale.setScalar(k.s*k.l/k.d)}o3.updateMatrix();bits.setMatrixAt(i,o3.matrix)}if(any)bits.instanceMatrix.needsUpdate=true;
 rings.forEach(r=>{const u=r.userData;r.visible=u.l>0;if(!r.visible)return;u.l-=dt;const p=1-u.l/u.d;r.position.copy(u.at?u.at.position:rigS.position);r.quaternion.copy(cam.quaternion);r.scale.setScalar((u.at?.6:1.5)+Math.sqrt(cl(p))*u.s);r.material.opacity=cl(1-p)*.5});
 if(kt>=0){kt+=dt/3.2;krill.visible=kt<1;const k=kt*2-1;krill.position.set(k*(hw+7),y-hh*.25+Math.sin(kt*9)*1.2+kt*3,5-kt*10);krill.rotation.set(Math.sin(kt*14)*.15,.25,.25+Math.sin(kt*22)*.1);krill.scale.setScalar(Math.min(.8,hw*.14));kl.intensity=60*Math.sin(cl(kt)*3.14);if(kt>=1)kt=-1}
 puff.visible=!!o.puff;if(o.puff){const p=o.puff;v3.set((p.x-o.sx)/ppu,-(p.y-o.sy)/ppu,0).applyAxisAngle(UP,yaw);puff.position.set(v3.x,y+v3.y,v3.z);puff.scale.setScalar(p.r/ppu*(1+c*Math.sin(t*(3+p.k*12))*.025*(1+p.k)));puff.rotation.set(c*Math.sin(t*1.1)*.12,yaw+c*(Math.sin(t*.8)*.4+Math.sin(t*40)*.05*p.k),c*Math.sin(t*36)*.05*p.k);puff.material[1].color.setScalar(1.1+p.k*.9)}
 show(scene,cam)}
return {frame,size,el:cv,icon,TIER,get pins(){return pins},get scale(){return scale},zoneOf,scout:sc,
 hit(tier){const col=TIER[tier];ring(col);burst(rigS.position,[col,'#dff7f5'],8+tier*4,5+tier*1.2,0,.3);if(tier===5)kt=0},
 bad(){burst(rigS.position,['#ff8f7a',G2],8,4)},
 pop(){burst(puff.position,[AMBER,G1,'#fff3d6'],70,15,4,.6);ring(AMBER)}};
})();
