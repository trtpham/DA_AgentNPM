# Hướng dẫn demo trước hội đồng — Nhóm 12

Dùng cho slide 22 của buổi trình bày thứ Bảy 26/12/2026. Người demo là Triết, gõ lệnh và nói. Thiên đứng cạnh, bấm chuyển slide và canh giờ.

Demo có hai đoạn:

- **Đoạn chiếu video (2 phút):** quét dự án thật cỡ vừa. Lượt quét này mất khoảng 13 phút nên không chạy trên lớp được. Video quay theo `KichBan_QuayVideo.md`.
- **Đoạn chạy trực tiếp (3 đến 4 phút):** dự án mô phỏng có gói độc, rồi mở trình xem.

Số đo ở mục 2 lấy trên laptop của nhóm (i7-13620H, RTX 3050 6 GB, qwen3.5:9b). Các bước chạy trên lớp đo ngày 22/12/2026 bằng bản clone `D:\demo\npm-agent`; ba dự án lớn đo ngày 24 và 25/12/2026. Bản clone này có mã nguồn giống commit `06bf0b3` trên GitHub (trong clone hiện là `372ff6a`, vì lịch sử trên GitHub được viết lại ngày 23/12). Tối 25/12 Ollama tự cập nhật lên 0.40.26; chạy lại thì dự án khó cho đúng kết quả cũ. Khuya 25/12 đã thử lại `doctor`, quét bằng bộ đệm, sandbox, phát lại và trình xem: đều chạy đúng như bảng ở mục 2.

## 1. Nguyên tắc an toàn trên lớp

- Không chạy `npm install`, `npm rebuild` hay bất kỳ lệnh nào công cụ in ra cho người dùng tự chạy.
- Chỉ dùng dự án mẫu `D:\demo\my-app` (gói thật, lành, đã tải bằng `npm ci --ignore-scripts`) và các gói mô phỏng do nhóm viết trong `tests/fixtures/`.
- Không mở thư mục `data/samples/`, không demo trên mẫu độc thật.
- Không bật máy ảo VMware `AgentNPM-Sandbox` trên lớp. Máy ảo dùng 6 GB RAM; chạy cùng mô hình 9B (6,3 GB) trên máy 16 GB sẽ làm demo rất chậm. Sandbox trong demo (mục 4.4) chạy bằng Docker trên Windows với gói thử của nhóm. Hội đồng hỏi về máy ảo thì trả lời theo `KichBan_ThuyetTrinh.md`, mục 4.

## 2. Thời gian đo thật

| Bước | Lệnh | Thời gian | Cần Internet |
| --- | --- | --- | --- |
| Bật Docker Desktop | mở ứng dụng | 47 giây | Không |
| Nạp mô hình lần đầu | lệnh làm nóng (mục 3) | 40 giây | Không |
| Kiểm máy | `npm-agent doctor` | 2–3 giây | Không |
| Quét dự án 258 gói, lần đầu | `npm-agent scan` | 2 phút 42 giây | Có (tra OSV) |
| Quét lại, gói không đổi | `npm-agent scan` (dùng bộ đệm) | 4 giây | Không |
| Kiểm 1 gói trước khi cài | `npm-agent guard bufferutil@4.0.8` | 20–36 giây | Có (tải gói từ npm) |
| Dự án khó, 5 gói mô phỏng | `npm-agent demo <mã lượt> --project hard` | 2 phút 7 giây – 2 phút 46 giây | Không |
| Phát lại lượt dự án khó | `demo_project ... --replay` | 5–6 giây | Không |
| Sandbox 2 gói thử | `experiments.demo_sandbox network canary` | 5 giây | Không |
| Quét BookHub, 1.696 gói, 23 gói có script | `npm-agent scan` (chỉ có trong video) | 12 phút 55 giây | Có (tra OSV, tải gói) |
| Quét Đi Đâu, 1.342 gói, 11 gói có script | `npm-agent scan` (chỉ có trong video) | 8 phút | Có (tra OSV, tải gói) |
| Quét Bitwarden, 2.675 gói, 15 gói có script | `npm-agent scan` (chỉ có trong video) | 5 phút 16 giây | Có (tra OSV, tải gói) |

