<script setup lang="ts">
import { REGIONS, plain } from '@didau/rules';

definePageMeta({ hero: 'sang' });
useHead({ title: 'Cẩm nang' });
interface Post { slug: string; title: string; excerpt: string; publishedAt: string; region: keyof typeof REGIONS }
const { data } = await useLoad<Post[]>('posts', '/posts');
const region = ref('');
const text = ref('');
const regions = computed(() => (Object.keys(REGIONS) as (keyof typeof REGIONS)[]).filter((key) => data.value?.some((post) => post.region === key)));
const rows = computed(() => {
  const words = plain(text.value).split(' ').filter(Boolean);
  return (data.value ?? []).filter((post) => (!region.value || post.region === region.value) && words.every((word) => plain(`${post.title} ${post.excerpt}`).includes(word)));
});
</script>

<template>
  <ScenePage slug="ta-xua" title="Cẩm nang" lead="Những điều người dẫn đoàn hay kể trên xe, chép lại cho bạn đọc trước.">
    <div class="loc-bai"><div role="group" aria-label="Chọn vùng"><button type="button" :aria-pressed="!region" @click="region = ''">Tất cả</button><button v-for="key in regions" :key="key" type="button" :aria-pressed="region === key" @click="region = key">{{ REGIONS[key] }}</button></div><label><span class="an-chu">Tìm bài</span><input v-model="text" type="search" placeholder="Tìm bài"></label></div>
    <p v-if="!rows.length" class="tin">Chưa có bài nào khớp.</p>
    <div class="so-tay">
      <NuxtLink v-for="(post, index) in rows" :key="post.slug" :to="`/cam-nang/${post.slug}`" :class="{ dau: index === 0 }">
        <span class="anh"><img :src="photoOf(post.slug)" alt="" width="1600" height="1000" loading="lazy"></span>
        <div><h2>{{ post.title }}</h2><p>{{ post.excerpt }}</p></div>
      </NuxtLink>
    </div>
  </ScenePage>
</template>

<style scoped>
.loc-bai { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 2rem; }
.loc-bai > div { display: flex; flex-wrap: wrap; gap: 0.4rem; }
.loc-bai button { padding: 0.55rem 1rem; border: 0; border-radius: 8px; background: #fff; color: inherit; font: 700 1.08rem/1.1 var(--hep); cursor: pointer; }
.loc-bai [aria-pressed='true'] { background: var(--sac); color: #fff; }
.so-tay { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 2.2rem 1.8rem; }
a { display: grid; gap: 0.9rem; align-content: start; text-decoration: none; }
.anh { overflow: hidden; border-radius: 12px; box-shadow: 0 18px 30px -18px rgb(60 30 60 / 0.5); }
.anh img { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; transition: transform 0.8s cubic-bezier(0.2, 0.7, 0.2, 1); }
a:hover img { transform: scale(1.06); }
a:hover h2 { text-decoration: underline; text-decoration-color: var(--moc); text-underline-offset: 5px; }
h2 { margin-bottom: 0.3rem; font-size: 1.6rem; }
.dau { position: relative; grid-column: 1 / -1; color: #fff; }
.dau .anh img { aspect-ratio: auto; height: clamp(320px, 54vh, 500px); }
.dau .anh { position: relative; }
.dau .anh::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgb(11 20 30 / 0.72), transparent 68%); }
.dau > div { position: absolute; bottom: 2.2rem; left: 2.2rem; max-width: min(30rem, 80%); font-size: 1.2rem; }
.dau h2 { font: 400 clamp(1.7rem, 3.6vw, 3rem)/1.18 var(--ap); }
</style>
