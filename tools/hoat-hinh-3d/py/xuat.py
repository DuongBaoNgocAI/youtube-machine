# Vẽ khung cả phim: xuat.py <cao> [cảnh,cảnh]. Khúc tối đa KHUC (240) khung, 2 tiến trình, chạy lại là tiếp tục.
# CHI_KHOANG="12.5-14,30-31" (giây) để vẽ lại đoạn vừa sửa. Khung nằm ở khung/<cao>/
from chung import *
import threading,shutil,glob
from concurrent.futures import ThreadPoolExecutor as TP
H=sys.argv[1];CH=sys.argv[2].split(",") if len(sys.argv)>2 and sys.argv[2]!="-" else None;R=f"{G}/khung/{H}";N=int(os.environ.get("KHUC","240"));os.makedirs(R,exist_ok=True);F=[]
for q in phim()["cu"]:
    a,b=round(q["t0"]*FPS),round((q["t0"]+q["dai"])*FPS);F+=[(str(q["canh"]),i/FPS) for i in range(a,b)];assert len(F)==b,(q["canh"],len(F),b)
kh=os.environ.get("CHI_KHOANG");CK=[tuple(round(float(v)*FPS) for v in x.split("-")) for x in kh.split(",")] if kh else None
co=lambda i:os.path.exists(f"{R}/{i:05d}.jpg") and os.path.getsize(f"{R}/{i:05d}.jpg")>1500
X=[i for i in range(len(F)) if (any(a<=i<b for a,b in CK) if CK else not co(i)) and (not CH or F[i][0] in CH)];V=[]
for i in X:
    if V and V[-1][-1]==i-1 and F[i][0]==F[i-1][0] and len(V[-1])<N:V[-1].append(i)
    else:V.append([i])
print(len(F),"khung phim;",len(V),"khúc,",len(X),"khung cần vẽ",flush=True);T0=time.time();xong=[0];hong=[];KH=threading.Lock()
def lam(v):
    c,tu=F[v[0]];n=len(v);t=f"{R}/tam-{v[0]}"
    if shutil.disk_usage(R).free<15e9:hong.append(v[0]);print("DỪNG: ổ còn dưới 15 GB",flush=True);return
    shutil.rmtree(t,ignore_errors=True)
    with KH:cho_khe(1);p=ve(t,H,FPS,f"s{c}.js",f"{tu:.6f}",f"{tu+n/FPS:.6f}");time.sleep(4)
    o=p.communicate()[0];f=sorted(glob.glob(t+"/*.jpg"))[:n]
    for x in f:os.replace(x,f"{R}/{v[0]+int(os.path.basename(x)[:4]):05d}.jpg")
    shutil.rmtree(t,ignore_errors=True);xong[0]+=len(f);s=time.time()-T0;du=len(f)==n and not p.returncode
    if not du:hong.append(v[0])
    print(f"cảnh {c} khung {v[0]}: {len(f)}/{n} | {xong[0]}/{len(X)} sau {s:.0f}s, {xong[0]/s:.2f} khung/s",("" if du else o.strip()[-400:]),flush=True)
with TP(2) as p:list(p.map(lam,V))
if hong:dung(f"{len(hong)} khúc lỗi, sửa rồi chạy lại lệnh này để vẽ nốt")
