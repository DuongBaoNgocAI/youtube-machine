// Tính các con số cố định của bước 2, 3, 6c để khỏi tính tay. Chỉ đọc, không sửa file.
//   node tools/so-lieu.mjs vuot-troi [<tệp> | -]          hệ số vượt trội từ bảng video (bước 2, 6c)
//   node tools/so-lieu.mjs tu-khoa [<tệp> | -]            Ưu tiên = Nhu cầu + Độ hợp − Cạnh tranh (bước 3)
//   node tools/so-lieu.mjs tieu-de [--kenh <kenh>] [--bo NNN] [--tep <tệp>] "tiêu đề" ...   độ dài, trùng (6c)
//   thêm --json để lấy kết quả dạng máy đọc; không đưa tệp thì đọc từ stdin
// Đầu vào là bảng markdown (| a | b |), CSV hoặc TSV có dòng tiêu đề cột. Tên cột không phân biệt hoa thường, có dấu hay không.
// Số liệu là dấu hiệu để con người quyết định, không phải lời hứa về view.
import fs from "fs";
import path from "path";

const VUOT_TROI = 3;          // Hệ số từ 3 lần là vượt trội (yt-02 mục 1).
const BO_MOI = 7;             // Video đăng dưới 7 ngày không vào trung vị và chưa kết luận.
const SO_VIDEO_GAN = 15;      // Trung vị lấy trên 10-15 video gần nhất.
const IT_VIDEO = 10;          // Dưới 10 video làm trung vị thì báo số chưa chắc.
const TIEU_DE_TOI_DA = 60;    // Tiêu đề phải dưới 60 ký tự.
const GAN_TRUNG = 0.7;        // Độ trùng từ (Jaccard, đã bỏ dấu và từ đệm) từ 0.7: gần trùng.
const CUNG_KHUON = 0.5;       // Từ 0.5: cùng khuôn, cần xem lại.
const LOAI_KW = [             // Nhóm và số cụm mục tiêu của yt-03.
  { ten: "Từ khóa trụ", khop: /tru|pillar|head/, it: 5, nhieu: 8 },
  { ten: "Từ khóa dài", khop: /dai|long/, it: 30, nhieu: 60 },
  { ten: "Chủ đề xu hướng", khop: /xu huong|trend/, it: 5, nhieu: 15 },
  { ten: "Theo mùa", khop: /mua|season|dip/, it: 5, nhieu: 10 },
];

const HUONG_DAN = `Dùng: node tools/so-lieu.mjs <lệnh> ...

  vuot-troi [<tệp> | -]
      Bảng video có cột Kênh, Tiêu đề, View, Ngày đăng (YYYY-MM-DD hoặc "3 tuần trước", "2 months ago").
      Có cột Trung vị thì dùng luôn số đó. Không có thì lấy trung vị ${SO_VIDEO_GAN} video gần nhất của từng kênh,
      bỏ video dưới ${BO_MOI} ngày. View nhận 12.345, 684K, 1,2M, 1,2 Tr, 45 N; thêm ~ trước số ước lượng.
      --ngay YYYY-MM-DD   ngày gốc để tính tuổi video (mặc định hôm nay)

  tu-khoa [<tệp> | -] [--ngay-dung N]
      Bảng cụm có cột Cụm, Nhu cầu, Cạnh tranh, Hợp kênh (điểm 1-5), cột Loại không bắt buộc
      (trụ, dài, xu hướng, mùa). Đọc mọi bảng trong tệp có đủ ba cột điểm.
      Kênh faceless thêm cột Faceless, Tràn (điểm 1-5) và Tuổi thọ (ngày, tuần, tháng, mùa, lâu dài), bảng nháp của tools/radar.mjs có sẵn.
      --ngay-dung N       số ngày làm xong một video: chủ đề sống ngắn hơn 2N ngày bị loại khỏi danh sách làm video
      --top N             số cụm in ở danh sách làm video đầu (mặc định 20)

  tieu-de [--kenh <kenh>] [--bo NNN] [--tep <tệp>] "tiêu đề" ...
      Đếm ký tự (đúng cho chữ có dấu), báo khi từ ${TIEU_DE_TOI_DA} ký tự trở lên.
      Có --kenh thì so với tiêu đề trong kenh/06-content-plan.md, tiêu đề chốt ở 6c và tiêu đề đã đăng ở 6-dang.
      --bo NNN bỏ qua thư mục và dòng kế hoạch của chính video đang kiểm. --tep: mỗi dòng một tiêu đề, hoặc bảng có cột Tiêu đề.

  Mọi lệnh: --json để in dạng máy đọc. Chạy ở thư mục gốc dự án.`;

