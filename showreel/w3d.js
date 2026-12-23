import * as THREE from 'three';
import {W,H,cl,p,lerp,E,rng,cv,F,T,fit} from './lib.js';
import * as A from './art.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
export const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
R.setPixelRatio(1);R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1;
const pm=new THREE.PMREMGenerator(R);
function env(panels,amb){const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.MeshBasicMaterial({color:new THREE.Color(amb,amb,amb),side:THREE.BackSide})));for(const[x,y,z,w,h,i,c]of panels){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c||'#fff').multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}return pm.fromScene(s,.02).texture}
const ENV=env([[0,9,2,8,6,7],[-8,3,4,3,9,6],[8,2,3,2,9,4],[0,1,10,6,2,1.4]],.55);
const DARK=env([[-7,2,-3,.7,11,16],[7,3,-3,.8,11,14],[0,9,-2,5,.8,5],[3,1,8,.35,7,1.6]],.002);
export const tex=(c,o={})=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;Object.assign(t,o);return t};
const phy=o=>new THREE.MeshPhysicalMaterial(o);
export const cam=new THREE.PerspectiveCamera(30,W/H,.05,100);
export function look(pos,tgt,fov=30,roll=0){cam.fov=fov;cam.position.set(...pos);cam.up.set(Math.sin(roll),Math.cos(roll),0);cam.lookAt(...tgt);cam.updateProjectionMatrix()}
function world(e=ENV,ei=.55,key=2.4,kp=[-3.5,6,5],sh=.34){const s=new THREE.Scene();s.environment=e;s.environmentIntensity=ei;if(key){const l=new THREE.DirectionalLight('#fff6e8',key);l.position.set(...kp);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.radius=5;l.shadow.bias=-.0006;l.shadow.normalBias=.02;const c=l.shadow.camera;c.left=c.bottom=-4;c.right=c.top=4;c.near=.5;c.far=20;s.add(l);s.key=l;const f=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.ShadowMaterial({opacity:sh}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;s.add(f);s.floor=f}return s}
export function draw(g,s,a=1){R.render(s,cam);g.globalAlpha=a;g.drawImage(R.domElement,0,0,W,H);g.globalAlpha=1}
const add=(par,geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;par.add(m);return m};
// ---- упаковка
const noise=(x,y)=>Math.sin(x*3.1+Math.sin(y*4.3)*1.7)*.5+Math.sin(x*7.7-y*5.1+Math.sin(y*9))*.3+Math.sin(x*13.3+y*17.1+Math.sin(x*6))*.16;
function sheet(w,h,D,kind,sd,sgn){const nx=90,ny=130,pos=[],uv=[],id=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,x=u*2-1;let th,wd=1,X,Y=(v-.5)*h;
  if(kind=='pillow'){const s=cl((v-.045)/.91);th=Math.pow(Math.sin(s*Math.PI),.62);wd=1-.055*th;if(v<.045||v>.955)th=0}
  else{const s=cl((v-0)/.93);th=(1-Math.pow(s,1.7))*.98+.02;if(v>.93)th=0;wd=1-.03*th}
  const prof=Math.pow(1-Math.pow(Math.abs(x),2.3),.72);let z=D*th*prof;
  const edge=Math.exp(-cl(1-Math.abs(x))*5),end=kind=='pillow'?Math.exp(-Math.min(v,1-v)*13):Math.exp(-(1-v)*11);
  const crease=Math.sin(x*26+sd+noise(x*2,v)*3)*.022*end*(th>0?1:0)+noise(x*2.2+sd,v*4.5)*.02*th+noise(x*5+sd,v*9+sd)*.012*edge*th;
  z+=crease*(D/.32);if(th==0)z=.004+Math.sin(v*h*150)*.0035;
  X=x*w/2*wd+Math.sin(v*31+sd)*.006*edge; if(kind!='pillow'&&v<.12)Y+=-.05*(1-Math.pow(x,2))*(1-v/.12)*0;
  pos.push(X,Y,sgn*z);uv.push(sgn>0?u:1-u,v)}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;sgn>0?id.push(a,b,d,a,d,c):id.push(a,d,b,a,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();return g}
export function pack(t,w,h,D,kind='pillow',o={}){const g=new THREE.Group(),m=phy({map:t,roughness:o.r??.32,metalness:o.m??.12,clearcoat:o.cc??.3,clearcoatRoughness:.25,side:THREE.DoubleSide});g.mat=m;add(g,sheet(w,h,D,kind,o.sd||1,1),m);add(g,sheet(w,h,D,kind,(o.sd||1)+4,-1),m);return g}
// ---- еда
function tube(pts,r,seg=60,rs=7,closed=false){return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),seg,r,rs,closed)}
const MP=phy({color:'#e39a30',roughness:.42,clearcoat:.35,clearcoatRoughness:.35,sheen:.3,sheenColor:new THREE.Color('#ffd58a')});
const MP2=phy({color:'#ecae48',roughness:.45,clearcoat:.3,clearcoatRoughness:.4});
const MT=phy({color:'#d3130c',roughness:.16,clearcoat:1,clearcoatRoughness:.06}),MG=phy({color:'#2f7d22',roughness:.5,clearcoat:.3,side:THREE.DoubleSide});
export function tomato(r=1){const g=new THREE.Group(),s=new THREE.SphereGeometry(r,48,36),q=s.attributes.position;for(let i=0;i<q.count;i++){const v=V().fromBufferAttribute(q,i),a=Math.atan2(v.z,v.x),k=1+.018*Math.cos(a*5)*cl(v.y/r+.3),d=Math.hypot(v.x,v.z)/r;v.multiplyScalar(k);v.y*=.86;if(v.y>0)v.y-=.16*r*Math.exp(-d*d*9);q.setXYZ(i,v.x,v.y,v.z)}s.computeVertexNormals();add(g,s,MT);
 for(let i=0;i<6;i++){const a=i/6*TAU+.2,c=[];for(let k=0;k<=5;k++){const e=k/5;c.push(V(Math.cos(a+e*.2)*e*r*.62,r*(.74+.13*Math.sin(e*2.4)-(e>.7?(e-.7)*.2:0)),Math.sin(a+e*.2)*e*r*.62))}const t=tube(c,r*.05,14,5);add(g,t,MG)}add(g,tube([V(0,r*.7,0),V(.02*r,r*.95,0),V(.14*r,r*1.15,.05*r)],r*.055,10,6),MG);return g}