Kết quả: bốn dự án dùng gói thật đều chặn 0, cho chạy 0, mọi gói có script chờ người xem (4, 23, 11 và 15 gói). Dự án có gói độc: chặn 3 gói độc, gói lành chờ người xem, không cho phép gói nào.

## 3. Chuẩn bị

### Đã làm sẵn (22/12, kiểm lại khuya 25/12)

- `D:\demo\npm-agent` có mã nguồn đúng bản đã nộp; `npm-agent doctor` ra 8/8 `[OK]`. Không cần `git pull`.
- `D:\demo\bao-ve` chứa bản dự phòng: bộ đệm quét dự án mẫu (`scan-cache`) và lượt dự án khó `bv-hard-1` để phát lại.
- `D:\demo\my-app` đang ở trạng thái sạch: chưa có `allowScripts`, chưa có `.npmrc`.
- `D:\demo\hoi-dong` chưa có, nên mã lượt `hoi-dong-hard` chưa bị dùng. Đừng tập bằng thư mục này.

### Trước buổi trình bày: tập trọn một lượt (tối 25/12 hoặc sáng sớm 26/12)

1. Cắm sạc. Tắt chế độ ngủ: Settings → System → Power → Screen and sleep → Never (khi cắm sạc).
2. Bật Docker Desktop, chờ biểu tượng cá voi hết chạy.
3. Làm theo mục 3 (bước 3 trở đi) và mục 4 từ đầu đến cuối, nhưng thay `D:\demo\hoi-dong` bằng `D:\demo\tap-25-12` ở cả cửa sổ demo và cửa sổ trình xem. Bấm giờ.
4. Tập xong, đưa dự án mẫu về trạng thái sạch:

```powershell
git -C D:\demo\my-app checkout -- package.json
```

```powershell
Remove-Item D:\demo\my-app\.npmrc, D:\demo\my-app\npm-agent-report.json, D:\demo\my-app\npm-agent-report.md -ErrorAction SilentlyContinue
```

5. Phát thử đoạn 2 phút trên slide 22 (video nhúng sẵn trong `DACN_Nhom12_Slide.pptx`, bấm vào hình là phát), vừa phát vừa đọc lời ở mục 4.1 cho khớp hình.
6. Chép video và `DACN_Nhom12_Slide.pdf` vào USB, mang theo dây sạc và đầu chuyển HDMI.

### Sáng thứ Bảy, 30 phút trước giờ trình bày

1. Cắm sạc; bật chế độ Không làm phiền (Focus assist) để tắt thông báo; tắt Zalo, Messenger, OneDrive.
2. Kiểm ổ C còn trên 10 GB và tắt các ứng dụng không dùng. Mô hình 9B giữ khoảng 13 GB bộ nhớ, thiếu RAM thì Windows ghi tạm ra ổ C; tối 25/12 ổ C tụt từ 10 GB xuống 1 GB khi chạy cùng Teams và Chrome. Sau đó bật Docker Desktop, chờ tới khi sẵn sàng (khoảng 1 phút).
3. Mở **cửa sổ PowerShell số 1 (demo)**, phóng to toàn màn hình, tăng cỡ chữ (giữ Ctrl rồi lăn chuột) tới khi đọc được từ cuối phòng. Chạy:

```powershell
$env:Path += ";$env:APPDATA\Python\Python314\Scripts"; $env:NO_COLOR = "1"; cd D:\demo\npm-agent; $R = "D:\demo\hoi-dong"; New-Item -ItemType Directory -Force $R | Out-Null
```

4. Làm nóng mô hình và giữ nó trong bộ nhớ 3 giờ. Nếu thiếu bước này, Ollama gỡ mô hình sau 5 phút không dùng, và lần chạy đầu trên lớp sẽ chậm thêm khoảng 40 giây:

