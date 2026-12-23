import {W,H,cl,p,lerp,E,rng,cv,F,font,T,fit,rr} from './lib.js';
const TAU=Math.PI*2;
export function halftone(g,x0,y0,x1,y1,step,rf,col){g.fillStyle=col;let r=0;for(let y=y0;y<y1;y+=step*.5,r++)for(let x=x0+(r%2)*step/2;x<x1;x+=step){const s=rf(x,y);if(s>.4){g.beginPath();g.arc(x,y,s,0,TAU);g.fill()}}}
function limb(g,pts,w,fill,ol,ow=10){const d=()=>{g.beginPath();g.moveTo(...pts[0]);g.quadraticCurveTo(...pts[1],...pts[2]);g.stroke()};g.lineCap='round';g.strokeStyle=ol;g.lineWidth=w+ow*2;d();g.strokeStyle=fill;g.lineWidth=w;d()}
function shoe(g,x,y,r,fl,ol,sole='#fff'){g.save();g.translate(x,y);if(fl)g.scale(-1,1);g.rotate(r);g.lineWidth=10;g.lineJoin='round';g.strokeStyle=ol;
 g.fillStyle=fill2;g.beginPath();g.moveTo(-42,-50);g.lineTo(34,-52);g.quadraticCurveTo(40,-14,88,-6);g.quadraticCurveTo(128,4,122,40);g.lineTo(-48,40);g.quadraticCurveTo(-58,0,-42,-50);g.fill();g.stroke();
 g.fillStyle=sole;g.beginPath();g.roundRect(-58,34,188,30,14);g.fill();g.stroke();g.lineWidth=7;for(let i=0;i<3;i++){g.beginPath();g.moveTo(28+i*16,-34+i*13);g.lineTo(52+i*16,-44+i*15);g.stroke()}g.restore()}
let fill2='#f4d33f';
function glove(g,x,y,r,s,kind,ol,fl){g.save();g.translate(x,y);g.rotate(r);g.scale(s*(fl?-1:1),s);g.strokeStyle=ol;g.fillStyle=fill2;g.lineWidth=10;g.lineJoin='round';g.lineCap='round';
 const fin=(a,l,w=27)=>{g.save();g.rotate(a);g.beginPath();g.roundRect(-w/2,-l,w,l,w/2);g.fill();g.stroke();g.restore()};
 if(kind=='peace'){fin(-.28,104);fin(.2,108)}else{fin(-.75,80);fin(-.3,94);fin(.1,96);fin(.5,86)}
 g.beginPath();g.ellipse(0,-6,42,38,0,0,TAU);g.fill();g.stroke();
 g.save();g.translate(30,0);g.rotate(kind=='peace'?-.9:1.1);g.beginPath();g.roundRect(-14,-52,28,58,14);g.fill();g.stroke();g.restore();
 g.beginPath();g.roundRect(-34,24,68,24,10);g.fill();g.stroke();g.restore()}
// Груша. центр (0,0), высота ~760
export function pear(g,ph,o={}){const ol='#0e4a2b',body=o.body||'#c9e265';fill2=o.acc||'#ffd23e';g.save();const b=Math.sin(ph*2)*14;const s=Math.sin(ph),c=Math.cos(ph);
 const f1=[90+s*110,400-Math.max(0,c)*80],f2=[-90-s*110,400-Math.max(0,-c)*80];
 limb(g,[[-70,190+b],[-120-s*40,300],[f2[0],f2[1]-50]],26,body,ol);shoe(g,f2[0],f2[1],s*.3,false,ol);
 limb(g,[[70,190+b],[120+s*40,290],[f1[0],f1[1]-50]],26,body,ol);shoe(g,f1[0],f1[1],-s*.3,false,ol);
 limb(g,[[-200,60+b],[-340,120+b+s*30],[-262,190+b-s*20]],24,body,ol);glove(g,-250,196+b-s*20,2.6,.95,'open',ol,true);
 g.translate(0,b);g.rotate(s*.05);
 const bp=new Path2D('M0,-340 C95,-340 118,-250 128,-170 C142,-80 252,-20 250,110 C248,235 140,276 0,276 C-140,276 -248,235 -250,110 C-252,-20 -142,-80 -128,-170 C-118,-250 -95,-340 0,-340Z');
 g.fillStyle=body;g.fill(bp);g.save();g.clip(bp);halftone(g,-260,-350,270,290,20,(x,y)=>cl((x*.8+y*.55-60)/34,0,7.6),ol);g.globalAlpha=.85;g.fillStyle='#f3f9c8';g.beginPath();g.ellipse(-150,60,24,86,.25,0,TAU);g.fill();g.restore();
 g.strokeStyle=ol;g.lineWidth=13;g.stroke(bp);
 g.lineCap='round';g.lineWidth=20;g.beginPath();g.moveTo(0,-335);g.quadraticCurveTo(4,-390,36,-424);g.stroke();
 g.fillStyle='#3fae5a';g.lineWidth=10;g.beginPath();g.moveTo(10,-368);g.quadraticCurveTo(-70,-470,-170,-420);g.quadraticCurveTo(-110,-330,10,-368);g.fill();g.stroke();
 // лицо
 for(const x of[-56,50]){g.fillStyle='#fff';g.lineWidth=9;g.beginPath();g.ellipse(x,-90,38,52,0,0,TAU);g.fill();g.stroke();g.fillStyle=ol;g.beginPath();g.ellipse(x+12,-80,19,29,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+19,-92,8,0,TAU);g.fill()}
 g.lineWidth=13;g.beginPath();g.moveTo(-104,-158);g.lineTo(-34,-168);g.moveTo(24,-186);g.quadraticCurveTo(60,-206,92,-176);g.stroke();
 g.fillStyle='#7c1230';g.lineWidth=10;g.beginPath();g.moveTo(-90,18);g.quadraticCurveTo(0,40,96,2);g.quadraticCurveTo(80,112,2,110);g.quadraticCurveTo(-76,106,-90,18);g.fill();g.stroke();g.fillStyle='#ff7d9a';g.beginPath();g.ellipse(10,90,44,20,0,0,TAU);g.fill();
 g.restore();
 limb(g,[[205,40+b],[330,20+b],[300,-120+b+s*14]],24,body,ol);glove(g,302,-140+b+s*14,.12+s*.12,1.12,'peace',ol);
 g.restore()}
