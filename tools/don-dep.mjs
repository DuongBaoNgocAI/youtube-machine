// Dọn ổ đĩa: tìm file trung gian nặng mà skill sinh ra, chuyển vào thùng rác, đổ thùng rác sau 7 ngày.
//   node tools/don-dep.mjs quet [--kenh <kenh>]        quét, chia 3 mức, ghi kế hoạch .youtube-machine/don-dep/ke-hoach.md
//   node tools/don-dep.mjs thuc-hien [--muc chac,nen] [--chon 3,7] [--bo 5]
//                                                      chuyển mục trong kế hoạch vào _thung-rac/don-dep-<lúc>/, có nhật ký
//   node tools/don-dep.mjs hoan-tac [<lô>]             trả một lô (mặc định lô mới nhất) về chỗ cũ
//   node tools/don-dep.mjs do-rac [--ngay 7] [--xac-nhan]
//                                                      liệt kê mục thùng rác cũ hơn N ngày; chỉ xóa hẳn khi có --xac-nhan
//   node tools/don-dep.mjs kiem-cho [--nhac 30] [--dung 15] [--xem]
//                                                      chỗ trống ổ chứa dự án; dưới mức dừng thì thoát mã 2
// Mức: chac = sinh lại được và đã có đầu ra; nen = video đã có bản cuối, file chỉ là trung gian; xem = không đoán được, người dùng chọn.
// Không bao giờ đụng: kịch bản, giọng (2-giong), ảnh và clip gốc (3-hinh), .blend, .json, .md, nhạc, thumbnail, shorts.
// Chuyển vào thùng rác cùng ổ không trả lại chỗ trống; chỗ trống chỉ về khi chạy do-rac --xac-nhan.
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NHA = os.homedir();
const THU_MUC_KH = path.join(GOC, ".youtube-machine", "don-dep");
const KE_HOACH = path.join(THU_MUC_KH, "ke-hoach.json");
const RAC_DU_AN = path.join(GOC, "_thung-rac");
const RAC_NHA = path.join(NHA, "_thung-rac-ytm");
const TOI_THIEU = 20 * 1024 ** 2; // mục nhỏ hơn 20 MB bỏ qua cho gọn báo cáo

const lenh = process.argv[2] || "quet";
const thamSo = process.argv.slice(3);
const co = (t) => thamSo.includes(t);
const giaTri = (t, mac) => {
  const i = thamSo.indexOf(t);
  return i >= 0 && thamSo[i + 1] && !thamSo[i + 1].startsWith("--") ? thamSo[i + 1] : mac;
};

