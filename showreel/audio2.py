import numpy as np,wave
from scipy.signal import butter,sosfilt,fftconvolve
sr=48000;N=int(sr*31.2);L=np.zeros(N);Rr=np.zeros(N);rev=np.zeros(N);bus=np.zeros(N);R=np.random.default_rng(3)
f=lambda x,a,t='low',o=2:sosfilt(butter(o,a,t,fs=sr,output='sos'),x)
tt=lambda d:np.arange(int(d*sr))/sr
def put(x,t,g=1,pan=0,rv=0,b=False):
    i=int(t*sr);x=x[:max(0,N-i)]
    if b: bus[i:i+len(x)]+=x*g
    else: L[i:i+len(x)]+=x*g*(1-max(0,pan));Rr[i:i+len(x)]+=x*g*(1+min(0,pan))
    if rv: rev[i:i+len(x)]+=x*g*rv
def kick(d=.34):t=tt(d);return np.tanh(2.2*np.sin(2*np.pi*(48*t+ (150/28)*(1-np.exp(-28*t))))*np.exp(-t*9))*np.minimum(1,(d-t)*60)
def clap():
    t=tt(.25);n=f(R.normal(size=len(t)),[900,6500],'band');e=np.exp(-t*22)+sum(np.where(t>=k,np.exp(-(t-k)*180),0) for k in(0,.011,.022));return n*e*.5
def hat(d=.05):t=tt(d*3);return f(R.normal(size=len(t)),7500,'high')*np.exp(-t/d*1.8)*.4
def whoosh(d,up=True):
    t=tt(d);n=R.normal(size=len(t));k=t/d;o=np.zeros(len(t))
    for i,c in enumerate((400,900,1900,4000,7500)):
        p=(i+.5)/5;q=k if up else 1-k;o+=f(n,[c*.7,c*1.4],'band')*np.exp(-((q-p)/.28)**2)
    return o*np.sin(np.pi*np.clip(k,0,1))**.7*.9
def boom(d=1.6):t=tt(d);return np.tanh(3*np.sin(2*np.pi*(34*t+9*(1-np.exp(-10*t))))*np.exp(-t*3.2))+f(R.normal(size=len(t)),1800)*np.exp(-t*16)*.9
def thud():t=tt(.2);return np.sin(2*np.pi*(85*t+5*(1-np.exp(-40*t))))*np.exp(-t*24)+f(R.normal(size=len(t)),3000)*np.exp(-t*90)*.6
def pop(a=420):t=tt(.11);return np.sin(2*np.pi*(a*t+a*2.2*t*t*4))*np.exp(-t*34)
def bell(a,d=1.4):t=tt(d);return sum(np.sin(2*np.pi*a*m*t)*np.exp(-t*(3+m*1.6))*g for m,g in((1,1),(2.01,.45),(3.02,.22),(5.4,.1)))*.5
def saw(a,d,cut,q=1):
    t=tt(d);x=sum(((a*u*t+p)%1)*2-1 for u,p in((1,0),(1.006,.3),(.995,.6)))/3;return f(x,cut)*np.minimum(1,t*300)*np.minimum(1,(d-t)*80)
mid=lambda m:440*2**((m-69)/12)

B=.4;kk=[]
def eng(d,a,b,g=1):
    t=tt(d);k=t/d;fr=a+(b-a)*k**1.6;ph=np.cumsum(fr)/sr;x=sum(((ph*m)%1*2-1)*w for m,w in((1,1),(.5,.8),(2.01,.4)));n=f(R.normal(size=len(t)),[300,2600],'band')*.5;return f(np.tanh(1.6*(x+n)),2400)*np.sin(np.pi*np.clip(k,0,1))**.5*g
def glass():
    t=tt(1.1);x=f(R.normal(size=len(t)),3500,'high')*np.exp(-t*7)*.7
    for i in range(26):
        s=int(R.random()*.4*sr);q=t[:len(t)-s];a=2200+R.random()*6000;x[s:]+=np.sin(2*np.pi*a*q)*np.exp(-q*(14+R.random()*20))*.12
    return x
def blast(d=2.2):
    t=tt(d);n=R.normal(size=len(t));return np.tanh(2.6*(f(n,420)*np.exp(-t*2.6)*2.4+np.sin(2*np.pi*(30*t+14*(1-np.exp(-9*t))))*np.exp(-t*2.4)+f(n,[600,5000],'band')*np.exp(-t*9)*.8))
def bell808(a,d=.32):
    t=tt(d);sq=lambda q:np.sign(np.sin(2*np.pi*q*t));return f(sq(a)+sq(a*1.48)*.8,[a*.8,a*6],'band')*np.exp(-t*11)*.35
def flap(d,g=1):
    n=int(d*28)
    return n
# интро
t=tt(1.2);put(f(R.normal(size=len(t)),[100,900],'band')*.1*(t/1.2)**2,0);put(thud(),.02,1,0,.6);put(boom(1.2),.0,.35,0,.5)
for i in range(6):put(hat(.012),.8+i*.06,.8,(-1)**i*.5);put(pop(1500+i*170),.8+i*.06,.18)
put(whoosh(.7),.5,.6);put(blast(),1.2,1.05,0,.5);put(glass(),1.2,.9,.2,.4);put(glass(),1.32,.5,-.5,.4)
for x in(1.45,1.72):put(whoosh(.22),x-.1,.4);put(thud(),x+.12,.8,0,.3)
put(eng(1.6,60,190),1.9,.34)
root=[29,29,32,27,29,29,34,32];mel=[12,12,15,12,10,12,7,10,12,12,15,17,15,12,10,7]
def beat(a,b,full=1):
    n=int(round((b-a)/(B/2)))
    for i in range(n):
        x=a+i*B/2;r=root[int(x/1.6)%8]
        if i%8 in(0,3,6) or(i%16==13):
            kk.append(x);put(kick(),x,1);t=tt(.36);put(np.tanh(3*np.sin(2*np.pi*mid(r)*t*1.0)*np.exp(-t*3.4))*np.minimum(1,(.36-t)*50),x,.5,b=True)
        if i%8==4:put(clap(),x,.85,0,.3);put(thud(),x,.35)
        put(hat(.025),x,.45,.25);put(hat(.014),x+B/4,.3,-.3)
        if i%16==15:
            for q in(0,.066,.133):put(hat(.012),x+q,.55,.3)
        if full:put(bell808(mid(r+36+mel[i%16]-12)),x,.5 if i%2==0 else .34,.2 if i%2 else -.2,.35)