// Стаканчик для интро, линейная гравюра
export function cup(g,sh){g.save();const w='#f6f2ea',k='#131313';g.lineJoin='round';g.lineCap='round';
 if(sh>0){fill2=k;for(const d of[-1,1]){limb(g,[[d*96,60],[d*lerp(100,180,sh),130],[d*lerp(100,226,sh),lerp(120,40,sh)]],20,k,w,7);glove(g,d*lerp(100,238,sh),lerp(110,28,sh),d*lerp(.2,1.05,sh),.72*sh+.01,'open',w,d<0)}}
 const b=new Path2D('M-118,-70 L118,-70 L88,200 Q86,216 70,216 L-70,216 Q-86,216 -88,200Z');g.fillStyle=k;g.fill(b);g.save();g.clip(b);g.strokeStyle=w;for(let i=0;i<34;i++){g.lineWidth=1+4.4*cl((i-12)/22);g.beginPath();g.moveTo(-30+i*5,-70);g.lineTo(-24+i*3.7,220);g.stroke()}
 g.fillStyle=k;g.beginPath();g.roundRect(-140,70,280,86,0);g.fill();g.lineWidth=7;g.stroke();T(g,'AX',0,115,62,'wide',w);g.restore();g.strokeStyle=w;g.lineWidth=9;g.stroke(b);
 // очки
 g.fillStyle=k;for(const x of[-52,52]){g.beginPath();g.roundRect(x-46,-40,92,62,20);g.fill();g.lineWidth=9;g.stroke();g.lineWidth=5;g.beginPath();g.moveTo(x-22,8);g.lineTo(x+8,-28);g.moveTo(x-4,8);g.lineTo(x+20,-20);g.stroke()}
 g.lineWidth=8;g.beginPath();g.moveTo(-22,48);g.quadraticCurveTo(6,58,30,42);g.stroke();
 // крышка + кепка
 g.fillStyle=w;g.beginPath();g.roundRect(-134,-96,268,34,14);g.fill();
 g.fillStyle=k;g.lineWidth=9;g.beginPath();g.moveTo(-112,-98);g.bezierCurveTo(-116,-232,112,-232,112,-98);g.closePath();g.fill();g.stroke();
 g.lineWidth=5;for(const x of[-46,0,46]){g.beginPath();g.moveTo(x*.2,-198);g.quadraticCurveTo(x*1.2,-160,x*1.25,-100);g.stroke()}
 g.fillStyle=w;g.beginPath();g.moveTo(60,-106);g.quadraticCurveTo(170,-128,214,-84);g.quadraticCurveTo(140,-88,64,-84);g.fill();g.beginPath();g.arc(0,-202,11,0,TAU);g.fill();g.restore()}
