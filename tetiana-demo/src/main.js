import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import c0 from '../tex/c0.webp';import c1 from '../tex/c1.webp';import c2 from '../tex/c2.webp';import c3 from '../tex/c3.webp';import c4 from '../tex/c4.webp';import c5 from '../tex/c5.webp';
import cb from '../tex/back.webp';import witchT from '../tex/witch.webp';import catT from '../tex/cat.webp';
const CARDS=[c0,c1,c2,c3,c4,c5];
const Q=new URLSearchParams(location.search),HOLD=Q.has('t');let FT=HOLD?+Q.get('t'):null;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>a+(b-a)*rnd();
const root=document.documentElement;

/* card dialog: works without WebGL too */
const dlg=$('#pull');let last=-1,pt=0;const ALT=['А хто ти, бляха, якщо забрати всі твої обов’язки?','Задовбалась бути хорошою для всіх, крім себе?','А може, тобі вигідно нічого не змінювати?','Чому жінка повинна виправдовуватися за те, що їй добре?','Всім зручна, а сама на нулі?','Трохи притрушена. Зате справжня.'];
function pull(){let i;do{i=Math.floor(Math.random()*6)}while(i===last);last=i;clearTimeout(pt);const c=$('#pc'),face=()=>{$('#pf').src=CARDS[i];$('#pf').alt=ALT[i]};$('#pb').src=cb;const was=dlg.open;c.classList.remove('on');
if(!was){face();dlg.showModal();pt=setTimeout(()=>c.classList.add('on'),RM?0:450)}else if(RM){face();c.classList.add('on')}else pt=setTimeout(()=>{face();pt=setTimeout(()=>c.classList.add('on'),250)},650)}
if(Date.now()>Date.parse('2026-12-27T18:00:00+01:00'))$('#ev').hidden=true;
$$('[data-pull]').forEach(b=>b.addEventListener('click',pull));
$('#pclose').addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

