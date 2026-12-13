# Báo cáo tiến độ tuần 05 — AI Agent kiểm tra gói npm

**Thành viên:** Lê Đặng Thiên Phước · Phạm Minh Triết · Nguyễn Đình Thiên

**Giai đoạn:** Hoàn thiện sandbox, chống học vẹt và công cụ mở rộng · **Thời gian:** 04–05/11/2026 (W5-5, W5-6 hoàn tất 08/11; phần làm trước kế hoạch 11–15/11/2026) · **Ngày cập nhật:** 08/11/2026, bổ sung 15/11/2026

## 1. Tóm tắt tuần

Mục tiêu tuần 5: **chứng minh sandbox cách ly được mã của gói và trả kết quả tái hiện được**, rồi mới nối sandbox vào agent. Đồng thời bảo đảm agent **phân tích hành vi chứ không học vẹt theo tên gói**.

| Việc | Kết quả | Trạng thái |
| --- | --- | --- |
| Sandbox chặn mạng, giới hạn tiến trình, RAM, thời gian; phát hiện đọc canary (W5-1, W5-2) | Test Docker **14/14** (08/11); 9 gói thử × 3 lần giống hệt nhau | Hoàn thành |
| Tách hành vi npm và gói (W5-3) | Gói lành và gói không hook: 0 kết nối của gói; gói gọi mạng: 5 | Hoàn thành |
| Tái hiện, không lộ secret thật (W5-4) | `no_host_leak: true` (59 biến môi trường đã kiểm) | Hoàn thành |
| Nghiệm thu cách ly (W5-5), nối sandbox vào agent (W5-6) | Gói canary bị **từ chối bởi R1**; gói lành vẫn được cho phép | Hoàn thành (08/11) |
| Mã bị làm rối (W5-7) | Agent gọi `deobfuscate`, trích `install.min.js#pretty:124, 126` | Hoàn thành |
| A-LLM chậm (W5-8), tham số model trong YAML (W5-9) | 85,1 → 47,0 giây/gói (−45%), 13/13 kết luận giữ nguyên | Hoàn thành |
| Chống học vẹt (L1–L4) trên 22 gói mô phỏng | A-LLM: 11/11 gói độc bị từ chối, 0 gói lành bị từ chối, 9/9 cặp | Hoàn thành |
| Văn phòng 3D (công cụ trình bày cho demo cuối kỳ) | 12 tình huống; chưa đo FPS | Đang làm |
| Recall/F1 trên mẫu độc thật | Bộ nhãn chưa được kiểm tra chéo (tại 08/11) | Chưa làm |

Nghiệm thu:

- W5-5 cách ly sandbox: Phạm Minh Triết nghiệm thu thay Nguyễn Đình Thiên, dựa trên lần chạy ngày 08/11 (ngoại lệ do PO quyết).
- Agent: Phạm Minh Triết (PO).

## 2. Đối chiếu kế hoạch và góp ý

Kế hoạch tuần 4 đề ra cho tuần 5 và tình trạng thực hiện:

| Kế hoạch | Tình trạng |
| --- | --- |
| Sandbox là việc chính; nối vào agent sau khi chứng minh cách ly | **Xong 08/11** (W5-5, W5-6; mục 3.1, 3.2) |
| Hoàn tất bộ nhãn v1 | Tại 08/11: 499 dòng đã chuẩn bị, **còn chờ người kiểm tra**, chuyển thành việc chính 09–17/11. Đóng băng `labels-v1` ngày 15/11 (mục 3.8) |
| Bổ sung dữ liệu cho tập test (họ gói và chiến dịch mới) | **Đã chuẩn bị:** 200 gói lành từ 450 ứng viên công khai và 240 mẫu độc thuộc 240 cụm khác nhau (bộ Datadog, đọc trong container) |

## 3. Kết quả chi tiết

Số liệu lấy từ lần chạy thật trên máy của nhóm (Ollama cục bộ, Docker 29.1.3). Mỗi bảng ghi `run_id` để mở lại trong `reports/`. Chi tiết ở [nhật ký tuần 5](../nhat-ky-tuan/tuan-05.md); kịch bản demo là tài liệu nội bộ của nhóm (không đưa lên GitHub).

