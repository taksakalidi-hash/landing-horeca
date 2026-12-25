'use strict';
/* Новые спрайты. Начало координат у ног, вверх минус. */
const LOOK={
 boris:{skin:'#ffc79b',hair:'#6b3a22',must:1},mila:{skin:'#ffd3ae',hair:'#a3471f',bun:1,lash:1},ded:{skin:'#f5b98e',hair:'#e6e2ee',beard:1,must:1},
 leo:{skin:'#a9714a',hair:'#2a1a18',beard:.6,glass:1},roza:{skin:'#ffd9c2',hair:'#ff6fa5',tails:1,lash:1}
};
const COAT={hot:['#e23a2e','#b7261f','#ffc93c'],ice:['#7cc8ff','#4f9fdb','#fff'],night:['#4a3f63','#352c4a','#cfa8f0'],none:['#fff','#d9d4e6',INK]};
const setOf=id=>id?ITEMS[id].set:'none';
ART.chef=o=>{ // o: walk, thr, mv, hero, gear{w,h,a,b}
 const k=LOOK[o.hero||'boris'],g=o.gear||{},co=COAT[setOf(g.a)],bt=g.b?COAT[setOf(g.b)]:['#3d3550'],hs=setOf(g.h),run=o.mv>.05;
 const b=run?Math.abs(Math.sin(o.walk))*3:Math.sin(time*3)*.8,l=run?Math.sin(o.walk)*5:0;
 RR(-9+l*.6,-9,8,6,2,'#3d3550');RR(1-l*.6,-9,8,6,2,'#3d3550');RR(-10+l*.6,-5,10,6,3,bt[0]);RR(1-l*.6,-5,10,6,3,bt[0]);
 c.translate(0,-b);const arm=o.thr>0?-1.9:.35;
 if(k.tails)for(const s of[-1,1])E(s*13-2,-27,5,9,k.hair);
 c.save();c.translate(-10,-20);c.rotate(.35-l*.05);RR(-4,0,8,14,4,co[1]);E(0,14,4,4,k.skin,INK,2);c.restore();
 RR(-12,-25,24,19,7,co[0]);c.save();c.beginPath();c.roundRect(-12,-25,24,19,7);c.clip();c.fillStyle=co[1];c.fillRect(5,-26,9,22);c.restore();RR(-12,-25,24,19,7,null);
 E(-3,-17,1.5,1.5,co[2],null);E(-3,-11,1.5,1.5,co[2],null);D('M-9-26Q0-19 9-26L6-20 0-18-6-20Z',g.n?COAT[setOf(g.n)][0]:'#e23a2e',INK,2);
 if(k.bun)E(-13,-40,6,6,k.hair);
 E(0,-34,13,11.5,k.skin);if(k.bun||k.tails)D('M-13-36Q-12-46 0-46 12-46 13-37 6-42-4-41-10-38-13-30-15-33-13-36Z',k.hair,INK,2);
 E(12,-33,3,3.6,k.skin,INK,2);
 if(k.beard)D(k.beard===1?'M-9-31Q0-28 12-31 14-20 4-15-8-20-9-31Z':'M-8-29Q2-27 12-30 12-22 4-21-6-22-8-29Z',k.hair,INK,2);
 E(3,-36,1.9,2.6,INK,null);E(9,-36,1.9,2.6,INK,null);if(k.lash)D('M1-39L-1-41M10-39L13-41',null,INK,1.6);if(k.glass){E(2.5,-36,4,4,null,INK,1.6);E(10,-36,4,4,null,INK,1.6)}
 if(k.must)D('M-1-29Q3-33 6-30 9-33 13-29 9-25 6-28 3-25-1-29Z',k.beard?'#fff':k.hair,INK,1.6);else D('M4-28Q7-25 10-28',null,INK,1.8);
 E(6.5,-32,2.8,2.4,k.skin,INK,1.5);
 if(hs==='ice'){D('M-14-44Q-14-60 0-60 14-60 14-44Z','#8a5a2b');RR(-16,-48,32,8,4,'#fff');D('M-16-42H-9V-26Q-18-28-16-42Z','#8a5a2b')}
 else if(hs==='night'){D('M-13-40Q-14-55 0-55 14-55 13-41 0-46-13-40Z',COAT.night[0]);D('M-12-42L-22-38-14-36Z',COAT.night[2],INK,2);for(const x of[-6,1,8])E(x,-49,1.5,1.5,COAT.night[2],null)}
 else{const h=hs==='hot'?COAT.hot:['#fff','#d9d4e6'];RR(-12,-47,24,8,3,hs==='hot'?'#ffc93c':'#fff');D('M-11-46Q-20-50-16-58-11-65-5-61 1-69 8-62 17-64 17-55 17-48 11-46Z',h[0]);D('M5-46Q15-50 13-61 17-62 17-55 17-48 11-46Z',h[1],null);D('M-4-47V-54M4-47V-55',null,'#0003',1.8)}
 c.save();c.translate(11,-20);c.rotate(arm);RR(-4,0,8,14,4,co[0]);if(!(o.thr>0)){c.save();c.translate(0,15);c.rotate(-2.2);weapArt(g.w||'knife',.95);c.restore()}E(0,14,4,4,k.skin,INK,2);c.restore();
};
function weapArt(id,k=1){
 if(id==='knife')return knifeArt(k);c.scale(k,k);
 if(id==='cleaver'){RR(-1,-8,20,14,2,'#fff',INK,2);c.fillStyle='#b9c4d0';c.fillRect(1,1,16,4);E(15,-5,1.4,1.4,INK,null);RR(-12,-7,12,6,2,'#6b3a22',INK,1.8)}
 else if(id==='forks'){D('M-12 0H4M4-4V4M4-4H14M4 0H15M4 4H14',null,INK,5);D('M-12 0H4M4-4V4M4-4H14M4 0H15M4 4H14',null,'#e8eef5',2.2)}
 else if(id==='pin'){RR(-17,-2.5,34,5,2.5,'#6b3a22',INK,1.8);RR(-11,-5.5,22,11,4,'#e0a35c',INK,2)}
 else{D('M9 0A8 8 0 0 1-3 7L-13 0-3-7A8 8 0 0 1 9 0Z','#ff9a3c',INK,2);E(1,-3,2.6,2,'#fff3cf',null)}
}
const mouth=(y,w=5,up=0)=>{c.beginPath();if(up)c.arc(0,y-w*.6,w,.15*Math.PI,.85*Math.PI);else c.arc(0,y+w*.6,w,1.15*Math.PI,1.85*Math.PI);c.lineCap='round';fs(null,INK,2.2)};
const feet=(e,x=6,col=INK)=>{const l=Math.sin(time*13+(e.ph||0))*2.5;RR(-x-3+l,-5,6,6,2,col);RR(x-3-l,-5,6,6,2,col)};
Object.assign(ART,{
 shroom(e){D('M-8-16Q-10 0-6 1H6Q10 0 8-16Z','#fff3df');eyes(-9,4,3.2,e.lx,e.ly,0);D('M-20-16Q-20-36 0-36 20-36 20-16 0-11-20-16Z','#c9703c');D('M20-16Q0-11-4-13 14-18 10-34 20-30 20-16Z','#a2532a',null);for(const[x,y,r]of[[-9,-26,4],[2,-31,3],[9,-22,3.4]])E(x,y,r,r*.8,'#fff3df',null)},
 cheesy(e){c.scale(.62,.62);ART.cheese(e)},
 cheese(e){feet(e,8);D('M-20-24L12-36 20-22V-4H-20Z','#ffd45c');D('M-20-24L12-36 20-22Z','#ffeaa3');D('M12-22H20V-4H12Z','#e0a92f',null);for(const[x,y,r]of[[-13,-8,3],[15,-14,3],[2,-28,2.6]])E(x,y,r,r,'#d99a22',null);eyes(-16,6,4.4,e.lx,e.ly);mouth(-8)},
 fugu(e){const q=e.puff||0,r=15+q*8;c.save();c.translate(0,-r);for(let i=0;i<10;i++){const a=i*TAU/10;c.beginPath();c.moveTo(Math.cos(a-.15)*r,Math.sin(a-.15)*r);c.lineTo(Math.cos(a)*(r+4+q*7),Math.sin(a)*(r+4+q*7));c.lineTo(Math.cos(a+.15)*r,Math.sin(a+.15)*r);fs('#fff',INK,1.8)}
  D('M-13-4L-25-12-23 8Z','#ff9a3c');E(0,0,r,r,'#ffd45c');c.save();c.beginPath();c.arc(0,0,r-1,0,TAU);c.clip();E(0,r*.7,r,r*.7,'#fff',null);c.restore();eyes(-3,6,4.8,e.lx,e.ly);E(0,6,4,2.8,'#ff8f6b',INK,2);c.restore()},
 pizza(e){c.save();c.translate(0,-6+Math.sin(time*8+(e.ph||0))*3);D('M-18-28L0 2 18-28Z','#ffc93c');D('M18-28L0 2-3-3 8-28Z','#e6a21f',null);D('M-20-28Q-21-37 0-37 21-37 20-28 0-23-20-28Z','#d98b43');E(-8,-19,3.6,3.6,'#d2362c',INK,1.6);E(6,-11,3.2,3.2,'#d2362c',INK,1.6);eyes(-20,5.5,4.2,e.lx,e.ly);D('M-4 0L-6 7M3-3L5 5',null,'#ffc93c',3);c.restore()},
 sushi(e){feet(e,8);RR(-17,-18,34,15,7,'#fff');for(const[x,y]of[[-10,-8],[0,-6],[10,-9],[5,-12]])E(x,y,1.6,1,'#d5d0e2',null);D('M-20-16Q-20-31 0-31 20-31 20-16 12-12 0-17-12-12-20-16Z','#ff8f6b');D('M-8-30L-12-18M4-31L0-19M14-28L11-17',null,'#ffd0bd',2.4);RR(-3.5,-31,7,29,2,'#2f4a35',INK,1.8);eyes(-20,8,4.2,e.lx,e.ly)},
 cupcake(e){feet(e,6);D('M-14-18L-10-2H10L14-18Z','#5aa9f0');D('M-7-17L-5-3M0-17V-3M7-17L5-3',null,'#2f6fae',2);D('M-18-18Q-20-27-11-27-10-35-1-34 9-37 11-27 20-26 18-18 9-14 0-17-9-14-18-18Z','#ff9ec0');E(0,-37,4.5,4.5,'#e23a2e');E(-9,-25,3,2,'#fff',null);eyes(-20,6,4.2,e.lx,e.ly);mouth(-11,4)},
 icecube(e){feet(e,8);RR(-16,-32,32,29,6,'#a9e6ff');D('M8-31Q15-31 15-25V-9Q15-4 9-4Z','#74c4ea',null);D('M-11-26V-15M-7-28V-24',null,'#fff',3);eyes(-18,6.5,4.6,e.lx,e.ly);mouth(-9,5)},
 kebab(e){feet(e,6);D('M0-2V-48',null,INK,5);D('M0-2V-48',null,'#cfd6df',2);RR(-11,-14,22,12,5,'#a8552e');RR(-13,-26,26,12,5,'#c96a3a');RR(-11,-38,22,12,5,'#a8552e');RR(-9,-27,18,3,1,'#6cc24a',null);RR(-9,-15,18,3,1,'#e23a2e',null);eyes(-31,5.4,4.2,e.lx,e.ly);c.beginPath();c.moveTo(-5,-19);c.lineTo(5,-19);fs(null,INK,2.4)},
 octo(e){for(let i=0;i<6;i++){const s=i<3?-1:1,j=i%3,w=Math.sin(time*4+i)*5;c.beginPath();c.moveTo(s*(10+j*7),-22);c.quadraticCurveTo(s*(26+j*12),-26+j*8+w,s*(30+j*9),2-j*8);c.lineCap='round';fs(null,INK,15);fs(null,'#d85a8a',9.5)}
  D('M-38-26Q-46-84 0-86 46-84 38-26 30-8 0-10-30-8-38-26Z','#e86f9c',INK,3.4);D('M38-26Q30-8 0-10 28-22 24-78 44-66 38-26Z','#c14775',null);E(-20,-68,9,6,'#ffb3cf',null);eyes(-44,15,10,e.lx,e.ly);E(0,-22,8,6,'#5a1236');RR(-24,-92,48,12,5,'#fff',INK,3);D('M-22-91Q-36-98-26-110-16-120-6-112 6-124 18-112 34-112 24-91Z','#fff',INK,3)},
 don(e){D('M-52-86L0 6 52-86Z','#ffc93c',INK,3.4);D('M52-86L0 6-6-4 26-86Z','#e6a21f',null);D('M-56-84Q-58-104 0-104 58-104 56-84 0-72-56-84Z','#d98b43',INK,3.4);D('M56-84Q40-79 24-77 44-88 40-100 58-96 56-84Z','#b36c29',null);for(const[x,y,r]of[[-30,-72,7],[31,-70,7],[-3,-18,6]])E(x,y,r,r,'#d2362c');
  eyes(-54,14,9.5,e.lx,e.ly);D('M-22-36Q-10-46 0-38 10-46 22-36 12-28 0-33-12-28-22-36Z','#2a1a18');D('M-30-100Q-26-128-10-124 0-118 10-124 26-128 30-100Z','#3d3550',INK,3);RR(-40,-104,80,8,4,'#3d3550',INK,3);RR(-28,-110,56,6,0,'#e23a2e',null);D('M-10-68Q-16-60-10-56-4-60-10-68Z','#4caf50',INK,2)},
 shogun(e){feet(e,18);RR(-36,-66,72,62,16,'#2f4a35',INK,3.4);RR(10,-64,24,58,12,'#1f3325',null);E(0,-66,36,15,'#fff',INK,3.4);E(-8,-66,9,5,'#ff8f6b',INK,2);E(10,-68,8,4.5,'#6cc24a',INK,2);RR(-37,-50,74,11,0,'#e23a2e',INK,2.4);eyes(-32,14,9.5,e.lx,e.ly);mouth(-15,8);
  D('M-40-74Q0-104 40-74L30-78Q0-92-30-78Z','#e23a2e',INK,3);D('M-6-92Q-26-104-20-122M6-92Q26-104 20-122',null,INK,8);D('M-6-92Q-26-104-20-122M6-92Q26-104 20-122',null,'#ffc93c',4);D('M40-14L62-72',null,INK,9);D('M40-14L62-72',null,'#e8eef5',5);RR(33,-26,18,6,2,'#ffc93c')},
 cake(e){RR(-48,-30,96,30,6,'#f3dcae',INK,3.4);RR(16,-28,30,26,4,'#d9b676',null);D('M-48-14H48',null,'#ff6fa5',5);RR(-36,-62,72,33,6,'#f3dcae',INK,3.4);RR(12,-60,22,29,4,'#d9b676',null);
  D('M-52-30Q-50-38-38-36H38Q50-38 52-30 50-18 42-24 34-14 26-24 16-12 6-24-4-14-14-24-26-12-34-24-46-16-52-30Z','#ff9ec0',INK,2.8);D('M-40-62Q-38-74 0-74 38-74 40-62 38-50 30-57 20-46 12-57 0-48-10-57-20-46-28-57-38-50-40-62Z','#fff',INK,2.8);eyes(-44,13,9,e.lx,e.ly);mouth(-32,6);
  D('M-24-74L-28-98-13-87 0-104 13-87 28-98 24-74Z','#ffc93c',INK,3);for(const x of[-28,0,28])E(x,x?-99:-106,5,5,'#e23a2e')},
 cone(e){D('M-30-46L0 4 30-46Z','#e0a35c',INK,3.4);D('M-20-46L6-6M-4-46L15-18M20-46L-6-6M4-46L-15-18',null,'#a86a2a',2);D('M-38-46Q-48-66-30-76-28-98-6-96 0-116 10-98 32-96 32-76 48-64 38-46 28-34 20-44 10-32 0-44-10-32-20-44-30-34-38-46Z','#a9e6ff',INK,3.4);D('M38-46Q28-34 20-44 36-60 22-94 32-90 32-76 48-64 38-46Z','#74c4ea',null);E(-20,-78,8,5,'#fff',null);eyes(-64,13,9.5,e.lx,e.ly);mouth(-48,7);
  for(const s of[-1,1])D(`M${s*36}-56L${s*58}-66 ${s*42}-46Z`,'#fff',INK,2.6);E(8,-104,8,8,'#e23a2e',INK,2.6)},
 roque(e){D('M-44 0Q-60-60-30-70H30Q60-60 44 0L30-8 16 2 0-8-16 2-30-8Z','#5a2a6b',INK,3);D('M-40-52L30-78 42-50V-8H-40Z','#f2e6b0',INK,3.4);D('M-40-52L30-78 42-50Z','#fff8d6',INK,2.6);D('M24-50H42V-8H24Z','#d6c47c',null);for(const[x,y,r]of[[-30,-18,6],[32,-22,6],[12,-14,4],[-4,-62,4],[22,-66,5]])E(x,y,r,r*.85,'#5a8fa8',INK,2);eyes(-36,14,9.5,e.lx,e.ly);D('M-14-18Q0-26 14-18Z','#5a0f14',INK,2.4);D('M-10-20L-7-11-4-21ZM4-21L7-11 10-20Z','#fff',INK,1.5);E(14,-36,13,13,null,'#ffc93c',3);RR(-20,-112,40,32,3,'#3d3550',INK,3);RR(-32,-84,64,8,4,'#3d3550',INK,3);RR(-20,-92,40,7,0,'#b57be8',null)},
 steak(e){feet(e,20,'#3d1a1a');D('M-50-30Q-60-80-14-84 20-96 46-72 62-40 40-12 14 6-20-2-46-6-50-30Z','#fff1e0',INK,3.4);D('M-42-32Q-50-72-12-76 18-86 40-66 52-40 34-18 12-2-18-9-40-12-42-32Z','#c8404a',INK,2.4);D('M-34-58Q-14-68-6-56M14-74Q26-62 34-58M-28-20Q-14-26-6-16M18-16Q26-28 36-34',null,'#ffb8b0',3.4);eyes(-46,15,10,e.lx,e.ly);D('M-18-22Q0-34 18-22 0-14-18-22Z','#4a0d12',INK,2.6);
  for(const s of[-1,1]){c.save();c.scale(s,1);D('M28-80Q34-104 54-104 52-84 40-70Z','#fff1e0',INK,3);c.restore()}E(0,-34,4,3,'#ffc93c')},
 critic(e){RR(-14,-14,12,15,3,'#2a2236');RR(3,-14,12,15,3,'#2a2236');D('M-26-52Q-32-10-22-8H22Q32-10 26-52Z','#4a3f63',INK,3);D('M26-52Q32-10 22-8H8Q18-30 14-54Z','#352c4a',null);D('M-10-54L0-28 10-54Z','#fff',INK,2.4);D('M-9-50L0-45 9-50V-40L0-45-9-40Z','#e23a2e',INK,2);E(0,-72,22,21,'#ffd9c2',INK,3);D('M-22-78Q-24-98 0-98 24-98 22-78 12-88-2-86-14-86-22-78Z','#8f8a99',INK,2.6);
  eyes(-72,8.5,6.5,e.lx,e.ly);E(9,-72,10,10,null,'#ffc93c',2.6);D('M19-68Q26-56 20-46',null,'#ffc93c',1.8);D('M-9-58Q0-64 9-58',null,INK,2.8);c.save();c.translate(-32,-34);c.rotate(-.2);RR(-13,-16,24,30,2,'#fff',INK,2.6);D('M-8-8H6M-8-1H6M-8 6H1',null,'#a99db5',2);c.restore();c.save();c.translate(33,-38);c.rotate(.5+Math.sin(time*6)*.2);RR(-3.5,-26,7,34,2,'#e23a2e',INK,2.4);D('M-3.5 8L0 16 3.5 8Z','#ffe0b8',INK,2);c.restore()},
 zina(){feet({},7,'#8a5a9a');D('M-20-34Q-26-4-20-2H20Q26-4 20-34Z','#7fd6c9');RR(-12,-30,24,28,4,'#fff');E(0,-46,15,14,'#ffd3ae');D('M-16-46Q-18-66 0-66 18-66 16-46 8-56-16-46Z','#e6e2ee');E(0,-66,8,6,'#e6e2ee');E(-5,-46,1.8,2.4,INK,null);E(5,-46,1.8,2.4,INK,null);mouth(-42,5,1);E(-9,-41,3,2,'#ff9a9a',null);E(9,-41,3,2,'#ff9a9a',null);E(0,-15,18,6,'#fff');D('M-13-17Q0-34 13-17Z','#d98b43');D('M-4-27Q-7-33-3-37M4-27Q1-33 5-37',null,'#fff',2.4)}
});
Object.assign(BUL,{spore:'#e0b98a',spike:'#fff3cf',rice:'#ffffff',cream2:'#ffb3cc',ice:'#c9f2ff',hole:'#ffd45c',ink:'#5a3a8a',olive:'#6cc24a',wasabi:'#a4e05c',cherry:'#ff5a7a',frost:'#d9f6ff',mold:'#7fb4cf',ember:'#ff8a2e',note:'#ffffff'});
