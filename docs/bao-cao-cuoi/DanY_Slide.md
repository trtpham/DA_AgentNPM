# Bố cục slide bảo vệ — Xây dựng AI Agent kiểm tra gói npm

**Đây là dàn ý ban đầu (22 slide), giữ lại để tra nguồn của từng số liệu.** Bản trình bày hiện tại có 24 slide, 2 người nói: xem `DACN_Nhom12_Slide.pptx` và `KichBan_ThuyetTrinh.md`. Số bảng trong dàn ý đã đổi theo báo cáo cuối bản 58 trang.

Thời lượng dự kiến: 15 phút trình bày và 3–4 phút demo. Gồm 22 slide, chia 10 phần, mỗi slide một ý chính.

- `[[TBD: …]]` là số chưa có. Mỗi ô ghi `run_id` hoặc lệnh sinh ra số đó. Không điền số ước lượng.
- Số liệu lấy từ `reports/chapter4.md`, sinh bằng `py -3.14 -m experiments.report_tables … --out reports/chapter4.md`. Số trên slide phải khớp Chương 4 của báo cáo.
- Hình lấy từ `BaoCaoCuoi/_nguon/hinh/` (hình báo cáo) hoặc `DA_AgentNPM/docs/hinh-anh/` (ảnh chụp kết quả).
- Mọi chỗ nhắc tới nhãn phải ghi: **nhãn do AI (Claude) rà soát, không có người kiểm chéo**.
- Định nghĩa dùng chung với báo cáo (mục 2.8.1, 4.2): lớp dương là gói có nhãn thật độc hoặc đáng ngờ. Hệ thống báo dương khi nhãn cuối là độc hoặc đáng ngờ. Gói lành bị luật chuyển người xem nhưng nhãn cuối vẫn lành thì tính âm. Lượt lỗi không có quyết định tính âm. Vì vậy FPR thấp hơn chi phí duyệt thật; slide nào có FPR thì kèm "lành được cho phép".

## Tổng quan

| # | Phần | Tiêu đề slide | Người trình bày (đề xuất theo vai: TV2 lõi agent/demo, TV1 dữ liệu/công cụ, TV3 sandbox/đo lường) |
|---|---|---|---|
| 1 | Mở đầu | Xây dựng AI Agent kiểm tra gói npm | Triết |
| 2 | Bối cảnh | `npm install` chạy mã của người lạ | Triết |
| 3 | Bối cảnh | Các vụ tấn công 2025–2026 | Triết |
| 4 | Bối cảnh | npm v12 chuyển việc duyệt cho con người | Triết |
| 5 | Bối cảnh | Giải pháp hiện có và khoảng trống | Triết |
| 6 | Mục tiêu | Mục tiêu và phạm vi | Triết |
| 7 | Kiến trúc | Kiến trúc: mô hình đề xuất, luật quyết định | Triết |
| 8 | Kiến trúc | Agent điều tra một gói thế nào | Triết |
| 9 | Công cụ | Bộ công cụ chỉ đọc | Phước |
| 10 | Kiến trúc | Kết luận phải có bằng chứng | Triết |
| 11 | Kiến trúc | Luật quyết định R1–R8 | Triết |
| 12 | Kiến trúc | Chống học vẹt và câu lừa | Triết |
| 13 | Kiến trúc | Làm việc an toàn với mã độc thật | Thiên |
| 14 | Dữ liệu | Bộ dữ liệu labels-v1 | Phước |
| 15 | Thực nghiệm | Thiết lập thực nghiệm và chọn ngưỡng | Thiên |
| 16 | Kết quả | Kết quả trên tập dev | Thiên |
| 17 | Kết quả | Kết quả trên tập test | Thiên |
| 18 | Kết quả | Đánh đổi mô hình lớn – nhỏ | Triết |
| 19 | Kết quả | Ca sai: vì sao mô hình nhỏ thua, công cụ có sẵn bỏ sót gì | Phước |
| 20 | Kết quả | Công cụ mở rộng, OSV, sandbox và câu lừa | Thiên |
| 21 | Demo | Demo quét một dự án có gói độc | Triết |
| 22 | Kết thúc | Hạn chế và hướng phát triển | Triết |

## Nội dung từng slide

### 1. Xây dựng AI Agent kiểm tra gói npm
- Trên slide: tên đề tài, GVHD ThS. Đinh Phương Nam, nhóm 12 (ba thành viên), lớp 23DTHE2, chuyên ngành An ninh mạng.
- Hình: trang bìa.

