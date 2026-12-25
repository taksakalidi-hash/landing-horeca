'use strict';
/* Всё вокруг боя: сохранение, экипировка, герои, таланты, сундуки, задания, экраны. */
const KEY='crazy-kitchen-v2',DAY=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const blank=()=>({v:2,coins:200,gems:120,scr:6,uid:2,inv:[{u:1,id:'knife',r:0,l:1},{u:2,id:'hot_a',r:0,l:1}],eq:{w:1,a:2},heroes:['boris'],hero:'boris',lvl:1,tal:TAL.map(()=>0),sp:{},spEq:[],
 ch:1,sel:1,best:{},mile:{},tower:1,day:'',q:{},qd:{},free:0,vault:0,trial:0,streak:0,logged:'',patrol:Date.now(),pity:0,run:null,mute:false});
let save=blank(),tab='battle';
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)save=Object.assign(blank(),s);else{const o=JSON.parse(localStorage.getItem('crazy-kitchen-v1')||'null');if(o)save.coins+=o.bank||0}}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
function newDay(){if(save.day!==DAY())Object.assign(save,{day:DAY(),q:{},qd:{},free:1,vault:2,trial:2})}
newDay();

/* ---------- Характеристики ---------- */
const item=u=>save.inv.find(i=>i.u===u),worn=s=>item(save.eq[s]);
function totals(){
 const t={atk:14*(1+.08*(save.lvl-1)),hp:92*(1+.08*(save.lvl-1)),start:[]};for(const k of['dmg','hpP','crit','cd','rate','mv','red','dodge','heal','coin','xp','burn','regen','gear'])t[k]=0;
 const add=(o,n=1)=>{for(const k in o)if(k==='start')t.start.push(...o.start);else t[k]+=o[k]*n};
 add(HEROES[save.hero].b);TAL.forEach((x,i)=>add(x[2],save.tal[i]));for(const k of save.spEq)add({[SPICE[k].k]:SPICE[k].u/100},save.sp[k]?.l||0);
 const sets={};t.w='knife';
 for(const s in SLOTS){const it=worn(s);if(!it)continue;t[SBASE[s][0]]+=itemVal(it)*(1+t.gear);perksOf(it.id).forEach((p,i)=>it.r>=i+2&&add(p[1]));if(s==='w')t.w=it.id;else sets[ITEMS[it.id].set]=(sets[ITEMS[it.id].set]||0)+1}
 for(const s in sets){if(sets[s]>=2)add(SETS[s].b2[1]);if(sets[s]>=4)add(SETS[s].b4[1])}
 t.sets=sets;return t;
}
const power=()=>{const t=totals();return Math.round((t.atk*(1+t.dmg)*(1+t.rate)*(1+t.crit)*9+t.hp*(1+t.hpP)*(1+t.red)*1.4)*1)};
const recPower=c=>Math.round(320*1.25**(c-1)/10)*10;
const look=()=>{const g={};for(const s in SLOTS){const i=worn(s);if(i)g[s]=i.id}return{hero:save.hero,gear:g}};

/* ---------- Предметы ---------- */
function newItem(r,id){const it={u:++save.uid,id:id||rollId(),r,l:1};save.inv.push(it);return it}
const rollId=()=>{const s=pick(['w','h','a','b','n','r']);return pick(Object.keys(ITEMS).filter(k=>ITEMS[k].s===s))};
const rollR=w=>{let q=rnd(w.reduce((a,b)=>a+b,0)),i=0;while((q-=w[i])>0&&i<w.length-1)i++;return i};
const dropR=c=>rollR([Math.max(10,75-c*7),22+c*2,3+c*1.6,c>5?(c-5)*.8:0]);
const fuel=it=>save.inv.filter(x=>x!==it&&x.r===it.r&&ITEMS[x.id].s===ITEMS[it.id].s&&save.eq[ITEMS[x.id].s]!==x.u).sort((a,b)=>a.l-b.l);
function merge(it){const f=fuel(it);if(it.r>4||f.length<2)return false;for(const x of f.slice(0,2)){for(let l=1;l<x.l;l++){const k=lvCost({l});save.coins+=k.coins;save.scr+=k.scr}save.inv.splice(save.inv.indexOf(x),1)}it.r++;quest('merge');return true}
function mergeAll(){let n=0,go=true;while(go){go=false;for(const it of[...save.inv].sort((a,b)=>a.r-b.r||(save.eq[ITEMS[b.id].s]===b.u)-(save.eq[ITEMS[a.id].s]===a.u)||b.l-a.l))if(merge(it)){n++;go=true;break}}return n}
function wearBest(){for(const s in SLOTS){const a=save.inv.filter(i=>ITEMS[i.id].s===s).sort((a,b)=>itemVal({...b,l:Math.max(b.l,1)})-itemVal(a));if(a[0]&&(!worn(s)||itemVal(a[0])>itemVal(worn(s))*1.001))save.eq[s]=a[0].u}}
function levelItem(it){const k=lvCost(it);if(it.l>=RCAP[it.r]||save.coins<k.coins||save.scr<k.scr)return false;save.coins-=k.coins;save.scr-=k.scr;it.l++;quest('up');return true}
function levelHero(){const k=heroCost(save.lvl);if(save.lvl>=60||save.coins<k)return false;save.coins-=k;save.lvl++;quest('up');return true}
function drawTalent(){const n=save.tal.reduce((a,b)=>a+b,0),k=talCost(n),o=TAL.map((_,i)=>i).filter(i=>save.tal[i]<10);if(save.coins<k||!o.length||save.ch<2)return-1;save.coins-=k;const i=pick(o);save.tal[i]++;quest('up');return i}
function addSpice(k=pick(Object.keys(SPICE))){const s=save.sp[k]||(save.sp[k]={l:0,n:0});s.n++;while(s.n>=s.l+1&&s.l<10){s.n-=s.l+1;s.l++}if(save.spEq.length<3&&!save.spEq.includes(k))save.spEq.push(k);return k}
const CHEST={free:{n:'Коробка поставщика',d:'Обычная, хорошая или редкая вещь',cost:0,w:[70,25,5]},crate:{n:'Ящик снабженца',d:'Хорошая или редкая вещь',cost:70,w:[0,78,20,2]},chef:{n:'Сундук шефа',d:'Редкая или лучше',cost:240,w:[0,0,80,17,3]},spice:{n:'Мешок специй',d:'Две случайные специи',cost:90}};
function openChest(k){
 const q=CHEST[k];if(k==='free'){if(!save.free)return null;save.free--}else{if(save.gems<q.cost)return null;save.gems-=q.cost}quest('chest');
 if(k==='spice')return{sp:[addSpice(),addSpice()]};
 let r=rollR(q.w);if(k==='chef'){save.pity++;if(save.pity>=10&&r<3)r=3;if(r>=3)save.pity=0}return{it:[newItem(r)]};
}

