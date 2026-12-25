<script setup lang="ts">
const model = defineModel<number>({ required: true });
const props = withDefaults(defineProps<{ label: string; hint?: string; min?: number; max?: number }>(), { hint: '', min: 0, max: 20 });
const move = (step: number) => {
  model.value = Math.min(props.max, Math.max(props.min, model.value + step));
};
</script>

<template>
  <div class="dem" role="group" :aria-label="label">
    <span><strong>{{ label }}</strong><small v-if="hint" class="mo">{{ hint }}</small></span>
    <button type="button" :disabled="model <= min" :aria-label="`Bớt ${label}`" @click="move(-1)">−</button>
    <output class="so">{{ model }}</output>
    <button type="button" :disabled="model >= max" :aria-label="`Thêm ${label}`" @click="move(1)">+</button>
  </div>
</template>

<style scoped>
.dem { display: grid; grid-template-columns: 1fr 38px 34px 38px; align-items: center; padding: 0.2rem 0; }
small { display: block; line-height: 1.3; }
strong { line-height: 1.3; }
button { width: 36px; height: 36px; border: 2px solid var(--nhua); border-radius: 50%; background: #fff; font: 700 1.3rem/1 var(--hep); cursor: pointer; }
button:hover:not(:disabled) { background: var(--nhua); color: #fff; }
button:disabled { border-color: var(--vien); color: var(--vien); cursor: not-allowed; }
output { text-align: center; font: 700 1.3rem/1 var(--hep); }
</style>
