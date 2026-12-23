import * as THREE from 'three';
import {W,H,cl,p,lerp,E,rng,cv,F,font,T,fit,rr,bg} from './lib.js';
import * as A from './art3.js';import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';let erp;import * as X from './w3d4.js';
const {w,look,draw}=X,G='#E8B85A',K='#131313',WH='#f8f5ee';const TAU=Math.PI*2;
const mw=(g,s,f,z)=>{font(g,f,z);g.letterSpacing='0px';return g.measureText(s).width};
const img={};const load=n=>new Promise(r=>{const i=new Image;i.onload=()=>{img[n]=i;r()};i.src='assets/'+n+'.png'});
// ================= 0–6 ИНТРО
function intro(g,t){g.fillStyle=K;g.fillRect(0,0,W,H);
 const zoom=E.in(p(t,5.62,6));g.save();if(zoom>0){g.translate(W/2,1470);const z=1+zoom*9;g.scale(z,z);g.translate(-W/2,-1470)}
 const L1='VIZITKY, WEBY',L2='A SYSTÉMY PRO FIRMY';const n=Math.floor(p(t,.05,.75)*(L1.length+L2.length));T(g,L1.slice(0,n),W/2,452,31,'osl',WH,{ls:15});T(g,L2.slice(0,Math.max(0,n-L1.length)),W/2,504,31,'osl',t>3.75?G:WH,{ls:15});
 const Z=104,cy=930,sp=132;const gap=E.back(p(t,3.42,3.72),1.6)*76;const y1=cy-sp/2-gap,y2=cy+sp/2+gap;
 // строка 1
 const wNE=mw(g,'NE','wide',Z),wV=mw(g,'VIDITELNÁ','wide',Z),full=wNE+wV;const d1=p(t,.62,.92);
 if(d1>0){const e=E.back(d1,1.3),yy=lerp(-160,0,cl(d1*1.6))+(-40)*(1-e),shift=E.io(p(t,1.98,2.24));const x0=W/2-full/2,x1=W/2-wV/2;
  T(g,'VIDITELNÁ',lerp(x0+wNE,x1,shift),y1+yy,Z,'wide',WH,{al:'left',r:(1-e)*-.12,a:cl(d1*3)});
  const pull=E.in(p(t,1.9,2.16));if(pull<1)T(g,'NE',x0-pull*620,y1+yy,Z,'wide',WH,{al:'left',r:(1-e)*-.12,a:cl(d1*3)});
  const s=E.io(p(t,1.5,1.8));if(s>0&&pull<1){g.fillStyle=G;const b=x0+wNE*1.02-pull*620,a=-40-pull*600;g.fillRect(a,y1-11,(b-a)*s,24)}}
 // строка 2: ПОКАЗАНО падает -> ПРОДАНО
 const d2=p(t,.42,.74),out=E.in(p(t,2.42,2.6)),in2=p(t,2.52,2.8);
 if(d2>0&&out<1){const e=E.back(d2,1.5);T(g,'FIRMA',W/2+out*80,lerp(y2-620,y2,cl(E.out2(d2)*1.0))+out*900,Z*1.12,'wide',WH,{r:(1-e)*.3+out*.35,a:cl(d2*2)*(1-out)})}
 if(in2>0){const e=E.back(in2,2.2);T(g,'ZNAČKA',W/2,y2-(1-cl(in2*1.5))*520,Z*1.12,'wide',WH,{r:(1-e)*-.22,sy:1+.35*Math.sin(cl((in2-.6)/.4)*Math.PI)*-.4,a:cl(in2*3)})}
 // капсула
 if(t>2.86){const fall=p(t,2.86,3.42),k=fall<1?0:E.io(p(t,3.55,3.95)),pw=lerp(700,836,E.out(p(t,3.42,3.6))),ph=128;const y=lerp(-300,cy,E.out2(fall))-Math.sin(p(t,3.34,3.56)*Math.PI)*34;const rot=Math.sin(fall*7.5)*.34*(1-fall*.35)*(1-E.out(p(t,3.4,3.66)))+0;
  g.save();g.translate(W/2,y);g.rotate(rot);g.strokeStyle=G;g.lineWidth=5;if(k<1){rr(g,-pw/2,-ph/2,pw,ph,ph/2);if(t>3.42){g.fillStyle=K;g.fill()}g.stroke()}
  const bx=lerp(-pw/2+ph/2,pw/2-ph/2,k);g.save();rr(g,-pw/2,-ph/2,Math.max(ph,bx+pw/2+ph/2),ph,ph/2);g.clip();if(k>0){g.fillStyle=G;g.fillRect(-pw/2,-ph/2,pw,ph);T(g,'A SILNÁ',-48,3,98,'wide',K)}g.restore();
  g.save();g.translate(bx,0);g.rotate((k-1)*TAU*1.6-(1-fall)*3);g.fillStyle=k>0?K:G;g.beginPath();g.arc(0,0,ph/2-(k>0?7:0),0,TAU);g.fill();T(g,'AX',0,3,46,'wide',k>0?G:K);g.restore();g.restore()}
 // подпись
 const s1=p(t,4.05,4.25),s1o=E.in(p(t,4.5,4.66)),s2=p(t,4.58,4.8);if(s1>0&&s1o<1)T(g,'VÁŠ NÁPAD',W/2,1192+(1-E.back(s1))*50+s1o*70,46,'wide',G,{r:(1-E.back(s1))*.1,a:s1*(1-s1o)});if(s2>0)T(g,'NAŠE PRÁCE',W/2,1192-(1-E.back(s2))*60,46,'wide',WH,{r:(1-E.back(s2))*-.08,a:s2});
 // стаканчик
 const m=p(t,4.72,4.98);if(m>0){const e=E.back(m,2.2),sh=E.back(p(t,5.05,5.2),2.5)*(1-E.io(p(t,5.42,5.56)));g.save();g.translate(W/2,1490+(1-e)*700);g.rotate(Math.sin(t*9)*.02*(1-sh)+sh*.04);g.scale(1.0-sh*.03,1+sh*.03-Math.sin(p(t,4.9,5.05)*Math.PI)*.1);A.cup(g,Math.max(0,sh));g.restore()}
 g.restore();if(zoom>.55){g.globalAlpha=(zoom-.55)/.45;g.fillStyle='#c3151d';g.fillRect(0,0,W,H);g.globalAlpha=1}}
