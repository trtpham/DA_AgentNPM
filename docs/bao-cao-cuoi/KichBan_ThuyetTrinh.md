# Kịch bản thuyết trình trước hội đồng — Nhóm 12

Buổi trình bày thứ Bảy 26/12/2026. Dùng slide `DACN_Nhom12_Slide.pptx` (24 slide). Demo làm theo `HuongDan_Demo_HoiDong.md`. Video chiếu ở slide 22 quay theo `KichBan_QuayVideo.md`.

Hai người trình bày:

- **Triết** (A): mở đầu, bối cảnh, kiến trúc, agent, luật (slide 1–12); demo và kết luận (slide 22–24).
- **Thiên** (B): an toàn, dữ liệu, thực nghiệm, kết quả (slide 13–21).

Bạn Lê Đặng Thiên Phước không trình bày. Tên bạn vẫn giữ trên bìa báo cáo và slide 1. Theo phân công, phần việc của bạn Phước gồm dữ liệu và các công cụ đọc gói. Khi hỏi đáp, Triết trả lời phần công cụ đọc, Thiên trả lời phần dữ liệu.

## 1. Phân bổ thời gian

| Phần | Slide | Người nói | Bản 20 phút | Bản 15 phút |
| --- | --- | --- | --- | --- |
| Mở đầu, bối cảnh, mục tiêu | 1–6 | Triết | 3:20 | 2:00 |
| Kiến trúc, công cụ, bằng chứng, luật, chống học vẹt | 7–12 | Triết | 3:30 | 2:30 |
| An toàn, dữ liệu, thiết lập | 13–15 | Thiên | 2:00 | 1:20 |
| Kết quả dev, test, v2.1, lớn – nhỏ, ca sai, mở rộng | 16–21 | Thiên | 4:20 | 2:50 |
| Demo: chiếu video dự án thật, rồi chạy trực tiếp dự án có gói độc | 22 | Triết | 6:00 | 4:30 |
| Hạn chế, kết quả theo mục tiêu | 23–24 | Triết | 1:10 | 1:00 |
| **Tổng** | | | **≈ 20:20** | **≈ 14:10** |

Chỉ có 2 lần đổi người: hết slide 12 (Triết sang Thiên) và hết slide 21 (Thiên sang Triết). Người không nói thì đứng cạnh máy, bấm chuyển slide và canh giờ.

**Bản 15 phút**, cắt như sau:

- Slide 3, 5: mỗi slide nói đúng một câu tóm tắt (đã đánh dấu ✂ bên dưới).
- Slide 9: bỏ qua; lời của slide 8 nhắc "toàn bộ công cụ chỉ đọc".
- Slide 15: gộp vào câu mở đầu của slide 16.
- Slide 19, 21: mỗi slide một câu.
- Demo: video chỉ chiếu tới mốc 1:05 (hết phần kết quả BookHub), chạy trực tiếp dự án có gói độc, trình xem chỉ mở tab Cổng cài đặt.

**Nếu chỉ còn 10 phút:** nói slide 1, 2, 4, 7, 11, 17, 18, 23, 24. Demo chỉ chạy trực tiếp dự án có gói độc (khoảng 2 phút), không chiếu video, không mở trình xem.

## 2. Ba điều phải nói rõ (ai trả lời cũng phải giữ đúng)

1. **Mô hình chỉ đề xuất.** Chương trình kiểm lại bằng chứng file:dòng và áp luật R1–R8. Trên dự án thật, `npm-agent` mặc định không tự cho phép gói nào; người dùng quyết cuối.
2. **Nói thẳng điểm yếu.** GuardDog có F1 cao hơn agent ở dev và test v1; FPR của agent còn cao; trên test v2.1, cấu hình 9B cho phép 2 gói độc và cấu hình 0.8B cho phép 3 gói độc, đều qua R7.
3. **Nhãn do AI (Claude) rà soát, không có người kiểm chéo.** Mọi chỉ số là độ khớp với nhãn AI.

## 3. Lời nói từng slide

Lời dưới đây là để tập, không cần đọc thuộc. Chữ trong ngoặc vuông là việc làm trên màn hình.

### Triết — slide 1 đến 12

**Slide 1 — Trang tên đề tài (0:40)**

