<script setup lang="ts">
definePageMeta({ hero: 'sang' });
useHead({ title: 'Nhắn tin' });
interface Row { id: string; title: string; code: string; last: string; unread: number; updatedAt: string }
const route = useRoute();
const api = useApi();
const { user } = useSession();
const { run } = useNotes();
const { data: rows, refresh } = await useAsyncData('talks', () => (user.value ? api<Row[]>('/talks') : Promise.resolve([] as Row[])));
const list = computed(() => rows.value ?? []);
const code = computed(() => String(route.query.chuyen ?? ''));
const active = ref(String(route.query.mo ?? '') || list.value.find((row) => row.code === code.value)?.id || (code.value ? '' : (list.value[0]?.id ?? '')));
const text = ref('');
const start = async () => {
  const opened = await run(() => api<{ id: string }>('/talks', { method: 'POST', body: { text: text.value, booking: code.value || undefined } }));
  if (!opened) return;
  text.value = '';
  await refresh();
  active.value = opened.id;
};
const open = (id: string) => {
  active.value = id;
  const row = list.value.find((item) => item.id === id);
  if (row) row.unread = 0;
};
</script>

<template>
  <ScenePage slug="hoi-an-dem" title="Nhắn cho Đi Đâu" lead="Hỏi gì cũng được, có người trả lời từ 8 đến 21 giờ mỗi ngày.">
    <div v-if="!user" class="bang moi"><h2>Đăng nhập để nhắn tin</h2><p>Tin nhắn được lưu lại theo từng chuyến đi của bạn. Cần gấp thì gọi 1900 0000 hoặc viết cho chao@didau.example.</p><NuxtLink class="nut" to="/dang-nhap?ve=/nhan-tin">Đăng nhập</NuxtLink></div>
    <div v-else class="hop-thu bang">
      <nav aria-label="Các cuộc trò chuyện">
        <button type="button" :class="{ nay: !active }" @click="active = ''"><b class="hep">Hỏi câu mới</b></button>
        <button v-for="row in list" :key="row.id" type="button" :class="{ nay: row.id === active }" @click="open(row.id)"><b class="hep">{{ row.title }}<i v-if="row.unread">{{ row.unread }}</i></b><small>{{ row.code && `${row.code}. ` }}{{ row.last }}</small></button>
      </nav>
      <TalkBox v-if="active" :base="`/talks/${active}`" side="guest" @sent="refresh()" />
      <form v-else class="cau-moi" @submit.prevent="start"><h2>{{ code ? `Hỏi về lượt đặt ${code}` : 'Bạn muốn hỏi gì?' }}</h2><p v-if="!code">Hỏi về một chuyến đã đặt thì mở chuyến đó rồi bấm Nhắn Đi Đâu, người trả lời sẽ thấy ngay thông tin.</p><textarea v-model.trim="text" rows="6" maxlength="1500" placeholder="Nhà tôi có bé 4 tuổi, tour nào đi nhẹ nhàng?" required aria-label="Câu hỏi" /><button class="nut">Gửi câu hỏi</button></form>
    </div>
  </ScenePage>
</template>

<style scoped>
.moi { display: grid; gap: 1rem; justify-items: start; padding: 2rem; }
.hop-thu { display: grid; grid-template-columns: 300px minmax(0, 1fr); min-height: 460px; padding: 0; overflow: hidden; border-radius: 16px; box-shadow: 0 30px 50px -34px var(--goc); }
nav { display: grid; align-content: start; padding: 0.7rem; border-right: 1px solid var(--vien); overflow-y: auto; }
nav button { display: grid; gap: 0.15rem; padding: 0.8rem 0.9rem; border: 0; border-radius: 10px; background: none; color: inherit; text-align: left; cursor: pointer; }
nav button:hover { background: #f1f5f6; }
nav .nay { background: var(--nen); }
nav b { display: flex; justify-content: space-between; gap: 0.5rem; font-size: 1.12rem; line-height: 1.25; }
nav i { flex: none; display: grid; place-items: center; min-width: 22px; height: 22px; border-radius: 11px; background: var(--moc); color: #fff; font: 700 0.85rem/1 Lato, sans-serif; }
nav small { overflow: hidden; color: var(--nhua-nhat); font-size: 0.97rem; text-overflow: ellipsis; white-space: nowrap; }
.cau-moi { display: grid; gap: 1rem; align-content: start; justify-items: start; padding: 1.8rem; }
@media (max-width: 760px) { .hop-thu { grid-template-columns: minmax(0, 1fr); } nav { display: flex; gap: 0.4rem; border: 0; border-bottom: 1px solid var(--vien); overflow-x: auto; } nav button { flex: none; max-width: 210px; } }
</style>
