import { localDay, refundFor, slugify } from '@bookhub/shared';
import { db } from '../src/lib/db';
import { refreshRating } from '../src/lib/rating';
import { ABOUT, AUTHORS } from './seed-books';
import { MORE_AUTHORS, MORE_BOOKS } from './seed-more-books';
import { MORE_COLLECTIONS, MORE_EVENTS, MORE_QUESTIONS } from './seed-more-content';

const DAY = 86_400_000;
const TAGS: Record<string, string> = { n: 'nhe-nhang', c: 'hai-huoc', p: 'phieu-luu', b: 'lang-dong', s: 'suy-ngam', h: 'hoc-hoi', T: 'thieu-nhi', M: 'nguoi-moi', D: 'doc-nhieu', L: 'di-lam' };

/** [tên tủ, họa tiết, lời giới thiệu, [tên sách, vì sao có mặt]] */
const COLLECTIONS: [string, string, string, [string, string][]][] = [
  ['Mỏng mà nặng', 'thuyen', 'Bảy cuốn dưới 200 trang. Đọc xong trong một, hai buổi tối, nghĩ thì lâu hơn.', [
    ['Ông già và biển cả', 'Một ông lão, một con cá, ba ngày.'],
    ['Hóa thân', 'Mở đầu bằng một câu không ai quên.'],
    ['Người xa lạ', 'Câu ngắn nhất, dư âm dài nhất trong tủ này.'],
    ['Trại súc vật', 'Đọc buổi chiều, tối đã muốn kể lại cho người khác.'],
    ['Hoàng tử bé', 'Mỏng nhất tủ, 110 trang có tranh.'],
    ['Lão Hạc', 'Mỗi truyện chỉ mười lăm phút.'],
    ['Hà Nội băm sáu phố phường', 'Để dành cho ngày thèm quà vặt.'],
  ]],
  ['Văn học Việt Nam 1930–1945', 'van-hoc-viet-nam', 'Những tác phẩm hay gặp trong sách giáo khoa dưới dạng trích đoạn, nay đọc trọn. Xếp từ dễ vào tới khó.', [
    ['Số đỏ', 'Bắt đầu từ đây vì buồn cười ngay chương đầu.'],
    ['Tắt đèn', 'Ngắn và dồn dập.'],
    ['Lão Hạc', 'Làm quen giọng văn Nam Cao trước khi tới Chí Phèo.'],
    ['Chí Phèo', 'Giọng lạnh hơn, đau hơn.'],
    ['Những ngày thơ ấu', 'Hồi ký, đọc kèm Bỉ vỏ để hiểu tác giả.'],
    ['Bỉ vỏ', 'Hải Phòng và thế giới ngầm.'],
    ['Hai đứa trẻ', 'Chậm hẳn lại, không có cốt truyện để bám.'],
    ['Vang bóng một thời', 'Để cuối vì mỗi câu đều phải đọc kỹ.'],
  ]],
  ['Đọc cho con trước giờ ngủ', 'thieu-nhi', 'Mỗi chương vừa một buổi tối. Người lớn đọc to cũng không chán.', [
    ['Dế Mèn phiêu lưu ký', 'Từ 7 tuổi.'],
    ['Pippi Tất dài', 'Từ 7 tuổi, dễ cười tới mất ngủ.'],
    ['Charlie và nhà máy sô cô la', 'Từ 8 tuổi. Nên đánh răng sau khi đọc.'],
    ['Alice ở xứ sở thần tiên', 'Có nhiều trò chơi chữ để hỏi lại con.'],
    ['Không gia đình', 'Từ 9 tuổi, đọc được cả tháng.'],
    ['Đất rừng phương Nam', 'Từ 10 tuổi, có rừng và sông nước.'],
  ]],
  ['Lộ trình cho người mới viết mã', 'tin-hoc', 'Sáu cuốn theo thứ tự nên đọc, từ tuần đầu đi làm tới lúc dẫn nhóm.', [
    ['Lập trình viên thực dụng', 'Đọc trước tiên, không cần máy tính bên cạnh.'],
    ['Mã sạch', 'Khi đồng nghiệp bắt đầu đọc mã của bạn.'],
    ['Tái cấu trúc mã nguồn', 'Khi bạn phải sửa mã của người khác.'],
    ['Mẫu thiết kế', 'Để trên bàn mà tra, đừng đọc một mạch.'],
    ['Tháng người thần thoại', 'Trước khi nhận lời hứa hạn chót.'],
    ['Cấu trúc và diễn giải chương trình máy tính', 'Khi muốn hiểu tận gốc và chịu làm bài tập.'],
  ]],
  ['Con người từ đâu tới', 'lich-su', 'Từ vụ nổ lớn tới tương lai, mỗi cuốn trả lời một đoạn của cùng câu hỏi.', [
    ['Vũ trụ', 'Đoạn đầu: các vì sao.'],
    ['Nguồn gốc các loài', 'Sự sống đổi khác như thế nào.'],
    ['Gen vị kỷ', 'Kể lại chuyện đó từ phía gen.'],
    ['Lược sử loài người', 'Loài chúng ta và những câu chuyện nó tin.'],
    ['Súng, vi trùng và thép', 'Vì sao các xã hội đi khác tốc độ.'],
    ['Homo Deus: Lược sử tương lai', 'Đoạn chưa xảy ra.'],
  ]],
  ['Sách dày cho kỳ nghỉ Tết', 'canh-hoa', 'Năm cuốn trên 900 trang. Chọn một, tắt điện thoại, đọc tới mùng sáu.', [
    ['Bá tước Monte Cristo', 'Dài mà nhanh, chương nào cũng có móc câu.'],
    ['Những người khốn khổ', 'Có thể lướt chương cống ngầm ở lần đọc đầu.'],
    ['Anna Karenina', 'Hai câu chuyện song song, đổi qua lại không chán.'],
    ['Chiến tranh và hòa bình', 'Năm gia đình, bảy năm, một cuốn sách.'],
    ['Đại Việt sử ký toàn thư', 'Mở trang nào cũng đọc được.'],
  ]],
  ['Hiểu tiền và rủi ro', 'kinh-te', 'Không cuốn nào dạy làm giàu nhanh. Cuốn nào cũng giúp bớt sai.', [
    ['Kinh tế học hài hước', 'Vào nhẹ bằng những câu hỏi lạ.'],
    ['Tư duy nhanh và chậm', 'Vì sao ta tính sai mà vẫn tự tin.'],
    ['Nhà đầu tư thông minh', 'Đầu tư khác đầu cơ ở đâu.'],
    ['Thiên nga đen', 'Thứ mà mô hình nào cũng bỏ sót.'],
    ['Của cải của các dân tộc', 'Bản gốc của mọi cuốn trên.'],
  ]],
  ['Cho một ngày cần yên', 'nui', 'Sách mở ở trang nào cũng được, đọc năm phút cũng được.', [
    ['Suy tưởng', 'Mỗi sáng một đoạn.'],
    ['Đời ngắn đừng ngủ dài', 'Mỗi bài một, hai trang.'],
    ['Cho tôi xin một vé đi tuổi thơ', 'Nhẹ đầu nhất trong tủ.'],
    ['Đi tìm lẽ sống', 'Cho ngày nặng hơn bình thường.'],
    ['Nhà giả kim', 'Như nghe kể chuyện.'],
  ]],
];

