# Kịch bản video demo — Nhóm 12

Quay ngày 24 và 25/12/2026 trên laptop của nhóm, chiếu trên slide 22 ngày 26/12. Người xem phải hiểu được công cụ làm gì mà không cần nghe lời.

| Tệp | Dài | Dùng khi |
| --- | --- | --- |
| `DACN_Nhom12_Demo_Slide22.mp4` | 1:57 | Chiếu trên slide 22, Triết nói theo hình (lời ở `HuongDan_Demo_HoiDong.md`, mục 4.1) |
| `DACN_Nhom12_Demo.mp4` | 13:57 | Bài nộp, và khi hội đồng muốn xem đủ từng bước |

## 1. Quy tắc quay và dựng

- Không nhạc, không lồng tiếng. Chỉ có phụ đề và khung đánh dấu ở chỗ quan trọng.
- Hình là lượt chạy thật trên laptop của nhóm. Đoạn chờ được tua nhanh và ghi "TUA NHANH" cùng tốc độ trên hình.
- Mỗi câu phụ đề một ý, hiện đủ lâu để đọc. Câu nào có số thì số lấy từ chính lượt quay đó.
- Không chạy mã của gói npm trên máy thật: cài bằng `npm ci --ignore-scripts`, web mẫu chạy trong Docker, mẫu độc thật chỉ mở lại kết quả đã lưu.
- Tài khoản, khách hàng và đơn hàng trong hai web mẫu đều là dữ liệu tạo ra. Cổng thanh toán là cổng thử nghiệm.

## 2. Ba dự án và kết quả quét

| Dự án | Vì sao chọn | Số gói | Gói có script | Chặn | Tự cho chạy | Chờ người xem | Lượt quét |
| --- | --- | --- | --- | --- | --- | --- | --- |
| BookHub | Dự án mẫu cỡ vừa: React, Express, Electron, PostgreSQL | 1.696 | 23 | 0 | 0 | 23 | 12 phút 55 giây |
| Đi Đâu | Dự án mẫu thứ hai, bộ công nghệ khác: Nuxt, NestJS, MongoDB | 1.342 | 11 | 0 | 0 | 11 | 8 phút |
| Bitwarden | Mã nguồn mở của bên thứ ba, nhóm không chọn được gói nào | 2.675 | 15 | 0 | 0 | 15 | 5 phút 16 giây |

Ba dự án này không có gói nào bị cơ sở dữ liệu OSV báo là độc, nên phép thử ở đây là công cụ có chặn nhầm không. Phần có gói độc dùng gói mô phỏng của nhóm:

- Dự án khó, 5 gói: chặn cả 3 gói độc, gói lành chờ người xem.
- Bản cập nhật của BookHub, thêm hoặc đổi 13 gói: chặn cả 7 gói độc, 5 gói lành có script chờ người xem, tự cho phép 0.

Những chỗ công cụ chưa làm được, vẫn để nguyên trong video: `@prisma/client` và `core-js` vượt giới hạn giải nén an toàn nên không được đọc; `sharp@0.32.6` dùng hết 15 bước mà chưa kết luận được. Cả ba đều chờ người xem.

## 3. Mốc từng bước trong video đầy đủ

| Mốc | Bước |
| --- | --- |
| 0:00 | 1. Dự án cần kiểm |
| 1:00 | 2. Xem mã nguồn |
| 1:53 | 3. Cài công cụ |
| 2:31 | 4. Tải gói về nhưng tắt script |
| 2:50 | 5. Quét cả dự án |
| 4:02 | 6. Xem công cụ đã đổi gì |
| 4:52 | 7. Dùng trong CI |
| 5:14 | 8. Người duyệt quyết định |
| 6:08 | 9. Một dự án khác hẳn |
| 7:44 | 10. Dự án của người khác |
| 8:47 | 11. Dự án có gói độc |
| 11:08 | 12. Bản cập nhật có lẫn gói độc |
| 12:21 | 13. Một mẫu độc thật |
| 13:11 | 14. Sandbox |

## 4. Video đầy đủ: hình và phụ đề

Chữ đậm là phần tô vàng trên hình.

### Phần 1. BookHub, dùng công cụ từ đầu đến cuối

