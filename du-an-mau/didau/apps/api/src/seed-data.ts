import type { Region, Stop } from './db/types';

type Row = [title: string, place: string, lon: number, lat: number, text: string, meals: string, stay: string];

export interface TourSeed {
  title: string;
  region: Region;
  place: string;
  from: string;
  km: number;
  transport: string;
  level: number;
  summary: string;
  highlights: string[];
  price: number;
  single: number;
  /** Lời khách kể, để đánh giá mẫu đọc như người thật đã đi. */
  stories: string[];
  days: Row[];
}

export const stops = (rows: Row[]): Stop[] => rows.map(([title, place, lon, lat, text, meals, stay]) => ({ title, place, at: [lon, lat], text, meals, stay }));

const T = 'Trưa, tối';
const S = 'Sáng, trưa';
const D = 'Sáng, trưa, tối';

export const TOURS: TourSeed[] = [
  { title: 'Hà Giang, vòng cung đá Đồng Văn', region: 'north', place: 'Hà Giang', from: 'Hà Nội', km: 300, transport: 'Xe giường nằm, xe 16 chỗ', level: 2, price: 4_690_000, single: 850_000, summary: 'Bốn ngày qua Quản Bạ, Đồng Văn, Mã Pí Lèng và sông Nho Quế.', highlights: ['Đi thuyền dưới hẻm Tu Sản', 'Ngủ nhà trình tường ở phố cổ Đồng Văn', 'Chợ phiên Mèo Vạc nếu đi cuối tuần'], stories: ['Đứng trên cột cờ Lũng Cú gió thổi suýt bay nón. Con gái tôi đòi đi lại ngay tháng sau.', 'Hẻm Tu Sản cao dựng hai bên, ngồi thuyền chỉ biết ngửa cổ nhìn. Đường đèo hơi nhiều cua, nhớ mang thuốc say xe.', 'Đêm ngủ nhà trình tường ấm lạ. Sáng ra bà chủ nhà rót cho bát mèn mén nóng.'], days: [
    ['Hà Nội lên Quản Bạ', 'Quản Bạ', 105.0, 23.05, 'Xe đêm tới thành phố Hà Giang, ăn sáng rồi lên cổng trời Quản Bạ ngắm núi đôi. Chiều đi bộ trong rừng thông Yên Minh.', T, 'Nhà dân Quản Bạ'],
    ['Dinh thự họ Vương và Lũng Cú', 'Đồng Văn', 105.36, 23.28, 'Thăm dinh thự họ Vương ở Sà Phìn, leo 389 bậc lên cột cờ Lũng Cú. Tối dạo phố cổ Đồng Văn.', D, 'Nhà trình tường Đồng Văn'],
    ['Mã Pí Lèng và sông Nho Quế', 'Mèo Vạc', 105.41, 23.16, 'Đi bộ một đoạn đèo Mã Pí Lèng, xuống bến thuyền vào hẻm Tu Sản.', D, 'Khách sạn Mèo Vạc'],
    ['Du Già về Hà Nội', 'Du Già', 105.22, 22.92, 'Tắm thác Du Già, ăn trưa tại bản rồi về Hà Nội trong đêm.', S, 'Về Hà Nội'],
  ] },
  { title: 'Sa Pa, lên đỉnh Fansipan', region: 'north', place: 'Lào Cai', from: 'Hà Nội', km: 315, transport: 'Xe limousine', level: 2, price: 3_490_000, single: 900_000, summary: 'Đi bộ qua bản Lao Chải, Tả Van, lên Fansipan bằng cáp treo và xuống chợ Bắc Hà.', highlights: ['Đi bộ 9 km giữa ruộng bậc thang', 'Đỉnh Fansipan cao 3.143 m', 'Chợ phiên Bắc Hà sáng Chủ nhật'], stories: ['Đi bộ chín cây số mà không thấy mệt, vì cứ mỗi khúc cua lại một kiểu ruộng.', 'Trên đỉnh lạnh cóng tay, mây tràn qua chân. Cả đoàn hò reo như trẻ con.', 'Chợ Bắc Hà vui, nhưng xe đông. Nên đi sớm hơn nửa tiếng.'], days: [
    ['Bản Lao Chải, Tả Van', 'Sa Pa', 103.84, 22.34, 'Chiều đi bộ qua Lao Chải và Tả Van cùng người dẫn đường địa phương.', T, 'Khách sạn thị xã Sa Pa'],
    ['Đỉnh Fansipan', 'Fansipan', 103.78, 22.3, 'Cáp treo lên đỉnh, chiều tự do ở thị xã. Mang áo ấm vì trên đỉnh thường dưới 10 độ.', S, 'Khách sạn thị xã Sa Pa'],
    ['Chợ Bắc Hà', 'Bắc Hà', 104.29, 22.54, 'Đi chợ phiên, ăn thắng cố nếu bạn muốn thử, trưa về Hà Nội.', S, 'Về Hà Nội'],
  ] },
  { title: 'Hạ Long và Lan Hạ, một đêm trên vịnh', region: 'north', place: 'Quảng Ninh', from: 'Hà Nội', km: 165, transport: 'Xe 29 chỗ, tàu ngủ đêm', level: 1, price: 3_250_000, single: 1_200_000, summary: 'Ngủ tàu, chèo kayak ở vịnh Lan Hạ và xem mặt trời lên giữa vịnh.', highlights: ['Tàu 18 phòng có ban công', 'Chèo kayak qua hang Sáng Tối', 'Câu mực buổi tối'], stories: ['Năm giờ sáng ra ban công tàu, cả vịnh im phăng phắc. Đáng tiền nhất chuyến.', 'Chèo kayak qua hang tối, bên kia là một hồ nước kín giữa núi. Tôi câu được đúng một con mực.', 'Phòng trên tàu sạch, cơm ngon. Tối hơi ồn vì tàu bên cạnh mở nhạc.'], days: [
    ['Ra vịnh', 'Hạ Long', 107.05, 20.91, 'Trưa lên tàu ở cảng Tuần Châu, chiều chèo kayak rồi nghỉ đêm trên tàu.', T, 'Phòng trên tàu'],
    ['Lan Hạ', 'Lan Hạ', 107.09, 20.76, 'Dậy sớm xem mặt trời lên, tắm biển ở bãi vắng, trưa về bờ.', S, 'Về Hà Nội'],
  ] },
  { title: 'Ninh Bình, Tràng An và đầm Vân Long', region: 'north', place: 'Ninh Bình', from: 'Hà Nội', km: 95, transport: 'Xe 29 chỗ, đò chèo tay', level: 1, price: 1_890_000, single: 450_000, summary: 'Hai ngày chậm rãi: đò chèo tay, đạp xe Tam Cốc và xem voọc ở Vân Long.', highlights: ['Đò Tràng An ba tiếng qua chín hang', 'Đạp xe giữa đồng lúa Tam Cốc', 'Chiều xem voọc mông trắng ở Vân Long'], stories: ['Cô lái đò chèo bằng chân, vừa chèo vừa kể chuyện. Ba tiếng trôi lúc nào không hay.', 'Leo Hang Múa lúc sáu giờ, sương còn nằm trên sông. Bố mẹ tôi leo chậm mà vẫn tới.', 'Thấy được hai con voọc ở Vân Long, nhỏ xíu trên vách đá. Hướng dẫn viên mang theo ống nhòm.'], days: [
    ['Tràng An và Tam Cốc', 'Tràng An', 105.9, 20.25, 'Sáng đi đò Tràng An, chiều đạp xe Tam Cốc, tối thử cơm cháy và dê núi.', T, 'Nhà vườn Tam Cốc'],
    ['Đầm Vân Long', 'Vân Long', 105.87, 20.38, 'Leo 500 bậc lên Hang Múa lúc sáng sớm, chiều đi thuyền nan ở Vân Long rồi về Hà Nội.', S, 'Về Hà Nội'],
  ] },
  { title: 'Mộc Châu, săn mây Tà Xùa', region: 'north', place: 'Sơn La', from: 'Hà Nội', km: 200, transport: 'Xe 16 chỗ', level: 2, price: 2_790_000, single: 500_000, summary: 'Đồi chè, mùa hoa và sống lưng khủng long lúc bình minh.', highlights: ['Đồi chè trái tim', 'Săn mây từ 5 giờ sáng', 'Ăn tối cùng gia đình người Mông'], stories: ['Săn mây lần này trúng. Cả thung lũng trắng xóa, ai cũng đứng im một lúc.', 'Hôm chúng tôi đi không có mây, nhưng bữa tối nhà anh A Lử ấm cúng nên vẫn vui.', 'Sống lưng khủng long hẹp hơn trong ảnh. Ai sợ độ cao nên đi giữa đoàn.'], days: [
    ['Đồi chè Mộc Châu', 'Mộc Châu', 104.64, 20.85, 'Dừng ở đèo Thung Khe, chiều dạo đồi chè và thung lũng mận.', T, 'Nhà gỗ Mộc Châu'],
    ['Lên Tà Xùa', 'Tà Xùa', 104.45, 21.28, 'Đường lên Bắc Yên nhiều dốc, chiều tới bản và ăn tối cùng gia chủ.', D, 'Nhà dân Tà Xùa'],
    ['Bình minh trên mây', 'Bắc Yên', 104.43, 21.25, 'Đi bộ ra sống lưng khủng long đón bình minh, trưa về Hà Nội. Có mây hay không tùy thời tiết.', S, 'Về Hà Nội'],
  ] },
  { title: 'Cao Bằng, thác Bản Giốc và hồ Ba Bể', region: 'north', place: 'Cao Bằng', from: 'Hà Nội', km: 280, transport: 'Xe 29 chỗ', level: 1, price: 3_150_000, single: 550_000, summary: 'Hồ trên núi, hang Pác Bó và thác nước nơi biên giới.', highlights: ['Thuyền độc mộc trên hồ Ba Bể', 'Thác Bản Giốc nhìn từ bờ sông Quây Sơn', 'Suối Lê Nin và hang Pác Bó'], stories: ['Nghe tiếng thác trước khi nhìn thấy. Đi mùa này nước đầy, bụi nước phả ướt cả áo.', 'Ngồi thuyền độc mộc trên hồ Ba Bể, chú lái thuyền gọi tên từng ngọn núi.', 'Vịt quay bảy vị ngon thật. Đường từ Ba Bể sang Bản Giốc hơi dài.'], days: [
    ['Hồ Ba Bể', 'Ba Bể', 105.61, 22.41, 'Đi thuyền trên hồ, ghé động Puông, ngủ nhà sàn người Tày.', T, 'Nhà sàn Pác Ngòi'],
    ['Thác Bản Giốc', 'Bản Giốc', 106.72, 22.85, 'Qua đèo Mã Phục tới thác, vào động Ngườm Ngao.', D, 'Nhà đá Khuổi Ky'],
    ['Pác Bó', 'Pác Bó', 106.05, 22.98, 'Đi bộ dọc suối Lê Nin, trưa ăn vịt quay bảy vị rồi về.', S, 'Về Hà Nội'],
  ] },
  { title: 'Huế, Đà Nẵng, Hội An', region: 'central', place: 'Huế, Đà Nẵng', from: 'TP. Hồ Chí Minh', km: 1050, transport: 'Máy bay, xe 29 chỗ', level: 1, price: 6_490_000, single: 1_500_000, summary: 'Kinh thành, đèo Hải Vân và phố đèn lồng trong một chuyến đi.', highlights: ['Nghe ca Huế trên sông Hương', 'Qua đèo Hải Vân bằng xe jeep', 'Học làm đèn lồng ở Hội An'], stories: ['Thả đèn hoa đăng ở Hội An, mẹ tôi nhắm mắt ước rất lâu mà không chịu nói ước gì.', 'Chiếc đèn lồng tự làm giờ treo ở phòng khách nhà tôi, hơi méo nhưng là của mình.', 'Đi jeep qua Hải Vân đúng lúc hoàng hôn. Ngày ở Huế hơi gấp, giá mà thêm một buổi.'], days: [
    ['Kinh thành Huế', 'Huế', 107.58, 16.46, 'Bay tới Phú Bài, chiều thăm Đại Nội, tối nghe ca Huế.', T, 'Khách sạn bờ nam sông Hương'],
    ['Lăng tẩm và đèo Hải Vân', 'Hải Vân', 108.13, 16.19, 'Sáng thăm lăng Tự Đức, chiều qua đèo Hải Vân vào Đà Nẵng.', D, 'Khách sạn biển Mỹ Khê'],
    ['Ngũ Hành Sơn', 'Đà Nẵng', 108.22, 16.05, 'Leo Ngũ Hành Sơn, chiều tắm biển, tối xem cầu Rồng.', S, 'Khách sạn biển Mỹ Khê'],
    ['Hội An', 'Hội An', 108.33, 15.88, 'Đạp xe qua làng rau Trà Quế, học làm đèn lồng, tối bay về.', S, 'Về TP. Hồ Chí Minh'],
  ] },
  { title: 'Phong Nha, hai hang động một dòng sông', region: 'central', place: 'Quảng Trị', from: 'Hà Nội', km: 500, transport: 'Tàu đêm, xe 16 chỗ', level: 3, price: 4_990_000, single: 700_000, summary: 'Động Thiên Đường đi bộ, hang Tối đi dây và tắm bùn.', highlights: ['Bảy cây số trong động Thiên Đường', 'Đu dây qua sông Chày', 'Tàu đêm Bắc Nam'], stories: ['Trong động Thiên Đường không ai bảo ai mà cùng nói nhỏ lại.', 'Đu dây qua sông Chày rồi rơi tõm xuống nước lạnh. Ba mươi tuổi mà hét như mười tuổi.', 'Bơi vào hang Tối chỉ có đèn trên đầu. Hơi sợ, nhưng hướng dẫn viên kèm rất sát.'], days: [
    ['Tàu đêm tới Đồng Hới', 'Đồng Hới', 106.6, 17.47, 'Sáng xuống ga Đồng Hới, chiều đi thuyền vào động Phong Nha.', T, 'Nhà nghỉ ven sông Son'],
    ['Động Thiên Đường và hang Tối', 'Phong Nha', 106.28, 17.55, 'Sáng đi bộ trong động Thiên Đường, chiều đu dây và bơi vào hang Tối. Cần biết bơi.', D, 'Nhà nghỉ ven sông Son'],
    ['Cồn cát Quang Phú', 'Quang Phú', 106.63, 17.52, 'Trượt cát buổi sáng, ăn cháo canh, chiều lên tàu về.', S, 'Trên tàu'],
  ] },
  { title: 'Đảo Lý Sơn, vương quốc tỏi', region: 'central', place: 'Quảng Ngãi', from: 'Đà Nẵng', km: 130, transport: 'Xe 16 chỗ, tàu cao tốc', level: 1, price: 3_390_000, single: 500_000, summary: 'Miệng núi lửa, ruộng tỏi và san hô ở đảo Bé.', highlights: ['Đỉnh Thới Lới lúc hoàng hôn', 'Lặn ngắm san hô ở đảo Bé', 'Gỏi tỏi, cua huỳnh đế'], stories: ['Ngồi trên miệng núi lửa ăn gỏi tỏi nhìn mặt trời lặn. Ở đâu có được cảnh này nữa.', 'Nước ở đảo Bé trong tới mức thấy bóng thuyền dưới đáy.', 'Tàu ra đảo hôm đó sóng, cả đoàn say. Về đến nơi vẫn hẹn nhau hè sau đi lại.'], days: [
    ['Ra đảo Lớn', 'Lý Sơn', 109.12, 15.38, 'Tàu cao tốc từ cảng Sa Kỳ, chiều lên đỉnh Thới Lới.', T, 'Nhà nghỉ trên đảo'],
    ['Đảo Bé', 'Đảo Bé', 109.08, 15.43, 'Lặn ngắm san hô, thăm ruộng tỏi và nhà không có nước ngọt.', D, 'Nhà nghỉ trên đảo'],
    ['Về đất liền', 'Quảng Ngãi', 108.8, 15.12, 'Thăm Âm linh tự và đội Hoàng Sa, trưa lên tàu.', S, 'Về Đà Nẵng'],
  ] },
  { title: 'Quy Nhơn, gành Đá Đĩa', region: 'central', place: 'Gia Lai, Đắk Lắk', from: 'TP. Hồ Chí Minh', km: 650, transport: 'Tàu hỏa, xe 16 chỗ', level: 1, price: 4_590_000, single: 900_000, summary: 'Biển xanh, tháp Chăm và đêm trên tàu hỏa.', highlights: ['Kỳ Co, Eo Gió', 'Gành Đá Đĩa lúc sáng sớm', 'Bún chả cá, bánh xèo tôm nhảy'], stories: ['Gành Đá Đĩa lúc sáng sớm chỉ có đoàn mình. Sóng đánh vào nghe như trống.', 'Bún chả cá ăn hai tô. Kỳ Co đông nhưng nước xanh thật.', 'Đêm trên tàu hỏa, mấy đứa nhỏ thích hơn cả biển.'], days: [
    ['Tới Quy Nhơn', 'Quy Nhơn', 109.22, 13.77, 'Tàu tới ga Diêu Trì buổi sáng, thăm tháp Đôi, tối dạo biển.', T, 'Khách sạn biển Quy Nhơn'],
    ['Kỳ Co và Eo Gió', 'Nhơn Lý', 109.29, 13.89, 'Ca nô ra Kỳ Co, lặn ngắm san hô, chiều xem hoàng hôn ở Eo Gió.', D, 'Khách sạn biển Quy Nhơn'],
    ['Gành Đá Đĩa', 'Tuy An', 109.29, 13.35, 'Chạy ven biển vào gành Đá Đĩa, thăm nhà thờ Mằng Lăng.', D, 'Khách sạn Tuy Hòa'],
    ['Mũi Điện', 'Tuy Hòa', 109.4, 12.95, 'Đón bình minh ở mũi Điện, chiều lên tàu về.', S, 'Trên tàu'],
  ] },
  { title: 'Vịnh Vĩnh Hy và đồi cát Phan Rang', region: 'central', place: 'Khánh Hòa', from: 'TP. Hồ Chí Minh', km: 340, transport: 'Xe giường nằm', level: 1, price: 2_990_000, single: 600_000, summary: 'Cung đường ven biển từ Phan Rang tới Nha Trang.', highlights: ['Đường ven biển qua núi Chúa', 'Vườn nho Thái An', 'Đồi cát Nam Cương buổi chiều'], stories: ['Chụp được ảnh cả nhà in bóng trên đồi cát, giờ làm hình nền điện thoại.', 'Nắng gắt, nhớ mang nón. Bù lại nho hái tại vườn ngọt lịm.', 'Tàu đáy kính nhìn rõ san hô. Tháp Po Klong Garai đẹp nhất lúc xế chiều.'], days: [
    ['Phan Rang', 'Phan Rang', 108.99, 11.57, 'Thăm tháp Po Klong Garai, chiều ra đồi cát Nam Cương.', T, 'Khách sạn Ninh Chữ'],
    ['Vĩnh Hy', 'Vĩnh Hy', 109.2, 11.72, 'Đi tàu đáy kính ở vịnh, ghé hang Rái và vườn nho.', D, 'Nhà nghỉ Vĩnh Hy'],
    ['Nha Trang', 'Nha Trang', 109.19, 12.24, 'Tắm biển, ăn bún sứa, chiều về.', S, 'Về TP. Hồ Chí Minh'],
  ] },
  { title: 'Đà Lạt, đi bộ rừng Lang Biang', region: 'highlands', place: 'Lâm Đồng', from: 'TP. Hồ Chí Minh', km: 305, transport: 'Xe giường nằm', level: 2, price: 2_690_000, single: 600_000, summary: 'Rừng thông, vườn cà phê và một buổi sáng không vội.', highlights: ['Đi bộ 8 km trong rừng Lang Biang', 'Vườn cà phê Cầu Đất', 'Đêm nhạc nhỏ ở quán gỗ'], stories: ['Đi tàu cũ xình xịch qua rừng thông, tự dưng thấy mình chậm lại.', 'Đêm nghe cồng chiêng, cụ già người K’Ho kéo cả đoàn vào nhảy.', 'Săn mây Cầu Đất không thấy mây nhưng được uống ly cà phê ngon nhất năm.'], days: [
    ['Tới Đà Lạt', 'Đà Lạt', 108.44, 11.94, 'Sáng tới nơi, thăm ga xe lửa cũ và đi tàu tới Trại Mát.', T, 'Khách sạn đồi thông'],
    ['Rừng Lang Biang', 'Lang Biang', 108.43, 12.05, 'Đi bộ trong rừng cùng người K’Ho, chiều nghe cồng chiêng.', D, 'Khách sạn đồi thông'],
    ['Cầu Đất', 'Cầu Đất', 108.55, 11.86, 'Săn mây ở Cầu Đất, thử cà phê tại vườn, trưa về.', S, 'Về TP. Hồ Chí Minh'],
  ] },
  { title: 'Buôn Ma Thuột, hồ Lắk và voi rừng', region: 'highlands', place: 'Đắk Lắk', from: 'TP. Hồ Chí Minh', km: 350, transport: 'Xe giường nằm', level: 1, price: 3_090_000, single: 550_000, summary: 'Cà phê, thác nước và đi bộ ngắm voi trong rừng, không cưỡi voi.', highlights: ['Đi theo voi trong vườn quốc gia Yok Đôn', 'Bảo tàng Thế giới Cà phê', 'Chèo thuyền độc mộc trên hồ Lắk'], stories: ['Hai con voi dừng lại tắm bùn, mình đứng xa xem cả tiếng. Cưỡi voi không thể nào vui bằng.', 'Con trai tôi hỏi sao voi buồn cười thế. Tôi thấy đi thế này mới đúng.', 'Rừng Yok Đôn nắng, đi bốn cây số hơi mệt. Nước mang theo nên gấp đôi.'], days: [
    ['Thủ phủ cà phê', 'Buôn Ma Thuột', 108.04, 12.67, 'Thăm bảo tàng cà phê, chiều ra thác Dray Nur.', T, 'Khách sạn trung tâm'],
    ['Yok Đôn', 'Yok Đôn', 107.72, 12.87, 'Đi bộ sau đàn voi cùng người chăm voi, giữ khoảng cách an toàn.', D, 'Khách sạn trung tâm'],
    ['Hồ Lắk', 'Hồ Lắk', 108.18, 12.42, 'Thuyền độc mộc trên hồ, ăn trưa ở buôn Jun, chiều về.', S, 'Về TP. Hồ Chí Minh'],
  ] },
  { title: 'Kon Tum, rừng thông Măng Đen', region: 'highlands', place: 'Quảng Ngãi', from: 'Đà Nẵng', km: 290, transport: 'Xe 16 chỗ', level: 2, price: 3_290_000, single: 450_000, summary: 'Nhà rông, nhà thờ gỗ và bảy hồ ba thác giữa rừng thông.', highlights: ['Nhà thờ gỗ Kon Tum', 'Rừng thông ở độ cao 1.200 m', 'Cơm lam, gà nướng ở làng Kon Pring'], stories: ['Ngồi quanh lửa trước nhà rông, trên đầu đầy sao. Thành phố không có trời như vậy.', 'Gà nướng cơm lam ăn bằng tay. Đêm lạnh, nhớ mang áo dày.', 'Nhà thờ gỗ đẹp và yên. Đường xuống Violak nhiều cua nhưng cảnh rất đã.'], days: [
    ['Kon Tum', 'Kon Tum', 108.0, 14.35, 'Thăm nhà thờ gỗ và làng Kon K’Tu bên sông Đắk Bla.', T, 'Khách sạn Kon Tum'],
    ['Măng Đen', 'Măng Đen', 108.28, 14.6, 'Đi bộ quanh hồ Đắk Ke, thác Pa Sỹ, tối đốt lửa.', D, 'Nhà gỗ Măng Đen'],
    ['Đèo Violak', 'Violak', 108.52, 14.75, 'Xuống đèo Violak về phía biển, chiều tới Đà Nẵng.', S, 'Về Đà Nẵng'],
  ] },
  { title: 'Miền Tây mùa nước, Cần Thơ và Châu Đốc', region: 'south', place: 'Cần Thơ, An Giang', from: 'TP. Hồ Chí Minh', km: 250, transport: 'Xe 29 chỗ, tắc ráng', level: 1, price: 2_590_000, single: 450_000, summary: 'Chợ nổi, làng hoa Sa Đéc và rừng tràm Trà Sư.', highlights: ['Chợ nổi Cái Răng lúc 6 giờ sáng', 'Tắc ráng xuyên rừng tràm Trà Sư', 'Lẩu mắm, bông điên điển'], stories: ['Sáu giờ sáng ăn hủ tiếu trên ghe chòng chành, sợ đổ mà vẫn ăn hết.', 'Cô bán khóm gọt nhanh như làm xiếc, rồi tặng thêm một trái vì con tôi khen.', 'Tắc ráng lướt qua rừng tràm phủ kín bèo xanh. Chợ nổi nay ít ghe hơn xưa, đi sớm mới vui.'], days: [
    ['Làng hoa Sa Đéc', 'Sa Đéc', 105.76, 10.3, 'Thăm làng hoa và nhà cổ Huỳnh Thủy Lê, chiều tới Cần Thơ.', T, 'Khách sạn bến Ninh Kiều'],
    ['Chợ nổi Cái Răng', 'Cần Thơ', 105.78, 10.04, 'Đi chợ nổi từ sáng sớm, ăn hủ tiếu trên ghe, chiều chạy lên Châu Đốc.', D, 'Khách sạn Châu Đốc'],
    ['Rừng tràm Trà Sư', 'Trà Sư', 105.06, 10.58, 'Tắc ráng và xuồng chèo trong rừng tràm, trưa về.', S, 'Về TP. Hồ Chí Minh'],
  ] },
  { title: 'Cà Mau, ra tới Đất Mũi', region: 'south', place: 'Cà Mau', from: 'TP. Hồ Chí Minh', km: 420, transport: 'Xe giường nằm, vỏ lãi', level: 1, price: 3_190_000, single: 450_000, summary: 'Đi tới cột mốc cuối đường, ngủ giữa rừng đước.', highlights: ['Mốc tọa độ quốc gia ở Đất Mũi', 'Vỏ lãi xuyên rừng đước', 'Cua Cà Mau hấp'], stories: ['Đứng ở cột mốc cuối đường, ba tôi nói cả đời mới đi hết được đất nước.', 'Cua hấp ăn quên đường về. Ngủ nhà dân trong rừng đước nghe cá quẫy.', 'Vỏ lãi chạy nhanh, nước tạt ướt hết. Vui.'], days: [
    ['Bạc Liêu', 'Bạc Liêu', 105.72, 9.29, 'Thăm nhà công tử Bạc Liêu và cánh đồng điện gió.', T, 'Khách sạn Cà Mau'],
    ['Đất Mũi', 'Đất Mũi', 104.74, 8.62, 'Vỏ lãi qua rừng đước, tới cột mốc cuối đường Hồ Chí Minh.', D, 'Nhà dân trong rừng đước'],
    ['Về Cần Thơ', 'Năm Căn', 104.98, 8.76, 'Chợ Năm Căn buổi sáng, trưa lên xe về.', S, 'Về TP. Hồ Chí Minh'],
  ] },
  { title: 'Phú Quốc, đảo Nam và rừng nguyên sinh', region: 'south', place: 'An Giang', from: 'TP. Hồ Chí Minh', km: 400, transport: 'Máy bay, ca nô', level: 1, price: 6_990_000, single: 2_000_000, summary: 'Bốn ngày biển, có một ngày trong rừng thay vì chỉ nằm bãi.', highlights: ['Ca nô bốn đảo phía nam', 'Đi bộ rừng quốc gia Phú Quốc', 'Xem làm nước mắm truyền thống'], stories: ['Ngày đi rừng hóa ra lại nhớ nhất, nghe chim suốt năm cây số.', 'Bãi Sao cát mịn như bột. Con tôi không chịu lên bờ.', 'Lặn ở hòn Mây Rút thấy cả đàn cá sọc vàng. Chợ đêm hơi đông.'], days: [
    ['Tới đảo', 'Dương Đông', 103.96, 10.22, 'Bay chuyến trưa, chiều thăm nhà thùng nước mắm, tối đi chợ đêm.', 'Tối', 'Khách sạn Bãi Trường'],
    ['Bốn đảo phía nam', 'An Thới', 104.01, 9.98, 'Ca nô ra hòn Gầm Ghì, hòn Mây Rút, lặn ngắm san hô.', D, 'Khách sạn Bãi Trường'],
    ['Rừng quốc gia', 'Bắc đảo', 103.98, 10.36, 'Đi bộ 5 km trong rừng, trưa ăn ghẹ ở Rạch Vẹm.', S, 'Khách sạn Bãi Trường'],
    ['Bãi Sao', 'Bãi Sao', 104.04, 10.06, 'Tắm biển buổi sáng, chiều ra sân bay.', 'Sáng', 'Về TP. Hồ Chí Minh'],
  ] },
  { title: 'Côn Đảo, biển lặng và rùa về', region: 'south', place: 'Côn Đảo', from: 'TP. Hồ Chí Minh', km: 230, transport: 'Máy bay, tàu', level: 2, price: 7_490_000, single: 1_800_000, summary: 'Nghĩa trang Hàng Dương, rừng Ông Đụng và mùa rùa đẻ trứng.', highlights: ['Thả rùa con ở hòn Bảy Cạnh theo mùa', 'Đi bộ rừng Ông Đụng', 'Viếng nghĩa trang Hàng Dương'], stories: ['Nửa đêm thấy rùa mẹ bò lên bãi, cả đoàn nín thở. Không ai bật đèn.', 'Thả rùa con ra biển, tôi khóc lúc nào không biết.', 'Viếng nghĩa trang Hàng Dương buổi tối, rất yên và rất nhiều nến.'], days: [
    ['Thị trấn Côn Đảo', 'Côn Đảo', 106.61, 8.69, 'Bay sáng, chiều thăm trại Phú Hải, tối viếng nghĩa trang Hàng Dương.', T, 'Khách sạn ven biển'],
    ['Hòn Bảy Cạnh', 'Hòn Bảy Cạnh', 106.68, 8.66, 'Tàu ra hòn Bảy Cạnh lặn ngắm san hô. Từ tháng 4 tới tháng 11 có thể gặp rùa.', D, 'Khách sạn ven biển'],
    ['Rừng Ông Đụng', 'Ông Đụng', 106.57, 8.71, 'Đi bộ xuyên rừng ra bãi đá, chiều bay về.', S, 'Về TP. Hồ Chí Minh'],
  ] },
  { title: 'Củ Chi và núi Bà Đen trong ngày', region: 'south', place: 'Tây Ninh', from: 'TP. Hồ Chí Minh', km: 100, transport: 'Xe 29 chỗ', level: 1, price: 890_000, single: 0, summary: 'Sáng địa đạo, chiều lên nóc nhà Nam Bộ.', highlights: ['Chui 60 m địa đạo Bến Đình', 'Cáp treo lên núi Bà Đen cao 986 m', 'Bánh canh Trảng Bàng'], stories: ['Chui sáu mươi mét địa đạo mới hiểu ông ngoại từng sống thế nào.', 'Lên núi Bà Đen gió mát rượi, nhìn được cả hồ Dầu Tiếng. Đi một ngày là vừa.', 'Bánh canh Trảng Bàng ngon. Trưa ở địa đạo hơi nóng.'], days: [
    ['Địa đạo Củ Chi, núi Bà Đen', 'Núi Bà Đen', 106.17, 11.38, 'Khởi hành 6 giờ, thăm địa đạo, trưa ăn ở Trảng Bàng, chiều lên núi, 19 giờ về tới nơi đón.', 'Trưa', 'Về trong ngày'],
  ] },
];

