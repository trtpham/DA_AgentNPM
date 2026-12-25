<script setup lang="ts">
import { type BookingStatus, type DepartureStatus, KINDS, type Kind, ageOn, daysBetween, formatDay, formatVnd, today, weekday } from '@didau/rules';
import type { Passenger, Stop } from '~/utils/types';

definePageMeta({ middleware: 'auth' });
useHead({ title: 'Danh sách đoàn' });
interface Group { code: string; status: BookingStatus; passengers: (Passenger & { _id: string; kind: Kind; checkedIn: boolean })[]; contact: { name: string; phone: string }; note: string; singleRooms: number; owed: number }
interface Manifest { departure: { _id: string; startDate: string; days: number; status: DepartureStatus; pickup: string; tour: { title: string; itinerary: Stop[] }; guide: { name: string } | null }; bookings: Group[] }
const id = String(useRoute().params.id);
const api = useApi();
const { run, show } = useNotes();
const { data, error, refresh } = await useLoad<Manifest>(`trip-${id}`, `/trips/${id}`);
if (error.value || !data.value) throw createError({ statusCode: error.value?.statusCode ?? 404, message: errorText(error.value) });

const people = computed(() => data.value!.bookings.flatMap((group) => group.passengers));
const present = computed(() => people.value.filter((person) => person.checkedIn).length);
const ready = computed(() => ['confirmed', 'departed'].includes(data.value!.departure.status));
const ticket = ref('');
const check = async (person: Group['passengers'][number]) => {
  const result = await run(() => api<{ present: boolean }>(`/trips/${id}/check-in`, { method: 'POST', body: { passenger: person._id, present: !person.checkedIn } }));
  if (result) person.checkedIn = result.present;
};
const scan = async () => {
  const result = await run(() => api<{ names: string[] }>(`/trips/${id}/scan`, { method: 'POST', body: { code: ticket.value } }));
  if (!result) return;
  show(`Đã điểm danh ${result.names.join(', ')}`);
  ticket.value = '';
  await refresh();
};
/** Danh sách nộp khách sạn và bảo hiểm. */
const save = () => saveFile(`doan-${data.value!.departure.startDate}.csv`, csvOf([['Mã đặt chỗ', 'Họ tên', 'Nhóm', 'Ngày sinh', 'Căn cước', 'Điện thoại', 'Ghi chú'], ...data.value!.bookings.flatMap((group) => group.passengers.map((person) => [group.code, person.name, KINDS[person.kind], formatDay(person.birthday), person.idNumber && `CC ${person.idNumber}`, group.contact.phone, person.note]))]), 'text/csv');
const word = ref('');
const tellAll = async () => {
  const result = await run(() => api<{ sent: number }>(`/trips/${id}/tell`, { method: 'POST', body: { text: word.value } }));
  if (!result) return;
  word.value = '';
  show(`Đã nhắn ${result.sent} nhóm khách`);
};
/** Ngày của chuyến đang diễn ra thì mở sẵn, chưa đi thì mở ngày đầu. */
const nowDay = computed(() => Math.min(data.value!.departure.days - 1, Math.max(0, daysBetween(data.value!.departure.startDate, today()))));
const print = () => window.print();
</script>