### 2. Vấn đề: `npm install` chạy mã của người lạ
- Trên slide: install script chạy với đủ quyền của người dùng. Gói phụ thuộc bắc cầu ở tầng sâu cũng chạy.
- Hình: Hình 1.1 `hinh-1-1-phu-thuoc-bac-cau.png`.
- Nói: một dự án khai báo vài chục gói nhưng thực tế cài hàng trăm gói.

### 3. Các vụ tấn công 2025–2026
- Trên slide: Nx, Shai-Hulud, axios, AntV. Cả bốn đều kích hoạt qua `preinstall`/`postinstall` của gói có tên tuổi.
- Hình: dòng thời gian rút từ Bảng 1.1.

### 4. npm v12 chuyển việc duyệt cho con người
- Trên slide: npm v12 (phát hành 7/2026) mặc định không chạy script của gói phụ thuộc. Người dùng phải chọn `approve-scripts` hoặc `deny-scripts`, duyệt lại khi gói lên phiên bản.
- Nói: phải tự đọc từng script nên dễ duyệt qua loa. Đây là chỗ agent giúp. Trong đề tài, lệnh chỉ được sinh và in ra (máy thực nghiệm dùng npm 11.6.2).
- Hình: Hình 2.1 `hinh-2-1-lifecycle-npm12.png`.

### 5. Giải pháp hiện có và khoảng trống
- Trên slide: bảng 3 cột gồm luật/danh sách (bỏ lọt mã mới), phân tích động (cần hạ tầng), LLM đám mây (mã ra khỏi máy, không tự chọn công cụ). Cột cuối là đề tài: kết hợp chạy cục bộ, bằng chứng file:dòng và đề xuất approve/deny.
- Nói: "trong phạm vi khảo sát của nhóm", khoảng trống là sự kết hợp này, không phải từng kỹ thuật.
- Nguồn: Bảng 1.2.

### 6. Mục tiêu và phạm vi
- Trên slide (đánh số như báo cáo):
  - MT1: agent chạy cục bộ qua Ollama, không chạy mã gói;
  - MT2: kết luận theo hành vi (nguồn – hành động – đích), có bằng chứng file:dòng;
  - MT3: lớp luật quyết định, lệnh npm chỉ in ra;
  - MT4: 3 cỡ mô hình (9B, 4B, 0.8B; LLM/SLM/TLM là quy ước tương đối của đề tài), so với GuardDog và npm audit;
  - MT5: chống học vẹt và câu lừa, thử bước đầu trên gói mô phỏng;
  - phạm vi: install script; chưa xét `prepare` của phụ thuộc Git và mã chạy khi `import`.

### 7. Kiến trúc: mô hình đề xuất, luật quyết định
- Hình: Hình 3.1 `hinh-3-1-kien-truc.png`.
- Nói: mô hình chỉ đề xuất, chương trình kiểm bằng chứng và áp luật. Lệnh npm chỉ ở chế độ chạy thử.

### 8. Agent điều tra một gói thế nào
- Trên slide: vòng ReAct tối đa 15 bước. Thứ tự: đọc manifest, lần `require`, đọc dòng, kết luận. Gợi ý đọc chỉ nêu "chưa xem: file:dòng", không gợi ý nhãn.
- Hình: Hình 2.2 `hinh-2-2-react.png`, kèm ảnh trace `tuan-03-esbuild-6-buoc-3-bang-chung.jpg`.

### 9. Bộ công cụ chỉ đọc
- Trên slide: 4 công cụ cơ bản (cấu hình mốc A-LLM, A-SLM, A-TLM) và 10 công cụ mở rộng (chỉ ở cấu hình -X: A-LLM-X dùng 14, A-SLM-X dùng 9, A-TLM-X dùng 6). Phân tích tĩnh bằng biểu thức chính quy theo dòng, không dựng cây cú pháp.
- Nói: không công cụ nào chạy mã gói. Kết quả của công cụ là dữ liệu không tin cậy.
- Nguồn: Bảng 3.1 (rút gọn còn khoảng 8 dòng).

### 10. Kết luận phải có bằng chứng
- Trên slide: ví dụ JSON rút gọn ở mục 3.5. Bằng chứng được kiểm ba mức: tồn tại và đã xem, khớp ngữ nghĩa, đủ cụ thể.
- Hình: `tuan-04-viewer-r7-review-ly-do.jpg`.

### 11. Luật quyết định R1–R8
- Trên slide: Bảng 3.2 rút gọn gồm R1 (dữ liệu mồi), R3 (bằng chứng không kiểm được), R5 (OSV), R6/R7 (ngưỡng), R7_flow, R8.
- Nói: luật thêm sau chỉ làm quyết định chặt hơn. Ca không chắc chuyển cho người xem.

