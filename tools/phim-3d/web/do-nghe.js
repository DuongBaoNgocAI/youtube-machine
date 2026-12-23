// Đồ nghề chung: môi trường phản chiếu, hình khối, đường máy, kết cấu vẽ bằng canvas
import { THREE, rng, kep } from './chung.js'
import { mergeGeometries } from './lib/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from './lib/addons/geometries/RoundedBoxGeometry.js'
export { mergeGeometries, RoundedBoxGeometry }
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const May = (fov = 40, near = .1, far = 1000) => new THREE.PerspectiveCamera(fov, 16 / 9, near, far)
let R0; export const datR = r => { R0 = r }

// Phòng chụp: các hộp đèn trên nền tối, dùng làm bản đồ phản chiếu
export function phongChup({ nen = [.010, .014, .022], den = [] } = {}) {
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(...nen), side: THREE.BackSide })))
  for (const [x, y, z, w, h, c, k] of den) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m) }
  const g = new THREE.PMREMGenerator(R0), cu = R0.autoClear; R0.autoClear = true; const t = g.fromScene(s, .015).texture; R0.autoClear = cu; return t
}
export const STUDIO = [[-16, 20, 8, 22, 9, [.80, .90, 1], 7], [20, 9, -14, 7, 26, [1, .62, .32], 7], [-22, 3, -16, 4, 22, [.30, .55, 1], 6], [4, 26, -10, 30, 3, [1, 1, 1], 6], [10, 6, 24, 12, 5, [.6, .75, 1], 1.6]]

export const kl = (mau, nham = .3, kim = 1, them = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(...mau), roughness: nham, metalness: kim, ...them })
export const vl = (mau, nham, kim, them = {}) => new THREE.MeshPhysicalMaterial({ color: new THREE.Color(...mau), roughness: nham, metalness: kim, ...them })

export function hinhBo(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s }
export function tam(shape, d, vat = 0, seg = 20) { // tấm nằm ngang, mặt dưới ở y=0
  const g = new THREE.ExtrudeGeometry(shape, { depth: d - 2 * vat, bevelEnabled: vat > 0, bevelThickness: vat, bevelSize: vat, bevelOffset: -vat, bevelSegments: 5, curveSegments: seg }); g.translate(0, 0, vat); g.rotateX(-Math.PI / 2); return g
}
export const hop = (w, h, d, r, x = 0, y = 0, z = 0) => { const g = r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g }
export const gop = ds => mergeGeometries(ds.map(g => g.index ? g.toNonIndexed() : g))
// Mô hình Sculta do lệnh mo-hinh.mjs xuat sinh ra: import DU from './<tên>-mo-hinh.js'; const M = moHinh(DU); M.ten_mo_hinh là BufferGeometry
export const moHinh = du => Object.fromEntries(Object.entries(du).map(([k, v]) => { const g = new THREE.BufferGeometry(); v.forEach((s, i) => g.setAttribute(i ? 'normal' : 'position', new THREE.BufferAttribute(new Float32Array(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), 3))); return [k, g] }))

// Nhóm vật lặp: ds = [vị trí, thang, góc quay quanh y, màu?]
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _y = V(0, 1, 0)
export function lap(geo, mat, ds, { bong = true } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, ds.length); im.frustumCulled = false; im.castShadow = im.receiveShadow = bong
  ds.forEach(([p, s, a = 0, c], i) => { _q.setFromAxisAngle(_y, a); im.setMatrixAt(i, _m.compose(p, _q, typeof s === 'number' ? V(s, s, s) : s)); if (c) im.setColorAt(i, new THREE.Color(...c)) })
  return im
}
export function ve(w, h, f, { mau = true, lap: l } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c)
  t.colorSpace = mau ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 16; if (l) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...l) } return t
}
// Nội suy khóa kiểu Hermite: keys = [[u, ...số]]
export function khoa(ks, u) {
  if (u <= ks[0][0]) return ks[0].slice(1); const n = ks.length - 1; if (u >= ks[n][0]) return ks[n].slice(1)
  let i = 0; while (u > ks[i + 1][0]) i++; const a = ks[i], b = ks[i + 1], h = b[0] - a[0], s = (u - a[0]) / h, o = []
  const d = (j, c) => j <= 0 || j >= n ? 0 : (ks[j + 1][c] - ks[j - 1][c]) / (ks[j + 1][0] - ks[j - 1][0])
  for (let c = 1; c < a.length; c++) o.push((2 * s ** 3 - 3 * s * s + 1) * a[c] + (s ** 3 - 2 * s * s + s) * h * d(i, c) + (3 * s * s - 2 * s ** 3) * b[c] + (s ** 3 - s * s) * h * d(i + 1, c))
  return o
}
export function datMay(cam, k) { cam.position.set(k[0], k[1], k[2]); cam.lookAt(k[3], k[4], k[5]) }
export function den(S, p, c, k, { bong = 0, co = 60, xa = 300, tam: T } = {}) {
  const d = new THREE.DirectionalLight(new THREE.Color(...c), k); d.position.set(...p); if (T) { d.target.position.set(...T); S.add(d.target) }
  if (bong) { d.castShadow = true; d.shadow.mapSize.set(bong, bong); Object.assign(d.shadow.camera, { left: -co, right: co, top: co, bottom: -co, near: 1, far: xa }); d.shadow.bias = -.0004; d.shadow.normalBias = co * .0012; d.shadow.radius = 5 } S.add(d); return d
}