/* ---------- Задания и доставка ---------- */
const QS=[['kills','Победи 80 врагов',80,15],['rooms','Зачисти 12 комнат',12,15],['up','Сделай 3 улучшения',3,10],['chest','Открой сундук',1,10],['trial','Пройди испытание',1,20]];
function quest(k,n=1){newDay();save.q[k]=(save.q[k]||0)+n}
const LOGIN=[['gems',40],['coins',300],['scr',15],['chest','crate'],['coins',800],['gems',80],['chest','chef']];
const patrolGain=()=>{const h=clamp((Date.now()-save.patrol)/36e5,0,12);return{h,coins:Math.floor(h*45*chCoin(save.ch)),scr:Math.floor(h*(1+save.ch*.4))}};
const MILE=[[4,20],[7,30],[10,70]];
const mileReady=(c,r)=>(save.best[c]||0)>=r&&!save.mile[c+'-'+r];

/* ---------- Мелочи интерфейса ---------- */
const I={coin:'<i class="co"></i>',gem:'<svg class="ii" viewBox="0 0 20 20"><path d="M5 3h10l4 5-9 10L1 8z" fill="#58d0ff" stroke="#2a1626" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 3l5 5 5-5M1 8h18" fill="none" stroke="#fff" stroke-width="1.2"/></svg>',scr:'<svg class="ii" viewBox="0 0 20 20"><path d="M3 2h14v16H3z" fill="#fff3cf" stroke="#2a1626" stroke-width="1.8" stroke-linejoin="round"/><path d="M6 7h8M6 11h6" stroke="#e23a2e" stroke-width="1.8"/></svg>'};
const cost=(k,n)=>`<em>${I[k]}${fmt(n)}</em>`;
const cell=(it,o='')=>`<button class="it" style="--c:${RAR[it.r][1]}" data-a="item:${it.u}" aria-label="${ITEMS[it.id].n}, ${RAR[it.r][0].toLowerCase()}">${itemIcon(it.id)}<b>${it.l}</b>${o}</button>`;
const modal=(h,cls='')=>{if(state==='play')setState('modal');$('mod').hidden=false;$('mod').className='scr dim '+cls;$('mb').innerHTML=h;$('mod').scrollTop=0};
const shut=()=>{$('mod').hidden=true;$('mb').innerHTML=''};
const btn=(a,t,c='go',off)=>`<button class="${c}" data-a="${a}" ${off?'disabled':''}>${t}</button>`;
function setState(s){state=s;if(s!=='modal')shut();$('hud').hidden=s==='menu';$('menu').hidden=s!=='menu';joy.on=false;for(const k in keys)keys[k]=false;if(s==='menu'){G=null;render()}}
function hud(){const r=G.run;$('hRoom').textContent=r.mode==='ch'?(r.rest?'Перерыв':`Комната ${r.room}/10`):r.mode==='tower'?'Этаж '+r.room:Math.ceil(G.timer)+' с';$('hTips').textContent=r.mode==='trial'?fmt(G.total):fmt(r.coins);$('hXp').hidden=r.mode!=='ch';$('hLv').textContent=r.lv;$('hBar').style.width=clamp(r.xp/need(r.lv)*100,0,100)+'%'}

