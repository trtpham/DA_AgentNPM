import { slugify, stripAccents } from '@bookhub/shared';
import type { Address, Book, User } from '@prisma/client';
import bcrypt from 'bcrypt';
import { db } from '../src/lib/db';
import { closeQueues, requestCover } from '../src/lib/queue';
import { seedContent } from './seed-content';
import { MORE_BOOKS } from './seed-more-books';
import { CATEGORY_COMMENTS, COMMENTS, MORE_CHATS, MORE_FAMILY, MORE_GIVEN, MORE_MESSAGES, MORE_POSTS, MORE_PROVINCES, MORE_STREETS } from './seed-more-content';

const CATEGORIES = ['Văn học Việt Nam', 'Văn học nước ngoài', 'Thiếu nhi', 'Kỹ năng', 'Lịch sử', 'Khoa học', 'Tin học', 'Kinh tế', 'Triết học'];

/** [tên, tác giả, thể loại, năm in đầu, số trang, giá, giới thiệu] */
const BOOKS: [string, string, number, number, number, number, string][] = [
  ['Truyện Kiều', 'Nguyễn Du', 0, 1820, 280, 98_000, 'Truyện thơ lục bát kể cuộc đời mười lăm năm lưu lạc của Thúy Kiều.'],
  ['Số đỏ', 'Vũ Trọng Phụng', 0, 1936, 264, 82_000, 'Tiểu thuyết trào phúng về Xuân Tóc Đỏ giữa phong trào Âu hóa ở Hà Nội.'],
  ['Tắt đèn', 'Ngô Tất Tố', 0, 1937, 200, 65_000, 'Chuyện chị Dậu trong mùa sưu thuế ở làng quê Bắc Bộ.'],
  ['Chí Phèo', 'Nam Cao', 0, 1941, 220, 68_000, 'Tuyển truyện ngắn về người nông dân bị đẩy tới đường cùng.'],
  ['Hai đứa trẻ', 'Thạch Lam', 0, 1938, 180, 59_000, 'Tập truyện ngắn nhẹ và buồn về phố huyện nghèo.'],
  ['Vang bóng một thời', 'Nguyễn Tuân', 0, 1940, 210, 76_000, 'Những thú chơi và con người của một thời đã qua.'],
  ['Nỗi buồn chiến tranh', 'Bảo Ninh', 0, 1990, 320, 115_000, 'Ký ức của Kiên, người lính trở về sau chiến tranh.'],
  ['Bến không chồng', 'Dương Hướng', 0, 1990, 340, 99_000, 'Số phận những người phụ nữ ở một làng quê thời chiến.'],
  ['Mắt biếc', 'Nguyễn Nhật Ánh', 0, 1990, 300, 110_000, 'Mối tình của Ngạn dành cho Hà Lan từ làng Đo Đo.'],
  ['Cho tôi xin một vé đi tuổi thơ', 'Nguyễn Nhật Ánh', 0, 2008, 220, 90_000, 'Thế giới của những đứa trẻ tám tuổi, kể cho người lớn.'],
  ['Cánh đồng bất tận', 'Nguyễn Ngọc Tư', 0, 2005, 210, 85_000, 'Tập truyện về những phận người trên sông nước miền Tây.'],
  ['Đất rừng phương Nam', 'Đoàn Giỏi', 2, 1957, 310, 95_000, 'Hành trình của cậu bé An qua vùng đất Nam Bộ.'],
  ['Dế Mèn phiêu lưu ký', 'Tô Hoài', 2, 1941, 190, 72_000, 'Chuyến phiêu lưu và bài học đường đời của Dế Mèn.'],
  ['Tuổi thơ dữ dội', 'Phùng Quán', 2, 1988, 760, 180_000, 'Những chiến sĩ thiếu niên trong Vệ quốc đoàn ở Huế.'],
  ['Kính vạn hoa', 'Nguyễn Nhật Ánh', 2, 1995, 420, 130_000, 'Những chuyện dở khóc dở cười của Quý ròm, Tiểu Long và Hạnh.'],
  ['Hoàng tử bé', 'Antoine de Saint-Exupéry', 2, 1943, 110, 75_000, 'Cuộc gặp giữa phi công và cậu bé tới từ một tiểu hành tinh.'],
  ['Pippi Tất dài', 'Astrid Lindgren', 2, 1945, 200, 79_000, 'Cô bé khỏe nhất thế giới sống một mình ở biệt thự Bát Nháo.'],
  ['Charlie và nhà máy sô cô la', 'Roald Dahl', 2, 1964, 230, 88_000, 'Tấm vé vàng đưa Charlie vào nhà máy của ông Willy Wonka.'],
  ['Nhà giả kim', 'Paulo Coelho', 1, 1988, 228, 79_000, 'Cậu bé chăn cừu Santiago đi tìm kho báu ở Kim tự tháp.'],
  ['Ông già và biển cả', 'Ernest Hemingway', 1, 1952, 140, 62_000, 'Cuộc vật lộn ba ngày giữa ông lão Santiago và con cá kiếm.'],
  ['Trăm năm cô đơn', 'Gabriel García Márquez', 1, 1967, 480, 168_000, 'Bảy thế hệ dòng họ Buendía ở làng Macondo.'],
  ['Tội ác và hình phạt', 'Fyodor Dostoevsky', 1, 1866, 670, 195_000, 'Raskolnikov và cuộc tự vấn sau tội giết người.'],
  ['Anna Karenina', 'Lev Tolstoy', 1, 1877, 980, 265_000, 'Bi kịch tình yêu và xã hội quý tộc Nga thế kỷ XIX.'],
  ['Những người khốn khổ', 'Victor Hugo', 1, 1862, 1400, 390_000, 'Jean Valjean và nước Pháp đầu thế kỷ XIX.'],
  ['Giết con chim nhại', 'Harper Lee', 1, 1960, 420, 135_000, 'Vụ án ở Maycomb qua mắt cô bé Scout.'],
  ['Một chín tám tư', 'George Orwell', 1, 1949, 390, 128_000, 'Winston Smith dưới con mắt của Anh Cả.'],
  ['Trại súc vật', 'George Orwell', 1, 1945, 150, 60_000, 'Truyện ngụ ngôn về một cuộc nổi dậy ở trang trại.'],
  ['Rừng Na Uy', 'Murakami Haruki', 1, 1987, 550, 150_000, 'Toru Watanabe nhớ lại những năm đại học ở Tokyo.'],
  ['Bắt trẻ đồng xanh', 'J. D. Salinger', 1, 1951, 330, 98_000, 'Vài ngày lang thang của Holden Caulfield ở New York.'],
  ['Kiêu hãnh và định kiến', 'Jane Austen', 1, 1813, 450, 120_000, 'Elizabeth Bennet và ông Darcy.'],
  ['Gatsby vĩ đại', 'F. Scott Fitzgerald', 1, 1925, 240, 89_000, 'Giấc mơ của Jay Gatsby ở Long Island.'],
  ['Đắc nhân tâm', 'Dale Carnegie', 3, 1936, 320, 86_000, 'Cách cư xử để được tin cậy và hợp tác.'],
  ['Bảy thói quen của người thành đạt', 'Stephen R. Covey', 3, 1989, 480, 165_000, 'Bảy thói quen từ tự chủ tới hợp tác.'],
  ['Đi tìm lẽ sống', 'Viktor E. Frankl', 3, 1946, 220, 92_000, 'Bác sĩ tâm thần kể về trại tập trung và ý nghĩa cuộc đời.'],
  ['Tư duy nhanh và chậm', 'Daniel Kahneman', 3, 2011, 610, 210_000, 'Hai hệ thống tư duy và những sai lầm khi phán đoán.'],
  ['Thói quen nguyên tử', 'James Clear', 3, 2018, 370, 150_000, 'Thay đổi nhỏ mỗi ngày và cách giữ thói quen.'],
  ['Đại Việt sử ký toàn thư', 'Ngô Sĩ Liên và các sử thần', 4, 1697, 1280, 420_000, 'Bộ quốc sử biên niên của nước ta.'],
  ['Việt Nam sử lược', 'Trần Trọng Kim', 4, 1920, 620, 175_000, 'Lịch sử nước nhà từ thượng cổ tới đầu thế kỷ XX.'],
  ['Lược sử loài người', 'Yuval Noah Harari', 4, 2011, 560, 209_000, 'Ba cuộc cách mạng định hình loài người.'],
  ['Súng, vi trùng và thép', 'Jared Diamond', 4, 1997, 690, 230_000, 'Vì sao các xã hội phát triển không đều.'],
  ['Lược sử thời gian', 'Stephen Hawking', 5, 1988, 280, 115_000, 'Vụ nổ lớn, lỗ đen và bản chất của thời gian.'],
  ['Vũ trụ', 'Carl Sagan', 5, 1980, 540, 189_000, 'Hành trình khám phá vũ trụ và nền văn minh loài người.'],
  ['Nguồn gốc các loài', 'Charles Darwin', 5, 1859, 640, 220_000, 'Chọn lọc tự nhiên và sự tiến hóa.'],
  ['Gen vị kỷ', 'Richard Dawkins', 5, 1976, 470, 178_000, 'Tiến hóa nhìn từ phía gen.'],
  ['Mã sạch', 'Robert C. Martin', 6, 2008, 460, 285_000, 'Nguyên tắc và ví dụ để viết mã dễ đọc.'],
  ['Lập trình viên thực dụng', 'Andrew Hunt, David Thomas', 6, 1999, 390, 260_000, 'Lời khuyên cho nghề lập trình.'],
  ['Mẫu thiết kế', 'Erich Gamma và cộng sự', 6, 1994, 420, 310_000, 'Hai mươi ba mẫu thiết kế hướng đối tượng.'],
  ['Cấu trúc và diễn giải chương trình máy tính', 'Harold Abelson, Gerald Jay Sussman', 6, 1985, 660, 345_000, 'Giáo trình kinh điển về tư duy lập trình.'],
  ['Lão Hạc', 'Nam Cao', 0, 1943, 160, 52_000, 'Tuyển truyện về người nông dân nghèo trước năm 1945.'],
  ['Bỉ vỏ', 'Nguyên Hồng', 0, 1938, 260, 74_000, 'Tám Bính và thế giới ngầm ở Hải Phòng.'],
  ['Những ngày thơ ấu', 'Nguyên Hồng', 0, 1938, 170, 56_000, 'Hồi ký về một tuổi thơ thiếu thốn ở Nam Định.'],
  ['Hà Nội băm sáu phố phường', 'Thạch Lam', 0, 1943, 150, 58_000, 'Bút ký về quà bánh và nếp sống Hà Nội xưa.'],
  ['Thời xa vắng', 'Lê Lựu', 0, 1986, 400, 118_000, 'Giang Minh Sài và cuộc đời sống theo ý người khác.'],
  ['Mảnh đất lắm người nhiều ma', 'Nguyễn Khắc Trường', 0, 1990, 420, 122_000, 'Mối thù giữa hai dòng họ ở một làng Bắc Bộ.'],
  ['Tôi thấy hoa vàng trên cỏ xanh', 'Nguyễn Nhật Ánh', 0, 2010, 380, 125_000, 'Thiều, Tường và tuổi thơ ở làng quê miền Trung.'],
  ['Không gia đình', 'Hector Malot', 2, 1878, 620, 145_000, 'Rémi theo đoàn xiếc của cụ Vitalis đi khắp nước Pháp.'],
  ['Những cuộc phiêu lưu của Tom Sawyer', 'Mark Twain', 2, 1876, 340, 92_000, 'Những trò nghịch ngợm bên dòng Mississippi.'],
  ['Alice ở xứ sở thần tiên', 'Lewis Carroll', 2, 1865, 190, 70_000, 'Alice rơi xuống hang thỏ và gặp Nữ hoàng Cơ.'],
  ['Hai vạn dặm dưới biển', 'Jules Verne', 2, 1870, 480, 132_000, 'Chuyến đi trên tàu Nautilus của thuyền trưởng Nemo.'],
  ['Bá tước Monte Cristo', 'Alexandre Dumas', 1, 1844, 1500, 410_000, 'Edmond Dantès vượt ngục và trả thù.'],
  ['Đồi gió hú', 'Emily Brontë', 1, 1847, 450, 125_000, 'Mối tình dữ dội của Heathcliff và Catherine.'],
  ['Jane Eyre', 'Charlotte Brontë', 1, 1847, 620, 155_000, 'Cô gia sư mồ côi và bí mật ở Thornfield.'],
  ['Hóa thân', 'Franz Kafka', 1, 1915, 140, 64_000, 'Gregor Samsa tỉnh dậy và thấy mình thành một con bọ.'],
  ['Người xa lạ', 'Albert Camus', 1, 1942, 160, 68_000, 'Meursault và một vụ giết người dưới nắng Algiers.'],
  ['Chiến tranh và hòa bình', 'Lev Tolstoy', 1, 1869, 1900, 520_000, 'Năm gia đình quý tộc Nga trong những năm chống Napoléon.'],
  ['Dám bị ghét', 'Kishimi Ichiro, Koga Fumitake', 3, 2013, 330, 112_000, 'Đối thoại về tâm lý học Adler.'],
  ['Đời ngắn đừng ngủ dài', 'Robin Sharma', 3, 2006, 230, 75_000, 'Những bài viết ngắn về cách sống có chủ đích.'],
  ['Sapiens: Lịch sử bằng tranh', 'Yuval Noah Harari', 4, 2020, 250, 245_000, 'Bản truyện tranh của Lược sử loài người.'],
  ['Homo Deus: Lược sử tương lai', 'Yuval Noah Harari', 4, 2015, 510, 212_000, 'Con người sẽ theo đuổi điều gì trong thế kỷ XXI.'],
  ['Mùa xuân vắng lặng', 'Rachel Carson', 5, 1962, 420, 138_000, 'Cuốn sách cảnh báo tác hại của thuốc trừ sâu.'],
  ['Cấu trúc các cuộc cách mạng khoa học', 'Thomas S. Kuhn', 5, 1962, 380, 142_000, 'Khoa học đổi hướng như thế nào.'],
  ['Tái cấu trúc mã nguồn', 'Martin Fowler', 6, 1999, 450, 298_000, 'Các bước nhỏ để cải thiện mã đang chạy.'],
  ['Tháng người thần thoại', 'Frederick P. Brooks Jr.', 6, 1975, 340, 220_000, 'Vì sao thêm người làm dự án phần mềm trễ hơn.'],
  ['Của cải của các dân tộc', 'Adam Smith', 7, 1776, 1100, 360_000, 'Phân công lao động, thị trường và vai trò nhà nước.'],
  ['Kinh tế học hài hước', 'Steven D. Levitt, Stephen J. Dubner', 7, 2005, 340, 128_000, 'Dùng dữ liệu để trả lời những câu hỏi lạ.'],
  ['Nhà đầu tư thông minh', 'Benjamin Graham', 7, 1949, 640, 235_000, 'Đầu tư giá trị và biên an toàn.'],
  ['Thiên nga đen', 'Nassim Nicholas Taleb', 7, 2007, 560, 198_000, 'Những sự kiện hiếm mà ảnh hưởng lớn.'],
  ['Cộng hòa', 'Plato', 8, -375, 620, 185_000, 'Đối thoại của Socrates về công lý và nhà nước.'],
  ['Suy tưởng', 'Marcus Aurelius', 8, 180, 260, 95_000, 'Ghi chép riêng của một hoàng đế theo phái Khắc kỷ.'],
  ['Zarathustra đã nói như thế', 'Friedrich Nietzsche', 8, 1883, 520, 162_000, 'Những bài giảng của Zarathustra.'],
  ['Thế giới của Sophie', 'Jostein Gaarder', 8, 1991, 560, 168_000, 'Lịch sử triết học kể qua những lá thư gửi một cô bé.'],
  ...MORE_BOOKS.map(({ title, author, category, year, pages, price, description }): [string, string, number, number, number, number, string] => [title, author, category, year, pages, price, description]),
];

