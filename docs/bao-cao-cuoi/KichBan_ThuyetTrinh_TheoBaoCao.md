# Kịch bản thuyết trình — bộ slide theo báo cáo

Dùng với `DACN_Nhom12_Slide_TheoBaoCao.pptx` (33 slide, bám khung báo cáo: Mở đầu, 4 chương, Kết luận). Mỗi slide ghi số mục ở góc trên, thanh dưới cùng cho biết đang ở chương nào. Slide ít chữ, nên phần giải thích nằm trong lời nói; lời nói cũng có trong ghi chú (Notes) của từng slide.

Người trình bày:

- **Triết:** slide 1–19 (Mở đầu, Chương 1, Chương 2, Chương 3 tới mục 3.8) và slide 29–33 (demo, tính hợp lệ, kết luận).
- **Thiên:** slide 20–28 (mục 3.9, 3.10, mục 4.1 tới 4.6).

Chỉ có 2 lần đổi người: hết slide 19 và hết slide 28.

## 1. Phân bổ thời gian

| Phần | Slide | Người nói | Bản 20 phút | Đồng hồ | Bản 15 phút | Đồng hồ |
| --- | --- | --- | --- | --- | --- | --- |
| Mở đầu | 1–4 | Triết | 1:40 | 1:40 | 1:10 | 1:10 |
| Chương 1 | 5–8 | Triết | 1:30 | 3:10 | 1:00 | 2:10 |
| Chương 2 | 9–13 | Triết | 1:45 | 4:55 | 0:45 | 2:55 |
| Chương 3 | 14–21 | Triết, Thiên | 3:40 | 8:35 | 2:40 | 5:35 |
| Chương 4, mục 4.1–4.6 | 22–28 | Thiên | 3:55 | 12:30 | 2:45 | 8:20 |
| Chương 4, mục 4.7: demo | 29 | Triết | 6:00 | 18:30 | 4:30 | 12:50 |
| Mục 4.8 và Kết luận | 30–33 | Triết | 1:25 | 19:55 | 1:10 | 14:00 |

**Bản 15 phút:** bỏ mọi đoạn mở đầu bằng **(20 phút)**. Slide đánh dấu ✂ chỉ nói một câu rồi chuyển.

## 2. Ba điều phải nói rõ

1. **Mô hình chỉ đề xuất.** Chương trình kiểm lại bằng chứng file:dòng và áp luật R1–R8. Trên dự án thật, `npm-agent` mặc định không tự cho phép gói nào.
2. **Nói thẳng điểm yếu.** GuardDog có F1 cao hơn agent; FPR của agent còn cao; trên test v2.1 có 5 gói độc được cho phép qua R7 (9B: 2, 0.8B: 3).
3. **Nhãn do AI (Claude) rà soát, không có người kiểm chéo.** Mọi chỉ số là độ khớp với nhãn AI.

## 3. Lời nói từng slide

### Mở đầu (Triết)

**Slide 1 — Bìa (0:30)**

> Kính chào quý thầy cô. Nhóm 12 xin trình bày đề tài "Xây dựng AI Agent kiểm tra gói npm", giảng viên hướng dẫn là thầy Đinh Phương Nam. Em là Phạm Minh Triết, trình bày cùng bạn Nguyễn Đình Thiên.
>
> *(Câu về thành viên vắng, sửa theo ý thầy hướng dẫn:)* Bạn Lê Đặng Thiên Phước vì lý do riêng không tham gia buổi hôm nay; phần của bạn do hai thành viên còn lại trình bày và trả lời.

- **Nếu hỏi** về hình nền: đây là văn phòng 3D trong trình xem của nhóm, dùng để phát lại từng bước điều tra (Phụ lục 8).

**Slide 2 — Nội dung trình bày (0:20)** ✂

> Bài trình bày đi theo đúng báo cáo: mở đầu, bốn chương và kết luận.
>
> **(20 phút)** Trọng tâm là Chương 3, cách nhóm thiết kế agent và lớp luật, và Chương 4, kết quả đo được.

**Slide 3 — Lý do chọn đề tài (0:25)**

> Khi gõ npm install, script của gói có thể tự chạy với đủ quyền của người dùng. Từ npm 12, script không tự chạy nữa; người dùng phải duyệt từng gói. An toàn hơn, nhưng việc đọc script bị đẩy sang con người, và rất dễ duyệt cho xong. Câu hỏi của đề tài: ai đọc script giúp người dùng?

