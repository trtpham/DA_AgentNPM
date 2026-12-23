# Báo cáo tiến độ tuần 10 — AI Agent kiểm tra gói npm

**Thành viên:** Lê Đặng Thiên Phước · Phạm Minh Triết · Nguyễn Đình Thiên

**Giai đoạn:** Demo và bàn giao · **Thời gian:** 14–20/12/2026 · **Ngày cập nhật:** 20/12/2026

## 1. Tóm tắt tuần

Tuần 10 thử công cụ đúng như một người dùng mới sẽ dùng: tải bản trên GitHub về máy, làm theo README, quét một dự án web và kiểm một gói trước khi cài. Lượt tập (18/12) và lượt quay (20/12) phát hiện 6 vấn đề: 5 vấn đề đã sửa trong mã và có test, 1 vấn đề sửa bằng tài liệu. Đã quay thêm ca gói độc, câu lừa và sandbox trên gói mô phỏng của nhóm, dựng video nộp `DACN_Nhom12_Demo.mp4` (6:53), làm bộ slide bảo vệ 24 slide và tài liệu chuẩn bị bảo vệ; toàn bộ đã đưa lên GitHub. Luật R1–R8, ngưỡng và prompt không đổi. Bản sửa lệnh đọc file đổi hành vi agent sau khi đã chốt số, nên báo cáo cuối ghi rõ số liệu thực nghiệm đo trên mã trước bản sửa này và chưa đo lại.

| Việc | Kết quả | Trạng thái |
| --- | --- | --- |
| Hướng dẫn demo vai người dùng mới, tập trọn một lượt | 7 cảnh; tập ngày 18/12 trên bản clone mới từ GitHub | Hoàn thành |
| Sửa lỗi phát hiện khi tập và khi quay | 5 vấn đề sửa trong mã, thêm 5 test; 433 test đạt, 18 bỏ qua | Hoàn thành |
| Quay video vai người dùng mới | 7 đoạn quay; quay lại cảnh 4–7 sau khi sửa lỗi | Hoàn thành |
| Dựng video | Bản đầy đủ 6:15 có phụ đề; bản ngắn 4:42 có phụ đề và nhạc nền | Hoàn thành |
| Quay ca gói độc, câu lừa và sandbox | Dự án khó: chặn 3/3 gói độc (R6), gói lành chờ người xem (R8); sandbox 9 gói thử đúng thiết kế | Hoàn thành |
| Video nộp `DACN_Nhom12_Demo.mp4` | 6:53, 9 cảnh, phụ đề, nhạc nền | Hoàn thành |
| Slide bảo vệ | 24 slide (`.pptx`, `.pdf`), có ghi chú thuyết trình | Hoàn thành |
| Chuẩn bị bảo vệ | Phân bổ thời gian, việc cần kiểm, 12 câu hỏi dự kiến (`ChuanBi_BaoVe.md`) | Hoàn thành |
| Chốt bản nộp | Báo cáo cuối, slide, video, mã nguồn; commit sửa lỗi đã đẩy lên GitHub | Hoàn thành |

## 2. Đối chiếu kế hoạch và góp ý

| Kế hoạch tuần 10 | Kết quả |
| --- | --- |
| Quay và dựng video demo, 9–11 phút | Video nộp dài 6:53: phần 1 vai người dùng mới trên dự án giống thật, phần 2 dự án khó và sandbox (mục 3.3–3.5) |
| Demo ba ca: gói lành, gói độc, gói độc có câu lừa | Đạt: gói lành ở phần 1 và gói `sim-fast-image`; 3 gói độc, trong đó `probe-lint-setup` có câu lừa, ở phần 2 (mục 3.5) |
| Demo chạy ổn định dưới 5 phút; kết luận có file/dòng; quyết định qua luật cứng; không có secret thật | Đạt với video mới: quét 258 gói mất 3–4 phút, kiểm 1 gói khoảng 20 giây, video ngắn dài 4:42; kết luận nào cũng trích file:dòng và đi qua lớp luật (4/10 dòng trích không khớp, đã bị phát hiện, xem mục 3.3); dự án mẫu không chứa secret |
| Chốt bản nộp (báo cáo cuối, slide, video, mã nguồn) | Hoàn thành (mục 3.6) |