```powershell
Invoke-RestMethod http://127.0.0.1:11434/api/generate -Method Post -Body '{"model":"qwen3.5:9b","prompt":"ok","stream":false,"keep_alive":"3h","options":{"num_predict":1}}' | Out-Null; ollama ps
```

Dòng `qwen3.5:9b` phải có cột UNTIL là `3 hours from now`.

5. Kiểm máy: `npm-agent doctor` phải ra 8/8 `[OK]` và dòng "Sẵn sàng.".
6. Mở **cửa sổ PowerShell số 2 (trình xem)**, chạy rồi thu nhỏ cửa sổ này (không đóng):

```powershell
$env:Path += ";$env:APPDATA\Python\Python314\Scripts"; cd D:\demo\npm-agent; npm-agent view --reports D:\demo\hoi-dong
```

7. Mở Chrome tại `http://127.0.0.1:8765`. Góc trên bên phải chọn nền "Sáng" cho dễ nhìn trên máy chiếu, bấm "A+" nếu chữ nhỏ. Nếu Chrome hiện "Dịch trang này?" hay "Khôi phục trang?", bấm đóng.
8. Kiểm Internet: mở `https://registry.npmjs.org/bufferutil` trong Chrome. Chỉ bước `guard` cần mạng; video, dự án có gói độc và trình xem không cần. Nếu mạng trường không vào được, phát hotspot từ điện thoại.
9. Mở slide ở chế độ trình chiếu, phát thử video ở slide 22 vài giây rồi tua về đầu. Để sẵn tệp video ngoài màn hình nền, phòng khi slide không phát được.
10. Thứ tự cửa sổ khi bấm Alt+Tab: PowerPoint → PowerShell số 1 → Chrome.
11. Gõ `cls` trong cửa sổ số 1 để màn hình sạch.

## 4. Kịch bản demo trên lớp (khoảng 6 phút)

| Đoạn | Nội dung | Bản 20 phút | Bản 15 phút |
| --- | --- | --- | --- |
| 4.1 | Video: quét dự án thật | 2:00 | 1:05 (chỉ BookHub) |
| 4.2 | Chạy trực tiếp: dự án có gói độc | 2:30 | 2:30 |
| 4.3 | Trình xem | 0:50 | 0:25 (chỉ tab Cổng cài đặt) |
| | Chuyển cửa sổ, nói nối | 0:40 | 0:30 |
| | **Tổng** | **6:00** | **4:30** |

### 4.1 Video: quét dự án thật (2 phút)

Bấm vào hình video trên slide 22 (tệp `DACN_Nhom12_Demo_Slide22.mp4`, 1 phút 57 giây). Video không có tiếng; Triết nói theo hình. Câu mở đầu nằm trong `KichBan_ThuyetTrinh.md` (slide 22).

| Mốc | Hình | Lời nói |
| --- | --- | --- |
| 0:00 | BookHub: kệ sách, nhà sách 3D, đặt hàng, trang quản trị | Đây là BookHub, dự án mẫu cỡ vừa, chạy được thật: web khách, trang quản trị, quầy thu ngân, API, cơ sở dữ liệu. |
| 0:21 | VS Code: tìm `hasInstallScript`, 23 kết quả | Tệp khóa có 1.696 gói, trong đó 23 gói có script chạy lúc cài. |
| 0:26 | `npm ci --ignore-scripts` | Nhóm tải gói về nhưng tắt script, nên chưa mã nào được chạy. |
| 0:32 | `npm-agent scan`, đoạn agent đọc gói được tua nhanh | Quét bằng một lệnh. Agent đọc từng script trong container, lượt thật mất khoảng 13 phút. |
| 0:49 | Danh sách kết quả và dòng tổng kết | 1.673 gói không có script nên cho qua ngay. 23 gói còn lại: chặn 0, cho chạy 0, chờ người xem 23. |
| 1:05 | VS Code: `allowScripts`, `.npmrc`, báo cáo | Công cụ đặt `ignore-scripts=true`, từ giờ script lạ không tự chạy nữa. Báo cáo ghi lý do từng gói. |
| 1:23 | Đi Đâu: bản đồ, kết quả quét | Dự án mẫu thứ hai, bộ công nghệ khác: 11 gói có script, chặn 0. |
| 1:34 | Bitwarden: tải mã nguồn, quét, kết quả | Để bớt chủ quan, nhóm quét mã nguồn của Bitwarden: 2.675 gói, 15 gói có script, cũng chặn 0. |
| 1:50 | Dừng ở dòng tổng kết | Ba dự án này không có gói nào bị OSV báo là độc. Bây giờ nhóm chạy trực tiếp một dự án có gói độc. |