/** Mở đầu Truyện Kiều, tác phẩm đã thuộc phạm vi công cộng. */
const KIEU = `Trăm năm trong cõi người ta,
Chữ tài chữ mệnh khéo là ghét nhau.
Trải qua một cuộc bể dâu,
Những điều trông thấy mà đau đớn lòng.
Lạ gì bỉ sắc tư phong,
Trời xanh quen thói má hồng đánh ghen.
Cảo thơm lần giở trước đèn,
Phong tình cổ lục còn truyền sử xanh.
---
Rằng năm Gia Tĩnh triều Minh,
Bốn phương phẳng lặng, hai kinh vững vàng.
Có nhà viên ngoại họ Vương,
Gia tư nghĩ cũng thường thường bậc trung.
Một trai con thứ rốt lòng,
Vương Quan là chữ, nối dòng nho gia.
Đầu lòng hai ả tố nga,
Thúy Kiều là chị, em là Thúy Vân.
---
Mai cốt cách, tuyết tinh thần,
Mỗi người một vẻ, mười phân vẹn mười.
Vân xem trang trọng khác vời,
Khuôn trăng đầy đặn, nét ngài nở nang.
Hoa cười ngọc thốt đoan trang,
Mây thua nước tóc, tuyết nhường màu da.`;

const POSTS: { title: string; excerpt: string; body: string; daysAgo: number }[] = [
  {
    title: 'Lịch giao hàng dịp Tết Dương lịch 2027',
    excerpt: 'Kho nghỉ ngày 1 tháng 1. Đơn đặt trước 16 giờ ngày 30 tháng 12 vẫn được giao trong năm.',
    body: 'Kho BookHub nghỉ trọn ngày 01/01/2027 và làm việc lại từ sáng 02/01.\n\nĐơn trong TP. Hồ Chí Minh đặt trước 16 giờ ngày 30/12 sẽ được giao trong ngày 31/12. Đơn đi tỉnh có thể chậm thêm một đến hai ngày vì đơn vị vận chuyển giảm chuyến.\n\nTổng đài vẫn trực trong giờ làm việc ngày 31/12.',
    daysAgo: 2,
  },
  {
    title: 'Năm cuốn sách mỏng đọc xong trong một buổi',
    excerpt: 'Dưới 200 trang, nhưng cuốn nào cũng đáng đọc lại.',
    body: 'Không phải lúc nào cũng có thời gian cho một cuốn dày. Năm cuốn dưới đây đều dưới 200 trang.\n\nÔng già và biển cả của Ernest Hemingway: ba ngày trên biển và một con cá kiếm.\n\nHoàng tử bé của Antoine de Saint-Exupéry: đọc lúc nhỏ và lúc lớn sẽ thấy hai cuốn khác nhau.\n\nTrại súc vật của George Orwell: truyện ngụ ngôn ngắn và sắc.\n\nHóa thân của Franz Kafka: câu mở đầu khó quên.\n\nHà Nội băm sáu phố phường của Thạch Lam: đọc xong sẽ thèm một gói xôi sáng.',
    daysAgo: 9,
  },
  {
    title: 'Cách bảo quản sách trong mùa ẩm',
    excerpt: 'Giữ sách không ố vàng và mốc chỉ với vài thói quen nhỏ.',
    body: 'Độ ẩm trên 65% là lúc giấy bắt đầu dễ mốc.\n\nKê tủ cách tường ít nhất 5 cm để không khí lưu thông. Đặt vài gói hút ẩm ở mỗi ngăn và thay sau hai tháng.\n\nKhông bọc sách kín bằng ni lông: hơi ẩm bị giữ lại bên trong. Nếu sách đã bị ẩm, dựng mở sách ở nơi thoáng, tránh nắng gắt vì nắng làm giấy giòn và phai màu bìa.',
    daysAgo: 21,
  },
  {
    title: 'Đọc văn học Việt Nam 1930–1945 bắt đầu từ đâu',
    excerpt: 'Một lộ trình bốn cuốn cho người mới bắt đầu.',
    body: 'Giai đoạn 1930–1945 có nhiều tác phẩm được dạy trong nhà trường, nhưng đọc trọn cuốn sẽ khác nhiều so với đọc trích đoạn.\n\nBắt đầu với Số đỏ của Vũ Trọng Phụng vì cuốn này gây cười từ chương đầu. Tiếp theo là Chí Phèo của Nam Cao để thấy một giọng văn lạnh hơn.\n\nSau đó đọc Hai đứa trẻ của Thạch Lam, chậm và nhẹ. Cuối cùng là Vang bóng một thời của Nguyễn Tuân, cần đọc kỹ từng câu.',
    daysAgo: 34,
  },
  ...MORE_POSTS,
];