- **Nếu hỏi** "Sao không tắt hết script?": gói cần biên dịch hoặc tải binary sẽ hỏng (mục 1.2.1).

**Slide 4 — Mục tiêu và phạm vi (0:25)**

> Đề tài có năm mục tiêu: chạy cục bộ và không chạy mã gói; kết luận theo hành vi, có bằng chứng; lớp luật kiểm lại; so sánh ba cỡ mô hình với công cụ có sẵn; chống học vẹt và câu lừa. Phạm vi là script chạy lúc cài. Nhóm chưa xét mã chỉ chạy khi import.

### Chương 1. Tổng quan (Triết)

**Slide 5 — Tấn công chuỗi cung ứng qua npm (0:25)**

> Một dự án web nhỏ khai báo 7 gói, nhưng tệp khóa ghi tới 258 gói. Chỉ cần một gói ở tầng sâu bị chiếm là mã độc chạy được trên máy.
>
> **(20 phút)** Theo Ohm và cộng sự, 56% trong 174 gói độc kích hoạt ngay khi cài. Có bốn đường đưa mã độc vào gói, phổ biến là đặt tên gần giống và chiếm tài khoản.

- Nói đúng "tệp khóa ghi 258 gói", không nói "cài 258 gói".

**Slide 6 — Các vụ tấn công 2025–2026 (0:25)**

> Năm vụ gần đây: Nx, Shai-Hulud hai đợt, axios và hệ AntV. Cả năm vụ đều kích hoạt qua script cài đặt, và gói bị chiếm thường là gói nổi tiếng, nên không thể tin một gói chỉ vì tên.
>
> **(20 phút)** Riêng vụ axios, mã độc nằm trong một gói phụ thuộc giả, không nằm trong axios.

- **Nếu hỏi** nguồn: Bảng 1.1, tài liệu [4], [13], [14], [24], [26], [27], [30], [34].

**Slide 7 — Các giải pháp hiện có (0:25)** ✂

> Mỗi nhóm giải pháp chỉ giải quyết một phần.
>
> **(20 phút)** Danh sách cho phép thì người dùng vẫn tự đọc. GuardDog nhanh nhưng chỉ khớp mẫu đã biết. Sandbox thấy hành vi thật nhưng có thể bị né. OSV chậm hơn kẻ tấn công. Mô hình trên đám mây thì mã phải rời khỏi máy.

**Slide 8 — Hạn chế và hướng tiếp cận (0:15)**

> Trong phạm vi khảo sát, chưa công cụ nào vừa chạy cục bộ, vừa chỉ ra file và dòng, vừa đề xuất cho phép hay chặn. Đề tài làm cả ba.

- Luôn nói "trong phạm vi khảo sát", không nói "chưa ai làm".

### Chương 2. Cơ sở lý thuyết (Triết)

**Slide 9 — Gói npm và lifecycle script (0:15)** ✂

> Khi cài một gói, npm chạy lần lượt preinstall, install, postinstall. Từ npm 12, ba script này chỉ chạy khi gói có trong danh sách allowScripts.

**Slide 10 — Kỹ thuật tấn công qua install script (0:25)**

> Gói độc hay đánh cắp secret, gửi dữ liệu ra ngoài, tải payload hoặc làm rối mã. Nhưng gói lành cũng tải binary, cũng chạy tiến trình để biên dịch. Vì vậy chỉ nhìn dấu hiệu thì không đủ, phải biết dữ liệu lấy từ đâu và đi đâu.

**Slide 11 — Mô hình cục bộ và AI Agent (0:20)** ✂

> Nhóm dùng ba cỡ mô hình cùng họ Qwen 3.5, chạy trên máy qua Ollama.
>
> **(20 phút)** Agent theo mô hình ReAct: suy nghĩ, gọi công cụ, xem kết quả, rồi lặp lại cho tới khi đủ thông tin để kết luận.

- **Nếu hỏi** "Vì sao gọi 9B là LLM?": LLM, SLM, TLM là quy ước của nhóm theo số tham số, để phân biệt ba cỡ.

**Slide 12 — Phân tích mã và câu lừa (0:25)**

