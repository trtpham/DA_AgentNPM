import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  PROVINCES, addWorkingDays, allocateBackorders, amountToNextTier, averageCost, can, canReturn, csvToObjects, deliveryWindow,
  formatAddress, normalizePhone, parseCsv, pointsEarned, priceNow, redeem, refundFor, reorderSuggestion, scoreBook, searchBooks,
  shippingFee, shippingZone, slugify, stripAccents, tierFor, toCsv, truncate, validateAddress,
} from './index.js';

describe('chữ tiếng Việt', () => {
  test('bỏ dấu', () => assert.equal(stripAccents('Đường về Đà Lạt'), 'Duong ve Da Lat'));
  test('đường dẫn', () => assert.equal(slugify('  Nhà giả kim (tái bản) '), 'nha-gia-kim-tai-ban'));
  test('cắt theo từ', () => assert.equal(truncate('một hai ba bốn', 10), 'một hai…'));
});

describe('tìm sách', () => {
  const books = [
    { isbn: '1', title: 'Lập trình mạng', author: 'Trần An' },
    { isbn: '2', title: 'An toàn mạng máy tính', author: 'Lê Bình' },
    { isbn: '3', title: 'Nấu ăn mỗi ngày', author: 'Mạng Thị Hoa' },
  ];
  test('không phân biệt dấu', () => assert.equal(searchBooks(books, 'lap trinh')[0].isbn, '1'));
  test('tên sách đứng trước tác giả', () => assert.deepEqual(searchBooks(books, 'mang').map((book) => book.isbn), ['2', '1', '3']));
  test('mọi từ đều phải khớp', () => assert.equal(scoreBook(books[0], 'mạng nấu'), 0));
});

describe('địa chỉ và giao hàng', () => {
  test('đủ 34 tỉnh, thành, mã không trùng', () => {
    assert.equal(PROVINCES.length, 34);
    assert.equal(new Set(PROVINCES.map((province) => province.code)).size, 34);
  });
  test('số điện thoại', () => {
    assert.equal(normalizePhone('+84 912 345 678'), '0912345678');
    assert.equal(normalizePhone('0212345678'), null);
  });
  test('báo đủ lỗi địa chỉ', () => assert.equal(validateAddress({}).length, 5));
  test('ghép địa chỉ', () => assert.equal(formatAddress({ street: '1 Lê Lợi', ward: 'Sài Gòn', province: 'HCM' }), '1 Lê Lợi, Sài Gòn, TP. Hồ Chí Minh'));
  test('vùng giao', () => {
    assert.equal(shippingZone('HCM'), 'local');
    assert.equal(shippingZone('CT'), 'region');
    assert.equal(shippingZone('HN'), 'far');
    assert.throws(() => shippingZone('XX'), RangeError);
  });
  test('phí theo cân nặng', () => {
    assert.equal(shippingFee({ province: 'HCM', grams: 800, amount: 100_000 }), 18_000);
    assert.equal(shippingFee({ province: 'HN', grams: 1_600, amount: 100_000 }), 45_000);
    assert.equal(shippingFee({ province: 'HN', grams: 1_600, amount: 500_000 }), 10_000);
  });
  test('ngày giao bỏ Chủ nhật', () => {
    assert.equal(addWorkingDays('2026-12-26T00:00:00Z', 1).toISOString().slice(0, 10), '2026-12-28');
    assert.equal(deliveryWindow('2026-12-21T00:00:00Z', 'HCM').latest.toISOString().slice(0, 10), '2026-12-23');
  });
});

describe('điểm thưởng', () => {
  test('hạng', () => {
    assert.equal(tierFor(0).name, 'Bạc');
    assert.equal(tierFor(2_000_000).name, 'Vàng');
    assert.equal(amountToNextTier(1_500_000), 500_000);
    assert.equal(amountToNextTier(20_000_000), null);
  });
  test('tích điểm theo hạng', () => assert.equal(pointsEarned(200_000, 2_500_000), 30));
  test('đổi điểm tối đa 30% đơn', () => assert.deepEqual(redeem(5_000, 9_000, 100_000), { used: 300, discount: 30_000 }));
  test('không đổi quá số dư', () => assert.throws(() => redeem(10, 5, 100_000), RangeError));
});