const gb = (b) => (!b ? "0 MB" : b >= 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(1)} GB` : `${Math.max(1, Math.round(b / 1024 ** 2))} MB`);
const rel = (p) => {
  const r = path.relative(GOC, p);
  if (!r.startsWith("..") && !path.isAbsolute(r)) return r.split(path.sep).join("/");
  return "~/" + path.relative(NHA, p).split(path.sep).join("/");
};
const ngay = (ms) => Math.floor((Date.now() - ms) / 86_400_000);

function stat(p) {
  try {
    return fs.lstatSync(p);
  } catch {
    return null;
  }
}
function ds(d) {
  try {
    return fs.readdirSync(d, { withFileTypes: true });
  } catch {
    return [];
  }
}
function dungLuong(p) {
  const st = stat(p);
  if (!st || st.isSymbolicLink()) return 0;
  if (!st.isDirectory()) return st.size;
  let t = 0;
  for (const e of ds(p)) t += dungLuong(path.join(p, e.name));
  return t;
}

// ---------- chỗ trống ----------
function choTrong(p) {
  try {
    const s = fs.statfsSync(p);
    return { trong: s.bavail * s.bsize, tong: s.blocks * s.bsize };
  } catch {
    return null;
  }
}
function oDia(p) {
  return path.parse(path.resolve(p)).root.replace(/\\$/, "");
}

// ---------- quét ----------
const ANH = /\.(png|jpe?g|exr|tiff?|webp|bmp)$/i;
const MEDIA = /\.(mp4|mov|mkv|webm|avi|wav|m4a|aac|flac|mp3|png|jpe?g|exr|tiff?|webp|vdb|bin)$/i;
const NHAP = /(nhap|nháp|540p|360p|thu-|-thu\b|_soi|soi\d|preview|proxy|tam\b|-gui\b)/i;
// Thư mục trong 4-dung chứa nguồn dựng hoặc âm thanh: không tự dọn, chỉ đưa vào mức xem khi video đã đăng.
const GIU_4DUNG = /^(nhac.*|am|sfx|font|motion|studio|khoi-vuong|cat|soat|kho)$/i;
// Thư mục nguồn ở bất kỳ cấp nào: kho dáng, sprite, bộ dáng nhân vật là ĐẦU VÀO, dùng lại được, không phải khung render.
const NGUON = /^(kho.*|nv|nhan-vat.*|canh-nv|_?sprite.*|bo-dang.*|tu-the.*|dang)$/i;
const laNguon = (p, goc) => path.relative(goc, p).split(path.sep).some((x) => NGUON.test(x) || GIU_4DUNG.test(x));
// mp4 xem trước, tờ khung: không chứng minh khung đã được ghép thành đầu ra.
const XEM_TRUOC = /(xem|preview|to-khung|contact|kho|sprite)/i;

function duaVao(ds, muc) {
  if (muc.kich_thuoc >= TOI_THIEU) ds.push(muc);
}

// Thư mục khung ảnh: ít nhất 30 ảnh tên kết thúc bằng số, chiếm phần lớn số file trong thư mục.
function laKhung(d) {
  const tep = ds(d).filter((e) => e.isFile());
  const anh = tep.filter((e) => ANH.test(e.name) && /\d+\.[a-z]+$/i.test(e.name));
  if (anh.length < 30 || anh.length < tep.length * 0.5) return null;
  const laAnh = new Set(anh);
  let moiNhat = 0, tong = 0, conLai = 0;
  for (const e of tep) {
    const st = stat(path.join(d, e.name));
    if (!st) continue;
    if (laAnh.has(e)) {
      tong += st.size;
      moiNhat = Math.max(moiNhat, st.mtimeMs);
    } else conLai += st.size;
  }
  return { anh: anh.map((e) => e.name), tong, moiNhat, lan: conLai > 5 * 1024 ** 2 };
}

// mp4 mới hơn khung ở thư mục cha hoặc ông (đầu ra của chính khung đó).
function mp4SauKhung(d, moiNhat, dungLai) {
  for (let c = path.dirname(d), i = 0; i < 2 && c.startsWith(dungLai); c = path.dirname(c), i++) {
    for (const e of ds(c)) {
      if (!e.isFile() || !/\.(mp4|mov|mkv|webm)$/i.test(e.name) || XEM_TRUOC.test(e.name)) continue;
      const st = stat(path.join(c, e.name));
      if (st && st.mtimeMs >= moiNhat - 60_000 && st.size > 1024 ** 2) return path.join(c, e.name);
    }
  }
  return null;
}

function idYoutube(kenhDir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(kenhDir, "kenh", "youtube-id.json"), "utf8"));
  } catch {
    return {};
  }
}

function quetVideo(vDir, slug, daDang, ra) {
  const xuat = path.join(vDir, "5-xuat");
  // Bản cuối: NNN-slug.mp4; không có tên chuẩn thì bản lớn nhất trong 5-xuat. So theo TÊN, không so đối tượng.
  const mp4Xuat = ds(xuat)
    .filter((e) => e.isFile() && /\.(mp4|mov|mkv|webm)$/i.test(e.name))
    .map((e) => ({ ten: e.name, kt: stat(path.join(xuat, e.name))?.size || 0 }))
    .filter((x) => x.kt > 5 * 1024 ** 2)
    .sort((a, b) => b.kt - a.kt);
  const chuan = mp4Xuat.find((x) => x.ten.toLowerCase() === `${slug}.mp4`.toLowerCase());
  const banCuoi = (chuan || mp4Xuat[0])?.ten ?? null;
  const coBanCuoi = !!banCuoi;
  const nhan = { video: rel(vDir) };
  const daLay = new Set();

  // 1. Khung ảnh ở mọi chỗ trong 4-dung.
  const dung = path.join(vDir, "4-dung");
  (function di(d) {
    const k = laKhung(d);
    if (k) {
      const nguon = laNguon(d, dung);
      const mp4 = nguon ? null : mp4SauKhung(d, k.moiNhat, dung);
      const muc = nguon ? (daDang ? "xem" : null) : mp4 ? "chac" : coBanCuoi ? "nen" : null;
      if (muc) {
        duaVao(ra, {
          ...nhan,
          muc,
          duong: d,
          tep: k.lan ? k.anh : null,
          kich_thuoc: k.tong,
          ly_do: nguon
            ? `${k.anh.length} ảnh nguồn (kho dáng, sprite), video đã đăng; giữ nếu còn dùng cho video sau`
            : mp4
              ? `${k.anh.length} khung ảnh, đã có ${path.basename(mp4)}`
              : `${k.anh.length} khung ảnh, video đã có bản cuối`,
        });
        daLay.add(d);
      }
      if (!k.lan) return;
    }
    for (const e of ds(d)) if (e.isDirectory()) di(path.join(d, e.name));
  })(dung);

  // 2. .blend1 (bản sao lưu tự động của Blender) ở mọi chỗ trong video.
  (function di(d) {
    for (const e of ds(d)) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        if (e.name !== "_thung-rac" && !daLay.has(p)) di(p);
      } else if (/\.blend\d+$/i.test(e.name)) {
        const st = stat(p);
        if (st) duaVao(ra, { ...nhan, muc: "chac", duong: p, kich_thuoc: st.size, ly_do: "bản sao lưu tự động của Blender" });
      }
    }
  })(vDir);

  // 3. Media trung gian trong 4-dung, chỉ khi video đã có bản cuối. Gom theo thư mục con cấp 1.
  if (coBanCuoi) {
    for (const e of ds(dung)) {
      const p = path.join(dung, e.name);
      if (e.isFile()) {
        if (!MEDIA.test(e.name)) continue;
        const amThanh = /(nhac|music|sfx|giong|voice|tieng)/i.test(e.name);
        if (amThanh && !daDang) continue;
        const st = stat(p);
        if (st)
          duaVao(ra, {
            ...nhan,
            muc: amThanh ? "xem" : "nen",
            duong: p,
            kich_thuoc: st.size,
            ly_do: amThanh ? "nhạc hoặc âm thanh, video đã đăng; giữ nếu còn dùng lại" : "file dựng trung gian, video đã có bản cuối ở 5-xuat",
          });
        continue;
      }
      if (!e.isDirectory() || daLay.has(p)) continue;
      const giu = GIU_4DUNG.test(e.name) || NGUON.test(e.name);
      if (giu && !daDang) continue;
      const tep = [];
      let tong = 0;
      (function di(d) {
        for (const x of ds(d)) {
          const q = path.join(d, x.name);
          if (x.isDirectory()) {
            if (!daLay.has(q) && (giu || daDang || !NGUON.test(x.name))) di(q);
          } else if (MEDIA.test(x.name)) {
            const st = stat(q);
            if (st) {
              tep.push(path.relative(p, q));
              tong += st.size;
            }
          }
        }
      })(p);
      if (tep.length)
        duaVao(ra, {
          ...nhan,
          muc: giu ? "xem" : daDang ? "chac" : "nen",
          duong: p,
          tep,
          kich_thuoc: tong,
          ly_do: giu
            ? `${tep.length} file media trong ${e.name}/ (âm thanh hoặc nguồn dựng), video đã đăng`
            : `${tep.length} file media trung gian, giữ .json/.md/.blend${daDang ? ", video đã đăng" : ", video đã có bản cuối"}`,
        });
    }
  }

  // 4. 5-xuat: giữ bản chuẩn NNN-slug.mp4, shorts/, thumbnail/.
  for (const e of ds(xuat)) {
    const p = path.join(xuat, e.name);
    if (e.isDirectory()) {
      if (e.name.startsWith("_")) duaVao(ra, { ...nhan, muc: "nen", duong: p, kich_thuoc: dungLuong(p), ly_do: "thư mục soi, thử trong 5-xuat" });
      continue;
    }
    if (!/\.(mp4|mov|mkv|webm)$/i.test(e.name) || e.name === banCuoi) continue;
    const st = stat(p);
    if (!st) continue;
    duaVao(ra, {
      ...nhan,
      muc: NHAP.test(e.name) ? "nen" : "xem",
      duong: p,
      kich_thuoc: st.size,
      ly_do: chuan
        ? `bản xuất khác ngoài bản cuối ${banCuoi}`
        : `bản xuất khác; không có tên chuẩn ${slug}.mp4 nên giữ bản lớn nhất ${banCuoi}`,
    });
  }
}

function quetNgoai(ra) {
  // Flow AIC: thư mục xuất cũ hơn 14 ngày. Ảnh và clip đã chọn lẽ ra đã chép vào 3-hinh/tho/.
  const flow = path.join(NHA, "FlowStudio", "output");
  for (const k of ds(flow)) {
    if (!k.isDirectory()) continue;
    for (const d of ds(path.join(flow, k.name))) {
      const p = path.join(flow, k.name, d.name);
      const st = stat(p);
      if (!st || ngay(st.mtimeMs) < 14) continue;
      duaVao(ra, { video: "ngoài dự án", muc: "xem", duong: p, kich_thuoc: dungLuong(p), ly_do: `Flow AIC xuất ${ngay(st.mtimeMs)} ngày trước, kiểm đã chép vào 3-hinh chưa` });
    }
  }
  // Thư mục tạm của Windows, mục cũ hơn 7 ngày.
  const tam = os.tmpdir();
  for (const e of ds(tam)) {
    if (/^claude$/i.test(e.name)) continue;
    const p = path.join(tam, e.name);
    const st = stat(p);
    if (!st || ngay(st.mtimeMs) < 7) continue;
    duaVao(ra, { video: "ngoài dự án", muc: "nen", duong: p, kich_thuoc: dungLuong(p), ly_do: `file tạm của Windows, ${ngay(st.mtimeMs)} ngày` });
  }
  // Lịch sử render của HyperFrames, cũ hơn 14 ngày, gộp một mục.
  const hf = path.join(NHA, ".cache", "hyperframes", "history");
  const cu = ds(hf).filter((e) => {
    const st = stat(path.join(hf, e.name));
    return st && ngay(st.mtimeMs) >= 14;
  });
  if (cu.length) {
    const tong = cu.reduce((t, e) => t + dungLuong(path.join(hf, e.name)), 0);
    duaVao(ra, { video: "ngoài dự án", muc: "xem", duong: hf, tep: cu.map((e) => e.name), kich_thuoc: tong, ly_do: `${cu.length} bản lịch sử render HyperFrames cũ hơn 14 ngày` });
  }
}

function thuMucRac() {
  const ra = [RAC_DU_AN, RAC_NHA];
  const kenh = path.join(GOC, "channels");
  for (const k of ds(kenh)) {
    if (!k.isDirectory()) continue;
    ra.push(path.join(kenh, k.name, "_thung-rac"));
    for (const v of ds(path.join(kenh, k.name, "videos"))) if (v.isDirectory()) ra.push(path.join(kenh, k.name, "videos", v.name, "_thung-rac"));
  }
  return ra.filter((p) => stat(p)?.isDirectory());
}

function quet() {
  const chiKenh = giaTri("--kenh");
  const ra = [];
  const kenhGoc = path.join(GOC, "channels");
  for (const k of ds(kenhGoc)) {
    if (!k.isDirectory() || k.name.startsWith("_")) continue;
    if (chiKenh && k.name !== chiKenh) continue;
    const kDir = path.join(kenhGoc, k.name);
    const yt = idYoutube(kDir);
    for (const v of ds(path.join(kDir, "videos"))) {
      if (!v.isDirectory() || !/^\d{3}-/.test(v.name)) continue;
      const vDir = path.join(kDir, "videos", v.name);
      const daDang = !!yt[v.name] || fs.existsSync(path.join(vDir, "6-dang", `${v.name}-hau-dang.md`));
      quetVideo(vDir, v.name, daDang, ra);
    }
  }
  if (!chiKenh) quetNgoai(ra);

  const thuTu = { chac: 0, nen: 1, xem: 2 };
  ra.sort((a, b) => thuTu[a.muc] - thuTu[b.muc] || b.kich_thuoc - a.kich_thuoc);
  ra.forEach((m, i) => {
    m.id = i + 1;
    m.duong = path.resolve(m.duong);
  });

  const rac = thuMucRac().map((p) => ({ duong: p, kich_thuoc: dungLuong(p) })).filter((r) => r.kich_thuoc > 0);
  fs.mkdirSync(THU_MUC_KH, { recursive: true });
  fs.writeFileSync(KE_HOACH, JSON.stringify({ luc: new Date().toISOString(), muc: ra }, null, 1));

  const tong = (m) => ra.filter((x) => x.muc === m).reduce((t, x) => t + x.kich_thuoc, 0);
  const TEN = { chac: "Chắc chắn dọn được", nen: "Nên dọn", xem: "Cần bạn xem" };
  const md = [`# Kế hoạch dọn ổ đĩa (${new Date().toLocaleString("vi-VN")})`, ""];
  for (const m of ["chac", "nen", "xem"]) {
    const nhom = ra.filter((x) => x.muc === m);
    md.push(`## ${TEN[m]}: ${gb(tong(m))} (${nhom.length} mục)`, "", "| # | Dung lượng | Đường dẫn | Lý do |", "|---|---|---|---|");
    for (const x of nhom) md.push(`| ${x.id} | ${gb(x.kich_thuoc)} | ${rel(x.duong)}${x.tep ? ` (${x.tep.length} file)` : ""} | ${x.ly_do} |`);
    md.push("");
  }
  md.push("## Thùng rác hiện có (giải phóng bằng do-rac)", "");
  for (const r of rac) md.push(`- ${gb(r.kich_thuoc)}  ${rel(r.duong)}`);
  fs.writeFileSync(path.join(THU_MUC_KH, "ke-hoach.md"), md.join("\n") + "\n");

  // In tóm tắt.
  const o = choTrong(GOC);
  if (o) console.log(`Ổ ${oDia(GOC)} còn trống ${gb(o.trong)} / ${gb(o.tong)}.`);
  for (const m of ["chac", "nen", "xem"]) {
    const nhom = ra.filter((x) => x.muc === m);
    console.log(`\n${TEN[m]}: ${gb(tong(m))} (${nhom.length} mục)`);
    const theoVideo = new Map();
    for (const x of nhom) theoVideo.set(x.video, (theoVideo.get(x.video) || 0) + x.kich_thuoc);
    [...theoVideo].sort((a, b) => b[1] - a[1]).slice(0, 8).forEach(([v, t]) => console.log(`  ${gb(t).padStart(8)}  ${v}`));
    if (theoVideo.size > 8) console.log(`  ... và ${theoVideo.size - 8} chỗ khác`);
  }
  const tongRac = rac.reduce((t, r) => t + r.kich_thuoc, 0);
  if (tongRac) console.log(`\nThùng rác đang giữ ${gb(tongRac)} ở ${rac.length} chỗ (giải phóng bằng: node tools/don-dep.mjs do-rac).`);
  console.log(`\nDanh sách đủ có số thứ tự: ${rel(path.join(THU_MUC_KH, "ke-hoach.md"))}`);
}

