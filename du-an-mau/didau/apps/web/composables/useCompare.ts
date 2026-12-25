export const COMPARE_MAX = 3;

/** Tối đa ba tour đặt cạnh nhau, chỉ nhớ trên máy của khách. */
export function useCompare() {
  const picked = useLocalStorage<{ slug: string; title: string }[]>('didau-so-sanh', [], { initOnMounted: true });
  const { show } = useNotes();
  const has = (slug: string) => picked.value.some((item) => item.slug === slug);
  const toggle = (slug: string, title: string) => {
    if (has(slug)) picked.value = picked.value.filter((item) => item.slug !== slug);
    else if (picked.value.length >= COMPARE_MAX) show(`So sánh tối đa ${COMPARE_MAX} tour, bỏ bớt một tour trước`, 'loi');
    else picked.value = [...picked.value, { slug, title }];
  };
  return { picked, has, toggle };
}
