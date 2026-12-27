# Кинотрейлерный саунд-дизайн: записи CC0 (FSD50K/Freesound) + синтез саб-баса. Время в долях такта, 129,2 BPM.
import numpy as np,os
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
sr=48000;B=60/129.2;N=int(sr*36.3);Rg=np.random.default_rng(8);SD=os.environ.get('SND','../snd/w')
f=lambda x,a,t='low',o=2:sosfilt(butter(o,a,t,fs=sr,output='sos'),x)
tt=lambda d:np.arange(int(d*sr))/sr
mid=lambda m:440*2**((m-69)/12)
G={k:np.zeros((2,N)) for k in('fx','drum','bass','mus','rev','hit')}
C={}
def raw(k):
    if k not in C:
        s,x=wavfile.read(f'{SD}/{k}.wav');x=x.astype(float);x=x.mean(1) if x.ndim>1 else x;x=resample_poly(x,160,147) if s==44100 else x
        x=f(x,25,'high');C[k]=x/np.abs(x).max()
    return C[k]
def S(k,a=None,d=None,semi=0,lp=0,hp=0,fade=.08,rev=False,drv=0):
    """a: начало в с (None = сама атака), d: длина, semi: сдвиг тона (замедлением, как в кино)"""
    x=raw(k)
    if a is None:
        e=np.abs(x);i=int(np.argmax(e>.22));a=max(0,i/sr-.004)
    x=x[int(a*sr):];r=2**(semi/12)
    n=int(min(len(x)/r,(d or 99)*sr));x=np.interp(np.arange(n)*r,np.arange(len(x)),x)
    if lp:x=f(x,lp)
    if hp:x=f(x,hp,'high')
    x=x/(np.abs(x).max()+1e-9)
    if drv:x=np.tanh(x*drv)/np.tanh(drv)
    m=min(len(x),int(fade*sr));x[-m:]*=np.linspace(1,0,m)**1.5;x[:48]*=np.linspace(0,1,48)
    return x[::-1].copy() if rev else x
def put(x,b,g=1,pan=0,rv=0,bus='fx',end=False,w=0):
    """end: звук ЗАКАНЧИВАЕТСЯ в этой доле; w: ширина стерео (сдвиг между ушами, мс)"""
    i=int(b*B*sr)-(len(x) if end else 0)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];l=g*np.cos((pan+1)*np.pi/4)*1.2;r=g*np.sin((pan+1)*np.pi/4)*1.2;T=G[bus];T[0,i:i+len(x)]+=x*l
    j=min(N,i+int(w*sr/1000));T[1,j:j+len(x)]+=x[:max(0,N-j)]*r
    if rv:G['rev'][0,i:i+len(x)]+=x*l*rv;G['rev'][1,i:i+len(x)]+=x*r*rv
# ---------- кирпичи
def sub(d=2.2,a=95,z=36,g=1):
    t=tt(d);fq=z+(a-z)*np.exp(-t*7);ph=2*np.pi*np.cumsum(fq)/sr;x=np.sin(ph)*np.exp(-t*2.1);return (np.tanh(x*2.2)*.8+.16*np.sin(2*ph)*np.exp(-t*3))*np.minimum(1,(d-t)*8)*g
