<script setup lang="ts">
definePageMeta({ layout: 'ops', middleware: 'ops' });
useHead({ title: 'Tin nhắn' });
interface Row { id: string; title: string; code: string; last: string; waiting: boolean; updatedAt: string; user: { name: string; phone: string; email: string } }
const waiting = ref(false);
const { data, refresh } = await useLoad<Row[]>('ops-talks', '/ops/talks', () => ({ waiting: waiting.value ? '1' : undefined }));
useIntervalFn(refresh, 15_000);
const active = ref(data.value?.[0]?.id ?? '');
const current = computed(() => data.value?.find((row) => row.id === active.value));
const count = computed(() => data.value?.filter((row) => row.waiting).length ?? 0);
</script>

<template>
  <div class="cot">
    <div class="hang giua"><h1>Tin nhắn</h1><label class="hang"><input v-model="waiting" type="checkbox">Chỉ tin chờ trả lời ({{ count }})</label></div>
    <p v-if="!data?.length" class="mo">Không có tin nhắn nào.</p>
    <div v-else class="bang hop">
      <nav aria-label="Các cuộc trò chuyện"><button v-for="row in data" :key="row.id" type="button" :class="{ nay: row.id === active }" @click="active = row.id"><b class="hep">{{ row.user.name }}<i v-if="row.waiting" aria-label="Chờ trả lời" /></b><span>{{ row.title }}</span><small>{{ row.last }}</small></button></nav>
      <section v-if="current">
        <header><b class="hep">{{ current.user.name }}</b><span class="mo">{{ current.user.phone }}, {{ current.user.email }}</span><NuxtLink v-if="current.code" :to="`/dieu-hanh/dat-cho?q=${current.code}`">Lượt đặt {{ current.code }}</NuxtLink></header>
        <TalkBox :base="`/ops/talks/${current.id}`" side="staff" @sent="refresh()" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.cot { display: grid; gap: 1.2rem; }
.hop { display: grid; grid-template-columns: 320px minmax(0, 1fr); padding: 0; overflow: hidden; }
nav { max-height: calc(62vh + 70px); padding: 0.6rem; border-right: 1px solid var(--vien); overflow-y: auto; }
nav button { display: grid; gap: 0.1rem; width: 100%; padding: 0.7rem 0.8rem; border: 0; border-radius: 8px; background: none; color: inherit; text-align: left; cursor: pointer; }
nav button:hover { background: #f1f5f6; }
nav .nay { background: #e3f3f6; }
nav b { display: flex; align-items: center; justify-content: space-between; font-size: 1.12rem; }
nav i { width: 11px; height: 11px; border-radius: 50%; background: var(--moc); }
nav small { overflow: hidden; color: var(--nhua-nhat); text-overflow: ellipsis; white-space: nowrap; }
header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.3rem 1rem; padding: 1rem 1.4rem; border-bottom: 1px solid var(--vien); }
header b { font-size: 1.3rem; }
header a { margin-left: auto; }
@media (max-width: 860px) { .hop { grid-template-columns: minmax(0, 1fr); } nav { max-height: 220px; border: 0; border-bottom: 1px solid var(--vien); } }
</style>
