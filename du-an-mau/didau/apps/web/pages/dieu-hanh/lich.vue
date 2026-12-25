<script setup lang="ts">
import { type DepartureStatus, addDays, canMove, daysBetween, formatDay, today, weekday } from '@didau/rules';
import type { OpsDeparture } from '~/utils/types';

definePageMeta({ layout: 'ops', middleware: 'ops' });
useHead({ title: 'Lịch khởi hành' });
const DAYS = 28;
const api = useApi();
const { run, show } = useNotes();
const start = ref(addDays(today(), -2));
const { data: rows, refresh } = await useLoad<OpsDeparture[]>('ops-departures', '/ops/departures', () => ({ from: addDays(start.value, -4), to: addDays(start.value, DAYS) }));
const { data: guides } = await useLoad<{ _id: string; name: string; phone: string }[]>('ops-guides', '/ops/guides');
const { data: tours } = await useLoad<{ _id: string; title: string; price: number; days: number }[]>('ops-tours', '/ops/tours');
const days = computed(() => Array.from({ length: DAYS }, (_, index) => addDays(start.value, index)));

/** Mỗi tour một hàng, mỗi chuyến là một thanh dài đúng số ngày đi. */
const lanes = computed(() => {
  const byTour = new Map<string, { title: string; rows: OpsDeparture[] }>();
  for (const row of rows.value ?? []) {
    if (daysBetween(start.value, row.startDate) + row.days <= 0) continue;
    const lane = byTour.get(row.tour._id) ?? { title: row.tour.title, rows: [] };
    lane.rows.push(row);
    byTour.set(row.tour._id, lane);
  }
  return [...byTour.values()].sort((a, b) => a.title.localeCompare(b.title, 'vi'));
});
const place = (row: OpsDeparture) => {
  const offset = daysBetween(start.value, row.startDate);
  const from = Math.max(0, offset);
  const to = Math.min(DAYS, offset + row.days);
  return { gridColumn: `${from + 1} / ${to + 1}` };
};

const wide = (row: OpsDeparture) => row.days > 1 && daysBetween(start.value, row.startDate) + 1 < DAYS && daysBetween(start.value, row.startDate) + row.days > 1;

const picked = ref<OpsDeparture | null>(null);
const opened = computed({ get: () => Boolean(picked.value), set: (value) => { if (!value) picked.value = null; } });
const guide = ref('');
const reason = ref('');
const cancelling = ref(false);
const pick = (row: OpsDeparture) => {
  picked.value = row;
  guide.value = row.guide?._id ?? '';
  reason.value = '';
  cancelling.value = false;
};
const again = async () => {
  await refresh();
  picked.value = rows.value?.find((row) => row._id === picked.value?._id) ?? null;
};
const assign = async () => { if (await run(() => api(`/ops/departures/${picked.value!._id}/guide`, { method: 'PATCH', body: { guide: guide.value || null } }), 'Đã lưu phân công')) await again(); };
const move = async (status: DepartureStatus) => {
  if (await run(() => api(`/ops/departures/${picked.value!._id}/status`, { method: 'PATCH', body: { status, reason: reason.value } }), 'Đã cập nhật chuyến')) await again();
  cancelling.value = false;
};
const MOVES: [DepartureStatus, string][] = [['confirmed', 'Chốt khởi hành'], ['departed', 'Đã lên đường'], ['finished', 'Kết thúc chuyến']];

const adding = ref(false);
const form = reactive({ tour: '', startDate: addDays(today(), 21), seats: 20, minGuests: 8, price: 0, pickup: '45 Đường Mẫu, TP. Hồ Chí Minh, 6 giờ sáng', repeat: 1 });
watch(() => form.tour, (id) => { form.price = tours.value?.find((tour) => tour._id === id)?.price ?? 0; });
const add = async () => {
  const { tour, ...body } = form;
  const done = await run(() => api<{ opened: number; skipped: number }>(`/ops/tours/${tour}/departures`, { method: 'POST', body }));
  if (!done) return;
  show(done.opened === 1 && !done.skipped ? 'Đã mở chuyến mới' : `Đã mở ${done.opened} chuyến${done.skipped ? `, bỏ qua ${done.skipped} ngày đã có` : ''}`);
  adding.value = false;
  start.value = addDays(form.startDate, -3);
  await refresh();
};
</script>

