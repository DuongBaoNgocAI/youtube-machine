# Trộn tiếng: thoại, tiếng động (đỉnh trúng mốc hình), nhạc theo chặng. Mốc và danh sách nằm ở am-moc.py của dự án. Ra am/phim.wav
# Kho tìm theo tên file: <dự án>/tieng-dong, <dự án>/nhac, bộ CC0 có sẵn, rồi các thư mục trong YTM_KHO (cách nhau bằng ;)
from chung import *
import numpy as np,functools,hashlib,glob
from scipy.signal import butter,sosfilt
kb=kich_ban();P=phim();SR=48000;HET=P["het"];N=int(round(HET*SR));os.makedirs("am",exist_ok=True);IM=[];NHAC=[]
_K={}
for t in [G+"/tieng-dong",G+"/nhac"]+[x for x in os.environ.get("YTM_KHO","").split(";") if x]+[REPO+"/tools/blender/sfx-cc0"]:
    for p in sorted(glob.glob(t+"/**/*",recursive=True)):
        n,e=os.path.splitext(os.path.basename(p))
        if e.lower() in(".mp3",".ogg",".wav",".flac",".m4a"):_K.setdefault(n,p)
def tim(ten):return _K.get(ten) or dung(f"không thấy tiếng {ten} trong kho")
TH={d["ma"]:d for d in P["thoai"]};MOC=P["moc"]
DEM=G+"/am/_dem/";os.makedirs(DEM,exist_ok=True)
def g(x):
    if isinstance(x,(int,float)):return float(x)
    x=x.replace("+-","-");m=re.match(r"^([a-z]+\d+[a-z]?)(\$)?(?::([a-z0-9]+)(?:#(\d))?)?((?:[+-][\d.]+)*)$",x);assert m,x
    a=MOC[m[1]][1 if m[2] else 0]
    if m[3]:
        w=[b for s,b,_ in TH[m[1]]["chu"] if tr(s)==m[3]];assert w,x;a=w[int(m[4] or 0)]
    return a+sum(map(float,re.findall(r'[+-][\d.]+',m[5])))
@functools.lru_cache(None)
def doc(p,loc=None,tu=0,dai=None):
    k=DEM+hashlib.md5(repr((p,os.path.getmtime(p),loc,tu,dai)).encode()).hexdigest()+".npy"
    if os.path.exists(k):return np.load(k)
    c=["ffmpeg","-v","error","-ss",str(tu)]+(["-t",str(dai)] if dai else [])+["-i",p]+(["-af",loc] if loc else [])+["-f","f32le","-ac","2","-ar",str(SR),"-"]
    a=np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,np.float32).reshape(-1,2);np.save(k,a);return a
M=np.zeros((N,2),np.float32);nk=np.zeros_like(M);rg=np.random.default_rng(3)
def cong(vao,a,i):
    if i<0:a=a[-i:];i=0
    a=a[:max(0,len(vao)-i)];vao[i:i+len(a)]+=a
def s(ten,x,db,pan=0,loc=None,tu=0,dai=None,dau=False):
    a=doc(tim(ten),loc,tu,dai).copy();e=np.abs(a).max(1);a/=e.max()+1e-9;n=min(len(a),480);a[-n:]*=np.linspace(1,0,n)[:,None]
    i=int(g(x)*SR)-(0 if dau else int(np.convolve(e,np.ones(96)/96,"same").argmax()));cong(M,a*10**(db/20)*np.array([min(1,1-pan),min(1,1+pan)],np.float32),i)
def nen(a,b,db,lo,hi,vao=.4,ra=.4):
    a,b=g(a),g(b);n=int((b-a)*SR);x=rg.normal(size=(n,2));x=sosfilt(butter(2,[lo,hi],"band",fs=SR,output="sos"),x,axis=0);x/=x.std()+1e-9;t=np.arange(n)/SR
    cong(M,(x*(10**(db/20)*np.clip(t/vao,0,1)*np.clip((b-a-t)/ra,0,1))[:,None]).astype(np.float32),int(a*SR))
