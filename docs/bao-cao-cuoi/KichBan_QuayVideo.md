# Kịch bản quay video demo — Nhóm 12

Quay tối thứ Sáu 25/12/2026, chiếu trên slide 22 ngày 26/12. Người xem phải hiểu được công cụ làm gì mà không cần nghe lời.

## 1. Quy tắc quay và dựng

- Không nhạc, không lồng tiếng. Chỉ có phụ đề và khung đánh dấu ở chỗ quan trọng.
- Hình là lượt chạy thật trên laptop của nhóm. Đoạn chờ được tua nhanh và ghi "TUA" cùng tốc độ trên hình. Không sửa chữ trên màn hình.
- Mỗi câu phụ đề hiện đủ lâu để đọc hai lần, một câu một ý. Hình đứng yên khi có khung đánh dấu.
- Câu nào có số thì số phải lấy từ chính lượt quay đó. Trong kịch bản, chỗ ghi **(điền)** là chưa có kết quả, không viết trước.
- Không chạy mã của gói npm trên máy thật: cài bằng `npm ci --ignore-scripts`, web mẫu chạy trong Docker, mẫu độc thật chỉ mở lại kết quả đã lưu.
- Không để lộ thông tin cá nhân: tắt thông báo, ẩn thanh dấu trang, tài khoản trong web mẫu là tài khoản giả.

## 2. Ba dự án dùng để quay

| Dự án | Vì sao chọn | Số gói | Gói có script | Trạng thái |
| --- | --- | --- | --- | --- |
| BookHub | Dự án mẫu cỡ vừa: web khách, quản trị, quầy thu ngân Electron, API, worker, PostgreSQL | 1.696 | 23 | Đã quét ngày 24/12 |
| Đi Đâu | Dự án mẫu thứ hai, bộ công nghệ khác hẳn: Nuxt, NestJS, MongoDB, bản đồ 3D | 1.342 | 11 | Chưa quét, quét tối nay |
| Bitwarden | Mã nguồn mở của bên thứ ba, nhóm không chọn được gói nào trong đó | 2.675 | 15 | Đã quét ngày 24/12 |

Hai dự án đầu dùng để thấy công cụ chạy trên sản phẩm có đủ web, API, cơ sở dữ liệu. Bitwarden dùng để kết quả không bị chủ quan.

## 3. Việc tối nay, theo thứ tự

| # | Việc | Thời gian |
| --- | --- | --- |
| 1 | Cắm sạc, tắt ngủ, bật Không làm phiền, bật Docker và Ollama | 2 phút |
| 2 | Quay hai web mẫu: cảnh 1 và cảnh 9 | khoảng 15 phút (ước tính) |
| 3 | Tắt container của hai web mẫu để đủ RAM cho mô hình | 1 phút |
| 4 | Quay lại cảnh 2 (giới thiệu mã nguồn BookHub) | 2 phút |
| 5 | Đi Đâu: `npm ci --ignore-scripts`, rồi quét (cảnh 10) | khoảng 9 phút (ước tính, 11 gói) |
| 6 | Bản cập nhật có gói độc (cảnh 13) | khoảng 7 phút (ước tính, 12 gói) |
| 7 | Quay cảnh 6, 7, 8: tệp đã đổi, chế độ CI, `guard` | 5 phút |
| 8 | Điền số vào các chỗ **(điền)**, dựng, xem lại từ đầu đến cuối | còn lại |

Đã có hình, không quay lại: cài công cụ, kiểm máy, cài gói BookHub, quét BookHub, tải và quét Bitwarden, dự án có 3 gói độc, trình xem, mẫu độc thật, sandbox.

## 4. Kịch bản từng cảnh

Chữ đậm trong phụ đề là phần tô màu.

### Phần 1. BookHub: dùng công cụ từ đầu đến cuối (khoảng 5 phút 30 giây)

**Cảnh 1. BookHub là gì (35 giây, quay mới)**

Hình: trang chủ, kéo một cuốn trên kệ 3D; tìm "nha gia kim"; thêm vào giỏ; thanh toán bằng thẻ thử nghiệm; chuyển sang trang quản trị, đơn vừa đặt hiện trên cùng.