// ================= 6–9 ПАСТА
const CELL=[['packs','txt1'],['engr','packB'],['logo','macro'],['pile','txt2']];// 2x4
function wall(g,cx,cy,z,rot){g.save();g.translate(W/2,H/2);g.rotate(rot);g.scale(z,z);g.translate(-cx,-cy);for(let r=0;r<4;r++)for(let c=0;c<2;c++){const s=w.st[CELL[r][c]];const x=c*540,y=r*480;g.drawImage(s,0,480,1080,960,x,y,540.6,480.6)}g.restore()}
const redbg=g=>bg(g,'#e5202a','#8f0710');
function pasta(g,t){const u=t-6;
 if(u<1.0){redbg(g);const a=E.expo(p(u,0,.34)),b=E.in(p(u,.55,1.0));const d=lerp(lerp(1.7,10.4,a),4.2,b);const an=lerp(-.5,0,a)+b*.35+u*.06;look([Math.sin(an)*d,lerp(lerp(1.5,3.6,a),2.6,b),Math.cos(an)*d],[0,lerp(lerp(1.6,1.18,a),1.1,b),0],30,(1-a)*.35);w.pasta.fk.forEach((f,i)=>f.rotation.z=(i?-2.2:2.25)+Math.sin(u*9+i*2)*.05);draw(g,w.pasta);return}
 if(u<1.25){const k=u-1;g.save();g.translate(W/2,H/2);const z=1.12-k*.35;g.scale(z,z);g.drawImage(w.st.packA,-W/2,-H/2);g.restore();return}
 if(u<1.5){const k=u-1.25;g.save();g.translate(W/2,H/2);g.rotate(-.05+k*.2);g.scale(1.15,1.15);g.drawImage(w.st.packB,-W/2,-H/2+k*90);g.restore();return}
 // стена: рывки по плиткам, затем отъезд
 const P=[[270,240],[270,720],[810,720],[810,1200],[270,1200]];const q=(u-1.5)/.2,i=Math.min(4,Math.floor(q)),k=E.expo(cl((q-i)*1.35));const a=P[Math.max(0,i-1)],b=P[i];let cx=lerp(a[0],b[0],i?k:1),cy=lerp(a[1],b[1],i?k:1),z=2.02;const o=E.io(p(u,2.4,2.68));cx=lerp(cx,540,o);cy=lerp(cy,960,o);z=lerp(z,1+.05*(1-p(u,2.6,3)),o);wall(g,cx,cy,z,Math.sin(o*Math.PI)*.1)}