const doiSo = process.argv.slice(2);
const coJson = doiSo.includes("--json");

function dung(loi) {
  console.error(loi);
  process.exit(1);
}

function layCo(ten) {
  const i = doiSo.indexOf(ten);
  if (i < 0) return null;
  const gt = doiSo[i + 1];
  if (gt === undefined || gt.startsWith("--")) dung(`Thiếu giá trị sau ${ten}.`);
  doiSo.splice(i, 2);
  return gt;
}

// ---------- Chữ ----------
const boDau = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D");
const chuan = (s) => boDau(String(s)).toLowerCase().trim();
const segmenter = new Intl.Segmenter("vi", { granularity: "grapheme" });
const demKyTu = (s) => [...segmenter.segment(s.normalize("NFC"))].length;

// ---------- Đọc bảng ----------
function docVao(tep) {
  if (!tep || tep === "-") {
    if (process.stdin.isTTY) dung("Chưa có dữ liệu. Đưa đường dẫn tệp hoặc dẫn bảng vào stdin. Xem --help.");
    return fs.readFileSync(0, "utf8");
  }
  if (!fs.existsSync(tep)) dung(`Không thấy tệp ${tep}.`);
  return fs.readFileSync(tep, "utf8");
}

function tachCsv(dong, phan) {
  const o = [];
  let cur = "";
  let ngoac = false;
  for (let i = 0; i < dong.length; i++) {
    const c = dong[i];
    if (c === '"') {
      if (ngoac && dong[i + 1] === '"') { cur += '"'; i++; } else ngoac = !ngoac;
    } else if (c === phan && !ngoac) { o.push(cur); cur = ""; } else cur += c;
  }
  o.push(cur);
  return o.map((x) => x.trim());
}

// Trả về danh sách bảng { cot: [...], dong: [[...]] }.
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
  // Không có bảng markdown: thử TSV rồi CSV.
  const conLai = dong.filter((d) => d.trim());
  if (!conLai.length) return [];
  const phan = conLai[0].includes("\t") ? "\t" : conLai[0].includes(";") && !conLai[0].includes(",") ? ";" : ",";
  const hang = conLai.map((d) => tachCsv(d, phan));
  return [{ cot: hang[0], dong: hang.slice(1) }];
}

// Tìm chỉ số cột theo mẫu, bỏ cột đã dùng.
function timCot(cot, mau, boQua = []) {
  return cot.findIndex((c, i) => !boQua.includes(i) && mau.test(chuan(c)));
}

// ---------- Số ----------
// "1,2M" "684K" "12.345" "1,2 Tr" "45 N" "~50k" "1.2 triệu" -> { so, uoc }
function docView(s) {
  if (s == null) return null;
  let t = chuan(s).replace(/luot xem|views?|lx/g, "").trim();
  const uoc = /[~≈]|khoang|about/.test(t);
  t = t.replace(/[~≈]|khoang|about/g, "").trim();
  const m = t.match(/^([\d.,\s]*\d)\s*(k|n|nghin|ng|m|tr|trieu|b|ty)?\b/);
  if (!m) return null;
  let so = m[1].replace(/\s/g, "");
  const hau = m[2];
  if (hau) {
    so = parseFloat(so.replace(",", "."));
    const nhan = { k: 1e3, n: 1e3, nghin: 1e3, ng: 1e3, m: 1e6, tr: 1e6, trieu: 1e6, b: 1e9, ty: 1e9 }[hau];
    so *= nhan;
  } else {
    so = parseFloat(so.replace(/[.,]/g, ""));
  }
  if (!Number.isFinite(so)) return null;
  return { so: Math.round(so), uoc };
}

