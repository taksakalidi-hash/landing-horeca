'use strict';
/* Безумная кухня. Поле 420x740 условных единиц, стрельба идёт, когда герой стоит. */
const W=420,H=740,L=12,R=408,T=112,B=728,INK='#2a1626',TAU=Math.PI*2;
const $=i=>document.getElementById(i),cv=$('c'),ctx=cv.getContext('2d');
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Сохранения ---------- */
const KEY='crazy-kitchen-v1';
let save={bank:0,best:0,wins:0,up:[0,0,0],mute:false,run:null};
try{save=Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
const UPS=[['Здоровье','+12'],['Урон','+6%'],['Чаевые','+10%']];
const upCost=i=>Math.round(40*1.45**save.up[i]);

/* ---------- Способности ---------- */
const ic=s=>`<svg viewBox="0 0 48 48" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`;
const knife=(x=0,r=0)=>`<g transform="translate(${x}) rotate(${r} 24 24)"><path d="M20 28V10q0-6 8-6v24z" fill="#fff"/><path d="M20 28h8v15h-8z" fill="#e23a2e"/></g>`;
const AB={
 multi:{n:'Двойная порция',d:'Ещё один нож вперёд',c:'#ffc93c',max:3,i:knife(-8)+knife(8)},
 fan:{n:'Веер',d:'Два ножа по диагонали',c:'#7fd6c9',max:2,i:knife(-9,-28)+knife(9,28)},
 back:{n:'Глаза на затылке',d:'Нож летит и за спину',c:'#c9a6e8',max:2,i:knife(-9)+knife(9,180)},
 fire:{n:'Острый соус',d:'Ножи поджигают врагов',c:'#ff9a76',max:3,i:'<path d="M24 4q14 14 12 26a12 12 0 0 1-24 0q0-8 6-13 0 6 4 7 5-9 2-20z" fill="#e23a2e"/><path d="M24 24q7 7 5 13a5 5 0 0 1-10 0q0-6 5-13z" fill="#ffc93c"/>'},
 ice:{n:'Молочный шейк',d:'Ножи замедляют врагов',c:'#a9dcf5',max:2,i:'<path d="M27 14l5-10" /><path d="M12 14h24l-4 30H16z" fill="#fff"/><path d="M14 26h20l-2 18H16z" fill="#ff9ec0"/><path d="M10 14h28" stroke-width="5"/>'},
 rico:{n:'Рикошет',d:'Нож отскакивает во второго врага',c:'#ffc93c',max:2,i:'<path d="M6 40L22 12l10 22L42 8M42 8l-9 3M42 8l1 9"/><circle cx="22" cy="12" r="6" fill="#e23a2e"/><circle cx="32" cy="34" r="6" fill="#e23a2e"/>'},
 wall:{n:'Кафельный отскок',d:'Ножи отлетают от стен',c:'#7fd6c9',max:1,i:'<path d="M34 4h10v40H34z" fill="#fff"/><path d="M34 17h10M34 31h10M8 8l24 16L8 40M8 40l9-2M8 40l3-9"/>'},
 speed:{n:'Быстрая нарезка',d:'Скорость атаки +20%',c:'#ff9a76',max:4,i:'<path d="M5 36h38v7H5z" fill="#d98b43"/><path d="M14 30h24V10q-20 0-24 20z" fill="#fff"/><path d="M4 12h9M4 20h6"/>'},
 dmg:{n:'Свежая заточка',d:'Урон +25%',c:'#a9dcf5',max:5,i:'<path d="M10 38L30 6q8 6 4 14L18 42z" fill="#fff"/><path d="M38 28l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffc93c"/>'},
 hp:{n:'Наваристый борщ',d:'Максимум здоровья +30',c:'#ff9a76',max:5,i:'<path d="M4 22h40q0 20-20 20T4 22z" fill="#fff"/><ellipse cx="24" cy="22" rx="20" ry="7" fill="#b3203c"/><path d="M19 21q5-5 10 0-4 4-10 0z" fill="#fff"/><path d="M16 11q-4-4 0-8M30 11q-4-4 0-8"/>'},
 crit:{n:'Секретный приём',d:'Шанс двойного урона +15%',c:'#c9a6e8',max:3,i:'<path d="M24 3l5 12 13-3-7 11 9 9-13 1-2 12-9-9-11 6 3-13L2 21l13-3z" fill="#ffc93c"/><path d="M24 16v10M24 32v1" stroke-width="5"/>'},
 pan:{n:'Летающая сковорода',d:'Кружит рядом и бьёт врагов',c:'#ffc93c',max:3,i:'<path d="M28 28l15 15" stroke-width="8"/><circle cx="19" cy="19" r="15" fill="#5b4a5c"/><circle cx="19" cy="19" r="10" fill="#fff"/><circle cx="20" cy="19" r="4.5" fill="#ffc93c"/>'},
 move:{n:'Двойной эспрессо',d:'Скорость бега +12%',c:'#d9b48f',max:3,i:'<path d="M34 21q10-1 9 7t-11 7"/><path d="M7 18h28v12q0 11-14 11T7 30z" fill="#fff"/><ellipse cx="21" cy="18" rx="14" ry="5" fill="#6b3a22"/><path d="M16 9q-3-3 0-6M26 9q-3-3 0-6"/>'},
 pierce:{n:'Шампур',d:'Ножи пробивают врагов насквозь',c:'#ff9a76',max:1,i:'<path d="M5 43L44 4"/><circle cx="15" cy="33" r="7" fill="#e23a2e"/><circle cx="24" cy="24" r="7" fill="#ffc93c"/><circle cx="33" cy="15" r="7" fill="#4caf50"/>'},
 leech:{n:'Дегустация',d:'Каждый побеждённый враг лечит на 3',c:'#a9dcf5',max:2,i:'<path d="M24 43Q4 30 5 17 7 6 17 7q5 1 7 6 2-5 7-6 10-1 12 10 1 13-19 26z" fill="#e23a2e"/><path d="M24 18v14M17 25h14" stroke="#fff" stroke-width="4"/>'},
 heal:{n:'Обед персонала',d:'Восстановить 45% здоровья',c:'#7fd6c9',max:99,i:'<ellipse cx="24" cy="30" rx="21" ry="10" fill="#fff"/><path d="M10 28q0-16 14-16t14 16q-14 6-28 0z" fill="#d98b43"/><path d="M18 18l3 7M26 17l3 7"/>'}
};

/* ---------- Звук ---------- */
let ac=null,master,noiseBuf,mTimer=0,mStep=0,mNext=0;
function audioOn(){
 if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
 try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 master=ac.createGain();master.gain.value=save.mute?0:.5;master.connect(ac.destination);
 noiseBuf=ac.createBuffer(1,ac.sampleRate*.4,ac.sampleRate);
 const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 mNext=ac.currentTime+.1;mTimer=setInterval(music,60);
}
function tone(f,f2,t,v,type='triangle',at=0){
 const s=(at||ac.currentTime),o=ac.createOscillator(),g=ac.createGain();
 o.type=type;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),s+t);
 g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+t);o.connect(g).connect(master);o.start(s);o.stop(s+t);
}
function noise(t,v,f,at=0){
 const s=(at||ac.currentTime),n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();
 n.buffer=noiseBuf;b.type='bandpass';b.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+t);
 n.connect(b).connect(g).connect(master);n.start(s);n.stop(s+t);
}
const SFX={
 shoot:()=>noise(.07,.22,3800),hit:()=>{tone(320,140,.07,.16,'square')},
 die:()=>{noise(.2,.5,700);tone(240,60,.2,.3)},hurt:()=>tone(200,70,.25,.45,'sawtooth'),
 coin:()=>tone(1050,1500,.08,.1),heal:()=>{tone(520,520,.1,.2);tone(780,780,.18,.2,'triangle',ac.currentTime+.09)},
 slam:()=>{tone(110,30,.4,.8,'sine');noise(.3,.6,250)},
 pick:()=>[523,659,784].forEach((f,i)=>tone(f,f,.16,.22,'triangle',ac.currentTime+i*.07)),
 door:()=>[392,523,659,784].forEach((f,i)=>tone(f,f,.2,.2,'triangle',ac.currentTime+i*.09)),
 lose:()=>[440,370,311,220].forEach((f,i)=>tone(f,f*.96,.32,.3,'triangle',ac.currentTime+i*.2)),
 win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,f,.22,.3,'triangle',ac.currentTime+i*.12))
};
const sLast={};
function sfx(n){if(!ac||save.mute||ac.state!=='running')return;const t=ac.currentTime;if(t-(sLast[n]||0)<.04)return;sLast[n]=t;SFX[n]()}
const BASS=[0,0,7,0,3,3,10,3,5,5,12,5,7,7,2,7],MEL=[12,-1,15,-1,19,15,-1,12,17,-1,15,-1,14,-1,-1,-1,12,-1,15,19,-1,22,-1,19,17,15,-1,14,-1,12,-1,-1];
function music(){
 if(save.mute||ac.state!=='running'||state!=='play'){mNext=ac.currentTime+.05;return}
 const boss=G&&G.boss,sp=boss?.105:.125;
 while(mNext<ac.currentTime+.18){
  const root=boss?98:110,b=BASS[(mStep>>1)%16],m=MEL[mStep%32];
  if(mStep%2===0)tone(root/2*2**(b/12),root/2*2**(b/12),.17,.2,'triangle',mNext);
  if(m>=0&&mStep%128>31)tone(root*2*2**(m/12),root*2*2**(m/12),.13,.05,'square',mNext);
  if(mStep%4===2)noise(.04,.07,7000,mNext);if(mStep%8===0)tone(130,45,.12,.3,'sine',mNext);if(mStep%8===4)noise(.09,.13,1800,mNext);
  mStep++;mNext+=sp;
 }
}