// ---------- thực hiện ----------
function noiRac(p, lo) {
  const r = path.relative(GOC, p);
  if (!r.startsWith("..") && !path.isAbsolute(r)) return path.join(RAC_DU_AN, lo, r);
  const h = path.relative(NHA, p);
  if (!h.startsWith("..") && !path.isAbsolute(h)) return path.join(RAC_NHA, lo, h);
  return null;
}

function chuyen(tu, den) {
  fs.mkdirSync(path.dirname(den), { recursive: true });
  fs.renameSync(tu, den); // cùng ổ: tức thì, không chép
}

function thucHien() {
  if (!fs.existsSync(KE_HOACH)) return dung("Chưa có kế hoạch. Chạy: node tools/don-dep.mjs quet");
  const kh = JSON.parse(fs.readFileSync(KE_HOACH, "utf8"));
  if (Date.now() - Date.parse(kh.luc) > 24 * 3600_000) return dung("Kế hoạch đã cũ hơn 24 giờ. Chạy lại: node tools/don-dep.mjs quet");
  const muc = giaTri("--muc", "chac,nen").split(",");
  const soDs = (t) => new Set(giaTri(t, "").split(",").filter(Boolean).map(Number));
  const chon = soDs("--chon"), bo = soDs("--bo");
  const lay = kh.muc.filter((m) => !bo.has(m.id) && (muc.includes(m.muc) || chon.has(m.id)));
  if (!lay.length) return dung("Không có mục nào được chọn.");

  const d0 = new Date(), hai = (n) => String(n).padStart(2, "0");
  const lo = `don-dep-${d0.getFullYear()}-${hai(d0.getMonth() + 1)}-${hai(d0.getDate())}-${hai(d0.getHours())}${hai(d0.getMinutes())}`;
  const nhatKy = [];
  let xong = 0, loi = 0;
  for (const m of lay) {
    const cac = m.tep ? m.tep.map((t) => path.join(m.duong, t)) : [m.duong];
    for (const tu of cac) {
      const den = noiRac(tu, lo);
      if (!den || !fs.existsSync(tu)) continue;
      try {
        chuyen(tu, den);
        nhatKy.push({ tu, den });
      } catch (e) {
        loi++;
        console.error(`Không chuyển được ${rel(tu)}: ${e.code === "EXDEV" ? "khác ổ đĩa" : e.message}`);
      }
    }
    xong += m.kich_thuoc;
  }
  for (const goc of [RAC_DU_AN, RAC_NHA]) {
    const d = path.join(goc, lo);
    if (fs.existsSync(d))
      fs.writeFileSync(path.join(d, "nhat-ky.json"), JSON.stringify({ luc: new Date().toISOString(), lo, tep: nhatKy.filter((n) => n.den.startsWith(d)) }, null, 1));
  }
  console.log(`Đã chuyển ${lay.length} mục (${gb(xong)}, ${nhatKy.length} đường dẫn) vào thùng rác, lô ${lo}.${loi ? ` ${loi} đường dẫn lỗi.` : ""}`);
  console.log(`Hoàn tác: node tools/don-dep.mjs hoan-tac ${lo}`);
  console.log("Thùng rác nằm cùng ổ nên chưa trả lại chỗ trống. Lô này đổ được sau 7 ngày bằng: node tools/don-dep.mjs do-rac");
  fs.rmSync(KE_HOACH, { force: true });
}

