#!/usr/bin/env node
// Dựng phim 3D một cú máy liền bằng Three.js. Cần Node 18+, ffmpeg, Chrome hoặc Edge. Tiếng cần thêm Python có numpy, scipy.
// Chạy không tham số để xem cách dùng.
import fs from 'fs'
import os from 'os'
import path from 'path'
import http from 'http'
import crypto from 'crypto'
import { fileURLToPath } from 'url'
import { spawn, spawnSync } from 'child_process'

const DAY = path.dirname(fileURLToPath(import.meta.url)), WEB = path.join(DAY, 'web'), MAU = path.join(DAY, 'phim-mau')
const DUNG = `Dùng: node tools/phim-3d/phim-3d.mjs <lệnh>
  danh-sach                                      phim mẫu có sẵn để học cách làm
  tao  <thư mục> <tên>                           tạo phim/<tên>.js và am/<tên>.py từ bản khởi đầu
  khung <thư mục> <tên> <giây,giây,...>          vẽ thử các mốc, ghép tờ khung   [--luoi 4x3] [--rong 640] [--co 540]
  noi  <thư mục> <tên> <giây>                    vẽ dày 12 khung quanh một chỗ nối [--rong-noi 1.5]
  tieng <thư mục> <tên>                          làm am/<tên>.wav                 [--kho thư-mục;thư-mục]
  dung <thư mục> <tên>                           nháp 540p                        [--co 1080] [--giong file] [--kbps 3400] [--tu 0 --den 10] [--khong-tieng]
  soat <video.mp4> [--ra thư-mục]                dò khung đen, điểm nhảy hình, đo tiếng, ghép ảnh chỗ nghi`
