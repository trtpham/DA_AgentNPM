# Báo cáo tiến độ tuần 04 — AI Agent kiểm tra gói npm

**Thành viên:** Lê Đặng Thiên Phước · Phạm Minh Triết · Nguyễn Đình Thiên

**Giai đoạn:** Tích hợp công cụ tĩnh, chạy lô và baseline · **Thời gian:** 03–04/11/2026 · **Ngày cập nhật:** 08/11/2026

## 1. Tóm tắt tuần

Tuần 4, nhóm đưa agent từ mẫu thử sang **gói npm thật** (chỉ gói lành; mẫu độc chỉ được đọc trong môi trường cách ly). Nhóm làm đủ các phần cần cho việc đánh giá: công cụ bối cảnh, lớp hành động, chạy lô, baseline GuardDog và tính chỉ số.

| Việc | Kết quả | Trạng thái |
| --- | --- | --- |
| Công cụ bối cảnh OSV và npm Registry (`tools/intel.py`, `diff_versions`) | 10/10 gói tra được; gói độc `exnesss` nhận đúng mã `MAL-2026-11518` | Hoàn thành |
| Lớp hành động (`tools/actions.py`, TV1-7) | Chỉ lập lệnh ở chế độ dry-run; chạy thật bị chặn | Hoàn thành |
| Chạy lô (`experiments/run_batch.py`, TV1-8) | 39/39 lượt chạy xong; chạy tiếp đúng sau khi ngắt | Hoàn thành |
| Baseline GuardDog trong container (TV3-4) | 10/10 gói swc không bị báo nhầm | Hoàn thành |
| Tính chỉ số (`experiments/metrics.py`, TV3-5) | FPR 0/10 trên tập lành với A-LLM và A-SLM | Hoàn thành |
| Cải thiện chất lượng I1–I4 (04/11) | Lý do cụ thể, A-TLM 13/13 hợp lệ, 115/115 test | Hoàn thành |
| Recall/F1 trên mẫu độc | Chờ bộ nhãn v1 được kiểm tra chéo | Chưa làm |

Nghiệm thu: Phạm Minh Triết (PO), ngày 04/11/2026.

## 2. Đối chiếu kế hoạch và góp ý

Đánh giá tiến độ của thầy (tuần 3–4):

> “Nhóm giữ hướng hiện tại, làm tốt. Thầy cần agent kèm sandbox, bộ nhãn đã được kiểm tra chéo, bảng precision, recall, F1, FPR so với GuardDog đo sau khi đã khóa cấu hình, và bảng so sánh khi bỏ sandbox cũng như khi có và không có OSV. Nhóm đừng thêm công cụ mới nữa. Kết quả này đủ để viết thành bài báo nếu nhóm muốn.”

| Yêu cầu của thầy | Cách nhóm xử lý |
| --- | --- |
| Agent kèm sandbox | Đưa thành việc chính của tuần 5 (mục 5) |
| Bộ nhãn được kiểm tra chéo | Đã chuẩn bị 499 dòng nhãn; đang chờ kiểm tra (mục 4) |
| Bảng chỉ số so với GuardDog sau khi khóa cấu hình | GuardDog đã chạy trong container; chấm điểm chính thức chờ nhãn v1 (mục 4) |
| Bảng so sánh bỏ sandbox, có/không OSV | Chưa làm ở tuần 4; có/không OSV làm ở tuần 6, có/không sandbox ở tuần 7 |
| Không thêm công cụ mới | Ghi nhận |

## 3. Kết quả chi tiết

Số liệu lấy từ lần chạy thật trên máy của nhóm (Ollama cục bộ, Python 3.14, Docker). Mỗi bảng ghi `run_id` để mở lại bằng trình xem trace (`py -3.14 -m viewer --reports reports`). Chi tiết lệnh và PASS/FAIL ở [nhật ký tuần 4](../nhat-ky-tuan/tuan-04.md).

Mức demo: **5/6 phần dự kiến (≈ 83%)**. Phần còn thiếu là chỉ số trên mẫu độc, vì bộ nhãn chưa được kiểm tra chéo (mục 4). Nhóm **chưa có ảnh chụp thực tế buổi báo cáo tuần 4**; khi có sẽ thêm `../hinh-anh/tuan-04-buoi-bao-cao.jpg`.

### 3.1. Công cụ bối cảnh: OSV và npm Registry

- **Làm gì:** tra cơ sở dữ liệu mã độc OSV (`MAL-…`) và thông tin phát hành trên npm Registry: phiên bản trước, script cài đặt mới xuất hiện, người duy trì, mã toàn vẹn. `diff_versions` so đường cài đặt của hai phiên bản.
- **Làm thế nào:** agent không tự gọi mạng. Việc tra cứu chạy trước và lưu ra file.
- **Kết quả:** 10/10 gói tra được, không có cảnh báo mã độc. Thử với gói độc đã biết `exnesss`: nhận đúng mã `MAL-2026-11518`.
- **Ý nghĩa:** OSV báo mã độc thì **không được tự động cho phép** (luật R5). Tín hiệu này không bao giờ thay cho bằng chứng trong mã nguồn.

