const TIERS = [
  { name: 'Bạc', from: 0, rate: 1 },
  { name: 'Vàng', from: 2_000_000, rate: 1.5 },
  { name: 'Kim cương', from: 10_000_000, rate: 2 },
];
const VND_PER_POINT = 10_000;
const POINT_VALUE = 100;
const MAX_REDEEM_RATIO = 0.3;

export function tierFor(spentLastYear) {
  return TIERS.findLast((tier) => spentLastYear >= tier.from);
}

/** Số tiền cần mua thêm để lên hạng, null nếu đã ở hạng cao nhất. */
export function amountToNextTier(spentLastYear) {
  const next = TIERS.find((tier) => tier.from > spentLastYear);
  return next ? next.from - spentLastYear : null;
}

export function pointsEarned(amountPaid, spentLastYear) {
  return Math.floor((amountPaid / VND_PER_POINT) * tierFor(spentLastYear).rate);
}

/** Đổi điểm lấy tiền, tối đa 30% giá trị đơn. */
export function redeem(points, balance, orderAmount) {
  if (!Number.isInteger(points) || points < 0) throw new RangeError('Số điểm không hợp lệ');
  if (points > balance) throw new RangeError('Không đủ điểm');
  const allowed = Math.floor((orderAmount * MAX_REDEEM_RATIO) / POINT_VALUE);
  const used = Math.min(points, allowed);
  return { used, discount: used * POINT_VALUE };
}
