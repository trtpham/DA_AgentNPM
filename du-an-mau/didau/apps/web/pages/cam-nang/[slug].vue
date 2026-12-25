<script setup lang="ts">
import { REGIONS } from '@didau/rules';
import type { Paged, PlaceRow, TourCard } from '~/utils/types';

definePageMeta({ hero: 'sang' });
const route = useRoute();
interface Post { slug: string; title: string; excerpt: string; body: string; region: keyof typeof REGIONS; publishedAt: string }
const { data: post, error } = await useLoad<Post>(`post-${route.params.slug}`, `/posts/${route.params.slug}`);
if (error.value || !post.value) throw lostPage(error.value, 'Không tìm thấy bài viết');
useHead({ title: post.value.title });
const { data: near } = await useLoad<Paged<TourCard>>(`gan-${route.params.slug}`, '/tours', () => ({ region: post.value!.region, size: 4 }));
const { data: others } = await useLoad<Post[]>('bai-khac', '/posts');
const more = computed(() => { const rest = (others.value ?? []).filter((item) => item.slug !== post.value!.slug); return [...rest.filter((item) => item.region === post.value!.region), ...rest.filter((item) => item.region !== post.value!.region)].slice(0, 3); });
const { data: places } = await useLoad<PlaceRow[]>('noi', '/places');
/** Món ăn cùng vùng, mỗi nơi lấy một món để không dồn vào một chỗ. */
const dishes = computed(() => (places.value ?? []).filter((place) => place.region === post.value!.region && place.food.length).map((place) => ({ ...place.food[place.title.length % place.food.length]!, slug: place.slug, where: placeOf(place.slug, place.title).name })).slice(0, 6));
const minutes = Math.max(1, Math.round(post.value.body.split(/\s+/).length / 200));
const { copy } = useClipboard();
const { show } = useNotes();
const share = async () => { await copy(window.location.href); show('Đã chép đường dẫn bài viết'); };
</script>

<template>
  <ScenePage v-if="post" :slug="post.slug" :title="post.title" :lead="post.excerpt" narrow>
    <article>
      <p class="mo">Đăng ngày {{ new Date(post.publishedAt).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) }}, đọc {{ minutes }} phút. <button type="button" class="lien-ket" @click="share">Gửi cho bạn</button></p>
      <p v-for="(paragraph, index) in post.body.split(/\n+/)" :key="index" :class="{ mo_dau: index === 0 }">{{ paragraph }}</p>
      <NuxtLink class="nut" :to="{ path: '/tour', query: { vung: post.region } }">Xem tour cùng vùng</NuxtLink>
    </article>
    <aside v-if="dishes.length" class="mon"><h2 class="de">Tới {{ REGIONS[post.region] }} nhớ ăn</h2><ul><li v-for="dish in dishes" :key="dish.name"><b class="hep">{{ dish.name }}</b><p>{{ dish.text }}</p><NuxtLink :to="`/tour/${dish.slug}`">{{ dish.where }}</NuxtLink></li></ul><NuxtLink to="/an-gi" class="nut phu nho">Xem hết các món</NuxtLink></aside>
    <section v-if="near?.items.length" class="gan"><h2 class="de">Tour ở {{ REGIONS[post.region] }}</h2><div class="ap-phich"><TourCard v-for="tour in near.items" :key="tour.id" :tour="tour" /></div></section>
    <section v-if="more.length" class="gan"><h2 class="de">Đọc tiếp</h2><div class="bai"><NuxtLink v-for="item in more" :key="item.slug" :to="`/cam-nang/${item.slug}`"><img :src="photoOf(item.slug)" alt="" width="500" height="300" loading="lazy"><b class="hep">{{ item.title }}</b><p>{{ item.excerpt }}</p></NuxtLink></div></section>
  </ScenePage>
</template>

<style scoped>
.gan, .mon { margin-top: 3.6rem; }
.mon ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 1.2rem 1.6rem; margin: 1.3rem 0 1.6rem; padding: 0; list-style: none; }
.mon li { padding-top: 0.8rem; border-top: 4px solid var(--sac); }
.mon b { font-size: 1.2rem; }
.mon li a { color: var(--sac); font: 700 1rem/1.4 var(--hep); }
.bai { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 1.4rem; margin-top: 1.3rem; }
.bai a { display: grid; gap: 0.4rem; align-content: start; text-decoration: none; }
.bai img { width: 100%; height: 180px; border-radius: 12px; object-fit: cover; }
.bai b { font-size: 1.25rem; line-height: 1.2; }
@media (min-width: 1240px) { .gan { width: 1180px; margin-left: -200px; } }
article { display: grid; justify-items: start; gap: 1.3rem; font-size: 1.2rem; line-height: 1.8; }
.mo_dau { font-size: 1.45rem; line-height: 1.6; }
.mo_dau::first-letter { float: left; margin: 0.35rem 0.7rem 0 0; color: var(--sac); font: 400 4.2rem/0.85 var(--ap); }
</style>
