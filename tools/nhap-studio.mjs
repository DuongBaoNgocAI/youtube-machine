// Nhận số liệu YouTube Studio vào kênh, để bước 9 và 10 khỏi chép tay.
//   node tools/nhap-studio.mjs --kenh <kenh> <tệp.csv | tệp.zip | thư mục | -> [--ghi]
// Đầu vào:
//   - Gói xuất của Studio: Analytics > Chế độ nâng cao > Xuất > CSV (zip có "Table data.csv"; giao diện Anh hay Việt đều được).
//   - Bảng markdown, CSV, TSV do trợ lý chép từ ảnh chụp Studio, cột Video là NNN hoặc NNN-slug.
//   - Bảng nguồn lưu lượng (cột "Traffic source" / "Nguồn lưu lượng truy cập") của một video: kèm --video NNN.
// Không có --ghi thì chỉ in, không sửa gì. Có --ghi thì:
//   - cập nhật bảng "## Bảng số" trong channels/<kenh>/learnings.md (tạo file nếu chưa có), giữ cột Giữ 30s và Ghi chú đã có;
//   - lưu khớp video với mã YouTube vào kenh/youtube-id.json;
//   - chép bản gốc vào kenh/so-lieu/studio-<ngày>.*;
//   - có --moc 24|48 thì điền dòng mốc đó trong 6-dang/NNN-slug-hau-dang.md (chỉ ô còn trống).
// Tùy chọn: --gan NNN=MãYouTube (lặp được) khi lệnh không tự khớp; --ngay YYYY-MM-DD ngày xuất số; --json.
// Cột "Tầng gợi ý" chỉ là dấu hiệu theo bảng tầng của yt-10-learning, người và trợ lý vẫn phải đọc lại.
import fs from "fs";
import os from "os";
import path from "path";
import { execFileSync } from "child_process";

const HIEN_THI_IT = 300;   // Dưới vài trăm lượt hiển thị sau 7 ngày: tầng Được phân phối (yt-10 mục 1).
const CTR_THAP = 4;        // CTR dưới 4% khi đã đủ hiển thị (yt-10 mục 1).
const DU_HIEN_THI = 1000;  // Coi là đủ lượt hiển thị để xét CTR tuyệt đối.
const XEM_IT = 100;        // Dưới 100 lượt xem thì CTR dao động rộng, chưa kết luận.
const LECH = 0.7;          // Thấp hơn 70% trung vị của chính kênh thì đánh dấu.
const SHORT_TOI_DA = 180;  // Video từ 3 phút trở xuống coi là Short.
const COT_CHUAN = ["Video", "Ngày đăng", "Hiển thị", "CTR", "Xem", "Xem TB", "% xem", "Giữ 30s", "Nguồn chính", "Sub", "RPM", "Ghi chú"];

const HUONG_DAN = `Dùng: node tools/nhap-studio.mjs --kenh <kenh> <tệp.csv | tệp.zip | thư mục | -> [--ghi]

  Lấy số trong Studio: Analytics > Chế độ nâng cao > chọn khoảng "Toàn thời gian" > Xuất > CSV.
  Đưa luôn file zip tải về. Ảnh chụp thì trợ lý chép thành bảng có cột Video (NNN) rồi dẫn vào stdin.

  --ghi              ghi vào learnings.md, kenh/youtube-id.json, kenh/so-lieu/ (không có thì chỉ in)
  --gan NNN=ID       gán tay video NNN với mã YouTube 11 ký tự, lặp được
  --video NNN        bảng nguồn lưu lượng là của video này
  --moc 24|48        điền dòng mốc này trong 6-dang/NNN-slug-hau-dang.md
  --ngay YYYY-MM-DD  ngày xuất số (mặc định hôm nay), dùng tính tuổi video
  --json             in dạng máy đọc
  Chạy ở thư mục gốc dự án.`;

const doiSo = process.argv.slice(2);
if (!doiSo.length || doiSo.includes("--help") || doiSo.includes("-h")) { console.log(HUONG_DAN); process.exit(0); }
const coCo = (ten) => { const i = doiSo.indexOf(ten); if (i < 0) return false; doiSo.splice(i, 1); return true; };
function layCo(ten, nhieu = false) {
  const ra = [];
  for (let i = doiSo.indexOf(ten); i >= 0; i = doiSo.indexOf(ten)) {
    const gt = doiSo[i + 1];
    if (gt === undefined || gt.startsWith("--")) dung(`Thiếu giá trị sau ${ten}.`);
    ra.push(gt);
    doiSo.splice(i, 2);
  }
  return nhieu ? ra : ra[0] ?? null;
}
function dung(loi) { console.error(loi); process.exit(1); }