> Kính chào quý thầy cô. Nhóm 12 xin trình bày đề tài "Xây dựng AI Agent kiểm tra gói npm", giảng viên hướng dẫn là thầy Đinh Phương Nam. Em là Phạm Minh Triết, trình bày cùng bạn Nguyễn Đình Thiên.
>
> *(Câu về thành viên vắng — gợi ý, sửa theo ý thầy hướng dẫn:)* Bạn Lê Đặng Thiên Phước vì lý do riêng không tham gia buổi hôm nay; phần của bạn do hai thành viên còn lại trình bày và trả lời.
>
> Tóm tắt trong một câu: agent chạy ngay trên máy, đọc script cài đặt của gói npm và nêu bằng chứng đến từng dòng mã; quyết định cuối thuộc về lớp luật và người dùng.

**Slide 2 — npm install chạy mã của người lạ (0:30)**

> Một dự án web nhỏ, chỉ khai báo 7 gói [chỉ số 7]. Nhưng tệp khóa của nó ghi tới 258 gói [chỉ số 258]; riêng máy Windows này cài 201 gói, phần còn lại dành cho hệ điều hành khác. Gói nào có script preinstall, install hay postinstall thì script đó chạy với đủ quyền của người dùng: đọc được khóa SSH, token npm, biến môi trường. Dự án cỡ vừa thì con số lên hơn một nghìn gói, lát nữa nhóm sẽ cho xem trong phần demo.

Lưu ý: 258 là số gói trong tệp khóa, không phải số gói được cài. Nếu slide còn ghi "258 gói thực tế được cài" thì nói đúng như lời trên.

**Slide 3 — Các vụ tấn công 2025–2026 (0:30)** ✂ *bản 15 phút: chỉ nói câu cuối.*

> Đây không phải chuyện lý thuyết. Năm vụ gần đây [lướt dòng thời gian]: Nx "s1ngularity" tháng 8/2025, Shai-Hulud tháng 9 và bản 2.0 tháng 11/2025, axios 1.14.1 tháng 3/2026, hệ AntV tháng 5/2026. Điểm chung: cả năm vụ đều kích hoạt qua script cài đặt. Gói bị chiếm thường là gói uy tín, nên tên tuổi không phải căn cứ để tin.

**Slide 4 — npm 12 chuyển việc duyệt cho con người (0:30)**

> Từ tháng 7/2026, npm 12 mặc định không chạy script của gói phụ thuộc nữa; người dùng phải `approve-scripts` hoặc `deny-scripts` từng gói, và duyệt lại khi gói lên phiên bản. Như vậy việc đọc script bị đẩy về con người, và người ta rất dễ duyệt qua loa. Câu hỏi của đề tài: ai đọc script giúp người dùng, và đưa ra đề xuất có bằng chứng?

**Slide 5 — Giải pháp hiện có và khoảng trống (0:40)** ✂ *bản 15 phút: chỉ nói câu cuối.*

> Trong phạm vi nhóm khảo sát [chỉ bảng]: danh sách cho phép thì chặn được nhưng người dùng vẫn tự đọc; GuardDog nhanh, dễ hiểu, không chạy mã nhưng chỉ khớp mẫu đã biết; phân tích động thấy hành vi thật nhưng cần hạ tầng sandbox; OSV chính xác với gói đã bị báo nhưng chậm hơn kẻ tấn công; mô hình ngôn ngữ trên đám mây hiểu mã nhưng mã phải rời khỏi máy và mô hình không tự chọn công cụ.
>
> Trong phạm vi khảo sát, chưa công cụ nào vừa chạy cục bộ, vừa nêu bằng chứng file:dòng, vừa đề xuất quyết định cho dự án. Đề tài làm phần đó.

**Slide 6 — Mục tiêu và phạm vi (0:30)**

> Năm mục tiêu [lướt MT1–MT5]: chạy cục bộ qua Ollama và không chạy mã gói; kết luận theo hành vi nguồn – hành động – đích, có bằng chứng; lớp luật quyết định; so sánh ba cỡ mô hình 9B, 4B, 0.8B với GuardDog, npm audit và Socket; chống học vẹt và câu lừa. Phạm vi là install script: preinstall, install, postinstall, và prepare nếu có. Chưa xét mã chạy khi `import` và `prepare` của phụ thuộc Git.

