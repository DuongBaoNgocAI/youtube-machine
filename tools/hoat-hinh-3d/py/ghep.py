# Ghép khung + am/phim.wav: ghep.py <cao> <ra.mp4>. 1080 ra bản đăng và bản nhẹ dưới 30 MB; cỡ nhỏ chỉ ra bản nháp.
from chung import *
H=sys.argv[1];R=os.path.abspath(sys.argv[2]);K=f"khung/{H}";n=round(phim()["het"]*FPS);x=[i for i in range(n) if not os.path.exists(f"{K}/{i:05d}.jpg") or os.path.getsize(f"{K}/{i:05d}.jpg")<1500]
if x:dung(f"thiếu {len(x)} khung, đầu tiên ở {x[0]/FPS:.2f}s. Chạy lại lệnh xuat.")
if not os.path.exists("am/phim.wav"):dung("chưa có am/phim.wav, chạy lệnh am trước")
os.makedirs(os.path.dirname(R),exist_ok=True);T=n/FPS
vf="scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p";mau=["-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-color_range","tv"]
vao=["-framerate",FPS,"-i",K+"/%05d.jpg","-i","am/phim.wav","-map","0:v","-map","1:a","-vf",vf,"-c:v","libx264","-g",FPS*2,*mau,"-ar","48000","-t",f"{T:.5f}","-movflags","+faststart"]
if int(H)>=1080:ffmpeg(*vao,"-preset","medium","-crf","16","-maxrate","24M","-bufsize","48M","-c:a","aac","-b:a","320k",R);D=[R]
else:ffmpeg(*vao,"-preset","fast","-crf","24","-c:a","aac","-b:a","160k",R);D=[R]
if os.path.getsize(D[0])>29e6:
    nhe=R[:-4]+"-ban-nhe.mp4";k=min(3400,int(28e6*8/T/1000)-128);ffmpeg("-i",R,"-vf","scale=-2:'min(720,ih)'","-c:v","libx264","-preset","medium","-b:v",f"{k}k","-maxrate",f"{int(k*1.3)}k","-bufsize",f"{k*2}k","-c:a","aac","-b:a","128k","-movflags","+faststart",nhe);D.append(nhe)
for r in D:print(r,f"{os.path.getsize(r)/1e6:.1f} MB")
