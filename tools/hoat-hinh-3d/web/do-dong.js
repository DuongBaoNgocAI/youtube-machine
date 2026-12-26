// Đo khớp từng khung, không vẽ hình. KIEU="do-dong.js?c=5" hoặc "?h=1" (hook) node cong-cu/dung.mjs <ra> 90 30 [từ] [đến] -> tệp 9999.jpg chứa JSON
import * as T from 'three'
const V=(...a)=>new T.Vector3(...a),DEG=180/Math.PI
export async function tao(W,H,ss){globalThis.KHONG_VE=1;const P=new URL(import.meta.url).searchParams,moc=(await(await fetch('viec')).json()).moc,hook=P.get('h');let K,p,cam
 if(P.get('f')){p=await(await import('./'+P.get('f'))).tao(W,H,ss);K=p.K||p;cam=K.cam}else if(hook){p=await(await import('./hook.js')).tao(W,H,ss)}else{K=await(await import('./c'+P.get('c')+'.js')).tao(W,H,ss);cam=K.cam;p={ve:K.ve}}
 const O=[],q=new T.Quaternion(),r4=(x)=>Math.round(x*1e4)/1e4,v3=v=>[r4(v.x),r4(v.y),r4(v.z)]
 const hien=o=>{while(o){if(!o.visible)return false;o=o.parent}return true}
 const huong=b=>b.userData.huong.clone().normalize().applyQuaternion(b.getWorldQuaternion(q)),cho=b=>b.getWorldPosition(V())
 const tam=n=>V(0,2.285,-.02).sub(n.goc).sub(V(0,1.5,0));let i=0;const ve=t=>{p.ve(t);const D=[];DS_NV.forEach((n,id)=>{if(!hien(n.nv)||P.get('b')&&n.ai==='-')return;n.nv.updateMatrixWorld(true);const s=n.nv.scale.x,x={id,k:n.kieu,s,g:v3(n.nv.position),ry:r4(n.nv.rotation.y),dau:v3(n.dau.localToWorld(tam(n))),ng:v3(cho(n.X.nguc))}
  for(const c of['T','P']){const a=n.X['tay_'+c],b=n.X['cang_'+c],h=n.X['ban_'+c],A=cho(a),B=cho(b),C=cho(h),hh=huong(h),hc=huong(b),M=C.clone().addScaledVector(hh,.09*s);const e=n.X.nguc.worldToLocal(B.clone()),m=n.X.nguc.worldToLocal(M.clone()),dd=n.dau.worldToLocal(M.clone()).sub(tam(n));
   // xoắn cổ tay quanh trục cẳng tay
   const l=h.quaternion,ax=h.userData.huong.clone().normalize(),tw=2*Math.atan2(l.x*ax.x+l.y*ax.y+l.z*ax.z,l.w)*DEG;let sc=null;if(cam){const z=M.clone().project(cam);sc=[r4(z.x),r4(z.y),z.z<1&&cam.worldToLocal(M.clone()).z<0?1:0]}
   x[c]={co:r4(hh.angleTo(hc)*DEG),xo:r4(((tw+540)%360)-180),kh:r4(B.clone().sub(A).angleTo(C.clone().sub(B))*DEG),e:v3(e),m:v3(m),d:v3(dd),w:v3(M),sc};x['c'+c]=v3(cho(n.X['chan_'+c]))}
  D.push(x)});O.push({t:r4(t),so:K?.cuNay?K.cuNay.i+1:K?K.so:0,ten:K?.cuNay?.ten,u0:K?.cuNay?.t0,D})}
 const canvas={toBlob:async cb=>{i++;if(i===moc.length)await fetch('khung?i=9999',{method:'POST',body:JSON.stringify(O)});cb(new Blob(['x']))}}
 return{canvas,ve}}
