# Tạo giọng nhiều vai: giong.py [xem | mã,mã]. CỔNG TIỀN: chỉ tạo khi có giong/tran.txt (số tối đa, ghi SAU KHI người dùng đồng ý).
from chung import *
import threading
from concurrent.futures import ThreadPoolExecutor
API=REPO+"/.claude/skills/yt-07b-voice-srt/scripts/giong_api.mjs";kb=kich_ban();TH=thoai(kb);D={x["ma"]:x for x in TH}
# gom câu cùng người, cùng cảnh cho giọng liền; câu có thẻ cảm xúc đứng riêng
N=[];mo={}
for x in TH:
    k=(x["canh"],x["ai"]);g=mo.get(k)
    if x["the"]:N.append([x["ma"]]);mo.pop(k,None);continue
    if g and len(g)<5 and sum(len(D[m]["loi"]) for m in g)+len(x["loi"])<420:g.append(x["ma"])
    else:g=[x["ma"]];N.append(g);mo[k]=g
loi=lambda g:"\n".join(D[m]["the"]+D[m]["loi"] for m in g);NK="giong/ca/nhat-ky.jsonl"
def dem():
    if not os.path.exists(NK):return 0
    with open(NK,encoding="utf-8") as f:return sum((json.loads(l).get("tin_dung") or 0) for l in f if l.strip())
if __name__=="__main__":
    a=sys.argv[1] if len(sys.argv)>1 else "";os.makedirs("giong/ca",exist_ok=True)
    con=[g for g in N if not os.path.exists(f"giong/ca/{g[0]}.mp3")]
    if a and a!="xem":con=[g for g in con if g[0] in a.split(",")]
    can=sum(len(loi(g)) for g in con);print(len(N),"nhóm |",len(con),"file cần tạo | đã dùng",dem(),"| sắp dùng khoảng",can,"ký tự")
    if a=="xem":
        for g in N:print(" ",D[g[0]]["ai"],g,len(loi(g)))
        sys.exit()
    if not con:sys.exit()
    if not os.path.exists("giong/tran.txt"):dung("chưa có giong/tran.txt. Báo số ký tự cho người dùng, họ đồng ý rồi mới ghi số tối đa vào đó.")
    thieu=sorted({D[g[0]]["ai"] for g in con if not kb["V"][D[g[0]]["ai"]].get("giong")})
    if thieu:dung("chưa chọn giọng cho vai "+", ".join(thieu))
    with open("giong/tran.txt",encoding="utf-8") as f:TRAN=int(f.read().split()[0])
    giu=[dem()];kh=threading.Lock()
    def lam(g):
        with kh:
            if giu[0]+len(loi(g))>TRAN:return g[0],"DỪNG: vượt trần"
            giu[0]+=len(loi(g))
        r=f"giong/ca/{g[0]}";v=kb["V"][D[g[0]]["ai"]]
        with open(r+".txt","w",encoding="utf-8") as f:f.write(loi(g))
        p=subprocess.run(["node",API,"tao",G+"/"+r+".txt","--giong",v["giong"],"--out",G+"/"+r+".mp3","--ngon-ngu",kb["nn"],"--on-dinh",str(v.get("on_dinh",.5))],capture_output=True,text=True,encoding="utf-8",cwd=REPO);return g[0],(p.stdout+p.stderr).strip()[-200:]
    with ThreadPoolExecutor(3) as e:
        for x in e.map(lam,con):print(*x,flush=True)
    print("đã dùng tổng",dem(),"/ trần",TRAN)