function boot(){
const cv=$('#gl');const mob=Math.min(innerWidth,innerHeight)<600||matchMedia('(pointer:coarse)').matches;
const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
let dpr=Math.min(devicePixelRatio||1,mob?1.5:1.75);if(Q.has('dpr'))dpr=+Q.get('dpr');
const S=new THREE.Scene(),FOG=new THREE.Color(0x150a33);S.fog=new THREE.FogExp2(FOG,.021);
const C=new THREE.PerspectiveCamera(50,1,.08,900);
const U={t:{value:0}};
const NOISE=`float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const TL=new THREE.TextureLoader(),AN=Math.min(8,R.capabilities.getMaxAnisotropy());
const tex=u=>{const t=TL.load(u);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=AN;return t};

/* ---------- sky + moon ---------- */
const MD=new THREE.Vector3(0,.30,-1).normalize();
const sky=new THREE.Mesh(new THREE.SphereGeometry(700,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:U.t,m:{value:MD}},
vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 d;uniform float t;uniform vec3 m;${NOISE}
void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(vec3(.013,.006,.046),vec3(.0018,.001,.008),smoothstep(-.02,.65,y));
float g=max(dot(v,m),0.);vec2 q=v.xz/(abs(y)+.28);float cl=fbm(q*1.5+vec2(t*.012,0.));float cl2=fbm(q*3.1-vec2(t*.02,t*.006)+cl);
c+=vec3(.17,.075,.46)*pow(g,18.)*.34+vec3(.46,.32,.85)*pow(g,110.)*.30;
c+=vec3(.10,.042,.26)*smoothstep(.45,.85,cl2)*(.10+pow(g,9.)*.8)*smoothstep(-.05,.2,y);
vec2 s=vec2(atan(v.x,v.z)*90.,asin(y)*90.);vec2 id=floor(s);float r=h(id);vec2 f=fract(s)-.5-(vec2(h(id+3.),h(id+9.))-.5)*.6;
c+=vec3(.8,.75,1.)*step(.93,r)*smoothstep(.09,.0,length(f))*(.35+.65*sin(t*1.3+r*400.)*.5+.3)*smoothstep(.08,.35,y)*(1.-smoothstep(.45,.8,cl2));
gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-10;S.add(sky);
const MR=36,MOOND=300;
const moonU={t:U.t,o:{value:0},d:{value:1}};
const moon=new THREE.Mesh(new THREE.PlaneGeometry(MR*2.2,MR*2.2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:moonU,
vertexShader:`varying vec2 u;void main(){u=(uv-.5)*2.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec2 u;uniform float t,o,d;${NOISE}
float cr(vec2 p,float s){vec2 i=floor(p*s),f=fract(p*s);float m=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=vec2(x,y);vec2 r=g+.5+(vec2(h(i+g),h(i+g+7.))-.5)*.8-f;float R=.12+.3*h(i+g+3.);float d=length(r)/R;m+=smoothstep(1.,.75,d)*-.5+smoothstep(.75,.98,d)*smoothstep(1.35,1.,d)*.7;}return m;}
void main(){float r=length(u);if(r>1.01)discard;float z=sqrt(max(0.,1.-r*r));vec2 p=u/(1.+z*.55)*1.6;
float ma=smoothstep(.38,.66,fbm(p*1.7+3.));float cc=cr(p+1.7,2.9)*.055+cr(p,6.5)*.045+cr(p+4.,14.)*.03;
float b=.80-ma*.44+cc+(fbm(p*9.)-.5)*.2;vec3 c=mix(vec3(.50,.40,.82),vec3(1.,.93,.90),b)*b;
c*=mix(.55,1.05,smoothstep(0.,.75,z));c*=1.05-o*.9;gl_FragColor=vec4(c*.80*d,smoothstep(1.005,.985,r));}`}));
moon.renderOrder=-9;S.add(moon);

/* ---------- light ---------- */
S.add(new THREE.HemisphereLight(0x5a3fb0,0x05030c,.55));
const ml=new THREE.DirectionalLight(0xb9a2ff,1.5);ml.position.copy(MD).multiplyScalar(100);S.add(ml);
const TRI=new THREE.Vector3(0,4.7,-34),FIRE=new THREE.Vector3(0,.2,-94);
const pl=new THREE.PointLight(0x9b5cff,0,40,1.6);pl.position.set(0,4.7,-33);S.add(pl);
const fl=new THREE.PointLight(0xffa24a,0,34,1.5);fl.position.set(0,2.1,-94);S.add(fl);

/* ---------- ground ---------- */
const hgt=(x,z)=>Math.sin(x*.21+z*.13)*.35+Math.sin(x*.07-z*.19)*.5+Math.max(0,Math.abs(x)-7)*.09;
{const g=new THREE.PlaneGeometry(190,230,95,115);g.rotateX(-Math.PI/2);g.translate(0,0,-55);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,hgt(x,z)*(ss(3,12,Math.hypot(x,z+94)))-.1)}g.computeVertexNormals();
S.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x140d26,roughness:1})))}
{const b=new THREE.ConeGeometry(.035,1,3,1);b.translate(0,.5,0);const N=4200,m=new THREE.InstancedMesh(b,new THREE.MeshLambertMaterial({color:0x0b0716}),N),o=new THREE.Object3D();
for(let i=0;i<N;i++){const x=(rnd()<.5?-1:1)*(1+Math.pow(rnd(),1.6)*26),z=rr(-112,34);const cd=Math.hypot(x,z+94);o.position.set(x,hgt(x,z)*ss(3,12,cd)-.15,z);o.rotation.set(rr(-.45,.45),rr(0,6),rr(-.45,.45));const s=cd<7?.0:rr(.25,.95);o.scale.set(s*1.2+.2,s,s*1.2+.2);o.updateMatrix();m.setMatrixAt(i,o.matrix)}if(mob)m.count=2000;m.frustumCulled=false;S.add(m)}

/* ---------- trees ---------- */
function tree(){const parts=[];const up=new THREE.Vector3(0,1,0),q=new THREE.Quaternion();
const br=(p,d,len,rad,dep)=>{const seg=dep>3?4:dep>1?3:2;let a=p.clone(),dir=d.clone(),r=rad;for(let i=0;i<seg;i++){const nd=dir.clone().add(new THREE.Vector3(rr(-.34,.34),rr(-.14,.2),rr(-.34,.34))).normalize();const L=len/seg,r2=r*(dep>3?.86:.74);const g=new THREE.CylinderGeometry(r2,r,L*1.06,dep>3?7:dep>1?4:3,1,true);g.translate(0,L/2,0);q.setFromUnitVectors(up,nd);g.applyQuaternion(q);g.translate(a.x,a.y,a.z);g.deleteAttribute('uv');parts.push(g);a=a.clone().addScaledVector(nd,L);dir=nd;r=r2;
if(dep>0&&(i>0||dep<4)&&rnd()<.8){const s=dir.clone().add(new THREE.Vector3(rr(-1,1),rr(-.15,.55),rr(-1,1)).multiplyScalar(1.05)).normalize();br(a,s,len*rr(.42,.66),r*.62,dep-1)}}
if(dep>0)for(let k=0;k<2;k++){const s=dir.clone().add(new THREE.Vector3(rr(-.9,.9),rr(-.1,.5),rr(-.9,.9))).normalize();br(a,s,len*rr(.5,.75),r*.8,dep-1)}};
br(new THREE.Vector3(0,-.4,0),new THREE.Vector3(rr(-.12,.12),1,rr(-.12,.12)).normalize(),rr(5.5,7.5),rr(.34,.5),4);
for(let k=0;k<5;k++){const a=k/5*6.28+rr(-.3,.3);br(new THREE.Vector3(0,.35,0),new THREE.Vector3(Math.cos(a),-.32,Math.sin(a)).normalize(),1.5,.2,0)}
return mergeGeometries(parts)}
const treeM=new THREE.MeshLambertMaterial({color:0x0d0819}),spots=[];
{const pts=[];for(let k=0;k<4000&&pts.length<190;k++){const z=rr(-150,30),x=rr(-46,46);const w=z>-24?3.6:z>-46?9:z>-80?5:13;if(Math.abs(x)<w+rnd()*2.4)continue;if(Math.hypot(x,z+94)<13)continue;if(z<-104&&Math.abs(x)<13)continue;if(pts.some(p=>Math.hypot(p[0]-x,p[1]-z)<3.1))continue;pts.push([x,z])}
[[-5.2,27,1.25],[5.8,25,1.35],[-7.6,16,1.1],[4.6,9,1]].forEach(p=>pts.push(p));
const V=5,o=new THREE.Object3D(),by=Array.from({length:V},()=>[]);pts.forEach((p,i)=>{if(!mob||i<130||i>=pts.length-4)by[i%V].push(p)});
by.forEach(l=>{const m=new THREE.InstancedMesh(tree(),treeM,l.length);l.forEach((p,i)=>{o.position.set(p[0],hgt(p[0],p[1])-.2,p[1]);o.rotation.set(0,rr(0,6.28),0);const s=p[2]||rr(.75,1.45);o.scale.set(s,s*rr(.95,1.3),s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.frustumCulled=false;S.add(m)})}

/* ---------- mist ---------- */
const mists=[];{const g=new THREE.PlaneGeometry(1,1);const N=mob?9:15;for(let i=0;i<N;i++){const z=lerp(20,-120,i/(N-1)),m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{t:U.t,s:{value:rr(0,50)},o:{value:1},w:{value:0}},
vertexShader:`varying vec2 u;varying float z,wy;void main(){u=uv;wy=(modelMatrix*vec4(position,1.)).y;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}`,
fragmentShader:`varying vec2 u;varying float z,wy;uniform float t,s,o,w;${NOISE}void main(){vec2 p=vec2(u.x*5.+s+t*.05,u.y*1.7-t*.015);float f=fbm(p+fbm(p*1.6+t*.03)*.8);float a=smoothstep(.34,.86,f)*smoothstep(0.,.22,u.y)*smoothstep(1.,.25,u.y)*smoothstep(0.,.2,u.x)*smoothstep(1.,.8,u.x);
a*=smoothstep(2.,9.,z)*exp(-z*.012)*smoothstep(.0,2.2,wy);gl_FragColor=vec4(mix(vec3(.085,.042,.23),vec3(.30,.12,.045),w),a*.6*o);}`}));m.position.set(rr(-5,5),2.7,z);m.scale.set(66,8.5,1);m.renderOrder=5;S.add(m);mists.push(m)}}

/* ---------- glow points ---------- */
function pts(N,fn,col,vs,size,extra={}){const p=new Float32Array(N*3),r=new Float32Array(N*4);for(let i=0;i<N;i++){const v=fn(i);p.set(v,i*3);for(let k=0;k<4;k++)r[i*4+k]=rnd()}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('r',new THREE.BufferAttribute(r,4));
const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{t:U.t,c:{value:new THREE.Color(col)},px:PX,sz:{value:size},...extra},
vertexShader:`attribute vec4 r;uniform float t,px,sz;varying float a;varying vec4 vr;${Object.keys(extra).map(k=>`uniform float ${k};`).join('')}void main(){vr=r;vec3 p=position;a=1.;float s=1.;${vs}vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(sz*s*px/max(.4,-mv.z),px*.05);a*=smoothstep(.3,1.6,-mv.z)*exp(mv.z*.018);}`,
fragmentShader:`varying float a;varying vec4 vr;uniform vec3 c;void main(){float d=length(gl_PointCoord-.5);float g=smoothstep(.5,0.,d);gl_FragColor=vec4(c*(g*g*g*2.6),a);}`}));m.frustumCulled=false;S.add(m);return m}
const PX={value:800};
pts(mob?260:520,()=>[rr(-16,16),rr(.3,7),rr(-112,30)],0xc9a2ff,`p+=vec3(sin(t*.3*r.x+r.y*40.),sin(t*.4*r.y+r.z*30.)*.7,cos(t*.25*r.z+r.x*20.))*1.3;a=pow(.5+.5*sin(t*(.6+r.w)+r.x*60.),3.);s=.5+r.y;`,.085);
const emb=pts(mob?160:320,()=>[0,0,0],0xff9a3d,`float k=fract(t*(.09+.12*r.x)+r.y);float an=r.z*6.28+k*5.*(r.w-.5);float q=.2+k*1.7*r.w;p=vec3(cos(an)*q,.5+k*7.5,sin(an)*q)+vec3(sin(t+r.x*9.)*k*.5,0.,0.);a=smoothstep(0.,.08,k)*(1.-k)*on;s=.5+r.x;`,.075,{on:{value:0}});emb.position.copy(FIRE);

/* ---------- pendant ---------- */
const RR=2.25,DD=RR/Math.sqrt(3);
const triP=(i,s,o=new THREE.Vector3())=>{const a=Math.PI/2+i*2*Math.PI/3+Math.PI,t=a+Math.PI/2+s*Math.PI;return o.set(DD*Math.cos(a)+RR*Math.cos(t),DD*Math.sin(a)+RR*Math.sin(t),.2*Math.sin(s*Math.PI*2))};
const env=(()=>{const s=new THREE.Scene();s.background=new THREE.Color(0x08050f);const b=(c,i,x,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
b(0xffe9c0,5,0,6,2,7,1.4);b(0x8f4dff,2.6,-6,0,2,1.4,8);b(0xffc46b,3.4,6,1,3,1.2,7);b(0xffd9a0,1.6,0,-5,4,8,1);b(0xffffff,7,2,3,6,.9,.9);b(0x5a2be0,1.2,0,0,-7,8,5);
const p=new THREE.PMREMGenerator(R),t=p.fromScene(s,.03).texture;p.dispose();return t})();
const uA={value:0};let shardMesh;
{const T=mob?150:210,K=mob?9:12,W=.155,pos=[],nor=[],cen=[],rd=[],del=[];const P=new THREE.Vector3(),P2=new THREE.Vector3();
const ring=(i,j)=>{const s=j/T;triP(i,s,P);triP(i,Math.min(1,s+.002),P2);if(s>=1)triP(i,.998,P2),P2.sub(P).negate();else P2.sub(P);const tn=P2.clone().normalize(),z=new THREE.Vector3(0,0,1),nx=new THREE.Vector3().crossVectors(tn,z).normalize(),ny=new THREE.Vector3().crossVectors(nx,tn);const w=W*(.72+.4*Math.sin(Math.PI*s));return Array.from({length:K+1},(_,k)=>{const a=k/K*6.2832,n=nx.clone().multiplyScalar(Math.cos(a)).addScaledVector(ny,Math.sin(a));return[P.clone().addScaledVector(n,w),n]})};
for(let i=0;i<3;i++){const rs=[];for(let j=0;j<=T;j++)rs.push(ring(i,j));const CJ=3,CK=K/3;
for(let j=0;j<T;j+=CJ)for(let k=0;k<K;k+=CK){const c=new THREE.Vector3();let n=0;const tri=[];for(let a=j;a<Math.min(T,j+CJ);a++)for(let b=k;b<k+CK;b++){const q=[rs[a][b],rs[a+1][b],rs[a+1][b+1],rs[a][b+1]];[0,1,2,0,2,3].forEach(x=>tri.push(q[x]));q.forEach(v=>{c.add(v[0]);n++})}c.divideScalar(n);
const r=[rnd()*2-1,rnd()*2-1,rnd()*2-1,rnd()],d=cl((j/T*.6+i*.13)+rnd()*.2);tri.forEach(v=>{pos.push(...v[0].toArray());nor.push(...v[1].toArray());cen.push(c.x,c.y,c.z);rd.push(...r);del.push(d)})}}
const g=new THREE.BufferGeometry();const A=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));A('position',pos,3);A('normal',nor,3);A('aC',cen,3);A('aR',rd,4);A('aS',del,1);
const m=new THREE.MeshStandardMaterial({color:0xf0c069,metalness:1,roughness:.2,envMap:env,envMapIntensity:1.25,side:THREE.DoubleSide});
m.onBeforeCompile=s=>{s.uniforms.uA=uA;s.uniforms.t=U.t;s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec3 aC;attribute vec4 aR;attribute float aS;uniform float uA,t;
vec3 rt(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}
float kk(){float x=clamp((uA-aS*.55)/.45,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}`)
.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
float k=kk(),ik=1.-k;vec3 ax=normalize(aR.xyz+.001);float an=ik*(5.+9.*aR.w)+ik*t*(.25+.5*aR.w);objectNormal=rt(objectNormal,ax,an);`)
.replace('#include <begin_vertex>',`vec3 lo=rt(position-aC,ax,an)*(1.+ik*1.5);
vec3 sc=aC*(1.+ik*1.3)+vec3(aR.x*9.,aR.y*4.6+.4,aR.z*8.+3.)*ik;float sw=ik*(2.6+aR.w*1.6)+ik*t*.07;float cs=cos(sw),sn=sin(sw);sc.xz=mix(sc.xz,mat2(cs,-sn,sn,cs)*sc.xz,1.);sc.y+=sin(t*.6+aR.w*20.)*.25*ik;
vec3 transformed=sc+lo;`)};
shardMesh=new THREE.Mesh(g,m);shardMesh.frustumCulled=false;shardMesh.position.copy(TRI);S.add(shardMesh)}
const triPts=(()=>{const N=mob?2200:5200;const v=new THREE.Vector3();const m=pts(N,()=>{triP(Math.floor(rnd()*3),rnd(),v);return[v.x+rr(-.12,.12),v.y+rr(-.12,.12),v.z+rr(-.12,.12)]},0xc9a0ff,`float x=clamp((A-r.w*.5)/.5,0.,1.);x=x*x*(3.-2.*x);float i=1.-x;float an=i*(5.+r.x*4.)+t*.12*i;float q=1.+i*(1.5+r.y*4.);p.xy=mat2(cos(an),-sin(an),sin(an),cos(an))*p.xy*q;p.z+=i*(r.z-.35)*16.;p+=normalize(position+.01)*sin(t*1.7+r.x*50.)*.06;a=(.25+.75*i)*vis*(.4+.6*r.y);s=.6+r.z;`,.05,{A:{value:0},vis:{value:0}});m.position.copy(TRI);return m})();
const glow=(c,sh)=>new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{t:U.t,o:{value:0},c:{value:new THREE.Color(c)}},vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform float t,o;uniform vec3 c;${NOISE}void main(){float r=length(u),a=atan(u.y,u.x);${sh}}`}));
const halo=glow(0x7a3cff,`float ray=fbm(vec2(a*2.2+sin(a*3.)*.3,t*.12))*.7+fbm(vec2(a*6.,-t*.1))*.5;float g=pow(max(0.,1.-r),2.6);gl_FragColor=vec4(c*(g*(.5+ray*1.5)),o);`);halo.position.copy(TRI).add(new THREE.Vector3(0,0,-2.2));halo.scale.set(19,19,1);S.add(halo);

