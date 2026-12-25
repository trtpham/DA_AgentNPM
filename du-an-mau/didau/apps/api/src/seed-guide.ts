import { MORE_RAW } from './seed-more-guide';

/**
 * Phần kể kỹ của từng tour: giờ giấc từng ngày, món ăn, chỗ ngủ, sức lực, đồ cần mang, thời tiết và câu hỏi riêng.
 * Viết gọn thành chuỗi cho dễ soát; `guideOf` đổi sang dạng lưu trong cơ sở dữ liệu.
 */
export interface Raw {
  /** Mỗi ngày một chuỗi, các mốc cách nhau bằng dấu | và mở đầu bằng giờ. */
  hours: string[];
  food: string[];
  sleep: string[];
  effort: string;
  bring: string[];
  /** 12 tháng, mỗi tháng "thấp nhất-cao nhất-mưa" với mưa từ 0 (khô) tới 3 (mưa nhiều). */
  weather: string;
  asks: string[];
}

export const RAW: Record<string, Raw> = {
  hagiang: {
    hours: [
      '21:00 Hôm trước: lên xe giường nằm ở Hà Nội|04:30 Tới thành phố Hà Giang, nghỉ ở phòng chờ có giường|07:00 Ăn phở sáng, đổi sang xe 16 chỗ|09:30 Dừng ở cổng trời Quản Bạ, nhìn xuống núi đôi|12:00 Ăn trưa ở thị trấn Tam Sơn|14:00 Đi bộ 3 km trong rừng thông Yên Minh|17:30 Về nhà dân, ăn tối cùng gia chủ',
      '07:00 Ăn sáng, chạy đường đèo Thẩm Mã|09:30 Thăm dinh thự họ Vương ở Sà Phìn|11:30 Ăn trưa ở chợ Sà Phìn|13:30 Leo 389 bậc lên cột cờ Lũng Cú|16:00 Ghé nhà sàn trình tường ở Lô Lô Chải|18:30 Ăn tối, dạo phố cổ Đồng Văn',
      '07:30 Ăn sáng, xem chợ nếu trúng Chủ nhật|09:00 Đi bộ 2 km trên đèo Mã Pí Lèng|11:00 Xuống bến Tà Làng, lên thuyền vào hẻm Tu Sản|13:00 Ăn trưa ở Mèo Vạc|15:00 Nghỉ hoặc thăm làng dệt lanh|18:30 Ăn tối, tự do',
      '07:00 Ăn sáng, chạy đường Mậu Duệ về Du Già|10:00 Tắm thác Du Già, nước lạnh quanh năm|12:00 Ăn trưa ở bản|14:00 Về thành phố Hà Giang|16:30 Tắm rửa, ăn nhẹ rồi lên xe|22:30 Tới Hà Nội',
    ],
    food: ['Thắng dền: Bánh nếp nhỏ nổi trong nước gừng đường, ăn buổi tối ở phố cổ Đồng Văn.', 'Mèn mén: Bột ngô đồ hai lần, chan canh, món ăn hằng ngày của người Mông.', 'Phở chua: Bánh phở trộn nước sốt chua ngọt, lạp xưởng và lạc rang.'],
    sleep: ['Nhà dân Quản Bạ: Nhà gỗ ở thôn Nặm Đăm, phòng riêng có chăn dày, nhà tắm chung có nước nóng.', 'Nhà trình tường Đồng Văn: Tường đất dày 50 cm, ấm về đêm. Phòng hai người, nhà tắm riêng.', 'Khách sạn Mèo Vạc: Khách sạn 2 sao ở trung tâm, có thang máy và nước nóng.'],
    effort: 'Mỗi ngày đi bộ 2 đến 4 km, có 389 bậc ở Lũng Cú. Đường nhiều cua, người say xe nên ngồi ghế đầu.',
    bring: ['Áo khoác dày, kể cả mùa hè vì đêm lạnh', 'Giày đế có rãnh', 'Thuốc say xe', 'Tiền mặt, nhiều nơi chưa nhận chuyển khoản', 'Đồ bơi nếu muốn tắm thác'],
    weather: '6-13-0 8-15-0 12-20-1 15-24-1 18-27-2 20-28-3 20-28-3 20-28-3 18-26-2 15-23-1 11-19-0 7-15-0',
    asks: ['Có phải tự lái xe máy không?: Không. Cả đoàn đi xe 16 chỗ có tài xế người địa phương, bạn chỉ xuống đi bộ ở những đoạn đẹp.', 'Trời mưa có đi thuyền sông Nho Quế không?: Nếu nước lên, bến thuyền đóng và chúng tôi hoàn lại vé thuyền, đổi sang thăm làng dệt lanh.', 'Trẻ em có đi được không?: Bé từ 6 tuổi đi được. Đường nhiều cua nên bé dễ say xe hơn người lớn.'],
  },
  sapa: {
    hours: [
      '06:30 Đón ở Hà Nội, lên xe limousine|09:30 Nghỉ ở trạm dừng trên cao tốc|12:00 Tới Sa Pa, ăn trưa|14:00 Đi bộ 6 km qua Lao Chải và Tả Van|17:30 Xe đón ở cuối bản|19:00 Ăn lẩu cá tầm, dạo quanh nhà thờ đá',
      '07:30 Ăn sáng|08:30 Lên ga cáp treo Fansipan|10:00 Đứng trên đỉnh cao 3.143 m|12:30 Ăn trưa ở ga dưới|14:00 Tự do: tắm lá thuốc người Dao hoặc cà phê nhìn xuống thung lũng|19:00 Ăn tối tự chọn ở thị xã',
      '06:30 Ăn sáng sớm, chạy xe đi Bắc Hà|09:00 Đi chợ phiên, xem khu bán ngựa và vải thổ cẩm|11:30 Ăn trưa, có thắng cố cho ai muốn thử|13:00 Lên xe về|18:30 Tới Hà Nội',
    ],
    food: ['Lẩu cá tầm: Cá nuôi trong nước lạnh ở Sa Pa, ăn cùng rau cải mèo.', 'Thịt trâu gác bếp: Xé nhỏ, chấm chẩm chéo, mua về làm quà được.', 'Thắng cố: Nồi thịt ngựa nấu với thảo quả ở chợ Bắc Hà, mùi khá mạnh.'],
    sleep: ['Khách sạn thị xã Sa Pa: Khách sạn 3 sao, cách nhà thờ đá 5 phút đi bộ. Phòng có máy sưởi, ngủ cả hai đêm nên không phải dọn đồ.'],
    effort: 'Ngày đầu đi bộ 6 km, phần lớn xuống dốc. Trên đỉnh Fansipan có khoảng 600 bậc, hoặc đi tàu kéo.',
    bring: ['Áo phao từ tháng 11 tới tháng 3', 'Giày chống trơn, đường bản hay ướt', 'Áo mưa mỏng', 'Khăn và găng tay cho buổi lên đỉnh'],
    weather: '6-12-1 7-14-1 10-18-1 13-21-2 16-23-3 18-24-3 18-24-3 18-24-3 16-22-2 14-20-2 10-17-1 7-13-0',
    asks: ['Lên đỉnh có bị khó thở không?: Đa số khách không sao. Người có bệnh tim hoặc huyết áp nên hỏi bác sĩ và đi chậm trên bậc thang.', 'Cáp treo ngừng vì gió thì sao?: Chúng tôi đổi sang sáng hôm sau. Nếu vẫn không chạy, bạn được hoàn tiền vé cáp.', 'Chuyến không rơi vào Chủ nhật có chợ Bắc Hà không?: Chợ phiên chỉ họp Chủ nhật. Các ngày khác chúng tôi đi chợ Cốc Ly hoặc làng Bản Phố.'],
  },
  halong: {
    hours: [
      '08:00 Đón ở Hà Nội|11:30 Tới cảng Tuần Châu, làm thủ tục|12:30 Lên tàu, nhận phòng, ăn trưa khi tàu chạy|15:00 Chèo kayak qua hang Sáng Tối|17:00 Lớp cuốn nem trên boong, xem mặt trời lặn|19:00 Ăn tối hải sản|21:00 Câu mực ở đuôi tàu',
      '05:45 Pha trà trên boong, đợi mặt trời lên|06:30 Tập nhẹ hoặc ngủ thêm|07:30 Ăn sáng|08:30 Tắm biển ở Ba Trái Đào|10:30 Trả phòng, ăn trưa sớm|12:00 Tàu cập bến, lên xe|15:30 Tới Hà Nội',
    ],
    food: ['Chả mực: Giã tay, rán vàng, ăn với xôi trắng.', 'Ngán: Nướng hoặc nấu cháo, vị đậm hơn nghêu.', 'Mực câu đêm: Câu được con nào bếp tàu hấp ngay con đó.'],
    sleep: ['Phòng trên tàu: Phòng 18 m² có ban công nhìn ra vịnh, giường đôi hoặc hai giường, nhà tắm riêng. Tàu có 18 phòng.'],
    effort: 'Nhẹ nhàng. Chèo kayak khoảng 45 phút, ai không chèo thì ngồi thuyền nan có người đưa.',
    bring: ['Đồ bơi và dép đi nước', 'Kem chống nắng', 'Áo khoác mỏng cho buổi sáng trên boong', 'Túi chống nước cho điện thoại'],
    weather: '14-20-0 14-20-0 17-23-1 21-27-1 24-31-2 26-32-3 26-33-3 25-32-3 24-31-3 22-29-1 18-25-0 15-21-0',
    asks: ['Có say sóng không?: Vịnh kín nên hầu như không có sóng. Ai dễ say vẫn nên uống thuốc trước 30 phút.', 'Cấm biển vì bão thì sao?: Chuyến bị hủy và bạn được hoàn đủ, hoặc đổi sang ngày khác không mất phí.', 'Trên tàu có sóng điện thoại không?: Có ở hầu hết điểm neo. Mạng không dây trên tàu chậm.'],
  },
  ninhbinh: {
    hours: [
      '07:00 Đón ở Hà Nội|09:00 Lên đò Tràng An, đi 3 giờ qua chín hang|12:30 Ăn trưa cơm cháy, dê núi|14:30 Nhận phòng, nghỉ|16:00 Đạp xe 8 km giữa đồng Tam Cốc|19:00 Ăn tối ở nhà vườn',
      '05:30 Leo 500 bậc lên Hang Múa đón nắng|07:30 Về ăn sáng|09:30 Thăm cố đô Hoa Lư|11:30 Ăn trưa|14:00 Đi thuyền nan ở Vân Long, tìm voọc mông trắng|16:30 Lên xe|18:30 Tới Hà Nội',
    ],
    food: ['Cơm cháy: Cơm ép giòn chan sốt thịt dê hoặc tim cật.', 'Dê núi tái chanh: Cuốn lá sung, chấm tương bần.', 'Ốc núi: Chỉ có từ tháng 4 tới tháng 8, hấp sả.'],
    sleep: ['Nhà vườn Tam Cốc: Mười hai phòng quanh ao sen, có xe đạp miễn phí và bữa sáng ngoài hiên.'],
    effort: 'Nhẹ nhàng, trừ 500 bậc ở Hang Múa. Ai không leo thì ở lại uống trà, xe quay lại đón.',
    bring: ['Nón hoặc mũ rộng vành, trên đò không có mái che', 'Giày bám cho bậc đá', 'Ống nhòm nếu bạn có'],
    weather: '14-20-0 15-21-0 18-23-1 21-28-1 24-32-2 26-34-3 26-34-3 25-33-3 24-31-3 21-29-2 18-25-1 15-22-0',
    asks: ['Chắc chắn thấy voọc không?: Không ai hứa được. Chiều mát thì khả năng cao hơn, nên chúng tôi xếp lúc 14 giờ.', 'Người lớn tuổi đi đò ba tiếng được không?: Được. Đò có đệm ngồi, và có tuyến ngắn hai tiếng cho ai cần.'],
  },
  taxua: {
    hours: [
      '07:00 Đón ở Hà Nội|10:00 Dừng ở đèo Thung Khe|12:30 Ăn trưa ở Mộc Châu|14:00 Dạo đồi chè trái tim|16:00 Vào thung lũng mận Nà Ka|19:00 Ăn tối, đốt lửa ngoài sân',
      '07:30 Ăn sáng, uống sữa tươi|09:00 Đi cầu kính hoặc thác Dải Yếm|12:00 Ăn trưa ở Phù Yên|14:00 Lên dốc Bắc Yên, đường nhiều khúc cua|17:00 Tới bản, uống chè shan tuyết|18:30 Ăn tối cùng gia đình anh A Lử',
      '04:45 Dậy, mặc ấm, uống trà gừng|05:15 Đi bộ 2 km ra sống lưng khủng long|06:00 Chờ mặt trời lên trên biển mây|08:00 Về ăn sáng|10:00 Lên xe, ăn trưa dọc đường|17:30 Tới Hà Nội',
    ],
    food: ['Bê chao: Thịt bê xào sả gừng, món quen của Mộc Châu.', 'Cá suối nướng: Kẹp tre nướng than, chấm chẩm chéo.', 'Chè shan tuyết: Hái từ cây cổ thụ ở Tà Xùa, nước vàng và ngọt hậu.'],
    sleep: ['Nhà gỗ Mộc Châu: Nhà gỗ giữa vườn mận, phòng hai người, có lò sưởi chung.', 'Nhà dân Tà Xùa: Ngủ sàn, đệm và chăn sạch, chia khu nam nữ. Nhà tắm chung có nước nóng.'],
    effort: 'Buổi săn mây đi bộ 4 km cả đi lẫn về trên lối mòn hẹp, có đoạn dốc. Ai sợ độ cao nên đứng ở chặng đầu.',
    bring: ['Đèn đội đầu', 'Áo gió và khăn, sáng sớm gió mạnh', 'Giày leo dốc', 'Đồ ấm cho đêm ngủ sàn'],
    weather: '9-17-0 10-19-0 13-23-1 16-26-2 19-28-2 20-28-3 20-28-3 20-27-3 18-26-2 16-24-1 12-21-0 9-18-0',
    asks: ['Không có mây thì sao?: Mây phụ thuộc thời tiết nên chúng tôi không hứa. Từ tháng 12 tới tháng 3, khoảng hai trong ba buổi sáng có mây.', 'Có phòng riêng ở Tà Xùa không?: Có hai phòng riêng, bạn báo trước khi đặt, phụ thu trả tại chỗ.'],
  },
  bangioc: {
    hours: [
      '06:30 Đón ở Hà Nội|11:30 Tới Ba Bể, ăn trưa|13:30 Đi thuyền trên hồ, ghé động Puông|16:00 Tắm hồ hoặc chèo thuyền độc mộc|18:30 Ăn tối ở nhà sàn, nghe đàn tính',
      '07:00 Ăn sáng|08:00 Chạy qua đèo Mã Phục|12:30 Ăn trưa ở Trùng Khánh|14:00 Tới thác Bản Giốc, đi bè lại gần chân thác|16:00 Vào động Ngườm Ngao|18:00 Về làng đá Khuổi Ky',
      '07:00 Ăn sáng|08:00 Đi Pác Bó|10:30 Đi bộ 3 km dọc suối Lê Nin|12:30 Ăn trưa vịt quay bảy vị ở thành phố Cao Bằng|14:00 Lên xe|20:00 Tới Hà Nội',
    ],
    food: ['Vịt quay bảy vị: Ướp bảy thứ gia vị, quay than, da giòn.', 'Bánh cuốn canh: Chấm trong bát nước xương nóng thay cho nước mắm.', 'Hạt dẻ Trùng Khánh: Có từ tháng 9 tới tháng 11, rang ăn nóng.'],
    sleep: ['Nhà sàn Pác Ngòi: Nhà sàn người Tày bên hồ, phòng ngăn riêng, nhà tắm sạch ở tầng dưới.', 'Nhà đá Khuổi Ky: Nhà bằng đá hơn trăm năm, sửa lại thành phòng nghỉ, cách thác 2 km.'],
    effort: 'Nhẹ nhàng. Ngồi xe khá lâu, dài nhất là 5 giờ ngày đầu và 6 giờ ngày cuối.',
    bring: ['Căn cước bản gốc, khu vực biên giới có kiểm tra', 'Áo mưa vì chân thác nhiều hơi nước', 'Gối cổ cho đoạn đường dài'],
    weather: '10-19-0 12-21-0 15-24-1 19-28-1 22-31-2 24-33-3 24-33-3 24-33-3 22-31-2 19-28-1 14-24-0 11-21-0',
    asks: ['Mùa nào thác nhiều nước?: Từ tháng 8 tới tháng 10. Từ tháng 1 tới tháng 4 nước ít nhưng xanh hơn.', 'Có sang bên kia biên giới không?: Không. Đoàn chỉ đi trong phần đất Việt Nam.'],
  },
  hoian: {
    hours: [
      '08:00 Có mặt ở sân bay Tân Sơn Nhất|10:30 Tới Phú Bài, ăn bún bò|13:30 Thăm Đại Nội Huế|16:30 Nhận phòng, nghỉ|18:00 Ăn tối cơm hến và bánh Huế|20:00 Nghe ca Huế trên sông Hương',
      '07:30 Ăn sáng|08:30 Thăm lăng Tự Đức|11:30 Ăn trưa ở phá Tam Giang|14:00 Lên đèo Hải Vân, dừng ở Hải Vân Quan|17:00 Tới Đà Nẵng, tắm biển|19:00 Ăn tối hải sản',
      '07:30 Ăn sáng|08:30 Leo Ngũ Hành Sơn, vào động Huyền Không|11:30 Ăn trưa mì Quảng|14:00 Tự do ở biển Mỹ Khê|20:30 Xem cầu Rồng, cuối tuần rồng phun lửa lúc 21 giờ',
      '08:00 Trả phòng, đi Hội An|09:30 Đạp xe qua làng rau Trà Quế|11:30 Ăn trưa cao lầu|13:30 Học làm đèn lồng, mang về được|16:00 Dạo phố cổ lúc lên đèn, thả hoa đăng|20:30 Ra sân bay Đà Nẵng|23:00 Tới TP. Hồ Chí Minh',
    ],
    food: ['Bún bò Huế: Nước dùng sả và mắm ruốc, ăn sáng.', 'Mì Quảng: Ít nước, nhiều rau, bẻ bánh tráng ăn cùng.', 'Cao lầu: Sợi mì dai chỉ nấu ở Hội An.'],
    sleep: ['Khách sạn bờ nam sông Hương: Khách sạn 3 sao, đi bộ ra phố đi bộ 5 phút.', 'Khách sạn biển Mỹ Khê: Khách sạn 4 sao, qua đường là biển. Ngủ hai đêm liền.'],
    effort: 'Nhẹ nhàng. Ngũ Hành Sơn có 156 bậc, có thang máy cho ai cần. Đạp xe 6 km đường bằng.',
    bring: ['Căn cước bản gốc để lên máy bay', 'Áo có tay và quần dài khi vào lăng, chùa', 'Đồ bơi', 'Ô gấp từ tháng 9 tới tháng 12'],
    weather: '19-25-1 19-26-0 21-28-0 23-31-0 25-33-1 26-34-1 26-34-1 26-34-1 24-32-2 23-29-3 21-27-3 19-25-2',
    asks: ['Vé máy bay đã có trong giá chưa?: Có. Gồm vé khứ hồi và 7 kg xách tay. Hành lý ký gửi mua thêm khi điền danh sách khách.', 'Tháng 10 Hội An có ngập không?: Có năm nước lên vài ngày. Nếu phố cổ ngập, chúng tôi đổi lịch hoặc hoàn phần Hội An.', 'Chuyến bay bị đổi giờ thì sao?: Chúng tôi báo ngay qua tin nhắn và dời lịch theo giờ mới, bạn không phải trả thêm.'],
  },
  phongnha: {
    hours: [
      '19:30 Hôm trước: lên tàu ở ga Hà Nội, khoang 4 giường|05:30 Tới ga Đồng Hới, ăn cháo canh|08:00 Nhận phòng sớm, nghỉ|11:30 Ăn trưa bên sông Son|13:30 Đi thuyền vào động Phong Nha|17:00 Bơi hoặc đạp xe dọc sông|19:00 Ăn tối',
      '07:30 Ăn sáng|08:30 Đi bộ 7 km trong động Thiên Đường|12:30 Ăn trưa kiểu dã ngoại|14:00 Đu dây 400 m, bơi vào hang Tối|15:30 Tắm bùn trong hang|18:30 Về ăn tối, đốt lửa',
      '05:30 Ra cồn cát Quang Phú trượt cát|08:00 Ăn sáng, tắm biển Nhật Lệ|11:30 Ăn trưa|13:00 Nghỉ ở khách sạn trong phố|18:00 Lên tàu về|05:00 Sáng hôm sau tới Hà Nội',
    ],
    food: ['Cháo canh: Sợi bột to nấu với cá lóc, ăn kèm ram.', 'Bánh bột lọc: Tôm thịt, gói lá chuối, chấm nước mắm cay.', 'Gà đồi nướng muối ớt: Ăn trưa ở rừng, xé tay.'],
    sleep: ['Nhà nghỉ ven sông Son: Nhà nghỉ có hồ bơi nhìn ra sông và núi đá, phòng hai người.', 'Trên tàu: Khoang 4 giường mềm, có điều hòa, chăn gối thay mới.'],
    effort: 'Cần sức khỏe tốt. Ngày hai đi bộ 7 km, đu dây và bơi 200 m có áo phao. Khách phải biết bơi.',
    bring: ['Đồ bơi và quần áo thay, bùn khó giặt', 'Dép có quai hậu', 'Đèn pin nhỏ', 'Túi chống nước'],
    weather: '16-22-1 17-23-1 19-26-1 22-30-1 24-33-1 26-34-1 26-34-1 25-33-2 23-31-3 22-28-3 19-25-2 17-22-1',
    asks: ['Không biết bơi có đi được không?: Bạn vẫn đi được, nhưng ở lại bờ trong phần hang Tối. Có thuyền kayak và ghế nằm chờ.', 'Tháng nào không vào hang được?: Từ giữa tháng 9 tới tháng 11 nước sông lên, động Phong Nha và hang Tối có thể đóng vài ngày.', 'Có giới hạn tuổi không?: Phần đu dây dành cho khách từ 16 đến 60 tuổi, nặng 40 đến 100 kg.'],
  },
  lyson: {
    hours: [
      '06:00 Đón ở Đà Nẵng|08:30 Tới cảng Sa Kỳ, làm thủ tục|09:30 Tàu cao tốc ra đảo, chạy 35 phút|11:30 Ăn trưa gỏi tỏi|14:00 Thăm chùa Hang và cổng Tò Vò|16:30 Lên đỉnh Thới Lới xem hoàng hôn|19:00 Ăn tối hải sản',
      '07:00 Ăn sáng|08:00 Ca nô sang đảo Bé|09:00 Lặn ngắm san hô cùng người hướng dẫn|12:00 Ăn trưa nhà dân|13:30 Đi xe điện quanh ruộng tỏi|16:00 Về đảo Lớn, tự do|19:00 Ăn tối, đi chợ đêm',
      '06:30 Ăn sáng|07:30 Thăm Âm linh tự và nhà trưng bày đội Hoàng Sa|09:30 Mua tỏi tại ruộng|11:00 Lên tàu về đất liền|12:30 Ăn trưa cá bống sông Trà|14:00 Lên xe|17:00 Tới Đà Nẵng',
    ],
    food: ['Gỏi tỏi: Ngồng tỏi non trộn lạc rang, có theo mùa.', 'Ốc cừ: Luộc sả, chấm mắm gừng.', 'Cá bống sông Trà: Kho khô, ăn với cơm trắng.'],
    sleep: ['Nhà nghỉ trên đảo: Nhà nghỉ mới gần cầu cảng, phòng có điều hòa và nước nóng, nhìn ra biển.'],
    effort: 'Nhẹ nhàng. Lên đỉnh Thới Lới đi xe tới lưng chừng rồi bộ 15 phút.',
    bring: ['Căn cước để lên tàu', 'Đồ bơi, áo chống nắng khi lặn', 'Kem chống nắng không hại san hô', 'Tiền mặt, trên đảo ít máy rút tiền'],
    weather: '21-26-1 21-27-0 23-29-0 25-31-0 26-33-1 27-33-1 27-33-1 27-33-1 26-32-2 25-30-3 23-28-3 22-26-2',
    asks: ['Biển động thì sao?: Tàu ngừng chạy khi có gió mạnh. Chuyến bị hủy và bạn được hoàn đủ. Nếu đang ở đảo, tiền phòng đêm thêm chúng tôi trả.', 'Không biết bơi có lặn được không?: Được. Bạn mặc áo phao và nằm úp nhìn xuống, người hướng dẫn kéo phao.'],
  },
  gandadia: {
    hours: [
      '20:00 Hôm trước: lên tàu ở ga Sài Gòn|07:30 Tới ga Diêu Trì, ăn bún chả cá|09:30 Thăm tháp Đôi|12:00 Ăn trưa, nhận phòng|15:30 Tắm biển Quy Nhơn|19:00 Ăn bánh xèo tôm nhảy, dạo biển',
      '07:30 Ăn sáng|08:30 Ca nô ra Kỳ Co, tắm và lặn ngắm san hô|12:00 Ăn trưa hải sản ở Nhơn Lý|15:30 Đi bộ dọc Eo Gió|17:30 Xem hoàng hôn|19:00 Ăn tối',
      '07:30 Trả phòng, chạy ven biển vào nam|09:30 Dừng ở đầm Ô Loan|11:00 Gành Đá Đĩa lúc nắng xiên vào cột đá|12:30 Ăn trưa sò huyết|14:30 Thăm nhà thờ Mằng Lăng|17:00 Tới Tuy Hòa, tháp Nhạn|19:00 Ăn tối',
      '04:00 Dậy sớm đi mũi Điện|05:15 Đón bình minh ở hải đăng|08:00 Tắm Bãi Môn, ăn sáng|12:00 Ăn trưa mắt cá ngừ|14:00 Nghỉ ở khách sạn|18:30 Lên tàu về|05:30 Sáng hôm sau tới TP. Hồ Chí Minh',
    ],
    food: ['Bún chả cá: Nước dùng nấu từ xương cá, chả dai, ăn sáng.', 'Bánh xèo tôm nhảy: Tôm còn nhảy khi thả vào chảo, cuốn bánh tráng.', 'Mắt cá ngừ tiềm: Hầm thuốc bắc trong thố đất ở Tuy Hòa.'],
    sleep: ['Khách sạn biển Quy Nhơn: Khách sạn 3 sao nhìn ra vịnh, ngủ hai đêm liền.', 'Khách sạn Tuy Hòa: Khách sạn 3 sao gần quảng trường Nghinh Phong.', 'Trên tàu: Khoang 4 giường mềm, có điều hòa.'],
    effort: 'Nhẹ nhàng. Mũi Điện đi bộ dốc 1 km trong bóng tối, có đèn.',
    bring: ['Đồ bơi, dép đi nước vì đá ở gành trơn', 'Đèn pin cho buổi đi mũi Điện', 'Mũ có quai, gió biển mạnh'],
    weather: '21-26-1 22-27-0 23-29-0 25-31-0 26-33-1 27-34-1 27-34-1 27-34-1 26-33-2 25-30-3 24-28-3 22-27-2',
    asks: ['Có xuống tận mép đá được không?: Được khi sóng nhỏ. Người dẫn đoàn sẽ chỉ chỗ đứng an toàn, đừng đi quá vạch sơn.', 'Tàu đêm có ồn không?: Có tiếng bánh tàu. Chúng tôi phát nút tai và bịt mắt.'],
  },
  phanrang: {
    hours: [
      '21:30 Hôm trước: lên xe giường nằm ở TP. Hồ Chí Minh|05:00 Tới Phan Rang, tắm rửa, nghỉ|08:00 Ăn sáng bánh căn|09:30 Thăm tháp Po Klong Garai|12:00 Ăn trưa cơm gà|15:30 Ra đồi cát Nam Cương, xem đàn cừu|18:30 Ăn tối, tắm biển Ninh Chữ',
      '07:30 Ăn sáng|08:30 Vườn nho Thái An, thử nho và mật nho|10:00 Hang Rái, xem sóng tràn qua rạn san hô cổ|12:00 Ăn trưa trên bè ở Vĩnh Hy|14:00 Tàu đáy kính ngắm san hô|17:00 Nhận phòng|18:30 Ăn tối bên vịnh',
      '07:30 Ăn sáng|08:30 Chạy đường ven biển Bình Tiên|10:30 Tới Nha Trang, tắm biển|12:30 Ăn trưa bún sứa|14:00 Thăm tháp Bà|15:30 Lên xe về|23:30 Tới TP. Hồ Chí Minh',
    ],
    food: ['Bánh căn: Đổ khuôn đất, chấm nước mắm hoặc cá kho.', 'Thịt cừu nướng: Cừu thả ngay quanh Phan Rang, ăn với rau rừng.', 'Bún sứa: Nước trong, sứa giòn, món sáng của Nha Trang.'],
    sleep: ['Khách sạn Ninh Chữ: Khách sạn 3 sao có hồ bơi, cách biển 100 m.', 'Nhà nghỉ Vĩnh Hy: Nhà nghỉ trên dốc, mọi phòng nhìn xuống vịnh.'],
    effort: 'Nhẹ nhàng, nhưng nắng gắt. Đi bộ trên cát khoảng 1 km.',
    bring: ['Khăn che mặt, gió cát mạnh', 'Kính râm', 'Uống nhiều nước, mang bình riêng', 'Đồ bơi'],
    weather: '22-29-0 22-30-0 23-31-0 25-33-0 26-34-1 26-34-1 26-34-1 26-34-1 25-33-1 24-31-2 24-30-2 23-29-1',
    asks: ['Trưa có phải đi ngoài nắng không?: Không. Lịch xếp nghỉ từ 12 đến 15 giờ, đồi cát đi lúc chiều mát.', 'Tàu đáy kính có thấy san hô không?: Có, rõ nhất từ tháng 3 tới tháng 8 khi nước trong.'],
  },
  dalat: {
    hours: [
      '22:00 Hôm trước: lên xe giường nằm ở TP. Hồ Chí Minh|05:30 Tới Đà Lạt, ăn bánh mì xíu mại|08:00 Nhận phòng sớm|09:30 Thăm ga xe lửa cũ, đi tàu tới Trại Mát|12:00 Ăn trưa lẩu gà lá é|14:30 Chùa Linh Phước, vườn hoa|18:30 Ăn tối, dạo chợ đêm',
      '07:00 Ăn sáng|08:00 Bắt đầu đi bộ 9 km ở rừng Lang Biang cùng anh K’Tuấn|12:00 Ăn trưa trong rừng|15:00 Về chân núi, nghỉ|17:30 Giao lưu cồng chiêng, rượu cần|20:30 Về khách sạn',
      '04:30 Đi Cầu Đất săn mây|06:30 Uống cà phê giữa vườn, xem rang tay|09:00 Về ăn sáng, trả phòng|11:30 Ăn trưa|12:30 Lên xe|19:30 Tới TP. Hồ Chí Minh',
    ],
    food: ['Lẩu gà lá é: Lá é thơm như húng chanh, ăn khi trời lạnh.', 'Bánh mì xíu mại: Chấm bánh vào chén xíu mại nóng, ăn sáng.', 'Cà phê Arabica Cầu Đất: Vị chua nhẹ, mua hạt tại vườn.'],
    sleep: ['Khách sạn đồi thông: Khách sạn 3 sao trên đồi, cách chợ 2 km, phòng nhìn ra rừng thông. Ngủ hai đêm liền.'],
    effort: 'Ngày hai đi bộ 9 km trong rừng, lên cao 400 m. Có đường tắt 4 km cho ai mệt.',
    bring: ['Áo ấm, sáng sớm khoảng 12 đến 15 độ', 'Giày đi rừng', 'Áo mưa từ tháng 5 tới tháng 10', 'Tất dài chống vắt mùa mưa'],
    weather: '11-22-0 11-24-0 13-25-1 14-26-1 16-26-2 16-25-2 16-24-3 16-24-3 16-24-3 15-23-3 14-22-1 12-21-0',
    asks: ['Mưa có đi rừng không?: Mưa nhỏ vẫn đi, đường ngắn lại còn 4 km. Mưa to đổi sang vườn cà phê trong nhà kính.', 'Bé 8 tuổi đi bộ 9 km nổi không?: Bé hay vận động đi được. Nếu không, bé cùng một phụ huynh đi đường 4 km.'],
  },
  yokdon: {
    hours: [
      '21:00 Hôm trước: lên xe giường nằm ở TP. Hồ Chí Minh|05:00 Tới Buôn Ma Thuột, nghỉ|08:00 Ăn bún đỏ|09:30 Bảo tàng cà phê, thử bốn loại hạt|12:00 Ăn trưa|14:00 Thác Dray Nur|18:30 Ăn tối, nghe kể sử thi ở buôn',
      '06:30 Ăn sáng, đi Yok Đôn|08:00 Nghe dặn cách đi cùng voi|08:30 Đi bộ 4 km sau đàn voi|12:00 Ăn trưa cơm lam ở trạm rừng|14:00 Xem voi tắm sông Sêrêpôk|17:00 Về thành phố|18:30 Ăn tối',
      '07:00 Trả phòng, đi hồ Lắk|09:00 Thuyền độc mộc trên hồ|10:30 Đi bộ quanh buôn Jun|12:00 Ăn trưa chả cá thát lát|13:30 Lên xe|21:30 Tới TP. Hồ Chí Minh',
    ],
    food: ['Bún đỏ: Sợi to nhuộm hạt điều, ăn với trứng cút và rau cần.', 'Cơm lam gà nướng: Gạo nếp nướng trong ống tre, chấm muối lá é.', 'Chả cá thát lát: Cá hồ Lắk, quết tay, chiên giòn.'],
    sleep: ['Khách sạn trung tâm: Khách sạn 3 sao gần Ngã Sáu, ngủ hai đêm liền, có bữa sáng tự chọn.'],
    effort: 'Đi bộ 4 km trong rừng thưa, đường bằng. Trời nóng từ tháng 3 tới tháng 4.',
    bring: ['Quần áo màu trầm khi đi gần voi', 'Mũ và 1,5 lít nước', 'Thuốc chống muỗi', 'Không mang đồ ăn vào gần voi'],
    weather: '17-28-0 18-30-0 20-32-0 22-34-1 22-32-2 22-30-3 21-30-3 21-29-3 21-29-3 20-29-2 19-28-1 18-27-0',
    asks: ['Vì sao không được cưỡi voi?: Lưng voi không sinh ra để chở người. Vườn đã bỏ cưỡi voi, chúng tôi chỉ đi bộ theo chúng.', 'Đứng gần voi tới đâu?: Tối thiểu 10 m, trừ khi người chăm voi cho phép lại gần hơn.'],
  },
  mangden: {
    hours: [
      '06:30 Đón ở Đà Nẵng|10:30 Nghỉ ở đèo Lò Xo|13:00 Tới Kon Tum, ăn gỏi lá|15:00 Nhà thờ gỗ và tòa giám mục|16:30 Làng Kon K’Tu, chèo thuyền trên sông Đắk Bla|19:00 Ăn tối',
      '07:30 Ăn sáng, chạy lên Măng Đen|09:30 Đi bộ 5 km quanh hồ Đắk Ke|12:00 Ăn trưa gà nướng cơm lam|14:00 Thác Pa Sỹ|16:00 Vườn hoa và tượng gỗ|19:00 Đốt lửa, uống rượu cần, xem sao',
      '07:00 Ăn sáng|08:00 Dạo rừng thông buổi sớm|09:30 Xuống đèo Violak|12:30 Ăn trưa ở Ba Tơ|14:00 Lên xe|17:30 Tới Đà Nẵng',
    ],
    food: ['Gỏi lá: Hơn bốn mươi loại lá rừng, cuốn với thịt ba chỉ và tôm.', 'Gà nướng cơm lam: Gà đồi nướng than, chấm muối ớt xanh.', 'Rượu cần: Uống chung một ghè, không bắt buộc.'],
    sleep: ['Khách sạn Kon Tum: Khách sạn 3 sao bên sông, phòng hai người.', 'Nhà gỗ Măng Đen: Nhà gỗ giữa rừng thông, có lò sưởi, đêm xuống khoảng 12 độ vào mùa đông.'],
    effort: 'Ngày hai đi bộ 5 km đường rừng bằng phẳng và 200 bậc xuống thác.',
    bring: ['Áo ấm cho buổi tối', 'Giày đi bộ', 'Đèn pin', 'Áo mưa từ tháng 6 tới tháng 10'],
    weather: '10-20-0 11-22-0 13-24-0 15-26-1 17-26-2 18-25-2 18-24-3 18-24-3 17-24-3 16-23-2 13-21-1 11-20-0',
    asks: ['Đường đèo có khó đi không?: Đường đã trải nhựa. Mùa mưa có đoạn sửa, xe chạy chậm hơn khoảng một giờ.', 'Tháng nào có hoa anh đào?: Thường nở cuối tháng 12 tới giữa tháng 1, mỗi năm lệch nhau vài tuần.'],
  },
  cairang: {
    hours: [
      '07:00 Đón ở TP. Hồ Chí Minh|10:30 Tới làng hoa Sa Đéc, đi giữa các giàn hoa trên nước|12:00 Ăn trưa hủ tiếu Sa Đéc|13:30 Nhà cổ Huỳnh Thủy Lê|16:00 Tới Cần Thơ, nhận phòng|18:30 Ăn tối trên bến Ninh Kiều, nghe đờn ca tài tử',
      '05:00 Xuống ghe đi chợ nổi|05:45 Ăn hủ tiếu trên ghe giữa chợ|07:30 Lò làm hủ tiếu, thử tráng bánh|09:00 Vườn trái cây, ăn tại vườn|12:00 Ăn trưa lẩu mắm|13:30 Chạy lên Châu Đốc|16:30 Miếu Bà Chúa Xứ, lên núi Sam ngắm đồng|19:00 Ăn tối',
      '06:30 Ăn bún cá Châu Đốc|08:00 Tắc ráng vào rừng tràm Trà Sư|09:00 Đổi sang xuồng chèo, đi giữa bèo xanh|11:30 Ăn trưa cá lóc nướng|13:00 Mua mắm ở chợ Châu Đốc|14:00 Lên xe|19:30 Tới TP. Hồ Chí Minh',
    ],
    food: ['Hủ tiếu trên ghe: Bưng tô ăn giữa chợ nổi lúc trời chưa sáng rõ.', 'Lẩu mắm: Mắm cá linh, ăn với bông súng và điên điển.', 'Cá lóc nướng trui: Nướng rơm, cuốn bánh tráng với rau vườn.'],
    sleep: ['Khách sạn bến Ninh Kiều: Khách sạn 3 sao, đi bộ ra bến ghe 3 phút.', 'Khách sạn Châu Đốc: Khách sạn 3 sao gần chợ, có phòng nhìn ra sông Hậu.'],
    effort: 'Nhẹ nhàng, hợp gia đình có người lớn tuổi. Ngày hai dậy lúc 4 giờ rưỡi.',
    bring: ['Mũ và áo chống nắng', 'Dép dễ xỏ để lên xuống ghe', 'Thuốc chống muỗi', 'Túi giữ mùi nếu mua mắm'],
    weather: '21-30-0 22-31-0 23-33-0 24-34-1 25-33-2 24-32-2 24-32-2 24-31-2 24-31-3 24-31-3 24-30-2 22-30-0',
    asks: ['Chợ nổi còn đông không?: Ít ghe hơn mười năm trước. Đi trước 6 giờ sáng vẫn thấy ghe bán sỉ, nên chúng tôi xuất phát lúc 5 giờ.', 'Mùa nước nổi là khi nào?: Từ tháng 9 tới tháng 11. Rừng tràm đẹp nhất lúc này.', 'Ngồi ghe có áo phao không?: Có, đủ cỡ cho cả trẻ em, bắt buộc mặc.'],
  },
  datmui: {
    hours: [
      '06:00 Đón ở TP. Hồ Chí Minh|12:00 Ăn trưa bún bò cay Bạc Liêu|13:30 Nhà công tử Bạc Liêu|15:00 Cánh đồng điện gió|18:00 Tới Cà Mau, ăn tối lẩu mắm U Minh',
      '07:00 Ăn sáng bún nước lèo|08:00 Chạy xuống Đất Mũi|10:30 Lên vỏ lãi, xuyên rừng đước|11:30 Đứng ở cột mốc tọa độ quốc gia|12:30 Ăn trưa cua Cà Mau|15:00 Xem dân bắt cá thòi lòi|17:30 Ngắm mặt trời lặn trên biển phía tây|19:00 Ăn tối ở nhà dân',
      '05:45 Ngắm mặt trời lên trên biển phía đông|07:00 Ăn sáng|08:00 Chợ Năm Căn, mua khô và cua|10:00 Lên xe|12:30 Ăn trưa ở Sóc Trăng|19:00 Tới TP. Hồ Chí Minh',
    ],
    food: ['Cua Cà Mau: Hấp hoặc rang me, mùa chắc thịt từ tháng 10 tới tháng 2.', 'Cá thòi lòi nướng muối ớt: Loài cá biết leo cây ở bãi bùn.', 'Vọp nướng mỡ hành: Bắt dưới gốc đước.'],
    sleep: ['Khách sạn Cà Mau: Khách sạn 3 sao ở trung tâm phường.', 'Nhà dân trong rừng đước: Nhà sàn trên nước, phòng ngăn riêng, có màn và quạt. Nhà tắm chung.'],
    effort: 'Nhẹ nhàng, nhưng ngồi xe lâu: 6 tới 7 giờ ngày đầu và ngày cuối.',
    bring: ['Thuốc chống muỗi, rừng đước nhiều muỗi', 'Sạc dự phòng, có lúc mất điện', 'Dép lội bùn được', 'Đồ ngủ dài tay'],
    weather: '22-30-0 23-31-0 24-32-0 25-33-1 25-33-2 25-32-3 25-31-3 25-31-3 25-31-3 24-31-3 24-30-2 23-29-1',
    asks: ['Vì sao ở Đất Mũi thấy cả mặt trời mọc và lặn trên biển?: Mũi nhô ra giữa hai biển, đông và tây, nên sáng nhìn một bên, chiều nhìn bên kia.', 'Nhà dân có điều hòa không?: Không, có quạt và gió rừng. Nếu cần điều hòa, bạn báo trước để đổi sang khách sạn Năm Căn.'],
  },
  phuquoc: {
    hours: [
      '11:00 Có mặt ở sân bay Tân Sơn Nhất|13:30 Tới đảo, nhận phòng|15:30 Nhà thùng nước mắm trăm năm|17:00 Xem mặt trời lặn ở Bãi Trường|18:30 Ăn tối ở chợ đêm, tự chọn hàng',
      '08:00 Ăn sáng, xuống cảng An Thới|09:00 Ca nô ra hòn Gầm Ghì, lặn ngắm san hô|11:00 Hòn Mây Rút Trong, tắm biển|12:30 Ăn trưa trên bè|14:30 Hòn Móng Tay|16:30 Về khách sạn|19:00 Ăn tối',
      '07:30 Ăn sáng|08:30 Đi bộ 5 km trong rừng quốc gia|12:00 Ăn trưa ghẹ ở làng chài Rạch Vẹm|14:30 Vườn tiêu, rượu sim|16:30 Về khách sạn, chiều tự do',
      '07:30 Ăn sáng, trả phòng|08:30 Bãi Sao, cát trắng mịn nhất đảo|11:30 Ăn trưa tự chọn|13:30 Ra sân bay|16:00 Tới TP. Hồ Chí Minh',
    ],
    food: ['Gỏi cá trích: Cá sống tái chanh, cuốn bánh tráng với dừa nạo.', 'Bún quậy: Tự pha nước chấm, ăn ở bất kỳ ngõ nào.', 'Ghẹ Hàm Ninh: Nhỏ con, chắc thịt, hấp chấm muối tiêu chanh.'],
    sleep: ['Khách sạn Bãi Trường: Khách sạn 4 sao, hồ bơi nhìn ra biển phía tây. Ngủ ba đêm một chỗ, bữa sáng tự chọn.'],
    effort: 'Nhẹ nhàng. Ngày ba đi bộ 5 km đường rừng bằng, có đoạn lội suối cạn.',
    bring: ['Căn cước bản gốc để lên máy bay', 'Đồ bơi, áo chống nắng khi lặn', 'Giày đi rừng', 'Thuốc say sóng nếu dễ say ca nô'],
    weather: '22-31-0 23-31-0 24-32-0 25-33-1 26-32-2 26-31-3 25-30-3 25-30-3 25-30-3 24-30-3 24-31-1 23-31-0',
    asks: ['Vé máy bay đã có trong giá chưa?: Có, gồm vé khứ hồi và 7 kg xách tay.', 'Mùa mưa có đi bốn đảo được không?: Từ tháng 6 tới tháng 9 biển phía nam hay động. Khi cảng đóng, chúng tôi đổi sang bắc đảo và hoàn tiền ca nô.', 'Có phải mặc áo phao khi lặn không?: Có, bắt buộc với mọi khách, kể cả người bơi giỏi.'],
  },
  condao: {
    hours: [
      '06:00 Có mặt ở sân bay Tân Sơn Nhất|08:30 Tới Cỏ Ống, ăn sáng|10:00 Bảo tàng Côn Đảo|12:00 Ăn trưa, nhận phòng|15:00 Trại Phú Hải và chuồng cọp|18:30 Ăn tối|22:30 Viếng nghĩa trang Hàng Dương',
      '07:30 Ăn sáng|08:30 Tàu ra hòn Bảy Cạnh|09:30 Lặn ngắm san hô, có người kèm|12:00 Ăn trưa ở trạm kiểm lâm|13:30 Đi bộ trong rừng ngập mặn|16:00 Về thị trấn. Mùa rùa: ai đăng ký thì ở lại trạm qua đêm|19:00 Ăn tối',
      '07:00 Ăn sáng, trả phòng|08:00 Đi bộ 2 km xuyên rừng ra bãi Ông Đụng|11:30 Ăn trưa|13:30 Bãi Đầm Trầu, xem máy bay hạ cánh|15:30 Ra sân bay|17:30 Tới TP. Hồ Chí Minh',
    ],
    food: ['Ốc vú nàng: Nướng mỡ hành, chỉ được bán cỡ lớn.', 'Mứt hạt bàng: Hạt bàng rang muối hoặc đường, đặc sản của đảo.', 'Cháo hàu: Ăn khuya sau khi viếng nghĩa trang.'],
    sleep: ['Khách sạn ven biển: Khách sạn 3 sao trên đường Tôn Đức Thắng, đi bộ ra chợ 5 phút. Ngủ hai đêm liền.'],
    effort: 'Vừa sức. Đi bộ 2 đến 4 km mỗi ngày, đường rừng có bậc đá.',
    bring: ['Quần áo kín đáo, màu sẫm khi viếng nghĩa trang', 'Đồ bơi', 'Đèn pin ánh đỏ nếu xem rùa', 'Căn cước bản gốc'],
    weather: '24-29-0 24-29-0 25-31-0 26-32-0 26-32-2 26-31-2 25-31-2 25-31-2 25-31-3 25-30-2 25-30-1 24-29-0',
    asks: ['Xem rùa đẻ trứng cần gì?: Mùa rùa từ tháng 4 tới tháng 11. Bạn đăng ký với vườn quốc gia qua chúng tôi trước 7 ngày, ngủ lại trạm một đêm, không dùng đèn trắng.', 'Mùa gió chướng có đi được không?: Từ tháng 11 tới tháng 2 biển động, tàu ra hòn Bảy Cạnh có thể ngừng. Khi đó chúng tôi đổi sang đi bộ và hoàn tiền tàu.'],
  },
  baden: {
    hours: [
      '06:00 Đón ở TP. Hồ Chí Minh, phát bánh mì|07:45 Tới địa đạo Bến Đình|08:00 Xem phim ngắn, chui thử 40 m đường hầm|10:30 Rời Củ Chi|11:45 Ăn trưa bánh tráng phơi sương ở Trảng Bàng|13:30 Lên cáp treo núi Bà Đen|14:00 Đỉnh núi cao 986 m, tượng Phật Bà|16:30 Xuống núi, mua muối tôm|19:00 Về tới điểm đón',
    ],
    food: ['Bánh tráng phơi sương: Cuốn thịt luộc với hơn mười loại rau rừng.', 'Bánh canh Trảng Bàng: Sợi bột gạo trong, giò heo hầm.', 'Muối tôm Tây Ninh: Mua về chấm trái cây.'],
    sleep: [],
    effort: 'Nhẹ nhàng. Đường hầm thấp và hẹp, ai sợ chỗ kín thì đi lối trên mặt đất.',
    bring: ['Giày thể thao, quần áo dễ giặt', 'Áo khoác mỏng, trên đỉnh thấp hơn dưới chân 6 độ', 'Mũ và nước uống'],
    weather: '21-32-0 22-33-0 24-35-0 25-36-1 25-34-2 25-33-2 24-32-2 24-32-2 24-32-3 24-31-3 23-31-1 21-31-0',
    asks: ['Vé cáp treo có trong giá chưa?: Có, vé khứ hồi lên đỉnh Vân Sơn.', 'Cuối tuần có đông không?: Đông nhất là Rằm tháng Giêng và Chủ nhật. Đi thứ Bảy đỡ phải xếp hàng.'],
  },
};