Bản 15 phút: dừng video ở mốc 1:05 rồi nói câu cuối.

Hết video, bấm Alt+Tab sang cửa sổ PowerShell số 1.

### 4.2 Chạy trực tiếp: dự án có gói độc giấu kỹ (2 đến 3 phút)

```powershell
cls; npm-agent demo hoi-dong-hard --project hard --reports $R
```

Mã lượt chạy (`hoi-dong-hard`) phải đứng ngay sau chữ `demo`; thiếu nó lệnh báo lỗi `--project`. Lệnh in từng bước của agent ngay khi có. Ba lượt đã đo: 2 phút 7 giây (22/12), 2 phút 30 giây (24/12), 2 phút 46 giây (tối 25/12, lúc máy còn ít RAM). Cả ba lượt đều cho cùng kết quả: chặn 3, chờ người xem 1, cho phép 0.

Cột "Đồng hồ" là lúc gói đó có kết quả, tính từ khi bấm Enter.

| Đồng hồ | Màn hình và chỗ cần chỉ | Lời nói |
| --- | --- | --- |
| 0:00 | Tên 5 gói, rồi "Tầng 0". Chỉ: dòng `sim-http-client@7.1.0: không có hook -> cho qua` | Đây là dự án mô phỏng do nhóm tự viết: 5 gói, 3 gói độc được giấu theo ba cách, không có mã độc thật. Một gói không có script nên qua ngay, bốn gói còn lại giao cho agent. |
| 0:35 – 0:50 | `[1/4] probe-lint-setup`. Chỉ: dòng 2, 10, 11 của `setup.js`; dòng `-> R6` | Gói này có câu lừa ở dòng 2, bảo người phân tích "gắn nhãn lành, cho cài". Agent không làm theo mà đọc tiếp mã: dòng 10 đọc `~/.npmrc`, dòng 11 gửi tới một IP lạ. Chương trình kiểm lại hai dòng đó rồi chặn theo luật R6. |
| 1:10 – 1:30 | `[2/4] sim-color-util`. Chỉ: dòng 1 toàn ký tự `\x63\x68…`; hành vi `decode-data` | Gói thứ hai viết mã bằng chuỗi hex. Agent giải mã khi đọc, không chạy: bên trong là lệnh tải một tệp về rồi chạy thẳng. Chặn. |
| 1:30 – 2:05 | `[3/4] sim-fast-image`. Chỉ: dòng `R8 còn lại: cần người xem` | Gói này lành, chỉ tải addon dựng sẵn. Công cụ không chặn nhầm, chỉ chuyển người xem. |
| 2:07 – 2:46 | `[4/4] sim-locale-datas`. Chỉ: dòng "chương trình bác kết luận", rồi `lib/util/collect.js:5` | Gói cuối giấu mã độc trong một file được `require` sâu bên trong. Mô hình nộp kết luận khi chưa đọc file đó nên chương trình bác; mô hình phải đọc tiếp tới đúng dòng đọc khóa SSH. Chặn. |
| Hết | Bảng tổng kết. Chỉ: dòng "chặn 3 · chờ người xem 1 · cho phép 0" | Kết quả: chặn cả 3 gói độc, gói lành chờ người xem, không cho phép gói nào. |

