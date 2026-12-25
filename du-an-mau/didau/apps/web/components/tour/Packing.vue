<script setup lang="ts">
/** Xếp ba lô: kéo từng món thả vào, hoặc bấm cho nó tự bay. Nhớ trên máy khách; bấm món trong ba lô để lấy ra. */
const props = defineProps<{ slug: string; items: string[] }>();
const COMMON = ['Căn cước hoặc hộ chiếu bản gốc', 'Thuốc dùng hằng ngày', 'Sạc điện thoại', 'Bình nước riêng'];
const all = computed(() => [...props.items, ...COMMON.filter((item) => !props.items.some((own) => /căn cước/i.test(own) && /căn cước/i.test(item)))]);
const packed = useLocalStorage<string[]>(`xep-do-${props.slug}`, [], { initOnMounted: true });
const inside = computed(() => all.value.filter((item) => packed.value.includes(item)));
const left = computed(() => all.value.filter((item) => !packed.value.includes(item)));
const full = computed(() => inside.value.length / all.value.length);
const calm = usePreferredReducedMotion();
const bag = useTemplateRef<SVGElement>('bag');
const over = ref(false);
const gulp = ref(0);

const drag = reactive({ item: '', x: 0, y: 0 });
let start = { x: 0, y: 0 };
let way = 0;
const onBag = (x: number, y: number) => { const box = bag.value!.getBoundingClientRect(); return x > box.left - 20 && x < box.right + 20 && y > box.top - 20 && y < box.bottom + 20; };
const put = async (item: string, chip: HTMLElement) => {
  if (calm.value !== 'reduce') {
    const [from, to] = [chip.getBoundingClientRect(), bag.value!.getBoundingClientRect()];
    const ghost = chip.cloneNode(true) as HTMLElement;
    Object.assign(ghost.style, { position: 'fixed', zIndex: '80', top: `${from.top}px`, left: `${from.left}px`, width: `${from.width}px`, margin: '0', transform: 'none', pointerEvents: 'none' });
    document.body.append(ghost);
    chip.style.visibility = 'hidden';
    const [x, y] = [to.left + to.width / 2 - from.left - from.width / 2, to.top + to.height * 0.34 - from.top - from.height / 2];
    await ghost.animate([{ transform: 'none' }, { transform: `translate(${x * 0.6}px, ${y - 90}px) rotate(-8deg) scale(0.8)`, offset: 0.55 }, { transform: `translate(${x}px, ${y}px) rotate(6deg) scale(0.16)`, opacity: 0.4 }], { duration: 480, easing: 'cubic-bezier(0.4, 0.1, 0.5, 1)' }).finished;
    ghost.remove();
  }
  if (!packed.value.includes(item)) packed.value = [...packed.value, item];
  gulp.value += 1;
};
const take = (item: string) => { packed.value = packed.value.filter((other) => other !== item); };
const down = (event: PointerEvent, item: string) => {
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  start = { x: event.clientX, y: event.clientY };
  way = 0;
  Object.assign(drag, { item, x: 0, y: 0 });
};
const move = (event: PointerEvent) => {
  if (!drag.item) return;
  drag.x = event.clientX - start.x;
  drag.y = event.clientY - start.y;
  way = Math.max(way, Math.hypot(drag.x, drag.y));
  over.value = onBag(event.clientX, event.clientY);
};
const up = (event: PointerEvent) => {
  const { item } = drag;
  const dropped = way > 6 && onBag(event.clientX, event.clientY);
  const chip = event.currentTarget as HTMLElement;
  if (dropped) void put(item, chip);
  Object.assign(drag, { item: '', x: 0, y: 0 });
  over.value = false;
};
/** Bấm chuột, chạm hay phím Enter đều ra sự kiện click; kéo rồi thả thì bỏ qua. */
const click = (event: MouseEvent, item: string) => { if (way <= 6) void put(item, event.currentTarget as HTMLElement); way = 0; };
</script>

