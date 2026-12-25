<script setup lang="ts">
/** Bốn bước đặt chỗ là bốn cột cây số; xe chạy dọc đường theo thanh cuộn. */
const STEPS = [
  ['Giữ chỗ 15 phút', 'Chỗ là của bạn trong lúc điền thông tin, không ai lấy mất.'],
  ['Điền danh sách khách', 'Tuổi tính theo ngày đi để áp đúng giá trẻ em.'],
  ['Đặt cọc 30%', 'Phần còn lại trả trước ngày đi 7 ngày.'],
  ['Nhận vé có mã QR', 'Hướng dẫn viên quét mã ở điểm đón, bạn lên xe.'],
];
const ROAD = 'M-40 128C80 128 110 44 220 44S380 150 480 150S640 40 740 40S900 146 1000 146S1150 70 1260 78';
const root = useTemplateRef<HTMLElement>('root');
const path = useTemplateRef<SVGPathElement>('path');
const spot = ref({ x: 60, y: 110, turn: 0, part: 0.05 });
const move = () => {
  if (!root.value || !path.value) return;
  const box = root.value.getBoundingClientRect();
  const part = Math.min(1, Math.max(0.03, (window.innerHeight * 0.88 - box.top) / (window.innerHeight * 0.62)));
  const total = path.value.getTotalLength();
  const [a, b] = [path.value.getPointAtLength(total * part * 0.955), path.value.getPointAtLength(total * part * 0.955 + 6)];
  spot.value = { x: a.x, y: a.y, turn: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, part };
};
useEventListener('scroll', move, { passive: true });
onMounted(move);
</script>

<template>
  <div ref="root" class="duong">
    <svg viewBox="0 0 1200 190" aria-hidden="true">
      <path ref="path" :d="ROAD" class="nhua" />
      <path :d="ROAD" class="ke" />
      <g :transform="`translate(${spot.x} ${spot.y}) rotate(${spot.turn})`"><g transform="translate(0 -8)"><rect x="-34" y="-36" width="68" height="28" rx="7" fill="#d9352b" /><path d="M-30 -22H34V-14A6 6 0 0 1 28 -8H-28A6 6 0 0 1 -34 -14V-22Z" fill="#fff" /><rect x="-26" y="-32" width="16" height="9" rx="2" fill="#dff1f4" /><rect x="-6" y="-32" width="16" height="9" rx="2" fill="#dff1f4" /><path d="M14 -32H26A6 6 0 0 1 32 -23H14Z" fill="#dff1f4" /><circle cx="-18" cy="-6" r="7" fill="#11161a" /><circle cx="19" cy="-6" r="7" fill="#11161a" /></g></g>
    </svg>
    <ol><li v-for="([title, text], index) in STEPS" :key="title" :class="{ toi: spot.part >= (index + 0.45) / 4 }"><strong>{{ title }}</strong>{{ text }}</li></ol>
  </div>
</template>

<style scoped>
svg { display: block; width: 100%; overflow: visible; }
.nhua { fill: none; stroke: #15182a; stroke-width: 34; }
.ke { fill: none; stroke: var(--vach); stroke-width: 3.500; stroke-dasharray: 22 18; }
ol { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.6rem; margin: 0.4rem 0 0; padding: 0; counter-reset: buoc; list-style: none; }
li { counter-increment: buoc; font-size: 1.08rem; }
li::before { content: counter(buoc); display: grid; place-items: end center; width: 58px; height: 70px; margin-bottom: 0.9rem; padding-bottom: 0.5rem; border: 3px solid #11161a; border-radius: 29px 29px 4px 4px; background: linear-gradient(#8a949b 38%, #e6eaec 38%); color: var(--nhua); font: 700 1.7rem/1 var(--hep); transition: transform 0.45s cubic-bezier(0.3, 1.8, 0.5, 1); }
.toi::before { background: linear-gradient(var(--moc) 38%, #fff 38%); box-shadow: 0 0 34px 4px rgb(255 214 120 / 0.55); transform: translateY(-14px); }
strong { display: block; margin-bottom: 0.2rem; font: 700 1.45rem/1.2 var(--hep); }
@media (max-width: 860px) { ol { grid-template-columns: 1fr 1fr; } }
@media (max-width: 520px) { ol { grid-template-columns: 1fr; } li { display: grid; grid-template-columns: 58px 1fr; column-gap: 1rem; } li::before { grid-row: 1 / 3; margin: 0; } .toi::before { transform: none; } }
</style>
