import { PHOTOS } from './photos-data';

/** Ảnh chụp từ Wikimedia Commons, ghi công ở trang /nguon-anh. */
export function photo(key: string) {
  const row = PHOTOS[key];
  return row ? { key, src: `/anh/${key}.webp`, small: `/anh/${key}-nho.webp`, focus: `${row.focus ?? 50}% 50%`, ...row } : null;
}

const LOOKS: [RegExp, string][] = [
  [/giao-hang|dong-goi|quay/, 'kho-sach'], [/truyen-cho-con|thieu-nhi/, 'be-doc'], [/am$|bao-quan|sach-cu/, 'sach-cu'], [/trinh-tham|dostoevsky|1930/, 'sach-mo'], [/lap-trinh/, 'chong-sach'],
  [/danh-muc|dau-sach/, 'ke-dai'], [/muoi-hai-cuon|sach-mong/, 'doc-cua-so'], [/bia-sach|tranh/, 'khac-go'], [/the-thanh-vien/, 'tiem-sach'],
];
/** Ảnh của một bài viết hoặc buổi gặp, chọn theo chữ trong đường dẫn. */
export const photoFor = (slug: string) => photo(LOOKS.find(([pattern]) => pattern.test(slug))?.[1] ?? 'phong-doc');
const EVENTS: Record<string, string> = { 'Đọc chung': 'phong-doc', 'Cho bạn nhỏ': 'be-doc', 'Trò chuyện': 'tiem-sach', 'Câu lạc bộ': 'thu-vien', 'Đổi sách': 'hoi-sach' };
export const eventPhoto = (kind: string) => photo(EVENTS[kind] ?? 'phong-doc');
