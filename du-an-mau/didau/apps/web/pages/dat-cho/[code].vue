<script setup lang="ts">
import { KINDS, type Kind, addDays, checkPassengers, formatDay, formatVnd, kindOf } from '@didau/rules';
import type { BookingDetail, Passenger } from '~/utils/types';

definePageMeta({ middleware: 'auth', hero: 'sang' });
const route = useRoute();
const api = useApi();
const { user } = useSession();
const { run, show } = useNotes();
const code = String(route.params.code);
useHead({ title: `Đặt chỗ ${code}` });
const { data: booking, error, refresh } = await useLoad<BookingDetail>(`booking-${code}`, `/bookings/${code}`);
if (error.value || !booking.value) throw lostPage(error.value, 'Không tìm thấy lượt đặt');
const paying = booking.value.status === 'held' || booking.value.status === 'expired';
if (!paying && !['deposited', 'paid'].includes(booking.value.status)) await navigateTo(`/chuyen-di/${code}`);

/** Điền sẵn đủ số dòng theo đúng cơ cấu đoàn đã chọn. */
const expected = (Object.entries(booking.value.party) as [Kind, number][]).flatMap(([kind, count]) => Array.from({ length: count }, () => kind));
const people = reactive<(Passenger & { expect: Kind })[]>(expected.map((expect, index) => {
  const saved = booking.value!.passengers[index];
  return { expect, name: saved?.name ?? '', birthday: saved?.birthday ?? '', idNumber: saved?.idNumber ?? '', note: saved?.note ?? '' };
}));
const contact = reactive({ name: booking.value.contact?.name || user.value!.name, phone: booking.value.contact?.phone || user.value!.phone, email: booking.value.contact?.email || user.value!.email });
const note = ref(booking.value.note ?? '');
const problems = ref<string[]>([]);
/** Người đã đi cùng ở các lượt trước, bấm tên là điền sẵn; số căn cước vẫn phải tự gõ. */
const { data: friends } = await useLoad<{ name: string; birthday: string; note: string }[]>('companions', '/companions');
const suggest = (person: (typeof people)[number]) => (person.name ? [] : (friends.value ?? []).filter((friend) => kindOf(friend.birthday, booking.value!.startDate) === person.expect && !people.some((other) => other.name === friend.name)).slice(0, 4));
const fill = (person: (typeof people)[number], friend: { name: string; birthday: string; note: string }) => Object.assign(person, friend);
const whole = ref(false);
const busy = ref(false);
watch(people, () => { problems.value = []; });

const now = useNow({ interval: 1_000 });
const left = computed(() => (booking.value?.holdUntil ? Math.max(0, Math.floor((new Date(booking.value.holdUntil).getTime() - now.value.getTime()) / 1_000)) : 0));
const clock = computed(() => `${String(Math.floor(left.value / 60)).padStart(2, '0')}:${String(left.value % 60).padStart(2, '0')}`);
const expired = computed(() => paying && (booking.value?.status === 'expired' || left.value === 0));

const wrongKind = (person: (typeof people)[number]) => (person.birthday.length === 10 && kindOf(person.birthday, booking.value!.startDate) !== person.expect ? `Ngày sinh này thuộc nhóm ${KINDS[kindOf(person.birthday, booking.value!.startDate)].toLowerCase()}` : '');

async function submit() {
  // số căn cước đã lưu hiện dạng che, chỉ kiểm lại phần khách vừa nhập
  problems.value = checkPassengers(people.map((person) => ({ ...person, idNumber: person.idNumber.replaceAll('•', '0') })), booking.value!.party, booking.value!.startDate);
  if (problems.value.length) return show('Danh sách khách còn chỗ cần sửa', 'loi');
  busy.value = true;
  const passengers = people.map(({ name, birthday, idNumber, note: text }) => ({ name, birthday, idNumber, note: text }));
  const saved = await run(() => api<BookingDetail>(`/bookings/${code}/passengers`, { method: 'PUT', body: { passengers, contact, note: note.value } }));
  busy.value = false;
  if (!saved) return;
  if (!paying) {
    show('Đã lưu danh sách khách');
    return navigateTo(`/chuyen-di/${code}`);
  }
  await refresh();
  const option = booking.value?.options.find((item) => (whole.value ? item.kind === 'balance' : true));
  if (option) await navigateTo({ path: '/cong-thanh-toan', query: { ma: code, loai: option.kind, tien: option.amount, ky: option.token } });
}
</script>

