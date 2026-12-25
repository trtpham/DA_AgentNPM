<script setup lang="ts">
import { type BookingStatus, type Role, formatDay, formatVnd } from '@didau/rules';
import type { Paged } from '~/utils/types';

definePageMeta({ layout: 'ops', middleware: 'ops' });
useHead({ title: 'Người dùng' });
interface Row { _id: string; name: string; email: string; phone: string; role: Role; disabled: boolean }
const ROLES: Record<Role, string> = { customer: 'Khách', guide: 'Hướng dẫn viên', operator: 'Điều hành', admin: 'Quản trị' };
const api = useApi();
const { user } = useSession();
const { run } = useNotes();
const q = ref('');
const search = refDebounced(q, 250);
const role = ref('');
const page = ref(1);
watch([search, role], () => { page.value = 1; });
const { data, error, refresh } = await useLoad<Paged<Row>>('ops-users', '/ops/users', () => ({ q: search.value || undefined, status: role.value || undefined, page: page.value, size: 20 }));
const patch = async (row: Row, body: Partial<Row>) => {
  await run(() => api(`/ops/users/${row._id}`, { method: 'PATCH', body }), 'Đã lưu');
  await refresh();
};
interface Profile extends Row { bio: string; createdAt: string; spent: number; owed: number; reviews: number; bookings: { code: string; status: BookingStatus; startDate: string; seats: number; paid: number; quote: { total: number }; tour: { title: string } }[] }
const profile = ref<Profile | null>(null);
const viewing = computed({ get: () => Boolean(profile.value), set: (value) => { if (!value) profile.value = null; } });
const look = async (row: Row) => { profile.value = (await run(() => api<Profile>(`/ops/users/${row._id}`))) ?? null; };
const adding = ref(false);
const form = reactive({ name: '', email: '', phone: '', role: 'guide' as Role, password: '' });
const add = async () => {
  if (!(await run(() => api('/ops/users', { method: 'POST', body: form }), 'Đã tạo tài khoản'))) return;
  adding.value = false;
  Object.assign(form, { name: '', email: '', phone: '', password: '' });
  await refresh();
};
</script>

<template>
  <div class="cot">
    <div class="hang giua"><h1>Người dùng</h1><button class="nut" type="button" @click="adding = true">Thêm nhân viên</button></div>
    <div class="loc"><label class="o">Tìm<input v-model="q" type="search" placeholder="Tên, email hoặc điện thoại"></label><label class="o">Vai trò<select v-model="role"><option value="">Tất cả</option><option v-for="(label, key) in ROLES" :key="key" :value="key">{{ label }}</option></select></label></div>
    <p v-if="error" class="tin loi">{{ errorText(error) }}</p>
    <div class="bang cuon"><table>
      <thead><tr><th>Họ tên</th><th>Email</th><th>Điện thoại</th><th>Vai trò</th><th>Tài khoản</th></tr></thead>
      <tbody><tr v-for="row in data?.items" :key="row._id"><td><button type="button" class="lien-ket" @click="look(row)">{{ row.name }}</button></td><td>{{ row.email }}</td><td class="so">{{ row.phone }}</td><td><select :value="row.role" :disabled="row._id === user?.id" :aria-label="`Vai trò của ${row.name}`" @change="patch(row, { role: ($event.target as HTMLSelectElement).value as Role })"><option v-for="(label, key) in ROLES" :key="key" :value="key">{{ label }}</option></select></td><td><button type="button" class="lien-ket" :disabled="row._id === user?.id" @click="patch(row, { disabled: !row.disabled })">{{ row.disabled ? 'Mở khóa' : 'Khóa' }}</button></td></tr></tbody>
    </table></div>
    <PageNav v-if="data" v-model="page" :pages="data.pages" :total="data.total" />
    <ModalBox v-model="viewing" wide :title="profile?.name ?? ''"><template v-if="profile"><p>{{ profile.email }}, {{ profile.phone }}. Tham gia từ {{ new Date(profile.createdAt).toLocaleDateString('vi-VN') }}. {{ profile.bio }}</p><dl class="so-lieu"><div><dt>Đã chi</dt><dd class="hep so">{{ formatVnd(profile.spent) }}</dd></div><div><dt>Còn nợ</dt><dd class="hep so">{{ formatVnd(profile.owed) }}</dd></div><div><dt>Lượt đặt</dt><dd class="hep so">{{ profile.bookings.length }}</dd></div><div><dt>Đánh giá</dt><dd class="hep so">{{ profile.reviews }}</dd></div></dl><div v-if="profile.bookings.length" class="cuon"><table><thead><tr><th>Mã</th><th>Tour</th><th>Ngày đi</th><th class="phai">Đã trả</th><th>Tình trạng</th></tr></thead><tbody><tr v-for="row in profile.bookings" :key="row.code"><td><NuxtLink :to="`/dieu-hanh/dat-cho?q=${row.code}`">{{ row.code }}</NuxtLink></td><td>{{ row.tour?.title }}</td><td class="so">{{ formatDay(row.startDate) }}</td><td class="phai so">{{ formatVnd(row.paid) }}</td><td><StatusTag :status="row.status" /></td></tr></tbody></table></div><p v-else class="mo">Chưa có lượt đặt nào.</p></template></ModalBox>
    <ModalBox v-model="adding" title="Thêm nhân viên"><form class="cot" @submit.prevent="add"><label class="o">Họ tên<input v-model.trim="form.name" required></label><label class="o">Email<input v-model.trim="form.email" type="email" required></label><label class="o">Điện thoại<input v-model.trim="form.phone" required></label><label class="o">Vai trò<select v-model="form.role"><option value="guide">Hướng dẫn viên</option><option value="operator">Điều hành</option><option value="admin">Quản trị</option></select></label><label class="o">Mật khẩu tạm<input v-model="form.password" type="password" minlength="8" autocomplete="new-password" required></label><button class="nut">Tạo tài khoản</button></form></ModalBox>
  </div>
</template>

<style scoped>.cot { display: grid; gap: 1.2rem; } .loc { display: grid; grid-template-columns: minmax(0, 360px) 220px; gap: 1rem; } .cuon { overflow-x: auto; } .so-lieu { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin: 0; } .so-lieu dt { color: var(--nhua-nhat); } .so-lieu dd { margin: 0; font-size: 1.4rem; }</style>