function leafGeo(L,Wd,bend,ruf=0,sd=0){const nx=16,ny=56,pos=[],id=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const v=j/ny,x=i/nx*2-1,w=Wd*Math.pow(Math.sin(Math.PI*Math.pow(v,.75)),.8)+.004,e=Math.abs(x);pos.push(x*w,v*L,bend*L*v*v-.0+.16*w*(1-e*e)*-1+Math.sin(v*24+x*2)*.02*L*(1-e)*.5+ruf*Math.sin(v*24+sd+x*3)*e*e*Wd*.6)}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;id.push(a,a+1,a+nx+2,a,a+nx+2,a+nx+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(id);g.computeVertexNormals();return g}
const ML=phy({color:'#2c8a1f',roughness:.38,clearcoat:.5,clearcoatRoughness:.3,side:THREE.DoubleSide}),MLet=phy({color:'#5fae1a',roughness:.45,clearcoat:.4,side:THREE.DoubleSide}),MLd=phy({color:'#2f8214',roughness:.45,clearcoat:.4,side:THREE.DoubleSide});
export function basil(n=5,L=.6){const g=new THREE.Group();for(let i=0;i<n;i++){const m=add(g,leafGeo(L*(1-.1*(i%3)),L*.3,.35),ML);m.rotation.order='YXZ';m.rotation.y=i/n*TAU;m.rotation.x=.75+.25*(i%2)}return g}
export function lettuce(sd=1,n=3){const g=new THREE.Group();for(let i=0;i<n;i++){const m=add(g,leafGeo(1,.5-.05*i,.3+.1*i,.42,sd*3+i*2),i%2?MLd:MLet);m.position.z=i*.05;m.rotation.z=(i-1)*.35}return g}
export function chili(col,L=1){const g=new THREE.Group(),c=new THREE.CatmullRomCurve3([V(0,0,0),V(.1*L,.35*L,0),V(.08*L,.7*L,.05),V(-.12*L,1.05*L,.1)]),t=new THREE.TubeGeometry(c,50,.13*L,20),q=t.attributes.position,n=21;for(let i=0;i<=50;i++){const k=i/50,ce=c.getPointAt(k),s=Math.pow(1-k,.55)*(1-Math.exp(-k*30-.6))+.02;for(let j=0;j<n;j++){const x=i*n+j,v=V().fromBufferAttribute(q,x).sub(ce).multiplyScalar(s).add(ce);q.setXYZ(x,v.x,v.y,v.z)}}t.computeVertexNormals();add(g,t,phy({color:col,roughness:.18,clearcoat:1,clearcoatRoughness:.08}));add(g,new THREE.SphereGeometry(.105*L,16,10),MG,0,.01,0);add(g,tube([V(0,0,0),V(-.02*L,-.14*L,0),V(-.1*L,-.26*L,0)],.03*L,10,7),MG);return g}
const cucT=tex(cv(256,256,(g)=>{g.fillStyle='#2d7a1e';g.fillRect(0,0,256,256);g.fillStyle='#d9f2a0';g.beginPath();g.arc(128,128,116,0,TAU);g.fill();g.fillStyle='#b9e26c';g.beginPath();g.arc(128,128,74,0,TAU);g.fill();g.fillStyle='#f3f8cf';for(let i=0;i<18;i++){g.save();g.translate(128,128);g.rotate(i/18*TAU);g.beginPath();g.ellipse(0,-52,5,14,0,0,TAU);g.fill();g.restore()}}));
export const slice=(r=.3)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,r*.18,40),[phy({color:'#1f6b16',roughness:.3,clearcoat:.7}),phy({map:cucT,roughness:.22,clearcoat:.8}),phy({map:cucT,roughness:.22,clearcoat:.8})]);m.castShadow=m.receiveShadow=true;const g=new THREE.Group();g.add(m);return g};
function spaghettiTower(){const g=new THREE.Group(),r=rng(12);const env=y=>y<.35?1.12-y*.5:y<1.9?lerp(.93,.34,(y-.35)/1.55):lerp(.34,.22,cl((y-1.9)/.7));
 for(let i=0;i<150;i++){const y0=Math.pow(r(),1.25)*2.15,a0=r()*TAU,tw=(r()>.5?1:-1)*(1.5+r()*3.4),L=.12+r()*.55,k=.72+r()*.33,c=[],fr=r()*9;for(let j=0;j<=11;j++){const e=j/11,y=cl(y0+(e-.5)*L+Math.sin(e*7+fr)*.09,.05,2.6),R0=env(y)*k*(1+.12*Math.sin(e*9+fr)),a=a0+tw*e;c.push(V(Math.cos(a)*R0,y,Math.sin(a)*R0))}add(g,tube(c,.031,64,7),i%3?MP:MP2)}
 for(let i=0;i<26;i++){const a=r()*TAU,c=[];for(let j=0;j<=8;j++){const e=j/8;c.push(V(Math.cos(a+e*2.4)*(.2+.05*Math.sin(e*8+i)),1.9+e*.9+.05*Math.sin(i),Math.sin(a+e*2.4)*(.2+.05*Math.cos(e*8+i))))}add(g,tube(c,.031,40,7),MP)}
 for(let i=0;i<18;i++){const a=r()*TAU,c=[];for(let j=0;j<=8;j++){const e=j/8;c.push(V(Math.cos(a+e*3)*(1.15+.22*Math.sin(e*4+i)),.08+.06*Math.sin(e*9+i)+.04*(i%3),Math.sin(a+e*3)*(1.15+.22*Math.sin(e*4+i))))}add(g,tube(c,.031,60,7),MP2)}return g}
