#!/usr/bin/env node
// Tiếng phòng (room tone) cho giọng đọc AI. Giọng AI quá sạch, chỗ ngừng là lặng tuyệt đối nên nghe ra máy.
// Trộn thật nhỏ một bản ghi tiếng quạt / điều hòa / phòng trống dưới giọng để nghe như thu trong phòng thật.
// Cần ffmpeg và ffprobe (hoặc đặt biến FFMPEG, FFPROBE). Chỉ cần Node 18+.
//
//   node tieng_phong.mjs kiem  <file ghi>                       soát bản ghi: độ dài, mức ồn, tiếng lạ (cộp, nói, xe)
//   node tieng_phong.mjs nap   <file ghi> --ten quat-tran [--ghi-chu "..."] [--nguon "link + giấy phép"]
//                                                              cắt đoạn sạch dài nhất, lưu vào kho chung
//   node tieng_phong.mjs ds                                     liệt kê kho
//   node tieng_phong.mjs tron  <giong.mp3> --phong <tên|file> [--thap 36] [--thu 30] [--thay] [--out file]
//
// Kho chung mọi kênh: channels/_tieng-phong/ (lệnh cập nhật giữ nguyên channels/). Đặt biến TIENG_PHONG_KHO để đổi.
// tron  : đo độ lớn giọng (LUFS) và tiếng phòng, chỉnh tiếng phòng thấp hơn giọng --thap dB (mặc định 36),
//         nối vòng bản ghi (xuôi, ngược xen kẽ, hòa mép) cho đủ dài, bắt đầu ở điểm ngẫu nhiên cố định theo tên file,
//         vào ra nhẹ 0,2 giây. Độ dài và mốc giọng giữ nguyên nên SRT không phải làm lại.
//         --thap 30,36,42 tạo nhiều bản để nghe so. --thu 30 chỉ trộn 30 giây đầu để nghe nhanh.
//         Mặc định ghi <giong>.phong.mp3. --thay: chuyển giọng gốc thành <giong>.goc.mp3 và ghi bản trộn vào đúng tên cũ,
//         để các bước dựng sau không phải đổi đường dẫn. Đã có .goc.mp3 thì luôn trộn từ bản gốc (không trộn chồng).

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const FFPROBE = process.env.FFPROBE || 'ffprobe';
const KHO = path.resolve(process.env.TIENG_PHONG_KHO || 'channels/_tieng-phong');
const CUA_SO = 0.25; // giây mỗi cửa sổ khi dò tiếng lạ

function thoat(msg) { console.error('Lỗi: ' + msg); process.exit(1); }

function doiSo(argv) {
  const pos = [], opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) opt[k] = argv[++i]; else opt[k] = true;
    } else pos.push(a);
  }
  return { pos, opt };
}

function chay(bin, args) {
  const r = spawnSync(bin, args, { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.error) thoat(`không chạy được ${bin} (chưa cài hoặc không có trong PATH)`);
  return r;
}

function thongTin(f) {
  const r = chay(FFPROBE, ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate,channels:format=duration', '-of', 'json', f]);
  if (r.status !== 0) thoat(`ffprobe không đọc được ${f}`);
  const j = JSON.parse(r.stdout);
  const s = (j.streams || [])[0];
  if (!s) thoat(`${f} không có dải âm thanh`);
  return { dai: +j.format.duration, sr: +s.sample_rate, kenh: +s.channels };
}

// LUFS tích hợp. Tiếng phòng quá nhỏ bị cổng tuyệt đối -70 cắt mất thì trả null.
function doLufs(f, loc = '') {
  const r = chay(FFMPEG, ['-hide_banner', '-nostats', '-i', f, '-af', (loc ? loc + ',' : '') + 'ebur128=framelog=quiet', '-f', 'null', '-']);
  const m = [...r.stderr.matchAll(/I:\s+(-?[\d.]+|-inf)\s+LUFS/g)].pop();
  if (!m || m[1] === '-inf') return null;
  const v = +m[1];
  return v <= -69.5 ? null : v;
}

// Mức RMS (dBFS) từng cửa sổ CUA_SO giây, đã gộp về mono.
function rmsTungCuaSo(f) {
  const n = Math.round(48000 * CUA_SO);
  const r = chay(FFMPEG, ['-hide_banner', '-nostats', '-i', f, '-af',
    `aformat=channel_layouts=mono,aresample=48000,asetnsamples=n=${n}:p=0,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-`,
    '-f', 'null', '-']);
  const out = [];
  for (const m of r.stdout.matchAll(/RMS_level=(-?[\d.]+|-inf)/g)) out.push(m[1] === '-inf' ? -120 : +m[1]);
  return out;
}

function trungVi(a) { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)] ?? -120; }

