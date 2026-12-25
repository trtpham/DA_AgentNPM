<script setup lang="ts">
import { THEMES, formatVnd, inTheme } from '@didau/rules';
import type { Paged, TourCard } from '~/utils/types';

/** Quẹt ảnh như lật xấp ảnh du lịch: phải là thích, trái là bỏ. Mỗi lần quẹt, gu của khách hiện rõ thêm. */
definePageMeta({ hero: 'toi' });
useHead({ title: 'Quẹt ảnh tìm tour hợp gu' });
const { data } = await useLoad<Paged<TourCard>>('home-all', '/tours?size=60');
const tours = computed(() => (data.value?.items ?? []).filter((tour) => shelfOf(tour.slug).length));
const CARDS = 10;
const ENOUGH = 4;
const calm = usePreferredReducedMotion();

const deck = ref<TourCard[]>([]);
const votes = ref<{ id: string; like: boolean }[]>([]);
const done = ref(false);
/** Chia bài sao cho kiểu nào cũng có mặt: lần lượt rút mỗi kiểu một tấm chưa có. */
const deal = () => {
  const pool = [...tours.value].sort(() => Math.random() - 0.5);
  const hand: TourCard[] = [];
  for (let turn = 0; hand.length < CARDS && turn < CARDS * 3; turn += 1) {
    const theme = THEMES[turn % THEMES.length]!;
    const card = pool.find((tour) => !hand.includes(tour) && inTheme(theme.key, tour));
    if (card) hand.push(card);
  }
  deck.value = hand;
  votes.value = [];
  done.value = false;
};
onMounted(deal);

const top = computed(() => deck.value[votes.value.length]);
const taste = computed(() => THEMES.map((theme) => ({
  ...theme,
  score: votes.value.reduce((sum, vote) => {
    const tour = deck.value.find((item) => item.id === vote.id)!;
    return sum + (inTheme(theme.key, tour) ? (vote.like ? 1 : -0.7) : 0);
  }, 0),
})));
const best = computed(() => Math.max(1, ...taste.value.map((theme) => theme.score)));
const results = computed(() => {
  const refused = new Set(votes.value.filter((vote) => !vote.like).map((vote) => vote.id));
  return tours.value.filter((tour) => !refused.has(tour.id)).map((tour) => {
    const match = taste.value.filter((theme) => theme.score > 0 && inTheme(theme.key, tour)).sort((a, b) => b.score - a.score);
    const liked = votes.value.some((vote) => vote.id === tour.id && vote.like);
    return { tour, score: match.reduce((sum, theme) => sum + theme.score, 0) + (liked ? 0.8 : 0) + tour.rating.average / 20, why: match.slice(0, 2).map((theme) => theme.label.toLowerCase()) };
  }).sort((a, b) => b.score - a.score).slice(0, 3);
});

const drag = reactive({ x: 0, y: 0, on: false, out: 0 });
let from = { x: 0, y: 0, at: 0 };
const vote = (like: boolean) => {
  if (!top.value || drag.out) return;
  drag.out = like ? 1 : -1;
  setTimeout(() => {
    votes.value.push({ id: top.value!.id, like });
    Object.assign(drag, { x: 0, y: 0, on: false, out: 0 });
    if (votes.value.length >= deck.value.length) done.value = true;
  }, calm.value === 'reduce' ? 0 : 260);
};
const undo = () => { votes.value.pop(); done.value = false; };
const down = (event: PointerEvent) => {
  if (drag.out) return;
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  from = { x: event.clientX, y: event.clientY, at: event.timeStamp };
  drag.on = true;
};
const move = (event: PointerEvent) => { if (drag.on) Object.assign(drag, { x: event.clientX - from.x, y: event.clientY - from.y }); };
const up = (event: PointerEvent) => {
  if (!drag.on) return;
  const speed = drag.x / Math.max(1, event.timeStamp - from.at);
  drag.on = false;
  if (Math.abs(drag.x) > 110 || (Math.abs(speed) > 0.6 && Math.abs(drag.x) > 30)) vote(drag.x > 0);
  else Object.assign(drag, { x: 0, y: 0 });
};
useEventListener('keydown', (event: KeyboardEvent) => {
  if (done.value || event.target instanceof HTMLElement && event.target.closest('input, select, textarea')) return;
  if (event.key === 'ArrowRight') vote(true);
  if (event.key === 'ArrowLeft') vote(false);
});
const style = (index: number) => {
  if (index) return { transform: `translateY(${index * 13}px) scale(${1 - index * 0.045}) rotate(${index % 2 ? 1.6 : -1.4}deg)`, zIndex: 10 - index };
  const x = drag.out ? drag.out * 760 : drag.x;
  return { transform: `translate(${x}px, ${drag.y * 0.4}px) rotate(${x * 0.045}deg)`, zIndex: 20, transition: drag.on ? 'none' : undefined };
};
const lean = computed(() => (drag.out ? drag.out : Math.max(-1, Math.min(1, drag.x / 110))));
</script>

