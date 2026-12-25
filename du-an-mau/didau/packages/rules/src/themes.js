import { plain } from './money.js';

/**
 * Đi theo sở thích: mỗi kiểu là một điều kiện trên tên, nơi và sức lực của tour.
 * Tên đã bỏ dấu nên phải tránh chữ trùng: Điện Biên và Biển Hồ không phải là biển.
 */
export const THEMES = [
  { key: 'bien', label: 'Biển và đảo', hint: 'Nước trong, ca nô và hải sản', slug: 'phu-quoc', match: /\b(dao (?!noi|dua|giua)|vinh hy|ha long|cat ba|co to|cu lao cham|phu quoc|con dao|ly son|quy nhon|mui ne)|(?<!dien )\bbien\b(?! ho)/ },
  { key: 'nui', label: 'Lên núi săn mây', hint: 'Dậy sớm, leo dốc, thấy mây', slug: 'sa-pa', match: /ha giang|sa pa|ta xua|chieu lau thi|yen tu|lang biang|mu cang chai|chu dang ya|ba den|ta dung/ },
  { key: 'rung', label: 'Rừng và thú hoang', hint: 'Đi bộ, soi thú, nghe chim', slug: 'nam-cat-tien', match: /cat tien|yok don|voi rung|tram chim|mang den|phong nha|can gio|cat ba|rung nguyen sinh/ },
  { key: 'xua', label: 'Phố cổ và di sản', hint: 'Đình, tháp, lăng và chuyện cũ', slug: 'co-do-hue', match: /hue|hoi an|my son|ha noi|cu chi|dien bien|trang an|phan rang/ },
  { key: 'song-nuoc', label: 'Sông nước', hint: 'Chợ nổi, xuồng ba lá, mùa nước', slug: 'mien-tay', match: /mien tay|ca mau|ben tre|tram chim|can gio|trang an|ba be/ },
  { key: 'nhe', label: 'Đi cùng bé và ông bà', hint: 'Ít bậc thang, nhiều chỗ nghỉ', slug: 'da-lat-nha-vuon', level: 1 },
  { key: 'cuoi-tuan', label: 'Gọn trong cuối tuần', hint: 'Tối đa hai ngày', slug: 'mui-ne', days: 2 },
];

export function inTheme(key, { title, place = '', level = 3, days = 99 }) {
  const theme = THEMES.find((item) => item.key === key);
  if (!theme) return false;
  if (theme.level) return level <= theme.level;
  if (theme.days) return days <= theme.days;
  return theme.match.test(plain(`${title} ${place}`));
}
