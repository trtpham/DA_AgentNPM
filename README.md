# DA_AgentNPM — AI Agent kiểm tra gói npm

Agent chạy cục bộ (Ollama) đọc install script của gói npm, kết luận **malicious / suspicious / benign** kèm bằng chứng, rồi đề xuất `npm approve-scripts` hoặc `deny-scripts`. Agent không bao giờ chạy mã của gói trên máy thật.

**Thành viên:** TV1 Lê Đặng Thiên Phước (dữ liệu) · TV2 Phạm Minh Triết (lõi agent, PO) · TV3 Nguyễn Đình Thiên (sandbox, đo lường)

## Thư mục

| Thư mục | Nội dung |
| --- | --- |
| [`agent/`](agent/) | Vòng lặp agent, luật quyết định, định dạng kết luận |
| [`tools/`](tools/) | Công cụ chỉ đọc mà agent dùng; `actions.py` lập lệnh approve/deny |
| [`sandbox/`](sandbox/) | Container cách ly mạng để chạy install script của gói thử |
| [`experiments/`](experiments/) | Chạy lô, baseline GuardDog, tính chỉ số, cấu hình 3 model |
| [`data/`](data/) | Bảng nhãn, phiếu kiểm tra chéo, script xử lý dữ liệu |
| [`viewer/`](viewer/) | Trình xem lại từng bước agent đã làm |
| [`tests/`](tests/) | Test pytest, test Node và gói mẫu vô hại |
| [`docs/`](docs/) | Nhật ký tuần, báo cáo tiến độ, ảnh kết quả |

Mỗi thư mục có `README.md` riêng.

**An toàn:** không bao giờ chạy mã của gói npm trên máy thật (không `npm install`, không `node` file của gói). Mẫu độc thật chỉ mở trong container hoặc máy ảo cách ly.

## Bắt đầu nhanh

```powershell
py -3.14 -m pip install -r requirements.txt
py -3.14 -m pytest -q                                          # test Python
node --test tests/js/*.test.mjs                                # test Node
py -3.14 -m agent.run tests/fixtures/packages/benign-package A-SLM   # chạy agent trên gói mẫu
py -3.14 -m viewer --reports reports                           # xem lại, mở http://127.0.0.1:8765/
```

Cần Ollama đang chạy và có model ghi trong `experiments/configs/`.

## Dùng cho dự án thật: cổng cài đặt (npm 11, tương thích npm 12)

Chương trình không bao giờ cài gói hay chạy script của gói; nó ghi quyết định để người dùng tự chạy lệnh.

```powershell
cd D:\du-an; npm ci --ignore-scripts                                  # 1. tải gói, không chạy script nào
cd D:\DACN\DA_AgentNPM
py -3.14 -m experiments.scan_project --project D:\du-an --scan --gate  # 2-3. quét và ghi chính sách
py -3.14 -m experiments.npm_guard install bcrypt@5.1.1 --project D:\du-an --review   # kiểm gói trước khi cài thêm
```

- `--gate` ghi vào dự án: `allowScripts` trong `package.json` (định dạng npm 12: cho phép ghim `gói@phiên_bản: true`, chặn theo tên `gói: false`; gói chờ người xem không ghi nên vẫn bị chặn), `ignore-scripts=true` trong `.npmrc` (npm 11 vốn chạy script mặc định) và `npm-agent-report.md/json` có tóm tắt tiếng Việt và cảnh báo tên giống gói phổ biến.
- Sau đó người dùng tự chạy lệnh in ra: `npm rebuild <các gói được duyệt> --ignore-scripts=false`. Khi lên npm 12, bỏ `ignore-scripts=true` khỏi `.npmrc` để npm dùng `allowScripts`.
- `--review` hỏi người với từng gói agent chưa chắc (luật `HUMAN`); `--ci` trả mã lỗi khi còn gói bị chặn hoặc chờ (mẫu GitHub Actions: `docs/ci/npm-agent.yml`).
- Bộ nhớ: kết quả quét được giữ theo `gói@phiên_bản` + integrity; gói lên phiên bản mới thì được so với bản cũ và điều tra lại.
- Demo: `py -3.14 -m experiments.demo_project <run_id> A-LLM-X --project real --gate --review --memory reports/_memory/demo.json --pace 0.1`.

## Không đưa lên Git

`data/samples/` (mẫu độc thật), `reports/` (kết quả chạy), file `.tgz`, `sandbox/out/`, `docs/lms/`. Tài liệu nội bộ của nhóm (`docs/ke-hoach/`, `docs/giao-viec/`, `docs/brownfield/`, `docs/ban-giao/`, `archive/`) chỉ giữ trên máy.
