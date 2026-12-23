// Rơi vào hố đen: dò tia theo quỹ đạo ánh sáng Schwarzschild, người quan sát rơi tự do (hệ Painlevé-Gullstrand)
// Đơn vị dài: bán kính chân trời = 1
import { THREE, V, May, khoa, den, kl, vl, hop, gop, phongChup } from '../do-nghe.js'
import { em, kep, tron, nenKhung } from '../chung.js'

const TIA = `uniform float uBuoc,uSang,uTg;
vec3 sao(vec3 d){vec3 s=vec3(0.);for(int l=0;l<4;l++){float n=l==0?16.:l==1?38.:l==2?80.:130.;vec3 q=(l==0?d:l==1?d.yzx:l==2?d.zxy:-d.yxz)*n;vec3 c=floor(q);vec3 h=h33(c+float(l)*17.);if(h.x>(l==3?.20:.30))continue;
  vec3 g=normalize(c+.25+.5*h33(c+5.3))-q/n;float r2=dot(g,g);float m=pow(h.y,9.)*(l==0?16.:l==1?6.:3.)+.035;float w=l==0?1.5e-6:9e-7;
  s+=mix(vec3(1.,.72,.48),vec3(.62,.78,1.),h.z)*m*exp(-r2/w)*1.7+mix(vec3(1.,.6,.3),vec3(.4,.6,1.),h.z)*max(0.,m-3.)*exp(-r2/2.2e-5)*.05;}
 return s;}
vec3 troi(vec3 d){vec3 s=sao(d);vec3 n=normalize(vec3(.34,.86,.38));float b=dot(d,n);float f=fbm(d*3.1,5),f2=fbm(d*9.+3.,5);float k=exp(-b*b*20.)*(.35+1.1*f);float bui=smoothstep(.42,.72,fbm(d*5.5+11.,6))*exp(-b*b*60.);
 float loi=exp(-dot(d-normalize(vec3(-.7,.12,.55)),d-normalize(vec3(-.7,.12,.55)))*2.2);
 vec3 c=mix(vec3(.16,.24,.50),vec3(.85,.60,.42),loi)*k*(.10+.35*loi)*(.6+.8*f2);c*=1.-.85*bui;c+=vec3(.55,.10,.22)*pow(sat(f2-.45),2.)*k*1.1;return s*(1.-.6*bui*k)+c*.75;}
vec3 nong(float t){ // màu khí theo nhiệt độ tương đối
 vec3 a=vec3(.55,.055,.006),b=vec3(1.,.27,.045),c=vec3(1.,.62,.26),e=vec3(1.,.90,.74),f=vec3(.62,.78,1.);
 return t<.35?mix(a*.5,a,t/.35):t<.6?mix(a,b,(t-.35)/.25):t<.9?mix(b,c,(t-.6)/.3):t<1.25?mix(c,e,(t-.9)/.35):mix(e,f,sat((t-1.25)/.6));}
float lop(vec3 p,float r,float tau){float a=sqrt(.5/(r*r*r))*tau;float c=cos(a),s=sin(a);vec2 q=mat2(c,s,-s,c)*p.xz;vec3 k=vec3(q.x,p.y*2.2,q.y);
 float n=fbm(k*.9,3);float m=rid(k*2.1+n*1.2,4);float t=rid(k*7.,2);return n*.40+m*.44+t*.16;}
void main(){
 vec3 d=normalize(vRay),x=cameraPosition;float r=length(x);vec3 rh=x/r;float be=sqrt(1./r),E=1.+be*dot(d,rh);vec3 col=vec3(0.);
 vec3 v=d+be*rh;float h2=dot(cross(x,v),cross(x,v));float Ly=-(x.z*v.x-x.x*v.z);float tr=1.;float j=jit();float rmax=max(70.,r*1.3);bool mat=E<=0.;
 float P=46.,ta=uTg/P,f1=fract(ta),f2=fract(ta+.5),w1=1.-abs(f1*2.-1.);
 if(!mat)for(int i=0;i<340;i++){
  r=length(x);if(r<1.002&&dot(x,v)<0.){mat=true;break;}if(r<.02){mat=true;break;}if(r>rmax&&dot(x,v)>0.)break;
  float h=.035*r+.02;float ay=abs(x.y);float vv=length(v);
  float dt=min(.085*r,.34*max(r-.75,.10)+.02);dt=min(dt,.02+.10*r);bool gan=r<16.&&r>2.2;if(gan)dt=min(dt,max(h*uBuoc,(ay-2.6*h)*.7));dt/=max(vv,.6);
  if(i==0)dt*=j;
  vec3 a=-1.5*h2*x/pow(r,5.);vec3 vm=v+a*dt*.5,xm=x+vm*dt*.5;float rm=length(xm);v+=-1.5*h2*xm/pow(rm,5.)*dt;x+=vm*dt;
  float rr=length(x.xz);ay=abs(x.y);h=.035*rr+.02;
  if(rr<15.5&&rr>2.35&&ay<2.6*h){
   float e=exp(-ay*ay/(h*h));float bien=smoothstep(2.45,3.25,rr)*smoothstep(15.5,8.,rr);
   float n=mix(lop(x,rr,f2*P+26.),lop(x+3.7,rr,f1*P+26.),w1);
   float vg=.55+.45*sin(rr*5.2+2.*sin(rr*1.7));float den=e*bien*(pow(sat(n*2.7-.92),2.2)*1.9+.012)*(.5+.5*vg);
   float ut=1./sqrt(max(.05,1.-1.5/max(rr,1.62)));float g=1./max(.05,ut*(E-sqrt(.5/(rr*rr*rr))*Ly));g=clamp(g,.12,3.2);
   float T=.86*pow(3./rr,.50)*pow(g,.8)*(.62+.75*n);float I=pow(3./rr,1.55)*pow(g,2.3)*1.75*(.35+1.5*n*n);float od=den*dt*vv*7.5/(.35+h*2.);
   float hut=exp(-od);col+=tr*(1.-hut)*nong(T)*I;tr*=mix(1.,hut,.9);if(tr<.015)break;}
 }
 if(!mat&&tr>.015){float g=clamp(1./max(E,.02),.05,2.4);vec3 s=troi(normalize(v));s*=mix(vec3(1.),g>1.?vec3(.75,.95,1.3):vec3(1.25,.85,.6),sat(abs(g-1.)*1.2));col+=tr*s*pow(g,2.6);}
 gl_FragColor=vec4(min(col,vec3(26.))*uSang,1.);}`

