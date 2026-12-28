import numpy as np,wave
from scipy.signal import butter,sosfilt,fftconvolve
sr=48000;N=int(sr*32.2);L=np.zeros(N);Rr=np.zeros(N);rev=np.zeros(N);bus=np.zeros(N);R=np.random.default_rng(3)
f=lambda x,a,t='low',o=2:sosfilt(butter(o,a,t,fs=sr,output='sos'),x)
tt=lambda d:np.arange(int(d*sr))/sr
MAP=False
def mp(t):return t if t<7 else 7+(t-7)*5 if t<7.5 else t+2 if t<16.5 else t+6
def put(x,t,g=1,pan=0,rv=0,b=False):
    if MAP:t=mp(t)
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

B=60/129.2;kk=[];Q=lambda x,_b,*a,**k:put(x,_b*B,*a,**k)
def tone(n,d,g=1,det=3):t=tt(d);return sum(np.sin(2*np.pi*(mid(n)+i*det*.3)*t+i) for i in(-1,0,1))*np.minimum(1,t*6)*np.minimum(1,(d-t)*3)*g/3
def riser(d,g=1):t=tt(d);k=t/d;return (f(R.normal(size=len(t)),1400,'high')*k**3*.45+np.sin(2*np.pi*(110*t+260*t*t/d))*k**2.5*.16)*g
def click():return pop(1500)*.6+hat(.01)[:len(pop(1500))] if len(hat(.01))>=len(pop(1500)) else pop(1500)
def key():
    t=tt(.05);a=R.random();return (f(R.normal(size=len(t)),[1200+a*900,6000],'band')*np.exp(-t*140)*1.1+np.sin(2*np.pi*(210+a*60)*t)*np.exp(-t*90)*.35)
def zap(d=.5,a=90):t=tt(d);x=np.sign(np.sin(2*np.pi*(a*t+3*np.sin(t*70))))*(.5+.5*R.random(len(t)));return f(x,[200,4200],'band')*np.exp(-t*5)*.6
# ---------- мягкая версия: те же ноты и моменты, но округлые тембры, плавная атака, меньше верха
at=lambda x,ms:x*np.minimum(1,np.arange(len(x))/(ms*sr/1000))
def kick(d=.34):t=tt(d);return at(np.sin(2*np.pi*(47*t+(75/24)*(1-np.exp(-24*t))))*np.exp(-t*8.5),4)*np.minimum(1,(d-t)*40)*.98
def clap():t=tt(.22);return at(f(f(R.normal(size=len(t)),[600,3800],'band'),5000)*np.exp(-t*24),6)*.55
def hat(d=.05):t=tt(d*3);return at(f(f(R.normal(size=len(t)),5500,'high'),12000)*np.exp(-t/d*1.8),2)*.34
def whoosh(d,up=True):
    d=d*1.35;t=tt(d);n=R.normal(size=len(t));k=t/d;o=np.zeros(len(t))
    for i,c in enumerate((260,520,1050,2100,4000)):
        p=(i+.5)/5;q=k if up else 1-k;o+=f(n,[c*.7,c*1.4],'band')*np.exp(-((q-p)/.34)**2)*(1-.13*i)
    return o*np.sin(np.pi*k)**1.4*.8
