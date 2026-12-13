# Báo cáo tiến độ tuần 03 — AI Agent kiểm tra gói npm

**Thành viên:** Lê Đặng Thiên Phước · Phạm Minh Triết · Nguyễn Đình Thiên

**Giai đoạn:** Công cụ đọc, agent và sandbox cơ bản · **Thời gian:** báo cáo ngày 01/11/2026 · **Ngày cập nhật:** 08/11/2026

## 1. Tóm tắt tuần

Tuần 3, nhóm cho agent chạy được ở mức thử nghiệm: agent đọc gói, nhận dấu hiệu và nêu bằng chứng cho đề xuất. Nhóm mới chứng minh quy trình hoạt động; độ chính xác cần đánh giá trên dữ liệu đã kiểm chéo.

| Việc | Kết quả | Trạng thái |
| --- | --- | --- |
| Agent đọc gói và mã liên quan | Xem được từng file, từng dòng, từng dấu hiệu | Hoàn thành |
| A-LLM và A-SLM phân tích mẫu thử | Kết luận trên mẫu mô phỏng vô hại | Hoàn thành |
| Thử trên gói lành thật `esbuild@0.24.0` | A-LLM đề xuất cho phép sau 6 bước, 3 bằng chứng | Hoàn thành |
| Sandbox Docker | Ghi được dấu vết mẫu thử; nối vào agent ngày 08/11 | Hoàn thành |
| Giao diện theo dõi | Xem trực tiếp và phát lại từng bước | Hoàn thành |
| Sửa A-TLM không ra kết luận | 9/9 kết luận hợp lệ trên mẫu thử (04/11) | Hoàn thành |
| Bảng nhãn 76 dòng | Có nguồn, dấu hiệu, vị trí mã; chưa kiểm chéo | Đang làm |
| Đo độ chính xác trên dữ liệu chuẩn | Chờ bộ nhãn đã kiểm chéo | Chưa làm |

Ngày cập nhật gồm hai đợt: kết quả xử lý ngày 03–04/11 (mục 3.5) và tình trạng vướng mắc tính đến 08/11 (mục 4).

## 2. Đối chiếu kế hoạch và góp ý

**Kế hoạch tuần 2 đề ra cho tuần 3:**

- Chọn 20–30 gói để kiểm tra kỹ, gói thiếu bằng chứng để chờ: nhóm có bảng 76 nhãn có nguồn, dấu hiệu và vị trí mã. Chưa dùng để công bố độ chính xác vì chưa kiểm chéo.
- Kiểm tra môi trường chạy cách ly: sandbox Docker chạy được trên mẫu mô phỏng vô hại (mục 3.1).
- Không chạy hàng loạt 450 gói: đúng kế hoạch, nhóm mới tổng hợp thông tin ban đầu.

**Góp ý của thầy sau buổi gặp:** **cần tìm và hoàn thiện dữ liệu**. Nhóm đã tổng hợp 450 gói và lập bảng 76 nhãn. Bảng này chưa được kiểm chéo trên mã gốc.

**Đánh giá tiến độ của thầy (tuần 3–4):** “Nhóm giữ hướng hiện tại, làm tốt. Thầy cần agent kèm sandbox, bộ nhãn đã được kiểm tra chéo, bảng precision, recall, F1, FPR so với GuardDog đo sau khi đã khóa cấu hình, và bảng so sánh khi bỏ sandbox cũng như khi có và không có OSV. Nhóm đừng thêm công cụ mới nữa. Kết quả này đủ để viết thành bài báo nếu nhóm muốn.”

## 3. Kết quả chi tiết

### 3.1. Agent và sandbox tại buổi báo cáo (01/11/2026)

Agent xem thông tin gói, tìm phần mã chạy lúc cài đặt, đọc các đoạn mã liên quan, rồi đề xuất cho phép, chặn hoặc chuyển người xem lại. Giao diện ghi lại từng bước để thấy lý do của kết luận. Agent chỉ **đề xuất**; chương trình chưa tự thay đổi dự án hay chạy mã cài đặt của gói trên máy thật.

