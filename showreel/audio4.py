import numpy as np,wave
from scipy.signal import butter,sosfilt,fftconvolve
sr=48000;N=int(sr*35.5);L=np.zeros(N);Rr=np.zeros(N);rev=np.zeros(N);bus=np.zeros(N);R=np.random.default_rng(3)
f=lambda x,a,t='low',o=2:sosfilt(butter(o,a,t,fs=sr,output='sos'),x)
tt=lambda d:np.arange(int(d*sr))/sr
MAP=True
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
# --- интро
t=tt(6);put((np.sin(2*np.pi*43.65*t)+.5*np.sin(2*np.pi*65.4*t+np.sin(t*2)))*np.minimum(1,t)*.10,0)
for i in range(22):put(hat(.012),.05+i*.032,.35,(-1)**i*.3)
for x in(.72,.9):put(whoosh(.3),x-.34,.35);put(thud(),x-.04,.75,0,.3)
put(whoosh(.36),1.46,.5,-.5,.2);t=tt(.3);put(f(R.normal(size=len(t)),[1500,5000],'band')*.25*np.sin(np.pi*t/.3),1.5,.7)
put(whoosh(.3,False),1.9,.6,-.6,.3);put(thud(),2.22,.45)
put(whoosh(.26),2.42,.35);put(thud(),2.7,.9,0,.4)
put(whoosh(.6),2.84,.45,.2,.2);put(thud(),3.42,1,0,.5);put(bell(mid(77),.7),3.42,.18,0,.5)
t=tt(.42);put(np.sin(2*np.pi*(180*t+300*t*t))*.13*np.sin(np.pi*t/.42),3.54,1);put(bell(mid(84)),3.95,.26,.2,.7)
put(pop(),4.1,.5,0,.3);put(whoosh(.2),4.48,.3);put(pop(620),4.66,.5,0,.3);put(pop(300),4.8,.8,0,.3);put(pop(760),5.1,.4);put(pop(560),5.45,.35)
for i,x in enumerate((3,3.5,4,4.5,5,5.25,5.5,5.625,5.75,5.875)):put(kick(.18),x,.35+i*.03)
t=tt(1.6);put(f(R.normal(size=len(t)),1500,'high')*(t/1.6)**3*.32,4.4,1,0,.3);put(np.sin(2*np.pi*(120*t+170*t**3))*(t/1.6)**2*.13,4.4)
# --- бит
def groove(a,b):
    q=int((b-a)*4+.5)
    for i in range(q):
        x=a+i*.25
        if i%2==0:kk.append(x);put(kick(),x,.95)
        if i%4==2:put(clap(),x,.62,0,.18)
        put(hat(.05 if i%2 else .02),x,.6 if i%2 else .3,.25);put(hat(.015),x+.125,.28,-.3)
        if i%8==7:put(kick(),x+.125,.5)
kk=[];MAP=False;groove(6,23.5);groove(26,32.5);MAP=True
root=[29,29,32,27]
def music(a,b):
    q=int((b-a)*8+.5)
    for i in range(q):
        x=a+i*.125;r=root[int((x-6)//2)%4]
        if [1,0,1,1,0,1,1,0][i%8] or i%16==15:put(np.tanh(2.4*saw(mid(r+(12 if i%8 in(3,6) else 0)),.115,520+260*np.sin(x*1.7)))*.8,x,.5,b=True)
        if i%16 in(0,3,6,10,13):
            for n in(r+36,r+39,r+43,r+46):put(saw(mid(n),.15,2600),x,.115,.3 if i%2 else -.3,.35)
        if i%16 in(2,5,9,12,14):put(bell(mid(r+48+[0,3,7,10,12][i%5]),.35),x,.13,-.25,.4)
MAP=False;music(6,23.5);music(26,32.5);MAP=True
for x in(6,20):put(boom(),x,.95,0,.35)
cuts=[7,7.25,7.5,7.7,7.9,8.1,8.3,8.5,9,10,11.5,12.4,14,16,21.5,24,26.5]
for x in cuts:put(whoosh(.26),x-.22,.42,(-1)**int(x*4)*.4,.15);put(thud(),x,.4)
for x in(9.2,14.6,14.8,15.1,15.2,21.95,22.62):put(pop(500+90*(int(x*7)%5)),x,.42,.2,.25)
put(bell(mid(89),.8),13.25,.2,.3,.6)
# визитки
MAP=False
for x in(19.5,20.75,22.0):put(whoosh(.42),x-.12,.7,-.3 if x<20 else .3,.25);put(thud(),x+.34,1,0,.3);put(bell(mid(84),.6),x+.36,.16,.3,.5)
put(whoosh(.4),18.62,.5);put(thud(),18.95,.8,0,.3)
for i in range(3):put(whoosh(.2),22.0+i*.13,.4,(i-1)*.5);put(pop(560+i*90),22.4+i*.13,.5,(i-1)*.4,.2)
put(whoosh(.5),23.05,.6)
MAP=True
# вино: пауза
put(boom(2.4),17.5,.8,0,.9);t=tt(2.6);e=np.minimum(1,t*3)*np.minimum(1,(2.6-t)*4)
for n in(41,48,53,56,60):put(np.sin(2*np.pi*mid(n)*t+np.sin(t*3+n))*e*.05,17.5,1,0,.5)
for x,n in((18.05,80),(18.4,77),(18.9,84)):put(bell(mid(n),2),x,.24,.2,1)
t=tt(1.0);put(f(R.normal(size=len(t)),1200,'high')*(t)**3*.42,19,1,0,.2)
for x,n in((22.95,84),(23.08,91)):put(bell(mid(n),.8),x,.4,.2,.4)
# финал
put(boom(2.6),26.5,1,0,.8)
for n in(41,48,56,60,65):put(saw(mid(n),2.6,1500)*np.exp(-tt(2.6)*1.6),26.5,.12,0,.6)
for i in range(5):put(thud(),26.85+i*.3,.4);put(hat(.03),26.85+i*.3,.5)
put(bell(mid(89),1.3),28.1,.3,0,.8);put(pop(600),28.1,.5)

put(whoosh(.5),9.6,.5);put(whoosh(.4,False),24.0,.5)
for i,x in enumerate((15.2,15.3,15.4,15.5,15.6)):put(pop(700+i*70),x,.4,(-1)**i*.3)
for i in range(4):put(bell(mid(96+i%2*3),.4),15.35+i*.11,.12,(-1)**i*.5,.3)
for i,x in enumerate((24.7,24.95,25.2,25.45)):put(whoosh(.2),x-.05,.3);put(pop(520+i*60),x+.1,.45,.2,.3)
# сайдчейн, реверб, мастер
d=np.ones(N)
for x in kk:
    i=int(x*sr);k=tt(.2);d[i:i+len(k)]=np.minimum(d[i:i+len(k)],.2+.8*k/.2)
L+=bus*d;Rr+=bus*d
t=tt(1.5);out=[]
for c in(L,Rr):
    ir=f(R.normal(size=len(t)),[300,6500],'band')*np.exp(-t*4.2);ir/=np.sqrt((ir**2).sum());c=c+fftconvolve(rev,ir)[:N]*.42;out.append(f(c,28,'high'))
o=np.array(out);o=np.tanh(o*1.15/np.percentile(np.abs(o),99.7)*.8);o[:,-int(.3*sr):]*=np.linspace(1,0,int(.3*sr));o*=.89/np.abs(o).max()
print('ok');w=wave.open('a4b.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o.T*32767).astype('<i2').tobytes());print([round(float(np.sqrt((o[:,i*sr:(i+1)*sr]**2).mean())),2) for i in range(35)])
