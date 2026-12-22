import sys,glob,os,numpy as np
from PIL import Image
g,o=sys.argv[1:]; open(o+'/pos.js','w').write('const POS='+open(g+'/pos.json').read()+';')
for f in glob.glob(g+'/*.png'):
    n=os.path.basename(f)[:-4]; a=np.asarray(Image.open(f).convert('RGBA')).copy(); h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w]
    d=np.hypot((x-w/2)/(w/2),(y-h/2)/(h/2)); e=np.clip(np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))/(w*.10),0,1)
    k=np.clip((1.02-d)/.45,0,1)*e; c=a[...,3]/255.; solid=np.clip((a[...,:3].max(-1).astype(float)-6)/22,0,1); solid=np.maximum(solid,c>.97)
    a[...,3]=(255*c*(solid+(1-solid)*k*.8)).astype(np.uint8); Image.fromarray(a).save(f'{o}/img/{n}.webp',quality=86 if n[0]!='f' or n=='f000' else 76,method=5)