const fork=()=>{const g=new THREE.Group(),m=phy({color:'#d3101a',roughness:.18,clearcoat:1,metalness:.1});for(let i=0;i<4;i++)add(g,tube([V((i-1.5)*.075,.5,.02),V((i-1.5)*.075,.25,.05),V((i-1.5)*.07,.02,0)],.021,14,8),m);const s=new THREE.Shape();s.moveTo(-.14,.04);s.lineTo(.14,.04);s.quadraticCurveTo(.13,-.22,.04,-.26);s.lineTo(-.04,-.26);s.quadraticCurveTo(-.13,-.22,-.14,.04);const e=new THREE.ExtrudeGeometry(s,{depth:.03,bevelSize:.012,bevelThickness:.012,bevelSegments:3});add(g,e,m,0,0,-.015);add(g,new THREE.CapsuleGeometry(.036,1.7,6,14),m,0,-1.1,0);return g};
const penneG=(()=>{const g=new THREE.CylinderGeometry(.13,.13,.95,28,12,true),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),a=Math.atan2(z,x),k=1+.045*Math.cos(a*14);q.setXYZ(i,x*k,y+(y>0?x:x)*.75*Math.abs(y)*2,z*k)}g.computeVertexNormals();return g})();
const MPen=phy({color:'#eab050',roughness:.45,clearcoat:.25,side:THREE.DoubleSide});
export const penne=()=>{const g=new THREE.Group();add(g,penneG,MPen);return g};
const snap=(s)=>{R.setClearColor(0,0);R.render(s,cam);return cv(W,H,g=>g.drawImage(R.domElement,0,0))};
export const on=(img,f)=>cv(W,H,(g)=>{f(g);g.drawImage(img,0,0)});
export const w={};
// ===== 1 ПАСТА
export function initPasta(){const s=world(ENV,.62,2.7,[-3.5,6.5,5],.42);const plate=new THREE.Group();const pr=[[0,0],[.75,0],[.8,.05],[1.35,.14],[1.62,.24],[1.6,.28],[1.3,.19],[.8,.1],[0,.1]].map(a=>new THREE.Vector2(...a));add(plate,new THREE.LatheGeometry(pr,90),phy({color:'#c20d17',roughness:.15,clearcoat:1,side:THREE.DoubleSide}));s.add(plate);const t=spaghettiTower();t.position.y=.12;s.add(t);
 const put=(o,x,y,z,k=1,rx=0,rz=0,ry=0)=>{o.position.set(x,y,z);o.scale.setScalar(k);o.rotation.set(rx,ry,rz);s.add(o);return o};
 put(tomato(.3),-.78,.52,.86,1,.3,.3);put(tomato(.27),-.3,.42,1.12,1,.5,-.3,1);put(tomato(.24),.78,1.0,.52,1,.4,-.5);put(tomato(.2),-.5,1.55,.38,1,.4,.5);put(tomato(.28),2.0,.24,.75,1,.1,.2);put(tomato(.22),-1.95,.19,1.0,1,.1,-.4);
 put(basil(5,.5),.35,.62,1.02,1,.9);put(basil(5,.42),0,2.93,.05,1,.25);put(basil(4,.36),-.72,1.12,.62,1,.9,.4);put(basil(4,.45),1.35,.2,.95,1,.2);
 const f1=put(fork(),1.05,2.35,.35,1.15,0,2.25),f2=put(fork(),-1.05,2.2,.35,1.15,0,-2.2);
 // намотанная нить к вилке
 for(const d of[-1,1])for(let i=0;i<4;i++)add(s,tube([V(d*.14,2.62+i*.05,.12),V(d*.42,2.3-i*.07,.24+i*.03),V(d*.72,2.16-i*.05,.36),V(d*.96,2.22-i*.03,.4)],.03,24,7),MP);
 const towel=cv(640,900,(g,W0,H0)=>{A.crumple(g,W0,H0);A.mark(g,320,250,.8);T(g,'СНАЧАЛА ПОЕШЬ,',320,520,64,'osw','#1b2a55');T(g,'ПОТОМ ПОГОВОРИМ',320,600,64,'osw','#1b2a55');g.strokeStyle='#1b2a55';g.lineWidth=6;g.strokeRect(30,30,580,840)});
 const tm=add(s,new THREE.PlaneGeometry(1.5,2.1),phy({map:tex(towel),roughness:.8}),0,.012,2.95);tm.rotation.x=-Math.PI/2;
 w.pasta=s;s.fk=[f1,f2];
 // макро для «окна» пачки
 look([0,1.0,3.1],[0,.95,0],26);const macro=snap(s);
 const pile=world(ENV,.6,2.6,[-3,6,4],.4);const r=rng(5);for(let i=0;i<230;i++){const o=penne();o.position.set((r()-.5)*4.4,.1+r()*.55,(r()-.5)*7);o.rotation.set((r()-.5)*.7,r()*TAU,Math.PI/2+(r()-.5)*.6);pile.add(o)}look([0,7,0.01],[0,0,0],36);const pen=snap(pile);
 const red=c=>cv(W,H,g=>{g.fillStyle='#8a4a12';g.fillRect(0,0,W,H);g.drawImage(c,0,0)});
 const straight=cv(1024,1500,(g,a,b)=>{for(let x=0;x<a;x+=13){const v=170+Math.sin(x*7.3)*26;const q=g.createLinearGradient(x,0,x+13,0);q.addColorStop(0,`rgb(${v-60},${v*.6-40},30)`);q.addColorStop(.45,`rgb(${v+62},${v*.78+38},96)`);q.addColorStop(1,`rgb(${v-70},${v*.5-40},20)`);g.fillStyle=q;g.fillRect(x,0,13,b)}});
 const L1=A.pastaLabel(straight,'СПАГЕТТИ','ДЛИННЫЕ РАЗГОВОРЫ'),L2=A.pastaLabel(red(pen),'ПЕННЕ','КОРОТКО И ПО ДЕЛУ');
 const P=world(ENV,.6,2.4,[-3,7,3],.5);const a=pack(tex(L1),1.5,2.5,.3,'pillow',{sd:1}),b=pack(tex(L2),1.7,2.5,.42,'pillow',{sd:3});const flat=(o,x,z,ry,y=.25)=>{o.rotation.set(-Math.PI/2,0,ry);o.position.set(x,y,z);P.add(o)};
 const solid=c=>g=>{const q=g.createLinearGradient(0,0,W,H);q.addColorStop(0,'#d81c26');q.addColorStop(1,'#a80b14');g.fillStyle=c||q;g.fillRect(0,0,W,H)};
 const ex=[];const extra=(o,x,y,z,k=1)=>{o.position.set(x,y,z);o.scale.setScalar(k);P.add(o);ex.push(o);return o};const clr=()=>{ex.splice(0).forEach(o=>P.remove(o));P.remove(a);P.remove(b)};const st={};
 flat(a,0,0,0);extra(tomato(.35),1.05,.3,.8);extra(basil(5,.6),-1.0,.05,1.0);extra(tomato(.3),-1.1,.25,-.9);look([0,5.2,.02],[0,0,0],26);st.packA=on(snap(P),solid());clr();
 flat(b,0,0,-.12,.3);const r2=rng(8);for(let i=0;i<34;i++){const o=extra(penne(),(r2()-.5)*3.6,.12,(r2()-.5)*4.4);o.rotation.set(0,r2()*TAU,Math.PI/2)}look([0,5.4,.02],[0,0,0],27);st.packB=on(snap(P),solid('#efe9dd'));clr();
 flat(a,-.35,.1,.55,.25);flat(b,.95,.9,.55,.35);extra(basil(6,.8),1.0,.05,-1.1);look([.1,5.2,.24],[.1,0,.2],25);st.packs=on(snap(P),solid());clr();
 for(let i=0;i<3;i++){const o=extra(penne(),-.45+i*.45,.14,.05*i);o.rotation.set(0,.5,Math.PI/2)}const bl=extra(basil(7,.8),0,.02,.1);const o2=extra(penne(),.05,.36,.0);o2.rotation.set(0,.9,Math.PI/2);look([0,3.6,.02],[0,0,0],30);st.bas=on(snap(P),g=>A.crumple(g,W,H));clr();
 st.pile=red(pen);
 look([.35,.95,2.6],[-.35,.62,.6],30);st.macro=on(snap(s),solid());
 st.logo=cv(W,H,g=>{A.crumple(g,W,H);A.mark(g,W/2,H/2,1.35)});
 st.engr=cv(W,H,g=>{A.crumple(g,W,H);g.save();g.translate(60,560);A.engraving(g,960,820,'#33508e');g.restore()});
 st.txt1=cv(W,H,g=>{solid()(g);fit(g,'МАМА',70,560,940,360,'dela','#fff');fit(g,'МИЯ!',70,970,940,360,'dela','#ffcf5c')});
 st.txt2=cv(W,H,g=>{solid('#1b2a55')(g);fit(g,'ПУТЬ К СЕРДЦУ',90,640,900,120,'osw','#f2efe9');fit(g,'ЛЕЖИТ',90,800,900,220,'osw','#f2efe9');fit(g,'ЧЕРЕЗ ПЕННЕ',90,1060,900,190,'osw','#e8b85a')});
 w.st=st}
