<script setup lang="ts">
import type { Paged, TourCard } from '~/utils/types';

/** Bản đồ của riêng khách: nơi đã đi sáng màu, nơi chưa đi mờ. */
const props = defineProps<{ done: { slug: string; days: number; km: number }[]; planned: string[] }>();
const { data } = await useLoad<Paged<TourCard>>('home-all', '/tours?size=60');
const been = computed(() => new Set(props.done.map((trip) => trip.slug)));
const tours = computed(() => data.value?.items ?? []);
const pins = computed(() => tours.value.map((tour) => ({ id: tour.id, label: placeOf(tour.slug, tour.title).name, at: tour.stops[Math.min(1, tour.stops.length - 1)]!.at, image: photoOf(tour.slug), muted: !been.value.has(tour.slug) })));
const names = computed(() => tours.value.filter((tour) => been.value.has(tour.slug)));
const days = computed(() => props.done.reduce((sum, trip) => sum + trip.days, 0));
const km = computed(() => props.done.reduce((sum, trip) => sum + trip.km * 2, 0));
const next = computed(() => tours.value.find((tour) => !been.value.has(tour.slug) && !props.planned.includes(tour.slug)));
</script>

<template>
  <section class="hanh-trinh">
    <TerrainMap class="khung" :pins="pins" :shift="0" clock hint="Kéo để xoay" @pick="navigateTo(`/tour/${tours.find((tour) => tour.id === $event)?.slug}`)" />
    <div>
      <h2 class="de">Nơi bạn đã đi qua</h2>
      <p class="dem-noi so">{{ been.size }}<small>trên {{ tours.length }} nơi</small></p>
      <p v-if="done.length">{{ done.length }} chuyến, {{ days }} ngày trên đường, khoảng {{ km.toLocaleString('vi-VN') }} km.</p>
      <ul v-if="names.length"><li v-for="tour in names" :key="tour.slug"><NuxtLink :to="`/tour/${tour.slug}`"><img :src="photoOf(tour.slug)" alt="" width="60" height="75"><span>{{ placeOf(tour.slug, tour.title).name }}</span></NuxtLink></li></ul>
      <p v-if="next">Còn {{ tours.length - been.size }} nơi chưa sáng. <NuxtLink :to="`/tour/${next.slug}`">Thử {{ placeOf(next.slug, next.title).name }}</NuxtLink>?</p>
    </div>
  </section>
</template>

<style scoped>
.hanh-trinh { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 2.4rem; align-items: center; margin-top: 3.4rem; }
.khung { height: 460px; border-radius: 18px; background: linear-gradient(#d3eff0, #9fdbe0); }
.dem-noi { display: flex; align-items: baseline; gap: 0.7rem; font: 400 5rem/1 var(--ap); color: var(--sac); }
.dem-noi small { color: var(--nhua); font: 700 1.4rem/1 var(--hep); }
ul { display: flex; flex-wrap: wrap; gap: 0.9rem; margin: 1.2rem 0; padding: 0; list-style: none; }
li a { display: grid; justify-items: center; gap: 0.3rem; font: 700 0.95rem/1.2 var(--hep); text-decoration: none; }
li img { width: 60px; height: 75px; border: 4px solid #fff; object-fit: cover; box-shadow: 0 3px 8px rgb(35 41 47 / 0.3); transition: transform 0.25s; }
li a:hover img { transform: rotate(-4deg) scale(1.08); }
@media (max-width: 860px) { .hanh-trinh { grid-template-columns: minmax(0, 1fr); } .khung { height: 380px; } }
</style>
