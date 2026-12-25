<script setup lang="ts">
import { journeyOf } from '@didau/rules';
import type { TourDetail } from '~/utils/types';

/** Lịch trình từng giờ: bản đồ đứng yên một bên, bên kia là con đường; cuộn tới đâu xe chạy tới đó. */
const props = defineProps<{ tour: Pick<TourDetail, 'slug' | 'from' | 'transport' | 'itinerary'> }>();
const itinerary = computed(() => props.tour.itinerary);
const legs = computed(() => journeyOf({ ...props.tour, stops: itinerary.value }));
const view = computed(() => ({ points: itinerary.value.map((stop) => stop.at), close: true }));
/** Xe đứng ở đâu trên hành trình khi khách đang đọc ngày thứ mấy: số chặng đã xong, cộng phần của chặng kế. */
const placeOn = (index: number, part: number) => {
  const next = legs.value.flatMap((leg, i) => (leg.stop === index + 1 ? [i] : []));
  const arrived = legs.value.findLastIndex((leg) => leg.stop <= index) + 1;
  return next.length ? next[0]! + part * next.length : arrived;
};
const days = useTemplateRef<HTMLElement[]>('days');
const day = ref(0);
const travelled = ref(0);
const van = ref(96);
const follow = () => {
  const boxes = (days.value ?? []).map((element) => element.getBoundingClientRect());
  if (!boxes.length) return;
  const line = window.innerHeight * 0.52;
  const index = Math.max(0, boxes.findLastIndex((box) => box.top <= line));
  const box = boxes[index]!;
  const part = Math.min(1, Math.max(0, (line - box.top) / (box.height + 24)));
  day.value = index;
  // xe trên đường đi theo dòng đang đọc; xe trên bản đồ chỉ chạy ở nửa sau của ngày, lúc rời nơi đó
  van.value = box.top - boxes[0]!.top + 96 + part * Math.max(0, box.height - 118);
  travelled.value = placeOn(index, Math.max(0, part * 2 - 1));
};
useEventListener('scroll', follow, { passive: true });
onMounted(follow);
/** Diễn trọn chuyến một lượt, từ nơi khởi hành tới điểm cuối, không cần cuộn. */
const flying = ref(false);
const now = ref(0);
const onLeg = (index: number, done: boolean) => {
  if (!flying.value) return;
  now.value = index;
  day.value = Math.min(itinerary.value.length - 1, legs.value[index]?.stop ?? 0);
  if (done) setTimeout(() => { flying.value = false; follow(); }, 1_600);
};
const fly = () => { flying.value = !flying.value; now.value = 0; if (!flying.value) follow(); };
</script>

<template>
  <section id="lich-trinh" class="rong lich">
    <div class="ban-do-khung">
      <TerrainMap class="ban-do" :journey="legs" :at="flying ? null : travelled" :view="view" clock hint="Kéo để xoay" @leg="onLeg" />
      <button v-if="legs.length" type="button" class="bay hep" :aria-pressed="flying" @click="fly">{{ flying ? 'Dừng' : 'Xem cả chuyến' }}</button>
      <p v-if="flying && legs[now]" class="dang-o hep"><span class="hinh-xe"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="RIDE_SIGNS[legs[now]!.mode]" /></svg></span>{{ legs[now]!.from.name }} đến {{ legs[now]!.to.name }}</p>
      <p v-else class="dang-o hep"><span>Ngày {{ day + 1 }}</span>{{ itinerary[day]?.title }}</p>
    </div>
    <div>
      <h2 class="de">Lịch trình từng giờ</h2>
      <ol class="duong-doc" :style="{ '--xe': `${van}px` }">
        <li v-for="(stop, index) in itinerary" :key="index" ref="days" class="mot-ngay" :class="{ nay: index === day }">
          <span class="ngay hep">Ngày<b>{{ index + 1 }}</b></span>
          <article>
            <h3>{{ stop.title }}</h3>
            <p class="mo">{{ stop.text }}</p>
            <ul v-if="stop.hours?.length" class="gio"><li v-for="hour in stop.hours" :key="hour.at + hour.text"><time class="hep so">{{ hour.at }}</time><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="signOf(hour.text)" /></svg><span>{{ hour.text }}</span></li></ul>
            <p class="an-nghi"><span><b>Bữa ăn có sẵn</b>{{ stop.meals }}</span><span><b>{{ stop.stay.startsWith('Về') ? 'Cuối ngày' : 'Ngủ đêm' }}</b>{{ stop.stay }}</span></p>
          </article>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.lich { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr); gap: 3.2rem; align-items: start; }
