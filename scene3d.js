'use strict';
// The 3D ocean. Drawn small with three.js, then dithered to a short palette so it keeps the pixel look.
// game.js calls DEEP.frame() once per frame. If WebGL is missing, DEEP is null and game.js draws its flat scene.
window.DEEP=(()=>{
if(!window.THREE)return null;
const T=THREE,cv=document.getElementById('deep');let R;
try{R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'})}catch(e){return null}
T.ColorManagement.enabled=false;R.outputColorSpace=T.LinearSRGBColorSpace;R.setPixelRatio(1);R.autoClear=false;
const M=4;                                  // metres in one unit
const BED=-(8700/M)-7;
const rnd=(a,b)=>a+Math.random()*(b-a),mix=(a,b,k)=>a+(b-a)*k,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mod=(a,b)=>((a%b)+b)%b;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.5,260);scene.fog=new T.Fog(0,20,90);

// ---------- helpers ----------
const mx=(x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
function merge(parts){                       // [geometry, colour, matrix] pieces become one mesh with vertex colours
 const P=[],C=[],c=new T.Color();
 for(const [g,col,m] of parts){const n=g.index?g.toNonIndexed():g.clone();if(m)n.applyMatrix4(m);const a=n.attributes.position.array,k=col?0:n.attributes.color.array;if(col)c.set(col);for(let i=0;i<a.length;i+=3){P.push(a[i],a[i+1],a[i+2]);if(k)C.push(k[i],k[i+1],k[i+2]);else C.push(c.r,c.g,c.b)}}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('color',new T.Float32BufferAttribute(C,3));o.computeVertexNormals();return o}
const lam=(o={})=>new T.MeshLambertMaterial({vertexColors:true,flatShading:true,...o});
const box=new T.BoxGeometry(1,1,1),ball=new T.IcosahedronGeometry(1,2),lump=new T.IcosahedronGeometry(1,1),cone=new T.ConeGeometry(1,1,7),tube=new T.CylinderGeometry(1,1,1,9);
const add=(g,m,p=scene)=>{const o=new T.Mesh(g,m);p.add(o);return o};
const glow=(col,op=1)=>new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,fog:false});

// ---------- light ----------
const hemi=new T.HemisphereLight(0xd8f4ff,0x24508a,2.6),sun=new T.DirectionalLight(0xffffff,2.4);sun.position.set(-6,14,9);scene.add(hemi,sun);

// ---------- background, two colours top to bottom ----------
const bgM=new T.ShaderMaterial({depthTest:false,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},h:{value:-9}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'varying vec2 u;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(0.,1.,u.y)),1.);}'});
const bg=add(new T.PlaneGeometry(2,2),bgM);bg.frustumCulled=false;bg.renderOrder=-10;
const ramp=[[0,'#3fb4dc'],[.05,'#2791cb'],[.14,'#1a69a8'],[.28,'#12437f'],[.5,'#0d2856'],[.75,'#0a1736'],[1,'#070c1e']].map(([d,c])=>[d,new T.Color(c)]);
const tone=(f,out)=>{f=cl(f);for(let i=1;i<ramp.length;i++)if(f<=ramp[i][0])return out.copy(ramp[i-1][1]).lerp(ramp[i][1],(f-ramp[i-1][0])/(ramp[i][0]-ramp[i-1][0]));return out.copy(ramp.at(-1)[1])};

