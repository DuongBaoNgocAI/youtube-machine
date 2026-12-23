// Đồ dùng dưới biển: tàu lặn, tuyết biển, chùm đèn, sứa, cá, mặt nước
import { THREE, V, kl, vl, hop, gop, lap, rng } from '../do-nghe.js'
import { em, kep, tron, nenKhung, vatLieu, diemSang } from '../chung.js'

// Nền có ghi độ sâu để ghép với lưới: trong frag gọi ghiSau(điểm) hoặc ghiXa()
export function nenSau(frag, u = {}) {
  return nenKhung(`uniform mat4 uVP;void ghiSau(vec3 p){vec4 c=uVP*vec4(p,1.);gl_FragDepth=clamp(c.z/c.w*.5+.5,0.,1.);}void ghiXa(){gl_FragDepth=1.;}\n` + frag, { uVP: { value: new THREE.Matrix4() }, ...u }, { depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth })
}
export const capVP = (o, cam) => { o.onBeforeRender = (r, s, c) => o.material.uniforms.uVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse) }

export function tauLan() {
  const G = new THREE.Group(), vang = vl([.95, .52, .03], .38, 0, { clearcoat: .8, clearcoatRoughness: .2 }), trang = vl([.80, .82, .82], .35, 0, { clearcoat: .6 }), den = kl([.03, .032, .036], .5, .2), thep = kl([.55, .57, .60], .3), cam = vl([.85, .16, .03], .4, 0)
  const m = (g, mt, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, mt); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; G.add(o); return o }
  // thân, mũi hướng +z
  m(hop(1.9, 1.15, 3.6, .38), trang, 0, .35, -.7); m(hop(1.98, .42, 3.3, .18), vang, 0, .92, -.75); m(hop(1.2, .5, 1.9, .2), vang, 0, 1.28, -.6); m(hop(.9, .16, .9, .06), den, 0, 1.55, -.4)
  m(new THREE.CylinderGeometry(.42, .42, .3, 32), thep, 0, 1.62, .15); m(new THREE.TorusGeometry(.42, .05, 10, 32), den, 0, 1.78, .15, Math.PI / 2)
  // khoang kính
  const kinh = new THREE.MeshPhysicalMaterial({ color: 0x9fd4e8, roughness: .02, metalness: 0, transparent: true, opacity: .20, clearcoat: 1, envMapIntensity: 1.8, depthWrite: false }); m(new THREE.SphereGeometry(.92, 48, 32), kinh, 0, .32, 1.15).castShadow = false
  m(new THREE.TorusGeometry(.93, .09, 14, 60), thep, 0, .32, .98); m(new THREE.TorusGeometry(.95, .04, 10, 60), den, 0, .32, 1.10); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; m(new THREE.CylinderGeometry(.03, .03, .1, 8), den, Math.cos(a) * .94, .32 + Math.sin(a) * .94, 1.08, Math.PI / 2) }
  // trong khoang: ghế, bảng điều khiển, người lái
  m(hop(.5, .8, .16, .06), den, 0, .30, .72); m(hop(1.1, .28, .3, .05), den, 0, -.12, 1.50, -.5); for (let i = 0; i < 9; i++) m(hop(.07, .05, .02), new THREE.MeshBasicMaterial({ color: new THREE.Color(...[[.2, 2.2, 1.2], [2.4, 1.1, .2], [.3, 1.2, 2.6]][i % 3]) }), -.4 + i * .1, .01, 1.42, -.5)
  m(new THREE.CapsuleGeometry(.20, .34, 8, 16), cam, 0, .22, .92); m(new THREE.SphereGeometry(.15, 24, 18), vl([.62, .40, .28], .6, 0), 0, .66, .95); m(new THREE.SphereGeometry(.16, 24, 18, 0, 6.3, 0, 1.5), den, 0, .69, .93)
  // khung, càng, bình khí
  for (const s of [-1, 1]) {
    m(new THREE.CapsuleGeometry(.20, 3.1, 8, 20), vang, s * 1.0, -.38, -.5, Math.PI / 2); m(new THREE.CapsuleGeometry(.09, 3.3, 6, 14), den, s * .92, -.80, -.4, Math.PI / 2); for (const z of [-1.6, -.4, .8]) m(new THREE.CylinderGeometry(.05, .05, .5, 10), thep, s * .95, -.6, z)
    for (const z of [-2.1, .1]) { const g = new THREE.Group(); g.position.set(s * 1.32, .45, z); G.add(g); const v = new THREE.Mesh(new THREE.TorusGeometry(.33, .07, 12, 36), den); v.castShadow = true; g.add(v); const c = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(hop(.09, .29, .02, .008), thep); b.position.y = .15; const h = new THREE.Group(); h.rotation.z = i * Math.PI / 2; b.rotation.y = .6; h.add(b); c.add(h) } g.add(c); (G.quat ||= []).push(c); m(new THREE.CapsuleGeometry(.09, .3, 6, 12), den, s * 1.32, .45, z - .1, Math.PI / 2) }
    // tay máy
    m(new THREE.CapsuleGeometry(.06, .5, 6, 12), thep, s * .62, -.62, 1.55, 1.2); m(new THREE.SphereGeometry(.09, 14, 10), cam, s * .62, -.70, 1.85); m(new THREE.CapsuleGeometry(.05, .42, 6, 12), thep, s * .55, -.60, 2.1, 1.9, 0, s * .2); m(hop(.03, .03, .22), den, s * .50, -.52, 2.42, 0, .25); m(hop(.03, .03, .22), den, s * .58, -.52, 2.42, 0, -.25)
  }
  // thanh đèn
  m(new THREE.CylinderGeometry(.04, .04, 1.9, 10), thep, 0, 1.42, 1.0, 0, 0, Math.PI / 2); const den5 = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1) }); G.bong = den5
  for (const x of [-.85, -.5, .5, .85]) { m(new THREE.CylinderGeometry(.12, .09, .2, 20), den, x, 1.42, 1.12, Math.PI / 2); const o = new THREE.Mesh(new THREE.CircleGeometry(.10, 20), den5); o.position.set(x, 1.42, 1.225); G.add(o) }
  m(hop(.06, .5, .5, .02), vang, 0, 1.5, -2.1); m(new THREE.CylinderGeometry(.012, .012, .9, 6), den, .3, 2.0, -1.0)
  G.bat = k => den5.color.setRGB(.4 + 9 * k, .4 + 9.5 * k, .4 + 10 * k); G.bat(0); return G
}