<template>
  <ScenePage v-if="booking" low :slug="booking.tour.slug" title="Danh sách khách" :lead="`${booking.tour.title}, ${formatDay(booking.startDate)} đến ${formatDay(addDays(booking.startDate, booking.days - 1))}`">
    <div v-if="paying && !expired" class="dong-ho" :class="{ gap: left < 120 }" role="timer" aria-label="Thời gian giữ chỗ còn lại"><MileStone :km="clock" label="Giữ chỗ" unit="Còn" /></div>
    <ol v-if="paying" class="cac-buoc"><li v-for="(step, index) in ['Giữ chỗ', 'Danh sách khách', 'Thanh toán', 'Nhận vé']" :key="step" :class="{ xong: index < 1, nay: index === 1 }"><i aria-hidden="true" />{{ step }}</li></ol>

    <div v-if="expired" class="tin loi het">
      <p>Đã hết 15 phút giữ chỗ, các chỗ này được trả lại cho khách khác.</p>
      <NuxtLink class="nut" :to="`/tour/${booking.tour.slug}`">Giữ chỗ lại</NuxtLink>
    </div>

    <form v-else class="than" novalidate @submit.prevent="submit">
      <div class="khach">
        <fieldset v-for="(person, index) in people" :key="index" class="bang the-khach">
          <legend class="an-chu">{{ KINDS[person.expect] }} {{ expected.slice(0, index + 1).filter((kind) => kind === person.expect).length }}</legend>
          <GuestTag :kind="person.expect" :label="`${KINDS[person.expect]} ${expected.slice(0, index + 1).filter((kind) => kind === person.expect).length}`" :name="person.name" />
          <div class="phan-o">
          <p v-if="suggest(person).length" class="da-di"><span>Đã đi cùng bạn:</span><button v-for="friend in suggest(person)" :key="friend.name" type="button" @click="fill(person, friend)">{{ friend.name }}</button></p>
          <div class="o-khach">
            <label class="o ten">Họ tên như giấy tờ<input v-model.trim="person.name" autocomplete="off" required></label>
            <label class="o">Ngày sinh<input v-model="person.birthday" type="date" required></label>
            <label v-if="person.expect === 'adult'" class="o">Số CCCD<input v-model.trim="person.idNumber" inputmode="numeric" maxlength="12" placeholder="12 chữ số"></label>
            <label class="o ghi">Ghi chú<input v-model.trim="person.note" placeholder="Ăn chay, dị ứng, say xe"></label>
          </div>
          <p v-if="wrongKind(person)" class="tin loi">{{ wrongKind(person) }}.</p>
          </div>
        </fieldset>
        <fieldset class="bang">
          <legend class="hep">Người liên hệ</legend>
          <div class="luoi">
            <label class="o">Họ tên<input v-model.trim="contact.name" autocomplete="name" required></label>
            <label class="o">Điện thoại<input v-model.trim="contact.phone" autocomplete="tel" inputmode="tel" required></label>
            <label class="o">Email nhận vé<input v-model.trim="contact.email" type="email" autocomplete="email" required></label>
          </div>
          <label class="o">Yêu cầu thêm<textarea v-model="note" rows="2" maxlength="500" /></label>
        </fieldset>
      </div>

      <aside class="bang tom">
        <div class="tom-anh"><img :src="photoOf(booking.tour.slug)" alt="" width="700" height="300"><h2>Tóm tắt</h2></div>
        <dl class="so">
          <div v-for="line in booking.quote.lines" :key="line.label"><dt>{{ line.label }} × {{ line.quantity }}</dt><dd>{{ formatVnd(line.amount) }}</dd></div>
          <div v-if="booking.quote.discount"><dt>{{ booking.quote.discount.label }}</dt><dd>−{{ formatVnd(booking.quote.discount.amount) }}</dd></div>
          <div v-if="booking.quote.voucher"><dt>Mã ưu đãi</dt><dd>−{{ formatVnd(booking.quote.voucher) }}</dd></div>
          <div class="tong hep"><dt>Tổng cộng</dt><dd>{{ formatVnd(booking.quote.total) }}</dd></div>
        </dl>
        <div v-if="paying && !booking.quote.payInFull" class="cach-tra" role="radiogroup" aria-label="Cách trả tiền"><label :class="{ chon: !whole }"><input v-model="whole" type="radio" name="cach" :value="false">Đặt cọc 30%</label><label :class="{ chon: whole }"><input v-model="whole" type="radio" name="cach" :value="true">Trả đủ một lần</label></div>
        <p v-if="paying" class="tra hep">{{ booking.quote.payInFull || whole ? 'Trả đủ bây giờ' : 'Đặt cọc bây giờ' }}<b class="so">{{ formatVnd(booking.quote.payInFull || whole ? booking.quote.total : booking.quote.deposit) }}</b></p>
        <p v-if="paying && booking.quote.balanceDue && !whole" class="mo">Phần còn lại trả trước {{ formatDay(booking.quote.balanceDue) }}.</p>
        <ul v-if="problems.length" class="tin loi" role="alert"><li v-for="problem in problems" :key="problem">{{ problem }}</li></ul>
        <button class="nut" :disabled="busy">{{ busy ? 'Đang lưu…' : paying ? 'Tới bước thanh toán' : 'Lưu danh sách khách' }}</button>
        <p v-if="paying" class="mo">Bấm tiếp tục là bạn đồng ý <NuxtLink to="/chinh-sach" target="_blank">điều kiện đặt cọc và phí hủy</NuxtLink>.</p>
      </aside>
    </form>
  </ScenePage>