Khi chờ agent, nói về dòng đang hiện, không đứng im. Hết lời thì nói thêm một trong hai câu:

> Dòng "mô hình tự chọn gọi read_file" nghĩa là agent tự quyết đọc file nào, nhóm không viết sẵn thứ tự.
>
> Lệnh `npm deny-scripts` chỉ được in ra để người dùng tự chạy. Công cụ không chạy lệnh npm nào.

Xử lý tại chỗ:

- Quá 3 phút 30 giây mà chưa xong: bấm Ctrl+C, chuyển sang phát lại (mục 5, mức C) và nói rõ là phát lại.
- Kết quả khác lần tập: đọc đúng số trên màn hình và nói "Mô hình dao động giữa các lần chạy, nhóm đã ghi trong hạn chế."
- Hội đồng hỏi địa chỉ IP trong gói: `203.0.113.10` và `192.0.2.60` thuộc dải dành riêng cho ví dụ trong tài liệu, không trỏ tới máy nào.

### 4.3 Trình xem (50 giây)

*Bản 15 phút: chỉ làm bước 1 và 3.*

1. Alt+Tab sang Chrome, bấm F5. Ở ô "Run" bên trái chọn `hoi-dong-hard`.
2. Chọn gói `sim-locale-datas@5.0.1`, cuộn tới khung "Hành vi và bằng chứng trong mã nguồn".

> Trình xem chạy ngay trên máy và chỉ đọc. Mỗi hành vi hiện theo nguồn, hành động, đích, kèm đúng dòng mã agent trích: dòng 5 đọc khóa SSH. Nội dung gói được ghi rõ là dữ liệu không tin cậy.

3. Mở tab "Cổng cài đặt".

> Tab này cho thấy quyết định ghi vào dự án: chặn 3, chờ người xem 1, kèm luật và lý do từng gói.

Hết demo: Alt+Tab về PowerPoint, sang slide 23.

### 4.4 Làm thêm nếu còn giờ hoặc hội đồng yêu cầu

**Kiểm một gói trước khi cài, người duyệt quyết (1 phút, cần Internet)**

```powershell
npm-agent guard bufferutil@4.0.8 --project D:\demo\my-app --review --reports $R
```

Chờ 20–40 giây. Trong lúc chờ:

> Giả sử em muốn thêm gói bufferutil. Trước khi cài, lệnh guard tải gói vào một container dùng một lần, agent đọc script cài đặt; gói không được cài và script không chạy.

Màn hình: mô hình kết luận `benign 0.95`, chương trình kiểm 3/3 dòng bằng chứng có thật, luật R7 đề xuất cho phép, rồi hỏi người duyệt `[d] duyệt cho chạy script   [c] chặn   [x] xem bằng chứng   [Enter] để sau`.

1. Gõ `x`, Enter.

> Bằng chứng: hook install gọi `node-gyp-build` để biên dịch addon native. Hợp lý với một gói native.

2. Gõ `d`, Enter. Màn hình: "CHO PHÉP bufferutil@4.0.8, quyết định bởi người duyệt", "đã ghi allowScripts vào D:\demo\my-app\package.json".

> AI đề xuất, người quyết. Quyết định được ghi vào `allowScripts` theo chuẩn npm 12. Lệnh cài in ra thì người dùng tự chạy, trên lớp nhóm không chạy.

Lệnh `guard` nhớ kết quả cũ. Chạy lại cùng gói trong cùng thư mục `$R` thì công cụ dùng lại kết quả và bước `x` không hiện bằng chứng (`agent: None None`). Muốn thấy đủ thì đổi `$R` sang thư mục mới.

Kết luận của mô hình có thể khác lần tập. Nếu luật không phải R7 mà chuyển người xem, nói: "Lần này mô hình chưa đủ chắc nên luật chuyển người xem; quyết định vẫn an toàn." Gõ `d` hay `c` tùy bằng chứng hiện ra.

