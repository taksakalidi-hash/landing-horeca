export const W=1080,H=1920;
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const p=(t,a,b)=>cl((t-a)/(b-a));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const E={out:x=>1-Math.pow(1-x,4),out2:x=>1-(1-x)*(1-x),expo:x=>x>=1?1:1-Math.pow(2,-10*x),in:x=>x*x*x,io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,
 back:(x,s=1.9)=>1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2),
 el:x=>x<=0?0:x>=1?1:Math.pow(2,-9*x)*Math.sin((x*9-.75)*2*Math.PI/3)+1};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f&&f(g,w,h);return c};
export const F={wide:'900 {}px "Unbounded Variable"',dela:'{}px "Dela Gothic One"',mono:'{}px "Rubik Mono One"',osw:'700 {}px Oswald',osl:'400 {}px Oswald',wet:'{}px "Rubik Wet Paint"',dirt:'{}px "Rubik Dirt"',man:'700 {}px Manrope',manx:'800 {}px Manrope',man5:'500 {}px Manrope',yes:'{}px "Yeseva One"'};
export const font=(g,f,s)=>g.font=F[f].replace('{}',s);
export function T(g,s,x,y,size,f,col,o={}){g.save();g.translate(x,y);if(o.r)g.rotate(o.r);if(o.s!=null)g.scale(o.s,o.s);if(o.sx||o.sy)g.scale(o.sx||1,o.sy||1);if(o.a!=null)g.globalAlpha*=o.a;font(g,f,size);g.letterSpacing=(o.ls||0)+'px';g.textAlign=o.al||'center';g.textBaseline=o.bl||'middle';
 if(o.stroke){g.strokeStyle=o.stroke;g.lineWidth=o.lw||8;g.lineJoin='round';g.strokeText(s,0,0)}if(col){g.fillStyle=col;g.fillText(s,0,0)}g.restore()}
// строка, растянутая ровно в прямоугольник
export function fit(g,s,x,y,w,h,f,col,o={}){g.save();font(g,f,200);g.textAlign='left';g.textBaseline='alphabetic';const m=g.measureText(s),mw=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,mh=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;g.translate(x,y);g.scale(w/mw,h/mh);if(o.stroke){g.strokeStyle=o.stroke;g.lineWidth=o.lw||10;g.lineJoin='round';g.strokeText(s,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)}g.fillStyle=col;g.fillText(s,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);g.restore()}
export const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
export const bg=(g,c1,c2)=>{const q=g.createRadialGradient(W/2,H*.45,100,W/2,H*.5,1250);q.addColorStop(0,c1);q.addColorStop(1,c2);g.fillStyle=q;g.fillRect(0,0,W,H)};
