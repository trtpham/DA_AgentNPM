# Tuần 10 — Demo và bàn giao

## Kế hoạch

- [ ] Hoàn thiện Chương 5, slide và kịch bản demo.
- [ ] Demo ba ca: gói lành, gói độc và gói độc có câu lừa; mọi mẫu chạy trong môi trường phù hợp.
- [ ] Đóng gói mã, cấu hình, báo cáo và video với hướng dẫn tái hiện.

## Mốc nghiệm thu

Demo chạy ổn định dưới 5 phút; kết luận có file/dòng bằng chứng, quyết định đi qua luật cứng và không có secret thật.

## Nhật ký

- Đã làm: kịch bản và hướng dẫn quay video demo (dự án giống thật, dự án khó, người duyệt, cổng cài đặt, sandbox).
- 18/12: viết hướng dẫn demo vai người dùng mới và tập trọn một lượt trên bản clone mới (dự án mẫu 258 gói). Sửa lỗi đường dẫn cấu hình khi chạy `npm-agent` ngoài thư mục repo (`eda3070`); README thêm cách xử lý PATH.
- 20/12: quay video vai người dùng mới. Sửa 2 lỗi phát hiện khi quay: `guard` ghi bộ đệm vào dự án người dùng, tab "Cổng cài đặt" trống với lượt `scan`/`guard` (`bd026b4`); 432 test đạt. Dựng 2 bản: 6:15 có phụ đề, 4:42 có phụ đề và nhạc nền. Chi tiết: [BaoCaoTienDo_Tuan10.md](../bao-cao-tuan/BaoCaoTienDo_Tuan10.md).
- 20/12 (tối): quay ca gói độc, câu lừa (dự án khó: chặn 3/3 gói độc) và sandbox; dựng video nộp `DACN_Nhom12_Demo.mp4` (6:53); làm slide bảo vệ 24 slide và `docs/bao-cao-cuoi/ChuanBi_BaoVe.md`.
- 20/12 (khuya): sửa 2 vấn đề còn lại (`8078d65`): `npm-agent-report.md` ghi kèm BOM để PowerShell 5.1 đọc đúng chữ Việt; lệnh đọc quá 150 dòng của mô hình được trả 150 dòng đầu kèm gợi ý thay vì báo lỗi; 433 test đạt. Chạy lại `guard esbuild@0.24.0`: kết thúc sau 39 giây bằng R7_risk thay vì hết bước. Cập nhật báo cáo cuối (mục 4.7, hạn chế, hướng phát triển).
- Còn lại: nộp bản cuối theo hạn, tập trình bày, bảo vệ.