// ---------- submarine ----------
const rigS=new T.Group(),sub=new T.Group();scene.add(rigS);rigS.add(sub);
let subG;const hull=new T.SphereGeometry(1,18,12);
{
 const top=new T.SphereGeometry(1,18,8,0,6.2832,0,1.75),bot=new T.SphereGeometry(1.005,18,6,0,6.2832,1.75,1.4);
 const rings=[-1.05,.05,1.2].map((x,i)=>[new T.TorusGeometry(.36+i*.07,.1,6,14),'#d23a70',mx(x,.18,1.02-Math.abs(x)*.12)]),glass=[-1.05,.05,1.2].map((x,i)=>[new T.CircleGeometry(.33+i*.07,12),'#4de3ff',mx(x,.18,1.09-Math.abs(x)*.12)]);
 const back=a=>a.map(([g,c,m])=>[g,c,m.clone().premultiply(mx(0,0,0,1,1,-1))]);
 const g=merge([[top,'#ff5d8f',mx(0,0,0,2.2,1.12,1.12)],[bot,'#eaf2ff',mx(0,0,0,2.2,1.12,1.12)],[tube,'#d23a70',mx(.1,1.25,0,.62,.75,.42)],[box,'#ff7fa6',mx(.1,1.64,0,1.35,.12,.95)],[tube,'#d23a70',mx(.35,2,0,.1,.8,.1)],[box,'#ff5d8f',mx(.55,2.36,0,.52,.18,.2)],
  [box,'#c02e63',mx(-1.85,.7,0,.75,.8,.12,0,0,.5)],[box,'#c02e63',mx(-1.85,-.62,0,.75,.7,.12,0,0,-.5)],[box,'#c02e63',mx(-1.75,0,.75,.75,.12,.7)],[box,'#c02e63',mx(-1.75,0,-.75,.75,.12,.7)],[tube,'#a22458',mx(-2.2,0,0,.3,.55,.3,0,0,1.57)],[tube,'#ffd166',mx(2.08,-.18,0,.3,.24,.3,0,0,1.57)],...rings,...back(rings)]);
 add(g,lam(),sub);subG=merge([[g,null],[merge([...glass,...back(glass)]),null]]);
 const gl=add(merge([...glass,...back(glass)]),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),sub);gl.name='glass';
 const out=new T.MeshBasicMaterial({color:'#081022',side:T.BackSide,fog:false});
 add(hull,out,sub).scale.set(2.31,1.22,1.22);const c2=add(tube,out,sub);c2.position.set(.1,1.27,0);c2.scale.set(.75,.86,.53);
}
const prop=add(merge([0,1,2,3].map(i=>[box,'#ffd166',mx(0,Math.cos(i*1.571)*.55,Math.sin(i*1.571)*.55,.1,.95,.34,-i*1.571,.5)])),lam(),sub);prop.position.x=-2.55;
const lamp=new T.SpotLight(0xfff3c0,0,70,.5,.7,0);lamp.position.set(2,-.2,0);lamp.target.position.set(14,-3,-3);sub.add(lamp,lamp.target);
const beam=(()=>{const g=new T.ConeGeometry(3.6,13,16,1,true);g.translate(0,-6.5,0);const a=g.attributes.position,c=[];for(let i=0;i<a.count;i++){const k=a.getY(i)>-1?1:0;c.push(.62*k,.58*k,.38*k)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=glow(0xffffff,.5);m.vertexColors=true;m.side=T.DoubleSide;const o=add(g,m,sub);o.position.set(2.2,-.2,0);o.rotation.z=1.571-.22;return o})();
// ---------- surface ----------
const topG=new T.Group();scene.add(topG);
const waterG=new T.PlaneGeometry(260,200,44,34);waterG.rotateX(-1.5708);const water=add(waterG,new T.MeshLambertMaterial({color:'#2f9fd4',flatShading:true,transparent:true,opacity:.84,side:T.DoubleSide}),topG);
const sunB=add(ball,new T.MeshBasicMaterial({color:'#ffd977',fog:false}),topG);sunB.scale.setScalar(6);
const boat=add(merge([[box,'#8a4b2a',mx(0,.2,0,4.6,1,1.9)],[box,'#d98a4e',mx(0,.75,0,5.2,.3,2.2)],[cone,'#8a4b2a',mx(2.9,.25,0,.72,1.3,.9,0,0,-1.571)],[box,'#eaf2ff',mx(-.4,1.5,0,1.9,1.2,1.3)],[box,'#10203c',mx(-.4,1.65,.66,1.4,.4,.05)],[box,'#ff5d8f',mx(-.4,2.2,0,2.2,.2,1.6)],[tube,'#5a3a30',mx(1.2,2.4,0,.07,3.2,.07)],[box,'#ff5d8f',mx(1.85,3.6,0,1.2,.75,.06)]]),lam(),topG);
const clouds=[...Array(7)].map((_,i)=>{const o=add(merge([...Array(6)].map((_,k)=>[box,k%3?'#ffffff':'#e3f1fb',mx((k-2.5)*2.1,rnd(-.2,.5),rnd(-1,1),rnd(2.4,4),rnd(1.3,3.2)*(1-Math.abs(k-2.5)*.18),3)])),new T.MeshBasicMaterial({vertexColors:true,fog:false}),topG);o.position.set(rnd(-50,50),rnd(9,25),rnd(-75,-45));return o});
const rays=[...Array(7)].map((_,i)=>{const g=new T.PlaneGeometry(rnd(1.6,4),46);const a=g.attributes.position,c=[];for(let k=0;k<a.count;k++){const v=a.getY(k)>0?.5:0;c.push(v*.8,v,v)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=glow(0xffffff,.4);m.vertexColors=true;m.side=T.DoubleSide;const o=add(g,m);o.rotation.z=-.32;o.userData={x:(i-3)*4.6+rnd(-1,1),z:rnd(-16,-4),p:rnd(0,6)};return o});

// ---------- rock walls: two stacked tiles a side, moved along as you dive ----------
const TILE=90,rock=lam({vertexColors:false,color:'#3b5f92'}),walls=[-1,1].flatMap(s=>[0,1].map(k=>{const n=64,o=new T.InstancedMesh(lump,rock,n);for(let i=0;i<n;i++){const z=rnd(-24,3),q=rnd(2.2,6);o.setMatrixAt(i,mx(s*(rnd(0,5)-z*.22+q*.7),i/n*TILE,z,q*rnd(.6,1),q*rnd(.6,1.7),q,rnd(0,6),rnd(0,6),0));o.setColorAt(i,new T.Color().setHSL(rnd(.57,.64),.42,rnd(.3,.62)))}o.frustumCulled=false;o.userData={s,k};scene.add(o);return o}));

const farRock=lam({vertexColors:false,color:'#345887'}),far=[0,1].map(k=>{const n=70,o=new T.InstancedMesh(lump,farRock,n);for(let i=0;i<n;i++){const s=i%2?1:-1,z=rnd(-46,-26),q=rnd(4,10);o.setMatrixAt(i,mx(s*(rnd(9,30)+(-z-26)*.25),i/n*TILE,z,q*rnd(.5,.9),q*rnd(.9,2.2),q,rnd(0,6),rnd(0,6),0));o.setColorAt(i,new T.Color().setHSL(rnd(.56,.62),.35,rnd(.4,.66)))}o.frustumCulled=false;scene.add(o);return o});

// ---------- sea floor ----------
const floor=new T.Group();scene.add(floor);floor.position.y=BED;
{const g=new T.PlaneGeometry(200,120,60,36);g.rotateX(-1.5708);const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);a.setY(i,Math.sin(x*.21)*.9+Math.sin(z*.33+x*.1)*.8+Math.max(0,-z-12)*.16)}g.computeVertexNormals();add(g,new T.MeshLambertMaterial({color:'#56749c',flatShading:true}),floor);
 for(let i=0;i<7;i++){const v=add(merge([[cone,'#40304a',mx(0,1.5,0,1.3,3.6,1.3)],[lump,'#ff8b3d',mx(0,3.2,0,.42,.3,.42)]]),lam({emissive:'#2a1206'}),floor);v.position.set((i-3)*7+rnd(-2,2),0,rnd(-20,-6))}
 const ch=add(merge([[box,'#8a4b2a',mx(0,.6,0,2.2,1.2,1.4)],[box,'#ffd166',mx(0,1.25,0,1.9,.25,1.1)],[box,'#a8602f',mx(0,1.9,-.75,2.2,.35,1.4,-1.1)],[box,'#ffd166',mx(0,.7,.72,.35,.45,.1)]]),lam({emissive:'#241a04'}),floor);ch.position.set(5.2,.9,-3);ch.rotation.y=-.5}

