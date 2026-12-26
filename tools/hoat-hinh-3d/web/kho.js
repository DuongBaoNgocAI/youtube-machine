// Tờ kho: bối cảnh, vai, hình tay, dáng tay, nét mặt, đạo cụ. Lệnh: hoat-hinh.mjs kho
import {phim,MT,VAI_MA,V} from './phim.js'
import * as B from './boi-canh-2.js'
import * as B1 from './boi-canh.js'
import * as D from './dao-cu-2.js'
import * as D1 from './dao-cu.js'
const NEN={lop:B.lop,hanhLang:B.hanhLang(),'hanhLang({dem:1})':B.hanhLang({dem:1}),'nha()':B.nha(),'nha(true)':B.nha(true),nhaTheThao:B1.nhaTheThao(),'troi()':B1.troi(),'phongCau()':B.phongCau(),'phongCau(true)':B.phongCau(true),hoiCho:B.hoiCho,tiemGiay:B.tiemGiay,vanPhong:B.vanPhong,congTruong:B.congTruong,duong:B.duong,'vienPhi()':B.vienPhi(),canTin:B.canTin,'nenPhang()':B.nenPhang()}
const TAYH=['mo','tha','nam','chi','cam','day','but','kep']
export async function tao(W,H,ss){
 const nhom=new URL(import.meta.url).searchParams.get('n'),PH=await(await fetch('phim.json')).json()
 const K=await phim(W,H,ss,nhom==='nen'?NEN:{p:B.nenPhang('#d9cfb8','#a89c84')},PH.cu[0].canh),C=[],dat=(n,x,o)=>K.D(n,{x,z:0,...o})
 if(nhom==='nen'){const n=K.vai(VAI_MA[0]);for(const k in NEN)C.push([k,()=>{dat(n,0,{mat:MT.binh});K.may([.5,2.2,3.7],[0,1.6,-2],54);return{phong:k,sang:[0,1,0]}}])}
 else if(nhom==='vai'){for(const k of VAI_MA){const n=K.vai(k);for(const r of[0,.9])C.push(['vai '+k,()=>{dat(n,0,{ry:r,mat:MT.binh});K.may([0,1.75,6.4],[0,1.45,0],30);return{phong:'p',sang:[0,1,0]}}])}}
 else if(nhom==='tay'){const n=K.vai(VAI_MA[0]);for(const h of TAYH)C.push(['tay '+h,()=>{dat(n,0,{P:'chiu',T:'nghi',hP:h});K.may([-.9,1.9,1.7],[-.17,1.62,.55],22);return{phong:'p',sang:[0,1,0]}}])
  for(const d of Object.keys(K.TAY))C.push(['dang '+d,()=>{dat(n,0,{P:d,T:'nghi'});K.may([-.5,1.9,5],[0,1.55,0],30);return{phong:'p',sang:[0,1,0]}}])}
 else if(nhom==='mat'){const n=K.vai(VAI_MA[0]);for(const m in MT)C.push(['mat '+m,()=>{dat(n,0,{mat:MT[m],trung:1});K.F(n,1.75,.15,{f:28,y:.04})(0,1,0);return{phong:'p',sang:[0,1,0]}}])}
 else{const L={banAn:[1,2.6],gheGo:[1,2.6],dia:[0,.7],nia:[0,.6],sua:[0,.7],banhMi:[0,.8],nganTu:[1,5],hopGiay:[0,1.7],dtB:[0,.6],xu:[0,.25],butSap:[0,.4],khay:[0,1.1],bongBay:[1,3.4],kinhRam:[0,.6],xeHoi:[1,9],denGT:[0,2.6],giayVo:[0,.5],xo:[0,1.3],cayLau:[1,3.4],dienThoaiBan:[0,.9],lonTien:[0,.9],mic:[0,.6]}
  const L1={khan:[1,5],tuLanh:[1,6],dienThoai:[0,.8],daTroi:[0,6],chim:[0,1.6],bangDen:[1,5.5],dan:[1,4.5]}
  for(const[M,Q]of[[D,L],[D1,L1]])for(const k in Q){const g=M[k](K),[san,d]=Q[k];C.push([k,()=>{K.hien(g);if(k==='nganTu')g.rotation.y=.9;K.may([d*.45,(san?1.1:0)+d*.38,d*.85],[0,san?1:0,0],30);return{phong:'p',sang:[0,san?1:0,0],bongSan:san?undefined:0}}])}
  for(const[k,f]of Object.entries({tao:D1.tao,sap:D1.sap,xeCH:D1.xeCH,cho:D1.cho,keHoc:D1.keHoc,bongN:D1.bongN})){const g=K.nhom();f(g);const d={cho:2.6,keHoc:1.7,xeCH:1.7}[k]||.8;C.push([k,()=>{K.hien(g);K.may([d*.45,d*.38,d*.85],[0,.05,0],30);return{phong:'p',sang:[0,0,0],bongSan:0}}])}}
 return{canvas:K.canvas,S2:C.map(([ten],i)=>({ten,t0:i,t1:i+1})),ve(t){const i=Math.min(C.length-1,Math.floor(t));K.t=t;K.u=.5;K.uu=0;K.an();const o=C[i][1]();K.b.ve({t,mo:0,...o})}}}
