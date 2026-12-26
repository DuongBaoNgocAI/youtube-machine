import {phim,T,V,MT,gi,matT,em,sin,PI} from './phim.js'
import * as B from './boi-canh-2.js'
export async function tao(W,H,ss){
 const K=await phim(W,H,ss,{l:B.lop},'2'),{g,tu,D:X}=K
 const S=K.vai('S'),C=K.vai('T'),h=[0,1,2,3].map(i=>K.hs(i+1)),ban=K.banLop(),bt=K.chi()
 const cho=[[-2.5,-3.0],[1.5,-3.0],[-2.4,-5.0],[1.6,-5.0]],AX=-.5,AZ=-3.82,nen={phong:'l',mo:.004,sang:[-.3,1.3,-3.2]}
 const b2=tu('b2'),b3=tu('b3'),b4=tu('b4')
 const lop=t=>{
  ban.forEach(b=>b.visible=true)
  h.forEach((n,i)=>X(n,{x:cho[i][0],z:cho[i][1]-.72,ngoi:.58,T:'dan',P:'dan',nhin:t>b2+.3?[AX,2,AZ]:[cho[i][0],1.2,cho[i][1]+.5],mat:t>b2+.3?MT.ngo:MT.binh}))
  X(S,{x:AX,z:AZ,ngoi:.58,T:'dan',P:'dan',nga:.12*(1-em(t,b2-.3,b2)),nhin:gi(t,[[0,[AX,1.2,-2.6]],[b2-.2,[.9,2.2,-2.2]],[b4+.35,[-.1,1.95,0]]],.28),mat:matT(t,[[0,'binh'],[b2-.1,'lanh'],[b3+.6,'ngo'],[b4+.2,'soc'],[b4+.8,'gia']])})
  const quay=em(t,b2+.25,b2+.75)
  X(C,{x:.95,z:-1.75,ry:.5-2.75*quay,T:gi(t,[[0,'nghi'],[b3-.2,'hong']],.35),P:gi(t,[[0,'nguc'],[b3-.1,'mo'],[b4,'hong']],.35),nhin:t<b2+.3?[2,2,1]:[AX,1.9,AZ],mat:matT(t,[[0,'binh'],[b2+.4,'ngo'],[b4,'lanh']])})
  return nen}
 K.cu(0,lop,K.M([1.5,2.6,.6],[-.3,1.45,-3.5],44,[1.3,2.5,.2]))
 K.cu('b2-.10',lop,K.F(S,1.5,.2,{f:31,y:.08,ry:0}))
 K.cu('b2$+.10',lop,K.F(C,1.7,.15,{f:32,y:.12,ry:-2.0}))
 K.cu('b4-.05',lop,K.F(S,1.35,.0,{f:30,y:.06,ry:.2,day:.16}),{giu:[]})
 return K.xong()}
