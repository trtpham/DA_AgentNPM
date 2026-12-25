<script setup lang="ts">
import type { Named } from '~/utils/types';

/** Chỗ ngủ: mỗi kiểu nhà một hình vẽ lúc lên đèn. */
defineProps<{ places: Named[] }>();
const LIT = '#ffd978';
</script>

<template>
  <div class="cho-ngu">
    <article v-for="place in places" :key="place.name">
      <svg viewBox="0 0 320 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <rect width="320" height="170" fill="var(--bong)" />
        <circle cx="262" cy="38" r="15" fill="#fff6d5" /><circle cx="52" cy="30" r="1.500" fill="#fff" /><circle cx="118" cy="20" r="1.200" fill="#fff" /><circle cx="196" cy="34" r="1.400" fill="#fff" /><circle cx="88" cy="56" r="1.100" fill="#fff" />
        <path d="M0 122L46 84L92 116L150 70L214 114L262 88L320 120V170H0Z" fill="#000" opacity=".22" />
        <template v-if="roofOf(place.name) === 'hotel'"><rect x="104" y="44" width="112" height="112" fill="#f4ead8" /><rect x="186" y="44" width="30" height="112" fill="#d9c9ae" /><rect x="98" y="38" width="124" height="9" fill="#c0452f" /><g v-for="row in 3" :key="row"><rect v-for="col in 4" :key="col" :x="92 + col * 24" :y="34 + row * 26" width="14" height="16" :fill="(row * 3 + col * 5) % 4 ? LIT : '#5a6b74'" /></g><rect x="146" y="134" width="26" height="22" fill="#6b3a22" /><path d="M136 134H182L176 126H142Z" fill="#c0452f" /></template>
        <template v-else-if="roofOf(place.name) === 'stilt'"><path d="M78 84L160 30L242 84L230 92H90Z" fill="#7a4a26" /><path d="M160 30L242 84L230 92H190Z" fill="#5d3719" /><rect x="100" y="90" width="120" height="34" fill="#a9713c" /><rect x="116" y="97" width="22" height="19" :fill="LIT" /><rect x="150" y="97" width="20" height="27" fill="#4b2b14" /><rect x="182" y="97" width="22" height="19" :fill="LIT" /><rect x="94" y="122" width="132" height="6" fill="#5d3719" /><path d="M104 128V158M140 128V158M180 128V158M216 128V158" stroke="#5d3719" stroke-width="6" /><path d="M150 126L132 158M160 126L142 158M146 134H156M142 142H152M138 150H148" stroke="#8a5a2f" stroke-width="3" /></template>
        <template v-else-if="roofOf(place.name) === 'house'"><path d="M70 92L104 46H216L250 92Z" fill="#8c4a2c" /><path d="M216 46L250 92H196Z" fill="#6c361e" /><rect x="86" y="90" width="148" height="66" fill="#e4c48d" /><rect x="196" y="90" width="38" height="66" fill="#c9a56b" /><rect x="102" y="104" width="26" height="24" :fill="LIT" /><rect x="146" y="102" width="28" height="54" fill="#5b331b" /><rect x="190" y="104" width="26" height="24" :fill="LIT" /><path d="M115 104V128M102 116H128M203 104V128M190 116H216" stroke="#5b331b" stroke-width="2.500" /></template>
        <template v-else-if="roofOf(place.name) === 'boat'"><path d="M0 138H320V170H0Z" fill="#1e7f92" /><path d="M58 116H262L240 148H84Z" fill="#7b3f24" /><rect x="86" y="92" width="150" height="26" fill="#f4ead8" /><rect x="104" y="72" width="112" height="21" fill="#e6d7bd" /><g v-for="col in 6" :key="col"><rect :x="70 + col * 23" y="99" width="13" height="12" :fill="LIT" /></g><g v-for="col in 4" :key="`b${col}`"><rect :x="90 + col * 25" y="77" width="13" height="10" :fill="LIT" /></g><path d="M152 72V26M152 30Q186 44 178 70H152Z" fill="#c0452f" stroke="#5b331b" stroke-width="3" /><path d="M20 156q12 -6 24 0t24 0M240 158q12 -6 24 0t24 0" fill="none" stroke="#bfe6ee" stroke-width="2.500" /></template>
        <template v-else><path d="M0 146H320V170H0Z" fill="#1c2530" /><path d="M0 150H320" stroke="#8e9aa3" stroke-width="4" /><rect x="-20" y="78" width="168" height="60" rx="6" fill="#b8402c" /><rect x="156" y="78" width="184" height="60" rx="6" fill="#b8402c" /><path d="M-20 116H148M156 116H340" stroke="#f4ead8" stroke-width="7" /><g v-for="col in 5" :key="col"><rect :x="col * 28 - 20" y="90" width="18" height="17" rx="2" :fill="col === 3 ? '#5a6b74' : LIT" /></g><g v-for="col in 6" :key="`c${col}`"><rect :x="140 + col * 28" y="90" width="18" height="17" rx="2" :fill="col === 2 ? '#5a6b74' : LIT" /></g><g v-for="x in [18, 110, 190, 290]" :key="x"><circle :cx="x" cy="142" r="8" fill="#0d1319" /></g></template>
        <path d="M0 156Q90 148 170 156T320 154V170H0Z" :fill="roofOf(place.name) === 'boat' || roofOf(place.name) === 'train' ? 'none' : '#000'" opacity=".35" />
      </svg>
      <div><h3>{{ place.name }}</h3><p>{{ place.text }}</p></div>
    </article>
  </div>
</template>

<style scoped>
.cho-ngu { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(190px, 100%), 1fr)); gap: 1.2rem; }
article { overflow: hidden; border-radius: 14px; background: #fff; }
svg { display: block; width: 100%; height: 150px; }
article div { padding: 1rem 1.2rem 1.2rem; }
h3 { margin-bottom: 0.25rem; font-size: 1.35rem; }
p { line-height: 1.5; }
</style>
