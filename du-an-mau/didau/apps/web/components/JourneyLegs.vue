<script setup lang="ts">
import type { Leg } from '@didau/rules';

/** Các chặng của chuyến, sáng dần theo xe trên bản đồ; bấm một chặng thì xem lại từ chặng đó. */
defineProps<{ legs: Leg[]; at: number; done: boolean }>();
const emit = defineEmits<{ go: [leg: number] }>();
</script>

<template>
  <ol class="chang-di">
    <li class="goc"><b class="hep">{{ legs[0]?.from.name }}</b></li>
    <li v-for="(leg, index) in legs" :key="`${index}${leg.to.name}`" :class="{ qua: done || index < at, nay: !done && index === at }" :style="{ '--thu': index }">
      <button type="button" :aria-label="`${leg.label} từ ${leg.from.name} tới ${leg.to.name}, xem lại chặng này`" :aria-current="!done && index === at ? 'step' : undefined" @click="emit('go', index)">
        <span class="hinh"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="RIDE_SIGNS[leg.mode]" /></svg></span>
        <span class="chu"><small>{{ leg.label }}</small><b class="hep">{{ leg.to.name }}</b></span>
      </button>
    </li>
  </ol>
</template>

<style scoped>
.chang-di { display: grid; margin: 0; padding: 0; list-style: none; }
li { position: relative; padding-left: 0; animation: vao 0.5s cubic-bezier(0.2, 0.9, 0.3, 1) backwards; animation-delay: calc(0.12s + var(--thu, 0) * 0.055s); }
@keyframes vao { from { transform: translateX(-18px); opacity: 0; } }
.goc { display: flex; align-items: center; height: 34px; padding-left: 52px; animation-delay: 0.08s; }
.goc::before { content: ''; position: absolute; top: 9px; left: 11px; width: 16px; height: 16px; border: 4px solid var(--nhua); border-radius: 50%; background: #fff; }
.goc b { font-size: 1.12rem; }
/* đoạn đường nối hai hình: nền nhạt, phần đã đi tô đỏ dần */
li:not(.goc)::before, li:not(.goc)::after { content: ''; position: absolute; top: -10px; left: 17px; width: 4px; height: 20px; border-radius: 2px; background: var(--vien); }
li:not(.goc)::after { background: var(--moc); transform: scaleY(0); transform-origin: top; transition: transform 0.45s ease-out; }
.qua::after, .nay::after { transform: none !important; }
button { display: grid; grid-template-columns: 38px 1fr; gap: 14px; align-items: center; width: 100%; padding: 5px 10px 5px 0; border: 0; border-radius: 22px 10px 10px 22px; background: none; color: inherit; text-align: left; cursor: pointer; transition: background 0.2s; }
button:hover { background: var(--nen); }
.hinh { position: relative; z-index: 1; display: grid; place-items: center; width: 38px; height: 38px; border: 2.5px solid var(--vien); border-radius: 50%; background: #fff; color: var(--nhua-nhat); transition: background 0.3s, border-color 0.3s, color 0.3s, transform 0.45s cubic-bezier(0.3, 1.8, 0.5, 1), box-shadow 0.3s; }
svg { width: 21px; height: 21px; fill: none; stroke: currentcolor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.chu { display: grid; line-height: 1.2; }
.chu small { color: var(--nhua-nhat); font-size: 0.92rem; }
.chu b { font-size: 1.16rem; transition: color 0.3s; }
.qua .hinh { border-color: var(--moc); color: var(--moc); }
.nay .hinh { border-color: var(--moc); background: var(--moc); color: #fff; transform: scale(1.12); box-shadow: 0 0 0 5px rgb(217 53 43 / 0.18); }
.nay svg { animation: lac 0.9s ease-in-out infinite alternate; }
@keyframes lac { from { transform: translate(-1px, 0.7px) rotate(-3deg); } to { transform: translate(1px, -0.7px) rotate(3deg); } }
.nay b { color: #b8271e; }
@media (prefers-reduced-motion: reduce) { li, .nay svg { animation: none; } }
</style>