def lap(ten,a,b,db,pan=0,loc=None,vao=.4,ra=.4):
    "lặp một tiếng nền thật cho hết khoảng"
    a,b=g(a),g(b);x=doc(tim(ten),loc);n=int((b-a)*SR);m=int(.25*SR);x=x[m//2:-m//2] if len(x)>4*m else x;w=np.linspace(0,1,m)[:,None];y=np.zeros((n+len(x),2),np.float32);i=0
    while i<n:
        z=x.copy();z[:m]*=np.sqrt(w);z[-m:]*=np.sqrt(w[::-1]);y[i:i+len(z)]+=z;i+=len(z)-m
    y=y[:n]/np.sqrt((x**2).mean());t=np.arange(n)/SR;cong(M,(y*(10**(db/20)*np.clip(t/vao,0,1)*np.clip((b-a-t)/ra,0,1))[:,None]*np.array([min(1,1-pan),min(1,1+pan)])).astype(np.float32),int(a*SR))
# ---------- tiếng ghép sẵn ----------
def buoc(a,b,nh,db=-20,pan=0,san="concrete",loc="lowpass=3800"):
    x=g(a);i=0
    while x<g(b)-.05:s(f"footstep_{san}_00{rg.integers(0,5)}",x,db-1.5*(i%2),pan+(.06 if i%2 else -.06),loc);x+=nh;i+=1
def tut(x,dai,db):
    "tín hiệu chờ trong ống nghe (440 + 480 Hz)"
    t=np.arange(int(dai*SR))/SR;y=(np.sin(2*np.pi*440*t)+np.sin(2*np.pi*480*t))*.5*np.clip(t/.02,0,1)*np.clip((dai-t)/.03,0,1);cong(M,np.stack([y,y*.7],1).astype(np.float32)*10**(db/20),int(g(x)*SR))
with open("am-moc.py",encoding="utf-8") as f:exec(compile(f.read(),"am-moc.py","exec"))
# ---------- nhạc: (tệp, từ, đến, dB rms, đoạn trong tệp, vào, ra) ----------
for f,a,b,db,tu,vao,ra in NHAC:
    a,b=g(a),g(b);m=doc(tim(f));k=int(b-a)+1
    if tu=="manh":
        r=np.sqrt((m[:len(m)//SR*SR]**2).mean(1).reshape(-1,SR).mean(1));q=np.convolve(r,np.ones(k)/k,"valid");up=np.diff(np.concatenate([[0],r]));tu=int(np.argmax(q*.8+np.clip(up[:len(q)],0,1)))
    else:z=np.abs(m).max(1)>.01;tu=tu or int(z.argmax())/SR
    x=m[int(tu*SR):int(tu*SR)+int((b-a)*SR)]
    if len(x)<int((b-a)*SR)-9:print("!! nhạc ngắn",f,round(len(x)/SR,1),"cần",round(b-a,1))
    # chỉ đo độ to ở phần có tiếng, để đoạn dạo nhỏ không bị kéo quá to
    q=(x[:len(x)//4800*4800]**2).mean(1).reshape(-1,4800).mean(1);e=np.sqrt(np.convolve(q,np.ones(5)/5,"same")).repeat(4800);x=x/np.sqrt((x[:len(e)][e>=np.percentile(e,40)]**2).mean());t=np.arange(len(x))/SR
    cong(nk,(x*(10**(db/20)*np.clip(t/vao,0,1)*np.clip((b-a-t)/ra,0,1))[:,None]).astype(np.float32),int(a*SR))
# ---------- thoại ----------
V=np.zeros_like(M);PAN={k:v['pan'] for k,v in kb['V'].items() if v.get('pan')};co=0
for d in P["thoai"]:
    p=f"giong/cau/{d['ma']}.wav"
    if os.path.exists(p):cong(V,doc(p)*np.array(PAN.get(d["ai"],(1,1)),np.float32),int(d["tu"]*SR));co+=1
print("câu có giọng",co,"/",len(P["thoai"]))
# chỗ có lời: hạ nhạc và tiếng động; chưa có giọng thì vẫn hạ theo mốc ước để nghe thử
lk=np.zeros(N,np.float32)
for d in P["thoai"]:lk[max(0,int((d["tu"]-.10)*SR)):int((d["den"]+.12)*SR)]=1
lk=sosfilt(butter(1,4,fs=SR,output="sos"),lk);nk*=(1-.55*np.clip(lk,0,1))[:,None].astype(np.float32);M*=(.85*(1-.45*np.clip(lk,0,1)))[:,None].astype(np.float32)
for a,b,k in IM:   # khoảng im: nhạc và nền về 0
    i,j=int(g(a)*SR),int(g(b)*SR);w=np.ones(N,np.float32);f=int(.10*SR);w[i:j]=k;w[i-f:i]=np.linspace(1,k,f);nk*=w[:,None];M*=w[:,None]**.5
Bg=M+nk;rm=lambda z:20*np.log10(np.sqrt((z**2).mean())+1e-9);x=[]
if co:
    hg=np.zeros(N,np.float32)
    for d in P["thoai"]:   # mỗi câu nổi hơn nền ít nhất 10 dB
        i,j=int(d["tu"]*SR),int(d["den"]*SR);can=min(0,rm(V[i:j])-rm(Bg[i:j])-10)
        if can<0:a,b=max(0,i-int(.12*SR)),min(N,j+int(.35*SR));hg[a:b]=np.minimum(hg[a:b],np.interp(np.arange(a,b),[a,i,j,b],[0,can,can,0]))
    Bg*=(10**(hg/20))[:,None]
    for d in P["thoai"]:i,j=int(d["tu"]*SR),int(d["den"]*SR);x.append((rm(V[i:j])-rm(Bg[i:j]),d["ma"],d["loi"][:26]))
    x.sort();print("thoại hơn nền thấp nhất:",*[f"{a:.1f}dB {b} {c}" for a,b,c in x[:6]],sep="\n  ")
(Bg+V).astype(np.float32).tofile("am/phim.f32");I=["ffmpeg","-hide_banner","-y","-f","f32le","-ac","2","-ar",str(SR),"-i","am/phim.f32"];L="alimiter=limit=0.80:attack=2:release=80:level=0"
def do_(af):
    r=subprocess.run(I+["-af",af+",ebur128","-f","null","-"],capture_output=True,text=True).stderr;return float(r[r.rindex("I:")+2:].split()[0])
muc=-14.5 if co else -20;gg=0
for _ in range(2):gg+=muc-do_(f"volume={gg:.2f}dB,{L}")
subprocess.run(I+["-v","error","-af",f"volume={gg:.2f}dB,{L}","am/phim.wav"],check=True);os.remove("am/phim.f32");print("tăng %.1f dB, dài %.2f s"%(gg,HET))
ghi("am/nhac.json",[[a,round(g(b),2),round(g(c),2)] for a,b,c,*_ in NHAC])
