<script setup lang="ts">
import { type Quote, REGIONS, formatDay, formatVnd, weekday } from '@didau/rules';
import type { Party, TourDetail } from '~/utils/types';

const route = useRoute();
const api = useApi();
const { user } = useSession();
const { show, run } = useNotes();
const slug = computed(() => String(route.params.slug));
const { data: tour, error } = await useLoad<TourDetail>(`tour-${slug.value}`, () => `/tours/${slug.value}`);
if (error.value || !tour.value) throw lostPage(error.value, 'Không tìm thấy tour');
definePageMeta({ hero: 'sang' });
useHead({ title: tour.value.title });

const { remember } = useSeen();
onMounted(() => remember(tour.value!));

const LEVELS = ['', 'Nhẹ nhàng', 'Vừa sức', 'Cần sức khỏe tốt'];
const chosen = ref(tour.value.departures.find((item) => item.id === route.query.chuyen)?.id ?? tour.value.departures.find((item) => item.left > 0)?.id ?? tour.value.departures[0]?.id ?? '');
const departure = computed(() => tour.value!.departures.find((item) => item.id === chosen.value));
const party = reactive<Party>({ adult: 2, child: 0, infant: 0 });
const singleRooms = ref(0);
const voucher = ref('');
const usedVoucher = ref('');
const price = ref<Quote | null>(null);
const problem = ref('');
/** Lỗi của mã ưu đãi đứng yên tới khi khách gõ lại; giá thì vẫn tính tiếp như không có mã. */
const wrongCode = ref('');
const busy = ref(false);
const need = computed(() => party.adult + party.child);
const full = computed(() => Boolean(departure.value && departure.value.left < need.value));

const ask = useDebounceFn(async () => {
  if (!chosen.value) return;
  problem.value = '';
  try {
    price.value = await api<Quote>(`/departures/${chosen.value}/quote`, { method: 'POST', body: { party, singleRooms: singleRooms.value, voucher: usedVoucher.value || undefined } });
  } catch (cause) {
    if (usedVoucher.value) {
      wrongCode.value = errorText(cause);
      usedVoucher.value = '';
      return;
    }
    problem.value = errorText(cause);
    price.value = null;
  }
}, 180);
watch([chosen, party, singleRooms, usedVoucher], ask);
watch(voucher, () => { wrongCode.value = ''; });
onMounted(ask);

// số chỗ đổi ngay khi có người khác giữ hoặc trả chỗ
const { data: live } = useEventSource(import.meta.client ? `/api/tours/${slug.value}/seats` : undefined, [], { autoReconnect: { retries: 5, delay: 4_000 } });
const flash = ref('');
watch(live, (text) => {
  if (!text) return;
  const change = JSON.parse(text) as { id: string; left: number; status: 'open' | 'confirmed' };
  const row = tour.value!.departures.find((item) => item.id === change.id);
  if (!row) return;
  Object.assign(row, { left: change.left, status: change.status });
  flash.value = change.id;
  setTimeout(() => { flash.value = ''; }, 1_400);
});

const goLogin = () => navigateTo({ path: '/dang-nhap', query: { ve: `/tour/${slug.value}?chuyen=${chosen.value}` } });
async function hold() {
  if (!user.value) return goLogin();
  busy.value = true;
  const result = await run(() => api<{ code: string }>(`/departures/${chosen.value}/hold`, { method: 'POST', body: { party, singleRooms: singleRooms.value, voucher: usedVoucher.value || undefined } }));
  busy.value = false;
  if (result) await navigateTo(`/dat-cho/${result.code}`);
}
async function wait() {
  if (!user.value) return goLogin();
  const result = await run(() => api<{ message: string }>(`/departures/${chosen.value}/wait`, { method: 'POST', body: { party } }));
  if (result) show(result.message);
}
const wishes = useWish();
onMounted(wishes.load);
const compare = useCompare();

/** Tổng tiền chạy tới số mới thay vì nhảy. */
const calm = usePreferredReducedMotion();
const total = useTransition(() => price.value?.total ?? 0, { duration: 320, disabled: computed(() => calm.value === 'reduce') });

/** Màn hình đứng cắt mất hai bên tranh, cây và núi đè kín chữ; lúc đó cho tên đứng trước. */
const narrow = ref(false);
onMounted(() => { narrow.value = window.matchMedia('(max-width: 640px)').matches; });
const place = computed(() => placeOf(tour.value!.slug, tour.value!.title));
const form = useTemplateRef<HTMLElement>('form');
const formSeen = useElementVisibility(form);