// ================= 9–11.5 ГРУША
function box(g,t){const u=t-9;bg(g,'#ffa9c9','#ee6fa3');
 if(u<1){const a=E.back(p(u,0,.24),1.6),z=lerp(.02,.78,a)+E.io(p(u,.42,.62))*.5+E.in(p(u,.8,1))*3.2;g.save();g.translate(W/2-lerp(0,30,p(u,.4,.7)),H*.5);g.rotate(E.in(p(u,.8,1))*.7);g.scale(z,z);g.fillStyle='rgba(150,20,80,.22)';g.beginPath();g.ellipse(10,472,250,28,0,0,TAU);g.fill();A.kal(g,u*TAU*1.5+.6);g.restore();return}
 const v=u-1,a=E.expo(p(v,0,.5)),b=E.io(p(v,.75,1.05));w.box.g.rotation.y=-.5-(1-a)*4.4+v*.35+E.io(p(v,.62,1.12))*TAU+Math.sin(v*3)*.06;w.box.g.rotation.z=(1-a)*.3;w.box.g.position.y=(1-a)*.4;const d=lerp(lerp(3.6,9.6,a),12.4,b)-E.in(p(v,1.32,1.5))*6;look([0,lerp(2.9,3.6,b),d],[0,1.75,0],30);draw(g,w.box)}
// ================= 11.5–14 КОФЕ
function cof(g,t){const u=t-11.5,k=E.io(p(u,.35,.95));const c=(a,b)=>new THREE.Color(a).lerp(new THREE.Color(b),k).getStyle();bg(g,c('#3350ff','#f6f5f2'),c('#1022b4','#cfcdc8'));
 const s=w.cof,a=E.expo(p(u,0,.4)),sp=E.io(p(u,1.0,1.75));s.pk.rotation.y=sp*TAU+Math.sin(u*2)*.05;const gone=E.in(p(u,.86,1.1));s.st.position.y=-gone*5;s.st.visible=gone<1;s.cup.position.y=2-gone*5;s.cup.position.x=-.78-gone;s.cup.visible=gone<1;s.floor.position.y=gone>0?lerp(0,1.99,cl(gone)):0;
 const an=lerp(1.3,.42,a)*(1-k);const d=lerp(lerp(15,12.6,a),5.6,k)-E.in(p(u,2.3,2.5))*2.6+Math.sin(p(u,1.75,2.0)*Math.PI)*.25;const ty=lerp(2.1,2.75,k);look([Math.sin(an)*d,lerp(4.1,3.35,k),Math.cos(an)*d],[lerp(.15,0,k),ty,0],30);draw(g,s);
 const gl=p(u,1.72,2.08);if(gl>0&&gl<1){g.save();g.globalCompositeOperation='overlay';g.beginPath();g.rect(230,470,620,900);g.clip();g.translate(lerp(0,1080,gl),900);g.rotate(.4);const q=g.createLinearGradient(-90,0,90,0);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(-90,-900,180,1800);g.restore()}}
