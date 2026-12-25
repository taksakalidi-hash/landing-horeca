'use strict';
/* Данные игры: способности, предметы, герои, враги, уровни. Баланс правится здесь. */
const W=420,H=740,L=12,R=408,T=112,B=728,INK='#2a1626',TAU=Math.PI*2;
const $=i=>document.getElementById(i),cv=$('c'),ctx=cv.getContext('2d');
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt=n=>n<1e4?String(Math.floor(n)):n<1e6?(n/1e3).toFixed(n<1e5?1:0).replace('.0','')+'к':(n/1e6).toFixed(1)+'м';

/* ---------- Способности ---------- */
const ic=s=>`<svg viewBox="0 0 48 48" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`;
const knife=(x=0,r=0)=>`<g transform="translate(${x}) rotate(${r} 24 24)"><path d="M20 28V10q0-6 8-6v24z" fill="#fff"/><path d="M20 28h8v15h-8z" fill="#e23a2e"/></g>`;
const SKR=[{n:'Обычный',c:'#a9dcf5',w:10},{n:'Редкий',c:'#7fd6c9',w:7},{n:'Эпический',c:'#cfa8f0',w:3.2},{n:'Легендарный',c:'#ffc93c',w:1.2}];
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
 hp:{n:'Наваристый борщ',d:'Максимум здоровья +25%',c:'#ff9a76',max:5,i:'<path d="M4 22h40q0 20-20 20T4 22z" fill="#fff"/><ellipse cx="24" cy="22" rx="20" ry="7" fill="#b3203c"/><path d="M19 21q5-5 10 0-4 4-10 0z" fill="#fff"/><path d="M16 11q-4-4 0-8M30 11q-4-4 0-8"/>'},
 crit:{n:'Секретный приём',d:'Шанс двойного урона +15%',c:'#c9a6e8',max:3,i:'<path d="M24 3l5 12 13-3-7 11 9 9-13 1-2 12-9-9-11 6 3-13L2 21l13-3z" fill="#ffc93c"/><path d="M24 16v10M24 32v1" stroke-width="5"/>'},
 pan:{n:'Летающая сковорода',d:'Кружит рядом и бьёт врагов',c:'#ffc93c',max:3,i:'<path d="M28 28l15 15" stroke-width="8"/><circle cx="19" cy="19" r="15" fill="#5b4a5c"/><circle cx="19" cy="19" r="10" fill="#fff"/><circle cx="20" cy="19" r="4.5" fill="#ffc93c"/>'},
 move:{n:'Двойной эспрессо',d:'Скорость бега +12%',c:'#d9b48f',max:3,i:'<path d="M34 21q10-1 9 7t-11 7"/><path d="M7 18h28v12q0 11-14 11T7 30z" fill="#fff"/><ellipse cx="21" cy="18" rx="14" ry="5" fill="#6b3a22"/><path d="M16 9q-3-3 0-6M26 9q-3-3 0-6"/>'},
 pierce:{n:'Шампур',d:'Ножи пробивают врагов насквозь',c:'#ff9a76',max:1,i:'<path d="M5 43L44 4"/><circle cx="15" cy="33" r="7" fill="#e23a2e"/><circle cx="24" cy="24" r="7" fill="#ffc93c"/><circle cx="33" cy="15" r="7" fill="#4caf50"/>'},
 leech:{n:'Дегустация',d:'Каждый побеждённый враг лечит на 2,5%',c:'#a9dcf5',max:2,i:'<path d="M24 43Q4 30 5 17 7 6 17 7q5 1 7 6 2-5 7-6 10-1 12 10 1 13-19 26z" fill="#e23a2e"/><path d="M24 18v14M17 25h14" stroke="#fff" stroke-width="4"/>'},
 heal:{n:'Обед персонала',d:'Восстановить 45% здоровья',c:'#7fd6c9',max:99,i:'<ellipse cx="24" cy="30" rx="21" ry="10" fill="#fff"/><path d="M10 28q0-16 14-16t14 16q-14 6-28 0z" fill="#d98b43"/><path d="M18 18l3 7M26 17l3 7"/>'},
 shield:{r:2,n:'Крышка от кастрюли',d:'Блокирует первый удар в каждой комнате',max:2,i:'<path d="M5 32a19 19 0 0 1 38 0z" fill="#a9b8c8"/><path d="M3 32h42v6H3z" fill="#fff"/><circle cx="24" cy="10" r="4" fill="#e23a2e"/>'},
 mate:{r:1,n:'Поварёнок-помощник',d:'Летает рядом и стреляет вместе с тобой',max:2,i:'<path d="M12 20q-8-14 6-13 6-7 12 0 14-1 6 13z" fill="#fff"/><circle cx="24" cy="29" r="12" fill="#ffc79b"/><path d="M19 28v2M29 28v2M20 35q4 3 8 0"/>'},
 bolt:{r:1,n:'Микроволновка',d:'Удар бьёт током двоих соседей',max:2,i:'<rect x="4" y="9" width="40" height="30" rx="4" fill="#fff"/><rect x="9" y="14" width="22" height="20" rx="2" fill="#5b4a5c"/><path d="M21 15l-6 10h6l-3 8 9-11h-6l3-7z" fill="#ffc93c" stroke-width="1.5"/><path d="M38 16v.1M38 23v.1M38 30v.1" stroke-width="4"/>'},
 poison:{r:0,n:'Просроченная сметана',d:'Ножи долго травят врагов',max:2,i:'<path d="M10 14h28l-4 30H14z" fill="#b7e67f"/><path d="M8 8h32v7H8z" fill="#fff"/><path d="M19 25l3 3M22 25l-3 3M27 25l3 3M30 25l-3 3M20 36q4-4 8 0"/>'},
 nova:{r:1,n:'Взрывной характер',d:'Побеждённые враги взрываются',max:1,i:'<path d="M24 3l5 11 12-4-4 12 8 5-10 5 3 12-12-4-5 5-4-7-11 2 3-11-7-6 9-4-2-11 11 4z" fill="#ff9a3c"/><circle cx="24" cy="24" r="7" fill="#fff3cf"/>'},
 rain:{r:1,n:'Дождь из сковородок',d:'На врагов падают тяжёлые сковородки',max:3,i:'<path d="M10 4v10M22 2v8M36 5v9"/><ellipse cx="21" cy="30" rx="15" ry="12" fill="#5b4a5c"/><ellipse cx="21" cy="28" rx="9" ry="6" fill="#8d7a8f"/><path d="M35 34l9 8" stroke-width="7"/>'},
 home:{r:3,n:'Нюх шефа',d:'Ножи сами наводятся на врагов',max:1,i:'<circle cx="24" cy="24" r="18" fill="#fff"/><circle cx="24" cy="24" r="10" fill="#e23a2e"/><circle cx="24" cy="24" r="3" fill="#fff"/><path d="M24 2v9M24 37v9M2 24h9M37 24h9"/>'},
 revive:{r:2,n:'Вторая порция',d:'Один раз возвращает в бой с половиной здоровья',max:1,i:'<path d="M4 26h40q-2 17-20 17T4 26z" fill="#fff"/><path d="M12 25q0-14 12-14t12 14z" fill="#ff9ec0"/><path d="M24 3v12M18 9h12" stroke="#e23a2e" stroke-width="4"/>'},
 rage:{r:1,n:'Ярость шефа',d:'Меньше здоровья, больше урона: до +60%',max:1,i:'<circle cx="24" cy="26" r="18" fill="#ff7a5a"/><path d="M12 19l8 4M36 19l-8 4" stroke-width="4"/><path d="M15 37q9-9 18 0"/><path d="M12 6q-3-3 0-5M36 6q-3-3 0-5"/>'},
 trio:{r:2,n:'Комплексный обед',d:'Урон, скорость атаки и здоровье +12%',max:2,i:'<rect x="3" y="14" width="42" height="26" rx="5" fill="#e23a2e"/><circle cx="14" cy="27" r="7" fill="#ffc93c"/><circle cx="33" cy="22" r="5" fill="#fff"/><circle cx="33" cy="33" r="4" fill="#6cc24a"/>'},
 dodge:{r:0,n:'Скользкий пол',d:'Шанс увернуться от удара +12%',max:2,i:'<path d="M5 40q18-8 38 0-19 8-38 0z" fill="#a9dcf5"/><path d="M12 30l10-6 12 5 8-3-4-8-13-2-8-8-8 4z" fill="#8a5a2b"/>'},
 fora:{r:1,n:'Фора',d:'Первые 3 секунды в комнате ты неуязвим',max:1,i:'<path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="#ffc93c"/><path d="M24 17v8l5 3"/>'},
 xp:{r:0,n:'Книга рецептов',d:'Опыт +30%',max:2,i:'<path d="M6 8q10-4 18 2 8-6 18-2v32q-10-4-18 2-8-6-18-2z" fill="#fff"/><path d="M24 10v32M11 17h8M11 24h8M29 17h8M29 24h8"/>'},
 giant:{r:1,n:'Гигантские ножи',d:'Ножи крупнее, урон +15%',max:2,i:'<path d="M14 32V8q0-7 18-6v30z" fill="#fff"/><path d="M17 32h11v14H17z" fill="#e23a2e"/>'},
 exec:{r:2,n:'Сразу в духовку',d:'Шанс 5% победить обычного врага одним ударом',max:1,i:'<rect x="6" y="5" width="36" height="38" rx="4" fill="#5b4a5c"/><rect x="11" y="18" width="26" height="19" rx="3" fill="#ff9a3c"/><path d="M12 11v.1M20 11v.1M28 11v.1M36 11v.1" stroke="#fff" stroke-width="4"/>'},
 orb:{r:1,n:'Перечное кольцо',d:'Два горящих перца кружат вокруг тебя',max:2,i:'<circle cx="24" cy="24" r="17" stroke-dasharray="4 6"/><path d="M4 18q-2 14 8 14 2-8-3-14z" fill="#e23a2e"/><path d="M44 30q2-14-8-14-2 8 3 14z" fill="#e23a2e"/><path d="M6 18l3-5M42 30l-3 5" stroke="#4caf50" stroke-width="4"/>'}
};
for(const[k,v]of Object.entries({multi:2,fan:1,back:0,fire:1,ice:1,rico:2,wall:1,speed:0,dmg:0,hp:0,crit:0,pan:1,move:0,pierce:2,leech:1,heal:0}))AB[k].r=v;

