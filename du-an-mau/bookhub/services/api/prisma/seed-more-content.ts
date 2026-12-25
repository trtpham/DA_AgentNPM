/** Nhận xét, bài viết, tủ sách, sự kiện và câu hỏi bổ sung cho cửa hàng mẫu. Người và lời đều do dự án đặt ra. */

/** Nhận xét chung theo số sao, lời và điểm khớp nhau. */
export const COMMENTS: Record<number, string[]> = {
  5: [
    'Đọc một mạch từ chín giờ tối tới hai giờ sáng. Hôm sau đi làm muộn nhưng không tiếc.',
    'Mua lần thứ hai vì cuốn trước cho bạn mượn rồi không thấy trả.',
    'Bìa in đẹp, gáy chắc, mở phẳng được. Nội dung thì khỏi bàn.',
    'Đọc lại sau mười năm thấy thành một cuốn khác hẳn. Lần này hiểu nhân vật hơn.',
    'Gói hàng cẩn thận, góc sách không móp. Đã đọc xong trong hai tối.',
    'Mua tặng ba, ba đọc xong gọi điện kể lại cả chương cho nghe.',
    'Có đoạn phải gấp sách lại ngồi yên một lúc rồi mới đọc tiếp được.',
    'Câu chữ gọn, không thừa. Tôi gạch chân gần nửa cuốn.',
    'Định đọc vài trang cho dễ ngủ, cuối cùng thức luôn.',
    'Cả nhà chuyền tay nhau đọc. Giờ bìa đã có dấu cà phê của ba người.',
    'Lâu lắm mới có cuốn làm tôi quên mất điện thoại đang ở đâu.',
    'Đọc xong đi mua thêm ba cuốn nữa của cùng tác giả.',
    'Chữ to vừa, lề rộng, ghi chú thoải mái. Người lớn tuổi đọc cũng được.',
    'Tôi để cuốn này ở bàn làm việc, thỉnh thoảng mở đại một trang.',
    'Đặt buổi sáng, chiều hôm sau có. Đọc ngay trên xe về quê.',
    'Mười lăm trang cuối đọc rất chậm vì không muốn hết.',
    'Nhà sách xếp cuốn này vào đúng tủ tôi cần. Không có gợi ý đó chắc tôi bỏ qua.',
    'Con gái tôi mượn rồi mang lên trường, giờ cả nhóm bạn cùng đọc.',
    'Đã đọc bản khác, bản này in rõ và giấy đỡ chói hơn.',
    'Mua vì bìa đẹp, giữ lại vì nội dung.',
    'Tôi không hay viết nhận xét, nhưng cuốn này đáng để viết.',
    'Đọc trong lúc nằm viện, thấy thời gian trôi nhanh hơn.',
    'Lật tới trang nào cũng có câu muốn chép lại.',
    'Bạn cùng phòng thấy tôi cười một mình nên đòi mượn luôn.',
  ],
  4: [
    'Nội dung hay, khoảng ba mươi trang đầu hơi chậm, qua đoạn đó thì cuốn.',
    'Giấy hơi mỏng, nhìn thấy chữ mặt sau, bù lại sách nhẹ dễ mang theo.',
    'Đáng đọc. Trừ một sao vì chú thích để cuối sách, lật qua lật lại hơi mệt.',
    'Giao sớm hơn dự kiến một ngày. Sách tốt, chữ vừa mắt.',
    'Hợp để đọc trên tàu xe, mỗi chương vừa một chặng.',
    'Thích phần đầu hơn phần sau. Vẫn sẽ giới thiệu cho bạn.',
    'Có vài lỗi đánh máy nhỏ, không ảnh hưởng tới việc đọc.',
    'Cần đọc chậm. Tôi đọc hai lần mới thấy hết ý.',
    'Hộp hơi to so với sách nhưng nhờ vậy sách còn nguyên góc.',
    'Hay, nhưng nên có thêm một trang giới thiệu tác giả.',
    'Đọc được hơn nửa cuốn trong một chuyến bay. Phần còn lại để dành.',
    'Đúng như phần giới thiệu trên trang. Không hơn, không kém.',
    'Bìa ngoài đời màu trầm hơn trên màn hình một chút, tôi lại thích vậy.',
    'Sách hay mà gáy hơi cứng, phải ép vài lần mới mở phẳng.',
  ],
  3: [
    'Đọc được, nhưng tôi kỳ vọng nhiều hơn sau khi nghe bạn bè khen.',
    'Phần đầu hay, phần cuối hơi dài. Có thể tôi đọc chưa đúng lúc.',
    'Sách ổn, bìa bị xước nhẹ khi nhận. Nhà sách đã xin lỗi và tặng điểm.',
    'Không hợp gu của tôi lắm. Bạn nào thích nhịp chậm thì nên thử.',
    'Ý chính nằm ở vài chương, còn lại hơi lặp.',
    'Giao trễ một ngày so với hẹn. Nội dung thì ổn.',
    'Tôi bỏ dở giữa chừng, chắc năm sau thử lại.',
  ],
  2: [
    'Tôi đọc tới trang 80 thì dừng. Quá nhiều tên người, không theo nổi.',
    'Sách bị gấp mép mấy trang. Đã được đổi cuốn khác nhưng mất thêm bốn ngày.',
    'Chữ nhỏ quá so với mắt tôi. Mong có bản in khổ lớn.',
  ],
};

