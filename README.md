# npm-agent — AI Agent kiểm tra gói npm (DA_AgentNPM)

> **Bản thử nghiệm 0.1.0 (06/12/2026) — nguyên mẫu nghiên cứu của đồ án, chưa phải sản phẩm.** Agent còn báo nhầm khoảng 1/3 gói lành và trên tập test có 2 gói độc lọt qua; dùng như lớp hỗ trợ người duyệt, không thay người. Mặc định lệnh `npm-agent` **không tự cho phép** gói nào.

Agent chạy cục bộ (Ollama) đọc install script của gói npm, kết luận **malicious / suspicious / benign** kèm bằng chứng file:dòng, rồi ghi quyết định vào dự án (`allowScripts` theo định dạng npm 12, `ignore-scripts=true` trên npm 11). Agent không bao giờ chạy mã của gói trên máy thật.

**Thành viên:** TV1 Lê Đặng Thiên Phước (dữ liệu) · TV2 Phạm Minh Triết (lõi agent, PO) · TV3 Nguyễn Đình Thiên (sandbox, đo lường)

**Bản nộp:** báo cáo cuối, slide, video demo và tài liệu bảo vệ nằm ở [`docs/bao-cao-cuoi/`](docs/bao-cao-cuoi/). Hai dự án mẫu dùng để quét thử nằm ở [`du-an-mau/`](du-an-mau/).