/* ---------- Экипировка ---------- */
const RAR=[['Обычное','#d3c9d0'],['Хорошее','#83d463'],['Редкое','#62aef2'],['Эпическое','#bd86ee'],['Легендарное','#ffb52e'],['Мифическое','#ff6250']];
const RMUL=[1,1.4,1.95,2.7,3.7,5],RCAP=[10,15,20,30,40,50];
const SLOTS={w:'Оружие',h:'Колпак',a:'Китель',b:'Обувь',n:'Кулон',r:'Кольцо'};
const SBASE={w:['atk',8],h:['hp',14],a:['hp',22],b:['hp',12],n:['atk',3],r:['atk',2.5]};
const SETS={
 hot:{n:'Горячий цех',c:['#e23a2e','#ffc93c'],b2:['Урон +10%',{dmg:.1}],b4:['Каждый удар поджигает',{start:['fire']}],p:[['Урон +5%',{dmg:.05}],['Огонь сильнее на 30%',{burn:.3}],['Урон +8%',{dmg:.08}],['Урон +15%',{dmg:.15}]]},
 ice:{n:'Холодный цех',c:['#7cc8ff','#ffffff'],b2:['Здоровье +12%',{hpP:.12}],b4:['Получаемый урон −12%',{red:.12}],p:[['Здоровье +6%',{hpP:.06}],['Получаемый урон −4%',{red:.04}],['Здоровье +10%',{hpP:.1}],['Здоровье +18%',{hpP:.18}]]},
 night:{n:'Ночная смена',c:['#4a3f63','#cfa8f0'],b2:['Скорость атаки +8%',{rate:.08}],b4:['Шанс крита +12%',{crit:.12}],p:[['Шанс крита +4%',{crit:.04}],['Скорость бега +3%',{mv:.03}],['Крит сильнее на 20%',{cd:.2}],['Скорость атаки +8%',{rate:.08}]]}
};
const WP=[['Урон +6%',{dmg:.06}],['Шанс крита +5%',{crit:.05}],['Скорость атаки +8%',{rate:.08}],['Урон +20%',{dmg:.2}]];
const ITEMS={
 knife:{s:'w',n:'Поварской нож',d:'Ровный во всём',dm:1,rt:1,sp:430},
 cleaver:{s:'w',n:'Мясницкий тесак',d:'Бьёт редко, но тяжело, и отбрасывает',dm:1.62,rt:.66,sp:380},
 forks:{s:'w',n:'Метательные вилки',d:'Очень быстрые, урон ниже',dm:.63,rt:1.6,sp:540},
 pin:{s:'w',n:'Скалка-бумеранг',d:'Пробивает всех и возвращается',dm:.74,rt:.82,sp:400},
 ladle:{s:'w',n:'Заговорённый половник',d:'Капли супа сами находят врага',dm:.86,rt:1,sp:360}
};
const NM={hot:['Огнеупорный колпак','Китель гриль-мастера','Сапоги сталевара','Кулон «Перчик»','Кольцо «Уголёк»'],ice:['Шапка-ушанка','Тулуп морозильщика','Валенки','Кулон «Льдинка»','Кольцо «Иней»'],night:['Чёрная бандана','Чёрный китель','Кроссовки курьера','Кулон «Полумесяц»','Кольцо «Неон»']};
for(const s in NM)'habnr'.split('').forEach((k,i)=>ITEMS[s+'_'+k]={s:k,set:s,n:NM[s][i],d:'Комплект «'+SETS[s].n+'»'});
const perksOf=id=>ITEMS[id].s==='w'?WP:SETS[ITEMS[id].set].p;
const itemVal=it=>SBASE[ITEMS[it.id].s][1]*RMUL[it.r]*(1+.1*(it.l-1));
const lvCost=it=>({coins:25+15*it.l,scr:Math.ceil(it.l/3)});
function itemIcon(id){
 const I=ITEMS[id],[a,b]=I.set?SETS[I.set].c:['#fff','#e23a2e'];
 return ic({
  knife:knife(),cleaver:'<path d="M12 5h22v24H12z" fill="#fff"/><circle cx="29" cy="10" r="2"/><path d="M14 29h8v15h-8z" fill="#6b3a22"/>',
  forks:'<g id="f"><path d="M12 4v10q0 5 5 5v24M17 4v15M22 4v10q0 5-5 5" stroke-width="4"/></g><path d="M29 4v10q0 5 5 5v24M34 4v15M39 4v10q0 5-5 5" stroke-width="4"/>',
  pin:'<g transform="rotate(-45 24 24)"><rect x="9" y="17" width="30" height="14" rx="5" fill="#e0a35c"/><path d="M1 24h8M39 24h8" stroke-width="7"/></g>',
  ladle:'<path d="M30 4q8-2 8 5L26 31" stroke-width="5"/><path d="M6 28h24q0 15-12 15T6 28z" fill="#ff9a3c"/>',
  h:I.set==='ice'?`<path d="M9 26q0-18 15-18t15 18z" fill="#8a5a2b"/><path d="M6 23h36v9H6z" fill="${b}"/><path d="M6 30h9v13q-9 0-9-13zM33 30h9q0 13-9 13z" fill="#8a5a2b"/>`:I.set==='night'?`<path d="M7 30q0-20 17-20t17 20q-17-6-34 0z" fill="${a}"/><path d="M40 28l6 9-9-3z" fill="${b}"/><path d="M16 20v.1M25 17v.1M33 21v.1" stroke="${b}" stroke-width="4"/>`:`<path d="M12 32Q1 18 14 14q10-13 20 0 13 4 2 18z" fill="${a}"/><path d="M11 31h26v10H11z" fill="${b}"/>`,
  a:`<path d="M15 6l-11 9 5 10 4-2v20h22V23l4 2 5-10-11-9-9 5z" fill="${a}"/><path d="M24 11v32" /><path d="M19 20v.1M19 28v.1M19 36v.1M29 20v.1M29 28v.1M29 36v.1" stroke="${b}" stroke-width="4"/>`,
  b:`<path d="M14 6h15v20q14 2 14 13H14z" fill="${a}"/><path d="M11 38h34v6H11z" fill="${b}"/><path d="M14 13h15"/>`,
  n:`<path d="M8 4q2 20 16 22Q38 24 40 4"/><path d="M24 23l10 9-10 13-10-13z" fill="${a}"/><path d="M24 28l4 4-4 6-4-6z" fill="${b}" stroke-width="1.5"/>`,
  r:`<circle cx="24" cy="30" r="14" fill="${b}"/><circle cx="24" cy="30" r="8" fill="#fff"/><path d="M15 9l4-6h10l4 6-9 10z" fill="${a}"/>`
 }[I.s==='w'?id:I.s]);
}

