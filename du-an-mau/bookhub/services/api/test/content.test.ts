/**
 * Kiểm thử tích hợp phần nội dung và cộng đồng: tủ sách, sự kiện, hỏi đáp, đánh giá, tủ cá nhân.
 * docker compose exec api npx tsx --test services/api/test/content.test.ts
 */
import assert from 'node:assert/strict';
import { before, describe, test } from 'node:test';

const BASE = process.env.TEST_API ?? 'http://localhost:4000';
const PASSWORD = 'bookhub-demo';

interface Reply {
  status: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any;
}

async function call(method: string, path: string, { token, data }: { token?: string; data?: unknown } = {}): Promise<Reply> {
  const reply = await fetch(`${BASE}${path}`, { method, headers: { ...(token && { authorization: `Bearer ${token}` }), ...(data !== undefined && { 'content-type': 'application/json' }) }, body: data === undefined ? undefined : JSON.stringify(data) });
  const text = await reply.text();
  return { status: reply.status, body: reply.headers.get('content-type')?.includes('json') ? JSON.parse(text) : text };
}

const login = async (email: string) => (await call('POST', '/api/auth/login', { data: { email, password: PASSWORD } })).body.token as string;

async function register(name = 'Người Thử') {
  const email = `nd.${Date.now().toString(36)}.${Math.random().toString(36).slice(2, 8)}@example.com`;
  const { status, body } = await call('POST', '/api/auth/register', { data: { name, email, password: PASSWORD } });
  assert.equal(status, 201);
  return { email, token: body.token as string };
}

const notices = async (token: string) => (await call('GET', '/api/account/notices', { token })).body.items as { title: string; link: string | null }[];
const find = async (title: string) => (await call('GET', `/api/books?q=${encodeURIComponent(title)}`)).body.items[0];

let admin: string;
let staff: string;

before(async () => {
  [admin, staff] = await Promise.all([login('admin@bookhub.example'), login('nhanvien@bookhub.example')]);
});

describe('trang sách', () => {
  test('mọi cuốn mẫu đều có giới thiệu dài và hồ sơ tác giả', async () => {
    const { body } = await call('GET', '/api/books?size=100');
    const details = await Promise.all(body.items.map((book: { slug: string }) => call('GET', `/api/books/${book.slug}`)));
    const missing = details.filter(({ body: book }) => book.publisher === 'NXB Mẫu' && (!book.about || !book.fit || !book.tags.length || !book.profile?.bio)).map(({ body: book }) => book.title);
    assert.deepEqual(missing, []);
  });
  test('lọc theo độ dày, điểm và nhãn cùng lúc', async () => {
    const { body } = await call('GET', '/api/books?length=ngan&minRating=4&size=50');
    assert.ok(body.items.length > 0);
    for (const book of body.items) assert.ok(book.pages < 200 && book.rating.average >= 4, book.title);
  });
  test('chọn sách giúp: không vượt số tiền, có lý do', async () => {
    const { body } = await call('GET', '/api/books/pick?mood=nhe-nhang&reader=nguoi-moi&length=ngan&budget=80000');
    assert.ok(body.length > 0);
    for (const item of body) assert.ok(item.book.price <= 80_000 && item.reasons.length > 0);
    assert.ok(body[0].score >= body.at(-1).score);
  });
  test('gợi ý trong giỏ không lặp lại sách đang có', async () => {
    const [first, second] = (await call('GET', '/api/books?size=2')).body.items;
    const { body } = await call('GET', `/api/books/together?ids=${first.id},${second.id}`);
    assert.ok(body.every((book: { id: string }) => book.id !== first.id && book.id !== second.id));
  });
});

