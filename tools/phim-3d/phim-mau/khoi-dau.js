// Bản khởi đầu: một vật, một đường máy, hai chặng nối liền, đủ chữ, nhãn và thước. Sửa thành phim của bạn.
import { THREE, V, May, khoa, den, kl, vl, lap, phongChup, STUDIO, rng } from '../do-nghe.js'
import { em, tron, nenKhung, vatLieu, diemSang } from '../chung.js'

const DAI = 14
// ĐƯỜNG MÁY DUY NHẤT: [giây toàn phim, x, y, z, nhìn x, nhìn y, nhìn z, góc nhìn]. Mọi chặng nằm chung bảng này.
const MAY = [[0, 0, 2.2, 13, 0, 0, 0, 38], [4, 5.5, 2.6, 7.5, 0, 0, 0, 38], [6.6, 2.6, .9, 3.6, 0, 0, 0, 44], [8.6, .7, .25, 1.35, 0, 0, 0, 56], [11, -1.1, .5, 1.5, 0, 0, 0, 52], [14, -2.6, 1.4, 2.9, 0, 0, 0, 44]]

function mot() {
  const S = new THREE.Scene(), cam = May(38, .02, 200), r = rng(3)
  S.environment = phongChup({ den: STUDIO }); den(S, [6, 10, 7], [1, .95, .88], 2.4, { bong: 2048, co: 5, xa: 40 }); den(S, [-8, 2, -6], [.35, .55, 1], 1.4)
  S.add(nenKhung(`void main(){vec3 d=normalize(vRay);float n=fbm(d*2.5,4);gl_FragColor=vec4(mix(vec3(.004,.006,.014),vec3(.020,.034,.070),sat(d.y*.5+.5)*n*1.6),1.);}`))
  // vỏ ngoài tách đôi, để máy đi vào trong mà không cần cắt cảnh
  const vo = [0, 1].map(i => { const g = new THREE.SphereGeometry(2.2, 96, 48, 0, Math.PI * 2, i ? Math.PI / 2 : 0, Math.PI / 2), m = new THREE.Mesh(g, kl([.72, .74, .78], .24, 1, { side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; S.add(m); return m })
  // lõi phát sáng: pow() luôn bọc max(0., ...) để không sinh giá trị hỏng
  const loi = new THREE.Mesh(new THREE.IcosahedronGeometry(.62, 48), vatLieu('p+=n*.05*(fbm(p*5.+uT*.3,4)-.5);', 'float a=rid(vO*4.+uT*.15,5);vec3 c=mix(vec3(.20,.020,.006),vec3(1.9,.62,.10),pow(max(0.,a),3.));gl_FragColor=vec4(c+vec3(.9,.35,.08)*fr,1.);')); S.add(loi)
  const vien = []; for (let i = 0; i < 260; i++) { const g = r() * 6.283, R = 1.15 + .55 * r(); vien.push([V(Math.cos(g) * R, (r() - .5) * .22, Math.sin(g) * R), .018 + .04 * r() ** 2, r() * 6]) }
  const vanh = lap(new THREE.IcosahedronGeometry(1, 1), vl([.55, .60, .72], .35, .6), vien); S.add(vanh)
  const P = [], M = [], K = []; for (let i = 0; i < 700; i++) { const q = r.dir().multiplyScalar(9 + 40 * r()); P.push(q.x, q.y, q.z); const k = .2 + .8 * r(); M.push(k, k, k * 1.1); K.push(.02 + .05 * r()) } S.add(diemSang(P, M, K))
  const nhan = [[V(0, .62, 0), 'Lõi nóng'], [V(1.4, 0, .4), 'Vành đá']]
  return { S, cam, moc: [], dof: 7, ao: .25, nhan, hienNhan: q => em(9, 9.6, q * DAI) * (1 - em(12, 12.5, q * DAI)),
    cap(q, t, _k, T) { // T là giây toàn phim: luôn tính máy và chuyển động theo T
      const c = khoa(MAY, T); cam.position.set(c[0], c[1], c[2]); cam.lookAt(c[3], c[4], c[5]); cam.fov = c[6]
      const mo = em(3.6, 7.4, T); vo[0].position.y = 3.4 * mo; vo[1].position.y = -3.4 * mo; vo[0].rotation.y = vo[1].rotation.y = T * .12
      vanh.rotation.y = T * .22; loi.rotation.y = -T * .1; this.tieu = Math.max(.3, cam.position.length() - tron(2.2, .55, mo)) } }
}
export default {
  DAI, noi: 'tan', LICH: [['mot', 0, DAI]], CANH: { mot }, bloom: { strength: .25, radius: .55, threshold: 1.1 },
  thuoc: { gia: T => Math.hypot(...khoa(MAY, T).slice(0, 3)), buoc: 1, px: 70, min: 0, chu: v => v.toFixed(0), to: v => v.toFixed(1).replace('.', ',') + ' m', phu: () => 'cách lõi' },
  NHAN: [[.8, 4, 'Tên phần một', 'Một câu ngắn, đúng sự thật'], [5, 8.4, 'Mở vỏ', 'Vật mở ra để máy đi vào, không cắt cảnh'], [9.2, 13, 'Tên phần hai', 'Mỗi chữ hiện ít nhất 3 giây']],
}