<template>
  <div class="cot">
    <div class="hang giua">
      <h1>Lịch khởi hành</h1>
      <div class="hang"><button class="nut phu nho" type="button" @click="start = addDays(start, -14)">Lùi 2 tuần</button><button class="nut phu nho" type="button" @click="start = addDays(today(), -2)">Hôm nay</button><button class="nut phu nho" type="button" @click="start = addDays(start, 14)">Tới 2 tuần</button><button class="nut nho" type="button" @click="adding = true">Mở chuyến</button></div>
    </div>
    <p class="chu-giai"><span class="open" />Đang nhận khách<span class="confirmed" />Chắc chắn đi<span class="departed" />Đang đi<span class="finished" />Đã xong<span class="cancelled" />Đã hủy<span class="thieu" />Chưa có hướng dẫn viên</p>
    <div class="cuon">
      <div class="lich" :style="{ '--n': DAYS }">
        <div class="hang-ngay"><span /><div class="luoi-ngay"><b v-for="day in days" :key="day" :class="{ nay: day === today(), nghi: /bảy|nhật/i.test(weekday(day)) }">{{ Number(day.slice(8)) }}<small v-if="day.endsWith('-01') || day === start">/{{ Number(day.slice(5, 7)) }}</small></b></div></div>
        <div v-for="lane in lanes" :key="lane.title" class="hang-tour">
          <span>{{ lane.title }}</span>
          <div class="luoi-ngay"><button v-for="row in lane.rows" :key="row._id" type="button" class="thanh" :class="[row.status, { thieu: !row.guide && ['open', 'confirmed'].includes(row.status) }]" :style="place(row)" :title="`${lane.title}, ${formatDay(row.startDate)}, ${row.paidSeats} trên ${row.seats} khách`" @click="pick(row)">{{ row.paidSeats }}<template v-if="wide(row)">/{{ row.seats }}</template></button></div>
        </div>
        <p v-if="!lanes.length" class="mo">Không có chuyến nào trong 4 tuần này.</p>
      </div>
    </div>

    <ModalBox v-model="opened" :title="picked?.tour.title ?? ''">
      <template v-if="picked">
        <p class="hang"><StatusTag of="departure" :status="picked.status" /> {{ weekday(picked.startDate) }}, {{ formatDay(picked.startDate) }}, {{ picked.days }} ngày</p>
        <p>{{ picked.paidSeats }} khách đã trả tiền, cần tối thiểu {{ picked.minGuests }}. Đang giữ {{ picked.taken }} trên {{ picked.seats }} chỗ. Đón tại {{ picked.pickup }}.</p>
        <form v-if="['open', 'confirmed'].includes(picked.status)" class="hang phan" @submit.prevent="assign"><label class="o">Hướng dẫn viên<select v-model="guide"><option value="">Chưa phân công</option><option v-for="person in guides" :key="person._id" :value="person._id">{{ person.name }}</option></select></label><button class="nut phu">Lưu phân công</button></form>
        <div class="hang">
          <NuxtLink class="nut phu" :to="`/huong-dan-vien/${picked._id}`">Danh sách đoàn</NuxtLink>
          <button v-for="[status, label] in MOVES.filter(([status]) => canMove(picked!.status, status))" :key="status" class="nut" type="button" @click="move(status)">{{ label }}</button>
          <button v-if="canMove(picked.status, 'cancelled') && !cancelling" class="lien-ket" type="button" @click="cancelling = true">Hủy chuyến</button>
        </div>
        <form v-if="cancelling" class="tin loi cot" @submit.prevent="move('cancelled')"><p>Mọi khách được hoàn 100% và nhận thông báo. Không hoàn tác được.</p><label class="o">Lý do báo cho khách<input v-model.trim="reason" minlength="3" required></label><button class="nut">Hủy chuyến và hoàn tiền</button></form>
      </template>
    </ModalBox>

    <ModalBox v-model="adding" title="Mở chuyến mới">
      <form class="cot" @submit.prevent="add">
        <label class="o">Tour<select v-model="form.tour" required><option value="" disabled>Chọn tour</option><option v-for="tour in tours" :key="tour._id" :value="tour._id">{{ tour.title }}</option></select></label>
        <div class="luoi"><label class="o">Ngày khởi hành<input v-model="form.startDate" type="date" :min="addDays(today(), 1)" required></label><label class="o">Giá người lớn<input v-model.number="form.price" type="number" min="100000" step="10000" required></label><label class="o">Số chỗ<input v-model.number="form.seats" type="number" min="1" max="60" required></label><label class="o">Khách tối thiểu<input v-model.number="form.minGuests" type="number" min="1" :max="form.seats" required></label></div>
        <label class="o">Lặp lại hằng tuần<select v-model.number="form.repeat"><option :value="1">Chỉ một chuyến</option><option v-for="weeks in [2, 4, 8, 12]" :key="weeks" :value="weeks">{{ weeks }} tuần liền, cùng thứ</option></select></label>
        <label class="o">Điểm đón<input v-model.trim="form.pickup" required></label>
        <button class="nut">Mở chuyến</button>
      </form>
    </ModalBox>
  </div>
</template>

<style scoped>
.cot { display: grid; gap: 1.2rem; }
.cuon { overflow-x: auto; border-radius: 10px; background: #fff; }
.lich { min-width: 1080px; padding: 0.8rem 1rem 1rem; }
.hang-ngay, .hang-tour { display: grid; grid-template-columns: 250px 1fr; gap: 1rem; align-items: center; }
.hang-tour { border-top: 1px solid var(--vien); }
.hang-tour > span { font-size: 0.97rem; line-height: 1.25; }
.luoi-ngay { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); grid-auto-flow: dense; gap: 4px 0; padding-block: 6px; background: repeating-linear-gradient(90deg, #e9eef0 0 1px, transparent 1px calc(100% / var(--n))); }
.luoi-ngay b { font: 700 0.97rem/1.7 var(--hep); text-align: center; }
.luoi-ngay b.nghi { color: var(--moc); }
.luoi-ngay b.nay { border-radius: 4px; background: var(--nhua); color: #fff; }
.thanh { grid-row: auto; height: 32px; margin-inline: 2px; overflow: hidden; border: 2px solid var(--nhua); border-radius: 5px; font: 700 0.95rem/1 var(--hep); cursor: pointer; }
.thanh:hover { transform: translateY(-2px); }
.open { background: var(--vach); }
.confirmed { background: var(--rung); color: #fff; }
.departed { background: var(--bien-dam); color: #fff; }
.finished { border-color: var(--vien) !important; background: var(--vien); color: var(--nhua); }
.cancelled { border-color: var(--vien) !important; background: #fff; color: var(--nhua-nhat); text-decoration: line-through; }
.thanh.thieu, .chu-giai .thieu { border-color: var(--moc); border-style: dashed; }
.chu-giai { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.5rem; font-size: 0.97rem; }
.chu-giai span { width: 24px; height: 16px; margin-left: 0.9rem; border: 2px solid var(--nhua); border-radius: 4px; }
.chu-giai span:first-child { margin-left: 0; }
.phan { align-items: flex-end; }
.phan .o { flex: 1; }
</style>
