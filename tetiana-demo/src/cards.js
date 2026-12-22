const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const b64=(f,m)=>`data:${m};base64,${fs.readFileSync(path.join(__dirname,f)).toString('base64')}`;
const osw=b64('../final/fonts/Osw-700.ttf','font/ttf'),cav=b64('../final/fonts/Cav-700.ttf','font/ttf'),br=b64('../final/fin/f/gbrush.png','image/png');
// triquetra path: three semicircles
const R=100,D=R/Math.sqrt(3);const arcs=[0,1,2].map(i=>{const a=Math.PI/2+i*2*Math.PI/3+Math.PI;const c=[D*Math.cos(a),D*Math.sin(a)];const p=s=>{const t=a+Math.PI/2+s*Math.PI;return [c[0]+R*Math.cos(t+0),-(c[1]+R*Math.sin(t+0))]};let d='';for(let k=0;k<=40;k++){const q=p(k/40);d+=(k?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)}return d}).join('');
fs.writeFileSync(path.join(__dirname,'tex/tri.txt'),arcs);
const tri=(s,op,w)=>`<svg viewBox="-130 -140 260 260" style="width:${s}px;opacity:${op}"><path d="${arcs}" fill="none" stroke="#e8c987" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const Q=[[['А хто ти, бляха,','якщо забрати','всі твої'],['обов’язки?']],[['Задовбалась','бути хорошою','для всіх,'],['крім себе?']],[['А може, тобі','вигідно','нічого'],['не змінювати?']],[['Чому жінка','повинна','виправдовуватися','за те, що їй'],['добре?']],[['Всім зручна,','а сама'],['на нулі?']],[['Трохи','притрушена.'],['Зате','справжня.']]];
const css=`@font-face{font-family:O;src:url(${osw})}@font-face{font-family:C;src:url(${cav})}*{box-sizing:border-box;margin:0}body{background:transparent}
.c{width:560px;height:960px;position:relative;border-radius:46px;overflow:hidden;color:#fff;background:radial-gradient(90% 55% at 50% 0,#3a1d86,transparent),radial-gradient(90% 50% at 50% 100%,#2c1570,transparent),#0d0720}
.c:before{content:"";position:absolute;inset:20px;border:2.5px solid #d9b56e;border-radius:30px}.c:after{content:"";position:absolute;inset:30px;border:1px solid #d9b56e88;border-radius:22px}
.l{font:700 52px/1 C;color:#c79bff;position:absolute;left:0;right:0;text-align:center;top:92px;transform:rotate(-3deg)}
.q{position:absolute;left:58px;right:50px;top:190px;bottom:260px;display:flex;flex-direction:column;justify-content:center;font:700 57px/1.14 O;text-transform:uppercase}
.h{align-self:flex-start;position:relative;padding:8px 26px 10px;margin:14px 0 0 -10px;transform:rotate(-2deg);font-size:64px;white-space:nowrap}.h img{position:absolute;inset:0;width:100%;height:100%}.h span{position:relative}
.t{position:absolute;left:0;right:0;bottom:70px;text-align:center}
.b .t{top:0;bottom:0;display:grid;place-items:center}`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:560,height:960}});
const shot=async(h,n)=>{await p.setContent(`<style>${css}</style>${h}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(60);await p.screenshot({path:`tex/${n}.png`,omitBackground:true})};
for(let i=0;i<6;i++){const [L,H]=Q[i];await shot(`<div class="c"><div class="l">${i==5?'чесно попереджаю:':'твоя карта питає:'}</div><div class="q">${L.map(x=>`<p style="${x.length>14&&!x.includes(' ')?'font-size:47px':''}">${x}</p>`).join('')}${H.map(x=>`<div class="h" style="${x.length>11?'font-size:52px':''}"><img src="${br}"><span>${x}</span></div>`).join('')}</div><div class="t">${tri(110,.9,9)}</div></div>`,'c'+i)}
await shot(`<div class="c b"><div class="t">${tri(400,1,9)}</div></div>`,'back');
const d=require('@iconify-json/game-icons/icons.json').icons;
// witch: white disc minus icon => silhouette
await p.setViewportSize({width:512,height:512});
await p.setContent(`<style>*{margin:0}</style><svg width=512 height=512 viewBox="0 0 512 512"><defs><mask id=m><circle cx=256 cy=256 r=234 fill="#fff"/><g style="color:#000">${d['witch-flight'].body}</g></mask></defs><rect width=512 height=512 fill="#fff" mask="url(#m)"/></svg>`);await p.screenshot({path:'tex/witch.png',omitBackground:true});
await p.setContent(`<style>*{margin:0}</style><svg width=512 height=512 viewBox="0 0 512 512" style="color:#fff">${d['cat'].body}</svg>`);await p.screenshot({path:'tex/cat.png',omitBackground:true});
await b.close()})()