describe('kho', () => {
  test('đề xuất nhập theo thùng', () => {
    assert.deepEqual(reorderSuggestion({ stock: 10, soldLast30Days: 60, leadTimeDays: 5, packSize: 20 }), { reorderPoint: 24, quantity: 80, daysLeft: 5 });
  });
  test('đủ hàng thì không nhập', () => assert.equal(reorderSuggestion({ stock: 100, soldLast30Days: 30, leadTimeDays: 5 }).quantity, 0));
  test('đơn đặt trước', () => {
    const orders = [{ id: 'b', quantity: 5, createdAt: 2 }, { id: 'a', quantity: 3, createdAt: 1 }, { id: 'c', quantity: 1, createdAt: 3 }];
    assert.deepEqual(allocateBackorders(5, orders), { filled: ['a', 'c'], left: 1 });
  });
  test('giá vốn bình quân', () => assert.equal(averageCost(10, 100, 30, 200), 175));
});

describe('quyền', () => {
  test('nhân viên không quản lý người dùng', () => {
    assert.ok(can('STAFF', 'book:write'));
    assert.ok(!can('STAFF', 'staff:manage'));
    assert.ok(can('ADMIN', 'staff:manage'));
    assert.ok(!can('LẠ', 'order:read'));
  });
});

describe('CSV', () => {
  test('ô có dấu phẩy, ngoặc kép, xuống dòng', () => {
    assert.deepEqual(parseCsv('a,"b, ""c""","d\ne"\r\n1,2,3'), [['a', 'b, "c"', 'd\ne'], ['1', '2', '3']]);
  });
  test('đọc theo tiêu đề', () => assert.deepEqual(csvToObjects('\uFEFFisbn,price\n978,10'), [{ isbn: '978', price: '10' }]));
  test('chặn công thức Excel', () => assert.equal(toCsv([['=1+1', -5, 'a,b']]), `'=1+1,-5,"a,b"`));
  test('thiếu ngoặc đóng', () => assert.throws(() => parseCsv('"a'), SyntaxError));
});

describe('trả hàng', () => {
  const order = { status: 'delivered', deliveredAt: '2026-12-20T00:00:00Z', subtotal: 200_000, discount: 20_000, shipping: 25_000, lines: [{ bookId: 'x', price: 100_000, quantity: 2 }] };
  test('trong 7 ngày', () => {
    assert.ok(canReturn(order, new Date('2026-12-26T00:00:00Z')));
    assert.ok(!canReturn(order, new Date('2026-12-28T00:00:00Z')));
  });
  test('hoàn theo tỉ lệ giảm giá', () => assert.deepEqual(refundFor(order, [{ bookId: 'x', quantity: 1 }], 'changed'), { amount: 90_000, restock: true }));
  test('hàng hỏng trả cả phí giao', () => assert.deepEqual(refundFor(order, [{ bookId: 'x', quantity: 2 }], 'damaged'), { amount: 205_000, restock: false }));
  test('không trả quá số đã mua', () => assert.throws(() => refundFor(order, [{ bookId: 'x', quantity: 3 }], 'wrong'), RangeError));
});

describe('giá khuyến mãi', () => {
  const now = new Date('2026-12-24T10:00:00+07:00');
  test('dùng giá khuyến mãi khi còn hạn', () => {
    assert.deepEqual(priceNow({ price: 100_000, salePrice: 80_000, saleEndsAt: '2026-12-31T00:00:00Z' }, now), { price: 80_000, original: 100_000 });
    assert.deepEqual(priceNow({ price: 100_000, salePrice: 80_000, saleEndsAt: null }, now), { price: 80_000, original: 100_000 });
  });
  test('về giá niêm yết khi hết hạn hoặc giá khuyến mãi cao hơn', () => {
    assert.deepEqual(priceNow({ price: 100_000, salePrice: 80_000, saleEndsAt: '2026-12-01T00:00:00Z' }, now), { price: 100_000, original: null });
    assert.deepEqual(priceNow({ price: 100_000, salePrice: 120_000, saleEndsAt: null }, now), { price: 100_000, original: null });
  });
});

describe('hoàn tiền không vượt số khách đã trả', () => {
  test('trừ cả giảm mua nhiều, mã giảm giá và điểm', () => {
    // 5 cuốn 100.000đ, giảm mua nhiều 5%, mã 25.000đ, điểm 50.000đ: khách trả 400.000đ tiền sách
    const order = { lines: [{ bookId: 'a', price: 100_000, quantity: 5 }], subtotal: 475_000, discount: 25_000, pointsDiscount: 50_000, shipping: 0 };
    assert.equal(refundFor(order, [{ bookId: 'a', quantity: 5 }], 'changed').amount, 400_000);
    assert.equal(refundFor(order, [{ bookId: 'a', quantity: 1 }], 'changed').amount, 80_000);
  });
});
