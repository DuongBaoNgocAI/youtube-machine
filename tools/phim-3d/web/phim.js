// Dòng thời gian, nối cảnh, hậu kỳ, thước đo
import { THREE, GL, kep, em, tron } from './chung.js'
import { EffectComposer } from './lib/addons/postprocessing/EffectComposer.js'
import { TexturePass } from './lib/addons/postprocessing/TexturePass.js'
import { UnrealBloomPass } from './lib/addons/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from './lib/addons/postprocessing/ShaderPass.js'
import { datR } from './do-nghe.js'
// Phim = { DAI, LICH:[tên,đầu,cuối,ngược?], NHAN, CANH:{tên:hàm}, thuoc:{giaTri(T),...}, N(T), sau, bloom }
export async function taoPhim({ canvas, W, H, sub, P }) {
  const { LICH, DAI } = P
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true })
  R.setPixelRatio(1); R.setSize(W, H, false); R.autoClear = false; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping
  datR(R); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap
  const kho = {}
  const lay = ten => kho[ten] ||= P.CANH[ten]({ H, W, R })
  const rt = (sau, ms = 0) => { const o = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: ms }); if (sau) o.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); return o }
  const r1 = [rt(1), rt(1)], r2 = [rt(), rt()], r3 = [rt(), rt()], tich = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType })
  const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tam = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); tam.frustumCulled = false
  const vs = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`
  const mk = (f, u, them = {}) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: GL + 'varying vec2 v;\n' + f, uniforms: Object.fromEntries(Object.entries(u).map(([k, x]) => [k, { value: x }])), depthTest: false, depthWrite: false, ...them })
  // bóng tiếp xúc trong khe, tính từ độ sâu
  const mA = mk(`uniform sampler2D tC,tZ;uniform float uN,uFa,uRa,uTa,uS,uK;uniform vec2 uR;
float z(vec2 p){float d=texture2D(tZ,p).r;return uN*uFa/(uFa-d*(uFa-uN));}
vec3 P(vec2 p){float q=z(p);return vec3((p*2.-1.)*vec2(uR.x/uR.y,1.)*uTa*q,-q);}
void main(){vec3 c=min(max(texture2D(tC,v).rgb,vec3(0.)),vec3(400.));float d0=texture2D(tZ,v).r;if(d0>.99999){gl_FragColor=vec4(c,1.);return;}
 vec3 p=P(v);vec2 e=1./uR;vec3 a=P(v+vec2(e.x,0.))-p,b=p-P(v-vec2(e.x,0.)),f=P(v+vec2(0.,e.y))-p,g=p-P(v-vec2(0.,e.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(f.z)<abs(g.z)?f:g));
 float rp=min(uRa/(uTa*-p.z)*.5,.16),o=0.,j=h12(gl_FragCoord.xy)*6.283+uS*2.4;for(int i=0;i<18;i++){float r=(float(i)+.5+fract(j))/19.;float q=float(i)*2.4+j;vec2 s=v+vec2(cos(q)*uR.y/uR.x,sin(q))*r*rp;vec3 w=P(s)-p;float l=dot(w,w);o+=max(0.,dot(w,n)-.004*-p.z)/(l+uRa*uRa*.02)*uRa*smoothstep(uRa*uRa*2.2,0.,l);}
 float k=1.-sat(o/18.*uK);float lum=max(c.r,max(c.g,c.b));k=mix(k,1.,smoothstep(1.2,3.,lum));gl_FragColor=vec4(c*mix(vec3(k*k,k*k*.98+k*.02,k*.94+.06*k),vec3(k),.5),1.);}`, { tC: null, tZ: null, uN: 1, uFa: 1, uRa: 1, uTa: 1, uS: 0, uK: 1.5, uR: new THREE.Vector2(W, H) })
  // nhòe sâu trường ảnh theo độ sâu
  const mD = mk(`uniform sampler2D tC,tZ;uniform float uN,uFa,uF,uA,uS;uniform vec2 uR;
float z(vec2 p){float d=texture2D(tZ,p).r;return uN*uFa/(uFa-d*(uFa-uN));}
float co(float q){return clamp((q-uF)/q*uA,-22.,22.)*uR.y/1080.;}
void main(){float c0=co(z(v));vec3 s=texture2D(tC,v).rgb;float w=1.;float j=h12(gl_FragCoord.xy)*6.283+uS*2.4;float RM=20.*uR.y/1080.;
 for(int i=1;i<56;i++){float r=sqrt(float(i)/56.)*RM,a=float(i)*2.399963+j;vec2 p=v+vec2(cos(a),sin(a))*r/uR;float q=co(z(p));
  float e=q>c0?min(abs(q),abs(c0)*1.0+.0):abs(q);float k=smoothstep(r-1.5,r+1.,e);s+=min(texture2D(tC,p).rgb,vec3(9.))*k;w+=k;}
 gl_FragColor=vec4(s/w,1.);}`, { tC: null, tZ: null, uN: 1, uFa: 1, uF: 1, uA: 1, uS: 0, uR: new THREE.Vector2(W, H) })
  // ghép hai cảnh: cảnh mới nở ra từ tâm, cảnh cũ phóng to và nhòe xuyên tâm
  const mG = mk(`uniform sampler2D tA,tB;uniform float uP,uW,uS;uniform float uK,uTan,uGA,uGB;
