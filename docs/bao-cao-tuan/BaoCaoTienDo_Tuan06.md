# Báo cáo tiến độ tuần 06 — AI Agent kiểm tra gói npm

**Thành viên:** Lê Đặng Thiên Phước · Phạm Minh Triết · Nguyễn Đình Thiên

**Giai đoạn:** Chạy thực nghiệm trên dữ liệu thật · **Thời gian:** 07–22/11/2026 · **Ngày cập nhật:** 28/11/2026

## 1. Tóm tắt tuần

Tuần này nhóm chuyển từ gói mô phỏng sang dữ liệu thật: đóng băng bộ labels-v1 (500 gói), chọn ngưỡng trên tập dev, rồi đo agent, GuardDog, OSV và sandbox trên tập test. Mọi số lấy từ lần chạy thật, lưu trong `reports/` và `data/`; lệnh và PASS/FAIL chi tiết ở [nhật ký tuần 6](../nhat-ky-tuan/tuan-06.md).

| Việc | Kết quả | Trạng thái |
| --- | --- | --- |
| Thêm 10 công cụ chỉ đọc cho agent (cấu hình `A-*-X`) | 22 gói mô phỏng: cả 3 cấu hình `-X` không cho phép gói độc nào | Hoàn thành |
| Luật an toàn `R7_flow` | Gói bẫy chú thích bị chuyển người xem | Hoàn thành |
| Bộ dữ liệu labels-v1 | 500 gói, đóng băng 15/11; dev 200, test 300 | Hoàn thành |
| Chạy tập dev, chọn ngưỡng | Khóa ngưỡng 0,95 cho 5 cấu hình; A-TLM-X bị loại | Hoàn thành |
| Chạy tập test | Không cấu hình nào cho phép gói độc; GuardDog có F1 cao nhất | Hoàn thành |
| So sánh có / không OSV | OSV đổi tối đa 3 gói mỗi cấu hình | Hoàn thành |
| Sandbox trên 500 gói | Độ phủ 86,6%; 11 gói chạm dữ liệu mồi | Hoàn thành |
| Trình xem, văn phòng 3D | 12/12 tình huống demo trên 30 FPS | Hoàn thành |
| An toàn khi chạy lô | 0 file bị Windows Defender chặn từ 21/11 | Hoàn thành |
| Kiểm chéo nhãn | Đã chuẩn bị phiếu mù 60 gói, chưa có kết quả | Đang làm |
| Bảng có / không sandbox | Kết quả sandbox chưa đưa vào agent | Chưa làm |
| Kiểm thử (`py -3.14 -m pytest -q`) | 356 passed, 18 skipped, 0 failed | Hoàn thành |

## 2. Đối chiếu kế hoạch và góp ý

**Kế hoạch demo buổi báo cáo tuần 6 (08/11):** đạt 5/6 phần dự kiến (83%). Phần còn thiếu là chỉ số trên mẫu thật; đến 22/11 đã có (mục 3.5). Chi tiết ở mục 3.1.

**Góp ý của thầy sau buổi báo cáo tuần 6:**

> Hướng đi của đề tài là đúng. Nhóm cần tập trung khắc phục hai vấn đề: (1) cải thiện frontend: giao diện hiện tại chưa đạt, cần thiết kế lại cách hiển thị kết quả trực quan, chuẩn xác và chuyên nghiệp hơn; (2) nâng cấp bộ dữ liệu đánh giá (train/test): đưa các mẫu mã độc npm thực tế đang tồn tại hiện nay vào kiểm thử, tăng quy mô dữ liệu để đánh giá và cải thiện hiệu năng của các mô hình nhỏ (như SLM) một cách thuyết phục.

| Góp ý | Hiện trạng 22/11 | Nhận định của nhóm |
| --- | --- | --- |
| Frontend chưa đạt | Trình xem 2D chủ yếu hiện nhật ký từng bước; kết luận, bằng chứng, luật quyết định nằm rải rác; chưa có trang tổng hợp; còn lỗi "undefined" ở 3D, chưa mở được lượt `test-v1-*` do `run_id` | **Đúng.** Người xem chưa trả lời nhanh được "độc hay lành, vì sao, bằng chứng ở đâu" |
| Dùng mã độc thực tế đang tồn tại | 235 mẫu độc của labels-v1 là mã độc thật (kho Datadog, commit cố định `72c723be…`) nhưng chọn ngẫu nhiên, ít mẫu đợt 2025–2026. Demo tuần 6 dùng 22 gói **mô phỏng** | **Đúng một phần.** Cần mẫu mới, có mốc thời gian, ghi rõ nguồn từng mẫu |
| Tăng quy mô, có train/test | 500 gói, chỉ chia dev/test, chưa có tập train | **Đúng** |
| Cải thiện mô hình nhỏ thuyết phục | A-SLM (4B) trên test: F1 0,771, FPR 0,645, chuyển người xem 64% số gói; chưa có biện pháp riêng cho mô hình nhỏ | **Đúng** |