**Hình 1.** Tra cứu bối cảnh trước khi chạy agent. Gói độc đã biết `exnesss@0.0.1` có mã OSV `MAL-2026-11518`. Gói lành `@swc/core@1.7.36` không có cảnh báo, có phiên bản trước và không thêm hook mới. Đầu ra thật của lệnh, chạy lại ngày 08/11; phần registry của swc được rút gọn.

![OSV và npm Registry cho một gói độc và một gói lành](../hinh-anh/tuan-04-osv-registry.png)

### 3.2. Lớp hành động và chạy lô

- **Lớp hành động** (`tools/actions.py`, TV1-7): chỉ lập lệnh `npm approve-scripts`/`deny-scripts` ở chế độ chạy thử (dry-run). Chạy thật bị chặn.
- **Chạy lô** (`experiments/run_batch.py`, TV1-8):
  - Một gói lỗi không làm dừng lô; bị ngắt thì chạy tiếp từ chỗ dừng.
  - Mỗi lần chạy lưu `run_meta.json` (commit mã, phiên bản Python/Ollama, digest model, tham số, hash dữ liệu) để tái hiện.
- **Kết quả:** agent chạy lô trên 10 bản `@swc/core` (gói lành thật, tập dev) và 3 gói thử, với 3 model. 39/39 lượt chạy xong, không lượt nào làm dừng lô. Ngắt giữa chừng rồi chạy lại cùng `run_id` thì bỏ qua đúng 11 gói đã xong.

### 3.3. Baseline GuardDog và tính chỉ số

- **Vấn đề:** GuardDog trên Windows báo "0 lỗi" giả, vì bộ quét semgrep bên trong không chạy.
- **Cách xử lý:** đóng gói GuardDog 2.6.0 vào **container Linux tắt mạng** (TV3-4).
- **Tính chỉ số** (`experiments/metrics.py`, TV3-5): confusion matrix, Precision, Recall, F1, tỷ lệ báo nhầm (FPR), tỷ lệ chuyển người xem, tỷ lệ kết luận hợp lệ. Lượt chạy lỗi vẫn nằm trong mẫu số.

**Kết quả trên 10 bản `@swc/core`** (`week4-dev-*-20261103`):

| Mô hình | Kết luận hợp lệ | Báo nhầm (FPR) | Quyết định | Giây/gói (trung vị) |
| --- | --- | --- | --- | --- |
| A-LLM (qwen3.5:9b) | 10/10 | 0/10 | cả 10 chuyển người xem | 50,7 |
| A-SLM (qwen3.5:4b) | 10/10 | 0/10 | cả 10 chuyển người xem | 17,2 |
| A-TLM (qwen3.5:0.8b) | 2/10 | 8/10 (8 lượt lỗi rơi về "nghi vấn", vẫn an toàn) | cả 10 chuyển người xem | 20,5 |
| GuardDog 2.6.0 | — | 0/10 | 10 gói không có cảnh báo | — |

- Agent và GuardDog đều không báo nhầm gói swc nào.
- GuardDog **bỏ sót** gói thử đọc khóa SSH giả.
- Chỉ số trên tập lành đạt: FPR 0/10 với A-LLM và A-SLM.

**Hình 2.** Agent A-LLM và GuardDog trên cùng 10 bản `@swc/core` (lượt 03/11): cả hai không báo nhầm gói nào (`fpr: 0.0`). Agent chuyển cả 10 gói cho người xem (`review_rate: 1.0`, lý do ở Hình 3). GuardDog **không thấy gì** (`issues: 0`) ở gói thử đọc khóa SSH giả. Đầu ra thật của `experiments.metrics` tính ngày 08/11 trên kết quả đã lưu, rút gọn.

![Agent và GuardDog trên 10 bản swc và gói thử canary](../hinh-anh/tuan-04-guarddog-va-agent.png)

### 3.4. Vì sao không gói swc nào được tự động cho phép

Script cài đặt của swc tự chạy `npm install` để tải thêm gói khác (`postinstall.js:125`). Gói còn cần 18 file nhị phân `.node` không có trong gói. Agent không thể xem hết những gì sẽ chạy. Vì vậy, đúng nguyên tắc là chuyển người xem, và nay agent nêu rõ lý do.

**Hình 3.** Gói `@swc/core@1.7.23`: model đề xuất "Lành tính · cho phép · tin cậy 95%", nhưng **luật R7_review chuyển người xem** và nêu đủ lý do (tải mã ngoài gói ở `postinstall.js:125`, thiếu 18 file `.node`, không đọc được `swc.wasi.cjs`). Ảnh chụp màn hình thật.

![R7_review với lý do cụ thể](../hinh-anh/tuan-04-viewer-r7-review-ly-do.jpg)

### 3.5. Cải thiện chất lượng I1–I4 (04/11)