<template>
  <div v-if="data" class="rong trang">
    <div class="hang giua">
      <div><h1>{{ data.departure.tour.title }}</h1><p>{{ weekday(data.departure.startDate) }}, {{ formatDay(data.departure.startDate) }}, {{ data.departure.days }} ngày. Đón tại {{ data.departure.pickup }}. Hướng dẫn viên: {{ data.departure.guide?.name ?? 'chưa phân công' }}</p></div>
      <StatusTag of="departure" :status="data.departure.status" />
    </div>
    <div class="dem"><p class="hep"><b>{{ present }}</b> / {{ people.length }} khách đã có mặt</p><progress :value="present" :max="people.length || 1">{{ present }}</progress>
      <form v-if="ready" class="hang" @submit.prevent="scan"><label class="an-chu" for="ve">Mã trên vé</label><input id="ve" v-model="ticket" placeholder="Quét hoặc nhập mã vé" autocomplete="off" required><button class="nut">Điểm danh cả nhóm</button></form>
      <p v-else>Điểm danh mở khi chuyến đã chắc chắn đi.</p>
    </div>
    <div v-if="people.length" class="hang khong-in"><button class="nut phu nho" type="button" @click="save">Tải danh sách CSV</button><button class="nut phu nho" type="button" @click="print">In danh sách</button></div>
    <div class="hai-viec khong-in">
      <section class="bang"><h2>Lịch trình từng giờ</h2><details v-for="(stop, index) in data.departure.tour.itinerary" :key="index" :open="index === nowDay"><summary><b class="hep">Ngày {{ index + 1 }}</b> {{ stop.title }}</summary><ul class="gio-giac"><li v-for="hour in stop.hours" :key="hour.at + hour.text"><time class="hep so">{{ hour.at }}</time>{{ hour.text }}</li></ul></details></section>
      <form v-if="data.bookings.length" class="bang nhan-doan" @submit.prevent="tellAll"><h2>Nhắn cả đoàn</h2><p class="mo">Tin vào mục Nhắn tin và email của từng nhóm khách.</p><label class="an-chu" for="nhan">Nội dung</label><textarea id="nhan" v-model.trim="word" rows="4" maxlength="1500" placeholder="Sáng mai đoàn đón lúc 6 giờ, mọi người mang áo ấm." required /><button class="nut">Gửi cho {{ data.bookings.length }} nhóm</button></form>
    </div>
    <article v-for="group in data.bookings" :key="group.code" class="bang nhom">
      <div class="hang giua"><h3>{{ group.contact.name }} <a :href="`tel:${group.contact.phone}`">{{ group.contact.phone }}</a></h3><span class="hang"><span class="mo">{{ group.code }}</span><span v-if="group.owed > 0" class="nhan vang">Còn nợ {{ formatVnd(group.owed) }}</span></span></div>
      <p v-if="group.note" class="tin">{{ group.note }}</p>
      <ul><li v-for="person in group.passengers" :key="person._id"><button type="button" :aria-pressed="person.checkedIn" :disabled="!ready" @click="check(person)"><i :class="{ on: person.checkedIn }" aria-hidden="true" /><span><b>{{ person.name }}</b> {{ KINDS[person.kind].toLowerCase() }}, {{ ageOn(person.birthday, data.departure.startDate) }} tuổi<em v-if="person.note">{{ person.note }}</em></span></button></li></ul>
    </article>
    <p v-if="!data.bookings.length" class="mo">Chuyến này chưa có khách nào trả tiền.</p>
  </div>
</template>

<style scoped>
.hai-viec { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 1.2rem; align-items: start; margin-bottom: 1.4rem; }
.hai-viec h2 { margin-bottom: 0.4rem; font-size: 1.5rem; }
.hai-viec summary { padding: 0.6rem 0; border-top: 1px solid var(--vien); cursor: pointer; }
.gio-giac { display: grid !important; grid-template-columns: 1fr !important; gap: 0.35rem !important; margin: 0 0 0.9rem; padding: 0; list-style: none; }
.gio-giac time { display: inline-block; width: 3.6rem; }
.nhan-doan { display: grid; gap: 0.8rem; }
@media (max-width: 860px) { .hai-viec { grid-template-columns: minmax(0, 1fr); } }
.trang { display: grid; gap: 1.1rem; }
.dem { position: sticky; z-index: 5; top: 74px; display: grid; gap: 0.6rem; padding: 1rem 1.2rem; border-radius: 10px; background: var(--vach); }
.dem p { font-size: 1.25rem; }
.dem b { font-size: 2.2rem; }
.dem form { flex-wrap: nowrap; }
progress { width: 100%; height: 14px; border: 0; border-radius: 7px; overflow: hidden; background: #fff; }
progress::-webkit-progress-bar { background: #fff; }
progress::-webkit-progress-value { background: var(--rung); transition: width 0.3s; }
progress::-moz-progress-bar { background: var(--rung); }
@media print { .dem, .khong-in { display: none; } }
.nut { white-space: nowrap; }
.nhom { display: grid; gap: 0.7rem; }
ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 0.5rem; margin: 0; padding: 0; list-style: none; }
li button { display: grid; grid-template-columns: auto 1fr; gap: 0.8rem; align-items: center; width: 100%; padding: 0.6rem 0.8rem; border: 1px solid var(--vien); border-radius: 8px; background: #fff; color: inherit; font: inherit; text-align: left; cursor: pointer; }
li button:disabled { cursor: default; }
i { width: 26px; height: 32px; border: 2px solid var(--nhua); border-radius: 13px 13px 3px 3px; background: #fff; transition: background 0.2s; }
i.on { background: linear-gradient(var(--moc) 45%, var(--rung) 45%); }
em { display: block; color: var(--moc); }
</style>