/* ---------- Окна в бою ---------- */
let offerCb=null,offerIds=[],offerAt=0;
function offer(title,ids,cb){
 if(!ids.length)return cb('heal');offerCb=cb;offerIds=ids;offerAt=performance.now();
 modal(`<h2>${title}</h2><div class="cards">${ids.map(k=>`<button class="card" data-a="skill:${k}"><span style="background:${SKR[AB[k].r].c}">${ic(AB[k].i)}</span><span><strong>${AB[k].n}</strong><small>${AB[k].d}</small><u style="background:${SKR[AB[k].r].c}">${SKR[AB[k].r].n}${G.run.ab[k]?', ур. '+(G.run.ab[k]+1):''}</u></span></button>`).join('')}</div>`);sfx('door');
}
function zina(){
 const k=pick(['hp','dmg','speed'].filter(x=>(G.run.ab[x]||0)<AB[x].max));
 modal(`<h2>Тётя Зина</h2><p>Отдохни, милок. Чего тебе?</p><div class="cards"><button class="card" data-a="zina:heal"><span style="background:#7fd6c9">${ic(AB.heal.i)}</span><span><strong>Горячий пирожок</strong><small>Восстановить 45% здоровья</small></span></button>${k?`<button class="card" data-a="zina:${k}"><span style="background:#ffc93c">${ic(AB[k].i)}</span><span><strong>${AB[k].n}</strong><small>${AB[k].d}</small></span></button>`:''}</div>`);sfx('heal');
}
function deal(){
 const k=roll(1,2)[0]||roll(1,1)[0];if(!k)return proceed();
 modal(`<h2>Ночной поставщик</h2><p>Ты победил главаря без единой царапины. Есть редкий товар.</p><div class="cards"><div class="card"><span style="background:${SKR[AB[k].r].c}">${ic(AB[k].i)}</span><span><strong>${AB[k].n}</strong><small>${AB[k].d}</small></span></div></div>${btn('deal:'+k,'Отдать 20% здоровья')}${btn('deal:','Отказаться','alt')}`);
}
const WHEEL=[['Рецепт','#ffc93c'],['Монеты','#fff'],['Пирожок','#7fd6c9'],['Свитки','#ff9a76'],['Эпик','#cfa8f0'],['Кристаллы','#a9dcf5']];
let wheelI=0;
function wheel(){
 wheelI=rollR([22,24,18,18,8,10]);const pt=a=>[100+94*Math.sin(a),100-94*Math.cos(a)].map(v=>v.toFixed(1)).join(' ');
 modal(`<h2>Колесо меню</h2><p>Приз за победу над главарём</p><div class="wh"><svg viewBox="0 0 200 200" id="whl"><circle cx="100" cy="100" r="98" fill="${INK}"/>${WHEEL.map(([n,f],i)=>`<path d="M100 100L${pt(i*TAU/6)}A94 94 0 0 1 ${pt((i+1)*TAU/6)}Z" fill="${f}" stroke="${INK}" stroke-width="3"/><text x="100" y="30" transform="rotate(${i*60+30} 100 100)" text-anchor="middle" font-size="13" font-weight="800" font-family="Rubik,sans-serif" fill="${INK}">${n}</text>`).join('')}<circle cx="100" cy="100" r="16" fill="#e23a2e" stroke="${INK}" stroke-width="4"/></svg><b></b></div>${btn('spin','Крутить')}`);
}
function wheelWin(){
 const r=G.run,cm=G.cm;
 if(wheelI===0){r.pend++;return proceed()}if(wheelI===4)return offer('Эпический рецепт',roll(3,2),k=>{learn(k);proceed()});
 if(wheelI===1)r.coins+=80*cm;if(wheelI===2)heal(G.st.max*.5);if(wheelI===3)r.scr+=5+r.ch;if(wheelI===5)r.gems+=20;hud();proceed();
}
function askRevive(){modal(`<h2>Тебя вынесли с кухни</h2><p>Вернуться в бой с половиной здоровья? У тебя ${save.gems} кристаллов.</p>${btn('revive',`Вернуться ${cost('gem',30)}`)}${btn('giveup','Закончить смену','alt')}`)}
function pause(){if(state!=='play')return;const a=Object.entries(G.run.ab);modal(`<h2>Перекур</h2><div class="have">${a.map(([k,n])=>`<span>${AB[k].n}${n>1?' ×'+n:''}</span>`).join('')}</div>${btn('resume','Дальше')}${btn('mute','Звук: '+(save.mute?'выключен':'включён'),'alt')}${btn('quit','Выйти в меню','alt')}`,'p')}
function finish(win){
 const r=G.run,m=r.mode,res={coins:0,scr:r.scr,gems:r.gems,it:[],sp:[]};let title,text='';
 for(const x of G.coin)if(x.k==='coin')r.coins+=x.v*G.cm*G.st.coin;
 quest('kills',r.kills);
 if(m==='ch'){
  const done=win?10:r.room-1;save.best[r.ch]=Math.max(save.best[r.ch]||0,done);res.scr+=done;if(done>=3)res.it.push(newItem(dropR(r.ch)));if(done>=6)res.it.push(newItem(dropR(r.ch)));
  if(win){r.coins+=120*G.cm;res.it.push(newItem(Math.max(1,dropR(r.ch))));const first=save.ch===r.ch&&r.ch<10;if(first){save.ch++;save.sel=save.ch}title=r.ch===10?'Ресторан твой!':'Смена закрыта!';text=r.ch===10?'Критик Язва поставил пять звёзд. Все 10 уровней пройдены, впереди башня.':first?`Открыт уровень ${r.ch+1}: ${CH[r.ch].n}`:''}
  else{title='Кухня победила';text='Надень и улучши добычу, потом возвращайся'}save.run=null;
 }else if(m==='tower'){quest('trial');
  if(win){r.coins+=50*G.cm;res.scr+=3;res.gems+=5;if(r.room%5===0){res.gems+=20;res.sp.push(addSpice())}save.tower=r.room+1;title=`Этаж ${r.room} взят`}else{title='Этаж не пустил';text='Подними силу и попробуй снова'}
 }else{quest('trial');if(m==='vault'){save.vault--;title=win?'Кладовая очищена':'Выгнали из кладовой';r.coins*=1.6}else{save.trial--;const k=clamp(G.total/(1500*G.hm),0,4);res.scr+=Math.round(3+k*4+save.ch);res.gems+=Math.round(5+k*6);title='Дегустация окончена';text='Урон: '+fmt(G.total)}}
 res.coins=Math.floor(r.coins);save.coins+=res.coins;save.scr+=res.scr;save.gems+=res.gems;store();
 G.done=true;results(title,text,res,`${m==='tower'&&win?btn('tower','Следующий этаж'):m==='ch'&&!win?btn('play','Ещё раз'):''}${btn('menu','В меню',m==='tower'&&win||m==='ch'&&!win?'alt':'go')}`);sfx(win?'win':'lose');
}
function results(t,p,r,b){modal(`<h2>${t}</h2>${p?`<p>${p}</p>`:''}<div class="res">${[['coin',r.coins],['scr',r.scr],['gem',r.gems]].filter(x=>x[1]).map(([k,n])=>`<span>${I[k]}+${fmt(n)}</span>`).join('')}</div>${r.it?.length||r.sp?.length?`<div class="loot">${(r.it||[]).map(i=>`<div>${cell(i)}<small>${ITEMS[i.id].n}</small></div>`).join('')}${(r.sp||[]).map(k=>`<div><span class="it" style="--c:#fff3cf">${spiceIcon(k)}<b>${save.sp[k].l}</b></span><small>${SPICE[k].n}</small></div>`).join('')}</div>`:''}${b}`,'r')}

