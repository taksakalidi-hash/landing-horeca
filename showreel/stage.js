// 3D-сцена: процедурные PBR-текстуры, планарное отражение, объёмный свет, инстансинг, грейдинг
import * as THREE from 'three';import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {W,H,rng,cv,lerp} from './lib.js';
export const R=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H);R.toneMapping=THREE.ACESFilmicToneMapping;R.info.autoReset=true;
export const cam=new THREE.PerspectiveCamera(26,W/H,.1,2000);
// ---------- PBR-карты (бесшовные): высота → нормаль + шероховатость
const N=512;function noise(sx,sy,sd){const r=rng(sd),G=new Float32Array(sx*sy).map(()=>r()),o=new Float32Array(N*N),s=t=>t*t*(3-2*t);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*sx,v=y/N*sy,i=u|0,j=v|0,a=s(u-i),b=s(v-j),q=(i,j)=>G[(j%sy)*sx+i%sx];o[y*N+x]=lerp(lerp(q(i,j),q(i+1,j),a),lerp(q(i,j+1),q(i+1,j+1),a),b)}return o}
function fbm(sx,sy,oc,sd){const o=new Float32Array(N*N);let a=.5,T=0;for(let k=0;k<oc&&sx<=N&&sy<=N;k++){const n=noise(sx,sy,sd+k);for(let i=0;i<o.length;i++)o[i]+=n[i]*a;T+=a;a*=.5;sx*=2;sy*=2}for(let i=0;i<o.length;i++)o[i]/=T;return o}
const mk=(f,rep)=>{const d=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){const c=f(i);d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=255}const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.repeat.set(rep,rep);t.needsUpdate=true;return t};
const nrm=(h,k,rep)=>mk(i=>{const x=i%N,y=i/N|0,a=(X,Y)=>h[((Y+N)%N)*N+(X+N)%N],dx=(a(x-1,y)-a(x+1,y))*k,dy=(a(x,y-1)-a(x,y+1))*k,l=Math.hypot(dx,dy,1);return[(dx/l*.5+.5)*255,(dy/l*.5+.5)*255,(1/l*.5+.5)*255]},rep);
const gry=(f,rep)=>mk(i=>{const v=Math.max(0,Math.min(1,f(i)))*255;return[v,v,v]},rep);
export const PBR=(()=>{const br=fbm(4,256,2,11),sm=fbm(4,4,6,21),gr=fbm(64,64,4,31),sc=(()=>{const c=cv(N,N,g=>{g.fillStyle='#000';g.fillRect(0,0,N,N);const r=rng(5);for(let i=0;i<150;i++){g.strokeStyle=`rgba(255,255,255,${.1+r()*.5})`;g.lineWidth=.6+r();const x=r()*N,y=r()*N,a=r()*6.3,l=10+r()*90;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}}),d=c.getContext('2d').getImageData(0,0,N,N).data;return new Float32Array(N*N).map((_,i)=>d[i*4]/255)})();
 const mh=br.map((v,i)=>v*.5+sc[i]*.5),pud=fbm(3,3,5,71);
 return{brN:nrm(mh,1.2,1),brR:gry(i=>.55+br[i]*.45+sc[i]*.3+(sm[i]-.5)*.5,1),paN:nrm(gr,2.2,2),paR:gry(i=>.7+(gr[i]-.5)*.6,2),smR:gry(i=>.35+sm[i]*.9+sc[i]*.4,1),flN:nrm(gr.map((v,i)=>v*.6+sm[i]*1.4),2.6,1),flR:gry(i=>Math.max(0,Math.min(1,(pud[i]-.38)*3.2))*.8+gr[i]*.2,1)}})();