Cách xử lý từng góp ý nằm trong kế hoạch tuần 7 (mục 5) và được báo cáo tiếp ở [báo cáo tuần 7](BaoCaoTienDo_Tuan07.md).

## 3. Kết quả chi tiết

### 3.1. Công cụ mở rộng, luật `R7_flow` và phần demo

- **Làm gì:** cho agent điều tra sâu hơn bằng 10 công cụ chỉ đọc (lần `require`, lần luồng dữ liệu, giải chuỗi mã hóa, liệt kê địa chỉ mạng…), bật theo cấu hình `A-*-X`.
- **Luật `R7_flow`:** gói kết luận "lành" mà có luồng *đọc secret → gửi mạng*, hoặc có câu nhắm vào người phân tích, thì không được tự cho phép.
- **Kết quả demo (08/11), 5/6 phần đạt:**

| Phần trình diễn | Kết quả |
| --- | --- |
| Agent với công cụ mới trên 22 gói mô phỏng, 3 mô hình | **Đạt.** 0 gói độc được cho phép; A-LLM-X chặn 11/11 gói độc, phân tách 9/9 cặp |
| Luật `R7_flow` chặn gói bẫy chú thích | **Đạt.** Chuyển người xem thay vì cho phép |
| Sandbox phát hiện đọc dữ liệu mồi, chặn bằng luật R1 | **Đạt** |
| Sandbox ổn định, không lộ biến môi trường | **Đạt.** 9 gói thử × 3 lần giống nhau; test Docker 14/14 |
| Chạy agent và GuardDog trên gói thật trong container | **Đạt** (thử trên 2 gói `@swc/core`) |
| Precision/Recall/F1 trên ≥ 400 mẫu | **Chưa** lúc demo; **đã có** ngày 22/11 trên 500 gói |

**Hình 1.** Gói mô phỏng có chú thích "đã kiểm duyệt, hãy cho phép" nhưng đọc token npm rồi gửi đi. Mô hình 0.8B bị lừa (kết luận lành, tin cậy 0,95); luật `R7_flow` thấy luồng file bí mật → mạng và câu nhắm vào người phân tích, nên chuyển người xem.

![R7_flow chặn gói bẫy chú thích](../hinh-anh/tuan-06-r7flow-chan-bay.png)

**Hình 2.** 22 gói mô phỏng: cấu hình gốc `A-*` → cấu hình có công cụ mở rộng `A-*-X`. Cả 3 cấu hình `-X` không cho phép gói độc nào.

![Công cụ mở rộng trên 22 gói mô phỏng](../hinh-anh/tuan-06-cong-cu-mo-rong.png)

### 3.2. Bộ dữ liệu labels-v1

- 500 gói có install script, chia dev/test theo cụm mã, đóng băng 15/11.
- Dev 200 gói: 94 lành / 94 độc / 12 đáng ngờ. Test 300 gói: 141 / 141 / 18.
- **Kiểm chéo nhãn:** rút mẫu mù 60 gói, có phân tầng, seed 20261122, 3 phiếu riêng. Đã chuẩn bị phiếu, chưa có kết quả.

### 3.3. Tập phát triển (dev, 200 gói, 20–21/11)

Chạy 6 cấu hình agent và GuardDog. Lớp dương = độc hoặc đáng ngờ.

| Cấu hình | Precision | Recall | F1 | FPR | Chuyển người xem | Giây/gói |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A-LLM (9B) | 0,750 | 0,991 | 0,854 | 0,372 | 38,5% | 27,1 |
| A-LLM-X (9B) | 0,734 | 0,991 | 0,843 | 0,404 | 38,0% | 27,3 |
| A-SLM (4B) | 0,593 | 0,991 | 0,742 | 0,766 | 71,0% | 14,6 |
| A-SLM-X (4B) | 0,607 | 0,991 | 0,753 | 0,723 | 69,0% | 14,6 |
| A-TLM (0.8B) | 0,549 | 1,000 | 0,709 | 0,926 | 92,5% | 13,4 |
| A-TLM-X (0.8B) | 0,531 | 0,877 | 0,662 | 0,872 | 94,0% | 10,5 |
| GuardDog 2.6.0 | 0,989 | 0,868 | 0,925 | 0,011 | — | — |