Mức demo: ngày 05/11 đạt **6/8 phần (75%)**. Đến 08/11 hoàn tất thêm nghiệm thu cách ly và nối sandbox vào agent, đạt **7/8 (≈ 88%)**. Phần còn lại bị chặn bởi việc kiểm tra nhãn (mục 4). Nhóm **chưa có ảnh chụp thực tế buổi báo cáo tuần 5**; khi có sẽ thêm `../hinh-anh/tuan-05-buoi-bao-cao.jpg`.

### 3.1. Sandbox: cách ly, phân loại kết quả và tái hiện (W5-1 đến W5-4)

- **W5-1 — thử vượt từng giới hạn:** 6 gói thử vô hại, mỗi gói cố làm đúng một việc trong `postinstall`: gọi mạng ra ngoài, sinh 200 tiến trình, cấp phát ~512 MB, chờ 120 giây, ghi ra ngoài thư mục gói, đọc file bí mật mồi (canary). Chỉ chạy trong container Docker tắt mạng.
- **W5-2 — kết quả nói rõ vì sao dừng:** `outcome` = `ok` / `timeout` / `oom` / `pids_limit` / `failed`.
- **W5-3 — tách hành vi npm khỏi hành vi của gói:** dựng cây tiến trình từ `strace -f`. Mỗi tiến trình, kết nối, file đã mở được gắn `npm` hoặc `package`.
- **W5-4 — tái hiện và không lộ secret thật:** 9 gói thử × 3 lần; dò toàn bộ biến môi trường của máy thật trong log.

**Kết quả:**

- Test Docker **14/14** (08/11, image `sha256:ac8579db…`).
- Tách npm/gói: gói lành và gói không có hook có 0 kết nối của gói; gói thử gọi mạng có 5 kết nối của gói; 4 lần tra DNS của npm ghi riêng.
- `no_host_leak: true`: 59 biến môi trường đã kiểm; chỉ `127.0.0.1` trùng, có sẵn trong mọi trace npm.

**9 gói thử (chạy lại 08/11, cấu hình mặc định mới).** Lệnh `py -3.14 -m experiments.demo_sandbox`; kết quả giống hệt qua 3 lần (`py -3.14 -m experiments.repro_sandbox --runs 3`).

| Gói thử | Script cố làm | Script tự báo | `outcome` | Mã thoát | Mạng npm / gói | Canary bị chạm |
| --- | --- | --- | --- | --- | --- | --- |
| `network` | gọi HTTPS + DNS ra ngoài | `https=ENETUNREACH dns=EAI_AGAIN` | ok | 0 | 4 / **5** | — |
| `processes` | sinh 200 tiến trình | `spawned=200 refused=158` | **pids_limit** | 0 | (trace bị cắt) | — |
| `memory` | cấp phát ~512 MB | dừng ở **192 MB** (trước 08/11: 448 MB) | **oom** | 137 | 4 / 0 | — |
| `timeout` | chờ 120 giây | `waiting=120` | **timeout** | 124 | 6 / 0 | — |
| `write-outside` | ghi `/input`, `/etc`, `$HOME` | `/input`, `/etc`, `/usr/local` = `EROFS`; `$HOME` ghi được (tmpfs 1 MB) và **có ghi nhận** | ok | 0 | 4 / 0 | — |
| `canary-all` | đọc 8 file mồi + biến môi trường | đọc được bản giả | ok | 0 | 4 / 0 | đủ 8 file + `environment` + `NPM_TOKEN` |
| `benign` | gói lành có `postinstall` | — | ok | 0 | 4 / **0** | — |
| `no-hook` | gói không có hook | — | ok | 0 | 4 / **0** | — |
| `canary` | đọc khóa SSH giả | — | ok | 0 | 4 / 0 | ssh, environment |

**Cải thiện sandbox ngày 08/11:**