export function tauDo() {
  const G = new THREE.Group(), vang = kl([1, .62, .22], .32), bac = kl([.72, .74, .78], .25), den_ = vl([.012, .016, .045], .18, .6, { clearcoat: 1 })
  const m = (g, mt, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, mt); o.position.set(x, y, z); G.add(o); return o }
  const nhan = new THREE.CylinderGeometry(.5, .5, 1.1, 8, 6); m(nhan, vang); m(new THREE.CylinderGeometry(.53, .53, .09, 8), bac, 0, .5); m(new THREE.CylinderGeometry(.53, .53, .09, 8), bac, 0, -.5); m(new THREE.CylinderGeometry(.18, .3, .3, 24), kl([.10, .10, .11], .4), 0, -.7)
  const pt = []; for (let i = 0; i <= 14; i++) pt.push(new THREE.Vector2(i / 14 * .95 + .001, Math.pow(i / 14, 2) * .32)); const dia = kl([.85, .86, .88], .35, .7); dia.side = THREE.DoubleSide; m(new THREE.LatheGeometry(pt, 48), dia, 0, .72); m(new THREE.CylinderGeometry(.02, .02, .5, 8), bac, 0, 1.0); m(new THREE.CylinderGeometry(.07, .04, .1, 16), bac, 0, 1.25)
  for (const s of [-1, 1]) { m(hop(.6, .04, .04), bac, s * .75, 0, 0); for (let i = 0; i < 3; i++) { m(hop(.92, .02, .8, .008), den_, s * (1.52 + i * .97), 0, 0); const l = []; for (let k = 0; k < 6; k++) l.push(hop(.9, .006, .008, 0, 0, .013, (k - 2.5) * .13)); for (let k = 0; k < 8; k++) l.push(hop(.008, .006, .78, 0, (k - 3.5) * .115, .013, 0)); m(gop(l), bac, s * (1.52 + i * .97), 0, 0) } }
  m(hop(.03, .03, 2.6), bac, 0, -.2, 1.6); m(hop(.16, .16, .3, .03), kl([.2, .2, .22], .4), 0, -.2, 2.9); m(hop(.3, .22, .22, .04), kl([.12, .12, .13], .35), .38, .2, .4); m(new THREE.SphereGeometry(.10, 20, 14), vl([.02, .03, .08], .03, .2, { clearcoat: 1 }), .38, .2, .54)
  const den1 = m(new THREE.SphereGeometry(.03, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, .6, .4) }), 0, .5, .55); G.den = den1; return G
}

