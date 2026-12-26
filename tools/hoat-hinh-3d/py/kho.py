# Tờ kho: kho.py [nen,vai,tay,mat,do] -> to/kho-<nhóm>.jpg
from chung import *
import glob,shutil
from PIL import Image,ImageDraw
hong=0;phim()
for m in(sys.argv[1] if len(sys.argv)>1 else "nen,vai,tay,mat,do").split(","):
    ra=f"to/_kho-{m}";shutil.rmtree(ra,ignore_errors=True);os.makedirs(ra);cho_khe(1);p=ve(G+"/"+ra,216,"0,0",f"kho.js?n={m}",PHAN="[0,1,0.5]");o=p.communicate()[0].strip();f=sorted(glob.glob(ra+"/*.jpg"));q=doc(ra+"/cu.json",[])
    if p.returncode or not f or len(f)!=len(q):print(m,o[-900:]);hong=1
    if not f:continue
    w,h=Image.open(f[0]).size;c=5;im=Image.new("RGB",(c*w,-(-len(f)//c)*h),"white");d=ImageDraw.Draw(im)
    for i,x in enumerate(f):im.paste(Image.open(x),(i%c*w,i//c*h));d.text((i%c*w+5,i//c*h+4),q[i]["ten"],fill="yellow",stroke_width=2,stroke_fill="black",font_size=17)
    im.save(f"to/kho-{m}.jpg",quality=86);print("mở xem",G+f"/to/kho-{m}.jpg",len(f),"mục")
sys.exit(hong)
