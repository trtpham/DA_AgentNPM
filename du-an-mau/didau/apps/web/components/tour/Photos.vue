<script setup lang="ts">
/** Xấp ảnh rửa để trên bàn: cầm kéo, hất đi, lật mặt sau xem ai chụp, bấm để xem lớn. */
const props = defineProps<{ slug: string }>();
const photos = computed(() => shelfOf(props.slug));
const table = useTemplateRef<HTMLElement>('table');
const calm = usePreferredReducedMotion();
/** Màn hình hẹp thì ảnh to hơn so với bàn, nên xếp sát lại cho khỏi tràn. */
const wideQuery = useMediaQuery('(max-width: 860px)');
const mounted = useMounted();
const narrow = computed(() => mounted.value && wideQuery.value);
const reach = computed(() => (narrow.value ? 0.62 : 1));

interface Print { x: number; y: number; turn: number; back: boolean; order: number }
const START = [[0.02, 0.06, -5], [0.34, 0.2, 3.5], [0.63, 0.02, -2.5], [0.2, 0.3, 6]] as const;
const prints = ref<Print[]>([]);
let order = 1;
const lay = () => { prints.value = photos.value.map((_, index) => { const [x, y, turn] = START[index % START.length]!; return { x, y, turn, back: false, order: index }; }); };
lay();
watch(() => props.slug, lay);

const holding = ref<number | null>(null);
let last = { x: 0, y: 0, at: 0 };
let speed = { x: 0, y: 0 };
let way = 0;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const down = (event: PointerEvent, index: number) => {
  if ((event.target as Element).closest('a, .xem-lon')) return;
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  holding.value = index;
  last = { x: event.clientX, y: event.clientY, at: event.timeStamp };
  speed = { x: 0, y: 0 };
  way = 0;
  order += 1;
  prints.value[index]!.order = order;
};
const shift = (print: Print, x: number, y: number) => {
  const box = table.value!.getBoundingClientRect();
  print.x = clamp(print.x + x / box.width / reach.value, -0.04, 0.68);
  print.y = clamp(print.y + y / box.height, -0.06, 0.4);
};
const move = (event: PointerEvent, index: number) => {
  if (holding.value !== index) return;
  const [x, y] = [event.clientX - last.x, event.clientY - last.y];
  const time = Math.max(8, event.timeStamp - last.at);
  speed = { x: speed.x * 0.5 + (x / time) * 8, y: speed.y * 0.5 + (y / time) * 8 };
  last = { x: event.clientX, y: event.clientY, at: event.timeStamp };
  way += Math.hypot(x, y);
  const print = prints.value[index]!;
  shift(print, x, y);
  print.turn = clamp(print.turn + x * 0.03, -14, 14);
};
const up = (index: number) => {
  if (holding.value !== index) return;
  holding.value = null;
  const print = prints.value[index]!;
  if (way < 6) { print.back = !print.back; return; }
  if (calm.value === 'reduce') return;
  // buông tay khi đang hất thì ảnh trượt thêm một đoạn rồi dừng
  const glide = () => {
    if (holding.value === index || Math.hypot(speed.x, speed.y) < 0.4) return;
    shift(print, speed.x, speed.y);
    print.turn = clamp(print.turn + speed.x * 0.02, -16, 16);
    speed = { x: speed.x * 0.93, y: speed.y * 0.93 };
    requestAnimationFrame(glide);
  };
  glide();
};

/** Xem lớn: lăn chuột để phóng, kéo để dời. */
const large = ref<number | null>(null);
const box = useTemplateRef<HTMLDialogElement>('box');
const look = reactive({ scale: 1, x: 0, y: 0 });
const shown = computed(() => (large.value === null ? null : photos.value[large.value]));
const show = (index: number) => { large.value = index; Object.assign(look, { scale: 1, x: 0, y: 0 }); box.value?.showModal(); };
const turn = (step: number) => show((large.value! + step + photos.value.length) % photos.value.length);
const magnify = (factor: number) => { look.scale = clamp(look.scale * factor, 1, 5); if (look.scale === 1) Object.assign(look, { x: 0, y: 0 }); };
const slide = (event: PointerEvent) => { if (event.buttons & 1 && look.scale > 1) { look.x += event.movementX; look.y += event.movementY; } };
</script>

