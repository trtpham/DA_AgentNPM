/**
 * Kiểm thử tích hợp: gọi API đang chạy với dữ liệu mẫu.
 * docker compose exec api npx tsx --test services/api/test/flows.test.ts
 */
import assert from 'node:assert/strict';
import { before, describe, test } from 'node:test';

const BASE = process.env.TEST_API ?? 'http://localhost:4000';
const PASSWORD = 'bookhub-demo';
const unique = Date.now().toString(36);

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

const login = async (email: string, password = PASSWORD) => (await call('POST', '/api/auth/login', { data: { email, password } })).body.token as string;

async function register(name = 'Người Thử') {
  const email = `thu.${unique}.${Math.random().toString(36).slice(2, 8)}@example.com`;
  const { status, body } = await call('POST', '/api/auth/register', { data: { name, email, password: PASSWORD } });
  assert.equal(status, 201);
  return { email, token: body.token as string };
}

const HOME = { recipient: 'Người Thử', phone: '0912 345 678', province: 'HN', ward: 'Phường Cửa Nam', street: '12 Hai Bà Trưng', isDefault: true };

let admin: string;
let staff: string;
let customer: { email: string; token: string };
let addressId: string;

const stockOf = async (slug: string) => (await call('GET', `/api/books/${slug}`)).body.stock as number;
const someBook = async (minimumStock = 10) => (await call('GET', '/api/books?size=100&inStock=true&sort=price-asc')).body.items.find((book: { stock: number; original: number | null }) => book.stock >= minimumStock && !book.original);

before(async () => {
  [admin, staff, customer] = await Promise.all([login('admin@bookhub.example'), login('nhanvien@bookhub.example'), register()]);
  addressId = (await call('POST', '/api/account/addresses', { token: customer.token, data: HOME })).body.id;
});

describe('tìm sách', () => {
  test('gõ không dấu vẫn ra sách', async () => {
    const { body } = await call('GET', '/api/books/suggest?q=nha%20gia%20kim');
    assert.equal(body[0].title, 'Nhà giả kim');
  });
  test('lọc theo giá và thể loại', async () => {
    const { body } = await call('GET', '/api/books?category=tin-hoc&minPrice=290000&size=50');
    assert.ok(body.items.length > 0);
    for (const book of body.items) assert.equal(book.category.slug, 'tin-hoc');
  });
  test('dữ liệu công khai không lộ giá vốn', async () => {
    const { body } = await call('GET', '/api/books?size=1');
    assert.equal('cost' in body.items[0], false);
  });
});

describe('phân quyền', () => {
  test('khách không vào được trang quản trị', async () => assert.equal((await call('GET', '/api/admin/dashboard', { token: customer.token })).status, 403));
  test('nhân viên không quản lý được tài khoản', async () => assert.equal((await call('GET', '/api/admin/people', { token: staff })).status, 403));
  test('chưa đăng nhập thì bị từ chối', async () => assert.equal((await call('GET', '/api/orders')).status, 401));
  test('đường dẫn nội bộ cần mã của worker', async () => assert.equal((await call('GET', '/internal/low-stock')).status, 403));
});

