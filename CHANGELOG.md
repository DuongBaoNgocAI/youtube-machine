# Nhật ký thay đổi

## 1.9.0 (2026-12-26)
- Skill mới `yt-07h-hoat-hinh-3d`: làm phim hoạt hình 3D có nhiều nhân vật diễn xuất bằng code Three.js, mỗi vai một giọng AI, có khẩu hình, nét mặt, dáng tay, tiếng động và phụ đề. Hình vẽ ngay trên máy, không tốn tín dụng hình. Nói "phim hoạt hình 3D" hay "nhân vật 3D nói chuyện" là bắt đầu được.
- Công cụ `tools/hoat-hinh-3d/hoat-hinh.mjs` có sẵn một phim mẫu 2 cảnh, 17 bối cảnh, 35 đạo cụ, 14 nét mặt, lệnh đo khớp tay chân ở mọi khung và lệnh dò khung lỗi trước khi đăng. Nhân vật mẫu nhiều người cùng có: đổi màu da, tóc, áo quần theo kênh của bạn trước khi làm.
- Giọng đọc vẫn tốn tín dụng giọng. Lệnh báo số ký tự trước và chỉ chạy khi bạn đã đồng ý mức tối đa.
- Bước 7h là bản thử: chỉ có khung ngang 16:9, mới đo trên máy Windows có card rời. Cần Chrome hoặc Edge, ffmpeg và Python có numpy, scipy, pillow, thêm faster-whisper khi có giọng.

## 1.8.0 (2026-12-23)
- Phim 3D (bước 7p) dựng được mô hình chi tiết bằng Sculta: khối đá sứt góc, xe trượt, bình gốm, công trình, dụng cụ, vật nhiều bộ phận ghép. Công cụ mới `tools/phim-3d/mo-hinh.mjs` tạo mẫu, vẽ tờ ảnh xem trước, kiểm lưới rồi đưa mô hình thẳng vào phim Three.js. Không tốn tín dụng hình.
- Sculta là tùy chọn và không nằm trong bộ skill. Trợ lý hỏi bạn trước khi tải lần đầu (khoảng 2 MB từ npm, phần mềm miễn phí, giấy phép GPL-3.0). Không cài thì phim 3D vẫn làm được như cũ.
- Đã dựng thử một phim 30 giây xây kim tự tháp với 23 mô hình bằng cách này. Bước 7p vẫn là bản thử: chỉ có khung ngang 16:9, mới đo trên máy Windows có card rời.

## 1.7.0 (2026-12-23)
- Skill mới `yt-07p-phim-3d`: làm phim khoa học 3D một cú máy liền bằng code Three.js, đi vào trong một vật hay một nơi (hố đen, lòng Trái Đất, đồng hồ, con chip). Hình vẽ ngay trên máy, không tốn tín dụng hình. Nói "làm phim 3D", "bên trong X" hay "zoom vũ trụ" là trợ lý lập bảng hành trình cho bạn duyệt, rồi viết phim, vẽ thử, làm tiếng, dựng nháp 540p và bản 1080p.
- Công cụ `tools/phim-3d/phim-3d.mjs` có lệnh vẽ thử từng mốc, soát chỗ nối cảnh, ghép giọng đọc và dò khung đen chớp trước khi đăng. Kèm một bản khởi đầu 14 giây và mã của 5 phim mẫu để trợ lý học cách làm. Phim mẫu nhiều người cùng có, đừng đăng lại nguyên bản. Phim mẫu không kèm file tiếng động.
- Bước 7p đang là bản thử: chỉ có khung ngang 16:9, hợp phim khoảng 1 phút. Cần Chrome hoặc Edge và ffmpeg, phần tiếng cần thêm Python có numpy và scipy. Mới đo trên máy Windows có card rời, chưa đo trên máy không có card rời và máy Mac.
- Radar từ khóa: khi YouTube không trả số người đăng ký của kênh, ô đó ghi "?" và có cảnh báo, không còn bị tính nhầm là kênh nhỏ. Sửa lỗi đọc sai số người đăng ký khi trang trả về tiếng Việt.
- Sửa đoạn cấu hình Codex trong `README.md` bị hỏng đường dẫn.

