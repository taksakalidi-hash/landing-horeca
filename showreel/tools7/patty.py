import sys;sys.path.insert(0,'/tmp/claude-0/s/369097902823/scratchpad/tools');from lay import *
rg=np.random.default_rng(4);grn=im[...,1]>im[...,0]*.98
q=Image.open(R+'ph4/31587899.jpg').convert('RGB').crop((560,1990,1760,2330));y0,y1,x0,x1=770,1060,110,1390
T=np.asarray(q.resize((x1-x0,y1-y0),3)).astype(np.float32);real=im[binary_erosion(M['patty']&(Y<960)&~grn,iterations=6)]
T=((T-T.mean((0,1)))/T.std((0,1))*real.std(0)*.95+real.mean(0)*np.array([1.12,1.0,.96])).clip(4,255)
sr=((M['patty']&(Y<1000))|(M['cheese']&(Y<1026)))&~grn&~(M['ketch']&(X>480)&(X<700))
pt=C([(130,790),(180,742),(400,762),(740,800),(1100,785),(1300,745),(1350,775)]);pb=C([(130,955),(170,985),(300,1012),(500,1030),(740,1040),(1000,1032),(1200,1008),(1320,965),(1365,900)])
wob=gaussian_filter(rg.normal(size=W),9)*14
f=sr|((Y>pt)&(Y<pb+wob)&(X>136)&(X<1356));f=binary_opening(cln(f.astype(int),5),iterations=6)
base=fill(sr,f);U=base.copy();U[y0:y1,x0:x1]=T[:y1-y0,x0-x0:x1-x0]
low=(Y>pt+62);k=gaussian_filter((~binary_erosion(sr,iterations=3)&low&f).astype(np.float32),2.2)[...,None]
O=base*(1-k)+U*k
v=((pb-Y)/150).clip(0,1);O*=(.72+.28*v**.6)[...,None]*k+(1-k)                          # к низу темнее
save('patty',O,f,1.0)
# помидор: ровный верх с мокрым торцом
tt=C([(195,722),(215,708),(400,700),(740,703),(1100,712),(1255,726),(1285,745)]);tb=C([(195,740),(300,778),(500,802),(740,817),(1000,808),(1200,785),(1285,752)])
f=(Y>tt+0)&(Y<tb+2)&(X>198)&(X<1280)&((M['tom'])|(Y<tb-6));f=binary_opening(cln(f.astype(int),5),iterations=5);g=fill(binary_erosion(M['tom'],iterations=7),f);e=np.exp(-((Y-tt-9)/6.)**2)*(.6+.4*np.sin(X/37.)*np.sin(X/91.));g=g+e[...,None]*np.array([85,42,30]);save('tom',g,f)
# нижняя булка: поджаренный верх
gt=C([(165,1060),(215,1026),(400,1012),(740,1014),(1050,1014),(1200,1032),(1255,1075)]);sb=M['bunB']&~grn&~((im[...,2]>im[...,1]*.98)&(Y<1080))&(X>205)&(X<1225)&~binary_dilation(M['letB'],iterations=7)&~((Y<1075)&(im[...,2]<im[...,0]*.42));f=M['bunB']|((Y>gt+0)&(Y<1140)&(X>172)&(X<1250)&(np.abs((X-711)/540.)**2.6+(np.abs(Y-1088)/100.)**2.2*(Y<1088)+(np.abs(Y-1088)/200.)**2*(Y>=1088)<1));f=binary_opening(cln(f.astype(int),6),iterations=6);g=fill(sb,f);nb=~binary_erosion(sb&(Y>1092),iterations=5);yy=np.where(Y<1092,2184-Y,Y);yy=np.where(yy>1178,2356-yy,yy);xx=np.where((X>530)&(X<715),X+205,X);xx=np.where(xx<300,600-xx,xx);xx=np.where(xx>1120,2240-xx,xx);rf=im[yy,xx];q=gaussian_filter(nb.astype(np.float32),5)[...,None];g=g*(1-q)+rf*q;ed=(1-.45*(np.abs(X-711)/541.)**7).clip(.4,1)[...,None];g=g*ed;e=np.exp(-((Y-gt-10)/16.)**2);g=g*(1+.25*e[...,None]);save('bunB',g,f)
import json;b=json.load(open(R+'lay/box.json'));b.update({k:[int(v) for v in q] for k,q in B.items()});json.dump(b,open(R+'lay/box.json','w'))
S2=Image.new('RGB',(1500,1300),(20,20,26))
for n,yy in(('tom',30),('patty',260),('bunB',680)):l_=Image.open(R+f'lay/{n}.png');S2.paste(l_,(b[n][0],yy),l_)
S2.save(R+'lay/sheet.jpg')
