<script setup lang="ts">
import { can } from '@didau/rules';

const { user, close } = useSession();
const api = useApi();
const route = useRoute();
const open = ref(false);
const finding = ref(false);
const account = useTemplateRef<HTMLDetailsElement>('account');
onClickOutside(account, () => account.value?.removeAttribute('open'));
const unread = ref(0);
watch(() => route.fullPath, () => { open.value = false; account.value?.removeAttribute('open'); });
const count = async () => {
  unread.value = user.value ? (await api<{ unread: number }>('/notices').catch(() => ({ unread: 0 }))).unread : 0;
};
onMounted(count);
useIntervalFn(count, 20_000);
watch(() => [user.value, route.path], count);
const { y } = useWindowScroll();
const tone = useHeroTone();
const hero = computed(() => (route.meta.hero ? tone.value ?? (route.meta.hero as 'sang' | 'toi') : null));
const floating = computed(() => Boolean(hero.value) && y.value < 24 && !open.value);
const menu = [['/tour', 'Tất cả tour'], ['/mua-nao', 'Mùa đẹp'], ['/hop-gu', 'Hợp gu nào?'], ['/doan-rieng', 'Đoàn riêng'], ['/uu-dai', 'Ưu đãi'], ['/cam-nang', 'Cẩm nang'], ['/chinh-sach', 'Đặt và hủy']];
</script>

<template>
  <div class="khung">
    <header :class="{ noi: floating, [`chu-${hero}`]: floating }">
      <div class="rong hang giua">
        <NuxtLink to="/" class="ten hep"><img src="/icon.svg" alt="" width="38" height="38">Đi Đâu</NuxtLink>
        <button type="button" class="mo-menu hep" :aria-expanded="open" @click="open = !open">Mục lục</button>
        <nav :class="{ open }" aria-label="Chính">
          <NuxtLink v-for="[to, label] in menu" :key="to" :to="to!">{{ label }}</NuxtLink>
          <button type="button" class="kinh" aria-label="Tìm nhanh" title="Tìm nhanh (Ctrl K)" @click="finding = true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 18a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15zM16 16l5 5" /></svg><span>Tìm</span></button>
          <template v-if="user">
            <NuxtLink to="/thong-bao" class="chuong" aria-label="Thông báo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21.500h4" /></svg><span>Thông báo</span><b v-if="unread" class="so-moi">{{ unread }}</b></NuxtLink>
            <details ref="account" class="toi-la"><summary>{{ user.name }}</summary>
              <div>
                <NuxtLink v-if="can(user.role, 'report:read')" to="/dieu-hanh">Điều hành</NuxtLink>
                <NuxtLink v-if="user.role === 'guide'" to="/huong-dan-vien">Chuyến tôi dẫn</NuxtLink>
                <template v-if="user.role === 'customer'"><NuxtLink to="/chuyen-di">Chuyến đi của tôi</NuxtLink><NuxtLink to="/nhan-tin">Nhắn tin</NuxtLink></template>
                <NuxtLink to="/tai-khoan">Tài khoản</NuxtLink>
                <button type="button" @click="close">Thoát</button>
              </div>
            </details>
          </template>
          <NuxtLink v-else to="/dang-nhap" class="vao">Đăng nhập</NuxtLink>
        </nav>
      </div>
      <div class="vach" />
    </header>
    <main :class="{ 'co-bia': hero }"><slot /></main>
    <footer>
      <div class="duong-chan" aria-hidden="true"><svg viewBox="-40 -42 80 44" width="84" height="46"><rect x="-34" y="-36" width="68" height="28" rx="7" fill="#d9352b" /><path d="M-30 -22H34V-14A6 6 0 0 1 28 -8H-28A6 6 0 0 1 -34 -14V-22Z" fill="#fff" /><rect x="-26" y="-32" width="16" height="9" rx="2" fill="#dff1f4" /><rect x="-6" y="-32" width="16" height="9" rx="2" fill="#dff1f4" /><path d="M14 -32H26A6 6 0 0 1 32 -23H14Z" fill="#dff1f4" /><circle cx="-18" cy="-6" r="7" fill="#11161a" /><circle cx="19" cy="-6" r="7" fill="#11161a" /></svg></div>
      <div class="rong chan">
        <div><p class="ten hep"><img src="/icon.svg" alt="" width="38" height="38">Đi Đâu</p><p>Tour trong nước, khởi hành hằng tuần từ Hà Nội, Đà Nẵng và TP. Hồ Chí Minh.</p></div>
        <nav aria-label="Đặt tour"><p class="hep">Đặt tour</p><NuxtLink to="/tour">Tất cả tour</NuxtLink><NuxtLink to="/doan-rieng">Báo giá đoàn riêng</NuxtLink><NuxtLink to="/so-sanh">So sánh tour</NuxtLink><NuxtLink to="/uu-dai">Mã ưu đãi</NuxtLink></nav>
        <nav aria-label="Khám phá"><p class="hep">Khám phá</p><NuxtLink to="/mua-nao">Mùa nào đi đâu</NuxtLink><NuxtLink to="/an-gi">Ăn gì ở đâu</NuxtLink><NuxtLink to="/hop-gu">Quẹt ảnh tìm tour</NuxtLink><NuxtLink to="/buu-thiep">Làm bưu thiếp</NuxtLink><NuxtLink to="/nguoi-dan">Người dẫn đoàn</NuxtLink><NuxtLink to="/cam-nang">Cẩm nang</NuxtLink></nav>
        <nav aria-label="Cần biết"><p class="hep">Cần biết</p><NuxtLink to="/chinh-sach">Đặt cọc và phí hủy</NuxtLink><NuxtLink to="/hoi-dap">Hỏi đáp</NuxtLink><NuxtLink to="/gioi-thieu">Về Đi Đâu</NuxtLink><NuxtLink to="/nhan-tin">Nhắn tin</NuxtLink><NuxtLink to="/nguon-anh">Nguồn ảnh</NuxtLink></nav>
        <address><p class="hep">Liên hệ</p><p>1900 0000, từ 8 đến 21 giờ</p><p>chao@didau.example</p><p>45 Đường Mẫu, TP. Hồ Chí Minh</p><p><NuxtLink to="/nhan-tin">Nhắn tin cho Đi Đâu</NuxtLink></p></address>
      </div>
      <SkyLine />
      <p class="rong nho">Dự án mẫu. Trang này không bán tour thật và không thu tiền thật.</p>
    </footer>
    <CompareBar />
    <QuickFind v-model="finding" />
  </div>