// ===== 2 КОРОБКА
export function initBox(){const s=world(ENV,.75,2.3,[-3,6,6],.26);const g=new THREE.Group();s.add(g);const a=tex(A.boxArt(0)),b=tex(A.boxArt(1)),m=t=>phy({map:t,roughness:.6,clearcoat:.15,side:THREE.DoubleSide}),pl=phy({color:'#f6a9c3',roughness:.7,side:THREE.DoubleSide});const w0=2.4,h=1.9,d=1.62,th=.035;
 const panel=(pts,W0,H0,mt)=>{const sh=new THREE.Shape();pts.forEach((q,i)=>i?sh.lineTo(...q):sh.moveTo(...q));const e=new THREE.ExtrudeGeometry(sh,{depth:th,bevelEnabled:false});const u=e.attributes.uv,q=e.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,q.getX(i)/W0+.5,q.getY(i)/H0);return new THREE.Mesh(e,[mt,pl])};
 const pu=(o,x,y,z,ry)=>{o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;g.add(o)};
 const fr=[[-w0/2,0],[w0/2,0],[w0/2,h*.8],[-w0/2,h*.8]];pu(panel(fr,w0,h*.8,m(a)),0,0,d/2,0);pu(panel(fr,w0,h*.8,m(a)),0,0,-d/2,Math.PI);
 const sd=[[-d/2,0],[d/2,0],[d/2,h*.8],[.2,h*1.12],[-.2,h*1.12],[-d/2,h*.8]];const sb=m(b);const side=()=>{const o=panel(sd,d,h*.95,sb);return o};pu(side(),w0/2,0,0,Math.PI/2);pu(side(),-w0/2,0,0,-Math.PI/2);
 const hs=new THREE.Shape();hs.moveTo(-w0/2+.03,0);hs.lineTo(w0/2-.03,0);hs.lineTo(w0/2-.03,h*1.1);hs.lineTo(.92,h*1.18);hs.lineTo(.92,h*1.5);hs.quadraticCurveTo(.92,h*1.68,.6,h*1.68);hs.lineTo(-.6,h*1.68);hs.quadraticCurveTo(-.92,h*1.68,-.92,h*1.5);hs.lineTo(-.92,h*1.18);hs.lineTo(-w0/2+.03,h*1.1);const ho=new THREE.Path();ho.absellipse(-.42,h*1.46,.13,.13,Math.PI/2,Math.PI*1.5);ho.absellipse(.42,h*1.46,.13,.13,-Math.PI/2,Math.PI/2);hs.holes.push(ho);const hm=new THREE.Mesh(new THREE.ExtrudeGeometry(hs,{depth:.05,bevelEnabled:false,curveSegments:24}),phy({color:'#ffc2d6',roughness:.6}));pu(hm,0,0,-.025,0);
 const nm=cv(512,160,q=>fit(q,'ДЮШЕС',10,20,492,120,'dela','#e3324f'));for(const z of[1,-1]){const o=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.4),new THREE.MeshStandardMaterial({map:tex(nm),transparent:true,roughness:.6}));o.position.set(0,h*1.27,z*.03);if(z<0)o.rotation.y=Math.PI;g.add(o)}
 const bp=[[0,0],[.3,0],[.33,.04],[.33,1.35],[.3,1.55],[.15,1.95],[.13,2.3],[.16,2.32],[.16,2.4],[0,2.4]].map(q=>new THREE.Vector2(...q)),bg=new THREE.LatheGeometry(bp,40),gl=phy({color:'#3f8f2b',roughness:.06,clearcoat:1,transparent:true,opacity:.9}),cap=phy({color:'#ffd23e',roughness:.25,metalness:.5,clearcoat:1});for(const x of[-.76,0,.76])for(const z of[-.4,.4]){add(g,bg,gl,x,.05,z);add(g,new THREE.CylinderGeometry(.17,.19,.13,21),cap,x,2.47,z)}g.children.filter(o=>o.material===gl||o.material===cap).forEach(o=>{o.scale.y=.82;o.position.y*=.82})
 w.box=s;s.g=g}
