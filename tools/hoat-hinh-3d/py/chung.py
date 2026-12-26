# Dùng chung: đường dẫn dự án, đọc kich-ban.py và chinh.json, đếm số tiến trình vẽ đang chạy
import os,sys,json,re,subprocess,time,unicodedata
CC=os.path.abspath(os.path.join(os.path.dirname(__file__),".."));REPO=os.path.abspath(CC+"/../..");G=os.path.abspath(os.environ["HH"]);os.chdir(G)
FPS=30;NHIP=60   # FPS hình; NHIP số mẫu khẩu hình mỗi giây
def dung(s):sys.exit("DỪNG: "+s)
def doc(p,mac=None):
    if not os.path.exists(p):return mac
    with open(p,encoding="utf-8") as f:return json.load(f)
def ghi(p,o):
    os.makedirs(os.path.dirname(os.path.abspath(p)),exist_ok=True)
    with open(p,"w",encoding="utf-8") as f:json.dump(o,f,ensure_ascii=False)
def kich_ban():
    "kich-ban.py khai VAI, NGON_NGU, DOC_SO rồi gọi canh(mã, tên, bối cảnh, mục đích, [cú], trạng thái cuối)"
    C=[];ns={"__file__":G+"/kich-ban.py","__name__":"kich_ban","canh":lambda ma,ten,bc,muc,cu,cuoi="":C.append(dict(ma=str(ma),ten=ten,bc=bc,muc=muc,cu=cu,cuoi=cuoi))}
    with open("kich-ban.py",encoding="utf-8") as f:exec(compile(f.read(),"kich-ban.py","exec"),ns)
    V=ns.get("VAI") or dung("kich-ban.py thiếu VAI");thay=set()
    for c in C:
        for q in c["cu"]:
            if not re.match(r"^[a-z]+\d+[a-z]?$",q[0]):dung(f"mã {q[0]} phải dạng chữ thường + số, ví dụ a3")
            if q[0] in thay:dung(f"mã {q[0]} bị trùng")
            thay.add(q[0])
            if q[1]!="*" and q[1] not in V:dung(f"câu {q[0]}: vai {q[1]} chưa có trong VAI")
    return dict(C=C,V=V,nn=ns.get("NGON_NGU","en"),so=ns.get("DOC_SO",{}))
def thoai(kb):return [dict(ma=q[0],canh=c["ma"],ai=q[1],loi=q[2],nghi=q[3],the=q[4],dien=q[5]) for c in kb["C"] for q in c["cu"] if q[1]!="*"]
CHINH=doc("chinh.json",{})
def tr(s):   # bỏ dấu, chỉ giữ chữ và số, để so lời với tiếng nghe được
    s=unicodedata.normalize("NFD",s.lower().replace("đ","d"));return re.sub("[^a-z0-9]","",s)
def dang_ve():
    if os.name=="nt":o=subprocess.run(["powershell","-NoProfile","-Command","@(Get-CimInstance Win32_Process -Filter \"name='node.exe'\" | ? {$_.CommandLine -like '*dung.mjs*'}).Count"],capture_output=True,text=True).stdout
    else:o=subprocess.run(["pgrep","-fc","dung.mjs"],capture_output=True,text=True).stdout
    return int(o.strip() or 0)
def cho_khe(toida=2,gio=3600):
    "máy chỉ chạy tối đa 2 tiến trình vẽ, tính cả phim khác. Không dừng tiến trình nào."
    t=time.time();bao=False
    while True:
        n=2-dang_ve()
        if n>0:return min(n,toida)
        if time.time()-t>gio:dung("chờ quá lâu, máy đang có 2 tiến trình vẽ khác")
        if not bao:print("đang đủ 2 tiến trình vẽ, chờ...",flush=True);bao=True
        time.sleep(5)
def ve(ra,cao,moc,canh,*tu_den,**mt):
    return subprocess.Popen(["node",CC+"/dung.mjs",G,ra,str(cao),str(moc),canh,*map(str,tu_den)],env={**os.environ,**mt},stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,encoding="utf-8",errors="replace")
def phim():return doc("web/phim.json") or dung("chưa có web/phim.json, chạy lệnh lich trước")
def ffmpeg(*a,**k):return subprocess.run(["ffmpeg","-hide_banner","-v","error","-y",*map(str,a)],check=True,**k)
