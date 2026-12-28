import numpy as np,onnxruntime as o
from PIL import Image;Image.MAX_IMAGE_PIXELS=None
from scipy.ndimage import gaussian_filter,binary_fill_holes,binary_erosion,binary_opening
R='/tmp/claude-0/s/369097902823/scratchpad/';e=o.InferenceSession(R+'mdl/sam_e.onnx',providers=['CPUExecutionProvider']);d=o.InferenceSession(R+'mdl/sam_d.onnx',providers=['CPUExecutionProvider']);A=Image.open(R+'ph3/tomL.jpg').convert('RGB');k=A.width/1800
for n,(cx,cy) in {'tomA':(212,520),'tomB':(335,192),'tomC':(515,420)}.items():
    im=A.crop([int((cx-85)*k),int((cy-85)*k),int((cx+85)*k),int((cy+85)*k)]).resize((1024,1024),3);x=(np.asarray(im,np.float32)/255-[.485,.456,.406])/[.229,.224,.225];r=e.run(None,{e.get_inputs()[0].name:x.transpose(2,0,1)[None].astype(np.float32)})
    P=[(512,512),(400,512),(624,512),(512,400),(512,630)];m,s=d.run(None,{'image_embed':r[2],'high_res_feats_0':r[0],'high_res_feats_1':r[1],'point_coords':np.array([P],np.float32),'point_labels':np.ones((1,5),np.float32),'mask_input':np.zeros((1,1,256,256),np.float32),'has_mask_input':np.zeros(1,np.float32)})[:2]
    M=np.asarray(Image.fromarray(m[0,s[0].argmax()]).resize((1024,1024),3))>0;M=binary_erosion(binary_opening(binary_fill_holes(M),iterations=8),iterations=5);ys,xs=np.where(M);b=(xs.min()-3,ys.min()-3,xs.max()+4,ys.max()+4);I=np.asarray(im).astype(np.float32);I=(I+.6*(I-gaussian_filter(I,(3,3,0)))).clip(0,255);Image.fromarray(np.dstack([I,gaussian_filter(M.astype(float),1.2)*255]).astype(np.uint8)).crop(b).resize((768,768),3).save(R+f'work/assets/g/{n}.png');print(n,s.round(2),b)
# лук: видимые кольца
for n in('onion','onion2'):
    p=R+f'work/assets/g/{n}.png';i=Image.open(p);a=np.asarray(i).astype(np.float32);c=a[...,:3];l=c.mean(2);lo=gaussian_filter(l,22);h=(l-gaussian_filter(l,9))*3.2+(gaussian_filter(l,3)-lo)*2.2;c=(c*.80+h[...,None]*np.array([1,1,.92])).clip(20,235)*np.array([.97,1.0,.90]);Image.fromarray(np.dstack([c,a[...,3]]).clip(0,255).astype(np.uint8)).save(p)
S=Image.new('RGB',(1500,320),(20,20,24))
for i,n in enumerate(('tomA','tomB','tomC','onion','onion2')):
    q=Image.open(R+f'work/assets/g/{n}.png').resize((290,290));S.paste(q,(i*300,10),q)
S.save(R+'sh3.jpg')
