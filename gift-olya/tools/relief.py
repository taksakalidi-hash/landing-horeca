# Тиснёная бумага: карта высот из веток, ягод и снежинок + мягкий боковой свет
import numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as DT
out=sys.argv[1]; K=2; W,H=540*K,1100*K
rnd=np.random.default_rng(7)
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
def box(h,cx,cy,r):
    x0,x1=int(max(0,cx-r)),int(min(W,cx+r+1)); y0,y1=int(max(0,cy-r)),int(min(H,cy+r+1))
    return (slice(y0,y1),slice(x0,x1)) if x1>x0 and y1>y0 else None
def leaf(h,x,y,a,L,w,top,serr=0):
    s=box(h,x+np.cos(a)*L/2,y+np.sin(a)*L/2,L*.75)
    if s is None:return
    dx,dy=X[s]-x,Y[s]-y; u=(dx*np.cos(a)+dy*np.sin(a))/L; v=-dx*np.sin(a)+dy*np.cos(a)
    uu=np.clip(u,0,1); ww=w*np.sin(np.pi*uu**.75)**.8*(1+serr*np.cos(uu*np.pi*7))+1e-3
    q=np.clip(1-(v/ww)**2,0,1); m=(u>0)&(u<1)&(q>0)
    z=top*(.35+.65*uu*(2-uu)*.9)*q**.55
    z-=top*.38*np.exp(-(v/(w*.13))**2)*(uu<.93)
    z-=top*.10*(np.cos((uu*L-abs(v)*1.1)/(L*.085)*np.pi)>.55)*(abs(v)>w*.12)*(serr>0)
    h[s]=np.where(m,np.maximum(h[s]*.55+np.maximum(z,0),z),h[s])
def tube(h,x0,y0,x1,y1,r,top):
    s=box(h,(x0+x1)/2,(y0+y1)/2,np.hypot(x1-x0,y1-y0)/2+r+2)
    if s is None:return
    dx,dy=x1-x0,y1-y0; t=np.clip(((X[s]-x0)*dx+(Y[s]-y0)*dy)/(dx*dx+dy*dy+1e-6),0,1)
    d=np.hypot(X[s]-x0-t*dx,Y[s]-y0-t*dy); h[s]=np.maximum(h[s],top*np.sqrt(np.clip(1-(d/r)**2,0,1)))
def berry(h,x,y,r,top):
    s=box(h,x,y,r+2)
    if s is None:return
    d=np.hypot(X[s]-x,Y[s]-y); z=top*np.sqrt(np.clip(1-(d/r)**2,0,1))-top*.35*np.exp(-(np.hypot(X[s]-x-r*.2,Y[s]-y-r*.2)/(r*.18))**2)
    h[s]=np.where(d<r,np.maximum(z,h[s]*.2),h[s])
def flake(h,x,y,R,top):
    for k in range(6):
        a=k*np.pi/3+.26; c,s=np.cos(a),np.sin(a); tube(h,x,y,x+c*R,y+s*R,R*.065,top)
        for f,l in((.42,.30),(.68,.24)):
            for sg in(-1,1):
                b=a+sg*np.pi/3; tube(h,x+c*R*f,y+s*R*f,x+c*R*f+np.cos(b)*R*l,y+s*R*f+np.sin(b)*R*l,R*.05,top*.9)
    berry(h,x,y,R*.15,top*1.2)
def branch(h,x,y,a,L,bend,kind,sc=1):
    n=int(L/(11*sc*K)); pts=[]
    for i in range(n+1):
        pts.append((x,y,a)); x+=np.cos(a)*L/n; y+=np.sin(a)*L/n; a+=bend/n
    for p,q in zip(pts,pts[1:]): tube(h,p[0],p[1],q[0],q[1],2.4*sc*K,5*K)
    for i,(px,py,pa) in enumerate(pts):
        f=1-.55*i/n
        if kind=='fir':
            for j in(0,.5):
                for sg in(-1,1):
                    leaf(h,px+np.cos(pa)*j*L/n,py+np.sin(pa)*j*L/n,pa+sg*(.75+rnd.uniform(-.1,.1)),32*sc*K*f+8,3.1*sc*K,5.5*K)
        else:
            if i%2==0:
                sg=1 if i%4 else -1
                leaf(h,px,py,pa+sg*rnd.uniform(.7,.95),50*sc*K*f+10,13*sc*K*f+4,9*K,.10 if kind=='holly' else .02)
                leaf(h,px,py,pa-sg*rnd.uniform(.8,1.1),36*sc*K*f+8,10*sc*K*f+3,7*K,.02)
    leaf(h,pts[-1][0],pts[-1][1],pts[-1][2],34*sc*K,9*sc*K,8*K,.02)