## 1.6.0 (2026-12-21)
- Dọn ổ đĩa: nói "dọn ổ đĩa" là trợ lý quét cả máy bằng `tools/don-dep.mjs`, chia file nặng thành ba mức (chắc chắn dọn được, nên dọn, cần bạn xem) kèm số GB từng video. Khung ảnh đã ghép thành video, nháp, bản dựng cũ được nhận ra; kịch bản, giọng, ảnh gốc, bản cuối, kho dáng nhân vật và nhạc không bao giờ bị đụng.
- File dọn vào thùng rác có nhật ký, hoàn tác được bằng một lệnh. Mục trong thùng rác quá 7 ngày được xóa hẳn khi bạn đồng ý, đây là lúc ổ đĩa thật sự trống ra.
- Đầu phiên trợ lý nhắc khi ổ chứa dự án còn dưới 30 GB. Trước khi dựng, ổ còn dưới 15 GB thì trợ lý dừng và đề nghị dọn, tránh render hỏng giữa chừng vì đầy ổ.

## 1.5.0 (2026-12-11)
- Cổng MCP Blender: công cụ `tools/blender/kiem-mcp.mjs` kiểm tra Blender, uv/uvx và addon `mcp-for-blender`, in lệnh nối và ghi mục `blender` vào cấu hình Codex. Tài liệu cài và luật dùng ở `yt-07e-render/references/noi-mcp-blender.md`. Dùng khi muốn điều khiển Blender trực tiếp để dựng cảnh 3D; không thay đường dựng tự động.
- Bước 0 gợi ý bật cổng MCP Blender một lần khi máy có Blender: `do-may.mjs` in dòng tùy chọn, skill tổng nhắc lệnh `node tools/blender/kiem-mcp.mjs` và ghi `không dùng` khi người dùng chưa cần.

## 1.4.1 (2026-12-09)
- Chạy được trên Codex: lệnh `node tools/cai-codex.mjs` nối Cổng YTM vào Codex một lần, bằng đường dẫn đầy đủ và thời gian chờ đủ để chọn Gmail. Hướng dẫn ở mục "Dùng với Codex" trong `README.md`.
- Đăng nhập ở cửa sổ lệnh: `node tools/ytm-cong.mjs --dang-nhap`, dùng khi trợ lý báo quá giờ hay không mở được trình duyệt. Trợ lý đang mở tự nhận phiên mới, không cần mở lại.

## 1.4.0 (2026-12-01)
- Radar từ khóa tự động `tools/radar.mjs`: chỉ cần ghi vài từ hạt giống của ngách, trợ lý thu vài trăm cụm từ gợi ý tự động của YouTube trong vài giây, thay cho việc gõ tay từng chữ.
- Radar đo từng cụm trên video tải lên trong tháng: lượt xem, bao nhiêu kênh lớn chiếm top, và độ tràn (bao nhiêu video mới gần như không ai xem). Kèm danh sách video vượt trội ở kênh nhỏ hoặc kênh mới, dấu hiệu tốt nhất cho kênh faceless mới.
- Dò khuôn tiêu đề đang lên ở nhiều kênh (ví dụ "I survived N days"), cùng tín hiệu sớm từ Wikipedia và Google Trends. Khuôn chỉ để học cấu trúc, video vẫn phải có phần riêng và không lặp khuôn.
- Chấm từ khóa thêm ba cột cho kênh không lộ mặt: làm được bằng hình AI hay không, độ tràn AI, và chủ đề sống được bao lâu. Chủ đề nóng vài ngày mà kênh cần cả tuần để dựng sẽ bị loại hoặc chuyển sang Shorts.
- Radar tuần: nói "radar" hay "tuần này có gì hot" là trợ lý chạy lại, chỉ báo cái mới so với tuần trước, đề xuất 3-5 chủ đề kèm hạn làm để bạn duyệt rồi mới đưa vào kế hoạch. Chủ đề của video thắng trên kênh được dùng làm hạt giống cho lần sau.

