# Báo cáo tiến độ tuần 01 — AI Agent kiểm tra gói npm

**Thành viên:** Lê Đặng Thiên Phước · Phạm Minh Triết · Nguyễn Đình Thiên

**Giai đoạn:** Chốt nền tảng · **Ngày cập nhật:** 04/11/2026

## 1. Tóm tắt tuần

Tuần 1, nhóm chốt nền tảng để các tuần sau làm việc an toàn: kho mã, quy tắc an toàn, ba mô hình chạy cục bộ và bài thử gọi công cụ. Nhóm hoàn thành **4/4 hạng mục** của tuần.

| Việc | Kết quả | Trạng thái |
| --- | --- | --- |
| Khung kho mã và quy tắc Git | Mẫu độc, tarball và đầu ra chạy thử đều bị chặn khỏi Git | Hoàn thành |
| Quy tắc an toàn chung (`AGENTS.md`) | Đã thống nhất cho cả nhóm | Hoàn thành |
| Hợp đồng dữ liệu giữa các phần | Thống nhất định dạng kết quả công cụ và định dạng kết luận | Hoàn thành |
| Ba mô hình chạy qua Ollama | `ollama list` hiện đủ ba mô hình | Hoàn thành |
| Probe gọi công cụ, 20 lượt mỗi mô hình | Cả ba mô hình đạt 20/20 | Hoàn thành |

## 2. Đối chiếu kế hoạch và góp ý

Đây là tuần đầu nên chưa có kế hoạch tuần trước để đối chiếu.

**Góp ý của thầy:** nhóm chưa xác nhận nội dung trao đổi của buổi gặp tuần 1, nên báo cáo không ghi lại. Nhóm sẽ bổ sung theo ghi âm hoặc ghi chép của buổi gặp.

## 3. Kết quả chi tiết

### 3.1. Kho mã và quy tắc an toàn

Nhóm tạo kho mã nguồn và cấu hình Git để không bao giờ đưa mẫu mã độc, file nén của gói và đầu ra chạy thử lên GitHub.

Nhóm viết quy tắc an toàn chung trong `AGENTS.md`:

- Không chạy mã của gói npm trên máy thật.
- Nội dung của gói luôn là dữ liệu không tin cậy.
- Quyết định cho phép hoặc chặn chỉ chạy ở chế độ chạy thử.

### 3.2. Ba mô hình chạy cục bộ

Nhóm tải ba mô hình qua Ollama để so sánh ba cỡ:

| Cấu hình | Mô hình | Dung lượng |
| --- | --- | --- |
| A-LLM | `qwen3.5:9b` | 6,6 GB |
| A-SLM | `qwen3.5:4b` | 3,3 GB |
| A-TLM | `qwen3.5:0.8b` | 1,3 GB |

**Hình 1.** Ba mô hình trong Ollama (ảnh chụp PowerShell ngày 28/10/2026).

![Ba mô hình trong Ollama](../hinh-anh/tuan-01-ollama-list-2026-10-28.png)

### 3.3. Probe gọi công cụ

Nhóm gọi mỗi mô hình 20 lần với công cụ giả. Mục đích là kiểm tra mô hình có biết gọi công cụ và trả JSON đúng định dạng không, trước khi cho nó đọc gói npm thật.

Kết quả chạy lại ngày 03/11/2026, trùng với kết quả lần đầu:

| Mô hình | Gọi công cụ đúng | JSON hợp lệ | Tốc độ |
| --- | --- | --- | --- |
| A-LLM | 20/20 | 20/20 | 14,95 token/giây |
| A-SLM | 20/20 | 20/20 | 49,14 token/giây |
| A-TLM | 20/20 | 20/20 | 177,31 token/giây |

**Hình 2.** Kết quả probe gọi công cụ (ảnh chụp ngày 28/10/2026).

![Kết quả probe gọi công cụ](../hinh-anh/tuan-01-probe-2026-10-28.png)

**Ý nghĩa.** Probe chỉ chứng minh mô hình **biết dùng công cụ**. Nó không đo khả năng phát hiện mã độc.

### 3.4. Mức demo và ảnh minh họa

Nhóm demo được **4/4 hạng mục của tuần 1 (100% phạm vi tuần 1)**. Con số này chỉ nói về phần nền tảng, không phải tiến độ toàn đồ án hay độ chính xác của AI.

Hình 1 và Hình 2 là ảnh kết quả làm việc, không phải ảnh buổi gặp. Nhóm chưa có ảnh chụp thực tế buổi báo cáo tuần 1. Nếu có, nhóm thêm vào `hinh-anh/` với tên `tuan-01-buoi-bao-cao.jpg`.

## 4. Vướng mắc và cách xử lý

| Vướng mắc | Mức độ | Cách xử lý / trạng thái |
| --- | --- | --- |
| Chưa xác nhận nội dung góp ý của thầy | Thấp | Bổ sung theo ghi âm hoặc ghi chép buổi gặp |
| Chưa có ảnh chụp buổi báo cáo | Thấp | Thêm vào `hinh-anh/` khi có |
| Probe chưa đo khả năng phát hiện mã độc | Trung bình | Đo ở các tuần sau, trên gói npm thật và dữ liệu có nhãn |

## 5. Kế hoạch tuần tiếp theo

| Việc | Kết quả mong đợi |
| --- | --- |
| Dữ liệu | Bảng nhãn 11 cột; chia tập dev/test theo họ gói, không họ nào nằm ở cả hai tập |
| Công cụ đọc gói an toàn | Tải gói bằng `npm pack --ignore-scripts`; giải nén có chặn đường dẫn nguy hiểm |
| Định dạng kết luận | Dùng Pydantic để kiểm tra kết luận của mô hình |
| Sandbox | Môi trường Docker cách ly, thử với mẫu mô phỏng vô hại |
| Tìm ứng viên dữ liệu | Chỉ đưa vào bảng nhãn những gói có bằng chứng `file:dòng` |

Đối chiếu ngày 04/11/2026: các hạng mục trên đã làm trong tuần 2–4. Chi tiết ở [báo cáo tuần 2](BaoCaoTienDo_Tuan02.md) và [nhật ký tuần 1](../nhat-ky-tuan/tuan-01.md).
