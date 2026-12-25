<script setup lang="ts">
import { ISLANDS, MAP, type Point, inlandPath, landPath, project, smoothPath } from '@didau/rules';

interface Pin {
  id: string;
  label: string;
  at: Point;
  muted?: boolean;
}

const props = withDefaults(defineProps<{ pins?: Pin[]; active?: string | null; route?: Point[]; stops?: string[]; box?: string }>(), { pins: () => [], active: null, route: () => [], stops: () => [], box: `0 0 ${MAP.width} ${MAP.height}` });
const emit = defineEmits<{ pick: [id: string] }>();

const land = landPath();
const inland = inlandPath();
const places = ISLANDS.map((island) => {
  const dots = (island.dots ?? [island.at!]).map(project);
  const x = dots.reduce((sum, dot) => sum + dot[0], 0) / dots.length;
  return { ...island, dots, x, y: Math.max(...dots.map((dot) => dot[1])) + (island.r ?? 4) + 15 };
});
const line = computed(() => (props.route.length > 1 ? smoothPath(props.route.map(project)) : ''));
// phóng càng gần thì chữ và chấm càng phải nhỏ theo, để trên màn hình luôn cùng một cỡ
const z = computed(() => (props.stops.length ? Number(props.box.split(' ')[2]) / 250 : 1));
/** Nhãn điểm dừng: chỗ nào sát nhau thì lật sang trái, vẫn đè thì dời xuống; quay lại nơi cũ thì không ghi nữa. */
const marks = computed(() => {
  const k = z.value;
  const placed: { x: number; y: number; w: number; text: string }[] = [];
  return props.route.map((point, index) => {
    const [x, y] = project(point);
    const text = props.stops[index] ?? '';
    if (!text || placed.some((item) => item.text === text)) return { x, y, text: '', tx: 0, ty: 0 };
    const w = text.length * 6.6 * k;
    const free = (tx: number, ty: number) => !placed.some((item) => Math.abs(item.y - ty) < 15 * k && tx < item.x + item.w && item.x < tx + w);
    const spots: [number, number][] = [[x + 10 * k, y + 5 * k], [x - 10 * k - w, y + 5 * k], [x + 10 * k, y + 21 * k], [x - 10 * k - w, y + 21 * k], [x + 10 * k, y - 11 * k]];
    const [tx, ty] = spots.find(([left, top]) => free(left, top)) ?? spots[0]!;
    placed.push({ x: tx, y: ty, w, text });
    return { x, y, text, tx, ty };
  });
});
// mốc đang chọn vẽ sau cùng để nằm trên các mốc khác
const ordered = computed(() => [...props.pins].sort((a, b) => Number(a.id === props.active) - Number(b.id === props.active)).map((pin) => ({ ...pin, xy: project(pin.at) })));
</script>

<template>
  <svg :viewBox="box" class="map" role="group" aria-label="Bản đồ Việt Nam" :style="{ '--z': z }">
    <path :d="land" class="shore" />
    <path v-if="stops.length" :d="inland" class="inland" />
    <path :d="land" class="land" />
    <g v-for="island in places" :key="island.name" class="island">
      <circle v-for="(dot, index) in island.dots" :key="index" :cx="dot[0]" :cy="dot[1]" :r="island.r ?? 3.4" />
      <text v-if="island.label" :x="island.x" :y="island.y">{{ island.name }}</text>
    </g>
    <path v-if="line" :key="line" :d="line" class="route" pathLength="1" />
    <g v-if="line && stops.length" :key="`xe${line}`" class="xe" :style="{ offsetPath: `path('${line}')` }" aria-hidden="true"><g :transform="`scale(${z})`"><rect x="-10" y="-6" width="20" height="12" rx="3" /><path d="M3 -6h4a3 3 0 0 1 3 3v6a3 3 0 0 1 -3 3h-4z" /></g></g>
    <g v-for="(mark, index) in marks" :key="`s${index}`" class="stop"><circle :cx="mark.x" :cy="mark.y" :r="5 * z" /></g>
    <g v-for="(mark, index) in marks" :key="`n${index}`" class="stop"><text v-if="mark.text" :x="mark.tx" :y="mark.ty">{{ mark.text }}</text></g>
    <g
      v-for="pin in ordered"
      :key="pin.id"
      class="pin"
      :class="{ muted: pin.muted, active: pin.id === active }"
      :transform="`translate(${pin.xy[0]} ${pin.xy[1]})`"
      role="button"
      :tabindex="pin.muted ? -1 : 0"
      :aria-label="pin.label"
      :aria-pressed="pin.id === active"
      @click="emit('pick', pin.id)"
      @keydown.enter.space.prevent="emit('pick', pin.id)"
    >
      <circle r="17" class="hit" />
      <g class="stone">
        <path d="M-8 0V-15a8 8 0 0 1 16 0V0z" class="body" />
        <path d="M-8 -12V-15a8 8 0 0 1 16 0V-12z" class="cap" />
      </g>
      <text v-if="pin.id === active" x="15" y="-6" class="label">{{ pin.label }}</text>
    </g>
  </svg>
</template>

<style scoped>
.map { display: block; width: 100%; height: 100%; overflow: visible; }
.shore { fill: none; stroke: #c9ebef; stroke-width: calc(15px * var(--z)); stroke-linejoin: round; }
.inland { fill: #dbe5dd; }
.land { fill: var(--dat); stroke: #7a9b7f; stroke-width: calc(1.6px * var(--z)); }
.island circle { fill: var(--dat); stroke: #7a9b7f; stroke-width: 1.2; }
.island text { fill: var(--bien-dam); font: 700 16px var(--hep); text-anchor: middle; }
.route { fill: none; stroke: var(--moc); stroke-width: calc(4px * var(--z)); stroke-linecap: round; stroke-dasharray: 1; animation: ve 1.3s ease-out; }
@keyframes ve { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
.xe { animation: chay 7s 0.6s ease-in-out both; }
.xe rect { fill: var(--vach); stroke: var(--nhua); stroke-width: 1.6; }
.xe path { fill: var(--nhua); }
@keyframes chay { from { offset-distance: 0%; } to { offset-distance: 100%; } }
.stop circle { fill: #fff; stroke: var(--moc); stroke-width: calc(3px * var(--z)); }
.stop text { fill: var(--nhua); font: 700 13px var(--hep); font-size: calc(13px * var(--z)); paint-order: stroke; stroke: #fff; stroke-width: calc(4px * var(--z)); }
.pin { cursor: pointer; transition: opacity 0.25s; }
.pin.muted { opacity: 0.22; pointer-events: none; }
.hit { fill: transparent; }
.stone { transition: transform 0.2s cubic-bezier(0.3, 1.5, 0.5, 1); }
.pin:hover .stone, .pin:focus-visible .stone { transform: scale(1.35); }
.pin.active .stone { transform: scale(1.75); }
.pin:focus-visible { outline: none; }
.pin:focus-visible .hit { stroke: var(--nhua); stroke-width: 2; }
.body { fill: #fff; stroke: var(--nhua); stroke-width: 1.6; }
.cap { fill: var(--moc); stroke: var(--nhua); stroke-width: 1.6; }
.label { fill: var(--nhua); font: 700 21px var(--hep); paint-order: stroke; stroke: #fff; stroke-width: 6; stroke-linejoin: round; }
</style>
