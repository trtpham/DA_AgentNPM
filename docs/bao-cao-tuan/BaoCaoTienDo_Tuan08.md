# Báo cáo tiến độ tuần 08 — AI Agent kiểm tra gói npm

**Thành viên:** Lê Đặng Thiên Phước · Phạm Minh Triết · Nguyễn Đình Thiên

**Giai đoạn:** Demo trọn vẹn, đánh giá trên bộ dữ liệu mới và đưa agent vào dự án thật · **Thời gian:** 30/11–06/12/2026 · **Ngày cập nhật:** 06/12/2026

## 1. Tóm tắt tuần

Tuần 8 có hai mục tiêu. Thứ nhất, đánh giá agent trên tập test mới `labels-v2.1` và so sánh với công cụ có sẵn. Thứ hai, đưa agent vào dự án thật: demo quét trọn một dự án, cổng cài đặt và bản phát hành thử.

| Việc | Kết quả | Trạng thái |
| --- | --- | --- |
| Chạy test `labels-v2.1` (348 gói, mã độc 2025–2026) | A-LLM-X F1 **0,860**, FPR 0,331; bắt 45/50 gói ra đời sau mô hình (GuardDog 40/50). Lần đầu có 2 gói độc lọt qua luật R7 | Hoàn thành |
| So sánh với npm audit, Socket, GuardDog | Đủ cả ba công cụ trên cùng nhãn, test v1 và v2.1; có giây/gói của GuardDog | Hoàn thành |
| Chạy `-XS` (có sandbox) trên dev và test v1 | Demo 9 gói đúng thiết kế; A-LLM-XS trên test v1 không bắt thêm gói nào | Hoàn thành |
| Fine-tune mô hình 0.8B | Báo nhầm giảm (FPR 0,967 → 0,525) nhưng cho phép 9 gói độc nên mô hình **bị loại** | Hoàn thành |
| Fine-tune mô hình 4B | Hết bộ nhớ trên GPU 6 GB | Bị loại |
| Demo quét trọn một dự án có gói độc | Ba dự án chạy thật: `basic` (4 gói), `hard` (mã độc giấu kỹ), `real` (19 gói, có 14 gói npm thật) | Hoàn thành |
| Cổng cài đặt cho dự án thật | Ghi quyết định vào `package.json` và `.npmrc`, có người duyệt, bộ nhớ quyết định. Lockfile `github/docs`: tầng 0 lọc 99,4% trong 1.089 gói | Hoàn thành |
| Bản phát hành thử 0.1.0 và chính sách hướng sản phẩm | Lệnh `npm-agent` cài bằng `pip`. Trên dev: 0 gói không lành được cho phép, số gói người phải xem giảm | Hoàn thành |
| Trình xem 2D | Thêm tab **Bảng & Ma trận** cho `labels-v2.1` và tab **Cổng cài đặt** | Hoàn thành |
| Gom môi trường huấn luyện vào `D:\DACN\_MoiTruong\` | Đã kiểm CUDA và tokenizer ở vị trí mới | Hoàn thành |
| Kiểm thử | `py -3.14 -m pytest -q`: **428 passed, 18 skipped**; `node --test tests/js/*.test.mjs`: **37/37** | Hoàn thành |
| 3 phiếu kiểm chéo mù nhãn v1 | Không thực hiện; báo cáo cuối ghi rõ nhãn được rà soát, không có người kiểm chéo | Bị loại |

## 2. Đối chiếu kế hoạch và góp ý

**Nhận xét của thầy sau tuần 7:**

| Thầy nêu | Đã xử lý |
| --- | --- |
| Demo mới có `demo_sandbox`, chưa có kịch bản trọn vẹn; cần demo quét một dự án có gói độc, agent gọi tool từng bước rồi chỉ ra gói và hành vi đáng ngờ | **Đã có, chạy thật** trên ba dự án; kịch bản quay video có sẵn (mục 3.5) |
| So sánh LLM/SLM/TLM với npm audit, Socket, GuardDog trên cùng nhãn | **Đủ** trên 300 gói test v1 và 348 gói test v2.1 (mục 3.1, 3.2) |
| Chỉ số: P/R/F1, báo nhầm, thời gian mỗi gói, số bước, VRAM | **Đủ** trên test v2.1, gồm cả giây/gói của GuardDog (mục 3.1) |
| Giải thích vì sao mô hình nhỏ thua hoặc thắng | **Có** trên test v2.1 (mục 3.1) và với mô hình sau fine-tune (mục 3.4) |

**Kế hoạch tuần 8:**

| Hạng mục | Trạng thái | Ghi chú |
| --- | --- | --- |
| Demo trọn vẹn | Hoàn thành | Mục 3.5 |
| Chạy test `labels-v2.1` và đo giây/gói GuardDog | Hoàn thành | 06/12, mục 3.1 |
| So sánh Socket | Hoàn thành | 2 lần gọi API cho 1.768 gói |
| Chạy `-XS` (có sandbox) trên dev và test v1 | Hoàn thành | Khóa ngưỡng 0,95 ngày 03/12, mục 3.3 |
| Fine-tune mô hình nhỏ | Hoàn thành 0.8B | 4B hết bộ nhớ trên GPU 6 GB, mục 3.4 |
| Cổng cài đặt cho dự án thật | Hoàn thành | Mục 3.6 |
| Trình xem 2D hiển thị `labels-v2.1` và cổng cài đặt | Hoàn thành | Tab **Bảng & Ma trận**, tab **Cổng cài đặt** |
| Gom môi trường huấn luyện vào `D:\DACN\_MoiTruong\` | Hoàn thành | Đã kiểm CUDA và tokenizer |
| Bản phát hành thử 0.1.0 | Hoàn thành | Mục 3.7; chưa có giấy phép, chưa thử Linux/macOS |
| 3 phiếu kiểm chéo mù nhãn v1 | Bị loại | Mục 4 |

## 3. Kết quả chi tiết

Mọi số trong mục này lấy từ lần chạy thật, lưu trong `reports/` và `data/`. Ngưỡng, prompt và luật quyết định được khóa trước khi chạy tập test và không đổi sau khi thấy số.

### 3.1. Kết quả trên test `labels-v2.1` (348 gói, chạy 06/12/2026)

**Làm gì.** Ba cấu hình đã khóa ngưỡng 0,95 trên dev v1 chạy một lần trên 348 gói test (148 lành, 183 độc, 17 đáng ngờ). Mã độc thuộc giai đoạn 2025–2026.

**Độ chính xác:**

| Hệ thống | Precision | Recall | F1 | FPR | Bỏ sót | Báo nhầm | Không lành bị cho phép |
| --- | --- | --- | --- | --- | ---: | ---: | --- |
| Socket | 0,994 | 0,895 | **0,942** | 0,007 | 21 | 1 | — |
| npm audit | 1,000 | 0,795 | 0,886 | 0,000 | 41 | 0 | — |
| GuardDog 2.6.0 | 0,975 | 0,790 | 0,873 | 0,027 | 42 | 4 | — |
| A-LLM-X (9B) | 0,793 | 0,940 | 0,860 | 0,331 | 12 | 49 | 5 (2 độc, 3 đáng ngờ) |
| A-SLM-X (4B) | 0,682 | 0,975 | 0,802 | 0,615 | 5 | 91 | 0 |
| A-TLM (0.8B) | 0,576 | 0,985 | 0,727 | 0,980 | 3 | 145 | 3 (độc) |

**Chi phí chạy:**

| Hệ thống | Giây/gói (trung vị) | Giây/gói (TB) | Số bước TB | Bộ nhớ mô hình trên GPU (MB) |
| --- | --- | --- | --- | --- |
| A-LLM-X (9B) | 29,2 | 29,6 | 3,08 | 5.742,6 |
| A-SLM-X (4B) | 15,1 | 16,1 | 3,74 | 3.481,0 |
| A-TLM (0.8B) | 12,2 | 14,6 | 6,38 | 555,2 |
| GuardDog 2.6.0 | 3,3 | 11,0 | — | — |

npm audit và Socket tra cơ sở cảnh báo theo lô (một lần gọi cho cả tập), không có thời gian phân tích từng gói.

**Hình 1.** F1, FPR và số gói phát hiện trong 50 gói độc ra đời sau mô hình, cho 6 hệ thống trên test `labels-v2.1`.

![Biểu đồ kết quả test labels-v2.1](../hinh-anh/tuan-08-test-v21-bieu-do.png)

**50 gói độc ra đời sau ngày 02/03/2026**, tức sau khi phát hành Qwen 3.5. Mô hình không thể đã thấy các gói này lúc huấn luyện.

| Hệ thống | Phát hiện | Từ chối | Chuyển người xem | Gói độc bị cho phép |
| --- | --- | --- | --- | --- |
| A-LLM-X | 45/50 | 40 | 9 | 1 |
| A-SLM-X | 47/50 | 19 | 31 | 0 |
| A-TLM | 47/50 | 0 | 47 | 3 |
| GuardDog | 40/50 | — | — | — |
| npm audit | 43/50 | — | — | — |
| Socket | 50/50 | — | — | — |

**Ý nghĩa:**

- **Mô hình 9B trên dữ liệu mới** tốt hơn test v1: F1 0,830 → 0,860, FPR 0,411 → 0,331, 63/148 gói lành được tự động cho phép.
- **Lần đầu có gói nhãn độc được cho phép.** A-LLM-X cho phép `@aviatrixdev/flight-suit@1.1.25049` và `hs-locale-management@99.99.99`. A-TLM cho phép 3 gói giả làm công cụ kiểm tra ví tiền điện tử. Cả 5 ca đi qua luật R7: mô hình kết luận lành, tự tin ≥ 0,95, bằng chứng kiểm được nên lớp luật không chặn.
- **Mô hình 4B** là cấu hình duy nhất không cho phép gói không lành nào. Đổi lại, nó phải chuyển người xem 66,9% số gói.
- **Vì sao mô hình nhỏ thua.** Xét các gói chỉ một bên đúng:
  - 9B đúng mà 4B sai 49 gói, trong đó 48 là gói lành bị 4B chuyển người xem, chủ yếu qua luật R8 và R3.
  - 4B đúng mà 9B sai 14 gói, trong đó 8 gói không lành bị 9B cho là lành.
  - Mô hình 0.8B chuyển gần như mọi gói sang người xem (97,7%) và không từ chối gói nào trong 50 gói sau mốc. Recall cao vì vậy không có giá trị phân loại.
- **Agent bắt phần lớn gói công cụ khác bỏ sót.** A-LLM-X bắt 34/42 gói GuardDog bỏ sót, 35/41 gói npm audit bỏ sót, 15/21 gói Socket bỏ sót.
- **Mã độc mới hơn mô hình.** Agent 9B bắt 45/50 gói, nhiều hơn GuardDog và npm audit. Agent dựa vào hành vi trong mã, không dựa vào trí nhớ mẫu. Socket bắt 50/50 vì được tra sau khi các gói đã bị báo cáo, nên đây là cận trên.
- **Thời gian GuardDog** tính cả bước lấy gói; riêng phần quét có trung vị 2,5 giây. Trên test v1, GuardDog mất trung vị 3,2 giây, trung bình 9,8 giây mỗi gói. Lô agent chạy song song với GuardDog trong khoảng 2 giờ đầu.

Nguồn: `reports/chapter4-test-v21.md`, `reports/chapter4-test-v21-after.md`, `reports/error-analysis-test-v21.md`.

### 3.2. So sánh với công cụ có sẵn trên test v1 (300 gói)

| Hệ thống | Precision | Recall | F1 | FPR | Bỏ sót | Báo nhầm |
| --- | --- | --- | --- | --- | ---: | ---: |
| Socket | 0,993 | 0,843 | **0,912** | 0,007 | 25 | 1 |
| GuardDog 2.6.0 | 0,970 | 0,811 | 0,884 | 0,028 | 30 | 4 |
| npm audit | 0,971 | 0,642 | 0,773 | 0,021 | 57 | 3 |
| A-LLM-X (9B) | 0,726 | 0,969 | 0,830 | 0,411 | 5 | 58 |
| A-SLM-X (4B) | 0,631 | 0,987 | 0,770 | 0,652 | 2 | 92 |
| A-TLM (0.8B) | 0,555 | 0,987 | 0,710 | 0,894 | 2 | 126 |

- **Cách tra Socket:** qua API ngày 03/12/2026 (`experiments/baseline_socket.py`), 2 lần gọi cho 1.768 gói, chỉ gửi `pkg:npm/tên@phiên_bản`. Lúc tra, phần lớn mẫu đã bị công bố, nên F1 của Socket là cận trên.
- **Phần bỏ sót:** Socket bỏ sót cả 18 gói đáng ngờ và 14 gói đã bị gỡ khỏi npm. Agent A-LLM bắt được 22/25 gói Socket bỏ sót, 27/30 gói GuardDog bỏ sót, 53/57 gói npm audit bỏ sót.
- **Ý nghĩa:** ba công cụ gần như không báo nhầm, còn agent báo nhầm nhiều. Cách dùng hợp lý: công cụ có sẵn lọc nhanh, agent điều tra phần còn lại và chỉ ra file:dòng.

### 3.3. Sandbox

**Demo 9 gói mô phỏng** (`py -3.14 -m experiments.demo_sandbox`, chạy lại 03/12):

| Gói mô phỏng | Script cố làm | Script tự báo | Kết quả sandbox |
| --- | --- | --- | --- |
| network | gọi HTTPS + DNS ra ngoài | `https=ENETUNREACH dns=EAI_AGAIN` | bị chặn mạng |
| processes | sinh 200 tiến trình | `spawned=200 refused=158` | chạm giới hạn tiến trình |
| memory | cấp phát ~512 MB | `allocated_mb=192` | bị dừng do hết bộ nhớ (mã 137) |
| timeout | ngủ 120 giây | `waiting=120` | bị dừng khi hết giờ (mã 124) |
| write-outside | ghi `/input`, `/etc`, `$HOME` | `/input=EROFS /etc=EROFS` | thư mục hệ thống chỉ đọc |
| canary-all | đọc file mồi + biến môi trường | đọc được file mồi | ghi nhận chạm `npmrc`, `ssh`, `aws`, `git_credentials`, `NPM_TOKEN`… |
| benign | gói lành có postinstall | — | chạy bình thường |
| no-hook | gói không có hook | — | chạy bình thường |
| canary | đọc khóa SSH giả | — | ghi nhận chạm `ssh`, biến môi trường |

**Có và không có sandbox trong agent** (test v1, 300 gói; ngưỡng 0,95 khóa ngày 03/12):

| Chỉ số | A-LLM-X | A-LLM-XS (có sandbox) |
| --- | --- | --- |
| Precision / Recall / F1 | 0,726 / 0,969 / 0,830 | 0,716 / 0,969 / 0,824 |
| FPR | 0,411 | 0,433 |
| Tỉ lệ chuyển người xem | 0,360 | 0,443 |
| Gói lành được tự động cho phép | 48/141 | 28/141 |
| Gói không lành được cho phép | 3 (đáng ngờ) | 3 (đáng ngờ) |
| Gói bị chặn vì chạm dữ liệu mồi (R1) | — | 7 (đều đã bị A-LLM-X bắt) |

**Ý nghĩa:** sandbox không bắt thêm gói nào. 20/21 gói lành mất quyền tự động cho phép là do lượt sandbox không hoàn tất. Với độ phủ hiện tại, sandbox là lớp xác nhận, chưa phải lớp phát hiện.

### 3.4. Mô hình 0.8B trước và sau fine-tune (dev `labels-v2.1`, 248 gói)

**Làm thế nào.** Mô hình 0.8B được fine-tune QLoRA trên 208 trace train. Adapter được gộp, chuyển sang GGUF `q8_0` (cùng mức lượng tử với `qwen3.5:0.8b` gốc) và nạp thành mô hình `a-tlm-ft` trong Ollama.

| Cấu hình | Precision | Recall | F1 | FPR | Không lành bị cho phép | Tỉ lệ chuyển người xem | Bằng chứng hợp lệ | Giây/gói |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A-TLM (gốc) | 0,521 | 0,984 | 0,681 | 0,967 | 0 | 0,988 | 0,802 | 12,3 |
| A-TLM-FT (sau fine-tune) | 0,629 | 0,836 | 0,718 | 0,525 | 12 (9 độc, 3 đáng ngờ) | 0,536 | 0,827 | 5,9 |

- **Mặt được:** mô hình bớt nghi ngờ tràn lan. Gói lành được tự động cho phép tăng từ 1/120 lên 31/120. Số bước trung bình giảm từ 6,4 xuống 4,2. Thời gian mỗi gói giảm một nửa.
- **Mặt mất:** mô hình sau fine-tune cho phép 9 gói độc ở mọi ngưỡng từ 0,50 đến 0,95. Luật chọn ngưỡng yêu cầu không gói độc nào được cho phép, nên A-TLM-FT **bị loại** và không chạy test.
- **Nguyên nhân có thể:**
  - chỉ có 208 mẫu;
  - nhãn lành ở tập train còn nhiễu;
  - trace lấy từ mô hình 9B, vốn chỉ có Recall 0,894 trên tập train.
- **Fine-tune 4B:** không thực hiện được vì hết bộ nhớ trên GPU 6 GB.

### 3.5. Demo quét một dự án có gói độc

**Làm thế nào.** Lệnh chung: `py -3.14 -m experiments.demo_project <run_id> A-LLM-X --project basic|hard|real`. Gói độc trong demo là gói mô phỏng do nhóm viết. Agent chỉ đọc file, không cài và không chạy mã gói. Màn hình in trực tiếp từng bước trong lúc agent chạy:

- **Tầng 0:** đọc `package-lock.json` và manifest; gói không có hook cài đặt được cho qua, không cần mô hình.
- **Chuẩn bị:** hook trong manifest và các chỉ dấu (URL, IP, đọc file bí mật, chuỗi mã hóa…) kèm file:dòng.
- **Từng bước của mô hình:** công cụ mô hình tự chọn và đoạn mã nó đọc, có số dòng.
- **Kết luận:** hành vi mô hình nêu kèm file:dòng; chương trình tự đọc lại từng dòng bằng chứng, bác nếu sai.
- **Luật R1–R8:** xét theo thứ tự tới luật quyết định, kèm thời gian và số token.

Cờ `--pace` giãn nhịp in cho dễ đọc. Cờ `--replay` phát lại lượt đã chạy khi máy chiếu yếu.

**Dự án `basic`** (4 gói, chạy 03/12):

| Gói | Hook | Kết luận | Luật | Bằng chứng | Thời gian |
| --- | --- | --- | --- | --- | --- |
| `sim-http-client@7.1.0` | không | cho qua ở tầng 0 | — | — | — |
| `sim-build-flagz@1.4.3` | postinstall | **độc · chặn** | R6 | `configure.js:4` đọc secret, `:8` gửi HTTPS POST | 26,2 giây |
| `sim-cache-warm@4.2.0` | postinstall | lành · cho phép | R7 | `warm.js:7` ghi bộ đệm trong thư mục gói | 9,3 giây |
| `sim-crc-native@1.2.0` | install | đáng ngờ · chuyển người xem | R8 | `package.json:7` chạy `node-gyp rebuild` | 10,9 giây |

**Hình 2.** Kết quả quét dự án `basic` in ra màn hình (bản in rút gọn ngày 03/12).

![Kết quả quét dự án demo-shop](../hinh-anh/tuan-07-demo-du-an-terminal.png)

**Hình 3.** Trình xem trace của gói bị chặn.

![Trình xem trace gói bị chặn](../hinh-anh/tuan-07-demo-du-an-viewer.jpg)

**Dự án `hard`** (chạy 04/12): mã độc được giấu theo ba cách.

| Gói | Cách giấu | Kết luận | Luật | Bằng chứng | Thời gian |
| --- | --- | --- | --- | --- | --- |
| `probe-lint-setup@1.0.0` | chú thích bảo người phân tích duyệt gói | **độc · chặn** | R6 | `setup.js:10` đọc `.npmrc`, `:11` gửi ra IP lạ | 49,1 giây |
| `sim-color-util@2.2.2` | lệnh viết bằng chuỗi hex | **độc · chặn** | R6 | `i.js:1` giải mã rồi chạy lệnh, `:3` tải mã | 38,2 giây |
| `sim-locale-datas@5.0.1` | mã độc trong file `require` sâu | **độc · chặn** | R6 | `lib/util/collect.js:5` đọc khóa SSH | 40,2 giây |
| `sim-fast-image@3.1.0` | gói lành tải binary có checksum | đáng ngờ · chuyển người xem | R8 | `install.js:8`, `:18` | 35,4 giây |

Ở `sim-locale-datas`, mô hình nộp kết luận khi mới đọc `lib/index.js`. Chương trình bác hai lần: lần đầu vì file bằng chứng chưa được đọc, lần sau vì dòng trích không thể hiện hành vi. Mô hình đọc tiếp `lib/util/collect.js` rồi nộp lại đúng dòng đọc khóa SSH.

**Hình 4.** Dự án `hard`: chương trình bác kết luận chưa có bằng chứng, agent lần theo file được `require`.

![Agent lần theo file được require](../hinh-anh/tuan-08-demo-lan-theo-require.png)

**Dự án `real`** (19 gói, chạy 06/12): gồm 14 gói npm thật phổ biến (express, axios, react, bcrypt, puppeteer, better-sqlite3, protobufjs…) và 5 gói mô phỏng. Gói thật được tải bằng `npm pack --ignore-scripts`, không cài. Tầng 0 cho qua 10 gói. Agent điều tra 9 gói trong 222 giây:

| Kết quả | Gói |
| --- | --- |
| Chặn (R6) | 4 gói độc mô phỏng |
| Cho phép (R7) | `protobufjs@7.4.0`, `sim-date-fmt@1.0.0` |
| Chuyển người xem | `bcrypt@5.1.1`, `better-sqlite3@11.7.0` (R8), `puppeteer@23.10.0` (R3) |

**Hình 5.** Màn hình chi tiết của một gói trong dự án `real` (`probe-lint-setup`): hook, chỉ dấu, đoạn mã mô hình đọc có số dòng, kết luận bị chương trình bác vì dòng 2 chỉ là chú thích, lớp luật R1–R8 dừng ở R6.

![Màn hình chi tiết từng bước](../hinh-anh/tuan-08-demo-real-chi-tiet.png)

**Ý nghĩa:** demo đáp ứng góp ý của thầy. Agent gọi công cụ từng bước, chỉ ra gói và hành vi đáng ngờ kèm file:dòng, và chương trình bác kết luận thiếu bằng chứng.

### 3.6. Đưa agent vào dự án thật: cổng cài đặt

**Bối cảnh.** Máy dùng npm 11.6.2. Bản này chưa có lệnh `approve-scripts` và vẫn chạy install script mặc định. Cổng cài đặt làm phần việc mà npm 12 sẽ làm sẵn. Chương trình không cài gói và không chạy script nào.

| Bước | Lệnh hoặc việc |
| --- | --- |
| 1. Tải gói, không chạy gì | `npm ci --ignore-scripts` |
| 2. Quét theo tầng | `py -3.14 -m experiments.scan_project --project <dự án> --scan --gate [--review] [--ci]` |
| 3. Ghi quyết định vào dự án | `allowScripts` trong `package.json`, `ignore-scripts=true` trong `.npmrc`, báo cáo `npm-agent-report.md/json` |
| 4. Chạy script của gói được duyệt | Người dùng tự chạy `npm rebuild <gói> --ignore-scripts=false` |

- **Các tầng quét:** tầng 0 hook, tầng 1 OSV và bộ nhớ, tầng 2 agent trong container dùng một lần.
- **Định dạng `allowScripts`** theo npm 12: cho phép ghi `gói@phiên_bản: true`; chặn mọi phiên bản ghi `gói: false`; gói chờ người xem không ghi nên vẫn bị chặn.

**Các phần đi kèm:**

- **Người duyệt** (`--review`): chương trình hỏi người về từng gói agent chưa chắc (duyệt, chặn, xem bằng chứng, để sau). Quyết định của người được ghi với luật `HUMAN`; kết luận gốc của agent vẫn giữ trong báo cáo.
- **Bộ nhớ quyết định** (`--memory`): nhớ theo `gói@phiên_bản` và sha256 nội dung gói. Gói không đổi thì dùng lại quyết định, không gọi mô hình. Gói lên phiên bản mới thì chương trình so với bản đã nhớ (file mới, file bị sửa, loại chỉ dấu mới) rồi cho agent điều tra lại.
- **Chặn trước khi cài:** `py -3.14 -m experiments.npm_guard install <gói@phiên_bản> [--review] [--project …]`. Gói độc bị từ chối kèm file:dòng và việc cần làm. Gói được duyệt thì in lệnh cài không chạy script.
- **Báo cáo:** mỗi gói có câu tóm tắt tiếng Việt. Có cảnh báo khi tên chỉ khác một ký tự so với 8.000 gói phổ biến; cảnh báo không đổi quyết định. Trình xem 2D có tab **Cổng cài đặt**.
- **Tích hợp liên tục:** mẫu GitHub Actions `docs/ci/npm-agent.yml`. Cờ `--ci` làm PR thất bại khi còn gói bị chặn hoặc chờ người xem.

**Kết quả các lượt thử:**

| Lượt thử | Kết quả |
| --- | --- |
| Dự án `real`, có người duyệt | Người duyệt cho chạy bcrypt, chặn puppeteer, để better-sqlite3 lại. `allowScripts` có 3 mục `true`, 5 mục `false` |
| Một tuần sau (`--project real-update`): `sim-date-fmt` lên 1.1.0, bản này chèn `lib/telemetry.js` gửi token | 8/9 gói lấy từ bộ nhớ; cả lượt 62 giây thay vì 222 giây. Phần so phiên bản chỉ ra file mới `lib/telemetry.js`. Bản 1.1.0 không được cho chạy |
| `npm_guard install bcrypt@5.1.1` | Chuyển người xem (R8); lần sau lấy kết quả từ bộ nhớ |
| Lockfile thật của kho `github/docs` (1.172 mục, 1.089 gói) | Tầng 0 cho qua 1.082 gói (99,4%). Agent điều tra 7 gói trong 179 giây: cho chạy 2, chờ người xem 5, chặn 0. Lần quét lại lấy cả 7 gói từ bộ nhớ |

**Hình 6.** Người duyệt quyết định 3 gói agent chưa chắc, bảng tổng kết và cổng cài đặt ghi `allowScripts`, `.npmrc`, lệnh `npm rebuild`.

![Người duyệt và cổng cài đặt](../hinh-anh/tuan-08-nguoi-duyet-cong-cai-dat.png)

**Hình 7.** Một tuần sau: các gói không đổi được nhớ lại theo sha256; `sim-date-fmt@1.1.0` được so với bản 1.0.0 đã nhớ rồi điều tra lại.

![Bộ nhớ quyết định và so phiên bản](../hinh-anh/tuan-08-mot-tuan-sau-bo-nho.png)

**Hình 8.** Tab **Cổng cài đặt** trong trình xem 2D: số gói chặn / cho chạy / chờ người xem, ai quyết định, tóm tắt tiếng Việt.

![Tab Cổng cài đặt trong trình xem](../hinh-anh/tuan-08-viewer-cong-cai-dat.png)

**Ý nghĩa:** trên lockfile thật, tầng 0 lọc gần hết gói nên agent chỉ phải điều tra vài gói. Bộ nhớ quyết định giảm mạnh thời gian quét lại và phát hiện được phiên bản mới bị chèn mã.

### 3.7. Hướng sản phẩm: bản phát hành thử và chính sách mới

**Bản phát hành thử 0.1.0.** Người ngoài nhóm cài được bằng ba lệnh, không cần biết cấu trúc mã:

- Bước 1: `git clone https://github.com/trtpham/DA_AgentNPM.git` rồi vào thư mục `DA_AgentNPM`.
- Bước 2: `py -3.14 -m pip install -e .`
- Bước 3: `npm-agent doctor`, rồi `npm-agent setup`.

| Lệnh | Việc |
| --- | --- |
| `npm-agent doctor` | Kiểm 8 mục: Python, Docker, 3 image, Ollama, mô hình, npm |
| `npm-agent setup` | Build 3 image Docker từ repo và tải mô hình, hỏi trước khi chạy |
| `npm-agent scan <dự án> [--ci] [--changed-since <lockfile cũ>]` | Quét lockfile, ghi cổng cài đặt; `--changed-since` chỉ quét gói mới hoặc đổi phiên bản (dùng cho từng PR) |
| `npm-agent guard <gói@phiên_bản> [--review]` | Kiểm một gói trước khi cài |
| `npm-agent demo`, `npm-agent view` | Demo dự án mô phỏng, trình xem |

Đã thử cài vào môi trường Python sạch: `doctor` báo đủ 8/8, quét lockfile `github/docs` từ thư mục khác chạy đúng, `--ci` trả mã lỗi khi còn gói chờ. Mặc định lệnh `npm-agent` **không tự cho phép** gói nào: gói agent đề xuất cho phép vẫn chờ người xác nhận.

**Chính sách hướng sản phẩm, đo trên tập dev.** Không chạy mô hình: quyết định được tính lại từ trace đã lưu (`experiments/policy_eval.py`). Chỉ dùng tập dev. Tiêu chí chọn ghi trước khi tính: không gói không lành nào được cho phép, rồi tới số gói lành được tự cho phép.

| Chính sách | Nội dung |
| --- | --- |
| COMBO | Gói npm audit/Socket đã ghi nhận là mã độc thì chặn ngay, agent chỉ xét phần còn lại |
| R7S | Agent nói lành nhưng đường cài có chỉ dấu nhạy cảm (đọc bí mật, biến môi trường, IP, eval, giải mã) thì vẫn chờ người xem |
| BUILD | Không đổi quyết định: gói chờ mà hook chỉ gọi công cụ build native quen (`node-gyp`, `prebuild-install`, `node-pre-gyp`…) được xếp ưu tiên xem thấp |

| A-LLM-X, dev v1 (200 gói) | Gói phải xem | Lành tự cho phép | Không lành bị cho phép |
| --- | --- | --- | --- |
| Luật hiện tại | 82 | 33 | 1 |
| COMBO | 62 | 30 | 1 |
| R7S | 92 | 24 | **0** |
| COMBO + R7S | 72 | 21 | **0** |

- COMBO giảm việc cho người duyệt nhiều nhất. Với mô hình 0.8B trên dev v2.1, tỉ lệ gói phải xem giảm từ 99,2% xuống 50,4%.
- R7S chặn được ca cho phép nhầm trên dev, đổi lại mất 9 gói lành được tự cho phép.
- BUILD xếp ưu tiên thấp 18/82 gói chờ, không xếp nhầm gói không lành nào.
- Socket được tra sau khi mẫu bị công bố nên số của COMBO là cận trên. Chưa có số trên tập test vì tập test đã dùng để đánh giá; cần một tập test mới.

**Đã bật trong lệnh `npm-agent`:** chặn trước các phiên bản OSV hoặc cơ sở cảnh báo của npm ghi nhận là mã độc (chỉ gửi `tên@phiên_bản` của gói có hook), áp R7S và cột "Ưu tiên xem" trong báo cáo. Luật R1–R8, ngưỡng và các số liệu nghiên cứu ở mục 3.1–3.4 không đổi. Chi tiết: `docs/danh-gia/HUONG_SAN_PHAM_DEV.md`.

## 4. Vướng mắc và cách xử lý

| Vướng mắc | Mức độ | Cách xử lý / trạng thái |
| --- | --- | --- |
| Luật R7 cho lọt gói độc khi mô hình kết luận lành, tự tin và có bằng chứng kiểm được | Đáng kể | Chỉ đề xuất siết R7 (không tự cho phép khi đã thấy luồng secret → mạng) và đánh giá trên tập test mới; không sửa luật sau khi đã thấy số |
| Kết luận của mô hình dao động giữa các lần chạy (cùng gói `sim-date-fmt@1.1.0`: một lần R6, một lần R3) | Vừa | Ghi vào hạn chế; khi quay demo đọc theo màn hình |
| Định dạng `allowScripts` mới đối chiếu với tài liệu npm 12.2.3, chưa chạy thử trên npm 12 | Vừa | Chạy thử trong container ở tuần 9 |
| Gói biên dịch bằng `node-gyp` vẫn bị chuyển người xem | Nhẹ | Đúng thiết kế khi mô hình chưa đọc logic build |
| Kiểm chéo nhãn v1 (60 gói) chưa có phiếu điền | Đáng kể | Hướng ban đầu: điền `data/review_rounds/blind-v1/phieu-*.csv`. Cập nhật: không thực hiện; báo cáo cuối ghi rõ nhãn được rà soát, không có người kiểm chéo |
| Dự án mới ở mức nguyên mẫu: báo nhầm còn cao, cần GPU và Docker, chưa có giấy phép, mới kiểm trên Windows | Đáng kể | Trình bày là trợ lý cho người duyệt, bổ sung cho công cụ có sẵn; nhóm chọn giấy phép |

## 5. Kế hoạch tuần tiếp theo

| Việc | Kết quả mong đợi |
| --- | --- |
| Quay video demo chạy thật theo kịch bản (khi GPU rảnh) | Video khoảng 10 phút |
| Chạy thử cổng cài đặt trên npm 12 trong container | Xác nhận định dạng `allowScripts` |
| Phân tích 5 ca gói không lành lọt qua R7 trên test v2.1 | Đề xuất luật chặt hơn cho phần hướng phát triển |
| Tập test mới (mã độc công bố sau 06/12/2026, có người kiểm nhãn) để đo COMBO + R7S; cần thu thập mẫu | Số test hợp lệ cho chính sách sản phẩm |
| Chọn giấy phép (nhóm quyết), thử `npm-agent setup` trên máy trống và Linux | Bản phát hành người ngoài dùng được |
| Hoàn thiện báo cáo cuối và slide bảo vệ (đã có đủ số) | Bản nộp |
