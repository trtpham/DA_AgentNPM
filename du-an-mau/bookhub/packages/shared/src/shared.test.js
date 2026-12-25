import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canMove, formatVnd, isValidIsbn13, priceCart } from './index.js';

test('định dạng tiền', () => assert.equal(formatVnd(1250000), '1.250.000 đ'));

test('ISBN-13', () => {
  assert.ok(isValidIsbn13('978-0-306-40615-7'));
  assert.ok(!isValidIsbn13('978-0-306-40615-8'));
  assert.ok(!isValidIsbn13('123'));
});

test('giỏ hàng nhỏ phải trả phí giao', () => {
  assert.deepEqual(priceCart([{ price: 100_000, quantity: 1 }]), { subtotal: 100_000, discount: 0, shipping: 25_000, total: 125_000 });
});

test('mua từ 5 cuốn giảm 5%, mã giảm giá có trần', () => {
  const cart = priceCart([{ price: 100_000, quantity: 5 }], { type: 'percent', value: 50, cap: 100_000 });
  assert.deepEqual(cart, { subtotal: 475_000, discount: 100_000, shipping: 0, total: 375_000 });
});

test('từ chối số lượng sai', () => assert.throws(() => priceCart([{ price: 1, quantity: 0 }]), RangeError));

test('trạng thái đơn hàng', () => {
  assert.ok(canMove('paid', 'packing'));
  assert.ok(!canMove('delivered', 'paid'));
});