function hoanTac() {
  const ten = thamSo.find((t) => !t.startsWith("--"));
  const lo = [RAC_DU_AN, RAC_NHA]
    .flatMap((g) => ds(g).filter((e) => e.isDirectory() && e.name.startsWith("don-dep-")).map((e) => path.join(g, e.name)))
    .filter((p) => !ten || path.basename(p) === ten)
    .sort((a, b) => path.basename(b).localeCompare(path.basename(a)));
  if (!lo.length) return dung(ten ? `Không thấy lô ${ten} trong thùng rác.` : "Thùng rác không có lô dọn nào.");
  const ten1 = path.basename(lo[0]);
  let tra = 0;
  for (const d of lo.filter((p) => path.basename(p) === ten1)) {
    let nk;
    try {
      nk = JSON.parse(fs.readFileSync(path.join(d, "nhat-ky.json"), "utf8"));
    } catch {
      console.error(`Lô ${rel(d)} thiếu nhat-ky.json, không hoàn tác tự động được.`);
      continue;
    }
    for (const { tu, den } of nk.tep) {
      if (!fs.existsSync(den)) continue;
      if (fs.existsSync(tu)) {
        console.error(`Bỏ qua ${rel(tu)}: chỗ cũ đã có file mới.`);
        continue;
      }
      chuyen(den, tu);
      tra++;
    }
    fs.rmSync(path.join(d, "nhat-ky.json"), { force: true });
    try {
      fs.rmSync(d, { recursive: true }); // chỉ còn thư mục rỗng
    } catch {}
  }
  console.log(`Đã trả ${tra} đường dẫn của lô ${ten1} về chỗ cũ.`);
}