// ================= 14–16 ПОСТЕР
function shades(g){g.save();g.translate(476,322);g.rotate(-.015);g.fillStyle='#0b0b0d';g.beginPath();g.roundRect(-262,-70,524,30,12);g.fill();for(const d of[-1,1]){g.save();g.translate(d*112,0);const q=new Path2D('M-106,-66 L104,-66 Q112,10 76,62 Q20,92 -50,70 Q-108,40 -106,-66Z');if(d<0)g.scale(-1,1);const r=g.createLinearGradient(0,-70,0,90);r.addColorStop(0,'#0b0b0d');r.addColorStop(1,'#3b2f55');g.fillStyle=r;g.fill(q);g.save();g.clip(q);g.fillStyle='rgba(255,255,255,.32)';g.beginPath();g.moveTo(-60,-80);g.lineTo(-10,-80);g.lineTo(-70,90);g.lineTo(-120,90);g.fill();g.beginPath();g.moveTo(10,-80);g.lineTo(26,-80);g.lineTo(-34,90);g.lineTo(-50,90);g.fill();g.restore();g.restore()}g.restore()}
function tape(g,k){g.save();g.translate(466,556);g.rotate(-.1);g.scale(k,1);g.shadowColor='rgba(60,0,40,.45)';g.shadowBlur=14;g.shadowOffsetY=7;g.fillStyle='#ff2f96';g.beginPath();g.moveTo(-148,-44);for(let i=0;i<=6;i++)g.lineTo(148+(i%2?9:0),-44+i*14.6);for(let i=6;i>=0;i--)g.lineTo(-148-(i%2?9:0),-44+i*14.6);g.fill();g.shadowColor='transparent';g.fillStyle='rgba(255,255,255,.2)';g.fillRect(-142,-36,284,12);T(g,'HMMM',0,8,54,'dela','#fff');g.restore()}
function poster(g,t){const u=t-14;bg(g,'#ffb02e','#f08a00');const e=(a,b,s=1.5)=>E.back(p(u,a,b),s);const ex=E.in(p(u,1.84,2));g.save();g.translate(W/2,H/2);const z=1+u*.025+ex*.6;g.scale(z,z);g.rotate(ex*-.12);g.translate(-W/2,-H/2);
 const c='#fff0c4',gr='#0b7a35';
 {const k=e(.28,.52);if(u>.28)fit(g,'NEHÁDEJ',70+(1-k)*1100,215,940,215,'dela',c)}
 {const k=e(.42,.66);if(u>.42)fit(g,'CENU',70,455+(1-k)*-900,940,250,'dela',c)}
 {const k=e(.04,.3);g.save();g.translate((1-k)*1100,0);fit(g,'SPOČ',70,1500,630,310,'dela',gr);g.restore()}
 {const k=e(.16,.42);g.save();g.translate(0,(1-k)*800);fit(g,'TI',718,1500,292,310,'dela',gr);g.restore()}
 {const k=e(.0,.36,1.1);g.save();g.translate(20-(1-k)*980,628);g.rotate((1-k)*-.35+Math.sin(u*5)*.012);g.scale(.8,.8);g.shadowColor='rgba(120,50,0,.42)';g.shadowBlur=46;g.shadowOffsetX=34;g.shadowOffsetY=30;g.drawImage(img.bust,0,0,858,1040,0,0,858,1040);g.shadowColor='transparent';
  const s=p(u,.5,.72);if(s>0){g.save();g.translate(0,-(1-E.back(s,2.4))*520);g.globalAlpha=cl(s*4);shades(g);g.restore()}const tp=p(u,.76,.88);if(tp>0)tape(g,E.back(tp,3));g.restore()}
 // перекрываем срез бюста буквами
 {const k=e(.04,.3);g.save();g.translate((1-k)*1100,0);fit(g,'SPOČ',70,1500,630,310,'dela',gr);g.restore()}
 const j=p(u,.95,1.25);if(j>0){const s=w.jar,k=E.back(j,1.8);s.g.scale.setScalar(.72*k+.001);s.d.material.map=s.dt[u<1.3?0:u<1.45?1:u<1.6?2:3];s.k.forEach((q,i)=>q.position.z=.07-.05*Math.sin(p(u,1.2+((i*7)%5)*.1,1.3+((i*7)%5)*.1)*Math.PI));s.g.position.set(.9,-.78+(1-k)*-.5,0);s.g.rotation.set(.22,-.28-(1-E.out(j))*3+(u-1.2)*.4,-.24);s.nuts.forEach((n,i)=>{const a=i*2.4,q=E.out(p(u,1.0,1.4)),r=(1.15+(i%3)*.32)*q;n.position.set(1.2+Math.cos(a)*r*.95,-.5+Math.sin(a)*r+u*.1-.12,.4+(i%3)*.5-.6);n.rotation.set(a+u*2,a*2+u,0);n.scale.setScalar(.72*q+.001);n.visible=n.position.x>-.1});look([0,0,11.5],[0,0,0],30);draw(g,s)}
 {const k=p(u,1.12,1.3);if(k>0){g.save();g.translate(905,640);g.scale(E.back(k,3),E.back(k,3));g.rotate(.16);g.fillStyle='#e3257d';g.beginPath();for(let i=0;i<24;i++){const a=i/24*TAU,r=i%2?92:108;g.lineTo(Math.cos(a)*r*1.3,Math.sin(a)*r*.72)}g.fill();T(g,'hned na webu',0,4,32,'manx','#fff');g.restore()}}
 g.restore()}
