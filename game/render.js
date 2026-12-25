'use strict';
/* ---------- Комната ---------- */
const floor=document.createElement('canvas'),fc=floor.getContext('2d'),FK=2;floor.width=W*FK;floor.height=H*FK;
function paintFloor(){
 const t=G.th,old=c;c=fc;c.setTransform(FK,0,0,FK,0,0);c.lineCap='butt';
 const s=44;for(let y=0;y<18;y++)for(let x=0;x<10;x++){c.fillStyle=(x+y)%2?t.a:t.b;c.fillRect(x*s-10,T+y*s,s,s)}
 c.strokeStyle=t.g;c.lineWidth=1.5;c.beginPath();for(let x=0;x<10;x++){c.moveTo(x*s-10,T);c.lineTo(x*s-10,H)}for(let y=0;y<18;y++){c.moveTo(0,T+y*s);c.lineTo(W,T+y*s)}c.stroke();
 // стена с плиткой
 c.fillStyle=t.wall;c.fillRect(0,0,W,T);c.strokeStyle=t.wl;c.lineWidth=2;c.beginPath();for(let y=0;y<5;y++){c.moveTo(0,y*22+14);c.lineTo(W,y*22+14);for(let x=0;x<11;x++){const q=x*44+(y%2)*22;c.moveTo(q,y*22-8);c.lineTo(q,y*22+14)}}c.stroke();
 c.fillStyle='#2a162633';c.fillRect(0,T,W,10);RR(-6,T-10,W+12,11,0,t.trim,INK,2.4);
 // полка с посудой слева и крючки справа
 RR(20,82,120,7,2,'#a8642e');for(let i=0;i<4;i++){const x=30+i*27;RR(x,62,19,20,4,['#e23a2e','#fff','#24a89d','#fff'][i]);c.fillStyle='#2a162622';c.fillRect(x+12,64,6,17);RR(x-1,58,21,6,2,'#ded8e6',INK,2)}
 RR(282,58,118,5,2,'#ded8e6',INK,2);for(let i=0;i<4;i++){const x=296+i*29;c.beginPath();c.moveTo(x,63);c.lineTo(x,76);fs(null,INK,4);if(i%2)E(x,85,8,8,'#5b4a5c');else{RR(x-6,75,12,18,5,'#ded8e6')}}
 // бортики
 c.fillStyle=INK;c.fillRect(0,T,L-4,H);c.fillRect(R+4,T,L,H);c.fillRect(0,B+4,W,H);
 c=old;
}
function splat(x,y,col,r){const o=c;c=fc;c.globalAlpha=.34;c.fillStyle=col;c.save();c.beginPath();c.rect(L-4,T+2,R-L+8,B-T+2);c.clip();c.beginPath();for(let i=0;i<9;i++){const a=rnd(TAU),d=rnd(r*1.5),q=rnd(.15,.55)*r;c.moveTo(x+Math.cos(a)*d+q,y+Math.sin(a)*d*.6);c.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d*.6,q,q*.65,0,0,TAU)}c.fill();c.restore();c.globalAlpha=1;c=o}
function door(){
 const o=G.open;RR(166,34,88,80,4,INK,null);RR(173,41,74,72,2,o?'#fff3cf':'#c9562e',INK,2.4);
 if(o){c.fillStyle='#ffe28a';c.beginPath();c.moveTo(173,113);c.lineTo(247,113);c.lineTo(276,190);c.lineTo(144,190);c.globalAlpha=.4;c.fill();c.globalAlpha=1;RR(173,41,11,72,2,'#c9562e');RR(236,41,11,72,2,'#c9562e');
  const y=Math.sin(time*6)*4;c.save();c.translate(210,92+y);D('M0-24L17-4H7V12H-7V-4H-17Z','#e23a2e',INK,2.6);c.restore()}
 else{c.beginPath();c.moveTo(210,41);c.lineTo(210,113);fs(null);for(const x of[191.5,228.5]){E(x,64,9,9,'#a9dcf5');RR(x-12,96,24,10,2,'#ded8e6',INK,2)}}
}
function obsArt(b){
 const{x,y,w,h,k}=b,z=15;
 if(k==='w'){RR(x-3,y-3,w+6,h+6,26,'#2a162633',null);RR(x,y,w,h,24,'#4fb3e8');RR(x+5,y+8,w-10,h-13,20,'#7fd0f7',null);for(let i=0;i<3;i++){const q=Math.sin(time*2+i*2)*4;c.save();c.translate(x+w*(.2+i*.22),y+h*(.35+i*.17)+q);D('M0 0q8-6 16 0t16 0',null,'#fff',2.4);c.restore()}return}
 c.fillStyle='#2a162644';c.fillRect(x+5,y+4,w+5,h+4);
 if(k==='b'){
  RR(x,y-z,w,h+z,4,'#c98240');RR(x,y+h-20,w,20,3,'#a8642e');c.beginPath();c.moveTo(x,y+h-10);c.lineTo(x+w,y+h-10);fs(null,INK,2);RR(x+5,y-z+5,w-10,h-z,3,'#6b3a22',INK,2);
  for(const[i,j]of[[.28,.25],[.7,.3],[.5,.62],[.2,.72],[.82,.75]]){const q=x+5+(w-10)*i,r=y-z+4+(h-z)*j;E(q,r,8,8,'#6cc24a',INK,2);E(q-2,r-2,3.4,3,'#b7e67f',null)}
 }else if(k==='s'){
  RR(x,y-z,w,h+z,5,'#5b4a5c');RR(x,y+h-22,w,22,4,'#3d3550');for(let i=0;i<4;i++)E(x+18+i*21,y+h-11,4.5,4.5,'#e23a2e',INK,2);
  for(const s of[0,1]){const q=x+27+s*46,r=y+8;E(q,r,18,13,INK,null);for(let i=0;i<8;i++){const a=i*TAU/8;E(q+Math.cos(a)*15,r+Math.sin(a)*10.5,3,4+Math.sin(time*14+i*2)*1.2,'#ff9a3c',null)}
   if(s){E(q,r-3,14,10,'#3d3550');E(q,r-4,9,6,'#fff',INK,1.6);E(q+1,r-4,3.6,2.8,'#ffc93c',null)}else{RR(q-13,r-16,26,18,5,'#ded8e6');E(q,r-16,13,6,'#b3203c');E(q-3,r-17,3,1.5,'#fff',null)}}
 }else{
  RR(x,y-z,w,h+z,5,'#eef1f5');RR(x,y+h-20,w,20,4,'#aab6c4');c.beginPath();for(let i=1;i<Math.round(w/44);i++){const q=x+i*w/Math.round(w/44);c.moveTo(q,y+h-20);c.lineTo(q,y+h)}fs(null,INK,2);
  c.save();c.beginPath();c.roundRect(x,y-z,w,h-5,5);c.clip();c.fillStyle='#fff';c.beginPath();c.moveTo(x+w*.1,y-z);c.lineTo(x+w*.35,y-z);c.lineTo(x+w*.2,y+h);c.lineTo(x-5,y+h);c.fill();c.restore();
  if(h>60){E(x+w/2,y+10,14,11,'#fff');E(x+w/2,y+10,8,6,'#e23a2e',INK,1.6);E(x+w/2,y+50,14,11,'#fff');E(x+w/2,y+50,8,6,'#6cc24a',INK,1.6)}
  else{const q=x+w/2;RR(q-28,y-7,42,20,4,'#d98b43');for(let i=0;i<3;i++)E(q-19+i*8,y+3,4.5,5.5,'#ff8a3c',INK,1.6);c.save();c.translate(q+28,y+4);c.rotate(-.9);knifeArt(1);c.restore();if(w>150){E(x+28,y+3,17,11,'#fff');E(x+28,y+2,11,6,'#6cc24a',INK,1.6);E(x+w-26,y+3,15,10,'#ffc93c');E(x+w-26,y+2,10,5,'#fff3cf',INK,1.6)}}
 }
}
function enemyArt(e){
 const d=DEF[e.k],sc=e.elite?1.9:1;if(e.hide){E(e.x,e.y+6,e.r,e.r*.45,'#2a162688');E(e.x,e.y+6,e.r*(1.2+Math.sin(time*14)*.15),e.r*.6,null,'#fff',2);return}
 if(e.born>0){const p=clamp(1-e.born/e.b0,0,1);c.save();c.translate(e.x,e.y);c.globalAlpha=.7;E(0,0,e.r*(1.7-p*.7),e.r*(1.7-p*.7)*.45,null,'#fff',3);c.globalAlpha=1;shadow(0,0,e.r*p);if(p>.45){c.translate(0,-(1-(p-.45)/.55)*300);e.lx=0;e.ly=1;c.scale(sc,sc);ART[e.k](e)}c.restore();return}
 if(e.st==='dash'&&!e.ph2){c.save();c.translate(e.x,e.y-6);c.rotate(e.a);c.fillStyle='#ff4a3a55';c.fillRect(0,-e.r*.7,300,e.r*1.4);c.restore()}
 if(e.k==='chili'&&e.st==='aim'){c.save();c.translate(e.x,e.y-6);c.rotate(e.a);c.fillStyle='#ff4a3a66';c.fillRect(0,-8,250*Math.min(1,(.75-e.t)*3),16);c.restore()}
 const boss=e.heavy;c.save();c.translate(e.x,e.y+e.r*.45);
 if(e.st==='jump'){E(0,0,e.r+18,(e.r+18)*.6,'#e23a2e55','#fff',3)}
 shadow(0,0,e.r*(1.15-Math.min(e.z,200)/420));c.translate(0,-e.z);const q=e.sq>0?Math.sin(e.sq/.35*Math.PI)*.14:0,w=e.z>0||e.st==='aim'?0:Math.sin(time*6+e.ph)*.025;c.scale(1+q-w,1-q+w);
 const a=ang(e,P);e.lx=Math.cos(a);e.ly=Math.sin(a);c.save();c.scale(sc,sc);ART[e.k](e);if(e.elite){c.translate(0,-e.r/sc*2.35);D('M-11 0L-13-11-5-5 0-14 5-5 13-11 11 0Z','#ffc93c')}c.restore();
 if(e.flash>0){c.globalAlpha=boss?.28:.65;E(0,-e.r*1.05,e.r*1.15,e.r*1.15,'#fff',null);c.globalAlpha=1}
 if(e.slow>0){c.globalAlpha=boss?.14:.32;E(0,-e.r,e.r*1.25,e.r*1.2,'#7cd4ff',null);c.globalAlpha=1}
 if(e.burn>0)for(let i=0;i<(boss?6:3);i++){const t=(time*2.4+i*.37)%1;E((i%3-1)*e.r*.7,-e.r*.6-t*e.r*1.6,(1-t)*5+1,(1-t)*7+1,i%2?'#ffc93c':'#ff7a45',null)}
 if(e.poi>0)for(let i=0;i<3;i++){const t=(time*1.1+i*.33)%1;E((i-1)*e.r*.6,-e.r*.8-t*22,3*(1-t)+1,3*(1-t)+1,'#a4e05c',INK,1)}
 c.restore();
 if(!boss&&e.hp<e.max){const b=e.r*2;RR(e.x-b/2-2,e.y+e.r*.45+6,b+4,8,4,INK,null);RR(e.x-b/2,e.y+e.r*.45+8,Math.max(3,b*e.hp/e.max),4,2,'#ff5a4a',null)}
}
function chefArt(){
 if(P.hp<=0)return;
 c.save();c.translate(P.x,P.y+8);shadow(0,0,15);if(target()&&P.mv<=.05){E(0,0,19,8.5,null,'#ffc93c',2.4)}
 if(P.inv>0&&P.flash<=0&&Math.floor(time*16)%2)c.globalAlpha=.45;c.scale(P.face,1);ART.chef({...P,...P.look});c.restore();
 if(G.guard>0){E(P.x,P.y-16,27,31,'#a9e6ff33','#a9e6ff',2.4)}
 const w=46,y=P.y-68;RR(P.x-w/2-3,y-2,w+6,12,6,INK,null);RR(P.x-w/2,y+1,w,6,3,'#6d4b66',null);const f=clamp(P.hp/G.st.max,0,1);if(f>0)RR(P.x-w/2,y+1,Math.max(5,w*f),6,3,f>.35?'#7be06a':'#ff7a45',null);
}
function panArt(i){const a=G.panA+i*TAU/G.st.pan;c.save();c.translate(P.x+Math.cos(a)*54,P.y-6+Math.sin(a)*54);shadow(0,14,11);c.rotate(a*2);RR(8,-3,19,6,3,'#e23a2e',INK,2);E(0,0,13,13,'#5b4a5c');E(0,0,8.5,8.5,'#3d3550',null);E(-3,-3,3,2,'#8d7a8f',null);c.restore()}