// ---------- animals ----------
const fishG=merge([[lump,'#ffffff',mx(0,0,0,.62,.36,.2)],[cone,'#ffffff',mx(-.72,0,0,.34,.5,.1,0,0,-1.571)],[box,'#10203c',mx(.36,.08,0,.1,.1,.42)]]);
const N=54,school=new T.InstancedMesh(fishG,lam(),N);school.frustumCulled=false;scene.add(school);
const FC=['#ff9f43','#4de3ff','#ffd166','#ff7a9e','#9be8a8'].map(c=>new T.Color(c)),fish=[...Array(N)].map((_,i)=>{school.setColorAt(i,FC[Math.floor(i/11)%5]);return{g:Math.floor(i/11),x:rnd(-3,3),y:rnd(-2,2),z:rnd(-2,2),p:rnd(0,6)}});
const pack=[...Array(5)].map((_,i)=>({x:rnd(-14,14),y:i*13,z:-3-i*7,v:(i%2?1:-1)*rnd(1.8,3.4)}));
const leg=(n,c,r,y,l,w)=>[...Array(n)].map((_,i)=>[box,c,mx(Math.cos(i/n*6.283)*r,y-l/2,Math.sin(i/n*6.283)*r,w,l,w)]);
const KIND={
 whale:()=>merge([[ball,'#3f6fa8',mx(0,0,0,5.6,1.7,1.7)],[ball,'#c9dcf2',mx(.5,-.5,0,4.6,1.35,1.5)],[cone,'#3f6fa8',mx(-6,.2,0,1,3.6,.8,0,0,1.571)],[box,'#345f94',mx(-7.6,.5,1.1,1.5,.2,2.3,0,.5)],[box,'#345f94',mx(-7.6,.5,-1.1,1.5,.2,2.3,0,-.5)],[box,'#345f94',mx(1.4,-1,2,1.4,.2,2.4,.4,.4)],[box,'#345f94',mx(1.4,-1,-2,1.4,.2,2.4,-.4,-.4)],[box,'#081022',mx(4,.1,0,.3,.3,2.7)]]),
 turtle:()=>merge([[ball,'#2f7d4f',mx(0,.15,0,1.3,.6,1.1)],[ball,'#d8e2a0',mx(0,-.05,0,1.2,.4,1)],[ball,'#8fe08f',mx(1.65,.15,0,.45,.35,.35)],[box,'#58b368',mx(.7,-.1,1.4,.7,.14,1.5,0,.5)],[box,'#58b368',mx(.7,-.1,-1.4,.7,.14,1.5,0,-.5)],[box,'#58b368',mx(-1.1,-.1,.9,.5,.12,.8,0,-.5)],[box,'#58b368',mx(-1.1,-.1,-.9,.5,.12,.8,0,.5)],[ball,'#fff',mx(1.8,0.25,0.33,0.17,0.18,0.08)],[ball,'#081022',mx(1.84,0.25,0.39,0.08,0.10,0.05)],[ball,'#fff',mx(1.8,0.25,-0.33,0.17,0.18,0.08)],[ball,'#081022',mx(1.84,0.25,-0.39,0.08,0.10,0.05)]]),
 jelly:()=>merge([[new T.SphereGeometry(1,12,6,0,6.283,0,1.6),'#c79bff',mx(0,0,0,1.2,1.1,1.2)],[ball,'#ffd1f0',mx(0,.2,0,.55,.5,.55)],...leg(8,'#a879f0',.85,0,3,.11)]),
 squid:()=>merge([[cone,'#ff5252',mx(0,1.5,0,1,3,1)],[box,'#c22b3c',mx(0,2.1,0,2.4,.8,.15)],[ball,'#ff7a70',mx(0,-.1,0,.8,.6,.8)],[ball,'#fff',mx(0.1,0.05,0.78,0.32,0.35,0.15)],[ball,'#081022',mx(0.18,0.05,0.89,0.16,0.19,0.09)],[ball,'#fff',mx(0.1,0.05,-0.78,0.32,0.35,0.15)],[ball,'#081022',mx(0.18,0.05,-0.89,0.16,0.19,0.09)],...leg(8,'#ff5252',.5,-.3,2.4,.17)]),
 angler:()=>merge([[ball,'#7a55d8',mx(0,0,0,1.7,1.3,1.1)],[cone,'#5a3fb8',mx(-2,0,0,.9,1.3,.3,0,0,-1.571)],[box,'#140b2e',mx(1.05,-.35,0,1.2,.6,1.5)],...[-.45,0,.45].flatMap(z=>[[cone,'#fff',mx(1.5,-.1,z,.12,.4,.12,3.14)],[cone,'#fff',mx(1.5,-.62,z,.12,.4,.12)]]),[ball,'#fff',mx(0.8,0.5,0.9,0.34,0.38,0.16)],[ball,'#081022',mx(0.89,0.5,1.02,0.17,0.21,0.10)],[ball,'#fff',mx(0.8,0.5,-0.9,0.34,0.38,0.16)],[ball,'#081022',mx(0.89,0.5,-1.02,0.17,0.21,0.10)],[box,'#b7a0ff',mx(1.2,1.6,0,.1,1.2,.1,0,0,-.5)]])};
const beasts=[['whale',150,3200,-24,1.5],['turtle',0,2600,-5,1.3],['jelly',1500,6200,-6,.5],['jelly',1900,6800,-11,.4],['jelly',2300,7000,-4,.35],['squid',3000,7200,-8,1.4],['angler',4300,8900,-7,1],['angler',5200,8900,-12,.8]].map(([k,a,b,z,v],i)=>{
 const o=add(KIND[k](),lam(k==='jelly'?{transparent:true,opacity:.85,emissive:'#5a2f9a'}:k==='angler'?{emissive:'#160a33'}:{}));if(k==='angler'){const l=add(ball,new T.MeshBasicMaterial({color:'#fff6a8',fog:false}),o);l.position.set(1.65,2.2,0);l.scale.setScalar(.26);const h=add(ball,glow('#fff09a',.3),o);h.position.copy(l.position);h.scale.setScalar(.85)}
 o.userData={k,a,b,z,v:v*(i%2?1:-1),p:rnd(0,6),y:0};o.position.set(rnd(-12,12),0,z);o.visible=false;return o});