// Tuyết biển quanh máy, sáng trong chùm đèn
export function tuyet(n, box, { mau = [.6, .8, .95], nen = .02, co = .012, roi = .10, u } = {}) {
  const r = rng(5), P = [], M = [], K = []; for (let i = 0; i < n; i++) { P.push(r() * box, r() * box, r() * box); const k = .4 + r(); M.push(mau[0] * k, mau[1] * k, mau[2] * k); K.push(co * (.4 + 1.6 * Math.pow(r(), 4))) }
  return diemSang(P, M, K, { px: 1, max: 14, u, dau: `uniform vec3 uL,uLd;uniform float uLk;`, vert: `float b=${box.toFixed(1)};vec3 c=(inverse(viewMatrix)*vec4(0.,0.,0.,1.)).xyz;float sd=h11(aK*9.1e4);p+=vec3(sin(uT*.3+sd*50.)*.3,-uT*${roi.toFixed(2)}*(.5+sd),cos(uT*.23+sd*70.)*.3);p=mod(p-c+b*.5,b)-b*.5+c;
  vec3 l=p-uL;float dl=length(l);float cn=smoothstep(.80,.96,dot(l/dl,uLd));A=(${nen.toFixed(3)}+uLk*cn*9./(1.+dl*dl*.12))*smoothstep(b*.5,b*.3,length(p-c))*smoothstep(.25,1.,length(p-c));` })
}
// Chùm đèn: nón cộng sáng
export function chum(u, dai = 26, goc = .36) {
  const g = new THREE.ConeGeometry(Math.tan(goc) * dai, dai, 64, 40, true); g.translate(0, -dai / 2, 0); g.rotateX(-Math.PI / 2) // đỉnh ở gốc, mở về +z
  const m = vatLieu('', `float z=vO.z/${dai.toFixed(1)};float k=pow(abs(dot(N,V)),2.2);float n=.55+.9*fbm(vW*.35+vec3(0.,uT*.12,uT*.05),4);gl_FragColor=vec4(vec3(.42,.72,.86)*uLk*k*n*.15*pow(1.-z,2.)/(.12+z*2.2)*smoothstep(0.,.02,z),1.);`, u, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, dauF: 'uniform float uLk;' })
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o
}
export const uDen = () => ({ uL: { value: V() }, uLd: { value: V(0, 0, 1) }, uLk: { value: 0 } })

