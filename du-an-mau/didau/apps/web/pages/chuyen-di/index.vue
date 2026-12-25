<script setup lang="ts">
import { type BookingStatus, daysBetween, formatDay, formatVnd, today } from '@didau/rules';
import type { Paged, Party } from '~/utils/types';

definePageMeta({ middleware: 'auth', hero: 'sang' });
useHead({ title: 'Chuyến đi của tôi' });
interface Row { code: string; status: BookingStatus; startDate: string; days: number; party: Party; total: number; paid: number; tour: { title: string; slug: string; place: string; km: number }; holdUntil: string | null }
const { data, error } = await useLoad<Paged<Row>>('my-bookings', '/bookings?size=50');
const live = computed(() => (data.value?.items ?? []).filter((row) => ['held', 'deposited', 'paid'].includes(row.status)).sort((a, b) => a.startDate.localeCompare(b.startDate)));
const past = computed(() => (data.value?.items ?? []).filter((row) => !['held', 'deposited', 'paid'].includes(row.status)));
const count = (row: Row) => row.party.adult + (row.party.child ?? 0) + (row.party.infant ?? 0);
const until = (row: Row) => daysBetween(today(), row.startDate);
const finished = computed(() => past.value.filter((row) => row.status === 'completed').map((row) => ({ slug: row.tour.slug, days: row.days, km: row.tour.km })));
</script>

<template>
  <ScenePage slug="phu-quoc" title="Chuyến đi của tôi" lead="Vé, lịch và những nơi đã đi qua.">
    <p v-if="error" class="tin loi">{{ errorText(error) }}</p>
    <div v-else-if="!live.length && !past.length" class="trong"><p>Bạn chưa đặt chuyến nào.</p><NuxtLink class="nut" to="/tour">Chọn tour</NuxtLink></div>
    <section v-if="live.length">
      <NuxtLink v-for="row in live" :key="row.code" :to="row.status === 'held' ? `/dat-cho/${row.code}` : `/chuyen-di/${row.code}`" class="ve">
        <NuxtImg :src="photoOf(row.tour.slug)" alt="" width="800" height="500" />
        <div><h2>{{ row.tour.title }}</h2><p>{{ formatDay(row.startDate) }}, {{ row.days }} ngày, {{ count(row) }} khách</p><p class="hang"><StatusTag :status="row.status" /><span class="mo">Mã {{ row.code }}</span></p></div>
        <div class="phai"><MileStone small :km="until(row)" label="Còn" unit="Ngày" /><p v-if="row.paid < row.total" class="no">Còn {{ formatVnd(row.total - row.paid) }}</p></div>
      </NuxtLink>
    </section>
    <JourneyMap :done="finished" :planned="live.map((row) => row.tour.slug)" />
    <section v-if="past.length" class="cu">
      <h2>Đã qua</h2>
      <div class="cuon"><table>
        <thead><tr><th>Mã</th><th>Tour</th><th>Ngày đi</th><th>Khách</th><th>Tình trạng</th><th /></tr></thead>
        <tbody><tr v-for="row in past" :key="row.code"><td><NuxtLink :to="`/chuyen-di/${row.code}`">{{ row.code }}</NuxtLink></td><td>{{ row.tour.title }}</td><td class="so">{{ formatDay(row.startDate) }}</td><td>{{ count(row) }}</td><td><StatusTag :status="row.status" /></td><td><NuxtLink :to="`/tour/${row.tour.slug}#dat`">Đặt lại</NuxtLink></td></tr></tbody>
      </table></div>
    </section>
  </ScenePage>
</template>

<style scoped>
section { display: grid; gap: 1rem; margin-top: 1.8rem; }
.trong { display: grid; justify-items: start; gap: 1rem; margin-top: 1.5rem; }
.ve { display: grid; grid-template-columns: 220px 1fr auto; gap: 1.5rem; align-items: center; padding-right: 1.5rem; overflow: hidden; border-radius: 10px; background: #fff; text-decoration: none; }
.ve img { width: 100%; height: 150px; object-fit: cover; }
.ve > div { display: grid; gap: 0.5rem; padding-block: 1rem; }
.ve:hover h2 { text-decoration: underline; text-decoration-color: var(--moc); text-underline-offset: 5px; }
.ve .phai { justify-items: end; }
.no { color: var(--moc); font-weight: 700; }
.cu { margin-top: 3rem; }
.cuon { overflow-x: auto; }
@media (max-width: 720px) { .ve { grid-template-columns: 1fr auto; padding: 0 1rem 0; } .ve img { grid-column: 1 / -1; width: calc(100% + 2rem); max-width: none; margin-inline: -1rem; } }
</style>
