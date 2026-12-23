#!/usr/bin/env node
// Dựng mô hình 3D cho phim bằng Sculta (tùy chọn). Sculta là chương trình riêng, giấy phép GPL-3.0, KHÔNG nằm trong bộ này:
// lệnh `cai` tải nó từ npm về .youtube-machine/sculta/ và các lệnh khác gọi nó như một chương trình ngoài.
// Chạy không tham số để xem cách dùng.
import fs from 'fs'
import os from 'os'
import path from 'path'
import { fileURLToPath } from 'url'
import { spawn, spawnSync } from 'child_process'

const BAN = '0.4.7', DAY = path.dirname(fileURLToPath(import.meta.url))
const KHO = path.join(DAY, '..', '..', '.youtube-machine', 'sculta'), GOI = path.join(KHO, 'node_modules', 'sculta-3d')
const DUNG = `Dùng: node tools/phim-3d/mo-hinh.mjs <lệnh>
  kiem                          đã có Sculta trên máy chưa
  cai                           tải Sculta ${BAN} từ npm về .youtube-machine/sculta (khoảng 2 MB, giấy phép GPL-3.0)
  tao  <thư mục> <tên>          tạo mo-hinh/<tên>.sculta từ bản khởi đầu
  xem  <thư mục> <tên>          vẽ mọi mô hình thành một tờ ảnh   [--chi a,b] [--goc iso|front|right|top] [--co 320]
  xuat <thư mục> <tên>          kiểm lưới kín rồi xuất phim/<tên>-mo-hinh.js cho Three.js
  tra  [chủ đề]                 tra cú pháp Sculta, ví dụ: tra curves`
class Loi extends Error {}
const vao = process.argv.slice(2), a = {}, d = []
for (let i = 0; i < vao.length; i++) if (vao[i].startsWith('--')) { const co = vao[i + 1] !== undefined && !vao[i + 1].startsWith('--'); a[vao[i].slice(2)] = co ? vao[++i] : true } else d.push(vao[i])

const banCo = () => { try { return JSON.parse(fs.readFileSync(path.join(GOI, 'package.json'), 'utf8')).version } catch { return null } }
function lenhSculta() { if (!banCo()) throw new Loi('Chưa có Sculta trên máy. Chạy: node tools/phim-3d/mo-hinh.mjs cai'); return path.join(GOI, 'bin', 'sculta.mjs') }
const goi = ts => new Promise((duoc, hong) => {
  const p = spawn(process.execPath, [lenhSculta(), ...ts], { windowsHide: true }); let ra = '', loi = ''
  p.stdout.on('data', x => { ra += x }); p.stderr.on('data', x => { loi += x }); p.on('error', hong); p.on('close', ma => duoc({ ma, ra, loi }))
})
function duAn() {
  const [, tm, ten] = d; if (!tm || !ten) throw new Loi(DUNG); if (!/^[a-z0-9-]+$/.test(ten)) throw new Loi('Tên chỉ gồm chữ thường không dấu, số và gạch ngang.')
  const g = path.resolve(tm); return { g, ten, f: path.join(g, 'mo-hinh', ten + '.sculta') }
}
const canCo = f => { if (!fs.existsSync(f)) throw new Loi(`Không thấy ${f}. Chạy lệnh tao trước.`) }