/* ---------- Герои, таланты, специи ---------- */
const HEROES={
 boris:{n:'Борис',d:'Шеф старой школы. Урон и здоровье +5%',b:{dmg:.05,hpP:.05}},
 mila:{n:'Мила',d:'Су-шеф. Бег +10%, скорость атаки +8%',b:{mv:.1,rate:.08},ch:2},
 ded:{n:'Михалыч',d:'Дед-мангальщик. Начинает с острым соусом',b:{start:['fire'],burn:.3},gem:400},
 leo:{n:'Лео',d:'Бариста. Шанс крита +10%, уворот +6%',b:{crit:.1,dodge:.06},ch:5},
 roza:{n:'Роза',d:'Кондитер. Начинает с крышкой, лечение +30%',b:{start:['shield'],heal:.3},gem:900}
};
const heroCost=l=>50+35*l;
const TAL=[['Сила','Атака +1,5',{atk:1.5}],['Стойкость','Здоровье +8',{hp:8}],['Точность','Шанс крита +1%',{crit:.01}],['Закалка','Получаемый урон −1%',{red:.01}],['Аппетит','Лечение +5%',{heal:.05}],['Обаяние','Монеты +5%',{coin:.05}],['Сноровка','Скорость атаки +1%',{rate:.01}],['Порядок','Характеристики вещей +2%',{gear:.02}],['Учёба','Опыт +3%',{xp:.03}]];
const talCost=n=>Math.round(80*1.055**n);
const SPICE={
 paprika:{n:'Паприка',d:'Урон',u:4,k:'dmg',c:'#e23a2e'},salt:{n:'Соль',d:'Здоровье',u:5,k:'hpP',c:'#ffffff'},pepper:{n:'Чёрный перец',d:'Шанс крита',u:2,k:'crit',c:'#4a3f4f'},
 mint:{n:'Мята',d:'Лечение после комнаты',u:1,k:'regen',c:'#6cc24a'},curry:{n:'Карри',d:'Скорость атаки',u:2.5,k:'rate',c:'#ffb52e'},bay:{n:'Лавр',d:'Меньше урона по тебе',u:2,k:'red',c:'#3f8a4a'},
 vanilla:{n:'Ваниль',d:'Опыт',u:5,k:'xp',c:'#fff0c0'},saffron:{n:'Шафран',d:'Монеты',u:8,k:'coin',c:'#ff7a45'}
};
const spiceIcon=k=>ic(`<path d="M13 16h22v26q0 3-3 3H16q-3 0-3-3z" fill="#fff"/><path d="M13 25h22v17q0 3-3 3H16q-3 0-3-3z" fill="${SPICE[k].c}"/><path d="M12 5h24v11H12z" fill="#a9b8c8"/><path d="M19 10v.1M24 10v.1M29 10v.1" stroke-width="3"/>`);