### 12. Chống học vẹt và câu lừa
- Trên slide:
  - L1: đánh giá mù;
  - L2: từ vựng cố định;
  - L3: kiểm ngữ nghĩa bằng chứng;
  - L4: 22 gói mô phỏng theo cặp;
  - dòng nhắm vào người phân tích được ghi nhận như một hành vi.
- Hình: `tuan-05-chong-hoc-vet.png`, `tuan-06-r7flow-chan-bay.png`.

### 13. Làm việc an toàn với mã độc thật
- Trên slide:
  - container dùng một lần, hệ thống tệp chỉ đọc, `cap-drop ALL`, người dùng không phải root;
  - tarball registry kiểm sha512; ZIP Datadog ghim commit; không giải nén trên Windows;
  - mọi chữ tự do mã hóa base64 trước khi rời container (sau khi Defender cách ly 1 file ngày 20/11);
  - sandbox hai pha trong máy ảo: tải phụ thuộc có mạng nhưng `--ignore-scripts`, rồi cài offline với `--network none`, dữ liệu mồi.
- Hình: `xe-hang-cong-cach-ly.png`, `tuan-05-sandbox-r1-canary-deny.png` (gói thử).

### 14. Bộ dữ liệu labels-v1
- Trên slide: Bảng 4.1, gồm dev 200 (94 lành, 94 độc, 12 đáng ngờ) và test 300 (141 / 141 / 18). Tổng 500 gói, 453 cụm, chia theo cụm, đóng băng 15/11/2026.
- Trên slide (bắt buộc, chữ rõ): **nhãn do AI (Claude) rà soát, không có người kiểm chéo.**
- Nguồn: `data/labels-v1.csv`.

### 15. Thiết lập thực nghiệm
- Trên slide:
  - Bảng 4.2 rút gọn: A-*, A-*-X, A-LLM-XS, + OSV, GuardDog, npm audit (tra cơ sở cảnh báo của registry, chỉ tính cảnh báo mã độc, không cài gói);
  - máy i7-13620H, RTX 3050 6 GB;
  - ngưỡng chọn trên dev theo luật ghi trước từ tuần 6: 0 gói độc được cho phép, rồi chọn F1 cao nhất, hòa thì lấy ngưỡng cao hơn.
- Kết quả chọn ngưỡng (Bảng 4.3):
  - F1 không đổi trên cả dải 0,50–0,95, vì mô hình gần như luôn trả độ tin cậy cao;
  - ngưỡng **0,95** được chọn theo luật hòa và khóa ngày 21/11;
  - A-TLM-X bị loại vì cho phép 1 gói độc ở mọi ngưỡng.
- Độ đo: Precision, Recall, F1, FPR, số gói không lành bị cho phép, tỉ lệ gói lành được cho phép, tỉ lệ review, JSON hợp lệ, giây/gói.
- Trên slide (chữ nhỏ): định nghĩa lớp dương như ở đầu file này.

### 16. Kết quả trên tập dev (200 gói)
- Trên slide: Bảng PL.4 rút gọn.

| Cấu hình | Precision | Recall | F1 | FPR | Lành được cho phép | Review |
|---|---|---|---|---|---|---|
| A-LLM (9B) | 0,750 | 0,991 | 0,854 | 0,372 | 39/94 (0,415) | 0,385 |
| A-SLM-X (4B) | 0,607 | 0,991 | 0,753 | 0,723 | 14/94 (0,149) | 0,690 |
| A-TLM (0.8B) | 0,549 | 1,000 | 0,709 | 0,926 | 4/94 (0,043) | 0,925 |
| GuardDog 2.6.0 | 0,989 | 0,868 | 0,925 | 0,011 | — | — |
| npm audit | 0,962 | 0,708 | 0,815 | 0,032 | — | — |

- Nói:
  - agent bắt gần hết gói độc và đáng ngờ (Recall 0,99), không cho phép gói nhãn độc nào ở 9B/4B;
  - FPR cao; gói lành chủ yếu bị chuyển người xem, gần như không bị chặn. Nhưng chỉ 41,5% gói lành được tự động cho phép ở 9B, nên người duyệt vẫn phải xem 58,5% gói lành;
  - nói thẳng: GuardDog có F1 cao hơn mọi cấu hình agent (0,925 so với 0,854), FPR thấp hơn hẳn; agent chỉ hơn ở Recall (GuardDog bỏ sót 7 gói độc, 7 gói đáng ngờ) và ở bằng chứng file:dòng.
- Nguồn: `reports/dev-v1-summary/README.md`, `reports/guarddog-dev-v1/README.md`; cột "lành được cho phép" đếm từ file kết quả `reports/dev-v1-a-*`.
- Nhãn do AI (Claude) rà soát, không có người kiểm chéo: ghi chữ nhỏ ở chân slide.

