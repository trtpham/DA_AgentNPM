const MINUTES_PER_PAGE = 1.6;

export const READING_STATUS = { want: 'Muốn đọc', reading: 'Đang đọc', done: 'Đã đọc' };

/** Số giờ đọc ước tính, làm tròn tới nửa giờ. */
export const readingHours = (pages) => Math.max(0.5, Math.round((pages * MINUTES_PER_PAGE) / 30) / 2);

/** Số buổi cần để đọc xong nếu mỗi buổi đọc chừng ấy phút. */
export const readingSessions = (pages, minutes = 30) => Math.max(1, Math.ceil((pages * MINUTES_PER_PAGE) / minutes));

/** Bề dày ruột sách theo milimét: hai trang là một tờ, tờ giấy sách dày chừng 0,1 mm, cộng bìa. */
export const thickness = (pages) => Math.round((pages / 2) * 0.1 + 2);

const DAY = 86_400_000;
const dayNumber = (day) => Math.floor(Date.parse(`${day}T00:00:00Z`) / DAY);

/**
 * Chuỗi ngày đọc liên tiếp tính tới hôm nay. Hôm nay chưa đọc thì chuỗi tính tới hôm qua vẫn còn.
 * @param {string[]} days các ngày có đọc, dạng YYYY-MM-DD
 */
export function readingStreak(days, today) {
  const read = new Set(days.map(dayNumber));
  let cursor = dayNumber(today);
  if (!read.has(cursor)) cursor -= 1;
  let streak = 0;
  while (read.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

/** Ngày theo giờ Việt Nam, dạng YYYY-MM-DD. */
export const localDay = (date = new Date()) => new Date(date.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);

/** Tiến độ mục tiêu năm: đang nhanh hay chậm hơn nhịp đều mấy cuốn. */
export function goalPace(done, goal, today) {
  if (!goal) return null;
  const year = Number(today.slice(0, 4));
  const start = dayNumber(`${year}-01-01`);
  const length = dayNumber(`${year + 1}-01-01`) - start;
  const expected = Math.floor(((dayNumber(today) - start + 1) / length) * goal);
  return { percent: Math.min(100, Math.round((done / goal) * 100)), ahead: done - expected };
}
