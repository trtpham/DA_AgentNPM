<script setup lang="ts">
import { THEMES, formatVnd, journeyOf } from '@didau/rules';
import type { Paged, TourCard } from '~/utils/types';

definePageMeta({ hero: 'sang' });
useHead({ title: 'Tất cả tour' });
const LENSES = [['', 'Cả nước', 'ninh-binh'], ['north', 'Miền Bắc', 'ha-giang'], ['central', 'Miền Trung', 'hoi-an'], ['highlands', 'Tây Nguyên', 'yok-don'], ['south', 'Miền Nam', 'mien-tay']] as const;
const route = useRoute();
const router = useRouter();
const text = ref(String(route.query.q ?? ''));
const pick = (name: string) => (route.query[name] ? String(route.query[name]) : undefined);
const onMap = computed(() => route.query.xem === 'ban-do');
const { data, error, status } = await useLoad<Paged<TourCard>>('tours', '/tours', () => ({ size: onMap.value ? 60 : 16, page: pick('trang'), q: pick('q'), region: pick('vung'), month: pick('thang'), maxDays: pick('ngay'), maxPrice: pick('gia'), guests: pick('khach'), sort: pick('xep'), start: pick('tu'), level: pick('suc'), theme: pick('kieu') }));
const { seen } = useSeen();
const change = (name: string, value: string) => router.push({ query: { ...route.query, trang: undefined, [name]: value || undefined } });
const LEVELS: Record<string, string> = { 1: 'Nhẹ nhàng', 2: 'Vừa sức trở xuống' };
/** Mỗi điều kiện đang lọc là một thẻ, bấm vào thì bỏ. */
const chips = computed(() => ([
  ['q', (value: string) => `“${value}”`], ['vung', (value: string) => LENSES.find(([key]) => key === value)?.[1] ?? value], ['thang', (value: string) => `Từ tháng ${Number(value.slice(5))}/${value.slice(0, 4)}`], ['khach', (value: string) => `${value} khách`],
  ['kieu', (value: string) => THEMES.find(({ key }) => key === value)?.label ?? value],
  ['ngay', (value: string) => (value === '1' ? 'Trong ngày' : `Tối đa ${value} ngày`)], ['gia', (value: string) => `Dưới ${formatVnd(Number(value))}`], ['tu', (value: string) => `Đi từ ${value}`], ['suc', (value: string) => LEVELS[value] ?? value],
] as [string, (value: string) => string][]).flatMap(([name, say]) => (pick(name) ? [{ name, label: say(pick(name)!) }] : [])));
const clear = (name: string) => { if (name === 'q') text.value = ''; change(name, ''); };
const spot = (tour: TourCard) => tour.stops[Math.min(1, tour.stops.length - 1)]!;
const pins = computed(() => (data.value?.items ?? []).map((tour) => ({ id: tour.id, label: placeOf(tour.slug, tour.title).name, at: spot(tour).at, rank: rankOf(tour.slug), image: photoOf(tour.slug), note: `${tour.days === 1 ? 'Trong ngày' : `${tour.days} ngày`}, từ ${formatVnd(tour.price)}` })));
const at = ref<string | null>(null);
const shown = computed(() => data.value?.items.find((tour) => tour.id === at.value) ?? null);
const legs = computed(() => (shown.value ? journeyOf(shown.value) : []));
const view = computed(() => (shown.value ? { points: shown.value.stops.map((stop) => stop.at), close: true, focus: spot(shown.value).at } : null));
watch(() => route.query, () => { at.value = null; });
const read = (event: Event) => (event.target as HTMLSelectElement).value;
</script>