// ---------- bubbles and speed lines ----------
const SN=90,sp=[...Array(SN)].map(()=>[rnd(-1,1),rnd(0,60),rnd(-26,10),rnd(.3,1)]),sA=new Float32Array(SN*6),sG=new T.BufferGeometry();sG.setAttribute('position',new T.BufferAttribute(sA,3));const lines=new T.LineSegments(sG,new T.LineBasicMaterial({color:'#a9d8ef',transparent:true,opacity:.3,fog:false}));lines.frustumCulled=false;scene.add(lines);
const BN=46,bubs=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:'#dff6ff',transparent:true,opacity:.55,emissive:'#2b5f80'}),BN);bubs.frustumCulled=false;scene.add(bubs);const bb=[...Array(BN)].map(()=>({x:rnd(-1,1),y:rnd(0,60),z:rnd(-10,9),s:rnd(.07,.26),v:rnd(1.4,3.6),p:rnd(0,6)}));
// burst pieces
const QN=140,bits=new T.InstancedMesh(box,new T.MeshBasicMaterial({fog:false}),QN);bits.frustumCulled=false;scene.add(bits);const q=[...Array(QN)].map((_,i)=>{bits.setMatrixAt(i,mx(0,9999,0));bits.setColorAt(i,new T.Color('#fff'));return{l:0,p:new T.Vector3(),v:new T.Vector3(),s:0,d:1,g:0}});let qi=0;
const burst=(p,cols,n,sp=9,g=0,s=.3)=>{for(let i=0;i<n;i++){const k=q[qi];bits.setColorAt(qi,new T.Color(cols[i%cols.length]));qi=(qi+1)%QN;k.l=k.d=rnd(.6,1.4);k.p.copy(p);k.v.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(rnd(.4,1)*sp);if(g)k.v.y=Math.abs(k.v.y)*1.6;k.g=g;k.s=rnd(.5,1)*s}bits.instanceColor.needsUpdate=true};
const rings=[...Array(3)].map(()=>{const o=add(new T.TorusGeometry(1,.09,5,36),glow('#fff',0));o.userData.l=0;return o});let ri=0;
const ring=(col,d=.8)=>{const o=rings[ri=(ri+1)%3];o.material.color.set(col);o.userData.l=o.userData.d=d};
// the golden krill that swims by for a perfect answer
const krill=add(merge([...[...Array(9)].map((_,i)=>{const a=-.5+i*.34;return[ball,i%2?'#ffd166':'#ffbf3d',mx(Math.cos(a)*2.4,Math.sin(a)*2.4-1,0,.95-i*.07,.8-i*.05,.8-i*.06,0,0,a)]}),[box,'#ffe7a3',mx(3.4,-1.6,.4,3,.1,.1,0,.3,.6)],[box,'#ffe7a3',mx(3.4,-1.6,-.4,3,.1,.1,0,-.3,.6)],...[0,1,2,3,4].map(i=>[box,'#ff9f43',mx(1.5-i*.55,-.3+i*.32,0,.12,1.5,.9,0,0,.3)]),[ball,'#ffe7a3',mx(2.35,-2,0,.95,.8,.8)],[ball,'#fff',mx(2.6,-1.8,0.74,0.38,0.41,0.18)],[ball,'#081022',mx(2.70,-1.8,0.86,0.19,0.22,0.11)],[ball,'#fff',mx(2.6,-1.8,-0.74,0.38,0.41,0.18)],[ball,'#081022',mx(2.70,-1.8,-0.86,0.19,0.22,0.11)],[cone,'#ff9f43',mx(-2.7,.1,0,.7,1.4,.25,0,0,2.4)]]),lam({emissive:'#7a4a06'}));krill.visible=false;const kl=new T.PointLight(0xffc94a,0,40,0);krill.add(kl);let kt=-1;

// ---------- the 3D pufferfish ----------
let puffG;const puff=new T.Group();puff.visible=false;scene.add(puff);
{const sp=[];for(let i=0;i<46;i++){const y=1-(i+.5)/46*2,r=Math.sqrt(1-y*y),a=i*2.399;const d=new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);const m=new T.Matrix4().compose(d.clone().multiplyScalar(1.1),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),new T.Vector3(.09,.36,.09));sp.push([cone,'#c9791a',m])}
 add(puffG=merge([[new T.SphereGeometry(1,18,8,0,6.283,0,1.7),'#ffb938',mx()],[new T.SphereGeometry(1.002,18,6,0,6.283,1.7,1.45),'#fff1d0',mx()],...sp,...[-1,1].flatMap(s=>[[ball,'#fff',mx(s*.42,.28,.82,.27,.3,.2)],[ball,'#081022',mx(s*.4,.27,.98,.13,.15,.09)],[box,'#e5992a',mx(s*1.2,0,0,.55,.42,.09,0,0,s*.3)]]),[new T.TorusGeometry(.13,.07,6,12),'#b04a2a',mx(0,-.12,1.0)],[cone,'#c9791a',mx(0,.1,-1.3,.5,.7,.14,-1.571)]]),lam(),puff)}