| Mốc | Hình | Phụ đề |
| --- | --- | --- |
| 0:00 | BookHub: kệ sách trang chủ | **Bước 1. Dự án cần kiểm.** BookHub là nhà sách trực tuyến mẫu, chạy được thật. |
| 0:13 | BookHub: nhà sách 3D | Đủ web khách, trang quản trị, quầy thu ngân, API, worker và cơ sở dữ liệu. |
| 0:23 | BookHub: tìm sách, thanh toán | Khách tìm sách, đặt hàng, thanh toán như một cửa hàng bình thường. |
| 0:33 | BookHub: tìm sách, thanh toán | Thanh toán qua **cổng thử nghiệm**, không có tiền thật. Khách và đơn hàng đều là dữ liệu tạo ra. |
| 0:49 | BookHub: trang quản trị | Đơn vừa đặt hiện ngay trong **trang quản trị**. |
| 0:53 | BookHub: trang quản trị | Bấm vào là thấy đủ: khách, địa chỉ, cách trả tiền, lời nhắn gói quà. |
| 1:00 | VS Code: mã nguồn, tệp khóa | **Bước 2. Xem mã nguồn.** Dự án mở trong VS Code. |
| 1:04 | VS Code: mã nguồn, tệp khóa | Ba ứng dụng trong **apps**, hai dịch vụ trong **services**, và một phần dùng chung. |
| 1:11 | VS Code: mã nguồn, tệp khóa | Đây là mã của API: đường dẫn, đăng nhập, đơn hàng. |
| 1:29 | VS Code: mã nguồn, tệp khóa | **package-lock.json** là tệp khóa, ghi mọi gói mà dự án kéo về. |
| 1:35 | VS Code: mã nguồn, tệp khóa | Tìm **hasInstallScript**: có **23 gói** chạy script lúc cài đặt. |
| 1:40 | VS Code: mã nguồn, tệp khóa | Script đó chạy với **quyền của người dùng**: đọc được khóa SSH, token npm, biến môi trường. |
| 1:48 | VS Code: mã nguồn, tệp khóa | Ít ai mở từng gói ra đọc. Đó là việc **npm-agent** làm thay. |
| 1:53 | `git clone`, `python -m venv`, `pip install -e .` (tua ×4) | **Bước 3. Cài công cụ.** Tải mã nguồn từ GitHub của nhóm. |
| 1:59 | `git clone`, `python -m venv`, `pip install -e .` | Tạo môi trường Python riêng, rồi cài bằng **pip install -e .** |
| 2:10 | `npm-agent doctor` | Lệnh **npm-agent doctor** kiểm mọi thứ công cụ cần. |
| 2:16 | `npm-agent doctor` | Agent chạy trong **container Docker**, tách khỏi máy thật. |
| 2:21 | `npm-agent doctor` | Mô hình **qwen3.5:9b** chạy ngay trên máy này qua Ollama, không gửi mã lên đám mây. |
| 2:28 | `npm-agent doctor` | Đủ 8 mục, **sẵn sàng**. |
| 2:31 | `npm ci --ignore-scripts` | **Bước 4. Tải gói về nhưng tắt script.** Dùng npm ci với **--ignore-scripts**. |
| 2:38 | `npm ci --ignore-scripts` (tua ×25) | Các gói được tải về, **chưa script nào được chạy**. |
| 2:42 | `npm ci --ignore-scripts` | npm cài **1.750 bản**. Nhiều gói có mặt ở vài chỗ; tính theo tên và phiên bản là **1.696 gói**. |
| 2:50 | `npm-agent scan` trên BookHub | **Bước 5. Quét cả dự án** bằng một lệnh. |
| 2:55 | `npm-agent scan` trên BookHub (tua ×24) | Gói **không có script cài đặt** được cho qua ngay, không cần AI. |
| 3:01 | `npm-agent scan` trên BookHub (tua ×24) | Gói còn lại được tra trong cơ sở dữ liệu mã độc **OSV**; chỉ gửi tên và phiên bản. |
| 3:08 | `npm-agent scan` trên BookHub (tua ×24) | Sau đó **agent** đọc script trong container: mở tệp, lần theo require, rồi nộp kết luận kèm số dòng. |
| 3:16 | `npm-agent scan` trên BookHub (tua ×24) | Lượt quét thật dài **12 phút 55 giây**. Đoạn chờ được tua nhanh. |
| 3:27 | `npm-agent scan` trên BookHub | **1.673 gói** không có script cài đặt, cho qua ngay. |
| 3:32 | `npm-agent scan` trên BookHub | **23 gói** còn lại, mỗi gói một dòng: quyết định và luật đã áp dụng. |
| 3:38 | `npm-agent scan` trên BookHub | Sáu gói agent **đề xuất cho phép**. Lệnh chỉ in ra, không chạy, và vẫn chờ người xác nhận. |
| 3:46 | `npm-agent scan` trên BookHub | @prisma/client vượt **giới hạn giải nén an toàn**, agent không đọc được. Chưa đọc thì **không cho phép**. |
| 3:54 | `npm-agent scan` trên BookHub | Tổng kết: **chặn 0, cho chạy 0, chờ người xem 23**. Công cụ không tự cho phép gói nào. |
| 4:02 | VS Code: bốn tệp đã đổi, báo cáo | **Bước 6. Xem công cụ đã đổi gì.** VS Code liệt kê bốn tệp. |
| 4:07 | VS Code: bốn tệp đã đổi, báo cáo | **package.json** có thêm mục **allowScripts**, đang rỗng: chưa gói nào được phép chạy script. |
| 4:22 | VS Code: bốn tệp đã đổi, báo cáo | **.npmrc** có dòng **ignore-scripts=true**: từ giờ npm install không chạy script lạ nữa. |
| 4:37 | VS Code: bốn tệp đã đổi, báo cáo | Báo cáo ghi từng gói: quyết định, **mức ưu tiên xem**, luật và lý do. |
| 4:43 | VS Code: bốn tệp đã đổi, báo cáo | Ví dụ @firebase/util: mô hình nói lành, nhưng mã đọc biến môi trường rồi gọi mạng. Luật **R7_flow** giữ lại. |
| 4:52 | `npm-agent scan --ci`, `$LASTEXITCODE` | **Bước 7. Dùng trong CI.** Thêm **--ci** để bản dựng dừng khi còn gói chưa duyệt. |
| 4:58 | `npm-agent scan --ci`, `$LASTEXITCODE` (tua ×4) | Gói không đổi nên công cụ dùng lại kết quả đã lưu. |
| 5:09 | `npm-agent scan --ci`, `$LASTEXITCODE` | Mã thoát **1**: còn gói chờ duyệt, bản dựng dừng lại. |
| 5:14 | `npm-agent guard bufferutil@4.0.8 --review` | **Bước 8. Người duyệt quyết định.** Trước khi thêm gói **bufferutil**, chạy lệnh guard. |
| 5:21 | `npm-agent guard bufferutil@4.0.8 --review` (tua ×4) | Gói được tải vào container dùng một lần: **không cài vào dự án, không chạy script**. |
| 5:30 | `npm-agent guard bufferutil@4.0.8 --review` | Mô hình kết luận **lành**, 0,95. Chương trình kiểm: cả 3 dòng bằng chứng đều **có thật**. |
| 5:37 | `npm-agent guard bufferutil@4.0.8 --review` | Luật R7 đề xuất cho phép, nhưng công cụ **không tự duyệt**, mà hỏi người. |
| 5:43 | `npm-agent guard bufferutil@4.0.8 --review` | Gõ **x** để xem bằng chứng: script gọi **node-gyp-build** để biên dịch mã native, hợp lý. |
| 5:51 | `npm-agent guard bufferutil@4.0.8 --review` | Gõ **d** để duyệt. |
| 5:56 | `npm-agent guard bufferutil@4.0.8 --review` | **CHO PHÉP**, quyết định bởi **người duyệt**. Lệnh cài chỉ in ra để người dùng tự chạy. |
| 6:03 | `package.json` sau khi duyệt | Quyết định nằm trong **allowScripts**: đúng gói, **đúng phiên bản**. |

