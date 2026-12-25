const sentry = Boolean(process.env.NUXT_PUBLIC_SENTRY_DSN);

export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  // chỉ nạp Sentry khi có khai báo DSN, để bản chạy thử không gửi gì ra ngoài
  modules: ['@vueuse/nuxt', '@nuxt/image', ...(sentry ? ['@sentry/nuxt/module'] : [])],
  css: ['@fontsource/dela-gothic-one/latin-400.css', '@fontsource/dela-gothic-one/latin-ext-400.css', '@fontsource/dela-gothic-one/vietnamese-400.css', '@fontsource/patrick-hand/latin-400.css', '@fontsource/patrick-hand/vietnamese-400.css', '~/assets/main.css'],
  image: { provider: 'none' },
  runtimeConfig: { apiBase: 'http://localhost:4100' },
  build: { transpile: ['@didau/rules'] },
  telemetry: false,
  devtools: { enabled: false },
  app: {
    head: {
      htmlAttrs: { lang: 'vi' },
      meta: [{ name: 'description', content: 'Tour trong nước khởi hành hằng tuần: xem chỗ còn trống, giữ chỗ 15 phút, đặt cọc 30%.' }, { name: 'theme-color', content: '#23292f' }],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' }],
    },
  },
  nitro: { routeRules: { '/**': { headers: { 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'strict-origin-when-cross-origin' } } } },
});
