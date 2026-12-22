// node render.js <outDir> [t1,t2,...]  — без списка рендерит все кадры
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const FPS=30,DUR=+fs.readFileSync(path.join(__dirname,'timing.js'),'utf8').match(/DUR=([\d.]+)/)[1],out=process.argv[2],list=process.argv[3]&&process.argv[3].split(',').map(Number);
(async()=>{fs.mkdirSync(out,{recursive:true});const N=list?list.length:Math.round(FPS*DUR);let i=0;const b=await chromium.launch();
await Promise.all([...Array(require('os').cpus().length).keys()].map(async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.join(__dirname,'index.html')+'#r');await p.evaluate(()=>window.ready);
while(i<N){const k=i++;await p.evaluate(t=>seek(t),list?list[k]:k/FPS);await p.screenshot({path:`${out}/${String(k).padStart(5,'0')}.jpg`,type:'jpeg',quality:94})}}));await b.close()})();
