import sys,numpy as np;sys.argv=['x'];sys.path.insert(0,'/tmp/claude-0/s/369097902823/scratchpad/tools')
import onnxruntime as o
from PIL import Image
R='/tmp/claude-0/s/369097902823/scratchpad/';e=o.InferenceSession(R+'mdl/sam_e.onnx',providers=['CPUExecutionProvider']);d=o.InferenceSession(R+'mdl/sam_d.onnx',providers=['CPUExecutionProvider'])
from scipy.ndimage import gaussian_filter,binary_fill_holes,binary_erosion
for n,f,p in(('onion','4202502',[(1290,730),(1200,800),(1400,680)]),('pickle','8755152',[(840,680),(800,640)]),('onion2','4202502',[(300,330),(200,400)])):
    im=Image.open(R+f'ph3/{f}.jpg').convert('RGB');W,H=im.size;x=np.asarray(im.resize((1024,1024),2),np.float32)/255;x=(x-[.485,.456,.406])/[.229,.224,.225];r=e.run(None,{e.get_inputs()[0].name:x.transpose(2,0,1)[None].astype(np.float32)})
    m,s=d.run(None,{'image_embed':r[2],'high_res_feats_0':r[0],'high_res_feats_1':r[1],'point_coords':np.array([[(a/W*1024,b/H*1024) for a,b in p]],np.float32),'point_labels':np.ones((1,len(p)),np.float32),'mask_input':np.zeros((1,1,256,256),np.float32),'has_mask_input':np.zeros(1,np.float32)})[:2]
    M=np.asarray(Image.fromarray(m[0,s[0].argmax()]).resize((W,H),3))>0;M=binary_erosion(binary_fill_holes(M),iterations=3);ys,xs=np.where(M);b=(xs.min()-4,ys.min()-4,xs.max()+5,ys.max()+5);print(n,s.round(2),b);A=np.asarray(im).astype(np.float32)/255
    if n=='pickle':l=A.mean(2,keepdims=True);A=(l**1.35*np.array([.80,.78,.30])*.75+A**1.5*np.array([.75,.70,.35])*.45)
    else:A=A**1.25*np.array([.98,.96,.90])
    O=np.dstack([A.clip(0,1)*255,gaussian_filter(M.astype(float),1)*255]).astype(np.uint8);Image.fromarray(O).crop(b).resize((640,640),3).save(R+f'work/assets/g/{n}.png')