// ================= 16–17.5 ЧИПСЫ
function crisps(g,t){const u=(t-16)*5.5/1.5;const T0=[0,1.5,2.75,4],k=u<1.5?0:u<2.75?1:u<4?2:3,v=u-T0[k],pal=[X.CC[0],X.CC[1],X.CC[2],{bg:['#2b2f8f','#12123f'],w:'#ffd23e'}];
 const paint=(c)=>{bg(g,...c.bg);g.save();g.translate(W/2,H/2);g.rotate(u*.12);g.globalAlpha=.1;g.fillStyle='#fff';for(let q=0;q<16;q++){g.rotate(TAU/16);g.beginPath();g.moveTo(0,0);g.lineTo(-120,1500);g.lineTo(120,1500);g.fill()}g.restore()};
 const wp=E.io(p(v,0,.42));if(k&&wp<1){paint(pal[k-1]);g.save();g.beginPath();g.arc(W/2,H*1.02-(H*.52)*wp,wp*1500,0,TAU);g.clip();paint(pal[k]);g.restore()}else paint(pal[k]);
 // глубина: дальние визитки в расфокусе летят вверх
 const s=w.cr;s.bk.forEach(b=>{b.o.position.set(b.x,((b.y+u*b.v)%11)-5.5,b.z);b.o.rotation.set(b.a+u*b.s*.6,b.a*2+u*b.s,b.a)});look([0,0,9],[0,0,0],34);g.save();g.filter='blur(9px)';draw(g,s.bs,.85*p(u,.5,1));g.restore();
 // карточки: выход вверх, вход снизу
 const pose=(i,x,y,z,rx,ry,rz,sc=1)=>{const o=s.pk[i];o.visible=true;o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(sc)};s.pk.forEach(o=>o.visible=false);
 const sway=q=>Math.sin(q*1.5-.75)*.3;const fl=Math.sin(u*2.1)*.05;let d=11;
 if(k<3){const a=k?E.back(p(v,.02,.62),1.15):E.expo(p(v,0,.45));if(k==0){const z=E.io(p(u,.62,1.1));d=lerp(lerp(3.2,6.3,a),11,z);pose(0,0,fl*z,0,.05,(1-a)*-2.6+sway(v),-.04+(1-a)*.6)}
  else{pose(k,0,(1-a)*-7+fl,0,.05+(1-a)*-.9,(1-a)*2.4+sway(v),(k%2?.05:-.05)+(1-a)*.5);const o=E.in(p(v,0,.34));if(o<1)pose(k-1,0,o*7.5,o*1.5,-.9*o,sway(1.25)-o*1.6,-.04-o*.5)}}
 else{const z=v;[[0,-.76,.84,.0,.16,.09],[1,.76,.78,.0,-.16,-.08],[2,0,-.72,.3,0,.02]].forEach(([i,x,y,zz,ry,rz],n)=>{const a=E.back(p(z,.02+n*.13,.62+n*.13),1.25);const keep=i==2;pose(i,x*a,keep?lerp(.0,y,a)+fl:y-(1-a)*7+fl*(n?1:-1),zz*a,.04,ry*a+(keep?sway(1.25)*(1-a):(1-a)*(n?-2:2))+Math.sin(u*1.7+n)*.07,rz*a,lerp(1,.57,a))})}
 const ex=E.in(p(u,5.2,5.5));d-=ex*7.5;look([0,0,d],[0,0,0],30);
 const hh=2.6/(2*Math.tan(Math.PI/12)*d)*H,sh=k==3?1.25:1;g.save();g.filter='blur(34px)';g.globalAlpha=.36*(k==3?1-p(v,0,.3):k?p(v,.2,.6):1);g.fillStyle='#000';g.fillRect(W/2-hh*.35*sh+20,H/2-hh*.45+54,hh*.7*sh,hh*.92);g.restore();
 const ti=E.back(p(u,.78,1.08),1.8);if(u>.78){const o=1-ti,sc=1+.09*Math.exp(-v*7)*(k?1:0),c=wp>.5||!k?pal[k].w:pal[k-1].w;T(g,'HLASITÉ',W/2,330-o*500-ex*600,176,'dirt',c,{r:-.045+Math.sin(u*1.3)*.012,s:sc});T(g,'VIZITKY',W/2,1610+o*500+ex*600,196,'dirt','#fff',{r:-.04-Math.sin(u*1.3)*.012,s:sc})}
 draw(g,s)}
