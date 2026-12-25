// Chạy trên ứng dụng thật với cơ sở dữ liệu riêng. Có MONGO_TEST_URL thì dùng, không thì tự mở MongoDB tạm.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { addDays, plain, today } from '@didau/rules';

const PASSWORD = 'mat-khau-thu-nghiem';
let app;
let db;
let memory;
let serial = 0;

const call = async (method, path, { token, body } = {}) => {
  const reply = await app.inject({ method, url: `/api${path}`, headers: { ...(token && { authorization: `Bearer ${token}` }), 'x-forwarded-for': `10.0.${serial % 250}.${(serial += 1) % 250}` }, ...(body && { payload: body }) });
  return { status: reply.statusCode, data: reply.headers['content-type']?.includes('json') ? reply.json() : reply.rawPayload };
};
const customer = async (name = 'Khách Thử') => {
  serial += 1;
  const { data } = await call('POST', '/auth/register', { body: { email: `khach${serial}@thu.example`, password: PASSWORD, name, phone: '0912345678' } });
  return data;
};
const staff = async (role) => {
  const { user, token } = await customer(`Nhân viên ${role}`);
  await db.users.updateOne({ _id: user.id }, { role });
  return { token, id: user.id };
};
const adults = (count) => Array.from({ length: count }, (_, index) => ({ name: `Khách Số ${'ABCDEFGHIJ'[index]}`, birthday: '1990-05-05', idNumber: `07919000${1000 + index}` }));
let tour;
let nextDay = 40;
const departure = (extra = {}) => db.departures.create({ tour: tour._id, startDate: addDays(today(), (nextDay += 1)), days: 2, seats: 10, minGuests: 4, price: 2_000_000, pickup: 'Nhà hát Lớn', status: 'open', ...extra });
const book = async (session, trip, count, pay = 'deposit') => {
  const { data: held } = await call('POST', `/departures/${trip._id}/hold`, { token: session.token, body: { party: { adult: count, child: 0, infant: 0 }, singleRooms: 0 } });
  const contact = { name: 'Khách Thử', phone: '0912345678', email: 'khach@thu.example' };
  const { data: saved } = await call('PUT', `/bookings/${held.code}/passengers`, { token: session.token, body: { passengers: adults(count), contact, note: '' } });
  const option = saved.options.find((item) => item.kind === pay);
  const paid = await call('POST', `/bookings/${held.code}/pay`, { body: { kind: pay, token: option.token } });
  assert.equal(paid.status, 200, JSON.stringify(paid.data));
  return { code: held.code, option, total: saved.quote.total };
};

before(async () => {
  let url = process.env.MONGO_TEST_URL;
  if (!url) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memory = await MongoMemoryServer.create();
    url = memory.getUri('didau-test');
  }
  assert.match(url, /test/, 'Tên cơ sở dữ liệu phải có chữ "test" vì bộ test xóa sạch dữ liệu');
  Object.assign(process.env, { MONGO_URL: url, APP_SECRET: 'khoa-chi-dung-khi-chay-thu-0123456789', SMTP_URL: 'smtp://127.0.0.1:1', LOG_LEVEL: 'silent' });
  const { createApp } = await import('../dist/app.js');
  const { Db } = await import('../dist/db/db.module.js');
  app = await createApp();
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  db = app.get(Db);
  await db.users.db.dropDatabase();
  await Promise.all([db.users, db.departures, db.bookings, db.waitings, db.vouchers].map((model) => model.syncIndexes()));
  tour = await db.tours.create({ slug: 'tour-thu', title: 'Tour thử', region: 'north', place: 'Sa Pa', from: 'Hà Nội', km: 300, days: 2, transport: 'Xe', level: 1, summary: 'Tour dùng để thử', itinerary: [{ title: 'Ngày một', place: 'Sa Pa', at: [103.8, 22.3], text: '', meals: '', stay: '' }], price: 2_000_000, singleSupplement: 500_000, active: true, searchText: 'tour thu sa pa' });
});

after(async () => {
  await db?.users.db.dropDatabase();
  await app?.close();
  await memory?.stop();
});