// Ngày đăng -> tuổi theo ngày. Nhận YYYY-MM-DD, DD/MM/YYYY, "3 tuần trước", "2 months ago", "hôm qua".
function docTuoi(s, goc) {
  if (!s) return null;
  const t = chuan(s);
  let m = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  let ngay = null;
  if (m) ngay = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  else if ((m = t.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/))) ngay = Date.UTC(+m[3], +m[2] - 1, +m[1]);
  if (ngay != null) return { ngay: Math.floor((goc - ngay) / 864e5), uoc: false };
  if (/hom nay|today|gio|hour|phut|minute/.test(t)) return { ngay: 0, uoc: true };
  if (/hom qua|yesterday/.test(t)) return { ngay: 1, uoc: true };
  m = t.match(/(\d+)\s*(ngay|day|tuan|week|thang|month|nam|year)/);
  if (!m) {
    const so = t.match(/^(\d+)$/);
    return so ? { ngay: +so[1], uoc: false } : null;
  }
  const don = { ngay: 1, day: 1, tuan: 7, week: 7, thang: 30, month: 30, nam: 365, year: 365 }[m[2]];
  return { ngay: +m[1] * don, uoc: don >= 30 };
}

function trungVi(a) {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  const g = s.length >> 1;
  return s.length % 2 ? s[g] : (s[g - 1] + s[g]) / 2;
}

const dinhSo = (n) => Math.round(n).toLocaleString("vi-VN");
const oBang = (s) => String(s).replace(/\|/g, "\\|");

// ---------- vuot-troi ----------
function vuotTroi() {
  const ngayGoc = layCo("--ngay");
  let goc = Date.now();
  if (ngayGoc) {
    const m = ngayGoc.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) dung("--ngay phải có dạng YYYY-MM-DD.");
    goc = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  }
  const tep = doiSo.slice(1).find((d) => !d.startsWith("--"));
  const bang = docBang(docVao(tep));
  const video = [];
  const loi = [];
  for (const b of bang) {
    // Bỏ bảng kết quả đã dán lại (có cột Hệ số) và cột gộp kiểu "5 video top (tiêu đề, view, ngày)".
    if (timCot(b.cot, /he so/) >= 0) continue;
    const iTv = timCot(b.cot, /trung vi|median/);
    const iView = timCot(b.cot, /^(so )?(luot xem|views?)( \(.*\))?$/, [iTv]);
    if (iView < 0) continue;
    const iKenh = timCot(b.cot, /kenh|channel/, [iTv, iView]);
    const iTen = timCot(b.cot, /tieu de|title|^video$|^ten/, [iTv, iView, iKenh]);
    const iNgay = timCot(b.cot, /ngay|date|dang|tuoi|age|uploaded/, [iTv, iView, iKenh, iTen]);
    for (const d of b.dong) {
      if (d.every((x) => !x)) continue;
      const v = docView(d[iView]);
      const ten = iTen >= 0 ? d[iTen] : d.join(" ");
      if (!v) { loi.push(`Không đọc được view "${d[iView] ?? ""}" ở dòng: ${ten}`); continue; }
      const tv = iTv >= 0 ? docView(d[iTv]) : null;
      const tuoi = iNgay >= 0 ? docTuoi(d[iNgay], goc) : null;
      video.push({ kenh: iKenh >= 0 && d[iKenh] ? d[iKenh] : "(một kênh)", ten, view: v.so, uocView: v.uoc,
        tuoi: tuoi?.ngay ?? null, uocTuoi: tuoi?.uoc ?? false, trungViCho: tv?.so ?? null });
    }
  }
  if (!video.length) dung("Không thấy bảng nào có cột View. Cần cột Kênh, Tiêu đề, View, Ngày đăng. Xem --help.");

  const kenh = new Map();
  for (const v of video) {
    if (!kenh.has(v.kenh)) kenh.set(v.kenh, []);
    kenh.get(v.kenh).push(v);
  }
  const tomTat = [];
  for (const [ten, ds] of kenh) {
    const cho = ds.find((v) => v.trungViCho != null)?.trungViCho;
    let tv = cho ?? null;
    let nen = [];
    let ghi = "";
    if (tv == null) {
      const coTuoi = ds.filter((v) => v.tuoi != null);
      if (coTuoi.length) {
        nen = coTuoi.filter((v) => v.tuoi >= BO_MOI).sort((a, b) => a.tuoi - b.tuoi).slice(0, SO_VIDEO_GAN);
      } else {
        nen = ds.slice(0, SO_VIDEO_GAN);
        ghi = "không có ngày đăng, coi mọi dòng là video gần đây";
      }
      tv = trungVi(nen.map((v) => v.view));
      if (nen.length < IT_VIDEO) ghi = [ghi, `chỉ ${nen.length} video làm trung vị, số chưa chắc`].filter(Boolean).join("; ");
    } else ghi = "trung vị lấy từ bảng";
    tomTat.push({ kenh: ten, trungVi: tv, soVideoNen: cho != null ? null : nen.length, ghi });
    for (const v of ds) {
      v.trungVi = tv;
      v.heSo = tv ? v.view / tv : null;
      const co = [];
      if (v.heSo == null) co.push("Không tính được");
      else if (v.tuoi != null && v.tuoi < BO_MOI) co.push(`Mới dưới ${BO_MOI} ngày, chưa kết luận`);
      else if (v.heSo >= VUOT_TROI) co.push("Vượt trội");
      if (v.uocView) co.push("view ước lượng (~)");
      if (v.uocTuoi) co.push("ngày đăng ước lượng");
      v.co = co.join("; ");
    }
  }
  video.sort((a, b) => (b.heSo ?? -1) - (a.heSo ?? -1));

  if (coJson) return console.log(JSON.stringify({ nguong: VUOT_TROI, kenh: tomTat, video, loi }, null, 2));
  console.log(`Hệ số vượt trội = view ÷ trung vị ${SO_VIDEO_GAN} video gần nhất của kênh (bỏ video dưới ${BO_MOI} ngày). Từ ${VUOT_TROI} lần là vượt trội.\n`);
  console.log("| # | Kênh | Video | View | Trung vị kênh | Hệ số | Đánh dấu |");
  console.log("|---|---|---|---|---|---|---|");
  video.forEach((v, i) => {
    const hs = v.heSo == null ? "–" : `${v.uocView ? "~" : ""}${v.heSo.toFixed(1)}`;
    console.log(`| ${i + 1} | ${oBang(v.kenh)} | ${oBang(v.ten)} | ${v.uocView ? "~" : ""}${dinhSo(v.view)} | ${v.trungVi ? dinhSo(v.trungVi) : "–"} | ${hs} | ${v.co} |`);
  });
  console.log("\nTrung vị từng kênh:");
  for (const k of tomTat) console.log(`- ${k.kenh}: ${k.trungVi ? dinhSo(k.trungVi) : "–"}${k.soVideoNen != null ? ` (${k.soVideoNen} video)` : ""}${k.ghi ? `, ${k.ghi}` : ""}`);
  const vt = video.filter((v) => v.co.startsWith("Vượt trội")).length;
  console.log(`\n${vt} video vượt trội trên ${video.length} video.`);
  if (loi.length) console.log(`\nBỏ qua:\n${loi.map((l) => `- ${l}`).join("\n")}`);
}