function cai() {
  if (banCo() === BAN) return console.log(`Đã có Sculta ${BAN}.`)
  fs.mkdirSync(KHO, { recursive: true }); const pj = path.join(KHO, 'package.json'); if (!fs.existsSync(pj)) fs.writeFileSync(pj, '{"private":true}\n')
  // Windows: npm là file .cmd nên phải chạy qua shell. Mọi tham số ở đây là hằng số.
  const r = spawnSync(`npm install sculta-3d@${BAN} --save-exact --ignore-scripts --no-audit --no-fund`, { cwd: KHO, shell: true, encoding: 'utf8', windowsHide: true })
  if (r.status !== 0 || banCo() !== BAN) throw new Loi('Tải Sculta không được. Cần mạng và npm (có sẵn cùng Node.js).\n' + String(r.stderr || r.stdout || r.error?.message).slice(-700))
  console.log(`Đã cài Sculta ${BAN} vào .youtube-machine/sculta. Giấy phép GPL-3.0 của tác giả wrong-nebula, xem file LICENSE trong đó.`)
}
function tao() {
  const { f } = duAn(); if (fs.existsSync(f)) return console.log(`Đã có, giữ nguyên: ${f}`)
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.copyFileSync(path.join(DAY, 'mo-hinh-mau.sculta'), f); console.log(`Đã tạo ${f}`)
}
// Kiểm chặt (lưới kín, không tự cắt) và ghi GLB. Trả về danh sách mô hình đã đổi sang mảng đỉnh cho Three.js.
async function doc(f, glb) {
  fs.rmSync(glb, { force: true }) // không để dùng nhầm bản xuất lần trước
  const r = await goi(['eval', '--strict', '--scene', '--out', glb, f])
  if (r.ma !== 0 || !fs.existsSync(glb)) throw new Loi(`Sculta báo lỗi${r.ma === 3 ? ' (lưới hở hoặc tự cắt nhau)' : ''}:\n` + (r.loi + r.ra).trim().slice(0, 2500))
  const b = fs.readFileSync(glb), n = b.readUInt32LE(12), J = JSON.parse(b.subarray(20, 20 + n)), B = b.subarray(28 + n)
  const mang = i => {
    const c = J.accessors[i], v = J.bufferViews[c.bufferView], K = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[c.componentType], k = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[c.type]
    if (!K || (v.byteStride && v.byteStride !== k * K.BYTES_PER_ELEMENT)) throw new Loi('Bản Sculta này xuất GLB kiểu lạ, chưa đọc được.')
    const s = B.byteOffset + (v.byteOffset || 0) + (c.byteOffset || 0); return new K(B.buffer.slice(s, s + c.count * k * K.BYTES_PER_ELEMENT))
  }
  const ra = {}
  for (const nd of J.nodes) {
    if (nd.mesh === undefined) continue
    if (nd.matrix || nd.rotation || nd.scale || nd.translation?.some(x => x)) throw new Loi(`Mô hình ${nd.name} có phép dời riêng, chưa đọc được.`)
    const P = [], N = []
    for (const p of J.meshes[nd.mesh].primitives) {
      const v = mang(p.attributes.POSITION), m = mang(p.attributes.NORMAL), I = p.indices === undefined ? Array.from({ length: v.length / 3 }, (_, i) => i) : mang(p.indices)
      for (const i of I) for (let q = 0; q < 3; q++) { P.push(v[i * 3 + q]); N.push(m[i * 3 + q]) }
    }
    ra[nd.name] = [P, N]
  }
  if (!Object.keys(ra).length) throw new Loi('File chưa có mô hình nào.')
  return ra
}
async function xuat() {
  const { g, ten, f } = duAn(); canCo(f)
  const M = await doc(f, path.join(g, 'mo-hinh', ten + '.glb')), b64 = x => Buffer.from(new Float32Array(x).buffer).toString('base64')
  const co = P => { const k = [0, 1, 2].map(q => { let t = Infinity, c = -Infinity; for (let i = q; i < P.length; i += 3) { t = Math.min(t, P[i]); c = Math.max(c, P[i]) } return c - t }); return k.map(x => +x.toFixed(2)).join(' x ') }
  for (const [k, [P]] of Object.entries(M)) console.log(`${k}: ${P.length / 9} tam giác, cỡ ${co(P)} (ngang x cao x sâu)`)
  const ra = path.join(g, 'phim', ten + '-mo-hinh.js'); fs.mkdirSync(path.dirname(ra), { recursive: true })
  fs.writeFileSync(ra, `// Sinh từ mo-hinh/${ten}.sculta bằng lệnh mo-hinh.mjs xuat, đừng sửa tay\nexport default ` + JSON.stringify(Object.fromEntries(Object.entries(M).map(([k, v]) => [k, v.map(b64)]))) + '\n')
  console.log(`${ra} (${(fs.statSync(ra).size / 1e6).toFixed(2)} MB)`)
}
async function xem() {
  const { g, ten, f } = duAn(); canCo(f); const ra = path.join(g, 'khung', 'mo-hinh'); fs.mkdirSync(ra, { recursive: true })
  const co = Number(a.co || 320); if (!(co >= 64 && co <= 1024)) throw new Loi('--co từ 64 tới 1024.')
  const goc = String(a.goc || 'iso'); if (!['iso', 'front', 'back', 'left', 'right', 'top'].includes(goc)) throw new Loi('--goc là iso, front, back, left, right hoặc top.')
  const M = await doc(f, path.join(ra, ten + '.glb')), chi = typeof a.chi === 'string' ? a.chi.split(',') : Object.keys(M)
  const la = chi.filter(k => !M[k]); if (la.length) throw new Loi(`Không có mô hình: ${la.join(', ')}. Có: ${Object.keys(M).join(', ')}`)
  // CLI vẽ mô hình gán sau cùng, nên mỗi ảnh là một bản sao tạm có thêm dòng cuối trỏ vào mô hình đó
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ytm-sculta-')), ma = fs.readFileSync(f, 'utf8')
  try {
    let i = 0; const lam = async () => {
      while (i < chi.length) {
        const n = i++, s = path.join(tam, n + '.sculta'), p = path.join(tam, String(n).padStart(3, '0') + '.png'); fs.writeFileSync(s, `${ma}\nxem_rieng = ${chi[n]}\n`)
        const r = await goi(['render', '--view', goc, '--size', String(co), '--out', p, s]); if (r.ma !== 0) throw new Loi(`Không vẽ được ${chi[n]}: ` + (r.loi + r.ra).trim().slice(0, 900))
      }
    }
    await Promise.all(Array.from({ length: Math.min(4, chi.length) }, lam))
    const cot = Math.ceil(Math.sqrt(chi.length)), to = path.join(ra, ten + '.png')
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(tam, '%03d.png'), '-vf', `tile=${cot}x${Math.ceil(chi.length / cot)}`, '-frames:v', '1', to], { windowsHide: true, encoding: 'utf8' })
    if (r.status !== 0) throw new Loi('ffmpeg không ghép được ảnh: ' + String(r.stderr || r.error?.message).slice(-500))
    console.log(`Tờ ảnh ${cot} cột, trái sang phải: ${chi.join(', ')}\n${to}`)
  } finally { fs.rmSync(tam, { recursive: true, force: true }) }
}
async function tra() { const r = await goi(['spec', ...(d[1] ? ['--topic', d[1]] : [])]); process.stdout.write(r.ra + r.loi); if (r.ma) process.exitCode = 1 }
const kiem = () => { const b = banCo(); console.log(b ? `Có Sculta ${b}${b === BAN ? '' : `, bộ này thử với ${BAN}`}.` : 'Chưa có Sculta. Không bắt buộc: phim vẫn dựng được bằng hình khối của Three.js.'); if (!b) process.exitCode = 1 }
const LENH = { kiem, cai, tao, xem, xuat, tra }
try { if (!Object.hasOwn(LENH, d[0] ?? '')) { console.log(DUNG); process.exitCode = d[0] ? 1 : 0 } else await LENH[d[0]]() } catch (e) { console.error(e instanceof Loi ? 'LỖI: ' + e.message : e); process.exitCode = 1 }