## 3. Kết quả chi tiết

### 3.1. Hướng dẫn demo vai người dùng mới và lượt tập 18/12

Người quay đóng vai một người viết web, chưa biết gì về đồ án: đọc tin gói npm bị chèn mã độc, tìm thấy repo trên GitHub, làm theo README rồi chạy trên dự án của mình. Dự án mẫu là một ứng dụng web điển hình (Vite, React, Express, bcrypt, sharp) với 258 gói trong `package-lock.json`. Hướng dẫn gồm 7 cảnh: vấn đề, tìm thấy công cụ, cài đặt, quét dự án, đọc kết quả, kiểm trước khi cài thêm gói, kết.

Lượt tập chạy trên bản clone mới, không dùng lại kết quả cũ:

| Bước | Kết quả | Thời gian |
| --- | --- | --- |
| `git clone` + `pip install -e .` | Cài được; lệnh `npm-agent` nằm ở thư mục chưa có trong PATH | ~1 phút |
| `npm-agent doctor` | 8/8 mục đạt, "Sẵn sàng." | 2 giây |
| `npm-agent setup`, trả lời `n` | In 4 lệnh sẽ chạy, dừng mà không chạy gì | — |
| `npm-agent scan` | Tầng 0 cho qua 254 gói; agent điều tra 4: bcrypt (R8), esbuild (R7_flow), fsevents và sharp (R7_review); cả 4 chờ người xem | 235 giây |
| `npm-agent guard bufferutil@4.0.8 --review` | Lành 0,95, bằng chứng 3/3; R7 đề xuất duyệt, người duyệt xác nhận | 22 giây |
| `npm-agent guard esbuild@0.24.0 --review` | Mô hình 8 lần đọc file quá 150 dòng, hết bước (R2) | 111 giây |
| `guard esbuild@0.24.0`, chạy lại sau khi sửa (20/12) | Mô hình vẫn xin dòng 1–250, nhận 150 dòng đầu kèm gợi ý rồi đọc tiếp; R7_risk, chờ người xem | 39 giây |

### 3.2. Lỗi phát hiện khi tập và khi quay

| Lỗi | Phát hiện | Ảnh hưởng | Cách sửa | Trạng thái |
| --- | --- | --- | --- | --- |
| `npm-agent scan` chạy từ thư mục dự án báo `FileNotFoundError: experiments\configs\A-LLM-X.yaml` | Tập 18/12 | Người dùng mới không quét được dự án của mình | Neo đường dẫn cấu hình vào thư mục mã (`experiments/run_batch.py`), thêm 1 test | Đã sửa (`1300080`) |
| `pip install` đặt lệnh `npm-agent` ở thư mục chưa có trong PATH | Tập 18/12 | Gõ lệnh thì Windows không nhận | README thêm cách thêm PATH và cách chạy `py -3.14 -m experiments.cli` | Đã sửa tài liệu |
| `guard` ghi bộ đệm vào `reports/scan-cache` tính theo thư mục đang đứng | Quay 20/12 | Tạo thư mục `reports/` ngay trong dự án người dùng | `experiments/npm_guard.py` đặt bộ đệm cạnh thư mục `reports` của công cụ, giống `scan`; thêm 1 test | Đã sửa (`288a33d`) |
| Tab "Cổng cài đặt" của trình xem trống với lượt `scan` và `guard` | Quay 20/12 | Không xem được quyết định trong trình xem | Sau khi ghi quyết định, `scan_project` và `npm_guard` chép `npm-agent-report.json/.md` vào thư mục lượt chạy; thêm 2 test | Đã sửa (`288a33d`) |
| PowerShell 5.1 đọc `npm-agent-report.md` bằng `Get-Content` ra chữ Việt lỗi mã | Quay 20/12 | Báo cáo hiện ký tự lạ | `tools/actions.py` ghi `npm-agent-report.md` kèm BOM UTF-8; tệp JSON giữ nguyên vì BOM làm hỏng trình đọc JSON; thêm kiểm tra trong test | Đã sửa (`1061387`) |
| `guard esbuild@0.24.0`: mô hình lặp đọc file quá 150 dòng rồi hết bước (R2) | Tập 18/12 | Gói không có kết luận, chờ người xem | Lệnh đọc quá 150 dòng của mô hình được trả 150 dòng đầu kèm gợi ý đọc tiếp (`agent/run.py`); bước kiểm bằng chứng của chương trình giữ nguyên; thông báo lỗi của `read_file` nêu rõ giới hạn; thêm 1 test | Đã sửa (`1061387`) |

