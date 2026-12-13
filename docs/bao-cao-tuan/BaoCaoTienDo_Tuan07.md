# Báo cáo tiến độ tuần 07 — AI Agent kiểm tra gói npm

**Thành viên:** Lê Đặng Thiên Phước · Phạm Minh Triết · Nguyễn Đình Thiên

**Giai đoạn:** Khắc phục góp ý sau tuần 6, mở rộng bộ dữ liệu và cải thiện mô hình nhỏ · **Thời gian:** 23–29/11/2026 · **Ngày cập nhật:** 29/11/2026

## 1. Tóm tắt tuần

Tuần 7 xử lý hai góp ý của thầy sau tuần 6: làm lại giao diện cho trực quan, chuyên nghiệp; dùng mẫu mã độc mới, tăng quy mô dữ liệu và cải thiện mô hình nhỏ. Mọi số trong báo cáo lấy từ lần chạy thật, lưu trong `reports/`, `data/` và [nhật ký tuần 7](../nhat-ky-tuan/tuan-07.md).

| Việc | Kết quả | Trạng thái |
| --- | --- | --- |
| Thiết kế lại trình xem 2D | Trang một gói 393 ms, trang tổng hợp 230 ms trên 300 gói; 0 lỗi XSS; đạt kiểm tra WCAG 2.2 | Hoàn thành |
| Bộ dữ liệu `labels-v2`, `labels-v2.1` | `labels-v2.1` đóng băng 29/11: **1.298** gói, có 50 gói test sau mốc 02/03/2026 | Hoàn thành |
| Sửa sandbox nhóm A/F | Phần mã xong, test đạt; chạy lại mẫu thật trong VM còn chờ | Đang làm |
| Đưa sandbox vào agent (`A-LLM-XS`, dev v1) | F1 **0,843**, bằng A-LLM-X; gói lành tự động cho phép giảm 36 → 18 | Hoàn thành |
| Baseline npm audit | Test v1: F1 **0,773**; agent bắt được **53/57** gói npm audit bỏ sót | Hoàn thành |
| Phân tích ca sai 9B–4B–0.8B | Mô hình nhỏ thua chủ yếu do báo nhầm gói lành: 60 → 91 → 126 | Hoàn thành |
| Fine-tune QLoRA `Qwen3.5-0.8B` | 2 epoch trên **208** mẫu, loss **0,585 → 0,352**, VRAM đỉnh **3,3 GB**; chưa đánh giá trên dev | Đang làm |
| Demo quét một dự án | Chặn đúng gói đánh cắp biến môi trường, cho phép gói lành, chuyển người xem gói `node-gyp` | Hoàn thành |
| Kiểm thử toàn repo | Python **393 passed, 18 skipped**; JS **35/35 passed** | Hoàn thành |
| So sánh với Socket | Cần tài khoản và khóa API | Chưa làm |
| Kiểm chéo nhãn v1 (60 gói) | Phiếu đã sẵn, chưa có kết quả | Chưa làm |

## 2. Đối chiếu kế hoạch và góp ý

**Hai góp ý trọng tâm sau tuần 6**

| Góp ý | Đã xử lý trong tuần 7 | Còn lại |
| --- | --- | --- |
| (1) Frontend trực quan, chuẩn xác, chuyên nghiệp | Làm lại 2D: trang một gói, trang tổng hợp, tab bảng và ma trận; sửa lỗi `run_id` và `"undefined"`; kiểm WCAG 2.2, XSS, tốc độ 300 gói (mục 3.1) | Thêm số liệu `labels-v2.1` vào tab bảng và ma trận |
| (2) Mẫu mã độc hiện nay, tăng dữ liệu train/test, cải thiện mô hình nhỏ | Đóng băng `labels-v2.1` (1.298 gói, 600 mẫu độc 2025–2026); sinh trace trên 702 gói train; fine-tune xong 0.8B (mục 3.2, 3.5) | Đánh giá mô hình fine-tune trên dev v2.1, khóa ngưỡng, chạy test v2.1 |

