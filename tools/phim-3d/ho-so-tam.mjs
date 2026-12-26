// Hồ sơ Chrome tạm cho các script dựng khung: mở lúc bắt đầu, xóa lúc xong.
// Trên Windows, Chrome vừa bị taskkill vẫn giữ file thêm một lúc, và fs.rmSync của Node 24 gặp EPERM là báo lỗi ngay,
// không dùng tới maxRetries. Vì vậy phải tự chờ rồi thử lại, nếu không mỗi lần chạy để sót hàng chục MB trong Temp.
import fs from 'fs'
import os from 'os'
import path from 'path'

const nghi = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
const conSong = pid => { try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' } }

// Tên thư mục là <tiền tố><pid>-<ngẫu nhiên>. Lần chạy trước bị ngắt giữa chừng thì pid đã chết: dọn luôn.
export function moHoSo(tienTo) {
  try {
    for (const ten of fs.readdirSync(os.tmpdir())) {
      if (!ten.startsWith(tienTo)) continue
      const m = /^(\d+)-[A-Za-z0-9]{6}$/.exec(ten.slice(tienTo.length))
      if (m && !conSong(Number(m[1]))) try { fs.rmSync(path.join(os.tmpdir(), ten), { recursive: true, force: true }) } catch {}
    }
  } catch {}
  return fs.mkdtempSync(path.join(os.tmpdir(), `${tienTo}${process.pid}-`))
}

// Gọi sau khi đã tắt Chrome. Thử lại tới khi xóa được, quá hạn thì báo ra stderr thay vì im lặng.
export function xoaHoSo(thuMuc, han = 10000) {
  for (const het = Date.now() + han; ;) {
    try { fs.rmSync(thuMuc, { recursive: true, force: true }); return true } catch (e) {
      if (Date.now() >= het) { console.error(`Chưa xóa được hồ sơ tạm ${thuMuc}: ${e.code || e.message}`); return false }
      nghi(150)
    }
  }
}
