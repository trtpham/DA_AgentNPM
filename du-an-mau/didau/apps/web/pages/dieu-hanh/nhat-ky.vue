<script setup lang="ts">
definePageMeta({ layout: 'ops', middleware: 'ops' });
useHead({ title: 'Nhật ký' });
const { data, error } = await useLoad<{ _id: string; actor: string; action: string; target: string; createdAt: string }[]>('ops-audit', '/ops/audit');
const at = (value: string) => new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' });
</script>

<template>
  <div class="cot">
    <h1>Nhật ký</h1>
    <p v-if="error" class="tin loi">{{ errorText(error) }}</p>
    <p v-if="data?.length === 0" class="mo">Chưa có thao tác nào được ghi.</p>
    <div v-else class="bang cuon"><table><thead><tr><th>Lúc</th><th>Ai</th><th>Việc</th><th>Đối tượng</th></tr></thead><tbody><tr v-for="row in data" :key="row._id"><td class="so">{{ at(row.createdAt) }}</td><td>{{ row.actor }}</td><td>{{ row.action }}</td><td>{{ row.target }}</td></tr></tbody></table></div>
  </div>
</template>

<style scoped>.cot { display: grid; gap: 1.2rem; } .cuon { overflow-x: auto; }</style>