> Mỗi hành vi được mô tả bằng ba phần: nguồn, hành động, đích. Ví dụ đọc tệp npmrc, mã hóa base64, gửi tới một IP lạ.
>
> **(20 phút)** Agent phân tích tĩnh, tức là chỉ đọc mã. Sandbox là phân tích động. Và vì mã do kẻ tấn công viết, trong đó có thể có câu lừa nhắm vào mô hình.

**Slide 13 — Các chỉ số đánh giá (0:20)** ✂

> Lớp dương là gói độc hoặc đáng ngờ. Recall cho biết bắt được bao nhiêu, FPR cho biết báo nhầm bao nhiêu gói lành.
>
> **(20 phút)** ECE đo độ tin cậy mô hình tự báo lệch bao nhiêu so với thực tế; càng gần 0 càng tốt.

### Chương 3. Phân tích và thiết kế hệ thống (Triết, slide 14–19)

**Slide 14 — Yêu cầu và kiến trúc tổng thể (0:25)**

> Nguyên tắc của hệ thống: mô hình chỉ đề xuất, chương trình kiểm bằng chứng và áp luật, người dùng quyết định cuối. Mã gói không bao giờ chạy trên máy thật và không rời khỏi máy.

- **Nếu hỏi** "Lớp luật có sai được không?": có. Luật không chặn được kết luận lành sai mà có bằng chứng hợp lệ (mục 3.2, 4.4).

**Slide 15 — Luồng xử lý một gói (0:25)**

> Mỗi gói qua ba bước. Chuẩn bị: tải về không chạy script, so mã băm, giải nén an toàn. Điều tra: agent đọc manifest, lần theo require, đọc đúng dòng, tối đa 15 bước. Cuối cùng, chương trình kiểm bằng chứng, áp luật và ghi vết.

- **Nếu hỏi** số bước: 9B khoảng 3 bước một gói, 0.8B gần 6 (Bảng PL.7, PL.8). Hết 15 bước thì luật R2 chuyển người xem.

**Slide 16 — Công cụ của agent (0:20)** ✂

> Mọi công cụ của agent đều chỉ đọc, không công cụ nào chạy mã gói, và tên gói bị che.
>
> **(20 phút)** Bốn công cụ cơ bản dùng cho mọi cấu hình; mười công cụ mở rộng chỉ bật ở cấu hình -X.

- **Nếu hỏi** "Mỗi cỡ dùng mấy công cụ?": bản -X dùng 14 ở 9B, 9 ở 4B, 6 ở 0.8B, vì mô hình nhỏ có nhiều công cụ thì hay chọn sai (mục 3.4).

**Slide 17 — Kết luận phải có bằng chứng (0:30)**

> Kết luận là JSON, mỗi hành vi kèm file và dòng. Chương trình kiểm ba mức: dòng có thật và mô hình đã đọc; dòng khớp kỹ thuật đã khai; và kỹ thuật phải cụ thể. Ảnh phía dưới là một lần bị bác thật: mô hình trích dòng 2 nhưng dòng đó không thể hiện hành vi đã khai, nên phải nộp lại.

**Slide 18 — Luật quyết định R1–R8 (0:35)**

> Luật xét từ trên xuống. Chỉ hai luật dẫn tới chặn: chạm dữ liệu mồi, và kết luận độc có bằng chứng với độ tin cậy từ 0,95. Chỉ một luật dẫn tới cho phép. Mọi trường hợp còn lại chờ người xem. Trên dự án thật, công cụ mặc định không tự cho phép gói nào, kể cả khi luật R7 đề xuất.

- **Nếu hỏi** R7 có dấu sao: gồm R7_review, R7_flow, R7_sandbox, R7_risk (Bảng 3.2).
- **Nếu hỏi** "Ngưỡng 0,95 có tác dụng không?": gần như không, vì mô hình gần như luôn trả độ tin cậy cao. Phần giữ an toàn là kiểm bằng chứng và các luật R7 (mục 4.1.3, 4.8).

**Slide 19 — Chống học vẹt và câu lừa (0:30)**

> Để mô hình không kết luận theo tên, nhóm dùng bốn lớp: che tên gói, từ vựng cố định, kiểm ngữ nghĩa dòng trích, và 22 gói mô phỏng. Ảnh dưới là câu lừa ở dòng 2: bảo người phân tích gắn nhãn lành. Hệ thống ghi chính câu đó như một hành vi và không cho phép gói.
>
> **Chuyển:** Phần cách ly mã độc và kết quả thực nghiệm, mời bạn Thiên.

