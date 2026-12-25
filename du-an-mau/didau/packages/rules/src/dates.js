/** Ngày khởi hành luôn là chuỗi YYYY-MM-DD theo giờ Việt Nam, không kèm giờ. */
const DAY = 86_400_000;
const toUtc = (day) => Date.parse(`${day}T00:00:00Z`);

export const today = (now = new Date()) => new Date(now.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);
export const addDays = (day, count) => new Date(toUtc(day) + count * DAY).toISOString().slice(0, 10);
export const daysBetween = (from, to) => Math.round((toUtc(to) - toUtc(from)) / DAY);

export function formatDay(day) {
  const [year, month, date] = day.split('-');
  return `${date}/${month}/${year}`;
}

const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
export const weekday = (day) => WEEKDAYS[new Date(toUtc(day)).getUTCDay()];

/** Tuổi tròn năm tính đến một ngày. */
export function ageOn(birthday, day) {
  const age = Number(day.slice(0, 4)) - Number(birthday.slice(0, 4));
  return day.slice(5) < birthday.slice(5) ? age - 1 : age;
}
