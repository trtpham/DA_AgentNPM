<script setup lang="ts">
definePageMeta({ hero: 'sang' });
useHead({ title: 'Quên mật khẩu' });
const api = useApi();
const email = ref('');
const done = ref('');
const problem = ref('');
async function submit() {
  problem.value = '';
  await api<{ message: string }>('/auth/forgot', { method: 'POST', body: { email: email.value } }).then((result) => { done.value = result.message; }, (cause) => { problem.value = errorText(cause); });
}
</script>

<template>
  <AuthPage title="Quên mật khẩu" :problem="problem">
    <p v-if="done" class="tin tot" role="status">{{ done }}</p>
    <form v-else class="cot" @submit.prevent="submit"><label class="o">Email đã đăng ký<input v-model.trim="email" type="email" autocomplete="username" required></label><button class="nut">Gửi liên kết</button></form>
    <p><NuxtLink to="/dang-nhap">Quay lại đăng nhập</NuxtLink></p>
  </AuthPage>
</template>

<style scoped>.cot { display: grid; gap: 1rem; }</style>