describe('mua hàng', () => {
  test('đơn tiền mặt đi hết vòng đời, cộng điểm và cho đánh giá', async () => {
    const book = await someBook();
    const stock = await stockOf(book.slug);
    const order = await call('POST', '/api/orders', { token: customer.token, data: { lines: [{ bookId: book.id, quantity: 2 }], addressId, payment: 'cod' } });
    assert.equal(order.status, 201);
    assert.equal(await stockOf(book.slug), stock - 2);

    const early = await call('PUT', `/api/reviews/book/${book.id}`, { token: customer.token, data: { rating: 5, comment: 'Chưa nhận sách mà đã khen.' } });
    assert.equal(early.status, 403);

    for (const status of ['packing', 'shipped', 'delivered']) assert.equal((await call('PATCH', `/api/admin/orders/${order.body.id}/status`, { token: staff, data: { status } })).status, 200, status);
    const back = await call('PATCH', `/api/admin/orders/${order.body.id}/status`, { token: staff, data: { status: 'pending' } });
    assert.equal(back.status, 409);

    const { body: loyalty } = await call('GET', '/api/account/loyalty', { token: customer.token });
    assert.ok(loyalty.points > 0);
    const { body: notices } = await call('GET', '/api/account/notices', { token: customer.token });
    assert.ok(notices.unread >= 3);

    assert.equal((await call('PUT', `/api/reviews/book/${book.id}`, { token: customer.token, data: { rating: 4, comment: 'Đã nhận, sách đẹp.' } })).status, 201);
    const { body: detail } = await call('GET', `/api/orders/${order.body.code}`, { token: customer.token });
    assert.equal('cost' in detail.lines[0], false);
    assert.equal(detail.canReturn, true);
  });

  test('thẻ bị từ chối thì hủy đơn và hoàn kho', async () => {
    const book = await someBook();
    const stock = await stockOf(book.slug);
    const { body: order } = await call('POST', '/api/orders', { token: customer.token, data: { lines: [{ bookId: book.id, quantity: 1 }], addressId, payment: 'card' } });
    assert.equal((await call('POST', `/api/orders/${order.id}/payment`, { data: { token: 'f'.repeat(64), success: true } })).status, 403);
    const { body } = await call('POST', `/api/orders/${order.id}/payment`, { data: { token: order.paymentToken, success: false } });
    assert.equal(body.status, 'cancelled');
    assert.equal(await stockOf(book.slug), stock);
  });

  test('hai người cùng mua cuốn cuối, chỉ một đơn thành công', async () => {
    const book = await someBook();
    const stock = await stockOf(book.slug);
    const other = await register();
    const otherAddress = (await call('POST', '/api/account/addresses', { token: other.token, data: HOME })).body.id;
    await call('POST', `/api/admin/inventory/${book.id}/adjust`, { token: staff, data: { quantity: 1 - stock, reason: 'Kiểm thử cuốn cuối' } });
    const buy = (token: string, id: string) => call('POST', '/api/orders', { token, data: { lines: [{ bookId: book.id, quantity: 1 }], addressId: id, payment: 'cod' } });
    const results = await Promise.all([buy(customer.token, addressId), buy(other.token, otherAddress)]);
    assert.deepEqual(results.map((result) => result.status).sort(), [201, 409]);
    assert.equal(await stockOf(book.slug), 0);
    await call('POST', `/api/admin/inventory/${book.id}/adjust`, { token: staff, data: { quantity: stock - 1, reason: 'Trả lại tồn kho sau kiểm thử' } });
  });

  test('không xem được đơn của người khác', async () => {
    const book = await someBook();
    const { body: order } = await call('POST', '/api/orders', { token: customer.token, data: { lines: [{ bookId: book.id, quantity: 1 }], addressId, payment: 'cod' } });
    const other = await register();
    assert.equal((await call('GET', `/api/orders/${order.code}`, { token: other.token })).status, 404);
    assert.equal((await call('POST', `/api/orders/${order.code}/cancel`, { token: other.token })).status, 404);
    assert.equal((await call('POST', '/api/orders/track', { data: { code: order.code, phone: '0912345678' } })).status, 200);
    assert.equal((await call('POST', '/api/orders/track', { data: { code: order.code, phone: '0999999999' } })).status, 404);
    assert.equal((await call('POST', `/api/orders/${order.code}/cancel`, { token: customer.token })).status, 204);
  });

  test('mã giảm giá kiểm điều kiện ở máy chủ', async () => {
    assert.equal((await call('GET', '/api/coupons/check?code=GIANGSINH&subtotal=1000')).status, 400);
    assert.equal((await call('GET', '/api/coupons/check?code=GIANGSINH&subtotal=1000000')).body.discount, 80_000);
    assert.equal((await call('GET', '/api/coupons/check?code=HE2026&subtotal=1000000')).status, 400);
  });
});

describe('trả hàng', () => {
  test('duyệt trả thì hoàn tiền và nhập lại kho', async () => {
    const book = await someBook();
    const { body: order } = await call('POST', '/api/orders', { token: customer.token, data: { lines: [{ bookId: book.id, quantity: 2 }], addressId, payment: 'cod' } });
    for (const status of ['packing', 'shipped', 'delivered']) await call('PATCH', `/api/admin/orders/${order.id}/status`, { token: staff, data: { status } });
    const stock = await stockOf(book.slug);
    const request = await call('POST', `/api/orders/${order.code}/return`, { token: customer.token, data: { reason: 'changed', items: [{ bookId: book.id, quantity: 1 }] } });
    assert.equal(request.status, 201);
    assert.equal(request.body.amount, book.price);
    assert.equal((await call('PATCH', `/api/admin/returns/${request.body.id}`, { token: staff, data: { approve: true } })).status, 200);
    assert.equal((await call('PATCH', `/api/admin/returns/${request.body.id}`, { token: staff, data: { approve: true } })).status, 409);
    assert.equal(await stockOf(book.slug), stock + 1);
  });
});

