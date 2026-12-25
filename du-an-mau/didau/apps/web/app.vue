<script setup lang="ts">
const { load } = useSession();
const { notes } = useNotes();
useHead({ titleTemplate: (title) => (title ? `${title} | Đi Đâu` : 'Đi Đâu, đặt tour trong nước') });
await callOnce(load);
// lời báo lỗi thuộc về trang cũ, sang trang mới thì cất đi
const route = useRoute();
watch(() => route.path, () => { notes.value = notes.value.filter((note) => note.tone !== 'loi'); });
</script>

<template>
  <NuxtLoadingIndicator color="#f2c14e" />
  <NuxtLayout><NuxtPage /></NuxtLayout>
  <TransitionGroup tag="div" name="note" class="notes" role="status" aria-live="polite">
    <p v-for="note in notes" :key="note.id" class="tin" :class="note.tone">{{ note.text }}</p>
  </TransitionGroup>
</template>

<style>
.notes { position: fixed; z-index: 90; right: 1rem; bottom: 1rem; display: grid; gap: 0.5rem; width: min(360px, 100vw - 2rem); }
.notes .tin { box-shadow: 0 6px 20px rgb(35 41 47 / 0.25); }
.note-enter-active, .note-leave-active { transition: transform 0.22s, opacity 0.22s; }
.note-enter-from, .note-leave-to { transform: translateX(30px); opacity: 0; }
</style>
