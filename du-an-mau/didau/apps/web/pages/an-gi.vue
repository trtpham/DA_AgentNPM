<script setup lang="ts">
import { REGIONS, plain } from '@didau/rules';
import type { PlaceRow, Region } from '~/utils/types';

definePageMeta({ hero: 'toi' });
useHead({ title: 'Ăn gì ở đâu' });
const { data } = await useLoad<PlaceRow[]>('noi', '/places');
const text = ref('');
const region = ref<Region | ''>('');
const dishes = computed(() => {
  const words = plain(text.value).split(' ').filter(Boolean);
  const seen = new Set<string>();
  return (data.value ?? []).filter((place) => !region.value || place.region === region.value).flatMap((place) => place.food.map((dish) => ({ ...dish, slug: place.slug, region: place.region, where: placeOf(place.slug, place.title).name })))
    .filter((dish) => { const key = plain(dish.name); if (seen.has(key)) return false; seen.add(key); return words.every((word) => plain(`${dish.name} ${dish.text} ${dish.where}`).includes(word)); });
});
const total = computed(() => new Set((data.value ?? []).flatMap((place) => place.food.map((dish) => plain(dish.name)))).size);
/** Hôm nay gợi ý một món: đổi theo ngày, không đổi khi tải lại trang. */
const pick = useState('mon-hom-nay', () => Math.floor(Date.now() / 86_400_000));
const today = computed(() => dishes.value[pick.value % Math.max(1, dishes.value.length)]);
</script>

<template>
  <ScenePage slug="mien-tay" kind="dai" :strip="['mon-pho', 'mon-bien', 'mon-cho', 'mon-ca-phe', 'mon-cuon', 'mon-trai-cay']" title="Ăn gì ở đâu" :lead="`${total} món người dẫn đoàn hay gọi cho khách thử, ghi theo nơi.`">
    <NuxtLink v-if="today && !text" :to="`/tour/${today.slug}`" class="hom-nay" :style="toneOf(today.slug)"><img :src="photoOf(today.slug)" alt="" width="700" height="420"><div><p>Thèm chưa?</p><h2>{{ today.name }}</h2><p>{{ today.text }}</p><p class="hep">Ăn ở {{ today.where }}</p></div></NuxtLink>
    <form class="hang loc-mon" role="search" @submit.prevent><label class="o tim">Tìm món hoặc nơi<input v-model="text" type="search" placeholder="cá, bún, Quy Nhơn"></label><div class="hang" role="group" aria-label="Chọn vùng"><button type="button" class="the" :aria-pressed="region === ''" @click="region = ''">Cả nước</button><button v-for="(label, key) in REGIONS" :key="key" type="button" class="the" :aria-pressed="region === key" @click="region = key">{{ label }}</button></div></form>
    <p v-if="!dishes.length" class="tin">Chưa có món nào khớp. Thử một chữ ngắn hơn, chẳng hạn “cá”.</p>
    <ul class="thuc-don"><li v-for="dish in dishes" :key="dish.name + dish.slug" :style="toneOf(dish.slug)"><h3>{{ dish.name }}</h3><p>{{ dish.text }}</p><NuxtLink :to="`/tour/${dish.slug}`">{{ dish.where }}</NuxtLink></li></ul>
  </ScenePage>
</template>

<style scoped>
.hom-nay { display: grid; grid-template-columns: 1.1fr 1fr; overflow: hidden; margin-bottom: 2.6rem; border-radius: 18px; background: var(--goc); color: var(--chu); text-decoration: none; }
.hom-nay img { width: 100%; height: 100%; min-height: 280px; object-fit: cover; }
.hom-nay > div { display: grid; gap: 0.7rem; align-content: center; padding: 2rem 2.4rem; font-size: 1.15rem; }
.hom-nay h2 { font: 400 clamp(1.8rem, 3.4vw, 2.8rem)/1.2 var(--ap); }
.loc-mon { align-items: end; gap: 1.4rem; margin-bottom: 1.8rem; }
.tim { flex: 1 1 280px; }
.the { padding: 0.65rem 1.1rem; border: 0; border-radius: 8px; background: #fff; color: inherit; font: 700 1.1rem/1.1 var(--hep); cursor: pointer; }
.the[aria-pressed='true'] { background: var(--sac); color: #fff; }
.thuc-don { columns: 3 300px; column-gap: 1.3rem; margin: 0; padding: 0; list-style: none; }
.thuc-don li { break-inside: avoid; margin-bottom: 1.3rem; padding: 1.2rem 1.3rem 1.1rem; border-top: 6px solid var(--sac); border-radius: 12px; background: #fff; }
.thuc-don h3 { margin-bottom: 0.35rem; font-size: 1.4rem; }
.thuc-don a { display: inline-block; margin-top: 0.6rem; color: var(--sac); font: 700 1.05rem/1.2 var(--hep); }
@media (max-width: 760px) { .hom-nay { grid-template-columns: 1fr; } .hom-nay img { min-height: 0; height: 200px; } .hom-nay > div { padding: 1.4rem; } }
</style>
