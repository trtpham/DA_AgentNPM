# Báo cáo tiến độ tuần 02 — AI Agent kiểm tra gói npm

**Thành viên:** Lê Đặng Thiên Phước · Phạm Minh Triết · Nguyễn Đình Thiên

**Giai đoạn:** Dữ liệu và hợp đồng công cụ · **Thời gian:** báo cáo ngày 25/10/2026 · **Ngày cập nhật:** 04/11/2026

## 1. Tóm tắt tuần

Tuần 2, nhóm chuẩn bị dữ liệu và xây các phần đầu tiên để kiểm tra gói npm. Nhóm có danh sách **450 gói ứng viên** kèm nguồn, nhưng chưa xác nhận gói nào lành hay độc tại buổi báo cáo.

| Việc | Kết quả | Trạng thái |
| --- | --- | --- |
| Tìm ứng viên dữ liệu | 450 gói kèm nguồn trong `public_candidates_450.csv` | Hoàn thành |
| Đọc gói mẫu an toàn | Đọc thông tin gói mà không chạy mã gói trên máy | Hoàn thành |
| Thử môi trường cách ly | Đã có kết quả thử để demo | Hoàn thành |
| Đối chiếu metadata 450 ứng viên | 445 gói còn thông tin phát hành, 5 gói không còn (cập nhật 04/11) | Hoàn thành |
| Bảng nhãn có bằng chứng | 76 dòng, mỗi dòng có nguồn và `file:dòng` (cập nhật 04/11) | Hoàn thành |
| Kiểm chéo nhãn | Đã chuẩn bị phiếu, chưa có kết quả | Đang làm |
| Đánh giá đúng/sai trên dữ liệu có nhãn | Chờ bộ nhãn đã kiểm chéo | Chưa làm |

## 2. Đối chiếu kế hoạch và góp ý

**Kế hoạch tuần 1 đề ra:**

- Bảng nhãn 11 cột, chia dev/test theo họ gói: đã có bảng 76 dòng chia theo họ (mục 3.3).
- Công cụ đọc gói an toàn: đã demo đọc gói mẫu không chạy mã (mục 3.2).
- Sandbox Docker với mẫu vô hại: đã có kết quả thử (mục 3.2).
- Chỉ nhận gói có bằng chứng `file:dòng`: bảng nhãn tuân thủ quy tắc này.

**Góp ý của thầy:** theo ghi nhận của nhóm, góp ý chính là **cần tiếp tục tìm và hoàn thiện dữ liệu**. Nhóm đã tăng số ứng viên lên 450 gói và lập bảng 76 nhãn có bằng chứng. Bước còn lại là kiểm chéo nhãn.

## 3. Kết quả chi tiết

### 3.1. Danh sách 450 gói ứng viên

Nhóm tổng hợp **450 gói** kèm nguồn để xem xét tiếp. Tại buổi báo cáo, nhóm chưa xác nhận gói nào lành hoặc độc. Vì vậy chưa thể dùng 450 gói này để đánh giá độ chính xác.

![Hình 1 — danh sách ứng viên trong VS Code, các gói chưa có nhãn được kiểm tra chéo](../hinh-anh/tuan-02-ung-vien-vscode.png)

*Hình 1: Màn hình VS Code khi nhóm mở `public_candidates_450.csv`. Các dòng đang hiển thị vẫn là `unlabeled`; đây là ảnh kết quả làm việc, không phải ảnh chụp lúc báo cáo.*

Sau buổi báo cáo, nhóm đối chiếu metadata cả 450 ứng viên theo **25 batch × 18 gói**. Kết quả: **445 gói** còn thông tin phát hành, **5 gói** không còn. Danh sách này vẫn chỉ là **ứng viên**, không tự trở thành nhãn.

### 3.2. Mức demo tại buổi báo cáo

Nhóm trình bày được khoảng **75% nội dung dự kiến của tuần 2**. Con số này chỉ tính trong phạm vi tuần 2, không phải tiến độ toàn đồ án.

Phần đã demo:

- Danh sách gói đã tìm được.
- Cách hệ thống đọc một gói mẫu mà không chạy mã gói trên máy.
- Kết quả thử trong môi trường cách ly.

Phần chưa demo được: đánh giá đúng/sai trên bộ dữ liệu đã kiểm tra nhãn.