/* ---------- Комнаты ---------- */
const LAY=[
 [['c',62,360,92,42],['c',266,360,92,42]],
 [['s',160,330,100,56],['b',44,500,44,40],['b',332,500,44,40]],
 [['c',12,300,130,42],['c',278,450,130,42]],
 [['b',88,250,46,40],['b',286,250,46,40],['b',88,480,46,40],['b',286,480,46,40]],
 [['s',160,270,100,56],['c',56,430,46,110],['c',318,430,46,110]],
 [['c',110,390,200,42]],
 [['b',40,430,44,40],['b',336,430,44,40]]
];
// Каждая комната: раскладка и волны врагов. t помидор, k краб, d тесто, h халапеньо, o лук, e яйцо
const ROOMS=[[0,'ttt'],[1,'ttk','tt'],[2,'dtt','k'],[3,'hhk','tt'],[6,'P'],[4,'oett'],[1,'hhe','kd'],[5,'ookk','tt'],[3,'dehh','oke'],[6,'Q']];
const T_={t:'tomato',k:'crab',d:'dough',h:'chili',o:'onion',e:'egg',P:'pelmen',Q:'burger'};
const DEF={
 tomato:{hp:48,r:15,v:92,dmg:13,tips:2,col:'#e23a2e'},crab:{hp:66,r:16,v:60,dmg:13,tips:3,col:'#ff8a3c'},
 dough:{hp:95,r:18,v:42,dmg:15,tips:2,col:'#f3dcae'},doughy:{hp:34,r:11,v:74,dmg:9,tips:1,col:'#f3dcae'},
 chili:{hp:62,r:14,v:54,dmg:19,tips:3,col:'#4caf50'},onion:{hp:100,r:17,v:0,dmg:12,tips:4,col:'#a85cc4'},
 egg:{hp:66,r:15,v:50,dmg:15,tips:3,col:'#fff'},
 pelmen:{hp:1500,r:40,v:46,dmg:20,tips:45,col:'#f3dcae',boss:'Царь-пельмень'},burger:{hp:4200,r:46,v:50,dmg:22,tips:90,col:'#d98b43',boss:'Бургерзилла'}
};
const THEMES=[
 {a:'#24a89d',b:'#1c978d',g:'#178278',wall:'#ffc93c',wl:'#eeb22a',trim:'#e23a2e'},
 {a:'#6b3a68',b:'#5f315c',g:'#50284e',wall:'#ff7a45',wl:'#ea6533',trim:'#ffc93c'},
 {a:'#3c7fc0',b:'#3473b1',g:'#2a639c',wall:'#f7f3ea',wl:'#ddd6c8',trim:'#e23a2e'}
];