</template>

<style scoped>
.dong-ho { position: absolute; z-index: 3; top: -150px; right: 0; width: min(1180px, 100%); display: grid; justify-items: end; padding-right: 1rem; pointer-events: none; }
.cac-buoc { display: grid; grid-template-columns: repeat(4, 1fr); margin: 0 0 2.2rem; padding: 0; border-radius: 15px; background: repeating-linear-gradient(90deg, var(--vach) 0 22px, transparent 22px 40px) 0 13px / 100% 4px no-repeat, linear-gradient(var(--nhua), var(--nhua)) 0 0 / 100% 30px no-repeat; list-style: none; font: 700 1.1rem/1.2 var(--hep); }
.cac-buoc li { display: grid; justify-items: center; gap: 0.4rem; color: var(--nhua-nhat); text-align: center; }
.cac-buoc i { width: 24px; height: 30px; border: 2px solid var(--nhua); border-radius: 12px 12px 2px 2px; background: #b9c3c8; }
.cac-buoc .xong, .cac-buoc .nay { color: var(--nhua); }
.cac-buoc .xong i, .cac-buoc .nay i { background: linear-gradient(var(--moc) 45%, #fff 45%); }
.cac-buoc .nay i { transform: scale(1.35); transform-origin: 50% 100%; }
.the-khach { grid-template-columns: 150px minmax(0, 1fr); gap: 0 !important; overflow: hidden; padding: 0; border-radius: 14px; }
.phan-o { display: grid; gap: 1rem; padding: 1.4rem; }
.da-di { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
.da-di button { padding: 0.35rem 0.8rem; border: 2px solid var(--sac); border-radius: 7px; background: none; color: inherit; font: 700 1rem/1.2 var(--hep); cursor: pointer; }
.da-di button:hover { background: var(--sac); color: #fff; }
.tom-anh { position: relative; height: 120px; margin: -1.4rem -1.4rem 0.4rem; overflow: hidden; border-radius: 10px 10px 0 0; }
.tom-anh img { width: 100%; height: 100%; object-fit: cover; }
.tom-anh h2 { position: absolute; bottom: 0.6rem; left: 1.4rem; color: #fff; text-shadow: 0 1px 10px rgb(20 30 50 / 0.7); }
.cach-tra { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
.cach-tra label { display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 0.7rem; border: 2px solid var(--vien); border-radius: 8px; font: 700 1rem/1.2 var(--hep); cursor: pointer; }
.cach-tra .chon { border-color: var(--sac); background: var(--nen); }
.het { display: grid; gap: 1rem; justify-items: start; }
.dong-ho.gap { animation: rung 1s infinite; }
@keyframes rung { 50% { transform: translateY(-4px); } }
.than { display: grid; grid-template-columns: minmax(0, 1fr) 350px; gap: 2rem; align-items: start; }
.khach { display: grid; gap: 1.4rem; }
fieldset { display: grid; gap: 1rem; min-width: 0; margin: 0; border: 0; }
legend { float: left; width: 100%; padding: 0; font-size: 1.35rem; }
.o-khach { display: grid; grid-template-columns: 1.5fr 1fr 1fr; gap: 1rem; }
.ghi { grid-column: 1 / -1; }
.tom { position: sticky; top: 96px; display: grid; gap: 0.9rem; }
dl { display: grid; gap: 0.3rem; margin: 0; }
dl div { display: flex; justify-content: space-between; gap: 1rem; }
dd { margin: 0; }
.tong { padding-top: 0.5rem; border-top: 1px solid var(--vien); font-size: 1.35rem; }
.tra { display: flex; justify-content: space-between; align-items: center; padding: 0.8rem 1rem; border-radius: 6px; background: var(--vach); font-size: 1.1rem; }
.tra b { font-size: 1.4rem; }
.tin ul, ul.tin { margin: 0; padding-left: 2rem; }
@media (max-width: 720px) { .the-khach { grid-template-columns: minmax(0, 1fr); } .dong-ho { top: -112px; transform: scale(0.75); transform-origin: 100% 0; } .cac-buoc { font-size: 0.92rem; } }
@media (max-width: 960px) { .than { grid-template-columns: 1fr; } .tom { position: static; } .o-khach { grid-template-columns: 1fr 1fr; } .ten { grid-column: 1 / -1; } }
</style>