/** Nhận xét riêng theo thể loại, theo thứ tự thể loại trong seed.ts. Tất cả dành cho 4 và 5 sao. */
export const CATEGORY_COMMENTS: string[][] = [
  [
    'Hồi đi học chỉ biết trích đoạn, giờ đọc trọn mới thấy tiếc là không đọc sớm hơn.',
    'Tiếng Việt trong cuốn này đẹp quá, đọc thành tiếng nghe càng hay.',
    'Mẹ tôi kể ngày xưa phải chép tay để đọc. Mua về hai mẹ con đọc chung.',
    'Chú thích từ cổ đủ dùng, không phải tra điện thoại.',
    'Đọc xong thấy nhớ quê, dù quê tôi không giống trong truyện.',
  ],
  [
    'Bản dịch trôi, không bị cảm giác dịch từng chữ.',
    'Tên nhân vật nhiều nhưng có bảng tên ở đầu sách nên đỡ rối.',
    'Kinh điển mà không khó đọc như tôi sợ.',
    'Đọc sách rồi xem lại phim, thấy phim bỏ mất nhiều đoạn hay.',
    'Tôi đọc mỗi tối một chương, mất đúng sáu tuần. Đáng.',
  ],
  [
    'Bé nhà tôi bắt đọc đi đọc lại chương đầu tới mức thuộc.',
    'Mua cho con mà ba đọc trước mất.',
    'Con trai tám tuổi tự đọc hết, lần đầu tiên đọc một cuốn dày như vậy.',
    'Đọc cho lớp chủ nhiệm nghe mỗi thứ Sáu, cả lớp im phăng phắc.',
    'Tranh ít nhưng truyện hay nên bé không đòi tranh nữa.',
  ],
  [
    'Làm thử một việc trong sách suốt ba tuần, thấy có khác thật.',
    'Nhiều ví dụ là chuyện nước ngoài, nhưng áp dụng được.',
    'Đọc mỗi sáng năm trang trước khi mở máy tính.',
    'Mua thêm hai cuốn cho hai bạn trong nhóm.',
    'Ít hô hào, nhiều việc làm được ngay.',
  ],
  [
    'Có bản đồ kèm theo nên dễ hình dung hơn hẳn.',
    'Dạy sử mười năm rồi mà vẫn gạch được nhiều chỗ mới.',
    'Phần chú dẫn nguồn kỹ, muốn tra tiếp thì có đường.',
    'Đọc cùng ông nội, ông kể thêm những chuyện sách không có.',
  ],
  [
    'Giải thích được cho con gái lớp sáu bằng đúng ví dụ trong sách.',
    'Hình vẽ rõ, có chỗ nhìn hình là hiểu luôn.',
    'Tối đọc xong ra sân nhìn trời một lúc lâu.',
    'Không cần giỏi lý, chỉ cần chịu đọc chậm.',
  ],
  [
    'Cả nhóm đọc chung mỗi tuần một chương, họp xong là sửa mã luôn.',
    'Ví dụ cũ nhưng ý thì không cũ.',
    'Thuật ngữ có kèm tiếng Anh trong ngoặc, tra cứu tiện.',
    'Đọc chương ba xong tôi xóa mất hai trăm dòng mã của chính mình.',
    'Nên có một cuốn ở phòng làm việc để cãi nhau cho có căn cứ.',
  ],
  [
    'Không bày cách làm giàu nhanh, và đó là điểm tôi thích.',
    'Biểu đồ in rõ, số liệu có ghi nguồn.',
    'Mở quán được hai năm mới đọc. Giá mà đọc trước.',
    'Đọc song song với tin tức mỗi sáng thấy dễ hiểu hơn hẳn.',
  ],
  [
    'Mỗi ngày đọc một đoạn, có hôm nghĩ cả ngày về đúng một câu.',
    'Lời giảng gọn, để chỗ cho mình tự nghĩ.',
    'Câu lạc bộ của chúng tôi cãi nhau ba buổi vì chương hai.',
    'Khó, nhưng khó một cách dễ chịu.',
  ],
];

