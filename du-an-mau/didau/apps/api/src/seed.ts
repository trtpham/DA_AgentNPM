import 'reflect-metadata';
import { type Party, addDays, plain, quote, sceneFor, seatsOf, slugify, today } from '@didau/rules';
import { NestFactory } from '@nestjs/core';
import * as argon2 from 'argon2';
import { DbModule, Db } from './db/db.module';
import { POSTS, TOURS, stops } from './seed-data';
import { guideOf } from './seed-guide';
import { MORE_POSTS, MORE_TOURS } from './seed-more-data';

let state = 20_261_225;
/** Bộ sinh số có hạt giống cố định để lần nào cũng ra cùng dữ liệu. */
const next = () => {
  state = (state * 1_664_525 + 1_013_904_223) >>> 0;
  return state / 2 ** 32;
};
const between = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
const pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)]!;

const FAMILY = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Ngô', 'Dương', 'Lý'];
const GIVEN = ['Minh Anh', 'Quốc Bảo', 'Thu Hà', 'Gia Huy', 'Ngọc Lan', 'Hải Long', 'Khánh Linh', 'Đức Nam', 'Thanh Tâm', 'Hoài Thương', 'Anh Tuấn', 'Phương Vy', 'Bảo Châu', 'Tuấn Kiệt'];
const GUIDES: [string, string][] = [['Sùng A Páo', 'Dẫn đường vùng Đông Bắc 9 năm, nói tiếng Mông.'], ['Lường Thị Hoa', 'Người Thái ở Mộc Châu, thạo đường Tây Bắc.'], ['Tôn Thất Khải', 'Học sử, chuyên tuyến di sản miền Trung.'], ['Phan Thị Diễm', 'Có chứng chỉ lặn, dẫn tuyến biển đảo.'], ['Y Thanh Niê', 'Người Ê Đê, thạo rừng Yok Đôn và hồ Lắk.'], ['Trương Văn Sáu', 'Lớn lên trên ghe ở Cái Răng, dẫn tuyến miền Tây.'], ['Mai Quốc Việt', 'Dẫn tuyến Côn Đảo, Phú Quốc.'],
  ['Hà Văn Thoại', 'Người Pù Luông, biết từng con suối trong bản.'], ['Đàm Thị Yên', 'Học Hán Nôm, đọc được câu đối ở đình chùa.'], ['Ngô Trí Đức', 'Lái kayak 12 năm ở vịnh Lan Hạ.'], ['Trần Bảo Quyên', 'Người Huế, nấu ăn giỏi hơn hát.'], ['Lê Minh Trí', 'Thợ lặn, từng làm ở khu bảo tồn Cù Lao Chàm.'], ['Rơ Châm Hyin', 'Người Gia Rai ở Pleiku, đánh được cồng chiêng.'],
  ['K’Brèo', 'Lớn lên cạnh hồ Tà Đùng, chụp ảnh đẹp.'], ['Đặng Hữu Phước', 'Kiểm lâm về hưu, thuộc tiếng chim Nam Cát Tiên.'], ['Nguyễn Thị Lài', 'Quê Tháp Mười, chèo xuồng từ năm sáu tuổi.']];