// Sứa: chuông co bóp, xúc tu uốn
let _sua; export function sua(mau = [.25, .6, 1.2], pha = 0) {
  if (!_sua) {
    const ds = [], th = (g, k) => { const n = g.attributes.position.count; g.deleteAttribute('uv'); g.setAttribute('aL', new THREE.BufferAttribute(new Float32Array(n).fill(k), 1)); ds.push(g.index ? g.toNonIndexed() : g) }
    const c = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * 1.95; c.push(new THREE.Vector2(Math.sin(a) * 1.0 + 1e-3, Math.cos(a) * .82)) } th(new THREE.LatheGeometry(c, 72), 0); th(new THREE.LatheGeometry(c.map(p => p.clone().multiplyScalar(.80)), 48), 1)
    for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(.17, .055, 10, 24); g.rotateX(Math.PI / 2 - .3); g.translate(.30, .30, 0); g.rotateY(i * Math.PI / 2); th(g, 2) }
    for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, L = 3 + (i * 7 % 5) * .5, p = []; for (let k = 0; k <= 22; k++) p.push(V(Math.cos(a) * .92, -.28 - k / 22 * L, Math.sin(a) * .92)); th(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 44, .011, 5), 3) }
    for (let i = 0; i < 4; i++) { const g = new THREE.PlaneGeometry(.34, 2.3, 10, 50); g.translate(0, -1.2, 0); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k), x = p.getX(k) * (1 + y * .34); p.setX(k, x + .12); p.setZ(k, .10 * Math.sin(y * 9 + x * 14)) } g.rotateY(i * Math.PI / 2 + .4); g.computeVertexNormals(); th(g, 4) }
    _sua = gop(ds)
  }
  const m = vatLieu(`float nh=uT*1.9+uPh;float co=.5+.5*sin(nh);if(aL<2.5){float k=smoothstep(.75,-.35,p.y);p.xz*=1.-.24*co*k;p.y*=1.+.14*co;p.y-=.05*co;p.xz*=1.+.03*sin(atan(p.z,p.x)*16.)*k*step(aL,.5);}
   else{float s=-p.y;p.xz*=(1.-.24*(.5+.5*sin(nh-s*1.1))*smoothstep(2.4,.2,s))*mix(1.,.62,smoothstep(0.,3.,s));p.x+=.16*s*sin(uT*.9-s*1.3+uPh+position.z*2.)*.5;p.z+=.16*s*cos(uT*.8-s*1.1+uPh+position.x*2.)*.5;}vL=aL;vY=position.y;`,
    `float ria=pow(1.-abs(dot(N,V)),2.);float g=atan(vO.z,vO.x);vec3 c;
   if(vL<.5){float gan=pow(.5+.5*cos(g*16.),14.)*smoothstep(.75,.0,vY);c=uM*(ria*1.05+.045+gan*.28+smoothstep(-.18,-.3,vY)*.8);}else if(vL<1.5)c=uM*(ria*.35+.03);else if(vL<2.5)c=mix(uM,vec3(1.2,.35,.8),.6)*(.35+.6*ria);else if(vL<3.5)c=uM*(.16+.75*pow(.5+.5*sin(vY*5.+uT*3.),8.))*exp(vY*.35);else c=mix(uM,vec3(.9,.4,.9),.35)*(.10+.5*ria)*smoothstep(-2.4,-1.2,vY);
   gl_FragColor=vec4(c*exp(-vZ*uMo)*.75,1.);`, { uM: { value: V(...mau) }, uPh: { value: pha }, uMo: { value: .035 } }, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, dauV: 'attribute float aL;varying float vL,vY;uniform float uPh;', dauF: 'varying float vL,vY;uniform vec3 uM;uniform float uMo;' })
  const o = new THREE.Mesh(_sua, m); o.frustumCulled = false; return o
}