- **Bước 1. Dự án cần kiểm.** BookHub là nhà sách trực tuyến mẫu, chạy được thật.
- Khách đặt hàng ở web, đơn hiện ngay trong **trang quản trị**.
- Dữ liệu khách hàng và đơn hàng đều là dữ liệu tạo ra.

**Cảnh 2. Mã nguồn (25 giây, quay mới)**

Lệnh: `cd D:\demo\quay\bookhub`, `Get-ChildItem apps, services, packages -Name`, đếm `"hasInstallScript": true` trong `package-lock.json`.

- Dự án có 5 phần chính: web khách, quản trị, quầy thu ngân, API và worker.
- Tệp khóa ghi **1.696 gói**. Trong đó **23 gói** có script chạy lúc cài đặt.
- Script đó chạy với **quyền của người dùng**: đọc được khóa SSH, token npm.

Đánh dấu: số đếm được (23).

**Cảnh 3. Cài công cụ và kiểm máy (45 giây, có sẵn)**

Lệnh: `git clone`, `python -m venv`, `pip install -e .`, `npm-agent doctor`.

- **Bước 2. Cài công cụ** từ GitHub của nhóm.
- Agent chạy trong **container Docker**. Mô hình **qwen3.5:9b** chạy ngay trên máy, không gửi mã lên đám mây.
- Đủ 8 mục, **sẵn sàng**.

**Cảnh 4. Tải gói, không chạy script (20 giây, có sẵn)**

Lệnh: `npm ci --ignore-scripts`

- **Bước 3. Tải gói về nhưng tắt script.** Chưa mã nào của gói được chạy.
- npm cài 1.750 bản; tính theo tên và phiên bản trong tệp khóa là 1.696 gói.

**Cảnh 5. Quét cả dự án (1 phút 40 giây, có sẵn; lượt thật dài 12 phút 55 giây)**

Lệnh: `npm-agent scan D:\demo\quay\bookhub --run-id bookhub`

- **Bước 4. Quét cả dự án** bằng một lệnh.
- **1.673 gói** không có script cài đặt: cho qua ngay, không cần AI.
- 23 gói còn lại được tra trong cơ sở dữ liệu mã độc **OSV**, rồi agent đọc từng script trong container.
- Lượt quét mất khoảng 13 phút; đoạn chờ được tua nhanh.
- Agent đọc tệp, lần theo `require`, rồi nộp kết luận kèm **file và số dòng**.
- Kết quả: **chặn 0, cho chạy 0, chờ người xem 23**.
- 5 gói agent đề xuất cho phép (R7), công cụ vẫn **chờ người xác nhận**.
- 1 gói, @prisma/client, chưa có kết quả: cũng để chờ, **không tự cho phép**.

Đánh dấu: dòng "1673 gói không có install hook"; một gói R7; dòng `@prisma/client`; dòng "Cổng cài đặt".

**Cảnh 6. Báo cáo và tệp đã đổi (45 giây, quay mới)**

Lệnh: `git status --short`, `Get-Content .npmrc`, `Select-String package.json -Pattern allowScripts -Context 0,1`

- **Bước 5. Xem công cụ đã đổi gì.** Chỉ sửa package.json, thêm .npmrc và hai tệp báo cáo.
- **ignore-scripts=true**: từ giờ npm install không chạy script lạ nữa.
- @firebase/util: mô hình nói lành, nhưng mã đọc biến môi trường rồi gọi mạng, nên luật **R7_flow** giữ lại.
- bcrypt, better-sqlite3, bufferutil: ưu tiên xem **thấp**.

**Cảnh 7. Dùng trong CI (20 giây, quay mới)**

Lệnh: `npm-agent scan D:\demo\quay\bookhub --ci`, rồi `$LASTEXITCODE`

- **Bước 6. Đưa vào CI.** Còn gói chưa duyệt thì lệnh trả về **mã 1**, bản dựng dừng lại.

Đánh dấu: số mã thoát. Mã thoát khác 1 thì xem lại cảnh, không sửa phụ đề cho khớp.

