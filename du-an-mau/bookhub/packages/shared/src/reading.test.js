import assert from 'node:assert/strict';
import { test } from 'node:test';
import { barcode13, goalPace, matchBook, pickBooks, readingHours, readingSessions, readingStreak, thickness } from './index.js';

test('chuỗi ngày đọc: nghỉ một ngày thì đứt, hôm nay chưa đọc vẫn giữ', () => {
  assert.equal(readingStreak(['2026-12-23', '2026-12-24', '2026-12-25'], '2026-12-25'), 3);
  assert.equal(readingStreak(['2026-12-23', '2026-12-24'], '2026-12-25'), 2);
  assert.equal(readingStreak(['2026-12-22', '2026-12-23'], '2026-12-25'), 0);
  assert.equal(readingStreak(['2026-02-28', '2026-03-01'], '2026-03-01'), 2);
});

test('mục tiêu năm so với nhịp đều', () => {
  assert.equal(goalPace(3, 0, '2026-06-30'), null);
  assert.deepEqual(goalPace(6, 12, '2026-06-30'), { percent: 50, ahead: 1 });
  assert.equal(goalPace(20, 12, '2026-12-31').percent, 100);
  assert.equal(goalPace(10, 12, '2026-12-31').ahead, -2);
});

test('thời gian đọc và bề dày theo số trang', () => {
  assert.equal(readingHours(300), 8);
  assert.equal(readingSessions(300), 16);
  assert.equal(readingHours(1), 0.5);
  assert.equal(thickness(1400), 72);
});

test('mã vạch EAN-13 đủ 95 vạch và đúng mẫu đã biết', () => {
  const bars = barcode13('4006381333931');
  assert.equal(bars.length, 95);
  // mẫu của mã 4006381333931 trong tài liệu EAN-13
  assert.equal(bars, '10100011010100111010111101111010001001011001101010100001010000101000010111010010000101100110101');
  assert.throws(() => barcode13('123'));
});

const books = [
  { id: 'a', tags: ['nhe-nhang', 'nguoi-moi'], pages: 150, price: 60_000, rating: 4, sold: 5 },
  { id: 'b', tags: ['nhe-nhang'], pages: 500, price: 90_000, rating: 5, sold: 50 },
  { id: 'c', tags: ['hoc-hoi', 'di-lam'], pages: 300, price: 200_000, rating: 5, sold: 9 },
];

test('gợi ý sách: đúng nhiều ý hơn thì đứng trước, vượt tiền thì loại', () => {
  const answers = { mood: 'nhe-nhang', reader: 'nguoi-moi', length: 'ngan', budget: 100_000 };
  const picked = pickBooks(books, answers);
  assert.deepEqual(picked.map((item) => item.book.id), ['a', 'b']);
  assert.deepEqual(picked[0].reasons, ['nhẹ nhàng, ấm áp', 'hợp với người ít đọc sách', '150 trang']);
  assert.equal(matchBook(books[2], { mood: 'hoc-hoi', budget: 100_000 }).score, 0);
});
