<script setup lang="ts">
import { POLICY, addDays, formatDay, formatVnd, slugify, today } from '@didau/rules';

definePageMeta({ hero: 'sang' });
useHead({ title: 'Đoàn riêng' });
const api = useApi();
const { user } = useSession();
const form = reactive({ name: user.value?.name ?? '', phone: user.value?.phone ?? '', email: user.value?.email ?? '', destination: '', startDate: addDays(today(), 30), days: 3, guests: 20, budget: 0, note: '' });
const IDEAS = [['da-lat', 'Đà Lạt, có đêm lửa trại'], ['ha-long', 'Hạ Long, thuê trọn tàu'], ['mien-tay', 'Miền Tây, hai ngày một đêm'], ['phu-quoc', 'Phú Quốc, họp lớp']] as const;
interface Mine { _id: string; destination: string; startDate: string; days: number; guests: number; status: 'new' | 'quoted' | 'accepted' | 'declined'; price: number | null; reply: string }
const { data: mine, refresh } = await useAsyncData('doan-cua-toi', () => (user.value ? api<Mine[]>('/requests/mine') : Promise.resolve([] as Mine[])));
const { run } = useNotes();
const STATES = { new: 'Đang tính giá', quoted: 'Chờ bạn trả lời', accepted: 'Bạn đã nhận', declined: 'Bạn đã từ chối' };
const answer = async (id: string, accept: boolean) => { if (await run(() => api(`/requests/${id}/answer`, { method: 'POST', body: { accept } }), accept ? 'Đã nhận báo giá. Chúng tôi gọi cho bạn để chốt lịch.' : 'Đã từ chối báo giá')) await refresh(); };
/** Ước tính nhanh: tiền xe chia đều cho cả đoàn, còn phòng và ăn tính theo đầu người. Báo giá thật vẫn do điều hành viên làm. */
const COMFORT = { gon: ['Gọn', 520_000, 'Nhà dân, 2 bữa mỗi ngày'], vua: ['Vừa', 780_000, 'Khách sạn 3 sao, 3 bữa mỗi ngày'], thoai: ['Thoải mái', 1_250_000, 'Khách sạn 4 sao, có một bữa tiệc'] } as const;
const comfort = ref<keyof typeof COMFORT>('vua');
const guess = computed(() => {
  const guests = Math.max(1, form.guests || 1);
  const days = Math.max(1, form.days || 1);
  const bus = guests <= 7 ? 1_900_000 : guests <= 14 ? 2_600_000 : guests <= 27 ? 3_900_000 : 5_600_000;
  const buses = Math.ceil(guests / 43);
  const rows = [['Xe đưa đón', bus * buses * days], ['Phòng và bữa ăn', COMFORT[comfort.value][1] * guests * days], ['Hướng dẫn viên', 900_000 * Math.ceil(guests / 30) * days], ['Vé tham quan, bảo hiểm', 160_000 * guests * days]] as [string, number][];
  const total = rows.reduce((sum, [, amount]) => sum + amount, 0);
  return { rows, total, each: Math.round(total / guests / 10_000) * 10_000 };
});
const STEPS = [['Bạn gửi yêu cầu', 'Nơi, ngày, số khách. Chưa chắc chắn cũng được.'], ['Có báo giá trong một ngày', 'Ghi từng khoản: xe, phòng, ăn, vé, người dẫn.'], ['Sửa tới khi vừa', 'Bớt một bữa tiệc, thêm một buổi chơi. Giá đổi theo ngay.'], ['Chốt và lên đường', 'Cọc 30%, gửi danh sách khách trước 7 ngày.']] as const;
const DONE = [
  ['da-lat', 'Công ty 45 người, Đà Lạt 3 ngày', 'Có nửa ngày họp, một buổi thi nấu ăn ngoài trời và đêm lửa trại.', 'Hai xe 29 chỗ, 23 phòng'],
  ['mien-tay', 'Họp lớp 18 người, Cần Thơ 2 ngày', 'Bốn em bé dưới 6 tuổi nên bỏ chợ nổi lúc 5 giờ, thay bằng vườn trái cây.', 'Một xe 29 chỗ, 8 phòng'],
  ['co-do-hue', 'Ba thế hệ 12 người, Huế 3 ngày', 'Ông bà trên 75 tuổi: xe điện trong Đại Nội, phòng tầng trệt, ăn nhạt.', 'Một xe 16 chỗ, 5 phòng'],
] as const;
const done = ref('');
const problem = ref('');
async function submit() {
  problem.value = '';
  await api<{ message: string }>('/requests', { method: 'POST', body: form }).then(async (result) => { done.value = result.message; await refresh(); }, (cause) => { problem.value = errorText(cause); });
}
</script>