function mateArt(m){c.save();c.translate(m.x,m.y-8+Math.sin(time*4+m.x*.02)*3);shadow(0,16,8);E(0,0,9,8,'#ffc79b',INK,2);E(-3,0,1.3,1.8,INK,null);E(3,0,1.3,1.8,INK,null);D('M-9-6Q-14-16-5-15 0-21 5-15 14-16 9-6Z','#fff',INK,2);c.restore()}
function orbArt(i){const a=-G.panA+i*TAU/G.st.orb;c.save();c.translate(P.x+Math.cos(a)*78,P.y-6+Math.sin(a)*78);E(0,-2,10+Math.sin(time*20+i)*1.5,12,'#ff9a3c99',null);c.rotate(a);D('M-8-4Q0-8 9 0 0 9-8 5-11 0-8-4Z','#e23a2e',INK,2);c.restore()}
function ventArt(v){const on=v.t>2.3,wn=v.t>1.6&&!on;RR(v.x,v.y,v.w,v.h,6,wn?'#8a3a2a':'#3d3550',INK,2.4);for(let i=1;i<6;i++){c.beginPath();c.moveTo(v.x+i*v.w/6,v.y+6);c.lineTo(v.x+i*v.w/6,v.y+v.h-6);fs(null,wn||on?'#ff9a3c':INK,3)}if(on)for(let i=0;i<8;i++){const t=(time*2.2+i*.29)%1;E(v.x+8+(i*17)%(v.w-14),v.y+v.h*.8-t*46+(i%3)*4,(1-t)*9+1,(1-t)*12+1,i%2?'#ffc93c':'#ff7a45',null)}}
function lasArt(z){c.save();c.translate(z.x,z.y);c.rotate(z.a);if(z.t<0){c.fillStyle='#ff4a3a55';c.fillRect(0,-3,900,6)}else{c.fillStyle='#ff4a3a';c.fillRect(0,-z.w,900,z.w*2);c.fillStyle='#fff3cf';c.fillRect(0,-z.w*.45,900,z.w*.9);E(0,0,z.w*1.3,z.w*1.3,'#fff3cf',null)}c.restore()}