/* ---------- Состояние ---------- */
let state='menu',G=null,time=0,shake=0,wipe=0,wipeTo=null;
const P={x:210,y:650,r:13,hp:100,face:1,walk:0,cd:0,inv:0,mv:0,thr:0,flash:0};
const newRun=()=>({room:1,ab:{},tips:0,kills:0,hp:null});
function calc(){
 const a=G.run.ab,n=k=>a[k]||0;
 G.st={dmg:21*(1+.25*n('dmg'))*(1+.06*save.up[1])*(n('multi')?.9**n('multi'):1),rate:.52/(1+.2*n('speed')),max:120+12*save.up[0]+30*n('hp'),
  mv:172*(1+.12*n('move')),front:1+n('multi'),fan:n('fan'),back:n('back'),fire:n('fire'),ice:n('ice'),rico:n('rico'),wall:n('wall')*2,crit:.05+.15*n('crit'),pan:n('pan'),pierce:n('pierce'),leech:3*n('leech')};
}
function startRun(run){
 G={run,en:[],pb:[],eb:[],lob:[],fx:[],num:[],coin:[],obs:[],waves:[],boss:null,open:false,done:false,panA:0,clearT:0};
 calc();P.hp=run.hp??G.st.max;startRoom();setState('play');
}
function startRoom(){
 const run=G.run,i=(run.room-1)%10,shift=Math.floor((run.room-1)/10),def=ROOMS[i];
 run.hp=P.hp;save.run=JSON.parse(JSON.stringify(run));store();
 G.mult=(1+.11*i)*1.8**shift;G.hurt=(1+.05*i)*1.3**shift;G.shift=shift;
 G.obs=LAY[def[0]].map(([k,x,y,w,h])=>({k,x,y,w,h}));
 G.waves=def.slice(1);G.en=[];G.pb=[];G.eb=[];G.lob=[];G.coin=[];G.num=[];G.fx=[];G.boss=null;G.open=G.done=false;G.clearT=0;
 Object.assign(P,{x:210,y:672,cd:.4,inv:1});
 G.th=THEMES[Math.floor((run.room-1)/5)%3];paintFloor();spawnWave();hud();
}
function free(x,y,r){return x>L+r&&x<R-r&&y>T+r&&y<B-r&&!G.obs.some(o=>x>o.x-r&&x<o.x+o.w+r&&y>o.y-r&&y<o.y+o.h+r)}
function spawnWave(){
 for(const c of G.waves.shift()){
  let x=210,y=240,r=DEF[T_[c]].r;
  if(!DEF[T_[c]].boss)for(let k=0;k<60;k++){x=rnd(L+30,R-30);y=rnd(T+30,T+340);if(free(x,y,r+6)&&Math.hypot(x-P.x,y-P.y)>170&&!G.en.some(e=>dist(e,{x,y})<44))break}
  spawn(T_[c],x,y,.7+rnd(.3));
 }
}
function spawn(k,x,y,t=.5){
 const d=DEF[k],hp=d.hp*(d.boss?(1.8**G.shift):G.mult);
 const e={k,x,y,r:d.r,hp,max:hp,v:d.v,dmg:d.dmg,born:t,b0:t,cd:rnd(.6,1.6),st:'',t:0,sq:0,flash:0,burn:0,bt:0,slow:0,kx:0,ky:0,ph:rnd(9),side:Math.random()<.5?-1:1,z:0,a:0,pan:0,n:0};
 G.en.push(e);if(d.boss)G.boss=e;return e;
}

/* ---------- Физика ---------- */
function move(o,dx,dy){
 o.x+=dx;for(const b of G.obs)if(hitR(o,b)){o.x=dx>0?b.x-o.r:b.x+b.w+o.r}
 o.y+=dy;for(const b of G.obs)if(hitR(o,b)){o.y=dy>0?b.y-o.r:b.y+b.h+o.r}
 o.x=clamp(o.x,L+o.r,R-o.r);
 const door=o===P&&G.open&&o.x>176&&o.x<244;o.y=clamp(o.y,door?T-30:T+o.r,B-o.r);
}
const hitR=(o,b)=>o.x+o.r>b.x&&o.x-o.r<b.x+b.w&&o.y+o.r>b.y&&o.y-o.r<b.y+b.h;
const inBox=(x,y,m=0)=>G.obs.find(b=>x>b.x-m&&x<b.x+b.w+m&&y>b.y-m&&y<b.y+b.h+m);
function sees(a,b,m=3){const d=dist(a,b),n=Math.ceil(d/9);for(let i=1;i<n;i++)if(inBox(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,m))return false;return true}
// Карта расстояний до героя (клетка 10): по ней враги обходят столы
const GC=42,GR=74;let flow=null,flowT=-9;
function flowMap(){
 if(flow&&time-flowT<.2&&time>=flowT)return flow;flowT=time;flow=new Int16Array(GC*GR).fill(-1);
 const s=Math.floor(P.y/10)*GC+Math.floor(P.x/10),q=[s];flow[s]=0;
 for(let i=0;i<q.length;i++){const n=q[i],x=n%GC,y=(n/GC)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const m=(y+dy)*GC+x+dx;if(x+dx<0||x+dx>=GC||y+dy<0||y+dy>=GR||flow[m]>=0)continue;if(flow[n]>3&&!free((x+dx)*10+5,(y+dy)*10+5,18))continue;if(flow[n]<=3&&inBox((x+dx)*10+5,(y+dy)*10+5))continue;flow[m]=flow[n]+1;q.push(m)}}
 return flow;
}
function steer(e,to,v,dt){
 let a=ang(e,to);
 if(to===P&&!DEF[e.k].boss&&!sees(e,P,e.r)){
  const f=flowMap(),x=Math.floor(e.x/10),y=Math.floor(e.y/10);let best=1e9;
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const q=x+i,w=y+j;if(q<0||q>=GC||w<0||w>=GR)continue;const d=f[w*GC+q];if(d<0)continue;const px=q*10+5,py=w*10+5,s=d*10+Math.hypot(px-e.x,py-e.y);if(Math.hypot(px-e.x,py-e.y)>4&&s<best&&sees(e,{x:px,y:py},e.r-4)){best=s;a=Math.atan2(py-e.y,px-e.x)}}
 }
 move(e,Math.cos(a)*v*dt,Math.sin(a)*v*dt);e.a=a;
}
function shot(e,a,v,k,dmg=e.dmg,r=6){G.eb.push({x:e.x,y:e.y-4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,k,dmg,r,t:0})}
function lob(e,x,y,T0=1.05,r=34,k='yolk'){G.lob.push({x0:e.x,y0:e.y-20,x:clamp(x,L+16,R-16),y:clamp(y,T+16,B-16),t:0,T:T0,r,k,dmg:e.dmg})}
function ring(e,n,off,v,k){for(let i=0;i<n;i++)shot(e,off+i*TAU/n,v,k,e.dmg*.8)}
function burst(x,y,c,n=10,v=130){for(let i=0;i<n;i++){const a=rnd(TAU),s=rnd(.3,1)*v;G.fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-50,r:rnd(2,5.5),c,t:0,T:rnd(.3,.65)})}if(G.fx.length>220)G.fx.splice(0,G.fx.length-220)}
function say(x,y,s,c,big){G.num.push({x:x+rnd(-8,8),y,s,c,t:0,big})}