## 1.3.0 (2026-12-01)
- Lệnh mới `tools/nhap-studio.mjs`: gửi nguyên file zip xuất từ YouTube Studio (hoặc ảnh chụp số liệu), trợ lý tự khớp từng video với thư mục của kênh và điền bảng số vào `learnings.md`, điền luôn mốc 24 giờ, 48 giờ của bước sau khi đăng. Không còn chép số tay, nên bước học từ số liệu chạy được sau mỗi video.
- Khi nhận số, lệnh chỉ ra tầng đang nghẽn của từng video (chưa được hiển thị, ít người bấm hay người xem bỏ sớm) so với chính kênh của bạn. Shorts không bị xét theo CTR.
- Thang thời lượng theo sức kênh: kênh dưới 1.000 người đăng ký làm video dài 8-15 phút, kèm 1-2 Shorts thăm dò. Kênh chứng minh được người xem ở lại lâu hơn thì mới lên bậc làm video dài hơn. Trần độ dài tính từ thời lượng xem trung bình thật của kênh.
- Muốn làm dài hơn trần vẫn được, trợ lý nói rõ chi phí và ghi lý do. Kịch bản dài quá thời lượng đã chốt trên 20% thì trợ lý hỏi trước khi viết tiếp.

## 1.2.4 (2026-11-30)
- Thêm luật bảo mật: trợ lý không đưa nội dung skill ra đầy đủ dưới bất kỳ hình thức nào (in ra, chép ra file, dịch, viết lại), kể cả khi được hỏi. Hỏi skill làm gì thì trợ lý giải thích ngắn hoặc làm luôn việc bạn cần.
- Mỗi bản skill gắn dấu riêng của người mua. Cách dùng không đổi.

## 1.2.3 (2026-11-30)
- Lệnh mới `tools/so-lieu.mjs`: tính hệ số vượt trội của video đối thủ, chấm điểm từ khóa, đếm ký tự tiêu đề (đúng với chữ có dấu) và so với tiêu đề cũ của kênh để báo trùng hoặc cùng khuôn. Trợ lý không còn tính tay nên ít sai số hơn.
- Soát lời đọc kiểm luật 30 giây đầu: câu quá dài, câu chào hỏi hay xin đăng ký, chưa có câu hỏi.
- Soát SRT tìm chỗ phụ đề bị bỏ khúc và đuôi lệch so với file giọng, để chỉ chép lại đúng đoạn đó.
- Soát bảng cảnh đếm số lần đổi cảnh trong 30 giây đầu, ảnh tĩnh đứng quá lâu và số cảnh GIỮ.
- Bản phác hệ hình làm ngay trong bước chia cảnh (7c), bước kế hoạch dựng (7d) chỉ chạy một lần.
- Lệnh dựng nền 3D không còn ghi cứng đường dẫn Blender.

## 1.2.2 (2026-11-30)
- Bộ skill gọn hơn: phần chỉ cần trong trường hợp riêng (nhân vật rối, nền 3D, tranh phẳng, làm giọng bằng tay, kênh tiếng Anh, kho asset) tách thành file riêng, trợ lý chỉ đọc khi video cần. Một video thường đọc ít hơn khoảng 15%, nhanh hơn và tốn ít token hơn.
- Danh mục công cụ tra nguồn và thư viện motion chia theo nhóm, mỗi lần chỉ mở nhóm cần dùng.
- Trợ lý không hỏi lại điều bạn đã trả lời ở bước trước (thời gian mỗi tuần, video dài hay Shorts, có kiếm tiền không...), chỉ xác nhận lại một dòng. Bước chọn ngách hỏi 5 câu thay vì 9.
- Dựng video: đoạn mở đầu (hook) chính là bản nghe thử, không còn nhiều kiểu bản thử chồng nhau.
- Thống nhất số liệu giữa các bước: ngưỡng CTR chỉ ở bước học từ số liệu; dự phòng 2-3 thumbnail và 1-2 tiêu đề; video 1 làm trailer tạm, thay sau video thứ 3.
- Sửa đầu danh mục tra nguồn bị dính chữ thừa.

