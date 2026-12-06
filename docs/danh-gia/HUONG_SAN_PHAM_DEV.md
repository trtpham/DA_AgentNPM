# Thử các chính sách hướng sản phẩm trên tập dev (06/12/2026)

Không chạy mô hình: quyết định được tính lại từ verdict, bằng chứng và đầu vào luật đã lưu trong trace (`experiments/policy_eval.py`, cùng cách với `experiments/threshold_sweep.py`). **Chỉ dùng tập dev**; tập test v1 và v2.1 đã dùng để đánh giá nên không được dùng để chọn chính sách. Muốn công bố số test phải có tập test mới.

Chính sách và tiêu chí chọn được ghi trước khi tính: (1) không gói không lành nào được cho phép, (2) rồi tới số gói lành được tự cho phép.

| Chính sách | Nội dung |
| --- | --- |
| BASE | Luật R1–R8 hiện tại, ngưỡng 0,95 đã khóa |
| COMBO | npm audit hoặc Socket đã ghi nhận phiên bản là mã độc thì chặn ngay; còn lại như BASE. Socket tra sau khi mẫu bị công bố nên đây là cận trên |
| R7S | Như BASE, nhưng R7 chỉ tự cho phép khi đường cài không có chỉ dấu `home_secret`, `sensitive_path`, `environment`, `ip`, `eval`, `decode`, `base64` |
| BUILD | Chỉ xếp ưu tiên, không đổi quyết định: gói chờ người xem mà hook chỉ gọi công cụ build quen (`node-gyp`, `node-gyp-build`, `prebuild-install`, `node-pre-gyp`, `cmake-js`) và không có chỉ dấu nhạy cảm thì xếp ưu tiên thấp |

## Dev v1 (200 gói: 94 lành, 94 độc, 12 đáng ngờ)

| Cấu hình | Chính sách | F1 | FPR | Gói phải xem | Lành tự cho phép | Không lành bị cho phép |
| --- | --- | --- | --- | --- | --- | --- |
| A-LLM-X | BASE | 0,833 | 0,436 | 82 | 33 | 1 |
| A-LLM-X | COMBO | 0,824 | 0,468 | 62 | 30 | 1 |
| A-LLM-X | R7S | 0,833 | 0,436 | 92 | 24 | **0** |
| A-LLM-X | COMBO+R7S | 0,824 | 0,468 | 72 | 21 | **0** |
| A-SLM-X | BASE | 0,745 | 0,755 | 143 | 13 | 0 |
| A-SLM-X | COMBO+R7S | 0,739 | 0,777 | 88 | 8 | 0 |
| A-TLM | BASE | 0,702 | 0,957 | 194 | 3 | 0 |
| A-TLM | COMBO+R7S | 0,702 | 0,957 | 92 | 3 | 0 |

BUILD xếp ưu tiên thấp 18 gói lành đang chờ người xem và **không xếp nhầm gói không lành nào** (ở cả ba cỡ mô hình).

## Dev v2.1 (248 gói, chỉ có A-TLM)

| Chính sách | F1 | FPR | Tỉ lệ phải xem | Không lành bị cho phép |
| --- | --- | --- | --- | --- |
| BASE | 0,679 | 0,975 | 0,992 | 0 |
| COMBO | 0,686 | 0,975 | 0,504 | 0 |

## Nhận xét

- **COMBO giảm việc của người duyệt nhiều nhất:** gói đã bị biết là độc được chặn ngay, không phải xem (A-LLM-X 82 → 62 gói, A-TLM 99,2% → 50,4%). FPR tăng nhẹ vì cơ sở cảnh báo gắn nhãn độc cho vài gói mà nhãn của nhóm ghi là lành.
- **R7S chặn được ca cho phép nhầm trên dev** (1 → 0) nhưng mất 9 gói lành được tự cho phép (33 → 24). Theo tiêu chí đã ghi, R7S là lựa chọn an toàn hơn; chưa kiểm được nó có chặn 2 ca lọt của test v2.1 không vì không được dùng test để chọn.
- **BUILD** không đổi quyết định nhưng giúp người duyệt xem gói rủi ro trước: 18/82 gói chờ của A-LLM-X là build native quen thuộc.
- Đề xuất cho bản sản phẩm: COMBO + R7S làm mặc định, BUILD để xếp hàng đợi; đánh giá lại trên tập test mới (mã độc công bố sau 06/12/2026, có người kiểm nhãn).

Lệnh tái tạo:

```powershell
py -3.14 -m experiments.policy_eval reports/dev-v1-a-llm-x --labels data/labels-v1.csv --npm-audit reports/dev-v1-npm-audit-mal/npm-audit --socket reports/dev-v1-socket/socket
py -3.14 -m experiments.policy_eval reports/dev-v21-a-tlm --labels data/labels-v2.1.csv --npm-audit reports/dev-v21-npm-audit-mal/npm-audit --socket reports/dev-v21-socket/socket
```

Thêm: `npm-agent scan <dự án> --changed-since <package-lock.json cũ>` chỉ quét gói mới hoặc đổi phiên bản (dùng trong CI cho từng PR).