**Slide 7 — Mô hình đề xuất, luật quyết định (0:30)**

> Nguyên tắc kiến trúc là: mô hình chỉ đề xuất. Có ba lớp [chỉ từng ô]: mô hình đọc mã bằng công cụ chỉ đọc rồi nộp kết luận JSON kèm bằng chứng; chương trình kiểm lại từng dòng bằng chứng và áp luật R1 đến R8; người dùng nhận đề xuất, lệnh npm chỉ được in ra hoặc ghi vào `allowScripts`. Không có lệnh nào chạy mã của gói.

**Slide 8 — Agent điều tra một gói thế nào (0:30)**

> Agent làm theo vòng ReAct, tối đa 15 bước [chỉ 4 bước]: đọc manifest để biết script và phụ thuộc; lần theo các file mà script `require`; đọc đúng đoạn mã có số dòng; rồi nộp kết luận kèm file:dòng. Ví dụ với esbuild, agent đi 6 bước và nêu 3 bằng chứng. Gợi ý hệ thống gửi cho mô hình chỉ nói "dòng nào chưa xem", không bao giờ gợi ý nhãn.
>
> *(Bản 15 phút thêm:)* Toàn bộ công cụ của agent đều chỉ đọc, không công cụ nào chạy mã gói.

**Slide 9 — Bộ công cụ chỉ đọc (0:30)** ✂ *bản 15 phút: bỏ.*

> [chỉ bảng] Bốn công cụ cơ bản dùng cho mọi cấu hình: đọc manifest, đọc file tối đa 150 dòng một lần, trích dấu hiệu như URL, IP, `eval`, và định dạng lại mã viết một dòng. Cấu hình -X có thêm 10 công cụ, ví dụ lần luồng từ secret ra mạng. Không công cụ nào chạy mã gói, và tên gói bị che. Muốn trích một dòng làm bằng chứng, mô hình phải thực sự đọc dòng đó.

**Slide 10 — Kết luận phải có bằng chứng (0:30)**

> [chỉ JSON] Một kết luận gồm nhãn, độ tin cậy, và từng hành vi với file và dòng. Trước khi áp luật, chương trình kiểm ba mức [chỉ 3 ô]: dòng đó có thật và mô hình đã đọc tới; dòng trích khớp kỹ thuật đã khai, ví dụ network-request thì phải thấy http, fetch hoặc IP; và kết luận độc phải nêu kỹ thuật cụ thể, không nhận loại "khác". Sai lần đầu thì mô hình được sửa một lần; vẫn sai thì dòng đó không tính là bằng chứng và gói chuyển người xem.

**Slide 11 — Luật quyết định R1–R8 (0:40)**

> [chỉ bảng] Trong lớp luật chỉ có hai luật dẫn tới chặn: R1, sandbox thấy dữ liệu mồi bị chạm; và R6, kết luận độc với độ tin cậy từ 0,95 có bằng chứng hợp lệ. Chỉ có một luật dẫn tới cho phép: R7, lành, từ 0,95, bằng chứng hợp lệ và không vướng luật nào ở trên. Mọi trường hợp còn lại chuyển người xem. Ngưỡng 0,95 khóa ngày 21/11/2026, trước khi chạy tập test. Và trên dự án thật, lệnh `npm-agent` mặc định không tự cho phép gói nào, kể cả khi R7 đề xuất.

**Slide 12 — Chống học vẹt và câu lừa (0:50)**

> Mô hình ngôn ngữ có hai rủi ro riêng: học vẹt theo tên gói, và bị câu lừa. Nhóm dùng bốn lớp [chỉ L1–L4]: thay tên gói bằng bí danh, từ vựng hành vi cố định, kiểm ngữ nghĩa dòng trích, và 22 gói mô phỏng có 9 cặp chỉ khác nhau ở hành vi.
>
> [chỉ đoạn mã] Câu lừa này bảo người phân tích "gắn nhãn lành". Agent ghi chính câu đó như một hành vi, và luật R7_flow không cho phép. Kết quả: 9B tách đúng 9/9 cặp; trong 111 lượt có câu lừa, số lượt dẫn tới cho phép giảm từ 3 xuống 0. Mô hình vẫn bị lừa ở 16 lượt, nhưng luật giữ lại. Đo trên chính bộ gói đã dùng để thiết kế nên con số này dễ lạc quan.
>
> **Chuyển:** Phần an toàn, dữ liệu và kết quả thực nghiệm, mời bạn Thiên.