export const MORE_POSTS: { title: string; excerpt: string; body: string; daysAgo: number }[] = [
  {
    title: 'Danh mục tăng lên gần 300 đầu sách',
    excerpt: 'Hơn hai trăm cuốn vừa lên kệ, từ thơ Hồ Xuân Hương tới giáo trình giải thuật.',
    body: 'Tháng này nhà sách nhập thêm 217 đầu sách. Văn học Việt Nam và văn học nước ngoài chiếm gần một nửa.\n\nChúng tôi chọn theo ba câu hỏi: có người trong cửa hàng đã đọc chưa, có bản in rõ ràng chưa, và có viết nổi một câu thật về nó không. Cuốn nào không trả lời được thì để lại đợt sau.\n\nBạn xem hàng mới ở trang Sách, sắp xếp theo "Mới nhất".',
    daysAgo: 1,
  },
  {
    title: 'Bộ ba trinh thám cho kỳ nghỉ dài',
    excerpt: 'Một cuốn biết trước hung thủ, một cuốn không ai xuống tàu được, một cuốn không còn ai.',
    body: 'Phía sau nghi can X cho biết ai giết người ngay từ đầu. Cái hay là bạn vẫn bị lừa.\n\nÁn mạng trên chuyến tàu tốc hành Phương Đông nhốt mười ba hành khách và một thám tử trong một toa tàu kẹt tuyết.\n\nVà rồi chẳng còn ai không có thám tử. Nên đọc lúc trong nhà còn người thức.',
    daysAgo: 5,
  },
  {
    title: 'Đọc truyện cho con: năm điều chúng tôi học được',
    excerpt: 'Ghi lại sau hai năm tổ chức buổi kể chuyện tối thứ Bảy.',
    body: 'Đọc chậm hơn bạn nghĩ. Trẻ cần thời gian nhìn tranh.\n\nĐừng bỏ những từ khó. Nói luôn nghĩa rồi đọc tiếp, lần sau các bạn sẽ nhớ.\n\nDừng ở chỗ hay nhất. Hôm sau sẽ có người nhắc bạn đọc.\n\nCho bé lật trang. Bé sẽ tự giữ nhịp.\n\nĐọc lại cuốn cũ không phải là lười. Mỗi lần nghe lại, trẻ hiểu thêm một lớp.',
    daysAgo: 13,
  },
  {
    title: 'Phía sau quầy: một ngày đóng gói 60 đơn',
    excerpt: 'Từ lúc in phiếu tới lúc xe lấy hàng, một cuốn sách đi qua mấy bàn tay?',
    body: 'Bảy giờ rưỡi, kho in phiếu nhặt sách theo khu kệ để đi một vòng là đủ.\n\nMỗi cuốn được lau bìa, kiểm gáy và lật nhanh xem có trang nào dính không. Sách bìa cứng bọc hai lớp giấy, góc chèn bìa các tông.\n\nMười sáu giờ xe tới. Đơn nào in phiếu sau mười lăm giờ thì đi chuyến hôm sau.\n\nĐơn có gói quà thì gói tay, nên hay chậm hơn nửa buổi. Mong bạn thông cảm.',
    daysAgo: 17,
  },
  {
    title: 'Nên đọc cuốn nào của Dostoevsky trước',
    excerpt: 'Ba người trong nhà sách có ba câu trả lời.',
    body: 'Chị Hà chọn Tội ác và hình phạt vì có vụ án kéo đi, không sợ bỏ dở.\n\nAnh Bảo chọn Chàng ngốc vì nhân vật chính dễ thương nhất trong các truyện của ông.\n\nNgười viết bài này chọn Anh em nhà Karamazov, nhưng khuyên bạn đừng nghe theo nếu đang bận.\n\nCả ba đồng ý một điều: chép tên nhân vật ra giấy trong năm mươi trang đầu.',
    daysAgo: 26,
  },
  {
    title: 'Thẻ thành viên và cách tính điểm',
    excerpt: 'Mỗi 10.000 đ tiền sách được 1 điểm. Hạng cao nhân thêm.',
    body: 'Điểm cộng khi đơn đã giao, không cộng lúc đặt. Trả hàng thì điểm của phần trả bị trừ lại.\n\nHạng tính theo tiền sách trong mười hai tháng gần nhất: Bạc, Vàng rồi Kim cương. Xem hạng của bạn ở trang Tài khoản.\n\nMỗi điểm đổi được 100 đ khi thanh toán, dùng cùng lúc với mã giảm giá.',
    daysAgo: 42,
  },
  {
    title: 'Mười hai cuốn cho mười hai tháng',
    excerpt: 'Một danh sách vừa sức: tháng bận đọc cuốn mỏng, tháng nghỉ đọc cuốn dày.',
    body: 'Tháng Giêng: Thương nhớ mười hai, đọc đúng chương tháng Giêng.\nTháng Hai: Việt Nam phong tục, vì Tết còn chưa hết.\nTháng Ba: Đời sống bí ẩn của cây.\nTháng Tư: Nỗi buồn chiến tranh.\nTháng Năm: Mùa xuân vắng lặng.\nTháng Sáu: Totto-chan bên cửa sổ.\nTháng Bảy: Chúa tể những chiếc nhẫn, mang theo khi đi biển.\nTháng Tám: Rừng Na Uy.\nTháng Chín: Những tấm lòng cao cả.\nTháng Mười: Truyền kỳ mạn lục.\nTháng Mười một: Thầy giáo trong Sống mòn.\nTháng Mười hai: Xứ tuyết.',
    daysAgo: 48,
  },
  {
    title: 'Vì sao bìa sách ở BookHub trông giống tranh in gỗ',
    excerpt: 'Mỗi cuốn một cảnh, một bộ màu, không cuốn nào trùng cuốn nào.',
    body: 'Chúng tôi không dùng ảnh bìa của nhà xuất bản. Bìa trên trang được vẽ riêng, lấy ý từ tranh in khắc gỗ: mảng phẳng, ít màu, có hạt giấy.\n\nBa mươi bộ màu và hơn ba mươi cảnh. Con tàu cho Anna Karenina, bàn cờ cho Alice, cây xương rồng cho Xứ Cát.\n\nBìa thật khi nhận hàng có thể khác. Bạn hỏi ở mục Hỏi đáp của từng cuốn để xin ảnh chụp.',
    daysAgo: 60,
  },
  {
    title: 'Học lập trình bằng sách giấy còn hợp lý không',
    excerpt: 'Còn, nếu chọn đúng loại sách.',
    body: 'Tài liệu của thư viện nên đọc trên mạng vì đổi từng tháng. Sách giấy hợp với thứ đổi chậm: giải thuật, thiết kế, cách làm việc với người khác.\n\nMã sạch, Tái cấu trúc mã nguồn và Tháng người thần thoại nằm trong nhóm đó. Cuốn cuối in lần đầu năm 1975.\n\nMột mẹo nhỏ: gõ lại ví dụ thay vì chép. Sai đâu nhớ đó.',
    daysAgo: 71,
  },
  {
    title: 'Sách cũ của bạn đi đâu sau buổi đổi sách',
    excerpt: 'Lần trước còn lại 46 cuốn, và đây là nơi chúng tới.',
    body: 'Buổi đổi sách tháng Chín nhận 212 cuốn, đổi được 166 cuốn.\n\nTrong 46 cuốn còn lại, 31 cuốn thiếu nhi đã gửi tới tủ sách của một trường tiểu học, 9 cuốn vào kệ đọc tại chỗ ở tầng 2. Sáu cuốn mốc nặng thì đành bỏ.\n\nBuổi tới vào đầu năm sau, xem ở trang Sự kiện.',
    daysAgo: 88,
  },
];