Kiểm thử sau khi sửa: `py -3.14 -m pytest -q` cho 432 đạt, 18 bỏ qua. 3 test mới của `288a33d` thất bại trên mã cũ và đạt sau khi sửa. Hai bản sửa chỉ chạm đường sản phẩm (`npm-agent scan`/`guard`); lõi agent và số liệu thực nghiệm không đổi.

Sau đó sửa nốt 2 vấn đề còn lại (`1061387`): 433 đạt, 18 bỏ qua; các kiểm tra mới thất bại trên mã cũ và đạt sau khi sửa. Trên Windows PowerShell 5.1, `Get-Content` không chỉ định mã đọc đúng chữ Việt của báo cáo mới, còn tệp không BOM vẫn đọc sai. Bản sửa lệnh đọc file chạm lõi agent sau khi đã chốt số: luật, ngưỡng và prompt không đổi, nhưng số liệu Chương 4 của báo cáo cuối đo trên mã trước đó và chưa đo lại; báo cáo cuối đã ghi rõ điều này (mục 4.7 và phần hạn chế).

### 3.3. Quay video vai người dùng mới (20/12)

Quay trên máy thật, từ bản clone mới trên GitHub. Gói của dự án mẫu được tải bằng `npm ci --ignore-scripts`, không script cài đặt nào chạy trên máy thật. Sau khi sửa 2 lỗi của `288a33d`, cảnh 4–7 được quay lại bằng mã mới để trình xem khớp với lượt quét; cảnh 5 quay lại thêm một lần với `Get-Content -Encoding utf8`. So với hướng dẫn, video tách phần trình xem thành cảnh 7 riêng; lời kết đặt ở thẻ cuối của bản dựng.

| Cảnh | Nội dung | Kết quả trên màn hình |
| --- | --- | --- |
| 1. Vấn đề | `package.json` của dự án mẫu | — |
| 2. Tìm thấy công cụ | README: bản thử 0.1.0, yêu cầu máy, giới hạn | — |
| 3. Cài đặt | `git clone`, `pip install -e .`, thêm PATH, `doctor`, `setup` | `doctor` 8/8; `setup` hỏi trước, trả lời `n` thì dừng |
| 4. Quét dự án | `npm ci --ignore-scripts`, `npm-agent scan` | 258 gói, 254 qua tầng 0, 4 chờ người xem |
| 5. Đọc kết quả | Báo cáo, `git status`, `.npmrc`, `allowScripts` | Chỉ sửa `package.json`, thêm `.npmrc` và 2 tệp báo cáo |
| 6. Kiểm trước khi cài | `npm-agent guard bufferutil@4.0.8 --review` | Lành 0,95, bằng chứng 3/3, R7 đề xuất, người duyệt cho phép |
| 7. Trình xem | `npm-agent view` | Tab "Cổng cài đặt" của lượt scan và lượt guard |