/* ---------- Удары ---------- */
function hurtEnemy(e,d,o={}){
 if(e.dead||e.born>0)return;
 const cr=!o.dot&&Math.random()<G.st.crit;if(cr)d*=2;
 e.hp-=d;e.flash=o.dot?0:.09;say(e.x,e.y-e.r-12,Math.round(d),o.dot?'#ffb27a':cr?'#ffc93c':'#fff',cr);
 if(!o.dot){sfx('hit');e.sq=.16;if(o.a!==undefined&&!DEF[e.k].boss){e.kx+=Math.cos(o.a)*95;e.ky+=Math.sin(o.a)*95}
  if(G.st.fire){e.burn=2;e.bd=G.st.dmg*.22*G.st.fire}if(G.st.ice)e.slow=1.4}
 if(e.hp<=0)kill(e);
}
function kill(e){
 const d=DEF[e.k];e.dead=true;G.run.kills++;sfx('die');burst(e.x,e.y,d.col,d.boss?60:14,d.boss?300:150);splat(e.x,e.y,d.col,e.r);
 if(e.k==='dough')for(const s of[-1,1]){const c=spawn('doughy',clamp(e.x+s*16,L+14,R-14),e.y,.12);if(inBox(c.x,c.y,c.r)){c.x=e.x;c.y=e.y}}
 for(let i=0;i<d.tips;i+=d.boss?6:1)G.coin.push({x:e.x,y:e.y,vx:rnd(-90,90),vy:rnd(-90,90),v:d.boss?6:1,k:'coin'});
 if(!d.boss&&Math.random()<.07)G.coin.push({x:e.x,y:e.y,vx:rnd(-60,60),vy:rnd(-60,60),k:'heart'});
 if(G.st.leech)heal(G.st.leech);
 if(d.boss){G.boss=null;shake=14;G.eb=[];G.lob=[];sfx('slam');for(const q of G.en)if(q!==e&&!q.dead){q.born=0;q.hp=0;kill(q)}}
}
function heal(n){const h=Math.min(n,G.st.max-P.hp);if(h>0){P.hp+=h;say(P.x,P.y-46,'+'+Math.round(h),'#8df08f')}}
function hurtMe(d){
 if(P.inv>0||G.done)return;d=Math.round(d*G.hurt);P.hp-=d;P.inv=.65;P.flash=.12;shake=Math.max(shake,7);sfx('hurt');say(P.x,P.y-46,'-'+d,'#ff7a6b',true);burst(P.x,P.y-10,'#fff',6);
 if(P.hp<=0)finish(false);
}

/* ---------- Мозги врагов ---------- */
const AI={
 tomato(e,dt){ // прыгает к герою
  e.t-=dt;if(e.t<=0){e.t=.86;e.n=.46}
  if(e.n>0){e.n-=dt;e.z=Math.sin(clamp(e.n/.46,0,1)*Math.PI)*16;steer(e,P,e.v*1.75,dt)}else e.z=0},
 crab(e,dt){ // бегает боком и плюётся пузырями
  if(e.st==='aim'){e.t-=dt;if(e.t<=0){e.st='';e.cd=rnd(1.7,2.5);const a=ang(e,P);for(const o of[-.28,0,.28])shot(e,a+o,150,'bub')}return}
  const x0=e.x;move(e,e.side*e.v*1.3*dt,Math.sin(time*1.6+e.ph)*e.v*.55*dt);if(Math.abs(e.x-x0)<.01)e.side*=-1;
  if(e.cd<=0){e.st='aim';e.t=.45}},
 dough(e,dt){steer(e,P,e.v,dt)},doughy(e,dt){steer(e,P,e.v,dt)},
 chili(e,dt){ // целится и несётся по прямой
  if(e.st==='aim'){e.t-=dt;if(e.t>.2)e.a=ang(e,P);if(e.t<=0){e.st='run';e.t=.62}}
  else if(e.st==='run'){e.t-=dt;const x=e.x,y=e.y,s=e.v*7.5*dt;move(e,Math.cos(e.a)*s,Math.sin(e.a)*s);if(Math.random()<.5)G.fx.push({x:e.x,y:e.y,vx:0,vy:-30,r:5,c:'#ffc93c',t:0,T:.3});
   if(e.t<=0||Math.hypot(e.x-x,e.y-y)<s*.3){e.st='';e.cd=rnd(1.2,2)}}
  else{steer(e,P,e.v,dt);if(e.cd<=0&&sees(e,P)){e.st='aim';e.t=.75}}},
 onion(e){if(e.cd<=0){e.cd=2.3;e.sq=.3;e.n++;ring(e,8,e.n%2*TAU/16,112,'tear')}},
 egg(e,dt){const d=dist(e,P);if(d<150)steer(e,{x:e.x*2-P.x,y:e.y*2-P.y},e.v,dt);else if(d>270)steer(e,P,e.v,dt);
  if(e.cd<=0){e.cd=rnd(2,2.8);e.sq=.3;lob(e,P.x,P.y)}},
 jump(e,dt){ // общий прыжок боссов: тень едет за героем, затем удар
  e.t-=dt;const p=1-e.t/1.15;
  if(p<.72){const k=1-Math.pow(.02,dt);e.x+=(clamp(P.x,L+e.r,R-e.r)-e.x)*k;e.y+=(clamp(P.y,T+e.r,B-e.r)-e.y)*k}
  e.z=p<.25?p/.25*230:p<.82?230:230*(1-(p-.82)/.18);
  if(e.t<=0){e.z=0;e.st='';e.cd=e.rage?.6:1;e.sq=.35;shake=11;sfx('slam');burst(e.x,e.y+e.r*.5,'#fff',18,220);
   if(dist(e,P)<e.r+22)hurtMe(e.dmg);G.obs=G.obs.filter(b=>{const h=hitR(e,b);if(h)burst(b.x+b.w/2,b.y+b.h/2,'#d98b43',20,220);return!h});return true}},
 pelmen(e,dt){
  e.rage=e.hp<e.max*.5;
  if(e.st==='jump'){if(AI.jump(e,dt))ring(e,e.rage?14:10,rnd(1),120,'cream');return}
  steer(e,P,e.v*(e.rage?1.35:1),dt);
  if(e.cd<=0){const m=e.n++%3;
   if(m===0){e.st='jump';e.t=1.15}
   else if(m===1){e.cd=1.7;e.sq=.35;for(let i=0;i<(e.rage?7:5);i++)lob(e,P.x+(i?rnd(-120,120):0),P.y+(i?rnd(-120,120):0),1.1+i*.1,32,'cream')}
   else{e.cd=1.5;e.sq=.35;if(G.en.length<5)for(const s of[-1,1])spawn('doughy',clamp(e.x+s*60,L+20,R-20),clamp(e.y+30,T+20,B-20),.5);else ring(e,12,0,120,'cream')}}},
 burger(e,dt){
  e.rage=e.hp<e.max*.5;
  if(e.st==='jump'){if(AI.jump(e,dt))ring(e,e.rage?16:12,rnd(1),130,'fry');return}
  if(e.st==='spin'){e.t-=dt;e.bt2=(e.bt2||0)-dt;if(e.bt2<=0){e.bt2=.24;e.a+=.27*e.side;const n=e.rage?6:5;ring(e,n,e.a,122,'fry')}if(e.t<=0){e.st='';e.cd=1}return}
  if(e.st==='spray'){e.t-=dt;e.bt2=(e.bt2||0)-dt;if(e.bt2<=0){e.bt2=.11;shot(e,ang(e,P)+Math.sin(e.t*5)*.5,205,'ketch',e.dmg*.7,7)}if(e.t<=0){e.st='';e.cd=.9}return}
  steer(e,P,e.v*(e.rage?1.4:1),dt);
  if(e.cd<=0){const m=e.n++%5;e.side=Math.random()<.5?-1:1;
   if(m===0||m===3){e.st='jump';e.t=1.15}else if(m===1){e.st='spin';e.t=e.rage?2.6:2}else if(m===2){e.st='spray';e.t=1.6}
   else{e.cd=1.2;e.sq=.35;if(G.en.length<4)for(const s of[-1,1])spawn(e.rage&&s>0?'chili':'tomato',clamp(e.x+s*70,L+20,R-20),clamp(e.y+20,T+20,B-20),.6);for(let i=0;i<4;i++)lob(e,P.x+rnd(-90,90),P.y+rnd(-90,90),1+i*.15,32,'yolk')}}}
};

