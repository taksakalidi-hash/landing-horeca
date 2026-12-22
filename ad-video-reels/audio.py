"""Сводит голос, музыку и звуковые эффекты в mix.wav. Нужны numpy и ffmpeg."""
import numpy as np, subprocess, wave
SR=48000; D=46.6; N=int(SR*D); rng=np.random.default_rng(7)
v=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","voice.mp3","-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout,np.float32)
vo=np.zeros(N)
for a,b,o in [(0,11.5,.35),(11.5,14.9,.45),(14.9,20,.6),(20,22,.68),(22,24.7,.75),(24.7,25.7,1.0),(25.7,27.2,1.4),(27.2,30.4,1.95),(30.4,32.4,2.7),(32.4,34.15,3.0),(34.15,36.3,3.3),(36.3,40.96,3.8)]:
    s=v[int(a*SR):int(b*SR)].astype(float).copy(); f=int(.012*SR); s[-f:]*=np.linspace(1,0,f); i=int((a+o)*SR); s=s[:N-i]; vo[i:i+len(s)]+=s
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
        if 4.95<T<45 and T<D-1:
            t=tt(.35); f=ch[k%4][[2,4,3,4,2,3,4,3][q]]*2; i=int(T*SR); n=np.sin(2*np.pi*f*t)*np.exp(-t*13)*np.minimum(1,t/.004); mus[i:i+len(n)]+=n*.055
        if q%2==0 and 11.9<T<40.1:
            t=tt(.3); n=np.sin(2*np.pi*np.cumsum(45+70*np.exp(-t*30))/SR)*np.exp(-t*12); i=int(T*SR); mus[i:i+len(n)]+=n*.2
env=np.convolve(np.abs(vo),np.ones(9600)/9600,'same'); duck=1-.5*np.clip(env/.07,0,1)
L+=mus*duck; R+=np.roll(mus,300)*duck
for T,g in [(2.65,.5),(10.2,.3),(11.1,.55),(13.46,.55),(21.72,.5),(30.9,.5),(36.2,.6),(38.34,.6),(40.5,.45)]: put(boom(),T,g)
for T,g,p in [(1.7,.4,0),(9.86,.8,0),(22.6,.5,.5),(25.4,.5,.5),(26.9,.5,.5),(35.1,.4,0),(40.0,.6,0)]: put(whoosh(),T,g,p)
for T in (7.58,8.42,9.3): put(whoosh(.24),T-.04,.5); put(tick(1500),T+.14,.6)
for a,b,n in [(.35,1.9,17),(5.07,7,22),(15.6,17.85,24),(17.92,18.85,8),(19.05,20.35,14),(33.25,34.7,18)]:
    for x in np.linspace(a,b,n): put(tick(2000+rng.random()*700),x+rng.random()*.02,.10+rng.random()*.05,rng.random()*.4-.2)
for T,f in [(31.3,880),(31.65,1174.7),(33.6,587),(34.0,740),(34.4,880)]: put(bell(f,.9),T,.07)
put(tick(1200),45,1); put(bell(1318.5,1.6),45.05,.1)
M=np.stack([L+vo,R+vo],1); M[-int(.9*SR):]*=np.linspace(1,0,int(.9*SR))[:,None]; M=np.tanh(M*.95)
w=wave.open("mix.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((M*32000).astype('<i2').tobytes()); w.close()