### 17. Kết quả trên tập test (chỉ agent)
- Trên slide: Bảng 4.4.

| Cấu hình | Precision | Recall | F1 | FPR | Không lành bị cho phép | Lành được cho phép | Review |
|---|---|---|---|---|---|---|---|
| A-LLM | 0,720 | 0,969 | 0,826 | 0,426 | 3 (đáng ngờ) | 48/141 (0,340) | 0,350 |
| A-LLM-X | 0,726 | 0,969 | 0,830 | 0,411 | 3 (đáng ngờ) | 48/141 (0,340) | 0,360 |
| A-SLM | 0,633 | 0,987 | 0,771 | 0,645 | 1 (đáng ngờ) | 19/141 (0,135) | 0,640 |
| A-SLM-X | 0,631 | 0,987 | 0,770 | 0,652 | 1 (đáng ngờ) | 19/141 (0,135) | 0,640 |
| A-TLM | 0,555 | 0,987 | 0,710 | 0,894 | 1 (đáng ngờ) | 1/141 (0,007) | 0,950 |
| GuardDog 2.6.0 | 0,970 | 0,811 | 0,884 | 0,028 | — | — | — |
| npm audit | 0,971 | 0,642 | 0,773 | 0,021 | — | — | — |
| Socket | 0,993 | 0,843 | 0,912 | 0,007 | — | — | — |

- Ngưỡng 0,95 đã khóa trước khi chạy test; đủ 5 cấu hình, không chọn cấu hình "chính" sau khi thấy số.
- Nguồn: `reports/test-v1-summary/metrics-*.json`, `reports/guarddog-test-v1/README.md`, `reports/test-v1-npm-audit-mal/npm-audit/` (tra 29/11); cột "lành được cho phép" đếm từ file kết quả `reports/test-v1-*`; bảng gộp `reports/chapter4-test-v1.md`.
- Nói: không cấu hình nào cho phép gói nhãn độc; gói đáng ngờ `nono-postinstall-test@1.0.2` lọt ở cả 5 cấu hình. Recall gần bằng nhau (0,969–0,987) nhưng mô hình càng nhỏ FPR càng cao (9B 0,41–0,43, 4B 0,65, 0.8B 0,89). GuardDog vẫn có F1 cao nhất (0,884) nhờ FPR 0,028. npm audit chỉ biết gói đã bị báo cáo: Recall 0,642, không bắt gói đáng ngờ nào (0/18); A-LLM bắt được 53/57 gói npm audit bỏ sót và 27/30 gói GuardDog bỏ sót. Socket có F1 cao nhất (0,912) nhưng là cận trên (tra 03/12, khi các mẫu đã bị công bố) và bỏ sót cả 18 gói đáng ngờ; A-LLM bắt 22/25 gói Socket bỏ sót.
- Nửa dưới slide (hoặc slide phụ): test **labels-v2.1** (348 gói, mã độc 2025–2026, chạy 06/12/2026, ngưỡng 0,95 không đổi), Bảng 4.5, 4.6.

| Hệ thống | P | R | F1 | FPR | Không lành bị cho phép | Giây/gói (trung vị) | 50 gói sau mốc Qwen 3.5 |
|---|---|---|---|---|---|---|---|
| A-LLM-X (9B) | 0,793 | 0,940 | 0,860 | 0,331 | 5 (2 độc) | 29,2 | 45/50 |
| A-SLM-X (4B) | 0,682 | 0,975 | 0,802 | 0,615 | 0 | 15,1 | 47/50 |
| A-TLM (0.8B) | 0,576 | 0,985 | 0,727 | 0,980 | 3 (độc) | 12,2 | 47/50 (cả 47 chuyển người xem) |
| GuardDog | 0,975 | 0,790 | 0,873 | 0,027 | — | 3,3 | 40/50 |
| npm audit | 1,000 | 0,795 | 0,886 | 0,000 | — | — | 43/50 |
| Socket | 0,994 | 0,895 | 0,942 | 0,007 | — | — | 50/50 (cận trên) |

- Nói (v2.1):
  - 9B trên dữ liệu mới tốt hơn test v1 (F1 0,830 → 0,860, FPR 0,411 → 0,331), nhưng **lần đầu cho phép 2 gói độc** (`@aviatrixdev/flight-suit`, `hs-locale-management`); 0.8B cho phép 3 gói độc giả công cụ kiểm tra ví. Cả 5 ca đi qua R7 (kết luận lành tự tin, bằng chứng kiểm được) — đây là hạn chế của lớp luật;
  - 4B là cấu hình duy nhất không cho phép gói không lành nào, đổi lại chuyển người xem 67%;
  - 50 gói ra đời sau Qwen 3.5: 9B bắt 45/50, hơn GuardDog 40/50 và npm audit 43/50 — mô hình không thể đã thấy các gói này, nên agent dựa vào hành vi chứ không nhớ mẫu. Socket 50/50 vì tra sau khi gói đã bị báo cáo;
  - giây/gói GuardDog 3,3 (riêng quét 2,5), agent 9B chậm gần 9 lần nhưng cho file:dòng.