/* ---------- Шаг игры ---------- */
const keys={},joy={on:false,x0:0,y0:0,x:0,y:0,id:null};
function input(){
 let x=0,y=0;
 if(joy.on){x=joy.x-joy.x0;y=joy.y-joy.y0;const d=Math.hypot(x,y);if(d<9)return[0,0];const k=Math.min(1,d/38)/d;return[x*k,y*k]}
 if(keys.ArrowLeft||keys.KeyA)x--;if(keys.ArrowRight||keys.KeyD)x++;if(keys.ArrowUp||keys.KeyW)y--;if(keys.ArrowDown||keys.KeyS)y++;
 const d=Math.hypot(x,y)||1;return[x/d,y/d];
}
function target(){let b=null,s=1e9;for(const e of G.en){if(e.dead||e.born>0||e.z>40)continue;const d=dist(e,P)+(sees(P,e)?0:900);if(d<s){s=d;b=e}}return b}
function throwKnives(t){
 const s=G.st,a=ang(P,{x:t.x,y:t.y-4});P.face=Math.cos(a)<0?-1:1;P.thr=.16;sfx('shoot');
 const add=(q,o=0)=>G.pb.push({x:P.x+Math.cos(q)*12-Math.sin(q)*o,y:P.y-8+Math.sin(q)*12+Math.cos(q)*o,vx:Math.cos(q)*430,vy:Math.sin(q)*430,rico:s.rico,wall:s.wall,pierce:s.pierce,dmg:s.dmg,hit:new Set(),t:0});
 for(let i=0;i<s.front;i++)add(a,(i-(s.front-1)/2)*13);
 for(let i=1;i<=s.fan;i++){add(a+i*.42);add(a-i*.42)}
 for(let i=0;i<s.back;i++)add(a+Math.PI,(i-(s.back-1)/2)*13);
}
const alive=a=>a.filter(o=>!o.dead);
function step(dt){
 time+=dt;const s=G.st;
 // герой
 const[mx,my]=input();P.mv=Math.hypot(mx,my);
 for(const k of['inv','cd','thr','flash'])P[k]=Math.max(0,P[k]-dt);
 if(P.mv>.05){move(P,mx*s.mv*dt,my*s.mv*dt);P.walk+=dt*12;if(Math.abs(mx)>.1)P.face=mx<0?-1:1;P.cd=Math.max(P.cd,.07)}
 else{P.walk=0;const t=target();if(t){P.face=t.x<P.x?-1:1;if(P.cd<=0){P.cd=s.rate;throwKnives(t)}}}
 // сковородки
 if(s.pan){G.panA+=dt*3.1;for(let i=0;i<s.pan;i++){const a=G.panA+i*TAU/s.pan,x=P.x+Math.cos(a)*54,y=P.y-6+Math.sin(a)*54;
  for(const e of G.en)if(e.z<30&&time>e.pan&&Math.hypot(e.x-x,e.y-y)<e.r+13){e.pan=time+.45;hurtEnemy(e,s.dmg*.8,{a})}}}
 // враги
 for(const e of G.en){
  if(e.dead)continue;if(e.born>0){e.born-=dt;continue}
  e.flash=Math.max(0,e.flash-dt);e.sq=Math.max(0,e.sq-dt);
  if(e.burn>0){e.burn-=dt;e.bt-=dt;if(e.bt<=0){e.bt=.4;hurtEnemy(e,e.bd,{dot:true});if(e.dead)continue}}
  const f=e.slow>0?(e.slow-=dt,1-.25*(s.ice||1)):1;
  if(e.kx||e.ky){move(e,e.kx*dt,e.ky*dt);const k=Math.pow(.0008,dt);e.kx*=k;e.ky*=k;if(Math.abs(e.kx)+Math.abs(e.ky)<2)e.kx=e.ky=0}
  e.cd-=dt*f;AI[e.k](e,dt*f);
  if(e.z<24&&dist(e,P)<e.r+P.r-3)hurtMe(e.dmg);
  for(const o of G.en)if(o!==e&&!o.dead&&o.born<=0&&!DEF[e.k].boss){const d=dist(e,o),m=(e.r+o.r)*.85;if(d<m&&d>.1)move(e,(e.x-o.x)/d*40*dt,(e.y-o.y)/d*40*dt)}
 }
 // ножи
 for(const b of G.pb){
  b.t+=dt;b.x+=b.vx*dt;if(b.x<L||b.x>R||inBox(b.x,b.y))wallHit(b,'x',dt);
  if(b.dead)continue;b.y+=b.vy*dt;if(b.y<T-8||b.y>B||inBox(b.x,b.y))wallHit(b,'y',dt);
  if(b.dead)continue;if(b.t>2.5)b.dead=true;
  for(const e of G.en){if(e.dead||e.born>0||e.z>40||b.hit.has(e))continue;
   if(Math.hypot(e.x-b.x,e.y-6-b.y)<e.r+7){b.hit.add(e);hurtEnemy(e,b.dmg,{a:Math.atan2(b.vy,b.vx)});
    if(b.rico>0){const n=G.en.filter(q=>!q.dead&&q.born<=0&&!b.hit.has(q)&&dist(q,b)<230).sort((p,q)=>dist(p,b)-dist(q,b))[0];if(n){b.rico--;b.dmg*=.75;const a=ang(b,n);b.vx=Math.cos(a)*430;b.vy=Math.sin(a)*430;break}}
    if(b.pierce)b.dmg*=.75;else b.dead=true;break}}
 }
 // снаряды врагов
 for(const b of G.eb){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<L||b.x>R||b.y<T||b.y>B||inBox(b.x,b.y+4)){b.dead=true;burst(b.x,b.y,BUL[b.k],3,60);continue}
  if(Math.hypot(b.x-P.x,b.y-P.y+6)<b.r+P.r-3){b.dead=true;hurtMe(b.dmg)}}
 for(const o of G.lob){o.t+=dt;if(o.t>=o.T){o.dead=true;burst(o.x,o.y,BUL[o.k],10,130);splat(o.x,o.y,BUL[o.k],12);if(Math.hypot(o.x-P.x,o.y-P.y)<o.r+4)hurtMe(o.dmg)}}
 // монеты слетаются после зачистки
 for(const c of G.coin){const d=dist(c,P);if(G.done||(c.k==='heart'&&d<40)){const a=ang(c,P);c.vx=Math.cos(a)*420;c.vy=Math.sin(a)*420;c.x+=c.vx*dt;c.y+=c.vy*dt;if(d<18){c.dead=true;if(c.k==='heart'){heal(s.max*.12);sfx('heal')}else{G.run.tips+=c.v*(1+.1*save.up[2]);sfx('coin');hud()}}}
  else{c.x=clamp(c.x+c.vx*dt,L+8,R-8);c.y=clamp(c.y+c.vy*dt,T+8,B-8);c.vx*=.92;c.vy*=.92}}
 for(const p of G.fx){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=220*dt;if(p.t>p.T)p.dead=true}
 for(const n of G.num){n.t+=dt;n.y-=dt*46;if(n.t>.7)n.dead=true}
 for(const k of['en','pb','eb','lob','coin','fx','num'])G[k]=alive(G[k]);
 // конец волны
 if(state!=='play')return;
 if(!G.en.length&&!G.done){if(G.waves.length)spawnWave();else{G.done=true;G.eb=[];G.lob=[];G.clearT=1}}
 if(G.done&&!G.open){G.clearT-=dt;if(G.clearT<=0&&!G.coin.length){if(G.run.room%10===0)finish(true);else offer()}}
 if(G.open&&P.y<T-14&&!wipe){wipe=.001;wipeTo=()=>{G.run.room++;startRoom()}}
}
function wallHit(b,ax,dt){const v='v'+ax;b[ax]-=b[v]*dt;if(b.wall>0){b.wall--;b[v]*=-1;b.hit.clear()}else{b.dead=true;burst(b.x,b.y,'#fff',3,70)}}