export const metal=(c,ro=.32,o={})=>new THREE.MeshPhysicalMaterial({color:c,metalness:1,roughness:ro*1.3,roughnessMap:PBR.brR,normalMap:PBR.brN,normalScale:new THREE.Vector2(.35,.35),...o});
export const plast=(c,ro=.5,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:ro,roughnessMap:PBR.smR,normalMap:PBR.paN,normalScale:new THREE.Vector2(.08,.08),clearcoat:.4,clearcoatRoughness:.25,...o});
export {RoundedBoxGeometry};
export const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
// ---------- сцена
export const S=new THREE.Scene();const pm=new THREE.PMREMGenerator(R);
export async function initStage(){const t=await new HDRLoader().loadAsync('assets/monochrome_studio_02_1k.hdr');t.mapping=THREE.EquirectangularReflectionMapping;S.environment=pm.fromEquirectangular(t).texture;S.environmentIntensity=.55;S.environmentRotation.set(0,.6,0)}
export const key=new THREE.DirectionalLight('#ffe9cf',1.5),rim=new THREE.DirectionalLight('#8fb4ff',1.5),pt=new THREE.PointLight('#ff8a2a',0,0,1.6);key.position.set(-6,12,9);rim.position.set(9,7,-8);S.add(key,rim,pt);
// планарное отражение
const RW=540,RH=960,rt=new THREE.WebGLRenderTarget(RW,RH,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:0}),vcam=new THREE.PerspectiveCamera(),tm=new THREE.Matrix4();
export const fu={tR:{value:rt.texture},tN:{value:PBR.flN},tM:{value:PBR.flR},uM:{value:tm},uK:{value:1},uC:{value:new THREE.Color('#0b0c11')},uF:{value:60},uP:{value:new THREE.Vector4(0,0,0,0)},uPC:{value:new THREE.Color('#ff8a2a')},uA:{value:1},uB:{value:new THREE.Color('#050609')}};
const floor=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({uniforms:fu,vertexShader:`uniform mat4 uM;varying vec4 q;varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=uM*p;gl_Position=projectionMatrix*viewMatrix*p;}`,
fragmentShader:`uniform sampler2D tR,tN,tM;uniform float uK,uF,uA;uniform vec3 uC,uB,uPC;uniform vec4 uP;varying vec4 q;varying vec3 w;
void main(){vec2 u=w.xz/(9.*uK);float ro=texture2D(tM,u*.55).r;vec3 n=texture2D(tN,u*1.7).xyz*2.-1.;vec3 V=cameraPosition-w;float D=length(V);V/=D;vec2 s=q.xy/q.w;s+=n.xy*(.004+.028*ro)*vec2(1.,1.8);float l=.4+ro*3.6;vec3 c=vec3(0.);
for(int i=0;i<5;i++){float f=float(i)-2.;c+=textureLod(tR,s+vec2(0.,f*.0035*(.4+ro*2.2)),l).rgb;}c/=5.;
float F=.05+.95*pow(1.-max(V.y,0.),4.);vec3 o=uC*(.5+ro*.9)+c*mix(.3,1.,F)*mix(1.,.5,ro);
vec3 L=uP.xyz-w;float d2=dot(L,L)/(uK*uK);o+=uPC*uP.w*(max(normalize(L).y,0.)*.5+.12)/(d2+.6)*(.25+ro*.5)*.35;
float fo=smoothstep(uF*.9,uF*2.6,D);gl_FragColor=vec4(mix(o,uB,fo),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));floor.rotation.x=-Math.PI/2;floor.scale.set(3000,3000,1);S.add(floor);
// объёмные лучи: аддитивная плоскость с угловым шумом
const vu={uT:{value:0},uC:{value:new THREE.Color('#ffb46a')},uI:{value:0},uX:{value:-.35}};
export const shaft=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({uniforms:vu,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uT,uI,uX;uniform vec3 uC;varying vec2 v;float h(float n){return fract(sin(n)*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=i.x+i.y*57.;return mix(mix(h(a),h(a+1.),f.x),mix(h(a+57.),h(a+58.),f.x),f.y);}
void main(){vec2 s=vec2(.5+uX,1.08);vec2 d=v-s;d.x*=.62;float a=atan(d.x,-d.y),r=length(d);float b=n1(a*5.+uT*.10+3.)*n1(a*12.-uT*.07)*1.7;b=smoothstep(.05,1.05,b);float f=.65+.35*n2(v*7.+vec2(uT*.05,-uT*.12))+.25*(n2(v*19.-uT*.09)-.5);float k=exp(-r*1.7)*smoothstep(1.25,.4,abs(a))*smoothstep(0.,.16,v.x)*smoothstep(1.,.84,v.x)*smoothstep(0.,.3,v.y);gl_FragColor=vec4(uC*uI*(b*.8+.12)*f*k,1.);}`}));shaft.renderOrder=-1;S.add(shaft);
// пыль: один InstancedMesh на 420 частиц
const ND=420,dust=new THREE.InstancedMesh(new THREE.CircleGeometry(1,8),new THREE.MeshBasicMaterial({color:'#ffd9a8',transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),ND),dr=rng(77),DP=Array.from({length:ND},()=>[dr(),dr(),dr(),dr(),dr()]),dm=new THREE.Matrix4(),dq=new THREE.Vector3();dust.frustumCulled=false;S.add(dust);
// рендер: k — масштаб сцены, tg — цель камеры
export function shoot(g,t,k,tg,o={}){const D=cam.position.distanceTo(tg);fu.uK.value=k;fu.uF.value=(o.fog??1.15)*D;vu.uT.value=t*2;vu.uI.value=1.5*(o.ray??.55);vu.uC.value.set(o.rc??'#ffcfa0');vu.uX.value=o.rx??-.3;
 const vh=2*D*Math.tan(cam.fov*Math.PI/360),back=o.back??.5*D;const f=new THREE.Vector3().subVectors(tg,cam.position).setY(0).normalize();const s=vh*(1+back/D);shaft.position.copy(tg).addScaledVector(f,back);shaft.position.y=s*.42+Math.min(tg.y,s*.12);shaft.scale.set(s*1.25,s*1.1,1);shaft.lookAt(cam.position.x,shaft.position.y,cam.position.z);shaft.visible=vu.uI.value>0;
 for(let i=0;i<ND;i++){const p=DP[i],z=-.5*D+p[2]*1.25*D;dq.set(tg.x+(p[0]-.5)*vh*1.1+Math.sin(t*.5+p[3]*9)*.02*vh,((p[1]*1.3+t*.012*(p[4]+.3))%1.3)*vh,tg.z+z);const q=vh*(.0004+.0009*p[4]**4)*(1+Math.max(0,z/D)*2);dm.makeRotationFromQuaternion(cam.quaternion).scale(new THREE.Vector3(q,q,q)).setPosition(dq);dust.setMatrixAt(i,dm)}dust.instanceMatrix.needsUpdate=true;dust.material.opacity=o.dust??.3;
 fu.uP.value.set(pt.position.x,pt.position.y,pt.position.z,o.ptf??0);fu.uPC.value.copy(pt.color);floor.visible=o.floor!==false;S.background=fu.uB.value;
 if(floor.visible){cam.updateMatrixWorld();const p=cam.position,d=new THREE.Vector3().subVectors(tg,p),up=cam.up;vcam.position.set(p.x,-p.y,p.z);vcam.up.set(up.x,-up.y,up.z).negate();// зеркальная камера
  vcam.up.set(-up.x,up.y,-up.z);vcam.lookAt(p.x+d.x,-p.y-d.y,p.z+d.z);vcam.near=cam.near;vcam.far=cam.far;vcam.projectionMatrix.copy(cam.projectionMatrix);vcam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);vcam.updateMatrixWorld();tm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
  floor.visible=false;const cu=dust.visible;dust.visible=false;const T=R.toneMapping;R.toneMapping=THREE.NoToneMapping;R.setRenderTarget(rt);R.render(S,vcam);R.setRenderTarget(null);R.toneMapping=T;floor.visible=true;dust.visible=cu}
 R.render(S,cam);g.drawImage(R.domElement,0,0,W,H)}