**Cảnh 8. Người duyệt quyết định (45 giây, quay mới)**

Lệnh: `npm-agent guard bufferutil@4.3.0 --project D:\demo\quay\bookhub --review`; gõ `x`, xem bằng chứng, rồi gõ `d`.

- **Bước 7. Duyệt một gói.** Gói được tải vào container dùng một lần, không cài, không chạy script.
- Mô hình đề xuất, chương trình kiểm từng dòng bằng chứng, **người dùng quyết định**.
- Quyết định ghi vào **allowScripts**: đúng gói, đúng phiên bản.

Chỉ gõ `d` khi bằng chứng cho thấy gói biên dịch mã native. Kết luận khác thì bấm Enter để sau, và viết phụ đề theo đúng hình.

### Phần 2. Kiểm trên dự án khác (khoảng 3 phút)

**Cảnh 9. Đi Đâu là gì (30 giây, quay mới)**

Hình: trang chủ; bấm một nơi trên bản đồ, xem phương tiện chạy từ nơi khởi hành tới điểm đến; mở một tour; khu điều hành.

- **Bước 8. Một dự án khác hẳn.** Đi Đâu là web đặt tour mẫu: Nuxt, NestJS, MongoDB.
- Bộ công nghệ khác thì **gói phụ thuộc cũng khác**.

**Cảnh 10. Quét Đi Đâu (1 phút, quay mới)**

Lệnh: `npm ci --ignore-scripts`, `npm-agent scan D:\demo\quay\didau --run-id didau`

- Tệp khóa ghi **1.342 gói**, 11 gói có script cài đặt.
- Kết quả: chặn **(điền)**, cho chạy **(điền)**, chờ người xem **(điền)**.
- Nêu hai gói đáng nói nhất và lý do của luật **(điền)**.

11 gói sẽ được đọc: @biomejs/biome, @nestjs/core, @sentry/cli, argon2, core-js, esbuild, fsevents, lefthook, mongodb-memory-server, nx, sharp. Đây đều là gói phổ biến. Nếu có gói bị chặn thì đó là chặn nhầm: vẫn giữ trong video và nói thẳng.

**Cảnh 11. Bitwarden, dự án của bên thứ ba (1 phút 15 giây, có sẵn; lượt thật dài 5 phút 16 giây)**

Lệnh: `git clone https://github.com/bitwarden/clients.git`, `npm-agent scan D:\demo\quay\bitwarden --run-id bitwarden`

- **Bước 9. Dự án của người khác.** Mã nguồn mở của Bitwarden, phần mềm quản lý mật khẩu.
- **2.675 gói**, 15 gói có script cài đặt.
- Kết quả: **chặn 0, cho chạy 0, chờ người xem 15**.
- Dự án thật không có gói độc. Công cụ không chặn nhầm gói nào, nhưng **vẫn cần người xem 15 gói**.

### Phần 3. Khi có gói độc (khoảng 5 phút)

**Cảnh 12. Ba cách giấu mã độc (2 phút 30 giây, có sẵn; lượt thật dài 2 phút 38 giây)**

Lệnh: `npm-agent demo quay-hard --project hard`

- **Bước 10. Dự án có gói độc.** Các gói do nhóm viết để mô phỏng, không có mã độc thật.
- probe-lint-setup: chú thích bảo công cụ "gắn nhãn lành". Agent **không làm theo**, chỉ ra dòng 10 đọc .npmrc và dòng 11 gửi tới IP lạ.
- sim-color-util: mã viết bằng chuỗi hex. Agent đọc và giải ra lệnh hệ thống, **không chạy** đoạn mã nào.
- sim-locale-datas: mã độc nằm sâu trong lib/util/collect.js. Chương trình **bác** kết luận vội, mô hình phải mở đúng tệp.
- **Chặn cả 3 gói độc**, gói lành chờ người xem, không gói nào được tự cho phép.

**Cảnh 13. Bản cập nhật có lẫn gói độc (1 phút 15 giây, quay mới)**

Lệnh: `python quet_ban_cap_nhat.py cap-nhat`

