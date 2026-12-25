<script setup lang="ts">
import { formatDay, formatVnd } from '@didau/rules';

definePageMeta({ layout: 'ops', middleware: 'ops' });
useHead({ title: 'Mã ưu đãi' });
interface Voucher { _id?: string; code: string; type: 'percent' | 'fixed'; value: number; minimum: number; cap: number | null; limit: number | null; used?: number; active: boolean; expiresOn: string | null }
const api = useApi();
const { run } = useNotes();
const { data, refresh } = await useLoad<Voucher[]>('ops-vouchers', '/ops/vouchers');
const blank = (): Voucher => ({ code: '', type: 'percent', value: 10, minimum: 0, cap: null, limit: null, active: true, expiresOn: null });
const form = ref<Voucher | null>(null);
const opened = computed({ get: () => Boolean(form.value), set: (value) => { if (!value) form.value = null; } });
const save = async () => {
  const { code, type, value, minimum, cap, limit, active, expiresOn } = form.value!;
  if (!(await run(() => api('/ops/vouchers', { method: 'POST', body: { code: code.toUpperCase(), type, value, minimum, cap: cap || null, limit: limit || null, active, expiresOn: expiresOn || null } }), 'Đã lưu mã'))) return;
  form.value = null;
  await refresh();
};
</script>

<template>
  <div class="cot">
    <div class="hang giua"><h1>Mã ưu đãi</h1><button class="nut" type="button" @click="form = blank()">Thêm mã</button></div>
    <div class="bang cuon"><table>
      <thead><tr><th>Mã</th><th>Giảm</th><th class="phai">Đơn từ</th><th>Đã dùng</th><th>Hết hạn</th><th>Tình trạng</th><th /></tr></thead>
      <tbody><tr v-for="row in data" :key="row.code"><td><b>{{ row.code }}</b></td><td>{{ row.type === 'percent' ? `${row.value}%` : formatVnd(row.value) }}<template v-if="row.cap">, tối đa {{ formatVnd(row.cap) }}</template></td><td class="phai so">{{ formatVnd(row.minimum) }}</td><td>{{ row.used }}<template v-if="row.limit"> / {{ row.limit }}</template></td><td>{{ row.expiresOn ? formatDay(row.expiresOn) : 'Không' }}</td><td>{{ row.active ? 'Đang chạy' : 'Đã tắt' }}</td><td><button type="button" class="lien-ket" @click="form = { ...row }">Sửa</button></td></tr></tbody>
    </table></div>
    <ModalBox v-model="opened" :title="form?._id ? `Sửa mã ${form.code}` : 'Thêm mã'">
      <form v-if="form" class="cot" @submit.prevent="save">
        <div class="luoi"><label class="o">Mã<input v-model.trim="form.code" :disabled="Boolean(form._id)" pattern="[A-Za-z0-9]{3,20}" required></label><label class="o">Kiểu<select v-model="form.type"><option value="percent">Phần trăm</option><option value="fixed">Số tiền</option></select></label><label class="o">Mức giảm<input v-model.number="form.value" type="number" min="1" :max="form.type === 'percent' ? 100 : undefined" required></label><label class="o">Đơn từ<input v-model.number="form.minimum" type="number" min="0" step="10000" required></label><label class="o">Giảm tối đa<input v-model.number="form.cap" type="number" min="1"></label><label class="o">Số lượt<input v-model.number="form.limit" type="number" min="1"></label><label class="o">Hết hạn<input v-model="form.expiresOn" type="date"></label></div>
        <label class="hang"><input v-model="form.active" type="checkbox">Đang chạy</label><button class="nut">Lưu mã</button>
      </form>
    </ModalBox>
  </div>
</template>

<style scoped>.cot { display: grid; gap: 1.2rem; } .cuon { overflow-x: auto; }</style>
