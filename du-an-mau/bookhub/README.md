# BookHub

Nhà sách trực tuyến mẫu, chạy được từ đầu đến cuối: khách mua sách, nhân viên xử lý đơn và kho, quầy bán trực tiếp.
Mọi khách hàng, đơn hàng và khoản tiền trong dự án đều là dữ liệu tạo ra.

## Chạy

Cần Docker. Mã của các gói npm chỉ chạy trong container.

```bash
cp .env.example .env    # rồi điền hai chuỗi ngẫu nhiên
docker compose up --build
```

| Địa chỉ | Nội dung |
| --- | --- |
| http://localhost:8080 | Web khách hàng |
| http://localhost:8080/quan-tri | Trang quản trị |
| http://localhost:8025 | Hộp thư thử nghiệm, xem mọi email hệ thống gửi |

Tài khoản mẫu, mật khẩu chung `bookhub-demo`: `khach@bookhub.example`, `nhanvien@bookhub.example`, `admin@bookhub.example`.

## Thành phần

| Thư mục | Vai trò | Thư viện chính |
| --- | --- | --- |
| `apps/web` | Web khách hàng | React, Vite, Tailwind, React Query |
| `apps/admin` | Trang quản trị | React, Ant Design, Recharts, ExcelJS |
| `apps/pos` | Quầy thu ngân, bán được khi mất mạng | Electron, better-sqlite3, serialport |
| `services/api` | API và thông báo thời gian thực | Express, Prisma, PostgreSQL, Socket.IO, bcrypt |
| `services/worker` | Hóa đơn PDF, ảnh bìa, email | BullMQ, Redis, Puppeteer, canvas, Nodemailer |
| `packages/shared` | Luật giá, giao hàng, điểm thưởng, trả hàng, kho | không phụ thuộc |
| `e2e` | Kiểm thử trên trình duyệt | Cypress |

## Chức năng

**Khách hàng**

- Kệ sách 3D ở trang chủ: kéo từng cuốn ra xem bìa. Trang "Dạo nhà sách 3D" là tòa nhà ba tầng có giếng trời, xếp đủ sách theo thể loại; đi bộ, leo cầu thang, bấm vào kệ để lại gần, lấy sách xuống xoay xem.
- Trang lỗi: không có trang, trang hỏng và mất mạng mỗi loại một cảnh; mất mạng thì tự thử lại và mở tiếp khi có mạng.
- "Hẹn với sách giấu mặt": ba cuốn gói kín chỉ có manh mối, tự tay xé giấy. "Tự vẽ bìa sách": đổi cảnh, màu, chữ rồi tải về. Trang khuyến mãi có thẻ cào mỗi ngày một mã. Kéo bìa sách thả vào giỏ hoặc vào danh sách để dành.
- Tìm không dấu (Ctrl K) có gợi ý sách, tác giả, thể loại và tủ sách; lọc theo thể loại, giá, độ dày, số sao, sở thích; ba kiểu xem bìa, gáy, danh sách; xem nhanh.
- Trang sách: sách 3D cầm xoay, nghiêng, mở bìa được; lật xem bên trong bằng cách kéo mép giấy, hỏi đáp, đánh giá có bình chọn và trả lời, ngày giao dự kiến, tính số buổi tối cần để đọc xong.
- Tủ sách theo chủ đề, trang tác giả, bốn câu hỏi để nhà sách chọn sách giúp, sự kiện có giữ chỗ.
- Tủ sách của tôi: đang đọc tới trang nào, mục tiêu năm, lịch đọc 26 tuần. Danh sách yêu thích có liên kết chia sẻ và báo khi giảm giá.
- Giỏ hàng, để mua sau, mã giảm giá, điểm thưởng, gói quà, tiền mặt hoặc thẻ thử nghiệm, theo dõi và tra cứu đơn, hóa đơn PDF, mua lại, hủy, trả hàng.
- Trò chuyện với cửa hàng, thông báo tức thì, báo khi có hàng lại, theo dõi tác giả, xác minh email, quên mật khẩu, đóng tài khoản, tiếng Việt và tiếng Anh.

**Quản trị**

- Tổng quan việc hôm nay, tìm nhanh, đơn hàng, bán tại quầy, đóng gói hàng loạt, mã vận đơn, phiếu đóng gói, trả hàng, mã giảm giá, báo cáo và xuất Excel.
- Sách, ảnh bìa, nhập xuất CSV, thể loại, tồn kho, gợi ý nhập hàng, phiếu nhập, nhà cung cấp.
- Trò chuyện, hộp thư, duyệt và trả lời đánh giá, hỏi đáp, tủ sách, sự kiện, tác giả, tin tức, gửi thông báo, người dùng và phân quyền, nhật ký thao tác, cài đặt cửa hàng.

Dữ liệu mẫu: 298 đầu sách có thật do dự án tự viết lời giới thiệu, 229 tác giả, 180 khách, 1.700 đơn. Giá, số trang, đánh giá và tên khách là số liệu đặt ra. Bìa sách do worker vẽ, không dùng bìa của nhà xuất bản.

## Kiểm thử

```bash
npm test                                                               # luật nghiệp vụ, chạy trên máy
docker compose exec api npx tsx --test services/api/test/flows.test.ts   # luồng nghiệp vụ trên API đang chạy
docker compose exec api npx tsx --test services/api/test/content.test.ts # tủ sách, sự kiện, hỏi đáp, kệ đọc
```

## Gói phụ thuộc

Dự án cài gói với `--ignore-scripts`; chạy `npm-agent scan` để biết gói nào có script và nên xử lý ra sao. Trong Dockerfile, chỉ `bcrypt` và `canvas` được chạy script cài đặt vì hai gói này cần phần mã máy; mọi gói khác vẫn bị tắt script.

Ảnh chụp trong `apps/web/public/anh` lấy từ Wikimedia Commons, có giấy phép cho dùng lại; tác giả và giấy phép từng ảnh ở trang `/nguon-anh`. Bìa sách và tranh khác do `packages/shared/src/cover.js` vẽ.
