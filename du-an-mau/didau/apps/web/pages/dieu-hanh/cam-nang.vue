<script setup lang="ts">
import { REGIONS } from '@didau/rules';
import type { Region } from '~/utils/types';

definePageMeta({ layout: 'ops', middleware: 'ops' });
useHead({ title: 'Cẩm nang' });
interface Post { _id: string; slug: string; title: string; excerpt: string; body: string; region: Region; publishedAt: string | null }
type Form = Pick<Post, 'title' | 'excerpt' | 'body' | 'region'> & { _id?: string; published: boolean };
const api = useApi();
const { run } = useNotes();
const { data, refresh } = await useLoad<Post[]>('ops-posts', '/ops/posts');
const form = ref<Form | null>(null);
const opened = computed({ get: () => Boolean(form.value), set: (value) => { if (!value) form.value = null; } });
const save = async () => {
  const { _id, title, excerpt, body, region, published } = form.value!;
  if (!(await run(() => api(_id ? `/ops/posts/${_id}` : '/ops/posts', { method: _id ? 'PATCH' : 'POST', body: { title, excerpt, body, region, published } }), 'Đã lưu bài'))) return;
  form.value = null;
  await refresh();
};
</script>

<template>
  <div class="cot">
    <div class="hang giua"><h1>Cẩm nang</h1><button class="nut" type="button" @click="form = { title: '', excerpt: '', body: '', region: 'north', published: true }">Viết bài</button></div>
    <div class="bang cuon"><table>
      <thead><tr><th>Bài</th><th>Vùng</th><th>Tình trạng</th><th /></tr></thead>
      <tbody><tr v-for="post in data" :key="post._id"><td><NuxtLink v-if="post.publishedAt" :to="`/cam-nang/${post.slug}`">{{ post.title }}</NuxtLink><template v-else>{{ post.title }}</template></td><td>{{ REGIONS[post.region] }}</td><td>{{ post.publishedAt ? 'Đã đăng' : 'Bản nháp' }}</td><td><button type="button" class="lien-ket" @click="form = { ...post, published: Boolean(post.publishedAt) }">Sửa</button></td></tr></tbody>
    </table></div>
    <ModalBox v-model="opened" wide :title="form?._id ? 'Sửa bài' : 'Viết bài'">
      <form v-if="form" class="cot" @submit.prevent="save">
        <label class="o">Tiêu đề<input v-model.trim="form.title" minlength="5" maxlength="140" required></label>
        <label class="o">Tóm tắt<textarea v-model.trim="form.excerpt" rows="2" minlength="10" maxlength="300" required /></label>
        <label class="o">Nội dung, mỗi đoạn một dòng<textarea v-model="form.body" rows="10" minlength="50" required /></label>
        <label class="o">Vùng<select v-model="form.region"><option v-for="(label, key) in REGIONS" :key="key" :value="key">{{ label }}</option></select></label>
        <label class="hang"><input v-model="form.published" type="checkbox">Đăng công khai</label>
        <button class="nut">Lưu bài</button>
      </form>
    </ModalBox>
  </div>
</template>

<style scoped>.cot { display: grid; gap: 1.2rem; } .cuon { overflow-x: auto; }</style>