Sandbox Docker chạy thử với mẫu mô phỏng vô hại và ghi được dấu vết hoạt động. Tại buổi báo cáo, sandbox còn chạy riêng, chưa nối vào quá trình kết luận của agent.

Trong sáu phần dự kiến trình diễn, **năm phần đã chạy được (khoảng 83% nội dung demo)**. Con số này là mức sẵn sàng của buổi demo, không phải AI dự đoán đúng 83%.

| Phần trình diễn | Kết quả |
| --- | --- |
| Agent đọc thông tin và mã liên quan | Xem được từng file, từng dòng và dấu hiệu tìm thấy |
| A-LLM và A-SLM phân tích mẫu thử | Chạy trên mẫu mô phỏng vô hại và đưa ra kết luận |
| Môi trường cách ly Docker | Ghi được dấu vết mẫu thử; chạy riêng |
| Giao diện theo dõi | Xem trực tiếp và phát lại các bước của agent |
| Thử trên một gói npm lành | A-LLM kiểm tra `esbuild@0.24.0` trong 6 bước, đề xuất cho phép sau khi đối chiếu 3 bằng chứng; chỉ mô phỏng quyết định |
| Đo độ chính xác trên dữ liệu chuẩn | Chưa làm, vì bảng nhãn cần kiểm chéo |

**Hình 1.** Lượt A-LLM kiểm tra gói lành thật `esbuild@0.24.0` (lượt `esbuild-0.24.0-16k`, 01/11). Bên trái: agent đọc lại đúng từng dòng mình dẫn ra (`install.js:234`, `87–93`, `238`) trước khi được kết luận. Bên phải: kết luận "Lành tính · Cho phép" theo luật R7, kèm 3 bằng chứng và lý do. Ảnh chụp trình xem trace, 08/11/2026.

![Lượt esbuild 6 bước với 3 bằng chứng file:dòng](../hinh-anh/tuan-03-esbuild-6-buoc-3-bang-chung.jpg)

Nhóm chỉ tải gói `esbuild` để đọc, không chạy lệnh cài đặt của gói trên máy thật.

**Hình 2.** Sandbox Docker chạy gói thử đọc dữ liệu mồi (canary). Container tắt mạng nên mọi lần gọi ra ngoài đều bị `ENETUNREACH`. Sandbox ghi nhận gói đã chạm khóa SSH giả và biến môi trường giả (`canary_touched`). Đầu ra thật của lệnh, chạy lại ngày 08/11, chỉ trích các trường chính.

![Sandbox ghi nhận gói thử chạm dữ liệu mồi](../hinh-anh/tuan-03-sandbox-canary.png)

### 3.2. Kịch bản trình diễn

1. Mở giao diện theo dõi, chọn lượt kiểm tra gói `esbuild` đã lưu.
2. Phát lại từng bước: agent đọc phần nào của gói, nhận kết quả gì, chọn ba dòng mã nào làm bằng chứng.
3. Mở mẫu mô phỏng hành vi đáng ngờ để cho thấy agent đề xuất chặn khi có bằng chứng. Mẫu này vô hại, chỉ phục vụ trình diễn.
4. Nếu thầy muốn xem cách làm, mở mã nguồn trong VS Code và giải thích phần đọc gói, phần phân tích và phần kiểm tra kết luận.

Nhóm phát lại lượt đã lưu để buổi demo liền mạch. Giao diện cũng có chế độ theo dõi trực tiếp nếu thầy muốn xem agent làm việc theo thời gian thực.

### 3.3. Sửa lỗi A-LLM lặp trên `esbuild`

Ban đầu A-LLM bị lặp khi kiểm tra `esbuild` và không kết thúc trong giới hạn 15 bước (Hình 3). Nhóm điều chỉnh lượng thông tin mô hình ghi nhớ trong một lượt. Sau đó agent hoàn tất cùng gói này trong 6 bước (Hình 1).

**Hình 3.** Lượt `esbuild` trước khi sửa (`esbuild-0.24.0-live`, 01/11): 11 lần câu trả lời bị cắt giữa chừng nên không đọc được JSON, hết 15 bước sau 419 giây. Agent không đoán bừa mà chuyển người kiểm tra (luật R2). Ảnh chụp trình xem trace, 08/11/2026.

