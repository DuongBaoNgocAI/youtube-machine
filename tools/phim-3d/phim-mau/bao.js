// Bên trong một cơn siêu bão. Đơn vị: km. Tâm bão ở gốc tọa độ, mặt đất là cầu bán kính 6371
import { THREE, V, May, khoa, den as denSang, kl, vl, hop, gop, phongChup, rng, STUDIO } from '../do-nghe.js'
import { em, kep, tron, nenKhung } from '../chung.js'
import { tauDo } from './ho-den.js'

// nhiễu 3D lặp được: R = khối mây (Perlin trộn Worley), G = Worley mịn, B = Perlin
let _n; export function nhieu() {
  if (_n) return _n; const N = 96, r = rng(41), d = new Uint8Array(N * N * N * 4)
  const wl = f => { const P = Array.from({ length: f * f * f }, () => [r(), r(), r()]); return (x, y, z) => { x *= f; y *= f; z *= f; const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z); let m = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const p = P[((a + i + f) % f) + f * (((b + j + f) % f) + f * ((c + k + f) % f))], u = a + i + p[0] - x, v = b + j + p[1] - y, w = c + k + p[2] - z, q = u * u + v * v + w * w; if (q < m) m = q } return 1 - Math.min(1, Math.sqrt(m)) } }
  const pl = f => { const G = Array.from({ length: f * f * f }, () => r.dir()), g = (a, b, c, u, v, w) => { const q = G[(a % f) + f * ((b % f) + f * (c % f))]; return q.x * u + q.y * v + q.z * w }, s = t => t * t * t * (t * (t * 6 - 15) + 10), l = (a, b, t) => a + (b - a) * t
    return (x, y, z) => { x *= f; y *= f; z *= f; const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), u = x - a, v = y - b, w = z - c, U = s(u), Q = s(v), W = s(w); return l(l(l(g(a, b, c, u, v, w), g(a + 1, b, c, u - 1, v, w), U), l(g(a, b + 1, c, u, v - 1, w), g(a + 1, b + 1, c, u - 1, v - 1, w), U), Q), l(l(g(a, b, c + 1, u, v, w - 1), g(a + 1, b, c + 1, u - 1, v, w - 1), U), l(g(a, b + 1, c + 1, u, v - 1, w - 1), g(a + 1, b + 1, c + 1, u - 1, v - 1, w - 1), U), Q), W) } }
  const p1 = pl(4), p2 = pl(8), p3 = pl(16), w1 = wl(5), w2 = wl(11), w3 = wl(22); let i = 0
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = x / N, b = y / N, c = z / N, p = .5 + .72 * (p1(a, b, c) + .5 * p2(a, b, c) + .25 * p3(a, b, c)), A = w1(a, b, c), B = w2(a, b, c), C = w3(a, b, c), w = A * .6 + B * .28 + C * .12; d[i++] = 255 * kep(p * .45 + w * .62 - .02); d[i++] = 255 * kep(B * .62 + C * .40); d[i++] = 255 * kep(p); d[i++] = 255 }
  const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return _n = t
}

