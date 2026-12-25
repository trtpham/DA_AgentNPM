<script setup lang="ts">
/** Trang lỗi là một khúc đường: hết đường (404), có trạm gác (403), mất tín hiệu trong sương (không gọi được máy chủ), xe chết máy (lỗi khác). */
const props = defineProps<{ error: { statusCode: number; message: string } }>();
type Scene = 'het' | 'gac' | 'suong' | 'may';
const scene = computed<Scene>(() => (props.error.statusCode === 404 ? 'het' : props.error.statusCode === 403 || props.error.statusCode === 401 ? 'gac' : [0, 502, 503, 504].includes(props.error.statusCode) ? 'suong' : 'may'));
const WORDS: Record<Scene, { title: string; text: string; act: string }> = {
  het: { title: 'Hết đường rồi', text: 'Không có trang nào ở địa chỉ này. Đường cũ đã dời, hoặc gõ nhầm một chữ.', act: 'Quay đầu xe' },
  gac: { title: 'Phía trước có trạm gác', text: 'Tài khoản của bạn không vào được khu này.', act: 'Quay đầu xe' },
  suong: { title: 'Đèo mù sương, mất tín hiệu', text: 'Chưa gọi được máy chủ. Có tín hiệu lại là đi tiếp ngay, bạn không cần làm gì.', act: 'Thử lại ngay' },
  may: { title: 'Xe chết máy giữa đường', text: 'Lỗi ở phía chúng tôi, không phải do bạn. Đơn đã đặt vẫn còn nguyên.', act: 'Nổ máy lại' },
};
const word = computed(() => WORDS[scene.value]);
const note = computed(() => (scene.value === 'gac' || (scene.value === 'het' && /^Không tìm thấy/.test(props.error.message)) ? props.error.message : ''));
useHead({ title: () => word.value.title });

const leaving = ref(false);
const starting = ref(false);
const calm = usePreferredReducedMotion();
const go = () => {
  if (leaving.value || starting.value) return;
  const wait = calm.value === 'reduce' ? 0 : 1;
  if (scene.value === 'het' || scene.value === 'gac') {
    leaving.value = true;
    setTimeout(() => clearError({ redirect: '/' }), 1_500 * wait);
  } else {
    starting.value = true;
    setTimeout(() => window.location.reload(), 1_300 * wait);
  }
};
/** Mất tín hiệu thì cứ vài giây dò lại một lần. */
const left = ref(8);
useIntervalFn(async () => {
  if (scene.value !== 'suong' || starting.value) return;
  left.value -= 1;
  if (left.value > 0) return;
  left.value = 8;
  if (await $fetch('/api/home').then(() => true, () => false)) go();
}, 1_000);

/** Núi xa gần trôi lệch nhau theo con trỏ. */
const far = reactive({ x: 0, y: 0 });
useEventListener('pointermove', (event: PointerEvent) => { if (calm.value !== 'reduce') Object.assign(far, { x: event.clientX / window.innerWidth - 0.5, y: event.clientY / window.innerHeight - 0.5 }); }, { passive: true });
</script>