/* ---------- Кадр ---------- */
let vw=0,vh=0,dpr=1,S=1,ox=0,oy=0;
function fit(){vw=innerWidth;vh=innerHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=vw*dpr;cv.height=vh*dpr;S=Math.min(vw/W,vh/H);ox=(vw-W*S)/2;oy=vh>H*S?Math.min(56,(vh-H*S)*.6):0}
addEventListener('resize',fit);fit();
function draw(){
 c=ctx;c.setTransform(dpr,0,0,dpr,0,0);c.lineJoin='round';c.globalAlpha=1;
 if(state==='menu'||!G){if(tab==='battle')poster();preview();return}
 c.fillStyle=INK;c.fillRect(0,0,vw,vh);c.fillStyle=G.th.wall;c.fillRect(ox,0,W*S,oy+2);
 const sh=calm?0:shake;c.save();c.translate(ox+rnd(-sh,sh)*.6,oy+rnd(-sh,sh)*.6);c.scale(S,S);
 c.save();c.beginPath();c.rect(0,-60,W,H+60);c.clip();
 c.drawImage(floor,0,0,W,H);door();for(const v of G.vents)ventArt(v);
 for(const o of G.lob){const p=o.t/o.T;E(o.x,o.y,o.r,o.r*.62,'#e23a2e44','#fff',2);E(o.x,o.y,o.r*p,o.r*.62*p,'#e23a2e66',null)}
 for(const k of G.coin){c.save();c.translate(k.x,k.y);shadow(0,6,6);if(k.k==='heart'){c.scale(.5,.5);D('M0 14Q-20 1-18-9-13-20 0-9 13-20 18-9 20 1 0 14Z','#ff5a6a',INK,4)}else if(k.k==='xp'){D('M0-7L5 0 0 7-5 0Z','#7be0ff',INK,1.6)}else if(k.k==='scr'){RR(-7,-6,14,12,3,'#fff3cf',INK,2);D('M-3-2H3M-3 2H2',null,'#e23a2e',1.8)}else{E(0,0,6*Math.abs(Math.cos(time*4+k.x))+1,6.5,'#ffc93c',INK,1.8)}c.restore()}
 const list=[{y:P.y,f:chefArt}];if(G.rest)list.push({y:330,f:()=>{c.save();c.translate(210,330);shadow(0,0,22);if(G.zina)E(0,0,40,18,null,'#ffc93c',3);ART.zina();c.restore()}});for(const m of G.mates)list.push({y:m.y,f:()=>mateArt(m)});for(let i=0;i<G.st.orb;i++)list.push({y:P.y+20,f:()=>orbArt(i)});for(const b of G.obs)list.push({y:b.k==='w'?0:b.y+b.h-6,f:()=>obsArt(b)});for(const e of G.en)list.push({y:e.y+(e.z>30?500:0),f:()=>enemyArt(e)});
 for(let i=0;i<G.st.pan;i++)list.push({y:P.y+Math.sin(G.panA+i*TAU/G.st.pan)*54,f:()=>panArt(i)});
 list.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
 for(const z of G.las)lasArt(z);
 for(const b of G.pb){c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));if(G.st.fire)E(-8,0,11,5,'#ff7a45aa',null);if(G.st.ice)E(-5,0,13,6,'#a9e6ff88',null);if(b.w==='pin'||b.w==='cleaver')c.rotate(time*18);c.scale(G.st.big,G.st.big);if(b.w==='forks'&&!b.main)c.scale(.7,.7);weapArt(b.w,1.05);c.restore()}
 for(const b of G.eb)bulArt(b);
 for(const o of G.lob){const p=o.t/o.T;c.save();c.translate(o.x0+(o.x-o.x0)*p,o.y0+(o.y-o.y0)*p-Math.sin(p*Math.PI)*110);if(o.k==='pan'){E(0,0,19,14,'#5b4a5c');E(0,-1,12,8,'#8d7a8f',null);RR(17,-3,20,6,3,'#e23a2e');c.restore();continue}E(0,0,10,10,BUL[o.k],INK,2.2);E(-3,-3,3,2.4,'#fff',null);c.restore()}
 for(const p of G.fx){c.globalAlpha=1-p.t/p.T;if(p.zap){c.beginPath();c.moveTo(p.x,p.y);for(let i=1;i<5;i++)c.lineTo(p.x+(p.x2-p.x)*i/5+rnd(-9,9),p.y+(p.y2-p.y)*i/5+rnd(-9,9));c.lineTo(p.x2,p.y2);fs(null,'#7cc8ff',7);fs(null,'#fff',2.5);continue}E(p.x,p.y,p.r,p.r,p.c,null)}c.globalAlpha=1;
 c.textAlign='center';for(const n of G.num){c.globalAlpha=clamp((.7-n.t)*4,0,1);c.font=`900 ${n.big?21:15}px Rubik,sans-serif`;c.strokeStyle=INK;c.lineWidth=4;c.strokeText(n.s,n.x,n.y);c.fillStyle=n.c;c.fillText(n.s,n.x,n.y)}c.globalAlpha=1;
 if(G.boss){const b=G.boss,bn=DEF[b.k].boss||'Главарь: '+DEF[b.k].n.toLowerCase(),w=300,x=60;c.font='400 15px "Dela Gothic One",Rubik,sans-serif';RR(x-4,T+8,w+8,18,9,INK,null);const f=clamp(b.hp/b.max,0,1);RR(x,T+12,Math.max(8,w*f),10,5,b.rage?'#ff7a45':'#e23a2e',null);c.strokeStyle=INK;c.lineWidth=5;c.strokeText(bn,210,T+43);c.fillStyle='#fff';c.fillText(bn,210,T+43)}
 if(G.run.room===1&&G.run.ch===1&&!G.run.kills&&!P.walk&&state==='play'){hint(vw>700?'Стрелки или мышь: бежать. Стоишь: ножи летят сами':'Веди пальцем: бежать. Стоишь: ножи летят сами')}
 if(G.zina)hint('Подойди к тёте Зине');else if(G.open&&P.y>T+80)hint('Дверь открыта');
 c.restore();c.restore();
 if(joy.on&&state==='play'){c.globalAlpha=.5;E(joy.x0,joy.y0,48,48,'#2a162655','#fff',3);c.globalAlpha=.85;const d=Math.hypot(joy.x-joy.x0,joy.y-joy.y0),k=d>38?38/d:1;E(joy.x0+(joy.x-joy.x0)*k,joy.y0+(joy.y-joy.y0)*k,21,21,'#fff',INK,3);c.globalAlpha=1}
 if(wipe){const p=wipe<.5?wipe*2:2-wipe*2;c.fillStyle=INK;c.beginPath();c.rect(0,0,vw,vh);c.arc(vw/2,vh/2,Math.max(0,(1-p))*Math.hypot(vw,vh)/2,0,TAU,true);c.fill()}
}
function hint(t){c.font='700 14px Rubik,sans-serif';const w=c.measureText(t).width+28;RR(210-w/2,566,w,34,17,INK,null);c.fillStyle='#fff';c.fillText(t,210,588)}
/* Заставка уровня: герой против босса, собрана из игровых спрайтов */
const CHDEF={burger:-40};
function poster(){
 const q=CH[save.sel-1],t=q.th,lock=save.sel>save.ch,h=$('chead'),b=$('cbtm');if(!h||!b)return;
 const top=h.getBoundingClientRect().bottom,bot=b.getBoundingClientRect().top,k=clamp((bot-top)/385,.3,Math.max(.3,Math.min(vw/400,1.5))),fy=bot-88*k;
 c.fillStyle=t.wall;c.fillRect(0,0,vw,vh);
 c.save();c.translate(vw/2,vh*.42);c.fillStyle=t.wl;const m=Math.hypot(vw,vh);for(let i=0;i<14;i++){const a=i*TAU/14+(calm?0:time*.05);c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*m,Math.sin(a)*m);c.lineTo(Math.cos(a+.22)*m,Math.sin(a+.22)*m);c.fill()}c.restore();
 c.save();c.beginPath();c.ellipse(vw/2,fy+vh*.5,Math.max(vw*.9,vh*.6),vh*.6,0,Math.PI,TAU);c.lineTo(vw*2,vh*2);c.lineTo(-vw,vh*2);c.clip();const s=46*Math.max(k,.7),y0=fy-vh*.12;for(let y=0;y0+y*s*.62<vh;y++)for(let x=-1;x*s<vw+s;x++){c.fillStyle=(x+y)%2?t.a:t.b;c.fillRect(x*s,y0+y*s*.62,s+1,s*.62+1)}c.restore();
 const put=(n,x,y,z,o={})=>{c.save();c.translate(vw/2+x*k,fy+y*k);shadow(0,0,(DEF[n]?.r||14)*1.15*z*k);c.scale(z*k,z*k);const w=calm?0:Math.sin(time*3+x)*.02;c.scale(1-w,1+w);ART[n]({ph:x,lx:0,ly:.6,z:0,st:'',mv:0,walk:0,thr:0,a:0,puff:0,...o});c.restore()};
 if(lock)c.filter='brightness(.25)';
 put(q.boss,0,-40,90/DEF[q.boss].r*(q.boss==='critic'?.88:1),{rage:q.boss==='burger'});c.filter='none';
 const u=[...new Set(q.pool)].map(x=>K[x]).slice(0,4);while(u.length<4)u.push(K[q.mid]);[[-150,-14,1],[152,-20,-1],[146,54,-1],[-142,58,1]].forEach(([x,y,l],i)=>put(u[i],x,y,1.55,{lx:l}));put('chef',0,72,2.15,look());
}
function preview(){const p=$('pv');if(!p)return;const r=p.getBoundingClientRect();if(p.width!==Math.round(r.width*dpr)){p.width=r.width*dpr;p.height=r.height*dpr}c=p.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,p.width,p.height);c.lineJoin='round';const k=p.height/92;c.scale(k,k);c.translate(p.width/k/2,82);shadow(0,2,17);c.scale(1.12,1.12);ART.chef({mv:0,walk:0,thr:0,...look()});c=ctx}
let last=0,acc=0;
function frame(t){
 const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(state==='play'){if(wipe){const w=wipe;wipe+=dt*2.6;if(w<.5&&wipe>=.5)wipeTo();if(wipe>=1)wipe=0}
  else{acc+=dt;while(acc>=1/60&&state==='play'&&!wipe){step(1/60);acc-=1/60}if(state!=='play'||wipe)acc=0}}
 else{time+=dt}
 shake=Math.max(0,shake-dt*30);draw();requestAnimationFrame(frame);
}
