# giong/ca/*.mp3 + moc.json -> giong/cau/<mã>.wav + giong/cau.json (thời lượng, mốc từng từ, khẩu hình). Rồi chạy lich.
from chung import *
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from giong import N,D,kb
SR=48000;FPS=NHIP;do=doc("giong/ca/moc.json",{});CH=CHINH;SO={tr(k):tr(v) for k,v in kb["so"].items()}
def doanchu(w):
    R=[];w=re.sub(r"e$","",w) if kb["nn"]=="en" and len(w)>3 else w
    for m in re.findall(r"oo|ou|ow|ee|ea|ai|ch|sh|th|qu|[a-z]",w):
        R.append({"oo":(.4,.5,2),"ou":(.75,.7,2),"ow":(.7,.65,2),"o":(.75,.68,1.8),"u":(.6,.75,1.5),"w":(.25,.5,1),"qu":(.3,.5,1),"r":(.35,.7,.9),"a":(1,.95,1.8),"ee":(.45,1.15,2),"ea":(.5,1.12,2),"ai":(.7,1.08,2),"e":(.6,1.05,1.6),"i":(.5,1.08,1.5),"y":(.4,1.08,1.2),"m":(0,.85,1),"b":(0,.85,.9),"p":(0,.8,.9),"f":(.10,.9,1),"v":(.10,.9,.9),"ch":(.3,.65,1.1),"sh":(.3,.65,1.1),"th":(.28,.95,1)}.get(m,(.28,.98,.8)))
    return R
sh=lambda p:np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-af","highpass=70","-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout,np.float32).copy()
os.makedirs("giong/cau",exist_ok=True)
def khopTu(L,W,dai):
    "gán mốc nghe được cho từng từ của kịch bản (so chuỗi chữ cái, từ thiếu thì nội suy)"
    import difflib
    a="".join(tr(w) for w in L);b="";tb=[]
    for t,x,y in W:
        t=tr(t);t=SO.get(t,t);b+=t;tb+=[(x+(y-x)*i/len(t),x+(y-x)*(i+1)/len(t)) for i in range(len(t))]
    M=[None]*len(a)
    for i,j,n in difflib.SequenceMatcher(None,a,b,autojunk=False).get_matching_blocks():
        for k in range(n):M[i+k]=tb[j+k]
    R=[];p=0
    for w in L:
        n=len(tr(w));v=[m for m in M[p:p+n] if m];R.append([w,v[0][0],v[-1][1]] if v else [w,None,None]);p+=n
    co=[i for i,r in enumerate(R) if r[1] is not None]
    for i,r in enumerate(R):
        if r[1] is None:
            t=max([j for j in co if j<i],default=None);s=min([j for j in co if j>i],default=None);x=R[t][2] if t is not None else 0;y=R[s][1] if s is not None else dai;n=(s if s is not None else len(R))-(t if t is not None else -1)-1;k=i-(t if t is not None else -1)-1;r[1:]=[x+(y-x)*k/n,x+(y-x)*(k+1)/n];r.append("nội suy")
    return [r[:3] for r in R],sum(len(r)>3 for r in R)