/** [tên, loại, số ngày từ hôm nay, giờ, phút, số chỗ, đã giữ, địa điểm, họa tiết, sách, tóm tắt, nội dung] */
const EVENTS: [string, string, number, number, number, number, number, string, string, string | null, string, string][] = [
  ['Đọc chung Truyện Kiều: hai mươi bốn câu tả chị em Thúy Kiều', 'Đọc chung', 5, 19, 90, 30, 17, 'Tầng 2, nhà sách BookHub', 'canh-hoa', 'Truyện Kiều', 'Mỗi người đọc to bốn câu, rồi cả nhóm dừng lại ở từng điển tích.', 'Chúng ta đọc đoạn từ "Đầu lòng hai ả tố nga" tới "Tường đông ong bướm đi về mặc ai".\n\nKhông cần chuẩn bị trước. Nhà sách in sẵn đoạn thơ có chú giải, ai có bản riêng thì mang theo để so.\n\nCuối buổi có trà sen và nửa giờ nói chuyện tự do.'],
  ['Sáng Chủ nhật: in tranh Đông Hồ bằng khuôn khắc sẵn', 'Cho bạn nhỏ', 9, 9, 120, 20, 16, 'Sân trước nhà sách BookHub', 'thieu-nhi', 'Dế Mèn phiêu lưu ký', 'Các bạn từ 6 tuổi tự quét màu và in một tờ tranh để làm bìa sách.', 'Mỗi bạn nhận một tờ giấy điệp và ba khuôn: khuôn nét, khuôn đỏ, khuôn vàng. Màu làm từ sỏi son, hoa hòe và than lá tre, rửa tay là sạch.\n\nTrong lúc chờ mực khô, nhà sách đọc chương Dế Mèn gặp Dế Trũi.\n\nMột người lớn đi kèm được tối đa hai bạn nhỏ.'],
  ['Văn học Nga bắt đầu từ cuốn nào', 'Trò chuyện', 12, 20, 75, 100, 38, 'Trực tuyến, liên kết gửi qua thông báo', 'pho', 'Anna Karenina', 'Ban biên tập kể lại cách mình đọc Tolstoy và Dostoevsky mà không bỏ dở.', 'Ba phần, mỗi phần hai mươi phút: tên nhân vật Nga nhớ thế nào cho khỏi lẫn, nên bắt đầu bằng truyện ngắn hay tiểu thuyết, và bản dịch nào hợp với ai.\n\nMười lăm phút cuối dành cho câu hỏi. Buổi trò chuyện không ghi hình.'],
  ['Câu lạc bộ viết mã: chương 3 của Mã sạch', 'Câu lạc bộ', 16, 18, 90, 25, 9, 'Tầng 2, nhà sách BookHub', 'tin-hoc', 'Mã sạch', 'Hàm nên dài bao nhiêu dòng? Mang theo một hàm bạn thấy xấu để cả nhóm cùng sửa.', 'Đọc trước chương 3, "Hàm", khoảng 40 trang.\n\nMỗi người có năm phút trình bày một hàm của mình. Cả nhóm gợi ý, người viết tự quyết sửa hay không. Đừng mang mã của công ty nếu chưa được phép.'],
  ['Đổi sách cũ đầu năm', 'Đổi sách', 23, 9, 240, 80, 21, 'Sân trước nhà sách BookHub', 'chim', null, 'Mang tới bao nhiêu cuốn thì mang về bấy nhiêu cuốn.', 'Sách còn đủ trang, không mốc, không phải sách giáo khoa của năm học này.\n\nMỗi cuốn được dán một nhãn nhỏ để bạn ghi vài chữ cho người đọc sau. Sách không ai chọn sẽ gửi tới tủ sách của các trường ở vùng xa.'],
  ['Đêm kể chuyện Dế Mèn', 'Cho bạn nhỏ', -14, 19, 60, 40, 40, 'Tầng 2, nhà sách BookHub', 'thieu-nhi', 'Dế Mèn phiêu lưu ký', 'Đọc to ba chương đầu, có đèn lồng và tiếng dế thật.', 'Bốn mươi chỗ đã kín từ hai tuần trước. Cảm ơn các bạn nhỏ đã ngồi yên lâu hơn dự kiến.'],
  ['Một buổi với Suy tưởng', 'Đọc chung', -31, 19, 90, 24, 19, 'Tầng 2, nhà sách BookHub', 'triet-hoc', 'Suy tưởng', 'Mỗi người chọn một đoạn và nói vì sao.', 'Mười chín người, mười chín đoạn khác nhau. Đoạn được chọn nhiều nhất là đoạn mở đầu quyển II.'],
];

