<script setup lang="ts">
import type { GuideCard } from '~/utils/types';

definePageMeta({ hero: 'toi' });
useHead({ title: 'Về Đi Đâu' });
interface About { tours: number; trips: number; guests: number; guides: number; rating: { average: number; count: number } }
const { data: about } = await useLoad<About>('ve-di-dau', '/about');
const { data: guides } = await useLoad<GuideCard[]>('nguoi-dan', '/guides');
const FACTS = computed(() => (about.value ? [[about.value.tours, 'nơi đang nhận khách'], [about.value.trips, 'chuyến đã đi xong'], [about.value.guests.toLocaleString('vi-VN'), 'lượt khách'], [about.value.rating.average.toFixed(1).replace('.', ','), `điểm từ ${about.value.rating.count} lời kể`]] : []));
const WAYS = [
  ['tram-chim', 'Đoàn không quá 25 người', 'Đủ nhỏ để ngồi chung một bàn dài, đủ đông để thuê được xe tốt. Số chỗ ghi rõ ở từng chuyến và không nhận thêm.'],
  ['pu-luong', 'Ngủ ở nhà người địa phương khi có thể', 'Tiền phòng tới thẳng chủ nhà. Chỗ nào chỉ có khách sạn, chúng tôi chọn nơi đi bộ được ra trung tâm.'],
  ['nam-cat-tien', 'Không cưỡi voi, không cho thú ăn', 'Muốn xem thú thì đi bộ và chờ. Có chuyến không gặp, và chúng tôi nói trước điều đó.'],
  ['co-to', 'Không ghé điểm mua sắm bắt buộc', 'Lịch ghi sao đi vậy. Chợ và làng nghề có trong lịch thì được ghi ra, bạn mua hay không tùy ý.'],
] as const;
const OFFICES = [
  ['36 pho', 'Hà Nội', 'Nhà hát Lớn, 1 Tràng Tiền', 'Đón khách tuyến miền Bắc và Phong Nha'],
  ['hoi-an', 'Đà Nẵng', 'Cầu Rồng, bờ đông', 'Đón khách tuyến Huế, Mỹ Sơn, đảo và Kon Tum'],
  ['cu-chi', 'TP. Hồ Chí Minh', 'Nhà văn hóa Thanh Niên, 4 Phạm Ngọc Thạch', 'Đón khách tuyến miền Nam, Tây Nguyên và biển đảo'],
] as const;
const face = (slug: string) => photoOf(slug.replaceAll(' ', '-'));
</script>

<template>
  <ScenePage slug="ninh-binh" kind="chia" title="Về Đi Đâu" lead="Nhóm nhỏ, lịch rõ, người dẫn đường đi cùng từ đầu đến cuối.">
    <div class="so-lon"><div v-for="[big, text] in FACTS" :key="text"><b>{{ big }}</b><p>{{ text }}</p></div></div>
    <div class="mo-ta">
      <p>Đi Đâu tổ chức tour trong nước cho nhóm nhỏ. Mỗi chuyến có số khách tối đa cố định và một hướng dẫn viên đi cùng từ điểm đón đến lúc về.</p>
      <p>Trang web cho bạn thấy đúng những gì điều hành viên thấy: còn bao nhiêu chỗ, đã đủ khách để đi chưa, hủy hôm nay mất bao nhiêu.</p>
    </div>
    <h2 class="de">Bốn điều chúng tôi giữ</h2>
    <div class="cach"><article v-for="[slug, title, text] in WAYS" :key="slug"><img :src="face(slug)" alt="" width="600" height="340" loading="lazy"><h3>{{ title }}</h3><p>{{ text }}</p></article></div>
    <section v-if="guides?.length" class="doi">
      <div class="hang giua"><h2 class="de">Người đi cùng bạn</h2><NuxtLink to="/nguoi-dan" class="nut phu nho">Xem cả {{ guides.length }} người</NuxtLink></div>
      <ul><li v-for="guide in guides.slice(0, 6)" :key="guide.slug"><NuxtLink :to="`/nguoi-dan/${guide.slug}`"><GuideFace :name="guide.name" :slug="guide.tours[0]?.slug" /><b class="hep">{{ guide.name }}</b><span>{{ guide.trips }} chuyến</span></NuxtLink></li></ul>
    </section>
    <h2 class="de">Ba điểm đón</h2>
    <div class="diem"><article v-for="[slug, city, address, text] in OFFICES" :key="city"><img :src="face(slug)" alt="" width="500" height="260" loading="lazy"><div><h3>{{ city }}</h3><p>{{ address }}</p><p class="mo">{{ text }}</p><NuxtLink :to="{ path: '/tour', query: { tu: city } }">Tour đi từ {{ city }}</NuxtLink></div></article></div>
    <section class="bang mau"><h2>Dự án mẫu</h2><p>Tour, khách, người dẫn và đánh giá trên trang này là dữ liệu giả, dùng để trình bày một hệ thống đặt tour hoàn chỉnh. Bản đồ 3D dựng từ ảnh vệ tinh của NASA và số đo độ cao thật, ảnh chụp lấy từ Wikimedia Commons, <NuxtLink to="/nguon-anh">ghi tên từng người chụp</NuxtLink>. Giờ mở cửa, giá vé và thời tiết ghi gần đúng, đừng dùng để lên kế hoạch thật.</p></section>
  </ScenePage>
</template>

<style scoped>
.so-lon { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 1.6rem; margin-bottom: 2.6rem; }
.so-lon b { color: var(--sac); font: 400 clamp(2rem, 4vw, 3rem)/1.2 var(--ap); }
.mo-ta { display: grid; gap: 1.1rem; max-width: 46rem; margin-bottom: 3.6rem; font-size: 1.25rem; line-height: 1.7; }
.de { margin-bottom: 1.4rem; }
.cach { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 1.8rem 1.4rem; margin-bottom: 4rem; }
.cach img { width: 100%; height: 170px; margin-bottom: 0.9rem; border-radius: 14px; object-fit: cover; }
.cach h3 { margin-bottom: 0.35rem; }
.doi { margin-bottom: 4rem; }
.doi .de { margin: 0; }
.doi ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 1.4rem; margin: 1.5rem 0 0; padding: 0; list-style: none; }
.doi a:not(.nut) { display: grid; justify-items: center; gap: 0.2rem; text-align: center; text-decoration: none; }
.doi .mat { width: 130px; margin-bottom: 0.6rem; transition: transform 0.35s cubic-bezier(0.3, 1.7, 0.5, 1); }
.doi a:hover .mat { transform: translateY(-5px); }
.doi b { font-size: 1.15rem; }
.diem { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 1.4rem; margin-bottom: 4rem; }
.diem article { overflow: hidden; border-radius: 14px; background: #fff; }
.diem img { width: 100%; height: 150px; object-fit: cover; }
.diem article > div { display: grid; gap: 0.3rem; padding: 1.1rem 1.3rem 1.3rem; }
.diem a { margin-top: 0.4rem; color: var(--sac); font: 700 1.05rem/1.3 var(--hep); }
.mau { display: grid; gap: 0.6rem; max-width: 52rem; }
</style>
