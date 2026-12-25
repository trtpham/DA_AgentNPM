import type { TourDetail } from '~/utils/types';

type Seen = Pick<TourDetail, 'slug' | 'title' | 'place' | 'days' | 'price' | 'km' | 'from'>;

/** Ba tour xem gần nhất, chỉ lưu trên máy của khách. */
export function useSeen() {
  const seen = useLocalStorage<Seen[]>('didau-vua-xem', []);
  const remember = ({ slug, title, place, days, price, km, from }: Seen) => {
    seen.value = [{ slug, title, place, days, price, km, from }, ...seen.value.filter((item) => item.slug !== slug)].slice(0, 3);
  };
  return { seen, remember };
}