<template>
  <section v-if="photos.length" class="rong anh-noi-nay">
    <div class="dau-muc"><h2 class="de">Ảnh chụp nơi này</h2><p>Kéo ảnh đi chỗ khác, bấm để lật xem ai chụp.</p><button type="button" class="lien-ket" @click="lay">Xếp lại</button></div>
    <div ref="table" class="ban">
      <div v-for="(photo, index) in photos" :key="photo.file" class="tam" :class="{ cam: holding === index, lat: prints[index]!.back }" :style="{ left: `${prints[index]!.x * 100 * reach}%`, top: `${prints[index]!.y * 100}%`, zIndex: prints[index]!.order, '--xoay': `${prints[index]!.turn}deg` }" role="button" tabindex="0" :aria-label="`${photo.alt}. Bấm để lật`" @pointerdown="down($event, index)" @pointermove="move($event, index)" @pointerup="up(index)" @pointercancel="holding = null" @keydown.enter="prints[index]!.back = !prints[index]!.back">
        <div class="hai-mat">
          <div class="truoc"><img :src="`/anh/${photo.file}-nho.webp`" :alt="photo.alt" draggable="false" loading="lazy" width="800" height="560" :style="{ objectPosition: `${photo.focus ?? 50}% 50%` }"><p>{{ photo.alt }}</p><button type="button" class="xem-lon" :aria-label="`Xem lớn ${photo.alt}`" @click="show(index)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6" /></svg></button></div>
          <div class="sau"><p class="tay">{{ photo.alt }}</p><p>Người chụp: {{ photo.artist }}</p><p>Giấy phép: <a v-if="photo.licenseUrl" :href="photo.licenseUrl" target="_blank" rel="noopener">{{ photo.license }}</a><template v-else>{{ photo.license }}</template></p><p><a :href="photo.page" target="_blank" rel="noopener">Ảnh gốc trên Wikimedia Commons</a></p></div>
        </div>
      </div>
    </div>
    <dialog ref="box" class="phong" :aria-label="shown?.alt" @close="large = null" @click.self="box?.close()" @keydown.left="turn(-1)" @keydown.right="turn(1)">
      <template v-if="shown">
        <img :key="shown.file" :src="`/anh/${shown.file}-lon.webp`" :alt="shown.alt" draggable="false" :class="{ dang: look.scale > 1 }" :style="{ transform: `translate(${look.x}px, ${look.y}px) scale(${look.scale})` }" @wheel.prevent="magnify($event.deltaY > 0 ? 0.88 : 1.14)" @pointermove="slide" @dblclick="magnify(look.scale > 1 ? 0.01 : 2.2)">
        <div class="thanh"><button type="button" aria-label="Ảnh trước" @click="turn(-1)">‹</button><p>{{ shown.alt }}</p><button type="button" aria-label="Nhỏ hơn" @click="magnify(0.7)">−</button><button type="button" aria-label="Lớn hơn" @click="magnify(1.43)">+</button><button type="button" aria-label="Ảnh sau" @click="turn(1)">›</button><button type="button" aria-label="Đóng" @click="box?.close()">×</button></div>
      </template>
    </dialog>
  </section>
</template>

<style scoped>
.anh-noi-nay { padding-block: 0.6rem 3rem; }
.dau-muc { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.4rem 1.4rem; }
.dau-muc .de { margin: 0; }
.dau-muc .lien-ket { margin-left: auto; }
.ban { position: relative; height: 470px; margin-top: 1.2rem; }
.tam { position: absolute; width: min(33%, 390px); perspective: 1200px; cursor: grab; touch-action: pan-y; user-select: none; transform: rotate(var(--xoay)); transition: transform 0.35s cubic-bezier(0.3, 1.5, 0.5, 1); }
.tam.cam { cursor: grabbing; transform: rotate(var(--xoay)) scale(1.05); transition-duration: 0.12s; }
.hai-mat { position: relative; transform-style: preserve-3d; transition: transform 0.65s cubic-bezier(0.3, 1.2, 0.4, 1); }
.lat .hai-mat { transform: rotateY(180deg); }
.truoc, .sau { padding: 12px 12px 0; border-radius: 4px; background: #fffdf7; box-shadow: 0 1px 2px rgb(35 41 47 / 0.3), 0 18px 30px -16px rgb(35 41 47 / 0.65); backface-visibility: hidden; }
.cam .truoc, .cam .sau { box-shadow: 0 1px 2px rgb(35 41 47 / 0.3), 0 36px 44px -20px rgb(35 41 47 / 0.6); }
.truoc img { width: 100%; aspect-ratio: 4 / 3; border-radius: 2px; object-fit: cover; pointer-events: none; }
.truoc p { padding: 0.55rem 0.2rem 0.7rem; font: 400 1.45rem/1.15 var(--tay); }
.sau { position: absolute; inset: 0; display: grid; align-content: center; gap: 0.5rem; padding: 1.4rem 1.6rem; transform: rotateY(180deg); overflow-wrap: anywhere; }
.sau .tay { font: 400 1.7rem/1.2 var(--tay); }
.xem-lon { position: absolute; top: 20px; right: 20px; display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 50%; background: rgb(255 255 255 / 0.9); color: var(--nhua); cursor: pointer; transition: transform 0.18s; }
.xem-lon:hover { transform: scale(1.12); }
svg { width: 20px; height: 20px; fill: none; stroke: currentcolor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.phong { width: 100vw; max-width: none; height: 100vh; max-height: none; margin: 0; padding: 0; border: 0; overflow: hidden; background: rgb(11 16 22 / 0.95); color: #fff; }
.phong[open] { display: grid; grid-template-rows: minmax(0, 1fr) auto; place-items: center; }
.phong img { max-width: 94vw; max-height: 100%; object-fit: contain; transition: transform 0.12s; }
.phong img.dang { cursor: grab; }
.thanh { position: relative; z-index: 1; display: flex; align-items: center; gap: 0.5rem; width: 100%; padding: 0.7rem max(1rem, (100vw - 1180px) / 2); background: rgb(11 16 22 / 0.7); }
.thanh p { flex: 1; font: 400 1.5rem/1.2 var(--tay); }
.thanh button { width: 44px; height: 44px; border: 0; border-radius: 50%; background: rgb(255 255 255 / 0.14); color: #fff; font: 700 1.6rem/1 var(--hep); cursor: pointer; }
.thanh button:hover { background: var(--moc); }
@media (max-width: 860px) { .ban { height: 400px; } .tam { width: 58%; } }
</style>
