<script setup lang="ts">
import { plain, slugify } from '@didau/rules';

definePageMeta({ hero: 'toi' });
useHead({ title: 'Hỏi đáp' });
const route = useRoute();
const text = ref(String(route.query.q ?? ''));
watch(() => route.query.q, (q) => { if (q) text.value = String(q); });
const groups = computed(() => {
  const words = plain(text.value).split(' ').filter(Boolean);
  return FAQ.map(([name, items]) => ({ name, items: items.filter(([question, answer]) => words.every((word) => plain(`${name} ${question} ${answer}`).includes(word))) })).filter((group) => group.items.length);
});
const single = computed(() => groups.value.reduce((sum, group) => sum + group.items.length, 0) === 1);
</script>

<template>
  <ScenePage slug="ha-long" kind="gon" title="Hỏi đáp" lead="Những câu khách hỏi nhiều nhất trước khi đi.">
    <div class="hai-cot">
      <aside>
        <nav aria-label="Nhóm câu hỏi"><a v-for="group in groups" :key="group.name" :href="`#${slugify(group.name)}`" class="hep">{{ group.name }}<span>{{ group.items.length }}</span></a></nav>
        <div class="goi"><b class="hep">Chưa thấy câu của bạn?</b><p>Gọi 1900 0000 từ 8 đến 21 giờ, hoặc nhắn, chúng tôi trả lời trong ngày.</p><NuxtLink to="/nhan-tin" class="nut nho">Nhắn cho Đi Đâu</NuxtLink></div>
      </aside>
      <div>
        <label class="o tim">Tìm trong câu hỏi<input v-model="text" type="search" placeholder="hoàn tiền, trẻ em, giấy tờ"></label>
        <section v-for="group in groups" :id="slugify(group.name)" :key="group.name"><h2 class="de">{{ group.name }}</h2><details v-for="[question, answer] in group.items" :key="question" :open="single"><summary class="hep">{{ question }}</summary><p>{{ answer }}</p></details></section>
        <p v-if="!groups.length" class="tin">Chưa có câu nào khớp. Thử một từ ngắn hơn, chẳng hạn “vé” hoặc “cọc”.</p>
      </div>
    </div>
  </ScenePage>
</template>

<style scoped>
.hai-cot { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 3.6rem; align-items: start; }
aside { position: sticky; top: 92px; display: grid; gap: 1.6rem; }
aside nav { display: grid; }
aside nav a { display: flex; justify-content: space-between; padding: 0.65rem 0; border-bottom: 1px solid rgb(35 41 47 / 0.16); font-size: 1.15rem; text-decoration: none; }
aside nav a:hover { color: var(--sac); }
aside nav span { color: var(--nhua-nhat); }
.goi { display: grid; gap: 0.6rem; justify-items: start; padding: 1.3rem; border-radius: 14px; background: #fff; }
.goi b { font-size: 1.2rem; }
.tim { margin-bottom: 2.4rem; }
.tim input { padding: 0.9rem 1.1rem; font-size: 1.15rem; }
section { margin-bottom: 2.6rem; }
.de { margin-bottom: 0.6rem; font-size: 1.5rem; }
details { border-bottom: 1px solid rgb(35 41 47 / 0.18); }
summary { padding: 0.95rem 0; font-size: 1.25rem; cursor: pointer; }
details p { max-width: 44rem; padding-bottom: 1.2rem; }
@media (max-width: 860px) { .hai-cot { grid-template-columns: minmax(0, 1fr); gap: 2rem; } aside { position: static; } aside nav { display: flex; flex-wrap: wrap; gap: 0.3rem 1.2rem; } aside nav span { display: none; } .goi { order: 2; } }
</style>