def boom(d=1.6):t=tt(d);return at(np.sin(2*np.pi*(38*t+4.5*(1-np.exp(-9*t))))*np.exp(-t*2.8)*1.05+f(R.normal(size=len(t)),420)*np.exp(-t*9)*.5,8)
def thud():t=tt(.24);return at(np.sin(2*np.pi*(72*t+2.2*(1-np.exp(-30*t))))*np.exp(-t*18)+f(R.normal(size=len(t)),700)*np.exp(-t*50)*.35,5)
def pop(a=420):t=tt(.16);a=190+a*.16;return at(np.sin(2*np.pi*(a*t+a*.05*(1-np.exp(-60*t))))*np.exp(-t*30)+f(R.normal(size=len(t)),1500)*np.exp(-t*110)*.3,4)*.8
def bell(a,d=1.4):t=tt(d);a=a/2;return at((np.sin(2*np.pi*a*t)+.22*np.sin(4*np.pi*a*t)*np.exp(-t*4)+.05*np.sin(6*np.pi*a*t)*np.exp(-t*8))*np.exp(-t*2.9),14)*np.minimum(1,(d-t)*25)*.55
def saw(a,d,cut,q=1):t=tt(d);x=sum(((a*u*t+p)%1)*2-1 for u,p in((1,0),(1.004,.3),(.997,.6)))/3;return f(f(x,cut*.9),cut*1.5)*np.minimum(1,t*110)*np.minimum(1,(d-t)*45)*1.15
def riser(d,g=1):t=tt(d);k=t/d;return (f(R.normal(size=len(t)),[400,2200],'band')*k**2.4*.3+np.sin(2*np.pi*(80*t+90*t*t/d))*k**2*.15)*np.minimum(1,(d-t)*25)*g
def key():t=tt(.06);a=R.random();return at(f(R.normal(size=len(t)),[700+a*400,3600],'band')*np.exp(-t*110)*.8+np.sin(2*np.pi*(150+a*40)*t)*np.exp(-t*70)*.35,2)
def zap(d=.5,a=90):t=tt(d);x=sum(np.sin(2*np.pi*a*m*t+m)/m for m in(1,2,3,4))*(.8+.2*np.sin(2*np.pi*9*t));return at(x,40)*np.exp(-t*3.2)*np.minimum(1,(d-t)*12)*.45
root=[29,29,25,27];ch=[(0,3,7,14),(0,3,7,12),(0,4,7,14),(0,4,7,12)]
# подложка
for i in range(0,18):
    a=i*4
    if a>=67:break
    r=root[i%4]
    for n in ch[i%4]:Q(tone(r+24+n,4*B+.25),a,.064 if a<18 else .054,(n%5-2)*.2,.5)
def pulse(a,b,g):
    for i in range(int((b-a)*4)):
        x=a+i/4;r=root[int(x/4)%4];Q(saw(mid(r+12+(12 if i%4==2 else 0)),.11,360+420*((x-a)/(b-a))),x,g,(-1)**i*.25,.15)
pulse(0,4.5,.22);pulse(4.6,9.5,.28);pulse(9.6,17.6,.38)
for b in range(10,17):
    Q(kick(.26),b,.55);kk.append(b*B);Q(hat(.02),b+.5,.36,.2)
def beat(a,b,lead=1,g=1):
    for i in range(int(round((b-a)*4))):
        x=a+i/4;r=root[int(x/4)%4]
        if i%4==0:Q(kick(),x,g);kk.append(x*B)
        if i%8==4:Q(clap(),x,.8*g,0,.22);Q(thud(),x,.3*g)
        Q(hat(.045 if i%4==2 else .014),x,(.6 if i%4==2 else .28)*g,.25 if i%2 else -.2)
        if i%16 in(3,14):Q(kick(.2),x,.5*g)
        if i%4!=0:Q(np.tanh(1.3*saw(mid(r+(12 if i%8 in(3,6) else 0)),.105,480+300*np.sin(x*.4))),x,.62,b=True)
        if lead and i%16 in(0,3,6,10,12,14):Q(bell(mid(r+48+[0,7,3,12,10,14][[0,3,6,10,12,14].index(i%16)]),.35),x,.13,.3 if i%2 else -.3,.45)
        if lead and i%8 in(2,5):
            for n_ in ch[int(x/4)%4][:3]:Q(saw(mid(r+36+n_),.12,2300),x,.08,-.3,.35)