test('25 người cùng giành 10 chỗ: đúng 10 người giữ được, không bán quá', async () => {
  const trip = await departure();
  const people = await Promise.all(Array.from({ length: 25 }, () => customer()));
  const results = await Promise.all(people.map(({ token }) => call('POST', `/departures/${trip._id}/hold`, { token, body: { party: { adult: 1, child: 0, infant: 0 }, singleRooms: 0 } })));
  assert.equal(results.filter((result) => result.status === 201).length, 10);
  assert.ok(results.filter((result) => result.status !== 201).every((result) => result.status === 409));
  assert.equal((await db.departures.findById(trip._id)).taken, 10);
});

test('bấm giữ chỗ nhiều lần cùng lúc chỉ được một lượt; mã ưu đãi không mất lượt oan', async () => {
  const me = await customer();
  const trip = await departure();
  await db.vouchers.create({ code: 'THUMA', type: 'fixed', value: 100_000, minimum: 0, limit: 5 });
  const results = await Promise.all(Array.from({ length: 5 }, () => call('POST', `/departures/${trip._id}/hold`, { token: me.token, body: { party: { adult: 1, child: 0, infant: 0 }, singleRooms: 0, voucher: 'THUMA' } })));
  assert.equal(results.filter((result) => result.status === 201).length, 1, JSON.stringify(results.map((result) => result.data)));
  assert.equal((await db.departures.findById(trip._id)).taken, 1);
  assert.equal((await db.vouchers.findOne({ code: 'THUMA' })).used, 1);
});

test('đặt cọc, trả nốt, vé PDF; chữ ký thanh toán không dùng lại được', async () => {
  const me = await customer();
  const trip = await departure();
  const { code, option, total } = await book(me, trip, 2);
  const replay = await call('POST', `/bookings/${code}/pay`, { body: { kind: 'deposit', token: option.token } });
  assert.equal(replay.status, 403);
  const { data: half } = await call('GET', `/bookings/${code}`, { token: me.token });
  assert.equal(half.status, 'deposited');
  assert.equal(half.paid, 1_200_000);
  assert.equal((await call('GET', `/bookings/${code}/ticket.pdf`, { token: me.token })).status, 409);
  const rest = half.options[0];
  assert.equal(rest.amount, total - half.paid);
  assert.equal((await call('POST', `/bookings/${code}/pay`, { body: { kind: 'balance', token: rest.token } })).data.status, 'paid');
  const ticket = await call('GET', `/bookings/${code}/ticket.pdf`, { token: me.token });
  assert.equal(ticket.data.subarray(0, 5).toString(), '%PDF-');
});

test('đủ khách tối thiểu thì chuyến chắc chắn đi và cả đoàn được báo', async () => {
  const [first, second] = [await customer(), await customer()];
  const trip = await departure();
  await book(first, trip, 2);
  assert.equal((await db.departures.findById(trip._id)).status, 'open');
  await book(second, trip, 2);
  assert.equal((await db.departures.findById(trip._id)).status, 'confirmed');
  const { data } = await call('GET', '/notices', { token: first.token });
  assert.ok(data.items.some((notice) => notice.title.includes('chắc chắn khởi hành')));
});

test('đổi ngày: chuyển chỗ sang chuyến mới, tính lại tiền, chỉ được một lần', async () => {
  const me = await customer();
  const [from, to] = [await departure(), await departure({ price: 1_500_000 })];
  const { code } = await book(me, from, 2, 'balance');
  const moved = await call('POST', `/bookings/${code}/move`, { token: me.token, body: { departure: String(to._id) } });
  assert.equal(moved.status, 200, JSON.stringify(moved.data));
  const booking = await db.bookings.findOne({ code });
  assert.equal(booking.status, 'paid');
  assert.equal(booking.paid, booking.quote.total);
  assert.equal(booking.payments.at(-1).kind, 'refund');
  assert.equal((await db.departures.findById(from._id)).taken, 0);
  assert.equal((await db.departures.findById(to._id)).paidSeats, 2);
  assert.equal((await call('POST', `/bookings/${code}/move`, { token: me.token, body: { departure: String(from._id) } })).status, 409);
});