/** Mục lục dính trên đầu, sáng ở phần đang đọc. */
const PARTS = computed(() => ([['lich-trinh', 'Lịch trình'], ['ngu-va-an', 'Ngủ và ăn'], ['thoi-tiet', 'Thời tiết'], ['gia', 'Giá và phí hủy'], ['danh-gia', 'Khách kể'], ['hoi', 'Hỏi đáp']] as const).filter(([id]) => (id === 'danh-gia' ? tour.value!.reviews.length : id === 'thoi-tiet' ? tour.value!.weather?.length : id === 'ngu-va-an' ? tour.value!.food?.length || tour.value!.sleep?.length : true)));
const reading = ref('');
const menu = useTemplateRef<HTMLElement>('menu');
watch(() => reading.value, (id) => { const item = menu.value?.querySelector<HTMLElement>(`[href="#${id}"]`); if (item) menu.value!.scrollTo({ left: item.offsetLeft - 24, behavior: 'smooth' }); });
const spy = () => { reading.value = PARTS.value.findLast(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? 9_999) < 220)?.[0] ?? ''; };
useEventListener('scroll', spy, { passive: true });
onMounted(spy);

const { copy, isSupported } = useClipboard();
const share = async () => {
  const link = window.location.origin + route.path;
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) return navigator.share({ title: tour.value!.title, url: link }).catch(() => undefined);
  if (!isSupported.value) return;
  await copy(link);
  show('Đã chép đường dẫn, gửi cho người đi cùng nhé');
};
const start = computed(() => tour.value!.itinerary[0]?.hours?.[0]);
</script>