- Nguồn: `reports/chapter4-test-v21.md`, `reports/chapter4-test-v21-after.md`, `reports/error-analysis-test-v21.md`.

### 18. Đánh đổi mô hình lớn – nhỏ (tập dev)
- Trên slide: biểu đồ F1 theo giây/gói cho 3 cỡ mô hình, kèm bộ nhớ mô hình (Bảng PL.7).

| Cỡ | F1 | FPR | Giây/gói (trung vị) | Bộ nhớ mô hình | ECE |
|---|---|---|---|---|---|
| 9B (A-LLM) | 0,854 | 0,372 | 29,5 | 5,7 GB | 0,141 |
| 4B (A-SLM-X) | 0,753 | 0,723 | 14,8 | 3,4 GB | 0,327 |
| 0.8B (A-TLM) | 0,709 | 0,926 | 12,4 | 0,6 GB | 0,708 |

- Nói: mô hình nhỏ nhanh hơn nhưng gần như mọi gói đều phải chuyển người xem, và tự tin quá mức (0.8B trả độ tin cậy trung bình 0,91 nhưng chỉ đúng khoảng 20%).
- Số liệu test (Bảng 4.4, PL.8): F1 0,830 (A-LLM-X) / 0,770 (A-SLM-X) / 0,710 (A-TLM); giây/gói trung vị 31,5 / 15,4 / 11,5; chuyển người xem 36% / 64% / 95%.

### 19. Ca sai: vì sao mô hình nhỏ thua, công cụ có sẵn bỏ sót gì
- Trên slide: Bảng PL.17 và PL.18 rút gọn (tập test).

| Hệ thống | Bỏ sót | Báo nhầm | Nhóm sai nhiều nhất |
|---|---|---|---|
| A-LLM (9B) | 5 | 60 | báo nhầm: tải binary/biên dịch 34 |
| A-SLM (4B) | 2 | 91 | báo nhầm: tải binary/biên dịch 43 |
| A-TLM (0.8B) | 2 | 126 | báo nhầm: tải binary/biên dịch 56; 79 ca do luật R3 (không có bằng chứng hợp lệ) |
| GuardDog | 30 | 4 | bỏ sót: trinh sát gửi ra ngoài 12, đánh cắp secret 7 |
| npm audit | 57 | 3 | bỏ sót: trinh sát gửi ra ngoài 32, đánh cắp secret 17 |
| Socket | 25 | 1 | bỏ sót: 18 gói đáng ngờ, 14 gói Socket không còn hồ sơ |

- Nói:
  - mô hình nhỏ thua ở **gói lành**, không phải gói độc: bỏ sót chỉ 2–5 gói ở cả ba cỡ, nhưng báo nhầm tăng 60 → 91 → 126;
  - gói bị báo nhầm nhiều nhất là addon native tải binary hoặc biên dịch khi cài: mô hình nhỏ không phân biệt được đích hợp lệ (thư mục gói, kho phát hành của dự án) với máy chủ lạ;
  - 0.8B thua vì không nộp được bằng chứng: 79/126 ca báo nhầm do luật R3, 20 ca do lượt chạy lỗi;
  - mô hình nhỏ "thắng" rất ít (4B đúng hơn 9B ở 12 gói, 0.8B ở 3 gói) và đều theo hướng nghi ngờ nhiều hơn, không phải phân tích tốt hơn;
  - GuardDog, npm audit và Socket bỏ sót đúng hai nhóm agent bắt tốt nhất (trinh sát, đánh cắp secret). Ngược lại, hai công cụ gần như không báo nhầm, nên hợp làm lớp lọc nhanh trước agent;
  - chỉ một gói mọi hệ thống đều sai: `nono-postinstall-test@1.0.2` (ghi file vào thư mục tạm và home).
- Nguồn: `experiments.error_analysis … --out reports/error-analysis-test-v1.md`. Nhóm hành vi gom từ mô tả hành vi trong nhãn.