<template>
  <ScenePage slug="sa-pa" title="Tất cả tour" :lead="data ? `${data.total} nơi đang nhận khách, khởi hành mỗi tuần.` : undefined" :look="44">
    <div class="ong-kinh" role="group" aria-label="Chọn vùng"><button v-for="[key, label, slug] in LENSES" :key="key" type="button" :aria-pressed="(pick('vung') ?? '') === key" @click="change('vung', key)"><img :src="photoOf(slug)" alt="" width="200" height="200"><span>{{ label }}</span></button></div>
    <div class="kieu-di" role="group" aria-label="Đi theo sở thích"><button v-for="theme in THEMES" :key="theme.key" type="button" class="hep" :aria-pressed="pick('kieu') === theme.key" @click="change('kieu', pick('kieu') === theme.key ? '' : theme.key)">{{ theme.label }}</button></div>
    <form class="loc" role="search" @submit.prevent="change('q', text.trim())">
      <label class="o tim">Tìm nơi đến<input v-model="text" type="search" placeholder="Sa Pa, hồ Lắk, bai sao"></label>
      <label class="o">Từ tháng<input type="month" :value="pick('thang') ?? ''" @change="change('thang', read($event))"></label>
      <label class="o">Số khách<input type="number" min="1" max="20" :value="pick('khach') ?? ''" @change="change('khach', read($event))"></label>
      <label class="o">Giá tối đa<select :value="pick('gia') ?? ''" @change="change('gia', read($event))"><option value="">Không giới hạn</option><option value="2000000">2 triệu</option><option value="3500000">3,5 triệu</option><option value="5000000">5 triệu</option></select></label>
      <label class="o">Số ngày<select :value="pick('ngay') ?? ''" @change="change('ngay', read($event))"><option value="">Bao lâu cũng được</option><option value="1">Trong ngày</option><option value="2">Tối đa 2 ngày</option><option value="3">Tối đa 3 ngày</option></select></label>
      <label class="o">Khởi hành từ<select :value="pick('tu') ?? ''" @change="change('tu', read($event))"><option value="">Đâu cũng được</option><option>Hà Nội</option><option>Đà Nẵng</option><option>TP. Hồ Chí Minh</option></select></label>
      <label class="o">Sức lực<select :value="pick('suc') ?? ''" @change="change('suc', read($event))"><option value="">Mức nào cũng được</option><option value="1">Nhẹ nhàng</option><option value="2">Vừa sức trở xuống</option></select></label>
      <label class="o">Xếp theo<select :value="pick('xep') ?? 'soon'" @change="change('xep', read($event))"><option value="soon">Sắp khởi hành</option><option value="price">Giá thấp trước</option><option value="days">Ngắn ngày trước</option><option value="rating">Điểm đánh giá</option></select></label>
    </form>
    <div class="hang giua duoi-loc">
      <p class="the-loc" aria-live="polite"><b v-if="data" class="hep">{{ data.total }} tour</b><button v-for="chip in chips" :key="chip.name" type="button" :aria-label="`Bỏ điều kiện ${chip.label}`" @click="clear(chip.name)">{{ chip.label }} <span aria-hidden="true">×</span></button><button v-if="chips.length > 1" type="button" class="lien-ket" @click="text = ''; router.push({ query: {} })">Bỏ hết</button></p>
      <div class="kieu-xem" role="group" aria-label="Kiểu xem"><button type="button" :aria-pressed="!onMap" @click="change('xem', '')">Áp phích</button><button type="button" :aria-pressed="onMap" @click="change('xem', 'ban-do')">Bản đồ</button></div>
    </div>
    <p v-if="error" class="tin loi">{{ errorText(error) }}</p>
    <p v-else-if="data?.total === 0" class="tin">Không có tour nào khớp. Thử bỏ bớt điều kiện, hoặc <NuxtLink to="/doan-rieng">gửi yêu cầu đoàn riêng</NuxtLink>.</p>
    <div v-if="onMap && data?.total" class="tren-ban-do">
      <ul><li v-for="tour in data.items" :key="tour.id"><button type="button" :class="{ nay: tour.id === at }" @click="at = tour.id"><img :src="photoOf(tour.slug)" alt="" width="90" height="66" loading="lazy"><span><b class="hep">{{ tour.title }}</b><small>{{ tour.days === 1 ? 'Trong ngày' : `${tour.days} ngày` }}, {{ formatVnd(tour.price) }}</small></span></button><NuxtLink v-if="tour.id === at" class="nut nho" :to="`/tour/${tour.slug}`">Xem lịch trình</NuxtLink></li></ul>
      <TerrainMap class="khung-ban-do" :pins="pins" :active="at" :journey="legs" caption :view="view" names clock hint="Kéo để xoay" @pick="at = $event" />
    </div>
    <div v-else class="ap-phich" :aria-busy="status === 'pending'"><TransitionGroup name="xep"><TourCard v-for="tour in data?.items" :key="tour.id" :tour="tour" /></TransitionGroup></div>
    <nav v-if="data && data.pages > 1 && !onMap" class="hang trang-so" aria-label="Phân trang">
      <button class="nut phu" type="button" :disabled="data.page <= 1" @click="router.push({ query: { ...route.query, trang: data.page - 1 } })">Trang trước</button>
      <span class="so">{{ data.page }} / {{ data.pages }}</span>
      <button class="nut phu" type="button" :disabled="data.page >= data.pages" @click="router.push({ query: { ...route.query, trang: data.page + 1 } })">Trang sau</button>
    </nav>
    <ClientOnly><section v-if="seen.length" class="vua-xem"><h2>Bạn vừa xem</h2><div class="ap-phich"><TourCard v-for="tour in seen" :key="tour.slug" :tour="tour" /></div></section></ClientOnly>
  </ScenePage>