// ================= 17.5–20 ВИНО
function wine(g,t){const u=t-17.5;g.fillStyle='#000';g.fillRect(0,0,W,H);const s=w.wine;const n=u<.55?0:u<.9?1:u<1.4?2:3;s.txt.forEach((m,i)=>m.visible=i==n);s.g.rotation.y=-.7+u*1.5;look([0,2.0,13.4-u*.4],[0,1.75,0],30);draw(g,s,E.io(p(u,.05,.5))*(1-E.in(p(u,2.36,2.5))))}
// ================= 20–21.5 ВЗРЫВ
function veg(g,t){const u=t-20;bg(g,'#f4ff4a','#a4e000');const s=w.veg,e=E.expo(p(u,.0,.55)),d=u*.12;s.pk.scale.setScalar(E.back(p(u,.02,.3),2)*1.0+.001);s.pk.rotation.set(-.06,Math.sin(u*2.4)*.22-.1,.1-u*.08+(1-e)*-1.6);
 s.it.forEach(o=>{const k=(o.lf?1:.9+o.sp*.5)*(e+d*(.5+o.sp));o.position.copy(o.d).multiplyScalar(k);const r=u*(1+o.sp*2)*(o.lf?.12:1)+(1-e)*4;o.rotation.set(o.r0.x+r*.6,o.r0.y+r,o.r0.z+(o.lf?0:r*.4));o.scale.setScalar(o.k*cl(e*1.15))});
 look([0,0,9.6-u*.7-E.in(p(u,1.3,1.5))*5],[0,0,0],30,Math.sin(u*1.5)*.05);
 g.save();g.filter='blur(60px)';g.globalAlpha=.3*e;g.fillStyle='#2c6b00';g.beginPath();g.ellipse(W/2+30,H/2+70,400*e+1,560*e+1,0,0,TAU);g.fill();g.restore();draw(g,s);
 const r=rng(3);g.fillStyle='#f6ffb0';for(let i=0;i<46;i++){const a=r()*TAU,q=(300+r()*760)*(e+d),z=(4+r()*13)*(1-p(u,.6,1.5)*.5);g.beginPath();g.ellipse(W/2+Math.cos(a)*q,H/2+Math.sin(a)*q*1.2,z,z*.7,a,0,TAU);g.fill()}}
// ================= 21.5–24 ТЕЛЕФОН
let sT;function phone(g,t){const u=t-21.5;bg(g,'#25553f','#0b1c15');const l1=E.back(p(u,.18,.42),1.6),l2=E.back(p(u,1.45,1.68),1.6);
 if(u>.18){const o=E.in(p(u,1.36,1.5));T(g,'A WEB',W/2-o*1100,330-(1-l1)*300,132,'wide','#f6f1e4')}if(u>1.45){T(g,'STŮL ZABRÁN',W/2+(1-l2)*1100,330,106,'wide','#E8B85A')}
 const sc=E.io(p(u,.5,.95))*470,tap=p(u,1.12,1.2),ok=E.back(p(u,1.42,1.66),1.4)*(u>1.42);const c=A.site(sc,tap,ok);if(!sT){sT=X.tex(c);w.ph.scr.material.map=sT}else{sT.image=c;sT.needsUpdate=true}
 const a=E.expo(p(u,0,.5)),ex=E.in(p(u,2.3,2.5));w.ph.g.rotation.set(.04-(1-a)*.5,lerp(-3.6,.32,a)-E.io(p(u,.4,1.7))*.62,lerp(.7,.05,a)-u*.03);w.ph.g.position.y=-.1-(1-a)*2-ex*4.4;look([0,0,9.5-Math.sin(p(u,1.4,1.7)*Math.PI)*.25],[0,0,0],30);
 g.save();g.filter='blur(50px)';g.globalAlpha=.5;g.fillStyle='#000';g.fillRect(W/2-220,470+(1-a)*900+ex*1600,480,1010);g.restore();draw(g,w.ph);
 const tp=p(u,1.05,1.4);if(tp>0&&tp<1){const x=650,y=668;g.strokeStyle=`rgba(232,184,90,${1-tp})`;g.lineWidth=12*(1-tp);g.beginPath();g.arc(x,y,20+tp*120,0,TAU);g.stroke()}
 if(u>.55){const k=E.back(p(u,.55,.75))*(1-ex);T(g,u<1.45?'rezervace bez telefonátů':'a vy jste ani nezvedli telefon',W/2,1660+(1-k)*300,u<1.45?50:42,'manx','#f6f1e4')}}
