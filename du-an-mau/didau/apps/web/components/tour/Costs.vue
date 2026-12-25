<script setup lang="ts">
import { CANCEL_TIERS, POLICY, addDays, formatDay, formatVnd, roundThousand, today } from '@didau/rules';
import type { Departure } from '~/utils/types';

/** Bảng giá và phí hủy tính theo đúng chuyến khách đang chọn, không phải con số chung chung. */
const props = defineProps<{ departure: Departure; single: number }>();
const day = today();
const rows = computed(() => [
  ['Người lớn', 'Từ 12 tuổi', formatVnd(props.departure.price)],
  ['Trẻ em', 'Từ 5 đến 11 tuổi, có ghế và suất ăn riêng', formatVnd(roundThousand(props.departure.price * POLICY.CHILD_RATE))],
  ['Em bé', 'Dưới 5 tuổi, ngủ chung với bố mẹ', 'Miễn phí'],
  ...(props.single ? [['Ở phòng một mình', 'Cộng thêm cho cả chuyến', formatVnd(props.single)]] : []),
]);
const tiers = computed(() => CANCEL_TIERS.map((tier, index) => ({
  rate: tier.rate,
  fee: formatVnd(roundThousand(props.departure.price * tier.rate)),
  until: addDays(props.departure.startDate, -tier.from),
  label: tier.from === 0 ? 'Sát ngày đi' : `Tới ${formatDay(addDays(props.departure.startDate, -tier.from)).slice(0, 5)}`,
  hint: tier.from === 0 ? `Dưới ${CANCEL_TIERS[index - 1]!.from} ngày` : `Trước ${tier.from} ngày`,
})));
const current = computed(() => tiers.value.findIndex((tier) => day <= tier.until));
</script>

<template>
  <div class="tien">
    <table>
      <tbody><tr v-for="[who, note, amount] in rows" :key="who"><th scope="row">{{ who }}<small>{{ note }}</small></th><td class="hep so">{{ amount }}</td></tr></tbody>
    </table>
    <p class="mo">Đặt trước {{ POLICY.EARLY_DAYS }} ngày giảm {{ Math.round(POLICY.EARLY_RATE * 100) }}%, nhóm từ {{ POLICY.GROUP_FROM }} người giảm {{ Math.round(POLICY.GROUP_RATE * 100) }}%. Hai mức không cộng dồn, hệ thống lấy mức lợi hơn.</p>
    <h3>Nếu bạn hủy chuyến {{ formatDay(departure.startDate) }}</h3>
    <ol :aria-label="`Phí hủy cho chuyến ${formatDay(departure.startDate)}`">
      <li v-for="(tier, index) in tiers" :key="tier.label" :class="{ qua: index < current, nay: index === current }">
        <span class="thanh" :style="{ height: `${tier.rate * 100}%` }"><b class="hep so">{{ Math.round(tier.rate * 100) }}%</b></span>
        <strong class="hep">{{ tier.label }}</strong><small>{{ tier.hint }}</small><small class="so">{{ tier.fee }}</small>
      </li>
    </ol>
    <p class="mo">Số tiền tính cho một người lớn. Đi Đâu hủy chuyến vì thời tiết hoặc thiếu khách thì hoàn đủ 100%.</p>
  </div>
</template>

<style scoped>
.tien { display: grid; gap: 1rem; }
table { width: 100%; border-collapse: collapse; overflow: hidden; border-radius: 14px; background: #fff; }
th, td { padding: 0.9rem 1.4rem; border-bottom: 1px solid var(--vien); text-align: left; vertical-align: middle; }
tr:last-child > * { border: 0; }
th { font-size: 1.12rem; }
small { display: block; color: var(--nhua-nhat); font-weight: 400; font-size: 0.97rem; }
td { font-size: 1.4rem; text-align: right; white-space: nowrap; }
h3 { margin-top: 1rem; font-size: 1.45rem; }
ol { display: grid; grid-template-columns: repeat(5, 1fr); grid-template-rows: 150px auto auto auto; gap: 0 0.7rem; margin: 0; padding: 0; list-style: none; }
li { display: grid; grid-row: 1 / 5; grid-template-rows: subgrid; justify-items: center; text-align: center; }
.thanh { align-self: end; display: grid; place-items: start center; width: 100%; min-height: 34px; margin-bottom: 0.6rem; padding-top: 0.45rem; border-radius: 9px 9px 0 0; background: color-mix(in srgb, var(--sac) 30%, #fff); }
.thanh b { font-size: 1.2rem; line-height: 1; }
.nay .thanh { background: var(--sac); color: #fff; }
.qua { opacity: 0.45; }
.nay strong::after { content: 'hôm nay ở mức này'; display: block; color: var(--sac); font: 700 0.92rem/1.3 Lato, sans-serif; }
strong { font-size: 1.1rem; }
@media (max-width: 620px) { th, td { padding: 0.8rem 0.9rem; } ol { gap: 0 0.35rem; } .thanh b { font-size: 1rem; } li small { font-size: 0.82rem; } strong { font-size: 0.95rem; } }
</style>
