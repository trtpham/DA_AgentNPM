<script setup lang="ts">
useHead({ title: 'Nguồn ảnh' });
const photos = allPhotos();
const MAPS = [['Màu mặt đất: ảnh vệ tinh Blue Marble của NASA', 'Phạm vi công cộng', 'https://commons.wikimedia.org/wiki/File:Vietnam_BMNG.png'], ['Độ cao: Sadalmelik, theo dữ liệu GLOBE', 'Phạm vi công cộng', 'https://commons.wikimedia.org/wiki/File:Vietnam_Topography.png'], ['Bờ biển và sông: Uwe Dedering, theo Natural Earth', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Vietnam_relief_location_map.jpg']];
</script>

<template>
  <div class="rong trang">
    <h1>Nguồn ảnh</h1>
    <p class="dan">{{ photos.length }} ảnh chụp trên trang này lấy từ Wikimedia Commons, đều có giấy phép cho dùng lại. Ảnh được thu nhỏ và đổi định dạng, vài tấm cắt bớt mép dưới. Nơi chưa có ảnh thì dùng tranh do chương trình vẽ.</p>
    <h2>Bản đồ 3D</h2>
    <p class="dan">Địa hình khớp từ ba bản đồ dưới đây, độ cao phóng đại khoảng 20 lần để thấy được núi. <template v-for="([name, license, page], index) in MAPS" :key="page"><a :href="page" target="_blank" rel="noopener">{{ name }}</a> ({{ license }}){{ index < 2 ? '; ' : '. ' }}</template>Phần địa hình đã chỉnh sửa dùng lại theo CC BY-SA 3.0. Vị trí các đảo ở Hoàng Sa và Trường Sa đánh dấu bằng chấm.</p>
    <h2>Ảnh chụp</h2>
    <ul><li v-for="photo in photos" :key="photo.file"><a :href="photo.page" target="_blank" rel="noopener"><img :src="`/anh/${photo.file}-nho.webp`" alt="" loading="lazy" width="260" height="180"></a><b>{{ photo.alt }}</b><span>{{ photo.artist }}</span><span><a v-if="photo.licenseUrl" :href="photo.licenseUrl" target="_blank" rel="noopener">{{ photo.license }}</a><template v-else>{{ photo.license }}</template></span></li></ul>
  </div>
</template>

<style scoped>
.dan { max-width: 46rem; margin: 0.8rem 0 2rem; font-size: 1.15rem; }
ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 1.8rem 1.3rem; margin: 0; padding: 0; list-style: none; }
li { display: grid; align-content: start; line-height: 1.4; overflow-wrap: anywhere; }
img { width: 100%; aspect-ratio: 3 / 2; margin-bottom: 0.5rem; border-radius: 10px; object-fit: cover; }
span { color: var(--nhua-nhat); font-size: 0.97rem; }
</style>
