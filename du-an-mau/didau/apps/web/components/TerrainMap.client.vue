<script setup lang="ts">
import { ISLANDS, type Leg, type Point } from '@didau/rules';
import type { Terrain, TerrainView } from '~/utils/terrain';

/** Bản đồ Việt Nam nổi, kéo để xoay, có nút phóng to và thanh giờ. Máy không vẽ được 3D thì lùi về bản đồ phẳng. */
interface Pin { id: string; label: string; at: Point; muted?: boolean; image?: string; note?: string; rank?: number }
const props = withDefaults(defineProps<{ pins?: Pin[]; active?: string | null; journey?: Leg[]; at?: number | null; replay?: { leg: number; key: number } | null; room?: number; caption?: boolean; view?: TerrainView | null; shift?: number; names?: boolean; clock?: boolean; hint?: string }>(), { pins: () => [], active: null, journey: () => [], at: null, replay: null, room: 0.8, view: null, shift: 0, names: false, hint: '' });
const emit = defineEmits<{ pick: [id: string]; night: [on: boolean]; leg: [index: number, done: boolean] }>();

const canvas = useTemplateRef<HTMLCanvasElement>('canvas');
const frame = useTemplateRef<HTMLElement>('frame');
const calm = usePreferredReducedMotion();
const failed = ref(false);
const ready = ref(false);
const hover = ref<string | null>(null);
const tags = new Map<string, HTMLElement>();
const tag = (id: string) => (element: unknown) => { if (element) tags.set(id, element as HTMLElement); else tags.delete(id); };
let terrain: Terrain | null = null;
const marks = computed(() => props.pins.map(({ id, at, muted, image, rank }) => ({ id, at, muted, rank, photo: Boolean(image) })));

/** Nơi dừng trên hành trình; nơi nào đã có cột mốc ghi tên thì không ghi lại. */
const stations = computed(() => [...new Set(props.journey.flatMap((leg, index) => (index ? [leg.to.name] : [leg.from.name, leg.to.name])))].filter((name) => !props.pins.some((pin) => !pin.image && pin.label === name)));
const story = ref({ leg: 0, done: false });
const told = (leg: number, done: boolean) => { story.value = { leg, done }; emit('leg', leg, done); };
const going = computed(() => (props.caption && !story.value.done ? props.journey[story.value.leg] : undefined));

const seen = useElementVisibility(frame);
const shown = useDocumentVisibility();
watch([seen, shown], () => terrain?.play(seen.value && shown.value === 'visible'));
useResizeObserver(frame, () => terrain?.resize());

/** Giờ trên thanh kéo và màu trời sau lưng bản đồ. */
const hour = ref(9);
const SKIES: [number, string, string][] = [[5, '#f6c9b8', '#d9b3c4'], [7, '#f7e6d2', '#bfe0df'], [9, '#d3eff0', '#9fdbe0'], [15, '#d3eff0', '#9fdbe0'], [17.5, '#ffd9a8', '#f2a184'], [18.7, '#8f7cb4', '#c98aa0'], [20, '#121d42', '#2a3d74'], [23, '#0c1433', '#1d2c5c']];
const sky = computed(() => {
  const next = Math.max(1, SKIES.findIndex(([from]) => from >= hour.value));
  const [low, high] = [SKIES[next - 1]!, SKIES[next]!];
  const part = Math.round(((hour.value - low[0]) / (high[0] - low[0])) * 100);
  return { '--troi-1': `color-mix(in oklab, ${high[1]} ${part}%, ${low[1]})`, '--troi-2': `color-mix(in oklab, ${high[2]} ${part}%, ${low[2]})` };
});
const night = computed(() => hour.value >= 18.9);
const spoken = computed(() => `${Math.floor(hour.value)} giờ${hour.value % 1 ? ' 30' : ''}, ${hour.value < 6.5 ? 'bình minh' : hour.value < 11 ? 'buổi sáng' : hour.value < 14 ? 'giữa trưa' : hour.value < 16.5 ? 'buổi chiều' : hour.value < 18.9 ? 'hoàng hôn' : 'phố lên đèn'}`);
watch(hour, (value) => terrain?.hour(value));
watch(night, (on) => emit('night', on));
const { pause: stopDay, resume: playDay, isActive: passing } = useIntervalFn(() => { hour.value = hour.value >= 23 ? 5 : hour.value + 0.5; }, 260, { immediate: false });

