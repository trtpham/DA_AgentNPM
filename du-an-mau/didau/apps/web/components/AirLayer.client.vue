<script setup lang="ts">
/** Cánh hoa, đèn trời, đom đóm... bay trước bìa. Ra khỏi khung nhìn thì ngừng vẽ. */
const props = defineProps<{ slug: string; on: boolean }>();
const canvas = useTemplateRef<HTMLCanvasElement>('canvas');
let sky: AirSky | null = null;
onMounted(() => {
  if (!canvas.value || !airOf(props.slug).length) return;
  sky = createAir(canvas.value, props.slug);
  sky.run(props.on);
});
watch(() => props.on, (on) => sky?.run(on));
onBeforeUnmount(() => sky?.stop());
</script>

<template><canvas ref="canvas" class="khi" aria-hidden="true" /></template>

<style scoped>
.khi { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
</style>