<template>
  <NuxtLayout>
    <div class="khuc-duong" :class="[scene, { ve: leaving, 'no-may': starting }]" :style="{ '--lx': far.x, '--ly': far.y }">
      <svg viewBox="0 0 1200 430" preserveAspectRatio="xMidYMax slice" role="img" :aria-label="`${error.statusCode}: ${word.title}`">
        <circle class="mat-troi" cx="905" cy="118" r="54" />
        <g class="may-troi"><path d="M120 92q8-26 34-22 14-24 42-10 26-6 30 18 22 2 20 20H104q-6-6 16-6z" /><path d="M640 60q6-20 27-17 12-18 33-8 20-4 24 14 17 2 15 15H628q-5-4 12-4z" /></g>
        <g class="nui-1"><path d="M-60 300L90 170l84 66 122-116 118 104 96-62 128 92 118-128 134 122 98-70 132 86 90-58v144H-60z" /></g>
        <g class="nui-2"><path d="M-60 330q120-92 250-40t220-46q120-50 240 20t230-14q130-46 380 60v90H-60z" /></g>

        <!-- lòng suối, hai bờ và con đường -->
        <path class="long-suoi" d="M770 318h280v114H770z" />
        <g class="suoi"><path d="M770 432v-30q40-12 80 0t80 0 80 0 80 0v30z" /><path class="gon" d="M786 412q20-7 40 0t40 0 40 0 40 0 40 0" /></g>
        <g v-if="scene === 'het'" class="do-ngang"><path d="M860 398c26 14 74 14 100 0-7 14-20 20-50 20s-43-6-50-20z" /><path d="M902 398l9-20 9 20z" class="non" /><circle cx="911" cy="380" r="5" class="mat-nguoi" /></g>
        <path class="bo" d="M-60 430V330H792l16 14-10 22 14 20-12 44zM1006 430l-10-38 14-24-8-24 14-14h270v100z" />
        <path class="mat-duong" d="M-60 322H794l12 9-8 11H-60zM1010 322h260v20H1014l-9-10z" />
        <path class="vach-ke" d="M-60 332H770M1040 332h230" />
        <g class="cay"><path d="M1096 322v-46M1132 322v-34" /><circle cx="1096" cy="262" r="24" /><circle cx="1132" cy="278" r="17" /></g>

        <!-- cột cây số ghi mã lỗi -->
        <g class="cot-so"><path d="M666 322v-74a42 42 0 0 1 84 0v74z" class="than" /><path d="M666 258v-10a42 42 0 0 1 84 0v10z" class="mu" /><text x="708" y="250" class="chu-mu">{{ scene === 'het' ? 'HẾT ĐƯỜNG' : 'ĐI ĐÂU' }}</text><text x="708" y="276" class="chu-km">Km</text><text x="708" y="308" class="chu-so">{{ error.statusCode || '...' }}</text></g>

        <g v-if="scene === 'gac'" class="tram-gac"><path d="M560 322V226h62v96zM552 226h78l-10-18h-58z" class="nha" /><path d="M574 246h34v30h-34z" class="cua" /><path d="M536 322v-58h12v58z" class="tru" /><g class="barie"><rect x="380" y="264" width="166" height="11" rx="4" /><path d="M396 264h20l-8 11h-20zM436 264h20l-8 11h-20zM476 264h20l-8 11h-20zM516 264h20l-8 11h-20z" /></g></g>
        <g v-if="scene === 'suong'" class="cot-song"><path d="M560 322l22-120 22 120M568 280h28M573 250h18M577 226h10" /><circle cx="582" cy="196" r="5" /><path class="song a" d="M566 184a22 22 0 0 1 32 0" /><path class="song b" d="M554 172a40 40 0 0 1 56 0" /><path class="song c" d="M542 160a58 58 0 0 1 80 0" /></g>
        <g v-if="scene === 'may'" class="tam-giac"><path d="M150 322l22-38 22 38z" /><path d="M172 298v11M172 314v2" /></g>

        <!-- chiếc xe -->
        <g class="xe"><g class="quay"><g class="nhun">
          <ellipse cx="0" cy="2" rx="118" ry="7" class="bong" />
          <g class="vali"><rect x="-74" y="-128" width="46" height="24" rx="4" fill="#f2c14e" /><rect x="-24" y="-124" width="38" height="20" rx="4" fill="#17687f" /><rect x="18" y="-120" width="28" height="16" rx="4" fill="#d9352b" /><path d="M-86-104H56" class="gia" /></g>
          <path d="M-108-14v-66q0-20 20-20H42q14 0 24 12l28 32 14 6q8 4 8 14v22z" class="than-xe" />
          <path d="M-108-38H115v11H-108z" class="soc" />
          <path d="M-96-62v-20q0-8 8-8h32v28zM-48-62v-28h36v28zM-4-62v-28h34q8 0 14 6l22 22z" class="kinh" />
          <g class="tai-xe"><circle cx="34" cy="-68" r="9" /><path d="M22-73q12-14 24 0z" class="non" /></g>
          <path d="M104-34h10v10h-10z" class="den" /><path d="M114-29L260-54V6z" class="tia" /><path d="M-108-32h6v12h-6z" class="den-sau" />
          <g v-for="x in [-62, 66]" :key="x" :transform="`translate(${x} -10)`"><g class="banh"><circle r="19" /><circle r="8" class="vanh" /><path d="M-7 0H7M0-7V7" /></g></g>
        </g></g>
          <g class="khoi"><circle v-for="n in 5" :key="n" :style="{ '--n': n }" r="9" /></g>
        </g>
        <g v-if="scene === 'suong'" class="suong-mu"><path d="M-300 300q160-60 320 0t320 0 320 0 320 0 320 0 320 0v160H-300z" /><path d="M-300 340q120-50 240 0t240 0 240 0 240 0 240 0 240 0 240 0v120H-300z" /></g>
      </svg>
      <div class="rong loi-nhan">
        <h1>{{ word.title }}</h1>
        <p>{{ word.text }} <b v-if="note">{{ note }}.</b></p>
        <p class="hang"><button class="nut to" type="button" @click="go">{{ word.act }}<template v-if="scene === 'suong'"> ({{ left }})</template></button><button v-if="scene === 'het'" class="nut phu to" type="button" @click="clearError({ redirect: '/tour' })">Xem tất cả tour</button><button v-else class="nut phu to" type="button" @click="clearError({ redirect: '/' })">Về trang đầu</button></p>
      </div>
    </div>
  </NuxtLayout>
