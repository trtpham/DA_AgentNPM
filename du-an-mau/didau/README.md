# Đi Đâu

Web đặt tour trong nước, kèm khu điều hành và cổng hướng dẫn viên. Dự án mẫu: tour, khách và tiền đều là giả.

## Chạy

1. Chép `.env.example` thành `.env`, điền `APP_SECRET` bằng một chuỗi ngẫu nhiên.
2. `docker compose up -d --build`
3. Mở http://localhost:8090. Thư gửi cho khách xem ở http://localhost:8026.

Tài khoản mẫu: `khach@`, `hdv@`, `dieuhanh@`, `admin@didau.example`. Mật khẩu nằm trong `apps/api/src/seed.ts`.

## Cấu trúc

- `apps/web`: Nuxt 3, trang khách, `/dieu-hanh`, `/huong-dan-vien`. Bản đồ nổi ở `utils/terrain.ts` (three.js), dựng từ ảnh vệ tinh NASA và số đo độ cao thật trong `public/dia-hinh`, máy không có WebGL thì dùng bản đồ phẳng
- `apps/api`: NestJS, MongoDB
- `packages/rules`: luật giá, phí hủy, đổi ngày, tuổi khách, bản đồ và tranh phong cảnh (`scene.js`, vẽ bằng mã, dùng khi một nơi chưa có ảnh chụp); dùng chung cho cả hai bên
- `e2e`: Playwright

## Phần để khách tự tay làm

- Bản đồ 3D: kéo để xoay, Shift và kéo để dời, Ctrl và lăn chuột để phóng, thanh giờ đổi từ bình minh tới đêm. Bấm một nơi thì diễn cả hành trình: từ nơi khởi hành tới cửa ngõ rồi qua từng điểm dừng, mỗi chặng đúng phương tiện của tour (máy bay, tàu hỏa, xe khách, xe 16 chỗ, jeep, tàu cao tốc, thuyền, cáp treo, đi bộ).
- Tuyến đường tính ở `packages/rules/src/journey.js`: đường bộ theo quốc lộ, tàu hỏa theo đường sắt Thống Nhất, ra đảo thì qua bến cảng. Phương tiện 3D ở `utils/vehicles.ts`, phần diễn ở `utils/travel.ts`.
- Trang lỗi: hết đường (404), trạm gác (403), sương mù mất tín hiệu (không gọi được máy chủ, tự thử lại), xe chết máy (lỗi khác).
- `/hop-gu`: quẹt mười tấm ảnh, chấm gu theo bảy kiểu đi rồi gợi ý ba tour.
- `/buu-thiep`: làm bưu thiếp hai mặt, kéo chữ và con tem, tải về PNG. Vẽ ngay trên máy khách, không gửi đi đâu.
- Trang tour: xấp ảnh kéo, hất, lật được; ba lô kéo thả đồ.

## Ảnh

Ảnh trong `apps/web/public/anh` lấy từ Wikimedia Commons, có giấy phép cho dùng lại. Tác giả, giấy phép và trang gốc ghi trong `utils/photos-data.ts`, hiện ở trang `/nguon-anh`.

## Kiểm tra

- `npm test`: luật nghiệp vụ
- `npm run test:api`: API, cần MongoDB hoặc biến `MONGO_TEST_URL`
- `npm run lint`
