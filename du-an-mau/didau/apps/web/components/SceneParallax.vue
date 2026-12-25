<script setup lang="ts">
/** Bìa trang: ảnh chụp trôi chậm khi cuộn. Nơi chưa có ảnh thì ghép tranh nhiều lớp, phần chữ nằm giữa trời và núi. */
const props = withDefaults(defineProps<{ slug: string; behind?: number; nth?: number }>(), { behind: 1, nth: 0 });
const photo = computed(() => shelfOf(props.slug).length > 0);
const LAYERS = [0, 1, 2, 3, 4];
const root = useTemplateRef<HTMLElement>('root');
const calm = usePreferredReducedMotion();
const live = computed(() => calm.value !== 'reduce');
const seen = useElementVisibility(root);
const source = (layer: number) => `/canh/${props.slug}.svg?lop=${layer}${live.value ? '&song=1' : ''}`;

const move = () => {
  const element = root.value;
  if (!element || !seen.value || !live.value) return;
  const box = element.getBoundingClientRect();
  element.style.setProperty('--cuon', String((box.top + box.height / 2 - window.innerHeight / 2) / window.innerHeight));
};
useEventListener('scroll', move, { passive: true });
useEventListener('pointermove', (event: PointerEvent) => {
  if (seen.value && live.value && event.pointerType === 'mouse') root.value?.style.setProperty('--ngang', String(event.clientX / window.innerWidth - 0.5));
}, { passive: true });
onMounted(move);
</script>

<template>
  <div ref="root" class="bia" :class="{ chup: photo }">
    <template v-if="photo"><img :key="slug" :src="photoOf(slug, 'lon', nth)" alt="" class="anh-that" :style="{ objectPosition: focusOf(slug, nth) }" fetchpriority="high"><div class="sau"><slot name="behind" /></div></template>
    <template v-else><template v-for="layer in LAYERS" :key="layer">
      <img :src="source(layer)" alt="" class="lop" :style="{ '--xa': [1, 0.72, 0.42, 0.12, -0.22][layer], '--le': [0.1, 0.3, 0.6, 1, 1.9][layer] }">
      <div v-if="layer === behind" class="sau"><slot name="behind" /></div>
    </template></template>
    <AirLayer v-if="live && !photo" :key="slug" :slug="slug" :on="seen" />
    <div class="truoc"><slot /></div>
  </div>
</template>

<style scoped>
.bia { position: relative; overflow: hidden; background: var(--nhua); isolation: isolate; }
.lop { position: absolute; top: -7%; left: -3%; width: 106%; max-width: none; height: 114%; object-fit: cover; object-position: 50% var(--nhin, 50%); will-change: transform; transform: translate3d(calc(var(--ngang, 0) * var(--le) * -26px), calc(var(--cuon, 0) * var(--xa) * -190px), 0); transition: transform 0.12s linear; }
.anh-that { position: absolute; top: -9%; left: 0; width: 100%; max-width: none; height: 118%; object-fit: cover; transform: translate3d(0, calc(var(--cuon, 0) * -110px), 0); animation: lai-gan 14s cubic-bezier(0.2, 0.6, 0.3, 1) both; will-change: transform; }
@keyframes lai-gan { from { scale: 1.09; } to { scale: 1; } }
.sau { position: absolute; inset: 0; transform: translate3d(0, calc(var(--cuon, 0) * -110px), 0); }
.truoc { position: absolute; inset: 0; pointer-events: none; }
.truoc > :deep(*) { pointer-events: auto; }
@media (prefers-reduced-motion: reduce) { .lop, .sau, .anh-that { transform: none; } }
</style>