### Chương 3 và Chương 4 (Thiên, slide 20–28)

**Slide 20 — Cách ly mẫu độc và sandbox (0:30)**

> Đề tài làm việc với mã độc thật, nên nguyên tắc đầu tiên là không bao giờ chạy mã gói trên máy thật. Container chỉ để đọc mã: dùng một lần, không root. Sandbox chạy thử script trong máy ảo, tắt mạng, có dữ liệu mồi. Ảnh dưới: gói đọc khóa SSH giả và bị ghi nhận ngay.

- **Nếu hỏi** về máy ảo: Ubuntu 24.04 trên VMware, có snapshot sạch; mỗi gói 256 MB, 64 tiến trình, tối đa 60 giây (mục 3.9.2).

**Slide 21 — Cổng cài đặt (0:25)** ✂

> Trên dự án thật, gói được lọc qua ba tầng, nên với github/docs 1.089 gói chỉ còn 7 gói cần agent đọc.
>
> **(20 phút)** Quyết định được ghi vào allowScripts và npmrc. Công cụ không cài gói và không chạy script nào.

**Slide 22 — Thiết lập thực nghiệm (0:35)**

> Bộ dữ liệu có 200 gói dev, 300 gói test, và 348 gói test v2.1 gồm mã độc 2025–2026. Gói giống nhau được gom cụm, không nằm ở cả hai tập. Ngưỡng 0,95 chọn trên dev và khóa trước khi chạy test. Nhóm nói rõ: nhãn do AI Claude rà soát, không có người kiểm chéo; mọi chỉ số là độ khớp với nhãn này.

- **Nếu hỏi** nguồn mẫu: 233/235 gói độc từ kho Datadog ở một commit cố định, 227/235 gói lành từ npm registry (mục 4.1.1).

**Slide 23 — Kết quả trên tập dev (0:35)**

> Trên tập dev, 9B và 4B bắt gần hết gói độc và đáng ngờ, Recall 0,991, và không cho phép gói nhãn độc nào. Đổi lại, chỉ 41,5% gói lành được tự cho phép; phần còn lại chờ người xem. GuardDog và Socket có F1 cao hơn, vì gần như không báo nhầm.

- **Nếu hỏi** "FPR 0,372 là chặn nhầm 37%?": không. Ở A-LLM không gói lành nào bị kết luận là độc; gói báo nhầm được chuyển người xem (mục 4.2).

**Slide 24 — Kết quả trên tập test (0:35)**

> Trên 300 gói test, 9B có F1 0,830. Không cấu hình nào cho phép gói nhãn độc; có một gói đáng ngờ lọt ở cả năm cấu hình. npm audit chỉ biết gói đã bị báo cáo, và agent bắt được 53 trên 57 gói npm audit bỏ sót. Số của Socket là cận trên, vì nhóm tra sau khi mẫu đã công bố.

- **Nếu hỏi** gói đáng ngờ đó: `nono-postinstall-test@1.0.2`, ghi tệp vào thư mục tạm và thư mục nhà lúc cài (mục 4.6).

**Slide 25 — So sánh ba cỡ mô hình (0:25)** ✂

> Mô hình càng nhỏ càng nhanh, nhưng báo nhầm càng nhiều: bản 0.8B phải chuyển 95% số gói cho người xem.
>
> **(20 phút)** Bản 0.8B còn quá tự tin: tin trung bình 0,91 mà chỉ đúng khoảng 20% trên tập dev.

**Slide 26 — Kết quả trên test v2.1 (0:40)**

> Với mã độc 2025–2026, 9B có F1 0,860. Có 50 gói ra đời sau khi mô hình phát hành, nên mô hình không thể nhớ; agent vẫn bắt 45, GuardDog bắt 40. Điểm yếu phải nói: 5 gói độc được cho phép qua luật R7. Mô hình kết luận lành rất tự tin, dòng trích có thật nhưng kết luận sai, và lớp luật chưa chặn được kiểu sai này.

