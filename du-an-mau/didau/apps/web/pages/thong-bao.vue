<script setup lang="ts">
definePageMeta({ middleware: 'auth', hero: 'sang' });
useHead({ title: 'Thông báo' });
const api = useApi();
interface Notice { _id: string; title: string; body: string; link: string; readAt: string | null; createdAt: string }
const { data, error } = await useLoad<{ items: Notice[]; unread: number }>('notices', '/notices');
onMounted(() => data.value?.unread && api('/notices/read', { method: 'POST' }));
</script>

<template>
  <ScenePage slug="con-dao" title="Thông báo" narrow>
    <p v-if="error" class="tin loi">{{ errorText(error) }}</p>
    <p v-else-if="!data?.items.length" class="mo">Chưa có thông báo nào.</p>
    <NuxtLink v-for="notice in data?.items" :key="notice._id" :to="notice.link || '/thong-bao'" class="dong" :class="{ moi: !notice.readAt }">
      <h3>{{ notice.title }}</h3><p>{{ notice.body }}</p><time class="mo" :datetime="notice.createdAt">{{ new Date(notice.createdAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' }) }}</time>
    </NuxtLink>
  </ScenePage>
</template>

<style scoped>
.dong { display: grid; gap: 0.2rem; padding: 1rem 1.2rem; border-bottom: 1px solid var(--vien); text-decoration: none; }
.dong:hover { background: #fff; }
.moi { background: #fff; box-shadow: inset 6px 0 var(--moc); }
</style>
