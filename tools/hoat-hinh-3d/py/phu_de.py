# Phụ đề từ web/phim.json: phu_de.py <ra.srt>. Mỗi mẩu tối đa 42 ký tự, tách gần giữa, ưu tiên dấu phẩy.
from chung import *
P=phim();R=[]
n=lambda q:len(" ".join(x[0] for x in q))
def tach(q):
    if n(q)<=42 or len(q)<2:return [q]
    k=min(range(1,len(q)),key=lambda j:abs(n(q[:j])-n(q[j:]))-(14 if q[j-1][0][-1] in ",;:" else 0));return tach(q[:k])+tach(q[k:])
for c in P["thoai"]:
    W=c["chu"];L=c["loi"].split()
    if len(L)==len(W):W=[[l,a,b] for l,(_,a,b) in zip(L,W)]
    cau=[[]]
    for w in W:
        cau[-1].append(w)
        if w[0][-1] in ".?!":cau.append([])
    for s in cau:
        for q in (tach(s) if s else []):R.append([q[0][1],q[-1][2]," ".join(x[0] for x in q)])
# câu cụt dưới 0,7 giây dính vào câu sau nếu cùng lượt và vừa một mẩu
i=0
while i<len(R)-1:
    a,b=R[i],R[i+1]
    if b[0]-a[0]<.75 and b[0]-a[1]<.5 and len(a[2])+len(b[2])<42:R[i:i+2]=[[a[0],b[1],a[2]+" "+b[2]]]
    else:i+=1
for i,r in enumerate(R):r[0]=max(0,r[0]-.04)
for i,r in enumerate(R):r[1]=min(max(r[1]+.25,r[0]+.8),R[i+1][0]-.02 if i+1<len(R) else P["het"])
f=lambda t:"%02d:%02d:%02d,%03d"%(t//3600,t//60%60,t%60,min(999,round(t%1*1000)))
ra=sys.argv[1] if len(sys.argv)>1 else "ra/phim.srt";os.makedirs(os.path.dirname(os.path.abspath(ra)),exist_ok=True)
with open(ra,"w",encoding="utf-8") as F:F.write("\n".join(f"{i+1}\n{f(a)} --> {f(b)}\n{x}\n" for i,(a,b,x) in enumerate(R)))
print(len(R),"mẩu | dài nhất",max(len(r[2]) for r in R),"| chồng",sum(a[1]>b[0] for a,b in zip(R,R[1:])),"| ngắn nhất %.2f"%min(r[1]-r[0] for r in R))
