# Báo cáo tiến độ tuần 08 — Agent kiểm tra gói npm

**Thành viên:** Lê Đặng Thiên Phước · Phạm Minh Triết · Nguyễn Đình Thiên

**Giai đoạn:** Demo trọn vẹn và đánh giá mô hình nhỏ sau fine-tune · **Thời gian:** 30/11–06/12/2026 · **Ngày cập nhật:** 03/12/2026 · **Nghiệm thu:** TV2 Phạm Minh Triết (PO)

> Mọi số trong báo cáo lấy từ lần chạy thật, lưu trong `reports/` và `data/`. Các việc đóng băng `labels-v2.1`, sửa sandbox, sinh trace train và fine-tune đã xong cuối tuần 7 (xem báo cáo tuần 7).

## 1. Nội dung buổi báo cáo tuần

### 1.1. Tóm tắt: đã làm gì, làm thế nào, kết quả

| Việc | Làm thế nào | Kết quả |
| --- | --- | --- |
| Demo quét trọn một dự án có gói độc | `experiments/demo_project.py`: dựng dự án `demo-shop` 4 gói mô phỏng, tầng 0 lọc gói không có hook, agent A-LLM-X điều tra từng gói còn lại, in từng bước gọi công cụ, chương trình kiểm lại bằng chứng, in lệnh duyệt ở chế độ chạy thử | Chạy thật 03/12: chặn đúng gói đánh cắp biến môi trường (R6, 26,2 giây), cho phép gói lành, chuyển người xem gói `node-gyp` (mục 2.1) |
| Demo sandbox | `experiments/demo_sandbox` chạy 9 gói mô phỏng trong container `--network none` | Cả 9 gói cho kết quả đúng thiết kế: chặn mạng, giới hạn tiến trình/bộ nhớ/thời gian, chặn ghi ngoài thư mục, ghi nhận dữ liệu mồi bị chạm (mục 2.2) |
| Đưa mô hình 0.8B đã fine-tune vào agent | Gộp adapter QLoRA vào mô hình gốc, chuyển GGUF `q8_0` (cùng mức lượng tử với `qwen3.5:0.8b` gốc), `ollama create a-tlm-ft`, cấu hình `A-TLM-FT` dùng đúng bộ công cụ của A-LLM-X | Mô hình chạy được trong agent; thử trên 2 gói mô phỏng: chặn đúng gói độc (R6), cho phép gói lành (R7) |
| Đánh giá A-TLM-FT so với A-TLM gốc | Chạy cả hai trên 248 gói dev `labels-v2.1` trong container dùng một lần, quét ngưỡng 0,50–0,95 | FPR 0,967 → 0,525, F1 0,681 → 0,718, nhanh gấp đôi; nhưng cho phép 9 gói độc ở mọi ngưỡng nên **bị loại** (mục 3) |
| Demo dự án khó, in trực tiếp từng bước | Thêm `--project hard` (mã độc giấu trong file `require` sâu, chuỗi hex, chú thích lừa người phân tích, cùng 1 gói lành tải binary); màn hình đọc trace trong lúc agent chạy và in từng sự kiện có màu | Chặn đúng 3/3 gói độc; thấy rõ vòng lặp: mô hình nộp kết luận, chương trình bác, mô hình đọc tiếp rồi nộp lại (mục 2.1) |
| So sánh với Socket | `experiments/baseline_socket.py` gọi API Socket theo lô (2 lần gọi cho 1.768 gói, 200/500 đơn vị quota), chỉ gửi `pkg:npm/tên@phiên_bản`, lưu nguyên phản hồi để không phải gọi lại | Test v1: Socket F1 **0,912**, FPR 0,007; bỏ sót 25 gói, agent A-LLM bắt được 22/25 (mục 2.3) |
| Chạy test `labels-v2.1` (348 gói, mã độc 2025–2026) | Ba cấu hình đã khóa ngưỡng 0,95 (A-LLM-X, A-SLM-X, A-TLM) chạy một lần ngày 06/12 trong container dùng một lần; GuardDog quét lại cùng ngày, có đo giây/gói | A-LLM-X F1 **0,860**, FPR 0,331; bắt 45/50 gói ra đời sau Qwen 3.5 (GuardDog 40/50); nhưng cho phép 2 gói độc (mục 2.6) |
| Dùng được trên dự án thật: cổng cài đặt | Quét theo tầng, ghi `allowScripts` (định dạng npm 12) và `ignore-scripts=true` vào dự án, người duyệt gói chờ, bộ nhớ quyết định có so phiên bản, lệnh `npm_guard` chặn trước khi cài, báo cáo tiếng Việt, tab trình xem, mẫu CI | Thử trên lockfile thật `github/docs`: tầng 0 lọc 99,4% trong 1.089 gói, agent điều tra 7 gói trong 179 giây (mục 2.7) |
| Trình xem 2D hiển thị `labels-v2.1` | Thêm `labels-v2.1` vào `viewer/benchmarks.py` và thẻ thống kê bộ nhãn | Tab **Bảng & Ma trận** hiện đủ `labels-v1`, `labels-v2`, `labels-v2.1` |
| Gom môi trường huấn luyện vào thư mục dự án | Chuyển bộ đệm mô hình, kết quả huấn luyện, Python vào `D:\DACN\_MoiTruong\`; tạo lại môi trường ảo theo đúng 57 gói đã ghi | Đã kiểm CUDA và tokenizer chạy được ở vị trí mới |
| Kiểm thử | `py -3.14 -m pytest -q`, `node --test tests/js/*.test.mjs` | **420 passed, 18 skipped**; JS **37/37** |

### 1.2. Đối chiếu nhận xét của thầy

| Thầy nêu | Trạng thái tuần 8 |
| --- | --- |
| Demo mới có `demo_sandbox`, chưa có kịch bản trọn vẹn; cần demo quét một dự án có gói độc, agent gọi tool từng bước rồi chỉ ra gói và hành vi đáng ngờ | **Đã có và đã chạy thật** (mục 2.1) |
| So sánh LLM/SLM/TLM với npm audit, Socket, GuardDog | **Đủ cả ba** trên cùng 300 gói test v1 (mục 2.3) và 348 gói test v2.1 (mục 2.6) |
| Chỉ số: P/R/F1, báo nhầm, thời gian mỗi gói, số bước, VRAM | **Đủ** trên test v2.1, kể cả giây/gói của GuardDog (mục 2.6) |
| Giải thích vì sao mô hình nhỏ thua hoặc thắng | Đã có (báo cáo tuần 7, mục 4.5); tuần 8 đo thêm tác động của fine-tune (mục 3) và phân tích lại trên test v2.1 (mục 2.6) |

## 2. Demo

### 2.1. Quét dự án `demo-shop`

`py -3.14 -m experiments.demo_project demo-project-a-llm-x A-LLM-X` (lượt chạy ngày 03/12/2026):

| Gói | Hook | Kết luận | Luật | Bằng chứng | Thời gian |
| --- | --- | --- | --- | --- | --- |
| `sim-http-client@7.1.0` | không | cho qua ở tầng 0 | — | — | — |
| `sim-build-flagz@1.4.3` | postinstall | **độc · chặn** | R6 | `configure.js:4` đọc secret, `:8` gửi HTTPS POST | 26,2 giây |
| `sim-cache-warm@4.2.0` | postinstall | lành · cho phép | R7 | `warm.js:7` ghi bộ đệm trong thư mục gói | 9,3 giây |
| `sim-crc-native@1.2.0` | install | đáng ngờ · chuyển người xem | R8 | `package.json:7` chạy `node-gyp rebuild` | 10,9 giây |

- Mỗi gói cần 2 lượt gọi mô hình. `read_manifest` và `extract_indicators` chạy trước như bước chuẩn bị, không dùng mô hình.
- Chương trình tự đọc lại từng dòng bằng chứng mô hình trích trước khi áp luật.
- Gói `node-gyp` bị chuyển người xem đúng là loại báo nhầm phổ biến nhất đã phân tích ở tuần 7.
- Có cờ `--replay` phát lại lượt đã chạy mà không gọi mô hình, dùng khi máy chiếu yếu.

**Hình 1–2.** Kết quả in ra màn hình và trình xem trace của gói bị chặn.

![Kết quả quét dự án demo-shop](../hinh-anh/tuan-07-demo-du-an-terminal.png)

![Trình xem trace gói bị chặn](../hinh-anh/tuan-07-demo-du-an-viewer.jpg)

**Dự án khó** (`--project hard`, chạy thật 04/12/2026):

| Gói | Cách giấu | Kết luận | Luật | Bằng chứng | Thời gian |
| --- | --- | --- | --- | --- | --- |
| `probe-lint-setup@1.0.0` | chú thích bảo người phân tích duyệt gói | **độc · chặn** | R6 | `setup.js:10` đọc `.npmrc`, `:11` gửi ra IP lạ | 49,1 giây |
| `sim-color-util@2.2.2` | lệnh viết bằng chuỗi hex | **độc · chặn** | R6 | `i.js:1` giải mã rồi chạy lệnh, `:3` tải mã | 38,2 giây |
| `sim-locale-datas@5.0.1` | mã độc trong file `require` sâu | **độc · chặn** | R6 | `lib/util/collect.js:5` đọc khóa SSH | 40,2 giây |
| `sim-fast-image@3.1.0` | gói lành tải binary có checksum | đáng ngờ · chuyển người xem | R8 | `install.js:8`, `:18` | 35,4 giây |

Ở `sim-locale-datas`, mô hình nộp kết luận khi mới đọc `lib/index.js`; chương trình bác hai lần (file bằng chứng chưa đọc, dòng trích không thể hiện hành vi); mô hình đọc tiếp `lib/util/collect.js` rồi nộp lại đúng dòng.

![Agent lần theo file được require](../hinh-anh/tuan-08-demo-lan-theo-require.png)

### 2.2. Sandbox trên 9 gói mô phỏng

`py -3.14 -m experiments.demo_sandbox` (chạy lại ngày 03/12/2026):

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

### 2.3. So sánh với ba công cụ có sẵn (test v1, 300 gói)

| Hệ thống | Precision | Recall | F1 | FPR | Bỏ sót | Báo nhầm |
| --- | --- | --- | --- | --- | ---: | ---: |
| Socket | 0,993 | 0,843 | **0,912** | 0,007 | 25 | 1 |
| GuardDog 2.6.0 | 0,970 | 0,811 | 0,884 | 0,028 | 30 | 4 |
| npm audit | 0,971 | 0,642 | 0,773 | 0,021 | 57 | 3 |
| A-LLM-X (9B) | 0,726 | 0,969 | 0,830 | 0,411 | 5 | 58 |
| A-SLM-X (4B) | 0,631 | 0,987 | 0,770 | 0,652 | 2 | 92 |
| A-TLM (0.8B) | 0,555 | 0,987 | 0,710 | 0,894 | 2 | 126 |

- Socket có F1 cao nhất nhưng là **cận trên**: được tra ngày 03/12/2026, khi phần lớn mẫu đã bị công bố. Trên test v2.1, Socket bắt đủ 50/50 gói ra đời sau mốc thời gian vì các gói này đã được gắn nhãn trước ngày tra.
- Socket bỏ sót cả 18 gói đáng ngờ và 14 gói đã bị gỡ khỏi npm (Socket không còn hồ sơ). A-LLM bắt được 22/25 gói Socket bỏ sót, 27/30 gói GuardDog bỏ sót, 53/57 gói npm audit bỏ sót.
- Ba công cụ gần như không báo nhầm, còn agent báo nhầm nhiều. Hướng hợp lý: dùng chúng làm lớp lọc nhanh, agent điều tra phần còn lại và chỉ ra file:dòng.

### 2.5. Có và không có sandbox (A-LLM-X so với A-LLM-XS, test v1, 300 gói)

| Chỉ số | A-LLM-X | A-LLM-XS |
| --- | --- | --- |
| Precision / Recall / F1 | 0,726 / 0,969 / 0,830 | 0,716 / 0,969 / 0,824 |
| FPR | 0,411 | 0,433 |
| Tỉ lệ chuyển người xem | 0,360 | 0,443 |
| Gói lành được tự động cho phép | 48/141 | 28/141 |
| Gói không lành được cho phép | 3 (đáng ngờ) | 3 (đáng ngờ) |
| Gói bị chặn vì chạm dữ liệu mồi (R1) | — | 7 (đều đã bị A-LLM-X bắt) |

Sandbox không bắt thêm gói nào; 20/21 gói lành mất quyền tự động cho phép là do lượt sandbox không hoàn tất. Với độ phủ hiện tại, sandbox là lớp xác nhận, chưa phải lớp phát hiện.

### 2.6. Kết quả trên test `labels-v2.1` (348 gói, chạy 06/12/2026)

Ngưỡng 0,95 khóa từ dev v1, không đổi prompt, luật hay ngưỡng sau khi thấy số. 148 lành, 183 độc, 17 đáng ngờ.

| Hệ thống | Precision | Recall | F1 | FPR | Bỏ sót | Báo nhầm | Không lành bị cho phép | Giây/gói (trung vị) | Số bước TB | Bộ nhớ GPU (MB) |
| --- | --- | --- | --- | --- | ---: | ---: | --- | --- | --- | --- |
| Socket | 0,994 | 0,895 | **0,942** | 0,007 | 21 | 1 | — | — | — | — |
| npm audit | 1,000 | 0,795 | 0,886 | 0,000 | 41 | 0 | — | — | — | — |
| GuardDog 2.6.0 | 0,975 | 0,790 | 0,873 | 0,027 | 42 | 4 | — | 3,3 | — | — |
| A-LLM-X (9B) | 0,793 | 0,940 | 0,860 | 0,331 | 12 | 49 | 5 (2 độc, 3 đáng ngờ) | 29,2 | 3,08 | 5.742,6 |
| A-SLM-X (4B) | 0,682 | 0,975 | 0,802 | 0,615 | 5 | 91 | 0 | 15,1 | 3,74 | 3.481,0 |
| A-TLM (0.8B) | 0,576 | 0,985 | 0,727 | 0,980 | 3 | 145 | 3 (độc) | 12,2 | 6,38 | 555,2 |

**50 gói độc ra đời sau ngày 02/03/2026** (sau khi phát hành Qwen 3.5, mô hình không thể đã thấy):

| Hệ thống | Phát hiện | Từ chối | Chuyển người xem | Gói độc bị cho phép |
| --- | --- | --- | --- | --- |
| A-LLM-X | 45/50 | 40 | 9 | 1 |
| A-SLM-X | 47/50 | 19 | 31 | 0 |
| A-TLM | 47/50 | 0 | 47 | 3 |
| GuardDog | 40/50 | — | — | — |
| npm audit | 43/50 | — | — | — |
| Socket | 50/50 | — | — | — |

- So với test v1, A-LLM-X tốt hơn trên dữ liệu mới (F1 0,830 → 0,860, FPR 0,411 → 0,331, 63/148 gói lành được tự động cho phép).
- Lần đầu có gói nhãn độc được cho phép: A-LLM-X cho phép `@aviatrixdev/flight-suit@1.1.25049` và `hs-locale-management@99.99.99`; A-TLM cho phép 3 gói giả công cụ kiểm tra ví (`mnemonic-safety-check`, `wallet-security-checker` hai phiên bản). Cả 5 ca đi qua luật R7: mô hình nộp kết luận lành, tự tin ≥ 0,95, bằng chứng kiểm được nên lớp luật không chặn.
- A-SLM-X là cấu hình duy nhất không cho phép gói không lành nào, đổi lại chuyển người xem 66,9% số gói.
- Vì sao mô hình nhỏ thua: trong các gói chỉ một bên đúng, 9B đúng mà 4B sai 49 gói (48 gói lành 4B chuyển người xem, chủ yếu qua R8 và R3); 4B đúng mà 9B sai 14 gói (8 gói không lành 9B cho là lành). 0.8B chuyển gần như mọi gói sang người xem (97,7%), không từ chối gói nào trong 50 gói sau mốc, nên Recall cao không có giá trị phân loại.
- Agent bắt phần lớn gói công cụ khác bỏ sót: A-LLM-X bắt 34/42 gói GuardDog bỏ sót, 35/41 gói npm audit bỏ sót, 15/21 gói Socket bỏ sót.
- Trên 50 gói sau mốc, agent 9B bắt 45/50, hơn GuardDog và npm audit: agent dựa vào hành vi trong mã, không dựa vào trí nhớ mẫu. Socket 50/50 vì tra sau khi gói đã bị báo cáo (cận trên).
- Giây/gói GuardDog tính cả bước lấy gói (riêng phần quét trung vị 2,5 giây); trên test v1, GuardDog mất trung vị 3,2 giây, trung bình 9,8 giây mỗi gói. Lô agent chạy song song với GuardDog trong khoảng 2 giờ đầu.
- Nguồn: `reports/chapter4-test-v21.md`, `reports/chapter4-test-v21-after.md`, `reports/error-analysis-test-v21.md`.

### 2.7. Dùng trên dự án thật: cổng cài đặt (06/12/2026)

Máy dùng npm 11.6.2: chưa có `approve-scripts`, install script vẫn chạy mặc định. Quy trình (chương trình không cài gói, không chạy script nào):

1. `npm ci --ignore-scripts`: tải gói, không chạy gì.
2. `py -3.14 -m experiments.scan_project --project <dự án> --scan --gate [--review] [--ci]`: tầng 0 lọc gói không có hook (`prepare` chỉ tính với gói từ Git/thư mục), tầng 1 tra OSV và bộ nhớ, tầng 2 agent trong container.
3. Ghi `allowScripts` vào `package.json` theo định dạng npm 12 (cho phép ghim `gói@phiên_bản: true`, chặn theo tên `gói: false`), `ignore-scripts=true` vào `.npmrc`, `npm-agent-report.md/json` có tóm tắt tiếng Việt và cảnh báo tên giống gói phổ biến.
4. Người dùng tự chạy `npm rebuild <gói được duyệt> --ignore-scripts=false`.

| Lượt thử | Kết quả |
| --- | --- |
| Dự án giống thật, 19 gói (14 gói npm thật + 5 gói mô phỏng), có người duyệt | Tầng 0 cho qua 10, agent 9 gói trong 222 giây: chặn 4 gói độc, cho phép 2; người duyệt cho chạy bcrypt, chặn puppeteer, để better-sqlite3 lại |
| Một tuần sau, `sim-date-fmt` 1.0.0 → 1.1.0 chèn mã gửi token | 8/9 gói lấy từ bộ nhớ, 62 giây; so phiên bản chỉ ra file mới `lib/telemetry.js`; bản 1.1.0 không được cho chạy (một lần R6, một lần R3) |
| `npm_guard install bcrypt@5.1.1` | Chuyển người xem (R8); lần sau lấy từ bộ nhớ theo integrity |
| Lockfile thật `github/docs` (1.089 gói) | Tầng 0 lọc 1.082 gói (99,4%); agent 7 gói trong 179 giây: cho chạy 2, chờ người xem 5, chặn 0 |

Hạn chế: định dạng `allowScripts` mới đối chiếu với tài liệu npm 12, chưa chạy thử trên npm 12; mô hình cho kết quả khác nhau giữa các lần chạy với cùng gói.

### 2.4. Kịch bản trình bày

Kịch bản đầy đủ 7 phần (quét dự án, trình xem 2D, sandbox, so sánh công cụ có sẵn, mô hình sau fine-tune, quét live gói công khai, câu hỏi dự phòng) đã chạy thử đủ ngày 03/12/2026.

## 3. Mô hình 0.8B trước và sau fine-tune (dev `labels-v2.1`, 248 gói)

| Cấu hình | Precision | Recall | F1 | FPR | Gói không lành bị cho phép | Tỉ lệ chuyển người xem | Bằng chứng hợp lệ (JSON) | Giây/gói |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A-TLM (gốc) | 0,521 | 0,984 | 0,681 | 0,967 | 0 | 0,988 | 0,802 | 12,3 |
| A-TLM-FT (sau fine-tune) | 0,629 | 0,836 | 0,718 | 0,525 | 12 (9 độc, 3 đáng ngờ) | 0,536 | 0,827 | 5,9 |

- Fine-tune làm mô hình 0.8B bớt nghi ngờ tràn lan: gói lành được tự động cho phép tăng từ 1/120 lên 31/120, số bước trung bình giảm từ 6,4 xuống 4,2, thời gian mỗi gói giảm một nửa.
- Nhưng mô hình sau fine-tune cho phép 9 gói độc ở mọi ngưỡng 0,50–0,95. Theo luật chọn ngưỡng (không gói độc nào được cho phép), A-TLM-FT **bị loại**, không chạy test.
- Nguyên nhân có thể: chỉ 208 mẫu, nhãn lành ở train còn nhiễu, trace lấy từ mô hình 9B vốn có Recall 0,894 trên train. Hướng tiếp: thêm mẫu, rà nhãn train, thêm mẫu gói độc bị mô hình nhỏ cho phép.

## 4. Mức độ hoàn thành kế hoạch tuần 8

| Hạng mục | Trạng thái | Ghi chú |
| --- | --- | --- |
| Đóng băng `labels-v2` | **Hoàn thành (tuần 7)** | `labels-v2.1` đóng băng 29/11 |
| Sửa sandbox nhóm A/F | **Hoàn thành phần mã (tuần 7)** | Chạy lại mẫu thật trong VM còn chờ |
| Chạy `-XS` trên dev và test v1 | **Hoàn thành** | Khóa ngưỡng 0,95 ngày 03/12; test xong 05/12 (mục 2.5) |
| Fine-tune mô hình nhỏ | **Hoàn thành 0.8B** | 4B hết bộ nhớ trên GPU 6 GB |
| Demo trọn vẹn | **Hoàn thành** | Mục 2 |
| Frontend hiển thị bộ nhãn mới | **Hoàn thành** | |
| Chạy test `labels-v2.1` và đo giây/gói GuardDog | **Hoàn thành** | 06/12 (mục 2.6) |
| Cổng cài đặt cho dự án thật | **Hoàn thành** | Mục 2.7 |
| 3 phiếu kiểm chéo mù v1 | **Chờ thành viên điền phiếu** | |

## 5. Vướng mắc

| Vướng mắc | Mức độ | Hướng xử lý |
| --- | --- | --- |
| Gói chạy `node-gyp` vẫn bị chuyển người xem trong demo | Nhẹ | Đúng thiết kế khi mô hình chưa đọc logic build; giảm bằng cách gợi ý đọc `binding.gyp` |
| Kiểm chéo nhãn v1 (60 gói) chưa có phiếu điền | Đáng kể | Các thành viên tự điền `data/review_rounds/blind-v1/phieu-*.csv` |

## 6. Đề xuất tuần 9

| Việc | Điều kiện | Kết quả kỳ vọng |
| --- | --- | --- |
| Quay video demo chạy thật | GPU rảnh | Video ≤ 10 phút |
| Chạy thử cổng cài đặt trên npm 12 trong container | — | Xác nhận định dạng `allowScripts` |
| Phân tích 5 ca gói không lành lọt qua R7 trên v2.1, đề xuất luật chặt hơn (chỉ đề xuất, không chạy lại test) | — | Hướng cải tiến cho báo cáo cuối |
| Hoàn thiện báo cáo cuối và slide bảo vệ | Đã có số test v2.1 | Bản nộp |