// ===== 3 КОФЕ
export function initCof(){const s=world(ENV,.62,2.5,[-3.5,6,5],.3);const bl=phy({color:'#1430d6',roughness:.28,clearcoat:.8});const st=new THREE.Group();s.add(st);const seat=add(st,new THREE.CylinderGeometry(1.25,1.25,.1,72),bl,0,1.95,0);add(st,new THREE.TorusGeometry(1.25,.05,14,90),bl,0,1.95,0).rotation.x=Math.PI/2;
 for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])add(st,tube([V(x*.62,1.93,z*.62),V(x*.72,1.7,z*.72),V(x*.98,.03,z*.98)],.055,30,12),bl);
 add(st,tube([V(-.85,1.95,-.8),V(-.98,2.9,-1.0),V(-1.02,3.9,-1.15)],.05,20,12),bl);add(st,tube([V(.85,1.95,-.8),V(.98,2.9,-1.0),V(1.02,3.9,-1.15)],.05,20,12),bl);
 const bk=add(st,new THREE.CylinderGeometry(2.2,2.2,.75,50,1,true,-.5,1.0),phy({color:'#1430d6',roughness:.28,clearcoat:.8,side:THREE.DoubleSide}),0,3.75,-3.25);
 const pk=pack(tex(A.cofLabel()),1.12,1.42,.3,'stand',{sd:2,r:.42,m:.05,cc:.35});pk.position.set(0,2.01+.71,.05);s.add(pk);
 const c=new THREE.Group(),ct=cv(1024,512,g=>{g.fillStyle='#1a34d8';g.fillRect(0,0,1024,512);for(const x of[30,542])fit(g,'УТРО',x,170,450,170,'dela','#f4f3ef')});add(c,new THREE.CylinderGeometry(.24,.17,.55,48,1),phy({map:tex(ct),roughness:.5}),0,.275,0);add(c,new THREE.CylinderGeometry(.235,.255,.06,48),phy({color:'#f4f3ef',roughness:.35,clearcoat:.4}),0,.58,0);c.rotation.y=-Math.PI/2+.25;c.position.set(-.78,2.0,.55);s.add(c);
 // шопер
 const bagT=tex(cv(700,800,g=>{g.fillStyle='#f4f3ef';g.fillRect(0,0,700,800);fit(g,'ЕЩЁ',70,150,560,200,'dela','#1a34d8');fit(g,'ПЯТЬ',70,370,560,180,'dela','#1a34d8');fit(g,'МИНУТ',70,570,560,150,'dela','#1a34d8')}));const bg=add(st,new THREE.PlaneGeometry(1.15,1.3,20,20),phy({map:bagT,roughness:.9,side:THREE.DoubleSide}),1.42,1.3,.1);const q=bg.geometry.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,Math.sin(q.getX(i)*6+q.getY(i)*1.5)*.045);bg.geometry.computeVertexNormals();bg.rotation.y=.5;for(const d of[-.25,.25])add(st,tube([V(1.42+d*.88,1.95,.1-d*.48),V(1.25+d*.4,3.0,-.5),V(1.05,3.8,-1.1)],.022,20,8),phy({color:'#f4f3ef',roughness:.9}));
 w.cof=s;s.st=st;s.pk=pk;s.cup=c}