/** [sách, câu hỏi, câu trả lời hoặc null, số ngày trước] */
const QUESTIONS: [string, string, string | null, number][] = [
  ['Truyện Kiều', 'Bản này có chú giải điển tích không ạ, hay chỉ có nguyên văn?', 'Có chú giải ở cuối trang, khoảng ba tới năm chú thích mỗi trang ạ.', 26],
  ['Truyện Kiều', 'Khổ sách có vừa để trong túi xách nhỏ không?', 'Sách khổ 13 × 20,5 cm, dày khoảng 1,6 cm, bỏ vừa túi đeo chéo ạ.', 12],
  ['Hoàng tử bé', 'Tranh trong sách in màu hay đen trắng?', 'Tranh in màu, giữ đúng vị trí như bản gốc ạ.', 19],
  ['Hoàng tử bé', 'Bé 5 tuổi nghe đọc có hiểu không shop?', 'Bé thích đoạn con cáo và tranh con trăn nuốt voi. Các đoạn về người lớn thì để vài năm nữa đọc lại ạ.', 8],
  ['Mã sạch', 'Ví dụ viết bằng ngôn ngữ nào vậy ạ? Mình chỉ biết Python.', 'Ví dụ bằng Java. Bạn biết Python vẫn theo được vì các nguyên tắc không gắn với cú pháp.', 15],
  ['Chiến tranh và hòa bình', 'Bộ này một tập hay chia nhiều tập?', 'Bản này in một tập bìa cứng, nặng khoảng 1,8 kg. Nếu hay đọc trên giường thì bạn nên cân nhắc ạ.', 6],
  ['Đại Việt sử ký toàn thư', 'Có bảng tra tên người ở cuối sách không ạ?', 'Có bảng tra tên người và địa danh, khoảng 60 trang cuối ạ.', 30],
  ['Thói quen nguyên tử', 'Sách có kèm bảng theo dõi thói quen để in ra không?', 'Trong sách có mẫu bảng, bạn chụp lại rồi in được ạ.', 4],
  ['Kính vạn hoa', 'Cuốn này gồm những truyện nào ạ?', null, 2],
  ['Lược sử thời gian', 'Người không học lý có đọc nổi không, hay nên đọc cuốn khác trước?', null, 1],
  ['Dế Mèn phiêu lưu ký', 'Bản này có tranh minh họa không ạ?', null, 1],
];