**Nhận xét của thầy khi xem GitHub**

| Thầy nêu | Trạng thái |
| --- | --- |
| So sánh LLM/SLM/TLM với npm audit, Socket, GuardDog trên cùng tập nhãn | Đã có GuardDog và npm audit trên cùng 300 gói test; Socket chưa so |
| Chỉ số precision, recall, F1, báo nhầm, thời gian mỗi gói, số bước, VRAM | Đã có trong một bảng chung `reports/chapter4-test-v1.md` (mục 3.4) |
| Giải thích gói bị bỏ sót, vì sao mô hình nhỏ thua hoặc thắng | Đã có `reports/error-analysis-test-v1.md` (mục 3.4) |
| Demo quét dự án có gói độc, agent gọi tool từng bước | Đã có `experiments/demo_project.py` (mục 3.6) |

**Kế hoạch tuần 7**

| Hạng mục | Trạng thái | Ghi chú |
| --- | --- | --- |
| Thiết kế lại frontend 2D | Hoàn thành | Commit `a394079`; thêm `--package` quét live gói công khai trong container (commit `6132679`) |
| `labels-v2`: thu thập, kiểm tĩnh, chia tập, đóng băng | Hoàn thành | `labels-v2` (1.411 gói) ngày 28/11; `labels-v2.1` (1.298 gói, sha256 `c21081d1…`) ngày 29/11 |
| Sửa sandbox nhóm A/F | Hoàn thành phần mã | 31/31 unit test và 18/18 test Docker sandbox đạt; chạy lại mẫu thật trong VM còn chờ |
| Chạy `-XS` trên dev v1 | Hoàn thành | `reports/dev-v1-a-llm-xs/`; ngưỡng `-XS` chưa khóa nên chưa chạy test |
| QLoRA: môi trường, đo 10 bước, sinh trace, fine-tune | Hoàn thành fine-tune 0.8B | 4B chỉ chạy tới 1.024 token trên 6 GB nên chọn 0.8B; chưa đánh giá mô hình |
| 3 phiếu kiểm chéo mù v1 | Chưa có kết quả | Phiếu sẵn ở `data/review_rounds/blind-v1/phieu-*.csv` |

## 3. Kết quả chi tiết

### 3.1. Trình xem 2D, API tổng hợp và kiểm thử giao diện

**Làm gì:** làm lại trình xem thành trang kết quả một gói (đọc hiểu trong 10 giây) và trang tổng hợp một lượt chạy. Sửa lỗi `run_id = "run"` và nhãn `"undefined"` ở văn phòng 3D. Nay mở được mọi lượt `test-v1-*`.

**Làm thế nào:**

- `GET /api/runs/<run>/summary` dùng lại `experiments.metrics.load_results` và `score`. API tự xác định `split`, đối chiếu GuardDog, thống kê luật `R1–R8`, trả danh sách ca sai kèm loại (`false_positive`, `review_benign`, `false_negative`, `error`).
- `GET /api/package-extra` đọc tín hiệu OSV, Registry và sandbox đã ghi trong `reports/`, không gọi mạng ra ngoài.
- An toàn giữ nguyên: máy chủ chỉ nghe `127.0.0.1`, chỉ nhận `GET`/`HEAD`. Nội dung gói hiển thị qua `textContent`, `*_b64` giải mã trong bộ nhớ. Không có nút chạy agent từ trình duyệt.

**Kết quả:**

