import sys; sys.path.insert(0,sys.argv[1]); from lib import *
out=sys.argv[2]; frames=[int(x) for x in sys.argv[3].split(',')]; N=26
def satin(): return mat('satin',(.50,.004,.014),.36,0,Anisotropic=.6,Sheen_Weight=.06,Specular_IOR_Level=.42)
def setup(w,h,o,spp=40):
    s=reset(w,h,spp,(1,.93,.93),.42); area((-4,5,6),3,420); area((5,2,5),4,130,(1,.9,.9)); area((0,-5,3),3,60); cam((0,0,10),ortho=o); catcher(0); return s
def rot(P,ax,a):
    c,s=math.cos(a),math.sin(a); R={'x':[[1,0,0],[0,c,-s],[0,s,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax]; return P@np.array(R).T
def loop(sg,k,m):
    L=1.62*k+.05; H=.62*k+.03; u=np.linspace(0,1,64)[:,None]; v=np.linspace(-1,1,25)[None]
    s=np.sin(np.pi*u); fl=s**.7; wd=.13+(.50*k**.4)*fl
    x=L*s**.9+ .10*L*(v**2)*fl*-1; z=H*np.sin(2*np.pi*u)*(.75+.25*s)+.10*(1-fl)*np.cos(v*7)*.5+.035*np.sin(v*5+u*9)*fl
    P=np.stack(np.broadcast_arrays(x,v*wd,z),-1); P=rot(P,'x',.62); P=rot(P,'z',.20+.12*(1-k)); P[...,2]+=.42
    P[...,2]=np.maximum(P[...,2],.04); P[...,0]*=sg; grid('loop',P,m,sub=1,thick=.012)
def tail(sg,len_,m,ang,ph):
    u=np.linspace(0,1,70)[:,None]; v=np.linspace(-1,1,21)[None]; wd=.13+.17*np.clip(u*len_/.5,0,1)**.7
    d=u*len_*(1-.13*(1-abs(v))*u**6)   # вырез ласточкиным хвостом
    a=ang+.38*np.sin(u*len_*1.5+ph)*.6; cx=np.cumsum(np.cos(a),0)*len_/70; cy=np.cumsum(np.sin(a),0)*len_/70
    k=d/np.maximum(u*len_,1e-6); x=cx*k-np.sin(a)*v*wd; y=cy*k+np.cos(a)*v*wd
    z=.10+.16*np.sin(u*len_*3.1+ph)**2+.25*np.exp(-u*len_*3)+.06*np.cos(v*6)*np.exp(-u*len_*2.2)+.04*v*np.sin(u*len_*4+ph)
    P=np.stack(np.broadcast_arrays(x*sg,y,np.maximum(z,.03)),-1); grid('tail',P,m,sub=1,thick=.012)
def knot(k,m):
    a=np.linspace(-1.75,1.75,40)[:,None]; v=np.linspace(-1,1,25)[None]; q=.22+.05*k
    w=q*(1+.12*np.cos(a)); x=v*w; y=.30*np.sin(a)*(.8+.2*k); z=(.40+.22*k)*np.maximum(np.cos(a),-.1)*(1-.42*v**4)+.10+.022*np.cos(v*10+a*1.3)
    P=np.stack(np.broadcast_arrays(x,y,z),-1); grid('knot',rot(P,'z',.08),m,sub=1,thick=.02)
for f in frames:
    if f==100: setup(160,2200,11,48); m=satin(); y=np.linspace(-5.7,5.7,300)[:,None]; v=np.linspace(-1,1,15)[None]; grid('b',np.stack(np.broadcast_arrays(v*.29,y,.05+.012*np.sin(y*2.1+v)+.010*np.sin(y*.9)+.008*np.cos(v*3)),-1),m,sub=1,thick=.01); shot(out+'/bandv.png'); continue
    if f==101: setup(1080,160,5.4,48); m=satin(); y=np.linspace(-3,3,200)[:,None]; v=np.linspace(-1,1,15)[None]; grid('b',np.stack(np.broadcast_arrays(y,v*.29,.05+.012*np.sin(y*2.3+v)+.008*np.cos(v*3)),-1),m,sub=1,thick=.01); shot(out+'/bandh.png'); continue
    t=f/(N-1); e=t*t*(3-2*t); k=1-e; setup(840,900,4.5,36); m=satin()
    if k>.04: loop(1,k,m); loop(-1,k*(1-.10*math.sin(math.pi*t)),m)
    tail(1,1.25+1.15*e,m,-1.12-.25*e,.3); tail(-1,1.35+1.0*e,m,-1.18-.22*e,1.2)
    knot(max(0,1-e*1.1),m); shot(f'{out}/bow{f:02d}.png')
