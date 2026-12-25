/** Tour đã thả tim. Tải một lần cho mỗi phiên đăng nhập, bấm là đổi ngay rồi mới gọi máy chủ. */
export function useWish() {
  const user = useUser();
  const route = useRoute();
  const api = useApi();
  const { run, show } = useNotes();
  const store = useState<{ owner: string; slugs: string[] }>('muon-di', () => ({ owner: '', slugs: [] }));
  const load = async () => {
    const owner = user.value?.id ?? '';
    if (store.value.owner === owner) return;
    store.value = { owner, slugs: [] };
    if (owner) store.value.slugs = (await api<{ slug: string }[]>('/wishlist').catch(() => [])).map((tour) => tour.slug);
  };
  const has = (slug: string) => store.value.slugs.includes(slug);
  const toggle = async (slug: string) => {
    if (!user.value) return navigateTo({ path: '/dang-nhap', query: { ve: route.fullPath } });
    await load();
    const on = !has(slug);
    const before = store.value.slugs;
    store.value.slugs = on ? [...before, slug] : before.filter((item) => item !== slug);
    if (await run(() => api(`/wishlist/${slug}`, { method: on ? 'PUT' : 'DELETE' }))) show(on ? 'Đã lưu vào danh sách muốn đi' : 'Đã bỏ khỏi danh sách muốn đi');
    else store.value.slugs = before;
  };
  return { load, has, toggle };
}
