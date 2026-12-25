/**
 * Phần sách bổ sung của danh mục mẫu. Mỗi dòng là một cuốn:
 * tên | tác giả | thể loại | năm in đầu | số trang | giá (nghìn đồng) | một câu tóm tắt | giới thiệu | hợp với ai | nhãn sở thích
 * Thứ tự thể loại và nghĩa của nhãn giống seed.ts và seed-books.ts.
 */
const LINES = `
Giông tố|Vũ Trọng Phụng|0|1936|420|112|Nghị Hách, tiền và quyền ở nông thôn thời thuộc địa.|Một vụ cưỡng bức bên đường kéo theo cả một dây người: quan huyện, nhà báo, nghị viên, ông đồ. Nghị Hách là một trong những nhân vật phản diện đáng nhớ nhất của văn học trước 1945.|Người đã đọc Số đỏ và muốn thấy mặt nghiêm hơn của tác giả.|pbD
Vỡ đê|Vũ Trọng Phụng|0|1936|360|98|Mùa nước lớn và những người giữ đê.|Con đê sắp vỡ, dân phu bị bắt đi hộ đê, còn trên tỉnh các quan vẫn họp. Tiểu thuyết in dài kỳ cùng năm với Số đỏ và Giông tố.|Người thích truyện xã hội có nhịp báo chí.|bsD
Kỹ nghệ lấy Tây|Vũ Trọng Phụng|0|1934|160|62|Phóng sự về những người đàn bà ở Thị Cầu.|Tác giả đi thực tế quanh các trại lính lê dương ở Bắc Ninh và ghi lại lời kể của những người coi hôn nhân như một nghề. Văn ngắn, tỉnh, đôi khi rất buồn cười.|Người thích phóng sự và muốn biết báo chí thập niên 1930 viết thế nào.|csM
Cơm thầy cơm cô|Vũ Trọng Phụng|0|1936|150|58|Đời sống của người đi ở tại Hà Nội.|Nhà báo giả làm người tìm việc để vào chợ người, nghe chuyện của các anh bếp, chị sen. Bốn phần ngắn, đọc trong một buổi.|Người muốn nhìn Hà Nội cũ từ gác bếp.|bsM
Sống mòn|Nam Cao|0|1956|340|96|Những thầy giáo nghèo ở một trường tư ngoại ô.|Thứ, San và Oanh dạy học, chung bữa cơm và tính toán từng đồng. Nam Cao viết xong năm 1944 nhưng sách chỉ được in sau khi ông mất.|Người đi làm vài năm và thấy mình đang lặp lại.|bsDL
Đôi mắt|Nam Cao|0|1948|180|60|Truyện ngắn về cách một nhà văn nhìn người dân quê.|Hoàng và Độ cùng nhìn một làng kháng chiến mà thấy hai làng khác nhau. Tập này gom các truyện viết sau năm 1945.|Người đã đọc Chí Phèo và Lão Hạc.|sD
Việc làng|Ngô Tất Tố|0|1940|190|64|Hủ tục ở đình làng Bắc Bộ, kể bằng những chuyện có thật.|Một miếng thịt ở đình cũng đủ làm một gia đình khánh kiệt. Mười mấy thiên phóng sự ngắn, viết bởi người lớn lên ở đúng những ngôi làng ấy.|Người thích phong tục học mà ngại sách nghiên cứu.|shM
Lều chõng|Ngô Tất Tố|0|1939|460|118|Đường đi thi của một nho sinh cuối thời khoa cử.|Vân Hạc giỏi mà vẫn trượt vì một chữ phạm húy. Tác giả từng đi thi Hương nên tả trường thi tới từng cái lều, từng ống quyển.|Người tò mò về thi cử thời xưa.|hsD
Gió đầu mùa|Thạch Lam|0|1937|170|58|Tập truyện ngắn đầu tay, nhẹ và ấm.|Hai chị em lén đem chiếc áo bông cũ cho cô bạn nghèo khi trời trở rét. Truyện của Thạch Lam ít sự kiện, đọc xong nhớ mùi và nhớ lạnh.|Người muốn đọc một truyện trước khi ngủ.|nbM
Nắng trong vườn|Thạch Lam|0|1938|180|60|Những mối tình thoáng qua và những buổi trưa vắng.|Tập truyện thứ hai của Thạch Lam, trong đó có Hai đứa trẻ ở lần in đầu. Hợp đọc chậm, mỗi ngày một truyện.|Người thích văn xuôi gần với thơ.|nbM
Sông Đà|Nguyễn Tuân|0|1960|260|84|Tùy bút về con sông dữ và những người lái đò Tây Bắc.|Có bài Người lái đò Sông Đà với bảy mươi ba con thác. Nguyễn Tuân tả đá, nước và tay lái như tả một trận đánh.|Người thích câu chữ cầu kỳ và thích núi.|psD
Chùa Đàn|Nguyễn Tuân|0|1946|140|56|Một ấp rượu, một cây đàn và tiếng hát ả đào.|Chuyện ma mị nhất của Nguyễn Tuân: cây đàn làm từ nắp ván thôi, ai đánh lên thì chết. Mỏng, lạ và khó quên.|Người thích truyện kỳ ảo Việt Nam.|pD
Đoạn tuyệt|Nhất Linh|0|1935|300|88|Cô Loan giữa nếp nhà cũ và lối sống mới.|Loan có học, về làm dâu một nhà phú hộ và bị xử như món đồ đã mua. Phiên tòa cuối truyện là chỗ người đọc thời ấy tranh cãi nhiều nhất.|Người quan tâm tới chuyện phụ nữ và gia đình.|bsM
Bướm trắng|Nhất Linh|0|1939|280|86|Một chàng trai tưởng mình sắp chết vì lao phổi.|Trương nghe bác sĩ báo tin dữ rồi sống buông thả, yêu và biển thủ, cho tới khi biết mình có thể không chết. Tiểu thuyết tâm lý sớm và sắc của văn học Việt Nam.|Người thích Dostoevsky mà muốn một cuốn ngắn, thuần Việt.|bsD
Hồn bướm mơ tiên|Khái Hưng|0|1933|160|58|Chuyện tình dưới bóng chùa Long Giáng.|Ngọc lên chùa nghỉ hè và mến chú tiểu Lan, rồi dần đoán ra chú tiểu là con gái. Cuốn tiểu thuyết đầu tiên của Tự lực văn đoàn.|Người muốn một truyện tình trong trẻo.|nbM
Nửa chừng xuân|Khái Hưng|0|1934|330|92|Mai và cái giá của lòng tự trọng.|Mai yêu Lộc nhưng mẹ Lộc không nhận cô vì khác giai tầng. Cô nuôi con, nuôi em và từ chối quay lại làm lẽ.|Người thích nhân vật nữ cứng cỏi.|bpM
Tố Tâm|Hoàng Ngọc Phách|0|1925|140|54|Mối tình dang dở mở đầu tiểu thuyết tâm lý Việt Nam.|Đạm Thủy đã có hôn ước, Tố Tâm phải lấy chồng theo ý mẹ. Sách bán hết ngay khi ra và gây tranh cãi suốt nhiều năm.|Người muốn biết tiểu thuyết quốc ngữ bắt đầu ra sao.|bM
Bước đường cùng|Nguyễn Công Hoan|0|1938|240|72|Anh Pha mất ruộng vào tay Nghị Lại.|Một vụ kiện nhỏ, một văn tự vay nợ và một người không biết chữ. Tác giả viết xong trong nửa tháng, sách ra ít lâu thì bị cấm.|Người đã đọc Tắt đèn và muốn đọc tiếp.|bpM
Truyện Tây Bắc|Tô Hoài|0|1953|200|68|Ba truyện viết sau tám tháng sống ở miền núi.|Có Vợ chồng A Phủ, chuyện cô Mị bị bắt làm dâu gạt nợ ở Hồng Ngài. Tô Hoài ghi được tiếng sáo, tiếng khèn và cái lạnh trên núi cao.|Người sắp đi Tây Bắc.|bpM
Cát bụi chân ai|Tô Hoài|0|1992|380|110|Hồi ký về bạn văn một thời Hà Nội.|Tô Hoài kể Nguyễn Tuân, Xuân Diệu, Nguyên Hồng bằng những chuyện đi, uống và cãi nhau. Kể thật tới mức có người giận.|Người đã đọc các nhà văn ấy và muốn gặp họ ngoài trang sách.|csD
Vợ nhặt|Kim Lân|0|1962|170|58|Một đám cưới giữa nạn đói năm Ất Dậu.|Anh Tràng nhặt được vợ nhờ bốn bát bánh đúc. Tuyển này còn có Làng và Con chó xấu xí.|Người thích truyện ngắn ấm trong cảnh tối.|bnM
Dấu chân người lính|Nguyễn Minh Châu|0|1972|520|138|Khe Sanh qua mắt hai thế hệ.|Chính ủy Kinh và con trai Lữ ở cùng một mặt trận. Tiểu thuyết chiến tranh viết từ những chuyến đi thật của tác giả.|Người thích tiểu thuyết dài về người lính.|pbD
Chiếc thuyền ngoài xa|Nguyễn Minh Châu|0|1987|210|72|Bức ảnh đẹp và chuyện phía sau bức ảnh.|Người thợ ảnh chụp được một cảnh đắt trời cho, rồi thấy người đàn ông trên thuyền đánh vợ. Truyện mở đầu cho một giai đoạn khác của văn học sau 1975.|Người cầm máy ảnh, và người hay kết luận nhanh.|sbM
Tướng về hưu|Nguyễn Huy Thiệp|0|1987|260|86|Vị tướng trở về một ngôi nhà không còn hiểu được.|Con dâu tính toán, con trai im lặng, còn ông tướng thì lạc lõng. Câu ngắn, lạnh, không giải thích, từng làm báo chí tranh luận suốt một năm.|Người thích truyện ngắn gai góc.|sbD
Mùa lá rụng trong vườn|Ma Văn Kháng|0|1985|400|116|Một đại gia đình Hà Nội những năm đầu thập niên 1980.|Ông Bằng giữ nếp nhà, các con mỗi người một hướng. Bữa cơm tất niên trong truyện được trích dạy ở trường suốt nhiều năm.|Người hay nghĩ về gia đình mỗi dịp Tết.|bnD
Đất nước đứng lên|Nguyên Ngọc|0|1955|280|82|Làng Kông Hoa chống Pháp và chuyện anh Núp.|Anh Núp bắn thử một mũi tên để xem người Pháp có chảy máu không. Viết từ chuyện thật của người Ba Na ở Tây Nguyên.|Người thích sử thi và núi rừng.|pM
Thơ thơ|Xuân Diệu|0|1938|130|52|Tập thơ đầu của người được gọi là mới nhất trong các nhà thơ mới.|Vội vàng, Đây mùa thu tới và những bài thơ lúc nào cũng sợ hết giờ. In lại theo bản có lời tựa của Thế Lữ.|Người đang yêu, hoặc vừa thôi yêu.|nbM
Lửa thiêng|Huy Cận|0|1940|140|54|Nỗi buồn rộng như sông của Thơ mới.|Có Tràng giang, bài thơ mở bằng sóng và khép bằng nhớ nhà. Xuân Diệu viết lời tựa.|Người thích đọc thơ bên cửa sổ khi trời mưa.|bnM
Lỡ bước sang ngang|Nguyễn Bính|0|1940|150|54|Thơ quê, thơ lục bát và những cô gái đi lấy chồng.|Nguyễn Bính viết bằng tiếng nói của làng: giậu mồng tơi, hoa chanh, con bướm trắng. Nhiều câu đã thành ca dao.|Người lớn lên ở quê và đang ở thành phố.|nbM
Thi nhân Việt Nam|Hoài Thanh, Hoài Chân|0|1942|420|125|Hợp tuyển Thơ mới kèm lời bình.|Bốn mươi sáu nhà thơ, mỗi người vài trang bình và vài bài chọn. Bài mở đầu về một thời đại trong thi ca vẫn được trích nhiều nhất.|Người muốn một cuốn đi hết phong trào Thơ mới.|hnD
Chinh phụ ngâm khúc|Đặng Trần Côn, Đoàn Thị Điểm|0|1741|160|60|Lời người vợ có chồng ra trận.|Nguyên tác chữ Hán của Đặng Trần Côn, bản Nôm thường được ghi cho Đoàn Thị Điểm. Sách in song song hai bản, có chú giải.|Người thích thơ song thất lục bát.|bsD
Lục Vân Tiên|Nguyễn Đình Chiểu|0|1851|190|62|Truyện thơ Nôm về chàng trai trọng nghĩa.|Đánh cướp cứu Kiều Nguyệt Nga rồi gặp nạn mù mắt, Vân Tiên vẫn giữ lời. Người Nam Bộ từng thuộc và nói thơ Vân Tiên ngoài chợ.|Người thích chuyện nghĩa hiệp kể bằng thơ.|pM
Truyền kỳ mạn lục|Nguyễn Dữ|0|1550|260|84|Hai mươi truyện lạ viết bằng chữ Hán.|Người chết hiện về, hoa hóa thành người, tướng quân đốt đền tà. Có Chuyện người con gái Nam Xương.|Người thích truyện ma cổ.|psD
Thơ Hồ Xuân Hương|Hồ Xuân Hương|0|1820|140|56|Thơ Nôm hai nghĩa, sắc và cười.|Bánh trôi nước, Mời trầu, Tự tình. Mỗi bài có phần chú nghĩa của chữ cổ, còn nghĩa thứ hai thì người đọc tự hiểu.|Người nghĩ thơ cổ thì nghiêm.|csM
Thương nhớ mười hai|Vũ Bằng|0|1972|320|98|Mười hai tháng nhớ miền Bắc từ Sài Gòn.|Tháng Giêng trăng non rét ngọt, tháng Chín gạo mới chim ngói. Vũ Bằng viết ròng rã mười một năm để tặng người vợ ở lại Hà Nội.|Người xa quê.|nbD
Miếng ngon Hà Nội|Vũ Bằng|0|1960|220|78|Phở, bún chả, cốm và nỗi nhớ.|Mỗi chương một món, tả tới tiếng dao thớt và làn khói. Không nên đọc khi đói.|Người mê ăn uống.|ncM
Hương rừng Cà Mau|Sơn Nam|0|1962|340|96|Chuyện miệt vườn, cọp, sấu và người khẩn hoang.|Mười mấy truyện ngắn về vùng đất mới, nơi người ta bắt sấu bằng tay và giảng hòa bằng rượu. Truyện Mùa len trâu đã lên phim.|Người thích miền Tây.|pnM
Cô gái đến từ hôm qua|Nguyễn Nhật Ánh|0|1989|220|85|Thư, Việt An và cô bạn nhỏ tên Tiểu Li.|Hai mạch truyện, một thuở nhỏ và một năm cuối cấp, gặp nhau ở trang cuối. Đọc vừa một buổi chiều.|Người từng ngồi cạnh người mình thích.|ncM
Ngồi khóc trên cây|Nguyễn Nhật Ánh|0|2013|340|115|Đông và Rùa ở làng Đo Đo.|Mùa hè về quê, Đông gặp cô bé chạy theo thú rừng để cứu chúng. Nhẹ ở nửa đầu, đau ở nửa sau.|Người thích truyện buồn mà vẫn hiền.|nbM
Cây chuối non đi giày xanh|Nguyễn Nhật Ánh|0|2018|280|110|Đám bạn nhỏ ở một thị trấn miền Trung.|Đăng, Thắm, Cúc và những trò con nít nhớ tới già. Tên sách được giải thích ở một chi tiết rất nhỏ.|Người muốn đọc gì đó thật nhẹ.|ncM
Sông|Nguyễn Ngọc Tư|0|2012|230|88|Ba người trẻ đi dọc sông Di.|Cậu đi để quên một đám cưới, hai người đi cùng thì mỗi người trốn một chuyện. Tiểu thuyết đầu tiên của Nguyễn Ngọc Tư.|Người thích truyện đi đường, không cần kết thúc rõ.|bsD
Không ai qua sông|Nguyễn Ngọc Tư|0|2016|170|78|Tập truyện ngắn về những người mắc kẹt.|Người chờ, người bỏ đi, người quay về không ai nhận ra. Truyện ngắn, câu nặng.|Người đã đọc Cánh đồng bất tận.|bsD
Nhật ký Đặng Thùy Trâm|Đặng Thùy Trâm|0|2005|320|99|Nhật ký của một bác sĩ trẻ ở Đức Phổ.|Hai cuốn sổ được một người lính Mỹ giữ suốt ba mươi lăm năm rồi trả lại gia đình. Viết cho riêng mình nên không tô vẽ.|Người thích đọc nhật ký thật.|bsM
Nhà thờ Đức Bà Paris|Victor Hugo|1|1831|680|175|Quasimodo, Esmeralda và tòa nhà thờ.|Người kéo chuông gù yêu cô gái nhảy múa, phó giám mục cũng yêu cô theo cách tối hơn. Hugo viết cuốn này một phần để cứu ngôi nhà thờ đang xuống cấp.|Người thích Paris thời Trung cổ.|pbD
Anh em nhà Karamazov|Fyodor Dostoevsky|1|1880|1120|320|Một vụ giết cha và ba người con.|Dmitri nóng, Ivan nghĩ, Alyosha tin. Tiểu thuyết cuối cùng của Dostoevsky, có chương Viên đại pháp quan được bàn tới hơn một thế kỷ.|Người đọc nhiều và có thời gian.|sbD
Chàng ngốc|Fyodor Dostoevsky|1|1869|760|215|Một người tốt bụng bước vào xã hội Petersburg.|Hoàng thân Myshkin nói thật và tin người, nên ai cũng gọi chàng là ngốc. Hai người phụ nữ và một người bạn dữ dội làm phần còn lại.|Người đã đọc xong Tội ác và hình phạt.|sbD
Bà Bovary|Gustave Flaubert|1|1857|440|128|Emma Bovary và những giấc mơ mua chịu.|Lấy một ông bác sĩ tỉnh lẻ hiền lành, Emma chán, yêu, tiêu tiền và mắc nợ. Tác giả từng bị đưa ra tòa vì cuốn này.|Người thích văn được gọt từng câu.|bsD
Đỏ và đen|Stendhal|1|1830|620|168|Julien Sorel leo lên bằng trí thông minh.|Con trai người thợ xẻ đi qua một nhà thị trưởng, một chủng viện và một dinh thự ở Paris. Phân tích tham vọng lạnh như mổ xẻ.|Người thích nhân vật vừa đáng phục vừa đáng ngại.|psD
Lão Goriot|Honoré de Balzac|1|1835|340|102|Người cha cho hai con gái hết mọi thứ.|Ở nhà trọ Vauquer, chàng sinh viên Rastignac học cách Paris vận hành. Một cửa ngõ tốt để vào bộ Tấn trò đời.|Người muốn bắt đầu với Balzac.|bsD
Ba chàng lính ngự lâm|Alexandre Dumas|1|1844|780|205|D'Artagnan cùng Athos, Porthos và Aramis.|Đấu kiếm, một bộ nút kim cương của hoàng hậu và Milady nham hiểm. Truyện dài mà đọc nhanh.|Người muốn đánh kiếm qua trang giấy.|pcM
Don Quijote|Miguel de Cervantes|1|1605|1050|298|Hiệp sĩ mặt buồn và giám mã Sancho Panza.|Đọc quá nhiều truyện hiệp sĩ, một ông già lên đường đánh cối xay gió. Vừa là truyện cười vừa là truyện về người không chịu thôi mơ.|Người có một mùa hè rảnh.|csD
Hamlet|William Shakespeare|1|1603|230|78|Hoàng tử Đan Mạch và hồn ma của vua cha.|Biết ai giết cha, Hamlet vẫn chần chừ. Bản dịch này để lời thoại dễ đọc to.|Người thích kịch, và người hay chần chừ.|sbD
Romeo và Juliet|William Shakespeare|1|1597|200|72|Năm ngày yêu nhau ở Verona.|Hai nhà thù nhau, hai người trẻ cưới nhau trong bí mật. Ngắn hơn người ta tưởng và cũng nhiều câu đùa hơn.|Người mới đọc Shakespeare.|bpM
Nỗi đau của chàng Werther|Johann Wolfgang von Goethe|1|1774|170|64|Những lá thư của một người yêu không thành.|Werther yêu Lotte, Lotte đã đính hôn. Sách ra đời làm thanh niên châu Âu bắt chước cả bộ áo của nhân vật.|Người thích tiểu thuyết bằng thư.|bnM
Faust|Johann Wolfgang von Goethe|1|1808|480|145|Nhà thông thái bán linh hồn cho quỷ.|Faust ký giao kèo với Mephisto để đổi lấy một khoảnh khắc đáng dừng lại. Goethe viết đi viết lại gần sáu mươi năm.|Người đọc nhiều và thích thơ kịch.|sD
Oliver Twist|Charles Dickens|1|1838|520|138|Cậu bé mồ côi xin thêm một bát cháo.|Từ trại tế bần tới băng móc túi của lão Fagin ở London. Dickens viết khi mới hai mươi lăm tuổi.|Người thích truyện có người tốt, kẻ xấu rõ ràng.|pbM
Chuyện hai thành phố|Charles Dickens|1|1859|480|132|London và Paris trong Cách mạng Pháp.|Hai người đàn ông giống nhau như đúc cùng yêu một cô gái. Đoạn kết là một trong những đoạn được nhớ nhiều nhất của Dickens.|Người thích lịch sử có tình yêu.|pbD
Chùm nho uất hận|John Steinbeck|1|1939|640|178|Gia đình Joad rời Oklahoma đi California.|Mất đất vì bão bụi và ngân hàng, mười hai người chen trên một chiếc xe tải cũ. Sách nhận Pulitzer năm 1940.|Người thích truyện đường dài và chuyện mưu sinh.|bsD
Của chuột và người|John Steinbeck|1|1937|130|58|Hai người làm thuê và một nông trại trong mơ.|George lanh lợi, Lennie to xác và chậm trí. Hơn trăm trang, đọc một hơi, nghĩ nhiều ngày.|Người có đúng một buổi tối.|bM
Chuông nguyện hồn ai|Ernest Hemingway|1|1940|600|162|Bốn ngày và một cây cầu ở Tây Ban Nha.|Robert Jordan phải phá cây cầu đúng giờ tấn công. Hemingway từng làm phóng viên ở chính cuộc nội chiến này.|Người thích truyện chiến tranh nén.|pbD
Giã từ vũ khí|Ernest Hemingway|1|1929|400|118|Anh trung úy cứu thương và cô y tá.|Mặt trận Ý, một vết thương, một chuyến bỏ trốn sang Thụy Sĩ. Hemingway viết lại đoạn kết mấy chục lần.|Người thích chuyện tình không tô vẽ.|bpM
Âm thanh và cuồng nộ|William Faulkner|1|1929|400|135|Gia đình Compson tàn lụi, kể bằng bốn giọng.|Phần đầu do người em chậm trí kể nên thời gian nhảy lung tung. Khó, nhưng qua năm mươi trang thì mở ra.|Người thích thử thách.|bsD
Cuốn theo chiều gió|Margaret Mitchell|1|1936|1380|350|Scarlett O'Hara và miền Nam trong Nội chiến.|Scarlett ích kỷ, gan lì và không chịu đói lần nữa. Rhett Butler hiểu cô hơn cô hiểu mình.|Người muốn một cuốn đọc cả tháng.|pbD
Kẻ trộm sách|Markus Zusak|1|2005|570|158|Thần Chết kể chuyện một cô bé mê chữ.|Liesel lấy cắp sách ở nước Đức thời chiến và đọc cho cả phố nghe dưới hầm. Người kể chuyện mệt mỏi và dịu dàng bất ngờ.|Người yêu sách.|bnM
Người đua diều|Khaled Hosseini|1|2003|450|138|Amir, Hassan và một mùa đông ở Kabul.|Một lần làm ngơ theo Amir suốt hai mươi sáu năm, tới khi có cuộc gọi bảo rằng vẫn còn cách để tốt trở lại.|Người từng nợ ai một lời xin lỗi.|bpM
Ngàn mặt trời rực rỡ|Khaled Hosseini|1|2007|470|142|Hai người phụ nữ chung một mái nhà ở Kabul.|Mariam và Laila từ đối địch thành mẹ con. Ba mươi năm lịch sử Afghanistan nhìn từ trong bếp.|Người đã thích Người đua diều.|bpM
Tình yêu thời thổ tả|Gabriel García Márquez|1|1985|460|152|Florentino chờ năm mươi mốt năm chín tháng bốn ngày.|Fermina lấy một ông bác sĩ danh giá, còn Florentino vẫn đếm ngày. García Márquez dựa một phần vào chuyện của cha mẹ mình.|Người tin vào chờ đợi, hoặc không.|bsD
Kafka bên bờ biển|Murakami Haruki|1|2002|620|178|Cậu bé mười lăm tuổi bỏ nhà và ông già nói chuyện với mèo.|Hai câu chuyện đi song song, có cá rơi từ trên trời xuống. Không phải mọi câu hỏi đều được trả lời.|Người thích truyện như một giấc mơ.|psD
Biên niên ký chim vặn dây cót|Murakami Haruki|1|1994|780|225|Con mèo đi lạc, rồi người vợ cũng biến mất.|Toru Okada xuống đáy một cái giếng cạn để suy nghĩ. Dài, lạ, có những chương về chiến tranh rất nặng.|Người đã quen với Murakami.|psD
Xứ tuyết|Kawabata Yasunari|1|1937|180|68|Người khách Tokyo và cô geisha vùng suối nóng.|Đoàn tàu chui qua đường hầm dài sang xứ tuyết. Kawabata viết ít mà để lại nhiều khoảng trắng.|Người thích đọc chậm.|nbD
Kim Các Tự|Mishima Yukio|1|1956|340|108|Chú tiểu nói lắp và ngôi chùa quá đẹp.|Dựa trên vụ đốt chùa Vàng năm 1950 ở Kyoto. Cái đẹp trong truyện vừa cứu vừa giam người ta.|Người thích tâm lý phức tạp.|sbD
Thất lạc cõi người|Dazai Osamu|1|1948|170|70|Ba cuốn sổ tay của người không biết cách làm người.|Yozo làm trò cho người khác cười vì sợ họ. In ngay sau khi tác giả mất.|Người đọc được chuyện tối. Đang buồn thì để dịp khác.|bsD
Phía sau nghi can X|Higashino Keigo|1|2005|390|118|Một thầy giáo toán dựng chứng cứ ngoại phạm hoàn hảo.|Biết hung thủ từ chương đầu mà vẫn không đoán ra cái bẫy. Trinh thám nhưng cuối cùng là chuyện tình.|Người nghĩ mình đoán giỏi.|pbM
Bạch dạ hành|Higashino Keigo|1|1999|640|182|Mười chín năm sau một vụ án trong tòa nhà bỏ hoang.|Hai đứa trẻ lớn lên, không bao giờ xuất hiện cùng nhau trước mặt người khác. Người đọc tự ghép mối liên hệ.|Người thích trinh thám dài và tối.|pbD
Điều kỳ diệu của tiệm tạp hóa Namiya|Higashino Keigo|1|2012|360|112|Hòm thư nhận câu hỏi từ quá khứ.|Ba tên trộm trốn trong tiệm bỏ hoang và phải trả lời thư của người lạ. Các chuyện nhỏ nối vào nhau rất khéo.|Người cần một cuốn ấm áp.|npM
Những cuộc phiêu lưu của Sherlock Holmes|Arthur Conan Doyle|1|1892|420|115|Mười hai vụ án ở số 221B phố Baker.|Hội tóc hung, Dải băng lốm đốm, Vụ tai tiếng xứ Bohemia. Mỗi truyện hơn hai mươi trang.|Người mới đọc trinh thám.|pcM
Án mạng trên chuyến tàu tốc hành Phương Đông|Agatha Christie|1|1934|300|98|Mười hai nhát dao, một toa tàu kẹt tuyết.|Poirot có danh sách hành khách và không ai xuống được tàu. Đừng để ai kể trước cho bạn cái kết.|Người thích phá án cùng thám tử.|pM
Và rồi chẳng còn ai|Agatha Christie|1|1939|290|96|Mười người trên một hòn đảo, lần lượt biến mất.|Mỗi cái chết khớp với một câu trong bài đồng dao treo ở phòng ngủ. Không có thám tử nào tới cứu.|Người đọc trinh thám ban đêm được.|pM
Xứ Cát|Frank Herbert|1|1965|780|235|Paul Atreides và hành tinh sa mạc Arrakis.|Ai giữ hương dược thì giữ cả vũ trụ. Có sinh thái, tôn giáo, chính trị và những con sâu cát dài hàng trăm mét.|Người thích thế giới dựng kỹ.|psD
Chúa tể những chiếc nhẫn|J. R. R. Tolkien|1|1954|1420|460|Chiếc nhẫn phải bị ném vào lửa.|Frodo và tám người bạn đường rời Rivendell đi về phía Mordor. Bản này gộp ba phần, có bản đồ gấp.|Người thích đi xa mà ngồi nhà.|pD
Anh chàng Hobbit|J. R. R. Tolkien|1|1937|380|120|Bilbo Baggins bị rủ đi lấy lại kho báu của rồng.|Mười ba chú lùn tới ăn sạch tủ bếp rồi kéo Bilbo lên đường. Tolkien viết để kể cho các con nghe.|Người muốn vào Trung Địa bằng cửa nhẹ hơn.|pcMT
451 độ F|Ray Bradbury|1|1953|230|88|Lính cứu hỏa có nhiệm vụ đốt sách.|Montag đốt sách mười năm rồi giấu một cuốn mang về. Ở nhiệt độ ấy giấy tự bốc cháy.|Người thích Một chín tám tư.|psM
Thế giới mới tươi đẹp|Aldous Huxley|1|1932|330|105|Ai cũng hạnh phúc vì ai cũng được thiết kế.|Trẻ em sinh trong ống nghiệm, buồn thì có thuốc. Một người lớn lên ngoài hệ thống bước vào và không chịu nổi.|Người hay hỏi hạnh phúc là gì.|sD
Tam thể|Lưu Từ Hân|1|2008|460|158|Tín hiệu gửi đi năm 1971 và lời đáp.|Một nhà khoa học thấy đếm ngược hiện trên võng mạc. Tiểu thuyết châu Á đầu tiên nhận giải Hugo.|Người thích khoa học viễn tưởng nặng vật lý.|phD
Frankenstein|Mary Shelley|1|1818|310|92|Người tạo ra sinh vật rồi bỏ chạy.|Sinh vật tự học nói, học đọc và chỉ xin một người bạn. Tác giả bắt đầu viết năm mười tám tuổi.|Người chỉ mới biết Frankenstein qua phim.|bsM
Dracula|Bram Stoker|1|1897|520|138|Nhật ký, thư và điện tín về một bá tước không soi gương.|Jonathan Harker tới lâu đài ở Transylvania để bán nhà. Kể qua giấy tờ nên người đọc biết trước các nhân vật.|Người thích sợ vừa phải.|pM
Bức chân dung của Dorian Gray|Oscar Wilde|1|1890|310|94|Bức tranh già đi thay cho người.|Dorian giữ nguyên gương mặt hai mươi tuổi, còn tội lỗi hiện dần trên tấm vải giấu trong gác. Câu nào của Huân tước Henry cũng trích được.|Người thích văn sắc và mỉa.|scD
Dịch hạch|Albert Camus|1|1947|380|112|Thành phố Oran đóng cửa vì dịch.|Bác sĩ Rieux làm việc của mình mỗi ngày, không cho đó là anh hùng. Đọc lại sau năm 2020 thấy rất gần.|Người đã đọc Người xa lạ.|sbD
Vụ án|Franz Kafka|1|1925|300|92|Josef K. bị bắt mà không biết tội gì.|Tòa án nằm trên những căn gác, thủ tục không có hồi kết. Kafka dặn bạn đốt bản thảo, người bạn đã không nghe.|Người từng đi làm giấy tờ.|sbD
Bà Dalloway|Virginia Woolf|1|1925|260|88|Một ngày tháng Sáu ở London.|Clarissa đi mua hoa cho bữa tiệc tối, còn ý nghĩ thì đi khắp ba mươi năm. Đọc như ngồi trong đầu người khác.|Người thích dòng ý thức.|sD
Tây du ký|Ngô Thừa Ân|1|1592|1650|420|Bốn thầy trò, tám mươi mốt kiếp nạn.|Bản dịch đủ một trăm hồi, có nhiều chỗ hài mà phim không kịp kể. Tôn Ngộ Không trong sách láu hơn trên màn ảnh.|Người lớn lên với phim Tây du ký.|pcD
Hồng lâu mộng|Tào Tuyết Cần|1|1791|1900|480|Giả Bảo Ngọc và mười hai cô gái đất Kim Lăng.|Một gia tộc lớn tàn dần qua những bữa tiệc, bài thơ và chén trà. Hơn bốn trăm nhân vật, nên có bảng tên ở đầu sách.|Người thích đọc chi tiết.|bsD
Tam quốc diễn nghĩa|La Quán Trung|1|1522|1720|440|Ngụy, Thục, Ngô và gần một trăm năm chinh chiến.|Kết nghĩa vườn đào, Xích Bích, Gò Ngũ Trượng. Bản này có bản đồ từng trận lớn.|Người thích mưu kế.|psD
Thủy hử|Thi Nại Am|1|1589|1400|390|Một trăm lẻ tám anh hùng Lương Sơn Bạc.|Võ Tòng đả hổ, Lâm Xung đêm gió tuyết. Mỗi người bị đẩy lên núi vì một nỗi oan khác nhau.|Người thích truyện võ và rượu.|pD
AQ chính truyện|Lỗ Tấn|1|1921|200|70|Phép thắng lợi tinh thần của một người thua mãi.|AQ bị đánh thì nghĩ là con đánh bố, rồi hả hê đi uống rượu. Tuyển này có thêm Nhật ký người điên và Cố hương.|Người thích truyện ngắn châm biếm.|csM
Sống|Dư Hoa|1|1993|230|86|Phú Quý mất dần từng người thân.|Một ông già kể đời mình cho người đi sưu tầm dân ca nghe, bên con trâu cũng tên Phú Quý. Kể giản dị nên càng khó cầm lòng.|Người chịu được truyện buồn.|bM
Người tình|Marguerite Duras|1|1984|150|72|Chuyến phà qua sông Mê Kông năm mười lăm tuổi rưỡi.|Cô gái Pháp nghèo và người đàn ông Hoa giàu ở Sa Đéc, Chợ Lớn. Câu văn đứt đoạn như ký ức.|Người thích sách mỏng mà đậm.|bnD
Bố già|Mario Puzo|1|1969|640|165|Gia đình Corleone và người con út không muốn dính vào.|Michael bước vào một nhà hàng với khẩu súng giấu sẵn trong phòng vệ sinh. Phim hay, nhưng sách có cả phần đời trẻ của Don Vito.|Người thích truyện quyền lực.|pM
Bông hồng vàng|Konstantin Paustovsky|1|1955|320|98|Sách về nghề viết, kể bằng truyện ngắn.|Người quét rác Paris gom bụi vàng để đúc một bông hồng. Mỗi chương là một chuyện nhỏ về chữ, về rừng và về cách nhìn.|Người muốn viết.|nsM
Chiếc lá cuối cùng|O. Henry|1|1907|260|76|Truyện ngắn với cú rẽ ở câu cuối.|Quà tặng của các đạo sĩ, Tên cảnh sát và bản thánh ca, Căn gác xép. Truyện nào cũng chừng mười trang.|Người đọc trên xe buýt.|ncM
Harry Potter và Hòn đá Phù thủy|J. K. Rowling|2|1997|370|135|Cậu bé sống trong gầm cầu thang nhận được một lá thư.|Harry biết mình là phù thủy vào đúng sinh nhật mười một tuổi. Tập mở đầu của bộ bảy cuốn.|Trẻ từ 9 tuổi và người lớn chưa kịp đọc.|pcTM
Totto-chan bên cửa sổ|Kuroyanagi Tetsuko|2|1981|350|98|Ngôi trường có lớp học trong toa tàu.|Bị đuổi khỏi lớp một, Totto-chan gặp thầy hiệu trưởng chịu ngồi nghe em nói suốt bốn tiếng. Chuyện thật của chính tác giả.|Cha mẹ, thầy cô, và bạn nhỏ hiếu động.|nTM
Góc sân và khoảng trời|Trần Đăng Khoa|2|1968|150|52|Thơ của một cậu bé làng quê.|Có Hạt gạo làng ta và bài về cây dừa. Tác giả viết nhiều bài trong tập này khi mới tám, chín tuổi.|Bạn nhỏ tập đọc thơ.|nTM
Quê nội|Võ Quảng|2|1974|280|78|Cục và Cù Lao bên sông Thu Bồn sau Cách mạng.|Hai cậu bé, một con sông và cả làng tập đi học. Giọng kể Quảng Nam hóm và ấm.|Trẻ từ 10 tuổi.|ncT
Lá cờ thêu sáu chữ vàng|Nguyễn Huy Tưởng|2|1960|180|60|Trần Quốc Toản bóp nát quả cam.|Không được dự họp vì còn nhỏ, Hoài Văn hầu về tự may cờ, tập quân. Truyện lịch sử viết cho thiếu nhi, câu gọn.|Trẻ mê chuyện đánh giặc.|pTM
Cái Tết của mèo con|Nguyễn Đình Thi|2|1961|80|45|Mèo con lần đầu giữ bếp.|Chuột cống to hơn mèo con, và đêm giao thừa thì dài. Có tranh màu ở mỗi trang đôi.|Bé từ 4 tuổi, nghe đọc.|ncT
Những tấm lòng cao cả|Edmondo De Amicis|2|1886|340|89|Nhật ký một năm học của cậu bé Enrico.|Mỗi tháng thầy giáo đọc một truyện, trong đó có Từ núi Apennine tới dãy Andes. Bản tiếng Việt đã đi cùng nhiều thế hệ học trò.|Gia đình đọc chung.|nbT
Emil và các thám tử|Erich Kästner|2|1929|190|68|Cậu bé mất tiền trên tàu và cả đám trẻ Berlin giúp tìm.|Kẻ trộm đội mũ quả dưa, một trăm đứa trẻ bám theo sau. Truyện thám tử thiếu nhi vui và nhanh.|Trẻ từ 8 tuổi.|pcT
Matilda|Roald Dahl|2|1988|260|92|Cô bé đọc hết thư viện lúc bốn tuổi.|Bố mẹ mê truyền hình, cô hiệu trưởng ném học trò như ném tạ. Matilda có một cách trả đũa riêng.|Bạn nhỏ mê sách.|pcTM
Truyện cổ Grimm|Anh em nhà Grimm|2|1812|520|138|Bạch Tuyết, Hansel và Gretel, Nàng tóc dài.|Tám mươi truyện chọn từ bộ sưu tập, giữ giọng kể gốc và bỏ những đoạn quá dữ.|Gia đình có thói quen đọc trước khi ngủ.|pnT
Truyện cổ Andersen|Hans Christian Andersen|2|1835|480|132|Nàng tiên cá, Cô bé bán diêm, Bầy chim thiên nga.|Truyện của Andersen buồn hơn người ta nhớ. Người lớn đọc cho con hay phải dừng lại một lúc.|Bạn nhỏ từ 6 tuổi và người đọc cho các em.|nbT
Peter Pan|J. M. Barrie|2|1911|240|76|Cậu bé không chịu lớn và xứ Neverland.|Wendy, John và Michael bay qua cửa sổ. Dưới lớp phiêu lưu là chuyện của người mẹ để đèn chờ.|Trẻ từ 8 tuổi, người lớn sợ già.|pnT
Pinocchio|Carlo Collodi|2|1883|230|72|Khúc gỗ biết nói và cái mũi dài.|Pinocchio trong sách nghịch hơn phim rất nhiều. Mỗi chương ngắn kết thúc ở chỗ phải đọc tiếp.|Bé từ 6 tuổi, nghe đọc.|cpT
Heidi|Johanna Spyri|2|1881|340|88|Cô bé mồ côi và ông nội trên núi Alps.|Heidi ăn phô mai nướng, ngủ trên cỏ khô, rồi bị đưa xuống Frankfurt. Đọc xong muốn mở cửa sổ.|Trẻ thích thú vật và núi.|nT
Anne tóc đỏ dưới chái nhà xanh|L. M. Montgomery|2|1908|460|125|Hai anh em già xin một cậu bé, người ta gửi tới Anne.|Anne nói không ngừng, đặt tên cho mọi cái cây và làm nhuộm tóc thành xanh. Ai gặp cũng thương.|Bạn nhỏ hay tưởng tượng, và người từng như vậy.|ncTM
Khu vườn bí mật|Frances Hodgson Burnett|2|1911|360|96|Chiếc chìa khóa chôn dưới đất.|Mary khó tính, Colin nằm liệt giường, Dickon nói chuyện được với chim. Khu vườn sống lại thì người cũng khác.|Trẻ từ 9 tuổi.|nT
Vòng quanh thế giới trong 80 ngày|Jules Verne|2|1873|290|86|Phileas Fogg đánh cược hai mươi nghìn bảng.|Tàu hỏa, tàu thủy, voi và cả xe trượt tuyết có buồm. Đi qua cả Sài Gòn và Hồng Kông.|Người thích bản đồ.|pcTM
Đảo giấu vàng|Robert Louis Stevenson|2|1883|280|84|Jim Hawkins, tấm bản đồ và gã một chân.|Long John Silver vừa đáng sợ vừa khó ghét. Hầu hết những gì ta nghĩ về cướp biển bắt đầu từ cuốn này.|Trẻ từ 10 tuổi.|pTM
Robinson Crusoe|Daniel Defoe|2|1719|360|92|Hai mươi tám năm trên đảo hoang.|Robinson trồng lúa, nuôi dê, làm lịch bằng cây gỗ khắc. Phần làm từng món đồ mới là phần mê nhất.|Người thích tự tay làm.|phT
Gulliver du ký|Jonathan Swift|2|1726|380|98|Xứ người tí hon, xứ khổng lồ và hai nơi nữa.|Bản đầy đủ bốn phần, trong đó người lớn sẽ thấy Swift đang mắng cả thời của ông.|Bạn nhỏ thích chuyện lạ, người lớn thích mỉa mai.|pcT
Chuyện con mèo dạy hải âu bay|Luis Sepúlveda|2|1996|140|58|Con mèo mập Zorba giữ ba lời hứa.|Không ăn quả trứng, nuôi chim non lớn, và dạy nó bay. Mỏng, đọc trong một buổi, có vài chỗ cay mắt.|Cả nhà.|nTM
Tiếng gọi nơi hoang dã|Jack London|2|1903|160|60|Con chó Buck bị bắt tới Alaska.|Từ trang trại ấm áp tới đoàn kéo xe trong tuyết, Buck nhớ lại thứ có trước cả nó. Ngắn và mạnh.|Trẻ từ 11 tuổi, người thích chó.|pTM
Nanh Trắng|Jack London|2|1906|310|82|Con sói lai học cách tin người.|Đi ngược đường với Tiếng gọi nơi hoang dã: từ rừng về nhà. Có những trận đánh dữ.|Người đã đọc chuyện của Buck.|pT
Chuyện rừng xanh|Rudyard Kipling|2|1894|330|90|Mowgli, gấu Baloo và báo Bagheera.|Cậu bé được sói nuôi phải học luật rừng. Tập này có cả truyện con cầy Rikki-Tikki-Tavi.|Trẻ mê thú rừng.|pT
Phù thủy xứ Oz|L. Frank Baum|2|1900|230|74|Dorothy, con đường gạch vàng và ba người bạn.|Bù nhìn muốn có óc, người thiếc muốn có tim, sư tử muốn can đảm. Cả ba đều đã có sẵn.|Bé từ 7 tuổi.|npT
Charlotte và Wilbur|E. B. White|2|1952|220|78|Chú heo con và cô nhện viết chữ.|Charlotte dệt lên mạng nhện những lời khen để cứu bạn. Cuốn sách thiếu nhi nói về cái chết dịu dàng hiếm có.|Bạn nhỏ nuôi thú.|nbT
Chú bé rắc rối|Nguyễn Nhật Ánh|2|1989|180|68|An, Nghi và chuyện kèm nhau học.|Lớp trưởng nhận kèm cậu bạn lười nhất lớp. Mười mấy chương ngắn, vui như giờ ra chơi.|Học sinh cấp hai.|cTM
Làm bạn với bầu trời|Nguyễn Nhật Ánh|2|2019|260|98|Cậu bé Tèo nằm một chỗ mà vẫn thấy đời đẹp.|Tèo nghèo và gặp nhiều tai ương, nhưng nhìn đâu cũng ra chuyện vui. Truyện nói về lòng tốt mà không giảng.|Gia đình đọc chung.|nTM
Quẳng gánh lo đi và vui sống|Dale Carnegie|3|1948|380|92|Cách thôi lo những chuyện chưa xảy ra.|Mỗi chương một chuyện có thật và một việc làm được ngay, như viết điều tệ nhất ra giấy. Nguyễn Hiến Lê dịch bản được đọc nhiều nhất ở Việt Nam.|Người hay thức đêm vì nghĩ.|nML
Nghĩ giàu và làm giàu|Napoleon Hill|3|1937|390|99|Mười ba nguyên tắc rút từ những người thành công.|Viết giữa thời Đại suy thoái nên giọng đầy hy vọng. Có chỗ đã cũ, đọc nên giữ phần mình dùng được.|Người mới đi làm.|hML
Sức mạnh của thói quen|Charles Duhigg|3|2012|420|139|Gợi ý, hành động, phần thưởng.|Tác giả là nhà báo nên kể bằng chuyện: một bà bỏ thuốc lá, một đội bóng, một nhà máy nhôm. Đọc trước hoặc sau Thói quen nguyên tử đều hợp.|Người muốn hiểu vì sao hơn là chỉ làm theo.|hML
Sức mạnh của hiện tại|Eckhart Tolle|3|1997|270|98|Tập ở lại với lúc này.|Viết theo lối hỏi đáp, mỗi lần đọc vài trang là vừa. Có người thấy khó vào, có người giữ bên giường nhiều năm.|Người quá nhiều việc trong đầu.|snL
Làm ra làm chơi ra chơi|Cal Newport|3|2016|340|129|Giữ chú ý như giữ tiền.|Newport là giáo sư máy tính không dùng mạng xã hội. Sách chỉ cách xếp những khối giờ không ai được chen vào.|Người mở điện thoại mỗi năm phút.|hL
Phi lý trí|Dan Ariely|3|2008|370|125|Vì sao ta sai theo cùng một kiểu.|Bút tặng kèm, giá gạch đỏ, cà phê miễn phí: tác giả làm thí nghiệm với tất cả. Vui và hơi giật mình.|Người hay mua đồ giảm giá.|hcML
Những đòn tâm lý trong thuyết phục|Robert B. Cialdini|3|1984|440|149|Sáu nguyên tắc khiến ta gật đầu.|Cialdini đi học làm người bán hàng suốt ba năm để viết sách. Biết để dùng, và biết để đỡ bị dùng.|Người bán hàng và người đi mua.|hL
Đọc vị bất kỳ ai|David J. Lieberman|3|2007|230|79|Vài dấu hiệu để biết người đối diện đang nghĩ gì.|Chia theo câu hỏi: người này có giấu gì không, có thích mình không. Đọc nhanh, nên giữ một chút nghi ngờ.|Người hay phải thương lượng.|cM
Ikigai|Héctor García, Francesc Miralles|3|2016|200|89|Đi hỏi những người trăm tuổi ở Okinawa.|Hai tác giả tới làng Ogimi, nơi có nhiều cụ sống thọ. Sách nhỏ, có thực đơn, bài tập và những câu trả lời giản dị.|Người muốn sống chậm hơn.|nM
Nghệ thuật bài trí của người Nhật|Marie Kondo|3|2011|240|85|Giữ lại thứ làm mình vui.|Dọn theo loại đồ, không theo phòng, và cảm ơn món đồ trước khi bỏ. Gấp áo kiểu đứng cũng từ đây.|Người sắp dọn nhà đón Tết.|nM
Đọc sách như một nghệ thuật|Mortimer J. Adler, Charles Van Doren|3|1940|430|135|Bốn cấp độ đọc, từ biết chữ tới đối thoại với tác giả.|Dạy cách đọc lướt có mục đích, cách ghi lề và cách đọc nhiều cuốn về một chủ đề. Khô ở đoạn đầu, có ích về lâu dài.|Sinh viên và người làm nghiên cứu.|hsD
Tâm lý học thành công|Carol S. Dweck|3|2006|380|132|Tư duy cố định và tư duy phát triển.|Khen con giỏi hay khen con cố gắng, hai câu cho hai kết quả. Dweck nghiên cứu chuyện này suốt mấy chục năm ở Stanford.|Cha mẹ, thầy cô, huấn luyện viên.|hML
Trí tuệ xúc cảm|Daniel Goleman|3|1995|480|158|IQ không giải thích được hết.|Goleman gom các nghiên cứu về não và cảm xúc thành một cuốn phổ thông. Phần nói về cơn giận dùng được ngay.|Người quản lý người khác.|hsL
Hướng nội|Susan Cain|3|2012|460|145|Sức mạnh của người ít nói trong thế giới ồn ào.|Không gian mở, họp động não, lớp học chia nhóm: ai được lợi, ai mệt. Người hướng ngoại đọc để hiểu bạn mình.|Người hay về sớm khỏi tiệc.|snL
Phép lạ của sự tỉnh thức|Thích Nhất Hạnh|3|1975|160|65|Rửa bát để rửa bát.|Ban đầu là lá thư dài gửi các học trò làm công tác xã hội. Có ba mươi mấy bài tập thở và chú ý rất ngắn.|Người mới tập thiền.|nsM
Không diệt không sinh đừng sợ hãi|Thích Nhất Hạnh|3|2002|240|92|Đám mây không mất, nó thành mưa.|Nói về cái chết và sự mất mát bằng lời rất nhẹ. Nhiều người tìm tới sau khi tiễn người thân.|Người đang có tang, hoặc sợ mất.|nsD
Bước chậm lại giữa thế gian vội vã|Hae Min|3|2012|270|95|Những đoạn ngắn của một nhà sư Hàn Quốc.|Mỗi trang vài câu, có tranh màu. Mở trang nào đọc trang ấy cũng được.|Người chỉ có năm phút trước khi ngủ.|nML
Lịch triều hiến chương loại chí|Phan Huy Chú|4|1821|1350|430|Bộ bách khoa về phép nước thời xưa.|Mười chí: địa dư, nhân vật, quan chức, lễ nghi, khoa mục, quốc dụng, hình luật, binh chế, văn tịch, bang giao. Phan Huy Chú soạn một mình trong khoảng mười năm.|Người nghiên cứu, hoặc rất tò mò.|hD
Phủ biên tạp lục|Lê Quý Đôn|4|1776|520|185|Ghi chép về Thuận Hóa và Quảng Nam.|Lê Quý Đôn vào Phú Xuân làm quan sáu tháng và chép lại từ thuế, sản vật tới tên từng làng. Tư liệu gốc quan trọng về Đàng Trong.|Người thích địa phương chí.|hD
Việt Nam phong tục|Phan Kế Bính|4|1915|400|118|Từ cưới hỏi, ma chay tới lệ làng.|Viết cho Đông Dương tạp chí, chia ba phần: gia tộc, hương đảng, xã hội. Sau mỗi tục có lời bàn khen chê của tác giả.|Người sắp làm đám cưới, và người thích phong tục.|hM
Việt Nam văn hóa sử cương|Đào Duy Anh|4|1938|420|128|Đại cương văn hóa Việt Nam qua các đời.|Sách viết để dạy học nên chia mục rõ. Đọc cùng Việt Nam phong tục thì vừa đủ một cái nền.|Sinh viên và hướng dẫn viên.|hD
Sài Gòn năm xưa|Vương Hồng Sển|4|1960|340|110|Kể chuyện từng con đường, con kinh.|Vì sao gọi là Chợ Lớn, kinh Lấp ở đâu, bót Catinat ra sao. Giọng cà kê của một nhà sưu tầm đồ cổ.|Người sống ở Sài Gòn.|hnM
Lịch sử khẩn hoang miền Nam|Sơn Nam|4|1973|380|122|Đất mới từ thời chúa Nguyễn tới thời Pháp.|Đào kinh, lập đồn điền, chống muỗi và chống thuế. Sơn Nam viết sử mà vẫn giữ giọng người kể chuyện.|Người miền Tây, người thích Hương rừng Cà Mau.|hM
Gia Định thành thông chí|Trịnh Hoài Đức|4|1820|480|175|Địa chí Nam Bộ đầu thế kỷ XIX.|Sông núi, thành trì, phong tục và sản vật của năm trấn, do vị quan sinh ra ở chính vùng ấy chép lại.|Người nghiên cứu Nam Bộ.|hD
Sử ký|Tư Mã Thiên|4|-91|900|260|Từ Hoàng Đế tới Hán Vũ Đế.|Tuyển các bản kỷ, thế gia và liệt truyện hay nhất, có Hạng Vũ và Kinh Kha. Tư Mã Thiên chịu nhục hình để viết cho xong.|Người thích nhân vật hơn niên biểu.|hpD
Con đường tơ lụa|Peter Frankopan|4|2015|780|268|Lịch sử thế giới nhìn từ Trung Á.|Tơ lụa, lông thú, dầu mỏ và bệnh dịch đi trên cùng những con đường. Đảo lại thói quen coi châu Âu là trung tâm.|Người đã đọc Súng, vi trùng và thép.|hD
Hai mươi mốt bài học cho thế kỷ 21|Yuval Noah Harari|4|2018|460|199|Việc làm, tin giả, tôn giáo và thiền.|Harari quay từ quá khứ và tương lai về hiện tại. Mỗi bài đọc riêng được, hợp để tranh luận.|Nhóm đọc sách.|hsL
Sụp đổ|Jared Diamond|4|2005|720|245|Vì sao có xã hội biến mất.|Đảo Phục Sinh, người Maya, người Viking ở Greenland, rồi tới Rwanda. Năm yếu tố lặp lại ở nhiều nơi.|Người quan tâm tới môi trường.|hD
Lược sử thế giới|E. H. Gombrich|4|1936|380|138|Lịch sử loài người viết cho trẻ em.|Gombrich viết trong sáu tuần khi hai mươi lăm tuổi, mỗi ngày một chương. Bốn mươi chương, mỗi chương vừa một buổi tối.|Bạn nhỏ từ 10 tuổi và người lớn quên sử.|hnTM
Hoa cúc và gươm|Ruth Benedict|4|1946|360|125|Người Nhật dưới mắt một nhà nhân học Mỹ.|Viết trong chiến tranh, tác giả chưa từng tới Nhật mà phải dựa vào phim, sách và phỏng vấn. Vừa kinh điển vừa bị cãi nhiều.|Người học tiếng Nhật.|hsD
Nhật ký Anne Frank|Anne Frank|4|1947|360|105|Hai năm trốn trong căn nhà phụ ở Amsterdam.|Anne viết về chiến tranh, về mẹ, về cậu bạn Peter và về việc muốn làm nhà văn. Cô bé mười ba tuổi khi bắt đầu.|Ai cũng nên đọc một lần.|bM
Vũ trụ trong vỏ hạt dẻ|Stephen Hawking|5|2001|230|165|Phần tiếp theo, nhiều hình hơn.|Các chương đọc độc lập được, tranh minh họa kín trang. Hợp với người từng bỏ dở Lược sử thời gian.|Người thích nhìn hình để hiểu.|hD
Bản thiết kế vĩ đại|Stephen Hawking, Leonard Mlodinow|5|2010|240|138|Vì sao có một thứ gì đó thay vì không có gì.|Từ thần thoại tới lý thuyết M trong tám chương ngắn. Có nhiều chuyện cười xen giữa.|Người hay hỏi câu lớn.|hsD
Lược sử vạn vật|Bill Bryson|5|2003|620|205|Từ Vụ nổ lớn tới loài người, kể cho người dốt khoa học.|Bryson đi hỏi các nhà khoa học suốt ba năm. Hay nhất là chuyện về những người lập dị đã đo cân trái đất.|Người từng ghét môn lý.|hcM
Giai điệu bí ẩn|Trịnh Xuân Thuận|5|1988|440|142|Và con người đã tạo ra vũ trụ.|Nhà vật lý thiên văn gốc Hà Nội kể lịch sử các mô hình vũ trụ. Văn mềm hơn sách khoa học thường thấy.|Người thích ngước nhìn trời.|hnD
Feynman, chuyện thật như đùa|Richard P. Feynman|5|1985|460|139|Nhà vật lý mở khóa két và chơi trống bongo.|Ở Los Alamos, ông mở tủ mật để chọc bảo vệ. Ít công thức, nhiều chuyện, và một cách nghĩ không chịu giả vờ hiểu.|Người trẻ học khoa học.|chM
Thuyết tương đối hẹp và rộng|Albert Einstein|5|1916|200|85|Chính Einstein giải thích cho người ngoài ngành.|Đoàn tàu, sân ga và tia chớp. Chỉ cần toán phổ thông, nhưng phải đọc chậm.|Học sinh chuyên lý.|hD
Chuỗi xoắn kép|James D. Watson|5|1968|250|98|Cuộc đua tìm cấu trúc ADN.|Kể thẳng và khá đanh đá, nhất là về Rosalind Franklin. Nên đọc kèm những gì người khác viết về bà.|Người thích hậu trường khoa học.|hpD
Gen: Lịch sử và tương lai của nhân loại|Siddhartha Mukherjee|5|2016|740|248|Từ vườn đậu của Mendel tới chỉnh sửa gen.|Tác giả là bác sĩ, mở đầu bằng bệnh tâm thần trong chính gia đình mình. Dày nhưng kể rất có lớp.|Người đã đọc Gen vị kỷ.|hD
Hoàng đế của bách bệnh|Siddhartha Mukherjee|5|2010|680|238|Tiểu sử của bệnh ung thư.|Bốn nghìn năm người và bệnh đấu nhau, xen với các bệnh nhân của tác giả. Nhận Pulitzer năm 2011.|Người có người thân mắc bệnh, khi đã sẵn sàng.|hbD
Đời sống bí ẩn của cây|Peter Wohlleben|5|2015|300|115|Cây nói chuyện với nhau qua rễ và nấm.|Người giữ rừng ở Đức kể chuyện cây mẹ nuôi cây con. Sau cuốn này đi công viên sẽ khác.|Người trồng cây.|nhM
Cuộc đời bất tử của Henrietta Lacks|Rebecca Skloot|5|2010|460|152|Tế bào sống mãi, gia đình không hay biết.|Tế bào HeLa giúp làm vắc xin bại liệt, còn các con của Henrietta không có tiền khám bệnh. Tác giả theo chuyện này mười năm.|Người quan tâm tới y đức.|hbD
Định lý cuối cùng của Fermat|Simon Singh|5|1997|350|118|Một ghi chú bên lề và 358 năm.|Andrew Wiles làm việc bí mật trên gác bảy năm, công bố, rồi phát hiện lỗi. Không cần giỏi toán.|Người thích câu đố.|hpM
Mật mã|Simon Singh|5|1999|480|155|Từ Caesar tới mã lượng tử.|Máy Enigma, khóa công khai và những người giải mã vô danh. Cuối sách có mười thử thách để tự làm.|Người thích giải đố và bảo mật.|hpM
Kiến trúc sạch|Robert C. Martin|6|2017|430|295|Đặt ranh giới để đổi được về sau.|Vì sao khung phần mềm và cơ sở dữ liệu là chi tiết. Đọc sau Mã sạch khi bắt đầu thiết kế hệ thống.|Lập trình viên từ ba năm kinh nghiệm.|hDL
Nhập môn giải thuật|Thomas H. Cormen và cộng sự|6|1990|1300|520|Cuốn giáo trình được dạy nhiều nhất về giải thuật.|Sắp xếp, đồ thị, quy hoạch động, có chứng minh và bài tập. Không ai đọc một lèo, ai cũng tra lại.|Sinh viên và người ôn phỏng vấn.|hD
Nghệ thuật lập trình máy tính, tập 1|Donald E. Knuth|6|1968|680|480|Các giải thuật cơ bản.|Knuth trả một tấm séc nhỏ cho ai tìm ra lỗi. Tập đầu nói về toán nền tảng và cấu trúc dữ liệu.|Người muốn hiểu tới tận đáy.|hD
Thiết kế hệ thống dữ liệu chuyên sâu|Martin Kleppmann|6|2017|620|390|Lưu, sao chép và xử lý dữ liệu lớn.|Giải thích vì sao đồng hồ các máy không bao giờ khớp và phải sống chung thế nào. Hình vẽ rõ, dẫn nguồn kỹ.|Kỹ sư máy chủ.|hDL
Thiết kế hướng miền|Eric Evans|6|2003|560|360|Dùng chung một ngôn ngữ với người làm nghiệp vụ.|Phần đầu nói về mô hình, phần sau về ranh giới giữa các mô hình. Nặng, nên đọc theo nhóm.|Người làm phần mềm cho doanh nghiệp.|hDL
Làm việc hiệu quả với mã cũ|Michael C. Feathers|6|2004|440|310|Mã cũ là mã không có kiểm thử.|Hai mươi mấy tình huống, từ hàm nghìn dòng tới lớp không tạo được trong kiểm thử. Tra như sổ tay.|Người vừa nhận một dự án mười năm tuổi.|hL
Ngôn ngữ lập trình C|Brian W. Kernighan, Dennis M. Ritchie|6|1978|290|195|Cuốn sách mỏng của chính người tạo ra C.|Chương trình in câu chào thế giới nổi tiếng từ đây. Bài tập nào cũng đáng làm.|Người học hệ thống.|hD
Đừng bắt tôi phải nghĩ|Steve Krug|6|2000|210|175|Nguyên tắc dễ dùng cho trang web.|Sách ngắn để đọc xong trên một chuyến bay, đúng như tác giả hứa. Có cách thử với ba người dùng và một buổi sáng.|Người làm giao diện.|hcML
Dự án Phượng hoàng|Gene Kim, Kevin Behr, George Spafford|6|2013|420|245|Tiểu thuyết về một phòng công nghệ sắp sập.|Bill bị đôn lên làm trưởng phòng đúng lúc hệ thống lương hỏng. Học vận hành mà như đọc truyện.|Người trực hệ thống lúc nửa đêm.|hcL
Con người và phần mềm|Tom DeMarco, Timothy Lister|6|1987|260|198|Dự án hỏng vì người, ít khi vì máy.|Tiếng ồn, văn phòng, chuông điện thoại và những đội ăn ý. Viết từ thập niên 1980 mà vẫn đúng.|Trưởng nhóm kỹ thuật.|hsL
Trí tuệ nhân tạo: Cách tiếp cận hiện đại|Stuart Russell, Peter Norvig|6|1995|1150|560|Giáo trình chuẩn về trí tuệ nhân tạo.|Tìm kiếm, suy luận, học máy và đạo đức, tất cả xoay quanh khái niệm tác nhân. Hơn nghìn trường đại học dùng.|Sinh viên ngành máy tính.|hD
Tự động hóa việc nhàm chán với Python|Al Sweigart|6|2015|520|275|Học lập trình bằng việc văn phòng.|Đổi tên nghìn tệp, đọc Excel, gửi thư hàng loạt. Dành cho người chưa viết dòng mã nào.|Kế toán, nhân sự, trợ lý.|hML
Kỹ nghệ bảo mật|Ross Anderson|6|2001|900|460|Vì sao hệ thống an toàn vẫn bị phá.|Từ máy rút tiền, đồng hồ điện tới vũ khí hạt nhân. Tác giả hỏi ai trả giá khi hỏng trước khi hỏi thuật toán nào.|Người làm an toàn thông tin.|hD
Nghệ thuật lừa đảo|Kevin D. Mitnick, William L. Simon|6|2002|380|185|Mắt xích yếu nhất là con người.|Hai mươi mấy câu chuyện gọi điện, giả giọng và nhặt rác. Mỗi chuyện có phần phân tích cách phòng.|Mọi người dùng máy tính ở công ty.|hpML
Cha giàu cha nghèo|Robert T. Kiyosaki|7|1997|370|95|Hai người cha, hai lời khuyên về tiền.|Tài sản là thứ bỏ tiền vào túi, tiêu sản là thứ lấy ra. Ý chính rõ, phần ví dụ thì nên đọc với con mắt tỉnh táo.|Người chưa từng đọc sách về tiền.|hML
Tâm lý học về tiền|Morgan Housel|7|2020|390|149|Mười chín chuyện ngắn về lòng tham và sự đủ.|Người gác cổng để lại tám triệu đô, vị giám đốc thì phá sản. Giỏi tiền liên quan tới tính nết nhiều hơn toán.|Người mới có lương.|hML
Người giàu có nhất thành Babylon|George S. Clason|7|1926|210|72|Trả cho mình trước một phần mười.|Những truyện ngụ ngôn in trên tờ rơi ngân hàng thập niên 1920. Đọc xong trong hai buổi.|Học sinh, sinh viên.|hnM
Từ tốt đến vĩ đại|Jim Collins|7|2001|440|142|Mười một công ty bứt lên và giữ được.|Nhóm nghiên cứu đọc sáu nghìn bài báo để tìm điểm chung. Vài công ty trong sách về sau sa sút, và điều đó cũng đáng học.|Người quản lý.|hL
Khởi nghiệp tinh gọn|Eric Ries|7|2011|400|145|Làm thử nhỏ, đo, rồi mới làm lớn.|Ries mất sáu tháng xây thứ không ai dùng nên viết cuốn này. Có cách đếm số liệu để không tự lừa mình.|Người định mở công ty.|hML
Không đến một|Peter Thiel, Blake Masters|7|2014|260|119|Làm thứ mới thay vì chép thứ có sẵn.|Ghi từ lớp dạy ở Stanford. Nhiều ý gây cãi, chẳng hạn cạnh tranh là dành cho kẻ thua.|Người thích ý kiến ngược.|hsL
Chiến lược đại dương xanh|W. Chan Kim, Renée Mauborgne|7|2005|390|168|Rời chỗ đông để tới chỗ chưa ai giành.|Rạp xiếc bỏ thú, rượu vang bỏ thuật ngữ. Có bảng vẽ để tự làm cho cửa hàng của mình.|Chủ cửa hàng, người làm sản phẩm.|hL
Vì sao các quốc gia thất bại|Daron Acemoglu, James A. Robinson|7|2012|620|225|Hai thành phố Nogales, một hàng rào.|Khác nhau vì thể chế, theo hai tác giả, chứ không vì khí hậu hay văn hóa. Hai ông nhận Nobel Kinh tế năm 2024.|Người đã đọc Jared Diamond và muốn nghe ý khác.|hD
Hiểu nghèo thoát nghèo|Abhijit V. Banerjee, Esther Duflo|7|2011|420|138|Thử nghiệm thật ở mười tám nước.|Vì sao người thiếu ăn vẫn mua ti vi, vì sao màn chống muỗi miễn phí lại tốt. Hai tác giả nhận Nobel năm 2019.|Người làm dự án cộng đồng.|hsD
Tư bản thế kỷ 21|Thomas Piketty|7|2013|860|298|Hai trăm năm số liệu về giàu nghèo.|Khi lợi nhuận từ vốn tăng nhanh hơn nền kinh tế, khoảng cách giãn ra. Dày, nhưng phần mở đầu đã đủ ý.|Người đọc được biểu đồ.|hD
Lý thuyết tổng quát về việc làm, lãi suất và tiền tệ|John Maynard Keynes|7|1936|480|178|Cuốn sách đổi cách nhà nước chống suy thoái.|Keynes viết cho các đồng nghiệp nên không dễ. Chương 12 về thị trường chứng khoán thì ai cũng nên đọc.|Sinh viên kinh tế.|hD
Cú hích|Richard H. Thaler, Cass R. Sunstein|7|2008|420|135|Sắp đặt lựa chọn để người ta tự chọn đúng.|Đặt trái cây ngang tầm mắt, để sẵn ô đồng ý tiết kiệm. Thaler nhận Nobel năm 2017.|Người làm chính sách, làm giao diện.|hcL
Thế giới phẳng|Thomas L. Friedman|7|2005|720|215|Mười lực san phẳng sân chơi toàn cầu.|Viết từ một chuyến đi Bangalore. Đọc lại hôm nay để xem điều gì đúng, điều gì không.|Người làm việc với nước ngoài.|hL
Nguyên tắc|Ray Dalio|7|2017|580|259|Ghi lại cách mình ra quyết định.|Dalio dự báo sai năm 1982, mất gần hết, rồi bắt đầu viết nguyên tắc. Phần đời riêng đọc hay hơn phần quản trị.|Người thích quy trình.|hL
Gã nghiện giày|Phil Knight|7|2016|460|155|Hồi ký của người lập ra Nike.|Bắt đầu bằng năm mươi đô mượn của bố và giày chở sau cốp xe. Mỗi năm một chương, năm nào cũng suýt phá sản.|Người thích chuyện khởi nghiệp thật.|cpML
Steve Jobs|Walter Isaacson|7|2011|720|239|Tiểu sử viết từ hơn bốn mươi cuộc phỏng vấn.|Jobs không xin đọc trước bản thảo. Người viết giữ cả những chuyện khó nghe.|Người làm sản phẩm.|hpL
Đạo đức kinh|Lão Tử|8|-400|180|68|Tám mươi mốt chương ngắn.|Nước mềm mà thắng được cứng. Bản này có nguyên văn, phiên âm và lời giảng sau mỗi chương.|Người thích câu ít chữ.|snD
Luận ngữ|Khổng Tử|8|-450|320|98|Lời thầy trò Khổng Tử, do học trò chép.|Hai mươi thiên, phần nhiều là câu đối đáp vài dòng. Đọc rời từng câu dễ vào hơn đọc liền.|Người muốn biết gốc của nhiều câu ông bà hay nói.|shD
Nam Hoa kinh|Trang Tử|8|-300|480|148|Trang Chu mơ thành bướm.|Người đầu bếp mổ bò mười chín năm không mòn dao, cây vô dụng nên sống lâu. Triết học bằng truyện ngụ ngôn, nhiều chỗ rất buồn cười.|Người đang mệt vì phải có ích.|scD
Binh pháp Tôn Tử|Tôn Tử|8|-500|190|72|Mười ba thiên về cách thắng mà ít đánh.|Biết người biết ta, trăm trận không nguy. Bản này kèm ví dụ từ các trận trong sử Việt và sử Tàu.|Người quản lý và người chơi cờ.|hsL
Quân vương|Niccolò Machiavelli|8|1532|190|75|Lời khuyên cho người giữ quyền.|Được yêu hay được sợ thì hơn? Machiavelli viết khi thất sủng, mong được gọi về làm việc.|Người thích chính trị.|shD
Bàn về tự do|John Stuart Mill|8|1859|220|82|Giới hạn của xã hội với từng người.|Vì sao phải để người ta nói cả điều sai. Lập luận từng bước, theo được dù không học triết.|Người hay tranh luận trên mạng.|sD
Bàn về khế ước xã hội|Jean-Jacques Rousseau|8|1762|230|84|Quyền lực đến từ đâu.|Câu mở đầu về con người sinh ra tự do được trích khắp nơi. Sách mỏng mà bị cấm ở cả Paris lẫn Genève.|Sinh viên luật.|shD
Phê phán lý tính thuần túy|Immanuel Kant|8|1781|1080|360|Ta biết được gì và không thể biết gì.|Khó có tiếng. Bản này có tóm tắt đầu mỗi chương và bảng đối chiếu thuật ngữ.|Người học triết, đọc cùng nhóm.|sD
Những bức thư đạo đức|Seneca|8|65|360|122|Một người già viết cho bạn trẻ.|Về thời gian, tiền bạc, tình bạn và cái chết. Mỗi thư vài trang, đọc như nhận thư thật.|Người đã thích Suy tưởng.|snL
Đạo đức học Nicomachus|Aristotle|8|-340|380|128|Sống tốt là một việc phải tập.|Can đảm nằm giữa hèn nhát và liều lĩnh. Hai quyển về tình bạn là phần dễ thương nhất.|Người đọc nhiều.|sD
Huyền thoại Sisyphe|Albert Camus|8|1942|190|76|Phải hình dung Sisyphe hạnh phúc.|Tảng đá lăn xuống, người lại đi xuống đẩy lên. Camus viết cùng thời với Người xa lạ, đọc kèm rất khớp.|Người thấy tuần nào cũng giống tuần nào.|sbD
Hiện sinh là một chủ nghĩa nhân bản|Jean-Paul Sartre|8|1946|130|62|Một bài nói ở Paris năm 1945.|Con người không là gì khác ngoài điều nó tự làm ra. Ngắn nhất và dễ nhất trong các sách của Sartre.|Người mới tìm hiểu hiện sinh.|sM
Câu chuyện triết học|Will Durant|8|1926|640|182|Từ Plato tới Dewey qua đời của từng người.|Durant tin rằng hiểu người thì dễ hiểu ý. Hai chương về Spinoza và Voltaire đọc rất vui.|Người muốn một cuốn nhập môn cho người lớn.|shM
Phải trái đúng sai|Michael Sandel|8|2009|420|135|Có nên đẩy một người để cứu năm người.|Ghi từ lớp học đông nhất Harvard. Mỗi chương một vụ việc thật, rồi mới tới Mill, Kant và Aristotle.|Nhóm bạn thích cãi nhau tử tế.|shML
Bên kia thiện ác|Friedrich Nietzsche|8|1886|340|115|Gần ba trăm đoạn ngắn chống lại thói quen nghĩ.|Đọc sau Zarathustra thì thấy cùng ý mà nói thẳng hơn. Có đoạn phải đọc ba lần, có đoạn chỉ một câu.|Người thích bị chọc tức.|sD
`;