beat(3.2,19.2);beat(20,25.6);beat(25.6,26.8,0)
# машина
put(eng(.9,90,260),3.15,.5,-.3,.2);put(whoosh(1.0),3.6,.9,0,.5);put(eng(1.0,240,120),4.05,.5,.4,.3);put(eng(1.5,150,300),4.9,.34,0,.2)
for i in range(24):put(whoosh(.09),5.05+i*.055,.3,(-1)**i*.6)
# визитки
for i in range(34):put(whoosh(.08),6.45+i*.085,.2+.1*R.random(),R.random()*1.4-.7)
for x in(7.25,7.87,8.49):put(whoosh(.3),x-.05,.6);put(thud(),x+.24,.9,0,.3);put(bell(mid(84),.6),x+.24,.14,.3,.4)
# телефон
for d,a in((10.1,60),(10.55,72),(10.65,76),(10.75,79),(10.35,67),(10.85,84),(11.2,88)):put(pop(300+a*4),d+.05,.6,0,.3);put(whoosh(.18),d,.35)
for n,x in((84,11.28),(91,11.38)):put(bell(mid(n),.8),x,.35,.2,.5)
# листы, планер
for i in range(40):put(whoosh(.1),12.9+i*.075,.26,R.random()*1.4-.7)
put(whoosh(.45),13.3,.8);put(thud(),13.68,1,0,.3);put(whoosh(.25),14.3,.6);put(thud(),14.5,1)
for x in(14.0,14.12,14.24,14.36):put(pop(900),x,.25)
# калькулятор
for i,x in enumerate((16.55,16.7,16.95,17.1,17.4,17.5)):put(pop(700+i*60),x,.7,(-1)**i*.3);put(hat(.01),x,1)
put(thud(),17.95,1.2,0,.5);put(boom(1.2),17.95,.7,0,.4);put(bell(mid(89),1.2),17.97,.4,0,.6);put(bell(mid(96),1.2),18.05,.3,0,.6)
for i in range(12):put(whoosh(.14),18.02+i*.05,.3,R.random()-.5);put(pop(420+i*40),18.8+i*.03,.25)
# взрыв и бургер
t=tt(1.2);put(f(R.normal(size=len(t)),1200,'high')*(t/1.2)**3*.35,18.0);put(blast(2.6),19.0,1.15,0,.6);put(boom(2.2),19.0,.9)
put(whoosh(.5,False),19.3,.6);put(whoosh(.4),20.95,.9);put(thud(),21.32,1.5,0,.4);put(boom(1.2),21.32,.7)
t=tt(.35);put(f(R.normal(size=len(t)),[700,3800],'band')*np.exp(-t*12)*(1+np.sin(t*190))*.5,21.32,.8,0,.2)
# система
for x in(22.8,23.05,23.3,23.55):put(whoosh(.2),x-.04,.4);put(pop(520),x+.12,.6,.2,.3)
for i in range(16):put(pop(800+i*70),22.8+i*.08,.16,(-1)**i*.4)
# вихрь, схлопывание
put(glass(),25.6,.9,0,.4);put(whoosh(1.5),25.7,1.0,0,.5);t=tt(1.55);put(np.sin(2*np.pi*(90*t+240*t**3))*(t/1.55)**2*.3,25.6);put(eng(1.5,100,420),25.65,.4)
put(blast(2.6),27.2,1.0,0,.8);put(boom(2.8),27.2,1.0,0,.8)
for n in(41,48,56,60,65):put(saw(mid(n),3,1500)*np.exp(-tt(3)*1.3),27.2,.12,0,.6)
for i in range(6):put(thud(),27.9+i*.3,.55);put(hat(.03),27.9+i*.3,.6)
put(pop(600),29.62,.7);put(bell(mid(89),1.4),29.65,.35,0,.8)
for x in(6.4,9.6,12.8,16,22.4):put(whoosh(.4),x-.2,.8,(-1)**int(x),.3);put(boom(.8),x,.45)
# сайдчейн
d=np.ones(N)
for x in kk:
    i=int(x*sr);k=tt(.2);d[i:i+len(k)]=np.minimum(d[i:i+len(k)],.2+.8*k/.2)
L+=bus*d;Rr+=bus*d
t=tt(1.5);out=[]
for c in(L,Rr):
    ir=f(R.normal(size=len(t)),[300,6500],'band')*np.exp(-t*4.2);ir/=np.sqrt((ir**2).sum());c=c+fftconvolve(rev,ir)[:N]*.42;out.append(f(c,28,'high'))
o=np.array(out);o=np.tanh(o*1.15/np.percentile(np.abs(o),99.7)*.8);o[:,-int(.3*sr):]*=np.linspace(1,0,int(.3*sr));o*=.89/np.abs(o).max()
w=wave.open('a2.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o.T*32767).astype('<i2').tobytes());print([round(float(np.sqrt((o[:,i*sr:(i+1)*sr]**2).mean())),2) for i in range(31)])