</template>

<style scoped>
.duoi-loc { gap: 1rem; margin-bottom: 2rem; }
.the-loc { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; }
.the-loc b { margin-right: 0.4rem; font-size: 1.35rem; }
.the-loc button:not(.lien-ket) { padding: 0.4rem 0.8rem; border: 0; border-radius: 7px; background: var(--nhua); color: #fff; font: 700 1rem/1.2 var(--hep); cursor: pointer; }
.kieu-xem { display: flex; padding: 4px; border-radius: 9px; background: rgb(255 255 255 / 0.8); }
.kieu-xem button { padding: 0.5rem 1rem; border: 0; border-radius: 6px; background: none; color: inherit; font: 700 1.05rem/1.1 var(--hep); cursor: pointer; }
.kieu-xem [aria-pressed='true'] { background: var(--sac); color: #fff; }
.tren-ban-do { display: grid; grid-template-columns: 360px minmax(0, 1fr); gap: 1.4rem; }
.tren-ban-do ul { display: grid; align-content: start; gap: 0.5rem; max-height: min(78vh, 720px); margin: 0; padding: 0 0.4rem 0 0; overflow-y: auto; list-style: none; }
.tren-ban-do li button { display: grid; grid-template-columns: 90px 1fr; gap: 0.9rem; align-items: center; width: 100%; padding: 0.5rem; border: 0; border-radius: 11px; background: #fff; color: inherit; text-align: left; cursor: pointer; transition: box-shadow 0.2s; }
.tren-ban-do li button:hover, .tren-ban-do .nay { box-shadow: 0 0 0 3px var(--sac); }
.tren-ban-do img { width: 90px; height: 66px; border-radius: 7px; object-fit: cover; }
.tren-ban-do b { display: block; font-size: 1.1rem; line-height: 1.25; }
.tren-ban-do li .nut { width: 100%; margin-top: 0.4rem; }
.khung-ban-do { height: min(78vh, 720px); border-radius: 16px; background: linear-gradient(#d3eff0, #9fdbe0); }
@media (max-width: 860px) { .tren-ban-do { grid-template-columns: minmax(0, 1fr); } .khung-ban-do { grid-row: 1; height: 52vh; } .tren-ban-do ul { max-height: none; } }
.ong-kinh { position: relative; z-index: 2; display: flex; gap: clamp(0.8rem, 2.6vw, 2.2rem); overflow-x: auto; margin-top: -5.6rem; padding: 10px 6px 0; scrollbar-width: none; }
.ong-kinh button { flex: none; display: grid; justify-items: center; gap: 0.5rem; padding: 0; border: 0; background: none; color: inherit; font: 700 1.15rem/1.2 var(--hep); cursor: pointer; }
.ong-kinh img { width: clamp(84px, 9.5vw, 124px); height: auto; aspect-ratio: 1; border: 5px solid #fff; border-radius: 50%; object-fit: cover; box-shadow: 0 12px 20px -10px rgb(35 41 47 / 0.6); transition: transform 0.35s cubic-bezier(0.3, 1.7, 0.5, 1), border-color 0.2s; }
.ong-kinh button:hover img { transform: translateY(-5px) scale(1.04); }
.ong-kinh [aria-pressed='true'] img { border-color: var(--moc); }
.ong-kinh [aria-pressed='true'] { color: #b8271e; }
.kieu-di { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 2rem; }
.kieu-di button { padding: 0.6rem 1.1rem; border: 2px solid var(--sac); border-radius: 99px; background: none; color: inherit; font-size: 1.08rem; cursor: pointer; }
.kieu-di [aria-pressed='true'] { background: var(--sac); color: #fff; }
.loc { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.9rem; margin-block: 2rem 1.4rem; padding: 1.2rem 1.4rem 1.4rem; border-radius: 16px; background: #fff; box-shadow: 0 24px 40px -30px rgb(35 69 42 / 0.7); }
.xep-enter-active, .xep-move { transition: transform 0.45s cubic-bezier(0.2, 0.9, 0.3, 1), opacity 0.3s; }
.xep-enter-from { transform: translateY(36px); opacity: 0; }
.xep-leave-active { position: absolute; opacity: 0; }
.vua-xem { margin-top: 3.4rem; }
.vua-xem h2 { margin-bottom: 1.4rem; }
.trang-so { justify-content: center; margin-top: 2.6rem; }
@media (max-width: 960px) { .loc { grid-template-columns: 1fr 1fr; } .tim { grid-column: 1 / -1; } }
</style>
