<script setup lang="ts">
import { REGIONS, formatDay, formatVnd } from '@didau/rules';
import type { GuideDetail } from '~/utils/types';

definePageMeta({ hero: 'sang' });
const route = useRoute();
const { data: guide, error } = await useLoad<GuideDetail>(`nguoi-dan-${route.params.slug}`, `/guides/${route.params.slug}`);
if (error.value || !guide.value) throw lostPage(error.value, 'Không tìm thấy người dẫn đoàn');
useHead({ title: guide.value.name });
const art = computed(() => guide.value?.tours[0]?.slug ?? 'ninh-binh');
</script>

<template>
  <ScenePage v-if="guide" :slug="art" :title="guide.name" :lead="guide.bio" low>
    <div class="ho-so">
      <GuideFace :name="guide.name" class="lon" />
      <dl><div><dt>Chuyến đã dẫn</dt><dd>{{ guide.trips }}</dd></div><div><dt>Lượt khách</dt><dd>{{ guide.guests }}</dd></div><div v-if="guide.rating"><dt>Điểm khách chấm</dt><dd>{{ guide.rating.average.toFixed(1).replace('.', ',') }}<small> từ {{ guide.rating.count }} lời kể</small></dd></div><div v-if="guide.region"><dt>Vùng quen</dt><dd>{{ REGIONS[guide.region] }}</dd></div></dl>
    </div>
    <section v-if="guide.next.length">
      <h2 class="de">Sắp dẫn</h2>
      <ul class="lich"><li v-for="trip in guide.next" :key="trip.id"><img :src="photoOf(trip.tour.slug)" alt="" width="110" height="74" loading="lazy"><div><NuxtLink :to="`/tour/${trip.tour.slug}`" class="hep">{{ trip.tour.title }}</NuxtLink><p>{{ formatDay(trip.startDate) }}, {{ trip.days }} ngày</p></div><p class="so phai"><b class="hep">{{ formatVnd(trip.price) }}</b><br>{{ trip.left ? `còn ${trip.left} chỗ` : 'hết chỗ' }}</p></li></ul>
    </section>
    <section v-if="guide.tours.length">
      <h2 class="de">Những nơi đã dẫn</h2>
      <div class="noi-da"><NuxtLink v-for="tour in guide.tours" :key="tour.slug" :to="`/tour/${tour.slug}`"><img :src="photoOf(tour.slug)" alt="" width="400" height="260" loading="lazy"><span class="hep">{{ placeOf(tour.slug, tour.title).name }}<small>{{ tour.times }} chuyến</small></span></NuxtLink></div>
    </section>
    <section v-if="guide.reviews.length">
      <h2 class="de">Khách kể lại</h2>
      <div class="buu-thiep"><PostCard v-for="(review, index) in guide.reviews" :key="index" :text="review.comment" :name="review.name" :slug="review.tour.slug" :title="review.tour.title" :turn="[-1.2, 0.8, -0.5][index % 3]" /></div>
    </section>
    <NuxtLink to="/nguoi-dan" class="nut phu">Xem cả đội</NuxtLink>
  </ScenePage>
</template>

<style scoped>
section { margin-bottom: 3.4rem; }
section .de { margin-bottom: 1.3rem; }
.ho-so { display: grid; grid-template-columns: 220px 1fr; gap: 2.4rem; align-items: center; margin: -5.4rem 0 3rem; }
.lon { border: 8px solid var(--nen); }
dl { display: flex; flex-wrap: wrap; gap: 1rem 3rem; margin: 4.4rem 0 0; }
dt { color: var(--nhua-nhat); }
dd { margin: 0; font: 400 2rem/1.25 var(--ap); }
dd small { font: 400 1rem/1 Lato, sans-serif; }
.lich { display: grid; gap: 0.7rem; margin: 0; padding: 0; list-style: none; }
.lich li { display: grid; grid-template-columns: 110px 1fr auto; gap: 1.2rem; align-items: center; padding: 0.7rem 1.2rem 0.7rem 0.7rem; border-radius: 12px; background: #fff; }
.lich img { height: 74px; border-radius: 8px; object-fit: cover; }
.lich a { font-size: 1.2rem; }
.noi-da { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(210px, 46%), 1fr)); gap: 1rem; }
.noi-da a { position: relative; overflow: hidden; height: 170px; border-radius: 12px; color: #fff; text-decoration: none; }
.noi-da img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1); }
.noi-da a:hover img { transform: scale(1.08); }
.noi-da span { position: absolute; inset: auto 0 0; display: grid; padding: 2.6rem 0.9rem 0.8rem; background: linear-gradient(transparent, rgb(11 20 30 / 0.85)); font-size: 1.25rem; line-height: 1.2; }
.noi-da small { font: 400 0.95rem/1.4 Lato, sans-serif; }
.buu-thiep { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(330px, 100%), 1fr)); gap: 1.8rem; }
@media (max-width: 640px) { .ho-so { grid-template-columns: 1fr; gap: 0; } .lon { width: 170px; } dl { margin-top: 1rem; } .lich li { grid-template-columns: 1fr auto; } .lich img { display: none; } }
</style>