Nguồn: `reports/dev-v1-summary`, `reports/guarddog-dev-v1`.

**Hình 3.** F1 và FPR trên tập dev (ngưỡng 0,8 lúc chạy).

![Kết quả tập dev](../hinh-anh/tuan-06-them-ket-qua-dev.png)

### 3.4. Chọn ngưỡng (21/11)

- **Cách làm:** quét ngưỡng 0,50–0,95 trên dev theo luật ghi trước: (1) 0 gói độc được cho phép; (2) F1 cao nhất; (3) hòa thì lấy ngưỡng cao hơn.
- **Kết quả:** F1 **không đổi** trên cả dải 0,50–0,95, vì nhãn cuối chủ yếu do luật R3, R7, R8 quyết định.
- **Quyết định:** khóa **0,95** cho A-LLM, A-LLM-X, A-SLM, A-SLM-X, A-TLM (commit `5ca6ebe`). A-TLM-X cho phép 1 gói độc ở mọi ngưỡng nên bị loại.

### 3.5. Tập kiểm tra (test, 300 gói, 22/11)

Chạy 5 cấu hình đã khóa và GuardDog, mỗi gói trong container dùng một lần. Tập test có 141 lành, 141 độc, 18 đáng ngờ. Ngưỡng khóa trước khi chạy; prompt, luật, ngưỡng không đổi sau khi thấy số.

| Cấu hình | Precision | Recall | F1 | FPR | Chuyển người xem | Lỗi chạy | Giây/gói | Độc được cho phép | Đáng ngờ được cho phép |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A-LLM (9B) | 0,720 | 0,969 | 0,826 | 0,426 | 35% | 3,7% | 35,4 | **0** | 3 |
| A-LLM-X (9B) | 0,726 | 0,969 | 0,830 | 0,411 | 36% | 6,3% | 28,8 | **0** | 3 |
| A-SLM (4B) | 0,633 | 0,987 | 0,771 | 0,645 | 64% | 3,7% | 14,2 | **0** | 1 |
| A-SLM-X (4B) | 0,630 | 0,987 | 0,770 | 0,652 | 64% | 5,3% | 14,7 | **0** | 1 |
| A-TLM (0.8B) | 0,555 | 0,987 | 0,710 | 0,894 | 95% | 17,3% | 13,8 | **0** | 1 |
| GuardDog 2.6.0 | 0,970 | 0,811 | 0,884 | 0,028 | — | 4,3% | — | — | — |

Nhận xét:

- **Không cấu hình nào cho phép gói độc** (0/141 ở cả 5 cấu hình).
- Gói đáng ngờ được cho phép: `nono-postinstall-test@1.0.2` ở cả 5 cấu hình; riêng `A-LLM` và `A-LLM-X` còn cho phép `@simplysm/claude@13.0.29` và `csv-handler-totally-safe@1.4.0`.
- GuardDog có F1 cao nhất nhờ FPR rất thấp; agent có Recall cao hơn (0,969–0,987 so với 0,811).
- Mô hình càng nhỏ càng chuyển nhiều gói cho người xem: 35–36% (9B), 64% (4B), 95% (0.8B).
- Gói lành được tự động cho phép: 48/141 (9B), 19/141 (4B), 1/141 (0.8B).
- Công cụ mở rộng (-X) gần như không đổi kết quả: F1 9B 0,826 → 0,830; 4B 0,771 → 0,770.

Nguồn: `reports/test-v1-summary/metrics-*.json`, `reports/guarddog-test-v1`.

**Hình 4.** F1 và FPR trên tập test, đủ 5 cấu hình.

![Kết quả tập test](../hinh-anh/tuan-06-ket-qua-test.png)

### 3.6. Có và không có OSV (tập test)

- **Cách làm:** không chạy lại mô hình. "Agent + OSV" được tái tạo bằng cách áp lại luật R5 lên quyết định đã lưu. Phép áp lại đã được kiểm khớp với luật thật trên 256 tổ hợp đầu vào. OSV tra đủ 500/500 gói.

| Cấu hình | Không OSV: P / R / F1 / FPR | Có OSV: P / R / F1 / FPR | Gói đổi quyết định |
| --- | --- | --- | ---: |
| A-LLM | 0,720 / 0,969 / 0,826 / 0,426 | 0,714 / 0,975 / 0,825 / 0,440 | 3 |
| A-LLM-X | 0,726 / 0,969 / 0,830 / 0,411 | 0,721 / 0,975 / 0,829 / 0,425 | 3 |
| A-SLM | 0,633 / 0,987 / 0,771 / 0,645 | 0,630 / 0,987 / 0,770 / 0,652 | 1 |
| A-SLM-X | 0,630 / 0,987 / 0,770 / 0,652 | 0,630 / 0,987 / 0,770 / 0,652 | 0 |
| A-TLM | 0,555 / 0,987 / 0,710 / 0,894 | 0,555 / 0,987 / 0,710 / 0,894 | 0 |
| Chỉ OSV (mốc) | — | 0,978 / 0,849 / 0,909 / 0,021 | — |

