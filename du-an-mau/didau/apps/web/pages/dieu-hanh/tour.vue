<script setup lang="ts">
import { REGIONS, formatVnd } from '@didau/rules';
import type { Ask, Named, Region, Stop } from '~/utils/types';

definePageMeta({ layout: 'ops', middleware: 'ops' });
useHead({ title: 'Tour' });
interface Tour { _id?: string; slug?: string; title: string; region: Region; place: string; from: string; km: number; transport: string; level: number; summary: string; highlights: string[]; includes: string[]; excludes: string[]; itinerary: Stop[]; price: number; singleSupplement: number; active: boolean; days?: number; food?: Named[]; sleep?: Named[]; effort?: string; bring?: string[]; asks?: Ask[] }
const api = useApi();
const { run } = useNotes();
const { data: tours, refresh } = await useLoad<Tour[]>('ops-tours-full', '/ops/tours');
const stop = (): Stop => ({ title: '', place: '', at: [106.7, 10.8], text: '', meals: 'Sáng, trưa, tối', stay: 'Khách sạn 3 sao' });
const blank = (): Tour => ({ title: '', region: 'south', place: '', from: 'TP. Hồ Chí Minh', km: 0, transport: 'Xe du lịch', level: 1, summary: '', highlights: [], includes: ['Xe đưa đón', 'Hướng dẫn viên', 'Bảo hiểm du lịch'], excludes: ['Chi phí cá nhân'], itinerary: [stop()], price: 1_500_000, singleSupplement: 0, active: true });
const form = ref<Tour | null>(null);
const opened = computed({ get: () => Boolean(form.value), set: (value) => { if (!value) form.value = null; } });
const edit = (tour: Tour) => { form.value = JSON.parse(JSON.stringify(tour)) as Tour; };
const lines = (key: 'highlights' | 'includes' | 'excludes') => computed({ get: () => form.value?.[key].join('\n') ?? '', set: (text) => { if (form.value) form.value[key] = text.split('\n').map((line) => line.trim()).filter(Boolean); } });
const highlights = lines('highlights');
const includes = lines('includes');
const excludes = lines('excludes');
/** Danh sách có hai phần được gõ mỗi dòng một mục, phần đầu và phần sau cách nhau bằng dấu hai chấm. */
const cut = (line: string): [string, string] => { const at = line.indexOf(': '); return at < 0 ? [line.trim(), ''] : [line.slice(0, at).trim(), line.slice(at + 2).trim()]; };
const rows = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean);
const named = (key: 'food' | 'sleep') => computed({ get: () => (form.value?.[key] ?? []).map((item) => `${item.name}: ${item.text}`).join('\n'), set: (text) => { if (form.value) form.value[key] = rows(text).map(cut).map(([name, more]) => ({ name, text: more })); } });
const food = named('food');
const sleep = named('sleep');
const asks = computed({ get: () => (form.value?.asks ?? []).map((item) => `${item.q}: ${item.a}`).join('\n'), set: (text) => { if (form.value) form.value.asks = rows(text).map(cut).map(([q, a]) => ({ q, a })); } });
const bring = computed({ get: () => (form.value?.bring ?? []).join('\n'), set: (text) => { if (form.value) form.value.bring = rows(text); } });
const hoursText = (day: Stop) => (day.hours ?? []).map((item) => `${item.at} ${item.text}`).join('\n');
const setHours = (day: Stop, event: Event) => { day.hours = rows((event.target as HTMLTextAreaElement).value).map((line) => ({ at: line.slice(0, 5), text: line.slice(6).trim() })); };
const copy = async (tour: Tour) => { if (await run(() => api(`/ops/tours/${tour._id}/copy`, { method: 'POST' }), 'Đã nhân bản, bản sao đang ẩn')) await refresh(); };
const save = async () => {
  const { _id, title, region, place, from, km, transport, level, summary, highlights: high, includes: inc, excludes: exc, itinerary, price, singleSupplement, active, food: eat, sleep: rest, effort, bring: pack, asks: questions } = form.value!;
  const body = { title, region, place, from, km, transport, level, summary, highlights: high, includes: inc, excludes: exc, itinerary: itinerary.map(({ title: name, place: where, at, text, meals, stay, hours }) => ({ title: name, place: where, at, text, meals, stay, hours: hours ?? [] })), price, singleSupplement, active, food: eat ?? [], sleep: rest ?? [], effort: effort ?? '', bring: pack ?? [], asks: questions ?? [] };
  if (!(await run(() => api(_id ? `/ops/tours/${_id}` : '/ops/tours', { method: _id ? 'PATCH' : 'POST', body }), 'Đã lưu tour'))) return;
  form.value = null;
  await refresh();
};
</script>