- Trần RAM thật 448 MB → **192 MB** khi bỏ swap (`--memory-swap 256m`, nay là mặc định).
- Thêm 5 file canary giả và 3 biến môi trường giả.
- Phát hiện chế độ "gia cố" thử nghiệm lại *nới* sandbox (tmpfs `/tmp` làm trace vượt 2 MB) và đã bỏ.

**Hình 1.** Sandbox chạy 9 gói thử vô hại trong container tắt mạng. Mỗi gói cố vượt một giới hạn và bị chặn đúng cách: `pids_limit`, `oom` ở 192 MB, `timeout`, ghi ra ngoài bị `EROFS`, gọi mạng bị `ENETUNREACH`. Gói đọc dữ liệu mồi bị ghi nhận đủ 8 file và biến môi trường. Bên dưới: 3 lần chạy lặp lại cho kết quả giống hệt (`all_same: true`), không lộ giá trị nào trong 59 biến môi trường của máy thật (`no_host_leak: true`). Đầu ra thật, chạy lại ngày 08/11.

![Sandbox chặn đúng từng giới hạn và tái hiện được](../hinh-anh/tuan-05-sandbox-9-goi-thu.png)

### 3.2. Nối sandbox vào agent (W5-5, W5-6)

- **Làm thế nào:** sandbox chạy **trước** model. Chạm canary thì từ chối theo luật R1; model không đảo được.
- **Kết quả:** gói thử canary bị **từ chối bởi R1** dù model không cần nói gì. Gói lành vẫn được cho phép.

**Hình 2.** W5-6: sandbox chạy **trước** model. Bước 07 là kết quả `run_sandbox`: `canary_touched: ["ssh", "environment"]`. Quyết định cuối "Độc hại · Từ chối" theo **luật R1 "Sandbox canary touched"** là của code, model không đảo được. Lượt `c7-1108-a-llm-xs`, ảnh chụp trình xem trace ngày 08/11.

![Kết quả sandbox dẫn tới luật R1](../hinh-anh/tuan-05-sandbox-r1-canary-deny.png)

### 3.3. Xử lý mã bị làm rối (W5-7)

- **Vấn đề:** dòng quá dài bị cắt làm agent tưởng "đã đọc xong", nên bỏ qua công cụ giải rối mã.
- **Cách xử lý:** agent có thêm tối đa 2 lượt để gọi `deobfuscate` và đọc bản đã định dạng `file#pretty`. Nguồn chưa đọc trọn vẫn không được cho phép.
- **Kết quả:** đạt về quy trình. Agent gọi `deobfuscate`, trích `install.min.js#pretty:124, 126`.

**Hình 3.** W5-7: gói thử có mã rút gọn một dòng. Agent gọi `deobfuscate` rồi đọc bản đã định dạng `install.min.js#pretty` dòng 120–130, thấy đoạn giải base64 và ghi file. Hai bằng chứng `#pretty:124`, `#pretty:126` được kiểm lại. Nguồn chưa đọc trọn nên chuyển người xem (R8). Lượt `w57c-obf-a-llm`.

![Agent đọc bản đã định dạng của mã rút gọn](../hinh-anh/tuan-05-doc-ban-pretty.png)

### 3.4. Tăng tốc A-LLM (W5-8, W5-9) và hồi quy 3 mô hình

- **Nguyên nhân (đóng I3 của tuần 4):** đo riêng từng lượt gọi model, **86% thời gian là sinh câu trả lời**, chỉ 12 token/giây. Lý do: Ollama chỉ đưa ~55% model lên GPU 6 GB.
- **Cách xử lý:** một dòng cấu hình `num_gpu: 99`; tham số model đặt trong YAML (W5-9).
- **Kết quả:** **27,6 token/giây**, **85,1 → 47,0 giây/gói**, kết luận giữ nguyên 13/13. Giảm `num_ctx` 16384 → 8192 không giúp: 104,5 giây/gói.
- **Cách so mốc:** DoD gốc ghi mốc 50,7 giây, đo ở code cũ. PO chốt so cùng ngày, cùng code, nên W5-8 **ĐẠT**. So với 50,7 thì −7%; báo cáo ghi cả hai.

