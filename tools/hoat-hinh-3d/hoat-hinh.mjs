#!/usr/bin/env node
// Dựng phim hoạt hình 3D nhiều nhân vật bằng Three.js. Cần Node 20+, ffmpeg, Chrome hoặc Edge, Python 3.10+ (numpy scipy pillow; faster-whisper khi có giọng).
import fs from 'fs'
import path from 'path'
import { spawnSync } from 'child_process'
const DAY = import.meta.dirname, [lenh, tm, ...con] = process.argv.slice(2)
const DUNG = `Dùng: node tools/hoat-hinh-3d/hoat-hinh.mjs <lệnh> <thư mục dự án> ...
  kiem                               xem máy đủ phần mềm chưa
  tao      <dự án>                   tạo dự án từ phim mẫu 2 cảnh (không ghi đè)
  lich     <dự án>                   kịch bản -> lịch phim (chưa có giọng thì ước thời lượng)
  khung    <dự án> <cảnh,cảnh> [cao] tờ soát 3 khung mỗi cú
  do       <dự án> [cảnh,cảnh]       đo khớp tay, chân, đầu ở mọi khung
  kho      <dự án> [nen,vai,tay,mat,do]  tờ xem kho bối cảnh, vai, hình tay, nét mặt, đạo cụ
  giong    <dự án> [xem | mã,mã]     tạo giọng từng vai (cần giong/tran.txt sau khi người dùng đồng ý số ký tự)
  nghe     <dự án> [--tai]           Whisper lấy mốc từng từ của giọng
  khop     <dự án>                   cắt câu, khẩu hình, rồi tự chạy lại lich
  am       <dự án>                   trộn thoại, tiếng động, nhạc
  nghe-lai <dự án> [từ] [đến]        Whisper nghe bản trộn, so với lời
  xuat     <dự án> <cao> [cảnh]      vẽ khung (360 nháp, 1080 bản cuối), chạy lại là tiếp tục
  ghep     <dự án> <cao> <ra.mp4>    ghép hình và tiếng
  phu-de   <dự án> <ra.srt>          phụ đề từ lịch phim
  soat     <dự án> <video.mp4>       dò khung đen, nháy, nhảy hình, đứng hình, đo tiếng`
const thoat = (m, c = 1) => { console.log(m); process.exit(c) }
const thu = (l, a) => spawnSync(l, a, { encoding: 'utf8', windowsHide: true })
const PY = [process.env.YTM_PYTHON, 'python', 'python3', 'py'].find(x => x && thu(x, ['-c', 'import sys;sys.exit(sys.version_info<(3,10))']).status === 0)
if (lenh === 'kiem') {
  const w = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)
  const cr = [process.env.YTM_CHROME, ...w.flatMap(x => [path.join(x, 'Google/Chrome/Application/chrome.exe'), path.join(x, 'Microsoft/Edge/Application/msedge.exe')]), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].some(x => x && fs.existsSync(x))
  const m = g => PY && thu(PY, ['-c', 'import ' + g]).status === 0, dong = (t, ok, sua) => console.log(ok ? 'được ' : 'THIẾU', t, ok ? '' : '-> ' + sua)
  dong('Node 20+', +process.versions.node.split('.')[0] >= 20, 'cài Node 20 trở lên')
  dong('Chrome hoặc Edge', cr, 'cài Chrome, hoặc đặt YTM_CHROME'); dong('ffmpeg', thu('ffmpeg', ['-version']).status === 0, 'cài ffmpeg'); dong('Python 3.10+', !!PY, 'cài Python 3')
  for (const [g, c] of [['numpy', 'numpy'], ['scipy', 'scipy'], ['PIL', 'pillow'], ['faster_whisper', 'faster-whisper (chỉ cần khi có giọng)']]) dong(g, m(g), 'pip install ' + c)
  process.exit(0)
}
const VIEC = { kho: ['kho'], lich: ['lich'], khung: ['khung'], do: ['do'], giong: ['giong'], nghe: ['nghe', 'ca'], khop: ['khop'], am: ['am'], 'nghe-lai': ['nghe', 'tron'], xuat: ['xuat'], ghep: ['ghep'], 'phu-de': ['phu_de'], soat: ['soat'] }
if (!tm || (lenh !== 'tao' && !VIEC[lenh])) thoat(DUNG)
const HH = path.resolve(tm)
if (lenh === 'tao') {
  if (fs.existsSync(path.join(HH, 'kich-ban.py'))) thoat('Đã có dự án ở ' + HH + ', không ghi đè.')
  fs.cpSync(path.join(DAY, 'mau'), HH, { recursive: true, force: false }); thoat(`Đã tạo ${HH}\nTiếp theo: lich, rồi khung ... 1,2`, 0)
}
if (!fs.existsSync(path.join(HH, 'kich-ban.py'))) thoat('Không thấy kich-ban.py trong ' + HH + '. Tạo dự án bằng lệnh tao.')
if (!PY) thoat('Không thấy Python 3.10+. Cài Python hoặc đặt YTM_PYTHON.')
if (['khung', 'xuat', 'ghep', 'phu-de', 'soat'].includes(lenh) && !con.length) thoat(DUNG)
// đường dẫn video, phụ đề tính từ chỗ người gọi đang đứng, không phải từ thư mục dự án
if (lenh === 'ghep' && con[1]) con[1] = path.resolve(con[1]); else if (lenh === 'ghep') thoat(DUNG)
if (['phu-de', 'soat'].includes(lenh)) con[0] = path.resolve(con[0])
const chay = (f, a) => { const r = spawnSync(PY, [path.join(DAY, 'py', f + '.py'), ...a], { stdio: 'inherit', env: { ...process.env, HH, PYTHONUTF8: '1', PYTHONDONTWRITEBYTECODE: '1' } }); if (r.status) process.exit(r.status ?? 1) }
const [f, ...dau] = VIEC[lenh]; chay(f, [...dau, ...con]); if (lenh === 'khop') chay('lich', [])
