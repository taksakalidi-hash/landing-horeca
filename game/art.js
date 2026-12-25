'use strict';
/* ---------- Рисование: помощники ---------- */
let c=ctx;const paths={};
const p2=d=>paths[d]||(paths[d]=new Path2D(d));
function fs(f,s=INK,w=2.4){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function E(x,y,rx,ry,f,s,w){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);fs(f,s,w)}
function RR(x,y,w,h,r,f,s,lw){c.beginPath();c.roundRect(x,y,w,h,r);fs(f,s,lw)}
function D(d,f,s=INK,w=2.4){const p=p2(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
function shadow(x,y,rx){c.fillStyle='#2a162644';c.beginPath();c.ellipse(x,y,rx,rx*.42,0,0,TAU);c.fill()}
function eyes(y,gap,r,lx=0,ly=0,brow=1){for(const s of[-1,1]){E(s*gap,y,r,r*1.1,'#fff',INK,1.8);E(s*gap+lx*r*.4,y+ly*r*.4,r*.45,r*.5,INK,null);
 if(brow){c.beginPath();c.moveTo(s*(gap+r),y-r*1.5);c.lineTo(s*(gap-r*.9),y-r*.75);c.lineCap='round';fs(null,INK,r*.55)}}}

/* ---------- Персонажи: начало координат у ног ---------- */
const ART={
 chef(o){ // o: walk, thr, mv
  const b=o.mv>.05?Math.abs(Math.sin(o.walk))*3:Math.sin(time*3)*.8,l=o.mv>.05?Math.sin(o.walk)*5:0;
  c.lineJoin='round';
  RR(-9+l*.6,-9,8,10,3,'#3d3550');RR(1-l*.6,-9,8,10,3,'#3d3550');
  c.translate(0,-b);
  const arm=o.thr>0?-1.9:.35;
  c.save();c.translate(-10,-20);c.rotate(.35-l*.05);RR(-4,0,8,14,4,'#e6e2ee');E(0,14,4,4,'#ffc79b',INK,2);c.restore();
  RR(-12,-25,24,19,7,'#fff');c.save();c.beginPath();c.roundRect(-12,-25,24,19,7);c.clip();c.fillStyle='#d9d4e6';c.fillRect(5,-26,9,22);c.restore();RR(-12,-25,24,19,7,null);
  E(-3,-17,1.3,1.3,INK,null);E(-3,-11,1.3,1.3,INK,null);
  D('M-9-26Q0-19 9-26L6-20 0-18-6-20Z','#e23a2e',INK,2);
  E(0,-34,13,11.5,'#ffc79b');E(12,-33,3,3.6,'#ffc79b',INK,2);
  E(3,-36,1.9,2.6,INK,null);E(9,-36,1.9,2.6,INK,null);
  D('M-1-29Q3-33 6-30 9-33 13-29 9-25 6-28 3-25-1-29Z','#6b3a22',INK,1.6);E(6.5,-32,2.8,2.4,'#f7a878',INK,1.5);
  RR(-12,-47,24,8,3,'#fff');D('M-11-46Q-20-50-16-58-11-65-5-61 1-69 8-62 17-64 17-55 17-48 11-46Z','#fff');D('M5-46Q15-50 13-61 17-62 17-55 17-48 11-46Z','#d9d4e6',null);D('M-4-47V-54M4-47V-55',null,'#b7b0c6',1.8);
  c.save();c.translate(11,-20);c.rotate(arm);RR(-4,0,8,14,4,'#fff');if(o.thr<=0){c.save();c.translate(0,15);c.rotate(-2.2);knifeArt(.9);c.restore()}E(0,14,4,4,'#ffc79b',INK,2);c.restore();
 },
 tomato(e){
  D('M-15-14C-18-30-8-32 0-30 8-32 18-30 15-14 13-1 0-1-13-1-15-14Z','#e23a2e');D('M15-14C13-1 0-1-10-4 6-4 12-12 10-28 17-26 15-14 15-14Z','#b7261f',null);
  E(-8,-23,4,2.6,'#ff8a78',null);eyes(-17,6,4.6,e.lx,e.ly);D('M-6-7Q0-12 6-7Z','#5a0f14',INK,2);
  D('M0-29L-11-32-5-35-7-42 0-37 7-42 5-35 11-32Z','#4caf50');
 },
 crab(e){
  const w=Math.sin(time*14+e.ph)*3;for(const s of[-1,1])for(const i of[0,1,2]){c.beginPath();c.moveTo(s*12,-9+i*2);c.lineTo(s*(21+i),-9+i*4+(i%2?w:-w));c.lineTo(s*(23-i*2),i*2);fs(null,INK,3.4)}
  const up=e.st==='aim'?-7:0;for(const s of[-1,1]){c.save();c.translate(s*19,-20+up);c.scale(s,1);E(0,4,5,5,'#ff8a3c');D('M-7-2Q-9-15 2-16L1-8 7-14Q12-4 4 1-3 4-7-2Z','#ff8a3c');c.restore()}
  c.beginPath();c.ellipse(0,-11,18,12,0,0,TAU);fs('#ff8a3c');D('M17-14Q19 1 0 1-10 1-15-5 6 0 11-18 16-17 17-14Z','#db6420',null);E(-8,-17,4,2,'#ffc08a',null);
  for(const s of[-1,1]){c.beginPath();c.moveTo(s*6,-20);c.lineTo(s*7,-28);fs(null,INK,5);c.beginPath();c.moveTo(s*6,-20);c.lineTo(s*7,-28);fs(null,'#ff8a3c',2)}
  eyes(-30,7,4.4,e.lx,e.ly);c.beginPath();c.arc(0,-6,5,Math.PI*1.1,-.1*Math.PI);fs(null,INK,2.2);
 },
 dough(e){
  const q=Math.sin(time*5+e.ph)*1.5;c.save();c.scale(1+q*.02,1-q*.02);
  D('M-22 0Q-28-10-18-18-16-34 0-34 17-34 19-18 28-10 22 0 10 4 0 1-12 4-22 0Z','#f7e3b8');D('M19-18Q28-10 22 0 10 4 2 1 16-4 10-30 18-28 19-18Z','#dfbf85',null);
  E(-9,-26,5,3,'#fff',null);eyes(-18,7,5,e.lx,e.ly,0);c.beginPath();c.moveTo(-6,-7);c.quadraticCurveTo(0,-3,6,-7);fs(null,INK,2.4);for(const[x,y]of[[-15,-8],[13,-9],[2,-29]])E(x,y,1.5,1.5,'#c79f5f',null);c.restore();
 },
 chili(e){
  const run=e.st==='run',aim=e.st==='aim';c.save();if(aim)c.translate(rnd(-1.5,1.5),0);if(run)c.rotate(clamp(Math.cos(e.a),-1,1)*.5);
  const l=Math.sin(time*16+e.ph)*3;RR(-8+l,-5,6,6,2,INK);RR(2-l,-5,6,6,2,INK);
  D('M-10-34Q-16-10-5-4 6 0 12-8 7-12 10-34 0-42-10-34Z','#4caf50');D('M10-34Q7-12 12-8 6 0-3-4 5-10 3-38 9-37 10-34Z','#2f8a3a',null);E(-6,-29,2,5,'#a4e08c',null);
  D('M-11-29L11-29 10-20-12-20Z','#e23a2e',INK,2);D('M-11-28L-20-31-18-24-22-19-12-21Z','#e23a2e',INK,2);eyes(-24.5,4.6,3.5,e.lx,e.ly,0);
  D('M-4-14L5-15','',INK,2.4);D('M-7-37Q0-46 7-37 1-34-7-37Z','#8a5a2b');D('M0-40Q-1-47 4-49',null,INK,4);c.restore();
 },
 onion(e){
  D('M-9 0L-12 4M-3 0L-4 5M4 0L4 5M10 0L13 4',null,INK,2);
  D('M0-44Q2-36 9-31 22-23 18-10 13 1 0 1-13 1-18-10-22-23-9-31-2-36 0-44Z','#b56bd0');D('M0-44Q2-36 9-31 22-23 18-10 13 1 0 1 13-6 8-22 4-32 0-44Z','#8a45a6',null);
  D('M-3-34Q-13-22-9-3M4-34Q10-22 8-4',null,'#7a3a94',1.6);E(-11,-20,2.6,5,'#e2b2f2',null);
  eyes(-16,6.5,4.6,e.lx,e.ly);const t=(time*1.2+e.ph)%1;for(const s of[-1,1])E(s*8,-10+t*9,2.2,3,'#a9dcf5',INK,1.3);E(0,-6,3.2,2.6,'#3b1148',null);D('M0-43L-5-51M0-43L1-53M0-43L6-50',null,'#4caf50',3);
 },
 egg(e){
  RR(-7,-4,5,6,2,INK);RR(2,-4,5,6,2,INK);D('M0-38C12-38 17-22 16-13 15-1 0-1 0-1 0-1-15-1-16-13-17-22-12-38 0-38Z','#fff');D('M16-13C15-1 0-1 0-1 13-7 9-28 5-37 13-32 16-22 16-13Z','#d5d0e2',null);
  D('M-15-23L-9-19-4-25 1-19 6-25 11-20 15-24Q12-38 0-38-12-38-15-23Z','#ffc93c');D('M-15-23L-9-19-4-25 1-19 6-25 11-20 15-24',null,INK,2.4);E(-6,-31,3,2,'#fff',null);
  eyes(-13,5.6,4.2,e.lx,e.ly);c.beginPath();c.arc(0,-4,3.4,Math.PI,0);fs(null,INK,2.2);
 },
 pelmen(e){
  D('M-52-20Q-58-62-20-78 20-90 46-56 62-24 48 0 20 8-10 4-46 6-52-20Z','#f7e3b8',INK,3.4);D('M46-56Q62-24 48 0 20 8-10 4 36-6 28-74 40-68 46-56Z','#dfbf85',null);
  D('M-50-30Q-58-44-46-50-48-64-34-66-32-80-18-77-8-90 4-80 18-88 26-75 42-74 42-60 56-54 50-40',null,INK,3.4);D('M-46-50Q-36-46-36-38M-34-66Q-26-58-24-52M-18-77Q-12-68-12-60M4-80Q6-70 5-62M26-75Q22-66 20-58M42-60Q34-54 32-48',null,'#c79f5f',3);
  E(-30,-30,7,5,'#ffb3a0',null);E(30,-30,7,5,'#f09a80',null);
  eyes(-38,15,10,e.lx,e.ly);D('M-20-18Q0-30 20-18 14-2 0-3-14-2-20-18Z','#5a0f14',INK,3);D('M-13-21L-9-13-4-23ZM4-23L9-13 13-21Z','#fff',INK,1.6);
  D('M-22-80Q-26-92-10-90-6-102 6-93 22-97 22-84 24-74 10-77 0-70-8-77-20-72-22-80Z','#fff',INK,3);D('M-6-92Q-4-106-14-110M2-92Q6-104 14-108',null,'#4caf50',3.4);
  if(e.rage){E(-44,-60,5,5,'#ff7a45',null)}
 },
 burger(e){
  const m=e.st==='spray'||e.st==='spin'?9:4+Math.sin(time*4)*2;
  D('M-52-8Q-54-24-40-24H40Q54-24 52-8 48 5 0 5-48 5-52-8Z','#e8a04c',INK,3.4);D('M40-24Q54-24 52-8 48 5 0 5 36 0 36-24Z','#c27a2c',null);
  RR(-54,-36,108,15,7,'#6b3a22',INK,3);c.fillStyle='#4a2414';c.fillRect(20,-32,28,8);
  D('M-52-37H52L40-28 30-37 14-25 0-37-20-29-34-37Z','#ffc93c',INK,2.4);
  c.translate(0,-m);
  RR(-46,-46,92,10+m,3,'#5a0f14',INK,2.4);for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*13-6,-46);c.lineTo(i*13,-37);c.lineTo(i*13+6,-46);fs('#fff',INK,1.6)}
  D('M-56-46Q-50-38-42-45-34-36-25-45-16-36-8-45 0-36 8-45 16-36 25-45 34-36 42-45 50-38 56-46L50-54H-50Z','#6cc24a',INK,2.8);
  D('M-52-52Q-52-102 0-102 52-102 52-52 0-46-52-52Z','#e8a04c',INK,3.4);D('M52-52Q0-46-20-50 40-54 28-95 52-84 52-52Z','#c27a2c',null);E(-26,-88,13,5,'#f7c98a',null);
  for(const[x,y,r]of[[-8,-94,.3],[12,-93,-.3],[28,-84,.5],[-38,-76,-.6],[3,-85,.1],[40,-68,.4]]){c.save();c.translate(x,y);c.rotate(r);E(0,0,3.6,2,'#fff3cf',INK,1.2);c.restore()}
  eyes(-67,18,11,e.lx,e.ly);if(e.rage)for(const s of[-1,1]){c.save();c.translate(s*40,-100);c.scale(s,1);D('M-8 4Q-10-10 6-16 2-6 6 2Z','#e23a2e',INK,2.6);c.restore()}
 }
};
ART.doughy=e=>{c.scale(.58,.58);ART.dough(e)};
function knifeArt(k=1){c.scale(k,k);D('M-2-3.5H11Q18-3 19 3.5H-2Z','#fff',INK,1.8);D('M-2 1H18L19 3.5H-2Z','#b9c4d0',null);RR(-11,-3,10,6,2,'#e23a2e',INK,1.8)}
const BUL={bub:'#a9e6ff',tear:'#7cc8ff',cream:'#ffffff',fry:'#ffc93c',ketch:'#ff4a3a',yolk:'#ffc93c'};
function bulArt(b){
 c.save();c.translate(b.x,b.y);shadow(0,12,b.r);const a=Math.atan2(b.vy,b.vx);
 if(b.k==='fry'){c.rotate(a);RR(-10,-4.5,20,9,2,'#fff',null);RR(-9,-3.5,18,7,1.5,'#ffc93c',INK,2)}
 else{if(b.k!=='bub'){c.rotate(a);D('M8 0A8 8 0 0 1-3 7L-13 0-3-7A8 8 0 0 1 8 0Z',BUL[b.k],INK,2)}else E(0,0,8,8,BUL.bub,INK,2);E(-1,-3,2.6,2,'#fff',null)}
 c.restore();
}

