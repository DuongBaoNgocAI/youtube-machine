// Một tiến trình vẽ khung. hoat-hinh.mjs gọi, ít khi chạy tay.
// node dung.mjs <dự án> <thư mục ra> <cao> <fps | mốc,mốc> <cảnh.js> [từ giây] [đến giây]
// Biến: PHAN="[phần,tổng,.1,.5,.9]" vẽ theo phần của từng cú; YTM_ANGLE đổi bộ vẽ; HAN số giây tối đa (540)
import http from 'http'
import fs from 'fs'
import path from 'path'
import { spawn, spawnSync } from 'child_process'
import { moHoSo, xoaHoSo } from '../phim-3d/ho-so-tam.mjs'

const DAY = import.meta.dirname, [, , DA, ra, cao, m, canh, a = '0', b = '8'] = process.argv
const NOI = [path.join(DA, 'web'), path.join(DAY, 'web')], LIB = path.join(DAY, '../phim-3d/web/lib'), LUOI = path.join(DAY, '_cache', 'luoi')
const H = +cao, moc = m.includes(',') ? m.split(',').map(Number) : Array.from({ length: Math.round((b - a) * m) }, (_, i) => +a + i / m)
fs.mkdirSync(ra, { recursive: true }); fs.mkdirSync(LUOI, { recursive: true })
const w = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)
const exe = [process.env.YTM_CHROME, ...w.map(x => path.join(x, 'Google/Chrome/Application/chrome.exe')), ...w.map(x => path.join(x, 'Microsoft/Edge/Application/msedge.exe')), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(x => x && fs.existsSync(x))
if (!exe) { console.log('LỖI Không thấy Chrome hay Edge. Cài một trong hai, hoặc đặt YTM_CHROME.'); process.exit(3) }
const LOAI = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.bin': 'application/octet-stream' }
const t0 = Date.now(), hs = moHoSo('ytm-hoathinh-'); let con, loi = 0, xong = 0
const het = c => {
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(con.pid), '/t', '/f'], { stdio: 'ignore', windowsHide: true }); else con.kill('SIGKILL')
  xoaHoSo(hs); console.log(xong, 'khung', ((Date.now() - t0) / 1000).toFixed(1) + 's'); process.exit(c)
}
const s = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), p = decodeURIComponent(u.pathname.slice(1)) || 'index.html'
  if (q.method === 'POST') {
    const x = []; q.on('data', d => x.push(d)); q.on('end', () => {
      r.writeHead(204).end(); const B = Buffer.concat(x)
      if (p === 'luu') { const f = path.join(LUOI, u.searchParams.get('k').replace(/[^\w.]/g, '')); fs.writeFileSync(f + '~' + process.pid, B); try { fs.renameSync(f + '~' + process.pid, f) } catch { fs.rmSync(f + '~' + process.pid, { force: true }) } }
      else if (p === 'khung') { xong++; fs.writeFileSync(path.join(ra, String(+u.searchParams.get('i')).padStart(4, '0') + '.jpg'), B) }
      else if (p === 'cu') fs.writeFileSync(path.join(ra, 'cu.json'), B)
      else if (p === 'loi') { const e = B.toString(); if (!e.startsWith('CHE ')) loi = 1; console.log(loi ? 'LỖI' : 'LƯU Ý', e.slice(0, 1500)) }
      else if (p === 'het') het(loi)
    }); return
  }
  const json = o => r.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(o))
  if (p === 'viec') return json({ W: +process.env.RONG || Math.round(H * 16 / 9), H, ss: +process.env.SS || 2, moc, canh, phan: process.env.PHAN ? JSON.parse(process.env.PHAN) : null })
  if (p === 'luoi/ds') return json(fs.readdirSync(LUOI).filter(x => !x.includes('~')))
  if (p.includes('..')) return r.writeHead(404).end()
  const f = p.startsWith('luoi/') ? path.join(LUOI, p.slice(5)) : p.startsWith('lib/') ? path.join(LIB, p.slice(4)) : NOI.map(n => path.join(n, p)).find(x => fs.existsSync(x))
  if (!f || !fs.existsSync(f)) return r.writeHead(404).end()
  r.writeHead(200, { 'content-type': LOAI[path.extname(f)] || 'text/plain', 'cache-control': 'no-store' }).end(fs.readFileSync(f))
}).listen(0, '127.0.0.1', () => {
  const ve = process.env.YTM_ANGLE || (process.platform === 'win32' ? 'd3d11' : process.platform === 'darwin' ? 'metal' : 'gl')
  con = spawn(exe, ['--headless=new', '--user-data-dir=' + hs, '--no-first-run', '--disable-extensions', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=' + ve, `http://127.0.0.1:${s.address().port}/`], { stdio: 'ignore' })
})
setTimeout(() => { console.log('LỖI quá giờ'); het(2) }, (+process.env.HAN || 540) * 1000)
