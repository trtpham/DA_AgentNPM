<script setup lang="ts">
import { REGIONS, formatDay, formatVnd, today } from '@didau/rules';
import type { TourDetail } from '~/utils/types';

definePageMeta({ hero: 'sang' });
useHead({ title: 'So sánh tour' });
const route = useRoute();
const api = useApi();
const { toggle } = useCompare();
const slugs = computed(() => String(route.query.tour ?? '').split(',').filter(Boolean).slice(0, COMPARE_MAX));
const { data } = await useAsyncData('so-sanh', () => Promise.all(slugs.value.map((slug) => api<TourDetail>(`/tours/${slug}`).catch(() => null))), { watch: [slugs] });
const tours = computed(() => (data.value ?? []).filter((tour): tour is TourDetail => Boolean(tour)));
const month = Number(today().slice(5, 7));
const LEVELS = ['', 'Nhẹ nhàng', 'Vừa sức', 'Cần sức khỏe tốt'];
const RAIN = ['khô ráo', 'có mưa', 'mưa nhiều', 'mưa rất nhiều'];
/** Đêm trên đường không tính là đêm khách sạn. */
const nights = (tour: TourDetail) => tour.itinerary.filter((stop) => !/^(Về|Trên tàu)/.test(stop.stay)).length;
const least = (values: number[]) => values.findIndex((value) => value === Math.min(...values));
const ROWS: [string, (tour: TourDetail) => string, ((tour: TourDetail) => number)?][] = [
  ['Giá người lớn', (tour) => formatVnd(tour.price), (tour) => tour.price],
  ['Tính theo ngày', (tour) => `${formatVnd(Math.round(tour.price / tour.days / 1_000) * 1_000)} mỗi ngày`, (tour) => tour.price / tour.days],
  ['Thời gian', (tour) => (tour.days === 1 ? 'Trong ngày' : `${tour.days} ngày, ${nights(tour)} đêm nghỉ`)],
  ['Khởi hành', (tour) => `${tour.from}, cách ${tour.km.toLocaleString('vi-VN')} km`, (tour) => tour.km],
  ['Phương tiện', (tour) => tour.transport],
  ['Mức vận động', (tour) => LEVELS[tour.level]!, (tour) => tour.level],
  ['Khách chấm', (tour) => (tour.rating.count ? `${tour.rating.average.toFixed(1)} trên 5, ${tour.rating.count} đánh giá` : 'Chưa có đánh giá')],
  ['Chuyến gần nhất', (tour) => (tour.departures[0] ? `${formatDay(tour.departures[0].startDate)}, còn ${tour.departures[0].left} chỗ` : 'Chưa mở chuyến')],
  [`Thời tiết tháng ${month}`, (tour) => { const now = tour.weather?.[month - 1]; return now ? `${now.low}° đến ${now.high}°, ${RAIN[now.rain]}` : ''; }],
  ['Nên đi', (tour) => { const seasons = placeOf(tour.slug).seasons.flatMap(([months]) => months); return seasons.length ? `Tháng ${[...new Set(seasons)].sort((a, b) => a - b).join(', ')}` : ''; }],
];
const drop = (tour: TourDetail) => {
  toggle(tour.slug, tour.title);
  navigateTo({ path: '/so-sanh', query: { tour: slugs.value.filter((slug) => slug !== tour.slug).join(',') } });
};
</script>

<template>
  <ScenePage slug="quy-nhon" title="Đặt cạnh nhau" lead="Ô có chấm đỏ là tour rẻ hơn, gần hơn hoặc nhẹ hơn.">
    <p v-if="tours.length < 2" class="tin">Cần ít nhất hai tour. Ở <NuxtLink to="/tour">danh sách tour</NuxtLink>, bấm So sánh dưới mỗi tấm áp phích.</p>
    <div v-if="tours.length" class="cuon"><table :style="{ '--cot': tours.length }">
      <thead><tr><td /><th v-for="tour in tours" :key="tour.slug" scope="col"><NuxtLink :to="`/tour/${tour.slug}`" class="hinh"><img :src="photoOf(tour.slug)" alt="" width="600" height="380"><b>{{ placeOf(tour.slug, tour.title).name }}</b></NuxtLink><span>{{ tour.title }}</span><button type="button" class="lien-ket" @click="drop(tour)">Bỏ khỏi bảng</button></th></tr></thead>
      <tbody>
        <tr v-for="[label, read, rank] in ROWS" :key="label"><th scope="row">{{ label }}</th><td v-for="(tour, index) in tours" :key="tour.slug" :class="{ hon: rank && tours.length > 1 && least(tours.map(rank)) === index && new Set(tours.map(rank)).size > 1 }">{{ read(tour) }}</td></tr>
        <tr><th scope="row">Điểm hay</th><td v-for="tour in tours" :key="tour.slug"><ul><li v-for="item in tour.highlights" :key="item">{{ item }}</li></ul></td></tr>
        <tr><th scope="row">Vùng</th><td v-for="tour in tours" :key="tour.slug">{{ REGIONS[tour.region] }}</td></tr>
        <tr><td /><td v-for="tour in tours" :key="tour.slug"><NuxtLink class="nut" :to="`/tour/${tour.slug}#dat`">Chọn ngày đi</NuxtLink></td></tr>
      </tbody>
    </table></div>
  </ScenePage>
</template>

<style scoped>
.cuon { overflow-x: auto; }
table { width: 100%; min-width: calc(150px + var(--cot) * 210px); border-collapse: separate; border-spacing: 0; table-layout: fixed; }
thead td, tbody th { width: 170px; }
thead th { padding: 0 0.6rem 1rem; text-align: left; vertical-align: top; }
thead span { display: block; margin: 0.7rem 0 0.2rem; font: 700 1.3rem/1.25 var(--hep); }
.hinh { position: relative; display: block; overflow: hidden; border-radius: 12px; }
.hinh img { width: 100%; height: 190px; object-fit: cover; }
.hinh b { position: absolute; inset: 0.8rem 0 auto; color: #fff; font: 400 1.7rem/1.2 var(--ap); text-align: center; text-shadow: 0 1px 12px rgb(20 30 50 / 0.4); }
tbody tr:nth-child(odd) > * { background: rgb(255 255 255 / 0.75); }
tbody th { padding: 0.9rem 1rem; color: var(--nhua-nhat); font-weight: 400; text-align: left; vertical-align: top; }
tbody td { padding: 0.9rem 0.8rem; vertical-align: top; font-weight: 700; }
.hon::before { content: ''; display: inline-block; width: 10px; height: 10px; margin-right: 0.45rem; border-radius: 50%; background: var(--moc); }
ul { display: grid; gap: 0.3rem; margin: 0; padding-left: 1.1rem; font-weight: 400; }
</style>