// ===== 4 БАНКА
export function initJar(){const s=world(ENV,.75,2.2,[-3,5,6],0);s.floor.visible=false;const g=new THREE.Group();s.add(g);const pr=[[0,0],[.86,0],[.98,.08],[1,.2],[1,1.15],[.93,1.32],[.86,1.36]].map(q=>new THREE.Vector2(...q));add(g,new THREE.LatheGeometry(pr,80),phy({color:'#b87333',roughness:.12,clearcoat:1,clearcoatRoughness:.02}));add(g,new THREE.CylinderGeometry(1.008,1.008,.8,90,1,true),phy({map:tex(A.jarLabel(),{wrapS:THREE.RepeatWrapping}),roughness:.45,clearcoat:.3}),0,.66,0);add(g,new THREE.CylinderGeometry(.95,.95,.3,90),phy({color:'#0b7a35',roughness:.25,clearcoat:.8}),0,1.5,0);const n=[];for(let i=0;i<70;i++){const a=i/70*TAU;add(g,new THREE.CylinderGeometry(.014,.014,.26,5),g.children[2].material,Math.cos(a)*.955,1.5,Math.sin(a)*.955)}
 const nut=phy({color:'#b5712f',roughness:.4,clearcoat:.5});s.nuts=[];for(let i=0;i<9;i++){const o=new THREE.Group();const e=new THREE.SphereGeometry(.24,26,20);e.scale(1,1.12,1);add(o,e,nut);add(o,new THREE.SphereGeometry(.17,20,14),phy({color:'#e2b980',roughness:.7}),0,-.13,0);s.add(o);s.nuts.push(o)}w.jar=s;s.g=g}
