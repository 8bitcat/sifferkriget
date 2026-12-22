# Kontaktark: python tools/ark.py <ut.png> <kolumner> <bredd> fil fil …
import sys,os
from PIL import Image,ImageDraw
ut,k,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[]
for f in sys.argv[4:]:
    i=Image.open(f).convert('RGB'); i=i.resize((w,int(i.height*w/i.width)),Image.LANCZOS); ImageDraw.Draw(i).text((4,4),os.path.basename(f)[:-4],fill='red'); ims.append(i)
h=max(i.height for i in ims); a=Image.new('RGB',(k*w,-(-len(ims)//k)*h))
for n,i in enumerate(ims): a.paste(i,(n%k*w,n//k*h))
a.save(ut)
