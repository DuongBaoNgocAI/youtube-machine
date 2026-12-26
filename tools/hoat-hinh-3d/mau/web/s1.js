import {phim,T,V,MT,gi,hinh,matT,em,cl,sin,cos,PI,abs,mix,rung} from './phim.js'
import * as B from './boi-canh-2.js'
import * as D from './dao-cu-2.js'
export async function tao(W,H,ss){
 const K=await phim(W,H,ss,{h:B.hanhLang()},'1'),{g,tu,D:X}=K
 const S=K.vai('S'),A=K.vai('B'),q=[0,1,2,3].map(i=>K.hs(i+2)),dt=D.dtB(K)
 const nen={phong:'h',mo:.004,sang:[0,1,-1]}
 const a2=tu('a2'),a3=tu('a3'),a4=tu('a4'),a5=tu('a5'),reo=a4+.25
 // một hàm diễn cho cả cảnh: mọi cú đều gọi hàm này nên vị trí và dáng luôn nối tiếp
 const lop=t=>{
  X(S,{x:-.45,z:-1.2,ry:.85,T:'tui',P:'tui',hT:'nam',hP:'nam',nhin:gi(t,[[0,[-1.6,2.1,1.5]],[a2+.35,[.55,2.15,-.6]],[a3-.1,[.2,1.2,.6]],[a3+.7,[.55,2.15,-.6]]],.3),mat:matT(t,[[0,'nua'],[a2+.3,'binh'],[a3,'lanh'],[a5,'nua',.3]])})
  const len=em(t,reo+.15,reo+.60),tai=em(t,a5-.35,a5+.02)
  X(A,{x:.60,z:-.55,ry:-2.25,nga:.06*(1-len),T:gi(t,[[0,'nghi'],[a2-.1,'hong'],[a3+.5,'nghi']],.35),P:[['dan','chiu',len*.55],[[-.34,1.93,.16],[-.9,-.5,-.2],[.12,1,.05]],tai],hP:'cam',
   nhin:gi(t,[[0,[-.45,2.0,-1.2]],[reo+.2,[.3,1.5,-.9]],[reo+.85,[-.45,2.0,-1.2]]],.22),mat:matT(t,[[0,'khinh'],[reo+.2,'ngo'],[reo+.85,'soc'],[a5,'hoang']])})
  K.cam_(A,'P',dt,{z:'n',o:[.10,-.05,.03]})
  dt.man.ve(t>reo?'reo':'tat',(x,w,h)=>{x.fillStyle=t>reo?'#dff3ff':'#22202e';x.fillRect(0,0,w,h);if(t>reo){D.giua(x,'MOM',w/2,h*.4,w*.32);x.fillStyle='#35a86a';x.beginPath();x.arc(w/2,h*.75,w*.17,0,7);x.fill()}})
  q.forEach((n,i)=>X(n,{x:i%2?2.2:-2.2,z:-4-i*1.3,ry:i%2?-1.2:1.2,T:'nghi',P:i%2?'hong':'nghi',nhin:t>a2+.4?[0,1.9,-1]:[i%2?-1:1,2,-4],mat:MT.binh}))
  return nen}
 K.cu(0,lop,K.F(S,1.7,.15,{f:30,y:.10,day:.10}))
 K.cu('a1:ten-.05',lop,K.M([.4,2.3,3.4],[0,1.65,-1.2],40,[.3,2.2,2.9]))
 K.cu('a2-.08',lop,K.O(S,A,{f:34,x:1.15,d:1.35,lx:.12}))
 K.cu('a3-.10',lop,K.F(S,1.45,-.2,{f:30,y:.08}))
 K.cu('a4+.12',lop,K.F(A,2.0,.30,{f:34,y:.30,h:.05}))
 K.cu('a4+.95',lop,K.H(S,A,2.7,.1,{f:36}))
 K.cu('a5-.12',lop,K.F(A,1.55,.35,{f:31,y:.06,x:-.10,day:.12}))
 return K.xong()}