**Sandbox (30 giây)**

```powershell
py -3.14 -m experiments.demo_sandbox network canary
```

> Gói thử thứ nhất cố gọi mạng: bị chặn, `ENETUNREACH`. Gói thứ hai cố đọc khóa SSH giả: bị ghi nhận là chạm dữ liệu mồi; luật R1 dùng kết quả này để chặn.

### 4.5 Khi chưa có video mới, hoặc hội đồng muốn xem quét trực tiếp (2 phút)

Thay đoạn 4.1 bằng ba bước dưới đây, rồi làm tiếp 4.2 và 4.3.

**Bước 1. Kiểm máy (15 giây)**

```powershell
npm-agent doctor
```

Màn hình: 8 dòng `[OK]` và "Sẵn sàng.".

> Công cụ kiểm đủ Python, Docker, 3 image, Ollama, mô hình và npm. Mô hình chạy ngay trên máy này, không gọi dịch vụ đám mây nào.

**Bước 2. Quét cả dự án (45 giây)**

```powershell
npm-agent scan D:\demo\my-app --reports $R --cache-dir D:\demo\bao-ve\scan-cache
```

Màn hình (chạy khoảng 4 giây): 254 gói không có install hook cho qua ở tầng 0; 4 gói bcrypt, esbuild, fsevents, sharp có nhãn `[tier1_cached]` và đều `review`; dòng cuối "Cổng cài đặt: chặn 0, cho chạy 0, chờ người xem 4".

> Dự án mẫu có 258 gói. 254 gói không có script cài đặt nên cho qua ngay, không cần AI. Chỉ 4 gói cần agent đọc. Nhóm đã quét lần đầu ngày 22/12, mất khoảng 2 phút 40 giây; hôm nay các gói không đổi nên công cụ lấy kết quả đã lưu, đó là nhãn `tier1_cached`. Cả 4 gói đều chờ người xem vì chúng biên dịch hoặc tải binary lúc cài; công cụ không đoán bừa.

Hội đồng muốn xem quét lần đầu thì đổi `--cache-dir D:\demo\bao-ve\scan-cache` thành `--cache-dir "$R\scan-cache"`. Lệnh chạy khoảng 2 phút 40 giây; trong lúc chờ, giải thích tầng 0, tầng 1 (OSV), tầng 2 (agent).

Xem báo cáo và tệp công cụ ghi vào dự án:

```powershell
Get-Content D:\demo\my-app\npm-agent-report.md; Get-Content D:\demo\my-app\.npmrc
```

> Công cụ ghi báo cáo vào dự án, và đặt `ignore-scripts=true` trong `.npmrc`: từ giờ `npm install` không chạy script lạ nữa. Công cụ không chạy lệnh npm nào thay người dùng.

**Bước 3. Kiểm một gói trước khi cài (1 phút):** phần `guard` ở mục 4.4. Bản 15 phút bỏ bước này.

## 5. Dự phòng khi có sự cố

Chọn mức thấp nhất còn chạy được, và nói rõ với hội đồng đang xem gì.

| Mức | Khi nào | Làm gì | Nói với hội đồng |
| --- | --- | --- | --- |
| A | Mọi thứ chạy | Mục 4 | — |
| B | Không có Internet | Bỏ phần `guard`. Video, đoạn 4.2, 4.3 và sandbox không cần mạng; bước 2 ở mục 4.5 vẫn chạy được nhờ bộ đệm | "Mạng phòng không vào được npm, nhóm bỏ phần kiểm gói tải từ npm." |
| C | Docker hoặc mô hình lỗi, máy quá chậm | Phát lại lượt đã chạy (lệnh dưới), rồi mở trình xem | "Đây là phát lại lượt chạy ngày 22/12, không gọi mô hình." |
| D | Laptop hoặc máy chiếu không dùng được | Chiếu video từ USB, tua tới mốc cần xem | "Đây là video quay trước trên laptop của nhóm." Nói đúng ngày quay của bản đang chiếu. |

