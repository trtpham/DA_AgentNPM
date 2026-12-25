<script setup lang="ts">
import { CANCEL_TIERS, MOVE_BEFORE, POLICY, addDays, cancelBooking, formatVnd, today } from '@didau/rules';

definePageMeta({ hero: 'toi' });
useHead({ title: 'Đặt cọc và phí hủy' });
const tiers = CANCEL_TIERS.map((tier, index) => ({ from: tier.from, rate: tier.rate, label: index === 0 ? `Trước từ ${tier.from} ngày` : tier.from > 0 ? `Trước ${tier.from} đến ${CANCEL_TIERS[index - 1]!.from - 1} ngày` : `Trước dưới ${CANCEL_TIERS[index - 1]!.from} ngày` }));
const total = ref(6_000_000);
const before = ref(20);
const current = computed(() => tiers.findIndex((tier) => before.value >= tier.from));
const sample = computed(() => cancelBooking({ total: total.value, paid: total.value, startDate: addDays(today(), before.value), today: today() }));
const FACTS = computed(() => [['15 phút', 'Chỗ được giữ từ lúc bạn chọn ngày.'], [`${POLICY.DEPOSIT_RATE * 100}%`, `Tiền cọc. Phần còn lại trả trước ngày đi ${POLICY.BALANCE_BEFORE} ngày.`], [`${MOVE_BEFORE} ngày`, 'Báo trước chừng này thì được đổi ngày một lần, miễn phí.'], ['100%', 'Hoàn đủ nếu chúng tôi hủy vì thiếu khách hoặc thời tiết.']]);
const MARKS = [
  ['Hôm nay', 'Giữ chỗ và đặt cọc', `Điền tên khách trong 15 phút, trả ${POLICY.DEPOSIT_RATE * 100}% hoặc trả đủ.`],
  [`Trước ${MOVE_BEFORE} ngày`, 'Hạn đổi ngày', 'Sau mốc này chỉ còn hủy, tính phí theo bảng ở trên.'],
  [`Trước ${POLICY.BALANCE_BEFORE} ngày`, 'Hạn trả nốt', 'Trả đủ thì vé có mã QR xuất hiện trong mục Chuyến đi.'],
  ['Trước 3 ngày', 'Chốt đoàn', 'Đủ khách thì có tên người dẫn. Thiếu khách thì hoàn tiền.'],
  ['Trước 2 ngày', 'Hạn sửa tên khách', 'Sau mốc này danh sách đã gửi cho bảo hiểm và khách sạn.'],
  ['Ngày đi', 'Quét vé ở điểm đón', 'Mang giấy tờ gốc. Xe chờ tối đa 15 phút.'],
] as const;
const WHO = [
  ['Tàu, xe hoặc máy bay hoãn', 'Xếp lại lịch, lo bữa ăn và chỗ nghỉ phát sinh', 'Không phải trả thêm'],
  ['Thời tiết xấu giữa chuyến', 'Đổi điểm đến tương đương, hoàn vé tham quan chưa dùng', 'Đồng ý với lịch mới'],
  ['Bạn ốm trước ngày đi', 'Đổi tên khách miễn phí tới trước 2 ngày', 'Phí hủy nếu không ai đi thay'],
  ['Mất đồ cá nhân', 'Gọi lại các điểm đã qua, gửi trả nếu tìm thấy', 'Tự giữ đồ có giá trị'],
  ['Muốn về sớm', 'Giúp mua vé về', 'Tiền vé về, phần chưa đi không hoàn'],
] as const;
</script>

