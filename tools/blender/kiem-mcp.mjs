#!/usr/bin/env node
// Kiểm tra và nối Cổng MCP Blender (mcp-for-blender, https://github.com/ahujasid/mcp-for-blender).
// Trợ lý điều khiển Blender trực tiếp qua máy chủ MCP "uvx mcp-for-blender" + addon blender_mcp.py.
// Lệnh chỉ ĐỌC, không cài gì, trừ khi thêm cờ ghi cấu hình Codex.
//   node tools/blender/kiem-mcp.mjs             kiểm tra máy và in lệnh nối cho Claude Code + Codex
//   node tools/blender/kiem-mcp.mjs --xem       chỉ in đoạn cấu hình Codex, không kiểm tra máy
//   node tools/blender/kiem-mcp.mjs --codex     kiểm tra máy rồi ghi mục blender vào ~/.codex/config.toml
//   node tools/blender/kiem-mcp.mjs --go-codex  gỡ mục blender khỏi cấu hình Codex
// Sau khi nối phải đóng hẳn trợ lý và mở lại, và bật server MCP trong Blender.
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import { execFileSync } from "child_process";

const co = (x) => process.argv.includes(x);
const nen = process.platform;

const chay = (lenh, ...thamSo) => {
  try {
    return execFileSync(lenh, thamSo, { encoding: "utf8", timeout: 20000, stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
};
const tim = (lenh) => chay(nen === "win32" ? "where" : "which", lenh).split(/\r?\n/)[0] || null;
const coFile = (p) => (p ? fs.existsSync(p) : false);
const dauTien = (...ds) => ds.filter(Boolean).find(coFile) || null;

function timBlender() {
  const pf = process.env.ProgramFiles || "C:\\Program Files";
  let cacBan = [];
  try {
    cacBan = fs.readdirSync(path.join(pf, "Blender Foundation")).sort().reverse()
      .map((d) => path.join(pf, "Blender Foundation", d, "blender.exe"));
  } catch {}
  return dauTien(process.env.BLENDER, tim("blender"), "D:\\Blender\\blender.exe", ...cacBan,
    "/Applications/Blender.app/Contents/MacOS/Blender", "/usr/bin/blender", "/snap/bin/blender");
}

function timUvx() {
  const local = path.join(os.homedir(), ".local", "bin", nen === "win32" ? "uvx.exe" : "uvx");
  return dauTien(tim("uvx"), local);
}

function timUv() {
  const local = path.join(os.homedir(), ".local", "bin", nen === "win32" ? "uv.exe" : "uv");
  return dauTien(tim("uv"), local);
}

function timAddon() {
  const goc = nen === "win32"
    ? path.join(process.env.APPDATA || "", "Blender Foundation", "Blender")
    : nen === "darwin"
      ? path.join(os.homedir(), "Library", "Application Support", "Blender")
      : path.join(os.homedir(), ".config", "blender");
  try {
    for (const ban of fs.readdirSync(goc)) {
      const p = path.join(goc, ban, "scripts", "addons", "blender_mcp.py");
      if (fs.existsSync(p)) return p;
    }
  } catch {}
  return null;
}

const blender = timBlender();
const banBlender = blender ? chay(blender, "--version").split(/\r?\n/)[0] : "";
const uv = timUv();
const uvx = timUvx();
const addon = timAddon();

const THU_MUC_CODEX = process.env.CODEX_HOME || path.join(os.homedir(), ".codex");
const TEP = path.join(THU_MUC_CODEX, "config.toml");

// Chuỗi TOML dạng literal ('...') giữ nguyên dấu \ của Windows.
const toml = (s) => (s.includes("'") ? JSON.stringify(s) : `'${s}'`);

// command/args cho Codex. Ưu tiên đường dẫn đầy đủ của uvx (trợ lý mở từ GUI không kế thừa PATH).
// Không thấy uvx: Windows bọc cmd /c uvx; máy khác dùng "uvx" và nhờ người dùng cài uv trước.
const lenhCommand = uvx ? toml(uvx) : (nen === "win32" ? "cmd" : "uvx");
const lenhArgs = uvx ? "[ 'mcp-for-blender' ]" : (nen === "win32" ? "['/c', 'uvx', 'mcp-for-blender']" : "['mcp-for-blender']");

const KHOI = [
  "# Cổng MCP Blender của YouTube Machine (tạo bởi tools/blender/kiem-mcp.mjs)",
  "[mcp_servers.blender]",
  `command = ${lenhCommand}`,
  `args = ${lenhArgs}`,
  "# Muốn tắt hẳn telemetry của mcp-for-blender: thêm [mcp_servers.blender.env] DISABLE_TELEMETRY = \"true\"",
  "",
].join("\n");

// Bỏ mọi bảng [mcp_servers.blender] và [mcp_servers.blender.*] cùng dòng chú thích do lệnh này ghi.
function boMucCu(van) {
  const ra = [];
  let trong = false;
  for (const dong of van.split(/\r?\n/)) {
    const bang = dong.match(/^\s*\[\[?\s*([^\]]+?)\s*\]\]?\s*(#.*)?$/);
    if (bang) trong = /^mcp_servers\.(blender|"blender")(\.|$)/.test(bang[1]);
    if (trong) continue;
    if (/^# Cổng MCP Blender của YouTube Machine/.test(dong)) continue;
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

if (co("--go-codex")) {
  if (sach === cu.trimEnd()) {
    console.log("Cấu hình Codex không có mục blender.");
    process.exit(0);
  }
  fs.copyFileSync(TEP, `${TEP}.bak`);
  fs.writeFileSync(TEP, sach + "\n");
  console.log(`Đã gỡ mục blender khỏi ${TEP} (bản cũ: config.toml.bak). Đóng và mở lại Codex.`);
  process.exit(0);
}

if (co("--codex")) {
  fs.mkdirSync(THU_MUC_CODEX, { recursive: true });
  if (cu) fs.copyFileSync(TEP, `${TEP}.bak`);
  fs.writeFileSync(TEP, (sach ? sach + "\n\n" : "") + KHOI);
  console.log(`Đã ghi mục blender vào ${TEP}${cu ? " (bản cũ: config.toml.bak)" : ""}.\n`);
}

// ---- Báo cáo (đọc, không sửa máy) ----
console.log("Cổng MCP Blender (mcp-for-blender)");
console.log("==================================");
console.log(`Blender : ${blender ? (banBlender ? `${banBlender} tại ${blender}` : `đã thấy tại ${blender}`) : "chưa có"}`);
console.log(`uv      : ${uv ?? "chưa có"}`);
console.log(`uvx     : ${uvx ?? "chưa thấy trong PATH"}`);
console.log(`Addon   : ${addon ? `đã có (${addon})` : "chưa có"}`);
console.log("");

const viec = [];
if (!uv && !uvx) viec.push(`Cài uv (một lần): ${nen === "win32" ? "winget install --id=astral-sh.uv -e" : "theo https://docs.astral.sh/uv/getting-started/installation/"}, rồi mở terminal mới.`);
else if (!uvx) viec.push("uv đã có nhưng uvx chưa vào PATH: mở terminal mới hoặc đăng nhập lại; nếu vẫn lỗi, dùng đường dẫn đầy đủ của uvx trong lệnh nối.");
if (!blender) viec.push("Chưa có Blender: tải bản chính thức tại https://www.blender.org/download/ (bộ skill cần Blender 5.x cho đường dựng tự động).");
if (!addon) viec.push('Cài addon: chạy "uvx mcp-for-blender install-addon" rồi trong Blender bật Edit > Preferences > Add-ons > "Interface: MCP for Blender".');
if (viec.length) {
  console.log("Cần làm trước khi nối:");
  viec.forEach((d, i) => console.log(`  ${i + 1}. ${d}`));
  console.log("");
}

const lenhClaude = uvx
  ? `claude mcp add blender -- "${uvx}" mcp-for-blender`
  : "claude mcp add blender -- uvx mcp-for-blender";
console.log("Nối Claude Code (mở lại Claude sau khi nối):");
console.log(`  ${lenhClaude}`);
console.log("");
console.log("Nối Codex (ghi vào cấu hình, rồi đóng và mở lại Codex):");
console.log(`  node tools/blender/kiem-mcp.mjs --codex`);
console.log("  (hoặc: codex mcp add blender -- uvx mcp-for-blender)");
console.log("");
console.log("Sau khi nối: mở Blender, bấm N trong khung nhìn 3D, vào tab \"MCP for Blender\", bấm \"Start MCP Server\"/\"Connect to Claude\". Rồi mở phiên mới ở trợ lý.");
console.log("Chỉ chạy MỘT máy chủ MCP cho Blender (đừng nối cả Claude Code lẫn Cursor/Claude Desktop cùng lúc).");
