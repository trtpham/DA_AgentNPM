<script setup lang="ts">
import { BOOKING_LABELS, EDIT_BEFORE, KINDS, type Kind, addDays, daysBetween, formatDay, formatVnd, today, weekday } from '@didau/rules';
import type { BookingDetail } from '~/utils/types';

definePageMeta({ middleware: 'auth' });
const route = useRoute();
const api = useApi();
const { run } = useNotes();
const code = String(route.params.code);
useHead({ title: `Chuyến ${code}` });
const { data: trip, error, refresh } = await useLoad<BookingDetail>(`booking-${code}`, `/bookings/${code}`);
if (error.value || !trip.value) throw lostPage(error.value, 'Không tìm thấy lượt đặt');

const cancelling = ref(false);
const reason = ref('');
const moving = ref(false);
const target = ref('');
const live = computed(() => ['deposited', 'paid'].includes(trip.value!.status));
const editable = computed(() => live.value && daysBetween(today(), trip.value!.startDate) >= EDIT_BEFORE);
const review = reactive({ rating: trip.value.review?.rating ?? 5, comment: trip.value.review?.comment ?? '' });
const PAYMENTS: Record<string, string> = { deposit: 'Đặt cọc', balance: 'Trả phần còn lại', refund: 'Hoàn tiền' };
const fresh = computed(() => route.query.moi === '1' && ['deposited', 'paid'].includes(trip.value!.status));
const place = computed(() => placeOf(trip.value!.tour.slug, trip.value!.tour.title));
const STAMPS: Record<string, string> = { held: 'Đang giữ', deposited: 'Đã giữ chỗ', paid: 'Đã trả đủ', completed: 'Đã đi', cancelled: 'Đã hủy', expired: 'Hết hạn' };
const steps = computed(() => {
  const at = { held: 0, deposited: 1, paid: 2, completed: 3 }[trip.value!.status as string] ?? -1;
  return ['Giữ chỗ', 'Đặt cọc', 'Trả đủ', 'Đã đi'].map((label, index) => ({ label, done: index <= at }));
});

async function cancel() {
  const done = await run(() => api(`/bookings/${code}/cancel`, { method: 'POST', body: { reason: reason.value } }), 'Đã hủy chuyến');
  if (!done) return;
  cancelling.value = false;
  await refresh();
}
async function move() {
  if (!(await run(() => api(`/bookings/${code}/move`, { method: 'POST', body: { departure: target.value } }), 'Đã đổi ngày đi'))) return;
  moving.value = false;
  await refresh();
}
async function ticket() {
  const file = await run(() => api<Blob>(`/bookings/${code}/ticket.pdf`, { responseType: 'blob' as 'json' }));
  if (!file) return;
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: `${code}.pdf` });
  link.click();
  URL.revokeObjectURL(link.href);
}
const calendar = () => {
  const { tour, startDate, days, departure } = trip.value!;
  const first = tour.itinerary[0]?.hours?.[0];
  saveFile(`${code}.ics`, calendarFile({ code, title: `Đi Đâu: ${tour.title}`, startDate, days, pickup: departure.pickup, first: first ? `${first.at} ${first.text}` : '' }), 'text/calendar');
};
const left = computed(() => daysBetween(today(), trip.value!.startDate));
async function send() {
  if (await run(() => api(`/bookings/${code}/review`, { method: 'POST', body: review }), 'Cảm ơn bạn. Đánh giá sẽ hiện sau khi được duyệt.')) await refresh();
}
</script>