/* ---------- cards (camera space) ---------- */
const rig=new THREE.Group();S.add(rig);const cards=[];
{const w=1.12,h=1.92,r=.092,s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
const f=new THREE.ShapeGeometry(s,8),uv=f.attributes.uv,p=f.attributes.position;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);const b=f.clone();b.rotateY(Math.PI);
const e=new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:false,curveSegments:8});e.translate(0,0,-.009);const em=new THREE.MeshStandardMaterial({color:0xd9a94f,metalness:1,roughness:.3,envMap:env,fog:false});
const mk=t=>{const m=new THREE.MeshBasicMaterial({map:t,fog:false});m.color.setScalar(.74);return m};const bm=mk(tex(cb));
CARDS.forEach((u,i)=>{const g=new THREE.Group(),F=new THREE.Mesh(f,mk(tex(u))),B=new THREE.Mesh(b,bm);F.position.z=.0105;B.position.z=-.0105;g.add(F,B,new THREE.Mesh(e,em));g.userData.f=F;rig.add(g);cards.push(g)})}
const dust=pts(mob?160:300,()=>[rr(-4,4),rr(-3,3),rr(-9,-1)],0xd9b56e,`p.z=-1.-mod(-p.z+t*.25*(.4+r.x)-go*7.,8.);p.x+=sin(t*.3+r.y*30.)*.3;a=.8*r.z*on;s=.5+r.w;`,.03,{on:{value:0},go:{value:0}});rig.add(dust);