describe('tài khoản', () => {
  test('đổi mật khẩu thì phiên cũ hết hiệu lực', async () => {
    const user = await register();
    await new Promise((resolve) => setTimeout(resolve, 2_100));
    const { body } = await call('POST', '/api/auth/password', { token: user.token, data: { current: PASSWORD, next: 'mat-khau-moi-1' } });
    assert.equal((await call('GET', '/api/auth/me', { token: user.token })).status, 401);
    assert.equal((await call('GET', '/api/auth/me', { token: body.token })).status, 200);
  });
  test('quên mật khẩu không cho biết email có tồn tại', async () => {
    const [known, unknown] = await Promise.all([call('POST', '/api/auth/forgot', { data: { email: customer.email } }), call('POST', '/api/auth/forgot', { data: { email: 'khong-co@example.com' } })]);
    assert.deepEqual(known, unknown);
  });
  test('đóng tài khoản xóa dữ liệu cá nhân', async () => {
    const user = await register();
    assert.equal((await call('POST', '/api/account/close', { token: user.token, data: { password: PASSWORD } })).status, 204);
    assert.equal((await call('POST', '/api/auth/login', { data: { email: user.email, password: PASSWORD } })).status, 401);
  });
});

describe('kho và bán hàng', () => {
  test('phiếu nhập cộng kho đúng một lần và tính lại giá vốn', async () => {
    const { body: page } = await call('GET', '/api/admin/books?size=1&sort=title', { token: staff });
    const [book] = page.items;
    const [supplier] = (await call('GET', '/api/admin/suppliers', { token: staff })).body;
    const { body: purchase } = await call('POST', '/api/admin/purchases', { token: staff, data: { supplierId: supplier.id, lines: [{ bookId: book.id, quantity: 10, cost: book.cost }] } });
    const received = await Promise.all([1, 2].map(() => call('POST', `/api/admin/purchases/${purchase.id}/receive`, { token: staff })));
    assert.deepEqual(received.map((result) => result.status).sort(), [200, 409]);
    const after = (await call('GET', '/api/admin/books?size=1&sort=title', { token: staff })).body.items[0];
    assert.equal(after.stock, book.stock + 10);
    assert.equal(after.cost, book.cost);
  });
  test('bán tại quầy ra đơn đã giao', async () => {
    const book = await someBook();
    const { status, body } = await call('POST', '/api/admin/orders/counter', { token: staff, data: { lines: [{ isbn: book.isbn, quantity: 5 }] } });
    assert.equal(status, 201);
    assert.equal(body.total, Math.round(book.price * 5 * 0.95));
  });
  test('máy quầy gửi lại cùng một đơn thì không trừ kho hai lần', async () => {
    const book = await someBook();
    const data = { lines: [{ isbn: book.isbn, quantity: 1 }], clientRef: crypto.randomUUID() };
    const first = await call('POST', '/api/admin/orders/counter', { token: staff, data });
    const stock = await stockOf(book.slug);
    const second = await call('POST', '/api/admin/orders/counter', { token: staff, data });
    assert.equal(second.body.code, first.body.code);
    assert.equal(await stockOf(book.slug), stock);
  });
  test('báo cáo cộng đúng theo mọi cách nhóm', async () => {
    const day = (offset: number) => new Date(Date.now() - offset * 86_400_000).toISOString().slice(0, 10);
    const { body } = await call('GET', `/api/admin/reports/sales?from=${day(30)}&to=${day(-1)}`, { token: staff });
    assert.ok(body.sum.orders > 50);
    const total = (rows: { revenue: number }[]) => rows.reduce((sum, row) => sum + row.revenue, 0);
    assert.equal(total(body.payment), body.sum.revenue);
    assert.ok(Math.abs(total(body.category) - body.sum.revenue) < body.sum.quantity);
  });
});

