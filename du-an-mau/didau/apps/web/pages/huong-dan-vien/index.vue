<script setup lang="ts">
import { type DepartureStatus, addDays, formatDay, today, weekday } from '@didau/rules';

definePageMeta({ middleware: 'guide' });
useHead({ title: 'Chuyến của tôi' });
interface Row { _id: string; startDate: string; days: number; paidSeats: number; status: DepartureStatus; pickup: string; tour: { title: string; slug: string; place: string } }
const { data, error } = await useLoad<Row[]>('trips', '/trips');
const next = computed(() => (data.value ?? []).filter((row) => addDays(row.startDate, row.days) > today()).sort((a, b) => a.startDate.localeCompare(b.startDate)));
const past = computed(() => (data.value ?? []).filter((row) => addDays(row.startDate, row.days) <= today()));
</script>

<template>
  <div class="rong trang">
    <h1>Chuyến của tôi</h1>
    <p v-if="error" class="tin loi">{{ errorText(error) }}</p>
    <p v-else-if="!next.length" class="tin">Chưa có chuyến nào sắp tới. Điều hành sẽ báo khi bạn được phân công.</p>
    <NuxtLink v-for="row in next" :key="row._id" :to="`/huong-dan-vien/${row._id}`" class="bang dong">
      <MileStone small :km="Number(row.startDate.slice(8))" :label="`Tháng ${Number(row.startDate.slice(5, 7))}`" unit="Ngày" />
      <div><h2>{{ row.tour.title }}</h2><p>{{ weekday(row.startDate) }}, {{ row.days }} ngày. Đón tại {{ row.pickup }}</p></div>
      <div class="phai"><StatusTag of="departure" :status="row.status" /><p>{{ row.paidSeats }} khách</p></div>
    </NuxtLink>
    <section v-if="past.length"><h2>Đã dẫn</h2><ul><li v-for="row in past" :key="row._id"><NuxtLink :to="`/huong-dan-vien/${row._id}`">{{ row.tour.title }}</NuxtLink>, {{ formatDay(row.startDate) }}, {{ row.paidSeats }} khách</li></ul></section>
  </div>
</template>

<style scoped>
.trang { display: grid; gap: 1.1rem; }
.dong { display: grid; grid-template-columns: auto 1fr auto; gap: 1.4rem; align-items: center; text-decoration: none; }
.dong:hover h2 { text-decoration: underline; text-decoration-color: var(--moc); text-underline-offset: 5px; }
section { margin-top: 1.6rem; }
@media (max-width: 600px) { .dong { grid-template-columns: auto 1fr; } .dong .phai { grid-column: 1 / -1; display: flex; gap: 1rem; } }
</style>