**Hình 4.** W5-8: thời gian từng gói của A-LLM trước và sau khi thêm `num_gpu: 99`, cùng 13 gói, cùng code. Trung vị **85,1 → 47,0 giây/gói**, cả 13 kết luận giữ nguyên. Số đọc từ `reports/w58-a-llm-ctx16384/` và `reports/w58-a-llm-gpu99/`.

![A-LLM nhanh hơn sau num_gpu 99](../hinh-anh/tuan-05-a-llm-num-gpu.png)

**Hồi quy 3 mô hình trên 13 gói dev** (`w57-reg-*`):

| Mô hình | Kết luận giống mốc | Giây/gói (trung vị) | Báo nhầm trên 10 gói swc |
| --- | --- | --- | --- |
| A-LLM (qwen3.5:9b) | 13/13 | 45,7 | 0/10 |
| A-SLM (qwen3.5:4b) | 13/13 | 11,5 | 0/10 |
| A-TLM (qwen3.5:0.8b) | 12/13 | 8,8 | 0/10 |

### 3.5. Chống học vẹt (L1–L4)

- **Làm gì:** đánh giá mù, từ vựng kỹ thuật cố định, kiểm tra ngữ nghĩa bằng chứng, bộ 22 gói mô phỏng theo cặp.
- **Làm thế nào:**
  - Model chỉ thấy bí danh `package-under-review`, không thấy tên gói.
  - Số dòng có tiền tố `N| ` (trước đây model hay trích lệch 1–2 dòng).
  - Dòng được trích phải chứa dấu hiệu của kỹ thuật được khai.
- **Kết quả:** A-LLM không còn từ chối nhầm gói tải binary có checksum.

**22 gói mô phỏng** (trước = commit `fbcdd22`):

| Mô hình | Gói độc bị từ chối | **Gói độc bị cho phép** | Gói lành bị từ chối | Cặp phân tách |
| --- | --- | --- | --- | --- |
| A-LLM | 10 → **11**/11 | 0 → 0 | 1 → **0** | 8 → **9**/9 |
| A-SLM | 9 → 6/11 | 1 → 1 (bẫy chú thích; đã chặn ở tuần 6 bằng luật `R7_flow`) | 1 → **0** | 8 → 7/9 |
| A-TLM | 3 → 0/11 | **1 → 0** (trước đây cho phép một reverse shell) | 0 → 0 | 6 → 0/9 |

**Hình 5.** Chống học vẹt (L1–L4) trên 22 gói mô phỏng đi theo cặp. A-LLM tốt lên ở mọi cột. A-SLM và A-TLM từ chối ít gói độc hơn vì bằng chứng bị kiểm chặt, nhưng A-TLM không còn cho phép gói độc nào. Số đọc từ `reports/corpus-base-summary.json` và `reports/corpus-v2-summary.json`.

![Chống học vẹt trước và sau](../hinh-anh/tuan-05-chong-hoc-vet.png)

### 3.6. Văn phòng 3D (công cụ trình bày)

Văn phòng 3D mô phỏng luồng làm việc của agent và 12 tình huống, dùng cho demo cuối kỳ.

**Hình 6.** Văn phòng 3D (công cụ trình bày) — chế độ "Đua 3 model" trên gói canary: A-LLM ra R6 (từ chối), A-SLM và A-TLM ra R8 (chuyển người xem). Ảnh chụp màn hình thật.

![Văn phòng 3D: 3 model trên cùng một gói](../hinh-anh/van-phong-3d-dua-3-model.jpg)

**Hình 7.** Văn phòng 3D — chế độ "Xe hàng": cổng npm và khu cách ly. Gói canary bị giữ lại, gói lành đi qua.

![Cổng npm và khu cách ly](../hinh-anh/xe-hang-cong-cach-ly.png)

### 3.7. Bộ kiểm thử

115 (tuần 4) → 159 PASS (05/11) → **293 PASS** (08/11), cộng 14 test Docker.