export const MORE_COLLECTIONS: [string, string, string, [string, string][]][] = [
  ['Trinh thám đọc trong đêm', 'dong-muc', 'Sáu vụ án, xếp từ nhẹ tới nặng. Cuốn cuối nên đọc ban ngày.', [
    ['Những cuộc phiêu lưu của Sherlock Holmes', 'Mỗi tối một vụ.'],
    ['Emil và các thám tử', 'Cho người đọc cùng con.'],
    ['Án mạng trên chuyến tàu tốc hành Phương Đông', 'Cái kết được nhắc nhiều nhất.'],
    ['Phía sau nghi can X', 'Biết hung thủ mà vẫn bị lừa.'],
    ['Và rồi chẳng còn ai', 'Đọc lúc nhà còn người thức.'],
    ['Bạch dạ hành', 'Dài, tối, để cuối.'],
  ]],
  ['Thơ để trên bàn', 'chim', 'Mở trang nào cũng được, đọc một bài rồi gấp lại.', [
    ['Truyện Kiều', 'Đọc to mới hay.'],
    ['Thơ thơ', 'Cho ngày thấy thời gian đi nhanh.'],
    ['Lửa thiêng', 'Cho ngày mưa.'],
    ['Lỡ bước sang ngang', 'Cho ngày nhớ quê.'],
    ['Thơ Hồ Xuân Hương', 'Cho ngày cần cười.'],
    ['Góc sân và khoảng trời', 'Đọc cùng con.'],
    ['Thi nhân Việt Nam', 'Khi muốn đọc hết cả nhóm.'],
  ]],
  ['Đi xa mà ngồi nhà', 'thuyen', 'Rừng, biển, sa mạc và núi tuyết.', [
    ['Vòng quanh thế giới trong 80 ngày', 'Ghé cả Sài Gòn.'],
    ['Đảo giấu vàng', 'Có bản đồ kho báu.'],
    ['Hai vạn dặm dưới biển', 'Đáy biển năm 1870.'],
    ['Tiếng gọi nơi hoang dã', 'Lạnh nhất tủ này.'],
    ['Hương rừng Cà Mau', 'Xuồng ba lá và cá sấu.'],
    ['Sông Đà', 'Bảy mươi ba con thác.'],
    ['Chúa tể những chiếc nhẫn', 'Chuyến đi dài nhất.'],
  ]],
  ['Sách kinh doanh không dạy làm giàu nhanh', 'kinh-te', 'Bảy cuốn nói thật về tiền, về rủi ro và về lúc suýt phá sản.', [
    ['Tâm lý học về tiền', 'Bắt đầu từ đây.'],
    ['Gã nghiện giày', 'Năm nào cũng suýt đóng cửa.'],
    ['Khởi nghiệp tinh gọn', 'Đọc trước khi thuê mặt bằng.'],
    ['Nhà đầu tư thông minh', 'Đọc chậm chương 8 và 20.'],
    ['Thiên nga đen', 'Để bớt tự tin.'],
    ['Cú hích', 'Vì sao ta chọn dở.'],
    ['Vì sao các quốc gia thất bại', 'Nhìn rộng ra.'],
  ]],
  ['Mười năm đi làm, đọc lại từ đầu', 'ky-nang', 'Cho người giỏi việc mà mệt.', [
    ['Hướng nội', 'Nếu bạn hay về sớm.'],
    ['Làm ra làm chơi ra chơi', 'Lấy lại hai giờ mỗi sáng.'],
    ['Phép lạ của sự tỉnh thức', 'Rửa bát để rửa bát.'],
    ['Ikigai', 'Nhẹ, đọc cuối tuần.'],
    ['Huyền thoại Sisyphe', 'Khi tuần nào cũng giống tuần nào.'],
    ['Nam Hoa kinh', 'Cây vô dụng nên sống lâu.'],
  ]],
  ['Hiểu miền Nam qua sáu cuốn', 'rung', 'Từ địa chí triều Nguyễn tới truyện ngắn hôm nay.', [
    ['Gia Định thành thông chí', 'Tài liệu gốc.'],
    ['Lịch sử khẩn hoang miền Nam', 'Kênh, ruộng và thuế.'],
    ['Sài Gòn năm xưa', 'Vì sao đường này tên vậy.'],
    ['Đất rừng phương Nam', 'Qua mắt một cậu bé.'],
    ['Hương rừng Cà Mau', 'Người và thú.'],
    ['Cánh đồng bất tận', 'Sông nước bây giờ.'],
  ]],
  ['Khoa học kể bằng chuyện', 'khoa-hoc', 'Không cần nhớ công thức nào.', [
    ['Lược sử vạn vật', 'Vui nhất tủ.'],
    ['Feynman, chuyện thật như đùa', 'Nhà vật lý mở khóa két.'],
    ['Định lý cuối cùng của Fermat', 'Bảy năm trên gác.'],
    ['Cuộc đời bất tử của Henrietta Lacks', 'Khoa học nợ một gia đình.'],
    ['Đời sống bí ẩn của cây', 'Đi công viên sẽ khác.'],
    ['Giai điệu bí ẩn', 'Vũ trụ kể bằng văn đẹp.'],
  ]],
  ['Mười cuốn hay bị bỏ dở', 'triet-hoc', 'Kèm lời khuyên của người đã đọc xong.', [
    ['Chiến tranh và hòa bình', 'Bỏ qua các đoạn bàn về lịch sử ở lần đầu.'],
    ['Âm thanh và cuồng nộ', 'Đọc tóm tắt chương một trước, không xấu hổ.'],
    ['Trăm năm cô đơn', 'Lật cây gia phả liên tục.'],
    ['Hồng lâu mộng', 'Mỗi hồi một bữa trà.'],
    ['Nhập môn giải thuật', 'Không ai đọc từ đầu tới cuối.'],
    ['Phê phán lý tính thuần túy', 'Tìm một nhóm.'],
    ['Tư bản thế kỷ 21', 'Đọc phần mở đầu và kết luận.'],
    ['Đại Việt sử ký toàn thư', 'Chọn một đời vua.'],
    ['Zarathustra đã nói như thế', 'Đọc như đọc thơ.'],
    ['Biên niên ký chim vặn dây cót', 'Đừng cố giải thích cái giếng.'],
  ]],
];