const coJson = coCo("--json");
const coGhi = coCo("--ghi");
const kenh = layCo("--kenh");
const videoNguon = layCo("--video");
const moc = layCo("--moc");
const ngayCo = layCo("--ngay");
const ganTay = layCo("--gan", true);
const vao = doiSo[0];
if (!kenh) dung("Thiếu --kenh <kenh>. Xem --help.");
if (moc && !["24", "48"].includes(moc)) dung("--moc chỉ nhận 24 hoặc 48.");
const thuMucKenh = path.join("channels", kenh);
if (!fs.existsSync(thuMucKenh)) dung(`Không thấy ${thuMucKenh}. Chạy lệnh ở thư mục gốc dự án.`);
const homNay = ngayCo ? Date.parse(ngayCo + "T00:00:00Z") : Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
if (!Number.isFinite(homNay)) dung("--ngay phải có dạng YYYY-MM-DD.");

// ---------- Chữ ----------
const boDau = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D");
const chuan = (s) => boDau(String(s ?? "")).toLowerCase().trim();
const TU_DEM = new Set("a an the of in on to for and is are with at by from my your this that it its i you we do does how why what".split(" "));
const tu = (s) => chuan(s).replace(/[^a-z0-9]+/g, " ").split(" ").filter((w) => w && !TU_DEM.has(w));

// ---------- Đọc bảng ----------
function tachCsv(dong, phan) {
  const o = [];
  let cur = "", ngoac = false;
  for (let i = 0; i < dong.length; i++) {
    const c = dong[i];
    if (c === '"') { if (ngoac && dong[i + 1] === '"') { cur += '"'; i++; } else ngoac = !ngoac; }
    else if (c === phan && !ngoac) { o.push(cur); cur = ""; } else cur += c;
  }
  o.push(cur);
  return o.map((x) => x.trim());
}
function docBang(van) {
  const dong = van.replace(/^﻿/, "").split(/\r?\n/);
  const bang = [];
  let hien = null;
  for (const d of dong) {
    const t = d.trim();
    if (t.startsWith("|")) {
      const o = t.replace(/^\|/, "").replace(/\|$/, "").split("|").map((x) => x.trim());
      if (o.every((x) => /^:?-{2,}:?$/.test(x) || x === "")) continue;
      if (!hien) { hien = { cot: o, dong: [] }; bang.push(hien); } else hien.dong.push(o);
    } else hien = null;
  }
  if (bang.length) return bang;
  const conLai = dong.filter((d) => d.trim());
  if (!conLai.length) return [];
  const phan = conLai[0].includes("\t") ? "\t" : conLai[0].includes(";") && !conLai[0].includes(",") ? ";" : ",";
  const hang = conLai.map((d) => tachCsv(d, phan));
  return [{ cot: hang[0], dong: hang.slice(1) }];
}