/* ---------- Экраны меню ---------- */
const TI={shop:'<path d="M4 18L8 6h32l4 12z" fill="#ff9a76"/><path d="M8 20h32v22H8z" fill="#fff"/><path d="M19 42V29h10v13"/>',gear:'<path d="M14 6L4 14l5 10 4-2v20h22V22l4 2 5-10-10-8-10 6z" fill="#7fd6c9"/>',battle:'<path d="M6 42L34 6q8 5 5 14L14 44z" fill="#fff"/><path d="M42 42L14 6Q6 11 9 20l25 24z" fill="#ffc93c"/>',kitchen:'<path d="M6 20h36v8q0 14-18 14T6 28z" fill="#cfa8f0"/><path d="M2 20h44M16 12q-4-4 0-9M25 12q-4-4 0-9M34 12q-4-4 0-9"/>',trials:'<path d="M8 44V14L24 4l16 10v30z" fill="#a9dcf5"/><path d="M19 44V32h10v12M16 20h4M28 20h4"/>'};
const TN={shop:'Лавка',gear:'Экипировка',battle:'Бой',kitchen:'Развитие',trials:'Испытания'};
const dot=on=>on?'<i class="dot"></i>':'';
const canUp=s=>{const i=worn(s);if(!i)return false;const k=lvCost(i);return i.l<RCAP[i.r]&&save.coins>=k.coins&&save.scr>=k.scr};
const newDot={shop:()=>save.free>0,gear:()=>Object.keys(SLOTS).some(canUp)||save.inv.some(i=>i.r<5&&fuel(i).length>1),battle:()=>false,kitchen:()=>save.ch>1&&save.coins>=talCost(save.tal.reduce((a,b)=>a+b,0)),trials:()=>save.vault+save.trial>0&&save.ch>1};
const qReady=()=>QS.some(([k,,n])=>(save.q[k]||0)>=n&&!save.qd[k]);
const V={
 battle(){
  const n=save.sel,q=CH[n-1],b=save.best[n]||0,lock=n>save.ch,pw=power(),rc=recPower(n);
  return`<div id="chead" class="chead"><div class="row"><button class="ar" data-a="sel:-1" aria-label="Предыдущий уровень" ${n<2?'disabled':''}>${ic('<path d="M30 8L14 24l16 16" stroke-width="6"/>')}</button><div><small>Уровень ${n} из 10</small><h1>${q.n}</h1></div><button class="ar" data-a="sel:1" aria-label="Следующий уровень" ${n>9?'disabled':''}>${ic('<path d="M18 8l16 16-16 16" stroke-width="6"/>')}</button></div>
  <div class="quick"><button data-a="quests">Задания${dot(qReady())}</button><button data-a="patrol">Доставка${dot(patrolGain().h>=4)}</button><button data-a="login">Подарки${dot(save.logged!==DAY())}</button></div></div>
  <div id="cbtm" class="cbtm"><div class="prog"><div class="bar"><i style="width:${b*10}%"></i></div>${MILE.map(([r,g])=>`<button data-a="mile:${r}" class="${save.mile[n+'-'+r]?'got':mileReady(n,r)?'rdy':''}" style="left:${r*10}%" aria-label="Награда за ${r} комнат">${I.gem}${g}</button>`).join('')}</div>
  <p class="pill">${lock?'Сначала пройди уровень '+(n-1):`Комнат пройдено: ${b} из 10. Сила ${fmt(pw)}, нужно около ${fmt(rc)}`}</p>
  ${btn('play','Начать смену','go',lock)}${save.run?btn('cont',`Продолжить: ${CH[save.run.ch-1].n}, комната ${save.run.room}`,'alt'):''}</div>`},
 gear(){
  const t=totals(),s=k=>{const i=worn(k);return i?cell(i,dot(canUp(k))):`<span class="it nil"><small>${SLOTS[k]}</small></span>`};
  const list=save.inv.filter(i=>save.eq[ITEMS[i.id].s]!==i.u).sort((a,b)=>b.r-a.r||ITEMS[a.id].s.localeCompare(ITEMS[b.id].s)||b.l-a.l),mg=save.inv.some(i=>i.r<5&&fuel(i).length>1);
  return`<div class="doll"><div>${s('w')}${s('n')}${s('r')}</div><div class="mid"><canvas id="pv"></canvas><button class="alt sm" data-a="heroes">${HEROES[save.hero].n}, ур. ${save.lvl}</button></div><div>${s('h')}${s('a')}${s('b')}</div></div>
  <div class="st"><span>Атака <b>${fmt(Math.round(t.atk*(1+t.dmg)))}</b></span><span>Здоровье <b>${fmt(Math.round(t.hp*(1+t.hpP)))}</b></span><span>Сила <b>${fmt(power())}</b></span></div>
  <div class="two">${btn('best','Надеть лучшее','alt')}${btn('mergeall','Слить всё'+dot(mg),'alt',!mg)}</div>
  <h3>Сумка: ${list.length}</h3>${list.length?`<div class="grid">${list.map(i=>cell(i,dot(i.r<5&&fuel(i).length>1))).join('')}</div>`:'<p>Пусто. Вещи падают в сменах и лежат в сундуках.</p>'}`},
 shop(){return`<h1>Лавка</h1><p>Всё покупается только за то, что заработано в игре.</p>${Object.entries(CHEST).map(([k,q])=>`<div class="line ch-${k}"><span class="box">${ic(k==='spice'?'<path d="M10 16q-8 28 14 28t14-28z" fill="#e0a35c"/><path d="M12 16q-6-10 4-10 8 5 16 0 10 0 4 10z" fill="#c98240"/>':`<path d="M5 22h38v21H5z" fill="${{free:'#c98240',crate:'#62aef2',chef:'#ffb52e'}[k]}"/><path d="M5 22q0-15 19-15t19 15z" fill="${{free:'#e0a35c',crate:'#a9d4fa',chef:'#ffdf8a'}[k]}"/><path d="M19 18h10v11H19z" fill="#fff"/>`)}</span><div><strong>${q.n}</strong><small>${q.d}${k==='chef'?`. Эпик точно через ${10-save.pity}`:''}</small></div>${btn('chest:'+k,k==='free'?(save.free?'Открыть':'Завтра'):cost('gem',q.cost),'alt sm',k==='free'?!save.free:save.gems<q.cost)}</div>`).join('')}
  <h3>Обмен</h3><div class="line"><div><strong>Мешок монет</strong><small>${fmt(400*chCoin(save.ch))} монет</small></div>${btn('buy:coins',cost('gem',40),'alt sm',save.gems<40)}</div><div class="line"><div><strong>Пачка свитков</strong><small>${10+save.ch*3} свитков</small></div>${btn('buy:scr',cost('gem',40),'alt sm',save.gems<40)}</div>`},
 kitchen(){const n=save.tal.reduce((a,b)=>a+b,0),k=talCost(n);return`<h1>Развитие</h1><p>Карта талантов выпадает случайно и действует всегда.</p><div class="tal">${TAL.map((x,i)=>`<div id="t${i}" class="${save.tal[i]?'':'off'}"><strong>${x[0]}</strong><small>${x[1]}</small><b>${save.tal[i]}/10</b></div>`).join('')}</div>${save.ch<2?'<p class="pill">Откроется после уровня 1</p>':btn('talent',n>=90?'Все таланты собраны':`Вытянуть карту ${cost('coin',k)}`,'go',n>=90||save.coins<k)}
  <h3>Специи: выбери до трёх</h3><p>Падают в башне на каждом пятом этаже и лежат в мешке из лавки. Повторы повышают уровень.</p><div class="sps">${Object.entries(SPICE).map(([k,s])=>{const h=save.sp[k];return`<button data-a="spice:${k}" class="${save.spEq.includes(k)?'on':''}" ${h?'':'disabled'}>${spiceIcon(k)}<strong>${s.n}</strong><small>${s.d} ${k==='bay'?'':'+'}${+(s.u*(h?.l||1)).toFixed(1)}%</small><b>${h?'ур. '+h.l:'нет'}</b></button>`}).join('')}</div>`},
 trials(){const l=save.ch<2;return`<h1>Испытания</h1>${l?'<p>Откроются после уровня 1.</p>':''}<div class="tow"><small>Башня ресторанов</small><h2>Этаж ${save.tower}</h2><p>Одна комната на этаж, на каждом пятом босс и специя. Попытки не ограничены.</p>${btn('tower','Подняться','go',l)}</div>
  <div class="line"><div><strong>Ночь в кладовой</strong><small>45 секунд, враги без конца, много монет. Осталось сегодня: ${save.vault}</small></div>${btn('trial:vault','Войти','alt sm',l||!save.vault)}</div><div class="line"><div><strong>Дегустация</strong><small>40 секунд бей неуязвимого босса. Больше урона, больше свитков и кристаллов. Осталось: ${save.trial}</small></div>${btn('trial:trial','Войти','alt sm',l||!save.trial)}</div>`}
};
function render(){
 newDay();const keep=$('view').scrollTop,same=$('view').dataset.t===tab;$('view').dataset.t=tab;$('menu').dataset.t=tab;
 $('res').innerHTML=`<span>${I.coin}${fmt(save.coins)}</span><span>${I.gem}${fmt(save.gems)}</span><span>${I.scr}${fmt(save.scr)}</span><button data-a="settings" aria-label="Настройки">${ic('<path d="M8 14h32M8 24h32M8 34h32" stroke="#fff" stroke-width="5"/>')}</button>`;
 $('view').innerHTML=`<div class="in">${V[tab]()}</div>`;$('view').scrollTop=same?keep:0;
 $('tabs').innerHTML=Object.keys(TN).map(k=>`<button data-a="tab:${k}" class="${k===tab?'on':''}">${ic(TI[k])}${TN[k]}${dot(newDot[k]())}</button>`).join('');store();
}
function itemSheet(it){
 const q=ITEMS[it.id],sl=q.s,on=save.eq[sl]===it.u,k=lvCost(it),cap=RCAP[it.r],w=worn(sl),v=itemVal(it),d=w&&!on?v-itemVal(w):0,f=fuel(it).length,sn=q.set&&SETS[q.set],have=q.set?(totals().sets[q.set]||0):0;
 modal(`<div class="sheet"><div class="hd">${`<span class="it" style="--c:${RAR[it.r][1]}">${itemIcon(it.id)}</span>`}<div><strong>${q.n}</strong><small>${RAR[it.r][0]}, уровень ${it.l} из ${cap}</small><small>${q.d}</small></div></div>
 <p class="big">${SBASE[sl][0]==='atk'?'Атака':'Здоровье'} +${v.toFixed(v<20?1:0).replace('.',',')}${d?` <u class="${d>0?'gd':'bd'}">${d>0?'+':'−'}${Math.abs(d).toFixed(1).replace('.',',')} к надетому</u>`:''}</p>
 <ul>${perksOf(it.id).map((p,i)=>`<li class="${it.r>=i+2?'':'off'}"><i style="background:${RAR[i+2][1]}"></i>${p[0]}<small>${it.r>=i+2?'':RAR[i+2][0].toLowerCase()}</small></li>`).join('')}</ul>
 ${sn?`<ul><li class="${have>1?'':'off'}">2 вещи комплекта: ${sn.b2[0]}</li><li class="${have>3?'':'off'}">4 вещи комплекта: ${sn.b4[0]}</li></ul>`:''}
 ${on?'':btn('wear:'+it.u,'Надеть')}
 <div class="two">${btn('lvl:'+it.u,it.l>=cap?'Предел редкости':`Улучшить ${cost('coin',k.coins)}${cost('scr',k.scr)}`,'alt',it.l>=cap||save.coins<k.coins||save.scr<k.scr)}${btn('lvlmax:'+it.u,'До упора','alt',it.l>=cap||save.coins<k.coins||save.scr<k.scr)}</div>
 ${it.r<5?btn('merge:'+it.u,f>1?`Слить до: ${RAR[it.r+1][0].toLowerCase()}`:`Для слияния нужно ещё ${2-f}: ${SLOTS[sl].toLowerCase()}, ${RAR[it.r][0].toLowerCase()}`,'alt',f<2):''}
 ${btn('close','Закрыть','alt')}</div>`,'s');
}
function heroSheet(){
 const k=heroCost(save.lvl);modal(`<h2>Герои</h2><div class="hero">${Object.entries(HEROES).map(([id,h])=>{const own=save.heroes.includes(id)||(h.ch&&save.ch>h.ch);return`<button data-a="hero:${id}" class="${save.hero===id?'on':''}" ${own||(h.gem&&save.gems>=h.gem)?'':'disabled'}><canvas data-h="${id}" width="140" height="150"></canvas><span><strong>${h.n}</strong><small>${h.d}</small>${own?save.hero===id?'<b>В бою</b>':'<b>Выбрать</b>':h.gem?cost('gem',h.gem):`<b>За уровень ${h.ch}</b>`}</span></button>`}).join('')}</div>${btn('hlvl',save.lvl>=60?'Предел мастерства':`Мастерство ${save.lvl+1} ${cost('coin',k)}`,'go',save.lvl>=60||save.coins<k)}<p>Мастерство общее для всех: атака и здоровье героя +8%.</p>${btn('close','Закрыть','alt')}`);
 document.querySelectorAll('[data-h]').forEach(x=>{c=x.getContext('2d');c.lineJoin='round';c.scale(1.95,1.95);c.translate(35,70);ART.chef({mv:0,walk:0,thr:0,hero:x.dataset.h,gear:look().gear});c=ctx});
}
const flash=t=>{const f=$('toast');f.textContent=t;f.hidden=false;clearTimeout(flash.t);flash.t=setTimeout(()=>f.hidden=true,1900)};
const again=(fn)=>{store();render();fn&&fn()};
const ACT={
 tab(t){tab=t;render()},sel(d){save.sel=clamp(save.sel+ +d,1,10);render()},close(){shut();render()},
 play(){if(G&&G.run.mode==='ch')save.sel=G.run.ch;if(save.sel>save.ch)return;if(save.run)save.coins+=Math.floor(save.run.coins);save.run=null;go(newRun('ch',save.sel))},cont(){go(save.run)},
 tower(){const r=newRun('tower');r.room=save.tower;go(r)},trial(m){if(save[m]>0)go(newRun(m))},menu(){setState('menu')},
 resume(){setState('play')},quit(){setState('menu')},mute(b){save.mute=!save.mute;if(master)master.gain.value=save.mute?0:.5;store();b.textContent='Звук: '+(save.mute?'выключен':'включён')},
 skill(k){if(performance.now()-offerAt<300)return;sfx('pick');offerCb(k)},zina(k){if(k==='heal')heal(G.st.max*.45);else learn(k);sfx('pick');setState('play')},
 deal(k){if(k){G.run.cut=1-(1-G.run.cut)*.8;learn(k);sfx('pick')}proceed()},
 spin(b){b.disabled=true;$('whl').style.transform=`rotate(${1800-(wheelI*60+30)}deg)`;sfx('door');setTimeout(()=>{if(state!=='modal'||!$('whl'))return;sfx('win');b.disabled=false;b.dataset.a='spun';b.textContent='Забрать: '+WHEEL[wheelI][0].toLowerCase()},calm?300:2700)},spun(){wheelWin()},
 revive(){if(save.gems<30)return;save.gems-=30;G.run.rev|=2;store();setState('play');reviveMe(.5)},giveup(){finish(false)},
 item(u){if(state!=='menu')return;const i=item(+u);if(i)itemSheet(i)},wear(u){const i=item(+u);save.eq[ITEMS[i.id].s]=i.u;sfx('pick');again(shut)},
 lvl(u){if(levelItem(item(+u)))sfx('coin');again(()=>itemSheet(item(+u)))},lvlmax(u){while(levelItem(item(+u)));sfx('pick');again(()=>itemSheet(item(+u)))},
 merge(u){if(merge(item(+u)))sfx('win');again(()=>itemSheet(item(+u)))},mergeall(){const n=mergeAll();if(n){sfx('win');flash('Слияний: '+n)}render()},best(){wearBest();sfx('pick');render()},
 heroes(){heroSheet()},hero(id){const h=HEROES[id];if(!save.heroes.includes(id)){if(h.ch&&save.ch>h.ch);else if(h.gem&&save.gems>=h.gem)save.gems-=h.gem;else return;save.heroes.push(id)}save.hero=id;sfx('pick');again(heroSheet)},hlvl(){if(levelHero())sfx('pick');again(heroSheet)},
 talent(){const i=drawTalent();if(i<0)return;sfx('win');render();$('t'+i).classList.add('hit');flash(TAL[i][0]+': '+TAL[i][1])},
 spice(k){const i=save.spEq.indexOf(k);if(i>=0)save.spEq.splice(i,1);else if(save.spEq.length<3)save.spEq.push(k);else return flash('Сначала убери одну из трёх');render()},
 chest(k){const r=openChest(k);if(!r)return;sfx('win');render();results(CHEST[k].n,'',r,btn('close','Забрать'))},
 buy(k){if(save.gems<40)return;save.gems-=40;if(k==='coins')save.coins+=Math.floor(400*chCoin(save.ch));else save.scr+=10+save.ch*3;sfx('coin');render()},
 mile(r){const k=save.sel+'-'+r;if(!mileReady(save.sel,+r))return flash(save.mile[k]?'Уже получено':'Пройди '+r+(+r===4?' комнаты':' комнат'));save.mile[k]=1;save.gems+=MILE.find(x=>x[0]===+r)[1];sfx('win');render()},
 quests(){modal(`<h2>Задания на сегодня</h2>${QS.map(([k,t,n,g])=>{const v=Math.min(n,save.q[k]||0);return`<div class="line"><div><strong>${t}</strong><small>${v} из ${n}</small></div>${btn('claim:'+k,save.qd[k]?'Получено':cost('gem',g),'alt sm',v<n||save.qd[k])}</div>`}).join('')}${btn('close','Закрыть','alt')}`)},
 claim(k){const q=QS.find(x=>x[0]===k);if((save.q[k]||0)<q[2]||save.qd[k])return;save.qd[k]=1;save.gems+=q[3];sfx('win');again(ACT.quests)},
 patrol(){const p=patrolGain();modal(`<h2>Доставка</h2><p>Курьеры зарабатывают, пока ты не играешь. Копится до 12 часов.</p><div class="res"><span>${I.coin}+${fmt(p.coins)}</span><span>${I.scr}+${p.scr}</span></div><p>Накоплено: ${Math.floor(p.h)} ч ${Math.floor(p.h%1*60)} мин</p>${btn('take','Забрать','go',p.coins<1)}${btn('close','Закрыть','alt')}`)},
 take(){const p=patrolGain();save.coins+=p.coins;save.scr+=p.scr;save.patrol=Date.now();sfx('win');again(shut)},
 login(){const d=save.streak%7,got=save.logged===DAY(),nm=([k,v])=>k==='chest'?{crate:'Ящик',chef:'Сундук шефа'}[v]:I[k==='coins'?'coin':k==='gems'?'gem':'scr']+v;modal(`<h2>Подарки за вход</h2><div class="days">${LOGIN.map((x,i)=>{const past=i<(got&&d===0?7:d);return`<div class="${past?'got':i===d&&!got?'now':''}"><small>День ${i+1}</small><b>${nm(x)}</b></div>`}).join('')}</div>${btn('gift',got?'Приходи завтра':'Забрать','go',got)}${btn('close','Закрыть','alt')}`)},
 gift(){if(save.logged===DAY())return;const[k,v]=LOGIN[save.streak%7];save.logged=DAY();save.streak++;sfx('win');if(k==='chest'){const it=newItem(rollR(CHEST[v].w));render();results(CHEST[v].n,'',{it:[it]},btn('close','Забрать'))}else{save[k]+=v;again(ACT.login)}},
 settings(){modal(`<h2>Настройки</h2>${btn('mute','Звук: '+(save.mute?'выключен':'включён'),'alt')}<p>Прогресс хранится в этом браузере. Чтобы перенести его на другое устройство, скопируй код и вставь там.</p><textarea id="code" rows="3" aria-label="Код сохранения">${btoa(unescape(encodeURIComponent(JSON.stringify(save))))}</textarea><div class="two">${btn('copy','Скопировать код','alt')}${btn('load','Загрузить код','alt')}</div>${btn('close','Закрыть')}`)},
 copy(){const t=$('code');navigator.clipboard?.writeText(t.value).then(()=>flash('Код скопирован')).catch(()=>{t.select();flash('Выдели и скопируй вручную')})},
 load(){try{const s=JSON.parse(decodeURIComponent(escape(atob($('code').value.trim()))));if(s.v!==2||!Array.isArray(s.inv)||!HEROES[s.hero]||s.inv.some(i=>!ITEMS[i.id]||!RAR[i.r]))throw 0;save=Object.assign(blank(),s);for(const k of['coins','gems','scr','lvl','ch','sel','tower'])save[k]=Math.max(0,+save[k]||1);for(const i of save.inv){i.u=+i.u;i.l=+i.l||1}save.ch=clamp(save.ch,1,10);save.sel=clamp(save.sel,1,save.ch);again(shut);flash('Прогресс загружен')}catch(e){flash('Код не подошёл')}}
};
function go(run){audioOn();P.look=look();startRun(run)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;audioOn();const[f,...a]=b.dataset.a.split(':');ACT[f](...a,b)});
$('bPause').onclick=pause;
addEventListener('keydown',e=>{if(e.target.tagName==='TEXTAREA')return;keys[e.code]=true;if(/^Arrow/.test(e.code)&&state==='play')e.preventDefault();
 if(e.code==='Escape'||e.code==='KeyP'){if(state==='play')pause();else if(document.querySelector('[data-a=resume]'))setState('play')}
 if(state==='modal'&&/^Digit[123]$/.test(e.code))document.querySelectorAll('[data-a^=skill]')[+e.code[5]-1]?.click()});
addEventListener('keyup',e=>keys[e.code]=false);
cv.addEventListener('pointerdown',e=>{audioOn();if(state!=='play'||joy.on)return;try{cv.setPointerCapture(e.pointerId)}catch(_){ }Object.assign(joy,{on:true,id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY})});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==joy.id||!joy.on)return;joy.x=e.clientX;joy.y=e.clientY;const d=Math.hypot(joy.x-joy.x0,joy.y-joy.y0);if(d>52){joy.x0+=(joy.x-joy.x0)*(1-52/d);joy.y0+=(joy.y-joy.y0)*(1-52/d)}});
for(const t of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,e=>{if(e.pointerId===joy.id)joy.on=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();ac&&ac.suspend().catch(()=>{})}else ac&&ac.resume().catch(()=>{})});
addEventListener('blur',()=>{joy.on=false;for(const k in keys)keys[k]=false});
setState('menu');requestAnimationFrame(frame);
