<script setup lang="ts">
import { REGIONS } from '@didau/rules';
import type { GuideCard, Region } from '~/utils/types';

definePageMeta({ hero: 'toi' });
useHead({ title: 'Người dẫn đoàn' });
const { data } = await useLoad<GuideCard[]>('nguoi-dan', '/guides');
const region = ref<Region | ''>('');
const shown = computed(() => (data.value ?? []).filter((guide) => !region.value || guide.region === region.value));
const total = computed(() => (data.value ?? []).reduce((sum, guide) => sum + guide.trips, 0));
</script>

<template>
  <ScenePage slug="hoang-su-phi" kind="chia" title="Người dẫn đoàn" :lead="data ? `${data.length} người, ${total} chuyến đã đi xong. Phần lớn dẫn đúng vùng mình lớn lên.` : undefined">
    <div class="hang loc-vung" role="group" aria-label="Chọn vùng"><button type="button" class="the" :aria-pressed="region === ''" @click="region = ''">Tất cả</button><button v-for="(label, key) in REGIONS" :key="key" type="button" class="the" :aria-pressed="region === key" @click="region = key">{{ label }}</button></div>
    <TransitionGroup tag="ul" name="xep" class="doi">
      <li v-for="guide in shown" :key="guide.slug">
        <NuxtLink :to="`/nguoi-dan/${guide.slug}`">
          <GuideFace :name="guide.name" :slug="guide.tours[0]?.slug" />
          <div><h2>{{ guide.name }}</h2><p>{{ guide.bio }}</p><p class="mo so">{{ guide.trips }} chuyến, {{ guide.guests }} lượt khách</p></div>
        </NuxtLink>
        <p v-if="guide.tours.length" class="hay-dan">Hay dẫn: <template v-for="(tour, index) in guide.tours" :key="tour.slug"><template v-if="index">, </template><NuxtLink :to="`/tour/${tour.slug}`">{{ tour.title }}</NuxtLink></template></p>
      </li>
    </TransitionGroup>
    <section class="cach">
      <h2 class="de">Trước khi được dẫn một mình</h2>
      <ol><li><b class="hep">Đi theo ba chuyến</b><p>Người mới đi cùng người cũ, ghi lại từng việc phát sinh.</p></li><li><b class="hep">Học sơ cứu hai ngày</b><p>Say nắng, trật chân, dị ứng, đuối nước. Thi lại mỗi năm.</p></li><li><b class="hep">Dẫn thử, có người theo sau</b><p>Khách chấm điểm sau chuyến. Dưới 4 sao thì đi học lại.</p></li></ol>
    </section>
  </ScenePage>
</template>

<style scoped>
.loc-vung { margin-bottom: 2.4rem; }
.the { padding: 0.55rem 1.1rem; border: 0; border-radius: 8px; background: #fff; color: inherit; font: 700 1.1rem/1.1 var(--hep); cursor: pointer; }
.the[aria-pressed='true'] { background: var(--sac); color: #fff; }
.doi { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr)); gap: 1.4rem; margin: 0; padding: 0; list-style: none; }
.doi li { display: grid; align-content: start; gap: 0.9rem; padding: 1.3rem; border-radius: 16px; background: #fff; box-shadow: 0 20px 34px -30px rgb(35 41 47 / 0.8); transition: transform 0.3s cubic-bezier(0.3, 1.5, 0.5, 1); }
.doi li:hover { transform: translateY(-4px); }
.doi li > a { display: grid; grid-template-columns: 108px 1fr; gap: 1.1rem; align-items: center; text-decoration: none; }
.doi h2 { margin-bottom: 0.25rem; font-size: 1.5rem; }
.hay-dan { padding-top: 0.8rem; border-top: 1px dashed var(--vien); font-size: 0.98rem; }
.cach { margin-top: 4rem; }
.cach ol { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 1.8rem; margin: 1.3rem 0 0; padding: 0; list-style: none; counter-reset: buoc; }
.cach li { counter-increment: buoc; padding-top: 1rem; border-top: 5px solid var(--sac); }
.cach li b { font-size: 1.3rem; }
.cach li b::before { content: counter(buoc) '. '; }
.xep-enter-active, .xep-move { transition: transform 0.45s cubic-bezier(0.2, 0.9, 0.3, 1), opacity 0.3s; }
.xep-enter-from { transform: translateY(24px); opacity: 0; }
.xep-leave-active { position: absolute; opacity: 0; }
</style>