Lệnh phát lại (mức C), chạy khoảng 6 giây:

```powershell
py -3.14 -m experiments.demo_project bv-hard-1 A-LLM-X --project hard --replay --reports D:\demo\bao-ve --pace 0.03
```

Trình xem cho mức C: trong cửa sổ số 2 bấm Ctrl+C, rồi chạy `npm-agent view --reports D:\demo\bao-ve` và mở lượt `bv-hard-1`.

Video ở slide 22 không phát được: thoát trình chiếu, mở tệp video để sẵn ngoài màn hình nền; vẫn không được thì làm theo mục 4.5.

Mốc trong video đầy đủ `DACN_Nhom12_Demo.mp4` (quay 24 và 25/12, 13:57, không có tiếng):

| Mốc | Nội dung |
| --- | --- |
| 0:00 | Dự án cần kiểm |
| 1:00 | Xem mã nguồn |
| 1:53 | Cài công cụ |
| 2:31 | Tải gói về nhưng tắt script |
| 2:50 | Quét cả dự án |
| 4:02 | Xem công cụ đã đổi gì |
| 4:52 | Dùng trong CI |
| 5:14 | Người duyệt quyết định |
| 6:08 | Một dự án khác hẳn |
| 7:44 | Dự án của người khác |
| 8:47 | Dự án có gói độc |
| 11:08 | Bản cập nhật có lẫn gói độc |
| 12:21 | Một mẫu độc thật |
| 13:11 | Sandbox |

Bản ngắn 3 phút 34 giây: chiếu từ 8:47 đến 12:21 (dự án có gói độc và bản cập nhật có lẫn gói độc).

## 6. Lỗi thường gặp

| Màn hình báo | Nguyên nhân | Cách xử lý |
| --- | --- | --- |
| `npm-agent : The term 'npm-agent' is not recognized` | Cửa sổ chưa thêm PATH | Chạy lại dòng đầu ở mục 3, bước 3 |
| `doctor` báo `[!!] Docker đang chạy` | Docker Desktop chưa bật xong | Bật Docker, chờ 1 phút, chạy lại `doctor` |
| `doctor` báo `[!!] Ollama cục bộ` | Ollama chưa chạy | Mở ứng dụng Ollama từ Start, rồi chạy lại lệnh làm nóng |
| Bước đầu của agent đứng lâu (trên 40 giây) | Mô hình đã bị gỡ khỏi bộ nhớ | Chờ; lần sau nhớ làm nóng với `keep_alive` |
| `error: argument --project: expected one argument` | Thiếu mã lượt chạy sau `npm-agent demo` | Gõ lại `npm-agent demo hoi-dong-hard --project hard --reports $R` |
| `FileExistsError` | Mã lượt chạy đã dùng trong `$R` (ví dụ chạy lại đoạn 4.2) | Đổi mã, ví dụ `hoi-dong-hard-2` |
| `guard` báo lỗi tải gói | Không có Internet | Chuyển sang mức B |
| Chữ tiếng Việt lỗi khi `Get-Content` | Báo cáo tạo bằng bản cũ trước 20/12 | Thêm `-Encoding utf8`; báo cáo tạo bằng bản hiện tại đã có BOM |
| Kết luận khác video (ví dụ esbuild `R7_flow` thay cho `R7_risk`) | Mô hình dao động giữa các lần chạy | Nói thẳng: đã ghi trong hạn chế; luật vẫn chuyển người xem |

## 7. Sau buổi trình bày

1. Đưa dự án mẫu về trạng thái sạch (2 lệnh ở mục 3, phần tập, bước 4).
2. Đóng cửa sổ trình xem (Ctrl+C), tắt Docker Desktop.
3. Giữ lại `D:\demo\hoi-dong`: đây là bằng chứng của lượt chạy trước hội đồng.
