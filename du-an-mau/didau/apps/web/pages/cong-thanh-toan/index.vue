<script setup lang="ts">
import { formatVnd } from '@didau/rules';

/** Mô phỏng trang của cổng thanh toán. Chữ ký do API tạo nên sửa số tiền trên địa chỉ không có tác dụng. */
definePageMeta({ layout: false });
useHead({ title: 'Cổng thanh toán mô phỏng' });
const { query } = useRoute();
const api = useApi();
const code = String(query.ma ?? '');
const kind = String(query.loai ?? '');
const amount = Number(query.tien ?? 0);
const state = ref<'wait' | 'busy' | 'done'>('wait');
const problem = ref('');
async function pay() {
  state.value = 'busy';
  problem.value = '';
  try {
    await api(`/bookings/${code}/pay`, { method: 'POST', body: { kind, token: String(query.ky ?? '') } });
    state.value = 'done';
    setTimeout(() => navigateTo(`/chuyen-di/${code}?moi=1`), 1_100);
  } catch (cause) {
    problem.value = errorText(cause);
    state.value = 'wait';
  }
}
</script>

<template>
  <main>
    <section :class="state">
      <p class="hep ten"><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="9" width="34" height="23" rx="5" fill="#fff" /><path d="M3 15H37V20H3Z" fill="#f2c14e" /><path d="M8 26H17" stroke="#3d4f9f" stroke-width="3" stroke-linecap="round" /></svg>Cổng thanh toán mô phỏng</p>
      <p class="mo">Trang thử nghiệm, không có tiền thật nào được chuyển.</p>
      <dl>
        <div><dt>Đơn vị nhận</dt><dd>Đi Đâu</dd></div>
        <div><dt>Mã đặt chỗ</dt><dd>{{ code }}</dd></div>
        <div><dt>Nội dung</dt><dd>{{ kind === 'deposit' ? 'Đặt cọc 30%' : 'Tiền tour' }}</dd></div>
      </dl>
      <p class="tien hep so">{{ formatVnd(amount) }}</p>
      <p v-if="problem" class="tin loi" role="alert">{{ problem }}</p>
      <svg v-if="state === 'done'" class="xong" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" /><path d="M29 52L44 66L72 36" /></svg>
      <p v-if="state === 'done'" class="tin tot" role="status">Đã thanh toán. Đang quay lại Đi Đâu…</p>
      <template v-else>
        <button class="nut" type="button" :disabled="state === 'busy'" @click="pay">{{ state === 'busy' ? 'Đang xử lý…' : 'Xác nhận thanh toán' }}</button>
        <NuxtLink class="nut phu" :to="`/chuyen-di/${code}`">Để sau</NuxtLink>
      </template>
    </section>
  </main>
</template>

<style scoped>
main { display: grid; place-items: center; min-height: 100vh; padding: 1.5rem 1rem; background: radial-gradient(circle at 18% 12%, #7f8fe0 0, transparent 42%), radial-gradient(circle at 86% 84%, #49b3c9 0, transparent 40%), #2c3a86; }
section { position: relative; display: grid; gap: 1rem; width: min(440px, 100%); padding: 0 1.8rem 2.4rem; background: #fff; box-shadow: 0 40px 70px -24px rgb(10 16 60 / 0.75); animation: in-ra 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); mask: linear-gradient(#000 0 0) 0 0 / 100% calc(100% - 11px) no-repeat, conic-gradient(from 135deg at 50% 0, #000 90deg, transparent 0) 0 100% / 22px 11px repeat-x; }
@keyframes in-ra { from { transform: translateY(-40px); clip-path: inset(0 0 100% 0); } to { clip-path: inset(0); } }
.ten { display: flex; align-items: center; gap: 0.8rem; margin: 0 -1.8rem; padding: 1.1rem 1.8rem; background: #3d4f9f; color: #fff; font-size: 1.4rem; }
.ten svg { width: 40px; height: 40px; }
dl { display: grid; gap: 0.6rem; margin: 0; }
dl div { display: flex; justify-content: space-between; }
dd { margin: 0; font-weight: 700; }
.tien { padding-block: 0.9rem; border-block: 2px dashed #cfd6ea; font-size: 2.8rem; text-align: center; }
.nut:not(.phu) { border-color: #3d4f9f; background: #3d4f9f; }
.busy .tien { animation: nhip 0.7s infinite alternate; }
@keyframes nhip { to { opacity: 0.35; } }
.xong { width: 96px; margin-inline: auto; fill: none; stroke: #2f8a5d; stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; }
.xong circle { stroke-dasharray: 264; animation: ke 0.5s ease-out; }
.xong path { stroke-dasharray: 66; animation: ke-2 0.35s 0.4s ease-out backwards; }
@keyframes ke { from { stroke-dashoffset: 264; } }
@keyframes ke-2 { from { stroke-dashoffset: 66; } }
</style>