export const POSTS = [
  { title: 'Đi Hà Giang tháng nào thì đẹp', region: 'north', excerpt: 'Hoa tam giác mạch nở tháng 10, nhưng tháng 5 cũng có lý do để đi.', body: 'Tháng 10 và 11 là mùa hoa tam giác mạch, cũng là lúc đông khách nhất. Phòng ở Đồng Văn thường kín từ hai tuần trước.\n\nTháng 5 là mùa nước đổ. Ruộng bậc thang ở Hoàng Su Phì loang loáng như gương, đường vắng và giá phòng thấp hơn.\n\nTháng 7 và 8 hay có mưa lớn, đèo dễ sạt. Nếu đi mùa này, hãy chừa thêm một ngày dự phòng.' },
  { title: 'Xếp ba lô cho chuyến đi ba ngày', region: 'highlands', excerpt: 'Danh sách ngắn, đã bỏ những thứ mang theo rồi không dùng tới.', body: 'Hai áo mỏng, một áo giữ ấm, một áo mưa loại dày. Quần dài nhanh khô thay cho quần bò.\n\nGiày đã đi quen chân. Đừng mang giày mới đi bộ đường rừng.\n\nMột túi nhỏ đựng thuốc riêng, kem chống nắng, sạc dự phòng dưới 20.000 mAh vì máy bay không cho mang loại lớn hơn.\n\nCăn cước bản gốc. Ảnh chụp không dùng được khi lên máy bay.' },
  { title: 'Vì sao tour ở Yok Đôn không cho cưỡi voi', region: 'highlands', excerpt: 'Đi bộ theo voi chậm hơn, nhưng bạn thấy được nhiều hơn.', body: 'Cưỡi voi làm tổn thương lưng voi và khiến đàn voi nhà giảm nhanh. Từ vài năm nay vườn quốc gia Yok Đôn chuyển sang mô hình đi bộ ngắm voi.\n\nBạn đi cùng người chăm voi, giữ khoảng cách và xem voi ăn, tắm, chơi trong rừng. Một buổi sáng đi khoảng 4 km.\n\nMang nước, đội mũ và mặc áo màu trầm.' },
  { title: 'Ăn gì ở Quy Nhơn trong một ngày', region: 'central', excerpt: 'Từ tô bún cá lúc 6 giờ tới bánh xèo tôm nhảy buổi tối.', body: 'Sáng: bún chả cá trên đường Nguyễn Huệ, ăn sớm vì 9 giờ nhiều quán đã hết.\n\nTrưa: cơm nhà với cá ngừ kho và canh chua. Hỏi giá trước nếu gọi hải sản theo cân.\n\nChiều: ram và tré, mua về làm quà cũng được.\n\nTối: bánh xèo tôm nhảy ở Mỹ Cang, cách trung tâm khoảng 15 phút đi xe.' },
] as const;