- **I1 — lý do quyết định cụ thể:**
  - `extract_indicators` trả thêm danh sách lý do "chưa quét hết": file `.node` thiếu, file nguồn không đọc được, chạm giới hạn.
  - Thêm chỉ báo `external_install` cho lệnh tải mã ngoài nằm trong mã nguồn.
  - Lộ thêm một nguyên nhân thật trước đây bị che: `swc.wasi.cjs` không có trong gói.
  - Kết quả: 10/10 gói swc nêu đúng `postinstall.js:125`, 18 file `.node` thiếu và `swc.wasi.cjs`.
- **I2 — model nhỏ ổn định hơn:** giới hạn độ dài ngay lúc sinh câu trả lời (mô tả ≤ 75 ký tự, tối đa 3 hành vi, số dòng sinh dạng số nguyên). Định dạng kết luận không bị nới. A-TLM trên 3 gói thử × 3 lần: 2/9 → **9/9** hợp lệ.
- **I3 — tốc độ:** đạt với A-TLM (−59%) và A-SLM (−30%). A-LLM chậm hơn (xem mục 4).
- **I4 — dễ bảo trì:** tách hàm phân tích ~340 dòng thành các bước nhỏ (hàm dài nhất 51 dòng). Thêm 5 test phát lại nguyên văn câu trả lời thật của model. Bộ kiểm thử: 99 → **115/115**.

**Kết quả I2–I3 trên 13 gói dev** (`i3b-dev-*` so với `week4-dev-*`):

| Mô hình | Kết luận hợp lệ | Giây/gói trung vị | Hành động giữ nguyên |
| --- | --- | --- | --- |
| A-TLM | 3/13 → **13/13** | 20,5 → 8,4 (**−59%**) | 13/13 |
| A-SLM | 13/13 → 13/13 | 17,2 → 12,0 (**−30%**) | 12/13 |
| A-LLM | 13/13 → 13/13 | 50,7 → 82,2 (**chậm hơn**, xử lý ở tuần 5) | 13/13 |

### 3.6. Sơ đồ tích hợp

**Hình 4.** Sơ đồ các phần đã tích hợp trong tuần 4 (hình tổng hợp, không phải ảnh chụp).

![Sơ đồ tích hợp tuần 4](../hinh-anh/tuan-04-tich-hop.svg)

## 4. Vướng mắc và cách xử lý

Tình trạng tính đến ngày 08/11/2026.

| Vướng mắc | Mức độ | Cách xử lý / trạng thái |
| --- | --- | --- |
| Chưa có Recall/F1 và so sánh với GuardDog trên mẫu độc | Cao — **còn tắc** | Đã chuẩn bị 499 dòng nhãn (sau lọc trùng) kèm bằng chứng và ô kiểm tự động; 0 dòng đã được người kiểm tra. 3 người kiểm tra theo bảng phân công 15 lượt, hạn 17/11; đóng băng nhãn v1 ngày 19/11 |
| GuardDog chỉ chạy được trên gói lành tải về máy | Trung bình — **đã gỡ** | `run_isolated --guarddog` chạy GuardDog trong container dùng một lần, cho cả gói độc (tải và giải nén trong bộ nhớ container) |
| Quét GuardDog trên toàn bộ dữ liệu | **Đã quét xong** | Quét đủ 499 dòng ngày 08/11 (`guarddog-all-1108`); không file kết quả nào bị Windows Defender chặn. Chỉ chấm điểm chính thức khi có nhãn v1, vì nhãn hiện vẫn là bản nháp |
| A-LLM chậm (I3) | Trung bình — **đã gỡ** ở tuần 5 | W5-8: Ollama chỉ đưa ~55% model lên GPU; thêm `num_gpu: 99` → 85,1 → 47,0 giây/gói, kết luận giữ nguyên 13/13 |
| Lý do `.node` thiếu bị gộp với "quét thiếu" chung | Thấp — **đã gỡ** (I1) | Tách lý do riêng, gộp thành một dòng |
| Lời gọi mạng của npm lẫn với của gói trong sandbox | Trung bình — **đã gỡ** ở tuần 5 | W5-3: gắn tác nhân `npm`/`package` cho từng sự kiện |
| A-TLM (0.8b) yếu | Thấp — chấp nhận | Vẫn yếu khi bằng chứng bị kiểm chặt; mọi thất bại đều rơi về "chuyển người xem" (an toàn). Dùng làm mốc so sánh trong báo cáo cuối, không triển khai |

## 5. Kế hoạch tuần tiếp theo

| Việc | Kết quả mong đợi |
| --- | --- |
| Sandbox là việc chính: kiểm tra giới hạn mạng, quyền, RAM, số tiến trình, thời gian | Chứng minh cách ly; tách hành vi npm và gói; nối vào agent sau khi chứng minh cách ly |
| Hoàn tất bộ nhãn v1 | Bộ nhãn được kiểm tra chéo để tính Recall/F1 |
| Bổ sung dữ liệu cho tập test (họ gói và chiến dịch mới) | Tập test có họ gói và chiến dịch chưa xuất hiện ở tập dev |

Kết quả thực hiện các việc này ghi ở [báo cáo tuần 5](BaoCaoTienDo_Tuan05.md), mục 2.
