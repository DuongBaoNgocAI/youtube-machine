// Radar từ khóa và xu hướng cho kênh faceless (bước 3, 6, 6c). Chỉ đọc dữ liệu công khai, không tải video.
//   node tools/radar.mjs goi-y    --kenh <kenh> [--hat "a, b"]          thu gợi ý tự động YouTube từ từ hạt giống
//   node tools/radar.mjs vuot-troi --kenh <kenh> [cụm ...] [--tep <tệp>] video vượt trội ở kênh nhỏ, độ tràn, điểm gợi ý
//   node tools/radar.mjs som      --kenh <kenh> [--wiki "A, B"] [--reddit "history, x"]   tín hiệu sớm ngoài YouTube
//   node tools/radar.mjs khuon    --kenh <kenh> [--tep radar.json]      gom tiêu đề vượt trội thành khuôn đang lên
//   node tools/radar.mjs tuan     --kenh <kenh>                         chạy cả bốn, ghi radar-<ngày>, so với lần trước
// Từ hạt giống: --hat, hoặc kenh/nghien-cuu/hat-giong.txt (mỗi dòng một cụm). Ngôn ngữ, vùng lấy từ progress.md
// (Ngôn ngữ kênh: en -> en/US, vi -> vi/VN), đổi bằng --hl, --gl.
// Kết quả là dấu hiệu để con người quyết định, không phải lời hứa về view. Ghi vào kenh/nghien-cuu/radar/.
import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";

const VUOT_TROI = 3;            // Lượt xem từ 3 lần số sub là vượt trội (cùng ngưỡng yt-02).
const KENH_NHO = 50000;         // Kênh dưới 50 nghìn sub là kênh nhỏ (6c mục 1).
const KENH_MOI = 180;           // Kênh dưới 6 tháng tuổi là kênh mới.
const KENH_LON = 500000;        // Kênh trên 500 nghìn sub làm điểm cạnh tranh cao (yt-03).
const XEM_IT = 1000;            // Video tháng này dưới 1.000 lượt xem tính vào độ tràn.
const DINH_WIKI = 2;            // Trung bình 7 ngày gấp 2 lần trung vị 1 năm là tăng vọt.
const SHORT_TOI_DA = 180;
const THIEU_SUB = 0.2;          // Quá 20% video không đọc được sub thì không tính % kênh lớn, vượt trội, cạnh tranh.
const UA_WEB = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const UA_API = "ytm-radar/1.0 (YouTube Machine; keyword research)";
const DUOI_EN = "a b c d e f g h i j k l m n o p q r s t u v w x y z how why what what if is can does best vs explained".split(" ");
const DUOI_VI = "a b c d e g h k l m n o p q r s t u v x y cách tại sao là gì có nên top bí ẩn sự thật vs".split(" ");

const HUONG_DAN = `Dùng: node tools/radar.mjs <lệnh> --kenh <kenh> [tùy chọn]

  goi-y      Thu gợi ý tự động YouTube: mỗi từ hạt giống ghép thêm a-z và từ nối. --sau a-z|noi|ca (mặc định ca)
  vuot-troi  Mỗi cụm: top video tháng này theo lượt xem, sub và tuổi kênh, hệ số vượt trội, % video mới gần 0 view (tràn).
             Cụm lấy từ đối số, --tep (mỗi dòng một cụm hoặc bảng có cột Cụm), không có thì lấy cụm đứng đầu của goi-y.
             --toi-da N  số cụm tối đa (mặc định 12)    --so N  số video top mỗi cụm (mặc định 20, tìm gấp đôi để đo tràn)
  som        Wikipedia tăng vọt (bài lấy theo hạt giống và --wiki), Google Trends hôm nay khớp hạt giống, Reddit đang lên (--reddit)
  khuon      Gom tiêu đề vượt trội trong radar.json gần nhất (hoặc --tep) thành khuôn, đếm khuôn lặp lại
  tuan       Chạy goi-y, vuot-troi, som, khuon; ghi kenh/nghien-cuu/radar/radar-<ngày>.md và .json; báo cái mới so với lần trước

  Chung: --hat "a, b"  --hl en --gl US  --json  --ghi (ghi file kết quả cho goi-y, vuot-troi, som, khuon)
  Chạy ở thư mục gốc dự án. Cần mạng; vuot-troi và tuan cần yt-dlp.`;

// ---------- Đối số ----------
const doiSo = process.argv.slice(2);
const lenh = doiSo[0];
if (!lenh || ["--help", "-h", "help"].includes(lenh)) { console.log(HUONG_DAN); process.exit(0); }
const coCo = (t) => { const i = doiSo.indexOf(t); if (i < 0) return false; doiSo.splice(i, 1); return true; };
function layCo(t) {
  const i = doiSo.indexOf(t);
  if (i < 0) return null;
  const g = doiSo[i + 1];
  if (g === undefined || g.startsWith("--")) dung(`Thiếu giá trị sau ${t}.`);
  doiSo.splice(i, 2);
  return g;
}
function dung(l) { console.error(l); process.exit(1); }
const coJson = coCo("--json");
const coGhi = coCo("--ghi");
const kenh = layCo("--kenh");
if (!kenh) dung("Thiếu --kenh <kenh>. Xem --help.");
const thuMucKenh = path.join("channels", kenh);
if (!fs.existsSync(thuMucKenh)) dung(`Không thấy ${thuMucKenh}. Chạy lệnh ở thư mục gốc dự án.`);
const thuMucRadar = path.join(thuMucKenh, "kenh", "nghien-cuu", "radar");
const tachDs = (s) => (s || "").split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);

