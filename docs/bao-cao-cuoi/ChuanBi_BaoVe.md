# Chuẩn bị bảo vệ — Xây dựng AI Agent kiểm tra gói npm

Tài liệu tập trình bày theo slide `DACN_Nhom12_Slide.pptx` (24 slide) và video `DACN_Nhom12_Demo.mp4`. Lời nói chi tiết cho từng slide nằm trong `KichBan_ThuyetTrinh.md`; phần ghi chú (Notes) của file slide chỉ nhắc ngắn. Số liệu khớp Chương 4 và Kết luận của báo cáo cuối.

## 1. Phân bổ thời gian (cập nhật 22/12/2026: hai người trình bày)

Bạn Lê Đặng Thiên Phước không tham gia buổi trình bày; tên vẫn giữ trên bìa. Lời nói từng slide, bản 20 và 15 phút: `KichBan_ThuyetTrinh.md`. Demo trực tiếp: `HuongDan_Demo_HoiDong.md`.

| Phần | Slide | Người trình bày | Bản 20 phút | Bản 15 phút |
| --- | --- | --- | --- | --- |
| Mở đầu, bối cảnh, mục tiêu | 1–6 | Triết | 3:20 | 2:00 |
| Kiến trúc, công cụ, bằng chứng, luật, chống học vẹt | 7–12 | Triết | 3:30 | 2:30 |
| An toàn với mã độc, dữ liệu, thiết lập | 13–15 | Thiên | 2:00 | 1:20 |
| Kết quả dev, test, v2.1, lớn – nhỏ, ca sai, mở rộng | 16–21 | Thiên | 4:20 | 2:50 |
| Demo: video dự án thật, rồi chạy trực tiếp dự án có gói độc | 22 | Triết (Thiên bấm slide, canh giờ) | 6:00 | 4:30 |
| Hạn chế, kết quả theo mục tiêu | 23–24 | Triết | 1:10 | 1:00 |

## 2. Ba điều phải nói rõ

1. **Mô hình chỉ đề xuất.** Chương trình kiểm lại bằng chứng file:dòng và áp luật R1–R8; trên dự án thật, lệnh `npm-agent` mặc định không tự cho phép gói nào, người dùng quyết cuối.
2. **Nói thẳng điểm yếu.** GuardDog có F1 cao hơn agent ở dev và test v1; FPR của agent còn cao; trên test v2.1, cấu hình 9B cho phép 2 gói độc và cấu hình 0.8B cho phép 3 gói độc, đều qua R7.
3. **Nhãn do AI (Claude) rà soát, không có người kiểm chéo.** Mọi chỉ số là độ khớp với nhãn AI.

## 3. Kiểm tra trước buổi bảo vệ

| Việc | Cách kiểm |
| --- | --- |
| Slide mở được trên máy chiếu | Mở `DACN_Nhom12_Slide.pptx`; dự phòng bản `.pdf` |
| Video phát được | Mở `DACN_Nhom12_Demo.mp4` bằng trình phát mặc định; phụ đề in sẵn. Bản 20/12 có nhạc nền nhỏ; bản mới quay theo `KichBan_QuayVideo.md` không có nhạc |
| Demo trực tiếp | Làm theo `HuongDan_Demo_HoiDong.md`, mục 3: bật Docker trước 1 phút, làm nóng mô hình với `keep_alive` 3 giờ, `npm-agent doctor` ra 8/8 `[OK]`, mở sẵn trình xem |
| Video chiếu ở slide 22 | Bấm phát thử ngay trên máy chiếu, xem hình có giật không; để sẵn tệp video ngoài màn hình nền phòng khi slide không phát được |
| Lệnh dự phòng khi máy yếu | `py -3.14 -m experiments.demo_project bv-hard-1 A-LLM-X --project hard --replay --reports D:\demo\bao-ve --pace 0.03` (phát lại lượt 22/12, không gọi mô hình) |

Không chạy mã độc trước hội đồng: demo chỉ dùng dự án mẫu không có gói độc và các gói mô phỏng của nhóm trong `tests/fixtures/`.

## 4. Câu hỏi hội đồng có thể hỏi

| Câu hỏi | Trả lời ngắn |
| --- | --- |
| Vì sao không dùng GPT hoặc Claude trên đám mây? | Mã gói và secret không rời máy, đỡ chi phí, tái hiện được. Tầng 1 chỉ gửi `tên@phiên_bản` của gói có hook để tra OSV. |
| Mô hình nói "an toàn 95%" có tin được không? | Không tin trực tiếp: ECE 0,13–0,73, F1 không đổi theo ngưỡng. Quyết định do luật kiểm bằng chứng. |
| Nhãn có đáng tin không? | Nhãn do AI (Claude) rà soát, không độc lập; đã ghi ở mục 4.1.2 và 4.9. Hướng xử lý: người kiểm chéo một phần. |
| Vì sao agent thua GuardDog về F1? | GuardDog gần như không báo nhầm (FPR 0,011–0,028). Agent chuyển nhiều gói cho người xem; agent hơn ở Recall và bằng chứng file:dòng. |
| Agent có học vẹt theo tên gói không? | Đánh giá mù (L1), cặp gói đổi tên (L4), so sánh chỉ agent với + OSV; 45/50 gói ra đời sau mô hình vẫn bị bắt. |
| Kẻ tấn công biết luật R1–R8 thì sao? | Luật chỉ làm quyết định chặt hơn; mọi ca không chắc về người xem. Nhưng 5 gói độc lọt qua R7 trên test v2.1 (2 ở 9B, 3 ở 0.8B) cho thấy lớp luật chưa chặn được kết luận lành tự tin mà sai. |
| Vì sao mô hình 0.8B kém? | Khó trích đúng file:dòng (79/126 ca báo nhầm do R3), tự tin quá mức (ECE 0,71), chuyển 95% gói cho người xem. |
| Sandbox có tác dụng không? | Chưa bắt thêm gói nào; lượt sandbox không hoàn tất làm giảm số gói lành tự cho phép. Có ích làm bằng chứng hành vi thật. |
| Sao không chỉ dùng npm audit hay Socket? | Chúng chỉ biết gói đã bị báo cáo (npm audit Recall 0,642 trên test v1). Socket là cận trên vì tra sau khi mẫu công bố. Hướng hợp lý: dùng chúng làm lớp lọc nhanh, agent điều tra phần còn lại. |
| Video có cắt ghép kết quả không? | Không. Chỉ bỏ thời gian chờ và tua đoạn agent chạy, có nhãn "TUA" trên hình. |
| Dùng thử thực tế có lỗi gì không? | Lượt dùng thử vai người dùng mới (18–20/12) phát hiện 3 lỗi ở lớp áp dụng quyết định và 2 vấn đề nhỏ (PowerShell 5.1 hiển thị sai chữ Việt, một lần agent hết bước), đều đã sửa kèm test (433 test đạt). Bản sửa lệnh đọc file đổi hành vi agent sau khi chốt số nên số liệu Chương 4 chưa đo lại; đã ghi ở mục 4.7. |
| Vì sao mặc định không tự cho phép gói nào? | Trên dev, FPR cao và có gói đáng ngờ lọt qua R7; với dự án thật, chi phí một lần cho phép nhầm lớn hơn chi phí người duyệt xem thêm vài gói. |