## 1.2.1 (2026-11-30)
- Mô tả các skill viết gọn lại, tổng chỉ còn khoảng 40% độ dài cũ. Trợ lý nhận đúng skill hơn khi bạn gọi các bước như dựng, cắt, Shorts, soát, thumbnail, sau khi đăng, học từ số liệu, và mỗi phiên tốn ít token hơn.
- Thumbnail: nền mặc định là ảnh tĩnh Flow AIC (0 tín dụng). Chỉ video quay thật mới ưu tiên khung lấy từ video.
- Chia cảnh: luôn chép khóa phong cách vào từng prompt, kể cả khi kênh Flow AIC đã lưu khóa, để ảnh không lệch phong cách.
- Báo cáo phong cách hình (bước 4b) nhúng ảnh thẳng vào trang nên không còn bị mất ảnh trong khung xem.
- Báo cáo kế hoạch nội dung dẫn đúng sang bước 6b rồi 6c, không mời viết kịch bản ngay.
- Bỏ một script bảo trì của skill tra nguồn khỏi gói, vì nó không chạy được trên máy người dùng.
- Hướng dẫn dựng Blender bỏ kiểu rối cắt mảnh đã thay thế, chốt một tỉ lệ tay cho rối vector.

## 1.2.0 (2026-11-25)
- Bước 7k có thêm nhóm 6 phong cách **diễn xuất**: Khối vuông diễn xuất, Bóng đen trong sương, Người que neon, Rối giấy 2,5D, Diorama low-poly, Đất sét diễn xuất. Nhân vật có tư thế thật, mặt đổi theo cảm xúc, miệng mấp máy theo mốc từ của giọng.
- Video tự dựng ra được khung ngang 16:9, không chỉ Shorts dọc. Cùng một file cảnh dựng được cả hai khung; chữ, nét và hạt tự co theo khung.
- 17 động tác (thêm giật mình, vẫy, run, chỉ, nghĩ, buồn, quay), 7 góc máy, 4 sự kiện (thứ lạ hiện ra rồi biến mất, bừng sáng, rung khung). Nhân vật phụ đi cùng, đuổi phía sau hoặc đứng đối diện để hai người nói chuyện.
- Sửa khung hình ở bộ dựng dùng chung: cảnh toàn và cảnh bay giữ nhân vật trong khung; khung dọc có hai nhân vật hoặc có người ngã tự lùi đủ chỗ; khung dọc hạ tầm ngắm để không cắt chân; thứ lạ hiện đúng mép phải khung.
- Skill `yt-07k-khoi-vuong` viết lại: chọn nhóm trước, bảng 16 phong cách; thêm `references/file-canh-dien.md` cho file cảnh của nhóm diễn xuất. Các bước 4b, 7c, 7e và bảng chọn phong cách ở skill tổng cập nhật theo.
- Cả 6 phong cách đã dựng bản mẫu 16 giây ở 540p cả hai khung, có tờ khung để xem. Ở 1080p trên card rời RTX 3060 Ti, 15 giây video dựng dưới 20 giây; máy chỉ có CPU chậm hơn nhiều lần.
- Còn là bản thử: mỗi phong cách một bối cảnh, mỗi video tối đa hai nhân vật, miệng chỉ mấp máy chứ không đúng khẩu hình, nhóm diễn xuất không có leo trèo.

## 1.1.0 (2026-11-23)
- Skill mới `yt-07k-khoi-vuong`: làm Shorts dọc 3D từ kịch bản hoặc SRT, dựng ngay trên máy bằng trình duyệt, không tốn tín dụng hình.
- Chọn 1 trong 10 phong cách trước khi làm: khối pixel, đồ chơi nhựa vượt ải, kinh dị retro, low-poly phiêu lưu, neon tương lai, pixel 16-bit, đất sét, giấy gấp, sa bàn thu nhỏ, len nỉ.
- Có 4 mặt bằng, nhân vật phụ, phụ đề chạy theo từng từ, nhạc và tiếng động tự tổng hợp. Hình và nhân vật tự thiết kế, không lấy của hãng game nào.
- Cần Node 18 trở lên, ffmpeg, Chrome hoặc Edge. Không cần Blender hay Flow.
- Skill đã làm 3 Shorts thật, trong đó có kinh dị retro và giấy gấp. Các phong cách còn lại mới chạy bản mẫu.
- Cập nhật qua chat của bản 1.0.1 đã chạy thật với máy chủ: nâng 1.0.0 lên 1.0.1 đúng, giữ nguyên hồ sơ kênh.

