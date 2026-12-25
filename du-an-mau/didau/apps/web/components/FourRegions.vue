<script setup lang="ts">
import { REGIONS, formatVnd } from '@didau/rules';
import type { Region, TourCard } from '~/utils/types';

const props = defineProps<{ tours: TourCard[] }>();
const ART: Record<Region, [slug: string, line: string]> = {
  north: ['ha-giang', 'Đèo cao, ruộng bậc thang, vịnh đá'],
  central: ['hoi-an', 'Phố cổ, hang động, biển xanh'],
  highlands: ['yok-don', 'Rừng thông, voi và đêm cồng chiêng'],
  south: ['mien-tay', 'Chợ nổi, rừng đước, đảo nắng'],
};
const panels = computed(() => (Object.keys(ART) as Region[]).map((region) => {
  const tours = props.tours.filter((tour) => tour.region === region);
  return { region, slug: ART[region][0], line: ART[region][1], count: tours.length, from: Math.min(...tours.map((tour) => tour.price)) };
}));
const open = ref<Region>('north');
</script>

<template>
  <div class="mien">
    <NuxtLink v-for="panel in panels" :key="panel.region" :to="{ path: '/tour', query: { vung: panel.region } }" class="tam" :class="{ mo: panel.region === open }" @pointerenter="open = panel.region" @focus="open = panel.region">
      <img :src="photoOf(panel.slug)" alt="" loading="lazy" width="1600" height="1000">
      <span class="noi-dung"><b>{{ REGIONS[panel.region] }}</b><span class="them"><span>{{ panel.line }}</span><span v-if="panel.count" class="hep">{{ panel.count }} tour, từ {{ formatVnd(panel.from) }}</span></span></span>
    </NuxtLink>
  </div>
</template>

<style scoped>
.mien { display: flex; gap: 10px; height: min(74vh, 620px); }
.tam { position: relative; flex: 1 1 0; min-width: 0; overflow: hidden; color: #fff; text-decoration: none; transition: flex-grow 0.6s cubic-bezier(0.25, 0.8, 0.25, 1); }
.tam.mo { flex-grow: 3.4; }
.tam img { position: absolute; top: 0; left: 50%; width: auto; max-width: none; height: 100%; transform: translateX(-50%) scale(1.02); transition: transform 1.1s cubic-bezier(0.2, 0.7, 0.2, 1); }
.tam.mo img { transform: translateX(-50%) scale(1.1); }
.tam::after { content: ''; position: absolute; inset: 45% 0 0; background: linear-gradient(transparent, rgb(17 22 26 / 0.8)); }
.noi-dung { position: absolute; z-index: 1; right: 1.4rem; bottom: 1.4rem; left: 1.4rem; display: grid; gap: 0.35rem; }
b { font: 400 clamp(1.1rem, 1.55vw, 1.6rem)/1.1 var(--ap); white-space: nowrap; transition: font-size 0.5s cubic-bezier(0.25, 0.8, 0.25, 1); }
.mo b { font-size: clamp(1.8rem, 3.2vw, 3.1rem); }
.them { display: grid; gap: 0.2rem; max-height: 0; overflow: hidden; font-size: 1.15rem; opacity: 0; white-space: nowrap; transition: max-height 0.5s, opacity 0.35s; }
.mo .them { max-height: 5rem; opacity: 1; transition-delay: 0.15s; }
.them .hep { color: var(--vach); font-size: 1.3rem; }
@media (max-width: 860px) { .mien { flex-direction: column; height: 640px; } .tam img { width: 100%; height: auto; min-height: 100%; top: 50%; left: 0; object-fit: cover; transform: translateY(-50%) !important; } }
</style>