/* ---------- circle ---------- */
const ring=new THREE.Group();ring.position.set(0,0,-94);S.add(ring);const flames=[];
{const N=9;const prof=[[.0,2.02],[.10,2.0],[.19,1.9],[.235,1.76],[.215,1.62],[.2,1.52],[.36,1.4],[.43,1.2],[.47,.9],[.55,.5],[.66,.12],[.74,0]].map(p=>new THREE.Vector2(p[0],p[1])).reverse();
const body=(k)=>{const g=new THREE.LatheGeometry(prof,28),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=Math.atan2(z,x),f=1+.075*Math.sin(a*7+k*2)*ss(1.4,.3,y)+.04*Math.sin(a*13+k)*ss(1.2,0,y);x*=f;z*=f*.86;if(y>1.5){z+=ss(1.5,2.02,y)*-.05;if(z>0)z*=1.15}p.setXYZ(i,x,y,z)}g.computeVertexNormals();return g};
const cms=[0x3b2090,0x4a1f63,0x241640,0x5a1f4a,0x2f2470].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.8,side:2})),hatG=(()=>{const g=new THREE.LatheGeometry([[.62,0],[.6,.03],[.3,.07],[.235,.13],[.15,.45],[.07,.8],[0,1.08]].map(p=>new THREE.Vector2(...p)),24),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+Math.pow(ss(.35,1.08,y),1.5)*.3);p.setY(i,y+(y<.05?Math.sin(p.getX(i)*4.)*.035:0)-ss(.8,1.08,y)*.12)}g.computeVertexNormals();return g})(),hatM=new THREE.MeshStandardMaterial({color:0x1a0f33,roughness:.7,side:2}),bandM=new THREE.MeshStandardMaterial({color:0xd9a94f,metalness:1,roughness:.35,envMap:env}),fm=new THREE.MeshBasicMaterial({color:0x030106});
const flG=new THREE.PlaneGeometry(1,1),flM=(big)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{t:U.t,o:{value:0},s:{value:rr(0,40)}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec2 u;uniform float t,o,s;${NOISE}void main(){vec2 p=vec2(u.x*2.-1.,u.y);float w=(fbm(vec2(p.x*${big?'2.2':'1.'}+s,p.y*2.4-t*1.7))-.5)*p.y*${big?'1.5':'.5'};p.x+=w;float sh=${big?'mix(.62,.02,pow(p.y,.72))*(.8+.45*fbm(vec2(p.x*3.+s,p.y*3.-t*2.4)))':'.42*sin(3.14*pow(p.y,.62))*(1.-p.y*.6)'};float f=smoothstep(sh,sh*.15,abs(p.x))*smoothstep(0.,.07,p.y)*smoothstep(1.,.7,p.y);vec3 c=mix(vec3(1.,.16,.02),vec3(1.,.62,.18),f);c=mix(c,vec3(1.,.93,.7),pow(f,3.)*(1.-p.y));gl_FragColor=vec4(c*f*${big?'2.':'1.9'},o*f);}`});
const cw=new THREE.MeshStandardMaterial({color:0xd8c8b0,roughness:.6,emissive:0x5a2c0c,emissiveIntensity:.6});
for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI*2+Math.PI/2,g=new THREE.Group(),s=rr(.92,1.1);const b=new THREE.Mesh(body(i),cms[i%5]);const fc=new THREE.Mesh(new THREE.SphereGeometry(.15,14,12),fm);fc.scale.set(.9,1.18,.62);fc.position.set(0,1.74,.145);g.add(b,fc);if(i%2===0||i===5){const q=new THREE.Group();const bd=new THREE.Mesh(new THREE.CylinderGeometry(.222,.245,.07,20,1,true),bandM);bd.position.y=.15;q.add(new THREE.Mesh(hatG,hatM),bd);q.position.set(0,1.84,-.02);q.rotation.set(-.12,rr(0,6),rr(-.08,.08));g.add(q)}g.position.set(Math.cos(a)*5.1,-.05,Math.sin(a)*5.1);g.lookAt(ring.position.x,-.05,ring.position.z);g.scale.setScalar(s);ring.add(g);g.rotation.setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(-Math.cos(a),0,-Math.sin(a))));
const a2=i/N*Math.PI*2+Math.PI/2+.12,ch=rr(.22,.5),c=new THREE.Mesh(new THREE.CylinderGeometry(.075,.085,ch,10),cw);c.position.set(Math.cos(a2)*3.3,ch/2-.08,Math.sin(a2)*3.3);ring.add(c);const f=new THREE.Mesh(flG,flM(false));f.scale.set(.17,.38,1);f.position.set(c.position.x,ch+.09,c.position.z);ring.add(f);flames.push(f)}
const F=new THREE.Mesh(flG,flM(true));F.scale.set(2.3,3.5,1);F.position.set(0,1.75,0);ring.add(F);flames.push(F);
const st=new THREE.MeshStandardMaterial({color:0x1b1428,roughness:1});for(let i=0;i<13;i++){const a=i/13*6.283,m=new THREE.Mesh(new THREE.DodecahedronGeometry(rr(.2,.3),0),st);m.position.set(Math.cos(a)*1.05,.05,Math.sin(a)*1.05);m.rotation.set(rnd()*3,rnd()*3,0);ring.add(m)}
const lg=new THREE.MeshStandardMaterial({color:0x140b0a,roughness:1,emissive:0xff5a14,emissiveIntensity:.12});for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,1.5,7),lg);const a=i/6*3.14;m.rotation.set(Math.PI/2-.42,0,0);const h=new THREE.Group();h.add(m);h.rotation.y=a*2;m.position.set(0,.35,.3);ring.add(h)}}

/* ---------- witch + cat ---------- */
const sil=(u,c)=>new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tex(u),color:c,transparent:true,depthWrite:false,fog:false}));
const witch=sil(witchT,0x07030f);witch.renderOrder=-8;S.add(witch);
const cat=sil(catT,0x05030a);cat.position.set(2.65,.78,14.6);cat.scale.set(1.35,1.35,1);cat.renderOrder=6;S.add(cat);
const eyes=glow(0xffc65c,`vec2 q=u*vec2(1.,1.);float bl=smoothstep(.0,.05,abs(fract(t*.17)-.5));float e=smoothstep(.34,.0,length((q-vec2(-.5,0.))*vec2(1.,1.5/bl)))+smoothstep(.34,.0,length((q-vec2(.5,0.))*vec2(1.,1.5/bl)));gl_FragColor=vec4(c*e*1.6,o);`);eyes.position.set(2.65+.225*1.35,.78+.19*1.35,14.58);eyes.scale.set(.36,.17,1);S.add(eyes);
{const l=new THREE.Mesh(new THREE.CylinderGeometry(.2,.26,3.4,9),new THREE.MeshLambertMaterial({color:0x0c0717}));l.rotation.z=Math.PI/2+.05;l.position.set(3.3,.27,14.5);S.add(l)}

/* ---------- camera ---------- */
const K=[[0,0,2.9,41,0,11.5,-20,50],[.55,.1,2.7,33,0,9.5,-22,50],[1,.2,2.1,24,.2,4.2,-8,54],[1.5,-1.1,1.75,9,.6,3.1,-16,58],[2,.5,2.2,-13,0,4.2,-34,54],[2.45,3.4,3.7,-23.5,0,4.7,-34,50],[2.72,1.2,4.7,-24.6,0,4.7,-34,48],[2.9,0,4.66,-29,0,4.66,-40,52],[3.04,0,4.6,-35.4,0,4.5,-50,58],[3.2,0,4.4,-41,0,4.2,-60,52],[3.95,0,4.2,-60,0,4,-80,50],[4.15,0,9.5,-70,0,1.4,-94,48],[4.5,6.4,4.4,-82.6,-.4,1.3,-94,48],[4.85,5.6,1.9,-84.2,-.9,1.9,-96,50],[5.15,1.5,4,-80,0,9,-110,50],[5.5,0,9,-74,0,39,-174,34],[6,0,9.4,-73,0,39.4,-173,31]];
const cam=(t,o)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)],h=c[0]-b[0],x=cl((t-b[0])/h),x2=x*x,x3=x2*x;for(let k=1;k<8;k++){const m0=i?(c[k]-a[k])/(c[0]-a[0]):0,m1=d!==c?(d[k]-b[k])/(d[0]-b[0]):0;o[k]=(2*x3-3*x2+1)*b[k]+(x3-2*x2+x)*h*m0+(-2*x3+3*x2)*c[k]+(x3-x2)*h*m1}return o};

/* ---------- post ---------- */
const RT=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:Q.has('ms')?+Q.get('ms'):mob?2:4});
const comp=new EffectComposer(R,RT);comp.addPass(new RenderPass(S,C));const bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.4,.7,.85);comp.addPass(bloom);comp.addPass(new OutputPass());
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},t:U.t,fl:{value:0},bk:{value:1}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float t,fl,bk;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 d=u-.5;float r=dot(d,d);vec2 o=d*r*.012;vec3 c=vec3(texture2D(tDiffuse,u+o).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-o).b);c*=1.-smoothstep(.12,.62,r)*.72;c=mix(c,vec3(.93,.86,1.),fl);c+=(h(u*917.+fract(t))-.5)*.035;gl_FragColor=vec4(c*(1.-bk),1.);}`});comp.addPass(grade);

