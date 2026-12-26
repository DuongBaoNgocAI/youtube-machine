# YouTube Machine

<img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/bia-3d.jpg" alt="Khung hình từ các phim 3D dựng bằng YouTube Machine" width="100%">

**Quy trình xây kênh YouTube từ số 0 đến video đăng được, chạy bằng trợ lý AI trên máy bạn.**

Phiên bản 1.9.0 · Phát hành bởi AI CỘNG VN · [English](README.en.md)

YouTube Machine là bộ 29 skill cho trợ lý AI chạy trên máy, dùng tốt nhất với Claude Code. Bộ skill dẫn bạn đi qua từng bước, từ lúc chọn chủ đề kênh tới khi đăng video và học từ số liệu thật. Ở mỗi bước, trợ lý hỏi bạn vài câu trước khi làm, nên kênh mang dấu ấn riêng của bạn. Mọi kết quả được lưu trong thư mục hồ sơ kênh, nên bạn làm tiếp lúc nào cũng được.

> Nội dung skill nằm trên máy chủ và được phát qua **Cổng YTM**. Repo này chỉ có phần khung, công cụ và mẫu. Muốn dùng, bạn đăng nhập bằng Gmail đã đăng ký AIcong.vn. Gmail mới được dùng thử 3 ngày trên 1 máy. Xem các gói tại [tool.aicong.vn/youtube-machine](https://tool.aicong.vn/youtube-machine/).

**Xem nhanh:** [Video mẫu](#video-mẫu) · [Tính năng](#tính-năng) · [Có gì mới](#có-gì-mới) · [Cài đặt](#cài-đặt) · [Cách dùng](#cách-dùng)

---

## Video mẫu

Ảnh dưới đây là khung hình cắt thẳng từ các video tác giả dựng bằng quy trình này trong tháng 11 và 12/2026.

### Phim 3D một cú máy

8 phim khoa học, hình dựng hoàn toàn bằng code (Three.js). Máy quay đi một mạch từ đầu tới cuối, không thấy chỗ cắt ghép. Hình không dùng clip AI nên không tốn tín dụng tạo video.

> **Mới trong bản 1.7.0.** Bước `yt-07p-phim-3d` làm loại phim này: nói "làm phim 3D" hoặc "bên trong X" là bắt đầu được. Bước này đang là bản thử, chỉ có khung ngang 16:9 và hợp phim khoảng 1 phút. Bộ skill kèm mã của 5 phim để trợ lý học cách làm: hố đen, Mariana, cơn bão, đồng hồ và lòng đất.

#### Từ thiên hà tới quark

56 giây. Bắt đầu ở Dải Ngân Hà, chui qua mống mắt, mạch máu, tế bào, ADN rồi dừng bên trong một proton.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-thien-ha-hong-cau.jpg" alt="Trôi giữa dòng hồng cầu" width="100%"><br><sub>Trôi giữa dòng hồng cầu</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-thien-ha-nhan-te-bao.jpg" alt="Nhân tế bào" width="100%"><br><sub>Nhân tế bào</sub></td>
</tr>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-thien-ha-adn.jpg" alt="Chuỗi ADN" width="100%"><br><sub>Chuỗi ADN</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-thien-ha-proton.jpg" alt="Ba quark bên trong proton" width="100%"><br><sub>Ba quark bên trong proton</sub></td>
</tr>
</table>

#### Rơi vào hố đen

55 giây. Ánh sáng bị bẻ cong quanh hố đen, máy quay lướt trên đĩa khí rồi qua chân trời sự kiện.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-ho-den-luot-dia-khi.jpg" alt="Lướt trên đĩa khí" width="100%"><br><sub>Lướt trên đĩa khí</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-ho-den-chan-troi.jpg" alt="Sát chân trời sự kiện" width="100%"><br><sub>Sát chân trời sự kiện</sub></td>
</tr>
</table>

#### Lặn xuống đáy Mariana

64 giây. Đi theo tàu lặn từ mặt biển xuống gần 11 km, có thước độ sâu và áp suất chạy theo.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-mariana-sua.jpg" alt="Sứa phát sáng ở vùng chạng vạng" width="100%"><br><sub>Sứa phát sáng ở vùng chạng vạng</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-mariana-ca-can-cau.jpg" alt="Cá cần câu ở 3.000 m" width="100%"><br><sub>Cá cần câu ở 3.000 m</sub></td>
</tr>
</table>

#### Bên trong cơn bão

58 giây. Từ quỹ đạo lao xuống, xuyên thành mắt bão rồi bay trong vùng lặng gió.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-bao-mat-bao.jpg" alt="Mắt bão nhìn từ trên cao" width="100%"><br><sub>Mắt bão nhìn từ trên cao</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-bao-may-bay.jpg" alt="Máy bay trong mắt bão" width="100%"><br><sub>Máy bay trong mắt bão</sub></td>
</tr>
</table>

#### Đồng hồ cơ tháo rời

62 giây. Cỗ máy bung ra từng lớp, máy quay luồn giữa các bánh răng, rồi mọi thứ tự ráp lại.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-dong-ho-bung-lop.jpg" alt="Bung ra từng lớp" width="100%"><br><sub>Bung ra từng lớp</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-dong-ho-banh-rang.jpg" alt="Hệ bánh răng" width="100%"><br><sub>Hệ bánh răng</sub></td>
</tr>
</table>

#### Bên trong con chip

67 giây. Từ chiếc điện thoại thu nhỏ dần tới một bóng bán dẫn và từng nguyên tử silic.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-chip-mat-chip.jpg" alt="Mặt chip, chia khu chức năng" width="100%"><br><sub>Mặt chip, chia khu chức năng</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-chip-bong-ban-dan.jpg" alt="Một bóng bán dẫn" width="100%"><br><sub>Một bóng bán dẫn</sub></td>
</tr>
</table>

#### Đi xuyên lòng đất

59 giây. Qua vỏ, lớp phủ, lõi ngoài tới lõi trong, rồi nhìn lại từ trường bao quanh Trái Đất.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-long-dat-bon-lop.jpg" alt="Bốn lớp chính" width="100%"><br><sub>Bốn lớp chính</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-long-dat-tu-truong.jpg" alt="Từ trường che chắn" width="100%"><br><sub>Từ trường che chắn</sub></td>
</tr>
</table>

#### Đi theo một dòng nước

2 phút 34, đang ở bản nháp. Bám theo nước từ một căn hộ tầng 12 xuống đường hầm sâu dưới thành phố.

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-dong-nuoc-ong-dung.jpg" alt="Nước rơi trong ống đứng" width="100%"><br><sub>Nước rơi trong ống đứng</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-dong-nuoc-duong-ham.jpg" alt="Hai xe tải vẽ đúng tỉ lệ để so độ lớn" width="100%"><br><sub>Hai xe tải vẽ đúng tỉ lệ để so độ lớn</sub></td>
</tr>
</table>

### Video 3D có nhân vật: bước 7k

`yt-07k-khoi-vuong` tự dựng video 3D bằng WebGL từ kịch bản và giọng đọc, chạy trên máy bạn, không tốn tín dụng hình.

**6 phong cách diễn xuất**, khung ngang hoặc dọc. Nhân vật có tư thế, đổi nét mặt và mấp máy miệng theo giọng.

<img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/7k-6-phong-cach-dien-xuat.jpg" alt="6 phong cách diễn xuất của bước 7k" width="100%">

**10 phong cách khối**, khung dọc cho Shorts.

<img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/7k-10-phong-cach-khoi.jpg" alt="10 phong cách khối của bước 7k" width="100%">

### Các kiểu khác

<table>
<tr>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/3d-tien-quang-truong.jpg" alt="Video dài 7 phút: cảnh 3D để thấy độ lớn của con số, xen phim tư liệu và nhân vật 2D" width="100%"><br><sub>Video dài 7 phút: cảnh 3D để thấy độ lớn của con số, xen phim tư liệu và nhân vật 2D</sub></td>
<td width="50%"><img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/2d-hoat-hinh-code.jpg" alt="Truyện sinh tồn dài 26 phút, hoạt hình 2D" width="100%"><br><sub>Truyện sinh tồn dài 26 phút, hoạt hình 2D</sub></td>
</tr>
</table>

<img src="https://raw.githubusercontent.com/DuongBaoNgocAI/youtube-machine/main/anh/2d-than-thoai.jpg" alt="Kể chuyện thần thoại cổ" width="100%">
<sub>Kể chuyện thần thoại cổ</sub>

---

## Có gì mới

Các thay đổi chính từ bản 1.3.0 tới 1.9.0. Đầy đủ ở [CHANGELOG.md](CHANGELOG.md).

- **Phim hoạt hình 3D nhiều nhân vật (1.9.0).** Skill `yt-07h-hoat-hinh-3d` dựng truyện có vai, có thoại bằng code Three.js, mỗi vai một giọng AI, có khẩu hình. Không tốn tín dụng hình, giọng tính tín dụng riêng.
- **Mô hình 3D chi tiết bằng Sculta (1.8.0).** `tools/phim-3d/mo-hinh.mjs` dựng công trình, dụng cụ, xe, máy bằng code, kiểm lưới rồi đưa vào phim 3D. Tùy chọn, Sculta tải riêng khi bạn đồng ý.
- **Phim 3D một cú máy (1.7.0).** Skill `yt-07p-phim-3d` viết phim khoa học 3D bằng code Three.js, có tiếng, có lệnh soát chỗ nối và khung lỗi. Không tốn tín dụng hình.
- **Radar từ khóa.** Ghi vài từ của ngách, `tools/radar.mjs` thu vài trăm cụm từ gợi ý YouTube, đo lượt xem trong tháng và tìm video vượt trội ở kênh nhỏ.
- **Nhận số từ YouTube Studio.** Gửi file zip xuất từ Studio, `tools/nhap-studio.mjs` khớp từng video và chỉ ra chỗ đang nghẽn: chưa được hiển thị, ít người bấm hay người xem bỏ sớm.
- **Thời lượng theo sức kênh.** Kênh mới làm video ngắn hơn, chỉ làm dài hơn khi số liệu cho thấy người xem ở lại.
- **Dọn ổ đĩa.** Nói "dọn ổ đĩa", `tools/don-dep.mjs` chia file nặng thành ba mức. Có thể hoàn tác khi file còn trong thùng rác.
- **Dùng được với Codex** và **điều khiển Blender qua MCP** để dựng cảnh 3D (tùy chọn).

## Tính năng

### Xây kênh, làm một lần

| Bước | Việc | Skill |
|---|---|---|
| 0 | Dò cấu hình máy, đề xuất dựng bằng Blender hay CapCut | `youtube-machine` |
| 1 | Chọn ngách và khán giả, chấm điểm từng phương án | `yt-01-niche` |
| 2 | Nghiên cứu 5–10 kênh đối thủ, tìm công thức đang hiệu quả và chỗ còn trống | `yt-02-competitor-research` |
| 3 | Radar từ khóa: gợi ý YouTube, video vượt trội ở kênh nhỏ, Google Trends, radar tuần | `yt-03-keyword-research` |
| 4 | Bộ thương hiệu: tên kênh, handle, mô tả SEO, tag, giọng điệu, bảng màu | `yt-04-brand` |
| 4b | Phong cách hình ảnh cố định, khóa phong cách, quy tắc nhân vật, ảnh thử | `yt-04b-visual-style` |
| 5 | Checklist tạo và cài đặt kênh, kèm nội dung để dán sẵn | `yt-05-channel-setup` |
| 6 | 30 ý tưởng video đầu và lịch đăng 8–12 tuần | `yt-06-content-plan` |
| 6b | Rà chính sách, bản quyền nhạc và hình, khai báo nội dung AI | `yt-06b-policy-check` |

### Làm từng video, lặp lại

| Bước | Việc | Skill |
|---|---|---|
| 6c | Kiểm tra nhu cầu, chốt tiêu đề và thumbnail trước khi viết | `yt-06c-demand-check` |
| 7 | Kịch bản giữ chân người xem và file lời đọc liền mạch | `yt-07-script` |
| 7b | Giọng đọc AI (ElevenLabs), phụ đề SRT đã sửa chữ, mốc chương | `yt-07b-voice-srt` |
| 7c | Mỗi dòng SRT là một cảnh, có prompt hình và nhân vật đồng nhất | `yt-07c-shotlist` |
| 7d | Kế hoạch dựng giữ chân: nhịp, cú lật, nhạc theo chặng | `yt-07d-edit-plan` |
| 7e | Dựng video thật bằng Blender (tự động) hoặc CapCut (làm tay) | `yt-07e-render` |
| 7m | Motion graphics: chữ động, bản đồ, dòng thời gian, đếm số, sơ đồ | `yt-07m-motion` |
| Quay | Kế hoạch quay, chữ nhắc, cảnh phụ cho video quay thật | `yt-07q-quay` |
| Cắt | Cắt theo lời: bỏ câu hỏng, khoảng lặng, từ đệm | `yt-07f-cat-theo-chu` |
| Soát | Soát kỹ thuật và đối chiếu lời hứa của video trước khi đăng | `yt-07x-soat` |
| Shorts | Chọn đoạn đứng độc lập, cắt dọc, thêm phụ đề | `yt-07r-shorts` |
| 7k | Video 3D tự dựng bằng WebGL: 10 phong cách khối (dọc) và 6 phong cách diễn xuất (ngang hoặc dọc), không tốn tín dụng hình | `yt-07k-khoi-vuong` |
| 7p | Phim khoa học 3D một cú máy liền bằng Three.js, khung ngang, không tốn tín dụng hình (bản thử) | `yt-07p-phim-3d` |
| 7h | Phim hoạt hình 3D nhiều nhân vật có thoại, mỗi vai một giọng, khung ngang, không tốn tín dụng hình (bản thử) | `yt-07h-hoat-hinh-3d` |
| Thumbnail | Ghép chữ đúng dấu tiếng Việt, so ở cỡ nhỏ | `yt-08t-thumbnail` |
| 8 | Gói SEO: 5 tiêu đề, mô tả, chương, tag, checklist đăng | `yt-08-seo-publish` |
| 9 | 48 giờ đầu sau khi đăng, xử lý khi video ít lượt xem | `yt-09-post-publish` |
| 10 | Nhận file số từ YouTube Studio, chỉ ra chỗ nghẽn và đổi cách làm cho video sau | `yt-10-learning` |

### Skill hỗ trợ

| Skill | Việc |
|---|---|
| `yt-00-folders` | Tạo, kiểm tra thư mục kênh và video; dọn ổ đĩa, báo dung lượng |
| `yt-osint` | Tra nguồn mở, kiểm chứng tuyên bố, tìm tư liệu gốc cho video |
| `yt-mo-xe-dung` | Mổ xẻ cách đối thủ dựng: nhịp cắt, chữ trên hình, tiếng động. Chỉ cần đưa link |

### Điểm khác biệt

- **Hỏi trước khi làm.** Mỗi bước mở đầu bằng 2–5 câu hỏi có ảnh hưởng tới kết quả, kèm đề xuất. Câu nào trợ lý đã biết câu trả lời thì bỏ qua.
- **Kiểm tra nhu cầu trước khi bỏ công.** Chưa viết kịch bản khi chưa có tiêu đề và thumbnail đáng bấm, và chưa có bằng chứng rằng có người xem chủ đề đó.
- **Không lặp khuôn.** Có 16 công thức định dạng (lời trước, cảnh trước, quay trước, màn hình, nhạc, dữ liệu, tư liệu sẵn…). Mỗi video qua năm cổng giá trị. Lệnh `node tools/chong-lap.mjs` so kịch bản mới với các video trước.
- **Kênh tự học.** Số liệu thật được ghi vào `learnings.md`, và mọi bước sau đọc file này trước khi làm.
- **Báo cáo trực quan.** Ở mỗi chỗ cần bạn quyết định, trợ lý xuất một trang HTML ngắn có thẻ lựa chọn và bảng dữ liệu.
- **Nhiều kênh.** Mỗi kênh có một thư mục riêng trong `channels/`, và trợ lý nhớ mỗi kênh đang ở bước nào.

---

## Yêu cầu

- Windows 10 hoặc 11. macOS và Linux chạy được một phần.
- [Node.js](https://nodejs.org) bản LTS.
- Claude Code, app Claude cho máy tính (tab Code), hoặc Codex (CLI, app Codex, tiện ích Codex trong VS Code). Gemini CLI và Google Antigravity đọc được bộ skill, cách nối Cổng YTM cho hai trợ lý này sẽ có ở bản sau.
- Kết nối mạng và Gmail đã đăng ký AIcong.vn.
- Ổ đĩa còn trống nhiều. Mỗi video thường chiếm 1–4 GB.

## Cài đặt

**Cách 1: dùng git**

```powershell
git clone https://github.com/DuongBaoNgocAI/youtube-machine.git D:\YoutubeMachine
```

**Cách 2: tải file zip.** Bấm **Code → Download ZIP** trên trang này, rồi giải nén vào một thư mục có đường dẫn ngắn, không dấu, ví dụ `D:\YoutubeMachine`.

Sau đó mở thư mục này trong trợ lý AI:

| Trợ lý | Cách mở |
|---|---|
| Claude Code / app Claude (tab Code) | Chọn thư mục làm thư mục làm việc. Khi được hỏi có dùng máy chủ MCP `ytm` không, chọn đồng ý |
| Google Antigravity | File → Open Folder |
| Codex | Chạy lệnh nối Cổng YTM ở mục [Dùng với Codex](#dùng-với-codex) một lần, rồi mở thư mục |
| Gemini CLI | Mở PowerShell tại thư mục, chạy `gemini` |

Claude không hỏi về máy chủ `ytm` thì chạy lệnh sau tại thư mục, rồi mở lại Claude:

```powershell
claude mcp add ytm -- node tools/ytm-cong.mjs
```

### Dùng với Codex

Codex không tự đọc cấu hình máy chủ MCP trong thư mục bộ skill, nên cần nối Cổng YTM một lần. Mở PowerShell tại thư mục bộ skill và chạy:

```powershell
node tools/cai-codex.mjs
```

Lệnh ghi mục `ytm` vào `%USERPROFILE%\.codex\config.toml` với đường dẫn đầy đủ tới Node và tới bộ skill, và cho công cụ đăng nhập chờ đủ lâu để bạn chọn Gmail. Sau đó đóng hẳn Codex, mở lại, mở thư mục bộ skill và nói "bắt đầu". Trình duyệt mở trang chọn Gmail, bạn chọn Gmail đã đăng ký AIcong.vn rồi quay lại Codex.

Dời thư mục bộ skill sang chỗ khác thì chạy lại lệnh trên. Muốn gỡ thì chạy `node tools/cai-codex.mjs --go`.

**Codex vẫn không đăng nhập được** (báo quá giờ, không mở trình duyệt, hay đang chạy trong hộp cát): đăng nhập ngay ở PowerShell tại thư mục bộ skill:

```powershell
node tools/ytm-cong.mjs --dang-nhap
```

Chọn Gmail trong trình duyệt. Thấy dòng "Đã đăng nhập" thì quay lại Codex và nói "đã đăng nhập xong". Không cần mở lại Codex, Cổng YTM tự nhận phiên mới. Cách này cũng dùng được cho mọi trợ lý khác.

Muốn tự sửa cấu hình thì thêm đoạn sau vào `config.toml` của Codex, thay đường dẫn cho đúng máy (`node tools/cai-codex.mjs --xem` in sẵn đoạn đúng cho máy bạn):

```toml
[mcp_servers.ytm]
command = 'C:\Program Files\nodejs\node.exe'
args = ['D:\YoutubeMachine\tools\ytm-cong.mjs']
startup_timeout_sec = 30
tool_timeout_sec = 300

[mcp_servers.ytm.env]
YTM_CHO_DANG_NHAP_GIAY = "150"
```

### Lỗi thường gặp

| Bạn thấy | Làm gì |
|---|---|
| `node` is not recognized | Cài lại Node.js bản LTS rồi khởi động lại máy |
| Trợ lý không biết quy trình YouTube Machine | Kiểm tra đã mở đúng thư mục có file `AGENTS.md`, rồi mở phiên mới |
| Trợ lý không thấy công cụ `ytm_...` | Claude: chạy lệnh `claude mcp add ytm` ở trên rồi mở lại Claude. Codex: chạy `node tools/cai-codex.mjs` rồi mở lại Codex |
| Codex báo đăng nhập quá giờ, hay không mở trình duyệt | Chạy `node tools/ytm-cong.mjs --dang-nhap` ở PowerShell tại thư mục bộ skill, chọn Gmail, rồi nói với Codex "đã đăng nhập xong" |
| Trợ lý báo không chạy được lệnh | Đổi sang chế độ cho phép chạy lệnh |
| Báo chưa có ffmpeg | Chạy `winget install Gyan.FFmpeg`, đóng và mở lại trợ lý |

Vẫn chưa xong thì gửi ảnh chụp lỗi và tên trợ lý bạn dùng vào nhóm hỗ trợ. Đừng gửi mật khẩu hay khóa API lên nhóm.

## Cách dùng

Mở trợ lý trong thư mục và nói bằng lời thường:

| Bạn nói | Trợ lý làm |
|---|---|
| "Tôi muốn xây kênh YouTube mới" | Dò máy, hỏi vài câu, rồi dẫn bạn từ bước 1 |
| "Tiếp tục kênh <tên>" | Đọc tiến độ và làm bước kế tiếp |
| "Viết kịch bản video số 4 cho kênh <tên>" | Đi thẳng tới bước đó |
| "Radar" / "Tuần này có gì hot" | Quét từ khóa mới, đề xuất 3-5 chủ đề để bạn duyệt |
| "Làm phim 3D bên trong <vật>" | Lập bảng hành trình để bạn duyệt, rồi viết và dựng phim 3D |
| "Làm motion cho đoạn này" | Dựng motion graphics bằng HyperFrames |
| "Phân tích cách dựng video <link>" | Mổ xẻ nhịp cắt và cấu trúc của video đó |
| "Kênh chiếm bao nhiêu ổ đĩa" / "Dọn file video 003" | Báo dung lượng, liệt kê file rồi chờ bạn đồng ý mới dọn |

**Lần đầu trên mỗi máy**, trợ lý mở trình duyệt tới trang chọn tài khoản Google. Bạn chọn Gmail đã đăng ký, thấy trình duyệt báo "Đã đăng nhập" thì quay lại trợ lý. Bạn không phải nhập mã nào, và trợ lý không thấy mật khẩu của bạn. Mỗi tài khoản dùng được trên 2 máy (dùng thử: 1 máy). Muốn đổi máy thì gỡ máy cũ ở trang YouTube Machine.

Cũng trong lần đầu, trợ lý hỏi bạn muốn chế độ **người mới** (giải thích kỹ, hỏi từng câu) hay **nhanh** (gom câu hỏi lại, không giải thích). Lựa chọn này được lưu lại.

## Công cụ đi kèm quy trình

Không cần cài hết ngay. Tới bước nào cần công cụ gì, trợ lý sẽ báo.

| Công cụ | Dùng để |
|---|---|
| ElevenLabs hoặc công cụ giọng khác | Tạo giọng đọc và phụ đề SRT |
| [Flow AIC](https://github.com/DuongBaoNgocAI/flow-aic-releases/releases/latest) | Tạo ảnh và clip hàng loạt. Không có thì skill đưa prompt để bạn dùng công cụ khác |
| Blender 5.x + ffmpeg | Đường dựng tự động |
| MCP for Blender (`uvx mcp-for-blender` + addon) | Điều khiển Blender trực tiếp để dựng cảnh 3D, tùy chọn. Cài và nối bằng `node tools/blender/kiem-mcp.mjs` |
| Chrome hoặc Edge + ffmpeg | Dựng video 3D (bước 7k, 7p, 7h). Tiếng của 7p cần thêm Python có numpy và scipy; 7h cần numpy, scipy, pillow, và faster-whisper khi có giọng |
| [Sculta](https://github.com/wrong-nebula/sculta) | Dựng mô hình 3D chi tiết cho bước 7p, tùy chọn. Phần mềm miễn phí, giấy phép GPL-3.0, tải riêng bằng `node tools/phim-3d/mo-hinh.mjs cai` |
| CapCut | Đường dựng làm tay, hợp với máy yếu |
| HyperFrames + ffmpeg | Motion graphics, tự tải qua `npx` khi dùng |

Chạy `node tools/do-may.mjs` để xem máy bạn hợp với đường dựng Blender hay CapCut.

## Cấu trúc thư mục

```
youtube-machine/
├── AGENTS.md, GEMINI.md      # luật cho trợ lý AI
├── .mcp.json                 # khai báo Cổng YTM cho Claude Code
├── .claude/skills/           # skill giữ chỗ, nội dung lấy qua Cổng YTM
├── .agents/, .agent/         # bản cho trợ lý khác
├── tools/
│   ├── ytm-cong.mjs          # Cổng YTM: đăng nhập Google, đọc skill
│   ├── do-may.mjs            # dò máy, đề xuất đường dựng
│   ├── kenh.mjs              # tạo kênh, tạo video, kiểm tra, dọn
│   ├── don-dep.mjs           # dọn ổ đĩa cả máy, thùng rác, nhắc ổ sắp đầy
│   ├── radar.mjs             # radar từ khóa
│   ├── nhap-studio.mjs       # nhận số từ YouTube Studio
│   ├── chong-lap.mjs         # so kịch bản với video trước
│   ├── soat.mjs              # soát thành phẩm
│   ├── khoi-vuong/           # dựng video 3D bằng WebGL (bước 7k)
│   ├── phim-3d/              # dựng phim 3D một cú máy (bước 7p)
│   ├── hoat-hinh-3d/         # dựng phim hoạt hình 3D nhiều nhân vật (bước 7h)
│   ├── flow/ motion/ footage/ thumbnail/ blender/
└── channels/
    ├── _template/            # mẫu hồ sơ kênh
    └── <ten-kenh>/           # hồ sơ kênh của bạn (không đưa lên git)
        └── videos/NNN-slug/  # 1-kich-ban, 2-giong, 3-hinh, 4-dung, 5-xuat, 6-dang
```

Dữ liệu kênh trong `channels/` đã nằm trong `.gitignore`, nên không bị đưa lên GitHub.

## Cập nhật

Khi có bản mới, trợ lý báo ngay đầu phiên. Bạn chỉ cần nói với trợ lý: "cập nhật YouTube Machine".

- Trợ lý chạy `node tools/cap-nhat.mjs`, tải đúng bản tài khoản của bạn được dùng, rồi thay các file của bộ skill. Thư mục `channels/` và hồ sơ kênh giữ nguyên.
- File cũ bị thay được chuyển vào `_thung-rac/cap-nhat-<bản cũ>-sang-<bản mới>-<giờ>/`. Bạn tự xóa khi không cần nữa.
- Đã tự tải file zip ở trang YouTube Machine thì nói: "cập nhật YouTube Machine từ file zip <đường dẫn>".
- Gói 1.0.0 chưa có lệnh này. Lần đầu lên bản mới, tải zip ở mục Tải về rồi chép đè vào thư mục đang dùng. Từ đó trở đi chỉ cần nói với trợ lý.

Cập nhật xong, trợ lý báo bạn đang ở bản nào và bản đó có gì mới. Danh sách thay đổi ở [CHANGELOG.md](CHANGELOG.md).

## Nguyên tắc

- Trò chuyện với bạn bằng tiếng Việt. Nội dung cho khán giả viết bằng ngôn ngữ của kênh.
- Không bịa số liệu. Thứ gì chưa kiểm chứng được thì ghi "chưa kiểm chứng". Không hứa lượt xem.
- Việc cần tài khoản Google (tạo Gmail, tạo kênh, đăng video) là bạn tự làm. Trợ lý chỉ đưa checklist và nội dung để dán.
- Không xóa hẳn file của bạn. Khi dọn, file được chuyển vào `_thung-rac/`.

## Hỗ trợ

Nhóm Zalo: https://zalo.me/g/yenkqg494

Điều khoản sử dụng ở [LICENSE.txt](LICENSE.txt).
