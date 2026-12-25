const WINDOW_DAYS = 7;
const REASONS = {
  damaged: { label: 'Sách hỏng khi giao', restock: false, refundShipping: true },
  wrong: { label: 'Giao sai sách', restock: true, refundShipping: true },
  changed: { label: 'Đổi ý', restock: true, refundShipping: false },
};

export const RETURN_REASONS = Object.entries(REASONS).map(([value, { label }]) => ({ value, label }));

export function canReturn(order, now = new Date()) {
  if (order.status !== 'delivered' || !order.deliveredAt) return false;
  return now.getTime() - new Date(order.deliveredAt).getTime() <= WINDOW_DAYS * 86_400_000;
}

/** Hoàn đúng phần khách đã trả: tiền sách sau mọi khoản giảm, chia theo tỉ lệ rồi làm tròn xuống từng dòng. */
export function refundFor(order, items, reason) {
  const rule = REASONS[reason];
  if (!rule) throw new RangeError('Lý do trả hàng không hợp lệ');
  const gross = order.lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const paid = order.subtotal - order.discount - (order.pointsDiscount ?? 0);
  let amount = 0;
  for (const item of items) {
    const line = order.lines.find((candidate) => candidate.bookId === item.bookId);
    if (!line || item.quantity < 1 || item.quantity > line.quantity) throw new RangeError('Số lượng trả không hợp lệ');
    amount += Math.floor((line.price * item.quantity * paid) / gross);
  }
  const all = order.lines.every((line) => items.find((item) => item.bookId === line.bookId)?.quantity === line.quantity);
  return { amount: amount + (rule.refundShipping && all ? order.shipping : 0), restock: rule.restock };
}