// ---------- tu-khoa ----------
// Tuổi thọ chủ đề -> số ngày còn đáng làm. Nhận: ngày, tuần, tháng, mùa/dịp, lâu dài (có dấu hay không, tiếng Anh cũng được).
const TUOI_THO = [
  { khop: /^(ngay|day|vai ngay|tin nong|news)/, ten: "vài ngày", ngay: 4 },
  { khop: /^(tuan|week|vai tuan)/, ten: "vài tuần", ngay: 21 },
  { khop: /^(thang|month|vai thang)/, ten: "vài tháng", ngay: 90 },
  { khop: /^(mua|dip|season|le)/, ten: "theo mùa", ngay: Infinity },
  { khop: /^(lau dai|evergreen|ben|mai)/, ten: "lâu dài", ngay: Infinity },
];
function docTuoiTho(s) {
  const t = chuan(s);
  if (!t) return null;
  return TUOI_THO.find((x) => x.khop.test(t)) || null;
}
let NGAY_DUNG = null;

function tuKhoa() {
  const top = Number(layCo("--top") ?? 20);
  const nd = layCo("--ngay-dung");
  if (nd != null && !(Number(nd) > 0)) dung("--ngay-dung phải là số ngày làm xong một video, ví dụ 5.");
  NGAY_DUNG = nd != null ? Number(nd) : null;
  const tep = doiSo.slice(1).find((d) => !d.startsWith("--"));
  const bang = docBang(docVao(tep));
  const cum = [];
  const loi = [];
  const diem = (s) => {
    const m = String(s ?? "").match(/^\s*([1-5])(?:\s*\/\s*5)?\s*$/);
    return m ? +m[1] : null;
  };
  // Tệp có cả bảng chấm thô và bảng kết quả đã dán lại (có cột Ưu tiên) thì chỉ đọc bảng thô, để không đếm hai lần.
  const coDiem = bang.filter((b) => [/nhu cau|demand/, /canh tranh|competi/].every((m) => timCot(b.cot, m) >= 0));
  const tho = coDiem.filter((b) => timCot(b.cot, /uu tien|priority/) < 0);
  for (const b of tho.length ? tho : coDiem) {
    const iNc = timCot(b.cot, /nhu cau|demand/);
    const iCt = timCot(b.cot, /canh tranh|competi/);
    const iHop = timCot(b.cot, /hop|fit/, [iNc, iCt]);
    if (iNc < 0 || iCt < 0 || iHop < 0) continue;
    const iCum = timCot(b.cot, /cum|tu khoa|keyword|chu de/, [iNc, iCt, iHop]);
    const iLoai = timCot(b.cot, /loai|nhom|type/, [iNc, iCt, iHop, iCum]);
    const iGhi = timCot(b.cot, /ghi chu|nguon|note/, [iNc, iCt, iHop, iCum, iLoai]);
    // Cột không bắt buộc cho kênh faceless (yt-03): Faceless làm được, Tràn AI, Tuổi thọ.
    const dung3 = [iNc, iCt, iHop, iCum, iLoai, iGhi];
    const iFl = timCot(b.cot, /faceless|lam duoc/, dung3);
    const iTran = timCot(b.cot, /^tran|saturat/, dung3.concat(iFl));
    const iTho = timCot(b.cot, /tuoi tho|lifespan/, dung3.concat(iFl, iTran));
    for (const d of b.dong) {
      if (d.every((x) => !x)) continue;
      const ten = d[iCum >= 0 ? iCum : 0];
      const nc = diem(d[iNc]);
      const ct = diem(d[iCt]);
      const hop = diem(d[iHop]);
      if (nc == null || ct == null || hop == null) { loi.push(`"${ten}": điểm phải là số 1-5 (Nhu cầu ${d[iNc] ?? ""}, Cạnh tranh ${d[iCt] ?? ""}, Hợp ${d[iHop] ?? ""})`); continue; }
      const loaiTho = iLoai >= 0 ? d[iLoai] || "" : "";
      const loai = LOAI_KW.find((l) => l.khop.test(chuan(loaiTho)))?.ten || (loaiTho ? loaiTho : "Chưa phân loại");
      const soChu = (ten.match(/[\p{L}\p{N}]+/gu) || []).length;
      const canh = loai === "Từ khóa dài" && soChu < 4 ? "dưới 4 chữ, chưa phải từ khóa dài" : "";
      const fl = iFl >= 0 ? diem(d[iFl]) : null;
      const tr = iTran >= 0 ? diem(d[iTran]) : null;
      if (iFl >= 0 && fl == null && d[iFl]) loi.push(`"${ten}": Faceless phải là số 1-5 (${d[iFl]}), tạm bỏ qua cột này`);
      if (iTran >= 0 && tr == null && d[iTran]) loi.push(`"${ten}": Tràn phải là số 1-5 (${d[iTran]}), tạm bỏ qua cột này`);
      const tho = iTho >= 0 ? docTuoiTho(d[iTho]) : null;
      // Faceless 3 là trung tính; Tràn 1-2 không trừ, 3 trừ 1, 4 trừ 2, 5 trừ 3.
      const uuTien = nc + hop - ct + (fl != null ? fl - 3 : 0) - (tr != null ? Math.max(0, tr - 2) : 0);
      const canhTho = tho && NGAY_DUNG && tho.ngay < 2 * NGAY_DUNG ? `sống ${tho.ten}, ngắn hơn 2 lần thời gian dựng ${NGAY_DUNG} ngày: bỏ hoặc làm Shorts` : "";
      const canhFl = fl != null && fl <= 2 ? "khó làm faceless" : "";
      cum.push({ cum: ten, loai, nhuCau: nc, canhTranh: ct, hop, faceless: fl, tran: tr, tuoiTho: tho?.ten ?? null, uuTien, loaiBo: !!canhTho, ghiChu: iGhi >= 0 ? d[iGhi] || "" : "", canh: [canh, canhTho, canhFl].filter(Boolean).join("; ") });
    }
  }
  if (!cum.length) dung(`Không thấy bảng nào có đủ cột Nhu cầu, Cạnh tranh, Hợp kênh với điểm 1-5.${loi.length ? `\n${loi.join("\n")}` : ""}`);
  // Cụm bị loại vì tuổi thọ ngắn hơn thời gian dựng xuống cuối, không vào danh sách video đầu.
  const xep = (a, b) => a.loaiBo - b.loaiBo || b.uuTien - a.uuTien || b.nhuCau - a.nhuCau || a.canhTranh - b.canhTranh;
  cum.sort(xep);
  const thuTu = [...LOAI_KW.map((l) => l.ten)];
  for (const c of cum) if (!thuTu.includes(c.loai)) thuTu.push(c.loai);
  const nhom = thuTu.map((t) => ({ ten: t, ds: cum.filter((c) => c.loai === t) })).filter((n) => n.ds.length);
  const dauTien = cum.filter((c) => c.loai !== "Từ khóa trụ" && !c.loaiBo).slice(0, top);
  const coFl = cum.some((c) => c.faceless != null || c.tran != null || c.tuoiTho != null);

  if (coJson) return console.log(JSON.stringify({ nhom, dauTien, loi }, null, 2));
  console.log(coFl
    ? `Ưu tiên = Nhu cầu + Hợp kênh − Cạnh tranh + (Faceless − 3) − max(0, Tràn − 2) (thang -8 đến 11).${NGAY_DUNG ? ` Thời gian dựng ${NGAY_DUNG} ngày.` : " Thêm --ngay-dung N để loại chủ đề sống ngắn hơn thời gian dựng."} ${cum.length} cụm, mục tiêu 60-120.\n`
    : `Ưu tiên = Nhu cầu + Hợp kênh − Cạnh tranh (thang -3 đến 9). ${cum.length} cụm, mục tiêu 60-120.\n`);
  for (const n of nhom) {
    const muc = LOAI_KW.find((l) => l.ten === n.ten);
    const lech = muc && (n.ds.length < muc.it || n.ds.length > muc.nhieu) ? `, mục tiêu ${muc.it}-${muc.nhieu}` : "";
    console.log(`## ${n.ten} (${n.ds.length}${lech})`);
    console.log(coFl ? "| # | Cụm từ | Nhu cầu | Cạnh tranh | Hợp kênh | Faceless | Tràn | Tuổi thọ | Ưu tiên | Ghi chú |" : "| # | Cụm từ | Nhu cầu | Cạnh tranh | Hợp kênh | Ưu tiên | Ghi chú |");
    console.log(coFl ? "|---|---|---|---|---|---|---|---|---|---|" : "|---|---|---|---|---|---|---|");
    n.ds.forEach((c, i) => console.log(`| ${i + 1} | ${oBang(c.cum)} | ${c.nhuCau} | ${c.canhTranh} | ${c.hop} | ${coFl ? `${c.faceless ?? ""} | ${c.tran ?? ""} | ${c.tuoiTho ?? ""} | ` : ""}${c.loaiBo ? "loại" : c.uuTien} | ${oBang([c.ghiChu, c.canh].filter(Boolean).join("; "))} |`));
    console.log("");
  }
  for (const l of LOAI_KW) if (!nhom.find((n) => n.ten === l.ten) && cum.some((c) => c.loai !== "Chưa phân loại")) console.log(`Chưa có cụm nào thuộc "${l.ten}" (mục tiêu ${l.it}-${l.nhieu}).`);
  console.log(`\n## ${dauTien.length} cụm ưu tiên cao nhất cho video đầu (trừ từ khóa trụ)`);
  dauTien.forEach((c, i) => console.log(`${i + 1}. ${c.cum} (${c.uuTien})`));
  if (loi.length) console.log(`\nBỏ qua:\n${loi.map((l) => `- ${l}`).join("\n")}`);
}