function phanTich(f) {
  const tt = thongTin(f);
  const rms = rmsTungCuaSo(f);
  if (!rms.length) thoat('không đo được mức âm của bản ghi');
  const tv = trungVi(rms);
  // Tiếng lạ: to hơn trung vị 6 dB (cộp, nói, xe, chó sủa) hoặc tụt hẳn 15 dB (mất tiếng, tắt quạt).
  const xau = rms.map(v => v > tv + 6 || v < tv - 15);
  const doan = []; let bd = null;
  xau.forEach((x, i) => { if (x && bd === null) bd = i; if (!x && bd !== null) { doan.push([bd, i]); bd = null; } });
  if (bd !== null) doan.push([bd, xau.length]);
  // Đoạn sạch dài nhất, chừa mỗi đầu một cửa sổ.
  let tot = [0, 0], cur = null;
  xau.forEach((x, i) => {
    if (!x) { if (cur === null) cur = i; if (i + 1 - cur > tot[1] - tot[0]) tot = [cur, i + 1]; }
    else cur = null;
  });
  let a = tot[0] * CUA_SO, b = Math.min(tt.dai, tot[1] * CUA_SO);
  if (tot[0] > 0) a += CUA_SO;
  if (tot[1] < xau.length) b -= CUA_SO;
  const lufs = doLufs(f);
  return { ...tt, trungVi: tv, lufs, tiengLa: doan.map(([s, e]) => [s * CUA_SO, e * CUA_SO]), sach: [Math.max(0, a), Math.max(0, b)] };
}

const giay = s => { const m = Math.floor(s / 60), x = s - m * 60; return `${m}:${x.toFixed(1).padStart(4, '0')}`; };

function inPhanTich(f, p) {
  const dSach = p.sach[1] - p.sach[0];
  console.log(`Bản ghi: ${f}`);
  console.log(`  Dài ${p.dai.toFixed(1)} s | ${p.sr} Hz, ${p.kenh} kênh | mức nền ${p.trungVi.toFixed(1)} dBFS | ${p.lufs === null ? 'dưới -70 LUFS' : p.lufs.toFixed(1) + ' LUFS'}`);
  if (p.tiengLa.length) {
    console.log(`  Tiếng lạ ${p.tiengLa.length} chỗ: ` + p.tiengLa.slice(0, 12).map(([s, e]) => `${giay(s)}-${giay(e)}`).join(', ') + (p.tiengLa.length > 12 ? ' ...' : ''));
  } else console.log('  Không thấy tiếng lạ.');
  console.log(`  Đoạn sạch dài nhất: ${giay(p.sach[0])}-${giay(p.sach[1])} (${dSach.toFixed(1)} s)`);
  const canh = [];
  if (dSach < 10) canh.push('đoạn sạch dưới 10 giây: ghi lại, giữ yên 30-60 giây, không nói, không chạm máy');
  else if (dSach < 30) canh.push('đoạn sạch dưới 30 giây: dùng được, nhưng video dài dễ nghe ra vòng lặp; nên ghi 30-60 giây');
  if (p.trungVi < -70) canh.push('bản ghi gần như lặng: lúc trộn phải khuếch đại nhiều, sẽ nghe cả tiếng xì của micro. Ghi gần quạt hơn');
  if (p.trungVi > -20) canh.push('bản ghi rất to, có thể bị vỡ tiếng. Ghi xa quạt hơn hoặc giảm mức thu');
  canh.forEach(c => console.log('  ! ' + c));
  return dSach;
}

