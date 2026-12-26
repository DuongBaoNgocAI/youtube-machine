# Đo khớp tay, chân, đầu ở mọi khung: do.py [cảnh,cảnh]. Ra web/ranh.json (ranh cú) và danh sách lỗi theo cú
from chung import *
import numpy as np,threading
from concurrent.futures import ThreadPoolExecutor
KIEU={"S":"cậu","G":"cô","M":"mẹ","B":"anh lớn","E":"bé"};P=phim();CA=sys.argv[1].split(",") if len(sys.argv)>1 else [c["canh"] for c in P["cu"]];K=threading.Lock();hong=0
def chay(c):
    x=next(z for z in P["cu"] if z["canh"]==c)
    with K:cho_khe(1);q=ve(G+f"/do/{c}",90,FPS,f"do-dong.js?f=s{c}.js",x["t0"],x["t0"]+x["dai"]);time.sleep(4)
    return q.communicate()[0]
for c in CA:
    if os.path.exists(f"do/{c}/9999.jpg"):os.remove(f"do/{c}/9999.jpg")
with ThreadPoolExecutor(2) as ex:
    for c,r in zip(CA,ex.map(chay,CA)):
        if "LỖI" in r or not os.path.exists(f"do/{c}/9999.jpg"):print("cảnh",c,r[:800]);hong=1
R={};tong=0;nhanvat=0;ranh=[]
def them(cu,loai,ten,t,v):
    R.setdefault((loai,cu),{}).setdefault(ten,[]).append((t,v))
for c in CA:
    f=f"do/{c}/9999.jpg"
    if not os.path.exists(f):continue
    O=doc(f);tong+=len(O);tr={}
    for o in O:
        t=o["t"];cu=(c,o['so'],o['ten']);ranh.append((round(o['u0'],3),c,str(o['ten'])));u=t-o['u0']
        hs=[(x["k"],np.array(x["dau"]),x["s"],x["id"]) for x in o["D"]]
        for i in range(len(hs)):
            for j in range(i):
                d=np.linalg.norm(hs[i][1]-hs[j][1]);r=.335*(hs[i][2]*(1.36 if hs[i][0]=="E" else 1)+hs[j][2]*(1.36 if hs[j][0]=="E" else 1))
                if d<r*.97:them(cu,"đầu chạm đầu",f"{KIEU[hs[i][0]]}+{KIEU[hs[j][0]]}",u,1-d/r)
        for x in o["D"]:
            nhanvat+=1;ten=KIEU[x["k"]];p=tr.get(x["id"]);ok=p and p[0]==cu and abs(t-p[1]-1/30)<.005
            for s in"TP":
                h=x[s];n=f"{ten} {'tay trái' if s=='T' else 'tay phải'}";k=1 if s=="T" else -1
                if h["sc"] and not(abs(h["sc"][0])<1.02 and abs(h["sc"][1])<1.02 and h["sc"][2]):trong=False
                else:trong=True
                if trong:
                    if h["co"]>75:them(cu,"cổ tay gập quá 75°",n,u,h["co"])
                    if abs(h["xo"])>100:them(cu,"cổ tay xoắn quá 100°",n,u,abs(h["xo"]))
                    m=h["m"]
                    if (m[0]/.19)**2+(m[2]/.12)**2<.8 and -.5<m[1]<.2:them(cu,"tay nằm trong thân",n,u,0)
                    d=h["d"]
                    if (d[0]/.31)**2+(d[1]/.33)**2+(d[2]/.31)**2<.8:them(cu,"tay xuyên đầu",n,u,0)
                    if h["kh"]<4:them(cu,"tay duỗi cứng hết cỡ",n,u,h["kh"])
                    e=h["e"]
                    if (e[0]/.17)**2+(e[2]/.11)**2<.7 and -.5<e[1]<.15:them(cu,"khuỷu nằm trong thân",n,u,0)
                    if ok:
                        g=np.array(x["g"])-np.array(p[2]["g"]);v=np.linalg.norm(np.array(h["w"])-np.array(p[2][s]["w"])-g)/x["s"]
                        if v>.22:them(cu,"tay giật (nhảy quá 22 cm một khung)",n,u,v*100)
            if ok:
                g=np.linalg.norm(np.array(x["g"])-np.array(p[2]["g"]));
                a=[(np.array(x["c"+s]),np.array(p[2]["c"+s])) for s in"TP"];th=[q for q in a if q[0][1]<.19*x["s"] and q[1][1]<.19*x["s"]]
                if th and g>.004:
                    tru=min(np.linalg.norm((q[0]-q[1])[[0,2]]) for q in th)
                    if tru>.6*g and tru>.008:them(cu,"chân trượt khi đi",ten,u,tru*30)
                dr=abs(x["ry"]-p[2]["ry"]);dr=min(dr,6.2832-dr)
                if dr>.35:them(cu,"xoay người đột ngột",ten,u,dr*57)
            tr[x["id"]]=(cu,t,x)
cu_={tuple(x) for x in doc("web/ranh.json",[]) if x[1] not in CA};ghi("web/ranh.json",sorted(cu_|set(ranh)));print("khung đo",tong,"lượt nhân vật",nhanvat)
for loai in sorted({k[0] for k in R}):
    L=[]
    for (l,cu),v in sorted(R.items(),key=lambda z:z[0][1]):
        if l!=loai:continue
        for ten,w in v.items():
            if len(w)<6 and "giật" not in l and "xoay" not in l:continue
            L.append(f"{cu[0]}|{cu[2]}[{ten} {w[0][0]:.1f}-{w[-1][0]:.1f}s {len(w)}k"+(f" max{max(y for _,y in w):.0f}" if max(y for _,y in w)>1.5 else "")+"]")
    print(f"\n## {loai} ({len(L)})\n"+"\n".join(L))
if not R:print("không thấy lỗi khớp")
sys.exit(hong)