<template>
  <ScenePage slug="mang-den" title="Đoàn riêng, lịch riêng" lead="Công ty, lớp học hay gia đình đông người: bạn chọn nơi và ngày, chúng tôi lo xe, phòng, bữa ăn và hướng dẫn viên.">
    <section v-if="mine?.length" class="cua-toi">
      <h2 class="de">Yêu cầu của bạn</h2>
      <article v-for="row in mine" :key="row._id" class="bang"><img :src="photoOf(slugify(row.destination))" alt="" width="260" height="200"><div><p class="hang giua"><b class="hep">{{ row.destination }}</b><span class="nhan" :class="{ vang: row.status === 'quoted', xanh: row.status === 'accepted' }">{{ STATES[row.status] }}</span></p><p>{{ row.guests }} khách, {{ row.days }} ngày, dự kiến {{ formatDay(row.startDate) }}.</p><template v-if="row.price"><p class="gia-doan hep so">{{ formatVnd(row.price) }}<small>{{ formatVnd(Math.round(row.price / row.guests / 1000) * 1000) }} mỗi người</small></p><p>{{ row.reply }}</p></template><p v-if="row.status === 'quoted'" class="hang"><button class="nut" type="button" @click="answer(row._id, true)">Nhận báo giá</button><button class="nut phu" type="button" @click="answer(row._id, false)">Không, cảm ơn</button></p></div></article>
    </section>
    <div class="chia">
      <div class="goi-y">
        <h2>Chưa biết đi đâu?</h2>
        <div><button v-for="[slug, text] in IDEAS" :key="slug" type="button" :class="{ chon: form.destination === text }" @click="form.destination = text"><img :src="photoOf(slug)" alt="" width="600" height="400"><span>{{ text }}</span></button></div>
        <p>Báo giá gồm từng khoản, gửi qua email trong một ngày làm việc. Đoàn từ {{ POLICY.GROUP_FROM }} khách đi tour có sẵn được giảm {{ Math.round(POLICY.GROUP_RATE * 100) }}%, không cần gửi yêu cầu.</p>
      </div>
      <p v-if="done" class="tin tot" role="status">{{ done }}</p>
      <form v-else class="bang cot" @submit.prevent="submit">
        <h2>Kể cho chúng tôi nghe</h2>
        <label class="o">Muốn đi đâu<input v-model.trim="form.destination" placeholder="Đà Lạt, có đêm lửa trại" required></label>
        <div class="luoi">
          <label class="o">Ngày dự kiến<input v-model="form.startDate" type="date" :min="today()" required></label>
          <label class="o">Số ngày<input v-model.number="form.days" type="number" min="1" max="30" required></label>
          <label class="o">Số khách<input v-model.number="form.guests" type="number" min="1" max="500" required></label>
          <label class="o">Ngân sách cả đoàn (đ)<input v-model.number="form.budget" type="number" min="0" step="100000"></label>
          <label class="o">Họ tên<input v-model.trim="form.name" autocomplete="name" required></label>
          <label class="o">Điện thoại<input v-model.trim="form.phone" autocomplete="tel" required></label>
        </div>
        <label class="o">Email<input v-model.trim="form.email" type="email" autocomplete="email" required></label>
        <label class="o">Ghi chú<textarea v-model="form.note" rows="3" maxlength="1000" /></label>
        <p class="mo">Ước tính bên dưới đổi theo số ngày và số khách bạn nhập ở đây.</p>
        <p v-if="problem" class="tin loi" role="alert">{{ problem }}</p>
        <button class="nut">Gửi yêu cầu báo giá</button>
      </form>
    </div>
    <section class="uoc">
      <h2 class="de">Khoảng bao nhiêu tiền?</h2>
      <div class="bang khung-uoc">
        <div class="muc-chon" role="radiogroup" aria-label="Mức dịch vụ"><label v-for="(item, key) in COMFORT" :key="key" :class="{ chon: comfort === key }"><input v-model="comfort" type="radio" :value="key"><b class="hep">{{ item[0] }}</b><span>{{ item[2] }}</span></label></div>
        <div class="phan"><div v-for="([label, amount], index) in guess.rows" :key="label" :style="{ flexGrow: amount, background: ['#17687f', '#c8452e', '#d08a1f', '#24503a'][index] }" :title="`${label}: ${formatVnd(amount)}`" /></div>
        <ul class="khoan"><li v-for="([label, amount], index) in guess.rows" :key="label"><i :style="{ background: ['#17687f', '#c8452e', '#d08a1f', '#24503a'][index] }" />{{ label }}<b class="so">{{ formatVnd(amount) }}</b></li></ul>
        <p class="kq"><span>{{ form.guests }} khách, {{ form.days }} ngày</span><b>khoảng {{ formatVnd(guess.each) }} một người</b></p>
        <p class="mo">Chưa gồm vé máy bay. Đây là ước tính để bạn xin duyệt ngân sách, giá chốt nằm trong báo giá.</p>
      </div>
    </section>
    <section><h2 class="de">Từ yêu cầu tới ngày đi</h2><ol class="buoc"><li v-for="[title, text] in STEPS" :key="title"><b class="hep">{{ title }}</b><p>{{ text }}</p></li></ol></section>
    <section><h2 class="de">Vài đoàn gần đây</h2><div class="da-di"><article v-for="[slug, title, text, size] in DONE" :key="title"><img :src="photoOf(slug)" alt="" width="600" height="320" loading="lazy"><div><h3>{{ title }}</h3><p>{{ text }}</p><p class="mo">{{ size }}</p></div></article></div></section>
  </ScenePage>