def berries(h,x,y,r):
    for k in range(3):
        a=k*2.1+rnd.uniform(0,1); berry(h,x+np.cos(a)*r*1.05*K,y+np.sin(a)*r*1.05*K,r*K,11*K)
def fibre(sd):
    r=np.random.default_rng(sd); return G(r.normal(size=(H,W)).astype(np.float32),1.2)*1.0+G(r.normal(size=(H,W)).astype(np.float32),7)*5+G(r.normal(size=(H,W)).astype(np.float32),45)*45
def shade(h,lo=(188,172,172),hi=(255,253,250)):
    h=G(h,.8); gy,gx=np.gradient(h); L=np.array([-.52,-.62,.60]); L/=np.linalg.norm(L)
    nz=1/np.sqrt(gx**2+gy**2+1); key=np.clip((-gx*L[0]-gy*L[1]+L[2])*nz,0,1)/L[2]
    sh=np.zeros_like(h); st=L[2]/np.hypot(L[0],L[1])
    for i in range(1,34):
        d=i*1.3; ox,oy=int(round(d*.643)),int(round(d*.766)); q=np.pad(h,((oy,0),(ox,0)),mode='edge')[:H,:W]; sh=np.maximum(sh,np.clip((q-h-d*st)/2.5,0,1)*(1-i/40))
    sh=G(sh,1.3); ao=np.clip((G(h,6)-h)/(7*K),0,1)*.55+np.clip((G(h,20)-h)/(12*K),0,1)*.45
    v=np.clip(.40+.52*key*(1-.72*sh)-.62*ao,0,1.06)
    t=np.clip(v/.985,0,1)[...,None]**1.05; c=np.array(lo)*(1-t)+np.array(hi)*t
    dark=np.clip((.55-v)/.55,0,1)[...,None]; return np.clip(c*(1-.35*dark),0,255).astype(np.uint8)
P=lambda x:x*K
# --- лист внутри: ветки по краям, центр чистый
h=np.zeros((H,W),np.float32)
for m in(0,1):
    g=np.zeros((H,W),np.float32)
    for x,y,a,L,b,k,s in[(-8,330,-1.45,300,.35,'fir',1.15),(30,250,-1.2,230,1.0,'holly',1.05),(20,120,-.35,250,-.5,'fir',1.1),(70,70,-.1,220,.35,'laurel',.95),(-6,420,-1.35,130,.5,'laurel',.8),
                         (-8,800,1.5,280,-.45,'fir',1.1),(26,860,1.25,220,-1.0,'holly',1.05),(20,1000,.3,250,.45,'fir',1.1),(70,1040,.05,210,-.3,'laurel',.95),(-6,700,1.3,120,-.4,'laurel',.8)]:
        branch(g,P(x),P(y),a,P(L),b,k,s)
    for x,y in((62,190),(150,72),(60,930),(160,1030)): berries(g,P(x),P(y),10)
    flake(g,P(34),P(520),P(26),6*K); flake(g,P(105),P(255),P(20),5*K); flake(g,P(100),P(860),P(20),5*K)
    h=np.maximum(h,g[:,::-1] if m else g)
flake(h,P(270),P(92),P(30),6*K); flake(h,P(270),P(1015),P(30),6*K)
Image.fromarray(shade(h+fibre(1)*.6)).save(out+'/paper.png')
# --- клапаны
def poly(pts): 
    im=Image.new('L',(W*2,H*2)); ImageDraw.Draw(im).polygon([(x*K*2,y*K*2) for x,y in pts],fill=255); return im.resize((W,H),3)