[English](#english) · [Cài đặt](#cài-đặt) · [Dùng](#dùng) · [Giới hạn](#giới-hạn) · [Phát triển](#phát-triển)

## Yêu cầu máy

| Thành phần | Ghi chú |
| --- | --- |
| Python ≥ 3.11 | Nhóm kiểm với 3.14 trên Windows 11 |
| Docker | Agent và GuardDog chạy trong container dùng một lần |
| Ollama + mô hình `qwen3.5:9b` | ~6,6 GB; GPU khoảng 6 GB VRAM (mô hình 4B/0.8B chạy được nhưng báo nhầm nhiều hơn) |
| Node.js + npm | npm 11 (cổng cài đặt) hoặc npm 12 (`allowScripts`) |

## Cài đặt

```powershell
git clone https://github.com/trtpham/DA_AgentNPM.git
cd DA_AgentNPM
py -3.14 -m pip install -e .          # Linux/macOS: python3 -m pip install -e .
npm-agent doctor                      # kiểm Python, Docker, image, Ollama, mô hình, npm
npm-agent setup                       # build 3 image Docker từ repo + ollama pull qwen3.5:9b (hỏi trước khi chạy)
```

Cài bằng `-e` từ bản clone là bắt buộc: lúc quét, mã nguồn được mount chỉ đọc vào container.

Nếu báo không tìm thấy lệnh `npm-agent` (pip cài vào thư mục người dùng chưa có trong PATH), thêm thư mục đó vào PATH, ví dụ trên Windows: `$env:Path += ";$env:APPDATA\Python\Python314\Scripts"`; hoặc gọi `py -3.14 -m experiments.cli <lệnh>`.

## Dùng

```powershell
# 1. Dự án có sẵn: tải gói mà không chạy script nào, rồi quét và ghi cổng cài đặt
cd D:\du-an; npm ci --ignore-scripts
npm-agent scan D:\du-an                       # thêm --ci để trả mã lỗi khi còn gói bị chặn/chờ

# 2. Trước khi cài thêm một gói
npm-agent guard bcrypt@5.1.1 --project D:\du-an --review

# 3. Xem lại từng bước agent đã làm (tab "Cổng cài đặt")
npm-agent view                                # http://127.0.0.1:8765/

# 4. Demo trên dự án mô phỏng (gói độc do nhóm viết)
npm-agent demo --review --pace 0.1
```

Kết quả ghi vào dự án:

- `package.json` → `allowScripts`: cho phép ghim `gói@phiên_bản: true`, chặn theo tên `gói: false`. Gói chờ người xem không được ghi nên vẫn bị chặn.
- `.npmrc` → `ignore-scripts=true` (npm 11 vốn chạy script mặc định). Lên npm 12 thì bỏ dòng này để npm dùng `allowScripts`.
- `npm-agent-report.md/json`: quyết định, luật, tóm tắt tiếng Việt, cảnh báo tên giống gói phổ biến.
- Người dùng tự chạy lệnh in ra: `npm rebuild <gói được duyệt> --ignore-scripts=false`.

Chính sách của lệnh `npm-agent` (đo trên tập dev, xem [`docs/danh-gia/HUONG_SAN_PHAM_DEV.md`](docs/danh-gia/HUONG_SAN_PHAM_DEV.md)):

- **Chặn gói đã biết là độc trước:** OSV và cơ sở cảnh báo của npm (chỉ gửi `tên@phiên_bản` của gói có hook), agent chỉ điều tra phần còn lại.
- **R7S:** agent nói lành nhưng đường cài có chỉ dấu nhạy cảm (đọc bí mật, biến môi trường, IP, eval, giải mã) thì vẫn chờ người xem.
- **Ưu tiên xem:** gói chờ mà hook chỉ gọi công cụ build native quen (`node-gyp`, `prebuild-install`, `node-pre-gyp`…) được xếp ưu tiên thấp.
- `--auto-approve` cho phép agent tự ghi `true` khi đủ bằng chứng; không nên bật trên dự án thật. `--changed-since <package-lock.json cũ>` chỉ quét gói mới hoặc đổi phiên bản. Kết quả quét được nhớ theo `gói@phiên_bản` + integrity; gói lên phiên bản mới được điều tra lại.

Mẫu GitHub Actions (runner tự quản có GPU và Ollama): [`docs/ci/npm-agent.yml`](docs/ci/npm-agent.yml).

## Giới hạn

- Trên 348 gói test (mã độc 2025–2026): agent 9B F1 0,860, FPR 0,331; GuardDog 0,873, Socket 0,942. Agent bắt nhiều gói các công cụ kia bỏ sót nhưng báo nhầm nhiều hơn, và **2 gói độc lọt qua luật R7**.
- Kết luận của mô hình có thể khác nhau giữa các lần chạy với cùng một gói.
- `allowScripts` đã chạy thử trên npm 12.2.3 (container, registry cục bộ, 3 gói thử vô hại: `docs/danh-gia/npm12/`); chưa thử trên dự án thật dùng npm 12.
- Chỉ phân tích install script (`preinstall`, `install`, `postinstall`, `prepare` của gói Git); mã độc chạy khi `import` không được xét.
- Nhãn đánh giá do AI rà soát, chưa có người kiểm chéo đầy đủ.
- Mới kiểm trên Windows 11; Linux chỉ thử trong máy ảo sandbox.
- **Chưa có giấy phép (LICENSE):** nhóm chưa chọn; trước khi có, mã chỉ để tham khảo.

## Phát triển

| Thư mục | Nội dung |
| --- | --- |
| [`agent/`](agent/) | Vòng lặp agent, luật quyết định, định dạng kết luận |
| [`tools/`](tools/) | Công cụ chỉ đọc của agent; `actions.py` là nơi duy nhất ghi `package.json` |
| [`sandbox/`](sandbox/) | Container cách ly mạng để chạy thử install script của gói mô phỏng |
| [`experiments/`](experiments/) | Lệnh `npm-agent`, quét dự án, chạy lô, baseline, chỉ số, cấu hình 3 mô hình |
| [`data/`](data/) | Bảng nhãn và script dữ liệu |
| [`viewer/`](viewer/) | Trình xem lại từng bước agent đã làm |
| [`tests/`](tests/) | Test pytest, test Node và gói mô phỏng vô hại |
| [`docs/`](docs/) | Báo cáo cuối và slide (`docs/bao-cao-cuoi/`), nhật ký tuần, báo cáo tiến độ, ảnh kết quả |

```powershell
py -3.14 -m pip install -e ".[test]"
py -3.14 -m pytest -q
node --test tests/js/*.test.mjs
```

**An toàn:** không bao giờ chạy mã của gói npm trên máy thật. Mẫu độc thật (`data/samples/`, không có trên Git) chỉ mở trong container hoặc máy ảo cách ly. Không đưa lên Git: `data/samples/`, `reports/`, `.tgz`, `sandbox/out/`, tài liệu nội bộ của nhóm.

---

## English

**Experimental release 0.1.0 — a student research prototype, not a finished product.** A local agent (Ollama, Qwen 3.5) reads the install scripts of npm dependencies, cites file:line evidence and gates them: it writes npm 12 `allowScripts` entries and `ignore-scripts=true` (npm 11) into your project. It never runs package code on your machine and, by default, never auto-approves a package: on our test set it still let 2 malicious packages through, so a person confirms every approval.

**Requirements:** Python ≥ 3.11, Docker, Ollama with `qwen3.5:9b` (~6.6 GB, ~6 GB GPU), Node.js + npm 11/12. Tested on Windows 11.

```bash
git clone https://github.com/trtpham/DA_AgentNPM.git && cd DA_AgentNPM
python -m pip install -e .        # editable install is required (code is mounted into the containers)
# if `npm-agent` is not found, add pip's user Scripts folder to PATH or use: python -m experiments.cli <command>
npm-agent doctor                  # check Docker, images, Ollama, model, npm
npm-agent setup                   # build the 3 Docker images from this repo and pull the model (asks first)

cd /path/to/app && npm ci --ignore-scripts
npm-agent scan /path/to/app [--ci]                       # scan the lockfile, write the install gate
npm-agent guard bcrypt@5.1.1 --project /path/to/app --review
npm-agent view                                           # read-only trace viewer, http://127.0.0.1:8765/
```

Then run the printed `npm rebuild <approved packages> --ignore-scripts=false` yourself. Known limits: false-positive rate ~0.33, results can vary between runs, the npm 12 `allowScripts` output was tested on npm 12.2.3 with 3 harmless test packages only, and there is **no license yet**: until the team picks one, the code is for reference only.