/* ---------- Экраны ---------- */
function setState(s){state=s;for(const k of['menu','pick','pause','end'])$(k).hidden=s!==k;$('hud').hidden=s==='menu'||s==='end';joy.on=false;for(const k in keys)keys[k]=false;if(s==='menu')menu()}
function hud(){$('hRoom').textContent='Комната '+G.run.room;$('hTips').textContent=Math.floor(G.run.tips)}
const tipsWord=n=>{const a=n%10,b=n%100;return a===1&&b!==11?'монета':a>1&&a<5&&(b<12||b>14)?'монеты':'монет'};
function menu(){
 $('rec').textContent=save.best?`Рекорд: комната ${save.best}. В кассе ${save.bank} ${tipsWord(save.bank)}`:'Стоишь: кидаешь ножи. Бежишь: уворачиваешься';
 $('bCont').hidden=!save.run;if(save.run)$('bCont').textContent='Продолжить с комнаты '+save.run.room;
 $('ups').innerHTML=UPS.map(([n,d],i)=>`<button class="up" data-i="${i}" ${save.bank<upCost(i)?'disabled':''}>${n}<small>${d}, ур. ${save.up[i]}</small><em>${upCost(i)}</em></button>`).join('');
 $('ups').hidden=!save.best;
}
function offer(){
 const have=G.run.ab,ids=Object.keys(AB).filter(k=>(have[k]||0)<AB[k].max&&(k!=='heal'||P.hp<G.st.max*.75)),out=[];
 while(out.length<3&&ids.length)out.push(ids.splice(Math.floor(rnd(ids.length)),1)[0]);
 G.offer=out;
 $('cards').innerHTML=out.map(k=>`<button class="card" data-k="${k}"><span style="background:${AB[k].c}">${ic(AB[k].i)}</span><span><strong>${AB[k].n}</strong><small>${AB[k].d}</small></span></button>`).join('');
 G.offerAt=performance.now();setState('pick');sfx('door');
}
function choose(k){
 if(state!=='pick'||performance.now()-G.offerAt<300)return;
 if(k==='heal')heal(G.st.max*.45);else{G.run.ab[k]=(G.run.ab[k]||0)+1;const m=G.st.max;calc();if(G.st.max>m)P.hp+=G.st.max-m}
 sfx('pick');G.open=true;setState('play');
}
function finish(win){
 const r=G.run;save.best=Math.max(save.best,r.room);const got=Math.floor(r.tips)-(r.banked||0);save.bank+=got;r.banked=Math.floor(r.tips);
 if(win)save.wins++;save.run=null;
 if(win){r.room++;r.hp=P.hp=Math.min(G.st.max,P.hp+G.st.max*.5);save.run=JSON.parse(JSON.stringify(r))}store();
 $('eT').textContent=win?'Смена закрыта!':'Кухня победила';
 $('eP').textContent=win?'Бургерзилла съеден. Дальше враги злее, но рецепты остаются с тобой.':'Потрать монеты в меню на улучшения и попробуй ещё раз.';
 $('stats').innerHTML=[[win?r.room-1:r.room,'комната'],[r.kills,'побеждено'],[got,'в кассу']].map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('');
 $('bNext').textContent=win?'Следующая смена':'Ещё раз';$('bNext').onclick=()=>{audioOn();startRun(win?r:newRun())};
 setState('end');sfx(win?'win':'lose');
}
function pause(){if(state!=='play')return;const a=Object.entries(G.run.ab);$('have').innerHTML=a.map(([k,n])=>`<span>${AB[k].n}${n>1?' ×'+n:''}</span>`).join('');snd();setState('pause')}
function snd(){$('bSnd').textContent='Звук: '+(save.mute?'выключен':'включён')}
$('bGo').onclick=()=>{audioOn();if(save.run){save.bank+=Math.max(0,Math.floor(save.run.tips)-(save.run.banked||0))}startRun(newRun())};
$('bCont').onclick=()=>{audioOn();startRun(save.run)};
$('ups').onclick=e=>{const b=e.target.closest('.up');if(!b||b.disabled)return;const i=+b.dataset.i;save.bank-=upCost(i);save.up[i]++;store();audioOn();sfx('pick');menu()};
$('cards').onclick=e=>{const b=e.target.closest('.card');if(b)choose(b.dataset.k)};
$('bPause').onclick=pause;$('bRes').onclick=()=>{audioOn();setState('play')};
$('bSnd').onclick=()=>{save.mute=!save.mute;if(master)master.gain.value=save.mute?0:.5;store();snd()};
$('bQuit').onclick=$('bMenu').onclick=()=>setState('menu');
addEventListener('keydown',e=>{keys[e.code]=true;if(/^Arrow/.test(e.code)&&state==='play')e.preventDefault();
 if(e.code==='Escape'||e.code==='KeyP'){if(state==='play')pause();else if(state==='pause')setState('play')}
 if(state==='pick'&&/^Digit[123]$/.test(e.code)){const k=G.offer[+e.code[5]-1];if(k)choose(k)}});
