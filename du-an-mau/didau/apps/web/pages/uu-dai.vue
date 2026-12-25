<script setup lang="ts">
import { POLICY, addDays, formatDay, formatVnd, quote, today } from '@didau/rules';
import type { LastSeat } from '~/utils/types';

definePageMeta({ hero: 'sang' });
useHead({ title: 'Ưu đãi' });
interface Voucher { code: string; type: 'percent' | 'fixed'; value: number; minimum: number; cap: number | null; expiresOn: string | null }
const { data } = await useLoad<Voucher[]>('vouchers', '/vouchers');
const { data: last } = await useLoad<LastSeat[]>('sap-kin', '/last-seats');
const { show } = useNotes();
/** Tính thử: cùng một hàm giá mà lúc đặt thật dùng. */
const trial = reactive({ price: 3_000_000, adult: 4, child: 1, ahead: 50, code: '' });
const bill = computed(() => {
  const voucher = data.value?.find((item) => item.code === trial.code) ?? null;
  try {
    return quote({ price: trial.price, startDate: addDays(today(), trial.ahead), today: today(), party: { adult: trial.adult, child: trial.child, infant: 0 }, voucher });
  } catch {
    return null; // số khách chưa hợp lệ, ví dụ không có người lớn
  }
});
const { copy, isSupported } = useClipboard({ legacy: true });
const taken = ref('');
const take = async (code: string) => {
  await copy(code);
  taken.value = code;
  show(`Đã chép mã ${code}`);
};
const AUTO = [
  ['da-lat', `${POLICY.EARLY_DAYS} ngày`, 'Đặt sớm', `Đặt trước ${POLICY.EARLY_DAYS} ngày, giảm ${Math.round(POLICY.EARLY_RATE * 100)}% giá tour.`],
  ['mang-den', `${POLICY.GROUP_FROM} khách`, 'Đi đông', `Nhóm từ ${POLICY.GROUP_FROM} khách, giảm ${Math.round(POLICY.GROUP_RATE * 100)}% giá tour.`],
  ['yok-don', '5 đến 11 tuổi', 'Có trẻ nhỏ', `Trẻ em trả ${Math.round(POLICY.CHILD_RATE * 100)}%, em bé dưới 5 tuổi đi miễn phí.`],
] as const;
</script>

<template>
  <ScenePage slug="hoi-an" title="Ưu đãi" lead="Xé một tấm phiếu, dán mã vào ô đặt chỗ ở trang tour.">
    <div class="phieu">
      <article v-for="(voucher, index) in data" :key="voucher.code" :class="{ xe: taken === voucher.code }">
        <div class="trai" :style="{ background: ['#c8452e', '#17687f', '#5a3468'][index % 3] }"><span>Giảm</span><b>{{ voucher.type === 'percent' ? `${voucher.value}%` : `${voucher.value / 1000}k` }}</b></div>
        <div class="phai-phieu">
          <h2>{{ voucher.code }}</h2>
          <p>Đơn từ {{ formatVnd(voucher.minimum) }}<template v-if="voucher.cap">, giảm tối đa {{ formatVnd(voucher.cap) }}</template>.</p>
          <p class="mo">{{ voucher.expiresOn ? `Dùng đến ${formatDay(voucher.expiresOn)}` : 'Chưa định ngày hết hạn' }}</p>
          <button class="nut" type="button" :disabled="!isSupported" @click="take(voucher.code)">{{ taken === voucher.code ? 'Đã chép' : 'Chép mã' }}</button>
        </div>
      </article>
    </div>
    <h2 class="muc-lon">Tự động giảm, không cần mã</h2>
    <div class="tu-dong"><article v-for="[slug, big, title, text] in AUTO" :key="slug"><img :src="photoOf(slug)" alt="" loading="lazy" width="800" height="500"><div><b>{{ big }}</b><h3>{{ title }}</h3><p>{{ text }}</p></div></article></div>
    <section class="tinh">
      <div class="bang">
        <h2>Tính thử tiền của bạn</h2>
        <div class="luoi">
          <label class="o">Giá tour một người<select v-model.number="trial.price"><option v-for="price in [890000, 1990000, 3000000, 4690000, 6990000]" :key="price" :value="price">{{ formatVnd(price) }}</option></select></label>
          <label class="o">Mã trên phiếu<select v-model="trial.code"><option value="">Không dùng mã</option><option v-for="voucher in data" :key="voucher.code">{{ voucher.code }}</option></select></label>
        </div>
        <div class="hang dem"><CountStepper v-model="trial.adult" label="Người lớn" :min="1" :max="12" /><CountStepper v-model="trial.child" label="Trẻ 5 đến 11 tuổi" :min="0" :max="8" /></div>
        <label class="o">Đặt trước {{ trial.ahead }} ngày<input v-model.number="trial.ahead" type="range" min="1" max="90"></label>
      </div>
      <div v-if="bill" class="hoa-don" aria-live="polite">
        <p v-for="line in bill.lines" :key="line.label" class="hang giua"><span>{{ line.label }} × {{ line.quantity }}</span><span class="so">{{ formatVnd(line.amount) }}</span></p>
        <p v-if="bill.discount" class="hang giua giam"><span>{{ bill.discount.label }}</span><span class="so">−{{ formatVnd(bill.discount.amount) }}</span></p>
        <p v-if="trial.code" class="hang giua giam"><span>{{ bill.voucher ? `Mã ${trial.code}` : `Mã ${trial.code} chưa đủ mức tối thiểu` }}</span><span class="so">−{{ formatVnd(bill.voucher) }}</span></p>
        <p class="hang giua tong hep"><span>Tổng</span><span class="so">{{ formatVnd(bill.total) }}</span></p>
        <p>{{ bill.payInFull ? 'Sát ngày đi nên trả đủ một lần.' : `Cọc hôm nay ${formatVnd(bill.deposit)}, phần còn lại trả trước ngày đi ${POLICY.BALANCE_BEFORE} ngày.` }}</p>
      </div>
    </section>
    <section v-if="last?.length" class="kin">
      <h2 class="muc-lon">Đi trong ba tuần tới, sắp hết chỗ</h2>
      <ul><li v-for="trip in last" :key="trip.id"><NuxtLink :to="`/tour/${trip.tour.slug}`"><img :src="photoOf(trip.tour.slug)" alt="" width="120" height="84" loading="lazy"><div><b class="hep">{{ trip.tour.title }}</b><span>{{ formatDay(trip.startDate) }}, {{ trip.days }} ngày, từ {{ trip.tour.from }}</span></div><p><b class="hep so">{{ formatVnd(trip.price) }}</b><span class="nhan do">Còn {{ trip.left }} chỗ</span></p></NuxtLink></li></ul>
    </section>
    <p class="mo">Đặt sớm và đi đông không cộng dồn, hệ thống lấy mức có lợi hơn cho bạn. Mã trên phiếu trừ thêm sau đó.</p>
  </ScenePage>