</template>

<style scoped>
.cua-toi { display: grid; gap: 1.1rem; margin-bottom: 3.4rem; }
.cua-toi article { display: grid; grid-template-columns: 240px 1fr; gap: 0 1.6rem; overflow: hidden; padding: 0; border-radius: 14px; }
.cua-toi img { width: 100%; height: 100%; min-height: 190px; object-fit: cover; }
.cua-toi article > div { display: grid; gap: 0.6rem; align-content: center; padding: 1.3rem 1.4rem 1.3rem 0; }
.cua-toi b { font-size: 1.45rem; }
.gia-doan { font-size: 1.9rem; }
.gia-doan small { margin-left: 0.8rem; color: var(--nhua-nhat); font: 400 1rem/1 Lato, sans-serif; }
@media (max-width: 640px) { .cua-toi article { grid-template-columns: minmax(0, 1fr); } .cua-toi article > div { padding: 1rem; } }
.uoc, .uoc ~ section { margin-top: 4rem; }
section .de { margin-bottom: 1.3rem; }
.khung-uoc { display: grid; gap: 1.4rem; padding: 1.8rem; border-radius: 16px; }
.muc-chon { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 0.9rem; }
.muc-chon label { display: grid; gap: 0.2rem; padding: 1rem 1.2rem; border: 3px solid var(--vien); border-radius: 12px; cursor: pointer; }
.muc-chon label:focus-within { outline: 3px solid var(--bien-dam); outline-offset: 2px; }
.muc-chon .chon { border-color: var(--sac); }
.muc-chon input { position: absolute; opacity: 0; }
.muc-chon b { font-size: 1.3rem; }
.phan { display: flex; gap: 3px; height: 34px; }
.phan div { flex-basis: 0; min-width: 4px; border-radius: 5px; transition: flex-grow 0.5s cubic-bezier(0.2, 0.9, 0.3, 1); }
.khoan { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.6rem 1.6rem; margin: 0; padding: 0; list-style: none; }
.khoan li { display: flex; align-items: center; gap: 0.6rem; }
.khoan i { width: 14px; height: 14px; border-radius: 4px; }
.khoan b { margin-left: auto; }
.kq { display: flex; flex-wrap: wrap; gap: 0.3rem 1.2rem; align-items: baseline; }
.kq b { font: 400 clamp(1.5rem, 3vw, 2.2rem)/1.2 var(--ap); }
.buoc { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 1.6rem; margin: 0; padding: 0; list-style: none; counter-reset: buoc; }
.buoc li { padding-top: 1rem; border-top: 5px solid var(--sac); counter-increment: buoc; }
.buoc b { font-size: 1.3rem; }
.buoc b::before { content: counter(buoc) '. '; }
.da-di { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 1.4rem; }
.da-di article { overflow: hidden; border-radius: 14px; background: #fff; }
.da-di img { width: 100%; height: 170px; object-fit: cover; }
.da-di article > div { display: grid; gap: 0.45rem; padding: 1.1rem 1.3rem 1.3rem; }
.chia { display: grid; grid-template-columns: 1fr 1.1fr; gap: 3rem; align-items: start; }
.goi-y { display: grid; gap: 1.2rem; padding-top: 1rem; }
.goi-y > div { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.goi-y button { position: relative; overflow: hidden; height: 170px; padding: 0; border: 4px solid transparent; border-radius: 12px; background: none; color: #fff; cursor: pointer; }
.goi-y button.chon { border-color: var(--moc); }
.goi-y img { width: 100%; height: 100%; border-radius: 8px; object-fit: cover; transition: transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1); }
.goi-y button:hover img { transform: scale(1.08); }
.goi-y span { position: absolute; inset: auto 0 0; padding: 2.6rem 0.9rem 0.8rem; border-radius: 0 0 8px 8px; background: linear-gradient(transparent, rgb(11 20 30 / 0.85)); font: 700 1.15rem/1.2 var(--hep); text-align: left; }
.cot { display: grid; gap: 1.1rem; margin-top: -5.5rem; padding: 2rem; box-shadow: 0 30px 50px -28px rgb(8 31 37 / 0.6); }
@media (max-width: 860px) { .chia { grid-template-columns: 1fr; } .cot { margin-top: 0; } }
</style>