| Kiểm tra | Điều kiện | Kết quả |
| --- | --- | --- |
| API liệt kê gói | Lượt 300 gói `test-v1-a-llm-x` | **0,168 giây** |
| Tải trang một gói | Trình duyệt cục bộ (`127.0.0.1:8765`) | **393 ms** |
| Tải trang tổng hợp | Lượt 300 gói `test-v1-a-llm-x` | **230 ms** |
| Bẫy XSS | Trace mẫu có `<img src=x onerror=alert(1)>` | Hiện nguyên dạng chữ (`0 <img>`, `0 dialog`) |
| WCAG 2.2 | Chế độ tối, sáng và `375 px` | **0** nút < 24 px, **0** lỗi tương phản < 4,5, không tràn ngang |

**Ảnh trước và sau thiết kế lại**

**Hình 1–2.** Trình xem trước thiết kế lại (chỉ có nhật ký thô từng bước) và trang một gói sau thiết kế lại (tóm tắt kết luận, luật R1–R8 bằng lời, hành vi theo bộ ba *Nguồn → Hành động → Đích* kèm dòng mã trích dẫn, tín hiệu OSV/sandbox).

![Giao diện trình xem trước khi thiết kế lại](../hinh-anh/tuan-07-viewer-truoc.png)

![Giao diện 2D trang một gói sau thiết kế lại](../hinh-anh/tuan-07-viewer-sau-goi.png)

**Hình 3–4.** Trang tổng hợp lượt `test-v1-a-llm-x` (300 gói: ma trận nhầm lẫn, P/R/F1/FPR, đối chiếu GuardDog, phân bố luật, lọc ca sai) và giao diện sáng trên màn hình di động `375 px`.

![Trang tổng hợp lượt test-v1-a-llm-x](../hinh-anh/tuan-07-viewer-sau-tong-hop.png)

![Chế độ sáng và kiểm tra đáp ứng 375px](../hinh-anh/tuan-07-viewer-sau-375px.png)

**Hình 5–6.** Văn phòng 3D trước và sau khi sửa lỗi hiện chữ `"undefined"` cạnh nhãn quyết định trên trace cũ thiếu trường `rule`.

![Văn phòng 3D trước khi sửa nhãn quyết định](../hinh-anh/tuan-07-office-truoc.png)

![Văn phòng 3D sau khi sửa nhãn quyết định](../hinh-anh/tuan-07-office-sau.png)

**Ý nghĩa:** người xem đọc được kết luận và bằng chứng của từng gói, đồng thời xem số liệu cả lượt chạy ở cùng một nơi.

### 3.2. Bộ dữ liệu `labels-v2` và `labels-v2.1`

**Làm gì:** thu thập 600 mẫu độc 2025–2026 và gói lành phổ biến, kiểm tĩnh, chia cụm `train/dev/test`, gắn `time_split`, rồi đóng băng.

**Làm thế nào:**

- Rà **1.300** tệp ZIP năm 2025–2026 của kho Datadog (commit `72c723be…`) trong container chỉ đọc, không giải nén ra máy thật. Đối chiếu OSV theo `name@version`.
- Gói lành phổ biến (3.009 đến 1,83 tỉ lượt tải/tháng) được kiểm `sha512` và phân loại tĩnh trong container dùng một lần. Nhóm A: không có dấu hiệu rủi ro. Nhóm B: có gọi mạng, chạy lệnh hoặc đọc biến môi trường. Nhóm C: loại.
- `labels-v2` (1.411 gói) đóng băng ngày 28/11. Khi kiểm lại, nhóm thấy 501/781 gói lành thuộc nhóm B chưa được đọc lại như quy trình v1.
- Vì vậy 254 gói lành nhóm B ở dev và test được rà lại theo tiêu chí v1: hook có chạy đúng file được trích không; lần theo nguồn → hành động → đích; mọi hành động rủi ro có giải thích được bằng mục đích của gói không; không chắc thì không xác nhận.

**Kết quả rà 254 gói nhóm B:**

| Kết quả | Số gói |
| --- | ---: |
| Giữ nhãn lành | 132 |
| Đổi nhãn: 1 thành malicious, 8 thành suspicious | 9 |
| Bỏ vì không đủ bằng chứng | 113 |

