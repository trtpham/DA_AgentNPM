<script setup lang="ts">
/** Làm bưu thiếp: chọn ảnh, viết vài dòng, kéo chữ và con tem, xoay xem hai mặt rồi tải về. Không gửi gì lên máy chủ. */
definePageMeta({ hero: 'toi' });
useHead({ title: 'Làm bưu thiếp' });
const photos = allPhotos().filter((photo) => !photo.file.startsWith('mon-') || photo.file.endsWith('-1'));
const picked = ref(photos.find((photo) => photo.file === 'hoian-1') ?? photos[0]);
const card = reactive({ hello: 'Gửi từ Hội An', text: 'Ở đây đèn lồng lên lúc sáu giờ. Mai mình đi xe đạp ra Trà Quế, chiều về ăn cao lầu. Lần sau đi cùng nhé.', to: 'Nhà mình', from: 'Con', ink: '#23407a' });
const INKS = ['#23407a', '#23292f', '#b8271e', '#24503a'];
const title = reactive({ x: 50, y: 14, size: 9 });
const stamp = reactive({ x: 83, y: 19, turn: 3 });
const choose = (photo: (typeof photos)[number]) => {
  const place = photo.alt.split(',')[0]!;
  if (card.hello.startsWith('Gửi từ')) card.hello = `Gửi từ ${place.length > 22 ? place.split(' ').slice(-3).join(' ') : place}`;
  picked.value = photo;
};

