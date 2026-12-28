import numpy as np,onnxruntime as o
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import binary_opening,binary_closing,binary_fill_holes,gaussian_filter,label,binary_dilation,binary_erosion,distance_transform_edt
from scipy.interpolate import PchipInterpolator as PC
R='/tmp/claude-0/s/369097902823/scratchpad/';im=np.asarray(Image.open(R+'work/assets/burger2.jpg').convert('RGB')).astype(np.float32);H,W=im.shape[:2]
z=np.load(R+'lay/raw.npz');Y,X=np.mgrid[:H,:W]
def cln(m,k=4,keep=1):
    m=m>0;m=binary_closing(m,iterations=k);m=binary_fill_holes(m);m=binary_opening(m,iterations=2);l,n=label(m);
    if n>keep:
        s=np.bincount(l.ravel());s[0]=0;m=np.isin(l,np.argsort(s)[-keep:])
    return m
M={k:cln(z[k],keep={'letB':1,'ketch':3,'patty':3,'letT':1}.get(k,1)) for k in z.files}
C=lambda P:PC([p[0] for p in P],[p[1] for p in P],extrapolate=True)(np.arange(W))
S=o.InferenceSession(R+'mdl/lama.onnx',providers=['CPUExecutionProvider']);nm=[i.name for i in S.get_inputs()]
def lama(img,hole,box):
    x0,y0,x1,y1=box;s=max(x1-x0,y1-y0);cx=(x0+x1)//2;cy=(y0+y1)//2;x0=max(0,min(W-s,cx-s//2)) if s<W else 0;y0=max(0,min(H-s,cy-s//2)) if s<H else 0;x1=min(W,x0+s);y1=min(H,y0+s)
    a=Image.fromarray(img[y0:y1,x0:x1].astype(np.uint8)).resize((512,512),3);h=Image.fromarray((hole[y0:y1,x0:x1]*255).astype(np.uint8)).resize((512,512),2)
    r=S.run(None,{nm[0]:np.asarray(a,np.float32).transpose(2,0,1)[None]/255,nm[1]:(np.asarray(h,np.float32)[None,None]>8).astype(np.float32)})[0][0].transpose(1,2,0)
    if r.max()<=2:r=r*255
    r=np.asarray(Image.fromarray(r.clip(0,255).astype(np.uint8)).resize((x1-x0,y1-y0),3)).astype(np.float32);u=img.copy();q=u[y0:y1,x0:x1];w=gaussian_filter(hole[y0:y1,x0:x1].astype(np.float32),1.2)[...,None];u[y0:y1,x0:x1]=q*(1-w)+r*w;return u
def fill(src,full,steps=(760,)):
    """заполняем full там, где нет src, видя только пиксели слоя"""
    good=binary_erosion(src,iterations=4);img=im.copy();idx=distance_transform_edt(~good,return_indices=True)[1];img=np.where(good[...,None],img,gaussian_filter(im[idx[0],idx[1]],(6,6,0)));hole=binary_dilation(full,iterations=6)&~good
    xs=np.where((hole&full&~src).any(0))[0]
    if not len(xs):return img
    ys=np.where((hole&full&~src).any(1))[0];s=steps[0];a,b=xs.min(),xs.max();n=max(1,int(np.ceil((b-a)/(s*.55))));cy=(ys.min()+ys.max())//2;known=good.copy()
    for i in range(n):
        cx=int(a+(b-a)*(i+.5)/n);bx=(cx-s//2,cy-s//2,cx+s//2,cy+s//2);hl=~known;v=lama(img,hl,bx);q=np.zeros((H,W),bool);q[max(0,cy-s//2):cy+s//2,max(0,int(cx-(b-a)/n/2-20)):int(cx+(b-a)/n/2+20)]=1;q&=~known;img=np.where(q[...,None],v,img);known|=q&full
    # зерно как на фото
    return img+np.random.default_rng(1).normal(0,2.0,(H,W,1))*hole[...,None]
def save(n,img,m,soft=1.0,dec=1):
    a=gaussian_filter(binary_erosion(m,iterations=dec).astype(np.float32),soft).clip(0,1)
    # цвет края продлеваем наружу, чтобы не было тёмной каймы
    g=binary_erosion(m,iterations=3);i=distance_transform_edt(~g,return_indices=True)[1];c=np.where(g[...,None],img,img[i[0],i[1]]);
    O=np.dstack([c.clip(0,255),a*255]).astype(np.uint8);ys,xs=np.where(a>.01);b=(max(0,xs.min()-6),max(0,ys.min()-6),min(W,xs.max()+7),min(H,ys.max()+7));Image.fromarray(O).crop(b).save(R+f'lay/{n}.png');B[n]=b
B={}
if __name__=='__main__':
    # верхняя булка
    bt=C([(100,470),(130,520),(200,533),(400,533),(600,527),(800,515),(1000,503),(1200,492),(1300,476),(1345,440)]);f=M['bunT']|((Y<bt)&(M['letT']|M['onR']|(z['bunT']>-3))&(Y>400)&(X>150)&(X<1335)&(Y<bt));f=cln(f.astype(int),6);save('bunT',fill(M['bunT'],f),f)
    save('letT',im,M['letT']);
    for k in('bacL','bacR','onL','onR','pikR','pikL','letBR','letBL'):save(k,im,M[k])
    # помидор
    tt=C([(195,716),(215,700),(400,700),(740,706),(1100,716),(1255,728),(1285,745)]);tb=C([(195,740),(300,778),(500,802),(740,817),(1000,808),(1200,785),(1285,752)]);f=M['tom']|((Y>tt)&(Y<tb)&(X>198)&(X<1280));f=cln(f.astype(int),5);save('tom',fill(M['tom'],f),f)
    # котлета с сыром и соусом
    pt=C([(130,790),(180,742),(400,762),(740,800),(1100,785),(1300,745),(1350,775)]);pb=C([(130,960),(200,1000),(400,1030),(740,1045),(1000,1040),(1200,1015),(1340,950),(1365,900)]);s=(M['patty']|M['cheese'])&(Y<1000);f=s|((Y>pt)&(Y<pb)&(X>136)&(X<1356));f=cln(f.astype(int),5);save('patty',fill(s,f),f)
    save('letB',im,M['letB'])
    # нижняя булка
    gt=C([(165,1060),(215,1022),(400,1008),(740,1012),(1050,1010),(1200,1030),(1255,1075)]);f=M['bunB']|((Y>gt)&(Y<1140)&(X>170)&(X<1252));f=cln(f.astype(int),6);save('bunB',fill(M['bunB'],f),f)
    import json;json.dump({k:[int(v) for v in b] for k,b in B.items()},open(R+'lay/box.json','w'));print(B)
    S2=Image.new('RGB',(1500,2300),(28,28,34));y=0
    for n in('bunT','letT','bacL','onL','onR','pikR','tom','patty','letB','bunB'):
        l=Image.open(R+f'lay/{n}.png');yy={'bunT':20,'letT':440,'bacL':440,'onL':700,'onR':700,'pikR':760,'tom':830,'patty':1000,'letB':1360,'bunB':1760}[n];S2.paste(l,(B[n][0],yy),l)
    S2.resize((900,1380)).save(R+'lay/sheet.jpg')
