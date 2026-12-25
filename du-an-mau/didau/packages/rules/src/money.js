export const formatVnd = (amount) => `${Math.round(amount).toLocaleString('vi-VN')} đ`;
export const roundThousand = (amount) => Math.round(amount / 1_000) * 1_000;

export function slugify(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
export const plain = (text) => slugify(text).replaceAll('-', ' ');
