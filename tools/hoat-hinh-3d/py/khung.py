# Tờ soát một hay nhiều cảnh: khung.py <cảnh,cảnh> [cao 200]. Mỗi cú 3 khung (PHANF=".1,.5,.93"). Ra to/<cảnh>-k.jpg
from chung import *
import glob,shutil
from PIL import Image,ImageDraw
F=[float(x) for x in os.environ.get("PHANF",".1,.5,.93").split(",")];n=len(F);H=sys.argv[2] if len(sys.argv)>2 else "200";hong=0
for ma in sys.argv[1].split(","):
    ra=f"to/_{ma}";shutil.rmtree(ra,ignore_errors=True);os.makedirs(ra);TT=cho_khe()
    P=[ve(G+"/"+ra,H,"0,0",f"s{ma}.js",PHAN=json.dumps([k,TT]+F)) for k in range(TT)];O=[p.communicate()[0].strip() for p in P];print(*dict.fromkeys("\n".join(O).split("\n")),sep="\n")
    f=sorted(glob.glob(ra+"/*.jpg"))
    if not f or not os.path.exists(ra+"/cu.json"):print("cảnh",ma,"không vẽ được");hong=1;continue
    if any(p.returncode for p in P):hong=1
    q=doc(ra+"/cu.json");w,h=Image.open(f[0]).size;W=w*n+8;hang=9;[os.remove(x) for x in glob.glob(f"to/{ma}-*.jpg")]
    for k in range(0,len(q),2*hang):
        z=q[k:k+2*hang];cao=min(hang,(len(z)+1)//2);im=Image.new("RGB",(W*2,h*cao),"white");d=ImageDraw.Draw(im)
        for i,x in enumerate(z):
            X,Y=(i//cao)*W,(i%cao)*h
            for j in range(n):
                p=f"{ra}/{(k+i)*n+j:04d}.jpg"
                if os.path.exists(p):im.paste(Image.open(p),(X+j*w,Y))
            t=f"{x['ten']} {x['t1']-x['t0']:.1f}s";d.rectangle([X,Y,X+8*len(t)+6,Y+17],fill="black");d.text((X+3,Y+1),t,fill="yellow",font_size=13)
        im.save(f"to/{ma}-{k//(2*hang)}.jpg",quality=84);print("mở xem",G+f"/to/{ma}-{k//(2*hang)}.jpg")
    D=[x['t1']-x['t0'] for x in q];print(f"cảnh {ma}: {len(q)} cú, trung bình {sum(D)/len(D):.2f}s, dài nhất {max(D):.1f}s, {60*len(q)/sum(D):.0f} cú/phút")
sys.exit(hong)
