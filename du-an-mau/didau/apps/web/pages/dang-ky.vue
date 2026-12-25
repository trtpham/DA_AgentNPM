<script setup lang="ts">
import type { User } from '~/utils/types';

definePageMeta({ hero: 'sang' });
useHead({ title: 'Tạo tài khoản' });
const api = useApi();
const route = useRoute();
const { open } = useSession();
const form = reactive({ name: '', phone: '', email: '', password: '' });
const problem = ref('');
async function submit() {
  problem.value = '';
  try {
    open(await api<{ token: string; user: User }>('/auth/register', { method: 'POST', body: form }));
    const target = String(route.query.ve ?? '');
    await navigateTo(/^\/(?!\/)[^\\]*$/.test(target) ? target : '/');
  } catch (cause) {
    problem.value = errorText(cause);
  }
}
</script>

<template>
  <AuthPage title="Tạo tài khoản" :problem="problem">
    <form class="cot" @submit.prevent="submit">
      <label class="o">Họ tên<input v-model.trim="form.name" autocomplete="name" minlength="2" required></label>
      <label class="o">Điện thoại<input v-model.trim="form.phone" autocomplete="tel" inputmode="tel" pattern="0[35789][0-9]{8}" title="10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09" required></label>
      <label class="o">Email<input v-model.trim="form.email" type="email" autocomplete="username" required></label>
      <label class="o">Mật khẩu, ít nhất 8 ký tự<input v-model="form.password" type="password" autocomplete="new-password" minlength="8" required></label>
      <button class="nut">Tạo tài khoản</button>
    </form>
    <p><NuxtLink :to="{ path: '/dang-nhap', query: route.query }">Đã có tài khoản</NuxtLink></p>
  </AuthPage>
</template>

<style scoped>.cot { display: grid; gap: 1rem; }</style>