test('khách hủy thì trả chỗ và báo người đầu hàng chờ', async () => {
  const [me, waiting] = [await customer(), await customer()];
  const trip = await departure({ seats: 2, minGuests: 1 });
  const { code } = await book(me, trip, 2);
  assert.equal((await call('POST', `/departures/${trip._id}/hold`, { token: waiting.token, body: { party: { adult: 1, child: 0, infant: 0 } } })).status, 409);
  assert.equal((await call('POST', `/departures/${trip._id}/wait`, { token: waiting.token, body: { party: { adult: 1, child: 0, infant: 0 } } })).status, 200);
  const { data } = await call('POST', `/bookings/${code}/cancel`, { token: me.token, body: { reason: 'Đổi kế hoạch' } });
  assert.equal(data.status, 'cancelled');
  assert.equal((await db.departures.findById(trip._id)).taken, 0);
  assert.ok((await call('GET', '/notices', { token: waiting.token })).data.items[0].title.startsWith('Có chỗ trống'));
});

test('hết giờ giữ chỗ thì chỗ được trả lại; chuyến thiếu khách bị hủy và hoàn đủ', async () => {
  const { Jobs } = await import('../dist/modules/jobs.js');
  const me = await customer();
  const trip = await departure();
  const { data: held } = await call('POST', `/departures/${trip._id}/hold`, { token: me.token, body: { party: { adult: 3, child: 0, infant: 0 } } });
  await db.bookings.updateOne({ code: held.code }, { holdUntil: new Date(Date.now() - 1_000) });
  await app.get(Jobs).run();
  assert.equal((await db.bookings.findOne({ code: held.code })).status, 'expired');
  assert.equal((await db.departures.findById(trip._id)).taken, 0);

  const small = await departure();
  const { code, total } = await book(me, small, 2, 'balance');
  const soon = addDays(today(), 2);
  await db.departures.updateOne({ _id: small._id }, { startDate: soon });
  await db.bookings.updateOne({ code }, { startDate: soon });
  await app.get(Jobs).run();
  const booking = await db.bookings.findOne({ code });
  assert.equal(booking.status, 'cancelled');
  assert.equal(booking.cancel.refund, total);
});

test('quyền: khách không vào điều hành, không xem được lượt đặt và đoàn của người khác', async () => {
  const [me, other, guide, operator] = [await customer(), await customer(), await staff('guide'), await staff('operator')];
  const trip = await departure({ minGuests: 1 });
  const { code } = await book(me, trip, 1);
  assert.equal((await call('GET', '/ops/dashboard', { token: me.token })).status, 403);
  assert.equal((await call('GET', `/bookings/${code}`, { token: other.token })).status, 404);
  assert.equal((await call('GET', `/trips/${trip._id}`, { token: guide.token })).status, 403);
  assert.equal((await call('PATCH', `/ops/departures/${trip._id}/guide`, { token: operator.token, body: { guide: guide.id } })).status, 200);
  assert.equal((await call('GET', `/trips/${trip._id}`, { token: guide.token })).data.bookings.length, 1);
  assert.equal((await call('GET', '/ops/users', { token: operator.token })).status, 403);
  assert.equal((await call('GET', '/bookings')).status, 401);
});

test('không giao hai chuyến chồng ngày cho một hướng dẫn viên', async () => {
  const [guide, operator] = [await staff('guide'), await staff('operator')];
  const [one, two] = [await departure(), await departure()];
  const assign = (trip) => call('PATCH', `/ops/departures/${trip._id}/guide`, { token: operator.token, body: { guide: guide.id } });
  assert.equal((await assign(one)).status, 200);
  assert.equal((await assign(two)).status, 409);
});