const MAY = `uniform sampler3D uN;uniform vec3 uNang,uSet;uniform float uSk,uTq,uBuoc,uMau,uTo,uLo;uniform vec3 uO;
const float RD=6371.;
float cao(vec3 p){return p.y+dot(p.xz,p.xz)/(2.*RD+p.y);}
float rin(float y){return 14.5+.62*y+.062*y*y;}
float den(vec3 p,float ct){float y=p.y>200.||dot(p.xz,p.xz)>9e4?length(p+vec3(0.,RD,0.))-RD:cao(p);if(y<.05||y>16.6)return 0.;
 float r=length(p.xz);if(r>620.)return 0.;float g=uTq*7.5/(r+26.);vec2 q=rot(-g)*p.xz;float a=atan(q.y,q.x);
 vec3 k=vec3(q.x,y*1.25,q.y);float n0=texture(uN,k*.0031+.13).b,n1=texture(uN,k*.0150).r,n2=texture(uN,k*.0525+vec3(0.,-uTq*.006,0.)).r;
 float s=a-2.15*log(r/16.)+(n0-.5)*2.6;float b1=.5+.5*cos(s*2.),b2=.5+.5*cos(s*5.+1.+n1*3.);float band=sat(b1*.72+b2*.34);
 float xa=smoothstep(46.,125.,r);float che=mix(1.,smoothstep(.26,.80,band),xa)*smoothstep(470.,190.,r+(n0-.5)*300.);
 float w=rin(y)+(n2-.5)*5.5+(n1-.5)*4.;float trong=smoothstep(w,w+3.2,r);
 float top=mix(15.6-2.4*smoothstep(34.,24.,r),3.6+9.5*band*band,xa)+(n1-.5)*5.+(n2-.5)*4.5;
 float v=smoothstep(.35,1.3,y)*smoothstep(top,top-3.2,y);float d=che*trong*v;
 float n=n1*.36+n2*.64;d=sat((d-(1.-n)*.92)/.50);
 // mây tích nhỏ ngoài rìa và mây thấp trong mắt
 float th=smoothstep(.45,.75,y)*smoothstep(2.2,1.2,y);float mt=smoothstep(rin(0.)+1.,rin(0.)-6.,r);float ngoai=smoothstep(150.,260.,r);if(th*(mt+ngoai)>.01){float z=.55*texture(uN,k*vec3(.045,.05,.045)+n0*.7+.3).r+.45*texture(uN,vec3(q.x*.6+q.y*.8,y,q.y*.6-q.x*.8)*.0271+.41).r;float cum=mix(smoothstep(.50,.66,texture(uN,vec3(q.y,60.,q.x)*.0047).b)*smoothstep(620.,420.,r),1.,mt);d=max(d,cum*th*sat((z-mix(.60,.57,mt))*5.)*max(mt,ngoai*.8));}
 // màn mây ti tỏa ra ở đỉnh
 float ti=smoothstep(12.4,13.4,y)*smoothstep(15.4,14.4,y)*smoothstep(330.,90.,r+(n0-.5)*220.)*smoothstep(30.,48.,r);if(ti>.01){vec2 sq=rot(-g*.5+.9*log(r+1.))*p.xz;float z=texture(uN,vec3(sq.x*.006,.4,sq.y*.024)).b;d=max(d,ti*sat(z*2.4-.92)*.13);}
 if(d<=0.)return 0.;if(uLo>.01){vec3 g=p-uO;float dg=length(g);vec3 w=p+vec3(-uTq*1.1,0.,uTq*1.1);float z=texture(uN,w*vec3(.115,.16,.115)).r*.62+texture(uN,w*.37).r*.38;d*=mix(1.,.015+1.9*smoothstep(.50,.80,z)*(1.-.75*exp(-dg*dg*2.5)),uLo*exp(-dg*dg*.045));}
 if(ct>.01){float e=texture(uN,k*.205+vec3(uTq*.01)).g;float f=ct>.5?texture(uN,k*.83).g:.5;d=sat(d-(1.-d)*(.62*(1.-e)*.8+.26*(1.-f)*sat(ct*2.-1.))*min(1.,ct*2.));}
 return d;}
float bongMay(vec3 p,float j){float s=0.,h=.30;vec3 q=p;for(int i=0;i<6;i++){q=p+uNang*h*(1.+.5*j);s+=den(q,0.)*h*.62;h*=1.95;if(s>9.)break;}return s;}
float hg(float c,float g){return (1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.25;}
float sao(vec3 d){vec3 q=d*90.;vec3 c=floor(q);vec3 h=h33(c);vec3 g=normalize(c+.25+.5*h33(c+5.))-d;return h.x<.2?pow(h.y,6.)*3.*exp(-dot(g,g)/7e-7):0.;}
vec3 troi(vec3 o,vec3 d,float yo){vec3 c0=o+vec3(0.,RD,0.);float b=dot(c0,d);float h=yo;if(b<0.)h=max(0.,sqrt(max(0.,dot(c0,c0)-b*b))-RD);float up=dot(d,normalize(c0));float cot=exp(-h/8.5)*(b<0.?16.:1./(up+.0625));
 float s=dot(d,uNang);vec3 k=1.-exp(-cot*vec3(.055,.135,.33));vec3 c=k*mix(vec3(.62,.80,1.05),vec3(1.05,.86,.66),pow(sat(s*.5+.5),5.)*.7);c+=vec3(1.,.80,.56)*(pow(sat(s),1400.)*60.+pow(sat(s),60.)*.55*sat(cot)+pow(sat(s),9.)*.22*sat(cot));return c+sao(d)*exp(-cot*3.);}
void main(){vec3 o=cameraPosition,d=normalize(vRay);vec3 c0=o+vec3(0.,RD,0.);float yo=length(c0)-RD,b=dot(c0,d),dd=dot(c0,c0);
 float he=b*b-dd+RD*RD,hs=b*b-dd+(RD+16.6)*(RD+16.6);float tE=he>0.&&b<0.?-b-sqrt(he):-1.;float cosm=dot(d,uNang);
 vec3 nen;float tH=tE>0.?tE:1e6;vec3 haze=mix(vec3(.30,.47,.72),vec3(.80,.72,.64),pow(sat(cosm*.5+.5),4.))*uMau;
 if(tE>0.){vec3 p=o+d*tE;vec3 n=normalize(p+vec3(0.,RD,0.));float r=length(p.xz);float ct=exp(-tE*.05);vec2 q=p.xz;float t1=uT*.5;
  vec2 s=vec2(0.);float A=.16;for(int i=0;i<4;i++){float f=i==0?1.3:i==1?3.7:i==2?9.:24.;float at=exp(-tE*f*.05);float e=.05/f;float h0=ns(vec3(q*f,t1*sqrt(f)));s+=A*at*vec2(ns(vec3(q*f+vec2(e*f,0.),t1*sqrt(f)))-h0,ns(vec3(q*f+vec2(0.,e*f),t1*sqrt(f)))-h0)/(e*f)*.8;A*=.85;}
  n=normalize(n-vec3(s.x,0.,s.y));float F=.02+.98*pow(1.-sat(dot(n,-d)),5.);vec3 rf=reflect(d,n);rf.y=abs(rf.y);vec3 bien=vec3(.004,.022,.050)+vec3(.0,.020,.026)*smoothstep(400.,0.,r);
  vec3 h=normalize(uNang-d);float gl=pow(sat(dot(n,h)),mix(60.,420.,ct))*mix(.35,3.,ct);float sh=exp(-bongMay(p+n*.05,.5)*1.4);
  nen=bien*(.35+.9*sh)+F*troi(p,rf,.1)*(.35+.4*sh)*.8+vec3(1.,.82,.58)*gl*sh*.55;float bot=smoothstep(.60,.78,fbm(vec3(q*5.,uT*.3),4))*ct*smoothstep(4.,15.,r);nen=mix(nen,vec3(.62,.68,.72)*(.3+.7*sh),bot*.28);
  nen=mix(nen,haze,(1.-exp(-tE*mix(.010,.0011,smoothstep(20.,200.,yo))))*mix(1.,.32,smoothstep(60.,400.,yo)));nen+=vec3(.05,.12,.26)*pow(1.-sat(dot(normalize(p+vec3(0.,RD,0.)),-d)),3.5)*smoothstep(60.,300.,yo)*1.6;}
 else nen=troi(o,d,yo)*uMau;
 vec3 col=vec3(0.);float T=1.;float tm=0.;
 if(hs>0.){float t0=max(0.,-b-sqrt(hs)),t1=min(tH,-b+sqrt(hs));if(yo>16.6&&b>0.)t1=-1.;t1=min(t1,150.+max(0.,yo-13.5)*110.);if(t1>t0){
  float j=jit();float ph=mix(hg(cosm,.62),hg(cosm,-.22),.42)*1.0+.055;float t=t0;float dt=uBuoc;float L=t1-t0;float kh=max(L/170.,uBuoc);t+=kh*j;float tr=0.;float cam=0.;
  for(int i=0;i<150;i++){if(t>t1||T<.012)break;vec3 p=o+d*t;float bu=max(uBuoc*(1.+.055*(t-t0)),L/300.);float ct=sat(1.25-t*.010);float D=den(p,ct);
   if(D>.004){if(tr<.5){tr=1.;t-=bu*1.4;t=max(t,t0);continue;}float y=length(p+vec3(0.,RD,0.))-RD;float od=D*bu*1.55;float bg=bongMay(p,j);float bot=1.-exp(-D*5.);
    vec3 ng=vec3(1.,.87,.70)*(exp(-bg*1.05)*ph*7.2+exp(-bg*.24)*.40*(.5+.5*cosm*.5))*mix(.55,1.,bot);vec3 mt=mix(vec3(.10,.145,.215),vec3(.40,.53,.72),smoothstep(1.,15.,y))*.56*exp(-D*.35);
    vec3 S=(ng+mt)*uMau;if(uSk>.001){vec3 l=uSet-p;float q=dot(l,l);S+=vec3(.55,.50,1.15)*uSk*(.8/(.22+q*.16))*exp(-sqrt(q)*.16)*(.35+D);}
    S=mix(S*uTo,haze*uTo,(1.-exp(-t*.006))*smoothstep(330.,60.,yo)*.55);float h=exp(-od);col+=T*(1.-h)*S;T*=h;t+=bu;}
   else{tr=0.;t+=max(kh,bu*2.1);}}
 }}
 col+=T*nen;gl_FragColor=vec4(min(col,vec3(30.)),1.);}`