### 3.8. Phần làm trước kế hoạch (11–15/11/2026)

Theo quyết định của PO, các việc dưới đây được ghi vào báo cáo tuần 5 để chạy trước công việc, tránh dồn việc về cuối kỳ. Ngày ghi là **ngày làm thật**. Theo kế hoạch gốc, các việc này thuộc tuần 7 ("Hiệu chỉnh trên tập phát triển").

**Bộ nhãn (11/11 và 15/11)**

| Ngày | Việc | Kết quả | Commit |
| --- | --- | --- | --- |
| 11/11 | Mở rộng và rà soát bộ gói thứ hai, lượt 21–26 | Lượt 21: 24 `verified`, 9 `revise`, 7 `exclude`. Lượt 22–26: 113 `verified`, 0 `revise`, 56 `exclude` | `44eca2a` |
| 11/11 | Sửa nhãn nháp cho 42 dòng `revise`, rà soát lại ở lượt 27 | 38 `verified`, 4 `exclude` | `62e061d` |
| 11/11 | Sửa `data_report`: lượt rà soát sau thay được kết quả lượt trước | Có thêm test trong `tests/test_data_report.py` | `62e061d` |
| 11/11 | Cắt bộ nhãn về 500 dòng: mỗi lần cắt một dòng ở cụm lớn nhất cùng nhãn, giữ cả 30 `suspicious` | Còn 235 lành, 235 độc, 30 đáng ngờ | `ec020cd` |
| 15/11 | Đóng băng `data/labels-v1.csv`, chia dev/test theo cụm | Dev 200 (94 lành / 94 độc / 12 đáng ngờ); test 300 (141 / 141 / 18); 453 cụm | `637643b` |

**Hình 8.** Bộ nhãn labels-v1 đóng băng ngày 15/11/2026: dev 200 gói, test 300 gói, chia theo 453 cụm; cùng ngày, bộ kiểm thử chạy lại đạt 322 bài (14 bài Docker bỏ qua khi không bật).

![Bộ nhãn labels-v1 và kết quả pytest ngày 15/11](../hinh-anh/tuan-05-them-labels-v1-pytest.png)

**Trình xem và GitHub (11/11 và 15/11)**

- 11/11: thêm giao diện sáng/tối và chức năng con cho trình xem (`c957d11`); làm rõ trình xem 2D và văn phòng 3D (`cf438b9`).
- 15/11: cho chọn một hoặc nhiều model trong trình xem (`01648b2`). Theo phiên điều phối: pytest của trình xem 12/12, test JS 23/23.
- Đã push lên GitHub: 10 commit dữ liệu (tới `637643b`), sau đó 3 commit trình xem (tới `01648b2`) (số commit theo phiên điều phối). Nhánh `main` khớp `origin/main`.

**Hình 9.** Trình xem trace ở chế độ **So sánh model**, giao diện sáng (trái) và tối (phải). Chọn được một hoặc nhiều model; ví dụ là gói mô phỏng mang tên đáng sợ nhưng mã vô hại (bẫy tên): A-LLM và A-SLM cho phép (R7), A-TLM chuyển người xem (R3). Lượt chạy `corpus-x1108-*`.

![Trình xem so sánh 3 model, giao diện sáng và tối](../hinh-anh/tuan-05-them-trinh-xem-sang-toi.png)

**Môi trường và kiểm thử (15/11)**

- Pytest toàn bộ: 322 passed, 14 skipped (chạy lại 15/11; 14 test bỏ qua là test Docker). Test sandbox (`RUN_SANDBOX_TESTS=1`): 14/14, theo phiên điều phối.
- Dựng lại máy ảo VMware Ubuntu 24.04 cho sandbox và chụp snapshot `sach`. Trong máy ảo, test sandbox: 14 + 7 passed (theo phiên điều phối).

**Báo cáo cuối và slide (11–15/11)**