beat(31,49);beat(49,54,0,.8);beat(54,62)
# 1. ночь: гул улицы, неон, титры
t=tt(4.8*B);Q(f(R.normal(size=len(t)),320)*np.minimum(1,t*1.2)*np.minimum(1,(4.8*B-t)*2),0,.5,0,.2)
Q(zap(.35,96),.08,.22,.3,.2);Q(zap(.3,96),.5,.18,.3,.2);Q(thud(),.35,.8,0,.3);Q(boom(1.4),1.05,.7,0,.4);Q(whoosh(.3),2.0,.35);Q(whoosh(.5),4.0,.9,0,.25)
# 2. гость
Q(thud(),4.7,.8,0,.3);Q(whoosh(.3),5.0,.35);Q(whoosh(.3),5.9,.35);Q(pop(560),7.35,.7,.4,.25);Q(bell(mid(77),.8),7.4,.2,.4,.5);Q(whoosh(.7),8.4,1,0,.3)
# 3. телефон
Q(thud(),9.75,1,0,.3);Q(bell(mid(80),.8),10.05,.22,0,.5);Q(bell(mid(84),.8),10.3,.2,0,.5);Q(whoosh(.3),11.2,.35)
Q(whoosh(.3),12.5,.35,.3);Q(pop(1300),13.32,1.1,0,.2);Q(thud(),13.34,.9);Q(bell(mid(84),1),13.5,.3,0,.6);Q(bell(mid(89),1.1),13.68,.28,0,.6);Q(whoosh(.8),14.6,1,0,.3)
# 4. бургер: натяжение, взрыв, невесомость, сборка
Q(boom(1.5),16.05,.6,0,.4);Q(riser(1.65*B),17.1,1.3,0,.3)
for i in range(7):Q(thud(),17.2+i*.2,.25+.07*i)
Q(boom(3.2),18.75,1.45,0,.7);Q(kick(.5),18.75,1.1);Q(thud(),18.75,1.2,0,.4);Q(whoosh(1.1,False),18.72,1.4,0,.5)
t=tt(3.4);Q(at(np.sin(2*np.pi*mid(29)*t)*np.exp(-t*.9),20),18.8,.55)
t=tt(9.4*B);Q(at(np.sin(2*np.pi*mid(24)*t)*(.75+.25*np.sin(2*np.pi*t/(2*B)))*np.minimum(1,(9.4*B-t)*3),300),19.6,.26)
for i in range(26):
    b=19.1+i*.33;x=tt(.05);Q(at(f(R.normal(size=len(x)),[500,2600],'band')*np.exp(-x*90),2),b,.12*np.exp(-i*.05),R.random()*1.4-.7,.3)
for b in range(20,29,2):Q(kick(.4),b,.42)
Q(whoosh(.4),19.7,.4)
for i,b in enumerate((20.3,21.4,22.5,23.6,24.7)):
    Q(pop(500+i*60),b+.08,.75,(.4,.4,-.4,.4,-.4)[i],.3);Q(bell(mid(72+[0,3,7,10,12][i]),1.1),b+.1,.3,(.3,.3,-.3,.3,-.3)[i],.6)
Q(whoosh(1.25*B),28.75,1.2,0,.2);Q(riser(1.25*B),28.75,1.2,0,.2)
Q(boom(2.4),30,1.4,0,.5);Q(kick(.5),30,1.1);Q(thud(),30.0,1.3,0,.3);Q(whoosh(.4,False),30.02,.7,0,.3);Q(bell(mid(77),1.2),30.2,.22,0,.6)
# 5. кухня: огонь и чек
t=tt(5.6*B);cr=np.zeros(len(t))
for i in range(70):
    k=int(R.random()*(len(t)-3000));x=tt(.03);cr[k:k+len(x)]+=f(R.normal(size=len(x)),[900,4200],'band')*np.exp(-x*160)*(.3+R.random())