// ---------- tieu-de ----------
const TU_DEM = new Set(("a an the of in on at to for and or is are was be with from by it its this that your you my " +
  "va cua la cho voi mot nhung cac thi ma o tai trong khi de nay do co").split(" "));
const tuKhoaTieuDe = (s) => new Set((chuan(s).match(/[\p{L}\p{N}]+/gu) || []).filter((t) => !TU_DEM.has(t)));
function jaccard(a, b) {
  const chung = [...a].filter((t) => b.has(t)).length;
  const hop = a.size + b.size - chung;
  return hop ? chung / hop : 0;
}

function tieuDeCuaKenh(kenh, bo) {
  const goc = path.join("channels", kenh);
  if (!fs.existsSync(goc)) dung(`Không thấy kênh ${kenh} trong channels/. Chạy lệnh ở thư mục gốc dự án.`);
  const ds = [];
  const ke = path.join(goc, "kenh", "06-content-plan.md");
  if (fs.existsSync(ke)) {
    for (const b of docBang(fs.readFileSync(ke, "utf8"))) {
      const i = timCot(b.cot, /tieu de|title/);
      if (i < 0 || /ky tu/.test(chuan(b.cot[i]))) continue;
      for (const d of b.dong) {
        // Dòng của chính video đang kiểm (ô ghi 012 hoặc #012) thì bỏ, vì đó là tiêu đề làm việc của nó.
        // Ô dạng #NNN được tin trước ô số trơn (số trơn có thể là số tập).
        if (bo) {
          const thang = d.filter((o) => /^#\d{1,3}$/.test(o.trim()));
          const so = thang.length ? thang : d.filter((o) => /^\d{1,3}$/.test(o.trim()));
          if (so.some((o) => Number(o.trim().replace("#", "")) === Number(bo))) continue;
        }
        const t = (d[i] || "").replace(/\*\*/g, "").replace(/\s*\(.*$/, "").trim();
        // Bỏ ô giữ chỗ như "[tên tập]", "...", "-"; ô ghi hai phương án "A / B" thì tách đôi.
        for (const x of t.split(/\s+\/\s+/)) {
          if (x && !/^(\.{3}|…|[-–]|\[.*\])$/.test(x)) ds.push({ tieuDe: x, nguon: "06-content-plan" });
        }
      }
    }
  }
  const thuMuc = path.join(goc, "videos");
  if (fs.existsSync(thuMuc)) {
    for (const v of fs.readdirSync(thuMuc).filter((x) => /^\d{3}-/.test(x)).sort()) {
      if (bo && v.startsWith(bo)) continue;
      const dang = path.join(thuMuc, v, "6-dang");
      if (fs.existsSync(dang)) {
        for (const f of fs.readdirSync(dang).filter((x) => x.endsWith(".md"))) {
          const dau = fs.readFileSync(path.join(dang, f), "utf8").split(/\r?\n/)[0];
          const m = dau.match(/^#\s*\d{3}\s*[–-]\s*SEO và đăng:\s*(.+)$/);
          if (m) ds.push({ tieuDe: m[1].trim(), nguon: `${v} (đã đăng)` });
        }
      }
      const kb = path.join(thuMuc, v, "1-kich-ban");
      if (fs.existsSync(kb)) {
        for (const f of fs.readdirSync(kb).filter((x) => x.endsWith("-nhu-cau.md"))) {
          const dong = fs.readFileSync(path.join(kb, f), "utf8").split(/\r?\n/).find((x) => /Tiêu đề chốt/.test(x));
          const m = dong?.match(/Tiêu đề chốt[^:]*:\s*(?:\*\*(.+?)\*\*|"(.+?)"|([^|(]+))/);
          const t = m && (m[1] || m[2] || m[3] || "").trim();
          if (t && t !== "...") ds.push({ tieuDe: t, nguon: `${v} (chốt ở 6c)` });
        }
      }
    }
  }
  // Bỏ bản lặp cùng tiêu đề, giữ nguồn đầu tiên tìm thấy ở videos (đã đăng ưu tiên).
  const gap = new Map();
  for (const x of ds) {
    const k = chuan(x.tieuDe);
    if (!gap.has(k) || /đã đăng/.test(x.nguon)) gap.set(k, x);
  }
  return [...gap.values()];
}

function tieuDe() {
  const kenh = layCo("--kenh");
  const bo = layCo("--bo");
  const tep = layCo("--tep");
  let moi = doiSo.slice(1).filter((d) => !d.startsWith("--"));
  if (tep) {
    const van = docVao(tep);
    const bang = docBang(van).filter((b) => b.cot.length > 1 && timCot(b.cot, /tieu de|title/) >= 0);
    if (/^\s*\|/m.test(van) && bang.length) {
      for (const b of bang) {
        const i = timCot(b.cot, /tieu de|title/);
        moi.push(...b.dong.map((d) => (d[i] || "").replace(/\*\*/g, "").trim()));
      }
    } else moi.push(...van.split(/\r?\n/).map((x) => x.replace(/^\s*(?:[-*]|\d+[.)])\s+/, "").trim()));
  }
  moi = moi.filter(Boolean);
  if (!moi.length) dung('Chưa có tiêu đề nào. Ví dụ: node tools/so-lieu.mjs tieu-de --kenh <kenh> "Tiêu đề 1" "Tiêu đề 2"');
  const cu = kenh ? tieuDeCuaKenh(kenh, bo).map((x) => ({ ...x, tu: tuKhoaTieuDe(x.tieuDe) })) : [];

  const kq = moi.map((t) => {
    const so = demKyTu(t);
    const tu = tuKhoaTieuDe(t);
    const giong = cu.map((c) => ({ tieuDe: c.tieuDe, nguon: c.nguon,
      hetDau: chuan(c.tieuDe).replace(/[^\p{L}\p{N}]+/gu, "") === chuan(t).replace(/[^\p{L}\p{N}]+/gu, ""),
      trung: jaccard(tu, c.tu) }))
      .map((g) => (g.hetDau ? { ...g, trung: 1 } : g))
      .filter((g) => g.trung >= CUNG_KHUON).sort((a, b) => b.hetDau - a.hetDau || b.trung - a.trung);
    const muc = [];
    if (so >= TIEU_DE_TOI_DA) muc.push(`Dài ${so} ký tự, cần dưới ${TIEU_DE_TOI_DA}`);
    if (giong[0]?.hetDau) muc.push("Trùng hẳn");
    else if (giong[0]?.trung >= GAN_TRUNG) muc.push("Gần trùng");
    else if (giong.length) muc.push("Cùng khuôn");
    return { tieuDe: t, kyTu: so, dat: so < TIEU_DE_TOI_DA && !(giong[0]?.trung >= GAN_TRUNG), muc, giong: giong.slice(0, 3) };
  });

  if (coJson) return console.log(JSON.stringify({ toiDa: TIEU_DE_TOI_DA, ganTrung: GAN_TRUNG, cungKhuon: CUNG_KHUON, soTieuDeCu: cu.length, ketQua: kq }, null, 2));
  console.log(`Tiêu đề dưới ${TIEU_DE_TOI_DA} ký tự. Độ trùng từ (bỏ dấu, bỏ từ đệm): từ ${GAN_TRUNG} là gần trùng, từ ${CUNG_KHUON} là cùng khuôn.`);
  console.log(kenh ? `So với ${cu.length} tiêu đề cũ của kênh ${kenh}${bo ? ` (bỏ video ${bo})` : ""}.\n` : "Chưa có --kenh nên chỉ đếm ký tự.\n");
  console.log("| # | Tiêu đề | Ký tự | Kết quả | Giống nhất |");
  console.log("|---|---|---|---|---|");
  kq.forEach((k, i) => {
    const g = k.giong[0] ? `${oBang(k.giong[0].tieuDe)} (${k.giong[0].nguon}, ${k.giong[0].trung.toFixed(2)})` : "";
    console.log(`| ${i + 1} | ${oBang(k.tieuDe)} | ${k.kyTu} | ${k.muc.length ? k.muc.join("; ") : "Đạt"} | ${g} |`);
  });
  const hong = kq.filter((k) => !k.dat).length;
  console.log(`\n${kq.length - hong}/${kq.length} tiêu đề đạt.${kq.some((k) => k.muc.includes("Cùng khuôn")) ? " Cùng khuôn không chặn, chỉ cần xem có lặp mẫu với video trước không." : ""}`);
}

// ---------- Chạy ----------
const lenh = doiSo[0];
if (!lenh || lenh === "--help" || lenh === "-h" || doiSo.includes("--help")) {
  console.log(HUONG_DAN);
  process.exit(0);
}
if (coJson) doiSo.splice(doiSo.indexOf("--json"), 1);
if (lenh === "vuot-troi") vuotTroi();
else if (lenh === "tu-khoa") tuKhoa();
else if (lenh === "tieu-de") tieuDe();
else dung(`Không có lệnh "${lenh}".\n\n${HUONG_DAN}`);