<template>
  <article v-if="tour" class="tour" :style="toneOf(tour.slug)">
    <header class="dau">
      <SceneParallax :slug="tour.slug" :behind="narrow && titleSpot(tour.slug)[1] < 1 ? 4 : titleSpot(tour.slug)[0]" class="bia-tour"><template #behind><p class="ten-lon" aria-hidden="true" :style="{ fontSize: `calc(${titleSpot(tour.slug)[1]} * min(${Math.min(21, 128 / place.name.length)}vw, 17rem))` }">{{ place.name }}</p></template></SceneParallax>
      <div class="dai-mau">
        <div class="rong ten">
          <MileStone :km="tour.km" :label="tour.place.split(',')[0]!" />
          <div><h1>{{ tour.title }}</h1><p>{{ REGIONS[tour.region] }}, {{ tour.days === 1 ? 'đi về trong ngày' : `${tour.days} ngày ${tour.days - 1} đêm` }}, khởi hành từ {{ tour.from }}</p></div>
          <a href="#dat" class="nut to">Chọn ngày đi, từ {{ formatVnd(tour.price) }}</a>
        </div>
        <div class="rong gioi">
          <p class="tom">{{ tour.summary }}</p>
          <ul class="noi-bat"><li v-for="item in tour.highlights" :key="item">{{ item }}</li></ul>
          <dl class="thong-so"><div><dt>Phương tiện</dt><dd>{{ tour.transport }}</dd></div><div><dt>Mức vận động</dt><dd>{{ LEVELS[tour.level] }}</dd></div><div v-if="tour.rating.count"><dt>Khách chấm</dt><dd>{{ tour.rating.average.toFixed(1) }} trên 5, {{ tour.rating.count }} đánh giá</dd></div></dl>
        </div>
        <svg class="mep" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 74C210 8 470 112 790 66S1330 6 1600 62V121H0Z" /></svg>
      </div>
    </header>

    <nav class="muc-luc" aria-label="Các phần của trang"><div class="rong"><div ref="menu"><a v-for="[id, label] in PARTS" :key="id" :href="`#${id}`" :class="{ nay: reading === id }">{{ label }}</a></div><button type="button" class="lien-ket" @click="compare.toggle(tour.slug, tour.title)">{{ compare.has(tour.slug) ? 'Đang so sánh' : 'So sánh' }}</button><button type="button" class="lien-ket" @click="share">Gửi cho bạn</button><a href="#dat" class="nut nho">Chọn ngày đi</a></div></nav>

    <TourPhotos :slug="tour.slug" />

    <TourDays :tour="tour" />

    <div class="rong than">
      <div class="noi-dung">
        <section v-if="tour.sleep?.length || tour.food?.length" id="ngu-va-an">
          <template v-if="tour.sleep?.length"><h2 class="de">Đêm ngủ ở đâu</h2><TourStay :places="tour.sleep" /></template>
          <template v-if="tour.food?.length"><h2 class="de cach">Dọc đường ăn gì</h2><TourMenu :dishes="tour.food" /></template>
        </section>
        <section v-if="tour.weather?.length" id="thoi-tiet"><h2 class="de">Đi tháng nào thì hợp</h2><TourClimate :slug="tour.slug" :weather="tour.weather" :month="departure ? Number(departure.startDate.slice(5, 7)) : undefined" /></section>
        <section v-if="tour.bring?.length"><h2 class="de">Xếp gì vào ba lô</h2><p v-if="tour.effort" class="suc">{{ tour.effort }}</p><TourPacking :slug="tour.slug" :items="tour.bring" /></section>
        <section id="gia">
          <h2 class="de">Giá và phí hủy</h2>
          <TourCosts v-if="departure" :departure="departure" :single="tour.singleSupplement" />
          <div class="hai">
            <div><h3>Giá đã gồm</h3><ul><li v-for="item in tour.includes" :key="item">{{ item }}</li></ul></div>
            <div><h3>Chưa gồm</h3><ul><li v-for="item in tour.excludes" :key="item">{{ item }}</li></ul></div>
          </div>
        </section>
        <section class="gap-nhau">
          <div v-if="departure" class="bien-duong"><p>Điểm đón</p><b class="hep">{{ departure.pickup }}</b><span v-if="start">{{ start.at }}, {{ start.text.startsWith('Hôm trước') ? 'tối hôm trước ngày khởi hành' : formatDay(departure.startDate) }}. Có mặt trước 15 phút.</span></div>
          <div v-for="guide in tour.guides.slice(0, 2)" :key="guide.name" class="bang nguoi-dan"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="40" fill="var(--sac)" /><path d="M12 80Q14 56 40 56T68 80Z" fill="#fff" /><circle cx="40" cy="42" r="14" fill="#f0c49a" /><path d="M10 38L40 14L70 38Q40 46 10 38Z" fill="#f2dfa8" stroke="#c9a56b" stroke-width="2" /><path d="M34 44h.01M46 44h.01" stroke="#23292f" stroke-width="3.500" stroke-linecap="round" /><path d="M35 49q5 4 10 0" fill="none" stroke="#23292f" stroke-width="2" stroke-linecap="round" /></svg><div><p>Người dẫn đoàn</p><b class="hep">{{ guide.name }}</b><span>{{ guide.bio }}</span></div></div>
        </section>
      </div>

      <aside>
        <form id="dat" ref="form" class="bang dat" @submit.prevent="hold">
          <h2>Chọn ngày đi</h2>
          <div class="dat-cuon">
          <p v-if="!tour.departures.length" class="tin">Chưa mở chuyến mới. <NuxtLink to="/doan-rieng">Gửi yêu cầu đoàn riêng</NuxtLink>.</p>
          <div class="chuyen" role="radiogroup" aria-label="Ngày khởi hành">
            <label v-for="item in tour.departures" :key="item.id" :class="{ chosen: item.id === chosen, flash: item.id === flash }">
              <input v-model="chosen" type="radio" name="chuyen" :value="item.id">
              <span><b class="so">{{ weekday(item.startDate).replace('Thứ ', 'T. ').replace('Chủ nhật', 'CN') }}, {{ formatDay(item.startDate) }}</b><small>{{ item.status === 'confirmed' ? 'Chắc chắn đi' : `Cần thêm ${Math.max(0, item.minGuests - item.paidSeats)} khách để đi` }}</small></span>
              <span class="phai"><b class="so">{{ formatVnd(item.price) }}</b><small :class="{ it: item.left <= 5 }">{{ item.left ? `Còn ${item.left} chỗ` : 'Hết chỗ' }}</small></span>
              <i class="ghe" :style="{ '--kin': `${Math.round((1 - item.left / item.seats) * 100)}%` }" aria-hidden="true" />
            </label>
          </div>
          <div>
          <CountStepper v-model="party.adult" label="Người lớn" hint="Từ 12 tuổi" :min="1" />
          <CountStepper v-model="party.child" label="Trẻ em" hint="5 đến 11 tuổi, giá 75%" />
          <CountStepper v-model="party.infant" label="Em bé" hint="Dưới 5 tuổi, miễn phí" :max="party.adult" />
          <CountStepper v-if="tour.singleSupplement" v-model="singleRooms" label="Phòng đơn" :hint="`Thêm ${formatVnd(tour.singleSupplement)} mỗi phòng`" :max="party.adult" />
          </div>
          <div class="ma"><input v-model="voucher" aria-label="Mã ưu đãi" placeholder="Mã ưu đãi" maxlength="20"><button type="button" class="nut phu nho" :disabled="!voucher.trim()" @click="usedVoucher = voucher.trim().toUpperCase()">Áp dụng</button></div>
          <p v-if="wrongCode" class="tin loi" role="alert">{{ wrongCode }}</p>
          <p v-if="problem" class="tin loi" role="alert">{{ problem }}</p>
          <dl v-if="price" class="tinh so">
            <div v-for="line in price.lines" :key="line.label"><dt>{{ line.label }} × {{ line.quantity }}</dt><dd>{{ formatVnd(line.amount) }}</dd></div>
            <div v-if="price.discount" class="giam"><dt>{{ price.discount.label }}</dt><dd>−{{ formatVnd(price.discount.amount) }}</dd></div>
            <div v-if="price.voucher" class="giam"><dt>Mã {{ usedVoucher }}</dt><dd>−{{ formatVnd(price.voucher) }}</dd></div>
          </dl>
          </div>
          <div class="dat-chan">
          <dl v-if="price" class="so">
            <div class="tong hep"><dt>Tổng cộng</dt><dd>{{ formatVnd(total) }}</dd></div>
            <p class="mo">{{ price.payInFull ? 'Còn dưới 8 ngày nên cần trả đủ khi đặt.' : `Đặt cọc ${formatVnd(price.deposit)}, trả nốt trước ${formatDay(price.balanceDue!)}.` }}</p>
          </dl>
          <button v-if="full" type="button" class="nut phu" @click="wait">Vào hàng chờ {{ need }} chỗ</button>
          <button v-else class="nut" :disabled="busy || !price">{{ busy ? 'Đang giữ chỗ…' : 'Giữ chỗ 15 phút' }}</button>
          <button type="button" class="lien-ket" @click="wishes.toggle(tour.slug)">{{ wishes.has(tour.slug) ? 'Đã lưu, bấm để bỏ' : 'Lưu để xem sau' }}</button>
          </div>
        </form>
      </aside>
    </div>

    <TourVoices v-if="tour.reviews.length" :tour="tour" />

    <section id="hoi" class="rong hoi"><div><h2 class="de">Hỏi trước khi đi</h2><p>Chưa thấy câu của bạn? Xem thêm ở <NuxtLink to="/hoi-dap">Hỏi đáp</NuxtLink> hoặc <NuxtLink to="/nhan-tin">nhắn cho Đi Đâu</NuxtLink>.</p></div><div><details v-for="item in tour.asks ?? []" :key="item.q"><summary class="hep">{{ item.q }}</summary><p>{{ item.a }}</p></details><details><summary class="hep">Chuyến không đủ khách thì sao?</summary><p>Mỗi chuyến cần tối thiểu {{ departure?.minGuests ?? 8 }} khách. Trước ngày đi 3 ngày mà chưa đủ, chuyến bị hủy và bạn nhận lại toàn bộ tiền.</p></details><details><summary class="hep">Bận đột xuất, đổi ngày được không?</summary><p>Được một lần, miễn phí, nếu báo trước ngày đi ít nhất 10 ngày. Bạn tự đổi trong trang Chuyến đi.</p></details></div></section>

    <a v-show="!formSeen" href="#dat" class="nut nhanh">Chọn ngày đi, từ {{ formatVnd(tour.price) }}</a>

    <section v-if="tour.related.length" class="rong lien-quan"><h2>Cùng vùng</h2><div class="ap-phich"><TourCard v-for="item in tour.related" :key="item.slug" :tour="item" /></div></section>
  </article>