// ---------- dive buddies and menu icons, from the same models ----------
const eyes=(x,y,z,s=1)=>[-1,1].flatMap(k=>[[ball,'#fff',mx(x,y,k*z,.24*s,.26*s,.1*s)],[ball,'#081022',mx(x+.05*s,y,k*(z+.07*s),.12*s,.14*s,.07*s)]]);
const MODEL={
 t0:()=>merge([[ball,'#b9c9e4',mx(0,0,0,.62)],[ball,'#eef5ff',mx(-.2,.25,.42,.22)],...[...Array(14)].map((_,i)=>{const y=1-(i+.5)/14*2,q=Math.sqrt(1-y*y),a=i*2.399,d=new T.Vector3(Math.cos(a)*q,y,Math.sin(a)*q);return[box,'#8ea3c6',new T.Matrix4().compose(d.clone().multiplyScalar(1),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),new T.Vector3(.13,1.1,.13))]})]),
 t1:()=>merge([[ball,'#ff9f43',mx(0,0,0,1.35,1,.75)],[box,'#1a1f33',mx(.42,.2,0,1.3,.5,1.42)],...eyes(.72,.2,.68,1.1),[cone,'#d96f1e',mx(-1.65,0,0,.85,1,.2,0,0,-1.571)],[cone,'#d96f1e',mx(-.1,1.05,0,.5,.6,.15)],[ball,'#ffd9a8',mx(.2,-.5,0,.95,.5,.6)]]),
 t2:()=>merge([[-.9,.75,0],[.8,.9,-.5],[.1,0,.5],[-1,-.8,.2],[.9,-.75,.1]].flatMap(([x,y,z])=>[[ball,'#4de3ff',mx(x,y,z,.62,.36,.24)],[cone,'#2791cb',mx(x-.75,y,z,.34,.45,.1,0,0,-1.571)],[box,'#081022',mx(x+.32,y+.08,z,.12,.12,.5)],[ball,'#e4fbff',mx(x+.08,y-.14,z,.45,.2,.2)]])),
 jelly:()=>KIND.jelly(),whale:()=>KIND.whale(),snail:()=>merge([[ball,'#f2c9dc',mx(.3,0,0,1.1,.75,.7)],[ball,'#e8b3cd',mx(-.9,0,0,1.3,.4,.3)],[cone,'#dca0bf',mx(-2.3,0,0,.35,1.4,.12,0,0,1.571)],...eyes(1.05,.2,.5,.8),[box,'#ffe3ee',mx(.5,-.35,.75,.7,.1,.7,.5)],[box,'#ffe3ee',mx(.5,-.35,-.75,.7,.1,.7,-.5)]]),
 t3:()=>KIND.squid(),t4:()=>merge([[KIND.angler(),null],[ball,'#fff6a8',mx(1.65,2.2,0,.34)]]),t5:()=>krill.geometry,b6:()=>krill.geometry,puff:()=>puffG,sub:()=>subG,b2:()=>KIND.turtle(),
 b1:()=>merge([...[...Array(9)].map((_,i)=>{const a=i/8;return[ball,i%2?'#ffc04d':'#ffab2e',mx(Math.sin(a*4.4)*.55-.1,1.2-a*3,0,.62-a*.4,.42-a*.12,.5-a*.3)]}),[ball,'#ffc04d',mx(.25,1.75,0,.62,.55,.45)],[tube,'#ffab2e',mx(1,1.62,0,.16,.9,.16,0,0,1.571)],...eyes(.4,1.9,.42),[cone,'#ff8b3d',mx(-.65,.5,0,.5,.8,.12,0,0,1.2)],[cone,'#ff8b3d',mx(.05,2.45,0,.25,.5,.2)]]),
 b3:()=>merge([[ball,'#b06bff',mx(0,.75,0,1.25,1.35,1.15)],...[-.45,.45].flatMap(x=>[[ball,'#fff',mx(x,.65,1.02,.28,.32,.16)],[ball,'#081022',mx(x+.04,.62,1.16,.14,.17,.08)]]),...[...Array(8)].map((_,i)=>{const a=i/8*6.283+.39;return[box,i%2?'#9a52ee':'#b06bff',mx(Math.cos(a)*.95,-1,Math.sin(a)*.95,.36,1.9,.36,Math.sin(a)*-.28,0,Math.cos(a)*.28)]})]),
 b4:()=>merge([[ball,'#5fa8ea',mx(0,0,0,1.5,.32,.75)],[cone,'#5fa8ea',mx(0,.02,1.15,1.15,2,.2,1.571)],[cone,'#5fa8ea',mx(0,.02,-1.15,1.15,2,.2,-1.571)],[ball,'#b9e2ff',mx(.1,-.16,0,1.1,.25,.65)],[box,'#3f7fc0',mx(-2.2,0,0,1.9,.1,.1)],[box,'#b9e2ff',mx(1.55,0,.4,.5,.14,.2)],[box,'#b9e2ff',mx(1.55,0,-.4,.5,.14,.2)],[box,'#081022',mx(1.05,.18,0,.2,.2,1.1)]]),
 b5:()=>merge([[ball,'#b7cde8',mx(0,0,0,2,.95,.9)],[ball,'#f2f7ff',mx(.2,-.3,0,1.7,.72,.8)],[cone,'#ffe9b0',mx(2.75,.45,0,.16,2,.16,0,0,-1.3)],[cone,'#8ea9cc',mx(-2.2,.1,0,.6,1.3,.8,0,0,1.571)],[box,'#8ea9cc',mx(-2.7,.15,.55,.7,.14,1,0,.5)],[box,'#8ea9cc',mx(-2.7,.15,-.55,.7,.14,1,0,-.5)],[box,'#8ea9cc',mx(.3,-.7,.8,.6,.12,.9,.5)],[box,'#8ea9cc',mx(.3,-.7,-.8,.6,.12,.9,-.5)],[box,'#081022',mx(1.45,.15,0,.17,.2,1.35)]])};