onMounted(async () => {
  try {
    const { createTerrain } = await import('~/utils/terrain');
    if (!canvas.value) return;
    const made = await createTerrain(canvas.value, tags, calm.value === 'reduce', told);
    if (!canvas.value) return made.dispose(); // khách đã sang trang khác trong lúc tải
    terrain = made;
  } catch {
    failed.value = true; // trình duyệt không có WebGL
    return;
  }
  terrain.resize();
  terrain.shift(props.shift);
  terrain.pins(marks.value);
  terrain.look(props.view);
  terrain.activate(props.active);
  terrain.travel(props.at);
  terrain.journey(props.journey, props.room);
  terrain.play(true);
  ready.value = true;
});
onBeforeUnmount(() => terrain?.dispose());

/** Một ngón hoặc chuột trái để xoay, chuột phải hay phím Shift để dời, hai ngón để phóng to. */
const touched = ref(false);
const dragging = ref(false);
const needle = ref(0);
const fingers = new Map<number, { x: number; y: number }>();
let gap = 0;
let moved = 0;
watch(marks, (pins) => terrain?.pins(pins));
watch(() => props.active, (id) => terrain?.activate(id));
watch(() => props.view, (view) => { terrain?.look(view); touched.value = false; });
watch(() => props.journey, (legs) => { story.value = { leg: 0, done: false }; terrain?.journey(legs, props.room); }, { flush: 'post' });
watch(() => props.at, (value) => terrain?.travel(value));
watch(() => props.replay, (again) => { if (again) { terrain?.replay(again.leg); terrain?.recenter(); touched.value = false; } });
watch(() => props.shift, (part) => terrain?.shift(part));

const down = (event: PointerEvent) => {
  fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (fingers.size === 1) moved = 0;
  gap = 0;
};
const move = (event: PointerEvent) => {
  const before = fingers.get(event.pointerId);
  if (!before) {
    hover.value = terrain?.nearest(event.clientX, event.clientY) ?? null;
    return;
  }
  const box = canvas.value!.getBoundingClientRect();
  const [x, y] = [(event.clientX - before.x) / box.width, (event.clientY - before.y) / box.height];
  moved += Math.hypot(event.clientX - before.x, event.clientY - before.y);
  fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (moved < 5) return;
  if (!dragging.value) {
    dragging.value = true;
    touched.value = true;
    hover.value = null;
    canvas.value!.setPointerCapture(event.pointerId);
  }
  if (fingers.size === 2) {
    const [a, b] = [...fingers.values()] as [{ x: number; y: number }, { x: number; y: number }];
    const now = Math.hypot(a.x - b.x, a.y - b.y);
    if (gap) terrain?.zoom(gap / now);
    gap = now;
  } else if (event.shiftKey || event.buttons & 2) terrain?.pan(x, y);
  else terrain?.turn(x * Math.min(1, box.width / 900 + 0.35), event.pointerType === 'touch' ? 0 : y);
};
const up = (event: PointerEvent) => {
  fingers.delete(event.pointerId);
  if (!fingers.size) setTimeout(() => { dragging.value = false; });
};
const click = (event: MouseEvent) => {
  if (dragging.value || moved >= 5) return;
  const id = terrain?.nearest(event.clientX, event.clientY);
  if (id) emit('pick', id);
};
const zoom = (factor: number) => { terrain?.zoom(factor); touched.value = true; };
const wheel = (event: WheelEvent) => {
  if (!event.ctrlKey && !event.metaKey) return; // lăn chuột thường vẫn là cuộn trang
  event.preventDefault();
  zoom(event.deltaY > 0 ? 1.12 : 0.89);
};
const back = () => { terrain?.recenter(); touched.value = false; };
useRafFn(() => { if (ready.value && seen.value) needle.value = Math.round(terrain?.bearing() ?? 0); }, { fpsLimit: 20 });
</script>