// ================= 24–26.5 SYSTÉM
let ER;function initEr(){const s=X.world(X.ENV,.85,1.8,[-3,6,6],.3);s.floor.visible=false;const g=new THREE.Group();s.add(g);X.add(g,new RoundedBoxGeometry(3.5,2.5,.12,5,.06),X.phy({color:'#c9ccd3',metalness:.95,roughness:.25}),0,0,-.07);const b=new THREE.Mesh(new RoundedBoxGeometry(3.42,2.42,.02,4,.01),X.phy({color:'#050507',roughness:.1}));g.add(b);const sc=new THREE.Mesh(new THREE.PlaneGeometry(3.24,2.268),new THREE.MeshBasicMaterial({toneMapped:false}));sc.position.z=.014;g.add(sc);const tc={};const pn=[['kuch',-.8,1.3,.5,.7],['rez',.82,1.12,.6,.95],['sklad',-.76,-1.42,.6,1.2],['smeny',.8,-1.6,.6,1.45]].map(([n,x,y,z,t])=>{const c=erp[n],m=new THREE.Mesh(new THREE.PlaneGeometry(c.width/520,c.height/520),new THREE.MeshBasicMaterial({map:X.tex(c),transparent:true,toneMapped:false}));s.add(m);return{m,x,y,z,t}});ER={s,g,sc,tc,pn}}
function sys(g,t){const u=t-24;bg(g,'#f7b733','#e07a12');const e=(a,b)=>E.back(p(u,a,b),1.5);{const k=e(.1,.34);if(u>.1)fit(g,'VŠECHNO',70-(1-k)*1100,225,940,215,'dela','#3a1503')}{const k=e(.22,.46);if(u>.22)fit(g,'POD KONTROLOU',70+(1-k)*1100,468,940,112,'dela','#fff')}
 const R=ER,k=Math.round(E.out(p(u,.35,1.5))*15);if(!R.tc[k])R.tc[k]=X.tex(erp.main(k/15));R.sc.material.map=R.tc[k];const a=E.expo(p(u,0,.45)),z=E.io(p(u,.55,1.1)),ex=E.in(p(u,2.3,2.5));R.g.position.set(0,-.62-(1-a)*2,0);R.g.rotation.set(-.16+(1-a)*-1.6,lerp(-2.6,-.34,a)+u*.24,.03);R.g.scale.setScalar(.88);R.pn.forEach((q,i)=>{const b=E.back(p(u,q.t,q.t+.26),1.7);q.m.visible=b>0;q.m.position.set(q.x*b,-.62+q.y*b,q.z*b+Math.sin(u*3+i)*.04);q.m.rotation.set((1-b)*1.5,q.x*-.16+Math.sin(u*2+i)*.05,(1-b));q.m.scale.setScalar(Math.max(.001,b))});
 look([0,.25,lerp(lerp(4.5,8.6,a),9.5,z)-ex*4],[0,.1,0],34);g.save();g.filter='blur(46px)';g.globalAlpha=.35*a;g.fillStyle='#5a2500';g.fillRect(110,830,900,720);g.restore();draw(g,R.s);{const b=E.back(p(u,1.5,1.72));if(u>1.5)T(g,'systém pro restaurace',W/2,152-(1-b)*60,46,'manx','#3a1503')}}
