/** Màu chữ trên đầu trang khi bìa đổi sáng tối lúc đang xem; null là theo khai báo của trang. */
export const useHeroTone = () => useState<'sang' | 'toi' | null>('hero-tone', () => null);
