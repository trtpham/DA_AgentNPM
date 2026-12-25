<script setup lang="ts">
definePageMeta({ layout: 'ops', middleware: 'ops' });
useHead({ title: 'Đánh giá' });
interface Row { _id: string; rating: number; comment: string; createdAt: string; answer?: string; user: { name: string }; tour: { title: string } }
const api = useApi();
const { run } = useNotes();
const status = ref('pending');
const { data, refresh } = await useLoad<Row[]>('ops-reviews', '/ops/reviews', () => ({ status: status.value }));
const decide = async (id: string, next: 'approved' | 'rejected') => { if (await run(() => api(`/ops/reviews/${id}`, { method: 'PATCH', body: { status: next } }), next === 'approved' ? 'Đã duyệt' : 'Đã từ chối')) await refresh(); };
const replies = reactive<Record<string, string>>({});
const reply = async (row: Row) => { if (await run(() => api(`/ops/reviews/${row._id}`, { method: 'PATCH', body: { status: 'approved', answer: replies[row._id] ?? '' } }), 'Đã đăng câu trả lời')) await refresh(); };
</script>

<template>
  <div class="cot">
    <div class="hang giua"><h1>Đánh giá</h1><label class="hang">Xem<select v-model="status"><option value="pending">Chờ duyệt</option><option value="approved">Đã duyệt</option><option value="rejected">Đã từ chối</option></select></label></div>
    <p v-if="!data?.length" class="mo">Không có đánh giá nào ở mục này.</p>
    <article v-for="row in data" :key="row._id" class="bang cot">
      <h3>{{ row.tour?.title }}</h3><p><b>{{ row.rating }} trên 5.</b> {{ row.comment }}</p><p class="mo">{{ row.user?.name }}</p>
      <p v-if="row.answer" class="tin">{{ row.answer }}</p>
      <details v-if="status !== 'rejected'"><summary>{{ row.answer ? 'Sửa câu trả lời' : 'Trả lời công khai' }}</summary><form class="cot" @submit.prevent="reply(row)"><label class="an-chu" :for="`tl-${row._id}`">Câu trả lời</label><textarea :id="`tl-${row._id}`" v-model="replies[row._id]" rows="2" maxlength="600" :placeholder="row.answer || 'Cảm ơn bạn...'" required /><button class="nut nho">Đăng câu trả lời</button></form></details>
      <div class="hang"><button v-if="status !== 'approved'" class="nut nho" type="button" @click="decide(row._id, 'approved')">Duyệt</button><button v-if="status !== 'rejected'" class="nut phu nho" type="button" @click="decide(row._id, 'rejected')">Từ chối</button></div>
    </article>
  </div>
</template>

<style scoped>.cot { display: grid; gap: 0.8rem; } select { width: auto; }</style>
