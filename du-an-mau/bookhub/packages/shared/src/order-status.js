const NEXT = {
  pending: ['paid', 'packing', 'cancelled'], // đơn trả tiền khi nhận hàng đi thẳng sang đóng gói
  paid: ['packing', 'refunded'],
  packing: ['shipped', 'refunded'],
  shipped: ['delivered', 'returned'],
  delivered: ['returned'],
  returned: ['refunded'],
  refunded: [],
  cancelled: [],
};

export const STATUS_LABELS = {
  pending: 'Chờ xác nhận',
  paid: 'Đã thanh toán',
  packing: 'Đang đóng gói',
  shipped: 'Đang giao',
  delivered: 'Đã giao',
  returned: 'Đã trả hàng',
  refunded: 'Đã hoàn tiền',
  cancelled: 'Đã hủy',
};

export const nextStatuses = (status) => [...(NEXT[status] ?? [])];

export const ORDER_STATUSES = Object.keys(NEXT);

export function canMove(from, to) {
  return NEXT[from]?.includes(to) ?? false;
}