const pair = (line: string): [string, string] => {
  const at = line.indexOf(': ');
  return at < 0 ? [line, ''] : [line.slice(0, at), line.slice(at + 2)];
};

export interface SeedGuide {
  hours: { at: string; text: string }[][];
  food: { name: string; text: string }[];
  sleep: { name: string; text: string }[];
  effort: string;
  bring: string[];
  weather: { low: number; high: number; rain: number }[];
  asks: { q: string; a: string }[];
}

export function guideOf(key: string): SeedGuide {
  const raw = RAW[key] ?? MORE_RAW[key];
  if (!raw) return { hours: [], food: [], sleep: [], effort: '', bring: [], weather: [], asks: [] };
  const named = (lines: string[]) => lines.map(pair).map(([name, text]) => ({ name, text }));
  return {
    hours: raw.hours.map((day) => day.split('|').map((line) => ({ at: line.slice(0, 5), text: line.slice(6) }))),
    food: named(raw.food),
    sleep: named(raw.sleep),
    effort: raw.effort,
    bring: raw.bring,
    weather: raw.weather.split(' ').map((month) => {
      const [low, high, rain] = month.split('-').map(Number);
      return { low: low!, high: high!, rain: rain! };
    }),
    asks: raw.asks.map(pair).map(([q, a]) => ({ q: q.endsWith('?') ? q : `${q}?`, a })),
  };
}
