<script setup lang="ts">
import type { Named } from '~/utils/types';

/** Món nên thử, viết tay như thực đơn quán dọc đường. */
defineProps<{ dishes: Named[] }>();
</script>

<template>
  <div class="thuc-don">
    <article v-for="dish in dishes" :key="dish.name">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="54" r="44" fill="var(--sac)" opacity=".14" />
        <template v-if="dishOf(dish.name) === 'bowl'"><path d="M38 30q-6 -7 0 -14t0 -13M52 32q-6 -7 0 -14t0 -13M66 30q-6 -7 0 -14t0 -13" fill="none" stroke="#b9c3c8" stroke-width="3" stroke-linecap="round" /><ellipse cx="50" cy="48" rx="37" ry="11" fill="#fff" stroke="#2b3f63" stroke-width="3" /><ellipse cx="50" cy="48" rx="31" ry="8" fill="#e9a23b" /><path d="M28 47q8 -6 14 0t14 0t15 0M32 51q8 -5 14 0t14 0" fill="none" stroke="#fff3cf" stroke-width="3" stroke-linecap="round" /><circle cx="60" cy="45" r="4" fill="#c0452f" /><circle cx="41" cy="45" r="2.500" fill="#4b8f4f" /><circle cx="50" cy="52" r="2.500" fill="#4b8f4f" /><path d="M13 49Q17 82 38 86H62Q83 82 87 49Q70 60 50 59.500T13 49Z" fill="#fff" stroke="#2b3f63" stroke-width="3" /><path d="M24 68q6 -5 12 0t13 0 13 0 13 0" fill="none" stroke="#3d6bb0" stroke-width="3" /></template>
        <template v-else-if="dishOf(dish.name) === 'grill'"><rect x="14" y="66" width="72" height="16" rx="4" fill="#4a3428" /><path d="M20 66q6 -9 12 0M40 66q6 -10 12 0M60 66q6 -9 12 0" fill="#ff8a3c" /><path d="M10 60H90" stroke="#23292f" stroke-width="3" /><path d="M8 50L92 38M8 38L92 26" stroke="#c9a56b" stroke-width="3.500" /><g fill="#a4522a" stroke="#6b2f14" stroke-width="2"><rect x="24" y="38" width="15" height="14" rx="5" transform="rotate(-8 31 45)" /><rect x="43" y="36" width="15" height="14" rx="5" transform="rotate(-8 50 43)" /><rect x="62" y="33" width="15" height="14" rx="5" transform="rotate(-8 69 40)" /><rect x="24" y="26" width="15" height="14" rx="5" transform="rotate(-8 31 33)" /><rect x="43" y="24" width="15" height="14" rx="5" transform="rotate(-8 50 31)" /><rect x="62" y="21" width="15" height="14" rx="5" transform="rotate(-8 69 28)" /></g></template>
        <template v-else-if="dishOf(dish.name) === 'sea'"><ellipse cx="50" cy="58" rx="42" ry="22" fill="#fff" stroke="#2b3f63" stroke-width="3" /><ellipse cx="50" cy="57" rx="33" ry="15" fill="#e8f1ec" /><path d="M22 56Q38 36 62 50L78 40Q75 56 78 70L62 62Q38 74 22 56Z" fill="#e98a4b" stroke="#a4522a" stroke-width="2.500" stroke-linejoin="round" /><circle cx="33" cy="54" r="2.600" fill="#23292f" /><path d="M44 50q4 6 0 12M52 48q4 7 0 15" fill="none" stroke="#a4522a" stroke-width="2.200" /><path d="M66 72a8 8 0 0 0 14 -4z" fill="#f7d34f" stroke="#c99a17" stroke-width="2" /><path d="M24 70q4 -6 10 -3" stroke="#4b8f4f" stroke-width="4" fill="none" stroke-linecap="round" /></template>
        <template v-else-if="dishOf(dish.name) === 'cup'"><path d="M42 26q-6 -7 0 -14M56 26q-6 -7 0 -14" fill="none" stroke="#b9c3c8" stroke-width="3" stroke-linecap="round" /><path d="M24 34H72L67 78Q66 84 60 84H36Q30 84 29 78Z" fill="#fff" stroke="#2b3f63" stroke-width="3" /><path d="M27 44H69L66 76Q65 80 60 80H36Q31 80 30 76Z" fill="#7a4a26" /><path d="M71 42q16 0 13 15t-16 12" fill="none" stroke="#2b3f63" stroke-width="4" /><ellipse cx="50" cy="89" rx="36" ry="5" fill="#2b3f63" opacity=".18" /></template>
        <template v-else><ellipse cx="50" cy="62" rx="42" ry="20" fill="#fff" stroke="#2b3f63" stroke-width="3" /><ellipse cx="50" cy="60" rx="33" ry="13" fill="#dcebd3" /><g stroke="#8a9a4a" stroke-width="2"><rect x="24" y="44" width="42" height="13" rx="6.500" fill="#f6efd8" transform="rotate(-6 45 50)" /><rect x="33" y="54" width="42" height="13" rx="6.500" fill="#f6efd8" transform="rotate(-6 54 60)" /></g><path d="M30 52q8 -5 16 -2M42 62q10 -5 18 -2" stroke="#e98a4b" stroke-width="3.500" fill="none" stroke-linecap="round" /><circle cx="70" cy="44" r="9" fill="#c0452f" /><circle cx="70" cy="43" r="6" fill="#e06a3f" /></template>
      </svg>
      <h3>{{ dish.name }}</h3>
      <p>{{ dish.text }}</p>
    </article>
  </div>
</template>

<style scoped>
.thuc-don { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 1.4rem 2rem; padding: 1.6rem 1.8rem; border-radius: 4px 4px 18px 4px; background: linear-gradient(315deg, #e8dcc0 26px, transparent 27px), #fffdf7; box-shadow: 0 1px 2px rgb(35 41 47 / 0.2), 0 20px 30px -24px var(--goc); }
article { display: grid; justify-items: start; align-content: start; }
svg { width: 104px; height: 104px; margin-bottom: 0.4rem; transition: transform 0.4s cubic-bezier(0.3, 1.8, 0.5, 1); }
article:hover svg { transform: rotate(-6deg) scale(1.08); }
h3 { font: 400 1.85rem/1.15 var(--tay); }
p { line-height: 1.5; }
</style>