/** Người dẫn theo vùng: số thứ tự trong danh sách trên. */
const TEAMS: Record<string, number[]> = { north: [0, 1, 7, 8, 9], central: [2, 3, 10, 11], highlands: [4, 12, 13, 2], south: [5, 6, 14, 15] };
/** Lời kể không gắn với riêng nơi nào, để mỗi tour có nhiều đánh giá hơn. */
const STORIES = [
  'Hướng dẫn viên nhớ tên cả đoàn từ buổi sáng đầu tiên.', 'Xe sạch, tài xế chạy êm, mẹ tôi ngủ được suốt đường.', 'Lịch ghi sao đi vậy, không bị kéo vào chỗ bán hàng nào.', 'Bữa ăn vừa đủ, đổi món mỗi ngày. Bé nhà tôi ăn được hết.',
  'Phòng nghỉ đơn giản nhưng sạch, đúng như trong ảnh.', 'Ngày đầu hơi gấp, từ ngày thứ hai thì thong thả.', 'Đi một mình mà không thấy lạc lõng, tối nào cả đoàn cũng ngồi chung.', 'Có người trong đoàn bị đau bụng, anh hướng dẫn chạy đi mua thuốc lúc mười giờ đêm.',
  'Giá này là hợp lý. Tôi đã hỏi ba chỗ khác trước khi đặt.', 'Trời mưa nửa ngày, đoàn đổi thứ tự điểm đến nên không mất buổi nào.', 'Nhà vệ sinh ở một điểm dừng chưa tốt, còn lại đều ổn.', 'Ông bà tôi trên 70 vẫn theo kịp vì đoàn đi chậm và nghỉ nhiều.',
  'Ảnh cả đoàn được gửi qua ngay tối hôm về. Cảm ơn anh chị.', 'Đón trễ 15 phút vì kẹt xe, có gọi báo trước.', 'Đây là chuyến thứ ba tôi đi với Đi Đâu, lần nào cũng gặp người dễ thương.', 'Nhóm 18 người là vừa, chụp ảnh không phải chen.',
  'Phần điền tên khách và trả tiền trên web nhanh, có biên nhận ngay.', 'Nên có thêm một buổi tự do. Ngoài ra tôi không phàn nàn gì.', 'Tôi ăn chay, bữa nào cũng có phần riêng mà không phải nhắc lại.', 'Về tới nhà còn được hỏi thăm có mệt không. Chi tiết nhỏ mà nhớ.',
];
const phone = () => `09${between(10_000_000, 99_999_999)}`;
const day = (year: number) => `${year}-${String(between(1, 12)).padStart(2, '0')}-${String(between(1, 28)).padStart(2, '0')}`;