describe('đánh giá', () => {
  test('mỗi người một phiếu hữu ích, và điểm sách đổi theo khi ẩn đánh giá', async () => {
    const { body: page } = await call('GET', '/api/admin/reviews?status=approved&size=1', { token: staff });
    const [review] = page.items;
    const user = await register();
    const count = async () => (await call('GET', `/api/reviews/book/${review.bookId}?size=100`)).body.items.find((item: { id: string }) => item.id === review.id).helpful as number;
    const start = await count();
    await Promise.all([1, 2, 3].map(() => call('PUT', `/api/reviews/${review.id}/helpful`, { token: user.token })));
    assert.equal(await count(), start + 1);
    await call('DELETE', `/api/reviews/${review.id}/helpful`, { token: user.token });
    assert.equal(await count(), start);

    const rating = async () => (await call('GET', `/api/books/${review.book.slug}`)).body.rating as { average: number | null; count: number };
    const before = await rating();
    await call('PATCH', `/api/admin/reviews/${review.id}`, { token: staff, data: { status: 'rejected' } });
    assert.equal((await rating()).count, before.count - 1);
    await call('PATCH', `/api/admin/reviews/${review.id}`, { token: staff, data: { status: 'approved' } });
    assert.deepEqual(await rating(), before);
  });
  test('nhà sách đáp lại thì hiện công khai', async () => {
    const { body: page } = await call('GET', '/api/admin/reviews?status=approved&size=1', { token: staff });
    const [review] = page.items;
    assert.equal((await call('PUT', `/api/admin/reviews/${review.id}/reply`, { token: staff, data: { reply: 'Cảm ơn bạn đã đọc.' } })).status, 200);
    const { body } = await call('GET', `/api/reviews/book/${review.bookId}?size=100`);
    assert.equal(body.items.find((item: { id: string }) => item.id === review.id).reply, 'Cảm ơn bạn đã đọc.');
    await call('PUT', `/api/admin/reviews/${review.id}/reply`, { token: staff, data: { reply: review.reply ?? '' } });
  });
});

describe('hỏi đáp', () => {
  test('câu chưa đáp không hiện công khai; đáp xong thì người hỏi được báo', async () => {
    const user = await register();
    const book = await find('Số đỏ');
    assert.equal((await call('POST', `/api/questions/book/${book.id}`, { data: { body: 'Sách có bìa cứng không ạ?' } })).status, 401);
    assert.equal((await call('POST', `/api/questions/book/${book.id}`, { token: user.token, data: { body: 'Sách có bìa cứng không ạ?' } })).status, 201);
    const [mine] = (await call('GET', '/api/questions/mine', { token: user.token })).body;
    const shown = async () => (await call('GET', `/api/questions/book/${book.id}`)).body.some((item: { id: string }) => item.id === mine.id);
    assert.equal(await shown(), false);
    assert.equal((await call('PUT', `/api/admin/questions/${mine.id}/answer`, { token: user.token, data: { answer: 'Tự đáp.' } })).status, 403);
    await call('PUT', `/api/admin/questions/${mine.id}/answer`, { token: staff, data: { answer: 'Bản này bìa mềm ạ.' } });
    assert.equal(await shown(), true);
    assert.ok((await notices(user.token)).some((notice) => notice.link === `/sach/${book.slug}#hoi-dap`));
    assert.equal((await call('DELETE', `/api/admin/questions/${mine.id}`, { token: staff })).status, 204);
  });
});