/** Cùng khuôn với EVENTS trong seed-content.ts. */
export const MORE_EVENTS: [string, string, number, number, number, number, number, string, string, string | null, string, string][] = [
  ['Tối thơ Nguyễn Bính và đàn bầu', 'Trò chuyện', 7, 19, 90, 60, 44, 'Tầng 2, nhà sách BookHub', 'thuyen', 'Lỡ bước sang ngang', 'Đọc mười bài thơ quê, có đàn bầu đệm.', 'Bạn nào thuộc bài nào thì lên đọc bài ấy, không cần đăng ký trước.\n\nPhần đàn khoảng ba mươi phút, phần còn lại là chuyện trò.'],
  ['Phá một vụ án trong một tiếng', 'Câu lạc bộ', 14, 19, 75, 36, 36, 'Tầng 2, nhà sách BookHub', 'luoi-le', 'Án mạng trên chuyến tàu tốc hành Phương Đông', 'Sáu nhóm, một hồ sơ vụ án giả, một đồng hồ.', 'Mỗi nhóm nhận cùng một hồ sơ: lời khai, sơ đồ phòng và ba vật chứng. Nhóm nào nộp lời giải đúng sớm nhất được chọn sách.\n\nĐã kín chỗ. Bạn bật nhắc để biết khi có người trả chỗ.'],
  ['Kể chuyện tối thứ Bảy: Chuyện con mèo dạy hải âu bay', 'Cho bạn nhỏ', 18, 18, 60, 40, 12, 'Tầng 2, nhà sách BookHub', 'chim', 'Chuyện con mèo dạy hải âu bay', 'Đọc ba chương đầu, rồi các bạn vẽ chú mèo Zorba.', 'Dành cho bạn từ 5 tuổi. Người lớn ngồi hàng ghế sau.\n\nGiấy và bút màu có sẵn.'],
  ['Mười lăm phút với một nhà thiết kế bìa', 'Trò chuyện', 27, 15, 60, 50, 8, 'Trực tuyến, liên kết gửi qua thông báo', 'cham-tron', null, 'Vì sao bìa sách ở đây trông như tranh in gỗ, và cách chọn ba màu.', 'Phần đầu xem quá trình vẽ một bìa từ câu tóm tắt tới bản in.\n\nPhần sau người xem gửi tên một cuốn sách, bìa được phác ngay tại chỗ.'],
  ['Đọc chung Sống mòn', 'Đọc chung', 34, 19, 90, 24, 5, 'Tầng 2, nhà sách BookHub', 'cua-so', 'Sống mòn', 'Bốn buổi, mỗi buổi năm chương.', 'Buổi đầu chỉ cần đọc trước hai mươi trang.\n\nAi từng đi dạy thì mang theo một chuyện của mình.'],
  ['Hỏi đáp về đầu tư cho người mới có lương', 'Trò chuyện', -9, 19, 90, 80, 71, 'Trực tuyến, liên kết gửi qua thông báo', 'kinh-te', 'Tâm lý học về tiền', 'Không giới thiệu mã nào, chỉ nói về thói quen.', 'Câu hỏi được hỏi nhiều nhất: nên để dành bao nhiêu tháng chi tiêu. Bản ghi đã gửi cho người đăng ký.'],
  ['Hội sách mùa thu ở sân trước', 'Đổi sách', -52, 9, 480, 200, 188, 'Sân trước nhà sách BookHub', 'thieu-nhi', null, 'Hai mươi bàn sách, một góc sửa gáy sách miễn phí.', 'Cảm ơn 188 bạn đã tới dù trời mưa buổi chiều. Góc sửa gáy sách nhận 63 cuốn.'],
  ['Câu lạc bộ viết mã: tái cấu trúc một hàm 300 dòng', 'Câu lạc bộ', -38, 18, 90, 25, 25, 'Tầng 2, nhà sách BookHub', 'tin-hoc', 'Tái cấu trúc mã nguồn', 'Cả phòng cùng sửa một hàm có thật.', 'Hàm 300 dòng còn 11 hàm nhỏ, mất đúng 80 phút. Bản trước và sau đã gửi qua thông báo.'],
];