const modelG={},model=k=>{if(!modelG[k]){const g=modelG[k]=MODEL[k]();g.computeBoundingSphere()}return modelG[k]};
const bud=add(box,lam({emissive:'#101828'}));bud.visible=false;let budN=0;
const buddy=n=>{if(n===budN||!MODEL['b'+n])return;budN=n;const g=model('b'+n);bud.geometry=g;bud.scale.setScalar(1.05/g.boundingSphere.radius)};
// each icon is a strip of small frames, turning gently from side to side
const FR=16,IS=46,icons={},iS=new T.Scene(),iC=new T.OrthographicCamera(-1,1,1,-1,.1,20),iR=new T.WebGLRenderTarget(IS,IS,{minFilter:T.NearestFilter,magFilter:T.NearestFilter}),iM=new T.Mesh(box,lam());iC.position.set(0,1.6,8);iC.lookAt(0,0,0);
{const h=new T.HemisphereLight(0xe8f6ff,0x3a5a90,2.3),d=new T.DirectionalLight(0xffffff,2);d.position.set(-3,6,6);iS.add(h,d,iM)}
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function icon(k){
 if(icons[k]!==undefined)return icons[k];if(!MODEL[k])return icons[k]=null;
 try{const g=model(k),TILT={b4:.95,b2:.5,b5:.2,t4:.1}[k]||0,c=g.boundingSphere.center,front=k==='b3'||k==='puff',cn=document.createElement('canvas'),x=cn.getContext('2d'),px=new Uint8Array(IS*IS*4),im=x.createImageData(IS,IS);cn.width=IS*FR;cn.height=IS;
  const piv=new T.Vector3(),pose=f=>{const a=f/FR*6.283;iM.rotation.set(TILT+Math.sin(a*2)*.05,(front?0:-.42)+Math.sin(a)*(k==='t0'?.9:.42),Math.cos(a)*.07);return a};
  // fit the widest pose to the frame
  const e=[9,-9,9,-9],P=g.attributes.position;iC.updateMatrixWorld();for(let f=0;f<FR;f+=2){pose(f);for(let i=0;i<P.count;i+=3){piv.fromBufferAttribute(P,i).sub(c).applyEuler(iM.rotation).applyQuaternion(iC.quaternion.clone().invert());e[0]=Math.min(e[0],piv.x);e[1]=Math.max(e[1],piv.x);e[2]=Math.min(e[2],piv.y);e[3]=Math.max(e[3],piv.y)}}
  const q=1.84/Math.max(e[1]-e[0],e[3]-e[2]),ox=-(e[0]+e[1])/2*q,oy=-(e[2]+e[3])/2*q;iM.geometry=g;iM.scale.setScalar(q);R.setRenderTarget(iR);R.setClearColor(0,0);
  for(let f=0;f<FR;f++){const a=pose(f);piv.copy(c).multiplyScalar(-q).applyEuler(iM.rotation);iM.position.set(piv.x+ox,piv.y+oy+Math.sin(a)*.03,piv.z);R.clear();R.render(iS,iC);R.readRenderTargetPixels(iR,0,0,IS,IS,px);
   for(let y=0;y<IS;y++)for(let X=0;X<IS;X++){const s=((IS-1-y)*IS+X)*4,o=(y*IS+X)*4;if(px[s+3]>99){const b=(B4[(y&3)*4+(X&3)]+.5)/16;for(let j=0;j<3;j++)im.data[o+j]=Math.floor(px[s+j]/15+b)*15;im.data[o+3]=255}
    else{const n=(X>0&&px[s-1]>99)||(X<IS-1&&px[s+7]>99)||(y>0&&px[s+IS*4+3]>99)||(y<IS-1&&px[s-IS*4+3]>99);im.data[o]=8;im.data[o+1]=16;im.data[o+2]=34;im.data[o+3]=n?255:0}}
   x.putImageData(im,f*IS,0)}
  icons[k]=cn.toDataURL()}catch(e){icons[k]=null}
 R.setRenderTarget(null);R.setClearColor(0,1);return icons[k]}