// Máy bay săn bão bốn cánh quạt. Đơn vị mét, thu nhỏ khi đặt vào cảnh
function mayBay() {
  const G = new THREE.Group(), tr = vl([.82, .84, .86], .28, .05, { clearcoat: .8 }), xanh = vl([.02, .09, .30], .3, .1, { clearcoat: .8 }), xam = kl([.42, .44, .47], .4, .6), toi = kl([.03, .03, .035], .3, .3)
  const m = (g, mt, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, mt); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; G.add(o); return o }
  const p = [[0, 17.6], [.5, 17.4], [1.0, 16.7], [1.45, 15.4], [1.72, 13.6], [1.75, 11], [1.75, -5], [1.6, -9], [1.15, -13], [.55, -16.6], [.12, -18], [0, -18]].map(([a, b]) => new THREE.Vector2(a, b)); m(new THREE.LatheGeometry(p.reverse(), 40), tr, 0, 0, 0, Math.PI / 2)
  m(new THREE.CylinderGeometry(1.77, 1.77, 17, 40, 1, true, 1.25, .28), xanh, 0, 0, 3, Math.PI / 2); m(new THREE.CylinderGeometry(1.77, 1.77, 17, 40, 1, true, Math.PI * 2 - 1.53, .28), xanh, 0, 0, 3, Math.PI / 2); m(new THREE.CylinderGeometry(.22, .13, 5, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .4 }), 0, -.1, 19.6, Math.PI / 2); m(new THREE.SphereGeometry(1, 24, 14), toi, 0, .92, 14.6).scale.set(1.18, .62, 1.3)
  const canh = (L, c0, c1, d, day) => { const s = new THREE.Shape(); s.moveTo(0, -c0 / 2); s.lineTo(L, -c1 / 2 - d); s.lineTo(L, c1 / 2 - d); s.lineTo(0, c0 / 2); const g = new THREE.ExtrudeGeometry(s, { depth: day, bevelEnabled: true, bevelThickness: day * .45, bevelSize: .16, bevelSegments: 4 }); g.rotateX(Math.PI / 2); return g }
  for (const s of [-1, 1]) {
    const w = m(canh(15.2, 5, 2.1, .7, .26), tr, 0, -.65, 2.2, 0, 0, s * .06); w.scale.x = s; const h = m(canh(6, 2.6, 1.3, .5, .14), tr, 0, .5, -15.2, 0, 0, s * .1); h.scale.x = s; w.material = h.material = w.material.clone(); w.material.side = THREE.DoubleSide
    for (const x of [4.8, 9.4]) { const y = -.5 + x * .06; m(new THREE.CapsuleGeometry(.62, 4.2, 10, 24), tr, s * x, y, 4.2, Math.PI / 2); m(new THREE.ConeGeometry(.34, 1, 20), toi, s * x, y, 7.4, Math.PI / 2); const c = new THREE.Group(); c.position.set(s * x, y, 7.25); G.add(c); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(hop(.30, 2.0, .06, .02), toi); b.position.y = 1.05; const k = new THREE.Group(); k.rotation.z = i * Math.PI / 2; b.rotation.y = .5; k.add(b); c.add(k) } (G.quat ||= []).push(c); const dia = new THREE.Mesh(new THREE.CircleGeometry(2.05, 40), new THREE.MeshBasicMaterial({ color: 0x9aa4b0, transparent: true, opacity: .10, side: THREE.DoubleSide, depthWrite: false })); dia.position.copy(c.position); G.add(dia) }
    const den1 = m(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshBasicMaterial({ color: s < 0 ? new THREE.Color(9, .3, .2) : new THREE.Color(.2, 8, 1) }), s * 15.3, .28, 1.6); den1.castShadow = false
  }
  const du = canh(5.6, 4.2, 2.0, 1.6, .16); du.rotateZ(Math.PI / 2); const o = m(du, xanh, -.1, .9, -14.6); o.material = xanh.clone(); o.material.side = THREE.DoubleSide; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) m(new THREE.SphereGeometry(.22, 10, 8), toi, s * 1.62, .52, 9 - i * 2).scale.set(.4, 1, .8)
  m(new THREE.CapsuleGeometry(1.35, 1.8, 10, 24), xam, 0, -1.75, 4, Math.PI / 2).scale.set(1, 1, .6); return G
}
const mua = n => { const r = rng(8), P = [], K = []; for (let i = 0; i < n; i++) { const a = [r(), r(), r()], k = r(); P.push(...a, ...a); K.push(k, 0, k, 1) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(K), 2))
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uV: { value: V() }, uM: { value: 0 }, uB: { value: .06 } }, vertexShader: `attribute vec2 aK;uniform float uT,uB,uM;uniform vec3 uV;varying float vA;void main(){vec3 c=(inverse(viewMatrix)*vec4(0.,0.,0.,1.)).xyz;vec3 p=position*uB+uV*uT*(.8+.4*aK.x);p=mod(p-c+uB*.5,uB)-uB*.5;float l=length(p);p+=c+uV*.018*aK.y;vA=uM*smoothstep(uB*.5,uB*.3,l)*smoothstep(.002,.008,l)*(.3+.7*aK.x)*(1.-aK.y*.6);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `varying float vA;void main(){gl_FragColor=vec4(vec3(.55,.62,.75)*vA,1.);}` }); const o = new THREE.LineSegments(g, m); o.frustumCulled = false; return o }
// tia sét phân nhánh
function set(seed) { const r = rng(seed), g = [], nh = (p, h, L, w, sau) => { const pt = [p.clone()]; let q = p.clone(); const n = 14; for (let i = 0; i < n; i++) { q = q.clone().addScaledVector(h, L / n).add(V(r() - .5, (r() - .5) * .5, r() - .5).multiplyScalar(L * .085)); pt.push(q); if (sau < 2 && r() < .34) nh(q, h.clone().add(V((r() - .5) * 1.8, (r() - .5) * .6, (r() - .5) * 1.8)).normalize(), L * (.2 + .25 * r()), w * .45, sau + 1) } g.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt, false, 'catmullrom', .05), 70, w, 6)) }; nh(V(), V(.15, -1, .1).normalize(), 5.5, .020, 0); const o = new THREE.Mesh(gop(g), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); o.frustumCulled = false; return o }

const NANG = V(.62, .50, -.60).normalize()
// Lịch sét trong thành mắt bão: [giây, độ sáng, x, y, z so với máy bay]
export const SET = [[22.7, 1, -5, 2.5, -7], [24.2, .7, 5, 3, -8], [25.4, 1.3, -2.5, 3, -6], [26.9, .8, 5, 1, -9], [27.7, 1.2, -5, 2, -6], [28.9, 1.5, -3.2, 3.4, -6.5], [30.1, .9, -4, 3, -8]]
export const nhay = (t, a) => { const x = t - a; return x < 0 || x > .75 ? 0 : (x < .05 ? 1 : x < .11 ? .25 : x < .17 ? .9 : Math.exp(-(x - .17) * 7) * .6) }
const HUONG = V(-.70, 0, -.71).normalize(), Y0 = Math.atan2(HUONG.x, HUONG.z), DOC = V(0, 1, 0)
// Một đường máy duy nhất, ba chặng nối trơn vào nhau: từ quỹ đạo xuống, bay cạnh máy bay, rồi vút lên
const XUONG = [[0, 260, 980, 1250, 40, 0, 60, 46], [5.2, 155, 660, 890, 22, 0, 24, 46], [10, 78, 265, 392, 2, 0, 0, 48], [13.4, 72, 96, 196, -5, 3, -8, 51], [16.4, 72, 38, 112, -8, 6, -10, 53], [19, 56, 20.5, 64, -14, 8, -16, 53], [21, 40, 13, 42, -10, 5, -12, 52], [23, 31, 6, 31, -20, 4, -20, 50]]
const CANHBAY = [[20, .30, .10, .16], [23, .066, .018, .036], [26.6, .040, .010, -.040], [30.4, .016, .016, -.072], [33.6, .060, .020, -.048], [36.8, .105, .013, .050], [40.2, .50, .09, .27], [43.6, 1.9, .5, .85], [46, 3, .8, 1.4]]
const LEN = [[41, 1, 4.4, 1, -14, 6.5, -14, 62], [44, 1.6, 3.2, 4, -14, 6.5, -14, 62], [46.4, 3, 1.25, 8, -14, 6.5, -14, 60], [48.8, 4, 4.6, 11.5, -14, 7, -15, 58], [51, 9, 22, 30, -7, 5, -9, 56], [53.6, 34, 118, 146, -1, 1, -6, 54], [58, 170, 900, 1080, 10, 0, 20, 52]]
function mot() {
  const S = new THREE.Scene(), cam = May(46, .002, 60), u = { uN: { value: nhieu() }, uNang: { value: NANG }, uSet: { value: V() }, uSk: { value: 0 }, uTq: { value: 0 }, uBuoc: { value: .3 }, uMau: { value: 1 }, uTo: { value: 1 }, uLo: { value: 0 }, uO: { value: V() } }; S.add(nenKhung(MAY, u))
  S.environment = phongChup({ nen: [.10, .15, .22], den: [[14, 11, -14, 9, 9, [1, .86, .68], 14], [0, 26, 0, 44, 44, [.45, .62, .95], .8], [0, -24, 0, 44, 44, [.30, .36, .42], .6]] }); const n = denSang(S, NANG.clone().multiplyScalar(10).toArray(), [1, .88, .72], 3.2)
  const m = mayBay(); m.scale.setScalar(.001); S.add(m); S.fog = new THREE.FogExp2(new THREE.Color(.05, .065, .09), 0); const ve = tauDo(); S.add(ve); const mu = mua(5200); S.add(mu); const tia = SET.map((_, i) => { const o = set(30 + i * 3); S.add(o); return o })
  return { S, cam, moc: [], dof: 0, cap(q, t, _k, T) {
    const f = v => V(...v).applyQuaternion(cam.quaternion), trong = em(20.2, 22.4, T) * (1 - em(29.8, 32.2, T)), lac = em(21.5, 23, T) * (1 - em(29.6, 31.6, T)); u.uTq.value = 7 + T * .30
    // máy bay
    const r = khoa([[20, 43], [23, 40.5], [27, 34], [30.4, 26.5], [33.6, 19], [38, 9], [44, -4], [52, -20]], T)[0], P = HUONG.clone().multiplyScalar(-r).setY(5.2 + .4 * em(31, 44, T) + lac * (.02 * Math.sin(T * 2.1) + .012 * Math.sin(T * 5.3))); m.position.copy(P); m.rotation.set(.05 * lac * Math.sin(T * 2.7), Y0 + .5 * em(35, 45, T), lac * (.16 * Math.sin(T * 1.5) + .05 * Math.sin(T * 6.1)) - .30 * em(35, 39, T)); m.updateMatrixWorld(); m.visible = T > 19.5 && T < 48; m.quat.forEach(c => { c.rotation.z = T * 37 })
    // ba chặng máy quay, hòa vị trí và hướng nhìn
    const rg = (a, b) => lac * (Math.sin(T * 23 + a) + Math.sin(T * 37 + b)) * .00035, a = khoa(XUONG, T), c = khoa(CANHBAY, T), l = khoa(LEN, T), k1 = em(19.6, 23, T), k2 = em(41.4, 46.4, T)
    const pa = V(a[0], a[1], a[2]), da = V(a[3], a[4], a[5]).sub(pa).normalize(), pb = V(c[0] + rg(1, 2), c[1] + rg(3, 4), c[2]).applyAxisAngle(DOC, Y0).add(P), nb = P.clone().addScaledVector(HUONG, tron(.014, 0, em(32, 38, T))); nb.y += em(38, 44, T) * .7; const db = nb.sub(pb).normalize(), pc = V(l[0], l[1], l[2]), dc = V(l[3], l[4], l[5]).sub(pc).normalize()
    const p = pa.lerp(pb, 1 - Math.pow(1 - k1, 3)).lerp(pc, k2), d = da.lerp(db, k1).normalize().lerp(dc, k2).normalize(); cam.position.copy(p); cam.up.set(tron(-.08, .05 * lac * Math.sin(T * 1.3), k1) + .04 * k2, 1, 0); cam.lookAt(p.clone().add(d)); cam.fov = tron(tron(a[6], khoa([[23, 50], [31, 54], [35, 61], [44, 62]], T)[0], k1), l[6], k2)
    u.uBuoc.value = Math.exp(khoa([[0, Math.log(.30)], [10, Math.log(.26)], [18, Math.log(.17)], [22, Math.log(.08)], [30, Math.log(.08)], [34, Math.log(.14)], [48, Math.log(.17)], [58, Math.log(.28)]], T)[0])
    // vệ tinh trôi ra khỏi khung
    ve.visible = T < 12; const v = khoa([[0, -1.15, .10, -2.6], [6, -2.5, 1.0, -3.6], [12, -7, 2.8, -4.6]], T); ve.position.copy(p).add(f(v)); ve.scale.setScalar(.24); ve.rotation.set(.3 + T * .03, .8 + T * .05, .5); ve.den.visible = Math.floor(T * 1.4) % 2 === 0
    // sét, ánh sáng, mưa
    let s = 0; tia.forEach((o, i) => { const [t0, g, x, y, z] = SET[i], n = nhay(T, t0) * g; o.visible = n > .02; if (n > s) { s = n; u.uSet.value.copy(P).add(f([x, y - 2, z])) } if (o.visible) { o.position.copy(P).add(f([x, y, z])); o.material.color.setRGB(7 * n, 6.5 * n, 13 * n) } })
    u.uSk.value = 11 * s; u.uLo.value = em(20.6, 22.4, T) * (1 - em(31.2, 33, T)); u.uO.value.copy(p); u.uMau.value = tron(1, .62, trong); u.uTo.value = tron(1, .62, trong); n.intensity = tron(3.1, .25, trong) + s * .8; S.environmentIntensity = tron(1, .45, trong) + s * .8; S.fog.density = 3 * trong; mu.visible = lac > .01; mu.material.uniforms.uM.value = (.20 + .5 * s) * lac; mu.material.uniforms.uV.value.set(-HUONG.x * .16 + .05, -.05, -HUONG.z * .16); this.cao = p.y
  } }
}
const CAO = [[0, 980], [5.2, 660], [10, 265], [13.4, 96], [16.4, 38], [19, 20.5], [21, 11], [22.6, 5.3], [31, 5.2], [40, 5.7], [44, 4.2], [46.4, 1.25], [48.8, 4.6], [51, 22], [53.6, 118], [58, 900]].map(k => [k[0], Math.log2(k[1])]), caoT = T => 2 ** khoa(CAO, T)[0]
const so = v => v >= 10 ? Math.round(v).toString() : v.toFixed(1).replace('.', ',')
export default {
  DAI: 58, noi: 'tan', LICH: [['mot', 0, 58]], CANH: { mot }, bloom: { strength: .22, radius: .6, threshold: 1.1 },
  thuoc: { gia: T => Math.log2(caoT(T)), buoc: 1, px: 72, min: -1, chu: v => so(2 ** v), to: v => so(2 ** v) + ' km', phu: () => 'độ cao' },
  NHAN: [[.8, 5, 'Siêu bão nhìn từ quỹ đạo', 'Vùng mây có thể rộng hơn 500 km'], [5.6, 10, 'Xoáy ngược chiều kim đồng hồ', 'Đó là chiều xoay của bão ở bán cầu Bắc'], [11, 15.2, 'Những dải mây xoắn', 'Mây dông cuốn dần về phía tâm'], [15.8, 19.6, 'Bức tường mây', 'Cao khoảng 15 km, hơn cả độ cao máy bay chở khách'],
    [20.8, 25.4, 'Xuyên qua thành mắt bão', 'Máy bay nghiên cứu vẫn bay vào đây để đo gió'], [26, 30.4, 'Nơi gió mạnh nhất', 'Bão cấp 5 theo thang Mỹ có gió từ 252 km/h'], [32.2, 37, 'Mắt bão', 'Gió gần như lặng, trời quang'], [37.8, 43, 'Đấu trường mây', 'Mắt bão thường rộng 30 đến 65 km'],
    [45, 49.4, 'Nhiên liệu của bão', 'Nước biển ấm, thường từ 26°C trở lên'], [51.8, 56.8, 'Bình yên chỉ là tạm thời', 'Mắt bão đi qua, gió đổi chiều và mạnh trở lại']],
}
