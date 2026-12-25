<script setup lang="ts">
import { can } from '@didau/rules';

const { user, close } = useSession();
const menu = computed(() => [
  ['/dieu-hanh', 'Tổng quan', 'report:read'],
  ['/dieu-hanh/lich', 'Lịch khởi hành', 'report:read'],
  ['/dieu-hanh/dat-cho', 'Lượt đặt', 'booking:manage'],
  ['/dieu-hanh/tin-nhan', 'Tin nhắn', 'booking:manage'],
  ['/dieu-hanh/tour', 'Tour', 'tour:write'],
  ['/dieu-hanh/bao-gia', 'Báo giá đoàn', 'request:quote'],
  ['/dieu-hanh/danh-gia', 'Đánh giá', 'review:moderate'],
  ['/dieu-hanh/cam-nang', 'Cẩm nang', 'post:write'],
  ['/dieu-hanh/uu-dai', 'Mã ưu đãi', 'voucher:write'],
  ['/dieu-hanh/bao-cao', 'Báo cáo', 'report:read'],
  ['/dieu-hanh/nguoi-dung', 'Người dùng', 'user:manage'],
  ['/dieu-hanh/nhat-ky', 'Nhật ký', 'user:manage'],
].filter(([, , permission]) => user.value && can(user.value.role, permission!)));
</script>

<template>
  <div class="ban">
    <aside>
      <NuxtLink to="/" class="ten hep"><img src="/icon.svg" alt="" width="34" height="34">Đi Đâu</NuxtLink>
      <nav aria-label="Điều hành"><NuxtLink v-for="[to, label] in menu" :key="to" :to="to!" exact-active-class="on" active-class="">{{ label }}</NuxtLink></nav>
      <p class="toi">{{ user?.name }}<button type="button" class="lien-ket" @click="close">Thoát</button></p>
    </aside>
    <main><slot /></main>
  </div>
</template>

<style scoped>
.ban { display: grid; grid-template-columns: 208px minmax(0, 1fr); min-height: 100vh; }
aside { position: sticky; top: 0; display: flex; flex-direction: column; gap: 1.6rem; height: 100vh; padding: 1.2rem 0 1.2rem 1.1rem; background: var(--nhua); color: #fff; }
.ten { display: flex; align-items: center; gap: 0.6rem; font-size: 1.7rem; text-decoration: none; }
nav { display: grid; }
nav a { padding: 0.6rem 0.8rem; border-radius: 6px 0 0 6px; font: 700 1.1rem/1.2 var(--hep); text-decoration: none; }
nav a:hover { background: #38424b; }
nav a.on { background: var(--nen); color: var(--nhua); }
.toi { display: grid; justify-items: start; margin-top: auto; }
.toi .lien-ket { color: var(--vach); }
main { padding: 1.8rem clamp(1rem, 2.5vw, 2.4rem) 4rem; }
@media (max-width: 800px) {
  .ban { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr; }
  aside { position: static; height: auto; gap: 0.8rem; padding: 0.9rem 1rem; }
  nav { display: flex; overflow-x: auto; }
  nav a { border-radius: 6px; white-space: nowrap; }
  .toi { display: flex; gap: 1rem; margin: 0; }
}
</style>
