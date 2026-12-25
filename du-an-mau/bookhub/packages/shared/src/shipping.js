import { findProvince } from './address.js';
import { FREE_SHIPPING_FROM } from './pricing.js';

const WAREHOUSE = { province: 'HCM', region: 'south' };
const BASE = { local: 18_000, region: 25_000, far: 35_000 };
const DAYS = { local: [1, 2], region: [2, 4], far: [4, 7] };
const GRAMS_INCLUDED = 1_000;
const FEE_PER_EXTRA_500G = 5_000;

export function shippingZone(provinceCode) {
  const province = findProvince(provinceCode);
  if (!province) throw new RangeError(`Không có tỉnh, thành ${provinceCode}`);
  if (province.code === WAREHOUSE.province) return 'local';
  return province.region === WAREHOUSE.region ? 'region' : 'far';
}

/** Phí giao theo vùng và cân nặng. Đơn đủ mức chỉ được miễn phần phí cơ bản. */
export function shippingFee({ province, grams, amount }) {
  if (!(grams > 0)) throw new RangeError('Cân nặng phải lớn hơn 0');
  const zone = shippingZone(province);
  const extra = Math.ceil(Math.max(0, grams - GRAMS_INCLUDED) / 500) * FEE_PER_EXTRA_500G;
  return (amount >= FREE_SHIPPING_FROM ? 0 : BASE[zone]) + extra;
}

/** Khoảng ngày giao dự kiến, bỏ qua Chủ nhật. */
export function deliveryWindow(from, provinceCode) {
  const [min, max] = DAYS[shippingZone(provinceCode)];
  return { earliest: addWorkingDays(from, min), latest: addWorkingDays(from, max) };
}

export function addWorkingDays(from, days) {
  const date = new Date(from);
  let left = days;
  while (left > 0) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (date.getUTCDay() !== 0) left -= 1;
  }
  return date;
}
