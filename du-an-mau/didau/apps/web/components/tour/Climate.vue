<script setup lang="ts">
/** Mười hai tháng: thanh dài là khoảng nhiệt độ trong ngày, giọt nước là mức mưa, mũ đỏ là tháng nên đi. */
const props = defineProps<{ slug: string; weather: { low: number; high: number; rain: number }[]; month?: number }>();
const RAIN = ['Khô ráo', 'Có mưa', 'Mưa nhiều', 'Mưa rất nhiều'];
const seasons = computed(() => placeOf(props.slug).seasons);
const good = (month: number) => seasons.value.some(([months]) => months.includes(month));
const picked = ref<number | null>(null);
const shown = computed(() => picked.value ?? props.month ?? new Date().getMonth() + 1);
const now = computed(() => props.weather[shown.value - 1]!);
const FLOOR = 0;
const TOP = 40;
const y = (degree: number) => `${((degree - FLOOR) / (TOP - FLOOR)) * 100}%`;
/** 3, 4, 5, 9 thành "3 đến 5, 9" */
const spell = (months: number[]) => {
  const runs: number[][] = [];
  for (const month of [...months].sort((a, b) => a - b)) {
    if (runs.at(-1)?.at(-1) === month - 1) runs.at(-1)!.push(month);
    else runs.push([month]);
  }
  return runs.map((run) => (run.length > 2 ? `${run[0]} đến ${run.at(-1)}` : run.join(', '))).join(', ');
};
</script>

<template>
  <div class="bang khi-hau">
    <div class="doc-so">
      <p class="hep">Tháng {{ shown }}<small v-if="picked === null && month">tháng bạn đang chọn</small></p>
      <p class="lon-so hep so">{{ now.low }}° đến {{ now.high }}°</p>
      <p>{{ RAIN[now.rain] }}{{ good(shown) ? ', tháng nên đi' : '' }}</p>
    </div>
    <div class="ve" @pointerleave="picked = null">
      <div class="luoi-do" aria-hidden="true"><i v-for="degree in [10, 20, 30]" :key="degree" :style="{ bottom: y(degree) }"><span>{{ degree }}°</span></i></div>
      <button v-for="(item, index) in weather" :key="index" type="button" class="thang" :class="{ nay: index + 1 === shown, tot: good(index + 1) }" :aria-label="`Tháng ${index + 1}: ${item.low} đến ${item.high} độ, ${RAIN[item.rain]!.toLowerCase()}`" @pointerenter="picked = index + 1" @focus="picked = index + 1" @blur="picked = null">
        <span class="cot"><i :style="{ bottom: y(item.low), height: `calc(${y(item.high)} - ${y(item.low)})` }" /></span>
        <span class="mua"><i v-for="drop in 3" :key="drop" :class="{ co: drop <= item.rain }" /></span>
        <b class="hep">{{ index + 1 }}</b>
      </button>
    </div>
    <ul v-if="seasons.length" class="mua-dep"><li v-for="[months, why] in seasons" :key="why"><b class="hep">Tháng {{ spell(months) }}</b>{{ why }}.</li></ul>
    <p class="mo chu-thich">Cột là nhiệt độ thấp nhất và cao nhất trong ngày, giọt nước là mức mưa. Số liệu gần đúng, để bạn liệu quần áo.</p>
  </div>
</template>

<style scoped>
.khi-hau { display: grid; grid-template-columns: 190px minmax(0, 1fr); gap: 1.2rem 2rem; align-items: center; padding: 1.6rem 1.8rem; border-radius: 16px; }
.doc-so .hep { font-size: 1.35rem; }
.doc-so small { display: block; color: var(--nhua-nhat); font: 400 0.95rem/1.3 Lato, sans-serif; }
.doc-so .lon-so { margin-block: 0.4rem 0.2rem; font-size: 2.3rem; line-height: 1.1; }
.ve { position: relative; display: grid; grid-template-columns: repeat(12, 1fr); padding-left: 30px; }
.luoi-do { position: absolute; inset: 0 0 auto; height: 168px; pointer-events: none; }
.luoi-do i { position: absolute; right: 0; left: 30px; height: 1px; background: #e6ebee; }
.luoi-do span { position: absolute; left: -30px; transform: translateY(-50%); color: var(--nhua-nhat); font: 400 0.85rem/1 Lato, sans-serif; }
.thang { position: relative; display: grid; justify-items: center; gap: 0.5rem; padding: 0; border: 0; background: none; color: var(--nhua-nhat); cursor: pointer; }
.cot { position: relative; width: 100%; height: 168px; }
.cot i { position: absolute; left: 50%; width: 16px; border-radius: 8px; background: color-mix(in srgb, var(--sac) 38%, #fff); transform: translateX(-50%); transition: background 0.2s, width 0.2s; }
.tot .cot i { background: var(--sac); }
.nay .cot { border-radius: 8px; background: var(--nen); }
.nay .cot i { width: 22px; border-radius: 11px; }
.mua { display: flex; gap: 2px; height: 9px; }
.mua i { width: 6px; height: 9px; border-radius: 50% 50% 50% 50% / 68% 68% 38% 38%; background: #e1e8eb; }
.mua .co { background: #2f7fa6; }
.thang b { display: grid; place-items: end center; width: 30px; height: 34px; padding-bottom: 4px; border: 2px solid transparent; border-radius: 15px 15px 3px 3px; font-size: 1.05rem; line-height: 1; }
.tot b { border-color: var(--nhua); background: linear-gradient(var(--moc) 34%, #fff 34%); color: var(--nhua); }
.mua-dep { display: grid; grid-column: 1 / -1; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 0.5rem 2rem; margin: 0; padding: 1rem 0 0; border-top: 1px solid var(--vien); list-style: none; }
.mua-dep b { display: block; font-size: 1.15rem; }
.chu-thich { grid-column: 1 / -1; font-size: 0.95rem; }
@media (max-width: 620px) { .khi-hau { grid-template-columns: minmax(0, 1fr); padding: 1.2rem 1rem; } .cot i { width: 11px; } .nay .cot i { width: 15px; } .thang b { width: 24px; font-size: 0.95rem; } .mua { gap: 1px; } .mua i { width: 5px; } }
</style>
