import sys,glob,os
from PIL import Image
d,out,names,H,cols,bg=sys.argv[1],sys.argv[2],sys.argv[3].split(','),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6] if len(sys.argv)>6 else '#cfe0cf'
ims=[]
for n in names:
    p=f'{d}/{n}.png'
    if os.path.exists(p):
        m=Image.open(p).convert('RGBA'); ims.append(m.resize((round(m.width*H/m.height),H),Image.LANCZOS) if m.height!=H else m)
W=max(m.width for m in ims); rows=-(-len(ims)//cols); c=Image.new('RGB',(W*cols,H*rows),bg)
for i,m in enumerate(ims): c.paste(m,(i%cols*W+(W-m.width)//2,i//cols*H),m)
c.save(out)
