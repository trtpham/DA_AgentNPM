<script setup lang="ts">
/**
 * Trang phụ, nền nhuộm theo màu của nơi trên bìa. Bốn kiểu đầu trang để các trang không giống nhau:
 * toan ảnh kín bề ngang, chia chữ một bên ảnh một bên, dai một hàng ảnh nhỏ, gon chỉ có chữ lớn.
 */
const props = withDefaults(defineProps<{ slug: string; title: string; lead?: string; narrow?: boolean; look?: number; low?: boolean; nth?: number; kind?: 'toan' | 'chia' | 'dai' | 'gon'; strip?: string[] }>(), { kind: 'toan', nth: 0, lead: undefined, look: undefined, strip: () => [] });
const row = computed(() => props.strip.map((slug, index) => ({ slug, nth: props.strip.slice(0, index).filter((other) => other === slug).length })));
</script>

<template>
  <div class="san" :style="toneOf(slug)">
    <header v-if="kind === 'chia'" class="dau-chia"><div class="rong"><div><h1>{{ title }}</h1><p v-if="lead">{{ lead }}</p><slot name="head" /></div><div class="cap-anh"><img :src="photoOf(slug, 'lon', nth)" alt="" width="900" height="700"><img :src="photoOf(slug, 'nho', nth + 1)" alt="" width="500" height="600"></div></div></header>
    <header v-else-if="kind === 'dai'" class="dau-dai"><div class="rong"><h1>{{ title }}</h1><p v-if="lead">{{ lead }}</p><slot name="head" /></div><div class="hang-anh" aria-hidden="true"><img v-for="(item, index) in row" :key="index" :src="photoOf(item.slug, 'nho', item.nth)" alt="" width="500" height="640" :style="{ '--thu': index }"></div></header>
    <header v-else-if="kind === 'gon'" class="dau-gon"><div class="rong"><h1>{{ title }}</h1><p v-if="lead">{{ lead }}</p><slot name="head" /></div></header>
    <SceneParallax v-else :slug="slug" :nth="nth" class="bia-trang" :class="{ thap: low }" :style="{ '--nhin': look === undefined ? 'var(--doan)' : `${look}%` }">
      <div class="rong chu-bia"><h1>{{ title }}</h1><p v-if="lead">{{ lead }}</p><slot name="head" /></div>
      <svg class="mep" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 74C210 8 470 112 790 66S1330 6 1600 62V121H0Z" /></svg>
    </SceneParallax>
    <div class="rong trang" :class="{ hep: narrow }"><slot /></div>
  </div>
</template>

<style scoped>
.san { overflow-x: clip; background: var(--nen); }
.bia-trang { height: clamp(420px, 62vh, 580px); }
.thap { height: clamp(300px, 40vh, 360px); }
.bia-trang::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, color-mix(in srgb, var(--bong) 82%, transparent), color-mix(in srgb, var(--bong) 38%, transparent) 26%, transparent 52%); pointer-events: none; }
.bia-trang :deep(.truoc) { z-index: 1; }
.chu-bia { display: grid; gap: 0.7rem; align-content: center; height: calc(100% - 40px); padding-top: 60px; color: #fff; }
.chu-bia h1 { max-width: 16em; font-size: clamp(2.3rem, 5.6vw, 4.6rem) !important; text-wrap: balance; text-shadow: 0 2px 30px rgb(11 20 30 / 0.35); }
.chu-bia p { max-width: 34rem; font-size: 1.25rem; text-shadow: 0 1px 14px rgb(11 20 30 / 0.5); }
.mep { position: absolute; bottom: -1px; left: 0; width: 100%; height: 84px; fill: var(--nen); }
.trang { position: relative; z-index: 1; padding-top: 1.6rem; font-family: Lato, 'Segoe UI', sans-serif; font-weight: 400; line-height: 1.6; }
.hep { max-width: 820px; }
.dau-chia, .dau-dai, .dau-gon { padding-top: 118px; }
.dau-chia h1, .dau-dai h1, .dau-gon h1 { font: 400 clamp(2.3rem, 5.6vw, 4.6rem)/1.1 var(--ap); text-wrap: balance; }
.dau-chia p, .dau-dai p, .dau-gon p { max-width: 36rem; margin-top: 1rem; font: 400 1.25rem/1.6 Lato, sans-serif; }
.dau-chia .rong { display: grid; grid-template-columns: 1fr 1.15fr; gap: 3.4rem; align-items: center; }
.cap-anh { position: relative; padding: 0 0 3.4rem 3.4rem; }
.cap-anh img { width: 100%; height: 400px; border-radius: 22px; object-fit: cover; }
.cap-anh img + img { position: absolute; bottom: 0; left: 0; width: 38%; height: 220px; border: 8px solid var(--nen); border-radius: 26px; }
.dau-chia { padding-bottom: 2.4rem; }
.hang-anh { display: flex; gap: 14px; margin: 2.6rem -20px 2.4rem; }
.hang-anh img { flex: 1 1 0; min-width: 0; height: 330px; border-radius: 18px; object-fit: cover; animation: xep-hang 0.7s cubic-bezier(0.2, 0.9, 0.3, 1) backwards; animation-delay: calc(var(--thu) * 70ms); }
.hang-anh img:nth-child(even) { margin-top: 34px; height: 296px; }
@keyframes xep-hang { from { transform: translateY(60px); opacity: 0; } }
.dau-gon { padding-bottom: 2.6rem; }
@media (max-width: 860px) { .dau-chia .rong { grid-template-columns: 1fr; gap: 1.8rem; } .cap-anh img { height: 260px; } .cap-anh img + img { height: 150px; } .hang-anh { overflow-x: auto; } .hang-anh img { flex: 0 0 44vw; height: 220px; } .hang-anh img:nth-child(even) { height: 200px; margin-top: 20px; } }
@media (max-width: 640px) { .bia-trang::after { background: color-mix(in srgb, var(--bong) 58%, transparent); } .bia-trang { height: 340px; } .thap { height: 270px; } .mep { height: 46px; } }
</style>