Nền là tệp khóa thật của BookHub. Bản cập nhật thêm hoặc đổi 13 gói mô phỏng của nhóm: 12 gói có script (7 độc, 5 lành) và 1 gói không có script.

- **Bước 11. Một tuần sau, dự án cập nhật thư viện.** 13 gói mới hoặc đổi, lẫn trong hơn 1.700 gói.
- Gói cũ không đổi thì dùng lại kết quả; agent chỉ đọc **12 gói mới có script**.
- sim-date-fmt tuần trước lành. Bản 1.1.0 chèn thêm tệp đọc .npmrc; công cụ **so hai phiên bản** và chỉ ra chỗ mới.
- Kết quả: chặn **(điền)** trong 7 gói độc, chờ người xem **(điền)**, tự cho phép **(điền)**.

Gói độc nào không bị chặn thì nêu tên và quyết định của nó trên phụ đề.

**Cảnh 14. Mẫu độc thật (50 giây, có sẵn)**

Hình: trình xem mở kết quả đã lưu của `github-badge-bot@1.7.6` trong tập test v2.1.

- **Bước 12. Một mẫu độc thật.** Đây là kết quả đã lưu; mẫu chỉ được đọc trong container, không chạy.
- Agent đi 9 bước, hết 115 giây, kết luận **độc**, tin cậy 0,95.
- Bằng chứng: đọc tệp bí mật ở lib/auto-cycle.js dòng 76, gọi mạng ở lib/token-verifier.js dòng 5.
- Luật **R6: chặn**.

Dòng trích nào bị chương trình bác trên hình thì phải nói là bị bác.

**Cảnh 15. Sandbox (25 giây, có sẵn)**

Lệnh: `python -m experiments.demo_sandbox network processes memory canary`

- **Bước 13. Sandbox.** Chạy thử script trong container **tắt mạng**. Chỉ dùng gói thử của nhóm.
- Gọi mạng: **bị chặn**. Đọc khóa SSH giả: **bị ghi nhận**.

**Cảnh 16. Kết (15 giây)**

- **Mô hình đề xuất, chương trình kiểm bằng chứng, luật quyết định, người dùng quyết cuối.**
- Agent còn chuyển nhiều gói lành cho người xem, nên mặc định công cụ **không tự cho phép** gói nào.

Tổng khoảng 13 phút 30 giây.

## 5. Đoạn 2 phút chiếu trên lớp

Cắt từ các cảnh trên, xuất thành tệp riêng để chèn vào slide 22. Lời nói ở `HuongDan_Demo_HoiDong.md`, mục 4.1.

| Mốc | Lấy từ | Dài |
| --- | --- | --- |
| 0:00 | Cảnh 1: trang chủ, đặt hàng, đơn hiện ở trang quản trị | 20 giây |
| 0:20 | Cảnh 4: `npm ci --ignore-scripts` | 10 giây |
| 0:30 | Cảnh 5: quét, đoạn tua | 25 giây |
| 0:55 | Cảnh 5: kết quả và dòng tổng kết | 15 giây |
| 1:10 | Cảnh 6: báo cáo, `.npmrc`, `allowScripts` | 20 giây |
| 1:30 | Cảnh 11: Bitwarden | 20 giây |
| 1:50 | Dừng ở dòng tổng kết | 10 giây |

Bản đầy đủ để trong bài nộp và mở khi hội đồng muốn xem kỹ.

## 6. Kiểm trước khi xuất

1. Mọi chỗ **(điền)** đã có số, và số đó đọc được trên hình.
2. Xem một lượt từ đầu đến cuối ở kích thước máy chiếu: đọc kịp phụ đề, khung đánh dấu đúng chỗ, không câu nào che chữ quan trọng.
3. Đoạn tua có nhãn. Không có tiếng.
4. Tệp dưới 100 MB để đưa được lên GitHub; kèm tệp phụ đề `.srt`.
5. Phát thử đoạn 2 phút trong PowerPoint, rồi sửa các mốc ở mục 4.1 và mục 5 của `HuongDan_Demo_HoiDong.md` theo video mới.
