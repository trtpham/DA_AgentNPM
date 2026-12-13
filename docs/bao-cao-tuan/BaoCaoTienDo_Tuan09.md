# Báo cáo tiến độ tuần 09 — AI Agent kiểm tra gói npm

**Thành viên:** Lê Đặng Thiên Phước · Phạm Minh Triết · Nguyễn Đình Thiên

**Giai đoạn:** Hoàn thiện đồ án · **Thời gian:** 07–13/12/2026 · **Ngày cập nhật:** 13/12/2026

## 1. Tóm tắt tuần

Tuần 9 hoàn thiện các sản phẩm nộp: báo cáo cuối, slide bảo vệ, kịch bản video và bản nộp. Tuần này không chạy thêm thực nghiệm trên tập test; mọi số trong báo cáo cuối lấy từ các lượt chạy đã ghi ở tuần 7 và 8. Việc kỹ thuật duy nhất là thử cổng cài đặt trên npm 12.

| Việc | Kết quả | Trạng thái |
| --- | --- | --- |
| Báo cáo cuối | 79 trang, đủ Bảng 4.1–4.26; thêm mục 3.10, 4.8.4, 4.8.5 | Hoàn thành |
| Slide bảo vệ | 22 slide; cập nhật slide 17, 21, 22 | Hoàn thành |
| Thử cổng cài đặt trên npm 12 | 3/3 gói thử đúng kỳ vọng trên npm 12.2.3 | Hoàn thành |
| Kịch bản và hướng dẫn quay video | Kịch bản 8 cảnh, hướng dẫn từng bước | Hoàn thành |
| Video demo | Quay theo hướng dẫn, cắt còn 9–11 phút | Đang làm |
| Chốt bản nộp | Báo cáo, slide, video, mã nguồn | Đang làm |

## 2. Đối chiếu kế hoạch và góp ý

| Kế hoạch tuần 9 | Kết quả |
| --- | --- |
| Chạy test trên bộ dữ liệu mới, tập gói ra đời sau mô hình, so sánh với công cụ có sẵn | Đã làm xong ở tuần 8 trên `labels-v2.1` (xem báo cáo tuần 8) |
| Hoàn thiện báo cáo cuối và slide | Hoàn thành (mục 3.1, 3.2) |
| Chuẩn bị video demo và bản nộp | Kịch bản xong; video và bản nộp đang làm |

## 3. Kết quả chi tiết

### 3.1. Báo cáo cuối

Báo cáo cuối dài 79 trang, có đủ Bảng 4.1–4.26. Các phần thêm hoặc sửa trong tuần:

- **Mục 3.10:** cổng cài đặt cho dự án thật và bản phát hành thử 0.1.0.
- **Mục 4.8.4:** kết quả test `labels-v2.1` (Bảng 4.23–4.25).
- **Mục 4.8.5:** chính sách hướng sản phẩm, đo trên tập dev (Bảng 4.26).
- **Kết luận:** cập nhật đối chiếu mục tiêu, hạn chế và hướng phát triển.

| Chương | Nội dung chính |
| --- | --- |
| 3 | Kiến trúc agent, 4–14 công cụ chỉ đọc, kiểm tra bằng chứng 3 mức, luật R1–R8, chống học vẹt và câu lừa, container cách ly và sandbox, cổng cài đặt, bản phát hành thử 0.1.0 |
| 4 | Dev/test `labels-v1`; so sánh với GuardDog, npm audit, Socket; phân tích ca sai; học vẹt và câu lừa; sandbox; demo và giao diện; `labels-v2.1` và fine-tune 0.8B; test `labels-v2.1` và 50 gói ra đời sau mô hình; chính sách hướng sản phẩm; các yếu tố ảnh hưởng tới tính hợp lệ |
| Kết luận | Đối chiếu 5 mục tiêu, hạn chế, hướng phát triển |

### 3.2. Slide bảo vệ

Bộ slide có 22 slide. Slide 17 thêm kết quả `labels-v2.1`. Slide 21 thêm demo dự án giống thật, cổng cài đặt, bản phát hành thử và chính sách hướng sản phẩm. Slide 22 cập nhật hạn chế.

### 3.3. Thử cổng cài đặt trên npm 12

**Mục đích:** kiểm tra npm 12 có hiểu đúng trường `allowScripts` do cổng cài đặt ghi hay không. Máy thực nghiệm dùng npm 11.6.2 nên trước đó định dạng mới chỉ được đối chiếu với tài liệu.

**Cách làm:** chạy trong container `node:22` với npm 12.2.3 và một registry cục bộ (Verdaccio). Nhóm tự viết 3 gói thử vô hại; script `postinstall` của mỗi gói chỉ ghi một tệp đánh dấu trong chính thư mục gói. Cổng cài đặt ghi quyết định: duyệt gói thứ nhất, chặn gói thứ hai, để gói thứ ba chờ người xem. Sau đó cài lại dự án.

| Gói | Quyết định | `allowScripts` | Script cài đặt |
| --- | --- | --- | --- |
| gate-ok@1.0.0 | Duyệt | `"gate-ok@1.0.0": true` | Chạy |
| gate-bad@1.0.0 | Chặn | `"gate-bad": false` | Bị chặn |
| gate-pending@1.0.0 | Chờ người xem | Không ghi | Bị chặn; npm 12 báo chưa được `allowScripts` bao phủ |

**Kết quả:** cả 3 gói đúng kỳ vọng. Kịch bản, gói thử và nhật ký lưu trong `docs/danh-gia/npm12/`; báo cáo cuối đã cập nhật mục 3.10, hạn chế và Kết luận theo kết quả này.

### 3.4. Kịch bản và hướng dẫn quay video

Kịch bản gồm 8 cảnh: dự án giống thật có người duyệt và cổng cài đặt, một tuần sau (bộ nhớ quyết định và so phiên bản), chặn trước khi cài, dự án khó, trình xem, sandbox, mở đầu và kết. Hướng dẫn ghi rõ tên lượt chạy, lệnh, câu trả lời ở bước người duyệt, cách xử lý sự cố và phương án phát lại.

## 4. Vướng mắc và cách xử lý

| Vướng mắc | Mức độ | Cách xử lý / trạng thái |
| --- | --- | --- |
| Docker Desktop không khởi động được engine ngày 12/12 (báo tiến trình còn sót) | Nhẹ | Đã xử lý bằng "Stop processes" rồi mở lại |
| `allowScripts` mới thử trên 3 gói thử vô hại, chưa thử trên dự án thật dùng npm 12 | Nhẹ | Ghi trong phần hạn chế và hướng phát triển của báo cáo cuối |
| Chính sách hướng sản phẩm mới có số trên tập dev | Nhẹ | Ghi rõ trong báo cáo; cần tập test mới để có số test hợp lệ |

## 5. Kế hoạch tuần tiếp theo

| Việc | Kết quả mong đợi |
| --- | --- |
| Quay và dựng video demo | `DACN_Nhom12_Demo.mp4`, 9–11 phút |
| Chốt bản nộp | Báo cáo cuối (docx/pdf), slide, video, mã nguồn trên GitHub |
