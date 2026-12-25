/** Tiền luôn là số nguyên (đồng), không dùng số thực. */
export function formatVnd(amount) {
  return `${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} đ`;
}

export function percentOf(amount, percent) {
  return Math.floor((amount * percent) / 100);
}