Q((f(R.normal(size=len(t)),260)*1.1+f(R.normal(size=len(t)),[2200,5200],'band')*.10+cr*.5)*np.minimum(1,t*5)*np.minimum(1,(5.6*B-t)*4),31.45,.5,-.2,.1)
Q(whoosh(.5),31.2,.8,0,.2)
for i in range(6):Q(key(),32.2+i*.11,.4,.3)
Q(whoosh(.4),32.3,.6,.3);Q(thud(),32.95,1,.2,.3);Q(whoosh(.5),36.3,.9,0,.2)
# 6. система (старые отметки минус 22.1)
G=22.1;Q(boom(1.4),37,.9,0,.4)
for i in range(10):Q(pop(420+i*55),59.15-G+i*.09,.30,(i-5)*.12,.15)
Q(pop(520),60.6-G,.9,0,.3);Q(bell(mid(84),.7),60.6-G,.25,0,.5);Q(whoosh(.35),61.8-G,.6)
for b in(63.0,63.2):Q(bell(mid(75),.25),b-G,.3,0,.3);Q(bell(mid(74),.25),b+.08-G,.24,0,.3)
Q(whoosh(.5),64.5-G,.5,-.3);Q(pop(560),65.4-G,.9,.2,.3);Q(bell(mid(80),.7),65.4-G,.28,.2,.5);Q(whoosh(.4),66.2-G,.7);Q(pop(1300),67.05-G,1);Q(bell(mid(84),.8),67.25-G,.35,0,.5);Q(bell(mid(91),.9),67.4-G,.3,0,.5);Q(whoosh(.5),68.2-G,.8);Q(whoosh(.45),48.4,.9)
# 7. оплата
Q(thud(),48.95,.9,0,.3);Q(bell(mid(84),1.1),49.6,.36,0,.6);Q(bell(mid(89),1.2),49.8,.32,0,.6);Q(whoosh(.25),50.6,.4);Q(pop(1300),51.65,1,.2,.2);Q(pop(1300),52.35,1,0,.2);Q(thud(),52.37,.7);Q(bell(mid(91),1),52.5,.3,0,.6);Q(whoosh(.45),53.4,1,0,.2)
# 8. всё связано
for i,b in enumerate((9.2,9.9,10.5,11.1,11.7,12.3,12.9)):
    Q(whoosh(.3),b+44.95,.45,(-1)**i*.5,.15);Q(pop(480+i*70),b+45.55,.7,(-1)**i*.4,.25);Q(bell(mid(77+[0,3,5,7,10,12,15][i]),.6),b+45.58,.2,(-1)**i*.3,.5)
Q(whoosh(.4),60,.5);Q(riser(1.5*B),60.4,.8);Q(whoosh(.45),61.5,1)
# 9. финал
for i in range(5):Q(bell(mid(84+[0,3,7,12,15][i]),.5),62+i*.1,.15,(-1)**i*.5,.7)
for i in range(4):Q(whoosh(.2),62.6+i*.1,.45,(-1)**i*.6);Q(thud(),62.95+i*.12,.8,0,.3)
Q(boom(2.8),63.3,1.2,0,.8)
for n in(41,48,53,56,60,65):Q(saw(mid(n),2.6,1500)*np.exp(-tt(2.6)*1.3),63.3,.12,0,.6)
for i in range(5):Q(thud(),64+i*.5,.55);Q(hat(.03),64+i*.5,.45)
Q(pop(600),65.65,.8,0,.2);Q(bell(mid(89),1.4),65.7,.33,0,.8);Q(pop(1300),66.95,.8,.2,.2)
# сайдчейн, реверб, мастер
d=np.ones(N)
for x in kk:
    i=int(x*sr);k=tt(.2);d[i:i+len(k)]=np.minimum(d[i:i+len(k)],.2+.8*k/.2)
L+=bus*d;Rr+=bus*d
t=tt(1.5);out=[]
for c in(L,Rr):
    ir=f(R.normal(size=len(t)),[250,5200],'band')*np.exp(-t*3.2);ir/=np.sqrt((ir**2).sum());c=c+fftconvolve(rev,ir)[:N]*.42;out.append(f(c,28,'high'))
o=np.array(out);o=np.array([c-.12*f(c,5000,'high',1) for c in o]);o=o/np.percentile(np.abs(o),99.9)*.8;o=np.tanh(o);o[:,-int(.3*sr):]*=np.linspace(1,0,int(.3*sr));o*=.89/np.abs(o).max()
w=wave.open('a8.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o.T*32767).astype('<i2').tobytes());print([round(float(np.sqrt((o[:,i*sr:(i+1)*sr]**2).mean())),2) for i in range(32)])