vec3 lao(sampler2D t,float z,float b){vec2 d=v-.5;vec3 s=vec3(0.);float j=h12(gl_FragCoord.xy+uS*7.);for(int i=0;i<12;i++){float k=(float(i)+j)/12.;s+=min(texture2D(t,.5+d*z*(1.-b*k)).rgb,vec3(30.));}return s/12.;}
void main(){vec3 c;if(uP<=0.)c=texture2D(tA,v).rgb*uGA;else if(uTan>.5)c=mix(texture2D(tA,v).rgb*uGA,texture2D(tB,v).rgb*uGB,smoothstep(0.,1.,uP));else{vec2 d=(v-.5)*vec2(1.778,1.);float r=length(d)+.16*(fbm(vec3(d*4.,uP*2.),4)-.5);
  float st=sin(uP*PI);vec3 a=lao(tA,1./(1.+uP*uP*1.6),.16*st),b=lao(tB,1.+.22*(1.-uP)*(1.-uP),.12*st);
  float R=uP*1.55-.22;float m=mix(smoothstep(R+uK,R-uK,r),smoothstep(0.,1.,uP),.30);m*=smoothstep(0.,.12,uP);m=mix(m,1.,smoothstep(.88,1.,uP));c=mix(a,b,m);}
 c=min(max(c,vec3(0.)),vec3(400.));gl_FragColor=vec4(c*uW,1.);}`, { tA: null, tB: null, uP: 0, uW: 1, uS: 0, uK: .30, uTan: P.noi === 'tan' ? 1 : 0, uGA: 1, uGB: 1 }, { blending: THREE.AdditiveBlending, transparent: true })
  const cp = new EffectComposer(R, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType })); cp.renderToScreen = true
  const bl = new UnrealBloomPass(new THREE.Vector2(W, H), .30, .55, 1.0); Object.assign(bl, P.bloom || {}); cp.addPass(new TexturePass(tich.texture)); cp.addPass(bl)
  const mC = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uE: { value: 1 }, uC: { value: 1 } }, vertexShader: vs, fragmentShader: GL + `varying vec2 v;uniform sampler2D tDiffuse;uniform float uT,uE,uC;
vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
 x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
