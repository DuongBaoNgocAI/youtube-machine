# Soát bản đã ghép: soat.py <video.mp4>. Dò khung đen, nháy một khung, đứng hình, hình nhảy giữa cú, đo tiếng. Ghép ảnh chỗ nghi vào to/soat.jpg
from chung import *
import numpy as np
from PIL import Image,ImageDraw
V=os.path.abspath(sys.argv[1]);P=phim();W_,H_=160,90
tt=json.loads(subprocess.run(["ffprobe","-v","error","-show_streams","-show_format","-of","json",V],capture_output=True,text=True,check=True).stdout);v=next(s for s in tt["streams"] if s["codec_type"]=="video");am=next((s for s in tt["streams"] if s["codec_type"]=="audio"),None);dai=float(tt["format"]["duration"])
A=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",V,"-vf",f"scale={W_}:{H_}:flags=area","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True,check=True).stdout,np.uint8).reshape(-1,H_,W_,3);n=len(A)
print(f"{v['width']}x{v['height']} {n} khung, {dai:.2f}s, phim cần {P['het']:.2f}s | tiếng:",f"{am['codec_name']} {am['sample_rate']} Hz" if am else "KHÔNG CÓ");nghi=[]
if abs(n-P["het"]*FPS)>1:print("LỖI số khung lệch so với lịch phim")
R=doc("web/ranh.json",[])
if not R:print("LƯU Ý chưa có web/ranh.json (chạy lệnh do trước), dưới đây coi như không biết chỗ cắt cú")
cat={int(np.ceil(x[0]*FPS-1e-6)) for x in R};C={c+k for c in cat for k in(-1,0,1)}
B=A.astype(np.int16);D=np.zeros(n)
for i in range(1,n):D[i]=np.abs(B[i]-B[i-1]).mean()
def ten(i):
    x=[r for r in R if r[0]<=i/FPS+1e-3];return f"{i/FPS:.2f}s"+(f" cảnh {x[-1][1]} cú {x[-1][2]}" if x else "")
den=[i for i in range(n) if A[i].mean()<6];nh=[];ng=[];lau=[];ch=0
for i in range(1,n):
    if 0<i<n-1 and not {i,i+1}&C:
        g=np.abs(B[i]*2-B[i-1]-B[i+1]).mean()/2;h=np.abs(B[i+1]-B[i-1]).mean()
        if g>2.2 and h<g*.6:nh.append(i)
    ch=ch+1 if D[i]<.02 else 0
    if ch==20:lau.append(i-20)
    if R and 3<=i<n-3 and i not in C and D[i]>6:
        q=[D[j] for j in(i-2,i-1,i+1,i+2) if j not in C]
        if D[i]>2.2*max(max(q,default=0),.5):ng.append(i)
for t,L in(("khung đen",den),("nháy một khung",nh),("hình nhảy giữa cú",ng),("đứng hình trên 0,67 giây",lau)):
    print(f"{t}: {len(L)}",*[ten(i) for i in L[:12]],sep="\n   " if L else " ");nghi+=[(t,i) for i in L[:8]]
if am:
    o=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",V,"-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True,encoding="utf-8",errors="replace").stderr;z=o[o.rindex("Summary:"):];print("độ to",re.search(r"I:\s+(-?[\d.]+|-inf)",z)[1],"LUFS, đỉnh",re.search(r"Peak:\s+(-?[\d.]+|-inf)",z)[1],"dBFS (đích khoảng -14,5)")
if nghi:
    im=Image.new("RGB",(5*324,len(nghi)*184));d=ImageDraw.Draw(im);sel=sorted({min(n-1,max(0,i+k)) for _,i in nghi for k in range(-2,3)});vt={}
    raw=subprocess.run(["ffmpeg","-v","error","-i",V,"-vf","select='"+"+".join(f"eq(n,{i})" for i in sel)+"',scale=320:180","-fps_mode","passthrough","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True,check=True).stdout
    vt={i:Image.frombytes("RGB",(320,180),raw[k*172800:(k+1)*172800]) for k,i in enumerate(sel)}
    for r,(t,i) in enumerate(nghi):
        for k in range(5):im.paste(vt[min(n-1,max(0,i+k-2))],(k*324,r*184))
        d.text((4,r*184+2),f"{t} {i/FPS:.2f}s",fill="yellow",stroke_width=2,stroke_fill="black",font_size=16)
    os.makedirs("to",exist_ok=True);im.save("to/soat.jpg",quality=86);print("MỞ XEM từng hàng:",G+"/to/soat.jpg")
else:print("không có chỗ nghi. Vẫn phải xem bản nháp và nhờ người dùng nghe.")