// ---------- Số ----------
// soNguyen: lượt xem, hiển thị, sub. Nhận 12345, 12.345, 12,345, 1,2K, 3 N, 1.2M.
function soNguyen(s) {
  let t = chuan(s).replace(/^\+/, "").replace(/\s+/g, "");
  if (!t || t === "-" || t === "—") return null;
  const m = t.match(/^(-?[\d.,]*\d)(k|n|nghin|m|tr|trieu)?$/);
  if (!m) return null;
  if (m[2]) {
    const n = parseFloat(m[1].replace(",", "."));
    return Math.round(n * ({ k: 1e3, n: 1e3, nghin: 1e3, m: 1e6, tr: 1e6, trieu: 1e6 }[m[2]]));
  }
  if (/^-?\d{1,3}([.,]\d{3})+$/.test(m[1])) return parseInt(m[1].replace(/[.,]/g, ""), 10);
  const n = parseFloat(m[1].replace(",", "."));
  return Number.isFinite(n) ? Math.round(n) : null;
}
// soThuc: CTR, % xem, RPM. Nhận 4.5, 4,5, 4,5%.
function soThuc(s) {
  let t = chuan(s).replace(/[%$\s]|usd|vnd/g, "");
  if (!t || t === "-" || t === "—") return null;
  if (t.includes(".") && t.includes(",")) t = t.lastIndexOf(",") > t.lastIndexOf(".") ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  else t = t.replace(",", ".");
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : null;
}
// giay: "0:03:12", "3:12", "192" -> giây.
function giay(s) {
  const t = chuan(s);
  if (!t || t === "-") return null;
  if (/^\d+(:\d{1,2}){1,2}$/.test(t)) return t.split(":").reduce((a, x) => a * 60 + +x, 0);
  const n = soThuc(t);
  return n == null ? null : Math.round(n);
}
const THANG = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
// ngayDang: "Nov 6, 2026", "6 thg 11, 2026", "Thg 11 6, 2026", "2026-11-06", "06/11/2026" -> mốc UTC.
function ngayDang(s) {
  const t = chuan(s);
  let m;
  if ((m = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) return Date.UTC(+m[1], m[2] - 1, +m[3]);
  if ((m = t.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/))) return Date.UTC(+m[3], m[2] - 1, +m[1]);
  if ((m = t.match(/([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/)) && THANG[m[1]]) return Date.UTC(+m[3], THANG[m[1]] - 1, +m[2]);
  if ((m = t.match(/(\d{1,2})\s+([a-z]{3})[a-z]*\.?,?\s+(\d{4})/)) && THANG[m[2]]) return Date.UTC(+m[3], THANG[m[2]] - 1, +m[1]);
  if ((m = t.match(/(\d{1,2})\s+thg\s*(\d{1,2}),?\s+(\d{4})/))) return Date.UTC(+m[3], m[2] - 1, +m[1]);
  if ((m = t.match(/thg\s*(\d{1,2})\s+(\d{1,2}),?\s+(\d{4})/))) return Date.UTC(+m[3], m[1] - 1, +m[2]);
  return null;
}
const vi = (n, so = 1) => n.toLocaleString("vi-VN", { minimumFractionDigits: so, maximumFractionDigits: so });
const dinh = {
  ngay: (d) => { const x = new Date(d); return `${String(x.getUTCDate()).padStart(2, "0")}/${String(x.getUTCMonth() + 1).padStart(2, "0")}/${x.getUTCFullYear()}`; },
  nguyen: (n) => Math.round(n).toLocaleString("vi-VN"),
  pt: (n) => vi(n) + "%",
  tg: (g) => `${Math.floor(g / 60)}:${String(Math.round(g % 60)).padStart(2, "0")}`,
  sub: (n) => (n > 0 ? "+" : "") + n,
  rpm: (n) => vi(n, 2),
};
function trungVi(a) {
  const s = a.filter((x) => x != null).sort((x, y) => x - y);
  if (!s.length) return null;
  const g = s.length >> 1;
  return s.length % 2 ? s[g] : (s[g - 1] + s[g]) / 2;
}

// ---------- Đọc đầu vào ----------
function tepVao() {
  if (!vao || vao === "-") {
    if (process.stdin.isTTY) dung("Chưa có dữ liệu. Đưa tệp CSV/zip/thư mục hoặc dẫn bảng vào stdin. Xem --help.");
    return [{ ten: "stdin.md", van: fs.readFileSync(0, "utf8"), goc: null }];
  }
  if (!fs.existsSync(vao)) dung(`Không thấy ${vao}.`);
  let thuMuc = vao;
  if (/\.zip$/i.test(vao)) {
    thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), "ytm-studio-"));
    const zip = path.resolve(vao);
    // tar của Git Bash là GNU tar, không đọc zip và hiểu "C:" là máy khác, nên trên Windows gọi tar.exe của hệ thống.
    const cach = process.platform === "win32"
      ? [[path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe"), ["-xf", zip, "-C", thuMuc]],
         ["powershell", ["-NoProfile", "-Command", `Expand-Archive -LiteralPath '${zip.replace(/'/g, "''")}' -DestinationPath '${thuMuc.replace(/'/g, "''")}' -Force`]]]
      : [["unzip", ["-oq", zip, "-d", thuMuc]], ["tar", ["-xf", zip, "-C", thuMuc]]];
    const xong = cach.some(([lenh, ts]) => {
      try { execFileSync(lenh, ts, { stdio: "ignore" }); return fs.readdirSync(thuMuc).length > 0; } catch { return false; }
    });
    if (!xong) dung("Không giải nén được file zip. Giải nén tay rồi đưa thư mục hoặc file Table data.csv.");
  }
  const tep = fs.statSync(thuMuc).isDirectory()
    ? fs.readdirSync(thuMuc, { recursive: true }).map((p) => path.join(thuMuc, p)).filter((p) => /\.(csv|tsv|md|txt)$/i.test(p))
    : [thuMuc];
  if (!tep.length) dung(`Trong ${vao} không có file CSV.`);
  return tep.map((p) => ({ ten: path.basename(p), van: fs.readFileSync(p, "utf8"), goc: /\.zip$/i.test(vao) ? vao : p }));
}

