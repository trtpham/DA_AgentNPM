import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: process.env.SITE_URL ?? 'http://localhost:8090', locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', trace: 'retain-on-failure' },
  projects: [{ name: 'may-tinh', use: devices['Desktop Chrome'] }, { name: 'dien-thoai', use: devices['Pixel 7'] }],
});