addEventListener('keyup',e=>keys[e.code]=false);
cv.addEventListener('pointerdown',e=>{audioOn();if(state!=='play'||joy.on)return;try{cv.setPointerCapture(e.pointerId)}catch(_){ }Object.assign(joy,{on:true,id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY})});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==joy.id||!joy.on)return;joy.x=e.clientX;joy.y=e.clientY;const d=Math.hypot(joy.x-joy.x0,joy.y-joy.y0);if(d>52){joy.x0+=(joy.x-joy.x0)*(1-52/d);joy.y0+=(joy.y-joy.y0)*(1-52/d)}});
for(const t of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,e=>{if(e.pointerId===joy.id)joy.on=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();ac&&ac.suspend().catch(()=>{})}else ac&&ac.resume().catch(()=>{})});
addEventListener('blur',()=>{joy.on=false;for(const k in keys)keys[k]=false});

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
 const{x,y,w,h,k}=b,z=15;c.fillStyle='#2a162644';c.fillRect(x+5,y+4,w+5,h+4);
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
 const d=DEF[e.k];
 if(e.born>0){const p=clamp(1-e.born/e.b0,0,1);c.save();c.translate(e.x,e.y);c.globalAlpha=.7;E(0,0,e.r*(1.7-p*.7),e.r*(1.7-p*.7)*.45,null,'#fff',3);c.globalAlpha=1;shadow(0,0,e.r*p);if(p>.45){c.translate(0,-(1-(p-.45)/.55)*300);e.lx=0;e.ly=1;ART[e.k](e)}c.restore();return}
 if(e.k==='chili'&&e.st==='aim'){c.save();c.translate(e.x,e.y-6);c.rotate(e.a);c.fillStyle='#ff4a3a66';c.fillRect(0,-8,250*Math.min(1,(.75-e.t)*3),16);c.restore()}
 const boss=d.boss;c.save();c.translate(e.x,e.y+e.r*.45);
 if(e.st==='jump'){E(0,0,e.r+18,(e.r+18)*.6,'#e23a2e55','#fff',3)}
 shadow(0,0,e.r*(1.15-Math.min(e.z,200)/420));c.translate(0,-e.z);const q=e.sq>0?Math.sin(e.sq/.35*Math.PI)*.14:0,w=e.z>0||e.st==='aim'?0:Math.sin(time*6+e.ph)*.025;c.scale(1+q-w,1-q+w);
 const a=ang(e,P);e.lx=Math.cos(a);e.ly=Math.sin(a);ART[e.k](e);
 if(e.flash>0){c.globalAlpha=boss?.28:.65;E(0,-e.r*1.05,e.r*1.15,e.r*1.15,'#fff',null);c.globalAlpha=1}
 if(e.slow>0){c.globalAlpha=boss?.14:.32;E(0,-e.r,e.r*1.25,e.r*1.2,'#7cd4ff',null);c.globalAlpha=1}
 if(e.burn>0)for(let i=0;i<(boss?6:3);i++){const t=(time*2.4+i*.37)%1;E((i%3-1)*e.r*.7,-e.r*.6-t*e.r*1.6,(1-t)*5+1,(1-t)*7+1,i%2?'#ffc93c':'#ff7a45',null)}
 c.restore();
 if(!boss&&e.hp<e.max){const b=e.r*2;RR(e.x-b/2-2,e.y+e.r*.45+6,b+4,8,4,INK,null);RR(e.x-b/2,e.y+e.r*.45+8,Math.max(3,b*e.hp/e.max),4,2,'#ff5a4a',null)}
}
function chefArt(){
 c.save();c.translate(P.x,P.y+8);shadow(0,0,15);if(target()&&P.mv<=.05){E(0,0,19,8.5,null,'#ffc93c',2.4)}
 if(P.inv>0&&P.flash<=0&&Math.floor(time*16)%2)c.globalAlpha=.45;c.scale(P.face,1);ART.chef(P);c.restore();
 const w=46,y=P.y-68;RR(P.x-w/2-3,y-2,w+6,12,6,INK,null);RR(P.x-w/2,y+1,w,6,3,'#6d4b66',null);const f=clamp(P.hp/G.st.max,0,1);if(f>0)RR(P.x-w/2,y+1,Math.max(5,w*f),6,3,f>.35?'#7be06a':'#ff7a45',null);
}
function panArt(i){const a=G.panA+i*TAU/G.st.pan;c.save();c.translate(P.x+Math.cos(a)*54,P.y-6+Math.sin(a)*54);shadow(0,14,11);c.rotate(a*2);RR(8,-3,19,6,3,'#e23a2e',INK,2);E(0,0,13,13,'#5b4a5c');E(0,0,8.5,8.5,'#3d3550',null);E(-3,-3,3,2,'#8d7a8f',null);c.restore()}

