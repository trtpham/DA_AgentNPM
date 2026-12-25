/**
 * Đề xuất nhập hàng từ lượng bán gần đây.
 * Điểm đặt lại = lượng bán mỗi ngày × (ngày chờ hàng + ngày dự phòng).
 */
export function reorderSuggestion({ stock, incoming = 0, soldLast30Days, leadTimeDays, safetyDays = 7, packSize = 1 }) {
  const perDay = soldLast30Days / 30;
  const reorderPoint = Math.ceil(perDay * (leadTimeDays + safetyDays));
  const available = stock + incoming;
  if (available > reorderPoint || perDay === 0) return { reorderPoint, quantity: 0, daysLeft: perDay ? Math.floor(stock / perDay) : null };
  const target = Math.ceil(perDay * (leadTimeDays + safetyDays + 30));
  const packs = Math.ceil((target - available) / packSize);
  return { reorderPoint, quantity: packs * packSize, daysLeft: Math.floor(stock / perDay) };
}

/** Phân bổ hàng về cho các đơn đặt trước theo thứ tự thời gian, không giao thiếu một đơn. */
export function allocateBackorders(received, backorders) {
  const filled = [];
  let left = received;
  for (const order of [...backorders].sort((a, b) => a.createdAt - b.createdAt)) {
    if (order.quantity > left) continue;
    left -= order.quantity;
    filled.push(order.id);
  }
  return { filled, left };
}

/** Giá vốn bình quân gia quyền sau khi nhập thêm. */
export function averageCost(stock, cost, received, receivedCost) {
  const total = stock + received;
  return total === 0 ? 0 : Math.round((stock * cost + received * receivedCost) / total);
}
