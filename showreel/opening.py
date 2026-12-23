# вступление: 92 кадра взрыва из fr2 и наезд в темноту -> op/
from PIL import Image
import os
os.makedirs('op',exist_ok=True)
for i in range(92):
    im=Image.open(f'fr2/{i:05d}.jpg')
    if i>=82:
        acc=None
        for s in range(8):
            k=(i-82+s/8)/10;z=1+5*k**3;w,h=1080/z,1920/z
            f=im.resize((1080,1920),Image.BICUBIC,box=(540-w/2,900-h*900/1920,540+w/2,900+h*1020/1920));acc=f if acc is None else Image.blend(acc,f,1/(s+1))
        k=(i-82)/9;im=Image.blend(acc,Image.new('RGB',acc.size,'#121212'),max(0,(k-.45)/.55))
    im.save(f'op/{i:05d}.jpg',quality=97)