</template>

<style scoped>
.khuc-duong { position: relative; overflow: hidden; background: linear-gradient(#bfe6ea, #ffe9c2 62%, #6c8f4e 62%); }
.khuc-duong > svg { display: block; width: 100%; height: clamp(300px, 54vh, 520px); }
.mat-troi { fill: #ffd76e; transform-origin: 905px 118px; animation: tho 5s ease-in-out infinite alternate; }
@keyframes tho { to { transform: scale(1.07); } }
.may-troi { fill: #fff; opacity: 0.9; animation: troi 60s linear infinite; }
@keyframes troi { from { transform: translateX(-260px); } to { transform: translateX(1200px); } }
.nui-1 { fill: #8fb7a8; transform: translate(calc(var(--lx) * -14px), calc(var(--ly) * -5px)); transition: transform 0.4s ease-out; }
.nui-2 { fill: #5e9468; transform: translate(calc(var(--lx) * -34px), calc(var(--ly) * -9px)); transition: transform 0.4s ease-out; }
.bo { fill: #6c8f4e; }
.mat-duong { fill: var(--nhua); }
.vach-ke { stroke: var(--vach); stroke-width: 2.500; stroke-dasharray: 26 18; }
.long-suoi { fill: #477a5c; }
.suoi { fill: #3f9db0; }
.gon { fill: none; stroke: #c9eef0; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 26 16; animation: chay 1.6s linear infinite; }
@keyframes chay { to { stroke-dashoffset: -84; } }
.do-ngang { fill: #7a4a2a; animation: do-dua 9s ease-in-out infinite alternate; }
@keyframes do-dua { from { transform: translate(-36px, 2px) rotate(0.6deg); } 50% { transform: translate(0, -2px) rotate(-0.6deg); } to { transform: translate(48px, 2px) rotate(0.6deg); } }
.non { fill: #efd589; }
.mat-nguoi, .tai-xe circle { fill: #d9a071; }
.cay path { stroke: #6b4a2c; stroke-width: 5; }
.cay circle { fill: #3f7d4c; }
.cot-so { transform-origin: 708px 322px; animation: cam-cot 0.9s cubic-bezier(0.3, 1.7, 0.5, 1) 0.2s backwards; }
@keyframes cam-cot { from { transform: translateY(150px) scaleY(0.4); } }
.than { fill: #fff; stroke: var(--nhua); stroke-width: 4; }
.mu { fill: var(--moc); stroke: var(--nhua); stroke-width: 4; }
text { font-family: var(--hep); font-weight: 700; text-anchor: middle; }
.chu-mu { fill: #fff; font-size: 13px; }
.chu-km { fill: var(--nhua); font-size: 15px; }
.chu-so { fill: var(--nhua); font-size: 36px; }

/* xe chạy vào, phanh chúi đầu, rồi đứng nổ máy tại chỗ */
.xe { transform: translate(var(--dung, 520px), 322px); animation: chay-toi 2.5s cubic-bezier(0.12, 0.72, 0.2, 1) backwards; }
@keyframes chay-toi { from { transform: translate(-220px, 322px); } }
.gac .xe { --dung: 250px; }
.may .xe, .suong .xe { --dung: 380px; }
.quay { transition: transform 0.5s cubic-bezier(0.6, 0, 0.4, 1); }
.nhun { transform-origin: 66px 0; animation: phanh 1.1s ease-out 1.5s backwards, no-may 0.17s linear 2.6s infinite alternate; }
@keyframes phanh { 0% { transform: none; } 35% { transform: rotate(2.8deg); } 68% { transform: rotate(-1.4deg); } }
@keyframes no-may { to { transform: translateY(-1.3px); } }
.bong { fill: rgb(20 30 20 / 0.28); }
.than-xe { fill: #fffaf0; stroke: var(--nhua); stroke-width: 3.500; stroke-linejoin: round; }
.soc { fill: var(--moc); }
.kinh { fill: #2d5a72; }
.gia { stroke: var(--nhua); stroke-width: 4; stroke-linecap: round; }
.den { fill: #ffe9a0; stroke: var(--nhua); stroke-width: 2; }
.den-sau { fill: #ff6a4d; }
.tia { fill: #ffe9a0; opacity: 0; }
.banh { animation: lan-banh 2.5s cubic-bezier(0.12, 0.72, 0.2, 1) backwards; }
@keyframes lan-banh { from { transform: rotate(-1900deg); } }
.banh circle { fill: var(--nhua); }
.banh .vanh { fill: #c4ced3; }
.banh path { stroke: var(--nhua); stroke-width: 2.500; }
.vali { animation: xoc 2.6s cubic-bezier(0.3, 0, 0.4, 1) backwards; transform-origin: 0 -104px; }
@keyframes xoc { 0%, 58% { transform: none; } 68% { transform: translateX(15px) rotate(3deg); } 82% { transform: translateX(-3px) rotate(-1deg); } }
.khoi circle { fill: #f4efe2; opacity: 0; transform: translate(-118px, -8px); animation: phut 1.5s ease-out infinite; animation-delay: calc(var(--n) * 0.3s); }
@keyframes phut { 0% { transform: translate(-112px, -9px) scale(0.3); opacity: 0.75; } to { transform: translate(-176px, -38px) scale(1.7); opacity: 0; } }

/* quay đầu rồi phóng đi */
.ve .quay { transform: scaleX(-1); }
.ve .xe { transform: translate(-320px, 322px); transition: transform 1.15s cubic-bezier(0.7, 0, 0.9, 0.5) 0.4s; animation: none; }
.ve .banh { animation: lan-ve 1.5s cubic-bezier(0.7, 0, 0.9, 0.5) forwards; }
@keyframes lan-ve { to { transform: rotate(2200deg); } }
.ve .khoi { transform: scaleX(-1); }

.barie { transform-origin: 542px 270px; animation: ha-barie 0.9s cubic-bezier(0.5, 0, 0.7, 1.5) 0.9s backwards; }
@keyframes ha-barie { from { transform: rotate(72deg); } }
.barie rect { fill: #fff; stroke: var(--nhua); stroke-width: 2; }
.barie path { fill: var(--moc); }
.nha { fill: #f2c14e; stroke: var(--nhua); stroke-width: 3; }
.cua { fill: #2d5a72; stroke: var(--nhua); stroke-width: 3; }
.tru { fill: var(--nhua); }

/* chết máy: khói bốc từ nắp máy, đèn khẩn cấp chớp */
.may .nhun { animation: phanh 1.1s ease-out 1.5s backwards; }
.may .khoi circle { fill: #7d868b; transform: translate(98px, -52px); animation-name: boc-khoi; animation-duration: 2.4s; animation-delay: calc(1.8s + var(--n) * 0.46s); }
@keyframes boc-khoi { 0% { transform: translate(98px, -52px) scale(0.4); opacity: 0.85; } to { transform: translate(128px, -178px) scale(3.1); opacity: 0; } }
.may .den, .may .den-sau { animation: chop 0.9s steps(1) infinite; }
@keyframes chop { 50% { fill: #5b4a3a; } }
.tam-giac path:first-child { fill: #fff; stroke: var(--moc); stroke-width: 7; stroke-linejoin: round; }
.tam-giac path:last-child { stroke: var(--nhua); stroke-width: 4; stroke-linecap: round; }
.no-may .nhun { animation: de-may 0.09s linear infinite alternate !important; }
@keyframes de-may { from { transform: translate(-2px, 0) rotate(-0.5deg); } to { transform: translate(2px, -3px) rotate(0.6deg); } }

.suong { background: linear-gradient(#8ea3aa, #c9d3d3 62%, #55715a 62%); }
.suong .mat-troi { opacity: 0.35; }
.suong .nui-1 { opacity: 0.45; }
.suong .tia { opacity: 0.45; animation: chop-tia 3.4s ease-in-out infinite; }
@keyframes chop-tia { 50% { opacity: 0.25; } }
.suong-mu path { fill: #e6ecec; opacity: 0.62; animation: suong-troi 13s ease-in-out infinite alternate; }
.suong-mu path + path { opacity: 0.5; animation-duration: 9s; animation-direction: alternate-reverse; }
@keyframes suong-troi { from { transform: translateX(-120px); } to { transform: translateX(160px); } }
.cot-song { fill: none; stroke: var(--nhua); stroke-width: 4; stroke-linecap: round; }
.cot-song circle { fill: var(--moc); stroke: none; }
.song { stroke: var(--moc); opacity: 0; animation: phat 2.1s ease-out infinite; }
.song.b { animation-delay: 0.25s; }
.song.c { animation-delay: 0.5s; }
@keyframes phat { 20% { opacity: 1; } 70% { opacity: 0; } }

.loi-nhan { display: grid; gap: 0.9rem; padding-block: 2.2rem 4.5rem; }
.khuc-duong::after { content: ''; position: absolute; z-index: 0; inset: clamp(300px, 54vh, 520px) 0 0; background: var(--nen); }
.loi-nhan { position: relative; z-index: 1; }
.loi-nhan h1 { font: 400 clamp(2.1rem, 5.4vw, 4rem)/1.12 var(--ap); }
.loi-nhan p { max-width: 62ch; font-size: 1.15rem; }
.nut.to { padding: 0.9rem 1.6rem; border-radius: 9px; font-size: 1.2rem; }
@media (prefers-reduced-motion: reduce) { .khuc-duong *, .khuc-duong { animation: none !important; transition: none !important; } }
</style>