// Đường mạch in: bó dây song song, bẻ góc 45 độ, tỏa ra từ khung giữa
export function veMach(x, cx, cy, r0, W, H, { seed = 1, bo = 40, net = 5, cach = 13, mau = () => '#c99b45', diem = true, dai = 1 } = {}) {
  const r = rng(seed); x.lineJoin = 'round'; x.lineCap = 'round'
  for (let b = 0; b < bo; b++) {
    const ben = b % 4, n = 3 + Math.floor(r() * 9), ne = net * (.6 + r() * .9), ca = cach * (.8 + r() * .5), o = (r() * 2 - 1) * r0 * .86, a = [ben === 0 ? 1 : ben === 1 ? -1 : 0, ben === 2 ? 1 : ben === 3 ? -1 : 0], t = [-a[1], a[0]]
    const L1 = r0 * (.12 + r() * .6), re = r() < .5 ? 1 : -1, J = r0 * (.2 + r() * 1.5), L2 = Math.max(W, H) * (.06 + r() * r() * .6) * dai, re2 = r() < .5 ? 1 : -1, J2 = r0 * r(), L3 = Math.max(W, H) * .3 * r() * dai, m = mau(r)
    for (let i = 0; i < n; i++) {
      const k = o + (i - n / 2) * ca, g = (i - n / 2) * ca * re * .4142
      let X = cx + a[0] * r0 + t[0] * k, Y = cy + a[1] * r0 + t[1] * k; x.strokeStyle = m; x.lineWidth = ne; x.beginPath(); x.moveTo(X, Y)
      const di = (u, v) => { X += a[0] * u + t[0] * v; Y += a[1] * u + t[1] * v; x.lineTo(X, Y) }
      di(L1 - g, 0); di(J, J * re); di(L2 + g - (i - n / 2) * ca * re2 * .4142, 0); di(J2, J2 * re2); di(L3 * (.6 + .4 * r()), 0); x.stroke()
      if (diem) { x.fillStyle = m; x.beginPath(); x.arc(X, Y, ne * 1.35, 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,.8)'; x.beginPath(); x.arc(X, Y, ne * .6, 0, 7); x.fill() }
    }
  }
}
// Vật liệu dây có xung sáng chạy dọc. aX = (dài, tọa độ giữa, pha hoặc -1, bước)
export function daXung(m, uT, mau = 'vec3(.10,.42,1.)', k = 4.5) {
  m.onBeforeCompile = s => {
    s.uniforms.uTx = uT
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aX;varying vec4 vX;varying float vAl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvX=aX;vAl=position.x*aX.x+aX.y;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vX;varying float vAl;uniform float uTx;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 if(vX.z>=0.){float q=fract(vX.z-vAl/(vX.w*26.)+uTx*(.55+.4*fract(vX.z*7.3)));float b=pow(q,26.)+pow(q,8.)*.10;totalEmissiveRadiance+=mix(${mau},vec3(.45,.78,1.),pow(q,60.))*b*${k.toFixed(1)};}`)
  }
  return m
}
export const mucXung = (im, ds) => im.geometry.setAttribute('aX', new THREE.InstancedBufferAttribute(new Float32Array(ds.flat()), 4))
export { THREE, rng, kep }