// ---------- đổ thùng rác ----------
function tuoi(p) {
  try {
    const nk = JSON.parse(fs.readFileSync(path.join(p, "nhat-ky.json"), "utf8"));
    if (nk.luc) return ngay(Date.parse(nk.luc));
  } catch {}
  const m = path.basename(p).match(/(20\d\d-\d\d-\d\d)/);
  if (m) return ngay(Date.parse(m[1]));
  return ngay(stat(p)?.mtimeMs ?? Date.now());
}

function doRac() {
  const toiThieu = Number(giaTri("--ngay", 7));
  const xacNhan = co("--xac-nhan");
  const muc = [];
  for (const r of thuMucRac())
    for (const e of ds(r)) {
      const p = path.join(r, e.name);
      const t = tuoi(p);
      if (t >= toiThieu) muc.push({ p, t, kt: dungLuong(p) });
    }
  const tong = muc.reduce((s, m) => s + m.kt, 0);
  if (!muc.length) return console.log(`Không có mục nào trong thùng rác cũ hơn ${toiThieu} ngày.`);
  muc.sort((a, b) => b.kt - a.kt);
  console.log(`${muc.length} mục trong thùng rác cũ hơn ${toiThieu} ngày, tổng ${gb(tong)}:`);
  for (const m of muc.slice(0, 30)) console.log(`  ${gb(m.kt).padStart(8)}  ${m.t} ngày  ${rel(m.p)}`);
  if (muc.length > 30) console.log(`  ... và ${muc.length - 30} mục khác`);
  if (!xacNhan) {
    console.log("\nChưa xóa gì. Xóa hẳn (không khôi phục được) khi người dùng đồng ý: node tools/don-dep.mjs do-rac --xac-nhan");
    return;
  }
  const truoc = choTrong(GOC)?.trong;
  let xoa = 0;
  for (const m of muc) {
    try {
      fs.rmSync(m.p, { recursive: true, force: true, maxRetries: 3 });
      xoa += m.kt;
    } catch (e) {
      console.error(`Không xóa được ${rel(m.p)}: ${e.message}`);
    }
  }
  const sau = choTrong(GOC)?.trong;
  console.log(`\nĐã xóa hẳn ${gb(xoa)}.${truoc != null && sau != null ? ` Ổ ${oDia(GOC)} còn trống ${gb(sau)} (trước đó ${gb(truoc)}).` : ""}`);
}

