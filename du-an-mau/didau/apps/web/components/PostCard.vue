<script setup lang="ts">
/** Lời khách kể, viết như bưu thiếp gửi về; con tem là tranh của nơi đã đi. */
defineProps<{ text: string; name: string; slug: string; title: string; turn?: number }>();
</script>

<template>
  <figure class="thiep" :style="{ '--xoay': `${turn ?? 0}deg` }">
    <blockquote>{{ text }}</blockquote>
    <NuxtLink :to="`/tour/${slug}`" class="tem" :aria-label="title"><img :src="photoOf(slug)" alt="" loading="lazy" width="90" height="112"></NuxtLink>
    <svg class="dau" viewBox="0 0 120 60" aria-hidden="true"><circle cx="30" cy="30" r="26" fill="none" stroke="currentColor" stroke-width="2.500" /><circle cx="30" cy="30" r="18" fill="none" stroke="currentColor" stroke-width="1.500" /><path d="M58 16q8 -7 16 0t16 0t16 0M58 28q8 -7 16 0t16 0t16 0M58 40q8 -7 16 0t16 0t16 0" fill="none" stroke="currentColor" stroke-width="2.500" /></svg>
    <figcaption><b>{{ name }}</b><span>{{ title }}</span></figcaption>
  </figure>
</template>

<style scoped>
.thiep { position: relative; display: grid; grid-template-columns: 1fr 104px; gap: 0.6rem 1.2rem; margin: 0; padding: 1.5rem; border-radius: 4px; color: var(--nhua); background: #fffdf7 repeating-linear-gradient(transparent 0 33px, #dbe4e8 33px 34px) 0 18px; box-shadow: 0 1px 2px rgb(35 41 47 / 0.25), 0 16px 28px -14px rgb(35 41 47 / 0.5); transform: rotate(var(--xoay)); transition: transform 0.35s cubic-bezier(0.3, 1.5, 0.5, 1); }
.thiep:hover { z-index: 1; transform: rotate(0) scale(1.025); }
blockquote { min-height: 6.6rem; margin: 0; font: 400 1.62rem/34px var(--tay); }
.tem { position: relative; align-self: start; padding: 6px; background: radial-gradient(circle at 5px 5px, transparent 3px, #fff 3.500px) -5px -5px / 10px 10px; filter: drop-shadow(0 1px 2px rgb(35 41 47 / 0.4)); }
.tem img { width: 100%; height: auto; aspect-ratio: 4 / 5; object-fit: cover; }
.dau { position: absolute; top: 8.1rem; right: 1.1rem; width: 112px; color: rgb(35 41 47 / 0.6); transform: rotate(-14deg); mix-blend-mode: multiply; pointer-events: none; }
figcaption { grid-column: 1 / -1; display: grid; }
figcaption b { font: 400 1.5rem/1.2 var(--tay); }
figcaption span { color: var(--nhua-nhat); }
</style>