export const MORE_QUESTIONS: [string, string, string | null, number][] = [
  ['Harry Potter và Hòn đá Phù thủy', 'Bé 8 tuổi đọc được chưa ạ?', 'Nhiều bạn 8 tuổi đọc được nếu có người lớn đọc cùng vài chương đầu. Từ 9, 10 tuổi thì tự đọc thoải mái ạ.', 3],
  ['Tam thể', 'Có cần giỏi vật lý mới hiểu không shop?', 'Không cần ạ. Đoạn nào khó thì truyện có giải thích, bạn cứ đọc lướt cũng theo được mạch.', 7],
  ['Chúa tể những chiếc nhẫn', 'Bản này đủ ba phần hay chỉ phần một?', 'Đủ ba phần trong một cuốn, có bản đồ gấp ở cuối ạ.', 11],
  ['Nhập môn giải thuật', 'Mã giả trong sách viết kiểu nào? Có lời giải bài tập không?', 'Mã giả đánh số từ 1, đọc quen sau vài trang. Sách không kèm lời giải bài tập ạ.', 14],
  ['Tâm lý học về tiền', 'Sách có nói về thị trường Việt Nam không?', 'Ví dụ là của Mỹ ạ. Phần nói về thói quen thì dùng ở đâu cũng được.', 5],
  ['Đạo đức kinh', 'Có in chữ Hán kèm không ạ?', 'Có nguyên văn chữ Hán, phiên âm, dịch nghĩa và lời giảng cho cả 81 chương ạ.', 22],
  ['Totto-chan bên cửa sổ', 'Bản này có tranh của Iwasaki Chihiro không?', 'Bản này chỉ có vài tranh đen trắng ạ. Nhà sách sẽ báo khi có bản tranh màu.', 9],
  ['Phía sau nghi can X', 'Mình xem phim rồi thì còn đáng đọc không?', 'Vẫn đáng ạ. Phần suy nghĩ của thầy Ishigami trong sách dài và rõ hơn phim nhiều.', 16],
  ['Thương nhớ mười hai', 'Khổ chữ có to không ạ, mua cho mẹ 68 tuổi.', 'Chữ cỡ 12, dòng thưa. Nếu mẹ hay mỏi mắt thì mình có thể chụp một trang gửi bạn xem trước ạ.', 6],
  ['Hoàng tử bé', 'Có bìa cứng không shop?', 'Hiện chỉ có bìa mềm tay gập ạ.', 40],
  ['Bố già', 'Sách có giống phim không ạ?', 'Khoảng hai phần ba giống phần một, phần còn lại là tuổi trẻ của Don Vito, phim đưa vào phần hai ạ.', 18],
  ['Thiết kế hệ thống dữ liệu chuyên sâu', 'Mới đi làm một năm đọc có quá sức không?', 'Bạn đọc phần một trước, dừng lại vài tháng rồi quay lại phần hai. Nhiều bạn trong câu lạc bộ đi theo cách đó ạ.', 20],
  ['Đọc sách như một nghệ thuật', 'Cuốn này với sách dạy đọc nhanh khác nhau thế nào?', 'Sách này dạy đọc kỹ và đọc có mục đích, chỉ một chương nói về đọc lướt ạ.', 33],
  ['Nhật ký Anne Frank', 'Đây là bản đầy đủ hay bản rút gọn ạ?', 'Bản đầy đủ, có phần giới thiệu về các lần biên tập trước đây ạ.', 28],
  ['Bạch dạ hành', 'Sách dày vậy có dễ bung gáy không?', 'Gáy khâu chỉ nên mở nhiều vẫn chắc ạ. Bạn tránh bẻ ngược hẳn về sau là được.', 13],
  ['Việt Nam sử lược', 'Bản này có chú thích năm dương lịch không ạ?', 'Có ghi năm dương lịch trong ngoặc sau mỗi niên hiệu ạ.', 44],
  ['Lược sử thế giới', 'Cho bé lớp 5 đọc hè được không?', 'Rất hợp ạ, 40 chương ngắn, mỗi tối một chương là vừa hết hơn một tháng hè.', 25],
  ['Mã sạch', 'Có bản nào dùng TypeScript không shop?', 'Hiện nhà sách chưa có bản đó ạ.', 37],
  ['Kiến trúc sạch', 'Nên đọc cuốn này trước hay Thiết kế hướng miền trước ạ?', null, 1],
  ['Xứ Cát', 'Khi nào có tập tiếp theo ạ?', null, 2],
  ['Truyện cổ Grimm', 'Truyện có đoạn nào đáng sợ cho bé 4 tuổi không?', null, 1],
  ['Sapiens: Lịch sử bằng tranh', 'Có bán cả bộ không shop?', null, 3],
  ['Tắt đèn', 'Bản này có kèm bài phân tích để học thi không?', null, 1],
];