def curve(a,c,b,n=40): t=np.linspace(0,1,n)[:,None]; a,b,c=map(np.array,(a,b,c)); return [tuple(p) for p in (1-t)**2*a+2*t*(1-t)*c+t*t*b]
T=curve((-5,190),(215,455),(248,512))+curve((248,512),(270,545),(292,512))+curve((292,512),(325,455),(545,190))
masks={'top':poly([(-5,-5)]+T+[(545,-5)]),
 'left':poly([(-5,-5)]+curve((-5,120),(300,480),(300,520))+curve((300,520),(300,560),(-5,900))),
 'bottom':poly(curve((-5,800),(200,560),(240,500))+curve((240,500),(270,455),(300,500))+curve((300,500),(340,560),(545,800))+[(545,1105),(-5,1105)])}
def flap(name,g,sd):
    m=masks[name]; a=np.asarray(m)/255.; d=DT(np.pad(a>.5,60,mode='edge'))[60:-60,60:-60].astype(np.float32)
    rim=np.exp(-((d-P(13))/P(2.6))**2)*4*K; edge=np.clip(d/P(3),0,1)**.5*3*K
    inner=np.clip((d-P(20))/P(6),0,1); z=g*inner+rim+edge+fibre(sd)*.6
    rgb=shade(z); im=Image.fromarray(rgb).convert('RGBA'); im.putalpha(m)
    sh=Image.new('RGBA',(W,H),(70,22,28,0)); sm=m.filter(ImageFilter.GaussianBlur(P(9))); sm2=m.filter(ImageFilter.GaussianBlur(P(2)))
    al=np.maximum(np.asarray(sm)*.42,np.asarray(sm2)*.40); al=np.roll(al,P(6),0); al[:P(6)]=al[P(6)]; sh.putalpha(Image.fromarray(al.astype(np.uint8)))
    sh.alpha_composite(im); sh.save(f'{out}/{name}.png')
g=np.zeros((H,W),np.float32)
for sx in(1,-1):
    q=np.zeros((H,W),np.float32)
    for x,y,a,L,b,k,s in[(270,470,-1.75,330,-.25,'fir',1.15),(262,440,-2.1,350,-.2,'holly',1.15),(240,300,-2.35,300,.25,'fir',1.1),(265,250,-1.9,230,-.4,'laurel',1.0),(120,240,-2.0,220,.4,'laurel',1.05),(200,120,-2.5,220,.3,'holly',1.0),(60,210,-1.7,190,.2,'fir',1.0)]:
        branch(q,P(x),P(y),a,P(L),b,k,s)
    for x,y in((205,335),(125,170),(228,180)): berries(q,P(x),P(y),11)
    flake(q,P(60),P(80),P(28),6*K); g=np.maximum(g,q if sx==1 else q[:,::-1])
tube(g,P(270),P(480),P(270),P(-20),P(2.6),5*K); flake(g,P(270),P(150),P(44),7*K); berries(g,P(270),P(330),11)
flap('top',g,2)
g=np.zeros((H,W),np.float32)
for x,y,a,L,b,k,s in[(250,510,3.0,270,.35,'fir',1.1),(240,520,2.65,280,-.2,'holly',1.05),(200,480,-2.7,220,.2,'laurel',1.0),(60,760,-1.5,220,.4,'fir',1.0),(90,650,1.9,200,.2,'laurel',.9),(110,400,-2.3,170,.2,'fir',.95)]: branch(g,P(x),P(y),a,P(L),b,k,s)
flake(g,P(60),P(560),P(36),7*K); berries(g,P(130),P(520),10)
flap('left',g,3)
g=np.zeros((H,W),np.float32)
for m in(0,1):
    q=np.zeros((H,W),np.float32)
    for x,y,a,L,b,k,s in[(10,1085,-.25,230,-.25,'fir',1.05),(0,1040,-.9,170,.6,'holly',1.0),(60,1070,-.05,200,.15,'laurel',.95),(8,960,-1.4,120,.3,'fir',.9)]: branch(q,P(x),P(y),a,P(L),b,k,s)
    berries(q,P(70),P(1015),10); flake(q,P(120),P(955),P(17),5*K); g=np.maximum(g,q[:,::-1] if m else q)
flap('bottom',g,4)
# --- снег
n=sum(G(rnd.normal(size=(H,W)).astype(np.float32),s)*a for s,a in((1,1.6),(2.5,5),(7,20),(22,85),(60,230)))
s=shade(n*1.0,lo=(186,196,214),hi=(255,255,255)); Image.fromarray(s).save(out+'/snow.png')