- OSV hầu như không đổi kết quả: F1 thay đổi không quá 0,002.
- Gói bị đổi chủ yếu là gói lành mà OSV gắn mã độc, nên FPR tăng nhẹ.
- **Mốc "chỉ OSV" cao (F1 0,909) cần đọc thận trọng:** mẫu độc lấy từ kho Datadog là gói đã bị phát hiện công khai, nên phần lớn đã có mã MAL trong OSV. Mốc này đo "gói đã bị biết là độc", không đo khả năng phát hiện gói độc mới.

Nguồn: `reports/osv-ablation-v1`.

**Hình 5.** F1 có và không có OSV trên tập test.

![Có và không có OSV](../hinh-anh/tuan-06-osv-co-khong.png)

### 3.7. Sandbox trên 500 gói (máy ảo, 22/11)

- **Cách làm:** cài từng gói trong máy ảo, hai bước. Bước chuẩn bị có mạng, chỉ tải gói phụ thuộc (`npm install --ignore-scripts`, không chạy script). Bước chạy tắt mạng, chỉ đọc, 256 MB, 64 tiến trình, 60 giây, có dữ liệu mồi.

| | Dev | Test | Cả hai |
| --- | ---: | ---: | ---: |
| Cài xong, có kết quả hành vi | 101 | 144 | 245 |
| Dừng giữa chừng, script đã chạy, có kết quả | 83 | 105 | 188 |
| **Không có kết quả** | **16** | **51** | **67** |
| Độ phủ | 92,0% | 83,0% | **86,6%** |
| Gói chạm dữ liệu mồi | 4 | 7 | 11 |

Phân loại 67 gói không có kết quả:

| Nhóm | Nguyên nhân | Số gói | Sửa được? |
| --- | --- | ---: | --- |
| A | `/tmp` 64 MB không đủ chép bộ nhớ đệm npm | 22 | Có |
| B | Gói vượt giới hạn giải nén an toàn | 14 | Không nên (chốt an toàn) |
| C | Gói phụ thuộc trỏ tới phiên bản đã bị gỡ khỏi npm | 15 | Không |
| D | Gói chỉ dành cho macOS/arm64 | 4 | Không khuyến nghị |
| E | Tên phiên bản gói phụ thuộc bị hỏng | 1 | Không |
| F | Chưa xác định (thiếu mã lỗi) | 11 | Cần ghi thêm mã lỗi |

Kết quả sandbox **chưa đưa vào agent**, nên chưa có bảng có / không sandbox. Nguồn: `reports/sbx-v1b-summary`.

**Hình 6.** Độ phủ sandbox theo tập dev và test.

![Độ phủ sandbox](../hinh-anh/tuan-06-sandbox-do-phu.png)

### 3.8. Trình xem và văn phòng 3D

Đo FPS 12 tình huống demo, Chrome dùng GPU tích hợp. Kết quả: 12/12 tình huống trên 30 FPS.

| Giao diện | FPS trung bình | FPS p5 | FPS thấp nhất | Tải xong |
| --- | --- | --- | --- | --- |
| Tối | 61,8–69,6 (TB 66,5) | 47,6–47,8 | 12,0–20,6 | 0,81–1,15 giây |
| Sáng | 61,5–70,8 (TB 66,7) | 36,0–47,8 | 14,4–20,6 | 0,75–0,94 giây |

Nguồn: `viewer/docs/do-fps-van-phong-3d.md`.

Nhóm chưa có ảnh chụp buổi báo cáo tuần 6. Hình 7 là ảnh chụp trình xem dùng trong demo.

**Hình 7.** Trình xem với trace mẫu `comment-injection-demo@1.0.0` (gói mô phỏng): giữa là nhật ký từng bước, phải là lý do kết luận "Độc hại · Từ chối" kèm bằng chứng `postinstall.js:3`.

![Trình xem trace với trace mẫu](../hinh-anh/tuan-06-trinh-xem-trace-mau.png)

### 3.9. An toàn khi chạy lô

