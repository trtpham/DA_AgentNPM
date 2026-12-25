<script setup lang="ts">
import { REGIONS, addDays, formatDay, formatVnd, today } from '@didau/rules';
import type { Region } from '~/utils/types';

definePageMeta({ layout: 'ops', middleware: 'ops' });
useHead({ title: 'Báo cáo' });
interface Row { title: string; region: Region; trips: number; guests: number; revenue: number; owed: number; fees: number; cancelled: number; filled: number }
const range = reactive({ from: addDays(today(), -30), to: addDays(today(), 30) });
const QUICK: [string, string, string][] = [['30 ngày qua', addDays(today(), -30), today()], ['90 ngày qua', addDays(today(), -90), today()], ['30 ngày tới', today(), addDays(today(), 30)], ['Cả hai chiều', addDays(today(), -60), addDays(today(), 90)]];
const { data, status } = await useLoad<{ rows: Row[] }>('ops-report', '/ops/report', () => ({ ...range }));
const rows = computed(() => data.value?.rows ?? []);
const sum = (key: 'trips' | 'guests' | 'revenue' | 'owed' | 'fees' | 'cancelled') => rows.value.reduce((total, row) => total + row[key], 0);
const best = computed(() => Math.max(1, ...rows.value.map((row) => row.revenue)));
const save = () => saveFile(`bao-cao-${range.from}-${range.to}.csv`, csvOf([['Tour', 'Vùng', 'Số chuyến', 'Khách', 'Tiền thu', 'Còn phải thu', 'Phí hủy', 'Lượt hủy', 'Kín chỗ (%)'], ...rows.value.map((row) => [row.title, REGIONS[row.region], row.trips, row.guests, row.revenue, row.owed, row.fees, row.cancelled, Math.round(row.filled * 100)])]), 'text/csv');
</script>

<template>
  <div class="cot">
    <div class="hang giua"><h1>Báo cáo</h1><button class="nut phu" type="button" :disabled="!rows.length" @click="save">Tải CSV</button></div>
    <div class="hang loc"><label class="o">Khởi hành từ<input v-model="range.from" type="date" :max="range.to"></label><label class="o">Đến<input v-model="range.to" type="date" :min="range.from"></label><button v-for="[label, from, to] in QUICK" :key="label" type="button" class="nut phu nho" @click="Object.assign(range, { from, to })">{{ label }}</button></div>
    <dl class="tong-so" :aria-busy="status === 'pending'">
      <div><dt>Tiền thu</dt><dd class="hep so">{{ formatVnd(sum('revenue')) }}</dd></div><div><dt>Còn phải thu</dt><dd class="hep so">{{ formatVnd(sum('owed')) }}</dd></div><div><dt>Khách</dt><dd class="hep so">{{ sum('guests') }}</dd></div><div><dt>Chuyến</dt><dd class="hep so">{{ sum('trips') }}</dd></div><div><dt>Lượt hủy</dt><dd class="hep so">{{ sum('cancelled') }}</dd></div>
    </dl>
    <p v-if="!rows.length" class="tin">Không có chuyến nào khởi hành từ {{ formatDay(range.from) }} đến {{ formatDay(range.to) }}.</p>
    <div v-else class="bang cuon"><table>
      <thead><tr><th>Tour</th><th>Vùng</th><th class="phai">Chuyến</th><th class="phai">Khách</th><th>Kín chỗ</th><th>Tiền thu</th><th class="phai">Còn phải thu</th><th class="phai">Phí hủy</th></tr></thead>
      <tbody><tr v-for="row in rows" :key="row.title"><td><b>{{ row.title }}</b></td><td>{{ REGIONS[row.region] }}</td><td class="phai so">{{ row.trips }}</td><td class="phai so">{{ row.guests }}</td><td class="so"><span class="thuoc"><i :style="{ width: `${Math.min(100, row.filled * 100)}%` }" /></span>{{ Math.round(row.filled * 100) }}%</td><td class="so tien"><i :style="{ width: `${(row.revenue / best) * 100}%` }" /><span>{{ formatVnd(row.revenue) }}</span></td><td class="phai so">{{ formatVnd(row.owed) }}</td><td class="phai so">{{ formatVnd(row.fees) }}</td></tr></tbody>
    </table></div>
  </div>
</template>

<style scoped>
.cot { display: grid; gap: 1.3rem; }
.loc { align-items: end; gap: 0.7rem; }
.tong-so { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 1rem; margin: 0; }
.tong-so div { padding: 1rem 1.2rem; border-radius: 10px; background: #fff; }
dt { color: var(--nhua-nhat); }
dd { margin: 0; font-size: 1.6rem; }
.cuon { overflow-x: auto; }
.thuoc { display: inline-block; width: 70px; height: 9px; margin-right: 0.6rem; border-radius: 5px; background: #dbe3e6; vertical-align: 1px; }
.thuoc i { display: block; height: 100%; border-radius: 5px; background: var(--rung); }
.tien { position: relative; min-width: 190px; }
.tien i { position: absolute; inset: 8px auto 8px 0; border-radius: 0 4px 4px 0; background: #cfe6ec; }
.tien span { position: relative; padding-left: 0.5rem; }
</style>
