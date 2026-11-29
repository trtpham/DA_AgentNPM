# Bộ dữ liệu labels-v2.1 (đóng băng 29/11/2026)

`labels-v2.1` là `labels-v2` (đóng băng 28/11) sau khi rà lại **nhãn lành nhóm B** ở tập dev và test (Gate B0 ngày 29/11).

## Vì sao rà lại

Trong `labels-v2`, 501/781 gói lành thuộc nhóm B: lúc kiểm tĩnh có dấu hiệu rủi ro như gọi mạng, chạy lệnh, đọc biến môi trường. Các gói này được gán "lành" mà chưa được đọc lại, trong khi quy trình của labels-v1 bắt buộc đọc lại nhóm B. Lần rà này phủ 254 gói nhóm B ở dev và test. Tập train giữ nguyên.

## Cách làm

- Bằng chứng tĩnh dựng trong container dùng một lần: `data/scripts/review_evidence.py`, lượt 28–34, trong `data/review_rounds/evidence/` (gitignored, mã được che).
- Kiểm tự động bằng `data/scripts/ai_precheck.py`, chỉ dùng làm gợi ý.
- Rà soát: 7 agent AI (Claude) đọc song song theo cùng tiêu chí:
  - hook có chạy đúng file được trích không;
  - lần theo nguồn → hành động → đích;
  - mọi hành động rủi ro có giải thích được bằng mục đích của gói không;
  - không chắc thì không xác nhận.
- Kết quả: `data/review_rounds/ai-review/round-28..34.csv`, ghi người rà là `Claude (AI)`. **Đây không phải kiểm chéo của người.**
- Rà lại ở phiên điều phối: 7 dòng `verified` chỉ đọc được một phần mã được chuyển sang `exclude` (ghi "Rà lại (main)" trong `ai_note`).
- Áp kết quả bằng `py -3.14 -m data.scripts.make_labels_v21`:
  - `verified`: giữ nhãn lành;
  - `revise`: đổi nhãn (malicious nếu ghi chú đề xuất malicious, còn lại suspicious), technique `review-v21`;
  - `exclude`: bỏ dòng.

## Kết quả rà (254 gói)

| Quyết định | Số gói |
| --- | ---: |
| Giữ nhãn lành | 132 |
| Đổi nhãn | 9 (8 suspicious, 1 malicious) |
| Bỏ vì không đủ bằng chứng | 113 |

Đổi nhãn: `tiny-string-parser@0.1.2` thành **malicious** (đọc khóa SSH, AWS, `.npmrc`, biến môi trường chứa token rồi gửi ra máy chủ lạ). 8 gói thành suspicious:
- 4 gói PoC hoặc trinh sát: ghi ra ngoài thư mục gói, dò token, mô phỏng đánh cắp, chạy root để tạo file đánh dấu;
- 1 gói ghi file khởi động shell khi cài;
- 3 gói tự ghi cấu hình hoặc chỉ dẫn cho trợ lý AI khi cài mà không hỏi người dùng.

Như vậy có **10 trên 141 gói** (7,1%) được rà kỹ (không bị bỏ) là gán nhầm "lành". Đây là lý do labels-v2 không dùng được cho đánh giá nếu chưa rà.

## Thống kê labels-v2.1 (1298 dòng)

| Tập | Lành | Độc | Đáng ngờ | Tổng |
| --- | ---: | ---: | ---: | ---: |
| train | 391 | 299 | 12 | 702 |
| dev | 120 | 119 | 9 | 248 |
| test | 148 | 183 | 17 | 348 |

- Tập test theo thời gian (`split = test`, `time_split = after`, mốc 2026-03-02): 50 gói.
- Lành ở dev và test: nhóm A 136, nhóm B đã rà 132.
- Tập train không đổi so với labels-v2. 501 gói lành nhóm B ở train chưa được rà; dùng làm dữ liệu huấn luyện thì phải ghi rõ đây là nhãn nhiễu.

## Đóng băng

- Tệp khóa: `data/labels-v2.1.csv`
- SHA-256: `c21081d161b33755ca5f7ec2ff4dee50deb765a3a5518968e4e869ab8b174f15`
- `data/labels-v2.csv` giữ nguyên để đối chiếu. Mọi đánh giá trên dev và test của v2 dùng v2.1.