def f0(k):
    x=raw(k);i=int(np.argmax(np.abs(x)>.4))+int(.25*sr);y=x[i:i+int(.35*sr)];y=y[:len(y)//1]*np.hanning(len(y));a=np.fft.irfft(np.abs(np.fft.rfft(y,2**17))**2)[:sr//35];l=sr//420;return sr/(l+np.argmax(a[l:]))
def tuned(k,m,**q):
    r=mid(m)/f0(k);return S(k,semi=12*np.log2(r),**q)
def braam(m=29,d=2.6):
    """настоящие тромбоны в унисон и октаву, замедленные и перегруженные, плюс рычащий бас"""
    t=tt(d);n=len(t);o=np.zeros(n)
    for k,mm,g,c in(('374953',m+12,1,0),('374953',m+12,.8,.09),('374951',m+12,.7,-.08),('374969',m,.7,-.1),('374962',m+19,.55,.06),('374978',m+24,.6,.12),('374962',m+24,.5,-.05)):
        x=tuned(k,mm+c)[:n];o[:len(x)]+=x*g
    s=sum(((mid(m)*u*t+p)%1)*2-1 for u,p in((1,0),(1.007,.3),(.994,.7),(.5,.2)));o+=f(s,900)*.55
    o=np.tanh(o*1.1);e=np.minimum(1,t/.035)*np.exp(-np.maximum(0,t-.25)*1.35)*np.minimum(1,(d-t)*3)
    br=f(o,4200);dk=f(o,800);k=np.exp(-t*1.6);return np.tanh((br*k+dk*(1-k)+.45*np.sin(2*np.pi*mid(m)*t))*e*1.7)
BR={m:braam(m) for m in(25,27,29)}
def imp(b,g=1,big=0,pan=0):
    """киношный удар: удар барабана + обвал + саб"""
    put(S('328009',lp=1500,d=2.2),b,.8*g,pan,.35,'hit');put(S('430977',d=3.5),b,.7*g,-pan,.3,'hit',w=9);put(sub(1.5+big),b,.85*g,0,0,'hit')
    if big:put(S('401609',semi=-9,lp=5000),b,.5*g,.2,.5,'hit');put(S('255111',d=5),b,.7*g,0,.2,'hit');put(S('413219',a=.98,semi=-4,d=1.4),b,.35*g,-.3,.4,'hit')
def hitm(b,g=1,semi=-5,pan=0,k='340632'):put(S(k,semi=semi,d=1.6,lp=5200),b,.55*g,pan,.45,'fx',w=6);put(S('216872',semi=-5),b,.5*g,pan,.2)
def swish(b,g=1,d=.6,up=1,pan=0):
    """пролёт: широкий шум с движением по стерео + низкий гул"""
    t=tt(d);k=t/d;pk=.72 if up else .3;e=np.where(k<pk,(k/pk)**2.4,((1-k)/(1-pk))**1.6);n=Rg.normal(size=len(t));o=np.zeros(len(t))
    for c in(160,380,850,1700,3400):o+=f(n,[c*.75,c*1.35],'band')*np.exp(-((np.log2(c/500)-(e*2.6-1.6))/1.1)**2)*(500/c)**.25
    o=o/np.abs(o).max()*e;o2=f(Rg.normal(size=len(t)),140)*e;o+=o2/np.abs(o2).max()*.55
    i=int(b*B*sr)-int(pk*len(t));i=max(i,0);o=o[:N-i];pn=np.linspace(-.8,.8,len(o))*(1 if pan>=0 else -1);G['fx'][0,i:i+len(o)]+=o*g*np.sqrt((1-pn)/2)*.75;G['fx'][1,i:i+len(o)]+=o*g*np.sqrt((1+pn)/2)*.75;G['rev'][:,i:i+len(o)]+=o*g*.15
def suck(b,d=1.4,g=.6):put(S('375530',a=0,d=d,semi=-3,rev=True),b,g,0,.1,end=True,w=12);put(S('375497',a=0,d=d,semi=-4,rev=True),b,g*.55,.2,0,end=True,w=8)
def rise(b0,b1,g=.5):
    d=(b1-b0)*B;t=tt(d);k=t/d;fq=55*2**(k*2.0);ph=np.cumsum(fq)/sr;x=sum(((ph*u)%1)*2-1 for u in(1,1.01,1.503));x=f(x,1800)*k**2.2*(.65+.35*np.sin(2*np.pi*np.cumsum(4+18*k**2)/sr));put(x/np.abs(x).max(),b0,g*.6,0,.25,w=11);n=f(Rg.normal(size=len(t)),[500,5000],'band')*k**3;put(n/np.abs(n).max(),b0,g*.35,0,.2,w=5)
lock=lambda b,g=1,pan=0:(put(S('149177',a=1.02,d=.45,semi=-4),b,.55*g,pan,.18),put(S('214232',semi=-6,d=.8,lp=6000),b+.02,.45*g,pan,.3),put(sub(.45,110,48),b,.45*g,0,0,'bass'))
def click(b,g=.3,pan=0):put(S('386207',semi=-7+Rg.random()*3,d=.09,lp=6500),b,g,pan,.08)
def servo(b,d,g=.35,semi=-7,pan=0,k='340696'):put(S(k,a=.55,d=d,semi=semi,lp=4200,fade=.15),b,g,pan,.2,w=7)
# ---------- МУЗЫКА: гибридный трейлер
rt=[29,29,25,27];rr=lambda b:rt[int(b/4)%4]
t=tt(77*B+.2)
def drone(b0,b1,g):
    d=(b1-b0)*B;t=tt(d);o=[]
    for s in(0,1):
        x=sum(((mid(17+12*q)*(1+.003*(s*2-1)*(j+1))*t+j*.37)%1)*2-1 for j,q in enumerate((0,1,1)));x=f(x,270)*(.8+.2*np.sin(2*np.pi*t*.23+s));o.append(x/np.abs(x).max()*np.minimum(1,t*1.2)*np.minimum(1,(d-t)*1.5))
    i=int(b0*B*sr);n=min(N-i,len(t));G['mus'][:,i:i+n]+=np.array(o)[:,:n]*g
drone(0,16.6,.34);drone(17,31,.16);drone(39,57,.13);drone(69,77.5,.26)
kk=[]
def reese(b0,b1,g=.42,rh=(1,0,1,1,0,1,1,0,1,0,1,1,0,1,1,1)):
    """плотный рычащий бас: саб отдельно, верх в стерео, чтобы читался и в телефоне"""
    for i in range(int(round((b1-b0)*4))):
        b=b0+i/4;m=rr(b)
        if not rh[i%16]:continue
        d=B/4*1.25;t=tt(d);e=np.minimum(1,t*350)*np.minimum(1,(d-t)*70);put(np.sin(2*np.pi*mid(m)*t)*e,b,g*1.0,0,0,'bass')
        for s,p in((1,-.85),(-1,.85)):
            x=sum(((mid(m+12)*(1+s*c)*t+q)%1)*2-1 for c,q in((.004,.1),(-.006,.5),(.011,.8)));x=np.tanh(f(x,800+700*np.sin(b*.39)**2+(500 if i%8==6 else 0))*2.4);put(f(x,120,'high')*e,b,g*.62,p,.03,'bass')
def drums(b0,b1,g=1,full=1):
    n=int(round((b1-b0)*4))
    for i in range(n):
        b=b0+i/4;q=i%16
        if q in((0,6,8,14) if full else (0,)):put(S('328009',d=.9,semi=(0,0,-1,2)[(q//4)%4],lp=2200),b,.72*g,0,.16,'drum');put(sub(.34,120,46),b,.8*g,0,0,'drum');kk.append(b*B)
        if full and q in(4,12):put(S('401609',semi=-3,d=.55,hp=130),b,.5*g,.1,.3,'drum');put(S('375349',semi=-6),b,.5*g,-.1,.35,'drum');put(S('171505',semi=-2),b,.45*g,0,0,'drum')
        if q in(3,7,10,11,13,15):put(S('171505',semi=5 if q%2 else 2,d=.3),b,.24*g,(-.6,.6)[i%2],.22,'drum')
        if full:put(S('386204',a=.0,d=.05,semi=-3,hp=2500),b,(.10 if i%2 else .17)*g,(-.4,.4)[i%2],.03,'drum')
        if i%64==0:put(S('375493',d=3.5,semi=-3),b,.26*g,.25,.2,'drum')
SP=['372778','372782','372775','372783']
def strings(b0,b1,g=.4):
    pat=(0,0,12,0,7,0,12,3,0,0,12,0,7,8,7,3)
    for i in range(int(round((b1-b0)*4))):
        b=b0+i/4;m=rr(b)+12+pat[i%16];k='372778' if m<44 else '372782' if m<49 else '372775';x=tuned(k,m,d=.24,fade=.1);put(x,b,g*(1 if i%4==0 else .68),-.45,.22,'mus',w=4);put(tuned('372783',m+12,d=.2,fade=.1),b,g*.4,.5,.25,'mus')
for i,b in enumerate(np.arange(0,4,.5)):put(S('386207',semi=-9,d=.12),b,.22 if i%2 else .34,(-.3,.3)[i%2],.3)          # часы бомбы
for b in range(6,16):put(S('328009',lp=700,d=1.0),b,.36+.03*(b-6),0,.2,'drum');put(sub(.4,90,44),b,.4+.03*(b-6),0,0,'bass')
for b in np.arange(9,16,.25):put(S('171505',semi=3,d=.25),b,.05+.03*(b-9),(-.6,.6)[int(b*4)%2],.2,'drum')
strings(9,16,.24)
drums(19.25-.25,22.9);reese(19,22.75);drums(23,30-.0);reese(23,29.75);strings(23,30,.3)
drums(30,34,.7,0);strings(30,34,.34);drums(34,41.75);reese(34,41.75);strings(38,42,.3)
drums(42,54.75);reese(42,54.75);strings(45,55,.32);drums(55,57,.7,0);strings(55,57,.3);drums(57,70.5);reese(57,70.5);strings(59,70.5,.34)
# ---------- СОБЫТИЯ
for i in range(14):put(S('160869',a=(2.05,3.9,7.3,9.4,10.6,11.9)[i%6]+.02*i,d=.07,semi=-5,lp=5000),i*.065+.03,.30,(-.2,.2)[i%2],.1)
lock(.78,.8);
for i in range(6):click(1.72+i*.25,.42,(-.3,.3)[i%2])
servo(1.65,.7,.28);swish(3.55,1.0,.95,1,1);rise(2.2,4.0,.45)
# луч: электросварка + гул энергии, пробой, гром
x=S('396240',a=.2,d=1.35,semi=-5);put(x,3.95,.55,-.2,.25,w=8);put(S('244926',semi=2,d=1.0),3.95,.7,0,.1)
imp(4.75,1.0,1);put(BR[29],4.75,.85,0,.35,'hit',w=13);put(S('74892',a=1.2,d=3),4.75,.5,.2,.2);put(S('396240',a=1.5,d=.9,semi=-2),4.8,.45,.3,.3)
imp(5.7,.8,1,.2);put(S('336314',a=1.6,d=4),5.7,.5,-.2,.2);put(S('396240',a=2.4,d=1.0,semi=-7),5.72,.35,-.3,.4)
swish(6.1,.6,.4);t=tt(1.9*B);hum=f((((58.3*t)%1)*2-1)+(((58.9*t)%1)*2-1),700)*(1+.4*np.sin(2*np.pi*11*t));put(hum/np.abs(hum).max()*np.sin(np.pi*t/t[-1])**.5,6.35,.38,0,.25,w=9)
imp(8.3,.75);hitm(8.32,.7,-7)
for i,(b,p) in enumerate(((9.2,-.6),(9.9,-.6),(10.5,.6),(11.1,.6),(11.7,-.5),(12.3,.5),(12.9,0))):
    swish(b+.42,.55+.04*i,.5,1,-p);hitm(b+.55,.6+.07*i,(-3,-5,-4,-7,-6,-8,-10)[i],p,('340632','164581','340632','209772','164578','340632','209772')[i]);put(S('328009',lp=1800,d=1.1),b+.55,.4+.05*i,p*.5,.2,'drum');put(sub(.6,110,42),b+.55,.4+.05*i,0,0,'bass')
imp(13.45,.8);rise(13.6,16.05,.6);swish(15.45,.5,.5);lock(16.1,1.2);imp(16.12,.9,1);suck(17.0,.42,.5)
# кристалл и логотип
suck(18.72,1.05,.75);rise(17.0,18.7,.5);put(S('316642',a=.0,d=5,semi=-7),17.05,.22,0,.5)
for i in range(4):swish(18.12+i*.13,.5,.28,1,(-1)**i);put(S(('326782','326848','326841','326782')[i],semi=-9-i,lp=7000,d=.9),18.3+i*.12,.32,(-.6,.6)[i%2],.5);hitm(18.32+i*.12,.45,-8,(-.4,.4)[i%2])
imp(18.75,1.15,1);put(BR[29],18.75,1.0,0,.45,'hit',w=14);put(S('375532',d=6,semi=-6),18.75,.36,0,.3)
# текст
for b in(19.5,19.75):hitm(b+.1,.45,-8)
imp(20.45,.55);
for i in range(7):click(19.6+i*.32,.3,(-.4,.4)[i%2])
lock(22.55,.9);swish(22.8,.85,.5)
for b in(23.05,23.3):imp(b+.1,.5)
imp(24.0,.95,1);put(BR[25],24.0,.75,0,.35,'hit',w=13);servo(24.55,.42,.32,-3,.3);swish(26.75,.8,.55)
def code(a,b,n):
    c=list((2.05,2.9,3.9,4.7,7.3,9.4,10.6,11.9,12.6,13.4))
    for i in range(n):u=a+.15+(b-.9-a)*(i/n)**.8;put(S('160869',a=c[i%10]+.013*(i%5),d=.065,semi=-5-(i%3),lp=5500),u,.30,(Rg.random()-.5)*.7,.08)
    swish(b-.45,.6,.45);lock(b-.17,1.1);swish(b-.02,.6,.35)
code(27,30,34);code(42,45,34);code(57,59.1,22)
# поверхность: приводы станков; плитки: металл
imp(30,.8,1);servo(30.1,1.1,.42,-9,-.3,'340697');servo(31.15,.8,.5,-6,.3,'340645');put(S('386248',a=1.0,d=.5,semi=-12,lp=1800),31.2,.2,.3,.2);imp(32.55,.7);lock(32.5,.7);swish(33.75,1.0,.7);imp(34,.9,1);put(BR[25],34,.6,0,.3,'hit',w=12)
for i in range(30):b=34.25+i*.118;put(S(('164581','164578','340577')[i%3],semi=-10+(i*5)%7,d=.22,lp=4500),b,.24+.004*i,Rg.random()*1.4-.7,.2)
for i in range(4):swish(35+i*.9,.4,.6,1,(-1)**i)
suck(38.0,.6,.4);imp(38,1.1,1);put(BR[29],38,.85,0,.4,'hit',w=13);hitm(38.02,.9,-9);swish(39.75,.95,.5)
def menu_(a,b):
    for i in range(7):click(a+.08+.85*(i/7)**2,.42,(-.4,.4)[i%2])
    lock(b-.48,1.1);swish(b-.15,.8,.4)
menu_(40,42);menu_(55,57);imp(40,.6);imp(55,.6)
# сайт
imp(45,.85,1);put(BR[29],45,.5,0,.3,'hit',w=12);suck(45,.5,.35)
for i,b in enumerate((45.5,46.0,46.5)):hitm(b,.5,-6-i*2,(-.4,.4,0)[i])
for b,p in((46.9,.3),(48,.3),(49.1,.3)):swish(b-.12,.6,.42,1,p);imp(b,.42);put(S('396240',a=1.6,d=.35,semi=-4),b,.2,p,.25)
servo(46.5,.5,.24,-4,-.3);lock(50,1.1,.2);swish(51.5,.9,.7);servo(51.25,.75,.34,-8,.4,'340697')
for i in range(3):click(51.7+i*.14,.4,.4)
imp(52.2,1.0,1);hitm(52.22,.8,-9,.3);put(BR[25],52.2,.5,.1,.3,'hit',w=12);swish(54.75,1.0,.55)
# система
imp(59.1,.95,1);put(BR[27],59.1,.6,0,.3,'hit',w=12)
for i in range(10):put(S('171505',semi=-4+i,d=.35),59.2+i*.09,.34,(i-5)*.13,.2,'drum')
imp(60.65,.65);servo(61.6,.5,.3,-5,-.3);swish(62.0,.6,.5)
for i in range(3):                                          # тревога: корабельная сирена
    t=tt(.34);x=np.tanh(3*f(sum(((233*u*(1-.10*t/.34)*t)%1)*2-1 for u in(1,1.5,.5)),1500));put(x*np.minimum(1,t*60)*np.minimum(1,(.34-t)*12),62.75+i*.8,.26,0,.5,w=15)
imp(63.0,.7);swish(64.6,.6,.6);servo(64.5,.55,.36,-6,.2,'340645');lock(65.4,1.1,.2);imp(65.42,.6);swish(66.55,.8,.5);lock(67.05,.9,-.3);imp(67.25,.8);swish(68.6,.95,.7);imp(69.1,.95,1);rise(69.3,71,.65);swish(70.85,1.0,.6)
# финал
suck(72.28,.62,.8)
for i in range(4):swish(71.7+i*.12,.45,.28,1,(-1)**i);put(S(('326848','326782','326841','326848')[i],semi=-10-i,lp=7000,d=.9),71.9+i*.1,.3,(-.6,.6)[i%2],.5);hitm(71.92+i*.1,.45,-8,(-.4,.4)[i%2])
imp(72.3,1.3,1);put(BR[29],72.3,1.15,0,.5,'hit',w=14);put(S('375532',d=7,semi=-7),72.3,.42,0,.3);put(S('336314',a=1.6,d=6),72.3,.4,0,.2)
for i in range(1,5):put(S('328009',lp=1600,d=1.2),73+i*.5-.5+.02,.5,0,.3,'drum');put(sub(.5,95,42),73+i*.5-.5+.02,.5,0,0,'bass')
imp(74.65,.85,1);put(BR[25],74.65,.45,0,.4,'hit',w=13);lock(75.95,.8,.3)
# ---------- СВЕДЕНИЕ
d=np.ones(N)
for x in kk:
    i=int(x*sr);k=tt(.19);n=min(len(k),N-i);d[i:i+n]=np.minimum(d[i:i+n],.28+.72*k[:n]/.19)
G['bass']*=.55+.45*d;G['mus']*=.6+.4*d
# музыка приседает под большими ударами
duck=np.ones(N)
for b in(4.75,18.75,24,34,38,45,52.2,59.1,69.1,72.3,74.65):
    i=int(b*B*sr);k=tt(1.0);n=min(len(k),N-i);duck[i:i+n]=np.minimum(duck[i:i+n],.18+.82*(k[:n]/1.0)**1.3)
for k in('mus','drum','bass'):G[k]*=duck
gap=np.ones(N)
for b,w,lo in((4.75,.30,.25),(16.1,.15,.5),(18.75,.45,.10),(24.0,.25,.12),(34,.3,.2),(38,.42,.08),(45,.35,.15),(52.2,.22,.25),(59.1,.32,.12),(69.1,.28,.2),(72.3,.6,.06)):
    i=int((b-w)*B*sr);j=int(b*B*sr);n=j-i;r=min(int(.02*sr),n);gap[i:j]=lo;gap[i:i+r]=np.linspace(1,lo,r);k=min(int(.004*sr),n);gap[j-k:j]=np.linspace(lo,1,k)
for k in('mus','drum','bass','fx'):G[k]*=gap
G['rev']*=.4+.6*gap
t=tt(2.6);wet=[]
for c in(0,1):
    ir=f(np.random.default_rng(20+c).normal(size=len(t)),[180,4200],'band')*np.exp(-t*2.6)*np.minimum(1,t*70);ir/=np.sqrt((ir**2).sum());wet.append(fftconvolve(G['rev'][c],ir)[:N])
bass=G['bass'];mono=f(bass.mean(0),110);bass=np.array([f(c,110,'high') for c in bass])+mono
def shelf(c):return c*.62+f(c,170,'high')*.55+f(c,1500,'high')*.75      # меньше гула, больше читаемости
o=np.array([shelf(c) for c in G['fx']])*.98+np.array([shelf(c) for c in G['hit']])*1.55+np.array([shelf(c) for c in G['drum']])*.62+(bass+f(bass,300,'high')*.8)*.40+np.array([c+f(c,600,'high')*.8 for c in G['mus']])*.80+np.array(wet)*.36
g0=np.interp(np.arange(N)/sr/B,[0,3.6,4.2,77],[1.5,1.3,1,1]);o*=g0
o=np.array([f(c,28,'high') for c in o]);o/=np.percentile(np.abs(o),99.8);o=np.tanh(o*1.0)
o[:,-int(1.0*sr):]*=np.linspace(1,0,int(1.0*sr))**1.3;o*=.93/np.abs(o).max()
wavfile.write('a6.wav',sr,(o.T*32767).astype('<i2'))
P=np.abs(np.fft.rfft(o.mean(0)))**2;q=np.fft.rfftfreq(N,1/sr);T=P.sum();print('доли энергии: <60',round(P[q<60].sum()/T,2),'60-150',round(P[(q>=60)&(q<150)].sum()/T,2),'150-600',round(P[(q>=150)&(q<600)].sum()/T,2),'600-3k',round(P[(q>=600)&(q<3000)].sum()/T,2),'>3k',round(P[q>=3000].sum()/T,3))
print('f0',{k:round(f0(k),1) for k in('374953','374951','374969','374962','374978',*SP)})
print([round(float(np.sqrt((o[:,int(i*sr/2):int((i+1)*sr/2)]**2).mean())),2) for i in range(72)])
