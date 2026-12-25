<script setup lang="ts">
import type { User } from '~/utils/types';

definePageMeta({ hero: 'sang' });
useHead({ title: 'Đăng nhập' });
const api = useApi();
const route = useRoute();
const { open } = useSession();
const form = reactive({ email: '', password: '' });
const problem = ref('');
const busy = ref(false);
/** Chỉ quay lại trang trong site, không theo địa chỉ lạ gắn trên liên kết. */
const back = () => {
  const target = String(route.query.ve ?? '');
  return /^\/(?!\/)[^\\]*$/.test(target) ? target : null;
};
const HOME: Record<string, string> = { guide: '/huong-dan-vien', operator: '/dieu-hanh', admin: '/dieu-hanh' };
async function submit() {
  busy.value = true;
  problem.value = '';
  try {
    const session = await api<{ token: string; user: User }>('/auth/login', { method: 'POST', body: form });
    open(session);
    await navigateTo(back() ?? HOME[session.user.role] ?? '/');
  } catch (cause) {
    problem.value = errorText(cause);
  }
  busy.value = false;
}
</script>

<template>
  <AuthPage title="Đăng nhập" :problem="problem">
    <form class="cot" @submit.prevent="submit">
      <label class="o">Email<input v-model.trim="form.email" type="email" autocomplete="username" required></label>
      <label class="o">Mật khẩu<input v-model="form.password" type="password" autocomplete="current-password" required></label>
      <button class="nut" :disabled="busy">{{ busy ? 'Đang vào…' : 'Đăng nhập' }}</button>
    </form>
    <p class="hang giua"><NuxtLink :to="{ path: '/dang-ky', query: route.query }">Tạo tài khoản</NuxtLink><NuxtLink to="/quen-mat-khau">Quên mật khẩu</NuxtLink></p>
  </AuthPage>
</template>

<style scoped>.cot { display: grid; gap: 1rem; }</style>