void main(){vec2 d=v-.5;float r2=dot(d,d);vec2 k=d*r2*.0065*uC;vec3 c=vec3(texture2D(tDiffuse,v+k).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-k).b);
 c*=uE*1.02;c*=1.-r2*.85;c=aces(c);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.30);
 float g=h12(gl_FragCoord.xy+floor(uT*60.)*vec2(17.3,9.1))-.5;c+=g*.016;gl_FragColor=vec4(c,1.);}` })
  cp.addPass(mC)
  const ve2 = (m, dich) => { tam.material = m; R.setRenderTarget(dich); R.render(tam, cam2) }

  let n3 = []
  function motCanh([ten, a, b, ket], i, T, mau) {
    const c = lay(ten), t = T - a, u01 = kep(t / (b - a))
    c.cap(u01, t, ket, T)
    for (const o of c.moc) { const u = o.material?.uniforms; if (u?.uT) u.uT.value = t; if (u?.uS) u.uS.value = mau; if (u?.uH) u.uH.value = H }
    c.S.traverse(o => { const u = o.material?.uniforms; if (u?.uT) u.uT.value = t; if (u?.uS) u.uS.value = mau })
    // lệch dưới điểm ảnh để khử răng cưa khi cộng mẫu
    const g = [[.125, .375], [-.375, .125], [.375, -.125], [-.125, -.375], [.25, .0], [0, -.25], [-.25, .25], [0, .1]][mau % 8]
    c.cam.aspect = W / H; c.cam.setViewOffset(W, H, g[0], g[1], W, H); c.cam.updateProjectionMatrix(); c.cam.updateMatrixWorld()
    R.setRenderTarget(r1[i]); R.setClearColor(0, 1); R.clear(); R.render(c.S, c.cam)
    if (c.nhan && !ket && mau === 0) { const o = c.hienNhan(u01); if (o > 0) for (const [p, s] of c.nhan) { const q = p.clone().project(c.cam); n3.push([(q.x * .5 + .5) * 1920, (.5 - q.y * .5) * 1080, s, o]) } }
    if (!c.dof) return r1[i].texture
    const w = mA.uniforms; w.tC.value = r1[i].texture; w.tZ.value = r1[i].depthTexture; w.uN.value = c.cam.near; w.uFa.value = c.cam.far; w.uRa.value = c.ao || 1; w.uTa.value = Math.tan(c.cam.fov * Math.PI / 360); w.uS.value = mau; ve2(mA, r3[i])
    const u = mD.uniforms; u.tC.value = r3[i].texture; u.tZ.value = r1[i].depthTexture; u.uN.value = c.cam.near; u.uFa.value = c.cam.far; u.uF.value = c.tieu; u.uA.value = c.dof; u.uS.value = mau; ve2(mD, r2[i])
    return r2[i].texture
  }
  return {
    lay,
    ve(T, dt) {
      n3 = []; R.setRenderTarget(tich); R.setClearColor(0, 1); R.clear()
      const N = Math.round(sub * (P.N?.(T) || 1)) // đoạn lùi rất nhanh cần nhiều mẫu con hơn
      for (let s = 0; s < N; s++) {
        const Ts = kep(T + dt * .55 * ((s + .5) / N - .5), 0, DAI - 1e-3)
        const co = LICH.filter(([, a, b]) => Ts >= a && Ts < b).slice(0, 2)
        const tA = motCanh(co[0], 0, Ts, s), u = mG.uniforms; let p = 0, tB = null
        if (co[1]) { tB = motCanh(co[1], 1, Ts, s); p = (Ts - co[1][1]) / (co[0][2] - co[1][1]) }
        const dao = co[1] && co[1][3]; u.uGA.value = lay(co[0][0]).sang ?? 1; u.uGB.value = co[1] ? lay(co[1][0]).sang ?? 1 : 1; u.tA.value = dao ? tB : tA; u.tB.value = dao ? tA : tB; u.uP.value = !co[1] ? 0 : Math.max(1e-4, dao ? 1 - p : p); u.uW.value = 1 / N; u.uS.value = s; ve2(mG, tich)
      }
      mC.uniforms.uT.value = T; mC.uniforms.uE.value = em(0, 1.1, T) * (1 - em(DAI - 1.1, DAI - .1, T)); cp.render(); return n3
    },
    chuongTrinh: R,
  }
}

const F = '"Segoe UI", "Helvetica Neue", Arial, sans-serif'
export function inThuoc(x, W, H, T, n3, P) {
  const { NHAN, DAI, thuoc: G } = P, k = H / 1080; x.save(); x.scale(k, k); const A0 = em(.4, 1.4, T) * (1 - em(DAI - 1.6, DAI - .7, T)) * (G?.hien ? G.hien(T) : 1)
  x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = 14; x.textBaseline = 'alphabetic'
  { let o = 0; for (const [a, b] of NHAN) o = Math.max(o, em(a, a + .5, T) * (1 - em(b - .4, b, T))); if (o > 0) { const g = x.createRadialGradient(300, 960, 40, 300, 960, 640); g.addColorStop(0, `rgba(0,0,0,${.5 * o})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.shadowBlur = 0; x.fillStyle = g; x.fillRect(0, 300, 1000, 780); x.restore() } }
  // tên và kích thước
  for (const [a, b, ten, phu] of NHAN) {
    const o = em(a, a + .5, T) * (1 - em(b - .4, b, T)); if (o <= 0) continue
    x.globalAlpha = o; x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = `600 58px ${F}`; x.fillText(ten, 96, 930); x.font = `400 32px ${F}`; x.fillStyle = 'rgba(255,255,255,.86)'; x.fillText(phu, 98, 982)
  }
  // nhãn gắn vào vật
  for (const [X, Y, s, o] of n3) { if (X < 60 || X > 1700 || Y < 90 || Y > 860) continue; x.globalAlpha = o; x.font = `600 34px ${F}`; const w = x.measureText(s).width; x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 34, Y - 54); x.lineTo(X + 48 + w, Y - 54); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, 6, 0, 7); x.fill(); x.fillText(s, X + 44, Y - 66) }
  // thước chạy dọc bên phải: G = { gia(T), buoc (vạch lớn), px (điểm ảnh mỗi vạch), chu(v), to(v), donVi, dao }
  if (G) {
    const X = 1812, Y = 540, v = G.gia(T), d0 = G.dao ? -1 : 1; x.fillStyle = '#fff'; const e0 = Math.round(v / G.buoc)
    for (let e = e0 - 8; e <= e0 + 8; e++) {
      const y = Y + (v / G.buoc - e) * G.px * d0, d = Math.abs(y - Y), t = e * G.buoc; if (d > 330 || t < (G.min ?? -1e9) || t > (G.max ?? 1e9)) continue; const o = Math.pow(1 - d / 330, 1.3) * A0
      x.globalAlpha = o * .8; x.fillRect(X, y - 1, 34, 2); for (let j = 1; j < 5; j++) if (t + j / 5 * G.buoc <= (G.max ?? 1e9)) x.fillRect(X + 20, y - d0 * j * G.px / 5 - .5, 14, 1)
      if (d > 44) { x.globalAlpha = o * .75; x.textAlign = 'right'; x.font = `400 22px ${F}`; x.fillText(G.chu(t), X - 14, y + 8) }
    }
    x.globalAlpha = A0; x.fillRect(X - 6, Y - 2, 52, 4); x.textAlign = 'right'; x.font = `600 46px ${F}`; x.fillText((G.to || G.chu)(v), X - 22, Y + 16); if (G.phu) { x.font = `400 24px ${F}`; x.globalAlpha = A0 * .85; x.fillText(G.phu(T), X - 22, Y + 50) }
  }
  x.restore()
}