function tenSach(s) {
  return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function timPhong(p) {
  if (fs.existsSync(p) && fs.statSync(p).isFile()) return path.resolve(p);
  const f = path.join(KHO, tenSach(p) + '.wav');
  if (fs.existsSync(f)) return f;
  thoat(`không thấy tiếng phòng "${p}". Xem kho bằng lệnh ds, hoặc đưa đường dẫn file.`);
}

// ---------- lệnh ----------

function lenhKiem(pos) {
  if (!pos[0]) thoat('thiếu file ghi');
  if (!fs.existsSync(pos[0])) thoat('không thấy file ' + pos[0]);
  inPhanTich(pos[0], phanTich(pos[0]));
}

function lenhNap(pos, opt) {
  const f = pos[0];
  if (!f || !fs.existsSync(f)) thoat('thiếu file ghi hoặc không thấy file');
  if (!opt.ten || opt.ten === true) thoat('thiếu --ten (ví dụ --ten quat-tran-so-2)');
  const ten = tenSach(opt.ten);
  const p = phanTich(f);
  const dSach = inPhanTich(f, p);
  if (dSach < 10) thoat('đoạn sạch quá ngắn, chưa nạp');
  fs.mkdirSync(KHO, { recursive: true });
  const ra = path.join(KHO, ten + '.wav');
  if (fs.existsSync(ra) && !opt['ghi-de']) thoat(`kho đã có "${ten}". Đặt tên khác, hoặc thêm --ghi-de (bản cũ chuyển vào _thung-rac).`);
  if (fs.existsSync(ra)) {
    const rac = path.join(KHO, '_thung-rac'); fs.mkdirSync(rac, { recursive: true });
    const dau = new Date().toISOString().replace(/[:.]/g, '-');
    for (const duoi of ['.wav', '.json']) { const x = path.join(KHO, ten + duoi); if (fs.existsSync(x)) fs.renameSync(x, path.join(rac, `${ten}-${dau}${duoi}`)); }
  }
  // Mono 48 kHz, cắt hạ âm dưới 40 Hz (rung bàn, gió), vào ra 0,05 s chống tiếng tách ở mép.
  const d = p.sach[1] - p.sach[0];
  const r = chay(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', '-ss', p.sach[0].toFixed(3), '-t', d.toFixed(3), '-i', f,
    '-af', `aformat=channel_layouts=mono,aresample=48000,highpass=f=40,afade=t=in:d=0.05,afade=t=out:st=${(d - 0.05).toFixed(3)}:d=0.05`,
    '-c:a', 'pcm_s16le', ra]);
  if (r.status !== 0) thoat('ffmpeg không cắt được: ' + r.stderr.trim().split('\n').pop());
  const lufs = doLufs(ra);
  const meta = {
    ten, file_goc: path.basename(f), cat_tu: +p.sach[0].toFixed(2), dai: +d.toFixed(2),
    lufs, muc_nen_dbfs: +p.trungVi.toFixed(1), ngay_nap: new Date().toISOString().slice(0, 10),
    ghi_chu: opt['ghi-chu'] === true ? '' : (opt['ghi-chu'] || ''),
    nguon: opt.nguon === true ? '' : (opt.nguon || 'tự ghi'),
  };
  fs.writeFileSync(path.join(KHO, ten + '.json'), JSON.stringify(meta, null, 2) + '\n');
  console.log(`Đã nạp: ${path.relative(process.cwd(), ra)} (${d.toFixed(1)} s, ${lufs === null ? 'dưới -70' : lufs.toFixed(1)} LUFS)`);
}

