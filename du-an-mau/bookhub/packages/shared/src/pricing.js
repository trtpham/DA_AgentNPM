import { percentOf } from './money.js';

export const FREE_SHIPPING_FROM = 300_000;
const SHIPPING_FEE = 25_000;

/** Giá đang bán: giá khuyến mãi nếu còn hạn và thấp hơn giá niêm yết. */
export function priceNow({ price, salePrice, saleEndsAt }, now = new Date()) {
  const onSale = Boolean(salePrice) && salePrice < price && (!saleEndsAt || new Date(saleEndsAt) > now);
  return { price: onSale ? salePrice : price, original: onSale ? price : null };
}

/**
 * Tính tiền giỏ hàng. Thứ tự: giảm theo số lượng từng dòng, rồi mã giảm giá, rồi phí giao.
 * @param {{price: number, quantity: number}[]} lines
 * @param {{type: 'percent' | 'fixed', value: number, minimum?: number, cap?: number} | null} coupon
 */
export function priceCart(lines, coupon = null) {
  if (lines.some((line) => !Number.isInteger(line.quantity) || line.quantity < 1 || line.price < 0)) {
    throw new RangeError('Số lượng phải là số nguyên dương và giá không được âm');
  }
  const subtotal = lines.reduce((total, { price, quantity }) => {
    const gross = price * quantity;
    return total + gross - (quantity >= 5 ? percentOf(gross, 5) : 0);
  }, 0);
  const discount = couponDiscount(subtotal, coupon);
  const shipping = lines.length === 0 || subtotal - discount >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}

export function couponDiscount(subtotal, coupon) {
  if (!coupon || subtotal < (coupon.minimum ?? 0)) return 0;
  const raw = coupon.type === 'percent' ? percentOf(subtotal, coupon.value) : coupon.value;
  return Math.min(raw, coupon.cap ?? raw, subtotal);
}