test('dữ liệu sai bị từ chối: tuổi không khớp nhóm, trường lạ, sai mật khẩu', async () => {
  const me = await customer();
  const trip = await departure();
  const { data: held } = await call('POST', `/departures/${trip._id}/hold`, { token: me.token, body: { party: { adult: 1, child: 1, infant: 0 } } });
  const contact = { name: 'Khách Thử', phone: '0912345678', email: 'khach@thu.example' };
  const wrong = await call('PUT', `/bookings/${held.code}/passengers`, { token: me.token, body: { passengers: adults(2), contact } });
  assert.equal(wrong.status, 400);
  assert.equal((await call('POST', '/auth/register', { body: { email: 'la@thu.example', password: PASSWORD, name: 'Người Lạ', phone: '0912345678', role: 'admin' } })).status, 400);
  assert.equal((await call('POST', '/auth/login', { body: { email: me.user.email, password: 'sai-mat-khau' } })).status, 401);
});

test('đổi mật khẩu làm phiên cũ hết hiệu lực', async () => {
  const me = await customer();
  await db.users.updateOne({ _id: me.user.id }, { passwordAt: new Date(Date.now() + 5_000) });
  assert.equal((await call('GET', '/auth/me', { token: me.token })).status, 401);
});

test('nhắn tin: khách hỏi, nhân viên trả lời, người ngoài không đọc được', async () => {
  const [me, other, desk] = [await customer(), await customer(), await staff('operator')];
  const trip = await departure();
  const { code } = await book(me, trip, 2);
  const { data: opened } = await call('POST', '/talks', { token: me.token, body: { booking: code, text: 'Có món chay không ạ?' } });
  assert.equal((await call('GET', `/talks/${opened.id}`, { token: other.token })).status, 404);
  assert.equal((await call('POST', '/talks', { token: other.token, body: { booking: code, text: 'Chen vào' } })).status, 404);
  assert.equal((await call('GET', '/ops/talks', { token: me.token })).status, 403);
  const { data: inbox } = await call('GET', '/ops/talks?waiting=1', { token: desk.token });
  assert.ok(inbox.some((row) => row.id === opened.id && row.code === code));
  assert.equal((await call('POST', `/ops/talks/${opened.id}`, { token: desk.token, body: { text: 'Có, chúng tôi đã ghi chú.' } })).status, 200);
  const { data: list } = await call('GET', '/talks', { token: me.token });
  assert.equal(list[0].unread, 1);
  const { data: talk } = await call('GET', `/talks/${opened.id}`, { token: me.token });
  assert.deepEqual(talk.messages.map((line) => line.side), ['guest', 'staff']);
  assert.equal((await call('GET', '/talks', { token: me.token })).data[0].unread, 0);
});

test('người dẫn đoàn nhắn cả đoàn, người dẫn chuyến khác thì không', async () => {
  const [a, b, guide, stranger] = [await customer(), await customer(), await staff('guide'), await staff('guide')];
  const trip = await departure({ guide: guide.id });
  await book(a, trip, 1);
  await book(b, trip, 2);
  assert.equal((await call('POST', `/trips/${trip._id}/tell`, { token: stranger.token, body: { text: 'Nhầm đoàn' } })).status, 403);
  const { data } = await call('POST', `/trips/${trip._id}/tell`, { token: guide.token, body: { text: 'Sáng mai đón lúc 6 giờ.' } });
  assert.equal(data.sent, 2);
  assert.equal((await call('GET', '/talks', { token: b.token })).data[0].last, 'Sáng mai đón lúc 6 giờ.');
});

test('đoàn riêng: chỉ chủ yêu cầu thấy và trả lời được báo giá', async () => {
  const [me, other, desk] = [await customer(), await customer(), await staff('operator')];
  const body = { name: 'Khách Thử', phone: '0912345678', email: 'khach@thu.example', destination: 'Đà Lạt', startDate: addDays(today(), 30), days: 3, guests: 20, budget: 0 };
  await call('POST', '/requests', { token: me.token, body });
  assert.equal((await call('POST', '/requests', { body })).status, 201);
  const { data: mine } = await call('GET', '/requests/mine', { token: me.token });
  assert.equal(mine.length, 1);
  assert.equal((await call('POST', `/requests/${mine[0]._id}/answer`, { token: me.token, body: { accept: true } })).status, 409);
  await call('POST', `/ops/requests/${mine[0]._id}/quote`, { token: desk.token, body: { price: 50_000_000, reply: 'Giá gồm xe, phòng và ăn.' } });
  assert.equal((await call('POST', `/requests/${mine[0]._id}/answer`, { token: other.token, body: { accept: true } })).status, 409);
  assert.equal((await call('POST', `/requests/${mine[0]._id}/answer`, { token: me.token, body: { accept: true } })).data.status, 'accepted');
});