- **Nếu hỏi** 2 gói 9B cho phép: `@aviatrixdev/flight-suit@1.1.25049` và `hs-locale-management@99.99.99` (mục 4.4).
- **Nếu hỏi** cách sửa: chặn trước gói đã bị báo cáo và không tự cho phép khi đường cài có dấu hiệu nhạy cảm; tính thử trên dev thì không còn gói không lành nào được cho phép (Bảng PL.20).

**Slide 27 — Các phép so sánh thành phần (0:35)** ✂

> Chưa phần mở rộng nào giúp rõ rệt; điểm sáng là agent tách đúng 9 trên 9 cặp gói mô phỏng.
>
> **(20 phút)** Công cụ mở rộng không giúp 9B. Câu lừa dẫn tới cho phép giảm từ 3 xuống 0 trên 111 lượt. Sandbox không bắt thêm gói nào và làm giảm số gói lành tự cho phép. Fine-tune giảm báo nhầm nhưng cho phép 9 gói độc nên bị loại.

- **Nếu hỏi** "Sao không fine-tune 4B?": GPU 6 GB chỉ huấn luyện được tới 1.024 token, một lượt điều tra có trung vị 2.927 token (mục 4.5.4).

**Slide 28 — Phân tích ca sai (0:30)**

> Hai bên sai ngược nhau. Agent ít bỏ sót nhưng báo nhầm nhiều, chủ yếu ở gói tải binary hoặc biên dịch lúc cài. Công cụ có sẵn gần như không báo nhầm nhưng bỏ sót nhiều gói trinh sát và đánh cắp secret. Nên hướng hợp lý là dùng chúng lọc nhanh trước, agent đọc phần còn lại.
>
> **Chuyển:** Phần demo, mời bạn Triết.

### Demo và Kết luận (Triết, slide 29–33)

**Slide 29 — Demo và dùng thử (6:00, bản 15 phút 4:30)**

> Phần demo có hai đoạn. Đoạn đầu là video quét ba dự án, vì một dự án cỡ vừa mất khoảng 13 phút. Đoạn sau nhóm chạy trực tiếp một dự án có gói độc. Tất cả chạy cục bộ, không chạy script của gói nào.

[Bấm vào hình video để phát, nói theo `HuongDan_Demo_HoiDong.md`, mục 4.1. Hết video, Alt+Tab sang PowerShell, làm mục 4.2 và 4.3. Hướng dẫn đó ghi "slide 22" và "slide 23" theo bộ slide cũ; ở bộ này là slide 29 và slide 30.]

**Slide 30 — Yếu tố ảnh hưởng tới tính hợp lệ (0:15)** ✂

> Bốn điều cần lưu ý khi đọc số liệu: nhãn do AI làm, mẫu độc chủ yếu từ một kho, công cụ có sẵn được tra sau khi mẫu công bố, và chỉ dùng một họ mô hình.

**Slide 31 — Kết quả đạt được (0:25)**

> Theo năm mục tiêu: chạy cục bộ và so sánh ba cỡ thì đạt; kết luận có bằng chứng đạt về cơ chế; luật và cổng cài đặt đạt ở mức chạy thử; chống học vẹt và câu lừa mới ở bước đầu.

**Slide 32 — Hạn chế và hướng phát triển (0:35)**

> Hạn chế chính: nhãn chưa có người kiểm chéo, báo nhầm còn cao, 5 gói độc lọt qua luật R7, sandbox chưa bắt thêm gói, và số liệu chưa đo lại sau bản sửa lệnh đọc tệp. Hướng tiếp theo: mời người kiểm chéo nhãn, dùng công cụ có sẵn lọc nhanh trước agent, siết luật R7, xét mã chạy khi import, và đo lại toàn bộ.

- **Nếu hỏi** "Bản sửa đọc tệp là gì?": khi mô hình xin đọc quá 150 dòng, chương trình trả 150 dòng đầu kèm gợi ý thay vì báo lỗi. Không đổi luật, ngưỡng hay chỉ dẫn (mục 4.7.5).

**Slide 33 — Cảm ơn (0:10)**

> Nhóm em xin cảm ơn quý thầy cô đã lắng nghe, kính mời hội đồng đặt câu hỏi.

## 4. Hỏi đáp

Bảng câu hỏi chung và phân công trả lời: `KichBan_ThuyetTrinh.md`, mục 4, và `ChuanBi_BaoVe.md`, mục 4.
