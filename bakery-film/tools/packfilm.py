import sys,io,base64,json,os
from PIL import Image
src,out,p=sys.argv[1:]; N=132; o=[]
for st in(12,6,3,1): o+=[i for i in list(range(0,N,st))+[N-1] if i not in o]
L=[23,22,22,22,22,21]; k=0; tot=0
for n,l in enumerate(L):
    rows=[]
    for i in o[k:k+l]:
        f=f'{src}/{i:03d}.png'
        if os.path.exists(f): b=io.BytesIO(); Image.open(f).convert('RGB').save(b,'WEBP',quality=74,method=5); tot+=b.tell(); rows.append(json.dumps([i,base64.b64encode(b.getvalue()).decode()]))
    k+=l; open(f'{out}/{p}{n}.json','w').write('[\n'+',\n'.join(rows)+'\n]')
print(p,tot//1024,'KB')
f=f'{src}/{N-1:03d}.png'
if os.path.exists(f): print('последний кадр',Image.open(f).convert('RGB').resize((1,1)).getpixel((0,0)))
