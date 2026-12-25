<script setup lang="ts">
const props = defineProps<{ slug: string; title: string }>();
const { load, has, toggle } = useWish();
onMounted(load);
const on = computed(() => has(props.slug));
</script>

<template>
  <button type="button" class="tim-do" :class="{ on }" :aria-pressed="on" :aria-label="on ? `Bỏ lưu ${title}` : `Lưu ${title}`" @click.prevent="toggle(slug)">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3 15.300 3 8.900A4.900 4.900 0 0 1 12 6.200 4.900 4.900 0 0 1 21 8.900C21 15.300 12 20.500 12 20.500z" /></svg>
  </button>
</template>

<style scoped>
.tim-do { display: grid; place-items: center; width: 34px; height: 34px; padding: 0; border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer; transition: background 0.2s, transform 0.2s; }
.tim-do:hover { background: rgb(35 41 47 / 0.1); transform: scale(1.1); }
svg { width: 24px; height: 24px; fill: transparent; stroke: currentcolor; stroke-width: 2; stroke-linejoin: round; transition: fill 0.2s; }
.on svg { fill: var(--moc); stroke: var(--moc); animation: dap 0.45s cubic-bezier(0.3, 1.8, 0.5, 1); }
@keyframes dap { 40% { transform: scale(1.4); } }
</style>
