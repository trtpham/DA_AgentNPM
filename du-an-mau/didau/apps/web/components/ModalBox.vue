<script setup lang="ts">
const open = defineModel<boolean>({ required: true });
defineProps<{ title: string; wide?: boolean }>();
const dialog = useTemplateRef<HTMLDialogElement>('dialog');
watch(open, (value) => (value ? dialog.value?.showModal() : dialog.value?.close()));
onMounted(() => open.value && dialog.value?.showModal());
</script>

<template>
  <dialog ref="dialog" :class="{ wide }" :aria-label="title" @close="open = false" @click.self="open = false">
    <div v-if="open" class="hop">
      <header class="hang giua"><h2>{{ title }}</h2><button type="button" class="nut phu nho" @click="open = false">Đóng</button></header>
      <slot />
    </div>
  </dialog>
</template>

<style scoped>
dialog { width: min(560px, 100vw - 2rem); padding: 0; border: 0; border-radius: 12px; color: inherit; box-shadow: 0 24px 70px rgb(35 41 47 / 0.4); }
dialog.wide { width: min(980px, 100vw - 2rem); }
dialog::backdrop { background: rgb(35 41 47 / 0.6); }
.hop { display: grid; gap: 1.1rem; padding: 1.6rem; }
</style>