<template>
  <ScenePage slug="quy-nhon" kind="gon" title="Đặt cọc và phí hủy" lead="Nói rõ từ đầu để lúc đổi kế hoạch bạn không bị bất ngờ.">
    <div class="so-lon"><div v-for="[big, text] in FACTS" :key="big"><b>{{ big }}</b><p>{{ text }}</p></div></div>
    <h2 class="muc-lon">Bạn hủy hôm nay thì mất bao nhiêu?</h2>
    <section class="bang thu">
      <div class="keo">
        <label class="o">Tổng tiền tour<input v-model.number="total" type="number" min="0" step="100000"></label>
        <label class="o">Còn {{ before }} ngày nữa là khởi hành<input v-model.number="before" type="range" min="0" max="40"></label>
        <p class="kq"><span>Phí hủy</span><b>{{ formatVnd(sample.fee) }}</b></p>
        <p>Nếu đã trả đủ, bạn nhận lại {{ formatVnd(sample.refund) }}.</p>
      </div>
      <ol class="doc"><li v-for="(tier, index) in tiers" :key="tier.label" :class="{ nay: index === current }"><i :style="{ height: `${28 + tier.rate * 172}px` }"><b>{{ Math.round(tier.rate * 100) }}%</b></i><span>{{ tier.label }}</span></li></ol>
    </section>
    <div class="hai">
      <section><h2>Quá hạn trả nốt</h2><p>Đến hạn mà chưa trả đủ, lượt đặt tự hủy và tính phí theo bảng trên. Chúng tôi nhắc bạn qua email và mục Thông báo.</p></section>
      <section><h2>Khi đổi ngày</h2><p>Giá tính theo chuyến mới: thiếu thì trả thêm, thừa thì hoàn lại. Mỗi lượt đặt đổi được một lần.</p></section>
      <section><h2>Khi chúng tôi hủy</h2><p>Trước ngày đi 3 ngày mà chuyến chưa đủ khách tối thiểu, hoặc thời tiết không cho phép, bạn nhận lại toàn bộ số đã trả.</p></section>
    </div>
    <h2 class="muc-lon">Một lượt đặt đi qua những mốc nào</h2>
    <ol class="moc"><li v-for="[when, title, text] in MARKS" :key="title"><span class="hep">{{ when }}</span><b class="hep">{{ title }}</b><p>{{ text }}</p></li></ol>
    <h2 class="muc-lon">Ai lo việc gì</h2>
    <div class="bang bao"><table><thead><tr><th scope="col">Tình huống</th><th scope="col">Đi Đâu lo</th><th scope="col">Bạn lo</th></tr></thead><tbody><tr v-for="[what, us, you] in WHO" :key="what"><th scope="row">{{ what }}</th><td>{{ us }}</td><td>{{ you }}</td></tr></tbody></table></div>
  </ScenePage>
</template>

<style scoped>
.so-lon { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 1.6rem 2rem; }
.so-lon b { color: var(--sac); font: 400 clamp(1.8rem, 3.4vw, 2.7rem)/1.2 var(--ap); }
.muc-lon { margin: 3.6rem 0 1.2rem; font: 400 clamp(1.5rem, 3vw, 2.2rem)/1.2 var(--ap); }
.thu { display: grid; grid-template-columns: 1fr 1.5fr; gap: 2.6rem; padding: 2rem; box-shadow: 0 26px 44px -28px rgb(95 36 69 / 0.6); }
.keo { display: grid; gap: 1.1rem; align-content: center; }
.kq span { display: block; color: var(--nhua-nhat); }
.kq b { font: 400 2.5rem/1.15 var(--ap); }
input[type='range'] { padding: 0; accent-color: var(--moc); }
.doc { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.8rem; align-items: end; margin: 0; padding: 0; list-style: none; text-align: center; }
.doc li { display: grid; gap: 0.6rem; align-content: end; font-size: 0.97rem; line-height: 1.3; }
.doc span { min-height: 2.6em; }
.doc i { display: grid; place-items: start center; padding-top: 0.5rem; border-radius: 30px 30px 4px 4px; background: #e2d3da; font-style: normal; transition: background 0.3s, transform 0.35s cubic-bezier(0.3, 1.7, 0.5, 1); }
.doc b { font: 700 1.25rem/1 var(--hep); }
.doc .nay i { background: var(--moc); color: #fff; transform: translateY(-8px); }
.moc { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 1.6rem 1.2rem; margin: 0; padding: 0; list-style: none; }
.moc li { position: relative; display: grid; gap: 0.3rem; align-content: start; padding-top: 1.7rem; border-top: 5px solid var(--sac); }
.moc li::before { content: ''; position: absolute; top: -13px; left: 0; width: 21px; height: 21px; border: 5px solid var(--sac); border-radius: 50%; background: #fff; }
.moc span { color: var(--nhua-nhat); font-size: 1.05rem; }
.moc b { font-size: 1.25rem; }
.bao { overflow-x: auto; }
.bao table { min-width: 620px; }
.bao tbody th { width: 28%; font-size: 1.1rem; }
.hai { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 2rem 2.6rem; margin-top: 3rem; }
.hai h2 { margin-bottom: 0.4rem; font-size: 1.6rem; }
@media (max-width: 800px) { .thu { grid-template-columns: 1fr; padding: 1.3rem; } .doc { gap: 0.4rem; } }
</style>
