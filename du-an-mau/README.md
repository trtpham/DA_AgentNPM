# Dự án mẫu dùng để quét thử

Hai web chạy được thật, dùng làm đầu vào cho `npm-agent scan` trong video demo. Dữ liệu trong cả hai đều là dữ liệu tạo ra.

| Dự án | Nội dung | Công nghệ | Gói trong tệp khóa | Gói có script cài đặt | Kết quả quét 25/12/2026 |
| --- | --- | --- | --- | --- | --- |
| [bookhub](bookhub/) | Nhà sách trực tuyến: web khách, quản trị, quầy thu ngân, API | React, Express, Electron, PostgreSQL | 1.696 | 23 | chặn 0, tự cho phép 0, chờ người xem 23 |
| [didau](didau/) | Đặt tour du lịch: trang khách, điều hành, hướng dẫn viên, API | Nuxt, NestJS, MongoDB | 1.342 | 11 | chặn 0, tự cho phép 0, chờ người xem 11 |

Quét thử trong thư mục của từng dự án, không chạy script cài đặt nào:

```bash
npm ci --ignore-scripts
npm-agent scan .
```

Cách chạy web nằm trong README của từng dự án, cần Docker. Ảnh lấy từ Wikimedia Commons, tác giả và giấy phép ghi trong `apps/web` của mỗi dự án (`photos-data.ts`) và ở trang nguồn ảnh.
