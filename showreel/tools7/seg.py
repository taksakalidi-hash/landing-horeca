import onnxruntime as o,numpy as np,time
from PIL import Image
R='/tmp/claude-0/s/369097902823/scratchpad/'
im=Image.open(R+'work/assets/burger2.jpg').convert('RGB');W,H=im.size;print(W,H)
import os
t=time.time();c=R+'lay/emb.npz'
if not os.path.exists(c):
    e=o.InferenceSession(R+'mdl/sam_e.onnx',providers=['CPUExecutionProvider']);x=np.asarray(im.resize((1024,1024),2),np.float32)/255;x=(x-[.485,.456,.406])/[.229,.224,.225]
    r=e.run(None,{e.get_inputs()[0].name:x.transpose(2,0,1)[None].astype(np.float32)});np.savez(c,*r)
z=np.load(c);r=[z[k] for k in z.files];print([a.shape for a in r],round(time.time()-t))
d=o.InferenceSession(R+'mdl/sam_d.onnx',providers=['CPUExecutionProvider'])
if __name__=='__main__':print([(i.name,i.shape,i.type) for i in d.get_inputs()])
def mask(pos,neg=(),box=None,pick=None):
    P=[(*p,1) for p in pos]+[(*p,0) for p in neg]+([(box[0],box[1],2),(box[2],box[3],3)] if box else [])
    sc=W/1500;pc=np.array([[[p[0]*sc/W*1024,p[1]*sc/H*1024] for p in P]],np.float32);pl=np.array([[p[2] for p in P]],np.float32)
    f={'image_embed':r[2],'high_res_feats_0':r[0],'high_res_feats_1':r[1],'point_coords':pc,'point_labels':pl,'mask_input':np.zeros((1,1,256,256),np.float32),'has_mask_input':np.zeros(1,np.float32)}
    m,s=d.run(None,{k:v for k,v in f.items() if k in[i.name for i in d.get_inputs()]})[:2];i=int(np.argmax(s[0])) if pick is None else pick
    return np.asarray(Image.fromarray(m[0,i]).resize((W,H),3)),s[0]
L={'bunT':dict(pos=[(400,330),(900,280),(1200,400),(300,470)],neg=[(800,560),(400,620),(1200,590),(1400,560)]),
'letT':dict(pos=[(820,520),(650,620),(1000,560),(850,680),(1080,690),(1230,500)],neg=[(400,620),(700,760),(1200,590),(900,400),(1290,680)]),
'bacL':dict(pos=[(400,620),(300,640),(500,650)],neg=[(180,600),(650,620),(400,760),(400,480)]),
'bacR':dict(pos=[(1380,550),(1410,600)],neg=[(1300,500),(1240,590),(1300,680)]),
'onL':dict(pos=[(175,600),(200,660)],neg=[(300,620),(140,660),(250,720)]),
'onR':dict(pos=[(1240,590),(1120,575)],neg=[(1240,500),(1200,650),(1300,690),(900,600)]),
'pikR':dict(pos=[(1280,680),(1200,670)],neg=[(1240,590),(1100,700),(1200,760)]),
'pikL':dict(pos=[(140,630),(180,690)],neg=[(180,600),(230,720)]),
'tom':dict(pos=[(400,760),(700,770),(1100,770),(260,720)],neg=[(420,700),(800,680),(700,850),(1200,680)]),
'cheese':dict(pos=[(400,810),(1100,870),(1060,960),(700,840),(1290,780),(240,850)],neg=[(400,760),(700,910),(900,900),(1250,860)]),
'patty':dict(pos=[(350,880),(650,920),(1250,860),(1300,900),(180,830)],neg=[(400,810),(900,950),(1080,900),(400,950),(400,1100),(1400,900)]),
'letB':dict(pos=[(400,950),(900,940),(740,1000),(1100,1040),(1210,990),(610,1120)],neg=[(590,1020),(400,1110),(1050,930),(650,900),(800,1150)]),
'letBL':dict(pos=[(120,880),(130,940)],neg=[(170,850),(150,1040),(230,980)]),
'letBR':dict(pos=[(1390,850),(1410,920)],neg=[(1330,860),(1300,1030)]),
'ketch':dict(pos=[(590,1020),(1290,1030),(150,1040)],neg=[(400,950),(740,1000),(1210,990)]),
'bunB':dict(pos=[(500,1150),(900,1150),(1150,1130),(300,1100)],neg=[(610,1120),(900,1000),(1290,1050),(700,1310),(150,1070)]),
'all':dict(pos=[(700,350),(700,770),(700,1150),(350,880)],neg=[(700,1310),(60,300),(1400,1250)])}
if __name__=='__main__':
    M={}
    for k,a in L.items():m,s=mask(**a);M[k]=m;print(k,s.round(2),round(float((m>0).mean()),3))
    np.savez_compressed(R+'lay/raw.npz',**{k:v.astype(np.float16) for k,v in M.items()})
    import colorsys;a=np.asarray(im).astype(float)*.45
    for i,(k,m) in enumerate(M.items()):
        if k!='all':a[m>0]=a[m>0]*.35+.65*255*np.array(colorsys.hsv_to_rgb(i*.381%1,.9,1))
    Image.fromarray(a.clip(0,255).astype(np.uint8)).resize((1100,int(1100*H/W))).save(R+'lay/ov.jpg')
