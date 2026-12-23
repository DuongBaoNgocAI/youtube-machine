// Lặn xuống đáy vực Mariana
import { THREE, V, May, khoa, den, kl, vl, lap, phongChup, rng, gop } from '../do-nghe.js'
import { em, kep, tron, nenKhung, vatLieu, diemSang } from '../chung.js'
import { tauLan, tuyet, chum, uDen, sua, danCa, matBien, nenSau, capVP } from './bien.js'
import { caCanCau } from './ca-can-cau.js'

const SANG = [[0, 30, 0, 40, 40, [.45, .85, 1], 1.6], [-20, 8, 14, 14, 14, [.2, .55, .7], .8], [16, 4, -18, 14, 20, [.1, .4, .6], .7]]
// Gắn đèn vào mũi tàu: cập nhật vị trí, hướng, độ sáng
function gan(S, tau, { dai = 26, goc = .36, manh = 900 } = {}) {
  const u = uDen(), C = chum(u, dai, goc); S.add(C); const sp = new THREE.SpotLight(new THREE.Color(.75, .92, 1), 0, 90, goc * 1.15, .6, 1.7); S.add(sp, sp.target); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -.0006; sp.shadow.camera.near = .6
  const q = new THREE.Quaternion(); return { u, dat(k, lech = 0) { tau.updateMatrixWorld(); const p = V(0, 1.42, 1.3).applyMatrix4(tau.matrixWorld); tau.getWorldQuaternion(q); const h = V(0, -Math.sin(lech), Math.cos(lech)).applyQuaternion(q); u.uL.value.copy(p); u.uLd.value.copy(h); u.uLk.value = k; C.position.copy(p); C.quaternion.setFromUnitVectors(V(0, 0, 1), h); sp.position.copy(p); sp.target.position.copy(p).addScaledVector(h, 10); sp.target.updateMatrixWorld(); sp.intensity = manh * k; tau.bat(k); tau.quat.forEach((c, i) => { c.rotation.z = this.t * 14 + i }) }, t: 0 }
}
const bot = (n, cao = 6) => { const r = rng(3), P = [], M = [], K_ = []; for (let i = 0; i < n; i++) { P.push((r() - .5) * 2.4, r() * cao, (r() - .5) * 3.6); M.push(.5, .8, .9); K_.push(.012 + .05 * Math.pow(r(), 3)) } return diemSang(P, M, K_, { px: 1, max: 22, u: { uMn: { value: 1 } }, dau: 'uniform float uMn;', vert: `float sd=h11(aK*7.7e4);float c=${cao.toFixed(1)};p.y=mod(p.y+uT*(1.2+sd),c);p.x+=.2*sin(uT*3.+sd*40.+p.y*2.);A=uMn*.55*smoothstep(c,c*.4,p.y);` }) }