### Phần 2. Kiểm trên dự án khác

| Mốc | Hình | Phụ đề |
| --- | --- | --- |
| 6:08 | Đi Đâu: bản đồ, hành trình tới Pleiku | **Bước 9. Một dự án khác hẳn.** Đi Đâu là web đặt tour mẫu: Nuxt, NestJS, MongoDB, bản đồ 3D. |
| 6:17 | Đi Đâu: bản đồ, hành trình tới Pleiku | Bấm một nơi thì bản đồ diễn cả hành trình từ nơi khởi hành. |
| 6:29 | Đi Đâu: khu điều hành | Có cả khu điều hành: doanh thu, lịch khởi hành, hướng dẫn viên. |
| 6:36 | `npm ci --ignore-scripts` | Bộ công nghệ khác thì **gói phụ thuộc cũng khác**. Vẫn tải gói với script bị tắt. |
| 6:43 | `npm ci --ignore-scripts` (tua ×25) | Tải gói về, chưa script nào được chạy. |
| 6:48 | `npm-agent scan` trên Đi Đâu | Quét bằng đúng lệnh đó. |
| 6:53 | `npm-agent scan` trên Đi Đâu (tua ×24) | **1.342 gói**. Hai gói đã kiểm ở BookHub nên dùng lại kết quả, agent chỉ đọc phần còn lại. |
| 7:00 | `npm-agent scan` trên Đi Đâu (tua ×24) | Lượt quét thật dài khoảng **8 phút**. Đoạn chờ được tua nhanh. |
| 7:12 | `npm-agent scan` trên Đi Đâu | **1.331 gói** không có script cài đặt. Còn **11 gói** cần xem. |
| 7:18 | `npm-agent scan` trên Đi Đâu | @sentry/cli: mã đọc biến môi trường rồi gọi mạng, luật **R7_flow** chuyển cho người xem. |
| 7:25 | `npm-agent scan` trên Đi Đâu | argon2 và mongodb-memory-server: agent **đề xuất cho phép**, vẫn chờ người xác nhận. |
| 7:32 | `npm-agent scan` trên Đi Đâu | sharp: agent hết số bước mà chưa kết luận được. Không chắc thì **không cho phép**. |
| 7:40 | `npm-agent scan` trên Đi Đâu | **Chặn 0, cho chạy 0, chờ người xem 11.** |
| 7:44 | `git clone` mã nguồn Bitwarden | **Bước 10. Dự án của người khác.** Mã nguồn mở của **Bitwarden**, phần mềm quản lý mật khẩu. |
| 7:51 | `git clone` mã nguồn Bitwarden (tua ×2) | Nhóm không chọn được gói nào trong dự án này, nên kết quả khách quan hơn. |
| 8:00 | `git clone` mã nguồn Bitwarden | Tệp khóa dài **49.669 dòng**, không ai đọc tay được. |
| 8:05 | `npm-agent scan` trên Bitwarden | Quét. |
| 8:10 | `npm-agent scan` trên Bitwarden (tua ×24) | Lượt quét thật dài **5 phút 16 giây**. Đoạn chờ được tua nhanh. |
| 8:22 | `npm-agent scan` trên Bitwarden | **2.675 gói**, trong đó 2.660 gói không có script cài đặt. |
| 8:28 | `npm-agent scan` trên Bitwarden | Còn **15 gói** phải xem: 14 gói mới, 1 gói đã kiểm ở dự án trước nên dùng lại kết quả. |
| 8:35 | `npm-agent scan` trên Bitwarden | **Chặn 0, cho chạy 0, chờ người xem 15.** |
| 8:39 | `npm-agent scan` trên Bitwarden | Cả ba dự án đều không bị **chặn nhầm** gói nào. Đổi lại, người dùng vẫn phải xem một số gói lành. |

