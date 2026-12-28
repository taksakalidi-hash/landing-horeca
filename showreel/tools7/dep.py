import onnxruntime as o,numpy as np,sys
from PIL import Image
from scipy.ndimage import gaussian_filter,label
R='/tmp/claude-0/s/369097902823/scratchpad/';s=o.InferenceSession(R+'mdl/dep.onnx',providers=['CPUExecutionProvider']);n=s.get_inputs()[0].name
P={'out':('6103827',(300,700,2300,3560)),'guest':('6279107',None),'hand':('6279108',None),'grill':('36101017',None),'bokeh':('4551127',None)}
for k,(i,c) in P.items():
    im=Image.open(R+f'ph/{i}.jpg').convert('RGB');im=im.crop(c) if c else im
    w=1500 if im.width<im.height else 2600;im=im.resize((w,round(im.height*w/im.width)),3) if im.width>w else im
    im.save(R+f'work/assets/g/{k}.jpg',quality=95)
    if k=='bokeh':continue
    L=max(im.size);a=im.resize((max(14,round(im.width/L*868/14)*14),round(im.height/L*868/14)*14),3)
    x=(np.asarray(a,np.float32)/255-[.485,.456,.406])/[.229,.224,.225];d=s.run(None,{n:x.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze();d=(d-d.min())/(d.max()-d.min());Image.fromarray((d*255).astype(np.uint8)).save(R+f'work/assets/g/{k}_d.png');print(k,im.size,d.shape)
    if k in('guest','hand'):
        g=np.asarray(im).astype(int).min(2)>232;l,_=label(g);z=np.bincount(l.ravel());z[0]=0;m=l==z.argmax();y,x=np.where(m);
        c=[(x+y).argmin(),(x-y).argmax(),(x+y).argmax(),(x-y).argmin()];print('экран',k,[(int(x[j]),int(y[j])) for j in c],x.min(),y.min(),x.max(),y.max())