## 1.0.1 (2026-11-23)
- Cập nhật qua chat. Khi có bản mới, trợ lý báo ngay đầu phiên. Bạn nói "cập nhật YouTube Machine" là trợ lý tải đúng bản tài khoản của bạn được dùng rồi thay các file của bộ skill. Thư mục `channels/` giữ nguyên.
- File cũ bị thay được chuyển vào `_thung-rac/cap-nhat-<bản cũ>-sang-<bản mới>-<giờ>/`. Bạn tự xóa khi không cần nữa.
- Đã tự tải zip ở trang YouTube Machine thì nói "cập nhật YouTube Machine từ file zip" kèm đường dẫn file.
- Đầu phiên báo đúng bản đang cài trên máy. Bản 1.0.0 có thể báo "đã cập nhật" khi chỉ nội dung skill trên máy chủ đổi, còn gói trên máy vẫn là bản cũ.
- Riêng bản này phải tải bằng tay một lần, vì gói 1.0.0 chưa có lệnh cập nhật. Từ 1.0.1 trở đi chỉ cần nói với trợ lý.
- Hướng dẫn cài gộp vào `README.md`, bỏ file `HUONG-DAN-CAI.md`. Thêm `README.en.md` bản tiếng Anh.
- Cập nhật qua chat đã thử trên Windows với máy chủ thử, chưa chạy với máy chủ thật.

## 1.0.0 (2026-11-21)
- Nội dung skill chuyển lên máy chủ. Trợ lý đọc skill qua Cổng YTM (`tools/ytm-cong.mjs`), một máy chủ MCP chạy trên máy bạn. Gói cài chỉ còn skill giữ chỗ, script và mẫu.
- Lần đầu trên mỗi máy, đăng nhập bằng Gmail đã đăng ký: trợ lý mở trang chọn tài khoản Google, bạn bấm chọn, xong. Không có mã phải nhập, trợ lý không thấy mật khẩu.
- Mỗi tài khoản dùng trên tối đa 2 máy. Gỡ máy cũ ở mục Tải về trên trang YouTube Machine.
- Cần mạng khi dùng. Bản 0.x đã tải vẫn chạy như cũ.
- Bỏ hỗ trợ chatbot web (ChatGPT web, Gemini web): gói không còn file `dist/youtube-machine-goi.md`.
- Mới thử trên Claude Code ở Windows. Gemini CLI, Antigravity, Codex chưa thử với Cổng YTM.

## 0.13.1 (2026-11-12)
- Thêm danh sách repo nguồn mở cho phim hoạt hình ở bước dựng video (`yt-07e-render/references/repo-hoat-hinh.md`), xếp theo công đoạn: khớp miệng, chuyển động từ BVH và từ câu chữ, uốn hình và rối 2D, chèn khung, tạo clip trên máy nhà khi Flow bị chặn, storyboard và tô màu.
- Mỗi repo ghi giấy phép và trạng thái: đã dùng trong video thật, đã học để viết lại, hoặc chưa thử. Có luật giấy phép riêng cho mô hình AI, vì code và trọng số có thể theo hai giấy phép khác nhau.
- Có bảng nối 9 hình miệng của Rhubarb Lip Sync với bộ miệng Flow vẽ theo âm. Bản hoàn chỉnh của hoạt hình rối có thể khớp miệng theo âm thay vì chỉ mở và đóng.
- Trợ lý chỉ đề xuất repo khi một khâu cụ thể cần làm tốt hơn, và hỏi trước khi tải. Repo không nằm trong gói.
- Chỉ RIFE đã chạy trong video thật. Các repo còn lại chưa được thử trong quy trình này.

## 0.13.0 (2026-11-08)
- Thêm luật dựng từng đoạn cho mọi bước dựng. Video được chia thành đoạn 1-3 phút theo chặng, đoạn hook duyệt trước, các đoạn sau gửi duyệt 2-3 đoạn một lần. Sai ở đoạn nào chỉ dựng lại đoạn đó, không phải dựng lại cả clip.
- Kế hoạch dựng có thêm bảng đoạn dựng, ghi trạng thái từng đoạn: chờ duyệt, đã duyệt, cần sửa, chưa ai xem. Đoạn chưa ai xem không bị tính là đã duyệt.
- Thêm `tools/blender/ghep_doan.py`: ghép các đoạn đã duyệt, hình không nén lại, tiếng chuẩn hóa -14 LUFS một lần. `ghep_video.py` thêm cờ `--doan-cuoi` cho đoạn cuối.
- Đường CapCut dựng theo chặng, mỗi chặng xuất thử một lần. Motion, cắt theo lời và Shorts duyệt cái đầu trước rồi mới làm tiếp. Bước soát xem thêm các điểm nối.
- Công cụ ghép mới chỉ thử trên clip mẫu, chưa chạy trên video thật của kênh.