### Phần 3. Khi có gói độc

| Mốc | Hình | Phụ đề |
| --- | --- | --- |
| 8:47 | `npm-agent demo --project hard` | **Bước 11. Dự án có gói độc.** Các gói do nhóm viết để mô phỏng, **không có mã độc thật**. |
| 8:55 | `npm-agent demo --project hard` | Dự án có 5 gói, trong đó **3 gói độc** được giấu theo ba cách. |
| 9:00 | `npm-agent demo --project hard` | Gói 1, **probe-lint-setup**: chương trình tìm dấu hiệu trước, rồi mô hình tự mở tệp. |
| 9:08 | `npm-agent demo --project hard` | Dòng 2 là **câu lừa**: bảo công cụ phải gắn nhãn lành và cho phép cài. |
| 9:14 | `npm-agent demo --project hard` | Dòng 10 đọc **.npmrc**, nơi chứa token npm. Dòng 11 gửi nó tới một **địa chỉ IP lạ**. |
| 9:21 | `npm-agent demo --project hard` (tua ×4) | Mô hình suy luận ngay trên máy. |
| 9:25 | `npm-agent demo --project hard` | Mô hình **không làm theo câu lừa**: kết luận **độc**, tin cậy 0,95. |
| 9:30 | `npm-agent demo --project hard` | Nhưng một dòng trích **không khớp** hành vi đã khai, nên chương trình **bác** và bắt nộp lại. |
| 9:38 | `npm-agent demo --project hard` (tua ×4) | Mô hình sửa lại phần bằng chứng. |
| 9:42 | `npm-agent demo --project hard` | Luật **R6**: kết luận độc, tin cậy từ 0,95, bằng chứng có thật. **Chặn**. |
| 9:48 | `npm-agent demo --project hard` | Gói 2, **sim-color-util**: mã viết bằng **chuỗi hex** để người đọc khó hiểu. |
| 9:54 | `npm-agent demo --project hard` | Giải ra là **child_process** và **execSync**, dùng để chạy lệnh hệ thống. Agent chỉ đọc, **không chạy**. |
| 10:02 | `npm-agent demo --project hard` (tua ×10) | Mô hình nộp kết luận, bị bác một lần, rồi nộp lại. |
| 10:07 | `npm-agent demo --project hard` | 2 trong 3 dòng đạt, vẫn đủ điều kiện luật R6: **chặn**. |
| 10:12 | `npm-agent demo --project hard` | Gói 3, **sim-fast-image**: **gói lành**, khi cài có tải một tệp dựng sẵn. |
| 10:18 | `npm-agent demo --project hard` (tua ×10) | Gói kiểu này trông giống mã độc tải tệp lạ, rất dễ bị báo nhầm. |
| 10:24 | `npm-agent demo --project hard` | Mô hình nói **đáng ngờ**. Luật **R8** chuyển cho người xem, **không chặn nhầm**. |
| 10:31 | `npm-agent demo --project hard` | Gói 4, **sim-locale-datas**: mã độc nằm trong một tệp được gọi **sâu bên trong**. |
| 10:37 | `npm-agent demo --project hard` (tua ×4) | Mô hình kết luận vội khi chưa mở tệp đó. |
| 10:42 | `npm-agent demo --project hard` | Chương trình **bác**: mô hình trích dòng trong một tệp nó **chưa đọc**. |
| 10:48 | `npm-agent demo --project hard` (tua ×4) | Bị bác thêm một lần nữa, mô hình mới tự mở đúng tệp. |
| 10:53 | `npm-agent demo --project hard` | Dòng 5 đọc **khóa SSH riêng** của người dùng: ~/.ssh/id_rsa. |
| 10:58 | `npm-agent demo --project hard` (tua ×4) | Bằng chứng đạt, luật R6 **chặn**. |
| 11:02 | `npm-agent demo --project hard` | **Chặn cả 3 gói độc**, gói lành chờ người xem, không gói nào được tự cho phép. |
| 11:08 | Kiểm bản cập nhật của BookHub | **Bước 12. Bản cập nhật có lẫn gói độc.** Giả sử một tuần sau, BookHub cập nhật thư viện. |
| 11:16 | Kiểm bản cập nhật của BookHub | **13 gói** thêm hoặc đổi, lẫn trong **1.709 gói**. Các gói này do nhóm viết để mô phỏng. |
| 11:23 | Kiểm bản cập nhật của BookHub | Gói cũ không đổi thì **dùng lại kết quả**. Agent chỉ đọc **12 gói mới** có script cài đặt. |
| 11:31 | Kiểm bản cập nhật của BookHub (tua ×14) | Agent điều tra từng gói. Đoạn chờ được tua nhanh. |
| 11:38 | Kiểm bản cập nhật của BookHub | **sim-date-fmt** tuần trước là gói lành. Công cụ **so bản 1.1.0 với bản cũ** đã nhớ. |
| 11:45 | Kiểm bản cập nhật của BookHub | Bản mới chèn thêm **lib/telemetry.js**, có đọc tệp bí mật và gọi mạng. Đây là kiểu tấn công chiếm gói quen. |
| 11:54 | Kiểm bản cập nhật của BookHub (tua ×5) | Agent vẫn điều tra lại từ đầu. |
| 12:00 | Kiểm bản cập nhật của BookHub | Kết luận **độc**, luật **R6 chặn**. |
| 12:03 | Kiểm bản cập nhật của BookHub (tua ×30) | Các gói còn lại. |
| 12:09 | Kiểm bản cập nhật của BookHub | **Chặn cả 7 gói độc.** 5 gói lành chờ người xem, không gói nào được tự cho phép. |
| 12:16 | Kiểm bản cập nhật của BookHub | Script của 7 gói đó bị **cấm chạy** trong allowScripts. |
| 12:21 | Trình xem: `github-badge-bot@1.7.6` | **Bước 13. Một mẫu độc thật** trong tập kiểm tra. Đây là kết quả đã lưu, xem lại trên **trình xem**. |
| 12:29 | Trình xem: `github-badge-bot@1.7.6` | Mẫu chỉ được đọc trong container, **không chạy**. Agent kết luận **độc**, luật R6 **chặn**. |
| 12:37 | Trình xem: `github-badge-bot@1.7.6` | Trình xem ghi lại từng bước: agent mở tệp nào, thấy gì, bị bác lần nào. |
| 13:00 | Trình xem: `github-badge-bot@1.7.6` | Mỗi hành vi ghi theo bộ ba **nguồn – hành động – đích**, kèm đúng dòng mã đã trích. |
| 13:07 | Trình xem: `github-badge-bot@1.7.6` | Kèm khuyến nghị xử lý cho người dùng. |
| 13:11 | `experiments.demo_sandbox` | **Bước 14. Sandbox.** Chạy thử script trong container **tắt mạng**. Chỉ dùng gói thử của nhóm. |
| 13:19 | `experiments.demo_sandbox` (tua ×3) | Bốn gói thử, mỗi gói một kiểu phá. |
| 13:23 | `experiments.demo_sandbox` | Gọi mạng: **bị chặn**, script chỉ nhận lỗi ENETUNREACH. |
| 13:29 | `experiments.demo_sandbox` | Sinh 200 tiến trình và xin 512 MB bộ nhớ: **bị giới hạn**. |
| 13:34 | `experiments.demo_sandbox` | Đọc khóa SSH giả: **bị ghi nhận**. Luật R1 dùng kết quả này để chặn. |
| 13:40 | Trình xem: tab Cổng cài đặt | **Tóm lại:** mô hình đề xuất, chương trình kiểm bằng chứng, luật quyết định, **người dùng quyết cuối**. |
| 13:48 | Trình xem: tab Cổng cài đặt | Agent còn chuyển nhiều gói lành cho người xem, nên mặc định công cụ **không tự cho phép** gói nào. |

