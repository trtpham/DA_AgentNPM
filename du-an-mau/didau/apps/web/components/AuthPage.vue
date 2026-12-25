<script setup lang="ts">
defineProps<{ title: string; problem?: string }>();
</script>

<template>
  <SceneParallax slug="ha-long" class="cua"><div class="giua-khung"><section class="bang"><h1>{{ title }}</h1><p v-if="problem" class="tin loi" role="alert">{{ problem }}</p><slot /></section></div></SceneParallax>
</template>

<style scoped>
.cua { height: 100vh; min-height: 840px; }
.giua-khung { display: grid; place-items: center; height: 100%; padding: 5rem 1rem 1rem; }
section { display: grid; gap: 1.1rem; width: min(440px, 100%); padding: 2rem; box-shadow: 0 30px 60px -20px rgb(6 49 59 / 0.7); }
h1 { font-size: 2.1rem; }
</style>
