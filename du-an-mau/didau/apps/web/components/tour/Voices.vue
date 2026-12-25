<script setup lang="ts">
import type { TourDetail } from '~/utils/types';

/** Khách kể lại: điểm trung bình, phân bố sao và bưu thiếp. */
const props = defineProps<{ tour: TourDetail }>();
const most = computed(() => Math.max(1, ...props.tour.stars));
</script>

<template>
  <section id="danh-gia" class="khach-ke">
    <svg class="mep-tren" viewBox="0 0 1600 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 -1H1601V40C1380 96 1120 4 800 46S220 92 0 34Z" fill="var(--nen)" /></svg>
    <div class="rong trong">
      <div class="diem">
        <h2 class="de">Khách đã đi</h2>
        <p class="so-lon so">{{ tour.rating.average.toFixed(1) }}</p>
        <p>trên 5, từ {{ tour.rating.count }} đánh giá của khách đã đi xong</p>
        <ul><li v-for="(count, index) in tour.stars" :key="index" :aria-label="`${5 - index} sao: ${count} lượt`"><span class="hep">{{ 5 - index }} sao</span><i><b :style="{ width: `${(count / most) * 100}%` }" /></i><span class="so">{{ count }}</span></li></ul>
      </div>
      <div class="thiep-khach"><div v-for="(review, index) in tour.reviews.slice(0, 6)" :key="index"><PostCard :text="review.comment" :name="review.name" :slug="tour.slug" :title="`Chấm ${review.rating} trên 5`" :turn="[-1.4, 1.1, -0.7][index % 3]" /><p v-if="review.answer" class="dap"><b class="hep">Đi Đâu trả lời</b>{{ review.answer }}</p></div></div>
    </div>
    <svg class="mep-duoi" viewBox="0 0 1600 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 91H1601V38C1360 -4 1100 88 780 50S230 4 0 52Z" fill="var(--nen)" /></svg>
  </section>
</template>

<style scoped>
.khach-ke { position: relative; margin-top: 3rem; padding-block: 8rem 8.5rem; background: radial-gradient(circle at 82% 10%, color-mix(in srgb, var(--sac) 55%, var(--bong)), var(--bong) 62%); color: #fff; }
.mep-tren, .mep-duoi { position: absolute; left: 0; width: 100%; height: 70px; }
.mep-tren { top: -1px; }
.mep-duoi { bottom: -1px; }
.trong { display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 3.5rem; align-items: start; }
.so-lon { margin-top: 1rem; font: 400 6.5rem/1 var(--ap); }
ul { display: grid; gap: 0.45rem; margin: 1.4rem 0 0; padding: 0; list-style: none; }
li { display: grid; grid-template-columns: 3.4rem 1fr 1.6rem; gap: 0.7rem; align-items: center; }
li i { height: 10px; border-radius: 5px; background: rgb(255 255 255 / 0.2); }
li b { display: block; height: 100%; border-radius: 5px; background: var(--vach); }
.dap { margin: 1.1rem 0 0 1.4rem; padding-left: 1rem; border-left: 3px solid var(--vach); line-height: 1.5; }
.dap b { display: block; }
.thiep-khach { display: grid; align-items: start; grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr)); gap: 1.8rem; }
@media (max-width: 900px) { .trong { grid-template-columns: minmax(0, 1fr); gap: 2rem; } }
</style>
