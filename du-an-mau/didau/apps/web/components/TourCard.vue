<script setup lang="ts">
import { formatDay, formatVnd } from '@didau/rules';
import type { TourCard } from '~/utils/types';

const props = defineProps<{ tour: Pick<TourCard, 'slug' | 'title' | 'place' | 'days' | 'price' | 'km' | 'from'> & Partial<TourCard>; reason?: string | null }>();
const soonest = computed(() => props.tour.next?.[0]);
const place = computed(() => placeOf(props.tour.slug, props.tour.title));
const image = useTemplateRef<HTMLElement>('image');
const calm = usePreferredReducedMotion();
/** Rê chuột vào thì tấm in phẳng tách thành năm lớp tranh, xa gần lệch nhau; tên nơi đứng sau núi như ngoài bìa. */
const { has, toggle } = useCompare();
const LAYERS = [0, 1, 2, 3, 4];
const photo = computed(() => shelfOf(props.tour.slug).length > 0);
const awake = ref(false);
const loaded = ref(0);
const deep = computed(() => loaded.value >= LAYERS.length);
const spot = computed(() => titleSpot(props.tour.slug));
const wake = (event: PointerEvent) => { if (event.pointerType === 'mouse' && calm.value !== 'reduce') awake.value = true; };
const nameSize = computed(() => `${Math.min(18.5, 126 / place.value.name.length)}cqi`);
/** Tấm vừa bấm phóng thành bìa của trang tour. Trang mới lên chậm quá 1,2 giây thì thôi, không bắt khách đứng chờ. */
const open = (event: MouseEvent) => {
  const plainClick = event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey;
  if (!plainClick || !image.value || !('startViewTransition' in document) || calm.value === 'reduce') return;
  event.preventDefault();
  image.value.style.viewTransitionName = 'bia';
  document.startViewTransition(async () => {
    await navigateTo(`/tour/${props.tour.slug}`);
    for (let waited = 0; waited < 1_200 && !document.querySelector('.bia-tour'); waited += 30) await new Promise((done) => setTimeout(done, 30));
    if (image.value) image.value.style.viewTransitionName = '';
  });
};
</script>

<template>
  <article class="the" :class="{ 'co-ly-do': reason }">
    <NuxtLink :to="`/tour/${tour.slug}`" class="ap" :aria-label="tour.title" @pointerenter="wake" @pointermove="tilt" @pointerleave="untilt" @click.capture="open">
      <span ref="image" class="giay" :class="{ sau: deep, chup: photo }">
        <img :src="photoOf(tour.slug)" alt="" loading="lazy" width="600" height="800" :style="{ objectPosition: focusOf(tour.slug) }">
        <img v-if="photo && awake && shelfOf(tour.slug).length > 1" :src="photoOf(tour.slug, 'nho', 1)" alt="" class="tam-hai" width="600" height="800">
        <template v-if="awake && !photo"><img v-for="layer in LAYERS" :key="layer" :src="`/canh/${tour.slug}.svg?lop=${layer}`" alt="" class="lop" :style="{ zIndex: layer * 2 + 1, '--xa': [5, 11, 20, 34, 58][layer] }" @load="loaded++"></template>
        <span class="chu ten" :style="{ zIndex: deep ? spot[0] * 2 + 2 : 12 }"><b :style="{ fontSize: nameSize }">{{ place.name }}</b><i v-if="place.line">{{ place.line }}</i></span>
        <span v-if="deep && place.line" class="chu dong"><b :style="{ fontSize: nameSize }">{{ place.name }}</b><i>{{ place.line }}</i></span>
        <span class="loa" />
      </span>
      <MileStone small :km="tour.km" :label="tour.from.replace('TP. Hồ Chí Minh', 'TP. HCM')" class="moc" />
      <span v-if="soonest && soonest.left <= 5" class="nhan do tem">Còn {{ soonest.left }} chỗ</span>
      <span v-else-if="soonest?.status === 'confirmed'" class="nhan xanh tem">Chắc chắn đi</span>
    </NuxtLink>
    <p v-if="reason" class="ly-do">{{ reason }}</p>
    <h3><NuxtLink :to="`/tour/${tour.slug}`">{{ tour.title }}</NuxtLink></h3>
    <p class="mo">{{ tour.days === 1 ? 'Trong ngày' : `${tour.days} ngày` }}, đi từ {{ tour.from }}<template v-if="soonest">, gần nhất {{ formatDay(soonest.startDate).slice(0, 5) }}</template></p>
    <p class="gia hep"><span>{{ formatVnd(tour.price) }}</span><HeartButton :slug="tour.slug" :title="tour.title" /><button type="button" class="so-sanh" :aria-pressed="has(tour.slug)" :aria-label="`So sánh ${tour.title}`" @click="toggle(tour.slug, tour.title)">{{ has(tour.slug) ? 'Đang so sánh' : 'So sánh' }}</button></p>
  </article>
