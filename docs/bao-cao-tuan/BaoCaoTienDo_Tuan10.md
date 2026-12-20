# Báo cáo tiến độ tuần 10 — AI Agent kiểm tra gói npm

**Thành viên:** Lê Đặng Thiên Phước · Phạm Minh Triết · Nguyễn Đình Thiên

**Giai đoạn:** Demo và bàn giao · **Thời gian:** 14–20/12/2026 · **Ngày cập nhật:** 20/12/2026

## 1. Tóm tắt tuần

Tuần 10 thử công cụ đúng như một người dùng mới sẽ dùng: tải bản trên GitHub về máy, làm theo README, quét một dự án web và kiểm một gói trước khi cài. Lượt tập (18/12) và lượt quay (20/12) phát hiện 6 vấn đề: 3 lỗi mã đã sửa và có test, 1 vấn đề sửa bằng tài liệu, 2 vấn đề ghi nhận. Video vai người dùng mới đã quay và dựng xong. Video theo kịch bản 8 cảnh (dự án mô phỏng có gói độc, sandbox) chưa quay. Luật R1–R8, ngưỡng, prompt và các số liệu trong báo cáo cuối không đổi.

| Việc | Kết quả | Trạng thái |
| --- | --- | --- |
| Hướng dẫn demo vai người dùng mới, tập trọn một lượt | 7 cảnh; tập ngày 18/12 trên bản clone mới từ GitHub | Hoàn thành |
| Sửa lỗi phát hiện khi tập và khi quay | 3 lỗi mã đã sửa, thêm 4 test; 432 test đạt, 18 bỏ qua | Hoàn thành |
| Quay video vai người dùng mới | 7 đoạn quay; quay lại cảnh 4–7 sau khi sửa lỗi | Hoàn thành |
| Dựng video | Bản đầy đủ 6:15 có phụ đề; bản ngắn 4:42 có phụ đề và nhạc nền | Hoàn thành |
| Video theo kịch bản 8 cảnh (ca gói độc, câu lừa, sandbox) | Chưa quay | Chưa làm |
| Chốt bản nộp | Báo cáo cuối và dàn ý slide đã có trên GitHub; commit sửa lỗi chưa đẩy | Đang làm |

## 2. Đối chiếu kế hoạch và góp ý

| Kế hoạch tuần 10 | Kết quả |
| --- | --- |
| Quay và dựng video demo theo kịch bản 8 cảnh, 9–11 phút | Chưa quay theo kịch bản 8 cảnh. Đã quay và dựng video vai người dùng mới trên dự án giống thật (mục 3.3, 3.4) |
| Demo ba ca: gói lành, gói độc, gói độc có câu lừa | Video mới chỉ có ca gói lành, vì dự án mẫu không có gói độc. Ca gói độc và câu lừa nằm trong kịch bản 8 cảnh, chưa quay |
| Demo chạy ổn định dưới 5 phút; kết luận có file/dòng; quyết định qua luật cứng; không có secret thật | Đạt với video mới: quét 258 gói mất 3–4 phút, kiểm 1 gói khoảng 20 giây, video ngắn dài 4:42; kết luận nào cũng trích file:dòng và đi qua lớp luật (4/10 dòng trích không khớp, đã bị phát hiện, xem mục 3.3); dự án mẫu không chứa secret |
| Chốt bản nộp (báo cáo cuối, slide, video, mã nguồn) | Đang làm (mục 4) |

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

### 3.2. Lỗi phát hiện khi tập và khi quay