// ---------- kiểm chỗ trống ----------
function kiemCho() {
  const nhac = Number(giaTri("--nhac", 30)) * 1024 ** 3;
  const dungMuc = Number(giaTri("--dung", 15)) * 1024 ** 3;
  const o = choTrong(GOC);
  if (!o) return co("--xem") && console.log("Không đọc được chỗ trống của ổ đĩa.");
  const o2 = `Ổ ${oDia(GOC)} còn trống ${gb(o.trong)}`;
  if (o.trong < dungMuc) {
    console.log(`${o2}, dưới mức an toàn ${gb(dungMuc)} để dựng video. Nói "dọn ổ đĩa" để trợ lý tìm file trung gian có thể dọn.`);
    process.exit(2);
  }
  if (o.trong < nhac) console.log(`${o2}, sắp đầy. Nói "dọn ổ đĩa" để trợ lý tìm file trung gian có thể dọn.`);
  else if (co("--xem")) console.log(`${o2}.`);
}

function dung(loi) {
  console.error(loi);
  process.exit(1);
}

const LENH = { quet, "thuc-hien": thucHien, "hoan-tac": hoanTac, "do-rac": doRac, "kiem-cho": kiemCho };
if (LENH[lenh]) LENH[lenh]();
else dung(`Lệnh không rõ: ${lenh}. Dùng: quet | thuc-hien | hoan-tac | do-rac | kiem-cho`);