const FAMILY = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Ngô', ...MORE_FAMILY];
const GIVEN = ['Minh Anh', 'Quốc Bảo', 'Thu Hà', 'Gia Huy', 'Ngọc Lan', 'Hải Long', 'Khánh Linh', 'Đức Nam', 'Thanh Tâm', 'Hoài Thương', 'Anh Tuấn', 'Phương Vy', ...MORE_GIVEN];
const STREETS = ['Lê Lợi', 'Trần Hưng Đạo', 'Nguyễn Trãi', 'Hai Bà Trưng', 'Lý Thường Kiệt', 'Điện Biên Phủ', ...MORE_STREETS];
const PROVINCES = ['HCM', 'HCM', 'HCM', 'HN', 'HN', 'DN', 'CT', 'DNA', 'HP', 'KH', ...MORE_PROVINCES];
/** Câu nối thêm sau nhận xét để ít trùng nhau. */
const TAILS: Record<number, string[]> = {
  5: ['Sẽ mua tiếp.', 'Cảm ơn nhà sách.', 'Bạn bè tôi ai cũng được giới thiệu cuốn này.', 'Năm sao, không nghĩ nhiều.', 'Đã đặt thêm một cuốn để tặng.', 'Giao nhanh nữa.', 'Để dành cho con sau này đọc.', 'Chắc chắn sẽ đọc lại.'],
  4: ['Vẫn đáng tiền.', 'Lần sau tôi lại mua ở đây.', 'Nên đọc lúc rảnh.', 'Giá mềm hơn chỗ khác.', 'Bốn sao là vừa.'],
  3: ['Có lẽ hợp với người khác hơn.', 'Tôi cho mượn rồi, bạn tôi lại thích.', 'Đọc cho biết.'],
  2: ['Hy vọng cuốn sau tốt hơn.'],
};