/* ---------- Враги ---------- */
const K={t:'tomato',k:'crab',d:'dough',h:'chili',o:'onion',e:'egg',m:'shroom',f:'fugu',p:'pizza',s:'sushi',c:'cupcake',i:'icecube',z:'cheese',b:'kebab'};
const DEF={
 tomato:{n:'Помидор',hp:48,r:15,v:92,dmg:13,xp:2,col:'#e23a2e'},crab:{n:'Краб',hp:66,r:16,v:60,dmg:13,xp:3,col:'#ff8a3c'},
 dough:{n:'Тесто',hp:95,r:18,v:42,dmg:15,xp:2,col:'#f3dcae'},doughy:{hp:34,r:11,v:74,dmg:9,xp:1,col:'#f3dcae'},
 chili:{n:'Халапеньо',hp:62,r:14,v:54,dmg:19,xp:3,col:'#4caf50'},onion:{n:'Лук',hp:100,r:17,v:0,dmg:12,xp:4,col:'#a85cc4'},egg:{n:'Яйцо',hp:66,r:15,v:50,dmg:15,xp:3,col:'#fff'},
 shroom:{n:'Гриб',hp:72,r:15,v:0,dmg:13,xp:3,col:'#c9703c'},fugu:{n:'Фугу',hp:78,r:16,v:58,dmg:14,xp:3,col:'#ffd45c'},pizza:{n:'Кусок пиццы',hp:58,r:15,v:122,dmg:14,xp:3,col:'#ffc93c'},
 sushi:{n:'Нигири',hp:64,r:15,v:56,dmg:15,xp:3,col:'#ff8f6b'},cupcake:{n:'Капкейк',hp:82,r:16,v:44,dmg:14,xp:4,col:'#ff9ec0'},icecube:{n:'Льдинка',hp:88,r:16,v:40,dmg:12,xp:3,col:'#a9e6ff'},
 cheese:{n:'Сыр',hp:104,r:17,v:36,dmg:13,xp:3,col:'#ffd45c'},cheesy:{hp:36,r:11,v:80,dmg:10,xp:1,col:'#ffd45c'},kebab:{n:'Шампур',hp:80,r:15,v:50,dmg:18,xp:4,col:'#a8552e'},
 pelmen:{boss:'Царь-пельмень',hp:1500,r:40,v:46,dmg:18,xp:26,col:'#f3dcae',bul:'cream',min:'doughy',atk:['jump','lobs','spawn']},
 burger:{boss:'Бургерзилла',hp:1750,r:46,v:50,dmg:19,xp:26,col:'#d98b43',bul:'fry',min:'tomato',atk:['jump','spin','spray','spawn']},
 octo:{boss:'Осьмишеф',hp:1800,r:42,v:44,dmg:19,xp:26,col:'#d85a8a',bul:'ink',min:'crab',atk:['spin','lobs','wave','ring']},
 don:{boss:'Дон Маргарита',hp:1850,r:44,v:52,dmg:20,xp:26,col:'#ffc93c',bul:'olive',min:'pizza',atk:['dash','ring','bounce','spawn']},
 shogun:{boss:'Сёгун-ролл',hp:1850,r:40,v:58,dmg:20,xp:26,col:'#3c5a3c',bul:'wasabi',min:'sushi',atk:['dash','spray','cross','dash','wave']},
 cake:{boss:'Королева Наполеон',hp:1950,r:44,v:36,dmg:20,xp:26,col:'#ffb3cc',bul:'cherry',min:'cupcake',atk:['lobs','spin','spawn','bounce']},
 cone:{boss:'Ледяной Рожок',hp:1950,r:40,v:50,dmg:20,xp:26,col:'#a9e6ff',bul:'frost',min:'icecube',atk:['wave','jump','spin','bounce']},
 roque:{boss:'Граф Рокфор',hp:2000,r:42,v:46,dmg:21,xp:26,col:'#f2e6b0',bul:'mold',min:'cheesy',atk:['spawn','cross','ring','jump']},
 steak:{boss:'Мраморный Стейк',hp:2100,r:46,v:56,dmg:22,xp:26,col:'#b8323a',bul:'ember',min:'chili',atk:['dash','cross','jump','spray']},
 critic:{boss:'Критик Язва',hp:2400,r:36,v:58,dmg:22,xp:26,col:'#4a3f63',bul:'note',min:'egg',atk:['spray','wave','cross','jump','spin','spawn','bounce']}
};
const COST={t:1,k:1.4,d:1.6,h:1.5,o:1.7,e:1.5,m:1.4,f:1.5,p:1.4,s:1.5,c:1.7,i:1.5,z:1.8,b:1.8};

