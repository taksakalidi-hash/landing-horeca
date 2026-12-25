'use strict';
/* Бой: физика, враги, боссы, способности, ход комнаты. */
let state='menu',G=null,time=0,shake=0,wipe=0,wipeTo=null;
const P={x:210,y:650,r:13,hp:100,face:1,walk:0,cd:0,inv:0,mv:0,thr:0,flash:0,slow:0,look:{}};
const newRun=(mode='ch',ch=1)=>({mode,ch,room:1,rest:false,ab:{},lv:1,xp:0,pend:0,ev:[],coins:0,scr:0,gems:0,items:0,kills:0,cut:0,hp:null,rev:0,hit:false});
const need=l=>11+3*l;

function calc(){
 const a=G.run.ab,n=k=>a[k]||0,t=G.base=totals(),w=ITEMS[t.w];
 const dmg=t.atk*(1+t.dmg+.25*n('dmg')+.15*n('giant')+.12*n('trio'))*w.dm*.9**n('multi');
 G.st={w:t.w,dmg,rate:.52/(w.rt*(1+t.rate+.2*n('speed')+.12*n('trio'))),max:Math.round((t.hp*(1+t.hpP)*(1+.25*n('hp')+.12*n('trio')))*(1-G.run.cut)),
  mv:172*(1+t.mv+.12*n('move')),sp:w.sp,front:1+n('multi'),fan:n('fan'),back:n('back'),fire:n('fire'),ice:n('ice'),rico:n('rico'),wall:n('wall')*2,crit:.05+t.crit+.15*n('crit'),cd:2+t.cd,
  pan:n('pan'),orb:n('orb')*2,pierce:n('pierce'),leech:.025*n('leech'),shield:n('shield'),mate:n('mate'),bolt:n('bolt'),poison:n('poison'),nova:n('nova'),rain:n('rain'),home:n('home'),rage:n('rage'),
  dodge:Math.min(.5,t.dodge+.12*n('dodge')),fora:n('fora'),xp:1+t.xp+.3*n('xp'),big:1+.4*n('giant'),exec:n('exec'),burn:1+t.burn,red:Math.min(.6,t.red),heal:1+t.heal,coin:1+t.coin,regen:t.regen};
}
function startRun(run){
 G={run,en:[],pb:[],eb:[],lob:[],las:[],fx:[],num:[],coin:[],obs:[],vents:[],waves:[],boss:null,open:false,done:false,panA:0,clearT:0,guard:0,mates:[],timer:0,rainT:2,total:0};
 const fresh=run.hp===null;
 if(fresh){for(const s of totals().start)run.ab[s]=Math.min(AB[s].max,(run.ab[s]||0)+1);run.pend=run.mode==='ch'?1:run.mode==='tower'?2+Math.min(6,Math.floor(run.room/4)):4}
 calc();P.hp=fresh?G.st.max:Math.min(run.hp,G.st.max);startRoom();setState('play');if(run.pend)proceed();
}
function waveFor(pool,budget){let s='';while(budget>.5&&s.length<7){const k=pick([...pool]);s+=k;budget-=COST[k]}return s}
function startRoom(){
 const r=G.run,m=r.mode,ch=m==='ch'?CH[r.ch-1]:null;let layout=13;
 r.hp=P.hp;r.hit=false;G.waves=[];G.rest=r.rest;G.timer=0;
 if(m==='ch'){
  save.run=JSON.parse(JSON.stringify(r));store();G.th=ch.th;const q=1+.06*(r.room-1);G.hm=chHp(r.ch)*q;G.dm=chDm(r.ch)*(1+.03*(r.room-1));G.cm=chCoin(r.ch);
  if(r.rest)G.waves=[];else if(r.room===10)G.waves=[[{k:ch.boss}]];else if(r.room===5)G.waves=[[{k:K[ch.mid],elite:1}]];
  else{layout=ch.lay[(r.room*3+r.ch)%ch.lay.length];const b=2.6+r.room*.42+r.ch*.12;const pool=r.room<3?ch.pool.slice(0,3):ch.pool;G.waves=r.room<3?[waveFor(pool,b)]:[waveFor(pool,b*.62),waveFor(pool,b*.55)]}
 }else if(m==='tower'){
  const f=r.room,c=1+(f-1)/4;G.th=CH[Math.floor((f-1)/5)%10].th;G.hm=chHp(c)*1.25;G.dm=chDm(c);G.cm=chCoin(c);const cc=CH[Math.min(9,Math.floor((f-1)/3)%10)];
  if(f%5===0)G.waves=[[{k:CH[(f/5-1)%10].boss}]];else{layout=f%13;G.waves=[waveFor(cc.pool,3+f*.1),waveFor(cc.pool,3+f*.1)].slice(0,f<3?1:2)}
 }else{
  const c=save.ch;G.hm=chHp(c)*(m==='vault'?.55:1);G.dm=chDm(c)*.7;G.cm=chCoin(c);G.timer=m==='vault'?45:40;G.th=CH[m==='vault'?7:9].th;
  if(m==='trial')G.waves=[[{k:CH[(new Date().getDate())%10].boss}]];else{layout=0;G.waves=[waveFor('ttkz',6)]}
 }
 G.obs=LAY[layout].o.map(([k,x,y,w,h])=>({k,x,y,w,h}));G.vents=(LAY[layout].v||[]).map(([x,y,w,h],i)=>({x,y,w,h,t:i*.8}));
 for(const k of['en','pb','eb','lob','las','coin','num','fx'])G[k]=[];G.boss=null;G.open=G.done=!!G.rest;G.zina=G.rest;G.clearT=0;G.guard=G.st.shield;flow=null;
 Object.assign(P,{x:210,y:672,cd:.4,inv:G.st.fora?3:1,slow:0});G.mates=[...Array(G.st.mate)].map((_,i)=>({x:210,y:690,cd:.3+i*.3}));
 paintFloor();if(G.waves.length)spawnWave();hud();
}
function spawnWave(){
 for(const c of G.waves.shift()){
  const o=typeof c==='string'?{k:K[c]}:c,d=DEF[o.k];let x=210,y=250;
  if(!d.boss&&!o.elite)for(let k=0;k<60;k++){x=rnd(L+30,R-30);y=rnd(T+30,T+340);if(free(x,y,d.r+6)&&Math.hypot(x-P.x,y-P.y)>170&&!G.en.some(e=>dist(e,{x,y})<44))break}
  spawn(o.k,x,y,.7+rnd(.3),o.elite);
 }
}
function spawn(k,x,y,t=.5,elite=0){
 const d=DEF[k],hp=d.hp*G.hm*(elite?9:1);
 const e={k,x,y,r:d.r*(elite?1.9:1),hp,max:hp,v:d.v*(elite?.85:1),dmg:d.dmg,born:t,b0:t,cd:rnd(.6,1.6),st:'',t:0,sq:0,flash:0,burn:0,bt:0,poi:0,pt:0,slow:0,kx:0,ky:0,ph:rnd(9),side:Math.random()<.5?-1:1,z:0,a:rnd(TAU),pan:0,orb:0,n:0,elite,heavy:!!(d.boss||elite),ec:3};
 if(G.run.mode==='trial'&&d.boss)e.hp=e.max=1e12;
 G.en.push(e);if(e.heavy)G.boss=e;return e;
}