// ---------- финальный проход: рассеяние света (god rays), блум, ореол, цветокоррекция
const PS=new THREE.Scene(),PC=new THREE.OrthographicCamera(-1,1,1,-1,0,1),pq=new THREE.Mesh(new THREE.PlaneGeometry(2,2));PS.add(pq);const sv=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,ct=c=>{const t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.colorSpace=THREE.NoColorSpace;return t};
const q4=new THREE.WebGLRenderTarget(270,480),b1=cv(540,960),b2=cv(270,480),b3=cv(135,240),b4=cv(68,120),B=[b2,b3,b4].map(c=>c.getContext('2d')),b1g=b1.getContext('2d');let mt,t2,t3,t4,rm,gm;
export function grade(g,main,t,o={}){if(!mt){mt=ct(main);t2=ct(cv(270,480));t3=ct(cv(135,240));t4=ct(cv(68,120));
 rm=new THREE.ShaderMaterial({uniforms:{a:{value:t2},c:{value:new THREE.Vector2()}},vertexShader:sv,fragmentShader:`uniform sampler2D a;uniform vec2 c;varying vec2 v;void main(){vec2 d=(c-v)/44.*.8,p=v;float w=1.;vec3 s=vec3(0.);for(int i=0;i<44;i++){s+=texture2D(a,p).rgb*w;w*=.955;p+=d;}gl_FragColor=vec4(s/20.,1.);}`,toneMapped:false,depthTest:false});
 gm=new THREE.ShaderMaterial({uniforms:{a:{value:mt},b2:{value:t2},b3:{value:t3},b4:{value:t4},r:{value:q4.texture},T:{value:0},rk:{value:.5},bk:{value:1},sh:{value:new THREE.Color()},hi:{value:new THREE.Color()}},vertexShader:sv,toneMapped:false,depthTest:false,fragmentShader:`uniform sampler2D a,b2,b3,b4,r;uniform float T,rk,bk;uniform vec3 sh,hi;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 d=v-.5;float e=dot(d,d);vec2 ca=d*e*.006;vec3 c=vec3(texture2D(a,v+ca).r,texture2D(a,v).g,texture2D(a,v-ca).b);c=pow(c,vec3(2.2));
 vec3 bl=pow(texture2D(b2,v).rgb,vec3(2.2))*.40+pow(texture2D(b3,v).rgb,vec3(2.2))*.34+pow(texture2D(b4,v).rgb,vec3(2.2))*vec3(.42,.32,.26);c+=bl*bk;c+=pow(texture2D(r,v).rgb,vec3(1.6))*rk;
 c*=1.-e*.75;c=mix(c,1.-exp(-c*1.25),smoothstep(.55,1.4,max(c.r,max(c.g,c.b))));float l=dot(c,vec3(.2126,.7152,.0722));c+=sh*(1.-smoothstep(0.,.22,l))*.9;c*=mix(vec3(1.),hi,smoothstep(.06,.7,l));c=mix(vec3(l),c,1.06);c=pow(max(c,0.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);float n=h(floor(v*vec2(1080.,1920.))+fract(T*7.13)*311.)-.5;c+=n*.028*(1.-.6*l);gl_FragColor=vec4(c,1.);}`})}
 const dn=(tx,src,w,h,f)=>{const c=tx.image,x=c.getContext('2d');x.filter=f;x.drawImage(src,0,0,w,h);tx.needsUpdate=true};b1g.filter='contrast(1.7) brightness(.72)';b1g.drawImage(main,0,0,540,960);dn(t2,b1,270,480,'blur(3px)');dn(t3,t2.image,135,240,'blur(5px)');dn(t4,t3.image,68,120,'blur(7px)');mt.needsUpdate=true;
 rm.uniforms.c.value.set(o.lx??.25,o.ly??1.05);const T=R.toneMapping;R.toneMapping=THREE.NoToneMapping;pq.material=rm;R.setRenderTarget(q4);R.render(PS,PC);R.setRenderTarget(null);const u=gm.uniforms;u.T.value=t;u.rk.value=o.rk??.35;u.bk.value=o.bk??.8;u.sh.value.set(o.sh??'#04080e');u.hi.value.set(1.05,1.0,.94);pq.material=gm;R.render(PS,PC);R.toneMapping=T;g.drawImage(R.domElement,0,0)}