// Đàn cá xoáy: tọa độ tính trong shader theo số thứ tự
export function danCa(n, { tam = [0, 0, 0], u = {} } = {}) {
  const g0 = new THREE.SphereGeometry(1, 20, 12); g0.scale(.055, .10, .5); const duoi = new THREE.BufferGeometry(); duoi.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, -.44, 0, .15, -.72, 0, 0, -.60, 0, 0, -.44, 0, 0, -.60, 0, -.15, -.72, 0, .09, .08, 0, .19, -.10, 0, .08, -.16]), 3)); duoi.computeVertexNormals(); g0.deleteAttribute('uv')
  const g = gop([g0, duoi]), m = vatLieu(`float i=vId,a=h11(i+.5),b=h11(i*1.7+9.),c=h11(i*2.3+31.),e=h11(i*3.1+77.);
   float R=1.7+3.6*sqrt(b)+.5*sin(uT*.5+a*6.);float hh=(c-.5)*7.;R*=1.-.28*cos(hh*.55)+.10*sin(uT*.35+hh);float tq=1.15/(.6+R*.22);float g0=a*6.2832+uT*tq+.25*sin(uT*.7+e*6.3);
   vec3 tm=vec3(cos(g0)*R,hh+.35*sin(uT*.9+a*20.)+.25*sin(g0*3.),sin(g0)*R);vec3 f=normalize(vec3(-sin(g0),.10*cos(uT*.9+a*20.),cos(g0)));vec3 r=normalize(cross(vec3(0,1,0),f)),up=cross(f,r);
   float co=.62+.4*e;float uon=sin(uT*11.+e*50.+p.z*5.)*.07*smoothstep(.35,-.7,p.z);p.x+=uon;p=uTam+tm+(r*p.x+up*p.y+f*p.z)*co;n=normalize(r*n.x+up*n.y+f*n.z);M=mat4(1.);vC=vec3(position.y*10.,position.z,e);`,
    `float lg=vC.x;vec3 L=normalize(vec3(.25,1.,.2));vec3 R=reflect(-V,N);float vay=.8+.35*sin(vC.y*70.)*sin(lg*18.);vec3 bac=mix(vec3(.40,.50,.55),vec3(.05,.13,.20),smoothstep(.1,.6,lg));
   float sp=pow(sat(dot(R,L)),10.);vec3 c=bac*(.12+.5*sat(N.y*.5+.5))*vay*uAn+vec3(.75,.95,1.)*sp*1.5*vay*uAn+vec3(.5,.8,.9)*pow(sat(dot(R,normalize(vec3(-.6,.2,.8)))),30.)*uAn;float mat=smoothstep(.055,.035,length(vec2(vC.y-.40,lg*.1-.012)));c*=1.-.9*mat;
   c=mix(uNg,c,exp(-vZ*uMo));gl_FragColor=vec4(c,1.);`, { uTam: { value: V(...tam) }, uAn: { value: 1 }, uMo: { value: .035 }, uNg: { value: V(.01, .12, .19) }, ...u }, { side: THREE.DoubleSide, dauV: 'uniform vec3 uTam;', dauF: 'uniform float uAn,uMo;uniform vec3 uNg;' })
  const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; const I = new THREE.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, I); return o
}