</template>

<style scoped>
/* mượn hàng của lưới cha, nên ảnh, tên, ngày đi và giá của các thẻ đứng cạnh nhau luôn thẳng hàng */
.the { position: relative; display: grid; grid-row: span 4; grid-template-rows: subgrid; align-content: start; gap: 0.3rem; min-width: 0; }
.the.co-ly-do { grid-row: span 5; }
.ap { position: relative; display: block; margin-bottom: 1.1rem; perspective: 900px; text-decoration: none; }
.giay { position: relative; display: block; overflow: hidden; container-type: inline-size; aspect-ratio: 3 / 4; border: 9px solid #fffdf7; border-radius: 3px; background: #fffdf7; box-shadow: 0 2px 3px rgb(35 41 47 / 0.25), 0 14px 26px -10px rgb(35 41 47 / 0.45); transform: rotateX(var(--nx, 0deg)) rotateY(var(--ny, 0deg)); transition: transform 0.25s ease-out, box-shadow 0.25s; }
.ap:hover .giay { box-shadow: 0 4px 6px rgb(35 41 47 / 0.2), 0 28px 44px -14px rgb(35 41 47 / 0.55); }
.giay img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1); }
.ap:hover img { transform: scale(1.05); }
.giay .lop { position: absolute; inset: 0; opacity: 0; transform: translate3d(calc(var(--px, 0) * var(--xa) * -1px), calc(var(--py, 0) * var(--xa) * -0.7px), 0) scale(1.12); transition: transform 0.22s ease-out, opacity 0.3s; }
.ap:hover .sau .lop { opacity: 1; transform: translate3d(calc(var(--px, 0) * var(--xa) * -1px), calc(var(--py, 0) * var(--xa) * -0.7px), 0) scale(1.12); }
.sau .dong b, .sau .ten i { visibility: hidden; }
.chu.dong { z-index: 12; }
.giay::after { content: ''; position: absolute; inset: 0; background: url('/hat.png') 0 0 / 180px; mix-blend-mode: multiply; opacity: 0.32; pointer-events: none; z-index: 13; }
.chup { border: 0; border-radius: 14px; }
.chup::after { background: linear-gradient(transparent 46%, rgb(11 20 30 / 0.82)); mix-blend-mode: normal; opacity: 1; z-index: 2; }
.chup .chu { inset: auto 7% 6.500%; justify-items: start; text-align: left; }
.chup .chu b { white-space: normal; text-wrap: balance; }
.chup .tam-hai { position: absolute; inset: 0; opacity: 0; transition: opacity 0.6s 0.25s; }
.ap:hover .tam-hai { opacity: 1; }
.chup ~ .tem { top: 1rem; bottom: auto; left: 1rem; }
.chup ~ .moc { top: 0.9rem; right: 0.9rem; bottom: auto; }
.chu { position: absolute; inset: 4.500% 6% auto; display: grid; gap: 0.5cqi; justify-items: center; color: #fffdf7; text-align: center; text-shadow: 0 1px 0 rgb(20 30 50 / 0.35), 0 0 22px rgb(20 30 50 / 0.3); }
.chu b { font: 400 1em/1.24 var(--ap); white-space: nowrap; }
.chu i { font: 700 6.2cqi/1.2 var(--hep); }
.loa { position: absolute; z-index: 14; inset: 0; background: radial-gradient(circle at var(--sx, 50%) var(--sy, 0%), rgb(255 255 255 / 0.38), transparent 46%); opacity: 0; transition: opacity 0.25s; mix-blend-mode: soft-light; }
.ap:hover .loa { opacity: 1; }
.moc { position: absolute; right: 1.1rem; bottom: -0.9rem; transition: transform 0.3s cubic-bezier(0.3, 1.6, 0.5, 1); }
.ap:hover .moc { transform: translateY(-9px); }
.tem { position: absolute; bottom: 1.35rem; left: 1.35rem; font-size: 1rem; }
.ly-do { color: var(--moc); font: 700 1.12rem/1.25 var(--hep); }
h3 a { text-decoration: none; }
h3 a:hover { text-decoration: underline; text-decoration-color: var(--moc); text-underline-offset: 4px; }
.gia { display: flex; align-self: start; align-items: center; gap: 0.35rem; font-size: 1.45rem; }
.gia > span { margin-right: auto; }
.so-sanh { padding: 0.3rem 0.65rem; border: 2px solid currentcolor; border-radius: 6px; background: none; color: inherit; font: 700 0.95rem/1 var(--hep); opacity: 0.62; cursor: pointer; transition: opacity 0.2s, background 0.2s; }
.so-sanh:hover { opacity: 1; }
.so-sanh[aria-pressed='true'] { background: var(--nhua); border-color: var(--nhua); color: #fff; opacity: 1; }
</style>
