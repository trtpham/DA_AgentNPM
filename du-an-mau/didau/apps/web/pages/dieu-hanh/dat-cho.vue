<script setup lang="ts">
import { BOOKING_LABELS, type BookingStatus, formatDay, formatVnd } from '@didau/rules';
import type { Paged } from '~/utils/types';

definePageMeta({ layout: 'ops', middleware: 'ops' });
useHead({ title: 'Lượt đặt' });
interface Row { _id: string; code: string; status: BookingStatus; startDate: string; seats: number; paid: number; quote: { total: number }; contact: { name: string; phone: string }; tour: { title: string }; departure: string }
const api = useApi();
const { run } = useNotes();
const q = ref(String(useRoute().query.q ?? ''));
const search = refDebounced(q, 250);
const status = ref('');
const page = ref(1);
watch([search, status], () => { page.value = 1; });
const { data, error, refresh } = await useLoad<Paged<Row>>('ops-bookings', '/ops/bookings', () => ({ q: search.value || undefined, status: status.value || undefined, page: page.value, size: 20 }));
/** Tải hết các trang của bộ lọc đang xem, không chỉ trang đang hiện. */
const exporting = ref(false);
const save = async () => {
  exporting.value = true;
  const rows: Row[] = [];
  for (let at = 1; at <= 40; at++) {
    const part = await run(() => api<Paged<Row>>('/ops/bookings', { query: { q: search.value || undefined, status: status.value || undefined, page: at, size: 100 } }));
    if (!part) break;
    rows.push(...part.items);
    if (at >= part.pages) break;
  }
  exporting.value = false;
  saveFile('luot-dat.csv', csvOf([['Mã', 'Khách', 'Điện thoại', 'Tour', 'Ngày đi', 'Số chỗ', 'Tổng tiền', 'Đã trả', 'Tình trạng'], ...rows.map((row) => [row.code, row.contact?.name, row.contact?.phone, row.tour.title, formatDay(row.startDate), row.seats, row.quote.total, row.paid, BOOKING_LABELS[row.status]])]), 'text/csv');
};
const target = ref<Row | null>(null);
const opened = computed({ get: () => Boolean(target.value), set: (value) => { if (!value) target.value = null; } });
const reason = ref('');
const cancel = async () => {
  if (!(await run(() => api(`/ops/bookings/${target.value!.code}/cancel`, { method: 'POST', body: { reason: reason.value } }), 'Đã hủy lượt đặt'))) return;
  target.value = null;
  reason.value = '';
  await refresh();
};
</script>

<template>
  <div class="cot">
    <div class="hang giua"><h1>Lượt đặt</h1><button class="nut phu" type="button" :disabled="exporting || !data?.total" @click="save">{{ exporting ? 'Đang gom…' : 'Tải CSV' }}</button></div>
    <div class="loc"><label class="o">Tìm<input v-model="q" type="search" placeholder="Mã, tên hoặc số điện thoại"></label><label class="o">Tình trạng<select v-model="status"><option value="">Tất cả, trừ hết giờ giữ</option><option v-for="(label, key) in BOOKING_LABELS" :key="key" :value="key">{{ label }}</option></select></label></div>
    <p v-if="error" class="tin loi">{{ errorText(error) }}</p>
    <div class="bang cuon"><table>
      <thead><tr><th>Mã</th><th>Khách</th><th>Tour</th><th>Ngày đi</th><th class="phai">Tổng tiền</th><th class="phai">Đã trả</th><th>Tình trạng</th><th /></tr></thead>
      <tbody><tr v-for="row in data?.items" :key="row._id"><td><b>{{ row.code }}</b></td><td>{{ row.contact.name }}<br><span class="mo so">{{ row.contact.phone }}</span></td><td><NuxtLink :to="`/huong-dan-vien/${row.departure}`">{{ row.tour.title }}</NuxtLink>, {{ row.seats }} chỗ</td><td class="so">{{ formatDay(row.startDate) }}</td><td class="phai so">{{ formatVnd(row.quote.total) }}</td><td class="phai so">{{ formatVnd(row.paid) }}</td><td><StatusTag :status="row.status" /></td><td><button v-if="['deposited', 'paid'].includes(row.status)" type="button" class="lien-ket" @click="target = row">Hủy</button></td></tr></tbody>
    </table><p v-if="data?.total === 0" class="mo">Không có lượt đặt nào khớp.</p></div>
    <PageNav v-if="data" v-model="page" :pages="data.pages" :total="data.total" />
    <ModalBox v-model="opened" title="Hủy hộ khách"><form class="cot" @submit.prevent="cancel"><p>Hủy {{ target?.code }} của {{ target?.contact.name }}. Phí hủy tính theo chính sách, phần còn lại được hoàn.</p><label class="o">Lý do<input v-model.trim="reason" minlength="3" required></label><button class="nut">Hủy lượt đặt</button></form></ModalBox>
  </div>
</template>

<style scoped>
.cot { display: grid; gap: 1.2rem; }
.loc { display: grid; grid-template-columns: minmax(0, 360px) 230px; gap: 1rem; }
.cuon { overflow-x: auto; }
@media (max-width: 600px) { .loc { grid-template-columns: 1fr; } }
</style>
