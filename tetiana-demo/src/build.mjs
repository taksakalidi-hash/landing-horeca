import {build} from 'esbuild';import fs from 'fs';
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,format:'iife',target:'es2020',loader:{'.webp':'dataurl'},legalComments:'none'});
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');const f=(p,k)=>fs.readFileSync(`node_modules/@fontsource/${p}`).toString('base64');
let h=fs.readFileSync('src/index.html','utf8');
const F=(n,p,w)=>['cyrillic','latin'].map(s=>`@font-face{font-family:${n};font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${f(`${p}/files/${p}-${s}-${w}-normal.woff2`)}) format("woff2");unicode-range:${s=='cyrillic'?'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116':'U+0000-00FF,U+2000-206F,U+20AC,U+2122'}}`).join('');
const cav=`@font-face{font-family:Cav;font-weight:700;font-display:swap;src:url(data:font/ttf;base64,${fs.readFileSync('../final/fonts/Cav-700.ttf').toString('base64')})}`;
h=h.replace('/*FONTS*/',()=>F('Forum','forum',400)+F('Onest','onest',400)+F('Onest','onest',600)+cav).replaceAll('%PHOTO%',()=>'data:image/webp;base64,'+fs.readFileSync('tex/photo.webp').toString('base64')).replaceAll('%TRI%',fs.readFileSync('tex/tri.txt','utf8')).replace('/*JS*/',()=>js);
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/index.html',h);console.log((h.length/1024).toFixed(0)+' KB');