<template>
  <div class="xep">
    <div>
      <p class="hep dem">{{ left.length ? `Còn ${left.length} món chưa xếp` : 'Xong, đi thôi' }}</p>
      <TransitionGroup tag="ul" name="mon" class="mon" aria-label="Chưa xếp">
        <li v-for="item in left" :key="item"><button type="button" :class="{ cam: drag.item === item && (drag.x || drag.y) }" :style="drag.item === item ? { transform: `translate(${drag.x}px, ${drag.y}px) rotate(${Math.max(-8, Math.min(8, drag.x * 0.03))}deg)` } : undefined" @pointerdown="down($event, item)" @pointermove="move" @pointerup="up" @pointercancel="drag.item = ''" @click="click($event, item)">{{ item }}</button></li>
      </TransitionGroup>
    </div>
    <div class="ba-lo" :class="{ mo: over }">
      <svg ref="bag" :key="gulp" viewBox="0 0 160 190" role="img" :aria-label="`Đã xếp ${inside.length} trên ${all.length} món`" :class="{ nuot: gulp }">
        <defs><clipPath id="ba-lo"><path d="M28 74Q28 34 80 34T132 74V168Q132 180 120 180H40Q28 180 28 168Z" /></clipPath></defs>
        <path d="M56 40Q56 10 80 10T104 40" fill="none" stroke="var(--nhua)" stroke-width="9" stroke-linecap="round" />
        <path d="M30 96Q10 100 12 130V160Q12 170 24 170H34M130 96Q150 100 148 130V160Q148 170 136 170H126" fill="#fff" stroke="var(--nhua)" stroke-width="5" />
        <g clip-path="url(#ba-lo)"><rect x="20" y="30" width="120" height="156" fill="#fff" /><g class="day" :style="{ transform: `translateY(${(1 - full) * 150}px)` }"><path d="M-40 34q20 -10 40 0t40 0 40 0 40 0 40 0 40 0V200H-40Z" fill="var(--sac)" /></g></g>
        <path d="M28 74Q28 34 80 34T132 74V168Q132 180 120 180H40Q28 180 28 168Z" fill="none" stroke="var(--nhua)" stroke-width="6" />
        <rect x="46" y="112" width="68" height="46" rx="8" fill="none" stroke="var(--nhua)" stroke-width="5" /><path d="M46 126H114M80 120V134M52 66H108" stroke="var(--nhua)" stroke-width="5" stroke-linecap="round" />
      </svg>
      <p class="hep">{{ inside.length }} / {{ all.length }}</p>
      <ul v-if="inside.length" aria-label="Trong ba lô, bấm để lấy ra"><li v-for="item in inside" :key="item"><button type="button" @click="take(item)">{{ item }}<span aria-hidden="true">×</span></button></li></ul>
      <p v-else>Kéo món đồ thả vào đây</p>
    </div>
  </div>
</template>

<style scoped>
.xep { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 2.4rem; align-items: start; }
.dem { margin-bottom: 1rem; font-size: 1.35rem; }
ul { display: flex; flex-wrap: wrap; gap: 0.6rem; margin: 0; padding: 0; list-style: none; }
.mon { position: relative; min-height: 3rem; }
.mon button { position: relative; padding: 0.6rem 1rem; border: 0; border-radius: 10px; background: #fff; color: inherit; font: 400 1.0625rem/1.35 Lato, sans-serif; text-align: left; box-shadow: 0 1px 2px rgb(35 41 47 / 0.2), 0 8px 14px -10px rgb(35 41 47 / 0.5); cursor: grab; touch-action: none; transition: transform 0.28s cubic-bezier(0.3, 1.5, 0.5, 1), box-shadow 0.2s; }
.mon button:hover { transform: translateY(-3px); }
.mon button.cam { z-index: 30; box-shadow: 0 20px 28px -12px rgb(35 41 47 / 0.55); cursor: grabbing; transition: none; }
.mon-move { transition: transform 0.35s; }
.mon-leave-active { position: absolute; opacity: 0; }
.ba-lo { display: grid; justify-items: center; gap: 0.7rem; padding: 1.4rem; border: 3px dashed var(--vien); border-radius: 22px; text-align: center; transition: border-color 0.2s, background 0.2s; }
.ba-lo.mo { border-color: var(--sac); background: color-mix(in srgb, var(--sac) 14%, transparent); }
svg { width: 168px; height: auto; transition: transform 0.25s cubic-bezier(0.3, 1.8, 0.5, 1); }
.mo svg { transform: scale(1.09) rotate(-3deg); }
.nuot { animation: nuot 0.5s cubic-bezier(0.3, 1.5, 0.5, 1); }
@keyframes nuot { 30% { transform: scale(1.12, 0.88); } 60% { transform: scale(0.94, 1.08); } }
.day { transition: transform 0.7s cubic-bezier(0.3, 1.3, 0.5, 1); }
.ba-lo > .hep { font-size: 1.7rem; }
.ba-lo ul { justify-content: center; gap: 0.35rem; }
.ba-lo ul button { padding: 0.25rem 0.65rem; border: 0; border-radius: 14px; background: var(--sac); color: #fff; font: 400 0.95rem/1.3 Lato, sans-serif; cursor: pointer; }
.ba-lo ul button:hover { background: var(--nhua); }
.ba-lo ul span { margin-left: 0.4rem; }
@media (max-width: 760px) { .xep { grid-template-columns: minmax(0, 1fr); } .ba-lo { position: sticky; bottom: 0.6rem; grid-template-columns: 74px 1fr; padding: 0.7rem 1rem; background: var(--nen); } svg { width: 70px; } .ba-lo ul { grid-column: 1 / -1; max-height: 5.5rem; overflow-y: auto; } .mon button { touch-action: pan-y; } }
</style>
