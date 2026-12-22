"""Сводит голос, музыку и звуковые эффекты в mix.wav. Нужны numpy и ffmpeg."""
import numpy as np, subprocess, wave, json, re
m=re.match(r"const T=(\[.*?\]),DUR=([\d.]+)",open("timing.js").read()); T_=json.loads(m[1]); SR=48000; D=float(m[2]); N=int(SR*D); rng=np.random.default_rng(7)
v=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","voice.wav","-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout,np.float32)
vo=np.zeros(N); q=min(N,len(v)); vo[:q]=v[:q]
vo*=.8/np.abs(vo).max()
L=np.zeros(N);R=np.zeros(N)
def put(x,t,g=1,pan=0):
    i=int(t*SR); x=x[:N-i]; L[i:i+len(x)]+=x*g*(1-max(pan,0)); R[i:i+len(x)]+=x*g*(1+min(pan,0))
def tt(d): return np.arange(int(d*SR))/SR
def filt(x,lo,hi):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(F/(1+(f/hi)**4)*(1-1/(1+(f/max(lo,1))**4)),len(x))
def boom():
    t=tt(1.8); f=46+90*np.exp(-t*22); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3)+.25*filt(rng.normal(size=len(t)),200,2500)*np.exp(-t*28)
def whoosh(d=.6):
    t=tt(d); n=rng.normal(size=len(t)); e=np.sin(np.pi*(t/d)**1.6)**2; return (filt(n,300,1500)*(1-t/d)+filt(n,900,5000)*(t/d))*e
def tick(f=2300):
    t=tt(.03); return (filt(rng.normal(size=len(t)),1500,6000)+.3*np.sin(2*np.pi*f*t))*np.exp(-t*220)
def bell(f,d=1.2):
    t=tt(d); return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t))*np.exp(-t*5)
# музыка: тёплые аккорды и мягкий пульс, 100 уд/мин
beat=.6; ch=[[110,164.81,220,261.63,329.63],[87.31,174.61,220,261.63,349.23],[130.81,196,246.94,329.63,392],[98,146.83,196,246.94,293.66]]
mus=np.zeros(N)
for k in range(int(D/(beat*4))+1):
    t=tt(beat*4+1.2); e=np.minimum(1,t/.8)*np.minimum(1,(t[-1]-t)/1.2)
    x=sum(np.sin(2*np.pi*f*t+p)+.5*np.sin(2*np.pi*f*1.004*t)+.18*np.sin(4*np.pi*f*t) for p,f in enumerate(ch[k%4]))*e
    i=int(k*beat*4*SR); x=x[:max(0,N-i)]; mus[i:i+len(x)]+=x*.05
    for q in range(8):
        T=k*beat*4+q*beat/2
        if T_[3]<T<D-1.5 and T<D-1:
            t=tt(.35); f=ch[k%4][[2,4,3,4,2,3,4,3][q]]*2; i=int(T*SR); n=np.sin(2*np.pi*f*t)*np.exp(-t*13)*np.minimum(1,t/.004); mus[i:i+len(n)]+=n*.055
        if q%2==0 and T_[9]<T<T_[29]:
            t=tt(.3); n=np.sin(2*np.pi*np.cumsum(45+70*np.exp(-t*30))/SR)*np.exp(-t*12); i=int(T*SR); mus[i:i+len(n)]+=n*.2
env=np.convolve(np.abs(vo),np.ones(9600)/9600,'same'); duck=1-.5*np.clip(env/.07,0,1)
L+=mus*duck; R+=np.roll(mus,300)*duck
t=T_
for T,g in [(t[0]+.78,.4),(t[1]+.43,.55),(t[8]+.08,.5),(t[9]-.1,.3),(t[10]+.03,.55),(t[23]+.03,.55),(t[26]+1.03,.55),(t[28]+.03,.6),(t[29]+.25,.45)]: put(boom(),T,g)
for T,g,p in [(t[9]-.45,.8,0),(t[18]-.3,.5,.5),(t[20]-.4,.5,.5),(t[21]-.4,.5,.5),(t[29]-.3,.6,0)]: put(whoosh(),T,g,p)
for T,f in [(.05,1174.7),(t[4],988),(t[5],988),(t[6],988),(t[7]+.7,784),(t[17]+.5,1318.5)]: put(bell(f,.8),T,.09); put(bell(f*1.335,.8),T+.09,.07)
for i in range(4): put(bell([587,740,880,1174.7][i],.9),t[12+i],.06)
for T in (t[16]+(t[17]-t[16])*.5,t[16]+(t[17]-t[16])*.75,t[17]-.1): put(tick(1400),T,.8)
for a,b,n in [(t[3],t[4]-.35,30),(t[11],t[12]-.2,14)]:
    for x in np.linspace(a,b,n): put(tick(2000+rng.random()*700),x+rng.random()*.02,.10+rng.random()*.05,rng.random()*.4-.2)
M=np.stack([L+vo,R+vo],1); M[-int(.9*SR):]*=np.linspace(1,0,int(.9*SR))[:,None]; M=np.tanh(M*.95)
w=wave.open("mix.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((M*32000).astype('<i2').tobytes()); w.close()