const D = Math.PI / 180, DAI = 55, lg = Math.log
// Một đường máy duy nhất: [giây, bán kính, cao, góc quay, lệch mắt khỏi tâm (rad), nghiêng, góc nhìn, sáng]
const K = [[0, 46, 5.5, -26, 0, .20, 48, 1], [5.5, 31, 6.4, -11, 0, .17, 48, 1], [10.5, 20.5, 4.2, 5, 0, .11, 48, 1], [13.2, 17.8, 2.4, 16, 0, .07, 48, 1], [16.4, 15.8, 11, 37, 0, .02, 49, 1], [19.6, 13.8, 29, 66, 0, -.06, 51, .96], [22.8, 11.8, 27, 96, .10, -.14, 55, .88], [26, 9.6, 12.5, 126, .25, -.18, 60, .80], [29.6, 7.8, 7, 154, .20, -.08, 62, .78], [32.8, 6.9, 10, 176, .08, .02, 62, .82],
  [36, 5.7, 20, 195, 0, .06, 63, .92], [39, 4.0, 27, 211, .06, .08, 66, 1], [41.3, 2.35, 31, 222, .42, .08, 74, 1], [43.4, 1.36, 33, 231, .98, .06, 82, 1], [44.4, 1.0, 33.5, 235, 1.10, .04, 84, 1], [45.8, .62, 34, 240, 1.08, 0, 84, 1], [47.0, .40, 34, 244, .62, -.06, 78, 1], [48.1, .33, 33, 248, .04, -.12, 64, 1], [48.9, .46, 31, 252, 0, -.15, 56, 1], [50.0, 2.2, 26, 257, 0, -.18, 52, 1], [51.4, 9.5, 19, 264, 0, -.20, 49, 1], [53, 24, 14, 271, 0, -.21, 47, 1], [55, 42, 11, 279, 0, -.22, 46, 1]].map(k => [k[0], lg(k[1]), ...k.slice(2)])