function lenhDs() {
  if (!fs.existsSync(KHO)) { console.log(`Kho trống (${path.relative(process.cwd(), KHO)}). Nạp bằng lệnh nap.`); return; }
  const ds = fs.readdirSync(KHO).filter(x => x.endsWith('.wav'));
  if (!ds.length) { console.log('Kho trống. Nạp bằng lệnh nap.'); return; }
  for (const w of ds) {
    const ten = w.slice(0, -4);
    let m = {}; try { m = JSON.parse(fs.readFileSync(path.join(KHO, ten + '.json'), 'utf8')); } catch {}
    const dai = m.dai ?? thongTin(path.join(KHO, w)).dai;
    console.log(`- ${ten}: ${(+dai).toFixed(1)} s | ${m.lufs == null ? '?' : m.lufs.toFixed(1)} LUFS | ${m.nguon || ''}${m.ghi_chu ? ' | ' + m.ghi_chu : ''}`);
  }
}

function tronMot(giong, phong, thap, opt, out) {
  const g = thongTin(giong);
  const ph = thongTin(phong);
  const D = opt.thu ? Math.min(g.dai, +opt.thu) : g.dai;
  const lGiong = doLufs(giong, opt.thu ? `atrim=0:${D}` : '');
  if (lGiong === null) thoat('không đo được độ lớn giọng (file lặng?)');
  let lPhong = doLufs(phong);
  let donVi = 'LUFS';
  if (lPhong === null) { lPhong = trungVi(rmsTungCuaSo(phong)); donVi = 'dBFS (quá nhỏ để đo LUFS)'; }
  const muc = lGiong - thap;
  const tang = muc - lPhong;

  // Nối vòng: xuôi, ngược, xuôi... hòa mép xf giây công suất đều (qsin) vì tiếng ồn không tương quan.
  const L = ph.dai;
  const xf = Math.min(2, L / 4);
  const seed = parseInt(crypto.createHash('md5').update(path.basename(out)).digest('hex').slice(0, 8), 16);
  const lech = (seed % 1000) / 1000 * (L - xf);
  const N = Math.max(1, Math.ceil((D + lech) / (L - xf)) + 1);
  const layout = g.kenh >= 2 ? 'stereo' : 'mono';
  let loc = `[1:a]aformat=channel_layouts=mono,aresample=${g.sr}`;
  if (N === 1) loc += `[v0];`;
  else {
    loc += `,asplit=${N}` + Array.from({ length: N }, (_, i) => `[s${i}]`).join('') + ';';
    for (let i = 0; i < N; i++) loc += i % 2 ? `[s${i}]areverse[r${i}];` : `[s${i}]anull[r${i}];`;
    let truoc = 'r0';
    for (let i = 1; i < N; i++) { const ten = i === N - 1 ? 'v0' : `c${i}`; loc += `[${truoc}][r${i}]acrossfade=d=${xf.toFixed(3)}:c1=qsin:c2=qsin[${ten}];`; truoc = ten; }
  }
  const fo = Math.min(0.2, D / 4);
  loc += `[v0]atrim=start=${lech.toFixed(3)}:duration=${D.toFixed(3)},asetpts=PTS-STARTPTS,volume=${tang.toFixed(2)}dB,` +
    `afade=t=in:d=${fo}:curve=qsin,afade=t=out:st=${(D - fo).toFixed(3)}:d=${fo}:curve=qsin,aformat=channel_layouts=${layout}[ph];`;
  loc += `[0:a]${opt.thu ? `atrim=0:${D.toFixed(3)},` : ''}aformat=sample_rates=${g.sr}:channel_layouts=${layout}[gi];`;
  loc += `[gi][ph]amix=inputs=2:duration=first:normalize=0[ra]`;

  const duoi = path.extname(out).toLowerCase();
  const ma = duoi === '.wav' ? ['-c:a', 'pcm_s16le'] : duoi === '.m4a' ? ['-c:a', 'aac', '-b:a', '192k'] : ['-c:a', 'libmp3lame', '-b:a', '192k'];
  const r = chay(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', '-i', giong, '-i', phong, '-filter_complex', loc, '-map', '[ra]', ...ma, out]);
  if (r.status !== 0) thoat('ffmpeg không trộn được: ' + r.stderr.trim().split('\n').slice(-3).join(' | '));

  const kq = thongTin(out);
  console.log(`Đã trộn: ${path.relative(process.cwd(), out)}`);
  console.log(`  Giọng ${lGiong.toFixed(1)} LUFS | tiếng phòng gốc ${lPhong.toFixed(1)} ${donVi} → ${muc.toFixed(1)} (thấp hơn giọng ${thap} dB, chỉnh ${tang >= 0 ? '+' : ''}${tang.toFixed(1)} dB)`);
  console.log(`  Dài ${kq.dai.toFixed(2)} s (giọng ${D.toFixed(2)} s) | bản ghi ${L.toFixed(1)} s nối ${N} lượt, bắt đầu ở ${lech.toFixed(1)} s`);
  if (Math.abs(kq.dai - D) > 0.1) console.log('  ! Độ dài lệch giọng quá 0,1 s: kiểm tra lại trước khi dựng.');
  if (tang > 24) console.log('  ! Phải khuếch đại trên 24 dB: bản ghi quá nhỏ, có thể nghe tiếng xì của micro. Nên ghi lại gần nguồn tiếng hơn.');
  if (L < 30 && D > 120) console.log('  ! Bản ghi dưới 30 giây cho giọng dài: nghe kỹ chỗ ngừng xem có lộ vòng lặp không.');
}

function lenhTron(pos, opt) {
  let giong = pos[0];
  if (!giong || !fs.existsSync(giong)) thoat('thiếu file giọng hoặc không thấy file');
  if (!opt.phong || opt.phong === true) thoat('thiếu --phong <tên trong kho | file>');
  const phong = timPhong(opt.phong);
  const ext = path.extname(giong);
  const goc = giong.slice(0, -ext.length).replace(/\.(goc|phong)$/, '') ;
  const fileGoc = goc + '.goc' + ext;
  const nguon = fs.existsSync(fileGoc) ? fileGoc : giong;
  if (nguon !== giong) console.log(`Dùng giọng gốc ${path.relative(process.cwd(), fileGoc)} (không trộn chồng).`);
  const dsThap = String(opt.thap ?? 36).split(',').map(Number).filter(x => x > 0);
  if (!dsThap.length) thoat('--thap phải là số dương, ví dụ 36 hoặc 30,36,42');
  if (opt.thay && (dsThap.length > 1 || opt.thu)) thoat('--thay chỉ dùng với một mức --thap và không kèm --thu');

  for (const thap of dsThap) {
    let out;
    if (opt.out && opt.out !== true && dsThap.length === 1) out = opt.out;
    else if (opt.thay) out = goc + '.tam-phong' + ext;
    else out = goc + '.phong' + (dsThap.length > 1 ? `-${thap}` : '') + (opt.thu ? '-thu' : '') + ext;
    tronMot(nguon, phong, thap, opt, out);
    if (opt.thay) {
      if (nguon === giong) fs.renameSync(giong, fileGoc);
      fs.renameSync(out, goc + ext);
      console.log(`  Giọng gốc giữ ở ${path.relative(process.cwd(), fileGoc)}; ${path.relative(process.cwd(), goc + ext)} giờ là bản có tiếng phòng.`);
    }
  }
}

const { pos, opt } = doiSo(process.argv.slice(2));
const lenh = pos.shift();
if (lenh === 'kiem') lenhKiem(pos);
else if (lenh === 'nap') lenhNap(pos, opt);
else if (lenh === 'ds') lenhDs();
else if (lenh === 'tron') lenhTron(pos, opt);
else {
  console.log('Dùng: node tieng_phong.mjs kiem|nap|ds|tron ... (xem đầu file)');
  process.exit(lenh ? 1 : 0);
}
