const { defineConfig } = require('cypress');

// Chạy vào hệ thống thật đã bật bằng docker compose, với dữ liệu mẫu.
module.exports = defineConfig({ e2e: { baseUrl: 'http://localhost:8080', supportFile: false, video: false } });
