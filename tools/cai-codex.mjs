#!/usr/bin/env node
// Nối Cổng YTM vào Codex (CLI, app Codex, tiện ích Codex trong VS Code/Cursor).
// Ghi mục [mcp_servers.ytm] vào ~/.codex/config.toml (hoặc $CODEX_HOME/config.toml) bằng đường dẫn tuyệt đối,
// vì Codex dùng chung một tệp cấu hình cho mọi thư mục và không chạy máy chủ MCP từ thư mục bộ skill.
// Chạy tại thư mục gốc bộ skill:
//   node tools/cai-codex.mjs          cài hoặc sửa lại
//   node tools/cai-codex.mjs --xem    chỉ in đoạn cấu hình, không ghi
//   node tools/cai-codex.mjs --go     gỡ mục ytm khỏi cấu hình Codex
// Sau đó đóng hẳn Codex và mở lại.
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";

const co = (x) => process.argv.includes(x);
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONG = path.join(GOC, "tools", "ytm-cong.mjs");
if (!fs.existsSync(CONG)) {
  console.error(`Không thấy ${CONG}. Chạy lệnh này trong thư mục bộ skill YouTube Machine.`);
  process.exit(1);
}
const THU_MUC_CODEX = process.env.CODEX_HOME || path.join(os.homedir(), ".codex");
const TEP = path.join(THU_MUC_CODEX, "config.toml");

// Chuỗi TOML dạng literal ('...') giữ nguyên dấu \ của Windows. Đường dẫn có ' thì dùng chuỗi thường có thoát.
const toml = (s) => (s.includes("'") ? JSON.stringify(s) : `'${s}'`);

const KHOI = [
  "# Cổng YTM của YouTube Machine (tạo bởi tools/cai-codex.mjs)",
  "[mcp_servers.ytm]",
  `command = ${toml(process.execPath)}`,
  `args = [${toml(CONG)}]`,
  "startup_timeout_sec = 30",
  "# ytm_dang_nhap chờ người dùng chọn Gmail trong trình duyệt, nên cần lâu hơn 60 giây mặc định.",
  "tool_timeout_sec = 300",
  "",
  "[mcp_servers.ytm.env]",
  'YTM_CHO_DANG_NHAP_GIAY = "150"',
  "",
].join("\n");

// Bỏ mọi bảng [mcp_servers.ytm] và [mcp_servers.ytm.*] cùng dòng chú thích do lệnh này ghi.
function boMucCu(van) {
  const ra = [];
  let trongYtm = false;
  for (const dong of van.split(/\r?\n/)) {
    const bang = dong.match(/^\s*\[\[?\s*([^\]]+?)\s*\]\]?\s*(#.*)?$/);
    if (bang) trongYtm = /^mcp_servers\.(ytm|"ytm")(\.|$)/.test(bang[1]);
    if (trongYtm) continue;
    if (/^# Cổng YTM của YouTube Machine/.test(dong)) continue;
    ra.push(dong);
  }
  return ra.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
}

if (co("--xem")) {
  console.log(`Tệp cấu hình Codex: ${TEP}\n\n${KHOI}`);
  process.exit(0);
}

const cu = fs.existsSync(TEP) ? fs.readFileSync(TEP, "utf8") : "";
const sach = boMucCu(cu);

if (co("--go")) {
  if (sach === cu.trimEnd()) {
    console.log("Cấu hình Codex không có mục ytm.");
    process.exit(0);
  }
  fs.copyFileSync(TEP, `${TEP}.bak`);
  fs.writeFileSync(TEP, sach + "\n");
  console.log(`Đã gỡ mục ytm khỏi ${TEP} (bản cũ: config.toml.bak). Đóng và mở lại Codex.`);
  process.exit(0);
}

fs.mkdirSync(THU_MUC_CODEX, { recursive: true });
if (cu) fs.copyFileSync(TEP, `${TEP}.bak`);
fs.writeFileSync(TEP, (sach ? sach + "\n\n" : "") + KHOI);
console.log(
  [
    `Đã nối Cổng YTM vào Codex: ${TEP}${cu ? " (bản cũ: config.toml.bak)" : ""}.`,
    `Node: ${process.execPath}`,
    `Bộ skill: ${GOC}`,
    "",
    "Bước tiếp:",
    "1. Đóng hẳn Codex rồi mở lại, mở thư mục bộ skill này.",
    '2. Nói "bắt đầu". Codex gọi ytm_trang_thai rồi ytm_dang_nhap, trình duyệt mở trang chọn Gmail.',
    "3. Codex không mở được trình duyệt hoặc báo quá giờ thì chạy ở PowerShell tại thư mục này:",
    "   node tools/ytm-cong.mjs --dang-nhap",
    "",
    "Dời thư mục bộ skill sang chỗ khác thì chạy lại lệnh này.",
  ].join("\n"),
);