// Một đường máy chung cho cả phim, tính theo tàu lặn: [giây, máy (x,y,z), điểm nhìn (x,y,z), chúi, quay]
const TAU1 = [[7.2, 5.4, .6, 10.2, 0, 0, 0, .12, .85], [10, 3.2, -1.6, 10.4, .8, .1, -.6, .15, 1.02], [13, 1.4, -2.4, 9.8, 2.2, -.2, -1.5, .16, 1.15], [16, 4.2, -1.2, 10.6, 2.6, .0, -1.2, .16, 1.15], [19, 8.4, .5, 12.6, 4.2, -.8, .1, .15, 1.32], [23, 9.4, 1.6, 12.4, 4.6, .6, 1.0, .14, 1.42], [27, 9.1, 1.7, 10.4, 5.0, 1.9, 1.7, .14, 1.30], [29.5, 8.9, 1.8, 9.6, 5.1, 2.1, 1.9, .14, 1.25]]
const TAU2 = [[38.8, 4.8, 5.2, 11.6, -2.2, -1.7, -1, .30, -1.25], [42.6, 2.9, 3.6, 10.6, -1.5, -1.2, -1.8, .42, -1.0], [45, .4, 3.7, 10.2, .2, -1.4, -1.6, .44, .2], [47.4, -2.2, 3.4, 10.6, 1.5, -1.6, -.7, .40, 1.0], [50, -.6, 1.0, 11.0, 1.4, -1.0, .7, .20, 1.05], [52.3, 1.6, .05, 10.4, 1.2, -.15, 2.0, .02, .95]]
const theo = (bang, T, cam, tau, bien, x = 0) => { const k = khoa(bang, T), p = tau.position; tau.rotation.set(k[6], k[7], .04 * Math.sin(T * .9)); const a = V(p.x + k[0], p.y + k[1], p.z + k[2]), b = V(p.x + k[3], p.y + k[4], p.z + k[5]); if (bien) { a.lerp(V(...bien.slice(0, 3)), x); b.lerp(V(...bien.slice(3)), x) } cam.position.copy(a); cam.up.set(.04 * Math.sin(T * .55), 1, 0); cam.lookAt(b); cam.fov = khoa([[0, 58], [12, 59], [20, 51], [30, 50], [38, 57], [46, 57], [52.5, 46], [64, 46]], T)[0] }
const Y1 = T => khoa([[4.2, 0], [5.6, -.9], [7.2, -3.9], [9.2, -7.2], [13.5, -12.8], [18, -17.4], [21, -20.4]], T)[0], X1 = T => tron(-.4, 1.2, em(7, 19, T)), Z1 = T => tron(-1.6, 1.6, em(7, 19, T)), ti = (T, a, b) => (T - a) / (b - a)
// 1. Mặt biển
function matNuoc() {
  const S = new THREE.Scene(), cam = May(58, .1, 900), B = matBien({ uDo: { value: .006 } }); S.add(B); capVP(B); S.environment = phongChup({ nen: [.20, .30, .42], den: [[8, 22, -14, 10, 10, [1, .9, .7], 14], [0, 30, 0, 50, 50, [.5, .7, 1], .9]] }); const nang = den(S, [12, 25, -16], [1, .93, .8], 3.4, { bong: 2048, co: 5, xa: 80 }), tau = tauLan(); S.add(tau); const bo = bot(260, 5); S.add(bo); S.fog = new THREE.FogExp2(new THREE.Color(.012, .17, .26), 0)
  return { S, cam, moc: [], dof: 0, cap(_q, t, _k, T) {
    const q = ti(T, 0, 8.4), c = khoa([[0, 9, 3.4, 15], [.35, 6.5, 1.9, 11], [.60, 5.4, .55, 8.8], [.70, 5.2, -.65, 8.4], [1, 5.0, -4.2, 8.6]], q); const y = Y1(T) + (.05 + .16 * Math.sin(t * 1.4)) * (1 - em(3.8, 5.4, T)); tau.position.set(X1(T), y, Z1(T)); theo(TAU1, T, cam, tau, [c[0], c[1], c[2], -.4, tron(.9, y, em(.4, .8, q)), -1.6], 1 - em(5.0, 7.3, T)); tau.rotation.x += .05 * Math.sin(t * 1.1) * (1 - em(4, 6, T))
    const d = cam.position.y < -.05; S.fog.density = d ? .045 : 0; S.environmentIntensity = d ? .55 : 1; nang.intensity = d ? 1.8 : 3.4; bo.position.set(X1(T), y - .6, Z1(T)); bo.material.uniforms.uMn.value = em(.5, .62, q); tau.quat.forEach((x, i) => { x.rotation.z = t * 12 + i }); tau.bat(.25)
  } }
}
// 2. Tầng nắng: đàn cá, tia sáng
function nang() {
  const S = new THREE.Scene(), cam = May(60, .1, 400), mau = V(.010, .125, .20), B = matBien({ uDo: { value: .010 } }); S.add(B); capVP(B); S.environment = phongChup({ nen: [.02, .10, .15], den: SANG }); S.fog = new THREE.FogExp2(new THREE.Color(...mau), .034); den(S, [6, 25, -8], [.55, .95, 1], 4.2, { bong: 2048, co: 6, xa: 60 }); den(S, [2, -6, 20], [.35, .85, 1], 1.5); S.environmentIntensity = 1.5
  const tau = tauLan(); S.add(tau); const bo = bot(200, 6); S.add(bo); const ca = danCa(2600, { tam: [5, -14, -6], u: { uNg: { value: mau }, uAn: { value: 1.15 } } }); S.add(ca); const D = gan(S, tau, { dai: 14, manh: 120 }), T = tuyet(5000, 22, { nen: .10, u: D.u }); S.add(T)
  const KQ = { S, cam, moc: [], dof: 0, cap(q, t, _k, T) {
    D.t = t; tau.position.set(X1(T), Y1(T), Z1(T)); bo.position.copy(tau.position).y += 1; D.dat(tron(.30, .55, em(14, 19, T)))
    theo(TAU1, T, cam, tau); KQ.sang = 1 - .62 * em(16.8, 20, T)
  } }; return KQ
}
// nền tối dần cho tầng giữa và tầng tối
const nenToi = (tren, duoi) => nenKhung(`void main(){vec3 d=normalize(vRay);float n=fbm(d*2.2+vec3(0.,-uT*.03,0.),4);vec3 c=mix(vec3(${duoi}),vec3(${tren}),pow(sat(d.y*.5+.5),2.2))*(.7+.6*n);gl_FragColor=vec4(c,1.);}`)
// 3. Vùng chạng vạng: sứa và sứa ống
function changVang() {
  const S = new THREE.Scene(), cam = May(50, .1, 200); S.add(nenToi('.006,.070,.135', '.0004,.004,.012')); S.environment = phongChup({ nen: [.004, .020, .036], den: SANG.map(d => [...d.slice(0, 6), d[6] * .35]) }); S.fog = new THREE.FogExp2(new THREE.Color(.0015, .018, .040), .040); S.environmentIntensity = 2.2; den(S, [2, 14, 16], [.35, .62, 1], 1.6)
  const tau = tauLan(); S.add(tau); const D = gan(S, tau, { dai: 30, manh: 700 }); S.add(tuyet(7000, 26, { nen: .035, u: D.u })); const r = rng(14), ds = []
  const mau = [[.20, .55, 1.25], [.75, .30, 1.15], [.18, .85, 1.05], [1.1, .38, .75]]
  for (const [x, y, z, s, m] of [[2.6, .7, 3.6, 1.0, 0], [-3.4, 2.4, 1.0, .62, 1], [6.6, 3.0, -2.2, .85, 2], [5.4, -2.5, .8, .5, 3], [-6.5, -1.5, -4, .7, 0], [1.2, 4.8, -5, .75, 1], [9.5, .2, -7, 1.1, 0], [-1.5, -3.8, 2.4, .42, 2], [12, 5, -9, .9, 3], [-9, 4, -8, .9, 2]]) { const o = sua(mau[m], r() * 6); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.set((r() - .5) * .8, r() * 6, (r() - .5) * .8); o.goc = o.position.clone(); ds.push(o); S.add(o) }
  const troi = new THREE.Group(); S.add(troi) // cả đàn trôi vút lên khi tàu chìm nhanh hơn
  const pt = []; for (let i = 0; i <= 60; i++) { const s = i / 60; pt.push(V(-10 + s * 26, 2.6 + 2.4 * Math.sin(s * 5.2) - s * 2.0, -9 + 4 * Math.cos(s * 6.4))) } const cr = new THREE.CatmullRomCurve3(pt), og = new THREE.TubeGeometry(cr, 500, .05, 8)
  troi.add(new THREE.Mesh(og, vatLieu('p.y+=.35*sin(uT*.8+p.x*.5);p.z+=.3*cos(uT*.7+p.x*.6);', `float x=pow(.5+.5*sin(vO.x*1.1-uT*4.),5.);gl_FragColor=vec4(mix(vec3(.10,.50,1.1),vec3(.5,.9,1.4),x)*(.30+1.3*x)*exp(-vZ*.03),1.);`, {}, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })))
  const P = [], M = [], K_ = []; for (let i = 0; i < 16000; i++) { const s = r(), p = cr.getPointAt(s), a = r() * 6.28, d = Math.pow(r(), .7), L = i % 5 ? .34 : 1.7; P.push(p.x + Math.cos(a) * d * L * .5, p.y - (i % 5 ? Math.sin(a) * d * L : d * L), p.z + Math.sin(a) * d * L * .5); const k = i % 5 ? .55 : .20; M.push(.15 * k, .62 * k, 1.25 * k); K_.push(i % 5 ? .018 : .010) }
  troi.add(diemSang(P, M, K_, { px: 1, max: 8, vert: `float x0=p.x;p.y+=.35*sin(uT*.8+p.x*.5);p.z+=.3*cos(uT*.7+p.x*.6);A=exp(-length((viewMatrix*vec4(p,1.)).xyz)*.03)*(.5+2.*pow(.5+.5*sin(x0*1.1-uT*4.),5.));` }))
  const KQ = { S, cam, moc: [], dof: 0, cap(q, t, _k, T) {
    q = ti(T, 17.8, 28.9); D.t = t; tau.position.set(tron(-7.5, -3.6, q), tron(4.0, -1.2, q), tron(-3.0, -2.4, q)); const tat = em(27.2, 28.2, T); theo(TAU1, T, cam, tau); D.dat(tron(.55, 1, em(19, 21, T)) * (1 - tat), .06); KQ.sang = 1 - .55 * em(27, 29, T); const len = 15 * Math.pow(kep((T - 25.4) / 3.6), 2); troi.position.y = len
    ds.forEach((o, i) => { o.position.y = o.goc.y + len + t * .16 + .16 * Math.sin(t * 1.9 + i * 2); o.position.x = o.goc.x + .2 * Math.sin(t * .4 + i); o.updateMatrixWorld() })
  } }; return KQ
}
// 4. Vùng nửa đêm: cá cần câu
function nuaDem() {
  const S = new THREE.Scene(), cam = May(42, .05, 120), D = uDen(), ca = caCanCau({ uL: D.uL, uLd: D.uLd, uLk: { value: 0 }, uMo: { value: 1 }, uCau: { value: 0 } }), u = ca.material.uniforms; S.add(ca); capVP(ca); S.add(tuyet(6000, 12, { nen: .016, co: .006, u: D, roi: .05 }))
  // đốm phát quang sinh học
  const r = rng(6), P = [], M = [], K_ = []; for (let i = 0; i < 900; i++) { P.push((r() - .5) * 26, (r() - .5) * 14, -2 - r() * 18); const b = r() < .75; M.push(b ? .05 : .15, b ? .7 : 1, b ? 1.3 : .35); K_.push(.012 + .035 * Math.pow(r(), 3)) } S.add(diemSang(P, M, K_, { px: 1, max: 12, vert: `float sd=h11(aK*6.1e4+position.x);p+=vec3(sin(uT*.4+sd*40.),cos(uT*.3+sd*60.),0.)*.4;A=1.6*pow(.5+.5*sin(uT*(.8+sd*1.5)+sd*80.),9.);` }))
  const KQ = { S, cam, moc: [], dof: 0, cap(q, t, _k, T) {
    q = ti(T, 28.1, 39.6); KQ.sang = 1 - em(38.30, 38.60, T); u.uMo.value = tron(.25, 1, em(.04, .30, q)) * (.82 + .18 * Math.sin(t * 2.3) * Math.sin(t * 5.1)); const s = em(.34, .50, q); u.uLk.value = s; D.uLk.value = s * .5; D.uL.value.set(tron(5, 3.0, q), 2.6, 4.6); D.uLd.value.copy(D.uL.value).multiplyScalar(-1).normalize(); u.uCau.value = .30 * em(.72, .80, q) + .14 * em(.80, .87, q) - .62 * em(.888, .912, q)
    const c = khoa([[0, 3.3, 1.35, 2.3, 1.35, 1.0, 0], [.32, 3.3, .85, 2.7, .9, .45, 0], [.60, 2.3, .20, 3.5, .15, .12, 0], [.80, 2.9, .05, 2.3, .45, .0, 0], [.90, 1.02, -.26, .42, .2, -.30, 0], [1, .7, -.28, .2, .1, -.3, 0]], q); cam.position.set(c[0], c[1], c[2]); cam.up.set(.05 * Math.sin(t * .5), 1, 0); cam.lookAt(c[3], c[4], c[5])
  } }; return KQ
}
const DENF = `uniform vec3 uL,uLd;uniform float uLk;uniform float uCone;
vec3 roi(vec3 p,vec3 n,vec3 V,vec3 al,float sp){vec3 l=uL-p;float dl=length(l);l/=dl;float cn=smoothstep(uCone,uCone+.10,dot(-l,uLd));float at=uLk*52./(4.+dl*dl*.26)*exp(-dl*.028);vec3 H=normalize(l+V);
 vec3 gan=al*vec3(.45,.75,.85)*1.5*uLk*sat(dot(n,l)*.6+.4)/(1.+dl*dl*.045);return (al*sat(dot(n,l))+sp*pow(sat(dot(n,H)),28.))*vec3(.92,.98,1.)*cn*at+gan;}
`
// 5. Khe vực: hai vách đá
function khe() {
  const S = new THREE.Scene(), cam = May(58, .1, 260); S.environment = phongChup({ nen: [.002, .006, .009], den: SANG.map(d => [...d.slice(0, 6), d[6] * .16]) }); S.fog = new THREE.FogExp2(new THREE.Color(.0006, .0026, .0042), .030); S.environmentIntensity = 5; den(S, [4, 12, 12], [.4, .7, .9], .9)
  const tau = tauLan(); S.add(tau); const D = gan(S, tau, { dai: 34, goc: .42, manh: 500 }); S.add(tuyet(8000, 24, { nen: .014, u: D.u }))
  const f = nenSau(DENF + `uniform float uMoRong;float vach(vec3 p){float w=uMoRong+8.6+2.2*sin(p.z*.07)+2.5*sin(p.y*.045+1.);float s=sign(p.x);vec3 q=vec3(p.x*.55+s*20.,p.y,p.z);float g=rid(q*vec3(.09,.055,.09),5)*5.2;float tang=(fbm(vec3(p.z*.05,p.y*.5,s*3.),3)-.5)*1.7;tang+=.5*smoothstep(.35,.65,fract(p.y*.16+fbm(q*.06,2)*2.))-.25;return w-abs(p.x)-g*.9-tang;}
float ct(vec3 p){return vach(p)-.34*fbm(p*1.1,5)-.05*rid(p*4.5,2);}
void main(){vec3 o=cameraPosition,d=normalize(vRay);float t=.2;bool tr=false;for(int i=0;i<120;i++){float h=vach(o+d*t)-.17;if(h<.004*t+.01){tr=true;break;}t+=h*.52;if(t>95.)break;}vec3 nen=vec3(.0005,.0022,.0036);vec3 c=nen;
 if(tr){vec3 p=o+d*t;ghiSau(p);vec2 e=vec2(.012+.0016*t,0.);float h=ct(p);vec3 n=normalize(vec3(ct(p+e.xyy)-h,ct(p+e.yxy)-h,ct(p+e.yyx)-h));float k=fbm(p*.7,5);vec3 al=mix(vec3(.055,.052,.050),vec3(.21,.185,.155),k);float bui=smoothstep(.55,.85,n.y+.3*k);al=mix(al,vec3(.36,.32,.25),bui);al*=.7+.6*smoothstep(.2,.8,fract(p.y*.9+k*2.));al*=.35+.65*sat(vach(p+n*.7)*1.5+.2);
  c=roi(p,n,-d,al,.10);c=mix(nen,c,exp(-t*.026));}else ghiXa();gl_FragColor=vec4(c,1.);}`, { ...D.u, uCone: { value: .84 }, uMoRong: { value: 0 } }); S.add(f); capVP(f)
  const KQ = { S, cam, moc: [], dof: 0, cap(q, t, _k, T) {
    q = ti(T, 38.8, 49.4); D.t = t; const y = -52 * q - 6 * q * q; tau.position.set(tron(-1.5, .6, em(0, 1, q)), y, 0); theo(TAU2, T, cam, tau); KQ.sang = em(39.0, 40.0, T); const bat = T < 39.4 ? 0 : T < 39.52 ? .7 : T < 39.66 ? .05 : tron(.55, 1, em(39.66, 40.1, T)); D.dat(bat, tron(-.05, .40, em(46.4, 49, T))); f.material.uniforms.uMoRong.value = 26 * Math.pow(em(46.6, 49.8, T), 1.6)
  } }; return KQ
}
// 6. Đáy vực
function day() {
  const S = new THREE.Scene(), cam = May(46, .05, 260); S.environment = phongChup({ nen: [.003, .007, .009], den: SANG.map(d => [...d.slice(0, 6), d[6] * .2]) }); S.fog = new THREE.FogExp2(new THREE.Color(.0006, .0022, .0032), .028); S.environmentIntensity = 4; den(S, [-6, 10, -8], [.45, .7, .85], .7)
  const tau = tauLan(); S.add(tau); const D = gan(S, tau, { dai: 20, goc: .46, manh: 130 }); S.add(tuyet(7000, 22, { nen: .010, u: D.u }))
  const cao = (x, z) => .30 * Math.sin(x * .21 + 1) * Math.cos(z * .17) + .10 * Math.sin(x * .7 + z * .5)
  const f = nenSau(DENF + `uniform vec3 uTau;float dat(vec2 p){float h=.30*sin(p.x*.21+1.)*cos(p.y*.17)+.10*sin(p.x*.7+p.y*.5);vec2 c=floor(p*.42);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 g=c+vec2(i,j);vec3 r=h33(vec3(g,3.));if(r.z<.45)continue;vec2 q=p-(g+.2+.6*r.xy)/.42;float R=.16+.40*fract(r.z*7.);float d=length(q)/R;h+=.24*R*exp(-d*d*1.4)-(fract(r.z*13.)<.45?.22*R*exp(-d*d*14.):0.);}return h;}
float nho(vec2 p){vec2 w=p+.5*vec2(fbm(vec3(p*.5,1.),2),fbm(vec3(p*.5,7.),2));return dat(p)+.030*fbm(vec3(p*2.4,0.),4)+.011*sin(w.x*13.+3.*fbm(vec3(p*.7,2.),3))+.009*fbm(vec3(p*17.,4.),3);}
void main(){vec3 o=cameraPosition,d=normalize(vRay);vec3 nen=vec3(.0005,.0018,.0026);vec3 c=nen;float t=.05;bool tr=false;if(d.y<.05)for(int i=0;i<110;i++){vec3 p=o+d*t;float h=p.y-dat(p.xz)-.02;if(h<.0012*t){tr=true;break;}t+=h*.75;if(t>120.)break;}
 if(tr){vec3 p=o+d*t;ghiSau(p);vec2 e=vec2(.004+.0016*t,0.);float h=nho(p.xz);vec3 n=normalize(vec3(h-nho(p.xz+e.xy),e.x,h-nho(p.xz+e.yx)));float k=fbm(vec3(p.xz*1.3,2.),5),k2=ns(vec3(p.xz*38.,1.));vec3 al=mix(vec3(.30,.255,.185),vec3(.52,.46,.36),k)*(.78+.32*k2);al*=1.-.35*smoothstep(.55,.85,ns(vec3(p.xz*9.,9.)));
  c=roi(p,n,-d,al,.03);vec2 q=p.xz-uTau.xz;float bg=exp(-dot(q,q)*.22)*smoothstep(2.6,.2,uTau.y-1.);c*=1.-.72*bg;c=mix(nen,c,exp(-t*.024));}else ghiXa();gl_FragColor=vec4(c,1.);}`, { ...D.u, uCone: { value: .78 }, uTau: { value: V() } }); S.add(f); capVP(f)
  // hải sâm
  const r = rng(21), hs = [], go = new THREE.SphereGeometry(1, 48, 28); { const p = go.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y, z), g = 1 + .05 * Math.sin(x * 26) + .10 * Math.pow(Math.max(0, Math.sin(a * 5) * Math.sin(x * 15)), 4); p.setXYZ(i, x * .27, (y * g) * .078 + .06, z * g * .095) } go.computeVertexNormals() }
  const chan = []; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const g = new THREE.CapsuleGeometry(.011, .05, 4, 8); g.rotateX(s * .5); g.translate((i - 4) * .052, .02, s * .075); chan.push(g) } for (let i = 0; i < 6; i++) { const g = new THREE.CapsuleGeometry(.009, .09, 4, 8); g.rotateZ(-.6 + i * .15); g.translate(-.15 + i * .06, .16, (i % 2 - .5) * .06); chan.push(g) }
  const vt = [[2.0, 6.0], [3.3, 4.7], [.7, 7.4], [4.6, 7.2], [-1.0, 5.6], [5.8, 5.2], [2.9, 9.0], [-2.6, 7.6], [7.4, 8.4], [1.4, 10.6]]; for (const [x, z] of vt) hs.push([V(x, cao(x, z) - .01, z), .8 + r() * .6, r() * 6]); const da = vl([.50, .20, .22], .42, 0, { clearcoat: .35, clearcoatRoughness: .3, emissive: new THREE.Color(.012, .005, .006) }); S.add(lap(go, da, hs), lap(gop(chan), vl([.70, .46, .44], .4, 0), hs))
  // giáp xác nhỏ
  const ag = []; for (let i = 0; i < 9; i++) { const a = -.9 + i * .23, g = new THREE.SphereGeometry(.05 * (1 - Math.abs(i - 3) * .09), 14, 10); g.scale(.62, 1, .55); g.rotateZ(-a); g.translate(Math.sin(a) * .13, Math.cos(a) * .13 - .06, 0); ag.push(g); if (i > 1 && i < 8) for (const s of [-1, 1]) { const l = new THREE.CapsuleGeometry(.006, .09, 3, 6); l.rotateX(s * .5); l.rotateZ(a * .5); l.translate(Math.sin(a) * .11, Math.cos(a) * .13 - .14, s * .03); ag.push(l) } } for (const s of [-1, 1]) { const l = new THREE.CapsuleGeometry(.004, .16, 3, 6); l.rotateZ(1.1); l.translate(-.18, .06, s * .015); ag.push(l) }
  const N = 34, gx = new THREE.InstancedMesh(gop(ag), vl([.86, .70, .55], .3, 0, { clearcoat: .8, transparent: true, opacity: .92 }), N), G0 = Array.from({ length: N }, () => [r() * 9 - 2, .25 + r() * 1.7, 4 + r() * 7, r() * 6, .5 + r(), .55 + r() * .8]); gx.frustumCulled = false; gx.castShadow = true; S.add(gx)
  // bụi đáy bốc lên khi chạm
  const P = [], M = [], K_ = []; for (let i = 0; i < 9000; i++) { const a = r() * 6.28, d = .4 + r() * 1.6; P.push(Math.cos(a) * d, r(), Math.sin(a) * d * 1.3); const k = .3 + .7 * r(); M.push(.60 * k, .53 * k, .42 * k); K_.push(.03 + .10 * r()) } const bu = diemSang(P, M, K_, { px: 1, max: 30, u: { uB: { value: 0 } }, dau: 'uniform float uB;', vert: `float sd=h11(aK*8.3e4);float q=uB*(.5+sd);vec2 h=normalize(p.xz);p.xz+=h*2.6*(1.-exp(-q*1.1));p.y=.08+p.y*.9*(1.-exp(-q*.8))+.10*sin(q*2.+sd*30.);A=.16*smoothstep(0.,.15,uB)*exp(-uB*.42);` }); S.add(bu)
  const m4 = new THREE.Matrix4(), qa = new THREE.Quaternion(), eu = new THREE.Euler()
  const KQ = { S, cam, moc: [], dof: 0, cap(q, t, _k, T) {
    q = ti(T, 48.6, 64); const td = T - 52.0; D.t = t * (1 - em(52, 53.5, T)); const y0 = cao(0, 0) + 1.0, y = y0 + khoa([[47.4, 13], [49.4, 6.6], [51, 2.0], [52.3, 0]], T)[0]; tau.position.set(0, y, 0); theo(TAU2, T, cam, tau); f.material.uniforms.uTau.value.copy(tau.position); D.dat(1, tron(tron(-.05, .40, em(46.4, 49, T)), .30, em(49.6, 52.3, T))); bu.material.uniforms.uB.value = Math.max(0, td); bu.position.set(0, cao(0, 0), 0)
    G0.forEach(([x, h, z, p, v, s], i) => { const a = t * .35 * v + p; eu.set(.3 * Math.sin(t * 3 * v + p), -a, .4 * Math.sin(t * 5 * v + p)); qa.setFromEuler(eu); gx.setMatrixAt(i, m4.compose(V(x + Math.cos(a) * 1.0, h + cao(x, z) + .15 * Math.sin(t * 1.3 + p), z + Math.sin(a) * 1.0), qa, V(s, s, s).multiplyScalar(.42))) }); gx.instanceMatrix.needsUpdate = true
    const c = khoa([[0, 1.5, 3.4, 11.5, .8, 3.8, 0], [.24, 1.6, 1.3, 10.4, 1.2, 1.1, 2.0], [.46, 3.0, .60, 7.2, 3.2, .25, 5.0], [.60, 2.2, .9, 9.4, 1.8, .7, 3.0], [.80, 2, 7, 21, .8, 1.8, 1], [1, 4, 22, 48, 0, 7, 0]], q); { const x = em(50.6, 53, T), a = cam.position.clone(), b = V(0, 0, -1).applyQuaternion(cam.quaternion).multiplyScalar(8.5).add(a); a.lerp(V(c[0], c[1], c[2]), x); b.lerp(V(c[3], c[4], c[5]), x); cam.position.copy(a); cam.lookAt(b); if (T > 52.3) tau.rotation.set(.02, .95, 0) }
  } }; return KQ
}
const SAU = [[0, 0], [5.2, 0], [7.6, 5], [12, 60], [18, 200], [23, 600], [28, 1000], [33, 2500], [39, 4000], [43, 7500], [48.6, 10500], [52, 10935], [66, 10935]]
const doSau = T => { let i = 0; while (i < SAU.length - 2 && T > SAU[i + 1][0]) i++; const [a, x] = SAU[i], [b, y] = SAU[i + 1]; return x + (y - x) * kep((T - a) / (b - a)) }
const so = v => Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, '.')
export default {
  DAI: 64, noi: 'tan', LICH: [['matNuoc', 0, 9.4], ['nang', 7.0, 20.2], ['changVang', 17.2, 29.4], ['nuaDem', 27.8, 38.86], ['khe', 38.80, 49.8], ['day', 47.4, 64]], CANH: { matNuoc, nang, changVang, nuaDem, khe, day }, bloom: { strength: .34, radius: .6, threshold: .95 },
  thuoc: { gia: T => doSau(T) / 250, buoc: 1, px: 80, dao: 1, min: 0, max: 43.74, chu: v => so(v * 250), to: v => so(v * 250) + ' m', phu: T => { const a = 1 + doSau(T) * 1.0 / 10.0; return 'áp suất ~' + so(a < 20 ? a : Math.round(a / 10) * 10) + ' atm' }, hien: T => em(4.8, 5.6, T) },
  NHAN: [[.8, 5.0, 'Mặt biển Thái Bình Dương', 'Ngay phía trên vực Mariana'], [8.8, 13.2, 'Tầng nắng', 'Phần lớn sinh vật biển ta biết sống ở đây'], [13.8, 17.6, '200 mét', 'Ánh sáng còn lại quá ít để cây quang hợp'],
    [19, 23.4, 'Vùng chạng vạng', 'Nhiều loài tự phát ra ánh sáng'], [24, 27.8, '1.000 mét', 'Từ đây trở xuống không còn ánh nắng'], [29.4, 33.6, 'Mồi câu phát sáng', 'Vi khuẩn sống trong cần câu tạo ra ánh sáng'], [34.2, 38.4, 'Cá cần câu', 'Con cái dùng mồi sáng để dụ con mồi'],
    [39.8, 44, 'Vực thẳm', 'Sâu hơn chiều cao đỉnh Everest'], [44.6, 48.4, 'Áp suất khủng khiếp', 'Gấp khoảng 1.000 lần trên mặt đất'], [51.6, 55, 'Đáy vực, gần 11 km', 'Vẫn có hải sâm và giáp xác sinh sống'], [57.4, 62.8, 'Một đốm sáng giữa bóng tối', 'Con người lần đầu xuống tới đây năm 1960']],
}