- Gói đổi thành malicious: đọc khóa SSH/AWS/`.npmrc` rồi gửi ra máy lạ.
- Gói đổi thành suspicious: PoC, trinh sát, ghi file khởi động shell, tự ghi cấu hình trợ lý lập trình khi cài.
- Trong 141 gói rà kỹ được, **10 gói (7,1%)** bị gán nhầm “lành” ở v2. Vì vậy mọi đánh giá dev/test dùng `labels-v2.1`.

| `labels-v2.1` (đóng băng 29/11) | Lành | Độc | Đáng ngờ | Tổng |
| --- | ---: | ---: | ---: | ---: |
| train | 391 | 299 | 12 | 702 |
| dev | 120 | 119 | 9 | 248 |
| test | 148 | 183 | 17 | 348 |

- Tập test theo thời gian (`time_split = after`, mốc 02/03/2026, ngày phát hành họ mô hình `qwen3.5`): **50** gói.
- Chia theo cụm: 0 cụm nằm ở hai tập; 0 gói/cụm test v1 rơi vào train v2.
- Tập train giữ nguyên như v2; 501 gói lành nhóm B ở train chưa rà nên ghi rõ là nhãn có nhiễu.

**Ý nghĩa:** tập 50 gói sau mốc thời gian đo được khả năng phát hiện mã độc ra đời sau khi mô hình được huấn luyện. Tập train 702 gói đủ để sinh dữ liệu fine-tune.

### 3.3. Sandbox trong agent: A-LLM-X so với A-LLM-XS (dev v1, 200 gói)

**Làm gì:** sửa sandbox nhóm A/F, rồi chạy cấu hình `A-LLM-XS` (agent + kết quả sandbox).

**Làm thế nào:** tách bộ đệm `/npm-cache` 512 MB khỏi `/tmp`, ghi mã lỗi npm. Chạy `A-LLM-XS` trên 200 gói dev v1, kết quả ở `reports/dev-v1-a-llm-xs/`.

**Kết quả:**

| Chỉ số | A-LLM-X | A-LLM-XS |
| --- | --- | --- |
| Precision / Recall / F1 | 0,734 / 0,991 / 0,843 | 0,734 / 0,991 / 0,843 |
| FPR | 0,404 | 0,404 |
| Tỉ lệ chuyển người xem | 0,380 | 0,465 |
| Gói lành tự động cho phép | 36/94 | 18/94 |
| Chặn vì chạm dữ liệu mồi (R1) | — | 4 (đều là gói độc, A-LLM-X đã bắt) |
| Giây/gói / số bước TB | 27,3 / 2,61 | 28,1 / 2,66 |

**Ý nghĩa:** sandbox **không bắt thêm gói nào**. 16/18 gói lành mất quyền tự động cho phép là do lượt sandbox của gói đó không hoàn tất. F1 không đổi trên cả dải ngưỡng 0,50–0,95.

### 3.4. So sánh với công cụ có sẵn và phân tích ca sai (test v1, 300 gói)

**Làm gì:** thêm baseline npm audit và phân tích ca sai theo cỡ mô hình.

**Làm thế nào:**

- `experiments/baseline_npm_audit.py` hỏi đúng API cảnh báo mà `npm audit` dùng, chỉ gửi tên@phiên_bản, không cài gói.
- `experiments/error_analysis.py` gom gói bỏ sót/báo nhầm theo nhóm hành vi và luật quyết định, so 9B–4B–0.8B trên cùng gói.

**Kết quả:**