/* ---------- Уровни ---------- */
const TH=(a,b,g,wall,wl,trim)=>({a,b,g,wall,wl,trim});
const CH=[
 {n:'Заготовочная',pool:'ttkd',mid:'t',boss:'pelmen',th:TH('#24a89d','#1c978d','#178278','#ffc93c','#eeb22a','#e23a2e'),lay:[0,1,2,3]},
 {n:'Горячий цех',pool:'tthe',mid:'h',boss:'burger',th:TH('#6b3a68','#5f315c','#50284e','#ff7a45','#ea6533','#ffc93c'),lay:[1,5,7,4]},
 {n:'Рыбный цех',pool:'kkfs',mid:'k',boss:'octo',th:TH('#3c7fc0','#3473b1','#2a639c','#f7f3ea','#ddd6c8','#e23a2e'),lay:[8,9,2,3]},
 {n:'Пиццерия',pool:'tpmp',mid:'m',boss:'don',th:TH('#3d9a5b','#348b50','#2a7642','#e8533f','#d2432f','#fff3cf'),lay:[0,10,5,7]},
 {n:'Суши-бар',pool:'sfoh',mid:'f',boss:'shogun',th:TH('#c98a4a','#bb7c3e','#a56b32','#3c3550','#322b45','#e23a2e'),lay:[6,8,11,1]},
 {n:'Кондитерская',pool:'cded',mid:'d',boss:'cake',th:TH('#f08db0','#e67da3','#d36a91','#a9e6df','#92d6ce','#ffc93c'),lay:[10,3,2,5]},
 {n:'Морозилка',pool:'ikci',mid:'i',boss:'cone',th:TH('#8fcdf0','#7ec0e6','#69add6','#2f5f94','#274f7e','#ffffff'),lay:[9,8,11,0]},
 {n:'Сырный погреб',pool:'zmpo',mid:'z',boss:'roque',th:TH('#8a6a4f','#7d5e45','#6a4e38','#4f3a52','#432f46','#ffc93c'),lay:[4,11,10,6]},
 {n:'Гриль-двор',pool:'bhze',mid:'b',boss:'steak',th:TH('#4a4552','#403b48','#33303b','#d6422c','#bf3521','#ffb52e'),lay:[7,12,1,7]},
 {n:'Зал критика',pool:'bscifo',mid:'o',boss:'critic',th:TH('#a32b45','#94233c','#7d1b30','#2f2740','#272036','#ffc93c'),lay:[12,11,10,9,7]}
];
// Раскладки: o препятствия [вид,x,y,w,h] (c стол, s плита, b ящик, w лужа: сквозь неё летят снаряды), v огненные решётки
const LAY=[
 {o:[['c',62,360,92,42],['c',266,360,92,42]]},
 {o:[['s',160,330,100,56],['b',44,500,44,40],['b',332,500,44,40]]},
 {o:[['c',12,300,130,42],['c',278,450,130,42]]},
 {o:[['b',88,250,46,40],['b',286,250,46,40],['b',88,480,46,40],['b',286,480,46,40]]},
 {o:[['s',160,270,100,56],['c',56,430,46,110],['c',318,430,46,110]]},
 {o:[['c',110,390,200,42]]},
 {o:[['c',56,270,46,110],['c',318,270,46,110],['b',188,470,44,40]]},
 {o:[['s',160,400,100,56]],v:[[60,300,70,50],[290,300,70,50],[60,520,70,50],[290,520,70,50]]},
 {o:[['w',130,330,160,90],['b',50,500,44,40],['b',326,500,44,40]]},
 {o:[['w',40,280,110,70],['w',270,450,110,70],['b',300,280,44,40]]},
 {o:[['c',164,260,92,42],['b',60,400,44,40],['b',316,400,44,40],['c',164,520,92,42]]},
 {o:[['c',12,400,110,42],['c',298,400,110,42],['w',160,270,100,60]]},
 {o:[['b',100,320,44,40],['b',276,320,44,40]],v:[[175,380,70,50],[50,480,70,50],[300,480,70,50]]},
 {o:[['b',40,430,44,40],['b',336,430,44,40]]}
];
const chHp=c=>1.33**(c-1),chDm=c=>1.23**(c-1),chCoin=c=>1.25**(c-1);