const progress = fs.existsSync(path.join(thuMucKenh, "progress.md")) ? fs.readFileSync(path.join(thuMucKenh, "progress.md"), "utf8") : "";
const ngonNgu = (progress.match(/Ngôn ngữ kênh:\s*([a-z]{2})/i) || [])[1]?.toLowerCase() || "en";
const hl = layCo("--hl") || (ngonNgu === "vi" ? "vi" : ngonNgu);
const gl = layCo("--gl") || (hl === "vi" ? "VN" : "US");
const hatCo = layCo("--hat");
const tepHat = path.join(thuMucKenh, "kenh", "nghien-cuu", "hat-giong.txt");
const hatGiong = hatCo ? tachDs(hatCo)
  : fs.existsSync(tepHat) ? fs.readFileSync(tepHat, "utf8").split(/\r?\n/).map((x) => x.replace(/#.*/, "").trim()).filter(Boolean) : [];
const homNay = new Date();
const ngayTep = homNay.toISOString().slice(0, 10);

// ---------- Chữ, số ----------
const boDau = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D");
const chuan = (s) => boDau(String(s ?? "")).toLowerCase().trim();
const TU_DEM = new Set(("a an the of in on at to for and or is are was be with from by it its this that your you my i we how why what " +
  "va cua la cho voi mot nhung cac thi ma o tai trong khi de nay do co").split(" "));
const tuChinh = (s) => (chuan(s).match(/[\p{L}\p{N}]+/gu) || []).filter((t) => !TU_DEM.has(t));
const dinhSo = (n) => n == null ? "?" : n >= 1e6 ? (n / 1e6).toFixed(1).replace(".", ",") + " Tr" : n >= 1e3 ? Math.round(n / 1e3) + " N" : String(n);
const oBang = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ");
function trungVi(a) {
  const s = a.filter((x) => x != null && Number.isFinite(x)).sort((x, y) => x - y);
  if (!s.length) return null;
  const g = s.length >> 1;
  return s.length % 2 ? s[g] : (s[g - 1] + s[g]) / 2;
}
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
async function layVan(url, ua = UA_API, ms = 15000, ngonNguTrang = `${hl}-${gl},${hl};q=0.9`) {
  const r = await fetch(url, { headers: { "User-Agent": ua, "Accept-Language": ngonNguTrang }, signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}
// Chạy song song có giới hạn.
async function chayDan(ds, n, viec) {
  const ra = new Array(ds.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, ds.length) }, async () => { while (i < ds.length) { const j = i++; ra[j] = await viec(ds[j], j); } }));
  return ra;
}

// ---------- goi-y ----------
async function goiY(hat = hatGiong, sau = layCo("--sau") || "ca") {
  if (!hat.length) dung(`Chưa có từ hạt giống. Thêm --hat "cụm 1, cụm 2" hoặc tạo ${tepHat} (mỗi dòng một cụm, lấy từ kenh/01-niche.md).`);
  const duoi = hl === "vi" ? DUOI_VI : DUOI_EN;
  const chon = sau === "a-z" ? duoi.filter((d) => d.length === 1) : sau === "noi" ? duoi.filter((d) => d.length > 1) : duoi;
  const truyVan = hat.flatMap((h) => ["", ...chon].map((d) => ({ hat: h, q: d ? `${h} ${d}` : h })));
  const gop = new Map();
  let loi = 0;
  await chayDan(truyVan, 4, async ({ hat: h, q }) => {
    try {
      const van = await layVan(`https://suggestqueries-clients6.youtube.com/complete/search?client=youtube&ds=yt&hl=${hl}&gl=${gl}&q=${encodeURIComponent(q)}`);
      const m = van.match(/\((\[.*\])\)\s*$/s);
      const ds = m ? JSON.parse(m[1])[1].map((x) => x[0]) : [];
      ds.forEach((cum, viTri) => {
        const k = chuan(cum);
        const cu = gop.get(k) || { cum, lan: 0, hat: new Set(), viTri: 99 };
        cu.lan++; cu.hat.add(h); cu.viTri = Math.min(cu.viTri, viTri + 1);
        gop.set(k, cu);
      });
    } catch { loi++; }
    await ngu(120);
  });
  const ds = [...gop.values()].map((x) => ({ ...x, hat: [...x.hat], soChu: tuChinh(x.cum).length }))
    .sort((a, b) => b.lan - a.lan || a.viTri - b.viTri);
  return { truyVan: truyVan.length, loi, ds };
}

// ---------- Kênh: sub và tuổi ----------
const tepBoNho = path.join(thuMucRadar, "kenh-bo-nho.json");
const boNhoKenh = fs.existsSync(tepBoNho) ? JSON.parse(fs.readFileSync(tepBoNho, "utf8")) : {};
const docSoSub = (s) => {
  const m = String(s).replace(/,/g, "").match(/([\d.]+)\s*([KMB])?/i);
  if (!m) return null;
  return Math.round(parseFloat(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[(m[2] || "").toUpperCase()] || 1));
};
async function thongTinKenh(id) {
  if (!id) return null;
  const cu = boNhoKenh[id];
  // Bản ghi thiếu sub hoặc ngày vào là lần đọc hỏng: đọc lại, không giữ 7 ngày.
  if (cu && cu.sub != null && cu.ngayVao != null && Date.now() - cu.luc < 7 * 864e5) return cu;
  try {
    const van = await layVan(`https://www.youtube.com/channel/${id}/about?hl=en&gl=US`, UA_WEB, 15000, "en-US,en;q=0.9");
    // YouTube theo Accept-Language hơn hl=en trên URL: phải xin tiếng Anh ở cả hai, không thì ra "32,4 N người đăng ký".
    // Trang còn chứa số sub của kênh khác (kênh nổi bật, gợi ý): chỉ lấy ô của khung Giới thiệu, rồi phần đầu trang.
    const sub = (van.match(/"subscriberCountText":"([\d.,]+[KMB]?) subscribers?"/) || van.match(/"metadataParts":\[\{"text":\{"content":"([\d.,]+[KMB]?) subscribers?"/) || [])[1];
    const vao = (van.match(/"joinedDateText":\{"content":"Joined ([A-Z][a-z]{2} \d{1,2}, \d{4})"/) || [])[1];
    const soVideo = (van.match(/"videoCountText":"([\d.,]+[KMB]?) videos?"/) || [])[1];
    const tt = { sub: sub ? docSoSub(sub) : null, ngayVao: vao ? Date.parse(vao + " UTC") : null, soVideo: soVideo ? docSoSub(soVideo) : null, luc: Date.now() };
    if (tt.sub != null && tt.ngayVao != null) boNhoKenh[id] = tt; else delete boNhoKenh[id];
    return tt;
  } catch { return null; }
}

// ---------- vuot-troi ----------
function timYt(cum, sp, so) {
  if (!timYt.co) {
    const t = spawnSync("yt-dlp", ["--version"], { encoding: "utf8", shell: false });
    if (t.status !== 0) dung("Máy chưa có yt-dlp. Cài: winget install yt-dlp.yt-dlp (Windows) hoặc brew install yt-dlp (Mac).");
    timYt.co = true;
  }
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(cum)}&sp=${sp}&hl=${hl}&gl=${gl}`;
  const r = spawnSync("yt-dlp", ["--no-update", "--no-warnings", "--flat-playlist", "-J", "--playlist-end", String(so), url], { encoding: "utf8", timeout: 120000, maxBuffer: 64 << 20 });
  if (r.status !== 0) return { loi: (r.stderr || "").trim().split("\n").pop() || "yt-dlp lỗi", ds: [] };
  try {
    const j = JSON.parse(r.stdout);
    return { ds: (j.entries || []).filter((e) => e.id && e.view_count != null).map((e) => ({ id: e.id, tieuDe: e.title, xem: e.view_count, kenh: e.channel || e.uploader, kenhId: e.channel_id, thoiLuong: e.duration ?? null })) };
  } catch { return { loi: "không đọc được kết quả yt-dlp", ds: [] }; }
}
const SP_THANG = "EgIIBA%253D%253D";          // Tải lên trong tháng này, sắp theo mức liên quan.
const diem5 = (x, moc) => 1 + moc.filter((m) => x >= m).length;  // moc tăng dần, ra 1-5.

async function vuotTroi(dsCum, soVideo = SO_VIDEO) {
  const ket = [];
  for (const cum of dsCum) {
    // Một lần tìm "tháng này" (bộ lọc sắp theo lượt xem của YouTube trả về thất thường), tự sắp theo lượt xem.
    let moi = timYt(cum, SP_THANG, soVideo * 2);
    if (!moi.ds.length && !moi.loi) { await ngu(2000); moi = timYt(cum, SP_THANG, soVideo * 2); }  // YouTube đôi lúc trả trang rỗng.
    const top = { loi: moi.loi, ds: [...moi.ds].sort((x, y) => y.xem - x.xem).slice(0, soVideo) };
    const kenhIds = [...new Set(top.ds.map((v) => v.kenhId).filter(Boolean))];
    const tt = Object.fromEntries((await chayDan(kenhIds, 4, async (id) => [id, await thongTinKenh(id)])).filter(Boolean));
    for (const v of top.ds) {
      const k = tt[v.kenhId];
      v.sub = k?.sub ?? null;
      v.tuoiKenh = k?.ngayVao ? Math.floor((Date.now() - k.ngayVao) / 864e5) : null;
      v.heSo = v.sub ? +(v.xem / Math.max(v.sub, 100)).toFixed(1) : null;
      v.short = v.thoiLuong != null && v.thoiLuong <= SHORT_TOI_DA;
      v.vuotTroi = v.heSo == null ? null : v.heSo >= VUOT_TROI && ((v.sub ?? Infinity) < KENH_NHO || (v.tuoiKenh ?? Infinity) < KENH_MOI);
    }
    const tvXem = trungVi(top.ds.map((v) => v.xem));
    const top10 = top.ds.slice(0, 10);
    // Thiếu sub nhiều thì để trống, không coi là kênh nhỏ. Thiếu ít thì chỉ tính trên video đọc được sub.
    const thieu = (ds) => ds.filter((v) => v.sub == null).length;
    const du = (ds) => ds.length > 0 && thieu(ds) / ds.length <= THIEU_SUB;
    const coSub10 = top10.filter((v) => v.sub != null);
    const ptLon = du(top10) ? coSub10.filter((v) => v.sub >= KENH_LON).length / coSub10.length : null;
    // Dưới 10 video mới trong tháng thì không đo tràn: ít người làm, có thể là khoảng trống hoặc ít nhu cầu (6c xem tiếp).
    const ptTran = moi.ds.length >= 10 ? moi.ds.filter((v) => v.xem < XEM_IT).length / moi.ds.length : null;
    const soVT = du(top.ds) ? top.ds.filter((v) => v.vuotTroi).length : null;
    // Điểm gợi ý theo thang 1-5 của yt-03; Hợp kênh, Faceless, Tuổi thọ để người và trợ lý điền.
    const nhuCau = tvXem == null ? null : Math.min(5, diem5(tvXem, [1e4, 5e4, 2e5, 1e6]) + (soVT >= 2 ? 1 : 0));
    const canhTranh = ptLon == null || soVT == null ? null : Math.max(1, diem5(ptLon, [0.1, 0.3, 0.5, 0.7]) - (soVT ? 1 : 0));
    const tran = ptTran == null ? null : diem5(ptTran, [0.2, 0.4, 0.6, 0.8]);
    ket.push({ cum, tvXem, ptLon, ptTran, soVuotTroi: soVT, nhuCau, canhTranh, tran, soMoi: moi.ds.length, thieuSub: thieu(top.ds), top: top.ds, loi: [top.loi, moi.loi].filter(Boolean) });
    if (!coJson) process.stderr.write(`  ${cum}: ${top.ds.length} video, ${soVT ?? "?"} vượt trội ở kênh nhỏ${thieu(top.ds) ? `, thiếu sub ${thieu(top.ds)} video` : ""}\n`);
    await ngu(500);
  }
  fs.mkdirSync(thuMucRadar, { recursive: true });
  fs.writeFileSync(tepBoNho, JSON.stringify(boNhoKenh));
  return ket;
}

// ---------- som ----------
async function som(cumThem = []) {
  const ra = { wiki: [], trends: [], reddit: [], loi: [] };
  const proj = `${hl}.wikipedia`;
  // Bài Wikipedia: --wiki, kenh/nghien-cuu/wiki.txt, rồi tìm theo hạt giống và cụm đứng đầu.
  const tepWiki = path.join(thuMucKenh, "kenh", "nghien-cuu", "wiki.txt");
  const bai = new Set([...tachDs(layCo("--wiki")), ...(fs.existsSync(tepWiki) ? fs.readFileSync(tepWiki, "utf8").split(/\r?\n/).map((x) => x.trim()).filter(Boolean) : [])]);
  for (const q of [...hatGiong, ...cumThem].slice(0, 25)) {
    try {
      const j = JSON.parse(await layVan(`https://${proj}.org/w/api.php?action=opensearch&limit=1&namespace=0&format=json&search=${encodeURIComponent(q)}`));
      if (j[1]?.[0]) bai.add(j[1][0]);
    } catch (e) { ra.loi.push(`Wikipedia tìm "${q}": ${e.message}`); }
  }
  const den = new Date(Date.now() - 864e5), tu = new Date(Date.now() - 366 * 864e5);
  const d8 = (d) => d.toISOString().slice(0, 10).replace(/-/g, "");
  await chayDan([...bai], 4, async (b) => {
    try {
      const j = JSON.parse(await layVan(`https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${proj}/all-access/user/${encodeURIComponent(b.replace(/ /g, "_"))}/daily/${d8(tu)}/${d8(den)}`));
      const so = (j.items || []).map((x) => x.views);
      if (so.length < 30) return;
      const tb7 = so.slice(-7).reduce((a, x) => a + x, 0) / 7;
      const tv = trungVi(so);
      ra.wiki.push({ bai: b, tb7: Math.round(tb7), tv365: Math.round(tv), heSo: tv ? +(tb7 / tv).toFixed(1) : null, tang: tv ? tb7 / tv >= DINH_WIKI : false });
    } catch (e) { ra.loi.push(`Wikipedia "${b}": ${e.message}`); }
  });
  ra.wiki.sort((a, b) => (b.heSo ?? 0) - (a.heSo ?? 0));
  // Google Trends hôm nay theo vùng: giữ mục khớp từ hạt giống, kèm 10 mục đầu để người dùng tự xem.
  try {
    const van = await layVan(`https://trends.google.com/trending/rss?geo=${gl}`);
    // Chỉ khớp theo từ của hạt giống, từ 4 chữ cái trở lên, để "game", "as" không kéo theo tin không liên quan.
    const tuHat = new Set(hatGiong.flatMap(tuChinh).filter((t) => t.length >= 4 && !/^\d+$/.test(t)));
    for (const it of van.split("<item>").slice(1)) {
      const tieuDe = (it.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
      const luot = (it.match(/<ht:approx_traffic>([^<]*)</) || [])[1] || "";
      const tinTuc = [...it.matchAll(/<ht:news_item_title>([^<]*)</g)].map((m) => m[1]).slice(0, 2);
      const khop = tuChinh(tieuDe + " " + tinTuc.join(" ")).filter((t) => tuHat.has(t));
      ra.trends.push({ tieuDe, luot, khop, tinTuc });
    }
  } catch (e) { ra.loi.push(`Google Trends: ${e.message}`); }
  // Reddit: chỉ khi được chỉ định cộng đồng. Một số mạng chặn Reddit; lỗi thì bỏ qua.
  for (const sr of tachDs(layCo("--reddit"))) {
    try {
      const j = JSON.parse(await layVan(`https://www.reddit.com/r/${encodeURIComponent(sr)}/rising.json?limit=10`));
      for (const p of j.data?.children || []) ra.reddit.push({ sr, tieuDe: p.data.title, diem: p.data.score, binhLuan: p.data.num_comments });
    } catch (e) { ra.loi.push(`Reddit r/${sr}: ${e.message} (mạng có thể chặn Reddit, mở tay trong trình duyệt)`); }
  }
  return ra;
}

// ---------- khuon ----------
// Khuôn = cụm 2-5 chữ (số đổi thành N) lặp lại trong tiêu đề của ít nhất 2 kênh khác nhau, ví dụ
// "i survived N days", "what if the only", "movie explained in hindi". Bỏ cụm chỉ gồm từ đệm và cụm nằm gọn trong cụm dài hơn cùng số video.
const TU_RONG = new Set(("a an the of in on at to for and or is are was be with from by it this that i we my me you your he she they " +
  "his her their its as so but not no do does did has have had will can just").split(" "));
function khuon(dsVideo) {
  const video = [...new Map(dsVideo.map((v) => [v.id || v.tieuDe, v])).values()];
  const tach = (s) => (chuan(s).match(/[\p{L}\p{N}]+/gu) || []).map((w) => (/^\d/.test(w) ? "N" : w));
  const dem = new Map();
  for (const v of video) {
    const t = tach(v.tieuDe);
    const da = new Set();
    for (let n = 2; n <= 5; n++) for (let i = 0; i + n <= t.length; i++) {
      const g = t.slice(i, i + n);
      if (g.every((w) => TU_RONG.has(w) || w === "N") || TU_RONG.has(g[g.length - 1]) && n === 2) continue;
      const k = g.join(" ");
      if (da.has(k)) continue;
      da.add(k);
      const o = dem.get(k) || { mau: k, video: [], kenh: new Set() };
      o.video.push(v); o.kenh.add(v.kenhId || v.kenh);
      dem.set(k, o);
    }
  }
  let ds = [...dem.values()].filter((o) => o.kenh.size >= 2);
  // Bỏ cụm con khi cụm dài hơn chứa nó có cùng số video.
  ds = ds.filter((o) => !ds.some((d) => d !== o && d.mau.length > o.mau.length && ` ${d.mau} `.includes(` ${o.mau} `) && d.video.length >= o.video.length));
  return ds.map((o) => ({ mau: o.mau, so: o.video.length, kenh: o.kenh.size, xemTv: trungVi(o.video.map((v) => v.xem)),
    vd: o.video.sort((a, b) => b.xem - a.xem).slice(0, 3).map((v) => `${v.tieuDe} (${dinhSo(v.xem)})`) }))
    .sort((a, b) => b.kenh - a.kenh || b.so - a.so || b.mau.split(" ").length - a.mau.split(" ").length).slice(0, 15);
}

// ---------- In ----------
function inGoiY(g, toiDa = 60) {
  const o = [`## Gợi ý tự động YouTube (${hl}-${gl})`, `${g.ds.length} cụm từ ${g.truyVan} lượt hỏi${g.loi ? `, ${g.loi} lượt lỗi` : ""}. "Lần" là số truy vấn trả về cụm này, càng cao càng nhiều người gõ quanh nó.`, "",
    "| # | Cụm | Lần | Vị trí tốt nhất | Số chữ | Hạt giống |", "|---|---|---|---|---|---|"];
  g.ds.slice(0, toiDa).forEach((x, i) => o.push(`| ${i + 1} | ${oBang(x.cum)} | ${x.lan} | ${x.viTri} | ${x.soChu} | ${oBang(x.hat.join(", "))} |`));
  if (g.ds.length > toiDa) o.push("", `Còn ${g.ds.length - toiDa} cụm, xem bản .json.`);
  return o;
}
function canhBaoSub(ds) {
  const thieu = ds.filter((c) => c.thieuSub);
  if (!thieu.length) return [];
  const trong = thieu.filter((c) => c.ptLon == null || c.soVuotTroi == null);
  const o = ["", `**Cảnh báo: không đọc được số sub của ${thieu.reduce((a, c) => a + c.thieuSub, 0)}/${ds.reduce((a, c) => a + c.top.length, 0)} video** (${thieu.map((c) => `${oBang(c.cum)}: ${c.thieuSub}/${c.top.length}`).join("; ")}).`];
  if (trong.length) o.push(`Ô "?" là chưa biết, không phải 0. Đừng chấm Cạnh tranh các cụm này khi chưa xem sub bằng mắt; Nhu cầu của chúng có thể thấp hơn thật 1 điểm. Chạy lại sau; vẫn thiếu thì có thể YouTube đã đổi trang kênh, cần sửa thongTinKenh trong tools/radar.mjs.`);
  if (trong.length < thieu.length) o.push("Cụm vẫn có số là tính trên các video đọc được sub (kênh có thể ẩn số sub).");
  return o;
}
function inVuotTroi(ds) {
  const o = ["## Nhu cầu, cạnh tranh, độ tràn (video tải lên tháng này)", "",
    "Điểm gợi ý 1-5 theo thang yt-03, chỉ đo video tải lên trong tháng này: chủ đề lâu dài có thể bị chấm thấp, xem thêm Trends và 6c. Tràn = % video mới dưới 1.000 lượt xem (cao là đang bị làm tràn); dưới 10 video mới thì ghi \"ít video mới\". Kiểm lại bằng mắt trước khi chấm.", "",
    "| Cụm | Trung vị xem top | % kênh lớn top 10 | Vượt trội kênh nhỏ | Tràn | Nhu cầu | Cạnh tranh | Tràn (1-5) |", "|---|---|---|---|---|---|---|---|"];
  for (const c of ds) o.push(`| ${oBang(c.cum)} | ${dinhSo(c.tvXem)} | ${c.ptLon == null ? "?" : Math.round(c.ptLon * 100) + "%"} | ${c.soVuotTroi ?? "?"} | ${c.ptTran == null ? (c.soMoi ? "ít video mới" : "?") : Math.round(c.ptTran * 100) + "%"} (${c.soMoi}) | ${c.nhuCau ?? "?"} | ${c.canhTranh ?? "?"} | ${c.tran ?? "?"} |`);
  o.push(...canhBaoSub(ds));
  const vt = ds.flatMap((c) => c.top.filter((v) => v.vuotTroi).map((v) => ({ ...v, cum: c.cum }))).sort((a, b) => b.heSo - a.heSo);
  o.push("", `## Video vượt trội ở kênh nhỏ hoặc kênh mới (${vt.length})`, "",
    "| Video | Kênh | Sub | Tuổi kênh | Xem | Hệ số | Dài | Cụm |", "|---|---|---|---|---|---|---|---|");
  for (const v of vt.slice(0, 40)) o.push(`| [${oBang(v.tieuDe)}](https://youtu.be/${v.id}) | ${oBang(v.kenh)} | ${dinhSo(v.sub)} | ${v.tuoiKenh == null ? "?" : v.tuoiKenh + " ngày"} | ${dinhSo(v.xem)} | ${v.heSo}x | ${v.short ? "Short" : v.thoiLuong ? Math.round(v.thoiLuong / 60) + "'" : "?"} | ${oBang(v.cum)} |`);
  o.push("", "## Bảng chấm nháp (dán vào keywords-raw.md, điền Hợp kênh, Faceless, Tuổi thọ, Loại rồi chạy so-lieu.mjs tu-khoa)", "",
    "| Cụm | Loại | Nhu cầu | Cạnh tranh | Hợp kênh | Faceless | Tràn | Tuổi thọ | Ghi chú |", "|---|---|---|---|---|---|---|---|---|");
  for (const c of ds) o.push(`| ${oBang(c.cum)} |  | ${c.nhuCau ?? ""} | ${c.canhTranh ?? ""} |  |  | ${c.tran ?? ""} |  | radar ${ngayTep}: ${c.soVuotTroi ?? "?"} vượt trội, tràn ${c.ptTran == null ? "?" : Math.round(c.ptTran * 100) + "%"} |`);
  const loi = ds.flatMap((c) => c.loi.map((l) => `${c.cum}: ${l}`));
  if (loi.length) o.push("", "Lỗi: " + loi.join("; "));
  return o;
}
function inSom(s) {
  const o = ["## Tín hiệu sớm ngoài YouTube", "", `### Wikipedia (${hl}): trung bình 7 ngày so với trung vị 1 năm`, "",
    "| Bài | 7 ngày | Trung vị năm | Hệ số |", "|---|---|---|---|"];
  for (const w of s.wiki.slice(0, 20)) o.push(`| ${oBang(w.bai)}${w.tang ? " **tăng vọt**" : ""} | ${w.tb7} | ${w.tv365} | ${w.heSo ?? "?"}x |`);
  const khop = s.trends.filter((t) => t.khop.length);
  o.push("", `### Google Trends hôm nay (${gl}): ${khop.length} mục khớp hạt giống`);
  for (const t of khop) o.push(`- **${t.tieuDe}** (${t.luot}), khớp: ${t.khop.join(", ")}${t.tinTuc.length ? ` — ${t.tinTuc.join(" / ")}` : ""}`);
  o.push("", "10 mục đầu (để tự xem có góc nào hợp kênh): " + s.trends.slice(0, 10).map((t) => `${t.tieuDe} (${t.luot})`).join(", "));
  if (s.reddit.length) {
    o.push("", "### Reddit đang lên");
    for (const r of s.reddit.slice(0, 20)) o.push(`- r/${r.sr}: ${r.tieuDe} (${r.diem} điểm, ${r.binhLuan} bình luận)`);
  }
  if (s.loi.length) o.push("", "Lỗi: " + s.loi.slice(0, 8).join("; "));
  return o;
}
function inKhuon(k) {
  const o = ["## Khuôn tiêu đề đang lên (từ video vượt trội và top tháng này)", "",
    "Cụm chữ lặp lại trong tiêu đề của ít nhất 2 kênh, N là số. Khuôn chỉ là cấu trúc để học: mỗi video vẫn phải có cơ chế riêng và qua luật của kenh/so-khac-biet.md.", "",
    "| Khuôn | Video | Kênh | Trung vị xem | Ví dụ |", "|---|---|---|---|---|"];
  for (const g of k) o.push(`| ${oBang(g.mau)} | ${g.so} | ${g.kenh} | ${dinhSo(g.xemTv)} | ${oBang(g.vd.join(" / "))} |`);
  if (!k.length) o.push("| (chưa có cụm lặp lại ở 2 kênh) | | | | |");
  return o;
}
function ghiFile(ten, dong, json) {
  fs.mkdirSync(thuMucRadar, { recursive: true });
  const md = path.join(thuMucRadar, `${ten}-${ngayTep}.md`);
  fs.writeFileSync(md, [`# Radar ${kenh}: ${ten} (${ngayTep})`, "", ...dong, ""].join("\n"));
  if (json) fs.writeFileSync(path.join(thuMucRadar, `${ten}-${ngayTep}.json`), JSON.stringify(json, null, 1));
  return md;
}
function radarTruoc() {
  if (!fs.existsSync(thuMucRadar)) return null;
  const f = fs.readdirSync(thuMucRadar).filter((x) => /^radar-\d{4}-\d{2}-\d{2}\.json$/.test(x) && x !== `radar-${ngayTep}.json`).sort().pop();
  return f ? { ten: f, j: JSON.parse(fs.readFileSync(path.join(thuMucRadar, f), "utf8")) } : null;
}
function cumTuTep(tep) {
  if (!fs.existsSync(tep)) dung(`Không thấy ${tep}.`);
  const dong = fs.readFileSync(tep, "utf8").split(/\r?\n/);
  const bang = dong.filter((d) => d.trim().startsWith("|"));
  if (bang.length > 2) {
    const cot = bang[0].split("|").map((x) => chuan(x));
    const i = cot.findIndex((x) => /^(cum|cum tu|tu khoa|keyword|chu de)$/.test(x));
    if (i > 0) return bang.slice(1).map((d) => d.split("|")[i]?.trim()).filter((x) => x && !/^:?-+:?$/.test(x));
  }
  return dong.map((x) => x.trim()).filter((x) => x && !x.startsWith("#") && !x.startsWith("|"));
}

// ---------- Chạy ----------
const toiDa = Number(layCo("--toi-da") ?? 12);
const SO_VIDEO = Number(layCo("--so") ?? 20);   // top theo lượt xem; lấy gấp đôi số này để đo độ tràn
const tepVao = layCo("--tep");
async function chon(gy) {
  const tu = doiSo.slice(1).filter((d) => !d.startsWith("--"));
  if (tu.length) return tu;
  if (tepVao) return cumTuTep(tepVao).slice(0, toiDa);
  gy = gy || await goiY();
  // Cụm đứng đầu: nhiều lần xuất hiện, 3 chữ chính trở lên, mỗi hạt giống góp ít nhất một cụm.
  const tot = gy.ds.filter((x) => x.soChu >= 2);
  const ra = [];
  for (const h of hatGiong) { const x = tot.find((c) => c.hat.includes(h) && !ra.includes(c.cum)); if (x) ra.push(x.cum); }
  for (const x of tot) { if (ra.length >= toiDa) break; if (!ra.includes(x.cum)) ra.push(x.cum); }
  return ra.slice(0, toiDa);
}

let ra;
if (lenh === "goi-y") {
  const g = await goiY();
  ra = coJson ? g : inGoiY(g, 80);
  if (coGhi) console.error(`Đã ghi ${ghiFile("goi-y", inGoiY(g, 500), g)}`);
} else if (lenh === "vuot-troi") {
  const ds = await vuotTroi(await chon());
  ra = coJson ? ds : inVuotTroi(ds);
  if (coGhi) console.error(`Đã ghi ${ghiFile("vuot-troi", inVuotTroi(ds), ds)}`);
} else if (lenh === "som") {
  const s = await som(doiSo.slice(1).filter((d) => !d.startsWith("--")));
  ra = coJson ? s : inSom(s);
  if (coGhi) console.error(`Đã ghi ${ghiFile("som", inSom(s), s)}`);
} else if (lenh === "khuon") {
  let video;
  if (tepVao) { const j = JSON.parse(fs.readFileSync(tepVao, "utf8")); video = (j.vuotTroi || j).flatMap((c) => c.top || []); }
  else {
    const tr = fs.existsSync(thuMucRadar) ? fs.readdirSync(thuMucRadar).filter((x) => /^(radar|vuot-troi)-.*\.json$/.test(x)).sort().pop() : null;
    if (!tr) dung("Chưa có kết quả vuot-troi. Chạy vuot-troi --ghi hoặc tuan trước, hoặc đưa --tep <radar.json>.");
    const j = JSON.parse(fs.readFileSync(path.join(thuMucRadar, tr), "utf8"));
    video = (j.vuotTroi || j).flatMap((c) => c.top || []);
  }
  const chonV = video.filter((v) => v.vuotTroi).concat(video.filter((v) => !v.vuotTroi).sort((a, b) => b.xem - a.xem).slice(0, 40));
  const k = khuon(chonV);
  ra = coJson ? k : inKhuon(k);
  if (coGhi) console.error(`Đã ghi ${ghiFile("khuon", inKhuon(k), k)}`);
} else if (lenh === "tuan") {
  if (!coJson) process.stderr.write("Thu gợi ý tự động...\n");
  const gy = await goiY();
  const dsCum = await chon(gy);
  if (!coJson) process.stderr.write(`Dò ${dsCum.length} cụm trên YouTube (mỗi cụm vài giây)...\n`);
  const vt = await vuotTroi(dsCum);
  if (!coJson) process.stderr.write("Tín hiệu sớm...\n");
  const s = await som(dsCum.slice(0, 8));
  const tatCa = vt.flatMap((c) => c.top);
  const k = khuon(tatCa.filter((v) => v.vuotTroi).concat([...tatCa].sort((a, b) => b.xem - a.xem).slice(0, 40)));
  const truoc = radarTruoc();
  const moi = { goiY: [], video: [], wiki: [] };
  if (truoc) {
    const cumCu = new Set((truoc.j.goiY?.ds || []).map((x) => chuan(x.cum)));
    const idCu = new Set((truoc.j.vuotTroi || []).flatMap((c) => c.top.map((v) => v.id)));
    const wikiCu = new Set((truoc.j.som?.wiki || []).filter((w) => w.tang).map((w) => w.bai));
    moi.goiY = gy.ds.filter((x) => !cumCu.has(chuan(x.cum))).slice(0, 25).map((x) => x.cum);
    moi.video = tatCa.filter((v) => v.vuotTroi && !idCu.has(v.id));
    moi.wiki = s.wiki.filter((w) => w.tang && !wikiCu.has(w.bai)).map((w) => w.bai);
  }
  const json = { ngay: ngayTep, kenh, hl, gl, hatGiong, goiY: gy, vuotTroi: vt, som: s, khuon: k, moi, truoc: truoc?.ten || null };
  const tomTat = [`Hạt giống: ${hatGiong.join(", ")} | ${hl}-${gl}`, "",
    "## Mới so với lần trước" + (truoc ? ` (${truoc.ten.replace(/^radar-|\.json$/g, "")})` : ""), "",
    ...(truoc ? [
      `- Cụm gợi ý mới (${moi.goiY.length}): ${moi.goiY.join(", ") || "không có"}`,
      `- Video vượt trội mới ở kênh nhỏ (${moi.video.length}): ${moi.video.slice(0, 8).map((v) => `${v.tieuDe} (${dinhSo(v.xem)}, ${v.heSo}x)`).join("; ") || (vt.some((c) => c.soVuotTroi == null) ? "không rõ, thiếu số sub" : "không có")}`,
      `- Bài Wikipedia mới tăng vọt: ${moi.wiki.join(", ") || "không có"}`,
    ] : ["- Lần radar đầu tiên của kênh, tuần sau mới so được."]), ""];
  const dong = [...tomTat, ...inVuotTroi(vt), "", ...inKhuon(k), "", ...inSom(s), "", ...inGoiY(gy, 150)];
  const md = ghiFile("radar", dong, json);
  const bangVT = inVuotTroi(vt);
  ra = coJson ? json : [...tomTat, ...bangVT.slice(0, bangVT.findIndex((d) => d.startsWith("## Video vượt trội")) + 1), "", `Đầy đủ (video vượt trội, khuôn, tín hiệu sớm, gợi ý): ${md}`];
} else dung(`Không có lệnh "${lenh}". Xem --help.`);

console.log(coJson ? JSON.stringify(ra, null, 1) : ra.join("\n"));