describe('chăm sóc khách', () => {
  test('khách và nhân viên nhắn qua lại, tin chưa đọc được đếm đúng', async () => {
    const user = await register();
    const { body: me } = await call('GET', '/api/auth/me', { token: user.token });
    assert.equal((await call('POST', '/api/chat', { token: user.token, data: { body: 'Shop còn sách này không?' } })).status, 201);
    const row = async () => (await call('GET', '/api/admin/chat', { token: staff })).body.find((chat: { userId: string }) => chat.userId === me.id);
    assert.equal((await row()).unread, 1);
    await call('GET', `/api/admin/chat/${me.id}`, { token: staff });
    assert.equal((await row()).unread, 0);
    await call('POST', `/api/admin/chat/${me.id}`, { token: staff, data: { body: 'Dạ còn ạ.' } });
    const { body } = await call('GET', '/api/chat', { token: user.token });
    assert.equal(body.unread, 1);
    assert.deepEqual(body.lines.map((line: { mine: boolean }) => line.mine), [true, false]);
    assert.equal(JSON.stringify(body).includes('nhanvien@'), false);
    assert.equal((await call('GET', `/api/admin/chat/${me.id}`, { token: user.token })).status, 403);
  });

  test('đăng ký chờ hàng được báo đúng một lần khi sách về', async () => {
    const user = await register();
    const book = await someBook();
    const stock = await stockOf(book.slug);
    assert.equal((await call('PUT', `/api/account/alerts/${book.id}`, { token: user.token })).status, 409);
    await call('POST', `/api/admin/inventory/${book.id}/adjust`, { token: staff, data: { quantity: -stock, reason: 'Kiểm thử hết hàng' } });
    assert.equal((await call('PUT', `/api/account/alerts/${book.id}`, { token: user.token })).status, 204);
    await call('POST', `/api/admin/inventory/${book.id}/receive`, { token: staff, data: { quantity: stock, cost: 50_000 } });
    await call('POST', `/api/admin/inventory/${book.id}/receive`, { token: staff, data: { quantity: 1, cost: 50_000 } });
    const { body } = await call('GET', '/api/account/notices', { token: user.token });
    assert.equal(body.items.filter((notice: { title: string }) => notice.title.includes('đã có hàng')).length, 1);
  });

  test('gói quà, mã vận đơn và lịch sử điểm theo đúng đơn hàng', async () => {
    const book = await someBook();
    const { body: order } = await call('POST', '/api/orders', { token: customer.token, data: { lines: [{ bookId: book.id, quantity: 1 }], addressId, payment: 'cod', gift: true, giftNote: 'Giáng sinh vui vẻ!' } });
    await call('PATCH', `/api/admin/orders/${order.id}/status`, { token: staff, data: { status: 'packing' } });
    await call('PATCH', `/api/admin/orders/${order.id}/status`, { token: staff, data: { status: 'shipped', carrier: 'Viettel Post', trackingCode: 'VTP123' } });
    await call('PATCH', `/api/admin/orders/${order.id}/status`, { token: staff, data: { status: 'delivered' } });
    const { body: detail } = await call('GET', `/api/orders/${order.code}`, { token: customer.token });
    assert.deepEqual([detail.giftNote, detail.carrier, detail.trackingCode], ['Giáng sinh vui vẻ!', 'Viettel Post', 'VTP123']);
    const [{ body: entries }, { body: me }] = await Promise.all([call('GET', '/api/account/points', { token: customer.token }), call('GET', '/api/auth/me', { token: customer.token })]);
    assert.equal(entries.reduce((sum: number, entry: { delta: number }) => sum + entry.delta, 0), me.points);
  });
});

describe('nội dung', () => {
  test('bài nháp không hiện công khai', async () => {
    const { body: post } = await call('POST', '/api/admin/site/posts', { token: staff, data: { title: 'Bài nháp kiểm thử', excerpt: 'Tóm tắt của bài nháp.', body: 'Nội dung đủ dài cho bài nháp.', published: false } });
    assert.equal((await call('GET', `/api/site/posts/${post.slug}`)).status, 404);
    await call('PATCH', `/api/admin/site/posts/${post.id}`, { token: staff, data: { title: post.title, excerpt: post.excerpt, body: post.body, published: true } });
    assert.equal((await call('GET', `/api/site/posts/${post.slug}`)).status, 200);
    assert.equal((await call('DELETE', `/api/admin/site/posts/${post.id}`, { token: staff })).status, 204);
  });
  test('thư liên hệ vào hộp thư và trả lời được một lần', async () => {
    assert.equal((await call('POST', '/api/site/contact', { data: { name: 'Người Thử', email: customer.email, topic: 'Góp ý', body: 'Nội dung thư kiểm thử.' } })).status, 201);
    const { body } = await call('GET', '/api/admin/site/messages', { token: staff });
    const message = body.items.find((item: { email: string }) => item.email === customer.email);
    assert.equal((await call('POST', `/api/admin/site/messages/${message.id}/reply`, { token: staff, data: { reply: 'Cảm ơn bạn đã góp ý.' } })).status, 200);
    assert.equal((await call('POST', `/api/admin/site/messages/${message.id}/reply`, { token: staff, data: { reply: 'Trả lời lần hai.' } })).status, 409);
  });
  test('chỉ quản trị viên sửa được cài đặt cửa hàng', async () => {
    const { body: settings } = await call('GET', '/api/site/settings');
    const { announcement, hotline, email, address, hours } = settings;
    const data = { announcement, hotline, email, address, hours };
    assert.equal((await call('PUT', '/api/admin/site/settings', { token: staff, data })).status, 403);
    assert.equal((await call('PUT', '/api/admin/site/settings', { token: admin, data })).status, 200);
  });
});