/** Bộ sinh số có hạt giống cố định để lần nào cũng ra cùng dữ liệu. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) >>> 0;
    return state / 2 ** 32;
  };
}
const next = random(20261224);
const pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)]!;
const between = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));

function isbn13(index: number) {
  const body = `978604${String(100_000 + index * 37).padStart(6, '0')}`;
  const sum = [...body].reduce((total, digit, i) => total + Number(digit) * (i % 2 ? 3 : 1), 0);
  return body + ((10 - (sum % 10)) % 10);
}

if ((await db.book.count()) > 0) {
  console.log('Đã có dữ liệu, bỏ qua bước tạo mẫu.');
} else {
  const categories = await Promise.all(CATEGORIES.map((name) => db.category.create({ data: { name, slug: slugify(name) } })));
  const books: Book[] = [];
  const categoryOf = new Map<string, number>();
  const DAY = 86_400_000;
  /** Mốc sau `from` một khoảng, nhưng không bao giờ ở tương lai. */
  const later = (from: Date, gap: number) => new Date(Math.min(from.getTime() + gap, Date.now()));
  for (const [index, [title, author, category, year, pages, price, description]] of BOOKS.entries()) {
    const isbn = isbn13(index);
    categoryOf.set(title, category);
    books.push(
      await db.book.create({
        data: {
          isbn, title, author, year, pages, price, description,
          sample: title === 'Truyện Kiều' ? KIEU : '',
          slug: `${slugify(title)}-${isbn.slice(-5)}`,
          searchText: stripAccents(`${title} ${author} ${isbn}`).toLowerCase(),
          publisher: 'NXB Mẫu',
          ...(index % 11 === 3 && { salePrice: Math.round((price * 0.8) / 1_000) * 1_000, saleEndsAt: new Date(Date.now() + between(3, 12) * DAY) }),
          featured: [6, 15, 20, 36, 44].includes(index),
          grams: Math.round(pages * 0.9 + 60),
          cost: Math.round((price * between(55, 68)) / 100 / 500) * 500,
          stock: index % 9 === 4 ? between(0, 4) : between(18, 90),
          categoryId: categories[category]!.id,
          createdAt: new Date(Date.now() - between(1, 200) * 86_400_000),
        },
      }),
    );
  }

  const password = await bcrypt.hash('bookhub-demo', 12);
  await db.user.create({ data: { email: 'admin@bookhub.example', name: 'Quản trị viên', role: 'ADMIN', passwordHash: password, verifiedAt: new Date() } });
  await db.user.create({ data: { email: 'nhanvien@bookhub.example', name: 'Nhân viên kho', role: 'STAFF', passwordHash: password, verifiedAt: new Date() } });
  const customers: (User & { addresses: Address[] })[] = [];
  for (let i = 0; i < 180; i += 1) {
    const name = i === 0 ? 'Khách Mẫu' : `${pick(FAMILY)} ${pick(GIVEN)}`;
    customers.push(
      await db.user.create({
        data: {
          name,
          email: i === 0 ? 'khach@bookhub.example' : `${slugify(name).replaceAll('-', '.')}${i}@example.com`,
          phone: `09${between(10_000_000, 99_999_999)}`,
          points: i === 0 ? 850 : between(0, 400),
          passwordHash: password,
          verifiedAt: new Date(),
          createdAt: new Date(Date.now() - Math.floor(next() ** 1.5 * 330 + 2) * DAY),
          addresses: { create: { recipient: name, phone: `09${between(10_000_000, 99_999_999)}`, province: pick(PROVINCES), ward: `Phường ${between(1, 15)}`, street: `${between(1, 300)} ${pick(STREETS)}`, isDefault: true } },
        },
        include: { addresses: true },
      }),
    );
  }

  await db.coupon.createMany({
    data: [
      { code: 'CHAOBAN', type: 'percent', value: 10, minimum: 100_000, cap: 50_000 },
      { code: 'GIANGSINH', type: 'percent', value: 20, minimum: 200_000, cap: 80_000, expiresAt: new Date('2027-01-05T00:00:00Z') },
      { code: 'GIAM30K', type: 'fixed', value: 30_000, minimum: 250_000, usageLimit: 100, used: 37 },
      { code: 'SACHTHIEUNHI', type: 'percent', value: 12, minimum: 150_000, cap: 40_000, usageLimit: 300, used: 121 },
      { code: 'TET2027', type: 'fixed', value: 50_000, minimum: 500_000, expiresAt: new Date('2027-02-10T00:00:00Z'), usageLimit: 500, used: 8 },
      { code: 'HE2026', type: 'percent', value: 15, active: false, expiresAt: new Date('2026-09-01T00:00:00Z') },
    ],
  });

  const popularity = books.map((book, index) => ({ book, weight: 1 / (6 + ((index * 7) % books.length)) }));
  const totalWeight = popularity.reduce((sum, item) => sum + item.weight, 0);
  const popular = () => {
    let left = next() * totalWeight;
    return (popularity.find((item) => (left -= item.weight) <= 0) ?? popularity[0]!).book;
  };
  const ORDERS = 1_700;
  const sold = new Map<string, number>();
  let said = 0;
  for (let i = 0; i < ORDERS; i += 1) {
    const age = Math.floor(next() ** 1.4 * 210);
    const createdAt = new Date(Date.now() - age * 86_400_000 - between(0, 80_000) * 1_000);
    const customer = i < 9 ? customers[0]! : pick(customers);
    const chosen = [...new Set(Array.from({ length: between(1, 4) }, popular))];
    const lines = chosen.map((book) => ({ bookId: book.id, title: book.title, price: book.price, cost: book.cost, quantity: next() < 0.85 ? 1 : between(2, 4) }));
    const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
    const discount = subtotal >= 200_000 && next() < 0.25 ? Math.min(50_000, Math.floor(subtotal / 10)) : 0;
    const shipping = subtotal - discount >= 300_000 ? 0 : pick([18_000, 25_000, 35_000]);
    const status = age > 7 ? (next() < 0.94 ? 'delivered' : 'cancelled') : age > 3 ? pick(['shipped', 'delivered']) : pick(['pending', 'paid', 'packing', 'shipped']);
    const { recipient, phone, province, ward, street } = customer.addresses[0]!;
    if (status !== 'cancelled') for (const line of lines) sold.set(line.bookId, (sold.get(line.bookId) ?? 0) + line.quantity);
    await db.order.create({
      data: {
        code: `BH${createdAt.toISOString().slice(2, 10).replaceAll('-', '')}${String(1000 + ((i * 7) % 9000))}`,
        userId: customer.id, status, payment: next() < 0.6 ? 'cod' : 'card', subtotal, discount, shipping, total: subtotal - discount + shipping, createdAt,
        paidAt: status === 'pending' || status === 'cancelled' ? null : createdAt,
        deliveredAt: status === 'delivered' ? later(createdAt, 2 * DAY) : null,
        address: { recipient, phone, province, ward, street },
        lines: { create: lines },
        events: { create: [{ status: 'pending', actor: customer.email, createdAt }, ...(status === 'pending' ? [] : [{ status, actor: 'nhanvien@bookhub.example', createdAt: later(createdAt, status === 'delivered' ? 2 * DAY : between(1, 20) * 3_600_000) }])] },
      },
    });
    if (status === 'delivered' && next() < 0.35) {
      const key = { userId: customer.id, bookId: lines[0]!.bookId };
      const rating = pick([5, 5, 5, 5, 5, 4, 4, 4, 3, 3, 2]);
      const own = CATEGORY_COMMENTS[categoryOf.get(lines[0]!.title) ?? 0]!;
      const comment = rating >= 4 && next() < 0.45 ? pick(own) : COMMENTS[rating]![said++ % COMMENTS[rating]!.length]!;
      const tail = next() < 0.5 ? ` ${pick(TAILS[rating]!)}` : '';
      await db.review.upsert({ where: { userId_bookId: key }, update: {}, create: { ...key, rating, comment: comment + tail, status: age > 12 || next() < 0.4 ? 'approved' : 'pending', createdAt: later(createdAt, between(3, 9) * DAY) } });
    }
  }
  for (const [id, quantity] of sold) await db.book.update({ where: { id }, data: { sold: quantity } });
  for (const book of books) await requestCover({ bookId: book.id, version: 1, title: book.title, author: book.author, category: categories.find((category) => category.id === book.categoryId)?.slug });
  await db.setting.create({ data: { id: 'shop', announcement: 'Miễn phí giao cơ bản cho đơn từ 300.000 đ. Nhập mã GIANGSINH để giảm thêm 20%.', hotline: '1900 0000', email: 'cskh@bookhub.example', address: '123 Đường Mẫu, TP. Hồ Chí Minh', hours: '8:00–21:00, thứ Hai đến Chủ nhật' } });
  for (const { daysAgo, ...post } of POSTS) {
    const at = new Date(Date.now() - daysAgo * DAY);
    await db.post.create({ data: { ...post, slug: slugify(post.title), author: 'Ban biên tập BookHub', publishedAt: at, createdAt: at } });
  }
  const suppliers = [];
  for (const [name, contact] of [['Nhà phân phối Sách Miền Nam', 'Chị Hạnh'], ['Công ty Phát hành Sách Hà Thành', 'Anh Dũng'], ['Kho sách nhập khẩu Á Âu', 'Chị Mai'], ['Nhà sách sỉ Tân Định', 'Anh Phúc'], ['Phát hành sách Thiếu nhi Sao Mai', 'Chị Vân'], ['Công ty Sách Kỹ thuật Số', 'Anh Khoa']] as const) {
    suppliers.push(await db.supplier.create({ data: { name, contact, phone: `028${between(10_000_000, 99_999_999)}`, email: `${slugify(name).slice(0, 18)}@example.com` } }));
  }
  for (let i = 0; i < 22; i += 1) {
    const chosen = [...new Set(Array.from({ length: between(3, 9) }, () => pick(books)))];
    const createdAt = new Date(Date.now() - (i * 7 + 1) * DAY - between(1, 8) * 3_600_000);
    await db.purchase.create({
      data: {
        code: `PN${createdAt.toISOString().slice(2, 10).replaceAll('-', '')}${100 + i}`, supplierId: suppliers[(i * 5) % suppliers.length]!.id, createdBy: 'nhanvien@bookhub.example', createdAt,
        status: i < 3 ? 'ordered' : i === 9 ? 'cancelled' : 'received', receivedAt: i < 3 || i === 9 ? null : new Date(createdAt.getTime() + 4 * DAY),
        lines: { create: chosen.map((book) => ({ bookId: book.id, quantity: between(1, 4) * 10, cost: book.cost })) },
      },
    });
  }
  await db.message.createMany({
    data: [
      { name: customers[3]!.name, email: customers[3]!.email, topic: 'Đơn hàng', body: 'Tôi đặt hai cuốn hôm qua, cho hỏi khi nào sách được giao tới Hà Nội?' },
      { name: customers[8]!.name, email: customers[8]!.email, topic: 'Sản phẩm', body: 'Shop có bán bộ Kính vạn hoa trọn bộ 18 cuốn không ạ?' },
      { name: customers[12]!.name, email: customers[12]!.email, topic: 'Góp ý', body: 'Trang web dễ dùng, mong có thêm sách thiếu nhi song ngữ.', reply: 'Cảm ơn anh chị. Chúng tôi đang làm việc với nhà cung cấp để nhập thêm sách song ngữ.', repliedBy: 'nhanvien@bookhub.example', repliedAt: new Date() },
      ...MORE_MESSAGES.map(({ from, topic, body, reply }, index) => ({ name: customers[from]!.name, email: customers[from]!.email, topic, body, createdAt: new Date(Date.now() - (index * 9 + 3) * 3_600_000), ...(reply && { reply, repliedBy: 'nhanvien@bookhub.example', repliedAt: new Date(Date.now() - (index * 9 + 1) * 3_600_000) }) })),
    ],
  });
  await db.pointEntry.create({ data: { userId: customers[0]!.id, delta: 850, reason: 'Điểm chuyển từ thẻ thành viên cũ', createdAt: new Date(Date.now() - 40 * DAY) } });
  const talk = (index: number, minutes: number, body: string, staff?: string) => ({ userId: customers[index]!.id, body, staff, seen: Boolean(staff), createdAt: new Date(Date.now() - minutes * 60_000) });
  await db.chatLine.createMany({ data: [talk(5, 190, 'Cho mình hỏi bản Truyện Kiều có chú giải không ạ?'), talk(5, 186, 'Chào bạn, bản này có chú giải điển tích ở cuối trang ạ.', 'nhanvien@bookhub.example'), talk(5, 12, 'Cảm ơn shop, mình đặt một cuốn nhé.'), talk(9, 35, 'Đơn tặng có gói quà không shop?'), ...MORE_CHATS.map(([who, minutes, body, staff]) => talk(who, minutes, body, staff ? 'nhanvien@bookhub.example' : undefined))] });
  await db.subscriber.createMany({ data: customers.slice(0, 96).map(({ email }) => ({ email })) });
  await db.wish.createMany({ data: books.slice(30, 34).map((book) => ({ userId: customers[0]!.id, bookId: book.id, savedPrice: Math.round((book.price * 1.1) / 1_000) * 1_000 })) });
  console.log(`Đã tạo ${books.length} sách, ${customers.length} khách, ${ORDERS} đơn hàng.`);
}
await seedContent();
await closeQueues();
await db.$disconnect();