</template>

<style scoped>
.dau { position: relative; }
.tour { overflow-x: clip; background: var(--nen); }
.bia-tour { height: min(88vh, 820px); view-transition-name: bia; }
.bia-tour::after { content: ''; position: absolute; inset: 72% 0 -1px; background: linear-gradient(transparent, var(--goc) 88%); pointer-events: none; }
.dai-mau { position: relative; padding-bottom: 7.5rem; background: var(--goc); color: var(--chu); }
.dai-mau .mep { position: absolute; bottom: -1px; left: 0; width: 100%; height: 84px; fill: var(--nen); }
.ten h1 { text-wrap: balance; }
.ten p { margin-top: 0.6rem; font-size: 1.1rem; }
.gioi { display: grid; grid-template-columns: 1.05fr 1fr; gap: 1.4rem 3.5rem; margin-top: 2rem; }
.nut.to { flex: none; margin-top: 5.2rem; margin-left: auto; padding: 0.95rem 1.5rem; border-radius: 9px; font-size: 1.2rem; }
.ten-lon { padding-top: 11vh; color: #fffdf7; font-family: var(--ap); line-height: 1.1; text-align: center; text-shadow: 0 0 60px rgb(20 30 50 / 0.25); white-space: nowrap; }
.ten { position: relative; z-index: 1; display: flex; align-items: flex-start; gap: 1.6rem; top: -4rem; margin-bottom: -4rem; }
.ten > div:last-child { padding-top: 4.8rem; }
.than { display: grid; grid-template-columns: minmax(0, 1fr) 390px; gap: 3rem; align-items: start; padding-block: 0.5rem 3rem; }
.noi-dung { display: grid; gap: 4.2rem; min-width: 0; }
.de { margin-bottom: 1.3rem; }
.de.cach { margin-top: 3rem; }
.suc { max-width: 40rem; margin-bottom: 1.4rem; font-size: 1.15rem; }
.muc-luc { position: sticky; z-index: 20; top: 66px; margin-bottom: 2.6rem; background: var(--nen); box-shadow: 0 1px 0 rgb(35 41 47 / 0.12); }
.muc-luc .rong { display: flex; align-items: center; gap: 1.4rem; padding-block: 0.55rem; }
.muc-luc .rong > div { position: relative; display: flex; gap: 0.3rem; flex: 1; overflow-x: auto; scrollbar-width: none; }
.muc-luc .rong > div a { flex: none; padding: 0.45rem 0.85rem; border-radius: 7px; color: var(--nhua); font: 700 1.1rem/1.2 var(--hep); text-decoration: none; transition: background 0.2s, color 0.2s; }
.muc-luc .rong > div a:hover { background: color-mix(in srgb, var(--sac) 16%, transparent); }
.muc-luc .rong > div a.nay { background: var(--sac); color: #fff; }
section[id], .lich { scroll-margin-top: 60px; }
.gap-nhau { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 1.2rem; }
.bien-duong { display: grid; align-content: center; gap: 0.3rem; padding: 1.3rem 1.5rem; border: 4px solid #fff; border-radius: 12px; background: #0f5ba8; color: #fff; box-shadow: 0 0 0 3px #0f5ba8, 0 18px 24px -18px #0f5ba8; }
.bien-duong b { font-size: 1.45rem; line-height: 1.25; }
.nguoi-dan { display: grid; grid-template-columns: 78px 1fr; gap: 1.1rem; align-items: center; border-radius: 14px; }
.nguoi-dan b { display: block; font-size: 1.45rem; }
.nguoi-dan p { color: var(--nhua-nhat); }
.hoi { display: grid; grid-template-columns: 1fr 1.7fr; gap: 3rem; padding-block: 3rem; }
.hoi details { border-bottom: 1px solid rgb(35 41 47 / 0.18); }
.hoi summary { padding: 1rem 0; font-size: 1.3rem; cursor: pointer; }
.hoi details p { max-width: 44rem; padding-bottom: 1.2rem; }
.tom { font-size: 1.6rem; line-height: 1.4; }
.noi-bat { display: grid; gap: 0.5rem; margin: 0; font-size: 1.15rem; padding: 0; list-style: none; }
.noi-bat li { padding-left: 1.9rem; background: url('/icon.svg') 0 0.12em / 21px no-repeat; }
.thong-so { display: flex; flex-wrap: wrap; grid-column: 1 / -1; gap: 1rem 3rem; margin: 0; padding-top: 1.2rem; border-top: 1px solid var(--chu-mo); }
dt { color: var(--nhua-nhat); }
.thong-so dt { color: var(--chu-mo); }
dd { margin: 0; }
.thong-so dd { font: 700 1.25rem/1.3 var(--hep); }
.hai { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-top: 2.4rem; }
.hai h3 { font-size: 1.45rem; }
.hai ul { display: grid; gap: 0.4rem; margin: 0.8rem 0 0; padding: 0; list-style: none; }
.hai li { padding-left: 1.9rem; background: radial-gradient(circle at 0.62rem 0.82rem, #2f8a5d 0.62rem, transparent 0.66rem); }
.hai li::before { content: ''; float: left; width: 0.32rem; height: 0.6rem; margin: 0.38rem 0 0 -1.44rem; border: solid #fff; border-width: 0 2.5px 2.5px 0; transform: rotate(42deg); }
.hai div + div li { background: none; }
.hai div + div li::before { width: 0.75rem; height: 0; margin: 0.82rem 0 0 -1.7rem; border: 0; border-top: 3px solid #a3b0b6; transform: none; }
aside { position: sticky; top: 136px; }
.dat { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.6rem; overflow: hidden; padding: 0 1.3rem 1.2rem; border-radius: 16px; box-shadow: 0 30px 50px -30px var(--goc), 0 2px 5px rgb(35 41 47 / 0.12); }
.dat > h2 { margin: 0 -1.3rem 0.3rem; padding: 0.85rem 1.3rem 0.8rem; background: var(--sac); color: #fff; }
.chuyen { display: grid; max-height: 200px; overflow-y: auto; border: 1px solid var(--vien); border-radius: 8px; }
.chuyen label { display: grid; grid-template-columns: auto 1fr auto; gap: 0.6rem; align-items: center; padding: 0.4rem 0.7rem; line-height: 1.4; border-bottom: 1px solid var(--vien); cursor: pointer; transition: background 0.4s; }
.chuyen label:last-child { border: 0; }
.chuyen label.chosen { background: var(--nen); }
.chuyen label.flash { background: var(--vach); transition: none; }
.ghe { grid-column: 2 / -1; height: 5px; border-radius: 3px; background: linear-gradient(var(--sac), var(--sac)) 0 0 / var(--kin) 100% no-repeat, #dbe3e6; transition: background-size 0.6s; }
.chuyen small { display: block; color: var(--nhua-nhat); }
.chuyen small.it { color: var(--moc); font-weight: 700; }
.ma { display: grid; grid-template-columns: 1fr auto; gap: 0.5rem; }
.dat { grid-template-rows: auto minmax(0, 1fr) auto; max-height: calc(100vh - 156px); }
.dat-cuon { display: grid; grid-auto-rows: max-content; align-content: start; gap: 0.6rem; margin-inline: -1.3rem; padding: 0 1.3rem 0.7rem; overflow-y: auto; }
.tinh { display: grid; gap: 0.25rem; margin: 0.2rem 0 0; }
.dat-chan { position: relative; display: grid; gap: 0.6rem; margin-inline: -1.3rem; padding: 0.8rem 1.3rem 0; border-top: 3px dashed #cfd9dd; }
.dat-chan dl { display: grid; gap: 0.2rem; margin: 0; }
.dat-chan dl div { display: flex; justify-content: space-between; gap: 1rem; }
.dat-chan::before, .dat-chan::after { content: ''; position: absolute; top: -12px; width: 22px; height: 22px; border-radius: 50%; background: var(--nen); box-shadow: inset 0 2px 3px rgb(35 41 47 / 0.12); }
.dat-chan::before { left: -11px; }
.dat-chan::after { right: -11px; }
.tinh div { display: flex; justify-content: space-between; gap: 1rem; }
.dat-chan p { white-space: normal; }
.nhanh { display: none; }
#dat { scroll-margin-top: 60px; }
.giam { color: var(--rung); }
.tong { padding-top: 0.4rem; font-size: 1.5rem; }
.tong dt { color: inherit; }
.lien-quan { padding-block: 1rem 4rem; }
.ap-phich { margin-top: 1.4rem; }
@media (max-width: 1000px) { .hoi { grid-template-columns: 1fr; gap: 1rem; } .muc-luc .lien-ket, .muc-luc .nut { display: none; } .gioi { grid-template-columns: 1fr; } .ten .nut.to { display: none; } .than { grid-template-columns: minmax(0, 1fr); } aside { position: static; } .dat { max-height: none; } .nhanh { position: sticky; z-index: 6; bottom: 0.8rem; display: flex; margin: 0 1rem; box-shadow: 0 6px 20px rgb(35 41 47 / 0.35); } }
@media (max-width: 620px) { .hai { grid-template-columns: 1fr; } .bia-tour { height: 62vh; } .ten { flex-direction: column; gap: 1rem; } .tom { font-size: 1.3rem; } .ten > div:last-child { padding-top: 0; }  }
</style>