<template>
  <div v-if="trip" class="rong trang nhuom" :style="toneOf(trip.tour.slug)">
    <p v-if="fresh" class="tin tot chuc" role="status">Chỗ đã là của bạn. Chúng tôi vừa gửi xác nhận tới {{ trip.contact.email }}.</p>
    <section class="ve" :class="{ fresh }">
      <div class="ve-anh"><img :src="photoOf(trip.tour.slug)" alt="" width="1600" height="1000"><b aria-hidden="true">{{ place.name }}</b></div>
      <div class="ve-chu">
        <h1>{{ trip.tour.title }}</h1>
        <dl><div><dt>Khởi hành</dt><dd>{{ weekday(trip.startDate) }}, {{ formatDay(trip.startDate) }}</dd></div><div><dt>Trở về</dt><dd>{{ formatDay(addDays(trip.startDate, trip.days - 1)) }}</dd></div><div><dt>Từ</dt><dd>{{ trip.tour.from }}</dd></div><div><dt>Số khách</dt><dd>{{ trip.party.adult + trip.party.child + trip.party.infant }}</dd></div></dl>
      </div>
      <div class="ve-cuong"><span class="mo">Mã đặt chỗ</span><b class="hep">{{ code }}</b><i class="vach-ma" aria-hidden="true" /></div>
      <span class="con-dau" :class="trip.status">{{ STAMPS[trip.status] }}</span>
      <span v-if="fresh" class="giay-mau" aria-hidden="true"><i v-for="piece in 36" :key="piece" :style="{ '--x': `${(piece * 37) % 100}%`, '--tre': `${(piece % 9) * 0.09}s`, '--quay': `${(piece * 97) % 720}deg`, '--mau': ['#d9352b', '#f2c14e', '#17687f', '#24503a', '#f38cb1'][piece % 5] }" /></span>
    </section>

    <ol v-if="!['cancelled', 'expired'].includes(trip.status)" class="duong" :aria-label="`Tình trạng: ${BOOKING_LABELS[trip.status]}`">
      <li v-for="step in steps" :key="step.label" :class="{ done: step.done }"><i aria-hidden="true" />{{ step.label }}</li>
    </ol>
    <p v-else-if="trip.cancel" class="tin loi">Đã hủy: {{ trip.cancel.reason }}. Phí hủy {{ formatVnd(trip.cancel.fee) }}, hoàn lại {{ formatVnd(trip.cancel.refund) }}.</p>

    <div class="than">
      <div class="cot">
        <section v-if="trip.departure" class="bang">
          <div class="hang giua"><h2>Ngày lên đường</h2><b v-if="live && left >= 0" class="con-ngay hep">{{ left ? `Còn ${left} ngày` : 'Hôm nay' }}</b></div>
          <p>Đón tại <b>{{ trip.departure.pickup }}</b></p>
          <p v-if="trip.departure.guide">Hướng dẫn viên {{ trip.departure.guide.name }}, <a :href="`tel:${trip.departure.guide.phone}`">{{ trip.departure.guide.phone }}</a></p>
          <p v-else-if="live" class="mo">Hướng dẫn viên được phân công trước ngày đi, chúng tôi sẽ báo cho bạn.</p>
          <p v-if="live && trip.departure.status === 'open'" class="tin">Chuyến cần thêm {{ Math.max(0, trip.departure.minGuests - trip.departure.paidSeats) }} khách để khởi hành. Nếu không đủ, bạn được hoàn 100%.</p>
          <p v-else-if="live && trip.departure.status === 'confirmed'" class="tin tot">Chuyến đã đủ khách và chắc chắn khởi hành.</p>
        </section>
        <section class="bang">
          <div class="hang giua"><h2>Khách đi cùng</h2><NuxtLink v-if="editable" :to="`/dat-cho/${code}`">Sửa danh sách khách</NuxtLink></div>
          <div class="cuon"><table><tbody><tr v-for="person in trip.passengers" :key="person._id"><td><b>{{ person.name }}</b></td><td>{{ KINDS[person.kind as Kind] }}</td><td class="so">{{ formatDay(person.birthday) }}</td><td class="mo">{{ person.note }}</td></tr></tbody></table></div>
        </section>
        <section v-if="trip.status === 'completed'" class="bang">
          <h2>{{ trip.review ? 'Đánh giá của bạn' : 'Chuyến đi thế nào?' }}</h2>
          <p v-if="trip.review?.status === 'pending'" class="mo">Đang chờ duyệt, bạn vẫn sửa được.</p>
          <form class="cot" @submit.prevent="send">
            <div class="sao" role="radiogroup" aria-label="Điểm">
              <label v-for="star in 5" :key="star" :class="{ on: star <= review.rating }"><input v-model="review.rating" type="radio" name="sao" :value="star" class="an-chu"><svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.400 4.700L18.200 22 12 17.900 5.800 22l1.600-7.700L2 9.600 9 9z" /></svg><span class="an-chu">{{ star }} trên 5</span></label>
            </div>
            <label class="o">Kể cho người đi sau<textarea v-model="review.comment" rows="3" minlength="10" maxlength="1000" required /></label>
            <button class="nut">Gửi đánh giá</button>
          </form>
        </section>
        <section class="bang">
          <h2>Lịch trình</h2>
          <div class="lich"><details v-for="(stop, index) in trip.tour.itinerary" :key="index" :open="index === 0"><summary><b class="hep">{{ formatDay(addDays(trip.startDate, index)).slice(0, 5) }}</b>{{ stop.title }}</summary><p v-if="!stop.hours?.length">{{ stop.text }}</p><ul v-else><li v-for="hour in stop.hours" :key="hour.at + hour.text"><time class="hep so">{{ hour.at }}</time><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="signOf(hour.text)" /></svg>{{ hour.text }}</li></ul></details></div>
        </section>
        <section v-if="live && trip.tour.bring?.length" class="bang"><h2>Xếp gì vào ba lô</h2><TourPacking :slug="trip.tour.slug" :items="trip.tour.bring" /></section>
      </div>

      <aside class="bang cot">
        <h2>Thanh toán</h2>
        <dl class="so">
          <div><dt>Tổng tiền</dt><dd>{{ formatVnd(trip.quote.total) }}</dd></div>
          <div v-for="payment in trip.payments" :key="payment.ref + payment.kind" :class="{ hoan: payment.kind === 'refund' }"><dt>{{ payment.kind === 'balance' && payment.amount >= trip.quote.total ? 'Trả đủ một lần' : PAYMENTS[payment.kind] }}</dt><dd>{{ payment.kind === 'refund' ? '−' : '' }}{{ formatVnd(Math.abs(payment.amount)) }}</dd></div>
          <div v-if="['held', 'deposited'].includes(trip.status)" class="tong hep"><dt>Còn phải trả</dt><dd>{{ formatVnd(trip.quote.total - trip.paid) }}</dd></div>
        </dl>
        <p v-if="trip.status === 'deposited' && trip.quote.balanceDue" class="mo">Trả trước {{ formatDay(trip.quote.balanceDue) }} để giữ chỗ.</p>
        <NuxtLink v-for="option in trip.options" :key="option.kind" class="nut" :to="{ path: '/cong-thanh-toan', query: { ma: code, loai: option.kind, tien: option.amount, ky: option.token } }">{{ option.label }}</NuxtLink>
        <button v-if="['paid', 'completed'].includes(trip.status)" class="nut" type="button" @click="ticket">Tải vé PDF</button>
        <button v-if="trip.moves.length" class="nut phu" type="button" @click="moving = true">Đổi ngày đi</button>
        <button v-if="trip.cancelNow" class="nut phu" type="button" @click="cancelling = true">Hủy chuyến</button>
        <button v-if="live" class="nut phu" type="button" @click="calendar">Thêm vào lịch</button>
        <NuxtLink class="nut phu" :to="`/nhan-tin?chuyen=${code}`">Nhắn Đi Đâu</NuxtLink>
        <NuxtLink v-if="!live && trip.status !== 'held'" class="nut" :to="`/tour/${trip.tour.slug}#dat`">Đặt lại tour này</NuxtLink>
        <NuxtLink to="/chinh-sach">Xem phí hủy theo ngày</NuxtLink>
      </aside>
    </div>

    <ModalBox v-model="moving" title="Đổi ngày đi">
      <form class="cot" @submit.prevent="move">
        <p>Miễn phí, đổi được một lần. Giá tính lại theo chuyến mới.</p>
        <label class="o">Ngày mới<select v-model="target" required><option value="" disabled>Chọn ngày</option><option v-for="item in trip.moves" :key="item.id" :value="item.id">{{ weekday(item.startDate) }}, {{ formatDay(item.startDate) }}, {{ formatVnd(item.price) }}, còn {{ item.left }} chỗ</option></select></label>
        <div class="hang"><button class="nut">Đổi sang ngày này</button><button type="button" class="nut phu" @click="moving = false">Giữ ngày cũ</button></div>
      </form>
    </ModalBox>
    <ModalBox v-model="cancelling" title="Hủy chuyến này?">
      <form v-if="trip.cancelNow" class="cot" @submit.prevent="cancel">
        <p>Hủy hôm nay mất phí <b>{{ formatVnd(trip.cancelNow.fee) }}</b> ({{ Math.round(trip.cancelNow.rate * 100) }}% tổng tiền). Bạn nhận lại <b>{{ formatVnd(trip.cancelNow.refund) }}</b> trên số đã trả.</p>
        <label class="o">Lý do<input v-model.trim="reason" minlength="3" maxlength="200" required></label>
        <div class="hang"><button class="nut">Hủy chuyến</button><button type="button" class="nut phu" @click="cancelling = false">Giữ lại</button></div>
      </form>
    </ModalBox>
  </div>