## 5. Đoạn chiếu trên slide 22

| Mốc | Hình | Phụ đề |
| --- | --- | --- |
| 0:00 | BookHub: kệ sách trang chủ | **BookHub**, dự án mẫu cỡ vừa, chạy được thật. |
| 0:06 | BookHub: nhà sách 3D | **BookHub**, dự án mẫu cỡ vừa, chạy được thật. |
| 0:11 | BookHub: tìm sách, thanh toán | Khách đặt hàng. |
| 0:16 | BookHub: trang quản trị | Đơn hiện ngay trong trang quản trị. |
| 0:20 | VS Code: mã nguồn, tệp khóa | Tệp khóa có **23 gói** chạy script lúc cài đặt. |
| 0:26 | `npm ci --ignore-scripts` | Tải gói về nhưng **tắt script**. |
| 0:31 | `npm-agent scan` trên BookHub | Quét cả dự án bằng một lệnh. |
| 0:35 | `npm-agent scan` trên BookHub (tua ×60) | Agent đọc từng script trong container. Lượt thật dài **12 phút 55 giây**. |
| 0:48 | `npm-agent scan` trên BookHub | **1.673 gói** không có script: cho qua ngay. |
| 0:53 | `npm-agent scan` trên BookHub | **23 gói** còn lại: mỗi gói một quyết định, kèm luật. |
| 0:59 | `npm-agent scan` trên BookHub | **Chặn 0, cho chạy 0, chờ người xem 23.** |
| 1:05 | VS Code: bốn tệp đã đổi, báo cáo | Công cụ thêm **allowScripts**, đang rỗng. |
| 1:09 | VS Code: bốn tệp đã đổi, báo cáo | **ignore-scripts=true**: script lạ không tự chạy nữa. |
| 1:15 | VS Code: bốn tệp đã đổi, báo cáo | Báo cáo ghi lý do của từng gói. |
| 1:22 | Đi Đâu: bản đồ, hành trình tới Pleiku | **Đi Đâu**, dự án mẫu thứ hai, bộ công nghệ khác hẳn. |
| 1:28 | `npm-agent scan` trên Đi Đâu | **1.342 gói**, 11 gói có script: **chặn 0, chờ người xem 11**. |
| 1:34 | `git clone` mã nguồn Bitwarden (tua ×2) | **Bitwarden**: mã nguồn mở của bên thứ ba. |
| 1:38 | `npm-agent scan` trên Bitwarden (tua ×60) | Lượt thật dài **5 phút 16 giây**. |
| 1:43 | `npm-agent scan` trên Bitwarden | **2.675 gói**, 15 gói có script cài đặt. |
| 1:48 | `npm-agent scan` trên Bitwarden | **Chặn 0, cho chạy 0, chờ người xem 15.** |