</template>

<style scoped>
.phieu { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr)); gap: 1.8rem; }
.phieu article { display: grid; grid-template-columns: 180px 1fr; min-height: 220px; filter: drop-shadow(0 16px 18px rgb(60 30 40 / 0.22)); }
.trai { display: grid; align-content: center; justify-items: center; border-radius: 14px 0 0 14px; color: #fff; transition: transform 0.5s cubic-bezier(0.3, 1.4, 0.5, 1); }
.trai span { font: 700 1.2rem/1 var(--hep); }
.trai b { font: 400 2.6rem/1.2 var(--ap); }
.xe .trai { transform: translateX(-12px) rotate(-3deg); }
.phai-phieu { position: relative; display: grid; gap: 0.4rem; align-content: center; justify-items: start; padding: 1.4rem 1.6rem; border-left: 3px dashed #d9c9c4; border-radius: 0 14px 14px 0; background: radial-gradient(circle at 0 0, transparent 13px, #fff 14px) top / 100% 51% no-repeat, radial-gradient(circle at 0 100%, transparent 13px, #fff 14px) bottom / 100% 51% no-repeat; }
.phai-phieu h2 { font: 400 1.5rem/1.2 var(--ap); letter-spacing: 0.02em; }
.phai-phieu .nut { margin-top: 0.5rem; }
.muc-lon { margin: 4rem 0 1.4rem; font: 400 clamp(1.5rem, 3vw, 2.2rem)/1.2 var(--ap); }
.tinh { display: grid; grid-template-columns: 1.25fr 1fr; gap: 0; margin: 3.6rem 0; filter: drop-shadow(0 24px 24px rgb(60 30 40 / 0.18)); }
.tinh .bang { display: grid; gap: 1.2rem; padding: 1.8rem; border-radius: 16px 0 0 16px; }
.dem { gap: 1rem 2.4rem; }
.hoa-don { display: grid; gap: 0.7rem; align-content: center; padding: 1.8rem; border-left: 3px dashed #d9c9c4; border-radius: 0 16px 16px 0; background: #fff; }
.giam { color: #b8271e; }
.tong { padding-top: 0.8rem; border-top: 2px solid var(--nhua); font-size: 1.7rem; }
.kin ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(480px, 100%), 1fr)); gap: 0.9rem; margin: 0 0 2rem; padding: 0; list-style: none; }
.kin a { display: grid; grid-template-columns: 120px 1fr auto; gap: 1.1rem; align-items: center; padding: 0.7rem 1.1rem 0.7rem 0.7rem; border-radius: 12px; background: #fff; text-decoration: none; transition: transform 0.25s; }
.kin a:hover { transform: translateX(4px); }
.kin img { height: 84px; border-radius: 8px; object-fit: cover; }
.kin div { display: grid; gap: 0.2rem; }
.kin div b { font-size: 1.15rem; line-height: 1.25; }
.kin p { display: grid; gap: 0.4rem; justify-items: end; }
@media (max-width: 800px) { .tinh { grid-template-columns: 1fr; } .tinh .bang { border-radius: 16px 16px 0 0; } .hoa-don { border: 0; border-top: 3px dashed #d9c9c4; border-radius: 0 0 16px 16px; } .kin a { grid-template-columns: 1fr auto; } .kin img { display: none; } }
.tu-dong { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 1.6rem; margin-bottom: 1.4rem; }
.tu-dong article { position: relative; overflow: hidden; border-radius: 12px; color: #fff; }
.tu-dong img { width: 100%; height: 330px; object-fit: cover; transition: transform 0.8s cubic-bezier(0.2, 0.7, 0.2, 1); }
.tu-dong article:hover img { transform: scale(1.07); }
.tu-dong article::after { content: ''; position: absolute; inset: 25% 0 0; background: linear-gradient(transparent, rgb(11 20 30 / 0.85)); }
.tu-dong article > div { position: absolute; z-index: 1; right: 1.3rem; bottom: 1.2rem; left: 1.3rem; }
.tu-dong b { font: 400 1.75rem/1.2 var(--ap); }
@media (max-width: 480px) { .phieu article { grid-template-columns: 112px 1fr; } .trai b { font-size: 1.6rem; } }
</style>