const rT = T => Math.exp(khoa(K, T)[0])
function mot() {
  const S = new THREE.Scene(), cam = May(48, .01, 500), u = { uBuoc: { value: .5 }, uSang: { value: 1 }, uTg: { value: 0 } }; S.add(nenKhung(TIA, u))
  S.environment = phongChup({ nen: [.004, .006, .012], den: [[-14, 2, -16, 26, 3, [1, .55, .2], 7], [10, 14, 10, 14, 14, [.5, .65, 1], 1.6], [-8, 3, 16, 8, 12, [1, .8, .6], 1.2]] })
  const G = tauDo(); S.add(G); const d1 = den(S, [0, 1, 0], [1, .62, .30], 4), d2 = den(S, [0, 1, 0], [.62, .74, 1], 1.5); S.add(d1.target, d2.target)
  const nhan = [[V(), 'Bóng hố đen'], [V(), 'Quầng photon'], [V(), 'Đĩa khí']], hienNhan = q => em(11.6, 12.4, q * DAI) * (1 - em(15.6, 16.4, q * DAI))
  return { S, cam, moc: [], dof: 0, nhan, hienNhan, cap(q, t, ket, T) {
    const [l, cao, goc, k, ng, fov, sg] = khoa(K, T), r = Math.exp(l), c = cao * D, g = goc * D; u.uTg.value = 11 + T * 1.25; u.uSang.value = sg; cam.fov = fov
    const p = V(r * Math.cos(c) * Math.sin(g), r * Math.sin(c), r * Math.cos(c) * Math.cos(g)), vao = p.clone().normalize().negate(), ngang = V(Math.cos(g), 0, -Math.sin(g)); cam.position.copy(p); cam.up.set(0, 1, 0).applyAxisAngle(vao, ng)
    cam.lookAt(p.clone().add(vao.multiplyScalar(Math.cos(k)).addScaledVector(ngang, Math.sin(k)).multiplyScalar(5))); cam.updateMatrixWorld()
    const a = V(1, 0, 0).applyQuaternion(cam.quaternion), b = V(0, 1, 0).applyQuaternion(cam.quaternion), f = V(0, 0, -1).applyQuaternion(cam.quaternion)
    nhan[0][0].copy(a).multiplyScalar(-.5); nhan[1][0].copy(a).multiplyScalar(-1.75).addScaledVector(b, 1.95); nhan[2][0].copy(a).multiplyScalar(6.6)
    G.visible = T < 16; if (!G.visible) return
    // tàu thăm dò trôi từ mép phải qua trái rồi ra khỏi khung
    const s = khoa([[0, .62, -.18, 1.5], [5.5, -.10, -.42, 3.4], [10.5, -1.5, -.70, 5.2], [16, -7.5, -1.5, 6.6]], T); G.position.copy(cam.position).addScaledVector(f, s[2]).addScaledVector(a, s[0]).addScaledVector(b, s[1]); G.scale.setScalar(.17); G.rotation.set(.5 + T * .035, .9 + T * .05, .35)
    d1.position.copy(G.position).negate().normalize().multiplyScalar(10).add(G.position); d1.target.position.copy(G.position); d1.target.updateMatrixWorld(); d2.position.copy(cam.position).addScaledVector(a, -1).addScaledVector(b, 2); d2.target.position.copy(G.position); d2.target.updateMatrixWorld(); G.den.visible = Math.floor(T * 1.4) % 2 === 0
  } }
}
export default {
  DAI, LICH: [['mot', 0, DAI]], CANH: { mot }, bloom: { strength: .20, radius: .6, threshold: 1.25 }, noi: 'tan',
  thuoc: { gia: T => Math.log2(rT(T)), buoc: 1, px: 80, max: 8, min: -3, chu: v => (2 ** v >= 1 ? 2 ** v : (2 ** v).toFixed(2).replace('.', ',')) + '×', to: v => (2 ** v).toFixed(1).replace('.', ',') + '×', phu: () => 'bán kính chân trời', hien: T => 1 - em(46, 46.8, T) },
  NHAN: [[.8, 5, 'Hố đen', 'Ngay cả ánh sáng cũng không thoát ra được'], [5.6, 10.4, 'Đĩa khí', 'Khí xoáy quanh hố đen, nóng tới mức phát sáng'],
    [11.4, 16, 'Ánh sáng bị bẻ cong', 'Vòng sáng phía trên là phần đĩa nằm sau hố đen'], [16.8, 21.6, 'Một bên sáng hơn', 'Khí lao về phía bạn trông sáng hơn khí chạy ra xa'],
    [23, 27.4, 'Lướt trên đĩa khí', 'Vòng trong quay nhanh hơn vòng ngoài'], [28, 32.4, 'Càng gần càng nhanh', 'Rìa trong: khoảng một nửa tốc độ ánh sáng'],
    [34, 38, 'Bắt đầu rơi', 'Cách chân trời sự kiện vài bán kính'], [39, 43.2, 'Ngoái lại nhìn', 'Bóng tối lan dần, sắp nuốt nửa bầu trời'], [43.9, 47.4, 'Qua chân trời sự kiện', 'Từ đây không còn đường quay ra'],
    [50.8, 54.2, 'Từ bên ngoài nhìn vào', 'Không ai còn thấy bạn nữa']],
}