| Lỗi | Phát hiện | Ảnh hưởng | Cách sửa | Trạng thái |
| --- | --- | --- | --- | --- |
| `npm-agent scan` chạy từ thư mục dự án báo `FileNotFoundError: experiments\configs\A-LLM-X.yaml` | Tập 18/12 | Người dùng mới không quét được dự án của mình | Neo đường dẫn cấu hình vào thư mục mã (`experiments/run_batch.py`), thêm 1 test | Đã sửa (`eda3070`) |
| `pip install` đặt lệnh `npm-agent` ở thư mục chưa có trong PATH | Tập 18/12 | Gõ lệnh thì Windows không nhận | README thêm cách thêm PATH và cách chạy `py -3.14 -m experiments.cli` | Đã sửa tài liệu |
| `guard` ghi bộ đệm vào `reports/scan-cache` tính theo thư mục đang đứng | Quay 20/12 | Tạo thư mục `reports/` ngay trong dự án người dùng | `experiments/npm_guard.py` đặt bộ đệm cạnh thư mục `reports` của công cụ, giống `scan`; thêm 1 test | Đã sửa (`bd026b4`) |
| Tab "Cổng cài đặt" của trình xem trống với lượt `scan` và `guard` | Quay 20/12 | Không xem được quyết định trong trình xem | Sau khi ghi quyết định, `scan_project` và `npm_guard` chép `npm-agent-report.json/.md` vào thư mục lượt chạy; thêm 2 test | Đã sửa (`bd026b4`) |
| PowerShell 5.1 đọc `npm-agent-report.md` bằng `Get-Content` ra chữ Việt lỗi mã | Quay 20/12 | Báo cáo hiện ký tự lạ | Dùng `Get-Content -Encoding utf8` | Chưa sửa mã |
| `guard esbuild@0.24.0`: mô hình lặp đọc file quá 150 dòng rồi hết bước (R2) | Tập 18/12 | Gói không có kết luận, chờ người xem | Chưa sửa: đổi thông báo lỗi của công cụ đọc file sẽ đổi hành vi agent sau khi đã chốt số | Ghi nhận |

Kiểm thử sau khi sửa: `py -3.14 -m pytest -q` cho 432 đạt, 18 bỏ qua. 3 test mới của `bd026b4` thất bại trên mã cũ và đạt sau khi sửa. Hai bản sửa chỉ chạm đường sản phẩm (`npm-agent scan`/`guard`); lõi agent và số liệu thực nghiệm không đổi.

### 3.3. Quay video vai người dùng mới (20/12)

Quay trên máy thật, từ bản clone mới trên GitHub. Gói của dự án mẫu được tải bằng `npm ci --ignore-scripts`, không script cài đặt nào chạy trên máy thật. Sau khi sửa 2 lỗi của `bd026b4`, cảnh 4–7 được quay lại bằng mã mới để trình xem khớp với lượt quét; cảnh 5 quay lại thêm một lần với `Get-Content -Encoding utf8`. So với hướng dẫn, video tách phần trình xem thành cảnh 7 riêng; lời kết đặt ở thẻ cuối của bản dựng.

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

Đoạn chờ agent và chờ pip được tua nhanh (×4 đến ×12) và có nhãn "tua" trên hình; ở bản ngắn, đoạn gõ lệnh được tua nhẹ (×1,3 đến ×2,5). Không đoạn nào cắt ghép làm đổi kết quả trên màn hình. Video lưu ngoài repo vì dung lượng lớn, nộp cùng bản cuối.

## 4. Vướng mắc và cách xử lý

| Vướng mắc | Mức độ | Cách xử lý / trạng thái |
| --- | --- | --- |
| Chưa có video ca gói độc và câu lừa (kịch bản 8 cảnh) | Trung bình | Quay tuần tới bằng `npm-agent demo` trên dự án mô phỏng; nếu máy chậm thì dùng bản phát lại đã chuẩn bị |
| Kết luận của mô hình khác nhau giữa các lần chạy (esbuild: R7_flow ở lượt tập, R7_risk ở lượt quay) | Nhẹ | Cả hai lần đều chuyển người xem; đã ghi trong phần hạn chế của báo cáo cuối; phụ đề đọc theo màn hình |
| Commit sửa lỗi `bd026b4` chưa đẩy lên GitHub; bản trên GitHub vẫn còn 2 lỗi đã sửa ở mục 3.2 | Nhẹ | Đẩy khi chốt bản nộp |
| PowerShell 5.1 đọc sai mã chữ Việt của báo cáo | Nhẹ | Dùng `Get-Content -Encoding utf8`; có thể ghi báo cáo kèm BOM |
| `guard esbuild@0.24.0` hết bước (R2) | Nhẹ | Ghi nhận; không đổi hành vi agent sau khi đã chốt số |

## 5. Kế hoạch tuần tiếp theo

| Việc | Kết quả mong đợi |
| --- | --- |
| Quay ca gói độc và câu lừa (dự án mô phỏng, sandbox) | Đoạn video bổ sung cho video demo |
| Đẩy commit sửa lỗi, chốt bản nộp | Mã nguồn trên GitHub khớp video; báo cáo cuối, slide, video `DACN_Nhom12_Demo.mp4` |
| Chuẩn bị bảo vệ | Tập trình bày theo slide và video |
