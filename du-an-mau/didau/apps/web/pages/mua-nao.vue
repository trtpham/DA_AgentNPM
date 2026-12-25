<script setup lang="ts">
import { REGIONS, formatVnd, today } from '@didau/rules';
import type { PlaceRow, Region } from '~/utils/types';

definePageMeta({ hero: 'toi' });
useHead({ title: 'Mùa nào đi đâu' });
const { data } = await useLoad<PlaceRow[]>('noi', '/places');
const route = useRoute();
const router = useRouter();
const month = computed({ get: () => Math.min(12, Math.max(1, Number(route.query.thang) || Number(today().slice(5, 7)))), set: (value) => router.replace({ query: { ...route.query, thang: value } }) });
const region = ref<Region | ''>('');
const RAIN = ['khô ráo', 'có mưa', 'mưa nhiều', 'mưa rất nhiều'];
const rows = computed(() => (data.value ?? []).filter((place) => !region.value || place.region === region.value).map((place) => {
  const info = placeOf(place.slug, place.title);
  return { ...place, name: info.name, months: Array.from({ length: 12 }, (_, index) => ({ why: info.seasons.find(([list]) => list.includes(index + 1))?.[1] ?? null, sky: place.weather[index] })) };
}));
const best = computed(() => rows.value.filter((place) => place.months[month.value - 1]!.why));
const groups = computed(() => (Object.keys(REGIONS) as Region[]).map((key) => ({ key, label: REGIONS[key], places: rows.value.filter((place) => place.region === key) })).filter((group) => group.places.length));
/** Tháng chọn nằm ở năm nay hay năm sau, để đường dẫn sang trang tour lọc đúng. */
const when = computed(() => { const now = today(); const year = Number(now.slice(0, 4)) + (month.value < Number(now.slice(5, 7)) ? 1 : 0); return `${year}-${String(month.value).padStart(2, '0')}`; });
</script>

<template>
  <ScenePage slug="ha-giang" kind="dai" :strip="['mu-cang-chai', 'phu-quoc', 'ha-giang', 'tram-chim', 'da-lat']" title="Mùa nào đi đâu" lead="Mỗi hàng một nơi, mỗi cột một tháng. Ô tô màu là lúc nơi đó đẹp nhất.">
    <div class="hang loc-vung" role="group" aria-label="Chọn vùng"><button type="button" class="the" :aria-pressed="region === ''" @click="region = ''">Cả nước</button><button v-for="(label, key) in REGIONS" :key="key" type="button" class="the" :aria-pressed="region === key" @click="region = key">{{ label }}</button></div>
    <div class="cuon">
      <table class="lich-mua">
        <thead><tr><th scope="col"><span class="an-chu">Nơi đến</span></th><th v-for="index in 12" :key="index" scope="col"><button type="button" :aria-pressed="index === month" :aria-label="`Xem tháng ${index}`" @click="month = index">{{ index }}</button></th></tr></thead>
        <tbody v-for="group in groups" :key="group.key">
          <tr class="ten-vung"><th colspan="13" scope="colgroup">{{ group.label }}</th></tr>
          <tr v-for="place in group.places" :key="place.slug" :style="toneOf(place.slug)"><th scope="row"><NuxtLink :to="`/tour/${place.slug}`">{{ place.name }}</NuxtLink></th><td v-for="(cell, index) in place.months" :key="index" :class="{ dep: cell.why, nay: index + 1 === month }"><span :title="`${place.name}, tháng ${index + 1}: ${cell.why ?? 'không phải mùa đẹp nhất'}${cell.sky ? `. ${cell.sky.low}° đến ${cell.sky.high}°, ${RAIN[cell.sky.rain]}` : ''}`"><i v-if="cell.sky" class="so">{{ cell.sky.high }}°</i></span></td></tr>
        </tbody>
      </table>
    </div>
    <p class="mo">Số trong ô là nhiệt độ cao nhất trong ngày, gần đúng. Rê chuột lên ô để đọc lý do.</p>
    <section class="goi-y">
      <h2 class="de">Tháng {{ month }}, {{ best.length ? `${best.length} nơi đang vào mùa` : 'chưa nơi nào vào mùa đẹp nhất' }}</h2>
      <div class="the-mua"><NuxtLink v-for="place in best" :key="place.slug" :to="{ path: `/tour/${place.slug}`, query: { thang: when } }"><img :src="photoOf(place.slug)" alt="" width="400" height="260" loading="lazy"><div><b class="hep">{{ place.name }}</b><p>{{ place.months[month - 1]!.why }}.</p><p class="mo">{{ place.days }} ngày, từ {{ formatVnd(place.price) }}</p></div></NuxtLink></div>
      <NuxtLink class="nut" :to="{ path: '/tour', query: { thang: when } }">Xem chuyến khởi hành từ tháng {{ month }}</NuxtLink>
    </section>
  </ScenePage>
</template>

<style scoped>
.loc-vung { margin-bottom: 1.6rem; }
.the { padding: 0.55rem 1.1rem; border: 0; border-radius: 8px; background: #fff; color: inherit; font: 700 1.1rem/1.1 var(--hep); cursor: pointer; }
.the[aria-pressed='true'] { background: var(--sac); color: #fff; }
.cuon { overflow-x: auto; margin-bottom: 0.8rem; padding: 0.6rem 1rem 1.2rem; border-radius: 16px; background: #fff; }
.lich-mua { min-width: 760px; border-collapse: separate; border-spacing: 3px; table-layout: fixed; }
th, td { padding: 0; border: 0; vertical-align: middle; }
th[scope='row'] { font-size: 1.1rem; }
th[scope='row'] a { text-decoration: none; }
th[scope='row'] a:hover { text-decoration: underline; }
thead th:first-child { width: 150px; }
thead button { width: 100%; padding: 0.55rem 0; border: 0; border-radius: 7px; background: none; color: inherit; font: 700 1.15rem/1 var(--hep); cursor: pointer; }
thead button:hover { background: var(--nen); }
thead [aria-pressed='true'], thead [aria-pressed='true']:hover { background: var(--moc); color: #fff; }
.ten-vung th { padding: 1.1rem 0 0.3rem; color: var(--nhua-nhat); font: 400 1rem/1.2 Lato, sans-serif; }
td span { display: grid; place-items: center; height: 30px; border-radius: 6px; background: #eef2f3; color: #7a868f; font-size: 0.86rem; }
td i { font-style: normal; }
.dep span { background: var(--sac); color: #fff; }
.nay span { outline: 2px solid var(--moc); outline-offset: 1px; }
.goi-y { margin-top: 3.4rem; }
.the-mua { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr)); gap: 1.3rem; margin: 1.3rem 0 2rem; }
.the-mua a { overflow: hidden; border-radius: 14px; background: #fff; text-decoration: none; transition: transform 0.3s cubic-bezier(0.3, 1.5, 0.5, 1); }
.the-mua a:hover { transform: translateY(-4px); }
.the-mua img { width: 100%; height: 150px; object-fit: cover; }
.the-mua a > div { padding: 0.9rem 1.1rem 1.1rem; }
.the-mua b { font-size: 1.35rem; }
</style>