![Lượt esbuild bị lặp, hết 15 bước](../hinh-anh/tuan-03-esbuild-lap-15-buoc.png)

A-LLM và A-SLM cũng đã chạy trên mẫu mô phỏng hành vi đáng ngờ và đề xuất chặn.

Trong lượt `esbuild` thành công, A-LLM vẫn đưa ra **ba kết quả sai định dạng trước kết quả hợp lệ cuối cùng**. Vì vậy tại buổi báo cáo, nhóm chỉ khẳng định agent chạy được, chưa khẳng định nó ổn định hay dự đoán chính xác.

### 3.4. Dữ liệu

Bảng nhãn có **76 dòng: 20 gói lành, 2 gói nghi vấn, 54 gói độc hại**, mỗi dòng có nguồn tham khảo, dấu hiệu và vị trí mã. Bảng đã được kiểm tra định dạng và cách chia tập, nhưng **chưa được kiểm chéo từng nhãn trên mã gốc**. Đây là lý do nhóm chưa báo cáo chỉ số đánh giá AI.

Trong 450 gói tìm được, thông tin của **445 gói còn tra cứu được**, 5 gói không còn. Tại buổi báo cáo, nhóm mới tổng hợp thông tin ban đầu, chưa đọc và gán nhãn toàn bộ 450 gói.

### 3.5. Sửa A-TLM không ra kết luận (03–04/11/2026)

Tại buổi báo cáo, A-TLM gặp khó trên hai mẫu thử: sau 15 bước vẫn chưa trả kết quả đúng định dạng, hệ thống chuyển ca đó sang **cần người xem lại**.

**Nguyên nhân.** Nhóm đọc lại dấu vết từng bước. Mô hình nhỏ không hỏng ngẫu nhiên mà **lặp đúng một câu trả lời sai** suốt 13 lượt:

- `description` quá 15 từ;
- ghi cả đoạn mã vào ô số dòng;
- thiếu phiên bản gói.

Mỗi lượt mô hình nhận lại cùng một nội dung nên sinh lại cùng một câu trả lời.

**Cách xử lý (không nới lỏng định dạng kết luận):**

- Phần mềm tự điền tên và phiên bản gói.
- Khi lỗi lặp lại, lượt sau đổi seed để mô hình thử cách khác; lặp 4 lần thì dừng sớm và chuyển người xem lại.
- Giới hạn độ dài ngay lúc mô hình sinh câu trả lời.
- Ô số dòng chỉ nhận số. Mọi dòng mô hình dẫn ra vẫn được đọc lại để kiểm chứng.

**Kết quả** trên 3 mẫu thử × 3 lần chạy:

| Mô hình | Trước (01/11) | Sau (04/11) | Số bước TB | Thời gian TB |
| --- | --- | --- | --- | --- |
| A-LLM | chạy được | **9/9** kết luận hợp lệ | 2,0 | 27 giây |
| A-SLM | chạy được | **9/9** | 2,3 | 9 giây |
| A-TLM | hết 15 bước, chưa có kết luận | **9/9** | 3,0 | 6 giây |

Kết luận cuối đúng như mong đợi:

- mẫu lành → cho phép (chạy thử);
- mẫu chạm dữ liệu mồi → chặn;
- mẫu không có script cài đặt → chuyển người xem lại.

**Ý nghĩa.** Đây là kết quả trên mẫu mô phỏng vô hại, không phải độ chính xác trên gói npm thật. Kết quả trên gói npm thật nằm ở [báo cáo tuần 4](BaoCaoTienDo_Tuan04.md).

### 3.6. Giao diện, sandbox và kiểm thử (đến 08/11/2026)

- Giao diện xem lại và theo dõi trực tiếp đã xong, bằng tiếng Việt. Nhóm đã thử trên trình duyệt, kể cả chuỗi tấn công XSS cài trong mẫu.
- Sandbox Docker chạy lại thành công trên 3 mẫu: mẫu đọc dữ liệu mồi bị ghi nhận đúng.
- Bộ kiểm thử: 72/72 bài (01/11) → 115/115 bài (04/11) → **293 bài PASS** (08/11), cộng 14 bài kiểm thử sandbox trong Docker.