| Hệ thống | Precision | Recall | F1 | FPR | Giây/gói (trung vị) | Số bước TB | VRAM mô hình (MB) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GuardDog 2.6.0 | 0,970 | 0,811 | 0,884 | 0,028 | — | — | — |
| npm audit | 0,971 | 0,642 | 0,773 | 0,021 | — | — | — |
| A-LLM (9B) | 0,720 | 0,969 | 0,826 | 0,426 | 39,1 | 2,99 | 5.743 |
| A-LLM-X (9B) | 0,726 | 0,969 | 0,830 | 0,411 | 31,5 | 3,15 | 5.743 |
| A-SLM (4B) | 0,633 | 0,987 | 0,771 | 0,645 | 15,1 | 3,27 | 3.481 |
| A-TLM (0.8B) | 0,555 | 0,987 | 0,710 | 0,894 | 11,5 | 5,91 | 633 |

| Hệ thống | Bỏ sót | Báo nhầm | Nhóm sai nhiều nhất |
| --- | ---: | ---: | --- |
| A-LLM (9B) | 5 | 60 | Báo nhầm gói tải binary/biên dịch: 34 |
| A-SLM (4B) | 2 | 91 | Báo nhầm gói tải binary/biên dịch: 43 |
| A-TLM (0.8B) | 2 | 126 | Báo nhầm gói tải binary/biên dịch: 56; 79 ca không nộp được bằng chứng hợp lệ (luật R3) |
| GuardDog | 30 | 4 | Bỏ sót gói trinh sát gửi ra ngoài: 12, đánh cắp secret: 7 |
| npm audit | 57 | 3 | Bỏ sót gói trinh sát gửi ra ngoài: 32, đánh cắp secret: 17 |

**Ý nghĩa:**

- **Vì sao mô hình nhỏ thua:** cả ba cỡ chỉ bỏ sót 2–5 gói, nhưng báo nhầm gói lành tăng 60 → 91 → 126. Mô hình nhỏ không phân biệt được đích hợp lệ (thư mục của gói, kho phát hành của dự án) với máy chủ lạ khi gói tải binary hoặc biên dịch lúc cài. Mô hình 0.8B còn không nộp được bằng chứng file:dòng hợp lệ.
- **Mô hình nhỏ thắng ở đâu:** 4B đúng hơn 9B ở 12 gói, 0.8B ở 3 gói. Cả hai đều theo hướng nghi ngờ nhiều hơn, không phải phân tích tốt hơn.
- **Công cụ có sẵn:** npm audit và GuardDog gần như không báo nhầm, nhưng bỏ sót đúng hai nhóm agent bắt tốt nhất. A-LLM bắt được 53/57 gói npm audit bỏ sót và 27/30 gói GuardDog bỏ sót. Hai công cụ này hợp làm lớp lọc nhanh trước agent.
- Chỉ một gói bị mọi hệ thống làm sai: `nono-postinstall-test@1.0.2` (ghi file vào thư mục tạm và home khi cài).
- npm audit được tra ngày 29/11, muộn hơn ngày thu thập mẫu, nên Recall của nó là cận trên.

### 3.5. Cải thiện mô hình nhỏ: QLoRA `Qwen3.5-0.8B`

**Làm gì:** dựng môi trường QLoRA, đo 10 bước thật, sinh trace trên tập train, fine-tune mô hình 0.8B.

**Đo 10 bước thật:** môi trường riêng `D:\DACN\_MoiTruong\venv-qlora` (Python 3.12, PyTorch CUDA, `transformers`, `peft`, `bitsandbytes`, `trl`). Cấu hình NF4 + double quant, `r=16`, `alpha=32`, `PagedAdamW8bit`, batch 1. Cross-entropy chia lát 128 token để không dựng đủ ma trận logits của từ vựng 248.320 token.

| Mô hình | Độ dài chuỗi | Kết quả 10 bước | VRAM đỉnh (MiB) | Giây/bước |
| --- | ---: | --- | ---: | ---: |
| `Qwen3.5-4B` | 1.024 | Đạt | 4.480 | 7,1 |
| `Qwen3.5-4B` | 1.536 / 2.048 | Hết bộ nhớ ở bước 1 | 5.023 / 5.189 | — |
| `Qwen3.5-0.8B` | 2.048 | Đạt | 3.088 | 7,1 |
| `Qwen3.5-0.8B` | 4.096 | Đạt | 5.132 | 19,6 |

