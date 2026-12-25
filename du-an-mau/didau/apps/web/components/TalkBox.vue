<script setup lang="ts">
/** Khung trò chuyện dùng cho cả khách và nhân viên; tự hỏi lại máy chủ vài giây một lần. */
const props = defineProps<{ base: string; side: 'guest' | 'staff' }>();
const emit = defineEmits<{ sent: [] }>();
interface Line { side: 'guest' | 'staff'; name: string; text: string; at: string }
const api = useApi();
const { run } = useNotes();
const lines = ref<Line[]>([]);
const text = ref('');
const busy = ref(false);
const list = useTemplateRef<HTMLElement>('list');
const load = async () => {
  const { messages } = await api<{ messages: Line[] }>(props.base).catch(() => ({ messages: lines.value }));
  if (messages.length === lines.value.length) return;
  lines.value = messages;
  await nextTick();
  list.value?.scrollTo({ top: list.value.scrollHeight });
};
watch(() => props.base, () => { lines.value = []; load(); });
onMounted(load);
useIntervalFn(load, 6_000);
const send = async () => {
  if (!text.value.trim() || busy.value) return;
  busy.value = true;
  if (await run(() => api(props.base, { method: 'POST', body: { text: text.value } }))) {
    text.value = '';
    emit('sent');
    await load();
  }
  busy.value = false;
};
const clock = (at: string) => new Date(at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' });
</script>

<template>
  <div class="khung-chat">
    <div ref="list" class="dong-chat" role="log" aria-live="polite">
      <article v-for="(line, index) in lines" :key="index" :class="{ toi: line.side === side }"><p>{{ line.text }}</p><small>{{ line.side === side ? 'Bạn' : line.name }}, {{ clock(line.at) }}</small></article>
    </div>
    <form @submit.prevent="send"><label class="an-chu" for="tin">Tin nhắn</label><textarea id="tin" v-model="text" rows="2" maxlength="1500" placeholder="Viết tin nhắn, Enter để gửi" @keydown.enter.exact.prevent="send" /><button class="nut" :disabled="busy || !text.trim()">Gửi</button></form>
  </div>
</template>

<style scoped>
.khung-chat { display: grid; grid-template-rows: minmax(0, 1fr) auto; height: min(62vh, 560px); }
.dong-chat { display: flex; flex-direction: column; gap: 0.9rem; padding: 1.4rem; overflow-y: auto; }
article { max-width: 78%; align-self: flex-start; }
article p { padding: 0.75rem 1.05rem; border-radius: 4px 16px 16px 16px; background: #edf2f4; line-height: 1.5; white-space: pre-line; overflow-wrap: anywhere; }
article small { display: block; margin-top: 0.25rem; color: var(--nhua-nhat); font-size: 0.9rem; }
.toi { align-self: flex-end; text-align: right; }
.toi p { border-radius: 16px 4px 16px 16px; background: var(--bien-dam); color: #fff; text-align: left; }
form { display: grid; grid-template-columns: 1fr auto; gap: 0.8rem; align-items: end; padding: 1rem 1.4rem 1.3rem; border-top: 1px solid var(--vien); }
textarea { resize: none; }
</style>
