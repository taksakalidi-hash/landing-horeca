import sys,glob,os,numpy as np
from PIL import Image
g,o=sys.argv[1:]
def fade(im,m):
    a=np.asarray(im).copy(); h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w]; d=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))/m
    solid=(a[...,3]>250)|((a[...,0].astype(int)-a[...,2])>60); f=np.where(solid,1,np.clip(d,0,1)); c=a[...,3]/255.; c=np.where(solid,c,np.where(c<.45,c*np.clip(c/.30,0,1)*.9,c)); a[...,3]=(255*c*f).astype(np.uint8); return Image.fromarray(a)
for f in sorted(glob.glob(g+'/*.png')):
    n=os.path.basename(f)[:-4]; im=Image.open(f)
    if n.startswith('bow'): im=fade(im.convert('RGBA'),170); q=80
    elif n in('seal','base','lid'): im=fade(im.convert('RGBA'),40 if n=='seal' else 70); q=88
    else: q=84
    im.save(f'{o}/{n}.webp',quality=q,method=6)