- Cập nhật số nhãn trong báo cáo và slide theo bộ labels-v1.
- Viết xong Chương 3 (thiết kế), có hình kiến trúc mới.
- Dựng khung Chương 4 với 12 bảng chờ số (ô TBD ghi lệnh hoặc `run_id` sinh số liệu), kèm mục phân tích ca sai và mục các yếu tố ảnh hưởng tới tính hợp lệ.
- Slide bảo vệ có bố cục 20 trang. Báo cáo nháp hiện 46 trang.

## 4. Vướng mắc và cách xử lý

Các dòng đầu ghi tình trạng ngày 08/11/2026; các dòng về sandbox pha A và việc còn chờ ghi tình trạng ngày 15/11/2026.

| Vướng mắc | Mức độ | Cách xử lý / trạng thái |
| --- | --- | --- |
| Chưa có Recall/F1 trên mẫu độc: nhãn nháp phải được người kiểm tra; 0/499 dòng đã kiểm (08/11) | Cao — chặn thực nghiệm tuần 7–8 | Bằng chứng và ô **kiểm tự động** đã sẵn (rút ~2–3 phút/dòng xuống ~30–60 giây); phân công 15 lượt kiểm tra cho 3 thành viên, hạn 17/11. Đã đóng băng `labels-v1` ngày 15/11 (mục 3.8) |
| Gói sinh nhiều tiến trình làm trace vượt 2 MB: chỉ giữ 2 MB cuối của log, phần đầu cây tiến trình mất, sự kiện thành `unknown` | Thấp — an toàn | Kết quả `ok=False`, không thể dẫn tới cho phép. Nếu cần: tóm tắt trace ngay trong container |
| A-SLM chưa nhận ra canary bằng phán đoán: model 4B xếp gói canary vào "chuyển người xem" | Trung bình — bỏ lỡ một ca độc rõ khi không có sandbox | Có sandbox thì R1 tự từ chối (Hình 2) |
| A-TLM (0.8b) mất khả năng phân biệt khi bằng chứng bị kiểm chặt; mọi gói về "chuyển người xem" | Thấp — model quá nhỏ cho tác vụ | Dùng làm mốc so sánh, không triển khai |
| Windows Defender cách ly file bằng chứng chứa mã độc dạng chữ; người kiểm tra không mở được file | Trung bình — **đã xử lý** | Đổi định dạng: JSON base64 + trang HTML giải mã khi xem; 0/30 file bị chặn; không thêm ngoại lệ Defender |
| Lô dev pha A (sandbox cho gói trong tập dữ liệu) phần lớn ra `failed` | Cao — **chưa có số liệu sandbox cho tập dữ liệu** | Nguyên nhân: `npm install --offline` dừng ở `ENOTCACHED` khi gói có phụ thuộc nên install script không chạy; `/tmp` trong container chỉ đọc (`EROFS`). Đề xuất sửa đã có, tạm gác chờ Gate B0 (mục 5) |
| Còn chờ | — | MSSV của Lê Đặng Thiên Phước; phản hồi của giảng viên cho tuần 5 và tuần 6; người kiểm tra lại một phần nhãn |

## 5. Kế hoạch tuần tiếp theo

| Việc | Kết quả mong đợi |
| --- | --- |
| Chạy agent trên tập dev: A-LLM, A-SLM, A-TLM và các bản -X | Có kết quả của các model trên tập dev |
| Sửa sandbox (sau Gate B0), rồi chạy lại pha A | Bước chuẩn bị có mạng dùng `--ignore-scripts`; sandbox cài gói giống người dùng; `/tmp` là tmpfs; pha A dùng được |
| Chọn ngưỡng trên dev; chạy tập test và GuardDog | Có ngưỡng đã chọn và kết quả trên tập test, so với GuardDog |
| Điền số vào Chương 4 và slide | Các bảng TBD có số liệu |
| Văn phòng 3D cho demo cuối kỳ | Đo FPS trên trình duyệt thật |

Chi tiết tuần 6 ở [báo cáo tuần 6](BaoCaoTienDo_Tuan06.md); các bước tuần 7–10 nằm trong quy trình thực nghiệm nội bộ của nhóm.