export const MORE_MESSAGES: { from: number; topic: string; body: string; reply?: string }[] = [
  { from: 20, topic: 'Đơn hàng', body: 'Tôi muốn đổi địa chỉ nhận của đơn vừa đặt sáng nay sang cơ quan, được không?' },
  { from: 23, topic: 'Hợp tác', body: 'Trường chúng tôi cần 40 cuốn Dế Mèn phiêu lưu ký cho lễ khai giảng, nhà sách có giá riêng không?', reply: 'Chào chị, đơn từ 30 cuốn được giảm 18%. Em đã gửi báo giá qua email, chị xem giúp em nhé.' },
  { from: 31, topic: 'Sản phẩm', body: 'Shop có nhập sách chữ to cho người lớn tuổi không?' },
  { from: 35, topic: 'Góp ý', body: 'Phần dạo nhà sách 3D rất vui, con tôi tìm được cuốn Matilda ở đó.', reply: 'Cảm ơn anh và bạn nhỏ. Chúng em sẽ xếp thêm kệ thiếu nhi.' },
  { from: 42, topic: 'Đơn hàng', body: 'Sách nhận bị ướt một góc, tôi gửi ảnh vào đâu?' , reply: 'Chào anh, anh mở đơn hàng, chọn "Yêu cầu trả hàng" với lý do sách hỏng. Bên em gửi cuốn mới ngay, không cần gửi lại cuốn cũ.' },
  { from: 51, topic: 'Góp ý', body: 'Mong có thêm sách nói, đi xe buýt nghe rất tiện.' },
];

