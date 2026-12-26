// Bộ đạo diễn: nhân vật tự thở, chớp mắt, khẩu hình; tay có tên dáng; dáng đi; đạo cụ chung; máy quay
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {bo} from './bo.js'
import {nguoi,toon,mau,NGOI,TRUC,GIAY_,KEP} from './nguoi.js'
export {T,toon,mau}
export const {sin,cos,abs,min,max,exp,PI,floor,sqrt,atan2,hypot}=Math,cl=(x,a=0,b=1)=>min(b,max(a,x)),em=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},ra=(t,a,b)=>1-(1-cl((t-a)/(b-a)))**3,vao=(t,a,b)=>cl((t-a)/(b-a))**2.4,mix=(a,b,k)=>a+(b-a)*k,nay=(t,a,b)=>{const x=cl((t-a)/(b-a)),c=1.9;return x<=0?0:1+(c+1)*(x-1)**3+c*(x-1)**2},rung=(t,a,k=9,w=42)=>t<a?0:exp(-(t-a)*k)*sin((t-a)*w),V=(...a)=>new T.Vector3(...a),mx=(a,b,k)=>a.map((x,i)=>mix(x,b[i],k))
export const ngau=(s=7)=>()=>(s=s*16807%2147483647)/2147483647
export const Y=1.0,PW=.36,PH=.465,DEN='#2b2745',DO='#e0262f'
export const mauO={go:mau('#d99a55'),goT:mau('#a86a36'),sat:mau('#5d6f86'),teal:mau('#2f8a8b'),do_:mau('#d8323a'),kem:mau('#f3ead2'),trang:mau('#fbf8ef'),den:mau('#2f2b3f'),vang:mau('#f0b429'),xam:mau('#8d92a0'),phan:mau('#fdfbf2')}
export const hop=(P,w,h,d,m,x=0,y=0,z=0,r=.02)=>{const q=new T.Mesh(new RoundedBoxGeometry(w,h,d,4,min(r,w/2.1,h/2.1,d/2.1)),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;P.add(q);return q}
export const tru=(P,r,h,m,x=0,y=0,z=0,r2=r,n=20)=>{const q=new T.Mesh(new T.CylinderGeometry(r2,r,h,n),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;P.add(q);return q}
export const cau=(P,r,m,x=0,y=0,z=0,s=[1,1,1])=>{const q=new T.Mesh(new T.SphereGeometry(r,24,18),m);q.position.set(x,y,z);q.scale.set(...s);q.castShadow=q.receiveShadow=true;P.add(q);return q}
const mGiay=(t,o={})=>toon('vec4 e=texture2D(pt,vU);if(e.a<.5)discard;vec3 b=e.rgb;'+'bs=.12;if(!gl_FrontFacing)b=vec3(.955,.93,.86);',{pt:{value:t}},'uniform sampler2D pt;',{side:T.DoubleSide})
// tấm có hình vẽ: w,h mét; ve(x,pw,ph) vẽ lên canvas
export function tam(P,w,h,ve,px=900,o={}){const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*h/w);const t=new T.CanvasTexture(c);t.anisotropy=16;const x=c.getContext('2d'),m=o.sang?new T.MeshBasicMaterial({map:t,transparent:!!o.trong,side:T.DoubleSide}):mGiay(t),q=new T.Mesh(new T.PlaneGeometry(w,h,o.n||1,o.n||1),m);q.castShadow=!o.sang;q.receiveShadow=true;if(o.boNet)q.userData.boNet=true;P.add(q);let cu=null;q.ve=(k,f)=>{if(k===cu)return q;cu=k;x.save();x.clearRect(0,0,c.width,c.height);x.lineCap='round';x.lineJoin='round';f(x,c.width,c.height);x.restore();t.needsUpdate=true;return q};if(ve)q.ve('0',ve);return q}
const AN=[0,2,1,0,1,2,0,1]
export const nenG=(x,w=900,h=1160,m='#fbf8ef')=>{x.fillStyle=m;x.fillRect(0,0,w,h)}
export const chuG=(x,s,X,Q,f=74,m=DEN,dam=900)=>{x.fillStyle=m;x.font=dam+' '+f+'px '+(dam===900?'Arial Black,Arial':'Arial');x.fillText(s,X,Q)}
export function deThi(x,ten,n=8,dung=0){chuG(x,ten,66,128);x.fillRect(66,158,768,7);const dy=960/n;for(let i=0;i<n;i++){const y=235+i*dy;x.fillStyle=DEN;x.font='700 44px Arial';x.fillText((i+1)+'.',66,y+14);x.fillStyle='#b9b6c6';x.fillRect(138,y-12,[210,180,230,160,220,190,205,170][i%8],15);x.fillRect(138,y+18,[130,170,110,150,120,160,140,100][i%8],13);for(let j=0;j<4;j++)oABCD(x,500+j*98,y+4,'ABCD'[j],(dung?AN[i%8]+1:AN[i%8])===j,dung?'#1f8f5c':'#3b3750')}}
export function oABCD(x,X,Q,c,kin=0,m='#3b3750',r=33){x.beginPath();x.arc(X,Q,r,0,7);x.lineWidth=r*.18;x.strokeStyle='#77738c';x.fillStyle='#fffdf6';x.fill();if(kin>0){x.save();x.clip();x.fillStyle=m;x.fillRect(X-r,Q-r,2*r*kin,2*r);x.restore();x.beginPath();x.arc(X,Q,r,0,7)}x.stroke();x.fillStyle=kin>.6?'#fff':'#8a86a0';x.font=`700 ${r*1.05|0}px Arial`;x.textAlign='center';x.fillText(c,X,Q+r*.38);x.textAlign='left'}
export const khong=(x,v0=1,v1=1,X=455,Y0=640,k=1)=>{x.strokeStyle=DO;x.lineWidth=54*k;if(v0>0){x.beginPath();x.ellipse(X,Y0,165*k,245*k,0,-1.75,-1.75-6.45*v0,true);x.stroke()}x.lineWidth=26*k;if(v1>0){x.beginPath();x.moveTo(X-190*k,Y0+345*k);x.lineTo(X+(-190+400*v1)*k,Y0+(345-22*v1)*k);x.stroke()}}
export const baiKhong=x=>{nenG(x);deThi(x,'MATH TEST');khong(x)}
export const deMucDich=(yes=0,no=0,sang=0)=>x=>{nenG(x);chuG(x,'MATH TEST',66,128);x.fillRect(66,158,768,7);x.font='900 82px Arial';x.fillText('1.  Are you',66,330);x.fillText('failing these',66,425);x.fillText('on',66,520);if(sang){x.save();x.shadowColor='#ffb400';x.shadowBlur=50*sang;x.fillStyle='#e08a00';x.fillText('purpose?',190,520);x.fillText('purpose?',190,520);x.restore()}else x.fillText('purpose?',190,520);for(const[y,s,k]of[[690,'YES',yes],[860,'NO',no]]){x.beginPath();x.arc(130,y,48,0,7);x.lineWidth=9;x.strokeStyle=DEN;if(k>0){x.save();x.clip();x.lineWidth=11;x.strokeStyle='#3b3750';x.beginPath();for(let i=0;i<=26*k;i++){const a=i/26;x[i?'lineTo':'moveTo'](130+(i%2?44:-44)*Math.sin(PI*min(1,a*1.1+.02))**.4,y-48+a*98)}x.stroke();x.restore();x.beginPath();x.arc(130,y,48,0,7)}x.stroke();x.fillStyle=DEN;x.font='900 92px Arial';x.fillText(s,220,y+33)}}
export const gach=(x,a,b,c,d,w=8,m=DEN)=>{x.strokeStyle=m;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}

export async function san(W,H,ss,PHONG,canhMa){const PHIM=await(await fetch(globalThis.PHIM_JSON||'phim.json')).json(),CU=PHIM.cu.filter(c=>c.canh===canhMa),TH=PHIM.thoai;const b=bo(W,H,ss,PHONG),{S,cam}=b,NV=[],VAT=[]
 const K={PHIM,CU,b,S,cam,t:0,u:0,d:1,o:{}}
 K.nguoi=(k,ai,tuy)=>{const n=nguoi(k,tuy);n.ai=ai;n.pha=NV.length*1.37;S.add(n.nv);NV.push(n);return n}
 K.NV=NV;K.longBan=(n,s,r=.10)=>{const h=n.X['ban_'+s];n.nv.updateMatrixWorld(true);return h.getWorldPosition(V()).addScaledVector(h.userData.huong.clone().normalize().applyQuaternion(h.getWorldQuaternion(new T.Quaternion())),r*n.nv.scale.x)}
 K.nhom=(P=S)=>{const g=new T.Group();P.add(g);if(P===S)VAT.push(g);return g}
 K.vat=q=>{VAT.push(q);return q}
 K.tam=(w,h,ve,px,o)=>K.vat(tam(S,w,h,ve,px,o))
 K.vatLieu=t=>mGiay(t);
 K.hien=(...a)=>a.flat().forEach(q=>q.visible=true)
 // ---- lời ----
 K.L=k=>{const l=TH.filter(x=>x.cu===K.so)[k];return l?[l.tu-K.t0,l.den-K.t0]:[K.d*.4,K.d*.6]}
 K.chu=(k,w,sau=0)=>{const l=TH.filter(x=>x.cu===K.so)[k];if(!l||!l.chu)return K.d*.5;const c=l.chu.filter(c=>c[0].toLowerCase().replace(/[^a-z0-9.]/g,'').replace(/\.$/,'')===w)[sau];return c?c[1]-K.t0:l.tu-K.t0}
 const noi=(ai,t,tr='mieng')=>{for(const d of TH){if(d.ai!==ai||t<d.tu||t>d.den)continue;const i=(t-d.tu)*d.fps,L=d[tr],a=L[floor(i)]||0,c=L[floor(i)+1]||0;return mix(a,c,i%1)}return 0},deu=(ai,t)=>{let s=0;for(let i=-3;i<=3;i++)s+=noi(ai,t+i*.04);return s/7};K.noi=noi
 const chop=(n,t)=>{const q=t+n.pha*2.1,k=floor(q/2.9),x=q-k*2.9-(.4+((k*7919+floor(n.pha*10))%17)/17*1.8),d=abs(x);return d<.09?cl(d/.09)**1.5:1}
 // ---- dáng tay (hệ nhân vật, k=+1 tay trái _T, -1 tay phải _P) ----
 const TAY={nghi:k=>[[k*.37,1.085,.05],[k*.6,-.1,-.8],[k*.12,-1,.12]],hong:k=>[[k*.315,1.17,.10],[k*1,-.05,-.55],[-k*.55,-.65,.45]],tui:k=>[[k*.285,1.10,.13],[k*.9,-.1,-.6],[-k*.10,-1,.10]],mo:k=>[[k*.56,1.42,.20],[k*.75,-.7,-.4],[k*.9,.40,.45],-k*1.0],mat:k=>[[k*.21,1.98,.33],[k*.8,-.7,.15],[-k*.15,1,-.1]],nguc:k=>[[k*.13,1.44,.29],[k*.8,-.6,.0],[-k*.75,.35,.1]],khoanh:k=>[[-k*.10,1.40+k*.03,.29+k*.03],[k*.7,-.8,.1],[-k*1,.12,-.15]],gio:k=>[[k*.40,2.22,.12],[k*.8,-.3,-.3],[k*.10,1,.05]],truoc:k=>[[k*.17,1.55,.56],[k*.6,-.8,-.1],[0,.1,1]],dan:k=>[[k*.22,1.22,.46],[k*.7,-.5,-.4],[-k*.06,-.10,1]],dui:k=>[[k*.17,1.06,.36],[k*.8,-.2,-.5],[-k*.10,-.12,1]],om:k=>[[k*.10,1.55,.40],[k*.8,-.5,-.1],[-k*.9,.1,.25]],chiu:k=>[[k*.17,1.62,.55],[k*.6,-.8,-.2],[0,1,.35]],loa:k=>[[k*.10,1.96,.40],[k*.8,-.7,.1],[-k*.2,1,.05]],bay:k=>[[k*.60,1.62,.08],[k*.3,-.6,-.6],[k*1,.25,.1]],chi:k=>[[k*.22,1.62,.58],[k*.6,-.8,-.1],[0,.05,1]]}
 K.TAY=TAY
 const tron2=(A,B,q)=>{const f=(a,b)=>a.map((x,i)=>mix(x,b[i],q));return[f(A[0],B[0]),f(A[1],B[1]),f(A[2],B[2]),mix(A[3]||0,B[3]||0,q)]}
 const layTay=(k,s)=>typeof s==='string'?TAY[s](k):Array.isArray(s)&&(typeof s[0]==='string'||Array.isArray(s[0])&&typeof s[2]==='number'&&s.length===3)?tron2(layTay(k,s[0]),layTay(k,s[1]),s[2]):s
 K.ngang=r=>V(cos(r),0,-sin(r));K.thang=r=>V(sin(r),0,cos(r))
 const chuan=(n,s,sp)=>{const k=s==='T'?1:-1;if(Array.isArray(sp)&&sp.length===3&&typeof sp[2]==='number'&&!(typeof sp[0]==='number')){const A=chuan(n,s,sp[0]),B=chuan(n,s,sp[1]),q=sp[2];if(q<=0)return A;if(q>=1)return B;const c=A.p.clone().lerp(B.p,q);/* đường tay cong ra ngoài một chút */c.x+=k*.06*sin(PI*q);c.z+=.05*sin(PI*q);return{p:c,k:A.k.clone().lerp(B.k,q),d:A.d.clone().normalize().lerp(B.d.clone().normalize(),q),x:mix(A.x,B.x,q),up:mix(A.up,B.up,q)}}
  if(sp&&sp.w){const p=sp.w.isVector3?sp.w:V(...sp.w),d=sp.d?(sp.d.isVector3?sp.d:V(...sp.d)):K.thang(n.nv.rotation.y);n.nv.updateMatrixWorld(true);const qi=n.nv.getWorldQuaternion(new T.Quaternion()).invert();return{p:n.nv.worldToLocal(p.clone()),k:sp.k?V(...sp.k):V(k*.9,-.25,-.35),d:d.clone().applyQuaternion(qi),x:sp.xoay||0,up:sp.up??1}}
  const[a,c,e,x]=layTay(k,sp||'nghi');return{p:V(...a),k:V(...c),d:V(...e),x:x||0,up:0}}
 function tay(n,s,sp){const q=chuan(n,s,sp);n.tay(s,q.p,q.k,q.d,q.up,q.x);
  // cổ tay không xoắn quá 88 độ: xoay bớt bàn quanh trục ngón
  const h=n.X['ban_'+s];if(!h||!h.userData.huong)return;const ax=h.userData.huong.clone().normalize(),l=h.quaternion;let tw=2*Math.atan2(l.x*ax.x+l.y*ax.y+l.z*ax.z,l.w);tw=Math.atan2(Math.sin(tw),Math.cos(tw));const G=1.53;if(Math.abs(tw)>G)l.multiply(new T.Quaternion().setFromAxisAngle(ax,Math.sign(tw)*G-tw))}
 K.tay=tay
 const MAT0={S:{mo:.55,cuoi:-.1,mieng:[.8,0],nghieng:0},E:{mo:.92,cuoi:.45,mieng:[.8,0],nghieng:0},G:{mo:.70,cuoi:.32,mieng:[.85,0],nghieng:-.15,doi:1},M:{mo:.72,cuoi:.45,mieng:[.8,0],nghieng:-.15},B:{mo:.62,cuoi:.6,mieng:[1,0],nghieng:.4,rang:1,doi:.5}}
 // diễn một nhân vật trong khung này
 K.dien=(n,o={})=>{const t=o.dong?100:K.t,E=n.kieu==='E',tl=n.nv.scale.x;n.nv.visible=true;n.nv.rotation.order='YXZ';const ng=o.ngoi!==undefined,nga=o.nga||0;const dy=(o.dung3?0:sin(t*2.2+n.pha)*.004)+(ng?o.ngoi/tl+.13-1:0)+(o.y||0);n.nv.rotation.set(0,0,0);let W=null;
  if(o.di)W=diBuoc(n,o.di,t,o);else n.dat({x:o.x||0,z:o.z||0,ry:o.ry||0,y:dy,nga,nghiengT:o.nghiengT||0,xoayT:o.xoayT||0,hx:o.hx||0,hz:o.hz||0});
  if(o.rx||o.rz||o.bay){n.nv.rotation.x=o.rx||0;n.nv.rotation.z=o.rz||0;n.nv.position.y=o.bay||0;n.nv.updateMatrixWorld(true)}
  if(ng)for(const s of['T','P']){const k=s==='T'?1:-1;n.chan(s,V(k*.14,(o.chanY??.14),o.chanZ??.42),V(k*.1,.3,1))}
  if(o.chan)for(const s in o.chan){const[a,g,c]=o.chan[s];n.chan(s,V(...a),V(...(g||[0,.05,1])),c?V(...c):undefined)}
  if(o.lo)for(const s of['T','P']){const k=s==='T'?1:-1,q=o.lo;n.chan(s,V(k*(.17+.03*sin(t*1.3+k)),.20+.06*q*sin(t*1.7+k*1.4)+.06*q,-.06*q+.10*q*sin(t*1.5+k)),V(k*.2,.05,1),V(0,-.6,.6))}
  if(!W||o.T)tay(n,'T',o.T);if(!W||o.P)tay(n,'P',o.P);n.hinhTay('T',o.hT||(globalThis.TAY_MOI?'tha':'mo'));n.hinhTay('P',o.hP||(globalThis.TAY_MOI?'tha':'mo'))
  const nv=deu(n.ai,t)*1.6;let[rx,ry,rz]=o.dau||[0,0,0];if(o.nhin){const p=n.dau.getWorldPosition(V()),q=V(...o.nhin).sub(p),yaw=atan2(q.x,q.z)-n.nv.rotation.y-(o.xoayT||0);ry+=cl(atan2(sin(yaw),cos(yaw)),-1.05,1.05);rx+=cl(-atan2(q.y,hypot(q.x,q.z)),-.6,.7)}
  if(W){rx+=.02+.025*W.nh;ry-=.10*W.s;rz+=.035*W.lac}n.quay(rx+.03*nv,ry+.012*sin(t*.9+n.pha),rz+.02*nv*sin(t*2.3),nga+(W?.05:0));if(n.kieu!=='G'&&n.kieu!=='B')n.lacChom((o.lac||0)+.02*sin(t*2.7+n.pha)+(W?.08*sin(t*13.1):0),o.chom||0)
  const m={nx:0,ny:0,may:0,mayP:0,...MAT0[n.kieu],...(o.mat||{})},g=o.im?0:noi(n.ai,t);m.mieng||=MAT0[n.kieu].mieng;if(g>.02)m.mieng=[.95*noi(n.ai,t,'rong')*(n.kieu==='B'?1.15:1),min(1.25,1.45*g**.72)];if(!o.trung)m.mo*=chop(n,t);n.veMat(m);if(n.kinh)n.kinh.userData.l.forEach(q=>q.material.uniforms.g.value=o.loe||0);n.dau.visible=!o.khongDau;return n}
 // ---- dáng đi ----
 function dauChan(than,BC,cuoi={}){const D={};for(const s of['T','P']){const k=s==='T'?1:-1,L=BC.filter(b=>b[0]===s),A=[];for(let i=0;i<=L.length;i++){const a=i?L[i-1][2]:-9,e=i<L.length?L[i][1]:999,g=than(i===0?max(0,e-.30):i===L.length?a+.30:(a+e)/2),h=K.thang(g.ry),n=K.ngang(g.ry),f=i===L.length?(cuoi[s]||0):0;A.push({a,e,ry:g.ry,p:V(g.x,0,g.z).addScaledVector(n,k*.125).addScaledVector(h,-.045+f)})}D[s]=A}return D}
 const coChan=th=>th>=0?[.15-.15*cos(th)+.14*sin(th),.14*cos(th)+.15*sin(th)]:[-.06+.06*cos(th)+.14*sin(th),.14*cos(th)-.06*sin(th)]
 function chanO(A,t){let i=A.length-1;while(i>0&&t<A[i].a)i--;const q=A[i],x=A[i+1];if(t<=q.e||!x){let th=0;if(i>0)th=-.32*(1-em(t,q.a,q.a+.10));if(x)th+=.62*em(t,q.e-.20,q.e);const[f,y]=coChan(th);return{p:q.p.clone().addScaledVector(K.thang(q.ry),f).setY(y),ry:q.ry,th,nhac:0}}
  const u=(t-q.e)/(x.a-q.e),e=u*u*(3-2*u)*.7+u*.3,g0=coChan(.62),g1=coChan(-.32),p0=q.p.clone().addScaledVector(K.thang(q.ry),g0[0]),p1=x.p.clone().addScaledVector(K.thang(x.ry),g1[0]),p=p0.lerp(p1,e).setY(mix(g0[1],g1[1],em(u,0,.8))+.055*sin(PI*u));return{p,ry:mix(q.ry,x.ry,em(u,.1,.9)),th:mix(.62,-.32,em(u,.15,.95)),nhac:sin(PI*u)**2}}
 function hong(g,c){const n=K.ngang(g.ry),Q=[[1,c.a],[-1,c.b]].map(([k,q])=>{const h2=(q.p.x-g.x-n.x*k*.13)**2+(q.p.z-g.z-n.z*k*.13)**2;return q.p.y+sqrt(max(.3,.8545**2-h2))+.25*q.nhac}),k=.03,h=max(k-abs(Q[0]-Q[1]),0)/k;return min(0,min(Q[0],Q[1])-h*h*k*.25-1.0)}
 // duongDi: than(u)->{x,z,ry}, bước từ a tới b, nhịp một bước (giây); toạ độ trong hệ tỉ lệ 1 của nhân vật
 K.duong=(than,a,b,nhip=.48,cuoi)=>{const BC=[];let i=0;for(let q=a;q<b-.1;q+=nhip)BC.push([i++%2?'T':'P',q,q+nhip*.80]);return{than,D:dauChan(than,BC,cuoi),a,b,nhip}}
 function diBuoc(n,G,t0,o){const t=K.u,than=G.than,w=em(t,G.a-.1,G.a+.35)*(1-em(t,G.b-.25,G.b+.15))*(o.manh||1),lay=q=>{const a=chanO(G.D.T,q),b2=chanO(G.D.P,q),h=than(max(0,q));return{a,b:b2,s:cl(a.p.clone().sub(b2.p).dot(K.thang(h.ry))/.42,-1,1)}},c=lay(t),tre=lay(t-.07).s,tre2=lay(t-.15).s,g=than(t),nh=max(c.a.nhac,c.b.nhac),lac=c.b.nhac-c.a.nhac;
  n.dat({x:g.x,z:g.z,ry:g.ry,y:hong(g,c)+(o.y||0),nga:(o.nga||0)+.075*w,hx:.026*lac*w,hy:-.13*c.s*w,hz:.035*lac*w,xoayT:.16*tre*w+(o.xoayT||0),nghiengT:-.02*lac*w+(o.nghiengT||0)});const td=G.cao?G.cao(t):0;if(td){n.nv.position.y=td;n.nv.updateMatrixWorld(true)}
  for(const[s,k,q]of[['T',1,c.a],['P',-1,c.b]]){const r=q.ry-g.ry,h=V(sin(r),0,cos(r)),th=q.th,pw=q.p.clone();pw.y+=td;n.chan(s,n.nv.worldToLocal(pw),V(k*.10+sin(r)*.6,.05,1),h.multiplyScalar(.22*cos(th)-.10*sin(th)).setY(-.10*cos(th)-.22*sin(th)));const m=-k*tre*w,m2=-k*tre2*w,tr=max(m,0);if(!o[s])n.tay(s,V(k*(.355-.06*tr),1.095+.075*tr*tr+.03*max(-m,0),.05+.27*m),V(k*.55,-.1,-.8),V(k*(.10-.22*tr),-1,.16+.55*m2))}
  return{nh:nh*w,s:tre*w,lac:lac*w}}
 // ---- cầm bút: đầu bút tại tip (thế giới); q = cây bút (gốc ở đầu ngòi, thân theo +y). tay phải mặc định
 K.camBut=(n,tip,q,s='P',o={})=>{const k=s==='T'?1:-1,r=n.nv.rotation.y,f=K.thang(r),l=K.ngang(r),d=(o.d?V(...o.d):f.clone().multiplyScalar(.95).add(V(0,-.16,0)).addScaledVector(l,-k*.14)),nn=o.n?V(...o.n):V(0,.86,0).addScaledVector(l,k*.5),kh=V(k*.8,-.1,-.5),sc=n.KT/KEP*n.nv.scale.x,L=NGOI.map((x,i)=>(x-TRUC[i]*.062)*sc);n.hinhTay(s,'but');let w=tip.clone().addScaledVector(f,-.2).add(V(0,.12,0)),g;for(let i=0;i<4;i++){g=n.tayQ(s,w,d,nn,kh);w.add(tip).sub(g(L))}const a=g(L),b2=g(NGOI.map(x=>x*sc));if(q){q.visible=true;q.position.copy(a);q.quaternion.setFromUnitVectors(V(0,1,0),b2.sub(a).normalize())}}
 // kẹp mép giấy: g điểm kẹp, d hướng ngón, nn pháp tuyến
 K.kep=(n,s,g,d,nn,kh)=>{const k=s==='T'?1:-1,sc=n.KT/KEP*n.nv.scale.x;n.hinhTay(s,'kep');let w=g.clone().addScaledVector(d,-.15),f;for(let i=0;i<4;i++){f=n.tayQ(s,w,d,nn,kh?V(k*kh[0],kh[1],kh[2]):V(k*.8,-.4,-.35));w.add(g).sub(f(GIAY_.map(x=>x*sc)))}}
 // giữ tờ giấy q giữa hai điểm: q đặt sẵn, tay s kẹp ở điểm (u,v) trong mặt giấy
 K.giuGiay=(n,s,q,u,v,dl=[0,1,0])=>{q.updateMatrixWorld(true);const R=q.getWorldQuaternion(new T.Quaternion()),nn=V(0,0,1).applyQuaternion(R),d=V(...dl).applyQuaternion(R),g=q.localToWorld(V(u,v,0));
  /* chọn phía ngón cái và hướng bàn tay sao cho cổ tay thuận nhất; chọn một lần cho cả cú */
  const nho=(K.cuNay||K).tayGiay??=new Map(),kh=n.nv.id+s+q.id;let c=nho.get(kh);if(!c){let tot=1e9;for(const dau of[1,-1])for(const a of[0,.45,-.45,.9,-.9,1.35,-1.35,1.8,-1.8])for(const e of[[.8,-.4,-.35],[.45,-.9,-.3],[1,.15,-.2],[.7,-.3,.5]]){K.kep(n,s,g,d.clone().applyAxisAngle(nn,a),nn.clone().multiplyScalar(dau),e);const[co,xo]=K.doCo(n,s),x=Math.max(0,co-45)*.8+Math.max(0,co-72)*5+Math.max(0,xo-55)*.6+Math.max(0,xo-90)*4+abs(a)*12+(dau<0?22:0)+70*Math.max(0,n.X['cang_'+s].getWorldPosition(V()).y-n.X['ban_'+s].getWorldPosition(V()).y+.04)+60*Math.max(0,V(0,1,0).dot(n.X['ban_'+s].userData.huong.clone().normalize().applyQuaternion(n.X['ban_'+s].getWorldQuaternion(new T.Quaternion())))*-1);if(x<tot){tot=x;c=[dau,a,e]}}nho.set(kh,c)}
  K.kep(n,s,g,d.applyAxisAngle(nn,c[1]),nn.multiplyScalar(c[0]),c[2])}
 // góc gập và góc xoắn cổ tay (độ)
 K.doCo=(n,s)=>{n.nv.updateMatrixWorld(true);const h=n.X['ban_'+s],b=n.X['cang_'+s],q=new T.Quaternion(),hd=x=>x.userData.huong.clone().normalize().applyQuaternion(x.getWorldQuaternion(q)),ax=h.userData.huong.clone().normalize(),l=h.quaternion,tw=2*atan2(l.x*ax.x+l.y*ax.y+l.z*ax.z,l.w)*57.2958;return[hd(h).angleTo(hd(b))*57.2958,abs(((tw+540)%360)-180)]}
 // ---- máy quay ----
 K.may=(p,l,f=36,r=0)=>{cam.fov=f;cam.up.set(sin(r),cos(r),0);cam.position.set(...p);cam.lookAt(...l)}
 K.may2=(a,b2,k)=>K.may(mx(a[0],b2[0],k),mx(a[1],b2[1],k),mix(a[2]||36,b2[2]||a[2]||36,k),mix(a[3]||0,b2[3]||0,k))
 K.mayTren=(p,l,f=30,up=[0,0,-1])=>{cam.fov=f;cam.up.set(...up).normalize();cam.position.set(...p);cam.lookAt(...l)}
 // giấy nằm trên mặt bàn, đọc từ phía +z (xoay thêm r)
 K.nam=(q,x,y,z,r=0)=>{q.visible=true;q.position.set(x,y,z);q.rotation.order='YXZ';q.rotation.set(-PI/2,r,0)}
 K.dung=(q,x,y,z,ry=0,rx=0,rz=0)=>{q.visible=true;q.position.set(x,y,z);q.rotation.order='YXZ';q.rotation.set(rx,ry,rz)}
 // ---- đạo cụ chung ----
 const M=mauO
 K.but=(P=S,m='#d8323a',t='#8f1f2a')=>{const g=K.nhom(P),a=mau(m),c=mau(t);tru(g,.0112,.26,a,0,.165,0);const q=new T.Mesh(new T.ConeGeometry(.0112,.04,18),c);q.rotation.x=PI;q.position.y=.02;g.add(q);tru(g,.0122,.05,c,0,.31,0);return g}
 K.chi=(P=S)=>{const g=K.nhom(P);tru(g,.0125,.25,M.vang,0,.165,0,.0125,6);tru(g,.0128,.035,mau('#e58a8f'),0,.305,0);const c=new T.Mesh(new T.ConeGeometry(.0125,.04,6),mau('#f2dcb4'));c.rotation.x=PI;c.position.y=.02;g.add(c);return g}
 K.banCo=()=>{const B=K.nhom();hop(B,1.0,.07,1.7,M.go,.02,Y-.035,0,.03);hop(B,.86,.13,1.54,M.teal,.02,Y-.13,0,.02);for(const z of[-.6,.6])hop(B,.80,Y-.19,.30,M.teal,.02,(Y-.19)/2+.01,z,.03);for(const z of[-.6,.6])for(const y of[.25,.55])hop(B,.02,.035,.12,M.kem,-.39,y+.05,z,.008);return B}
 // bàn học sinh: mặt bàn y=.93, ghế phía -z (người ngồi nhìn +z), quay ry
 K.ban=(x,z,ry=0,P=S)=>{const g=K.nhom(P),b1=new T.Group(),gh=new T.Group();g.add(b1,gh);hop(b1,1.2,.06,.68,M.go,0,.90,0,.028);hop(b1,1.06,.12,.55,M.teal,0,.82,0);for(const a of[-1,1])for(const c of[-1,1])tru(b1,.024,.8,M.sat,a*.51,.4,c*.25);hop(gh,.5,.055,.46,M.teal,0,.55,-.72,.025);hop(gh,.5,.34,.05,M.teal,0,1.03,-.95,.022);for(const a of[-1,1])for(const c of[-1,1])tru(gh,.019,c<0?1.0:.54,M.sat,a*.21,c<0?.5:.27,-.72+c*.2);g.position.set(x,0,z);g.rotation.y=ry;g.goc=[x,z,ry];g.ban=b1;g.ghe=gh;return g}
 K.banLop=()=>[[-2.5,-3.0,.04],[-.5,-3.1,-.03],[1.5,-3.0,.02],[-2.4,-5.0,0],[-.4,-5.1,.05],[1.6,-5.0,0]].map(a=>K.ban(...a))
 K.coc=(m='#e9e2d0',nap=0)=>{const g=K.nhom();tru(g,.062,.15,mau(m),0,.075,0,.066);if(nap){tru(g,.070,.022,M.den,0,.158,0);tru(g,.0665,.055,mau('#b98a58'),0,.075,0,.0675)}else{const c=tru(g,.058,.004,mau('#5a3420'),0,.149,0);g.caphe=c;const q=new T.Mesh(new T.TorusGeometry(.038,.010,8,20),mau(m));q.position.set(.075,.078,0);g.add(q)}return g}
 K.chong=(n=26)=>{const CH=K.nhom(),r=ngau(7),h=.0125;for(let i=0;i<n;i++){const q=hop(CH,PW,h*.92,PH,mau(['#fbf8ef','#f1ead8','#f7f1e3','#eae2cd'][i%4]),(r()-.5)*.035,h*(i+.5),(r()-.5)*.035,.004);q.rotation.y=(r()-.5)*.16}const t=tam(CH,PW,PH,baiKhong);t.rotation.x=-PI/2;t.position.y=n*h+.003;CH.cao=n*h;return CH}
 K.giay=(ve,w=PW,h=PH)=>{const q=tam(S,w,h,ve||(x=>nenG(x)),900,{n:8});K.vat(q);q.cong=k=>{const p=q.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,k*((p.getX(i)/w)**2)*.12+.001);p.needsUpdate=true;q.geometry.computeVertexNormals()};return q}
 // chùm giấy bay
 K.dan=(n,w=.24,h=.31,ms=['#fbf8ef','#f1ead8','#ffffff'],hinh)=>{const g=K.nhom(),G=new T.PlaneGeometry(w,h,2,2),p=G.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.25*p.getX(i)**2*4*w);G.computeVertexNormals();const Ms=hinh?[hinh]:ms.map(c=>{const m=mau(c);m.side=T.DoubleSide;return m});g.ds=[];for(let i=0;i<n;i++){const q=new T.Mesh(G,Ms[i%Ms.length]);q.castShadow=true;g.add(q);g.ds.push(q)}return g}
 K.tia=(p,m='#ffe9a0',n=8,r0=.1,r1=.3,k=1)=>0
 // dây: ống mảnh theo điểm, vẽ lại mỗi khung
 K.day=(m='#e0672a',r=.014)=>{const q=new T.Mesh(new T.BufferGeometry(),mau(m));q.castShadow=true;q.frustumCulled=false;S.add(q);K.vat(q);q.qua=P=>{q.visible=true;q.geometry.dispose();q.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>p.isVector3?p:V(...p))),48,r,8)};return q}
 K.an=()=>{for(const n of NV)n.nv.visible=false;for(const v of VAT)v.visible=false}
 // ---- vòng khung ----
 const CANH={};K.canh=o=>Object.assign(CANH,o)
 K.ve=t=>{const c=CU.find(c=>t>=c.t0-1e-6&&t<c.t0+c.dai-1e-6)||(t<CU[0].t0?CU[0]:CU[CU.length-1]);K.so=c.so;K.t=t;K.t0=c.t0;K.u=t-c.t0;K.d=c.dai;for(const n of NV)n.nv.visible=false;for(const v of VAT)v.visible=false;K.o={t,mo:.005,sang:[0,1,0]};const f=CANH[c.so];if(!f)throw Error('thiếu cú '+c.so);let r=f(K.u,K.d,K.u/K.d)||{};if(K.sau)r=K.sau(r)||r;b.ve({...K.o,...r})}
 K.canvas=b.canvas;return K}