/* ---------- layout ---------- */
let W=1,H=1,asp=1,por=false,wide=true;let sk='';function size(){W=innerWidth;H=cv.clientHeight||innerHeight;const nk=[W,H,dpr].join();if(nk===sk){measure();return}sk=nk;asp=W/H;R.setPixelRatio(dpr);R.setSize(W,H,false);comp.setPixelRatio(dpr);comp.setSize(W,H);PX.value=H*dpr*1.1;C.aspect=asp;por=asp<.8;wide=asp>1.15;root.classList.toggle('wide',wide);measure()}
const secs=$$('.sec');let tops=[];function measure(){tops=secs.map(s=>[s.offsetTop,s.offsetHeight])}
const target=()=>{const y=scrollY,n=tops.length;if(FT!==null)return FT;for(let i=n-1;i>=0;i--)if(y>=tops[i][0]){const hh=i===n-1?Math.max(1,tops[i][1]-innerHeight):tops[i][1];return i+cl((y-tops[i][0])/hh)}return 0};
const els=$$('[data-in]').map(e=>({e,a:+e.dataset.in,b:e.dataset.out?+e.dataset.out:99,f:+(e.dataset.f||.07),v:-1}));
function dom(T){for(const o of els){const i=ss(o.a,o.a+o.f,T),q=ss(o.b-o.f,o.b,T),v=i*(1-q);if(Math.abs(v-o.v)<.002)continue;o.v=v;const s=o.e.style;s.opacity=v;s.visibility=v<.01?'hidden':'visible';if(!RM){s.transform=`translate3d(0,${((1-i)*34-q*34).toFixed(1)}px,0)`;s.filter=v>.985?'none':`blur(${((1-v)*9).toFixed(1)}px)`}}
$('#bar').style.transform=`scaleX(${cl(T/6)})`}