// Mặt biển nhìn từ trên và từ dưới, tia nắng xuyên nước. uDo = hệ số tối theo độ sâu
export const matBien = u => nenSau(`uniform float uDo;uniform vec3 uNang;
float song(vec2 p){float t=uT;float h=0.;vec2 d=vec2(.8,.6);float a=.34,f=.42;for(int i=0;i<5;i++){float s=sin(dot(p,d)*f+t*sqrt(f*9.8)*.62+float(i)*1.7);h+=a*(1.-pow(abs(s*.5+.5-1.),1.4)*1.1);d=mat2(.6,.8,-.8,.6)*d;a*=.58;f*=1.72;p+=d*s*.16;}return h-.42;}
float tinh(vec2 p){return song(p)+.055*(fbm(vec3(p*1.6,uT*.7),4)-.5)+.02*(ns(vec3(p*7.,uT*1.4))-.5);}
vec3 troi(vec3 d){d.y=max(d.y,.005);vec3 c=mix(vec3(.52,.70,.86),vec3(.07,.22,.52),pow(d.y,.55));vec2 q=d.xz/(d.y+.16);float m=smoothstep(.48,.80,fbm(vec3(q*1.25,uT*.01),6));float s=dot(d,uNang);c=mix(c,vec3(1.05,1.02,.98)*(.72+.3*fbm(vec3(q*3.,1.),4)),m*.85*smoothstep(.0,.16,d.y));
 return c+vec3(1.,.86,.62)*(pow(sat(s),900.)*40.+pow(sat(s),40.)*.55+pow(sat(s),6.)*.16);}
vec3 nuoc(vec3 d,float y){float k=exp(min(y,0.)*uDo);vec3 c=mix(vec3(.001,.012,.040),vec3(.010,.17,.27),smoothstep(-.9,.55,d.y));c+=vec3(.10,.42,.46)*pow(sat(dot(d,normalize(vec3(uNang.x*.6,1.,uNang.z*.6)))),5.)*.75;return c*k;}
void main(){vec3 o=cameraPosition,d=normalize(vRay);float duoi=step(o.y,tinh(o.xz));float t=0.;bool trung=false;
 if(!(duoi<.5&&d.y>.12&&o.y>1.)&&!(duoi>.5&&d.y<-.02)){float s=duoi>.5?-1.:1.;for(int i=0;i<110;i++){vec3 p=o+d*t;float h=(p.y-song(p.xz))*s;if(h<.004*(1.+t*.06)){trung=true;break;}t+=h*.62;if(t>420.)break;if(o.y*s>1.2&&d.y*s>=0.&&h>2.)break;}}
 vec3 c;if(duoi<.5){if(!trung){c=troi(d);ghiXa();}else{vec3 p=o+d*t;ghiSau(p);vec2 e=vec2(.03+t*.0025,0.);float h=tinh(p.xz);vec3 n=normalize(vec3(h-tinh(p.xz+e.xy),e.x,h-tinh(p.xz+e.yx)));float F=.02+.98*pow(1.-sat(dot(n,-d)),5.);
   vec3 r=reflect(d,n);r.y=abs(r.y);vec3 sau=vec3(.004,.060,.100)+vec3(.02,.26,.25)*sat(h*.9+.28)*(.35+.65*sat(dot(uNang,-d)*.5+.5));c=mix(sau,troi(r),F);float bot=smoothstep(.30,.52,h+.18*fbm(vec3(p.xz*3.,uT*.4),4));c=mix(c,vec3(.85,.92,.95),bot*.75);c=mix(c,vec3(.50,.66,.80),1.-exp(-t*.006));}}
 else{float dd=trung?t:140.;vec3 ng=nuoc(d,o.y);if(trung){vec3 p=o+d*t;ghiSau(p);vec2 e=vec2(.03+t*.002,0.);float h=tinh(p.xz);vec3 n=normalize(vec3(h-tinh(p.xz+e.xy),e.x,h-tinh(p.xz+e.yx)));vec3 r=refract(d,-n,1.33);float F=pow(1.-sat(dot(n,d)),4.);
   vec3 s=dot(r,r)<.01?nuoc(reflect(d,-n),-1.)*1.2:mix(troi(r)*1.5,nuoc(reflect(d,-n),-1.),F);c=mix(ng,s*exp(min(o.y,0.)*uDo),exp(-t*vec3(.10,.034,.028)));}else{c=ng;ghiXa();}
  float tia=0.;float L=min(dd,46.);float j=jit();for(int i=0;i<22;i++){float q=(float(i)+j)/22.*L;vec3 p=o+d*q;if(p.y>0.)break;vec2 s=p.xz-uNang.xz/uNang.y*p.y;float k=fbm(vec3(s*.42,uT*.16),3);tia+=pow(sat(k*1.75-.52),2.4)*exp(p.y*.035)*exp(-q*.045);}
  c+=vec3(.20,.62,.66)*tia*L/22.*.115*exp(min(o.y,0.)*uDo)*(.3+.7*sat(dot(d,uNang)*.5+.6));}
 gl_FragColor=vec4(c,1.);}`, { uDo: { value: .02 }, uNang: { value: V(.38, .78, -.50).normalize() }, ...u })