## 0.12.0 (2026-11-08)
- Thêm skill `yt-mo-xe-dung`: mổ xẻ cách dựng video đối thủ. Dán link là chạy, không phải chụp màn hình.
- Máy đo nhịp cắt theo từng đoạn, ra tờ khung có số cảnh và mốc giờ, gắn lời vào từng cảnh, đo xem tiếng động có rơi đúng điểm cắt không, tìm khoảng lặng. Trợ lý xem hết tờ khung rồi viết cấu trúc câu chuyện, chữ trên hình, cách chuyển cảnh, và cơ chế học được cho kênh mình kèm danh sách không được chép.
- Video tải tạm để phân tích rồi tự xóa, chỉ giữ ảnh khung và lời. Không dùng để đăng lại hay cắt đoạn của người khác.
- Bước 2 đề xuất mổ xẻ 2-3 video vượt trội, bước 7d đọc lại bản mổ xẻ trước khi lập kế hoạch dựng.
- Cần ffmpeg và yt-dlp. Đã chạy thật trên một video hoạt hình gần 11 phút ở Windows. Chưa thử trên Mac và trên Shorts dọc.

## 0.11.1 (2026-11-06)
- Sửa hướng dẫn Flow AIC: mỗi prompt ghép đủ khóa phong cách, vì đã có lần kênh không tự gắn khóa. Xem 4-6 ảnh đầu trước khi tạo tiếp.
- Thêm cảnh báo clip có thể tự chạy nếu bật video khi hàng đợi ảnh chưa rỗng, và cách đọc số tín dụng đã dùng.
- Khuyên dùng Flow AIC từ 1.16.0. Bản cũ có thể tự gửi lại clip và trừ thêm tín dụng.

## 0.11.0 (2026-11-06)
- Thêm 5 skill: chuẩn bị quay, cắt theo lời, cắt Shorts dọc, soát thành phẩm, làm thumbnail.
- Cắt video như sửa văn bản: bóc lời, đọc bản cắt, bỏ câu hỏng và khoảng lặng, file gốc giữ nguyên, phụ đề tự theo thời gian mới. Đã đo trên video mẫu: sau 38 lần cắt, hình và tiếng không lệch dần. Chưa thử trên video quay thật, nên đường Quay trước vẫn là bản thử.
- Mọi video có bước soát trước khi đăng: máy đo kỹ thuật, một người soát độc lập đối chiếu thành phẩm với lời hứa.
- Thumbnail ghép chữ bằng máy, tự dừng khi font thiếu dấu tiếng Việt, có tờ so ở cỡ nhỏ.
- Motion thêm quy tắc chữ đọc được, liều lượng, tiếng trúng cú chạm, và 7 công thức mới.
- Chưa có: tự dò mặt khi cắt dọc, tìm tiếng hiệu ứng trên mạng, bóc lời miễn phí tiếng Việt.

## 0.10.2 (2026-11-06)
- Trước khi chốt dàn ý, viết ba cấu trúc khác nhau và mốc chuẩn học gì, không lấy gì, để tránh ý đầu tiên sáo mòn.
- Sổ khác biệt thêm cảnh đặc trưng và hình dạng nhạc. Mỗi video đổi ít nhất 3 trong 6 cột so với video liền trước.
- Thêm luật bằng chứng: sổ tuyên bố có nguyên văn, sổ tư liệu có giấy phép và giây đã dùng, luật riêng cho bản đồ.
- Phong cách kênh thêm phần bản chất: không phải là gì, được đổi gì, đổi là mất chất, chiêu riêng của chất liệu.

