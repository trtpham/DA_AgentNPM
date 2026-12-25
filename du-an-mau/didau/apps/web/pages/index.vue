<script setup lang="ts">
import { THEMES, formatDay, formatVnd, inTheme, journeyOf, today } from '@didau/rules';
import type { TerrainView } from '~/utils/terrain';
import type { Paged, TourCard } from '~/utils/types';

interface Home {
  tours: number;
  departures: number;
  guests: number;
  posts: { slug: string; title: string; excerpt: string }[];
  reviews: { rating: number; comment: string; name: string; tour: { title: string; slug: string } }[];
}

definePageMeta({ hero: 'toi' });
const months = Array.from({ length: 4 }, (_, index) => {
  const [year, month] = today().split('-').map(Number) as [number, number];
  const at = new Date(Date.UTC(year, month - 1 + index, 1));
  return { value: at.toISOString().slice(0, 7), label: `tháng ${at.getUTCMonth() + 1}` };
});
const wish = reactive({ region: '', month: '', guests: 2, maxDays: '' });
const { data: home } = await useLoad<Home>('home', '/home');
const { data: all } = await useLoad<Paged<TourCard>>('home-all', '/tours?size=60');
const { data: found } = await useLoad<Paged<TourCard>>('home-found', '/tours', () => ({ size: 60, region: wish.region || undefined, month: wish.month || undefined, guests: wish.guests, maxDays: wish.maxDays || undefined }));