### 3.7. GitHub và ảnh buổi báo cáo

Nhóm đã đưa báo cáo, code và dữ liệu hiện có lên [GitHub của dự án](https://github.com/trtpham/DA_AgentNPM). Dấu vết của lượt kiểm tra `esbuild` được lưu trên máy demo để mở trực tiếp khi trình bày. Nhóm chưa có ảnh chụp buổi báo cáo.

## 4. Vướng mắc và cách xử lý

Tình trạng tính đến 08/11/2026:

| Vướng mắc | Mức độ | Cách xử lý / trạng thái |
| --- | --- | --- |
| A-LLM trả 3 kết quả sai định dạng trước khi đúng | Trung bình | **Đã gỡ.** Giới hạn độ dài lúc sinh câu trả lời; 13/13 gói dev cho kết luận hợp lệ (mục 3.5, [báo cáo tuần 4](BaoCaoTienDo_Tuan04.md)) |
| A-TLM hết 15 bước không có kết luận | Trung bình | **Đã gỡ phần định dạng:** 9/9 mẫu thử, 13/13 gói dev hợp lệ. Chỉ dùng làm mốc so sánh (xem dưới bảng) |
| Sandbox chạy riêng, chưa nối vào agent | Trung bình | **Đã gỡ 08/11.** Sandbox chạy trước model; gói chạm dữ liệu mồi bị từ chối bằng luật R1 ([báo cáo tuần 5](BaoCaoTienDo_Tuan05.md), Hình 4) |
| 450 gói mới có thông tin ban đầu | Trung bình | **Đã gỡ.** Đọc tĩnh cả 450 gói trong container (xem dưới bảng, [báo cáo tuần 6](BaoCaoTienDo_Tuan06.md)) |
| 76 nhãn chưa được kiểm chéo | Cao | **Còn tắc.** Bộ nhãn mở rộng thành 499 dòng; **0/499 dòng** đã có người ký. Hạn kiểm tra 17/11, đóng băng nhãn v1 ngày 19/11 |
| Chưa có ảnh chụp buổi báo cáo | Thấp | Vẫn chưa có |

Chi tiết từng vướng mắc:

- **A-TLM:** model vẫn quá nhỏ để phân biệt lành/độc khi bằng chứng bị kiểm chặt, nên chỉ dùng làm mốc so sánh ([báo cáo tuần 5](BaoCaoTienDo_Tuan05.md)).
- **Sandbox:** model không đảo được quyết định từ chối của luật R1.
- **450 gói:** nhóm tải và đọc tĩnh cả 450 gói trong container. Kết quả: 147 gói không thấy dấu hiệu rủi ro, 268 gói cần người đọc, 35 gói chưa phân loại được. 200 gói lành được đưa vào phiếu kiểm tra.
- **Bộ nhãn:** 499 dòng là số sau lọc trùng. Mỗi dòng có trang bằng chứng và ô kiểm tự động ([báo cáo tuần 6](BaoCaoTienDo_Tuan06.md)).

## 5. Kế hoạch tuần tiếp theo

| Việc | Kết quả mong đợi |
| --- | --- |
| Kiểm tra lại dữ liệu theo đợt 15–20 gói | Đối chiếu tên, phiên bản, nguồn, đoạn mã liên quan và người kiểm tra; gói chưa xác minh để chờ, chưa dùng tính điểm AI |
| Làm A-LLM và A-SLM chạy đều hơn | Ghi lại các lần trả sai định dạng và thời gian xử lý |
| Sửa và thử riêng A-TLM trên mẫu vô hại | Nếu chưa đạt, vẫn để ca đó cho người xem lại |
| Đánh giá mô hình trên tập nhãn đã kiểm chéo | So sánh các mô hình trên cùng tập, trình bày cả ca làm sai |
| Chụp ảnh buổi báo cáo | Có ảnh thật cho buổi tiếp theo |
| Nối môi trường cách ly vào agent | Làm sau khi dữ liệu và cách đánh giá đã rõ |

Việc quan trọng nhất tiếp theo là chốt dữ liệu đáng tin cậy và kiểm tra agent chạy ổn định đến đâu, trước khi báo cáo độ chính xác.