<template>
  <div ref="frame" class="noi" :class="{ ready, tay: hover, nam: dragging, 'troi-toi': night }" :style="clock ? { ...sky, background: 'linear-gradient(var(--troi-1), var(--troi-2))' } : undefined">
    <VietnamMap v-if="failed" :pins="pins" :active="active" :route="journey.flatMap((leg) => leg.path)" @pick="emit('pick', $event)" />
    <template v-else>
      <i v-if="clock" class="sao" aria-hidden="true" />
      <canvas ref="canvas" aria-hidden="true" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @pointerleave="hover = null" @click="click" @wheel="wheel" @contextmenu.prevent />
      <div class="ten-goi">
        <span v-for="island in ISLANDS.filter((item) => item.label && !item.at)" :key="island.name" :ref="tag(island.name)" class="dao">{{ island.name }}</span>
        <span v-for="name in stations" :key="`tram:${name}`" :ref="tag(`tram:${name}`)" class="tram" :class="{ goc: name === journey[0]?.from.name }" data-toi="0"><b>{{ name }}</b></span>
        <template v-for="pin in pins" :key="pin.id">
          <button v-if="pin.image" :ref="tag(pin.id)" type="button" class="ghim" data-kieu="cham" :tabindex="pin.muted ? -1 : 0" :class="{ chon: pin.id === active, re: pin.id === hover && pin.id !== active }" :aria-label="pin.label" @click="emit('pick', pin.id)" @focus="hover = pin.id" @blur="hover = null"><span class="tron"><img :src="pin.image" alt="" width="64" height="64"></span><b>{{ pin.label }}</b><span v-if="pin.id === hover && pin.id !== active" class="the"><img :src="pin.image" alt="" width="220" height="130"><strong>{{ pin.label }}</strong><small v-if="pin.note">{{ pin.note }}</small></span></button>
          <button v-else :ref="tag(pin.id)" type="button" class="nhan-moc" :tabindex="pin.muted ? -1 : 0" :class="{ hien: pin.id === active || pin.id === hover || (names && !pin.muted) }" @click="emit('pick', pin.id)" @focus="hover = pin.id" @blur="hover = null">{{ pin.label }}</button>
        </template>
      </div>
      <Transition name="chang" mode="out-in"><p v-if="going" :key="story.leg" class="chang" aria-live="polite"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="RIDE_SIGNS[going.mode]" /></svg><span><small>{{ going.label }}</small>{{ going.from.name }} đến {{ going.to.name }}</span></p></Transition>
      <div class="tay-lai" role="group" aria-label="Điều khiển bản đồ">
        <p v-if="hint && !touched" class="meo">{{ hint }}</p>
        <button type="button" aria-label="Phóng to" @click="zoom(0.7)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button>
        <button type="button" aria-label="Thu nhỏ" @click="zoom(1.43)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg></button>
        <button type="button" class="la-ban" :class="{ lech: touched }" aria-label="Quay lại góc nhìn ban đầu" @click="back"><svg viewBox="0 0 24 24" aria-hidden="true" :style="{ rotate: `${needle}deg` }"><path d="M12 3l3.500 9h-7z" class="bac" /><path d="M12 21l3.500-9h-7z" class="nam-cham" /></svg></button>
      </div>
      <div v-if="clock" class="gio-giac">
        <button type="button" :aria-label="passing ? 'Dừng' : 'Cho một ngày trôi qua'" :aria-pressed="passing" @click="passing ? stopDay() : playDay()"><svg viewBox="0 0 24 24" aria-hidden="true"><path v-if="passing" d="M8 5v14M16 5v14" /><path v-else d="M8 5l11 7-11 7z" class="dac" /></svg></button>
        <label><span class="an-chu">Giờ trong ngày</span><input v-model.number="hour" type="range" min="5" max="23" step="0.5" :aria-valuetext="spoken" @pointerdown="stopDay()"></label>
        <output>{{ spoken }}</output>
      </div>
    </template>
  </div>