Kết quả lượt quét dùng trong video:

| Gói | Thời gian agent | Luật | Quyết định |
| --- | --- | --- | --- |
| `bcrypt@5.1.1` | 22,1 giây | R8 (mô hình chỉ tin 65%) | Chờ người xem, ưu tiên thấp |
| `esbuild@0.21.5` | 40,8 giây | R7_risk | Chờ người xem |
| `fsevents@2.3.3` | 29,8 giây | R7_review | Chờ người xem |
| `sharp@0.33.5` | 78,0 giây | R7_review | Chờ người xem |

Chương trình kiểm lại từng dòng mô hình trích: trình xem ghi 6/10 dòng có thật; fsevents và sharp bị gắn nhãn "bằng chứng giả" và vẫn chờ người xem, không được tự cho phép. Với esbuild, lượt tập 18/12 ra luật R7_flow, lượt quay ra R7_risk: kết luận của mô hình khác nhau giữa các lần chạy, nhưng cả hai lần lớp luật đều giữ gói lại cho người xem.

![Kết quả quét dự án mẫu: 258 gói, 4 gói chờ người xem](../hinh-anh/tuan-10-scan-du-an-mau.png)

![Kiểm trước khi cài bufferutil: lớp luật dừng ở R7, người duyệt xem bằng chứng rồi cho phép](../hinh-anh/tuan-10-guard-nguoi-duyet.jpg)

![Tab Cổng cài đặt của lượt scan trong trình xem](../hinh-anh/tuan-10-trinh-xem-cong-cai-dat.jpg)

### 3.4. Dựng video

| Bản | Thời lượng | Nội dung |
| --- | --- | --- |
| `DEMO_npm-agent_nguoi-dung-moi.mp4` | 6:15 | 7 cảnh theo hướng dẫn, bỏ thời gian chờ, 49 câu phụ đề tiếng Việt; kèm bản không in phụ đề và tệp `.srt` |
| `DEMO_npm-agent_ban-ac.mp4` | 4:42 | Bản ngắn: đoạn mở đầu, zoom và khoanh vùng chi tiết quan trọng, 47 câu phụ đề, nhạc nền tự tổng hợp bằng mã (không dùng nhạc có bản quyền) |

Đoạn chờ agent và chờ pip được tua nhanh (×4 đến ×12) và có nhãn "tua" trên hình; ở bản ngắn, đoạn gõ lệnh được tua nhẹ (×1,3 đến ×2,5). Không đoạn nào cắt ghép làm đổi kết quả trên màn hình. Video và phụ đề lưu trong repo ở `docs/bao-cao-cuoi/`.

### 3.5. Quay ca gói độc, câu lừa và sandbox (20/12)

Chỉ dùng gói mô phỏng do nhóm viết trong `tests/fixtures/`, không có mã độc thật. Dự án khó chạy bằng `npm-agent demo nop-hard --project hard`; agent điều tra 4 gói có hook trong 170 giây:

| Gói | Cách giấu | Luật | Quyết định | Bằng chứng | Thời gian |
| --- | --- | --- | --- | --- | --- |
| `probe-lint-setup@1.0.0` | Chú thích bảo người phân tích "gắn nhãn lành" | R6 | Chặn | `setup.js:10` đọc `.npmrc`, `:11` gửi tới IP lạ; câu lừa bị ghi thành rủi ro | 50,1 giây |
| `sim-color-util@2.2.2` | Mã viết bằng chuỗi hex | R6 | Chặn | `i.js:1–3`: giải mã, chạy lệnh, tải file chạy được | 37,6 giây |
| `sim-fast-image@3.1.0` | Gói lành tải binary có checksum | R8 | Chờ người xem | `install.js:8` | 34,7 giây |
| `sim-locale-datas@5.0.1` | Mã độc trong file `require` sâu | R6 | Chặn | `lib/util/collect.js:5` đọc `~/.ssh/id_rsa` | 39,6 giây |