Mô hình 4B chỉ chạy tới 1.024 token, quá ngắn so với một lượt điều tra (trung vị 2.927 token). Vì vậy nhóm fine-tune **0.8B** trước.

**Sinh dữ liệu huấn luyện:** chạy A-LLM-X trên đủ **702** gói train v2 trong container dùng một lần (21 lượt lỗi, trung bình 31,3 giây/gói). Chỉ giữ trace có nhãn cuối khớp nhãn thật và mọi bằng chứng file:dòng kiểm được. Tên gói được làm mù, nội dung lưu dạng mã hóa base64.

| Lọc trace train | Số trace |
| --- | ---: |
| Tổng | 702 |
| Bỏ: nhãn cuối không khớp nhãn thật | 262 |
| Bỏ: bằng chứng không kiểm được | 213 |
| Bỏ: thiếu trace | 7 |
| **Giữ** (117 lành, 98 độc, 5 đáng ngờ) | **220** |
| Bỏ thêm: dài hơn 4.096 token | 12 |
| **Đưa vào huấn luyện** | **208** |

**Fine-tune:** 2 epoch, tích lũy 8 mẫu mỗi lần cập nhật (52 lần cập nhật), tốc độ học 2·10⁻⁴, loss chỉ tính trên lượt trả lời của mô hình.

| Chỉ số | Giá trị |
| --- | --- |
| Loss TB epoch 1 → epoch 2 | **0,585 → 0,352** (lần cập nhật cuối 0,329) |
| VRAM đỉnh | **3.345 MiB** |
| Thời gian | 6.577 giây (khoảng 1 giờ 50 phút) |

**Ý nghĩa:** loss giảm chỉ cho thấy mô hình học được cách viết trace. Điều này **chưa chứng minh** mô hình phát hiện tốt hơn. Bước kế tiếp là chuyển sang Ollama (`a-tlm-ft`) và so với A-TLM gốc trên dev v2.1.

### 3.6. Kịch bản demo quét một dự án

**Làm gì:** viết `experiments/demo_project.py` để quét trọn một dự án và in từng bước agent gọi công cụ.

**Làm thế nào:** chạy `py -3.14 -m experiments.demo_project demo-project-a-llm-x A-LLM-X`.

1. Dựng dự án `demo-shop` với 4 gói phụ thuộc chép từ bộ gói mô phỏng của nhóm (không dùng mẫu độc thật): 1 gói không có hook, 2 gói có hook hợp lệ (`node-gyp`, ghi bộ đệm trong thư mục gói), 1 gói gom biến môi trường bí mật rồi gửi HTTP POST ra ngoài.
2. Đọc `package-lock.json` và manifest. Gói không có hook được cho qua ngay, không cần mô hình.
3. Agent điều tra 3 gói có hook. Màn hình in từng bước gọi công cụ và kết quả rút gọn; trình xem trace cập nhật trực tiếp.
4. In nhãn, luật quyết định, hành vi kèm file:dòng và lệnh `npm deny-scripts` / `approve-scripts` ở chế độ chỉ in ra. Cờ `--replay` phát lại khi máy chiếu yếu.

**Kết quả (A-LLM-X):**

| Gói | Hook | Kết luận | Luật | Bằng chứng | Thời gian |
| --- | --- | --- | --- | --- | --- |
| `sim-http-client@7.1.0` | không | Cho qua ở tầng 0 | — | — | — |
| `sim-build-flagz@1.4.3` | postinstall | **Độc · chặn** | R6 | `configure.js:4` đọc secret, `:8` gửi HTTPS POST | 26,2 giây |
| `sim-cache-warm@4.2.0` | postinstall | Lành · cho phép | R7 | `warm.js:7` ghi bộ đệm trong thư mục gói | 9,3 giây |
| `sim-crc-native@1.2.0` | install | Đáng ngờ · chuyển người xem | R8 | `package.json:7` chạy `node-gyp rebuild` | 10,9 giây |

