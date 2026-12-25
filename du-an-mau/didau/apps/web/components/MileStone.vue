<script setup lang="ts">
/** Cột cây số: mũ đỏ ghi nơi đến, thân trắng ghi số. */
withDefaults(defineProps<{ km: number | string; label: string; unit?: string; small?: boolean }>(), { unit: 'Km', small: false });
</script>

<template>
  <div class="moc" :class="{ small }">
    <span class="mu">{{ label }}</span>
    <span class="than"><small>{{ unit }}</small>{{ km }}</span>
  </div>
</template>

<style scoped>
.moc { display: inline-flex; flex-direction: column; width: 112px; overflow: hidden; border: 3px solid var(--nhua); border-radius: 56px 56px 5px 5px; background: #fff; color: var(--nhua); font-family: var(--hep); text-align: center; line-height: 1; }
.mu { display: grid; place-items: end center; min-height: 58px; padding: 0 0.5rem 0.55rem; background: var(--moc); color: #fff; font-size: 1.02rem; }
.than { padding: 0.55rem 0.3rem 0.75rem; font-size: 2rem; }
.than small { display: block; margin-bottom: 0.15rem; font-size: 0.95rem; }
.small { width: 76px; border-width: 2px; border-radius: 38px 38px 4px 4px; }
.small .mu { min-height: 34px; padding-bottom: 0.35rem; font-size: 0.82rem; }
.small .than { padding: 0.35rem 0.2rem 0.45rem; font-size: 1.35rem; }
.small .than small { font-size: 0.75rem; }
</style>