/* ---------- loop ---------- */
const FL=mob?1:.8;let T=0,time=FT!==null?12:0,prev=performance.now(),born=prev,mx=0,my=0,sx=0,sy=0,slow=0,fr=0,rung=false;const k=new Array(8).fill(0),v3=new THREE.Vector3(),ax=new THREE.Vector3();
if(!mob&&!RM)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
function frame(now){const dt=Math.min(.05,(now-prev)/1000);
if(FT===null&&now-born>3000&&dpr>FL){fr++;if(now-prev>42)slow++;if(fr>=60){if(slow>38){dpr=Math.max(FL,dpr*.8);size()}fr=slow=0}}
prev=now;if(!RM)time+=dt;U.t.value=time;const tg=target();T=FT!==null||RM?tg:Math.abs(tg-T)>1.6?tg:THREE.MathUtils.damp(T,tg,4.6,dt);
sx+=(mx-sx)*Math.min(1,dt*3);sy+=(my-sy)*Math.min(1,dt*3);cam(T,k);const end0=ss(5,5.45,T);

let kz=k[3];if(por&&T>2&&T<2.95)kz+=6*ss(2,2.4,T)*(1-ss(2.72,2.95,T));if(por&&T>4&&T<5.1)kz+=4.5*ss(4,4.3,T)*(1-ss(4.85,5.1,T));
C.position.set(k[1]+sx*.7+Math.sin(time*.5)*.05,k[2]-sy*.45+Math.sin(time*.8)*.04+(por?1.7*ss(4.2,4.45,T)*(1-ss(4.8,5.1,T)):0),kz);C.fov=k[7]+(por?7*(1-ss(5,5.4,T))+4*end0:0);C.lookAt(k[4]+sx*.4,k[5],k[6]);C.rotateZ(Math.sin(T*2.1)*.02-sx*.012);
const end=ss(5,5.45,T);let ox=0,oy=0;if(wide){ox=-.235*end}else oy=.215*end;oy+=(por?.09:.12)*ss(2.3,2.55,T)*(1-ss(2.8,2.94,T));oy+=.045*ss(4.2,4.5,T)*(1-ss(4.9,5.1,T));if(por){oy-=.02*(1-ss(.5,.9,T))}
if(ox||oy)C.setViewOffset(W,H,-ox*W,oy*H,W,H);else C.clearViewOffset();C.updateProjectionMatrix();C.updateMatrixWorld();
sky.position.copy(C.position);moon.position.copy(C.position).addScaledVector(MD,MOOND);moon.quaternion.copy(C.quaternion);
/* portrait develops in the moon */
const pf=ss(5.35,5.62,T);moonU.o.value=pf;moonU.d.value=por?1-.72*ss(3.05,3.2,T)*(1-ss(3.95,4.1,T)):1;if(T>4.9){v3.copy(moon.position).project(C);ax.set(0,1,0).applyQuaternion(C.quaternion).multiplyScalar(MR).add(moon.position).project(C);const r=Math.abs(ax.y-v3.y)*H/2,s=$('#face').style;s.setProperty('--x',((v3.x+1)/2*W).toFixed(1)+'px');s.setProperty('--y',((1-v3.y)/2*H).toFixed(1)+'px');s.setProperty('--r',r.toFixed(1)+'px');s.opacity=pf;s.visibility=pf<.01?'hidden':'visible'}else $('#face').style.visibility='hidden';
/* witch */
{const cross=T<1.2,p=cross?((time*.045+.18)%1.25)-.12+T*.35:0;const side=lerp(-62,62,p);witch.visible=cross||T>5.1;ax.set(1,0,0).applyQuaternion(C.quaternion);witch.position.copy(C.position).addScaledVector(MD,MOOND*.93);if(cross){witch.position.addScaledVector(ax,side*(por?.75:1));witch.position.y+=2+Math.sin(p*5)*7;witch.scale.setScalar(por?17:20)}else{const p2=((time*.05)%1.3)-.15;witch.position.addScaledVector(ax,lerp(-95,95,p2));witch.position.y+=30+Math.sin(p2*6)*5;witch.scale.setScalar(9)}witch.quaternion.copy(C.quaternion);witch.rotateZ(Math.sin(time*.9)*.06)}
cat.visible=eyes.visible=T<1.6;eyes.material.uniforms.o.value=T<1.6?1:0;
/* pendant */
const A=ss(2.02,2.56,T)*.98+ss(2.5,2.6,T)*.02;uA.value=A;const sv=T>1.05&&T<3.3;shardMesh.visible=sv;triPts.visible=sv;halo.visible=T>1.6&&T<3.25;
shardMesh.rotation.y=(1-ss(2.3,2.78,T))*-1.1+Math.sin(time*.5)*.09*(1-ss(2.7,2.9,T));triPts.rotation.copy(shardMesh.rotation);triPts.material.uniforms.A.value=A;triPts.material.uniforms.vis.value=ss(1.5,2.05,T)*(1-ss(3,3.2,T));
const pop=Math.exp(-Math.pow((T-2.585)/.03,2));halo.quaternion.copy(C.quaternion);halo.material.uniforms.o.value=(ss(1.7,2.55,T)*.16+pop*.34)*(1-ss(2.92,3.08,T));pl.intensity=(5+A*9+pop*34)*ss(1.5,2.2,T)*(1-ss(3.1,3.4,T));
grade.uniforms.fl.value=RM?0:pop*.05+Math.exp(-Math.pow((T-3.03)/.03,2))*.3;
if(T>2.57&&T<2.9){if(!rung){rung=true;chime()}}else if(T<2.4)rung=false;
/* cards */
rig.position.copy(C.position);rig.quaternion.copy(C.quaternion);const cv0=T>3.04&&T<4.12;rig.visible=cv0;dust.material.uniforms.on.value=ss(3.05,3.2,T)*(1-ss(3.95,4.1,T));dust.material.uniforms.go.value=T*1.5;
if(cv0){const p=(T-3.12)/.8*6;const D=por?3.5:3.05,X=wide?.78:0,Y=por?-.32:0;cards.forEach((g,i)=>{const f=p-i;g.visible=f>-3.2&&f<1.75;if(!g.visible)return;const inn=ss(-1,.12,f),far=cl(-f-1+1,0,3),out=ss(.86,1.7,f);
const an=i*1.9+T*3;let x=lerp(X+Math.cos(an)*(1.5+far*.5),X,inn),y=lerp(Y+Math.sin(an)*1+.2,Y,inn),z=lerp(-7.5-far*1.6,-D,inn);x+=out*(i%2?1:-1)*(wide?3.4:2.2);y+=out*1.1;z+=out*1.6;
g.position.set(x,y+Math.sin(time*.9+i)*.025,z);g.rotation.set(lerp(.5*Math.sin(an),.0,inn)-out*.4+sy*.25,lerp(Math.PI+Math.sin(an)*.5,0,ss(-.62,.1,f))+out*(i%2?-1.3:1.3)+Math.sin(time*.7+i)*.06+sx*.4,lerp(Math.sin(an*1.3)*.6,0,inn)+out*(i%2?-.5:.5));g.userData.f.material.color.setScalar(.28+.5*ss(-1.2,0,f))})}
/* circle */
const fo=ss(3.9,4.2,T)*(1-ss(5.3,5.6,T));ring.visible=T>3.6&&T<5.7;flames.forEach(f=>{f.material.uniforms.o.value=fo;f.rotation.y=Math.atan2(C.position.x-f.position.x,C.position.z-(f.position.z-94))});emb.material.uniforms.on.value=fo;emb.visible=ring.visible;fl.intensity=fo*(64+Math.sin(time*9)*6+Math.sin(time*23.7)*5+Math.sin(time*4.1)*6);
mists.forEach(m=>{const near=Math.exp(-Math.pow((m.position.z+94)/12,2));m.material.uniforms.w.value=near*fo*.8;m.material.uniforms.o.value=1-near*fo*.55;m.visible=m.position.z<C.position.z});
bloom.strength=.4+A*(T<3.2?.06:0);grade.uniforms.bk.value=FT!==null?0:1-ss(0,1.9,(now-born)/1000);
dom(T);comp.render(dt)}
size();let lw=innerWidth;addEventListener('resize',()=>{const keep=T,turn=innerWidth!==lw;lw=innerWidth;size();if(turn&&!HOLD){const i=Math.min(tops.length-1,Math.floor(keep)),l=tops[i][1]-(i===tops.length-1?innerHeight:0);scrollTo(0,tops[i][0]+l*(keep-i))}});addEventListener('load',measure);document.fonts&&document.fonts.ready.then(measure);
R.setAnimationLoop(frame);document.addEventListener('visibilitychange',()=>{prev=performance.now()});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();R.setAnimationLoop(null);root.classList.remove('gl');els.forEach(o=>o.e.removeAttribute('style'));$('#face').removeAttribute('style');secs[Math.min(5,Math.floor(T))].scrollIntoView()});
cv.addEventListener('webglcontextrestored',()=>{try{if(!sessionStorage.glr){sessionStorage.glr=1;location.reload()}}catch(e){}});
window.__ready=true;if(HOLD)window.__go=(t,tm)=>{FT=t;time=tm;prev=performance.now();R.setAnimationLoop(null);frame(prev)};window.__T=()=>T;window.__info=()=>({tris:R.info.render.triangles,calls:R.info.render.calls,dpr});
}