// Монстр-картофелина
export function monster(g,c){const o='#1c0f14';g.save();g.lineJoin='round';g.lineCap='round';
 const b=new Path2D('M-20,-290 C120,-330 260,-220 270,-60 C300,80 250,250 90,280 C-60,310 -240,270 -272,110 C-310,-40 -210,-250 -20,-290Z');g.fillStyle=c.m1;g.fill(b);g.save();g.clip(b);halftone(g,-310,-320,310,310,22,(x,y)=>cl((x*.7+y*.7-40)/30,0,9),c.m2);g.fillStyle=c.m2;for(const[x,y,r]of[[-190,-60,20],[-150,190,26],[200,-120,16],[190,120,22],[-90,-220,18]]){g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}g.restore();g.strokeStyle=o;g.lineWidth=18;g.stroke(b);
 g.fillStyle='#fff';g.lineWidth=14;g.beginPath();g.arc(-88,-86,104,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(128,-70,62,0,TAU);g.fill();g.stroke();g.fillStyle=c.eye;g.beginPath();g.arc(-70,-76,48,0,TAU);g.fill();g.fillStyle=o;g.beginPath();g.arc(-66,-74,25,0,TAU);g.arc(116,-62,18,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-80,-92,11,0,TAU);g.fill();
 g.lineWidth=9;g.strokeStyle='#e2434c';for(const a of[2.6,3.3,3.9]){g.beginPath();g.moveTo(-88+Math.cos(a)*96,-86+Math.sin(a)*96);g.lineTo(-88+Math.cos(a+.1)*62,-86+Math.sin(a+.1)*62);g.stroke()}
 g.strokeStyle=o;g.lineWidth=22;g.beginPath();g.moveTo(-200,-206);g.lineTo(-20,-190);g.moveTo(80,-160);g.lineTo(196,-182);g.stroke();
 const m=new Path2D('M-190,80 Q10,30 214,66 Q220,236 20,234 Q-170,232 -190,80Z');g.fillStyle='#4a0d1c';g.fill(m);g.save();g.clip(m);g.fillStyle='#ff5a77';g.beginPath();g.ellipse(30,240,110,56,0,0,TAU);g.fill();g.fillStyle='#fffbe2';g.lineWidth=9;for(const[x,h,w]of[[-160,54,60],[-92,84,66],[-20,52,64],[50,92,66],[124,60,60]]){g.beginPath();g.roundRect(x,40,w,h+18,12);g.fill();g.stroke()}g.beginPath();g.roundRect(-60,190,58,70,12);g.fill();g.stroke();g.restore();g.lineWidth=16;g.stroke(m);g.restore()}
// солнце-гравюра с колосьями
export function engraving(g,w,h,col){g.strokeStyle=g.fillStyle=col;g.lineCap='round';const R=rng(4);
 for(let i=0;i<44;i++){const y=h*.62+i*h*.009,a=1+i*.05;g.lineWidth=a;g.beginPath();for(let x=0;x<=w;x+=12)g.lineTo(x,y+Math.sin(x*.011+i*.32)*8+Math.sin(x*.03+i)*2);g.stroke()}
 g.save();g.beginPath();g.rect(0,0,w,h*.615);g.clip();for(let i=0;i<90;i++){const a=i/90*TAU,r=h*(i%2?.4:.32);g.lineWidth=2.4;g.beginPath();g.moveTo(w/2+Math.cos(a)*h*.24,h*.6+Math.sin(a)*h*.24);g.lineTo(w/2+Math.cos(a)*r,h*.6+Math.sin(a)*r);g.stroke()}
 g.beginPath();g.arc(w/2,h*.6,h*.2,0,TAU);g.lineWidth=4;g.stroke();g.clip();for(let y=0;y<h*.6;y+=7){g.lineWidth=1+3*cl((y-h*.4)/(h*.2));g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.restore();
 const ear=(x,y,L,b)=>{g.save();g.translate(x,y);g.lineWidth=4;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(b*.2,-L*.5,b,-L);g.stroke();for(let i=0;i<9;i++){const k=.5+i*.056,X=b*k*k,Y=-L*k;for(const d of[-1,1]){g.save();g.translate(X,Y);g.rotate(d*.55+b/L);g.beginPath();g.ellipse(d*7,-13,7,18,0,0,TAU);g.lineWidth=2.6;g.stroke();g.beginPath();g.moveTo(d*7,-26);g.lineTo(d*10,-54);g.lineWidth=1.6;g.stroke();g.restore()}}g.restore()};
 for(let i=0;i<9;i++){ear(w*(.06+i*.025),h*.97,h*(.46+R()*.2),-20+R()*50);ear(w*(.94-i*.025),h*.97,h*(.46+R()*.2),20-R()*50)}}
export const mark=(g,x,y,s,sub=true)=>{g.save();g.translate(x,y);g.scale(s,s);const q=new Path2D('M-330,-150 L-220,-190 Q0,-216 220,-190 L330,-150 L330,130 L220,172 Q0,198 -220,172 L-330,130Z');g.fillStyle='#c3151d';g.fill(q);g.strokeStyle='#e9c47c';g.lineWidth=9;g.stroke(q);g.save();g.scale(.93,.9);g.lineWidth=4;g.stroke(q);g.restore();T(g,'Nonna',0,-74,132,'yes','#fff');T(g,'Božka',0,52,150,'yes','#fff');sub&&T(g,'TRATTORIA',0,142,26,'osl','#fbe3b5',{ls:9});g.restore()};
// ---- этикетки
export const crumple=(g,w,h,base='#f2efe9',k=1)=>{g.fillStyle=base;g.fillRect(0,0,w,h);const R=rng(9);for(let i=0;i<70;i++){const x=R()*w,y=R()*h,a=R()*TAU,L=(.15+R()*.5)*w,X=x+Math.cos(a)*L,Y=y+Math.sin(a)*L,n=20+R()*70;const q=g.createLinearGradient(x,y,x-Math.sin(a)*n,y+Math.cos(a)*n);const d=R()>.5;q.addColorStop(0,`rgba(${d?'60,55,70':'255,255,255'},${(d?.16:.75)*k})`);q.addColorStop(1,'rgba(128,128,128,0)');g.fillStyle=q;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineTo(X-Math.sin(a)*n,Y+Math.cos(a)*n);g.lineTo(x-Math.sin(a)*n,y+Math.cos(a)*n);g.fill()}};
export const pastaLabel=(pic,name,sub,flip)=>cv(1024,1500,(g,w,h)=>{g.drawImage(pic,0,0,pic.width,pic.height,-(h*pic.width/pic.height-w)/2,0,h*pic.width/pic.height,h);
 g.fillStyle='#c3151d';g.fillRect(0,0,w,120);g.fillRect(0,h-130,w,130);
 g.fillStyle='#c3151d';g.beginPath();g.moveTo(0,h);g.lineTo(0,h*.7);g.quadraticCurveTo(w/2,h*.9,w,h*.7);g.lineTo(w,h);g.fill();
 g.fillStyle='#f7f3ea';g.beginPath();g.moveTo(180,0);g.lineTo(844,0);g.lineTo(844,790);g.quadraticCurveTo(512,900,180,790);g.fill();g.strokeStyle='#1b2a55';g.lineWidth=5;g.beginPath();g.moveTo(204,0);g.lineTo(204,772);g.quadraticCurveTo(512,872,820,772);g.lineTo(820,0);g.stroke();
 T(g,'СДЕЛАНО С ХАРАКТЕРОМ',512,150,28,'osl','#1b2a55',{ls:9});fit(g,name,250,190,524,120,'osw','#1b2a55');T(g,sub,512,350,32,'osl','#1b2a55',{ls:5});
 g.save();g.translate(262,385);engraving(g,500,360,'#33508e');g.restore();mark(g,512,850,1.02);
 T(g,'500 г',512,1270,92,'osw','#fff');T(g,'ТВЁРДЫЕ СОРТА · ВАРИТЬ 9 МИНУТ',512,1340,28,'osl','#fbe3b5',{ls:4})});
export const cofLabel=()=>cv(1024,1300,(g,w,h)=>{g.fillStyle='#f4f3ef';g.fillRect(0,0,w,h);const b='#1a34d8';let y=26;for(const[s,H,x,ww]of[['RÁNO',340,24,976],['JE LEPŠÍ',250,24,976],['NEŽ',290,24,440],['VEČER',330,24,976]]){fit(g,s,x,y,ww,H-24,'dela',b);if(s=='NEŽ'){g.fillStyle=b;g.beginPath();g.roundRect(492,y,508,H-24,30);g.fill();T(g,'KÁVA, KTERÁ',746,y+60,42,'manx','#fff');T(g,'VŠE NAPRAVÍ',746,y+112,42,'manx','#fff');T(g,'Etiopie · světlé pražení',746,y+176,28,'man5','#cfd6ff');T(g,'250 g',746,y+224,36,'manx','#ffd94a')}y+=H}});
export const crispLabel=c=>cv(1024,1400,(g,w,h)=>{const q=g.createRadialGradient(w/2,h*.55,60,w/2,h*.5,900);q.addColorStop(0,c.b1);q.addColorStop(1,c.b2);g.fillStyle=q;g.fillRect(0,0,w,h);g.save();g.translate(w/2,h*.58);for(let i=0;i<28;i++){g.rotate(TAU/28);g.fillStyle='rgba(255,255,255,.13)';g.beginPath();g.moveTo(0,0);g.lineTo(-60,1200);g.lineTo(60,1200);g.fill()}g.restore();
 T(g,'ЖАРЕНО В КОТЛЕ · БЕЗ СКУКИ',w/2,140,38,'osw','#1c0f14',{ls:5});
 fit(g,'ХРУМ',110,190,804,270,'wet',c.t,{stroke:'#1c0f14',lw:34});g.save();g.translate(512,840);g.scale(1.22,1.22);monster(g,c);g.restore();
 g.save();g.translate(512,1240);g.rotate(-.05);g.fillStyle='#1c0f14';rr(g,-280,-62,560,124,22);g.fill();T(g,c.n,0,4,84,'dela','#fff');g.restore()});
export const zhgi=()=>cv(1024,1400,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#eaff3a');q.addColorStop(1,'#79c400');g.fillStyle=q;g.fillRect(0,0,w,h);halftone(g,0,700,w,h,46,(x,y)=>cl((y-760)/26,0,22),'#1f7a1c');
 g.fillStyle='#ff4b1f';g.beginPath();for(let i=0;i<40;i++){const a=i/40*TAU,r=i%2?330:450;g.lineTo(512+Math.cos(a)*r,880+Math.sin(a)*r*.82)}g.fill();
 g.save();g.translate(512,360);g.rotate(-.06);fit(g,'ЖГИ!',-430,-190,860,390,'dela','#0f4a1c',{stroke:'#fff',lw:26});g.restore();
 T(g,'ХАЛАПЕНЬО',512,850,88,'dela','#fff');T(g,'и никакой пощады',512,945,52,'manx','#fff4a8');T(g,'ЗЕЛЁНЫЕ ЧИПСЫ · 90 г',512,1270,50,'osw','#0f3a14',{ls:4})});
export const jarLabel=()=>cv(2048,560,(g,w,h)=>{g.fillStyle='#fff2c9';g.fillRect(0,0,w,h);for(const x of[512,1536]){fit(g,'ОРЕХ',x-430,70,860,290,'dela','#0b7a35');T(g,'ПАСТА БЕЗ ЛИШНИХ СЛОВ',x,440,54,'osw','#e3257d',{ls:4})}});
export const boxArt=(k)=>cv(1024,860,(g,w,h)=>{g.fillStyle='#ffc2d6';g.fillRect(0,0,w,h);const o='#0e4a2b';
 if(k==0){g.save();g.translate(760,430);g.scale(.72,.72);pear(g,.9);g.restore();fit(g,'НЕ',60,110,250,180,'dela',o);fit(g,'ГРУСТИ,',60,320,460,150,'dela','#e3324f');fit(g,'ГРУША!',60,500,470,190,'dela',o)}
 else{fit(g,'ДЮШЕС',50,90,924,300,'dela','#e3324f');fit(g,'КАК В ДЕТСТВЕ',50,430,924,110,'dela',o);T(g,'6 бутылок · 0,33 л · настоящая груша',512,610,44,'manx',o);for(let i=0;i<9;i++){g.fillStyle=i%2?'#ffd23e':'#c9e265';g.beginPath();g.arc(80+i*108,740,46,0,TAU);g.fill();g.lineWidth=8;g.strokeStyle=o;g.stroke()}}});
// экран сайта
export const site=(sc,tap,ok)=>cv(780,1690,(g,w,h)=>{g.fillStyle='#f6f1e4';g.fillRect(0,0,w,h);g.save();g.translate(0,-sc);
 const q=g.createLinearGradient(0,0,0,760);q.addColorStop(0,'#0F241C');q.addColorStop(1,'#1f4a38');g.fillStyle=q;g.fillRect(0,0,w,800);
 T(g,'U Karla',60,150,46,'yes','#E8C77E',{al:'left'});T(g,'Menu   Stoly',720,150,28,'man','#fff',{al:'right'});
 T(g,'Večeře',60,310,128,'yes','#fff',{al:'left'});T(g,'bez volání',60,430,96,'yes','#E8C77E',{al:'left'});T(g,'Bistro v centru Brna',60,530,34,'man5','#d6e2da',{al:'left'});
 g.fillStyle='#E8B85A';rr(g,60,600,420,104,52);g.fill();T(g,'Vybrat stůl',270,652,36,'manx','#0F241C');
 T(g,'Pátek, volné stoly',60,890,50,'manx','#17372C',{al:'left'});['17:30','18:30','19:00','20:15'].forEach((s,i)=>{const x=60+(i%2)*340,y=950+(i>>1)*140,on=i==1&&tap>0;g.fillStyle=on?'#17372C':'#fff';rr(g,x,y,320,116,26);g.fill();g.strokeStyle='#17372C';g.lineWidth=3;g.stroke();T(g,s,x+160,y+60,48,'manx',on?'#E8B85A':'#17372C')});
 T(g,'Počet hostů',60,1290,42,'manx','#17372C',{al:'left'});for(let i=0;i<5;i++){g.fillStyle=i==3?'#17372C':'#fff';g.beginPath();g.arc(110+i*140,1380,52,0,TAU);g.fill();g.stroke();T(g,i+1+'',110+i*140,1382,40,'manx',i==3?'#E8B85A':'#17372C')}
 g.fillStyle='#17372C';rr(g,60,1490,660,130,65);g.fill();T(g,'Rezervovat',390,1557,44,'manx','#fff');
 T(g,'Hned vedle divadla, vchod ze dvora',60,1760,32,'man5','#5E5C54',{al:'left'});g.fillStyle='#d8dfc9';rr(g,60,1810,660,300,30);g.fill();g.restore();
 if(ok>0){const y=lerp(-240,112,ok);g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=50;g.fillStyle='#fff';rr(g,30,y,720,200,46);g.fill();g.restore();g.fillStyle='#25d366';rr(g,62,y+46,108,108,28);g.fill();g.strokeStyle='#fff';g.lineWidth=10;g.beginPath();g.arc(116,y+98,30,2.7,2.7+5.5);g.closePath();g.stroke();T(g,'Nová rezervace',200,y+72,40,'manx','#111',{al:'left'});T(g,'Pá 18:30 · 4 hosté · terasa',200,y+128,34,'man5','#444',{al:'left'})}});

// ===== чешские макеты
const Lf=(g,s,x,y,z,f,c,o={})=>T(g,s,x,y,z,f,c,{al:'left',...o});
export const menuNonna=()=>cv(1024,1500,(g,w,h)=>{crumple(g,w,h,'#f7f3ea',.45);g.fillStyle='#c3151d';g.fillRect(0,0,w,70);g.fillRect(0,h-70,w,70);g.strokeStyle='#1b2a55';g.lineWidth=5;g.strokeRect(50,110,w-100,h-220);mark(g,512,330,.92);fit(g,'JÍDELNÍ LÍSTEK',130,570,764,92,'osw','#1b2a55');
 ['Spaghetti al pomodoro|189','Penne all’arrabbiata|195','Lasagne podle babičky|219','Gnocchi se šalvějí|205','Tiramisu|119'].forEach((s,i)=>{const[a,b]=s.split('|'),y=760+i*96;Lf(g,a,170,y,40,'osl','#1b2a55');T(g,b+' Kč',854,y,44,'osw','#c3151d',{al:'right'});g.fillStyle='rgba(27,42,85,.25)';g.fillRect(170,y+40,684,2)});g.save();g.translate(362,1215);g.scale(.62,.62);engraving(g,480,250,'#33508e');g.restore()});
export const cardNonna=k=>cv(1050,640,(g,w,h)=>{if(k){crumple(g,w,h,'#f7f3ea',.4);g.strokeStyle='#1b2a55';g.lineWidth=5;g.strokeRect(34,34,w-68,h-68);Lf(g,'Božena Malá',90,170,92,'yes','#c3151d');Lf(g,'VAŘÍ, KRÁJÍ A NAPOMÍNÁ',94,262,34,'osl','#1b2a55',{ls:6});Lf(g,'Úterý až neděle',94,430,44,'osl','#1b2a55');Lf(g,'od jedenácti, dokud je co jíst',94,494,38,'osl','#1b2a55');g.save();g.translate(700,300);engraving(g,300,260,'#33508e');g.restore()}else{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#d81c26');q.addColorStop(1,'#a80b14');g.fillStyle=q;g.fillRect(0,0,w,h);g.save();g.globalAlpha=.16;engraving(g,w,h,'#fff');g.restore();mark(g,w/2,h/2,1.22)}});
// Персонаж-календарь: тот же рисунок рук и ног, что у груши
export function kal(g,ph,o={}){const ol='#0e4a2b',body='#fffdf4';fill2='#ffd23e';g.save();const b=Math.sin(ph*2)*14,s=Math.sin(ph),c=Math.cos(ph);const f1=[90+s*110,400-Math.max(0,c)*80],f2=[-90-s*110,400-Math.max(0,-c)*80];
 limb(g,[[-90,220+b],[-120-s*40,310],[f2[0],f2[1]-50]],26,'#ff7a59',ol);shoe(g,f2[0],f2[1],s*.3,false,ol);limb(g,[[90,220+b],[120+s*40,300],[f1[0],f1[1]-50]],26,'#ff7a59',ol);shoe(g,f1[0],f1[1],-s*.3,false,ol);
 limb(g,[[-210,40+b],[-350,110+b+s*30],[-275,190+b-s*20]],24,'#ff7a59',ol);glove(g,-262,198+b-s*20,2.6,.95,'open',ol,true);
 g.translate(0,b);g.rotate(s*.05);
 g.fillStyle='#e9e2cc';g.strokeStyle=ol;g.lineWidth=12;g.lineJoin='round';g.save();g.rotate(.035);rr(g,-222,-262,462,540,34);g.fill();g.stroke();g.restore();
 const bp=new Path2D();bp.roundRect(-232,-280,464,540,34);g.fillStyle=body;g.fill(bp);g.save();g.clip(bp);g.fillStyle='#ff5a4a';g.fillRect(-240,-290,480,130);halftone(g,-240,-170,250,280,20,(x,y)=>cl((x*.8+y*.6-150)/30,0,7.4),ol);g.restore();g.lineWidth=13;g.stroke(bp);g.beginPath();g.moveTo(-232,-160);g.lineTo(232,-160);g.stroke();T(g,'PONDĚLÍ',0,-206,66,'dela','#fff');
 for(const x of[-150,-50,50,150]){g.fillStyle='#fff';g.lineWidth=9;rr(g,x-13,-322,26,78,13);g.fill();g.stroke()}
 for(const x of[-62,58]){g.fillStyle='#fff';g.lineWidth=9;g.beginPath();g.ellipse(x,-50,42,56,0,0,TAU);g.fill();g.stroke();g.fillStyle=ol;g.beginPath();g.ellipse(x+12,-40,20,30,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+20,-53,8,0,TAU);g.fill()}
 g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(-112,-118);g.lineTo(-38,-124);g.moveTo(26,-134);g.quadraticCurveTo(66,-148,104,-120);g.stroke();
 g.fillStyle='#7c1230';g.lineWidth=10;g.beginPath();g.moveTo(-100,62);g.quadraticCurveTo(0,86,106,46);g.quadraticCurveTo(88,162,4,160);g.quadraticCurveTo(-84,154,-100,62);g.fill();g.stroke();g.fillStyle='#ff7d9a';g.beginPath();g.ellipse(12,138,46,20,0,0,TAU);g.fill();g.restore();
 limb(g,[[212,20+b],[340,10+b],[312,-130+b+s*14]],24,'#ff7a59',ol);glove(g,314,-150+b+s*14,.12+s*.12,1.12,'peace',ol);g.restore()}
export const planArt=k=>cv(1100,1500,(g,w,h)=>{const o='#0e4a2b';if(k==0){g.fillStyle='#ffd23e';g.fillRect(0,0,w,h);halftone(g,0,900,w,h,44,(x,y)=>cl((y-900)/38,0,18),'#ff9d2e');fit(g,'TÝDEN',110,90,800,250,'dela',o);fit(g,'BEZ CHAOSU',110,380,800,140,'dela','#e3324f');g.save();g.translate(500,1010);g.scale(.98,.98);kal(g,.9);g.restore()}
 else{g.fillStyle='#fffdf4';g.fillRect(0,0,w,h);fit(g,'PLÁN',90,90,480,170,'dela','#e3324f');T(g,'co fakt stihnu',1010,190,46,'manx',o,{al:'right'});['Po','Út','St','Čt','Pá','So','Ne'].forEach((s,i)=>{const y=330+i*158;g.fillStyle=['#ffd23e','#ff9db8','#9be0c4','#a9c4ff','#ffb27a','#d9c2ff','#cfe58a'][i];rr(g,90,y,920,130,30);g.fill();g.lineWidth=8;g.strokeStyle=o;g.stroke();T(g,s,170,y+68,62,'dela',o);Lf(g,['nákup a sklad','fotky nových jídel','schůzka s účetní','večer pro hosty','plno, usmívat se','rodina','vypnout telefon'][i],270,y+68,46,'manx',o)})}});
// Кричащие визитки, вертикальные
export const loud=i=>cv(1024,1500,(g,w,h)=>{const o='#1c0f14';if(i==0){const q=g.createRadialGradient(w/2,h*.55,60,w/2,h*.5,1000);q.addColorStop(0,'#ffe36b');q.addColorStop(1,'#ff9a0c');g.fillStyle=q;g.fillRect(0,0,w,h);g.save();g.translate(w/2,h*.56);for(let k=0;k<28;k++){g.rotate(TAU/28);g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.moveTo(0,0);g.lineTo(-60,1300);g.lineTo(60,1300);g.fill()}g.restore();fit(g,'KŘUP',90,90,844,290,'wet','#d62a2a',{stroke:o,lw:34});g.save();g.translate(512,850);g.scale(1.28,1.28);monster(g,{m1:'#e0a04a',m2:'#9a5418',eye:'#2fb7ff'});g.restore();g.save();g.translate(512,1330);g.rotate(-.04);g.fillStyle=o;rr(g,-380,-68,760,136,24);g.fill();T(g,'PEKÁRNA NA ROHU',0,4,62,'dela','#fff');g.restore()}
 else if(i==1){g.fillStyle='#1b2dff';g.fillRect(0,0,w,h);for(let k=0;k<26;k++){g.strokeStyle=k%3?'#ff5ec4':'#ffd9f2';g.lineWidth=20;g.beginPath();for(let y=380;y<h+40;y+=18)g.lineTo(-20+k*44+Math.sin(y*.0085+k*.16)*86,y);g.stroke()}g.save();g.translate(512,930);g.fillStyle='#ffe0c8';g.strokeStyle=o;g.lineWidth=16;g.beginPath();g.ellipse(0,20,196,250,0,0,TAU);g.fill();g.stroke();for(const x of[-78,78]){g.fillStyle=o;rr(g,x-70,-70,140,104,34);g.fill();g.fillStyle='#ff5ec4';rr(g,x-54,-56,108,34,14);g.fill()}g.fillStyle='#e0245e';g.beginPath();g.moveTo(-70,140);g.quadraticCurveTo(-30,104,0,128);g.quadraticCurveTo(30,104,70,140);g.quadraticCurveTo(0,212,-70,140);g.fill();g.stroke();g.strokeStyle='#ff5ec4';g.lineWidth=34;g.lineCap='round';for(let k=-5;k<=5;k++){g.beginPath();g.moveTo(k*34,-236);g.bezierCurveTo(k*60,-330,k*70+60,-250,k*52,-160-Math.abs(k)*-10);g.stroke()}g.restore();fit(g,'VLNA',90,90,844,280,'dela','#fff');g.fillStyle='#fff';rr(g,212,1320,600,120,60);g.fill();T(g,'kadeřnictví',512,1382,62,'manx','#1b2dff')}
 else{g.fillStyle='#0f5a3c';g.fillRect(0,0,w,h);const r=rng(6);for(let k=0;k<30;k++){const a=k*2.39996,R=60+Math.sqrt(k)*92,x=512+Math.cos(a)*R,y=860+Math.sin(a)*R,s=70+r()*66;g.save();g.translate(x,y);g.rotate(a);for(let n=0;n<2;n++)for(let m=0;m<7;m++){g.rotate(TAU/7+n*.2);g.fillStyle=[['#ff8fb3','#ffc2d6'],['#ff5a5f','#ff9a8f'],['#fff0d9','#ffd9b0']][k%3][n];g.strokeStyle='#0b2e20';g.lineWidth=5;g.beginPath();g.ellipse(0,-s*(n?.38:.66),s*(n?.24:.36),s*(n?.38:.6),0,0,TAU);g.fill();g.stroke()}g.fillStyle='#ffc531';g.beginPath();g.arc(0,0,s*.22,0,TAU);g.fill();g.stroke();g.restore()}g.fillStyle='#0f5a3c';g.fillRect(0,0,w,330);T(g,'Pivoňka',512,190,226,'yes','#ffd9e4');g.fillStyle='#ffd9e4';rr(g,182,1330,660,116,58);g.fill();T(g,'květiny s dovozem',512,1390,56,'manx','#0f5a3c')}});
export const freshMenu=()=>cv(1024,1450,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#fffef0');q.addColorStop(1,'#f3ffc9');g.fillStyle=q;g.fillRect(0,0,w,h);halftone(g,0,1080,w,h,44,(x,y)=>cl((y-1090)/22,0,20),'#5cb81e');g.save();g.translate(512,235);g.rotate(-.04);fit(g,'ČERSTVÉ',-440,-150,880,180,'dela','#0f4a1c');fit(g,'MENU',-440,60,880,250,'dela','#ff4b1f');g.restore();
 ['Krém z cuket|79','Salát s kozím sýrem|149','Grilovaný pstruh|229','Limonáda z okurky|65'].forEach((s,i)=>{const[a,b]=s.split('|'),y=680+i*108;Lf(g,a,80,y,50,'manx','#0f4a1c');T(g,b+' Kč',944,y,52,'manx','#ff4b1f',{al:'right'});g.fillStyle='rgba(15,74,28,.2)';g.fillRect(80,y+48,864,4)});g.fillStyle='#0f4a1c';rr(g,262,1240,500,120,60);g.fill();T(g,'dnes od 11:00',512,1302,56,'manx','#fff')});
export const calcDisp=(t,k)=>cv(900,300,g=>{g.fillStyle='#cfe3b4';g.fillRect(0,0,900,300);Lf(g,t,34,66,50,'man','#33402a');T(g,k,866,190,146,'osw','#182210',{al:'right'})});