export interface MoreBook {
  title: string;
  author: string;
  category: number;
  year: number;
  pages: number;
  price: number;
  description: string;
  about: string;
  fit: string;
  codes: string;
}

export const MORE_BOOKS: MoreBook[] = LINES.trim().split('\n').map((line) => {
  const [title, author, category, year, pages, price, description, about, fit, codes, ...rest] = line.split('|');
  if (!codes || rest.length) throw new Error(`Dòng sách sai số cột: ${title}`);
  return { title: title!, author: author!, category: Number(category), year: Number(year), pages: Number(pages), price: Number(price) * 1_000, description: description!, about: about!, fit: fit!, codes };
});

/** tên tác giả | quê hoặc quốc gia | năm sinh – mất | giới thiệu */
const AUTHOR_LINES = `
Nhất Linh|Hải Dương|1906 – 1963|Tên thật Nguyễn Tường Tam, người lập Tự lực văn đoàn và làm báo Phong Hóa, Ngày Nay. Ông viết Đoạn tuyệt, Đôi bạn và Bướm trắng.
Khái Hưng|Hải Phòng|1896 – 1947|Tên thật Trần Khánh Giư, từng dạy học ở trường Thăng Long. Cùng Nhất Linh, ông là cây bút chính của Tự lực văn đoàn.
Hoàng Ngọc Phách|Hà Tĩnh|1896 – 1973|Nhà giáo, viết Tố Tâm khi còn là sinh viên trường Cao đẳng Sư phạm Đông Dương.
Nguyễn Công Hoan|Bắc Ninh|1903 – 1977|Thầy giáo và nhà văn trào phúng, để lại hơn hai trăm truyện ngắn, trong đó có Kép Tư Bền.
Kim Lân|Bắc Ninh|1920 – 2007|Tên thật Nguyễn Văn Tài. Ông viết ít, chủ yếu về làng, và từng đóng vai lão Hạc trong phim Làng Vũ Đại ngày ấy.
Nguyễn Minh Châu|Nghệ An|1930 – 1989|Nhà văn quân đội. Từ thập niên 1980 ông chuyển sang những truyện ngắn đầy băn khoăn, mở đường cho lớp nhà văn sau.
Nguyễn Huy Thiệp|Hà Nội|1950 – 2021|Từng dạy sử ở Tây Bắc nhiều năm. Tướng về hưu đăng báo năm 1987 và làm ông nổi tiếng ngay.
Ma Văn Kháng|Hà Nội|sinh 1936|Tên thật Đinh Trọng Đoàn, có hai mươi năm sống ở Lào Cai. Ông viết cả về miền núi lẫn những gia đình thành thị.
Nguyên Ngọc|Quảng Nam|sinh 1932|Người của Tây Nguyên trong văn học, còn ký tên Nguyễn Trung Thành khi viết Rừng xà nu.
Xuân Diệu|Bình Định|1916 – 1985|Quê cha Hà Tĩnh, lớn lên ở Quy Nhơn. Hai tập Thơ thơ và Gửi hương cho gió in khi ông chưa tới ba mươi tuổi.
Huy Cận|Hà Tĩnh|1919 – 2005|Kỹ sư canh nông và nhà thơ, bạn thân của Xuân Diệu. Lửa thiêng là tập đầu tay.
Nguyễn Bính|Nam Định|1918 – 1966|Người giữ hồn quê cho Thơ mới. Ông làm thơ từ năm mười ba tuổi và đi khắp ba miền.
Hoài Thanh, Hoài Chân|Nghệ An|1909 – 1982 (Hoài Thanh)|Hai anh em cùng làm Thi nhân Việt Nam trong khoảng một năm, đọc cả vạn bài thơ để chọn.
Đặng Trần Côn, Đoàn Thị Điểm|Hà Nội, Hưng Yên|thế kỷ XVIII|Người viết nguyên tác chữ Hán và nữ sĩ thường được coi là tác giả bản diễn Nôm.
Nguyễn Đình Chiểu|Gia Định|1822 – 1888|Nhà thơ, thầy giáo và thầy thuốc bị mù. UNESCO cùng kỷ niệm 200 năm ngày sinh của ông năm 2022.
Nguyễn Dữ|Hải Dương|thế kỷ XVI|Đỗ đạt, làm quan chưa đầy một năm rồi về núi ở. Truyền kỳ mạn lục là tác phẩm duy nhất còn lại.
Hồ Xuân Hương|Nghệ An|khoảng 1772 – 1822|Được gọi là Bà chúa thơ Nôm. Tiểu sử của bà còn nhiều chỗ chưa rõ; UNESCO vinh danh bà năm 2021.
Vũ Bằng|Hà Nội|1913 – 1984|Nhà báo từ năm mười sáu tuổi, sống ở Sài Gòn từ năm 1954 và viết về Hà Nội bằng nỗi nhớ.
Sơn Nam|Kiên Giang|1926 – 2008|Tên thật Phạm Minh Tày, được gọi là ông già Nam Bộ. Ông đi bộ khắp Sài Gòn để tìm chuyện.
Đặng Thùy Trâm|Hà Nội|1942 – 1970|Bác sĩ, vào chiến trường Quảng Ngãi năm 1967. Nhật ký của chị được trả về gia đình năm 2005.
Gustave Flaubert|Pháp|1821 – 1880|Có khi mất cả tuần cho một trang. Ông đọc to từng câu trong căn phòng nhìn ra sông Seine để nghe nhịp.
Stendhal|Pháp|1783 – 1842|Tên thật Henri Beyle, từng theo quân Napoléon tới Moskva. Ông đoán mình sẽ được đọc vào khoảng năm 1880, và đoán đúng.
Honoré de Balzac|Pháp|1799 – 1850|Viết gần chín mươi tác phẩm trong bộ Tấn trò đời, thường làm việc từ nửa đêm với rất nhiều cà phê.
Miguel de Cervantes|Tây Ban Nha|1547 – 1616|Lính, tù nhân của cướp biển, người thu thuế. Ông in phần đầu Don Quijote năm năm mươi tám tuổi.
William Shakespeare|Anh|1564 – 1616|Để lại khoảng ba mươi bảy vở kịch và 154 bài sonnet. Ông vừa viết, vừa diễn, vừa góp vốn cho rạp Globe.
Johann Wolfgang von Goethe|Đức|1749 – 1832|Nhà thơ, bộ trưởng, người nghiên cứu cả thực vật lẫn màu sắc.
Charles Dickens|Anh|1812 – 1870|Đi làm ở xưởng xi đánh giày năm mười hai tuổi. Phần lớn tiểu thuyết của ông in từng kỳ trên báo.
John Steinbeck|Mỹ|1902 – 1968|Lớn lên ở thung lũng Salinas, California. Nobel văn chương năm 1962.
William Faulkner|Mỹ|1897 – 1962|Dựng cả một quận hư cấu tên Yoknapatawpha. Nobel văn chương năm 1949.
Margaret Mitchell|Mỹ|1900 – 1949|Bắt đầu viết khi phải nằm nhà vì đau mắt cá chân. Cuốn theo chiều gió là tiểu thuyết duy nhất bà in lúc sinh thời.
Markus Zusak|Úc|sinh 1975|Con của hai người nhập cư từ Đức và Áo. Chuyện cha mẹ kể về thời chiến thành Kẻ trộm sách.
Khaled Hosseini|Afghanistan, Mỹ|sinh 1965|Bác sĩ, viết Người đua diều vào những buổi sáng trước giờ làm.
Kawabata Yasunari|Nhật Bản|1899 – 1972|Người Nhật đầu tiên nhận Nobel văn chương, năm 1968. Ngoài Xứ tuyết ông viết Ngàn cánh hạc và Cố đô.
Mishima Yukio|Nhật Bản|1925 – 1970|Tiểu thuyết gia, nhà viết kịch, nhiều lần được nhắc tới như ứng viên Nobel.
Dazai Osamu|Nhật Bản|1909 – 1948|Con một gia đình địa chủ ở Aomori. Tà dương và Thất lạc cõi người vẫn thuộc hàng bán chạy nhất ở Nhật.
Higashino Keigo|Nhật Bản|sinh 1958|Từng là kỹ sư ở một hãng phụ tùng ô tô. Phía sau nghi can X nhận giải Naoki năm 2006.
Arthur Conan Doyle|Scotland|1859 – 1930|Bác sĩ ít bệnh nhân nên có thời gian viết. Ông từng cho Holmes chết, rồi phải cho sống lại vì độc giả giận.
Agatha Christie|Anh|1890 – 1976|Tác giả trinh thám bán chạy nhất mọi thời. Bà từng làm ở nhà thuốc nên rất rành độc dược.
Frank Herbert|Mỹ|1920 – 1986|Nhà báo, nghĩ ra Xứ Cát khi đi viết bài về những đụn cát ở Oregon. Bản thảo bị từ chối hơn hai mươi lần.
J. R. R. Tolkien|Anh|1892 – 1973|Giáo sư ngôn ngữ ở Oxford, đặt ra các thứ tiếng trước rồi mới viết truyện cho chúng.
Ray Bradbury|Mỹ|1920 – 2012|Viết bản đầu của 451 độ F trên máy chữ thuê theo giờ dưới tầng hầm một thư viện.
Aldous Huxley|Anh|1894 – 1963|Xuất thân gia đình khoa học nổi tiếng, gần như mù từ tuổi thiếu niên. Ông từng dạy George Orwell ở trường Eton.
Lưu Từ Hân|Trung Quốc|sinh 1963|Kỹ sư nhà máy điện, viết ngoài giờ làm. Tam thể là phần đầu của bộ ba.
Mary Shelley|Anh|1797 – 1851|Nghĩ ra Frankenstein trong một cuộc thi kể chuyện ma bên hồ Genève mùa hè năm 1816.
Bram Stoker|Ireland|1847 – 1912|Quản lý một nhà hát ở London suốt gần ba mươi năm và viết văn vào lúc rảnh.
Oscar Wilde|Ireland|1854 – 1900|Nhà viết kịch nổi tiếng với những câu nói sắc. Dorian Gray là tiểu thuyết duy nhất của ông.
Virginia Woolf|Anh|1882 – 1941|Cùng chồng lập nhà in Hogarth ngay trong phòng khách. Bà viết Căn phòng riêng và Tới ngọn hải đăng.
Ngô Thừa Ân|Trung Quốc|khoảng 1500 – 1582|Người Giang Tô, thi mãi không đỗ. Tây du ký thường được coi là của ông, dựa trên nhiều truyện dân gian có trước.
Tào Tuyết Cần|Trung Quốc|khoảng 1715 – 1763|Sinh trong nhà giàu rồi sa sút. Ông viết Hồng lâu mộng mười năm và mất khi chưa xong.
La Quán Trung|Trung Quốc|khoảng 1330 – 1400|Tiểu thuyết gia cuối Nguyên đầu Minh, gom chính sử và chuyện kể ở chợ thành Tam quốc diễn nghĩa.
Thi Nại Am|Trung Quốc|khoảng 1296 – 1372|Tác giả thường được ghi tên trên Thủy hử. Đời ông ít tư liệu chắc chắn.
Lỗ Tấn|Trung Quốc|1881 – 1936|Bỏ học thuốc để viết văn vì nghĩ cần chữa tinh thần trước. Ông mở đầu văn xuôi hiện đại Trung Quốc.
Dư Hoa|Trung Quốc|sinh 1960|Từng làm nha sĩ năm năm. Sống được Trương Nghệ Mưu dựng thành phim năm 1994.
Marguerite Duras|Pháp|1914 – 1996|Sinh ở Gia Định, sống tuổi thơ ở Sa Đéc và Vĩnh Long. Người tình nhận giải Goncourt năm 1984.
Mario Puzo|Mỹ|1920 – 1999|Viết Bố già vì cần tiền trả nợ. Ông cũng viết kịch bản cho cả ba phần phim.
Konstantin Paustovsky|Nga|1892 – 1968|Từng lái tàu điện, làm y tá và phóng viên. Truyện ngắn của ông được đọc nhiều ở Việt Nam từ thập niên 1960.
O. Henry|Mỹ|1862 – 1910|Tên thật William Sydney Porter. Ông bắt đầu viết đều trong thời gian ngồi tù vì sổ sách ngân hàng.
J. K. Rowling|Anh|sinh 1965|Nghĩ ra Harry Potter trên một chuyến tàu trễ bốn tiếng. Mười hai nhà xuất bản từ chối bản thảo đầu.
Kuroyanagi Tetsuko|Nhật Bản|sinh 1933|Diễn viên, người dẫn chương trình truyền hình lâu năm và đại sứ thiện chí của UNICEF.
Trần Đăng Khoa|Hải Dương|sinh 1958|Được gọi là thần đồng thơ, in tập đầu khi mười tuổi. Về sau ông là lính hải quân rồi nhà báo.
Võ Quảng|Quảng Nam|1920 – 2007|Viết gần như chỉ cho thiếu nhi. Ông cũng là người dịch Don Quijote sang tiếng Việt.
Nguyễn Huy Tưởng|Hà Nội|1912 – 1960|Nhà văn, nhà viết kịch thích đề tài lịch sử, người đầu tiên làm giám đốc nhà xuất bản Kim Đồng.
Nguyễn Đình Thi|Luang Prabang|1924 – 2003|Viết văn, thơ, kịch và nhạc. Ông là tác giả bài hát Người Hà Nội.
Edmondo De Amicis|Ý|1846 – 1908|Sĩ quan rồi nhà báo. Những tấm lòng cao cả ra đúng ngày khai trường năm 1886.
Erich Kästner|Đức|1899 – 1974|Sách của ông từng bị đốt ở Berlin năm 1933, và ông đứng trong đám đông nhìn thấy.
Anh em nhà Grimm|Đức|1785 – 1863 và 1786 – 1859|Jacob và Wilhelm là hai nhà ngôn ngữ học, sưu tầm truyện kể để giữ tiếng Đức.
Hans Christian Andersen|Đan Mạch|1805 – 1875|Con một người thợ giày nghèo ở Odense. Ông viết hơn một trăm năm mươi truyện cổ tích.
J. M. Barrie|Scotland|1860 – 1937|Tặng toàn bộ tiền bản quyền Peter Pan cho bệnh viện nhi Great Ormond Street ở London.
Carlo Collodi|Ý|1826 – 1890|Nhà báo ở Firenze. Ban đầu ông định để Pinocchio chết ở chương 15, bạn đọc nhỏ tuổi phản đối nên viết tiếp.
Johanna Spyri|Thụy Sĩ|1827 – 1901|Lớn lên trên vùng đồi gần Zürich và viết Heidi trong bốn tuần.
L. M. Montgomery|Canada|1874 – 1942|Đặt truyện ở đảo Hoàng tử Edward quê bà. Bản thảo Anne bị năm nhà xuất bản trả lại.
Frances Hodgson Burnett|Anh, Mỹ|1849 – 1924|Viết để nuôi gia đình từ năm mười chín tuổi. Bà mê làm vườn thật.
Robert Louis Stevenson|Scotland|1850 – 1894|Bắt đầu Đảo giấu vàng từ một tấm bản đồ vẽ chơi với con riêng của vợ.
Daniel Defoe|Anh|khoảng 1660 – 1731|Nhà buôn, nhà báo, có lúc làm mật thám. Robinson Crusoe in khi ông gần sáu mươi tuổi.
Jonathan Swift|Ireland|1667 – 1745|Cha xứ ở nhà thờ Thánh Patrick, Dublin, và là cây bút châm biếm đáng sợ nhất thời ấy.
Luis Sepúlveda|Chile|1949 – 2020|Từng đi tù, sống lưu vong và theo tàu của Greenpeace. Ông viết truyện con mèo cho các con mình.
Jack London|Mỹ|1876 – 1916|Bắt hàu lậu, đi tìm vàng ở Klondike, rồi thành một trong những nhà văn đầu tiên giàu nhờ viết.
Rudyard Kipling|Anh|1865 – 1936|Sinh ở Bombay. Nobel văn chương năm 1907, tới nay vẫn là người nhận giải này trẻ nhất.
L. Frank Baum|Mỹ|1856 – 1919|Nuôi gà, bán đồ sứ, trang trí tủ kính cửa hàng trước khi viết Phù thủy xứ Oz.
E. B. White|Mỹ|1899 – 1985|Cây bút của tờ The New Yorker, sống ở một trang trại tại Maine và nuôi cả heo lẫn nhện.
Napoleon Hill|Mỹ|1883 – 1970|Tác giả sách làm giàu bán chạy thời Đại suy thoái. Một số chuyện ông kể về đời mình chưa được kiểm chứng.
Charles Duhigg|Mỹ|sinh 1974|Phóng viên của The New York Times và The New Yorker, thuộc nhóm nhận Pulitzer năm 2013.
Eckhart Tolle|Đức, Canada|sinh 1948|Rời bậc nghiên cứu sinh ở Cambridge sau một biến cố tinh thần năm hai mươi chín tuổi.
Cal Newport|Mỹ|sinh 1982|Giáo sư khoa học máy tính ở Đại học Georgetown.
Dan Ariely|Israel, Mỹ|sinh 1967|Dạy tâm lý học và kinh tế học hành vi ở Đại học Duke.
Robert B. Cialdini|Mỹ|sinh 1945|Giáo sư tâm lý xã hội ở Đại học bang Arizona.
David J. Lieberman|Mỹ|sinh 1966|Nhà tâm lý trị liệu, viết nhiều sách về đọc hành vi.
Héctor García, Francesc Miralles|Tây Ban Nha|sinh 1981 và 1968|Một kỹ sư sống lâu năm ở Tokyo và một nhà báo ở Barcelona.
Marie Kondo|Nhật Bản|sinh 1984|Mở dịch vụ dọn nhà từ năm mười chín tuổi.
Mortimer J. Adler, Charles Van Doren|Mỹ|1902 – 2001 và 1926 – 2019|Adler viết bản đầu năm 1940; Van Doren cùng ông viết lại năm 1972.
Carol S. Dweck|Mỹ|sinh 1946|Giáo sư tâm lý ở Đại học Stanford.
Daniel Goleman|Mỹ|sinh 1946|Tiến sĩ tâm lý ở Harvard, viết về khoa học hành vi cho The New York Times suốt mười hai năm.
Susan Cain|Mỹ|sinh 1968|Bỏ nghề luật ở Phố Wall để viết. Bà mất bảy năm cho cuốn đầu tiên.
Thích Nhất Hạnh|Huế|1926 – 2022|Thiền sư, lập Làng Mai ở Pháp. Ông viết hơn một trăm cuốn sách và về sống những năm cuối ở chùa Từ Hiếu.
Hae Min|Hàn Quốc|sinh 1973|Tu theo dòng Tào Khê và từng dạy tôn giáo học ở Mỹ.
Phan Huy Chú|Hà Nội|1782 – 1840|Con của Phan Huy Ích, cháu ngoại Ngô Thì Sĩ. Ông dâng bộ sách lên vua Minh Mạng năm 1821.
Lê Quý Đôn|Thái Bình|1726 – 1784|Nhà bác học thế kỷ XVIII, đỗ đầu cả ba kỳ thi. Ông viết về sử, địa, thơ và cả cách trồng lúa.
Phan Kế Bính|Hà Nội|1875 – 1921|Đỗ cử nhân nhưng không ra làm quan, viết báo và dịch Tam quốc.
Đào Duy Anh|Thanh Hóa|1904 – 1988|Học giả tự học, soạn Hán Việt từ điển và Pháp Việt từ điển.
Vương Hồng Sển|Sóc Trăng|1902 – 1996|Nhà sưu tầm đồ cổ, giữ thư viện và bảo tàng ở Sài Gòn. Ngôi nhà cổ của ông nằm ở quận Bình Thạnh cũ.
Trịnh Hoài Đức|Biên Hòa|1765 – 1825|Học trò Võ Trường Toản, làm quan dưới triều Gia Long và Minh Mạng.
Tư Mã Thiên|Trung Quốc|khoảng 145 – 86 trước Công nguyên|Quan thái sử nhà Hán. Bộ Sử ký của ông đặt khuôn cho chính sử Trung Quốc hai nghìn năm.
Peter Frankopan|Anh|sinh 1971|Giáo sư lịch sử toàn cầu ở Đại học Oxford.
E. H. Gombrich|Áo, Anh|1909 – 2001|Nhà sử học nghệ thuật, tác giả Câu chuyện nghệ thuật.
Ruth Benedict|Mỹ|1887 – 1948|Nhà nhân học ở Đại học Columbia, học trò của Franz Boas.
Anne Frank|Đức, Hà Lan|1929 – 1945|Mất ở trại Bergen-Belsen vài tuần trước khi trại được giải phóng. Người cha cho in nhật ký năm 1947.
Stephen Hawking, Leonard Mlodinow|Anh, Mỹ|1942 – 2018 và sinh 1954|Nhà vật lý ở Cambridge viết cùng một nhà vật lý từng làm kịch bản phim truyền hình.
Bill Bryson|Mỹ, Anh|sinh 1951|Cây bút du ký nổi tiếng trước khi viết về khoa học.
Trịnh Xuân Thuận|Hà Nội|sinh 1948|Nhà vật lý thiên văn, dạy ở Đại học Virginia và viết bằng tiếng Pháp.
Richard P. Feynman|Mỹ|1918 – 1988|Nobel Vật lý năm 1965. Ông nổi tiếng vì giảng bài hay và ghét nói cho sang.
Albert Einstein|Đức, Mỹ|1879 – 1955|Nobel Vật lý năm 1921. Năm 1905, khi còn làm ở phòng sáng chế Bern, ông in bốn bài báo đổi hẳn ngành vật lý.
James D. Watson|Mỹ|1928 – 2025|Cùng Francis Crick mô tả cấu trúc ADN năm 1953, Nobel Y sinh năm 1962.
Siddhartha Mukherjee|Ấn Độ, Mỹ|sinh 1970|Bác sĩ ung thư và nhà nghiên cứu ở Đại học Columbia.
Peter Wohlleben|Đức|sinh 1964|Giữ rừng ở vùng Eifel hơn hai mươi năm.
Rebecca Skloot|Mỹ|sinh 1972|Nhà báo khoa học, lập quỹ hỗ trợ con cháu của Henrietta Lacks.
Simon Singh|Anh|sinh 1964|Tiến sĩ vật lý hạt, từng làm phim khoa học cho BBC.
Thomas H. Cormen và cộng sự|Mỹ|bản đầu năm 1990|Cormen, Leiserson, Rivest và Stein. Sinh viên quen gọi sách theo chữ đầu tên họ: CLRS.
Donald E. Knuth|Mỹ|sinh 1938|Giáo sư ở Stanford, giải Turing năm 1974. Ông tự viết hệ sắp chữ TeX vì không vừa ý bản in sách mình.
Martin Kleppmann|Đức, Anh|sinh khoảng 1985|Nghiên cứu hệ phân tán ở Đại học Cambridge, trước đó làm ở LinkedIn.
Eric Evans|Mỹ|hoạt động từ thập niên 1990|Tư vấn thiết kế phần mềm, người đặt ra tên gọi thiết kế hướng miền.
Michael C. Feathers|Mỹ|hoạt động từ thập niên 1990|Tư vấn về kiểm thử và mã cũ, người đặt tên cho bộ nguyên tắc SOLID.
Brian W. Kernighan, Dennis M. Ritchie|Canada, Mỹ|sinh 1942 và 1941 – 2011|Hai người ở Bell Labs. Ritchie tạo ra ngôn ngữ C và cùng Ken Thompson viết Unix.
Steve Krug|Mỹ|sinh 1950|Tư vấn về tính dễ dùng, tự nhận khẩu hiệu công ty một người của mình là không phải mổ tim.
Gene Kim, Kevin Behr, George Spafford|Mỹ|bản đầu năm 2013|Ba người nghiên cứu những đội vận hành giỏi rồi viết lại thành tiểu thuyết.
Tom DeMarco, Timothy Lister|Mỹ|sinh 1940 và 1949|Hai nhà tư vấn cùng làm trong nhóm Atlantic Systems Guild.
Stuart Russell, Peter Norvig|Anh, Mỹ|sinh 1962 và 1956|Một giáo sư ở Berkeley và một người từng phụ trách nghiên cứu ở Google.
Al Sweigart|Mỹ|hoạt động từ 2009|Viết sách dạy lập trình và để nhiều cuốn đọc miễn phí trên mạng.
Ross Anderson|Anh|1956 – 2024|Giáo sư an toàn máy tính ở Cambridge, người mở ngành kinh tế học bảo mật.
Kevin D. Mitnick, William L. Simon|Mỹ|1963 – 2023 và 1930 – 2017|Mitnick từng là tin tặc bị FBI truy tìm, ra tù thì làm tư vấn bảo mật.
Robert T. Kiyosaki|Mỹ|sinh 1947|Doanh nhân người Hawaii gốc Nhật. Người cha giàu trong sách có thật hay không vẫn còn tranh luận.
Morgan Housel|Mỹ|sinh 1984|Từng viết chuyên mục tài chính cho The Wall Street Journal và The Motley Fool.
George S. Clason|Mỹ|1874 – 1957|Chủ nhà in bản đồ, viết các truyện Babylon để in tờ rơi cho ngân hàng.
Jim Collins|Mỹ|sinh 1958|Rời Stanford để mở phòng nghiên cứu quản trị ở Colorado.
Eric Ries|Mỹ|sinh 1978|Lập trình viên và người lập công ty IMVU.
Peter Thiel, Blake Masters|Mỹ|sinh 1967 và 1986|Người đồng sáng lập PayPal và cậu sinh viên ghi bài giảng của ông.
W. Chan Kim, Renée Mauborgne|Hàn Quốc, Mỹ|sinh 1951 và 1963|Hai giáo sư ở trường INSEAD, Pháp.
Daron Acemoglu, James A. Robinson|Thổ Nhĩ Kỳ, Anh|sinh 1967 và 1960|Nobel Kinh tế năm 2024, cùng Simon Johnson.
Abhijit V. Banerjee, Esther Duflo|Ấn Độ, Pháp|sinh 1961 và 1972|Hai giáo sư ở MIT, Nobel Kinh tế năm 2019 cùng Michael Kremer.
Thomas Piketty|Pháp|sinh 1971|Dạy ở Trường Kinh tế Paris, gom số liệu thuế của hơn hai mươi nước.
John Maynard Keynes|Anh|1883 – 1946|Nhà kinh tế, người mê ballet và sưu tầm bản thảo của Newton.
Richard H. Thaler, Cass R. Sunstein|Mỹ|sinh 1945 và 1954|Một nhà kinh tế nhận Nobel năm 2017 và một giáo sư luật ở Harvard.
Thomas L. Friedman|Mỹ|sinh 1953|Ba lần nhận Pulitzer, viết về quốc tế cho The New York Times.
Ray Dalio|Mỹ|sinh 1949|Lập quỹ Bridgewater trong căn hộ hai phòng ngủ năm 1975.
Phil Knight|Mỹ|sinh 1938|Vận động viên chạy đường trung bình và kế toán trước khi lập Nike.
Walter Isaacson|Mỹ|sinh 1952|Viết tiểu sử Einstein, Leonardo da Vinci và Benjamin Franklin.
Lão Tử|Trung Quốc|khoảng thế kỷ VI trước Công nguyên|Theo truyền thuyết, ông viết Đạo đức kinh cho người lính gác ải rồi cưỡi trâu đi về phía tây.
Khổng Tử|Trung Quốc|551 – 479 trước Công nguyên|Người thầy nước Lỗ, đi qua nhiều nước xin dùng mà không được, về quê dạy học.
Trang Tử|Trung Quốc|khoảng 369 – 286 trước Công nguyên|Từng giữ một chức nhỏ ở vườn sơn và từ chối làm tể tướng nước Sở.
Tôn Tử|Trung Quốc|khoảng thế kỷ VI trước Công nguyên|Tên Tôn Vũ, tướng nước Ngô thời Xuân Thu.
Niccolò Machiavelli|Ý|1469 – 1527|Thư ký của nước Cộng hòa Firenze, bị bắt và tra tấn khi nhà Medici trở lại.
John Stuart Mill|Anh|1806 – 1873|Học tiếng Hy Lạp từ năm ba tuổi. Ông là một trong những nghị sĩ đầu tiên đòi quyền bầu cử cho phụ nữ.
Jean-Jacques Rousseau|Genève|1712 – 1778|Chép nhạc để sống. Ông viết cả triết học, opera và một cuốn tự truyện rất thật.
Immanuel Kant|Đức|1724 – 1804|Sống cả đời ở Königsberg. Chuyện kể rằng hàng xóm chỉnh đồng hồ theo giờ ông đi dạo.
Seneca|La Mã|khoảng 4 trước Công nguyên – 65|Thầy dạy rồi cố vấn của Nero, viết các bức thư trong ba năm cuối đời.
Aristotle|Hy Lạp|384 – 322 trước Công nguyên|Học trò Plato, thầy của Alexandros Đại đế, viết về gần như mọi thứ.
Jean-Paul Sartre|Pháp|1905 – 1980|Nhà triết học hiện sinh, từ chối nhận Nobel văn chương năm 1964.
Will Durant|Mỹ|1885 – 1981|Cùng vợ là Ariel viết bộ Lịch sử văn minh mười một tập trong bốn mươi năm.
Michael Sandel|Mỹ|sinh 1953|Dạy triết học chính trị ở Harvard từ năm 1980.
`;

export const MORE_AUTHORS = AUTHOR_LINES.trim().split('\n').map((line) => {
  const [name, country, life, bio, ...rest] = line.split('|');
  if (!bio || rest.length) throw new Error(`Dòng tác giả sai số cột: ${name}`);
  return { name: name!, country: country!, life: life!, bio };
});