/* ---------- sound (off by default) ---------- */
let AC=null,mg=null;const sb=$('#snd');
sb.addEventListener('click',()=>{const on=sb.getAttribute('aria-pressed')!=='true';sb.setAttribute('aria-pressed',on);
if(on&&!AC){AC=new (window.AudioContext||window.webkitAudioContext)();mg=AC.createGain();mg.gain.value=0;mg.connect(AC.destination);const b=AC.createBuffer(1,AC.sampleRate*6,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.985+(Math.random()*2-1)*.015;d[i]=l*9}const f0=AC.sampleRate*.5;for(let i=0;i<f0;i++){const q=i/f0;d[i]=d[i]*q+d[d.length-f0+i|0]*(1-q)}
const n=AC.createBufferSource();n.buffer=b;n.loop=true;n.loopEnd=5.5;const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=420;bp.Q.value=.8;const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.09;lg.gain.value=220;lfo.connect(lg).connect(bp.frequency);lfo.start();const ng=AC.createGain();ng.gain.value=.5;n.connect(bp).connect(ng).connect(mg);n.start();
[55,82.5,110.4].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;g.gain.value=[.13,.06,.035][i];o.connect(g).connect(mg);o.start()})}
if(AC){AC.resume();mg.gain.setTargetAtTime(on?.55:0,AC.currentTime,.6)}});
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():sb.getAttribute('aria-pressed')==='true'&&AC.resume()});
function chime(){if(!AC||sb.getAttribute('aria-pressed')!=='true')return;[523.25,783.99,1046.5,1567.98].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+i*.05;o.frequency.value=f*(1+Math.random()*.002);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09/(i+1),t+.01);g.gain.exponentialRampToValueAtTime(.0004,t+3.4);o.connect(g).connect(mg);o.start(t);o.stop(t+3.6)})}
try{root.classList.add('gl');boot()}catch(e){console.error(e);root.classList.remove('gl')}