const REPLIES = [
  'Cảm ơn bạn đã viết kỹ. Nhà sách sẽ báo lại với bên in về góp ý này.',
  'Cảm ơn bạn. Nếu thích cuốn này, bạn xem thêm tủ sách cùng chủ đề ở cuối trang nhé.',
  'Rất vui vì sách tới đúng lúc. Hẹn gặp bạn ở buổi đọc chung sắp tới.',
];

/** Nội dung biên tập và dữ liệu đọc sách. Chạy lại không tạo trùng, nên cơ sở dữ liệu cũ cũng được bổ sung. */
export async function seedContent() {
  if ((await db.collection.count()) > 0) return;
  const books = await db.book.findMany();
  const byTitle = new Map(books.map((book) => [book.title, book]));
  const idOf = (title: string) => {
    const book = byTitle.get(title);
    if (!book) throw new Error(`Không có sách ${title}`);
    return book.id;
  };

  for (const [title, [about, fit, codes]] of Object.entries(ABOUT)) {
    await db.book.updateMany({ where: { title, about: '' }, data: { about, fit, tags: [...codes].map((code) => TAGS[code]!) } });
  }
  for (const { title, about, fit, codes } of MORE_BOOKS) {
    await db.book.updateMany({ where: { title, about: '' }, data: { about, fit, tags: [...codes].map((code) => TAGS[code]!) } });
  }
  await db.authorProfile.createMany({ data: MORE_AUTHORS, skipDuplicates: true });
  await db.authorProfile.createMany({ data: Object.entries(AUTHORS).map(([name, [country, life, bio]]) => ({ name, country, life, bio })), skipDuplicates: true });

  for (const [index, [title, art, intro, list]] of [...COLLECTIONS, ...MORE_COLLECTIONS].entries()) {
    await db.collection.create({
      data: { title, art, intro, slug: slugify(title), featured: index < 5, createdAt: new Date(Date.now() - (index + 1) * 5 * DAY), books: { create: list.map(([book, note], position) => ({ bookId: idOf(book), note, position })) } },
    });
  }

  const customers = await db.user.findMany({ where: { role: 'CUSTOMER', disabled: false }, orderBy: { createdAt: 'asc' } });
  const sample = customers.find((user) => user.email === 'khach@bookhub.example') ?? customers[0];
  const others = customers.filter((user) => user.id !== sample?.id);

  for (const [title, kind, inDays, hour, minutes, seats, taken, place, art, book, excerpt, body] of [...EVENTS, ...MORE_EVENTS]) {
    const startsAt = new Date(`${localDay(new Date(Date.now() + inDays * DAY))}T${String(hour).padStart(2, '0')}:00:00+07:00`);
    const guests: { userId: string; guests: number }[] = [];
    let left = taken;
    for (const user of others) {
      if (left <= 0) break;
      const count = Math.min(left, 1 + (guests.length % 3 === 0 ? 1 : 0));
      guests.push({ userId: user.id, guests: count });
      left -= count;
    }
    await db.event.create({ data: { title, kind, startsAt, minutes, seats, place, art, excerpt, body, slug: slugify(title), taken: taken - Math.max(0, left), bookId: book ? idOf(book) : null, guests: { create: guests } } });
  }

  for (const [index, [title, body, answer, ago]] of [...QUESTIONS, ...MORE_QUESTIONS].entries()) {
    const createdAt = new Date(Date.now() - ago * DAY - index * 3_600_000);
    await db.question.create({ data: { bookId: idOf(title), userId: others[(index * 5) % others.length]!.id, body, answer, createdAt, answeredBy: answer ? 'nhanvien@bookhub.example' : null, answeredAt: answer ? new Date(createdAt.getTime() + 5 * 3_600_000) : null } });
  }

  const reviews = await db.review.findMany({ where: { status: 'approved' }, orderBy: { createdAt: 'desc' } });
  for (const [index, review] of reviews.entries()) {
    const votes = others.filter((user, position) => user.id !== review.userId && (position * 7 + index * 3) % 17 < index % 6);
    await db.reviewVote.createMany({ data: votes.map((user) => ({ userId: user.id, reviewId: review.id })), skipDuplicates: true });
    if (index % 7 === 2) await db.review.update({ where: { id: review.id }, data: { reply: REPLIES[review.rating <= 3 ? 0 : 1 + (index % 2)], repliedAt: new Date(Math.min(Date.now(), review.createdAt.getTime() + DAY)) } });
  }
  for (const book of books) await refreshRating(book.id);

  await seedCounter(others.map((user) => user.id), sample?.id);

  if (sample) {
    const today = localDay();
    const yearStart = Date.parse(`${today.slice(0, 4)}-01-01T00:00:00+07:00`);
    const done = ['Hoàng tử bé', 'Số đỏ', 'Ông già và biển cả', 'Mắt biếc', 'Trại súc vật', 'Lược sử thời gian', 'Tắt đèn', 'Giết con chim nhại', 'Đắc nhân tâm', 'Hai đứa trẻ', 'Mã sạch', 'Nhà giả kim', 'Dế Mèn phiêu lưu ký', 'Vũ trụ'];
    await db.user.update({ where: { id: sample.id }, data: { yearGoal: 18 } });
    await db.reading.createMany({
      data: [
        ...done.map((title, index) => {
          const finishedAt = new Date(yearStart + ((index + 0.6) * (Date.now() - yearStart)) / (done.length + 0.4));
          return { userId: sample.id, bookId: idOf(title), status: 'done', page: byTitle.get(title)!.pages ?? 0, finishedAt, createdAt: finishedAt, updatedAt: finishedAt, note: index === 1 ? 'Cười nhất là đoạn đám tang cụ cố tổ.' : '' };
        }),
        { userId: sample.id, bookId: idOf('Tư duy nhanh và chậm'), status: 'reading', page: 214, note: 'Mỗi tối một chương.' },
        { userId: sample.id, bookId: idOf('Nỗi buồn chiến tranh'), status: 'reading', page: 96 },
        ...['Trăm năm cô đơn', 'Thế giới của Sophie', 'Thời xa vắng', 'Gen vị kỷ'].map((title) => ({ userId: sample.id, bookId: idOf(title), status: 'want' })),
      ],
      skipDuplicates: true,
    });
    for (const [title, guests] of [['Văn học Nga bắt đầu từ cuốn nào', 2], ['Một buổi với Suy tưởng', 1]] as const) {
      const event = await db.event.findFirstOrThrow({ where: { title } });
      await db.eventSeat.create({ data: { eventId: event.id, userId: sample.id, guests } });
      await db.event.update({ where: { id: event.id }, data: { taken: { increment: guests } } });
    }
    await db.question.create({ data: { userId: sample.id, bookId: idOf('Trăm năm cô đơn'), body: 'Cây gia phả in ở đầu hay cuối sách ạ?', answer: 'In ở trang 7, ngay trước chương một. Bạn kẹp thẻ đánh dấu ở đó là vừa.', answeredBy: 'nhanvien@bookhub.example', answeredAt: new Date(Date.now() - 3 * DAY), createdAt: new Date(Date.now() - 4 * DAY) } });
    await db.notice.createMany({
      data: [
        { userId: sample.id, title: '"Gatsby vĩ đại" vừa giảm giá', body: 'Giá mới 89.000 đ, thấp hơn lúc bạn lưu 9.000 đ.', link: `/sach/${byTitle.get('Gatsby vĩ đại')!.slug}`, createdAt: new Date(Date.now() - 5 * 3_600_000) },
        { userId: sample.id, title: 'Câu hỏi về "Trăm năm cô đơn" đã có lời đáp', body: 'In ở trang 7, ngay trước chương một.', link: `/sach/${byTitle.get('Trăm năm cô đơn')!.slug}#hoi-dap`, readAt: new Date(Date.now() - 2 * DAY), createdAt: new Date(Date.now() - 3 * DAY) },
        { userId: sample.id, title: 'Nguyễn Nhật Ánh có sách mới ở BookHub', body: '"Tôi thấy hoa vàng trên cỏ xanh" vừa lên kệ.', link: `/tac-gia/${encodeURIComponent('Nguyễn Nhật Ánh')}`, readAt: new Date(Date.now() - 8 * DAY), createdAt: new Date(Date.now() - 9 * DAY) },
      ],
    });
    // lịch đọc của khách mẫu: đọc nhiều dần về cuối năm, có ngày nghỉ, bốn ngày gần nhất liền nhau
    const log = [];
    for (let ago = 180; ago >= 0; ago -= 1) {
      const wave = (ago * 37 + ago * ago * 5) % 11;
      if (ago > 3 && wave > 4 + (180 - ago) / 60) continue;
      log.push({ userId: sample.id, day: localDay(new Date(Date.now() - ago * DAY)), pages: 8 + ((ago * 13) % 9) * 5 });
    }
    await db.readingLog.createMany({ data: log, skipDuplicates: true });
    await db.authorFollow.createMany({ data: ['Nguyễn Nhật Ánh', 'Yuval Noah Harari'].map((author) => ({ userId: sample.id, author })), skipDuplicates: true });
    for (const [index, author] of ['Nguyễn Nhật Ánh', 'Nam Cao', 'George Orwell', 'Yuval Noah Harari', 'Lev Tolstoy'].entries()) {
      await db.authorFollow.createMany({ data: others.filter((_, position) => position % (index + 2) === 0).map((user) => ({ userId: user.id, author })), skipDuplicates: true });
    }
  }
  console.log(`Đã thêm ${COLLECTIONS.length + MORE_COLLECTIONS.length} tủ sách, ${EVENTS.length + MORE_EVENTS.length} sự kiện, ${QUESTIONS.length + MORE_QUESTIONS.length} câu hỏi, ${Object.keys(AUTHORS).length + MORE_AUTHORS.length} tác giả.`);
}

