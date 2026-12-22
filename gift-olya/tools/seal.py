import sys; sys.path.insert(0,sys.argv[1]); from lib import *
out=sys.argv[2]; reset(360,360,96,(1,.95,.95),.5); area((-3,3.5,3.2),1.6,170); area((4,1,3),2,40,(1,.85,.85)); cam((0,0,10),ortho=1.8); catcher(0)
n,k=720,260; a=np.linspace(0,2*np.pi,n,endpoint=False)[:,None]; q=np.linspace(0,1,k)[None]
R=.70+.030*np.sin(3*a+.6)+.022*np.sin(5*a+2)+.014*np.sin(9*a); r=R*q; x,y=r*np.cos(a),r*np.sin(a)
rr=np.hypot(x,y); z=.155*np.clip(1-q**9,0,1)**.5; z=z-.062*(1/(1+np.exp((rr-.47)/.010))); z=z+.028*np.exp(-((rr-.41)/.013)**2)
d=np.full(x.shape,9.)
def seg(x0,y0,x1,y1,w):
    global d; dx,dy=x1-x0,y1-y0; t=np.clip(((x-x0)*dx+(y-y0)*dy)/(dx*dx+dy*dy),0,1); d=np.minimum(d,np.hypot(x-x0-t*dx,y-y0-t*dy)/w)
for i in range(6):
    b=i*np.pi/3+np.pi/6; c,s=np.cos(b),np.sin(b); seg(0,0,c*.33,s*.33,.024)
    for f,l in((.15,.10),(.24,.085)):
        for g in(-1,1): seg(c*f,s*f,c*f+np.cos(b+g*1.05)*l,s*f+np.sin(b+g*1.05)*l,.018)
z=z+.05*np.sqrt(np.clip(1-d**2,0,1))+.004*np.sin(x*21+y*9)*np.cos(y*17); z=np.maximum(z,0); z[:,-1]=0
grid('seal',np.stack([x,y,z],-1),mat('wax',(.36,.004,.010),.27,0,Subsurface_Weight=.06,Coat_Weight=.3),closeu=True); shot(out+'/seal.png')
