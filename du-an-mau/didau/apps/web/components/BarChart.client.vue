<script setup lang="ts">
import { BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js';
import { Bar } from 'vue-chartjs';

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip);
const props = defineProps<{ labels: string[]; values: number[]; color: string; unit: string; horizontal?: boolean; label: string }>();
const font = { family: 'Lato', size: 14 };
const short = (value: number) => (Math.abs(value) >= 1_000_000 ? `${Math.round(value / 1_000_000).toLocaleString('vi-VN')} triệu` : value.toLocaleString('vi-VN'));
const quiet = { grid: { display: false }, border: { display: false }, ticks: { font, color: '#23292f' } };
const scale = { grid: { color: '#e3e9ec' }, border: { display: false }, ticks: { font, color: '#59636d', maxTicksLimit: 5, callback: (value: string | number) => short(Number(value)) } };
const data = computed(() => ({ labels: props.labels, datasets: [{ data: props.values, backgroundColor: props.color, borderRadius: 4, maxBarThickness: 38 }] }));
const options = computed(() => ({
  indexAxis: props.horizontal ? ('y' as const) : ('x' as const),
  maintainAspectRatio: false,
  scales: { x: props.horizontal ? scale : quiet, y: props.horizontal ? quiet : scale },
  plugins: { tooltip: { bodyFont: font, titleFont: font, displayColors: false, callbacks: { label: (item: { raw: unknown }) => `${Number(item.raw).toLocaleString('vi-VN')} ${props.unit}` } } },
}));
</script>

<template><div class="khung"><Bar :data="data" :options="options" :aria-label="label" /></div></template>

<style scoped>.khung { position: relative; height: 270px; }</style>
