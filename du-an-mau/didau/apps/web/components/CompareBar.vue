<script setup lang="ts">
/** Thanh nổi ở đáy màn hình khi khách đã chọn tour để so sánh. */
const { picked, toggle } = useCompare();
const route = useRoute();
const link = computed(() => ({ path: '/so-sanh', query: { tour: picked.value.map((item) => item.slug).join(',') } }));
</script>

<template>
  <Transition name="len">
    <div v-if="picked.length && (route.path === '/' || route.path.startsWith('/tour'))" class="thanh-so" role="region" aria-label="Tour đang so sánh">
      <ul><li v-for="item in picked" :key="item.slug"><img :src="photoOf(item.slug)" alt="" width="56" height="40"><span>{{ item.title }}</span><button type="button" :aria-label="`Bỏ ${item.title}`" @click="toggle(item.slug, item.title)">×</button></li></ul>
      <NuxtLink v-if="picked.length > 1" class="nut nho" :to="link">So sánh {{ picked.length }} tour</NuxtLink>
      <p v-else>Chọn thêm một tour để so sánh</p>
    </div>
  </Transition>
</template>

<style scoped>
.thanh-so .nut { flex: none; white-space: nowrap; }
.thanh-so { position: fixed; z-index: 40; bottom: 1rem; left: 50%; display: flex; align-items: center; gap: 1.2rem; max-width: calc(100vw - 2rem); padding: 0.6rem 0.9rem; border-radius: 14px; background: var(--nhua); color: #fff; box-shadow: 0 18px 40px -10px rgb(20 30 50 / 0.7); transform: translateX(-50%); }
ul { display: flex; gap: 0.8rem; margin: 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; gap: 0.6rem; }
li img { width: 56px; height: 40px; border-radius: 6px; object-fit: cover; }
li span { max-width: 9rem; overflow: hidden; font: 700 1rem/1.2 var(--hep); text-overflow: ellipsis; white-space: nowrap; }
li button { padding: 0.2rem 0.4rem; border: 0; background: none; color: #cfd8dc; font-size: 1.3rem; line-height: 1; cursor: pointer; }
p { font: 700 1rem/1.2 var(--hep); }
.len-enter-active, .len-leave-active { transition: transform 0.3s, opacity 0.3s; }
.len-enter-from, .len-leave-to { transform: translate(-50%, 120%); opacity: 0; }
@media (max-width: 760px) { li span { display: none; } .thanh-so { gap: 0.7rem; } }
</style>