</template>

<style scoped>
.con-ngay { padding: 0.4rem 0.9rem; border-radius: 7px; background: var(--vach); font-size: 1.15rem; }
.lich { margin-top: 0.6rem; }
.lich details { border-top: 1px solid var(--vien); }
.lich summary { display: flex; gap: 1rem; padding: 0.8rem 0; font-weight: 700; cursor: pointer; }
.lich summary b { color: var(--sac); font-size: 1.15rem; }
.lich ul { display: grid; gap: 0.6rem; margin: 0 0 1.2rem; padding: 0; list-style: none; }
.lich li { display: grid; grid-template-columns: 3.2rem 30px 1fr; gap: 0.7rem; align-items: center; }
.lich svg { width: 30px; height: 30px; padding: 6px; border-radius: 50%; background: var(--nen); fill: none; stroke: var(--sac); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
/* nền màu của nơi đến tràn ra hết bề ngang trang */
.nhuom { background: var(--nen); box-shadow: 0 0 0 100vmax var(--nen); clip-path: inset(0 -100vmax); }
.ve { position: relative; display: grid; grid-template-columns: 300px 1fr 210px; min-height: 230px; border-radius: 14px; background: radial-gradient(circle at 0 0, transparent 13px, #fff 14px) calc(100% - 197px) -14px / 28px 28px no-repeat, #fff; box-shadow: 0 18px 34px -18px rgb(35 41 47 / 0.5); }
.ve-anh { position: relative; overflow: hidden; border-radius: 14px 0 0 14px; }
.ve-anh img { width: 100%; height: 100%; object-fit: cover; }
.ve-anh b { position: absolute; inset: 0.9rem 0 auto; color: #fffdf7; font: 400 1.9rem/1.1 var(--ap); text-align: center; text-shadow: 0 0 18px rgb(20 30 50 / 0.45); }
.ve-chu { display: grid; gap: 1.1rem; align-content: center; padding: 1.5rem 1.8rem; }
.ve-chu h1 { font-size: clamp(1.5rem, 2.4vw, 2.1rem); }
.ve-chu dl { grid-template-columns: repeat(2, auto); gap: 0.6rem 2rem; justify-content: start; }
.ve-chu dl div { display: block; }
.ve-chu dt { color: var(--nhua-nhat); font-size: 0.97rem; line-height: 1.3; }
.ve-chu dd { font: 700 1.25rem/1.3 var(--hep); }
.ve-cuong { position: relative; display: grid; gap: 0.3rem; align-content: end; padding: 1.4rem 1.4rem 1.5rem; border-left: 3px dashed #b9c6cc; }
.ve-cuong::before, .ve-cuong::after { content: ''; position: absolute; left: -14px; width: 26px; height: 26px; border-radius: 50%; background: var(--nen); }
.ve-cuong::before { top: -13px; }
.ve-cuong::after { bottom: -13px; }
.ve-cuong b { font-size: 1.35rem; }
.vach-ma { height: 46px; background: repeating-linear-gradient(90deg, var(--nhua) 0 3px, transparent 3px 5px, var(--nhua) 5px 6px, transparent 6px 10px, var(--nhua) 10px 14px, transparent 14px 17px); }
.con-dau { position: absolute; top: 1.5rem; right: 1.2rem; padding: 0.45rem 0.8rem; border: 4px double currentColor; border-radius: 8px; color: var(--moc); font: 700 1.55rem/1 var(--hep); transform: rotate(-9deg); mix-blend-mode: multiply; opacity: 0.88; }
.con-dau.completed, .con-dau.expired { color: var(--nhua-nhat); }
.con-dau.paid { color: var(--rung); }
.fresh .con-dau { animation: dong-dau 0.55s 0.5s cubic-bezier(0.5, 0, 0.9, 0.4) both; }
@keyframes dong-dau { from { transform: rotate(14deg) scale(3.4); opacity: 0; } 70% { transform: rotate(-9deg) scale(0.9); opacity: 1; } to { transform: rotate(-9deg) scale(1); opacity: 0.88; } }
.giay-mau { position: absolute; z-index: 5; inset: 0; pointer-events: none; }
.giay-mau i { position: absolute; top: -30px; left: var(--x); width: 11px; height: 17px; background: var(--mau); opacity: 0; animation: roi 2.6s calc(0.95s + var(--tre)) cubic-bezier(0.2, 0.6, 0.6, 1) both; }
@keyframes roi { 0% { transform: translateY(40px) rotate(0); opacity: 0; } 12% { transform: translateY(-90px) rotate(90deg); opacity: 1; } 80% { opacity: 1; } to { transform: translateY(430px) rotate(var(--quay)) rotateX(320deg); opacity: 0; } }
@media (max-width: 900px) { .ve { grid-template-columns: 1fr; background: #fff; } .ve-anh { height: 190px; border-radius: 14px 14px 0 0; } .ve-cuong { border-top: 3px dashed #b9c6cc; border-left: 0; } .ve-cuong::before { top: -14px; left: -13px; } .ve-cuong::after { top: -14px; right: -13px; bottom: auto; left: auto; } .con-dau { top: 160px; background: #fff; mix-blend-mode: normal; } }
.chuc { margin-bottom: 1.4rem; font-size: 1.15rem; }
.duong { display: grid; grid-template-columns: repeat(4, 1fr); margin: 1.8rem 0; padding: 0; background: repeating-linear-gradient(90deg, var(--vach) 0 22px, transparent 22px 40px) 0 13px / 100% 4px no-repeat, linear-gradient(var(--nhua), var(--nhua)) 0 0 / 100% 30px no-repeat; border-radius: 15px; list-style: none; font: 700 1.1rem/1.2 var(--hep); }
.duong li { display: grid; justify-items: center; gap: 0.4rem; color: var(--nhua-nhat); }
.duong i { width: 24px; height: 30px; border: 2px solid var(--nhua); border-radius: 12px 12px 2px 2px; background: #b9c3c8; }
.duong .done { color: var(--nhua); }
.duong .done i { background: linear-gradient(var(--moc) 45%, #fff 45%); }
.than { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 1.8rem; align-items: start; }
.cot { display: grid; gap: 1.1rem; }
section.bang { display: grid; gap: 0.7rem; }
aside { position: sticky; top: 96px; }
dl { display: grid; gap: 0.35rem; margin: 0; }
dl div { display: flex; justify-content: space-between; gap: 1rem; }
dd { margin: 0; }
.tong { font-size: 1.35rem; }
.hoan { color: var(--rung); }
.cuon { overflow-x: auto; }
.sao { display: flex; gap: 0.2rem; }
.sao label { cursor: pointer; }
.sao path { fill: #fff; stroke: var(--nhua); stroke-width: 1.5; transition: fill 0.15s; }
.sao .on path { fill: var(--vach); }
.sao label:focus-within svg { outline: 3px solid var(--bien-dam); }
@media (max-width: 900px) { .than { grid-template-columns: 1fr; } aside { position: static; } }
</style>