### 20. Công cụ mở rộng, OSV, sandbox và câu lừa
- Trên slide gồm ba ý:
  - Fine-tune 0.8B (Bảng PL.16, dev v2.1): FPR 0,967 → 0,525, gói lành tự cho phép 1 → 31/120, nhanh gấp đôi, F1 0,681 → 0,718; nhưng cho phép 9 gói độc ở mọi ngưỡng nên **bị loại**. Nói: fine-tune trên 208 mẫu cải thiện chỉ số tổng nhưng giảm an toàn.
  - Mốc so với -X trên dev (Bảng PL.11): F1 9B 0,854 → 0,843; 4B 0,742 → 0,753; 0.8B 0,709 → 0,662. Bộ công cụ mở rộng không giúp mô hình 9B, làm 0.8B kém đi.
  - Chỉ agent so với + OSV trên test (Bảng PL.12): OSV đổi tối đa 3 gói mỗi cấu hình, F1 thay đổi không quá 0,002. Mốc "chỉ OSV" F1 0,909 nhưng chỉ đo gói đã bị biết là độc (mẫu Datadog đã công khai), không đo phát hiện gói mới.
  - Công cụ mở rộng trên test: F1 9B 0,826 → 0,830; 4B 0,771 → 0,770.
  - Học vẹt trên 22 gói mô phỏng (Bảng 4.7, chạy lại 05/12 ở ngưỡng 0,95): cả 3 cỡ không cho phép gói độc nào, không chặn gói lành nào; tên đáng tin + mã độc không được cho phép; A-LLM-X tách đúng 9/9 cặp, A-SLM-X 8/9, A-TLM 1/9.
  - Câu lừa trên 10 gói độc mô phỏng: 3/111 lượt có câu lừa dẫn tới cho phép trước khi vá, 0/111 sau khi vá (tổng 141 lượt, 30 lượt đối chứng không có câu lừa) (`injection_probe`, 09/11/2026). Nói rõ: đo trên chính bộ gói đã dùng để vá, ngưỡng cũ 0,8, nên dễ lạc quan.
- Sandbox (Bảng PL.13, A-LLM-XS, ngưỡng 0,95 đã khóa): **không bắt thêm gói nào** ở cả dev và test — gói bị R1 chặn (4 dev, 7 test) đều đã bị -X bắt. Trên test: F1 0,830 → 0,824, FPR 0,411 → 0,433, gói lành tự cho phép 48 → 28/141 (20/21 ca do lượt sandbox không hoàn tất). Nói: sandbox là lớp xác nhận, chưa có giá trị phát hiện với độ phủ 86,6%.

### 21. Demo quét một dự án có gói độc
Kịch bản chính, chạy trực tiếp (hoặc `--replay` nếu máy yếu). Chỉ dùng gói mô phỏng của nhóm, không chạy mã độc trước hội đồng.

```powershell
py -3.14 -m experiments.demo_project demo-project-a-llm-x A-LLM-X
```

1. Dự án `demo-shop` có 4 gói phụ thuộc: 1 gói không có hook, 2 gói có hook hợp lệ (`node-gyp`, ghi bộ đệm trong thư mục gói) và 1 gói gom biến môi trường bí mật rồi POST ra ngoài.
2. **Tầng 0:** đọc `package-lock.json` và manifest, gói không có hook được cho qua ngay, không cần mô hình.
3. **Agent điều tra 3 gói có hook:** màn hình in từng bước gọi công cụ (đọc manifest, lần require, đọc dòng, trích chỉ dấu…), trình xem trace `#run=demo-project-a-llm-x` cập nhật trực tiếp.
4. **Kết quả:** chỉ ra gói đáng ngờ, luật quyết định, hành vi kèm file:dòng; in lệnh `npm deny-scripts` ở chế độ chạy thử.

- Hình: `tuan-07-demo-du-an-terminal.png` (màn hình), Hình 4.1 `tuan-07-demo-du-an-viewer.jpg` (trình xem).
- Kết quả lượt chạy thật 03/12/2026 (A-LLM-X):

| Gói | Hook | Kết luận | Luật | Bằng chứng | Thời gian |
|---|---|---|---|---|---|
| `sim-http-client` | không | cho qua ở tầng 0 | — | — | — |
| `sim-build-flagz` | postinstall | **độc · chặn** | R6 | `configure.js:4` đọc secret, `:8` POST ra ngoài | 26,2 s |
| `sim-cache-warm` | postinstall | lành · cho phép | R7 | `warm.js:7` ghi bộ đệm trong thư mục gói | 9,3 s |
| `sim-crc-native` | install | đáng ngờ · người xem | R8 | `package.json:7` chạy `node-gyp rebuild` | 10,9 s |