// ===== 5 ЧИПСЫ
export const CR=[{n:'БЕКОН',b1:'#ff8fb0',b2:'#d62a5b',m1:'#f2b04a',m2:'#c26a18',eye:'#2fb7ff',t:'#fff04a',bg:['#4fc24a','#2c8f2c'],w:'#ffe23a'},{n:'СЫР',b1:'#ffe36b',b2:'#ff9a0c',m1:'#c77dff',m2:'#7b2fc4',eye:'#ff3b5c',t:'#fff',bg:['#8a4dff','#5a1fd0'],w:'#ffe23a'},{n:'КРАБ',b1:'#7fe6ff',b2:'#0d86d8',m1:'#ff7a5c',m2:'#c9301c',eye:'#ffd21e',t:'#fff04a',bg:['#ff6a4d','#e0341a'],w:'#fff'}];
export function initCr(){const s=world(ENV,.62,2.3,[-3,5,6],0);s.floor.visible=false;s.pk=CR.map((c,i)=>{const o=pack(tex(A.crispLabel(c)),1.9,2.6,.42,'pillow',{sd:i+2,r:.25,m:.25,cc:.4});s.add(o);return o});w.cr=s}
// ===== 6 ВИНО
export function initWine(){const s=new THREE.Scene();s.background=new THREE.Color('#000');s.environment=DARK;s.environmentIntensity=1.25;const g=new THREE.Group();s.add(g);
 const out=[[0,0],[1.15,.02],[1.5,.16],[1.55,.36],[1.3,.62],[.7,.98],[.33,1.45],[.25,2.0],[.25,3.1],[.33,3.42],[.42,3.55]],pr=new THREE.SplineCurve(out.map(q=>new THREE.Vector2(...q))).getPoints(110);const gl=new THREE.MeshPhysicalMaterial({color:'#fff',roughness:.02,metalness:0,transmission:1,ior:1.32,thickness:.55,specularIntensity:1,envMapIntensity:1.5,side:THREE.FrontSide});g.add(new THREE.Mesh(new THREE.LatheGeometry(pr,120),gl));
 const wi=[[0,.07],[1.1,.09],[1.42,.2],[1.46,.36],[1.36,.5],[0,.5]].map(q=>new THREE.Vector2(...q));g.add(new THREE.Mesh(new THREE.LatheGeometry(wi,100),phy({color:'#5a0212',roughness:.08,clearcoat:1,emissive:'#3a0009',emissiveIntensity:.8,envMapIntensity:.8})));
 // стеклянная петля-ручка — асимметрия, чтобы вращение читалось
 const h=(k)=>new THREE.Mesh(tube([V(k*.27,2.75,0),V(k*1.0,2.95,.1),V(k*1.75,2.2,.15),V(k*1.95,1.2,.1),V(k*1.52,.4,0)],.052,90,14),new THREE.MeshPhysicalMaterial({color:'#dfe6ee',roughness:.03,metalness:.2,transparent:true,opacity:.42,envMapIntensity:3}));g.add(h(1),h(-1));
 const fl=new THREE.Mesh(new THREE.CircleGeometry(5,60),phy({color:'#050507',roughness:.22,metalness:.6}));fl.rotation.x=-Math.PI/2;fl.position.y=-.02;s.add(fl);
 s.txt=[0,1,2,3].map(k=>{const c=cv(1400,900,q=>{const L=['ТОНКИЙ','ВКУС','ТРАДИЦ'];L.slice(0,Math.min(3,k+1)).forEach((a,i)=>T(q,a,70,150+i*290,235,'osl','#fff',{al:'left',ls:26}));if(k==3){q.font='400 235px Oswald';q.letterSpacing='26px';const wd=q.measureText('ТРАДИЦ').width;T(q,'ИЙ',70+wd,730,235,'osl','#e8b85a',{al:'left',ls:26})}});const m=new THREE.Mesh(new THREE.PlaneGeometry(4.5,2.893),new THREE.MeshBasicMaterial({map:tex(c),transparent:false,toneMapped:false}));m.position.set(.15,1.75,-2.2);s.add(m);return m});
 w.wine=s;s.g=g}