<template>
  <div class="gu">
    <div class="rong">
      <template v-if="!done">
        <header><h1>Thích thì quẹt phải</h1><p>Mười tấm ảnh, chưa tới một phút. Xem xong là biết nên đi đâu.</p></header>
        <div class="ban">
          <div class="xap" :class="{ cam: drag.on }">
            <article v-for="(tour, index) in deck.slice(votes.length, votes.length + 3)" :key="tour.id" class="la" :style="style(index)" v-on="index ? {} : { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up }">
              <img :src="photoOf(tour.slug, 'lon')" :alt="shelfOf(tour.slug)[0]?.alt" draggable="false" width="900" height="1100" :style="{ objectPosition: focusOf(tour.slug) }">
              <div><h2>{{ placeOf(tour.slug, tour.title).name }}</h2><p>{{ tour.summary }}</p></div>
              <template v-if="!index"><b class="dau co hep" :style="{ opacity: Math.max(0, lean) }">Muốn đi</b><b class="dau khong hep" :style="{ opacity: Math.max(0, -lean) }">Để sau</b></template>
            </article>
            <p v-if="!deck.length" class="cho hep">Đang xếp ảnh…</p>
          </div>
          <aside>
            <p class="hep dem so">{{ Math.min(votes.length + 1, deck.length || CARDS) }}<small>/ {{ deck.length || CARDS }}</small></p>
            <ul aria-label="Gu của bạn"><li v-for="theme in taste" :key="theme.key" :class="{ ghet: theme.score < 0 }"><span>{{ theme.label }}</span><i :style="{ '--muc': `${Math.max(0, theme.score / best) * 100}%` }" /></li></ul>
            <button v-if="votes.length >= ENOUGH" type="button" class="nut phu" @click="done = true">Đủ rồi, xem kết quả</button>
          </aside>
        </div>
        <div class="phim" role="group" aria-label="Chọn">
          <button type="button" class="tron khong" aria-label="Để sau" title="Phím mũi tên trái" @click="vote(false)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          <button type="button" class="tron lui" aria-label="Lấy lại tấm trước" :disabled="!votes.length" @click="undo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10" /></svg></button>
          <button type="button" class="tron co" aria-label="Muốn đi" title="Phím mũi tên phải" @click="vote(true)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3 15.300 3 8.900A4.900 4.900 0 0 1 12 6.200 4.900 4.900 0 0 1 21 8.900C21 15.300 12 20.500 12 20.500z" /></svg></button>
        </div>
      </template>
      <section v-else class="ket-qua" aria-live="polite">
        <header><h1>{{ results[0] ? placeOf(results[0].tour.slug, results[0].tour.title).name : 'Chưa rõ gu' }} hợp với bạn nhất</h1><p v-if="results[0]?.why.length">Bạn nghiêng về {{ results[0].why.join(' và ') }}. {{ results[0].tour.days === 1 ? 'Chuyến đi trong ngày' : `Chuyến ${results[0].tour.days} ngày` }}, từ {{ formatVnd(results[0].tour.price) }}.</p></header>
        <div class="ba"><TourCard v-for="row in results" :key="row.tour.id" :tour="row.tour" :reason="row.why.length ? `Hợp vì ${row.why.join(', ')}` : null" /></div>
        <p class="hang"><button type="button" class="nut" @click="deal">Quẹt lại với ảnh khác</button><button type="button" class="nut phu" @click="undo">Sửa tấm cuối</button><NuxtLink to="/tour" class="lien-ket">Xem tất cả tour</NuxtLink></p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.gu { min-height: 100vh; padding: 104px 0 4rem; background: linear-gradient(#ffeec7, #ffd9a4 60%, #ffc48f); overflow: hidden; }
header h1 { font: 400 clamp(2.1rem, 5vw, 3.8rem)/1.1 var(--ap); text-wrap: balance; }
header p { max-width: 38rem; margin-top: 0.7rem; font-size: 1.2rem; }
.ban { display: grid; grid-template-columns: minmax(0, 1fr) 290px; gap: 3.5rem; align-items: center; margin-top: 1.4rem; }
.xap { position: relative; width: min(430px, 100%); height: min(58vh, 560px); margin-inline: auto; }
.la { position: absolute; inset: 0; overflow: hidden; border: 9px solid #fffdf7; border-radius: 20px; background: #fffdf7; box-shadow: 0 2px 4px rgb(35 41 47 / 0.25), 0 26px 40px -20px rgb(35 41 47 / 0.6); cursor: grab; touch-action: pan-y; user-select: none; transition: transform 0.32s cubic-bezier(0.2, 0.9, 0.3, 1.1); }
.cam .la { cursor: grabbing; }
.la img { width: 100%; height: 100%; border-radius: 12px; object-fit: cover; pointer-events: none; }
.la div { position: absolute; inset: auto 0 0; padding: 5rem 1.5rem 1.3rem; border-radius: 0 0 12px 12px; background: linear-gradient(transparent, rgb(11 20 30 / 0.84)); color: #fff; }
.la h2 { font: 400 clamp(1.8rem, 4vw, 2.7rem)/1.1 var(--ap); }
.la p { display: -webkit-box; margin-top: 0.4rem; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.dau { position: absolute; top: 1.6rem; padding: 0.45rem 1rem; border: 5px solid; border-radius: 12px; background: rgb(255 255 255 / 0.86); font-size: 1.9rem; }
.dau.co { left: 1.3rem; color: #1f7a4d; rotate: -13deg; }
.dau.khong { right: 1.3rem; color: var(--moc); rotate: 13deg; }
.cho { display: grid; place-items: center; height: 100%; font-size: 1.4rem; }
aside { display: grid; gap: 1.1rem; }
.dem { font-size: 3.4rem; line-height: 1; }
.dem small { margin-left: 0.4rem; font-size: 1.4rem; }
ul { display: grid; gap: 0.7rem; margin: 0; padding: 0; list-style: none; font: 700 1.08rem/1.2 var(--hep); }
li i { display: block; height: 12px; margin-top: 0.3rem; border-radius: 6px; background: linear-gradient(var(--moc) 0 0) 0 0 / var(--muc) 100% no-repeat, rgb(35 41 47 / 0.14); transition: background-size 0.5s cubic-bezier(0.3, 1.4, 0.5, 1); }
.ghet span { opacity: 0.5; text-decoration: line-through; }
.phim { display: flex; align-items: center; justify-content: center; gap: 1.2rem; width: min(430px, 100%); margin: 2.8rem calc(145px + 1.75rem) 0 auto; margin-inline: max(0px, (100% - 290px - 3.5rem - 430px) / 2) auto; }
.tron { display: grid; place-items: center; width: 74px; height: 74px; border: 0; border-radius: 50%; background: #fffdf7; box-shadow: 0 10px 24px -10px rgb(35 41 47 / 0.6); cursor: pointer; transition: transform 0.18s cubic-bezier(0.3, 1.8, 0.5, 1); }
.tron:hover { transform: translateY(-4px) scale(1.06); }
.tron:active { transform: scale(0.92); }
.tron:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }
.tron svg { width: 34px; height: 34px; fill: none; stroke: currentcolor; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.tron.co { background: var(--moc); color: #fff; }
.tron.co svg { fill: currentcolor; }
.tron.lui { width: 54px; height: 54px; }
.tron.lui svg { width: 24px; height: 24px; }
.ket-qua header h1 { max-width: 18em; }
.ba { display: grid; grid-template-columns: repeat(3, minmax(0, 300px)); gap: 2.2rem; margin: 2.2rem 0 2.4rem; }
@media (max-width: 860px) {
  .ban { grid-template-columns: minmax(0, 1fr); gap: 1.6rem; }
  aside { order: -1; grid-template-columns: auto 1fr; align-items: center; }
  aside ul { display: none; }
  .dem { font-size: 2rem; }
  .xap { height: 52vh; }
  .phim { margin: 2.4rem auto 0; }
  .ba { grid-template-columns: minmax(0, 1fr); }
}
</style>