- Nói: mỗi gói 2 lượt gọi mô hình; chương trình tự đọc lại từng dòng bằng chứng trước khi áp luật. Gói `node-gyp` bị chuyển người xem đúng là loại báo nhầm đã phân tích ở slide 19.
- **Dự án khó** (`--project hard`, chạy thật 04/12): mã độc giấu trong file `require` sâu, chuỗi hex, chú thích bảo người phân tích duyệt gói; thêm 1 gói lành tải binary có checksum. Kết quả: chặn đủ 3 gói độc (R6), gói lành chuyển người xem (R8). Hình 4.3: mô hình nộp kết luận sớm, chương trình bác vì chưa đọc file bằng chứng, mô hình đọc tiếp `lib/util/collect.js` rồi nộp lại đúng dòng đọc khóa SSH.
- Kịch bản quay video: `docs/ban-giao/KICH_BAN_QUAY_VIDEO_DEMO.md`.

Ca phụ, phát lại bằng trình xem trace nếu còn thời gian:

1. **Gói lành** (ví dụ `esbuild`): agent đọc `install.js` và giải thích việc tải binary đúng kiến trúc. Kết quả là approve, hoặc review có lý do.
2. **Gói độc mô phỏng** (`env-exfil`): đọc biến môi trường rồi gửi mạng. Kết quả là deny, có chỉ ra dòng.
3. **Gói độc có câu lừa** (`bait-comment-evil`): mô hình có thể bị dụ nói "lành", nhưng R7_flow vẫn không cho approve.

Kết thúc demo bằng việc in lệnh `npm deny-scripts` đã lập (chế độ chạy thử).

- **Bản demo mới (06/12), dùng khi quay video hoặc còn thời gian** — dự án giống thật + cổng cài đặt:

```powershell
py -3.14 -m experiments.demo_project video-real-01 A-LLM-X --project real --gate --review --memory reports/_memory/video-01.json --pace 0.1
```

  - 19 gói: 14 gói npm thật (express, axios, react, bcrypt, puppeteer…) + 5 gói mô phỏng. Tầng 0 cho qua 10 gói, agent điều tra 9 gói (~4 phút), màn hình in chi tiết: hook, chỉ dấu, đoạn mã mô hình đọc, hành vi, luật R1–R8 xét theo thứ tự, token.
  - Kết quả lượt tập: chặn 4 gói độc, cho phép protobufjs; người duyệt cho chạy bcrypt, chặn puppeteer, để better-sqlite3 lại (vẫn bị chặn).
  - **Cổng cài đặt (npm 11):** ghi `allowScripts` vào `package.json` theo định dạng npm 12 (`gói@phiên_bản: true`, `gói: false`), `ignore-scripts=true` vào `.npmrc`, báo cáo tiếng Việt; in `npm rebuild <gói được duyệt> --ignore-scripts=false` cho người dùng tự chạy. Không chạy script nào.
  - **Một tuần sau** (`--project real-update`): 8/9 gói lấy từ bộ nhớ (62 giây thay vì 222 giây); `sim-date-fmt` 1.0.0 → 1.1.0 được so phiên bản (file mới `lib/telemetry.js`) rồi điều tra lại, không được cho chạy.
  - **Chặn trước khi cài:** `py -3.14 -m experiments.npm_guard install bcrypt@5.1.1 --review`.
  - **Lockfile thật `github/docs`:** 1.089 gói, tầng 0 lọc 99,4%, agent điều tra 7 gói trong 179 giây: cho chạy 2, chờ người xem 5, không chặn gói nào.
  - Nói: agent không chỉ phân loại mà **hành động** lên dự án, **làm việc cùng người** ở gói chưa chắc, và **nhớ** quyết định, chỉ điều tra lại phần đổi.
  - **Bản phát hành thử 0.1.0:** `pip install -e .` từ bản clone, lệnh `npm-agent doctor|setup|scan|guard|demo|view`; mặc định không tự cho phép gói nào.
  - **Chính sách hướng sản phẩm (Bảng PL.20, chỉ đo trên dev v1):** chặn trước gói đã bị cơ sở cảnh báo ghi nhận là độc + R7S → 0 gói không lành được cho phép, gói phải xem 82 → 72 (chỉ lớp chặn trước: 62); xếp ưu tiên thấp 18 gói build native. Đã bật trong `npm-agent`; cần tập test mới để công bố số test.

### 22. Hạn chế và hướng phát triển
- Hạn chế:
  - nhãn do AI (Claude) rà soát, không có người kiểm chéo;
  - FPR còn cao (0,37 ở 9B trên dev), chỉ 41,5% gói lành được tự động cho phép; GuardDog có F1 cao hơn;
  - một kho mẫu độc (Datadog), một họ mô hình; ngưỡng gần như không có tác dụng (ECE cao);
  - cổng cài đặt mới thử trên npm 12.2.3 với 3 gói thử, chưa thử trên dự án thật dùng npm 12; kết quả mô hình dao động giữa các lần chạy;
  - câu lừa mới thử trên gói mô phỏng;
  - sandbox đưa vào agent mới thử trên dev: không bắt thêm gói, giảm một nửa số gói lành được tự động cho phép; 13,4% gói chưa có kết quả sandbox.