const MAU = {
  id: /^content$|^noi dung$|^video id$|^ma video$/,
  video: /^video$/,
  tieuDe: /video title|tieu de video|^tieu de$|^title$/,
  ngay: /publish|xuat ban|ngay dang/,
  ctr: /click.?through|ty le nhap|^ctr/,
  hienThi: /impressions|luot hien thi|^hien thi$/,
  xem: /^views$|^luot xem$|^xem$/,
  xemTb: /average view duration|thoi luong xem trung binh|^xem tb$/,
  ptXem: /average percentage viewed|ty le xem trung binh|phan tram|^% xem$/,
  sub: /subscribers|nguoi dang ky|^sub$/,
  rpm: /^rpm/,
  giu30: /giu 30|giu chan 30|retention 30|^giu 30s$/,
  nguon: /nguon chinh/,
  thoiLuong: /^duration$|^thoi luong$/,
  nguonLuu: /traffic source|nguon luu luong/,
};
function timCot(cot) {
  const c = cot.map(chuan), ra = {}, daDung = new Set();
  // CTR trước hiển thị, % xem trước xem, vì tên cột lồng nhau.
  for (const k of ["ctr", "ptXem", "xemTb", "hienThi", "xem", "id", "video", "tieuDe", "ngay", "sub", "rpm", "giu30", "nguonLuu", "nguon", "thoiLuong"]) {
    const i = c.findIndex((x, j) => !daDung.has(j) && MAU[k].test(x));
    if (i >= 0) { ra[k] = i; daDung.add(i); }
  }
  return ra;
}

