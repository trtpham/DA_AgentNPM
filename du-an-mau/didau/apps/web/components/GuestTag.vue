<script setup lang="ts">
import type { Kind } from '@didau/rules';

/** Thẻ hành lý buộc bên trái mỗi khách: tên hiện lên theo từng chữ đang gõ. */
defineProps<{ kind: Kind; label: string; name: string }>();
</script>

<template>
  <div class="the-ten" :class="kind">
    <i aria-hidden="true" />
    <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="42" r="36" fill="#fff" opacity=".22" /><template v-if="kind === 'adult'"><path d="M12 80Q14 58 40 58T68 80Z" fill="#fff" /><circle cx="40" cy="44" r="14" fill="#f0c49a" /><path d="M9 40L40 16L71 40Q40 49 9 40Z" fill="#f2dfa8" stroke="#c9a56b" stroke-width="2" /></template><template v-else-if="kind === 'child'"><path d="M18 80Q20 62 40 62T62 80Z" fill="#fff" /><circle cx="40" cy="46" r="15" fill="#f0c49a" /><path d="M25 43Q26 28 40 28T55 43Z" fill="#17687f" /><path d="M54 42H66" stroke="#17687f" stroke-width="5" stroke-linecap="round" /></template><template v-else><path d="M20 80Q22 64 40 64T60 80Z" fill="#fff" /><circle cx="40" cy="46" r="17" fill="#f0c49a" /><path d="M36 30Q40 22 44 30" fill="none" stroke="#7a4a26" stroke-width="3" stroke-linecap="round" /><circle cx="40" cy="54" r="4" fill="#f2c14e" stroke="#c99a17" stroke-width="1.500" /></template><path d="M34 47h.01M46 47h.01" stroke="#23292f" stroke-width="3.500" stroke-linecap="round" /></svg>
    <span>{{ label }}</span><b>{{ name || 'Chưa ghi tên' }}</b>
  </div>
</template>

<style scoped>
.the-ten { position: relative; display: grid; align-content: center; justify-items: center; gap: 0.15rem; padding: 1.6rem 0.8rem 1rem; background: var(--bong); color: #fff; text-align: center; }
.child { background: var(--bien-dam); }
.infant { background: #a8456f; }
i { position: absolute; top: 12px; width: 14px; height: 14px; border-radius: 50%; background: var(--nen); box-shadow: inset 0 1px 3px rgb(0 0 0 / 0.4); }
svg { width: 84px; height: 84px; }
span { font: 700 1rem/1.2 var(--hep); opacity: 0.85; }
b { max-width: 100%; overflow-wrap: anywhere; font: 400 1.5rem/1.1 var(--tay); }
@media (max-width: 720px) { .the-ten { grid-template-columns: 56px 1fr; justify-items: start; column-gap: 0.9rem; padding: 0.8rem 1rem; text-align: left; } svg { grid-row: 1 / 3; width: 56px; height: 56px; } i { display: none; } }
</style>
