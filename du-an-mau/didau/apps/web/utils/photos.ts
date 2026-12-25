import { plain, sceneFor } from '@didau/rules';
import { PHOTOS, type Photo } from './photos-data';

/** Ảnh chụp thật của từng nơi, lấy từ Wikimedia Commons. Nơi chưa có ảnh thì lùi về tranh vẽ. */
const SHELVES: [RegExp, string][] = [
  [/co do hue|nha nhac|hai van/, 'hue'], [/my son|tra que/, 'myson'], [/pu luong|homestay/, 'puluong'], [/yen tu/, 'yentu'], [/mui ne|xep ba lo/, 'muine'], [/ta dung/, 'tadung'], [/cat tien/, 'cattien'], [/tram chim/, 'tramchim'],
  [/36 pho|ha noi|tien coc/, 'hanoi'], [/mu cang chai/, 'mucangchai'], [/chieu lau thi|hoang su phi/, 'hoangsuphi'], [/dien bien|pha din/, 'dienbien'], [/co to/, 'coto'], [/cu lao cham|lan ong tho/, 'culaocham'], [/pleiku|chu dang ya/, 'pleiku'],
  [/ben tre|xu dua/, 'bentre'], [/can gio/, 'cangio'], [/cat ba/, 'catba'], [/nha vuon/, 'nhavuon'], [/nguoi dan doan/, 'hagiang'], [/nguoi lon tuoi/, 'ninhbinh'],
];
/** Cảnh vẽ cũ trùng tên kho ảnh, trừ hai chỗ. */
const RENAMED: Record<string, string> = { phanrang: 'vinhhy', datmui: 'camau' };

export function shelfOf(slug: string): Photo[] {
  if (PHOTOS[slug]) return PHOTOS[slug];
  const text = plain(slug);
  const known = SHELVES.find(([pattern]) => pattern.test(text))?.[1];
  const scene = sceneFor(text);
  return PHOTOS[known ?? RENAMED[scene] ?? scene] ?? [];
}

/** Đường dẫn ảnh của một nơi. nth để hai chỗ trên cùng trang không dùng lại một tấm. */
export function photoOf(slug: string, size: 'nho' | 'lon' = 'nho', nth = 0): string {
  const shelf = shelfOf(slug);
  const photo = shelf[nth % Math.max(1, shelf.length)];
  return photo ? `/anh/${photo.file}-${size}.webp` : `/canh/${slug}.svg`;
}

/** Phần ảnh cần giữ khi khung hẹp, tính theo phần trăm từ trái. */
export const focusOf = (slug: string, nth = 0) => { const shelf = shelfOf(slug); return `${shelf[nth % Math.max(1, shelf.length)]?.focus ?? 50}% 50%`; };
/** Nơi được ưu tiên hiện ảnh khi bản đồ chật chỗ, rải đều từ bắc vào nam. */
const LEAD = [/ha long/, /sa pa/, /hoi an/, /phong nha/, /da lat/, /phu quoc/, /mien tay/, /quy nhon/, /con dao/, /ha giang/, /ha noi/, /mui ne/, /ly son/, /buon ma thuot|yok don/, /nghe an|pu luong/];
export const rankOf = (slug: string) => { const index = LEAD.findIndex((pattern) => pattern.test(plain(slug))); return index < 0 ? 99 : index; };
export const allPhotos = () => Object.values(PHOTOS).flat();