/** [khách, phút trước, lời, nhân viên?] */
export const MORE_CHATS: [number, number, string, boolean?][] = [
  [14, 320, 'Shop ơi, cuốn Xứ Cát còn hàng không ạ?'],
  [14, 316, 'Dạ còn ạ, đặt trước 15 giờ là đi trong hôm nay.', true],
  [14, 312, 'Mình đặt rồi nhé, cảm ơn shop.'],
  [22, 95, 'Cho mình hỏi mua 5 cuốn khác nhau có được giảm không?'],
  [22, 91, 'Dạ giảm 5% khi mua từ 5 cuốn cùng một tên sách. 5 cuốn khác nhau thì bạn nhập mã GIANGSINH lợi hơn ạ.', true],
  [27, 18, 'Sách tặng sinh nhật cho bé trai 10 tuổi thì chọn gì ạ?'],
  [33, 7, 'Đơn của mình báo đang giao mà chưa thấy ai gọi.'],
];

export const MORE_FAMILY = ['Phan', 'Võ', 'Trương', 'Đinh', 'Lý', 'Dương', 'Mai', 'Hồ', 'Tạ', 'Cao'];
export const MORE_GIVEN = ['Bảo Trân', 'Tuấn Kiệt', 'Thảo Nguyên', 'Minh Khôi', 'Diệu Linh', 'Quang Huy', 'Yến Nhi', 'Trung Hiếu', 'Kim Ngân', 'Nhật Minh', 'Tường Vy', 'Hoàng Phúc', 'Mai Chi', 'Đăng Khoa', 'Bích Ngọc', 'Xuân Trường', 'Thùy Dung', 'Việt Anh', 'Hồng Nhung', 'Công Thành', 'Thanh Trúc', 'Hữu Nghĩa', 'Cẩm Tú', 'Văn Toàn'];
export const MORE_STREETS = ['Cách Mạng Tháng Tám', 'Võ Văn Tần', 'Nguyễn Đình Chiểu', 'Phan Xích Long', 'Hoàng Diệu', 'Lê Duẩn', 'Kim Mã', 'Bạch Đằng', 'Nguyễn Văn Cừ', 'Phan Đình Phùng'];
export const MORE_PROVINCES = ['HCM', 'HCM', 'HCM', 'HN', 'HN', 'HN'];
