# Tuần 09 — Báo cáo và phân tích lỗi

## Kế hoạch

- [x] Viết Chương 1–3 theo thiết kế và phạm vi đã triển khai.
- [x] Điền Chương 4 bằng kết quả đo thật, bảng so sánh và biểu đồ.
- [x] Phân tích ca báo nhầm, bỏ sót, giới hạn sandbox và model nhỏ.

## Mốc nghiệm thu

Bản nháp báo cáo có nguồn cho số liệu, khớp phiên bản mã và cấu hình thực nghiệm.

## Nhật ký

- Thời gian: 07–13/12/2026. Chi tiết: [BaoCaoTienDo_Tuan09.md](../bao-cao-tuan/BaoCaoTienDo_Tuan09.md).
- Đã làm:
  - Hoàn thiện báo cáo cuối (79 trang, Bảng 4.1–4.26): [docs/bao-cao-cuoi/](../bao-cao-cuoi/).
  - Hoàn thiện dàn ý 22 slide bảo vệ.
  - Thử cổng cài đặt trên npm 12.2.3 với 3 gói thử vô hại: gói được duyệt chạy `postinstall`, gói bị chặn và gói chờ không chạy ([docs/danh-gia/npm12/](../danh-gia/npm12/)).
- Kiểm chứng: `py -3.14 -m pytest -q` 428 passed, 18 skipped (PASS); PDF báo cáo không còn lỗi tham chiếu (PASS).
- Vướng mắc / bước tiếp: quay video demo (tuần 10).

## Ảnh kết quả

![Cổng cài đặt trong trình xem](../hinh-anh/tuan-08-viewer-cong-cai-dat.png)
