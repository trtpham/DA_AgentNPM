import { formatVnd } from '@bookhub/shared';

export { formatVnd };

const dateTime = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' });
const compact = new Intl.NumberFormat('vi-VN', { notation: 'compact', maximumFractionDigits: 1 });

export const formatTime = (iso: string) => dateTime.format(new Date(iso));
export const formatCompact = (value: number) => compact.format(value);
export const formatDay = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

/** Phần trăm thay đổi so với kỳ trước; null khi kỳ trước bằng 0. */
export const change = (now: number, before: number) => (before === 0 ? null : ((now - before) / before) * 100);
