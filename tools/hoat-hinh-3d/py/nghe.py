# Whisper nghe lại. nghe.py ca: lấy mốc từng từ cho giong/ca/*.mp3 -> giong/ca/moc.json. nghe.py tron [từ] [đến]: so bản trộn với lời.
# Model: YTM_WHISPER (medium). Chỉ dùng model đã có trên máy; thêm --tai để cho phép tải.
from chung import *
import glob,site,numpy as np
for r in site.getsitepackages()+[site.getusersitepackages()]:
    for d in glob.glob(r+"/nvidia/*/bin"):
        if hasattr(os,"add_dll_directory"):os.add_dll_directory(d)
        os.environ["PATH"]=d+os.pathsep+os.environ["PATH"]
try:from faster_whisper import WhisperModel
except ImportError:dung("thiếu faster-whisper: pip install faster-whisper")
kb=kich_ban();ten=os.environ.get("YTM_WHISPER","medium");m=None;loi=""
pcm=lambda p:np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True,check=True).stdout,np.float32)
for tb,kieu in(("cuda","int8_float16"),("cpu","int8")):
    try:m=WhisperModel(ten,device=tb,compute_type=kieu,local_files_only="--tai" not in sys.argv);list(m.transcribe(np.zeros(16000,np.float32),language=kb["nn"])[0]);print("Whisper",ten,tb);break
    except Exception as e:m=None;loi=str(e)
if not m:dung(f"không mở được Whisper {ten}: {loi[:300]}\nChưa có model trên máy thì hỏi người dùng rồi chạy lại với --tai (medium khoảng 1,5 GB).")
A=[x for x in sys.argv[1:] if x!="--tai"]
if A[0]=="ca":
    R=doc("giong/ca/moc.json",{})
    for p in sorted(glob.glob("giong/ca/*.mp3")):
        n=os.path.basename(p)[:-4];s=os.path.getmtime(p)
        if n in R and R[n].get("s")==s:continue
        a=pcm(p);e=np.sqrt(np.convolve(a*a,np.ones(320)/320,"same"));k=np.where(e>e.max()*.04)[0]
        with open(p[:-4]+".txt",encoding="utf-8") as f:t=re.sub(r"\[[^\]]*\]\s*","",f.read())
        q,_=m.transcribe(a,word_timestamps=True,language=kb["nn"],beam_size=5,initial_prompt=t)
        R[n]=dict(s=s,dau=round(k[0]/16000,3),cuoi=round(k[-1]/16000,3),dai=len(a)/16000,tu=[(x.word.strip(),round(float(x.start),2),round(float(x.end),2)) for z in q for x in z.words]);print(n,"|"," ".join(x[0] for x in R[n]["tu"]),flush=True)
    ghi("giong/ca/moc.json",R)
else:
    from difflib import SequenceMatcher as SM
    a=pcm("am/phim.wav");L=phim()["thoai"];Gr=[];tu=float(A[1]) if len(A)>1 else 0;den=float(A[2]) if len(A)>2 else 1e9;D=T=0
    for x in L:
        if Gr and x["den"]-Gr[-1][0]["tu"]<26 and x["tu"]-Gr[-1][-1]["den"]<2.5:Gr[-1].append(x)
        else:Gr.append([x])
    w=lambda s:[tr(z) for z in s.split() if tr(z)]
    for g in [g for g in Gr if tu<=g[0]["tu"]<den]:
        s,_=m.transcribe(a[max(0,int((g[0]["tu"]-.25)*16000)):int((g[-1]["den"]+.3)*16000)],language=kb["nn"],beam_size=5,condition_on_previous_text=False,temperature=0)
        n=w(" ".join(q.text for q in s));l=w(" ".join(x["loi"] for x in g));q=SM(None,l,n,False);D+=sum(b.size for b in q.get_matching_blocks());T+=len(l)
        for o,i,j,u,v in q.get_opcodes():
            if o!="equal" and j>i:print(f'{g[0]["tu"]:.0f}s {g[0]["ma"]} lời:'," ".join(l[i:j]),"| nghe:"," ".join(n[u:v]))
    print("khớp",D,"/",T,f"{100*D/max(T,1):.1f}%")