const picked = ref<string | null>(null);
const matches = computed(() => new Set(found.value?.items.map((tour) => tour.id)));
/** Cột mốc đặt ở điểm dừng thứ hai: thường là nơi chính của chuyến, điểm đầu hay là chặng đường. */
const heart = (tour: TourCard) => tour.stops[Math.min(1, tour.stops.length - 1)]!;
const pins = computed(() => (all.value?.items ?? []).map((tour) => ({ id: tour.id, label: placeOf(tour.slug, tour.title).name, at: heart(tour).at, muted: !matches.value.has(tour.id), rank: rankOf(tour.slug), image: photoOf(tour.slug), note: `${tour.days === 1 ? 'Trong ngày' : `${tour.days} ngày`}, từ ${formatVnd(tour.price)}` })));
/** Kéo thanh giờ sang đêm thì chữ trên bìa và trên đầu trang chuyển sang màu sáng. */
const night = ref(false);
const tone = useHeroTone();
watch(night, (on) => { tone.value = on ? 'sang' : null; });
onBeforeUnmount(() => { tone.value = null; });
const chosen = computed(() => found.value?.items.find((tour) => tour.id === picked.value) ?? null);
const view = computed<TerrainView | null>(() => {
  if (chosen.value) return { points: chosen.value.stops.map((stop) => stop.at), close: true, focus: heart(chosen.value).at };
  return wish.region && found.value?.items.length ? { points: found.value.items.map((tour) => heart(tour).at) } : null;
});
watch(() => ({ ...wish }), () => { picked.value = null; });
const surprise = () => {
  const others = (found.value?.items ?? []).filter((tour) => tour.id !== picked.value);
  picked.value = others[Math.floor(Math.random() * others.length)]?.id ?? picked.value;
  if (width.value < 960) stage.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
const stage = useTemplateRef<HTMLElement>('stage');
const { width } = useWindowSize({ initialWidth: 1280 });
const wide = computed(() => width.value >= 960);
const shift = computed(() => (chosen.value || !wide.value ? 0 : 0.13));
/** Hành trình của tour đang chọn: từ nơi khởi hành tới cửa ngõ rồi qua từng điểm dừng, mỗi chặng một phương tiện. */
const legs = computed(() => (chosen.value ? journeyOf(chosen.value) : []));
const going = reactive({ leg: 0, done: false });
const replay = ref<{ leg: number; key: number } | null>(null);
const again = (leg: number) => { replay.value = { leg, key: Date.now() }; };
watch(picked, () => { Object.assign(going, { leg: 0, done: false }); });
/** Phần bề ngang còn trống giữa bảng chặng đi và thẻ tour. */
const room = computed(() => (wide.value ? Math.max(0.24, (Math.min(1180, width.value - 32) - 700) / width.value) : 0.8));

const month = ref(Number(today().slice(5, 7)));
const season = computed(() => (all.value?.items ?? []).map((tour) => ({ tour, reason: seasonIn(tour.slug, month.value) })).filter((row) => row.reason));
const shelf = useTemplateRef<HTMLElement>('shelf');
const slide = (step: number) => shelf.value?.scrollBy({ left: step * (shelf.value.clientWidth - 28), behavior: 'smooth' });
watch(month, () => shelf.value?.scrollTo({ left: 0 }));
</script>

<template>
  <div>
    <section class="mo-man" :class="{ dem: night, 'dang-di': legs.length }">
      <div ref="stage" class="ban-do"><TerrainMap class="day-khung" :pins="pins" :active="picked" :journey="legs" :replay="replay" :room="room" :caption="!wide" :view="view" :shift="shift" :names="Boolean(wish.region) && !chosen" clock :hint="chosen ? '' : 'Kéo để xoay, bấm một nơi để bay tới'" @pick="picked = $event" @night="night = $event" @leg="(leg, done) => Object.assign(going, { leg, done })" /></div>
      <div class="rong lop-chu">
        <Transition name="doi" mode="out-in">
        <section v-if="chosen && legs.length && wide" :key="chosen.id" class="trai bang-chang">
          <h2 class="lon">Đi thế nào?</h2>
          <p class="mo">{{ chosen.km.toLocaleString('vi-VN') }} km từ {{ chosen.from }}. Bấm một chặng để xem lại.</p>
          <JourneyLegs :legs="legs" :at="going.leg" :done="going.done" @go="again" />
          <p class="hang"><button type="button" class="nut nho" @click="again(0)">Xem lại từ đầu</button><button type="button" class="nut phu nho" @click="picked = null">Chọn nơi khác</button></p>
        </section>
        <div v-else class="trai">
          <h1>Đi đâu?</h1>
          <form class="cau" @submit.prevent>
            Tôi muốn đi
            <select v-model="wish.region" aria-label="Vùng"><option value="">đâu cũng được</option><option value="north">miền Bắc</option><option value="central">miền Trung</option><option value="highlands">Tây Nguyên</option><option value="south">miền Nam</option></select>
            vào
            <select v-model="wish.month" aria-label="Tháng"><option value="">lúc nào cũng được</option><option v-for="item in months" :key="item.value" :value="item.value">{{ item.label }}</option></select>,
            <select v-model.number="wish.guests" aria-label="Số khách"><option :value="1">một mình</option><option :value="2">hai người</option><option :value="4">bốn người</option><option :value="8">tám người</option></select>,
            <select v-model="wish.maxDays" aria-label="Số ngày"><option value="">bao lâu cũng được</option><option value="1">trong ngày</option><option value="2">tối đa 2 ngày</option><option value="3">tối đa 3 ngày</option></select>.
          </form>
          <p class="dem" aria-live="polite">{{ found?.total ? `${found.total} tour còn đủ chỗ. Bấm một nơi trên bản đồ để bay tới đó.` : 'Chưa có tour nào khớp, thử nới tháng hoặc số ngày.' }}</p>
          <p class="hang"><button type="button" class="nut to" :disabled="!found?.total" @click="surprise">Chọn giúp tôi</button><NuxtLink to="/hop-gu" class="nut phu to">Quẹt ảnh tìm tour</NuxtLink></p>
        </div>
        </Transition>
        <Transition name="truot" mode="out-in">
          <article v-if="chosen" :key="chosen.id" class="chon">
            <button type="button" class="dong-lai" aria-label="Quay lại bản đồ cả nước" @click="picked = null">×</button>
            <NuxtLink :to="`/tour/${chosen.slug}`" class="hinh" tabindex="-1"><img :src="photoOf(chosen.slug)" alt="" width="600" height="700"><b :style="{ fontSize: `${Math.min(3, 22 / placeOf(chosen.slug, chosen.title).name.length)}rem` }">{{ placeOf(chosen.slug, chosen.title).name }}</b></NuxtLink>
            <div class="tin-tour">
              <h2>{{ chosen.title }}</h2>
              <p>{{ chosen.summary }}</p>
              <p v-if="chosen.next[0]" class="mo">{{ chosen.days === 1 ? 'Đi trong ngày' : `${chosen.days} ngày` }}, gần nhất {{ formatDay(chosen.next[0].startDate) }}, còn {{ chosen.next[0].left }} chỗ</p>
              <JourneyLegs v-if="legs.length && !wide" :legs="legs" :at="going.leg" :done="going.done" @go="again" />
              <p class="hang giua"><span class="gia hep">{{ formatVnd(chosen.price) }}</span><NuxtLink :to="`/tour/${chosen.slug}`" class="nut">Xem lịch trình</NuxtLink></p>
            </div>
          </article>
        </Transition>
      </div>
      <svg class="bo-bien" viewBox="0 0 1600 130" preserveAspectRatio="none" aria-hidden="true"><path class="song-1" d="M-80 66C120 20 300 96 520 62S900 18 1120 58S1480 92 1700 44V131H-80Z" fill="#ffffff" opacity=".55" /><path class="song-2" d="M-80 82C140 42 320 108 540 78S920 38 1140 74S1500 104 1700 62V131H-80Z" fill="#ffffff" opacity=".85" /><path d="M0 98C200 62 380 118 580 94S960 58 1180 90S1480 112 1600 82V131H0Z" fill="#ffeec7" /></svg>
    </section>

    <section class="muc mua">
      <div class="rong">
        <h2 class="lon">Tháng {{ month }} đi đâu đẹp?</h2>
        <div class="lich-thang" role="group" aria-label="Chọn tháng"><button v-for="item in 12" :key="item" type="button" :aria-pressed="item === month" :aria-label="`Tháng ${item}`" @click="month = item"><span>{{ item }}</span></button></div>
      </div>
      <div ref="shelf" class="ke rong" tabindex="0" role="group" aria-label="Tour hợp với tháng đã chọn"><TransitionGroup name="ap"><TourCard v-for="row in season" :key="row.tour.id" :tour="row.tour" :reason="row.reason" /></TransitionGroup></div>
      <div class="rong hang"><button type="button" class="nut phu nho" @click="slide(-1)">Lùi lại</button><button type="button" class="nut phu nho" @click="slide(1)">Xem tiếp</button></div>
    </section>

    <section class="muc theo-y"><div class="rong">
      <h2 class="lon">Bạn thích kiểu nào?</h2>
      <div class="kieu"><NuxtLink v-for="(theme, index) in THEMES" :key="theme.key" :to="{ path: '/tour', query: { kieu: theme.key } }"><img :src="photoOf(theme.slug, 'nho', index % 2)" alt="" loading="lazy" width="700" height="500"><span><b>{{ theme.label }}</b><i>{{ theme.hint }}</i><em class="hep">{{ (all?.items ?? []).filter((tour) => inTheme(theme.key, tour)).length }} tour</em></span></NuxtLink></div>
    </div></section>

    <section class="muc chieu">
      <i class="mat-troi" aria-hidden="true" />
      <div class="rong tren">
      <h2 class="lon">Sắp lên đường</h2>
      <p class="dan">Các chuyến này đã đủ khách tối thiểu, bạn đặt là đi.</p>
      <DepartureBoard :tours="all?.items ?? []" />
      </div>
      <svg class="nui" viewBox="0 0 1600 260" preserveAspectRatio="none" aria-hidden="true"><path d="M0 170L120 96L210 150L360 40L470 128L590 82L720 160L880 60L1010 142L1130 90L1290 168L1420 74L1600 158V261H0Z" fill="#a4527c" /><path d="M0 214L160 140L280 196L430 118L560 200L740 132L900 206L1060 126L1230 208L1390 138L1600 212V261H0Z" fill="#5a3468" /></svg>
    </section>

    <section class="tran"><h2 class="lon rong">Bốn miền, bốn kiểu nhớ</h2><FourRegions :tours="all?.items ?? []" /></section>

    <section class="cach"><div class="rong"><h2 class="lon">Từ lúc bấm đến lúc lên xe</h2><RoadSteps /></div></section>

    <section class="dem-sao">
      <i class="trang-tron" aria-hidden="true" />
      <div class="rong tren">
      <h2 class="lon">Khách gửi về</h2>
      <p class="dan">{{ home?.guests.toLocaleString('vi-VN') }} lượt khách đã đi, {{ home?.departures }} chuyến đang nhận khách.</p>
      <div class="chong-thiep"><PostCard v-for="(review, index) in home?.reviews" :key="index" :text="review.comment" :name="review.name" :slug="review.tour.slug" :title="review.tour.title" :turn="[-2.2, 1.4, -0.8][index]" /></div>
      </div>
    </section>

    <section class="gan-sang"><div class="rong">
      <h2 class="lon">Đọc trước khi đi</h2>
      <div class="bai-viet"><NuxtLink v-for="post in home?.posts" :key="post.slug" :to="`/cam-nang/${post.slug}`"><span class="anh"><img :src="photoOf(post.slug)" alt="" loading="lazy" width="800" height="500"></span><h3>{{ post.title }}</h3><p>{{ post.excerpt }}</p></NuxtLink></div>
    </div></section>

    <SceneParallax slug="ta-xua-binh-minh" class="ket"><template #behind><p class="di-thoi">Đi thôi</p></template><div class="keu"><NuxtLink to="/tour" class="nut to">Chọn chuyến đầu tiên</NuxtLink></div></SceneParallax>
  </div>
</template>

<style scoped>
.theo-y { background: var(--dat); }
.kieu { display: grid; grid-template-columns: repeat(6, 1fr); grid-auto-rows: 210px; gap: 12px; margin-top: 1.6rem; }
.kieu a { position: relative; grid-column: span 2; overflow: hidden; border-radius: 16px; color: #fff; text-decoration: none; }
.kieu a:nth-child(1) { grid-column: span 4; grid-row: span 2; }
.kieu a:nth-child(n + 4) { grid-column: span 3; }
.kieu img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1); }
.kieu a:hover img { transform: scale(1.06); }
.kieu a::after { content: ''; position: absolute; inset: 30% 0 0; background: linear-gradient(transparent, rgb(11 20 30 / 0.8)); }
.kieu span { position: absolute; z-index: 1; right: 1.3rem; bottom: 1.1rem; left: 1.3rem; display: grid; gap: 0.15rem; }
.kieu b { font: 400 1.35rem/1.2 var(--ap); }
.kieu a:nth-child(1) b { font-size: clamp(1.8rem, 3.6vw, 3rem); }
.kieu i { font-style: normal; }
.kieu em { color: var(--vach); font-size: 1.1rem; font-style: normal; }
@media (max-width: 860px) { .kieu { grid-template-columns: 1fr 1fr; grid-auto-rows: 170px; } .kieu a:nth-child(n) { grid-column: auto; grid-row: auto; } .kieu a:nth-child(1) { grid-column: span 2; } }
.mo-man { position: relative; overflow: hidden; height: 100vh; min-height: 660px; background: linear-gradient(#d3eff0, #9fdbe0); }
.ban-do { position: absolute; inset: 0; scroll-margin-top: 70px; }
.day-khung { width: 100%; height: 100%; }
.mo-man::before { content: ''; position: absolute; z-index: 1; inset: 0; background: linear-gradient(90deg, #eef8f5 6%, rgb(238 248 245 / 0.9) 24%, rgb(238 248 245 / 0) 46%); pointer-events: none; }
.mo-man::after { content: ''; position: absolute; z-index: 1; inset: 0; background: linear-gradient(90deg, rgb(12 20 51 / 0.82) 10%, rgb(12 20 51 / 0) 48%); opacity: 0; pointer-events: none; transition: opacity 0.9s; }
.mo-man::before { transition: opacity 0.9s; }
.ban-do::after { content: ''; position: absolute; z-index: 1; inset: 0 0 auto; height: 104px; background: linear-gradient(rgb(238 248 245 / 0.92), rgb(238 248 245 / 0)); pointer-events: none; transition: opacity 0.9s; }
.dem .ban-do::after { opacity: 0; }
/* đang diễn chuyến đi thì nhường cả sân khấu cho bản đồ, chữ gom vào một tấm bảng */
.dang-di::before, .dang-di::after { opacity: 0 !important; }
.dem::before { opacity: 0; }
.dem::after { opacity: 1; }
.trai { transition: color 0.9s; }
.dem .trai { color: #fff; }
.dem .cau select { color: var(--vach); border-color: var(--vach); }
.dem .cau select:hover { background: rgb(255 255 255 / 0.12); }
.dem .trai .nut.phu { border-color: #fff; color: #fff; background: rgb(255 255 255 / 0.12); }
.day-khung { --day-dieu-khien: 118px; --trai-gio: max(1rem, (100vw - 1180px) / 2); }
.lop-chu { position: relative; z-index: 2; display: grid; grid-template-columns: minmax(0, 33rem) 1fr; align-items: center; height: 100%; pointer-events: none; }
.lop-chu > * > *, .chon { pointer-events: auto; }
.trai { display: grid; gap: 1.3rem; }
/* bảng ở bến xe: nền trắng, đứng yên trong khi bản đồ chuyển động phía sau */
.bang-chang { justify-self: start; align-content: start; gap: 0.7rem; width: 318px; max-height: calc(100vh - 200px); overflow-y: auto; padding: 1.3rem 1.2rem 1.2rem 1.3rem; border-radius: 14px; background: #fffdf7; color: var(--nhua) !important; box-shadow: 0 24px 50px -16px rgb(11 60 75 / 0.6); scrollbar-width: thin; }
.bang-chang h2 { font-size: 1.75rem; }
.bang-chang .hang { margin-top: 0.4rem; }
.bang-chang .nut { white-space: nowrap; }
.dem .bang-chang .nut.phu { border-color: var(--nhua); color: var(--nhua); }
.doi-enter-active { transition: transform 0.5s cubic-bezier(0.2, 1, 0.35, 1), opacity 0.3s; }
.doi-leave-active { transition: transform 0.2s ease-in, opacity 0.18s; }
.doi-enter-from { transform: translateX(-36px); opacity: 0; }
.doi-leave-to { transform: translateX(-24px); opacity: 0; }
.trai h1 { font-size: clamp(3.4rem, 7.4vw, 6.6rem); line-height: 1.02; }
.cau { font: 700 clamp(1.3rem, 2.1vw, 1.8rem) / 1.95 var(--hep); }
.cau select { width: auto; padding: 0 1.5rem 0 0.2rem; border: 0; border-bottom: 4px solid var(--moc); border-radius: 0; background: transparent; color: #b8271e; font: inherit; line-height: 1.35; cursor: pointer; }
.cau select:hover { background: #fff; }
.cau option { color: var(--nhua); font-size: 1.1rem; }
.dem { font-size: 1.12rem; }
.nut.to { padding: 0.95rem 1.7rem; border-radius: 9px; font-size: 1.25rem; }
.trai .nut.phu { background: rgb(255 255 255 / 0.65); }
.trai .nut.phu:hover { background: var(--nhua); }
.chon { position: relative; justify-self: end; width: 344px; border-radius: 6px; background: #fffdf7; box-shadow: 0 24px 50px -16px rgb(11 60 75 / 0.6); }
.hinh { position: relative; display: block; margin: 9px 9px 0; overflow: hidden; color: #fffdf7; text-align: center; text-decoration: none; }
.hinh img { width: 100%; height: min(38vh, 320px); object-fit: cover; }
.hinh b { position: absolute; inset: 0.8rem 0 auto; font-family: var(--ap); font-weight: 400; line-height: 1.15; text-shadow: 0 0 20px rgb(20 30 50 / 0.4); }
.tin-tour { display: grid; gap: 0.5rem; padding: 1rem 1.2rem 1.2rem; }
.tin-tour h2 { font-size: 1.45rem; }
.gia { font-size: 1.6rem; }
.tin-tour .hang { flex-wrap: nowrap; }
.tin-tour .nut { padding-inline: 1rem; }
.dong-lai { position: absolute; z-index: 2; top: -14px; right: -14px; width: 40px; height: 40px; border: 3px solid #fffdf7; border-radius: 50%; background: var(--nhua); color: #fff; font: 700 1.5rem/1 var(--hep); cursor: pointer; }
.truot-enter-active { transition: transform 0.55s cubic-bezier(0.2, 1.1, 0.4, 1), opacity 0.3s; transition-delay: 0.45s; }
.truot-leave-active { transition: transform 0.2s, opacity 0.2s; }
.truot-enter-from { transform: translateY(60px) rotate(4deg); opacity: 0; }
.truot-leave-to { transform: translateX(40px); opacity: 0; }

.lon { font: 400 clamp(1.9rem, 4vw, 3.1rem)/1.15 var(--ap); }
.bo-bien { position: absolute; z-index: 2; bottom: -1px; left: 0; width: 100%; height: 104px; pointer-events: none; }
.song-1 { animation: song 7s ease-in-out infinite alternate; }
.song-2 { animation: song 5s ease-in-out infinite alternate-reverse; }
@keyframes song { from { transform: translate(-40px, 12px); } to { transform: translate(40px, -8px); } }
.muc { padding-block: 3.4rem 0; }
.mua { padding-bottom: 3rem; background: linear-gradient(#ffeec7, #fff7e4 40%, #ffe6bd); }
.chieu { position: relative; overflow: hidden; padding-bottom: 15rem; background: linear-gradient(#ffe6bd, #ffc48f 34%, #f5917c 66%, #c9637f 92%); }
.tren { position: relative; z-index: 1; }
.mat-troi { position: absolute; top: 6rem; left: 50%; width: min(760px, 92vw); aspect-ratio: 1; margin-left: max(-380px, -46vw); border-radius: 50%; background: radial-gradient(circle, #fff6cf 0 54%, rgb(255 236 180 / 0.55) 55%, rgb(255 220 160 / 0) 71%); }
.nui { position: absolute; bottom: -1px; left: 0; width: 100%; height: 220px; }
.dan { margin: 0.4rem 0 1.6rem; font-size: 1.15rem; }
.lich-thang { display: flex; margin-block: 1.4rem 0.4rem; padding: 0.7rem 0.4rem; border-radius: 40px; background: repeating-linear-gradient(90deg, var(--vach) 0 26px, transparent 26px 50px) 0 50% / 100% 4px no-repeat, var(--nhua); }
.lich-thang button { flex: 1; display: grid; place-items: center; padding: 0; border: 0; background: none; cursor: pointer; }
.lich-thang span { display: grid; place-items: end center; width: 38px; height: 44px; padding-bottom: 0.32rem; border-radius: 19px 19px 3px 3px; background: linear-gradient(#8a949b 36%, #dfe5e8 36%); color: var(--nhua); font: 700 1.25rem/1 var(--hep); transition: transform 0.35s cubic-bezier(0.3, 1.8, 0.5, 1); }
.lich-thang button:hover span { transform: translateY(-5px); }
.lich-thang [aria-pressed='true'] span { background: linear-gradient(var(--moc) 36%, #fff 36%); transform: translateY(-9px) scale(1.28); }
/* vừa đúng bốn thẻ trong khổ trang, hai lề đều nhau; phần đệm để bóng và lúc thẻ nghiêng không bị cắt */
.ke { --khe: 1.8rem; display: grid; grid-auto-columns: calc((100% - var(--khe) * 3) / 4); grid-auto-flow: column; column-gap: var(--khe); box-sizing: content-box; overflow-x: auto; padding: 1.8rem 14px 2rem; scroll-padding-inline: 14px; scroll-snap-type: x mandatory; scrollbar-width: none; }
.ke > * { scroll-snap-align: start; }
.ap-enter-active { transition: transform 0.5s cubic-bezier(0.2, 0.9, 0.3, 1), opacity 0.3s; }
.ap-leave-active { position: absolute; opacity: 0; }
.ap-move { transition: transform 0.45s; }
.ap-enter-from { transform: translateY(50px) rotate(3deg); opacity: 0; }
.tran { padding-block: 1.4rem 0; background: linear-gradient(#5a3468, #45306d); color: #fff; }
.tran h2 { margin-bottom: 1.6rem; }
.cach { padding-block: 5rem 4.4rem; background: linear-gradient(#45306d, #2a2557); color: #fff; }
.dem-sao { position: relative; overflow: hidden; padding-block: 4rem 5rem; background: var(--sao), linear-gradient(#2a2557, #141a3d); color: #fff; }
.gan-sang { padding-block: 1rem 6rem; background: var(--sao), linear-gradient(#141a3d, #43407e); color: #fff; }
.dem-sao, .gan-sang { --sao: radial-gradient(circle at 40px 60px, #fff 1.4px, transparent 2px) 0 0 / 310px 290px, radial-gradient(circle at 190px 150px, #ffe9b8 1.8px, transparent 2.4px) 0 0 / 370px 330px, radial-gradient(circle at 260px 40px, #ffffffb0 1px, transparent 1.6px) 0 0 / 290px 210px; }
.trang-tron { position: absolute; top: 4.6rem; right: 9%; width: 120px; height: 120px; border-radius: 50%; background: radial-gradient(circle at 36% 38%, #e9dfbd 0 9%, transparent 10%), radial-gradient(circle at 62% 62%, #e9dfbd 0 13%, transparent 14%), #fff8df; box-shadow: 0 0 56px 10px rgb(255 248 223 / 0.32); }
.cach h2 { margin-bottom: 1.8rem; }
.chong-thiep { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.8rem; }
.bai-viet { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.8rem; margin-top: 1.6rem; }
.bai-viet a { display: grid; gap: 0.4rem; align-content: start; text-decoration: none; }
.anh { overflow: hidden; border-radius: 6px; }
.anh img { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1); }
.bai-viet a:hover img { transform: scale(1.06); }
.bai-viet a:hover h3 { text-decoration: underline; text-decoration-color: var(--moc); text-underline-offset: 4px; }
.ket { height: min(94vh, 820px); }
.ket :deep(.sau)::before { content: ''; position: absolute; z-index: -1; inset: 0 0 60%; background: linear-gradient(#43407e 10%, rgb(67 64 126 / 0)); }
.di-thoi { padding-top: 9vh; color: #fff; font: 400 clamp(4rem, 17vw, 15rem)/1 var(--ap); text-align: center; }
.keu { display: grid; place-items: end center; height: 100%; padding-bottom: 4.5rem; pointer-events: none; }
.keu .nut { pointer-events: auto; }
@media (max-width: 960px) {
  .mo-man { display: grid; grid-template-rows: auto 460px auto; height: auto; min-height: 0; padding-bottom: 60px; }
  .mo-man::before, .mo-man::after, .ban-do::after { display: none; }
  .dem .trai { color: inherit; }
  .dem .cau select { color: #b8271e; }
  .dem .trai .nut.phu { border-color: var(--nhua); color: var(--nhua); }
  .day-khung { --day-dieu-khien: 1rem; --trai-gio: 1rem; }
  .ban-do { position: relative; inset: auto; grid-row: 2; }
  .lop-chu { display: contents; }
  .trai { grid-row: 1; width: min(1180px, 100% - 2rem); margin: 6rem auto 0; }
  .chon { grid-row: 3; justify-self: center; width: calc(100% - 2rem); max-width: 460px; margin-block: -3rem 1.6rem; }
  .chong-thiep, .bai-viet { grid-template-columns: 1fr; }
  .trang-tron { top: 1.4rem; right: 5%; width: 70px; height: 70px; }
}
@media (max-width: 640px) { .lich-thang { padding-inline: 0.8rem; } .lich-thang span { width: 23px; height: 30px; padding-bottom: 0.2rem; font-size: 0.95rem; } .ke { grid-auto-columns: 236px; } }
</style>
