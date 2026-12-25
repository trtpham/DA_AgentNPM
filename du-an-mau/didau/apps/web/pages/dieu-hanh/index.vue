<script setup lang="ts">
import { REGIONS, formatDay, formatVnd } from '@didau/rules';
import type { OpsDeparture } from '~/utils/types';

definePageMeta({ layout: 'ops', middleware: 'ops' });
useHead({ title: 'Điều hành' });
interface Dashboard { months: { month: string; revenue: number; guests: number }[]; byRegion: { region: keyof typeof REGIONS; revenue: number }[]; upcoming: OpsDeparture[]; risk: number; requests: number; reviews: number; noGuide: number; talks: number; owed: number }
const { data, error } = await useLoad<Dashboard>('dashboard', '/ops/dashboard');
const todo = computed(() => data.value ? [
  { count: data.value.noGuide, text: 'chuyến chắc chắn đi chưa có hướng dẫn viên', to: '/dieu-hanh/lich' },
  { count: data.value.risk, text: 'chuyến trong 10 ngày tới chưa đủ khách', to: '/dieu-hanh/lich' },
  { count: data.value.talks, text: 'tin nhắn của khách chờ trả lời', to: '/dieu-hanh/tin-nhan' },
  { count: data.value.requests, text: 'yêu cầu đoàn riêng chờ báo giá', to: '/dieu-hanh/bao-gia' },
  { count: data.value.reviews, text: 'đánh giá chờ duyệt', to: '/dieu-hanh/danh-gia' },
].filter((item) => item.count > 0) : []);
const regions = computed(() => [...(data.value?.byRegion ?? [])].sort((a, b) => b.revenue - a.revenue));
</script>

<template>
  <div class="cot">
    <h1>Hôm nay cần làm</h1>
    <p v-if="error" class="tin loi">{{ errorText(error) }}</p>
    <template v-if="data">
      <p v-if="!todo.length" class="tin tot">Không còn việc nào đang chờ.</p>
      <div class="viec"><NuxtLink v-for="item in todo" :key="item.text" :to="item.to"><b class="hep">{{ item.count }}</b><span>{{ item.text }}</span></NuxtLink></div>
      <div class="hai">
        <section class="bang"><h2>Tiền thu theo tháng</h2><BarChart :labels="data.months.map((row) => `T${Number(row.month.slice(5))}`)" :values="data.months.map((row) => row.revenue)" color="#17687f" unit="đ" label="Biểu đồ tiền thu theo tháng" /><p class="mo">Khách còn phải trả {{ formatVnd(data.owed) }} cho các chuyến đã cọc.</p></section>
        <section class="bang"><h2>Tiền thu theo vùng</h2><BarChart horizontal :labels="regions.map((row) => REGIONS[row.region])" :values="regions.map((row) => row.revenue)" color="#24503a" unit="đ" label="Biểu đồ tiền thu theo vùng" /></section>
      </div>
      <section class="bang">
        <h2>Sắp khởi hành</h2>
        <div class="cuon"><table>
          <thead><tr><th>Ngày</th><th>Tour</th><th>Khách</th><th>Hướng dẫn viên</th><th>Tình trạng</th></tr></thead>
          <tbody><tr v-for="row in data.upcoming" :key="row._id"><td class="so">{{ formatDay(row.startDate) }}</td><td><NuxtLink :to="`/huong-dan-vien/${row._id}`">{{ row.tour.title }}</NuxtLink></td><td class="so">{{ row.paidSeats }} / {{ row.seats }}</td><td>{{ row.guide?.name ?? 'Chưa phân công' }}</td><td><StatusTag of="departure" :status="row.status" /></td></tr></tbody>
        </table></div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.cot { display: grid; gap: 1.6rem; }
.viec { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
.viec a { display: grid; grid-template-columns: auto 1fr; gap: 1rem; align-items: center; padding: 1rem 1.2rem; border-radius: 10px; background: var(--vach); text-decoration: none; }
.viec a:hover { background: #ffd673; }
.viec b { font-size: 2.6rem; }
.hai { display: grid; grid-template-columns: 1.3fr 1fr; gap: 1.6rem; }
section { display: grid; gap: 0.9rem; min-width: 0; align-content: start; }
.cuon { overflow-x: auto; }
@media (max-width: 1000px) { .hai { grid-template-columns: minmax(0, 1fr); } }
</style>