class Loi extends Error {}
const vao = process.argv.slice(2), a = {}, d = []
for (let i = 0; i < vao.length; i++) if (vao[i].startsWith('--')) { const co = vao[i + 1] !== undefined && !vao[i + 1].startsWith('--'); a[vao[i].slice(2)] = co ? vao[++i] : true } else d.push(vao[i])
const so = (k, m) => { if (a[k] === undefined) return m; const v = Number(a[k]); if (!Number.isFinite(v)) throw new Loi(`--${k} phải là số`); return v }
const chay = (lenh, ts, o = {}) => { const r = spawnSync(lenh, ts, { maxBuffer: 1 << 30, windowsHide: true, ...o }); if (r.error) throw new Loi(`Không chạy được ${lenh}: ${r.error.message}`); if (r.status !== 0 && !o.boQua) throw new Loi(`${lenh} lỗi: ${String(r.stderr || r.stdout).slice(-900)}`); return r }
const ff = (...ts) => chay('ffmpeg', ['-hide_banner', '-v', 'error', '-y', ...ts])
const doDai = f => Number(String(chay('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout).trim())
function duAn() {
  const [, tm, ten] = d; if (!tm || !ten) throw new Loi(DUNG); if (!/^[a-z0-9-]+$/.test(ten)) throw new Loi('Tên phim chỉ gồm chữ thường không dấu, số và gạch ngang.')
  return { tm: path.resolve(tm), ten }
}
function trinhDuyet() {
  const w = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)
  const f = [process.env.YTM_CHROME, ...w.map(x => path.join(x, 'Google/Chrome/Application/chrome.exe')), ...w.map(x => path.join(x, 'Microsoft/Edge/Application/msedge.exe')), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean).find(x => fs.existsSync(x))
  if (!f) throw new Loi('Không thấy Chrome hay Edge. Cài một trong hai, hoặc đặt biến YTM_CHROME trỏ tới file chạy.'); return f
}
const LOAI = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' }
// Mở trình duyệt ẩn, chạy một việc: vẽ khung ra thư mục, hoặc ghi luồng hình H.264 vào file
function ve(tm, ten, viec, { khungRa, hinhRa }) {
  const co = [path.join(tm, 'phim'), MAU].some(t => fs.existsSync(path.join(t, ten + '.js'))); if (!co) throw new Loi(`Không thấy phim/${ten}.js trong ${tm}`)
  const exe = trinhDuyet(), ma = '/' + crypto.randomBytes(8).toString('hex') + '/', hoSo = fs.mkdtempSync(path.join(os.tmpdir(), 'ytm-phim3d-'))
  if (hinhRa) fs.writeFileSync(hinhRa, '')
  return new Promise((duoc, hong) => {
    let con, mat = Date.now(), het = false, canh; const loiGL = []
    const ket = e => {
      if (het) return; het = true; clearInterval(canh); may.close()
      if (con?.pid) { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(con.pid), '/t', '/f'], { stdio: 'ignore', windowsHide: true }); else con.kill('SIGKILL') }
      try { fs.rmSync(hoSo, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) } catch {}
      e ? hong(e) : loiGL.length ? hong(new Loi('Shader hoặc mã phim báo lỗi:\n' + loiGL.slice(0, 3).join('\n').slice(0, 3000))) : duoc()
    }
    const may = http.createServer((q, r) => {
      const u = new URL(q.url, 'http://x'); if (!u.pathname.startsWith(ma)) return r.writeHead(404).end()
      const goc = decodeURIComponent(u.pathname.slice(ma.length)) || 'index.html'; mat = Date.now()
      if (q.method === 'POST') {
        const m = []; q.on('data', x => m.push(x)); q.on('end', () => {
          const b = Buffer.concat(m); r.writeHead(204).end(); mat = Date.now()
          if (goc === 'nhat-ky') { const s = b.toString(); if (/khung,/.test(s)) process.stdout.write('\r' + s + '   '); else if (!/^t=[\d.]+ \d+ ms$/.test(s)) loiGL.push(s) }
          else if (goc === 'manh') fs.appendFileSync(hinhRa, b)
          else if (goc === 'khung') fs.writeFileSync(path.join(khungRa, String(viec.khung.indexOf(Number(u.searchParams.get('t')))).padStart(3, '0') + '.jpg'), b)
          else if (goc === 'loi') ket(new Loi(loiGL.concat(b.toString()).join('\n').slice(0, 3000))); else if (goc === 'het') { if (hinhRa) console.log(); ket() }
        }); return
      }
      if (goc === 'viec') return r.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ ten, ...viec }))
      if (goc.includes('..') || !LOAI[path.extname(goc)]) return r.writeHead(404).end()
      const f = (goc.startsWith('phim/') ? [path.join(tm, goc), path.join(MAU, goc.slice(5))] : [path.join(WEB, goc)]).find(x => fs.existsSync(x)); if (!f) return r.writeHead(404).end()
      r.writeHead(200, { 'content-type': LOAI[path.extname(f)] + '; charset=utf-8', 'cache-control': 'no-store' }).end(fs.readFileSync(f))
    }).listen(0, '127.0.0.1', () => {
      const ts = ['--headless=new', `--user-data-dir=${hoSo}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--enable-gpu', '--ignore-gpu-blocklist']
      if (process.platform === 'win32') ts.push('--use-angle=' + (process.env.YTM_ANGLE || 'd3d11')); ts.push(`http://127.0.0.1:${may.address().port}${ma}index.html`)
      con = spawn(exe, ts, { stdio: 'ignore', windowsHide: true }); con.on('error', e => ket(new Loi('Không mở được trình duyệt: ' + e.message)))
    })
    canh = setInterval(() => { if (Date.now() - mat > 240000) ket(new Loi('Quá 4 phút không có tín hiệu. Shader có thể quá nặng, thử vẽ một mốc ở --co 360.')) }, 5000)
    for (const s of ['SIGINT', 'SIGTERM']) process.once(s, () => ket(new Loi('Đã dừng.')))
  })
}
async function veKhung(moc, nhan) {
  const { tm, ten } = duAn(), H = so('co', 540), ra = path.join(tm, 'khung', ten); fs.mkdirSync(ra, { recursive: true }); for (const f of fs.readdirSync(ra)) if (/^\d{3}\.jpg$/.test(f)) fs.unlinkSync(path.join(ra, f))
  await ve(tm, ten, { W: Math.round(H * 16 / 9 / 2) * 2, H, fps: 60, sub: so('sub', 4), khung: moc }, { khungRa: ra })
  const cot = Math.min(4, Math.ceil(Math.sqrt(moc.length))), luoi = a.luoi || `${cot}x${Math.ceil(moc.length / cot)}`, to = path.join(tm, 'khung', `${ten}-${nhan}.png`)
  ff('-i', path.join(ra, '%03d.jpg'), '-vf', `scale=${so('rong', 640)}:-2,tile=${luoi}`, '-frames:v', '1', to); console.log(`Tờ khung (trái sang phải, trên xuống dưới): ${to}`)
}
function python() { for (const p of [process.env.YTM_PYTHON, 'python', 'python3', 'py'].filter(Boolean)) { const r = spawnSync(p, ['-c', 'import numpy, scipy'], { windowsHide: true }); if (!r.error && r.status === 0) return p } throw new Loi('Làm tiếng cần Python có numpy và scipy: pip install numpy scipy. Hoặc dựng với --khong-tieng.') }
function lamTieng(tm, ten) {
  const f = [path.join(tm, 'am', ten + '.py'), path.join(DAY, 'am-mau', ten + '.py')].find(x => fs.existsSync(x)); if (!f) throw new Loi(`Không thấy am/${ten}.py. Muốn phim câm thì thêm --khong-tieng.`)
  const am = path.join(tm, 'am'); fs.mkdirSync(am, { recursive: true }); const kho = [a.kho, path.join(tm, 'tieng-dong'), process.env.PHIM3D_TIENG].filter(x => typeof x === 'string').flatMap(x => x.split(path.delimiter)).filter(Boolean).map(x => path.resolve(x)).join(path.delimiter)
  chay(python(), [f], { env: { ...process.env, PYTHONPATH: DAY, PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1', PHIM3D_AM: am, PHIM3D_TIENG: kho } }); return path.join(am, ten + '.wav')
}
async function dung() {
  const { tm, ten } = duAn(), H = so('co', 540), cuoi = H >= 1080, ra = path.join(tm, 'ra'); fs.mkdirSync(ra, { recursive: true }); if (H > 1080) throw new Loi('Chỉ dựng tới 1080p.')
  const tho = path.join(ra, ten + '.h264'), tu = so('tu', 0), motDoan = a.tu !== undefined || a.den !== undefined, wav = a['khong-tieng'] || motDoan ? null : lamTieng(tm, ten)
  if (motDoan) console.log('Dựng một đoạn: không ghép tiếng.')
  await ve(tm, ten, { W: Math.round(H * 16 / 9 / 2) * 2, H, fps: 60, sub: so('sub', cuoi ? 4 : 2), bitrate: cuoi ? 60e6 : 16e6, tu, ...(a.den !== undefined ? { den: so('den') } : {}) }, { hinhRa: tho })
  const vao = ['-r', '60', '-i', tho]; let am = ['-an']
  const chuan = 'loudnorm=I=-14:TP=-1.2:LRA=11'
  if (wav) vao.push('-i', wav); if (a.giong && !motDoan) vao.push('-i', path.resolve(String(a.giong)))
  if (wav && a.giong) am = ['-filter_complex', `[2:a]aresample=48000,aformat=channel_layouts=stereo,asplit[g][k];[1:a]volume=.55[n];[n][k]sidechaincompress=threshold=.03:ratio=8:attack=30:release=350[h];[h][g]amix=inputs=2:duration=first:normalize=0,${chuan}[o]`, '-map', '0:v', '-map', '[o]']
  else if (wav || (a.giong && !motDoan)) am = ['-map', '0:v', '-map', '1:a', '-af', chuan]
  const mau = ['-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart'], tg = am[0] === '-an' ? [] : ['-ar', '48000', '-c:a', 'aac', '-b:a', '192k']
  const xuat = (f, q) => { ff(...vao, ...am, '-c:v', 'libx264', '-preset', 'medium', ...q, ...mau, ...tg, f); console.log(`${f} (${(fs.statSync(f).size / 1e6).toFixed(1)} MB, ${doDai(f).toFixed(1)} giây)`) }
  if (motDoan) xuat(path.join(ra, `${ten}-doan-${tu}.mp4`), ['-crf', '20'])
  else if (!cuoi) xuat(path.join(ra, `${ten}-nhap.mp4`), ['-crf', '22'])
  else { xuat(path.join(ra, `${ten}-1080p.mp4`), ['-crf', '18', '-maxrate', '10M', '-bufsize', '20M']); xuat(path.join(ra, `${ten}-ban-nhe.mp4`), ['-b:v', `${so('kbps', 3400)}k`, '-maxrate', '6500k', '-bufsize', '10M']) }
  fs.unlinkSync(tho); console.log('Chạy tiếp lệnh soat trước khi gửi hay đăng.')
}
// Dò lỗi chỉ lộ trong một, hai khung: ô đen, đen cả hình, nhảy cảnh. Tờ khung 1 giây một ảnh không bắt được loại này.
async function soat() {
  const f = d[1]; if (!f || !fs.existsSync(f)) throw new Loi('Thiếu file video.')
  const W = 160, H = 90, n = W * H, fps = (([x, y]) => x / (y || 1))(String(chay('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', f]).stdout).trim().split('/').map(Number)), dai = doDai(f), nghi = [], vong = []
  const xet = k => { // khung giữa của 5 khung gần nhất
    for (const g of [1, 2]) { const p = vong[2 - g], b = vong[2], q = vong[2 + g]; let dem = 0, o = 0; const m = new Uint8Array(n)
      for (let i = 0; i < n; i++) if (b[i] <= 19 && p[i] > b[i] + 9 && q[i] > b[i] + 9) { m[i] = 1; dem++ }
      if (dem < 9) continue
      for (let y = 1; y < H - 1 && !o; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (m[i] && m[i - 1] && m[i + 1] && m[i - W] && m[i + W] && m[i - W - 1] && m[i - W + 1] && m[i + W - 1] && m[i + W + 1]) { o = 1; break } }
      if (o) { nghi.push([k / fps, dem]); return } }
  }
  const den = new Promise((duoc, hong) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-i', f, '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-'], { windowsHide: true }); let du = Buffer.alloc(0), k = 0
    p.stdout.on('data', c => { du = du.length ? Buffer.concat([du, c]) : c; while (du.length >= n) { vong.push(du.subarray(0, n)); du = du.subarray(n); if (vong.length > 5) vong.shift(); if (vong.length === 5) xet(k - 2); k++ } })
    p.on('error', hong); p.on('close', c => c ? hong(new Loi('ffmpeg không đọc được video')) : duoc(k))
  })
  const doc = ts => new Promise((duoc, hong) => { const p = spawn('ffmpeg', ['-hide_banner', '-nostats', '-i', f, ...ts, '-f', 'null', '-'], { windowsHide: true }); let s = ''; p.stderr.on('data', x => { s += x }); p.on('error', hong); p.on('close', () => duoc(s)) })
  const [khung, nhay, tieng] = await Promise.all([den, doc(['-vf', 'scale=480:-1,scdet=t=4', '-an']), doc(['-vn', '-af', 'ebur128=peak=true:framelog=verbose'])])
  const cat = [...nhay.matchAll(/scd\.score: ([\d.]+), lavfi\.scd\.time: ([\d.]+)/g)].map(m => [Number(m[2]), Number(m[1])])
  const gom = ds => { const r = []; for (const [t, v] of ds) { const c = r.at(-1); if (c && t - c.den < .5) { c.den = t; c.n++; if (v > c.v) { c.v = v; c.t = t } } else r.push({ tu: t, den: t, t, v, n: 1 }) } return r }
  const A = gom(nghi), B = gom(cat), so1 = (r, x) => (tieng.match(r)?.[1] ?? x)
  console.log(`${path.basename(f)}: ${khung} khung, ${dai.toFixed(1)} giây`)
  console.log(`Tiếng: ${so1(/I:\s+(-?[\d.]+) LUFS/, 'không có')} LUFS, đỉnh ${so1(/Peak:\s+(-?[\d.]+) dBFS/, '?')} dBFS`)
  console.log(`Ô đen chớp nhoáng: ${A.length ? A.map(c => `${c.t.toFixed(2)}s (${c.n} khung${c.v >= n * .05 ? ', MẢNG LỚN, gần như chắc là lỗi' : c.n > 6 ? ', mảng nhỏ, hay do chuyển động nhanh' : ', mảng nhỏ'})`).join('; ') : 'không thấy'}`)
  console.log(`Điểm nhảy hình: ${B.length ? B.map(c => `${c.t.toFixed(2)}s (điểm ${c.v.toFixed(1)})`).join('; ') : 'không thấy'}`)
  const lon = c => A.includes(c) && c.v >= n * .05 ? 1 : 0, cho = [...A, ...B].sort((x, y) => lon(y) - lon(x) || x.n - y.n || y.v - x.v).slice(0, 10).sort((x, y) => x.t - y.t); if (!cho.length) return
  const ra = path.resolve(typeof a.ra === 'string' ? a.ra : path.dirname(f)), tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ytm-soat-')); fs.mkdirSync(ra, { recursive: true })
  cho.forEach((c, i) => ff('-ss', String(Math.max(0, c.t - 2.5 / fps)), '-i', f, '-vf', 'scale=400:-2,tile=6x1', '-frames:v', '1', path.join(tam, String(i).padStart(2, '0') + '.png')))
  const to = path.join(ra, path.basename(f, path.extname(f)) + '-nghi.png'); ff('-i', path.join(tam, '%02d.png'), '-vf', `tile=1x${cho.length}`, '-frames:v', '1', to); fs.rmSync(tam, { recursive: true, force: true })
  console.log(`Phải mở ảnh này xem từng hàng (${cho.map(c => c.t.toFixed(2) + 's').join(', ')}): ${to}`)
}
function tao() {
  const { tm, ten } = duAn(); for (const [t, duoi, mau] of [['phim', '.js', 'khoi-dau.js'], ['am', '.py', 'khoi-dau.py']]) {
    const f = path.join(tm, t, ten + duoi); fs.mkdirSync(path.dirname(f), { recursive: true }); if (fs.existsSync(f)) { console.log(`Đã có, giữ nguyên: ${f}`); continue }
    fs.writeFileSync(f, fs.readFileSync(path.join(t === 'phim' ? MAU : path.join(DAY, 'am-mau'), mau), 'utf8').replaceAll('khoi-dau', ten)); console.log(`Đã tạo ${f}`) }
}
const moc = s => { const m = String(s || '').split(',').map(Number); if (!m.length || m.some(x => !Number.isFinite(x)) || !s) throw new Loi('Thiếu danh sách giây, ví dụ 0.5,3,6.5'); return m }
const LENH = {
  'danh-sach': () => console.log(fs.readdirSync(MAU).map(f => f.replace('.js', '') + ': ' + (fs.readFileSync(path.join(MAU, f), 'utf8').match(/^\/\/ ?(.*)/)?.[1] || '')).join('\n')),
  tao, khung: () => veKhung(moc(d[3]), 'to'), noi: () => { const t = moc(d[3])[0], r = so('rong-noi', 1.5); return veKhung(Array.from({ length: 12 }, (_, i) => Math.max(0, +(t - r / 2 + r * i / 11).toFixed(3))), 'noi') },
  tieng: () => { const { tm, ten } = duAn(); console.log(lamTieng(tm, ten)) }, dung, soat,
}
try { if (!LENH[d[0]]) { console.log(DUNG); process.exitCode = d[0] ? 1 : 0 } else await LENH[d[0]]() } catch (e) { console.error(e instanceof Loi ? 'LỖI: ' + e.message : e); process.exitCode = 1 }
