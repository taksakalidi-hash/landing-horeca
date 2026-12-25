'use strict';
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