function free(x,y,r){return x>L+r&&x<R-r&&y>T+r&&y<B-r&&!G.obs.some(o=>x>o.x-r&&x<o.x+o.w+r&&y>o.y-r&&y<o.y+o.h+r)}
/* ---------- Физика ---------- */
function move(o,dx,dy){
 o.x+=dx;for(const b of G.obs)if(hitR(o,b)){o.x=dx>0?b.x-o.r:b.x+b.w+o.r}
 o.y+=dy;for(const b of G.obs)if(hitR(o,b)){o.y=dy>0?b.y-o.r:b.y+b.h+o.r}
 o.x=clamp(o.x,L+o.r,R-o.r);
 const door=o===P&&G.open&&o.x>176&&o.x<244;o.y=clamp(o.y,door?T-30:T+o.r,B-o.r);
}
const hitR=(o,b)=>o.x+o.r>b.x&&o.x-o.r<b.x+b.w&&o.y+o.r>b.y&&o.y-o.r<b.y+b.h;
const inBox=(x,y,m=0)=>G.obs.find(b=>(m>3||b.k!=='w')&&x>b.x-m&&x<b.x+b.w+m&&y>b.y-m&&y<b.y+b.h+m);
function sees(a,b,m=3){const d=dist(a,b),n=Math.ceil(d/9);for(let i=1;i<n;i++)if(inBox(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,m))return false;return true}
// Карта расстояний до героя (клетка 10): по ней враги обходят столы
const GC=42,GR=74;let flow=null,flowT=-9;
function flowMap(){
 if(flow&&time-flowT<.2&&time>=flowT)return flow;flowT=time;flow=new Int16Array(GC*GR).fill(-1);
 const s=Math.floor(P.y/10)*GC+Math.floor(P.x/10),q=[s];flow[s]=0;
 for(let i=0;i<q.length;i++){const n=q[i],x=n%GC,y=(n/GC)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const m=(y+dy)*GC+x+dx;if(x+dx<0||x+dx>=GC||y+dy<0||y+dy>=GR||flow[m]>=0)continue;if(flow[n]>3&&!free((x+dx)*10+5,(y+dy)*10+5,18))continue;if(flow[n]<=3&&inBox((x+dx)*10+5,(y+dy)*10+5,4))continue;flow[m]=flow[n]+1;q.push(m)}}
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