describe('sự kiện', () => {
  const draft = (seats: number, inDays = 3) => ({ title: 'Buổi kiểm thử giữ chỗ', excerpt: 'Sự kiện tạo ra để kiểm thử.', body: 'Nội dung đủ dài cho sự kiện kiểm thử.', kind: 'Trò chuyện', place: 'Phòng thử', startsAt: new Date(Date.now() + inDays * 86_400_000).toISOString(), minutes: 60, seats, art: 'thieu-nhi', published: true });

  test('nhiều người giành cùng lúc cũng không vượt số chỗ', async () => {
    const { body: event } = await call('POST', '/api/admin/events', { token: staff, data: draft(3) });
    const users = await Promise.all(Array.from({ length: 6 }, () => register()));
    const results = await Promise.all(users.map((user) => call('PUT', `/api/events/${event.id}/seat`, { token: user.token, data: { guests: 1 } })));
    assert.equal(results.filter((result) => result.status === 200).length, 3);
    assert.equal(results.filter((result) => result.status === 409).length, 3);
    const winner = users[results.findIndex((result) => result.status === 200)]!;
    assert.equal((await call('GET', `/api/events/${event.slug}`)).body.left, 0);

    assert.equal((await call('PUT', `/api/admin/events/${event.id}`, { token: staff, data: draft(2) })).status, 409);
    assert.equal((await call('DELETE', `/api/events/${event.id}/seat`, { token: winner.token })).status, 204);
    assert.equal((await call('DELETE', `/api/events/${event.id}/seat`, { token: winner.token })).status, 404);
    assert.equal((await call('GET', `/api/events/${event.slug}`)).body.left, 1);

    const kept = users[results.findLastIndex((result) => result.status === 200)]!;
    await call('PUT', `/api/admin/events/${event.id}`, { token: staff, data: { ...draft(3), place: 'Phòng khác' } });
    assert.ok((await notices(kept.token)).some((notice) => notice.title.includes('đổi lịch')));
    await call('DELETE', `/api/admin/events/${event.id}`, { token: staff });
    assert.ok((await notices(kept.token)).some((notice) => notice.title.includes('đã hủy')));
  });
  test('sự kiện đã qua thì không giữ chỗ được', async () => {
    const { body: event } = await call('POST', '/api/admin/events', { token: staff, data: draft(5, -1) });
    const user = await register();
    assert.equal((await call('PUT', `/api/events/${event.id}/seat`, { token: user.token, data: { guests: 1 } })).status, 409);
    await call('DELETE', `/api/admin/events/${event.id}`, { token: staff });
  });
});

describe('tủ sách', () => {
  test('nhân viên tạo, sửa thứ tự và xóa tủ theo chủ đề', async () => {
    const [a, b] = await Promise.all([find('Số đỏ'), find('Tắt đèn')]);
    const data = { title: 'Tủ kiểm thử', intro: 'Tủ tạo ra để kiểm thử.', art: 'ky-nang', featured: false, books: [{ bookId: a.id, note: 'Trước' }, { bookId: b.id }, { bookId: a.id }] };
    const { status, body: row } = await call('POST', '/api/admin/collections', { token: staff, data });
    assert.equal(status, 201);
    const titles = async () => (await call('GET', `/api/collections/${row.slug}`)).body.books.map((book: { title: string }) => book.title);
    assert.deepEqual(await titles(), ['Số đỏ', 'Tắt đèn']);
    await call('PUT', `/api/admin/collections/${row.id}`, { token: staff, data: { ...data, books: [{ bookId: b.id }, { bookId: a.id }] } });
    assert.deepEqual(await titles(), ['Tắt đèn', 'Số đỏ']);
    assert.equal((await call('DELETE', `/api/admin/collections/${row.id}`, { token: staff })).status, 204);
    assert.equal((await call('GET', `/api/collections/${row.slug}`)).status, 404);
  });

  test('ghi tiến độ thì cộng vào lịch đọc, đọc hết thì tự chuyển sang đã đọc', async () => {
    const { token } = await register();
    const book = await find('Số đỏ');
    const put = (data: object) => call('PUT', `/api/account/shelf/${book.id}`, { token, data });
    const read = async () => (await call('GET', '/api/account/shelf', { token })).body;
    await put({ status: 'want' });
    assert.equal((await read()).items[0].status, 'want');
    await put({ page: 50 });
    await put({ page: 80 });
    let shelf = await read();
    assert.deepEqual([shelf.items[0].status, shelf.items[0].page, shelf.pagesThisYear, shelf.streak], ['reading', 80, 80, 1]);
    assert.equal((await put({ page: 9_999 })).status, 400);
    await put({ page: book.pages });
    shelf = await read();
    assert.deepEqual([shelf.items[0].status, shelf.doneThisYear, shelf.pagesThisYear], ['done', 1, book.pages]);
    await call('PUT', '/api/account/shelf/goal', { token, data: { goal: 12 } });
    assert.equal((await read()).goal, 12);
    await call('DELETE', `/api/account/shelf/${book.id}`, { token });
    assert.equal((await read()).items.length, 0);
  });
});