/** Việc nhân viên đã làm mấy ngày qua: yêu cầu trả hàng và nhật ký thao tác. */
async function seedCounter(others: string[], sampleId?: string) {
  const ago = (hours: number) => new Date(Date.now() - hours * 3_600_000);
  const orders = await db.order.findMany({ where: { status: 'delivered', userId: { in: others }, lines: { some: {} } }, include: { lines: true }, orderBy: { deliveredAt: 'desc' }, take: 3 });
  for (const [index, [reason, hours]] of ([['damaged', 5], ['changed', 27], ['wrong', 50]] as const).entries()) {
    const order = orders[index];
    if (!order) continue;
    const items = [{ bookId: order.lines[0]!.bookId, quantity: 1 }];
    await db.returnRequest.create({ data: { orderId: order.id, userId: order.userId!, reason, items, ...refundFor(order, items, reason), status: index === 2 ? 'rejected' : 'pending', createdAt: ago(hours) } });
  }
  const mine = sampleId ? await db.order.findFirst({ where: { userId: sampleId, status: 'delivered' }, include: { lines: true }, orderBy: { createdAt: 'asc' } }) : null;
  if (mine) {
    const items = [{ bookId: mine.lines[0]!.bookId, quantity: 1 }];
    const at = new Date((mine.deliveredAt ?? mine.createdAt).getTime() + 2 * DAY);
    await db.returnRequest.create({ data: { orderId: mine.id, userId: sampleId!, reason: 'wrong', items, ...refundFor(mine, items, 'wrong'), status: 'approved', createdAt: at } });
    await db.order.update({ where: { id: mine.id }, data: { status: 'returned', events: { create: { status: 'returned', actor: 'nhanvien@bookhub.example', createdAt: new Date(at.getTime() + DAY / 2) } } } });
  }

  const staff = 'nhanvien@bookhub.example';
  const boss = 'admin@bookhub.example';
  const recent = await db.order.findMany({ where: { status: { in: ['shipped', 'packing'] } }, orderBy: { createdAt: 'desc' }, take: 6 });
  await db.auditLog.createMany({
    data: [
      ...recent.map((order, index) => ({ actor: staff, action: 'order.status', target: order.code, detail: { status: order.status }, createdAt: ago(1 + index * 0.4) })),
      ...(orders[2] ? [{ actor: staff, action: 'return.reject', target: orders[2].code, detail: { amount: refundFor(orders[2], [{ bookId: orders[2].lines[0]!.bookId, quantity: 1 }], 'wrong').amount }, createdAt: ago(46) }] : []),
      ...(mine ? [{ actor: staff, action: 'return.approve', target: mine.code, detail: { amount: refundFor(mine, [{ bookId: mine.lines[0]!.bookId, quantity: 1 }], 'wrong').amount }, createdAt: new Date((mine.deliveredAt ?? mine.createdAt).getTime() + 2.5 * DAY) }] : []),
      { actor: boss, action: 'book.update', target: 'Gatsby vĩ đại', detail: { price: [98000, 89000], active: [true, true] }, createdAt: ago(5) },
      { actor: boss, action: 'coupon.save', target: 'GIANGSINH', detail: { value: 20, active: true }, createdAt: ago(75) },
      { actor: boss, action: 'post.create', target: 'Lịch giao hàng dịp Tết Dương lịch 2027', createdAt: ago(48) },
      { actor: staff, action: 'question.answer', target: 'Trăm năm cô đơn', createdAt: ago(72) },
      { actor: staff, action: 'stock.adjust', target: 'Anna Karenina', detail: { stock: 1, reason: 'kiểm kê cuối tuần' }, createdAt: ago(98) },
      { actor: boss, action: 'event.create', target: 'Đổi sách cũ đầu năm', createdAt: ago(120) },
      { actor: boss, action: 'collection.create', target: 'Sách dày cho kỳ nghỉ Tết', createdAt: ago(144) },
      { actor: boss, action: 'user.create', target: staff, detail: { role: 'staff' }, createdAt: ago(24 * 60) },
    ],
  });
}