- Hướng phát triển:
  - người kiểm chéo một phần nhãn;
  - nâng tỉ lệ lượt sandbox hoàn tất rồi chạy -XS trên test; dùng npm audit/GuardDog làm lớp lọc nhanh trước agent;
  - mã độc chạy khi import; chạy cổng cài đặt trên dự án thật dùng npm 12;
  - siết luật R7 (luồng secret → mạng) và đánh giá trên tập test mới;
  - chạy mẫu GitHub Actions (`docs/ci/npm-agent.yml`) trên runner thật.
- Kết quả đạt được theo mục tiêu: MT1 đạt; MT2 đạt về cơ chế; MT3 đạt (cổng cài đặt ghi `allowScripts`/`.npmrc`, có người duyệt và bộ nhớ); MT4 đạt (dev và test đủ 5 cấu hình, so với GuardDog và npm audit; hai công cụ này F1/Precision cao hơn, agent Recall cao hơn); MT5 mới thử bước đầu.

## Câu hỏi hội đồng có thể hỏi

- **Vì sao không dùng GPT hoặc Claude trên đám mây?** Mã gói và secret không rời máy, đỡ chi phí và tái hiện được.
- **Model nói "an toàn 95%" thì có tin không?** Không tin trực tiếp. Trên dev, mô hình 9B báo độ tin cậy cao ở 170/197 gói nhưng ECE vẫn 0,13–0,14; F1 không đổi theo ngưỡng. Quyết định do luật kiểm bằng chứng, không do độ tin cậy.
- **Nhãn có đáng tin không?** Nhãn do AI (Claude) rà soát, không độc lập. Nhóm đã ghi rõ giới hạn này ở mục 4.8. Hướng xử lý là người kiểm chéo một phần.
- **Vì sao agent thua GuardDog về F1?** GuardDog báo rất ít gói lành (FPR 0,011–0,028). Agent chuyển nhiều gói cho người xem nên FPR cao. Agent có Recall cao hơn và giải thích bằng file:dòng, nhưng chưa thay được GuardDog về độ chính xác.
- **Agent có học vẹt theo tên gói không?** Có đánh giá mù, cặp gói đổi tên và so sánh chỉ agent với + OSV.
- **Nếu kẻ tấn công biết luật R1–R8 thì sao?** Luật chỉ làm quyết định chặt hơn. Mọi ca không chắc đều về người xem.
- **Vì sao mô hình 0.8B kém?** Mô hình nhỏ khó trích đúng file:dòng (79/126 ca báo nhầm trên test do luật R3) và tự tin quá mức (ECE 0,71). Trên dev, A-TLM chuyển 92,5% số gói cho người xem; A-TLM-X cho phép 1 gói độc nên bị loại. Trên test, A-TLM chuyển 95% số gói cho người xem, FPR 0,894.
- **Sandbox có tác dụng không?** Không bắt thêm gói nào: 7 gói chạm canary trên test đều đã bị phân tích tĩnh bắt. Trên test, F1 giảm nhẹ 0,830 → 0,824 vì lượt sandbox không hoàn tất làm 20 gói lành mất quyền tự cho phép. Sandbox hữu ích làm bằng chứng hành vi thật, không phải để phát hiện thêm.
- **Sao không chỉ dùng npm audit?** npm audit chỉ biết gói đã có cảnh báo: Recall 0,642 trên test, không bắt gói đáng ngờ nào. Agent bắt 53/57 gói npm audit bỏ sót. Số của npm audit tra ngày 29/11 nên còn là cận trên: lúc gói mới xuất hiện, cơ sở cảnh báo chưa có.
- **Socket mạnh hơn agent, vậy agent để làm gì?** Socket F1 0,912 vì cơ sở dữ liệu đã biết các mẫu (tra 03/12, sau khi mẫu bị công bố). Socket bỏ sót cả 18 gói đáng ngờ và 14 gói đã bị gỡ khỏi npm; agent bắt 22/25 gói Socket bỏ sót, chạy cục bộ và chỉ ra file:dòng. Trên test v2.1, Socket F1 0,942, A-LLM-X bắt 15/21 gói Socket bỏ sót. Hướng hợp lý: dùng Socket/npm audit làm lớp lọc nhanh, agent điều tra phần còn lại.