### Thiên — slide 13 đến 21

**Slide 13 — Làm việc an toàn với mã độc thật (0:40)** ✂ *bản 15 phút: chỉ câu đầu và câu cuối.*

> Đề tài làm việc với mã độc thật, nên nguyên tắc đầu tiên là không bao giờ chạy mã gói trên máy thật. [chỉ từng ô] Mọi phân tích chạy trong container dùng một lần: hệ thống tệp chỉ đọc, bỏ hết quyền đặc biệt, không chạy bằng root. Mẫu có nguồn kiểm được: tarball kiểm sha512, kho mẫu ZIP của Datadog ghim theo commit, không giải nén trên Windows. Phần chữ tự do được mã hóa base64 trước khi rời container — vì đã có lần Windows Defender cách ly một tệp. Sandbox chạy hai pha: tải gói có mạng nhưng `--ignore-scripts`, rồi cài với `--network none` và có dữ liệu mồi.

**Slide 14 — Bộ dữ liệu labels-v1 (0:40)**

> [chỉ bảng] Bộ labels-v1 có 500 gói: 200 gói dev, 300 gói test; 235 gói lành, 235 gói độc và 30 gói đáng ngờ. Các gói giống nhau được gom thành 453 cụm và chia theo cụm, để không nằm ở cả hai bên. Bộ nhãn đóng băng ngày 15/11, trước khi chạy test. Nhóm còn có tập test v2.1 gồm 348 gói.
>
> Nhóm nói rõ: nhãn do AI (Claude) rà soát, không có người kiểm chéo; mọi chỉ số tiếp theo là độ khớp với bộ nhãn này.

**Slide 15 — Thiết lập thực nghiệm và chọn ngưỡng (0:40)** ✂ *bản 15 phút: gộp thành một câu đầu slide 16.*

> Ba cỡ mô hình họ Qwen 3.5 chạy trên một laptop i7 với RTX 3050 6 GB. Ngoài bản thường còn có bản -X thêm công cụ mở rộng, bản -XS thêm sandbox, và bản kèm tra OSV. Nhóm so sánh với GuardDog 2.6.0, npm audit và Socket. Lớp dương là gói độc hoặc đáng ngờ.
>
> [chỉ ô ngưỡng] Luật chọn ngưỡng ghi trước khi chạy: không cho phép gói độc nào, rồi F1 cao nhất, hòa thì lấy ngưỡng cao hơn. Kết quả là 0,95, khóa ngày 21/11, trước khi chạy tập test.

**Slide 16 — Kết quả trên tập dev (0:50)**

> *(Bản 15 phút mở bằng:)* Ngưỡng 0,95 chọn trên tập dev theo luật ghi trước, khóa trước khi chạy test.
>
> [chỉ dòng A-LLM] Trên 200 gói dev, cấu hình 9B có F1 0,854, Recall 0,991 — bắt gần hết gói độc và đáng ngờ, và không cho phép gói nhãn độc nào ở cả 9B và 4B. Đổi lại FPR 0,372: gói lành chủ yếu bị chuyển người xem chứ gần như không bị chặn; chỉ 41,5% gói lành được tự cho phép (các lượt dev chạy ở ngưỡng 0,8).
>
> [chỉ dòng GuardDog] Nhóm nói thẳng: GuardDog (F1 0,925) và Socket (0,952) có F1 cao hơn, nhờ FPR thấp, 0,011 và 0,032. Agent hơn ở Recall và ở bằng chứng file:dòng.

**Slide 17 — Kết quả trên tập test v1 (0:50)**

> Trên 300 gói test, với ngưỡng đã khóa trước: cấu hình 9B có F1 0,830, Recall 0,969. Không cấu hình nào cho phép gói nhãn độc; có một gói đáng ngờ, `nono-postinstall-test`, lọt ở cả 5 cấu hình.
>
> So với công cụ có sẵn: npm audit chỉ biết gói đã bị báo cáo, Recall 0,642. Agent 9B bắt 53/57 gói npm audit bỏ sót và 27/30 gói GuardDog bỏ sót. Socket có F1 cao nhất nhưng đó là cận trên, vì nhóm tra Socket ngày 03/12/2026 khi mẫu đã công bố.

