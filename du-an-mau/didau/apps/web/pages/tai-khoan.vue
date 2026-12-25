<script setup lang="ts">
import type { TourCard, User } from '~/utils/types';

definePageMeta({ middleware: 'auth', hero: 'sang' });
useHead({ title: 'Tài khoản' });
const api = useApi();
const { user, open } = useSession();
const { run } = useNotes();
const profile = reactive({ name: user.value!.name, phone: user.value!.phone });
const password = reactive({ current: '', next: '' });
type Wish = Pick<TourCard, 'slug' | 'title' | 'place' | 'days' | 'price' | 'km' | 'from'> & { _id: string };
const { data: wishes, refresh } = await useLoad<Wish[]>('wishlist', '/wishlist');
async function save() {
  const next = await run(() => api<User>('/auth/me', { method: 'PATCH', body: profile }), 'Đã lưu thông tin');
  if (next) user.value = next;
}
async function change() {
  const session = await run(() => api<{ token: string; user: User }>('/auth/password', { method: 'POST', body: password }), 'Đã đổi mật khẩu, các thiết bị khác bị đăng xuất');
  if (!session) return;
  open(session);
  Object.assign(password, { current: '', next: '' });
}
async function remove(id: string) {
  await run(() => api(`/wishlist/${id}`, { method: 'DELETE' }));
  await refresh();
}
</script>

<template>
  <ScenePage slug="da-lat" title="Tài khoản">
    <div class="hai">
      <form class="bang cot" @submit.prevent="save">
        <h2>Thông tin</h2>
        <label class="o">Email<input :value="user?.email" disabled></label>
        <label class="o">Họ tên<input v-model.trim="profile.name" autocomplete="name" required></label>
        <label class="o">Điện thoại<input v-model.trim="profile.phone" autocomplete="tel" required></label>
        <button class="nut">Lưu thông tin</button>
      </form>
      <form class="bang cot" @submit.prevent="change">
        <h2>Đổi mật khẩu</h2>
        <label class="o">Mật khẩu hiện tại<input v-model="password.current" type="password" autocomplete="current-password" required></label>
        <label class="o">Mật khẩu mới, ít nhất 8 ký tự<input v-model="password.next" type="password" autocomplete="new-password" minlength="8" required></label>
        <button class="nut">Đổi mật khẩu</button>
      </form>
    </div>
    <h2>Muốn đi</h2>
    <p v-if="!wishes?.length" class="mo">Chưa lưu tour nào. Ở trang tour, bấm “Lưu để xem sau” để thêm vào đây.</p>
    <div class="ap-phich"><div v-for="tour in wishes" :key="tour._id"><TourCard :tour="tour" /><button class="lien-ket" type="button" @click="remove(tour._id)">Bỏ lưu</button></div></div>
  </ScenePage>
</template>

<style scoped>
.hai { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6rem; align-items: start; margin-block: 1.6rem 3rem; }
.cot { display: grid; gap: 1rem; }
.ap-phich { margin-top: 1.4rem; }
@media (max-width: 800px) { .hai { grid-template-columns: 1fr; } }
</style>