test('mở chuyến lặp hằng tuần bỏ qua ngày đã có, nhân bản tour thì bản sao ẩn', async () => {
  const desk = await staff('operator');
  const startDate = addDays(today(), 200);
  await departure({ startDate: addDays(startDate, 7) });
  const body = { startDate, seats: 10, minGuests: 4, price: 2_000_000, pickup: 'Nhà hát Lớn', repeat: 3 };
  const { data } = await call('POST', `/ops/tours/${tour._id}/departures`, { token: desk.token, body });
  assert.deepEqual([data.opened, data.skipped], [2, 1]);
  assert.equal((await call('POST', `/ops/tours/${tour._id}/departures`, { token: desk.token, body })).status, 409);
  const { data: copy } = await call('POST', `/ops/tours/${tour._id}/copy`, { token: desk.token });
  assert.equal(copy.active, false);
  assert.equal((await call('GET', `/tours/${copy.slug}`)).status, 404);
});

test('báo cáo, hồ sơ khách và người đi cùng không lộ số căn cước', async () => {
  const [me, boss] = [await customer(), await staff('admin')];
  const trip = await departure();
  const { total } = await book(me, trip, 2, 'balance');
  const { data: report } = await call('GET', `/ops/report?from=${trip.startDate}&to=${trip.startDate}`, { token: boss.token });
  assert.equal(report.rows.reduce((sum, row) => sum + row.revenue, 0), total);
  const { data: profile } = await call('GET', `/ops/users/${me.user.id}`, { token: boss.token });
  assert.deepEqual([profile.spent, profile.owed, profile.passwordHash], [total, 0, undefined]);
  const { data: people } = await call('GET', '/companions', { token: me.token });
  assert.equal(people.length, 2);
  assert.ok(!JSON.stringify(people).includes('07919000'));
});

test('tìm nhanh không cần dấu, lưu tour bằng đường dẫn', async () => {
  const me = await customer();
  const word = tour.title.split(' ')[0];
  const { data } = await call('GET', `/search?q=${encodeURIComponent(plain(word))}`);
  assert.ok(data.tours.some((row) => row.slug === tour.slug), JSON.stringify(data));
  assert.equal((await call('PUT', `/wishlist/${tour.slug}`, { token: me.token })).status, 200);
  assert.equal((await call('GET', '/wishlist', { token: me.token })).data.length, 1);
  await call('DELETE', `/wishlist/${tour.slug}`, { token: me.token });
  assert.equal((await call('GET', '/wishlist', { token: me.token })).data.length, 0);
});

test('lọc theo sở thích, người dẫn đoàn không lộ liên lạc, chuyến sắp kín xếp đúng', async () => {
  const { data: easy } = await call('GET', '/tours?size=60&theme=nhe');
  assert.ok(easy.items.every((row) => row.level === 1), JSON.stringify(easy.items.map((row) => row.level)));
  assert.equal((await call('GET', '/tours?theme=khong-co')).status, 400);
  const { data: guides } = await call('GET', '/guides');
  assert.ok(Array.isArray(guides));
  assert.ok(!/@|"phone"|"email"|passwordHash/.test(JSON.stringify(guides)));
  if (guides.length) assert.equal((await call('GET', `/guides/${guides[0].slug}`)).data.name, guides[0].name);
  assert.equal((await call('GET', '/guides/khong-co-ai')).status, 404);
  const { data: last } = await call('GET', '/last-seats');
  assert.deepEqual(last.map((row) => row.left), last.map((row) => row.left).sort((a, b) => a - b));
  assert.ok((await call('GET', '/places')).data.some((row) => row.slug === tour.slug));
  assert.ok((await call('GET', '/about')).data.tours > 0);
});
