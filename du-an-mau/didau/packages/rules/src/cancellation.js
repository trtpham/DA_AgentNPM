import { daysBetween } from './dates.js';

/** Phí hủy tính theo phần trăm tổng giá trị, xét số ngày còn lại tới ngày đi. */
export const CANCEL_TIERS = [
  { from: 20, rate: 0.1 },
  { from: 10, rate: 0.3 },
  { from: 5, rate: 0.5 },
  { from: 2, rate: 0.75 },
  { from: 0, rate: 1 },
];

export const MOVE_BEFORE = 10;
export const EDIT_BEFORE = 2;

/** Đổi ngày đi: một lần cho mỗi lượt đặt, báo trước ít nhất 10 ngày. Trả về lý do nếu không đổi được. */
export function moveProblem({ status, startDate, today, moved = false }) {
  if (!['deposited', 'paid'].includes(status)) return 'Chỉ đổi ngày được khi đã đặt cọc';
  if (moved) return 'Mỗi lượt đặt đổi ngày được một lần';
  if (daysBetween(today, startDate) < MOVE_BEFORE) return `Đổi ngày cần báo trước ít nhất ${MOVE_BEFORE} ngày`;
  return null;
}

/** Sau khi đổi giá: thiếu thì trả thêm, thừa thì hoàn lại. */
export function settle({ total, paid }) {
  return { status: paid >= total ? 'paid' : 'deposited', paid: Math.min(paid, total), refund: Math.max(0, paid - total) };
}

export function cancelBooking({ total, paid, startDate, today, byOperator = false }) {
  if (byOperator) return { fee: 0, refund: paid, rate: 0 }; // đơn vị tổ chức hủy thì hoàn đủ
  const left = daysBetween(today, startDate);
  if (left < 0) throw new RangeError('Chuyến đi đã khởi hành');
  const { rate } = CANCEL_TIERS.find((tier) => left >= tier.from);
  const fee = Math.round(total * rate);
  // khách mới đặt cọc thì không phải nộp thêm phần phí vượt quá số đã trả
  return { fee: Math.min(fee, paid), refund: Math.max(0, paid - fee), rate };
}