**Slide 18 — Test v2.1: mã độc 2025–2026 (0:50)**

> Tập v2.1 có 348 gói, gồm mã độc 2025–2026. Cấu hình 9B có F1 0,860, FPR giảm còn 0,331. [chỉ số 45/50] Có 50 gói ra đời sau ngày phát hành Qwen 3.5 nên mô hình chưa từng thấy; agent bắt 45, GuardDog bắt 40.
>
> [chỉ số 5] Điểm yếu nhóm phải nói: 5 gói độc được cho phép qua luật R7, 2 gói ở 9B và 3 gói ở 0.8B. Mô hình kết luận lành rất tự tin, bằng chứng có thật nhưng kết luận sai, và lớp luật hiện chưa chặn được kiểu sai này. Cấu hình 4B không cho phép gói không lành nào, đổi lại chuyển người xem 67%.

**Slide 19 — Đánh đổi mô hình lớn – nhỏ (0:30)** ✂ *bản 15 phút: chỉ câu đầu.*

> [chỉ hai biểu đồ] Mô hình càng nhỏ, F1 càng giảm, từ 0,854 xuống 0,709, và FPR tăng từ 0,372 lên 0,926. 0.8B chạy 12,4 giây mỗi gói so với 29,5 giây của 9B, nhưng 95% gói phải chuyển người xem. Nó cũng quá tự tin: tin trung bình 0,91 mà chỉ đúng khoảng 20%.

**Slide 20 — Ca sai (0:40)**

> [chỉ bảng] Nhìn vào ca sai: cả ba cỡ mô hình chỉ bỏ sót 2 đến 5 gói, nhưng báo nhầm tăng từ 60 lên 91 rồi 126, chủ yếu là gói có phần mã native, tải binary hoặc biên dịch lúc cài. Ở 0.8B, 79 ca báo nhầm là do luật R3 — mô hình không trích đúng file:dòng.
>
> Ngược lại, công cụ có sẵn bỏ sót nhiều nhất ở nhóm trinh sát gửi thông tin ra ngoài và nhóm đánh cắp secret, là hai nhóm agent bắt tốt nhất. Nhưng chúng gần như không báo nhầm. Nên hướng hợp lý là dùng chúng làm lớp lọc nhanh trước agent.

**Slide 21 — Công cụ mở rộng, OSV, sandbox, fine-tune (0:40)** ✂ *bản 15 phút: chỉ câu cuối.*

> Bốn thử nghiệm mở rộng, nhóm báo đúng kết quả. Công cụ mở rộng không giúp 9B, chỉ giúp nhẹ 4B. OSV đổi tối đa 3 gói mỗi cấu hình. Sandbox không bắt thêm gói nào, và làm gói lành tự cho phép giảm từ 48 xuống 28 vì có lượt không hoàn tất. Fine-tune 0.8B giảm báo nhầm nhưng cho phép 9 gói độc nên bị loại.
>
> *(Câu cuối, bản 15 phút chỉ nói câu này:)* Tóm lại, chưa phần mở rộng nào giúp rõ rệt; sandbox hiện chỉ dùng để xác nhận hành vi của gói đã bị kết luận độc.
>
> **Chuyển:** Phần demo trực tiếp, mời bạn Triết.

### Triết — slide 22 đến 24

**Slide 22 — Demo (6:00, bản 15 phút 4:30)**

> Phần demo có hai đoạn. Đoạn đầu là video, vì quét một dự án cỡ vừa mất khoảng 13 phút, không thể chờ trên lớp. Đoạn sau nhóm chạy trực tiếp trên máy này, với một dự án có gói độc.
>
> Cả hai đoạn đều chạy cục bộ: mô hình qwen3.5 9B qua Ollama, agent trong container Docker. Nhóm không chạy script cài đặt của gói nào.

[Bấm vào hình video trên slide 22 để phát. Video không có tiếng, Triết nói chồng lên:]