<template>
  <div class="cot">
    <div class="hang giua"><h1>Tour</h1><button class="nut" type="button" @click="form = blank()">Thêm tour</button></div>
    <div class="bang cuon"><table>
      <thead><tr><th>Tour</th><th>Vùng</th><th>Số ngày</th><th class="phai">Giá</th><th>Hiển thị</th><th /></tr></thead>
      <tbody><tr v-for="tour in tours" :key="tour._id"><td><NuxtLink :to="`/tour/${tour.slug}`">{{ tour.title }}</NuxtLink></td><td>{{ REGIONS[tour.region] }}</td><td>{{ tour.days }}</td><td class="phai so">{{ formatVnd(tour.price) }}</td><td>{{ tour.active ? 'Đang bán' : 'Ẩn' }}</td><td class="viec"><button type="button" class="lien-ket" @click="edit(tour)">Sửa</button><button type="button" class="lien-ket" @click="copy(tour)">Nhân bản</button></td></tr></tbody>
    </table></div>
    <ModalBox v-model="opened" wide :title="form?._id ? 'Sửa tour' : 'Thêm tour'">
      <form v-if="form" class="cot" @submit.prevent="save">
        <label class="o">Tên tour<input v-model.trim="form.title" minlength="5" required></label>
        <div class="luoi">
          <label class="o">Vùng<select v-model="form.region"><option v-for="(label, key) in REGIONS" :key="key" :value="key">{{ label }}</option></select></label>
          <label class="o">Nơi đến<input v-model.trim="form.place" required></label>
          <label class="o">Khởi hành từ<input v-model.trim="form.from" required></label>
          <label class="o">Quãng đường (km)<input v-model.number="form.km" type="number" min="0" required></label>
          <label class="o">Phương tiện<input v-model.trim="form.transport" required></label>
          <label class="o">Mức vận động<select v-model.number="form.level"><option :value="1">Nhẹ nhàng</option><option :value="2">Vừa sức</option><option :value="3">Cần sức khỏe tốt</option></select></label>
          <label class="o">Giá người lớn<input v-model.number="form.price" type="number" min="100000" step="10000" required></label>
          <label class="o">Phụ thu phòng đơn<input v-model.number="form.singleSupplement" type="number" min="0" step="10000" required></label>
        </div>
        <label class="o">Tóm tắt<textarea v-model.trim="form.summary" rows="2" minlength="10" maxlength="400" required /></label>
        <div class="luoi"><label class="o">Điểm nổi bật, mỗi dòng một ý<textarea v-model.lazy="highlights" rows="4" /></label><label class="o">Giá đã gồm<textarea v-model.lazy="includes" rows="4" /></label><label class="o">Chưa gồm<textarea v-model.lazy="excludes" rows="4" /></label></div>
        <fieldset v-for="(day, index) in form.itinerary" :key="index" class="ngay">
          <legend class="hep">Ngày {{ index + 1 }}</legend>
          <div class="luoi"><label class="o">Tên chặng<input v-model.trim="day.title" required></label><label class="o">Địa điểm<input v-model.trim="day.place" required></label><label class="o">Kinh độ<input v-model.number="day.at[0]" type="number" step="0.01" min="102" max="118" required></label><label class="o">Vĩ độ<input v-model.number="day.at[1]" type="number" step="0.01" min="6" max="24" required></label><label class="o">Bữa ăn<input v-model.trim="day.meals"></label><label class="o">Nghỉ đêm<input v-model.trim="day.stay"></label></div>
          <label class="o">Nội dung<textarea v-model.trim="day.text" rows="2" /></label>
          <label class="o">Giờ giấc, mỗi dòng một mốc như "07:30 Ăn sáng"<textarea :value="hoursText(day)" rows="5" @change="setHours(day, $event)" /></label>
          <button v-if="form.itinerary.length > 1" type="button" class="lien-ket" @click="form.itinerary.splice(index, 1)">Bỏ ngày này</button>
        </fieldset>
        <button type="button" class="nut phu" @click="form.itinerary.push(stop())">Thêm một ngày</button>
        <div class="luoi">
          <label class="o">Món ăn, mỗi dòng "Tên: mô tả"<textarea v-model.lazy="food" rows="4" /></label>
          <label class="o">Chỗ ngủ, mỗi dòng "Tên: mô tả"<textarea v-model.lazy="sleep" rows="4" /></label>
          <label class="o">Đồ cần mang, mỗi dòng một thứ<textarea v-model.lazy="bring" rows="4" /></label>
          <label class="o">Câu hỏi riêng, mỗi dòng "Câu hỏi?: trả lời"<textarea v-model.lazy="asks" rows="4" /></label>
        </div>
        <label class="o">Sức lực cần có<textarea v-model.trim="form.effort" rows="2" maxlength="400" /></label>
        <label class="hang"><input v-model="form.active" type="checkbox">Đang bán</label>
        <button class="nut">Lưu tour</button>
      </form>
    </ModalBox>
  </div>
</template>

<style scoped>
.cot { display: grid; gap: 1.2rem; }
.cuon { overflow-x: auto; }
.viec { display: flex; gap: 0.9rem; }
.ngay { display: grid; gap: 0.8rem; margin: 0; padding: 1rem; border: 2px solid var(--vien); border-radius: 8px; }
.ngay legend { padding: 0 0.5rem; font-size: 1.2rem; }
.ngay .lien-ket { justify-self: start; }
</style>
