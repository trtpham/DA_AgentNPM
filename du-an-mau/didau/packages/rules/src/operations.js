import { addDays } from './dates.js';

export const DEPARTURE_LABELS = { open: 'Đang nhận khách', confirmed: 'Chắc chắn đi', departed: 'Đang đi', finished: 'Đã kết thúc', cancelled: 'Đã hủy' };
export const BOOKING_LABELS = { held: 'Đang giữ chỗ', deposited: 'Đã đặt cọc', paid: 'Đã trả đủ', completed: 'Đã đi', cancelled: 'Đã hủy', expired: 'Hết hạn giữ chỗ' };
export const LIVE_BOOKINGS = ['held', 'deposited', 'paid'];

const NEXT = { open: ['confirmed', 'cancelled'], confirmed: ['departed', 'cancelled'], departed: ['finished'], finished: [], cancelled: [] };
export const canMove = (from, to) => NEXT[from]?.includes(to) ?? false;

export const endDate = (startDate, days) => addDays(startDate, days - 1);

/** Hai chuyến của một hướng dẫn viên phải cách nhau ít nhất một ngày nghỉ. */
export function tripsClash(a, b) {
  return a.startDate <= addDays(endDate(b.startDate, b.days), 1) && b.startDate <= addDays(endDate(a.startDate, a.days), 1);
}

/** Đủ khách tối thiểu thì chuyến tự chuyển sang "chắc chắn đi". */
export const reachesMinimum = ({ status, minGuests }, paidSeats) => status === 'open' && paidSeats >= minGuests;

/** Chọn khách trong hàng chờ theo thứ tự đăng ký; đoàn quá đông so với số chỗ thì bỏ qua để người sau có cơ hội. */
export function pickFromWaitlist(waitlist, freeSeats) {
  const picked = [];
  let left = freeSeats;
  for (const entry of waitlist) {
    if (entry.seats > left) continue;
    picked.push(entry);
    left -= entry.seats;
  }
  return picked;
}

const GRANTS = {
  customer: ['booking:own'],
  guide: ['trip:own'],
  operator: ['tour:write', 'departure:write', 'booking:manage', 'guide:assign', 'request:quote', 'review:moderate', 'report:read', 'voucher:write', 'post:write'],
  admin: ['*'],
};
export const can = (role, permission) => (GRANTS[role] ?? []).some((grant) => grant === '*' || grant === permission);
