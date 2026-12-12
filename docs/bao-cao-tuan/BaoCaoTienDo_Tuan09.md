# Báo cáo tiến độ tuần 09 — Agent kiểm tra gói npm

**Thành viên:** Lê Đặng Thiên Phước · Phạm Minh Triết · Nguyễn Đình Thiên

**Giai đoạn:** Hoàn thiện đồ án: báo cáo cuối, slide, video demo, bản nộp · **Thời gian:** 07–13/12/2026 · **Ngày cập nhật:** 12/12/2026 · **Nghiệm thu:** TV2 Phạm Minh Triết (PO)

> Tuần 9 không chạy thêm thực nghiệm trên tập test. Mọi số trong báo cáo cuối lấy từ các lượt chạy đã ghi ở báo cáo tuần 7 và 8; chính sách mới chỉ được đo trên tập dev.

## 1. Nội dung buổi báo cáo tuần

### 1.1. Tóm tắt

| Việc | Kết quả | Trạng thái |
| --- | --- | --- |
| Đối chiếu kế hoạch tuần 9 ban đầu | Các đầu việc dự kiến (chạy test bộ dữ liệu mới, tập sau mốc thời gian, so sánh công cụ có sẵn) đã làm xong ở tuần 8 trên `labels-v2.1` | Hoàn thành (tuần 8) |
| Báo cáo cuối | Thêm mục 3.10 (cổng cài đặt, bản phát hành thử), mục 4.8.4 (test `labels-v2.1`, Bảng 4.23–4.25), mục 4.8.5 (chính sách hướng sản phẩm, Bảng 4.26); cập nhật Kết luận, hạn chế, hướng phát triển. Bản dựng 79 trang | Hoàn thành |
| Slide bảo vệ | Slide 17 thêm kết quả `labels-v2.1`; slide 21 thêm demo dự án giống thật, cổng cài đặt, bản phát hành thử và chính sách hướng sản phẩm; slide 22 cập nhật hạn chế | Hoàn thành |
| Kịch bản và hướng dẫn quay video | Kịch bản 8 cảnh, hướng dẫn từng bước (tên lượt, lệnh, câu trả lời ở bước người duyệt, xử lý sự cố, phương án phát lại) | Hoàn thành |
| Video demo | Quay theo hướng dẫn, cắt còn 9–11 phút | Đang làm |
| Thử cổng cài đặt trên npm 12 | Chạy trong container `node:22` với npm 12.2.3 và registry cục bộ, 3 gói thử vô hại: gói được duyệt chạy `postinstall`, gói bị chặn và gói chờ duyệt không chạy; npm 12 liệt kê gói chờ duyệt là chưa được `allowScripts` bao phủ. Kịch bản và nhật ký trong `docs/danh-gia/npm12/`; báo cáo cuối đã cập nhật | Hoàn thành |
| Chốt bản nộp | Đổi tên file báo cáo, kiểm bìa và mục lục, xuất docx/pdf | Đang làm |

### 1.2. Các phần đã có trong báo cáo cuối

| Chương | Nội dung chính |
| --- | --- |
| 3 | Kiến trúc agent, 4–14 công cụ chỉ đọc, kiểm tra bằng chứng 3 mức, luật R1–R8, chống học vẹt và câu lừa, container cách ly và sandbox, cổng cài đặt cho dự án thật, bản phát hành thử 0.1.0 |
| 4 | Dev/test `labels-v1`; so sánh với GuardDog, npm audit, Socket; phân tích ca sai; thử học vẹt và câu lừa; sandbox trong agent; demo và giao diện; `labels-v2.1` và fine-tune 0.8B; test `labels-v2.1` và 50 gói ra đời sau mô hình; chính sách hướng sản phẩm trên dev; các yếu tố ảnh hưởng tới tính hợp lệ |
| Kết luận | Đối chiếu 5 mục tiêu, hạn chế, hướng phát triển |

## 2. Mức độ hoàn thành kế hoạch tuần 9

| Hạng mục | Trạng thái | Ghi chú |
| --- | --- | --- |
| Hoàn thiện báo cáo cuối | **Hoàn thành** | 79 trang, đủ Bảng 4.1–4.26 |
| Hoàn thiện slide | **Hoàn thành** | 22 slide |
| Video demo | **Đang làm** | Theo `docs/ban-giao/HUONG_DAN_QUAY_07-12-2026.md` |
| Thử npm 12 | **Hoàn thành** | 3/3 gói đúng kỳ vọng trên npm 12.2.3 |
| Bản nộp | **Đang làm** | Sau khi có video |

## 3. Vướng mắc

| Vướng mắc | Mức độ | Hướng xử lý |
| --- | --- | --- |
| Docker Desktop không khởi động được engine ngày 12/12 (báo tiến trình còn sót) | Nhẹ | Đã xử lý bằng "Stop processes" rồi mở lại |
| `allowScripts` mới thử trên 3 gói thử vô hại, chưa thử trên dự án thật dùng npm 12 | Nhẹ | Ghi trong phần hạn chế và hướng phát triển của báo cáo cuối |
| Chính sách hướng sản phẩm mới có số trên tập dev | Nhẹ | Ghi rõ trong báo cáo; cần tập test mới để có số test hợp lệ |

## 4. Kế hoạch còn lại trước khi nộp

| Việc | Kết quả |
| --- | --- |
| Quay và dựng video demo | `DACN_Nhom12_Demo.mp4`, 9–11 phút |
| Chốt bản nộp | Báo cáo cuối (docx/pdf), slide, video, mã nguồn trên GitHub |