def lam(g):
    q=do[g[0]];a=sh(f"giong/ca/{g[0]}.mp3");e=np.sqrt(np.convolve(a*a,np.ones(960)/960,"same"));ng=e.max()*.035;out={};bao=[]
    L=sum((D[m]["loi"].split() for m in g),[]);W,sot=khopTu(L,q["tu"],q["dai"]);cat=[max(0,q["dau"]-.04)];n=0
    if sot:bao.append(f"{g} {sot} từ nội suy")
    for m in g[:-1]:
        n+=len(D[m]["loi"].split());x=(W[n-1][2]+W[n][1])/2
        if 'cat' in CH.get(m,{}):cat.append(CH[m]['cat']);continue
        lo,hi=int(max(cat[-1]+.15,x-.6)*SR),int(min(q["cuoi"],x+.6)*SR);b=(0,0);c=0
        for z,v in enumerate(e[lo:hi]<ng):
            c=c+1 if v else 0
            if c>b[0]:b=(c,z)
        cat.append((lo+b[1]-b[0]/2)/SR if b[0]>1500 else x)
        if b[0]<=1500:bao.append(f"!! không thấy khoảng lặng sau {m} ({x:.2f}s)")
    cat.append(min(len(a)/SR,q["cuoi"]+.14));n=0
    for m,x0,x1 in zip(g,cat,cat[1:]):
        l=D[m]["loi"].split();w=W[n:n+len(l)];n+=len(l);z=a[int(x0*SR):int(x1*SR)];v=np.where(e[int(x0*SR):int(x1*SR)]>ng)[0];d,c=max(0,v[0]-900),min(len(z),v[-1]+3500);z=z[d:c].copy();off=x0+d/SR;tt=CH.get(m,{}).get("tt",1)
        if tt!=1:z=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-f","f32le","-ac","1","-ar",str(SR),"-i","-","-af",f"atempo={tt}","-f","f32le","-"],input=z.tobytes(),capture_output=True).stdout,np.float32).copy()
        dai=len(z)/SR;z[:300]*=np.linspace(0,1,300);z[-2400:]*=np.linspace(1,0,2400);w=[[s,max(0,(x-off)/tt),min(dai,max(.04,(y-off)/tt))] for s,x,y in w]
        nghe="".join(SO.get(tr(t),tr(t)) for t,x,y in q["tu"] if x0-.08<=(x+y)/2<=x1+.08)
        if nghe!=tr(D[m]["loi"]):bao.append(f"? {m} {D[m]['ai']} | {D[m]['loi']} | nghe: "+" ".join(t for t,x,y in q["tu"] if x0-.08<=(x+y)/2<=x1+.08))
        vv=np.sqrt(np.convolve(z*z,np.ones(960)/960,"same"));z=z*10**(-19/20)*10**(CH.get(m,{}).get("db",0)/20)/np.sqrt((z[vv>vv.max()*.12]**2).mean());E=np.sqrt(np.convolve(z*z,np.ones(1440)/1440,"same"));E/=np.percentile(E,97);K=[]
        for f in range(int(dai*FPS)+1):
            u=f/FPS+.03;mo,rg=0,.9
            for s,a0,b0 in w:
                if a0-.02<=u<=b0+.06:
                    P=doanchu(re.sub("[^a-z]","",tr(s)) or "ten");S=sum(p[2] for p in P);y=(u-a0)/max(.05,b0-a0)*S;cc=0
                    for k,r,l_ in P:
                        cc+=l_;mo,rg=k,r
                        if y<cc:break
                    break
            h=min(1,float(E[min(len(E)-1,int(max(0,u-.01)*SR))])*1.35);K.append([mo*h**.6 if h>.10 else 0,rg])
        K=np.array(K);kk=np.array([.2,.6,.2]);K=np.stack([np.convolve(np.pad(K[:,j],1,"edge"),kk,"valid") for j in(0,1)],1)
        af="alimiter=limit=0.75:level=0"+("" if kb["V"][D[m]["ai"]].get("ngoai_canh") else ",aecho=1:0.9:19|37|61:0.13|0.09|0.05")
        subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ac","1","-ar",str(SR),"-i","-","-af",af,"-ac","2",f"giong/cau/{m}.wav"],input=z.astype(np.float32).tobytes(),check=True)
        out[m]=dict(loi=D[m]["loi"],dai=round(dai-.06,3),chu=[[s,round(x,3),round(y,3)] for s,x,y in w],mieng=[round(float(v),2) for v in K[:,0]],rong=[round(float(v),2) for v in K[:,1]])
    return out,bao
if __name__=="__main__":
    R={};V=[g for g in N if g[0] in do]
    with ThreadPoolExecutor(6) as ex:
        for o,b in ex.map(lam,V):R.update(o);[print(x) for x in b]
    ghi("giong/cau.json",R);print(len(R),"/",len(D),"câu | tiếng nói",round(sum(v["dai"] for v in R.values()),1),"giây")
