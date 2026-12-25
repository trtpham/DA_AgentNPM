<script setup lang="ts">
import { formatDay, formatVnd } from '@didau/rules';
import type { TourCard } from '~/utils/types';

/** Bảng giờ khởi hành lật chữ như ở nhà ga. */
const props = defineProps<{ tours: TourCard[] }>();
const ROWS = 6;
const WIDE = 12;
const LETTERS = 'AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY';
const rows = computed(() => props.tours.flatMap((tour) => tour.next.map((item) => ({ item, tour }))).filter(({ item }) => item.status === 'confirmed' && item.left > 0).sort((a, b) => a.item.startDate.localeCompare(b.item.startDate)).slice(0, ROWS * 2));
const page = ref(0);
const pages = computed(() => Math.max(1, Math.ceil(rows.value.length / ROWS)));
const shown = computed(() => rows.value.slice(page.value * ROWS, page.value * ROWS + ROWS).map(({ item, tour }) => ({ key: item.id, slug: tour.slug, title: tour.title, left: item.left, price: item.price, text: { day: formatDay(item.startDate).slice(0, 5), name: placeOf(tour.slug, tour.title).name.toUpperCase().slice(0, WIDE).padEnd(WIDE), days: `${tour.days}N`, seats: String(item.left).padStart(2) } })));
const faces = ref<Record<'day' | 'name' | 'days' | 'seats', string>[]>(shown.value.map((row) => ({ ...row.text })));

const root = useTemplateRef<HTMLElement>('root');
const calm = usePreferredReducedMotion();
const seen = useElementVisibility(root, { threshold: 0.35 });
const hover = ref(false);
/** Mỗi ô quay vài chữ rồi dừng, ô bên trái dừng trước. */
const { pause, resume } = useIntervalFn(() => {
  tick += 1;
  let busy = false;
  faces.value = shown.value.map((row, line) => Object.fromEntries(Object.entries(row.text).map(([name, text], column) => [name, [...text].map((char, i) => {
    const stop = 3 + line * 3 + column * 4 + i;
    if (tick >= stop) return char;
    busy = true;
    return char === ' ' && tick < stop - 5 ? ' ' : LETTERS[(tick * 7 + i * 5 + line * 11) % LETTERS.length]!;
  }).join('')])) as (typeof faces.value)[number]);
  if (!busy) pause();
}, 55, { immediate: false });
let tick = 0;
const flip = () => {
  if (calm.value === 'reduce') {
    faces.value = shown.value.map((row) => ({ ...row.text }));
    return;
  }
  tick = 0;
  resume();
};
watch(seen, (value) => { if (value) flip(); });
useIntervalFn(() => {
  if (!seen.value || hover.value || pages.value < 2) return;
  page.value = (page.value + 1) % pages.value;
  flip();
}, 9_000);
</script>

<template>
  <div ref="root" class="bang-gio" @pointerenter="hover = true" @pointerleave="hover = false" @focusin="hover = true" @focusout="hover = false">
    <div class="dau hep" aria-hidden="true"><span>Ngày</span><span>Nơi đến</span><span class="ng">Đi</span><span>Còn chỗ</span><span class="tien">Giá từ</span></div>
    <NuxtLink v-for="(row, line) in shown" :key="line" :to="`/tour/${row.slug}?chuyen=${row.key}`" class="dong" :aria-label="`${row.title}, ngày ${row.text.day}, còn ${row.left} chỗ, ${formatVnd(row.price)}`">
      <span v-for="name in (['day', 'name', 'days', 'seats'] as const)" :key="name" class="o-lat" :class="[name, { it: name === 'seats' && row.left <= 5 }]" aria-hidden="true"><i v-for="(char, i) in faces[line]?.[name] ?? ''" :key="i">{{ char }}</i></span>
      <span class="tien so" aria-hidden="true">{{ formatVnd(row.price) }}</span>
    </NuxtLink>
  </div>
</template>

<style scoped>
.bang-gio { padding: 1.4rem 1.6rem 1.6rem; border: 6px solid #11161a; border-radius: 14px; background: #1c2227; box-shadow: inset 0 0 0 2px #39434b, 0 26px 50px -20px rgb(17 22 26 / 0.7); color: #fff; }
.dau, .dong { display: grid; grid-template-columns: 11rem minmax(0, 1fr) 5.4rem 6rem 8.500rem; gap: 1.3rem; align-items: center; }
.dau { padding-bottom: 0.7rem; color: var(--vach); font-size: 1.1rem; }
.dong { padding: 0.32rem 0; text-decoration: none; }
.dong:hover .o-lat i { background: linear-gradient(#4b5761 49%, #11161a 49% 51%, #3d4851 51%); }
.o-lat { display: flex; gap: 3px; }
.o-lat i { display: grid; place-items: center; width: 1.9rem; height: 2.7rem; border-radius: 4px; background: linear-gradient(#36414a 49%, #11161a 49% 51%, #2b343b 51%); font: 700 1.75rem/1 var(--hep); font-style: normal; white-space: pre; }
.it i { color: #ff8a7f; }
.tien { font: 700 1.35rem/1 var(--hep); text-align: right; }
@media (max-width: 1080px) { .dau, .dong { grid-template-columns: 9rem minmax(0, 1fr) 4rem; } .ng, .days, .tien { display: none; } .dau span:nth-child(4), .seats { justify-self: end; } }
@media (max-width: 680px) {
  .bang-gio { margin-inline: -0.4rem; padding: 0.9rem 0.7rem; }
  .dau, .dong { grid-template-columns: auto minmax(0, 1fr) auto; gap: 0.6rem; }
  .o-lat { gap: 1.5px; }
  .o-lat i { width: 1.02rem; height: 1.75rem; border-radius: 2px; font-size: 1.12rem; }
  .dau { font-size: 0.95rem; }
}
</style>