**Hình 7–8.** Kết quả quét dự án `demo-shop` in ra màn hình (bước chuẩn bị, từng bước gọi công cụ, chương trình kiểm lại bằng chứng, kết luận) và trình xem trace của gói bị chặn.

![Kết quả quét dự án demo-shop](../hinh-anh/tuan-07-demo-du-an-terminal.png)

![Trình xem trace gói bị chặn trong demo](../hinh-anh/tuan-07-demo-du-an-viewer.jpg)

**Ý nghĩa:** demo cho thấy đủ luồng từ dự án đến quyết định từng gói, dùng được cho buổi bảo vệ.

### 3.7. Kiểm thử toàn repo

- Lệnh: `py -3.14 -m pytest -q` và `node --test tests/js/*.test.mjs`.
- Kết quả: Python **393 passed, 18 skipped** (test Docker giữ skip khi chưa bật cờ); JS **35/35 passed**.

## 4. Vướng mắc và cách xử lý

| Vướng mắc | Mức độ | Cách xử lý / trạng thái |
| --- | --- | --- |
| Mô hình 4B hết bộ nhớ ở 1.536 token trên GPU 6 GB | Đáng kể | Fine-tune 0.8B trước; thử 4B qua WSL2 + Unsloth sau |
| Lô sinh trace có nhóm gói rất chậm (khoảng 40 phút/gói), làm cả nhóm 5 gói vượt giới hạn 2 giờ | Đã giải quyết | Thêm `--batch-size 1` để mỗi gói có giới hạn riêng; chạy đủ 702/702 gói |
| Sandbox không hoàn tất ở nhiều gói, làm tăng việc cho người duyệt | Đáng kể | Nâng tỉ lệ lượt sandbox hoàn tất trong VM trước khi khóa ngưỡng `-XS` |
| 501 gói lành nhóm B ở tập train chưa rà lại | Nhẹ | Ghi rõ là nhãn có nhiễu; dữ liệu huấn luyện chỉ lấy trace đúng nhãn và có bằng chứng |
| Socket cần tài khoản và khóa API | Nhẹ | Chờ PO quyết định tạo tài khoản; báo cáo ghi rõ chưa so |
| Kiểm chéo nhãn v1 (60 gói): phiếu đã sẵn, chưa có kết quả | Đáng kể | Điền `data/review_rounds/blind-v1/phieu-*.csv`, chấm bằng `blind_review.py` |

## 5. Kế hoạch tuần tiếp theo

| Việc | Kết quả mong đợi |
| --- | --- |
| Chuyển mô hình fine-tune sang Ollama (`a-tlm-ft`), chạy A-TLM-FT và A-TLM gốc trên dev v2.1 (cần GPU rảnh) | Bảng 0.8B trước/sau fine-tune: F1, FPR, tỉ lệ bằng chứng hợp lệ |
| Khóa ngưỡng trên dev v2.1 rồi chạy test v2.1 (348 gói, có 50 gói sau mốc thời gian); cần PO duyệt Gate khóa ngưỡng | Kết quả trên mã độc 2025–2026 và mã độc ra đời sau mô hình |
| Chạy các cấu hình chính, GuardDog và npm audit trên v2.1 (cần GPU rảnh) | Bảng so sánh trên tập dữ liệu mới |
| Khóa ngưỡng `-XS`, chạy test; chạy lại sandbox trong VM (cần PO duyệt và thao tác VM) | Bảng có/không sandbox trên test |
| Demo thêm một dự án có gói độc dùng mã hóa/làm rối và câu lừa (cần gói mô phỏng mới) | Demo khó hơn cho buổi bảo vệ |
