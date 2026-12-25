<script setup lang="ts">
import { formatDay, formatVnd } from '@didau/rules';

definePageMeta({ layout: 'ops', middleware: 'ops' });
useHead({ title: 'Báo giá đoàn' });
interface Row { _id: string; name: string; phone: string; email: string; destination: string; startDate: string; days: number; guests: number; budget: number; note: string; status: 'new' | 'quoted' | 'accepted' | 'declined'; price: number | null; reply: string }
const api = useApi();
const { run } = useNotes();
const { data, refresh } = await useLoad<Row[]>('ops-requests', '/ops/requests');
const rows = computed(() => [...(data.value ?? [])].sort((a, b) => Number(b.status === 'new') - Number(a.status === 'new')));
const STATES = { new: 'Chờ báo giá', quoted: 'Đã báo giá', accepted: 'Khách đã nhận', declined: 'Khách từ chối' };
const active = ref<string | null>(null);
const form = reactive({ price: 0, reply: '' });
const open = (row: Row) => {
  active.value = row._id;
  form.price = row.budget;
  form.reply = `Giá gồm xe đưa đón, ${row.days - 1} đêm khách sạn 3 sao, các bữa ăn theo lịch trình, vé tham quan, hướng dẫn viên và bảo hiểm.`;
};
const send = async () => {
  if (!(await run(() => api(`/ops/requests/${active.value}/quote`, { method: 'POST', body: form }), 'Đã gửi báo giá qua email'))) return;
  active.value = null;
  await refresh();
};
</script>

<template>
  <div class="cot">
    <h1>Báo giá đoàn</h1>
    <p v-if="!rows.length" class="mo">Chưa có yêu cầu nào.</p>
    <article v-for="row in rows" :key="row._id" class="bang cot">
      <div class="hang giua"><h2>{{ row.destination }}</h2><span class="nhan" :class="{ vang: row.status === 'new', bien: row.status === 'quoted', xanh: row.status === 'accepted' }">{{ STATES[row.status] }}</span></div>
      <p>{{ row.guests }} khách, {{ row.days }} ngày, dự kiến {{ formatDay(row.startDate) }}<template v-if="row.budget">, ngân sách {{ formatVnd(row.budget) }} cả đoàn</template>. {{ row.note }}</p>
      <p class="mo">{{ row.name }}, {{ row.phone }}, {{ row.email }}</p>
      <p v-if="row.price" class="tin tot">Đã báo {{ formatVnd(row.price) }} cho cả đoàn. {{ row.reply }}</p>
      <form v-else-if="active === row._id" class="cot" @submit.prevent="send"><label class="o">Giá cả đoàn<input v-model.number="form.price" type="number" min="100000" step="100000" required></label><label class="o">Nội dung gửi khách<textarea v-model.trim="form.reply" rows="4" minlength="10" required /></label><div class="hang"><button class="nut">Gửi báo giá</button><button class="nut phu" type="button" @click="active = null">Để sau</button></div></form>
      <button v-else class="nut phu tu" type="button" @click="open(row)">Soạn báo giá</button>
    </article>
  </div>
</template>

<style scoped>.cot { display: grid; gap: 1rem; } .tu { justify-self: start; }</style>