</template>

<style scoped>
.khung { display: flex; flex-direction: column; min-height: 100vh; }
main { flex: 1; padding-top: 67px; }
main.co-bia { padding-top: 0; }
main :deep(h1) { font: 400 clamp(1.9rem, 4.2vw, 3.2rem)/1.14 var(--ap); }
header { position: fixed; z-index: 50; inset: 0 0 auto; background: var(--nhua); color: #fff; transition: background 0.3s, color 0.3s; }
header .vach { transition: opacity 0.3s; }
.noi { background: none; text-shadow: 0 1px 12px rgb(11 20 30 / 0.55); }
.noi::before { content: ''; position: absolute; z-index: -1; inset: 0 0 -46px; background: linear-gradient(rgb(11 20 30 / 0.5), rgb(11 20 30 / 0)); pointer-events: none; }
.noi .vach { opacity: 0; }
.noi.chu-toi { color: var(--nhua); text-shadow: none; }
.noi.chu-toi::before { content: none; }
.noi.chu-toi .mo-menu { border-color: var(--nhua); }
header .rong { padding-block: 0.7rem; }
.ten { display: flex; align-items: center; gap: 0.6rem; font-size: 1.9rem; text-decoration: none; }
nav { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 1.35rem; }
header nav a, header nav button { padding: 0.3rem 0; border: 0; border-bottom: 3px solid transparent; transition: border-color 0.2s; background: none; color: inherit; font: 700 1.08rem/1.2 var(--hep); text-decoration: none; cursor: pointer; }
header nav a:hover, header nav button:hover, header nav a.router-link-active { border-color: var(--vach); }
.kinh, .chuong { display: inline-flex; align-items: center; gap: 0.5rem; }
.kinh svg, .chuong svg { width: 24px; height: 24px; fill: none; stroke: currentcolor; stroke-width: 2.200; stroke-linecap: round; stroke-linejoin: round; }
.kinh span, .chuong span { display: none; }
.chuong { position: relative; }
.chuong .so-moi { position: absolute; top: -5px; right: -9px; margin: 0; }
.toi-la { position: relative; }
.toi-la summary { padding: 0.3rem 0; font: 700 1.08rem/1.2 var(--hep); cursor: pointer; list-style: none; }
.toi-la summary::-webkit-details-marker { display: none; }
.toi-la summary::after { content: ''; display: inline-block; width: 7px; height: 7px; margin: 0 0 3px 0.5rem; border: solid currentcolor; border-width: 0 2px 2px 0; transform: rotate(45deg); }
.toi-la > div { position: absolute; z-index: 5; top: calc(100% + 0.8rem); right: 0; display: grid; min-width: 210px; padding: 0.5rem; border-radius: 12px; background: #fff; color: var(--nhua); box-shadow: 0 24px 40px -14px rgb(20 30 50 / 0.6); text-shadow: none; }
header .toi-la > div > * { padding: 0.65rem 0.9rem; border: 0; border-radius: 8px; text-align: left; }
header .toi-la > div > :hover { background: #edf2f4; }
.so-moi { margin-left: 0.35rem; padding: 0.1rem 0.4rem; border-radius: 9px; background: var(--moc); font-size: 0.85rem; }
.mo-menu { display: none; padding: 0.4rem 0.9rem; border: 2px solid #fff; border-radius: 6px; background: none; color: inherit; font-size: 1.05rem; }
footer { position: relative; padding-top: 40px; background: radial-gradient(circle at 30px 40px, #fff 1px, transparent 1.6px) 0 100% / 230px 190px repeat-x, radial-gradient(circle at 150px 120px, #ffe9b8 1.2px, transparent 1.8px) 0 100% / 290px 230px repeat-x, linear-gradient(var(--nhua) 40px, #1a2140 78%); color: #dfe6e9; }
.duong-chan { position: absolute; z-index: 2; inset: -24px 0 auto; overflow: hidden; height: 66px; background: repeating-linear-gradient(90deg, var(--vach) 0 34px, transparent 34px 62px) 0 50px / 100% 5px no-repeat, linear-gradient(transparent 24px, var(--nhua) 24px); }
.duong-chan svg { position: absolute; top: 2px; left: 0; animation: chay-ngang 26s linear infinite; }
@keyframes chay-ngang { from { transform: translateX(-90px); } to { transform: translateX(100vw); } }
.chan { display: grid; grid-template-columns: 1.5fr 1fr 1fr 1.2fr; gap: 2rem; padding-block: 2.6rem 1.6rem; }
.chan nav { flex-direction: column; align-items: flex-start; }
.chan a { text-decoration: none; }
.chan a:hover { text-decoration: underline; }
.chan .hep { color: #fff; font-size: 1.25rem; }
.chan .ten { margin-bottom: 0.6rem; font-size: 1.9rem; }
address { font-style: normal; }
.nho { width: 100%; max-width: none; margin: 0; padding: 0.9rem 1rem 1.1rem; background: #0f1530; color: #a9b5bb; font-size: 0.97rem; text-align: center; }
@media print { header, footer { display: none; } }
@media (max-width: 900px) {
  .mo-menu { display: block; }
  header nav { display: none; width: 100%; padding-bottom: 0.6rem; }
  header nav.open { display: grid; grid-template-columns: 1fr 1fr; }
  .kinh span, .chuong span { display: inline; }
  .chuong .so-moi { position: static; }
  .toi-la { grid-column: 1 / -1; }
  .toi-la > div { position: static; margin-top: 0.4rem; }
  .chan { grid-template-columns: 1fr 1fr; }
}
</style>