.ban-do-khung { position: sticky; top: 140px; }
.ban-do { height: min(calc(100vh - 176px), 660px); border-radius: 18px; background: linear-gradient(#d3eff0, #9fdbe0); box-shadow: 0 26px 40px -24px var(--goc); }
.bay { position: absolute; z-index: 4; top: 1rem; right: 1rem; padding: 0.6rem 1.1rem; border: 0; border-radius: 22px; background: var(--nhua); color: #fff; font-size: 1.1rem; cursor: pointer; }
.bay:hover { background: var(--sac); }
.dang-o { position: absolute; z-index: 3; top: 1rem; left: 1rem; display: flex; align-items: center; gap: 0.7rem; max-width: calc(100% - 11rem); padding: 0.5rem 1.1rem 0.5rem 0.5rem; border-radius: 9px; background: #fff; box-shadow: 0 8px 20px -8px rgb(35 41 47 / 0.6); font-size: 1.2rem; line-height: 1.2; }
.dang-o span { flex: none; padding: 0.4rem 0.7rem; border-radius: 6px; background: var(--sac); color: #fff; }
.dang-o .hinh-xe { padding: 0.3rem; line-height: 0; }
.hinh-xe svg { width: 24px; height: 24px; fill: none; stroke: #fff; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.duong-doc { position: relative; display: grid; gap: 24px; margin: 1.6rem 0 0; padding: 0 0 2.5rem; list-style: none; }
.duong-doc::before { content: ''; position: absolute; top: 20px; bottom: 0; left: 21px; width: 26px; border-radius: 13px; background: repeating-linear-gradient(var(--vach) 0 18px, transparent 18px 34px) 50% 8px / 3px 100% no-repeat, var(--nhua); }
.duong-doc::after { content: ''; position: absolute; top: 0; left: 23px; width: 22px; height: 36px; border-radius: 6px; background: linear-gradient(#dff1f4 0 0) 50% 5px / 14px 6px no-repeat, linear-gradient(#fff 0 0) 50% 14px / 16px 16px no-repeat, #e0352a; box-shadow: 0 3px 8px rgb(0 0 0 / 0.5); transform: translateY(var(--xe)); }
.mot-ngay { position: relative; display: grid; grid-template-columns: 68px minmax(0, 1fr); gap: 1.3rem; }
.ngay { position: relative; z-index: 1; display: grid; grid-template-rows: 38px 1fr; place-items: end center; align-self: start; height: 84px; padding-bottom: 0.35rem; border: 3px solid var(--nhua); border-radius: 33px 33px 4px 4px; background: linear-gradient(#8a949b 39px, #fff 39px); color: #fff; font-size: 1rem; line-height: 1.35; transition: transform 0.4s cubic-bezier(0.3, 1.8, 0.5, 1); }
.ngay b { color: var(--nhua); font-size: 1.8rem; line-height: 1; }
.nay .ngay { background: linear-gradient(var(--moc) 39px, #fff 39px); transform: scale(1.06); }
article { padding: 1.4rem 1.6rem 1.5rem; border-radius: 14px; background: #fff; transition: box-shadow 0.4s; }
.nay article { box-shadow: 0 24px 36px -26px var(--goc), 0 1px 3px rgb(35 41 47 / 0.12); }
h3 { margin-bottom: 0.4rem; font-size: 1.75rem; }
.gio { position: relative; display: grid; gap: 0.15rem; margin: 1.1rem 0 0; padding: 0; list-style: none; }
.gio li { display: grid; grid-template-columns: 3.3rem 34px 1fr; gap: 0.8rem; align-items: start; }
.gio li:not(:last-child) svg { box-shadow: 0 40px 0 -16px var(--nen); }
.gio time { padding-top: 0.32rem; font-size: 1.15rem; }
.gio svg { width: 34px; height: 34px; padding: 7px; border-radius: 50%; background: var(--nen); fill: none; stroke: var(--sac); stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.gio span { padding: 0.32rem 0 0.7rem; line-height: 1.45; }
.an-nghi { display: flex; flex-wrap: wrap; gap: 0.6rem 2.2rem; margin-top: 0.8rem; padding-top: 1rem; border-top: 3px dotted var(--vien); }
.an-nghi b { display: block; color: var(--nhua-nhat); font-weight: 400; font-size: 0.95rem; }
.an-nghi span { font-weight: 700; }
@media (max-width: 1000px) {
  .lich { grid-template-columns: minmax(0, 1fr); gap: 1.6rem; }
  .ban-do-khung { z-index: 2; top: 116px; }
  .ban-do { height: 32vh; box-shadow: 0 0 0 10px var(--nen), 0 20px 24px -12px rgb(35 41 47 / 0.4); }
}
@media (max-width: 620px) {
  .mot-ngay { grid-template-columns: 52px minmax(0, 1fr); gap: 0.7rem; }
  .ngay { height: 76px; font-size: 0.9rem; }
  .duong-doc::before { left: 14px; }
  .duong-doc::after { left: 16px; }
  article { padding: 1.1rem; }
  .gio li { grid-template-columns: 2.7rem 30px 1fr; gap: 0.55rem; }
  .gio svg { width: 30px; height: 30px; padding: 6px; }
}
</style>