async function main() {
  const app = await NestFactory.createApplicationContext(DbModule, { logger: ['error'] });
  const db = app.get(Db);
  if (await db.tours.exists({})) {
    console.log('Đã có dữ liệu, bỏ qua bước tạo mẫu.');
    return app.close();
  }
  const now = today();
  const passwordHash = await argon2.hash('didau-demo');
  await db.users.create([
    { email: 'admin@didau.example', name: 'Quản trị viên', phone: phone(), role: 'admin', passwordHash },
    { email: 'dieuhanh@didau.example', name: 'Đỗ Hạnh Nguyên', phone: phone(), role: 'operator', passwordHash },
  ]);
  const guides = await db.users.create(GUIDES.map(([name, bio], index) => ({ email: index === 0 ? 'hdv@didau.example' : `${slugify(name)}@didau.example`, name, bio, phone: phone(), role: 'guide', passwordHash })));
  const customers = await db.users.create(Array.from({ length: 260 }, (_, index) => { const name = index === 0 ? 'Khách Mẫu' : `${pick(FAMILY)} ${pick(GIVEN)}`; return { email: index === 0 ? 'khach@didau.example' : `${slugify(name).replaceAll('-', '.')}${index}@example.com`, name, phone: phone(), passwordHash }; }));

  await db.vouchers.create([
    { code: 'CHUYENDAU', type: 'percent', value: 8, minimum: 2_000_000, cap: 500_000 },
    { code: 'TETSOM', type: 'fixed', value: 400_000, minimum: 5_000_000, limit: 50, used: 21, expiresOn: addDays(now, 20) },
    { code: 'NHOM8', type: 'percent', value: 6, minimum: 15_000_000, cap: 1_500_000, limit: 200, used: 34 },
    { code: 'BIENXANH', type: 'fixed', value: 250_000, minimum: 3_000_000, limit: 300, used: 112, expiresOn: addDays(now, 60) },
    { code: 'HE2026', type: 'percent', value: 10, active: false, expiresOn: '2026-08-31' },
  ]);
  await db.posts.create([...MORE_POSTS, ...POSTS].map((post, index) => ({ ...post, slug: slugify(post.title), publishedAt: new Date(Date.now() - (index * 9 + 2) * 86_400_000) })));

  // mỗi khách một ngày sinh và số căn cước, đi mấy chuyến cũng vẫn là người đó
  const identity = new Map(customers.map((person) => [String(person._id), { birthday: day(between(1965, 2003)), idNumber: `0${between(10, 96)}${between(100_000_000, 999_999_999)}` }]));
  let serial = 1_000;
  for (const [order, source] of [...TOURS, ...MORE_TOURS].entries()) {
    const { days: rows, single, stories, key, ...rest } = { key: '', ...source };
    const { hours, ...guidebook } = guideOf(key || sceneFor(plain(source.title)));
    const itinerary = stops(rows).map((stop, index) => ({ ...stop, hours: hours[index] ?? [] }));
    const flies = source.transport.includes('Máy bay');
    let told = 0;
    const words = [...stories, ...Array.from({ length: 6 }, (_, index) => STORIES[(order * 3 + index * 7) % STORIES.length]!)];
    const tour = await db.tours.create({ ...rest, ...guidebook, singleSupplement: single, itinerary, days: rows.length, slug: slugify(source.title), searchText: plain(`${source.title} ${source.place} ${itinerary.map((stop) => stop.place).join(' ')}`), includes: [...(flies ? ['Vé máy bay khứ hồi, 7 kg xách tay'] : source.transport.includes('Tàu đêm') || source.transport.includes('Tàu hỏa') ? ['Vé tàu hỏa khứ hồi, khoang 4 giường'] : []), 'Xe đưa đón theo chương trình', 'Phòng hai người', 'Các bữa ăn ghi trong lịch trình', 'Vé tham quan', 'Hướng dẫn viên suốt tuyến', 'Bảo hiểm du lịch 50 triệu đồng'], excludes: ['Chi tiêu cá nhân', 'Đồ uống ngoài chương trình', 'Tiền tip'] });
    const regional = TEAMS[source.region]!.map((_, index, team) => guides[team[(index + order) % team.length]!]!);

    for (let slot = -9; slot < 7; slot += 1) {
      const startDate = addDays(now, slot * 14 + (order % 7) + (slot >= 0 ? 6 : 0));
      const past = startDate <= now;
      const seats = pick([16, 18, 20, 25]);
      const minGuests = 8;
      const season = startDate.slice(5) >= '02-04' && startDate.slice(5) <= '02-14' && startDate.startsWith('2027') ? 1.25 : 1; // Tết Đinh Mùi
      const price = Math.round((source.price * season) / 10_000) * 10_000;
      const departure = await db.departures.create({ tour: tour._id, startDate, days: rows.length, seats, minGuests, price, status: 'open', pickup: source.from === 'Hà Nội' ? 'Nhà hát Lớn, 1 Tràng Tiền, Hà Nội' : source.from === 'Đà Nẵng' ? 'Cầu Rồng, bờ đông, Đà Nẵng' : 'Nhà văn hóa Thanh Niên, 4 Phạm Ngọc Thạch, TP. Hồ Chí Minh' });
      const target = past ? between(9, seats) : slot === 0 && order % 6 === 2 ? seats : Math.round(seats * Math.max(0, 0.85 - slot * 0.17) * (0.5 + next() * 0.6));
      let taken = 0;
      while (taken < target) {
        const party: Party = pick([{ adult: 2 }, { adult: 2 }, { adult: 1 }, { adult: 2, child: 1 }, { adult: 2, child: 2 }, { adult: 4 }, { adult: 3 }, { adult: 2, infant: 1 }]);
        const seatsNeeded = seatsOf(party);
        if (taken + seatsNeeded > seats) break;
        taken += seatsNeeded;
        // tài khoản khách mẫu có đủ chuyến đã đi, đã cọc và đã trả đủ để xem thử
        const mine = taken === seatsNeeded && ((order % 5 === 0 && slot === -2) || (order === 3 && slot === 1) || (order === 8 && slot === 2));
        const user = mine ? customers[0]! : pick(customers.slice(1));
        const bookedOn = addDays(startDate, -between(past ? 9 : Math.max(9, slot * 14), past ? 60 : Math.max(60, slot * 14 + 30)));
        const booked = bookedOn > now ? now : bookedOn;
        const price0 = quote({ price, singleSupplement: single, startDate, today: booked, party, singleRooms: party.adult === 1 && single ? 1 : 0 });
        const due = price0.balanceDue !== null && price0.balanceDue < addDays(now, 1);
        const full = past || price0.payInFull || due || (mine ? order === 3 : next() < 0.35);
        const at = new Date(`${booked}T${String(between(8, 21)).padStart(2, '0')}:${String(between(0, 59)).padStart(2, '0')}:00+07:00`);
        const when = at > new Date() ? new Date() : at;
        const paid = full ? price0.total : price0.deposit;
        const status = past ? 'completed' : full ? 'paid' : 'deposited';
        const people = [
          ...Array.from({ length: party.adult }, (_, index) => ({ name: index ? `${pick(FAMILY)} ${pick(GIVEN)}` : user.name, birthday: day(between(1965, 2003)), kind: 'adult', idNumber: `0${between(10, 96)}${between(100_000_000, 999_999_999)}`, ...(index === 0 && identity.get(String(user._id))) })),
          ...Array.from({ length: party.child ?? 0 }, () => ({ name: `${pick(FAMILY)} ${pick(GIVEN)}`, birthday: day(Number(startDate.slice(0, 4)) - between(7, 10)), kind: 'child', idNumber: '' })),
          ...Array.from({ length: party.infant ?? 0 }, () => ({ name: `${pick(FAMILY)} ${pick(GIVEN)}`, birthday: day(Number(startDate.slice(0, 4)) - 2), kind: 'infant', idNumber: '' })),
        ];
        serial += 1;
        const [booking] = await db.bookings.create([{
          code: `DD${booked.slice(2).replaceAll('-', '')}${serial}`, user: user._id, tour: tour._id, departure: departure._id, startDate, days: rows.length, party: { child: 0, infant: 0, ...party }, seats: seatsNeeded, singleRooms: party.adult === 1 && single ? 1 : 0, quote: price0, status, paid,
          payments: [{ kind: full ? 'balance' : 'deposit', amount: paid, at: when, ref: `GD${between(1_000_000_000, 9_999_999_999)}` }], passengers: people.map((person) => ({ ...person, checkedIn: past, note: next() < 0.06 ? 'Ăn chay' : '' })),
          contact: { name: user.name, phone: user.phone, email: user.email }, events: [{ status: 'held', at: when, by: user.email }, { status: full ? 'paid' : 'deposited', at: when, by: 'Cổng thanh toán' }, ...(past ? [{ status: 'completed', at: new Date(`${addDays(startDate, rows.length)}T08:00:00+07:00`), by: 'Hệ thống' }] : [])], createdAt: when,
        }]);
        if (past && told < words.length && next() < 0.3) await db.reviews.create({ booking: booking!._id, user: user._id, tour: tour._id, rating: pick([5, 5, 5, 4, 4]), comment: words[told++]!, status: next() < 0.88 ? 'approved' : 'pending', createdAt: new Date(`${addDays(startDate, rows.length)}T12:00:00+07:00`) });
      }
      const status = past ? (addDays(startDate, rows.length) > now ? 'departed' : 'finished') : taken >= minGuests ? 'confirmed' : 'open';
      departure.set({ taken, paidSeats: taken, status });
      await departure.save();
    }
    const [stat] = await db.reviews.aggregate<{ average: number; count: number }>([{ $match: { tour: tour._id, status: 'approved' } }, { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } }]);
    if (stat) await db.tours.updateOne({ _id: tour._id }, { rating: { average: stat.average, count: stat.count } });

    // phân công người cùng vùng, không để hai chuyến chồng ngày
    for (const departure of await db.departures.find({ tour: tour._id, status: { $in: ['confirmed', 'departed', 'finished'] } }).sort({ startDate: 1 })) {
      if (order % 4 === 3 && departure.startDate > addDays(now, 20)) continue; // chừa vài chuyến cho người điều hành phân công
      for (const guide of regional) {
        const busy = await db.departures.exists({ guide: guide._id, startDate: { $gte: addDays(departure.startDate, -5), $lte: addDays(departure.startDate, rows.length + 1) } });
        if (busy) continue;
        departure.guide = guide._id;
        await departure.save();
        break;
      }
    }
  }

  await db.requests.create([
    { name: 'Vũ Hoàng Yến', phone: phone(), email: 'yen.vu@example.com', destination: 'Đà Lạt', startDate: addDays(now, 50), days: 3, guests: 45, budget: 120_000_000, note: 'Đoàn công ty, cần một buổi chơi tập thể và phòng họp nửa ngày.' },
    { name: 'Bùi Thanh Tùng', phone: phone(), email: 'tung.bui@example.com', destination: 'Miền Tây', startDate: addDays(now, 30), days: 2, guests: 18, budget: 40_000_000, note: 'Họp lớp, có bốn bé dưới 6 tuổi.' },
  ]);
  const guest = customers[0]!;
  await db.requests.create({ user: guest._id, name: guest.name, phone: guest.phone, email: guest.email, destination: 'Măng Đen, đốt lửa trại', startDate: addDays(now, 40), days: 3, guests: 22, budget: 70_000_000, note: 'Lớp đại học cũ, muốn có một đêm hát với nhau.', status: 'quoted', price: 68_500_000, reply: 'Giá gồm xe 29 chỗ, 2 đêm nhà gỗ, 7 bữa ăn, một đêm lửa trại có loa và củi, hướng dẫn viên và bảo hiểm.' });
  const at = (hours: number) => new Date(Date.now() - hours * 3_600_000);
  const trip = await db.bookings.findOne({ user: guest._id, status: { $in: ['paid', 'deposited'] } }).populate<{ tour: { title: string } }>('tour', 'title').lean();
  await db.talks.create([
    { user: guest._id, code: '', title: 'Hỏi chung', waiting: false, unread: 1, messages: [{ side: 'guest', name: guest.name, text: 'Nhà tôi có bé 4 tuổi, tour nào đi nhẹ nhàng ạ?', at: at(30) }, { side: 'staff', name: 'Đỗ Hạnh Nguyên', text: 'Chào bạn, Ninh Bình hai ngày hoặc Hạ Long ngủ tàu là hợp nhất, đi ít và có chỗ ngủ trưa. Bé dưới 5 tuổi miễn phí.', at: at(28) }] },
    ...(trip ? [{ user: guest._id, code: trip.code, title: trip.tour.title, waiting: true, unread: 0, messages: [{ side: 'guest' as const, name: guest.name, text: 'Đoàn tôi có một người ăn chay, bữa trưa ngày đầu có món chay không?', at: at(3) }] }] : []),
    { user: customers[4]!._id, code: '', title: 'Hỏi chung', waiting: true, unread: 0, messages: [{ side: 'guest' as const, name: customers[4]!.name, text: 'Công ty tôi cần hóa đơn cho 12 người đi Đà Lạt, làm thế nào ạ?', at: at(6) }] },
  ]);
  const thanks = ['Cảm ơn bạn. Chúng tôi đã chuyển lời khen tới anh chị dẫn đoàn.', 'Cảm ơn góp ý của bạn, từ tháng này đoàn xuất phát sớm hơn 30 phút.', 'Hẹn gặp lại bạn ở chuyến sau.'];
  for (const [index, review] of (await db.reviews.find({ status: 'approved' }).select('_id').lean()).entries()) if (index % 3 !== 2) await db.reviews.updateOne({ _id: review._id }, { answer: thanks[index % thanks.length] });
  const [tours, departures, bookings] = await Promise.all([db.tours.countDocuments(), db.departures.countDocuments(), db.bookings.countDocuments()]);
  console.log(`Đã tạo ${tours} tour, ${departures} chuyến, ${bookings} lượt đặt.`);
  await app.close();
}

void main();