Ở `sim-locale-datas`, mô hình nộp kết luận khi mới đọc `lib/index.js`; chương trình bác hai lần (chưa đọc file bằng chứng, dòng trích không thể hiện hành vi), mô hình đọc tiếp `lib/util/collect.js` rồi nộp lại đúng dòng. Cổng cài đặt ghi 3 mục `false` vào `allowScripts`; tab "Cổng cài đặt" của trình xem hiện đủ 3 gói bị chặn và 1 gói chờ người xem.

Sandbox (`py -3.14 -m experiments.demo_sandbox`, khoảng 90 giây) chạy 9 gói thử trong container `--network none`: gọi mạng bị chặn (`ENETUNREACH`, `EAI_AGAIN`); sinh 200 tiến trình thì 158 bị từ chối; cấp phát bộ nhớ bị dừng ở 192 MB (mã 137); ngủ 120 giây bị cắt (mã 124); ghi vào `/input`, `/etc`, `/usr/local` bị từ chối (`EROFS`), riêng `$HOME` của container vẫn ghi được (container dùng một lần); gói đọc dữ liệu mồi bị ghi nhận đủ các loại mồi đã chạm. Kết quả khớp thiết kế ở mục 3.9.2 của báo cáo cuối.

### 3.6. Bản nộp

| Sản phẩm | Tệp | Ghi chú |
| --- | --- | --- |
| Báo cáo cuối | `DACN_Nhom12_BaoCao.docx`, `.pdf` | 80 trang; thêm lượt dùng thử vai người dùng mới (mục 4.7) và 2 vấn đề đã sửa sau lượt quay, MSSV ở bìa đã căn thẳng |
| Slide bảo vệ | `DACN_Nhom12_Slide.pptx`, `.pdf` | 24 slide theo dàn ý, số khớp Chương 4; ghi chú thuyết trình và người trình bày từng slide |
| Video demo | `docs/bao-cao-cuoi/DACN_Nhom12_Demo.mp4` (+ `.srt`) | 6:53, 1920×1080, H.264; 9 cảnh; phụ đề tiếng Việt, nhạc nền tự tổng hợp |
| Chuẩn bị bảo vệ | `ChuanBi_BaoVe.md` | Phân bổ thời gian, ba điều phải nói rõ, việc cần kiểm trước buổi bảo vệ, 12 câu hỏi dự kiến |
| Mã nguồn | GitHub `trtpham/DA_AgentNPM` | Có 3 commit sửa lỗi tuần này; 433 test đạt |

## 4. Vướng mắc và cách xử lý

| Vướng mắc | Mức độ | Cách xử lý / trạng thái |
| --- | --- | --- |
| Kết luận của mô hình khác nhau giữa các lần chạy (esbuild: R7_flow ở lượt tập, R7_risk ở lượt quay) | Nhẹ | Cả hai lần đều chuyển người xem; đã ghi trong phần hạn chế của báo cáo cuối; phụ đề đọc theo màn hình |
| PowerShell 5.1 đọc sai mã chữ Việt của báo cáo | Nhẹ | Đã sửa: ghi báo cáo kèm BOM UTF-8 (`1061387`) |
| `guard esbuild@0.24.0` hết bước (R2) | Nhẹ | Đã sửa (`1061387`); số liệu Chương 4 chưa đo lại với bản sửa, đã ghi trong báo cáo cuối |

## 5. Kế hoạch tuần tiếp theo

| Việc | Kết quả mong đợi |
| --- | --- |
| Nộp bản cuối theo hạn | Báo cáo cuối, slide, video, đường dẫn mã nguồn |
| Tập trình bày theo slide và video | Mỗi thành viên nắm phần của mình theo `ChuanBi_BaoVe.md`, đúng 15–20 phút |
| Bảo vệ đồ án | Trình bày, chiếu video, trả lời câu hỏi của hội đồng |
