import { addDays, daysBetween } from './dates.js';
import { roundThousand } from './money.js';
import { checkParty, seatsOf } from './passengers.js';

const CHILD_RATE = 0.75;
const EARLY_DAYS = 45;
const EARLY_RATE = 0.05;
const GROUP_FROM = 6;
const GROUP_RATE = 0.07;
const DEPOSIT_RATE = 0.3;
const BALANCE_BEFORE = 7;

export const POLICY = { CHILD_RATE, EARLY_DAYS, EARLY_RATE, GROUP_FROM, GROUP_RATE, DEPOSIT_RATE, BALANCE_BEFORE };

/**
 * Giá một lượt đặt. Đặt sớm và đi đông không cộng dồn: lấy mức có lợi hơn cho khách.
 * Phụ thu phòng đơn không được giảm. Mã ưu đãi trừ sau cùng và không làm tổng tiền âm.
 */
export function quote({ price, singleSupplement = 0, startDate, today, party, singleRooms = 0, voucher = null }) {
  const problem = checkParty(party);
  if (problem) throw new RangeError(problem);
  if (singleRooms > party.adult) throw new RangeError('Số phòng đơn nhiều hơn số người lớn');
  const ahead = daysBetween(today, startDate);
  const { adult = 0, child = 0, infant = 0 } = party;
  const lines = [{ label: 'Người lớn', quantity: adult, unit: price, amount: adult * price }];
  if (child) lines.push({ label: 'Trẻ em 5–11 tuổi', quantity: child, unit: roundThousand(price * CHILD_RATE), amount: child * roundThousand(price * CHILD_RATE) });
  if (infant) lines.push({ label: 'Em bé dưới 5 tuổi', quantity: infant, unit: 0, amount: 0 });
  const fares = lines.reduce((sum, line) => sum + line.amount, 0);

  const early = ahead >= EARLY_DAYS ? EARLY_RATE : 0;
  const group = seatsOf(party) >= GROUP_FROM ? GROUP_RATE : 0;
  const rate = Math.max(early, group);
  const discount = rate ? { label: rate === group ? `Đoàn từ ${GROUP_FROM} khách, giảm 7%` : `Đặt trước ${EARLY_DAYS} ngày, giảm 5%`, amount: roundThousand(fares * rate) } : null;
  if (singleRooms) lines.push({ label: 'Phụ thu phòng đơn', quantity: singleRooms, unit: singleSupplement, amount: singleRooms * singleSupplement });

  const before = lines.reduce((sum, line) => sum + line.amount, 0) - (discount?.amount ?? 0);
  const off = voucher ? Math.min(before, voucherAmount(voucher, before)) : 0;
  const total = before - off;
  const payInFull = ahead <= BALANCE_BEFORE;
  return {
    lines,
    discount,
    voucher: off,
    total,
    deposit: payInFull ? total : roundThousand(total * DEPOSIT_RATE),
    payInFull,
    balanceDue: payInFull ? null : addDays(startDate, -BALANCE_BEFORE),
  };
}

export function voucherAmount({ type, value, minimum = 0, cap = null }, amount) {
  if (amount < minimum) return 0;
  const raw = type === 'percent' ? roundThousand((amount * value) / 100) : value;
  return cap ? Math.min(raw, cap) : raw;
}