function shot(e,a,v,k,dmg=e.dmg,r=6,o){G.eb.push({x:e.x,y:e.y-4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,k,dmg,r,t:0,...o})}
function lob(e,x,y,T0=1.05,r=34,k='yolk'){G.lob.push({x0:e.x,y0:e.y-20,x:clamp(x,L+16,R-16),y:clamp(y,T+16,B-16),t:0,T:T0,r,k,dmg:e.dmg})}
function ring(e,n,off,v,k,o){for(let i=0;i<n;i++)shot(e,off+i*TAU/n,v,k,e.dmg*.8,6,o)}
function laser(e,a,T0,on,o){G.las.push({e,x:e.x,y:e.y-8,a,t:-T0,on,w:9,dmg:e.dmg,spin:0,...o})}
function burst(x,y,c,n=10,v=130){for(let i=0;i<n;i++){const a=rnd(TAU),s=rnd(.3,1)*v;G.fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-50,r:rnd(2,5.5),c,t:0,T:rnd(.3,.65)})}if(G.fx.length>220)G.fx.splice(0,G.fx.length-220)}
function say(x,y,s,c,big){if(G.num.length<40)G.num.push({x:x+rnd(-8,8),y,s,c,t:0,big})}
function zap(a,b){G.fx.push({x:a.x,y:a.y-10,x2:b.x,y2:b.y-10,vx:0,vy:0,r:1,c:'#fff',t:0,T:.18,zap:1})}

/* ---------- Удары ---------- */
function hurtEnemy(e,d,o={}){
 if(e.dead||e.born>0||e.hide)return;
 const s=G.st;if(s.rage)d*=1+.6*(1-P.hp/s.max);
 const cr=!o.dot&&Math.random()<s.crit;if(cr)d*=s.cd;
 if(s.exec&&!o.dot&&!e.heavy&&Math.random()<.05){d=e.hp;say(e.x,e.y-e.r-26,'В духовку!','#ff9a3c',true)}
 d=Math.max(1,d);e.hp-=d;G.total+=d;e.flash=o.dot?0:.09;say(e.x,e.y-e.r-12,fmt(Math.round(d)),o.dot||'#fff',cr);if(cr)G.num[G.num.length-1].c='#ffc93c';
 if(!o.dot){sfx('hit');e.sq=.16;if(o.a!==undefined&&!e.heavy){const k=95*(o.kb||1);e.kx+=Math.cos(o.a)*k;e.ky+=Math.sin(o.a)*k}
  if(s.fire||o.fire){e.burn=2;e.bd=s.dmg*.22*(s.fire||1)*s.burn}if(s.ice)e.slow=1.4;if(s.poison)e.poi=5;
  if(s.bolt&&o.main){const q=G.en.filter(x=>x!==e&&!x.dead&&x.born<=0&&dist(x,e)<130).slice(0,2);for(const x of q){zap(e,x);hurtEnemy(x,s.dmg*.3*s.bolt,{dot:'#a9e6ff'})}}}
 if(e.hp<=0&&!e.dead)kill(e);
}
function kill(e){
 const d=DEF[e.k],r=G.run;e.dead=true;r.kills++;sfx('die');burst(e.x,e.y,d.col,e.heavy?60:14,e.heavy?300:150);splat(e.x,e.y,d.col,e.r);
 const kid={dough:'doughy',cheese:'cheesy'}[e.k];
 if(kid)for(const s of[-1,1]){const c=spawn(kid,clamp(e.x+s*16,L+14,R-14),e.y,.12);if(inBox(c.x,c.y,c.r)){c.x=e.x;c.y=e.y}}
 const xp=e.elite?20:d.xp,big=e.heavy?4:1;
 for(let i=0;i<xp;i+=big){G.coin.push({x:e.x,y:e.y,vx:rnd(-90,90),vy:rnd(-90,90),v:big,k:'xp'});if(i%2===0)G.coin.push({x:e.x,y:e.y,vx:rnd(-90,90),vy:rnd(-90,90),v:big*3.5,k:'coin'})}
 if(!e.heavy&&Math.random()<.06)G.coin.push({x:e.x,y:e.y,vx:rnd(-60,60),vy:rnd(-60,60),k:'heart'});
 if(e.heavy||Math.random()<.05)G.coin.push({x:e.x,y:e.y,vx:rnd(-60,60),vy:rnd(-60,60),k:'scr',v:e.heavy?2+r.ch:1});
 if(G.st.leech)heal(G.st.leech*G.st.max);
 if(G.st.nova){burst(e.x,e.y,'#ff9a3c',16,200);for(const q of G.en)if(q!==e&&!q.dead&&dist(q,e)<80)hurtEnemy(q,G.st.dmg*.9,{dot:'#ff9a3c'})}
 if(e.heavy){G.boss=null;shake=14;G.eb=[];G.lob=[];G.las=[];sfx('slam');for(const q of G.en)if(q!==e&&!q.dead){q.born=0;q.hide=false;q.hp=0;kill(q)}}
}
function heal(n){const h=Math.min(n*G.st.heal,G.st.max-P.hp);if(h>=1){P.hp+=h;say(P.x,P.y-46,'+'+fmt(Math.round(h)),'#8df08f')}}
function hurtMe(d,o={}){
 if(P.inv>0||G.done||state!=='play')return;
 if(G.guard>0){G.guard--;P.inv=.8;sfx('shoot');say(P.x,P.y-46,'Блок','#a9dcf5',true);burst(P.x,P.y-14,'#a9dcf5',12);return}
 if(Math.random()<G.st.dodge){P.inv=.35;say(P.x,P.y-46,'Мимо','#fff');return}
 d=Math.max(1,Math.round(d*G.dm*(1-G.st.red)));P.hp-=d;G.run.hit=true;P.inv=.65;P.flash=.12;if(o.slow)P.slow=1.6;shake=Math.max(shake,7);sfx('hurt');say(P.x,P.y-46,'-'+fmt(d),'#ff7a6b',true);burst(P.x,P.y-10,'#fff',6);
 if(P.hp<=0)died();
}
function died(){
 const r=G.run;P.hp=0;
 if(r.ab.revive&&!(r.rev&1)){r.rev|=1;return reviveMe(.5)}
 if(r.mode==='ch'&&!(r.rev&2)&&save.gems>=30){askRevive();return}
 finish(false);
}
function reviveMe(p){P.hp=G.st.max*p;P.inv=2.5;G.eb=[];G.lob=[];G.las=[];sfx('heal');burst(P.x,P.y-14,'#8df08f',30,240);say(P.x,P.y-60,'Снова в строю','#8df08f',true);for(const e of G.en)if(!e.heavy){const a=ang(P,e);e.kx+=Math.cos(a)*300;e.ky+=Math.sin(a)*300}}