Nhóm không có ảnh chụp thực tế buổi báo cáo. Nhóm có file ghi âm buổi trao đổi và có thể cung cấp khi cần. Hình 1 chỉ minh họa kết quả làm việc.

### 3.3. Bảng nhãn có bằng chứng (cập nhật 04/11/2026)

Bảng nhãn có **76 dòng: 20 lành, 2 nghi vấn, 54 độc hại**. Mỗi dòng có nguồn và vị trí `file:dòng`. Tập dev/test chia theo họ gói, không họ nào nằm ở cả hai tập.

Nhóm chuẩn bị kiểm chéo theo 4 lượt:

- **Phiếu kiểm tra chéo:** 4 phiếu cho 4 lượt (20 + 18 + 18 + 20 = 76 dòng) trong `data/review_rounds/`.
- **Công cụ kiểm tra phiếu** từ chối phiếu khi: người duyệt chính là người gán nhãn, thiếu ngày, hoặc thiếu lý do loại dòng.
- **Bằng chứng cho người kiểm tra:** đủ 4 lượt. Gói được đọc tĩnh trong container dùng một lần, mẫu độc không chạm máy thật.
- **Kiểm tra tự động:** 76/76 dòng không có lỗi. Tên và phiên bản đúng, hash đúng, dòng trích dẫn có trong file.

Kiểm chéo nhãn là bước bắt buộc trước khi chốt **bộ nhãn v1** và tính Recall/F1. Hiện đã chuẩn bị phiếu, chưa có kết quả.

## 4. Vướng mắc và cách xử lý

| Vướng mắc | Mức độ | Cách xử lý / trạng thái |
| --- | --- | --- |
| Chưa xác nhận gói nào lành hay độc trong 450 ứng viên | Cao | Lập bảng 76 nhãn có bằng chứng; chờ kiểm chéo |
| Chưa có kết quả kiểm chéo nhãn | Cao | Đã chuẩn bị 4 phiếu và bằng chứng; chưa có kết quả |
| Tập `test` ít đa dạng | Trung bình | Bổ sung họ và chiến dịch mới trước khi chạy tập test |
| Không có ảnh chụp buổi báo cáo | Thấp | Có file ghi âm, cung cấp khi cần |

**Giới hạn của tập `test`.** Tập `test` hiện chủ yếu gồm một chiến dịch mã độc (`mut-4831`) và một họ gói lành (`esbuild`). Các phiên bản cùng họ không độc lập với nhau. Vì vậy số mẫu "thật sự khác nhau" gần với số họ (3) hơn là số dòng (28). Nhóm sẽ bổ sung họ và chiến dịch mới **trước** khi chạy tập test, không đổi cách chia sau khi đã xem kết quả.

## 5. Kế hoạch tuần tiếp theo

| Việc | Kết quả mong đợi |
| --- | --- |
| Tuần 3: chọn 20–30 gói để kiểm tra kỹ | Không chạy thử cả 450 gói; gói thiếu bằng chứng giữ trạng thái chờ |
| Tuần 3: Phạm Minh Triết đối chiếu nguồn và nhãn | Mỗi nhãn có nguồn được đối chiếu |
| Tuần 3: Lê Đặng Thiên Phước loại gói trùng, bổ sung gói đối chứng | Danh sách không trùng, có gói đối chứng |
| Tuần 3: Nguyễn Đình Thiên kiểm tra môi trường chạy cách ly | Tiếp tục thử với mẫu mô phỏng vô hại |
| Tuần 4: đánh giá agent trên dữ liệu đáng tin | So sánh ba mô hình trên cùng tập dữ liệu |
| Tuần 4: bổ sung công cụ hỗ trợ | Ghi lại các ca nhận định sai để điều chỉnh |

Việc thử nghiệm vẫn ưu tiên môi trường an toàn, chưa chạy hàng loạt trên 450 gói.

**Định hướng chung:** ưu tiên **dữ liệu đúng và có thể kiểm tra lại** hơn là tăng số lượng. Mục tiêu là biến danh sách ứng viên thành bộ dữ liệu có nhãn rõ ràng, rồi mới đo kết quả và mở rộng quy mô. Mã nguồn, dữ liệu và báo cáo tuần 02 đã cập nhật trên GitHub.