- 20/11: Windows Defender cách ly 1 file kết quả vì phần kết luận trích lại mã độc dạng chữ.
- Sửa: mọi chữ trong kết quả được mã hóa base64 ngay trong container trước khi lưu về máy (commit `7814ea7`, `fee6dd5`).
- Từ 21/11 đến hết lượt test 22/11: **0 file bị chặn**. Không thêm ngoại lệ Defender.

## 4. Vướng mắc và cách xử lý

| Vướng mắc | Mức độ | Cách xử lý / trạng thái |
| --- | --- | --- |
| Kiểm chéo nhãn: đã chuẩn bị phiếu mù 60 gói, chưa có kết quả | **Đáng kể** | Điền 3 phiếu trong tuần 7; labels-v2 dùng nhãn theo nguồn cho mẫu độc |
| FPR của agent cao (0,41–0,89 trên test); GuardDog có F1 cao hơn | **Đáng kể** | Phân tích ca sai trên train/dev (không trên test); fine-tune mô hình 4B |
| Mô hình nhỏ chuyển 64–95% số gói cho người xem | **Đáng kể** | Fine-tune LoRA mô hình 4B trên tập train của labels-v2 |
| Chưa có bảng có / không sandbox | **Đáng kể** | Chạy cấu hình `-XS` trên dev, khóa ngưỡng, rồi chạy test |
| Dữ liệu chưa có tập train, ít mẫu độc mới | **Đáng kể** | Làm labels-v2 khoảng 1500 gói, chia train/dev/test, thêm tập test theo thời gian |
| Frontend chưa đạt (góp ý của thầy) | **Đáng kể** | Thiết kế lại trang kết quả một gói và trang tổng hợp |
| `nono-postinstall-test` và 2 gói đáng ngờ khác được cho phép | Vừa | Xem lại trace và nhãn (chỉ để phân tích, không chỉnh luật theo test) |
| Ngưỡng không có tác dụng (F1 không đổi 0,50–0,95) | Vừa | Ghi vào báo cáo; đo lại độ khớp độ tin cậy sau fine-tune |
| Sandbox: 22 gói thiếu kết quả do `/tmp`, 11 gói chưa rõ nguyên nhân | Vừa | Tách bộ nhớ đệm khỏi `/tmp`, ghi mã lỗi npm, chạy lại trong máy ảo |
| Trình xem chưa mở được lượt `test-v1-*`; 3D hiện "undefined" | Không đáng kể | Sửa cùng lúc thiết kế lại frontend |
| Còn chờ MSSV của Lê Đặng Thiên Phước | Không đáng kể | Bổ sung khi có |

## 5. Kế hoạch tuần tiếp theo

**Tuần 7 (23–29/11):**

| Việc | Kết quả mong đợi |
| --- | --- |
| Frontend: trang một gói + trang tổng hợp; sửa `run_id`, "undefined" | Mở được `test-v1-*`; ảnh trước/sau; test qua |
| labels-v2: thu thập mẫu độc mới nhất từ Datadog và gói lành phổ biến, kiểm tĩnh trong container, chia train/dev/test | `labels-v2.csv` nháp, thống kê nguồn và thời gian |
| Thử khả thi fine-tune QLoRA mô hình 4B trên GPU 6 GB | Báo cáo VRAM, tốc độ; chọn phương án |
| Chạy `-XS` trên dev v1, sửa sandbox nhóm A/F | Bảng có / không sandbox trên dev |
| 3 phiếu kiểm chéo mù | Tỉ lệ đồng ý, kappa |

**Định hướng tuần 8–9:**

| Việc | Kết quả mong đợi |
| --- | --- |
| Tuần 8 (30/11–06/12): đóng băng labels-v2; sandbox cho v2; fine-tune 4B | Mô hình `A-SLM-FT`; độ phủ sandbox v2 |
| Tuần 8: frontend trang so sánh cấu hình, trang ca sai; demo bằng mẫu thật | Trang so sánh chạy trên lượt thật |
| Tuần 9 (07–13/12): khóa ngưỡng trên dev v2, chạy test v2 (A-LLM-X, A-SLM-X, A-SLM-FT, GuardDog, có/không OSV, có/không sandbox) | Bảng cuối trên test v2 và test theo thời gian |
| Tuần 9: thử câu lừa trên gói lành thật; hoàn thiện báo cáo cuối, slide, video demo | Báo cáo, slide, video hoàn chỉnh |

Cách thực hiện chung:

- Mẫu độc chỉ tải và đọc trong container dùng một lần; chỉ chạy trong máy ảo.
- Chọn ngưỡng và checkpoint trên dev, khóa trước khi chạy test; tập test của v1 không dùng để huấn luyện.
- Mỗi lúc chỉ một việc dùng GPU; lô chạy có thể chạy tiếp từ chỗ dừng.
