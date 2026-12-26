# kich-ban.py + giong/cau.json (nếu có) -> web/phim.json, loi.txt. Câu chưa có giọng thì ước theo số chữ.
from chung import *
import math
kb=kich_ban();TH=doc("giong/cau.json",{});CH=CHINH;ma_cau={q[0] for c in kb["C"] for q in c["cu"]}
def uoc(loi):
    chu=[];t=.04;mot=kb["nn"]=="vi"
    for w in loi.split():
        d=(.20 if mot else .10+.052*len(tr(w)));chu.append([w,round(t,3),round(t+d*.92,3)]);t+=d
        t+=.26 if w[-1] in ".?!" else .12 if w[-1]=="," else 0
    dai=chu[-1][2]+.08;m=[]
    for f in range(int(dai*NHIP)+1):u=f/NHIP;m.append(round(.5+.35*math.sin(u*21),2) if any(a<=u<=b for _,a,b in chu) else 0)
    return dict(dai=dai,chu=chu,mieng=m,rong=[.9]*len(m))
t=0;MOC={};CA=[];OUT=[];uo=0
for i,c in enumerate(kb["C"]):
    t0=t;t+=CH.get("dau"+c["ma"],.12 if i else 0)
    for x in c["cu"]:
        ma=x[0];k=CH.get(ma,{})
        if x[1]=="*":d=k.get("dai",x[2]);MOC[ma]=[round(t,3),round(t+d,3)];t+=d;continue
        v=TH.get(ma)
        if v and v.get("loi",x[2])!=x[2]:print("LƯU Ý",ma,"đã đổi lời sau khi có giọng, đang dùng thời lượng ước");v=None
        if not v:v=uoc(x[2]);uo+=1
        t+=k.get("nghi",x[3])*CH.get("nhanNghi",1);MOC[ma]=[round(t,3),round(t+v["dai"],3)]
        OUT.append(dict(ma=ma,cu=0,canh=c["ma"],ai=x[1],loi=x[2],tu=round(t,3),den=round(t+v["dai"],3),fps=NHIP,mieng=v["mieng"],rong=v["rong"],chu=[[w,round(t+a,3),round(t+b,3)] for w,a,b in v["chu"]]));t+=v["dai"]
    t+=CH.get("cuoi"+c["ma"],.30);t=round(t*FPS)/FPS;CA.append(dict(so=i+1,canh=c["ma"],ten=c["ten"],t0=round(t0,4),dai=round(t-t0,4)))
ghi("web/phim.json",dict(cu=CA,thoai=OUT,moc=MOC,het=t))
with open("loi.txt","w",encoding="utf-8") as f:f.write("\n\n".join("\n".join(x["loi"] for x in OUT if x["canh"]==c["ma"]) for c in kb["C"])+"\n")
print("phim dài %d:%05.2f"%(t//60,t%60),"|",len(OUT),"câu, trong đó",uo,"câu ước thời lượng (chưa có giọng)")
for c in CA:print(f"  cảnh {c['canh']} {c['ten']}: {c['t0']:.1f} + {c['dai']:.1f}s")
print("tổng ký tự gửi giọng, kể cả thẻ:",sum(len(x["the"])+len(x["loi"]) for x in thoai(kb)))