// ---------- Video của kênh ----------
const thuMucVideo = path.join(thuMucKenh, "videos");
const dsVideo = fs.existsSync(thuMucVideo) ? fs.readdirSync(thuMucVideo).filter((d) => /^\d{3}/.test(d) && fs.statSync(path.join(thuMucVideo, d)).isDirectory()) : [];
const tepId = path.join(thuMucKenh, "kenh", "youtube-id.json");
const banDoId = fs.existsSync(tepId) ? JSON.parse(fs.readFileSync(tepId, "utf8")) : {};
const tieuDeProgress = {};
const tepProgress = path.join(thuMucKenh, "progress.md");
if (fs.existsSync(tepProgress)) {
  for (const b of docBang(fs.readFileSync(tepProgress, "utf8"))) {
    const iTd = b.cot.findIndex((x) => /tieu de/.test(chuan(x)));
    if (iTd < 0) continue;
    for (const d of b.dong) { const ma = (d[0] || "").match(/^(\d{3})/); if (ma) (tieuDeProgress[ma[1]] ||= []).push(d[iTd]); }
  }
}
// Chữ của mỗi video để khớp tiêu đề, hai lớp:
//   ten: tên thư mục, tiêu đề trong progress, dòng đề mục và dòng nói về tiêu đề trong 6-dang, 6c (nặng);
//   ca: toàn bộ 6-dang và thẻ nhu cầu 6c (nhẹ, vì gói đăng hay nhắc tên video khác).
function vanVideo(v) {
  const ten = [v.replace(/^\d{3}-?/, "").replace(/-/g, " "), ...(tieuDeProgress[v.slice(0, 3)] || [])];
  const ca = [];
  for (const [con, loc] of [["6-dang", /\.md$/], ["1-kich-ban", /nhu-cau\.md$/]]) {
    const p = path.join(thuMucVideo, v, con);
    if (!fs.existsSync(p)) continue;
    for (const f of fs.readdirSync(p)) {
      if (!loc.test(f)) continue;
      const van = fs.readFileSync(path.join(p, f), "utf8");
      ca.push(van);
      ten.push(...van.split(/\r?\n/).filter((d) => /^#\s/.test(d) || /tiêu đề|title/i.test(d)).map((d) => d.replace(/^#\s+\d{3}\s*[–-]\s*[^:]*:\s*/, "")));
    }
  }
  return { ten: new Set(tu(ten.join("\n"))), ca: new Set(tu(ten.concat(ca).join("\n"))) };
}
const boTu = Object.fromEntries(dsVideo.map((v) => [v, vanVideo(v)]));
// Từ có ở ít video nặng hơn từ chung của cả series (IDF), để "100 Days in a Prison..." không khớp nhầm sang tập khác.
const soVideoCoTu = {};
for (const s of Object.values(boTu)) for (const w of s.ten) soVideoCoTu[w] = (soVideoCoTu[w] || 0) + 1;
const nang = (w) => Math.log((dsVideo.length + 1) / ((soVideoCoTu[w] || 0) + 0.5));
function diemKhop(tieuDe, v) {
  const t = [...new Set(tu(tieuDe))];
  const tong = t.reduce((a, w) => a + nang(w), 0);
  if (!tong) return 0;
  const phan = (bo) => t.filter((w) => bo.has(w)).reduce((a, w) => a + nang(w), 0) / tong;
  return 0.75 * phan(boTu[v].ten) + 0.25 * phan(boTu[v].ca);
}
const timVideoTheoMa = (ma) => dsVideo.find((v) => v === ma || v.startsWith(ma + "-") || v.slice(0, 3) === ma.slice(0, 3) && /^\d{3}$/.test(ma));
for (const g of ganTay) {
  const [ma, id] = g.split("=");
  const v = ma && timVideoTheoMa(ma.trim());
  if (!v || !/^[\w-]{11}$/.test((id || "").trim())) dung(`--gan ${g}: cần dạng NNN=MãYouTube11KýTự và video NNN phải có trong ${thuMucVideo}.`);
  banDoId[v] = id.trim();
}
function khopVideo(id, tieuDe, maVideo) {
  if (maVideo) { const v = timVideoTheoMa(maVideo); return v ? { v, cach: "cột Video" } : null; }
  if (id) { const v = Object.keys(banDoId).find((k) => banDoId[k] === id); if (v) return { v, cach: "youtube-id.json" }; }
  if (!tieuDe) return null;
  const xep = dsVideo.map((v) => ({ v, d: diemKhop(tieuDe, v) })).sort((a, b) => b.d - a.d);
  if (xep[0] && xep[0].d >= 0.6 && (!xep[1] || xep[0].d - xep[1].d >= 0.1)) return { v: xep[0].v, cach: `tiêu đề (${Math.round(xep[0].d * 100)}%)` };
  return null;
}

// ---------- Gom số ----------
const tep = tepVao();
const hang = [];        // mỗi video một dòng
const chuaKhop = [];
const nguonLuu = {};    // v -> [{ten, xem}]
const boQuaTep = [];
for (const { ten, van } of tep) {
  for (const b of docBang(van)) {
    const c = timCot(b.cot);
    if (c.nguonLuu != null) {
      if (!videoNguon) { boQuaTep.push(`${ten}: bảng nguồn lưu lượng, cần --video NNN`); continue; }
      const v = timVideoTheoMa(videoNguon);
      if (!v) dung(`--video ${videoNguon}: không thấy trong ${thuMucVideo}.`);
      const iXem = c.xem ?? c.hienThi;
      nguonLuu[v] = b.dong.filter((d) => !/^(total|tong)/.test(chuan(d[c.nguonLuu]))).map((d) => ({ ten: d[c.nguonLuu], xem: soNguyen(d[iXem]) ?? 0 })).sort((a, b) => b.xem - a.xem);
      continue;
    }
    const coSo = ["xem", "hienThi", "ctr", "xemTb", "ptXem", "sub", "rpm", "giu30", "nguon"].some((k) => c[k] != null);
    if (!coSo || (c.xem == null && c.hienThi == null && c.video == null)) { boQuaTep.push(`${ten}: không có cột số liệu nào`); continue; }
    if (b.cot.some((x) => /^(date|ngay)$/.test(chuan(x)))) { boQuaTep.push(`${ten}: số theo ngày (Chart data), bỏ qua`); continue; }
    if (c.id == null && c.tieuDe == null && c.video == null) { boQuaTep.push(`${ten}: không có cột tiêu đề, mã video hay cột Video (bảng tổng)`); continue; }
    for (const d of b.dong) {
      const id = c.id != null ? d[c.id] : null;
      const tieuDe = c.tieuDe != null ? d[c.tieuDe] : null;
      const maVideo = c.video != null ? d[c.video] : null;
      if (/^(total|tong)/.test(chuan(id || tieuDe || maVideo))) continue;
      const k = khopVideo(id && /^[\w-]{11}$/.test(id) ? id : null, tieuDe, maVideo);
      const so = {
        ngay: c.ngay != null ? ngayDang(d[c.ngay]) : null,
        hienThi: c.hienThi != null ? soNguyen(d[c.hienThi]) : null,
        ctr: c.ctr != null ? soThuc(d[c.ctr]) : null,
        xem: c.xem != null ? soNguyen(d[c.xem]) : null,
        xemTb: c.xemTb != null ? giay(d[c.xemTb]) : null,
        ptXem: c.ptXem != null ? soThuc(d[c.ptXem]) : null,
        sub: c.sub != null ? soNguyen(d[c.sub]) : null,
        rpm: c.rpm != null ? soThuc(d[c.rpm]) : null,
        giu30: c.giu30 != null ? d[c.giu30] || null : null,
        nguon: c.nguon != null ? d[c.nguon] || null : null,
        thoiLuong: c.thoiLuong != null ? giay(d[c.thoiLuong]) : null,
      };
      if (!k) { chuaKhop.push({ id, tieuDe: tieuDe || maVideo, xem: so.xem }); continue; }
      if (id && /^[\w-]{11}$/.test(id)) banDoId[k.v] = id;
      const cu = hang.find((h) => h.v === k.v);
      if (cu) { for (const [kk, gt] of Object.entries(so)) if (gt != null) cu.so[kk] = gt; }
      else hang.push({ v: k.v, id, tieuDe, cach: k.cach, so });
    }
  }
}
for (const [v, ds] of Object.entries(nguonLuu)) {
  let h = hang.find((x) => x.v === v);
  if (!h) { h = { v, id: banDoId[v], tieuDe: null, cach: "--video", so: {} }; hang.push(h); }
  const tong = ds.reduce((a, x) => a + x.xem, 0);
  if (ds[0] && tong) h.so.nguon = `${ds[0].ten} ${Math.round(ds[0].xem / tong * 100)}%`;
}
hang.sort((a, b) => a.v.localeCompare(b.v));

// ---------- Tầng gợi ý ----------
const laShort = (h) => h.so.thoiLuong != null && h.so.thoiLuong <= SHORT_TOI_DA;
const dai = hang.filter((h) => !laShort(h));
const tvCtr = trungVi(dai.map((h) => h.so.ctr));
const tvPt = trungVi(dai.map((h) => h.so.ptXem));
for (const h of hang) {
  const s = h.so;
  h.tuoi = s.ngay != null ? Math.floor((homNay - s.ngay) / 864e5) : null;
  const g = [];
  if (h.tuoi != null && h.tuoi < 2) g.push("chưa đủ 48 giờ, chưa kết luận");
  else if (!laShort(h) && s.hienThi != null && s.hienThi < HIEN_THI_IT) g.push(h.tuoi != null && h.tuoi < 7 ? "hiển thị còn ít, đợi đủ 7 ngày" : "Được phân phối (hiển thị thấp)");
  else {
    if (laShort(h)) g.push("Short: CTR không dùng để xét");
    else if (s.xem != null && s.xem < XEM_IT) g.push("dưới 100 lượt xem, CTR chưa chắc");
    else if (s.ctr != null && ((s.hienThi >= DU_HIEN_THI && s.ctr < CTR_THAP) || (tvCtr && dai.length >= 3 && s.ctr < tvCtr * LECH))) g.push("Được bấm (CTR thấp)");
    if (!laShort(h) && s.ptXem != null && tvPt && dai.length >= 3 && s.ptXem < tvPt * LECH) g.push("Được giữ (% xem thấp so với kênh)");
    if (!g.length) g.push("không thấy nút thắt rõ, đọc giữ chân 30s");
  }
  h.tang = g.join("; ");
}

// ---------- In ----------
const ngayXuat = dinh.ngay(homNay);
function oCua(h) {
  const s = h.so;
  return {
    "Video": h.v.slice(0, 3),
    "Ngày đăng": s.ngay != null ? dinh.ngay(s.ngay) : null,
    "Hiển thị": s.hienThi != null ? dinh.nguyen(s.hienThi) : null,
    "CTR": s.ctr != null && !laShort(h) ? dinh.pt(s.ctr) : laShort(h) ? "Short" : null,
    "Xem": s.xem != null ? dinh.nguyen(s.xem) : null,
    "Xem TB": s.xemTb != null ? dinh.tg(s.xemTb) : null,
    "% xem": s.ptXem != null ? dinh.pt(s.ptXem) : null,
    "Giữ 30s": s.giu30,
    "Nguồn chính": s.nguon,
    "Sub": s.sub != null ? dinh.sub(s.sub) : null,
    "RPM": s.rpm != null ? dinh.rpm(s.rpm) : null,
  };
}
if (coJson && !coGhi) {
  console.log(JSON.stringify({ kenh, ngay_xuat: ngayXuat, video: hang.map((h) => ({ video: h.v, youtube_id: banDoId[h.v] || h.id || null, khop: h.cach, tuoi_ngay: h.tuoi, tang_goi_y: h.tang, ...h.so })), chua_khop: chuaKhop, bo_qua: boQuaTep }, null, 2));
  process.exit(0);
}
const inRa = [];
inRa.push(`Số Studio của kênh ${kenh}, xuất ngày ${ngayXuat}: ${hang.length} video khớp${chuaKhop.length ? `, ${chuaKhop.length} chưa khớp` : ""}.`);
if (hang.length) {
  inRa.push("", "| Video | Tuổi | Hiển thị | CTR | Xem | Xem TB | % xem | Sub | Nguồn chính | Khớp theo | Tầng gợi ý |", "|---|---|---|---|---|---|---|---|---|---|---|");
  for (const h of hang) { const o = oCua(h); inRa.push(`| ${h.v} | ${h.tuoi ?? "?"} ngày | ${o["Hiển thị"] ?? ""} | ${o.CTR ?? ""} | ${o.Xem ?? ""} | ${o["Xem TB"] ?? ""} | ${o["% xem"] ?? ""} | ${o.Sub ?? ""} | ${o["Nguồn chính"] ?? ""} | ${h.cach} | ${h.tang} |`); }
  // Trần thời lượng theo số đo (thang-thoi-luong.md mục 1): khoảng 3 lần trung vị Xem TB của 5 video dài gần nhất.
  const ganNhat = dai.filter((h) => h.so.xemTb != null).sort((a, b) => (b.so.ngay ?? 0) - (a.so.ngay ?? 0)).slice(0, 5);
  const tvXem = trungVi(ganNhat.map((h) => h.so.xemTb));
  if (tvXem != null) {
    const tran = Math.round(tvXem * 3 / 60);
    inRa.push(`Trần thời lượng theo số đo: trung vị Xem TB ${dinh.tg(tvXem)} (${ganNhat.length} video dài gần nhất) x 3 = khoảng ${tran} phút.` +
      (tran < 8 ? " Thấp hơn mức mặc định của bậc 0, nên giữ video dài ở 8-15 phút và sửa hook, nhịp trước khi làm dài hơn." : " Video kế tiếp không nên dài hơn mức này (thang-thoi-luong.md)."));
  }
  if (tvCtr != null) inRa.push("", `Trung vị kênh (video dài): CTR ${dinh.pt(tvCtr)}${tvPt != null ? `, % xem ${dinh.pt(tvPt)}` : ""}${dai.length < 5 ? ` (mới ${dai.length} video, chưa chắc)` : ""}.`);
}
if (chuaKhop.length) {
  inRa.push("", "Chưa khớp được với thư mục video nào (gán bằng --gan NNN=MãYouTube rồi chạy lại):");
  for (const x of chuaKhop) inRa.push(`- ${x.id || "?"}  ${x.tieuDe || ""}  (${x.xem ?? "?"} lượt xem)`);
}
if (boQuaTep.length) inRa.push("", "Bỏ qua: " + boQuaTep.join("; "));
if (hang.some((h) => !h.so.giu30)) inRa.push("", "Gói xuất không có giữ chân 30 giây: đọc ở tab Mức độ tương tác của từng video, ghi tay vào cột Giữ 30s.");

// ---------- Ghi ----------
if (coGhi && hang.length) {
  // learnings.md
  const tepHoc = path.join(thuMucKenh, "learnings.md");
  let van = fs.existsSync(tepHoc) ? fs.readFileSync(tepHoc, "utf8")
    : `# Điều kênh đã học\nCập nhật: ${ngayXuat} | Số video đã phân tích: 0\n\n## Bảng số\n\n## Quy tắc đang áp dụng\n| # | Quy tắc | Bằng chứng | Tin cậy | Bước áp dụng |\n|---|---|---|---|---|\n\n## Đang thử\n| Thay đổi | Từ video | Đo bằng | Kiểm tra lại khi |\n|---|---|---|---|\n\n## Đã thử, không hiệu quả\n`;
  const dong = van.split(/\r?\n/);
  let iBang = dong.findIndex((d) => /^##\s+Bảng số/.test(d.trim()));
  if (iBang < 0) {
    const iMuc = dong.findIndex((d) => /^##\s/.test(d));
    iBang = iMuc < 0 ? dong.length : iMuc;
    dong.splice(iBang, 0, "## Bảng số", "");
  }
  let dau = iBang + 1;
  while (dau < dong.length && !dong[dau].trim().startsWith("|") && !/^##\s/.test(dong[dau])) dau++;
  let cuoi = dau;
  while (cuoi < dong.length && dong[cuoi].trim().startsWith("|")) cuoi++;
  const cu = dau < cuoi ? docBang(dong.slice(dau, cuoi).join("\n"))[0] : { cot: COT_CHUAN, dong: [] };
  const hangCu = (cu?.dong || []).map((d) => Object.fromEntries(COT_CHUAN.map((k) => { const i = cu.cot.findIndex((x) => chuan(x) === chuan(k)); return [k, i >= 0 ? d[i] ?? "" : ""]; })));
  for (const h of hang) {
    const o = oCua(h);
    const ma = h.v.slice(0, 3);
    let r = hangCu.find((x) => (x.Video.match(/^\d{3}/) || [])[0] === ma && !/^\d{3}\s*-\s*\d{3}/.test(x.Video));
    if (!r) { r = Object.fromEntries(COT_CHUAN.map((k) => [k, ""])); r.Video = ma; hangCu.push(r); }
    for (const [k, gt] of Object.entries(o)) if (gt != null && k !== "Video") r[k] = gt;
    const ngayCu = h.so.ngay ?? ngayDang(r["Ngày đăng"]);
    const tuoi = h.tuoi ?? (ngayCu != null ? Math.floor((homNay - ngayCu) / 864e5) : null);
    const ghi = `Studio ${ngayXuat}${tuoi != null ? `, ${tuoi} ngày` : ""}${laShort(h) ? ", Short" : ""}`;
    const conLai = (r["Ghi chú"] || "").replace(/^Studio \d{2}\/\d{2}\/\d{4}[^.]*(\.\s*|$)/, "");
    r["Ghi chú"] = conLai ? `${ghi}. ${conLai}` : ghi;
  }
  hangCu.sort((a, b) => a.Video.localeCompare(b.Video));
  const bangMoi = [`| ${COT_CHUAN.join(" | ")} |`, `|${COT_CHUAN.map(() => "---").join("|")}|`, ...hangCu.map((r) => `| ${COT_CHUAN.map((k) => String(r[k] ?? "").replace(/\|/g, "\\|")).join(" | ")} |`)];
  const sau = dong[cuoi];
  dong.splice(dau, cuoi - dau, ...bangMoi, ...(sau && sau.trim() ? [""] : []));
  van = dong.join("\n").replace(/^Cập nhật: [^|\n]*/m, `Cập nhật: ${ngayXuat} `);
  fs.writeFileSync(tepHoc, van);
  inRa.push("", `Đã ghi bảng số vào ${tepHoc}.`);

  // youtube-id.json
  for (const h of hang) if (h.id && /^[\w-]{11}$/.test(h.id)) banDoId[h.v] = h.id;
  fs.mkdirSync(path.dirname(tepId), { recursive: true });
  fs.writeFileSync(tepId, JSON.stringify(Object.fromEntries(Object.entries(banDoId).sort()), null, 2) + "\n");

  // bản gốc
  const thuMucSo = path.join(thuMucKenh, "kenh", "so-lieu");
  fs.mkdirSync(thuMucSo, { recursive: true });
  const ngayTep = new Date(homNay).toISOString().slice(0, 10);
  const daChep = new Set();
  for (const t of tep) {
    const nguon = t.goc;
    if (nguon && daChep.has(nguon)) continue;
    const duoi = nguon ? path.extname(nguon) : ".md";
    let dich = path.join(thuMucSo, `studio-${ngayTep}${duoi}`);
    for (let n = 2; fs.existsSync(dich); n++) dich = path.join(thuMucSo, `studio-${ngayTep}-${n}${duoi}`);
    if (nguon) { fs.copyFileSync(nguon, dich); daChep.add(nguon); } else fs.writeFileSync(dich, t.van);
  }
  inRa.push(`Đã lưu mã video vào ${tepId}, bản gốc vào ${thuMucSo}.`);

  // hau-dang
  if (moc) {
    for (const h of hang) {
      const p = path.join(thuMucVideo, h.v, "6-dang");
      const f = fs.existsSync(p) && fs.readdirSync(p).find((x) => /hau-dang\.md$/.test(x));
      if (!f) { inRa.push(`- ${h.v}: chưa có file hau-dang, bỏ qua mốc ${moc} giờ.`); continue; }
      const tf = path.join(p, f);
      const ds = fs.readFileSync(tf, "utf8").split(/\r?\n/);
      const iMuc = ds.findIndex((d) => /^##\s+Số liệu/.test(d.trim()));
      const i = iMuc < 0 ? -1 : ds.findIndex((d, j) => j > iMuc && new RegExp(`^\\|\\s*${moc}\\s*giờ\\s*\\|`).test(d.trim()));
      if (i < 0) { inRa.push(`- ${h.v}: không thấy dòng "${moc} giờ" trong bảng Số liệu.`); continue; }
      const o = ds[i].trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((x) => x.trim());
      const o2 = oCua(h);
      const muon = [null, o2.CTR, o2["Xem TB"] && o2["% xem"] ? `${o2["Xem TB"]} (${o2["% xem"]})` : o2["Xem TB"], o2["Giữ 30s"], o2["Nguồn chính"]];
      for (let k = 1; k < o.length; k++) if (!o[k] && muon[k]) o[k] = muon[k];
      ds[i] = `| ${o.join(" | ")} |`;
      fs.writeFileSync(tf, ds.join("\n"));
      inRa.push(`- ${h.v}: đã điền dòng ${moc} giờ trong ${f}.`);
    }
  }
} else if (hang.length) inRa.push("", "Chưa ghi gì. Thêm --ghi để cập nhật learnings.md.");

console.log(coJson ? JSON.stringify({ kenh, ghi: coGhi, bao_cao: inRa }, null, 2) : inRa.join("\n"));
