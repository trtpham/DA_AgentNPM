<script setup lang="ts">
import { formatVnd, plain } from '@didau/rules';

/** Tìm nhanh mọi thứ trên trang: tour, bài cẩm nang, câu hỏi và các trang. Mở bằng Ctrl K. */
const open = defineModel<boolean>({ required: true });
interface Found { tours: { slug: string; title: string; days: number; price: number; place: string }[]; posts: { slug: string; title: string }[] }
const PAGES: [string, string][] = [['Tất cả tour', '/tour'], ['Đoàn riêng, báo giá', '/doan-rieng'], ['Mã ưu đãi', '/uu-dai'], ['Đặt cọc và phí hủy', '/chinh-sach'], ['Chuyến đi của tôi', '/chuyen-di'], ['Nhắn tin cho Đi Đâu', '/nhan-tin'], ['Tài khoản, đổi mật khẩu', '/tai-khoan'], ['Về Đi Đâu', '/gioi-thieu']];
const api = useApi();
const dialog = useTemplateRef<HTMLDialogElement>('dialog');
const text = ref('');
const query = refDebounced(text, 160);
const found = ref<Found>({ tours: [], posts: [] });
const at = ref(0);
watch(open, async (value) => {
  if (!value) return dialog.value?.close();
  dialog.value?.showModal();
  text.value = '';
  at.value = 0;
});
watch(query, async (q) => {
  const result = q.trim() ? await api<Found>('/search', { query: { q } }).catch(() => ({ tours: [], posts: [] })) : { tours: [], posts: [] };
  if (query.value === q) found.value = result;
  at.value = 0;
});
const rows = computed(() => {
  const words = plain(query.value).split(' ').filter(Boolean);
  const fits = (value: string) => words.every((word) => plain(value).includes(word));
  const pages = PAGES.filter(([label]) => fits(label)).slice(0, words.length ? 4 : 8);
  const faq = words.length ? FAQ.flatMap(([, items]) => items).filter(([question]) => fits(question)).slice(0, 4) : [];
  return [
    ...found.value.tours.map((tour) => ({ group: 'Tour', to: `/tour/${tour.slug}`, label: tour.title, more: `${tour.days} ngày, ${formatVnd(tour.price)}`, art: tour.slug })),
    ...found.value.posts.map((post) => ({ group: 'Cẩm nang', to: `/cam-nang/${post.slug}`, label: post.title, more: '', art: post.slug })),
    ...faq.map(([question]) => ({ group: 'Hỏi đáp', to: `/hoi-dap?q=${encodeURIComponent(question)}`, label: question, more: '', art: '' })),
    ...pages.map(([label, to]) => ({ group: 'Trang', to, label, more: '', art: '' })),
  ];
});
const go = async (to?: string) => {
  if (!to) return;
  open.value = false;
  await navigateTo(to);
};
const move = (step: number) => { at.value = (at.value + step + rows.value.length) % Math.max(1, rows.value.length); };
useEventListener('keydown', (event: KeyboardEvent) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    open.value = !open.value;
  }
});
</script>

<template>
  <dialog ref="dialog" class="tim-nhanh" aria-label="Tìm nhanh" @close="open = false" @click.self="open = false">
    <div v-if="open" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter.prevent="go(rows[at]?.to)">
      <label><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 18a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15zM16 16l5 5" /></svg><span class="an-chu">Tìm nơi đến, câu hỏi, bài viết</span><input v-model="text" type="search" autofocus placeholder="Bạn muốn đi đâu, hỏi gì?"></label>
      <ul v-if="rows.length">
        <template v-for="(row, index) in rows" :key="row.group + row.to">
          <li v-if="row.group !== rows[index - 1]?.group" class="nhom">{{ row.group }}</li>
          <li><button type="button" :class="{ nay: index === at }" @mousemove="at = index" @click="go(row.to)"><img v-if="row.art" :src="photoOf(row.art)" alt="" width="54" height="38"><span>{{ row.label }}<small v-if="row.more">{{ row.more }}</small></span></button></li>
        </template>
      </ul>
      <p v-else class="trong">Không thấy gì khớp. Thử tên nơi đến, ví dụ “mang den”.</p>
    </div>
  </dialog>
</template>

<style scoped>
.tim-nhanh { width: min(640px, 100vw - 2rem); max-height: 76vh; margin: 11vh auto auto; padding: 0; overflow: hidden; border: 0; border-radius: 16px; color: inherit; box-shadow: 0 40px 90px -20px rgb(20 30 50 / 0.7); }
.tim-nhanh::backdrop { background: rgb(20 26 40 / 0.62); backdrop-filter: blur(3px); }
.tim-nhanh[open] { animation: roi 0.25s cubic-bezier(0.3, 1.4, 0.5, 1); }
@keyframes roi { from { transform: translateY(-24px); opacity: 0; } }
label { display: flex; align-items: center; gap: 0.8rem; padding: 0.6rem 1.3rem; border-bottom: 1px solid var(--vien); }
label svg { flex: none; width: 26px; height: 26px; fill: none; stroke: var(--nhua-nhat); stroke-width: 2.200; stroke-linecap: round; }
input { padding: 0.7rem 0; border: 0; outline: 0; font-size: 1.3rem; }
ul { max-height: calc(76vh - 80px); margin: 0; padding: 0.5rem 0.7rem 0.9rem; overflow-y: auto; list-style: none; }
.nhom { padding: 0.7rem 0.6rem 0.25rem; color: var(--nhua-nhat); font-size: 0.95rem; }
button { display: flex; align-items: center; gap: 0.9rem; width: 100%; padding: 0.5rem 0.6rem; border: 0; border-radius: 9px; background: none; color: inherit; font: 700 1.12rem/1.3 var(--hep); text-align: left; cursor: pointer; }
button.nay { background: #e3f3f6; }
button img { width: 54px; height: 38px; border-radius: 6px; object-fit: cover; }
small { display: block; color: var(--nhua-nhat); font: 400 0.97rem/1.3 Lato, sans-serif; }
.trong { padding: 1.6rem; }
</style>