// ---------- draw to a small target, then dither ----------
let W=0,H=0;const rt=new T.WebGLRenderTarget(4,4,{minFilter:T.NearestFilter,magFilter:T.NearestFilter}),ps=new T.Scene(),pc=new T.OrthographicCamera(-1,1,1,-1,0,1);
const pm=new T.ShaderMaterial({depthTest:false,uniforms:{t:{value:rt.texture},s:{value:new T.Vector2()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D t;uniform vec2 s;
 float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
 void main(){vec3 k=texture2D(t,u).rgb;
 k=floor(clamp(k,0.,1.)*17.+b4(u*s))/17.;gl_FragColor=vec4(k,1.);}`});ps.add(new T.Mesh(new T.PlaneGeometry(2,2),pm));
function size(w,h){W=w;H=h;R.setSize(w,h,false);rt.setSize(w,h);pm.uniforms.s.value.set(w,h);cam.aspect=w/h}

// ---------- every frame ----------
const ca=new T.Color(),cb=new T.Color(),o3=new T.Object3D(),v3=new T.Vector3();
let vel=0,lastY=null,yaw=-.35,el=.12,fov=45,dive=0,roll=0,spin=0;
function frame(o){                           // o: t dt at depth calm sx sy px vw vh sky show mv act ap buddy dive tier side
 const {t,dt}=o,y=-o.at/M;if(lastY===null)lastY=y;const v=dt?(y-lastY)/dt:0;lastY=y;vel+=(v-vel)*Math.min(1,dt*9);if(!isFinite(vel))vel=0;const sp0=Math.min(1,Math.abs(vel)/150),f=o.at/8700;
 dive+=((o.dive?1:0)-dive)*Math.min(1,dt*(o.dive?5:2.6));
 // camera
 const c=o.calm?0:1,near=cl(1-o.at/60);
 const tyaw=(o.sky?-.3:-.38)+c*(Math.sin(t*.23)*.2+dive*(.34+.07*(o.tier||0))+sp0*.12),tel=(o.sky?.075:.1)+c*(Math.sin(t*.31)*.05+dive*.3+(vel<0?sp0*.12:-sp0*.1));
 yaw+=(tyaw-yaw)*Math.min(1,dt*3.2);el+=(tel-el)*Math.min(1,dt*3.2);fov+=(45+c*sp0*7-fov)*Math.min(1,dt*6);
 const base=.41421,d=4.7*o.vh/(2*base*o.px)*(1+c*dive*.3);cam.fov=fov;
 const bob=c*(Math.sin(t*1.6)*.16+near*Math.sin(t*2.1)*.12);
 rigS.position.set(0,y+bob-near*.15,0);
 cam.position.set(Math.sin(yaw)*Math.cos(el)*d,y+Math.sin(el)*d,Math.cos(yaw)*Math.cos(el)*d);cam.up.set(c*Math.sin(t*.4)*.02+c*dive*Math.sin(t*2)*.05,1,0);cam.lookAt(0,y,0);
 cam.setViewOffset(W,H,Math.round((.5-o.sx/o.vw)*W),Math.round((.5-o.sy/o.vh)*H),W,H);cam.updateProjectionMatrix();
 const hh=d*base*(1+Math.abs(.5-o.sy/o.vh)*2),hw=d*base*o.vw/o.vh*(1+Math.abs(.5-o.sx/o.vw)*2);
 // surface or below
 const cy=cam.position.y,up=cy>0;
 if(up){ca.set('#3f9fe0');cb.set('#eaf7fd')}else{tone(f-.05,ca);tone(f+.09,cb);if(o.at<900)ca.lerp(new T.Color('#8fe0f0'),(1-o.at/900)*.6)}
 bgM.uniforms.a.value.copy(ca);bgM.uniforms.b.value.copy(cb);scene.fog.color.copy(ca).lerp(cb,up?1:.5);scene.fog.near=up?60:d*.85;scene.fog.far=up?170:d*.85+mix(78,46,cl(f*1.3));
 const L=cl(1-f*1.25,.2,1);hemi.intensity=2.7*L+.35;sun.intensity=2.5*cl(1-f*1.7,.12,1);water.material.color.set(up?'#1c6fae':'#2f9fd4');
 topG.visible=cy>-70;
 if(topG.visible){const a=waterG.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);a.setY(i,Math.sin(x*.42+t*1.6)*.28+Math.sin(z*.5+x*.17+t*1.1)*.3)}a.needsUpdate=true;
  sunB.position.set((o.vw>1000?hw*1.5+26:hw*.55)+cam.position.x-Math.sin(yaw)*90+6,hh*1.15+9,-88);boat.position.set(((o.vw>1000?.5:.88)-o.sx/o.vw)*o.vw/(o.px/4.7),.1+Math.sin(t*1.3)*.2,-5);boat.rotation.set(Math.sin(t*1.1)*.07,2.7,Math.sin(t*.9)*.09);clouds.forEach((k,i)=>{k.position.x+=dt*(.5+i*.12);if(k.position.x>62)k.position.x=-62})}
 const ra=up?0:cl(1-o.at/2600);rays.forEach(r=>{const u=r.userData;r.visible=ra>.02;r.material.opacity=ra*(.28+.16*Math.sin(t*.7+u.p));r.position.set(u.x+Math.sin(t*.2+u.p)*1.4,y+8,u.z)});
 // submarine
 sub.visible=lines.visible=true;sub.visible=!!o.show;
 const m=o.mv,ppu=o.px/4.7;sub.position.set(m[0]*3/ppu,-m[1]*3/ppu,0);
 let rz=-m[2]+c*cl(vel*.0042,-.75,.6),rx=c*Math.sin(t*1.2)*.05;
 if(o.act==='loop')rx+=o.ap*6.283;if(o.act==='punch')rx+=(1-Math.pow(1-o.ap,3))*6.283;
 if(o.dive&&(o.tier||0)>=4&&c)roll+=dt*7;else roll+=(Math.round(roll/6.283)*6.283-roll)*Math.min(1,dt*4);
 rigS.rotation.y+=((o.flip?3.1416:0)-rigS.rotation.y)*Math.min(1,dt*5);const turn=Math.cos(rigS.rotation.y);
 sub.rotation.set(rx+roll,c*Math.sin(t*.5)*.08,rz);sub.scale.set(m[3],m[4],m[4]);prop.rotation.x+=dt*(7+Math.min(40,Math.abs(vel)*.4));
 const dark=up?0:cl((f-.12)*3);lamp.intensity=dark*7;beam.material.opacity=dark*.42;beam.visible=dark>.02;
 bud.visible=!!(o.show&&o.buddy);buddy(o.buddy);if(bud.visible){bud.position.set(turn*(-4+Math.sin(t*.8)*.4),y+1.1+Math.sin(t*2.1)*.35-vel*.012,.8+Math.cos(t*.8));bud.rotation.set(o.buddy===4?.5:.1,(o.flip?3.1416:0)+(o.buddy===3?.9:-.15)+Math.sin(t*1.7)*.22,Math.sin(t*2.1)*.1+c*cl(vel*.003,-.5,.4))}
 // rock walls slide in as it gets deeper
 const wi=cl((o.at-1500)/900);walls.forEach(w=>{const {s,k}=w.userData;w.visible=wi>.01;w.position.set(s*(hw*.98+1+(1-wi)*22),(2*Math.round((y/TILE-.5-k)/2)+k)*TILE,0)});
 far.forEach((w,k)=>{w.visible=wi>.01;w.position.set(0,(2*Math.round((y/TILE-.5-k)/2)+k)*TILE-(1-wi)*40,0)});
 floor.visible=y-BED<90;
 // fish
 pack.forEach((p,i)=>{p.x+=p.v*dt;const X=hw+9;if(Math.abs(p.x)>X){p.x=-Math.sign(p.x)*X}p.Y=y+mod(p.y-y+34,68)-34});
 const fs=o.at<5600&&!(up&&o.at<30);school.visible=fs;if(fs){fish.forEach((k,i)=>{const p=pack[k.g],s=Math.sign(p.v),w=t*5+k.p;o3.position.set(p.x+k.x+Math.sin(t*.7+k.p)*.6,Math.min(-1.2,p.Y+k.y+Math.sin(t*1.1+k.p)*.5),p.z+k.z);o3.rotation.set(0,(s>0?0:3.1416)+Math.sin(w)*.32,0);o3.scale.setScalar(.8+(i%3)*.16);o3.updateMatrix();school.setMatrixAt(i,o3.matrix)});school.instanceMatrix.needsUpdate=true}
 for(const b of beasts){const u=b.userData,X=hw+12;b.position.x+=u.v*dt;const far=Math.abs(b.position.y-y)>hh+14;if(Math.abs(b.position.x)>X||far){const ok=o.at>=u.a&&o.at<=u.b&&!up;if(Math.abs(b.position.x)>X)b.position.x=-Math.sign(b.position.x)*X;b.visible=ok;if(vel<-20){u.y=y-hh*1.35-rnd(4,14);b.position.x=rnd(-hw,hw)}else{u.y=y+rnd(-hh*.85,hh*.5);if(far)b.position.x=-Math.sign(u.v)*X}b.position.y=u.y}
  const w=Math.sin(t*1.7+u.p);b.position.y=u.y+w*.5;if(u.k==='jelly'){const s=1+Math.sin(t*2.6+u.p)*.13;b.scale.set(1/s,s,1/s);u.y+=dt*.25}else{b.rotation.y=(u.v>0?0:3.1416)+Math.sin(t*2.2+u.p)*.12;b.rotation.z=w*.07;if(u.k==='squid')b.rotation.z=(u.v>0?-1:1)*1.2}}
 // streaks grow with speed
 const len=cl(Math.abs(vel)*.03,.05,4.5);lines.visible=!up;lines.material.opacity=up?0:.14+sp0*.2;for(let i=0;i<SN;i++){const s=sp[i],Y=y+mod(s[1]-y,60)-30,X=s[0]*(hw+3),j=i*6;sA[j]=sA[j+3]=X;sA[j+1]=Y;sA[j+4]=Y+len*s[3];sA[j+2]=sA[j+5]=s[2]}sG.attributes.position.needsUpdate=true;
 bubs.visible=!up;for(let i=0;i<BN;i++){const b=bb[i];b.y+=b.v*dt;const Y=y+mod(b.y-y,60)-30;o3.position.set(b.x*(hw+2)+Math.sin(t*2+b.p)*.3,Math.min(Y,-.4),b.z);o3.rotation.set(0,0,0);o3.scale.setScalar(b.s*(1+sp0*.8));o3.updateMatrix();bubs.setMatrixAt(i,o3.matrix)}bubs.instanceMatrix.needsUpdate=true;
 // propeller wash while moving fast
 if(c&&sp0>.12&&o.show&&Math.random()<dt*50){v3.set(-2.6,0,0).applyEuler(sub.rotation).applyEuler(rigS.rotation).add(rigS.position);burst(v3,['#dff6ff','#8fd6f2'],2,2.4,0,.24)}
 let any=false;for(let i=0;i<QN;i++){const k=q[i];if(k.l<=0)continue;any=true;k.l-=dt;k.v.y-=k.g*dt;k.v.multiplyScalar(1-dt*1.4);k.p.addScaledVector(k.v,dt);if(k.l<=0){o3.position.set(0,9999,0);o3.scale.setScalar(.001)}else{o3.position.copy(k.p);o3.scale.setScalar(k.s*k.l/k.d);o3.rotation.set(k.l*5,k.l*4,0)}o3.updateMatrix();bits.setMatrixAt(i,o3.matrix)}if(any)bits.instanceMatrix.needsUpdate=true;
 rings.forEach(r=>{const u=r.userData;r.visible=u.l>0;if(!r.visible)return;u.l-=dt;const p=1-u.l/u.d;r.position.copy(rigS.position);r.quaternion.copy(cam.quaternion);r.scale.setScalar(1.5+Math.sqrt(cl(p))*12);r.material.opacity=cl(1-p)*.26});
 if(kt>=0){kt+=dt/2.8;krill.visible=kt<1;const k=kt*2-1;krill.position.set(k*(hw+7),y-hh*.25+Math.sin(kt*9)*1.2+kt*3,5-kt*10);krill.rotation.set(Math.sin(kt*14)*.2,.25,.25+Math.sin(kt*22)*.12);krill.scale.setScalar(Math.min(.9,hw*.16));kl.intensity=6*Math.sin(cl(kt)*3.14);if(Math.random()<dt*40)burst(krill.position,['#ffd166','#fff2b8'],2,3,0,.24);if(kt>=1)kt=-1}
 // pufferfish, placed over the empty box the page leaves for it
 puff.visible=!!o.puff;if(o.puff){const p=o.puff;v3.set((p.x-o.sx)/ppu,-(p.y-o.sy)/ppu,0).applyAxisAngle(new T.Vector3(0,1,0),yaw);puff.position.set(v3.x,y+v3.y,v3.z);puff.scale.setScalar(p.r/ppu*(1+c*Math.sin(t*(4+p.k*16))*.03*(1+p.k)));puff.rotation.set(c*Math.sin(t*1.3)*.16,yaw+c*(Math.sin(t*.9)*.45+Math.sin(t*46)*.07*p.k),c*Math.sin(t*41)*.07*p.k)}
 R.setRenderTarget(rt);R.clear();R.render(scene,cam);R.setRenderTarget(null);R.render(ps,pc);
}
return {frame,size,el:cv,icon,FR,
 hit(tier){const col=['#a5b7d6','#ff9f43','#4de3ff','#ff7070','#b49aff','#ffd166'][tier];ring(col);burst(rigS.position,[col,'#cfe9f7'],8+tier*4,5+tier*1.4,0,.26);if(tier===5)kt=0},
 bad(){burst(rigS.position,['#ff5252','#7a93bd'],8,5)},
 splash(){v3.set(0,.3,0);burst(v3,['#fff','#d9f6ff','#7fd6f2'],60,15,16,.55)},
 pop(){burst(puff.position,['#ffb938','#fff1d0','#c9791a','#ff5252'],70,16,5,.6);ring('#ffd166')}};
})();