/* ---------- Враги ---------- */
const far=(e,dt,a,b)=>{const d=dist(e,P);if(d<a)steer(e,{x:e.x*2-P.x,y:e.y*2-P.y},e.v,dt);else if(d>b)steer(e,P,e.v,dt)};
const strafe=(e,dt,k=1)=>{const a=ang(e,P)+e.side*Math.PI/2,x=e.x,y=e.y,s=e.v*k*dt;move(e,Math.cos(a)*s,Math.sin(a)*s);if(Math.hypot(e.x-x,e.y-y)<s*.4)e.side*=-1};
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
 shroom(e,dt){ // стреляет, ныряет под пол и вылезает в другом месте
  e.t-=dt;if(e.st==='dig'){if(e.t<=0){for(let i=0;i<40;i++){const x=rnd(L+20,R-20),y=rnd(T+20,B-60);if(free(x,y,e.r)&&Math.hypot(x-P.x,y-P.y)>100&&Math.hypot(x-P.x,y-P.y)<300){e.x=x;e.y=y;break}}e.st='';e.hide=false;e.sq=.3;e.t=1.9;e.n=0;burst(e.x,e.y,'#a2532a',8)}return}
  if(!e.n&&e.t<1.2){e.n=1;e.sq=.3;const a=ang(e,P);for(const o of[-.3,0,.3])shot(e,a+o,140,'spore')}
  if(e.t<=0&&!e.elite){e.st='dig';e.hide=true;e.t=.75;burst(e.x,e.y,'#a2532a',8)}else if(e.t<=0){e.t=1.6;e.n=0}},
 fugu(e,dt){if(e.st){e.t-=dt;e.puff=1-Math.max(0,e.t)/.7;if(e.t<=0){ring(e,10,e.ph,135,'spike');e.st='';e.cd=1.8;e.puff=0}return}steer(e,P,e.v,dt);if(e.cd<=0&&dist(e,P)<150){e.st='puff';e.t=.7}},
 pizza(e,dt){ // летает по диагонали и отскакивает от стен
  if(!e.n){e.n=1;e.vx=(Math.random()<.5?-1:1)*.72;e.vy=.7}const v=e.v*dt;e.x+=e.vx*v;e.y+=e.vy*v;if(e.x<L+e.r||e.x>R-e.r){e.vx*=-1;e.x=clamp(e.x,L+e.r,R-e.r)}if(e.y<T+e.r||e.y>B-e.r){e.vy*=-1;e.y=clamp(e.y,T+e.r,B-e.r)}},
 sushi(e,dt){if(e.st){e.t-=dt;if(e.t<=0){e.sq=.2;shot(e,ang(e,P),235,'rice');if(--e.n<=0){e.st='';e.cd=rnd(1.7,2.4)}else e.t=.22}return}strafe(e,dt,1.2);if(e.cd<=0){e.st='aim';e.t=.4;e.n=2}},
 cupcake(e,dt){far(e,dt,140,260);if(e.cd<=0){e.cd=rnd(2.4,3);e.sq=.3;for(let i=0;i<3;i++)lob(e,P.x+(i?rnd(-80,80):0),P.y+(i?rnd(-80,80):0),1+i*.18,28,'cream2')}},
 icecube(e,dt){steer(e,P,e.v,dt);if(e.cd<=0){e.cd=rnd(1.9,2.6);e.sq=.3;const a=ang(e,P);for(const o of[-.22,.22])shot(e,a+o,135,'ice',e.dmg,7,{slow:1})}},
 cheese(e,dt){steer(e,P,e.v,dt);if(e.cd<=0){e.cd=2.1;e.sq=.3;e.n++;ring(e,4,e.n%2*TAU/8,125,'hole')}},cheesy(e,dt){steer(e,P,e.v,dt)},
 kebab(e,dt){if(e.st){e.t-=dt;if(e.t<=0){e.st='';e.cd=rnd(1.8,2.5)}return}strafe(e,dt);if(e.cd<=0){e.st='aim';e.t=1.35;laser(e,ang(e,P),.95,.3)}}
};
/* Боссы: набор приёмов по кругу, после половины здоровья всё быстрее */
const AT={jump:1.15,ring:1.5,spin:2.1,spray:1.6,lobs:.5,spawn:.4,dash:.7,cross:2.5,wave:1.9,bounce:.5};
const ATK={
 jump(e,dt,d){ // общий прыжок боссов: тень едет за героем, затем удар
  const p=1-e.t/1.15;
  if(p<.72){const k=1-Math.pow(.02,dt);e.x+=(clamp(P.x,L+e.r,R-e.r)-e.x)*k;e.y+=(clamp(P.y,T+e.r,B-e.r)-e.y)*k}
  e.z=p<.25?p/.25*230:p<.82?230:230*(1-(p-.82)/.18);
  if(e.t<=0){e.z=0;ring(e,e.rage?14:10,rnd(1),124,d.bul);e.sq=.35;shake=11;sfx('slam');burst(e.x,e.y+e.r*.5,'#fff',18,220);
   if(dist(e,P)<e.r+22)hurtMe(e.dmg);G.obs=G.obs.filter(b=>{const h=hitR(e,b);if(h)burst(b.x+b.w/2,b.y+b.h/2,'#d98b43',20,220);return!h});return true}},
 ring(e,dt,d){if(e.b2<=0){e.b2=.5;ring(e,e.rage?13:10,rnd(1),118,d.bul);e.sq=.2}},
 spin(e,dt,d){if(e.b2<=0){e.b2=.24;e.a+=.27*e.side;ring(e,e.rage?6:5,e.a,122,d.bul)}},
 spray(e,dt,d){if(e.b2<=0){e.b2=.115;shot(e,ang(e,P)+Math.sin(e.t*5)*.5,200,d.bul,e.dmg*.7,7)}},
 lobs(e,dt,d){if(!e.go){e.go=1;e.sq=.35;for(let i=0;i<(e.rage?7:5);i++)lob(e,P.x+(i?rnd(-120,120):0),P.y+(i?rnd(-120,120):0),1.1+i*.1,32,d.bul)}},
 spawn(e,dt,d){if(!e.go){e.go=1;e.sq=.35;if(G.en.length<5)for(const s of[-1,1])spawn(d.min,clamp(e.x+s*66,L+20,R-20),clamp(e.y+30,T+20,B-20),.55);else ring(e,12,0,120,d.bul)}},
 dash(e,dt){ // 0,7 с прицел, потом рывок; в ярости три подряд
  if(!e.go){e.go=1;e.left=e.rage?3:2;e.ph2=0}
  if(!e.ph2){e.a=e.t>.2?ang(e,P):e.a;if(e.t<=0){e.ph2=1;e.t=.55}}
  else{const s=430*dt;move(e,Math.cos(e.a)*s,Math.sin(e.a)*s);if(Math.random()<.6)G.fx.push({x:e.x+rnd(-20,20),y:e.y+10,vx:0,vy:-20,r:7,c:'#fff',t:0,T:.35});if(e.t<=0){shake=Math.max(shake,5);if(--e.left>0){e.ph2=0;e.t=.55}}else return false}
  return e.left<=0},
 cross(e){if(!e.go){e.go=1;const a=ang(e,P)+.5*e.side;for(let i=0;i<4;i++)laser(e,a+i*TAU/4,.95,1.4,{spin:.5*e.side*(e.rage?1.35:1),dmg:e.dmg*.8})}},
 wave(e,dt,d){if(e.b2<=0){e.b2=.75;const g=Math.floor(rnd(1,6));for(let i=0;i<9;i++)if(i<g||i>g+1)G.eb.push({x:L+22+i*44,y:T+6,vx:0,vy:128,k:d.bul,dmg:e.dmg*.8,r:7,t:0,fly:1})}},
 bounce(e,dt,d){if(!e.go){e.go=1;e.sq=.3;ring(e,e.rage?9:7,rnd(1),140,d.bul,{hop:2})}}
};
function bossAI(e,dt){
 const d=DEF[e.k];e.rage=e.hp<e.max*.5;
 if(e.st){e.t-=dt;e.b2-=dt;const r=ATK[e.st](e,dt,d);if(r===true||(r!==false&&!['jump','dash'].includes(e.st)&&e.t<=0)){e.st='';e.z=0;e.cd=e.rage?.75:1.15}return}
 steer(e,P,e.v*(e.rage?1.3:1),dt);
 if(e.cd<=0){e.st=d.atk[e.n++%d.atk.length];e.t=AT[e.st];e.b2=0;e.go=0;e.left=1;e.side=Math.random()<.5?-1:1;if(e.st==='jump')sfx('door')}
}