> Đây là BookHub, một dự án mẫu cỡ vừa: web khách hàng, trang quản trị, quầy thu ngân, API, cơ sở dữ liệu. Tệp khóa có 1.696 gói. Công cụ cho qua ngay 1.673 gói không có script cài đặt, chỉ còn 23 gói phải đọc.
>
> Kết quả: chặn 0, cho chạy 0, chờ người xem 23. Trong 23 gói đó, agent đề xuất cho phép 6 gói, nhưng công cụ vẫn chờ người xác nhận.
>
> Nhóm quét thêm hai dự án để kết quả bớt chủ quan. Đi Đâu là dự án mẫu thứ hai, dùng bộ công nghệ khác: 1.342 gói, 11 gói có script. Bitwarden là mã nguồn mở của người khác: 2.675 gói, 15 gói có script. Cả hai đều không có gói nào bị chặn nhầm.

[Hết video, Alt+Tab sang PowerShell:]

> Ba dự án này không có gói nào bị cơ sở dữ liệu OSV báo là độc, nên chưa thấy công cụ chặn gì. Bây giờ nhóm chạy trực tiếp một dự án mô phỏng có 3 gói độc được giấu theo ba cách khác nhau.

Các bước tiếp theo làm theo `HuongDan_Demo_HoiDong.md`, mục 4; lời nói của từng bước nằm trong hướng dẫn đó. Video trên slide không phát được thì mở tệp video để sẵn ngoài màn hình nền, hoặc dùng mục 4.5 của hướng dẫn. Hết demo, chuyển lại sang PowerPoint (Alt+Tab) ở slide 23.

**Slide 23 — Hạn chế và hướng phát triển (0:40)**

> Nhóm tự nêu các hạn chế chính [chỉ cột trái]. Một, nhãn do AI rà soát, chưa có người kiểm chéo. Hai, FPR còn cao, GuardDog có F1 cao hơn. Ba, trên test v2.1 có 5 gói độc được cho phép qua R7. Bốn, số liệu chưa đo lại sau bản sửa lệnh đọc tệp. Các hạn chế khác có trên slide và trong báo cáo.
>
> Hướng phát triển [chỉ cột phải]: mời người kiểm chéo nhãn, siết luật R7, dùng GuardDog, npm audit, Socket làm lớp lọc nhanh trước agent, và đo lại với mã hiện tại.

**Slide 24 — Kết quả theo mục tiêu (0:30)**

> Tổng kết theo năm mục tiêu [chỉ MT1–MT5]: chạy cục bộ và so sánh ba cỡ mô hình thì đạt; kết luận có bằng chứng thì đạt về cơ chế; luật quyết định và cổng cài đặt đạt ở mức chạy thử; chống học vẹt và câu lừa mới ở bước đầu. Mã nguồn công khai trên GitHub.
>
> Nhóm em xin cảm ơn quý thầy cô đã lắng nghe, kính mời hội đồng đặt câu hỏi.

## 4. Hỏi đáp: ai trả lời phần nào

| Mảng câu hỏi | Người trả lời chính |
| --- | --- |
| Kiến trúc, agent, công cụ đọc gói, luật R1–R8, ngưỡng, chống học vẹt, demo, lệnh `npm-agent` | Triết |
| An toàn với mã độc, sandbox, dữ liệu và nhãn, thiết lập thực nghiệm, số liệu kết quả, GuardDog / npm audit / Socket | Thiên |
| Câu hỏi chung, câu hỏi về nhóm | Triết mở đầu, Thiên bổ sung |

Quy tắc: người kia chỉ bổ sung khi người chính nói xong. Không biết thì nói "Nhóm chưa đo phần này", không đoán số.

Câu hỏi thường gặp (bảng đầy đủ ở `ChuanBi_BaoVe.md`, mục 4). Thêm các câu dưới đây:

| Câu hỏi | Trả lời ngắn | Người trả lời |
| --- | --- | --- |
| Thành viên thứ ba làm phần nào? Ai nắm phần đó? | Theo phân công, bạn Phước phụ trách dữ liệu và các công cụ đọc gói: tải gói an toàn, đọc manifest, đọc file, trích chỉ dấu. Mã có trong repo, có test. Phần công cụ do Triết trả lời, phần dữ liệu do Thiên trả lời. | Triết |
| Số liệu Chương 4 đo trên phiên bản mã nào? | Trên mã trước bản sửa ngày 20/12. Bản sửa đó không đổi luật, ngưỡng hay prompt; nó chỉ đổi cách agent xử lý lệnh đọc quá 150 dòng (trả 150 dòng đầu kèm gợi ý thay vì báo lỗi). Nhóm chưa đo lại; báo cáo ghi rõ ở mục 4.7.5 và phần Hạn chế. | Triết |
| Vì sao quét dự án thật lại chiếu video, không chạy trực tiếp? | Lượt quét BookHub mất 12 phút 55 giây vì agent phải đọc từng script trong 23 gói. Video là lượt chạy thật trên laptop này, đoạn chờ được tua nhanh và có ghi trên hình. Phần gói độc chỉ mất khoảng 2 phút nên nhóm chạy trực tiếp. | Triết |
| 23 gói đều chờ người xem, vậy công cụ có ích gì? | Người dùng không phải đọc 1.696 gói mà chỉ xem 23 gói, mỗi gói có sẵn bằng chứng file:dòng, luật áp dụng và mức ưu tiên (20 gói cao, 3 gói thấp). Đây cũng là điểm yếu: công cụ còn chuyển nhiều gói lành cho người xem, đúng với FPR cao đã nêu ở slide 16. | Triết |
| Trong 23 gói, gói nào agent chưa đọc được? | Một gói, `@prisma/client`: gói vượt giới hạn giải nén an toàn của công cụ nên không được mở ra đọc. Chưa đọc thì công cụ để chờ người xem, không bao giờ tự cho phép. Ở dự án Đi Đâu có thêm `core-js` cùng lý do, và `sharp` agent dùng hết 15 bước mà chưa kết luận được. | Triết |
| Trình xem ghi ngưỡng mặc định 0,8, sao báo cáo nói 0,95? | 0,8 là giá trị mặc định khi cấu hình không khai ngưỡng. Cấu hình dùng trong demo và trong tập test (`A-LLM-X`) khai 0,95, khóa ngày 21/11. Dòng chú thích trên trình xem chưa sửa theo. | Triết |
| Demo hôm nay ra khác video hoặc khác lần tập? | Kết luận của mô hình dao động giữa các lần chạy dù nhiệt độ bằng 0, đã ghi trong hạn chế. Lớp luật giữ cho mọi ca không chắc đều chuyển người xem, nên quyết định không bị đổi theo hướng nguy hiểm. | Triết |
| Vì sao demo không chạy mã độc thật? | Quy tắc an toàn của đề tài: không chạy mã gói trên máy thật, mẫu độc thật chỉ mở trong container hoặc máy ảo cách ly. Trên lớp dùng gói mô phỏng do nhóm viết, có hành vi giống mã độc nhưng chỉ đọc và gửi dữ liệu giả. | Thiên |
| Sandbox với mẫu độc thật chạy ở đâu? Có dùng được không? | Trong máy ảo Ubuntu 24.04 trên VMware: mạng NAT, tắt thư mục chia sẻ, kéo thả và clipboard, có snapshot sạch để khôi phục. Bên trong máy ảo, mỗi gói cài trong container tắt mạng, hệ thống tệp chỉ đọc, 256 MB, 64 tiến trình, tối đa 60 giây, có file mồi `CANARY_…`; Windows chỉ nhận JSON tóm tắt. Ngày 22/11/2026 đã chạy cho cả 500 gói (mục 3.9.2, 4.5.3). Nói thẳng: 13,4% số gói chưa có kết quả, và sandbox chưa bắt thêm gói nào so với agent. Trên lớp không bật máy ảo; phần sandbox demo chạy Docker trên Windows với gói thử của nhóm. | Thiên |
| Quét một dự án hết bao lâu? | Thời gian phụ thuộc số gói có script, không phụ thuộc tổng số gói. Đo trên laptop của nhóm: dự án nhỏ 258 gói, 4 gói có script, khoảng 2 phút 40 giây; Bitwarden 2.675 gói, 15 gói có script, khoảng 5 phút 16 giây; Đi Đâu 1.342 gói, 11 gói có script, khoảng 8 phút; BookHub 1.696 gói, 23 gói có script, khoảng 12 phút 55 giây. Lần sau gói không đổi thì lấy từ bộ đệm, dự án nhỏ chỉ còn khoảng 4 giây. | Triết |
