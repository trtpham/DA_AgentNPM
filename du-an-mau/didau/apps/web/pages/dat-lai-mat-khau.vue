<script setup lang="ts">
definePageMeta({ hero: 'sang' });
useHead({ title: 'Đặt lại mật khẩu' });
const api = useApi();
const route = useRoute();
const { show } = useNotes();
const password = ref('');
const problem = ref('');
async function submit() {
  problem.value = '';
  try {
    show((await api<{ message: string }>('/auth/reset', { method: 'POST', body: { token: String(route.query.ma ?? ''), password: password.value } })).message);
    await navigateTo('/dang-nhap');
  } catch (cause) {
    problem.value = errorText(cause);
  }
}
</script>

<template>
  <AuthPage title="Đặt lại mật khẩu" :problem="problem">
    <form class="cot" @submit.prevent="submit"><label class="o">Mật khẩu mới, ít nhất 8 ký tự<input v-model="password" type="password" autocomplete="new-password" minlength="8" required></label><button class="nut">Đổi mật khẩu</button></form>
  </AuthPage>
</template>

<style scoped>.cot { display: grid; gap: 1rem; }</style>