</template>

<style scoped>
.noi { position: relative; overflow: hidden; container-type: inline-size; }
canvas { position: relative; display: block; width: 100%; height: 100%; opacity: 0; transition: opacity 0.7s; cursor: grab; touch-action: pan-y; }
.ready canvas { opacity: 1; }
.tay canvas { cursor: pointer; }
.nam canvas { cursor: grabbing; }
.sao { position: absolute; inset: 0 0 45%; background: radial-gradient(circle at 40px 60px, #fff 1.2px, transparent 1.8px) 0 0 / 210px 190px, radial-gradient(circle at 130px 110px, #ffe9b8 1.5px, transparent 2.1px) 0 0 / 270px 230px; opacity: 0; transition: opacity 1s; }
.troi-toi .sao { opacity: 0.9; }
.ten-goi { position: absolute; inset: 0; pointer-events: none; }
.ten-goi > * { position: absolute; top: 0; left: 0; white-space: nowrap; }
.dao { color: #0b5468; font: 700 0.95rem/1 var(--hep); text-shadow: 0 0 6px #dff5f5, 0 0 6px #dff5f5; }
.troi-toi .dao { color: #dfe8ff; text-shadow: 0 0 6px #14204a, 0 0 6px #14204a; }
.nhan-moc { padding: 0.32rem 0.65rem; border: 0; border-radius: 5px; background: var(--nhua); color: #fff; font: 700 1rem/1.1 var(--hep); opacity: 0; transition: opacity 0.18s; pointer-events: none; }
.nhan-moc::after { content: ''; position: absolute; top: 100%; left: 50%; margin-left: -5px; border: 5px solid transparent; border-top-color: var(--nhua); }
.nhan-moc.hien { opacity: 1; }
/* ghim ảnh: mũi nhọn chạm đúng nơi, tên viết dưới; hết chỗ thì chỉ còn một chấm */
.ghim { width: 0; height: 0; padding: 0; border: 0; background: none; color: #16303a; pointer-events: none; }
.ghim::before { content: ''; position: absolute; top: -6px; left: -6px; width: 12px; height: 12px; border: 2.5px solid #fff; border-radius: 50%; background: var(--moc); box-shadow: 0 1px 4px rgb(11 40 50 / 0.55); transition: scale 0.2s; }
.tron { position: absolute; bottom: 12px; left: -30px; width: 60px; height: 60px; border: 3px solid #fff; border-radius: 50%; background: #fff; box-shadow: 0 8px 16px -6px rgb(11 40 50 / 0.75); transform: scale(0); transform-origin: 50% calc(100% + 10px); transition: transform 0.35s cubic-bezier(0.3, 1.5, 0.5, 1); }
.tron::after { content: ''; position: absolute; z-index: -1; bottom: -9px; left: 50%; width: 14px; height: 14px; margin-left: -7px; background: #fff; rotate: 45deg; }
.tron img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.ghim b { position: absolute; top: 6px; left: 0; font: 700 1.02rem/1.1 var(--hep); opacity: 0; translate: -50% 0; transition: opacity 0.2s; text-shadow: 0 0 3px #fff, 0 0 3px #fff, 0 0 6px #fff, 0 0 10px #fff; }
.ghim[data-kieu='anh'] { z-index: 2; }
.ghim[data-kieu='anh'] .tron { transform: none; }
.ghim[data-kieu='anh'] b { opacity: 1; }
.ghim[data-kieu='anh']::before { scale: 0.6; }
.ghim[data-kieu='mo']::before { background: #8fa3a8; opacity: 0.55; scale: 0.6; }
/* đang kể một chuyến: nơi khác thành chấm trắng nhỏ, vẫn bấm được */
.ghim[data-kieu='xa']::before { width: 9px; height: 9px; margin: 1.5px; border: 0; background: #fff; opacity: 0.85; }
.ghim[data-kieu='an'] { visibility: hidden !important; }
.ghim[data-kieu='xa'] .tron, .ghim[data-kieu='an'] .tron { transform: scale(0) !important; }
/* biển chỉ đường ở từng nơi dừng, bật lên khi xe tới */
.tram { z-index: 4; width: 0; height: 0; }
.tram::before { content: ''; position: absolute; top: -6px; left: -6px; width: 12px; height: 12px; border: 3px solid #fff; border-radius: 50%; background: #9fb0b5; box-shadow: 0 1px 5px rgb(11 40 50 / 0.6); transition: background 0.2s, opacity 0.25s, scale 0.45s cubic-bezier(0.3, 2.2, 0.5, 1); scale: 0.72; }
.tram[data-che='1']::before { opacity: 0; }
.tram::after { content: ''; position: absolute; top: -7px; left: -7px; width: 14px; height: 14px; border: 2px solid var(--moc); border-radius: 50%; opacity: 0; }
.tram[data-toi='1']::before { background: var(--moc); scale: 1.1; }
.tram[data-toi='1']::after { animation: lan-toa 0.9s ease-out; }
@keyframes lan-toa { from { opacity: 0.9; scale: 0.6; } to { opacity: 0; scale: 4.6; } }
.tram b { position: absolute; padding: 0.24rem 0.5rem; border-radius: 5px; background: var(--bien-dam); color: #fff; box-shadow: 0 4px 10px -3px rgb(11 40 50 / 0.7); font: 700 0.98rem/1 var(--hep); opacity: 0; transform: scale(0.4); transition: transform 0.4s cubic-bezier(0.3, 1.7, 0.5, 1), opacity 0.15s; }
.tram[data-toi='1'] b, .tram[data-toi='2'] b { opacity: 1; transform: none; }
.tram[data-toi='2'] b { background: #fff; color: var(--nhua); }
.tram[data-ben='an'] b { opacity: 0; }
.tram[data-ben='phai'] b { top: -12px; left: 12px; transform-origin: 0 50%; }
.tram[data-ben='trai'] b { top: -12px; right: 12px; transform-origin: 100% 50%; }
.tram[data-ben='duoi'] b { top: 11px; left: 0; translate: -50% 0; transform-origin: 50% 0; }
.tram[data-ben='tren'] b { bottom: 11px; left: 0; translate: -50% 0; transform-origin: 50% 100%; }
.tram.goc::before { background: var(--nhua) !important; }
.tram.goc b { background: var(--nhua); }
.chang { position: absolute; z-index: 4; top: 1rem; left: 1rem; display: flex; align-items: center; gap: 0.7rem; max-width: calc(100% - 2rem); padding: 0.45rem 1rem 0.45rem 0.5rem; border-radius: 26px; background: #fff; box-shadow: 0 8px 20px -8px rgb(35 41 47 / 0.6); color: var(--nhua); font: 700 1.08rem/1.15 var(--hep); }
.chang svg { flex: none; box-sizing: border-box; width: 36px; height: 36px; padding: 7px; border-radius: 50%; background: var(--moc); color: #fff; stroke-width: 2; }
.chang small { display: block; color: var(--nhua-nhat); font: 400 0.9rem/1.2 Lato, sans-serif; }
.chang-enter-active { transition: transform 0.35s cubic-bezier(0.2, 1.2, 0.4, 1), opacity 0.2s; }
.chang-leave-active { transition: transform 0.14s, opacity 0.14s; }
.chang-enter-from { transform: translateY(14px); opacity: 0; }
.chang-leave-to { transform: translateY(-10px); opacity: 0; }
.ghim.re { z-index: 6; }
.ghim.re::before { scale: 1.35; }
.ghim.chon { z-index: 5; }
.ghim.chon .tron { border-color: var(--moc); transform: scale(1.22); }
.ghim.chon .tron::after { background: var(--moc); }
.the { position: absolute; bottom: 16px; left: -106px; display: grid; gap: 0.25rem; width: 212px; padding: 6px 6px 0.6rem; border-radius: 12px; background: #fff; color: var(--nhua); text-align: left; white-space: normal; box-shadow: 0 18px 34px -14px rgb(11 60 75 / 0.75); animation: mo-the 0.2s cubic-bezier(0.3, 1.3, 0.5, 1); }
@keyframes mo-the { from { transform: translateY(8px) scale(0.92); opacity: 0; } }
.the img { width: 100%; height: 112px; border-radius: 8px; object-fit: cover; }
.the strong, .the small { padding-inline: 0.4rem; }
.the strong { font: 700 1.15rem/1.15 var(--hep); }
.the small { color: var(--nhua-nhat); font: 400 0.92rem/1.3 Lato, sans-serif; }
.troi-toi .ghim { color: #fff; }
.troi-toi .ghim b { text-shadow: 0 0 4px #0c1433, 0 0 6px #0c1433, 0 0 10px #0c1433; }
.troi-toi .the { color: var(--nhua); }
@container (max-width: 619px) { .tron { left: -22px; width: 44px; height: 44px; } .ghim b { font-size: 0.9rem; } }
.tay-lai { position: absolute; z-index: 3; right: 1rem; bottom: var(--day-dieu-khien, 1rem); display: grid; gap: 6px; justify-items: end; }
.tay-lai button, .gio-giac button { display: grid; place-items: center; width: 42px; height: 42px; padding: 0; border: 0; border-radius: 50%; background: #fff; color: var(--nhua); box-shadow: 0 4px 14px -4px rgb(35 41 47 / 0.55); cursor: pointer; transition: transform 0.15s, background 0.15s; }
.tay-lai button:hover, .gio-giac button:hover { background: var(--vach); }
.tay-lai button:active, .gio-giac button:active { transform: scale(0.9); }
svg { width: 22px; height: 22px; fill: none; stroke: currentcolor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.la-ban svg { width: 28px; height: 28px; stroke: none; }
.bac { fill: var(--moc); }
.nam-cham { fill: #9aa7ae; }
.tay-lai .lech { outline: 2px solid var(--moc); }
.dac { fill: currentcolor; }
.meo { position: absolute; right: 54px; bottom: 6px; width: max-content; padding: 0.45rem 0.9rem; border-radius: 18px; background: rgb(35 41 47 / 0.82); color: #fff; font: 700 1rem/1.2 var(--hep); pointer-events: none; }
.gio-giac { position: absolute; z-index: 3; bottom: var(--day-dieu-khien, 1rem); left: var(--trai-gio, 1rem); display: flex; align-items: center; gap: 0.7rem; padding: 6px 1rem 6px 6px; border-radius: 30px; background: rgb(255 255 255 / 0.92); box-shadow: 0 6px 20px -8px rgb(35 41 47 / 0.6); }
.gio-giac button { width: 36px; height: 36px; background: var(--nhua); color: #fff; box-shadow: none; }
.gio-giac button:hover { color: var(--nhua); }
.gio-giac label { display: block; }
.gio-giac input { width: 190px; height: 14px; margin: 0; padding: 0; border: 0; border-radius: 7px; background: linear-gradient(90deg, #f09a86, #ffe3a3 14%, #8fd8e6 26%, #8fd8e6 55%, #ff9a52 70%, #6a4c8c 78%, #16224f 86%); appearance: none; cursor: ew-resize; }
.gio-giac input::-webkit-slider-thumb { width: 24px; height: 24px; border: 4px solid #fff; border-radius: 50%; background: var(--vach); box-shadow: 0 2px 6px rgb(0 0 0 / 0.45); appearance: none; }
.gio-giac input::-moz-range-thumb { width: 18px; height: 18px; border: 4px solid #fff; border-radius: 50%; background: var(--vach); }
.gio-giac output { min-width: 11.5rem; color: var(--nhua); font: 700 1.05rem/1.1 var(--hep); }
@container (max-width: 760px) { .gio-giac output, .meo { display: none; } .gio-giac { padding-right: 0.8rem; } }
</style>