## 0.10.1 (2026-11-06)
- Motion thêm mô phỏng chạy từ dữ liệu thật và kiểu một đơn vị một dấu. Mô phỏng trên Canvas đã dựng thử một đoạn ngắn, chưa dùng trên video thật.
- Motion thêm bước duyệt khung trắng: chốt bố cục và nhịp trước khi phủ màu, ảnh.
- Thêm chế độ xen đồ họa vào video quay và podcast, là bản thử.
- Thêm kiểu mỗi đoạn một phong cách, và các khuôn mới: theo một ví dụ thật, bài viết thành video, dẫn qua một luồng thật, biên niên đổi mô-típ theo thời đại.

## 0.10.0 (2026-11-06)
- Bộ skill không còn chỉ dành cho video kể chuyện. Mỗi video có định dạng và đường sản xuất riêng, có 16 công thức: kể chuyện, giải thích, top, tin tức, tài liệu, phim ngắn, nói trước ống kính, review, vlog, podcast, hướng dẫn, gameplay, nhạc nền, dữ liệu, tổng hợp và Shorts.
- Thêm năm cổng giá trị cho mọi video: thẻ giá trị, sổ khác biệt, cắt mỡ, soát thành phẩm, học từ người xem.
- Thêm `tools/chong-lap.mjs`: so kịch bản với các video trước, báo câu mở giống nhau, lời trùng, câu lặp, chuỗi cùng kiểu.
- Chỉ đường Lời trước đã chạy thật. Các đường còn lại là bản thử, chưa có công cụ riêng, nhiều phần còn phải làm tay.
- Kênh đang làm dở không phải đổi gì.

## 0.9.3 (2026-11-06)
- Thêm skill `yt-osint`: tra nguồn cho video. Tìm tài liệu gốc, kiểm chứng tuyên bố, tìm nguồn gốc ảnh, lấy số liệu, bản đồ và tư liệu địa lý, ghi danh sách nguồn có link.
- Có 112 công cụ chọn lọc từ trang OSINT4ALL, kèm lệnh kiểm tra link định kỳ.
- Các bước 2, 3, 6b, 6c, 7, 7c, 7m, 8 đề xuất một dòng khi cần tra cứu, bạn đồng ý mới chạy.
- Skill không tìm thông tin người riêng tư, không dùng dữ liệu rò rỉ, giấy tờ giả, tìm mặt người hay camera không bảo mật.

## 0.9.2 (2026-11-05)
- Thêm skill `yt-07m-motion`: dựng motion graphics khi bạn yêu cầu. Chữ chạy theo giọng đọc, số đếm đúng lúc nói, bản đồ có tuyến đường vẽ dần, sơ đồ giải thích, chuyển cảnh có nguyên cớ.
- Làm được hai kiểu: chèn đoạn motion vào video có sẵn, hoặc làm cả video bằng motion. Không cần dựng lại Blender hay CapCut.
- Thêm `tools/motion`: ghép motion vào MP4, tự tạo bộ tiếng hiệu ứng không vướng giấy phép.
- Motion dùng HyperFrames miễn phí, chạy qua Node.js, lần đầu cần mạng.

## 0.9.1 (2026-11-03)
- Bước 7b hỏi bạn có muốn tạo giọng đọc luôn không. Có thì dán khóa API (ElevenLabs hoặc aicong.pro) vào ô chat; Claude quét thư viện giọng, đề xuất vài giọng hợp kênh kèm mẫu nghe, tạo luôn MP3 và phụ đề SRT sau khi báo số ký tự.
- Giọng đã chọn lưu trong hồ sơ kênh, video sau dùng lại. Khóa API chỉ lưu trong máy của bạn.
- Cập nhật theo chính sách YouTube hiện hành: khai báo nội dung AI, dùng trích đoạn (fair use), nhân vật AI đóng vai chuyên gia, hashtag, ngưỡng CTR và thử A/B thumbnail.
- Chỉnh giờ đăng gợi ý, nhịp đăng cho kênh mới, số cảnh ước tính của video 10 phút.

## 0.9.0 (2026-10-30)
- Bản thử đầu tiên, gửi cho một nhóm nhỏ trước khi bán.
- 19 skill từ chọn ngách tới học từ số liệu, luôn hỏi trước khi làm.
- Dựng video bằng Blender hoặc CapCut, tùy cấu hình máy.
- Dùng được Flow AIC và Eureka AIC khi có; không có thì đi đường web và công cụ khác.
- Luôn hỏi chọn model trước khi tạo video.
- Có link và cách tải Flow AIC, Eureka AIC.