/* ---------- Шаг игры ---------- */
const keys={},joy={on:false,x0:0,y0:0,x:0,y:0,id:null};
function input(){
 let x=0,y=0;
 if(joy.on){x=joy.x-joy.x0;y=joy.y-joy.y0;const d=Math.hypot(x,y);if(d<9)return[0,0];const k=Math.min(1,d/38)/d;return[x*k,y*k]}
 if(keys.ArrowLeft||keys.KeyA)x--;if(keys.ArrowRight||keys.KeyD)x++;if(keys.ArrowUp||keys.KeyW)y--;if(keys.ArrowDown||keys.KeyS)y++;
 const d=Math.hypot(x,y)||1;return[x/d,y/d];
}

function target(from=P){let b=null,s=1e9;for(const e of G.en){if(e.dead||e.born>0||e.z>40||e.hide)continue;const d=dist(e,from)+(sees({x:from.x,y:from.y-8},{x:e.x,y:e.y-4})?0:900);if(d<s){s=d;b=e}}return b}
function throwKnives(t){
 const s=G.st,a=ang(P,{x:t.x,y:t.y-4});P.face=Math.cos(a)<0?-1:1;P.thr=.16;sfx('shoot');
 const add=(q,o=0)=>G.pb.push({w:s.w,x:P.x+Math.cos(q)*12-Math.sin(q)*o,y:P.y-8+Math.sin(q)*12+Math.cos(q)*o,vx:Math.cos(q)*s.sp,vy:Math.sin(q)*s.sp,rico:s.rico,wall:s.wall,pierce:s.pierce,dmg:s.dmg,hit:new Set(),t:0,home:s.home||s.w==='ladle',main:1,far:clamp(dist(P,t)/s.sp+.12,.45,1.6)});
 for(let i=0;i<s.front;i++)add(a,(i-(s.front-1)/2)*13);
 for(let i=1;i<=s.fan;i++){add(a+i*.42);add(a-i*.42)}
 for(let i=0;i<s.back;i++)add(a+Math.PI,(i-(s.back-1)/2)*13);
}
const alive=a=>a.filter(o=>!o.dead);
const BR={pan:54,orb:78};
function step(dt){
 time+=dt;const s=G.st;
 const[mx,my]=input();P.mv=Math.hypot(mx,my);
 for(const k of['inv','cd','thr','flash','slow'])P[k]=Math.max(0,P[k]-dt);
 if(P.mv>.05){const v=s.mv*(P.slow>0?.6:1)*dt;move(P,mx*v,my*v);P.walk+=dt*12;if(Math.abs(mx)>.1)P.face=mx<0?-1:1;P.cd=Math.max(P.cd,.07)}
 else{P.walk=0;const t=target();if(t){P.face=t.x<P.x?-1:1;if(P.cd<=0){P.cd=s.rate;throwKnives(t)}}}
 G.panA+=dt*3.1;
 for(const[k,n]of[['pan',s.pan],['orb',s.orb]])for(let i=0;i<n;i++){const a=(k==='orb'?-1:1)*G.panA+i*TAU/n,x=P.x+Math.cos(a)*BR[k],y=P.y-6+Math.sin(a)*BR[k];
  for(const e of G.en)if(e.z<30&&time>e[k]&&Math.hypot(e.x-x,e.y-y)<e.r+12){e[k]=time+.45;hurtEnemy(e,s.dmg*(k==='pan'?.8:.4),{a,fire:k==='orb'})}}
 G.mates.forEach((m,i)=>{const tx=P.x+(i?34:-34),ty=P.y+8;m.x+=(tx-m.x)*Math.min(1,dt*5);m.y+=(ty-m.y)*Math.min(1,dt*5);m.cd-=dt;const t=m.cd<=0&&target(m);if(t){m.cd=.85;const a=ang(m,t);G.pb.push({w:'forks',x:m.x,y:m.y-12,vx:Math.cos(a)*420,vy:Math.sin(a)*420,rico:0,wall:0,pierce:0,dmg:s.dmg*.45,hit:new Set(),t:0})}});
 if(s.rain&&G.en.length){G.rainT-=dt;if(G.rainT<=0){G.rainT=2.6/s.rain;const t=pick(G.en);if(t&&t.born<=0&&!t.hide)G.lob.push({x0:t.x,y0:t.y-420,x:t.x,y:t.y,t:0,T:.5,r:46,k:'pan',mine:1})}}
 for(const e of G.en){
  if(e.dead)continue;if(e.born>0){e.born-=dt;continue}
  e.flash=Math.max(0,e.flash-dt);e.sq=Math.max(0,e.sq-dt);
  if(e.burn>0){e.burn-=dt;e.bt-=dt;if(e.bt<=0){e.bt=.4;hurtEnemy(e,e.bd,{dot:'#ffb27a'});if(e.dead)continue}}
  if(e.poi>0){e.poi-=dt;e.pt-=dt;if(e.pt<=0){e.pt=.7;hurtEnemy(e,s.dmg*.16*s.poison,{dot:'#c4f08a'});if(e.dead)continue}}
  const f=e.slow>0?(e.slow-=dt,1-(e.heavy?.1:.25)*(s.ice||1)):1;
  if(e.kx||e.ky){move(e,e.kx*dt,e.ky*dt);const k=Math.pow(.0008,dt);e.kx*=k;e.ky*=k;if(Math.abs(e.kx)+Math.abs(e.ky)<2)e.kx=e.ky=0}
  e.cd-=dt*f;if(DEF[e.k].boss)bossAI(e,dt*f);else AI[e.k](e,dt*f);
  if(e.elite){e.ec-=dt*f;if(e.ec<=0){e.ec=3;e.sq=.3;ring(e,10,rnd(1),115,'yolk')}}
  if(e.z<24&&!e.hide&&dist(e,P)<e.r+P.r-3)hurtMe(e.dmg);
  for(const o of G.en)if(o!==e&&!o.dead&&o.born<=0&&!e.heavy&&!o.hide&&!e.hide&&e.k!=='pizza'){const d=dist(e,o),m=(e.r+o.r)*.85;if(d<m&&d>.1)move(e,(e.x-o.x)/d*40*dt,(e.y-o.y)/d*40*dt)}
 }
 for(const b of G.pb){
  b.t+=dt;
  if(b.w==='pin'){if(!b.back&&b.t>b.far){b.back=1;b.hit.clear()}if(b.back){const a=ang(b,P);b.vx=Math.cos(a)*s.sp;b.vy=Math.sin(a)*s.sp;if(dist(b,P)<18){b.dead=true;continue}}}
  else if(b.home){let t=null,q=260;for(const e of G.en)if(!e.dead&&e.born<=0&&!e.hide&&!b.hit.has(e)&&dist(e,b)<q){q=dist(e,b);t=e}if(t){const v=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx);let d=ang(b,t)-a;d=Math.atan2(Math.sin(d),Math.cos(d));const n=a+clamp(d,-6*dt,6*dt);b.vx=Math.cos(n)*v;b.vy=Math.sin(n)*v}}
  b.x+=b.vx*dt;if(b.x<L||b.x>R||(b.w!=='pin'&&inBox(b.x,b.y)))wallHit(b,'x',dt);
  if(b.dead)continue;b.y+=b.vy*dt;if(b.y<T-8||b.y>B||(b.w!=='pin'&&inBox(b.x,b.y)))wallHit(b,'y',dt);
  if(b.dead)continue;if(b.t>4)b.dead=true;
  for(const e of G.en){if(e.dead||e.born>0||e.z>40||e.hide||b.hit.has(e))continue;
   if(Math.hypot(e.x-b.x,e.y-6-b.y)<e.r+7*s.big){b.hit.add(e);hurtEnemy(e,b.dmg,{a:Math.atan2(b.vy,b.vx),kb:b.w==='cleaver'?2.2:1,main:b.main});
    if(b.w==='pin')continue;
    if(b.rico>0){const n=G.en.filter(q=>!q.dead&&q.born<=0&&!q.hide&&!b.hit.has(q)&&dist(q,b)<230).sort((p,q)=>dist(p,b)-dist(q,b))[0];if(n){b.rico--;b.dmg*=.75;const a=ang(b,n);b.vx=Math.cos(a)*s.sp;b.vy=Math.sin(a)*s.sp;break}}
    if(b.pierce)b.dmg*=.75;else b.dead=true;break}}
 }
 for(const b of G.eb){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(b.hop&&(b.x<L+4||b.x>R-4||b.y<T+4||b.y>B-4)){b.hop--;if(b.x<L+4||b.x>R-4)b.vx*=-1;else b.vy*=-1;b.x=clamp(b.x,L+4,R-4);b.y=clamp(b.y,T+4,B-4)}
  if(b.x<L||b.x>R||b.y<T||b.y>B||(!b.fly&&inBox(b.x,b.y+4))){b.dead=true;burst(b.x,b.y,BUL[b.k],3,60);continue}
  if(Math.hypot(b.x-P.x,b.y-P.y+6)<b.r+P.r-3){b.dead=true;hurtMe(b.dmg,b)}}
 for(const o of G.lob){o.t+=dt;if(o.t>=o.T){o.dead=true;if(o.mine){burst(o.x,o.y,'#8d7a8f',12,180);sfx('slam');for(const e of G.en)if(e.z<40&&dist(e,o)<o.r+e.r*.5)hurtEnemy(e,s.dmg*1.6,{});continue}
  burst(o.x,o.y,BUL[o.k],10,130);splat(o.x,o.y,BUL[o.k],12);if(Math.hypot(o.x-P.x,o.y-P.y)<o.r+4)hurtMe(o.dmg)}}
 for(const z of G.las){if(z.e.dead){z.dead=true;continue}z.t+=dt;z.x=z.e.x;z.y=z.e.y-8;if(z.t>0){z.a+=z.spin*dt;const dx=P.x-z.x,dy=P.y-6-z.y,u=dx*Math.cos(z.a)+dy*Math.sin(z.a),v=Math.abs(dx*Math.sin(z.a)-dy*Math.cos(z.a));if(u>0&&v<z.w+P.r-5)hurtMe(z.dmg)}if(z.t>z.on)z.dead=true}
 for(const v of G.vents){v.t=(v.t+dt)%3.4;if(v.t>2.3&&P.x>v.x-4&&P.x<v.x+v.w+4&&P.y>v.y-4&&P.y<v.y+v.h+4)hurtMe(12)}
 for(const c of G.coin){const d=dist(c,P);if(G.done||(c.k==='heart'&&d<40)||(G.run.mode==='vault'&&d<120)){const a=ang(c,P);c.x+=Math.cos(a)*440*dt;c.y+=Math.sin(a)*440*dt;if(d<18){c.dead=true;take(c)}}
  else{c.x=clamp(c.x+c.vx*dt,L+8,R-8);c.y=clamp(c.y+c.vy*dt,T+8,B-8);c.vx*=.92;c.vy*=.92}}
 for(const p of G.fx){p.t+=dt;if(!p.zap){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=220*dt}if(p.t>p.T)p.dead=true}
 for(const n of G.num){n.t+=dt;n.y-=dt*46;if(n.t>.7)n.dead=true}
 for(const k of['en','pb','eb','lob','las','coin','fx','num'])G[k]=alive(G[k]);
 if(state!=='play')return;
 if(G.timer>0){G.timer-=dt;if(G.timer<=0){finish(true);return}hud();if(G.run.mode==='vault'&&G.en.length<5)G.waves=[waveFor('ttkz',4)]}
 if(!G.en.length&&!G.done){if(G.waves.length)spawnWave();else if(!G.timer){G.done=true;G.eb=[];G.lob=[];G.las=[];G.clearT=.7}}
 if(G.done&&!G.open){G.clearT-=dt;if(G.clearT<=0&&!G.coin.length)cleared()}
 if(G.zina&&Math.hypot(P.x-210,P.y-330)<62){G.zina=false;zina()}
 if(G.open&&P.y<T-14&&!wipe){wipe=.001;wipeTo=()=>{const r=G.run;if(!r.rest&&(r.room===4||r.room===9))r.rest=true;else{r.rest=false;r.room++}startRoom()}}
}
function take(c){
 const r=G.run,s=G.st;
 if(c.k==='heart'){heal(s.max*.12);sfx('heal')}
 else if(c.k==='scr'){r.scr+=c.v;sfx('coin')}
 else if(c.k==='coin'){r.coins+=c.v*G.cm*s.coin;sfx('coin')}
 else if(r.mode==='ch'){r.xp+=c.v*s.xp;while(r.xp>=need(r.lv)){r.xp-=need(r.lv);r.lv++;r.pend++}}
 hud();
}
function cleared(){
 const r=G.run;G.open=true;quest('rooms');
 if(G.st.regen)heal(G.st.max*G.st.regen);
 if(r.mode==='tower'||r.room>=10){finish(true);return}
 if(r.room===5&&!r.rest){r.ev.push('wheel');if(!r.hit)r.ev.push('deal')}
 proceed();
}
/* Очередь выборов: сначала способности за уровни, потом события, потом открытая дверь */
function proceed(){
 const r=G.run;
 if(r.pend>0){r.pend--;offer(r.lv===1&&r.room===1?'Рецепт на старт':'Новый уровень',roll(3),k=>{learn(k);proceed()});return}
 if(r.ev.length){({wheel,deal})[r.ev.shift()]();return}
 setState('play');
}
function roll(n,min=0){
 const have=G.run.ab,ids=Object.keys(AB).filter(k=>AB[k].r>=min&&(have[k]||0)<AB[k].max&&(k!=='heal'||P.hp<G.st.max*.7)&&!(k==='wall'&&G.st.w==='pin')&&!(k==='home'&&G.st.w==='ladle')&&!(k==='pierce'&&G.st.w==='pin')),out=[];
 while(out.length<n&&ids.length){let q=rnd(ids.reduce((a,k)=>a+SKR[AB[k].r].w,0)),i=0;while((q-=SKR[AB[ids[i]].r].w)>0&&i<ids.length-1)i++;out.push(ids.splice(i,1)[0])}
 return out;
}
function learn(k){
 if(k==='heal')return heal(G.st.max*.45);
 G.run.ab[k]=(G.run.ab[k]||0)+1;const m=G.st.max;calc();if(G.st.max>m)P.hp+=G.st.max-m;P.hp=Math.min(P.hp,G.st.max);
 if(k==='shield')G.guard++;while(G.mates.length<G.st.mate)G.mates.push({x:P.x,y:P.y,cd:.5});
}
function wallHit(b,ax,dt){
 if(b.w==='pin'){b.x=clamp(b.x,L,R);b.y=clamp(b.y,T,B);if(!b.back){b.back=1;b.hit.clear()}return}
 const v='v'+ax;b[ax]-=b[v]*dt;if(b.wall>0){b.wall--;b[v]*=-1;b.hit.clear()}else{b.dead=true;burst(b.x,b.y,'#fff',3,70)}
}