// ================= ЛОГО
function logo(g,t){const u=t-26.5;g.fillStyle='#0b0b0b';g.fillRect(0,0,W,H);const a=E.back(p(u,0,.3),1.8),cx=310,cy=850;g.save();g.translate(cx,cy);g.scale(a,a);g.rotate((1-E.out(p(u,0,.45)))*-3);g.fillStyle=G;g.beginPath();g.arc(0,0,122,0,TAU);g.fill();T(g,'AX',0,4,92,'wide','#0b0b0b');g.restore();
 const k=E.out(p(u,.14,.42));g.save();g.beginPath();g.rect(cx+100,cy-160,W,330);g.clip();const x=480-(1-k)*420;T(g,'AX Studio',x,cy-58,82,'wide',G,{al:'left'});
 const L=['vizitky','weby','menu','kalkulačky','systémy'],q=(u-.35)/.3,i=Math.min(4,Math.max(0,Math.floor(q))),f=i==4&&q>5?1:cl((q-i)/.45);g.beginPath();g.rect(cx+100,cy+8,W,110);g.clip();if(u>.35)T(g,L[i],x,cy+60+(1-E.out(f))*90,82,'wide','#fff',{al:'left'});if(i>0&&f<1)T(g,L[i-1],x,cy+60-E.out(f)*100,82,'wide','#fff',{al:'left'});g.restore();
 const c=E.back(p(u,1.55,1.8),1.4);if(u>1.55){g.save();g.translate(W/2,1150);g.scale(c,c);g.fillStyle='#fff';rr(g,-330,-52,660,104,52);g.fill();T(g,'@taksakalidi.aleks',0,3,46,'manx','#0b0b0b');g.restore();T(g,'Napište mi, co děláte',W/2,1268,38,'man5','#bdb8ad',{a:p(u,1.8,2.05)})}
 g.fillStyle='#000';g.globalAlpha=p(u,2.75,3);g.fillRect(0,0,W,H);g.globalAlpha=1}
export const SC=[[0,intro],[6,pasta,X.initPasta],[9,box,X.initPlan],[11.5,cof,X.initCof],[14,poster,X.initCalc],[16,crisps,X.initLoud],[17.5,wine,X.initWine],[20,veg,X.initVeg],[21.5,phone,X.initPh],[24,sys,initEr],[26.5,logo],[29.5,null]];
const BL=[[.4,1,8],[1.5,2.3,6],[2.4,3.7,8],[4,5.2,6],[5.6,6,8],[6,6.3,5],[6.6,7,4],[7.5,8.75,10],[9,9.25,6],[9.4,9.65,5],[9.8,10,8],[10,10.4,5],[11.5,11.8,4],[11.9,12.6,4],[12.6,13.3,4],[13.8,14,4],[14,14.75,8],[14.9,15.3,4],[15.84,16,6],[16,17.5,7],[20,20.35,5],[21.3,21.5,4],[21.5,21.85,5],[22.85,23.2,4],[23.8,24,5],[24,24.45,6],[24.7,25.7,4],[26.3,26.5,5],[26.5,28.4,5]];
const main=document.getElementById('c'),mg=main.getContext('2d'),tmp=cv(W,H),tg=tmp.getContext('2d');const done=new Set;
const grain=(()=>{const r=rng(1);return cv(540,960,(g,a,b)=>{const d=g.createImageData(a,b);for(let i=0;i<d.data.length;i+=4){const v=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)})})();
window.boot=async()=>{await Promise.all(Object.values(F).map(f=>document.fonts.load(f.replace('{}',50),'ABzěščřžýáíéůúťďňĚŠČŘŽÝÁÍÉŮÚŤĎŇ09')));await document.fonts.ready;erp=(await import('./art2.js')).erp;await load('bust')};
const M=o=>o<7?o:o<9.5?7+(o-7)/5:o<18?o-2:o<23.5?16+(o-18)*1.5/5.5:o-6;
window.frame=(O,q=1,fast)=>{const t=M(O+1e-7);const i=SC.findIndex((s,k)=>t>=s[0]-1e-6&&t<SC[k+1][0]-1e-6),s=SC[i];if(s[2]&&!done.has(i)){done.add(i);s[2]()}
 let n=1;if(!fast)for(const b of BL)if(t>=b[0]-1e-6&&t<b[1])n=Math.min(12,Math.round(b[2]*1.5));const end=SC[i+1][0]-1e-4;
 for(let k=0;k<n;k++){tg.save();s[1](tg,Math.min(end,M(O+1e-7+k/n*.55/30)));tg.restore();mg.globalAlpha=1/(k+1);mg.drawImage(tmp,0,0)}
 mg.globalAlpha=.035;mg.globalCompositeOperation='overlay';mg.save();const o=Math.round(O*30)%4;mg.scale(o&1?-2:2,o&2?-2:2);mg.drawImage(grain,o&1?-540:0,o&2?-960:0);mg.restore();mg.globalCompositeOperation='source-over';mg.globalAlpha=1;return main.toDataURL('image/jpeg',.98)};
window.ready=1;