// ===== 7 ВЗРЫВ
export function initVeg(){const s=world(ENV,.75,2.3,[-3,5,6],0);s.floor.visible=false;const pk=pack(tex(A.zhgi()),1.7,2.35,.42,'pillow',{sd:5,r:.25,m:.2,cc:.4});s.add(pk);s.pk=pk;const r=rng(77);s.it=[];const N=74;for(let i=0;i<N;i++){const k=i%9,o=k<4?lettuce(i,3):k<6?chili(['#3fae1c','#e2231a','#ffc21a','#57c41e'][i%4],.75):k<8?slice(.27):tomato(.17);const a=i*2.39996,z=k<4?-.55-r()*.7:(r()-.5)*1.7,q=(k<4?.85+r()*.55:1.1+r()*1.0);o.d=V(Math.cos(a)*q,Math.sin(a)*q*1.22,z);o.r0=V(r()*6,r()*6,r()*6);if(k<4){o.r0.set((r()-.5)*.9,(r()-.5)*.9,a-Math.PI/2)}o.k=k<4?.62+r()*.38:.7+r()*.55;o.sp=r();o.lf=k<4;s.add(o);s.it.push(o)}w.veg=s}
// ===== 8 ТЕЛЕФОН
export function initPh(){const s=world(ENV,.7,2,[-3,5,6],0);s.floor.visible=false;const g=new THREE.Group();s.add(g);const rs=(a,b,r)=>{const q=new THREE.Shape(),x=-a/2,y=-b/2;q.moveTo(x+r,y);q.lineTo(x+a-r,y);q.quadraticCurveTo(x+a,y,x+a,y+r);q.lineTo(x+a,y+b-r);q.quadraticCurveTo(x+a,y+b,x+a-r,y+b);q.lineTo(x+r,y+b);q.quadraticCurveTo(x,y+b,x,y+b-r);q.lineTo(x,y+r);q.quadraticCurveTo(x,y,x+r,y);return q};
 add(g,new THREE.ExtrudeGeometry(rs(1.5,3.16,.24),{depth:.12,bevelSize:.03,bevelThickness:.03,bevelSegments:5,curveSegments:20}),phy({color:'#c79a4b',metalness:.9,roughness:.25}),0,0,-.15);
 const bz=new THREE.Mesh(new THREE.ShapeGeometry(rs(1.5,3.16,.24),20),phy({color:'#060606',roughness:.1}));bz.position.z=.003;g.add(bz);
 const sg=new THREE.ShapeGeometry(rs(1.4,3.04,.2),20),u=sg.attributes.uv,q=sg.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,q.getX(i)/1.4+.5,q.getY(i)/3.04+.5);const scr=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({toneMapped:false}));scr.position.z=.006;g.add(scr);const isl=new THREE.Mesh(new THREE.CapsuleGeometry(.05,.26,6,14),new THREE.MeshBasicMaterial({color:'#000'}));isl.rotation.z=Math.PI/2;isl.position.set(0,1.41,.0);isl.scale.z=.1;isl.position.z=.012;g.add(isl);w.ph=s;s.g=g;s.scr=scr}

/*EXPORTS2*/export {add,phy,world,tube,ENV,DARK,V,env};