/* ---------- Кадр ---------- */
let vw=0,vh=0,dpr=1,S=1,ox=0,oy=0;
function fit(){vw=innerWidth;vh=innerHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=vw*dpr;cv.height=vh*dpr;S=Math.min(vw/W,vh/H);ox=(vw-W*S)/2;oy=vh>H*S?Math.min(56,(vh-H*S)*.6):0}
addEventListener('resize',fit);fit();
function draw(){
 c=ctx;c.setTransform(dpr,0,0,dpr,0,0);c.lineJoin='round';c.globalAlpha=1;
 if(state==='menu'||!G){poster();return}
 c.fillStyle=INK;c.fillRect(0,0,vw,vh);c.fillStyle=G.th.wall;c.fillRect(ox,0,W*S,oy+2);
 const sh=calm?0:shake;c.save();c.translate(ox+rnd(-sh,sh)*.6,oy+rnd(-sh,sh)*.6);c.scale(S,S);
 c.save();c.beginPath();c.rect(0,-60,W,H+60);c.clip();
 c.drawImage(floor,0,0,W,H);door();
 for(const o of G.lob){const p=o.t/o.T;E(o.x,o.y,o.r,o.r*.62,'#e23a2e44','#fff',2);E(o.x,o.y,o.r*p,o.r*.62*p,'#e23a2e66',null)}
 for(const k of G.coin){c.save();c.translate(k.x,k.y);shadow(0,6,6);if(k.k==='heart'){c.scale(.5,.5);D('M0 14Q-20 1-18-9-13-20 0-9 13-20 18-9 20 1 0 14Z','#ff5a6a',INK,4)}else{E(0,0,6*Math.abs(Math.cos(time*4+k.x))+1,6.5,'#ffc93c',INK,1.8)}c.restore()}
 const list=[{y:P.y,f:chefArt}];for(const b of G.obs)list.push({y:b.y+b.h-6,f:()=>obsArt(b)});for(const e of G.en)list.push({y:e.y+(e.z>30?500:0),f:()=>enemyArt(e)});
 for(let i=0;i<G.st.pan;i++)list.push({y:P.y+Math.sin(G.panA+i*TAU/G.st.pan)*54,f:()=>panArt(i)});
 list.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
 for(const b of G.pb){c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));if(G.st.fire)E(-8,0,11,5,'#ff7a45aa',null);if(G.st.ice)E(-5,0,13,6,'#a9e6ff88',null);knifeArt(1.05);c.restore()}
 for(const b of G.eb)bulArt(b);
 for(const o of G.lob){const p=o.t/o.T;c.save();c.translate(o.x0+(o.x-o.x0)*p,o.y0+(o.y-o.y0)*p-Math.sin(p*Math.PI)*110);E(0,0,10,10,BUL[o.k],INK,2.2);E(-3,-3,3,2.4,'#fff',null);c.restore()}
 for(const p of G.fx){c.globalAlpha=1-p.t/p.T;E(p.x,p.y,p.r,p.r,p.c,null)}c.globalAlpha=1;
 c.textAlign='center';for(const n of G.num){c.globalAlpha=clamp((.7-n.t)*4,0,1);c.font=`900 ${n.big?21:15}px Rubik,sans-serif`;c.strokeStyle=INK;c.lineWidth=4;c.strokeText(n.s,n.x,n.y);c.fillStyle=n.c;c.fillText(n.s,n.x,n.y)}c.globalAlpha=1;
 if(G.boss){const b=G.boss,w=300,x=60;c.font='400 15px "Dela Gothic One",Rubik,sans-serif';RR(x-4,T+8,w+8,18,9,INK,null);const f=clamp(b.hp/b.max,0,1);RR(x,T+12,Math.max(8,w*f),10,5,b.rage?'#ff7a45':'#e23a2e',null);c.strokeStyle=INK;c.lineWidth=5;c.strokeText(DEF[b.k].boss,210,T+43);c.fillStyle='#fff';c.fillText(DEF[b.k].boss,210,T+43)}
 if(G.run.room===1&&!G.run.kills&&!P.walk&&state==='play'){hint(vw>700?'Стрелки или мышь: бежать. Стоишь: ножи летят сами':'Веди пальцем: бежать. Стоишь: ножи летят сами')}
 if(G.open&&P.y>T+80)hint('Дверь открыта');
 c.restore();c.restore();
 if(joy.on&&state==='play'){c.globalAlpha=.5;E(joy.x0,joy.y0,48,48,'#2a162655','#fff',3);c.globalAlpha=.85;const d=Math.hypot(joy.x-joy.x0,joy.y-joy.y0),k=d>38?38/d:1;E(joy.x0+(joy.x-joy.x0)*k,joy.y0+(joy.y-joy.y0)*k,21,21,'#fff',INK,3);c.globalAlpha=1}
 if(wipe){const p=wipe<.5?wipe*2:2-wipe*2;c.fillStyle=INK;c.beginPath();c.rect(0,0,vw,vh);c.arc(vw/2,vh/2,Math.max(0,(1-p))*Math.hypot(vw,vh)/2,0,TAU,true);c.fill()}
}
function hint(t){c.font='700 14px Rubik,sans-serif';const w=c.measureText(t).width+28;RR(210-w/2,566,w,34,17,INK,null);c.fillStyle='#fff';c.fillText(t,210,588)}
// Заставка: шеф против Бургерзиллы, собрана из игровых спрайтов
const menuH=document.querySelector('#menu h1'),menuB=document.querySelector('#menu .btm');
function poster(){
 const g=c.createRadialGradient(vw/2,vh*.42,20,vw/2,vh*.42,Math.max(vw,vh)*.8);g.addColorStop(0,'#ff8a45');g.addColorStop(1,'#d62f2b');c.fillStyle=g;c.fillRect(0,0,vw,vh);
 c.save();c.translate(vw/2,vh*.42);c.fillStyle='#ffffff14';const m=Math.hypot(vw,vh);for(let i=0;i<14;i++){const a=i*TAU/14+(calm?0:time*.05);c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*m,Math.sin(a)*m);c.lineTo(Math.cos(a+.22)*m,Math.sin(a+.22)*m);c.fill()}c.restore();
 const top=menuH.getBoundingClientRect().bottom,bot=menuB.getBoundingClientRect().top,k=clamp((bot-top)/385,.3,Math.max(.3,Math.min(vw/400,1.5))),fy=bot-86*k;
 c.save();c.beginPath();c.ellipse(vw/2,fy+vh*.5,Math.max(vw*.9,vh*.6),vh*.62,0,Math.PI,TAU);c.lineTo(vw*2,vh*2);c.lineTo(-vw,vh*2);c.clip();const s=46*k;for(let y=0;y*s*.62<vh;y++)for(let x=-1;x*s<vw+s;x++){c.fillStyle=(x+y)%2?'#24a89d':'#1c978d';c.fillRect(x*s,fy-vh*.14+y*s*.62,s+1,s*.62+1)}c.restore();
 const put=(n,x,y,z,o={},f=1)=>{c.save();c.translate(vw/2+x*k,fy+y*k);shadow(0,0,(DEF[n]?.r||14)*1.15*z*k);c.scale(z*k*f,z*k);const b=calm?0:Math.sin(time*3+x)*.02;c.scale(1-b,1+b);ART[n]({ph:x,lx:0,ly:.6,z:0,st:'',mv:0,walk:0,thr:0,a:0,...o});c.restore()};
 put('burger',0,-40,2.15,{rage:1});put('onion',-150,-14,1.5,{lx:1});put('egg',152,-20,1.55,{lx:-1});put('crab',146,52,1.6,{lx:-1});put('tomato',-142,58,1.7,{lx:1});put('chef',0,70,2.15);
 for(const[x,y,a]of[[-104,-20,-2.6],[108,-66,-.7]]){c.save();c.translate(vw/2+x*k,fy+y*k);c.scale(k*1.7,k*1.7);c.rotate(a);knifeArt(1);c.restore()}
}
let last=0,acc=0;
function frame(t){
 const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(state==='play'){if(wipe){const w=wipe;wipe+=dt*2.6;if(w<.5&&wipe>=.5)wipeTo();if(wipe>=1)wipe=0}
  else{acc+=dt;while(acc>=1/60&&state==='play'&&!wipe){step(1/60);acc-=1/60}if(state!=='play'||wipe)acc=0}}
 else{time+=dt}
 shake=Math.max(0,shake-dt*30);draw();requestAnimationFrame(frame);
}
setState('menu');requestAnimationFrame(frame);