describe('theo dõi', () => {
  test('sách yêu thích giảm giá thì báo, tăng giá thì không', async () => {
    const { token } = await register();
    const { body: page } = await call('GET', '/api/admin/books?q=dam%20bi%20ghet', { token: staff });
    const [book] = page.items;
    await call('PUT', `/api/account/wishlist/${book.id}`, { token });
    await call('PATCH', `/api/admin/books/${book.id}`, { token: staff, data: { price: book.price + 10_000 } });
    assert.equal((await notices(token)).filter((notice) => notice.title.includes('giảm giá')).length, 0);
    await call('PATCH', `/api/admin/books/${book.id}`, { token: staff, data: { price: book.price - 10_000 } });
    assert.equal((await notices(token)).filter((notice) => notice.title.includes('giảm giá')).length, 1);
    await call('PATCH', `/api/admin/books/${book.id}`, { token: staff, data: { price: book.price } });
  });

  test('chia sẻ danh sách yêu thích: tắt đi thì liên kết cũ hết dùng, không lộ email', async () => {
    const user = await register('Lê Thử Nghiệm');
    const book = await find('Số đỏ');
    await call('PUT', `/api/account/wishlist/${book.id}`, { token: user.token });
    const { body } = await call('PUT', '/api/account/wishlist-share', { token: user.token, data: { on: true } });
    const shared = await call('GET', `/api/site/wishlist/${body.code}`);
    assert.equal(shared.body.books[0].id, book.id);
    assert.equal(JSON.stringify(shared.body).includes(user.email), false);
    await call('PUT', '/api/account/wishlist-share', { token: user.token, data: { on: false } });
    assert.equal((await call('GET', `/api/site/wishlist/${body.code}`)).status, 404);
  });

  test('theo dõi tác giả', async () => {
    const { token } = await register();
    const name = encodeURIComponent('Nam Cao');
    const followers = async () => (await call('GET', `/api/books/authors/${name}`)).body.followers as number;
    const start = await followers();
    await call('PUT', `/api/account/authors/${name}`, { token });
    assert.equal(await followers(), start + 1);
    await call('DELETE', `/api/account/authors/${name}`, { token });
    assert.equal(await followers(), start);
    assert.equal((await call('PUT', '/api/account/authors/Khong-Co', { token })).status, 404);
  });
});

describe('quản trị nội dung', () => {
  test('gửi thông báo hàng loạt chỉ dành cho quản trị viên', async () => {
    const user = await register();
    const data = { title: 'Thông báo kiểm thử', body: 'Nội dung kiểm thử.', link: '/su-kien', to: 'all' };
    assert.equal((await call('POST', '/api/admin/site/broadcast', { token: staff, data })).status, 403);
    assert.equal((await call('POST', '/api/admin/site/broadcast', { token: admin, data: { ...data, link: 'https://la.example' } })).status, 400);
    const { body } = await call('POST', '/api/admin/site/broadcast', { token: admin, data });
    assert.ok(body.count > 0);
    assert.ok((await notices(user.token)).some((notice) => notice.title === data.title));
  });
  test('tìm nhanh không trả khách cho nhân viên không có quyền', async () => {
    assert.deepEqual((await call('GET', '/api/admin/dashboard/find?q=kh%C3%A1ch%20m%E1%BA%ABu', { token: staff })).body.people, []);
    assert.equal((await call('GET', '/api/admin/dashboard/find?q=kh%C3%A1ch%20m%E1%BA%ABu', { token: admin })).body.people.length, 1);
  });
  test('trang chủ và bài viết kèm dữ liệu mới', async () => {
    const { body: home } = await call('GET', '/api/site/home');
    assert.ok(home.collections.length >= 3 && home.events.length >= 3 && home.reviews.length >= 3 && home.author.books.length >= 2);
    const { body: posts } = await call('GET', '/api/site/posts');
    const slim = posts.items.find((post: { title: string }) => post.title.startsWith('Năm cuốn'));
    assert.equal((await call('GET', `/api/site/posts/${slim.slug}`)).body.books.length, 5);
  });
});
