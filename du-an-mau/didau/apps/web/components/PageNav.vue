<script setup lang="ts">
const page = defineModel<number>({ required: true });
defineProps<{ pages: number; total: number }>();
</script>

<template>
  <nav class="hang giua" aria-label="Phân trang"><span class="mo">{{ total.toLocaleString('vi-VN') }} dòng</span><span v-if="pages > 1" class="hang"><button type="button" class="nut phu nho" :disabled="page <= 1" @click="page--">Trước</button><span class="so">{{ page }} / {{ pages }}</span><button type="button" class="nut phu nho" :disabled="page >= pages" @click="page++">Sau</button></span></nav>
</template>