/** Xoay thiếp bằng cách kéo phần trống; thả tay thì về mặt gần nhất. */
const spin = reactive({ x: -8, y: 0, on: false });
let from = { x: 0, y: 0, turn: 0, tilt: 0, way: 0 };
const back = computed(() => Math.abs((((spin.y % 360) + 540) % 360) - 180) > 90);
const settle = (side: 'truoc' | 'sau') => { const whole = Math.round(spin.y / 360) * 360; spin.y = side === 'truoc' ? whole : whole + 180; spin.x = -4; };
const grab = (event: PointerEvent) => {
  if ((event.target as Element).closest('.keo')) return;
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  from = { x: event.clientX, y: event.clientY, turn: spin.y, tilt: spin.x, way: 0 };
  spin.on = true;
};
const rotate = (event: PointerEvent) => {
  if (!spin.on) return;
  from.way = Math.max(from.way, Math.abs(event.clientX - from.x));
  spin.y = from.turn + (event.clientX - from.x) * 0.45;
  spin.x = Math.max(-38, Math.min(38, from.tilt - (event.clientY - from.y) * 0.25));
};
const release = () => {
  if (!spin.on) return;
  spin.on = false;
  if (from.way < 5) return settle(back.value ? 'truoc' : 'sau');
  settle(back.value ? 'sau' : 'truoc');
};
const face = useTemplateRef<HTMLElement>('face');
/** Kéo một món trên mặt thiếp, toạ độ theo phần trăm của thiếp. */
const slide = (event: PointerEvent, item: { x: number; y: number }) => {
  if (!(event.buttons & 1) && event.pointerType === 'mouse') return;
  const box = face.value!.getBoundingClientRect();
  item.x = Math.max(8, Math.min(92, item.x + (event.movementX / box.width) * 100));
  item.y = Math.max(6, Math.min(92, item.y + (event.movementY / box.height) * 100));
};
const hold = (event: PointerEvent) => (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
const today = useState('thiep-ngay', () => new Date().toLocaleDateString('vi-VN'));

const { show } = useNotes();
const busy = ref(false);
const wrap = (pen: CanvasRenderingContext2D, text: string, width: number) => text.split('\n').flatMap((part) => part.split(' ').reduce<string[]>((lines, word) => { const line = `${lines.at(-1) ?? ''} ${word}`.trim(); if (lines.length && pen.measureText(line).width <= width) lines[lines.length - 1] = line; else lines.push(word); return lines; }, []));
async function download() {
  busy.value = true;
  try {
    const [W, H] = [1800, 1200];
    const canvas = document.createElement('canvas');
    Object.assign(canvas, { width: W, height: H * 2 + 40 });
    const pen = canvas.getContext('2d')!;
    await Promise.all(["400 90px 'Dela Gothic One'", "400 60px 'Patrick Hand'"].map((font) => document.fonts.load(font, card.hello + card.text)));
    const image = new Image();
    image.src = `/anh/${picked.value!.file}-lon.webp`;
    await image.decode();
    const cover = (x: number, y: number, w: number, h: number) => { const scale = Math.max(w / image.width, h / image.height); const [sw, sh] = [w / scale, h / scale]; pen.drawImage(image, ((image.width - sw) * (picked.value!.focus ?? 50)) / 100, (image.height - sh) / 2, sw, sh, x, y, w, h); };
    pen.fillStyle = '#fffdf7';
    pen.fillRect(0, 0, W, canvas.height);
    cover(48, 48, W - 96, H - 96);
    pen.font = `400 ${(title.size / 100) * W * 0.82}px 'Dela Gothic One'`;
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.shadowColor = 'rgb(11 20 30 / 0.55)';
    pen.shadowBlur = 40;
    pen.fillStyle = '#fffdf7';
    pen.fillText(card.hello, (title.x / 100) * W, (title.y / 100) * H, W - 160);
    pen.shadowBlur = 0;
    pen.translate(0, H + 40);
    pen.fillStyle = '#d5dcdf';
    pen.fillRect(0, -40, W, 40);
    pen.fillRect(W * 0.56, 110, 4, H - 220);
    pen.textAlign = 'left';
    pen.textBaseline = 'alphabetic';
    pen.fillStyle = card.ink;
    pen.font = "400 62px 'Patrick Hand'";
    wrap(pen, card.text, W * 0.46).slice(0, 12).forEach((line, index) => pen.fillText(line, 90, 180 + index * 80));
    pen.fillText(card.from, 90, H - 90);
    [`Gửi: ${card.to}`, '', ''].forEach((line, index) => { pen.fillText(line, W * 0.6, 720 + index * 120, W * 0.35); pen.fillRect(W * 0.6, 740 + index * 120, W * 0.34, 3); });
    pen.save();
    pen.translate((stamp.x / 100) * W, (stamp.y / 100) * H);
    pen.rotate((stamp.turn * Math.PI) / 180);
    pen.fillStyle = '#fff';
    pen.shadowColor = 'rgb(0 0 0 / 0.3)';
    pen.shadowBlur = 12;
    pen.fillRect(-120, -150, 240, 300);
    pen.shadowBlur = 0;
    cover(-104, -134, 208, 268);
    pen.restore();
    const blob = await new Promise<Blob | null>((ready) => canvas.toBlob(ready, 'image/png'));
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob!), download: 'buu-thiep-di-dau.png' });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 20_000); // thu hồi ngay thì vài trình duyệt chưa kịp lưu
    show('Đã lưu bưu thiếp, hai mặt nằm trong một ảnh');
  } catch {
    show('Trình duyệt không vẽ được ảnh này, thử ảnh khác nhé', 'loi');
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div v-if="picked" class="lam">
    <div class="rong">
      <header><h1>Gửi về một tấm bưu thiếp</h1><p>Chọn ảnh, viết vài dòng, kéo chữ và con tem tới chỗ bạn thích. Kéo tấm thiếp để xoay xem mặt sau.</p></header>
      <div class="ban">
        <div class="san-khau" @pointerdown="grab" @pointermove="rotate" @pointerup="release" @pointercancel="spin.on = false">
          <div ref="face" class="thiep" :class="{ quay: spin.on }" :style="{ transform: `rotateX(${spin.x}deg) rotateY(${spin.y}deg)` }">
            <div class="mat truoc"><img :key="picked.file" :src="`/anh/${picked.file}-lon.webp`" :alt="picked.alt" draggable="false" :style="{ objectPosition: `${picked.focus ?? 50}% 50%` }"><p class="keo" :style="{ left: `${title.x}%`, top: `${title.y}%`, fontSize: `${title.size}cqi` }" @pointerdown.stop="hold" @pointermove="slide($event, title)">{{ card.hello }}</p></div>
            <div class="mat sau" :style="{ color: card.ink }">
              <p class="loi">{{ card.text }}</p><p class="ky">{{ card.from }}</p><p class="gui">Gửi: {{ card.to }}</p>
              <span class="tem keo" :style="{ left: `${stamp.x}%`, top: `${stamp.y}%`, rotate: `${stamp.turn}deg` }" @pointerdown.stop="hold" @pointermove="slide($event, stamp)" @dblclick="stamp.turn = Math.round(Math.random() * 24 - 12)"><img :src="`/anh/${picked.file}-nho.webp`" alt="Con tem" draggable="false"></span>
              <span class="buu-dien" aria-hidden="true">Đi Đâu<br>{{ today }}</span>
            </div>
          </div>
        </div>
        <form class="chinh" @submit.prevent="download">
          <label class="o">Chữ trên ảnh<input v-model="card.hello" maxlength="34" @focus="settle('truoc')"></label>
          <label class="o">Cỡ chữ<input v-model.number="title.size" type="range" min="4" max="13" step="0.5" @input="settle('truoc')"></label>
          <label class="o">Lời nhắn<textarea v-model="card.text" rows="4" maxlength="280" @focus="settle('sau')" /></label>
          <div class="doi"><label class="o">Gửi tới<input v-model="card.to" maxlength="30" @focus="settle('sau')"></label><label class="o">Ký tên<input v-model="card.from" maxlength="24" @focus="settle('sau')"></label></div>
          <div class="hang" role="group" aria-label="Màu mực"><button v-for="ink in INKS" :key="ink" type="button" class="muc" :style="{ background: ink }" :aria-pressed="card.ink === ink" :aria-label="`Mực ${ink}`" @click="card.ink = ink; settle('sau')" /></div>
          <p class="hang"><button class="nut" :disabled="busy">{{ busy ? 'Đang vẽ…' : 'Tải về máy' }}</button><button type="button" class="nut phu" @click="settle(back ? 'truoc' : 'sau')">{{ back ? 'Xem mặt ảnh' : 'Xem mặt sau' }}</button></p>
        </form>
      </div>
      <div class="phim" role="group" aria-label="Chọn ảnh"><button v-for="photo in photos" :key="photo.file" type="button" :aria-pressed="photo.file === picked.file" :aria-label="photo.alt" :title="photo.alt" @click="choose(photo); settle('truoc')"><img :src="`/anh/${photo.file}-nho.webp`" alt="" loading="lazy" width="150" height="100"></button></div>
      <p class="mo">Ảnh: {{ picked.artist }}, {{ picked.license }}. Giữ tên người chụp khi bạn đăng lại nhé.</p>
    </div>
  </div>
</template>

<style scoped>
.lam { min-height: 100vh; padding: 104px 0 4rem; background: linear-gradient(#cfe9ef, #e9f3ec); }
h1 { font: 400 clamp(2.1rem, 5vw, 3.8rem)/1.1 var(--ap); text-wrap: balance; }
header p { max-width: 40rem; margin-top: 0.7rem; font-size: 1.2rem; }
.ban { display: grid; grid-template-columns: minmax(0, 1fr) 330px; gap: 3rem; align-items: center; margin-top: 1.6rem; }
.san-khau { display: grid; place-items: center; padding: 2.4rem 1rem 3rem; perspective: 1500px; cursor: grab; touch-action: pan-y; user-select: none; }
.san-khau:active { cursor: grabbing; }
.thiep { position: relative; width: min(690px, 100%); aspect-ratio: 3 / 2; container-type: inline-size; transform-style: preserve-3d; transition: transform 0.7s cubic-bezier(0.25, 1.1, 0.35, 1); }
.thiep.quay { transition: none; }
.mat { position: absolute; inset: 0; padding: 2.6cqi; border-radius: 6px; background: #fffdf7; box-shadow: 0 2px 4px rgb(35 41 47 / 0.25), 0 34px 50px -26px rgb(11 60 75 / 0.75); backface-visibility: hidden; }
.truoc img { width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
.keo { position: absolute; translate: -50% -50%; cursor: move; touch-action: none; }
.truoc .keo { max-width: 94%; color: #fffdf7; font-family: var(--ap); line-height: 1.1; text-align: center; text-shadow: 0 0 24px rgb(11 20 30 / 0.55); white-space: nowrap; }
.truoc .keo:hover, .tem:hover { outline: 2px dashed rgb(255 255 255 / 0.9); outline-offset: 6px; }
.tem:hover { outline-color: var(--nhua-nhat); }
.sau { transform: rotateY(180deg); background: linear-gradient(90deg, transparent calc(56% - 1px), #c9d2d6 0 calc(56% + 1px), transparent 0) 0 50% / 100% 84% no-repeat, #fffdf7; font-family: var(--tay); }
.loi { position: absolute; inset: 7% 48% 18% 5%; overflow: hidden; font-size: 3.5cqi; line-height: 1.28; white-space: pre-line; overflow-wrap: anywhere; }
.ky { position: absolute; bottom: 7%; left: 5%; font-size: 3.8cqi; }
.gui { position: absolute; right: 6%; bottom: 18%; left: 60%; padding-bottom: 0.3rem; border-bottom: 2px solid #c9d2d6; font-size: 3.6cqi; line-height: 1.2; }
.tem { width: 14.500%; aspect-ratio: 4 / 5; padding: 0.9cqi; background: radial-gradient(circle at 5px 5px, transparent 3px, #fff 3.500px) -5px -5px / 10px 10px; filter: drop-shadow(0 1px 3px rgb(35 41 47 / 0.45)); }
.tem img { width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
.buu-dien { position: absolute; top: 20%; left: 60%; display: grid; place-content: center; width: 15%; aspect-ratio: 1; border: 2px solid; border-radius: 50%; color: rgb(35 41 47 / 0.5); font: 700 1.7cqi/1.3 var(--hep); text-align: center; rotate: -16deg; }
.chinh { display: grid; gap: 0.9rem; }
.chinh input[type='range'] { padding: 0; accent-color: var(--moc); }
.doi { display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem; }
.muc { width: 34px; height: 34px; border: 3px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1px rgb(35 41 47 / 0.3); cursor: pointer; }
.muc[aria-pressed='true'] { box-shadow: 0 0 0 3px var(--vach); }
.phim { display: flex; gap: 10px; margin: 0.4rem 0 1rem; padding: 6px 4px 14px; overflow-x: auto; scroll-snap-type: x proximity; }
.phim button { flex: 0 0 132px; height: 88px; padding: 0; overflow: hidden; border: 4px solid transparent; border-radius: 10px; background: none; cursor: pointer; scroll-snap-align: center; transition: transform 0.2s; }
.phim button:hover { transform: translateY(-4px); }
.phim [aria-pressed='true'] { border-color: var(--moc); }
.phim img { width: 100%; height: 100%; border-radius: 6px; object-fit: cover; }
@media (max-width: 900px) { .ban { grid-template-columns: minmax(0, 1fr); gap: 0.6rem; } .san-khau { padding: 1.4rem 0; } }
</style>
